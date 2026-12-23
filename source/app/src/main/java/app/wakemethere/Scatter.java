package app.wakemethere;

import java.util.ArrayList;
import java.util.List;

/**
 * v0.51: where NPCs stand in the world. The earth is cut into fixed squares (cells) per kind of NPC;
 * each cell's dweller and its exact spot come from a hash of (kind, period, cell), never from where
 * the player stands. So NPCs are spread evenly across the whole world, stay put while you walk,
 * and are in the same places for every player. Every map NPC, now and later, is placed through here.
 */
final class Scatter {
    private Scatter() {}

    /** One placed spot: its cell, position and a seed for anything else about it (name, deck, which boss). */
    static final class Spot {
        final long cx, cy, seed; final double lat, lon;
        Spot(long cx, long cy, long seed, double lat, double lon) { this.cx = cx; this.cy = cy; this.seed = seed; this.lat = lat; this.lon = lon; }
        /** A steady random number in [0,1) for this spot; k picks which one. */
        double rnd(int k) { return unit(mix(seed + 0x9E3779B97F4A7C15L * (k + 1))); }
    }

    static long mix(long z) { z = (z ^ (z >>> 30)) * 0xBF58476D1CE4E5B9L; z = (z ^ (z >>> 27)) * 0x94D049BB133111EBL; return z ^ (z >>> 31); }
    static double unit(long z) { return (z >>> 11) * 0x1.0p-53; }
    static long seed(String kind, String period, long cx, long cy) {
        long h = 1125899906842597L; String s = kind + "|" + period;
        for (int i = 0; i < s.length(); i++) h = 31 * h + s.charAt(i);
        return mix(mix(h ^ (cx * 0x632BE59BD9B4E019L)) ^ (cy * 0x85157AF5L));
    }

    /** Row (cy) is a band of latitude; within a row the cell width in degrees follows that band's latitude. */
    static long row(double lat, double cellM) { return (long) Math.floor(lat * 110540.0 / cellM); }
    static double dLon(long cy, double cellM) {
        double mid = (cy + 0.5) * cellM / 110540.0;
        return cellM / (111320.0 * Math.max(0.05, Math.cos(Math.toRadians(mid))));
    }

    /**
     * The spots of one kind within radiusM of (lat, lon).
     * chance: how likely a cell holds one (1 = every cell). The spot keeps 15% clear of the cell's edges, so neighbours never bunch up.
     */
    static List<Spot> near(String kind, String period, double lat, double lon, double cellM, double chance, double radiusM) {
        List<Spot> out = new ArrayList<Spot>();
        int ring = (int) Math.ceil(radiusM / cellM) + 1;
        long cy0 = row(lat, cellM);
        for (long cy = cy0 - ring; cy <= cy0 + ring; cy++) {
            double w = dLon(cy, cellM); long cx0 = (long) Math.floor(lon / w);
            for (long cx = cx0 - ring; cx <= cx0 + ring; cx++) {
                long s = seed(kind, period, cx, cy);
                if (chance < 1 && unit(mix(s ^ 0x5DEECE66DL)) >= chance) continue;
                double fy = 0.15 + 0.7 * unit(mix(s + 1)), fx = 0.15 + 0.7 * unit(mix(s + 2));
                double la = (cy + fy) * cellM / 110540.0, lo = (cx + fx) * w;
                if (metres(lat, lon, la, lo) <= radiusM) out.add(new Spot(cx, cy, s, la, lo));
            }
        }
        return out;
    }

    /** The spot of one kind in a given cell (for checks by id), or null if that cell holds none. */
    static Spot at(String kind, String period, long cx, long cy, double cellM, double chance) {
        long s = seed(kind, period, cx, cy);
        if (chance < 1 && unit(mix(s ^ 0x5DEECE66DL)) >= chance) return null;
        double w = dLon(cy, cellM), fy = 0.15 + 0.7 * unit(mix(s + 1)), fx = 0.15 + 0.7 * unit(mix(s + 2));
        return new Spot(cx, cy, s, (cy + fy) * cellM / 110540.0, (cx + fx) * w);
    }

    /** The nearest spot of a kind (searching out to radiusM), or null. */
    static Spot nearest(String kind, String period, double lat, double lon, double cellM, double chance, double radiusM) {
        Spot best = null; double bd = 1e18;
        for (Spot p : near(kind, period, lat, lon, cellM, chance, radiusM)) { double d = metres(lat, lon, p.lat, p.lon); if (d < bd) { bd = d; best = p; } }
        return best;
    }

    static double metres(double la1, double lo1, double la2, double lo2) {
        double dy = (la2 - la1) * 110540.0, dx = (lo2 - lo1) * 111320.0 * Math.cos(Math.toRadians((la1 + la2) / 2));
        return Math.sqrt(dx * dx + dy * dy);
    }

    /** The current week number (the same for everyone), for kinds that move weekly. */
    static String week() { return String.valueOf(Math.floor(System.currentTimeMillis() / (7 * 86400000.0))); }
}
