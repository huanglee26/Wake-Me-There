package app.wakemethere;

import android.content.Context;
import android.location.Location;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Random;

/** v0.47: support cards you own. Drops after battles (very rare), the Card Parlour (3 cards a day and booster packs),
 *  Card Dust from spare copies. Owned cards stack: h.sup = {id: copies}. Rates agreed with the owner on 23 Dec 2026. */
final class SupCards {
    private SupCards() {}
    static final String DATA = "{\"regions\":[\"Western Europe\",\"Mediterranean\",\"Africa\",\"Northern and Eastern Europe\",\"East Asia\",\"South Asia\",\"The Americas\",\"Southeast Asia\",\"Oceania and the Pacific\",\"Middle East and Central Asia\"],\"cards\":{\"druid_s_oak_staff\":[0,0],\"hoplite_s_xiphos\":[0,1],\"ogun_s_iron\":[0,2],\"robin_s_longbow\":[0,0],\"viking_round_shield\":[0,3],\"baba_yaga_s_mortar\":[0,3],\"bakeneko\":[0,4],\"brownie\":[0,0],\"hound_of_annwn\":[0,0],\"yaksha_guardian\":[0,5],\"anansi_s_web\":[0,2],\"curupira_s_tracks\":[0,6],\"manananggal_s_flight\":[0,7],\"patupaiarehe_mist\":[0,8],\"thorns_of_briar_rose\":[0,0],\"will_o_the_wisp_lure\":[0,0],\"agni_s_ember\":[0,5],\"breath_of_yuki_onna\":[0,4],\"coyote_s_taunt\":[0,6],\"humbaba_s_roar\":[0,9],\"rain_of_tlaloc\":[0,6],\"spark_of_perun\":[0,3],\"albularyo_s_salve\":[0,7],\"gold_of_el_dorado\":[0,6],\"kava_bowl\":[0,8],\"menehune_s_craft\":[0,8],\"mugwort_bundle\":[0,4],\"rapunzel_s_braid\":[0,0],\"soma_draught\":[0,5],\"tortoise_s_shell\":[0,2],\"amaterasu_leaves_the_cave\":[0,4],\"baobab_of_life\":[0,2],\"bunyip_s_swamp\":[0,8],\"sedna_s_depths\":[0,6],\"winds_of_aeolus\":[0,1],\"hamsa_hand\":[0,9],\"hei_tiki_pendant\":[0,8],\"sack_of_daikoku\":[0,4],\"rama_setu\":[0,5],\"romulus_and_remus\":[0,1],\"axe_of_gilgamesh\":[1,9],\"skadi_s_spear\":[1,3],\"staff_of_shango\":[1,2],\"xiuhcoatl_blade\":[1,6],\"naga_of_the_mekong\":[1,7],\"rakhsh_steed_of_rostam\":[1,9],\"taniwha_guardian\":[1,8],\"tikbalang_runner\":[1,7],\"wild_hunt_rider\":[1,0],\"kumbhakarna_s_slumber\":[1,5],\"lakshmana_rekha\":[1,5],\"perseus_s_mirror_shield\":[1,1],\"achilles_heel\":[1,1],\"eshu_s_crossroads\":[1,2],\"firebird_feather\":[1,3],\"raven_steals_the_light\":[1,6],\"sandals_of_hermes\":[1,1],\"flying_carpet\":[1,9],\"foxfire_veil\":[1,4],\"haoma_elixir\":[1,9],\"monsoon_of_indra\":[1,5],\"mana_stone\":[1,8],\"pele_s_tear\":[1,8],\"sinbad_s_compass\":[1,9],\"yin_and_yang\":[1,4],\"gada_of_hanuman\":[2,5],\"gae_bolg\":[2,0],\"kris_of_mpu_gandring\":[2,7],\"kapre_s_smoke\":[2,7],\"knight_of_the_round_table\":[2,0],\"mokele_mbembe\":[2,2],\"thunderbird\":[2,6],\"gleipnir_s_thread\":[2,3],\"mirror_of_mami_wata\":[2,2],\"curse_of_the_evil_eye\":[2,1],\"kantele_of_vainamoinen\":[2,3],\"moly_herb\":[2,1],\"feather_of_the_simurgh\":[2,9],\"milk_of_kamadhenu\":[2,5],\"night_of_the_aswang\":[2,7],\"eye_of_the_oracle\":[2,1],\"hero_twins_of_xibalba\":[2,6],\"bow_of_sundiata\":[3,2],\"fang_of_the_strigoi\":[3,3],\"cry_of_the_bennu\":[3,2],\"garuda_s_descent\":[3,7],\"seal_of_solomon\":[3,9],\"sudarshana_chakra\":[3,5],\"wave_of_namaka\":[3,8],\"wrath_of_susanoo\":[3,4],\"forge_of_hephaestus\":[3,1],\"sky_of_quetzalcoatl\":[3,6],\"spindle_of_the_norns\":[3,3],\"wu_xing_convergence\":[3,4],\"ruyi_jingu_bang\":[4,4],\"diwata_s_blessing\":[4,7],\"fury_of_bakunawa\":[4,7],\"fires_of_ragnarok\":[4,3],\"maui_s_fishhook\":[4,8],\"lamp_of_the_djinn\":[4,9],\"iktomi_s_mischief\":[0,6],\"oracle_bones_of_shang\":[0,4],\"duwende_s_trick\":[1,7],\"sampo\":[1,3],\"call_of_the_pied_piper\":[1,0],\"sungura_s_trade\":[1,2],\"kupe_s_star_path\":[2,8],\"pandora_s_jar\":[2,1],\"churning_of_the_ocean\":[3,5],\"tablet_of_destinies\":[3,9],\"loom_of_the_norns\":[4,3]}}";
    static final String[] RAR = {"Common", "Uncommon", "Rare", "Epic", "Legendary"};
    static final int[] DUST_GET = {5, 15, 40, 100, 300}, DUST_MAKE = {30, 90, 240, 600, 1800}, PRICE = {300, 900, 2500, 7000, 0};
    static final int PACK_PRICE = 1500, PITY = 150;
    static final double[] TIER_CH = {0, .005, .008, .012, .018, .025};
    // rarity odds (Common..Legendary) by the strength of the monster that dropped the card
    static final double[][] ODDS = {{70, 22, 6.5, 1.3, .2}, {60, 27, 10, 2.5, .5}, {52, 29, 14, 4, 1}, {50, 28, 16, 5, 1}}; // v0.60: about half Common everywhere; bosses no longer guarantee Rare or better (owner, 24 Dec)
    static final double[] PACK_ODDS = {62, 28, 8, 1.7, .3};
    private static JSONObject cat;
    static synchronized JSONObject cat() { if (cat == null) try { cat = new JSONObject(DATA); } catch (JSONException e) { throw new RuntimeException(e); } return cat; }
    static int rarOf(String id) { JSONArray a = cat().optJSONObject("cards").optJSONArray(id); return a == null ? -1 : a.optInt(0); }
    static String regionName(int i) { return cat().optJSONArray("regions").optString(i); }

