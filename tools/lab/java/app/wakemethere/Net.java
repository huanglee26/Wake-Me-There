package app.wakemethere;

import android.content.Context;
import java.io.IOException;

/** Lab stand-in for Net.java: online unless LAB_OFFLINE=1; Offline mode is kept in memory. */
final class Net {
    private static volatile boolean mode;
    private Net() {}
    static void init(Context c) {}
    static boolean modeOn() { return mode; }
    static void setMode(Context c, boolean on) { mode = on; }
    static boolean up() { return !"1".equals(System.getenv("LAB_OFFLINE")); }
    static boolean allowed() { return !modeOn() && up(); }
    static void check() throws IOException { if (modeOn()) throw new IOException("offline mode"); if (!up()) throw new IOException("offline"); }
    static String state() { return "{\"up\":" + up() + ",\"mode\":" + modeOn() + "}"; }
}
