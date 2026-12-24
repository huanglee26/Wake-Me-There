# Reserve character sprites: task for Gemini

Wake Me There, 24 Dec 2026. 20 spare characters (numbers 45 to 64), drawn now in the style of the game's own townsfolk, so future companions, rivals and townsfolk can take a ready sprite. Same layout, rules and prompt as `New recruit sprites`: 3 walking frames x 4 directions (down, left, right, up), 16 x 20 pixels each, enlarged 8x.

They only need the walking sheet for now. Action frames are made later, when a character is given one.

Draw these after the new recruits' style master (see `New recruit sprites`, step 1): attach `style_master.png` as image 1 and the template as image 2, then paste the prompt below with the line from the table.

## The 20

| No. | Type | Look |
|---|---|---|
| 45 | Elf ranger | tall pointed ears, light tan skin, long silver-white hair, a green leaf-pattern cloak, a quiver on the back |
| 46 | Dwarf miner | short and stocky, a big braided red beard, a mining helmet with a small lamp, brown overalls |
| 47 | Monk | deep brown skin, a shaved head, an orange wrap robe, prayer beads, wrapped fists |
| 48 | Ninja | a black hood and face mask with only the eyes showing, a red scarf, dark wraps |
| 49 | Shrine keeper | fair skin, long black hair tied low with a white ribbon, a white top and red pleated skirt |
| 50 | Armoured knight | full steel plate armour, a closed helmet with a blue plume, a blue tabard |
| 51 | Old wizard | a very long white beard, a tall pointed blue hat with stars, a starry blue robe |
| 52 | Young apprentice | brown skin, messy short brown hair, a too-big purple robe, a book tucked under one arm |
| 53 | Bard | light tan skin, curly golden hair, a feathered cap, a green jacket, a small lute on the back |
| 54 | Island sailor | brown skin, short black hair, a striped shirt, rolled trousers, a rope coil on the shoulder |
| 55 | Desert nomad | a sand-coloured head wrap and scarf over the mouth, a long tan coat, a water gourd at the belt |
| 56 | Noble lady | fair skin, an elegant updo of golden hair, a long teal gown, a small tiara |
| 57 | Farm kid | small and young, light tan skin, a straw hat, freckles, blue overalls |
| 58 | Masked thief | a purple domino mask, a short dark cape, a bandana, a cheeky grin |
| 59 | Paladin | deep brown skin, short white hair, gold-trimmed white armour with a sun emblem, a red cape |
| 60 | Witch | pale skin, long green hair, a wide black pointed hat, a dark purple dress, a little black cat charm |
| 61 | Samurai | black hair in a topknot, red lacquered shoulder armour over a dark blue kimono |
| 62 | Forest druid | brown skin, long dark hair with leaves and small flowers, a cloak of green leaves, bare feet |
| 63 | Island healer | deep brown skin, long black hair, a woven patterned shawl, a pouch of herbs and shells |
| 64 | Guard captain | light tan skin, a short dark beard, a red guard uniform with gold buttons and a peaked helmet |


## Prompt

```
You are a pixel artist adding a new character to a tiny top-down RPG.
Image 1 is a character sheet from my own game, enlarged 8x. It sets the house style: copy it exactly: the pixel size (one pixel = one 8x8 square), the chibi proportions (a big head, a small body, 18-20 pixels tall), the dark coloured 1-pixel outline, the 3-tone shading lit from the top left, the bright eye highlights and the walk cycle. Do not copy that character's face, hair or clothes.
Image 2 is an empty sprite sheet to fill, enlarged 8x: 3 columns x 4 rows of 16x20 pixel frames.
Rows from the top: facing down (toward the viewer), facing left, facing right, facing up (back view).
Columns: a walk cycle: left foot forward, standing, right foot forward.

Draw this new character in all 12 frames, the same character in every frame:
CHARACTER: (paste the line from the table here)

Give them a distinctive silhouette and make their signature item (the first thing in their look) clearly visible even at 16x20 pixels.
Keep: feet on the blue line; the black grid lines where they are; a plain white background; no weapon in the hands (worn items such as a quiver, lantern, pack or holster are fine); 12 to 16 colours; no text, shadows or effects; no blur or anti-aliasing.
Output one PNG the same size as image 2.
```

Send them back as `char_NN_type.png` (for example `char_45_elf_ranger.png`).

