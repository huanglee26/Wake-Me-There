package app.wakemethere;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.location.Location;
import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Friends on the phone: which server, when to share where you are, paying quest rewards, and telling you what is new.
 * The server keeps friends, places and quests; coins never leave the phone.
 */
final class Social {
    static final String CONFIG = "https://raw.githubusercontent.com/huanglee26/Wake-Me-There/main/friends.json";
    static final int PER_LEVEL = 10, DAY_PER_LEVEL = 30;
    private static Social one;

    static synchronized Social get(Context c) {
        if (one == null) one = new Social(c.getApplicationContext());
        return one;
    }

    interface Done { void done(String json); }

    private final Context c;
    private final SharedPreferences p;
    private final ExecutorService work = Executors.newSingleThreadExecutor();
    private Friends friends;
    private String serverId = "";
    private long lastSent, lastLook;
    private double sentLat = 999, sentLon = 999;
    private volatile String last = "{}";

    private Social(Context c) {
        this.c = c;
        p = c.getSharedPreferences("friends", Context.MODE_PRIVATE);
        last = p.getString("last", "{}");
    }

    // ---------- which server ----------

    /** The group's own server if one was set, otherwise the app's. */
    private String[] server() {
        String k = p.getString("own.key", ""), d = p.getString("own.db", "");
        if (!k.isEmpty() && !d.isEmpty()) return new String[]{k, d, "private"};
        return new String[]{p.getString("def.key", ""), p.getString("def.db", ""), "default"};
    }

    /** The app's server can be changed without an update: it is read from the public repo now and then. */
    private void fetchConfig() {
        if (System.currentTimeMillis() - p.getLong("def.at", 0) < 6 * 3600_000L && !p.getString("def.db", "").isEmpty()) return;
        try {
            Net.check(); // v0.77: Offline mode, or no connection: fail at once
            HttpURLConnection h = (HttpURLConnection) new URL(CONFIG + "?t=" + System.currentTimeMillis() / 600_000).openConnection();
            h.setConnectTimeout(10_000);
            h.setReadTimeout(15_000);
            if (h.getResponseCode() == 200) {
                JSONObject o = new JSONObject(new String(TileCache.drain(h.getInputStream()), "UTF-8"));
                p.edit().putString("def.key", o.optString("apiKey")).putString("def.db", o.optString("dbUrl"))
                        .putLong("def.at", System.currentTimeMillis()).apply();
            }
            h.disconnect();
        } catch (IOException | JSONException ignored) { // try again next time
        }
    }

    private java.util.concurrent.atomic.AtomicBoolean watchStop;

    /** v0.62: watches one room (co-op dungeons) and passes on every change; an empty path stops watching. */
    synchronized void watch(final String path, final Done done) {
        if (watchStop != null) watchStop.set(true);
        watchStop = null;
        if (path == null || path.isEmpty()) return;
        final java.util.concurrent.atomic.AtomicBoolean stop = new java.util.concurrent.atomic.AtomicBoolean(false);
        watchStop = stop;
        Thread t = new Thread(new Runnable() {
            @Override public void run() {
                try {
                    Friends f = friends();
                    if (f == null || stop.get()) return;
                    f.watch(path, new Fire.Sink() { @Override public void event(String json) { if (!stop.get()) done.done(json); } }, stop);
                } catch (Exception ignored) { // the room is gone, or no friend server
                }
            }
        }, "room-watch");
        t.setDaemon(true);
        t.start();
    }

    private synchronized Friends friends() {
        fetchConfig();
        String[] s = server();
        String id = s[0] + "|" + s[1];
        if (friends == null || !id.equals(serverId)) {
            serverId = id;
            final String prefix = "s" + Integer.toHexString(id.hashCode()) + ".";
            Fire.Saved saved = new Fire.Saved() { // each server has its own account and code
                public String get(String k) { return p.getString(prefix + k, null); }
                public void put(String k, String v) { p.edit().putString(prefix + k, v).commit(); }
            };
            Fire f = Fire.google(s[0], s[1], saved);
            friends = f.ready() ? new Friends(f, saved) : null;
        }
        return friends;
    }

    String mode() { return p.getString("mode", "off"); }

