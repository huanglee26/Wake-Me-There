package app.wakemethere;

import java.io.IOException;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import org.json.JSONException;
import org.json.JSONObject;
import org.json.JSONTokener;

/**
 * Talks to Firebase over the web: an anonymous account and the Realtime Database.
 * No Google libraries needed. No Android code in here, so it can be tested on any computer.
 */
final class Fire {
    interface Saved {
        String get(String key);
        void put(String key, String value);
    }

    static final class Denied extends IOException {
        Denied() { super("permission denied"); }
    }

    private final String key, db, authUrl, tokenUrl;
    private final Saved saved;

    Fire(String key, String db, String authUrl, String tokenUrl, Saved saved) {
        this.key = key;
        this.db = db.replaceAll("/+$", "");
        this.authUrl = authUrl;
        this.tokenUrl = tokenUrl;
        this.saved = saved;
    }

    static Fire google(String key, String db, Saved s) {
        return new Fire(key, db, "https://identitytoolkit.googleapis.com/v1/accounts:signUp",
                "https://securetoken.googleapis.com/v1/token", s);
    }

    boolean ready() { return key.length() > 10 && db.startsWith("https://"); }

    /** This phone's account id. Made the first time, then kept. */
    synchronized String uid() throws IOException {
        token();
        return saved.get("fb.uid");
    }

    private synchronized String token() throws IOException {
        String t = saved.get("fb.token"), exp = saved.get("fb.exp"), refresh = saved.get("fb.refresh");
        long left = exp == null ? 0 : Long.parseLong(exp) - System.currentTimeMillis();
        if (t != null && left > 120_000) return t;
        try {
            if (refresh != null) {
                JSONObject r = call("POST", tokenUrl + "?key=" + key,
                        "grant_type=refresh_token&refresh_token=" + URLEncoder.encode(refresh, "UTF-8"), "application/x-www-form-urlencoded", null);
                keep(r.getString("id_token"), r.getString("refresh_token"), r.getString("user_id"), r.getString("expires_in"));
            } else {
                JSONObject r = call("POST", authUrl + "?key=" + key, "{\"returnSecureToken\":true}", "application/json", null);
                keep(r.getString("idToken"), r.getString("refreshToken"), r.getString("localId"), r.getString("expiresIn"));
            }
        } catch (JSONException e) {
            throw new IOException(e);
        }
        return saved.get("fb.token");
    }

    private void keep(String token, String refresh, String uid, String secs) {
        saved.put("fb.token", token);
        saved.put("fb.refresh", refresh);
        saved.put("fb.uid", uid);
        saved.put("fb.exp", String.valueOf(System.currentTimeMillis() + Long.parseLong(secs) * 1000));
    }

    /** A JSON object, array, string, number, boolean, or null when nothing is there. */
    Object get(String path) throws IOException { return db("GET", path, null); }

    void put(String path, Object value) throws IOException {
        db("PUT", path, value instanceof String ? JSONObject.quote((String) value) : JSONObject.wrap(value).toString()); // a bare string is not JSON
    }

    /** Changes several places at once: either all of them, or none. Keys are paths, null deletes. */
    void update(String path, JSONObject changes) throws IOException { db("PATCH", path, changes.toString()); }

    void delete(String path) throws IOException { db("DELETE", path, null); }

    /** Adds under a new unique key and returns the key. */
    String push(String path, JSONObject value) throws IOException {
        Object r = db("POST", path, value.toString());
        if (!(r instanceof JSONObject)) throw new IOException("no key");
        return ((JSONObject) r).optString("name");
    }

    private Object db(String method, String path, String body) throws IOException {
        if (!path.matches("[A-Za-z0-9_/-]*")) throw new IOException("bad path");
        for (int tries = 0; ; tries++) {
            String url = db + "/" + path + ".json?auth=" + token();
            try {
                return call(method, url, body, "application/json", null).opt("v");
            } catch (Denied d) {
                if (tries > 0) throw d;
                saved.put("fb.exp", "0"); // maybe the pass ran out: get a fresh one and try once more
            } catch (JSONException e) {
                throw new IOException(e);
            }
        }
    }

