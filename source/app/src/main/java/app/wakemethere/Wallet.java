package app.wakemethere;

import android.content.Context;
import android.content.SharedPreferences;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Coins: earned by travelling and waking up on time, spent in the shop.
 * Everything stays on the phone. There is nothing to buy with real money.
 */
final class Wallet {
    private Wallet() {}

    static final int START = 100, PER_KM = 1, ARRIVED = 20, AWAKE = 5;

    /** What the shop sells, and for how much. The page only draws it; prices are checked here. */
    static final Map<String, Integer> PRICES = new LinkedHashMap<String, Integer>();
    static {
        PRICES.put("theme.blueprint", 150);
        PRICES.put("theme.xmas", 250);
        PRICES.put("theme.neon", 300);
        PRICES.put("marker.plane", 60);
        PRICES.put("marker.duck", 90);
        PRICES.put("marker.rocket", 120);
        PRICES.put("marker.jeepney", 150);
        PRICES.put("marker.custom", 200);
        PRICES.put("sound.chiptune", 100);
        PRICES.put("sound.bells", 120);
        PRICES.put("sound.reveille", 150);
        PRICES.put("feature.log", 150);
    }

    /** id, name, coins, how to get it */
    static final String[][] GOALS = {
            {"first", "First journey", "30", "Arrive at a stop"},
            {"fast", "Rise and shine", "25", "Stop the alarm within 15 seconds"},
            {"night", "Night owl", "40", "Arrive between 10 PM and 4 AM"},
            {"trips10", "Regular", "80", "Arrive 10 times"},
            {"streak3", "On a roll", "50", "Travel 3 days in a row"},
            {"km100", "Road warrior", "100", "Travel 100 km in total"},
            {"km1000", "Long hauler", "300", "Travel 1,000 km in total"},
    };

    private static SharedPreferences p(Context c) {
        SharedPreferences s = c.getSharedPreferences("wallet", Context.MODE_PRIVATE);
        if (!s.getBoolean("started", false)) {
            s.edit().putBoolean("started", true).putInt("coins", START).putString("news",
                    new JSONArray().put(new JSONObject()).toString().replace("{}", "{\"n\":" + START + ",\"why\":\"Welcome gift\"}")).commit();
        }
        return s;
    }

    static int coins(Context c) { return p(c).getInt("coins", 0); }

    static boolean owns(Context c, String id) {
        return !PRICES.containsKey(id) || ("," + p(c).getString("owned", "") + ",").contains("," + id + ",");
    }

    static synchronized void add(Context c, int n, String why) {
        if (n <= 0) return;
        SharedPreferences s = p(c);
        JSONArray news;
        try {
            news = new JSONArray(s.getString("news", "[]"));
            if (news.length() > 20) news = new JSONArray();
            news.put(new JSONObject().put("n", n).put("why", why));
        } catch (JSONException e) {
            news = new JSONArray();
        }
        s.edit().putInt("coins", s.getInt("coins", 0) + n).putInt("earned", s.getInt("earned", 0) + n)
                .putString("news", news.toString()).commit();
    }

    static int trips(Context c) { return p(c).getInt("trips", 0); }

    static int kmTotal(Context c) { return p(c).getInt("km", 0); }

    static int level(Context c) { return (int) Math.floor(Math.sqrt(p(c).getInt("earned", 0) / 25.0)) + 1; }

    /** Takes coins for something that is not in the shop, like a quest reward. False if there are not enough. */
    static synchronized boolean spend(Context c, int n, String why) {
        if (n <= 0) return true;
        SharedPreferences s = p(c);
        if (s.getInt("coins", 0) < n) return false;
        s.edit().putInt("coins", s.getInt("coins", 0) - n).commit();
        return true;
    }

    /** Gives coins back without counting them as earned (so a refund cannot raise your level). */
    static synchronized void refund(Context c, int n) {
        if (n > 0) p(c).edit().putInt("coins", p(c).getInt("coins", 0) + n).commit();
    }

    /** "ok", "owned", "poor" or "unknown" */
    static synchronized String buy(Context c, String id) {
        Integer price = PRICES.get(id);
        if (price == null) return "unknown";
        if (owns(c, id)) return "owned";
        SharedPreferences s = p(c);
        int have = s.getInt("coins", 0);
        if (have < price) return "poor";
        String owned = s.getString("owned", "");
        s.edit().putInt("coins", have - price).putString("owned", owned.isEmpty() ? id : owned + "," + id).commit();
        return "ok";
    }

