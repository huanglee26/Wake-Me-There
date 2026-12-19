package app.wakemethere;

import android.content.Context;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.os.Handler;
import android.os.Looper;

/** Blinks the phone's light once a second. Slow on purpose: fast flashing can be harmful to some people. */
final class Torch implements Runnable {
    private final Handler main = new Handler(Looper.getMainLooper());
    private final CameraManager cm;
    private String id;
    private boolean on;

    Torch(Context c) {
        cm = (CameraManager) c.getSystemService(Context.CAMERA_SERVICE);
    }

    void start() {
        try {
            for (String s : cm.getCameraIdList()) {
                if (Boolean.TRUE.equals(cm.getCameraCharacteristics(s).get(CameraCharacteristics.FLASH_INFO_AVAILABLE))) {
                    id = s;
                    run();
                    return;
                }
            }
        } catch (Exception ignored) { // no light on this phone, or another app is using the camera
        }
    }

    @Override public void run() {
        set(!on);
        main.postDelayed(this, 500);
    }

    void stop() {
        main.removeCallbacks(this);
        if (on) set(false);
    }

    private void set(boolean want) {
        on = want;
        try {
            cm.setTorchMode(id, want);
        } catch (Exception ignored) {
        }
    }
}
