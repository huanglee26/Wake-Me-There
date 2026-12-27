package app.wakemethere;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** v0.79: every monster has a type (Human, Animal, Monster, Demon, Spirit). Each type is weak to one weapon and one element,
    on top of the monster's own weak spots. Monsters get "kin" (the type) and "kw" (the type's weak spots, always known);
    "weak" gains the type's weak spots, so every battle (solo, dungeon, live, cards) uses them. */
final class MonKinds {
    private MonKinds() {}

    static final String[][] WEAK = {{"human", "gun", "dark"}, {"animal", "whip", "fire"}, {"monster", "hammer", "thunder"}, {"demon", "sword", "light"}, {"spirit", "staff", "wind"}};

    private static final String[][] KIN = {
        {"human", "babayaga bandit bandking befana bogwitch candywitch cultist drownedsailor fatherxmas fresnonc hexbinder "
            + "mambabarang merknight nahual necro paulbunyan rogueblade streetbrute yulelad "},
        {"animal", "abyssangler alleycat angler barracuda bat bee beetle boar bubblefish crab deepeel dropbear dunescorpion "
            + "duneskink duskmoth emberfox frostfang frostjelly gutterhound hammershark hawk hokioi huma icewolf inkling "
            + "ironbeetle jackalope jelly jinchan julbock kongamato lavapup magmasalamander mirebeast octo pearlclam "
            + "pufferspine rat ratking reefcrab reefserpent samjoko sandreaper scarabswarm seahorse seaskater skyroc spider "
            + "squonk stormhawk sunlion thornhog tidejelly tortoise tsuchinoko tulpar uirapuru vampbat venomwasp webqueen "
            + "windkite wolf "},
        {"monster", "ahuizotl alebrije amaru amomongo armor baku bakunawa basilisk bazyliszek beanstalk bennu berberoka bigbadwolf "
            + "bigfoot boitata bomb bulgasari bungisngis bunyip caddy cait chimera chinthe chipfalamfula chupacabra "
            + "cockatrice coralgolem coralwyrm cragtroll crystalgolem cuelebre curupira cyclops deathworm dokkaebi dragon "
            + "druk eastbunny emela fenrirwhelp firebird gargoyle garuda gevaudan glassgolem gleam goblin goldmimic golem "
            + "golemite golemprague grindylow grootslang gurulu haetae harpy hodag hydra ijapa impundulu inkanyamba "
            + "ironsentinel isonade jaderabbit jerseydevil kamaitachi kappa kapre kelpie kimquy kobold kraken lamassu "
            + "lavagolem leviathan mada manticore mapinguari mimic minokawa minotaur mirageserpent mokelembembe monkeyman "
            + "mossling mothman mushroom naga nessie nian nuckelavee nue nurikabe nykur obsidiandrake ogopogo ogre "
            + "orangpendek orc pegasus pixiu qilin sandworm sarimanok scrapgolem serpent shriek simurgh slime sphinx sunbird "
            + "taniwha tarasque tatzelwurm thornbriar thuongluong tidewyrm tikbalang titan treant troll turul ucumar umibozu "
            + "unicorn wyvern yali yaramayhawho yeti yowie yulecat zaratan "},
        {"demon", "adze ammit aswang blackshuck cadejo elcoco emberimp gashadokuro gumiho ifrit imp jorogumo krampus krasue lamia "
            + "lougarou manananggal nachtkrapp nightmare oni orangminyak orco pontianak rakshasa redcap sasabonsam shahmaran "
            + "sigbin strigoi tiyanak tokoloshe toyol vetala wendigo "},
        {"spirit", "abatwa alux anansi ashwraith aziza bakeneko banshee bonehound boneknight brownie bulgae bunian cagatio "
            + "candlewraith cupid dedmoroz diwata domovoi draugr drowned duskstag duwende encantado erlking frogprince ghost "
            + "ghostcaptain ghoul gravewarden guije haltija heinzel hitotsume hojarasquin jackfrost jackolantern jengu "
            + "jiangshi kalanoro kasaobake kinnari kitsune kodama koschei lambana lantern leprechaun leshy lich llorona "
            + "maelstrom melusine menehune minmin mirror mmoatia monaciello mummy nuno papabois patupaiarehe peri pincoya "
            + "pixie ropen rotwood saci sagewisp sanddjinn sandman sankofa santelmo selkie sirena sirenqueen sirenwing "
            + "skarbnik skeleton snowguard sprite tanuki tengu tomte toothfairy veli vila vodnik wight wisp wraith wraithlord "
            + "yukionna zashiki "},
    };

    static String kinOf(String id) {
        String pad = " " + id + " ";
        for (String[] k : KIN) if ((" " + k[1]).contains(pad)) return k[0];
        return "monster";
    }

    static void apply(JSONObject monsters) throws JSONException {
        java.util.Iterator<String> it = monsters.keys();
        while (it.hasNext()) {
            String id = it.next();
            JSONObject m = monsters.optJSONObject(id);
            if (m == null) continue;
            String kin = kinOf(id);
            JSONArray kw = new JSONArray(), weak = m.optJSONArray("weak");
            if (weak == null) m.put("weak", weak = new JSONArray());
            for (String[] w : WEAK) if (w[0].equals(kin)) for (int q = 1; q < w.length; q++) {
                kw.put(w[q]);
                boolean has = false;
                for (int n = 0; n < weak.length(); n++) if (w[q].equals(weak.optString(n))) has = true;
                if (!has) weak.put(w[q]);
            }
            m.put("kin", kin).put("kw", kw);
        }
    }
}
