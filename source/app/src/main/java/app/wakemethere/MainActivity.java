package app.wakemethere;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.media.AudioAttributes;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.provider.Settings;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** The map screen. The page itself is in assets/index.html; this class gives it the phone's abilities. */
public class MainActivity extends Activity implements LocationListener {
    static final String VERSION = "0.81";
    private static final int ASK_ALL = 1, PICK_SOUND = 2, ASK_CAMERA = 3;
    private android.webkit.PermissionRequest camAsk;
    private android.webkit.ValueCallback<Uri[]> pick;
    private static final int PICK_IMAGE = 4;
    // v0.57 (Chat B): the Voice Studio: the microphone (asked only when the player records), and voice packs in and out
    private static final int ASK_MIC = 5, VOICE_EXPORT = 6, VOICE_IMPORT = 7;
    private android.webkit.PermissionRequest micAsk;
    private String voiceManifest;
    /** While the map screen is open, the floating minimap hides. */
    static boolean visible;
    private static int gone;
    private static long goneAt;

    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService background = Executors.newSingleThreadExecutor();
    private WebView web;
    private Tiles tiles;
    private PlaceSearch places;
    private LocationManager lm;
    private Location here;
    private boolean ready, listening, startAfterAsk;
    private String wantTab;
    private String soundName;
    private Announcer voice;
    private Compass compass;

