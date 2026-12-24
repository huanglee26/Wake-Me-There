package app.wakemethere;

import android.content.Context;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/** v0.48: hidden passives (Traits) on every monster, decided with the owner (notes/tcg-design.md, "Hidden passives").
 *  A monster rolls them when it appears; wild foes use theirs; a sealed card keeps them for life (RPG fights and duels).
 *  Card fields: pas = [ids] (rolled), pseen = [ids] (revealed), pon = [ids] (active in RPG fights, at most 3),
 *  pdu = [ids] (active in duels, at most 2). Cards owned before v0.48 roll theirs once. The ids match the duel's TRAITS. */
final class Passives {
    private Passives() {}
    // id, tier (0 Basic .. 4 Legendary)
    static final String[][] P = {
        {"thick", "0"}, {"claws", "0"}, {"mind", "0"}, {"sturdy", "0"},
        {"pack", "1"}, {"rain", "1"}, {"shell", "1"}, {"berserk", "1"},
        {"wind2", "2"}, {"glow", "2"}, {"hex", "2"}, {"glass", "2"},
        {"adapt", "3"}, {"dread", "3"}, {"rally", "3"},
        {"undying", "4"}, {"guard", "4"},
        // v0.53: Traits for day and night. Sunlit, Friendly and Gift Giver only on the cozy family; Moonlit only on the darker monsters
        {"sunlit", "0", "c"}, {"moonlit", "0", "d"}, {"friendly", "1", "c"}, {"lullaby", "1"}, {"gift", "2", "c"}, {"quick", "3"}};
    /** v0.53: 'c' for the cozy family, 'd' for the darker monsters, 0 for a monster of either (or unknown). */
    static char famOf(JSONObject m) { return m == null ? 0 : m.optBoolean("cozy") ? 'c' : 'd'; }
    static boolean famOk(String[] p, char fam) { return p.length < 3 || fam == 0 || p[2].charAt(0) == fam; }
    // chance (%) of each tier for the first passive, by monster tier 1..5; row 6: legendary roamers and roaming bosses
    static final double[][] ODDS = {
        {85, 13, 1.8, .2, 0}, {78, 18, 3.5, .5, 0}, {68, 24, 6.5, 1.3, .2}, {58, 28, 10, 3.4, .6}, {45, 32, 15, 6.5, 1.5},
        {.5, 1, 63.5, 30, 5}};
    static final int[] EXTRA = {25, 30, 20, 10};
    static final int MAX_RPG = 3, MAX_DUEL = 2;

    static int tierOf(String id) { for (String[] p : P) if (p[0].equals(id)) return Integer.parseInt(p[1]); return -1; }
    static boolean known(String id) { return tierOf(id) >= 0; }

