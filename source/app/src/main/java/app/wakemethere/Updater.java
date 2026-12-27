package app.wakemethere;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.os.Build;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Finds a newer version on GitHub, downloads it and installs it by itself.
 * Android refuses any update that is not signed with the same key as this app.
 * Never installs during a trip or while the app is on screen, because installing closes the app.
 * The first time, Android asks the person to confirm. After that it can update without asking.
 */
public class Updater extends BroadcastReceiver {
    private static final String BASE = "https://raw.githubusercontent.com/huanglee26/Wake-Me-There/main/";
    private static final long CHECK_EVERY_MS = 6 * 3600_000L;
    private static final int MAX_BYTES = 60 << 20, JOB = 7;

    /** "", checking, current, offline, ready, loading, later, asking, failed, blocked */
    static volatile String stage = "";
    static volatile int percent;
    static volatile boolean needsPermission;
    private static volatile JSONObject next;
    private static volatile byte[] apk;
    private static volatile boolean quiet;

    static JSONObject state() throws JSONException {
        JSONObject o = new JSONObject().put("stage", stage).put("percent", percent);
        JSONObject n = next;
        if (n != null) o.put("name", n.optString("version")).put("notes", n.optString("notes"));
        return o;
    }

    static boolean auto(Context c) { return Store.on(c, "autoUpdate"); }

    // v0.48: tell the person what the updater is doing, in the notification shade (it used to install without a word)
    private static final int NOTE = 31;
    private static int lastPct = -1;
    static void note(Context c, String kind) {
        try {
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            if (nm == null) return;
            nm.createNotificationChannel(new NotificationChannel("updates", "App updates", 2 /* low importance: no sound */));
            JSONObject n = next; String v = n == null ? MainActivity.VERSION : n.optString("version", "");
            Intent open = new Intent(c, MainActivity.class).setAction("update").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            PendingIntent tap = PendingIntent.getActivity(c, 12, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            Notification.Builder b = new Notification.Builder(c, "updates").setSmallIcon(R.drawable.ic_note).setContentIntent(tap).setOnlyAlertOnce(true);
            switch (kind) {
                case "loading": b.setContentTitle("Downloading Wake Me There " + v).setContentText(percent + "%").setProgress(100, percent, percent <= 0).setOngoing(true); break;
                case "later": b.setContentTitle("Wake Me There " + v + " is ready").setContentText("It installs when you close the app. Tap to install now.").setAutoCancel(true); break;
                case "found": b.setContentTitle("Wake Me There " + v + " is available").setContentText("Tap to download and install it.").setAutoCancel(true); break;
                case "asking": b.setContentTitle("Installing Wake Me There " + v).setContentText("The app closes for a moment.").setProgress(0, 0, true).setOngoing(true); break;
                case "done": b.setContentTitle("Updated to Wake Me There " + MainActivity.VERSION).setContentText("Tap to see what's new.").setAutoCancel(true); break;
                case "failed": b.setContentTitle("The update did not finish").setContentText("Tap to try again.").setAutoCancel(true); break;
                default: nm.cancel(NOTE); return;
            }
            nm.notify(NOTE, b.build());
        } catch (RuntimeException ignored) {
        }
    }
    private static void progress(Context c) { if (percent / 5 != lastPct / 5) { lastPct = percent; note(c, "loading"); } }

    private static int installed(Context c) {
        try {
            return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode;
        } catch (PackageManager.NameNotFoundException e) {
            return Integer.MAX_VALUE;
        }
    }

    private static boolean busy() {
        return stage.equals("checking") || stage.equals("loading") || stage.equals("asking");
    }

    private static boolean tripOn(Context c) { return Store.trip(c) != null || TripService.live != null; }

    /** Remember what the last check found, so the Update button is there even without internet. */
    private static void accept(Context c, String json) throws JSONException {
        JSONObject o = new JSONObject(json);
        boolean newer = o.getInt("code") > installed(c) && o.getString("apk").matches("builds/[A-Za-z0-9._-]+\\.apk")
                && o.getString("sha256").matches("[0-9a-f]{64}");
        JSONObject old = next;
        if (old != null && !old.optString("sha256").equals(o.optString("sha256"))) apk = null;
        next = newer ? o : null;
        stage = newer ? (apk != null ? "later" : "ready") : "current";
    }

    /** Every few hours, also with the app closed. */
    static void schedule(Context c) {
        JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (js == null || js.getPendingJob(JOB) != null) return;
        js.schedule(new JobInfo.Builder(JOB, new ComponentName(c, Job.class))
                .setPeriodic(CHECK_EVERY_MS).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).build());
    }

