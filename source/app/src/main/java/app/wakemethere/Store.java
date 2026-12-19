package app.wakemethere;

import android.content.Context;
import android.content.SharedPreferences;
import android.media.RingtoneManager;
import android.net.Uri;
import org.json.JSONException;
import org.json.JSONObject;

/** Everything the app remembers. It all stays on the phone. */
final class Store {
    private Store() {}

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("app", Context.MODE_PRIVATE);
    }

    /** The trip in progress, or null. Keys: name, lat, lon, radius. */
    static JSONObject trip(Context c) {
        String s = prefs(c).getString("trip", null);
        if (s == null) return null;
        try {
            return new JSONObject(s);
        } catch (JSONException e) {
            return null;
        }
    }

    static void setTrip(Context c, JSONObject t) {
        // commit, not apply: the trip must survive the app being closed a moment later
        prefs(c).edit().putString("trip", t == null ? null : t.toString()).commit();
    }

    static Uri sound(Context c) {
        String s = prefs(c).getString("sound", null);
        if (s != null) return Uri.parse(s);
        Uri u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        return u != null ? u : RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
    }

    static int volume(Context c) {
        return prefs(c).getInt("volume", 90);
    }

    /** Switches: voice, game, light, vibrate. All start on. */
    static boolean on(Context c, String what) {
        return prefs(c).getBoolean(what, true);
    }

    static String text(Context c, String what) {
        return prefs(c).getString("text." + what, "");
    }

    static boolean filipino(Context c) {
        return "fil".equals(prefs(c).getString("text.lang", "en"));
    }

    static String metres(double m) {
        if (Double.isNaN(m)) return "";
        if (m < 995) return Math.round(m / 10) * 10 + " m";
        if (m < 9950) return String.format(java.util.Locale.US, "%.1f km", m / 1000);
        return Math.round(m / 1000) + " km";
    }
}
