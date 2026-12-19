package app.wakemethere;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Bundle;
import android.os.IBinder;
import android.os.Looper;

/** Shares where you are with friends all the time, gently: every couple of minutes, only when you moved. */
public final class ShareService extends Service implements LocationListener {
    static final String STOP = "stop";
    static volatile Location last;
    private LocationManager lm;

    /** Starts or stops to match the sharing setting. Only works while the app is open, as Android asks. */
    static void sync(Context c) {
        boolean want = Social.get(c).mode().equals("always")
                && c.checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
        try {
            if (want) c.startForegroundService(new Intent(c, ShareService.class));
            else c.stopService(new Intent(c, ShareService.class));
        } catch (RuntimeException ignored) { // not allowed from the background: the next app open tries again
        }
    }

    @Override public int onStartCommand(Intent i, int flags, int id) {
        if (i != null && STOP.equals(i.getAction())) {
            getSharedPreferences("friends", MODE_PRIVATE).edit().putString("mode", "trip").commit();
            Social.get(this).tripOver();
            stopSelf();
            return START_NOT_STICKY;
        }
        NotificationManager nm = getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel("share", "Sharing with friends", 1 /* lowest importance */));
        PendingIntent open = PendingIntent.getActivity(this, 8, new Intent(this, MainActivity.class).setAction("friends"), PendingIntent.FLAG_IMMUTABLE);
        PendingIntent stop = PendingIntent.getService(this, 9, new Intent(this, ShareService.class).setAction(STOP), PendingIntent.FLAG_IMMUTABLE);
        Notification n = new Notification.Builder(this, "share").setSmallIcon(R.drawable.ic_note)
                .setContentTitle("Friends can see where you are").setContentText("Sharing all the time").setContentIntent(open)
                .addAction(new Notification.Action.Builder(null, "Only during trips", stop).build()).setOngoing(true).build();
        try {
            startForeground(31, n, 8 /* location */);
        } catch (RuntimeException e) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (lm == null) {
            lm = getSystemService(LocationManager.class);
            for (String p : new String[]{LocationManager.NETWORK_PROVIDER, LocationManager.GPS_PROVIDER}) {
                try {
                    if (lm.getAllProviders().contains(p)) lm.requestLocationUpdates(p, 120_000, 100, this, Looper.getMainLooper());
                } catch (RuntimeException ignored) {
                }
            }
        }
        return START_STICKY;
    }

    @Override public void onLocationChanged(Location l) {
        last = l;
        Fog.add(this, l);
        if (TripService.live == null) Social.get(this).located(l, false, null); // a trip sends its own, sharper positions
    }

    @Override public void onDestroy() {
        if (lm != null) lm.removeUpdates(this);
        super.onDestroy();
    }

    @Override public void onStatusChanged(String p, int s, Bundle b) {}
    @Override public void onProviderEnabled(String p) {}
    @Override public void onProviderDisabled(String p) {}
    @Override public IBinder onBind(Intent i) { return null; }
}
