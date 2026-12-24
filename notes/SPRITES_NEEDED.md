# Sprites needed (for Gemini)

Made 24 Dec 2026 from the game itself: every shop item, material, weapon and armor was checked. All 340 monsters already have their own pixel art, map sprite, HD portrait and bust; all 111 support cards have art; recruits have sprites. Only items and gear below are missing their own look.
**Total: 63 sprites.** Start with group A: those show a generic potion today.


## Spec (match the existing items2/ icons)
- 64 × 64 PNG, transparent background, pixel art (crisp square pixels, no blur, no anti-aliasing), a dark 1-px outline, soft top-left light.
- The object fills about 80% of the square, centred. No text, no frame, no shadow under it.
- Style reference: `source/app/src/main/assets/items2/t_fireball.png` and the other files in `items2/`.
- Cozy fantasy RPG palette; rarity can show in colour (Common plain, Rare blue/green, Unique purple, Legendary gold).

## How to add one (code side)
1. Save it as `source/app/src/main/assets/items2/<id>.png` (the id is the first column).
2. In `art.js`, add `<id>: 1` to `ITEM2`.
3. If the id is listed in `ITEM2_TINT` or `RAVEN_ALIAS` (it borrows a look today), remove that entry.
4. Check the bag, the item card and the shop at 360×740 and 892×412 before a test build.

## A. No picture at all (shown as a stand-in potion) · 6

| id | name | kind | rarity | borrows today | prompt |
|---|---|---|---|---|---|
| `i_appraise` | Appraisal Scroll | item | Rare | — | a rolled parchment scroll with a wax seal and a small eye symbol |
| `i_chestfind` | Chest Finder | item | Normal | — | a brass compass whose needle is a tiny gold key, glowing faintly |
| `i_dlens` | Dungeon Lens | item | Common | — | a brass magnifying lens with a glowing amber glass, a tiny dungeon door reflected in it |
| `i_rune` | Rune of Change | item | Unique | — | a flat grey rune stone carved with a swirling blue glyph |
| `i_runed` | Rune of Destiny | item | Legendary | — | a glowing gold rune stone with a star glyph, radiant edges |
| `i_tbox` | Trinket Box | item | Rare | — | a small purple jewellery box with gold trim and a gold clasp, a soft sparkle |

## B. Items, materials and armor that borrow another icon · 23

| id | name | kind | rarity | borrows today | prompt |
|---|---|---|---|---|---|
| `a_genji` | Genji Armor | armor | Legendary | a_plate | ornate red-lacquered samurai armour with gold trim |
| `a_scale` | Scale Mail | armor | Common | a_chain | green-grey scale mail shirt |
| `a_shadow` | Shadow Garb | armor | Common | a_leather | a dark hooded garb with a black sash |
| `i_abox` | Armor Box | item | Rare | chest | a sturdy steel-banded crate stamped with a shield emblem |
| `i_appseal` | Appraisal Seal | item | Legendary | i_seal | a seal card with a violet border and an eye emblem |
| `i_barrier` | Barrier Scroll | item | Common | i_ironskin | a scroll tied with a blue ribbon, a shield rune on it |
| `i_bell` | Twilight Bell | item | Common | i_tauntbell | a small violet bell with a crescent moon charm |
| `i_dkey` | Dungeon Key | item | Common | chest | an ornate old iron key with a dungeon-door shaped bow, faint blue glow |
| `i_focus` | Focus Charm | item | Common | i_tonic | a charm on a cord: a clear crystal with a calm blue eye |
| `i_galegem` | Gale Gem | item · wind | Common | i_thunderstone | a pale green gem with swirling wind inside |
| `i_herodrink` | Hero Drink | item | Rare | i_tonic | a heroic red-and-gold bottle with a star cork |
| `i_qstone` | Quest Change Stone | item | Rare | gem | a smooth blue stone carved with a question mark |
| `i_seal2` | Great Seal Card | item | Common | i_seal | a seal card with a blue border (Great tier) |
| `i_seal3` | Ultra Seal Card | item | Rare | i_seal | a seal card with a purple border and a star (Ultra tier) |
| `i_seal4` | Master Seal Card | item | Legendary | i_seal | a seal card with a gold border and a crown (Master tier) |
| `i_shadoworb` | Shadow Orb | item · dark | Common | i_bomb | a dark purple orb wreathed in black smoke |
| `i_smithseal` | Smith's Seal | item | Unique | i_seal | a seal card with a copper border and an anvil-and-hammer emblem |
| `i_turbo` | Turbo Ether | item · heal | Rare | i_hiether | a tall blue potion bottle with lightning bolts |
| `i_twilure` | Twilight Lure | item | Normal | i_lure | a lure: violet berries and a crescent moon charm on a string |
| `i_wbox` | Weapon Box | item | Rare | chest | a wooden crate with iron corners, stamped with a crossed-swords emblem |
| `i_xpotion` | X-Potion | item · heal | Rare | i_megapotion | a large gold-capped red potion marked with an X |
| `m_feather2` | Phoenix Feather | mat | Unique | m_plume | a fiery phoenix feather, orange to gold with embers |
| `m_silk` | Spider Silk | mat | Normal | m_gel | a white bundle of spider silk on a twig |

