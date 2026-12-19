package app.wakemethere;

import org.json.JSONArray;

/** java RouteTest, with the android json jar */
public class RouteTest {
    public static void main(String[] a) throws Exception {
        JSONArray c = new JSONArray();
        for (int i = 0; i <= 3000; i++) { // 3000 points along a wiggly road, 30 km
            double t = i / 3000.0;
            c.put(new JSONArray().put(122.95 + t * .27).put(14.11 + Math.sin(t * 40) * .004 + (i % 2) * 1e-6));
        }
        Route r = new Route();
        r.set(c, 30000, 1800);
        boolean ok = r.lon.length <= 400 && r.lon.length > 50;
        System.out.println((ok ? "ok    " : "FAIL  ") + "3001 points kept as " + r.lon.length);
        double on = r.away(r.lat[100], r.lon[100]), off = r.away(r.lat[100] + .002, r.lon[100]);
        boolean ok2 = on < 5 && off > 150;
        System.out.println((ok2 ? "ok    " : "FAIL  ") + "on the route " + Math.round(on) + " m, beside it " + Math.round(off) + " m");
        Route f = new Route();
        f.set(c, 30000, 1800);
        // took a side road 100 m away: 3 positions, a few seconds apart
        double sideLa = f.lat[100] + .0009, sideLo = f.lon[100];
        boolean w1 = new Route().wanted(14, 123, 30, 1000);
        boolean w2 = !f.wanted(f.lat[5], f.lon[5], 10, 1000);
        boolean w3 = !f.wanted(sideLa, sideLo, 10, 3000) && !f.wanted(sideLa, sideLo, 10, 6000) && f.wanted(sideLa, sideLo, 10, 9000);
        // a vague GPS (100 m) does not count 100 m as leaving the road
        Route g = new Route();
        g.set(c, 30000, 1800);
        boolean w4 = !g.wanted(sideLa, sideLo, 100, 3000) && !g.wanted(sideLa, sideLo, 100, 6000) && !g.wanted(sideLa, sideLo, 100, 9000);
        boolean ok3 = w1 && w2 && w3 && w4;
        System.out.println((ok3 ? "ok    " : "FAIL  ") + "asks first; again after 3 positions off the road; not for a vague GPS " + w1 + w2 + w3 + w4);
        System.out.println(ok && ok2 && ok3 ? "ALL OK" : "FAILED");
        System.exit(ok && ok2 && ok3 ? 0 : 1);
    }
}
