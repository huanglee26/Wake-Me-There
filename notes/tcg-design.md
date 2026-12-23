# Wake Me There: trading card game design (draft, Dec 2026)

Owner's decisions so far are marked **(decided)**. Everything else is a proposal to refine.

## Core idea
Your collection is your adventure: every sealed monster is a card. You earn cards by walking, fighting and sealing, not by buying.
Card data already exists in `combat.js`: `cardMonster(id, lv)`, `cardMove(move)`, `cardSkill(id)` (schema in `notes/tcg-schema.md`).
Card art: the gold-template front (`card2.js`, `art/card2/`) and ten painted backs. Extra assets in `tcg/`.

## Modes (decided: both)
| | Quick duel | Full duel |
|---|---|---|
| Deck | 20 cards | 40 cards |
| Copies | at most 2 of a monster, 1 Ultra | at most 3 of a monster, 2 Ultra |
| Win | knock out 6 monsters, or opponent's deck runs out | knock out 10, or deck out |
| Length | about 5 minutes | about 15 minutes |

## Card types at launch (decided: monsters, plus item and gear cards)
- **Monster cards**: every sealed monster. HP, ATK, MAG, DEF, SPD from its level (with a per-match level cap so high levels
  cannot flatten new players), two moves (Ultra cards a third), element, weak spots and shield points.
- **Item cards** (one use): Potion (heal 30), Ether (+2 energy this turn), Smoke Bomb (free swap, cancel the next attack on it),
  Phoenix Down (revive at a quarter HP).
- **Gear cards** (attach to a monster until it falls): weapons and trinkets, e.g. Bronze Blade +10 ATK, Ember Ring fire +20%,
  Piercing Spear (breaks a shield without a weakness), Vampire Edge (heals 25% of damage dealt).

## How a turn works
- Board: 3 active slots each side, plus a bench.
- Energy: +1 a turn, up to 6. Move costs 1 to 4 (already in the card data).
- Turn: draw; place monsters or swap one from the bench; attach gear or play items; one move per active monster.
- Hand limit: 8 cards (owner, Dec 2026). With a full hand, the turn draw becomes: pick 2 cards, put them on the bottom of the deck (not the grave), then draw 2. A card effect that draws with a full hand draws nothing.
  If the turn timer runs out while choosing, 2 random cards go to the bottom instead (owner, Dec 2026).
- Idle rule (owner, Dec 2026): 3 turns in a row with no moves, each ended by the idle timer, loses the duel (forfeit).
  Any action (place, play, move, swap) or pressing End turn yourself resets the count; a warning shows after the 2nd.
