# Wake Me There: handover notes (Dec 2026, v0.32 to v0.40)

## How the project is run
- Android WebView app. `source/app/src/main/assets/index.html` loads the game scripts in order; later files wrap earlier
  functions (`var _x = fn; fn = function () { ... _x.apply(this, arguments) ... }`). Give every wrapper variable a unique name.
- The game "server" is `Hero.java` (`act(c, action, args)` returns `state(c)`). Extra data lives in `Catalog5.java` to `Catalog9.java`
  (JSON strings merged in `catalog()`); generators for them were Python scripts (monsters, skills, kits, trinkets).
- Builds: GitHub Actions `build.yml` (artifacts WakeMeTest and WakeMeThere); release with `publish-build.yml`
  (workflow_dispatch: run_id, version, code, summary). Release notes go in `notes/vX.YY.md`; versions in `app/build.gradle`
  and `MainActivity.VERSION`.
- Secrets stay in GitHub secrets: SIGNING_KEY, SIGNING_PASSWORD, ART_KEY. Never commit `signing.jks` or keys.
  Licence-restricted art is only in `source/app/private-art.enc` (paths in `tools/private-art.txt`), packed with `tools/art.sh`.
  The owner's AI-generated monster art (art/mon, map, hd, bust, wide, cardbg, card2) is public.
- Keep god weapon and god class details out of the UI and release notes.

## What was added (v0.32 to v0.38)
- v0.32: Limit gauge to 200% filled by BP; Limit menu; weather buffs top right; vehicles and travel mode; idle auto-battler;
  113 new monsters (260 in all) with water and desert/volcano spawns; navy, gold and parchment theme; the owner's pixel and HD
  monster art with real shiny/rare/ultra recolours and card backgrounds; pedometer fixes; Excel enemy list.
- v0.33: combat variety: monster roles (guardian, healer, hunter, hexer, trickster, skirmisher, charger) with kind-based moves
  plus 1 to 2 random ones; 5% flee stopped by Enrage/Taunt/Taunt Bell; element reactions (Conduct, Flash Freeze, Steam, Melt,
  Wildfire, Toxic Blast, Nightmare, Judged); weather and ground events; elites and Alphas (server-side, more XP);
  50 new skills, tomes/scrolls/manuals with class affinity (60% off-class), teaching recruits; card data for a future TCG
  (`cardMonster`, `cardMove`, `cardSkill` in combat.js; schema in notes/tcg-schema.md); summon deck; idle monster animations.
- v0.34/v0.35: command phase each round (orders first, then speed order; support skills +15 to +50 speed by BP; quick +25);
  control your recruits or set Auto (Auto uses support skills); BP up to 6 and overcharge; shared XP (hero 3 parts, each
  recruit and card 1); recruits have their own level; map and fight levels near your level (legends Lv 60+ in the wilds);
  XP halved while a class change waits; class kits for all 24 classes (art with cooldown, Lv 38 and 46 skills, legend skill);
  recruits pick a class on ascension; Crossroads in every skill tree; basic attacks by weapon type and special weapons.
- v0.36: menu redesign (turns.js turn order strip, ui2.js for all six tabs); new card front on the antique-gold template with
  element recolours; ten painted card backs.
- v0.37: 30 more trinkets (44) with battle effects, 8 trinket recipes; gear from chests/rewards can be worn; card evolution at
  Lv 20 and 40; ride a grown pet; day and night damage; land monsters show at once.
