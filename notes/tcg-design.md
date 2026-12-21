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
- Proposed, not yet confirmed: hidden ("???") until it first triggers, the card reaches Lv 10, or a Seer's Lens / Appraisal Scroll is used;
  a rare Rune of Change rerolls passives (may land lower); cards owned before the update roll theirs once.

## Rewards back into the RPG
Duel wins give coins, seal cards and duel-only card backs; duels give card XP to the same card levels; a Card Master side path could unlock a hidden trinket or title.

## Still open
- Dice: core rules or an optional "Dice Duel" mode (d6 bonus rolls, d20 crits). The CC0 component pack has dice now;
  the fantasy dice pack (encrypted in `tcg/`) needs its licence checked first.

## Build order proposal
1. Duel screen and rules engine with monster cards only, quick mode, one AI duelist in town.
2. Item and gear cards; full mode; more AI duelists on the map with rewards.
3. Support cards: drops, the Card Parlour, the first 60-card set.
4. Friends and seasons.