- Damage: move power against the target's DEF, same rules as the RPG battles.
- Weak spots and shields: hitting a weakness breaks a shield point; a broken monster takes double damage for a turn.
- From the RPG: element reactions (Conduct, Flash Freeze, Melt, Wildfire, Toxic Blast...), roles as passives
  (guardian covers neighbours, healer heals 10 at end of turn, hunter targets the weakest, charger's big move costs 1 less after waiting),
  rarity (rare: an extra effect line; ultra: a third move; shiny: foil and a tiny bonus, never pay-to-win),
  the seal badge as a once-a-match ability (e.g. Master Seal: redraw your hand once).

## Refined battle rules (owner approved Dec 2026: follow common TCG conventions; dice for crits and status chances)
Notes only: nothing here is built yet. Align with the RPG rule that extra turns replace support priority.

### Deck points (owner approved Dec 2026)
Every card has a point cost; a deck must fit the mode's budget.
- Quick: 20 cards, 40 points. Full: 40 cards, 80 points.
- Support, item and gear cards by rarity: Common 1, Uncommon 2, Rare 3, Epic 5, Legendary 8.
- Monster cards add up: tier 1 / 2 / 3 / 4 / 5 (Alpha) = 1 / 2 / 3 / 5 / 8; Legendary roamer or boss = 10;
  Rare variant +1, Ultra variant +2; +1 per evolution stage; each chosen Epic passive +1, Legendary passive +2
  (only the 2 passives picked in preparation count); shiny +0.
  Example: tier-3 Ultra with one Epic passive = 3 + 2 + 1 = 6.
- The copy caps still apply (at most 1 Legendary in Quick, 2 in Full, 3 Epic).

### Placing monsters costs energy (owner approved)
Tier 1 and 2 free; tier 3 = 1 energy; tier 4 = 2; tier 5 = 3; Legendary roamer or boss = 4. Stops big monsters arriving on turn 1.

### Moves
Every move has: cost, type, power, keywords. Base power by cost: 1 = 30, 2 = 50, 3 = 80, 4 = 110. Each keyword "costs"
10 to 20 power, so moves with strong effects hit softer. Types: Strike (uses ATK), Cast (uses MAG), Hex (statuses, little
or no damage), Support (heal, buff, cleanse), Ultimate (needs full charge).

### Energy
One shared pool, like most digital TCGs: +1 a turn, max 6; unused energy carries over (still max 6).

### Damage
Damage = move power + attack stat - target defence (minimum 10, rounded to 5). Weakness x1.5, resistance x0.5.
Card stats stay small (ATK about 10 to 40) so the move matters most.

### Shields, Break, extra turns
- Shield pips from the card data (usually 1 to 4). A weakness hit removes 1; Break X removes X.
- At 0 the monster is Broken: it skips its next action and takes x1.5 damage until the end of its owner's next turn,
  then its shields refill.
- Extra turns (replaces Momentum, to match the RPG rule of 22 Dec 2026): some support moves and item cards say
  "Grants an extra turn." in their text. The monster that used it acts once more. Once per turn (the extra action cannot
  grant another); never from damage moves; such moves cost at least 1 energy more than usual and cannot be overcharged.
  Some Leader or elite AI monsters may have one too.

### Ailments and marks
- One Ailment per monster, lasting 2 turns: burn, poison, sleep, freeze, stun, blind, silence, slow, charm.
- Marks are separate and last until used: Soaked, Exposed, Enraged. Reactions use up the mark (Conduct, Flash Freeze,
  Steam, Melt, Wildfire, Toxic Blast, Nightmare, Judged, as in the RPG).

### Ultimates and Overcharge
- Charge meter of 3 per monster: +1 when it deals or takes damage or triggers a reaction. At 3 its Ultimate unlocks.
  Only Ultra and evolved cards have an Ultimate; others gain a third move at evolution.
- Overcharge: pay +2 energy on any move for x1.5 power and +1 Break.

### Opponent's turn
No Quick moves (keeps mobile matches fast, like Hearthstone). Interaction on the opponent's turn comes from face-down
trap cards (support cards), like secrets and traps in other TCGs.

### Moves are fixed at sealing
A monster card keeps the moves it had when it was sealed (matches the Tamer rule in the class overhaul). Only evolution
adds a move (third move, or the Ultimate on Ultra/evolved cards).

### Skill cards
Later set: class skills from tomes become attachable cards that add a move, like tools / technical machines in other
TCGs. They use the 20 classes of the class overhaul (Warrior, Guardian, Blacksmith, Gunner, Archer, Cartographer,
Wayfarer, Thief, Vampire, Stargazer, Mage, Geomancer, Chronomancer, Hermit, Cleric, Pilgrim, Apothecary, Tamer, Bard,
Merchant). Full strength when the skill is on that class's own skill list and the monster's element or role fits it;
otherwise power -20 (like the RPG's off-class skill penalty).

### Dice (core rule, only for chance effects)
Everything else is fixed, so luck only touches crits and statuses. Both use a d20, so items can lower the number needed
in small steps (owner's request).
- Status and debuff chances: the card prints the number needed, e.g. "Burn 11+".
  From the card data chance: 80% = 5+, 65% = 8+, 50% = 11+, 33% = 14+, 17% = 17+.
  Roll once per target, and once per hit for Multi moves. Target resists the element or status: +3 to the number needed;
  bosses and Legendary roamers: +3. A target that already has a status gets no new one. Marks always apply, no roll.
  Natural 1 always fails.
- Crits: normal moves crit only on 20. Keen moves crit on 18+. A crit deals x1.5 damage and +1 Break. No fumbles.
- Threshold items (owner's decision): gear and trinket cards lower the number needed; higher rarity lowers it more.

  | Rarity | Crit items (lower the crit number) | Debuff items (lower the status number) |
  |---|---|---|
  | Common | -1 (Whetstone) | -1 (Hex Ink) |
  | Uncommon | -2 (Hawk-Eye Charm) | -2 (Witch's Thread) |
  | Rare | -3 (Assassin's Fang: Keen 18 -> 15) | -3 (Cursed Idol) |
  | Epic | -5 (Duelist's Monocle) | -5 (Mangkukulam's Doll) |
  | Legendary | -8 (Eye of the Hunter: Keen 18 -> 10) | -8 (Mark of Sitan) |

  Example names only. Stacking: one threshold item per monster (it uses the gear slot); crit or debuff passives add -1
  each, and Lucky Charm (support card) -1 for the whole side.
  Floors: crits never better than 10+ (55%); statuses never better than 2+ (natural 1 still fails).
  Item effects also count in RPG battles if the same gear exists there (crit chance and status chance up by 5% per step).
- Fate: each player may reroll one die per match; the Master Seal badge gives a second reroll.
- Dice art: Fantasy Dices Pack by Aeynit (CC-BY 4.0, credit required); the CC0 component pack dice are a fallback.
  Rolls take under 1 second, with a "skip animation" setting.

### Card wording (owner's text rule, 22 Dec 2026; same rule as the RPG text pass)
- Tone: a crisp, classic fantasy RPG (think Octopath Traveler, Dragon Quest, Golden Sun). Cozy, clean and evocative;
  never wordy, never archaic, never casual tutorial prose.
- Standard verbs and terms: Deals, Restores, Revives, Dispels, Inflicts, Grants, Absorbs, Reveals, Shreds, Equip, Unequip,
  Ailment, Trait, Reagent, Priority, Ally, Contract, Bounty. Statuses are "Ailments", monster passives are "Traits".
- Compact stat tags: ATK, MAG, DEF, MDEF, SPD, DEX, SP, BP, HP. Keep every number and percentage.
- No conversational filler. Avoid lines like "you heal", "a heavy chop", "bad effects", "tries to affect",
  "falls asleep until hit", "wear it", "take it off".
- Card text pattern: effect sentences, short, scannable. Examples:
  "Deals 50 fire damage. Inflicts Burn 11+."   "Restores 30 HP to an Ally."   "Dispels all Ailments. Grants an extra turn."
  "Equip: ATK +10."   "Trait: Thick Hide. DEF +5%."
- Flavour text, if any, goes in one short italic line under the effect and may use the folklore voice of lore.js.
- UI labels follow the same rule: "Equip" / "Unequip", "Active Traits", "Class Trait".

### Keywords printed on cards
Pierce (ignores defence) · Break X · Drain (heals 50% of damage) · Multi X (hits X times, each can break and each rolls) ·
Charge (skip a turn, next move x2) · Execute (x2 under 25% HP) · Implant (adds a weakness) · Reveal (shows weaknesses and
hidden passives) · Taunt (foes must attack this) · Catalyst (next reaction on the target x2) · Keen (crit on 18+).
These match the effect names in the card data (pierce, brk, drain, multi, charge, exec, implant, reveal, enrage, catalyst).

### Roles and passives
Roles always on (guardian covers neighbours, healer heals at end of turn, hunter targets the weakest, and so on).
Up to 2 passives chosen in preparation. Card layout: moves in the middle, role and passive icons at the bottom.

## Tabletop (owner approved Dec 2026)
Phone held upright; opponent at the top, you at the bottom, both sides mirrored.
- Each side: 3 active monsters (middle rows, large: HP, shield pips, charge dots, Ailment and mark tags, small gear icon)
  and 3 bench slots behind them (max 6 monsters on the table; more stay in hand or deck until a slot frees up).
- Trap slots: 2 per side in Quick, 3 in Full, face-down (the opponent sees that traps are set, not which).
- Relic slots (trinket cards, always on): 1 per player in Quick, 2 in Full. A new relic can replace an old one.
- Deck: your bottom-right (opponent top-left), card back with a cards-left counter, red under 5. Empty deck loses.
- Grave: your bottom-left (opponent top-right), top card face up, tap to browse; revive cards pull from it.
- Centre strip: the one shared Field slot, the d20 tray, the End turn button.
- Hand: fanned at the bottom. Tap to play, hold to read, drag gear onto a monster.
- Where support cards go: one-use (spells, items, summons, combos) play in the centre, then go to the Grave; gear tucks
  under its monster and goes to the Grave when it falls; traps sit in trap slots until triggered; Field in the centre slot;
  trinkets in relic slots.
- Swapping active and bench costs 1 energy unless a card makes it free.
- Look: wooden table and cloth playmat in the card-front gold and parchment style; each Duelist Leader has a playmat
  themed on their region (the 10 lore regions), unlocked as a cosmetic by beating them. Reactions and Breaks flash
  across the table; knocked-out monsters break into pixels like in RPG battles; Epic/Legendary cards keep their holo.
- Table and mat art (owner chose cloth mat + wooden table + a mat per region, Dec 2026): layers are table, mat, zone
  outlines drawn by the game, cards. Mats carry no painted zones and keep a calm middle. Prompts: notes/tcg-playmat-prompts.md.
  Owner's art is in (Dec 23): 11 mats (landscape and portrait) in tcg/art/playmats/, 3 tables in tcg/art/tables/. The web
  prototype uses them: start screen picks mat and table; the mat sits under the board with a gold stitched edge, the
  table fills the screen behind it, empty slots are printed as gold dashed outlines.
  Guild table (default): leather rim and brass frame drawn with CSS border-image so the corners never stretch; the
  wood panel fills the middle and the mat lies on it. UI polish taken from a design review: compact cost pip inside the
  card corner, playable cards lift with a gold glow and unaffordable ones dim, flatter fan at 6+ cards, empty slots as
  light parchment with gold dashes, light "No field" pill, toast with bronze edge that fades after 3 s, traps and relics
  as bronze-rimmed chips (relic shows its art; a set trap lies face down as a sideways card back and flips face up
  in the middle of the table when it springs), opponent emblem from their lead monster, End turn glows when nothing
  else can be done.
  Battle effects (prototype): the attacker lunges at its target; an element-coloured burst and sparks hit the target
  (a slash streak for physical hits), the target shakes and flashes; crits are bigger and shake the table with a white
  flash. A knocked-out monster breaks into pieces of its art that fly into its owner's Grave. Used support cards fly
  from the middle into the Grave; a sprung trap flips face up, then flies there. The Grave pulses when something lands.
  Status effects: each ailment has its own look on the card (burn flames rising, freeze ring and snowflakes, poison
  bubbles, sleep Zs, stun jolts, blind dark cloud, slow/silence rings, charm hearts, Soaked drops, Exposed target ring);
  burn/poison ticks replay a short version. Heals show green crosses, buffs gold arrows, braces a shield ring. Magic
  moves fly as an orb from the caster before the burst; drain sends red sparks back to the attacker.
  Shields and Break: losing a shield shows a shield that shatters into shards; cracks spread over the card as shields
  fall (1, 2, 3+ lost). A Broken card is fully cracked, greyed, with a red BROKEN ribbon saying "skips next turn" or
  "shields back next turn"; a big BREAK! appears the moment it breaks.
  Element hits: fire flames rise, ice shards converge and shatter, thunder drops a lightning bolt with a flash, wind
  spins gust rings, dark wisps close in, light rays fan out, earth drops rocks, water splashes, poison drips venom.
  Support moves (prototype, Dec 2026): Cleanse (40 HP + removes the Ailment, one Ally), Rally (all Allies ATK or MAG
  +10 this turn), Guard (one Ally takes half damage from the next hit, until your next turn; shows a Guard tag),
  Revive (a monster from your Grave returns to an empty slot with 30% HP, with a light pillar). Given to: Naga
  Healing Spring (cleanse), Nurikabe Living Wall (guard), Frost Wolf Pack Howl (rally ATK) in Tide and Storm;
  Kitsune Foxfire Blessing (rally MAG), Garuda Sacred Wing (guard), Candle Wraith Rekindle (revive) in Ember and Shade.
  Grave viewer: tap either Grave to see its cards (newest first); tap one to read it, then go back to the grave.
- Playmats change the music (owner decided): each region playmat sets the duel track; with the player-music feature,
  the "card duel" slot can be set per playmat, otherwise a default per region.
- MAIN VIEW: full-screen landscape, first-person feel, no table drawn (owner approved after mockups). Portrait stays as an
  option in Settings.
  - Three columns: left 62 px, centre flexible, right 62 px (scale with screen density). Side columns are fixed; the
    centre shrinks or grows. Leave a clear gap so centre cards never slide under the side columns; long text ends in "...".
  - Left column, opponent half (top): portrait and name; deck (cards-left count) and Grave (skull icon) side by side;
    relic slots side by side. Your half (bottom): relic slots; Grave and deck side by side; Fate count.
  - Right column, top: opponent's energy and hand size; their traps side by side as small face-down cards (lock icon).
    Bottom: your traps side by side; End turn under your right thumb.
  - Centre, top to bottom (depth by size: far = small, near = big): opponent bench (smallest), opponent's 3 monsters,
    centre strip (Field, d20, KO count), your 3 monsters (bigger, full width), your bench, your hand.
  - Hand: fanned like a poker hand in its own bottom row (cards tilt and dip toward the edges, overlap only each other,
    never the board). Tap lifts and enlarges a card; drag up to play. More than 5 cards: the fan tightens, it does not widen.
  - Tapping any card on the board zooms it to full size to read.
  - Mockups were drawn in chat (Dec 2026); this text is the spec.

## AI opponents and progression (all approved by the owner, Dec 2026)
- Roaming NPC duelists (decided): wander the map with a fixed, pre-made Quick deck each.
  decks themed by area (coast = water, mountains = earth, cities = mixed), deck strength near the player's
  TCG level, a short cooldown before the same NPC can be challenged again.
- Duelist Leaders (decided): stronger, higher-quality decks, based in major cities around the world.
  Full-mode decks built around one strategy each (reactions, Break, statuses, big monsters); a harder
  "rematch" version after the first win; beating a Leader gives a city crest shown in the player's TCG profile.
- Rewards for a win (decided):
  1. TCG XP, which raises a separate TCG level.
  2. Pick a card from the AI's deck. 3 random cards from that deck are shown and the player keeps 1;
     a Leader's Legendary can appear only on the first win.
  3. A TCG node: a point for a TCG-only tree of small passive boosts.
     Nodes (keep each small): +5 HP to your monsters; start with 1 extra card; -1 to one status number;
     +1 Fate reroll per match (once, capstone); first monster placed costs 1 less energy; +1 deck point (max +5 total).
     Pacing: 1 node per TCG level and 1 per first win over a Leader.

## Opponents (decided: start with AI)
1. Phase 1, AI: wandering duelists on the map, card masters in towns, guild-board duel challenges. Difficulty follows the player's deck strength.
2. Phase 2 (later): friends seen on the map, turn by turn through Firebase.
3. Phase 3 (later): ranked seasons with card backs, foils and titles as rewards.

## Support cards (planned next, after launch)
Gathered from battle drops (very low chance; themed by monster kind: about 0.5% normal, 2% elite, 5% Alpha, a guaranteed pick from bosses),
a new shop (the Card Parlour: packs of 3, a weekly single, trade 5 duplicates for 1 of the next rarity), and rewards (guild, seasons,
duel wins, real-life milestones). Rarities: Common (bronze), Uncommon (silver), Rare (gold), Epic (purple holo), Legendary (rainbow holo).
Deck limit idea: at most 3 Epic and 1 Legendary.
Classes and examples:
- Weapon: Bronze Blade, Frost Brand (attacks soak), Piercing Spear, Vampire Edge, Masamune (attack twice).
- Special summon (fights for one round): Stray Wolf, Spirit Archer (hits all), Wandering Paladin (guards your side), Phoenix Echo (revive at half), Diwata's Blessing (full heal and cleanse).
- Trap (face-down, triggered): Pitfall, Mirror Ward, Bramble Snare, Counter Seal, Wrath of the Wilds.
- Spell: Douse, Fireball, Weaken (new weakness), Tempest, Meteor.
- Field: Rainy Day, Moonlit Night, Volcano (could follow the real weather).
- Player trinket: Seer's Lens (see your top card), Sand Hourglass (+1 energy every third turn), Cintamani Stone (reuse a spell).
- Combo (needs two monsters or elements): Twin Strike, Elemental Convergence, Bond of the Party.
Extras: support cards usable in normal RPG battles (up to 2 equipped, one use per battle); an origin stamp (where and when it dropped);
shiny support cards; card dust crafting from duplicates. Full set: 100 cards (40 C, 25 U, 17 R, 12 E, 6 L), 10 from each of 10 world regions.

## Support cards: full set (100 cards; lore edition, owner's request 22 Dec 2026)
Every support card comes from a story, myth or folk tale (public-domain traditions), spread evenly: 10 cards from each of
10 regions: Southeast Asia, East Asia, South Asia, Middle East and Central Asia, Africa, Northern and Eastern Europe,
Western Europe, Mediterranean, The Americas, Oceania and the Pacific.
Rarity: 40 Common, 25 Uncommon, 17 Rare, 12 Epic, 6 Legendary. Card text follows the wording rules.
Saved for later sets: Kusanagi (attack twice), Cintamani Stone (return a used spell to hand), Fellowship of the Argonauts
(three different roles: +20% to everything).

### Common (bronze), 40
| Card | Origin | Region | Type | Effect |
|---|---|---|---|---|
| Druid's Oak Staff | Celtic lands | Western Europe | Weapon | Equip: MAG +10. |
| Hoplite's Xiphos | Greece | Mediterranean | Weapon | Equip: ATK +10. |
| Ogun's Iron | Yoruba (West Africa) | Africa | Weapon | Equip: ATK +5, DEF +5. |
| Robin's Longbow | England | Western Europe | Weapon | Equip: the first attack each turn deals +10. |
| Viking Round Shield | Scandinavia | Northern and Eastern Europe | Weapon | Equip: DEF +10. |
| Baba Yaga's Mortar | Slavic lands | Northern and Eastern Europe | Summon | Deals light damage to one foe. Inflicts Slow. |
| Bakeneko | Japan | East Asia | Summon | Deals light damage to one foe. Inflicts Flinch 17+. |
| Brownie | Scotland | Western Europe | Summon | Restores 15 HP to an Ally. |
| Hound of Annwn | Wales | Western Europe | Summon | Deals light damage to one foe. |
| Yaksha Guardian | India and Sri Lanka | South Asia | Summon | Guards one Ally for one round. |
| Anansi's Web | West Africa (Akan) | Africa | Trap | The next attack on your side deals 30% less. |
| Curupira's Tracks | Brazil | The Americas | Trap | The next attacker misses and becomes Exposed. |
| Manananggal's Flight | Philippines | Southeast Asia | Trap | The next foe that attacks takes 10 damage. |
| Patupaiarehe Mist | Aotearoa (Maori) | Oceania and the Pacific | Trap | The next foe placed is inflicted with Blind for 1 turn. |
| Thorns of Briar Rose | Germany | Western Europe | Trap | The next foe placed takes 15 damage. |
| Will-o'-the-Wisp Lure | England | Western Europe | Trap | The next attacker loses its turn. |
| Agni's Ember | India | South Asia | Spell | Deals light fire damage. Inflicts Burn 14+. |
| Breath of Yuki-onna | Japan | East Asia | Spell | Deals light ice damage. Inflicts Slow. |
| Coyote's Taunt | Native North America | The Americas | Spell | One foe must target the Ally you choose. |
| Humbaba's Roar | Mesopotamia | Middle East and Central Asia | Spell | Inflicts Blind 14+ on one foe. |
| Rain of Tlaloc | Aztec Mexico | The Americas | Spell | Inflicts Soaked on a foe. |
| Spark of Perun | Slavic lands | Northern and Eastern Europe | Spell | Deals light thunder damage. Inflicts Shock 14+. |
| Albularyo's Salve | Philippines | Southeast Asia | Item | Restores 30 HP. |
| Gold of El Dorado | Colombia (Muisca) | The Americas | Item | Grants +1 energy. Draw 1 card. |
| Kava Bowl | Polynesia | Oceania and the Pacific | Item | Dispels all Ailments from one Ally. |
| Menehune's Craft | Hawaii | Oceania and the Pacific | Item | Restores 1 Shredded shield on an Ally. |
| Mugwort Bundle | Korea | East Asia | Item | Restores 10 HP to all Allies. |
| Rapunzel's Braid | Germany | Western Europe | Item | Swap an Ally out at no cost. |
| Soma Draught | India | South Asia | Item | Grants +2 energy this turn. |
| Tortoise's Shell | Igbo and Yoruba tales | Africa | Item | The next attack on an Ally deals 50% less. |
| Amaterasu Leaves the Cave | Japan | East Asia | Field | Dispels the current field. |
| Baobab of Life | Africa | Africa | Field | All monsters Restore 5 HP at the end of each turn. |
| Bunyip's Swamp | Aboriginal Australia | Oceania and the Pacific | Field | Water monsters stronger. All monsters SPD -5. |
| Sedna's Depths | Inuit (Arctic) | The Americas | Field | Water stronger, fire weaker. |
| Winds of Aeolus | Greece | Mediterranean | Field | Wind +10%. All SPD +5. |
| Hamsa Hand | Middle East and North Africa | Middle East and Central Asia | Trinket | Crit number -1 for your side. |
| Hei-tiki Pendant | Aotearoa (Maori) | Oceania and the Pacific | Trinket | Ailment number -1 for your side. |
| Sack of Daikoku | Japan | East Asia | Trinket | Draw 1 extra card on your first turn. |
| Rama Setu | India (Ramayana) | South Asia | Combo | Two Allies of different elements: draw 1 card. |
| Romulus and Remus | Rome | Mediterranean | Combo | Two beasts on your side: both ATK +10 this turn. |

### Uncommon (silver), 25
| Card | Origin | Region | Type | Effect |
|---|---|---|---|---|
| Axe of Gilgamesh | Mesopotamia | Middle East and Central Asia | Weapon | Equip: ATK +15 against foes of a higher tier. |
| Skadi's Spear | Scandinavia | Northern and Eastern Europe | Weapon | Equip: attacks inflict Soaked. |
| Staff of Shango | Yoruba (West Africa) | Africa | Weapon | Equip: MAG +15. Thunder moves cost 1 less. |
| Xiuhcoatl Blade | Aztec Mexico | The Americas | Weapon | Equip: attacks inflict Burn 14+. |
| Naga of the Mekong | Laos and Thailand | Southeast Asia | Summon | Inflicts Soaked on all foes. |
| Rakhsh, Steed of Rostam | Persia (Shahnameh) | Middle East and Central Asia | Summon | Deals medium damage to one foe. Your next monster costs 1 less energy to place. |
| Taniwha Guardian | Aotearoa (Maori) | Oceania and the Pacific | Summon | Guards one Ally for 2 rounds. |
| Tikbalang Runner | Philippines | Southeast Asia | Summon | Your side SPD +10 this round. |
| Wild Hunt Rider | Northern Europe | Western Europe | Summon | Deals light damage to all foes. |
| Kumbhakarna's Slumber | India (Ramayana) | South Asia | Trap | The next attacker is inflicted with Sleep for 1 turn. |
| Lakshmana Rekha | India (Ramayana) | South Asia | Trap | Cancels the first attack on your weakest Ally. |
| Perseus's Mirror Shield | Greece | Mediterranean | Trap | Returns half of the next magic attack. |
| Achilles' Heel | Greece | Mediterranean | Spell | Reveals a foe's weaknesses and Traits. |
| Eshu's Crossroads | Yoruba (West Africa) | Africa | Spell | Swaps two foes' places. The one moved forward is Exposed. |
| Firebird Feather | Russia | Northern and Eastern Europe | Spell | Deals fire damage to one foe. Inflicts Burn 11+. |
| Raven Steals the Light | Pacific Northwest | The Americas | Spell | Dispels the current field. Draw 1 card. |
| Sandals of Hermes | Greece | Mediterranean | Spell | Grants an extra turn. (costs 1 more energy; never overcharged) |
| Flying Carpet | Arabian Nights | Middle East and Central Asia | Item | Swap an Ally out at no cost. The Ally brought in may act this turn. |
| Foxfire Veil | Japan | East Asia | Item | Swap an Ally out at no cost; the next attack on it misses. |
| Haoma Elixir | Persia | Middle East and Central Asia | Item | Restores 60 HP. |
| Monsoon of Indra | India | South Asia | Field | Thunder +20%, fire -20%. All monsters start Soaked. |
| Mana Stone | Polynesia | Oceania and the Pacific | Trinket | Your monsters start the match with 1 Ultimate charge. |
| Pele's Tear | Hawaii | Oceania and the Pacific | Trinket | Your fire moves +10%. |
| Sinbad's Compass | Arabian Nights | Middle East and Central Asia | Trinket | Once per match: look at your top 3 cards and put them back in any order. |
| Yin and Yang | China | East Asia | Combo | Your next element reaction deals +50%. |

### Rare (gold), 17
| Card | Origin | Region | Type | Effect |
|---|---|---|---|---|
| Gada of Hanuman | India (Ramayana) | South Asia | Weapon | Equip: ATK +15. Break moves Shred 1 more shield. |
| Gae Bolg | Ireland | Western Europe | Weapon | Equip: attacks Shred 1 shield even without a weakness. |
| Kris of Mpu Gandring | Java, Indonesia | Southeast Asia | Weapon | Equip: attacks deal x2 to foes under 25% HP (Execute). |
| Kapre's Smoke | Philippines | Southeast Asia | Summon | Inflicts Blind on all foes for one round. |
| Knight of the Round Table | Britain | Western Europe | Summon | Guards your whole side for one round. |
| Mokele-mbembe | Congo Basin | Africa | Summon | Deals heavy water damage to one foe. Inflicts Soaked. |
| Thunderbird | Native North America | The Americas | Summon | Deals thunder damage to all foes. Inflicts Shock 14+. |
| Gleipnir's Thread | Scandinavia | Northern and Eastern Europe | Trap | When a foe is placed, inflicts Slow for 2 turns. |
| Mirror of Mami Wata | West and Central Africa | Africa | Trap | When a foe inflicts an Ailment, it is returned to that foe. |
| Curse of the Evil Eye | Mediterranean | Mediterranean | Spell | Implants a new weakness on a foe. |
| Kantele of Vainamoinen | Finland (Kalevala) | Northern and Eastern Europe | Spell | Inflicts Sleep 11+ on all foes. |
| Moly Herb | Greece (Odyssey) | Mediterranean | Spell | Dispels a foe's gear, buffs or the field. |
| Feather of the Simurgh | Persia | Middle East and Central Asia | Item | Revives a fallen Ally with 25% HP. |
| Milk of Kamadhenu | India | South Asia | Item | Restores 40 HP to all Allies. |
| Night of the Aswang | Philippines | Southeast Asia | Field | Dark and ghost monsters stronger; light weaker. |
| Eye of the Oracle | Greece (Delphi) | Mediterranean | Trinket | Reveals the top card of your deck. |
| Hero Twins of Xibalba | Maya | The Americas | Combo | Two Allies of one element: both attack together. |

### Epic (purple holo), 12
| Card | Origin | Region | Type | Effect |
|---|---|---|---|---|
| Bow of Sundiata | Mali (Epic of Sundiata) | Africa | Weapon | Equip: Keen. Attacks Shred 1 shield. |
| Fang of the Strigoi | Romania | Northern and Eastern Europe | Weapon | Equip: Absorbs 25% of damage dealt as HP. |
| Cry of the Bennu | Egypt | Africa | Summon | Revives a fallen Ally with 50% HP, then departs. |
| Garuda's Descent | Indonesia and Thailand | Southeast Asia | Summon | Deals heavy wind damage to one foe. Shreds 2 shields. |
| Seal of Solomon | Middle East | Middle East and Central Asia | Trap | Cancels the opponent's next support card. |
| Sudarshana Chakra | India | South Asia | Spell | Deals heavy damage to one foe and half to its neighbours. |
| Wave of Namaka | Hawaii | Oceania and the Pacific | Spell | Deals heavy water damage to all foes. Inflicts Soaked. |
| Wrath of Susanoo | Japan | East Asia | Spell | Deals wind and thunder damage to all foes. |
| Forge of Hephaestus | Greece | Mediterranean | Field | Fire stronger; non-fire monsters take light burn damage each turn. |
| Sky of Quetzalcoatl | Aztec Mexico | The Americas | Field | Wind and light stronger. Your Allies Restore 5 HP each turn. |
| Spindle of the Norns | Scandinavia | Northern and Eastern Europe | Trinket | Grants +1 energy every third turn. |
| Wu Xing Convergence | China | East Asia | Combo | Fire, ice and thunder Allies in play: deals massive damage to all foes. |

### Legendary (rainbow holo), 6
| Card | Origin | Region | Type | Effect |
|---|---|---|---|---|
| Ruyi Jingu Bang | China (Journey to the West) | East Asia | Weapon | Equip: ATK +20. Attacks also deal half damage to every other foe. |
| Diwata's Blessing | Philippines | Southeast Asia | Summon | Restores all HP and Dispels all Ailments on your side. |
| Fury of Bakunawa | Philippines | Southeast Asia | Trap | When an Ally falls, deals heavy damage to every foe. |
| Fires of Ragnarok | Scandinavia | Northern and Eastern Europe | Spell | Deals heavy fire damage to all. Inflicts Burn. The field becomes Forge of Hephaestus. |
| Maui's Fishhook | Polynesia | Oceania and the Pacific | Spell | Returns up to 2 fallen Allies to the bench with 30% HP. |
| Lamp of the Djinn | Arabian Nights | Middle East and Central Asia | Trinket | Three wishes per match. Each: Restores 30 HP, Grants +2 energy, or draws 1 card. |

### Draw and shuffle cards, 11 (owner asked, Dec 2026; owner's art in tcg/art/support)
Shuffle cards for your deck and the foe's, a card that draws a monster, and one that searches for any card you choose.
Cards picked from the deck go to the bottom of the deck if the hand is full (8).
| Card | Origin | Region | Type | Rarity | Effect |
|---|---|---|---|---|---|
| Iktomi's Mischief | Lakota (Great Plains) | The Americas | Spell | Common | Shuffles your hand into your deck. Draw the same number of cards. |
| Oracle Bones of Shang | China (Shang dynasty) | East Asia | Item | Common | Reveals the top 3 cards of your deck. Take 1. The rest go to the bottom. |
| Duwende's Trick | Philippines | Southeast Asia | Spell | Uncommon | A random card from the foe's hand is shuffled into their deck. |
| Sampo | Finland (Kalevala) | Northern and Eastern Europe | Item | Uncommon | Shuffles up to 3 cards from your grave into your deck. Draw 1 card. |
| Call of the Pied Piper | Germany (Hamelin) | Western Europe | Spell | Uncommon | Draw a random monster card from your deck. |
| Sungura's Trade | East Africa (Swahili) | Africa | Spell | Uncommon | Put 1 card from your hand on the bottom of your deck. Draw 2 cards. |
| Kupe's Star Path | Aotearoa (Maori) | Oceania and the Pacific | Spell | Rare | Draw a random support card from your deck. |
| Pandora's Jar | Greece | Mediterranean | Spell | Rare | The foe shuffles their hand into their deck, then draws 1 card fewer. |
| Churning of the Ocean | India (Samudra Manthan) | South Asia | Spell | Epic | Shuffles both graves into their decks. Draw 2 cards. |
| Tablet of Destinies | Mesopotamia | Middle East and Central Asia | Spell | Epic | Choose any card in your deck and add it to your hand. Shuffles your deck. |
| Loom of the Norns | Scandinavia | Northern and Eastern Europe | Spell | Legendary | Reveals the top 5 cards of your deck. Take 2. Shuffles the rest back. |

## Support card drops and the Card Parlour (approved by the owner, 23 Dec 2026; built on branch v0.47-supcards)
Drop chance per defeated foe: tier 1-5 0.5/0.8/1.2/1.8/2.5%; rare x1.5, ultra x2, Elite x2, Alpha x3, shiny x3; bosses
15%; legendary roamers 50%; at most 1 a battle; auto-battles 0.1% (Common/Uncommon). Rarity: T1-2 70/22/6.5/1.3/0.2,
T3 55/28/12/4/1, T4-5 40/30/19/9/2, bosses/roamers Rare 60, Epic 32, Legendary 8. 60% from the lore region you stand in.
Safety net: a card after 150 dry battles. Copies stack in a separate support binder (owner). Spare copies -> Card Dust
(5/15/40/100/300), make any card from dust (30/90/240/600/1800). Card Parlour: 3 cards a day (300/900/2,500/7,000
Lumens, no Legendary), booster pack 1,500 Lumens (3 cards, at least one Uncommon+).

## Rolled stats and boss cards (owner, 23 Dec 2026)
- A sealed card keeps the stats its monster rolled in the RPG (each of HP, ATK, MAG, DEF, SPD up to 20% either way),
  in RPG fights and in duels. Duel stats are rescaled from those rolled stats.
- Boss and legend cards get no extra duel rule: no Double Action, no extra shields.

## Hidden passives (decided, Dec 2026)
Every monster rolls passives when it appears (wild enemies use theirs against you); they stay with the card for life, in RPG fights and the TCG.
Kinds: self buffs, party buffs, environment, debuffs on foes, and double-edged ones (a strong buff with a drawback).
Tiers: Basic, Uncommon, Rare, Epic, Legendary. Chance for the first passive, by monster tier:

| Monster tier | Basic | Uncommon | Rare | Epic | Legendary |
|---|---|---|---|---|---|
| 1 (town edge) | 85% | 13% | 1.8% | 0.2% | 0 |
| 2 | 78% | 18% | 3.5% | 0.5% | 0 |
| 3 | 68% | 24% | 6.5% | 1.3% | 0.2% |
| 4 | 58% | 28% | 10% | 3.4% | 0.6% |
| 5 (wild, Alpha) | 45% | 32% | 15% | 6.5% | 1.5% |
| Legendary roamer / roaming boss | 0.5% | 1% | 63.5% | 30% | 5% |

- Shinies and elites: 25% chance of one tier step up. Evolution: 5% chance to raise a passive one tier.
- Extra passives: 25% chance of a 2nd; then 30% of a 3rd; then 20% of a 4th; then 10% of a 5th (about 1 in 670 get five).
- Extra slots roll one tier lower (roamers and bosses exempt). No duplicate passives on one card (reroll the slot).
- Active limits: at most 3 in RPG fights (chosen in the party menu), at most 2 in the TCG (chosen in preparation).
- Approved: hidden ("???") until it first triggers, the card reaches Lv 10, or a Seer's Lens / Appraisal Scroll is used;
  cards owned before the update roll theirs once.
- Rune of Change (owner decided): rerolls a card's passives (may land lower). At most 3 uses per card (show "Runes used 1/3").
  Dropped only by Mimics; higher-tier Mimics drop it more often. Rates (owner set): Gilded Mimic 100% (guaranteed), tier 5 50%,
  tier 4 25%, tier 3 12%, tier 2 6%, tier 1 3%. Not in normal shops, but on rare occasions a merchant sells one
  (owner decided). Suggested: a travelling merchant who shows up in a town about once every 2 weeks, stays a day, and
  offers Runes of Change at a high price (about 5,000 coins) in limited stock (owner decided): 1 per visit usually,
  sometimes 2, rarely 3, shown as "2 left"; once sold out they are gone until the next visit.
  Stock is per player. Runes cannot be traded (owner decided).
- Special rune (owner decided): each Rune of Change that drops has a 1 in 1,000 chance to be a special one, the
  Rune of Destiny. Its reroll guarantees at least 3 passives, or at least 1 Legendary passive.
  Approved: the merchant never sells it; it cannot be traded; it can be used even on a card that has used all
  3 normal runes, and it does not count toward that limit.

## Rewards back into the RPG
Duel wins give coins, seal cards and duel-only card backs; duels give card XP to the same card levels; a Card Master side path could unlock a hidden trinket or title.

## Still open
- Dice: DECIDED, see "Refined battle rules" (dice for crits and status chances only).

## Build order proposal
1. Duel screen and rules engine with monster cards only, quick mode, one AI duelist in town.
2. Item and gear cards; full mode; more AI duelists on the map with rewards.
3. Support cards: drops, the Card Parlour, the first 60-card set.
4. Friends and seasons.

## Duel rules for every support card (v0.48)
All 111 support cards now work in duels. Where a card's adventure text needs something duels don't have (SPD, the water element, Ultimates), it gets duel wording instead, for example Mana Stone: "Your next 3 moves each cost 1 less energy"; Lamp of the Djinn: one wish at the start of each of your turns (30 HP if an Ally is hurt, else +2 energy if low, else a card). Fires of Ragnarok hits both sides, as its text says.
