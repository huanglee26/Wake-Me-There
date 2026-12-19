package app.wakemethere;

import java.io.*;
import java.util.List;

/** java MapFileTest map.pmtiles expected.txt places.tsv.gz */
public class MapFileTest {
    static int bad;
    static void ok(boolean c, String what) { System.out.println((c ? "ok    " : "FAIL  ") + what); if (!c) bad++; }
    static String top(File f, String q, double la, double lo) throws IOException {
        List<PlaceList.Hit> h = PlaceList.find(f, q, la, lo, 8);
        return h.isEmpty() ? "-" : h.get(0).name;
    }

    public static void main(String[] a) throws Exception {
        MapFile m = new MapFile(new File(a[0]));
        BufferedReader r = new BufferedReader(new FileReader(a[1]));
        int n = 0, wrong = 0;
        for (String s; (s = r.readLine()) != null; n++) {
            String[] c = s.split(" ", 5);
            int z = Integer.parseInt(c[0]), x = Integer.parseInt(c[1]), y = Integer.parseInt(c[2]);
            byte[] b = m.tile(z, x, y);
            if (MapFile.id(z, x, y) != Long.parseLong(c[3]) || b == null || !new String(b).equals(c[4])) wrong++;
        }
        ok(n > 20000 && wrong == 0, n + " map pieces read back, " + wrong + " wrong");
        ok(m.tile(12, 5, 5) == null || m.tile(12, 5, 6) == null, "a missing piece is null");
        ok(m.covers(8, 216, 118) && !m.covers(8, 10, 10) && !m.covers(13, 6900, 3780), "knows which area it covers");
        File p = new File(a[2]);
        long t = System.currentTimeMillis();
        double la = 13.148, lo = 123.713;
        ok(top(p, "legazpi", la, lo).equals("Legazpi"), "legazpi: " + top(p, "legazpi", la, lo));
        ok(top(p, "naga", la, lo).equals("Naga"), "naga: the city before a barangay nearby");
        ok(top(p, "naga terminal", la, lo).equals("Naga City Bus Terminal"), "naga terminal: " + top(p, "naga terminal", la, lo));
        ok(top(p, "sm", la, lo).equals("SM City Legazpi"), "sm: the nearest SM");
        ok(top(p, "sm", 14.58, 121.05).equals("SM Megamall"), "sm, from Mandaluyong: " + top(p, "sm", 14.58, 121.05));
        ok(top(p, "paranaque", 0, 0).equals("Parañaque") && top(p, "Parañaque", 0, 0).equals("Parañaque"), "works with and without ñ");
        ok(top(p, "st lukes", la, lo).startsWith("St. Luke"), "st lukes finds St. Luke's");
        ok(top(p, "qwxz", la, lo).equals("-"), "nonsense finds nothing");
        System.out.println("10 searches of 150,000 places: " + (System.currentTimeMillis() - t) + " ms");
        System.out.println(bad == 0 ? "ALL OK" : bad + " FAILED");
        System.exit(bad);
    }
}
