# Wake Me There: handover notes (Dec 2026, v0.32 to v0.42)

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

## DONE: what was added (v0.32 to v0.42, all released)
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

## Next up (agreed with the owner, Dec 2026). Status labels: [DONE], [PARTLY DONE], [NOT STARTED]. Full details in `notes/tcg-design.md`
1. [NOT STARTED] Hidden passives on every monster (decided; build next):
   - Rolled when a monster appears; wild foes use theirs; kept by the sealed card for life (RPG fights and TCG).
   - Kinds: self buff, party buff, environment, foe debuff, double-edged. Tiers Basic to Legendary; tier chances by monster tier
     are in the doc (low rates; roamers/bosses 63.5% Rare, 30% Epic, 5% Legendary, 1.5% Basic/Uncommon).
   - Extra slots: 25% for a 2nd, then 30%, 20%, 10% (up to 5). Extra slots roll one tier lower (bosses exempt). No duplicates.
   - Active limit: 3 in RPG fights (picked in the party menu), 2 in the TCG (picked in preparation).
   - Approved defaults: hidden "???" until it first triggers, card Lv 10, or a Seer's Lens /
     Appraisal Scroll; cards owned before the update roll once (approved). Rune of Change rerolls passives, max 3 uses per card,
     dropped only by Mimics (higher tier = higher chance; rates in tcg-design.md).
   - Suggested storage: on each card entry in h.cards as `pas: [{id, t}]`, `pasSeen`; catalog of passives as a new Catalog10;
     client effects alongside acc2.js trinket fx (same hooks: battle start, nextRound, doAction, hurt).
2. [PARTLY DONE: card data, card fronts/backs, binder, summon deck and assets exist; no duel screen or rules yet] Trading card game, phase 1 (decided): both modes (Quick 20-card / 6 KOs, Full 40-card / 10 KOs); monster cards plus item
   and gear cards at launch; AI opponents only (town card masters, map duelists, guild challenges). Dice still undecided.
3. [NOT STARTED; full 100-card list (10 per world region) is in tcg-design.md] Support cards later: battle drops (very low), the Card Parlour shop, rarities Common to Legendary, classes weapon,
   special summon (one round), trap, spell, field, player trinket, combo. Full set: 100 lore cards, 10 per world region.
4. [NOT STARTED] Music and voicelines from the player's own files (owner's request, Dec 2026; the game has no music now):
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

