package app.wakemethere;

import android.app.Application;
import android.content.SharedPreferences;
import android.os.SystemClock;
import java.io.PrintWriter;
import java.io.StringWriter;

/**
 * Keeps a note of any crash, so the app can show what went wrong the next time it opens.
 * After two quick crashes in a row the app opens in safe mode, with the extras switched off.
 */
public class App extends Application {
    static long started;

    @Override
    public void onCreate() {
        super.onCreate();
        Net.init(this);
        started = SystemClock.elapsedRealtime();
        final Thread.UncaughtExceptionHandler before = Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler(new Thread.UncaughtExceptionHandler() {
            @Override public void uncaughtException(Thread t, Throwable e) {
                try {
                    StringWriter w = new StringWriter();
                    e.printStackTrace(new PrintWriter(w));
                    SharedPreferences p = getSharedPreferences("crash", MODE_PRIVATE);
                    boolean quick = SystemClock.elapsedRealtime() - started < 60_000;
                    int row = quick ? p.getInt("row", 0) + 1 : 1;
                    String text = "Version " + MainActivity.VERSION + ", Android " + android.os.Build.VERSION.RELEASE + ", "
                            + android.os.Build.MODEL + ", thread " + t.getName() + "\n" + w;
                    p.edit().putString("last", text.length() > 6000 ? text.substring(0, 6000) : text).putInt("row", row)
                            .putBoolean("safe", row >= 2 || p.getBoolean("safe", false)).commit();
                } catch (Throwable ignored) {
                }
                if (before != null) before.uncaughtException(t, e);
            }
        });
    }

    static boolean safe(android.content.Context c) {
        return c.getSharedPreferences("crash", MODE_PRIVATE).getBoolean("safe", false);
    }
}
