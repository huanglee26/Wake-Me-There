# Dungeon character animations: task for Gemini

Wake Me There, 24 Dec 2026. In dungeon battles every hero and companion is one of 32 small top-down characters (16 × 20 pixels). Today they only have a 3-frame walk. This pack asks Gemini to draw real action frames for each of them: a basic attack for every weapon kind, dodging, using a skill, the ultimate, getting hit, being knocked out and a victory pose. Weapons are drawn separately, once each, so every character can hold any of the game's 62 weapons.

## What is in this folder

- `1_reference/char_NN.png`: each character's original sprite, enlarged 8×. Rows: facing down, left, right, up; columns: the 3 walking frames. This is what Gemini traces.
- `1_reference/all_32_characters.png`: all 32 at a glance, numbered, with the companions who use them.
- `2_templates/char_NN_sheet1.png`, `sheet2`, `sheet3`: the empty frame grids to fill, one set per character. The character's standing pose is already in the first box of each row.
- `3_weapons/weapons_sheetNN_template.png` and `weapons_sheetNN_icons.png`: 11 weapon grids (6 weapons each) and the game's icon of each weapon, so the weapon looks the same as in the bag.
- `weapons.csv`: every weapon, which sheet and row it is on, its kind, motion, element and rarity.

## How the grids work (all sheets)

- Each box is one frame of 32 × 32 pixels, shown 6× larger (192 × 192 on screen). 6 boxes across, one action per row.
- The character always faces **right**. The game mirrors the frames when they face left.
- The **blue line** at the bottom of each box is the floor: feet stand on it in every frame (except a jump in the Ultimate).
- **Red dots** mark where the front hand must be in that frame (it holds the weapon). The hand covers the dot. The dots are the same for all 32 characters, so the weapons fit everyone.
- **Grey boxes** are not used. Leave them grey.
- Keep the black grid lines exactly where they are. We cut the frames along them.

## Rules for every image

1. Pixel art in the exact style of the reference: the same pixel size (one reference pixel = one 6×6 square in the template), the same colours, the same dark outline. No blur, no soft shading, no anti-aliasing, no new colours except for weapon metal and glow.
2. Same character in every frame: same face, hair, clothes and colours, same height (20 pixels standing). Only the pose changes.
3. Plain white background inside the boxes. No shadows on the ground, no text, no motion lines, no sparks (the game draws effects itself).
4. Character sheets: hands empty but gripping (a closed fist), **no weapon**. Weapon sheets: **only the weapon**, no character (the grey ghost is just a guide; leave it out of the finished image).
5. Return a PNG of the same size and grid as the template.

## Character sheets (3 per character)

**Sheet 1** (`char_NN_sheet1.png`), rows from the top:

1. **Idle**, 2 frames: 1 standing, breathing in (as given) · 2 breathing out: shoulders 1 pixel lower.
2. **Slash (sword, whip)**, 5 frames: 1 ready, fist low in front · 2 wind-up: fist raised behind the head, body leaning back · 3 strike: body lunges forward, arm sweeps forward at chest height · 4 follow-through: arm low in front, leaning forward · 5 recover to ready.
3. **Stab (dagger)**, 4 frames: 1 ready · 2 pull back: fist at the hip, body coiled · 3 quick jab: arm straight out at chest height, front foot forward · 4 recover.
4. **Thrust (spear)**, 4 frames: 1 ready, both fists at the waist · 2 draw back: body twisted, fists behind · 3 thrust: both arms straight out, long step forward · 4 recover.
5. **Smash (axe, hammer)**, 5 frames: 1 ready · 2 raise: both fists above the shoulder · 3 peak: fists high above the head, on tiptoe · 4 slam: fists down in front at knee height, knees bent · 5 recover.

**Sheet 2** (`char_NN_sheet2.png`), rows from the top:

1. **Punch (fist)**, 4 frames: 1 guard: fists up · 2 cock: front fist pulled back · 3 jab: front arm straight out, body turned in · 4 recover to guard.
2. **Bow**, 4 frames: 1 raise the bow hand forward · 2 draw: back hand pulled to the cheek · 3 release: back hand opens, small recoil · 4 recover.
3. **Gun**, 4 frames: 1 aim: arm out straight at chest height · 2 steady · 3 recoil: arm kicks up 2 pixels, body leans back · 4 recover.
4. **Cast (staff, and any spell, heal or buff)**, 5 frames: 1 ready · 2 gather: hands drawn to the chest · 3 raise: hand lifted above the head · 4 release: arm thrust forward, open palm · 5 recover.
5. **Skill charge (before any skill)**, 3 frames: 1 crouch slightly, fists in · 2 power pose: chest out, fists clenched at the sides · 3 burst: arms flung out, standing tall (the next action follows).

