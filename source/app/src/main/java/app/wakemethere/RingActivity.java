package app.wakemethere;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityManager;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.util.Random;

/** The alarm screen, shown on top of the lock screen. */
public class RingActivity extends Activity {
    private static final int AMBER = 0xFFFFB300, BLACK = 0xFF0B0D10, SOFT = 0xFFC9CED6;
    private static final int TAPS = 5;

    private final Handler main = new Handler(Looper.getMainLooper());
    private final Random random = new Random();
    private TextView title, detail, again, stop, hint;
    private FrameLayout road;
    private ImageView bus;
    private boolean game;
    private int taps;

    private final Runnable refresh = new Runnable() {
        @Override public void run() {
            TripService s = TripService.live;
            if (s == null || s.ringing == null) {
                finish();
                return;
            }
            show(s);
            main.postDelayed(this, 500);
        }
    };
    /** The bus does not wait for sleepy fingers. */
    private final Runnable drive = new Runnable() {
        @Override public void run() { move(); }
    };
    private final Runnable forget = new Runnable() {
        @Override public void run() { taps = 0; }
    };

    private void show(TripService s) {
        String[] w = s.words();
        boolean won = s.quietUntil > 0;
        boolean play = game && !won;
        if (won) {
            long left = Math.max(0, (s.quietUntil - SystemClock.elapsedRealtime() + 999) / 1000);
            title.setText("Are you really awake?");
            detail.setText(w[1] + "\n\nChoose, or I ring again in " + left);
        } else if (s.asking) { // by now the reader is probably the person in the next seat
            title.setText("Please wake this person up");
            detail.setText(TripService.R_ARRIVED.equals(s.ringing) || TripService.R_TEST.equals(s.ringing)
                    ? "Their stop is near. Thank you, hero." : "They may have missed their stop. Thank you, hero.");
        } else {
            title.setText(w[0]);
            detail.setText(w[1]);
        }
        road.setVisibility(play ? View.VISIBLE : View.GONE);
        hint.setVisibility(play ? View.VISIBLE : View.GONE);
        int left = TAPS - taps;
        hint.setText(taps == 0 ? "Tap the bus " + TAPS + " times to stop" : left == 1 ? "One more!" : left + " more");
        stop.setVisibility(play ? View.GONE : View.VISIBLE);
        stop.setText(won ? "Yes, I am up" : "Stop");
        again.setVisibility(play || w[2] == null ? View.GONE : View.VISIBLE);
        if (w[2] != null) again.setText(w[2]);
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setShowWhenLocked(true);
        setTurnScreenOn(true);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // the game needs eyes on the screen, so people using a screen reader get plain buttons
        AccessibilityManager am = (AccessibilityManager) getSystemService(ACCESSIBILITY_SERVICE);
        game = Store.on(this, "game") && !am.isTouchExplorationEnabled();

        LinearLayout v = new LinearLayout(this);
        v.setOrientation(LinearLayout.VERTICAL);
        v.setBackgroundColor(BLACK);
        v.setPadding(dp(28), dp(40), dp(28), dp(40));

        title = text(40, AMBER);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        detail = text(21, SOFT);
        detail.setPadding(0, dp(12), 0, 0);
        v.addView(title);
        v.addView(detail);

        // everything between the words and the buttons is road for the bus
        FrameLayout middle = new FrameLayout(this);
        road = new FrameLayout(this);
        bus = new ImageView(this);
        bus.setImageResource(R.drawable.bus);
        bus.setContentDescription("Bus");
        road.addView(bus, new FrameLayout.LayoutParams(dp(120), dp(90)));
        middle.addView(road, new FrameLayout.LayoutParams(-1, -1));
        v.addView(middle, new LinearLayout.LayoutParams(-1, 0, 1));
        bus.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View x) { hit(); }
        });
        road.addOnLayoutChangeListener(new View.OnLayoutChangeListener() {
            @Override public void onLayoutChange(View x, int l, int t, int r, int bo, int ol, int ot, int or, int ob) {
                if (bo - t < dp(100)) game = false; // no room to play: plain buttons instead
                else if (r - l != or - ol || bo - t != ob - ot) move();
            }
        });

        hint = text(24, AMBER);
        hint.setGravity(Gravity.CENTER);
        hint.setTypeface(Typeface.DEFAULT_BOLD);
        v.addView(hint);

        again = button(false);
        again.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View x) { send(TripService.AGAIN); }
        });
        stop = button(true);
        stop.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View x) { send(TripService.STOP); }
        });
        LinearLayout.LayoutParams small = new LinearLayout.LayoutParams(-1, dp(64));
        small.bottomMargin = dp(16);
        v.addView(again, small);
        v.addView(stop, new LinearLayout.LayoutParams(-1, dp(112)));
        setContentView(v);
    }

    private void move() {
        main.removeCallbacks(drive);
        int w = road.getWidth() - dp(120), h = road.getHeight() - dp(90);
        bus.animate().translationX(w > 0 ? random.nextInt(w + 1) : 0)
                .translationY(h > 0 ? random.nextInt(h + 1) : 0).setDuration(250);
        main.postDelayed(drive, 3000);
    }

    private void hit() {
        TripService s = TripService.live;
        if (s == null || s.ringing == null || s.quietUntil > 0) return;
        main.removeCallbacks(forget);
        if (++taps >= TAPS) {
            taps = 0;
            s.won();
        } else {
            s.playing();
            main.postDelayed(forget, 8000); // a nap in the middle of the game starts it over
            move();
        }
        show(s);
    }

    private TextView text(int sp, int color) {
        TextView t = new TextView(this);
        // these words are already huge, so very large font settings must not push the buttons off the screen
        t.setTextSize(TypedValue.COMPLEX_UNIT_DIP, sp * Math.min(1.25f, getResources().getConfiguration().fontScale));
        t.setTextColor(color);
        t.setLayoutParams(new ViewGroup.LayoutParams(-1, -2));
        return t;
    }

    private TextView button(boolean big) {
        TextView t = text(big ? 30 : 20, big ? BLACK : AMBER);
        t.setGravity(Gravity.CENTER);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setClickable(true);
        t.setFocusable(true);
        GradientDrawable g = new GradientDrawable();
        g.setCornerRadius(dp(big ? 28 : 20));
        if (big) g.setColor(AMBER);
        else g.setStroke(dp(2), 0xFF5A4A1C);
        t.setBackground(g);
        return t;
    }

    private void send(String action) {
        TripService s = TripService.live;
        if (s != null && TripService.STOP.equals(action)) s.finishTrip();
        else if (s != null && !s.trackAgain()) {
            // the app had been closed, so tracking has to start afresh
            startForegroundService(new Intent(this, TripService.class).setAction(TripService.START));
        }
        finish();
    }

    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }

    /** With the game on, the volume buttons cannot quietly end the alarm either. */
    @Override public boolean onKeyDown(int k, KeyEvent e) {
        if (game && (k == KeyEvent.KEYCODE_VOLUME_DOWN || k == KeyEvent.KEYCODE_VOLUME_MUTE)) return true;
        return super.onKeyDown(k, e);
    }

    @Override protected void onResume() {
        super.onResume();
        main.post(refresh);
        main.postDelayed(drive, 3000);
    }
    @Override protected void onPause() {
        super.onPause();
        main.removeCallbacksAndMessages(null);
        taps = 0;
    }
    @Override public void onBackPressed() { /* only the buttons end the alarm */ }
}
