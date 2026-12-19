package app.wakemethere;

/**
 * Decides when to ring. No Android code in here, so it can be tested on any computer.
 * Times are milliseconds on one steady clock. Distances are metres in a straight line.
 */
final class TripLogic {
    static final int NONE = 0, ARRIVED = 1, PASSED = 2;

    private static final double MIN_SPEED = 14;            // 50 km/h, assumed when the bus is slow or stopped
    private static final long LOST_MIN_MS = 4 * 60_000L;   // never call the signal lost sooner than this
    private static final long FIRST_FIX_MS = 6 * 60_000L;  // time allowed for the very first position

    final double destLat, destLon, radius;
    private final long startMs;

    private boolean has;
    private double lat, lon;
    private long fixMs;
    private double dist = Double.NaN, firstDist, minDist;
    private double speed;

    private double anchorLat, anchorLon;
    private long anchorMs;

    private boolean pending;
    private double pendLat, pendLon;
    private long pendMs;

    TripLogic(double destLat, double destLon, double radius, long nowMs) {
        this.destLat = destLat;
        this.destLon = destLon;
        this.radius = radius;
        this.startMs = nowMs;
    }

    boolean hasFix() { return has; }
    double distance() { return dist; }
    double firstDistance() { return firstDist; }
    long lastFixMs() { return fixMs; }

    /** Feed one position. Returns ARRIVED or PASSED when the alarm must ring. */
    int onFix(double la, double lo, double acc, long t) {
        if (has && t <= fixMs) return NONE;
        double d = metres(la, lo, destLat, destLon);

        // A vague position still counts if even its worst case is inside the ring.
        boolean good = acc <= Math.max(200, radius / 2);
        if (!good && d + acc > radius) return NONE;

        // One impossible jump is a glitch. Two in the same place are real.
        if (has) {
            double hop = metres(lat, lon, la, lo);
            double secs = Math.max(1, (t - fixMs) / 1000.0);
            if (hop > 500 && hop / secs > 100) {
                boolean confirmed = pending
                        && metres(pendLat, pendLon, la, lo) < 300 + 100 * Math.max(0, (t - pendMs) / 1000.0);
                pending = true;
                pendLat = la;
                pendLon = lo;
                pendMs = t;
                if (!confirmed) return NONE;
                anchorMs = 0;
            }
        }
        pending = false;

        // Positions can be a minute apart, so also check the line between the last two.
        double closest = d;
        if (has && t - fixMs < 10 * 60_000L) closest = Math.min(d, segment(lat, lon, la, lo));

        if (!has) {
            firstDist = d;
            minDist = d;
        }
        has = true;
        lat = la;
        lon = lo;
        fixMs = t;
        dist = d;
        minDist = Math.min(minDist, closest);

        if (anchorMs == 0) {
            anchorLat = la;
            anchorLon = lo;
            anchorMs = t;
        } else if (t - anchorMs >= 20_000) {
            double v = Math.min(90, metres(anchorLat, anchorLon, la, lo) / ((t - anchorMs) / 1000.0));
            speed = speed == 0 ? v : speed * 0.5 + v * 0.5;
            anchorLat = la;
            anchorLon = lo;
            anchorMs = t;
        }

        if (closest <= radius) return ARRIVED;

        // Came near, never entered the ring, and is now clearly heading away.
        boolean cameCloser = minDist < firstDist - Math.max(300, radius / 2);
        if (cameCloser && minDist <= 2 * radius && d > minDist + Math.max(500, radius)) return PASSED;
        return NONE;
    }

    /** How often to ask for a position: rarely when far, every 2 seconds when close. */
    long intervalMs() {
        if (!has) return 2_000;
        double secs = Math.max(0, dist - radius) / Math.max(speed, 30) / 6;
        if (secs >= 60) return 60_000;
        if (secs >= 30) return 30_000;
        if (secs >= 15) return 15_000;
        if (secs >= 5) return 5_000;
        return 2_000;
    }

    /** If no new position comes before this moment, ring anyway: the stop may be near. */
    long deadlineMs() {
        if (!has) return startMs + FIRST_FIX_MS;
        double secs = Math.max(0, dist - radius) / Math.max(MIN_SPEED, speed * 1.1);
        return fixMs + Math.max(LOST_MIN_MS, (long) (secs * 1000));
    }

    static double metres(double la1, double lo1, double la2, double lo2) {
        double p1 = Math.toRadians(la1), p2 = Math.toRadians(la2);
        double a = Math.sin((p2 - p1) / 2), b = Math.sin(Math.toRadians(lo2 - lo1) / 2);
        double h = a * a + Math.cos(p1) * Math.cos(p2) * b * b;
        return 2 * 6371000 * Math.asin(Math.min(1, Math.sqrt(h)));
    }

    /** Closest distance from the destination to the straight line between two positions. */
    private double segment(double la1, double lo1, double la2, double lo2) {
        double k = 111195, c = k * Math.cos(Math.toRadians(destLat));
        double x1 = wrap(lo1 - destLon) * c, y1 = (la1 - destLat) * k;
        double x2 = wrap(lo2 - destLon) * c, y2 = (la2 - destLat) * k;
        double dx = x2 - x1, dy = y2 - y1, len = dx * dx + dy * dy;
        double u = len == 0 ? 0 : Math.max(0, Math.min(1, -(x1 * dx + y1 * dy) / len));
        return Math.hypot(x1 + u * dx, y1 + u * dy);
    }

    private static double wrap(double deg) {
        return deg > 180 ? deg - 360 : deg < -180 ? deg + 360 : deg;
    }
}
