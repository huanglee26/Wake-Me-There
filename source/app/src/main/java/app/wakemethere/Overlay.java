package app.wakemethere;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewConfiguration;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

/** The small game map that floats over other apps during a trip. Drag it anywhere, tap it to open the app. */
final class Overlay {
    private static final int TYPE_APPLICATION_OVERLAY = 2038;
    private static final int W = 176, H = 208;

    private final Context c;
    private final Tiles tiles;
    private final WindowManager wm;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final Runnable closed;
    private Drag root;
    private WebView web;
    private WindowManager.LayoutParams lp;
    private boolean ready, crashed;
    private String last;
    private View bin;
    private WindowManager.LayoutParams binLp;
    private boolean overBin;

    /** closed runs when the person taps the ✕ */
    Overlay(Context c, Runnable closed) {
        this.c = c.getApplicationContext();
        this.closed = closed;
        tiles = new Tiles(this.c);
        wm = (WindowManager) c.getSystemService(Context.WINDOW_SERVICE);
    }

    static boolean allowed(Context c) { return Settings.canDrawOverlays(c); }

    boolean showing() { return root != null && root.getVisibility() == View.VISIBLE; }

    /** Whether any trip bubble is on screen now (the app keeps the web views' timers running for it). */
    static volatile boolean anyShowing;

    void show() {
        if (!allowed(c)) return;
        if (root == null) make();
        if (root == null) return;
        root.setVisibility(View.VISIBLE);
        anyShowing = true;
        web.onResume();
        web.resumeTimers(); // timers are shared by every web view: the app pauses them when it goes to the background
    }

    void hide() {
        if (root == null) return;
        root.setVisibility(View.GONE);
        anyShowing = false;
        web.onPause(); // no drawing while nobody sees it
    }

    /** Which way the phone points, many times a second. */
    void heading(float deg) {
        if (ready && web != null && showing()) web.evaluateJavascript("Mini.heading(" + (Float.isNaN(deg) ? "null" : deg) + ")", null);
    }

    void close() {
        binShow(false);
        anyShowing = false;
        if (root == null) return;
        try {
            wm.removeView(root);
        } catch (RuntimeException ignored) {
        }
        web.destroy();
        root = null;
        web = null;
        ready = false;
    }

    /** Sends the trip's latest state to the page. */
    void state(String json) {
        last = json;
        if (ready && web != null) web.evaluateJavascript("Mini.state(" + json + ")", null);
    }

    private int dp(int v) { return Math.round(v * c.getResources().getDisplayMetrics().density); }

    @SuppressLint({"SetJavaScriptEnabled", "ClickableViewAccessibility"})
    private void make() {
        try {
            web = new WebView(c);
        } catch (RuntimeException e) { // the phone's web view is being updated
            return;
        }
        web.setBackgroundColor(Color.TRANSPARENT);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setTextZoom(100);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.addJavascriptInterface(new Bridge(), "Phone");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return Web.serve(c, tiles, r);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }

