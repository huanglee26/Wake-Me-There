package app.wakemethere;

/**
 * What the phone says out loud. No Android code in here, so it can be tested on any computer.
 * It never says the name of the stop: strangers do not need to know where a sleeping person is going.
 */
final class Lines {
    static final int ARRIVED = 0, PASSED = 1, UNSURE = 2;

    private Lines() {}

    /** Line number n, starting from 0. The first one is for the sleeper, the rest are for everyone else. */
    static String get(int why, boolean filipino, String name, double metres, String own, int n) {
        name = clean(name);
        own = clean(own);
        String[] all = filipino ? filipino(why, name, far(metres, true)) : english(why, name, far(metres, false));
        int count = all.length + (own.isEmpty() ? 0 : 1);
        // the greeting is said once, then the others go round and round
        int i = n < count ? n : 1 + (n - count) % (count - 1);
        if (own.isEmpty()) return all[i];
        return i < 2 ? all[i] : i == 2 ? own : all[i - 1];
    }

    private static String[] english(int why, String name, String far) {
        String who = name.isEmpty() ? "the owner of this phone" : name;
        String hi = name.isEmpty() ? "Good morning! " : "Good morning, " + name + "! ";
        String ask = "Please wake them up. Gently.";
        String hero = "Dear seatmate, this is your moment. One tap on the shoulder, and you are a hero.";
        String drool = "Still sleeping. Impressive. If there is drool, please look away and keep tapping.";
        String hands = "It is me again, the phone. I have tried everything. Please help. I have no hands.";
        if (why == ARRIVED) {
            return new String[]{
                    hi + "Your stop is " + far + "away. Please open your eyes.",
                    "Excuse me, kind passengers. " + cap(who) + " is near the stop, and still asleep. " + ask,
                    hero, drool,
                    "Driver, someone here gets off soon. They are still loading. Please wait.",
                    hands};
        }
        String trouble = why == PASSED ? " may have just missed the stop, and is still asleep. "
                : " may be near the stop, and is still asleep. ";
        return new String[]{hi + "Please wake up and check where you are.",
                "Excuse me, kind passengers. " + cap(who) + trouble + ask, hero, drool, hands};
    }

    private static String[] filipino(int why, String name, String far) {
        String who = name.isEmpty() ? "ang may-ari ng teleponong ito" : "si " + name;
        String hi = name.isEmpty() ? "Gising na po! " : "Gising na, " + name + "! ";
        String hero = "Sa katabi po, ito na ang pagkakataon ninyo. Isang tapik lang sa balikat, bayani na kayo.";
        String drool = "Tulog pa rin. Ang galing. Kung may laway, huwag na lang pong pansinin. Tapik lang nang tapik.";
        String hands = "Ako po ulit ito, ang telepono. Ginawa ko na po ang lahat. Tulungan ninyo ako. Wala po akong kamay.";
        if (why == ARRIVED) {
            return new String[]{
                    hi + (far.isEmpty() ? "Malapit ka nang bumaba." : far + "na lang, bababa ka na."),
                    "Mga kapwa pasahero, pakigising naman po " + who + ". Malapit na po siyang bumaba.",
                    hero, drool,
                    "Manong driver, may bababa po rito. Naglo-load pa lang po siya. Sandali lang po.",
                    hands};
        }
        return new String[]{hi + "Tingnan mo kung nasaan ka na.",
                "Mga kapwa pasahero, pakigising naman po " + who + ". "
                        + (why == PASSED ? "Baka lumampas na po siya sa bababaan niya." : "Baka malapit na po siyang bumaba."),
                hero, drool, hands};
    }

    /** "2 kilometers " or "" when the distance is not known. */
    private static String far(double m, boolean fil) {
        if (Double.isNaN(m)) return fil ? "" : "not far ";
        if (m < 950) return Math.max(50, Math.round(m / 50) * 50) + (fil ? " metro " : " meters ");
        double km = m < 9500 ? Math.round(m / 500) / 2.0 : Math.round(m / 1000);
        String n = km == Math.rint(km) ? String.valueOf((long) km) : String.valueOf(km);
        return n + (fil ? " kilometro " : km == 1 ? " kilometer " : " kilometers ");
    }

    private static String clean(String s) {
        return s == null ? "" : s.replaceAll("\\s+", " ").trim();
    }

    private static String cap(String s) {
        return s.substring(0, 1).toUpperCase(java.util.Locale.ROOT) + s.substring(1);
    }
}
