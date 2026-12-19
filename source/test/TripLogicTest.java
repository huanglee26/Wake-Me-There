package app.wakemethere;

import java.util.Random;

/** Pretend trips, run on a computer: java TripLogicTest */
public class TripLogicTest {
    static int bad;
    static void ok(boolean c, String what) { System.out.println((c ? "ok    " : "FAIL  ") + what); if (!c) bad++; }

    static final double DLAT = 13.1440, DLON = 123.7270; // Legazpi
    /** metres north/east of the destination to degrees */
    static double la(double n) { return DLAT + n / 111195; }
    static double lo(double e) { return DLON + e / (111195 * Math.cos(Math.toRadians(DLAT))); }

    interface Road { double[] at(double s); } // seconds -> {north, east}

    /** Returns {event, metres from stop when it rang, seconds}. Positions arrive at the interval the app asks for. */
    static double[] drive(Road road, double radius, double noise, double lostFrom, double lostTo, long seed) {
        Random r = new Random(seed);
        TripLogic l = new TripLogic(DLAT, DLON, radius, 0);
        double next = 1;
        for (double s = 1; s < 6 * 3600; s++) {
            double[] p = road.at(s);
            double real = Math.hypot(p[0], p[1]);
            if (s >= next && !(s > lostFrom && s < lostTo)) {
                int e = l.onFix(la(p[0] + r.nextGaussian() * noise), lo(p[1] + r.nextGaussian() * noise), noise * 1.5 + 5, (long) (s * 1000));
                if (e != 0) return new double[]{e, real, s};
                next = s + l.intervalMs() / 1000.0;
            }
            if (s * 1000 >= l.deadlineMs()) return new double[]{9, real, s};
        }
        return new double[]{0, 0, 0};
    }
    static Road straight(final double start, final double kmh, final double side) {
        return new Road() { public double[] at(double s) { return new double[]{start - s * kmh / 3.6, side}; } };
    }

    public static void main(String[] a) {
        ok(Math.abs(TripLogic.metres(13.1440, 123.7270, 14.5995, 120.9842) - 337_000) < 5000, "Legazpi to Manila is about 337 km");

        double worst = 0; boolean all = true;
        for (int kmh : new int[]{20, 50, 80, 110}) for (int rad : new int[]{200, 500, 2000, 10000}) for (int seed = 0; seed < 50; seed++) {
            double[] x = drive(straight(60_000, kmh, 0), rad, 15, 1e9, 0, seed);
            all &= x[0] == TripLogic.ARRIVED && x[1] <= rad + 60 && x[1] >= rad - Math.max(160, rad * 0.3);
            worst = Math.max(worst, (rad - x[1]) / rad);
        }
        ok(all, "rings at the ring edge, 20 to 110 km/h, 800 trips. Latest was " + Math.round(worst * 100) + "% of the distance late");

        double[] x = drive(straight(60_000, 80, 1400), 1000, 10, 1e9, 0, 1);
        ok(x[0] == TripLogic.PASSED, "road passes 1.4 km beside a 1 km ring: warns after passing, " + Math.round(x[1]) + " m away");
        x = drive(straight(60_000, 80, 8000), 1000, 10, 1e9, 0, 1);
        ok(x[0] != TripLogic.ARRIVED && x[0] != TripLogic.PASSED, "road 8 km away: no false arrival");

        x = drive(straight(40_000, 60, 0), 2000, 10, 600, 1e9, 2);
        ok(x[0] == 9 && x[1] > 1000, "GPS lost for good 30 km out: rings " + Math.round(x[1] / 1000) + " km before the stop, not after it");
        x = drive(straight(40_000, 60, 0), 2000, 10, 600, 780, 2);
        ok(x[0] == TripLogic.ARRIVED, "3 minute tunnel: keeps quiet, then rings on arrival");
        x = drive(new Road() { public double[] at(double s) { return new double[]{30_000, 0}; } }, 2000, 10, -1, 1e9, 2);
        ok(x[0] == 9 && x[2] <= 361, "no GPS at all: says so after 6 minutes");

        x = drive(new Road() { public double[] at(double s) { double t = s < 1200 ? s : s < 3600 ? 1200 : s - 2400; return new double[]{30_000 - t * 12, 0}; } }, 1000, 12, 1e9, 0, 3);
        ok(x[0] == TripLogic.ARRIVED && x[1] > 900, "40 minute traffic stop: no false alarm, rings on arrival");

        TripLogic l = new TripLogic(DLAT, DLON, 1000, 0);
        l.onFix(la(50_000), lo(0), 10, 1000);
        ok(l.onFix(la(100), lo(0), 10, 11_000) == 0, "one impossible jump onto the stop is ignored");
        ok(l.onFix(la(49_800), lo(0), 10, 21_000) == 0 && Math.abs(l.distance() - 49_800) < 5, "and tracking goes on from the real place");
        ok(l.onFix(la(400), lo(0), 10, 31_000) == 0 && l.onFix(la(390), lo(0), 10, 33_000) == TripLogic.ARRIVED, "two in the same place are believed");

        l = new TripLogic(DLAT, DLON, 1000, 0);
        ok(l.onFix(la(700), lo(0), 1500, 1000) == 0, "a vague cell tower position does not ring");
        ok(l.onFix(la(300), lo(0), 600, 2000) == TripLogic.ARRIVED, "a vague one that is surely inside does");

        l = new TripLogic(0, 179.999, 1000, 0);
        l.onFix(0, -179.90, 10, 1000);
        ok(l.distance() < 12_000, "works across the date line");

        x = drive(new Road() { public double[] at(double s) { return new double[]{3000 + s * 15, 0}; } }, 2000, 10, 1e9, 0, 4);
        ok(x[0] != TripLogic.PASSED && x[0] != TripLogic.ARRIVED, "leaving in the wrong direction is not called passing");
        System.out.println(bad == 0 ? "ALL OK" : bad + " FAILED");
        System.exit(bad);
    }
}
