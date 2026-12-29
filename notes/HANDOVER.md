# Wake Me There: handover notes (Dec 2026, v0.32 to v0.45)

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
- Owner's process rules (Dec 2026): show full, uncropped review screenshots of a change before pushing it; push, then keep
  working without waiting for the build; publish to players only on the owner's explicit go. The lab harness used for checks
  is a desktop Java copy of Hero.java plus Playwright (not in the repo); private art (art/raven.png, art/guns.png) is missing there.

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
1. [DONE: core in v0.48; Appraisal Scroll, Runes, Mimic drops, rune merchant, evolution tier-up on branch v0.49-updates. Choosing passives is in the card view, which the Party tab opens with its "i"] Hidden passives on every monster (decided):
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
3. [PARTLY DONE in v0.47: 111 cards, drops, support binder, Card Parlour, booster packs, Card Dust; not yet: use in duels or RPG battles] Support cards: battle drops (very low), the Card Parlour shop, rarities Common to Legendary, classes weapon,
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

## Class system overhaul (planned with the owner, 22 Dec 2026). [BUILT and released in v0.46, 23 Dec 2026; 2nd subclass ON HOLD]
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
- (Kinship costs were removed: a bound subclass's tree costs half the points, whatever its distance on the wheel.)
- Off-class penalties: weapons 60/80/100% (Blacksmith 80/90/100), skills 75/88/100%, lifted by Jack of All Trades -> Weapons
  Master and Skill Generalist -> Skill Mastery. While a hybrid is selected, both parents' weapons and skills have no penalty.
- Loadout of 12 skills; ultimate slots for main class, selected hybrid and one skill book; 1 ultimate use per battle, 2 at
  Legend. Duo skills with recruits take no slot. Ranks: Novice, Class, Master, Legend.
- Tamer fights with monsters (all monsters or 2 monsters + 1 recruit), +10% seal chance, monsters evolve (in the card game a
  monster keeps the skills it had when sealed). 18 new recruits with names from cultures worldwide.
- Real-world class limits: 5 saved places, 8 hours a day, 500 m trips.
- This replaces the job-change ladder and the old subclass idea (item 9) once built. The skill tree screen has a Guide panel
  (Lines, Spirit Anchor, Waystones) that follows the Guide's whispers setting.
- What was actually built is listed under "v0.45 (branch v0.45-classtree)" below; where it differs from this plan, the build wins.

## In progress
- Branch `v0.44-text` (test APK on test-builds, not released): classic RPG wording for the server catalog (skill books,
  Crossroads and class arts, trinkets, food, mounts in Catalog7-9 and Hero.java) plus gear effect text and class blurbs.
  Text only; every catalog JSON still parses.

## Card duel in the app, phase 1 (23 Dec 2026, on branch v0.48-updates; not merged, not released)
- `assets/duel/index.html` is the tested web prototype (tcg/prototype) adapted by `tools/mkduel.py` (run it after
  changing tcg/prototype/index.html, or edit duel/index.html directly and stop using the script): game art paths
  (../art/hd, ../art/support, ../art/card2, ../art/duel/mat|table), card backs from the hero's design, data from
  `window.parent.DUEL_SETUP`, a leave button (counts as a loss), `parent.duelDone(result)` at the end.
- `duel.js`: the Cards tab gets a third view, Duel. Deck: your sealed monster cards + owned support cards that have duel
  rules (`DUEL_SUP_OK`, now all 111 support cards), 10-20 cards, at least 5 monsters, 40 points (monsters by
  tier 1/2/3/5/8, support C1 U2 R3 E5 L8), up to 3 copies; saved in localStorage "wmt.duelDeck"; "Build for me".
  `duelMon(id, lv)` turns a game monster into a duel card (the prototype's rescale formula on cardMonster stats; element
  from tcgElem; 2 moves, at least one that deals damage). Duel runs in a full-screen iframe.
- Duelists (`DUEL_OPPS`, same lists in SupCards.OPPS): Marisol of the Tide (Lv 8), Kael the Ember (Lv 10), Old Bram
  (Lv 15, after both), Guildmaster Selene (Lv 22, Duelist Leader, after Bram).
- Server (SupCards: supduel, suppick): duel XP `h.tcgxp` (Duelist Lv = floor(sqrt(xp/50))+1), Lumens, `duelBeaten`,
  and on a win (3 rewarded wins per duelist a day, `duelDay`) an offer of 3 cards from the foe's deck (`duelOffer`); the
  pick adds the support card or a monster card at the foe's card level.
- Not yet: rules for the other 80 support cards, duelists on the map and in towns, TCG nodes, Full mode, card variants
  and rolled stats in duels. Harness: s136 (view, editor), s137 (duel start, win, reward pick) clean.

## Branch v0.48-updates (23 Dec 2026, by the TCG chat; not merged, not released)
The owner saw updates install with no warning. Now (Updater.java `note()`, channel "updates", low importance):
- A notification with a progress bar while an update downloads (updated every 5%), "vX is ready, installs when you
  close the app, tap to install now" when downloaded, "Installing vX" just before the silent install, "Updated to vX"
  after it (from the new app's receiver), "did not finish, tap to try again" on failure/blocked; with auto-install
  off, "vX is available" once per version. Tapping any of them (action "update"): installs a downloaded update now, or
  opens Options > System (MainActivity.updateTap).
- In the app: a slim bar on game screens (`updPill` in index.html, the travel screen keeps its own #up card) with the
  download %, then "Version X is ready · Install" (hideable for the session). The Options Updates row shows
  Downloading N% / Installing / vX ready / vX new (`m3UpdVal`). Harness s134 clean; notifications need a phone check.

## v0.47 (code 53) [RELEASED 23 Dec 2026 on the owner's go]
Merged: v0.47-supcards (support card drops, support binder, Card Parlour, booster packs, Card Dust), v0.44-cards (111
support cards, 11 card back sigils, 12 binder covers), v0.44-popin (map pop-in fix). Release notes: notes/v0.47.md.
Harness after the merge: s130, s133, s124, s127, s128, s74, s86, s82 clean (s124/s128 now open the Cards tab).

## v0.46 (released 23 Dec 2026, code 52; built on branch `v0.45-classtree`, merged into main)
v0.45 (code 51, 22 Dec) went out earlier with only the first class tree preview, the new menu and Lumens. Everything below
shipped in v0.46 (notes/v0.46.md). v0.47 / code 53 released 23 Dec 2026. v0.48 / code 54 released 23 Dec 2026 (branch v0.48-updates merged: card duels, duel rules for all 111 support cards, hidden passives, saved decks, tavern lighting, update notifications). v0.49 / code 55 released 23 Dec 2026 (branch v0.49-updates merged: Traits part 2, rolled stats, Full mode, card versions, wandering and boss duelists, duel skills, friend card duels, NPC sprites, RPG wording pass). Next release: 0.50 / code 56. The owner republished
`firebase/rules.json` (with the 9 Wave 2 jobs) on 23 Dec 2026.

### Class system (classtree.js, classtree-data.js, hybrids45.js, hybrids-data.js, CatalogHy.java, CatalogW2.java)
- 20 classes, 190 hybrids. `CT_DATA.classes` (key order W GD BS GU AR CA WF T VA SG M GE CH HE C PI AP TA BA ME) holds name,
  weapons, stats, specials, real-life nodes, 6 skills (by name; `ctSkillId(name, key)` finds the catalog id) and ring;
  `CT_DATA.hybrids["A|B"]` holds name, legend, role, sig, lead, skills, passives, ultimate. Tree save is `hero.cs2`
  ({v2, live, main, sub, own: {KEY: [node ids]}, sum, convAt, subDay}); `ctSummary(s)` works out stats, skills, ranks, forks,
  specials and hybrid hooks into `cs2.sum`. `ctRules()` = converted or live: then the old job ladder, Mastery, old skill tree
  and Crossroads are off (old points stay saved). Ranks: Novice, Class, Master, Legend (`stats.rank` 0 to 3).
- Wave 2 (Guardian, Cartographer, Wayfarer, Stargazer, Geomancer, Chronomancer, Hermit, Pilgrim, Bard) are playable jobs
  (CatalogW2.java, made by notes/stage3/w2gen.py): 54 skills `w2_<key>_1..6` played as steps by the hybrid engine, specials,
  Master classes. Their trees are always live.
- Existing heroes convert on first open (job -> main class, advanced class -> subclass and hybrid). Main class changes only with a
  Main Class Change Scroll (free back to one held before); a subclass binds at a town guild, once a day, after the Spirit Anchor.
- Classes bought into but not bound work at 75% (stats, skills, specials, other hybrids' passives): `CT_PART`, `ctPartM(id)`.
- Mastery is folded into the tree: skills already evolved keep it and their Fork node is free; "evolve" is refused under the tree.
- Hybrid engine (hybrids45.js): `hyRun`/`hyStep` play skill steps (dmg, heal, buff, status, shred, rain, bomb, rewind, owe...);
  passives and signatures are hooks read with `hyHooks(u)`, `hyOf`, `hySum`. All 570 hybrid skills/ultimates run in the harness.
- Recruits (allies) have two paths toward their hybrids (`branch` with pa/pb on the team entry); each path opens passives at 4, 8 and
  12 points (the other path at 75%), the signature when ascended into the lead hybrid (`hyRecruitSet`, `hyRecHooks`).
- Tamer: Beast Pack (3 monsters, Pack Bond +15%) or Mixed (2 monsters + 1 recruit); pet slot 3 (`pet3`), `tform` action.
- UI: class clock dial to pick main class and subclass (`ctMainClock`, `ctSubClock`, `ctClassCard`), class icons
  (assets/classicons), node icons and pixel frames (assets/ctframes). Skills tab: views Class tree / Arts / Trials / Subclass;
  under the rules the Class tree and Subclass views show the tree docked inside the tab (`CT.dock`; Subclass = `CT.browse`).
- Friends server: `Friends.java` LEGACY_JOB shares a Wave 2 hero as the nearest older class if a server still has old rules.
- ON HOLD (owner, 23 Dec): the 2nd subclass (grey "2nd sub" line). Balance goes through monster buffs, not class nerfs.

### Battles (rpg.js nextRound/nextTurn are the live ones; game.js versions are older and mostly overridden)
- Monster scaling on the server: `Hero.monBuff(lv)` +0% to Lv 10, +12% at Lv 30, +0.2% a level after, max +30% (HP, ATK, MAG; DEF
  half). Every foe then rolls each of HP, ATK, MAG, DEF, SPD up to 20% either way (`Hero.dynStats`, `upChance`: 50% chance of a
  rise for a common foe, +8% per tier step: rare/ultra rare, Elite/Alpha, shiny, boss, special, tower floors; max 85%). The map
  preview shows baseline stats and says they vary. Co-op (live.js) rolls the same way on the host.
- More shields on the server (`Hero.shieldBonus`): bosses +2, legends of the land (monsters with `region`) +1, or +2 at tier 4+,
  other tier 4+ +1; max 9. Rare/ultra/Elite/Alpha bonuses unchanged.
- Acting twice (rpg.js `twiceChance(f)`, `twiceText(f)`): bosses and Alphas every round; legends 50% (tier 4+ always); ultra
  rare and tier 5 50%; Elite 35%; tier 4 30%; rare 25%. The second turn is placed later in the round; "Again!" shows on it. Boss
  in phase 2: 30% chance of a third turn. Hydras keep their extra turn. Foe card and map preview show a Speed line. Not in co-op.
- Break: lasts the rest of the round it happened in and the whole next round; shields return when the round after begins
  (`f.brokeAt`, recovery in nextRound). A broken foe skips every turn while broken.
- Shield shredding arts (shred45.js `SHRED_ARTS`): one art per class shreds shields weakness or not (old-style arts via
  `x.pierce`, which does not stack with a weakness hit; Wave 2 arts via a dmg step's `shred`). Shred 1: Pierce, Thunder, Swift
  Strike, Holy Light, Pinning Shot, Blood Bite, Whip Lash, Coin Toss, Bulwark Bash, Marked Shot, Trek Shot, Starlight, Stone
  Spike, Still Strike, Palm Strike, Dissonance (all foes), Time Bomb (when it goes off). Shred 2: Snipe; Sunder already did.
  Apothecary has none. Evolved (Fork node, or Mastery before the tree): a free follow-up strike (no SP, 100% ATK/MAG, 60% for
  all-foe arts) that shreds 1 more shield, 2 on a weakness (`shredEvolved`, `shredFollow`).
- Targeting (aim45.js): single-target picks mark only the foe or ally being aimed at (buttons carry data-fi / data-ai); all-foe
  arts mark every foe. Battle chips show first names.
- Battle end is sent once (a called card's last hit no longer blanked the rewards).

### Look and menus
- Currency is Lumens (text only; save keys unchanged).
- Menus (menu3.js): bottom tabs Hero / Party / Cards / Skills / Bag / Craft / Guild, slim header, Options window. The Cards tab is
  the seal card binder (`cardsTab`), the natural entry point for the TCG.
- Cozy theme (cozy.css, loaded after battle45.css): cream panels, wood frames, dark brown ink over battle, pop-ups (.dexcard),
  the map preview (#gpop), skill cards, the overworld HUD and toasts. Palette variables: --cz-parch #f3e6cc, --cz-card #fffaf0,
  --cz-cream #fbf2dd, --cz-ink #3b2a1c, --cz-mute #6a5038, --cz-cost #8a4f1d, --cz-line #d8b98a, --cz-wood #6b4528, --cz-wood2
  #4e311c, --cz-gold #d9973a, --cz-on #f5d08a (selected), --cz-dark #2f2218 (primary button), --cz-head #fff3dc (text on wood);
  fonts Nunito (UI) and Fraunces (titles). Every text colour is at least 4.5:1 on its background. New TCG screens should use these.
- Item icons: assets/items2 (103 per-item icons, `ITEM2` in art.js) for items the Raven sheet lacks.

### For the TCG (the other Claude): what these changes mean for cards
- Sealed monsters were captured from foes that now carry rolled stats (±20%), extra shields and maybe the twice-a-round trait.
  Today a sealed card stores only id, v (variant), s (shiny) and lv, so the roll is not kept.
  DECIDED (owner, 23 Dec 2026):
  - YES, a sealed card keeps its rolled stats, in RPG fights and in the TCG. [NOT STARTED] Suggested build: dynStats() keeps
    each stat's roll on the foe as `roll: {hp, atk, mag, def, spd}` (fractions, -0.20 to +0.20); sealing copies it onto the
    card entry (Hero.java, where `cards.put(...)` adds the card); card stats and cardMonster() multiply the base by (1 + roll);
    old cards without `roll` count as 0. Show it on the card face (e.g. a small +/- beside each stat, or a quality grade).
  - NO extra duel rule for boss/legend cards: no "Double Action" and no extra shields in the TCG.
- Shields, weakness hits, shredding (`pierce`/`shred`) and the two-round Break are the RPG rules now; if the duel uses shields,
  matching them keeps one mental model. `cardSkill` (combat.js) may want the "Shreds N shields" line for the shred arts.
- The Tamer's formations, the recruits' hybrid paths and the 20 classes (with class icons) are new material for class-based
  support cards ("classes weapon" in tcg-design.md).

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
  too (shown in their intent). The Double Turn class passive and monsters acting twice a round (v0.45, see above) are separate.
- Art: the owner makes monster art with Gemini (pixel sprite plus HD painting). Workflow: Claude gives a list of monsters,
  the owner generates them. Shiny variants are recolours. Never copy the Dragon Quest slime design.
- Gemini patches the owner sends are ideas only: take the useful parts, never paste them whole.
- Balance (owner, 23 Dec 2026): make fights harder with monster buffs (scaling, rolled stats, shields, acting twice), not by
  weakening classes.
- No paid art is used; never overwrite the TCG files another session is working on (notes/tcg-design.md, tcg/art).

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

## Branch v0.44-popin (Dec 2026, by the TCG-planning chat) [MERGED into main for v0.47, 23 Dec 2026]
Small, separate from the class overhaul (touches only overworld.js, map-sharp.mjs, map-simple.js and the end of game.css):
- Water monsters: map.waterSrc(lat, lon) reads the loaded vector tiles (querySourceFeatures, point-in-polygon on the
  "water" layer), so a water monster is placed before it scrolls into view. It only answers "water" when sure; otherwise
  the old on-screen zoneAt check still decides. Checked at most once a second per monster.
- Desert and volcano monsters: if the adventure ground layers (ow-sand) are not drawn yet, the check is retried up to 12
  times instead of deciding "not desert" for good (map.owGround()).
- Every monster marker fades in over 0.7 s instead of popping in.
- Tested in the harness (s74, s86: no page errors); the harness has no real map, so check on a phone.
- To ship: merge into main after the overhaul, bump the version, release.

## Branch v0.44-cards (Dec 2026, by the TCG-planning chat) [MERGED into main for v0.47, 23 Dec 2026]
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

## Branch v0.47-supcards (23 Dec 2026, by the TCG chat) [MERGED into main for v0.47, 23 Dec 2026]
Main + v0.44-cards merged in, plus owned support cards (rates approved by the owner, 23 Dec 2026):
- Server `SupCards.java` (card table built from support-data.js: rarity and region per id). Owned cards stack in
  `h.sup` {id: copies}; `h.dust` Card Dust; `h.supPity`; `h.supNew` (latest drops, cleared by "supseen"); `h.parlour`.
- Drops after a won battle (`Hero.end` calls `SupCards.battleDrop`, result `supDrop`): per foe that did not flee, tier
  1-5 = 0.5/0.8/1.2/1.8/2.5%; rare x1.5, ultra x2, Elite x2, Alpha x3, shiny x3; bosses 15%, legendary roamers (TIER5 or
  monsters with a region) 50%; at most 1 card a battle. Rarity by band: T1-2 70/22/6.5/1.3/0.2, T3 55/28/12/4/1,
  T4-5 40/30/19/9/2, bosses/roamers 0/0/60/32/8. 60% of drops come from the lore region you stand in
  (`SupCards.regionAt`, rough boxes). Safety net: after 150 won battles with no drop, the next one drops.
  Auto-battles: 0.1% a fight, Common/Uncommon only (`idleDrops`, idle result `supDrops`).
- Card Parlour (actions supinfo, suppack, supbuy, supdust, supcraft, supseen): booster pack 1,500 Lumens = 3 cards, at
  least one Uncommon+; 3 cards a day per hero (same all day; C 300, U 900, R 2,500, E 7,000; never Legendary), each once;
  spare copies -> dust (C5 U15 R40 E100 L300; the last copy stays); make any card from dust (C30 U90 R240 E600 L1800).
- Client `supcards.js` + `supcards.css` (cozy palette): the Cards tab has "Monster cards | Support cards"; the support
  binder uses the same covers and 3x3 pockets as the monster binder, all 111 cards in region order (missing ones greyed),
  stacks show x2, x3; filter by land / owned / missing; tap a card for copies, dust and make; Card Parlour window; a
  flip reveal (card back -> face, rarity glow) for drops, packs, purchases and made cards; the battle result names the
  drop. The old "Support card set" gallery button is gone (binderCovers takes a callback now).
- Harness: s130 (packs, dust, binder, Parlour, reveal), s133 (drop line and reveal), plus a Java check of the rates
  (tier 1 about 0.5%, roamer 50%, safety net at 150) and the region boxes. Not yet: cards in RPG battles, the Parlour in
  towns (it opens from the binder), duel use of owned cards.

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
- [DONE in v0.47 (merged), phone check owed] Monster pop-in: water and desert monsters still wait for the map to draw their ground.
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

### Duel rules for all 111 support cards (branch v0.48-updates)
- The prototype (`tcg/prototype/index.html`, `const SUP`) now has rules for the other 80 cards; `duel/index.html` is regenerated from it with `tools/mkduel.py`, and `DUEL_SUP_OK` in duel.js lists all 111.
- New engine hooks: gear `mag/def/first/hitier/cheap/burn/brk/exec/keen/splash`; traps `tracks/sting/slumber/rekha` (on attack), `mist/thorns/gleipnir` (on a foe being placed, in `onPlaced`), `mami` (turns an Ailment back, in `tryAil` with a source), `seal` (cancels the next support card, in `playCard`), `bakunawa` (when an Ally falls, in `sweep`); fields `regenAll/regenOwner` (end of turn); relics Pele's Tear (`fire`), Spindle (every 3rd turn), Lamp (3 wishes, one each turn start); player flags `placeDisc`, `freeSwap`, `veil`, `mana`, `yin`; unit flags `guardKeep`, `taunt`, `dodge`; `reviveCard(P, pct, n, title, bench)`; card conditions `can`/`need` (combos, revives, dispels) that the AI respects.
- Duels have no SPD, water element or Ultimates, so those cards have duel wording: `SUPTXT` in the prototype and `DUEL_TXT` in duel.js (shown on cards in the deck editor and on the table). Water damage is typeless but still Soaks.
- "Beasts" for Romulus and Remus = Allies with a strike (hit) move.
- Tests: every card played for both sides (no errors), effect checks (traps, gear, fields, relics, swaps, combos), 16 AI-vs-AI duels with decks of the new cards, t7 regression, harness s136/s137/s138.
- Deck editor (duel.js `duelEditor`): your deck as a compact list (art, name, points, ×N, ✕) with `+ Add` buttons that open a picker sheet (owned cards not yet in the deck, support type chips). Styles `.ded*` in supcards.css. Owner asked for this so the editor needs less scrolling.
- Duel visuals (prototype, copied into duel/index.html): cracks are drawn per card on a canvas by `crackURL(uid, level, hot)` (glass fractures from an impact point: shadow, tapered fissure, bright chipped edge, spider-web rings at level 2+, crushed centre at 3+; Broken cards glow orange from inside and pulse), cached as blob URLs. Lighting: `LIGHT.add(x, y, r, colour, intensity, ms, {follow, flick, atk, spill})` draws coloured point lights with a small WebGL shader (soft falloff, tone map, grain, screen blend; no WebGL = only the card spill) and briefly lights nearby cards. Used by hits (element colour, fire flickers, crits flash the room), spell orbs (the light travels with the orb), thunder, shield breaks, knock-outs, statuses and traps. A soft lamp breathes over the table (CSS).
- Night tavern lighting (duel): two fixed layers over the table, `#tavern` (multiply: a lamp pool fading into shade) and `#tavern2` (soft-light warm glow, flickers like an oil lamp; off with reduced motion), z-index 25 so sheets, pops and dice stay above. Cards cast shadows away from the lamp (row and side dependent drop-shadows on `.card`).

### Hidden passives (branch v0.48-updates)
- Server `Passives.java`: 17 passives (ids = the duel's TRAITS: thick claws mind sturdy / pack rain shell berserk / wind2 glow hex glass / adapt dread rally / undying guard), tiers Basic..Legendary.
  `roll(mtier, roamer, up, r)` follows the design odds (checked: tier-1 first slot 85/13/1.8/.2/0, roamers 0.5/1/63.5/30/5, extras 25/30/20/10, five passives ~0.13%). Shiny/elite: 25% one tier up.
  Every fight's foes roll theirs (`forFoes`, after dynStats); a sealed card keeps them (`onSeal`, `pasShown` from the client reveals the ones seen in that fight). Cards owned before roll once in `state()` (`ensure`, seeded by the card).
  Card fields: `pas` (all), `pseen` (revealed), `pon` (active in fights, max 3), `pdu` (active in duels, max 2). Actions `pasreveal {reveal: {at: [ids]}}`, `passet {at, rpg, duel}`; the fight `end` call takes `pasReveal` for your monster cards. `pet` takes `at` so the chosen copy is the one that fights (`Passives.front`).
- Client `monpas.js` (before duel.js): `PAS` texts for fights (d) and duels (dd), `pasRpg/pasDuel/pasSeen`, the same roll in JS (`pasRoll`) for duelists. Fight hooks wrap battleStart/petUnit/nextRound/hurt/onDeath/addSt; battle units keep them in `mpas` (the hero unit already has `pas` for class passives). Revealed with a floating "✦ Name" the first time they act. Holding a foe lists its passives (??? until shown). Card popup: Passives section, copy switcher, Fights/Duels toggles.
- Duels: your cards bring `pasDuel(c)` with your revealed ones; duelists roll theirs from a seed (opponent id + slot). Your unrevealed passives show "???" in duels too, and reveals in a duel come back via `pasreveal`. Deck points: each active Epic passive +1, Legendary +2. Deck list rows show the duel passives; tapping a monster row opens its card.
- Hidden until it first acts, or the card reaches Lv 10.
- Saved decks (duel.js): up to 6 in localStorage `wmt.duelDecks` = {act, list: [{name, mon, sup}]} (the old `wmt.duelDeck` becomes Deck 1). Deck chips in the Duel view switch the active deck; + New deck opens the editor on an empty deck (dropped again if cancelled empty). The editor has a name field, Save deck, Save as new deck, Build for me, Cancel, and Delete deck (asks first) when there is more than one.

### v0.49-updates branch: passives phase 2 and rolled stats
- Items (catalog, all `merchant: true` so they are not battle items or random shop stock): `i_appraise` Appraisal Scroll 1,500 (always at item shops and the Traveling Merchant), `i_rune` Rune of Change 5,000, `i_runed` Rune of Destiny (not sold). Runes have `notrade` and trades refuse them both ways.
- `pasuse {at, item}` (Passives.use): appraise reveals all; a rune rerolls (`reroll`, same odds; may land lower), clears pseen/pon/pdu, counts `runes` (max 3); Destiny rerolls until 3+ passives or a Legendary and does not count.
- Mimic drops (`mimicDrop`, added to fight drops at fight start): Gilded Mimic 100%, other Mimics by tier 3/6/12/25/50%; 1 in 1,000 runes is a Rune of Destiny (checked: tier-2 Mimic 6.1%, Destiny ~0.1%).
- Rune merchant: the daily Traveling Merchant carries `i_rune` one day in 14 (`runeDay`, same for everyone; checked 100 days in 1,400). Stock per player per visit (`runeLeft`: 1 at 70%, 2 at 25%, 3 at 5%), stored in `h.runeShop {w, left}`; the `deals` answer has `runeLeft`, shown on the shop tile as "N left" / "Sold out".
- Evolution (`evolvecard`): 5% chance one passive rises a tier (`evolveUp`); the answer has `pasUp`.
- Rolled stats (owner decision 23 Dec): dynStats stores `f.roll` {hp, atk, mag, def, spd} (each within ±0.2); a sealed card keeps it as `roll`. `petUnit` (monpas.js) applies it, so card faces, the card view, fights and duels (duelMon gets `c.roll`) all use it; the card view shows "Rolled stats: HP +11% · ...". Cards sealed before v0.49 have no roll and stay at the average.
- Harness: Server.java got a test-only `/items?id=&n=` endpoint.

### v0.49-updates: more of the card duels
- Full mode: decks carry `mode` ("quick" | "full"); `duelLim(d)` = Quick 10-20 cards / 40 points / 6 KOs, Full 30-40 / 80 / 10 KOs; copy caps 1 Legendary support card in Quick (2 in Full), 3 Epic. The editor has a mode switch; Build for me builds for the deck's mode; duels use `rules.ko`; `supduel` gets `mode` and pays ×1.6 in Full.
- Card versions in duels (design notes' deck points): Rare +1 point, Ultra +2, +1 per evolution, legends (regional tier 4+) 10 points and 4 energy to place. In play: Rare +8% stats and +10 HP, Ultra +15%, +20 HP and a third move, +5% per evolution, shiny +5 HP. The duel page shows "T1 · Rare/Ultra" or "Legend", a silver/gold glow and a foil sheen for shiny (`.var1/.var2/.cfoil`, `.m3` fits three moves). Duel cards now carry `role`.
- Wandering duelists on the map (`SupCards.mapDuelists`): 2 a day, 120-420 m from where you first look, Lv = the average of your 10 best cards (−1, +2), decks of 10 local monsters (wild/town/spirit pools of the land) and 10 local lore cards (C/U/R), mat by lore region. Stored in `h.mapDuel {day, list}`; the world answer has `duelists`; ids `w:<day>:<n>`. `oppAny` lets `supduel` take them; a beaten wanderer is `done` and moves on (a loss can be retried). Client: world.js markers (`duelistIcon`, a fan of card backs) and a challenge card (walk within 150 m; checks your deck first).

### NPC walking sprites (v0.49-updates)
- `art/npc.png`: 32 original townsfolk drawn by `tools/npc/gen.py` from `tools/npc/npcs.json` (no outside art; layered masks for body, hair, hats, robe/apron/cape, auto outline, walking bob). Same layout as `art/srw.png` (48x80 per character: 3 frames x 4 directions, 8 per row), so `srwDraw` draws them when a canvas has `_sheet = "npc"`.
- `npcCanvas(n | id, dir, tall, live)` and `NPC_LOOKS` (art.js) list them: villager_m, villager_f, farmer, guard, merchant, priest, scholar, smith, bard, child, elder, noble, ranger, nun, innkeeper, duelist, miner, sailor, monk, witch, knight, courier, chef, gardener, fisher, mage_npc, traveler, dancer, hunter, healer, gambler, pilgrim. To add more: add an entry to npcs.json (hair short/long/spiky/bun/bald, hat cap/wizard/hood/straw/helm/chef/bandana, outfit robe/apron, cape, beard, colours) and rerun gen.py.
- First use: wandering duelists walk the map as one of these (`duelistSprite` in world.js). Meant for future map NPCs.
- Boss duelist sprites (npc.png slots 33-36: boss_marisol, boss_kael, boss_bram, boss_selene): flowing hair, coral tiara / tricorn / top hat / crown, long coats or capes to the ground, a duel card held in the hand, and a coloured glow (`aura` in NPC_LOOKS, CSS `canvas.npcboss`). The Duel view's duelist list shows them walking. Owner: the 32 townsfolk are for wandering duelists; bosses get these unique ones.

### v0.49-updates: duel skills, boss duelists on the map, card duels with friends
- Duel skills (design notes' "TCG nodes"): `suptree {node}` / `suptreereset` (500 Lumens) in SupCards; points = Duelist level - 1, +1 for beating Selene (the Duelist Leader). Nodes: hp (+5 HP, 3 ranks), hand (+1 opening card), hex (-1 Ailment number, 2), place (first monster -1 energy), pts (+1 deck point, 5). Stored in `h.tcgTree`. Client panel `duelSkillsBox` in the Duel view; `duelLim` adds pts; `DUEL_SETUP.perks` reaches the engine as `G.perks` (mkUnit HP, begin() extra draw and placeDisc, ailNeed for your side). Friend duels use no perks (fair).
- Boss duelists on the map: `bossSpots()` (world.js) puts Marisol, Kael, Bram and Selene 350-800 m from where you first open the map, one per direction, fixed for the week (localStorage `wmt.bossSpots`). Markers use their boss sprites; locked ones say who to beat first; Duel within 150 m.
- Card duels with a friend nearby (design notes' phase 2): the friend's card on the map has "Card duel" (within 150 m, like the hero duel). `pvpChallenge` (duel.js) makes `rooms/<rid>` (kind "tcg") with your deck as duel data in the lobby and invites the friend; the live invite flow (`lvAsk`/`lvJoin`, wrapped) lets them accept with their current deck (`pvpJoin`). The host builds `setup` (both decks' data, rules by the host's mode) into the room and both open the duel page with `DUEL_SETUP.pvp = {role, rid, foeName, selfName}`.
  In the duel page, `tools/duel-pvp.js` is inlined by mkduel.py INSIDE the engine's block (the engine is block-scoped, so only code inside it can replace aiTurn/render/playCard...). Host: runs the duel, the friend plays the "ai" side; no AI; moves come from `rooms/<rid>/acts/<seq>`; every render pushes `rooms/<rid>/state` = {v, g (packed G, units' `c` as `cid`), pops, log}; a friend idle 2 minutes loses the turn, 3 times forfeits. Guest: overrides playCard/useMove/swap/nextTurn to send moves, shows each new state flipped (you/ai, owners, field owner swapped; its own idle timer off), shows the host's pops and log (names swapped), and the end screen. The friend's picks and full-hand discards are made automatically (AI choice) for now.
  Rewards: `supduel {opp: "pvp"}` = 40 duel XP and 60 Lumens for a win, 15/15 for a loss, rewarded 5 times a day (then 5 XP). No card offer. Firebase rules already allow any room member to write anywhere in the room.
  Harness: s148 plays a friend duel between two pages with an in-test store (`kvNet`). Test hook in the duel page: `PVPT()` returns the engine's own (possibly replaced) functions.
- Wording pass (owner reminder, 23 Dec 2026: player-facing text in the game's RPG style): monster passives are called "Traits" everywhere the player sees them (card view "Traits", Battle/Duel toggles, "Hidden. Revealed in battle or at Lv 10."), item and server messages, duel skills, deck editor, map duelist cards, friend duel invites and v0.49 notes now use crisp RPG wording (Deals, Restores, Grants, Inflicts; "Victory: claim 1 of 3 cards..."). Keep new text in this voice.

### v0.50-updates
- Bug (owner video, 23 Dec): boss duelists followed the explorer. Cause: the app's WebView had DOM storage off, so `localStorage` was null and every read/write silently failed; `bossSpots()` recomputed around the roaming explorer each time. Fixes: `setDomStorageEnabled(true)` in MainActivity (so saved decks, binder order, table/mat choices and boss spots now persist on phones), and `bossSpots()` anchors to your real location (`st.here`), keeps the spots in memory (`BOSS_SPOTS`) and only moves them when you are 5 km away or a new week starts. Harness: s149 (storage off + roaming).

### v0.51-updates
- Bug (owner video, 23 Dec): the Summon binder flickered in battle when turning pages (sheet blanked or went see-through). Causes: the 3D `rotateY` page flip inside a scrolling sheet (phone WebViews drop that layer for a frame) and the binder rebuild collapsing the sheet height. Fixes: flat translate3d slides (binder page turns everywhere), host height held during the turn (`binderTurn`, also blocks double taps mid-turn), and m3 sheets get their own layer (`translateZ(0)`). Harness: s150 (height never dips).
- Owner ask (23 Dec): bosses were bunched around the player; "they should be spread across the world, and for all other NPCs now and in the future". New `Scatter.java` (server): the world is cut into fixed squares per NPC kind; each square's dweller and exact spot come from a hash of (kind, period, square), never from the player's position, so NPCs are spread evenly, stay put, and are the same for everyone. `near(kind, period, lat, lon, cellM, chance, radiusM)`, `at(...)` (by square, for id checks), `nearest(...)`, `week()`.
  - Boss duelists: 2 km squares in a 2x2 pattern shifted weekly (every 4 km holds all four); every home within 3 km is drawn (marker `bd:<boss>:<cx>:<cy>`). Kael's title is now "Duelist of the Flame" (was "Wandering duelist").
  - Wandering duelists: 900 m squares, 4 in 10 hold one, new each day; id `w:<day>:<cx>:<cy>`; name, level, deck rebuilt from the square (`SupCards.wanderer`); beaten ids in `h.mapDuel.done`.
  - Boss lairs: 3 km squares, daily; merchants: 2 km squares at 60%, daily. The world sends `lairs`/`merchants` (all in sight) plus `lair`/`merchant` (nearest); the lair fight accepts any lair in sight (prefs `lairs`). Map markers `lair:<lat>,<lon>` / `merchant:<lat>,<lon>`; tapping sets `WD.data.lair/merchant` for the card.
  - Harness: s151 (fixed spots across a 1 km walk, wanderer beaten, cards), s152 (10 km overview picture). The harness compile now needs `$J/Scatter.java`.
- RULE: every map NPC, now and in the future, is placed through `Scatter` (pick a kind name, square size, chance and period). Never place NPCs relative to the player; only lures (monsters called to you) may do that.
- Faster riding (owner ask): mount speeds about 1.6x on their good ground (Hero.java override block "v0.51: mounts ride faster"; horse 3.5/2.9/1.8/0, wolf 2.4/2.6/3.2/.4, turtle water 4, griffin 3.5); vehicles in travel.js VEH: car road 4 / open 1.8, boat water 3.6, plane 7. Weak ground unchanged. Harness s153.
- Night map colours (owner screenshots of Mt Mayon): `body.adventure.night #map` used `hue-rotate(200deg)`, which turned land purple and the orange volcano / brown highland glows into a blue lake-like blob. Now an SVG colour-matrix filter `#wmtnight` (injected in round3.js) darkens and cools without turning hues: reds stay warm, greens green. Volcano glows softened and earthier in map-sharp.mjs (#b8562a .34, #8e3a1e .38). Harness s154 has the before/after swatches.
- Gear card (owner screenshot): Refine / Scrap buttons were pixel caps that broke apart; now `.gearact` two-line buttons in Nunito (bold action, small cost line). gear.js + menu3.css.

### v0.52-dungeons (branch, in progress)
- Owner design (23 Dec): dungeons remade. Movement like the overworld; battles like Last Cloudia on a SEPARATE screen; party of 4; overworld battles stay turn-based.
- Exploring (dungeon.js): stick `#dgjoy` + `#dgdash` (keyboard arrows in the harness) replace the D-pad. Free position `DG.fx/fy` (tiles + fraction), collision on the tile grid (`dgFreeR`), rAF loop `dgLoop`/`dgTick`. Crossing into a new tile runs the old tile rules via `dgStep` (chests, traps, stairs, portal, the god-weapon guardian/altar in gear.js keep working). Monsters roam their room and chase when they see you (`dgSight`, "!" bubble); touching one starts the fight; a monster you fled from backs off for 4.5 s (`e.calm`). Entities are placed with `dgPlace` (element `._e`), camera `dgCam`. Lighting canvas `#dglight` (`dgLight`): darkness, your light, dim light in rooms you have seen (`DG.seen`), torches (`DG.torches`, drawn on wall faces) with warm/cold glow per theme. Richer floor painter wraps `dgPaint` (stone variation, seams, cracks, wall shadows).
- Real-time battle (new rtbattle.js, loaded last): wraps `battleStart`; in a dungeon (`DG.on`) it sets `B.rt` (nextRound/nextTurn do nothing) and opens `#rtb`. Party: up to 4 non-pet heroes you can steer (tap a portrait) + pets as helpers. Stick moves your hero; with no input it auto-fights. Skills (first 4 usable of the hero: hit/magic/heal/buff/revive/cure/status/steal) have cooldown `2.5 + SP*0.35 s` (3..14) and cost SP; SP regains slowly and +1 per basic hit. Others (and you with Auto, saved in `wmt.rtauto`) use skills by simple AI (revive, heal under 55%, buffs early, else strongest attack). Damage formula mirrors doAction (weak 1.5x, broken 2x). Foes wind up (0.45 s, red "!") and miss if you step out of reach. Bosses (`boss`, or the fight's `dboss`/`trial`) get a break gauge (top bar with shields and known weak spots), a red-circle area blow every ~7-9 s (dodge it), and Break = stunned 5 s + double damage, shields return after. Waves of up to 3 (boss last). Flee asks twice (not from bosses). End: `rtFinish` -> `battleEnd(won, ran)` (rewards, dungeon portal, trial altar unchanged); the result card shows over the battle field (`#rtb.done`, `#battle.rtend`).
- Server: dungeon encounters with `rt:true` give 3-5 monsters (waves); the Elder boss brings 2 guards.
- CSS: all new rules at the end of game.css ("v0.52"). Note `.big` is the app's big-button class: never use it for game pieces (use `.rtbig`).
- Not in real time yet: items, sealing, monster Traits' per-turn effects (their stat parts from battleStart do apply).
- Harness: s156 (explore, party of 4, waves, boss with break, portal), s157 (camera), s159 (boss area blow screenshots).
- Layout pass (owner rule, 23 Dec: before any test build, check text/button alignment, overlaps and that buttons work, and fix them first). Harness s160 audits #dungeon, #rtb and the result at 360x740, 412x892 and 892x412: text spilling, controls off screen, controls overlapping, and clicks (stick, Dash, Leave, Auto, Flee, portrait switch, skill). Then look at the screenshots too (the audit missed an off-centre Dash label and the landscape layouts). Fixed: Dash centred; landscape dungeon message under the hero line; landscape battles use side columns (party + stick left, skills right, field full height).
- Owner ask (23 Dec): "larger maps and increase first login rewards".
  - Dungeon floors 44x32 (was 30x22), up to 11 rooms (was 7) of 5-9 x 4-7, plus a few loop corridors; server chest index limit raised to 80. Corner map `#dgmini` (`dgMini`): seen ground (`DG.seenT`), chests, stairs/portal/boss once seen, you. Harness s161 checks every room and thing is reachable.
  - Starter pack (new heroes): 10 Potions, 3 Hi-Potions, 5 Ethers, 10 Seal Cards, 3 Great Seal Cards, 12 Iron Ore, 2 Weapon Boxes, 2 Armor Boxes, 1 Dungeon Key + 1000 Lumens (`STARTER_COINS`, `h.packCoins`); welcome gift 3 trinkets (was 2). The pack window: readable names, 4 columns in landscape, scrolls if needed. Existing heroes already had their pack (`h.pack`) and are not topped up.
- Owner ask (23 Dec): ranged weapons attack from range; an Attack button. `RT_REACH`: bow 200, gun 210, staff 175, whip 96, spear 74, else 54 (foes/cards: 150 if magic, else melee). Ranged units hold about 4/5 of their reach and step back when a foe gets close. Ranged basic attacks and magic foes' blows are visible shots (`rtShot`: arrow, bullet, orb; the blow lands on arrival). The hero you steer strikes only with the Attack button (`.rtatk`, tap or hold: `RT.atkHold`/`RT.atkTap`) unless Auto is on; the others fight by themselves. Ranged heroes no longer dash in with single-target hit skills. s160 now also tests holding Attack and the archer's distance.
- Wording pass (owner reminder: RPG text style) on all v0.52 text: battle (Can't escape!, Flee?, Defeated…, Evaded, Steal failed, Shield restored, Acts on its own, Recharging, "0 SP", Attack "Hold to chain"), dungeon ("<Theme> · Floor 1 · Seek the stairs down", "Floor 2 · The boss awaits in the deepest room", "Found …!", "A spike trap! −n HP", "The boss is vanquished! Enter the portal to claim the treasure", "Your party was carried out of the dungeon"; Leave asks "Leave?" with the message "Tap again to leave. Treasure is lost", resets after 4 s), title bar "Floor", starter pack text. Top bar never wraps (#dgexit nowrap, title ellipsis).
- Owner asks (23 Dec): larger battle areas; a Dodge button beside Attack. The battlefield is 1.7x the view wide and 1.45x tall (`#rtworld` inside `#rtfield`, `RT.VW/VH` view, `RT.W/H` world); `rtCam` follows the steered hero, aimed at the midpoint with its foe; red edge arrows (`#rtedges`, gold for the boss) point to foes out of view. Dodge (`rtDodge`, `.rtdodge` beside `.rtatk`, half a row each): a 0.22 s dash (stick direction, else away from the nearest foe), 0.45 s of no damage (`m.inv`, checked in `rtHit`, AoE included), 1.6 s recharge with a sweep. Allies on their own step out of boss red circles; ranged allies back off at 55% of reach. s160 tests the dodge.
- Owner ask (23 Dec): Auto for turn-based battles. New tbauto.js (loaded before rtbattle.js): `#bauto` pill beside Run ("Auto" / "Auto: On", saved in `wmt.tbauto`). On: the hero and every commanded recruit get `ai = true` (old value kept in `u.tbaWas`, restored when switched off), so the normal turn flow runs `allyAct` for them (revive, heal under 45%, best weak-spot strike, BP boost on a Break). Switching on during your turn hands that turn over at once (planning mode: `planNext`). Hidden in real-time dungeon battles. Harness s163 (3 sizes: placement, battle finishes with no input, off restores manual).
- Owner ask (24 Dec): "Add some music". New music.js (loaded before tbauto.js): a small Web Audio chiptune synth (pulse 12/25/50%, triangle, noise drums, an echo for dungeons) playing six ORIGINAL pieces written in code (`MUS_SONGS`, eighth-note grids, chords drive bass and arpeggio): map "Footpath Morning", battle "Steel and Courage", boss "The Crowned Shadow", dungeon "Lantern in the Deep", card duels "The Lamplit Table", victory "Hard-Won Day" (plays once). `musWhere()` picks the piece every 0.5 s: duel overlay, victory result, real-time battle (boss if one), turn battle (boss fights), dungeon, adventure map/menus; the travel-alarm screens stay silent; pauses when the app is hidden. Options > Sound gets Music On/Off, Music volume (Quiet/Medium/Loud), and "Your own tracks" (`musOwnSheet`: pick an audio file per place, kept in IndexedDB "wmt-music", Reset returns to the game piece). Settings in `wmt.music`. MainActivity: `setMediaPlaybackRequiresUserGesture(false)` and the file chooser opens audio when the page asks for audio. Harness s164 (where each piece plays, options, tracks sheet at 3 sizes, renders each piece to WAV via OfflineAudioContext); s160's audit now also flags text under buttons and ignores rows clipped by scrolling lists.
- Known, not new: in Options the help box overlays the end of the scrolling list (the last row scrolls clear above it).
- Owner ask (24 Dec): lofi music. music.js now has two styles: "lofi" (default) and "chip" (the first set). `MUS_LOFI`: map "Rainy Window Walk" 82 bpm, battle "Steady Focus" 92, boss "Heavy Clouds" 86, dungeon "Candle Corridors" 68 (echo), card duels "Tavern Tea" 80, victory "Small Win" 84 (once); seventh chords (`musChord` maj7/m7/7/m7b5), pads ("X" strikes the bar's chord voiced 3-5-7-9 between E3 and G5), soft electric piano `musKeys` (sine + soft triangle an octave up, tape wobble LFO on detune), sine bass, soft drums, warm lowpass (2.3 kHz) and looping vinyl crackle. `musStep` plays one step (also used by the preview renderer). Options > Sound: "Music style" Lofi/Chiptune.
- RULE (owner, 24 Dec): every text must have good contrast against what is behind it (WCAG AA: 4.5:1, large text 3:1). tools/audit/contrast.js (also in the harness) scans visible text and ::before/::after text, skipping text over pictures/canvas; harness s166 runs it over the travel screen, every game tab, every Options tab, the tracks sheet, turn battle (incl. the waiting hint, fast mode), result, dungeon and real-time battle (incl. no-SP skills). Fixes live in contrast.css (loaded last): the turn hint was 1.2:1 (now dark brown), inactive sub-tabs, Options tabs and arrows darker, Guild reward labels 11 px and darker, greyed-out commands muted but readable (no half-transparent text). Run it before each test build alongside s160.
- Owner asks (24 Dec): no static on lofi; lofi is the NIGHT sound; early morning / morning / afternoon / late afternoon sounds by real time, pleasing and soft like background ambience; the overworld colours follow the hour too.
  - `todPeriod()` (music.js): dawn 5-7, morning 7-11, noon 11-15, golden 15-19, night 19-5 (the game's own night). `window.TOD_FORCE` overrides it for tests.
  - Music style "tod" (default; old saved "lofi" migrates once, `v: 2`), "lofi" (night sound all day), "chip". Vinyl crackle removed. `MUS_DAYMAP`: map tunes "First Light" (dawn), "Dew on the Trail" (morning), "Market Square Sun" (afternoon), "Golden Hour Road" (late afternoon); night keeps "Rainy Window Walk". Battles/dungeons/duels keep the lofi tunes but take the hour's instruments (`MUS_PAL`): dawn music box + strings (soft kit), morning flute + plucked strum (light kit), afternoon marimba + keys, late afternoon keys + strings (brush kit), night lofi. Daylight chain `MUS.day` (5.2 kHz top cut + generated reverb). The playing piece is held in `MUS.play.S`, so an hour change mid-loop is safe; `musUpdate` restarts on a new hour.
  - Levels `MUS_VOLS` .12/.24/.36: about -39/-33/-30 dBFS RMS (s168 measures every hour).
  - Overworld: round3.js `todApply()` sets body `tod-dawn|morning|noon|golden|night` (+ `night`) each minute; SVG filters wmtdawn/wmtmorning/wmtgolden/wmtnight; game.css adds a sky glow per hour on `#map::after` (with the vignette). s168 photographs a painted sample landscape under all five.
  - Contrast: real-time skills no longer fade (not-ready = muted background), "SP" cost dark red when short.
- Owner asks (24 Dec): soften the bass (a fade, not a thump); fade when the music changes; battles, dungeons and the rest should also change with the hour; keep the bass/softness rules everywhere.
  - `musSoftBass`: sine through a 320 Hz lowpass, swells in (~0.15 s, setTargetAtTime) and eases out (~0.35 s); used by lofi, daylight AND chiptune. Kicks are rounder and lighter (start from silence, 74-78 Hz). s168 measured the low end's sharpest jumps falling to about a third to a half.
  - `musPlay` fades: `musFade` ramps `MUS.out` (and your own track's volume) to 0 over 0.9 s (0.35 s before the victory fanfare), switches, then fades in over 1.4 s (0.3 s for victory). Leaving the adventure fades out too. s169 samples the level during a map -> battle change.
  - `MUS_ARR` + `musArrange`: for each daytime hour, battle/boss/dungeon/duel/victory are rearranged (key: dawn +2, morning +5, afternoon -5, late afternoon -2; pace .85/.96/1.04/.9, boss never under .95; the hour's pad, bass and drum grooves; victory keeps its rhythm) and played on the hour's instruments; names get the hour, e.g. "Steady Focus (Morning)". Night keeps the lofi originals.
- Owner ask (24 Dec): battles a bit faster and upbeat, still cozy. Battle theme 108 bpm (was 92), boss 100 (was 86), `fight: true`: bouncing bass "R . 5 R . 5 O .", off-beat chord stabs (strings palettes use "X - - X - - X -"), a livelier kit with soft hats but a lighter kick (`kit "fight"`, lofi night kick .34). In daytime arrangements fights never slow down (tempo factor at least 1; afternoon 112/104). Map, dungeon and duel stay calm.
- Owner ask (24 Dec): skill sound effects. New sfx.js (after rtbattle.js): soft synth effects on their own output (`SFX.out` -> 6.5 kHz lowpass -> compressor), independent of the music fades. `SFX_LIB`: swish (blades), thump (blunt, monster blows), twang (bow), pop (gun), fire, ice, thunder, wind, earth, water, light, dark, poison, magic, heal, buff, debuff (status), revive, coin (steal), brk (Break), dodge, ko, miss. `sfxFor(skill, weapon)` picks by kind, then element (`type`), then weapon. Hooks: turn battles wrap doAction, monsterMove and shatter; real-time wraps rtUse, rtBasic, rtHit (foe blows), rtDodge, rtKo and rtFloat (Break, Evaded). Repeats of one sound within 45 ms are dropped. Options > Sound > Sound effects On/Off (`wmt.sfx`). Harness s170 (sounds heard in both battle kinds, off switch, Options row, a rendered reel).
- Owner ask (24 Dec): sound effects in the TCG. duel/index.html calls `parent.sfx` (sfx.js), hooked on the duel's own effects so sounds land with the animations: fxHit (element, or swish/magic/dark for drain, extra thump on crit/weak), fxKO, fxShield (shield ting / Break crack), fxStatus (per status), trapFlip, playCard (card), draw (yours), swap, startTurn (your-turn chime), makeDie().roll (dice rattle + landing knock). New SFX_LIB entries: card, draw, dice, diceland, trap, shield, turn, sleep. Harness s172.
- Owner ask (24 Dec): End Turn glows only when nothing is left to do, and the turn ends itself 5 s later. `canActNow()`: a hand card counts only if affordable AND `playPlan` finds somewhere for it (`cardHasUse`); a monster only if not acted, not skipped (Broken) or in SKIP ailments, and has an affordable usable move. Swaps don't count. Tier-1 monsters cost 0 to place, so with an empty slot you can still act. A 250 ms timer (paused while picking, swapping, targeting, dice rolling or effects play) counts "End turn (n)" and ends the turn with "No moves left: turn ended." (afk reset; the 15 s idle timer still exists). DUELT() also exposes useMove, playCard, canActNow for tests. Harness s173.

## v0.52 released (24 Dec 2026)
- Version 0.52, code 58. Branch v0.52-dungeons merged into main; build run 51489867463, published by run 51490105802 with notes/v0.52.md. The next release is 0.53, code 59.
- Bug (owner video, 24 Dec, v0.52): picking a spot in Wake Me There mode, then switching to RPG mode, left the spot sheet open: the game map was squeezed into the top half (sometimes blank) and the HUD, stick and buttons piled up. Fix in worldOn: a picked spot with no alarm running is dropped (`unchoose`) before the adventure layout is set, and the map is resized next frame. A running alarm keeps its destination and trip card. Harness s174.

## v0.53 work (on main, not released)
- Owner ask (24 Dec): clouds, weather and climate effects, toggleable; thunderstorms, typhoons and other severe weather, live, worldwide.
  - Server (Hero.weather): Open-Meteo now also returns cloud_cover, wind_speed_10m, wind_gusts_10m, wind_direction_10m, precipitation. New `severe()` -> sev: cyclone (gusts >= 118 km/h with rain/thunder), blizzard (snow, wind 40+ or gusts 56+), hail (codes 96/99), gale (gusts >= 75), downpour (>= 7.6 mm/h), heat (>= 38 C), freeze (<= -15 C). `cycloneName()`: Typhoon (N hemisphere, lon 100..180), Hurricane (N hemisphere, lon -180..-10), Cyclone elsewhere. Base `kind` is unchanged, so existing weather rules still work.
  - wxfx.js (after sfx.js): `WX_SEV` adds element effects (wxMult wrapper), the HUD line shows the severe name, the battle weather box lists its effects, and a plain safety note shows once a day per severe kind. The half-resolution canvas `#wxcv` inside #map (adventure only, paused when hidden) draws: season tint (`wxSeason`: tropics wet/dry by hemisphere, else four seasons flipped south of the equator; petals/leaves in calm spring/autumn), gloom, cloud shadows (count from cloud cover, drift with the real wind), rain/downpour, snow/blizzard, hail, gale streaks and leaves, fog bands and haze, heat pulse, frost vignette, lightning with bolts and a distant `rumble` sfx (soft glow only under Reduce motion, `M3.calm`). Options > Display: Clouds, Weather effects, Seasons (`wmt.wxfx`). Test hooks: `WXFX_FORCE`, `WXFX_MONTH`. Harness s175.
- Owner asks (24 Dec): recruit personalities; recruits roam the world for players to talk to, with lines that fit their personality and where they are (places, food, the adventure, the weather); NPCs move around like monsters.
  - personality.js (after wxfx.js): `PERSONA` (10: Brave, Cheerful, Stoic, Grumpy, Shy, Cocky, Wise, Mischievous, Gentle, Hot-headed, each with a Trait), `PERSONA_OF` fitted per recruit (soul champions get a steady hash pick), `PL` lines per personality: greeting, ground (road/open/forest/water), town, dungeon, hour (todPeriod), weather (clear/cloudy/rain/storm/snow/fog/hot/cold/severe with the storm's local name), food, season, adventure, contract, plus battle lines (start, trait, skill, low, ko, win).
  - Food by region (`personaFoods`): Philippines (Bicol extras; Simbang Gabi/Noche Buena foods 16-31 Dec), Japan, Korea, China, SE Asia, South Asia, Middle East, Europe, Africa, the Americas, Oceania; hot soup in rain/cold, cold treats in heat.
  - Traits (`persHit`, used by hurt() wrapper and rtHit): Brave ATK +5% below half HP; Cheerful party SPD +3% (battle start); Stoic damage taken -4% (the plan said -5% from crits, but foes never crit here); Grumpy 5% counter (turn battles); Shy 5% evade + targeted less (pickTarget); Cocky 5% crit x1.5 + targeted more; Wise spells +5%; Mischievous 6% to pocket 1-3 Lumens (B.stolen); Gentle heals +2% (doAction); Hot-headed fire +5%, takes 3% more. Speech bubbles `.pbubble` (throttled, 7 s per line kind).
  - Party tab: `.ptag` under each recruit (personality · Trait).
  - Roaming: server `Hero.folk()` on the world grid (Scatter "folk", 1.6 km cells, 45%, new spots every 4 h, same for everyone, active team left out, each recruit once). Map markers `folk:<key>` (`.folkm` with a "…" bubble). Tap: `folkCard` (talk within 200 m; Talk cycles lines; Contract quotes their mission and progress; Recruit when done; Join the team for benched recruits).
  - NPC strolling: merchants, wandering duelists, boss duelists and roaming recruits use `wander()` around their fixed grid spot (lairs, shops, dungeons stay put).
  - Harness: s176 (plus a test-only /party endpoint in harness Server.java).
- Text check (24 Dec, owner asked): battle weather chips got a dark backing (landscape was 4.0:1); base and severe weather effects merge into one chip per element (`wxEffectsText`, also in the HUD line); the battle log names severe weather with its two strongest effects so it stays on one line at 360 px. Harness s177 (layout + contrast + one-line checks at 360x740 and 892x412; run each size on a fresh server, `SZ=892x412`), s178 (text width probe).
- Owner asks (24 Dec): Antarctica as the monster realm, the origin of all monsters (strong foes, a teleport warning, lore-accurate text, high rewards); treasure chests at fixed spots worldwide; a Chest Finder drop that locates chests within 30 km.
  - Why Antarctica was empty: the client hides monsters by zone read from the map (houses, roads, parks, water); polar ice has none of those, so realm spawns now skip the zone filter (`s.realm`).
  - Server: south of 60 S (`realm()`, the Antarctic Treaty line) `realmCell` spawns 3-5 monsters per cell from every land monster of every region (70% tier 3+), rare 5% / ultra 1%, flagged `realm`; `realmLevel` = 60 + (tier-1)*8 + lr*14 (+variant/shiny), never scaled to the hero; kin of no higher tier join. Realm fights: coins x3, XP x2.5, cap 600, a guaranteed loot roll, 35% Dungeon Key, 30% Seal Card+, 10% Chest Finder (`fight.realm`). World data carries `realm`.
  - Chests: Scatter "chest" with period "fixed" (4 km cells, 50%), shown within 4 km; per hero `h.chests` {id: openedAt}, refills after 7 days. `chest` action (within 110 m): 2-4 items from CHEST_LOOT (+2-4 ore) and 40-200 Lumens, 20% gear; realm chests 4-6 items, always gear, Lumens x4. `chestfind` action uses one `i_chestfind` (price 0, nosell; shops list only priced items) and returns up to 12 unopened chests within 30 km, nearest first. Chest Finder drops: 1.5% of battles, 10% realm battles, chest loot.
  - Client realm.js (after personality.js): `REALM` lore (Terra Australis Incognita on old maps; Ui-te-Rangiora's frozen sea from Polynesian tradition), spirit-journey warning (`realmWarn`, Turn back / Venture on, sticky buttons, landscape fit), once-a-day realm welcome, chest markers (pixel `chestCanvas`, realm chests ice-blue, found chests glow), `chestCard` (Open within 110 m, loot list), Chest Finder HUD button (`chestFind`: found chests kept 24 h in `wmt.chestfound`, toast with distance and compass direction). overworld.js `realmLevel` mirrors the server.
  - Harness s179 (`SZ=` sizes): chests, loot, refill refusal, finder, shop exclusion, warning (layout/contrast/buttons visible and equal), realm spawns/levels/fight rewards.
- notes/MONSTER_SPEC.md (24 Dec): checklist for adding monsters (catalog fields, moves, tricks, what is automatic, art, lore, checks), written for the other chat adding the cozy monsters.
- Fix (24 Dec, owner said yes): hidden passive rolls, rerolls (Runes) and Mimic rune odds read the monster tier through `Passives.mt()` -> `Hero.tierOf()`, so older monsters whose tier lives in TIER_LIST no longer roll as tier 1 (Kitsune now tier-3 odds, Nessie legendary-roamer odds). Passives already on cards are kept. Still reading the raw `tier` field (default 1, not changed): SupCards support-card drop odds, Hero.shieldBonus, and the client TCG (cardMonster/duelTier/duelIsLegend/duelMonPts), where a change would raise deck points for older cards.
- Fix (24 Dec, owner said yes, card duels included): the catalog fills in `tier` for every monster at load (from TIER_LIST, unlisted = 2), so support-card drop odds, shield bonus and the card duel (card strength, legend status, deck points) use real tiers. Older cards cost more now (tier 3 = 3 pt, tier 4 = 5, regional tier 4+ legends = 10), so some saved decks may be over budget: the editor now says "Deck points: N of M. Remove cards to fit." Disabled duel skill "+" made readable (was 1.7:1). Harness s180.
- Owner ask (24 Dec): mountains and volcanoes looked like paintbrush spots (blurred circles; the icon layer was turned off on 20 Dec). New owmtn.js: each peak (mountain_peak, class peak from 500 m, every volcano) becomes a patterned massif with a dark outline: khaki foothills (r = 750 + ele*0.55 m, so a range merges), a grey upper band from 1100 m, a snowy crown from 2200 m; volcanoes get basalt with lava veins (1.5 km), a glowing crater and a lava pool. Pixel patterns are drawn in code (128 px tiles, pixelRatio 2). GeoJSON source `owmtn`, refreshed on map idle, top 260 peaks. map-sharp.mjs calls `owMountainsSetup` under the water layer and `owMountainsOff` when leaving the overworld; layer ids keep the ow-volc prefix for dryAt. Harness s181 renders sample peaks on a blank MapLibre map.
- Owner ask (24 Dec): shaders on mountains and volcanoes. Done with map layers (no custom GL): cast shadows south-east (fill-translate + blurred edge), sunlit slopes (`lit` blob offset NW, warm light) and shaded far sides (`shade` blob offset SE), soft edges that scale with zoom; `OWM_LIGHT` per time of day (long warm shadows at dawn and golden hour, short at noon, cool and dim at night; the lava brightens at night), applied by `owmLight` on map idle; `owmPulse` breathes the crater glow about 6 times a second (paused when hidden). Harness s181 renders the hours.

## Parallel work (24 Dec, Chat A)
- Another chat (Chat B) is adding cozy creatures and a day and night cycle for creatures. Rules for both sides are in notes/COORDINATION.md (pull/rebase, who owns which files, wrap-only hooks, the existing time-of-day clocks, checks, append-only notes). Monster fields: notes/MONSTER_SPEC.md. Draft player notes for the next release: notes/v0.53.md (v0.53, code 59; not published, waiting for the owner).

## v0.53 released (24 Dec 2026)
- Version 0.53, code 59. Build run 51515578504, published by run 51515805357 with notes/v0.53.md. The next release is 0.54, code 60.
## Cozy family and day/night creatures (24 Dec, Chat B; ships in v0.54)
Owner asks (24 Dec): the monsters were all creatures of the dark; add a cozy family of 80 from folklore, holidays and rumours worldwide (no one country favoured; one-of-a-kind beings are bosses; spawn often near their story's origin); cozy by day, dark at night; items that call every kind; hidden passives for the new mechanics; follow notes/MONSTER_SPEC.md.
- Data: notes/stage4/cozy_data.py (80 rows) -> `python3 notes/stage4/cozygen.py` writes `CatalogCozy.java` (merged in `Hero.catalog()` after Catalog6, before the tier fill) and the end blocks of `monsters.js` (MONSTER_LOOK, ABIL_OWN) and `lore.js` (LORE), between "v0.54 cozy family" begin/end markers (a rerun replaces only the block). 21 bosses (tier 5, area boss), the rest tier 1-4. Fields beyond the spec: `cozy`, `fresh` (the 80 new ones), `origin` (land of the tale: seen more often there, not only there; unlike `region` it does not make a legend), `nightok` (cozy that also roam at night), `only` [[m1,d1,m2,d2]] holiday window, `boost` (seen 3x in a window), `winter` (Jack Frost: winter by hemisphere, never in the tropics), `rumor`, `wip` (no art yet: kept out of every pool; cozygen sets it when art/hd/<id>.webp is missing). The catalog also marks 29 older friendly monsters `cozy` (OLD_COZY in cozygen).
- Art: owner's Gemini pictures (1024 px, cream background) -> `python3 -I notes/stage4/cozyart.py <folder>` cuts the background and writes art/hd (256 webp), art/bust (192 webp), art/mon (64) and art/map (32). Sprite ids: their own line after the two id lists in sprites.js.
- Server (Hero.java): `todOf(Calendar)` / `todAt` / `nightAt` (the five client periods), optional catalog field `tod` (`todFits`, checked in `timeFits(..., period)` and `poolFam`); families FAM_ALL/DAY/NIGHT, `famFits`, `seasonOk`, `poolFam` (`pool()` itself now skips `fresh` and `wip`, so dungeons, tower and decks are unchanged), `cozyLocal` (home-land pick 12% per local kind, max 35%; night keeps the 30% legend pick), `famNow`, `bellOn`, `lairBoss` (cozy boss by day, the week's `boss()` at night). `cell()` -> `cellFam(cx, cy, slot, fam)`: realm branch still first, sid `slot:cx:cy:i` (a Twilight Bell's spawns use index `TWI` = 100 and up; `isTwi(sid)`), tier/lr fields and the water block kept. `world()` uses FAM_ALL while the bell rings; lure branch takes `twi` (Twilight Lure) and water/dry areas; new action `bell` (30 min, stacks; `bellUntil` pref, sent in state with `night`). New REGIONS boxes at the start of the list (SG TT BT LK HI FJ CU DK NL CZ HU RS BJ CI NP SE FI IQ MM PG ZW ZM MG CG NG TR IR MN KZ CL AR CO). STAPLES adds i_twilure, i_bell.
- Small change in Chat A code: `realmPool` skips monsters failing `seasonOk` (out-of-season holiday figures, `wip`); its pool is otherwise unchanged. The guild board skips `fresh`.
- Hidden passives (Passives.java): `sunlit` and `friendly` (cozy only), `moonlit` (dark only), `gift` (cozy only), `lullaby`, `quick` (Epic); `famOf(m)`, family-aware `roll`/`pick`/`forFoes`/`ensure`/`reroll`/`evolveUp` on top of Chat A's `mt()` real-tier fix; `giftDrop` (a Gift Giver foe adds a gift item to the fight's drops). Client monpas.js: PAS texts and hooks (Sunlit/Moonlit +10% ATK/MAG by the clock, Friendly ally DEF +5% and +15% seal chance as a foe, Lullaby 30% Sleep at battle start, Gift Giver ally heals 15% on falling, Quickstep 25% second turn via a `nextRound` wrapper); `pasRoll(..., fam)` for duelists (duel.js passes `pasFam(id)`).
- Duel page (tcg/prototype/index.html and the app copy assets/duel/index.html, edited identically, additive): six TRAITS with `f` family, `isDay()` (the app's clock via parent `dnNight()`), family-aware `rollTraits`, `stat()` (+3 ATK/MAG by the clock, Friendly DEF +2), placement hook (Lullaby), knockout sweep (Gift Giver draws 1 if the deck has cards and the hand is not full), Quickstep in `useMove` (20%, once a turn; `u.qk` reset in `startTurn`).
- Client daynight.js (last script): `dnNight()` on music.js `todPeriod()` (so `window.TOD_FORCE` works), wraps `monsterPreview` (Roams line), `sealChance` (Friendly), `hudDraw` (lure count includes the new items), `lureCard` (keeps the original, adds Twilight Lure and Bell), `cardBiome` (cozy bosses get snow/sea/spirit/autumn/grass card backdrops); bell timer tag under #hudstrip. art.js: icons for i_twilure, i_bell (tints). cozy.css: lure card rows, #belltag.
- Tests (lab): spawns at 10:00 / 22:00 / bell in Manila, Stockholm, Accra, Mexico City, Sydney (day all cozy, ~75 kinds; night ~2% night-ok cozy), seasons, lair bosses, passive roll families, the six traits in battle and duel, hybrids (570 skills, 0 problems), fit audit.
- Landscape fixes (owner, 24 Dec): new landfit.js (last script) wraps battle43.js `FIELD_L` (foes lower in the field, same V; with 4-5 foes the outer two stand beside the party for a wide arc; each spot limited so labels end above any hero they sit over and above #blog) and `b45` (battle45's label lift is undone for a foe whose labels are clear of the party). cozy.css (landscape, max-height 600): foe sprite box 66px and no zoom (battle43 zoom set to 1 there: a zoomed sprite reports its size before the zoom and sank into its name tag), narrower name tags on the outer two of 4-5, special-art button puts "Special" on its own line, #torder .tnow 50%, bag grid 8 a row, binder max 400px centred (pockets had grown with the screen while cards stayed card-sized), lure card rows of six; everywhere: #ghud and #hudstrip hug their contents (max 560px), spawn preview art beside its name, darker bag upgrade arrow.


## Dungeon overhaul (24 Dec, Chat A, for v0.54)
- Owner chose: look and atmosphere, room variety, depth and bosses, rewards and traps; short runs (5-10 min); a power-up pick between floors.
- dgart.js: per-theme painter (`DGA`): floors (cave earth, crypt slate, ruins sandstone, grotto wet stone), wall faces (rock, brick, blocks with vines, coral and cobwebs), rim, drawn wall torches (blue flames in crypt and grotto), props per theme (`DGA_PROPS`; tall ones stand against walls, never in doorways, and block via `DG.block`), moving air on the light canvas (drips, wisps, golden motes, bubbles; off under Reduce motion), and the real-time battle ground in the dungeon's theme (rtFloor wrapper).
- dungeon.js `dgFloor`: 38x28 map, 3 floors (`DG_FLOORS`), up to 8 rooms; middle rooms get a kind: fight, pack (3 monsters, one fight with 5-6 foes, rich chest), spring (heal 45% HP/SP once per floor), shrine (random power-up), merchant (floor 2), puzzle (3 plates unseal a rich chest), treasure, traps; side rooms: vault behind a locked door (key on the same floor) and secret room behind a cracked wall (bump to break). Traps are visible and cycle (spike, dart, gas per theme); dashing over them is safe. `dgFree` respects `DG.block`.
- dgplus.js: difficulty sheet at the entrance (Normal / Hard +5 Lv x1.6 / Nightmare +12 Lv x2.5), interactions (dgStep wrapper; stairs open the power-up pick), bump handling and traps (dgTick wrapper), packs (dgFight/battleEnd wrappers), merchant sheet, power-ups `DGP_BOONS` (vigor, fury, swift, iron, focus, mend, plunder, lucky, ward) applied in rtStart/rtCd/rtDmgMul, minimap markers, boss tricks (rtFoe wrapper; the floor-3 boss gets `mech` = theme): cave falling rocks (3 circles), crypt raises 2 skeletons at 67% and 34%, ruins ward (25% damage while guards stand), grotto tidal wave (a band across the field).
- Server (Hero.dungeon): `diff`/`mult` on the run, ops `fountain`, `buy` (5 supplies at 1.3x), `boon`, `mend`, trap kinds (spike 10%, dart 7%, gas 6%, Ward halves), rich chests (x3 Lumens, extra roll, 35% gear), Plunder/Fortune, clear pays (60 + 6*lv) x mult with extra rolls on Hard/Nightmare (+Dungeon Key on Nightmare). Bosses by theme `DUN_BOSSES` (weekly), titles `DUN_TITLE` (Deep Tyrant, Barrow Lord, Ruin Warden, Tide Terror). rtbattle.js has a `rtDmgMul` hook.
- Harness: s182 (playthrough captures), s183 (difficulty, floors, every room feature, traps, power-ups, boss tricks; `SZ=`), s184 (debug). Older dungeon tests now pass `diff: 'normal'`.

## v0.54 released (24 Dec 2026, Chat B, owner said "Publish")
- Version 0.54, code 60. Build run 51525767319 (commit c6984f3: the cozy family and landscape fixes), published by run 51527383911 with notes/v0.54.md.
- The dungeon overhaul (4e541a1, 607e8b4) reached main after that build, so it is not in the v0.54 APK even though the v0.54 tag points at a later commit. It ships in the next release, 0.55, code 61: start notes/v0.55.md for it.
- Fix (24 Dec, Chat B, owner video): the epic sealing scene (rune circle, light pillars, the sealed card, "ULTRA SEALED!") stopped after the card flew: sealfx.js had a helper `function sfx(L, cls, x, y)`, and sfx.js (sound effects, loaded later) declares `function sfx(name, delay)`, which replaced it, so every seal threw at its first ring. Renamed the seal helper to `sealSfx`. A scan of every script in index.html finds no other function declared twice. Rule for both chats: before naming a new top-level function, grep the assets for the name.

## Chat A — dungeon battle skills (rtskills.js, loaded after dgplus.js)
- Loadout: localStorage `wmt.rtload` {hero|rid|pet:id: [skill ids]}; `rtLoadoutSheet()`; button injected into the dgplus entrance sheet.
- Wraps (never redeclared): dungeonStart, rtStart (loadout order, SP ≥ 50%), rtHit (Limit gain), rtBasic (+2% SP), rtFloat ("break" → party SP/Limit + 3 s chain; "Evaded" after a dodge → hero combo 2.5 s), rtDodge, rtDmgMul (×1.25 in combo), rtAlly (auto ultimate unless Hold), rtAiSkill (orders), rtSkills (ultimate/duo row, Weak tag), rtParty/rtPartyBars (Limit bar, order tag).
- Ultimates reuse RECRUIT[rid].ult / limitOf(job) / JOB_LIMIT; duo = RECRUIT[rid].duo, 50 Limit each. Hero ultimates count toward `wmt.limit.<job>` evolution.
- Test: harness s187.py.

## v0.55 (code 61) — Chat A, owner said "Yes" to publish
- Ships the dungeon overhaul, dungeon battle skills (rtskills.js) and the sealing-scene fix. Notes: notes/v0.55.md. Next release: 0.56, code 62.

## Clouds pinned to the map (Chat A, a2bec65)
- wxfx.js: cloud shadows use `wxMapOff()` — an anchor lat/lon projected each frame via `map.project`, scale 2^(zoom − z at seeding) clamped 0.6–1.8, re-anchored without a jump when 6000 px away. The field repeats across the screen. Rain, fog and tints stay screen-fixed. Test: harness s188.py.

## Random dungeons, 24 themes, rarity; free card packs (Chat A)
- Server Hero.java: `DUN_THEMES` (id, name, base cave|crypt|ruins|sea, area, monsters, bosses, title), `DUN_RAR` (floors, w, h, rooms, +lv, mult, weight 50/27/14/7/2). Map dungeons roll theme and rarity from week + place (`dunHash`); keys roll at random. The run carries theme, tname, base, rar, rarName, floors, w, h, rooms, mons, bossId. Ops `inspect` (uses i_dlens, remembered in prefs `dunSeen`) and `seen`. The difficulty choice is gone (`diff` is ignored).
- Item `i_dlens` Dungeon Lens (60 Lumens). Legendary clears drop 2 lenses; Epic and up drop a Dungeon Key.
- Client: dgFloor sizes, floors, rooms and monsters from the run; dgart has 20 palettes on 4 base patterns (`A.pat`) plus ember, snow, spore, leaf and star particles. The entrance sheet (dgplus) is now "Unknown Dungeon"; start with `{go: true}` to skip it. Boss tricks use `DG.run.base`.
- SupCards: `suppack {free:true}` uses the daily pack (`freePack` day), then `starterPacks` (5, given once). supinfo `free` = packs available.
- Tests: harness s190 (random, rarity, lens, sizes, packs), s191 (map card, parlour), s193 (dungeon top bar contrast across themes).

## v0.56 (code 62) — Chat A, owner said "Yes" to publish
- Ships random dungeons (24 themes, rarity, Dungeon Lens), free daily and welcome card packs, clouds pinned to the map. Notes: notes/v0.56.md. Next release: 0.57, code 63.

## Epic combat sounds, stray special button (Chat A)
- sfx.js: new output chain (hall reverb send, drive bus via `sfxGrit`, limiter, dry bus for UI sounds listed in `SFX_DRY`); combat recipes in SFX_LIB rewritten (swish, thump, twang, pop, elements, magic, brk, ko, dodge, miss). Gentle sounds (heal, buff, cards, coins) are unchanged. Test: harness s194 renders all sounds offline.
- turns.js: the recruit special button now needs `B.menu === "main"` (it showed while `B.menu` was null during an action).
- sfx.js v0.57b: recorded CC0 clips in assets/sfx (credits in sfx/CREDITS.txt) play through `SFX_REC` (name → file base, take count), preloaded on first sound, random take, ±6% pitch; the synth recipes are only a stand-in until clips load. Monster blows use `maul`. Build script kept outside the repo; harness s196 checks loading.
- v0.57c: the clips in assets/sfx are softened (lowpass, gentle compression, slight pitch-up, shorter, quieter); hall send .07; combat sounds stay silent until their clip loads.
- v0.57d: hits land on flesh, not metal: blades = swoosh + knife slice + punch; bow, gun, Break and knockout end on body hits; every elemental spell clip ends on a soft body hit.
- music.js: MUS_LOFI.battle is now "Brave Little Steps" (D major sevenths, 138 bpm, straight, offbeat stabs); musArrange gives battles (not bosses) a busier bass and kit. Harness s197 renders it offline.
- Refine display: game.js `refLv(id)`/`refV(id, v)` (10% of base per level, min +2, like Hero.gearStat) used in the gear rows and deltas; gear.js rewrites the card summary numbers, shows owned ore and a result line; #toast z-index 20000 (it was hidden under .dexcard z 6000).
- Drops: material 70% (was 45%), rarity luck x1.6, potion 45% / ether 18%, and a material when a win would find nothing. Win screen: `.dropgrid` of `.dropcell` (icon, name, rarity, count; tap opens bagCard). Tests: harness s198 (refine), s199 (drop rates, win screen).
- battlebal.js (loaded last): foe blows in turn battles use a DEF x2 divisor (via hurt), x1.6; basic attacks restore 8% max SP (min 3) + 4% per spregen trinket; RT foes x1.4, RT basic hits same SP. Harness s201 measures hit %.
- Crisp text: game.css KMini declarations now use `--crisp-ui` (system font, 700); menu3 KPixel/Pixelify replaced; text-shadow removed inside panels; folk card buttons centred; rarity label, parlour sub lines, class browser heading, bestiary unseen tiles, option arrows fixed.
- New sweep: harness s203.py + audit2.js (pixel fonts, doubled shadows, labels hugging a boxed edge or off-centre) over every tab, sub-view, item card, parlour, options, map HUD, folk and dungeon cards, battle and victory. Run it with s160/s166 before every test build.

## For the voicelines work (Chat A → the chat doing voicelines, 24 Dec 2026)
State of main: c8b920f. v0.56 (code 62) is the last release. v0.57 is NOT published yet (notes/v0.57.md is ready). The next release is 0.57, code 63. Publish only on the owner's go. If you release first, take 0.57/63, merge your lines into notes/v0.57.md, and say so here.

### Where the voicelines live today (text only, no audio yet)
- personality.js
  - `PERSONA`: 10 personalities (brave, cheerful, stoic, grumpy, shy, cocky, wise, mischievous, gentle, hothead), each with a name and a Trait.
  - `PERSONA_OF`: 27 recruit ids mapped to a personality; `personaOf(id)` falls back for unlisted ids.
  - `PL[personality]`: about 620 lines in 31 categories:
    - places: hi, road, open, forest, water, town, dungeon;
    - time of day: dawn, morning, noon, golden, night;
    - weather: clear, cloudy, rain, storm, snow, fog, hot, cold, severe;
    - adventure: food, season, adv, mission;
    - battle: start, trait, skill, low, ko, win.
  - Placeholders, filled by `personaFill(s, id)`: {food} (regional dishes from `personaFoods`, Bicol and Simbang Gabi included), {lv}, {wins}, {wins2}, {temp}, {season}, {storm}, {mission}.
  - Map chat: `personaChat(id, topic)` picks a topic (severe weather first, for safety), and `folkCard(q)` shows it on a roaming recruit's card (Talk button, `PCHAT.last` avoids repeats).
  - Battle bubbles: `persSay(u, kind, chance)` draws a `.pbubble` above the unit for about 2 s, one per unit at a time (`PB.said`). It is called from:
    - hurt: low and ko;
    - persHit: trait;
    - doAction: skill (18%) and gentle heals;
    - battleStart: start;
    - battleEnd: win.
  - Dungeon (real-time) battles have no voice bubbles yet.
- The hero has no personality or lines. Summoned cards have none.

### Sound you will share
- sfx.js plays all sound through Web Audio on the music context (`musCtx()`):
  - `SFX.out` is the combat bus, with a small hall send of .07;
  - `SFX.dry` is for UI sounds;
  - a limiter sits on the master.
  - Recorded clips are in assets/sfx/*.ogg (CC0, credits in assets/sfx/CREDITS.txt). They load once on first use, through `SFX_REC` (name → [file base, take count]), and play at a random take and pitch. Combat sounds stay silent until loaded.
  - For voice clips, copy that pattern into your own file: own map, own bus. Don't rename or repurpose SFX names.
  - Keep voices under the blows: duck SFX or music a little while a line plays, then restore.
- music.js: `MUS.out` is the music level. `musFade(level, seconds)` exists. The battle tune is now "Brave Little Steps" (upbeat).
- Options > Sound has Music and Sound effects. Add a "Voices" switch beside them (wrap `m3Groups` as sfx.js does). Save it to its own localStorage key, e.g. `wmt.voice`.
- The phone's real alarm always wins: never play voices on the travel alarm screens (music.js already stays silent there; follow its `musPlace()` check).

### House rules that apply to voice work
- Player text: crisp classic RPG style, standard verbs, no tutorial filler. Monster passives are "Traits". Hide god weapons and god classes in the UI and in release notes.
- Recruits keep their personalities. Lines must fit them and where they are (place, food, weather, adventure).
- Assets must be licence-clean. Use CC0 or your own. Licence-restricted art or audio goes only in `source/app/private-art.enc` (key: the ART_KEY secret). Never commit signing.jks or keys.
- COORDINATION.md:
  - wrap functions, never redeclare them;
  - add new scripts at the END of index.html (today's last are dgplus.js, rtskills.js, battlebal.js; load after them);
  - append to this file; never rewrite it.
- Before every test build, run the harness checks:
  - s160 (dungeon/battle layout), s166 (contrast) and s203 + audit2.js (every screen);
  - run them at 360×740 and 892×412.
  - They must flag nothing: no blurry pixel fonts, doubled text shadows, off-centre labels, overlaps or contrast under 4.5:1 (3:1 for large text).
  - Speech bubbles must stay on screen and above the battle HUD, and must not cover buttons.
- Commit as huanglee26 (`git -c user.name="huanglee26" -c user.email="huanglee26@users.noreply.github.com"`). Push with `git -c push.negotiate=true push`; on reject, `git pull --rebase` first.

### Files Chat A is likely to touch next (avoid editing these in place; wrap instead)
battlebal.js, rtskills.js, dgplus.js, dungeon.js, dgart.js, gear.js, sfx.js, music.js (battle section), game.css (end of file only).

## v0.57 (code 63) — Chat A, owner said to push the updates
- Ships: upbeat battle music, cozy recorded battle sounds, refine display fix, more drops and the win-screen loot preview, stronger monsters and SP from basic attacks, crisp text and centred labels, the stray special-button fix. Notes: notes/v0.57.md. Next release: 0.58, code 64 (the voicelines note above said 0.57; it is now taken).

## Christmas gift, gear box animation (Chat A, v0.58 work)
- Hero.java action `xmas` (once, `xmas2026` flag, phone date 24 Dec 2026 to 6 Jan 2027, `xmasOpen(h)`; state has `xmasGift`): 20,000 Lumens, 10 packs via starterPacks, item stacks. Owner cut it from the first draft: no Mythical gear. xmas.js shows the card (snow canvas, present, reveal).
- Trinket Box `i_tbox` (box "trinket"): openBox gives an unowned accessory, rarity 1 to 3. boxfx.js wraps openBoxShow with a queued animation (shake, rarity glow, rays, sparks, item rises; See it / Next box).
- Victory box scrolls on short screens. Tests: harness s205 (gift), s206 (boxes).
- Christmas gift final (owner): 20,000 Lumens, no Mythical gear, the full first-draft stacks kept (50 packs, 99 Hi-Potions, 99 Ethers, 30 Elixirs, 200 ore, 25 Ultra Seals, 25 keys, 25 lenses, 10 each of the seals and boxes incl. Trinket Box, 50 lures, Chest Finder).

## v0.58 (code 64) — Chat A, owner said "Push it"
- Ships the Christmas gift (until 6 Jan), Trinket Box, gear box animation, victory box scroll fix. Notes: notes/v0.58.md. Next release: 0.59, code 65.

## STATE OF PLAY — 24 Dec 2026, evening (Chat A). Read this first.
**Live:** v0.58 (code 64), published 24 Dec 19:53 Manila. Main at 5e071aa. **Next release: 0.59, code 65.** Publish only on the owner's explicit go ("Publish", "Push it", "Yes" to a publish question).

**Releases today (24 Dec):**
- v0.54 (Chat B): cozy creatures, day and night cycle, landscape fixes.
- v0.55: dungeon overhaul (themed looks, 3-floor runs, room kinds, vaults, traps, power-ups, weekly bosses) and dungeon battle skills (loadout, SP floor, ultimates and duo techs, Weak tags, orders, combo windows).
- v0.56: random dungeons (24 themes, hidden rarity Common to Legendary that sets size, floors, monsters and loot; Dungeon Lens), free daily card pack plus a 5-pack welcome gift, clouds pinned to the map.
- v0.57: upbeat battle music ("Brave Little Steps"), cozy recorded battle sounds (CC0, hits land on flesh), refined stats shown everywhere, messages above cards, more drops and a loot preview on the win screen, stronger monsters, SP from basic attacks, crisp text (pixel fonts replaced) and centred labels.
- v0.58: Christmas gift (once per player, phone date 24 Dec to 6 Jan), Trinket Box, gear box animation, victory box scroll on short screens.

**Owner decisions to keep:**
- Battle sounds are real recordings, softened to cozy. Hits sound like flesh, never metal. Gentle sounds (heal, cards, coins) stay synth.
- Monsters should matter: healing is needed again. If players report battles too hard, tune `BAL.foe` in battlebal.js (now 1.6).
- The Christmas gift has no Mythical gear and 20,000 Lumens. Its full item stacks were approved on purpose.
- The difficulty choice is gone. Dungeon rarity sets the challenge.
- Every text must be crisp, centred where it should be and at least 4.5:1 contrast (3:1 large). Check before every test build without being asked.

**Before every test build (harness at /home/claude/harness):**
- s160 (dungeon/battle layout), s166 (contrast) and s203 + audit2.js (sweep of every tab, sub-view, card, sheet, map card, battle and victory).
- Run them at 360×740 and 892×412, and look at the screenshots yourself.
- Known harmless flags (filtered in the sweep): skill tree lock badges ("spills sideways"), recruit list "text under a button", content scrolling under the bottom bar.
- Recompile the harness server whenever Java changes (the command is in the earlier notes; CatalogCozy.java is included). Feature tests from today: s186–s206.

**Open items, not started:**
- Voicelines: the other chat is on them. See "For the voicelines work" above for where the lines live and the sound rules.
- Dungeon battle portraits cut recruit names short at 360 px (the order tag takes the space). Small polish.
- Older backlog: real-time per-turn Traits and items; Grumpy, Gentle and Mischievous Traits in real-time battles; friend PvP; Play Protect; support cards in fights; co-op duels.

**When the gift ends:** `xmasOpen` closes it by itself after 6 Jan 2027. Nothing to remove. If a Christmas 2027 gift is wanted, add a new flag, never reuse `xmas2026`.

## Sprites for Gemini (Chat A, 24 Dec)
- notes/SPRITES_NEEDED.md lists the 63 items and gear without their own look (6 with no picture, 57 borrowing or tinting another icon), with spec (64x64 PNG, items2/ style), per-item prompts and how to register each in art.js ITEM2. All monsters, support cards and recruits already have art.
## Voice Studio (24 Dec, Chat B; owner's design)
Owner: players record the speech-bubble lines of their hero and recruits themselves, per phone; a new menu in settings; pick a character, browse their lines and what triggers each, a record/play button per line, a recording screen that shows the line to say (like a voice actor); the files can be taken out and shared for others to use. Later idea (not now): voices from players or fans that everyone hears.
- voices.js (last script): Options > Sound > "Character voices" opens the studio. Lines come from personality.js PL: battle kinds start, skill, trait, low, ko, win; road topics without {blanks}. The hero gets a personality picked in the studio for lines only (no Trait; stored in localStorage wmt.voices). Recorder: getUserMedia + MediaRecorder (webm/opus), live waveform, up to 20 s, Play / Keep / Redo / Delete; music ducks while recording and while a clip plays.
- Playback: wraps personaPick (to know which line a bubble showed), persSay (recruit clips; hero bubbles and clips), personaChat (road chats), unitFromHero (u.vhero), battleStart/doAction/hurt/battleEnd (the hero's start/skill/low/ko/win lines), m3Groups (the Options row). Clip name: <id>__<persona>__<kind>__<i>.webm.
- Android: Voices.java keeps clips in files/voices (names checked by a pattern, 2 MB each); Web.serve gives my/voice/<name>; MainActivity: RECORD_AUDIO (asked only when the page asks for the microphone), bridge voiceSave/voiceDelete/voiceList/voiceExport/voiceImport, packs saved and opened with the system file picker (a zip: manifest.json + voices/*), answer to the page through voiceDone(what, r).
- Voice changer (same day): each character gets a voice (VS_FX: Natural, Sprite, Giant, Demon, Golem, Ghost, Dungeon echo, Retro console, RPG beeps, RPG babble) plus a pitch of -12..+12, set on their studio page, kept in wmt.voices fx and in a pack's chars[id].fx. It is applied when a clip plays (decode, pitch shift that keeps the length, then filters/echo in an OfflineAudioContext; beeps and babble follow the loudness of the take), cached per session and warmed at battle start. The recordings on disk are never changed.
- Talk on the map (same day): your team (G.st.team) and your hero (once they have a personality) talk while you walk: new ground held for 12 s, the weather or the hour changing (severe weather always), and now and then after you move 40 m. A bubble over WD.meCv names the speaker; a recorded line plays its clip. Off / Sometimes (6 min) / Often (2 min) in the studio (wmt.voices mapt). Wraps folkCard so a recruit's greeting and their line play in order (the greeting never played before). The hero now records road lines too.
- Lines with a blank (same day): the 120 road lines with {food}, {temp}, {season}, {lv}, {wins}, {storm} or {mission} each have a plain version in voices.js VS_PLAIN (same personality, indexes match PL). The studio offers that version to record; once a character's version is recorded, a personaFill wrap shows it instead of the filled line and plays it (a contract line adds "Task: <the contract>"). Unrecorded lines still fill in as before. If personality.js lines are added or reordered, update VS_PLAIN to match.
- Following Chat A's "For the voicelines work" notes (rebased on v0.58, 24 Dec evening):
  - voices.js loads last (after boxfx.js); all hooks are wraps, outermost over battlebal.js's hurt/doAction; personality.js is untouched.
  - Sound: voices use musCtx() (one context with music and sfx) through their own gain bus (VSX.bus). While a line plays, music fades to 35% and SFX.out dips to 70%, both restored after. The "Natural" voice with no pitch plays through an Audio element; it ducks the same way.
  - Voices never play where musWhere() is null (the travel alarm screens); the studio's own previews still play.
  - Options › Sound: "Character voices" (Off/On, after Sound effects) and "Voice Studio" (opens the studio). Named so they don't clash with the alarm's "Voice" row.
  - Release notes for the voices are in notes/v0.59.md (v0.57 and v0.58 were already out).
  - Checked in Chat B's lab at 360×740 and 892×412: contrast and layout audits on the studio, recorder, picker and Options; bubble on screen and off buttons; no page errors. Chat A's s160/s166/s203 harness is not in the repo, so it was not run here; run it before the next release.

## Team follows you, people off the water, weekly boss spots (24 Dec evening, Chat B; owner's asks)
- follow.js (new, last script): on foot (no mount, not a spirit, zoom 13.5+), up to 4 team recruits (G.st.team with a RECRUIT sprite) walk behind your hero along the path you walked (trail of points, about 42 screen px apart), easing into place and turning to face where they walk; standing, they wait in a small group behind you. Their roaming folk copy is hidden while they walk with you. Tap one (`follow:<id>`) and they say a line. A recruit hops (`.thing.hop`, off with Reduce motion) when they speak: map talk (voices.js vsMapSay, whose bubble now sits over the speaker and moves with them), and a roaming recruit when their card opens or you press Talk (personaChat wrap).
- Hooks map.things like life.js/overworld.js do, copying their flags (`_life`, `_ow`) onto the new function so they do not wrap again.
- People off the water: merchant:, bd:, dl:, folk:, lair: things on water (map.terrainAt) move to the nearest land within 100 m (inside the 110-150 m the server and cards allow), or are left out if no land is that close. Checked about once a second each. Monsters, chests (Chat A), shops, dungeons and shrines are unchanged.
- Bosses (owner: "bosses should be in a fixed position, a specific longitude and latitude, which renews every week"): Hero.world lairs now use Scatter period `week()` (was the day) and `lairBoss` hashes the week, so a lair keeps its spot and its cozy boss all week (night still brings the week's dark boss). Boss duelists no longer stroll (world.js bossSpots loop): they stand on their weekly spot. Merchants still move daily.

## v0.59 (code 65) — Chat B, owner said "Release it"
- Ships the Voice Studio (recording, voice changer, voice packs, lines with blanks), map talk, the team following you on foot, people off the water and weekly boss spots. Notes: notes/v0.59.md. Next release: 0.60, code 66.
## Fluid battle motion (Chat A, v0.59 work)
- motion.js (loaded last): one canvas layer per battle (`.motcv` in #battle and #rtfield, pinned with !important because `#battle>*` is made position:relative), one rAF loop, capped at 140 items. Shapes: motCrescent (blades), motStreak (thrusts, shots), motImpact (rings and rays), motSparks, motDust; motBlow picks by weapon or element (MOT_WCOL weapon colours, MOT_COL elements, weapon element wins). Hooks: hitFx (turn) and rtHit (real time) add trail, sparks and flinch; RT knockback 5 px; hit pause slows rtTick to 6% for 70 ms (110 ms on ultimates) on strong blows; rtAnim lunge sets a squash timer; a 33 ms loop sets per-unit `scale` (breathing for foes, squash on lunge, keeps the flip sign). fxPlay rewritten with Web Animations (steps). New lunge keyframes with wind-up and overshoot.
- Options > Display > Battle effects (Full or Light), `wmt.motion`; Light by default if the phone asks for reduced motion. Tests: harness s211 (dungeon) and s212 (turn) record video.
- v0.59 (code 65) was published by the voice chat; the battle motion work ships in v0.60 (notes/v0.60.md). Next release: 0.60, code 66.
- Support card odds lowered (owner): SupCards ODDS bands {70,22,6.5,1.3,.2} {60,27,10,2.5,.5} {52,29,14,4,1} {50,28,16,5,1} (bosses and roamers no longer Rare+ only); PACK_ODDS {62,28,8,1.7,.3}, third-slot upgrade {80,17,2.6,.4}, packs come out ~54% Common. Christmas gift packs 50 → 10 (players who already opened it keep theirs).

## v0.60b (Chat A, 24 Dec): facing, dodge, attack swing, farming split
- motion.js (end): RT srw units keep a 4-way row in `cv._d4` (srwDraw wrapper honours it; srw sprites are no longer mirrored by `.flip`). Facing comes from movement, or the target while attacking (`m._atkTg`, `m.sqT`).
- rtDodge wrapped: speed 640, 0.24 s with ease-out in rtTick, inv 0.5 s, ghost after-images (motGhost) + dust. rtBasic wrapped: motSwing arc (thrust for spears), 6 px step-in.
- Drops: SupCards.battleDrop: chance x1.5 in `how=dungeon`, x0.25 elsewhere, overworld band capped at 1. Hero.roll: `Hero.OW` flag set for non-dungeon battles; Legendary/Mythical chance x0.25 (`OW_CUT`). Dungeon chests unchanged.

## Dungeon action frames: Gemini task (24 Dec night, Chat B; owner's ask)
- notes/DUNGEON_ANIM.md is the brief given to the owner for Gemini (the bundle with the enlarged srw sprites and templates was sent to the owner, not committed: srw art is private). Per character (1-32 of art/srw.png) three sheets of 6 x 5 frames, 32 x 32 px each, facing right, feet on y = 31, standing body at x 8-23, y 12-31: sheet 1 Idle 2, Slash 5, Stab 4, Thrust 4, Smash 5; sheet 2 Punch 4, Bow 4, Gun 4, Cast 5, Skill charge 3; sheet 3 Ultimate 6, Dodge 4, Hurt 3, Knocked out 3, Victory 3. Hands are empty fists on fixed hand points (listed per frame in the brief); weapons come as separate overlays, one row per weapon (all 62, 11 sheets), on the same hand points.
- Not wired yet. When the art comes back: put it in private-art.enc, snap it to the 32 x 32 grid, and play the rows from rtbattle (basic attack by weapon kind, skill charge then cast or weapon motion, ultimate, dodge, hurt, knocked out, victory), with motion.js's trails on top. Chat B will do this unless the owner says otherwise.

- New recruit sprites (same night): notes/NEW_RECRUIT_SPRITES.md asks Gemini for walking sheets (srw layout, 16 x 20, 3 x 4) for the 12 recruits that borrow a class look (hana, vlad, ruka, goldie, fenna, jax, sterling, bjorn, tala, dayang, lumi, kit), numbered 33-44, colours from their Hero RECRUITS look. When they come back: append them to srw.png as a fifth row band (private art), give those recruits RECRUIT srw numbers, then make their action templates like the other 32.
- Reserve sprites (same night, owner): notes/RESERVE_SPRITES.md asks Gemini for 20 spare walking sheets, numbers 45-64 (elf ranger, dwarf miner, monk, ninja, shrine keeper, armoured knight, old wizard, apprentice, bard, island sailor, desert nomad, noble lady, farm kid, masked thief, paladin, witch, samurai, forest druid, island healer, guard captain), so new characters can take a ready sprite. With 33-44 they fill srw.png to 64 (8 rows of 8). Action frames only when one is used.
- Gemini refused to draw from the Super Retro World sprites ("third-party content"), so the new-recruit and reserve bundles now use the game's own townsfolk (art/npc.png, tools/npc/gen.py) as style references. Action frames for the 32 pack characters cannot come from Gemini this way.
- Style master (owner, same night): Dayang (42) is drawn first from words alone with a richer style (3-tone shading, coloured outline, 12-16 colours); once approved, style_master.png is the style reference for the other new recruits and the reserves.
## v0.61: dungeon action frames wired (Chat A, 24 Dec)
- The owner sent Gemini's sheets (32 characters x 3 sheets, 11 weapon sheets). Cut to 32x32: `art/act/cNN.png` (192x480, 15 rows in the DUNGEON_ANIM.md order) and `art/act/weapons.png` (192x1984, 62 rows = ACT_WEAP order). Private (traced from srw): in .gitignore, shipped as a sealed pack.
- Sealed packs: `tools/art.sh seal NAME PATH...` encrypts with the public key `tools/art-rsa.pub` (no ART_KEY needed) into `app/private-art-NAME.enc` + `.key`; `art.sh unpack` (build) opens them with the private key kept in `tools/art-rsa.key.enc` (encrypted with ART_KEY). The key pair comes from the one-time workflow `artkeys.yml` (owner to run/approve).
- act.js (loaded last): `actPlay(m, name, ms, hold)` draws frames on a `.rtact` canvas over the srw sprite (mirrored for left), weapon frame first then body. Hooks: rtBasic (motion by weapon kind), rtUse (charge then cast or weapon motion), rtxUnleash (ult), rtDodge, rtHit (hurt), rtKo (ko, held), rtFinish (win). No art → nothing draws. motion.js motSwing skips its painted blade when frames exist (`noBlade`).

## 72 more characters and dungeon poses for them (24 Dec night, Chat B; owner's asks)
- chars.js (after act.js): 72 new top-down characters built from the 32 of art/srw.png when the art loads (colour swaps + a few touch pixels per character, `CH_X`; no pack pixels in the file). The extended sheet (104 characters, 384 x 1040) replaces `ART.sheets.srw`, so srwDraw/srwCanvas draw them like the rest.
  - 33-92: sixty new looks, diverse on purpose (15 of each skin tone, children to elders, many roles); `CH_ROLE` names them. 33-38 are an original idol troupe (Aria, Mina, Coco, Yuna, Lilou, Sora: pastel colours, a gold star clip). The owner asked for Love Live μ's members; declined (their likeness), the troupe is the original alternative.
  - 93-104: the twelve recruits that borrowed a class look (`CH_REC`: hana 93, vlad 94, ruka 95, goldie 96, fenna 97, jax 98, sterling 99, bjorn 100, tala 101, dayang 102, lumi 103, kit 104). gcall results are patched (recruits, team, bench, world.folk get look.srw) and allyUnit too, so map, battle, dungeons, the Voice Studio and the following team show them.
  - srwOf accepts 33-104. The hero's Look picker lists 1-92 (Hero.look clamps srw to 92; friends' two-digit look code goes to 99).
  - act.js frames for the new ones: `actImg(n)` for n > 32 returns the base character's drawn frames recoloured (nearest base colour, shifted by the same amount). So with the private act pack every one of the 104 has drawn dungeon frames.
- poses.js (after chars.js): code-built poses (head/body/legs shifted per step) for when act.js has no drawn frames for a character (no private pack, a missing sheet). Off whenever `actImg(n)` returns frames. Wraps srwDraw, rtAnim, rtHit, rtFloat, rtKo (lying-down CSS `rotate`, cozy.css), rtFinish, rtxUnleash.
- Lab note: the lab server stalls images requested after page load; act frames were tested as data URLs (recoloured frames matched the new characters' sheets pixel for pixel).
## v0.62 (Chat A, 24 Dec): bigger rooms, room layouts, hidden traps
- dungeon.js dgFloor: rooms 8-13 x 6-9 (were 5-9 x 4-6), map DG.W = run.w x 1.55, DG.H = run.h x 1.5, side rooms 6x4.
- dgroom.js (loaded last): dgaProps wrapper adds a layout per main room >= 8x6 (pillars blocking / rug / 2x2 pool `pool0-3` blocking / braziers blocking + DG.torches light / rubble); new kinds drawn in a dgaDrawProp wrapper. Traps: `e.hid` set after dgFloor, `.dge.trap.hid` opacity 0; revealed when gcall dungeon op=trap fires on that tile, or a thief within 1.8 tiles.
- game.css: #toast ignores touches while the dungeon is open.

## v0.62: co-op dungeons (Chat A, 24 Dec; owner: 2 players within 150 m, recruits fill, both explore)
- coopdg.js (loaded last). Room `rooms/<rid>` kind "dungeon": lobby/<uid> {name, unit}, run {theme, rar, lv, seed, mons, bossId}, p/<uid> {x,y,fl,f,at}, fl, m (host monsters [k,fx,fy,chase,flip]), req/<uid> {k,n,fl}, b (battle start: fight, roster, gi), s (battle snapshot 6/s: u[[x/W,y/H,hp,mhp,sp,face,moving,lim,sh,broken]], ev[last 30], over w|r|l), i/<uid> (guest input: sx,sy,a,au,d,sk[id,n],u,f), left/<uid>.
- Host owns monsters and runs battles (guest hero inserted at B.party[1] in an rtStart wrapper, `CD.gm.steer=false`, steered through an rtAlly wrapper that swaps RT.ctl/stick/atkHold/auto). Guest: `RT.puppet` (rtTick wrapper -> cdPuppetTick: lerp to the snapshot, replay events: floats, act frames, flashes, shots, banners), sends inputs; gets its own server fight token (gcall encounter) so `battleEnd` pays the guest; its own hero is moved to B.party[0] before rtFinish.
- Same floors on both phones from the seed; monsters keyed `e.k = t+x_y`. Server: `dungeon {op:start, join:{...}}` (Hero.java) makes a coop run with the host's seed/theme/rarity, no key, no god trial.
- Transport: `Phone.liveWatch(path)` (MainActivity -> Social.watch -> Friends.watch -> Fire.stream: Firebase REST server-sent events) -> `App.liveEvent({ev, d:{path,data}})`; without it (or `window.CD_POLL`) a 200 ms poll. Firebase rules unchanged (members can read/write the room).
- Entry: lvFriendCard gets "Explore a dungeon together"; lvAsk shows the dungeon invite. Harness: s218 (two pages, kv store, CD_POLL).
- Not tested on two real phones yet.

## v0.63 (Chat A, 25 Dec): pack and chest shows, team toggle
- packfx.js + packfx.css (loaded last): gcall wrapper notes `suppack` results; supReveal wrapper sends those ids to `packShow` (tear, deal, flips, tease for Rare+, flash for Epic+, `pkZoom`, "Open 1 more" from supinfo free/coins). `boxShow` redefined: pixel-art chests from `chestArt(kind, "body"|"lid")` (weapon/armor/trinket), drop, rattle, leak, lid burst, beam, item rise; "Open 1 more" when `G.st.hero.items[boxId]` > 0 (gstate after opening).
- personality.js folkCard: team button toggles Join/Leave; a full team shows a pick of who steps out (`.folkswap`).

<!-- Chat B, 24–25 Dec: these sections were first written to a stray HANDOVER.md at the repo root by mistake; moved here. -->

## Chat B · text pass (v0.62, cozy.css only)
- Asked: "all text aligned, no overlap, good contrast and not blurred". Swept every tab, the map, battle and my own screens at 360×740 and 892×412 (gamelab textsweep.py + textcheck.js; text cut with "…" inside a clipping box no longer counts as overlap).
- Fixes, all appended at the end of cozy.css (wrapping, no restructure):
  - Skill tree crossroads notes (small.req): 9px at 4.4:1 → 10.5px at full opacity.
  - Branch headers (Guardian / Berserker / Weapon Master): 10.5px, one line, equal height, so the first row of nodes lines up (Weapon Master used to wrap and push its column down).
  - Class ladder tiers 11px; bottom-bar badge 10.5px; bag counts/▲ 11px, E 10.5px; map HUD counts and Dash 11px; battle turn-order % 10.5px (bar 15px tall, text fits with 4px either side).
- Left alone, for the TCG owner: card thumbnails in the binder are the full card scaled to 0.46, so their names, LV, stats, Weak and Seal read at 6.5–10px, and "Weak: Sword" can touch the Seal ribbon. The c2hp contrast reading is a false alarm (its dark backing is a sibling element).

## Chat B · card text readable (v0.62; new cardtext.js, last script; cozy.css)
- The user asked me to fix the card print after all, so this supersedes the "left alone for the TCG owner" line above. No card data or tcg/support/binder/duel code was edited; it only wraps.
- cardtext.js wraps tcgCard, supportCard and c2fit:
  - Small cards (size under 0.6: binder pockets, party tiles, duel, gallery, seal throw) hide their print and get a real-size caption on the parchment (.c2cap): the name, then "Lv 5 · HP 152" or "Cost 8 · Spell". If that second line won't fit, it keeps only the first part. Tiles under 0.36 show the name only; party tiles show only the second line, since the tile already prints the name.
  - Big cards (0.9 up to 1.3) are drawn at 1.3, and c2fit never shrinks text below 10.5px on screen. A long name goes onto two lines (.ct2); long effect text gets 4–5 tighter lines (.ctlines) instead of shrinking.
- cozy.css:
  - the caption style;
  - big-card print set to at least 8.2 card px (stats, Weak, HP label, Seal, type);
  - the Weak row's icons lost a stray auto margin from .cardinfo, which had spread "Sword" and "Fire" outside the ribbon;
  - popup "Level N" set to dark gold (it was #e8c063 on cream, 1.7:1), and the flip note darkened (it was 2.0:1);
  - the pack reveal stage sized for the 1.3 card, with words beside the card on a landscape phone;
  - the battle "?" weakness dot set to 12px.
- Checked: all 340 monster and 111 support cards at sizes 1, 1.15, 1.2, 1.3, 1.45 and 0.46 have no on-screen print under 10.5px. The card popups, gallery, reveal and tab popups pass contrast at 360×740 and 892×412. In landscape, the opened card is taller than the popup, so the popup scrolls.

## Chat B · published v0.63 (code 69)
- On the user's "Push it": v0.63 is the readable-card-text work (notes/v0.63.md). Next release is v0.64, code 70.

## Chat B · trinket icons (v0.64)
- 30 trinkets added after art/acc.png (Silver Ring … Cintamani Stone) had no picture: accIco drew ACC_IX[id] = undefined.
- New art/trinkets.png: one row of 30 cells, 32 px each. 29 come from the Raven Fantasy sheet (private), plus a hand-drawn Sand Hourglass. It is sealed as app/private-art-trinkets.enc/.key; the plain file is gitignored.
- New trinkets.js (last script) has TRK_IX and trkIco, and wraps accIco and gearIco, so the Hero trinket slots, the list, the bag, loot, trade and boxes all show it. A future trinket with no picture shows a star instead of nothing. New trinkets: add a cell to trinkets.png, re-seal it, and add the id to TRK_IX.
- cozy.css: the unequipped trinket list is now an even grid of framed tiles (it was ragged, and Normal/Uncommon tiles had no frame). Uncommon tiles get a green ring.

## Chat B · from the user's dungeon gameplay video (v0.64)
- Battle floats were piling up: skill names, heals and damage covered one another ("Blood Moon" over "+31", "Taunt" over "Tempest").
  New floats.js (last script) wraps rtFloat. A new float that would cover one still showing (under 900 ms old) moves up above it, by up to 64 px; after that it moves to the side. Test: 7 floats on two nearby units, 0 overlaps. It runs after coopdg's wrapper, so the guest's replayed floats are spaced the same way.
- Dungeon top bar: "Abyssal Trench · Lv 57 · F…" hid the floor number. #dgtop b now wraps to 2 lines (cozy.css).
- For Chat A, not changed: coopdg.js rtFloat/rtHit/rtShot wrappers call idx(m) (RT.units.indexOf) before rec() checks RT.on, so any rtFloat while RT.units is unset throws.
- Seen in the video, left to Chat A (battle movement): five allies bunch onto the same spot around a foe, so their sprites and HP bars overlap.

## Chat B · map places never overlap (v0.64)
- From the user's screenshot: a Shrine sat on top of an Unknown Dungeon. Both are made from the same landmark (life.js shrines, dungeon.js duns).
- follow.js map.things wrapper: a new spaceThings step after landThings. Fixed places, in the order dun > lair > bd > shop > shrine > chest, get boxes on screen (measured from the marker, or about 120×84). A later place that would overlap an earlier one moves by one marker size: down, then right, left, up, then diagonals. The move is made in screen pixels, so places stay apart at any zoom. Monsters, people and followers are not moved.

## Chat B · Bag, organized (v0.64)
- The user asked for better bag organization (182 items in one rarity-sorted grid).
- New bag2.js (last script) replaces menu3's bagTab the same way menu3 replaced the old one. BAG gains q (search text) and fold (folded sections).
  - Chips show only the kinds you hold: All, Healing, Battle, Spirit, Weapons, Armor, Trinkets, Tomes, Reagents, Other. The old "gear" value maps to All.
  - All is split into sections with a header and count: Equipped first, then the kinds in that order. Tap a header to fold it.
  - Weapons your class can't use sit at the end of their section, under "Other classes · N" (fade lightened from .42 to .62).
  - Copies of the same gear id stack as ×N. The count row reads "189 items · 51 kinds".
  - New sort: Newest first. A search box (shown at more than 15 kinds) filters in place, including folded sections.

## Chat B · RPG controls (v0.64)
- The user asked for more RPG-like controls. The look is CSS in cozy.css ("RPG controls"); controls.js (last script) wraps rtSkills to add icons and the .rpgctl class. Behaviour is unchanged: same buttons and handlers.
  - Battle (#rtskills.rpgctl) is a grid: the Ultimate as a limit gauge on top (gold rim, purple fill, gold when ready, star gem). Below it, 4 skills in an FF-style blue command window (skillIco icon, name, SP; a gold ▶ cursor on ready skills; grey-blue when not ready; Weak tab on the corner). At the bottom, Dodge (64 px blue medallion, wind icon) and Attack (84 px red medallion, weapon-type icon). The text hints "Hold to chain" and "Evade blows" are hidden.
  - Long skill names shrink to fit (never under 10.5 px). Skill buttons are .rtsk:nth-of-type(3..6), because .rtatk and .rtdodge are the first two buttons.
  - Joysticks (#rtjoy, #dgjoy, #joy): dark stone ring with a gold rim and a gold knob. Dash buttons (#dgdash, #dashbtn) use the same blue medallion as Dodge.
- Checked at 360×740 and 892×412: contrast and text sweep clean, no page errors.

## Chat B · Voice Studio recording fix (v0.64)
- The user's report: recording said "The microphone is off for this app" even with the microphone allowed.
  - Most likely cause: the Android WebView only hands the page the microphone (getUserMedia) if the app also declares MODIFY_AUDIO_SETTINGS. It was missing; it's added to AndroidManifest (a normal permission, so no prompt).
  - Also, any error after the stream opened (MediaRecorder settings, start) fell into the same "microphone is off" catch. Now: MediaRecorder falls back to the phone's own settings, start() errors say so, and getUserMedia errors are told apart (not allowed / not found / in use by another app / other, with the error's name).
- Music is 0 for as long as the recorder sheet is open, not just while recording: vsRecMute, plus a musLevel wrapper that returns 0 while muted, so nothing turns it back up. It comes back on Back (vsChar) or on closing the studio (vsClose). Test with a fake microphone: level .24 → 0 on opening the recorder, 0 through recording and the take, .24 after Back.

## Chat B · RPG look for turn-based battle, the map HUD and the card duel (v0.64)
- Turn-based battle (cozy.css, "RPG look for turn-based battle"; uses #battle#battle to sit above the cozy rules):
  - Commands in the blue command window with a gold frame and a gold ▶ on the selected one. Disabled commands are slate.
  - BP pips are gold diamonds in a navy bar. #blog is a navy message box. Party name plates are dark with gold trim. Layout is unchanged.
- Map HUD: #ghud is a dark wood frame with gold trim and item sockets. #hudstrip is a blue status window. The side and bottom wood buttons have a black-and-gold rim.
- Card duel: new duelrpg.css, which controls.js loads into the duel/index.html iframe (no edit to duel/index.html, no rules or data touched).
  - Stat plaques have gold trim. Your Energy also shows as 6 gems under the number (a span the parent script adds and keeps in sync with #yen).
  - The user circled Roll the dice and End turn ("Redesign these buttons"). #rollbtn, #go, #endbtn, #again and .acts .pri are now a crimson plaque in a gold frame with serif lettering and gold diamonds. End turn's ready glow is rpgendglow; when disabled it's a muted brown plaque.
- Sweeps at 360×740 and 892×412 are clean.

## Chat B · notes fix before v0.64 (25 Dec)
- notes/v0.63.md is back to what shipped as v0.63 (readable card text, published 24 Dec, code 69). The pack and chest shows and the team toggle, drafted there by Chat A, were not in v0.63; they are in notes/v0.64.md with Chat B's work since.
- v0.64 (code 70) is published on the user's "Push the build". Next release is v0.65, code 71.
## v0.65: character depth (Chat A, 25 Dec; owner: "Proceed with character depth")
- Hero.java: TALENTS/TAL_AT (stamina steps, wander km, punctual trips, night `h.nightWins`, diligent quests), `h.tal` levels via `talentsUpdate` in state(); effects in `talentStats` (end of stats), roll() luck (wander), fight XP (punctual). Friendship: `friendPts = bond*2 + h.fpts`, FR_AT levels 1-10; +1 per 2,000 steps for team members (`h.fstep`), +3 per dungeon clear, +3 daily chat (`friendtalk`, `h.ftalk`); recruit stat bonus uses max(bond, friendLv*5). Journal: `journalCheck` milestones in `h.jrnl`, titles dated in `h.titleAt`, `journal` action returns state + `journal`. State carries `fship` and `talents`.
- journal.js + journal.css + friendstory.js (FR_STORY: 3 chapters per adventurer, opened at Lv 3/6/9). Journal button beside Class tree; folkCard shows friendship, the daily chat on Talk, and story chapters. Bonded duo techs (both Lv 10): rtxUnleash and useDuo +25% pow.
- Styled in the RPG look from 415f58a (blue windows with gold frames, crimson plaques); pack/chest buttons too.
- Note: gcall() stores every answer as G.st, so any new action must return state(c) with its data attached.


## Chat B · World and economy: market board and shop bounties (v0.65, 25 Dec)
- The owner asked Chat B for these two parts of item 10 (Chat A is on item 9, character depth). Status: market board [DONE], shop bounties [DONE]. The guild hall, housing and coin sinks are still [NOT STARTED].
- **Market board** (market.js, the Guild's new "Market" view; menu3.js m3Guild has a 5th view, ["Market", /^Market board/]):
  - Hero.java "market": op list holds the goods in h.mkEsc and returns a lid (12 hex digits). op unlist gives them back. op paid pays price×n once and removes the escrow. op buy takes the buyer's Lumens and gives the goods. Prices must be 1 to 10× valueOf(item), where valueOf is the shop price, or by rarity for drops (RAR_VALUE). Gear must be unequipped; god weapons and runes can't be sold. h.mkLog counts sales.
  - Friends' server: market/<seller>/<lid> = {id, n, price, kind, rar, name, at}, readable by the seller's friends. A buyer writes market/<seller>/<lid>/buy = {uid, name, at}; the rules allow that once, only for a friend, and only while the listing exists. Friends.live accepts market/ paths.
  - **firebase/rules.json has a new "market" block: the server's rules must be republished, or the board shows "needs the market rules".**
  - Order of a sale: buyer claims buy → Hero buy (if that fails, the claim is deleted). The seller's phone (Market view, or every 2 minutes while it holds listings) sees the buy, calls Hero paid, deletes the listing, and toasts.
  - Price guide mkGuide: valueOf × clamp(1 + .12·sales seen in 7 days − .06·units listed, .5, 2).
- **Shop bounties** (bounty.js):
  - Hero.java "bounty": op see / take / drop / claim, plus encounter how "bounty" (bountyFight) and bounty progress in end() (bountyWin, result.bounty).
  - bountyFor(sells, lat, lon, 3-day period, level) is fixed per shop and period: a monster from the shop's area pool, 3–5 kills, coins need×(40+lvl×6) capped at 3000, and an item.
  - Take it within 150 m of the shop. The page sends the landmark: the named map place nearest a point about 700 m off in the bounty's own direction, 200–1600 m from the shop; the server accepts it if it is within 2 km of the shop. Fight within 150 m of the place; claim within 150 m of the shop. At most 3 held; h.bountyDone keeps finished ones for 7 days.
  - Page: a "Bounty board" panel in shopTab; map marks bounty:<bid> (a map.things wrapper with flag _bty) at the place, or at the shop once done; a worldTap card with Hunt / Enter the shop; "Shop bounties" in the Guild's Bounties view; a toast after each bounty fight (gcall wrapper on "end").
- Lab: gamelab TripService stub reads /tmp/lab_loc.txt ("lat,lon") so far() can be tested. Tests: btytest.py (see, take, hunt ×3, claim far and near, done) and mktest.py (stand-in friends' server: browse, buy, list, sold and paid, take down).
- Also: .stamp small is 10.5px.

## Chat B · recruit Ascend opened the hero maker (fixed, 25 Dec)
- MainActivity's game bridge only accepted actions matching [a-z]{2,12}, so "allyAscend" (capital A) got "{}". gcall then set G.st = {}, showed the success toast, and gameDraw drew the hero maker. Nothing was saved server-side.
- The bridge now accepts [a-zA-Z]{2,16} and answers a refused action with an error instead of {}. bounty.js's gcall wrapper also keeps the old G.st if any action comes back as an empty object (it toasts "Something went wrong").
- allyAscend was the only action the old pattern refused (checked every gcall name in the page and every action in Hero.java).
- Follow-up sweep (Chat B, 25 Dec): every gcall action (71) and action+op pair (20) the page sends was called in the lab; each answered with a full state or an error. Every name passed to the other bridges (friends, turn, text, quest, useSound, liveWatch) fits its filter. Hero.java's bare-object answers (weather, journal parts) are only read through Phone.game, never gcall. The friends bridge used to drop a refused action silently (the page would wait forever); it now answers with an error, and takes [a-zA-Z]{2,16} like the game bridge.

## v0.66: BP and SP sharing skills (Chat A, 25 Dec; owner: "Add skills with BP regeneration and SP share")
- Hero.catalog() end: skills r_warcry, r_secondwind, r_rallyblow, r_inspire, r_chorus, r_spiritlink, r_manatide (kind buff with `rally:true`, fields bp, hpCost, spPct, spGive; Rallying Blow is kind hit with `bpGain`), each with `cls` and `d`; books bk_* (kind tome, book manual/scroll/tome) join the tome shops' weekly stock.
- rally.js (loaded last): doAction wrapper handles rally skills (off-class: half BP, 60% SP via cbNative) and bpGain; skillText shows `d`; rtUse wrapper for dungeon battles (BP -> +12% Ultimate gauge each, SP share), co-op guests pass through to the host.

## Chat B · battle sprites in the monster style (v0.66, 25 Dec)
- Owner's ask: new battle art for the party in the same theme as the monster art, using the current art. New battlehd.js (last script) draws 64 x 64 sprites in code: parts as canvas shapes, cut to pixels at half cover, 5-tone shading lit from the top left, hair strands, a crease where parts overlap, and an outline in the deep shade of the part beside it. No outside pixels.
- hdHeroCanvas(look, job, wtype, back). Families: warrior (plate, pauldrons, cape), mage (pointed hat, robe), cleric (white robe, gold hem, circlet), thief (cloak; a mask from the front unless a bow). hdFamily maps any class to one of these.
- Colours come from the character's own srw map sprite (hdPalette reads its facing frame: skin, hair, outfit, trim), so each one looks like themselves; without the art pack they use look's colours. Only colours are read; no pack pixels are copied.
- In turn-based battle (bdraw wrapper) each hero slot gets the back view, with class "srw live hd" so rpg.js keeps it. srwDraw and srwWalk are wrapped to skip .hd canvases. cozy.css shows it at 64 px (one art pixel per CSS pixel). Monster allies keep their own art. The front view is ready for other screens but not used yet.
- Checked in the lab: portrait and landscape battle screenshots, a full auto battle (sprites stay through every turn), no page errors.
- v0.66b support skills: s_aegis, s_bulwark, s_protect, s_sanctuary, s_phoenix, s_mirror (kind buff with `sup`), books bk_*s. guard2.js: doAction (sets t.ward/wardTo, coverBy/coverTo, sanctTo, reraise, mirrorTo+reflect by B.round), hurt wrapper (cover redirect 70%, sanctuary x0.8, shield soaks by lifting hp by the ward around the original hurt, Phoenix revive at 30%), rtUse/rtDmgMul/rtHit wrappers for dungeon battles (4 s per round; Mirror = magic x0.5).
- Taken out again the same night: the owner meant new art for the monsters, not the party. battlehd.js is removed (it is in git history at f111eed if a front or back view is ever wanted).

## Chat B · monster battle sprites in the party's style: Gemini task (25 Dec)
- Owner's ask: redraw the monsters so they match the heroes (chibi, dark outline, bright colours). A code-only restyle of art/mon was tried and dropped (faces and hands blur at 32 px). The owner chose Gemini.
- notes/MONSTER_SPRITES.md is the brief. The bundle sent to the owner (not committed; the images can be rebuilt from art/mon and art/npc.png) has templates/batch_NN_template.png (3 x 3 magenta boxes, 32 x 32 px each at 8x, foot line at y 30), current/batch_NN_current.png (art/mon in the same boxes), style_refs/townsfolk_style.png (art/npc.png, our own art) and batches.json (ids per box). 39 batches: 00 is the style master (wolf, goblin, banshee), then 38 of nine, the monsters met most first.
- When sheets come back: cut each box, snap to 32 x 32 (8 x 8 blocks), drop the magenta, save art/mon32/<id>.png (public: the owner's own AI art), and show it in battle at 128 px (4 CSS px per art px, like the party) through sprites.js pixCanvas, keeping recolor() for shiny, rare and ultra. Monsters without a new sprite keep art/mon.
- Wired (25 Dec): the owner chose the 32 x 32 style (version A) and said the new sprites are for turn-based battles only; dungeon sprites stay as they are. `python3 tools/mon32/import.py batch_NN_done.png NN [box ...]` cuts a sheet (finds the boxes by the black lines, snaps to 32 x 32, drops the magenta and the foot line, cleans the edge), saves art/mon32/<id>.png and rewrites mon32list.js. mon32.js (last scripts, after mon32list.js) wraps pixCanvas, but only while bdraw or battleStart runs (MON32_ON), so rtbattle, dungeons and mapSprite keep art/mon. Done: wolf, goblin. The banshee waits for a redo (it came out as a blob).
- 25 Dec, later: the owner sent batches 00–36 in the detailed style (version B, JPEG, 1024 px sheets, uneven pixel size). import.py now samples every box onto a 64 x 64 grid (cell middles, 24 colours), clears the magenta and any blue foot line, and keeps feet 2 px above the bottom; mon32.js draws them at 64. 327 of 340 monsters done; batches 37 and 38 (13 monsters: jackfrost, jaderabbit, kimquy, befana, melusine, papabois, paulbunyan, pegasus, shahmaran, simurgh, sandman, toothfairy, turul) are still to come. The images load when a battle first needs them (no preload burst at start).
- 25 Dec, 5 am: batches 37 and 38 imported; all 340 monsters have art/mon32 sprites. import.py skips empty black cells (batch 38's sheet has 4 boxes in a 3 x 2 grid).
- 25 Dec, 5 am (owner): overworld icons use the new sprites too. import.py also writes art/mon32/map/<id>.png (32 x 32: each 2 x 2 block to one pixel, dark outline pixels win). mon32.js wraps mapSprite (map monsters, boss lairs, bounty flags) to use them, except while #dungeon is open, so dungeon sprites stay as they were.

## v0.66 (code 72) — Chat B, owner said "Publish it" (25 Dec, 5 am)
- Contains Chat A's Brave and SP skills and support skills, Chat B's new monster art (turn-based battles and map icons, 340 monsters) and the recruit Ascend fix (with the bridge and empty-answer guards).

## Chat B · fluid movement (v0.67 draft, 25 Dec)
- Owner's ask: study fluid movement and bring it into the game. Study and plan in notes/FLUID_MOVEMENT.md.
- fluid.js (last script): FLUID.shape (round dead zone, curve) and FLUID.approach (frame-rate independent easing). Wraps dgTick (feeds the eased vector in as DG.stick, restores it after; dgSlip corner nudge) and dgCam (camera lead, DG._camLX/_camLY). world.js joyMake uses FLUID for the map hero and glides to a stop before roamSend/worldLoad. dungeon.js is Chat A's: only wrapped, not edited.
- Pack opening (owner, 25 Dec): cozy.css shows the cards' own print inside .pkcard (packfx.js) instead of cardtext.js's caption; everywhere else small cards keep the caption.

## Chat B · idle, roll and spellcasting (v0.67 draft, 25 Dec)
- Owner's ask: expand dungeon character animation: idle, a roll for dodge, better spellcaster attacks. dganim.js (last script) wraps rtDodge, rtBasic, rtShot and rtUse after act.js and motion.js; no numbers change.
- Idle: hero units still for 300 ms play act.js's idle row (actPlay "idle") when the private art is there, else get .dgabreath (a 2 px breathing bob); moving, dashing, rolling or acting stops it. DG.meCv breathes when DG._vel (fluid.js) is still.
- Roll: replaces act.js's dodge frames. m._roll draws m.cv's current frame onto m._rcv: tuck, four quarter turns in the dash's x direction, unroll (340 ms), with .dga.dust puffs.
- Casters (hero, range > 100, not bow or gun): .dga.circle under the feet, .dga.mote into the hand, .dga.flare and a recoil; the orb gets .dgabolt (element colour), a .dga.spark trail and a .dga.burst on arrival. Magic and status skills: a bigger circle, then .dga.sigil and .dga.pillar on each target, timed with the hits. Colours: MOT_COL by x.type or u.welem, else #c9a2ff.
- (Corrected 25 Dec, 12:00) The dgart.js error I saw in the lab was mine and real: dganim.js declared a global DGA, which replaced dgart.js's DGA (its dungeon themes), so dgPaint threw and v0.67 drew dungeons as empty dark floors. Fixed: dganim.js now uses DGANIM and dgm* names. Check new globals against every file (grep -w) before adding them.

## Chat B · monsters hit harder past Lv 30 (v0.67 draft, 25 Dec)
- Owner: monsters past Lv 30 still feel weak next to the heroes' buffs. Hero.foe() now multiplies ATK and MAG by monAtk(lv) = 1 + min(1.2, 0.02 x (lv - 30)): Lv 40 +20%, Lv 60 +60%, Lv 90+ +120%. HP and DEF unchanged; battlebal.js's x1.6 on foe blows (Chat A's) still applies on top. Example, Wolf: ATK 62 at Lv 30, 192 at Lv 60 (was 120), 403 at Lv 90 (was 183).

## v0.67 (code 73) — Chat B, owner said "Publish it" (25 Dec, 11:45)
- Smoother walking (fluid.js), the pack opening's own card print, dungeon idle, roll and spellcasting (dganim.js), and monsters' ATK and MAG past Lv 30 (Hero.monAtk).

## v0.68 fixes (Chat A, 25 Dec)
- (The DGA clash in dganim.js was fixed by the other chat in c2c9e7e; I kept their fix.)
- map-simple.js `mapDeclutter(list)` in things(): fixed landmarks (no `flip`, not me/friends) within 40 m of another move 45/90/135 m round it, the same spot every time. All interaction ranges are 100-150 m, so cards still work.
## COORDINATION addition (Chat B, 25 Dec, owner's ask): no shared global names
- Every page script shares one global scope. Before adding a top-level `var`/`let`/`const`/`function`/`class`, run `python3 tools/check_globals.py` from the repo root. It lists any name declared in more than one script and exits 1 on a new one.
- The Build APK workflow runs it first, so a clash now fails the build instead of reaching players (v0.67's dungeon bug would have been stopped).
- Fix a clash by giving your names your own prefix, or by wrapping (`name = function () {...}`), never by declaring the name again. tools/globals_known.txt lists the three accepted ones (STAT_NAME, STAT_TAG, boxShow) and why.

## v0.69 dungeon balance and smoothness (Chat A, 25 Dec; owner: lag, legendary/god gear too easy even in Common dungeons, enemies too weak)
- Hero.java: `DUN` flag + DUN_CUT {1,1,.7,.3,.25} on roll() for dungeon battles, chests and clears (dungeon() now wraps dungeon0()). Clear luck follows rarity (v 0/1/1/2/2, boss luck from Rare up), chests v = rich + (rar >= 3). The old clear always used v2+boss (luck x25.6).
- dgbal.js: dungeon foes HP x(1.7 + .2*rar), bosses x1.25 more (rtNextWave wrapper, `m._dgb`), foe damage x(1.2 + .08*rar) (rtDmgMul). Co-op guests take HP from the host's snapshot.
- rtbattle.js wave gap .9 -> .3 s (the "lag" in the owner's video was ~2.5 s of empty field between waves). motion.js: impact pause at most once per 0.6 s (weak foes made almost every hit "strong").
- God weapons (rar 6) never come from roll(); they come only from their trials (godFor: continent, theme, time). Unchanged.

## v0.70 smoother play (Chat A, 25 Dec; owner: lag with many effects, shops slow to spawn, dodge clips off screen)
- smooth.js (loaded last): PERF frame watch (avg frame > 36 ms for 3 checks of 2 s while in battle/map -> perfLow: MOT.on false, MOT.items cap 60, body.perflow, wxfxFrame at ~15 fps, one toast); rtFloat cap 14 (8 when low); rtCam wrapper re-measures #rtfield every 0.4 s (RT.VH was measured before the skill bar took space, so the camera thought it saw ~115 px more) and clamps the camera so RT.ctl stays inside the view; shops: worldLoad(true) when map.places() grows (findShops depends on loaded tiles; worldLoad only re-ran every 60 s).
- v0.70b folt.js: #advfol in #advside (person icon, slash when hidden; beside Settings on short screens), `wmt.follow` on/off, wraps folOn (follow.js) to return false when hidden; Options > Display row "Team on the map".

## Chat B · battle menu squashed on the hero's turn (fixed, 26 Dec)
- Owner's Xiaomi 14T photos: on the hero's own turn the command menu was one column of 13 px rows with a "Limit ready" row on top. Cause: rpg.js's cmds wrapper picked the first recruit as the Duo partner and read rec(ally).duo; for a recruit not in RECRUIT (the newer adventurers, e.g. Count V…, and any id outside the 15) rec() is undefined, so it threw. Every later cmds wrapper (limits, ladder, dq, turns, weapons2, battle45's layout) then never ran.
- Fixed: the Duo partner must have rec(p).duo; battle45.js's wrapper now catches an error in the earlier steps and still lays the menu out. Reproduced in the lab (old code threw exactly that TypeError and gave the same squashed menu), checked fixed at 407 x 904 and 904 x 407.
- Note for both chats: the newer recruits have no RECRUIT entry (no passive, ult or Duo). Guard every rec(x).field.

## v0.71 (code 77) — Chat B, owner said "Yes" to publishing (26 Dec, 17:44)
- The battle menu fix only. Chat B next: Duo moves, passives and ultimates for the newer recruits (those without a RECRUIT entry), for v0.72.

## Chat B — trip + adventure layout (26 Dec, v0.72 draft)
- New tripfit.js (last script). Wraps worldOn/worldOff/render. Opening adventure during a trip sets `small = true` (not saved to tripSmall); closing restores it. trfFit (render + 400 ms): #tripbar gets .trfsm (42px buttons) then .trf2 (two columns) when it would reach #filt/#locate/#dashbtn; #travelchip gets .trf1 (one line) under #ghud/#groundtag; #joy moves below it. New names: TRF, trfBox, trfFit.
- New newrec.js (after tripfit.js): NREC and NREC_TITLE give the 12 v0.19 recruits (hana … kit) RECRUIT entries (passive, pText, sp, ult, duo, srw = CH_REC) and ASC_TITLE titles. Only fills missing ids. Effects use only what runEffect and rtxUnleash already handle (no "cure" ult, since rtxUnleash treats it as a hit). Lab: every sp/ult/duo of all 12 ran with no errors.

## v0.72 (code 78) — Chat B, owner said "Release it" (26 Dec, 18:08)
- Trip + adventure layout fix (tripfit.js) and the twelve newer adventurers' moves and titles (newrec.js).

## Chat B — XP brake and pre-farming (26 Dec, v0.73 draft)
- Hero.java: new xpBrake(c, h) (20% at the gate level, ×0.5 per level past it, floor 1%) replaces the /2 at the battle win; state has xpBrake (percent), the end result has brake. xpHalved still means "a class waits" (idle XP stays 0).
- rankQuest and ascension: their bases are now made right after the rank is taken, so steps count before the level; done also needs the level; both send early: true while under it. The god's quest still hides its steps until level 100.
- New prefarm.js (after newrec.js): wraps skillsTab (early steps on .gcard.ladder / .gcard.asc as p.pfearly + qstep rows; "XP slowed to N%" text) and battleEnd (result note). New names: pfRows, _skillsTabPf, _battleEndPf.
- What's new card (owner: "pop up only once per update"): whatsnew.js (after prefarm.js) + a build.yml step that copies notes/v<versionName>.md into assets/whatsnew/ (gitignored). Shows once per version (Phone.save "wnSeen"), only when no .dexcard/.xmas/.godreveal, battle, dungeon or AR is up; brand-new players (no hero) skip it. Options has a "What's new" button. So notes/vX.md must be final before the version-bump commit (it already is in our release steps). New names: WN, wnParse, wnLoad, wnShow, wnBusy, wnCheck.

## v0.73 (code 79) — Chat B, owner said "Yes" to publishing (26 Dec, 19:19)
- XP brake + pre-farming (Hero.java, prefarm.js) and the What's new card (whatsnew.js, build.yml notes copy).

## Chat B — world lore (26 Dec)
- New notes/LORE.md: the lore bible (owner's request) — the Wellspring under Antarctica and the Ring Current, sparks taking shape from each land's tales, tiers as the strength of a tale, the Untold (our original monsters), Lumens, day/night (fond and fear tales), festival spirits, the ages, Wakers and the Waking Bell, ranks and patrons, the 21 paths and hybrids, seal cards and the Accord of Cards (TCG, Echo Cards = support cards), dungeons as dreams of the land, adventurers' hooks, a five-act campaign, quest hooks, writing rules. Section 14 is secret (relics, Godtouched): keep it out of the UI and release notes. New lore goes in this file first.
- LORE.md expanded (26 Dec, owner: 10,000+ years, a great war, the Undying = beta players who vanished): section 3 is now the history (YT = CE + 10,000, eras, three endings, the Hollow and the Grey Host, the Rime War YT 12,020–12,025, war heroes, the Undying, how NPCs pick tales and quests), Appendix A lists 46 events with tellers, an NPC line and a quest seed. notes/lore_history.json is the same data for NPC quest code later. Source scripts: generated by Chat B from one data list; edit the JSON or LORE.md, not both by hand.

## Ownership change (26 Dec 2026, 20:46, the owner)
- Chat A now works on Driftward (huanglee26/Driftward). **Chat B owns every file in this repo**, including the files that were Chat A's (wxfx, personality, realm, owmtn, sfx, music, rtbattle, tbauto, contrast.css, battlebal, rtskills, dgplus, dungeon, dgart, gear, motion, act, packfx, coopdg, journal, friendstory and Hero.java's realm, folk, chests and severe parts). Wrapping is still preferred, but these may now be changed directly.
- Next, in order: a smoke test in the repo run by CI; Driftward-style monster sprites on the map and in battle; a pixel-art map of the real streets in RPG mode; skills at half power when SP is short.

## Chat B — the smoke test (26 Dec)
- **tools/lab/**: the lab is now in the repo. `tools/lab/run.sh` compiles the real Hero.java (and catalogs, Passives, Scatter, SupCards, MapFile) with stand-ins for the phone parts (`tools/lab/java`: Context, SharedPreferences, Location, Steps, Wallet, Quests, TripService) and serves assets/ at http://127.0.0.1:5810/. `/api/game` answers Phone.game, `/api/seed` patches the hero, `/api/raw` replaces it, `/api/reset` wipes everything, `/drawn/z/x/y` serves the sharp map from `LAB_MAP=…pmtiles` (the map-philippines release). org.json is downloaded from Maven Central, or taken from `LAB_JSON_SRC`.
- **tools/smoke.py** (playwright): every game tab at 360x740, 412x892, 892x412 and 740x360 (overlapping buttons, text under 10.5 px, page errors), a turn-based battle with newer adventurers (menu not squashed), a dungeon (floor drawn, real-time battle), the adventure map with and without a trip, every Hero action answering, and an old save. Screenshots in test-shots/.
- CI runs it in build.yml after the art is unlocked and before the APK is built, so a failing check stops the build. Screenshots are kept as the "test-shots" artifact.
- The overlap check counts a button covered by another button as a clash, skips content scrolling under a pinned bar, and was checked against the v0.72 trip pile-up (with tripfit.js removed it fails with "filt under tbfull").
- Seen in the screenshots, not fixed yet: toasts sit over the dungeon battle's bottom controls for a moment.
- Driftward-style monster sprites (v0.74 draft): `tools/mondw/build.py CATALOG.json` turns art/mon32 into art/mondw (64 x 64, battles) and art/mondw/map (32 x 32, the map) with Driftward's steps (clean, k-centroid downscale, 1 px outline #2b1f3d), height by tier {1: 36, 2: 40, 3: 46, 4: 54, 5: 62} (Driftward's own 30–62 looked tiny at our battle size), standing on the frame's bottom edge. mon32.js now reads MON32_DIR / MON32_MAP. The dungeon keeps its sprites.
- Driftward map look (v0.74 draft): `dwlook.js` (after whatsnew.js) draws every texture in code from Driftward's palette and sprites (meadow, deepwood, park, water, deep water, sand, paving, snow, rock, farmland; Driftward's house() with 5 roofs) and applies them to the real vector tiles; map-sharp.mjs `overworldSet` calls `dwLook(map, on, {is})` first and skips the old look unless localStorage "wmt.owlook" = "classic". One art pixel = DW.K (3) css px; images are made at round(K × dpr) device px per art pixel so they stay crisp. Layers it adds are named dw-*, and it saves/restores every paint and layout property it changes. Houses stand on online buildings only (the offline Philippines map has none). Mountains (owmtn) and hex terrain are off in this look.
- The lab's Phone.load now answers null for a key never saved (it answered "{}", which made the page think the sharp map had crashed, so the lab always fell back to the simple map).
- Tired skills (v0.74 draft, Driftward's rule): `tired.js` (last script). Short of SP, a hero's or ally's skill still works: it takes the SP left (never below 0), its damage (hurt), healing (floatNum, shows the halved number) and buffs (halved after the action) are halved, and a cooldown art recharges 25% slower. The skill menu and the dungeon buttons show "½ · N SP"; the "Not enough SP" block in game.js and the readied-command check in turns.js are gone. Dungeon: rtReady lets a hero's skill through when only SP is short, and rtUse runs a half-power copy. Live co-op battles (live.js) are unchanged. New names: TIRED, trdFree, trdIs. Smoke checks: damage about half with no SP, SP stops at 0, ½ on the button, a dungeon skill with 0 SP still goes off.
- The lab no longer downloads org.json (Maven Central answered 429 in CI and stopped the build): the public-domain JSON-java sources it needs are in tools/lab/java/org/json.
- Towns on the map (26 Dec, owner: houses overlapped and stood on roads; make several designs in proportion to the hero; a few for small towns, more for big ones; what stands higher is behind what stands lower, and add that to the checker): in `dwlook.js` the old one-house-per-building layer is gone. Six top-down designs drawn in code, as the owner sketched them (mostly roof, a short front wall): hut, row (narrow town house), cottage (tiled, gable window), house (long roof, chimney), shop (striped awning), tower (rows of windows), plus two small garden trees, sized to the hero (21 x 26 px on the map; a door is about half its height). `dwPlace` puts them on a world-anchored grid (64 px a cell at the hero's full size, redone at each whole zoom level): a cell is settled when it is marked town land, holds a real building (online map) or has a tight weave of streets; how many cells around are settled sets how full it gets and which designs it picks (huts and cottages in villages; houses, shops and towers in towns; shops on commercial land). A spot is used only if its whole sprite plus a gap touches no road, rail, river, water, park, wood or farmland (tested against a half-size mask drawn once a pass), keeps 6 px from other props, and a building must face a street within half a cell. One symbol layer `dw-props` holds every house and tree with `symbol-z-order: viewport-y`, so what stands lower is drawn in front; the forest and park textures draw their trees back row first too (DW_TREES joins trunk and crown). Building footprints are hidden. It runs at most every 0.4 s and does nothing when no new cell is on screen (about 28 ms a full pass in the lab). Debug: `DWP.why` counts why spots were refused; `DWP.placed` lists every prop with its screen box.
- The lab now serves `tools/lab/testmap/legazpi.pmtiles` (860 KB cut of Legazpi and Daraga, OSM data under the ODbL, see its README; made with `tools/lab/cut_map.py`) when LAB_MAP is not set, so CI gets the sharp map. smoke.py section 4a checks Legazpi and Daraga at 360x740 and 892x412: at least 4 props, none overlapping, none on a road, river or water (checked with MapLibre's own hit test, not the mask), every `dw-` sprite layer that lets sprites overlap sorts by screen y, and every texture drew its sprites back to front (`DW.order`). Each check was seen to fail when broken on purpose (z-order auto, a negative road gap, an out-of-order texture). The rule is also item 14 in the Driftward checklist notes/PROMPT_CHECKS.md and the Project's bug prevention prompt.
- Not done: the hero and monsters are page markers above the map, so the hero still shows on top of a house's roof when it walks just above it.
- Same day, owner: road edges fade into the grass, as in Driftward (stepped, with grain): each road's edge is now a soft rim (edge colour at 45%, 4 px wider) over two `dw-fade-<road>-1/-2` bands (road colour at 32% and 10 px wider; then dashed grain at 38% and 18 px wider). The fades are looks only: house placement and the smoke test ignore `dw-fade` layers. Shops are houses now (hipped roof, striped awning, a counter with goods, a door), so the tower is the only flat-roofed building; the gable houses draw the roof down at the sides around a pointed front gable (the old pale "mound" is gone).
- Published v0.74 (code 80), 26 Dec 2026, 23:0x, on the owner's "Push it": new monster look, pixel-art adventure map with towns and faded roads, tired skills.
- Same day, owner (video: "It lags a bit", dashing through a town at night): a town placement pass took about 126 ms at phone speed (lab with 4x CPU throttle) and could run every 0.4 s while new cells kept coming on screen. Now one mask (a third of the screen's size: red roads, blue other blocked ground, green town land; buildings are asked per cell) instead of two, and passes run at most every 1.2 s while moving (60 ms after the map goes idle): about 30 ms a full pass at phone speed. Road fades are one blurred band per road (`dw-fade-<road>`, 14 px wider, 40%, blur 6) instead of two layers, to draw less on phones. Smoke test 0 failed.
- Published v0.75 (code 81), 26 Dec 2026, on the owner's "Publish it": smoother walking through towns.
- 27 Dec, owner (screenshot in Antarctica: no snow; "real volcanoes are rendered as grass"): `dwlook.js` now covers all land south of 60 S with snow (`dw-polar`, a geojson box over the background, under the water; realm.js's line), and turns owmtn.js back on in this look with Driftward textures (owm-mtn = rock, owm-high = high rock, owm-snow = snow, owm-volc = basalt with glowing cracks); its flat crater discs (ow-volc-glow, -core, -coreedge, -lava) are hidden here. Each real volcano and each peak from 900 m gets a landmark sprite in `dw-peaks` (volcano: cone, crater, lava runs, smoke; mountain; snowy mountain from 2,200 m), sorted by screen y. Houses keep off massifs and the polar snow.
- Two more causes of lag found on the way: (1) overworld.js calls map.overworld(true) every 5 s, and dwLook rebuilt everything each time (96 images re-added, every layer redone): it now returns at once when its layers, images and sources are still there. (2) owmPulse set the crater glow's paint every 170 ms even with no volcano near or the glow hidden, which kept the map redrawing and never "loaded"; it now only breathes when a volcano is among the peaks and the glow is shown. Also dwPlace retries after 350 ms when the map is still loading (the last idle could pass with nothing placed).
- Test map recut to include Mayon (123.62–123.80, 13.11–13.30, 1.4 MB). smoke.py 4a adds: a volcano sprite on volcanic ground with no glow discs at Mayon; snow under Antarctica; the map rests (no images re-added, no paint calls) for 6 s while standing still. The rest check was seen to fail with the 5 s rebuild put back (96 images).
- 27 Dec, owner: "focus on stabilization and optimization". Measured first (lab, CPU slowed 4x like a phone; tools: CDP CPU profiles of idle, standing and walking, a 3-minute walking soak, a boot profile). Fixed:
  - world tick (4 times a second) 144 -> 57 ms/s standing, 120 -> 65 walking: `map-sharp.mjs` zoneAt's whole-screen "is the map drawn" query is asked at most twice a second (it ran once per undecided monster); terrainAt and dryAt answers are kept 1.5 s per spot (a 600-entry cache, `spot`/`spotMemo`/`spotKeep`; `map.terrainNow` skips it); `follow.js` spaceThings measures each marker once (`SPACE_SIZE`, cleared on resize) instead of offsetWidth/offsetHeight on every tick; landThings rechecks still places every 5 s (15 s once moved off water) instead of every second.
  - `wxfx.js`: wxfxOn read `offsetParent` (a forced layout) every frame and wxfxMake read clientWidth every frame; both at most once per 0.5-1 s now, and the weather draws at 30 fps. Smoke check: at most 10 offsetParent reads a second on the adventure map (old code: 15 in the lab, 60 on a phone).
  - Background: `web.onPause()` does not stop JavaScript, so every timer ran while the app was hidden. MainActivity.onPause now calls `web.pauseTimers()` (and onResume `resumeTimers()`), except while the trip bubble (Overlay, a second web view) is on screen; Overlay.show resumes timers and sets `Overlay.anyShowing`. Music already stopped when hidden; idle rewards come from the clock.
  - `dwlook.js`: placed houses more than two screens away are dropped (the list grew without end on a long walk; they come back the same).
  - `chars.js` chBuild: colour swaps with number keys instead of hex strings (same sheet, checked by hash; about 4x faster at start-up).
  - New `errlog.js` (loaded first in index.html): keeps the last 40 uncaught errors, failed promises and console.error lines on the phone (localStorage "wmt.errlog", same message counted once), with an "Error log" button in Options (Copy, Clear, Close). Ask players for it when something breaks.
  - Measured and fine: memory flat at 42 MB over a 3-minute walk, page nodes and event listeners flat, start-up 1.3 s to load at 4x CPU, no page errors anywhere in the smoke run.
- Published v0.76 (code 82), 27 Dec 2026, on the owner's "Publish it": Antarctic snow, volcanoes and mountains, lag fixes, timers sleep in the background, error log.
- 27 Dec, owner: "Can we have an offline mode?" (v0.77 draft). What was already offline: all game rules (Hero.java on the phone), the saved Philippines map (OfflineMap), the 300 MB tile cache, offline routes and places. Added:
  - `Net.java`: `Net.check()` before every connection (Fire call and stream, Social config, Route, PlaceSearch, TileCache get/fetch, Updater, OfflineMap, Hero weather) throws "offline mode" (Options switch, pref `offlineMode`) or "offline" (no network, from ConnectivityManager; manifest gains ACCESS_NETWORK_STATE). Each place already handled IOException (cached tile, offline route, toast). `Net.init` in App.onCreate. Bridge: `Phone.net()` -> {"up","mode"}, `Phone.netMode(bool)`. Lab: a `Net` stand-in (LAB_OFFLINE=1 means no network), `/api/net`.
  - Bug fixed on the way: `Phone.game("weather")` is a call the page waits on, and Hero fetched Open-Meteo inside it with 5 s + 5 s timeouts, retrying on every call after a failure: a freeze on weak connections, often right when adventure mode opens. Now `Hero.weather` answers at once (fresh, or the last known marked stale/pending, or {"error": "loading"|"offline"}) and `weatherFetch` runs on a thread; a failure waits 5 min (`wxFailAt`).
  - Fire.stream backs off up to 60 s between tries (was 5 s for ever while offline).
  - Social returns "offlinemode" apart from "offline"; index.html's friends toast says Offline mode is on.
  - `offline.js` (last script, OFL/ofl): reads Phone.net every 4 s while visible, body class `offline`, toasts on change, the weather tag shows "Offline" / "Offline mode" (with the last known weather), retries a pending weather a few times, and the Options > System row "Offline mode".
  - smoke.py 4c: the weather call answers under 400 ms, the Offline mode row turns it on, the adventure says Offline and keeps its map and monsters, and turning it off brings it back.
- Published v0.77 (code 83), 27 Dec 2026, on the owner's "Yes": Offline mode, weather in the background, friends stream back-off.
- 27 Dec, owner (video on v0.76: "the game stutters a lot after 2 minutes or so", a dungeon run with real-time battles): reproduced with /tmp-style soak (back-to-back dungeon battles on Auto, 3 recruits): 45 -> 25 fps over 3 minutes, ~80 layouts a second, 575 forced layout reads a second. Causes, all reads that force a layout of the whole page, made dearer as the page grew: dgCam (dungeon.js and fluid.js), dgLight and the dust specks (dgart.js) read the view's clientWidth/Height every frame; motion.js motSize read getBoundingClientRect every frame; act.js read the sprite's offset box every frame; floats.js measured every number (and all the others on screen) to keep them apart; and ten "void el.offsetWidth" animation restarts on every hit, lunge, dodge, shake, banner and ultimate flash. Now: `dgViewWH()` (dungeon.js, DG_VIEW) keeps the view size for 1 s and after resize; motSize keeps its rect 0.5 s; act.js keeps `m._actBox`; floats.js sizes a number from its kind's letter width (`FT_SIZE`, measured once per kind) and reads places from its style, and the field width once a second (`FT_W`); new `rtReplay(el, cls, off)` (rtbattle.js) restarts an animation by taking the class off and back two frames later, used in rtbattle, rtskills, coopdg, dungeon (dgMsg), game.js (hit, anim), dq.js and follow.js. Result: 575 -> 13 reads a second, ~55 fps steady over 3 minutes, one layout a frame. battle45.js keeps its deliberate offsetWidth flushes (they pause transitions while laying out). smoke.py section 3: at most 40 layout reads a second in a dungeon battle.
- Published v0.78 (code 84), 27 Dec 2026, on the owner's "Yes": dungeon battles no longer stutter over long runs.
- 28 Dec, owner: "Old mechanics are not updated... we cant play duel or card duel" (duel lobby screenshot), and a player's request: "Enemies dont have types... make them weak depending on their type. These types adds on top of weapon and elemental weakness". Work for v0.79 (draft notes/v0.79.md):
  - Invites: `live.js` read invites only while `lvNearby()` showed the inviter (needs the inviter's location sharing) and only on the adventure map, so the invitee never saw duels or card duels. Now every 10 s whenever `FR.ready` and you have friends, on any screen, unless busy (`lvFree()`: a battle, a popup, a card duel, a dungeon, a trade or a duel).
  - `battle45.js`: `b45Cmds` split into `b45Wrap(c)` (no `B` needed). `live.js` wraps `lvDraw`/`lvCmds` so the lobby and the live command panel get the head/body/foot layout.
  - New `lvrt.js` (LVR, lvr*; after monkin.js, last script): friend duels run on the real-time engine. Host runs it; the guest's fighters are the foe side and act with the sides swapped (`lvrAs`), steered by `rooms/<rid>/i/<uid>`. Snapshots at `rooms/<rid>/s` every 160 ms with events (floats, act poses, shots, banners, anims); the guest builds its own field with its fighters on the hero side and mirrors x. Start at `rooms/<rid>/rt` (fighters and the host's unit order). Ends when a hero falls, at 3 minutes (more HP% wins), on Yield or when the other leaves (`left/<uid>`). Each phone pays itself through Hero "live" pvp. Co-op on the map ("fight together") still uses the old ATB in live.js.
  - Monster types: new `MonKinds.java` gives every catalog monster `kin` (human/animal/monster/demon/spirit) and `kw` (its type's weapon + element), and adds `kw` to `weak`; hooked at the end of `Hero.catalog()`. New `monkin.js` (KIN_*, kin*) shows the type on the map card, bestiary, card info and the foe card; `kinKnown(id)` pre-marks type weak spots as known in game.js/rpg.js foes. Weak-hit odds roughly double (table in the chat on 28 Dec); easy to tone down in MonKinds.WEAK.
  - Lab: `LabFriends.java` (in-memory friend server shared by lab pages, ?u=A / ?u=B), `/api/friends`, `/api/friendsreset`, `lab-init.js` Phone.friends and `CD_POLL = true` (no live stream in the lab). `run.sh` compiles MonKinds.java. `smoke.py` is importable (main guard) and has section 7 "two phones": invite without seeing each other, lobby layout, real-time duel on both phones (damage in sync, the guest's skill and dodge, mirrored view, results and bet, closing) and the card duel (invite, both tables, the guest's hand fills).
- Published v0.79 (code 85), 28 Dec 2026, on the owner's "Yes": real-time friend duels, invites that always arrive, monster types and type weak spots.
  - First v0.79 release build failed in CI only: the duel end check waited a fixed 4 s, and battle time runs slowly on the CI machine (1.6 s of battle time took longer). The check now waits up to 20 s for both result cards.
- 28 Dec, owner (screenshot of Legazpi): "Hills are then classified as volcanoes fix the rules behind spot classification. Verify it with the open maps". Checked the tiles: OpenStreetMap tags old cinder cones natural=volcano (Ligñon Hill 156 m, seven unnamed 180-283 m cones near Camalig); the tiles have no status field. `owmtn.js`: new `owmKind(cls, ele, name)` (volcano = class volcano and >= 1000 m, or OWM_LOWVOLC names such as Taal; mountain >= 600 m; else hill; unnamed hills under 80 m dropped), `owPeaksFromTiles` returns kind and name, drops height-less summits within 4 km of a mountain (Malinao's North/South Summit) and a peak mapped twice next to its volcano (Mount Masaraga); hills get no ground shapes; volcano ground radius follows height (900-1700 m). `dwlook.js`: `dw-pk-hill` sprite (grass mound, drawn at 0.7 size). Smoke: Ligñon Hill check at both sizes and a peak-rules table check.
- Published v0.80 (code 86), 29 Dec 2026, on the owner's "Yes release": peaks classified as volcano, mountain or hill.
- 29 Dec, owner: "Look at how driftward renders mountain and volcanoes". Driftward (game/peaks.js) builds them into its height field: terraces MTS apart with cliff faces, snow by height and latitude, scree and firs, and 66 real volcanoes (MTV: lava, lake, asleep) with ash, crater, lava pool, three lava streams and smoke. Wake Me There v0.81 (draft notes/v0.81.md) does the same with map layers: `owmtn.js` rewritten. `OWM_VLIST` is Driftward's MTV list (`owmVolcAt`); `owmKind` also takes lon/lat and calls a listed volcano a volcano at any height. `owmShapes(peaks, near)` makes ash (k ash), terraces (k tier: face then top per step, `p` pattern, `o` sort key, `e` edge), crater pool/lake, lava flows (LineStrings, `w` metres per pixel at zoom 0) and props/smoke points for the nearest 24 peaks. Patterns and props are drawn in code (`owmPics`, names owm2-*; dwlook passes `dwImage` for crisp pixels). Layers: ow-volc-fade, ow-volc (ash; volcano monsters and dwpMask still use the id), ow-mtn-shadow, ow-mtn (all terraces, fill-sort-key), ow-mtn-edge, ow-volc-lake(edge), ow-volc-glow (pulses only while a lava crater is on screen), ow-volc-pool, ow-volc-flow-o/-flow/-flow-c, ow-mtn-props (zoom 14+, real-size), ow-volc-smoke. dwlook draws them before "path" (over rivers, under roads) and keeps sprites for hills only. Up close the map holds only the tiles in view, so `owPeaksFromTiles` remembers peaks seen (`OWM.mem`, 600) and always adds listed volcanoes within 40 km. Smoke: the Mayon check now asks for ash, 4+ terraces, the lava pool and flows, and no sprite.
- 29 Dec, owner: "Make sure no roads will overlap the mountain, hill or volcanoe terrain." `owmtn.js`: `owmRoads(map)` reads transportation segments (not paths, ferries or tunnels) with a margin per class = drawn half-width with edge at the current zoom in metres, at least 26-45 m (`OWM_RW` mirrors dwlook's road widths; keep them in step). `owmShapes(peaks, near, roads)` sets `OWM.cs` (roads within 4.6 km, `owmRoadsNear`) per peak; `owmPoly` clips every outline ray by `owmLimits` (ray casting plus road ends) and drops a polygon with under 6% left; lava streams stop and props are skipped by `owmClear`/ash and foot limits. The refresh key includes the road count and the zoom in half steps, so shapes follow new tiles and zoom. Hills are terrain now (k tier, owm2-grass/grass2/earth), the hill sprite is off. dwlook puts the terrain before dw-fade-minor (over footpaths, under roads). Smoke: "no road runs over the terrain" at Legazpi z13.5 and Mayon z12 (samples road points on screen and asks for ow-mtn/ow-volc under them).
- 29 Dec, owner: "how about trees. Make sure this rule applies worldwide". Woods are textures (dw-wood, dw-park) under the terrain, so their crowns were cut by its edges: `ow-mtn-fade` (base step outline, colour `fc`, meadow green or snow) and a stronger `ow-volc-fade` draw a soft band of open ground round the foot, wide enough for a whole crown. Town trees and houses (dwlook dw-props) are placed again after each terrain change (`DWP.level = -1`), against the mask that already blocks ow-mtn/ow-volc. Clipping fixes found by the new test: the margin is kept square to a road met at a slant, the rays either side of every road end are guarded, the margin works in every direction of the squashed outline, a shape with a road within 15% of its middle is dropped, smoke keeps off roads, and the margin carries 14 m beyond the drawn half-width. New `tools/terrain_test.js` (node; run by smoke.py first): 12 places from the Equator to Antarctica and across the date line, 8 kinds, random roads, stubs: no outline, stream or prop within its margin, no road inside a shape, snow by latitude, all 66 listed volcanoes found.
- 29 Dec, owner: "The trees sorrounding the volcanoes are too big". Patterns keep their screen size at every zoom, so dwlook now picks the wood and park pattern by zoom (`byZoom`: dw-wood-xs / dw-park-xs below 13, -s from 13, full from 16; small crowns DW_TREES_S, tiny DW_TREES_XS).
- Published v0.81 (code 87), 29 Dec 2026, on the owner's "Release it": Driftward-style mountains, hills and volcanoes; roads and trees keep off them worldwide; smaller trees further out.