    /** Sends a request. The answer comes back as {"v": answer}, or the answer object itself for sign in. */
    private static JSONObject call(String method, String url, String body, String type, String unused) throws IOException, JSONException {
        Net.check(); // v0.77: Offline mode, or no connection: fail at once
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        try {
            h.setConnectTimeout(10_000);
            h.setReadTimeout(20_000);
            h.setRequestProperty("User-Agent", "WakeMeThere");
            // the database accepts these in place of methods Java cannot send
            if (method.equals("PATCH") || method.equals("DELETE")) {
                h.setRequestMethod("POST");
                h.setRequestProperty("X-HTTP-Method-Override", method);
            } else h.setRequestMethod(method);
            if (body != null || method.equals("PATCH") || method.equals("DELETE")) {
                h.setDoOutput(true);
                h.setRequestProperty("Content-Type", type);
                OutputStream o = h.getOutputStream();
                o.write((body == null ? "" : body).getBytes("UTF-8"));
                o.close();
            }
            int code = h.getResponseCode();
            if (code == 401 || code == 403) throw new Denied();
            if (code / 100 != 2) throw new IOException("http " + code);
            String s = new String(TileCache.drain(h.getInputStream()), "UTF-8").trim();
            Object v = s.isEmpty() ? null : new JSONTokener(s).nextValue();
            if (url.contains(".json?")) return new JSONObject().put("v", v == null ? JSONObject.NULL : v);
            return (JSONObject) v;
        } finally {
            h.disconnect();
        }
    }

    /** v0.62: something that takes the changes of a watched place as they happen. */
    interface Sink { void event(String json); }

    /** Watches one place on the database and passes on every change ({"ev": "put"|"patch", "d": {"path", "data"}}) until stop is set.
     *  The database pushes changes over one open connection (server-sent events), so co-op dungeons stay in step without asking every second. */
    void stream(String path, Sink sink, java.util.concurrent.atomic.AtomicBoolean stop) {
        if (!path.matches("[A-Za-z0-9_/-]*")) return;
        int fails = 0;
        while (!stop.get()) {
            HttpURLConnection h = null;
            try {
                Net.check(); // v0.77: Offline mode, or no connection: fail at once
                h = (HttpURLConnection) new URL(db + "/" + path + ".json?auth=" + token()).openConnection();
                h.setRequestProperty("Accept", "text/event-stream");
                h.setRequestProperty("User-Agent", "WakeMeThere");
                h.setConnectTimeout(10_000);
                h.setReadTimeout(75_000); // the database sends a keep-alive every 30 seconds
                int code = h.getResponseCode();
                if (code == 401 || code == 403) { saved.put("fb.exp", "0"); throw new IOException("denied"); }
                if (code / 100 != 2) throw new IOException("http " + code);
                java.io.BufferedReader r = new java.io.BufferedReader(new java.io.InputStreamReader(h.getInputStream(), "UTF-8"));
                String ev = null, line;
                fails = 0;
                while (!stop.get() && (line = r.readLine()) != null) {
                    if (line.startsWith("event:")) ev = line.substring(6).trim();
                    else if (line.startsWith("data:")) {
                        String d = line.substring(5).trim();
                        if ("put".equals(ev) || "patch".equals(ev)) sink.event("{\"ev\":\"" + ev + "\",\"d\":" + d + "}");
                        else if ("auth_revoked".equals(ev) || "cancel".equals(ev)) { saved.put("fb.exp", "0"); break; }
                    }
                }
            } catch (IOException e) {
                fails++;
            } finally {
                if (h != null) h.disconnect();
            }
            if (stop.get()) return;
            // quick to come back after a short drop, then slower: up to a minute between tries while offline
            try { Thread.sleep(Math.min(60_000, 400L << Math.min(8, Math.max(0, fails - 1)))); } catch (InterruptedException e) { return; }
        }
    }
}
