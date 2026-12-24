# Adding a monster: everything it needs (v0.53)

A checklist for adding new monsters (for example the cozy set). Pull the latest `main` first: v0.52 and v0.53 changed
Hero.java, world.js, overworld.js, rpg.js and more.

The monster id is a short lowercase key such as `mossbun`. Use the same id everywhere below.

---

## 1. Catalog entry (required): Hero.java, `"monsters":{ ... }`

One JSON object per monster, inside the catalog string in Hero.java (or a CatalogN.java part):

```
"mossbun":{"name":"Mossbun","e":"","area":"town","hp":48,"atk":8,"mag":6,"def":6,"spd":14,"weak":["fire","axe"],"sh":2,"tier":1}
```

| Field | Required | What it does |
|---|---|---|
| `name` | yes | Shown everywhere. Crisp, cozy, no anime or franchise names. |
| `e` | yes | Legacy emoji slot. Use `""`. |
| `area` | yes | Where it spawns: `town` (near people), `wild` (woods, empty land), `spirit` (shrines, ruins, graveyards; more at night), `sea` (beaches, harbours), `water` (out on the water, met by boat), `dry` (deserts and volcanoes), `boss` (bosses only). |
| `hp` `atk` `mag` `def` `spd` | yes | Base stats at Lv 1. The game scales them by level and rolls them (see 4). Medians from the existing set: tier 1 about 45/9/5/5/13, tier 2 80/13/7/9/10, tier 3 100/14/9/10/13, tier 4 180/15/14/11/10, tier 5 260/18/14/12/9. |
| `weak` | yes | 1 to 4 weak spots. Elements: `fire ice thunder wind earth water light dark`. Weapons: `sword dagger axe spear bow staff gun whip fist`. Hitting one breaks a shield. |
| `sh` | yes | Shields, 1 to 5 for normal monsters (tier 4+ and bosses more). Break them all and it is Broken (double damage, loses a turn). |
| `tier` | **always set it** | 1 (minor) to 5 (mythic). It sets the level band (1: Lv 1-15, 2: 5-30, 3: 20-50, 4: 40-70, 5: 60-90), which places it may appear in (near towns only tier 1-2; tier 4-5 only in the wilds), hidden passive odds, TCG card strength and seal difficulty. Older monsters keep their tier in `TIER_LIST`, but the hidden passive roll reads only this field (default 1), so new ones must have it. |
| `region` | optional | A land code (`PH JP CN KR IN VN TH MY ID AU NZ US CA MX BR PE GB IE FR DE ES IT GR PL NO IS RU EG ZA GH`) makes it a legend of that land: it spawns only there (30% of a cell's spawns are local legends), gets +1 shield (+2 at tier 4+), and at tier 4+ counts as a legendary roamer (better passives, TCG legend). Leave it out for monsters found everywhere. |
| `night` or `day` | optional | `"night":true`: appears only 19:00-05:00. `"day":true`: only by day. Leave both out for any time. |
| `rare` | optional | `"rare":true`: a rarer pick within its pool (like the Gleam Slime). |
| `special` | no | Reserved for the three special enemies (Cait, Gilded Mimic, Sage Wisp). Do not use. |

Cozy monsters fit best as `town` or `wild`, tier 1-2, so they show up near people and stay friendly in level.

---

## 2. Battle moves (required, one of the two): assets/monsters.js

Every monster gets two moves. Pick one way:

**a) By body shape (simplest).** Add the id to `MONSTER_LOOK` with a shape and four colours. The shape picks the moves from `ABIL`:

```
mossbun: ["beast", {A: "#7fa65a", B: "#d9e8b0", E: "#2b1d0e", W: "#ffffff"}],
```

Shapes and their moves: `beast` (Bite, Howl), `winged` (Dive, Sting), `tree` (Root Snare, Regrow), `blob` (Splash, Glimmer),
`humanoid` (Bash, War Cry), `ghost` (Curse, Wail), `crab` (Pinch, Shell Up), `octopus` (Ink, Squeeze), `jelly` (Shock, Sting),
`serpent` (Venom Fang, Tidal Coil), `dragon` (Fire Breath, Tail Swipe). The colours only matter if a sprite is missing
(A main, B accent, E eyes, W highlight).