    // ---------- from the page ----------

    void act(final String action, final String args, final Done done) {
        work.execute(new Runnable() {
            @Override public void run() {
                String out;
                try {
                    out = run1(action, args == null || args.isEmpty() ? new JSONObject() : new JSONObject(args)).toString();
                } catch (Fire.Denied e) {
                    out = "{\"error\":\"denied\"}";
                } catch (IOException e) { // v0.77: Offline mode says so, apart from no connection
                    out = "offline mode".equals(e.getMessage()) ? "{\"error\":\"offlinemode\"}" : "{\"error\":\"offline\"}";
                } catch (JSONException | RuntimeException e) {
                    out = "{\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
                }
                done.done(out);
            }
        });
    }

    private JSONObject run1(String action, JSONObject a) throws IOException, JSONException {
        if (action.equals("cached")) return new JSONObject(last);
        if (action.equals("mode")) {
            String m = a.optString("mode");
            if (!m.matches("off|trip|always")) m = "off";
            p.edit().putString("mode", m).commit();
            ShareService.sync(c);
            Friends f = friends();
            if (f != null && m.equals("off")) f.unpublish();
            if (f != null && m.equals("trip") && TripService.live == null) f.unpublish();
            return look(true);
        }
        if (action.equals("server")) {
            String k = a.optString("key").trim(), d = a.optString("db").trim().replaceAll("/+$", "");
            if (!k.isEmpty() && (!k.matches("[A-Za-z0-9_-]{20,60}") || !d.matches("https://[A-Za-z0-9.-]+\\.(firebaseio\\.com|firebasedatabase\\.app)")))
                return new JSONObject().put("error", "That does not look like a Firebase key and database link.");
            p.edit().putString("own.key", k).putString("own.db", k.isEmpty() ? "" : d).remove("last").commit();
            last = "{}";
            return look(true);
        }
        Friends f = friends();
        if (f == null) return base().put("ready", false);
        String name = name();
        if (action.equals("state")) return look(true);
        if (action.equals("live")) { // live co-op and duels: small, quick reads and writes, no full friend refresh
            Object v = f.live(a.optString("op"), a.optString("path"), a.opt("data"));
            return new JSONObject().put("ok", true).put("me", f.uid()).put("data", v == null ? JSONObject.NULL : v);
        }
        if (action.equals("adv")) { // exploring: show friends where you are on the adventure map
            try {
                if (a.optBoolean("off") || mode().equals("off")) f.unpublishAdv();
                else f.publishAdv(a.getDouble("lat"), a.getDouble("lon"), a.optBoolean("spirit"));
            } catch (Fire.Denied old) { // the server's rules are older than v0.15: friends cannot be seen exploring there yet
            }
            return look(true);
        }
        if (action.equals("summon")) {
            // a friend's hero joins the battle: three times a day
            JSONObject snap = new JSONObject(last);
            JSONArray fs = snap.optJSONArray("friends");
            if (fs != null) for (int i = 0; i < fs.length(); i++) {
                JSONObject one = fs.getJSONObject(i);
                if (one.optString("uid").equals(a.optString("uid")) && one.has("hero")) {
                    if (!Hero.summon(c)) return new JSONObject().put("error", "No summons left today");
                    return new JSONObject().put("summoned", one.getJSONObject("hero"));
                }
            }
            return new JSONObject().put("error", "That friend has no hero yet");
        }
        if (action.equals("add")) return look(true).put("added", f.add(a.optString("code"), name));
        if (action.equals("accept")) f.accept(a.getString("uid"));
        else if (action.equals("decline")) f.decline(a.getString("uid"));
        else if (action.equals("remove")) f.remove(a.getString("uid"));
        else if (action.equals("answer")) {
            String st = a.getString("status");
            if (!st.matches("accepted|declined|claimed")) throw new JSONException("bad status");
            f.answer(a.getString("id"), st);
        } else if (action.equals("confirm")) f.confirm(a.getString("to"), a.getString("id"));
        else if (action.equals("cancel")) {
            JSONObject e = sentEntry(a.getString("id"));
            f.cancel(a.getString("to"), a.getString("id"));
            // taking back a quest nobody finished gives the coins back
            if (e != null && !e.optBoolean("settled")) Wallet.refund(c, e.optInt("coins"));
        } else if (action.equals("forget")) f.forget(a.getString("to"), a.getString("id"));
        else if (action.equals("tick")) f.tick(a.getString("id"), Math.max(0, Math.min(9, a.getInt("i"))), a.getBoolean("done"));
        else if (action.equals("proof")) {
            String pic = a.getString("jpeg");
            if (!pic.startsWith("data:image/jpeg;base64,") || pic.length() >= 400000) return look(false).put("error", "That picture is too big.");
            f.proof(a.getString("id"), pic);
        } else if (action.equals("photo")) {
            String pic = f.proofOf(a.getString("to"), a.getString("id"));
            return new JSONObject().put("photo", pic == null ? "" : pic);
        } else if (action.equals("give")) {
            int lvl = Wallet.level(c), coins = Math.max(0, a.optInt("coins"));
            if (coins > PER_LEVEL * lvl) return look(false).put("error", "At level " + lvl + " a quest can hold up to " + PER_LEVEL * lvl + " Lumens.");
            if (coins > dayLeft()) return look(false).put("error", "You can give " + dayLeft() + " more Lumens today.");
            if (!Wallet.spend(c, coins, "Quest reward")) return look(false).put("error", "Not enough Lumens.");
            JSONObject place = a.optJSONObject("place");
            JSONArray todo = null;
            if (a.optJSONArray("items") != null) {
                todo = new JSONArray();
                for (int i = 0; i < Math.min(10, a.getJSONArray("items").length()); i++) {
                    String t = cut(a.getJSONArray("items").optString(i), 60);
                    if (!t.isEmpty()) todo.put(t);
                }
                if (todo.length() == 0) todo = null;
            }
            if (place != null) place = new JSONObject().put("lat", place.getDouble("lat")).put("lon", place.getDouble("lon"))
                    .put("radius", Math.max(50, Math.min(20000, place.optInt("radius", 300)))).put("name", cut(place.optString("name"), 80));
            try {
                f.give(a.getString("to"), name, place != null ? "place" : todo != null ? "list" : "task", cut(a.getString("title"), 80), place, coins,
                        cut(a.optString("treat"), 60), todo, a.optBoolean("photo"));
            } catch (IOException e) {
                Wallet.refund(c, coins);
                throw e;
            }
            gaveToday(coins);
        } else throw new JSONException("unknown " + action);
        return look(true);
    }

