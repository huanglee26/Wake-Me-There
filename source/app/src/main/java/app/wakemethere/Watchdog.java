package app.wakemethere;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.SystemClock;

/**
 * A system alarm that runs beside the tracking. If the phone closes the app in the middle
 * of a trip, this still goes off, so the trip never ends in silence.
 */
public class Watchdog extends BroadcastReceiver {
    private static PendingIntent intent(Context c, String action) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, Watchdog.class).setAction(action),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void schedule(Context c, String action, long delayMs) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        long at = SystemClock.elapsedRealtime() + Math.max(1000, delayMs);
        PendingIntent pi = intent(c, action);
        if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) {
            am.setExactAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, at, pi);
        } else {
            am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, at, pi);
        }
    }

    static void cancel(Context c, String action) {
        ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).cancel(intent(c, action));
    }

    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        boolean check = TripService.CHECK.equals(a);
        if (!check && !TripService.TEST.equals(a)) return;
        if (check && Store.trip(c) == null) return;
        TripService live = TripService.live;
        if (check && live != null) {
            live.check();
            return;
        }
        c.startForegroundService(new Intent(c, TripService.class).setAction(a));
    }
}
