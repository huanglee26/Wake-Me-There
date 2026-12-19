package app.wakemethere;

import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.PriorityQueue;
import org.json.JSONArray;
import org.json.JSONException;

/**
 * A road route without internet, from the roads in the saved offline map.
 * Reads the map pieces between you and your stop, joins their roads into a network and finds the quickest way.
 * No Android code in here, so it can be tested on any computer.
 */
final class RoadRoute {
    private RoadRoute() {}

    static final class Found {
        final JSONArray line; // [lon, lat] pairs
        final double metres, secs;

        Found(JSONArray line, double metres, double secs) { this.line = line; this.metres = metres; this.secs = secs; }
    }

    /** km/h by road class. Paths, rails and ferries are left out: a bus does not take them. */
    private static final Map<String, Double> SPEED = new HashMap<String, Double>();
    static {
        SPEED.put("motorway", 80.0); SPEED.put("trunk", 65.0); SPEED.put("primary", 55.0); SPEED.put("secondary", 45.0);
        SPEED.put("tertiary", 38.0); SPEED.put("minor", 25.0); SPEED.put("service", 15.0); SPEED.put("track", 12.0);
        SPEED.put("busway", 40.0);
    }
    private static final double WALK = 15 / 3.6; // the gap to the first road, counted slow so the nearest road wins
    private static final double FASTEST = 80 / 3.6, MAX_TILES = 140;

    // ---------- the road network ----------
    private static final class Net {
        final Map<Long, Integer> ids = new HashMap<Long, Integer>(), cut = new HashMap<Long, Integer>();
        double[] lon = new double[1024], lat = new double[1024], wx = new double[1024], wy = new double[1024];
        int n;
        int[] head = new int[1024];
        int[] to = new int[4096], next = new int[4096];
        float[] cost = new float[4096], len = new float[4096];
        int[] from;
        int m;

        int node(long key, double lo, double la) {
            Integer i = ids.get(key);
            if (i != null) return i;
            if (n == lon.length) {
                lon = java.util.Arrays.copyOf(lon, n * 2); lat = java.util.Arrays.copyOf(lat, n * 2);
                wx = java.util.Arrays.copyOf(wx, n * 2); wy = java.util.Arrays.copyOf(wy, n * 2);
                head = java.util.Arrays.copyOf(head, n * 2);
            }
            lon[n] = lo; lat[n] = la; head[n] = -1;
            ids.put(key, n);
            return n++;
        }

        void edge(int a, int b, double metres, double secs) {
            if (m == to.length) {
                to = java.util.Arrays.copyOf(to, m * 2); next = java.util.Arrays.copyOf(next, m * 2);
                cost = java.util.Arrays.copyOf(cost, m * 2); len = java.util.Arrays.copyOf(len, m * 2);
            }
            to[m] = b; cost[m] = (float) secs; len[m] = (float) metres; next[m] = head[a]; head[a] = m++;
        }
    }

    static double metres(double la1, double lo1, double la2, double lo2) {
        double k = Math.cos(Math.toRadians((la1 + la2) / 2)) * 111320;
        return Math.hypot((lo2 - lo1) * k, (la2 - la1) * 110540);
    }

    static int tileX(double lon, int z) { return (int) Math.floor((lon + 180) / 360 * (1 << z)); }