    public static class Job extends JobService {
        @Override public boolean onStartJob(final JobParameters p) {
            check(this, true, new Runnable() { @Override public void run() { jobFinished(p, false); } });
            return true;
        }

        @Override public boolean onStopJob(JobParameters p) { return false; }
    }

    static void check(Context context, boolean now) { check(context, now, null); }

    static void check(Context context, boolean now, final Runnable done) {
        final Context c = context.getApplicationContext();
        if (busy()) {
            if (done != null) done.run();
            return;
        }
        String old = Store.prefs(c).getString("update", null);
        if (next == null && old != null) {
            try {
                accept(c, old);
            } catch (JSONException ignored) {
            }
        }
        long age = System.currentTimeMillis() - Store.prefs(c).getLong("updateAt", 0);
        if (!now && age >= 0 && age < CHECK_EVERY_MS) {
            if (stage.equals("ready") && auto(c)) fetchThenInstall(c, null);
            if (done != null) done.run();
            return;
        }
        final String before = stage;
        stage = "checking";
        new Thread() {
            @Override public void run() {
                try {
                    HttpURLConnection h = open("latest.json");
                    String s;
                    try {
                        s = new String(TileCache.drain(h.getInputStream()), "UTF-8");
                    } finally {
                        h.disconnect();
                    }
                    accept(c, s);
                    Store.prefs(c).edit().putString("update", s).putLong("updateAt", System.currentTimeMillis()).apply();
                } catch (Exception e) {
                    stage = before.equals("ready") || before.equals("later") ? before : "offline";
                }
                if (stage.equals("ready") && !auto(c) && next != null && !next.optString("version").equals(Store.prefs(c).getString("updToldV", ""))) {
                    Store.prefs(c).edit().putString("updToldV", next.optString("version")).apply();
                    note(c, "found");
                }
                if (stage.equals("ready") && auto(c)) fetchThenInstall(c, done);
                else if (stage.equals("later")) {
                    later(c);
                    if (done != null) done.run();
                } else if (done != null) done.run();
            }
        }.start();
    }

    /** Downloads in the background, then installs when the moment is right. */
    private static void fetchThenInstall(final Context c, final Runnable done) {
        final JSONObject n = next;
        if (n == null || busy() || tripOn(c)) {
            if (done != null) done.run();
            return;
        }
        percent = 0;
        stage = "loading";
        new Thread() {
            @Override public void run() {
                try {
                    lastPct = -1; note(c, "loading");
                    apk = download(c, n);
                    stage = "later";
                    note(c, "later");
                    later(c);
                } catch (Exception e) {
                    stage = "failed";
                    note(c, "failed");
                }
                if (done != null) done.run();
            }
        }.start();
    }

    /** A downloaded update installs by itself once the app is off the screen and no trip is on. */
    static void later(Context c) {
        if (!stage.equals("later") || apk == null || tripOn(c) || MainActivity.visible || !auto(c)) return;
        commit(c.getApplicationContext(), true);
    }

    /** The Update button. Installs now, asking Android to confirm if it wants to. */
    static void install(Context context) {
        final Context c = context.getApplicationContext();
        final JSONObject n = next;
        if (n == null || busy() || tripOn(c)) return;
        needsPermission = false;
        if (apk != null) {
            commit(c, false);
            return;
        }
        percent = 0;
        stage = "loading";
        new Thread() {
            @Override public void run() {
                try {
                    lastPct = -1; note(c, "loading");
                    apk = download(c, n);
                    commit(c, false);
                } catch (Exception e) {
                    stage = "failed";
                    note(c, "failed");
                }
            }
        }.start();
    }