    // ---------- during a trip ----------

    /** Called with every full kilometre travelled. */
    static void km(Context c) {
        SharedPreferences s = p(c);
        int total = s.getInt("km", 0) + 1;
        s.edit().putInt("km", total).commit();
        add(c, PER_KM, "1 km travelled");
        if (total >= 100) goal(c, "km100");
        if (total >= 1000) goal(c, "km1000");
    }

    static void awake(Context c) { add(c, AWAKE, "Proved you are awake"); }

    /** The trip is over. arrived: the arrival alarm rang. secs: how long until it was stopped. */
    static void tripEnd(Context c, String name, boolean arrived, double metres, long secs) {
        SharedPreferences s = p(c);
        String day = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        if (arrived) {
            add(c, ARRIVED, "You made it to your stop");
            int trips = s.getInt("trips", 0) + 1;
            int streak = s.getInt("streak", 0);
            String last = s.getString("day", "");
            if (!last.equals(day)) {
                Calendar y = Calendar.getInstance();
                y.add(Calendar.DATE, -1);
                streak = last.equals(new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(y.getTime())) ? streak + 1 : 1;
                if (streak > 1) add(c, 5 * Math.min(streak, 7), streak + " day streak");
            }
            s.edit().putInt("trips", trips).putInt("streak", streak).putString("day", day).commit();
            goal(c, "first");
            if (trips >= 10) goal(c, "trips10");
            if (streak >= 3) goal(c, "streak3");
            if (secs >= 0 && secs <= 15) goal(c, "fast");
            int h = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
            if (h >= 22 || h < 4) goal(c, "night");
            Hero.tripArrived(c, name, metres); // the adventure: roads, streaks and season XP
        }
        if (metres < 200 && !arrived) return; // a trip that never went anywhere is not worth a line
        try {
            JSONArray log = new JSONArray(s.getString("log", "[]")), out = new JSONArray();
            out.put(new JSONObject().put("name", name).put("at", System.currentTimeMillis())
                    .put("km", Math.round(metres / 100) / 10.0).put("arrived", arrived));
            for (int i = 0; i < Math.min(log.length(), 49); i++) out.put(log.get(i));
            s.edit().putString("log", out.toString()).commit();
        } catch (JSONException ignored) {
        }
    }

    private static void goal(Context c, String id) {
        SharedPreferences s = p(c);
        String done = "," + s.getString("goals", "") + ",";
        if (done.contains("," + id + ",")) return;
        s.edit().putString("goals", s.getString("goals", "").isEmpty() ? id : s.getString("goals", "") + "," + id).commit();
        for (String[] g : GOALS) if (g[0].equals(id)) add(c, Integer.parseInt(g[2]), "Achievement: " + g[1]);
    }

    /** For the page. The news is shown once, then cleared. */
    static JSONObject state(Context c, boolean takeNews) throws JSONException {
        SharedPreferences s = p(c);
        JSONObject o = new JSONObject().put("coins", s.getInt("coins", 0)).put("earned", s.getInt("earned", 0))
                .put("km", s.getInt("km", 0)).put("trips", s.getInt("trips", 0)).put("streak", s.getInt("streak", 0))
                .put("owned", new JSONArray(s.getString("owned", "").isEmpty() ? new String[0] : s.getString("owned", "").split(",")))
                .put("goals", new JSONArray(s.getString("goals", "").isEmpty() ? new String[0] : s.getString("goals", "").split(",")));
        JSONObject prices = new JSONObject();
        for (Map.Entry<String, Integer> e : PRICES.entrySet()) prices.put(e.getKey(), e.getValue());
        o.put("prices", prices);
        JSONArray goals = new JSONArray();
        for (String[] g : GOALS) goals.put(new JSONObject().put("id", g[0]).put("name", g[1]).put("n", Integer.parseInt(g[2])).put("how", g[3]));
        o.put("all", goals);
        if (owns(c, "feature.log")) o.put("log", new JSONArray(s.getString("log", "[]")));
        String news = s.getString("news", "[]");
        if (takeNews && !news.equals("[]")) {
            o.put("news", new JSONArray(news));
            s.edit().putString("news", "[]").apply();
        }
        return o;
    }
}