    private static String cut(String s, int n) { s = s == null ? "" : s.trim(); return s.length() > n ? s.substring(0, n) : s; }

    private String name() { String n = cut(Store.text(c, "name"), 30); return n.isEmpty() ? "Traveler" : n; }

    private JSONObject base() throws JSONException {
        String[] s = server();
        int lvl = Wallet.level(c);
        return new JSONObject().put("ready", true).put("mode", mode()).put("server", s[1].isEmpty() ? "none" : s[2])
                .put("ownDb", p.getString("own.db", "")).put("level", lvl).put("perQuest", PER_LEVEL * lvl).put("dayLeft", dayLeft())
                .put("coins", Wallet.coins(c));
    }

    // ---------- coins given per day ----------

    private String today() { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()); }

    private int dayLeft() {
        int given = today().equals(p.getString("gave.day", "")) ? p.getInt("gave.n", 0) : 0;
        return Math.max(0, DAY_PER_LEVEL * Wallet.level(c) - given);
    }

    private void gaveToday(int n) {
        int given = today().equals(p.getString("gave.day", "")) ? p.getInt("gave.n", 0) : 0;
        p.edit().putString("gave.day", today()).putInt("gave.n", given + n).commit();
    }

    // ---------- looking for news ----------

    /** Reads everything, pays rewards, checks place quests, and notifies about anything new. */
    private synchronized JSONObject look(boolean fresh) throws IOException, JSONException {
        Friends f = friends();
        if (f == null) return base().put("ready", false);
        if (!fresh) return new JSONObject(last).put("ready", true);
        String marker = Store.text(c, "marker");
        JSONObject me = f.me(name(), Wallet.level(c), marker.length() > 20 ? "" : marker);
        try {
            f.hero(Hero.card(c));
        } catch (Fire.Denied old) { // the server's rules are older than RPG mode
        } catch (JSONException ignored) {
        }
        JSONObject snap = f.snapshot();
        lastLook = System.currentTimeMillis();
        settle(f, snap);
        JSONObject out = base();
        for (java.util.Iterator<String> i = snap.keys(); i.hasNext(); ) { String k = i.next(); out.put(k, snap.get(k)); }
        out.put("me", me).put("at", System.currentTimeMillis());
        last = out.toString();
        p.edit().putString("last", last).apply();
        return out;
    }

    private JSONObject sentEntry(String id) {
        try {
            JSONArray a = new JSONArray(friendsSaved("fr.sent", "[]"));
            for (int i = 0; i < a.length(); i++) if (a.getJSONObject(i).optString("id").equals(id)) return a.getJSONObject(i);
        } catch (JSONException ignored) {
        }
        return null;
    }

    private String friendsSaved(String k, String def) {
        String id = serverId;
        return p.getString("s" + Integer.toHexString(id.hashCode()) + "." + k, def);
    }

    private void settle(Friends f, JSONObject snap) throws IOException, JSONException {
        String seen = "," + p.getString("seen", "") + ",", paid = "," + p.getString("paid", "") + ",";
        StringBuilder newSeen = new StringBuilder(), newPaid = new StringBuilder();
        Location here = TripService.lastKnown(c);
        JSONArray req = snap.getJSONArray("requests");
        for (int i = 0; i < req.length(); i++) {
            JSONObject r = req.getJSONObject(i);
            String key = "r" + r.getString("uid");
            if (!seen.contains("," + key + ",")) notify(key, r.optString("name", "Someone") + " wants to be friends", "Open Friends to accept");
            newSeen.append(key).append(',');
        }
        JSONArray qs = snap.getJSONArray("quests");
        for (int i = 0; i < qs.length(); i++) {
            JSONObject q = qs.getJSONObject(i);
            String id = q.getString("id"), st = q.optString("status");
            if (!seen.contains(",q" + id + ",") && st.equals("open"))
                notify("q" + id, q.optString("name") + " gave you a quest", q.optString("title") + (q.optInt("coins") > 0 ? " · " + q.optInt("coins") + " Lumens" : ""));
            newSeen.append("q").append(id).append(',');
            if (st.equals("accepted") && q.optString("kind").equals("place") && here != null && q.has("place")) {
                JSONObject pl = q.getJSONObject("place");
                float[] d = new float[1];
                Location.distanceBetween(here.getLatitude(), here.getLongitude(), pl.getDouble("lat"), pl.getDouble("lon"), d);
                if (d[0] <= pl.optInt("radius", 300) + Math.min(here.getAccuracy(), 100)) {
                    f.answer(id, "done");
                    q.put("status", "done");
                    st = "done";
                }
            }
            if (st.equals("done") && !paid.contains("," + id + ",")) {
                Wallet.add(c, q.optInt("coins"), "Quest from " + q.optString("name") + ": " + q.optString("title"));
                notify("d" + id, "Quest complete!", q.optString("title") + (q.optString("treat").isEmpty() ? "" : " · " + q.optString("treat")));
                paid += id + ",";
            }
            if (paid.contains("," + id + ",")) newPaid.append(id).append(',');
        }
        // quests you gave: a decline gives the coins back
        JSONArray given = snap.getJSONArray("given");
        for (int i = 0; i < given.length(); i++) {
            JSONObject g = given.getJSONObject(i);
            String id = g.getString("id"), st = g.optString("status"), key = "g" + id + st;
            if (st.equals("declined") || st.equals("gone")) {
                JSONObject e = sentEntry(id);
                // coins come back only for a quest that was declined, or cleared before anyone took it on
                String was = e == null ? "" : e.optString("last", "open");
                if (e != null && !e.optBoolean("settled") && (st.equals("declined") || was.equals("open") || was.equals("declined")))
                    Wallet.refund(c, g.optInt("coins"));
                if (st.equals("declined")) notify(key, g.optString("toName") + " declined your quest", g.optString("title") + " · Lumens returned");
                f.forget(g.getString("to"), id);
                if (st.equals("declined")) markSent(id, false, "declined");
            } else {
                if (!seen.contains("," + key + ",") && (st.equals("claimed") || st.equals("done") || st.equals("accepted")))
                    notify(key, g.optString("toName") + (st.equals("claimed") ? " says the quest is done" : st.equals("done") ? " finished your quest" : " accepted your quest"),
                            g.optString("title") + (st.equals("claimed") ? (g.has("proofAt") ? " · with a photo" : "") + " · tap to confirm" : ""));
                newSeen.append(key).append(',');
                markSent(id, st.equals("done"), st);
            }
        }
        p.edit().putString("seen", newSeen.toString()).putString("paid", newPaid.toString()).apply();
    }

    /** Remembers the last state seen of a quest you gave, and whether it was finished. */
    private void markSent(String id, boolean done, String last) throws JSONException {
        String prefix = "s" + Integer.toHexString(serverId.hashCode()) + ".";
        JSONArray a = new JSONArray(p.getString(prefix + "fr.sent", "[]"));
        for (int i = 0; i < a.length(); i++) if (a.getJSONObject(i).optString("id").equals(id)) {
            a.getJSONObject(i).put("last", last);
            if (done) a.getJSONObject(i).put("settled", true);
        }
        p.edit().putString(prefix + "fr.sent", a.toString()).commit();
    }

    private void notify(String key, String title, String text) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null) return;
        nm.createNotificationChannel(new NotificationChannel("friends", "Friends and quests", 3 /* default importance */));
        Intent open = new Intent(c, MainActivity.class).setAction("friends").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        nm.notify("friends", key.hashCode(), new Notification.Builder(c, "friends").setSmallIcon(R.drawable.ic_note).setContentTitle(title)
                .setContentText(text).setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(c, 7, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT)).build());
    }

    // ---------- sharing where you are ----------

    /** A new position. Sent when sharing is on, at most once a minute unless you moved a lot. */
    void located(final Location l, final boolean onTrip, final String stop) {
        String m = mode();
        if (m.equals("off") || (m.equals("trip") && !onTrip)) return;
        float[] d = new float[1];
        if (sentLat < 900) Location.distanceBetween(sentLat, sentLon, l.getLatitude(), l.getLongitude(), d);
        long now = System.currentTimeMillis();
        boolean due = now - lastSent > 60_000 || (sentLat < 900 && d[0] > 300 && now - lastSent > 20_000) || sentLat > 900;
        if (!due) return;
        lastSent = now;
        sentLat = l.getLatitude();
        sentLon = l.getLongitude();
        work.execute(new Runnable() {
            @Override public void run() {
                try {
                    Friends f = friends();
                    if (f == null) return;
                    f.publish(l.getLatitude(), l.getLongitude(), l.getAccuracy(), onTrip, onTrip ? stop : null);
                    if (System.currentTimeMillis() - lastLook > 3 * 60_000) look(true);
                } catch (IOException | JSONException | RuntimeException ignored) { // next time
                }
            }
        });
    }

    /** The trip ended: with sharing only during trips, stop showing where you are. */
    void tripOver() {
        if (!mode().equals("trip")) return;
        work.execute(new Runnable() {
            @Override public void run() {
                try {
                    Friends f = friends();
                    if (f != null) f.unpublish();
                } catch (IOException ignored) {
                }
                sentLat = 999;
            }
        });
    }

    /** Checked every half hour, so requests and quests are noticed with the app closed. */
    static void schedule(Context c) {
        JobScheduler js = c.getSystemService(JobScheduler.class);
        if (js == null || js.getPendingJob(77) != null) return;
        js.schedule(new JobInfo.Builder(77, new ComponentName(c, Job.class)).setPeriodic(30 * 60_000L)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).build());
    }

    public static class Job extends JobService {
        @Override public boolean onStartJob(final JobParameters params) {
            try {
                Steps.sample(this);
                Quests.morning(this);
            } catch (RuntimeException ignored) {
            }
            get(this).act("state", "", new Done() {
                @Override public void done(String json) { jobFinished(params, false); }
            });
            return true;
        }

        @Override public boolean onStopJob(JobParameters params) { return true; }
    }
}