**Sheet 3** (`char_NN_sheet3.png`), rows from the top:

1. **Ultimate**, 6 frames: 1 power stance, feet apart · 2 deep crouch · 3 leap: off the floor, up to 12 pixels high · 4 peak: arms raised, a heroic pose in the air · 5 land: knees bent, one hand on the floor · 6 rise to ready.
2. **Dodge**, 4 frames: 1 lean away · 2 dash back: body low and tilted back, one foot off the floor · 3 skid: low crouch, leaning forward to stop · 4 recover.
3. **Hurt**, 3 frames: 1 flinch: body knocked back 2 pixels, eyes shut · 2 recoil: hunched, arms in · 3 recover.
4. **Knocked out**, 3 frames: 1 stagger, knees buckling · 2 falling, tipped back · 3 lying on the floor, eyes shut.
5. **Victory**, 3 frames: 1 fist raised · 2 jump of joy, 3 pixels up · 3 proud pose, a wink or a grin.

## Weapon sheets (11)

Each row is one weapon in the frames of its motion (the same frames and red dots as the character sheets). Draw the weapon so its grip sits on the red dot and it points the way that motion swings, thrusts, aims or raises it. Match the weapon's icon in `weapons_sheetNN_icons.png` (shape and colours; elemental weapons may have a soft glow in their colour). Size: a sword about 10–12 pixels long, a spear 18–20, a dagger 5–6, a bow 12 tall, a staff 16–18, gauntlets just cover the fist.

Motions: sword and whip → Slash (5 frames; the whip curls back on 2 and cracks straight out on 3) · dagger → Stab (4) · spear → Thrust (4) · axe and hammer → Smash (5) · fist → Punch (4, the gauntlet on the fist) · bow → Bow (4; arrow nocked on 2, gone on 3) · gun → Gun (4; a small muzzle flash only on 3) · staff → Cast (5; the head glows on 4).

