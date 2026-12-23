# Table and playmat art prompts for Gemini (card duel)

How it fits together (owner chose: cloth playmat, wooden table, a mat per region, Dec 2026):
- The duel screen is drawn in layers: wooden table (back) → cloth playmat on top of it → card zones → cards.
- The table shows as a thin wooden border around the mat on every side.
- The mat art has NO card zones painted in. The game prints the zone outlines itself (thin gold stitched lines with small
  labels), so the same mat works for Quick and Full mode and for landscape and portrait.
- Cards cover most of the middle, so each mat keeps its middle calm and low-contrast. The scenery and details sit
  around the edges and corners, where they stay visible.
- Each mat has a music mood. It picks the default duel track; with the player-music feature the owner can set a track
  per mat.

Sizes: make each image landscape 16:9 first (the main view). Then ask for the same scene in portrait 9:16 for the
upright option. Save files as `table_<id>.webp` and `mat_<id>.webp` / `mat_<id>_portrait.webp`.

## STYLE (paste first every time)
```
Top-down flat view, camera looking straight down, no perspective, no tilt. Painterly fantasy illustration in the same
style as a set of classic fantasy RPG trading card portraits: rich detailed digital painting, soft warm light, muted
earthy palette with one strong accent colour. No text, no letters, no numbers, no card outlines, no rectangles or boxes,
no UI, no watermark, no people's faces in close-up. Landscape 16:9.
```

## Wooden tables (one is enough; the others are extras)
Add to the STYLE block:
- **Tavern oak** (`table_oak.webp`): a worn oak tavern tabletop seen from above, wide planks running left to right,
  warm honey colour, small knots, faint scratches and old ring marks, soft candlelight from one corner, darker toward
  the edges. The whole image is wood, evenly lit in the middle.
- **Guild hall walnut** (`table_walnut.webp`): a polished dark walnut table seen from above, fine straight grain, thin
  brass inlay strips along the far edges, deep brown with a gentle sheen, calm and even in the middle.
- **Rustic camp table** (`table_camp.webp`): rough weathered pine boards seen from above, grey-brown, visible nail
  heads and gaps between boards, lit by a campfire glow from below the frame.

## Playmats
Add this line after the STYLE block, then one mat line:
```
A cloth trading card game playmat lying flat, edge to edge, with a thin stitched gold border all around and slightly
soft fabric texture. The middle 70% of the mat is a calm, softly blurred, low-contrast part of the scene (sky, water,
sand or mist) so cards placed on it stay easy to read. The detailed scenery and landmarks sit along the top and bottom
edges and in the corners.
```

| Mat | id | Scene for the line | Music mood |
|---|---|---|---|
| Guild Hall (default, everyone has it) | `guildhall` | a parchment map of the world in gold and sepia, compass rose faint in the centre, tiny painted sea monsters and ships near the borders | calm, confident tavern strings |
| Western Europe | `westeurope` | misty green hills with standing stones and a distant castle along the top edge, foxgloves and ivy in the corners, soft fog in the middle | Celtic harp and pipes, brisk |
| Northern and Eastern Europe | `northeurope` | a frozen fjord under aurora along the top edge, birch forest and a carved longship prow in the corners, pale ice in the middle | deep drums, choir, cold wind |
| Mediterranean | `mediterranean` | white marble columns and olive trees along the edges, a calm turquoise sea filling the middle, laurel in the corners | bright lyre and flute, heroic |
| Middle East and Central Asia | `mideast` | desert dunes at dusk, a caravan and domed city silhouette along the top edge, star patterns in the corners, smooth golden sand in the middle | oud and frame drum, mysterious |
| South Asia | `southasia` | lotus pond and temple steps along the bottom edge, monsoon clouds and peacock feathers along the top, still water in the middle | sitar and tabla, rising |
| East Asia | `eastasia` | cherry blossoms and a red bridge along the top edge, misty mountains, koi in the corners, pale mist in the middle | koto and shakuhachi, focused |
| Southeast Asia | `seasia` | rice terraces and coconut palms along the top edge, a bamboo raft and capiz shell windows in the corners, calm lagoon in the middle | kulintang gongs, lively |
| Africa | `africa` | savanna at sunset with a great baobab and acacia trees along the top edge, kente-like woven border accents in the corners, warm open grassland in the middle | kora and djembe, proud |
| The Americas | `americas` | a jungle-covered stepped pyramid and condor along the top edge, mesa canyons in the corners, open sky in the middle | pan flute and hand drums, adventurous |
| Oceania and the Pacific | `oceania` | volcanic islands and a voyaging canoe along the top edge, frangipani and carved patterns in the corners, deep calm ocean in the middle | log drums and slide guitar, warm |

Accent colour per mat: pick the strongest colour of its scene (for example jade for East Asia, saffron for South Asia).

## Extras later (not needed yet)
- Duelist Leader mats: the region mat with the leader's emblem faint in one corner (unlocked by beating them).
- Seasonal mats: snowfall, lantern festival, harvest.