    private static void commit(final Context c, final boolean silent) {
        final byte[] b = apk;
        if (b == null) return;
        stage = "asking";
        quiet = silent;
        note(c, "asking");
        new Thread() {
            @Override public void run() {
                PackageInstaller pi = c.getPackageManager().getPackageInstaller();
                int id = -1;
                try {
                    PackageInstaller.SessionParams p =
                            new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                    p.setAppPackageName(c.getPackageName());
                    if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(2); // USER_ACTION_NOT_REQUIRED
                    id = pi.createSession(p);
                    PackageInstaller.Session s = pi.openSession(id);
                    try {
                        OutputStream o = s.openWrite("app", 0, b.length);
                        try {
                            o.write(b);
                            s.fsync(o);
                        } finally {
                            o.close();
                        }
                        if (tripOn(c)) throw new IOException("trip started");
                        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? 1 << 25 : 0); // FLAG_MUTABLE
                        s.commit(PendingIntent.getBroadcast(c, id, new Intent(c, Updater.class), flags).getIntentSender());
                    } finally {
                        s.close();
                    }
                } catch (Exception e) {
                    if (id >= 0) {
                        try {
                            pi.abandonSession(id);
                        } catch (RuntimeException ignored) {
                        }
                    }
                    stage = apk != null ? "later" : "failed";
                }
            }
        }.start();
    }

    private static HttpURLConnection open(String path) throws IOException {
        Net.check(); // v0.77: Offline mode, or no connection: fail at once
        HttpURLConnection h = (HttpURLConnection) new URL(BASE + path).openConnection();
        h.setConnectTimeout(10_000);
        h.setReadTimeout(20_000);
        h.setRequestProperty("User-Agent", TileCache.AGENT);
        if (h.getResponseCode() != 200) {
            h.disconnect();
            throw new IOException("http " + h.getResponseCode());
        }
        return h;
    }

    private static byte[] download(Context c, JSONObject n) throws Exception {
        HttpURLConnection h = open(n.getString("apk"));
        try {
            int size = h.getContentLength();
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            InputStream in = h.getInputStream();
            byte[] b = new byte[16384];
            for (int r; (r = in.read(b)) > 0; ) {
                o.write(b, 0, r);
                if (o.size() > MAX_BYTES) throw new IOException("too big");
                if (size > 0) { percent = (int) Math.min(100, o.size() * 100L / size); progress(c); }
            }
            byte[] all = o.toByteArray();
            if (!hex(MessageDigest.getInstance("SHA-256").digest(all)).equals(n.getString("sha256"))) {
                throw new IOException("damaged download");
            }
            return all;
        } finally {
            h.disconnect();
        }
    }

    static String hex(byte[] d) {
        StringBuilder s = new StringBuilder();
        for (byte x : d) s.append(Character.forDigit((x >> 4) & 15, 16)).append(Character.forDigit(x & 15, 16));
        return s.toString();
    }

    /** Android's answer to the install request. */
    @Override
    public void onReceive(Context c, Intent i) {
        int s = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (s == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            if (quiet && !MainActivity.visible) { // Android wants a yes, and nobody is looking: wait for the app to open
                stage = "ready";
                note(c, "later");
                return;
            }
            Intent ask = i.getParcelableExtra(Intent.EXTRA_INTENT);
            try {
                c.startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            } catch (RuntimeException e) {
                stage = "ready";
            }
        } else if (s == PackageInstaller.STATUS_SUCCESS) {
            note(c, "done");
        } else if (s == PackageInstaller.STATUS_FAILURE_ABORTED) {
            stage = "ready"; // the person said no, the button stays
            note(c, "later");
        } else if (s == PackageInstaller.STATUS_FAILURE_BLOCKED) {
            stage = "blocked";
            note(c, "failed");
        } else {
            stage = "failed";
            note(c, "failed");
        }
    }
}
