package app.wakemethere;

import android.content.Context;
import android.media.AudioAttributes;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import java.util.Locale;

/** Speaks with the phone's own voice. Works offline when the voice is installed. */
final class Announcer {
    interface Listener {
        /** The voice is ready. filipino is false when the phone has no Filipino voice and English is used. */
        void onReady(boolean filipino);
        void onNoVoice();
        void onTalking(boolean now);
    }

    private final Handler main = new Handler(Looper.getMainLooper());
    private final Listener to;
    private TextToSpeech tts;
    private int said;

    /** If the voice engine never reports back, do not leave the alarm turned down. */
    private final Runnable stuck = new Runnable() {
        @Override public void run() { talking(false, said); }
    };

    Announcer(Context c, final boolean wantFilipino, final int usage, Listener l) {
        to = l;
        tts = new TextToSpeech(c.getApplicationContext(), new TextToSpeech.OnInitListener() {
            @Override public void onInit(final int status) {
                main.post(new Runnable() { @Override public void run() { ready(status, wantFilipino, usage); } });
            }
        });
    }

    private void ready(int status, boolean wantFilipino, int usage) {
        if (tts == null) return;
        if (status != TextToSpeech.SUCCESS) {
            to.onNoVoice();
            return;
        }
        boolean fil = wantFilipino && (use(new Locale("fil", "PH")) || use(new Locale("tl", "PH")));
        boolean local = !fil && Locale.getDefault().getLanguage().equals("en") && use(Locale.getDefault());
        if (!fil && !local && !use(Locale.US)) {
            to.onNoVoice();
            return;
        }
        tts.setAudioAttributes(new AudioAttributes.Builder().setUsage(usage)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
        tts.setSpeechRate(0.95f);
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { tell(true, id); }
            @Override public void onDone(String id) { tell(false, id); }
            @Override public void onError(String id) { tell(false, id); }
        });
        to.onReady(fil);
    }

    private boolean use(Locale l) {
        try {
            return tts.setLanguage(l) >= TextToSpeech.LANG_AVAILABLE;
        } catch (RuntimeException e) {
            return false;
        }
    }

    private void tell(final boolean now, final String id) {
        main.post(new Runnable() { @Override public void run() { talking(now, Integer.parseInt(id)); } });
    }

    private void talking(boolean now, int id) {
        if (tts == null || id != said) return; // an older sentence that was cut off
        if (!now) {
            main.removeCallbacks(stuck);
            said++; // this sentence is finished, ignore any second report
        }
        to.onTalking(now);
    }

    void say(String s) {
        if (tts == null) return;
        said++;
        main.removeCallbacks(stuck);
        main.postDelayed(stuck, 25_000);
        if (tts.speak(s, TextToSpeech.QUEUE_FLUSH, null, String.valueOf(said)) != TextToSpeech.SUCCESS) {
            main.removeCallbacks(stuck);
            main.postDelayed(stuck, 1000);
        }
    }

    void close() {
        main.removeCallbacksAndMessages(null);
        if (tts == null) return;
        TextToSpeech t = tts;
        tts = null;
        t.stop();
        t.shutdown();
    }
}