| Sheet | Row | Weapon | Kind | Motion | Element | Rarity |
|---|---|---|---|---|---|---|
| 1 | 1 | Bronze Sword | sword | Slash | - | Normal |
| 1 | 2 | Iron Sword | sword | Slash | - | Normal |
| 1 | 3 | Knight's Blade | sword | Slash | - | Uncommon |
| 1 | 4 | Silver Rapier | sword | Slash | - | Uncommon |
| 1 | 5 | Flame Brand | sword | Slash | fire | Rare |
| 1 | 6 | Mythril Sword | sword | Slash | - | Unique |
| 2 | 1 | Masamune | sword | Slash | wind | Legendary |
| 2 | 2 | Excalibur | sword | Slash | light | Mythical |
| 2 | 3 | Kusanagi | sword | Slash | wind | God |
| 2 | 4 | Hand Axe | axe | Smash | - | Normal |
| 2 | 5 | Battle Axe | axe | Smash | - | Uncommon |
| 2 | 6 | War Axe | axe | Smash | - | Uncommon |
| 3 | 1 | Thunder Axe | axe | Smash | thunder | Rare |
| 3 | 2 | Titan Axe | axe | Smash | - | Unique |
| 3 | 3 | Ragnarok | axe | Smash | fire | Mythical |
| 3 | 4 | Mjolnir | axe | Smash | thunder | God |
| 3 | 5 | Smith's Hammer | hammer | Smash | - | Normal |
| 3 | 6 | Light Hammer | hammer | Smash | - | Normal |
| 4 | 1 | Forge Hammer | hammer | Smash | - | Uncommon |
| 4 | 2 | Rune Hammer | hammer | Smash | fire | Rare |
| 4 | 3 | Starforged Hammer | hammer | Smash | light | Legendary |
| 4 | 4 | Wooden Spear | spear | Thrust | - | Normal |
| 4 | 5 | Iron Spear | spear | Thrust | - | Normal |
| 4 | 6 | Sea Trident | spear | Thrust | ice | Uncommon |
| 5 | 1 | Frost Lance | spear | Thrust | ice | Rare |
| 5 | 2 | Gungnir | spear | Thrust | thunder | Legendary |
| 5 | 3 | Tide Trident | spear | Thrust | ice | God |
| 5 | 4 | Rusty Dagger | dagger | Stab | - | Normal |
| 5 | 5 | Steel Dagger | dagger | Stab | - | Normal |
| 5 | 6 | Assassin's Edge | dagger | Stab | dark | Uncommon |
| 6 | 1 | Viper Fang | dagger | Stab | dark | Uncommon |
| 6 | 2 | Blood Fang | dagger | Stab | dark | Uncommon |
| 6 | 3 | Shadow Kunai | dagger | Stab | dark | Unique |
| 6 | 4 | Sun Tumi | dagger | Stab | light | God |
| 6 | 5 | Leather Whip | whip | Slash | - | Normal |
| 6 | 6 | Thorn Whip | whip | Slash | - | Normal |
| 7 | 1 | Chain Whip | whip | Slash | - | Uncommon |
| 7 | 2 | Flame Lash | whip | Slash | fire | Rare |
| 7 | 3 | Dragon Lash | whip | Slash | fire | Legendary |
| 7 | 4 | Brass Knuckles | fist | Punch | - | Normal |
| 7 | 5 | Golden Gauntlets | fist | Punch | light | Uncommon |
| 7 | 6 | Aurora Gauntlets | fist | Punch | ice | God |
| 8 | 1 | Short Bow | bow | Bow | - | Normal |
| 8 | 2 | Hunter's Bow | bow | Bow | - | Normal |
| 8 | 3 | Long Bow | bow | Bow | - | Uncommon |
| 8 | 4 | Crossbow | bow | Bow | - | Uncommon |
| 8 | 5 | Wind Bow | bow | Bow | wind | Rare |
| 8 | 6 | Moonbow | bow | Bow | light | Legendary |
| 9 | 1 | Thunderbird Bow | bow | Bow | thunder | God |
| 9 | 2 | Flintlock | gun | Gun | - | Normal |
| 9 | 3 | Musket | gun | Gun | - | Normal |
| 9 | 4 | Hunting Rifle | gun | Gun | - | Uncommon |
| 9 | 5 | Thunder Blaster | gun | Gun | thunder | Rare |
| 9 | 6 | Rail Gun | gun | Gun | thunder | Legendary |
| 10 | 1 | Oak Staff | staff | Cast | - | Normal |
| 10 | 2 | Crystal Staff | staff | Cast | - | Uncommon |
| 10 | 3 | Holy Rod | staff | Cast | light | Uncommon |
| 10 | 4 | Flame Rod | staff | Cast | fire | Uncommon |
| 10 | 5 | Sage Staff | staff | Cast | - | Rare |
| 10 | 6 | Archmage Staff | staff | Cast | - | Legendary |
| 11 | 1 | Yggdrasil Staff | staff | Cast | wind | Mythical |
| 11 | 2 | Staff of the Sun | staff | Cast | fire | God |

No icon in the game yet: **Thunder Blaster** (a chunky brass pistol with a crackling yellow coil) and **Rail Gun** (a long sleek rifle with glowing blue rails).

## Order to work in

1. Weapons sheets 1–11 (everyone uses them).
2. Companions first, all three sheets each: 03 (Mira), 04 (Tomas), 05 (Rosalind), 06 (Cedric), 09 (Brom), 11 (Sela), 12 (Aveline), 13 (Kaya), 14 (Ilse), 16 (Lira), 17 (Hob), 18 (Oswin), 20 (Garran), 27 (Pip), 31 (Morwen).
3. Class starting looks: 01, 02, 07, 08, 10, 15, 19, 23, 26.
4. The rest (hero looks only): 21, 22, 24, 25, 28, 29, 30, 32.

Send finished images back with these names: `char_NN_sheet1.png`, `char_NN_sheet2.png`, `char_NN_sheet3.png`, `weapons_sheetNN.png`. They go into the private art pack (like the original sprites), not the public code.

## Prompts to paste into Gemini

**Character sheet** (attach `1_reference/char_NN.png` and `2_templates/char_NN_sheetX.png`; paste the rows of that sheet from above where it says ROWS):

