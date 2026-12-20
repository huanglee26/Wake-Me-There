package app.wakemethere;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.location.LocationRequest;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.media.ToneGenerator;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;
import org.json.JSONException;
import org.json.JSONObject;

/** Follows the trip with the screen off, and rings. */
public class TripService extends Service implements LocationListener {
    static final String START = "start", STOP = "stop", AGAIN = "again", CHECK = "check", TEST = "test";
    static final String R_ARRIVED = "arrived", R_PASSED = "passed", R_LOST = "lost", R_CLOSED = "closed", R_TEST = "test";

    private static final int TRACK_ID = 1, RING_ID = 2, MISSED_ID = 3;
    private static final String CH_TRIP = "trip", CH_RING = "ring";
    private static final int TYPE_MEDIA = 2, TYPE_LOCATION = 8; // ServiceInfo.FOREGROUND_SERVICE_TYPE_*
    private static final long RING_LIMIT_MS = 15 * 60_000L, TEST_LIMIT_MS = 2 * 60_000L;
    private static final long VOICE_AFTER_MS = 10_000, LIGHT_AFTER_MS = 20_000, NEXT_LINE_MS = 5_000;
    private static final long AWAKE_CHECK_MS = 45_000;

    /** The running service, read by the screens. All on the main thread. */
    static TripService live;

    JSONObject trip;
    TripLogic logic;
    String ringing;

