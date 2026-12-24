package app.wakemethere;

import android.content.Context;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.IOException;

/** What the app's pages may load: their own files and map pieces, nothing else. */
final class Web {
    static final String HOME = "https://appassets.androidplatform.net/";
    private static final String TILES = "https://tile.openstreetmap.org/";

    private Web() {}

    static WebResourceResponse serve(Context c, Tiles tiles, WebResourceRequest r) {
        String u = r.getUrl().toString();
        if (u.startsWith(TILES)) return tiles.picture(u);
        if (u.startsWith(HOME + "drawn/")) return tiles.drawn(r.getUrl().getPath());
        if (u.startsWith(HOME + "my/icon")) { // your own picture
            java.io.File f = new java.io.File(c.getFilesDir(), "icon");
            try {
                return new WebResourceResponse(Store.prefs(c).getString("iconType", "image/png"), null, new java.io.FileInputStream(f));
            } catch (IOException e) {
                return Tiles.none(404);
            }
        }
        if (u.startsWith(HOME + "my/voice/")) { // v0.57: a Voice Studio clip
            WebResourceResponse v = Voices.serve(c, r.getUrl().getPath());
            return v != null ? v : Tiles.none(404);
        }
        if (u.startsWith(HOME)) {
            String path = r.getUrl().getPath().substring(1);
            if (path.contains("..")) return Tiles.none(404);
            String type = path.endsWith(".html") ? "text/html" : path.endsWith("js") ? "text/javascript"
                    : path.endsWith(".woff2") ? "font/woff2" : "text/css";
            try {
                WebResourceResponse w = new WebResourceResponse(type, type.startsWith("font") ? null : "utf-8", c.getAssets().open(path));
                return w;
            } catch (IOException ignored) {
            }
        }
        return Tiles.none(404);
    }
}