    private final Runnable push = new Runnable() {
        @Override public void run() {
            if (ready) js("App.state(" + state() + ")");
            TripService s = TripService.live;
            if (s != null && s.ringing != null) open(new Intent(MainActivity.this, RingActivity.class));
            else main.postDelayed(this, 1000);
        }
    };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        wantScene = sceneFor(getIntent());
        lm = (LocationManager) getSystemService(LOCATION_SERVICE);
        tiles = new Tiles(this);
        places = new PlaceSearch(getApplicationContext());
        web = new WebView(this);
        web.setBackgroundColor(Color.TRANSPARENT);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false); // v0.52: the adventure's music (and your own tracks) can start as you walk into a place // v0.50: localStorage for the page (saved decks, binder order, table choices, boss duelist spots)
        web.setWebViewClient(new Pages());
        web.setWebChromeClient(new android.webkit.WebChromeClient() {
            /** The camera for AR mode: only for our own page, and only after Android's own question. */
            /** The picture picker for your own icon. */
            @Override public boolean onShowFileChooser(WebView v, android.webkit.ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pick != null) pick.onReceiveValue(null);
                pick = cb;
                try {
                    String want = "image/*"; // v0.52: or a song, for your own music tracks
                    if (p != null && p.getAcceptTypes() != null) for (String t : p.getAcceptTypes()) if (t != null && t.startsWith("audio")) want = "audio/*";
                    startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).setType(want).addCategory(Intent.CATEGORY_OPENABLE), PICK_IMAGE);
                } catch (RuntimeException e) {
                    pick = null;
                    return false;
                }
                return true;
            }

            @Override public void onPermissionRequest(final android.webkit.PermissionRequest r) {
                ui(new Runnable() { @Override public void run() {
                    boolean ours = r.getOrigin() != null && (r.getOrigin().toString() + "/").startsWith(Web.HOME);
                    boolean video = java.util.Arrays.asList(r.getResources()).contains(android.webkit.PermissionRequest.RESOURCE_VIDEO_CAPTURE);
                    boolean audio = java.util.Arrays.asList(r.getResources()).contains(android.webkit.PermissionRequest.RESOURCE_AUDIO_CAPTURE);
                    if (ours && audio && !video) { // the Voice Studio records a line
                        if (has(Manifest.permission.RECORD_AUDIO)) { r.grant(new String[]{android.webkit.PermissionRequest.RESOURCE_AUDIO_CAPTURE}); return; }
                        if (micAsk != null) micAsk.deny();
                        micAsk = r;
                        requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, ASK_MIC);
                        return;
                    }
                    if (!ours || !video) { r.deny(); return; }
                    if (has(Manifest.permission.CAMERA)) {
                        r.grant(new String[]{android.webkit.PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                        return;
                    }
                    if (camAsk != null) camAsk.deny();
                    camAsk = r;
                    requestPermissions(new String[]{Manifest.permission.CAMERA}, ASK_CAMERA);
                } });
            }
        });
        web.addJavascriptInterface(new Bridge(), "Phone");
        setContentView(web);
        if (App.safe(this)) { // it crashed twice: switch off everything that could be the cause
            Store.prefs(this).edit().putString("page.map", "\"simple\"").putBoolean("mini", false).apply();
        }
        web.loadUrl(Web.HOME + "index.html");
        try {
            Updater.schedule(this);
        } catch (RuntimeException ignored) {
        }
        crashReport();
        wantTab = tabFor(getIntent());
    }

    /** A notification about friends opens the Friends tab; the morning quest note opens Daily. */
    private static String tabFor(Intent i) {
        if (i == null) return null;
        if ("friends".equals(i.getAction())) return "friends";
        if ("quests".equals(i.getAction())) return "daily";
        if ("update".equals(i.getAction())) return "update";
        return null;
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        String sc = sceneFor(i);
        if (sc != null) { if (ready) js("window.shotScene&&shotScene('" + sc + "')"); else wantScene = sc; }
        String tab = tabFor(i);
        if ("update".equals(tab)) { updateTap(); return; }
        if (tab != null) {
            if (ready) js("App.openFriends&&App.openFriends('" + tab + "')");
            else wantTab = tab;
        }
    }

    /** v0.48: a tap on an update notification: install a downloaded update now, or show the Updates settings. */
    private void updateTap() {
        try { getSystemService(android.app.NotificationManager.class).cancel(31); } catch (RuntimeException ignored) {}
        if ("later".equals(Updater.stage) && getPackageManager().canRequestPackageInstalls()) { Updater.install(this); return; }
        if (ready) js("window.m3Options&&m3Options('system')");
        else wantTab = "update";
    }

    /** Shows what went wrong last time, with a way to send it. */
    private void crashReport() {
        final android.content.SharedPreferences p = getSharedPreferences("crash", MODE_PRIVATE);
        final String last = p.getString("last", null);
        if (last == null) return;
        p.edit().remove("last").apply();
        android.widget.TextView t = new android.widget.TextView(this);
        t.setText(last);
        t.setTextIsSelectable(true);
        t.setTextSize(11);
        t.setPadding(40, 20, 40, 20);
        android.widget.ScrollView sv = new android.widget.ScrollView(this);
        sv.addView(t);
        new android.app.AlertDialog.Builder(this)
                .setTitle(App.safe(this) ? "Sorry, it crashed. Safe mode is on" : "Sorry, it crashed last time")
                .setView(sv)
                .setPositiveButton("Send", new android.content.DialogInterface.OnClickListener() {
                    @Override public void onClick(android.content.DialogInterface d, int w) {
                        open(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain")
                                .putExtra(Intent.EXTRA_TEXT, "Wake Me There crash\n" + last), "Send the crash details"));
                    }
                })
                .setNeutralButton(App.safe(this) ? "Leave safe mode" : "Close", new android.content.DialogInterface.OnClickListener() {
                    @Override public void onClick(android.content.DialogInterface d, int w) {
                        p.edit().putBoolean("safe", false).putInt("row", 0).apply();
                    }
                })
                .setNegativeButton("Copy", new android.content.DialogInterface.OnClickListener() {
                    @Override public void onClick(android.content.DialogInterface d, int w) {
                        ((android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE))
                                .setPrimaryClip(android.content.ClipData.newPlainText("crash", last));
                    }
                }).show();
    }

    private final class Pages extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            return Web.serve(MainActivity.this, tiles, r);
        }

        /** The map page crashed or ran out of memory. Without this, Android would close the app and end the trip. */
        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            if (d.didCrash()) {
                Store.prefs(MainActivity.this).edit().putString("page.mapBad", "\"" + VERSION + "\"").commit();
            }
            ready = false;
            long now = android.os.SystemClock.elapsedRealtime();
            if (now - goneAt > 60_000) gone = 0;
            goneAt = now;
            if (++gone >= 3) { // the page keeps crashing: go to safe mode instead of round and round
                gone = 0;
                getSharedPreferences("crash", MODE_PRIVATE).edit().putBoolean("safe", true)
                        .putString("last", "Version " + VERSION + ": the map page crashed 3 times in a minute"
                                + (d.didCrash() ? "" : " (out of memory)")).commit();
                Store.prefs(MainActivity.this).edit().putString("page.theme", "\"normal\"").putString("text.theme", "normal").commit();
            }
            recreate();
            return true;
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            open(new Intent(Intent.ACTION_VIEW, r.getUrl()));
            return true;
        }
    }

    // ---------- what the page can ask for ----------

    private final class Bridge {
        @JavascriptInterface public void ready() {
            ui(new Runnable() { @Override public void run() {
                ready = true;
                main.removeCallbacks(push);
                push.run();
                if ("update".equals(wantTab)) { wantTab = null; updateTap(); }
                else if (wantTab != null) js("App.openFriends&&App.openFriends('" + wantTab + "')");
                wantTab = null;
                if (wantScene != null) js("window.shotScene&&shotScene('" + wantScene + "')");
                wantScene = null;
            } });
        }

        /** Friends, sharing and quests. The answer comes back to App.friendsDone(id, answer). */
        @JavascriptInterface public void friends(final int id, final String action, final String args) {
            if (!action.matches("[a-zA-Z]{2,16}")) { // v0.66: answer a refused action, so the page is not left waiting
                ui(new Runnable() { @Override public void run() { if (ready) js("App.friendsDone(" + id + ",{\"error\":\"Something went wrong\"})"); } });
                return;
            }
            Social.get(MainActivity.this).act(action, args, new Social.Done() {
                @Override public void done(final String json) {
                    ui(new Runnable() { @Override public void run() { if (ready) js("App.friendsDone(" + id + "," + json + ")"); } });
                }
            });
        }

        /** v0.62: co-op dungeons: changes to the watched room come to App.liveEvent(change) as they happen. "" stops. */
        @JavascriptInterface public void liveWatch(final String path) {
            if (path == null || (!path.isEmpty() && !path.matches("rooms(/[A-Za-z0-9_:-]+){1,3}"))) return;
            Social.get(MainActivity.this).watch(path, new Social.Done() {
                @Override public void done(final String json) {
                    ui(new Runnable() { @Override public void run() { if (ready) js("App.liveEvent&&App.liveEvent(" + json + ")"); } });
                }
            });
        }

        /** RPG mode: hero, shop, encounters, battles and the guild. */
        @JavascriptInterface public String game(String action, String args) {
            if (!action.matches("[a-zA-Z]{2,16}")) return "{\"error\":\"Something went wrong\"}"; // v0.65: allyAscend has a capital letter; it used to be refused here, and the page then showed the hero maker
            try {
                return Hero.act(MainActivity.this, action, args == null || args.isEmpty() ? new JSONObject() : new JSONObject(args)).toString();
            } catch (Exception e) {
                return "{\"error\":\"Something went wrong\"}";
            }
        }

        /** The catalog: jobs, skills, shop and monsters. */
        @JavascriptInterface public String gameCatalog() { return Hero.catalog().toString(); }
        /** v0.77: {"up": the phone has internet, "mode": Offline mode is on}. */
        @JavascriptInterface public String net() { return Net.state(); }
        /** v0.77: Offline mode on or off (Options). */
        @JavascriptInterface public void netMode(boolean on) { Net.setMode(MainActivity.this, on); }


        /** Daily, weekly and monthly quests. */
        @JavascriptInterface public String quests() {
            try {
                return Quests.state(MainActivity.this).toString();
            } catch (Exception e) {
                return "{}";
            }
        }

        /** what: accept, decline, plus or check. */
        @JavascriptInterface public String quest(String id, String what) {
            if (!what.matches("accept|decline|plus|check")) return "{}";
            try {
                return Quests.act(MainActivity.this, id, what).toString();
            } catch (Exception e) {
                return "{}";
            }
        }

        /** Asks to count steps. */
        @JavascriptInterface public void askSteps() {
            ui(new Runnable() { @Override public void run() {
                if (Steps.allowed(MainActivity.this)) { Steps.sample(MainActivity.this); return; }
                android.content.SharedPreferences sp = getSharedPreferences("steps", MODE_PRIVATE);
                // after a "Don't allow" the phone stops asking: open the app's settings page instead
                if (sp.getBoolean("asked", false) && !shouldShowRequestPermissionRationale(Steps.perm())) {
                    try {
                        startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, android.net.Uri.parse("package:" + getPackageName())));
                        android.widget.Toast.makeText(MainActivity.this, "Tap Permissions, then Physical activity, then Allow", android.widget.Toast.LENGTH_LONG).show();
                    } catch (RuntimeException ignored) {
                    }
                    return;
                }
                sp.edit().putBoolean("asked", true).apply();
                requestPermissions(new String[]{Steps.perm()}, 77);
            } });
        }

        /** Hides the status and navigation bars (swipe from the edge to see them for a moment). */
        @JavascriptInterface public void fullscreen(final boolean on) {
            ui(new Runnable() { @Override public void run() {
                View d = getWindow().getDecorView();
                int keep = d.getSystemUiVisibility() & (0x2000 | 0x10); // light bar icons stay as they are
                d.setSystemUiVisibility(keep | (on ? 0x1000 | 0x4 | 0x2 | 0x400 | 0x200 | 0x100 : 0)); // immersive sticky, no bars
            } });
        }

        @JavascriptInterface public void askLocation() {
            ui(new Runnable() { @Override public void run() { ask(false); } });
        }

        @JavascriptInterface public void start(final String json) {
            ui(new Runnable() { @Override public void run() {
                try {
                    Store.prefs(MainActivity.this).edit().putString("next", new JSONObject(json).toString()).apply();
                } catch (JSONException e) {
                    return;
                }
                ask(true);
            } });
        }

        @JavascriptInterface public void stop() {
            ui(new Runnable() { @Override public void run() {
                startService(new Intent(MainActivity.this, TripService.class).setAction(TripService.STOP));
            } });
        }

        @JavascriptInterface public void test() {
            Watchdog.schedule(MainActivity.this, TripService.TEST, 10_000);
        }

        @JavascriptInterface public void search(final int id, final String q, final double lat, final double lon) {
            background.execute(new Runnable() { @Override public void run() {
                final JSONArray r = places.find(q, lat, lon);
                ui(new Runnable() { @Override public void run() { js("App.found(" + id + "," + r + ")"); } });
            } });
        }

        @JavascriptInterface public void nameOf(final int id, final double lat, final double lon) {
            background.execute(new Runnable() { @Override public void run() {
                final String n = places.nameOf(lat, lon);
                if (n == null) return;
                ui(new Runnable() { @Override public void run() {
                    js("App.named(" + id + "," + JSONObject.quote(n) + ")");
                } });
            } });
        }

        @JavascriptInterface public String load(String key) {
            return Store.prefs(MainActivity.this).getString("page." + key, "");
        }

        @JavascriptInterface public void save(String key, String value) {
            Store.prefs(MainActivity.this).edit().putString("page." + key, value).apply();
        }

        @JavascriptInterface public void volume(int v) {
            Store.prefs(MainActivity.this).edit().putInt("volume", Math.max(10, Math.min(100, v))).apply();
        }

        @JavascriptInterface public void turn(String what, boolean on) {
            if (!what.matches("voice|game|light|vibrate|mini|autoUpdate|arSaver|simple|hints")) return;
            Store.prefs(MainActivity.this).edit().putBoolean(what, on).apply();
        }

        @JavascriptInterface public void text(String what, String s) {
            if (!what.matches("name|line|lang|theme|marker|pois")) return;
            if (what.equals("theme") && !Wallet.owns(MainActivity.this, "theme." + s)) return;
            if (what.equals("marker") && !s.isEmpty() && !Wallet.owns(MainActivity.this, "marker." + s)) return;
            Store.prefs(MainActivity.this).edit().putString("text." + what, s.length() > 200 ? s.substring(0, 200) : s).commit();
        }

        @JavascriptInterface public void bars(final String color, final boolean light) {
            ui(new Runnable() { @Override public void run() {
                try {
                    int c = Color.parseColor(color);
                    getWindow().setStatusBarColor(c);
                    getWindow().setNavigationBarColor(c);
                    View d = getWindow().getDecorView(); // keeps full screen if it is on
                    d.setSystemUiVisibility((d.getSystemUiVisibility() & ~(0x2000 | 0x10)) | (light ? 0x2000 | 0x10 : 0)); // dark icons on light bars
                } catch (RuntimeException ignored) {
                }
            } });
        }

        /** Saves your own picture for the map. data is a data: address, at most 1 MB. */
        @JavascriptInterface public boolean saveIcon(String data) {
            java.util.regex.Matcher m = java.util.regex.Pattern.compile("^data:(image/(png|gif|webp|jpeg));base64,(.+)$").matcher(data);
            if (!m.matches() || data.length() > 1_400_000) return false;
            try {
                byte[] b = android.util.Base64.decode(m.group(3), android.util.Base64.DEFAULT);
                java.io.FileOutputStream o = new java.io.FileOutputStream(new java.io.File(getFilesDir(), "icon"));
                try {
                    o.write(b);
                } finally {
                    o.close();
                }
                Store.prefs(MainActivity.this).edit().putString("iconType", m.group(1))
                        .putInt("iconV", Store.prefs(MainActivity.this).getInt("iconV", 0) + 1).commit();
                return true;
            } catch (IOException | IllegalArgumentException e) {
                return false;
            }
        }

        /** The road route of the trip, or "" */
        @JavascriptInterface public String routeLine() {
            TripService s = TripService.live;
            try {
                return s != null && s.route.has() ? s.route.json().toString() : "";
            } catch (JSONException | RuntimeException e) {
                return "";
            }
        }

        /** Keeps the screen on: for AR mode, and for its screen saver during a trip. */
        @JavascriptInterface public void keepOn(final boolean on) {
            ui(new Runnable() { @Override public void run() {
                if (on) getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            } });
        }

        /** Returns ok, owned, poor or unknown. */
        @JavascriptInterface public String buy(String id) { return Wallet.buy(MainActivity.this, id); }

        @JavascriptInterface public void useSound(String id) {
            if (!id.matches("[a-z]+") || !Wallet.owns(MainActivity.this, "sound." + id)) return;
            Store.prefs(MainActivity.this).edit().putString("sound", "asset:sounds/" + id + ".ogg").apply();
            soundName = null;
        }

        @JavascriptInterface public void hearSound(final String id) {
            ui(new Runnable() { @Override public void run() { preview(id); } });
        }

        @JavascriptInterface public void hear(final int n) {
            ui(new Runnable() { @Override public void run() { hearLine(n); } });
        }

        @JavascriptInterface public void quiet() {
            ui(new Runnable() { @Override public void run() { closeVoice(); } });
        }

        // ---------- v0.57 (Chat B): Voice Studio ----------
        @JavascriptInterface public String voiceSave(String name, String b64) { return Voices.save(MainActivity.this, name, b64); }
        @JavascriptInterface public boolean voiceDelete(String name) { return Voices.delete(MainActivity.this, name); }
        @JavascriptInterface public String voiceList() { return Voices.list(MainActivity.this); }
        /** Asks where to save a voice pack (a zip), then writes it; the page hears voiceDone('export', n). */
        @JavascriptInterface public void voiceExport(final String manifest, final String fileName) {
            ui(new Runnable() { @Override public void run() {
                voiceManifest = manifest;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/zip")
                        .putExtra(Intent.EXTRA_TITLE, fileName == null || fileName.isEmpty() ? "Wake Me There voices.zip" : fileName);
                try { startActivityForResult(i, VOICE_EXPORT); } catch (RuntimeException e) { js("voiceDone('export',-1)"); }
            } });
        }
        /** Asks for a voice pack to add; the page hears voiceDone('import', {n, manifest}). */
        @JavascriptInterface public void voiceImport() {
            ui(new Runnable() { @Override public void run() {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
                        .putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/zip", "application/x-zip-compressed", "application/octet-stream"});
                try { startActivityForResult(i, VOICE_IMPORT); } catch (RuntimeException e) { js("voiceDone('import',null)"); }
            } });
        }

        @JavascriptInterface public void pickSound() {
            ui(new Runnable() { @Override public void run() {
                Intent i = new Intent(RingtoneManager.ACTION_RINGTONE_PICKER)
                        .putExtra(RingtoneManager.EXTRA_RINGTONE_TYPE, RingtoneManager.TYPE_ALARM)
                        .putExtra(RingtoneManager.EXTRA_RINGTONE_SHOW_SILENT, false)
                        .putExtra(RingtoneManager.EXTRA_RINGTONE_SHOW_DEFAULT, true)
                        .putExtra(RingtoneManager.EXTRA_RINGTONE_EXISTING_URI, Store.sound(MainActivity.this));
                try {
                    startActivityForResult(i, PICK_SOUND);
                } catch (RuntimeException ignored) {
                }
            } });
        }

        @JavascriptInterface public void fix(final String what) {
            ui(new Runnable() { @Override public void run() { openSetting(what); } });
        }

        @JavascriptInterface public void saveMap(final boolean keep) {
            ui(new Runnable() { @Override public void run() {
                if (keep) OfflineMap.get(MainActivity.this).start();
                else OfflineMap.get(MainActivity.this).remove();
            } });
        }

        @JavascriptInterface public void checkUpdate() {
            ui(new Runnable() { @Override public void run() { Updater.check(MainActivity.this, true); } });
        }

        @JavascriptInterface public void update() {
            ui(new Runnable() { @Override public void run() {
                if (getPackageManager().canRequestPackageInstalls()) {
                    Updater.install(MainActivity.this);
                    return;
                }
                Updater.needsPermission = true;
                js("App.need('install')");
                openSetting("install");
            } });
        }

        @JavascriptInterface public void leave() {
            ui(new Runnable() { @Override public void run() { moveTaskToBack(true); } });
        }
    }

    private void ui(Runnable r) { main.post(r); }

    /** For the automatic screenshot check on GitHub: a few fixed scenes, and only on an Android emulator. */
    private String wantScene;
    private static String sceneFor(Intent i) {
        if (i == null) return null;
        String sc = i.getStringExtra("scene");
        if (sc == null || !sc.matches("(adventure:\\d{1,2}|battle|battle2)")) return null;
        boolean emu = Build.FINGERPRINT.startsWith("generic") || Build.FINGERPRINT.contains("emulator") || "ranchu".equals(Build.HARDWARE) || Build.PRODUCT.contains("sdk");
        return emu ? sc : null;
    }
    private void js(String code) { web.evaluateJavascript(code, null); }

    // ---------- permissions and starting ----------

    private boolean has(String p) { return checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }

    private boolean precise() { return has(Manifest.permission.ACCESS_FINE_LOCATION); }

    private void ask(boolean thenStart) {
        startAfterAsk = thenStart;
        List<String> want = new ArrayList<String>();
        if (!precise()) {
            want.add(Manifest.permission.ACCESS_FINE_LOCATION);
            want.add(Manifest.permission.ACCESS_COARSE_LOCATION);
        }
        if (thenStart && Build.VERSION.SDK_INT >= 33 && !has("android.permission.POST_NOTIFICATIONS")) {
            want.add("android.permission.POST_NOTIFICATIONS");
        }
        if (want.isEmpty()) asked();
        else requestPermissions(want.toArray(new String[0]), ASK_ALL);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] p, int[] r) {
        if (code == ASK_ALL) asked();
        if (code == 77 && Steps.allowed(this)) { Steps.sample(this); if (ready) { js("App.questsNow&&App.questsNow()"); js("try{gstate();if(!$('game').hidden)gameDraw()}catch(e){}"); } }
        if (code == ASK_MIC && micAsk != null) {
            if (has(Manifest.permission.RECORD_AUDIO)) micAsk.grant(new String[]{android.webkit.PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else micAsk.deny();
            micAsk = null;
        }
        if (code == ASK_CAMERA && camAsk != null) {
            if (has(Manifest.permission.CAMERA)) camAsk.grant(new String[]{android.webkit.PermissionRequest.RESOURCE_VIDEO_CAPTURE});
            else camAsk.deny();
            camAsk = null;
        }
    }

    private void asked() {
        listen();
        if (!startAfterAsk) {
            if (!precise()) js("App.need('location')");
            return;
        }
        startAfterAsk = false;
        if (!precise()) js("App.need('location')");
        else if (!gpsOn()) js("App.need('gps')");
        else {
            try {
                Store.setTrip(this, new JSONObject(Store.prefs(this).getString("next", "")));
                startForegroundService(new Intent(this, TripService.class).setAction(TripService.START));
            } catch (JSONException | RuntimeException e) {
                Store.setTrip(this, null);
                js("App.need('start')");
            }
        }
    }

    private boolean gpsOn() {
        return lm.isLocationEnabled();
    }

    private boolean batteryFree() {
        return ((PowerManager) getSystemService(POWER_SERVICE)).isIgnoringBatteryOptimizations(getPackageName());
    }

    private boolean notesOn() {
        return ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).areNotificationsEnabled();
    }

    private boolean screenOk() {
        return Build.VERSION.SDK_INT < 34
                || ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).canUseFullScreenIntent()
                || android.provider.Settings.canDrawOverlays(this); // the alarm can open its screen that way instead
    }

    /** Plays one of the lines in Settings, as normal sound. */
    private void hearLine(final int n) {
        closeVoice();
        final boolean want = Store.filipino(this);
        voice = new Announcer(this, want, AudioAttributes.USAGE_MEDIA, new Announcer.Listener() {
            @Override public void onReady(boolean fil) {
                if (want && !fil) js("App.voice('english')");
                voice.say(Lines.get(Lines.ARRIVED, fil, Store.text(MainActivity.this, "name"), 2000,
                        Store.text(MainActivity.this, "line"), n));
            }
            @Override public void onNoVoice() { js("App.voice('none')"); }
            @Override public void onTalking(boolean now) {}
        });
    }

    private android.media.MediaPlayer sample;

    /** Plays a shop sound for a few seconds, as normal sound. */
    private void preview(String id) {
        if (sample != null) sample.release();
        sample = null;
        if (!id.matches("[a-z]+")) return;
        try {
            android.content.res.AssetFileDescriptor f = getAssets().openFd("sounds/" + id + ".ogg");
            final android.media.MediaPlayer p = new android.media.MediaPlayer();
            p.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
            f.close();
            p.prepare();
            p.start();
            sample = p;
            main.postDelayed(new Runnable() { @Override public void run() { if (sample == p) { p.release(); sample = null; } } }, 6000);
        } catch (Exception ignored) {
        }
    }

    private void closeVoice() {
        if (voice != null) voice.close();
        voice = null;
    }

    private void openSetting(String what) {
        Uri me = Uri.parse("package:" + getPackageName());
        Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, me);
        if ("gps".equals(what)) i = new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS);
        if ("battery".equals(what)) i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, me);
        // "draw over other apps" survives app updates, unlike Android 14's full-screen alarm switch, so ask for that
        if ("screen".equals(what)) i = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, me);
        if ("overlay".equals(what)) i = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, me);
        if ("install".equals(what)) i = new Intent("android.settings.MANAGE_UNKNOWN_APP_SOURCES", me);
        if ("voice".equals(what)) i = new Intent("com.android.settings.TTS_SETTINGS");
        if ("notes".equals(what)) {
            i = new Intent("android.settings.APP_NOTIFICATION_SETTINGS")
                    .putExtra("android.provider.extra.APP_PACKAGE", getPackageName());
        }
        if (!open(i)) open(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, me));
    }

    private boolean open(Intent i) {
        try {
            startActivity(i);
            return true;
        } catch (RuntimeException e) {
            return false;
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent d) {
        if (req == PICK_IMAGE) {
            if (pick != null) pick.onReceiveValue(res == RESULT_OK && d != null && d.getData() != null ? new Uri[]{d.getData()} : null);
            pick = null;
            return;
        }
        if (req == VOICE_EXPORT || req == VOICE_IMPORT) { voicePack(req, res == RESULT_OK && d != null ? d.getData() : null); return; }
        if (req != PICK_SOUND || res != RESULT_OK || d == null) return;
        Uri u = d.getParcelableExtra(RingtoneManager.EXTRA_RINGTONE_PICKED_URI);
        if (u != null) Store.prefs(this).edit().putString("sound", u.toString()).apply();
        soundName = null;
    }

    /** Writes or reads a voice pack off the main thread, then tells the page. */
    private void voicePack(final int req, final Uri u) {
        final String manifest = voiceManifest; voiceManifest = null;
        if (u == null) { js(req == VOICE_EXPORT ? "voiceDone('export',0)" : "voiceDone('import',null)"); return; }
        background.execute(new Runnable() { @Override public void run() {
            String code;
            try {
                code = req == VOICE_EXPORT ? "voiceDone('export'," + Voices.export(MainActivity.this, u, manifest == null ? "{}" : manifest) + ")"
                        : "voiceDone('import'," + JSONObject.quote(Voices.add(MainActivity.this, u)) + ")";
            } catch (IOException | JSONException | RuntimeException e) {
                code = req == VOICE_EXPORT ? "voiceDone('export',-1)" : "voiceDone('import',null)";
            }
            final String c = code;
            ui(new Runnable() { @Override public void run() { if (ready) js(c); } });
        } });
    }

    // ---------- live position while the screen is open ----------

    private void listen() {
        if (listening || !(precise() || has(Manifest.permission.ACCESS_COARSE_LOCATION))) return;
        String[] ps = {LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER, "fused"};
        for (String p : ps) {
            if (!lm.getAllProviders().contains(p)) continue;
            try {
                Location l = lm.getLastKnownLocation(p);
                if (l != null && (here == null || l.getElapsedRealtimeNanos() > here.getElapsedRealtimeNanos())) here = l;
                lm.requestLocationUpdates(p, 3000, 0, this, Looper.getMainLooper());
                listening = true;
            } catch (RuntimeException ignored) { // this source needs the precise permission
            }
        }
    }

    @Override
    public void onLocationChanged(Location l) {
        // keep a sharp position for a few seconds instead of jumping to a vaguer one
        if (here != null && l.getAccuracy() > 2 * here.getAccuracy() + 20
                && l.getElapsedRealtimeNanos() - here.getElapsedRealtimeNanos() < 15_000_000_000L) return;
        here = l;
    }

    @Override public void onStatusChanged(String p, int s, Bundle b) {}
    @Override public void onProviderEnabled(String p) {}
    @Override public void onProviderDisabled(String p) {}

    @Override
    protected void onResume() {
        super.onResume();
        visible = true;
        if (TripService.live != null) TripService.live.mini();
        try {
            if (compass == null && !App.safe(this)) compass = new Compass(this, new Compass.Listener() {
                @Override public void onHeading(float deg) {
                    if (ready) js("App.heading(" + (Float.isNaN(deg) ? "null" : deg) + ")");
                }
            });
            if (compass != null && here != null) compass.place(here.getLatitude(), here.getLongitude());
            if (compass != null) compass.start();
        } catch (RuntimeException e) {
            compass = null;
        }
        web.resumeTimers(); // v0.76: the page's timers sleep while the app is in the background
        web.onResume();
        listen();
        TripService s = TripService.live;
        if (s == null && Store.trip(this) != null) {
            // the phone closed the app during a trip: carry on now that we are visible
            try {
                startForegroundService(new Intent(this, TripService.class).setAction(TripService.START));
            } catch (RuntimeException ignored) {
            }
        }
        try {
            Steps.sample(this);
            ShareService.sync(this);
            Social.schedule(this);
        } catch (RuntimeException ignored) {
        }
        if (Updater.needsPermission && getPackageManager().canRequestPackageInstalls()) Updater.install(this);
        else Updater.check(this, false);
        Updater.needsPermission = false;
        main.postDelayed(new Runnable() { // back from Android's question without an answer: offer the button again
            @Override public void run() { if (Updater.stage.equals("asking")) Updater.stage = "ready"; }
        }, 8000);
        main.removeCallbacks(push);
        main.post(push);
    }

    @Override
    protected void onPause() {
        super.onPause();
        visible = false;
        if (TripService.live != null) TripService.live.mini();
        Updater.later(this); // a downloaded update installs once the person leaves the app
        if (compass != null) compass.stop();
        web.onPause();
        // v0.76: onPause does not stop JavaScript; without this the world tick, weather and other timers kept running
        // in the background. Trips, alarms and location sharing run in their own services, and idle rewards are worked
        // out from the clock when the app comes back, so nothing in the page needs to run while it is hidden.
        if (!Overlay.anyShowing) web.pauseTimers(); // not while the trip bubble floats over other apps
        closeVoice();
        preview("");
        // leaving normally, so the page did not crash while starting the map
        Store.prefs(this).edit().putString("page.trying", "false").apply();
        main.removeCallbacks(push);
        lm.removeUpdates(this);
        listening = false;
    }

    @Override
    protected void onDestroy() {
        ready = false;
        main.removeCallbacksAndMessages(null);
        background.shutdown();
        web.destroy();
        super.onDestroy();
    }

    @Override public void onBackPressed() {
        if (ready) js("App.back()");
        else super.onBackPressed();
    }

    private JSONObject state() {
        JSONObject o = new JSONObject();
        try {
            if (here != null) {
                o.put("here", new JSONObject().put("lat", here.getLatitude()).put("lon", here.getLongitude())
                        .put("acc", here.getAccuracy())
                        .put("bearing", here.hasBearing() && here.getSpeed() > 1.5 ? (Object) here.getBearing() : JSONObject.NULL)
                        .put("age", (SystemClock.elapsedRealtimeNanos() - here.getElapsedRealtimeNanos()) / 1_000_000_000L));
            }
            if (soundName == null) {
                Uri su = Store.sound(this);
                if ("asset".equals(su.getScheme())) {
                    String id = su.getSchemeSpecificPart().replaceAll("^sounds/|\\.ogg$", "");
                    soundName = id.equals("chiptune") ? "8-bit fanfare" : id.equals("bells") ? "Bell tower" : "Bugle call";
                } else {
                    Ringtone r = RingtoneManager.getRingtone(this, su);
                    soundName = r == null ? "Default" : r.getTitle(this);
                }
            }
            o.put("sound", soundName).put("volume", Store.volume(this)).put("vibrate", Store.on(this, "vibrate"))
                    .put("voice", Store.on(this, "voice")).put("game", Store.on(this, "game")).put("light", Store.on(this, "light"))
                    .put("name", Store.text(this, "name")).put("line", Store.text(this, "line"))
                    .put("lang", Store.filipino(this) ? "fil" : "en");
            o.put("ok", new JSONObject().put("location", precise()).put("gps", gpsOn()).put("notes", notesOn())
                    .put("battery", batteryFree()).put("screen", screenOk())
                    .put("overlay", Overlay.allowed(this)));
            o.put("arSaver", Store.prefs(this).getBoolean("arSaver", false)).put("iconV", Store.prefs(this).getInt("iconV", 0));
            TripService rs = TripService.live;
            if (rs != null && rs.route.has()) o.put("route", new JSONObject().put("v", rs.route.version));
            o.put("mini", Store.prefs(this).getBoolean("mini", false)).put("autoUpdate", Updater.auto(this)).put("simple", Store.prefs(this).getBoolean("simple", false)).put("hints", Store.prefs(this).getBoolean("hints", false));
            TripService s = TripService.live;
            JSONObject t = s != null && s.trip != null ? s.trip : Store.trip(this);
            if (t != null) {
                JSONObject p = new JSONObject(t.toString());
                if (s != null && s.logic != null && s.logic.hasFix()) {
                    p.put("dist", s.logic.distance()).put("first", s.logic.firstDistance()).put("signal", s.signalOk());
                }
                o.put("trip", p);
            }
            try {
                o.put("wallet", Wallet.state(this, true));
            } catch (RuntimeException ignored) {
            }
            o.put("version", VERSION).put("update", Updater.state())
                    .put("map", OfflineMap.get(this).state());
        } catch (JSONException ignored) {
        }
        return o;
    }
}
