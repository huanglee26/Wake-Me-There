package app.wakemethere;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Random;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Daily, weekly and monthly quests for a healthier life, picked at random for each phone.
 * Steps and trips are checked by the phone; the rest is on your honour, so the coins are kept small.
 * Everything stays on the phone. Coins are added here, never by the page.
 */
final class Quests {
    private Quests() {}

    /** id, icon (a name in art.js ICO), title, how, kind (steps, trips, km, count, check), target, coins */
    static final String[][] DAILY = {
            {"steps", "person", "Wanderer's Path", "Walk 6,000 steps today", "steps", "6000", "10"},
            {"water", "ether", "Potion of Hydration", "Drink 8 glasses of water", "count", "8", "8"},
            {"stretch", "scroll", "Stretching Scroll", "Stretch for 5 minutes", "check", "1", "5"},
            {"stairs", "tower", "Tower Climb", "Take the stairs instead of the elevator", "check", "1", "5"},
            {"veg", "pear", "Green Feast", "Eat a fruit or vegetable with a meal", "check", "1", "5"},
            {"sun", "sun", "Fresh Air", "Spend 15 minutes outside", "check", "1", "5"},
            {"screen", "no", "Screen Rest", "Go 30 minutes without your phone", "check", "1", "5"},
            {"walklast", "person", "The Last Stretch", "Get off one stop early and walk the rest", "check", "1", "8"},
            {"bed", "moon", "Early Camp", "Go to bed before 11 PM", "check", "1", "5"},
            {"thanks", "heart", "Kind Traveler", "Thank your driver or conductor", "check", "1", "5"},
            {"breath", "wind", "Calm Breath", "Take 10 slow, deep breaths", "check", "1", "3"},
            {"sugar", "pot", "Sugar Ward", "Skip sugary drinks today", "check", "1", "5"},
    };
    static final String[][] WEEKLY = {
            {"wsteps", "list", "The Long March", "Walk 40,000 steps this week", "steps", "40000", "40"},
            {"wtrips", "bus", "Commuter Hero", "Arrive at 5 stops this week", "trips", "5", "30"},
            {"cook", "pot", "Home Chef", "Cook 3 meals at home", "count", "3", "25"},
            {"train", "fist", "Training Grounds", "Exercise for 30 minutes, 3 times", "count", "3", "35"},
            {"park", "tree", "Nature Walk", "Take a 30-minute walk in a park or by the sea", "check", "1", "25"},
            {"party", "friends", "Party Up", "Meet a friend in person", "check", "1", "20"},
            {"sleep", "moon", "Well Rested", "Sleep 7 hours or more on 5 nights", "count", "5", "30"},
            {"read", "tome", "Lore Keeper", "Read for 30 minutes", "check", "1", "20"},
    };
    static final String[][] MONTHLY = {
            {"msteps", "tower", "Mountain of Steps", "Walk 160,000 steps this month", "steps", "160000", "120"},
            {"mkm", "star", "Explorer", "Travel 150 km on trips", "km", "150", "80"},
            {"mtrain", "sword2", "Warrior's Path", "Exercise 12 times this month", "count", "12", "100"},
            {"places", "house", "New Lands", "Visit 4 places you have never been", "count", "4", "60"},
            {"recipe", "pear", "New Recipe", "Cook a healthy dish you have never made", "check", "1", "40"},
            {"bp", "heart", "Health Check", "Get your blood pressure checked", "check", "1", "50"},
    };
    static final int[] HOW_MANY = {3, 3, 2};
    static final String[] SPAN = {"daily", "weekly", "monthly"};

    private static SharedPreferences p(Context c) { return c.getSharedPreferences("quests", Context.MODE_PRIVATE); }

    /** The key of the current day, week or month, and when it ends. */
    static Object[] period(int span, long now) {
        Calendar k = Calendar.getInstance();
        k.setTimeInMillis(now);
        k.setFirstDayOfWeek(Calendar.MONDAY);
        k.set(Calendar.HOUR_OF_DAY, 0); k.set(Calendar.MINUTE, 0); k.set(Calendar.SECOND, 0); k.set(Calendar.MILLISECOND, 0);
        if (span == 1) k.set(Calendar.DAY_OF_WEEK, Calendar.MONDAY);
        if (span == 1 && k.getTimeInMillis() > now) k.add(Calendar.DATE, -7);
        if (span == 2) k.set(Calendar.DAY_OF_MONTH, 1);
        String start = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(k.getTime());
        if (span == 0) k.add(Calendar.DATE, 1); else if (span == 1) k.add(Calendar.DATE, 7); else k.add(Calendar.MONTH, 1);
        Calendar last = (Calendar) k.clone();
        last.add(Calendar.DATE, -1);
        return new Object[]{SPAN[span].charAt(0) + start, k.getTimeInMillis(), start, new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(last.getTime())};
    }