- v0.38: welcome gift of 2 trinkets; bigger Limit button and ultimate glow; whole paintings on cards; holographic foil; halo fixes.
- v0.39: smooth walking (hero and view move every frame); mounts 15 km (Griffin 25 km), car and boat 30 km, train 60 km, plane 80 km; riding never reaches less than walking (10 km).
- v0.43: battles use live turns by default (turns.js planMode(); the old order phase is behind localStorage wmt.plan=1). battle43.js: tap a foe to attack (capture-phase click), hold to inspect (dqFoeCard), PACE .55 on nextTurn gaps and BTURBO x3 tap-to-speed-up (both in rpg.js's setTimeout wrapper), the empty #cmds frame stays visible with data-wait text. Turn order panel rebuilt in turns.js bdraw (#torder, .tnow and .tq cards; classes tally/tfoe, never ally/foe, which clash with battle styles; `#battle>*` sets position:relative, so #torder needs `html body #battle #torder`); landscape moves #cmds to top:104px. RPG-style wording pass (tips, growth, game, passives, weapons2, accessories, acc2, skillpages, limits, shops, plus the skillLong wrappers in combat, classes2, turns). Test builds: push a branch other than main and build.yml puts both APKs on the test-builds branch.
- v0.42: step counter fix (Steps.sample registers with no batching, flushes, waits 20 s; state has stepsAt; Hero/Party tabs show "read X min ago").
- v0.41: idle auto-battle XP cut (a third of a foe per fight, half after 2 h, none when a class change waits); idle also gives coins, materials, potions.
- v0.40: refining fix (Hero.gearStat: each level adds 10% of base, at least +2; was 6% and rounded away); Bag card shows refined stats.

## Next up (agreed with the owner, Dec 2026). Full details in `notes/tcg-design.md`
1. Hidden passives on every monster (decided; build next):
   - Rolled when a monster appears; wild foes use theirs; kept by the sealed card for life (RPG fights and TCG).
   - Kinds: self buff, party buff, environment, foe debuff, double-edged. Tiers Basic to Legendary; tier chances by monster tier
     are in the doc (low rates; roamers/bosses 63.5% Rare, 30% Epic, 5% Legendary, 1.5% Basic/Uncommon).
   - Extra slots: 25% for a 2nd, then 30%, 20%, 10% (up to 5). Extra slots roll one tier lower (bosses exempt). No duplicates.
   - Active limit: 3 in RPG fights (picked in the party menu), 2 in the TCG (picked in preparation).
   - Proposed defaults, owner has not objected: hidden "???" until it first triggers, card Lv 10, or a Seer's Lens /
     Appraisal Scroll; rare Rune of Change reroll (may land lower); cards owned before the update roll once.
   - Suggested storage: on each card entry in h.cards as `pas: [{id, t}]`, `pasSeen`; catalog of passives as a new Catalog10;
     client effects alongside acc2.js trinket fx (same hooks: battle start, nextRound, doAction, hurt).
2. Trading card game, phase 1 (decided): both modes (Quick 20-card / 6 KOs, Full 40-card / 10 KOs); monster cards plus item
   and gear cards at launch; AI opponents only (town card masters, map duelists, guild challenges). Dice still undecided.
3. Support cards later: battle drops (very low), the Card Parlour shop, rarities Common to Legendary, classes weapon,
   special summon (one round), trap, spell, field, player trinket, combo. First set about 60 cards.
4. Music and voicelines from the player's own files (owner's request, Dec 2026; the game has no music now):
   - Music slots per situation: title/menu, overworld day, overworld night, town, dungeon, travel/vehicle, battle, elite/Alpha
     battle, boss, legendary roamer, victory, defeat, card duel. Each slot takes one track or a small playlist (shuffle, loop).
   - Pick files with Android's file picker (ACTION_OPEN_DOCUMENT, audio/*), keep access with takePersistableUriPermission,
     store only the URIs; files stay on the phone and are never uploaded or shared with friends.
   - Volume sliders for music, sound effects and voices; crossfade between slots; the real wake-up alarm always wins
     (music stops or ducks when an alarm rings or the destination is near).
   - Voicelines per character (hero and each recruit, maybe summoned cards): triggers battle start, skill, ultimate,
     hurt, knocked out, victory, level up, class change, seal success. Several clips per trigger, one picked at random.
     Add clips from files or record them in the app (needs the microphone permission, asked only when recording).
   - Recruit personalities (owner's request): each recruit gets a personality that shapes their voicelines. Ideas: Brave,
     Cheerful, Stoic, Grumpy, Shy, Cocky, Wise, Mischievous, Gentle, Hot-headed. Rolled when recruited (or fitted to the recruit's
     story), shown on their Party card. Each personality has its own written lines for every trigger, shown as a speech
     bubble in battle even when no audio is set; player clips play over that. Possible extras (not decided): Android
     text-to-speech with a pitch and speed per personality as a free default voice; a rare item to change a personality;
     small flavour effects (e.g. Cocky taunts, Shy cheers allies).
     DECIDED: personalities have a small battle effect (keep each about 3 to 5%). Suggested set: Brave +5% attack when
     below half HP; Cheerful allies +3% speed; Stoic -5% damage taken from crits; Grumpy +5% counter chance when hit;
     Shy +5% dodge, -3% threat (foes target them less); Cocky draws foes' attacks a little more, +5% crit; Wise +5% skill
     power; Mischievous small chance to steal a coin or item on hit; Gentle heals 2% more; Hot-headed +5% fire damage,
     -3% defense. Personality lines trigger with the effect so players can tell it happened.
   - Settings screen: "Music & Voices" with the slots, a test play button, and a reset per slot. Silence when a slot is empty.

## Plans still open
- Polish: better crossroads node names, a new look per class, rare weapons for recruits, phone checks of class arts,
  crossroads purchases and new status icons.
- Real-life gameplay: more walking, place and streak quests; tougher trials for the two Legendary versions per class;
  the hidden god per class (companion and god form), kept hidden in the UI.
- Monster pop-in: water and desert monsters still wait for the map to draw their ground.
- Trading card game: assets in `tcg/` (CC0 component pack; fantasy dice pack encrypted with ART_KEY until its licence is checked).
- Seasons and long-term rewards.
