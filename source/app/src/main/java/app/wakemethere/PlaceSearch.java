package app.wakemethere;

import android.content.Context;
import android.location.Address;
import android.location.Geocoder;
import java.io.File;
import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Finds places by name: the saved place list first, then OpenStreetMap online, then the phone's own address lookup. */
final class PlaceSearch {
    private final Context c;
    private final Map<String, JSONArray> seen = new LinkedHashMap<String, JSONArray>();
    private long last;

    PlaceSearch(Context c) { this.c = c; }

    /** Returns a list of {name, where, lat, lon}, or null when there is no connection. Runs off the main thread. */
    synchronized JSONArray find(String q, double lat, double lon) {
        String key = q.trim().toLowerCase(Locale.ROOT) + "@" + Math.round(lat) + "," + Math.round(lon);
        if (seen.containsKey(key)) return seen.get(key);
        JSONArray out = null;
        File list = OfflineMap.get(c).places();
        if (list != null) {
            try {
                out = new JSONArray();
                for (PlaceList.Hit h : PlaceList.find(list, q, lat, lon, 12)) out.put(place(h.name, h.where, h.lat, h.lon));
                if (out.length() > 0) return out;
            } catch (Exception ignored) {
            }
        }
        try {
            out = osm(q, lat, lon);
        } catch (Exception ignored) {
        }
        if (out == null || out.length() == 0) {
            try {
                JSONArray more = phone(q);
                if (more.length() > 0 || out == null) out = more;
            } catch (Exception ignored) {
            }
        }
        if (out != null) seen.put(key, out);
        return out;
    }

    private JSONArray osm(String q, double lat, double lon) throws IOException, JSONException, InterruptedException {
        long wait = last + 1100 - System.currentTimeMillis(); // at most one search a second
        if (wait > 0) Thread.sleep(Math.min(wait, 1100));
        last = System.currentTimeMillis();
        String u = "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&q=" + URLEncoder.encode(q, "UTF-8")
                + "&accept-language=" + Locale.getDefault().toLanguageTag();
        if (lat != 0 || lon != 0) { // prefer results around here, rounded so the exact position is not sent
            long a = Math.round(lat), o = Math.round(lon);
            u += "&viewbox=" + (o - 2) + "," + (a + 2) + "," + (o + 2) + "," + (a - 2);
        }
        Net.check(); // v0.77: Offline mode, or no connection: fail at once
        HttpURLConnection h = (HttpURLConnection) new URL(u).openConnection();
        try {
            h.setConnectTimeout(8000);
            h.setReadTimeout(12000);
            h.setRequestProperty("User-Agent", TileCache.AGENT);
            if (h.getResponseCode() != 200) throw new IOException("search " + h.getResponseCode());
            JSONArray in = new JSONArray(new String(TileCache.drain(h.getInputStream()), "UTF-8"));
            JSONArray out = new JSONArray();
            for (int i = 0; i < in.length(); i++) {
                JSONObject p = in.getJSONObject(i);
                String full = p.optString("display_name"), name = p.optString("name");
                if (name.isEmpty()) name = full.split(",")[0];
                String where = full.startsWith(name + ", ") ? full.substring(name.length() + 2) : full;
                out.put(place(name, where, p.getDouble("lat"), p.getDouble("lon")));
            }
            return out;
        } finally {
            h.disconnect();
        }
    }

    private JSONArray phone(String q) throws IOException, JSONException {
        if (!Geocoder.isPresent()) throw new IOException("none");
        JSONArray out = new JSONArray();
        List<Address> l = new Geocoder(c).getFromLocationName(q, 6);
        if (l != null) {
            for (Address a : l) {
                if (!a.hasLatitude()) continue;
                String full = a.getMaxAddressLineIndex() >= 0 ? a.getAddressLine(0) : "";
                String name = a.getFeatureName();
                out.put(place(name == null || name.matches("[0-9+ ]*") ? q : name, full, a.getLatitude(), a.getLongitude()));
            }
        }
        return out;
    }

    /** A short name for a spot tapped on the map, or null. */
    String nameOf(double lat, double lon) {
        try {
            List<Address> l = Geocoder.isPresent() ? new Geocoder(c).getFromLocation(lat, lon, 1) : null;
            if (l == null || l.isEmpty()) return null;
            Address a = l.get(0);
            String street = a.getThoroughfare(), town = a.getLocality();
            if (street != null && town != null) return street + ", " + town;
            return street != null ? street : a.getSubLocality() != null ? a.getSubLocality() : town;
        } catch (Exception e) {
            return null;
        }
    }

    private static JSONObject place(String name, String where, double lat, double lon) throws JSONException {
        return new JSONObject().put("name", name).put("where", where).put("lat", lat).put("lon", lon);
    }
}
