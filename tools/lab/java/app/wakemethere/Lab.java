package app.wakemethere;

import android.content.Context;
import com.sun.net.httpserver.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import org.json.JSONObject;

/**
 * The lab: runs the game page in a desktop browser. It serves assets/ and answers the page's Phone.game calls with the
 * real Hero.java, so tests play the real rules. With a .pmtiles file (LAB_MAP), it also serves the sharp map's pieces.
 * Usage: java -cp ... app.wakemethere.Lab ASSETS_DIR PORT
 */
public class Lab {
    static Context C = new Context();
    static MapFile MAP;

    static String q(HttpExchange x, String k) {
        String raw = x.getRequestURI().getRawQuery(); if (raw == null) return "";
        for (String p : raw.split("&")) { int i = p.indexOf('='); if (i > 0 && p.substring(0, i).equals(k)) return URLDecoder.decode(p.substring(i + 1), StandardCharsets.UTF_8); }
        return "";
    }
    static void send(HttpExchange x, int code, byte[] b, String type) throws IOException {
        x.getResponseHeaders().set("Content-Type", type);
        x.sendResponseHeaders(code, code == 204 ? -1 : b.length);
        if (code != 204) x.getResponseBody().write(b);
        x.close();
    }
    static String type(String p) {
        String[][] t = {{".html", "text/html; charset=utf-8"}, {".js", "text/javascript; charset=utf-8"}, {".mjs", "text/javascript; charset=utf-8"},
            {".css", "text/css; charset=utf-8"}, {".png", "image/png"}, {".webp", "image/webp"}, {".jpg", "image/jpeg"}, {".svg", "image/svg+xml"},
            {".json", "application/json"}, {".md", "text/markdown; charset=utf-8"}, {".mp3", "audio/mpeg"}, {".ogg", "audio/ogg"}, {".wav", "audio/wav"},
            {".woff2", "font/woff2"}, {".ttf", "font/ttf"}, {".wasm", "application/wasm"}, {".pbf", "application/x-protobuf"}};
        for (String[] e : t) if (p.endsWith(e[0])) return e[1];
        return "application/octet-stream";
    }

    public static void main(String[] a) throws Exception {
        Path root = Paths.get(a[0]).toAbsolutePath().normalize();
        String map = System.getenv("LAB_MAP");
        if (map != null && Files.isRegularFile(Paths.get(map))) MAP = new MapFile(new File(map));
        HttpServer s = HttpServer.create(new InetSocketAddress("127.0.0.1", Integer.parseInt(a[1])), 0);
        s.setExecutor(java.util.concurrent.Executors.newFixedThreadPool(4));
        s.createContext("/api/game", x -> {
            String out;
            try { String args = q(x, "args"); out = Hero.act(C, q(x, "a"), args.isEmpty() ? new JSONObject() : new JSONObject(args)).toString(); }
            catch (Exception e) { e.printStackTrace(); out = "{\"error\":\"Something went wrong\"}"; }
            send(x, 200, out.getBytes(StandardCharsets.UTF_8), "application/json");
        });
        s.createContext("/api/seed", x -> { // patch the saved hero (a null value removes a field)
            try {
                android.content.SharedPreferences sp = C.getSharedPreferences("hero", 0);
                JSONObject h = new JSONObject(sp.getString("me", "{}")), patch = new JSONObject(q(x, "patch"));
                for (String k : patch.keySet()) { if (patch.isNull(k)) h.remove(k); else h.put(k, patch.get(k)); }
                sp.edit().putString("me", h.toString()).commit();
                send(x, 200, h.toString().getBytes(StandardCharsets.UTF_8), "application/json");
            } catch (Exception e) { e.printStackTrace(); send(x, 500, new byte[0], "text/plain"); }
        });
        s.createContext("/api/raw", x -> { // replace the whole saved hero (old-save tests)
            try { C.getSharedPreferences("hero", 0).edit().putString("me", q(x, "hero")).commit(); send(x, 200, "{}".getBytes(), "application/json"); }
            catch (Exception e) { send(x, 500, new byte[0], "text/plain"); }
        });
        s.createContext("/api/reset", x -> { Net.setMode(null, false); // a fresh phone: every saved setting and the hero are gone
            Context.P.clear(); Wallet.coins = 3663; send(x, 200, "{}".getBytes(), "application/json");
        });
        s.createContext("/api/net", x -> { String m = q(x, "mode"); if (m != null && !m.isEmpty()) Net.setMode(null, "1".equals(m)); send(x, 200, Net.state().getBytes(), "application/json"); });
        s.createContext("/api/friends", x -> { // the stand-in friend server: ?u=player&a=action&args=json
            String out; try { out = LabFriends.call(q(x, "u") == null || q(x, "u").isEmpty() ? "A" : q(x, "u"), q(x, "a"), q(x, "args")); } catch (Exception e) { e.printStackTrace(); out = "{}"; }
            send(x, 200, out.getBytes(StandardCharsets.UTF_8), "application/json"); });
        s.createContext("/api/friendsreset", x -> { LabFriends.reset(); send(x, 200, "{}".getBytes(), "application/json"); });
        s.createContext("/api/coins", x -> { Wallet.coins = Integer.parseInt(q(x, "n")); send(x, 200, "{}".getBytes(), "application/json"); });
        s.createContext("/api/catalog", x -> { String out; try { out = Hero.catalog().toString(); } catch (Exception e) { e.printStackTrace(); out = "{}"; } send(x, 200, out.getBytes(StandardCharsets.UTF_8), "application/json"); });
        s.createContext("/drawn/", x -> { // the sharp map's pieces, as the phone serves them (Tiles.drawn)
            String[] p = x.getRequestURI().getPath().split("/");
            try {
                if (MAP == null || p.length < 5) { send(x, 204, new byte[0], "text/plain"); return; }
                byte[] b = MAP.tile(Integer.parseInt(p[2]), Integer.parseInt(p[3]), Integer.parseInt(p[4]));
                if (b == null) send(x, 204, new byte[0], "text/plain"); else send(x, 200, b, "application/x-protobuf");
            } catch (Exception e) { send(x, 204, new byte[0], "text/plain"); }
        });
        s.createContext("/", x -> {
            String p = x.getRequestURI().getPath(); if (p.equals("/")) p = "/index.html";
            Path f = root.resolve(p.substring(1)).normalize();
            if (!f.startsWith(root) || !Files.isRegularFile(f)) { send(x, 404, new byte[0], "text/plain"); return; }
            send(x, 200, Files.readAllBytes(f), type(p));
        });
        s.start(); System.out.println("lab up on " + a[1] + (MAP != null ? " with the map " + map : ""));
    }
}