    static int rollTier(double[] row, Random r) {
        double x = r.nextDouble() * 100;
        for (int i = 0; i < 5; i++) { x -= row[i]; if (x < 0) return i; }
        return 0;
    }
    /** A passive of this tier not yet on the card; falls to lower tiers when a tier is used up. */
    static String pick(int tier, List<String> have, Random r) { return pick(tier, have, r, (char) 0); }
    static String pick(int tier, List<String> have, Random r, char fam) {
        for (int t = tier; t >= 0; t--) {
            List<String> pool = new ArrayList<>();
            for (String[] p : P) if (Integer.parseInt(p[1]) == t && !have.contains(p[0]) && famOk(p, fam)) pool.add(p[0]);
            if (!pool.isEmpty()) return pool.get(r.nextInt(pool.size()));
        }
        return null;
    }
    /** Roll a monster's passives. mtier = the monster's tier (1..5); roamer = legendary roamer or roaming boss;
     *  up = shiny or elite (25% chance of one tier step up). Extra slots roll one tier lower (roamers exempt). */
    static JSONArray roll(int mtier, boolean roamer, boolean up, Random r) { return roll(mtier, roamer, up, r, (char) 0); }
    static JSONArray roll(int mtier, boolean roamer, boolean up, Random r, char fam) {
        double[] row = roamer ? ODDS[5] : ODDS[Math.max(1, Math.min(5, mtier)) - 1];
        List<String> have = new ArrayList<>();
        int t = rollTier(row, r);
        if (up && r.nextInt(100) < 25) t = Math.min(4, t + 1);
        String first = pick(t, have, r, fam); if (first != null) have.add(first);
        for (int ch : EXTRA) {
            if (r.nextInt(100) >= ch) break;
            int tt = rollTier(row, r); if (!roamer) tt = Math.max(0, tt - 1);
            if (up && r.nextInt(100) < 25) tt = Math.min(4, tt + 1);
            String k = pick(tt, have, r, fam); if (k != null) have.add(k);
        }
        return new JSONArray(have);
    }
    static boolean roamer(JSONObject f, JSONObject mon) { return f.optBoolean("boss") || f.optBoolean("roam") || (mon != null && !mon.optString("region").isEmpty() && mt(mon, f.optString("id")) >= 4); }
    /** v0.53 fix: a monster's real tier. Older monsters keep theirs in Hero.TIER_LIST, not in a "tier" field (that read as tier 1). */
    static int mt(JSONObject m, String id) { return m == null ? 1 : Math.max(1, Math.min(5, Hero.tierOf(id))); }
    /** Every foe of a new fight rolls its passives. */
    /** v0.53: a foe with Gift Giver leaves a gift when it falls (added to the fight's drops at the start, given on a win). */
    static final String[] GIFTS = {"i_potion", "i_hipotion", "i_ether", "i_seal", "i_twilure", "i_remedy"};
    static String giftDrop(JSONObject f, Random r) {
        JSONArray pas = f.optJSONArray("pas"); if (pas == null) return null;
        for (int i = 0; i < pas.length(); i++) if ("gift".equals(pas.optString(i))) return GIFTS[r.nextInt(GIFTS.length)];
        return null;
    }
    static void forFoes(JSONArray foes, JSONObject mons, Random r) throws JSONException {
        for (int i = 0; i < foes.length(); i++) {
            JSONObject f = foes.getJSONObject(i), m = mons.optJSONObject(f.getString("id"));
            if (f.has("pas")) continue;
            f.put("pas", roll(mt(m, f.getString("id")), roamer(f, m), f.optBoolean("shiny") || f.optInt("elite") > 0, r, famOf(m)));
        }
    }
    /** The best n passives by tier: the default active set. */
    static JSONArray best(JSONArray pas, int n) {
        List<String> l = new ArrayList<>();
        for (int i = 0; i < pas.length(); i++) l.add(pas.optString(i));
        l.sort((a, b) -> tierOf(b) - tierOf(a));
        return new JSONArray(l.subList(0, Math.min(n, l.size())));
    }
    /** Cards owned before v0.48 roll theirs once (seeded by the card, so a retry gives the same). Returns true if any changed. */
    static boolean ensure(JSONObject h, JSONObject mons) throws JSONException {
        JSONArray cards = h.optJSONArray("cards"); if (cards == null) return false;
        boolean ch = false;
        for (int i = 0; i < cards.length(); i++) {
            JSONObject cd = cards.getJSONObject(i);
            if (cd.has("pas")) continue;
            JSONObject m = mons.optJSONObject(cd.optString("id"));
            Random r = new Random(cd.optLong("at") * 31 + cd.optString("id").hashCode() + i);
            cd.put("pas", roll(mt(m, cd.optString("id")), m != null && !m.optString("region").isEmpty() && mt(m, cd.optString("id")) >= 4, cd.optBoolean("s") || cd.optInt("v") > 0, r, famOf(m)));
            ch = true;
        }
        return ch;
    }
    /** The card a sealed foe becomes keeps its passives, and the ones it showed in that fight stay revealed. */
    static void onSeal(JSONObject card, JSONObject foe, JSONArray shown) throws JSONException {
        JSONArray pas = foe.optJSONArray("pas"); if (pas == null) return;
        card.put("pas", pas);
        JSONArray seen = new JSONArray();
        if (shown != null) for (int i = 0; i < shown.length(); i++) { String k = shown.optString(i); if (has(pas, k) && !has(seen, k)) seen.put(k); }
        if (seen.length() > 0) card.put("pseen", seen);
    }
    static boolean has(JSONArray a, String k) { if (a == null) return false; for (int i = 0; i < a.length(); i++) if (k.equals(a.optString(i))) return true; return false; }
    static JSONObject cardAt(JSONObject h, long at) throws JSONException {
        JSONArray cards = h.optJSONArray("cards"); if (cards == null) return null;
        for (int i = 0; i < cards.length(); i++) { JSONObject cd = cards.getJSONObject(i); if (cd.optLong("at") == at) return cd; }
        return null;
    }
    /** Mark passives as revealed: {cardAt: [ids]}. Returns true if any changed (the caller saves). */
    static boolean reveal(JSONObject h, JSONObject rv) throws JSONException {
        if (rv == null) return false;
        boolean ch = false;
        for (java.util.Iterator<String> it = rv.keys(); it.hasNext(); ) {
            String k = it.next(); JSONObject cd; try { cd = cardAt(h, Long.parseLong(k)); } catch (NumberFormatException e) { continue; }
            if (cd == null) continue;
            JSONArray ids = rv.optJSONArray(k), pas = cd.optJSONArray("pas"), seen = cd.optJSONArray("pseen");
            if (ids == null || pas == null) continue;
            if (seen == null) cd.put("pseen", seen = new JSONArray());
            for (int i = 0; i < ids.length(); i++) { String id = ids.optString(i); if (has(pas, id) && !has(seen, id)) { seen.put(id); ch = true; } }
        }
        return ch;
    }
    /** Put the chosen copy first among the cards it shares an id:variant:shiny key with, so cardOf() finds it. */
    static void front(JSONObject h, long at, String key) throws JSONException {
        JSONArray cards = h.optJSONArray("cards"); if (cards == null || at <= 0) return;
        int ci = -1, first = -1;
        for (int i = 0; i < cards.length(); i++) {
            JSONObject cd = cards.getJSONObject(i);
            String k = cd.getString("id") + ":" + cd.optInt("v") + ":" + (cd.optBoolean("s") ? 1 : 0);
            if (!k.equals(key)) continue;
            if (first < 0) first = i;
            if (cd.optLong("at") == at) ci = i;
        }
        if (ci > first && first >= 0) { Object a = cards.get(first); cards.put(first, cards.get(ci)); cards.put(ci, a); }
    }
    /** pasreveal {reveal: {at: [ids]}}: passives that showed themselves in a fight or a duel.
     *  passet {at, rpg: [ids], duel: [ids]}: which passives are active (at most 3 in fights, 2 in duels). */
    static JSONObject act(Context c, JSONObject h, String action, JSONObject a) throws JSONException {
        if (action.equals("pasreveal")) {
            if (reveal(h, a.optJSONObject("reveal"))) Hero.saveHero(c, h);
            return Hero.state(c);
        }
        if (action.equals("passet")) {
            JSONObject cd = cardAt(h, a.optLong("at")); if (cd == null) return new JSONObject().put("error", "No such card");
            JSONArray pas = cd.optJSONArray("pas"); if (pas == null) return new JSONObject().put("error", "This card has no Traits");
            for (String[] w : new String[][]{{"rpg", "pon", String.valueOf(MAX_RPG)}, {"duel", "pdu", String.valueOf(MAX_DUEL)}}) {
                JSONArray in = a.optJSONArray(w[0]); if (in == null) continue;
                JSONArray out = new JSONArray();
                for (int i = 0; i < in.length() && out.length() < Integer.parseInt(w[2]); i++) { String id = in.optString(i); if (has(pas, id) && !has(out, id)) out.put(id); }
                cd.put(w[1], out);
            }
            Hero.saveHero(c, h);
            return Hero.state(c);
        }
        if (action.equals("pasuse")) return use(c, h, a);
        return new JSONObject().put("error", "Unknown action");
    }

