package app.wakemethere;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.zip.GZIPInputStream;

/** Searches the place list that comes with the offline map. No Android code in here. */
final class PlaceList {
    static final class Hit {
        String name, where;
        double lat, lon, score;
    }

    private PlaceList() {}

    /** lat and lon are where the person is, or 0 and 0. Reads the whole list each time, which takes a blink. */
    static List<Hit> find(File list, String query, double lat, double lon, int max) throws IOException {
        String q = plain(query);
        String[] words = q.split(" ");
        List<Hit> hits = new ArrayList<Hit>();
        if (q.isEmpty()) return hits;
        BufferedReader in = new BufferedReader(new InputStreamReader(new GZIPInputStream(new FileInputStream(list), 65536), "UTF-8"), 65536);
        try {
            for (String s; (s = in.readLine()) != null; ) {
                String[] c = s.split("\t");
                if (c.length != 6) continue;
                String name = plain(c[0]), rest = plain(c[1] + " " + c[2]);
                int inName = 0;
                boolean all = true;
                for (String w : words) {
                    if (starts(name, w)) inName++;
                    else if (!starts(rest, w)) {
                        all = false;
                        break;
                    }
                }
                if (!all) continue;
                Hit h = new Hit();
                h.name = c[0];
                h.where = c[2].isEmpty() ? c[1] : c[1] + " near " + c[2]; // the closest town center, not always the official one
                h.lat = Double.parseDouble(c[4]);
                h.lon = Double.parseDouble(c[5]);
                h.score = Integer.parseInt(c[3]) + 5.0 * inName / words.length
                        + (name.equals(q) ? 8 : name.startsWith(q) ? 4 : name.startsWith(words[0]) ? 1 : 0);
                // close places first, but a city far away still beats a shop next door
                if (lat != 0 || lon != 0) h.score -= 1.6 * Math.log10(1 + TripLogic.metres(lat, lon, h.lat, h.lon) / 2000);
                hits.add(h);
            }
        } finally {
            in.close();
        }
        Collections.sort(hits, new Comparator<Hit>() {
            @Override public int compare(Hit a, Hit b) { return Double.compare(b.score, a.score); }
        });
        return new ArrayList<Hit>(hits.subList(0, Math.min(max, hits.size())));
    }

    /** Is w the beginning of any word in s? */
    private static boolean starts(String s, String w) {
        for (int i = s.indexOf(w); i >= 0; i = s.indexOf(w, i + 1)) {
            if (i == 0 || s.charAt(i - 1) == ' ') return true;
        }
        return false;
    }

    /** Lower case, no accents or signs: "Parañaque" becomes "paranaque". */
    static String plain(String s) {
        boolean simple = true;
        for (int i = 0; i < s.length() && simple; i++) simple = s.charAt(i) < 128;
        if (!simple) s = Normalizer.normalize(s, Normalizer.Form.NFD).replaceAll("\\p{M}+", "");
        StringBuilder b = new StringBuilder(s.length());
        s = s.toLowerCase(Locale.ROOT);
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '\'' || c == '.') continue; // "St." and "St", "Jollibee's" and "Jollibees"
            if (Character.isLetterOrDigit(c)) b.append(c);
            else if (b.length() > 0 && b.charAt(b.length() - 1) != ' ') b.append(' ');
        }
        return b.toString().trim();
    }
}
