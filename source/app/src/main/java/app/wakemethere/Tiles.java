package app.wakemethere;

import android.content.Context;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONObject;

/** Answers the page's map requests: from the saved map first, then from the internet, then from what was seen before. */
final class Tiles {
    private static final Pattern DRAWN = Pattern.compile("/drawn/(\\d{1,2})/(\\d{1,8})/(\\d{1,8})");
    private static final String SOURCE = "https://tiles.openfreemap.org/planet";

    private final Context c;
    private final TileCache cache;
    private volatile String address;
    private long askedAt;

    Tiles(Context c) {
        this.c = c.getApplicationContext();
        cache = new TileCache(this.c);
    }

    /** A picture for the simple map. */
    WebResourceResponse picture(String url) {
        return answer("image/png", cache.get(url));
    }

    /** A piece of the sharp map. */
    WebResourceResponse drawn(String path) {
        Matcher m = DRAWN.matcher(path);
        if (!m.matches()) return none(404);
        int z = Integer.parseInt(m.group(1)), x = Integer.parseInt(m.group(2)), y = Integer.parseInt(m.group(3));
        MapFile f = OfflineMap.get(c).map();
        if (f != null) {
            try {
                byte[] b = f.tile(z, x, y);
                if (b != null) return answer("application/x-protobuf", b);
            } catch (IOException | RuntimeException ignored) { // deleted a moment ago
            }
        }
        String a = address();
        byte[] b = a == null ? null : cache.get(a.replace("{z}", "" + z).replace("{x}", "" + x).replace("{y}", "" + y),
                "drawn/" + z + "/" + x + "/" + y);
        if (b != null) return answer("application/x-protobuf", b);
        // inside the saved area, nothing there means open sea, not a problem
        return f != null && f.covers(z, x, y) ? none(204) : none(504);
    }

    /** The address of the newest online map, which changes every few weeks. */
    private synchronized String address() {
        if (address != null) return address;
        String saved = Store.prefs(c).getString("drawnAt", null);
        if (System.currentTimeMillis() - askedAt < 15_000) return saved;
        askedAt = System.currentTimeMillis();
        try {
            byte[] b = cache.fetch(SOURCE);
            String a = new JSONObject(new String(b, "UTF-8")).getJSONArray("tiles").getString(0);
            if (a.startsWith("https://tiles.openfreemap.org/")) {
                address = a;
                Store.prefs(c).edit().putString("drawnAt", a).apply();
                return a;
            }
        } catch (Exception ignored) {
        }
        return saved;
    }

    private static WebResourceResponse answer(String type, byte[] b) {
        return b == null ? none(504) : new WebResourceResponse(type, null, new ByteArrayInputStream(b));
    }

    static WebResourceResponse none(int code) {
        WebResourceResponse r = new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
        r.setStatusCodeAndReasonPhrase(code, code == 204 ? "Empty" : "Not available");
        return r;
    }
}
