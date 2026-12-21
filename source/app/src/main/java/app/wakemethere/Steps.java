package app.wakemethere;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Handler;
import android.os.Looper;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Iterator;
import java.util.Locale;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Steps from the phone's own step counter, which counts all the time without draining the battery.
 * The app only reads the total now and then, and keeps steps per day for the last 45 days. Nothing leaves the phone.
 */
final class Steps {
    private Steps() {}

    static final int TYPE_STEP_COUNTER = 19; // Sensor.TYPE_STEP_COUNTER

    static boolean has(Context c) {
        SensorManager sm = c.getSystemService(SensorManager.class);
        return sm != null && sm.getDefaultSensor(TYPE_STEP_COUNTER) != null;
    }

    /** The phone lets the app read steps. */
    static boolean allowed(Context c) {
        return c.checkSelfPermission("android.permission.ACTIVITY_RECOGNITION") == PackageManager.PERMISSION_GRANTED;
    }

    private static SharedPreferences p(Context c) { return c.getSharedPreferences("steps", Context.MODE_PRIVATE); }

    /** Reads the counter once, in the background. */
    static void sample(Context ctx) {
        final Context c = ctx.getApplicationContext();
        if (!has(c) || !allowed(c)) return;
        final SensorManager sm = c.getSystemService(SensorManager.class);
        final Handler h = new Handler(Looper.getMainLooper());
        final SensorEventListener l = new SensorEventListener() {
            @Override public void onSensorChanged(SensorEvent e) {
                record(c, e.values[0], System.currentTimeMillis());
                sm.unregisterListener(this);
            }

            @Override public void onAccuracyChanged(Sensor s, int a) {}
        };
        try {
            // v0.42: ask for the reading at once (no batching), and flush, so phones that only report new steps still answer now
            Sensor sn = sm.getDefaultSensor(TYPE_STEP_COUNTER);
            sm.registerListener(l, sn, SensorManager.SENSOR_DELAY_NORMAL, 0);
            try { sm.flush(l); } catch (RuntimeException ignored) {}
            p(c).edit().putLong("askedAt", System.currentTimeMillis()).apply();
            h.postDelayed(new Runnable() { @Override public void run() { sm.unregisterListener(l); } }, 20_000);
        } catch (RuntimeException ignored) {
        }
    }

    static String day(long t) { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date(t)); }

    /** total: steps since the phone started. Steps since the last reading are added to today. */
    static synchronized void record(Context c, float total, long now) {
        SharedPreferences s = p(c);
        float last = s.getFloat("last", -1);
        float delta = last < 0 ? 0 : total >= last ? total - last : total; // smaller than before: the phone restarted
        try {
            JSONObject days = new JSONObject(s.getString("days", "{}"));
            String today = day(now);
            days.put(today, days.optInt(today) + Math.round(delta));
            String oldest = day(now - 45L * 86400_000);
            for (Iterator<String> i = days.keys(); i.hasNext(); ) if (i.next().compareTo(oldest) < 0) i.remove();
            s.edit().putFloat("last", total).putLong("lastAt", now).putString("days", days.toString())
                    .putLong("all", s.getLong("all", 0) + Math.round(delta)).commit();
        } catch (JSONException ignored) {
        }
    }

    /** Steps from the day `from` to the day `to`, both yyyy-MM-dd and both counted. */
    static int between(Context c, String from, String to) {
        int n = 0;
        try {
            JSONObject days = new JSONObject(p(c).getString("days", "{}"));
            for (Iterator<String> i = days.keys(); i.hasNext(); ) {
                String d = i.next();
                if (d.compareTo(from) >= 0 && d.compareTo(to) <= 0) n += days.optInt(d);
            }
        } catch (JSONException ignored) {
        }
        return n;
    }

    /** Every step counted since the app started counting. */
    static long total(Context c) { return p(c).getLong("all", 0); }

    static int today(Context c) { String d = day(System.currentTimeMillis()); return between(c, d, d); }

    /** When the counter last answered (0 = never). */
    static long lastAt(Context c) { return p(c).getLong("lastAt", 0); }

    static String perm() { return "android.permission.ACTIVITY_RECOGNITION"; }


}