**b) Its own moves (better for character).** Add 1-2 moves to `ABIL_OWN` (still add a `MONSTER_LOOK` line for the fallback):

```
mossbun: [["Moss Nap", "status", null, 0, null, {st: "sleep", ch: .35}], ["Burrow Bump", "hit", null, 1.2]],
```

A move is `[name, kind, element, power, "all" or null, extras]`.
- kinds: `hit` (physical), `magic`, `drain`, `poison`, `buff` (element slot = `atk def mag spd`), `heal`, `status`, `steal`, `flee`, `summon` (element slot = monster id), `wall` (buffs all foes), `reflect`, `explode`.
- power: about 0.8-1.6 for attacks, 0 for pure status, 0.2-0.3 for heals.
- extras: `st` (ailment: `poison burn sleep freeze stun blind silence charm slow`), `ch` (its chance), `charge: true` (winds up a turn first), `n` (hits), `turns`.

These moves also become its TCG card moves and decide its TCG element (no separate card data needed).

## 3. Optional battle tricks: assets/rpg.js

- `TRAITS[id]` for a signature trick: `split`, `metal`, `flee` (chance), `ambush`, `thief`, `counter` (chance), `evade` (chance), `revive`, `bomb`, `heads` (acts twice), `regen` (fraction), `flying`. Example: `mossbun: {evade: .15}`. Players see these in the bestiary, so keep them few.
- `BOSS_PHASE[id]` only for `area: "boss"` monsters: a line and a big move at half HP.

---

## 4. Handled automatically (nothing to add)

- **Dynamic stats:** each foe's HP, ATK, MAG, DEF and SPD move up to 20% either way from base when it appears (`dynStats`). Rare, ultra rare, elite, alpha, shiny and boss foes roll a rise more often (50% up to 85%). A sealed card keeps its roll.
- **Hidden passives (Traits):** every foe rolls 1 to 5 from the passive list when it appears (`Passives.forFoes`). The odds come from `tier` (and roamer status from `region` + tier 4+). A sealed card keeps them for life. At most 3 are active in RPG fights and 2 in duels.
- **Variants:** rare (2%) and ultra rare (0.3%) versions with higher stats and an extra shield, plus shiny (1 in 500) with a real recolour of the art.
- **Elites and Alphas:** tougher versions with more rewards, rolled at battle start.
- **Levels:** set by tier and place (`zoneLevel`): weaker near towns, stronger in the wilds.
- **Monster Realm (Antarctica):** every land monster (not `water`, `sea` or `special`) can appear there automatically, at Lv 60+.
- **Drops:** materials by area, plus the general loot tables.
- **Sealing:** it can be sealed into a card. Higher tiers and higher levels are harder.
- **Card evolution:** two stages (Lv 20 and Lv 40, generic materials). No per-monster data.
- **TCG card:** built from the catalog entry and its moves (`cardMonster`, `duelMon`).

---

## 5. Art (required for the real look): owner makes it with Gemini

- Battle and map sprite: `assets/art/mon/<id>.png`, 64×64 RGBA pixel art, transparent background, facing the viewer, same style as the existing sprites.
- Card and bestiary portrait: `assets/art/hd/<id>.webp`, 256×256 RGBA.
- Register both: add the id to the two id lists at the top of `assets/sprites.js` (line 5 fills `MON_PIX`, line 6 fills `MON_HD`).
- Shiny, rare and ultra recolours are generated from the art. No extra files.
- Until the art exists, the `MONSTER_LOOK` shape and colours draw a stand-in.

## 6. Lore (required): assets/lore.js

One or two sentences in `LORE` (`id: "..."`), in the folklore voice of that file. Use the real folklore it comes from where
there is one (name the culture or story). An original cozy creature gets a short field-guide note in the same voice.

---

## 7. Check before a test build

1. Harness: compile, then a fight with the new id (for example `gcall('encounter', ...)`, or force it with a lure). Check it appears, its two moves work, it can be sealed, and its card opens in a duel.
2. Bestiary and card face: text fits and reads clearly (layout and contrast audits, s160 and s166, plus your own look at the screenshots).
3. Player-facing text (names, move names, lore) follows the game's style: crisp classic RPG, cozy, no tutorial filler.