## Class system overhaul (planned with the owner, 22 Dec 2026). [NOT STARTED in code; plan approved]
The full plan lives outside the repo: Claude Docs "Wake Me There class network plan"
(https://claude.ai/artifact/6Qtx1EBE9MVeaq2MkM4S4n; tabs Plan, Skill trees, Hybrid trees) and the mockups in the Design
canvas "Class system screens" (https://claude.ai/artifact/H27EQsgUHQqfeZGfCyB5JN). The owner can share both. Summary:
- 20 base classes in this wheel order: Warrior, Guardian, Blacksmith, Gunner, Archer, Cartographer, Wayfarer, Thief, Vampire,
  Stargazer, Mage, Geomancer, Chronomancer, Hermit, Cleric, Pilgrim, Apothecary, Tamer, Bard, Merchant. Businessman merges into
  Merchant; CEO heroes become Tycoons. 9 new classes arrive together (wave 2). 190 hybrids (every pair), each with a signature.
- Main class is kept for good. One subclass at a time is bound to the Spirit Anchor (attached at a guild); every class tree can
  be built and bought nodes stay owned after unbinding. A pair's hybrid comes with the subclass.
- Points cap 300 (2 per level to Lv 100, milestones up to +100, then 1 per 2 levels). Main tree about 102 points; a subclass
  kit plus hybrid line about 29, so about 7 full subclasses.
- Tree lines (colours in the mockup): main node (white, free); Misc 12 nodes (teal: stats plus class specials and real-world
  nodes); Main skills 22 nodes (yellow: 6 skills, ranks, Master forks, Legend ultimate upgrades); Subclass-related 6 nodes
  (red; 3rd is the Spirit Anchor, 5th is Bonded Path); the bound subclass's kit (violet); the hybrid line (blue, straight down
  from the red line). Every class's nodes, skills and specials are listed on the Skill trees tab.
- Hybrid line, 18 points: hybrid node + signature (2), hybrid stats I (1), skill I (2), passive I (2), hybrid stats II (1),
  skill II at Master (2), passive II (1), Signature II (2), passive III at Legend (2), Legend ultimate (3). Hybrid stats raise
  both parents' lead stats (+4%, then +6%) and are always on; hybrid skills, passives, signature and ultimate work only while
  that hybrid is selected. All 190 hybrids' skills, passives and ultimates are on the Hybrid trees tab.
- Buying: any node connected to an owned node, in any direction. Waystones (1 point, first stat +2%) are straight roads
  between two lines: First (Skill 2 to Special 1), Special (Skill 4 to Special 2), Anchor (Skill 3 II to the Spirit Anchor),
  Bond (subclass skill 2 to Bonded Path), Legend (Misc capstone to Skill 6).
- Kinship sets a subclass kit's cost by wheel distance: Kin 1 to 3 steps 9 points, Kith 4 to 7 steps 11, Stranger 8 to 10 13.
- Off-class penalties: weapons 60/80/100% (Blacksmith 80/90/100), skills 75/88/100%, lifted by Jack of All Trades -> Weapons
  Master and Skill Generalist -> Skill Mastery. While a hybrid is selected, both parents' weapons and skills have no penalty.
- Loadout of 12 skills; ultimate slots for main class, selected hybrid and one skill book; 1 ultimate use per battle, 2 at
  Legend. Duo skills with recruits take no slot. Ranks: Novice, Class, Master, Legend.
- Tamer fights with monsters (all monsters or 2 monsters + 1 recruit), +10% seal chance, monsters evolve (in the card game a
  monster keeps the skills it had when sealed). 18 new recruits with names from cultures worldwide.
- Real-world class limits: 5 saved places, 8 hours a day, 500 m trips.
- This replaces the job-change ladder and the old subclass idea (item 9) once built. The skill tree screen has a Guide panel
  (Lines, Spirit Anchor, Waystones, Kinship) that follows the Guide's whispers setting.

## In progress
- Branch `v0.44-text` (test APK on test-builds, not released): classic RPG wording for the server catalog (skill books,
  Crossroads and class arts, trinkets, food, mounts in Catalog7-9 and Hero.java) plus gear effect text and class blurbs.
  Text only; every catalog JSON still parses.

## The owner's design rules (follow these in every change)
- Player-facing text (owner's rule, 22 Dec 2026): crisp classic fantasy RPG style, cozy and never wordy. Standard verbs (Deals,
  Restores, Revives, Dispels, Inflicts, Grants, Absorbs, Reveals, Shreds, Equip, Unequip) and terms (Ailment, Trait, Reagent,
  Priority, Ally, Contract, Bounty); keep numbers; stat tags ATK, MAG, DEF, MDEF, SPD, DEX, SP, BP, HP. Leave lore.js's folklore
  voice and the plain GPS, alarm and sharing instructions as they are.
- Core rule: "you be what you want to be". Hard work should be properly rewarded, in the game and in real life.
- Class ladder: Amateur -> Base -> Advanced -> Legendary (two versions, one per path, reached by chance after tougher
  real-life quests) -> a hidden god per class (both a god companion and a god form). Ultimates evolve with class changes,
  not with uses. No maximum level; past the level of the next class, XP is halved until the class change is taken
  (idle auto-battles give no XP then). Class changes bring new skills, a passive, a special ability and a stat boost.
  Skill trees branch across their parts (crossroads) for build variety. Recruits change class too.
- God weapons and god classes stay hidden in the UI and in release notes.
- World levels: weak monsters near towns, stronger in forests and empty areas; legendary roamers Lv 60+; special variants
  above their base. No strong monsters near towns for low-level players.
- Balance: caught cards fight at most 5 levels above the hero; much stronger monsters are harder to seal; foes flee at 5%,
  stopped by Enrage, Taunt or a Taunt Bell. Enemy moves fit their kind, plus 1 or 2 random ones.
- Books (tomes, scrolls, martial manuals) teach skills at full strength to their own classes and weaker to others.
- Battles: the player can control recruits; turn order by speed, and each fighter acts when its turn comes (live turns, from
  v0.43; the old order phase is gone). Some skills overcharge with 6 BP; XP is shared with recruits and cards. Basic attacks
  depend on the weapon.
- Extra turns (owner's decision, 22 Dec 2026, replaces "support skills move first, +15 to +50 by BP"): some support skills and
  some items say "Grants an extra turn." in their description. No tag or label: the description says it. Using one does not end
  the turn; the user acts once more. Limits: once per turn (the second action cannot grant another), only support skills and
  items grant it (never damage skills), it costs about 1 BP or more SP, it cannot be overcharged. Some elite foes may have it
  too (shown in their intent). The Double Turn class passive and bosses acting twice are separate and stay as they are.
- Art: the owner makes monster art with Gemini (pixel sprite plus HD painting). Workflow: Claude gives a list of monsters,
  the owner generates them. Shiny variants are recolours. Never copy the Dragon Quest slime design.
- Gemini patches the owner sends are ideas only: take the useful parts, never paste them whole.

## Other plans (not yet scheduled)
5. [NOT STARTED; Gemini prompt given to the owner, waiting for art] Custom sprites for the hero and recruits: the owner will make them with Gemini in the monster style (64x64 pixel sprite,
   dark 1-px outline, muted earthy palette, three-quarter view facing right, flat magenta background, plus a matching HD
   waist-up portrait). Cut the background, shrink to 64x64 and snap to the pixel grid like the monster art. One sprite per
   class for the hero first; looks from character creation can become recolours later.
6. [NOT STARTED; full steps in "Play Protect warning when installing" below] Play Protect warnings when installing: raise targetSdk from 34 to 36; drop permissions the app does not need
   (UPDATE_PACKAGES_WITHOUT_USER_ACTION first, then check SYSTEM_ALERT_WINDOW, camera, full-screen intent); appeal if still
   flagged. Google requires developer verification for sideloaded apps everywhere from 2027: the owner must verify in the
   Android Developer Console (free hobbyist account exists) and register the package name and signing key. Only the owner
   can do this.
7. [NOT STARTED] Support cards in normal RPG battles too (up to 2 equipped, one use per battle), an origin stamp on each card (where and
   when it dropped), shiny support cards, card dust from duplicates. Idea stage.
8. [DECIDED] TCG dice: core rule, d20 for crits and status chances, threshold-lowering items by rarity; see tcg-design.md "Refined battle rules".

## Older roadmap from v0.20 (agreed with the owner, then the work went to other features; none of it is built yet)
Planned order: character depth, then world and economy, then action battles (balance action fights after the other systems exist).
9. [NOT STARTED] Character depth (was "v0.21"):
   - Subclass: REPLACED by the class system overhaul above (Spirit Anchor, one subclass at a time, hybrids).
   - Habit talents: perks that grow from real life. Walking a lot raises stamina, many trips raise travel luck, night play
     builds night vision.
   - Personality bonds with recruits: a friendship level, a short story per character, and a duo tech at max bond.
     (Today h.bond only counts wins with a recruit, used for their ascension.) Ties in with the personalities in item 4.
   - Hero journal: a page of milestones and records.
10. [NOT STARTED] World and economy (was "v0.22"):
   - Market board: list items for coins, buy from friends, prices that move with supply (Firebase friends exist).
   - Bounties posted at shops for monsters near real places; a guild hall friends build up together.
   - Housing: a room decorated with furniture from the dioramas; small rest bonuses.
   - Coin sinks (repairs, rent, guild upkeep) so gold keeps its value.
11. [NOT STARTED] Action battle prototype (was "v0.23"): an "Action battles" option in Settings beside turn-based; a 2.5D arena that looks
    like the real terrain; joystick, four skills on cooldowns and a dodge roll; weaknesses, statuses, gear effects and
    passives still count.
12. [NOT STARTED] Action battles, full (was "v0.24"): tag team with a party member; monsters that swim or fly with the terrain; bosses with
    attack zones to run out of; a third-person tilted map for exploration.

## Branch v0.44-popin (Dec 2026, by the TCG-planning chat; not merged)
Small, separate from the class overhaul (touches only overworld.js, map-sharp.mjs, map-simple.js and the end of game.css):
- Water monsters: map.waterSrc(lat, lon) reads the loaded vector tiles (querySourceFeatures, point-in-polygon on the
  "water" layer), so a water monster is placed before it scrolls into view. It only answers "water" when sure; otherwise
  the old on-screen zoneAt check still decides. Checked at most once a second per monster.
- Desert and volcano monsters: if the adventure ground layers (ow-sand) are not drawn yet, the check is retried up to 12
  times instead of deciding "not desert" for good (map.owGround()).
- Every monster marker fades in over 0.7 s instead of popping in.
- Tested in the harness (s74, s86: no page errors); the harness has no real map, so check on a phone.
- To ship: merge into main after the overhaul, bump the version, release.

## Branch v0.44-cards (Dec 2026, by the TCG-planning chat; not merged)
- support-data.js: the 100 support cards (from tcg-design.md) with id, name, origin, region, type, rarity, text, cost.
- support.js: supportFront / supportCard draw a support card on the same gold template as monster cards (art window =
  the owner's painting, top slot = card type, gem = rarity colour with a type icon, LV tag = deck cost, parchment = effect
  text, pill = origin). Frame tint by rarity: bronze, silver, gold, violet, animated rainbow for Legendary (holo on Epic+).
  A "Support card set (100)" button under the binder opens a gallery; tap a card to see it large.
- c2fit: shrinks a text box until it fits (re-measures after fonts load, uses !important to beat the Cinzel/Rajdhani
  rules). Applied to monster card names, move names, the stat line and the Weak pill, so long names no longer get cut.
- Art: assets/art/support/<id>.webp, 432x576 (3.2 MB total); full-size originals in tcg/art/support/.
- Harness: s121 (cards) and s122 (gallery) clean. s112 shows an old error that is also on main (test out of date).
- Merge after the class overhaul; it touches only support*.js, index.html (2 script tags after card2.js), game.css (end).
- Later on the same branch (Dec 23):
  - 11 draw and shuffle cards added (now 111), with the owner's art; list in tcg-design.md.
  - 3 new card back sigils from the owner's art: Rose Gold (700), Royal Burgundy (800), Starlight Sonata (1000).
    Hero.java DESIGNS has 3 more entries (one-line change); names in DESIGN_INFO (tcg.js and card2.js);
    art/card2/back_rosegold|burgundy|sonata.webp, cropped to the card shape (204:285), plain margins trimmed.
  - Binder covers: a "Cover" button in the binder bar cycles Classic, Crimson Sonata, Pastel Velvet, Starlight Lavender
    (saved in localStorage "wmt.binderskin"). The page art (art/binder/*.webp) has painted pockets; game.css places the
    3x3 grid over them per cover and binderFit() scales each card to its pocket. Classic is unchanged.
  - Second series (8 more of each): card backs Amber Sun 600, Cat Star 650, Emerald Clover 700, Ice Ballet 750,
    Mint Feather 750, Ocean Wave 800, Sweet Berry 850, Mystic Tarot 900 (ids ambersun, catstar, clover, iceballet,
    mintfeather, oceanwave, sweetberry, tarot); binder covers with the same names. The "Cover" button now opens a picker
    with thumbnails (12 covers). The series' crimson designs were the same images as Starlight Sonata / Crimson Sonata,
    so they were not added twice. Source file names mention a series; the game uses only the plain theme names.
  - Full-size originals: tcg/art/binders/, tcg/art/cardbacks/, tcg/art/support/<rarity>/.
  - Harness: s124 (covers and sigils), s127 (gallery, 111), s128 (8 new covers, picker; 21 sigils) clean.

## TCG web prototype (Dec 2026, by the TCG-planning chat)
`tcg/prototype/` is a playable test of the duel rules (also an artifact on the owner's claude.ai). Plain HTML/JS, no build.
Quick duel vs a simple AI, two fixed 20-card decks ("Tide and Storm", "Ember and Shade"), 20 support cards with real effects.
Rules implemented: energy, placing costs by tier, swap 1 energy, move costs and power by cost, damage formula, weakness
and Break, Ailments (d20 thresholds), marks, reactions (Conduct, Flash Freeze, Steam, Melt, Shatter, Toxic Blast,
Wildfire), Overcharge, crits on d20, traps (2), relic (1), field, gear with weapon types. Tunable on the start screen:
energy per turn, starting energy, hand size, KOs to win, whether support cards cost energy (C1 U1 R2 E3 L4, a guess).
Also: every card on the table and in the hand is drawn as the real card face (the game's gold template from art/card2, recoloured by element or rarity, with live HP, shields and tags on the art); slots are card-shaped and slightly smaller than the space; active cards upright, benched cards whole and lying sideways (in landscape each bench sits beside its monsters); dice roll for the first turn with real 3D dice built in CSS (makeDie: a d6 and a d20 that tumble and land on the rolled face; blue d6 for you, red for the foe, gold d20 for crits and Ailments; no image assets); tapping a card opens the full card face like the binder; cards are drawn at their real size (204x298) and scaled as a whole so phones never enlarge the small text, and each text line shrinks to fit its place;  dragging a benched monster into an empty active slot is free (swapping with an occupied slot costs 1 energy); drag and drop (hand cards onto slots and targets; your monster onto a foe opens a move picker; onto the bench swaps),
taps still work; auto end turn after 15 s without input (countdown on the button, can be turned off); floating damage,
heal, miss, Ailment and BREAK numbers; monster Traits (hidden passives) rolled per card with the tier odds from
tcg-design.md (start screen: game rates or boosted for testing), extra slots, best 2 active, foe Traits show ??? until
they trigger. 17 test Traits from Basic to Legendary (stat, on-place, on-hit, once-per-duel, on-KO).
Not yet: Ultimates and charge, Fate rerolls, deck builder, Full mode. Monster stats are rescaled from the game data.

## Play Protect warning when installing (owner asked to note it, Dec 2026) [NOT STARTED]
Phones warn when installing the APK. To do, in this order:
1. Raise targetSdk from 34 to 36 in source/app/build.gradle (Play Protect warns when the target is more than 2 versions
   behind the phone's Android). Check behaviour changes for 35/36 (edge-to-edge, foreground service types).
2. Remove permissions the app does not need. First UPDATE_PACKAGES_WITHOUT_USER_ACTION (silent self-update looks like
   malware); then check SYSTEM_ALERT_WINDOW, CAMERA, USE_FULL_SCREEN_INTENT. Keep only what the alarm, GPS, steps and
   updater truly use.
3. If still flagged: Google's Play Protect appeal form.
4. Owner only: Android developer verification (required for sideloaded apps on certified phones from 2027). Create an
   Android Developer Console account (free hobbyist type exists), verify identity, register package app.wakemethere
   and the signing key's fingerprint.

## Plans still open
- [PARTLY DONE: crossroads, class kits and recruit classes are in] Polish: better crossroads node names, a new look per class, rare weapons for recruits, phone checks of class arts,
  crossroads purchases and new status icons.
- [PARTLY DONE: daily/weekly/monthly quests, roads and road bosses, trip streaks, shrines, titles, achievement recruits, the Legendary trial roll and the god's trial (rankUp) are in; god companion and god form not yet] Real-life gameplay: more walking, place and streak quests; tougher trials for the two Legendary versions per class;
  the hidden god per class (companion and god form), kept hidden in the UI.
- [FIX READY on branch `v0.44-popin`, not merged or released; merge after the class overhaul] Monster pop-in: water and desert monsters still wait for the map to draw their ground.
- [DONE: assets kept] Trading card game: assets in `tcg/` (CC0 component pack; fantasy dice pack encrypted with ART_KEY until its licence is checked).
- [PARTLY DONE: season track and the tower exist (v0.20); seasonal TCG ladder and long-term rewards not yet] Seasons and long-term rewards.
- [DONE, phone check owed] Round 3 leftovers worth checking on a phone: crafting, monster evolution, element combos, day and night, mounts and terrain
  are in, but were only tested in the harness.
- [TO CHECK] Phone checks still owed: smooth joystick walking, class arts at Lv 30+, buying crossroads nodes, status icons, step counter
  ("read X min ago" line should say "just now" after walking).

## Licence found: Fantasy Dices Pack (Dec 2026)
The pack in tcg/assets/fantasy-dice.zip.enc is "Fantasy Dices Pack" by Aeynit, listed on opengameart.org as CC-BY 4.0
(the author also says it can be used in any project, commercial or not). It may now be used openly, with credit:
"Dice: Fantasy Dices Pack by Aeynit (CC-BY 4.0), opengameart.org/content/fantasy-dices-pack". Put that line in the app's
credits/about screen wherever the dice appear. The TCG prototype already uses three of them (tcg/prototype/art/dice).

## JDSherbert 3D Dice Pack (Free), uploaded Dec 2026: not used yet
Contains one D6 model (.blend, .fbx, .obj, .abc) with albedo and normal textures. Licence: commercial and non-commercial
use allowed with credit to @JDSherbert, but "do not copy, modify, edit or redistribute without prior consent". So: never
put its raw files in the public repo (encrypt them like the other restricted packs), do not recolour or edit the files,
and credit @JDSherbert if it is used. The TCG prototype uses its own CSS-built dice instead (no licence needed).
