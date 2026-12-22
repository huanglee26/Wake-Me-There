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
- Dice art: the CC0 Ultimate Game Component Pack d20 now; the Fantasy Dice pack only after its licence is checked.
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
shiny support cards; card dust crafting from duplicates. First set: about 60 cards (25 C, 15 U, 10 R, 7 E, 3 L).

## Support cards: first set (60 cards; lore edition, owner's request 22 Dec 2026)
Every support card is drawn from a story, myth or folk tale from somewhere in the world (all public-domain traditions).
Effects are unchanged from the first draft; names, origins and wording are new. Card text follows the wording rules.
Saved for later sets: Kusanagi (attack twice), Cintamani Stone (return a used spell to hand), Fellowship of the Argonauts
(three different roles: +20% to everything).

### Common (bronze), 25
| Card | Origin | Type | Effect |
|---|---|---|---|
| Hoplite's Xiphos | Greece | Weapon | Equip: ATK +10. |
| Druid's Oak Staff | Celtic lands | Weapon | Equip: MAG +10. |
| Robin's Longbow | England | Weapon | Equip: the first attack each turn deals +10. |
| Viking Round Shield | Scandinavia | Weapon | Equip: DEF +10. |
| Hound of Annwn | Wales | Summon | Deals light damage to one foe. |
| Brownie | Scotland | Summon | Restores 15 HP to an Ally. |
| Bakeneko | Japan | Summon | Deals light damage to one foe. Inflicts Flinch 17+. |
| Will-o'-the-Wisp Lure | England | Trap | The next attacker loses its turn. |
| Thorns of Briar Rose | Germany | Trap | The next foe placed takes 15 damage. |
| Anansi's Web | West Africa (Akan) | Trap | The next attack on your side deals 30% less. |
| Rain of Tlaloc | Aztec Mexico | Spell | Inflicts Soaked on a foe. |
| Spark of Perun | Slavic lands | Spell | Deals light thunder damage. Inflicts Shock 14+. |
| Agni's Ember | India | Spell | Deals light fire damage. Inflicts Burn 14+. |
| Breath of Yuki-onna | Japan | Spell | Deals light ice damage. Inflicts Slow. |
| Coyote's Taunt | Native North America | Spell | One foe must target the Ally you choose. |
| Albularyo's Salve | Philippines | Item | Restores 30 HP. |
| Soma Draught | India | Item | Grants +2 energy this turn. |
| Unicorn Horn Powder | Medieval Europe | Item | Dispels all Ailments from one Ally. |
| Mugwort Bundle | Korea | Item | Restores 10 HP to all Allies. |
| Rapunzel's Braid | Germany | Item | Swap an Ally out at no cost. |
| Amaterasu Leaves the Cave | Japan | Field | Dispels the current field. |
| Winds of Aeolus | Greece | Field | Wind +10%. All SPD +5. |
| Four-Leaf Clover | Ireland | Trinket | Crit number -1 for your side. |
| Sack of Daikoku | Japan | Trinket | Draw 1 extra card on your first turn. |
| Romulus and Remus | Rome | Combo | Two beasts on your side: both ATK +10 this turn. |

### Uncommon (silver), 15
| Card | Origin | Type | Effect |
|---|---|---|---|
| Skadi's Spear | Scandinavia | Weapon | Equip: attacks inflict Soaked. |
| Salamander Blade | European alchemy | Weapon | Equip: attacks inflict Burn 14+. |
| Staff of Shango | Yoruba (West Africa) | Weapon | Equip: MAG +15. Thunder moves cost 1 less. |
| Wild Hunt Rider | Northern Europe | Summon | Deals light damage to all foes. |
| Tikbalang Runner | Philippines | Summon | Your side SPD +10 this round. |
| Perseus's Mirror Shield | Greece | Trap | Returns half of the next magic attack. |
| Sandman's Dust | Northern Europe | Trap | The next attacker is inflicted with Sleep for 1 turn. |
| Firebird Feather | Russia | Spell | Deals fire damage to one foe. Inflicts Burn 11+. |
| Achilles' Heel | Greece | Spell | Reveals a foe's weaknesses and Traits. |
| Sandals of Hermes | Greece | Spell | Grants an extra turn. (costs 1 more energy; never overcharged) |
| Foxfire Veil | Japan | Item | Swap an Ally out at no cost; the next attack on it misses. |
| Mandrake Draught | Medieval Europe | Item | Restores 60 HP. |
| Monsoon of Indra | India | Field | Thunder +20%, fire -20%. All monsters start Soaked. |
| Pele's Tear | Hawaii | Trinket | Your fire moves +10%. |
| Yin and Yang | China | Combo | Your next element reaction deals +50%. |

### Rare (gold), 10
| Card | Origin | Type | Effect |
|---|---|---|---|
| Gae Bolg | Ireland | Weapon | Equip: attacks Shred 1 shield even without a weakness. |
| Knight of the Round Table | Britain | Summon | Guards your whole side for one round. |
| Kapre's Smoke | Philippines | Summon | Inflicts Blind on all foes for one round. |
| Gleipnir's Thread | Scandinavia | Trap | When a foe is placed, inflicts Slow for 2 turns. |
| Curse of the Evil Eye | Mediterranean | Spell | Implants a new weakness on a foe. |
| Moly Herb | Greece (Odyssey) | Spell | Dispels a foe's gear, buffs or the field. |
| Feather of the Simurgh | Persia | Item | Revives a fallen Ally with 25% HP. |
| Night of the Aswang | Philippines | Field | Dark and ghost monsters stronger; light weaker. |
| Eye of the Oracle | Greece (Delphi) | Trinket | Reveals the top card of your deck. |
| Hero Twins of Xibalba | Maya | Combo | Two Allies of one element: both attack together. |

### Epic (purple holo), 7
| Card | Origin | Type | Effect |
|---|---|---|---|
| Fang of the Strigoi | Romania | Weapon | Equip: Absorbs 25% of damage dealt as HP. |
| Cry of the Bennu | Egypt | Summon | Revives a fallen Ally with 50% HP, then departs. |
| Seal of Solomon | Middle East | Trap | Cancels the opponent's next support card. |
| Wrath of Susanoo | Japan | Spell | Deals wind and thunder damage to all foes. |
| Forge of Hephaestus | Greece | Field | Fire stronger; non-fire monsters take light burn damage each turn. |
| Spindle of the Norns | Scandinavia | Trinket | Grants +1 energy every third turn. |
| Wu Xing Convergence | China | Combo | Fire, ice and thunder Allies in play: deals massive damage to all foes. |

### Legendary (rainbow holo), 3
| Card | Origin | Type | Effect |
|---|---|---|---|
| Diwata's Blessing | Philippines | Summon | Restores all HP and Dispels all Ailments on your side. |
| Fires of Ragnarok | Scandinavia | Spell | Deals heavy fire damage to all. Inflicts Burn. The field becomes Forge of Hephaestus. |
| Fury of Bakunawa | Philippines | Trap | When an Ally falls, deals heavy damage to every foe. |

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
