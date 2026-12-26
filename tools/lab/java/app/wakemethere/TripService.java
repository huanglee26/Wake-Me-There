package app.wakemethere;

import android.content.Context;
import android.location.Location;

/** Lab stand-in for the trip service: the last place is in /tmp/lab_loc.txt or LAB_LOC ("lat,lon"), Legazpi by default. */
class TripService {
    static Live live;
    static class Live { Object ringing; }
    static Location lastKnown(Context c) {
        try {
            java.nio.file.Path f = java.nio.file.Paths.get("/tmp/lab_loc.txt");
            String s = java.nio.file.Files.exists(f) ? new String(java.nio.file.Files.readAllBytes(f)).trim() : System.getenv().getOrDefault("LAB_LOC", "13.1391,123.7438");
            String[] p = s.split(",");
            Location l = new Location("lab"); l.setLatitude(Double.parseDouble(p[0])); l.setLongitude(Double.parseDouble(p[1])); return l;
        } catch (Exception e) { return null; }
    }
}