            /** The map crashed. Never let that take the trip down: start again as a radar. */
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                Store.prefs(c).edit().putString("miniRadarIn", MainActivity.VERSION).apply();
                final boolean again = !crashed;
                crashed = true;
                main.post(new Runnable() { @Override public void run() {
                    close();
                    if (again) show();
                } });
                return true;
            }
        });
        root = new Drag(c);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        lp = new WindowManager.LayoutParams(dp(W), dp(H), TYPE_APPLICATION_OVERLAY,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL,
                PixelFormat.TRANSLUCENT);
        lp.gravity = Gravity.TOP | Gravity.START;
        lp.x = Store.prefs(c).getInt("miniX", dp(12));
        lp.y = Store.prefs(c).getInt("miniY", dp(140));
        clamp();
        try {
            wm.addView(root, lp);
        } catch (RuntimeException e) { // permission taken away a moment ago
            web.destroy();
            root = null;
            web = null;
            return;
        }
        web.loadUrl(Web.HOME + "mini.html");
    }

    private void clamp() {
        android.util.DisplayMetrics m = c.getResources().getDisplayMetrics();
        lp.x = Math.max(-dp(12), Math.min(m.widthPixels - dp(W) + dp(12), lp.x));
        lp.y = Math.max(0, Math.min(m.heightPixels - dp(H), lp.y));
    }

    /** A round target at the bottom of the screen. Drop the minimap on it to hide it for this trip. */
    private void binShow(boolean want) {
        if (want == (bin != null)) return;
        if (!want) {
            try {
                wm.removeView(bin);
            } catch (RuntimeException ignored) {
            }
            bin = null;
            return;
        }
        android.widget.TextView t = new android.widget.TextView(c);
        t.setText("\u2715");
        t.setTextColor(Color.WHITE);
        t.setTextSize(26);
        t.setGravity(Gravity.CENTER);
        android.graphics.drawable.GradientDrawable g = new android.graphics.drawable.GradientDrawable();
        g.setShape(android.graphics.drawable.GradientDrawable.OVAL);
        g.setColor(0xCC10181C);
        g.setStroke(dp(2), 0x99FFFFFF);
        t.setBackground(g);
        binLp = new WindowManager.LayoutParams(dp(68), dp(68), TYPE_APPLICATION_OVERLAY,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE, PixelFormat.TRANSLUCENT);
        binLp.gravity = Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL;
        binLp.y = dp(56);
        try {
            wm.addView(t, binLp);
            bin = t;
        } catch (RuntimeException ignored) {
        }
    }

    /** Is the middle of the minimap over the target? */
    private boolean nearBin() {
        android.util.DisplayMetrics m = c.getResources().getDisplayMetrics();
        double x = lp.x + dp(W) / 2.0 - m.widthPixels / 2.0, y = lp.y + dp(88) - (m.heightPixels - dp(56 + 34));
        return Math.hypot(x, y) < dp(90);
    }

    private void js(String code) {
        if (ready && web != null) web.evaluateJavascript(code, null);
    }

    /**
     * One finger moves the window, two fingers zoom the map, a plain tap goes through to the page.
     */
    private final class Drag extends FrameLayout {
        private final int slop = ViewConfiguration.get(getContext()).getScaledTouchSlop();
        private float sx, sy, spread;
        private int ox, oy;
        private boolean dragging, pinching;

        private float apart(MotionEvent e) {
            return (float) Math.hypot(e.getX(0) - e.getX(1), e.getY(0) - e.getY(1));
        }

        Drag(Context c) { super(c); }

        @Override
        public boolean onInterceptTouchEvent(MotionEvent e) {
            if (e.getActionMasked() == MotionEvent.ACTION_DOWN) {
                sx = e.getRawX();
                sy = e.getRawY();
                ox = lp.x;
                oy = lp.y;
                dragging = pinching = false;
            } else if (e.getActionMasked() == MotionEvent.ACTION_POINTER_DOWN && e.getPointerCount() == 2) {
                pinching = true;
                dragging = false;
                spread = Math.max(1, apart(e));
            } else if (e.getActionMasked() == MotionEvent.ACTION_MOVE && !pinching
                    && Math.hypot(e.getRawX() - sx, e.getRawY() - sy) > slop) {
                dragging = true;
                binShow(true);
            }
            return dragging || pinching;
        }

        @SuppressLint("ClickableViewAccessibility")
        @Override
        public boolean onTouchEvent(MotionEvent e) {
            int a = e.getActionMasked();
            if (pinching) {
                if (a == MotionEvent.ACTION_MOVE && e.getPointerCount() >= 2) {
                    js("Mini.pinch(" + apart(e) / spread + ",false)");
                } else if (a == MotionEvent.ACTION_POINTER_UP || a == MotionEvent.ACTION_UP || a == MotionEvent.ACTION_CANCEL) {
                    if (e.getPointerCount() >= 2) js("Mini.pinch(" + apart(e) / spread + ",true)");
                    pinching = false;
                }
                return true;
            }
            if (a == MotionEvent.ACTION_MOVE) {
                lp.x = ox + Math.round(e.getRawX() - sx);
                lp.y = oy + Math.round(e.getRawY() - sy);
                clamp();
                try {
                    wm.updateViewLayout(this, lp);
                } catch (RuntimeException ignored) {
                }
                boolean near = nearBin();
                if (bin != null && near != overBin) {
                    overBin = near;
                    bin.animate().scaleX(near ? 1.3f : 1).scaleY(near ? 1.3f : 1).setDuration(120);
                    if (near) performHapticFeedback(android.view.HapticFeedbackConstants.VIRTUAL_KEY);
                }
            } else if (e.getActionMasked() == MotionEvent.ACTION_UP || e.getActionMasked() == MotionEvent.ACTION_CANCEL) {
                boolean drop = dragging && nearBin();
                binShow(false);
                overBin = false;
                dragging = false;
                if (drop) {
                    main.post(closed);
                    return true;
                }
                Store.prefs(c).edit().putInt("miniX", lp.x).putInt("miniY", lp.y).apply();
            }
            return true;
        }
    }

    private final class Bridge {
        @JavascriptInterface public void ready() {
            main.post(new Runnable() { @Override public void run() {
                ready = true;
                if (last != null) state(last);
            } });
        }

        @JavascriptInterface public void open() {
            main.post(new Runnable() { @Override public void run() {
                try {
                    c.startActivity(new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                } catch (RuntimeException ignored) {
                }
            } });
        }

        @JavascriptInterface public void zoom(float z) {
            Store.prefs(c).edit().putFloat("miniZoom", z).apply();
        }
    }
}