    private final Handler main = new Handler(Looper.getMainLooper());
    private LocationManager lm;
    private PowerManager.WakeLock wake;
    private MediaPlayer player;
    private ToneGenerator tone;
    private Announcer voice;
    private Torch torch;
    private float level;
    private boolean talking, playing;
    private int line;
    /** True once the phone has started asking other people for help. */
    boolean asking;
    /** Not 0 when the bus game was won: the moment the noise comes back unless a button is pressed. */
    long quietUntil;
    private int oldVolume = -1;
    private Overlay overlay;
    private boolean miniClosed;
    private Location lastFix;
    /** The road route to the stop, asked online now and then. */
    final Route route = new Route();
    private final java.util.concurrent.ExecutorService net = java.util.concurrent.Executors.newSingleThreadExecutor();
    private int routeSent = -1;
    // for the coins: distance really travelled on this trip, and how the alarm went
    private Location coinFix;
    private double tripMetres, kmMetres;
    private boolean arrivedOnce, awakeGiven;
    private long arrivedAt;
    private Compass compass;
    /** The compass only runs while the minimap can be seen: not with the screen off. */
    private final android.content.BroadcastReceiver screen = new android.content.BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) { compassCheck(); }
    };
    private boolean screenWatched;
    private long interval, guardAt, noteAt;
    private String noteText;

    private final Runnable tick = new Runnable() {
        @Override public void run() {
            check();
            main.postDelayed(this, 15_000);
        }
    };
    private final Runnable tooLong = new Runnable() {
        @Override public void run() { missed(); }
    };

    private final Runnable askOthers = new Runnable() {
        @Override public void run() { startVoice(); }
    };
    private final Runnable nextLine = new Runnable() {
        @Override public void run() { speak(); }
    };
    private final Runnable light = new Runnable() {
        @Override public void run() {
            torch = new Torch(TripService.this);
            torch.start();
        }
    };
    private final Runnable asleepAgain = new Runnable() {
        @Override public void run() {
            quietUntil = 0;
            noise();
        }
    };
    private final Runnable stoppedPlaying = new Runnable() {
        @Override public void run() {
            playing = false;
            loudness();
        }
    };

    @Override public IBinder onBind(Intent i) { return null; }

    @Override
    public void onCreate() {
        live = this;
        lm = (LocationManager) getSystemService(LOCATION_SERVICE);
        NotificationManager nm = notes();
        NotificationChannel t = new NotificationChannel(CH_TRIP, "Trip in progress", NotificationManager.IMPORTANCE_LOW);
        t.setShowBadge(false);
        nm.createNotificationChannel(t);
        NotificationChannel r = new NotificationChannel(CH_RING, "Arrival alarm", NotificationManager.IMPORTANCE_HIGH);
        r.setSound(null, null); // the alarm sound is played by this service, so it can loop
        r.enableVibration(false);
        r.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(r);
    }

    @Override
    public int onStartCommand(Intent i, int flags, int id) {
        String a = i == null ? null : i.getAction();
        if (STOP.equals(a)) {
            finishTrip();
            return START_NOT_STICKY;
        }
        if (TEST.equals(a)) {
            // Promised to the system by startForegroundService, even if there is nothing to do
            if (ringing == null && logic == null) ring(R_TEST);
            return START_NOT_STICKY;
        }
        trip = Store.trip(this);
        if (a == null) {
            // Android restarted us after closing us. It may refuse location now, so let the watchdog decide.
            if (trip != null) Watchdog.schedule(this, CHECK, 1000);
            stopSelf();
            return START_NOT_STICKY;
        }
        if (trip == null) {
            // The trip ended in the same moment. Android still expects a notification before we may stop.
            if (logic == null && ringing == null) foreground(RING_ID, new Notification.Builder(this, CH_TRIP)
                    .setSmallIcon(R.drawable.ic_note).setContentTitle("Trip ended").build(), TYPE_MEDIA);
            stopSelf();
            return START_NOT_STICKY;
        }
        if (AGAIN.equals(a)) closer();
        if (!track()) {
            ring(R_CLOSED);
            return START_NOT_STICKY;
        }
        return START_STICKY;
    }

    // ---------- tracking ----------

    private boolean track() {
        silence();
        notes().cancel(MISSED_ID);
        logic = new TripLogic(trip.optDouble("lat"), trip.optDouble("lon"), trip.optDouble("radius", 2000), now());
        try {
            foreground(TRACK_ID, trackNote(), TYPE_LOCATION);
            interval = 0;
            listen();
        } catch (RuntimeException e) { // location not allowed from the background, or permission removed
            logic = null;
            return false;
        }
        if (wake == null) {
            wake = ((PowerManager) getSystemService(POWER_SERVICE))
                    .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "WakeMeThere:trip");
            wake.setReferenceCounted(false);
        }
        wake.acquire(24 * 3600_000L);
        guardAt = 0;
        guard();
        main.removeCallbacks(tick);
        main.postDelayed(tick, 15_000);
        mini();
        return true;
    }

    /** Second chance: ring closer to the stop, or carry on after a false alarm. */
    boolean trackAgain() {
        if (logic == null) {
            silence();
            return false;
        }
        closer();
        if (!track()) ring(R_CLOSED);
        return true;
    }

    private void closer() {
        if (!R_ARRIVED.equals(ringing)) return;
        double r = trip.optDouble("radius", 2000);
        double d = logic == null || Double.isNaN(logic.distance()) ? r : Math.min(r, logic.distance());
        try {
            trip.put("radius", Math.max(200, d / 2));
            Store.setTrip(this, trip);
        } catch (JSONException ignored) {
        }
    }

    private void listen() {
        long want = logic.intervalMs();
        if (overlay != null && overlay.showing()) want = Math.min(want, 10_000);
        if (want == interval) return;
        interval = want;
        String[] ps = {LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER, "fused"};
        for (String p : ps) {
            if (!lm.getAllProviders().contains(p)) continue;
            if (Build.VERSION.SDK_INT >= 31) {
                LocationRequest q = new LocationRequest.Builder(want)
                        .setQuality(LocationRequest.QUALITY_HIGH_ACCURACY).build();
                lm.requestLocationUpdates(p, q, getMainExecutor(), this);
            } else {
                lm.requestLocationUpdates(p, want, 0, this, Looper.getMainLooper());
            }
        }
    }

    @Override
    public void onLocationChanged(Location l) {
        if (logic == null) return;
        long t = l.getElapsedRealtimeNanos() / 1_000_000;
        if (now() - t > 30_000) return; // an old position from before the trip
        int e = logic.onFix(l.getLatitude(), l.getLongitude(), l.hasAccuracy() ? l.getAccuracy() : 1000, t);
        if (ringing == null) {
            if (e == TripLogic.ARRIVED) ring(R_ARRIVED);
            else if (e == TripLogic.PASSED) ring(R_PASSED);
        }
        listen();
        guard();
        if (ringing == null) refreshNote();
        lastFix = l;
        count(l);
        askRoute(l);
        if (compass != null) compass.place(l.getLatitude(), l.getLongitude());
        miniState();
        try {
            Social.get(this).located(l, true, trip == null ? "" : trip.optString("name"));
        } catch (RuntimeException ignored) { // friends must never stop the alarm
        }
    }

    /** The newest position any part of the app has, or null. */
    static Location lastKnown(Context c) {
        TripService s = live;
        if (s != null && s.lastFix != null) return s.lastFix;
        if (ShareService.last != null) return ShareService.last;
        try {
            LocationManager m = c.getSystemService(LocationManager.class);
            Location best = null;
            for (String p : m.getProviders(true)) {
                Location l = m.getLastKnownLocation(p);
                if (l != null && (best == null || l.getTime() > best.getTime())) best = l;
            }
            return best != null && System.currentTimeMillis() - best.getTime() < 10 * 60_000 ? best : null;
        } catch (RuntimeException e) {
            return null;
        }
    }

    @Override public void onStatusChanged(String p, int s, Bundle b) {}
    @Override public void onProviderEnabled(String p) {}
    @Override public void onProviderDisabled(String p) {}

    /** Called every 15 seconds and by the watchdog. */
    void check() {
        if (logic == null || ringing != null) return;
        if (now() >= logic.deadlineMs()) ring(R_LOST);
        else {
            guard();
            refreshNote();
            miniState();
        }
    }

    /** Keep the system alarm a few minutes ahead of us. */
    private void guard() {
        if (logic == null || ringing != null || now() - guardAt < 20_000) return;
        guardAt = now();
        Watchdog.schedule(this, CHECK, Math.min(10 * 60_000L, logic.deadlineMs() - now() + 5000));
    }

    boolean signalOk() {
        return logic != null && logic.hasFix()
                && now() - logic.lastFixMs() < Math.max(90_000, 2 * logic.intervalMs());
    }

    // ---------- ringing ----------

    private void askRoute(Location l) {
        if (trip == null || !route.wanted(l.getLatitude(), l.getLongitude(), l.hasAccuracy() ? l.getAccuracy() : 50, SystemClock.elapsedRealtime())) return;
        final double la = l.getLatitude(), lo = l.getLongitude(), tla = trip.optDouble("lat"), tlo = trip.optDouble("lon");
        final long now = SystemClock.elapsedRealtime();
        // moving faster than walking: start the new route the way you are going, not with a U-turn
        final float heading = l.hasBearing() && l.hasSpeed() && l.getSpeed() > 2.5f ? l.getBearing() : -1;
        net.execute(new Runnable() { @Override public void run() {
            boolean got = route.fetch(la, lo, tla, tlo, heading, now);
            if (!got && (!route.has() || route.offline || route.away(la, lo) > 50)) {
                // no internet: find the way along the roads of the saved map
                try {
                    MapFile m = OfflineMap.get(TripService.this).map();
                    RoadRoute.Found f = m == null ? null : RoadRoute.find(m, la, lo, tla, tlo);
                    if (f != null) { route.fromMap(f.line, f.metres, f.secs); got = true; }
                } catch (Exception | OutOfMemoryError ignored) { // the straight line stays
                }
            }
            if (got) main.post(new Runnable() { @Override public void run() { miniState(); } });
        } });
    }

    /** Adds up the road actually travelled, ignoring vague positions and impossible jumps. */
    private void count(Location l) {
        if (!l.hasAccuracy() || l.getAccuracy() > 80) return;
        if (coinFix != null) {
            double hop = coinFix.distanceTo(l), secs = (l.getElapsedRealtimeNanos() - coinFix.getElapsedRealtimeNanos()) / 1e9;
            if (secs <= 0) return;
            if (hop < Math.max(15, l.getAccuracy())) return; // standing still, only the GPS wobbling
            if (hop / secs < 70) {
                tripMetres += hop;
                kmMetres += hop;
                while (kmMetres >= 1000) {
                    kmMetres -= 1000;
                    Wallet.km(this);
                }
            }
        }
        coinFix = l;
    }

    private void ring(String why) {
        boolean cold = logic == null;
        if (R_ARRIVED.equals(why) && !arrivedOnce) {
            arrivedOnce = true;
            arrivedAt = SystemClock.elapsedRealtime();
        }
        ringing = why;
        miniState();
        Watchdog.cancel(this, CHECK);
        Notification n = ringNote();
        if (!cold) {
            notes().notify(RING_ID, n);
        } else {
            try {
                foreground(RING_ID, n, TYPE_MEDIA);
            } catch (RuntimeException e) { // still show it and make noise for as long as Android lets us
                notes().notify(RING_ID, n);
            }
        }
        // Android 14+ can take back the "full-screen alarm" right after an app update. If it did, and the app may
        // draw over other apps, open the alarm screen directly so it still lights up the phone.
        if (Build.VERSION.SDK_INT >= 34 && !notes().canUseFullScreenIntent() && android.provider.Settings.canDrawOverlays(this)) {
            try { startActivity(new Intent(this, RingActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)); }
            catch (RuntimeException e) { /* the notification is still there */ }
        }
        line = 0;
        quietUntil = 0;
        noise();
        main.removeCallbacks(tooLong);
        main.postDelayed(tooLong, R_TEST.equals(why) ? TEST_LIMIT_MS : RING_LIMIT_MS);
    }

    /** Sound and vibration now, the voice after 10 seconds, the light after 20. */
    private void noise() {
        stopNoise();
        sound();
        if (Store.on(this, "voice")) main.postDelayed(askOthers, VOICE_AFTER_MS);
        if (Store.on(this, "light")) main.postDelayed(light, LIGHT_AFTER_MS);
    }

    private void startVoice() {
        asking = true;
        voice = new Announcer(this, Store.filipino(this), AudioAttributes.USAGE_ALARM, new Announcer.Listener() {
            @Override public void onReady(boolean fil) {
                filipino = fil;
                speak();
            }
            @Override public void onNoVoice() {} // the screen still asks for help in writing
            @Override public void onTalking(boolean now) {
                talking = now;
                loudness();
                main.removeCallbacks(nextLine);
                if (!now) main.postDelayed(nextLine, NEXT_LINE_MS);
            }
        });
    }

    private boolean filipino;

    private void speak() {
        if (voice == null) return;
        if (playing) { // someone is awake and playing, no need to shout
            main.postDelayed(nextLine, NEXT_LINE_MS);
            return;
        }
        int why = R_PASSED.equals(ringing) ? Lines.PASSED
                : R_LOST.equals(ringing) || R_CLOSED.equals(ringing) ? Lines.UNSURE : Lines.ARRIVED;
        double d = R_TEST.equals(ringing) ? 2000 : logic == null ? Double.NaN : logic.distance();
        voice.say(Lines.get(why, filipino, Store.text(this, "name"), d, Store.text(this, "line"), line++));
    }

    /** The ringtone steps back while the voice talks or someone plays the bus game. */
    private void loudness() {
        if (player == null) return;
        float v = talking ? Math.min(level, 0.08f) : playing ? Math.min(level, 0.3f) : level;
        player.setVolume(v, v);
    }

    /** A tap on the bus. */
    void playing() {
        playing = true;
        loudness();
        main.removeCallbacks(stoppedPlaying);
        main.postDelayed(stoppedPlaying, 8000);
    }

    /** The game is won. Be quiet, but only for a while: people do fall asleep again. */
    void won() {
        if (ringing == null) return;
        if (!awakeGiven && !R_TEST.equals(ringing)) {
            awakeGiven = true;
            Wallet.awake(this);
        }
        stopNoise();
        quietUntil = now() + AWAKE_CHECK_MS;
        main.postDelayed(asleepAgain, AWAKE_CHECK_MS);
    }

    private void sound() {
        AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
        try {
            int max = am.getStreamMaxVolume(AudioManager.STREAM_ALARM);
            if (oldVolume < 0) oldVolume = am.getStreamVolume(AudioManager.STREAM_ALARM);
            am.setStreamVolume(AudioManager.STREAM_ALARM, Math.max(1, Math.round(max * Store.volume(this) / 100f)), 0);
        } catch (RuntimeException ignored) {
        }
        AudioAttributes alarm = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
        Uri[] tries = {Store.sound(this), RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM),
                RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE)};
        for (Uri u : tries) {
            if (u == null) continue;
            MediaPlayer p = new MediaPlayer();
            try {
                p.setAudioAttributes(alarm);
                if ("asset".equals(u.getScheme())) { // a sound from the shop, inside the app
                    android.content.res.AssetFileDescriptor f = getAssets().openFd(u.getSchemeSpecificPart());
                    p.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
                    f.close();
                } else p.setDataSource(this, u);
                p.setLooping(true);
                p.prepare();
                player = p;
                level = 0.25f;
                loudness();
                p.start();
                rise(p);
                break;
            } catch (Exception e) {
                player = null;
                p.release();
            }
        }
        if (player == null) { // no usable sound on the phone at all
            try {
                tone = new ToneGenerator(AudioManager.STREAM_ALARM, 100);
                tone.startTone(ToneGenerator.TONE_CDMA_ALERT_CALL_GUARD);
            } catch (RuntimeException ignored) {
            }
        }
        if (Store.on(this, "vibrate") || (player == null && tone == null)) {
            Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
            v.vibrate(VibrationEffect.createWaveform(new long[]{0, 700, 300, 700, 900}, 0), alarm);
        }
    }

    /** Full loudness after about six seconds. */
    private void rise(final MediaPlayer p) {
        main.postDelayed(new Runnable() {
            @Override public void run() {
                if (player != p) return;
                level = Math.min(1f, level + 0.125f);
                loudness();
                if (level < 1f) rise(p);
            }
        }, 1000);
    }

    private void stopNoise() {
        main.removeCallbacks(askOthers);
        main.removeCallbacks(nextLine);
        main.removeCallbacks(light);
        main.removeCallbacks(asleepAgain);
        main.removeCallbacks(stoppedPlaying);
        asking = talking = playing = false;
        if (voice != null) {
            voice.close();
            voice = null;
        }
        if (torch != null) {
            torch.stop();
            torch = null;
        }
        if (player != null) {
            MediaPlayer p = player;
            player = null;
            p.release();
        }
        if (tone != null) {
            tone.release();
            tone = null;
        }
        if (ringing != null) ((Vibrator) getSystemService(VIBRATOR_SERVICE)).cancel();
        if (oldVolume >= 0) {
            try {
                ((AudioManager) getSystemService(AUDIO_SERVICE)).setStreamVolume(AudioManager.STREAM_ALARM, oldVolume, 0);
            } catch (RuntimeException ignored) {
            }
            oldVolume = -1;
        }
    }

    private void silence() {
        main.removeCallbacks(tooLong);
        stopNoise();
        quietUntil = 0;
        ringing = null;
        notes().cancel(RING_ID);
    }

    /** Nobody answered for a long time. Stop the noise but leave a note. */
    private void missed() {
        boolean test = R_TEST.equals(ringing);
        String name = trip == null ? "" : trip.optString("name");
        finishTrip();
        if (!test) {
            notes().notify(MISSED_ID, new Notification.Builder(this, CH_RING).setSmallIcon(R.drawable.ic_note)
                    .setContentTitle("You did not stop the alarm")
                    .setContentText("It rang for 15 minutes for " + name)
                    .setContentIntent(open(MainActivity.class)).setAutoCancel(true).build());
        }
    }

    // ---------- the floating minimap ----------

    /** Shows or hides the minimap: only during a trip, only with the app screen closed. */
    void mini() {
        boolean want = trip != null && logic != null && !miniClosed && !MainActivity.visible
                && Store.prefs(this).getBoolean("mini", false) && Overlay.allowed(this);
        if (want) {
            if (overlay == null) overlay = new Overlay(this, new Runnable() {
                @Override public void run() {
                    miniClosed = true; // only for this trip
                    mini();
                }
            });
            boolean was = overlay.showing();
            overlay.show();
            compassCheck();
            if (!was) {
                routeSent = -1;
                miniState();
                interval = 0; // it moves more smoothly with more frequent positions
                listen();
            }
        } else if (overlay != null && overlay.showing()) {
            overlay.hide();
            compassCheck();
            interval = 0;
            if (logic != null) listen();
        }
    }

    private void compassCheck() {
        boolean want = overlay != null && overlay.showing()
                && ((PowerManager) getSystemService(POWER_SERVICE)).isInteractive();
        if (overlay != null && !screenWatched) {
            android.content.IntentFilter f = new android.content.IntentFilter(Intent.ACTION_SCREEN_ON);
            f.addAction(Intent.ACTION_SCREEN_OFF);
            registerReceiver(screen, f);
            screenWatched = true;
        }
        if (want && compass == null) {
            compass = new Compass(this, new Compass.Listener() {
                @Override public void onHeading(float deg) { if (overlay != null) overlay.heading(deg); }
            });
            if (lastFix != null) compass.place(lastFix.getLatitude(), lastFix.getLongitude());
        }
        if (compass != null) {
            if (want) compass.start();
            else compass.stop();
        }
    }

    private void unwatch() {
        if (compass != null) compass.stop();
        compass = null;
        if (screenWatched) {
            try {
                unregisterReceiver(screen);
            } catch (RuntimeException ignored) {
            }
            screenWatched = false;
        }
    }

    private void miniState() {
        if (overlay == null || trip == null || logic == null) return;
        try {
            JSONObject o = new JSONObject();
            JSONObject t = new JSONObject().put("name", trip.optString("name")).put("lat", trip.optDouble("lat"))
                    .put("lon", trip.optDouble("lon")).put("radius", logic.radius);
            if (logic.hasFix()) t.put("dist", logic.distance());
            o.put("trip", t);
            Location l = lastFix;
            if (l != null) {
                o.put("here", new JSONObject().put("lat", l.getLatitude()).put("lon", l.getLongitude())
                        .put("bearing", l.hasBearing() && l.getSpeed() > 1.5 ? (Object) l.getBearing() : JSONObject.NULL));
            }
            String bad = Store.prefs(this).getString("page.mapBad", "");
            // a radar only after trouble in this very version: an update gets a fresh try at the real map
            boolean radar = MainActivity.VERSION.equals(Store.prefs(this).getString("miniRadarIn", ""))
                    || "\"simple\"".equals(Store.prefs(this).getString("page.map", ""))
                    || bad.equals("\"" + MainActivity.VERSION + "\"");
            if (route.version != routeSent) { // the line is only sent when it changed
                routeSent = route.version;
                o.put("route", route.has() ? route.json().getJSONArray("line") : new org.json.JSONArray());
            }
            o.put("pois", Store.text(this, "pois"));
            o.put("zoom", Store.prefs(this).getFloat("miniZoom", 15)).put("marker", Store.text(this, "marker")).put("iconV", Store.prefs(this).getInt("iconV", 0));
            o.put("theme", Store.text(this, "theme")).put("ringing", ringing != null).put("radar", radar);
            overlay.state(o.toString());
        } catch (JSONException ignored) {
        }
    }

    void finishTrip() {
        if (trip != null) {
            long secs = arrivedOnce && R_ARRIVED.equals(ringing) ? (SystemClock.elapsedRealtime() - arrivedAt) / 1000 : -1;
            Wallet.tripEnd(this, trip.optString("name"), arrivedOnce, tripMetres, secs);
        }
        coinFix = null;
        try {
            Social.get(this).tripOver();
        } catch (RuntimeException ignored) {
        }
        route.clear();
        routeSent = -1;
        tripMetres = kmMetres = 0;
        arrivedOnce = awakeGiven = false;
        silence();
        Watchdog.cancel(this, CHECK);
        Watchdog.cancel(this, TEST);
        Store.setTrip(this, null);
        logic = null;
        trip = null;
        miniClosed = false;
        unwatch();
        if (overlay != null) overlay.close();
        overlay = null;
        stopSelf();
    }

    @Override
    public void onDestroy() {
        silence();
        unwatch();
        net.shutdownNow();
        if (overlay != null) overlay.close();
        overlay = null;
        main.removeCallbacksAndMessages(null);
        lm.removeUpdates(this);
        if (wake != null && wake.isHeld()) wake.release();
        logic = null;
        if (live == this) live = null;
    }

    // ---------- notifications ----------

    private NotificationManager notes() {
        return (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
    }

    private void foreground(int id, Notification n, int type) {
        if (Build.VERSION.SDK_INT >= 29) startForeground(id, n, type);
        else startForeground(id, n);
    }

    private PendingIntent open(Class<?> c) {
        return PendingIntent.getActivity(this, 0, new Intent(this, c).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK
                | Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private Notification.Action action(String label, String what) {
        PendingIntent p = PendingIntent.getService(this, 0, new Intent(this, TripService.class).setAction(what),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Action.Builder(null, label, p).build();
    }

    private Notification trackNote() {
        String title = !logic.hasFix() ? "Finding your location" : Store.metres(logic.distance()) + " to go";
        if (logic.hasFix() && !signalOk()) title = "Weak GPS, last seen " + Store.metres(logic.distance()) + " away";
        noteText = title;
        noteAt = now();
        Notification.Builder b = new Notification.Builder(this, CH_TRIP).setSmallIcon(R.drawable.ic_note)
                .setContentTitle(title)
                .setContentText("Rings " + Store.metres(logic.radius) + " before " + trip.optString("name"))
                .setContentIntent(open(MainActivity.class)).setOngoing(true).setOnlyAlertOnce(true)
                .setShowWhen(false).setCategory(Notification.CATEGORY_SERVICE)
                .setVisibility(Notification.VISIBILITY_PUBLIC).addAction(action("End trip", STOP));
        if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(1); // show right away
        return b.build();
    }

    private void refreshNote() {
        if (logic == null || now() - noteAt < 4000) return;
        String before = noteText;
        Notification n = trackNote();
        if (!noteText.equals(before)) notes().notify(TRACK_ID, n);
    }

    private Notification ringNote() {
        String[] w = words();
        Notification.Builder b = new Notification.Builder(this, CH_RING).setSmallIcon(R.drawable.ic_note)
                .setContentTitle(w[0]).setContentText(w[1]).setCategory(Notification.CATEGORY_ALARM)
                .setVisibility(Notification.VISIBILITY_PUBLIC).setOngoing(true)
                .setContentIntent(open(RingActivity.class)).setFullScreenIntent(open(RingActivity.class), true);
        // with the bus game on, a sleepy tap on the notification must not end the alarm
        if (Store.on(this, "game")) b.addAction(new Notification.Action.Builder(null, "Open", open(RingActivity.class)).build());
        else b.addAction(action("Stop", STOP));
        return b.build();
    }

    /** Title, detail, and the label of the second button, or null for no second button. */
    String[] words() {
        String name = trip == null ? "" : trip.optString("name");
        String far = logic == null ? "" : Store.metres(logic.distance());
        if (R_TEST.equals(ringing)) return new String[]{"The alarm works", "This is how it will wake you", null};
        if (R_PASSED.equals(ringing)) {
            return new String[]{"You may have passed your stop", name + " is " + far + " away", "Keep tracking"};
        }
        if (R_LOST.equals(ringing)) {
            return new String[]{"GPS signal lost", far.isEmpty() ? "Your location could not be found"
                    : "Last seen " + far + " from " + name, "Keep tracking"};
        }
        if (R_CLOSED.equals(ringing)) {
            return new String[]{"Check where you are", "Your phone closed the app during the trip to " + name, "Keep tracking"};
        }
        boolean closer = logic != null && logic.distance() > 400;
        return new String[]{"Almost there", name + " is " + far + " away", closer ? "Ring again closer" : null};
    }

    private static long now() { return SystemClock.elapsedRealtime(); }
}
