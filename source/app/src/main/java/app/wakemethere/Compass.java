package app.wakemethere;

import android.content.Context;
import android.hardware.GeomagneticField;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.SystemClock;
import android.view.Surface;
import android.view.WindowManager;

/**
 * Which way the phone points, so the arrow turns when the person turns.
 * Works held flat or upright, in any screen rotation. Points to true north, not magnetic north.
 */
final class Compass implements SensorEventListener {
    interface Listener {
        /** Degrees from north, or NaN when the compass cannot be trusted right now. */
        void onHeading(float deg);
    }

    private final SensorManager sm;
    private final WindowManager wm;
    private final Sensor sensor;
    private final Listener to;
    private final float[] r = new float[9];
    private float smooth = Float.NaN, sent = Float.NaN, declination;
    private long sentAt;
    private boolean on, bad;

    Compass(Context c, Listener l) {
        to = l;
        sm = (SensorManager) c.getSystemService(Context.SENSOR_SERVICE);
        wm = (WindowManager) c.getSystemService(Context.WINDOW_SERVICE);
        Sensor s = sm.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
        sensor = s != null ? s : sm.getDefaultSensor(Sensor.TYPE_GEOMAGNETIC_ROTATION_VECTOR);
    }

    void start() {
        if (on || sensor == null) return;
        on = sm.registerListener(this, sensor, SensorManager.SENSOR_DELAY_UI);
    }

    void stop() {
        if (!on) return;
        sm.unregisterListener(this);
        on = false;
        smooth = sent = Float.NaN;
    }

    /** The difference between magnetic and true north depends on where you are. */
    void place(double lat, double lon) {
        declination = new GeomagneticField((float) lat, (float) lon, 0, System.currentTimeMillis()).getDeclination();
    }

    @Override
    public void onSensorChanged(SensorEvent e) {
        bad = e.accuracy == SensorManager.SENSOR_STATUS_UNRELIABLE;
        SensorManager.getRotationMatrixFromVector(r, e.values);
        // the direction that is "up" on the screen, in the phone's own axes
        float ux = 0, uy = 1;
        int rot = wm.getDefaultDisplay().getRotation();
        if (rot == Surface.ROTATION_90) { ux = -1; uy = 0; }
        else if (rot == Surface.ROTATION_180) { ux = 0; uy = -1; }
        else if (rot == Surface.ROTATION_270) { ux = 1; uy = 0; }
        float ue = r[0] * ux + r[1] * uy, un = r[3] * ux + r[4] * uy;
        // held upright, the top points at the sky: use the way the back camera faces instead
        float be = -r[2], bn = -r[5];
        boolean upright = Math.hypot(ue, un) < Math.hypot(be, bn);
        float raw = (float) Math.toDegrees(Math.atan2(upright ? be : ue, upright ? bn : un)) + declination;
        if (Float.isNaN(smooth)) smooth = raw;
        smooth = norm(smooth + wrap(raw - smooth) * .25f);
        long now = SystemClock.elapsedRealtime();
        if (bad) {
            if (!Float.isNaN(sent) || now - sentAt > 1000) {
                sent = Float.NaN;
                sentAt = now;
                to.onHeading(Float.NaN);
            }
        } else if ((Float.isNaN(sent) || Math.abs(wrap(smooth - sent)) > 1.5f) && now - sentAt > 60 || now - sentAt > 1000) {
            sent = smooth;
            sentAt = now;
            to.onHeading(smooth);
        }
    }

    @Override
    public void onAccuracyChanged(Sensor s, int accuracy) {}

    private static float wrap(float d) {
        d = d % 360;
        return d > 180 ? d - 360 : d < -180 ? d + 360 : d;
    }

    private static float norm(float d) {
        d = d % 360;
        return d < 0 ? d + 360 : d;
    }
}