    /** The lore region a place belongs to (rough boxes, checked in this order). */
    static String regionAt(double la, double lo) {
        if (lo < -30) return "The Americas";
        if ((la < -10 && lo > 110) || lo > 150) return "Oceania and the Pacific";
        if (la >= -11 && la < 24 && lo >= 92 && lo <= 142) return "Southeast Asia";
        if (la >= 18 && la <= 56 && lo > 92 && lo <= 150) return "East Asia";
        if (la >= 5 && la <= 37 && lo >= 67 && lo <= 92) return "South Asia";
        if (la >= 12 && la <= 56 && lo > 36 && lo <= 92) return "Middle East and Central Asia";
        if (la < 20 && lo >= -20 && lo <= 52) return "Africa";
        if (la >= 20 && la <= 46 && lo >= -18 && lo <= 36) return "Mediterranean";
        if (la > 63 || (la > 55 && lo > 4)) return "Northern and Eastern Europe"; // Scandinavia, Iceland
        if (la > 46 && la <= 60 && lo >= -11 && lo <= 15) return "Western Europe";
        return "Northern and Eastern Europe";
    }
    static String hereRegion(Context c) { Location l = TripService.lastKnown(c); return l == null ? "" : regionAt(l.getLatitude(), l.getLongitude()); }

