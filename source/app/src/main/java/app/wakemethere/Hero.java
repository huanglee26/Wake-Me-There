package app.wakemethere;

import android.content.Context;
import android.content.SharedPreferences;
import android.location.Location;
import java.security.SecureRandom;
import java.util.Calendar;
import java.util.Iterator;
import java.util.Random;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * RPG mode: your hero, gear, spells, encounters and rewards. Coins and items are only changed here, never by the page.
 * The page draws the battles; a won battle pays once, by its token.
 */
final class Hero {
    private Hero() {}

    // ---------- what there is ----------
    /** job: hp, sp, atk, def, mag, mdef, spd, weapon types */
    static final String CATALOG = "{"
            + "\"jobs\":{"
            + "\"warrior\":{\"name\":\"Warrior\",\"hp\":120,\"sp\":30,\"atk\":14,\"def\":11,\"mag\":4,\"mdef\":6,\"spd\":8,\"arms\":[\"sword\",\"axe\",\"spear\"],"
            + "\"skills\":[[1,\"slash\"],[3,\"cleave\"],[6,\"pierce\"],[9,\"guard\"]]},"
            + "\"mage\":{\"name\":\"Mage\",\"hp\":80,\"sp\":60,\"atk\":6,\"def\":6,\"mag\":16,\"mdef\":12,\"spd\":9,\"arms\":[\"staff\"],"
            + "\"skills\":[[1,\"fire\"],[2,\"ice\"],[4,\"thunder\"],[7,\"focus\"]]},"
            + "\"thief\":{\"name\":\"Thief\",\"hp\":95,\"sp\":40,\"atk\":11,\"def\":8,\"mag\":6,\"mdef\":8,\"spd\":14,\"arms\":[\"dagger\",\"bow\"],"
            + "\"skills\":[[1,\"swift\"],[2,\"steal\"],[5,\"rain\"],[8,\"venom\"]]},"
            + "\"cleric\":{\"name\":\"Cleric\",\"hp\":100,\"sp\":55,\"atk\":9,\"def\":9,\"mag\":12,\"mdef\":14,\"spd\":10,\"arms\":[\"staff\",\"spear\"],"
            + "\"skills\":[[1,\"heal\"],[2,\"light\"],[4,\"purify\"],[5,\"bless\"],[8,\"revive\"]]}},"
            // skills and spells: kind (hit, magic, heal, buff, steal, revive), arm or element, power, sp, targets (one, all, self, ally, party), hits
            + "\"skills\":{"
            + "\"slash\":{\"name\":\"Power Slash\",\"kind\":\"hit\",\"type\":\"sword\",\"pow\":1.8,\"sp\":6,\"to\":\"one\"},"
            + "\"cleave\":{\"name\":\"Cleave\",\"kind\":\"hit\",\"type\":\"axe\",\"pow\":1.0,\"sp\":10,\"to\":\"all\"},"
            + "\"pierce\":{\"name\":\"Pierce\",\"kind\":\"hit\",\"type\":\"spear\",\"pow\":2.2,\"sp\":12,\"to\":\"one\"},"
            + "\"guard\":{\"name\":\"Guard Up\",\"kind\":\"buff\",\"stat\":\"def\",\"pow\":1.5,\"sp\":8,\"to\":\"self\"},"
            + "\"fire\":{\"name\":\"Fire\",\"kind\":\"magic\",\"type\":\"fire\",\"pow\":1.3,\"sp\":6,\"to\":\"one\"},"
            + "\"ice\":{\"name\":\"Ice\",\"kind\":\"magic\",\"type\":\"ice\",\"pow\":1.3,\"sp\":6,\"to\":\"one\"},"
            + "\"thunder\":{\"name\":\"Thunder\",\"kind\":\"magic\",\"type\":\"thunder\",\"pow\":1.3,\"sp\":6,\"to\":\"one\"},"
            + "\"focus\":{\"name\":\"Focus\",\"kind\":\"buff\",\"stat\":\"mag\",\"pow\":1.5,\"sp\":5,\"to\":\"self\"},"
            + "\"swift\":{\"name\":\"Swift Strike\",\"kind\":\"hit\",\"type\":\"dagger\",\"pow\":0.8,\"sp\":6,\"to\":\"one\",\"hits\":2},"
            + "\"steal\":{\"name\":\"Steal\",\"kind\":\"steal\",\"type\":\"dagger\",\"pow\":0.5,\"sp\":4,\"to\":\"one\"},"
            + "\"rain\":{\"name\":\"Arrow Rain\",\"kind\":\"hit\",\"type\":\"bow\",\"pow\":0.9,\"sp\":10,\"to\":\"all\"},"
            + "\"venom\":{\"name\":\"Venom Edge\",\"kind\":\"hit\",\"type\":\"dagger\",\"pow\":1.0,\"sp\":8,\"to\":\"one\",\"poison\":true},"
            + "\"heal\":{\"name\":\"Heal\",\"kind\":\"heal\",\"pow\":1.6,\"sp\":6,\"to\":\"ally\"},"
            + "\"light\":{\"name\":\"Holy Light\",\"kind\":\"magic\",\"type\":\"light\",\"pow\":1.3,\"sp\":8,\"to\":\"one\"},"
            + "\"bless\":{\"name\":\"Blessing\",\"kind\":\"heal\",\"pow\":1.0,\"sp\":12,\"to\":\"party\"},"
            + "\"revive\":{\"name\":\"Revive\",\"kind\":\"revive\",\"pow\":0.5,\"sp\":16,\"to\":\"ally\"},"
            // from spell tomes
            + "\"fireball\":{\"name\":\"Fireball\",\"kind\":\"magic\",\"type\":\"fire\",\"pow\":1.9,\"sp\":10,\"to\":\"one\"},"
            + "\"blizzard\":{\"name\":\"Blizzard\",\"kind\":\"magic\",\"type\":\"ice\",\"pow\":1.2,\"sp\":12,\"to\":\"all\"},"
            + "\"bolt\":{\"name\":\"Thunderbolt\",\"kind\":\"magic\",\"type\":\"thunder\",\"pow\":1.9,\"sp\":10,\"to\":\"one\"},"
            + "\"gale\":{\"name\":\"Gale\",\"kind\":\"magic\",\"type\":\"wind\",\"pow\":1.2,\"sp\":12,\"to\":\"all\"},"
            + "\"holy\":{\"name\":\"Holy\",\"kind\":\"magic\",\"type\":\"light\",\"pow\":2.2,\"sp\":14,\"to\":\"one\"},"
            + "\"shadow\":{\"name\":\"Shadow\",\"kind\":\"magic\",\"type\":\"dark\",\"pow\":2.2,\"sp\":14,\"to\":\"one\"},"
            + "\"drain\":{\"name\":\"Drain\",\"kind\":\"magic\",\"type\":\"dark\",\"pow\":1.3,\"sp\":10,\"to\":\"one\",\"drain\":true},"
            + "\"cure\":{\"name\":\"Cure\",\"kind\":\"heal\",\"pow\":2.2,\"sp\":10,\"to\":\"ally\"},"
            + "\"haste\":{\"name\":\"Haste\",\"kind\":\"buff\",\"stat\":\"spd\",\"pow\":1.6,\"sp\":8,\"to\":\"party\"},"
            + "\"purify\":{\"name\":\"Purify\",\"kind\":\"cure\",\"pow\":0.6,\"sp\":8,\"to\":\"party\"},"
            + "\"barrier\":{\"name\":\"Barrier\",\"kind\":\"buff\",\"stat\":\"def\",\"pow\":1.4,\"sp\":10,\"to\":\"party\"}},"
            // shop: kind, name, price, stats
            + "\"shop\":{"
            + "\"w_bsword\":{\"kind\":\"weapon\",\"type\":\"sword\",\"name\":\"Bronze Sword\",\"atk\":6,\"price\":0},"
            + "\"w_isword\":{\"kind\":\"weapon\",\"type\":\"sword\",\"name\":\"Iron Sword\",\"atk\":12,\"price\":150},"
            + "\"w_ksword\":{\"kind\":\"weapon\",\"type\":\"sword\",\"name\":\"Knight's Blade\",\"atk\":20,\"price\":400},"
            + "\"w_fsword\":{\"kind\":\"weapon\",\"type\":\"sword\",\"name\":\"Flame Brand\",\"atk\":24,\"elem\":\"fire\",\"price\":700},"
            + "\"w_haxe\":{\"kind\":\"weapon\",\"type\":\"axe\",\"name\":\"Hand Axe\",\"atk\":8,\"price\":80},"
            + "\"w_baxe\":{\"kind\":\"weapon\",\"type\":\"axe\",\"name\":\"Battle Axe\",\"atk\":17,\"price\":350},"
            + "\"w_taxe\":{\"kind\":\"weapon\",\"type\":\"axe\",\"name\":\"Thunder Axe\",\"atk\":24,\"elem\":\"thunder\",\"price\":650},"
            + "\"w_wspear\":{\"kind\":\"weapon\",\"type\":\"spear\",\"name\":\"Wooden Spear\",\"atk\":6,\"price\":0},"
            + "\"w_ispear\":{\"kind\":\"weapon\",\"type\":\"spear\",\"name\":\"Iron Spear\",\"atk\":13,\"price\":160},"
            + "\"w_fspear\":{\"kind\":\"weapon\",\"type\":\"spear\",\"name\":\"Frost Lance\",\"atk\":22,\"elem\":\"ice\",\"price\":600},"
            + "\"w_rdagger\":{\"kind\":\"weapon\",\"type\":\"dagger\",\"name\":\"Rusty Dagger\",\"atk\":5,\"price\":0},"
            + "\"w_sdagger\":{\"kind\":\"weapon\",\"type\":\"dagger\",\"name\":\"Steel Dagger\",\"atk\":11,\"price\":140},"
            + "\"w_adagger\":{\"kind\":\"weapon\",\"type\":\"dagger\",\"name\":\"Assassin's Edge\",\"atk\":19,\"elem\":\"dark\",\"price\":450},"
            + "\"w_sbow\":{\"kind\":\"weapon\",\"type\":\"bow\",\"name\":\"Short Bow\",\"atk\":9,\"price\":120},"
            + "\"w_lbow\":{\"kind\":\"weapon\",\"type\":\"bow\",\"name\":\"Long Bow\",\"atk\":17,\"price\":380},"
            + "\"w_wbow\":{\"kind\":\"weapon\",\"type\":\"bow\",\"name\":\"Wind Bow\",\"atk\":24,\"elem\":\"wind\",\"price\":650},"
            + "\"w_ostaff\":{\"kind\":\"weapon\",\"type\":\"staff\",\"name\":\"Oak Staff\",\"atk\":3,\"mag\":4,\"price\":0},"
            + "\"w_cstaff\":{\"kind\":\"weapon\",\"type\":\"staff\",\"name\":\"Crystal Staff\",\"atk\":6,\"mag\":10,\"price\":300},"
            + "\"w_hrod\":{\"kind\":\"weapon\",\"type\":\"staff\",\"name\":\"Holy Rod\",\"atk\":8,\"mag\":14,\"elem\":\"light\",\"price\":500},"
            + "\"w_sstaff\":{\"kind\":\"weapon\",\"type\":\"staff\",\"name\":\"Sage Staff\",\"atk\":8,\"mag\":18,\"price\":650},"
            + "\"a_cloth\":{\"kind\":\"armor\",\"name\":\"Cloth Tunic\",\"def\":2,\"mdef\":2,\"price\":0},"
            + "\"a_leather\":{\"kind\":\"armor\",\"name\":\"Leather Armor\",\"def\":6,\"mdef\":3,\"price\":100},"
            + "\"a_robe\":{\"kind\":\"armor\",\"name\":\"Mage Robe\",\"def\":4,\"mdef\":10,\"price\":250},"
            + "\"a_chain\":{\"kind\":\"armor\",\"name\":\"Chain Mail\",\"def\":12,\"mdef\":5,\"price\":280},"
            + "\"a_blessed\":{\"kind\":\"armor\",\"name\":\"Blessed Robe\",\"def\":8,\"mdef\":18,\"price\":550},"
            + "\"a_plate\":{\"kind\":\"armor\",\"name\":\"Plate Armor\",\"def\":20,\"mdef\":8,\"price\":600},"
            + "\"t_fireball\":{\"kind\":\"tome\",\"spell\":\"fireball\",\"name\":\"Tome of Fireball\",\"price\":180},"
            + "\"t_blizzard\":{\"kind\":\"tome\",\"spell\":\"blizzard\",\"name\":\"Tome of Blizzard\",\"price\":220},"
            + "\"t_bolt\":{\"kind\":\"tome\",\"spell\":\"bolt\",\"name\":\"Tome of Thunderbolt\",\"price\":180},"
            + "\"t_gale\":{\"kind\":\"tome\",\"spell\":\"gale\",\"name\":\"Tome of Gale\",\"price\":220},"
            + "\"t_cure\":{\"kind\":\"tome\",\"spell\":\"cure\",\"name\":\"Tome of Cure\",\"price\":200},"
            + "\"t_haste\":{\"kind\":\"tome\",\"spell\":\"haste\",\"name\":\"Tome of Haste\",\"price\":250},"
            + "\"t_barrier\":{\"kind\":\"tome\",\"spell\":\"barrier\",\"name\":\"Tome of Barrier\",\"price\":250},"
            + "\"t_drain\":{\"kind\":\"tome\",\"spell\":\"drain\",\"name\":\"Tome of Drain\",\"price\":300},"
            + "\"t_holy\":{\"kind\":\"tome\",\"spell\":\"holy\",\"name\":\"Tome of Holy\",\"price\":450},"
            + "\"t_shadow\":{\"kind\":\"tome\",\"spell\":\"shadow\",\"name\":\"Tome of Shadow\",\"price\":450},"
            + "\"i_potion\":{\"kind\":\"item\",\"name\":\"Potion\",\"heal\":60,\"price\":15},"
            + "\"i_ether\":{\"kind\":\"item\",\"name\":\"Ether\",\"sp\":30,\"price\":25},"
            + "\"i_phoenix\":{\"kind\":\"item\",\"name\":\"Phoenix Down\",\"revive\":0.5,\"price\":60},"
            + "\"i_remedy\":{\"kind\":\"item\",\"name\":\"Remedy\",\"cure\":true,\"price\":12},"
            + "\"t_purify\":{\"kind\":\"tome\",\"spell\":\"purify\",\"name\":\"Tome of Purify\",\"price\":160},"
            + "\"i_lure\":{\"kind\":\"item\",\"name\":\"Monster Lure\",\"lure\":true,\"price\":20},"
            + "\"i_chestfind\":{\"kind\":\"item\",\"name\":\"Chest Finder\",\"chestfind\":true,\"price\":0,\"nosell\":true},"
            + "\"i_tbox\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Trinket Box\",\"price\":0,\"rar\":2,\"box\":\"trinket\",\"d\":\"Opens into a trinket you do not have yet: Common to Unique\"},"
            + "\"i_dlens\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Dungeon Lens\",\"price\":60,\"rar\":1,\"dlens\":true,\"d\":\"Reveals the rarity of a dungeon entrance on the map\"},"
            + "\"i_seal\":{\"kind\":\"item\",\"name\":\"Seal Card\",\"seal\":true,\"price\":30}},"
            // monsters: emoji, area, hp, atk, mag, def, spd, weak, shields
            + "\"monsters\":{"
            + "\"wolf\":{\"name\":\"Wolf\",\"e\":\"\",\"area\":\"wild\",\"hp\":60,\"atk\":11,\"mag\":2,\"def\":6,\"spd\":12,\"weak\":[\"sword\",\"fire\"],\"sh\":2},"
            + "\"boar\":{\"name\":\"Wild Boar\",\"e\":\"\",\"area\":\"wild\",\"hp\":80,\"atk\":12,\"mag\":0,\"def\":9,\"spd\":7,\"weak\":[\"spear\",\"ice\"],\"sh\":3},"
            + "\"bee\":{\"name\":\"Giant Bee\",\"e\":\"\",\"area\":\"wild\",\"hp\":45,\"atk\":10,\"mag\":2,\"def\":4,\"spd\":15,\"weak\":[\"bow\",\"wind\",\"fire\"],\"sh\":2},"
            + "\"treant\":{\"name\":\"Treant\",\"e\":\"\",\"area\":\"wild\",\"hp\":110,\"atk\":13,\"mag\":6,\"def\":12,\"spd\":4,\"weak\":[\"axe\",\"fire\"],\"sh\":4},"
            + "\"sprite\":{\"name\":\"Wisp\",\"e\":\"\",\"area\":\"wild\",\"hp\":50,\"atk\":5,\"mag\":12,\"def\":4,\"spd\":13,\"weak\":[\"dagger\",\"dark\"],\"sh\":2},"
            + "\"goblin\":{\"name\":\"Goblin\",\"e\":\"\",\"area\":\"town\",\"hp\":65,\"atk\":11,\"mag\":2,\"def\":7,\"spd\":10,\"weak\":[\"sword\",\"dagger\",\"light\"],\"sh\":2},"
            + "\"rat\":{\"name\":\"Sewer Rat\",\"e\":\"\",\"area\":\"town\",\"hp\":40,\"atk\":9,\"mag\":0,\"def\":4,\"spd\":14,\"weak\":[\"dagger\",\"fire\"],\"sh\":1},"
            + "\"bandit\":{\"name\":\"Bandit\",\"e\":\"\",\"area\":\"town\",\"hp\":75,\"atk\":13,\"mag\":3,\"def\":8,\"spd\":12,\"weak\":[\"bow\",\"thunder\"],\"sh\":3},"
            + "\"ogre\":{\"name\":\"Ogre\",\"e\":\"\",\"area\":\"town\",\"hp\":130,\"atk\":16,\"mag\":0,\"def\":11,\"spd\":5,\"weak\":[\"spear\",\"ice\",\"light\"],\"sh\":4},"
            + "\"ghost\":{\"name\":\"Ghost\",\"e\":\"\",\"area\":\"spirit\",\"hp\":55,\"atk\":4,\"mag\":13,\"def\":15,\"spd\":11,\"weak\":[\"light\",\"fire\"],\"sh\":2},"
            + "\"skeleton\":{\"name\":\"Skeleton\",\"e\":\"\",\"area\":\"spirit\",\"hp\":70,\"atk\":13,\"mag\":2,\"def\":8,\"spd\":9,\"weak\":[\"axe\",\"light\"],\"sh\":3},"
            + "\"bat\":{\"name\":\"Vampire Bat\",\"e\":\"\",\"area\":\"spirit\",\"hp\":45,\"atk\":10,\"mag\":4,\"def\":5,\"spd\":16,\"weak\":[\"bow\",\"wind\",\"light\"],\"sh\":2},"
            + "\"crab\":{\"name\":\"Rock Crab\",\"e\":\"\",\"area\":\"sea\",\"hp\":85,\"atk\":12,\"mag\":0,\"def\":14,\"spd\":6,\"weak\":[\"axe\",\"thunder\"],\"sh\":3},"
            + "\"octo\":{\"name\":\"Octopus\",\"e\":\"\",\"area\":\"sea\",\"hp\":70,\"atk\":10,\"mag\":8,\"def\":7,\"spd\":9,\"weak\":[\"thunder\",\"spear\"],\"sh\":3},"
            + "\"jelly\":{\"name\":\"Jellyfish\",\"e\":\"\",\"area\":\"sea\",\"hp\":45,\"atk\":6,\"mag\":11,\"def\":4,\"spd\":10,\"weak\":[\"dagger\",\"wind\"],\"sh\":2},"
            + "\"serpent\":{\"name\":\"Sea Serpent\",\"e\":\"\",\"area\":\"sea\",\"hp\":100,\"atk\":14,\"mag\":6,\"def\":9,\"spd\":11,\"weak\":[\"ice\",\"bow\"],\"sh\":4},"
            + "\"tikbalang\":{\"name\":\"Tikbalang\",\"e\":\"\",\"area\":\"wild\",\"hp\":95,\"atk\":14,\"mag\":4,\"def\":9,\"spd\":14,\"weak\":[\"spear\",\"light\"],\"sh\":3,\"region\":\"PH\"},"
            + "\"aswang\":{\"name\":\"Aswang\",\"e\":\"\",\"area\":\"spirit\",\"hp\":90,\"atk\":15,\"mag\":6,\"def\":8,\"spd\":13,\"weak\":[\"light\",\"fire\"],\"sh\":3,\"region\":\"PH\"},"
            + "\"manananggal\":{\"name\":\"Manananggal\",\"e\":\"\",\"area\":\"spirit\",\"hp\":80,\"atk\":13,\"mag\":10,\"def\":6,\"spd\":15,\"weak\":[\"light\",\"sword\"],\"sh\":3,\"region\":\"PH\"},"
            + "\"kapre\":{\"name\":\"Kapre\",\"e\":\"\",\"area\":\"wild\",\"hp\":140,\"atk\":17,\"mag\":4,\"def\":13,\"spd\":5,\"weak\":[\"axe\",\"ice\"],\"sh\":4,\"region\":\"PH\"},"
            + "\"tiyanak\":{\"name\":\"Tiyanak\",\"e\":\"\",\"area\":\"spirit\",\"hp\":55,\"atk\":10,\"mag\":8,\"def\":5,\"spd\":13,\"weak\":[\"light\",\"dagger\"],\"sh\":2,\"region\":\"PH\"},"
            + "\"duwende\":{\"name\":\"Duwende\",\"e\":\"\",\"area\":\"town\",\"hp\":50,\"atk\":8,\"mag\":10,\"def\":5,\"spd\":14,\"weak\":[\"fire\",\"bow\"],\"sh\":2,\"region\":\"PH\"},"
            + "\"sirena\":{\"name\":\"Sirena\",\"e\":\"\",\"area\":\"sea\",\"hp\":85,\"atk\":9,\"mag\":14,\"def\":7,\"spd\":12,\"weak\":[\"thunder\",\"bow\"],\"sh\":3,\"region\":\"PH\"},"
            + "\"bakunawa\":{\"name\":\"Bakunawa\",\"e\":\"\",\"area\":\"sea\",\"hp\":260,\"atk\":20,\"mag\":16,\"def\":14,\"spd\":9,\"weak\":[\"light\",\"ice\",\"spear\"],\"sh\":6,\"region\":\"PH\"},"
            + "\"kappa\":{\"name\":\"Kappa\",\"e\":\"\",\"area\":\"sea\",\"hp\":80,\"atk\":12,\"mag\":6,\"def\":10,\"spd\":10,\"weak\":[\"thunder\",\"spear\"],\"sh\":3,\"region\":\"JP\"},"
            + "\"kitsune\":{\"name\":\"Kitsune\",\"e\":\"\",\"area\":\"spirit\",\"hp\":70,\"atk\":9,\"mag\":15,\"def\":6,\"spd\":15,\"weak\":[\"dark\",\"bow\"],\"sh\":3,\"region\":\"JP\"},"
            + "\"oni\":{\"name\":\"Oni\",\"e\":\"\",\"area\":\"town\",\"hp\":130,\"atk\":18,\"mag\":4,\"def\":12,\"spd\":7,\"weak\":[\"light\",\"bow\"],\"sh\":4,\"region\":\"JP\"},"
            + "\"yukionna\":{\"name\":\"Yuki-onna\",\"e\":\"\",\"area\":\"spirit\",\"hp\":75,\"atk\":6,\"mag\":16,\"def\":6,\"spd\":12,\"weak\":[\"fire\",\"light\"],\"sh\":3,\"region\":\"JP\"},"
            + "\"tengu\":{\"name\":\"Tengu\",\"e\":\"\",\"area\":\"wild\",\"hp\":85,\"atk\":14,\"mag\":8,\"def\":8,\"spd\":16,\"weak\":[\"bow\",\"thunder\"],\"sh\":3,\"region\":\"JP\"},"
            + "\"jiangshi\":{\"name\":\"Jiangshi\",\"e\":\"\",\"area\":\"spirit\",\"hp\":90,\"atk\":14,\"mag\":4,\"def\":10,\"spd\":6,\"weak\":[\"light\",\"fire\"],\"sh\":3,\"region\":\"CN\"},"
            + "\"nian\":{\"name\":\"Nian\",\"e\":\"\",\"area\":\"wild\",\"hp\":150,\"atk\":17,\"mag\":8,\"def\":12,\"spd\":9,\"weak\":[\"fire\",\"thunder\"],\"sh\":4,\"region\":\"CN\"},"
            + "\"dokkaebi\":{\"name\":\"Dokkaebi\",\"e\":\"\",\"area\":\"town\",\"hp\":90,\"atk\":13,\"mag\":10,\"def\":8,\"spd\":12,\"weak\":[\"light\",\"axe\"],\"sh\":3,\"region\":\"KR\"},"
            + "\"gumiho\":{\"name\":\"Gumiho\",\"e\":\"\",\"area\":\"spirit\",\"hp\":85,\"atk\":10,\"mag\":16,\"def\":7,\"spd\":15,\"weak\":[\"light\",\"bow\"],\"sh\":3,\"region\":\"KR\"},"
            + "\"pontianak\":{\"name\":\"Pontianak\",\"e\":\"\",\"area\":\"spirit\",\"hp\":75,\"atk\":10,\"mag\":15,\"def\":6,\"spd\":14,\"weak\":[\"light\",\"sword\"],\"sh\":3,\"region\":\"ID\"},"
            + "\"banshee\":{\"name\":\"Banshee\",\"e\":\"\",\"area\":\"spirit\",\"hp\":65,\"atk\":6,\"mag\":16,\"def\":5,\"spd\":13,\"weak\":[\"light\",\"fire\"],\"sh\":3,\"region\":\"IE\"},"
            + "\"leprechaun\":{\"name\":\"Leprechaun\",\"e\":\"\",\"area\":\"town\",\"hp\":45,\"atk\":8,\"mag\":8,\"def\":6,\"spd\":17,\"weak\":[\"dagger\",\"dark\"],\"sh\":2,\"region\":\"IE\"},"
            + "\"kelpie\":{\"name\":\"Kelpie\",\"e\":\"\",\"area\":\"sea\",\"hp\":95,\"atk\":14,\"mag\":8,\"def\":9,\"spd\":14,\"weak\":[\"thunder\",\"spear\"],\"sh\":3,\"region\":\"GB\"},"
            + "\"nessie\":{\"name\":\"Nessie\",\"e\":\"\",\"area\":\"sea\",\"hp\":220,\"atk\":18,\"mag\":10,\"def\":14,\"spd\":7,\"weak\":[\"thunder\",\"bow\",\"ice\"],\"sh\":5,\"region\":\"GB\"},"
            + "\"troll\":{\"name\":\"Troll\",\"e\":\"\",\"area\":\"wild\",\"hp\":150,\"atk\":18,\"mag\":2,\"def\":14,\"spd\":5,\"weak\":[\"light\",\"fire\",\"axe\"],\"sh\":4,\"region\":\"NO\"},"
            + "\"krampus\":{\"name\":\"Krampus\",\"e\":\"\",\"area\":\"town\",\"hp\":120,\"atk\":16,\"mag\":10,\"def\":11,\"spd\":10,\"weak\":[\"fire\",\"light\"],\"sh\":4,\"region\":\"DE\"},"
            + "\"minotaur\":{\"name\":\"Minotaur\",\"e\":\"\",\"area\":\"wild\",\"hp\":140,\"atk\":18,\"mag\":2,\"def\":12,\"spd\":8,\"weak\":[\"spear\",\"wind\"],\"sh\":4,\"region\":\"GR\"},"
            + "\"cyclops\":{\"name\":\"Cyclops\",\"e\":\"\",\"area\":\"town\",\"hp\":160,\"atk\":19,\"mag\":2,\"def\":13,\"spd\":5,\"weak\":[\"bow\",\"dark\"],\"sh\":4,\"region\":\"GR\"},"
            + "\"chupacabra\":{\"name\":\"Chupacabra\",\"e\":\"\",\"area\":\"wild\",\"hp\":75,\"atk\":13,\"mag\":4,\"def\":7,\"spd\":15,\"weak\":[\"fire\",\"sword\"],\"sh\":3,\"region\":\"MX\"},"
            + "\"llorona\":{\"name\":\"La Llorona\",\"e\":\"\",\"area\":\"spirit\",\"hp\":80,\"atk\":6,\"mag\":16,\"def\":6,\"spd\":12,\"weak\":[\"light\",\"thunder\"],\"sh\":3,\"region\":\"MX\"},"
            + "\"bigfoot\":{\"name\":\"Bigfoot\",\"e\":\"\",\"area\":\"wild\",\"hp\":150,\"atk\":17,\"mag\":2,\"def\":12,\"spd\":8,\"weak\":[\"fire\",\"spear\"],\"sh\":4,\"region\":\"US\"},"
            + "\"wendigo\":{\"name\":\"Wendigo\",\"e\":\"\",\"area\":\"spirit\",\"hp\":110,\"atk\":16,\"mag\":10,\"def\":9,\"spd\":13,\"weak\":[\"fire\",\"light\"],\"sh\":4,\"region\":\"US\"},"
            + "\"mummy\":{\"name\":\"Mummy\",\"e\":\"\",\"area\":\"spirit\",\"hp\":100,\"atk\":13,\"mag\":6,\"def\":10,\"spd\":6,\"weak\":[\"fire\",\"light\"],\"sh\":4,\"region\":\"EG\"},"
            // v0.13: monsters with signature tricks (the moves live in the page: rpg.js). rare: seldom met; xpx: more XP
            + "\"slime\":{\"name\":\"Slime\",\"e\":\"\",\"area\":\"wild\",\"hp\":45,\"atk\":8,\"mag\":2,\"def\":4,\"spd\":8,\"weak\":[\"sword\",\"fire\"],\"sh\":2},"
            + "\"gleam\":{\"name\":\"Gleam Slime\",\"e\":\"\",\"area\":\"wild\",\"hp\":12,\"atk\":6,\"mag\":0,\"def\":60,\"spd\":20,\"weak\":[\"dagger\",\"thunder\"],\"sh\":1,\"rare\":true,\"xpx\":10},"
            + "\"shriek\":{\"name\":\"Shriekroot\",\"e\":\"\",\"area\":\"wild\",\"hp\":55,\"atk\":7,\"mag\":10,\"def\":6,\"spd\":6,\"weak\":[\"fire\",\"axe\"],\"sh\":2},"
            + "\"tortoise\":{\"name\":\"Mossback Tortoise\",\"e\":\"\",\"area\":\"wild\",\"hp\":120,\"atk\":10,\"mag\":0,\"def\":20,\"spd\":3,\"weak\":[\"thunder\",\"spear\"],\"sh\":3},"
            + "\"hawk\":{\"name\":\"Thunderhawk\",\"e\":\"\",\"area\":\"wild\",\"hp\":60,\"atk\":12,\"mag\":9,\"def\":5,\"spd\":17,\"weak\":[\"bow\",\"ice\"],\"sh\":2},"
            + "\"golem\":{\"name\":\"Stone Golem\",\"e\":\"\",\"area\":\"wild\",\"hp\":150,\"atk\":16,\"mag\":0,\"def\":18,\"spd\":3,\"weak\":[\"axe\",\"ice\"],\"sh\":3},"
            + "\"cockatrice\":{\"name\":\"Cockatrice\",\"e\":\"\",\"area\":\"wild\",\"hp\":70,\"atk\":11,\"mag\":6,\"def\":7,\"spd\":12,\"weak\":[\"spear\",\"wind\"],\"sh\":2},"
            + "\"mimic\":{\"name\":\"Mimic\",\"e\":\"\",\"area\":\"town\",\"hp\":95,\"atk\":15,\"mag\":4,\"def\":12,\"spd\":9,\"weak\":[\"light\",\"dagger\"],\"sh\":3},"
            + "\"imp\":{\"name\":\"Pickpocket Imp\",\"e\":\"\",\"area\":\"town\",\"hp\":40,\"atk\":9,\"mag\":6,\"def\":5,\"spd\":18,\"weak\":[\"bow\",\"light\"],\"sh\":2},"
            + "\"armor\":{\"name\":\"Living Armor\",\"e\":\"\",\"area\":\"town\",\"hp\":110,\"atk\":14,\"mag\":0,\"def\":17,\"spd\":6,\"weak\":[\"thunder\",\"dagger\"],\"sh\":3},"
            + "\"bomb\":{\"name\":\"Ember Bomb\",\"e\":\"\",\"area\":\"town\",\"hp\":50,\"atk\":10,\"mag\":12,\"def\":6,\"spd\":9,\"weak\":[\"ice\",\"wind\"],\"sh\":2},"
            + "\"ratking\":{\"name\":\"Rat King\",\"e\":\"\",\"area\":\"town\",\"hp\":85,\"atk\":11,\"mag\":4,\"def\":7,\"spd\":10,\"weak\":[\"fire\",\"sword\"],\"sh\":3},"
            + "\"wraith\":{\"name\":\"Wraith\",\"e\":\"\",\"area\":\"spirit\",\"hp\":65,\"atk\":8,\"mag\":14,\"def\":6,\"spd\":13,\"weak\":[\"light\",\"fire\"],\"sh\":2},"
            + "\"mirror\":{\"name\":\"Mirror Specter\",\"e\":\"\",\"area\":\"spirit\",\"hp\":60,\"atk\":6,\"mag\":13,\"def\":5,\"spd\":12,\"weak\":[\"axe\",\"spear\"],\"sh\":2},"
            + "\"lantern\":{\"name\":\"Lantern Wisp\",\"e\":\"\",\"area\":\"spirit\",\"hp\":45,\"atk\":5,\"mag\":12,\"def\":4,\"spd\":14,\"weak\":[\"ice\",\"wind\"],\"sh\":2},"
            + "\"boneknight\":{\"name\":\"Bone Knight\",\"e\":\"\",\"area\":\"spirit\",\"hp\":90,\"atk\":15,\"mag\":2,\"def\":11,\"spd\":8,\"weak\":[\"light\",\"axe\"],\"sh\":3},"
            + "\"angler\":{\"name\":\"Anglerfish\",\"e\":\"\",\"area\":\"sea\",\"hp\":80,\"atk\":13,\"mag\":8,\"def\":8,\"spd\":9,\"weak\":[\"thunder\",\"spear\"],\"sh\":2},"
            + "\"frostjelly\":{\"name\":\"Frost Jelly\",\"e\":\"\",\"area\":\"sea\",\"hp\":50,\"atk\":5,\"mag\":12,\"def\":5,\"spd\":10,\"weak\":[\"thunder\",\"fire\"],\"sh\":2},"
            + "\"hydra\":{\"name\":\"Hydra\",\"e\":\"\",\"area\":\"sea\",\"hp\":180,\"atk\":15,\"mag\":10,\"def\":10,\"spd\":8,\"weak\":[\"fire\",\"sword\"],\"sh\":4},"
            + "\"chimera\":{\"name\":\"Chimera\",\"e\":\"\",\"area\":\"boss\",\"hp\":950,\"atk\":19,\"mag\":18,\"def\":13,\"spd\":11,\"weak\":[\"ice\",\"wind\",\"spear\"],\"sh\":8},"
            + "\"dragon\":{\"name\":\"Ember Dragon\",\"e\":\"\",\"area\":\"boss\",\"hp\":900,\"atk\":20,\"mag\":16,\"def\":14,\"spd\":10,\"weak\":[\"spear\",\"ice\",\"bow\"],\"sh\":8},"
            + "\"kraken\":{\"name\":\"Kraken\",\"e\":\"\",\"area\":\"boss\",\"hp\":850,\"atk\":18,\"mag\":14,\"def\":12,\"spd\":9,\"weak\":[\"thunder\",\"axe\",\"sword\"],\"sh\":8},"
            + "\"lich\":{\"name\":\"Lich King\",\"e\":\"\",\"area\":\"boss\",\"hp\":750,\"atk\":12,\"mag\":22,\"def\":10,\"spd\":12,\"weak\":[\"light\",\"fire\",\"dagger\"],\"sh\":8},"
            + "\"titan\":{\"name\":\"Ogre King\",\"e\":\"\",\"area\":\"boss\",\"hp\":1000,\"atk\":24,\"mag\":4,\"def\":16,\"spd\":6,\"weak\":[\"wind\",\"dagger\",\"ice\"],\"sh\":9}}"
            + "}";

    static final String CATALOG2 = ""
            + "{\"shop\":{\"i_hipotion\":{\"kind\":\"item\",\"cat\":\"heal\",\"name\":\"Hi-Potion\",\"heal\":150,\"price\":40,\"rar\":1},\"i_megapotion\":{\"kind\":\"item\",\"cat\":\"heal\",\"name\":"
            + "\"Mega Potion\",\"heal\":400,\"price\":0,\"rar\":2},\"i_hiether\":{\"kind\":\"item\",\"cat\":\"heal\",\"name\":\"Hi-Ether\",\"sp\":80,\"price\":60,\"rar\":1},\"i_elixir\":{\"kind\":\""
            + "item\",\"cat\":\"heal\",\"name\":\"Elixir\",\"heal\":9999,\"sp\":9999,\"price\":0,\"rar\":3},\"i_megalixir\":{\"kind\":\"item\",\"cat\":\"heal\",\"name\":\"Megalixir\",\"heal\":9999,\""
            + "sp\":9999,\"all\":true,\"price\":0,\"rar\":4},\"i_spirit\":{\"kind\":\"item\",\"cat\":\"spirit\",\"name\":\"Spirit Elixir\",\"spirit\":true,\"price\":40,\"rar\":1},\"i_smoke\":{\"k"
            + "ind\":\"item\",\"cat\":\"battle\",\"name\":\"Smoke Bomb\",\"escape\":true,\"price\":25,\"rar\":0},\"i_bomb\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Fire Bomb\",\"dmg\":70,\"t"
            + "ype\":\"fire\",\"to\":\"all\",\"price\":35,\"rar\":1},\"i_icecrystal\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Ice Crystal\",\"dmg\":110,\"type\":\"ice\",\"to\":\"one\",\"price\""
            + ":35,\"rar\":1},\"i_thunderstone\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Thunder Stone\",\"dmg\":110,\"type\":\"thunder\",\"to\":\"one\",\"price\":35,\"rar\":1},\"i_holywa"
            + "ter\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Holy Water\",\"dmg\":140,\"type\":\"light\",\"to\":\"one\",\"price\":45,\"rar\":1},\"i_tonic\":{\"kind\":\"item\",\"cat\":\"battle\""
            + ",\"name\":\"Haste Tonic\",\"buff\":\"spd\",\"pow\":1.5,\"price\":30,\"rar\":1},\"i_ironskin\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Iron Skin\",\"buff\":\"def\",\"pow\":1.5,"
            + "\"price\":30,\"rar\":1},\"i_dragonfire\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Dragon Fire\",\"dmg\":400,\"type\":\"fire\",\"to\":\"all\",\"price\":0,\"rar\":4},\"i_starfal"
            + "l\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Starfall\",\"dmg\":900,\"type\":\"light\",\"to\":\"all\",\"price\":0,\"rar\":5},\"m_gel\":{\"kind\":\"mat\",\"cat\":\"mat\",\"name\":\"Sl"
            + "ime Gel\",\"price\":0,\"rar\":0},\"m_fang\":{\"kind\":\"mat\",\"cat\":\"mat\",\"name\":\"Beast Fang\",\"price\":0,\"rar\":0},\"m_feather\":{\"kind\":\"mat\",\"cat\":\"mat\",\"name\":\"Fe"
            + "ather\",\"price\":0,\"rar\":0},\"m_bone\":{\"kind\":\"mat\",\"cat\":\"mat\",\"name\":\"Bone Shard\",\"price\":0,\"rar\":0},\"m_ore\":{\"kind\":\"mat\",\"cat\":\"mat\",\"name\":\"Iron Ore"
            + "\",\"price\":0,\"rar\":1},\"m_ecto\":{\"kind\":\"mat\",\"cat\":\"mat\",\"name\":\"Ectoplasm\",\"price\":0,\"rar\":1},\"m_scale\":{\"kind\":\"mat\",\"cat\":\"mat\",\"name\":\"Sea Scale\",\""
            + "price\":0,\"rar\":1},\"m_crystal\":{\"kind\":\"mat\",\"cat\":\"mat\",\"name\":\"Mana Crystal\",\"price\":0,\"rar\":2},\"m_dust\":{\"kind\":\"mat\",\"cat\":\"mat\",\"name\":\"Arcane Dus"
            + "t\",\"price\":0,\"rar\":2},\"m_heart\":{\"kind\":\"mat\",\"cat\":\"mat\",\"name\":\"Monster Heart\",\"price\":0,\"rar\":3},\"m_dragon\":{\"kind\":\"mat\",\"cat\":\"mat\",\"name\":\"Drago"
            + "n Scale\",\"price\":0,\"rar\":4},\"m_star\":{\"kind\":\"mat\",\"cat\":\"mat\",\"name\":\"Star Fragment\",\"price\":0,\"rar\":5},\"m_plume\":{\"kind\":\"mat\",\"cat\":\"mat\",\"name\":\"P"
            + "hoenix Plume\",\"price\":0,\"rar\":5},\"w_mythril\":{\"kind\":\"weapon\",\"type\":\"sword\",\"name\":\"Mythril Sword\",\"atk\":30,\"price\":0,\"rar\":3},\"w_excal\":{\"kind\":\"wea"
            + "pon\",\"type\":\"sword\",\"name\":\"Excalibur\",\"atk\":46,\"elem\":\"light\",\"price\":0,\"rar\":5},\"w_titanaxe\":{\"kind\":\"weapon\",\"type\":\"axe\",\"name\":\"Titan Axe\",\"atk\":"
            + "34,\"price\":0,\"rar\":3},\"w_gungnir\":{\"kind\":\"weapon\",\"type\":\"spear\",\"name\":\"Gungnir\",\"atk\":40,\"elem\":\"thunder\",\"price\":0,\"rar\":4},\"w_kunai\":{\"kind\":\"wea"
            + "pon\",\"type\":\"dagger\",\"name\":\"Shadow Kunai\",\"atk\":28,\"elem\":\"dark\",\"price\":0,\"rar\":3},\"w_moonbow\":{\"kind\":\"weapon\",\"type\":\"bow\",\"name\":\"Moonbow\",\"atk\":"
            + "36,\"elem\":\"light\",\"price\":0,\"rar\":4},\"w_archstaff\":{\"kind\":\"weapon\",\"type\":\"staff\",\"name\":\"Archmage Staff\",\"atk\":10,\"mag\":28,\"price\":0,\"rar\":4},\"w_ygg"
            + "drasil\":{\"kind\":\"weapon\",\"type\":\"staff\",\"name\":\"Yggdrasil Staff\",\"atk\":12,\"mag\":40,\"elem\":\"wind\",\"price\":0,\"rar\":5},\"a_mythril\":{\"kind\":\"armor\",\"name\""
            + ":\"Mythril Mail\",\"def\":26,\"mdef\":14,\"price\":0,\"rar\":3},\"a_dragon\":{\"kind\":\"armor\",\"name\":\"Dragon Mail\",\"def\":34,\"mdef\":22,\"price\":0,\"rar\":4},\"a_celesti"
            + "al\":{\"kind\":\"armor\",\"name\":\"Celestial Robe\",\"def\":22,\"mdef\":42,\"price\":0,\"rar\":5}},\"skills\":{\"t_wall\":{\"name\":\"Shield Wall\",\"kind\":\"buff\",\"stat\":\"def\""
            + ",\"pow\":1.4,\"sp\":10,\"to\":\"party\"},\"t_unbreak\":{\"name\":\"Unbreakable\",\"kind\":\"buff\",\"stat\":\"def\",\"pow\":2.2,\"sp\":14,\"to\":\"self\"},\"t_reckless\":{\"name\":\"Rec"
            + "kless Swing\",\"kind\":\"hit\",\"type\":\"axe\",\"pow\":2.6,\"sp\":10,\"to\":\"one\"},\"t_rampage\":{\"name\":\"Rampage\",\"kind\":\"hit\",\"pow\":0.8,\"sp\":16,\"to\":\"rnd\",\"hits\":4}"
            + ",\"t_breaker\":{\"name\":\"Shield Breaker\",\"kind\":\"hit\",\"pow\":1.2,\"sp\":8,\"to\":\"one\",\"brk\":2},\"t_blades\":{\"name\":\"Thousand Blades\",\"kind\":\"hit\",\"pow\":1.4,\"s"
            + "p\":18,\"to\":\"all\"},\"t_flamewall\":{\"name\":\"Flame Wall\",\"kind\":\"magic\",\"type\":\"fire\",\"pow\":1.0,\"sp\":12,\"to\":\"all\",\"st\":\"burn\",\"ch\":0.3},\"t_inferno\":{\"nam"
            + "e\":\"Inferno\",\"kind\":\"magic\",\"type\":\"fire\",\"pow\":2.0,\"sp\":24,\"to\":\"all\",\"st\":\"burn\",\"ch\":0.5},\"t_frostlance\":{\"name\":\"Frost Lance\",\"kind\":\"magic\",\"type"
            + "\":\"ice\",\"pow\":1.8,\"sp\":10,\"to\":\"one\",\"st\":\"freeze\",\"ch\":0.3},\"t_zero\":{\"name\":\"Absolute Zero\",\"kind\":\"magic\",\"type\":\"ice\",\"pow\":1.6,\"sp\":22,\"to\":\"all\""
            + ",\"st\":\"freeze\",\"ch\":0.3},\"t_chain\":{\"name\":\"Chain Lightning\",\"kind\":\"magic\",\"type\":\"thunder\",\"pow\":1.1,\"sp\":12,\"to\":\"all\",\"st\":\"stun\",\"ch\":0.15},\"t_te"
            + "mpest\":{\"name\":\"Tempest\",\"kind\":\"magic\",\"type\":\"wind\",\"pow\":1.9,\"sp\":22,\"to\":\"all\",\"st\":\"stun\",\"ch\":0.2},\"t_backstab\":{\"name\":\"Backstab\",\"kind\":\"hit\","
            + "\"type\":\"dagger\",\"pow\":2.4,\"sp\":10,\"to\":\"one\"},\"t_deathmark\":{\"name\":\"Death Mark\",\"kind\":\"hit\",\"type\":\"dagger\",\"pow\":3.0,\"sp\":18,\"to\":\"one\",\"st\":\"poiso"
            + "n\",\"ch\":1},\"t_piercer\":{\"name\":\"Piercing Arrow\",\"kind\":\"hit\",\"type\":\"bow\",\"pow\":2.0,\"sp\":10,\"to\":\"one\",\"brk\":2},\"t_arrowstorm\":{\"name\":\"Arrow Storm\",\""
            + "kind\":\"hit\",\"type\":\"bow\",\"pow\":0.7,\"sp\":16,\"to\":\"rnd\",\"hits\":5},\"t_mug\":{\"name\":\"Mug\",\"kind\":\"steal\",\"type\":\"dagger\",\"pow\":1.2,\"sp\":6,\"to\":\"one\"},\"t_s"
            + "mokescreen\":{\"name\":\"Smoke Screen\",\"kind\":\"status\",\"sp\":12,\"to\":\"all\",\"st\":\"blind\",\"ch\":0.8},\"t_regen\":{\"name\":\"Regen\",\"kind\":\"heal\",\"pow\":0.8,\"sp\":10"
            + ",\"to\":\"party\"},\"t_holynova\":{\"name\":\"Holy Nova\",\"kind\":\"magic\",\"type\":\"light\",\"pow\":1.8,\"sp\":20,\"to\":\"all\"},\"t_smite\":{\"name\":\"Smite\",\"kind\":\"hit\",\"ty"
            + "pe\":\"light\",\"pow\":1.8,\"sp\":8,\"to\":\"one\"},\"t_judgment\":{\"name\":\"Judgment\",\"kind\":\"hit\",\"type\":\"light\",\"pow\":1.5,\"sp\":18,\"to\":\"all\"},\"t_blessmag\":{\"name"
            + "\":\"Inspire\",\"kind\":\"buff\",\"stat\":\"mag\",\"pow\":1.4,\"sp\":10,\"to\":\"party\"},\"t_resurrect\":{\"name\":\"Resurrection\",\"kind\":\"revive\",\"pow\":1.0,\"sp\":28,\"to\":\"pa"
            + "rty\"},\"c_holyblade\":{\"name\":\"Holy Blade\",\"kind\":\"hit\",\"type\":\"light\",\"pow\":2.4,\"sp\":14,\"to\":\"one\"},\"c_dragonjump\":{\"name\":\"Dragon Jump\",\"kind\":\"hit\",\""
            + "type\":\"spear\",\"pow\":3.0,\"sp\":16,\"to\":\"one\"},\"c_ultima\":{\"name\":\"Ultima\",\"kind\":\"magic\",\"type\":\"dark\",\"pow\":2.6,\"sp\":30,\"to\":\"all\"},\"c_dualcast\":{\"name"
            + "\":\"Dual Cast\",\"kind\":\"magic\",\"type\":\"fire,ice\",\"pow\":1.3,\"sp\":18,\"to\":\"one\"},\"c_shadowclone\":{\"name\":\"Shadow Clone\",\"kind\":\"hit\",\"type\":\"dagger\",\"pow\""
            + ":0.9,\"sp\":14,\"to\":\"one\",\"hits\":4},\"c_headshot\":{\"name\":\"Headshot\",\"kind\":\"hit\",\"type\":\"bow\",\"pow\":3.2,\"sp\":16,\"to\":\"one\",\"st\":\"stun\",\"ch\":0.5},\"c_sain"
            + "tlight\":{\"name\":\"Saint's Light\",\"kind\":\"heal\",\"pow\":2.5,\"sp\":24,\"to\":\"party\"},\"c_chakra\":{\"name\":\"Chakra Fist\",\"kind\":\"hit\",\"type\":\"fist\",\"pow\":2.2,\"s"
            + "p\":10,\"to\":\"one\",\"hits\":2}},\"trees\":{\"warrior\":{\"branches\":[\"Guardian\",\"Berserker\",\"Weapon Master\"],\"nodes\":[{\"id\":\"w_g1\",\"name\":\"Iron Body\",\"b\":0,\"bo"
            + "nus\":{\"def\":0.1}},{\"id\":\"w_g2\",\"name\":\"Shield Wall\",\"b\":0,\"skill\":\"t_wall\",\"need\":\"w_g1\"},{\"id\":\"w_g3\",\"name\":\"Bulwark\",\"b\":0,\"bonus\":{\"hp\":0.15},\"nee"
            + "d\":\"w_g2\"},{\"id\":\"w_g4\",\"name\":\"Unbreakable\",\"b\":0,\"skill\":\"t_unbreak\",\"need\":\"w_g3\"},{\"id\":\"w_b1\",\"name\":\"Might\",\"b\":1,\"bonus\":{\"atk\":0.1}},{\"id\":\"w_"
            + "b2\",\"name\":\"Reckless Swing\",\"b\":1,\"skill\":\"t_reckless\",\"need\":\"w_b1\"},{\"id\":\"w_b3\",\"name\":\"Bloodlust\",\"b\":1,\"bonus\":{\"atk\":0.1,\"spd\":0.1},\"need\":\"w_b2"
            + "\"},{\"id\":\"w_b4\",\"name\":\"Rampage\",\"b\":1,\"skill\":\"t_rampage\",\"need\":\"w_b3\"},{\"id\":\"w_m1\",\"name\":\"Precision\",\"b\":2,\"bonus\":{\"spd\":0.1}},{\"id\":\"w_m2\",\"nam"
            + "e\":\"Shield Breaker\",\"b\":2,\"skill\":\"t_breaker\",\"need\":\"w_m1\"},{\"id\":\"w_m3\",\"name\":\"Arsenal\",\"b\":2,\"bonus\":{\"atk\":0.05,\"def\":0.05},\"need\":\"w_m2\"},{\"id\":"
            + "\"w_m4\",\"name\":\"Thousand Blades\",\"b\":2,\"skill\":\"t_blades\",\"need\":\"w_m3\"}]},\"mage\":{\"branches\":[\"Pyromancer\",\"Cryomancer\",\"Stormcaller\"],\"nodes\":[{\"id\":"
            + "\"m_p1\",\"name\":\"Kindling\",\"b\":0,\"bonus\":{\"mag\":0.08}},{\"id\":\"m_p2\",\"name\":\"Flame Wall\",\"b\":0,\"skill\":\"t_flamewall\",\"need\":\"m_p1\"},{\"id\":\"m_p3\",\"name\":\""
            + "Fire Heart\",\"b\":0,\"bonus\":{\"mag\":0.1},\"need\":\"m_p2\"},{\"id\":\"m_p4\",\"name\":\"Inferno\",\"b\":0,\"skill\":\"t_inferno\",\"need\":\"m_p3\"},{\"id\":\"m_c1\",\"name\":\"Frost"
            + " Ward\",\"b\":1,\"bonus\":{\"mdef\":0.1}},{\"id\":\"m_c2\",\"name\":\"Frost Lance\",\"b\":1,\"skill\":\"t_frostlance\",\"need\":\"m_c1\"},{\"id\":\"m_c3\",\"name\":\"Deep Focus\",\"b\":"
            + "1,\"bonus\":{\"sp\":0.15},\"need\":\"m_c2\"},{\"id\":\"m_c4\",\"name\":\"Absolute Zero\",\"b\":1,\"skill\":\"t_zero\",\"need\":\"m_c3\"},{\"id\":\"m_s1\",\"name\":\"Quicken\",\"b\":2,\"bo"
            + "nus\":{\"spd\":0.1}},{\"id\":\"m_s2\",\"name\":\"Chain Lightning\",\"b\":2,\"skill\":\"t_chain\",\"need\":\"m_s1\"},{\"id\":\"m_s3\",\"name\":\"Storm Mind\",\"b\":2,\"bonus\":{\"mag\":0"
            + ".08},\"need\":\"m_s2\"},{\"id\":\"m_s4\",\"name\":\"Tempest\",\"b\":2,\"skill\":\"t_tempest\",\"need\":\"m_s3\"}]},\"thief\":{\"branches\":[\"Assassin\",\"Ranger\",\"Trickster\"],\"no"
            + "des\":[{\"id\":\"t_a1\",\"name\":\"Sharp Edge\",\"b\":0,\"bonus\":{\"atk\":0.08}},{\"id\":\"t_a2\",\"name\":\"Backstab\",\"b\":0,\"skill\":\"t_backstab\",\"need\":\"t_a1\"},{\"id\":\"t_a"
            + "3\",\"name\":\"Shadow Step\",\"b\":0,\"bonus\":{\"spd\":0.1},\"need\":\"t_a2\"},{\"id\":\"t_a4\",\"name\":\"Death Mark\",\"b\":0,\"skill\":\"t_deathmark\",\"need\":\"t_a3\"},{\"id\":\"t_"
            + "r1\",\"name\":\"Steady Aim\",\"b\":1,\"bonus\":{\"atk\":0.05,\"spd\":0.05}},{\"id\":\"t_r2\",\"name\":\"Piercing Arrow\",\"b\":1,\"skill\":\"t_piercer\",\"need\":\"t_r1\"},{\"id\":\"t_"
            + "r3\",\"name\":\"Hawk Eye\",\"b\":1,\"bonus\":{\"atk\":0.1},\"need\":\"t_r2\"},{\"id\":\"t_r4\",\"name\":\"Arrow Storm\",\"b\":1,\"skill\":\"t_arrowstorm\",\"need\":\"t_r3\"},{\"id\":\"t_"
            + "t1\",\"name\":\"Nimble\",\"b\":2,\"bonus\":{\"spd\":0.1}},{\"id\":\"t_t2\",\"name\":\"Mug\",\"b\":2,\"skill\":\"t_mug\",\"need\":\"t_t1\"},{\"id\":\"t_t3\",\"name\":\"Tough Luck\",\"b\":2,\""
            + "bonus\":{\"hp\":0.1},\"need\":\"t_t2\"},{\"id\":\"t_t4\",\"name\":\"Smoke Screen\",\"b\":2,\"skill\":\"t_smokescreen\",\"need\":\"t_t3\"}]},\"cleric\":{\"branches\":[\"Saint\",\"Temp"
            + "lar\",\"Oracle\"],\"nodes\":[{\"id\":\"c_s1\",\"name\":\"Grace\",\"b\":0,\"bonus\":{\"mag\":0.08}},{\"id\":\"c_s2\",\"name\":\"Regen\",\"b\":0,\"skill\":\"t_regen\",\"need\":\"c_s1\"},{\"i"
            + "d\":\"c_s3\",\"name\":\"Halo\",\"b\":0,\"bonus\":{\"mdef\":0.1},\"need\":\"c_s2\"},{\"id\":\"c_s4\",\"name\":\"Holy Nova\",\"b\":0,\"skill\":\"t_holynova\",\"need\":\"c_s3\"},{\"id\":\"c_t"
            + "1\",\"name\":\"Zeal\",\"b\":1,\"bonus\":{\"atk\":0.1,\"def\":0.05}},{\"id\":\"c_t2\",\"name\":\"Smite\",\"b\":1,\"skill\":\"t_smite\",\"need\":\"c_t1\"},{\"id\":\"c_t3\",\"name\":\"Faith A"
            + "rmor\",\"b\":1,\"bonus\":{\"hp\":0.15},\"need\":\"c_t2\"},{\"id\":\"c_t4\",\"name\":\"Judgment\",\"b\":1,\"skill\":\"t_judgment\",\"need\":\"c_t3\"},{\"id\":\"c_o1\",\"name\":\"Clarity\","
            + "\"b\":2,\"bonus\":{\"sp\":0.15}},{\"id\":\"c_o2\",\"name\":\"Inspire\",\"b\":2,\"skill\":\"t_blessmag\",\"need\":\"c_o1\"},{\"id\":\"c_o3\",\"name\":\"Foresight\",\"b\":2,\"bonus\":{\"spd"
            + "\":0.08},\"need\":\"c_o2\"},{\"id\":\"c_o4\",\"name\":\"Resurrection\",\"b\":2,\"skill\":\"t_resurrect\",\"need\":\"c_o3\"}]}},\"classes\":{\"warrior\":[{\"id\":\"paladin\",\"name\":\""
            + "Paladin\",\"bonus\":{\"hp\":0.2,\"def\":0.15},\"skill\":\"c_holyblade\",\"about\":\"Holy knight: tough, strikes with light\"},{\"id\":\"dragoon\",\"name\":\"Dragoon\",\"bonus"
            + "\":{\"atk\":0.2,\"spd\":0.1},\"skill\":\"c_dragonjump\",\"about\":\"Leaps from the sky with a spear\"}],\"mage\":[{\"id\":\"archmage\",\"name\":\"Archmage\",\"bonus\":{\"mag\":0"
            + ".25},\"skill\":\"c_ultima\",\"about\":\"The strongest magic of all\"},{\"id\":\"sage\",\"name\":\"Sage\",\"bonus\":{\"mag\":0.12,\"sp\":0.3},\"skill\":\"c_dualcast\",\"about\":\"C"
            + "asts two elements at once\"}],\"thief\":[{\"id\":\"ninja\",\"name\":\"Ninja\",\"bonus\":{\"spd\":0.2,\"atk\":0.1},\"skill\":\"c_shadowclone\",\"about\":\"Strikes four times f"
            + "rom the shadows\"},{\"id\":\"sniper\",\"name\":\"Sniper\",\"bonus\":{\"atk\":0.2},\"skill\":\"c_headshot\",\"about\":\"One perfect shot\"}],\"cleric\":[{\"id\":\"saint\",\"name\":"
            + "\"Saint\",\"bonus\":{\"mag\":0.15,\"mdef\":0.2},\"skill\":\"c_saintlight\",\"about\":\"Heals the whole party greatly\"},{\"id\":\"monk\",\"name\":\"Monk\",\"bonus\":{\"atk\":0.25"
            + ",\"hp\":0.1},\"skill\":\"c_chakra\",\"about\":\"Fights with bare fists\"}]},\"drops\":{\"wild\":[\"m_fang\",\"m_feather\",\"m_gel\"],\"town\":[\"m_ore\",\"m_gel\",\"m_fang\"],\"sp"
            + "irit\":[\"m_bone\",\"m_ecto\"],\"sea\":[\"m_scale\",\"m_gel\"],\"boss\":[\"m_heart\",\"m_crystal\"]},\"rarity\":[\"Normal\",\"Uncommon\",\"Rare\",\"Unique\",\"Legendary\",\"Mythical\",\"God\""
            + "]}";

    static final String[] AREAS = {"wild", "town", "spirit", "sea"}, BOSSES = {"dragon", "kraken", "lich", "titan", "chimera"};
    static final int MOVE_STEPS = 500, MOVE_KM = 1, MAX_READY = 6, EXPLORES = 3, SUMMONS = 3;

    /** v0.15: seal card tiers, more items and gear, more monsters and six new lands (IN, TH, RU, BR, AU, FR). */
    private static final String CATALOG3 = ""
            + "{\"shop\":{\"i_seal\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Seal Card\",\"seal\":1,\"price\":30,\"rar\":0,\"d\":\"Seals a weakened monster into a card. The weaker i"
            + "t is, the better the chance\"},\"i_seal2\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Great Seal Card\",\"seal\":1.6,\"price\":90,\"rar\":1,\"d\":\"A stronger seal: a m"
            + "uch better chance than a Seal Card\"},\"i_seal3\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Ultra Seal Card\",\"seal\":2.5,\"price\":220,\"rar\":2,\"d\":\"The stronges"
            + "t seal you can buy: seals most weakened monsters\"},\"i_seal4\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Master Seal Card\",\"seal\":99,\"price\":0,\"rar\":4,\"d\":\""
            + "Never fails on any monster but a boss. Only found as treasure\"},\"i_xpotion\":{\"kind\":\"item\",\"cat\":\"heal\",\"name\":\"X-Potion\",\"heal\":600,\"price\":0,\"rar\":2"
            + "},\"i_turbo\":{\"kind\":\"item\",\"cat\":\"heal\",\"name\":\"Turbo Ether\",\"sp\":200,\"price\":0,\"rar\":2},\"i_galegem\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Gale Gem\",\""
            + "dmg\":75,\"type\":\"wind\",\"to\":\"all\",\"price\":35,\"rar\":1},\"i_shadoworb\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Shadow Orb\",\"dmg\":140,\"type\":\"dark\",\"to\":\"one"
            + "\",\"price\":45,\"rar\":1},\"i_focus\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Focus Charm\",\"buff\":\"mag\",\"pow\":1.5,\"price\":30,\"rar\":1},\"i_herodrink\":{\"kind\":\"i"
            + "tem\",\"cat\":\"battle\",\"name\":\"Hero Drink\",\"buff\":\"atk\",\"pow\":1.6,\"price\":0,\"rar\":2},\"i_barrier\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Barrier Scroll\",\"b"
            + "uff\":\"mdef\",\"pow\":1.5,\"price\":30,\"rar\":1},\"w_rapier\":{\"kind\":\"weapon\",\"type\":\"sword\",\"name\":\"Silver Rapier\",\"atk\":16,\"price\":280,\"rar\":1,\"cat\":\"gear\"}"
            + ",\"w_masamune\":{\"kind\":\"weapon\",\"type\":\"sword\",\"name\":\"Masamune\",\"atk\":40,\"elem\":\"wind\",\"price\":0,\"rar\":4,\"cat\":\"gear\"},\"w_waraxe\":{\"kind\":\"weapon\",\"ty"
            + "pe\":\"axe\",\"name\":\"War Axe\",\"atk\":21,\"price\":480,\"rar\":1,\"cat\":\"gear\"},\"w_trident\":{\"kind\":\"weapon\",\"type\":\"spear\",\"name\":\"Sea Trident\",\"atk\":18,\"elem\""
            + ":\"ice\",\"price\":420,\"rar\":1,\"cat\":\"gear\"},\"w_viper\":{\"kind\":\"weapon\",\"type\":\"dagger\",\"name\":\"Viper Fang\",\"atk\":15,\"elem\":\"dark\",\"price\":300,\"rar\":1,\"ca"
            + "t\":\"gear\"},\"w_hunterbow\":{\"kind\":\"weapon\",\"type\":\"bow\",\"name\":\"Hunter's Bow\",\"atk\":13,\"price\":240,\"rar\":0,\"cat\":\"gear\"},\"w_flamerod\":{\"kind\":\"weapon\","
            + "\"type\":\"staff\",\"name\":\"Flame Rod\",\"atk\":7,\"mag\":13,\"elem\":\"fire\",\"price\":420,\"rar\":1,\"cat\":\"gear\"},\"w_ragnarok\":{\"kind\":\"weapon\",\"type\":\"axe\",\"name\":\""
            + "Ragnarok\",\"atk\":48,\"elem\":\"fire\",\"price\":0,\"rar\":5,\"cat\":\"gear\"},\"a_scale\":{\"kind\":\"armor\",\"name\":\"Scale Mail\",\"def\":15,\"mdef\":7,\"price\":380,\"rar\":1,\""
            + "cat\":\"gear\"},\"a_shadow\":{\"kind\":\"armor\",\"name\":\"Shadow Garb\",\"def\":12,\"mdef\":12,\"price\":480,\"rar\":1,\"cat\":\"gear\"},\"a_genji\":{\"kind\":\"armor\",\"name\":\"Ge"
            + "nji Armor\",\"def\":30,\"mdef\":28,\"price\":0,\"rar\":4,\"cat\":\"gear\"},\"m_silk\":{\"kind\":\"mat\",\"cat\":\"mat\",\"name\":\"Spider Silk\",\"price\":0,\"rar\":0},\"m_feather2\":"
            + "{\"kind\":\"mat\",\"cat\":\"mat\",\"name\":\"Phoenix Feather\",\"price\":0,\"rar\":3}},\"monsters\":{\"spider\":{\"name\":\"Cave Spider\",\"e\":\"\",\"area\":\"wild\",\"hp\":55,\"atk\":1"
            + "2,\"mag\":2,\"def\":6,\"spd\":13,\"weak\":[\"fire\",\"sword\"],\"sh\":2},\"webqueen\":{\"name\":\"Web Queen\",\"e\":\"\",\"area\":\"wild\",\"hp\":130,\"atk\":15,\"mag\":10,\"def\":10,\"sp"
            + "d\":10,\"weak\":[\"fire\",\"axe\"],\"sh\":4},\"beetle\":{\"name\":\"Beetle Knight\",\"e\":\"\",\"area\":\"wild\",\"hp\":90,\"atk\":14,\"mag\":0,\"def\":18,\"spd\":6,\"weak\":[\"thunder\","
            + "\"axe\"],\"sh\":3},\"harpy\":{\"name\":\"Harpy\",\"e\":\"\",\"area\":\"wild\",\"hp\":70,\"atk\":13,\"mag\":6,\"def\":6,\"spd\":15,\"weak\":[\"bow\",\"thunder\"],\"sh\":2},\"orc\":{\"name\":\""
            + "Orc Brute\",\"e\":\"\",\"area\":\"wild\",\"hp\":120,\"atk\":17,\"mag\":0,\"def\":10,\"spd\":7,\"weak\":[\"spear\",\"ice\"],\"sh\":3},\"wisp\":{\"name\":\"Will-o'-wisp\",\"e\":\"\",\"area\":"
            + "\"spirit\",\"hp\":45,\"atk\":4,\"mag\":14,\"def\":4,\"spd\":16,\"weak\":[\"ice\",\"staff\"],\"sh\":2},\"wight\":{\"name\":\"Barrow Wight\",\"e\":\"\",\"area\":\"spirit\",\"hp\":100,\"atk\""
            + ":12,\"mag\":12,\"def\":10,\"spd\":8,\"weak\":[\"light\",\"fire\"],\"sh\":3},\"necro\":{\"name\":\"Necromancer\",\"e\":\"\",\"area\":\"spirit\",\"hp\":95,\"atk\":6,\"mag\":18,\"def\":8,\"s"
            + "pd\":10,\"weak\":[\"light\",\"dagger\"],\"sh\":3},\"gargoyle\":{\"name\":\"Gargoyle\",\"e\":\"\",\"area\":\"town\",\"hp\":110,\"atk\":15,\"mag\":4,\"def\":20,\"spd\":8,\"weak\":[\"axe\",\""
            + "thunder\"],\"sh\":3},\"cultist\":{\"name\":\"Cultist\",\"e\":\"\",\"area\":\"town\",\"hp\":75,\"atk\":9,\"mag\":14,\"def\":6,\"spd\":11,\"weak\":[\"light\",\"sword\"],\"sh\":2},\"kobold\""
            + ":{\"name\":\"Kobold\",\"e\":\"\",\"area\":\"town\",\"hp\":50,\"atk\":11,\"mag\":0,\"def\":6,\"spd\":12,\"weak\":[\"sword\",\"fire\"],\"sh\":2},\"drowned\":{\"name\":\"Drowned One\",\"e\":\""
            + "\",\"area\":\"sea\",\"hp\":85,\"atk\":13,\"mag\":8,\"def\":8,\"spd\":8,\"weak\":[\"thunder\",\"fire\"],\"sh\":3},\"rakshasa\":{\"name\":\"Rakshasa\",\"e\":\"\",\"area\":\"wild\",\"hp\":160,"
            + "\"atk\":18,\"mag\":14,\"def\":12,\"spd\":12,\"weak\":[\"light\",\"bow\"],\"sh\":4,\"region\":\"IN\"},\"naga\":{\"name\":\"Naga\",\"e\":\"\",\"area\":\"sea\",\"hp\":150,\"atk\":15,\"mag\":15,"
            + "\"def\":12,\"spd\":10,\"weak\":[\"thunder\",\"axe\"],\"sh\":4,\"region\":\"IN\"},\"garuda\":{\"name\":\"Garuda\",\"e\":\"\",\"area\":\"wild\",\"hp\":150,\"atk\":17,\"mag\":10,\"def\":10,\"s"
            + "pd\":16,\"weak\":[\"ice\",\"bow\"],\"sh\":4,\"region\":\"TH\"},\"krasue\":{\"name\":\"Krasue\",\"e\":\"\",\"area\":\"spirit\",\"hp\":120,\"atk\":10,\"mag\":17,\"def\":8,\"spd\":13,\"weak\":"
            + "[\"light\",\"fire\"],\"sh\":4,\"region\":\"TH\"},\"babayaga\":{\"name\":\"Baba Yaga\",\"e\":\"\",\"area\":\"spirit\",\"hp\":160,\"atk\":10,\"mag\":19,\"def\":12,\"spd\":9,\"weak\":[\"fire"
            + "\",\"light\"],\"sh\":4,\"region\":\"RU\"},\"domovoi\":{\"name\":\"Domovoi\",\"e\":\"\",\"area\":\"town\",\"hp\":110,\"atk\":14,\"mag\":10,\"def\":12,\"spd\":11,\"weak\":[\"fire\",\"dagger\""
            + "],\"sh\":3,\"region\":\"RU\"},\"curupira\":{\"name\":\"Curupira\",\"e\":\"\",\"area\":\"wild\",\"hp\":130,\"atk\":15,\"mag\":12,\"def\":10,\"spd\":15,\"weak\":[\"fire\",\"axe\"],\"sh\":4,\""
            + "region\":\"BR\"},\"boitata\":{\"name\":\"Boitata\",\"e\":\"\",\"area\":\"wild\",\"hp\":150,\"atk\":12,\"mag\":18,\"def\":10,\"spd\":12,\"weak\":[\"ice\",\"spear\"],\"sh\":4,\"region\":\"BR"
            + "\"},\"bunyip\":{\"name\":\"Bunyip\",\"e\":\"\",\"area\":\"sea\",\"hp\":160,\"atk\":18,\"mag\":8,\"def\":14,\"spd\":8,\"weak\":[\"thunder\",\"spear\"],\"sh\":4,\"region\":\"AU\"},\"yowie\":{"
            + "\"name\":\"Yowie\",\"e\":\"\",\"area\":\"wild\",\"hp\":170,\"atk\":20,\"mag\":0,\"def\":12,\"spd\":9,\"weak\":[\"fire\",\"sword\"],\"sh\":4,\"region\":\"AU\"},\"tarasque\":{\"name\":\"Taras"
            + "que\",\"e\":\"\",\"area\":\"wild\",\"hp\":180,\"atk\":19,\"mag\":8,\"def\":18,\"spd\":7,\"weak\":[\"light\",\"thunder\"],\"sh\":4,\"region\":\"FR\"},\"lougarou\":{\"name\":\"Loup-garou\","
            + "\"e\":\"\",\"area\":\"spirit\",\"hp\":150,\"atk\":19,\"mag\":6,\"def\":10,\"spd\":14,\"weak\":[\"light\",\"fire\"],\"sh\":4,\"region\":\"FR\"}},\"drops\":{\"wild\":[\"m_silk\"]}}"
            ;

    /** v0.15: seven more classes (Archer, Vampire, Tamer, Merchant, Apothecary, Gunner, Businessman), guns and whips, more monsters. */
    private static final String CATALOG4 = ""
            + "{\"jobs\":{\"archer\":{\"name\":\"Archer\",\"hp\":95,\"sp\":40,\"atk\":13,\"def\":8,\"mag\":5,\"mdef\":8,\"spd\":16,\"arms\":[\"bow\"],\"skills\":[[1,\"aim\"],[3,\"volley\"],[6,\"pins"
            + "hot\"],[9,\"huntmark\"]]},\"vampire\":{\"name\":\"Vampire\",\"hp\":105,\"sp\":45,\"atk\":12,\"def\":9,\"mag\":12,\"mdef\":9,\"spd\":13,\"arms\":[\"dagger\",\"staff\"],\"skills\":[[1"
            + ",\"bite\"],[3,\"batswarm\"],[6,\"nightveil\"],[9,\"feast\"]]},\"tamer\":{\"name\":\"Tamer\",\"hp\":110,\"sp\":40,\"atk\":11,\"def\":10,\"mag\":8,\"mdef\":9,\"spd\":11,\"arms\":[\"wh"
            + "ip\",\"spear\"],\"skills\":[[1,\"lash\"],[3,\"bond\"],[6,\"packhowl\"],[9,\"stampede\"]]},\"merchant\":{\"name\":\"Merchant\",\"hp\":105,\"sp\":40,\"atk\":12,\"def\":10,\"mag\":6,"
            + "\"mdef\":9,\"spd\":11,\"arms\":[\"axe\",\"dagger\"],\"skills\":[[1,\"cointoss\"],[3,\"appraise\"],[6,\"goldrush\"],[9,\"jackpot\"]]},\"apothecary\":{\"name\":\"Apothecary\",\"hp"
            + "\":95,\"sp\":55,\"atk\":7,\"def\":8,\"mag\":13,\"mdef\":11,\"spd\":11,\"arms\":[\"staff\",\"dagger\"],\"skills\":[[1,\"brew\"],[3,\"toxicflask\"],[6,\"mist\"],[9,\"panacea\"]]},\"g"
            + "unner\":{\"name\":\"Gunner\",\"hp\":95,\"sp\":40,\"atk\":15,\"def\":8,\"mag\":4,\"mdef\":7,\"spd\":12,\"arms\":[\"gun\"],\"skills\":[[1,\"snipe\"],[3,\"scatter\"],[6,\"flashround\"]"
            + ",[9,\"overdrive\"]]},\"business\":{\"name\":\"Businessman\",\"hp\":100,\"sp\":45,\"atk\":10,\"def\":9,\"mag\":10,\"mdef\":10,\"spd\":12,\"arms\":[\"fist\",\"dagger\"],\"skills\":[["
            + "1,\"invest\"],[3,\"takeover\"],[6,\"bribe\"],[9,\"dividend\"]]},\"smith\":{\"name\":\"Blacksmith\",\"hp\":115,\"sp\":35,\"atk\":14,\"def\":12,\"mag\":4,\"mdef\":8,\"spd\":9,\"arms"
            + "\":[\"hammer\"],\"skills\":[[1,\"forge\"],[3,\"temper\"],[6,\"sunder\"],[9,\"masterwork\"]]}},\"skills\":{\"aim\":{\"name\":\"Aimed Shot\",\"kind\":\"hit\",\"sp\":5,\"to\":\"one\",\""
            + "type\":\"bow\",\"pow\":1.9},\"volley\":{\"name\":\"Volley\",\"kind\":\"hit\",\"sp\":10,\"to\":\"all\",\"type\":\"bow\",\"pow\":0.85},\"pinshot\":{\"name\":\"Pinning Shot\",\"kind\":\"hit"
            + "\",\"sp\":10,\"to\":\"one\",\"type\":\"bow\",\"pow\":1.4,\"st\":\"slow\",\"ch\":0.8},\"huntmark\":{\"name\":\"Hunter's Mark\",\"kind\":\"hit\",\"sp\":14,\"to\":\"one\",\"type\":\"bow\",\"pow"
            + "\":2.2,\"reveal\":true},\"a_eagle\":{\"name\":\"Eagle Dive\",\"kind\":\"hit\",\"sp\":14,\"to\":\"one\",\"type\":\"bow\",\"pow\":2.8},\"a_rain\":{\"name\":\"Thousand Arrows\",\"kind\":"
            + "\"hit\",\"sp\":18,\"to\":\"rnd\",\"type\":\"bow\",\"pow\":0.6,\"hits\":7},\"a_trap\":{\"name\":\"Snare Trap\",\"kind\":\"status\",\"sp\":10,\"to\":\"all\",\"st\":\"stun\",\"ch\":0.45},\"a_w"
            + "ind\":{\"name\":\"Wind Arrow\",\"kind\":\"hit\",\"sp\":12,\"to\":\"all\",\"type\":\"wind\",\"pow\":1.0},\"bite\":{\"name\":\"Blood Bite\",\"kind\":\"hit\",\"sp\":5,\"to\":\"one\",\"type\":\""
            + "dagger\",\"pow\":1.5,\"drain\":true},\"batswarm\":{\"name\":\"Bat Swarm\",\"kind\":\"magic\",\"sp\":10,\"to\":\"all\",\"type\":\"dark\",\"pow\":0.9},\"nightveil\":{\"name\":\"Night V"
            + "eil\",\"kind\":\"buff\",\"sp\":8,\"to\":\"self\",\"stat\":\"spd\",\"pow\":1.6},\"feast\":{\"name\":\"Crimson Feast\",\"kind\":\"magic\",\"sp\":18,\"to\":\"all\",\"type\":\"dark\",\"pow\":1."
            + "1,\"drain\":true},\"v_mist\":{\"name\":\"Mist Form\",\"kind\":\"buff\",\"sp\":10,\"to\":\"self\",\"stat\":\"def\",\"pow\":1.8},\"v_charm\":{\"name\":\"Vampiric Gaze\",\"kind\":\"statu"
            + "s\",\"sp\":10,\"to\":\"one\",\"st\":\"charm\",\"ch\":0.6},\"v_blood\":{\"name\":\"Blood Moon\",\"kind\":\"magic\",\"sp\":16,\"to\":\"all\",\"type\":\"dark\",\"pow\":1.3},\"v_drainall\":{\""
            + "name\":\"Life Siphon\",\"kind\":\"magic\",\"sp\":14,\"to\":\"one\",\"type\":\"dark\",\"pow\":2.0,\"drain\":true},\"lash\":{\"name\":\"Whip Lash\",\"kind\":\"hit\",\"sp\":4,\"to\":\"one\","
            + "\"type\":\"whip\",\"pow\":1.6},\"bond\":{\"name\":\"Beast Bond\",\"kind\":\"heal\",\"sp\":8,\"to\":\"party\",\"pow\":0.9},\"packhowl\":{\"name\":\"Pack Howl\",\"kind\":\"buff\",\"sp\":10"
            + ",\"to\":\"party\",\"stat\":\"atk\",\"pow\":1.35},\"stampede\":{\"name\":\"Stampede\",\"kind\":\"hit\",\"sp\":18,\"to\":\"all\",\"type\":\"whip\",\"pow\":1.3,\"st\":\"stun\",\"ch\":0.3},\"m_"
            + "tame\":{\"name\":\"Tame\",\"kind\":\"status\",\"sp\":10,\"to\":\"one\",\"st\":\"charm\",\"ch\":0.7},\"m_crack\":{\"name\":\"Thunder Crack\",\"kind\":\"hit\",\"sp\":12,\"to\":\"all\",\"type"
            + "\":\"thunder\",\"pow\":1.0},\"m_wild\":{\"name\":\"Call of the Wild\",\"kind\":\"buff\",\"sp\":12,\"to\":\"party\",\"stat\":\"spd\",\"pow\":1.4},\"m_lord\":{\"name\":\"Beast Lord\",\"k"
            + "ind\":\"hit\",\"sp\":20,\"to\":\"rnd\",\"type\":\"whip\",\"pow\":0.8,\"hits\":6},\"cointoss\":{\"name\":\"Coin Toss\",\"kind\":\"hit\",\"sp\":5,\"to\":\"one\",\"type\":\"coin\",\"pow\":1.7}"
            + ",\"appraise\":{\"name\":\"Appraise\",\"kind\":\"hit\",\"sp\":8,\"to\":\"one\",\"type\":\"axe\",\"pow\":1.2,\"reveal\":true},\"goldrush\":{\"name\":\"Gold Rush\",\"kind\":\"steal\",\"sp\""
            + ":10,\"to\":\"all\",\"type\":\"coin\",\"pow\":0.9},\"jackpot\":{\"name\":\"Jackpot\",\"kind\":\"hit\",\"sp\":18,\"to\":\"rnd\",\"type\":\"coin\",\"pow\":0.9,\"hits\":5},\"r_barter\":{\"nam"
            + "e\":\"Hard Bargain\",\"kind\":\"status\",\"sp\":8,\"to\":\"one\",\"st\":\"slow\",\"ch\":0.9},\"r_vault\":{\"name\":\"Iron Vault\",\"kind\":\"buff\",\"sp\":10,\"to\":\"party\",\"stat\":\"de"
            + "f\",\"pow\":1.35},\"r_rich\":{\"name\":\"Money Shower\",\"kind\":\"hit\",\"sp\":14,\"to\":\"all\",\"type\":\"coin\",\"pow\":1.2},\"r_tycoon\":{\"name\":\"Golden Hammer\",\"kind\":\"hit"
            + "\",\"sp\":20,\"to\":\"one\",\"type\":\"axe\",\"pow\":3.0,\"st\":\"stun\",\"ch\":0.5},\"brew\":{\"name\":\"Brew Tonic\",\"kind\":\"heal\",\"sp\":5,\"to\":\"ally\",\"pow\":1.9},\"toxicflask\""
            + ":{\"name\":\"Toxic Flask\",\"kind\":\"magic\",\"sp\":9,\"to\":\"all\",\"type\":\"dark\",\"pow\":0.7,\"poison\":true},\"mist\":{\"name\":\"Healing Mist\",\"kind\":\"heal\",\"sp\":12,\"to"
            + "\":\"party\",\"pow\":1.1},\"panacea\":{\"name\":\"Panacea\",\"kind\":\"cure\",\"sp\":14,\"to\":\"party\",\"pow\":0.8},\"p_acid\":{\"name\":\"Acid Splash\",\"kind\":\"magic\",\"sp\":10,\""
            + "to\":\"one\",\"type\":\"fire\",\"pow\":1.8,\"st\":\"burn\",\"ch\":0.6},\"p_smoke\":{\"name\":\"Sleeping Gas\",\"kind\":\"status\",\"sp\":12,\"to\":\"all\",\"st\":\"sleep\",\"ch\":0.5},\"p_"
            + "elixir\":{\"name\":\"Grand Elixir\",\"kind\":\"heal\",\"sp\":18,\"to\":\"party\",\"pow\":1.7},\"p_bomb\":{\"name\":\"Alchemy Bomb\",\"kind\":\"magic\",\"sp\":18,\"to\":\"all\",\"type\":"
            + "\"fire,ice,thunder\",\"pow\":0.8},\"snipe\":{\"name\":\"Snipe\",\"kind\":\"hit\",\"sp\":6,\"to\":\"one\",\"type\":\"gun\",\"pow\":2.1},\"scatter\":{\"name\":\"Scatter Shot\",\"kind\":\""
            + "hit\",\"sp\":10,\"to\":\"all\",\"type\":\"gun\",\"pow\":0.9},\"flashround\":{\"name\":\"Flash Round\",\"kind\":\"status\",\"sp\":9,\"to\":\"all\",\"st\":\"blind\",\"ch\":0.7},\"overdrive"
            + "\":{\"name\":\"Overdrive\",\"kind\":\"hit\",\"sp\":18,\"to\":\"rnd\",\"type\":\"gun\",\"pow\":0.75,\"hits\":6},\"g_pierce\":{\"name\":\"Armor Piercer\",\"kind\":\"hit\",\"sp\":12,\"to\":\""
            + "one\",\"type\":\"gun\",\"pow\":2.6},\"g_frost\":{\"name\":\"Cryo Round\",\"kind\":\"hit\",\"sp\":12,\"to\":\"one\",\"type\":\"ice\",\"pow\":1.9,\"st\":\"freeze\",\"ch\":0.4},\"g_blast\":{"
            + "\"name\":\"Grenade\",\"kind\":\"hit\",\"sp\":14,\"to\":\"all\",\"type\":\"fire\",\"pow\":1.2,\"st\":\"burn\",\"ch\":0.4},\"g_rail\":{\"name\":\"Rail Shot\",\"kind\":\"hit\",\"sp\":22,\"to\":"
            + "\"all\",\"type\":\"gun,thunder\",\"pow\":1.6},\"invest\":{\"name\":\"Invest\",\"kind\":\"buff\",\"sp\":8,\"to\":\"party\",\"stat\":\"atk\",\"pow\":1.3},\"takeover\":{\"name\":\"Hostile "
            + "Takeover\",\"kind\":\"steal\",\"sp\":10,\"to\":\"one\",\"type\":\"fist\",\"pow\":1.6},\"bribe\":{\"name\":\"Bribe\",\"kind\":\"status\",\"sp\":10,\"to\":\"one\",\"st\":\"charm\",\"ch\":0.75"
            + "},\"dividend\":{\"name\":\"Dividend\",\"kind\":\"heal\",\"sp\":14,\"to\":\"party\",\"pow\":1.2},\"b_merger\":{\"name\":\"Merger\",\"kind\":\"hit\",\"sp\":12,\"to\":\"all\",\"type\":\"fist"
            + "\",\"pow\":1.1},\"b_audit\":{\"name\":\"Audit\",\"kind\":\"hit\",\"sp\":10,\"to\":\"one\",\"type\":\"fist\",\"pow\":1.3,\"reveal\":true},\"b_bonus\":{\"name\":\"Year-end Bonus\",\"kind"
            + "\":\"buff\",\"sp\":12,\"to\":\"party\",\"stat\":\"spd\",\"pow\":1.4},\"b_ipo\":{\"name\":\"Market Crash\",\"kind\":\"magic\",\"sp\":20,\"to\":\"all\",\"type\":\"dark,thunder\",\"pow\":1.3"
            + ",\"st\":\"stun\",\"ch\":0.35},\"c_rangerlord\":{\"name\":\"Storm of Arrows\",\"kind\":\"hit\",\"sp\":20,\"to\":\"rnd\",\"type\":\"bow,wind\",\"pow\":0.8,\"hits\":8},\"c_windwalker\":"
            + "{\"name\":\"Gale Barrage\",\"kind\":\"hit\",\"sp\":16,\"to\":\"all\",\"type\":\"wind\",\"pow\":1.4},\"c_nosferatu\":{\"name\":\"Night Eternal\",\"kind\":\"magic\",\"sp\":22,\"to\":\"all"
            + "\",\"type\":\"dark\",\"pow\":1.5,\"drain\":true},\"c_bloodlord\":{\"name\":\"Blood Sovereign\",\"kind\":\"hit\",\"sp\":18,\"to\":\"one\",\"type\":\"dagger\",\"pow\":3.2,\"drain\":true"
            + "},\"c_beastlord\":{\"name\":\"King of Beasts\",\"kind\":\"hit\",\"sp\":20,\"to\":\"all\",\"type\":\"whip\",\"pow\":1.6,\"st\":\"stun\",\"ch\":0.4},\"c_dragontamer\":{\"name\":\"Dragon"
            + " Call\",\"kind\":\"magic\",\"sp\":22,\"to\":\"all\",\"type\":\"fire\",\"pow\":1.6},\"c_tycoon\":{\"name\":\"Treasure Storm\",\"kind\":\"hit\",\"sp\":20,\"to\":\"rnd\",\"type\":\"coin\",\"p"
            + "ow\":1.0,\"hits\":6},\"c_guildmaster\":{\"name\":\"Guild Army\",\"kind\":\"hit\",\"sp\":18,\"to\":\"all\",\"type\":\"axe\",\"pow\":1.5},\"c_alchemist\":{\"name\":\"Philosopher's St"
            + "one\",\"kind\":\"heal\",\"sp\":22,\"to\":\"party\",\"pow\":2.2},\"c_plague\":{\"name\":\"Plague Cloud\",\"kind\":\"magic\",\"sp\":18,\"to\":\"all\",\"type\":\"dark\",\"pow\":1.0,\"poison"
            + "\":true,\"st\":\"slow\",\"ch\":0.6},\"c_deadeye\":{\"name\":\"Dead Eye\",\"kind\":\"hit\",\"sp\":18,\"to\":\"one\",\"type\":\"gun\",\"pow\":4.0},\"c_artillery\":{\"name\":\"Artillery\","
            + "\"kind\":\"hit\",\"sp\":22,\"to\":\"all\",\"type\":\"gun,fire\",\"pow\":1.7},\"c_ceo\":{\"name\":\"Hostile Empire\",\"kind\":\"hit\",\"sp\":22,\"to\":\"all\",\"type\":\"fist\",\"pow\":1.5,"
            + "\"st\":\"charm\",\"ch\":0.3},\"c_mogul\":{\"name\":\"Golden Parachute\",\"kind\":\"heal\",\"sp\":20,\"to\":\"party\",\"pow\":1.8},\"forge\":{\"name\":\"Forge Strike\",\"kind\":\"hit\","
            + "\"sp\":5,\"to\":\"one\",\"type\":\"hammer\",\"pow\":1.8},\"temper\":{\"name\":\"Temper\",\"kind\":\"buff\",\"sp\":8,\"to\":\"party\",\"stat\":\"def\",\"pow\":1.3},\"sunder\":{\"name\":\"Sun"
            + "der\",\"kind\":\"hit\",\"sp\":10,\"to\":\"one\",\"type\":\"hammer\",\"pow\":1.5,\"brk\":2},\"masterwork\":{\"name\":\"Masterwork\",\"kind\":\"hit\",\"sp\":18,\"to\":\"one\",\"type\":\"hamm"
            + "er\",\"pow\":2.8,\"st\":\"stun\",\"ch\":0.4},\"s_anvil\":{\"name\":\"Anvil Drop\",\"kind\":\"hit\",\"sp\":12,\"to\":\"all\",\"type\":\"hammer\",\"pow\":1.1},\"s_quench\":{\"name\":\"Quen"
            + "ch\",\"kind\":\"heal\",\"sp\":10,\"to\":\"party\",\"pow\":1.0},\"s_spark\":{\"name\":\"Spark Shower\",\"kind\":\"hit\",\"sp\":12,\"to\":\"all\",\"type\":\"fire\",\"pow\":1.0,\"st\":\"burn\""
            + ",\"ch\":0.3},\"s_titan\":{\"name\":\"Titan's Blow\",\"kind\":\"hit\",\"sp\":20,\"to\":\"one\",\"type\":\"hammer\",\"pow\":3.2,\"brk\":3},\"c_legend\":{\"name\":\"Legend's Hammer\",\"k"
            + "ind\":\"hit\",\"sp\":22,\"to\":\"one\",\"type\":\"hammer,light\",\"pow\":3.6,\"brk\":3},\"c_rune\":{\"name\":\"Rune Burst\",\"kind\":\"magic\",\"sp\":20,\"to\":\"all\",\"type\":\"fire,th"
            + "under\",\"pow\":1.5},\"s_flare\":{\"name\":\"Flare\",\"kind\":\"magic\",\"type\":\"fire\",\"pow\":2.4,\"sp\":16,\"to\":\"one\",\"st\":\"burn\",\"ch\":0.4},\"s_firestorm\":{\"name\":\"Fir"
            + "estorm\",\"kind\":\"magic\",\"type\":\"fire\",\"pow\":1.4,\"sp\":18,\"to\":\"all\"},\"s_frostnova\":{\"name\":\"Frost Nova\",\"kind\":\"magic\",\"type\":\"ice\",\"pow\":1.2,\"sp\":16,\"t"
            + "o\":\"all\",\"st\":\"freeze\",\"ch\":0.25},\"s_glacier\":{\"name\":\"Glacier Spike\",\"kind\":\"magic\",\"type\":\"ice\",\"pow\":2.3,\"sp\":14,\"to\":\"one\"},\"s_chainbolt\":{\"name\":"
            + "\"Chain Bolt\",\"kind\":\"magic\",\"type\":\"thunder\",\"pow\":1.2,\"sp\":15,\"to\":\"all\",\"st\":\"stun\",\"ch\":0.2},\"s_judgebolt\":{\"name\":\"Judgment Bolt\",\"kind\":\"magic\",\""
            + "type\":\"thunder\",\"pow\":2.5,\"sp\":18,\"to\":\"one\"},\"s_cyclone\":{\"name\":\"Cyclone\",\"kind\":\"magic\",\"type\":\"wind\",\"pow\":1.4,\"sp\":16,\"to\":\"all\"},\"s_razorwind\":{"
            + "\"name\":\"Razor Wind\",\"kind\":\"magic\",\"type\":\"wind\",\"pow\":0.7,\"sp\":12,\"to\":\"rnd\",\"hits\":4},\"s_radiance\":{\"name\":\"Radiance\",\"kind\":\"magic\",\"type\":\"light\","
            + "\"pow\":1.5,\"sp\":18,\"to\":\"all\"},\"s_darkpulse\":{\"name\":\"Dark Pulse\",\"kind\":\"magic\",\"type\":\"dark\",\"pow\":1.5,\"sp\":18,\"to\":\"all\"},\"s_sleep\":{\"name\":\"Sleep\","
            + "\"kind\":\"status\",\"sp\":10,\"to\":\"all\",\"st\":\"sleep\",\"ch\":0.5},\"s_slow\":{\"name\":\"Slow\",\"kind\":\"status\",\"sp\":8,\"to\":\"one\",\"st\":\"slow\",\"ch\":0.85},\"s_silence\""
            + ":{\"name\":\"Silence\",\"kind\":\"status\",\"sp\":9,\"to\":\"one\",\"st\":\"silence\",\"ch\":0.75},\"s_blind\":{\"name\":\"Darkness\",\"kind\":\"status\",\"sp\":9,\"to\":\"all\",\"st\":\"bl"
            + "ind\",\"ch\":0.6},\"s_protect\":{\"name\":\"Protect\",\"kind\":\"buff\",\"stat\":\"mdef\",\"pow\":1.4,\"sp\":10,\"to\":\"party\"},\"s_berserk\":{\"name\":\"Berserk\",\"kind\":\"buff\",\""
            + "stat\":\"atk\",\"pow\":1.8,\"sp\":8,\"to\":\"self\"},\"s_raise\":{\"name\":\"Raise\",\"kind\":\"revive\",\"pow\":0.4,\"sp\":18,\"to\":\"ally\"},\"s_curaga\":{\"name\":\"Curaga\",\"kind\":"
            + "\"heal\",\"pow\":1.6,\"sp\":20,\"to\":\"party\"}},\"trees\":{\"archer\":{\"branches\":[\"Sharpshooter\",\"Hunter\",\"Windrunner\"],\"nodes\":[{\"id\":\"ar_00\",\"name\":\"Keen Eye\","
            + "\"b\":0,\"bonus\":{\"atk\":0.08}},{\"id\":\"ar_01\",\"name\":\"Eagle Dive\",\"b\":0,\"skill\":\"a_eagle\",\"need\":\"ar_00\"},{\"id\":\"ar_02\",\"name\":\"Steady Hand\",\"b\":0,\"bonus\""
            + ":{\"atk\":0.1},\"need\":\"ar_01\"},{\"id\":\"ar_03\",\"name\":\"Thousand Arrows\",\"b\":0,\"skill\":\"a_rain\",\"need\":\"ar_02\"},{\"id\":\"ar_10\",\"name\":\"Tracker\",\"b\":1,\"bonus"
            + "\":{\"spd\":0.08}},{\"id\":\"ar_11\",\"name\":\"Snare Trap\",\"b\":1,\"skill\":\"a_trap\",\"need\":\"ar_10\"},{\"id\":\"ar_12\",\"name\":\"Survival\",\"b\":1,\"bonus\":{\"hp\":0.1},\"nee"
            + "d\":\"ar_11\"},{\"id\":\"ar_13\",\"name\":\"Hunter's Instinct\",\"b\":1,\"bonus\":{\"atk\":0.08,\"spd\":0.05},\"need\":\"ar_12\"},{\"id\":\"ar_20\",\"name\":\"Light Feet\",\"b\":2,\"bo"
            + "nus\":{\"spd\":0.1}},{\"id\":\"ar_21\",\"name\":\"Wind Arrow\",\"b\":2,\"skill\":\"a_wind\",\"need\":\"ar_20\"},{\"id\":\"ar_22\",\"name\":\"Gale Step\",\"b\":2,\"bonus\":{\"spd\":0.1},"
            + "\"need\":\"ar_21\"},{\"id\":\"ar_23\",\"name\":\"Tailwind\",\"b\":2,\"bonus\":{\"atk\":0.05,\"spd\":0.1},\"need\":\"ar_22\"}]},\"vampire\":{\"branches\":[\"Noble\",\"Beast\",\"Shadow\""
            + "],\"nodes\":[{\"id\":\"va_00\",\"name\":\"Old Blood\",\"b\":0,\"bonus\":{\"hp\":0.1}},{\"id\":\"va_01\",\"name\":\"Vampiric Gaze\",\"b\":0,\"skill\":\"v_charm\",\"need\":\"va_00\"},{\"i"
            + "d\":\"va_02\",\"name\":\"Aristocrat\",\"b\":0,\"bonus\":{\"mag\":0.1},\"need\":\"va_01\"},{\"id\":\"va_03\",\"name\":\"Life Siphon\",\"b\":0,\"skill\":\"v_drainall\",\"need\":\"va_02\"}"
            + ",{\"id\":\"va_10\",\"name\":\"Fangs\",\"b\":1,\"bonus\":{\"atk\":0.1}},{\"id\":\"va_11\",\"name\":\"Mist Form\",\"b\":1,\"skill\":\"v_mist\",\"need\":\"va_10\"},{\"id\":\"va_12\",\"name\":"
            + "\"Thirst\",\"b\":1,\"bonus\":{\"atk\":0.08},\"need\":\"va_11\"},{\"id\":\"va_13\",\"name\":\"Predator\",\"b\":1,\"bonus\":{\"spd\":0.1},\"need\":\"va_12\"},{\"id\":\"va_20\",\"name\":\"Du"
            + "sk\",\"b\":2,\"bonus\":{\"mag\":0.08}},{\"id\":\"va_21\",\"name\":\"Blood Moon\",\"b\":2,\"skill\":\"v_blood\",\"need\":\"va_20\"},{\"id\":\"va_22\",\"name\":\"Eclipse\",\"b\":2,\"bonus\""
            + ":{\"mag\":0.1},\"need\":\"va_21\"},{\"id\":\"va_23\",\"name\":\"Night Lord\",\"b\":2,\"bonus\":{\"mag\":0.08,\"mdef\":0.08},\"need\":\"va_22\"}]},\"tamer\":{\"branches\":[\"Beastmas"
            + "ter\",\"Ranger\",\"Whisperer\"],\"nodes\":[{\"id\":\"ta_00\",\"name\":\"Firm Hand\",\"b\":0,\"bonus\":{\"atk\":0.08}},{\"id\":\"ta_01\",\"name\":\"Tame\",\"b\":0,\"skill\":\"m_tame\",\"n"
            + "eed\":\"ta_00\"},{\"id\":\"ta_02\",\"name\":\"Pack Leader\",\"b\":0,\"bonus\":{\"hp\":0.1},\"need\":\"ta_01\"},{\"id\":\"ta_03\",\"name\":\"Beast Lord\",\"b\":0,\"skill\":\"m_lord\",\"ne"
            + "ed\":\"ta_02\"},{\"id\":\"ta_10\",\"name\":\"Trail Sense\",\"b\":1,\"bonus\":{\"spd\":0.08}},{\"id\":\"ta_11\",\"name\":\"Thunder Crack\",\"b\":1,\"skill\":\"m_crack\",\"need\":\"ta_10"
            + "\"},{\"id\":\"ta_12\",\"name\":\"Hardy\",\"b\":1,\"bonus\":{\"def\":0.1},\"need\":\"ta_11\"},{\"id\":\"ta_13\",\"name\":\"Wild Heart\",\"b\":1,\"bonus\":{\"atk\":0.08},\"need\":\"ta_12\"}"
            + ",{\"id\":\"ta_20\",\"name\":\"Calm Voice\",\"b\":2,\"bonus\":{\"mag\":0.08}},{\"id\":\"ta_21\",\"name\":\"Call of the Wild\",\"b\":2,\"skill\":\"m_wild\",\"need\":\"ta_20\"},{\"id\":\"t"
            + "a_22\",\"name\":\"Kinship\",\"b\":2,\"bonus\":{\"hp\":0.08,\"mdef\":0.08},\"need\":\"ta_21\"},{\"id\":\"ta_23\",\"name\":\"Spirit Bond\",\"b\":2,\"bonus\":{\"sp\":0.15},\"need\":\"ta_2"
            + "2\"}]},\"merchant\":{\"branches\":[\"Trader\",\"Banker\",\"Tycoon\"],\"nodes\":[{\"id\":\"me_00\",\"name\":\"Haggler\",\"b\":0,\"bonus\":{\"spd\":0.06}},{\"id\":\"me_01\",\"name\":\"Ha"
            + "rd Bargain\",\"b\":0,\"skill\":\"r_barter\",\"need\":\"me_00\"},{\"id\":\"me_02\",\"name\":\"Deal Maker\",\"b\":0,\"bonus\":{\"atk\":0.08},\"need\":\"me_01\"},{\"id\":\"me_03\",\"name\""
            + ":\"Golden Hammer\",\"b\":0,\"skill\":\"r_tycoon\",\"need\":\"me_02\"},{\"id\":\"me_10\",\"name\":\"Savings\",\"b\":1,\"bonus\":{\"def\":0.1}},{\"id\":\"me_11\",\"name\":\"Iron Vault\","
            + "\"b\":1,\"skill\":\"r_vault\",\"need\":\"me_10\"},{\"id\":\"me_12\",\"name\":\"Interest\",\"b\":1,\"bonus\":{\"hp\":0.1},\"need\":\"me_11\"},{\"id\":\"me_13\",\"name\":\"Reserves\",\"b\":1"
            + ",\"bonus\":{\"def\":0.08,\"mdef\":0.08},\"need\":\"me_12\"},{\"id\":\"me_20\",\"name\":\"Big Spender\",\"b\":2,\"bonus\":{\"atk\":0.1}},{\"id\":\"me_21\",\"name\":\"Money Shower\",\"b"
            + "\":2,\"skill\":\"r_rich\",\"need\":\"me_20\"},{\"id\":\"me_22\",\"name\":\"Lucky Coin\",\"b\":2,\"bonus\":{\"spd\":0.08},\"need\":\"me_21\"},{\"id\":\"me_23\",\"name\":\"Fortune\",\"b\":2"
            + ",\"bonus\":{\"atk\":0.1},\"need\":\"me_22\"}]},\"apothecary\":{\"branches\":[\"Healer\",\"Poisoner\",\"Alchemist\"],\"nodes\":[{\"id\":\"po_00\",\"name\":\"Herb Lore\",\"b\":0,\"bon"
            + "us\":{\"mag\":0.08}},{\"id\":\"po_01\",\"name\":\"Grand Elixir\",\"b\":0,\"skill\":\"p_elixir\",\"need\":\"po_00\"},{\"id\":\"po_02\",\"name\":\"Gentle Hands\",\"b\":0,\"bonus\":{\"sp\""
            + ":0.15},\"need\":\"po_01\"},{\"id\":\"po_03\",\"name\":\"Remedy Master\",\"b\":0,\"bonus\":{\"mag\":0.1},\"need\":\"po_02\"},{\"id\":\"po_10\",\"name\":\"Toxins\",\"b\":1,\"bonus\":{\"ma"
            + "g\":0.08}},{\"id\":\"po_11\",\"name\":\"Acid Splash\",\"b\":1,\"skill\":\"p_acid\",\"need\":\"po_10\"},{\"id\":\"po_12\",\"name\":\"Fumes\",\"b\":1,\"bonus\":{\"spd\":0.08},\"need\":\"po"
            + "_11\"},{\"id\":\"po_13\",\"name\":\"Sleeping Gas\",\"b\":1,\"skill\":\"p_smoke\",\"need\":\"po_12\"},{\"id\":\"po_20\",\"name\":\"Reagents\",\"b\":2,\"bonus\":{\"mag\":0.1}},{\"id\":\"po"
            + "_21\",\"name\":\"Alchemy Bomb\",\"b\":2,\"skill\":\"p_bomb\",\"need\":\"po_20\"},{\"id\":\"po_22\",\"name\":\"Transmute\",\"b\":2,\"bonus\":{\"mdef\":0.1},\"need\":\"po_21\"},{\"id\":\"p"
            + "o_23\",\"name\":\"Catalyst\",\"b\":2,\"bonus\":{\"mag\":0.12},\"need\":\"po_22\"}]},\"gunner\":{\"branches\":[\"Marksman\",\"Demolition\",\"Gunslinger\"],\"nodes\":[{\"id\":\"gu_00"
            + "\",\"name\":\"Scope\",\"b\":0,\"bonus\":{\"atk\":0.08}},{\"id\":\"gu_01\",\"name\":\"Armor Piercer\",\"b\":0,\"skill\":\"g_pierce\",\"need\":\"gu_00\"},{\"id\":\"gu_02\",\"name\":\"Breat"
            + "h Control\",\"b\":0,\"bonus\":{\"atk\":0.1},\"need\":\"gu_01\"},{\"id\":\"gu_03\",\"name\":\"Rail Shot\",\"b\":0,\"skill\":\"g_rail\",\"need\":\"gu_02\"},{\"id\":\"gu_10\",\"name\":\"Pow"
            + "der\",\"b\":1,\"bonus\":{\"atk\":0.08}},{\"id\":\"gu_11\",\"name\":\"Grenade\",\"b\":1,\"skill\":\"g_blast\",\"need\":\"gu_10\"},{\"id\":\"gu_12\",\"name\":\"Blast Proof\",\"b\":1,\"bonu"
            + "s\":{\"def\":0.1},\"need\":\"gu_11\"},{\"id\":\"gu_13\",\"name\":\"Big Bang\",\"b\":1,\"bonus\":{\"atk\":0.1},\"need\":\"gu_12\"},{\"id\":\"gu_20\",\"name\":\"Quick Draw\",\"b\":2,\"bonu"
            + "s\":{\"spd\":0.1}},{\"id\":\"gu_21\",\"name\":\"Cryo Round\",\"b\":2,\"skill\":\"g_frost\",\"need\":\"gu_20\"},{\"id\":\"gu_22\",\"name\":\"Fan the Hammer\",\"b\":2,\"bonus\":{\"spd\":0"
            + ".1},\"need\":\"gu_21\"},{\"id\":\"gu_23\",\"name\":\"Trick Shot\",\"b\":2,\"bonus\":{\"atk\":0.06,\"spd\":0.06},\"need\":\"gu_22\"}]},\"business\":{\"branches\":[\"Executive\",\"Inv"
            + "estor\",\"Negotiator\"],\"nodes\":[{\"id\":\"bu_00\",\"name\":\"Leadership\",\"b\":0,\"bonus\":{\"atk\":0.06,\"mag\":0.06}},{\"id\":\"bu_01\",\"name\":\"Merger\",\"b\":0,\"skill\":\"b_"
            + "merger\",\"need\":\"bu_00\"},{\"id\":\"bu_02\",\"name\":\"Board Room\",\"b\":0,\"bonus\":{\"hp\":0.1},\"need\":\"bu_01\"},{\"id\":\"bu_03\",\"name\":\"Market Crash\",\"b\":0,\"skill\":\""
            + "b_ipo\",\"need\":\"bu_02\"},{\"id\":\"bu_10\",\"name\":\"Portfolio\",\"b\":1,\"bonus\":{\"mag\":0.08}},{\"id\":\"bu_11\",\"name\":\"Year-end Bonus\",\"b\":1,\"skill\":\"b_bonus\",\"nee"
            + "d\":\"bu_10\"},{\"id\":\"bu_12\",\"name\":\"Compound\",\"b\":1,\"bonus\":{\"sp\":0.15},\"need\":\"bu_11\"},{\"id\":\"bu_13\",\"name\":\"Blue Chip\",\"b\":1,\"bonus\":{\"def\":0.08,\"mdef"
            + "\":0.08},\"need\":\"bu_12\"},{\"id\":\"bu_20\",\"name\":\"Charisma\",\"b\":2,\"bonus\":{\"spd\":0.08}},{\"id\":\"bu_21\",\"name\":\"Audit\",\"b\":2,\"skill\":\"b_audit\",\"need\":\"bu_20"
            + "\"},{\"id\":\"bu_22\",\"name\":\"Closer\",\"b\":2,\"bonus\":{\"atk\":0.1},\"need\":\"bu_21\"},{\"id\":\"bu_23\",\"name\":\"Silver Tongue\",\"b\":2,\"bonus\":{\"spd\":0.1},\"need\":\"bu_2"
            + "2\"}]},\"smith\":{\"branches\":[\"Weaponsmith\",\"Armorer\",\"Runesmith\"],\"nodes\":[{\"id\":\"sm_00\",\"name\":\"Strong Arm\",\"b\":0,\"bonus\":{\"atk\":0.08}},{\"id\":\"sm_01\",\""
            + "name\":\"Anvil Drop\",\"b\":0,\"skill\":\"s_anvil\",\"need\":\"sm_00\"},{\"id\":\"sm_02\",\"name\":\"Heavy Hitter\",\"b\":0,\"bonus\":{\"atk\":0.1},\"need\":\"sm_01\"},{\"id\":\"sm_03\""
            + ",\"name\":\"Titan's Blow\",\"b\":0,\"skill\":\"s_titan\",\"need\":\"sm_02\"},{\"id\":\"sm_10\",\"name\":\"Thick Skin\",\"b\":1,\"bonus\":{\"def\":0.1}},{\"id\":\"sm_11\",\"name\":\"Quen"
            + "ch\",\"b\":1,\"skill\":\"s_quench\",\"need\":\"sm_10\"},{\"id\":\"sm_12\",\"name\":\"Plating\",\"b\":1,\"bonus\":{\"def\":0.08,\"mdef\":0.08},\"need\":\"sm_11\"},{\"id\":\"sm_13\",\"name"
            + "\":\"Bulwark\",\"b\":1,\"bonus\":{\"hp\":0.12},\"need\":\"sm_12\"},{\"id\":\"sm_20\",\"name\":\"Embers\",\"b\":2,\"bonus\":{\"mag\":0.1}},{\"id\":\"sm_21\",\"name\":\"Spark Shower\",\"b\""
            + ":2,\"skill\":\"s_spark\",\"need\":\"sm_20\"},{\"id\":\"sm_22\",\"name\":\"Rune Lore\",\"b\":2,\"bonus\":{\"mag\":0.1,\"sp\":0.1},\"need\":\"sm_21\"},{\"id\":\"sm_23\",\"name\":\"Steady "
            + "Forge\",\"b\":2,\"bonus\":{\"spd\":0.08},\"need\":\"sm_22\"}]}},\"classes\":{\"archer\":[{\"id\":\"rangerlord\",\"name\":\"Ranger Lord\",\"bonus\":{\"atk\":0.2},\"skill\":\"c_range"
            + "rlord\",\"about\":\"Eight arrows of storm and wind\"},{\"id\":\"windwalker\",\"name\":\"Windwalker\",\"bonus\":{\"spd\":0.2,\"atk\":0.1},\"skill\":\"c_windwalker\",\"about\":\""
            + "Strikes everyone with a gale\"}],\"vampire\":[{\"id\":\"nosferatu\",\"name\":\"Nosferatu\",\"bonus\":{\"mag\":0.2},\"skill\":\"c_nosferatu\",\"about\":\"Endless night that "
            + "feeds on all\"},{\"id\":\"bloodlord\",\"name\":\"Blood Lord\",\"bonus\":{\"atk\":0.2,\"hp\":0.1},\"skill\":\"c_bloodlord\",\"about\":\"One deep, draining strike\"}],\"tamer\":"
            + "[{\"id\":\"beastlord\",\"name\":\"Beast King\",\"bonus\":{\"atk\":0.15,\"hp\":0.1},\"skill\":\"c_beastlord\",\"about\":\"Stuns every monster with a roar\"},{\"id\":\"dragontam"
            + "er\",\"name\":\"Dragon Tamer\",\"bonus\":{\"mag\":0.2},\"skill\":\"c_dragontamer\",\"about\":\"Calls dragon fire on all\"}],\"merchant\":[{\"id\":\"tycoon\",\"name\":\"Tycoon\","
            + "\"bonus\":{\"atk\":0.2},\"skill\":\"c_tycoon\",\"about\":\"A storm of treasure\"},{\"id\":\"guildmaster\",\"name\":\"Guild Master\",\"bonus\":{\"def\":0.15,\"atk\":0.1},\"skill\""
            + ":\"c_guildmaster\",\"about\":\"The whole guild charges\"}],\"apothecary\":[{\"id\":\"alchemist\",\"name\":\"Alchemist\",\"bonus\":{\"mag\":0.2,\"sp\":0.1},\"skill\":\"c_alchem"
            + "ist\",\"about\":\"Fully heals the party\"},{\"id\":\"plaguedoctor\",\"name\":\"Plague Doctor\",\"bonus\":{\"mag\":0.2},\"skill\":\"c_plague\",\"about\":\"Poisons and slows ev"
            + "eryone\"}],\"gunner\":[{\"id\":\"deadeye\",\"name\":\"Deadeye\",\"bonus\":{\"atk\":0.25},\"skill\":\"c_deadeye\",\"about\":\"One perfect shot\"},{\"id\":\"artillery\",\"name\":\"Ar"
            + "tillerist\",\"bonus\":{\"atk\":0.15,\"def\":0.1},\"skill\":\"c_artillery\",\"about\":\"Shells every monster\"}],\"business\":[{\"id\":\"ceo\",\"name\":\"CEO\",\"bonus\":{\"atk\":0"
            + ".1,\"mag\":0.1},\"skill\":\"c_ceo\",\"about\":\"Hits all and wins some over\"},{\"id\":\"mogul\",\"name\":\"Mogul\",\"bonus\":{\"hp\":0.15,\"mag\":0.1},\"skill\":\"c_mogul\",\"abo"
            + "ut\":\"Heals the party in style\"}],\"smith\":[{\"id\":\"legendsmith\",\"name\":\"Legendary Blacksmith\",\"bonus\":{\"atk\":0.15,\"def\":0.1},\"skill\":\"c_legend\",\"about\":"
            + "\"Appraises Mythical gear and forges Appraisal Seals\"},{\"id\":\"runesmith\",\"name\":\"Runesmith\",\"bonus\":{\"mag\":0.2,\"def\":0.05},\"skill\":\"c_rune\",\"about\":\"Fi"
            + "re and thunder runes on every foe\"}]},\"shop\":{\"w_flintlock\":{\"kind\":\"weapon\",\"type\":\"gun\",\"name\":\"Flintlock\",\"atk\":8,\"price\":0,\"rar\":0,\"cat\":\"gear\"},\""
            + "w_musket\":{\"kind\":\"weapon\",\"type\":\"gun\",\"name\":\"Musket\",\"atk\":15,\"price\":220,\"rar\":0,\"cat\":\"gear\"},\"w_rifle\":{\"kind\":\"weapon\",\"type\":\"gun\",\"name\":\"Hun"
            + "ting Rifle\",\"atk\":21,\"price\":480,\"rar\":1,\"cat\":\"gear\"},\"w_blaster\":{\"kind\":\"weapon\",\"type\":\"gun\",\"name\":\"Thunder Blaster\",\"atk\":26,\"price\":700,\"rar\":2"
            + ",\"cat\":\"gear\",\"elem\":\"thunder\"},\"w_railgun\":{\"kind\":\"weapon\",\"type\":\"gun\",\"name\":\"Rail Gun\",\"atk\":42,\"price\":0,\"rar\":4,\"cat\":\"gear\",\"elem\":\"thunder\"},"
            + "\"w_lwhip\":{\"kind\":\"weapon\",\"type\":\"whip\",\"name\":\"Leather Whip\",\"atk\":7,\"price\":0,\"rar\":0,\"cat\":\"gear\"},\"w_thornwhip\":{\"kind\":\"weapon\",\"type\":\"whip\",\"n"
            + "ame\":\"Thorn Whip\",\"atk\":14,\"price\":200,\"rar\":0,\"cat\":\"gear\"},\"w_chainwhip\":{\"kind\":\"weapon\",\"type\":\"whip\",\"name\":\"Chain Whip\",\"atk\":20,\"price\":450,\"ra"
            + "r\":1,\"cat\":\"gear\"},\"w_firewhip\":{\"kind\":\"weapon\",\"type\":\"whip\",\"name\":\"Flame Lash\",\"atk\":25,\"price\":680,\"rar\":2,\"cat\":\"gear\",\"elem\":\"fire\"},\"w_dragonl"
            + "ash\":{\"kind\":\"weapon\",\"type\":\"whip\",\"name\":\"Dragon Lash\",\"atk\":40,\"price\":0,\"rar\":4,\"cat\":\"gear\",\"elem\":\"fire\"},\"w_knuckle\":{\"kind\":\"weapon\",\"type\":\"f"
            + "ist\",\"name\":\"Brass Knuckles\",\"atk\":9,\"price\":120,\"rar\":0,\"cat\":\"gear\"},\"w_goldfist\":{\"kind\":\"weapon\",\"type\":\"fist\",\"name\":\"Golden Gauntlets\",\"atk\":22,"
            + "\"price\":520,\"rar\":1,\"cat\":\"gear\",\"elem\":\"light\"},\"w_fang\":{\"kind\":\"weapon\",\"type\":\"dagger\",\"name\":\"Blood Fang\",\"atk\":20,\"price\":460,\"rar\":1,\"cat\":\"gea"
            + "r\",\"elem\":\"dark\"},\"w_crossbow\":{\"kind\":\"weapon\",\"type\":\"bow\",\"name\":\"Crossbow\",\"atk\":20,\"price\":420,\"rar\":1,\"cat\":\"gear\"},\"i_dkey\":{\"kind\":\"item\",\"cat"
            + "\":\"battle\",\"name\":\"Dungeon Key\",\"price\":80,\"rar\":1,\"dkey\":true,\"d\":\"Opens an unknown dungeon right where you are\"}"
            + ",\"w_hammer\":{\"kind\":\"weapon\",\"type\":\"hammer\",\"name\":\"Smith's Hammer\",\"atk\":9,\"price\":0,\"rar\":0,\"cat\":\"gear\"},\"g_kusanagi\":{\"kind\":\"weapon\",\"type\":\"swo"
            + "rd\",\"name\":\"Kusanagi\",\"atk\":8,\"price\":0,\"rar\":6,\"cat\":\"gear\",\"god\":\"asia\",\"gname\":\"Kusanagi, Blade of the Heavens\",\"elem\":\"wind\"},\"g_mjolnir\":{\"kind\":"
            + "\"weapon\",\"type\":\"axe\",\"name\":\"Mjolnir\",\"atk\":8,\"price\":0,\"rar\":6,\"cat\":\"gear\",\"god\":\"europe\",\"gname\":\"Mjolnir, Hammer of Storms\",\"elem\":\"thunder\"},\"g_"
            + "rastaff\":{\"kind\":\"weapon\",\"type\":\"staff\",\"name\":\"Staff of the Sun\",\"atk\":4,\"price\":0,\"rar\":6,\"cat\":\"gear\",\"mag\":6,\"god\":\"africa\",\"gname\":\"Staff of the"
            + " Undying Sun\",\"elem\":\"fire\"},\"g_thunderbird\":{\"kind\":\"weapon\",\"type\":\"bow\",\"name\":\"Thunderbird Bow\",\"atk\":8,\"price\":0,\"rar\":6,\"cat\":\"gear\",\"god\":\"name"
            + "rica\",\"gname\":\"Thunderbird, Bow of the Sky\",\"elem\":\"thunder\"},\"g_tumi\":{\"kind\":\"weapon\",\"type\":\"dagger\",\"name\":\"Sun Tumi\",\"atk\":7,\"price\":0,\"rar\":6,\"c"
            + "at\":\"gear\",\"god\":\"samerica\",\"gname\":\"Tumi of the Golden Sun\",\"elem\":\"light\"},\"g_trident\":{\"kind\":\"weapon\",\"type\":\"spear\",\"name\":\"Tide Trident\",\"atk\":8"
            + ",\"price\":0,\"rar\":6,\"cat\":\"gear\",\"god\":\"oceania\",\"gname\":\"Trident of the Endless Deep\",\"elem\":\"ice\"},\"g_aurora\":{\"kind\":\"weapon\",\"type\":\"fist\",\"name\":\""
            + "Aurora Gauntlets\",\"atk\":8,\"price\":0,\"rar\":6,\"cat\":\"gear\",\"god\":\"antarctica\",\"gname\":\"Aurora, Fists of the Frozen Sky\",\"elem\":\"ice\"},\"i_qstone\":{\"kind\""
            + ":\"item\",\"cat\":\"battle\",\"name\":\"Quest Change Stone\",\"price\":150,\"rar\":2,\"qstone\":true,\"d\":\"Changes one potential quest of a Unique, Legendary or Mythic"
            + "al item into a different one\"},\"i_smithseal\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Smith's Seal\",\"price\":0,\"rar\":3,\"smithseal\":true,\"d\":\"Forged by a B"
            + "lacksmith. Unlocks one potential of any weapon or armor at once. Can be traded\"},\"i_appseal\":{\"kind\":\"item\",\"cat\":\"battle\",\"name\":\"Appraisal Seal\",\"pr"
            + "ice\":0,\"rar\":4,\"appseal\":true,\"d\":\"Forged by a Legendary Blacksmith. Reveals the hidden potentials of a Mythical item. Can be traded\"},\"i_wbox\":{\"kind"
            + "\":\"item\",\"cat\":\"battle\",\"name\":\"Weapon Box\",\"price\":0,\"rar\":2,\"box\":\"weapon\",\"d\":\"Opens into a random new weapon: Uncommon to Unique\"},\"i_abox\":{\"kind"
            + "\":\"item\",\"cat\":\"battle\",\"name\":\"Armor Box\",\"price\":0,\"rar\":2,\"box\":\"armor\",\"d\":\"Opens into a random new armor: Uncommon to Unique\"},\"w_lhammer\":{\"kind"
            + "\":\"weapon\",\"type\":\"hammer\",\"name\":\"Light Hammer\",\"atk\":11,\"price\":100,\"rar\":0,\"cat\":\"gear\"},\"w_fhammer\":{\"kind\":\"weapon\",\"type\":\"hammer\",\"name\":\"Forge"
            + " Hammer\",\"atk\":18,\"price\":320,\"rar\":1,\"cat\":\"gear\"},\"w_runehammer\":{\"kind\":\"weapon\",\"type\":\"hammer\",\"name\":\"Rune Hammer\",\"atk\":25,\"price\":680,\"rar\":2,"
            + "\"cat\":\"gear\",\"elem\":\"fire\"},\"w_starhammer\":{\"kind\":\"weapon\",\"type\":\"hammer\",\"name\":\"Starforged Hammer\",\"atk\":38,\"price\":0,\"rar\":4,\"cat\":\"gear\",\"elem\":"
            + "\"light\"},\"x_copper\":{\"name\":\"Copper Ring\",\"atk\":3,\"price\":120,\"rar\":0,\"kind\":\"accessory\",\"cat\":\"gear\"},\"x_charm\":{\"name\":\"Lucky Charm\",\"dex\":4,\"spd\":1"
            + ",\"price\":150,\"rar\":0,\"kind\":\"accessory\",\"cat\":\"gear\"},\"x_beads\":{\"name\":\"Prayer Beads\",\"mdef\":5,\"sp\":10,\"price\":160,\"rar\":0,\"kind\":\"accessory\",\"cat\":\""
            + "gear\"},\"x_band\":{\"name\":\"Iron Band\",\"def\":5,\"price\":140,\"rar\":0,\"kind\":\"accessory\",\"cat\":\"gear\"},\"x_feather\":{\"name\":\"Swift Feather\",\"spd\":4,\"price\":2"
            + "60,\"rar\":1,\"kind\":\"accessory\",\"cat\":\"gear\"},\"x_amulet\":{\"name\":\"Sage's Amulet\",\"mag\":7,\"sp\":15,\"price\":380,\"rar\":1,\"kind\":\"accessory\",\"cat\":\"gear\"},\"x"
            + "_bracer\":{\"name\":\"Warrior's Bracer\",\"atk\":7,\"def\":3,\"price\":400,\"rar\":1,\"kind\":\"accessory\",\"cat\":\"gear\"},\"x_heart\":{\"name\":\"Heart Pendant\",\"hp\":60,\"pr"
            + "ice\":420,\"rar\":1,\"kind\":\"accessory\",\"cat\":\"gear\"},\"x_anting\":{\"name\":\"Anting-anting\",\"def\":6,\"mdef\":6,\"hp\":40,\"price\":0,\"rar\":2,\"d\":\"A Filipino amulet"
            + " said to make its wearer hard to wound\",\"kind\":\"accessory\",\"cat\":\"gear\"},\"x_magatama\":{\"name\":\"Magatama\",\"mag\":10,\"mdef\":6,\"price\":0,\"rar\":2,\"d\":\"A cu"
            + "rved jewel of Japan, one of the three imperial treasures\",\"kind\":\"accessory\",\"cat\":\"gear\"},\"x_evileye\":{\"name\":\"Nazar Charm\",\"mdef\":12,\"dex\":4,\"price\""
            + ":0,\"rar\":2,\"d\":\"The blue eye charm that turns away the evil eye\",\"kind\":\"accessory\",\"cat\":\"gear\"},\"x_brisingamen\":{\"name\":\"Brisingamen\",\"atk\":10,\"mag\""
            + ":10,\"hp\":80,\"price\":0,\"rar\":3,\"d\":\"The shining necklace of the Norse goddess Freyja\",\"kind\":\"accessory\",\"cat\":\"gear\"},\"x_draupnir\":{\"name\":\"Draupnir\","
            + "\"atk\":14,\"spd\":3,\"price\":0,\"rar\":4,\"d\":\"Odin's gold ring, which drips eight new rings every ninth night\",\"kind\":\"accessory\",\"cat\":\"gear\"},\"x_lens\":{\"n"
            + "ame\":\"Seer's Lens\",\"mag\":3,\"dex\":3,\"price\":0,\"rar\":3,\"d\":\"A quartz monocle. While carried, it Reveals the exact chance of every seal\",\"kind\":\"accessory\",\"cat\":\"gear\"},\"t_flare\":{\"kind\":\"tome\",\"spell\":\"s_flare\",\"name\":\"Tome of Flare\",\"price\":520,\"rar\":1,\"cat\":\"gear\"},\"t_firestorm\""
            + ":{\"kind\":\"tome\",\"spell\":\"s_firestorm\",\"name\":\"Tome of Firestorm\",\"price\":540,\"rar\":1,\"cat\":\"gear\"},\"t_frostnova\":{\"kind\":\"tome\",\"spell\":\"s_frostnova\","
            + "\"name\":\"Tome of Frost Nova\",\"price\":540,\"rar\":1,\"cat\":\"gear\"},\"t_glacier\":{\"kind\":\"tome\",\"spell\":\"s_glacier\",\"name\":\"Tome of Glacier Spike\",\"price\":48"
            + "0,\"rar\":1,\"cat\":\"gear\"},\"t_chainbolt\":{\"kind\":\"tome\",\"spell\":\"s_chainbolt\",\"name\":\"Tome of Chain Bolt\",\"price\":540,\"rar\":1,\"cat\":\"gear\"},\"t_judgebolt\""
            + ":{\"kind\":\"tome\",\"spell\":\"s_judgebolt\",\"name\":\"Tome of Judgment Bolt\",\"price\":560,\"rar\":1,\"cat\":\"gear\"},\"t_cyclone\":{\"kind\":\"tome\",\"spell\":\"s_cyclone\","
            + "\"name\":\"Tome of Cyclone\",\"price\":540,\"rar\":1,\"cat\":\"gear\"},\"t_razorwind\":{\"kind\":\"tome\",\"spell\":\"s_razorwind\",\"name\":\"Tome of Razor Wind\",\"price\":420,"
            + "\"rar\":0,\"cat\":\"gear\"},\"t_radiance\":{\"kind\":\"tome\",\"spell\":\"s_radiance\",\"name\":\"Tome of Radiance\",\"price\":600,\"rar\":1,\"cat\":\"gear\"},\"t_darkpulse\":{\"kin"
            + "d\":\"tome\",\"spell\":\"s_darkpulse\",\"name\":\"Tome of Dark Pulse\",\"price\":600,\"rar\":1,\"cat\":\"gear\"},\"t_sleep\":{\"kind\":\"tome\",\"spell\":\"s_sleep\",\"name\":\"Tome "
            + "of Sleep\",\"price\":320,\"rar\":0,\"cat\":\"gear\"},\"t_slow\":{\"kind\":\"tome\",\"spell\":\"s_slow\",\"name\":\"Tome of Slow\",\"price\":260,\"rar\":0,\"cat\":\"gear\"},\"t_silenc"
            + "e\":{\"kind\":\"tome\",\"spell\":\"s_silence\",\"name\":\"Tome of Silence\",\"price\":300,\"rar\":0,\"cat\":\"gear\"},\"t_blind\":{\"kind\":\"tome\",\"spell\":\"s_blind\",\"name\":\"To"
            + "me of Darkness\",\"price\":300,\"rar\":0,\"cat\":\"gear\"},\"t_protect\":{\"kind\":\"tome\",\"spell\":\"s_protect\",\"name\":\"Tome of Protect\",\"price\":280,\"rar\":0,\"cat\":\"g"
            + "ear\"},\"t_berserk\":{\"kind\":\"tome\",\"spell\":\"s_berserk\",\"name\":\"Tome of Berserk\",\"price\":300,\"rar\":0,\"cat\":\"gear\"},\"t_raise\":{\"kind\":\"tome\",\"spell\":\"s_ra"
            + "ise\",\"name\":\"Tome of Raise\",\"price\":650,\"rar\":1,\"cat\":\"gear\"},\"t_curaga\":{\"kind\":\"tome\",\"spell\":\"s_curaga\",\"name\":\"Tome of Curaga\",\"price\":700,\"rar\":1"
            + ",\"cat\":\"gear\"},\"i_ricecake\":{\"name\":\"Rice Cake\",\"heal\":100,\"price\":25,\"rar\":0,\"cat\":\"heal\",\"d\":\"Sticky and filling. Restores 100 HP\",\"kind\":\"item\"},\"i_ad"
            + "obo\":{\"name\":\"Adobo\",\"heal\":260,\"price\":65,\"rar\":1,\"cat\":\"heal\",\"d\":\"A hearty Filipino stew. Restores 260 HP\",\"kind\":\"item\"},\"i_halohalo\":{\"name\":\"Halo-h"
            + "alo\",\"sp\":60,\"price\":40,\"rar\":0,\"cat\":\"heal\",\"d\":\"Shaved ice with sweet beans and fruit. Restores 60 SP\",\"kind\":\"item\"},\"i_tea\":{\"name\":\"Herbal Tea\",\""
            + "sp\":35,\"price\":18,\"rar\":0,\"cat\":\"heal\",\"d\":\"Calms the mind. Restores 35 SP\",\"kind\":\"item\"},\"i_frostbomb\":{\"name\":\"Frost Bomb\",\"dmg\":70,\"type\":\"ice\",\"t"
            + "o\":\"all\",\"price\":35,\"rar\":1,\"cat\":\"battle\",\"kind\":\"item\"},\"i_sparkbomb\":{\"name\":\"Spark Bomb\",\"dmg\":70,\"type\":\"thunder\",\"to\":\"all\",\"price\":35,\"rar\":1,\""
            + "cat\":\"battle\",\"kind\":\"item\"},\"i_holybomb\":{\"name\":\"Holy Bomb\",\"dmg\":90,\"type\":\"light\",\"to\":\"all\",\"price\":55,\"rar\":1,\"cat\":\"battle\",\"kind\":\"item\"},\"i_v"
            + "enomvial\":{\"name\":\"Venom Vial\",\"dmg\":120,\"type\":\"dark\",\"to\":\"one\",\"price\":40,\"rar\":1,\"cat\":\"battle\",\"kind\":\"item\"},\"i_speedberry\":{\"name\":\"Speed Berry"
            + "\",\"buff\":\"spd\",\"pow\":1.3,\"price\":20,\"rar\":0,\"cat\":\"battle\",\"kind\":\"item\"},\"i_giantsalt\":{\"name\":\"Giant's Salt\",\"buff\":\"atk\",\"pow\":1.4,\"price\":28,\"rar\""
            + ":0,\"cat\":\"battle\",\"kind\":\"item\"}},\"monsters\":{\"nightmare\":{\"name\":\"Nightmare\",\"e\":\"\",\"area\":\"spirit\",\"hp\":120,\"atk\":15,\"mag\":15,\"def\":10,\"spd\":15,\"wea"
            + "k\":[\"light\",\"spear\"],\"sh\":3,\"night\":true},\"wraithlord\":{\"name\":\"Wraith Lord\",\"e\":\"\",\"area\":\"spirit\",\"hp\":160,\"atk\":12,\"mag\":19,\"def\":10,\"spd\":12,\"weak"
            + "\":[\"light\",\"fire\"],\"sh\":4,\"night\":true},\"sunbird\":{\"name\":\"Sun Bird\",\"e\":\"\",\"area\":\"wild\",\"hp\":90,\"atk\":14,\"mag\":14,\"def\":8,\"spd\":17,\"weak\":[\"ice\",\"bo"
            + "w\"],\"sh\":3,\"day\":true},\"golemite\":{\"name\":\"Rock Golem\",\"e\":\"\",\"area\":\"town\",\"hp\":170,\"atk\":18,\"mag\":0,\"def\":24,\"spd\":5,\"weak\":[\"axe\",\"ice\"],\"sh\":4},\"s"
            + "andworm\":{\"name\":\"Sand Worm\",\"e\":\"\",\"area\":\"wild\",\"hp\":140,\"atk\":17,\"mag\":4,\"def\":14,\"spd\":8,\"weak\":[\"ice\",\"spear\"],\"sh\":3},\"seahorse\":{\"name\":\"Storm "
            + "Seahorse\",\"e\":\"\",\"area\":\"sea\",\"hp\":90,\"atk\":12,\"mag\":14,\"def\":9,\"spd\":16,\"weak\":[\"fire\",\"bow\"],\"sh\":2},\"mushroom\":{\"name\":\"Spore Cap\",\"e\":\"\",\"area\":\"w"
            + "ild\",\"hp\":70,\"atk\":10,\"mag\":10,\"def\":8,\"spd\":9,\"weak\":[\"fire\",\"axe\"],\"sh\":2},\"vampbat\":{\"name\":\"Vampire Bat\",\"e\":\"\",\"area\":\"spirit\",\"hp\":60,\"atk\":12,\""
            + "mag\":6,\"def\":6,\"spd\":18,\"weak\":[\"light\",\"bow\"],\"sh\":2,\"night\":true},\"bandking\":{\"name\":\"Bandit King\",\"e\":\"\",\"area\":\"town\",\"hp\":150,\"atk\":18,\"mag\":6,\"d"
            + "ef\":13,\"spd\":13,\"weak\":[\"sword\",\"gun\"],\"sh\":4},\"icewolf\":{\"name\":\"Frost Wolf\",\"e\":\"\",\"area\":\"wild\",\"hp\":100,\"atk\":15,\"mag\":8,\"def\":10,\"spd\":15,\"weak\":"
            + "[\"fire\",\"gun\"],\"sh\":3},\"cait\":{\"name\":\"Cait\",\"e\":\"\",\"area\":\"town\",\"hp\":60,\"atk\":8,\"mag\":8,\"def\":30,\"spd\":24,\"weak\":[\"light\",\"bow\"],\"sh\":1,\"special\":\"g"
            + "old\",\"about\":\"A lucky golden cat. Flees fast, but drops a fortune in coins\"},\"goldmimic\":{\"name\":\"Gilded Mimic\",\"e\":\"\",\"area\":\"spirit\",\"hp\":110,\"atk\":"
            + "16,\"mag\":6,\"def\":22,\"spd\":10,\"weak\":[\"thunder\",\"axe\"],\"sh\":3,\"special\":\"loot\",\"about\":\"A treasure chest with teeth. Packed with rare items\"},\"sagewisp"
            + "\":{\"name\":\"Sage Wisp\",\"e\":\"\",\"area\":\"wild\",\"hp\":50,\"atk\":6,\"mag\":14,\"def\":12,\"spd\":26,\"weak\":[\"dark\",\"gun\"],\"sh\":1,\"special\":\"xp\",\"about\":\"A wisp of o"
            + "ld wisdom. Beat it before it fades for a burst of experience\"},\"bigbadwolf\":{\"name\":\"Big Bad Wolf\",\"e\":\"\",\"area\":\"wild\",\"hp\":115,\"atk\":16,\"mag\":9,\"def"
            + "\":12,\"spd\":13,\"weak\":[\"axe\",\"fire\"],\"sh\":4},\"candywitch\":{\"name\":\"Candy Witch\",\"e\":\"\",\"area\":\"town\",\"hp\":115,\"atk\":16,\"mag\":9,\"def\":12,\"spd\":13,\"weak\""
            + ":[\"fire\",\"light\"],\"sh\":4},\"beanstalk\":{\"name\":\"Beanstalk Giant\",\"e\":\"\",\"area\":\"wild\",\"hp\":150,\"atk\":19,\"mag\":11,\"def\":15,\"spd\":15,\"weak\":[\"axe\",\"bow\"]"
            + ",\"sh\":5},\"thornbriar\":{\"name\":\"Thorn Briar\",\"e\":\"\",\"area\":\"wild\",\"hp\":85,\"atk\":13,\"mag\":7,\"def\":9,\"spd\":11,\"weak\":[\"fire\",\"axe\"],\"sh\":3,\"day\":true},\"f"
            + "rogprince\":{\"name\":\"Cursed Frog Prince\",\"e\":\"\",\"area\":\"sea\",\"hp\":85,\"atk\":13,\"mag\":7,\"def\":9,\"spd\":11,\"weak\":[\"light\",\"spear\"],\"sh\":3,\"day\":true},\"red"
            + "cap\":{\"name\":\"Redcap\",\"e\":\"\",\"area\":\"town\",\"hp\":85,\"atk\":13,\"mag\":7,\"def\":9,\"spd\":11,\"weak\":[\"light\",\"sword\"],\"sh\":3},\"snowguard\":{\"name\":\"Snow Queen'"
            + "s Guard\",\"e\":\"\",\"area\":\"spirit\",\"hp\":115,\"atk\":16,\"mag\":19,\"def\":12,\"spd\":13,\"weak\":[\"fire\",\"axe\"],\"sh\":4},\"sigbin\":{\"name\":\"Sigbin\",\"e\":\"\",\"area\":\"sp"
            + "irit\",\"hp\":85,\"atk\":13,\"mag\":15,\"def\":9,\"spd\":11,\"weak\":[\"light\",\"fire\"],\"sh\":3,\"region\":\"PH\",\"night\":true},\"jorogumo\":{\"name\":\"Jorogumo\",\"e\":\"\",\"area"
            + "\":\"spirit\",\"hp\":115,\"atk\":16,\"mag\":19,\"def\":12,\"spd\":13,\"weak\":[\"fire\",\"light\"],\"sh\":4,\"region\":\"JP\"},\"bulgasari\":{\"name\":\"Bulgasari\",\"e\":\"\",\"area\":\"t"
            + "own\",\"hp\":150,\"atk\":19,\"mag\":11,\"def\":15,\"spd\":15,\"weak\":[\"ice\",\"thunder\"],\"sh\":5,\"region\":\"KR\"},\"vetala\":{\"name\":\"Vetala\",\"e\":\"\",\"area\":\"spirit\",\"hp\""
            + ":115,\"atk\":16,\"mag\":19,\"def\":12,\"spd\":13,\"weak\":[\"light\",\"fire\"],\"sh\":4,\"region\":\"IN\",\"night\":true},\"blackshuck\":{\"name\":\"Black Shuck\",\"e\":\"\",\"area\":\""
            + "spirit\",\"hp\":115,\"atk\":16,\"mag\":19,\"def\":12,\"spd\":13,\"weak\":[\"light\",\"spear\"],\"sh\":4,\"region\":\"GB\",\"night\":true},\"erlking\":{\"name\":\"Erlking\",\"e\":\"\",\"a"
            + "rea\":\"spirit\",\"hp\":150,\"atk\":19,\"mag\":22,\"def\":15,\"spd\":15,\"weak\":[\"light\",\"fire\"],\"sh\":5,\"region\":\"DE\",\"night\":true},\"jackalope\":{\"name\":\"Jackalope\","
            + "\"e\":\"\",\"area\":\"wild\",\"hp\":60,\"atk\":10,\"mag\":6,\"def\":6,\"spd\":9,\"weak\":[\"bow\",\"fire\"],\"sh\":2,\"region\":\"US\",\"day\":true},\"nahual\":{\"name\":\"Nahual\",\"e\":\"\","
            + "\"area\":\"wild\",\"hp\":115,\"atk\":16,\"mag\":9,\"def\":12,\"spd\":13,\"weak\":[\"light\",\"sword\"],\"sh\":4,\"region\":\"MX\"},\"koschei\":{\"name\":\"Koschei the Deathless\",\"e\""
            + ":\"\",\"area\":\"spirit\",\"hp\":150,\"atk\":19,\"mag\":22,\"def\":15,\"spd\":15,\"weak\":[\"light\",\"fire\"],\"sh\":5,\"region\":\"RU\",\"night\":true},\"saci\":{\"name\":\"Saci\",\"e\":"
            + "\"\",\"area\":\"wild\",\"hp\":85,\"atk\":13,\"mag\":7,\"def\":9,\"spd\":11,\"weak\":[\"ice\",\"dagger\"],\"sh\":3,\"region\":\"BR\",\"day\":true},\"dropbear\":{\"name\":\"Drop Bear\",\"e\""
            + ":\"\",\"area\":\"wild\",\"hp\":85,\"atk\":13,\"mag\":7,\"def\":9,\"spd\":11,\"weak\":[\"fire\",\"bow\"],\"sh\":3,\"region\":\"AU\"},\"gevaudan\":{\"name\":\"Beast of Gevaudan\",\"e\":\"\","
            + "\"area\":\"wild\",\"hp\":150,\"atk\":19,\"mag\":11,\"def\":15,\"spd\":15,\"weak\":[\"spear\",\"light\"],\"sh\":5,\"region\":\"FR\"},\"mada\":{\"name\":\"Ma Da\",\"e\":\"\",\"area\":\"sea\",\""
            + "hp\":85,\"atk\":13,\"mag\":7,\"def\":9,\"spd\":11,\"weak\":[\"light\",\"thunder\"],\"sh\":3,\"region\":\"VN\",\"night\":true},\"thuongluong\":{\"name\":\"Thuong Luong\",\"e\":\"\",\"ar"
            + "ea\":\"sea\",\"hp\":150,\"atk\":19,\"mag\":11,\"def\":15,\"spd\":15,\"weak\":[\"thunder\",\"spear\"],\"sh\":5,\"region\":\"VN\"},\"orangminyak\":{\"name\":\"Orang Minyak\",\"e\":\"\",\"a"
            + "rea\":\"town\",\"hp\":115,\"atk\":16,\"mag\":9,\"def\":12,\"spd\":13,\"weak\":[\"fire\",\"light\"],\"sh\":4,\"region\":\"MY\"},\"toyol\":{\"name\":\"Toyol\",\"e\":\"\",\"area\":\"spirit\",\""
            + "hp\":60,\"atk\":10,\"mag\":12,\"def\":6,\"spd\":9,\"weak\":[\"light\",\"dagger\"],\"sh\":2,\"region\":\"MY\"},\"taniwha\":{\"name\":\"Taniwha\",\"e\":\"\",\"area\":\"sea\",\"hp\":150,\"atk"
            + "\":19,\"mag\":11,\"def\":15,\"spd\":15,\"weak\":[\"thunder\",\"spear\"],\"sh\":5,\"region\":\"NZ\"},\"patupaiarehe\":{\"name\":\"Patupaiarehe\",\"e\":\"\",\"area\":\"wild\",\"hp\":85,\"a"
            + "tk\":13,\"mag\":7,\"def\":9,\"spd\":11,\"weak\":[\"fire\",\"light\"],\"sh\":3,\"region\":\"NZ\"},\"tokoloshe\":{\"name\":\"Tokoloshe\",\"e\":\"\",\"area\":\"spirit\",\"hp\":85,\"atk\":13,"
            + "\"mag\":15,\"def\":9,\"spd\":11,\"weak\":[\"light\",\"fire\"],\"sh\":3,\"region\":\"ZA\"},\"inkanyamba\":{\"name\":\"Inkanyamba\",\"e\":\"\",\"area\":\"sea\",\"hp\":150,\"atk\":19,\"mag\":"
            + "11,\"def\":15,\"spd\":15,\"weak\":[\"thunder\",\"ice\"],\"sh\":5,\"region\":\"ZA\"},\"anansi\":{\"name\":\"Anansi the Trickster\",\"e\":\"\",\"area\":\"wild\",\"hp\":115,\"atk\":16,\"ma"
            + "g\":9,\"def\":12,\"spd\":13,\"weak\":[\"fire\",\"light\"],\"sh\":4,\"region\":\"GH\"},\"sasabonsam\":{\"name\":\"Sasabonsam\",\"e\":\"\",\"area\":\"spirit\",\"hp\":115,\"atk\":16,\"mag\":"
            + "19,\"def\":12,\"spd\":13,\"weak\":[\"light\",\"fire\"],\"sh\":4,\"region\":\"GH\"},\"amaru\":{\"name\":\"Amaru\",\"e\":\"\",\"area\":\"wild\",\"hp\":150,\"atk\":19,\"mag\":11,\"def\":15,\"s"
            + "pd\":15,\"weak\":[\"ice\",\"spear\"],\"sh\":5,\"region\":\"PE\"},\"leshy\":{\"name\":\"Leshy\",\"e\":\"\",\"area\":\"wild\",\"hp\":115,\"atk\":16,\"mag\":9,\"def\":12,\"spd\":13,\"weak\":[\""
            + "fire\",\"axe\"],\"sh\":4,\"region\":\"PL\"},\"bazyliszek\":{\"name\":\"Bazyliszek\",\"e\":\"\",\"area\":\"town\",\"hp\":115,\"atk\":16,\"mag\":9,\"def\":12,\"spd\":13,\"weak\":[\"light\","
            + "\"bow\"],\"sh\":4,\"region\":\"PL\"},\"monaciello\":{\"name\":\"Monaciello\",\"e\":\"\",\"area\":\"town\",\"hp\":60,\"atk\":10,\"mag\":6,\"def\":6,\"spd\":9,\"weak\":[\"light\",\"dagger\"]"
            + ",\"sh\":2,\"region\":\"IT\",\"day\":true},\"orco\":{\"name\":\"Orco\",\"e\":\"\",\"area\":\"wild\",\"hp\":150,\"atk\":19,\"mag\":11,\"def\":15,\"spd\":15,\"weak\":[\"light\",\"spear\"],\"sh"
            + "\":5,\"region\":\"IT\"},\"elcoco\":{\"name\":\"El Coco\",\"e\":\"\",\"area\":\"spirit\",\"hp\":85,\"atk\":13,\"mag\":15,\"def\":9,\"spd\":11,\"weak\":[\"light\",\"fire\"],\"sh\":3,\"region"
            + "\":\"ES\",\"night\":true},\"cuelebre\":{\"name\":\"Cuelebre\",\"e\":\"\",\"area\":\"wild\",\"hp\":150,\"atk\":19,\"mag\":11,\"def\":15,\"spd\":15,\"weak\":[\"ice\",\"spear\"],\"sh\":5,\"re"
            + "gion\":\"ES\"},\"yulecat\":{\"name\":\"Yule Cat\",\"e\":\"\",\"area\":\"town\",\"hp\":115,\"atk\":16,\"mag\":9,\"def\":12,\"spd\":13,\"weak\":[\"fire\",\"light\"],\"sh\":4,\"region\":\"IS\""
            + "},\"nykur\":{\"name\":\"Nykur\",\"e\":\"\",\"area\":\"sea\",\"hp\":115,\"atk\":16,\"mag\":9,\"def\":12,\"spd\":13,\"weak\":[\"thunder\",\"spear\"],\"sh\":4,\"region\":\"IS\"},\"ogopogo\":{"
            + "\"name\":\"Ogopogo\",\"e\":\"\",\"area\":\"sea\",\"hp\":150,\"atk\":19,\"mag\":11,\"def\":15,\"spd\":15,\"weak\":[\"thunder\",\"bow\"],\"sh\":5,\"region\":\"CA\"}},\"recipes\":{\"r_hipoti"
            + "on\":{\"name\":\"Hi-Potion\",\"makes\":\"i_hipotion\",\"n\":1,\"needs\":{\"m_gel\":2,\"m_feather\":1},\"coins\":0},\"r_ether\":{\"name\":\"Ether\",\"makes\":\"i_ether\",\"n\":2,\"nee"
            + "ds\":{\"m_ecto\":1,\"m_gel\":1},\"coins\":0},\"r_remedy\":{\"name\":\"Remedy\",\"makes\":\"i_remedy\",\"n\":2,\"needs\":{\"m_gel\":1,\"m_silk\":1},\"coins\":0},\"r_phoenix\":{\"nam"
            + "e\":\"Phoenix Down\",\"makes\":\"i_phoenix\",\"n\":1,\"needs\":{\"m_feather\":3,\"m_crystal\":1},\"coins\":0},\"r_seal\":{\"name\":\"Seal Cards\",\"makes\":\"i_seal\",\"n\":3,\"nee"
            + "ds\":{\"m_silk\":2,\"m_bone\":1},\"coins\":0},\"r_seal2\":{\"name\":\"Great Seal Card\",\"makes\":\"i_seal2\",\"n\":1,\"needs\":{\"m_silk\":3,\"m_crystal\":1},\"coins\":0},\"r_se"
            + "al3\":{\"name\":\"Ultra Seal Card\",\"makes\":\"i_seal3\",\"n\":1,\"needs\":{\"m_silk\":4,\"m_dust\":2,\"m_crystal\":1},\"coins\":100},\"r_bomb\":{\"name\":\"Fire Bombs\",\"makes"
            + "\":\"i_bomb\",\"n\":2,\"needs\":{\"m_ore\":1,\"m_dust\":1},\"coins\":0},\"r_ice\":{\"name\":\"Ice Crystal\",\"makes\":\"i_icecrystal\",\"n\":1,\"needs\":{\"m_scale\":2,\"m_crystal\""
            + ":1},\"coins\":0},\"r_lure\":{\"name\":\"Monster Lures\",\"makes\":\"i_lure\",\"n\":2,\"needs\":{\"m_fang\":1,\"m_gel\":1},\"coins\":0},\"r_dkey\":{\"name\":\"Dungeon Key\",\"makes"
            + "\":\"i_dkey\",\"n\":1,\"needs\":{\"m_bone\":3,\"m_ore\":2},\"coins\":0},\"r_qstone\":{\"name\":\"Quest Change Stone\",\"makes\":\"i_qstone\",\"n\":1,\"needs\":{\"m_crystal\":2,\"m_"
            + "dust\":2},\"coins\":100},\"r_wforge\":{\"name\":\"Forge a weapon\",\"makes\":\"forge:weapon\",\"n\":1,\"needs\":{\"m_ore\":6,\"m_fang\":2},\"coins\":150,\"about\":\"A new rando"
            + "m weapon. Blacksmiths forge better ones\"},\"r_aforge\":{\"name\":\"Forge armor\",\"makes\":\"forge:armor\",\"n\":1,\"needs\":{\"m_ore\":6,\"m_scale\":2},\"coins\":150,\"ab"
            + "out\":\"A new random armor. Blacksmiths forge better ones\"},\"r_horse\":{\"name\":\"Horse and saddle\",\"makes\":\"mount:horse\",\"n\":1,\"needs\":{\"m_fang\":4,\"m_ore\""
            + ":3},\"coins\":300},\"r_wolf\":{\"name\":\"Dire Wolf\",\"makes\":\"mount:wolf\",\"n\":1,\"needs\":{\"m_fang\":6,\"m_bone\":3},\"coins\":400},\"r_turtle\":{\"name\":\"Sea Turtle\","
            + "\"makes\":\"mount:turtle\",\"n\":1,\"needs\":{\"m_scale\":6,\"m_gel\":3},\"coins\":400},\"r_griffin\":{\"name\":\"Griffin\",\"makes\":\"mount:griffin\",\"n\":1,\"needs\":{\"m_feat"
            + "her2\":2,\"m_feather\":6,\"m_heart\":1},\"coins\":1200}},\"mounts\":{\"horse\":{\"name\":\"Horse\",\"d\":\"Swift on roads and open ground. Cannot swim\",\"speed\":{\"road\""
            + ":2.2,\"open\":1.8,\"forest\":1.1,\"water\":0},\"range\":1500},\"wolf\":{\"name\":\"Dire Wolf\",\"d\":\"Swift through forests and parks\",\"speed\":{\"road\":1."
            + "5,\"open\":1.6,\"forest\":2.0,\"water\":0.4},\"range\":1500},\"turtle\":{\"name\":\"Sea Turtle\",\"d\":\"Swims fast; slow on land\",\"speed\":{\"road\":0.9,\"open\":0.9,\"fore"
            + "st\":0.8,\"water\":2.5},\"range\":1500},\"griffin\":{\"name\":\"Griffin\",\"d\":\"Flies over all terrain\",\"speed\":{\"road\":2.0,\"open\":2.0,\"forest\":2.0,\"water\":2.0},\"r"
            + "ange\":2500,\"fly\":true}},\"treeplus\":{\"warrior\":[[0,\"Riposte\",\"counter\"],[0,\"Executioner\",\"executioner\"],[1,\"Guardian\",\"guardian\"],[1,\"Second Wind\",\"sec"
            + "ondwind\"],[2,\"Momentum\",\"momentum\"],[2,\"Thorns\",\"thorns\"]],\"mage\":[[0,\"Spell Echo\",\"echo\"],[0,\"Elementalist\",\"elemental\"],[1,\"Mana Flow\",\"manaflow\"],["
            + "1,\"Iron Resolve\",\"resolve\"],[2,\"Keen Eye\",\"keen\"],[2,\"First Strike\",\"firststrike\"]],\"thief\":[[0,\"Keen Eye\",\"keen\"],[0,\"Executioner\",\"executioner\"],[1,"
            + "\"Nimble Feet\",\"nimble\"],[1,\"First Strike\",\"firststrike\"],[2,\"Life Leech\",\"leech\"],[2,\"Momentum\",\"momentum\"]],\"cleric\":[[0,\"Guardian\",\"guardian\"],[0,\"I"
            + "ron Resolve\",\"resolve\"],[1,\"Mana Flow\",\"manaflow\"],[1,\"Second Wind\",\"secondwind\"],[2,\"Elementalist\",\"elemental\"],[2,\"Thorns\",\"thorns\"]],\"archer\":[[0,\""
            + "Keen Eye\",\"keen\"],[0,\"Executioner\",\"executioner\"],[1,\"First Strike\",\"firststrike\"],[1,\"Nimble Feet\",\"nimble\"],[2,\"Elementalist\",\"elemental\"],[2,\"Momen"
            + "tum\",\"momentum\"]],\"vampire\":[[0,\"Life Leech\",\"leech\"],[0,\"Second Wind\",\"secondwind\"],[1,\"Executioner\",\"executioner\"],[1,\"Nimble Feet\",\"nimble\"],[2,\"Sp"
            + "ell Echo\",\"echo\"],[2,\"Iron Resolve\",\"resolve\"]],\"tamer\":[[0,\"Guardian\",\"guardian\"],[0,\"Momentum\",\"momentum\"],[1,\"Riposte\",\"counter\"],[1,\"Thorns\",\"thor"
            + "ns\"],[2,\"Iron Resolve\",\"resolve\"],[2,\"Second Wind\",\"secondwind\"]],\"merchant\":[[0,\"Keen Eye\",\"keen\"],[0,\"Momentum\",\"momentum\"],[1,\"Guardian\",\"guardian\""
            + "],[1,\"Thorns\",\"thorns\"],[2,\"Life Leech\",\"leech\"],[2,\"Executioner\",\"executioner\"]],\"apothecary\":[[0,\"Mana Flow\",\"manaflow\"],[0,\"Iron Resolve\",\"resolve\""
            + "],[1,\"Spell Echo\",\"echo\"],[1,\"Elementalist\",\"elemental\"],[2,\"Guardian\",\"guardian\"],[2,\"Second Wind\",\"secondwind\"]],\"gunner\":[[0,\"Keen Eye\",\"keen\"],[0,"
            + "\"Executioner\",\"executioner\"],[1,\"First Strike\",\"firststrike\"],[1,\"Momentum\",\"momentum\"],[2,\"Elementalist\",\"elemental\"],[2,\"Nimble Feet\",\"nimble\"]],\"bu"
            + "siness\":[[0,\"Momentum\",\"momentum\"],[0,\"Keen Eye\",\"keen\"],[1,\"Guardian\",\"guardian\"],[1,\"Iron Resolve\",\"resolve\"],[2,\"Life Leech\",\"leech\"],[2,\"Riposte\","
            + "\"counter\"]],\"smith\":[[0,\"Thorns\",\"thorns\"],[0,\"Riposte\",\"counter\"],[1,\"Guardian\",\"guardian\"],[1,\"Second Wind\",\"secondwind\"],[2,\"Elementalist\",\"element"
            + "al\"],[2,\"Executioner\",\"executioner\"]]},\"passives\":{\"secondwind\":\"Second Wind\",\"counter\":\"Riposte\",\"firststrike\":\"First Strike\",\"keen\":\"Keen Eye\",\"echo"
            + "\":\"Spell Echo\",\"leech\":\"Life Leech\",\"thorns\":\"Thorns\",\"nimble\":\"Nimble Feet\",\"momentum\":\"Momentum\",\"resolve\":\"Iron Resolve\",\"executioner\":\"Executioner"
            + "\",\"guardian\":\"Guardian\",\"manaflow\":\"Mana Flow\",\"elemental\":\"Elementalist\"}}";

    private static JSONObject cat;

    static synchronized JSONObject catalog() {
        try {
            if (cat == null) {
                JSONObject c = new JSONObject(CATALOG), c2 = new JSONObject(CATALOG2);
                for (String part : new String[]{"shop", "skills"}) {
                    JSONObject add = c2.getJSONObject(part), to = c.getJSONObject(part);
                    for (Iterator<String> i = add.keys(); i.hasNext(); ) { String k = i.next(); to.put(k, add.get(k)); }
                }
                for (String part : new String[]{"trees", "classes", "drops", "rarity"}) c.put(part, c2.get(part));
                JSONObject c3 = new JSONObject(CATALOG3), c4 = new JSONObject(CATALOG4);
                for (JSONObject more : new JSONObject[]{c3, c4})
                    for (String part : new String[]{"shop", "monsters", "jobs", "skills", "trees", "classes"}) {
                        JSONObject add = more.optJSONObject(part), to = c.getJSONObject(part);
                        if (add != null) for (Iterator<String> i = add.keys(); i.hasNext(); ) { String k = i.next(); to.put(k, add.get(k)); }
                    }
                if (c4.has("recipes")) c.put("recipes", c4.get("recipes")); // v0.18: crafting
                if (c4.has("mounts")) c.put("mounts", c4.get("mounts"));
                if (c4.has("passives")) c.put("passives", c4.get("passives"));
                { // v0.31: fifty more monsters, and what the water ones drop
                    JSONObject c5 = new JSONObject(Catalog5.JSON), m5 = c5.getJSONObject("monsters"), mTo = c.getJSONObject("monsters"), d5 = c5.getJSONObject("drops");
                    for (Iterator<String> i = m5.keys(); i.hasNext(); ) { String k = i.next(); mTo.put(k, m5.get(k)); }
                    for (Iterator<String> i = d5.keys(); i.hasNext(); ) { String k = i.next(); c.getJSONObject("drops").put(k, d5.get(k)); }
                }
                { // v0.33: more skills for every class, tomes, scrolls, martial manuals and the Taunt Bell
                    JSONObject c7 = new JSONObject(Catalog7.JSON);
                    for (String part : new String[]{"skills", "shop"}) {
                        JSONObject add = c7.getJSONObject(part), to = c.getJSONObject(part);
                        for (Iterator<String> i = add.keys(); i.hasNext(); ) { String k = i.next(); to.put(k, add.get(k)); }
                    }
                    JSONObject js7 = c7.getJSONObject("jobskills"), jobs7 = c.getJSONObject("jobs");
                    for (Iterator<String> i = js7.keys(); i.hasNext(); ) {
                        String j = i.next(); JSONObject job = jobs7.optJSONObject(j); if (job == null) continue;
                        JSONArray more = js7.getJSONArray(j), list = job.getJSONArray("skills");
                        for (int q = 0; q < more.length(); q++) list.put(more.get(q));
                    }
                }
                { // v0.38b: mounts carry you farther than walking (walking reaches 10 km)
                    JSONObject ms = c.optJSONObject("mounts");
                    if (ms != null) for (String[] mr : new String[][]{{"horse", "15000"}, {"wolf", "15000"}, {"turtle", "15000"}, {"griffin", "25000"}})
                        if (ms.optJSONObject(mr[0]) != null) ms.getJSONObject(mr[0]).put("range", Integer.parseInt(mr[1]));
                }
                { // v0.51: mounts ride faster on the ground they suit (about 1.6x); their weak ground stays as it was
                    JSONObject ms = c.optJSONObject("mounts");
                    String[][] sp = {{"horse", "3.5", "2.9", "1.8", "0"}, {"wolf", "2.4", "2.6", "3.2", "0.4"}, {"turtle", "0.9", "0.9", "0.8", "4.0"}, {"griffin", "3.5", "3.5", "3.5", "3.5"}};
                    if (ms != null) for (String[] m : sp) { JSONObject x = ms.optJSONObject(m[0]); if (x == null) continue;
                        x.put("speed", new JSONObject().put("road", Double.parseDouble(m[1])).put("open", Double.parseDouble(m[2])).put("forest", Double.parseDouble(m[3])).put("water", Double.parseDouble(m[4]))); }
                }
                { // v0.37: thirty more trinkets and their recipes
                    JSONObject c9 = new JSONObject(Catalog9.JSON);
                    for (String part : new String[]{"shop", "recipes"}) {
                        JSONObject add = c9.getJSONObject(part), to = c.optJSONObject(part); if (to == null) c.put(part, to = new JSONObject());
                        for (Iterator<String> i = add.keys(); i.hasNext(); ) { String k = i.next(); to.put(k, add.get(k)); }
                    }
                }
                { // v0.35: class kits and crossroads in every skill tree
                    JSONObject c8 = new JSONObject(Catalog8.JSON), sk8 = c8.getJSONObject("skills"), skTo = c.getJSONObject("skills");
                    for (Iterator<String> i = sk8.keys(); i.hasNext(); ) { String k = i.next(); skTo.put(k, sk8.get(k)); }
                    c.put("kits", c8.getJSONObject("kits"));
                    JSONObject ta = c8.getJSONObject("treeadd"), trs = c.getJSONObject("trees");
                    for (Iterator<String> i = ta.keys(); i.hasNext(); ) {
                        String j = i.next(); JSONObject t = trs.optJSONObject(j); if (t == null) continue;
                        JSONArray more = ta.getJSONArray(j), nodes = t.getJSONArray("nodes");
                        for (int q = 0; q < more.length(); q++) nodes.put(more.get(q));
                    }
                }
                { // v0.45: the 12 class tree skills the game did not have yet (War Cry, Dragoon's Leap, Arcane Nova, ...)
                    JSONObject add = new JSONObject(CT_SKILLS).getJSONObject("skills"), skTo = c.getJSONObject("skills");
                    for (Iterator<String> i = add.keys(); i.hasNext(); ) { String k = i.next(); skTo.put(k, add.get(k)); }
                }
                c.getJSONObject("shop").put("i_mscroll", new JSONObject().put("kind", "item").put("name", "Main Class Change Scroll").put("price", 10000).put("rar", 3).put("merchant", true)
                        .put("d", "Changes your main class. Your level stays; the new class starts at Novice. Classes you have held before need no scroll.")); // v0.45
                { JSONObject sh = c.getJSONObject("shop"); // v0.48: for monster passives (used from a card's view)
                    sh.put("i_appraise", new JSONObject().put("kind", "item").put("name", "Appraisal Scroll").put("price", 1500).put("rar", 2).put("merchant", true)
                            .put("d", "Reveals all hidden Traits on one monster card."));
                    sh.put("i_rune", new JSONObject().put("kind", "item").put("name", "Rune of Change").put("price", 5000).put("rar", 3).put("merchant", true).put("notrade", true)
                            .put("d", "Rerolls all Traits on one monster card; they may come out weaker. 3 per card. Dropped by Mimics. Cannot be traded."));
                    sh.put("i_runed", new JSONObject().put("kind", "item").put("name", "Rune of Destiny").put("price", 0).put("rar", 4).put("merchant", true).put("notrade", true)
                            .put("d", "Rerolls all Traits on one monster card: 3 or more, or 1 Legendary. Ignores the rune limit. Cannot be traded.")); }
                { // v0.45: the 570 hybrid skills (CatalogHy)
                    JSONObject add = new JSONObject(CatalogHy.json()).getJSONObject("skills"), skTo = c.getJSONObject("skills");
                    for (Iterator<String> i = add.keys(); i.hasNext(); ) { String k = i.next(); skTo.put(k, add.get(k)); }
                }
                { // v0.45: Wave 2, the 9 new classes (CatalogW2): jobs, skills, starter trees and Master classes
                    JSONObject w2 = new JSONObject(CatalogW2.json());
                    for (String part : new String[]{"jobs", "skills", "trees", "classes"}) {
                        JSONObject add = w2.getJSONObject(part), to = c.optJSONObject(part); if (to == null) c.put(part, to = new JSONObject());
                        for (Iterator<String> i = add.keys(); i.hasNext(); ) { String k = i.next(); to.put(k, add.get(k)); }
                    }
                }
                { // v0.32: sixty-three more monsters
                    JSONObject m6 = new JSONObject(Catalog6.JSON).getJSONObject("monsters"), mTo = c.getJSONObject("monsters");
                    for (Iterator<String> i = m6.keys(); i.hasNext(); ) { String k = i.next(); mTo.put(k, m6.get(k)); }
                }
                { // v0.54: the cozy family (CatalogCozy): 80 friendly creatures for the daytime, two Twilight items, and older friendly monsters joining them
                    JSONObject cz = new JSONObject(CatalogCozy.json()), mc = cz.getJSONObject("monsters"), mTo = c.getJSONObject("monsters"), it = cz.getJSONObject("items"), shTo = c.getJSONObject("shop");
                    for (Iterator<String> i = mc.keys(); i.hasNext(); ) { String k = i.next(); mTo.put(k, mc.get(k)); }
                    for (Iterator<String> i = it.keys(); i.hasNext(); ) { String k = i.next(); shTo.put(k, it.get(k)); }
                    JSONArray old = cz.getJSONArray("oldCozy");
                    for (int i = 0; i < old.length(); i++) { JSONObject m = mTo.optJSONObject(old.getString(i)); if (m != null) m.put("cozy", true); }
                }
                // v0.19: passive skills at the end of every path of every tree, and a gift for every ascended class
                JSONObject tp = c4.optJSONObject("treeplus"), trees = c.getJSONObject("trees");
                if (tp != null) for (Iterator<String> i = tp.keys(); i.hasNext(); ) {
                    String job = i.next(); JSONObject tree = trees.optJSONObject(job); if (tree == null) continue;
                    JSONArray nodes = tree.getJSONArray("nodes"), add = tp.getJSONArray(job);
                    for (int k = 0; k < add.length(); k++) {
                        JSONArray x = add.getJSONArray(k); int b = x.getInt(0);
                        String last = null; for (int n = 0; n < nodes.length(); n++) if (nodes.getJSONObject(n).getInt("b") == b) last = nodes.getJSONObject(n).getString("id");
                        nodes.put(new JSONObject().put("id", job + "_p" + b + k).put("name", x.getString(1)).put("b", b).put("passive", x.getString(2)).put("need", last));
                    }
                }
                String[] gifts = {"laststand", "doubleturn", "aura", "sanctuary"};
                JSONObject cls = c.getJSONObject("classes"); int gi = 0;
                for (Iterator<String> i = cls.keys(); i.hasNext(); ) { JSONArray l = cls.getJSONArray(i.next()); for (int k = 0; k < l.length(); k++) if (!l.getJSONObject(k).has("passive")) l.getJSONObject(k).put("passive", gifts[(gi + k) % 4]); gi++; }
                JSONObject d3 = c3.getJSONObject("drops"), dTo = c.getJSONObject("drops");
                for (Iterator<String> i = d3.keys(); i.hasNext(); ) { String k = i.next(); JSONArray a = d3.getJSONArray(k); for (int j = 0; j < a.length(); j++) dTo.getJSONArray(k).put(a.get(j)); }
                // rarity and bag category for the older things: dearer gear is rarer
                JSONObject shop = c.getJSONObject("shop");
                for (Iterator<String> i = shop.keys(); i.hasNext(); ) {
                    JSONObject it = shop.getJSONObject(i.next());
                    if (!it.has("rar")) it.put("rar", it.optInt("price") >= 600 ? 2 : it.optInt("price") >= 300 ? 1 : 0);
                    if (!it.has("cat")) {
                        String k = it.getString("kind");
                        it.put("cat", k.equals("item") ? (it.has("heal") || it.has("sp") || it.has("revive") || it.has("cure") ? "heal" : "battle") : k.equals("mat") ? "mat" : "gear");
                    }
                }
                { // v0.53 fix: every monster carries its real tier. Older ones kept it only in TIER_LIST, so code reading the "tier"
                  // field (support card drops, shields, the card duel) treated them as tier 1. Unlisted monsters count as tier 2, as tierOf does.
                    JSONObject ms = c.getJSONObject("monsters");
                    for (Iterator<String> i = ms.keys(); i.hasNext(); ) { String k = i.next(); JSONObject m = ms.getJSONObject(k); if (m.has("tier")) continue;
                        int t = 2; for (String row : TIER_LIST) if ((" " + row.substring(2) + " ").contains(" " + k + " ")) { t = row.charAt(0) - '0'; break; }
                        m.put("tier", t); }
                }
                { // v0.66: Brave Point and SP sharing skills, learned from books (owner: "Add skills with BP regeneration and SP share")
                    JSONObject sk = c.getJSONObject("skills"), shopR = c.getJSONObject("shop");
                    Object[][] R = {
                            // id, name, kind, to, sp, extra fields (JSON), classes, book kind, book price, rarity, description
                            {"r_warcry", "War Cry", "buff", "party", 8, "{\"rally\":true,\"bp\":1}", "warrior,guardian,smith,vampire", "manual", 600, 1, "Grants 1 BP to the party"},
                            {"r_secondwind", "Second Wind", "buff", "self", 0, "{\"rally\":true,\"bp\":2,\"hpCost\":0.12}", "warrior,thief,gunner,vampire,wayfarer", "manual", 500, 1, "Grants 2 BP. Costs 12% of max HP"},
                            {"r_rallyblow", "Rallying Blow", "hit", "one", 6, "{\"pow\":1.0,\"bpGain\":1}", "warrior,guardian,thief,archer,tamer,smith", "manual", 450, 0, "Deals ATK damage and Grants 1 BP"},
                            {"r_inspire", "Inspire", "buff", "ally", 10, "{\"rally\":true,\"bp\":2}", "bard,cleric,merchant,business,pilgrim", "scroll", 650, 1, "Grants 2 BP to one ally"},
                            {"r_chorus", "Kindred Chorus", "buff", "party", 18, "{\"rally\":true,\"bp\":1,\"spPct\":0.1}", "bard,cleric,pilgrim", "scroll", 1100, 2, "Grants 1 BP and Restores 10% SP to the party"},
                            {"r_spiritlink", "Spirit Link", "buff", "ally", 0, "{\"rally\":true,\"spGive\":0.3}", "mage,cleric,apothecary,stargazer,geomancer,chronomancer,hermit", "tome", 550, 1, "Shares 30% of max SP with one ally"},
                            {"r_manatide", "Mana Tide", "buff", "party", 0, "{\"rally\":true,\"spGive\":0.45}", "mage,cleric,geomancer,stargazer,chronomancer", "tome", 1000, 2, "Shares 45% of max SP among the party"},
                            // v0.66b: more support (owner: "Add more support skills. Shield giver etc")
                            {"s_aegis", "Aegis", "buff", "ally", 12, "{\"sup\":\"aegis\"}", "cleric,guardian,mage,pilgrim,hermit", "tome", 700, 1, "Grants one ally a shield of MAG x1.6 + 12% of their max HP for 3 rounds"},
                            {"s_bulwark", "Bulwark", "buff", "party", 20, "{\"sup\":\"bulwark\"}", "guardian,warrior,smith", "manual", 1000, 2, "Grants the party a shield of DEF x1.2 + 8% of max HP for 3 rounds"},
                            {"s_protect", "Protect", "buff", "ally", 8, "{\"sup\":\"protect\"}", "guardian,warrior,smith,tamer", "manual", 550, 1, "Takes the blows aimed at one ally for 3 rounds, at 70% damage"},
                            {"s_sanctuary", "Sanctuary", "buff", "party", 24, "{\"sup\":\"sanct\"}", "cleric,pilgrim,bard,geomancer", "scroll", 1200, 2, "The party takes 20% less damage for 3 rounds"},
                            {"s_phoenix", "Phoenix Blessing", "buff", "ally", 30, "{\"sup\":\"phoenix\"}", "cleric,apothecary,pilgrim", "scroll", 1500, 3, "If one ally falls within 5 rounds, they rise with 30% HP (once)"},
                            {"s_mirror", "Spell Mirror", "buff", "ally", 16, "{\"sup\":\"mirror\"}", "mage,chronomancer,stargazer,hermit", "tome", 900, 2, "Reflects spells aimed at one ally for 2 rounds"}};
                    for (Object[] r : R) {
                        JSONObject x = new JSONObject((String) r[5]).put("name", r[1]).put("kind", r[2]).put("to", r[3]).put("sp", r[4]).put("d", r[10]).put("cls", new JSONArray(java.util.Arrays.asList(((String) r[6]).split(","))));
                        if (!x.has("pow")) x.put("pow", 1);
                        sk.put((String) r[0], x);
                        String bk = (String) r[7], pre = bk.equals("manual") ? "Manual" : bk.equals("scroll") ? "Scroll" : "Tome";
                        shopR.put("bk_" + ((String) r[0]).substring(2) + (((String) r[0]).startsWith("s_") ? "s" : ""), new JSONObject().put("kind", "tome").put("book", bk).put("spell", r[0]).put("name", pre + " of " + r[1]).put("price", r[8]).put("rar", r[9]).put("cat", "gear").put("d", r[10]));
                    }
                }
                MonKinds.apply(c.getJSONObject("monsters")); // v0.79: monster types and their weak spots
                cat = c;
            }
        } catch (JSONException e) {
            throw new IllegalStateException(e);
        }
        return cat;
    }

    private static SharedPreferences p(Context c) { return c.getSharedPreferences("hero", Context.MODE_PRIVATE); }

    private static JSONObject me(Context c) throws JSONException {
        JSONObject h = new JSONObject(p(c).getString("me", "{}"));
        genLoad(h);
        return h;
    }

    private static void save(Context c, JSONObject h) { p(c).edit().putString("me", h.toString()).commit(); }
    static void saveHero(Context c, JSONObject h) { save(c, h); } // v0.47: for SupCards

    static String day() { return Steps.day(System.currentTimeMillis()); }

    static String week() { Calendar k = Calendar.getInstance(); k.setFirstDayOfWeek(Calendar.MONDAY); k.setMinimalDaysInFirstWeek(4); return k.get(Calendar.YEAR) + "w" + k.get(Calendar.WEEK_OF_YEAR); }

    static int level(int xp) { int l = 1; while (l < 9999 && xp >= need(l)) l++; return l; } // no top level any more (v0.27)

    /** XP to reach the next level from level l. */
    static int need(int l) { return (int) Math.round(40 * Math.pow(l, 1.6)); }

    // ---------- the page asks ----------
    static synchronized JSONObject act(Context c, String action, JSONObject a) throws JSONException {
        JSONObject h = me(c);
        CTX = a == null ? null : a.optJSONObject("ctx"); // v0.45: real-life context the page sends with forging, refining, battles and sales
        if (action.equals("mainclass")) { // v0.45: a new main class takes a Main Class Change Scroll; one you have held before is free
            String job = a.optString("job");
            if (!ctRules(h)) return err("Open the class tree first");
            if (!catalog().getJSONObject("jobs").has(job)) return err("Pick a class");
            if (job.equals(h.optString("job"))) return state(c);
            JSONObject jobs = h.optJSONObject("jobs");
            if (jobs == null) h.put("jobs", jobs = new JSONObject());
            boolean known = jobs.has(job);
            JSONObject items = h.getJSONObject("items");
            if (!known) { if (items.optInt("i_mscroll") <= 0) return err("A new main class needs a Main Class Change Scroll"); items.put("i_mscroll", items.optInt("i_mscroll") - 1); }
            JSONObject keep = new JSONObject();
            for (String k : JOB_OWN) if (h.has(k) && !k.equals("xp")) keep.put(k, h.get(k)); // one hero level for every class
            jobs.put(h.getString("job"), keep);
            JSONObject back = jobs.optJSONObject(job);
            for (String k : JOB_OWN) if (!k.equals("xp")) h.remove(k);
            if (back != null) for (String k : JOB_OWN) if (back.has(k) && !k.equals("xp")) h.put(k, back.get(k));
            if (back == null) h.put("rank", 0); // the new class starts at Novice and clears its own trials
            JSONObject cs = h.getJSONObject("cs2"), subOf = cs.optJSONObject("subOf");
            if (subOf == null) cs.put("subOf", subOf = new JSONObject());
            String oldMain = cs.optString("main", ""), newMain = CT_JOB_KEY.optString(job, "");
            if (!oldMain.isEmpty()) { if (cs.has("sub")) subOf.put(oldMain, cs.getString("sub")); else subOf.remove(oldMain); }
            cs.put("main", newMain); cs.remove("sub"); if (subOf.has(newMain)) cs.put("sub", subOf.getString(newMain));
            cs.put("stale", true); // the page works the tree summary out again for the new main
            if (wave2(job)) cs.put("live", true); // v0.45: Wave 2 classes have only the class tree
            h.put("job", job).put("weapon", starter(job));
            if (!has(h.getJSONArray("owned"), starter(job))) h.getJSONArray("owned").put(starter(job));
            JSONObject ns = null; try { ns = stats(h); } catch (JSONException e) {}
            if (ns != null) h.put("cur", new JSONObject().put("hp", ns.getInt("hp")).put("sp", ns.getInt("sp")).put("at", System.currentTimeMillis()));
            save(c, h);
            return state(c).put("changed", known ? "switched" : "scroll");
        }
        if (action.equals("ctreset")) { // v0.45: resetting the tree is free in the first week; after that it costs 500 Lumens
            JSONObject cs = h.optJSONObject("cs2");
            long conv = cs == null ? 0 : cs.optLong("convAt", 0);
            if (cs != null && cs.optBoolean("live") && conv > 0 && System.currentTimeMillis() - conv > 7 * 864e5 && !Wallet.spend(c, 500, "Class tree reset")) return err("A reset costs 500 Lumens");
            return state(c);
        }
        if (action.equals("create")) {
            String job = a.optString("job");
            if (!catalog().getJSONObject("jobs").has(job)) return err("Pick a job");
            boolean fresh = !h.has("job");
            if (!fresh && ctRules(h) && !job.equals(h.optString("job"))) return err("Change your main class in the Class tree"); // v0.45
            if (!fresh) h.put("oldJob", h.getString("job"));
            if (!fresh && !job.equals(h.optString("job")) && !Wallet.spend(c, 100, "Job change")) return err("A new job costs 100 Lumens");
            if (!fresh && !job.equals(h.optString("job"))) { // each hero class has its own level: put this one's away, take out the new one's
                JSONObject jobs = h.optJSONObject("jobs");
                if (jobs == null) h.put("jobs", jobs = new JSONObject());
                JSONObject keep = new JSONObject();
                for (String k : JOB_OWN) if (h.has(k)) keep.put(k, h.get(k));
                jobs.put(h.getString("job"), keep);
                JSONObject back = jobs.optJSONObject(job);
                for (String k : JOB_OWN) h.remove(k);
                h.put("xp", 0);
                if (back != null) for (String k : JOB_OWN) if (back.has(k)) h.put(k, back.get(k));
                if (back == null) h.put("rank", 0); // a class never played starts as an Amateur
                JSONObject ns = null; try { h.put("job", job); ns = stats(h); } catch (JSONException e) {}
                if (ns != null) h.put("cur", new JSONObject().put("hp", ns.getInt("hp")).put("sp", ns.getInt("sp")).put("at", System.currentTimeMillis()));
            }
            h.put("job", job).put("look", look(a.optJSONObject("look"))).put("name", cut(a.optString("name"), 16));
            if (fresh) {
                h.put("xp", 0).put("owned", new JSONArray().put("w_bsword").put("w_wspear").put("w_rdagger").put("w_ostaff").put("a_cloth"))
                        .put("items", new JSONObject()).put("spells", new JSONArray())
                        .put("armor", "a_cloth").put("kills", new JSONObject()).put("rank", 0);
            }
            h.put("weapon", starter(job));
            if (wave2(job) && CT_JOB_KEY.has(job)) { // v0.45: a Wave 2 hero starts on the class tree
                JSONObject cs0 = h.optJSONObject("cs2"); if (cs0 == null) h.put("cs2", cs0 = new JSONObject());
                cs0.put("v2", 1).put("live", true).put("main", CT_JOB_KEY.getString(job)).put("stale", true);
            }
            if (!has(h.getJSONArray("owned"), starter(job))) h.getJSONArray("owned").put(starter(job)); // a new class brings its own first weapon

            h.remove("oldJob");
            save(c, h);
            return state(c);
        }
        if (!h.has("job")) return state(c);
        if (action.equals("look")) { h.put("look", look(a.optJSONObject("look"))).put("name", cut(a.optString("name"), 16)); save(c, h); }
        else if (action.equals("equip")) {
            String id = a.optString("id");
            JSONObject it = catalog().getJSONObject("shop").optJSONObject(id);
            // v0.36: gear that came in as a bag item (chests, quest rewards) moves to your gear when you put it on
            if (it != null && !has(h.getJSONArray("owned"), id) && !"item".equals(it.optString("kind")) && h.getJSONObject("items").optInt(id) > 0) {
                h.getJSONArray("owned").put(id); take(h, id, 1);
            }
            if (it == null || !has(h.getJSONArray("owned"), id)) return err("You do not have that");
            if (it.getString("kind").equals("weapon")) {
                h.put("weapon", id); // any weapon goes in your hand; one not made for your class is weaker there (see offhand)
            } else if (it.getString("kind").equals("armor")) h.put("armor", id);
            else if (it.getString("kind").equals("accessory")) { // two accessory slots: tap again to take it off
                if (id.equals(h.optString("acc"))) h.put("acc", "");
                else if (id.equals(h.optString("acc2"))) h.put("acc2", "");
                else if (h.optString("acc").isEmpty()) h.put("acc", id);
                else if (h.optString("acc2").isEmpty()) h.put("acc2", id);
                else { h.put("acc2", h.optString("acc")); h.put("acc", id); }
            }
            save(c, h);
        } else if (action.equals("buy")) {
            String id = a.optString("id");
            JSONObject it = catalog().getJSONObject("shop").optJSONObject(id);
            JSONObject shopAt = a.optJSONObject("shop");
            boolean church = shopAt != null && "church".equals(shopAt.optString("sells"));
            if (it == null || (church ? churchPrice(id) <= 0 : it.getInt("price") <= 0)) return err("Not for sale");
            String kind = it.getString("kind");
            if (shopAt == null) return err("Visit a shop on the map to buy this");
            String sells = shopAt.optString("sells");
            if (!sells(sells, kind) || !stock(sells, shopAt.optDouble("lat"), shopAt.optDouble("lon")).contains(id)) return err("This shop does not sell that this week");
            if (far(c, shopAt.optDouble("lat"), shopAt.optDouble("lon"), 150) > 0) return err("Walk to the shop first");
            if (!kind.equals("item") && !kind.equals("mat") && has(h.getJSONArray("owned"), id)) return err("You have it already");
            if (kind.equals("tome") && has(h.getJSONArray("spells"), it.getString("spell"))) return err("You know that spell");
            int deal = church ? 0 : deals(sells, shopAt.optDouble("lat"), shopAt.optDouble("lon")).optInt(id);
            if (id.equals("i_rune") && Passives.runeLeft(h) <= 0) return err("Sold out");
            if (!Wallet.spend(c, church ? churchPrice(id) : price(h, it, deal), it.getString("name"))) return err("Not enough Lumens");
            if (id.equals("i_rune")) Passives.runeBought(h);
            if (kind.equals("item") || kind.equals("mat")) h.getJSONObject("items").put(id, h.getJSONObject("items").optInt(id) + 1);
            else if (kind.equals("tome")) h.getJSONArray("spells").put(it.getString("spell"));
            else h.getJSONArray("owned").put(id);
            save(c, h);
        } else if (action.matches("forgeseal|refine|appraise|potsmith|potseal|potreroll")) { return potAction(c, h, action, a);
        } else if (action.equals("scrap")) { return scrap(c, h, a.optString("id"));
        } else if (action.equals("openbox")) { return openBox(c, h, a.optString("id"));
        } else if (action.matches("shrine|title|titleseen|seasonclaim|roadboss|tower")) { return lifeAction(c, h, action, a);
        } else if (action.equals("weather")) { return new JSONObject().put("weather", weather(c, a.optDouble("lat"), a.optDouble("lon")));
        } else if (action.equals("craft")) { return craft(c, h, a.optString("id"), a.optInt("times", 1));
        } else if (action.equals("evolvecard")) { return evolveCard(c, h, a.optString("key"));
        } else if (action.equals("design")) { // seal card designs: buy one, or use one you have
            String id = a.optString("id"); int price = designPrice(id);
            if (price < 0) return err("No such design");
            JSONArray own = h.optJSONArray("designs"); if (own == null) h.put("designs", own = new JSONArray().put("classic"));
            if (a.optBoolean("buy")) {
                if (has(own, id)) return err("You already have this design");
                if (price > 0 && !Wallet.spend(c, price, "Card design")) return err("You need " + price + " Lumens");
                own.put(id);
            } else if (!has(own, id)) return err("Buy this design first");
            h.put("design", id); save(c, h);
            return me(c);
        } else if (action.equals("mount")) { // ride a mount you have, or walk (id "")
            String m = a.optString("id");
            if (m.equals("pet")) { // v0.37: ride your pet card once it is grown: sea monsters swim, great ones fly, the rest run
                JSONObject pc = h.has("pet") ? cardOf(h, h.getString("pet")) : null;
                if (pc == null) return err("Take a pet along first");
                if (pc.optInt("evo") < 1 || pc.optInt("lv", 1) < 30) return err("Your pet must be level 30 and evolved once to carry you");
                JSONObject pm = catalog().getJSONObject("monsters").optJSONObject(pc.getString("id"));
                String ar = pm == null ? "" : pm.optString("area");
                m = ar.matches("sea|water") ? "turtle" : tierOf(pc.getString("id")) >= 4 ? "griffin" : "wolf";
                JSONArray ms = h.optJSONArray("mounts"); if (ms == null) h.put("mounts", ms = new JSONArray()); if (!has(ms, m)) ms.put(m);
                h.put("mount", m).put("petRide", pc.getString("id")); save(c, h); return state(c);
            }
            if (!m.isEmpty() && (h.optJSONArray("mounts") == null || !has(h.getJSONArray("mounts"), m))) return err("You do not have that mount");
            h.put("mount", m); save(c, h);
        } else if (action.equals("idle")) { return idle(c, h);
        } else if (action.equals("vehicle")) { return vehicle(c, h, a);
        } else if (action.equals("teach")) { return teach(c, h, a);
        } else if (action.equals("packseen")) { h.remove("packNew"); save(c, h);
        } else if (action.equals("xmas")) { // v0.58: the Christmas 2026 gift, once per player, 24 Dec to 6 Jan
            if (!xmasOpen(h)) return err("Your Christmas gift is already open");
            Random r = new SecureRandom();
            JSONObject items = h.getJSONObject("items"), got = new JSONObject();
            String[][] G = {{"i_elixir", "30"}, {"i_hipotion", "99"}, {"i_ether", "99"}, {"m_ore", "200"}, {"i_seal3", "25"}, {"i_dkey", "25"}, {"i_dlens", "25"},
                            {"i_smithseal", "10"}, {"i_appseal", "10"}, {"i_wbox", "10"}, {"i_abox", "10"}, {"i_tbox", "10"}, {"i_lure", "50"}, {"i_chestfind", "1"}};
            JSONObject shopX = catalog().getJSONObject("shop");
            for (String[] g : G) { if (!shopX.has(g[0])) continue; int n = Integer.parseInt(g[1]); if (g[0].equals("i_chestfind") && items.optInt(g[0]) > 0) continue; items.put(g[0], items.optInt(g[0]) + n); got.put(g[0], n); }
            SupCards.starter(h); h.put("starterPacks", h.optInt("starterPacks") + 10); // 10 free booster packs (owner cut it from 50, 24 Dec)
            h.put("xmas2026", true); save(c, h);
            Wallet.add(c, 20000, "Christmas gift");
            return state(c).put("xmas", new JSONObject().put("items", got).put("coins", 20000).put("packs", 10));
        } else if (action.equals("welcomeseen")) { h.remove("welcomeNew"); save(c, h);
        } else if (action.equals("deals")) { // what a shop charges you this week: its deals and your prices
            JSONObject shopAt = a.optJSONObject("shop");
            if (shopAt == null) return err("?");
            String sells = shopAt.optString("sells");
            JSONObject d = deals(sells, shopAt.optDouble("lat"), shopAt.optDouble("lon")), pr = new JSONObject(), shop = catalog().getJSONObject("shop");
            for (Iterator<String> it = shop.keys(); it.hasNext(); ) { String id = it.next(); JSONObject x = shop.getJSONObject(id); if (x.getInt("price") > 0 && sells(sells, x.getString("kind"))) pr.put(id, price(h, x, d.optInt(id))); }
            if (sells.equals("church")) { d = new JSONObject(); pr = new JSONObject(); for (String[] r : CHURCH) pr.put(r[0], Integer.parseInt(r[1])); }
            JSONArray stk = new JSONArray(); for (String id : stock(sells, shopAt.optDouble("lat"), shopAt.optDouble("lon"))) stk.put(id);
            JSONObject dout = state(c).put("deals", d).put("prices", pr).put("stock", stk);
            if (sells.equals("all") && Passives.runeDay()) dout.put("runeLeft", Passives.runeLeft(h));
            return dout;
        } else if (action.startsWith("sup") && action.length() > 3) return SupCards.act(c, h, action, a); // v0.47: support cards
        else if (action.equals("pasreveal") || action.equals("passet") || action.equals("pasuse")) return Passives.act(c, h, action, a); // v0.48: hidden passives
        else if (action.equals("encounter")) return encounter(c, h, a);
        else if (action.equals("end")) return end(c, h, a);
        else if (action.equals("spirit")) return spirit(c, a);
        else if (action.equals("chest")) return chestOpen(c, h, a);       // v0.53: treasure chests on the world grid
        else if (action.equals("chestfind")) return chestFind(c, h, a);   // v0.53: the Chest Finder
        else if (action.equals("world")) return world(c, h, a);
        else if (action.equals("bell")) { // v0.54: ring a Twilight Bell: day and night creatures both roam for 30 minutes
            JSONObject items = h.getJSONObject("items");
            if (items.optInt("i_bell") <= 0) return err("You have no Twilight Bell. Apothecaries and the merchant sell them");
            items.put("i_bell", items.optInt("i_bell") - 1); save(c, h);
            long now = System.currentTimeMillis(), until = Math.max(now, p(c).getLong("bellUntil", 0)) + 30 * 60_000L;
            p(c).edit().putLong("bellUntil", until).commit();
            return state(c).put("bellUntil", until);
        }
        else if (action.equals("recruit")) {
            String id = a.optString("id");
            JSONObject rc = recruitsState(c, h).optJSONObject(id);
            if (rc == null || rc.optBoolean("joined")) return err("?");
            if (rc.getInt("n") < rc.getInt("need")) return err("Finish the mission first");
            JSONArray party = h.optJSONArray("party");
            if (party == null) h.put("party", party = new JSONArray());
            party.put(id);
            JSONArray tm = team(h);
            if (tm.length() < teamCap(h)) tm.put(id);
            save(c, h);
        } else if (action.equals("tform")) { // v0.45: a Tamer's formation
            if (!tamerRules(h)) return err("Only a Tamer chooses a formation");
            String f2 = a.optString("f").equals("pack") ? "pack" : "mixed";
            h.put("tform", f2);
            save(c, h); return state(c);
        } else if (action.equals("team")) { // who fights beside you: up to 3 adventurers you recruited
            JSONArray ids = a.optJSONArray("ids"), party = h.optJSONArray("party"), tm = new JSONArray();
            if (ids != null) for (int i = 0; i < ids.length() && tm.length() < teamCap(h); i++) {
                String id = ids.optString(i);
                if (party != null && has(party, id) && !has(tm, id)) tm.put(id);
            }
            h.put("team", tm); h.remove("ally");
            save(c, h);
        } else if (action.equals("pet")) { // a sealed monster that fights for you: id:variant:shiny of one of your cards, or empty
            String key = a.optString("key");
            if (!key.isEmpty()) Passives.front(h, a.optLong("at"), key); // v0.48: the copy you chose (copies differ in their passives)
            if (a.optInt("slot") == 3) { // v0.45: a Beast Pack's third monster
                if (key.isEmpty()) h.remove("pet3"); else if (cardOf(h, key) != null && tamerPack(h)) h.put("pet3", key); else return err("Only a Tamer's Beast Pack takes a third monster");
                save(c, h); return state(c);
            }
            if (a.optInt("slot") == 2) { // a tamer's second pet
                if (key.isEmpty()) h.remove("pet2"); else if (cardOf(h, key) != null && h.optString("job").equals("tamer")) h.put("pet2", key); else return err("Only a tamer takes two pets");
                save(c, h); return state(c);
            }
            if (key.isEmpty()) h.remove("pet");
            else if (cardOf(h, key) != null) h.put("pet", key);
            else return err("You do not have that card");
            save(c, h);
        } else if (action.equals("ally")) {
            String id = a.optString("id");
            if (id.isEmpty()) h.remove("ally");
            else if (h.optJSONArray("party") != null && has(h.getJSONArray("party"), id)) h.put("ally", id);
            save(c, h);
        } else if (action.equals("use")) { // a potion or ether outside battle
            String id = a.optString("id");
            JSONObject items = h.getJSONObject("items"), it = catalog().getJSONObject("shop").optJSONObject(id);
            if (it == null || items.optInt(id) <= 0 || !(it.has("heal") || it.has("sp"))) return err(it != null && it.optBoolean("spirit") ? "A Spirit Elixir is used when your spirit sets off on a journey" : "You cannot use that here");
            JSONObject cur = cur(h);
            JSONObject stt = stats(h);
            cur.put("hp", Math.min(stt.getInt("hp"), cur.getInt("hp") + it.optInt("heal"))).put("sp", Math.min(stt.getInt("sp"), cur.getInt("sp") + it.optInt("sp")));
            h.put("cur", cur.put("at", System.currentTimeMillis()));
            items.put(id, items.optInt(id) - 1);
            save(c, h);
        }
        else if (action.equals("guild")) return guild(c, h, a);
        else if (action.equals("usesummon")) { if (!summon(c)) return err("No summons left today"); return state(c); }
        else if (action.equals("learn")) { // a node of the skill tree
            JSONObject n = node(h.getString("job"), a.optString("node"));
            JSONArray tree = h.optJSONArray("tree");
            if (tree == null) h.put("tree", tree = new JSONArray());
            if (n == null || has(tree, n.getString("id"))) return err("?");
            if (n.has("need") && !has(tree, n.getString("need"))) return err("Learn the one before it first");
            if (n.has("needAny")) { // v0.35: crossroads open from either side (or from enough of them)
                JSONArray na = n.getJSONArray("needAny"); int got = 0; for (int q = 0; q < na.length(); q++) if (has(tree, na.getString(q))) got++;
                if (got < n.optInt("needN", 1)) return err(n.optInt("needN", 1) > 1 ? "Learn " + n.getInt("needN") + " of the skills before it first" : "Learn one of the nodes it joins first");
            }
            if (stats(h).getInt("points") <= 0) return err("No skill points left. You get one each level");
            tree.put(n.getString("id"));
            save(c, h);
        } else if (action.equals("attr")) { // v0.29b: spare skill points go into training a stat, +2% each
            String q = a.optString("stat");
            if (!java.util.Arrays.asList(ATTR_STATS).contains(q)) return err("?");
            if (stats(h).getInt("points") <= 0) return err("No skill points left. You get one each level");
            JSONObject at = h.optJSONObject("attr"); if (at == null) h.put("attr", at = new JSONObject());
            at.put(q, at.optInt(q) + 1);
            save(c, h);
        } else if (action.equals("reset")) {
            boolean none = (h.optJSONArray("tree") == null || h.getJSONArray("tree").length() == 0) && (h.optJSONObject("attr") == null || h.getJSONObject("attr").length() == 0);
            if (none) return err("Nothing to reset");
            if (!Wallet.spend(c, 100, "Skill tree reset")) return err("A reset costs 100 Lumens");
            h.remove("tree"); h.remove("attr"); save(c, h);
        } else if (action.equals("rankup")) { // Amateur to full class, a Legendary trial roll, or the god's trial
            return rankUp(c, h);
        } else if (action.equals("ascend")) { // the hero's class evolves
            JSONObject q = ascension(c, h);
            if (h.has("cls")) return err("You have ascended already");
            if (rankOf(c, h) < 1) return err("Become a full " + catalog().getJSONObject("jobs").getJSONObject(h.getString("job")).getString("name") + " first");
            if (!q.optBoolean("done")) return err("Finish the ascension quest first");
            JSONArray cs = catalog().getJSONObject("classes").getJSONArray(h.getString("job"));
            String pick = a.optString("cls"); boolean ok = false;
            if (ctLive(h)) pick = pairOf(PURE_CLS, h.getString("job"), pick); // v0.45: the tree decides the path; the title comes from the open hybrid
            for (int i = 0; i < cs.length(); i++) ok |= cs.getJSONObject(i).getString("id").equals(pick);
            if (!ok) return err("Pick a class");
            take(h, "m_heart", 1); take(h, "m_crystal", 2);
            h.put("cls", pick).put("rank", 2); save(c, h);
        } else if (action.equals("evolve")) { // a spell grows into its stronger form
            String id = a.optString("skill");
            JSONObject m = h.optJSONObject("mastery");
            JSONArray ev = h.optJSONArray("evolved");
            if (ev == null) h.put("evolved", ev = new JSONArray());
            if (ctRules(h)) return err("Evolve skills with the Fork nodes in the Class tree"); // v0.45: Mastery is folded into the tree
            if (!has(stats(h).getJSONArray("skills"), id) || has(ev, id)) return err("?");
            if (m == null || m.optInt(id) < EVOLVE_USES) return err("Use it " + EVOLVE_USES + " times first");
            JSONObject items = h.getJSONObject("items");
            if (items.optInt("m_dust") < 1 || items.optInt("m_crystal") < 1) return err("You need Arcane Dust and a Mana Crystal. Monsters drop them, and churches sell them");
            take(h, "m_dust", 1); take(h, "m_crystal", 1);
            ev.put(id); save(c, h);
        } else if (action.equals("rbranch")) { // v0.45: place a recruit's branch points yourself (at a guild); the first time is free, then 200 Lumens
            String id = a.optString("id"); JSONArray party = h.optJSONArray("party");
            if (!ctLive(h) || recruitHy(id) == null || party == null || !has(party, id)) return err("?");
            JSONObject set = h.optJSONObject("rbr"); if (set == null) h.put("rbr", set = new JSONObject());
            if (set.has(id) && !Wallet.spend(c, 200, "Recruit training")) return err("Changing it costs 200 Lumens");
            if (a.optBoolean("auto")) set.remove(id); else set.put(id, Math.max(0, Math.min(20, a.optInt("a"))));
            save(c, h);
        } else if (action.equals("allyAscend")) { // an adventurer evolves
            String id = a.optString("id");
            JSONArray party = h.optJSONArray("party"), asc = h.optJSONArray("allyAsc");
            if (asc == null) h.put("allyAsc", asc = new JSONArray());
            if (party == null || !has(party, id) || has(asc, id)) return err("?");
            JSONObject bond = h.optJSONObject("bond");
            if (bond == null || bond.optInt(id) < ALLY_ASC) return err("Win " + ALLY_ASC + " battles together first");
            if (h.getJSONObject("items").optInt("m_heart") < 1) return err("You need a Monster Heart. Strong monsters drop them");
            take(h, "m_heart", 1);
            asc.put(id);
            { JSONObject rsA = recruitsState(c, h).optJSONObject(id); String job = rsA == null ? "" : rsA.optString("job"); JSONArray cs = catalog().getJSONObject("classes").optJSONArray(job);
              if (cs != null && cs.length() > 0) { String pick = cs.getJSONObject(0).getString("id"); for (int i = 0; i < cs.length(); i++) if (cs.getJSONObject(i).getString("id").equals(a.optString("cls"))) pick = a.optString("cls");
                JSONObject ac = h.optJSONObject("allyCls"); if (ac == null) h.put("allyCls", ac = new JSONObject()); ac.put(id, pick); } }
            save(c, h);
        } else if (action.equals("classtree")) { // v0.45: the new class tree's save; with "live" on, its summary sets stats and skills
            JSONObject s2 = a.optJSONObject("set");
            if (s2 == null || s2.toString().length() > 30000) return err("?");
            JSONObject sum = s2.optJSONObject("sum");
            if (sum != null) { // keep only skills the game knows, and sane stat bonuses
                JSONObject sk = catalog().getJSONObject("skills");
                JSONArray in = sum.optJSONArray("skills"), ok = new JSONArray();
                if (in != null) for (int i = 0; i < in.length() && i < 40; i++) if (sk.has(in.optString(i))) ok.put(in.optString(i));
                sum.put("skills", ok);
                JSONObject fx = sum.optJSONObject("fx"), fx2 = new JSONObject();
                if (fx != null) for (String q : new String[]{"hp", "sp", "atk", "mag", "def", "mdef", "spd", "dex"}) if (fx.has(q)) fx2.put(q, Math.max(0, Math.min(2, fx.optDouble(q))));
                sum.put("fx", fx2);
                JSONArray spIn = sum.optJSONArray("specials"), spOk = new JSONArray();
                if (spIn != null) for (int i = 0; i < spIn.length() && i < 40; i++) { String q = spIn.optString(i); if (q.length() <= 48) spOk.put(q); }
                sum.put("specials", spOk);
                JSONObject hyx = sum.optJSONObject("hyx"), hyx2 = new JSONObject(); // the hybrid's out-of-battle numbers, kept sane
                if (hyx != null) for (String q : new String[]{"shop", "sell", "coins", "drops", "exp"}) if (hyx.has(q)) hyx2.put(q, Math.max(0, Math.min(.5, hyx.optDouble(q))));
                sum.put("hyx", hyx2);
                JSONArray h2 = sum.optJSONArray("hyx2"), h2ok = new JSONArray(); // [{k, v, w}], at most 60, values 0 to 1
                if (h2 != null) for (int i = 0; i < h2.length() && h2ok.length() < 60; i++) { JSONObject x = h2.optJSONObject(i);
                    if (x != null && x.optString("k").matches("[a-zA-Z]{2,16}") && x.optString("w", "").matches("[a-z0-9]{0,12}"))
                        h2ok.put(new JSONObject().put("k", x.optString("k")).put("v", Math.max(0, Math.min(1, x.optDouble("v", 0)))).put("w", x.optString("w", ""))); }
                sum.put("hyx2", h2ok);
                for (String tk : new String[]{"title", "ltitle"}) if (!sum.optString(tk, "").matches("[A-Za-z '\u2019-]{0,32}")) sum.remove(tk);
            }
            JSONObject old2 = h.optJSONObject("cs2"); // v0.45: what only the server moves stays as it was
            if (old2 != null) { for (String k : new String[]{"subOf", "convAt", "subDay"}) { if (old2.has(k)) s2.put(k, old2.get(k)); else s2.remove(k); } }
            else s2.remove("subDay");
            if (!s2.has("convAt") && s2.has("v2")) s2.put("convAt", System.currentTimeMillis());
            if (s2.optBoolean("live") || s2.has("v2")) {
                String mk = CT_JOB_KEY.optString(h.optString("job"), ""); if (!mk.isEmpty()) s2.put("main", mk); // the main class follows your job; a scroll changes it
                String was = old2 == null ? "" : old2.optString("sub", ""), now = s2.optString("sub", "");
                String today = new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(new java.util.Date());
                if (!was.equals(now) && !was.isEmpty() && old2 != null && today.equals(old2.optString("subDay")) && (old2.optBoolean("live") || old2.has("v2"))) return err("A subclass can be bound once a day");
                if (!was.equals(now) && old2 != null && old2.has("v2")) s2.put("subDay", today); // the binding a conversion makes does not use up the day's swap
            }
            s2.remove("stale");
            if (wave2(h.optString("job"))) s2.put("live", true).put("v2", 1); // v0.45: Wave 2 classes have only the class tree
            if (s2.has("v2")) s2.put("live", true); // v0.45: once converted, the class tree is always used in battle
            h.put("cs2", s2); save(c, h);
        } else if (action.equals("live")) return live(c, h, a);
        else if (action.equals("journal")) { JSONObject jo = journalOut(c, h); return state(c).put("journal", jo); } // v0.63: gcall keeps the answer as the game state, so it comes with the state
        else if (action.equals("friendtalk")) return friendTalk(c, h, a.optString("id")); // v0.63
        else if (action.equals("dungeon")) return dungeon(c, h, a);
        else if (action.equals("trade")) return trade(c, h, a);
        else if (action.equals("market")) return market(c, h, a);   // v0.65: the friends' market board (Chat B)
        else if (action.equals("bounty")) return bounty(c, h, a);   // v0.65: bounties posted at shops (Chat B)
        else if (action.equals("daily")) return daily(c, h);
        else if (action.equals("roam")) return roam(c, a);
        return state(c);
    }

    // ---------- dungeons: a run through rooms of monsters, chests and traps, with a boss at the end ----------
    /** v0.54: dungeon bosses by theme (rotating weekly) and their titles. */
    static final java.util.Map<String, String[]> DUN_BOSSES = new java.util.HashMap<String, String[]>() {{
        put("cave", new String[]{"cragtroll", "crystalgolem", "minotaur", "basilisk"}); put("crypt", new String[]{"lich", "wraithlord", "gashadokuro", "draugr"});
        put("ruins", new String[]{"ironsentinel", "golemprague", "sphinx", "manticore"}); put("sea", new String[]{"tidewyrm", "coralwyrm", "sirenqueen", "hydra"}); }};
    static final java.util.Map<String, String> DUN_TITLE = new java.util.HashMap<String, String>() {{ put("cave", "Deep Tyrant"); put("crypt", "Barrow Lord"); put("ruins", "Ruin Warden"); put("sea", "Tide Terror"); }};
    /** v0.56: 24 dungeon themes. id, name, base look (cave|crypt|ruins|sea: god trials and boss tricks), area, monsters, bosses, boss title. */
    static final String[][] DUN_THEMES = {
        {"cave", "Cave", "cave", "wild", "", "", ""}, {"crypt", "Crypt", "crypt", "spirit", "", "", ""}, {"ruins", "Ruins", "ruins", "town", "", "", ""}, {"sea", "Sunken Grotto", "sea", "sea", "", "", ""},
        {"forge", "Molten Forge", "cave", "dry", "lavagolem,magmasalamander,emberimp,ashwraith,lavapup,emberfox,obsidiandrake", "ifrit,obsidiandrake,lavagolem,bennu", "Forge Tyrant"},
        {"tomb", "Sand Tomb", "ruins", "dry", "sanddjinn,dunescorpion,mirageserpent,deathworm,glassgolem,duneskink,sandreaper,scarabswarm,mummy", "sphinx,ammit,deathworm,sanddjinn", "Sand Pharaoh"},
        {"frost", "Frost Hollow", "cave", "wild", "icewolf,frostfang,yeti,yukionna,snowguard,frostjelly,wendigo", "yeti,fenrirwhelp,jackfrost,wendigo", "Frost King"},
        {"jungle", "Overgrown Temple", "ruins", "wild", "spider,webqueen,venomwasp,thornbriar,curupira,boitata,kinnari,orangpendek", "amaru,mapinguari,grootslang,webqueen", "Vine Sovereign"},
        {"bog", "Bog Mire", "crypt", "spirit", "bogwitch,rotwood,sigbin,elcoco,ghoul,lamia,tokoloshe", "rotwood,bogwitch,babayaga,nuckelavee", "Bog Queen"},
        {"crystal", "Crystal Caverns", "cave", "wild", "crystalgolem,golem,gleam,ironbeetle,beetle,tsuchinoko,kodama", "crystalgolem,golemprague,basilisk,qilin", "Prism Colossus"},
        {"fungal", "Fungal Depths", "cave", "wild", "mushroom,slime,mossling,sprite,spider,beetle,thornhog,mirebeast", "rotwood,webqueen,mirebeast,leshy", "Spore Mother"},
        {"clock", "Clockwork Vault", "ruins", "town", "armor,scrapgolem,golemite,ironsentinel,bomb,mimic,gargoyle", "ironsentinel,golemprague,bulgasari,lamassu", "Gear Engine"},
        {"manor", "Haunted Manor", "crypt", "spirit", "ghost,mirror,candlewraith,lantern,bakeneko,banshee,jackolantern", "wraithlord,koschei,erlking,nightmare", "Lord of the Manor"},
        {"bones", "Bone Catacombs", "crypt", "spirit", "skeleton,boneknight,bonehound,ghoul,wight,necro,gravewarden", "gashadokuro,draugr,lich,gravewarden", "Bone King"},
        {"sky", "Sky Citadel", "ruins", "wild", "hawk,harpy,windkite,stormhawk,tengu,sarimanok,kongamato", "skyroc,garuda,minokawa,simurgh", "Storm Lord"},
        {"abyss", "Abyssal Trench", "sea", "water", "abyssangler,deepeel,isonade,maelstrom,umibozu,inkling,grindylow", "leviathan,umibozu,maelstrom,abyssangler", "Abyss Lord"},
        {"coral", "Coral Palace", "sea", "water", "reefcrab,coralgolem,reefserpent,merknight,sirenwing,pearlclam,selkie", "coralwyrm,sirenqueen,tidewyrm,merknight", "Reef Monarch"},
        {"wreck", "Ghost Ship", "sea", "water", "drownedsailor,ghostcaptain,barracuda,hammershark,deepeel,vodnik", "ghostcaptain,kraken,nuckelavee,umibozu", "Dread Captain"},
        {"shadow", "Shadow Realm", "crypt", "spirit", "nightmare,wraith,duskstag,blackshuck,mothman,nachtkrapp,duskmoth", "koschei,ammit,wraithlord,nightmare", "Shadow Sovereign"},
        {"fey", "Feywild Grove", "ruins", "spirit", "peri,aziza,bunian,vila,diwata,baku,bulgae", "erlking,diwata,vila,baku", "Fey Monarch"},
        {"warren", "Goblin Warren", "cave", "town", "goblin,kobold,redcap,bandit,ogre,rat,ratking,streetbrute", "bandking,cyclops,ogre,ratking", "Warlord"},
        {"lair", "Dragon's Lair", "cave", "wild", "wyvern,basilisk,cockatrice,tatzelwurm,cuelebre,lavapup", "dragon,wyvern,basilisk,tarasque", "Dragon Lord"},
        {"sanctum", "Celestial Sanctum", "ruins", "wild", "sunbird,bennu,qilin,huma,tulpar,unicorn,sunlion", "simurgh,firebird,qilin,pegasus", "Seraph"},
        {"sewer", "Sunless Sewer", "crypt", "town", "rat,ratking,gutterhound,alleycat,goblin,kobold,bomb", "ratking,bazyliszek,ogre,streetbrute", "Rat Emperor"}};
    /** v0.56: rarity. name, floors, width, height, rooms, level bonus, reward multiplier, weight (out of 100). */
    static final Object[][] DUN_RAR = {
        {"Common", 2, 32, 24, 6, 0, 1.0, 50}, {"Uncommon", 3, 38, 28, 8, 3, 1.4, 27}, {"Rare", 3, 44, 32, 10, 7, 2.0, 14},
        {"Epic", 4, 50, 36, 12, 12, 2.8, 7}, {"Legendary", 5, 56, 40, 14, 18, 4.0, 2}};
    static String[] dunTheme(String id) { for (String[] t : DUN_THEMES) if (t[0].equals(id)) return t; return DUN_THEMES[0]; }
    static int dunRarRoll(int roll) { int acc = 0; for (int i = 0; i < DUN_RAR.length; i++) { acc += (Integer) DUN_RAR[i][7]; if (roll % 100 < acc) return i; } return 0; }
    /** A dungeon on the map keeps its theme and rarity all week. */
    static int dunHash(String place, String salt) { return (week() + ":" + place + ":" + salt).hashCode() & 0x7fffffff; }
    static java.util.List<String> dunPool(JSONObject run) throws JSONException {
        JSONObject mons = catalog().getJSONObject("monsters"); String[] t = dunTheme(run.optString("theme"));
        java.util.List<String> out = new java.util.ArrayList<String>();
        for (String id : t[4].split(",")) if (!id.isEmpty() && mons.has(id)) out.add(id);
        if (out.size() < 3) { java.util.List<String> p = pool(t[3], run.optString("region")); for (String id : p) if (!out.contains(id)) out.add(id); }
        return out;
    }
    static String dunBoss(String theme, JSONObject mons) {
        String[] tt = dunTheme(theme);
        if (!tt[5].isEmpty()) { java.util.List<String> ok = new java.util.ArrayList<String>(); for (String id : tt[5].split(",")) if (mons.has(id)) ok.add(id);
            if (!ok.isEmpty()) return ok.get(Math.abs(week().hashCode()) % ok.size()); }
        String[] l = DUN_BOSSES.get(theme); if (l == null) return null;
        java.util.List<String> ok = new java.util.ArrayList<String>(); for (String id : l) if (mons.has(id)) ok.add(id);
        if (ok.isEmpty()) return null;
        return ok.get(Math.abs(week().hashCode()) % ok.size());
    }
    static JSONObject dungeonRun(Context c) {
        try { String d = p(c).getString("dun", null); return d == null ? null : new JSONObject(d); } catch (JSONException e) { return null; }
    }

    /** v0.69: dungeon chests and clears roll with the dungeon cut (Legendary and Mythical gear rarer). */
    private static JSONObject dungeon(Context c, JSONObject h, JSONObject a) throws JSONException { DUN = true; try { return dungeon0(c, h, a); } finally { DUN = false; } }
    private static JSONObject dungeon0(Context c, JSONObject h, JSONObject a) throws JSONException {
        String op = a.optString("op");
        SharedPreferences s = p(c);
        JSONObject run = dungeonRun(c);
        if (op.equals("inspect")) { // v0.56: a Dungeon Lens shows a map dungeon's rarity (remembered for the week)
            String place = a.optString("place"); if (place.isEmpty()) return err("?");
            String seen = s.getString("dunSeen", ""), tag = week() + ":" + place + ";";
            int rr = dunRarRoll(dunHash(place, "r"));
            if (!seen.contains(tag)) {
                JSONObject items = h.getJSONObject("items");
                if (items.optInt("i_dlens") <= 0) return err("You need a Dungeon Lens");
                items.put("i_dlens", items.optInt("i_dlens") - 1); save(c, h);
                s.edit().putString("dunSeen", (seen.length() > 3000 ? "" : seen) + tag).commit();
            }
            return state(c).put("rarity", rr).put("rarName", (String) DUN_RAR[rr][0]);
        }
        if (op.equals("seen")) { // the rarities you have already revealed this week
            String place = a.optString("place");
            if (!s.getString("dunSeen", "").contains(week() + ":" + place + ";")) return state(c).put("rarity", -1);
            int rr = dunRarRoll(dunHash(place, "r")); return state(c).put("rarity", rr).put("rarName", (String) DUN_RAR[rr][0]);
        }
        if (op.equals("start") && a.optJSONObject("join") != null) { // v0.62: joining a friend's dungeon (co-op, within 150 m): the same floors, your own chests and rewards; no key needed
            JSONObject j = a.getJSONObject("join");
            int ri = Math.max(0, Math.min(DUN_RAR.length - 1, j.optInt("rar")));
            Object[] R = DUN_RAR[ri];
            String theme = j.optString("theme"); String[] tt = null;
            for (String[] t0 : DUN_THEMES) if (t0[0].equals(theme)) tt = t0;
            if (tt == null) return err("That dungeon is gone");
            run = new JSONObject().put("id", Long.toHexString(new SecureRandom().nextLong())).put("theme", theme).put("tname", tt[1]).put("base", tt[2]).put("area", tt[3])
                    .put("lv", Math.max(1, Math.min(level(h.optInt("xp")) + 6, j.optInt("lv", level(h.optInt("xp")))))).put("rar", ri).put("rarName", (String) R[0]).put("known", true)
                    .put("floors", (Integer) R[1]).put("w", (Integer) R[2]).put("h", (Integer) R[3]).put("rooms", (Integer) R[4]).put("mult", (Double) R[6])
                    .put("boons", new JSONArray()).put("fount", new JSONArray()).put("seed", j.optInt("seed")).put("place", "").put("key", false).put("chests", new JSONArray())
                    .put("region", region(a.optDouble("lat", 0), a.optDouble("lon", 0))).put("at", System.currentTimeMillis()).put("coop", true);
            run.put("mons", j.optJSONArray("mons") != null ? j.getJSONArray("mons") : new JSONArray(dunPool(run)));
            if (j.has("bossId")) run.put("bossId", j.optString("bossId"));
            s.edit().putString("dun", run.toString()).commit();
            return state(c).put("dungeon", run);
        }
        if (op.equals("start")) { // at a dungeon on the map (walk there), or anywhere with a Dungeon Key. Its theme and rarity are hidden until you go in.
            boolean key = a.optBoolean("key");
            String place = a.optString("place");
            if (key) {
                JSONObject items = h.getJSONObject("items");
                if (items.optInt("i_dkey") <= 0) return err("You need a Dungeon Key");
                items.put("i_dkey", items.optInt("i_dkey") - 1); save(c, h);
            } else {
                if (place.isEmpty()) return err("?");
                if (far(c, a.optDouble("lat"), a.optDouble("lon"), 150) > 0) return err("Walk to the dungeon first");
                String done = s.getString("dunDone", "");
                if (done.contains(week() + ":" + place + ";")) return err("You cleared this dungeon this week. It changes on Monday");
            }
            Random sr = new SecureRandom();
            String[] tt = key ? DUN_THEMES[sr.nextInt(DUN_THEMES.length)] : DUN_THEMES[dunHash(place, "t") % DUN_THEMES.length];
            int ri = key ? dunRarRoll(sr.nextInt(100)) : dunRarRoll(dunHash(place, "r"));
            Object[] R = DUN_RAR[ri];
            String theme = tt[0], area = tt[3];
            int lv = level(h.optInt("xp")) + (key ? 1 : 0) + (Integer) R[5];
            double mult = (Double) R[6];
            boolean known = !key && s.getString("dunSeen", "").contains(week() + ":" + place + ";");
            run = new JSONObject().put("id", Long.toHexString(new SecureRandom().nextLong())).put("theme", theme).put("tname", tt[1]).put("base", tt[2]).put("area", area).put("lv", lv)
                    .put("rar", ri).put("rarName", (String) R[0]).put("known", known).put("floors", (Integer) R[1]).put("w", (Integer) R[2]).put("h", (Integer) R[3]).put("rooms", (Integer) R[4])
                    .put("mult", mult).put("boons", new JSONArray()).put("fount", new JSONArray())
                    .put("seed", new SecureRandom().nextInt(1 << 30)).put("place", place).put("key", key).put("chests", new JSONArray())
                    .put("region", region(a.optDouble("lat", 0), a.optDouble("lon", 0))).put("at", System.currentTimeMillis());
            run.put("mons", new JSONArray(dunPool(run))); String bid = dunBoss(theme, catalog().getJSONObject("monsters")); if (bid != null) run.put("bossId", bid); // what the map shows
            String god = godFor(c, h, tt[2], a.optDouble("lat", 0), a.optDouble("lon", 0), spiritNow(c) != null);
            if (!god.isEmpty()) run.put("god", god); // a hidden room on floor 2: the god weapon's trial
            s.edit().putString("dun", run.toString()).commit();
            return state(c).put("dungeon", run);
        }
        if (run == null) return err("You are not in a dungeon");
        if (op.equals("chest")) { // each chest opens once per run
            int i = a.optInt("i", -1);
            JSONArray opened = run.getJSONArray("chests");
            if (i < 0 || i > 99 || has(opened, String.valueOf(i))) return err("Empty"); // v0.54: three floors, vaults and secret rooms
            opened.put(String.valueOf(i));
            Random r = new SecureRandom();
            boolean rich = a.optBoolean("rich"); // vaults, secret rooms and solved puzzles hold better treasure
            double mult = run.optDouble("mult", 1) * (has(run.optJSONArray("boons") == null ? new JSONArray() : run.getJSONArray("boons"), "plunder") ? 1.5 : 1);
            JSONObject drops = new JSONObject(), fake = new JSONObject().put("v", Math.min(2, (rich ? 1 : 0) + (run.optInt("rar", 0) >= 3 ? 1 : 0))).put("boss", false); // v0.69: chest luck follows rarity too
            roll(h, fake, run.getString("area"), r, drops);
            if (rich || has(run.optJSONArray("boons") == null ? new JSONArray() : run.getJSONArray("boons"), "lucky")) roll(h, fake, run.getString("area"), r, drops);
            if (r.nextInt(100) < run.optInt("rar", 0) * 15) roll(h, fake, run.getString("area"), r, drops); // v0.56: rarer dungeons, fuller chests
            if (rich && r.nextInt(100) < 35) { String g = loot(h, r, false); if (g != null) drops.put(g, drops.optInt(g) + 1); }
            if (drops.length() == 0) drops.put(r.nextInt(3) == 0 ? "i_hipotion" : "i_potion", 1);
            int coins = (int) Math.round((5 + r.nextInt(10 + run.getInt("lv"))) * (rich ? 3 : 1) * mult);
            JSONObject items = h.getJSONObject("items");
            for (Iterator<String> k = drops.keys(); k.hasNext(); ) {
                String id = k.next(); JSONObject it = catalog().getJSONObject("shop").getJSONObject(id);
                if (it.getString("kind").matches("weapon|armor")) { if (!has(h.getJSONArray("owned"), id)) h.getJSONArray("owned").put(id); } else items.put(id, items.optInt(id) + drops.getInt(id));
            }
            save(c, h); s.edit().putString("dun", run.toString()).commit();
            Wallet.add(c, coins, "Dungeon chest");
            return state(c).put("loot", new JSONObject().put("drops", drops).put("coins", coins));
        }
        if (op.equals("claim")) { // the trial won: the god weapon is yours, weak at first
            String god = run.optString("god");
            if (god.isEmpty() || !run.optBoolean("trial")) return err("Win the trial first");
            if (has(h.getJSONArray("owned"), god)) return err("It is already yours");
            h.getJSONArray("owned").put(god);
            potOf(c, h, god, catalog().getJSONObject("shop").getJSONObject(god));
            save(c, h);
            return state(c).put("god", god);
        }
        if (op.equals("fountain")) { // v0.54: a healing spring, once per floor
            String k = String.valueOf(a.optInt("floor")); JSONArray used = run.optJSONArray("fount"); if (used == null) run.put("fount", used = new JSONArray());
            if (has(used, k)) return err("The spring has run dry");
            used.put(k); s.edit().putString("dun", run.toString()).commit();
            JSONObject cur = cur(h), stt = stats(h);
            int hp = Math.min(stt.getInt("hp"), cur.getInt("hp") + (int) Math.round(stt.getInt("hp") * .45)), sp = Math.min(stt.optInt("sp"), cur.optInt("sp") + (int) Math.round(stt.optInt("sp") * .45));
            h.put("cur", cur.put("hp", hp).put("sp", sp).put("at", System.currentTimeMillis())); save(c, h);
            return state(c).put("healed", true);
        }
        if (op.equals("mend")) { // v0.54: the Mend power-up: a little health back after each won battle
            if (!has(run.optJSONArray("boons") == null ? new JSONArray() : run.getJSONArray("boons"), "mend")) return err("?");
            JSONObject cur = cur(h), stt = stats(h);
            h.put("cur", cur.put("hp", Math.min(stt.getInt("hp"), cur.getInt("hp") + (int) Math.round(stt.getInt("hp") * .08))).put("at", System.currentTimeMillis())); save(c, h);
            return state(c);
        }
        if (op.equals("buy")) { // v0.54: the wandering merchant deep in the dungeon
            String id = a.optString("id"); if (!java.util.Arrays.asList("i_potion", "i_hipotion", "i_ether", "i_remedy", "i_phoenix").contains(id)) return err("Not for sale");
            JSONObject it = catalog().getJSONObject("shop").optJSONObject(id); if (it == null) return err("Not for sale");
            int price = (int) Math.round(it.optInt("price", 20) * 1.3);
            if (!Wallet.spend(c, price, "Dungeon merchant")) return err("You need " + price + " Lumens");
            JSONObject items = h.getJSONObject("items"); items.put(id, items.optInt(id) + 1); save(c, h);
            return state(c).put("bought", id).put("price", price);
        }
        if (op.equals("boon")) { // v0.54: a power-up for this run (picked at the stairs, or a shrine's blessing)
            String id = a.optString("id"); if (!id.matches("vigor|fury|swift|mend|plunder|lucky|iron|focus|ward")) return err("?");
            JSONArray b = run.optJSONArray("boons"); if (b == null) run.put("boons", b = new JSONArray());
            if (b.length() >= 5 || has(b, id)) return err("?");
            b.put(id); s.edit().putString("dun", run.toString()).commit();
            return state(c).put("dungeon", run);
        }
        if (op.equals("trap")) { // spikes, darts or gas: lose part of your HP, never the last point (Ward halves it)
            JSONObject cur = cur(h), stt = stats(h);
            String kind = a.optString("kind", "spike"); double part = kind.equals("gas") ? .06 : kind.equals("dart") ? .07 : .1;
            if (has(run.optJSONArray("boons") == null ? new JSONArray() : run.getJSONArray("boons"), "ward")) part /= 2;
            int lose = Math.max(1, (int) Math.round(stt.getInt("hp") * part));
            h.put("cur", cur.put("hp", Math.max(1, cur.getInt("hp") - lose)).put("at", System.currentTimeMillis()));
            save(c, h);
            return state(c).put("hurt", lose);
        }
        if (op.equals("clear")) { // the boss is beaten: the treasure room
            if (!run.optBoolean("boss")) return err("Beat the boss first");
            if (run.optBoolean("cleared")) return err("Already claimed");
            run.put("cleared", true); s.edit().putString("dun", run.toString()).commit();
            if (!run.optBoolean("key")) s.edit().putString("dunDone", (s.getString("dunDone", "") + week() + ":" + run.optString("place") + ";")).commit();
            Random r = new SecureRandom();
            int ri = run.optInt("rar", 0); // v0.56: rarer dungeons pay more
            // v0.69: the treasure room's luck follows the dungeon's rarity (it was always the top luck, so Common dungeons gave Legendary gear)
            JSONObject drops = new JSONObject(), fake = new JSONObject().put("v", ri >= 3 ? 2 : ri >= 1 ? 1 : 0).put("boss", ri >= 2);
            roll(h, fake, "boss", r, drops); roll(h, fake, run.getString("area"), r, drops);
            for (int k = 0; k < ri; k++) roll(h, fake, k % 2 == 0 ? "boss" : run.getString("area"), r, drops);
            if (ri >= 1) { String g = loot(h, r, true); if (g != null) drops.put(g, drops.optInt(g) + 1); }
            if (ri >= 3) { String g = loot(h, r, true); if (g != null) drops.put(g, drops.optInt(g) + 1); drops.put("i_dkey", drops.optInt("i_dkey") + 1); }
            if (ri >= 4) { roll(h, fake, "boss", r, drops); drops.put("i_dlens", drops.optInt("i_dlens") + 2); }
            JSONObject items = h.getJSONObject("items");
            for (Iterator<String> k = drops.keys(); k.hasNext(); ) {
                String id = k.next(); JSONObject it = catalog().getJSONObject("shop").getJSONObject(id);
                if (it.getString("kind").matches("weapon|armor")) { if (!has(h.getJSONArray("owned"), id)) h.getJSONArray("owned").put(id); } else items.put(id, items.optInt(id) + drops.getInt(id));
            }
            h.put("dungeons", h.optInt("dungeons") + 1);
            { JSONArray tmD = teamLive(h); for (int i = 0; i < tmD.length(); i++) friendAdd(h, tmD.getString(i), 3); } // v0.63: a dungeon cleared together
            save(c, h);
            int coins = (int) Math.round((60 + run.getInt("lv") * 6) * run.optDouble("mult", 1));
            Wallet.add(c, coins, "Dungeon cleared");
            return state(c).put("loot", new JSONObject().put("drops", drops).put("coins", coins).put("rar", ri).put("rarName", (String) DUN_RAR[ri][0]));
        }
        if (op.equals("leave")) { s.edit().remove("dun").commit(); return state(c); }
        return err("?");
    }

    /** A live battle with friends ended. Co-op: the same monsters as the host, paid by the usual rules. A duel: the win record, and a bet both agreed to. */
    private static JSONObject live(Context c, JSONObject h, JSONObject a) throws JSONException {
        if (a.optString("kind").equals("pvp")) {
            JSONObject pvp = h.optJSONObject("pvp");
            if (pvp == null) h.put("pvp", pvp = new JSONObject());
            boolean won = a.optBoolean("won");
            pvp.put(won ? "w" : "l", pvp.optInt(won ? "w" : "l") + 1);
            save(c, h);
            int bet = Math.max(0, Math.min(1000, a.optInt("bet")));
            if (bet > 0) { if (won) Wallet.add(c, bet, "Duel won"); else if (!Wallet.spend(c, bet, "Duel lost")) bet = 0; }
            return state(c).put("result", new JSONObject().put("won", won).put("bet", bet).put("pvp", pvp));
        }
        JSONArray in = a.optJSONArray("foes");
        if (in == null || in.length() == 0 || in.length() > 6) return err("?");
        JSONObject mons = catalog().getJSONObject("monsters");
        Random r = new SecureRandom();
        JSONArray foes = new JSONArray();
        boolean isBoss = false;
        for (int i = 0; i < in.length(); i++) {
            JSONObject x = in.getJSONObject(i);
            String id = x.optString("id");
            if (!mons.has(id)) return err("?");
            JSONObject f = variant(foe(mons, id, Math.max(1, Math.min(60, x.optInt("lv", 1))), r), Math.max(0, Math.min(2, x.optInt("v"))));
            if (x.optBoolean("s")) f.put("shiny", true);
            if (x.optBoolean("boss") && id.equals(boss())) { f.put("boss", true); isBoss = true; }
            foes.put(f);
        }
        String area = isBoss ? "boss" : mons.getJSONObject(foes.getJSONObject(0).getString("id")).getString("area");
        String sid = a.optString("sid");
        JSONObject st = start(c, h, foes, area, isBoss ? "boss" : "live", sid.isEmpty() ? null : sid, r);
        JSONObject e = new JSONObject().put("token", st.getJSONObject("fight").getString("token")).put("won", a.optBoolean("won"));
        if (a.has("hp")) e.put("hp", a.optInt("hp"));
        if (a.has("sp")) e.put("sp", a.optInt("sp"));
        if (a.optJSONObject("used") != null) e.put("used", a.getJSONObject("used"));
        return end(c, me(c), e);
    }

    /** A trade with a friend: both agreed on the table. give and get: {items: {id: n}, gear: [id], cards: {"id:v:s": n}, coins: n}. */
    private static JSONObject trade(Context c, JSONObject h, JSONObject a) throws JSONException {
        JSONObject give = a.optJSONObject("give"), get = a.optJSONObject("get"), shop = catalog().getJSONObject("shop"), mons = catalog().getJSONObject("monsters");
        if (give == null || get == null) return err("?");
        JSONObject items = h.getJSONObject("items");
        JSONArray owned = h.getJSONArray("owned"), cards = h.optJSONArray("cards");
        if (cards == null) h.put("cards", cards = new JSONArray());
        // first check that everything given is really here
        JSONObject gi = give.optJSONObject("items"), gc = give.optJSONObject("cards");
        JSONArray gg = give.optJSONArray("gear");
        if (gi != null) for (Iterator<String> i = gi.keys(); i.hasNext(); ) { String id = i.next(); if (gi.optInt(id) < 0 || items.optInt(id) < gi.optInt(id)) return err("You no longer have that"); if (gi.optInt(id) > 0 && Passives.noTrade(id)) return err("Runes cannot be traded"); }
        if (gg != null) for (int i = 0; i < gg.length(); i++) { String id = gg.optString(i); if (!has(owned, id) || id.equals(h.optString("weapon")) || id.equals(h.optString("armor"))) return err("Unequip it before trading it"); }
        if (gg != null) for (int i = 0; i < gg.length(); i++) { JSONObject gw0 = catalog().getJSONObject("shop").optJSONObject(gg.optString(i)); if (gw0 != null && gw0.optInt("rar") >= 6) return err("A god weapon chose you. It cannot be traded"); }
        if (gc != null) for (Iterator<String> i = gc.keys(); i.hasNext(); ) { String k = i.next(); if (countCards(cards, k) < gc.optInt(k)) return err("You no longer have that card"); }
        int coinsOut = Math.max(0, give.optInt("coins")), coinsIn = Math.max(0, Math.min(100000, get.optInt("coins")));
        if (coinsOut > 0 && !Wallet.spend(c, coinsOut, "Trade")) return err("Not enough Lumens");
        // give
        if (gi != null) for (Iterator<String> i = gi.keys(); i.hasNext(); ) { String id = i.next(); items.put(id, items.optInt(id) - gi.optInt(id)); }
        if (gg != null) for (int i = 0; i < gg.length(); i++) { // the potential and refining stay with the item's new owner's own progress
            removeOne(owned, gg.optString(i));
            if (h.optJSONObject("pot") != null) h.getJSONObject("pot").remove(gg.optString(i));
            if (h.optJSONObject("ref") != null) h.getJSONObject("ref").remove(gg.optString(i));
        }
        if (gc != null) for (Iterator<String> i = gc.keys(); i.hasNext(); ) { String k = i.next(); for (int n = 0; n < gc.optInt(k); n++) removeCard(cards, k); }
        // get
        JSONObject ri = get.optJSONObject("items"), rc = get.optJSONObject("cards");
        JSONArray rg = get.optJSONArray("gear");
        if (ri != null) for (Iterator<String> i = ri.keys(); i.hasNext(); ) { String id = i.next(); JSONObject it = shop.optJSONObject(id); if (it != null && !Passives.noTrade(id) && !it.getString("kind").matches("weapon|armor|tome")) items.put(id, items.optInt(id) + Math.max(0, Math.min(99, ri.optInt(id)))); }
        if (rg != null) for (int i = 0; i < rg.length(); i++) { String id = rg.optString(i); JSONObject it = shop.optJSONObject(id); if (it != null && it.getString("kind").matches("weapon|armor") && !has(owned, id)) owned.put(id); }
        if (rc != null) for (Iterator<String> i = rc.keys(); i.hasNext(); ) {
            String k = i.next(); String[] p = k.split(":");
            if (p.length != 3 || !mons.has(p[0])) continue;
            for (int n = 0; n < Math.min(10, rc.optInt(k)) && cards.length() < 99; n++) {
                JSONObject cd = new JSONObject().put("id", p[0]).put("lv", Math.max(1, Math.min(60, a.optJSONObject("lv") == null ? 1 : a.getJSONObject("lv").optInt(k, 1)))).put("v", Math.max(0, Math.min(2, Integer.parseInt(p[1])))).put("at", System.currentTimeMillis());
                if (p[2].equals("1")) cd.put("s", true);
                cards.put(cd);
            }
        }
        if (h.has("pet") && cardOf(h, h.getString("pet")) == null) h.remove("pet"); // traded your pet away
        save(c, h);
        if (coinsIn > 0) Wallet.add(c, coinsIn, "Trade");
        return state(c).put("traded", true);
    }

    private static int countCards(JSONArray cards, String key) throws JSONException {
        int n = 0;
        for (int i = 0; i < cards.length(); i++) { JSONObject cd = cards.getJSONObject(i); if ((cd.getString("id") + ":" + cd.optInt("v") + ":" + (cd.optBoolean("s") ? 1 : 0)).equals(key)) n++; }
        return n;
    }

    private static void removeCard(JSONArray cards, String key) throws JSONException {
        for (int i = 0; i < cards.length(); i++) { JSONObject cd = cards.getJSONObject(i); if ((cd.getString("id") + ":" + cd.optInt("v") + ":" + (cd.optBoolean("s") ? 1 : 0)).equals(key)) { cards.remove(i); return; } }
    }

    private static void removeOne(JSONArray a, String v) throws JSONException {
        for (int i = 0; i < a.length(); i++) if (a.optString(i).equals(v)) { a.remove(i); return; }
    }

    /** The price for you: this shop's deal first, then merchants and businessmen haggle 15% off. */
    static int price(JSONObject h, JSONObject it) throws JSONException { return price(h, it, 0); }
    static int price(JSONObject h, JSONObject it, int dealPct) throws JSONException {
        double p = it.getInt("price") * (100 - dealPct) / 100.0;
        boolean haggle = ctLive(h) ? ctSp(h, "Haggler") : h.optString("job").matches("merchant|business"); // v0.45: with the class tree, the Haggler special
        double hagM = ctLive(h) ? ctSpM(h, "Haggler") : 1;
        p *= 1 - .05 * ctSpM(h, "Crowd Favour"); // v0.45 Wave 2: the Bard's Crowd Favour
        return (int) Math.ceil((haggle ? p * (1 - .15 * hagM) : p) * (1 - Math.min(.5, ctHy(h, "shop") + ctHy2(h, "shop")))); // v0.45: the bound hybrid's shop passives
    }
    /** v0.45: a number from the bound hybrid's passives (shop, sell, coins, drops, exp), 0 to 0.5; checked when the tree is saved. */
    static double ctHy(JSONObject h, String k) {
        if (!ctLive(h)) return 0;
        JSONObject cs = h.optJSONObject("cs2"), sum = cs == null ? null : cs.optJSONObject("sum"), x = sum == null ? null : sum.optJSONObject("hyx");
        return x == null ? 0 : Math.max(0, Math.min(.5, x.optDouble(k, 0)));
    }
    /** v0.45: the page's real-life context for this request (new place, saved place, hours still, terrain, a recent trip); null when none. */
    static JSONObject CTX;
    /** v0.45: the hybrid's real-life passives that act outside battle (sum.hyx2: [{k, v, w}]); w is checked here (night, streak, moon) or from CTX. */
    /** v0.45: each job's main class in the class tree. */
    static final JSONObject CT_JOB_KEY;
    static { JSONObject o = new JSONObject(); try { o = new JSONObject("{\"warrior\":\"W\",\"mage\":\"M\",\"thief\":\"T\",\"cleric\":\"C\",\"archer\":\"AR\",\"vampire\":\"VA\",\"tamer\":\"TA\",\"merchant\":\"ME\",\"business\":\"ME\",\"apothecary\":\"AP\",\"gunner\":\"GU\",\"smith\":\"BS\",\"guardian\":\"GD\",\"cartographer\":\"CA\",\"wayfarer\":\"WF\",\"stargazer\":\"SG\",\"geomancer\":\"GE\",\"chronomancer\":\"CH\",\"hermit\":\"HE\",\"pilgrim\":\"PI\",\"bard\":\"BA\"}"); } catch (JSONException e) {} CT_JOB_KEY = o; }
    static double ctHy2(JSONObject h, String k) {
        if (!ctLive(h)) return 0;
        JSONObject cs = h.optJSONObject("cs2"), sum = cs == null ? null : cs.optJSONObject("sum");
        JSONArray l = sum == null ? null : sum.optJSONArray("hyx2");
        if (l == null) return 0;
        double t = 0;
        for (int i = 0; i < l.length(); i++) { JSONObject x = l.optJSONObject(i); if (x != null && k.equals(x.optString("k")) && hyWhen(h, x.optString("w", ""))) t += Math.max(0, Math.min(1, x.optDouble("v", 0))); }
        return Math.min(1, t);
    }
    static boolean hyWhen(JSONObject h, String w) {
        if (w.isEmpty()) return true;
        int hr = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
        double f = ((System.currentTimeMillis() - 947182440000L) / 864e5 % 29.530588) / 29.530588, moon = 1 - Math.abs(f - .5) * 2; // 0 new, 1 full
        switch (w) {
            case "night": return hr >= 18 || hr < 6;
            case "streak": return h.optInt("streak") >= 2;
            case "full": return moon > .86;
            case "new": return moon < .14;
            default: return CTX != null && CTX.optBoolean(w);
        }
    }
    /** v0.45: is the class tree in use, and does it have this special (yours or your subclass's)? */
    /** v0.45: a converted hero follows the class rules (main class = job, subclass at a guild once a day) even before the tree is used in battle. */
    static boolean ctRules(JSONObject h) { JSONObject cs = h.optJSONObject("cs2"); return cs != null && (cs.optBoolean("live") || cs.has("v2")); }
    static boolean ctLive(JSONObject h) { JSONObject cs = h.optJSONObject("cs2"); return cs != null && cs.optBoolean("live") && cs.optJSONObject("sum") != null; }
    static boolean ctSp(JSONObject h, String name) { return ctSpM(h, name) > 0; }
    /** v0.45: a special's strength: 1 from your own or the bound class, .75 from a class bought into but not bound ("~" in the save). */
    static double ctSpM(JSONObject h, String name) {
        if (!ctLive(h)) return 0;
        JSONObject cs = h.optJSONObject("cs2"), sum = cs == null ? null : cs.optJSONObject("sum"); // opt*: no checked JSONException on Android
        JSONArray sp = sum == null ? null : sum.optJSONArray("specials");
        if (sp == null) return 0;
        double m = 0;
        for (int i = 0; i < sp.length(); i++) { String q = sp.optString(i).replace('\u2019', '\''); if (q.equals(name) || q.endsWith(":" + name)) m = Math.max(m, q.startsWith("~") ? .75 : 1); }
        return m;
    }

    /** v0.29b: churches sell the rare materials that skills and monsters need to evolve. Their prices are set here. */
    static final String[][] CHURCH = {{"m_dust", "150"}, {"m_crystal", "260"}, {"m_heart", "650"}, {"m_ecto", "70"}, {"m_bone", "45"}, {"m_feather", "45"}, {"m_silk", "45"}, {"m_ore", "55"}, {"m_scale", "60"}};
    static int churchPrice(String id) { for (String[] r : CHURCH) if (r[0].equals(id)) return Integer.parseInt(r[1]); return 0; }
    static boolean sells(String sells, String kind) {
        if (sells.equals("church")) return kind.equals("mat");
        return sells.equals("all") || (sells.equals("arms") ? kind.equals("weapon") || kind.equals("armor") || kind.equals("accessory") : sells.equals("tomes") ? kind.equals("tome") : kind.equals("item"));
    }

    /** v0.29: what a shop has on its shelves this week: a fresh random pick each week, different in every shop. Staples are always there. */
    static final String[] STAPLES = {"i_potion", "i_ether", "i_seal", "i_remedy", "i_lure", "i_twilure", "i_bell"}; // v0.54: the Twilight items
    static java.util.List<String> stock(String sells, double lat, double lon) throws JSONException {
        if (sells.equals("church")) { java.util.List<String> ch = new java.util.ArrayList<String>(); for (String[] r : CHURCH) ch.add(r[0]); return ch; }
        JSONObject shop = catalog().getJSONObject("shop");
        java.util.Map<String, java.util.List<String>> byKind = new java.util.TreeMap<String, java.util.List<String>>();
        for (Iterator<String> it = shop.keys(); it.hasNext(); ) { String id = it.next(); JSONObject x = shop.getJSONObject(id); String k = x.getString("kind");
            if (x.getInt("price") > 0 && sells(sells, k) && !x.optBoolean("merchant")) { if (!byKind.containsKey(k)) byKind.put(k, new java.util.ArrayList<String>()); byKind.get(k).add(id); } }
        Random r = new Random(("stock:" + week() + ":" + sells + ":" + Math.round(lat * 2000) + ":" + Math.round(lon * 2000)).hashCode());
        java.util.List<String> out = new java.util.ArrayList<String>();
        for (java.util.Map.Entry<String, java.util.List<String>> e : byKind.entrySet()) {
            java.util.List<String> ids = e.getValue(); java.util.Collections.sort(ids);
            int n = sells.equals("all") ? 4 : e.getKey().equals("tome") ? 9 : e.getKey().equals("item") ? 8 : e.getKey().equals("accessory") ? 5 : 6;
            if (e.getKey().equals("item")) for (String st : STAPLES) if (ids.remove(st)) out.add(st);
            for (int i = 0; i < n && !ids.isEmpty(); i++) out.add(ids.remove(r.nextInt(ids.size())));
        }
        if (sells.equals("all")) out.add("i_mscroll"); // v0.45: only Traveling Merchants carry the Main Class Change Scroll
        if (sells.equals("all") && Passives.runeDay()) out.add("i_rune"); // v0.48: one day in 14 the merchant carries Runes of Change
        if (sells.equals("items") || sells.equals("all")) out.add("i_appraise"); // v0.48
        return out;
    }

    /** This week's deals at one shop: each shop has its own few items 20 to 50% off, so the same thing is cheaper somewhere. */
    static JSONObject deals(String sells, double lat, double lon) throws JSONException {
        JSONObject out = new JSONObject();
        java.util.List<String> ids = new java.util.ArrayList<String>(stock(sells, lat, lon));
        ids.remove("i_mscroll"); ids.remove("i_rune"); // never on sale
        java.util.Collections.sort(ids);
        if (ids.isEmpty()) return out;
        Random r = new Random((week() + ":" + sells + ":" + Math.round(lat * 2000) + ":" + Math.round(lon * 2000)).hashCode());
        int n = Math.min(ids.size(), sells.equals("all") ? 5 : 3);
        int[] cuts = {20, 25, 30, 35, 40, 50};
        for (int i = 0; i < n; i++) {
            String id = ids.remove(r.nextInt(ids.size()));
            out.put(id, cuts[r.nextInt(i == 0 ? cuts.length : cuts.length - 1)]); // the first may be the big one, half off
        }
        return out;
    }

    /** At most this many adventurers fight beside you; the rest wait on the bench and can swap in. */
    static final int TEAM = 3;

    /** The adventurers in your team. Older heroes had one "ally": that one becomes the team. */
    /** v0.45: a converted Tamer fights with monsters: a Beast Pack (3 monsters, no recruits) or Mixed (2 monsters and 1 recruit). */
    static boolean tamerRules(JSONObject h) { return h.optString("job").equals("tamer") && ctRules(h); }
    static boolean tamerPack(JSONObject h) { return tamerRules(h) && h.optString("tform").equals("pack"); }
    static int teamCap(JSONObject h) { return !tamerRules(h) ? TEAM : tamerPack(h) ? 0 : 1; }
    /** The recruits who actually fight: the team, cut to what a Tamer's formation allows (the saved team is kept). */
    static JSONArray teamLive(JSONObject h) throws JSONException {
        JSONArray tm = team(h); int cap = teamCap(h); if (tm.length() <= cap) return tm;
        JSONArray o = new JSONArray(); for (int i = 0; i < cap; i++) o.put(tm.get(i)); return o;
    }
    static JSONArray team(JSONObject h) throws JSONException {
        JSONArray tm = h.optJSONArray("team");
        if (tm == null) {
            tm = new JSONArray();
            if (h.has("ally")) tm.put(h.getString("ally"));
            h.put("team", tm);
        }
        return tm;
    }

    /** One of your cards by id:variant:shiny, or null. */
    static JSONObject cardOf(JSONObject h, String key) throws JSONException {
        JSONArray cards = h.optJSONArray("cards");
        if (cards == null) return null;
        for (int i = 0; i < cards.length(); i++) {
            JSONObject cd = cards.getJSONObject(i);
            if ((cd.getString("id") + ":" + cd.optInt("v") + ":" + (cd.optBoolean("s") ? 1 : 0)).equals(key)) return cd;
        }
        return null;
    }

    private static String job(JSONObject h) throws JSONException { return catalog().getJSONObject("jobs").getJSONObject(h.getString("job")).getString("name"); }

    private static String starter(String job) {
        switch (job) {
            case "warrior": return "w_bsword";
            case "thief": case "vampire": return "w_rdagger";
            case "archer": return "w_sbow";
            case "tamer": return "w_lwhip";
            case "merchant": return "w_haxe";
            case "gunner": return "w_flintlock";
            case "business": return "w_knuckle";
            case "smith": return "w_hammer";
            case "guardian": case "wayfarer": return "w_wspear"; // v0.45: Wave 2
            case "cartographer": return "w_sbow";
            case "bard": return "w_rdagger";
            default: return "w_ostaff";
        }
    }

    private static JSONObject look(JSONObject l) throws JSONException {
        JSONObject o = new JSONObject();
        if (l == null) l = new JSONObject();
        for (String k : new String[]{"skin", "hair", "hc", "oc"}) o.put(k, Math.max(0, Math.min(9, l.optInt(k))));
        o.put("srw", Math.max(0, Math.min(92, l.optInt("srw")))); // v0.13: the top-down character (Super Retro World), 0 = by job; v0.60: 33-92 are the new looks (chars.js)
        return o;
    }

    /** For friends: the server's rules allow look values 0 to 9 only, so the top-down character goes as two digits (sa, sb). */
    static JSONObject cardLook(JSONObject l) throws JSONException {
        JSONObject o = new JSONObject();
        for (String k : new String[]{"skin", "hair", "hc", "oc"}) o.put(k, l.optInt(k));
        int n = l.optInt("srw");
        if (n > 0) o.put("sa", n / 10).put("sb", n % 10);
        return o;
    }

    private static String cut(String s, int n) { s = s == null ? "" : s.trim(); return s.length() > n ? s.substring(0, n) : s; }

    /** Seal card designs and their prices; -1 for an unknown one. */
    static final String[] DESIGNS = {"classic:0", "retro:250", "forest:300", "sakura:350", "ocean:350", "celestial:450", "abyss:500", "dragon:650", "gilded:900", "phoenix:1200", "rosegold:700", "burgundy:800", "sonata:1000", "ambersun:600", "catstar:650", "clover:700", "iceballet:750", "mintfeather:750", "tarot:900", "oceanwave:800", "sweetberry:850"};
    static int designPrice(String id) { for (String d : DESIGNS) { String[] p = d.split(":"); if (p[0].equals(id)) return Integer.parseInt(p[1]); } return -1; }
    private static boolean has(JSONArray a, String v) {
        for (int i = 0; i < a.length(); i++) if (v.equals(a.optString(i))) return true;
        return false;
    }

    private static JSONObject err(String why) throws JSONException { return new JSONObject().put("error", why); }

    // ---------- encounters ----------

    /** Encounters built up by walking and travelling, kept until used. */
    private static int ready(Context c) {
        SharedPreferences s = p(c);
        long steps = Steps.total(c), km = Wallet.kmTotal(c);
        long stepMark = s.getLong("stepMark", -1), kmMark = s.getLong("kmMark", -1);
        int r = s.getInt("ready", 1);
        if (stepMark < 0) stepMark = steps;
        if (kmMark < 0) kmMark = km;
        int add = (int) ((steps - stepMark) / MOVE_STEPS + (km - kmMark) / MOVE_KM);
        if (add > 0) {
            stepMark += (steps - stepMark) / MOVE_STEPS * MOVE_STEPS;
            kmMark += (km - kmMark) / MOVE_KM * MOVE_KM;
            r = Math.min(MAX_READY, r + add);
        }
        s.edit().putLong("stepMark", stepMark).putLong("kmMark", kmMark).putInt("ready", r).commit();
        return r;
    }

    private static JSONObject encounter(Context c, JSONObject h, JSONObject a) throws JSONException {
        if (TripService.live != null && TripService.live.ringing != null) return err("Wake up first!");
        String how = a.optString("how"), area;
        SharedPreferences s = p(c);
        String today = day();
        int lvl = level(h.optInt("xp"));
        Random r = new SecureRandom();
        if (how.equals("spawn")) {
            String sid = a.optString("sid");
            JSONObject sp = findSpawn(c, sid);
            if (sp == null) return err("It ran away!");
            if (beaten(c).has(sid)) return err("You already beat that one");
            int gap = far(c, sp.getDouble("lat"), sp.getDouble("lon"), 110);
            if (gap > 0) return err("Walk closer: it is " + gap + " m away");
            JSONObject mons = catalog().getJSONObject("monsters");
            JSONArray foes = new JSONArray();
            String zone = a.optString("zone", "open"); if (!zone.matches("rural|open|wild")) zone = "open";
            boolean rlm = sp.optBoolean("realm");
            int zl = sp.getString("sid").startsWith("L") ? Math.max(1, lvl - 1 + r.nextInt(3)) : rlm ? realmLevel(sp.getString("id"), spawnLr(sp.getString("sid")), sp.optInt("v"), sp.optBoolean("s"))
                    : zoneLevel(sp.getString("id"), zone, spawnLr(sp.getString("sid")), sp.optInt("v"), sp.optBoolean("s"), lvl);
            JSONObject f0 = variant(foe(mons, sp.getString("id"), zl, r), sp.optInt("v"));
            if (sp.optBoolean("s")) f0.put("shiny", true);
            if (rlm) f0.put("realm", true);
            foes.put(f0);
            if (rlm) { // the realm's monsters come with kin of their own strength
                java.util.List<String> rp = realmPool(); int more = 1 + r.nextInt(2);
                for (int i = 0; i < more; i++) { String fid = rp.get(r.nextInt(rp.size())); for (int k = 0; k < 6 && tierOf(fid) > tierOf(sp.getString("id")); k++) fid = rp.get(r.nextInt(rp.size()));
                    foes.put(foe(mons, fid, realmLevel(fid, r.nextDouble(), 0, false), r).put("realm", true)); }
                return start(c, h, foes, mons.getJSONObject(sp.getString("id")).getString("area"), "spawn", sid, r);
            }
            // it may have friends with it
            String ar = mons.getJSONObject(sp.getString("id")).getString("area");
            JSONObject spm = mons.optJSONObject(sp.getString("id")); // v0.54: its friends are of its own family
            java.util.List<String> pool = poolFam(ar, region(sp.getDouble("lat"), sp.getDouble("lon")), spm != null && spm.optBoolean("cozy") ? FAM_DAY : isTwi(sp.getString("sid")) ? FAM_ALL : FAM_NIGHT, System.currentTimeMillis(), sp.getDouble("lat"));
            int more = r.nextInt(lvl >= 4 ? 3 : 2);
            for (int i = 0; i < more; i++) { String fid = pick(pool, r); int t0 = tierOf(sp.getString("id")); for (int k = 0; k < 6 && tierOf(fid) > t0; k++) fid = pick(pool, r); // friends are never stronger kinds
                foes.put(foe(mons, fid, Math.max(1, zoneLevel(fid, zone, r.nextDouble(), 0, false, lvl)), r)); }
            return start(c, h, foes, ar, "spawn", sid, r);
        }
        if (how.equals("dungeon")) { // a fight inside a dungeon run: its monsters, its level, and the boss at the end
            JSONObject run = dungeonRun(c);
            if (run == null) return err("You are not in a dungeon");
            JSONObject mons = catalog().getJSONObject("monsters");
            String ar = run.getString("area");
            java.util.List<String> pool = dunPool(run); // v0.56: the theme's own monsters
            int dl = run.getInt("lv"), dr = run.optInt("rar", 0);
            JSONArray foes = new JSONArray();
            if (a.optBoolean("trial")) { // the guardian of a god weapon: only the worthy win
                if (run.optString("god").isEmpty()) return err("There is nothing here");
                if (run.optBoolean("trial")) return err("The guardian is already beaten");
                String best = pool.get(0); for (String id : pool) if (mons.getJSONObject(id).getInt("hp") > mons.getJSONObject(best).getInt("hp")) best = id;
                JSONObject g = foe(mons, best, lvl + 5, r);
                String gname = catalog().getJSONObject("shop").getJSONObject(run.getString("god")).getString("name");
                g.put("hp", g.getInt("hp") * 6).put("atk", (int) (g.getInt("atk") * 1.6)).put("mag", (int) (g.getInt("mag") * 1.6)).put("def", (int) (g.getInt("def") * 1.4))
                        .put("sh", g.getInt("sh") + 4).put("trial", true).put("boss", true).put("name", "Guardian of " + gname);
                foes.put(g);
                return start(c, h, foes, ar, "dungeon", null, r);
            }
            if (a.optBoolean("boss")) {
                if (run.optBoolean("boss")) return err("The boss is already beaten");
                String th = run.optString("theme", "cave"), best = dunBoss(th, mons); // v0.54: each theme has its own bosses, a new one each week
                if (best == null) { best = pool.get(0); for (String id : pool) if (mons.getJSONObject(id).getInt("hp") > mons.getJSONObject(best).getInt("hp")) best = id; }
                JSONObject b = foe(mons, best, dl + 2, r);
                b.put("hp", b.getInt("hp") * 3).put("atk", (int) (b.getInt("atk") * 1.3)).put("mag", (int) (b.getInt("mag") * 1.3)).put("sh", b.getInt("sh") + 2).put("dboss", true)
                        .put("name", b.getString("name") + ", " + (dunTheme(th)[6].isEmpty() ? DUN_TITLE.getOrDefault(th, "Elder") : dunTheme(th)[6])).put("mech", dunTheme(th)[2]);
                if (a.optBoolean("rt")) for (int i = 0; i < 2; i++) foes.put(foe(mons, pick(pool, r), Math.max(1, dl - 1 + r.nextInt(2)), r)); // v0.52: its guards come first (real-time waves)
                foes.put(b);
            } else {
                int n = a.optBoolean("pack") ? 5 + r.nextInt(2) + (dr + 1) / 2 : a.optBoolean("rt") ? 3 + r.nextInt(3) + dr / 2 : 1 + r.nextInt(3); // v0.56: rarer dungeons send more // v0.52: waves of up to three; v0.54: a pack brings more
                for (int i = 0; i < n; i++) foes.put(variant(foe(mons, pick(pool, r), Math.max(1, dl - 1 + r.nextInt(3)), r), r.nextInt(100) < 4 ? 1 : 0));
            }
            return start(c, h, foes, ar, "dungeon", null, r);
        }
        JSONObject lairAt = null; // v0.54: the lair you stand at (its boss depends on the place and hour)
        if (how.equals("bounty")) return bountyFight(c, h, a, lvl, r); // v0.65: a shop's bounty, fought at its real place
        if (how.equals("move")) {
            int n = ready(c);
            if (n <= 0) return err("Walk or travel a little more for the next encounter");
            s.edit().putInt("ready", n - 1).commit();
            int hr = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
            area = hr >= 19 || hr < 5 ? (r.nextInt(3) == 0 ? "spirit" : AREAS[r.nextInt(2)]) : AREAS[r.nextInt(2)];
        } else if (how.equals("explore")) {
            int used = today.equals(s.getString("exDay", "")) ? s.getInt("ex", 0) : 0;
            if (used >= EXPLORES) return err("You have explored enough for today. Walk for more encounters");
            s.edit().putString("exDay", today).putInt("ex", used + 1).commit();
            area = AREAS[r.nextInt(3)];
        } else if (how.equals("place")) {
            double la = a.optDouble("lat"), lo = a.optDouble("lon");
            JSONObject sp = spiritNow(c);
            float[] d = new float[1];
            if (sp != null) { // your spirit is away: hunt where it is, a few times a day
                Location.distanceBetween(sp.getDouble("lat"), sp.getDouble("lon"), la, lo, d);
                if (d[0] > 150) return err("Walk your spirit within 150 m of this place. It is " + Math.round(d[0]) + " m away");
                if (sp.getInt("hunts") <= 0) return err("Your spirit is too tired to hunt again on this journey");
                sp.put("hunts", sp.getInt("hunts") - 1);
                s.edit().putString("spirit", sp.toString()).commit();
            } else {
                Location here = TripService.lastKnown(c);
                if (here == null) return err("Finding where you are… try again in a moment");
                Location.distanceBetween(here.getLatitude(), here.getLongitude(), la, lo, d);
                if (d[0] > 150 + Math.min(here.getAccuracy(), 50)) return err("Go within 150 m of this place to hunt here. It is " + Math.round(d[0]) + " m away");
            }
            String key = Math.round(la * 2000) + ":" + Math.round(lo * 2000);
            JSONObject done = new JSONObject(s.getString("places", "{}"));
            if (today.equals(done.optString(key))) return err("You already hunted here today. Come back tomorrow");
            done.put(key, today);
            for (Iterator<String> i = done.keys(); i.hasNext(); ) if (!today.equals(done.optString(i.next()))) i.remove();
            s.edit().putString("places", done.toString()).commit();
            area = areaOf(a.optString("cls"));
        } else if (how.equals("lure")) {
            JSONObject items = h.getJSONObject("items");
            if (items.optInt("i_lure") <= 0) return err("You have no Monster Lure. Buy one in the shop");
            items.put("i_lure", items.optInt("i_lure") - 1);
            save(c, h);
            area = a.optString("area").matches("wild|town|spirit|sea") ? a.optString("area") : AREAS[r.nextInt(4)];
        } else if (how.equals("boss")) {
            JSONArray lairs = new JSONArray(s.getString("lairs", "[]")); // v0.51: any lair in sight on the world grid
            if (lairs.length() == 0) return err("Find a boss lair on the map first");
            int gap = 99999;
            for (int i = 0; i < lairs.length(); i++) {
                int g = far(c, lairs.getJSONObject(i).getDouble("lat"), lairs.getJSONObject(i).getDouble("lon"), 120);
                if (g < gap) { gap = g; lairAt = lairs.getJSONObject(i); }
            }
            if (gap > 0) return err("Walk to the lair: it is " + gap + " m away");
            area = "boss";
        } else return err("?");
        JSONObject mons = catalog().getJSONObject("monsters");
        JSONArray foes = new JSONArray();
        if (area.equals("boss")) {
            String id = lairAt != null ? lairBoss(lairAt.getDouble("lat"), lairAt.getDouble("lon"), System.currentTimeMillis()) : boss(); // v0.54
            foes.put(foe(mons, id, Math.max(lvl + 2, 5), r));
        } else {
            java.util.List<String> pool = poolFam(area, "", famNow(c), System.currentTimeMillis(), 20); // v0.54: cozy by day, dark at night
            int n = 1 + r.nextInt(lvl >= 4 ? 3 : 2);
            if (how.equals("place")) n = Math.min(3, n + 1);
            for (int i = 0; i < n; i++) foes.put(foe(mons, pick(pool, r), Math.max(1, lvl - 1 + r.nextInt(3)), r));
        }
        return start(c, h, foes, area, how, null, r);
    }

    /** Fixes the rewards now; they are paid once if the battle is won. */
    private static JSONObject start(Context c, JSONObject h, JSONArray foes, String area, String how, String sid, Random r) throws JSONException {
        SharedPreferences s = p(c);
        String token = Long.toHexString(r.nextLong());
        int coins = 0, xp = 0;
        boolean special = false;
        JSONArray fx = new JSONArray(), fc = new JSONArray(); // each foe's share, so one that flees pays nothing
        JSONObject monsAll = catalog().getJSONObject("monsters"), dex = h.optJSONObject("dex");
        if (dex == null) h.put("dex", dex = new JSONObject());
        // v0.33: elites (tougher, a signature move, more reward) and now and then a whole elite pack led by an Alpha
        int hlvE = level(h.optInt("xp"));
        boolean canElite = hlvE >= 5 && !area.equals("boss") && !how.equals("boss") && !how.equals("tower") && !how.equals("dungeon");
        boolean pack = canElite && foes.length() >= 2 && r.nextInt(100) < 3;
        for (int i = 0; i < foes.length(); i++) {
            JSONObject f = foes.getJSONObject(i);
            if (!canElite || f.optBoolean("boss") || !monsAll.getJSONObject(f.getString("id")).optString("special").isEmpty()) continue;
            boolean alpha = pack && i == 0;
            if (!pack && r.nextInt(100) >= 6) continue;
            double hk = alpha ? 3.0 : 2.2, ak = alpha ? 1.45 : 1.3;
            f.put("hp", (int) (f.getInt("hp") * hk)).put("atk", (int) (f.getInt("atk") * ak)).put("mag", (int) (f.getInt("mag") * ak)).put("def", (int) (f.getInt("def") * 1.15))
             .put("sh", f.getInt("sh") + (alpha ? 2 : 1)).put("elite", alpha ? 2 : 1).put("name", (alpha ? "Alpha " : "Elite ") + f.getString("name"));
        }
        for (int i = 0; i < foes.length(); i++) dynStats(foes.getJSONObject(i), monsAll, r); // v0.45: every foe rolls its own stats
        Passives.forFoes(foes, monsAll, r); // v0.48: every foe rolls its hidden passives
        for (int i = 0; i < foes.length(); i++) { JSONObject f = foes.getJSONObject(i); f.put("sh", f.getInt("sh") + shieldBonus(f, monsAll.optJSONObject(f.getString("id")))); } // v0.45
        for (int i = 0; i < foes.length(); i++) {
            JSONObject f = foes.getJSONObject(i);
            int v = f.optInt("v");
            JSONObject mm = monsAll.getJSONObject(f.getString("id"));
            int c1 = f.optBoolean("boss") ? 200 : (6 + f.getInt("lv") * 2) * (1 + v); // about three times what fights paid before
            int x1 = (f.optBoolean("boss") ? 300 + f.getInt("lv") * 20 : 5 + f.getInt("lv") * 4) * (v == 2 ? 3 : v == 1 ? 2 : 1) * mm.optInt("xpx", 1); // v0.34: about a third less
            String spc = mm.optString("special");
            if (!spc.isEmpty()) { // special enemies: a lot more of everything, most of all their own kind
                c1 *= spc.equals("gold") ? 12 : 4; x1 *= spc.equals("xp") ? 10 : 3; f.put("special", spc); special = true;
            }
            if (f.optBoolean("shiny")) { c1 *= 2; x1 *= 2; } // a shiny pays double
            if (f.optInt("elite") > 0) { c1 *= f.optInt("elite") == 2 ? 3 : 2; x1 = (int) Math.round(x1 * (f.optInt("elite") == 2 ? 4 : 2.5)); }
            if (h.optString("job").equals("business")) c1 = (int) Math.round(c1 * 1.25); // a businessman earns more
            coins += c1; xp += x1; fc.put(c1); fx.put(x1);
            JSONObject d = dex.optJSONObject(f.getString("id")); // the bestiary: met once is enough to list it
            if (d == null) dex.put(f.getString("id"), d = new JSONObject());
            d.put("seen", d.optInt("seen") + 1);
            if (f.optBoolean("shiny")) d.put("shiny", d.optInt("shiny") + 1);
        }
        save(c, h);
        if (how.equals("place")) coins += 2;
        JSONObject drops = new JSONObject();
        if (r.nextInt(100) < 45) drops.put("i_potion", 1); // v0.57: more often (was 35% and 12%)
        if (r.nextInt(100) < 18) drops.put("i_ether", 1);
        if (r.nextInt(100) < 4 || area.equals("boss")) {
            String g = loot(h, r, area.equals("boss"));
            if (g != null) drops.put(g, 1);
        }
        for (int i = 0; i < foes.length(); i++) {
            JSONObject f = foes.getJSONObject(i);
            OW = !how.equals("dungeon"); DUN = how.equals("dungeon"); try { roll(h, f, area, r, drops); } finally { OW = false; DUN = false; } // v0.60: legendary gear is mainly a dungeon find
            { String rn = Passives.mimicDrop(f, monsAll, r); if (rn != null) drops.put(rn, drops.optInt(rn) + 1); } // v0.48: Runes from Mimics
            { String gf = Passives.giftDrop(f, r); if (gf != null) drops.put(gf, drops.optInt(gf) + 1); } // v0.54: Gift Giver
            String spc = f.optString("special");
            if (spc.isEmpty()) continue;
            int n = spc.equals("loot") ? 3 : 1; // a special always drops treasure; the Gilded Mimic drops a pile
            for (int k = 0; k < n; k++) { String g = loot(h, r, true); if (g != null) drops.put(g, drops.optInt(g) + 1); }
            drops.put(spc.equals("loot") ? "i_seal3" : "i_hipotion", drops.optInt(spc.equals("loot") ? "i_seal3" : "i_hipotion") + 1);
            if (r.nextInt(100) < (spc.equals("loot") ? 40 : 15)) drops.put("i_dkey", drops.optInt("i_dkey") + 1);
        }
        boolean realmFight = false; for (int i = 0; i < foes.length(); i++) if (foes.getJSONObject(i).optBoolean("realm")) realmFight = true;
        if (realmFight) { // v0.53: the Monster Realm pays for its danger
            coins *= 3; xp = (int) Math.round(xp * 2.5);
            String g = loot(h, r, true); if (g != null) drops.put(g, drops.optInt(g) + 1);
            if (r.nextInt(100) < 35) drops.put("i_dkey", drops.optInt("i_dkey") + 1);
            if (r.nextInt(100) < 30) drops.put("i_seal2", drops.optInt("i_seal2") + 1);
            if (r.nextInt(100) < 10) drops.put("i_chestfind", drops.optInt("i_chestfind") + 1);
        } else if (r.nextInt(1000) < 15) drops.put("i_chestfind", drops.optInt("i_chestfind") + 1); // 1.5%: a Chest Finder
        if (area.equals("boss")) { // the boss pays in full once a week; later wins are for practice
            JSONObject kills = h.optJSONObject("kills");
            if (kills != null && week().equals(kills.optString("week")) && kills.optInt(boss()) > 0) { coins = 5; xp /= 3; drops = new JSONObject(); }
        }
        if (drops.length() == 0) { // v0.57: every win finds something
            JSONArray mm = catalog().getJSONObject("drops").optJSONArray(area);
            if (mm == null) mm = catalog().getJSONObject("drops").optJSONArray("wild");
            if (mm != null && mm.length() > 0) add(drops, mm.getString(r.nextInt(mm.length())), 1); else drops.put("i_potion", 1);
        }
        save(c, h); // new generated gear in the drops is kept with the hero until the battle ends
        JSONObject fight = new JSONObject().put("token", token).put("area", area).put("how", how).put("foes", foes).put("sid", sid == null ? "" : sid)
                .put("coins", Math.min(realmFight ? Math.max(600, cap(how, special)) : cap(how, special), coins)).put("xp", xp).put("drops", drops).put("at", System.currentTimeMillis())
                .put("fx", fx).put("fc", fc).put("cap", realmFight ? Math.max(600, cap(how, special)) : cap(how, special)).put("realm", realmFight);
        s.edit().putString("fight", fight.toString()).commit();
        return state(c).put("fight", fight);
    }

    /** The most coins one battle pays. */
    static int cap(String how, boolean special) { return special ? 1500 : how.equals("boss") ? 300 : how.equals("dungeon") ? 120 : 80; }

    private static String areaOf(String cls) {
        if (cls == null) return "wild";
        if (cls.matches("park|garden|nature_reserve|forest|wood|campsite|pitch|playground|zoo|farm.*|picnic.*")) return "wild";
        if (cls.matches("place_of_worship|religion|cemetery|grave_yard|monument|memorial|castle|ruins|museum|historic")) return "spirit";
        if (cls.matches("beach|harbor|harbour|ferry.*|water.*|marina|swimming.*|fishing")) return "sea";
        return "town";
    }

    /** This week's boss: the same for everyone, so friends fight it together. */
    static String boss() { return BOSSES[Math.abs(week().hashCode()) % BOSSES.length]; }

    /** v0.45: monsters grow with the class tree's extra power: nothing up to Lv 10, +12% by Lv 30 (HP, ATK, MAG; DEF half that),
     *  then +0.2% a level as tree points keep coming, up to +30%. */
    static double monBuff(int lv) { return Math.min(.30, Math.max(0, Math.min(1, (lv - 10) / 20.0)) * .12 + Math.max(0, lv - 30) * .002); }
    /** v0.67: past Lv 30 heroes gain more from gear, the class tree and trinkets than monsters did, so a monster's ATK and MAG
     *  rise a further 2% a level from Lv 31, up to +120% at Lv 90 (owner, 25 Dec 2026). HP and DEF are unchanged. */
    static double monAtk(int lv) { return 1 + Math.min(1.2, Math.max(0, lv - 30) * .02); }
    private static JSONObject foe(JSONObject mons, String id, int lv, Random r) throws JSONException {
        JSONObject m = mons.getJSONObject(id);
        double k = 1 + .22 * (lv - 1), mb = 1 + monBuff(lv), ma = monAtk(lv);
        return new JSONObject().put("id", id).put("name", m.getString("name")).put("e", m.getString("e")).put("lv", lv)
                .put("hp", (int) (m.getInt("hp") * k * mb)).put("atk", (int) (m.getInt("atk") * (1 + .14 * (lv - 1)) * mb * ma))
                .put("mag", (int) (m.getInt("mag") * (1 + .14 * (lv - 1)) * mb * ma)).put("def", (int) (m.getInt("def") * (1 + .1 * (lv - 1)) * (1 + monBuff(lv) * .5)))
                .put("spd", m.getInt("spd") + r.nextInt(3)).put("weak", m.getJSONArray("weak")).put("sh", m.getInt("sh"))
                .put("boss", m.getString("area").equals("boss"));
    }

    /** v0.45: each stat of a foe moves up to 20% either way from its baseline. Higher tiers (rare, ultra rare, elite, alpha,
     *  shiny, special, boss, high tower floors) roll a rise more often: 50% for a common foe, up to 85%. */
    static void dynStats(JSONObject f, JSONObject mons, Random r) throws JSONException {
        double up = upChance(f, mons);
        JSONObject roll = new JSONObject();
        for (String st : new String[]{"hp", "atk", "mag", "def", "spd"}) {
            int v = f.optInt(st); if (v <= 0) continue;
            double d = DYN * r.nextDouble() * (r.nextDouble() < up ? 1 : -1);
            f.put(st, Math.max(1, (int) Math.round(v * (1 + d))));
            roll.put(st, Math.round(d * 1000) / 1000.0);
        }
        f.put("roll", roll); // v0.48: a sealed card keeps what its monster rolled (owner, 23 Dec 2026)
    }
    static final double DYN = .20;
    /** v0.45: the monsters that may act twice a round also carry more shields: bosses +2, legends of the land +1 (+2 at tier 4 and up),
     *  other tier 4+ monsters +1. Rare, ultra rare, Elite and Alpha already add theirs. At most 9 shields. */
    static int shieldBonus(JSONObject f, JSONObject m) {
        int tier = m == null ? 0 : m.optInt("tier"), b = 0;
        if (f.optBoolean("boss")) b = 2;
        else if (m != null && !m.optString("region").isEmpty()) b = tier >= 4 ? 2 : 1;
        else if (tier >= 4) b = 1;
        return Math.max(0, Math.min(9 - f.optInt("sh"), b));
    }
    static double upChance(JSONObject f, JSONObject mons) {
        int tier = f.optInt("v") + f.optInt("elite") + (f.optBoolean("shiny") ? 1 : 0) + (f.optBoolean("boss") ? 2 : 0) + Math.min(2, f.optInt("tower") / 10);
        JSONObject m = mons == null ? null : mons.optJSONObject(f.optString("id"));
        if (m != null && !m.optString("special").isEmpty()) tier += 1;
        return Math.min(.85, .5 + .08 * tier);
    }

    /** One monster in this many is shiny. */
    static final int SHINY = 500;
    /** Special enemies (Cait, Gilded Mimic, Sage Wisp), per 1000 spawns. */
    static final int SPECIAL = 25; // per 10,000 spawns: about 1 in 400

    /** Rare (v 1) and ultra rare (v 2) monsters: stronger, and worth more. */
    static JSONObject variant(JSONObject f, int v) throws JSONException {
        if (v <= 0) return f;
        double k = v == 2 ? 1.75 : 1.35;
        for (String st : new String[]{"hp", "atk", "mag", "def"}) f.put(st, (int) Math.round(f.getInt(st) * k));
        return f.put("v", v).put("spd", f.getInt("spd") + v * 2).put("sh", f.getInt("sh") + v);
    }

    // chance of a drop of each rarity, per monster: uncommon, rare, epic, legendary, mythical
    static final double[] RARE_CHANCE = {.15, .05, .015, .004, .0008};
    /** v0.60: set while rolling an overworld battle's drops. Legendary and Mythical gear is 4x rarer there, so dungeons are the place to hunt it. */
    static boolean OW = false;
    /** v0.69: set while rolling a dungeon's drops (battles, chests, clears): Epic x0.7, Legendary x0.3, Mythical x0.25 (owner: legendary gear came too easily). */
    static boolean DUN = false;
    static final double[] DUN_CUT = {1, 1, .7, .3, .25};
    static final double[] OW_CUT = {1, 1, 1, .25, .25};

    /** What one monster drops: often a material of its land, sometimes something rarer. Rare monsters and bosses are luckier. */
    private static void roll(JSONObject h, JSONObject f, String area, Random r, JSONObject drops) throws JSONException {
        JSONObject cat = catalog(), shop = cat.getJSONObject("shop");
        JSONArray mats = cat.getJSONObject("drops").optJSONArray(f.optBoolean("boss") ? "boss" : area);
        if (mats != null && r.nextDouble() < .70) add(drops, mats.getString(r.nextInt(mats.length())), 1); // v0.57: drops more often (was 45%)
        double luck = 1.6 * (1 + 1.5 * f.optInt("v")) * (f.optBoolean("boss") ? 4 : 1) * (f.optBoolean("shiny") ? 2 : 1) * (h.optString("job").equals("merchant") ? 1.3 : 1) * (1 + .04 * talent(h, "wander")); // v0.63: Wanderlust
        int rar = 0;
        double x = r.nextDouble();
        for (int k = RARE_CHANCE.length - 1; k >= 0; k--) if (x < RARE_CHANCE[k] * luck * (OW ? OW_CUT[k] : 1) * (DUN ? DUN_CUT[k] : 1)) { rar = k + 1; break; }
        if (rar == 0) return;
        java.util.List<String> pool = new java.util.ArrayList<String>();
        for (Iterator<String> i = shop.keys(); i.hasNext(); ) {
            String id = i.next(); JSONObject it = shop.getJSONObject(id);
            if (it.optInt("rar") != rar || it.getString("kind").equals("tome") || id.equals("i_lure") || id.equals("i_seal")) continue;
            if ((it.getString("kind").equals("weapon") || it.getString("kind").equals("armor") || it.getString("kind").equals("accessory")) && has(h.getJSONArray("owned"), id)) continue;
            pool.add(id);
        }
        java.util.Collections.sort(pool);
        if (r.nextInt(100) < 60) { add(drops, genGear(h, rar, r, "").getString("id"), 1); return; } // most finds are new, one-of-a-kind gear
        if (!pool.isEmpty()) add(drops, pool.get(r.nextInt(pool.size())), 1);
    }

    private static void add(JSONObject o, String k, int n) throws JSONException { o.put(k, o.optInt(k) + n); }

    /** A piece of gear you do not have yet: cheap ones usually, a better one from a boss. */
    private static String loot(JSONObject h, Random r, boolean boss) throws JSONException {
        JSONObject shop = catalog().getJSONObject("shop");
        java.util.List<String> pool = new java.util.ArrayList<String>();
        for (Iterator<String> i = shop.keys(); i.hasNext(); ) {
            String id = i.next();
            JSONObject it = shop.getJSONObject(id);
            int price = it.getInt("price");
            boolean gear = it.getString("kind").equals("weapon") || it.getString("kind").equals("armor") || it.getString("kind").equals("tome");
            if (!gear || price == 0 || has(h.getJSONArray("owned"), id)) continue;
            if (it.getString("kind").equals("tome") && has(h.getJSONArray("spells"), it.getString("spell"))) continue;
            if (boss ? price >= 250 : price <= 300) pool.add(id);
        }
        return pool.isEmpty() ? null : pool.get(r.nextInt(pool.size()));
    }

    /** A battle ended. won: pays the fixed rewards once. used: items used in battle. */
    private static JSONObject end(Context c, JSONObject h, JSONObject a) throws JSONException {
        SharedPreferences s = p(c);
        JSONObject fight = new JSONObject(s.getString("fight", "{}"));
        if (!a.optString("token").equals(fight.optString("token"))) return err("That battle is over");
        s.edit().remove("fight").commit();
        JSONObject items = h.getJSONObject("items"), used = a.optJSONObject("used");
        if (used != null) for (Iterator<String> i = used.keys(); i.hasNext(); ) {
            String id = i.next();
            items.put(id, Math.max(0, items.optInt(id) - Math.max(0, used.optInt(id))));
        }
        JSONObject out = new JSONObject();
        int lvBefore = level(h.optInt("xp"));
        JSONObject stNow = stats(h);
        int hpLeft = Math.max(0, Math.min(stNow.getInt("hp"), a.optInt("hp", stNow.getInt("hp")))), spLeft = Math.max(0, Math.min(stNow.getInt("sp"), a.optInt("sp", stNow.getInt("sp"))));
        if (!a.optBoolean("won") && !a.optBoolean("ran")) hpLeft = Math.max(1, stNow.getInt("hp") / 4); // fainted: you wake up hurt
        h.put("cur", new JSONObject().put("hp", Math.max(1, hpLeft)).put("sp", spLeft).put("at", System.currentTimeMillis()));
        JSONObject casts = a.optJSONObject("casts");
        if (casts != null) {
            JSONObject m = h.optJSONObject("mastery"); JSONArray known = stNow.getJSONArray("skills");
            if (m == null) h.put("mastery", m = new JSONObject());
            for (Iterator<String> i = casts.keys(); i.hasNext(); ) { String k = i.next(); if (has(known, k)) m.put(k, Math.min(999, m.optInt(k) + Math.max(0, Math.min(10, casts.optInt(k))))); }
        }
        JSONArray sealed = a.optJSONArray("sealed");
        if (sealed != null && sealed.length() > 0) {
            JSONArray cards = h.optJSONArray("cards");
            if (cards == null) h.put("cards", cards = new JSONArray());
            JSONArray foes0 = fight.getJSONArray("foes");
            for (int i = 0; i < sealed.length() && cards.length() < 99; i++) {
                int k = sealed.optInt(i, -1);
                if (k < 0 || k >= foes0.length() || foes0.getJSONObject(k).optBoolean("boss")) continue;
                JSONObject f = foes0.getJSONObject(k);
                JSONObject card = new JSONObject().put("id", f.getString("id")).put("lv", f.getInt("lv")).put("v", f.optInt("v")).put("at", System.currentTimeMillis());
                if (f.optBoolean("shiny")) card.put("s", true);
                if (f.has("roll")) card.put("roll", f.getJSONObject("roll")); // v0.48: rolled stats stay with the card
                JSONObject shown = a.optJSONObject("pasShown"); Passives.onSeal(card, f, shown == null ? null : shown.optJSONArray(String.valueOf(k))); // v0.48
                JSONObject by = a.optJSONObject("sealBy"); String sid = by == null ? "" : by.optString(String.valueOf(k));
                if (sid.matches("i_seal[234]?")) card.put("sd", sid);
                String dz = h.optString("design", "classic"); if (!dz.equals("classic")) card.put("dz", dz);
                cards.put(card);
            }
            h.put("seals", h.optInt("seals") + sealed.length());
        }
        Passives.reveal(h, a.optJSONObject("pasReveal")); // v0.48: passives your monster cards showed in this fight
        if (a.optBoolean("won") && fight.optString("how").equals("bounty")) out.put("bounty", bountyWin(h, fight, a.optJSONArray("fled")));
        if (a.optBoolean("won") && !fight.optString("sid").isEmpty()) {
            JSONObject b = beaten(c);
            b.put(fight.getString("sid"), System.currentTimeMillis());
            s.edit().putString("beaten", b.toString()).commit();
        }
        // foes that fled (a Gleam Slime, a thief with your potion) pay nothing
        JSONArray fled = a.optJSONArray("fled"), fx = fight.optJSONArray("fx"), fc = fight.optJSONArray("fc");
        boolean[] gone = new boolean[fight.getJSONArray("foes").length()];
        if (fled != null && fx != null && fc != null) {
            int xpOff = 0, coins = 0;
            for (int i = 0; i < fled.length(); i++) { int k = fled.optInt(i, -1); if (k >= 0 && k < gone.length && !gone[k]) { gone[k] = true; xpOff += fx.optInt(k); } }
            for (int i = 0; i < gone.length; i++) if (!gone[i]) coins += fc.optInt(i);
            if (xpOff > 0 && fight.optInt("xp") > 0) {
                fight.put("xp", Math.max(0, fight.getInt("xp") - xpOff)).put("coins", Math.min(fight.getInt("coins"), Math.min(fight.optInt("cap", 25), coins)));
                if (gone.length > 0) { boolean all = true; for (boolean g : gone) all &= g; if (all) fight.put("drops", new JSONObject()); }
            }
        }
        if (!a.optBoolean("won") && h.optJSONObject("gen") != null) { // a lost battle: its generated gear was never found
            JSONObject dr = fight.optJSONObject("drops");
            if (dr != null) for (Iterator<String> k = dr.keys(); k.hasNext(); ) { String id = k.next(); if (id.startsWith("x") && !has(h.getJSONArray("owned"), id)) h.getJSONObject("gen").remove(id); }
        }
        if (a.optBoolean("won")) {
            JSONObject dex = h.optJSONObject("dex");
            if (dex == null) h.put("dex", dex = new JSONObject());
            JSONArray fs = fight.getJSONArray("foes");
            for (int i = 0; i < fs.length(); i++) {
                if (gone[i]) continue;
                JSONObject d = dex.optJSONObject(fs.getJSONObject(i).getString("id"));
                if (d == null) dex.put(fs.getJSONObject(i).getString("id"), d = new JSONObject());
                d.put("won", d.optInt("won") + 1);
            }
            JSONArray tmB = teamLive(h); // fighting side by side deepens the bond, up to level 5
            if (tmB.length() > 0) {
                JSONObject bond = h.optJSONObject("bond");
                if (bond == null) h.put("bond", bond = new JSONObject());
                for (int i = 0; i < tmB.length(); i++) bond.put(tmB.getString(i), bond.optInt(tmB.getString(i)) + 1);
            }
            double pg = potSum(h, "gold"), px = potSum(h, "xp"); // potentials: more coins and experience
            if (pg > 0) fight.put("coins", (int) Math.round(fight.getInt("coins") * (1 + pg)));
            if (ctSp(h, "Lucky Coin")) fight.put("coins", (int) Math.round(fight.getInt("coins") * (1 + .25 * ctSpM(h, "Lucky Coin")))); // v0.45 class specials
            if (ctHy(h, "coins") + ctHy2(h, "coins") > 0) fight.put("coins", (int) Math.round(fight.getInt("coins") * (1 + ctHy(h, "coins") + ctHy2(h, "coins")))); // v0.45: the hybrid's coin passives
            if (ctSp(h, "Light Pack") && new Random().nextDouble() < .25 * ctSpM(h, "Light Pack")) { // v0.45 Wave 2: the Wayfarer packs a spare Potion
                JSONObject dr = fight.optJSONObject("drops"); if (dr == null) fight.put("drops", dr = new JSONObject()); dr.put("i_potion", dr.optInt("i_potion") + 1);
            }
            if (ctSp(h, "Herb Finder") && new Random().nextDouble() < .4 * ctSpM(h, "Herb Finder")) { // gathers a common Reagent after battle
                JSONObject shopH = catalog().getJSONObject("shop"); java.util.List<String> mats = new java.util.ArrayList<String>();
                for (Iterator<String> i = shopH.keys(); i.hasNext(); ) { String k = i.next(); JSONObject m = shopH.getJSONObject(k); if ("mat".equals(m.optString("kind")) && m.optInt("rar") == 0) mats.add(k); }
                if (!mats.isEmpty()) { String g = mats.get(new Random().nextInt(mats.size())); JSONObject dr = fight.optJSONObject("drops"); if (dr == null) fight.put("drops", dr = new JSONObject()); dr.put(g, dr.optInt(g) + 1); }
            }
            if (px > 0) fight.put("xp", (int) Math.round(fight.getInt("xp") * (1 + px)));
            if (talent(h, "punctual") > 0) fight.put("xp", (int) Math.round(fight.getInt("xp") * (1 + .02 * talent(h, "punctual")))); // v0.63: Punctual
            if (ctLive(h)) { String tv = trialVer(h); if ("hybrid".equals(tv) && a.optBoolean("hyUsed")) h.put("trialHy", h.optInt("trialHy") + 1); else if ("pure".equals(tv)) h.put("trialPure", h.optInt("trialPure") + 1); } // v0.45: trial battles
            if (ctLive(h)) { // v0.45: the hybrid's real-life passives after a won battle
                JSONObject dr = fight.optJSONObject("drops"); if (dr == null) fight.put("drops", dr = new JSONObject());
                Random rh = new Random();
                if (ctHy2(h, "winore") > 0 && rh.nextDouble() < .5) dr.put("m_ore", dr.optInt("m_ore") + 1);
                if (ctHy2(h, "winpotion") > 0 && rh.nextDouble() < .35) dr.put("i_potion", dr.optInt("i_potion") + 1);
                double extra = ctHy2(h, "winherb") * .4 + ctHy2(h, "drops");
                if (extra > 0 && rh.nextDouble() < Math.min(.8, extra)) {
                    JSONObject shopH = catalog().getJSONObject("shop"); java.util.List<String> mats = new java.util.ArrayList<String>();
                    for (Iterator<String> i = shopH.keys(); i.hasNext(); ) { String k = i.next(); JSONObject m = shopH.getJSONObject(k); if ("mat".equals(m.optString("kind")) && m.optInt("rar") == 0) mats.add(k); }
                    if (!mats.isEmpty()) { String g = mats.get(rh.nextInt(mats.size())); dr.put(g, dr.optInt(g) + 1); }
                }
                double sc = ctHy2(h, "stillcoins"); if (sc > 0 && CTX != null) fight.put("coins", fight.getInt("coins") + (int) Math.round(Math.min(8, CTX.optDouble("stillH")) * 3 * (1 + sc)));
                if (ctHy(h, "exp") > 0) fight.put("xp", (int) Math.round(fight.getInt("xp") * (1 + ctHy(h, "exp"))));
                if (ctSp(h, "Field Notes")) fight.put("xp", (int) Math.round(fight.getInt("xp") * (1 + .1 * ctSpM(h, "Field Notes")))); // v0.45 Wave 2
            }
            JSONObject potw = h.optJSONObject("potw");
            if (potw == null) h.put("potw", potw = new JSONObject());
            for (String slot : new String[]{"weapon", "armor"}) { String gid = h.optString(slot); if (!gid.isEmpty()) potw.put(gid, potw.optInt(gid) + 1); }
            JSONObject gw = catalog().getJSONObject("shop").optJSONObject(h.optString("weapon"));
            if (gw != null && gw.optInt("rar") >= 6 && h.optJSONObject("pot") != null && h.getJSONObject("pot").has(h.optString("weapon"))) { // a god weapon grows with every win
                JSONObject gp = h.getJSONObject("pot").getJSONObject(h.optString("weapon"));
                boolean big = fight.optString("how").equals("boss"); JSONArray ff0 = fight.getJSONArray("foes");
                for (int i = 0; i < ff0.length(); i++) big |= ff0.getJSONObject(i).optBoolean("dboss") || ff0.getJSONObject(i).optBoolean("trial");
                gp.put("gxp", gp.optDouble("gxp") + (big ? 5 : 1) * (h.optString("job").equals("smith") ? 1.5 : 1));
            }
            int before = level(h.optInt("xp"));
            { // v0.34: XP is shared: the hero takes 3 parts, every recruit in the team and every card that fought 1 part each
                int gain = fight.getInt("xp");
                JSONArray tmX = teamLive(h); java.util.List<JSONObject> cardsX = new java.util.ArrayList<JSONObject>();
                for (String key : new String[]{h.optString("pet"), h.optString("job").equals("tamer") ? h.optString("pet2") : "", tamerPack(h) ? h.optString("pet3") : "", a.optString("called")}) {
                    if (key.isEmpty()) continue; JSONObject cd = cardOf(h, key); if (cd != null && !cardsX.contains(cd)) cardsX.add(cd);
                }
                int parts = 3 + tmX.length() + cardsX.size(), one = gain / parts;
                if (parts > 3) {
                    JSONObject rx = h.optJSONObject("rxp");
                    if (rx == null) { h.put("rxp", rx = new JSONObject()); JSONObject rsX = recruitsState(c, h); for (Iterator<String> i = rsX.keys(); i.hasNext(); ) rx.put(i.next(), h.optInt("xp")); }
                    for (int i = 0; i < tmX.length(); i++) { String id = tmX.getString(i); rx.put(id, rx.optInt(id, h.optInt("xp")) + one); }
                    JSONArray cup = new JSONArray();
                    for (JSONObject cd : cardsX) {
                        int lv0 = Math.max(1, cd.optInt("lv", 1)), cx = cd.optInt("cxp") + one, lvN = lv0;
                        while (lvN < 99 && cx >= need(lvN) - need(lvN - 1)) { cx -= need(lvN) - need(lvN - 1); lvN++; }
                        cd.put("lv", lvN).put("cxp", cx);
                        if (lvN > lv0) cup.put(new JSONObject().put("id", cd.getString("id")).put("lv", lvN));
                    }
                    fight.put("xpAll", gain).put("xp", gain - one * (parts - 3)).put("share", one).put("cardUp", cup);
                }
            }
            { double bk = xpBrake(c, h); // v0.73: a steep brake instead of half XP (owner: "the level reduction is not enough")
              if (bk < 1) fight.put("xp", (int) Math.max(1, Math.round(fight.getInt("xp") * bk))).put("halved", true).put("brake", (int) Math.round(bk * 100)); }
            h.put("xp", h.optInt("xp") + fight.getInt("xp"));
            Wallet.add(c, fight.getInt("coins") + Math.max(0, Math.min(20, a.optInt("stolen"))), fight.optString("how").equals("boss") ? "Boss defeated!" : "Battle won");
            JSONObject drops = fight.getJSONObject("drops");
            for (Iterator<String> i = drops.keys(); i.hasNext(); ) {
                String id = i.next();
                JSONObject it = catalog().getJSONObject("shop").getJSONObject(id);
                if (it.getString("kind").equals("item") || it.getString("kind").equals("mat")) items.put(id, items.optInt(id) + drops.getInt(id));
                else if (it.getString("kind").equals("tome")) { if (!has(h.getJSONArray("spells"), it.getString("spell"))) h.getJSONArray("spells").put(it.getString("spell")); }
                else if (!has(h.getJSONArray("owned"), id)) h.getJSONArray("owned").put(id);
            }
            JSONObject kills = h.optJSONObject("kills");
            if (kills == null) h.put("kills", kills = new JSONObject());
            JSONArray foes = fight.getJSONArray("foes");
            String wk = week();
            if (!wk.equals(kills.optString("week"))) { kills = new JSONObject().put("week", wk); h.put("kills", kills); }
            for (int i = 0; i < foes.length(); i++) {
                if (gone[i]) continue;
                String id = foes.getJSONObject(i).getString("id");
                kills.put(id, kills.optInt(id) + 1);
                kills.put("all", kills.optInt("all") + 1);
            }
            h.put("wins", h.optInt("wins") + 1);
            if (nightAt(System.currentTimeMillis())) h.put("nightWins", h.optInt("nightWins") + 1); // v0.63: the Night Owl talent
            seasonXp(h, fight.optString("how").matches("boss|road") ? 60 : fight.optString("how").equals("dungeon") ? 15 : 10);
            JSONArray fw = fight.getJSONArray("foes");
            for (int i = 0; i < fw.length(); i++) {
                JSONObject f = fw.getJSONObject(i);
                if (f.has("roadboss") && h.optJSONObject("roads") != null) { JSONObject r = h.getJSONObject("roads").optJSONObject(f.getString("roadboss")); if (r != null) r.put("boss", false).put("bosses", r.optInt("bosses") + 1); }
            }
            if (fight.optString("how").equals("tower") && h.optJSONObject("tower") != null) { // up one floor
                JSONObject tw = h.getJSONObject("tower"); int fl = tw.getInt("floor");
                tw.put("floor", fl + 1).put("best", Math.max(tw.optInt("best"), fl)).put("allBest", Math.max(tw.optInt("allBest"), fl));
                if (fl % 5 == 0) { JSONObject it = h.getJSONObject("items"); String g = fl % 10 == 0 ? "i_wbox" : "m_crystal"; it.put(g, it.optInt(g) + 1); drops.put(g, drops.optInt(g) + 1); }
            }
            checkTitles(c, h);
            if (fight.optString("how").equals("boss")) h.put("bossWins", h.optInt("bossWins") + 1);
            { JSONArray lf = fight.getJSONArray("foes"); for (int i = 0; i < lf.length(); i++) if (TIER5.contains(lf.getJSONObject(i).optString("id"))) { h.put("legendWins", h.optInt("legendWins") + 1); break; } }
            if (fight.optString("how").equals("dungeon")) {
                JSONArray ff = fight.getJSONArray("foes");
                for (int i = 0; i < ff.length(); i++) if (ff.getJSONObject(i).optBoolean("dboss")) { JSONObject run = dungeonRun(c); if (run != null) { run.put("boss", true); p(c).edit().putString("dun", run.toString()).commit(); } }
                for (int i = 0; i < ff.length(); i++) if (ff.getJSONObject(i).optBoolean("trial")) { JSONObject run = dungeonRun(c); if (run != null) { run.put("trial", true); p(c).edit().putString("dun", run.toString()).commit(); } }
            }
            if (level(h.optInt("xp")) > lvBefore) { // a new level: full health
                JSONObject ns = stats(h);
                h.put("cur", new JSONObject().put("hp", ns.getInt("hp")).put("sp", ns.getInt("sp")).put("at", System.currentTimeMillis()));
            }
            { String sd = SupCards.battleDrop(c, h, fight, gone); if (sd != null) out.put("supDrop", sd); } // v0.47: a support card, very rarely
            out.put("won", true).put("coins", fight.getInt("coins") + Math.max(0, Math.min(20, a.optInt("stolen")))).put("xp", fight.getInt("xp")).put("share", fight.optInt("share")).put("halved", fight.optBoolean("halved")).put("brake", fight.optInt("brake", 100)).put("cardUp", fight.optJSONArray("cardUp") == null ? new JSONArray() : fight.getJSONArray("cardUp")).put("drops", drops)
                    .put("levelUp", level(h.optInt("xp")) > before);
        }
        save(c, h);
        return state(c).put("result", out);
    }

    /** Rough country boxes, the small ones first, for the legends of each land. */
    static final Object[][] REGIONS = {
            // v0.54: lands of the cozy family (small ones first; a box only needs to be roughly right)
            {"SG", 1.15, 103.6, 1.48, 104.1}, {"TT", 10.0, -61.95, 11.4, -60.5}, {"BT", 26.7, 88.7, 28.4, 92.1}, {"LK", 5.9, 79.5, 9.9, 81.9},
            {"HI", 18.9, -160.3, 22.3, -154.8}, {"FJ", -19.2, 176.8, -16.0, 180.0}, {"CU", 19.8, -85.0, 23.3, -74.1}, {"DK", 54.5, 8.0, 57.8, 12.7},
            {"NL", 50.7, 3.3, 53.6, 7.2}, {"CZ", 48.5, 12.1, 51.1, 18.9}, {"HU", 45.7, 16.1, 48.6, 22.9}, {"RS", 42.2, 18.8, 46.2, 23.0},
            {"BJ", 6.2, 0.8, 12.4, 3.9}, {"CI", 4.3, -8.6, 10.7, -2.5}, {"NP", 26.3, 80.0, 30.5, 88.2}, {"SE", 55.3, 12.5, 66.0, 24.2},
            {"FI", 59.8, 24.5, 70.1, 31.6}, {"IQ", 29.0, 38.8, 37.4, 48.6}, {"MM", 9.8, 92.2, 28.5, 101.2}, {"PG", -11.7, 141.0, -1.3, 156.0},
            {"ZW", -22.4, 25.2, -15.6, 33.1}, {"ZM", -18.1, 21.9, -8.2, 33.7}, {"MG", -25.7, 43.2, -11.9, 50.5}, {"CG", -5.1, 11.1, 3.7, 18.7},
            {"NG", 4.2, 2.7, 13.9, 14.7}, {"TR", 35.8, 26.0, 42.1, 44.8}, {"IR", 25.0, 44.0, 39.8, 63.3}, {"MN", 41.6, 87.7, 52.2, 119.9},
            {"KZ", 40.6, 46.5, 55.4, 87.3}, {"CL", -56.0, -75.7, -17.5, -69.5}, {"AR", -55.0, -69.5, -21.8, -53.6}, {"CO", -4.2, -79.0, 12.5, -66.9},
            {"IN", 6.7, 68.1, 30.0, 97.4}, // before China, whose box covers northern India
            {"VN", 8.2, 102.1, 23.4, 109.5}, {"MY", 0.85, 99.6, 7.4, 119.3}, {"NZ", -47.3, 166.4, -34.4, 178.6}, {"ZA", -34.9, 16.4, -22.1, 32.9},
            {"GH", 4.7, -3.3, 11.2, 1.2}, {"PE", -18.4, -81.4, -0.03, -68.6}, {"PL", 49.0, 14.1, 54.9, 24.2}, {"IT", 36.6, 6.6, 47.1, 18.5},
            {"ES", 36.0, -9.4, 43.8, 3.3}, {"IS", 63.3, -24.6, 66.6, -13.5}, {"CA", 49.4, -141.0, 70.0, -52.0},
            {"IE", 51.4, -10.7, 55.4, -5.9}, {"KR", 33.0, 124.5, 38.7, 131.0}, {"PH", 4.5, 116.9, 21.2, 126.7}, {"JP", 24.0, 122.9, 45.6, 146.0},
            {"GR", 34.8, 19.3, 41.8, 28.3}, {"GB", 49.9, -8.2, 60.9, 1.8}, {"DE", 47.2, 5.8, 55.1, 15.1}, {"NO", 57.9, 4.5, 71.2, 31.1},
            {"EG", 22.0, 24.6, 31.7, 36.9}, {"ID", -11.0, 95.0, 6.1, 141.0}, {"MX", 14.5, -118.4, 32.7, -86.7}, {"CN", 18.1, 73.5, 53.6, 134.8},
            {"US", 24.5, -125.0, 49.4, -66.9}, {"TH", 5.6, 97.3, 20.5, 105.6}, {"FR", 42.3, -4.8, 51.1, 8.2}, {"AU", -43.7, 113.0, -10.7, 153.7},
            {"BR", -33.8, -74.0, 5.3, -34.8}, {"RU", 41.2, 27.3, 77.7, 180.0}};

    static String region(double la, double lo) {
        for (Object[] r : REGIONS)
            if (la >= (Double) r[1] && la <= (Double) r[3] && lo >= (Double) r[2] && lo <= (Double) r[4]) return (String) r[0];
        return "";
    }

    /** The monsters of an area here: the common ones everywhere, and the legends only in their own land. */
    static java.util.List<String> pool(String area, String region) throws JSONException {
        JSONObject mons = catalog().getJSONObject("monsters");
        java.util.List<String> out = new java.util.ArrayList<String>();
        for (Iterator<String> it = mons.keys(); it.hasNext(); ) {
            String id = it.next();
            JSONObject m = mons.getJSONObject(id);
            if (!m.getString("area").equals(area) || m.has("special") || m.optBoolean("fresh") || m.optBoolean("wip")) continue;
            String rg = m.optString("region");
            if (rg.isEmpty() || rg.equals(region)) out.add(id);
        }
        java.util.Collections.sort(out);
        return out;
    }

    // ---------- v0.54: cozy by day, dark at night ----------
    /** fam: 0 every kind (Twilight items), 1 day (the cozy family), 2 night (the darker monsters, plus the few cozy night owls). */
    static final int FAM_ALL = 0, FAM_DAY = 1, FAM_NIGHT = 2;
    /** The five times of day, the same as the client's todPeriod() in music.js: dawn 5-7, morning 7-11, noon 11-15, golden 15-19, night 19-5. */
    static String todOf(Calendar k) { int h = k.get(Calendar.HOUR_OF_DAY); return h < 5 || h >= 19 ? "night" : h < 7 ? "dawn" : h < 11 ? "morning" : h < 15 ? "noon" : "golden"; }
    static String todAt(long t) { Calendar k = Calendar.getInstance(); k.setTimeInMillis(t); return todOf(k); }
    static boolean nightAt(long t) { return todAt(t).equals("night"); }
    /** An optional catalog field "tod": ["dawn", "golden"] keeps a monster to those times of day. */
    static boolean todFits(JSONObject m, String period) { JSONArray a = m == null ? null : m.optJSONArray("tod"); if (a == null) return true; for (int i = 0; i < a.length(); i++) if (period.equals(a.optString(i))) return true; return false; }
    /** A window list [[m1, d1, m2, d2], ...] holds this date (windows may wrap past New Year). */
    static boolean inWin(JSONArray w, long t) {
        if (w == null) return false;
        Calendar k = Calendar.getInstance(); k.setTimeInMillis(t);
        int md = (k.get(Calendar.MONTH) + 1) * 100 + k.get(Calendar.DAY_OF_MONTH);
        for (int i = 0; i < w.length(); i++) {
            JSONArray x = w.optJSONArray(i); if (x == null || x.length() < 4) continue;
            int a = x.optInt(0) * 100 + x.optInt(1), b = x.optInt(2) * 100 + x.optInt(3);
            if (a <= b ? md >= a && md <= b : md >= a || md <= b) return true;
        }
        return false;
    }
    /** Can this monster be met at all right now: art in place, its holiday season, winter for the frost folk (by hemisphere). */
    static boolean seasonOk(JSONObject m, long t, double lat) {
        if (m.optBoolean("wip")) return false;
        if (m.has("only") && !inWin(m.optJSONArray("only"), t)) return false;
        if (m.optBoolean("winter")) {
            Calendar k = Calendar.getInstance(); k.setTimeInMillis(t); int mo = k.get(Calendar.MONTH) + 1;
            if (Math.abs(lat) < 23.5) return false; // the tropics have no winter for him to bring
            boolean north = lat >= 0;
            if (north ? !(mo >= 11 || mo <= 2) : !(mo >= 5 && mo <= 8)) return false;
        }
        return true;
    }
    static boolean famFits(JSONObject m, int fam) {
        if (fam == FAM_DAY) return m.optBoolean("cozy");
        if (fam == FAM_NIGHT) return !m.optBoolean("cozy") || m.optBoolean("nightok");
        return true;
    }
    /** The monsters of an area for this hour: cozy creatures come from everywhere (more often near their own land, see cozyLocal),
     *  the old legends only in their land. A creature in its holiday or festival window counts three times. If the day has too
     *  few cozy creatures for a place, the older ones fill in. */
    static java.util.List<String> poolFam(String area, String region, int fam, long t, double lat) throws JSONException {
        JSONObject mons = catalog().getJSONObject("monsters");
        java.util.List<String> out = new java.util.ArrayList<String>();
        java.util.List<String> ids = new java.util.ArrayList<String>();
        for (Iterator<String> it = mons.keys(); it.hasNext(); ) ids.add(it.next());
        java.util.Collections.sort(ids);
        for (String id : ids) {
            JSONObject m = mons.getJSONObject(id);
            if (!m.getString("area").equals(area) || m.has("special") || !seasonOk(m, t, lat) || !famFits(m, fam) || (fam != FAM_ALL && !todFits(m, todAt(t)))) continue;
            String rg = m.optString("region");
            if (!rg.isEmpty() && !rg.equals(region)) continue;
            out.add(id);
            if (inWin(m.optJSONArray("boost"), t) || m.has("only")) { out.add(id); out.add(id); }
        }
        // few cozy kinds here (deserts, rivers): neighbours of the same family come too, so a day there is not the same two creatures
        String near = area.equals("dry") ? "wild" : area.equals("water") ? "sea" : area.equals("sea") ? "water" : null;
        if (fam == FAM_DAY && near != null && new java.util.HashSet<String>(out).size() < 5) out.addAll(poolFamArea(near, region, fam, t, lat));
        if (fam == FAM_DAY && new java.util.HashSet<String>(out).size() < 2) { for (String id : pool(area, region)) if (!out.contains(id)) out.add(id); }
        if (out.isEmpty()) out.addAll(pool(area, region));
        return out;
    }
    static java.util.List<String> poolFamArea(String area, String region, int fam, long t, double lat) throws JSONException {
        JSONObject mons = catalog().getJSONObject("monsters"); java.util.List<String> out = new java.util.ArrayList<String>();
        java.util.List<String> ids = new java.util.ArrayList<String>(); for (Iterator<String> it = mons.keys(); it.hasNext(); ) ids.add(it.next());
        java.util.Collections.sort(ids);
        for (String id : ids) { JSONObject m = mons.getJSONObject(id); String rg = m.optString("region");
            if (m.getString("area").equals(area) && !m.has("special") && seasonOk(m, t, lat) && famFits(m, fam) && (rg.isEmpty() || rg.equals(region))) out.add(id); }
        return out;
    }
    /** Cozy creatures that come from this land, for a better chance to meet them at home (land areas only). */
    static java.util.List<String> cozyLocal(String region, int fam, long t, double lat) throws JSONException {
        java.util.List<String> out = new java.util.ArrayList<String>();
        if (region.isEmpty() || fam == FAM_NIGHT) return out;
        JSONObject mons = catalog().getJSONObject("monsters");
        java.util.List<String> ids = new java.util.ArrayList<String>();
        for (Iterator<String> it = mons.keys(); it.hasNext(); ) ids.add(it.next());
        java.util.Collections.sort(ids);
        for (String id : ids) {
            JSONObject m = mons.getJSONObject(id);
            if (!region.equals(m.optString("origin")) || !m.optBoolean("fresh") || !seasonOk(m, t, lat)) continue;
            String ar = m.getString("area");
            if (ar.equals("town") || ar.equals("wild") || ar.equals("spirit")) out.add(id);
        }
        return out;
    }
    /** The family the map shows for you now: everything while a Twilight Bell rings, else by the hour. */
    static int famNow(Context c) { return bellOn(c) ? FAM_ALL : nightAt(System.currentTimeMillis()) ? FAM_NIGHT : FAM_DAY; }
    static boolean bellOn(Context c) { return p(c).getLong("bellUntil", 0) > System.currentTimeMillis(); }
    /** v0.54: the boss of a lair: by night the week's dark boss; by day a cozy one (a holiday figure in its season first, then one from
     *  this land, else one picked by the lair's square and day). Bosses whose art has not arrived yet stay away. */
    static String lairBoss(double la, double lo, long t) throws JSONException {
        if (nightAt(t)) return boss();
        JSONObject mons = catalog().getJSONObject("monsters");
        java.util.List<String> all = new java.util.ArrayList<String>(), holi = new java.util.ArrayList<String>(), local = new java.util.ArrayList<String>();
        String rg = region(la, lo);
        java.util.List<String> ids = new java.util.ArrayList<String>();
        for (Iterator<String> it = mons.keys(); it.hasNext(); ) ids.add(it.next());
        java.util.Collections.sort(ids);
        for (String id : ids) {
            JSONObject m = mons.getJSONObject(id);
            if (!m.getString("area").equals("boss") || !m.optBoolean("cozy") || !seasonOk(m, t, la)) continue;
            all.add(id);
            if (m.has("only") || inWin(m.optJSONArray("boost"), t)) holi.add(id);
            if (!rg.isEmpty() && rg.equals(m.optString("origin"))) local.add(id);
        }
        if (all.isEmpty()) return boss();
        long day = week().hashCode(); // v0.59: the same cozy boss at a lair all week (it was a new one each day)
        int hsh = (int) ((Math.round(la * 300) * 73856093L ^ Math.round(lo * 300) * 19349663L ^ day * 83492791L) & 0x7fffffff);
        if (!holi.isEmpty() && hsh % 100 < 50) return holi.get((hsh / 100) % holi.size());
        if (!local.isEmpty() && hsh % 100 < 80) return local.get((hsh / 100) % local.size());
        return all.get((hsh / 7) % all.size());
    }

    /** One monster of a pool: a rare one (such as the Gleam Slime) only now and then. */
    static String pick(java.util.List<String> pool, Random r) throws JSONException {
        JSONObject mons = catalog().getJSONObject("monsters");
        java.util.List<String> common = new java.util.ArrayList<String>(), rare = new java.util.ArrayList<String>();
        for (String id : pool) (mons.getJSONObject(id).optBoolean("rare") ? rare : common).add(id);
        if (!rare.isEmpty() && (common.isEmpty() || r.nextInt(1000) < 15)) return rare.get(r.nextInt(rare.size())); // 1.5%
        return common.get(r.nextInt(common.size()));
    }

    /** Legends of this land, any area, for a better chance to meet them. */
    static java.util.List<String> legends(String region) throws JSONException {
        JSONObject mons = catalog().getJSONObject("monsters");
        java.util.List<String> out = new java.util.ArrayList<String>();
        if (region.isEmpty()) return out;
        for (Iterator<String> it = mons.keys(); it.hasNext(); ) { String id = it.next(); if (region.equals(mons.getJSONObject(id).optString("region"))) out.add(id); }
        java.util.Collections.sort(out);
        return out;
    }

    // ---------- the world on the map: monsters that wander, the boss lair, the merchant ----------
    static final double CELL = .0025; // about 275 m
    static final long SLOT = 20 * 60_000L;

    /** Metres beyond `reach` that you (or your travelling spirit) are from a point; 0 when close enough. */
    static int far(Context c, double la, double lo, double reach) {
        double hla, hlo;
        JSONObject sp = spiritNow(c), ro = sp == null ? roamNow(c) : null;
        if (sp != null) { hla = sp.optDouble("lat"); hlo = sp.optDouble("lon"); }
        else if (ro != null) { hla = ro.optDouble("lat"); hlo = ro.optDouble("lon"); reach += 10; }
        else {
            Location here = TripService.lastKnown(c);
            if (here == null) return 9999;
            hla = here.getLatitude(); hlo = here.getLongitude(); reach += Math.min(here.getAccuracy(), 40);
        }
        float[] d = new float[1];
        Location.distanceBetween(hla, hlo, la, lo, d);
        return d[0] <= reach ? 0 : Math.round(d[0]);
    }

    private static JSONObject beaten(Context c) {
        try {
            JSONObject b = new JSONObject(p(c).getString("beaten", "{}"));
            long old = System.currentTimeMillis() - 2 * SLOT;
            for (Iterator<String> i = b.keys(); i.hasNext(); ) if (b.optLong(i.next()) < old) i.remove();
            return b;
        } catch (JSONException e) {
            return new JSONObject();
        }
    }

    /** The monsters of one square for one 20-minute slot: the same for everyone, so friends nearby see the same ones. */
    // ---------- v0.53: Terra Incognita, the Monster Realm (Antarctica, south of 60 S) ----------
    static final double REALM_LAT = -60;
    static boolean realm(double lat) { return lat <= REALM_LAT; }
    /** A realm monster's level: Lv 60 and up by tier, never scaled down to yours. Same sums on the client (overworld). */
    static int realmLevel(String id, double lr, int v, boolean shiny) {
        int t = tierOf(id); return 60 + (t - 1) * 8 + (int) Math.round(lr * 14) + (v == 2 ? 10 : v == 1 ? 5 : 0) + (shiny ? 3 : 0);
    }
    /** Every land kind of monster, from every region: here all legends were born. */
    static java.util.List<String> realmPool() throws JSONException {
        JSONObject mons = catalog().getJSONObject("monsters"); java.util.List<String> out = new java.util.ArrayList<String>();
        for (Iterator<String> it = mons.keys(); it.hasNext(); ) { String id = it.next(); JSONObject m = mons.getJSONObject(id);
            if (m.has("special") || m.getString("area").equals("water") || m.getString("area").equals("sea") || !seasonOk(m, System.currentTimeMillis(), -70)) continue; out.add(id); }
        java.util.Collections.sort(out); return out;
    }
    static JSONArray realmCell(long cx, long cy, long slot) throws JSONException {
        JSONObject mons = catalog().getJSONObject("monsters");
        Random r = new Random(cx * 73856093L ^ cy * 19349663L ^ slot * 83492791L ^ 0x5EA1L);
        java.util.List<String> all = realmPool(), strong = new java.util.ArrayList<String>();
        for (String id : all) if (tierOf(id) >= 3) strong.add(id);
        JSONArray out = new JSONArray(); int n = 3 + r.nextInt(3);
        for (int i = 0; i < n; i++) {
            String id = !strong.isEmpty() && r.nextInt(100) < 70 ? strong.get(r.nextInt(strong.size())) : all.get(r.nextInt(all.size()));
            double la = (cy + r.nextDouble()) * CELL, lo = (cx + r.nextDouble()) * CELL;
            int vr = r.nextInt(1000), v = vr < 10 ? 2 : vr < 60 ? 1 : 0; // rare and ultra rare kinds are more common here
            JSONObject sp = new JSONObject().put("sid", slot + ":" + cx + ":" + cy + ":" + i).put("id", id).put("lat", la).put("lon", lo).put("v", v)
                    .put("name", mons.getJSONObject(id).getString("name")).put("e", mons.getJSONObject(id).getString("e")).put("realm", true);
            if (r.nextInt(SHINY) == 0) sp.put("s", true);
            sp.put("tier", tierOf(id)).put("lr", spawnLr(sp.getString("sid")));
            out.put(sp);
        }
        return out;
    }
    static JSONArray cell(long cx, long cy, long slot) throws JSONException { return cellFam(cx, cy, slot, -1); }
    /** v0.54: fam -1 = by the hour (cozy by day, dark at night); FAM_ALL = every kind (a Twilight Bell: spawn index TWI and up). */
    static final int TWI = 100;
    static boolean isTwi(String sid) { String[] p = sid.split(":"); try { return p.length == 4 && Integer.parseInt(p[3]) >= TWI; } catch (NumberFormatException e) { return false; } }
    static JSONArray cellFam(long cx, long cy, long slot, int famIn) throws JSONException {
        if (realm((cy + .5) * CELL)) return realmCell(cx, cy, slot);
        JSONObject mons = catalog().getJSONObject("monsters");
        Random r = new Random(cx * 73856093L ^ cy * 19349663L ^ slot * 83492791L);
        Calendar k = Calendar.getInstance();
        k.setTimeInMillis(slot * SLOT);
        String period = todOf(k);
        boolean night = period.equals("night");
        int fam = famIn >= 0 ? famIn : night ? FAM_NIGHT : FAM_DAY;
        long t0 = slot * SLOT; double lat0 = (cy + .5) * CELL;
        int base = fam == FAM_ALL && famIn >= 0 ? TWI : 0; // a Twilight Bell's spawns: index 100 and up, so sids keep the slot:cx:cy:i form
        if (fam == FAM_ALL) r = new Random(cx * 73856093L ^ cy * 19349663L ^ slot * 83492791L ^ 0x7B11L);
        JSONArray out = new JSONArray();
        String rg = region((cy + .5) * CELL, (cx + .5) * CELL);
        java.util.List<String> legs = fam == FAM_DAY ? cozyLocal(rg, fam, t0, lat0) : legends(rg);
        if (fam == FAM_ALL) legs.addAll(cozyLocal(rg, FAM_ALL, t0, lat0));
        // by day a land's own creatures come often, but one lone local creature should not fill the map: 12% for each kind, up to 35%
        int legPct = fam == FAM_DAY ? Math.min(35, 12 * new java.util.HashSet<String>(legs).size()) : 30;
        int n = 2 + r.nextInt(3);
        for (int i = 0; i < n; i++) {
            int roll = r.nextInt(100);
            String area = roll < (night ? 35 : 10) ? "spirit" : roll < 55 ? "wild" : roll < 93 ? "town" : "sea";
            java.util.List<String> pool = poolFam(area, rg, fam, t0, lat0);
            String id = !legs.isEmpty() && r.nextInt(100) < legPct ? legs.get(r.nextInt(legs.size())) : pick(pool, r);
            if (fam == FAM_NIGHT) for (int t = 0; t < 6 && !timeFits(mons, id, night, period); t++) id = pick(pool, r); // night monsters at night, day ones by day
            int spr = r.nextInt(10000);
            if (spr < SPECIAL) id = spr < SPECIAL / 2 ? "cait" : spr < SPECIAL * 3 / 4 ? "goldmimic" : "sagewisp"; // special: rare, and worth far more
            double la = (cy + r.nextDouble()) * CELL, lo = (cx + r.nextDouble()) * CELL;
            int vr = r.nextInt(1000), v = vr < 3 ? 2 : vr < 23 ? 1 : 0; // ultra rare 0.3%, rare 2%: precious finds
            boolean shiny = r.nextInt(SHINY) == 0; // shiny: other colours and sparkles, on top of any rarity
            JSONObject sp = new JSONObject().put("sid", slot + ":" + cx + ":" + cy + ":" + (base + i)).put("id", id).put("lat", la).put("lon", lo).put("v", v)
                    .put("name", mons.getJSONObject(id).getString("name")).put("e", mons.getJSONObject(id).getString("e"));
            if (shiny) sp.put("s", true);
            sp.put("tier", tierOf(id)).put("lr", spawnLr(sp.getString("sid")));
            out.put(sp);
        }
        // v0.31: two water monsters a square; the map only shows the ones that really are on water, met by boat
        java.util.List<String> wpool = poolFam("water", rg, fam, t0, lat0);
        if (!wpool.isEmpty()) for (int i = 0; i < 2; i++) {
            String id = pick(wpool, r);
            if (fam == FAM_NIGHT) for (int t = 0; t < 6 && !timeFits(mons, id, night); t++) id = pick(wpool, r);
            double la = (cy + r.nextDouble()) * CELL, lo = (cx + r.nextDouble()) * CELL;
            int vr = r.nextInt(1000), v = vr < 3 ? 2 : vr < 23 ? 1 : 0;
            JSONObject sp = new JSONObject().put("sid", slot + ":" + cx + ":" + cy + ":" + (base + n + i)).put("id", id).put("lat", la).put("lon", lo).put("v", v)
                    .put("name", mons.getJSONObject(id).getString("name")).put("e", "").put("w", true);
            if (r.nextInt(SHINY) == 0) sp.put("s", true);
            sp.put("tier", tierOf(id)).put("lr", spawnLr(sp.getString("sid")));
            out.put(sp);
        }
        // v0.32: two desert or volcano monsters a square; the map only shows the ones standing on sand, rock or a volcano's slopes
        java.util.List<String> dpool = poolFam("dry", rg, fam, t0, lat0);
        if (!dpool.isEmpty()) for (int i = 0; i < 2; i++) {
            String id = pick(dpool, r);
            if (fam == FAM_NIGHT) for (int t = 0; t < 6 && !timeFits(mons, id, night); t++) id = pick(dpool, r);
            double la = (cy + r.nextDouble()) * CELL, lo = (cx + r.nextDouble()) * CELL;
            int vr = r.nextInt(1000), v = vr < 3 ? 2 : vr < 23 ? 1 : 0;
            JSONObject sp = new JSONObject().put("sid", slot + ":" + cx + ":" + cy + ":" + (base + n + 2 + i)).put("id", id).put("lat", la).put("lon", lo).put("v", v)
                    .put("name", mons.getJSONObject(id).getString("name")).put("e", "").put("d", true);
            if (r.nextInt(SHINY) == 0) sp.put("s", true);
            sp.put("tier", tierOf(id)).put("lr", spawnLr(sp.getString("sid")));
            out.put(sp);
        }
        return out;
    }

    private static JSONObject findSpawn(Context c, String sid) throws JSONException {
        if (sid.startsWith("L")) {
            JSONArray lured = new JSONArray(p(c).getString("lured", "[]"));
            for (int i = 0; i < lured.length(); i++) if (lured.getJSONObject(i).getString("sid").equals(sid) && lured.getJSONObject(i).getLong("until") > System.currentTimeMillis()) return lured.getJSONObject(i);
            return null;
        }
        String[] p = sid.split(":");
        if (p.length != 4) return null;
        long slot = Long.parseLong(p[0]), now = System.currentTimeMillis() / SLOT;
        if (slot != now && slot != now - 1) return null; // a few minutes of grace when the slot changes
        JSONArray l = isTwi(sid) ? cellFam(Long.parseLong(p[1]), Long.parseLong(p[2]), slot, FAM_ALL) : cell(Long.parseLong(p[1]), Long.parseLong(p[2]), slot);
        for (int i = 0; i < l.length(); i++) if (l.getJSONObject(i).getString("sid").equals(sid)) return l.getJSONObject(i);
        return null;
    }

    /** Everything on the map around a point: monsters, the day's boss lair and merchant, and lured monsters. */
    /** v0.51: the nearest of a list of {lat, lon} spots (a copy), or {} for none. */
    static JSONObject nearestOf(JSONArray l, double la, double lo) throws JSONException {
        JSONObject best = new JSONObject(); double bd = 1e18;
        for (int i = 0; i < l.length(); i++) { JSONObject x = l.getJSONObject(i); double d = Scatter.metres(la, lo, x.getDouble("lat"), x.getDouble("lon")); if (d < bd) { bd = d; best = new JSONObject(x.toString()); } }
        return best;
    }
    private static JSONObject world(Context c, JSONObject h, JSONObject a) throws JSONException {
        double la = a.optDouble("lat"), lo = a.optDouble("lon");
        if (Double.isNaN(la) || Double.isNaN(lo)) return err("Where are you?");
        SharedPreferences s = p(c);
        long slot = System.currentTimeMillis() / SLOT, cx = (long) Math.floor(lo / CELL), cy = (long) Math.floor(la / CELL);
        JSONObject b = beaten(c);
        JSONArray spawns = new JSONArray();
        boolean bell = bellOn(c); // v0.54: a Twilight Bell: creatures of day and night both roam
        for (long x = cx - 2; x <= cx + 2; x++) for (long y = cy - 2; y <= cy + 2; y++) { // v0.14: about 1.4 km across
            JSONArray l = bell ? cellFam(x, y, slot, FAM_ALL) : cell(x, y, slot);
            // v0.34: every cell shows the same monsters wherever you stand (about 7 in 10 of them, so the map is not crowded);
            // before, the outer ring showed only one, and monsters popped in and out as you crossed cell edges
            for (int i = 0; i < l.length(); i++) { String sd = l.getJSONObject(i).getString("sid"); if (!b.has(sd) && (sd.hashCode() & 0x7fffffff) % 10 < 7) spawns.put(l.getJSONObject(i)); }
        }
        if (!a.optBoolean("lure")) {
            JSONArray lured = new JSONArray(s.getString("lured", "[]"));
            for (int i = 0; i < lured.length(); i++) {
                JSONObject one = lured.getJSONObject(i);
                if (one.getLong("until") > System.currentTimeMillis() && !b.has(one.getString("sid"))) spawns.put(one);
            }
        } else { // a lure: three monsters come right to you for 10 minutes (v0.54: a Twilight Lure calls any kind, day or night)
            JSONObject items = h.getJSONObject("items");
            boolean twi = a.optBoolean("twi");
            String lid = twi ? "i_twilure" : "i_lure";
            if (items.optInt(lid) <= 0) return err(twi ? "You have no Twilight Lure. Apothecaries and the merchant sell them" : "You have no Monster Lure. Apothecaries and the merchant sell them");
            items.put(lid, items.optInt(lid) - 1);
            save(c, h);
            Random r = new SecureRandom();
            JSONObject mons = catalog().getJSONObject("monsters");
            String area = a.optString("area").matches("wild|town|spirit|sea|water|dry") ? a.optString("area") : AREAS[r.nextInt(4)];
            java.util.List<String> pool = poolFam(area, region(la, lo), twi ? FAM_ALL : famNow(c), System.currentTimeMillis(), la);
            JSONArray lured = new JSONArray();
            for (int i = 0; i < 3; i++) {
                String id = pick(pool, r);
                double ang = r.nextDouble() * Math.PI * 2, dist = 25 + r.nextInt(40);
                lured.put(new JSONObject().put("sid", "L" + System.currentTimeMillis() + i).put("id", id).put("until", System.currentTimeMillis() + 10 * 60_000L)
                        .put("lat", la + Math.sin(ang) * dist / 110540).put("lon", lo + Math.cos(ang) * dist / (111320 * Math.cos(Math.toRadians(la))))
                        .put("name", mons.getJSONObject(id).getString("name")).put("e", mons.getJSONObject(id).getString("e")).put("lured", true));
            }
            s.edit().putString("lured", lured.toString()).commit();
            for (int i = 0; i < lured.length(); i++) spawns.put(lured.getJSONObject(i));
        }
        // v0.51: the boss lair and the merchant stand on the world grid (Scatter), the same squares for everyone.
        // v0.59 (owner): a boss lair keeps its exact spot (and its boss) for the whole week, then moves; merchants still move each day.
        // The map shows the nearest of each; it is saved so the lair fight can check you walked there.
        String today = day(), wk = week();
        JSONArray lairs = new JSONArray(), merchants = new JSONArray();
        for (Scatter.Spot p : Scatter.near("lair", wk, la, lo, 3000, 1, 3000)) lairs.put(new JSONObject().put("week", wk).put("lat", p.lat).put("lon", p.lon));
        for (Scatter.Spot p : Scatter.near("merchant", today, la, lo, 2000, 0.6, 2500)) merchants.put(new JSONObject().put("day", today).put("lat", p.lat).put("lon", p.lon));
        JSONObject lair = nearestOf(lairs, la, lo), merchant = nearestOf(merchants, la, lo);
        s.edit().putString("lairs", lairs.toString()).putString("lair", lair.toString()).putString("merchant", merchant.toString()).commit();
        String be = catalog().getJSONObject("monsters").getJSONObject(boss()).getString("e");
        long tNow = System.currentTimeMillis(); // v0.54: a cozy boss by day, the week's dark boss by night
        if (lair.has("lat")) lair.put("boss", lairBoss(lair.getDouble("lat"), lair.getDouble("lon"), tNow)).put("e", be);
        for (int i = 0; i < lairs.length(); i++) { JSONObject lr = lairs.getJSONObject(i); lr.put("boss", lairBoss(lr.getDouble("lat"), lr.getDouble("lon"), tNow)).put("e", be); }
        String md0 = String.valueOf(h.opt("mapDuel")); JSONArray duelists = SupCards.mapDuelists(h, la, lo); // v0.51: wandering duelists on the world grid
        if (!md0.equals(String.valueOf(h.opt("mapDuel")))) save(c, h);
        return state(c).put("world", new JSONObject().put("spawns", spawns).put("lair", lair).put("merchant", merchant).put("slot", slot).put("duelists", duelists)
            .put("bosses", SupCards.mapBosses(la, lo)).put("lairs", lairs).put("merchants", merchants).put("folk", folk(c, h, la, lo)).put("chests", chestsNear(c, h, la, lo, 4000)).put("realm", realm(la)));
    }

    // ---------- spirit journey: hunt in other parts of the world ----------
    static final int JOURNEYS = 2, SPIRIT_HUNTS = 12, SPIRIT_MIN = 120; // v0.14: 2 hours, walking freely

    /** The spirit while it is away, or null. */
    static JSONObject spiritNow(Context c) {
        try {
            JSONObject sp = new JSONObject(p(c).getString("spirit", "{}"));
            return sp.optLong("until") > System.currentTimeMillis() ? sp : null;
        } catch (JSONException e) {
            return null;
        }
    }

    /** go: send it anywhere (2 journeys a day, 30 minutes each). walk: move it up to 400 m. back: come home. */
    private static JSONObject spirit(Context c, JSONObject a) throws JSONException {
        SharedPreferences s = p(c);
        String how = a.optString("how");
        JSONObject sp = spiritNow(c);
        double la = a.optDouble("lat", Double.NaN), lo = a.optDouble("lon", Double.NaN);
        if (how.equals("back")) { s.edit().remove("spirit").commit(); return state(c); }
        if (Double.isNaN(la) || Double.isNaN(lo) || Math.abs(la) > 85 || Math.abs(lo) > 180) return err("Pick a place");
        if (how.equals("go")) {
            if (TripService.live != null) return err("Finish your trip first. Your body needs to wake up at its stop!");
            JSONObject h = me(c), items = h.getJSONObject("items");
            if (items.optInt("i_spirit") <= 0) return err("You need a Spirit Elixir. You get 2 free every day, and apothecaries sell them");
            items.put("i_spirit", items.optInt("i_spirit") - 1); save(c, h);
            sp = new JSONObject().put("lat", la).put("lon", lo).put("until", System.currentTimeMillis() + SPIRIT_MIN * 60_000L).put("hunts", SPIRIT_HUNTS);
        } else if (how.equals("walk")) {
            if (sp == null) return err("Your spirit is home");
            sp.put("lat", la).put("lon", lo); // the spirit walks freely with the pad until its time runs out
        } else return err("?");
        s.edit().putString("spirit", sp.toString()).commit();
        return state(c);
    }

    // ---------- the guild board: the same for everyone this week ----------
    static JSONArray board() throws JSONException {
        Random r = new Random(week().hashCode() * 31L + 7);
        JSONObject mons = catalog().getJSONObject("monsters");
        java.util.List<String> ids = new java.util.ArrayList<String>();
        for (Iterator<String> i = mons.keys(); i.hasNext(); ) { String id = i.next(); if (!mons.getJSONObject(id).getString("area").equals("boss") && mons.getJSONObject(id).optString("region").isEmpty() && !mons.getJSONObject(id).optBoolean("fresh")) ids.add(id); }
        java.util.Collections.sort(ids);
        java.util.Collections.shuffle(ids, r);
        JSONArray b = new JSONArray();
        String[] rewards = {"coins", "coins", "i_potion", "i_ether", "i_phoenix"};
        for (int i = 0; i < 3; i++) {
            String id = ids.get(i), rw = rewards[r.nextInt(rewards.length)];
            int n = 3 + r.nextInt(6);
            b.put(new JSONObject().put("id", "g" + i).put("mon", id).put("n", n).put("title", "Slay " + n + " " + mons.getJSONObject(id).getString("name") + (n > 1 ? "s" : ""))
                    .put("reward", rw).put("amount", rw.equals("coins") ? 15 + n * 4 : 1 + n / 4));
        }
        b.put(new JSONObject().put("id", "g3").put("mon", "all").put("n", 25).put("title", "Slay 25 monsters of any kind").put("reward", "coins").put("amount", 60));
        String bossId = boss();
        b.put(new JSONObject().put("id", "boss").put("mon", bossId).put("n", 1).put("title", "Defeat the " + mons.getJSONObject(bossId).getString("name"))
                .put("reward", "coins").put("amount", 100).put("boss", true));
        return b;
    }

    private static JSONObject guild(Context c, JSONObject h, JSONObject a) throws JSONException {
        String id = a.optString("claim");
        JSONArray b = board();
        JSONObject kills = h.optJSONObject("kills");
        String wk = week();
        if (kills == null || !wk.equals(kills.optString("week"))) kills = new JSONObject().put("week", wk);
        JSONObject claimed = h.optJSONObject("claimed");
        if (claimed == null || !wk.equals(claimed.optString("week"))) claimed = new JSONObject().put("week", wk);
        for (int i = 0; i < b.length(); i++) {
            JSONObject q = b.getJSONObject(i);
            if (!q.getString("id").equals(id) || claimed.optBoolean(id)) continue;
            if (kills.optInt(q.getString("mon")) < q.getInt("n")) return err("Not done yet");
            String rw = q.getString("reward");
            if (rw.equals("coins")) Wallet.add(c, (int) Math.round(q.getInt("amount") * (1 + ctHy2(h, "quest"))), "Guild quest: " + q.getString("title")); // v0.45: a hybrid's quest passive
            else h.getJSONObject("items").put(rw, h.getJSONObject("items").optInt(rw) + q.getInt("amount"));
            claimed.put(id, true);
            h.put("claimed", claimed);
            save(c, h);
        }
        return state(c);
    }

    // ---------- for the page, and for friends ----------
    static synchronized JSONObject state(Context c) throws JSONException {
        JSONObject h = me(c), out = new JSONObject().put("coins", Wallet.coins(c)).put("hero", h);
        if (!h.has("job")) return out.put("new", true);
        if (starterPack(h)) { save(c, h); Wallet.add(c, STARTER_COINS, "Starter pack"); out.put("coins", Wallet.coins(c)); } // v0.52: 1000 Lumens with it
        if (welcomeTrinkets(h)) save(c, h);
        if (Passives.ensure(h, catalog().getJSONObject("monsters"))) save(c, h); // v0.48: cards owned before hidden passives roll theirs once
        String seasonBefore = h.optJSONObject("season") == null ? "" : h.getJSONObject("season").toString(), titlesBefore = String.valueOf(h.opt("titles")), passBefore = String.valueOf(h.opt("passport"));
        season(h); checkTitles(c, h); milestones(c, h);
        if (!h.has("born")) h.put("born", System.currentTimeMillis());
        if (talentsUpdate(c, h)) save(c, h);
        journalCheck(c, h);
        out.put("fship", friendsOut(h)).put("talents", talentsOut(c, h));
        Location loc = TripService.lastKnown(c);
        if (loc != null) { // the passport: a stamp for every land you are in, in person
            String rg = region(loc.getLatitude(), loc.getLongitude()), land = rg.isEmpty() ? continent(loc.getLatitude(), loc.getLongitude()) : rg;
            JSONObject pp = h.optJSONObject("passport");
            if (pp == null) h.put("passport", pp = new JSONObject());
            if (!pp.has(land)) { pp.put(land, System.currentTimeMillis()); if (pp.length() > 1) { Wallet.add(c, 100, "Passport stamp: " + land); seasonXp(h, 100); } }
        }
        if (!seasonBefore.equals(String.valueOf(h.opt("season"))) || !titlesBefore.equals(String.valueOf(h.opt("titles"))) || !passBefore.equals(String.valueOf(h.opt("passport")))) save(c, h);
        int xp = h.optInt("xp"), lv = level(xp);
        { JSONArray ds = new JSONArray(); for (String d : DESIGNS) { String[] p = d.split(":"); ds.put(new JSONObject().put("id", p[0]).put("price", Integer.parseInt(p[1]))); } out.put("designList", ds);
          out.put("designs", h.optJSONArray("designs") == null ? new JSONArray().put("classic") : h.getJSONArray("designs")).put("design", h.optString("design", "classic")); }
        out.put("xmasGift", xmasOpen(h)); // v0.58
        out.put("pots", potState(c, h)).put("rumors", rumors(h)).put("seasonTierXp", SEASON_TIER_XP).put("seasonTiers", SEASON_TIERS);
        JSONArray sr = new JSONArray(); for (int t = 1; t <= SEASON_TIERS; t++) sr.put(seasonReward(t)); out.put("seasonRewards", sr);
        out.put("level", lv).put("xpNext", need(lv)).put("xpFrom", lv == 1 ? 0 : need(lv - 1)).put("stats", stats(h))
                .put("ready", ready(c)).put("board", board()).put("week", week())
                .put("explores", EXPLORES - (day().equals(p(c).getString("exDay", "")) ? p(c).getInt("ex", 0) : 0))
                .put("summons", SUMMONS - (day().equals(p(c).getString("suDay", "")) ? p(c).getInt("su", 0) : 0));
        JSONObject sp = spiritNow(c);
        if (sp != null) out.put("spirit", sp);
        out.put("journeys", h.getJSONObject("items").optInt("i_spirit"));
        { long bu = p(c).getLong("bellUntil", 0); if (bu > System.currentTimeMillis()) out.put("bellUntil", bu); } // v0.54
        out.put("night", nightAt(System.currentTimeMillis())); // v0.54: which family roams now
        out.put("rankQuest", rankQuest(c, h)).put("ascension", ascension(c, h)).put("daily", !day().equals(h.optString("dailyDay")));
        JSONObject ro = roamNow(c);
        if (ro != null) out.put("roam", ro);
        try { // v0.45: real-life milestones add class tree points: every 100,000 steps, 10 alarm trips, 5 shrines and 5 dungeons cleared (up to +100)
            JSONObject hm = out.optJSONObject("hero");
            if (hm != null) out.put("ctMiles", (int) Math.min(100, measure(c, hm, "steps") / 100000 + measure(c, hm, "trips") / 10 + measure(c, hm, "shrines") / 5 + measure(c, hm, "dungeons") / 5));
        } catch (Exception e) {}
        // steps: whether the phone lets us count, and today's count (read again at most once a minute while you play)
        try {
            out.put("steps", Steps.has(c) ? Steps.allowed(c) ? "on" : "ask" : "none").put("stepsToday", Steps.today(c)).put("stepsAt", Steps.lastAt(c));
            long now = System.currentTimeMillis();
            if (now - lastStepSample > 60_000 && Steps.allowed(c)) { lastStepSample = now; Steps.sample(c); }
        } catch (RuntimeException e) { }
        try { Location lk = TripService.lastKnown(c); if (lk != null && lk.hasSpeed() && System.currentTimeMillis() - lk.getTime() < 60000) out.put("realSpd", lk.getSpeed()); } catch (Exception e) { }
        out.put("cur", cur(h));
        JSONObject rs = recruitsState(c, h);
        out.put("recruits", rs);
        JSONArray tmS = teamLive(h), teamOut = new JSONArray(), benchOut = new JSONArray(), partyS = h.optJSONArray("party");
        JSONObject bondS = h.optJSONObject("bond");
        if (partyS != null) for (int i = 0; i < partyS.length(); i++) {
            String id = partyS.getString(i);
            if (!rs.has(id)) continue;
            JSONObject rxS = h.optJSONObject("rxp"); int rlv = rxS != null && rxS.has(id) ? Math.min(lv, level(rxS.getInt(id))) : lv;
            JSONObject al = recruitStats(rs.getJSONObject(id), rlv, Math.max(bondS == null ? 0 : bondS.optInt(id), friendLv(h, id) * 5)); // v0.63: friendship Lv 10 = the old bond level 5 al.put("lv", rlv);
            if (rs.getJSONObject(id).has("soul")) { // a soul champion: the power of its weapon
                for (String k : new String[]{"hp", "sp", "atk", "mag", "def", "mdef"}) al.put(k, (int) Math.round(al.getInt(k) * 1.25));
                al.put("soul", true).put("welem", rs.getJSONObject(id).optString("welem"));
            }
            if (h.optJSONArray("allyAsc") != null && has(h.getJSONArray("allyAsc"), id)) {
                for (String k : new String[]{"hp", "sp", "atk", "mag", "def", "mdef"}) al.put(k, (int) Math.round(al.getInt(k) * 1.2));
                al.put("asc", true);
                { // v0.35: an ascended adventurer takes a class: its bonus, its skill, its art and its kit by level
                  JSONArray cs = catalog().getJSONObject("classes").optJSONArray(rs.getJSONObject(id).optString("job")); JSONObject acl = h.optJSONObject("allyCls");
                  String cid = acl != null && acl.has(id) ? acl.getString(id) : cs != null && cs.length() > 0 ? cs.getJSONObject(0).getString("id") : "";
                  if (ctLive(h) && recruitHy(id) != null) cid = pairOf(PURE_CLS, rs.getJSONObject(id).optString("job"), cid); // v0.45: the pure path; a leading branch turns it into a hybrid below
                  JSONObject cl = null; if (cs != null) for (int q = 0; q < cs.length(); q++) if (cs.getJSONObject(q).getString("id").equals(cid)) cl = cs.getJSONObject(q);
                  if (cl != null) {
                    JSONObject bo = cl.getJSONObject("bonus"); for (Iterator<String> it = bo.keys(); it.hasNext(); ) { String q = it.next(); if (al.has(q)) al.put(q, (int) Math.round(al.getInt(q) * (1 + bo.getDouble(q)))); }
                    StringBuilder sbk = new StringBuilder(al.optString("skills")); sbk.append(sbk.length() > 0 ? "," : "").append(cl.getString("skill"));
                    JSONObject kit = catalog().optJSONObject("kits") == null ? null : catalog().getJSONObject("kits").optJSONObject(cid);
                    if (kit != null) { sbk.append(",").append(kit.getString("art")); JSONArray ks = kit.getJSONArray("skills"); for (int q = 0; q < ks.length(); q++) if (al.optInt("lv", lv) >= ks.getJSONArray(q).getInt(0)) sbk.append(",").append(ks.getJSONArray(q).getString(1)); }
                    al.put("skills", sbk.toString()).put("cls", cid).put("clsName", cl.getString("name"));
                  }
                }
            }
            String[] rh = ctLive(h) ? recruitHy(id) : null;
            if (rh != null) { // v0.45: two short branch lines toward the recruit's hybrids; at Master rank (ascension) the leading one decides the hybrid
                int[] br = recruitBranch(h, id, rlv);
                double up = Math.min(.2, (br[0] + br[1]) * .01);
                for (String k : new String[]{"atk", "mag", "def", "mdef"}) if (al.has(k)) al.put(k, (int) Math.round(al.getInt(k) * (1 + up)));
                String lead = br[0] > br[1] ? "a" : br[1] > br[0] ? "b" : "";
                al.put("branch", new JSONObject().put("a", br[0]).put("b", br[1]).put("pts", br[2]).put("set", br[3] == 1).put("A", rh[2]).put("B", rh[4]).put("pa", rh[1]).put("pb", rh[3]).put("lead", lead));
                if (al.optBoolean("asc") && !lead.isEmpty()) {
                    String pair = lead.equals("a") ? rh[1] : rh[3], nm = lead.equals("a") ? rh[2] : rh[4], hk = "hy_" + pair.replace("|", "_").toLowerCase();
                    String sk0 = al.optString("skills"), old = al.optString("cls");
                    JSONObject kit = old.isEmpty() || catalog().optJSONObject("kits") == null ? null : catalog().getJSONObject("kits").optJSONObject(old); // the hybrid replaces the old class's kit
                    StringBuilder nb = new StringBuilder();
                    for (String q : sk0.split(",")) { if (q.isEmpty()) continue; boolean kitSk = false;
                        if (kit != null) { if (q.equals(kit.optString("art"))) kitSk = true; JSONArray ks = kit.optJSONArray("skills"); if (ks != null) for (int z = 0; z < ks.length(); z++) if (q.equals(ks.getJSONArray(z).optString(1))) kitSk = true; }
                        JSONArray csO = catalog().getJSONObject("classes").optJSONArray(rs.getJSONObject(id).optString("job"));
                        if (csO != null) for (int z = 0; z < csO.length(); z++) if (csO.getJSONObject(z).getString("id").equals(old) && q.equals(csO.getJSONObject(z).optString("skill"))) kitSk = true;
                        if (!kitSk) { if (nb.length() > 0) nb.append(","); nb.append(q); } }
                    nb.append(nb.length() > 0 ? "," : "").append(hk).append("_1,").append(hk).append("_2");
                    al.put("skills", nb.toString()).put("hy", pair).put("clsName", nm);
                }
            }
            { JSONObject tg = h.optJSONObject("taught"); JSONArray tl = tg == null ? null : tg.optJSONArray(id); // v0.33: skills taught from your books
              if (tl != null && tl.length() > 0) { StringBuilder sb2 = new StringBuilder(al.optString("skills")); for (int q = 0; q < tl.length(); q++) { if (sb2.length() > 0) sb2.append(","); sb2.append(tl.getString(q)); } al.put("skills", sb2.toString()); al.put("taught", tl); } }
            (has(tmS, id) ? teamOut : benchOut).put(al);
        }
        out.put("team", teamOut).put("bench", benchOut);
        out.put("xpHalved", xpHalved(c, h)).put("xpBrake", (int) Math.round(xpBrake(c, h) * 100));
        if (teamOut.length() > 0) out.put("ally", teamOut.get(0)); // older pages
        JSONObject pet = h.has("pet") ? cardOf(h, h.getString("pet")) : null;
        if (pet != null) out.put("pet", pet);
        JSONObject pet2 = h.optString("job").equals("tamer") && h.has("pet2") ? cardOf(h, h.getString("pet2")) : null;
        if (pet2 != null) out.put("pet2", pet2);
        JSONObject pet3 = tamerPack(h) && h.has("pet3") ? cardOf(h, h.getString("pet3")) : null;
        if (pet3 != null) out.put("pet3", pet3);
        if (tamerRules(h)) out.put("tform", tamerPack(h) ? "pack" : "mixed").put("teamCap", teamCap(h));
        String f = p(c).getString("fight", null);
        if (f != null) out.put("fight", new JSONObject(f)); // a battle left open: carry on
        return out;
    }

    /** Stats with level and gear, and the skills known now. */
    /** v0.45: class tree skills new to the game; their special parts (leap, crit, pets, life, extra, thorns) are run by skills45.js. */
    static final String CT_SKILLS = "{\"skills\":{\"ct_warcry\":{\"name\":\"War Cry\",\"kind\":\"buff\",\"stat\":\"atk\",\"pow\":1.1,\"sp\":10,\"to\":\"party\",\"d\":\"Grants all allies ATK +10% for 3 turns\",\"cls\":[\"warrior\"]},\"ct_leap\":{\"name\":\"Dragoon's Leap\",\"kind\":\"hit\",\"type\":\"spear\",\"pow\":3.0,\"sp\":18,\"to\":\"one\",\"leap\":true,\"d\":\"Leaps out of reach; lands next turn for heavy ATK damage\",\"cls\":[\"warrior\"]},\"ct_nova\":{\"name\":\"Arcane Nova\",\"kind\":\"magic\",\"type\":\"arcane\",\"pow\":1.3,\"sp\":24,\"to\":\"all\",\"d\":\"Deals non-elemental MAG damage to all foes\",\"cls\":[\"mage\"]},\"ct_shadowcut\":{\"name\":\"Shadow Cut\",\"kind\":\"hit\",\"type\":\"dagger\",\"pow\":1.6,\"sp\":14,\"to\":\"one\",\"crit\":true,\"d\":\"Strikes from hiding for a guaranteed critical\",\"cls\":[\"thief\"]},\"ct_gale\":{\"name\":\"Gale Arrow\",\"kind\":\"hit\",\"type\":\"bow,wind\",\"pow\":0.9,\"sp\":14,\"to\":\"one\",\"defpierce\":0.3,\"d\":\"Deals bow and Wind damage that pierces DEF\",\"cls\":[\"archer\"]},\"ct_hundred\":{\"name\":\"Hundred Arrows\",\"kind\":\"hit\",\"type\":\"bow\",\"pow\":1.5,\"sp\":26,\"to\":\"all\",\"d\":\"Deals heavy ATK damage to all foes\",\"cls\":[\"archer\"]},\"ct_alphacall\":{\"name\":\"Alpha Call\",\"kind\":\"buff\",\"stat\":\"atk\",\"pow\":1.0,\"sp\":20,\"to\":\"self\",\"pets\":true,\"d\":\"All your monsters strike at once\",\"cls\":[\"tamer\"]},\"ct_smoke\":{\"name\":\"Smoke Bomb\",\"kind\":\"status\",\"st\":\"blind\",\"ch\":0.75,\"sp\":12,\"to\":\"all\",\"d\":\"Inflicts Blind on all foes\",\"cls\":[\"apothecary\"]},\"ct_life\":{\"name\":\"Elixir of Life\",\"kind\":\"heal\",\"pow\":9,\"sp\":30,\"to\":\"ally\",\"life\":true,\"d\":\"Fully restores one ally, or revives a fallen ally at full HP\",\"cls\":[\"apothecary\"]},\"ct_reload\":{\"name\":\"Reload Rush\",\"kind\":\"buff\",\"stat\":\"spd\",\"pow\":1.0,\"sp\":16,\"to\":\"self\",\"extra\":true,\"d\":\"Grants an extra turn at once (not twice in a row)\",\"cls\":[\"gunner\"]},\"ct_anvil\":{\"name\":\"Anvil Guard\",\"kind\":\"buff\",\"stat\":\"def\",\"pow\":1.4,\"sp\":12,\"to\":\"self\",\"thorns\":0.1,\"d\":\"Grants self DEF up for 3 turns; reflects 10% of physical damage\",\"cls\":[\"smith\"]},\"ct_meteorhammer\":{\"name\":\"Meteor Hammer\",\"kind\":\"hit\",\"type\":\"hammer\",\"pow\":1.7,\"sp\":28,\"to\":\"all\",\"st\":\"stun\",\"ch\":0.2,\"d\":\"Deals crushing damage to all foes; may inflict Stun\",\"cls\":[\"smith\"]}}}";

    static JSONObject stats(JSONObject h) throws JSONException {
        JSONObject job = catalog().getJSONObject("jobs").getJSONObject(h.getString("job")), shop = catalog().getJSONObject("shop");
        int lv = level(h.optInt("xp"));
        double eff = lv <= 100 ? lv : 100 + (lv - 100) * .5; // past 100, smaller gains each level
        double k = 1 + .12 * (eff - 1);
        JSONObject w = shop.optJSONObject(h.optString("weapon")), ar = shop.optJSONObject(h.optString("armor"));
        JSONObject s = new JSONObject().put("lv", lv)
                .put("hp", (int) (job.getInt("hp") * (1 + .15 * (eff - 1)))).put("sp", (int) (job.getInt("sp") * (1 + .08 * (eff - 1))))
                .put("atk", (int) (job.getInt("atk") * k) + gearStat(h, "weapon", w, "atk")).put("mag", (int) (job.getInt("mag") * k) + gearStat(h, "weapon", w, "mag"))
                .put("def", (int) (job.getInt("def") * k) + gearStat(h, "armor", ar, "def")).put("mdef", (int) (job.getInt("mdef") * k) + gearStat(h, "armor", ar, "mdef"))
                .put("offhand", offhand(h)).put("spd", job.getInt("spd") + lv / 3).put("dex", dexOf(h.getString("job")) + lv / 2).put("wtype", w == null ? "fist" : w.getString("type")).put("welem", w == null ? "" : w.optString("elem"))
                .put("job", h.getString("job"));
        // v0.45: with the class tree in use, its summary gives the skills and stat bonuses instead of the job's skill list, the old tree and trained stats
        JSONObject cs2 = h.optJSONObject("cs2"), tsum = cs2 != null && cs2.optBoolean("live") ? cs2.optJSONObject("sum") : null;
        JSONArray skills = new JSONArray(), js = job.getJSONArray("skills");
        if (tsum != null) { JSONArray ts = tsum.optJSONArray("skills"); if (ts != null) for (int i = 0; i < ts.length(); i++) skills.put(ts.getString(i)); }
        else for (int i = 0; i < js.length(); i++) if (lv >= js.getJSONArray(i).getInt(0)) skills.put(js.getJSONArray(i).getString(1));
        JSONArray sp = h.optJSONArray("spells");
        if (sp != null) for (int i = 0; i < sp.length(); i++) skills.put(sp.getString(i));
        // v0.14: the skill tree and the ascended class add stats (as fractions) and skills
        java.util.Map<String, Double> plus = new java.util.HashMap<String, Double>();
        JSONArray tree = h.optJSONArray("tree"), passives = new JSONArray();
        if (tsum != null) { JSONObject fx = tsum.optJSONObject("fx"); if (fx != null) for (Iterator<String> it = fx.keys(); it.hasNext(); ) { String q = it.next(); plus.put(q, (plus.containsKey(q) ? plus.get(q) : 0) + fx.optDouble(q)); }
            s.put("tree", "class").put("subJob", tsum.optString("subJob")); }
        if (tree != null && tsum == null) for (int i = 0; i < tree.length(); i++) {
            JSONObject n = node(h.getString("job"), tree.optString(i));
            if (n == null) continue;
            if (n.has("skill")) skills.put(n.getString("skill"));
            if (n.has("passive")) passives.put(n.getString("passive"));
            JSONObject b = n.optJSONObject("bonus");
            if (b != null) for (Iterator<String> it = b.keys(); it.hasNext(); ) { String q = it.next(); plus.put(q, (plus.containsKey(q) ? plus.get(q) : 0) + b.getDouble(q)); }
        }
        JSONObject cl = cls(h);
        if (cl != null && tsum == null) {
            skills.put(cl.getString("skill"));
            if (cl.has("passive")) passives.put(cl.getString("passive"));
            JSONObject kit = catalog().optJSONObject("kits") == null ? null : catalog().getJSONObject("kits").optJSONObject(cl.getString("id"));
            if (kit != null) { // v0.35: a class art at once, two more skills as you level, a legend skill at Legendary rank
                int klv = level(h.optInt("xp"));
                skills.put(kit.getString("art"));
                JSONArray ks = kit.getJSONArray("skills"); for (int q = 0; q < ks.length(); q++) if (klv >= ks.getJSONArray(q).getInt(0)) skills.put(ks.getJSONArray(q).getString(1));
                if (h.optInt("rank") >= 3) skills.put(kit.getString("legend"));
            }
            JSONObject b = cl.getJSONObject("bonus");
            for (Iterator<String> it = b.keys(); it.hasNext(); ) { String q = it.next(); plus.put(q, (plus.containsKey(q) ? plus.get(q) : 0) + b.getDouble(q)); }
            s.put("cls", cl.getString("id")).put("clsName", cl.getString("name"));
        }
        int attrSpent = 0;
        { JSONObject at = h.optJSONObject("attr"); // trained stats: +2% per point
          if (at != null) for (String q : ATTR_STATS) { int n = at.optInt(q); attrSpent += n; if (n > 0 && tsum == null) plus.put(q, (plus.containsKey(q) ? plus.get(q) : 0) + n * ATTR_STEP); }
          s.put("attr", at == null ? new JSONObject() : at); }
        double sb = shrineBonus(h); // shrines visited: a little better at everything
        if (sb > 0) for (String q : new String[]{"hp", "atk", "mag", "def", "mdef"}) plus.put(q, (plus.containsKey(q) ? plus.get(q) : 0) + sb);
        JSONArray pa = potActive(h); // open potentials of equipped gear
        for (int i = 0; i < pa.length(); i++) { JSONObject e = pa.getJSONObject(i); if (e.getString("k").equals("stat")) { String q = e.getString("s"); plus.put(q, (plus.containsKey(q) ? plus.get(q) : 0) + e.getDouble("v")); } }
        s.put("pots", pa);
        { int rk = h.optInt("rank", h.optBoolean("god") ? 4 : h.optBoolean("legend") ? 3 : cl != null ? 2 : lv >= BASE_LEVEL ? 1 : 0); double rm = rk == 0 ? -.1 : rk == 3 ? .15 : rk >= 4 ? .3 : 0;
          if (rm != 0) for (String q : new String[]{"hp", "sp", "atk", "mag", "def", "mdef"}) plus.put(q, (plus.containsKey(q) ? plus.get(q) : 0) + rm);
          s.put("rank", rk).put("rankName", rankName(h, rk, cl));
          if (tsum != null && rk == 2 && !tsum.optString("title").isEmpty()) s.put("rankName", tsum.optString("title")); // v0.45: the open hybrid's name from Master,
          if (tsum != null && rk >= 3 && !tsum.optString("ltitle").isEmpty()) s.put("rankName", (rk >= 4 ? "Godtouched " : "") + tsum.optString("ltitle")); } // its Legend title from Legend // v0.45: the open hybrid's name is your title from the Master rank
        for (String q : new String[]{"hp", "sp", "atk", "mag", "def", "mdef", "spd", "dex"}) if (plus.containsKey(q)) s.put(q, (int) Math.round(s.getInt(q) * (1 + plus.get(q))));
        // accessories: flat bonuses after everything else
        for (String slot : new String[]{"acc", "acc2"}) {
            JSONObject ac = shop.optJSONObject(h.optString(slot));
            if (ac == null || !"accessory".equals(ac.optString("kind"))) continue;
            for (String q : new String[]{"hp", "sp", "atk", "mag", "def", "mdef", "spd", "dex"}) if (ac.has(q)) s.put(q, s.getInt(q) + ac.getInt(q));
        }
        { boolean lens = h.optJSONArray("owned") != null && has(h.getJSONArray("owned"), "x_lens"); s.put("lens", lens); }
        s.put("points", Math.max(0, lv - 1 + (cl != null ? 3 : 0) - (tree == null ? 0 : tree.length()) - attrSpent));
        talentStats(h, s); // v0.63: habit talents from real life
        return s.put("skills", skills).put("passives", passives);
    }

    // ---------- v0.63: character depth: habit talents, friendship, the journal ----------
    /** Habit talents grow from real life: id, name, what counts, and the effect per level (5 levels). */
    static final String[][] TALENTS = {
            {"stamina", "Stamina", "steps", "Max HP +2% per level", "steps walked"},
            {"wander", "Wanderlust", "km", "Item finds +4% per level", "km travelled"},
            {"punctual", "Punctual", "trips", "Battle XP +2% per level", "stops reached with the alarm"},
            {"night", "Night Owl", "nights", "At night, ATK and MAG +3% per level", "battles won at night"},
            {"diligent", "Diligence", "quests", "Max SP +3% per level", "quests finished"}};
    static final long[][] TAL_AT = {{10000, 50000, 150000, 400000, 1000000}, {10, 50, 200, 500, 1500}, {3, 10, 30, 80, 200}, {10, 40, 120, 300, 700}, {5, 20, 60, 150, 400}};
    static int talent(JSONObject h, String id) { JSONObject t = h.optJSONObject("tal"); return t == null ? 0 : t.optInt(id); }
    static void talentStats(JSONObject h, JSONObject s) throws JSONException {
        int st = talent(h, "stamina"), di = talent(h, "diligent"), ni = talent(h, "night");
        if (st > 0) s.put("hp", (int) Math.round(s.getInt("hp") * (1 + .02 * st)));
        if (di > 0) s.put("sp", (int) Math.round(s.getInt("sp") * (1 + .03 * di)));
        if (ni > 0 && nightAt(System.currentTimeMillis())) { s.put("atk", (int) Math.round(s.getInt("atk") * (1 + .03 * ni))); s.put("mag", (int) Math.round(s.getInt("mag") * (1 + .03 * ni))); }
    }
    /** Recounts the talents (and steps walked with the team, for friendship). True when something changed. */
    static boolean talentsUpdate(Context c, JSONObject h) throws JSONException {
        JSONObject t = h.optJSONObject("tal"); if (t == null) h.put("tal", t = new JSONObject());
        boolean ch = false;
        for (int i = 0; i < TALENTS.length; i++) {
            long v = TALENTS[i][2].equals("nights") ? h.optInt("nightWins") : measure(c, h, TALENTS[i][2]);
            int lv = 0; while (lv < 5 && v >= TAL_AT[i][lv]) lv++;
            if (lv > t.optInt(TALENTS[i][0])) { t.put(TALENTS[i][0], lv); h.put("newTalent", TALENTS[i][1] + " " + lv); ch = true; }
        }
        // friendship: every 2,000 steps you walk with your team brings you closer
        long steps = Steps.total(c);
        if (!h.has("fstep")) { h.put("fstep", steps); ch = true; }
        long gain = (steps - h.optLong("fstep")) / 2000;
        if (gain > 0) { h.put("fstep", h.optLong("fstep") + gain * 2000); JSONArray tm = teamLive(h); for (int i = 0; i < tm.length(); i++) friendAdd(h, tm.getString(i), (int) Math.min(gain, 20)); ch = true; }
        return ch;
    }
    static JSONArray talentsOut(Context c, JSONObject h) throws JSONException {
        JSONArray out = new JSONArray();
        for (int i = 0; i < TALENTS.length; i++) {
            long v = TALENTS[i][2].equals("nights") ? h.optInt("nightWins") : measure(c, h, TALENTS[i][2]); int lv = talent(h, TALENTS[i][0]);
            out.put(new JSONObject().put("id", TALENTS[i][0]).put("name", TALENTS[i][1]).put("fx", TALENTS[i][3]).put("of", TALENTS[i][4]).put("lv", lv).put("v", v).put("next", lv < 5 ? TAL_AT[i][lv] : 0).put("prev", lv > 0 ? TAL_AT[i][lv - 1] : 0));
        }
        return out;
    }
    /** Friendship with each adventurer: battles won together count double, plus talks, walks and dungeons together. */
    static final int[] FR_AT = {0, 6, 15, 28, 45, 65, 90, 120, 160, 200};
    static void friendAdd(JSONObject h, String id, int n) throws JSONException { JSONObject f = h.optJSONObject("fpts"); if (f == null) h.put("fpts", f = new JSONObject()); f.put(id, f.optInt(id) + n); }
    static int friendPts(JSONObject h, String id) { JSONObject b = h.optJSONObject("bond"), f = h.optJSONObject("fpts"); return (b == null ? 0 : b.optInt(id)) * 2 + (f == null ? 0 : f.optInt(id)); }
    static int friendLv(JSONObject h, String id) { int p = friendPts(h, id), lv = 1; while (lv < FR_AT.length && p >= FR_AT[lv]) lv++; return lv; }
    static JSONObject friendsOut(JSONObject h) throws JSONException {
        JSONObject out = new JSONObject(), rs = h.optJSONObject("recruits"), tk = h.optJSONObject("ftalk");
        String today = String.valueOf(day());
        for (String[] r : RECRUITS) {
            int p = friendPts(h, r[0]), lv = friendLv(h, r[0]);
            out.put(r[0], new JSONObject().put("pts", p).put("lv", lv).put("next", lv < FR_AT.length ? FR_AT[lv] : 0).put("prev", FR_AT[lv - 1]).put("talked", tk != null && today.equals(tk.optString(r[0]))));
        }
        return out;
    }
    /** Milestones, with the day each was reached. */
    static void journalCheck(Context c, JSONObject h) throws JSONException {
        JSONObject j = h.optJSONObject("jrnl"); if (j == null) h.put("jrnl", j = new JSONObject());
        long now = System.currentTimeMillis();
        int lv = level(h.optInt("xp")), wins = h.optInt("wins"), dun = h.optInt("dungeons"), boss = h.optInt("bossWins"), seals = h.optInt("seals");
        JSONArray cards = h.optJSONArray("cards"); int nc = cards == null ? 0 : cards.length();
        long km = Wallet.kmTotal(c), steps = Steps.total(c), trips = Wallet.trips(c);
        Object[][] m = {{"win1", wins >= 1}, {"win100", wins >= 100}, {"win1000", wins >= 1000}, {"boss1", boss >= 1}, {"boss25", boss >= 25},
                {"dun1", dun >= 1}, {"dun10", dun >= 10}, {"dun50", dun >= 50}, {"seal1", seals >= 1}, {"card50", nc >= 50}, {"card150", nc >= 150},
                {"lv10", lv >= 10}, {"lv25", lv >= 25}, {"lv50", lv >= 50}, {"lv75", lv >= 75}, {"lv100", lv >= 100},
                {"km100", km >= 100}, {"km1000", km >= 1000}, {"st100k", steps >= 100000}, {"st1m", steps >= 1000000}, {"trip10", trips >= 10}, {"trip100", trips >= 100}};
        for (Object[] x : m) if ((Boolean) x[1] && !j.has((String) x[0])) j.put((String) x[0], now);
        JSONArray pj = h.optJSONArray("party");
        if (pj != null && pj.length() > 0 && !j.has("rec1")) j.put("rec1", now);
        for (String[] r : RECRUITS) if (friendLv(h, r[0]) >= 10 && !j.has("bff:" + r[0])) j.put("bff:" + r[0], now);
    }
    /** A chat with an adventurer you know: once a day each, +3 friendship. */
    static JSONObject friendTalk(Context c, JSONObject h, String id) throws JSONException {
        JSONArray pt = h.optJSONArray("party"); // adventurers who joined you
        if (pt == null || !has(pt, id)) return err("Recruit them first");
        JSONObject tk = h.optJSONObject("ftalk"); if (tk == null) h.put("ftalk", tk = new JSONObject());
        if (day().equals(tk.optString(id))) return state(c).put("talked", false);
        int before = friendLv(h, id); tk.put(id, day()); friendAdd(h, id, 3); save(c, h);
        int after = friendLv(h, id);
        return state(c).put("talked", true).put("lvUp", after > before ? after : 0);
    }
    static JSONObject journalOut(Context c, JSONObject h) throws JSONException {
        JSONArray cards = h.optJSONArray("cards"), rs = h.optJSONArray("party"); JSONObject pp = h.optJSONObject("passport"), sh = h.optJSONObject("shrines");
        JSONObject rec = new JSONObject().put("level", level(h.optInt("xp"))).put("wins", h.optInt("wins")).put("bosses", h.optInt("bossWins")).put("dungeons", h.optInt("dungeons"))
                .put("seals", h.optInt("seals")).put("cards", cards == null ? 0 : cards.length()).put("recruits", rs == null ? 0 : rs.length()).put("km", Wallet.kmTotal(c)).put("steps", Steps.total(c))
                .put("trips", Wallet.trips(c)).put("quests", Quests.finished(c)).put("lands", pp == null ? 0 : pp.length()).put("shrines", sh == null ? 0 : sh.length()).put("nights", h.optInt("nightWins"))
                .put("towerBest", h.optJSONObject("tower") == null ? 0 : h.getJSONObject("tower").optInt("allBest")).put("since", h.optLong("born", 0));
        return new JSONObject().put("records", rec).put("milestones", h.optJSONObject("jrnl") == null ? new JSONObject() : h.getJSONObject("jrnl")).put("talents", talentsOut(c, h)).put("friends", friendsOut(h))
                .put("titleAt", h.optJSONObject("titleAt") == null ? new JSONObject() : h.getJSONObject("titleAt"));
    }

    // ---------- v0.17: weapon potential, refining, the Blacksmith and the seven god weapons ----------
    /* Unique (rar 3), Legendary (4) and Mythical (5) gear has special effects ("potentials") locked behind quests: walking, travelling,
       dungeons, bosses... Legendary and Mythical have more, and harder ones. Unique and Legendary show their effects; Mythical hides them
       until they open or a Legendary Blacksmith appraises them. God weapons (rar 6) start weak and grow with battles and with your steps. */
    static final String[][] POT_QUESTS = {{"steps", "Walk %s steps", "15000"}, {"km", "Travel %s km on trips", "20"}, {"trips", "Arrive at %s stops with the alarm", "4"},
            {"wwins", "Win %s battles with it equipped", "25"}, {"dungeons", "Clear %s dungeons", "3"}, {"seals", "Seal %s monsters", "4"}, {"bosses", "Beat %s bosses", "2"}};
    static final String[] POT_KINDS = {"elem", "drain", "stat", "bp", "gold", "xp", "st", "regen", "crit"};
    static final String[] POT_KINDS_ARMOR = {"stat", "regen", "gold", "xp", "bp", "guard"};
    static final int[] GOD_STEPS = {0, 10, 25, 50, 90, 140, 200, 280, 380, 500, 650};

    static long potMeasure(Context c, JSONObject h, String k, String id) {
        switch (k) {
            case "steps": return Steps.total(c);
            case "km": return Wallet.kmTotal(c);
            case "trips": return Wallet.trips(c);
            case "wwins": { JSONObject w = h.optJSONObject("potw"); return w == null ? 0 : w.optInt(id); }
            case "dungeons": return h.optInt("dungeons");
            case "seals": return h.optInt("seals");
            default: return h.optInt("bossWins");
        }
    }
    static int potCount(int rar) { return rar >= 6 ? 3 : rar == 5 ? 3 : rar == 4 ? 2 : rar == 3 ? 1 : 0; }
    static double potScale(int rar) { return rar >= 5 ? 3.5 : rar == 4 ? 2 : 1; }

    /** Potential i of an item: the same for everyone who has it. */
    static JSONObject potEffect(String id, int i, JSONObject it) throws JSONException {
        int rar = it.optInt("rar");
        boolean armor = it.getString("kind").equals("armor");
        String[] kinds = armor ? POT_KINDS_ARMOR : POT_KINDS;
        java.util.List<String> order = new java.util.ArrayList<String>(java.util.Arrays.asList(kinds));
        java.util.Collections.shuffle(order, new Random(id.hashCode()));
        Random r = new Random(id.hashCode() * 31L + i);
        String k = order.get(i % order.size());
        double g = rar >= 6 ? 1.8 : rar == 5 ? 1.5 : rar == 4 ? 1.25 : 1;
        JSONObject e = new JSONObject().put("k", k);
        String[] els = {"fire", "ice", "thunder", "wind", "light", "dark"};
        switch (k) {
            case "elem": e.put("el", !it.optString("elem").isEmpty() ? it.optString("elem") : els[r.nextInt(els.length)]).put("v", .3 * g); break;
            case "drain": e.put("v", .08 * g); break;
            case "stat": { String[] ss = armor ? new String[]{"def", "mdef", "hp"} : new String[]{"atk", "mag", "spd"}; e.put("s", ss[r.nextInt(ss.length)]).put("v", .12 * g); break; }
            case "bp": e.put("v", 1); break;
            case "gold": e.put("v", .25 * g); break;
            case "xp": e.put("v", .2 * g); break;
            case "st": { String[] ss = {"burn", "poison", "stun", "freeze"}; e.put("s", ss[r.nextInt(ss.length)]).put("v", .12 * g); break; }
            case "regen": e.put("v", .04 * g); break;
            case "crit": e.put("v", .12 * g); break;
            default: e.put("v", .1 * g); // guard: less damage taken
        }
        e.put("v", Math.round(e.getDouble("v") * 100) / 100.0);
        return e;
    }

    /** Your progress on an item's potentials. Made the first time it is seen, so quests count from then on. */
    static JSONObject potOf(Context c, JSONObject h, String id, JSONObject it) throws JSONException {
        JSONObject all = h.optJSONObject("pot");
        if (all == null) h.put("pot", all = new JSONObject());
        JSONObject p = all.optJSONObject(id);
        if (p != null) return p;
        p = new JSONObject().put("open", new JSONArray()).put("q", new JSONArray());
        int rar = it.optInt("rar"), n = potCount(rar);
        if (rar >= 6) p.put("gxp", 0).put("sbase", Steps.total(c));
        else {
            java.util.List<Integer> ks = new java.util.ArrayList<Integer>();
            for (int i = 0; i < POT_QUESTS.length; i++) ks.add(i);
            java.util.Collections.shuffle(ks, new SecureRandom());
            for (int i = 0; i < n; i++) p.getJSONArray("q").put(potQuest(c, h, id, ks.get(i), rar, i));
        }
        for (int i = 0; i < n; i++) p.getJSONArray("open").put(false);
        all.put(id, p);
        return p;
    }
    static JSONObject potQuest(Context c, JSONObject h, String id, int kind, int rar, int i) throws JSONException {
        String[] q = POT_QUESTS[kind];
        long need = Math.round(Long.parseLong(q[2]) * potScale(rar) * (1 + i * .5)); // later potentials ask for more
        return new JSONObject().put("k", q[0]).put("need", need).put("base", potMeasure(c, h, q[0], id));
    }

    /** A god weapon's growth stage, 0 to 10: battles won with it, bosses, dungeons, and every 1,000 steps you walk. */
    static int godStage(Context c, JSONObject p) {
        double g = p.optDouble("gxp"); // steps are folded into gxp by potState
        int st = 0;
        for (int i = 0; i < GOD_STEPS.length; i++) if (g >= GOD_STEPS[i]) st = i;
        return st;
    }

    /** Every Unique, Legendary, Mythical and god item you own: its quests and effects. Finished quests open their potential here. */
    static JSONObject potState(Context c, JSONObject h) throws JSONException {
        JSONObject shop = catalog().getJSONObject("shop"), out = new JSONObject();
        JSONArray owned = h.getJSONArray("owned");
        boolean changed = false;
        for (int j = 0; j < owned.length(); j++) {
            String id = owned.getString(j);
            JSONObject it = shop.optJSONObject(id);
            if (it == null || it.optInt("rar") < 3) continue;
            if (!h.has("pot") || !h.getJSONObject("pot").has(id)) changed = true;
            JSONObject p = potOf(c, h, id, it);
            int rar = it.optInt("rar"), n = potCount(rar);
            JSONArray open = p.getJSONArray("open"), q = p.optJSONArray("q"), list = new JSONArray();
            if (rar >= 6) { long st = Steps.total(c), k = (st - p.optLong("sbase")) / 1000; if (k > 0) { p.put("gxp", p.optDouble("gxp") + k).put("sbase", p.optLong("sbase") + k * 1000); changed = true; } }
            int stage = rar >= 6 ? godStage(c, p) : 0;
            for (int i = 0; i < n; i++) {
                JSONObject row = new JSONObject();
                if (rar >= 6) { // god weapons: potentials open at stages 3, 6 and 9
                    int at = 3 * (i + 1);
                    if (stage >= at && !open.optBoolean(i)) { open.put(i, true); changed = true; }
                    row.put("t", "Grows to stage " + at).put("n", Math.min(stage, at)).put("need", at);
                } else {
                    JSONObject qq = q.getJSONObject(i);
                    long done = Math.max(0, potMeasure(c, h, qq.getString("k"), id) - qq.optLong("base"));
                    if (done >= qq.getLong("need") && !open.optBoolean(i)) { open.put(i, true); changed = true; }
                    String t = "?";
                    for (String[] pq : POT_QUESTS) if (pq[0].equals(qq.getString("k"))) t = String.format(java.util.Locale.US, pq[1], String.format(java.util.Locale.US, "%,d", qq.getLong("need")));
                    row.put("t", t).put("n", Math.min(done, qq.getLong("need"))).put("need", qq.getLong("need"));
                }
                boolean op = open.optBoolean(i), hidden = rar >= 5 && !op && !p.optBoolean("seen");
                row.put("open", op);
                if (!hidden) row.put("e", potEffect(id, i, it));
                list.put(row);
            }
            JSONObject o = new JSONObject().put("rar", rar).put("list", list).put("ref", refineOf(h, id)).put("smith", p.optBoolean("smith")).put("seen", p.optBoolean("seen"));
            if (rar >= 6) o.put("stage", stage).put("gxp", (long) p.optDouble("gxp"))
                    .put("next", stage >= 10 ? 0 : GOD_STEPS[stage + 1]).put("atk", godAtk(it, stage));
            out.put(id, o);
        }
        // refined gear below Unique shows its level too
        JSONObject ref = h.optJSONObject("ref");
        if (ref != null) for (Iterator<String> k = ref.keys(); k.hasNext(); ) { String id = k.next(); if (!out.has(id)) out.put(id, new JSONObject().put("rar", shop.has(id) ? shop.getJSONObject(id).optInt("rar") : 0).put("ref", ref.optInt(id)).put("list", new JSONArray())); }
        if (changed) save(c, h);
        return out;
    }
    static int godAtk(JSONObject it, int stage) { return it.optInt("atk") + stage * 5 + (stage >= 10 ? 10 : 0); }
    static int refineOf(JSONObject h, String id) { JSONObject r = h.optJSONObject("ref"); return r == null ? 0 : r.optInt(id); }

    /** The open potentials of what you have equipped, for battle. */
    static JSONArray potActive(JSONObject h) throws JSONException {
        JSONArray out = new JSONArray();
        JSONObject all = h.optJSONObject("pot"), shop = catalog().getJSONObject("shop");
        if (all == null) all = new JSONObject();
        for (String slot : new String[]{"weapon", "armor"}) {
            String id = h.optString(slot);
            JSONObject p = all.optJSONObject(id), it = shop.optJSONObject(id);
            double ek = slot.equals("weapon") ? (offhand(h) == 1 ? 1 : offhand(h) == .8 ? .75 : .5) : 1;
            JSONArray gfx = it == null ? null : it.optJSONArray("fx");
            if (gfx != null) for (int i = 0; i < gfx.length(); i++) out.put(potScaled(new JSONObject(gfx.getJSONObject(i).toString()), ek).put("from", it.getString("name")).put("slot", slot));
            if (p == null || it == null) continue;
            JSONArray open = p.getJSONArray("open");
            for (int i = 0; i < open.length(); i++) if (open.optBoolean(i)) out.put(potScaled(potEffect(id, i, it), ek).put("from", it.getString("name")).put("slot", slot));
        }
        return out;
    }
    static JSONObject potScaled(JSONObject e, double k) throws JSONException {
        if (k < 1 && !e.getString("k").equals("bp")) e.put("v", Math.round(e.getDouble("v") * k * 100) / 100.0).put("weak", true);
        return e;
    }
    static double potSum(JSONObject h, String kind) throws JSONException {
        JSONArray a = potActive(h); double v = 0;
        for (int i = 0; i < a.length(); i++) if (a.getJSONObject(i).getString("k").equals(kind)) v += a.getJSONObject(i).getDouble("v");
        return v;
    }

    /** Potential, refining and Blacksmith actions. */
    static JSONObject potAction(Context c, JSONObject h, String action, JSONObject a) throws JSONException {
        String id = a.optString("id");
        JSONObject shop = catalog().getJSONObject("shop"), it = shop.optJSONObject(id), items = h.getJSONObject("items");
        boolean smith = h.optString("job").equals("smith"), legend = "legendsmith".equals(h.optString("cls"));
        if (action.equals("forgeseal")) { // a Blacksmith forges one Smith's Seal a day; a Legendary Blacksmith adds an Appraisal Seal
            if (!smith) return err("Only a Blacksmith can forge seals");
            if (level(h.optInt("xp")) < 5) return err("Reach level 5 to forge seals");
            int perDay = ctSpM(h, "Seal Forger") >= 1 || (ctSp(h, "Seal Forger") && day().hashCode() % 4 != 0) ? 2 : 1; // v0.45: Seal Forger forges one more a day
            if (day().equals(h.optString("sealDay")) && h.optInt("sealN", 1) >= perDay) return err("You forged today. Come back tomorrow");
            if (items.optInt("m_ore") < 2) return err("You need 2 Iron Ore");
            items.put("m_ore", items.optInt("m_ore") - 2).put("i_smithseal", items.optInt("i_smithseal") + 1);
            if (legend) items.put("i_appseal", items.optInt("i_appseal") + 1);
            h.put("sealN", day().equals(h.optString("sealDay")) ? h.optInt("sealN", 1) + 1 : 1).put("sealDay", day());
            save(c, h);
            return state(c).put("forged", legend ? "Smith's Seal and Appraisal Seal" : "Smith's Seal");
        }
        if (it == null || !has(h.getJSONArray("owned"), id) || !it.getString("kind").matches("weapon|armor")) return err("You do not have that");
        if (action.equals("refine")) { // +1 to +10: stronger each time, harder each time; Blacksmiths succeed more often
            JSONObject ref = h.optJSONObject("ref");
            if (ref == null) h.put("ref", ref = new JSONObject());
            int lv = ref.optInt(id), rar = Math.min(5, it.optInt("rar"));
            if (lv >= 10) return err("It is already +10");
            int cost = 40 * (lv + 1) * (rar + 1), ore = 1 + lv / 2;
            if (items.optInt("m_ore") < ore) return err("You need " + ore + " Iron Ore");
            cost = (int) Math.round(cost * (1 - Math.min(.5, ctHy2(h, "refineCost")))); // v0.45: the hybrid's refining passives
            if (!Wallet.spend(c, cost, "Refining")) return err("You need " + cost + " Lumens");
            items.put("m_ore", items.optInt("m_ore") - ore);
            double chance = Math.max(.15, .95 - lv * .08) + (smith ? .2 : 0) + (legend ? .1 : 0) + .1 * ctSpM(h, "Master Refiner") + ctHy2(h, "refineOk") + ctHy2(h, "forgeGreat") * .5; // v0.45: Master Refiner, hybrid passives
            boolean ok = new SecureRandom().nextDouble() < Math.min(.98, chance);
            if (ok) ref.put(id, lv + 1);
            save(c, h);
            return state(c).put("refined", ok).put("level", ok ? lv + 1 : lv);
        }
        if (it.optInt("rar") < 3) return err("Only Unique, Legendary and Mythical gear has potential");
        JSONObject p = potOf(c, h, id, it);
        int i = a.optInt("i"), n = potCount(it.optInt("rar"));
        JSONArray open = p.getJSONArray("open");
        if (action.equals("appraise")) { // Mythical potentials are a surprise unless a Legendary Blacksmith (or an Appraisal Seal) reveals them
            if (it.optInt("rar") < 5) return err("Only Mythical gear hides its potential");
            if (p.optBoolean("seen")) return err("Already appraised");
            if (!legend) { if (items.optInt("i_appseal") <= 0) return err("Only a Legendary Blacksmith or an Appraisal Seal can appraise"); items.put("i_appseal", items.optInt("i_appseal") - 1); }
            p.put("seen", true); save(c, h);
            return state(c).put("appraised", true);
        }
        if (i < 0 || i >= n) return err("?");
        if (open.optBoolean(i)) return err("That potential is already open");
        if (action.equals("potsmith")) { // a Blacksmith opens one potential of each of their own items at once
            if (!smith) return err("Only a Blacksmith can do that");
            if (p.optBoolean("smith")) return err("You already opened one potential of this item");
            if (it.optInt("rar") >= 6) return err("A god weapon only grows by itself");
            open.put(i, true); p.put("smith", true); save(c, h);
            return state(c).put("opened", true);
        }
        if (action.equals("potseal")) { // a Smith's Seal from any Blacksmith opens one potential
            if (it.optInt("rar") >= 6) return err("A god weapon only grows by itself");
            if (items.optInt("i_smithseal") <= 0) return err("You need a Smith's Seal. Blacksmiths forge them");
            items.put("i_smithseal", items.optInt("i_smithseal") - 1);
            open.put(i, true); save(c, h);
            return state(c).put("opened", true);
        }
        if (action.equals("potreroll")) { // the Quest Change Stone: a different quest, counted from now
            if (it.optInt("rar") >= 6) return err("A god weapon has no quests");
            if (items.optInt("i_qstone") <= 0) return err("You need a Quest Change Stone");
            JSONArray q = p.getJSONArray("q");
            String now = q.getJSONObject(i).getString("k");
            java.util.List<Integer> ks = new java.util.ArrayList<Integer>();
            for (int k = 0; k < POT_QUESTS.length; k++) {
                boolean used = false;
                for (int m = 0; m < q.length(); m++) if (q.getJSONObject(m).getString("k").equals(POT_QUESTS[k][0])) used = true;
                if (!used && !POT_QUESTS[k][0].equals(now)) ks.add(k);
            }
            if (ks.isEmpty()) return err("No other quest to change to");
            items.put("i_qstone", items.optInt("i_qstone") - 1);
            q.put(i, potQuest(c, h, id, ks.get(new SecureRandom().nextInt(ks.size())), it.optInt("rar"), i));
            save(c, h);
            return state(c).put("rerolled", true);
        }
        return err("?");
    }

    // ---------- the seven god weapons: one per continent, in hidden rooms of dungeons ----------
    static String continent(double lat, double lon) {
        if (lat < -60) return "antarctica";
        if (lat > 7 && lat < 84 && lon > -170 && lon < -50) return lat < 15 && lon > -90 ? "samerica" : "namerica";
        if (lat <= 15 && lat > -57 && lon > -92 && lon < -32) return "samerica";
        if (lat > 35 && lat < 72 && lon > -25 && lon < 45) return "europe";
        if (lat > -36 && lat <= 37 && lon > -20 && lon < 52) return lat > 30 && lon > 34 ? "asia" : "africa";
        if (lat < -10 && lat > -50 && lon > 110 && lon < 180) return "oceania";
        if (lat < 0 && lat > -12 && lon > 130 && lon < 180) return "oceania"; // the islands north of Australia
        if (lon >= 25 || lon <= -168) return lat < 0 && lon > 140 ? "oceania" : "asia";
        return "europe";
    }
    /** Each god weapon's trial: where, which dungeon, and when it lets the worthy in. */
    static final String[][] GODS = {
            {"g_kusanagi", "asia", "ruins", "night"}, {"g_mjolnir", "europe", "crypt", "fullmoon"}, {"g_rastaff", "africa", "cave", "noon"},
            {"g_thunderbird", "namerica", "cave", "weekend"}, {"g_tumi", "samerica", "ruins", "dawn"}, {"g_trident", "oceania", "sea", "steps"},
            {"g_aurora", "antarctica", "cave", "spirit"}};
    static final int GOD_LEVEL = 18;
    static boolean godWhen(Context c, String cond, boolean spirit) {
        Calendar k = Calendar.getInstance();
        int hr = k.get(Calendar.HOUR_OF_DAY), dow = k.get(Calendar.DAY_OF_WEEK);
        switch (cond) {
            case "night": return hr >= 19 || hr < 5;
            case "noon": return hr >= 11 && hr < 14;
            case "dawn": return hr >= 5 && hr < 8;
            case "weekend": return dow == Calendar.SATURDAY || dow == Calendar.SUNDAY;
            case "steps": return Steps.today(c) >= 8000;
            case "spirit": return spirit;
            default: { // within about two days of a full moon
                double days = (System.currentTimeMillis() / 86400000.0 - 10962.6) % 29.530588; // days since a known new moon (2000-01-06)
                if (days < 0) days += 29.530588;
                return Math.abs(days - 14.77) < 2.2;
            }
        }
    }
    /** The god weapon whose hidden room this dungeon has, if you are worthy right now; else "". */
    static String godFor(Context c, JSONObject h, String theme, double lat, double lon, boolean spirit) throws JSONException {
        if (level(h.optInt("xp")) < GOD_LEVEL) return "";
        String ct = continent(lat, lon);
        for (String[] g : GODS) {
            if (!g[1].equals(ct) || !g[2].equals(theme) || has(h.getJSONArray("owned"), g[0])) continue;
            if (godWhen(c, g[3], spirit)) return g[0];
        }
        return "";
    }
    /** Tavern talk: rough clues about the god weapons you do not have yet, a few new ones each week. */
    static final String[][] RUMORS = {
            {"A monk swore a blade that cuts the wind sleeps in the east, where the sun rises over old temples.", "They say the heavenly blade shows its room only after the sun goes down.", "Old stones, they say. Ruins, not caves. And only for the seasoned: level 18 or more."},
            {"A sailor from the north talks of a hammer that calls the storm, deep under a crypt of the old kingdoms.", "The storm hammer wakes only when the moon is round and full.", "Bones and candles guard it. A crypt, in the old lands west of the Urals."},
            {"Traders from the south speak of a staff that holds the sun itself, in a cave beneath the great desert lands.", "When the sun stands highest, around noon, the sun staff's door opens.", "A cave in the old continent of the south. Bring your strongest friends' spirits."},
            {"Hunters of the far west whisper about a bow made from a thunderbird's feather, in a cave of the northern new world.", "The thunderbird rests on weekends, they say. That is when its room can be found.", "Not ruins, not the sea: a cave, somewhere between the two great oceans, in the north."},
            {"Mountain folk of the south tell of a golden blade of the sun, kept in ruins high above the clouds.", "The golden blade greets only those who come at dawn.", "Ruins of a sun empire, in the southern half of the new world."},
            {"Island elders sing of a trident that holds the endless deep, in a grotto by the southern seas.", "The deep only opens to those who walked far that day: eight thousand steps, they say.", "A sea dungeon in the lands of the southern islands."},
            {"An old explorer raves about fists of frozen light at the bottom of the world, where no living traveler can go.", "Only a spirit can walk the ice at the end of the world.", "A cave of ice in the far south. Send your spirit, and bring a Dungeon Key."}};
    static JSONArray rumors(JSONObject h) throws JSONException {
        JSONArray out = new JSONArray();
        int wk = Math.abs(week().hashCode());
        for (int i = 0; i < GODS.length; i++) {
            if (has(h.getJSONArray("owned"), GODS[i][0])) continue;
            if ((wk + i) % 3 == 2) continue; // not every legend is told every week
            out.put(RUMORS[i][(wk / 3 + i) % 3]);
        }
        return out;
    }

    /** A weapon's or armor's stat for you: a god weapon's grows with it, and each refine level adds 10% of base (at least +2). */
    static int gearStat(JSONObject h, String slot, JSONObject it, String stat) throws JSONException {
        if (it == null) return 0;
        String id = h.optString(slot);
        int v = it.optInt(stat);
        if (it.optInt("rar") >= 6 && stat.equals("atk")) { JSONObject p = h.optJSONObject("pot") == null ? null : h.getJSONObject("pot").optJSONObject(id); v = godAtk(it, p == null ? 0 : godStage(null, p) ); }
        double off = slot.equals("weapon") ? offhand(h) : 1;
        int ref = refineOf(h, id), bonus = v > 0 && ref > 0 ? ref * Math.max(2, (int) Math.round(v * .10)) : 0; // v0.40: each refine level adds 10% of base, at least +2
        if (bonus > 0) bonus = (int) Math.round(bonus * (1 + ctHy2(h, "refineBonus"))); // v0.45: a hybrid's refine passive
        return (int) Math.round((v + bonus) * off);
    }

    // ---------- v0.17: generated gear. Every drop can be a new weapon or armor: a maker, a base, rolled stats and random special effects ----------
    /* Like the guns of Borderlands: thousands of combinations. A generated item lives in the hero (h.gen) under its own id and is added to the
       catalog's shop when the hero loads, so everything that knows catalog items knows it too. */
    static final String[][] MAKERS = { // name, what it is known for (the effect it likes), the stat it favors
            {"Ironclad", "guard", "def"}, {"Emberforge", "st:burn", "atk"}, {"Gale & Sons", "stat:spd", "spd"}, {"Nightshade", "drain", "atk"},
            {"Royal Arms", "gold", "atk"}, {"Starfall Works", "elem:light", "mag"}, {"Frostfang", "st:freeze", "atk"}, {"Stormcall", "elem:thunder", "mag"},
            {"Lucky Seven", "crit", "atk"}, {"Old Sage", "xp", "mag"}, {"Venomkiss", "st:poison", "atk"}, {"Brightheart", "regen", "def"}};
    static final String[][] BASES = {
            {"sword", "Blade", "Saber", "Longsword", "Katana", "Falchion", "Broadsword"}, {"axe", "Cleaver", "Hatchet", "Greataxe", "War Axe", "Splitter"},
            {"spear", "Pike", "Halberd", "Lance", "Glaive", "Partisan"}, {"dagger", "Dirk", "Stiletto", "Kris", "Kunai", "Shiv"},
            {"bow", "Longbow", "Recurve", "Shortbow", "Warbow", "Hornbow"}, {"staff", "Rod", "Staff", "Scepter", "Wand", "Crook"},
            {"gun", "Pistol", "Rifle", "Blunderbuss", "Revolver", "Carbine", "Hand Cannon"}, {"whip", "Lash", "Scourge", "Bullwhip", "Chain"},
            {"fist", "Knuckles", "Gauntlets", "Claws", "Cestus"}, {"hammer", "Light Hammer", "Mallet", "Maul", "Warhammer", "Sledge"}};
    static final String[] ARMORS = {"Mail", "Plate", "Robe", "Coat", "Vest", "Brigandine", "Cuirass", "Mantle"};
    static final String[] LOOKS = {"sword:w_isword", "axe:w_baxe", "spear:w_ispear", "dagger:w_sdagger", "bow:w_lbow", "staff:w_cstaff", "gun:w_musket", "whip:w_chainwhip", "fist:w_knuckle", "hammer:w_lhammer"};
    static final java.util.Map<String, String> FX_PREFIX = new java.util.HashMap<String, String>(), FX_SUFFIX = new java.util.HashMap<String, String>();
    static {
        String[][] p = {{"elem:fire", "Blazing", "of Embers"}, {"elem:ice", "Frozen", "of Winter"}, {"elem:thunder", "Crackling", "of Storms"}, {"elem:wind", "Howling", "of the Gale"},
                {"elem:light", "Radiant", "of Dawn"}, {"elem:dark", "Shadow", "of the Void"}, {"drain", "Vampiric", "of Hunger"}, {"stat:atk", "Brutal", "of Might"},
                {"stat:mag", "Arcane", "of the Sage"}, {"stat:spd", "Swift", "of the Fox"}, {"stat:def", "Sturdy", "of the Turtle"}, {"stat:mdef", "Warded", "of the Owl"},
                {"stat:hp", "Hale", "of the Bear"}, {"stat:dex", "Deft", "of the Cat"}, {"bp", "Eager", "of Momentum"}, {"gold", "Gilded", "of Fortune"}, {"xp", "Wise", "of Lessons"},
                {"st:burn", "Searing", "of Cinders"}, {"st:poison", "Toxic", "of Venom"}, {"st:stun", "Thundering", "of the Hammer"}, {"st:freeze", "Glacial", "of Frost"},
                {"regen", "Living", "of Renewal"}, {"crit", "Keen", "of the Hawk"}, {"guard", "Bulwark", "of Shelter"}};
        for (String[] x : p) { FX_PREFIX.put(x[0], x[1]); FX_SUFFIX.put(x[0], x[2]); }
    }
    static final double[] GEN_RAR_MULT = {1, 1.1, 1.22, 1.35, 1.5, 1.7};

    /** A new random weapon or armor of a rarity, at about your level. */
    static JSONObject genGear(JSONObject h, int rar, Random r, String prefer) throws JSONException {
        int lv = level(h.optInt("xp"));
        boolean armor = prefer.equals("armor") || (prefer.isEmpty() && r.nextInt(100) < 30);
        String[] mk = MAKERS[r.nextInt(MAKERS.length)];
        JSONObject it = new JSONObject().put("price", 0).put("rar", rar).put("cat", "gear").put("gen", true).put("maker", mk[0]).put("lv", lv);
        double k = GEN_RAR_MULT[Math.min(5, rar)] * (0.85 + r.nextDouble() * 0.3);
        String baseName;
        if (armor) {
            baseName = ARMORS[r.nextInt(ARMORS.length)];
            boolean robe = baseName.matches("Robe|Mantle|Coat");
            int d = (int) Math.round((2 + lv * .9) * k), m = (int) Math.round((1.5 + lv * .7) * k);
            it.put("kind", "armor").put("def", robe ? m : d).put("mdef", robe ? (int) (d * 1.3) : m).put("look", robe ? "a_robe" : "a_chain");
        } else {
            String[] b = BASES[r.nextInt(BASES.length)];
            JSONArray arms = catalog().getJSONObject("jobs").getJSONObject(h.optString("job", "warrior")).optJSONArray("arms");
            if (arms != null && r.nextInt(100) < 60) { String want = arms.optString(r.nextInt(arms.length())); for (String[] bb : BASES) if (bb[0].equals(want)) b = bb; } // usually something you can use
            baseName = b[1 + r.nextInt(b.length - 1)];
            String type = b[0];
            it.put("kind", "weapon").put("type", type).put("atk", (int) Math.round((4 + lv * 1.4) * k * (type.equals("staff") ? .45 : 1)));
            if (type.equals("staff")) it.put("mag", (int) Math.round((3 + lv * 1.2) * k));
            for (String l : LOOKS) if (l.startsWith(type + ":")) it.put("look", l.substring(type.length() + 1));
        }
        // special effects: none on Normal, then more with each rarity; the maker's favorite comes up more often
        int n = new int[]{0, 1, 2, 2, 3, 4}[Math.min(5, rar)];
        JSONArray fx = new JSONArray();
        java.util.Set<String> used = new java.util.HashSet<String>();
        String[] pool = armor ? new String[]{"stat:def", "stat:mdef", "stat:hp", "stat:spd", "stat:dex", "regen", "gold", "xp", "bp", "guard"}
                : new String[]{"elem:fire", "elem:ice", "elem:thunder", "elem:wind", "elem:light", "elem:dark", "drain", "stat:atk", "stat:mag", "stat:spd", "stat:dex", "bp", "gold", "xp",
                "st:burn", "st:poison", "st:stun", "st:freeze", "regen", "crit"};
        for (int i = 0; i < n; i++) {
            String key = i == 0 && r.nextInt(100) < 45 && java.util.Arrays.asList(pool).contains(mk[1]) ? mk[1] : pool[r.nextInt(pool.length)];
            if (key.startsWith("elem:")) { boolean hasEl = false; for (String u : used) hasEl |= u.startsWith("elem:"); if (hasEl) { i--; continue; } }
            if (!used.add(key)) { i--; continue; }
            fx.put(genFx(key, rar, r));
        }
        it.put("fx", fx);
        for (int i = 0; i < fx.length(); i++) if (fx.getJSONObject(i).getString("k").equals("elem")) it.put("elem", fx.getJSONObject(i).getString("el"));
        // the name: [prefix from the first effect] [base] [suffix from the second], made by the maker
        String pre = fx.length() > 0 ? FX_PREFIX.get(fxKey(fx.getJSONObject(0))) : null, suf = fx.length() > 1 ? FX_SUFFIX.get(fxKey(fx.getJSONObject(1))) : null;
        it.put("name", (pre != null ? pre + " " : mk[0].split(" ")[0] + " ") + baseName + (suf != null ? " " + suf : ""));
        String id = "x" + Long.toString(Math.abs(r.nextLong()), 36).substring(0, 8);
        JSONObject gen = h.optJSONObject("gen");
        if (gen == null) h.put("gen", gen = new JSONObject());
        gen.put(id, it);
        catalog().getJSONObject("shop").put(id, it);
        return it.put("id", id);
    }
    static String fxKey(JSONObject e) throws JSONException {
        String k = e.getString("k");
        return k.equals("elem") ? "elem:" + e.getString("el") : k.matches("stat|st") ? k + ":" + e.getString("s") : k;
    }
    static JSONObject genFx(String key, int rar, Random r) throws JSONException {
        double g = (1 + rar * .12) * (0.8 + r.nextDouble() * 0.4);
        String[] p = key.split(":");
        JSONObject e = new JSONObject().put("k", p[0]);
        switch (p[0]) {
            case "elem": e.put("el", p[1]).put("v", .2 * g); break;
            case "drain": e.put("v", .06 * g); break;
            case "stat": e.put("s", p[1]).put("v", .08 * g); break;
            case "bp": e.put("v", 1); break;
            case "gold": e.put("v", .15 * g); break;
            case "xp": e.put("v", .12 * g); break;
            case "st": e.put("s", p[1]).put("v", .08 * g); break;
            case "regen": e.put("v", .03 * g); break;
            case "crit": e.put("v", .08 * g); break;
            default: e.put("v", .07 * g);
        }
        e.put("v", Math.round(e.getDouble("v") * 100) / 100.0);
        return e;
    }
    /** v0.58: the Christmas gift can be opened from 24 Dec 2026 to 6 Jan 2027 (the phone's own date), once. */
    static boolean xmasOpen(JSONObject h) {
        if (h == null || h.optBoolean("xmas2026")) return false;
        java.util.Calendar k = java.util.Calendar.getInstance(); int ymd = k.get(java.util.Calendar.YEAR) * 10000 + (k.get(java.util.Calendar.MONTH) + 1) * 100 + k.get(java.util.Calendar.DAY_OF_MONTH);
        return ymd >= 20261224 && ymd <= 20270106;
    }
    /** Puts the hero's generated gear in the catalog, so it is known like any other item. */
    static void genLoad(JSONObject h) throws JSONException {
        JSONObject gen = h.optJSONObject("gen");
        if (gen == null) return;
        JSONObject shop = catalog().getJSONObject("shop");
        for (Iterator<String> k = gen.keys(); k.hasNext(); ) { String id = k.next(); if (!shop.has(id)) shop.put(id, gen.getJSONObject(id)); }
    }
    /** Breaks gear you do not need into Iron Ore and coins. Generated gear is gone for good. */
    static JSONObject scrap(Context c, JSONObject h, String id) throws JSONException {
        JSONObject it = catalog().getJSONObject("shop").optJSONObject(id);
        if (it == null || !has(h.getJSONArray("owned"), id) || !it.getString("kind").matches("weapon|armor")) return err("You do not have that");
        if (id.equals(h.optString("weapon")) || id.equals(h.optString("armor")) || id.equals(h.optString("acc")) || id.equals(h.optString("acc2"))) return err("Unequip it first");
        if (it.optInt("rar") >= 6) return err("A god weapon cannot be broken");
        if (it.optInt("price") == 0 && !it.optBoolean("gen") && it.optInt("rar") == 0) return err("Keep your starting gear");
        int rar = it.optInt("rar"), ore = 1 + rar, coins = 10 + rar * rar * 15 + refineOf(h, id) * 10;
        removeOne(h.getJSONArray("owned"), id);
        if (h.optJSONObject("pot") != null) h.getJSONObject("pot").remove(id);
        if (h.optJSONObject("ref") != null) h.getJSONObject("ref").remove(id);
        if (it.optBoolean("gen") && h.optJSONObject("gen") != null) h.getJSONObject("gen").remove(id);
        h.getJSONObject("items").put("m_ore", h.getJSONObject("items").optInt("m_ore") + ore);
        save(c, h);
        coins = (int) Math.round(coins * (1 + ctHy(h, "sell") + ctHy2(h, "sell"))); // v0.45: a hybrid's sale passives
        Wallet.add(c, coins, "Scrapped " + it.getString("name"));
        return state(c).put("scrapped", new JSONObject().put("ore", ore).put("coins", coins));
    }

    /** How well you hold your weapon: 1 when it suits your class; otherwise its attack and effects are weaker. Blacksmiths half the loss. */
    static double offhand(JSONObject h) throws JSONException {
        JSONObject w = catalog().getJSONObject("shop").optJSONObject(h.optString("weapon"));
        if (w == null || !w.has("type")) return 1;
        JSONArray arms = catalog().getJSONObject("jobs").getJSONObject(h.getString("job")).getJSONArray("arms");
        if (has(arms, w.getString("type"))) return 1;
        return h.optString("job").equals("smith") ? .8 : .6;
    }

    // ---------- v0.18 round 3: day and night, crafting, mounts, monster evolution ----------
    static final java.util.Set<String> NIGHT_TOO = new java.util.HashSet<String>(java.util.Arrays.asList("ghost", "wraith", "banshee", "jiangshi", "aswang", "manananggal", "krasue", "pontianak", "skeleton", "bat"));
    static boolean timeFits(JSONObject mons, String id, boolean night) throws JSONException { return timeFits(mons, id, night, null); }
    static boolean timeFits(JSONObject mons, String id, boolean night, String period) throws JSONException {
        JSONObject m = mons.optJSONObject(id);
        if (m == null) return true;
        if (period != null && !todFits(m, period)) return false;
        if (m.optBoolean("night") || NIGHT_TOO.contains(id)) return night;
        if (m.optBoolean("day")) return !night;
        return true;
    }
    /** Makes a recipe from materials (and coins): items, forged gear or a mount. */
    /** v0.45: forging passives of the bound hybrid: a star element at night, the ground's element, a Blessed or a random effect, armour regen. */
    static void hyForge(JSONObject h, JSONObject g, Random r) throws JSONException {
        JSONArray fx = g.optJSONArray("fx"); if (fx == null) g.put("fx", fx = new JSONArray());
        int rar = Math.max(1, g.optInt("rar"));
        boolean armor = "armor".equals(g.optString("kind"));
        String el = null;
        if (!armor && !g.has("elem") && ctHy2(h, "forgeElem") > 0) el = new String[]{"light", "dark"}[r.nextInt(2)];
        if (!armor && !g.has("elem") && el == null && ctHy2(h, "forgeTerrain") > 0 && CTX != null) el = CTX.optBoolean("water") ? "ice" : CTX.optBoolean("forest") ? "wind" : CTX.optBoolean("sand") || CTX.optBoolean("rock") ? "fire" : CTX.optBoolean("high") ? "thunder" : null;
        if (el != null) { fx.put(genFx("elem:" + el, rar, r)); g.put("elem", el); }
        if (armor && ctHy2(h, "forgeRegen") > 0) fx.put(genFx("regen", rar, r));
        if (ctHy2(h, "forgeBless") > 0) fx.put(genFx(armor ? "stat:hp" : "stat:atk", rar, r));
        if (ctHy2(h, "forgeBonus") > 0 && r.nextDouble() < .5 + ctHy2(h, "forgeBonus")) fx.put(genFx(armor ? "stat:def" : "crit", rar, r));
    }
    static JSONObject craft(Context c, JSONObject h, String rid, int times) throws JSONException {
        JSONObject rc = catalog().optJSONObject("recipes") == null ? null : catalog().getJSONObject("recipes").optJSONObject(rid), items = h.getJSONObject("items");
        if (rc == null) return err("No such recipe");
        String makes = rc.getString("makes");
        times = makes.contains(":") ? 1 : Math.max(1, Math.min(10, times));
        JSONObject needs = rc.getJSONObject("needs");
        for (Iterator<String> k = needs.keys(); k.hasNext(); ) { String m = k.next(); if (items.optInt(m) < needs.getInt(m) * times) return err("You need " + needs.getInt(m) * times + " " + catalog().getJSONObject("shop").getJSONObject(m).getString("name")); }
        if (makes.startsWith("mount:")) { JSONArray ms = h.optJSONArray("mounts"); if (ms != null && has(ms, makes.substring(6))) return err("You already have this mount"); }
        int coins = rc.optInt("coins") * times;
        if (coins > 0 && !Wallet.spend(c, coins, "Crafting")) return err("You need " + coins + " Lumens");
        for (Iterator<String> k = needs.keys(); k.hasNext(); ) { String m = k.next(); items.put(m, items.optInt(m) - needs.getInt(m) * times); }
        JSONObject out = new JSONObject();
        if (makes.startsWith("forge:")) { // a forged piece: Blacksmiths make better ones
            Random r = new SecureRandom();
            int x = r.nextInt(100) + (h.optString("job").equals("smith") ? 25 : 0) + ("legendsmith".equals(h.optString("cls")) ? 10 : 0) + (int) Math.round(ctHy2(h, "forgeGreat") * 100);
            int rar = x >= 118 ? 4 : x >= 95 ? 3 : x >= 65 ? 2 : 1;
            JSONObject g = genGear(h, rar, r, makes.substring(6));
            hyForge(h, g, r); // v0.45: a hybrid's forging passives add an effect
            h.getJSONArray("owned").put(g.getString("id"));
            out.put("made", g.getString("id"));
        } else if (makes.startsWith("mount:")) {
            JSONArray ms = h.optJSONArray("mounts");
            if (ms == null) h.put("mounts", ms = new JSONArray());
            ms.put(makes.substring(6));
            if (h.optString("mount").isEmpty()) h.put("mount", makes.substring(6));
            out.put("mount", makes.substring(6));
        } else if (catalog().getJSONObject("shop").optJSONObject(makes) != null && catalog().getJSONObject("shop").getJSONObject(makes).optString("kind").matches("accessory|weapon|armor")) {
            // v0.37: crafted gear goes with your gear, ready to wear
            if (!has(h.getJSONArray("owned"), makes)) h.getJSONArray("owned").put(makes); else items.put(makes, items.optInt(makes) + 1);
            out.put("item", makes).put("n", 1);
        } else {
            int made = rc.getInt("n") * times + (makes.startsWith("i_") ? (int) Math.round(ctHy2(h, "brew") * times) : 0); // v0.45: a hybrid's brewing passive
            items.put(makes, items.optInt(makes) + made); out.put("item", makes).put("n", made); }
        save(c, h);
        return state(c).put("crafted", out);
    }
    /** A sealed monster grows up: two stages, stronger each time, with a new name. Feeds on rare materials. */
    static JSONObject evolveCard(Context c, JSONObject h, String key) throws JSONException {
        JSONObject cd = cardOf(h, key), items = h.getJSONObject("items");
        if (cd == null) return err("You do not have that card");
        int evo = cd.optInt("evo");
        if (evo >= 2) return err("It has grown all it can");
        int needLv = evo == 0 ? 20 : 40; // v0.37: cards level up now, so evolving waits for the card's level
        if (cd.optInt("lv", 1) < needLv) return err("The card must reach level " + needLv + " first (it is level " + cd.optInt("lv", 1) + ")");
        String[][] need = evo == 0 ? new String[][]{{"m_dust", "2"}, {"m_crystal", "1"}} : new String[][]{{"m_heart", "1"}, {"m_crystal", "2"}};
        int coins = evo == 0 ? 200 : 500;
        for (String[] n : need) if (items.optInt(n[0]) < Integer.parseInt(n[1])) return err("You need " + n[1] + " " + catalog().getJSONObject("shop").getJSONObject(n[0]).getString("name"));
        if (!Wallet.spend(c, coins, "Monster evolution")) return err("You need " + coins + " Lumens");
        for (String[] n : need) items.put(n[0], items.optInt(n[0]) - Integer.parseInt(n[1]));
        cd.put("evo", evo + 1);
        String pasUp = Passives.evolveUp(cd, new SecureRandom()); // v0.48: 5% chance a passive rises a tier
        save(c, h);
        JSONObject evOut = state(c).put("evolved", evo + 1);
        if (pasUp != null) evOut.put("pasUp", pasUp);
        return evOut;
    }

    // ---------- v0.19: real life gameplay and long-term goals ----------
    /* Roads: every stop you arrive at with the alarm becomes a road you travel. Arrivals pay a little more the longer your weekly streak,
       and every 5 arrivals a road boss waits there. Shrines: famous places you visit in person. Passport: a stamp for every land you reach.
       Seasons: two months of season XP and a reward track. The endless tower: one more floor every win, reset each week.
       Titles: earned from all of these, and the one you pick shows to friends. */
    static void tripArrived(Context c, String name, double metres) {
        try {
            JSONObject h = me(c);
            if (!h.has("job") || name == null || name.trim().isEmpty()) return;
            String key = name.trim().toLowerCase(java.util.Locale.ROOT);
            if (key.length() > 60) key = key.substring(0, 60);
            JSONObject roads = h.optJSONObject("roads");
            if (roads == null) h.put("roads", roads = new JSONObject());
            JSONObject r = roads.optJSONObject(key);
            if (r == null) roads.put(key, r = new JSONObject().put("name", name.trim()));
            String wk = week();
            int streak = r.optInt("streak");
            if (!wk.equals(r.optString("week"))) streak = lastWeek().equals(r.optString("week")) ? streak + 1 : 1;
            r.put("n", r.optInt("n") + 1).put("week", wk).put("streak", streak).put("at", System.currentTimeMillis());
            if (r.getInt("n") % 5 == 0) r.put("boss", true); // a road boss waits at the stop
            int bonus = Math.min(60, 5 + streak * 5);
            Wallet.add(c, bonus, "Road to " + name.trim() + " (week " + streak + ")");
            seasonXp(h, 40);
            save(c, h);
        } catch (Exception e) { }
    }
    /** The weather where you are (Open-Meteo, free and without a key), asked at most every 30 minutes. kind: clear, cloudy, fog, rain, storm or snow. */
    private static volatile boolean wxBusy;
    /** v0.77: the page asks through a call it waits on, so the weather is fetched in the background and this answers at
     *  once: the fresh weather, or the last known (marked stale; pending while a fetch runs), or nothing yet. A failed
     *  fetch waits 5 minutes before the next try. Offline (no connection, or Offline mode) nothing is fetched. */
    static JSONObject weather(final Context c, final double lat, final double lon) {
        final SharedPreferences s = p(c);
        JSONObject old;
        try { old = new JSONObject(s.getString("wx", "{}")); } catch (JSONException e) { old = new JSONObject(); }
        long now = System.currentTimeMillis();
        boolean near = Math.abs(old.optDouble("lat") - lat) < .2 && Math.abs(old.optDouble("lon") - lon) < .2;
        if (now - old.optLong("at") < 30 * 60000 && near) return old;
        boolean may = Net.allowed();
        if (may && !wxBusy && now - s.getLong("wxFailAt", 0) > 5 * 60000) {
            wxBusy = true;
            new Thread() { @Override public void run() {
                try { if (weatherFetch(c, lat, lon).has("error")) s.edit().putLong("wxFailAt", System.currentTimeMillis()).apply(); }
                finally { wxBusy = false; }
            } }.start();
        }
        try {
            // the last weather we know, within a few hundred km, is better than none
            if (old.has("kind") && Math.abs(old.optDouble("lat") - lat) < 4 && Math.abs(old.optDouble("lon") - lon) < 4)
                return new JSONObject(old.toString()).put("stale", true).put("pending", wxBusy);
            return new JSONObject().put("kind", "").put("pending", wxBusy).put("error", may ? "loading" : "offline");
        } catch (JSONException e) { return new JSONObject(); }
    }
    /** The weather where you are (Open-Meteo, free and without a key). kind: clear, cloudy, fog, rain, storm or snow. Runs off the page's thread. */
    static JSONObject weatherFetch(Context c, double lat, double lon) {
        SharedPreferences s = p(c);
        try {
            Net.check();
            java.net.HttpURLConnection h = (java.net.HttpURLConnection) new java.net.URL(String.format(java.util.Locale.US,
                    "https://api.open-meteo.com/v1/forecast?latitude=%.3f&longitude=%.3f&current=weather_code,is_day,temperature_2m,cloud_cover,wind_speed_10m,wind_gusts_10m,wind_direction_10m,precipitation", lat, lon)).openConnection();
            h.setConnectTimeout(5000); h.setReadTimeout(5000);
            java.io.InputStream in = h.getInputStream();
            java.io.ByteArrayOutputStream b = new java.io.ByteArrayOutputStream(); byte[] buf = new byte[4096]; int n;
            while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
            in.close();
            JSONObject cur = new JSONObject(b.toString("UTF-8")).getJSONObject("current");
            int code = cur.optInt("weather_code");
            String kind = code >= 95 ? "storm" : (code >= 71 && code <= 77) || code == 85 || code == 86 ? "snow" : (code >= 51 && code <= 67) || (code >= 80 && code <= 82) ? "rain"
                    : code == 45 || code == 48 ? "fog" : code <= 1 ? "clear" : "cloudy";
            double temp = cur.optDouble("temperature_2m"), wind = cur.optDouble("wind_speed_10m", 0), gust = cur.optDouble("wind_gusts_10m", wind), rainMm = cur.optDouble("precipitation", 0);
            if (Double.isNaN(wind)) wind = 0; if (Double.isNaN(gust)) gust = wind; if (Double.isNaN(rainMm)) rainMm = 0;
            String sev = severe(kind, code, temp, wind, gust, rainMm);
            JSONObject out = new JSONObject().put("kind", kind).put("day", cur.optInt("is_day") == 1).put("temp", temp).put("at", System.currentTimeMillis()).put("lat", lat).put("lon", lon)
                    .put("code", code).put("cloud", cur.optInt("cloud_cover", kind.equals("clear") ? 10 : 70)).put("wind", wind).put("gust", gust).put("wdir", cur.optDouble("wind_direction_10m", 90)).put("rain", rainMm)
                    .put("sev", sev).put("cyclone", cycloneName(lat, lon));
            s.edit().putString("wx", out.toString()).commit();
            return out;
        } catch (Exception e) {
            try { return new JSONObject().put("kind", "").put("error", "offline"); } catch (JSONException x) { return new JSONObject(); }
        }
    }
    /** Severe weather from the live readings (km/h, mm in the last hour, degrees C). Thresholds follow common warning levels:
     *  tropical cyclone: gusts of 118 km/h or more with rain or thunder (typhoon/hurricane force); gale: gusts of 75 km/h or more;
     *  blizzard: snow with wind 40+ or gusts 56+; hail: thunderstorm codes 96 and 99; downpour: 7.6 mm or more in an hour;
     *  heat wave: 38 C or more; deep freeze: -15 C or less. Empty when none. */
    static String severe(String kind, int code, double temp, double wind, double gust, double rainMm) {
        boolean wet = kind.equals("rain") || kind.equals("storm");
        if (gust >= 118 && wet) return "cyclone";
        if (kind.equals("snow") && (wind >= 40 || gust >= 56)) return "blizzard";
        if (code == 96 || code == 99) return "hail";
        if (gust >= 75) return "gale";
        if (rainMm >= 7.6) return "downpour";
        if (!Double.isNaN(temp) && temp >= 38) return "heat";
        if (!Double.isNaN(temp) && temp <= -15) return "freeze";
        return "";
    }
    /** What a tropical cyclone is called where you are: typhoon in the north-west Pacific, hurricane in the Atlantic and north-east Pacific, cyclone elsewhere. */
    static String cycloneName(double lat, double lon) {
        if (lat >= 0 && lon >= 100 && lon <= 180) return "Typhoon";
        if (lat >= 0 && lon >= -180 && lon <= -10) return "Hurricane"; // North Atlantic and north-east Pacific
        return "Cyclone";
    }
    static String lastWeek() { Calendar k = Calendar.getInstance(); k.setFirstDayOfWeek(Calendar.MONDAY); k.setMinimalDaysInFirstWeek(4); k.add(Calendar.DATE, -7); return k.get(Calendar.YEAR) + "w" + k.get(Calendar.WEEK_OF_YEAR); }

    // seasons: January-February, March-April, and so on
    static String seasonId() { Calendar k = Calendar.getInstance(); return k.get(Calendar.YEAR) + "s" + (k.get(Calendar.MONTH) / 2 + 1); }
    static final String[] SEASON_NAMES = {"Season of Frost", "Season of Blossoms", "Season of Sun", "Season of Storms", "Season of Harvest", "Season of Embers"};
    static final int SEASON_TIER_XP = 150, SEASON_TIERS = 30;
    static JSONObject season(JSONObject h) throws JSONException {
        JSONObject s = h.optJSONObject("season");
        if (s == null || !seasonId().equals(s.optString("id"))) {
            if (s != null && s.optInt("xp") >= SEASON_TIER_XP * SEASON_TIERS) addTitle(h, s.optString("name") + " Champion");
            h.put("season", s = new JSONObject().put("id", seasonId()).put("xp", 0).put("claimed", new JSONArray())
                    .put("name", SEASON_NAMES[Calendar.getInstance().get(Calendar.MONTH) / 2]));
        }
        return s;
    }
    static void seasonXp(JSONObject h, int n) throws JSONException { JSONObject s = season(h); s.put("xp", s.optInt("xp") + n); }
    /** What tier t of the season pays. */
    static JSONObject seasonReward(int t) throws JSONException {
        if (t % 10 == 0) return new JSONObject().put("items", new JSONObject().put(t == 30 ? "i_appseal" : "i_smithseal", 1).put("i_wbox", 1)).put("coins", 300 * t / 10);
        if (t % 5 == 0) return new JSONObject().put("items", new JSONObject().put(t % 2 == 0 ? "i_abox" : "i_wbox", 1));
        String[] mats = {"m_ore", "m_crystal", "m_dust", "i_seal2", "i_hipotion", "i_dkey", "i_qstone", "m_heart"};
        if (t % 3 == 0) return new JSONObject().put("items", new JSONObject().put(mats[(t / 3) % mats.length], t > 20 ? 2 : 1));
        return new JSONObject().put("coins", 50 + t * 10);
    }

    static void addTitle(JSONObject h, String t) throws JSONException {
        JSONArray ts = h.optJSONArray("titles");
        if (ts == null) h.put("titles", ts = new JSONArray());
        if (!has(ts, t)) { ts.put(t); h.put("newTitle", t); JSONObject ta = h.optJSONObject("titleAt"); if (ta == null) h.put("titleAt", ta = new JSONObject()); ta.put(t, System.currentTimeMillis()); }
    }
    /** Titles from what you have done: distance walked and travelled, shrines, lands, roads and the tower. */
    static void checkTitles(Context c, JSONObject h) throws JSONException {
        long km = Wallet.kmTotal(c), steps = Steps.total(c);
        int[] kms = {10, 50, 100, 250, 500, 1000};
        String[] kmT = {"Commuter", "Road Regular", "Hundred-Kilometer Traveler", "Long Hauler", "Voyager", "Thousand-Kilometer Legend"};
        for (int i = 0; i < kms.length; i++) if (km >= kms[i]) addTitle(h, kmT[i]);
        long[] st = {50000, 250000, 1000000, 5000000};
        String[] stT = {"Wanderer", "Trailblazer", "Million-Step Walker", "Pilgrim of the Roads"};
        for (int i = 0; i < st.length; i++) if (steps >= st[i]) addTitle(h, stT[i]);
        int shrines = h.optJSONObject("shrines") == null ? 0 : h.getJSONObject("shrines").length();
        if (shrines >= 1) addTitle(h, "Shrine Visitor"); if (shrines >= 10) addTitle(h, "Pilgrim"); if (shrines >= 30) addTitle(h, "Keeper of Shrines");
        int lands = h.optJSONObject("passport") == null ? 0 : h.getJSONObject("passport").length();
        if (lands >= 2) addTitle(h, "Traveler"); if (lands >= 5) addTitle(h, "Globetrotter"); if (lands >= 10) addTitle(h, "World Walker");
        JSONObject roads = h.optJSONObject("roads");
        if (roads != null) for (Iterator<String> k = roads.keys(); k.hasNext(); ) { JSONObject r = roads.getJSONObject(k.next()); if (r.optInt("streak") >= 4) addTitle(h, "Road Warrior"); if (r.optInt("n") >= 50) addTitle(h, "Master of the Daily Road"); }
        JSONObject tw = h.optJSONObject("tower");
        if (tw != null) { if (tw.optInt("best") >= 10) addTitle(h, "Tower Climber"); if (tw.optInt("best") >= 30) addTitle(h, "Tower Lord"); }
        if (h.optJSONArray("owned") != null) for (String[] g : GODS) if (has(h.getJSONArray("owned"), g[0])) addTitle(h, "Chosen of the Gods");
    }
    /** Distance milestones pay once: a reward for every 50 km travelled, and every 100,000 steps. */
    static void milestones(Context c, JSONObject h) throws JSONException {
        long km = Wallet.kmTotal(c), steps = Steps.total(c);
        int kmDone = h.optInt("kmPaid"), stDone = h.optInt("stPaid");
        while ((kmDone + 1) * 50 <= km) { kmDone++; Wallet.add(c, 200, "Travelled " + kmDone * 50 + " km"); JSONObject it = h.getJSONObject("items"); it.put("i_wbox", it.optInt("i_wbox") + 1); }
        while ((stDone + 1) * 100000L <= steps) { stDone++; Wallet.add(c, 150, "Walked " + (stDone * 100) + ",000 steps"); JSONObject it = h.getJSONObject("items"); it.put("m_crystal", it.optInt("m_crystal") + 1); }
        h.put("kmPaid", kmDone).put("stPaid", stDone);
    }

    /** Every 5 shrines, +1% to everything (up to +10%). */
    static double shrineBonus(JSONObject h) { JSONObject s = h.optJSONObject("shrines"); return s == null ? 0 : Math.min(.10, s.length() / 5 * .01); }

    static JSONObject lifeAction(Context c, JSONObject h, String action, JSONObject a) throws JSONException {
        if (action.equals("shrine")) { // a famous place, visited in person: once each
            String key = a.optString("key"), name = cut(a.optString("name"), 50);
            if (key.isEmpty() || name.isEmpty()) return err("?");
            if (a.optBoolean("spirit") || a.optBoolean("roam")) return err("Visit shrines in person");
            if (far(c, a.optDouble("lat"), a.optDouble("lon"), 120) > 0) return err("Walk to the shrine first");
            JSONObject sh = h.optJSONObject("shrines");
            if (sh == null) h.put("shrines", sh = new JSONObject());
            if (sh.has(key)) return err("You already prayed here");
            sh.put(key, new JSONObject().put("name", name).put("at", System.currentTimeMillis()).put("region", region(a.optDouble("lat"), a.optDouble("lon"))));
            Wallet.add(c, 50, "Shrine: " + name);
            seasonXp(h, 60); checkTitles(c, h);
            save(c, h);
            return state(c).put("shrine", new JSONObject().put("name", name).put("n", sh.length()).put("bonus", shrineBonus(h)));
        }
        if (action.equals("title")) { String t = a.optString("t"); if (!t.isEmpty() && (h.optJSONArray("titles") == null || !has(h.getJSONArray("titles"), t))) return err("?"); h.put("title", t); h.remove("newTitle"); save(c, h); return state(c); }
        if (action.equals("titleseen")) { h.remove("newTitle"); save(c, h); return state(c); }
        if (action.equals("seasonclaim")) {
            JSONObject s = season(h); int t = a.optInt("tier");
            if (t < 1 || t > SEASON_TIERS || s.optInt("xp") < t * SEASON_TIER_XP) return err("Not reached yet");
            if (has(s.getJSONArray("claimed"), String.valueOf(t))) return err("Already claimed");
            s.getJSONArray("claimed").put(String.valueOf(t));
            JSONObject rw = seasonReward(t), items = h.getJSONObject("items"), ri = rw.optJSONObject("items");
            if (ri != null) for (Iterator<String> k = ri.keys(); k.hasNext(); ) { String id = k.next(); items.put(id, items.optInt(id) + ri.getInt(id)); }
            if (rw.optInt("coins") > 0) Wallet.add(c, rw.getInt("coins"), s.optString("name") + " tier " + t);
            if (t == SEASON_TIERS) addTitle(h, s.optString("name") + " Champion");
            save(c, h);
            return state(c).put("reward", rw);
        }
        if (action.equals("roadboss")) { // the boss of one of your roads: at the stop itself or on the way
            JSONObject roads = h.optJSONObject("roads"), r = roads == null ? null : roads.optJSONObject(a.optString("key"));
            if (r == null || !r.optBoolean("boss")) return err("No road boss there yet");
            JSONObject mons = catalog().getJSONObject("monsters");
            Random rr = new SecureRandom();
            String rarea = new String[]{"wild", "town", "spirit", "sea"}[Math.abs(a.optString("key").hashCode()) % 4];
            java.util.List<String> pool = pool(rarea, "");
            String best = pool.get(0); for (String id : pool) if (mons.getJSONObject(id).getInt("hp") > mons.getJSONObject(best).getInt("hp")) best = id;
            int lv = level(h.optInt("xp")) + 2 + Math.min(10, r.optInt("streak"));
            JSONObject b = foe(mons, best, lv, rr);
            b.put("hp", b.getInt("hp") * 4).put("atk", (int) (b.getInt("atk") * 1.3)).put("sh", b.getInt("sh") + 2).put("boss", true).put("roadboss", a.optString("key"))
                    .put("name", "Warden of " + cut(r.optString("name"), 20));
            JSONArray foes = new JSONArray().put(b);
            return start(c, h, foes, rarea, "road", null, rr);
        }
        if (action.equals("tower")) { // the endless tower: this week's floor, one fight per floor
            JSONObject tw = h.optJSONObject("tower");
            if (tw == null || !week().equals(tw.optString("week"))) h.put("tower", tw = new JSONObject().put("week", week()).put("floor", 1).put("best", tw == null ? 0 : tw.optInt("allBest")).put("allBest", tw == null ? 0 : tw.optInt("allBest")));
            int fl = tw.getInt("floor");
            JSONObject mons = catalog().getJSONObject("monsters");
            Random rr = new SecureRandom();
            String[] areas = {"wild", "town", "spirit", "sea"};
            java.util.List<String> pool = pool(areas[(fl / 5) % 4], "");
            int lv = Math.max(1, level(h.optInt("xp")) - 2 + fl / 2), n = Math.min(4, 1 + fl / 4);
            JSONArray foes = new JSONArray();
            if (fl % 10 == 0) { // every tenth floor: a floor boss
                String best = pool.get(0); for (String id : pool) if (mons.getJSONObject(id).getInt("hp") > mons.getJSONObject(best).getInt("hp")) best = id;
                JSONObject b = foe(mons, best, lv + 3, rr); b.put("hp", b.getInt("hp") * 4).put("boss", true).put("name", "Tower Lord " + b.getString("name")).put("tower", fl);
                foes.put(b);
            } else for (int i = 0; i < n; i++) foes.put(variant(foe(mons, pick(pool, rr), lv, rr), rr.nextInt(100) < 5 + fl ? 1 : 0).put("tower", fl));
            save(c, h);
            return start(c, h, foes, areas[(fl / 5) % 4], "tower", null, rr);
        }
        return err("?");
    }

    /** What each hero class keeps for itself: its level, skill tree, ascended class and mastery. */
    static final String[] ATTR_STATS = {"hp", "sp", "atk", "mag", "def", "mdef", "spd"};
    static final double ATTR_STEP = .02;
    static final String[] JOB_OWN = {"xp", "tree", "attr", "cls", "ascBase", "mastery", "evolved", "rank", "rankBase", "legTries", "legDay", "legend", "god"};
    /** Each class's dexterity at level 1: more of it, more often you dodge. */
    static int dexOf(String job) {
        switch (job) {
            case "thief": return 16; case "archer": return 15; case "vampire": return 13; case "gunner": return 12; case "tamer": return 11;
            case "business": case "apothecary": return 10; case "merchant": return 9; case "cleric": return 8; case "smith": return 6;
            case "cartographer": return 15; case "bard": return 13; case "wayfarer": case "chronomancer": return 12; case "guardian": case "geomancer": return 6; default: return 7;
        }
    }
    /** The starter pack: once for every hero, old and new. */
    static boolean starterPack(JSONObject h) throws JSONException {
        if (h.optBoolean("pack")) return false;
        JSONObject items = h.getJSONObject("items");
        // v0.52: a richer first gift (was 5 Potions, 2 Ethers, 5 Seals, 1 Great Seal, 6 Ore, 1 Weapon Box, 1 Armor Box)
        String[][] pack = {{"i_potion", "10"}, {"i_hipotion", "3"}, {"i_ether", "5"}, {"i_seal", "10"}, {"i_seal2", "3"}, {"m_ore", "12"}, {"i_wbox", "2"}, {"i_abox", "2"}, {"i_dkey", "1"}};
        for (String[] p : pack) items.put(p[0], items.optInt(p[0]) + Integer.parseInt(p[1]));
        h.put("pack", true).put("packNew", true).put("packCoins", STARTER_COINS);
        return true;
    }
    static final int STARTER_COINS = 1000;
    /** v0.37: a welcome gift of two random trinkets, once for every hero, old and new. Shop trinkets only (no rare finds). */
    static boolean welcomeTrinkets(JSONObject h) throws JSONException {
        if (h.optBoolean("welcomeGift") || h.optString("job").isEmpty()) return false;
        JSONObject shop = catalog().getJSONObject("shop"); JSONArray owned = h.getJSONArray("owned");
        java.util.List<String> pool = new java.util.ArrayList<String>();
        for (Iterator<String> i = shop.keys(); i.hasNext(); ) {
            String k = i.next(); JSONObject it = shop.getJSONObject(k);
            if ("accessory".equals(it.optString("kind")) && it.optInt("price") > 0 && it.optInt("rar") <= 1 && !has(owned, k)) pool.add(k);
        }
        java.util.Collections.shuffle(pool, new SecureRandom());
        JSONArray got = new JSONArray();
        for (int i = 0; i < Math.min(3, pool.size()); i++) { owned.put(pool.get(i)); got.put(pool.get(i)); } // v0.52: three trinkets (was two)
        h.put("welcomeGift", true).put("welcomeNew", got);
        return true;
    }
    /** Opens a Weapon Box or Armor Box: a new generated piece, Uncommon to Unique. */
    static JSONObject openBox(Context c, JSONObject h, String id) throws JSONException {
        JSONObject it = catalog().getJSONObject("shop").optJSONObject(id), items = h.getJSONObject("items");
        if (it == null || !it.has("box") || items.optInt(id) <= 0) return err("You have no box like that");
        items.put(id, items.optInt(id) - 1);
        Random r = new SecureRandom();
        int x = r.nextInt(100), rar = x < 50 ? 1 : x < 85 ? 2 : 3;
        if (it.getString("box").equals("trinket")) { // v0.58: a trinket you do not have yet (Common to Unique)
            JSONObject shop = catalog().getJSONObject("shop"); java.util.List<String> pool = new java.util.ArrayList<String>();
            for (int tries = 0; tries < 3 && pool.isEmpty(); tries++, rar = Math.max(1, rar - 1))
                for (Iterator<String> k = shop.keys(); k.hasNext(); ) { String q = k.next(); JSONObject a2 = shop.getJSONObject(q);
                    if ("accessory".equals(a2.optString("kind")) && a2.optInt("rar") == rar && !a2.has("box") && !has(h.getJSONArray("owned"), q)) pool.add(q); }
            if (pool.isEmpty()) { items.put(id, items.optInt(id) + 1); return err("You already have every trinket this box could hold"); }
            java.util.Collections.sort(pool); String q = pool.get(r.nextInt(pool.size()));
            h.getJSONArray("owned").put(q); save(c, h);
            return state(c).put("opened", q);
        }
        JSONObject g = genGear(h, rar, r, it.getString("box"));
        h.getJSONArray("owned").put(g.getString("id"));
        save(c, h);
        return state(c).put("opened", g.getString("id"));
    }

    /** A node of a job's skill tree. */
    static JSONObject node(String job, String id) throws JSONException {
        JSONArray ns = catalog().getJSONObject("trees").getJSONObject(job).getJSONArray("nodes");
        for (int i = 0; i < ns.length(); i++) if (ns.getJSONObject(i).getString("id").equals(id)) return ns.getJSONObject(i);
        return null;
    }

    static final int EVOLVE_USES = 20, ALLY_ASC = 30, ASC_LEVEL = 30, ASC_WINS = 15, BASE_LEVEL = 10, LEG_LEVEL = 60, PINNACLE_LEVEL = 100;

    private static void take(JSONObject h, String id, int n) throws JSONException {
        JSONObject items = h.getJSONObject("items");
        items.put(id, Math.max(0, items.optInt(id) - n));
    }

    /** The ascension quest from level 10: win 15 battles and beat a boss after it starts, and bring a Monster Heart and 2 Mana Crystals. */
    static JSONObject ascension(Context c, JSONObject h) throws JSONException {
        int lv = level(h.optInt("xp"));
        JSONObject q = new JSONObject().put("level", ASC_LEVEL).put("open", lv >= ASC_LEVEL).put("ascended", h.has("cls"));
        if (h.has("cls") || h.optInt("rank", 1) < 1) return q; // v0.73: counts from the full class rank on, before level 30
        JSONObject base = h.optJSONObject("ascBase");
        if (base == null) { base = new JSONObject().put("wins", h.optInt("wins")).put("boss", h.optInt("bossWins")); h.put("ascBase", base); save(c, h); }
        JSONObject items = h.getJSONObject("items");
        int wins = Math.min(ASC_WINS, h.optInt("wins") - base.optInt("wins")), boss = Math.min(1, h.optInt("bossWins") - base.optInt("boss"));
        int heart = Math.min(1, items.optInt("m_heart")), crystal = Math.min(2, items.optInt("m_crystal"));
        if (!base.has("stepsAt")) { base.put("stepsAt", measure(c, h, "steps")).put("tripsAt", measure(c, h, "trips")).put("shrinesAt", measure(c, h, "shrines")); save(c, h); }
        long st0 = Math.min(50000, measure(c, h, "steps") - base.optLong("stepsAt")), tr0 = Math.min(10, measure(c, h, "trips") - base.optLong("tripsAt")), sh0 = Math.min(3, measure(c, h, "shrines") - base.optLong("shrinesAt"));
        boolean irl = st0 >= 50000 && tr0 >= 10 && sh0 >= 3;
        q.put("steps", new JSONArray()
                .put(new JSONObject().put("t", "Walk 50,000 steps").put("n", st0).put("need", 50000))
                .put(new JSONObject().put("t", "Arrive on 10 trips with the alarm").put("n", tr0).put("need", 10))
                .put(new JSONObject().put("t", "Pray at 3 shrines").put("n", sh0).put("need", 3))
                .put(new JSONObject().put("t", "Win " + ASC_WINS + " battles").put("n", wins).put("need", ASC_WINS))
                .put(new JSONObject().put("t", "Defeat a boss").put("n", boss).put("need", 1))
                .put(new JSONObject().put("t", "Bring a Monster Heart").put("n", heart).put("need", 1))
                .put(new JSONObject().put("t", "Bring 2 Mana Crystals").put("n", crystal).put("need", 2)));
        boolean ver = trialStep(c, h, base, q.getJSONArray("steps"), 10); // v0.45: the pure or the hybrid version of the Master trial
        return q.put("done", lv >= ASC_LEVEL && irl && wins >= ASC_WINS && boss >= 1 && heart >= 1 && crystal >= 2 && ver).put("version", trialVer(h)).put("early", lv < ASC_LEVEL);
    }
    /** v0.45: which version of a trial you are on: "hybrid" while a hybrid line is open (Bonded Path), "pure" otherwise; null with the class tree off. */
    static String trialVer(JSONObject h) {
        if (!ctLive(h)) return null;
        JSONObject sum = h.optJSONObject("cs2").optJSONObject("sum"), hy = sum.optJSONObject("hy");
        return hy != null && hy.optBoolean("sig") && !sum.optString("title").isEmpty() ? "hybrid" : "pure";
    }
    /** v0.45: the trial's own step: battles won as a pure class, or won using the hybrid's skills. True when done (or the tree is off). */
    static boolean trialStep(Context c, JSONObject h, JSONObject base, JSONArray steps, int need) throws JSONException {
        String v = trialVer(h); if (v == null) return true;
        if (!base.has("hyAt")) { base.put("hyAt", h.optInt("trialHy")).put("pureAt", h.optInt("trialPure")); save(c, h); }
        String job = catalog().getJSONObject("jobs").getJSONObject(h.getString("job")).getString("name");
        int n = v.equals("hybrid") ? h.optInt("trialHy") - base.optInt("hyAt") : h.optInt("trialPure") - base.optInt("pureAt");
        String t = v.equals("hybrid") ? "Win " + need + " battles using " + h.getJSONObject("cs2").getJSONObject("sum").optString("title") + " skills" : "Win " + need + " battles as a pure " + job;
        steps.put(new JSONObject().put("t", t).put("n", Math.max(0, Math.min(need, n))).put("need", need));
        return n >= need;
    }
    /** v0.45: each recruit's two hybrids (plan, Recruits): id, hybrid A pair and name, hybrid B pair and name. */
    static final String[][] RECRUIT_HY = {
            {"brom", "W|C", "Paladin", "W|ME", "Guild Master"},
            {"kaya", "W|AR", "Warden", "W|TA", "Beastrider"},
            {"garran", "W|GD", "Vanguard", "W|AP", "Battle Medic"},
            {"hob", "W|BS", "Forge Knight", "W|GU", "Gunblade"},
            {"dayang", "W|M", "Spellblade", "W|T", "Swashbuckler"},
            {"sela", "M|C", "Sage", "AR|M", "Windwalker"},
            {"oswin", "BS|M", "Runesmith", "M|ME", "Enchanter"},
            {"morwen", "VA|M", "Warlock", "SG|M", "Astromancer"},
            {"tala", "AR|M", "Windwalker", "T|M", "Illusionist"},
            {"lira", "AR|T", "Sniper", "T|TA", "Trapper"},
            {"mira", "T|AP", "Assassin", "T|VA", "Nightlord"},
            {"pip", "T|ME", "Smuggler", "W|T", "Swashbuckler"},
            {"cedric", "T|BA", "Con Artist", "T|C", "Inquisitor"},
            {"tomas", "C|PI", "Monk", "C|AP", "Hospitaller"},
            {"ilse", "C|TA", "Druid", "C|ME", "Patron"},
            {"aveline", "W|C", "Paladin", "AR|C", "Lightbringer"},
            {"lumi", "AR|C", "Lightbringer", "GU|C", "Exorcist"},
            {"rosalind", "M|C", "Sage", "C|ME", "Patron"},
            {"hana", "AR|TA", "Falconer", "W|AR", "Warden"},
            {"vlad", "VA|BA", "Aristocrat", "VA|M", "Warlock"},
            {"ruka", "AP|TA", "Shaman", "AR|TA", "Falconer"},
            {"goldie", "TA|ME", "Caravaneer", "AP|ME", "Elixir Merchant"},
            {"fenna", "C|AP", "Hospitaller", "M|AP", "Hexer"},
            {"jax", "GU|AR", "Marksman", "GU|CA", "Bounty Hunter"}};
    static String[] recruitHy(String id) { for (String[] r : RECRUIT_HY) if (r[0].equals(id)) return r; return null; }
    /** v0.45: a recruit's branch points (toward its two hybrids): from Lv 12, one every 2 levels, up to 20. Auto follows the recruit's leaning. */
    static int[] recruitBranch(JSONObject h, String id, int rlv) {
        int pts = Math.max(0, Math.min(20, (rlv - 10) / 2)), a;
        JSONObject set = h.optJSONObject("rbr");
        if (set != null && set.has(id)) a = Math.max(0, Math.min(pts, set.optInt(id)));
        else { boolean leanA = Math.abs(id.hashCode()) % 3 != 0; a = leanA ? (pts * 3 + 4) / 5 : pts * 2 / 5; }
        return new int[]{a, pts - a, pts, set != null && set.has(id) ? 1 : 0};
    }
    /** v0.45: each job's pure Master class (its pure path in the class tree). */
    static final String[][] PURE_CLS = {{"warrior", "dragoon"}, {"mage", "archmage"}, {"thief", "ninja"}, {"cleric", "saint"}, {"archer", "rangerlord"}, {"vampire", "nosferatu"},
            {"tamer", "beastlord"}, {"merchant", "tycoon"}, {"apothecary", "alchemist"}, {"gunner", "deadeye"}, {"business", "ceo"}, {"smith", "legendsmith"},
            {"guardian", "sentinel"}, {"cartographer", "pathfinder"}, {"wayfarer", "roadmaster"}, {"stargazer", "astrologer"}, {"geomancer", "earthshaper"},
            {"chronomancer", "timeweaver"}, {"hermit", "ascetic"}, {"pilgrim", "devotee"}, {"bard", "troubadour"}};
    /** v0.45: the 9 Wave 2 classes have no old skill tree: the class tree is always on for them. */
    static boolean wave2(String job) { return job != null && job.matches("guardian|cartographer|wayfarer|stargazer|geomancer|chronomancer|hermit|pilgrim|bard"); }

    /** Once a day: coins (more for each day in a row, up to a week), a Potion, an Ether and 2 Spirit Elixirs. */
    private static JSONObject daily(Context c, JSONObject h) throws JSONException {
        String today = day();
        if (today.equals(h.optString("dailyDay"))) return state(c).put("daily", new JSONObject().put("done", true));
        Calendar k = Calendar.getInstance(); k.add(Calendar.DAY_OF_YEAR, -1);
        int streak = Steps.day(k.getTimeInMillis()).equals(h.optString("dailyDay")) ? h.optInt("streak") + 1 : 1;
        int coins = 20 + 5 * Math.min(6, streak - 1);
        JSONObject items = h.getJSONObject("items");
        items.put("i_potion", items.optInt("i_potion") + 1).put("i_ether", items.optInt("i_ether") + 1).put("i_spirit", items.optInt("i_spirit") + 2);
        h.put("dailyDay", today).put("streak", streak);
        save(c, h);
        Wallet.add(c, coins, "Daily reward");
        return state(c).put("daily", new JSONObject().put("coins", coins).put("streak", streak)
                .put("items", new JSONObject().put("i_potion", 1).put("i_ether", 1).put("i_spirit", 2)));
    }

    /** Walking with the on-screen controls: anywhere within 1 km of where you really are. off: back to your real place. */
    private static JSONObject roam(Context c, JSONObject a) throws JSONException {
        SharedPreferences s = p(c);
        if (a.optBoolean("off")) { s.edit().remove("roam").remove("roamFar").commit(); return state(c); }
        double la = a.optDouble("lat", Double.NaN), lo = a.optDouble("lon", Double.NaN);
        Location here = TripService.lastKnown(c);
        if (here == null) return err("Finding where you are…");
        if (Double.isNaN(la) || Double.isNaN(lo)) return err("?");
        float[] d = new float[1];
        Location.distanceBetween(here.getLatitude(), here.getLongitude(), la, lo, d);
        int range = ROAM_M; // a mount carries you farther
        try { JSONObject h = me(c), mt = catalog().optJSONObject("mounts") == null ? null : catalog().getJSONObject("mounts").optJSONObject(h.optString("mount")); if (mt != null) range = Math.max(ROAM_M, mt.optInt("range", ROAM_M)); } catch (JSONException e) {}
        try { // v0.31: a vehicle carries you farther still
            String[] v = vehicleOf(a.optString("veh").equals("train") ? "train" : me(c).optString("ride"));
            if (v != null) range = Math.max(range, Integer.parseInt(v[4]));
            if (!a.optString("veh").equals("train")) range = Math.max(range, s.getInt("roamFar", 0)); // after a train ride you may walk about where it left you
        } catch (Exception e) { }
        if (d[0] > range + Math.min(here.getAccuracy(), 50)) return err("You can go up to " + (range >= 1000 ? (range / 1000.0 + " km").replace(".0 ", " ") : range + " m") + " from where you are");
        s.edit().putString("roam", new JSONObject().put("lat", la).put("lon", lo).put("at", System.currentTimeMillis()).toString()).commit();
        return state(c);
    }

    static final int ROAM_M = 10000;
    static long lastStepSample = 0;

    // ---------- v0.31: the idle auto-battler ----------
    static final long IDLE_GAP = 5 * 60000L, IDLE_MAX = 8 * 3600000L, IDLE_FIGHT = 5 * 60000L;
    /** The page says "I am here" every minute while you play. A gap of 5 minutes or more (away, idle, or the app closed)
        was spent auto-battling: one fight every 5 minutes, up to 8 hours (v0.41: small XP, plus coins and materials). */
    static JSONObject idle(Context c, JSONObject h) throws JSONException {
        long now = System.currentTimeMillis(), seen = h.optLong("seen", 0);
        JSONObject got = new JSONObject();
        h.put("seen", now);
        if (seen > 0 && now - seen >= IDLE_GAP) {
            long gap = Math.min(IDLE_MAX, now - seen);
            int fights = (int) (gap / IDLE_FIGHT), lv = level(h.optInt("xp"));
            if (fights > 0) {
                // v0.41: much less XP (a third of one foe per fight, half after the first 2 hours), none while a class change waits; plus coins, materials and potions
                int full = Math.min(fights, 24), per = Math.max(1, (5 + lv * 4) / 3);
                int xp = full * per + (fights - full) * per / 2;
                boolean capped = xpHalved(c, h); if (capped) xp = 0;
                double px = potSum(h, "xp"); if (px > 0) xp = (int) Math.round(xp * (1 + px));
                java.util.Random rnd = new java.util.Random();
                int coins = 0; JSONObject loot = new JSONObject(), items = h.getJSONObject("items");
                String[] mats = {"m_ore", "m_gel", "m_fang", "m_feather", "m_dust", "m_bone", "m_silk", "m_scale"};
                for (int i = 0; i < fights; i++) {
                    coins += 1 + lv / 6 + rnd.nextInt(2);
                    String g = null; double r = rnd.nextDouble();
                    if (r < .03) g = "m_crystal"; else if (r < .08) g = "i_potion"; else if (r < .28) g = mats[rnd.nextInt(mats.length)];
                    if (g != null) { loot.put(g, loot.optInt(g) + 1); items.put(g, items.optInt(g) + 1); }
                }
                if (coins > 0) Wallet.add(c, coins, "Auto-battles");
                java.util.List<String> sdl = SupCards.idleDrops(h, fights, c); if (!sdl.isEmpty()) got.put("supDrops", new JSONArray(sdl)); // v0.47
                h.put("xp", h.optInt("xp") + xp).put("idleWins", h.optInt("idleWins") + fights);
                int lv2 = level(h.optInt("xp"));
                if (lv2 > lv) { JSONObject ns = stats(h); h.put("cur", new JSONObject().put("hp", ns.getInt("hp")).put("sp", ns.getInt("sp")).put("at", now)); }
                got.put("coins", coins).put("loot", loot).put("capped", capped);
                got.put("fights", fights).put("xp", xp).put("mins", gap / 60000).put("lvFrom", lv).put("lvTo", lv2);
            }
        }
        save(c, h);
        return state(c).put("idle", got);
    }

    // ---------- v0.31: vehicles ----------
    /** id, name, level needed, price, how far from where you really are it takes you (m). */
    static final String[][] VEHICLES = {{"car", "Car", "5", "800", "30000"}, {"boat", "Boat", "10", "1500", "30000"}, {"train", "Train Pass", "15", "2000", "60000"}, {"plane", "Plane", "25", "5000", "80000"}};
    static String[] vehicleOf(String id) { for (String[] v : VEHICLES) if (v[0].equals(id)) return v; return null; }
    /** v0.33: teach a skill you learned from a tome, scroll or manual to one of your adventurers, for half the book's price. */
    static JSONObject teach(Context c, JSONObject h, JSONObject a) throws JSONException {
        String skill = a.optString("skill"), who = a.optString("who");
        if (!has(h.getJSONArray("spells"), skill)) return err("Learn it from its book first");
        JSONObject book = null; JSONObject shop = catalog().getJSONObject("shop");
        for (Iterator<String> i = shop.keys(); i.hasNext(); ) { JSONObject it = shop.getJSONObject(i.next()); if ("tome".equals(it.optString("kind")) && skill.equals(it.optString("spell"))) { book = it; break; } }
        if (book == null) return err("That skill cannot be taught");
        JSONObject rs = recruitsState(c, h);
        if (!rs.has(who)) return err("No such adventurer");
        JSONObject tg = h.optJSONObject("taught"); if (tg == null) h.put("taught", tg = new JSONObject());
        JSONArray tl = tg.optJSONArray(who); if (tl == null) tg.put(who, tl = new JSONArray());
        if (has(tl, skill)) return err("They already know it");
        if (tl.length() >= 4) return err("They can learn at most 4 skills from books");
        int price = Math.max(10, book.optInt("price") / 2);
        if (!Wallet.spend(c, price, "Teaching " + book.optString("name"))) return err("Teaching costs " + price + " Lumens");
        tl.put(skill); save(c, h);
        return state(c);
    }

    static JSONObject vehicle(Context c, JSONObject h, JSONObject a) throws JSONException {
        String id = a.optString("id"), op = a.optString("op", "ride");
        JSONArray own = h.optJSONArray("vehs");
        if (own == null) h.put("vehs", own = new JSONArray());
        if (id.isEmpty()) { h.put("ride", ""); save(c, h); return state(c); }
        String[] v = vehicleOf(id);
        if (v == null) return err("No such vehicle");
        if (op.equals("buy")) {
            if (has(own, id)) return err("You already have it");
            if (level(h.optInt("xp")) < Integer.parseInt(v[2])) return err("Reach level " + v[2] + " first");
            if (!Wallet.spend(c, Integer.parseInt(v[3]), v[1])) return err("You need " + v[3] + " Lumens");
            own.put(id);
            if (!id.equals("train")) h.put("ride", id);
        } else if (op.equals("train")) { // a ride to a town: pay the fare and you are there
            if (!has(own, "train")) return err("Get a Train Pass first");
            int km = Math.max(1, Math.min(50, a.optInt("km"))), fare = 10 + km * 2;
            if (!Wallet.spend(c, fare, "Train fare")) return err("The fare is " + fare + " Lumens");
            JSONObject r = roam(c, new JSONObject().put("lat", a.optDouble("lat")).put("lon", a.optDouble("lon")).put("veh", "train"));
            if (r.has("error")) Wallet.refund(c, fare);
            else p(c).edit().putInt("roamFar", km * 1000 + 3000).commit();
            return r.put("fare", fare);
        } else {
            if (!has(own, id)) return err("Get the " + v[1] + " first");
            if (id.equals("train")) return err("Take the train from the Travel menu");
            h.put("ride", id);
        }
        save(c, h);
        return state(c);
    } // v0.28: towns are safe, so you can walk 10 km with the pad

    /** The place you walked to with the controls, if it is still within 1 km of where you really are. */
    static JSONObject roamNow(Context c) {
        try {
            String r = p(c).getString("roam", null);
            if (r == null) return null;
            JSONObject o = new JSONObject(r);
            if (System.currentTimeMillis() - o.optLong("at") > 30 * 60_000L) return null;
            Location here = TripService.lastKnown(c);
            if (here == null) return null;
            float[] d = new float[1];
            Location.distanceBetween(here.getLatitude(), here.getLongitude(), o.getDouble("lat"), o.getDouble("lon"), d);
            return d[0] <= 83000 + Math.min(here.getAccuracy(), 50) ? o : null; // the farthest a plane carries you (80 km)
        } catch (JSONException e) { return null; }
    }

    // ---------- v0.27: the class ladder: Amateur, class, Advanced (the ascension), Legendary, and a hidden god ----------
    // ---------- v0.28: monster tiers by the strength of their legend, and levels set by where they roam ----------
    static final String[] TIER_LIST = {
        "1:slime gleam rat bee bat vampbat sprite mushroom crab jelly kobold imp goblin duwende leprechaun domovoi monaciello toyol saci jackalope dropbear frogprince",
        "2:wolf boar octo bandit skeleton spider beetle orc cultist drowned ghost wisp lantern mimic armor bomb shriek tortoise hawk seahorse golemite angler frostjelly icewolf thornbriar kappa tiyanak sigbin redcap orangminyak tokoloshe nahual yowie bigfoot elcoco orco cait goldmimic sagewisp",
        "3:tikbalang aswang manananggal kapre sirena pontianak krasue kitsune gumiho oni yukionna tengu jorogumo jiangshi dokkaebi banshee kelpie nykur troll leshy erlking blackshuck lougarou gevaudan chupacabra llorona wendigo mummy ogre golem cockatrice bazyliszek harpy minotaur cyclops gargoyle wraith mirror boneknight wight necro nightmare vetala sasabonsam curupira boitata bunyip mada cuelebre yulecat bigbadwolf candywitch beanstalk snowguard ratking webqueen bandking sandworm",
        "4:hydra chimera rakshasa naga babayaga krampus tarasque lich titan wraithlord dragon sunbird serpent nessie ogopogo taniwha inkanyamba thuongluong amaru",
        "5:bakunawa kraken garuda koschei anansi nian bulgasari fenrir jormungandr"};
    static final int[][] TIER_BAND = {{1, 15}, {5, 30}, {20, 50}, {40, 70}, {60, 90}};
    static int tierOf(String id) {
        try { JSONObject m = catalog().getJSONObject("monsters").optJSONObject(id); if (m != null && m.has("tier")) return m.getInt("tier"); } catch (Exception e) { }
        for (String t : TIER_LIST) if ((" " + t.substring(2) + " ").contains(" " + id + " ")) return t.charAt(0) - '0'; return 2; }
    /** The level a monster has where it roams: low near towns, high in the wilds. lr (0..1) keeps it the same for everyone who sees it. */
    static int zoneLevel(String id, String zone, double lr, int v, boolean shiny) { return zoneLevel(id, zone, lr, v, shiny, 9999); }
    /** v0.34: the same, kept near your level as the map shows it: +2 near towns, +6 in open land, +15 in the wilds (legends keep theirs). */
    static int zoneLevel(String id, String zone, double lr, int v, boolean shiny, int me) {
        int t = tierOf(id); int[] b = TIER_BAND[t - 1];
        double lo = zone.equals("rural") ? 0 : zone.equals("wild") ? .5 : .2, span = zone.equals("wild") ? .5 : zone.equals("rural") ? .25 : .35;
        int lv = (int) Math.round(b[0] + (b[1] - b[0]) * Math.min(1, lo + lr * span)) + (zone.equals("wild") ? (int) (lr * 5) : 0);
        int room = zone.equals("rural") ? 2 : zone.equals("wild") ? 15 : 6;
        if (!(zone.equals("wild") && t >= 5)) lv = Math.max(1, Math.min(lv, me + room - (lr < .5 ? 3 : 0)));
        if (id.equals("cait") || id.equals("goldmimic") || id.equals("sagewisp")) lv += 8;
        return lv + (v == 2 ? 10 : v == 1 ? 5 : 0) + (shiny ? 3 : 0);
    }
    static double spawnLr(String sid) { long x = sid.hashCode() * 2654435761L; return ((x >>> 8) & 0xFFFF) / 65535.0; }
    static final java.util.Set<String> TIER5 = new java.util.HashSet<String>(java.util.Arrays.asList("bakunawa", "kraken", "garuda", "koschei", "anansi", "nian", "bulgasari", "fenrir", "jormungandr"));
    static final String[][] AMATEUR = {{"warrior", "Squire"}, {"mage", "Apprentice"}, {"thief", "Pickpocket"}, {"cleric", "Acolyte"}, {"archer", "Hunter"}, {"vampire", "Fledgling"},
            {"tamer", "Herder"}, {"merchant", "Peddler"}, {"apothecary", "Herbalist"}, {"gunner", "Rookie"}, {"business", "Intern"}, {"smith", "Amateur Blacksmith"},
            {"guardian", "Shieldbearer"}, {"cartographer", "Surveyor"}, {"wayfarer", "Drifter"}, {"stargazer", "Skywatcher"}, {"geomancer", "Dowser"},
            {"chronomancer", "Timekeeper"}, {"hermit", "Recluse"}, {"pilgrim", "Seeker"}, {"bard", "Busker"}};
    static final String[][] LEGEND = {{"paladin", "Holy Crusader"}, {"dragoon", "Dragon Lord"}, {"archmage", "Arcane Sovereign"}, {"sage", "Grand Sage"}, {"ninja", "Shadow Master"}, {"sniper", "Phantom Marksman"},
            {"saint", "Divine Oracle"}, {"monk", "Iron Fist Master"}, {"rangerlord", "Star Hunter"}, {"windwalker", "Storm Archer"}, {"nosferatu", "Elder Vampire"}, {"bloodlord", "Crimson Monarch"},
            {"beastlord", "Wild Sovereign"}, {"dragontamer", "Dragon Emperor"}, {"tycoon", "Merchant Prince"}, {"guildmaster", "Trade Emperor"}, {"alchemist", "Philosopher"}, {"plague", "Plague Lord"},
            {"deadeye", "Legend Gunslinger"}, {"artillery", "Siege Master"}, {"ceo", "Conglomerate Titan"}, {"mogul", "Market Baron"}, {"legendsmith", "Legendary Blacksmith"}, {"runesmith", "Rune Lord"},
            {"sentinel", "Aegis Lord"}, {"pathfinder", "Atlas Sage"}, {"roadmaster", "Endless Walker"}, {"astrologer", "Star Sovereign"}, {"earthshaper", "World Shaper"},
            {"timeweaver", "Lord of Hours"}, {"ascetic", "Mountain Sage"}, {"devotee", "Eternal Pilgrim"}, {"troubadour", "Golden Voice"}};
    static String pairOf(String[][] t, String k, String dflt) { for (String[] p : t) if (p[0].equals(k)) return p[1]; return dflt; }
    /** The hero's rank in this class: 0 Amateur, 1 class, 2 Advanced, 3 Legendary, 4 god-touched. Older heroes are placed by level. */
    /** v0.35: past the level where your next class waits, XP is halved until you take it (no cap: you keep levelling, slower). */
    /** v0.73: how much battle XP is kept past the level where your next class waits: 20% at that level, then half as much for
        each level beyond it, never under 1%. 1 when nothing waits. */
    static double xpBrake(Context c, JSONObject h) throws JSONException {
        int lv = level(h.optInt("xp")), rk = rankOf(c, h);
        int gate = rk < 1 ? BASE_LEVEL : rk < 2 ? ASC_LEVEL : rk < 3 ? LEG_LEVEL : rk < 4 ? PINNACLE_LEVEL : Integer.MAX_VALUE;
        if (lv < gate) return 1;
        return Math.max(.01, .2 * Math.pow(.5, lv - gate));
    }
    static boolean xpHalved(Context c, JSONObject h) throws JSONException {
        int lv = level(h.optInt("xp")), rk = rankOf(c, h);
        return (rk < 1 && lv >= BASE_LEVEL) || (rk < 2 && lv >= ASC_LEVEL) || (rk < 3 && lv >= LEG_LEVEL) || (rk < 4 && lv >= PINNACLE_LEVEL);
    }
    static int rankOf(Context c, JSONObject h) throws JSONException {
        if (h.has("rank")) return h.getInt("rank");
        int r = h.optBoolean("god") ? 4 : h.optBoolean("legend") ? 3 : h.has("cls") ? 2 : level(h.optInt("xp")) >= BASE_LEVEL ? 1 : 0;
        h.put("rank", r); save(c, h);
        return r;
    }
    static String rankName(JSONObject h, int rk, JSONObject cl) throws JSONException {
        String job = h.getString("job"), jn = catalog().getJSONObject("jobs").getJSONObject(job).getString("name");
        if (rk == 0) return pairOf(AMATEUR, job, "Novice " + jn);
        if (rk == 1 || cl == null) return job.equals("smith") ? "Blacksmith" : jn;
        String adv = job.equals("smith") && cl.getString("id").equals("legendsmith") ? "Epic Blacksmith" : cl.getString("name");
        if (rk == 2) return adv;
        String leg = pairOf(LEGEND, cl.getString("id"), "Legendary " + adv);
        return rk >= 4 ? "Godtouched " + leg : leg;
    }
    private static JSONObject step(String t, long n, long need) throws JSONException { return new JSONObject().put("t", t).put("n", Math.max(0, Math.min(need, n))).put("need", need); }
    /** The quest to the next rank: real-life steps that get tougher each time. The god's quest stays hidden. */
    static JSONObject rankQuest(Context c, JSONObject h) throws JSONException {
        int rk = rankOf(c, h), lv = level(h.optInt("xp"));
        JSONObject q = new JSONObject().put("rank", rk);
        if (rk == 1) return q.put("next", "ascension"); // the Advanced step is the ascension quest, on its own card
        int need = rk == 0 ? BASE_LEVEL : rk == 2 ? LEG_LEVEL : PINNACLE_LEVEL;
        if (rk >= 4) return q.put("next", "none");
        q.put("level", need).put("open", lv >= need);
        // v0.73: progress counts from the last rank (pre-farming); the trial still opens only at its level
        JSONObject base = h.optJSONObject("rankBase");
        if (base == null || base.optInt("r", -1) != rk) {
            base = new JSONObject().put("r", rk);
            for (String k : new String[]{"steps", "trips", "wins", "bosses", "shrines", "dungeons"}) base.put(k, measure(c, h, k));
            base.put("legends", h.optInt("legendWins"));
            h.put("rankBase", base); save(c, h);
        }
        JSONArray st = new JSONArray(); boolean done;
        long steps = measure(c, h, "steps") - base.optLong("steps");
        if (rk == 0) {
            long w = measure(c, h, "wins") - base.optLong("wins");
            st.put(step("Walk 5,000 steps", steps, 5000)).put(step("Win 5 battles", w, 5));
            done = steps >= 5000 && w >= 5;
        } else if (rk == 2) {
            long sh = measure(c, h, "shrines") - base.optLong("shrines"), bo = measure(c, h, "bosses") - base.optLong("bosses"), streak = h.optInt("streak");
            st.put(step("Walk 400,000 steps", steps, 400000)).put(step("Pray at 20 shrines", sh, 20)).put(step("Defeat 5 bosses", bo, 5)).put(step("Claim your daily reward 30 days in a row", streak, 30));
            done = steps >= 400000 && sh >= 20 && bo >= 5 && streak >= 30;
            done &= trialStep(c, h, base, st, 20); q.put("version", trialVer(h)); // v0.45: the pure or the hybrid version
            int tries = h.optInt("legTries");
            q.put("chance", Math.min(100, 15 + 10 * tries)).put("triedToday", day().equals(h.optString("legDay")));
        } else { // rk == 3: the god's quest, shown only as riddles
            boolean godW = false; JSONArray own = h.optJSONArray("owned");
            if (own != null) for (int i = 0; i < own.length(); i++) godW |= own.optString(i).startsWith("g_");
            long lg = h.optInt("legendWins") - base.optLong("legends");
            st.put(step("Carry a weapon no forge can make", godW ? 1 : 0, 1)).put(step("Walk 1,000,000 steps", steps, 1000000)).put(step("Fell three of the oldest legends", lg, 3));
            done = godW && steps >= 1000000 && lg >= 3;
        }
        if (lv < need && rk == 3) return q.put("hidden", true); // the god's riddles stay hidden until level 100 (their progress still counts)
        return q.put("steps", st).put("done", done && lv >= need).put("early", lv < need);
    }
    private static JSONObject rankUp(Context c, JSONObject h) throws JSONException {
        int rk = rankOf(c, h); JSONObject q = rankQuest(c, h);
        if (!q.optBoolean("done")) return err("The quest is not finished yet");
        if (rk == 0) { h.put("rank", 1); h.remove("rankBase"); save(c, h); return me(c).put("ranked", 1); }
        if (rk == 2) { // a chance that grows with every try, once a day
            if (day().equals(h.optString("legDay"))) return err("The legend waits until tomorrow");
            int tries = h.optInt("legTries"), chance = Math.min(100, 15 + 10 * tries);
            boolean won = new SecureRandom().nextInt(100) < chance;
            h.put("legDay", day());
            if (won) { h.put("rank", 3).put("legend", true); h.remove("rankBase"); h.remove("legTries"); }
            else h.put("legTries", tries + 1);
            save(c, h);
            return me(c).put("legendTry", new JSONObject().put("won", won).put("chance", chance).put("next", Math.min(100, chance + 10)));
        }
        if (rk == 3) { h.put("rank", 4).put("god", true); h.remove("rankBase"); save(c, h); return me(c).put("ranked", 4); }
        return err("Nothing to do");
    }

    /** The class this hero ascended to, or null. */
    static JSONObject cls(JSONObject h) throws JSONException {
        String id = h.optString("cls");
        if (id.isEmpty()) return null;
        JSONArray cs = catalog().getJSONObject("classes").getJSONArray(h.getString("job"));
        for (int i = 0; i < cs.length(); i++) if (cs.getJSONObject(i).getString("id").equals(id)) return cs.getJSONObject(i);
        return null;
    }

    /** HP and SP now: what was left after the last battle, plus rest (3% a minute). */
    static JSONObject cur(JSONObject h) throws JSONException {
        JSONObject s = stats(h), c = h.optJSONObject("cur");
        if (c == null) return new JSONObject().put("hp", s.getInt("hp")).put("sp", s.getInt("sp"));
        double mins = Math.max(0, (System.currentTimeMillis() - c.optLong("at")) / 60000.0);
        return new JSONObject().put("hp", (int) Math.min(s.getInt("hp"), c.getInt("hp") + s.getInt("hp") * .03 * mins))
                .put("sp", (int) Math.min(s.getInt("sp"), c.getInt("sp") + s.getInt("sp") * .03 * mins));
    }

    // ---------- adventurers who join you after a real-life mission ----------
    // ---------- v0.53: treasure chests, fixed on the world grid for everyone (4 km cells, half of them hold one; seen within 4 km) ----------
    static final double CHEST_CELL = 4000, CHEST_CHANCE = .5; static final long CHEST_REFILL = 7L * 86400000L;
    static JSONObject chestsOpened(JSONObject h) throws JSONException { JSONObject o = h.optJSONObject("chests"); if (o == null) h.put("chests", o = new JSONObject()); return o; }
    static boolean chestReady(JSONObject h, String id) throws JSONException { return System.currentTimeMillis() - chestsOpened(h).optLong(id) >= CHEST_REFILL; }
    static JSONArray chestsNear(Context c, JSONObject h, double la, double lo, double radius) throws JSONException {
        JSONArray out = new JSONArray();
        for (Scatter.Spot p : Scatter.near("chest", "fixed", la, lo, CHEST_CELL, CHEST_CHANCE, radius)) {
            String id = p.cx + ":" + p.cy; if (!chestReady(h, id)) continue;
            out.put(new JSONObject().put("id", id).put("lat", p.lat).put("lon", p.lon).put("realm", realm(p.lat)).put("d", Math.round(Scatter.metres(la, lo, p.lat, p.lon))));
        }
        return out;
    }
    static final String[][] CHEST_LOOT = {{"i_potion", "22"}, {"i_ether", "14"}, {"i_hipotion", "10"}, {"i_seal", "14"}, {"i_seal2", "6"}, {"m_ore", "12"}, {"i_lure", "8"},
            {"i_remedy", "6"}, {"i_phoenix", "5"}, {"i_wbox", "4"}, {"i_abox", "4"}, {"i_dkey", "4"}, {"i_chestfind", "5"}};
    private static JSONObject chestOpen(Context c, JSONObject h, JSONObject a) throws JSONException {
        String id = a.optString("id"); String[] k = id.split(":"); if (k.length != 2) return err("?");
        long cx, cy; try { cx = Long.parseLong(k[0]); cy = Long.parseLong(k[1]); } catch (NumberFormatException e) { return err("?"); }
        Scatter.Spot p = Scatter.at("chest", "fixed", cx, cy, CHEST_CELL, CHEST_CHANCE);
        if (p == null) return err("There is no chest here");
        if (!chestReady(h, id)) return err("Already opened. It fills again in a week");
        int gap = far(c, p.lat, p.lon, 110); if (gap > 0) return err("Walk closer: it is " + gap + " m away");
        Random r = new SecureRandom(); boolean rl = realm(p.lat);
        JSONObject cat = catalog().getJSONObject("shop"), items = h.getJSONObject("items"), got = new JSONObject();
        int tot = 0; for (String[] e : CHEST_LOOT) tot += Integer.parseInt(e[1]);
        int n = rl ? 4 + r.nextInt(3) : 2 + r.nextInt(3);
        for (int i = 0; i < n; i++) { int x = r.nextInt(tot); for (String[] e : CHEST_LOOT) { x -= Integer.parseInt(e[1]); if (x < 0) { if (cat.has(e[0])) got.put(e[0], got.optInt(e[0]) + (e[0].equals("m_ore") ? 2 + r.nextInt(3) : 1)); break; } } }
        if (rl || r.nextInt(100) < 20) { String g = loot(h, r, rl); if (g != null) got.put(g, got.optInt(g) + 1); } // now and then a piece of gear; always in the realm
        for (Iterator<String> it = got.keys(); it.hasNext(); ) { String q = it.next(); items.put(q, items.optInt(q) + got.getInt(q)); }
        int coins = (40 + r.nextInt(161)) * (rl ? 4 : 1);
        chestsOpened(h).put(id, System.currentTimeMillis());
        save(c, h); Wallet.add(c, coins, "Treasure chest");
        return state(c).put("chest", new JSONObject().put("coins", coins).put("items", got).put("realm", rl));
    }
    /** The Chest Finder: every unopened chest within 30 km, nearest first (up to 12). */
    private static JSONObject chestFind(Context c, JSONObject h, JSONObject a) throws JSONException {
        double la = a.optDouble("lat"), lo = a.optDouble("lon"); if (Double.isNaN(la) || Double.isNaN(lo)) return err("Where are you?");
        JSONObject items = h.getJSONObject("items"); if (items.optInt("i_chestfind") <= 0) return err("You need a Chest Finder");
        JSONArray near = chestsNear(c, h, la, lo, 30000); java.util.List<JSONObject> l = new java.util.ArrayList<JSONObject>();
        for (int i = 0; i < near.length(); i++) l.add(near.getJSONObject(i));
        java.util.Collections.sort(l, (x, y) -> Long.compare(x.optLong("d"), y.optLong("d")));
        JSONArray out = new JSONArray(); for (int i = 0; i < Math.min(12, l.size()); i++) out.put(l.get(i));
        items.put("i_chestfind", items.optInt("i_chestfind") - 1); save(c, h);
        return state(c).put("found", out);
    }
    /** v0.53: recruitable adventurers roam the world for anyone to talk to. They stand on the world grid (Scatter, 1.6 km cells,
     *  45% of cells), the same for every player, and move to new spots every 4 hours. Your active team travels with you, so
     *  they are left out; each adventurer shows once (the nearest of their spots). */
    static JSONArray folk(Context c, JSONObject h, double la, double lo) throws JSONException {
        String period = String.valueOf(System.currentTimeMillis() / (4 * 3600000L));
        JSONArray team = h.optJSONArray("team"); java.util.Set<String> skip = new java.util.HashSet<String>();
        if (team != null) for (int i = 0; i < team.length(); i++) skip.add(team.optString(i));
        JSONObject party = new JSONObject(); JSONArray pa = h.optJSONArray("party"); if (pa != null) for (int i = 0; i < pa.length(); i++) party.put(pa.optString(i), true);
        java.util.Map<String, JSONObject> best = new java.util.HashMap<String, JSONObject>();
        for (Scatter.Spot p : Scatter.near("folk", period, la, lo, 1600, 0.45, 2500)) {
            String[] r = RECRUITS[(int) Math.floor(p.rnd(3) * RECRUITS.length)];
            if (skip.contains(r[0])) continue;
            double d = Scatter.metres(la, lo, p.lat, p.lon);
            JSONObject old = best.get(r[0]);
            if (old != null && old.optDouble("d") <= d) continue;
            String[] lk = r[4].split(",");
            best.put(r[0], new JSONObject().put("key", r[0] + ":" + p.cx + ":" + p.cy).put("id", r[0]).put("name", r[1]).put("job", r[2])
                    .put("look", new JSONObject().put("skin", Integer.parseInt(lk[0])).put("hair", Integer.parseInt(lk[1])).put("hc", Integer.parseInt(lk[2])).put("oc", Integer.parseInt(lk[3])))
                    .put("lat", p.lat).put("lon", p.lon).put("d", d).put("joined", party.has(r[0])));
        }
        JSONArray out = new JSONArray(); for (JSONObject o : best.values()) out.put(o);
        return out;
    }
    static final String[][] RECRUITS = {
            // id, name, job, weapon, look (skin, hair, hair colour, outfit), mission, kind, need
            {"brom", "Brom the Knight", "warrior", "sword", "1,0,1,0", "Walk 15,000 steps", "steps", "15000"},
            {"lira", "Lira the Archer", "thief", "bow", "0,1,3,2", "Arrive at 3 stops with the alarm", "trips", "3"},
            {"sela", "Sela the Sage", "mage", "staff", "3,1,4,3", "Finish 5 daily, weekly or monthly quests", "quests", "5"},
            {"tomas", "Brother Tomas", "cleric", "staff", "2,4,0,6", "Win 15 battles", "wins", "15"},
            {"kaya", "Kaya the Lancer", "warrior", "spear", "2,2,5,8", "Walk 50,000 steps", "steps", "50000"},
            {"mira", "Mira the Rogue", "thief", "dagger", "1,3,7,5", "Seal 5 monster cards", "seals", "5"},
            // v0.13: townsfolk with their own sprites and tricks (rpg.js)
            {"garran", "Garran the Guard", "warrior", "sword", "1,4,0,5", "Travel 30 km on trips", "km", "30"},
            {"oswin", "Elder Oswin", "mage", "staff", "0,4,4,3", "Arrive at 10 stops with the alarm", "trips", "10"},
            {"ilse", "Granny Ilse", "cleric", "staff", "0,1,4,2", "Finish 10 daily, weekly or monthly quests", "quests", "10"},
            {"pip", "Pip the Farmhand", "thief", "spear", "1,0,2,4", "Walk 25,000 steps", "steps", "25000"},
            {"hob", "Hob the Tinker", "warrior", "axe", "2,0,1,9", "Travel 60 km on trips", "km", "60"},
            {"aveline", "Princess Aveline", "cleric", "staff", "0,1,3,8", "Win 30 battles", "wins", "30"},
            {"morwen", "Queen Morwen", "mage", "staff", "0,1,0,3", "Seal 12 monster cards", "seals", "12"},
            {"cedric", "Lord Cedric", "thief", "dagger", "1,0,0,1", "Win 50 battles", "wins", "50"},
            // v0.19: heroes of the newer classes, and missions from dungeons, shrines, the tower and your roads
            {"hana", "Hana the Huntress", "archer", "bow", "1,2,3,2", "Clear 3 dungeons", "dungeons", "3"},
            {"vlad", "Count Vladislav", "vampire", "dagger", "0,1,0,1", "Beat 3 bosses", "bosses", "3"},
            {"ruka", "Ruka the Beastkeeper", "tamer", "whip", "2,3,2,4", "Seal 8 monster cards", "seals", "8"},
            {"goldie", "Goldie the Peddler", "merchant", "axe", "1,4,4,9", "Arrive at 20 stops with the alarm", "trips", "20"},
            {"fenna", "Fenna the Herbalist", "apothecary", "staff", "0,1,5,6", "Pray at 3 shrines", "shrines", "3"},
            {"jax", "Jax Ironsight", "gunner", "gun", "2,0,0,5", "Reach floor 15 of the endless tower", "tower", "15"},
            {"sterling", "Mr. Sterling", "business", "fist", "1,0,1,1", "Win 80 battles", "wins", "80"},
            {"bjorn", "Bjorn Anvilhand", "smith", "hammer", "1,0,2,9", "Beat 3 road Wardens", "roads", "3"},
            {"tala", "Tala of the Waves", "mage", "staff", "3,1,0,3", "Travel 100 km on trips", "km", "100"},
            {"dayang", "Dayang the Moonblade", "warrior", "sword", "2,1,0,8", "Walk 150,000 steps", "steps", "150000"},
            {"lumi", "Lumi the Lantern-bearer", "cleric", "staff", "0,1,7,6", "Clear 10 dungeons", "dungeons", "10"},
            {"kit", "Kit the Sky Pirate", "gunner", "gun", "1,3,3,7", "Reach floor 30 of the endless tower", "tower", "30"},
            {"rosalind", "Lady Rosalind", "cleric", "staff", "0,1,2,8", "Walk 100,000 steps", "steps", "100000"}};

    private static long measure(Context c, JSONObject h, String kind) {
        if (kind.equals("steps")) return Steps.total(c);
        if (kind.equals("trips")) return Wallet.trips(c);
        if (kind.equals("quests")) return Quests.finished(c);
        if (kind.equals("wins")) return h.optInt("wins");
        if (kind.equals("km")) return Wallet.kmTotal(c);
        if (kind.equals("dungeons")) return h.optInt("dungeons");
        if (kind.equals("bosses")) return h.optInt("bossWins");
        if (kind.equals("shrines")) { JSONObject sh = h.optJSONObject("shrines"); return sh == null ? 0 : sh.length(); }
        if (kind.equals("tower")) { JSONObject tw = h.optJSONObject("tower"); return tw == null ? 0 : tw.optInt("allBest"); }
        if (kind.equals("roads")) { long n = 0; JSONObject r = h.optJSONObject("roads"); if (r != null) for (Iterator<String> k = r.keys(); k.hasNext(); ) n += r.optJSONObject(k.next()).optInt("bosses"); return n; }
        return h.optInt("seals");
    }

    /** Each adventurer's mission and how far along it is, counted from when you first met the guild. */
    static JSONObject recruitsState(Context c, JSONObject h) throws JSONException {
        JSONObject base = h.optJSONObject("rbase");
        if (base == null) {
            base = new JSONObject();
            for (String k : new String[]{"steps", "trips", "quests", "wins", "seals", "km"}) base.put(k, measure(c, h, k));
            h.put("rbase", base);
            save(c, h);
        } else if (!base.has("km")) { base.put("km", measure(c, h, "km")); save(c, h); } // counted from v0.13 for older heroes
        boolean nb = false; // v0.19 missions count from when they first appear, except the tower and shrines, which only ever grow by playing
        for (String k : new String[]{"dungeons", "bosses", "roads"}) if (!base.has(k)) { base.put(k, measure(c, h, k)); nb = true; }
        for (String k : new String[]{"shrines", "tower"}) if (!base.has(k)) { base.put(k, 0); nb = true; }
        if (nb) save(c, h);
        JSONObject out = new JSONObject();
        JSONArray party = h.optJSONArray("party");
        for (String[] r : RECRUITS) {
            long n = Math.max(0, measure(c, h, r[6]) - base.optLong(r[6]));
            String[] lk = r[4].split(",");
            out.put(r[0], new JSONObject().put("id", r[0]).put("name", r[1]).put("job", r[2]).put("wtype", r[3])
                    .put("look", new JSONObject().put("skin", Integer.parseInt(lk[0])).put("hair", Integer.parseInt(lk[1])).put("hc", Integer.parseInt(lk[2])).put("oc", Integer.parseInt(lk[3])))
                    .put("mission", r[5]).put("n", Math.min(n, Long.parseLong(r[7]))).put("need", Integer.parseInt(r[7])).put("joined", party != null && has(party, r[0])));
        }
        // soul champions: every Legendary, Mythical and god weapon holds one. Open all its potentials and it joins you
        JSONObject shop = catalog().getJSONObject("shop"), pots = h.optJSONObject("pot");
        JSONArray owned = h.getJSONArray("owned");
        for (int j = 0; j < owned.length(); j++) {
            String wid = owned.getString(j);
            JSONObject it = shop.optJSONObject(wid);
            if (it == null || !it.getString("kind").equals("weapon") || it.optInt("rar") < 4) continue;
            JSONObject pp = pots == null ? null : pots.optJSONObject(wid);
            int need = potCount(it.optInt("rar")), opened = 0;
            if (pp != null) for (int i = 0; i < pp.getJSONArray("open").length(); i++) if (pp.getJSONArray("open").optBoolean(i)) opened++;
            String type = it.getString("type"), sid = "soul_" + wid;
            String job = type.equals("dagger") ? "thief" : type.equals("bow") ? "archer" : type.equals("staff") ? "mage" : type.equals("gun") ? "gunner" : type.equals("whip") ? "tamer" : type.equals("fist") ? "smith" : "warrior";
            int hs = Math.abs(wid.hashCode());
            out.put(sid, new JSONObject().put("id", sid).put("name", soulName(wid, it)).put("job", job).put("wtype", type).put("soul", wid).put("welem", it.optString("elem"))
                    .put("look", new JSONObject().put("skin", hs % 4).put("hair", hs / 4 % 6).put("hc", hs / 24 % 9).put("oc", hs / 216 % 9))
                    .put("mission", "Open every potential of the " + it.getString("name")).put("n", opened).put("need", need).put("joined", party != null && has(party, sid)));
        }
        return out;
    }
    static String soulName(String wid, JSONObject it) throws JSONException {
        switch (wid) {
            case "g_kusanagi": return "Susa, Soul of the Heavens"; case "g_mjolnir": return "Thora, Soul of Storms"; case "g_rastaff": return "Amun, Soul of the Sun";
            case "g_thunderbird": return "Wakinyan, Soul of the Sky"; case "g_tumi": return "Inti, Soul of Gold"; case "g_trident": return "Moana, Soul of the Deep";
            case "g_aurora": return "Aurora, Soul of the Ice";
            case "w_gungnir": return "Odric, Soul of Gungnir"; case "w_masamune": return "Masa, Soul of the Blade"; case "w_moonbow": return "Selene, Soul of the Moon";
            case "w_archstaff": return "Merrin, Soul of the Archmage"; case "w_railgun": return "Volta, Soul of the Rail"; case "w_dragonlash": return "Drakka, Soul of the Dragon";
            case "w_excal": return "Arthur, Soul of Excalibur"; case "w_yggdrasil": return "Yggra, Soul of the World Tree"; case "w_ragnarok": return "Surt, Soul of Ragnarok";
            default: return "Soul of the " + it.getString("name");
        }
    }

    /** An adventurer's battle stats: their job at your level, with a fitting weapon. */
    static JSONObject recruitStats(JSONObject rc, int lv, int bond) throws JSONException {
        JSONObject job = catalog().getJSONObject("jobs").getJSONObject(rc.getString("job"));
        int bl = Math.min(5, bond / 10); // bond level: +4% to everything each
        double k = (1 + .12 * (lv - 1)) * (1 + .04 * bl);
        int watk = 6 + lv * 2, wmag = rc.getString("job").matches("mage|cleric|apothecary") ? 4 + lv * 2 : rc.getString("job").equals("vampire") ? 2 + lv : 0;
        JSONArray sk = new JSONArray(), js = job.getJSONArray("skills");
        for (int i = 0; i < js.length(); i++) if (lv >= js.getJSONArray(i).getInt(0)) sk.put(js.getJSONArray(i).getString(1));
        return new JSONObject().put("id", rc.getString("id")).put("bond", bl).put("name", rc.getString("name")).put("job", rc.getString("job")).put("look", rc.getJSONObject("look")).put("wtype", rc.getString("wtype")).put("welem", "")
                .put("hp", (int) (job.getInt("hp") * (1 + .15 * (lv - 1)))).put("sp", (int) (job.getInt("sp") * (1 + .08 * (lv - 1))))
                .put("atk", (int) (job.getInt("atk") * k) + watk).put("mag", (int) (job.getInt("mag") * k) + wmag).put("def", (int) (job.getInt("def") * k) + 4)
                .put("mdef", (int) (job.getInt("mdef") * k) + 4).put("spd", job.getInt("spd") + lv / 3).put("dex", dexOf(rc.getString("job")) + lv / 2).put("skills", sk.join(",").replace("\"", ""));
    }

    /** A friend's hero joins this battle. Three times a day. */
    static synchronized boolean summon(Context c) {
        SharedPreferences s = p(c);
        int used = day().equals(s.getString("suDay", "")) ? s.getInt("su", 0) : 0;
        if (used >= SUMMONS) return false;
        s.edit().putString("suDay", day()).putInt("su", used + 1).commit();
        return true;
    }

    /** What friends see and summon: name, look, job, stats and skills. */
    static JSONObject card(Context c) throws JSONException {
        JSONObject h = me(c);
        if (!h.has("job")) return null;
        JSONObject s = stats(h);
        StringBuilder sk = new StringBuilder();
        for (int i = 0; i < s.getJSONArray("skills").length(); i++) { String q = s.getJSONArray("skills").getString(i); if (sk.length() + q.length() + 1 > 800) break; sk.append(sk.length() > 0 ? "," : "").append(q); } // v0.45: fits the friends server's 800-character limit
        JSONObject kills = h.optJSONObject("kills");
        return new JSONObject().put("name", h.optString("name").isEmpty() ? "Hero" : h.optString("name")).put("job", h.getString("job"))
                .put("look", cardLook(h.getJSONObject("look"))).put("lv", s.getInt("lv")).put("hp", s.getInt("hp")).put("sp", s.getInt("sp"))
                .put("atk", s.getInt("atk")).put("mag", s.getInt("mag")).put("def", s.getInt("def")).put("mdef", s.getInt("mdef")).put("spd", s.getInt("spd"))
                .put("wtype", s.getString("wtype")).put("welem", s.getString("welem")).put("skills", sk.toString())
                .put("week", week()).put("kills", kills != null && week().equals(kills.optString("week")) ? kills.optInt("all") : 0)
                .put("boss", kills != null && week().equals(kills.optString("week")) && kills.optInt(boss()) > 0)
                .put("title", h.optString("title")).put("tower", h.optJSONObject("tower") != null && week().equals(h.getJSONObject("tower").optString("week")) ? h.getJSONObject("tower").optInt("best") : 0);
    }

    // ===================== v0.65 (Chat B): the friends' market board and shop bounties =====================
    /** What an item is worth: its shop price, or by rarity for finds that are never sold in shops (the market's base price). */
    static final int[] RAR_VALUE = {40, 120, 300, 800, 2000, 5000, 20000};
    static int valueOf(JSONObject it) {
        if (it == null) return 0;
        int p = it.optInt("price");
        return p > 0 ? p : RAR_VALUE[Math.max(0, Math.min(RAR_VALUE.length - 1, it.optInt("rar")))];
    }
    /** A listing's goods leave your bag while it is up (held in h.mkEsc), come back if you take it down, and turn into Lumens once a friend buys it. */
    private static JSONObject market(Context c, JSONObject h, JSONObject a) throws JSONException {
        String op = a.optString("op");
        JSONObject shop = catalog().getJSONObject("shop"), esc = h.optJSONObject("mkEsc");
        if (esc == null) h.put("mkEsc", esc = new JSONObject());
        JSONObject items = h.getJSONObject("items");
        JSONArray owned = h.getJSONArray("owned");
        if (op.equals("list")) {
            if (esc.length() >= 12) return err("You have 12 things on the board already");
            String id = a.optString("id"), kind = a.optString("kind");
            JSONObject it = shop.optJSONObject(id);
            if (it == null || Passives.noTrade(id)) return err("That cannot be sold on the board");
            if (it.optInt("rar") >= 6) return err("A god weapon chose you. It cannot be sold");
            int n = Math.max(1, Math.min(99, a.optInt("n", 1))), price = a.optInt("price"), base = valueOf(it);
            if (price < 1 || price > base * 10) return err("Pick a price from 1 to " + (base * 10) + " Lumens each");
            if (kind.equals("gear")) {
                n = 1;
                if (!has(owned, id)) return err("You no longer have that");
                if (id.equals(h.optString("weapon")) || id.equals(h.optString("armor")) || id.equals(h.optString("acc")) || id.equals(h.optString("acc2"))) return err("Take it off before you sell it");
                removeOne(owned, id);
                if (h.optJSONObject("pot") != null) h.getJSONObject("pot").remove(id);
                if (h.optJSONObject("ref") != null) h.getJSONObject("ref").remove(id);
            } else {
                kind = "item";
                if (it.getString("kind").matches("weapon|armor|accessory|tome")) return err("That cannot be sold on the board");
                if (items.optInt(id) < n) return err("You have only " + items.optInt(id));
                items.put(id, items.optInt(id) - n);
            }
            String lid = Long.toHexString(new SecureRandom().nextLong() & 0xffffffffffffL);
            esc.put(lid, new JSONObject().put("id", id).put("n", n).put("kind", kind).put("price", price).put("at", System.currentTimeMillis()));
            save(c, h);
            return state(c).put("lid", lid).put("listing", esc.getJSONObject(lid));
        }
        if (op.equals("unlist")) { // taken down, or never reached the board: the goods come back
            JSONObject e = esc.optJSONObject(a.optString("lid"));
            if (e == null) return err("That listing is gone");
            mkGive(h, e.getString("id"), e.optInt("n", 1), e.optString("kind"));
            esc.remove(a.optString("lid"));
            save(c, h);
            return state(c).put("back", true);
        }
        if (op.equals("paid")) { // a friend bought it: the price, once
            JSONObject e = esc.optJSONObject(a.optString("lid"));
            if (e == null) return state(c).put("paid", 0);
            int total = e.optInt("price") * e.optInt("n", 1);
            esc.remove(a.optString("lid"));
            JSONObject log = h.optJSONObject("mkLog"); if (log == null) h.put("mkLog", log = new JSONObject());
            log.put("sold", log.optInt("sold") + 1).put("earned", log.optInt("earned") + total);
            save(c, h);
            Wallet.add(c, total, "Market sale");
            return state(c).put("paid", total);
        }
        if (op.equals("buy")) { // after the claim on the board went through
            String id = a.optString("id"), kind = a.optString("kind");
            JSONObject it = shop.optJSONObject(id);
            if (it == null || Passives.noTrade(id) || it.optInt("rar") >= 6) return err("That cannot be bought");
            int n = kind.equals("gear") ? 1 : Math.max(1, Math.min(99, a.optInt("n", 1))), price = a.optInt("price"), base = valueOf(it);
            if (price < 1 || price > base * 10) return err("That price is off the board");
            if (kind.equals("gear") && has(owned, id)) return err("You have that already");
            if (!Wallet.spend(c, price * n, "Market: " + it.getString("name"))) return err("Not enough Lumens");
            mkGive(h, id, n, kind);
            JSONObject log = h.optJSONObject("mkLog"); if (log == null) h.put("mkLog", log = new JSONObject());
            log.put("bought", log.optInt("bought") + 1);
            save(c, h);
            return state(c).put("bought", true);
        }
        return err("?");
    }
    private static void mkGive(JSONObject h, String id, int n, String kind) throws JSONException {
        if (kind.equals("gear")) { if (!has(h.getJSONArray("owned"), id)) h.getJSONArray("owned").put(id); }
        else h.getJSONObject("items").put(id, h.getJSONObject("items").optInt(id) + n);
    }

    /** Shop bounties change every 3 days. */
    static long bountyPeriod(long t) { return (t + 8 * 3600000L) / (3 * 86400000L); }
    static String bountyArea(String sells) { return sells.matches("tomes|church") ? "spirit" : sells.equals("items") ? "town" : "wild"; }
    /** The bounty a shop posts this period: the same for everyone at that shop. */
    static JSONObject bountyFor(String sells, double lat, double lon, long period, int lvl) throws JSONException {
        long seed = (sells + ":" + Math.round(lat * 1e4) + ":" + Math.round(lon * 1e4) + ":" + period).hashCode();
        Random r = new Random(seed);
        java.util.List<String> pool = poolFam(bountyArea(sells), "", FAM_ALL, System.currentTimeMillis(), lat);
        if (pool.isEmpty()) pool = poolFam("wild", "", FAM_ALL, System.currentTimeMillis(), lat);
        JSONObject mons = catalog().getJSONObject("monsters");
        java.util.List<String> fair = new java.util.ArrayList<String>();
        for (String id : pool) if (!mons.getJSONObject(id).optBoolean("rare") && !mons.getJSONObject(id).optBoolean("boss")) fair.add(id);
        if (fair.isEmpty()) fair = pool;
        java.util.Collections.sort(fair);
        String mon = fair.get(r.nextInt(fair.size()));
        int need = 3 + r.nextInt(3);
        String[] gifts = {"i_hipotion", "i_ether", "i_seal2", "i_hipotion", "i_chestfind", "i_seal2", "i_dkey"};
        String gift = gifts[r.nextInt(gifts.length)];
        JSONObject shop = catalog().getJSONObject("shop");
        if (shop.optJSONObject(gift) == null) gift = "i_hipotion";
        int coins = Math.min(3000, need * (40 + Math.max(1, lvl) * 6));
        String bid = "b" + period + "_" + Long.toHexString(seed & 0xffffffL);
        return new JSONObject().put("bid", bid).put("mon", mon).put("name", mons.getJSONObject(mon).optString("name", mon)).put("need", need)
                .put("coins", coins).put("item", gift).put("until", (period + 1) * 3 * 86400000L - 8 * 3600000L).put("bearing", r.nextInt(360));
    }
    private static JSONObject bounty(Context c, JSONObject h, JSONObject a) throws JSONException {
        String op = a.optString("op");
        long now = System.currentTimeMillis();
        JSONObject list = h.optJSONObject("bounties"), done = h.optJSONObject("bountyDone");
        if (list == null) h.put("bounties", list = new JSONObject());
        if (done == null) h.put("bountyDone", done = new JSONObject());
        for (Iterator<String> i = list.keys(); i.hasNext(); ) if (list.getJSONObject(i.next()).optLong("until") < now) i.remove(); // past their days
        for (Iterator<String> i = done.keys(); i.hasNext(); ) if (done.optLong(i.next()) < now - 7 * 86400000L) i.remove();
        int lvl = level(h.optInt("xp"));
        JSONObject sh = a.optJSONObject("shop");
        if (op.equals("see")) {
            if (sh == null) return err("?");
            JSONObject b = bountyFor(sh.optString("sells"), sh.optDouble("lat"), sh.optDouble("lon"), bountyPeriod(now), lvl);
            String bid = b.getString("bid");
            save(c, h);
            return state(c).put("bounty", b).put("taken", list.optJSONObject(bid) == null ? JSONObject.NULL : list.optJSONObject(bid)).put("done", done.has(bid)).put("far", far(c, sh.optDouble("lat"), sh.optDouble("lon"), 150));
        }
        if (op.equals("take")) {
            if (sh == null) return err("?");
            JSONObject b = bountyFor(sh.optString("sells"), sh.optDouble("lat"), sh.optDouble("lon"), bountyPeriod(now), lvl);
            String bid = b.getString("bid");
            if (done.has(bid)) return err("You finished this bounty already. A new one is posted in a few days");
            if (list.has(bid)) return err("You took this bounty already");
            if (list.length() >= 3) return err("You can hold 3 bounties at a time");
            int gap = far(c, sh.optDouble("lat"), sh.optDouble("lon"), 150);
            if (gap > 0) return err("Walk to the shop to take its bounty: it is " + gap + " m away");
            JSONObject pl = a.optJSONObject("place");
            if (pl == null || pl.optString("name").isEmpty()) return err("No place for this bounty");
            float[] d = new float[1];
            Location.distanceBetween(sh.optDouble("lat"), sh.optDouble("lon"), pl.optDouble("lat"), pl.optDouble("lon"), d);
            if (d[0] > 2000) return err("That place is too far from the shop");
            b.put("place", new JSONObject().put("name", cut(pl.optString("name"), 40)).put("lat", pl.optDouble("lat")).put("lon", pl.optDouble("lon")))
             .put("shop", new JSONObject().put("sells", sh.optString("sells")).put("lat", sh.optDouble("lat")).put("lon", sh.optDouble("lon")).put("title", cut(sh.optString("title", "Shop"), 30)))
             .put("got", 0).put("at", now);
            b.remove("bearing");
            list.put(bid, b);
            save(c, h);
            return state(c).put("taken", b);
        }
        if (op.equals("drop")) { list.remove(a.optString("bid")); save(c, h); return state(c); }
        if (op.equals("claim")) {
            JSONObject b = list.optJSONObject(a.optString("bid"));
            if (b == null) return err("That bounty is gone");
            if (b.optInt("got") < b.optInt("need")) return err("Defeat " + (b.optInt("need") - b.optInt("got")) + " more first");
            JSONObject bs = b.getJSONObject("shop");
            int gap = far(c, bs.optDouble("lat"), bs.optDouble("lon"), 150);
            if (gap > 0) return err("Bring word back to the " + bs.optString("title") + ": it is " + gap + " m away");
            list.remove(a.optString("bid"));
            done.put(a.optString("bid"), now);
            String gift = b.optString("item");
            if (catalog().getJSONObject("shop").optJSONObject(gift) != null) h.getJSONObject("items").put(gift, h.getJSONObject("items").optInt(gift) + 1);
            h.put("bountiesDone", h.optInt("bountiesDone") + 1);
            save(c, h);
            Wallet.add(c, b.optInt("coins"), "Bounty");
            return state(c).put("claimed", b);
        }
        return err("?");
    }
    private static JSONObject bountyFight(Context c, JSONObject h, JSONObject a, int lvl, Random r) throws JSONException {
        JSONObject list = h.optJSONObject("bounties"), b = list == null ? null : list.optJSONObject(a.optString("bid"));
        if (b == null || b.optLong("until") < System.currentTimeMillis()) return err("That bounty is over");
        if (b.optInt("got") >= b.optInt("need")) return err("The bounty is done. Bring word back to the shop");
        JSONObject pl = b.getJSONObject("place");
        int gap = far(c, pl.optDouble("lat"), pl.optDouble("lon"), 150);
        if (gap > 0) return err("Walk to " + pl.optString("name") + ": it is " + gap + " m away");
        JSONObject mons = catalog().getJSONObject("monsters");
        String mon = b.getString("mon");
        if (!mons.has(mon)) return err("That bounty is over");
        JSONArray foes = new JSONArray();
        int left = b.optInt("need") - b.optInt("got"), n = Math.min(left, 1 + r.nextInt(2));
        for (int i = 0; i < n; i++) foes.put(foe(mons, mon, Math.max(1, lvl + r.nextInt(3)), r).put("bounty", true));
        if (r.nextInt(100) < 50) { // a hanger-on of the same kind of place, never stronger
            java.util.List<String> pool = poolFam(mons.getJSONObject(mon).getString("area"), "", FAM_ALL, System.currentTimeMillis(), pl.optDouble("lat"));
            if (!pool.isEmpty()) { String fid = pick(pool, r); for (int k = 0; k < 6 && tierOf(fid) > tierOf(mon); k++) fid = pick(pool, r); foes.put(foe(mons, fid, Math.max(1, lvl - 1 + r.nextInt(2)), r)); }
        }
        JSONObject out = start(c, h, foes, mons.getJSONObject(mon).getString("area"), "bounty", null, r);
        SharedPreferences s = p(c);
        JSONObject fight = new JSONObject(s.getString("fight", "{}")).put("bid", a.optString("bid")).put("bmon", mon);
        s.edit().putString("fight", fight.toString()).commit();
        if (out.optJSONObject("fight") != null) out.getJSONObject("fight").put("bid", a.optString("bid")).put("bmon", mon);
        return out;
    }
    private static JSONObject bountyWin(JSONObject h, JSONObject fight, JSONArray fled) throws JSONException {
        JSONObject list = h.optJSONObject("bounties"), b = list == null ? null : list.optJSONObject(fight.optString("bid"));
        if (b == null) return new JSONObject();
        JSONArray foes = fight.optJSONArray("foes");
        int k = 0;
        if (foes != null) for (int i = 0; i < foes.length(); i++) {
            boolean gone = false; if (fled != null) for (int j = 0; j < fled.length(); j++) if (fled.optInt(j, -1) == i) gone = true;
            if (!gone && foes.getJSONObject(i).optString("id").equals(b.optString("mon"))) k++;
        }
        b.put("got", Math.min(b.optInt("need"), b.optInt("got") + k));
        return new JSONObject().put("bid", fight.optString("bid")).put("name", b.optString("name")).put("got", b.optInt("got")).put("need", b.optInt("need"));
    }
}