## C. Weapons that borrow another icon · 27

| id | name | kind | rarity | borrows today | prompt |
|---|---|---|---|---|---|
| `w_blaster` | Thunder Blaster | weapon · gun | Rare | gun_b | a chunky brass blaster gun crackling with blue lightning |
| `w_chainwhip` | Chain Whip | weapon · whip | Common | whip_b | a whip made of steel chain links with a leather grip |
| `w_crossbow` | Crossbow | weapon · bow | Common | w_lbow | a wooden crossbow with a loaded bolt |
| `w_dragonlash` | Dragon Lash | weapon · whip | Legendary | whip_r | a red whip of dragon scales ending in a fang tip |
| `w_fang` | Blood Fang | weapon · dagger | Common | w_adagger | a curved dagger with a blood-red serrated blade |
| `w_fhammer` | Forge Hammer | weapon · hammer | Common | hammer_g | a heavy blacksmith forge hammer, glowing hot head |
| `w_firewhip` | Flame Lash | weapon · whip | Rare | whip_r | a whip of braided leather wrapped in flame |
| `w_flamerod` | Flame Rod | weapon · staff | Common | w_cstaff | a short wooden rod topped with a burning red gem |
| `w_flintlock` | Flintlock | weapon · gun | Normal | gun | an old flintlock pistol with a wooden grip |
| `w_goldfist` | Golden Gauntlets | weapon · fist | Common | fist_g | a pair of golden gauntlets |
| `w_hammer` | Smith's Hammer | weapon · hammer | Normal | hammer | a plain smith's hammer with a wooden handle |
| `w_hunterbow` | Hunter's Bow | weapon · bow | Normal | w_sbow | a simple hunter's longbow with green fletched arrow |
| `w_knuckle` | Brass Knuckles | weapon · fist | Normal | fist | brass knuckles |
| `w_lhammer` | Light Hammer | weapon · hammer | Normal | hammer | a light one-handed war hammer |
| `w_lwhip` | Leather Whip | weapon · whip | Normal | whip | a plain coiled leather whip |
| `w_masamune` | Masamune | weapon · sword | Legendary | w_mythril | a long elegant katana with a silver-white blade |
| `w_musket` | Musket | weapon · gun | Normal | gun | a long musket with a brass barrel band |
| `w_ragnarok` | Ragnarok | weapon · axe | Mythical | w_titanaxe | a huge dark battle axe with glowing red runes |
| `w_railgun` | Rail Gun | weapon · gun | Legendary | gun_b | a sleek blue-steel rail gun with glowing coils |
| `w_rapier` | Silver Rapier | weapon · sword | Common | w_isword | a slim silver rapier with a swept hilt |
| `w_rifle` | Hunting Rifle | weapon · gun | Common | gun_g | a hunting rifle with a wooden stock and scope |
| `w_runehammer` | Rune Hammer | weapon · hammer | Rare | hammer_g | a war hammer carved with glowing blue runes |
| `w_starhammer` | Starforged Hammer | weapon · hammer | Legendary | hammer_b | a war hammer with a head of starry night metal and sparkles |
| `w_thornwhip` | Thorn Whip | weapon · whip | Normal | whip | a green vine whip covered in thorns |
| `w_trident` | Sea Trident | weapon · spear | Common | w_fspear | a sea trident of coral and steel |
| `w_viper` | Viper Fang | weapon · dagger | Common | w_adagger | a green dagger shaped like a viper's fang |
| `w_waraxe` | War Axe | weapon · axe | Common | w_baxe | a sturdy double-bladed war axe |

## D. God weapons (secret: never name them to players or in release notes) · 7

| id | name | kind | rarity | borrows today | prompt |
|---|---|---|---|---|---|
| `g_aurora` | Aurora Gauntlets | weapon · fist | God | fist_b | radiant gauntlets shimmering with aurora colours |
| `g_kusanagi` | Kusanagi | weapon · sword | God | w_excal | a legendary straight sword with a wind-swirl blade |
| `g_mjolnir` | Mjolnir | weapon · axe | God | hammer_b | a short-handled stone-and-silver war hammer crackling with lightning |
| `g_rastaff` | Staff of the Sun | weapon · staff | God | w_yggdrasil | a golden staff crowned with a blazing sun disc |
| `g_thunderbird` | Thunderbird Bow | weapon · bow | God | w_moonbow | a bow shaped like spread thunderbird wings, sparks on the string |
| `g_trident` | Tide Trident | weapon · spear | God | w_gungnir | a deep-sea trident glowing ocean blue |
| `g_tumi` | Sun Tumi | weapon · dagger | God | w_kunai | a golden ceremonial knife with a fan-shaped blade (Andean tumi) |

## Done (24 Dec)
All 63 icons above arrived from Gemini (64x64) and are in items2/ and ITEM2 in art.js. Their old tinted stand-ins were removed from ITEM2_TINT and RAVEN_ALIAS.