    static int roll(double[] odds, Random r) { double t = 0; for (double o : odds) t += o; double x = r.nextDouble() * t; for (int i = 0; i < odds.length; i++) { x -= odds[i]; if (x < 0) return i; } return odds.length - 1; }

    /** A random card of this rarity; with a region given, 60% of the time it comes from that region. */
    static String pick(int rar, String region, Random r) {
        List<String> all = new ArrayList<String>(), local = new ArrayList<String>();
        JSONObject cs = cat().optJSONObject("cards");
        for (Iterator<String> i = cs.keys(); i.hasNext(); ) {
            String id = i.next(); JSONArray a = cs.optJSONArray(id);
            if (a.optInt(0) != rar) continue; all.add(id);
            if (region.equals(regionName(a.optInt(1)))) local.add(id);
        }
        if (all.isEmpty()) return null;
        List<String> from = !local.isEmpty() && r.nextDouble() < .6 ? local : all;
        return from.get(r.nextInt(from.size()));
    }
    static JSONObject owned(JSONObject h) throws JSONException { JSONObject s = h.optJSONObject("sup"); if (s == null) h.put("sup", s = new JSONObject()); return s; }
    static void give(JSONObject h, String id) throws JSONException {
        JSONObject s = owned(h); s.put(id, s.optInt(id) + 1);
        JSONArray nw = h.optJSONArray("supNew"); if (nw == null) h.put("supNew", nw = new JSONArray());
        nw.put(id); while (nw.length() > 12) nw.remove(0);
    }

    /** After a won battle: each foe that did not flee may drop a card (at most one a battle), with a safety net after 150 dry battles. */
    static String battleDrop(Context c, JSONObject h, JSONObject fight, boolean[] gone) throws JSONException {
        Random r = new SecureRandom();
        JSONArray fs = fight.getJSONArray("foes"); JSONObject mons = Hero.catalog().getJSONObject("monsters");
        boolean bossFight = fight.optString("how").equals("boss");
        // v0.60: the overworld is for monster cards, dungeons for support cards. Outside dungeons cards drop a quarter as often and lean Common.
        boolean dun = fight.optString("how").equals("dungeon"); double where = dun ? 1.5 : .25;
        int best = -1, bestBand = 0; String got = null;
        for (int i = 0; i < fs.length(); i++) {
            if (gone != null && i < gone.length && gone[i]) continue;
            JSONObject f = fs.getJSONObject(i), m = mons.optJSONObject(f.optString("id"));
            int tier = Math.max(1, Math.min(5, m == null ? 1 : m.optInt("tier", 1)));
            boolean boss = f.optBoolean("boss") || f.optBoolean("dboss") || bossFight;
            boolean roamer = m != null && (!m.optString("region").isEmpty() || Hero.TIER5.contains(f.optString("id")));
            double ch;
            if (roamer) ch = .5; else if (boss) ch = .15;
            else {
                ch = TIER_CH[tier];
                int v = f.optInt("v"), el = f.optInt("elite");
                if (v == 1) ch *= 1.5; else if (v >= 2) ch *= 2;
                if (el == 1) ch *= 2; else if (el >= 2) ch *= 3;
                if (f.optBoolean("shiny")) ch *= 3;
            }
            ch *= where;
            int band = roamer || boss ? 3 : tier >= 4 ? 2 : tier == 3 ? 1 : 0;
            if (!dun) band = Math.min(band, 1);
            if (band > bestBand || best < 0) { best = i; bestBand = band; }
            if (got == null && r.nextDouble() < ch) got = pick(roll(ODDS[band], r), hereRegion(c), r);
        }
        if (got == null && best >= 0 && h.optInt("supPity") + 1 >= PITY) got = pick(roll(ODDS[bestBand], r), hereRegion(c), r);
        if (got == null) { h.put("supPity", h.optInt("supPity") + 1); return null; }
        h.put("supPity", 0); give(h, got); return got;
    }
    /** Auto-battles: 0.1% a fight, Common or Uncommon only. */
    static List<String> idleDrops(JSONObject h, int fights, Context c) throws JSONException {
        Random r = new SecureRandom(); List<String> out = new ArrayList<String>();
        for (int i = 0; i < fights && out.size() < 3; i++) if (r.nextDouble() < .001) { String id = pick(r.nextDouble() < .76 ? 0 : 1, hereRegion(c), r); if (id != null) { give(h, id); out.add(id); } }
        return out;
    }
    /** Today's 3 cards at the Card Parlour (never Legendary), the same all day for this hero. */
    static JSONArray stock(JSONObject h) {
        Random r = new Random((Hero.day() + "|" + h.optString("name") + "|" + h.optLong("born")).hashCode());
        JSONArray out = new JSONArray(); List<String> seen = new ArrayList<String>();
        double[] odds = {50, 32, 14, 4, 0};
        for (int g = 0; out.length() < 3 && g < 40; g++) { String id = pick(roll(odds, r), "", r); if (id != null && !seen.contains(id)) { seen.add(id); out.put(id); } }
        return out;
    }
    static JSONObject err(String m) throws JSONException { return new JSONObject().put("error", m); }

