package app.wakemethere;

import android.app.DownloadManager;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * The map and place list of the Philippines, saved on the phone.
 * Android's own download service fetches the big file, so it carries on with the app closed.
 */
final class OfflineMap {
    private static final String BASE =
            "https://github.com/huanglee26/Wake-Me-There/releases/download/map-philippines/";

    private static OfflineMap one;

    static synchronized OfflineMap get(Context c) {
        if (one == null) one = new OfflineMap(c.getApplicationContext());
        return one;
    }

    private final Context c;
    private final File dir, map, places, fresh;
    /** none, checking, loading, waiting, testing, saved, failed, full */
    private volatile String stage;
    private volatile int percent;
    private volatile long size;
    private volatile MapFile open;

    private OfflineMap(Context c) {
        this.c = c;
        File d = c.getExternalFilesDir("map");
        dir = d != null ? d : new File(c.getFilesDir(), "map");
        dir.mkdirs();
        map = new File(dir, "philippines.pmtiles");
        places = new File(dir, "philippines-places.tsv.gz");
        fresh = new File(dir, "new.pmtiles");
        stage = "none";
        if (map.exists()) {
            try {
                open = new MapFile(map);
                stage = "saved";
                size = map.length();
            } catch (IOException e) {
                map.delete();
            }
        }
        if (open == null && job() >= 0) stage = "loading";
        if (open == null && job() < 0) learnSize();
    }

    MapFile map() { return open; }

    /** The place list, or null when it is not on the phone. */
    File places() { return open != null && places.exists() ? places : null; }

    private long job() { return Store.prefs(c).getLong("mapJob", -1); }

    private void job(long id) { Store.prefs(c).edit().putLong("mapJob", id).commit(); }

    private DownloadManager downloads() {
        return (DownloadManager) c.getSystemService(Context.DOWNLOAD_SERVICE);
    }

    /** So the button can say how big the download is before anyone taps it. */
    private void learnSize() {
        new Thread() {
            @Override public void run() {
                try {
                    if (size == 0) size = info().getJSONObject("map").getLong("size");
                } catch (Exception ignored) {
                }
            }
        }.start();
    }

    private JSONObject info() throws IOException, JSONException {
        return new JSONObject(new String(fetch("map.json"), "UTF-8"));
    }

    private static byte[] fetch(String name) throws IOException {
        Net.check(); // v0.77: Offline mode, or no connection: fail at once
        HttpURLConnection h = (HttpURLConnection) new URL(BASE + name).openConnection();
        try {
            h.setConnectTimeout(10_000);
            h.setReadTimeout(30_000);
            h.setRequestProperty("User-Agent", TileCache.AGENT);
            if (h.getResponseCode() != 200) throw new IOException("http " + h.getResponseCode());
            return TileCache.drain(h.getInputStream());
        } finally {
            h.disconnect();
        }
    }

    void start() {
        if (!stage.equals("none") && !stage.equals("failed") && !stage.equals("full")) return;
        stage = "checking";
        percent = 0;
        new Thread() {
            @Override public void run() {
                try {
                    JSONObject i = info(), m = i.getJSONObject("map"), p = i.getJSONObject("places");
                    size = m.getLong("size");
                    if (dir.getUsableSpace() < size + (100L << 20)) {
                        stage = "full";
                        return;
                    }
                    byte[] list = fetch("philippines-places.tsv.gz");
                    if (!Updater.hex(MessageDigest.getInstance("SHA-256").digest(list)).equals(p.getString("sha256"))) {
                        throw new IOException("damaged list");
                    }
                    FileOutputStream o = new FileOutputStream(places);
                    try {
                        o.write(list);
                    } finally {
                        o.close();
                    }
                    fresh.delete();
                    Store.prefs(c).edit().putString("mapSha", m.getString("sha256")).putLong("mapSize", size).commit();
                    DownloadManager.Request r = new DownloadManager.Request(Uri.parse(BASE + "philippines.pmtiles"))
                            .setTitle("Offline map of the Philippines")
                            .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE)
                            .setDestinationUri(Uri.fromFile(fresh));
                    r.addRequestHeader("User-Agent", TileCache.AGENT);
                    job(downloads().enqueue(r));
                    stage = "loading";
                } catch (Exception e) {
                    stage = "failed";
                }
            }
        }.start();
    }

    /** Stops the download or deletes the saved map. */
    void remove() {
        if (stage.equals("checking") || stage.equals("testing")) return;
        if (job() >= 0) downloads().remove(job());
        job(-1);
        MapFile m = open;
        open = null;
        if (m != null) {
            try {
                m.close();
            } catch (IOException ignored) {
            }
        }
        map.delete();
        places.delete();
        fresh.delete();
        stage = "none";
    }

    JSONObject state() throws JSONException {
        if (stage.equals("loading") || stage.equals("waiting")) follow();
        return new JSONObject().put("stage", stage).put("percent", percent).put("size", size);
    }

    private void follow() {
        Cursor q = downloads().query(new DownloadManager.Query().setFilterById(job()));
        try {
            if (q == null || !q.moveToFirst()) { // cancelled from the notification
                job(-1);
                stage = "none";
                return;
            }
            int s = q.getInt(q.getColumnIndex(DownloadManager.COLUMN_STATUS));
            long got = q.getLong(q.getColumnIndex(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
            if (size == 0) size = Store.prefs(c).getLong("mapSize", 0);
            if (size > 0) percent = (int) Math.max(0, Math.min(100, got * 100 / size));
            if (s == DownloadManager.STATUS_PAUSED) stage = "waiting";
            else if (s == DownloadManager.STATUS_SUCCESSFUL) finish();
            else if (s == DownloadManager.STATUS_FAILED) {
                downloads().remove(job());
                job(-1);
                stage = "failed";
            } else stage = "loading";
        } finally {
            if (q != null) q.close();
        }
    }

    private void finish() {
        stage = "testing";
        new Thread() {
            @Override public void run() {
                try {
                    MessageDigest d = MessageDigest.getInstance("SHA-256");
                    InputStream in = new FileInputStream(fresh);
                    try {
                        byte[] b = new byte[1 << 18];
                        for (int n; (n = in.read(b)) > 0; ) d.update(b, 0, n);
                    } finally {
                        in.close();
                    }
                    if (!Updater.hex(d.digest()).equals(Store.prefs(c).getString("mapSha", ""))) throw new IOException("damaged");
                    map.delete();
                    // rename first: removing the finished job also deletes the file it made
                    if (!fresh.renameTo(map)) throw new IOException("rename");
                    open = new MapFile(map);
                    stage = "saved";
                } catch (Exception e) {
                    fresh.delete();
                    stage = "failed";
                }
                downloads().remove(job());
                job(-1);
            }
        }.start();
    }
}
