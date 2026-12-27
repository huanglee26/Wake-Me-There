package app.wakemethere;

import android.content.Context;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Arrays;
import java.util.Comparator;

/**
 * Loads map pictures and keeps the ones already seen, so they show again without internet.
 * Follows the rules of OpenStreetMap and OpenFreeMap: own User-Agent, respect expiry, revalidate, no bulk download.
 */
final class TileCache {
    static final String AGENT = "WakeMeThere/" + MainActivity.VERSION + " (Android; app.wakemethere)";
    private static final long WEEK = 7 * 86400_000L, MAX_BYTES = 300L << 20;

    private final File dir;

    TileCache(Context c) {
        dir = new File(c.getCacheDir(), "tiles");
        dir.mkdirs();
        new Thread() {
            @Override public void run() { trim(); }
        }.start();
    }

    byte[] get(String url) {
        return get(url, url.replaceAll("^https://[^/]+/", ""));
    }

    /** One map piece, or null. key is its name on the phone, for addresses that change over time. */
    byte[] get(String url, String key) {
        File f = new File(dir, key.replaceAll("[^0-9a-z.]", "_"));
        File tag = new File(dir, f.getName() + ".tag");
        byte[] old = f.exists() ? read(f) : null;
        // the file date holds the moment the picture expires
        if (old != null && f.lastModified() > System.currentTimeMillis()) return old;
        HttpURLConnection h = null;
        try {
            Net.check(); // v0.77: Offline mode, or no connection: fail at once
            h = (HttpURLConnection) new URL(url).openConnection();
            h.setUseCaches(false);
            h.setConnectTimeout(8000);
            h.setReadTimeout(12000);
            h.setRequestProperty("User-Agent", AGENT);
            h.setRequestProperty("Cache-Control", "max-age=604800"); // replaces the default no-cache
            byte[] et = old != null && tag.exists() ? read(tag) : null;
            if (et != null) h.setRequestProperty("If-None-Match", new String(et, "UTF-8"));
            int code = h.getResponseCode();
            if (code == 304 && old != null) {
                f.setLastModified(expiry(h));
                return old;
            }
            if (code == 204) return new byte[0]; // open sea on the drawn map
            if (code == 200) {
                byte[] b = drain(h.getInputStream());
                write(f, b);
                f.setLastModified(expiry(h));
                String e = h.getHeaderField("ETag");
                if (e != null) write(tag, e.getBytes("UTF-8"));
                else tag.delete();
                return b;
            }
        } catch (IOException ignored) {
        } finally {
            if (h != null) h.disconnect();
        }
        return old; // an old map is better than no map
    }

    byte[] fetch(String url) throws IOException {
        Net.check(); // v0.77: Offline mode, or no connection: fail at once
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        try {
            h.setConnectTimeout(8000);
            h.setReadTimeout(12000);
            h.setRequestProperty("User-Agent", AGENT);
            if (h.getResponseCode() != 200) throw new IOException("http " + h.getResponseCode());
            return drain(h.getInputStream());
        } finally {
            h.disconnect();
        }
    }

    private static long expiry(HttpURLConnection h) {
        long now = System.currentTimeMillis();
        String cc = h.getHeaderField("Cache-Control");
        if (cc != null) {
            for (String p : cc.split(",")) {
                p = p.trim();
                if (p.startsWith("max-age=")) {
                    try {
                        return now + Long.parseLong(p.substring(8)) * 1000;
                    } catch (NumberFormatException ignored) {
                    }
                }
            }
        }
        long e = h.getExpiration();
        return e > now ? e : now + WEEK;
    }

    static byte[] drain(InputStream in) throws IOException {
        try {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
            return o.toByteArray();
        } finally {
            in.close();
        }
    }

    private static byte[] read(File f) {
        try {
            byte[] b = drain(new FileInputStream(f));
            return b.length == 0 ? null : b;
        } catch (IOException e) {
            return null;
        }
    }

    private void write(File f, byte[] b) throws IOException {
        File t = File.createTempFile("new", ".part", dir);
        FileOutputStream o = new FileOutputStream(t);
        try {
            o.write(b);
        } finally {
            o.close();
        }
        if (!t.renameTo(f)) t.delete();
    }

    private void trim() {
        File[] all = dir.listFiles();
        if (all == null) return;
        long sum = 0;
        for (File f : all) sum += f.length();
        if (sum < MAX_BYTES) return;
        Arrays.sort(all, new Comparator<File>() {
            @Override public int compare(File a, File b) { return Long.compare(a.lastModified(), b.lastModified()); }
        });
        for (File f : all) {
            if (sum < MAX_BYTES / 2) break;
            sum -= f.length();
            f.delete();
        }
    }
}