    // ---------- v0.48: card duels (phase 1) against AI duelists; the decks match duel.js DUEL_OPPS ----------
    static final String[][] OPPS = {
        {"marisol", "8", "", "jelly,nessie,yukionna,hawk,frostjelly,icewolf,naga,barracuda,nurikabe,reefserpent", "albularyo_s_salve,rain_of_tlaloc,spark_of_perun,kava_bowl,skadi_s_spear,anansi_s_web,monsoon_of_indra,hamsa_hand,oracle_bones_of_shang,call_of_the_pied_piper"},
        {"kael", "10", "", "kitsune,ghost,tiyanak,imp,lantern,garuda,vampbat,wraith,candlewraith,wyvern", "soma_draught,agni_s_ember,firebird_feather,curse_of_the_evil_eye,sandals_of_hermes,gae_bolg,fang_of_the_strigoi,will_o_the_wisp_lure,perseus_s_mirror_shield,hei_tiki_pendant"},
        {"bram", "15", "marisol,kael", "golem,treant,mossling,boar,wolf,kapre,tikbalang,leshy,thornhog,beetle", "hoplite_s_xiphos,forge_of_hephaestus,albularyo_s_salve,kava_bowl,hamsa_hand,anansi_s_web,perseus_s_mirror_shield,sampo,oracle_bones_of_shang,call_of_the_pied_piper"},
        {"selene", "22", "bram", "stormhawk,impundulu,banshee,strigoi,nue,tengu,kamaitachi,jorogumo,gumiho,manticore", "spark_of_perun,gae_bolg,fang_of_the_strigoi,curse_of_the_evil_eye,monsoon_of_indra,will_o_the_wisp_lure,pandora_s_jar,tablet_of_destinies,loom_of_the_norns,hei_tiki_pendant"}};
    static String[] opp(String id) { for (String[] o : OPPS) if (o[0].equals(id)) return o; return null; }
    // ---------- v0.49: wandering duelists on the map: 2 a day near where you first look, decks from the local monsters and lore cards ----------
    static final String[] WNAMES = {"Ada the Wanderer", "Tomas Cardcarrier", "Lila of the Road", "Oren the Dealer", "Mira Two-Decks", "Bastian Quickhand",
        "Yara the Collector", "Ikaika the Traveller", "Nadia Stormdeck", "Pip the Hustler", "Soren Greycloak", "Amara Sunshuffle"};
    static final String[] MATS = {"westeurope", "mediterranean", "africa", "northeurope", "eastasia", "southasia", "americas", "seasia", "oceania", "mideast"};
    static final String[] BACKS = {"oceanwave", "burgundy", "clover", "tarot"};
    /** Your strength for matching: the average level of your 10 best monster cards. */
    static int cardLv(JSONObject h) {
        JSONArray cs = h.optJSONArray("cards"); if (cs == null || cs.length() == 0) return 5;
        List<Integer> l = new ArrayList<Integer>(); for (int i = 0; i < cs.length(); i++) l.add(cs.optJSONObject(i).optInt("lv", 1));
        java.util.Collections.sort(l, java.util.Collections.reverseOrder());
        int n = Math.min(10, l.size()), t = 0; for (int i = 0; i < n; i++) t += l.get(i);
        return Math.max(3, Math.min(60, Math.round(t / (float) n)));
    }
    // v0.51: wandering duelists live on the world grid (Scatter): about 4 in 10 squares of 900 m hold one each day, the same for everyone
    static final double WD_CELL = 900, WD_CHANCE = 0.4, WD_SEE = 1800;
    static final double BD_CELL = 2000, BD_SEE = 3000;
    static JSONObject mapDone(JSONObject h) throws JSONException {
        JSONObject md = h.optJSONObject("mapDuel");
        if (md == null || !Hero.day().equals(md.optString("day")) || !md.has("done")) h.put("mapDuel", md = new JSONObject().put("day", Hero.day()).put("done", new JSONArray()));
        return md;
    }
    static boolean wDone(JSONObject h, String id) throws JSONException { JSONArray d = mapDone(h).getJSONArray("done"); for (int i = 0; i < d.length(); i++) if (id.equals(d.optString(i))) return true; return false; }
    /** One wanderer from its grid square: name, level, deck and spot all follow from the square and the day. */
    static JSONObject wanderer(JSONObject h, Scatter.Spot p) throws JSONException {
        Random r = new Random(p.seed);
        String lore = regionAt(p.lat, p.lon); int ri = 0; JSONArray rs = cat().optJSONArray("regions"); for (int i = 0; i < rs.length(); i++) if (rs.optString(i).equals(lore)) ri = i;
        String rg = Hero.region(p.lat, p.lon);
        List<String> mons = new ArrayList<String>(); for (String area : new String[]{"wild", "town", "spirit"}) mons.addAll(Hero.pool(area, rg));
        List<String> pool = new ArrayList<String>(mons); java.util.Collections.shuffle(pool, r);
        JSONArray mon = new JSONArray(); for (int i = 0; i < 10 && i < pool.size(); i++) mon.put(pool.get(i));
        JSONArray sup = new JSONArray(); int guard = 0;
        while (sup.length() < 10 && guard++ < 200) { int rar = roll(new double[]{55, 30, 15}, r); String g = pick(rar, lore, r); if (g != null) { boolean dup = false; for (int i = 0; i < sup.length(); i++) dup |= sup.optString(i).equals(g); if (!dup) sup.put(g); } }
        String id = "w:" + Hero.day() + ":" + p.cx + ":" + p.cy;
        return new JSONObject().put("id", id).put("name", WNAMES[r.nextInt(WNAMES.length)]).put("title", "Wandering duelist").put("lv", Math.max(3, cardLv(h) - 1 + r.nextInt(3) * 3))
            .put("mat", MATS[ri % MATS.length]).put("back", BACKS[r.nextInt(BACKS.length)]).put("region", lore).put("mon", mon).put("sup", sup)
            .put("lat", p.lat).put("lon", p.lon).put("done", wDone(h, id));
    }
    static JSONArray mapDuelists(JSONObject h, double la, double lo) throws JSONException {
        JSONArray list = new JSONArray();
        for (Scatter.Spot p : Scatter.near("wanderer", Hero.day(), la, lo, WD_CELL, WD_CHANCE, WD_SEE)) list.put(wanderer(h, p));
        return list;
    }
    /** v0.51: the four boss duelists hold squares of 2 km in a 2x2 pattern (shifted each week), so every 4 km of the world has all four.
     *  Every home within sight is shown; each home is a fixed spot, so nothing jumps as you walk. */
    static int bossIn(long cx, long cy) { int wk = (int) (Double.parseDouble(Scatter.week()) % 4); return (int) ((Math.floorMod(cx, 2) + 2 * Math.floorMod(cy, 2) + wk) % 4); }
    static JSONArray mapBosses(double la, double lo) throws JSONException {
        JSONArray out = new JSONArray();
        for (Scatter.Spot p : Scatter.near("bossduel", Scatter.week(), la, lo, BD_CELL, 1, BD_SEE)) {
            int k = bossIn(p.cx, p.cy); if (k >= OPPS.length) continue;
            out.put(new JSONObject().put("id", OPPS[k][0]).put("key", p.cx + ":" + p.cy).put("lat", p.lat).put("lon", p.lon));
        }
        return out;
    }
    /** A duelist by id: one of the town's four, or today's wandering duelist (as {id, lv, needs, mon, sup}). */
    static String[] oppAny(JSONObject h, String id) throws JSONException {
        String[] o = opp(id); if (o != null) return o;
        if (!id.startsWith("w:")) return null;
        String[] q = id.split(":"); if (q.length != 4 || !q[1].equals(Hero.day()) || wDone(h, id)) return null;
        Scatter.Spot p; try { p = Scatter.at("wanderer", Hero.day(), Long.parseLong(q[2]), Long.parseLong(q[3]), WD_CELL, WD_CHANCE); } catch (NumberFormatException e) { return null; }
        if (p == null) return null;
        JSONObject w = wanderer(h, p);
        return new String[]{id, String.valueOf(w.optInt("lv")), "", join(w.getJSONArray("mon")), join(w.getJSONArray("sup"))};
    }
    static final java.util.Map<String, Integer> TREE_MAX = new java.util.HashMap<String, Integer>();
    static { TREE_MAX.put("hp", 3); TREE_MAX.put("hand", 1); TREE_MAX.put("hex", 2); TREE_MAX.put("place", 1); TREE_MAX.put("pts", 5); }
    static int treePoints(JSONObject h) { return duelLv(h.optInt("tcgxp")) - 1 + (beaten(h, "selene") ? 1 : 0); }
    static int treeSpent(JSONObject t) { int n = 0; for (String k : TREE_MAX.keySet()) n += t.optInt(k); return n; }
    static String join(JSONArray a) { StringBuilder b = new StringBuilder(); for (int i = 0; i < a.length(); i++) { if (i > 0) b.append(','); b.append(a.optString(i)); } return b.toString(); }
    static boolean beaten(JSONObject h, String id) { JSONArray b = h.optJSONArray("duelBeaten"); if (b != null) for (int i = 0; i < b.length(); i++) if (id.equals(b.optString(i))) return true; return false; }
    static int duelLv(int xp) { return (int) Math.floor(Math.sqrt(xp / 50.0)) + 1; }
    static JSONObject duelEnd(Context c, JSONObject h, JSONObject a) throws JSONException {
        if ("pvp".equals(a.optString("opp"))) { // v0.49: a card duel with a friend: duel XP and a few Lumens, rewarded 5 times a day
            boolean won = a.optBoolean("won"); int xp = won ? 40 : 15, coins = won ? 60 : 15, lv0 = duelLv(h.optInt("tcgxp"));
            JSONObject day = h.optJSONObject("duelDay"); if (day == null || !Hero.day().equals(day.optString("day"))) h.put("duelDay", day = new JSONObject().put("day", Hero.day()));
            if (day.optInt("pvp") >= 5) { xp = 5; coins = 0; } else day.put("pvp", day.optInt("pvp") + 1);
            h.put("tcgxp", h.optInt("tcgxp") + xp).put("duels", h.optInt("duels") + 1).put("pvpDuels", h.optInt("pvpDuels") + 1);
            if (won) h.put("pvpWins", h.optInt("pvpWins") + 1);
            if (coins > 0) Wallet.add(c, coins, won ? "Card duel won" : "Card duel");
            Hero.saveHero(c, h);
            return Hero.state(c).put("duel", new JSONObject().put("xp", xp).put("coins", coins).put("lvUp", duelLv(h.optInt("tcgxp")) > lv0));
        }
        String[] o = oppAny(h, a.optString("opp")); if (o == null) return err("That duelist has moved on");
        boolean full = "full".equals(a.optString("mode")), wander = o[0].startsWith("w:");
        for (String need : o[2].isEmpty() ? new String[0] : o[2].split(",")) if (!beaten(h, need)) return err("Beat the earlier duelists first");
        boolean won = a.optBoolean("won"); int kos = Math.max(0, Math.min(10, a.optInt("kos")));
        int xp = won ? 30 + 2 * Integer.parseInt(o[1]) / 2 : 8 + kos * 2, coins = won ? 30 + Integer.parseInt(o[1]) * 3 : 10;
        if (full) { xp = xp * 8 / 5; coins = coins * 8 / 5; } // v0.49: Full mode (40 cards, 10 KOs) pays more
        if (wander && won) mapDone(h).getJSONArray("done").put(o[0]); // a beaten wanderer moves on
        int lv0 = duelLv(h.optInt("tcgxp"));
        h.put("tcgxp", h.optInt("tcgxp") + xp).put("duels", h.optInt("duels") + 1);
        Wallet.add(c, coins, won ? "Duel won" : "Duel");
        h.remove("duelOffer");
        if (won) {
            h.put("duelWins", h.optInt("duelWins") + 1);
            if (!wander && !beaten(h, o[0])) { JSONArray b = h.optJSONArray("duelBeaten"); if (b == null) h.put("duelBeaten", b = new JSONArray()); b.put(o[0]); }
            JSONObject day = h.optJSONObject("duelDay"); if (day == null || !Hero.day().equals(day.optString("day"))) h.put("duelDay", day = new JSONObject().put("day", Hero.day()));
            if (day.optInt(o[0]) < 3) {
                day.put(o[0], day.optInt(o[0]) + 1);
                List<JSONObject> pool = new ArrayList<JSONObject>();
                for (String m : o[3].split(",")) pool.add(new JSONObject().put("k", "mon").put("id", m).put("lv", Integer.parseInt(o[1])));
                for (String sp : o[4].split(",")) pool.add(new JSONObject().put("k", "sup").put("id", sp));
                java.util.Collections.shuffle(pool, new SecureRandom());
                JSONArray items = new JSONArray(); for (int i = 0; i < 3 && i < pool.size(); i++) items.put(pool.get(i));
                h.put("duelOffer", new JSONObject().put("opp", o[0]).put("items", items));
            }
        }
        Hero.saveHero(c, h);
        return Hero.state(c).put("duel", new JSONObject().put("xp", xp).put("coins", coins).put("lvUp", duelLv(h.optInt("tcgxp")) > lv0));
    }
    static JSONObject duelPick(Context c, JSONObject h, JSONObject a) throws JSONException {
        JSONObject of = h.optJSONObject("duelOffer"); if (of == null) return err("No card to pick");
        JSONObject it = of.getJSONArray("items").optJSONObject(a.optInt("i", -1)); if (it == null) return err("Pick one of the cards");
        h.remove("duelOffer");
        if ("sup".equals(it.optString("k"))) give(h, it.getString("id"));
        else {
            JSONArray cards = h.optJSONArray("cards"); if (cards == null) h.put("cards", cards = new JSONArray());
            if (cards.length() >= 99) return err("Your binder is full");
            cards.put(new JSONObject().put("id", it.getString("id")).put("lv", it.optInt("lv", 1)).put("v", 0).put("at", System.currentTimeMillis()).put("from", "duel"));
        }
        Hero.saveHero(c, h); return Hero.state(c);
    }

