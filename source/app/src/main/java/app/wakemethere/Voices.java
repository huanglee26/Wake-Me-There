package app.wakemethere;

import android.content.Context;
import android.net.Uri;
import android.util.Base64;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import java.util.zip.ZipOutputStream;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** v0.57 (Chat B): the Voice Studio's clips. Players record the lines their hero and recruits say in battle; the clips stay on this
 *  phone (files/voices) and leave it only when the player shares a voice pack (a zip they save where they like) for others to add. */
final class Voices {
    private Voices() {}

    static final int MAX_BYTES = 2 * 1024 * 1024;   // one clip: 20 seconds of speech is far less
    static final int MAX_FILES = 3000;

    static boolean okName(String n) { return n != null && n.matches("[a-z0-9_]{1,40}__[a-z]{1,16}__[a-z]{1,16}__[0-9]{1,2}\\.(webm|ogg|m4a)"); }

    static File dir(Context c) { File d = new File(c.getFilesDir(), "voices"); if (!d.exists()) d.mkdirs(); return d; }

    static String save(Context c, String name, String b64) {
        if (!okName(name) || b64 == null) return "bad name";
        try {
            byte[] b = Base64.decode(b64, Base64.DEFAULT);
            if (b.length == 0 || b.length > MAX_BYTES) return "too big";
            File t = new File(dir(c), name + ".part");
            try (FileOutputStream o = new FileOutputStream(t)) { o.write(b); }
            return t.renameTo(new File(dir(c), name)) ? "ok" : "could not save";
        } catch (IllegalArgumentException | IOException e) {
            return "could not save";
        }
    }

    static boolean delete(Context c, String name) { return okName(name) && new File(dir(c), name).delete(); }

    static String list(Context c) {
        JSONArray a = new JSONArray();
        File[] fs = dir(c).listFiles();
        if (fs != null) for (File f : fs) if (okName(f.getName())) a.put(f.getName());
        return a.toString();
    }

    /** Serves my/voice/<name> to the page so it can play a clip. */
    static WebResourceResponse serve(Context c, String path) {
        String n = path.substring(path.lastIndexOf('/') + 1);
        if (!okName(n)) return null;
        try {
            String type = n.endsWith(".m4a") ? "audio/mp4" : n.endsWith(".ogg") ? "audio/ogg" : "audio/webm";
            return new WebResourceResponse(type, null, new FileInputStream(new File(dir(c), n)));
        } catch (IOException e) {
            return null;
        }
    }

    /** Writes a voice pack: manifest.json plus voices/<clip> for every clip the manifest names. Returns how many clips went in. */
    static int export(Context c, Uri to, String manifest) throws IOException, JSONException {
        JSONObject m = new JSONObject(manifest), clips = m.optJSONObject("clips");
        int n = 0;
        try (OutputStream raw = c.getContentResolver().openOutputStream(to); ZipOutputStream z = new ZipOutputStream(raw)) {
            z.putNextEntry(new ZipEntry("manifest.json")); z.write(m.toString(1).getBytes("UTF-8")); z.closeEntry();
            if (clips != null) for (java.util.Iterator<String> it = clips.keys(); it.hasNext(); ) {
                String k = it.next(); File f = new File(dir(c), k);
                if (!okName(k) || !f.isFile()) continue;
                z.putNextEntry(new ZipEntry("voices/" + k));
                try (InputStream in = new FileInputStream(f)) { copy(in, z, MAX_BYTES); }
                z.closeEntry(); n++;
            }
        }
        return n;
    }

    /** Adds a voice pack. Only clip files with a proper name are taken; anything else in the zip is ignored.
     *  Returns {"n": clips added, "manifest": {...}} as text. */
    static String add(Context c, Uri from) throws IOException, JSONException {
        int n = 0; String manifest = "{}";
        try (InputStream raw = c.getContentResolver().openInputStream(from); ZipInputStream z = new ZipInputStream(raw)) {
            ZipEntry e;
            while ((e = z.getNextEntry()) != null && n < MAX_FILES) {
                String name = e.getName(), base = name.substring(name.lastIndexOf('/') + 1);
                if (e.isDirectory()) continue;
                if (name.equals("manifest.json")) {
                    ByteArrayOutputStream b = new ByteArrayOutputStream(); copy(z, b, 1024 * 1024); manifest = b.toString("UTF-8"); continue;
                }
                if (!name.startsWith("voices/") || !okName(base)) continue;
                File t = new File(dir(c), base + ".part");
                try (FileOutputStream o = new FileOutputStream(t)) { if (copy(z, o, MAX_BYTES) < 0) { o.close(); t.delete(); continue; } }
                if (t.renameTo(new File(dir(c), base))) n++;
            }
        }
        JSONObject m;
        try { m = new JSONObject(manifest); } catch (JSONException x) { m = new JSONObject(); }
        return new JSONObject().put("n", n).put("manifest", m).toString();
    }

    /** Copies at most max bytes; returns the count, or -1 if there was more. */
    private static long copy(InputStream in, OutputStream out, int max) throws IOException {
        byte[] buf = new byte[16384]; long t = 0; int r;
        while ((r = in.read(buf)) > 0) { t += r; if (t > max) return -1; out.write(buf, 0, r); }
        return t;
    }
}