    /** This phone's picks for a period: the same all day long, different on each phone. */
    static List<String[]> picks(Context c, int span, String key) {
        String[][] pool = span == 0 ? DAILY : span == 1 ? WEEKLY : MONTHLY;
        long salt = p(c).getLong("salt", 0);
        if (salt == 0) { salt = new Random().nextLong() | 1; p(c).edit().putLong("salt", salt).apply(); }
        List<String[]> all = new ArrayList<String[]>();
        boolean steps = Steps.has(c);
        for (String[] q : pool) if (steps || !q[4].equals("steps")) all.add(q);
        Collections.shuffle(all, new Random(salt ^ key.hashCode()));
        return all.subList(0, Math.min(HOW_MANY[span], all.size()));
    }

    private static JSONObject saved(Context c) {
        try {
            return new JSONObject(p(c).getString("state", "{}"));
        } catch (JSONException e) {
            return new JSONObject();
        }
    }

    private static int progress(Context c, String[] q, JSONObject s, Object[] per) {
        String kind = q[4];
        if (kind.equals("steps")) return Steps.between(c, (String) per[2], (String) per[3]);
        if (kind.equals("trips")) return Math.max(0, Wallet.trips(c) - s.optInt("base"));
        if (kind.equals("km")) return Math.max(0, Wallet.kmTotal(c) - s.optInt("base"));
        return s.optInt("n");
    }

    /** All current quests for the page. Pays for any that are now finished. */
    static synchronized JSONObject state(Context c) throws JSONException {
        long now = System.currentTimeMillis();
        JSONObject all = saved(c), keep = new JSONObject(), out = new JSONObject();
        for (int span = 0; span < 3; span++) {
            Object[] per = period(span, now);
            String key = (String) per[0];
            JSONArray list = new JSONArray();
            for (String[] q : picks(c, span, key)) {
                String id = key + ":" + q[0];
                JSONObject s = all.optJSONObject(id);
                if (s == null) s = new JSONObject().put("s", "new");
                int target = Integer.parseInt(q[5]), n = progress(c, q, s, per);
                if (s.optString("s").equals("on") && n >= target) {
                    s.put("s", "done");
                    Wallet.add(c, Integer.parseInt(q[6]), SPAN[span].substring(0, 1).toUpperCase(Locale.ROOT) + SPAN[span].substring(1) + " quest: " + q[2]);
                    p(c).edit().putInt("finished", p(c).getInt("finished", 0) + 1).apply();
                }
                keep.put(id, s);
                list.put(new JSONObject().put("id", id).put("icon", q[1]).put("title", q[2]).put("how", q[3]).put("kind", q[4])
                        .put("target", target).put("n", Math.min(n, target)).put("coins", Integer.parseInt(q[6])).put("s", s.optString("s"))
                        .put("span", SPAN[span]).put("ends", per[1]));
            }
            out.put(SPAN[span], list);
        }
        p(c).edit().putString("state", keep.toString()).commit(); // old periods are dropped
        return out.put("steps", Steps.has(c) ? Steps.allowed(c) ? "on" : "ask" : "none").put("today", Steps.today(c));
    }

    /** what: accept, decline, plus (one more), check (done). Returns the new state. */
    static synchronized JSONObject act(Context c, String id, String what) throws JSONException {
        JSONObject all = saved(c);
        JSONObject cur = state(c);
        for (String span : SPAN) {
            JSONArray l = cur.getJSONArray(span);
            for (int i = 0; i < l.length(); i++) {
                JSONObject q = l.getJSONObject(i);
                if (!q.getString("id").equals(id)) continue;
                JSONObject s = all.optJSONObject(id);
                if (s == null) s = new JSONObject().put("s", "new");
                String st = s.optString("s");
                if (what.equals("accept") && st.equals("new")) {
                    s.put("s", "on");
                    if (q.getString("kind").equals("trips")) s.put("base", Wallet.trips(c));
                    if (q.getString("kind").equals("km")) s.put("base", Wallet.kmTotal(c));
                } else if (what.equals("decline") && st.equals("new")) s.put("s", "no");
                else if (st.equals("on") && what.equals("plus") && q.getString("kind").equals("count")) s.put("n", Math.min(q.getInt("target"), s.optInt("n") + 1));
                else if (st.equals("on") && what.equals("check") && q.getString("kind").equals("check")) s.put("n", 1);
                all.put(id, s);
                p(c).edit().putString("state", all.toString()).commit();
                return state(c);
            }
        }
        return cur;
    }

    /** How many quests were ever finished. */
    static int finished(Context c) { return p(c).getInt("finished", 0); }

    /** Once a morning: new daily quests are waiting. */
    static void morning(Context c) {
        Calendar k = Calendar.getInstance();
        String today = Steps.day(k.getTimeInMillis());
        if (k.get(Calendar.HOUR_OF_DAY) < 7 || today.equals(p(c).getString("told", ""))) return;
        p(c).edit().putString("told", today).apply();
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null) return;
        nm.createNotificationChannel(new NotificationChannel("quests", "Daily quests", 2 /* low importance: no sound */));
        Intent open = new Intent(c, MainActivity.class).setAction("quests").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        nm.notify("quests", 1, new Notification.Builder(c, "quests").setSmallIcon(R.drawable.ic_note).setContentTitle("New daily quests")
                .setContentText("Accept them for Lumens today").setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(c, 11, open, PendingIntent.FLAG_IMMUTABLE)).build());
    }
}
