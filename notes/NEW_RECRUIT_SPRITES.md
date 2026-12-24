# New recruit sprites: task for Gemini

Wake Me There, 24 Dec 2026. 12 companions have no sprite of their own yet: in dungeons they borrow their class's starting look, so some look exactly like other heroes. This asks Gemini to draw each one a new walking sprite in the style of the game's own townsfolk. They become characters 33 to 44.

## Files

- `templates/char_NN_id_template.png`: the empty sheet to fill (3 frames across, 4 rows down), enlarged 8×.
- `style_refs/char_NN_id_style.png`: two of the game's own townsfolk (drawn for Wake Me There, no outside art), to copy the style, size and proportions from (not their faces or clothes).

## The sheet (same layout as every existing character)

- Each box is one 16 × 20 pixel frame, enlarged 8× (one pixel = an 8 × 8 square).
- Rows from the top: facing **down** (toward you), facing **left**, facing **right**, facing **up** (back view).
- Columns: a walk cycle: left foot forward, standing, right foot forward. The middle frame of each row is the standing pose.
- Feet on the blue line. The head is big, the body small (chibi), the same height as the references (about 18–20 pixels).
- Same rules as before: pixel art only, a dark 1-pixel outline, the references' shading style, no blur or anti-aliasing, white background, no text; keep the grid lines.

## The 12 companions

| No. | Who | Class · weapon | Personality | Colours (from the game) | Look |
|---|---|---|---|---|---|
| 33 | Hana the Huntress | Archer · bow | shy | light tan skin, golden blond hair worn spiky, green clothes | a quiet forest huntress: hooded ranger tunic, a quiver of arrows on the back, soft boots |
| 34 | Count Vladislav | Vampire · dagger | cocky | very fair skin, black hair worn long, red clothes | a proud vampire noble: pale, a high-collared cape, a fancy waistcoat, a confident smirk |
| 35 | Ruka the Beastkeeper | Tamer · whip | mischievous | brown skin, auburn hair worn in a bun, orange clothes | a playful beast tamer: a fur-trimmed vest, a coiled whip at the belt, a little animal-ear headband |
| 36 | Goldie the Peddler | Merchant · axe | mischievous | light tan skin, silver-white hair worn under a hood, brown clothes | a sly travelling peddler: a hooded travelling coat, a big pack of wares on the back, a gold coin pendant |
| 37 | Fenna the Herbalist | Apothecary · staff | gentle | very fair skin, red hair worn long, cream clothes | a kind village herbalist: an apron dress, a satchel of herbs, a flower tucked in the hair |
| 38 | Jax Ironsight | Gunner · gun | grumpy | brown skin, black hair worn short, charcoal black clothes | a gruff sharpshooter: a long dark coat, a scope lens over one eye, a belt of cartridges |
| 39 | Mr. Sterling | Businessman · fist | cocky | light tan skin, dark brown hair worn short, red clothes | a smug businessman brawler: a sharp waistcoat and tie, slicked-back hair, gold cufflinks |
| 40 | Bjorn Anvilhand | Blacksmith · hammer | grumpy | light tan skin, auburn hair worn short, brown clothes | a burly blacksmith: a big beard, a leather apron, rolled sleeves, broad shoulders |
| 41 | Tala of the Waves | Mage · staff | wise | deep brown skin, black hair worn long, purple clothes | a calm sea mage: a flowing robe with wave patterns, shell ornaments in the hair (Tala means star) |
| 42 | Dayang the Moonblade | Warrior · sword | brave | brown skin, black hair worn long, magenta clothes | a noble warrior of the islands: light armour with a crescent-moon emblem, a sash, a determined look (Dayang means noble lady) |
| 43 | Lumi the Lantern-bearer | Cleric · staff | shy | very fair skin, purple hair worn long, cream clothes | a timid young cleric: a soft hooded robe, a small glowing lantern at the belt |
| 44 | Kit the Sky Pirate | Gunner · gun | hothead | light tan skin, golden blond hair worn in a bun, teal clothes | a fiery sky pirate: a short pirate coat, aviator goggles on the head, a bandana, a big grin |

Weapons are not drawn on the sprite (they come from the weapon sheets), but a quiver, lantern, pack or holster worn on the body is fine.

## Prompt to paste into Gemini

Attach `style_refs/char_NN_id_style.png` (image 1) and `templates/char_NN_id_template.png` (image 2), then paste this with the line for that companion from the table:

```
You are a pixel artist making a new character for a tiny top-down RPG.
Image 1 shows two townsfolk from my own game, enlarged 8x. Copy their art style exactly: the pixel size (one pixel = one 8x8 square), the chibi proportions (big head, small body, about 18-20 pixels tall), the dark 1-pixel outline, the simple shading and the limited colours. Do not copy their faces or clothes.
Image 2 is an empty sprite sheet to fill, enlarged 8x: 3 columns x 4 rows of 16x20 pixel frames.
Rows from the top: facing down (toward the viewer), facing left, facing right, facing up (back view).
Columns: a walk cycle: left foot forward, standing, right foot forward.

Draw this new character in all 12 frames, the same character in every frame:
CHARACTER: (paste the name, class, personality, colours and look here)

Keep: feet on the blue line; the black grid lines where they are; a plain white background; no weapon in the hands (a worn quiver, lantern, pack or holster is fine); no text, shadows or effects; no blur or anti-aliasing.
Output one PNG the same size as image 2.
```

## After that

Send each finished sheet back as `char_NN_id.png` (for example `char_33_hana.png`). I add it to the game, then make its three action-frame templates (the same ones as the other 32), so Gemini can animate it like the rest.

