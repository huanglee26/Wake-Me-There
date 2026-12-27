package app.wakemethere;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import java.io.IOException;

/**
 * v0.77: whether the app may use the internet now. Every place that opens a connection asks check() first, so:
 * with Offline mode on (Options), nothing at all goes out (no weather, friends, market, chat, updates or map downloads;
 * the map uses only what is saved on the phone), and with no connection a request fails at once instead of waiting
 * for a timeout. Needs ACCESS_NETWORK_STATE (a normal permission, granted on install).
 */
final class Net {
    private static volatile Context app;

    private Net() {}

    static void init(Context c) { if (app == null && c != null) app = c.getApplicationContext(); }

    /** The player turned on Offline mode. */
    static boolean modeOn() {
        Context c = app;
        return c != null && Store.prefs(c).getBoolean("offlineMode", false);
    }

    static void setMode(Context c, boolean on) {
        init(c);
        Store.prefs(c).edit().putBoolean("offlineMode", on).apply();
    }

    /** The phone has a network that reaches the internet (or we cannot tell, then we try). */
    static boolean up() {
        Context c = app;
        if (c == null) return true;
        try {
            ConnectivityManager cm = (ConnectivityManager) c.getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return true;
            Network n = cm.getActiveNetwork();
            if (n == null) return false;
            NetworkCapabilities k = cm.getNetworkCapabilities(n);
            return k != null && k.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
        } catch (RuntimeException e) { // no permission on an odd build: do not block anything
            return true;
        }
    }

    static boolean allowed() { return !modeOn() && up(); }

    /** Throws "offline mode" or "offline" when no request may go out now. */
    static void check() throws IOException {
        if (modeOn()) throw new IOException("offline mode");
        if (!up()) throw new IOException("offline");
    }

    /** For the page: {"up": true|false, "mode": true|false}. */
    static String state() { return "{\"up\":" + up() + ",\"mode\":" + modeOn() + "}"; }
}
