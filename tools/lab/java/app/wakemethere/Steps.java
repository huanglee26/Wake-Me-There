package app.wakemethere;

import android.content.Context;

/** Lab stand-in for the phone's step counter: a fixed count, or LAB_STEPS. */
final class Steps {
    private Steps() {}
    static long steps() { try { return Long.parseLong(System.getenv().getOrDefault("LAB_STEPS", "12000")); } catch (NumberFormatException e) { return 12000; } }
    static boolean has(Context c) { return true; }
    static boolean allowed(Context c) { return true; }
    static void sample(Context c) {}
    static long total(Context c) { return steps(); }
    static int today(Context c) { return (int) Math.min(Integer.MAX_VALUE, steps()); }
    static String day(long t) { return new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(new java.util.Date(t)); }
    static long lastAt(Context c) { return System.currentTimeMillis(); }
}
