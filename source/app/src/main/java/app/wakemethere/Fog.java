package app.wakemethere;

import android.content.Context;
import android.content.SharedPreferences;
import android.location.Location;

/**
 * Fog of war for the adventure map: the places you have been, as cells of about 110 m.
 * Filled from every good position the app gets, during trips too, so riding clears it as well as walking.
 */
final class Fog {
    static final double CELL = .001;
    private static SharedPreferences p(Context c) { return c.getSharedPreferences("fog", Context.MODE_PRIVATE); }

    /** Clears the cells within about 120 m of a position. */
    static synchronized void add(Context c, Location l) {
        if (l == null || l.getAccuracy() > 80) return;
        SharedPreferences s = p(c);
        String all = s.getString("cells", "");
        StringBuilder add = new StringBuilder();
        long cx = Math.round(l.getLongitude() / CELL), cy = Math.round(l.getLatitude() / CELL);
        for (long x = cx - 1; x <= cx + 1; x++) for (long y = cy - 1; y <= cy + 1; y++) {
            String k = x + ":" + y;
            if (!("," + all + ",").contains("," + k + ",") && add.indexOf("," + k + ",") < 0) add.append(add.length() == 0 && all.isEmpty() ? "" : ",").append(k);
        }
        if (add.length() > 0) s.edit().putString("cells", all + add).apply();
    }

    /** Every cleared cell, "x:y" joined by commas (x and y are longitude and latitude over CELL). */
    static String cells(Context c) { return p(c).getString("cells", ""); }

    /** Cells the page cleared itself (walking with the pad, spirit journeys). */
    static synchronized void merge(Context c, String keys) {
        if (keys == null || keys.isEmpty()) return;
        SharedPreferences s = p(c);
        String all = s.getString("cells", "");
        java.util.LinkedHashSet<String> set = new java.util.LinkedHashSet<String>();
        if (!all.isEmpty()) for (String k : all.split(",")) set.add(k);
        int before = set.size();
        for (String k : keys.split(",")) if (k.matches("-?\\d+:-?\\d+")) set.add(k);
        if (set.size() == before) return;
        StringBuilder b = new StringBuilder();
        for (String k : set) b.append(b.length() == 0 ? "" : ",").append(k);
        s.edit().putString("cells", b.toString()).apply();
    }
}