    static int tileY(double lat, int z) {
        double r = Math.toRadians(lat);
        return (int) Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * (1 << z));
    }

    /** The quickest road route, or null when there is no saved map here or no way along its roads. */
    static Found find(MapFile map, double fLat, double fLon, double tLat, double tLon) throws IOException {
        double d = metres(fLat, fLon, tLat, tLon), pad = Math.max(2500, d * 0.2);
        double padLat = pad / 110540, padLon = pad / (Math.cos(Math.toRadians(fLat)) * 111320);
        double s = Math.min(fLat, tLat) - padLat, nn = Math.max(fLat, tLat) + padLat, w = Math.min(fLon, tLon) - padLon, e = Math.max(fLon, tLon) + padLon;
        int z = Math.min(14, map.maxZoom);
        // longer trips read bigger pieces, which hold only the bigger roads
        while (z > 8 && (double) (tileX(e, z) - tileX(w, z) + 1) * (tileY(s, z) - tileY(nn, z) + 1) > MAX_TILES) z--;
        Net net = new Net();
        for (int x = tileX(w, z); x <= tileX(e, z); x++)
            for (int y = tileY(nn, z); y <= tileY(s, z); y++) {
                byte[] t = map.tile(z, x, y);
                if (t != null) roads(net, t, z, x, y);
            }
        mend(net);
        if (net.n < 2) return null;
        // start from any road near you and end at any road near the stop: a cut-off scrap of road nearby cannot block the way
        int realN = net.n;
        int a = net.node(-(net.n + 1L), fLon, fLat), b = net.node(-(net.n + 1L), tLon, tLat);
        int ends = 0;
        for (int i = 0; i < realN; i++) {
            double ds = metres(fLat, fLon, net.lat[i], net.lon[i]), dt = metres(tLat, tLon, net.lat[i], net.lon[i]);
            if (ds < 400) net.edge(a, i, ds, ds / WALK + ds * ds / 2000);
            if (dt < 400) { net.edge(i, b, dt, dt / WALK + dt * dt / 2000); ends++; }
        }
        if (net.head[a] < 0 || ends == 0) { // nothing within 400 m: take the nearest road within 3 km
            int na = nearest(net, fLat, fLon, realN), nb = nearest(net, tLat, tLon, realN);
            if (na < 0 || nb < 0) return null;
            if (net.head[a] < 0) { double d0 = metres(fLat, fLon, net.lat[na], net.lon[na]); net.edge(a, na, d0, d0 / WALK); }
            if (ends == 0) { double d1 = metres(tLat, tLon, net.lat[nb], net.lon[nb]); net.edge(nb, b, d1, d1 / WALK); }
        }
        if (a < 0 || b < 0) return null;
        int[] path = quickest(net, a, b);
        if (path == null) return null;
        JSONArray line = new JSONArray();
        double total = 0, secs = 0;
        try {
            line.put(new JSONArray().put(fLon).put(fLat));
            double pLa = fLat, pLo = fLon;
            for (int i : path) {
                if (i == a || i == b) continue;
                line.put(new JSONArray().put(net.lon[i]).put(net.lat[i]));
                total += metres(pLa, pLo, net.lat[i], net.lon[i]);
                pLa = net.lat[i]; pLo = net.lon[i];
            }
            line.put(new JSONArray().put(tLon).put(tLat));
            total += metres(pLa, pLo, tLat, tLon);
        } catch (JSONException ex) {
            return null;
        }
        for (int i = 0; i + 1 < path.length; i++)
            for (int k = net.head[path[i]]; k >= 0; k = net.next[k]) if (net.to[k] == path[i + 1]) { secs += net.cost[k]; break; }
        return new Found(line, total, secs + 60);
    }

    /**
     * When the map was made, a side road could lose the point it shared with the road it joins, so it stops just
     * beside it. Join every loose end to the nearest stretch of road within 20 m.
     */
    private static void mend(Net net) {
        int n = net.n, m = net.m;
        // the roads beside each node, either way
        int[] deg = new int[n], other = new int[n];
        java.util.Arrays.fill(other, -1);
        for (int u = 0; u < n; u++)
            for (int k = net.head[u]; k >= 0; k = net.next[k]) {
                int v = net.to[k];
                for (int w : new int[]{u, v}) {
                    int o = w == u ? v : u;
                    if (other[w] != o) { if (other[w] == -1) other[w] = o; else if (other[w] != -2) other[w] = -2; }
                }
            }
        // stretches in a grid of about 55 m squares
        final double cell = .0005;
        Map<Long, List<Integer>> grid = new HashMap<Long, List<Integer>>();
        for (int k = 0; k < m; k++) {
            int u = from(net, k), v = net.to[k];
            if (u > v && has(net, v, u)) continue; // a two-way road once
            int x0 = (int) Math.floor(Math.min(net.lon[u], net.lon[v]) / cell), x1 = (int) Math.floor(Math.max(net.lon[u], net.lon[v]) / cell);
            int y0 = (int) Math.floor(Math.min(net.lat[u], net.lat[v]) / cell), y1 = (int) Math.floor(Math.max(net.lat[u], net.lat[v]) / cell);
            if ((x1 - x0 + 1) * (y1 - y0 + 1) > 400) continue;
            for (int x = x0; x <= x1; x++) for (int y = y0; y <= y1; y++) {
                Long key = x * 10_000_000L + y;
                List<Integer> l = grid.get(key);
                if (l == null) grid.put(key, l = new ArrayList<Integer>());
                l.add(k);
            }
        }
        for (int e = 0; e < n; e++) {
            if (other[e] < 0) continue; // not a loose end (or a lone point)
            int cx = (int) Math.floor(net.lon[e] / cell), cy = (int) Math.floor(net.lat[e] / cell);
            double best = 20, bt = 0;
            int bk = -1;
            double k0 = Math.cos(Math.toRadians(net.lat[e])) * 111320;
            for (int x = cx - 1; x <= cx + 1; x++) for (int y = cy - 1; y <= cy + 1; y++) {
                List<Integer> l = grid.get(x * 10_000_000L + y);
                if (l == null) continue;
                for (int k : l) {
                    int u = from(net, k), v = net.to[k];
                    if (u == e || v == e || u == other[e] || v == other[e]) continue;
                    double ax = (net.lon[u] - net.lon[e]) * k0, ay = (net.lat[u] - net.lat[e]) * 110540;
                    double bx = (net.lon[v] - net.lon[e]) * k0, by = (net.lat[v] - net.lat[e]) * 110540;
                    double dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy;
                    double t = len == 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len));
                    double d = Math.hypot(ax + t * dx, ay + t * dy);
                    if (d < best) { best = d; bk = k; bt = t; }
                }
            }
            if (bk < 0) continue;
            int u = from(net, bk), v = net.to[bk];
            int j;
            if (bt < .05) j = u;
            else if (bt > .95) j = v;
            else { // a new junction on the stretch, both ways if the stretch is
                j = net.node(-(net.n + 1L), net.lon[u] + (net.lon[v] - net.lon[u]) * bt, net.lat[u] + (net.lat[v] - net.lat[u]) * bt);
                double speed = net.len[bk] / Math.max(.1, net.cost[bk]);
                boolean back = has(net, v, u);
                double m1 = net.len[bk] * bt, m2 = net.len[bk] - m1;
                net.edge(u, j, m1, m1 / speed); net.edge(j, v, m2, m2 / speed);
                if (back) { net.edge(v, j, m2, m2 / speed); net.edge(j, u, m1, m1 / speed); }
            }
            if (j == e) continue;
            double d = metres(net.lat[e], net.lon[e], net.lat[j], net.lon[j]), sp = 15 / 3.6;
            net.edge(e, j, d, d / sp);
            net.edge(j, e, d, d / sp);
        }
    }

    /** The node an edge starts from. */
    private static int from(Net net, int k) {
        if (net.from == null || net.from.length < net.m) {
            net.from = new int[net.to.length];
            for (int u = 0; u < net.n; u++) for (int q = net.head[u]; q >= 0; q = net.next[q]) net.from[q] = u;
        }
        return net.from[k];
    }

    private static boolean has(Net net, int u, int v) {
        for (int k = net.head[u]; k >= 0; k = net.next[k]) if (net.to[k] == v) return true;
        return false;
    }

    private static int nearest(Net net, double la, double lo, int count) {
        int best = -1;
        double bd = 3000; // a stop more than 3 km from any road: no route
        for (int i = 0; i < count; i++) {
            if (Math.abs(net.lat[i] - la) > .03 || Math.abs(net.lon[i] - lo) > .03) continue;
            double dd = metres(la, lo, net.lat[i], net.lon[i]);
            if (dd < bd) { bd = dd; best = i; }
        }
        return best;
    }

    /** A* by travel time. */
    private static int[] quickest(Net net, final int a, final int b) {
        final double[] g = new double[net.n];
        int[] from = new int[net.n];
        java.util.Arrays.fill(g, Double.MAX_VALUE);
        java.util.Arrays.fill(from, -1);
        g[a] = 0;
        PriorityQueue<double[]> open = new PriorityQueue<double[]>(256, new java.util.Comparator<double[]>() {
            public int compare(double[] p, double[] q) { return Double.compare(p[0], q[0]); }
        });
        open.add(new double[]{metres(net.lat[a], net.lon[a], net.lat[b], net.lon[b]) / FASTEST, a});
        boolean[] done = new boolean[net.n];
        while (!open.isEmpty()) {
            int u = (int) open.poll()[1];
            if (done[u]) continue;
            if (u == b) break;
            done[u] = true;
            for (int k = net.head[u]; k >= 0; k = net.next[k]) {
                int v = net.to[k];
                double ng = g[u] + net.cost[k];
                if (ng < g[v]) {
                    g[v] = ng; from[v] = u;
                    open.add(new double[]{ng + metres(net.lat[v], net.lon[v], net.lat[b], net.lon[b]) / FASTEST, v});
                }
            }
        }
        if (g[b] == Double.MAX_VALUE) return null;
        List<Integer> back = new ArrayList<Integer>();
        for (int v = b; v >= 0; v = from[v]) back.add(v);
        int[] out = new int[back.size()];
        for (int i = 0; i < out.length; i++) out[i] = back.get(out.length - 1 - i);
        return out;
    }

    // ---------- reading one map piece (Mapbox vector tile, protobuf) ----------
    private static final class Pb {
        final byte[] b;
        int p;
        final int end;

        Pb(byte[] b, int start, int end) { this.b = b; this.p = start; this.end = end; }

        boolean more() { return p < end; }

        long varint() {
            long r = 0;
            for (int s = 0; s < 64; s += 7) {
                int x = b[p++] & 0xff;
                r |= (long) (x & 0x7f) << s;
                if (x < 0x80) break;
            }
            return r;
        }

        void skip(int wire) {
            if (wire == 0) varint();
            else if (wire == 1) p += 8;
            else if (wire == 2) { int n = (int) varint(); p += n; }
            else if (wire == 5) p += 4;
            else p = end;
        }
    }

    private static void roads(Net net, byte[] tile, int z, int tx, int ty) {
        Pb t = new Pb(tile, 0, tile.length);
        while (t.more()) {
            long key = t.varint();
            if (key >>> 3 == 3 && (key & 7) == 2) {
                int n = (int) t.varint();
                layer(net, tile, t.p, t.p + n, z, tx, ty);
                t.p += n;
            } else t.skip((int) (key & 7));
        }
    }

    private static void layer(Net net, byte[] b, int start, int end, int z, int tx, int ty) {
        String name = null;
        List<String> keys = new ArrayList<String>();
        List<Object> values = new ArrayList<Object>();
        List<int[]> features = new ArrayList<int[]>();
        int extent = 4096;
        Pb l = new Pb(b, start, end);
        while (l.more()) {
            long key = l.varint();
            int f = (int) (key >>> 3), wire = (int) (key & 7);
            if (f == 1 && wire == 2) { int n = (int) l.varint(); name = new String(b, l.p, n, java.nio.charset.StandardCharsets.UTF_8); l.p += n; }
            else if (f == 2 && wire == 2) { int n = (int) l.varint(); features.add(new int[]{l.p, l.p + n}); l.p += n; }
            else if (f == 3 && wire == 2) { int n = (int) l.varint(); keys.add(new String(b, l.p, n, java.nio.charset.StandardCharsets.UTF_8)); l.p += n; }
            else if (f == 4 && wire == 2) { int n = (int) l.varint(); values.add(value(b, l.p, l.p + n)); l.p += n; }
            else if (f == 5 && wire == 0) extent = (int) l.varint();
            else l.skip(wire);
            if (name != null && !name.equals("transportation")) return;
        }
        if (!"transportation".equals(name)) return;
        int ci = keys.indexOf("class"), oi = keys.indexOf("oneway");
        double world = (double) extent * (1 << z);
        for (int[] fe : features) {
            Pb f = new Pb(b, fe[0], fe[1]);
            String cls = null;
            int oneway = 0, type = 0, gs = 0, ge = 0;
            while (f.more()) {
                long key = f.varint();
                int fi = (int) (key >>> 3), wire = (int) (key & 7);
                if (fi == 2 && wire == 2) {
                    int n = (int) f.varint(), stop = f.p + n;
                    while (f.p < stop) {
                        int k = (int) f.varint(), v = (int) f.varint();
                        if (k == ci && v < values.size()) cls = String.valueOf(values.get(v));
                        if (k == oi && v < values.size() && values.get(v) instanceof Number) oneway = ((Number) values.get(v)).intValue();
                    }
                } else if (fi == 3 && wire == 0) type = (int) f.varint();
                else if (fi == 4 && wire == 2) { int n = (int) f.varint(); gs = f.p; ge = f.p + n; f.p += n; }
                else f.skip(wire);
            }
            Double kmh = cls == null ? null : SPEED.get(cls);
            if (type != 2 || kmh == null || ge <= gs) continue;
            line(net, b, gs, ge, (long) tx * extent, (long) ty * extent, extent, world, kmh / 3.6, oneway);
        }
    }

    private static Object value(byte[] b, int start, int end) {
        Pb v = new Pb(b, start, end);
        while (v.more()) {
            long key = v.varint();
            int f = (int) (key >>> 3), wire = (int) (key & 7);
            if (f == 1 && wire == 2) { int n = (int) v.varint(); return new String(b, v.p, n, java.nio.charset.StandardCharsets.UTF_8); }
            if ((f == 4 || f == 5) && wire == 0) return v.varint();
            if (f == 6 && wire == 0) { long x = v.varint(); return (x >>> 1) ^ -(x & 1); }
            if (f == 7 && wire == 0) return v.varint() != 0;
            v.skip(wire);
        }
        return null;
    }

    /**
     * Geometry commands: move to, line to. Each piece keeps only its own square of road; where a road leaves the
     * square it is cut on the edge, and the cut ends of neighbouring pieces meet there as one junction.
     */
    private static void line(Net net, byte[] b, int gs, int ge, long ox, long oy, int extent, double world, double speed, int oneway) {
        Pb g = new Pb(b, gs, ge);
        long x = 0, y = 0;
        List<double[]> pts = new ArrayList<double[]>();
        while (g.more()) {
            int c = (int) g.varint(), cmd = c & 7, count = c >>> 3;
            if (cmd == 1 && pts.size() > 1) piece(net, pts, ox, oy, extent, world, speed, oneway);
            if (cmd == 1) pts.clear();
            for (int i = 0; i < count && g.more(); i++) {
                if (cmd == 7) break;
                long dx = g.varint(), dy = g.varint();
                x += (dx >>> 1) ^ -(dx & 1);
                y += (dy >>> 1) ^ -(dy & 1);
                pts.add(new double[]{ox + x, oy + y});
            }
        }
        if (pts.size() > 1) piece(net, pts, ox, oy, extent, world, speed, oneway);
    }

    private static void piece(Net net, List<double[]> pts, long ox, long oy, int extent, double world, double speed, int oneway) {
        double[] edgesX = {ox, ox + extent}, edgesY = {oy, oy + extent};
        for (int i = 0; i + 1 < pts.size(); i++) {
            double[] p = pts.get(i), q = pts.get(i + 1);
            // where this stretch crosses the square's edges
            List<Double> cuts = new ArrayList<Double>();
            cuts.add(0.0);
            for (double ex : edgesX) if ((p[0] - ex) * (q[0] - ex) < 0) cuts.add((ex - p[0]) / (q[0] - p[0]));
            for (double ey : edgesY) if ((p[1] - ey) * (q[1] - ey) < 0) cuts.add((ey - p[1]) / (q[1] - p[1]));
            cuts.add(1.0);
            java.util.Collections.sort(cuts);
            for (int k = 0; k + 1 < cuts.size(); k++) {
                double t0 = cuts.get(k), t1 = cuts.get(k + 1);
                if (t1 - t0 < 1e-9) continue;
                double mx = p[0] + (q[0] - p[0]) * (t0 + t1) / 2, my = p[1] + (q[1] - p[1]) * (t0 + t1) / 2;
                if (mx < ox || mx > ox + extent || my < oy || my > oy + extent) continue; // a neighbour's stretch
                int a = point(net, p[0] + (q[0] - p[0]) * t0, p[1] + (q[1] - p[1]) * t0, ox, oy, extent, world);
                int c = point(net, p[0] + (q[0] - p[0]) * t1, p[1] + (q[1] - p[1]) * t1, ox, oy, extent, world);
                if (a == c) continue;
                double m = metres(net.lat[a], net.lon[a], net.lat[c], net.lon[c]), secs = m / speed;
                if (oneway >= 0) net.edge(a, c, m, secs);
                if (oneway <= 0) net.edge(c, a, m, secs);
            }
        }
    }

    /** A point inside the square is matched exactly. A point on an edge is matched to a cut end within 6 units (a few metres). */
    private static int point(Net net, double wx, double wy, long ox, long oy, int extent, double world) {
        double lon = wx / world * 360 - 180, lat = Math.toDegrees(Math.atan(Math.sinh(Math.PI * (1 - 2 * wy / world))));
        boolean onX = Math.abs(wx - ox) < 1e-6 || Math.abs(wx - ox - extent) < 1e-6, onY = Math.abs(wy - oy) < 1e-6 || Math.abs(wy - oy - extent) < 1e-6;
        if (!onX && !onY) return net.node(Math.round(wx) * 1_000_000_000L + Math.round(wy), lon, lat);
        // on a vertical edge the position along it is y; on a horizontal edge it is x
        long line = onX ? Math.round(wx) : Math.round(wy) + 2_000_000_000L;
        double along = onX ? wy : wx;
        long bin = (long) Math.floor(along / 8);
        for (long k = bin - 1; k <= bin + 1; k++) {
            Integer id = net.cut.get(line * 100_000_000L + k);
            if (id != null && Math.abs((onX ? net.wy[id] : net.wx[id]) - along) <= 6) return id;
        }
        int id = net.node(-(net.n + 1L), lon, lat); // a fresh key
        net.wx[id] = wx; net.wy[id] = wy;
        net.cut.put(line * 100_000_000L + bin, id);
        return id;
    }
}
