package app.wakemethere;

import java.util.*;

/** Prints every line and checks the order: java LinesTest */
public class LinesTest {
    static int bad;
    static void ok(boolean c, String what) { System.out.println((c ? "ok    " : "FAIL  ") + what); if (!c) bad++; }

    public static void main(String[] a) {
        for (boolean fil : new boolean[]{false, true}) for (int why = 0; why < 3; why++) for (String name : new String[]{"", "Maki"}) {
            System.out.println("-- " + (fil ? "Filipino" : "English") + ", " + new String[]{"arrived", "passed", "unsure"}[why]);
            for (int n = 0; n < (why == 0 ? 6 : 2); n++) System.out.println("   " + Lines.get(why, fil, name, 2100, "", n));
        }
        for (String own : new String[]{"", "  I have   snacks. "}) for (int why = 0; why < 3; why++) {
            int count = (why == 0 ? 6 : 5) + (own.isEmpty() ? 0 : 1);
            List<String> said = new ArrayList<String>();
            for (int n = 0; n < 40; n++) said.add(Lines.get(why, false, null, Double.NaN, own, n));
            ok(new HashSet<String>(said).size() == count, count + " different lines, all used");
            ok(Collections.frequency(said, said.get(0)) == 1, "the greeting is said only once");
            boolean twice = false;
            for (int n = 1; n < 40; n++) twice |= said.get(n).equals(said.get(n - 1));
            ok(!twice, "never the same line twice in a row");
            if (!own.isEmpty()) ok(said.get(2).equals("I have snacks."), "own line comes third");
        }
        ok(Lines.get(0, false, "", 1000, "", 0).contains("1 kilometer away"), "1 kilometer");
        ok(Lines.get(0, false, "", 1480, "", 0).contains("1.5 kilometers away"), "1.5 kilometers");
        ok(Lines.get(0, false, "", 480, "", 0).contains("500 meters away"), "500 meters");
        ok(Lines.get(0, false, "", Double.NaN, "", 0).contains("not far away"), "distance unknown");
        System.out.println(bad == 0 ? "ALL OK" : bad + " FAILED");
        System.exit(bad);
    }
}