```
You are a pixel artist animating a tiny top-down RPG character for a mobile game.
Image 1 is the character's original sprite sheet, enlarged 8x (rows: facing down, left, right, up; columns: 3 walking frames).
Image 2 is an empty animation grid to fill, enlarged 6x: 6 frames across, one action per row. Each box is a 32x32 pixel frame. The character's standing pose facing RIGHT is already in the first box of each row.

Fill every white box with the same character in the pose described below, facing right. Keep:
- exactly the same pixel art style as image 1: the same pixel size (one pixel = one 6x6 square), the same colours, the dark 1-pixel outline, no blur or anti-aliasing, no new colours;
- the same face, hair, clothes and height in every frame; only the pose changes;
- feet on the blue floor line in every frame (except where a jump is described);
- the front hand on the red dot where there is one (the hand covers the dot); the hands are empty closed fists, NO weapon;
- a plain white background, no shadows, effects, motion lines or text;
- the black grid lines exactly where they are, and grey boxes grey.
Output one PNG the same size as image 2.

ROWS:
(paste the rows of this sheet here)
```

**Weapon sheet** (attach `3_weapons/weapons_sheetNN_icons.png` and `3_weapons/weapons_sheetNN_template.png`; paste that sheet's rows from the table):

```
You are a pixel artist drawing weapon overlays for a tiny top-down RPG character's attack animation.
Image 1 shows the game's icon of each weapon, labelled Row 1 to Row 6.
Image 2 is an animation grid, enlarged 6x: each row is one weapon, each box one 32x32 pixel frame of its attack. A faint grey figure shows where a character stands (facing right); a red dot marks the hand that holds the weapon in that frame.

In every white box draw ONLY the weapon of that row, held at the red dot and posed for that frame of the motion. Do not draw the grey figure. Keep:
- pixel art matching the icons: the same colours and shape, a dark 1-pixel outline, no blur or anti-aliasing, one pixel = one 6x6 square;
- sizes: sword 10-12 pixels long, spear 18-20, dagger 5-6, bow 12 tall, staff 16-18, gauntlets just covering the fist;
- a plain white background, no effects or text except where described; the black grid lines in place; grey boxes grey.
Output one PNG the same size as image 2.

Motions: Slash 5 frames (1 ready low in front, 2 raised behind the head, 3 swept forward at chest height, 4 low in front, 5 ready). Stab 4 (1 ready, 2 at the hip, 3 straight out at chest height, 4 ready). Thrust 4 (1 ready across the body, 2 drawn back, 3 thrust straight out, 4 ready). Smash 5 (1 ready, 2 over the shoulder, 3 high above the head, 4 down in front at knee height, 5 ready). Punch 4 (the gauntlet on the fist in every frame). Bow 4 (1 raised, 2 drawn with an arrow, 3 released, no arrow, 4 lowered). Gun 4 (1 aimed, 2 steady, 3 recoil with a small muzzle flash, 4 lowered). Cast 5 (staff 1 ready, 2 at the chest, 3 raised high, 4 pointed forward with a glowing head, 5 ready). A whip curls back on frame 2 and cracks straight out on frame 3.

ROWS:
(paste the 6 rows of this sheet here: name, kind, motion, element)
```

## The characters

| No. | Used by |
|---|---|
| 01 | starting look for Warrior |
| 02 | starting look for Cleric |
| 03 | Mira the Rogue; starting look for Mage |
| 04 | Brother Tomas; starting look for Guardian |
| 05 | Lady Rosalind; starting look for Archer |
| 06 | Lord Cedric; starting look for Cartographer |
| 07 | starting look for Merchant |
| 08 | starting look for Wayfarer |
| 09 | Brom the Knight; starting look for Business |
| 10 | starting look for Stargazer |
| 11 | Sela the Sage; starting look for Geomancer |
| 12 | Princess Aveline; starting look for Tamer |
| 13 | Kaya the Lancer; starting look for Chronomancer |
| 14 | Granny Ilse; starting look for Apothecary |
| 15 | starting look for Hermit |
| 16 | Lira the Archer; starting look for Pilgrim |
| 17 | Hob the Tinker; starting look for Bard |
| 18 | Elder Oswin; starting look for Smith |
| 19 | starting look for Thief |
| 20 | Garran the Guard |
| 21 | hero look (players can pick it) |
| 22 | hero look (players can pick it) |
| 23 | starting look for Vampire |
| 24 | hero look (players can pick it) |
| 25 | hero look (players can pick it) |
| 26 | starting look for Gunner |
| 27 | Pip the Farmhand |
| 28 | hero look (players can pick it) |
| 29 | hero look (players can pick it) |
| 30 | hero look (players can pick it) |
| 31 | Queen Morwen |
| 32 | hero look (players can pick it) |