    // ---------- v0.48: Appraisal Scroll, Rune of Change, Rune of Destiny, evolution, Mimic drops, the rune merchant ----------
    static final int RUNE_USES = 3;
    /** Reroll a card's passives. Destiny: at least 3 passives, or at least one Legendary (whichever the dice give first). */
    static JSONArray reroll(JSONObject cd, JSONObject mons, boolean destiny, Random r) throws JSONException {
        JSONObject m = mons.optJSONObject(cd.optString("id"));
        int mt = mt(m, cd.optString("id"));
        boolean roam = m != null && !m.optString("region").isEmpty() && mt >= 4, up = cd.optBoolean("s") || cd.optInt("v") > 0;
        for (int tries = 0; tries < 100000; tries++) {
            JSONArray p = roll(mt, roam, up, r, famOf(m));
            if (!destiny) return p;
            boolean leg = false; for (int i = 0; i < p.length(); i++) if (tierOf(p.optString(i)) == 4) leg = true;
            if (p.length() >= 3 || leg) return p;
        }
        JSONArray p = roll(mt, roam, up, r, famOf(m)); p.put("undying"); return p;
    }
    /** Evolving: 5% chance that one passive rises a tier. Returns the new passive's id, or null. */
    static String evolveUp(JSONObject cd, Random r) throws JSONException {
        JSONArray pas = cd.optJSONArray("pas"); if (pas == null || pas.length() == 0 || r.nextInt(100) >= 5) return null;
        List<Integer> can = new ArrayList<>(); for (int i = 0; i < pas.length(); i++) if (tierOf(pas.optString(i)) < 4) can.add(i);
        if (can.isEmpty()) return null;
        int i = can.get(r.nextInt(can.size())); String old = pas.optString(i);
        List<String> have = new ArrayList<>(); for (int k = 0; k < pas.length(); k++) have.add(pas.optString(k));
        int t = tierOf(old) + 1; List<String> pool = new ArrayList<>();
        char fam = 0; try { fam = famOf(Hero.catalog().getJSONObject("monsters").optJSONObject(cd.optString("id"))); } catch (Exception e) { } // v0.53
        for (String[] q : P) if (Integer.parseInt(q[1]) == t && !have.contains(q[0]) && famOk(q, fam)) pool.add(q[0]);
        if (pool.isEmpty()) return null;
        String nu = pool.get(r.nextInt(pool.size())); pas.put(i, nu);
        for (String f : new String[]{"pon", "pdu"}) { JSONArray a = cd.optJSONArray(f); if (a != null) for (int k = 0; k < a.length(); k++) if (old.equals(a.optString(k))) a.put(k, nu); }
        JSONArray seen = cd.optJSONArray("pseen"); if (seen != null) for (int k = 0; k < seen.length(); k++) if (old.equals(seen.optString(k))) seen.put(k, nu);
        return nu;
    }
    /** Mimics drop Runes of Change: Gilded Mimic always, other Mimics by tier (5: 50%, 4: 25%, 3: 12%, 2: 6%, 1: 3%).
     *  One rune in a thousand is a Rune of Destiny. */
    static String mimicDrop(JSONObject f, JSONObject mons, Random r) {
        String id = f.optString("id"); if (!id.contains("mimic")) return null;
        JSONObject m = mons.optJSONObject(id);
        int tier = mt(m, id);
        double ch = id.equals("goldmimic") || "loot".equals(f.optString("special")) ? 1 : new double[]{0, .03, .06, .12, .25, .5}[Math.max(1, Math.min(5, tier))];
        if (r.nextDouble() >= ch) return null;
        return r.nextInt(1000) == 0 ? "i_runed" : "i_rune";
    }
    /** The rune merchant: the Traveling Merchant carries Runes of Change one day in every 14 (the same day for everyone). */
    static long epochDay() { long now = System.currentTimeMillis(); return (now + java.util.TimeZone.getDefault().getOffset(now)) / 86_400_000L; }
    static boolean runeDay() { long d = epochDay(), w = d / 14; return d % 14 == Math.floorMod(("runes" + w).hashCode(), 14); }
    /** Stock is per player: usually 1, sometimes 2, rarely 3; once sold out, gone until the next visit. */
    static int runeLeft(JSONObject h) throws JSONException {
        long w = epochDay() / 14; JSONObject rs = h.optJSONObject("runeShop");
        if (rs != null && rs.optLong("w", -1) == w) return rs.optInt("left");
        int x = Math.floorMod(("stock" + w + h.optString("name") + h.optLong("born")).hashCode(), 100);
        return x < 70 ? 1 : x < 95 ? 2 : 3;
    }
    static void runeBought(JSONObject h) throws JSONException { int left = runeLeft(h); h.put("runeShop", new JSONObject().put("w", epochDay() / 14).put("left", Math.max(0, left - 1))); }
    static boolean noTrade(String id) { return id.equals("i_rune") || id.equals("i_runed"); }
    /** pasuse {at, item}: an Appraisal Scroll reveals all of a card's passives; a Rune rerolls them. */
    static JSONObject use(Context c, JSONObject h, JSONObject a) throws JSONException {
        JSONObject cd = cardAt(h, a.optLong("at")); if (cd == null) return new JSONObject().put("error", "No such card");
        String item = a.optString("item"); JSONObject items = h.getJSONObject("items");
        if (!item.matches("i_appraise|i_rune|i_runed")) return new JSONObject().put("error", "That cannot be used on a card");
        if (items.optInt(item) <= 0) return new JSONObject().put("error", "None left");
        JSONArray pas = cd.optJSONArray("pas"); if (pas == null) return new JSONObject().put("error", "This card has no Traits");
        JSONObject out = new JSONObject();
        if (item.equals("i_appraise")) {
            JSONArray seen = cd.optJSONArray("pseen"); if (seen == null) cd.put("pseen", seen = new JSONArray());
            int n = 0; for (int i = 0; i < pas.length(); i++) if (!has(seen, pas.optString(i))) { seen.put(pas.optString(i)); n++; }
            if (n == 0) return new JSONObject().put("error", "All Traits are already revealed");
        } else {
            boolean destiny = item.equals("i_runed");
            if (!destiny && cd.optInt("runes") >= RUNE_USES) return new JSONObject().put("error", "All " + RUNE_USES + " Runes of Change used");
            JSONArray nu = reroll(cd, Hero.catalog().getJSONObject("monsters"), destiny, new java.security.SecureRandom());
            cd.put("pas", nu); cd.remove("pseen"); cd.remove("pon"); cd.remove("pdu");
            if (!destiny) cd.put("runes", cd.optInt("runes") + 1);
            out.put("old", pas);
        }
        items.put(item, items.optInt(item) - 1);
        Hero.saveHero(c, h);
        return Hero.state(c).put("pasUsed", out.put("item", item).put("at", cd.optLong("at")));
    }
}
