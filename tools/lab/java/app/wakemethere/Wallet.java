package app.wakemethere;

import android.content.Context;

/** Lab stand-in for the coin wallet (no shop, no history). /api/coins sets the balance. */
final class Wallet {
    private Wallet() {}
    static int coins = 3663;
    static int coins(Context c) { return coins; }
    static synchronized void add(Context c, int n, String why) { coins += n; }
    static int trips(Context c) { return 14; }
    static int kmTotal(Context c) { return 212; }
    static synchronized boolean spend(Context c, int n, String why) { if (n > coins) return false; coins -= n; return true; }
    static synchronized void refund(Context c, int n) { coins += n; }
}