    /** v0.56: the welcome gift, five free booster packs, given once. */
    static boolean starter(JSONObject h) throws JSONException { if (h.has("starterPacks")) return false; h.put("starterPacks", 5); return true; }
    static JSONObject act(Context c, JSONObject h, String action, JSONObject a) throws JSONException {
        String id = a.optString("id");
        if (action.equals("suppack")) {
            starter(h);
            if (a.optBoolean("free")) { // v0.56: one free pack a day, and the five of the welcome gift
                if (!Hero.day().equals(h.optString("freePack"))) h.put("freePack", Hero.day());
                else if (h.optInt("starterPacks") > 0) h.put("starterPacks", h.optInt("starterPacks") - 1);
                else return err("Your free pack returns tomorrow");
            } else if (!Wallet.spend(c, PACK_PRICE, "Booster pack")) return err("Not enough Lumens");
            Random r = new SecureRandom(); JSONArray got = new JSONArray(); boolean upper = false;
            for (int i = 0; i < 3; i++) {
                int rar = roll(PACK_ODDS, r); if (i == 2 && !upper && rar == 0) rar = 1 + roll(new double[]{80, 17, 2.6, .4}, r);
                if (rar > 0) upper = true;
                String g = pick(rar, "", r); give(h, g); got.put(g);
            }
            Hero.saveHero(c, h); return Hero.state(c).put("pack", got);
        }
        if (action.equals("supbuy")) {
            JSONArray st = stock(h); boolean ok = false; for (int i = 0; i < st.length(); i++) ok |= st.optString(i).equals(id);
            if (!ok) return err("The Parlour does not have that card today");
            JSONObject pb = h.optJSONObject("parlour"); if (pb == null || !Hero.day().equals(pb.optString("day"))) h.put("parlour", pb = new JSONObject().put("day", Hero.day()).put("bought", new JSONArray()));
            JSONArray bought = pb.getJSONArray("bought"); for (int i = 0; i < bought.length(); i++) if (bought.optString(i).equals(id)) return err("Sold out until tomorrow");
            int rar = rarOf(id); if (rar < 0 || rar > 3) return err("Not for sale");
            if (!Wallet.spend(c, PRICE[rar], "Card Parlour")) return err("Not enough Lumens");
            bought.put(id); give(h, id); Hero.saveHero(c, h); return Hero.state(c);
        }
        if (action.equals("supdust")) { // turn one spare copy into Card Dust; the last copy stays
            JSONObject s = owned(h); int n = s.optInt(id), rar = rarOf(id), times = Math.max(1, Math.min(99, a.optInt("n", 1)));
            if (rar < 0 || n < 2) return err("Keep at least one copy");
            times = Math.min(times, n - 1); s.put(id, n - times); h.put("dust", h.optInt("dust") + DUST_GET[rar] * times);
            Hero.saveHero(c, h); return Hero.state(c);
        }
        if (action.equals("supcraft")) {
            int rar = rarOf(id); if (rar < 0) return err("Unknown card");
            if (h.optInt("dust") < DUST_MAKE[rar]) return err("Not enough Card Dust");
            h.put("dust", h.optInt("dust") - DUST_MAKE[rar]); give(h, id); Hero.saveHero(c, h); return Hero.state(c);
        }
        if (action.equals("suptree")) { // v0.49: the duel skill tree (design notes, "TCG node"): 1 point per Duelist level, +1 for beating the Duelist Leader
            String node = a.optString("node"); int max = TREE_MAX.containsKey(node) ? TREE_MAX.get(node) : 0;
            if (max == 0) return err("Unknown duel skill");
            JSONObject t = h.optJSONObject("tcgTree"); if (t == null) h.put("tcgTree", t = new JSONObject());
            if (t.optInt(node) >= max) return err("Skill already mastered");
            if (treeSpent(t) >= treePoints(h)) return err("No skill points left");
            t.put(node, t.optInt(node) + 1); Hero.saveHero(c, h); return Hero.state(c);
        }
        if (action.equals("suptreereset")) {
            if (h.optJSONObject("tcgTree") == null || treeSpent(h.getJSONObject("tcgTree")) == 0) return err("Nothing to reset");
            if (!Wallet.spend(c, 500, "Duel skills reset")) return err("Not enough Lumens");
            h.remove("tcgTree"); Hero.saveHero(c, h); return Hero.state(c);
        }
        if (action.equals("supduel")) return duelEnd(c, h, a);
        if (action.equals("suppick")) return duelPick(c, h, a);
        if (action.equals("supseen")) { h.remove("supNew"); Hero.saveHero(c, h); return Hero.state(c); }
        if (action.equals("supinfo")) { if (starter(h)) Hero.saveHero(c, h); }
        if (action.equals("supinfo")) return Hero.state(c).put("parlour", new JSONObject().put("stock", stock(h)).put("prices", new JSONArray(PRICE)).put("pack", PACK_PRICE)
                .put("dustGet", new JSONArray(DUST_GET)).put("dustMake", new JSONArray(DUST_MAKE)).put("bought", h.optJSONObject("parlour") != null && Hero.day().equals(h.getJSONObject("parlour").optString("day")) ? h.getJSONObject("parlour").optJSONArray("bought") : new JSONArray())
                .put("pity", h.optInt("supPity")).put("pityAt", PITY).put("here", hereRegion(c)).put("free", (Hero.day().equals(h.optString("freePack")) ? 0 : 1) + h.optInt("starterPacks")));
        return err("Unknown action");
    }
}
