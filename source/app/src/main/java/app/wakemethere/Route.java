package app.wakemethere;

import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * The road route to the stop, like the line in a game. Asked from the free OSRM demo server, which allows
 * one request a second for non-commercial use: this asks far less, at the start and when you leave the route.
 * No Android code in here, so it can be tested on any computer.
 */
final class Route {
    static String server = "https://router.project-osrm.org/route/v1/driving/";
    private static final long MIN_GAP_MS = 20_000;

    /** lon, lat pairs along the road */
    double[] lon = new double[0], lat = new double[0];
    double metres, secs;
    int version;
    private long askedAt;
    private int offCount;

    boolean has() { return lon.length > 1; }

    /** Should we ask again? On the first position, and after two positions far from the line. */
    boolean wanted(double la, double lo, long now) { return wanted(la, lo, 30, now); }

    /**
     * Took another way? Off the line by more than 50 m (more when the GPS is vague) for 3 positions in a row.
     * Counts even while waiting between requests, so a new route comes as soon as one may be asked.
     */
    boolean wanted(double la, double lo, double accuracy, long now) {
        // a route from the saved map is swapped for the server's once the internet is back (every 3 minutes)
        if (offline && now - askedAt > 180_000) return true;
        if (has()) {
            double limit = Math.max(50, Math.min(150, accuracy * 1.5 + 20));
            offCount = away(la, lo) > limit ? offCount + 1 : 0;
        }
        if (now - askedAt < MIN_GAP_MS && askedAt != 0) return false;
        return !has() || offCount >= 3;
    }

    /** How many new routes were found after the first one. */
    int rerouted;
    /** The route came from the saved map, without internet. */
    boolean offline;

    /** A road route from the saved map, for when the route server cannot be reached. */
    synchronized void fromMap(JSONArray c, double metres, double secs) throws JSONException {
        boolean again = has();
        set(c, metres, secs);
        offline = true;
        offCount = 0;
        if (again) rerouted++;
    }

    /** Fetches the route. Runs off the main thread. Returns false if there is no internet or no road. */
    boolean fetch(double fromLat, double fromLon, double toLat, double toLon, long now) { return fetch(fromLat, fromLon, toLat, toLon, -1, now); }

    /** heading: the way you are moving, in degrees, or -1. The new route then starts that way instead of turning back. */
    boolean fetch(double fromLat, double fromLon, double toLat, double toLon, float heading, long now) {
        askedAt = now;
        boolean again = has();
        try {
            String u = server + String.format(Locale.US, "%.6f,%.6f;%.6f,%.6f", fromLon, fromLat, toLon, toLat)
                    + "?overview=full&geometries=geojson&steps=false&alternatives=false"
                    + (heading >= 0 ? String.format(Locale.US, "&bearings=%d,60;", Math.round(heading) % 360) : "");
            Net.check(); // v0.77: Offline mode, or no connection: fail at once
            HttpURLConnection h = (HttpURLConnection) new URL(u).openConnection();
            JSONObject o;
            try {
                h.setConnectTimeout(10_000);
                h.setReadTimeout(20_000);
                h.setRequestProperty("User-Agent", TileCache.AGENT);
                if (h.getResponseCode() != 200) return false;
                o = new JSONObject(new String(TileCache.drain(h.getInputStream()), "UTF-8"));
            } finally {
                h.disconnect();
            }
            if (!"Ok".equals(o.optString("code"))) return heading >= 0 && fetch(fromLat, fromLon, toLat, toLon, -1, now); // no road that way: any road
            JSONObject r = o.getJSONArray("routes").getJSONObject(0);
            JSONArray c = r.getJSONObject("geometry").getJSONArray("coordinates");
            set(c, r.optDouble("distance"), r.optDouble("duration"));
            offline = false;
            offCount = 0;
            if (again) rerouted++;
            return has();
        } catch (IOException | JSONException | RuntimeException e) {
            return false;
        }
    }

    /** Keeps at most about 400 points, dropping ones that hardly change the shape. */
    synchronized void set(JSONArray c, double metres, double secs) throws JSONException {
        int n = c.length();
        double[] x = new double[n], y = new double[n];
        for (int i = 0; i < n; i++) {
            x[i] = c.getJSONArray(i).getDouble(0);
            y[i] = c.getJSONArray(i).getDouble(1);
        }
        double tol = 3;
        boolean[] keep;
        int kept;
        do {
            keep = new boolean[n];
            simplify(x, y, 0, n - 1, tol, keep);
            keep[0] = keep[n - 1] = true;
            kept = 0;
            for (boolean k : keep) if (k) kept++;
            tol *= 2;
        } while (kept > 400);
        lon = new double[kept];
        lat = new double[kept];
        for (int i = 0, j = 0; i < n; i++) if (keep[i]) { lon[j] = x[i]; lat[j++] = y[i]; }
        this.metres = metres;
        this.secs = secs;
        version++;
    }

    void clear() {
        lon = lat = new double[0];
        askedAt = 0;
        offCount = rerouted = 0;
        version++;
    }

    /** Douglas-Peucker in metres */
    private static void simplify(double[] x, double[] y, int a, int b, double tol, boolean[] keep) {
        if (b <= a + 1) return;
        double k = Math.cos(Math.toRadians(y[a])) * 111320, best = -1;
        int at = -1;
        for (int i = a + 1; i < b; i++) {
            double d = seg((x[i] - x[a]) * k, (y[i] - y[a]) * 110540, (x[b] - x[a]) * k, (y[b] - y[a]) * 110540);
            if (d > best) { best = d; at = i; }
        }
        if (best > tol) {
            keep[at] = true;
            simplify(x, y, a, at, tol, keep);
            simplify(x, y, at, b, tol, keep);
        }
    }

    /** Distance from the point (px, py) to the line from 0,0 to (bx, by). */
    private static double seg(double px, double py, double bx, double by) {
        double len = bx * bx + by * by, u = len == 0 ? 0 : Math.max(0, Math.min(1, (px * bx + py * by) / len));
        return Math.hypot(px - u * bx, py - u * by);
    }

    /** Metres from a position to the nearest part of the route. */
    synchronized double away(double la, double lo) {
        double k = Math.cos(Math.toRadians(la)) * 111320, best = Double.MAX_VALUE;
        for (int i = 0; i + 1 < lon.length; i++) {
            double ax = (lon[i] - lo) * k, ay = (lat[i] - la) * 110540, bx = (lon[i + 1] - lo) * k, by = (lat[i + 1] - la) * 110540;
            best = Math.min(best, seg(-ax, -ay, bx - ax, by - ay));
        }
        return best;
    }

    synchronized JSONObject json() throws JSONException {
        JSONArray c = new JSONArray();
        for (int i = 0; i < lon.length; i++) {
            c.put(new JSONArray().put(Math.round(lon[i] * 1e6) / 1e6).put(Math.round(lat[i] * 1e6) / 1e6));
        }
        return new JSONObject().put("v", version).put("line", c).put("metres", metres).put("secs", secs).put("rerouted", rerouted).put("offline", offline);
    }
}
