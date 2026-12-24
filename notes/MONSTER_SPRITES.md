# Monster battle sprites in the party's style: task for Gemini

Wake Me There, 25 Dec 2026. The owner wants the monsters redrawn so they match the heroes and recruits: small chibi pixel sprites with a dark outline and bright colours, instead of the larger, darker painted look they have now. This asks Gemini to redraw all 340 monsters, nine at a time, keeping each monster's design and colours.

## Files

- `style_refs/townsfolk_style.png`: eight of the game's own townsfolk (drawn for Wake Me There, no outside art). Copy their style: the outline, the shading, the colour brightness and the chunky pixels. Not their shapes.
- `current/batch_NN_current.png`: the monsters of that batch as they look now, one per box. They show what each monster is: keep its design, colours and key features.
- `templates/batch_NN_template.png`: the empty sheet to fill, the same boxes in the same order.
- `batches.json`: which monsters are in which batch, by game id (for Claude).

## The sheet

- Each magenta box is one 32 × 32 pixel sprite, enlarged 8× (one pixel = an 8 × 8 square). Boxes are read left to right, top to bottom: box 1 is top left.
- Feet or base on the blue line. A large monster fills most of its box (about 28–30 pixels); a small one (a bee, a rat, a fish) stays small (about 18–22 pixels), centred above the line.
- One pose: standing in battle, three-quarter view, turned a little toward the viewer, facing left.

## Step 1: the style master (do this first, once)

Attach, in this order: `style_refs/townsfolk_style.png` (image 1), `current/batch_00_current.png` (image 2), `templates/batch_00_template.png` (image 3). Paste:

```
You are a pixel artist for a cozy fantasy RPG. The heroes are small chibi pixel sprites like the townsfolk in image 1.
Image 2 shows three monsters as they look now. Redraw each one in the style of image 1, in the matching box of image 3.
Image 3 is an empty sheet, enlarged 8x: each magenta box is one 32x32 pixel sprite (one pixel = one 8x8 square).

For each monster:
- keep what it is: its body shape, its main colours and its key features (horns, wings, weapons, crowns, markings);
- make it chibi and readable like image 1: a big head and simple, chunky shapes, a clear silhouette;
- fierce monsters stay fierce in pose and face, cute ones stay cute;
- three-quarter view, turned a little toward the viewer, facing left; feet or base on the blue line;
- a large monster fills most of its box, a small one stays small and centred.
Style, the same as image 1:
- a dark 1-pixel outline around the whole sprite; darker shades of each part for lines inside it;
- 3-tone shading, light from the top left; bright, clear colours; small bright eye highlights;
- at most 16 colours per monster; every pixel a solid square on the 8x8 grid: no blur, no anti-aliasing, no gradients;
- keep the flat magenta background (#FF00FF) and the black lines between boxes exactly where they are; no text, shadows or effects.
Output one PNG the same size as image 3.
```

Send it to Claude first. When you both like it, save it as `style_master.png`: it becomes image 1 for every other batch, instead of the townsfolk.

## Step 2: every other batch

Attach `style_master.png` (image 1), `current/batch_NN_current.png` (image 2) and `templates/batch_NN_template.png` (image 3). Paste this, with the batch's list from the table:

```
Image 1 is the style to follow: three monsters redrawn as chibi pixel sprites for a cozy fantasy RPG.
Image 2 shows nine more monsters as they look now. Redraw each one in the same style as image 1, in the matching box of image 3
(boxes left to right, top to bottom). Image 3 is an empty sheet, enlarged 8x: each magenta box is one 32x32 pixel sprite.

The monsters, box by box:
[paste the batch's list from batch_lists.txt]

For each monster: keep its body shape, main colours and key features from image 2, but make it chibi, chunky and readable like image 1.
Three-quarter view facing left, feet or base on the blue line; large monsters fill most of the box, small ones stay small and centred.
Same style as image 1: a dark 1-pixel outline, 3-tone shading lit from the top left, bright colours, at most 16 colours each,
solid 8x8 pixel squares with no blur or anti-aliasing. Keep the magenta background and the black box lines; no text or effects.
Output one PNG the same size as image 3.
```

Save each result as `batch_NN_done.png` and send them to Claude, a few at a time. Claude cuts them, snaps them to the 32 × 32 grid, removes the magenta, and puts them in the game. If one monster in a sheet comes out wrong, ask Gemini to redo only that box, or send it anyway and say which box.

## The batches

Batch 00 is the style master. Then the monsters met most come first: those found everywhere before those of one region, low tiers before high, bosses last.

| Batch | Box | Monster | Found in | Tier |
|---|---|---|---|---|
| 00 | 1 | Wolf | fields and forests | 2 |
| 00 | 2 | Goblin | towns | 1 |
| 00 | 3 | Banshee | night and spirit places · legend of Ireland | 3 |
| 01 | 1 | Alley Cat | towns | 1 |
| 01 | 2 | Bubble Fish | rivers and lakes | 1 |
| 01 | 3 | Cursed Frog Prince | the sea | 1 |
| 01 | 4 | Ember Imp | deserts | 1 |
| 01 | 5 | Giant Bee | fields and forests | 1 |
| 01 | 6 | Gleam Slime | fields and forests | 1 |
| 01 | 7 | Grindylow | rivers and lakes | 1 |
| 01 | 8 | Gutter Hound | towns | 1 |
| 01 | 9 | Jellyfish | the sea | 1 |
| 02 | 1 | Kobold | towns | 1 |
| 02 | 2 | Mossling | fields and forests | 1 |
| 02 | 3 | Pickpocket Imp | towns | 1 |
| 02 | 4 | Puffer Spine | rivers and lakes | 1 |
| 02 | 5 | Reef Crab | rivers and lakes | 1 |
| 02 | 6 | Rock Crab | the sea | 1 |
| 02 | 7 | Sea Skater | rivers and lakes | 1 |
| 02 | 8 | Sewer Rat | towns | 1 |
| 02 | 9 | Slime | fields and forests | 1 |
| 03 | 1 | Spore Cap | fields and forests | 1 |
| 03 | 2 | Thornhog | fields and forests | 1 |
| 03 | 3 | Tide Jelly | rivers and lakes | 1 |
| 03 | 4 | Vampire Bat | night and spirit places | 1 |
| 03 | 5 | Vampire Bat | night and spirit places | 1 |
| 03 | 6 | Venom Wasp | fields and forests | 1 |
| 03 | 7 | Wisp | fields and forests | 1 |
| 03 | 8 | Anglerfish | the sea | 2 |
| 03 | 9 | Bandit | towns | 2 |
| 04 | 1 | Barracuda | rivers and lakes | 2 |
| 04 | 2 | Beetle Knight | fields and forests | 2 |
| 04 | 3 | Bone Hound | night and spirit places | 2 |
| 04 | 4 | Cadejo | night and spirit places | 2 |
| 04 | 5 | Cait | towns | 2 |
| 04 | 6 | Candle Wraith | night and spirit places | 2 |
| 04 | 7 | Cave Spider | fields and forests | 2 |
| 04 | 8 | Cultist | towns | 2 |
| 04 | 9 | Deep Eel | rivers and lakes | 2 |
| 05 | 1 | Drowned One | the sea | 2 |
| 05 | 2 | Dune Scorpion | deserts | 2 |
| 05 | 3 | Dune Skink | fields and forests | 2 |
| 05 | 4 | Dusk Moth | night and spirit places | 2 |
| 05 | 5 | Ember Bomb | towns | 2 |
| 05 | 6 | Ember Fox | fields and forests | 2 |
| 05 | 7 | Frost Jelly | the sea | 2 |
| 05 | 8 | Frost Wolf | fields and forests | 2 |
| 05 | 9 | Ghost | night and spirit places | 2 |
| 06 | 1 | Ghoul | night and spirit places | 2 |
| 06 | 2 | Gilded Mimic | night and spirit places | 2 |
| 06 | 3 | Inkling | rivers and lakes | 2 |
| 06 | 4 | Iron Beetle | fields and forests | 2 |
| 06 | 5 | Jengu | rivers and lakes | 2 |
| 06 | 6 | Lantern Wisp | night and spirit places | 2 |
| 06 | 7 | Living Armor | towns | 2 |
| 06 | 8 | Magma Salamander | deserts | 2 |
| 06 | 9 | Mimic | towns | 2 |
| 07 | 1 | Mossback Tortoise | fields and forests | 2 |
| 07 | 2 | Octopus | the sea | 2 |
| 07 | 3 | Orc Brute | fields and forests | 2 |
| 07 | 4 | Pearl Clam | rivers and lakes | 2 |
| 07 | 5 | Redcap | towns | 2 |
| 07 | 6 | Rock Golem | towns | 2 |
| 07 | 7 | Rogue Blade | towns | 2 |
| 07 | 8 | Sage Wisp | fields and forests | 2 |
| 07 | 9 | Scrap Golem | towns | 2 |
| 08 | 1 | Selkie | rivers and lakes | 2 |
| 08 | 2 | Shriekroot | fields and forests | 2 |
| 08 | 3 | Siren Wing | rivers and lakes | 2 |
| 08 | 4 | Skeleton | night and spirit places | 2 |
| 08 | 5 | Storm Seahorse | the sea | 2 |
| 08 | 6 | Street Brute | towns | 2 |
| 08 | 7 | Tatzelwurm | fields and forests | 2 |
| 08 | 8 | Thorn Briar | fields and forests | 2 |
| 08 | 9 | Thunderhawk | fields and forests | 2 |
| 09 | 1 | Treant | fields and forests | 2 |
| 09 | 2 | Wild Boar | fields and forests | 2 |
| 09 | 3 | Will-o'-wisp | night and spirit places | 2 |
| 09 | 4 | Wind Kite | fields and forests | 2 |
| 09 | 5 | Ash Wraith | deserts | 3 |
| 09 | 6 | Bandit King | towns | 3 |
| 09 | 7 | Barrow Wight | night and spirit places | 3 |
| 09 | 8 | Beanstalk Giant | fields and forests | 3 |
| 09 | 9 | Big Bad Wolf | fields and forests | 3 |
| 10 | 1 | Bog Witch | night and spirit places | 3 |
| 10 | 2 | Bone Knight | night and spirit places | 3 |
| 10 | 3 | Candy Witch | towns | 3 |
| 10 | 4 | Cockatrice | fields and forests | 3 |
| 10 | 5 | Coral Golem | rivers and lakes | 3 |
| 10 | 6 | Drowned Sailor | rivers and lakes | 3 |
| 10 | 7 | Dusk Stag | night and spirit places | 3 |
| 10 | 8 | Frostfang | fields and forests | 3 |
| 10 | 9 | Gargoyle | towns | 3 |
| 11 | 1 | Ghost Ship Captain | rivers and lakes | 3 |
| 11 | 2 | Glass Golem | deserts | 3 |
| 11 | 3 | Grave Warden | night and spirit places | 3 |
| 11 | 4 | Hammer Shark | rivers and lakes | 3 |
| 11 | 5 | Harpy | fields and forests | 3 |
| 11 | 6 | Hexbinder | towns | 3 |
| 11 | 7 | Iron Sentinel | towns | 3 |
| 11 | 8 | Isonade | rivers and lakes | 3 |
| 11 | 9 | Lava Pup | fields and forests | 3 |
| 12 | 1 | Mer Knight | rivers and lakes | 3 |
| 12 | 2 | Mirage Serpent | deserts | 3 |
| 12 | 3 | Mire Beast | fields and forests | 3 |
| 12 | 4 | Mirror Specter | night and spirit places | 3 |
| 12 | 5 | Necromancer | night and spirit places | 3 |
| 12 | 6 | Nightmare | night and spirit places | 3 |
| 12 | 7 | Ogre | towns | 3 |
| 12 | 8 | Rat King | towns | 3 |
| 12 | 9 | Reef Serpent | rivers and lakes | 3 |
| 13 | 1 | Sand Djinn | deserts | 3 |
| 13 | 2 | Sand Reaper | fields and forests | 3 |
| 13 | 3 | Sand Worm | fields and forests | 3 |
| 13 | 4 | Snow Queen's Guard | night and spirit places | 3 |
| 13 | 5 | Stone Golem | fields and forests | 3 |
| 13 | 6 | Storm Hawk | fields and forests | 3 |
| 13 | 7 | Strigoi | night and spirit places | 3 |
| 13 | 8 | Sun Lion | fields and forests | 3 |
| 13 | 9 | Web Queen | fields and forests | 3 |
| 14 | 1 | Wraith | night and spirit places | 3 |
| 14 | 2 | Abyss Angler | rivers and lakes | 4 |
| 14 | 3 | Basilisk | fields and forests | 4 |
| 14 | 4 | Coral Wyrm | rivers and lakes | 4 |
| 14 | 5 | Crag Troll | fields and forests | 4 |
| 14 | 6 | Crystal Golem | fields and forests | 4 |
| 14 | 7 | Fenrir Whelp | fields and forests | 4 |
| 14 | 8 | Golem of Prague | towns | 4 |
| 14 | 9 | Hydra | the sea | 4 |
| 15 | 1 | Ifrit | fields and forests | 4 |
| 15 | 2 | Lava Golem | deserts | 4 |
| 15 | 3 | Maelstrom | rivers and lakes | 4 |
| 15 | 4 | Manticore | fields and forests | 4 |
| 15 | 5 | Mokele-mbembe | rivers and lakes | 4 |
| 15 | 6 | Obsidian Drake | deserts | 4 |
| 15 | 7 | Rotwood | night and spirit places | 4 |
| 15 | 8 | Sea Serpent | the sea | 4 |
| 15 | 9 | Sky Roc | fields and forests | 4 |
| 16 | 1 | Sun Bird | fields and forests | 4 |
| 16 | 2 | Tide Wyrm | rivers and lakes | 4 |
| 16 | 3 | Umibozu | rivers and lakes | 4 |
| 16 | 4 | Unicorn | fields and forests | 4 |
| 16 | 5 | Wraith Lord | night and spirit places | 4 |
| 16 | 6 | Zaratan | the sea | 4 |
| 16 | 7 | Leviathan | rivers and lakes | 5 |
| 16 | 8 | Nuckelavee | rivers and lakes | 5 |
| 16 | 9 | Siren Queen | rivers and lakes | 5 |
| 17 | 1 | Abatwa | fields and forests · legend of South Africa | 1 |
| 17 | 2 | Alux | fields and forests · legend of Mexico | 1 |
| 17 | 3 | Brownie | towns · legend of Britain | 1 |
| 17 | 4 | Domovoi | towns · legend of Russia | 1 |
| 17 | 5 | Drop Bear | fields and forests · legend of Australia | 1 |
| 17 | 6 | Duwende | towns · legend of Philippines | 1 |
| 17 | 7 | Fresno Nightcrawler | towns · legend of United States | 1 |
| 17 | 8 | Güije | rivers and lakes · legend of Cuba | 1 |
| 17 | 9 | Hitotsume-kozo | towns · legend of Japan | 1 |
| 18 | 1 | Jackalope | fields and forests · legend of United States | 1 |
| 18 | 2 | Kasa-obake | towns · legend of Japan | 1 |
| 18 | 3 | Kodama | fields and forests · legend of Japan | 1 |
| 18 | 4 | Lambana | fields and forests · legend of Philippines | 1 |
| 18 | 5 | Leprechaun | towns · legend of Ireland | 1 |
| 18 | 6 | Menehune | fields and forests · legend of Hawaii | 1 |
| 18 | 7 | Monaciello | towns · legend of Italy | 1 |
| 18 | 8 | Pixie | fields and forests · legend of Britain | 1 |
| 18 | 9 | Saci | fields and forests · legend of Brazil | 1 |
| 19 | 1 | Santelmo | night and spirit places · legend of Philippines | 1 |
| 19 | 2 | Scarab Swarm | fields and forests · legend of Egypt | 1 |
| 19 | 3 | Toyol | night and spirit places · legend of Malaysia | 1 |
| 19 | 4 | Veli | fields and forests · legend of Fiji | 1 |
| 19 | 5 | Yule Lad | towns · legend of Iceland | 1 |
| 19 | 6 | Adze | night and spirit places · legend of Ghana | 2 |
| 19 | 7 | Amomongo | fields and forests · legend of Philippines | 2 |
| 19 | 8 | Aziza | night and spirit places · legend of Benin | 2 |
| 19 | 9 | Bakeneko | night and spirit places · legend of Japan | 2 |
| 20 | 1 | Bigfoot | fields and forests · legend of United States | 2 |
| 20 | 2 | Bukit Timah Monkey Man | fields and forests · legend of Singapore | 2 |
| 20 | 3 | Bulgae | night and spirit places · legend of Korea | 2 |
| 20 | 4 | Caga Tió | towns · legend of Spain | 2 |
| 20 | 5 | El Coco | night and spirit places · legend of Spain | 2 |
| 20 | 6 | Encantado | rivers and lakes · legend of Brazil | 2 |
| 20 | 7 | Haltija | towns · legend of Finland | 2 |
| 20 | 8 | Heinzelmännchen | towns · legend of Germany | 2 |
| 20 | 9 | Hodag | fields and forests · legend of United States | 2 |
| 21 | 1 | Jack-o'-Lantern | night and spirit places · legend of Ireland | 2 |
| 21 | 2 | Kalanoro | fields and forests · legend of Madagascar | 2 |
| 21 | 3 | Kamaitachi | fields and forests · legend of Japan | 2 |
| 21 | 4 | Kappa | the sea · legend of Japan | 2 |
| 21 | 5 | Min Min Light | night and spirit places · legend of Australia | 2 |
| 21 | 6 | Mmoatia | fields and forests · legend of Ghana | 2 |
| 21 | 7 | Nachtkrapp | night and spirit places · legend of Germany | 2 |
| 21 | 8 | Nahual | fields and forests · legend of Mexico | 2 |
| 21 | 9 | Nuno sa Punso | fields and forests · legend of Philippines | 2 |
| 22 | 1 | Nurikabe | fields and forests · legend of Japan | 2 |
| 22 | 2 | Orang Bunian | night and spirit places · legend of Malaysia | 2 |
| 22 | 3 | Orang Minyak | towns · legend of Malaysia | 2 |
| 22 | 4 | Orang Pendek | fields and forests · legend of Indonesia | 2 |
| 22 | 5 | Orco | fields and forests · legend of Italy | 2 |
| 22 | 6 | Patupaiarehe | fields and forests · legend of New Zealand | 2 |
| 22 | 7 | Peri | night and spirit places · legend of Iran | 2 |
| 22 | 8 | Sankofa | fields and forests · legend of Côte d'Ivoire | 2 |
| 22 | 9 | Sigbin | night and spirit places · legend of Philippines | 2 |
| 23 | 1 | Squonk | fields and forests · legend of United States | 2 |
| 23 | 2 | Tanuki | towns · legend of Japan | 2 |
| 23 | 3 | Tiyanak | night and spirit places · legend of Philippines | 2 |
| 23 | 4 | Tokoloshe | night and spirit places · legend of South Africa | 2 |
| 23 | 5 | Tomte | towns · legend of Sweden | 2 |
| 23 | 6 | Tsuchinoko | fields and forests · legend of Japan | 2 |
| 23 | 7 | Uirapuru | fields and forests · legend of Brazil | 2 |
| 23 | 8 | Vodník | rivers and lakes · legend of Czechia | 2 |
| 23 | 9 | Yara-ma-yha-who | fields and forests · legend of Australia | 2 |
| 24 | 1 | Yowie | fields and forests · legend of Australia | 2 |
| 24 | 2 | Yule Goat | towns · legend of Sweden | 2 |
| 24 | 3 | Zashiki-warashi | towns · legend of Japan | 2 |
| 24 | 4 | Ahuizotl | rivers and lakes · legend of Mexico | 3 |
| 24 | 5 | Alebrije | towns · legend of Mexico | 3 |
| 24 | 6 | Aswang | night and spirit places · legend of Philippines | 3 |
| 24 | 7 | Baku | night and spirit places · legend of China | 3 |
| 24 | 8 | Bazyliszek | towns · legend of Poland | 3 |
| 24 | 9 | Beast of Gevaudan | fields and forests · legend of France | 3 |
| 25 | 1 | Berberoka | fields and forests · legend of Philippines | 3 |
| 25 | 2 | Black Shuck | night and spirit places · legend of Britain | 3 |
| 25 | 3 | Boitata | fields and forests · legend of Brazil | 3 |
| 25 | 4 | Bungisngis | fields and forests · legend of Philippines | 3 |
| 25 | 5 | Bunyip | the sea · legend of Australia | 3 |
| 25 | 6 | Caddy | the sea · legend of Canada | 3 |
| 25 | 7 | Chinthe | towns · legend of Myanmar | 3 |
| 25 | 8 | Chupacabra | fields and forests · legend of Mexico | 3 |
| 25 | 9 | Cuelebre | fields and forests · legend of Spain | 3 |
| 26 | 1 | Curupira | fields and forests · legend of Brazil | 3 |
| 26 | 2 | Cyclops | towns · legend of Greece | 3 |
| 26 | 3 | Diwata | night and spirit places · legend of Philippines | 3 |
| 26 | 4 | Dokkaebi | towns · legend of Korea | 3 |
| 26 | 5 | Draugr | night and spirit places · legend of Norway | 3 |
| 26 | 6 | Erlking | night and spirit places · legend of Germany | 3 |
| 26 | 7 | Gumiho | night and spirit places · legend of Korea | 3 |
| 26 | 8 | Gurulu | fields and forests · legend of Sri Lanka | 3 |
| 26 | 9 | Haetae | towns · legend of Korea | 3 |
| 27 | 1 | Hojarasquín | fields and forests · legend of Colombia | 3 |
| 27 | 2 | Huma Bird | fields and forests · legend of Iran | 3 |
| 27 | 3 | Impundulu | fields and forests · legend of South Africa | 3 |
| 27 | 4 | Jersey Devil | fields and forests · legend of United States | 3 |
| 27 | 5 | Jiangshi | night and spirit places · legend of China | 3 |
| 27 | 6 | Jin Chan | towns · legend of China | 3 |
| 27 | 7 | Jorogumo | night and spirit places · legend of Japan | 3 |
| 27 | 8 | Kapre | fields and forests · legend of Philippines | 3 |
| 27 | 9 | Kelpie | the sea · legend of Britain | 3 |
| 28 | 1 | Kinnari | fields and forests · legend of Thailand | 3 |
| 28 | 2 | Kitsune | night and spirit places · legend of Japan | 3 |
| 28 | 3 | Kongamato | fields and forests · legend of Zambia | 3 |
| 28 | 4 | Krasue | night and spirit places · legend of Thailand | 3 |
| 28 | 5 | La Llorona | night and spirit places · legend of Mexico | 3 |
| 28 | 6 | Lamia | night and spirit places · legend of Greece | 3 |
| 28 | 7 | Leshy | fields and forests · legend of Poland | 3 |
| 28 | 8 | Loup-garou | night and spirit places · legend of France | 3 |
| 28 | 9 | Ma Da | the sea · legend of Vietnam | 3 |
| 29 | 1 | Mambabarang | night and spirit places · legend of Philippines | 3 |
| 29 | 2 | Manananggal | night and spirit places · legend of Philippines | 3 |
| 29 | 3 | Minotaur | fields and forests · legend of Greece | 3 |
| 29 | 4 | Mothman | night and spirit places · legend of United States | 3 |
| 29 | 5 | Mummy | night and spirit places · legend of Egypt | 3 |
| 29 | 6 | Nue | fields and forests · legend of Japan | 3 |
| 29 | 7 | Nykur | the sea · legend of Iceland | 3 |
| 29 | 8 | Olgoi-Khorkhoi | deserts · legend of Mongolia | 3 |
| 29 | 9 | Oni | towns · legend of Japan | 3 |
| 30 | 1 | Pincoya | the sea · legend of Chile | 3 |
| 30 | 2 | Pixiu | fields and forests · legend of China | 3 |
| 30 | 3 | Pontianak | night and spirit places · legend of Indonesia | 3 |
| 30 | 4 | Ropen | fields and forests · legend of Papua New Guinea | 3 |
| 30 | 5 | Samjok-o | fields and forests · legend of Korea | 3 |
| 30 | 6 | Sarimanok | fields and forests · legend of Philippines | 3 |
| 30 | 7 | Sasabonsam | night and spirit places · legend of Ghana | 3 |
| 30 | 8 | Sirena | the sea · legend of Philippines | 3 |
| 30 | 9 | Skarbnik | deserts · legend of Poland | 3 |
| 31 | 1 | Tengu | fields and forests · legend of Japan | 3 |
| 31 | 2 | Tikbalang | fields and forests · legend of Philippines | 3 |
| 31 | 3 | Troll | fields and forests · legend of Norway | 3 |
| 31 | 4 | Tulpar | fields and forests · legend of Kazakhstan | 3 |
| 31 | 5 | Ucumar | fields and forests · legend of Argentina | 3 |
| 31 | 6 | Vetala | night and spirit places · legend of India | 3 |
| 31 | 7 | Vila | night and spirit places · legend of Serbia | 3 |
| 31 | 8 | Wendigo | night and spirit places · legend of United States | 3 |
| 31 | 9 | Wyvern | fields and forests · legend of Britain | 3 |
| 32 | 1 | Yali | towns · legend of India | 3 |
| 32 | 2 | Yuki-onna | night and spirit places · legend of Japan | 3 |
| 32 | 3 | Yule Cat | towns · legend of Iceland | 3 |
| 32 | 4 | Amaru | fields and forests · legend of Peru | 4 |
| 32 | 5 | Ammit | night and spirit places · legend of Egypt | 4 |
| 32 | 6 | Baba Yaga | night and spirit places · legend of Russia | 4 |
| 32 | 7 | Bennu | fields and forests · legend of Egypt | 4 |
| 32 | 8 | Emela-ntouka | rivers and lakes · legend of Congo | 4 |
| 32 | 9 | Grootslang | fields and forests · legend of South Africa | 4 |
| 33 | 1 | Hōkioi | fields and forests · legend of New Zealand | 4 |
| 33 | 2 | Inkanyamba | the sea · legend of South Africa | 4 |
| 33 | 3 | Krampus | towns · legend of Germany | 4 |
| 33 | 4 | Lamassu | towns · legend of Iraq | 4 |
| 33 | 5 | Mapinguari | fields and forests · legend of Brazil | 4 |
| 33 | 6 | Minokawa | fields and forests · legend of Philippines | 4 |
| 33 | 7 | Naga | the sea · legend of India | 4 |
| 33 | 8 | Nessie | the sea · legend of Britain | 4 |
| 33 | 9 | Ogopogo | the sea · legend of Canada | 4 |
| 34 | 1 | Qilin | fields and forests · legend of China | 4 |
| 34 | 2 | Rakshasa | fields and forests · legend of India | 4 |
| 34 | 3 | Taniwha | the sea · legend of New Zealand | 4 |
| 34 | 4 | Tarasque | fields and forests · legend of France | 4 |
| 34 | 5 | Thuong Luong | the sea · legend of Vietnam | 4 |
| 34 | 6 | Yeti | fields and forests · legend of Nepal | 4 |
| 34 | 7 | Anansi the Trickster | fields and forests · legend of Ghana | 5 |
| 34 | 8 | Bakunawa | the sea · legend of Philippines | 5 |
| 34 | 9 | Bulgasari | towns · legend of Korea | 5 |
| 35 | 1 | Garuda | fields and forests · legend of Thailand | 5 |
| 35 | 2 | Gashadokuro | night and spirit places · legend of Japan | 5 |
| 35 | 3 | Koschei the Deathless | night and spirit places · legend of Russia | 5 |
| 35 | 4 | Nian | fields and forests · legend of China | 5 |
| 35 | 5 | Sphinx | fields and forests · legend of Egypt | 5 |
| 35 | 6 | Chimera | boss | 4 |
| 35 | 7 | Ember Dragon | boss | 4 |
| 35 | 8 | Lich King | boss | 4 |
| 35 | 9 | Ogre King | boss | 4 |
| 36 | 1 | Kraken | boss | 5 |
| 36 | 2 | Chipfalamfula | boss · legend of Zimbabwe | 5 |
| 36 | 3 | Cupid | boss · legend of Italy | 5 |
| 36 | 4 | Ded Moroz | boss · legend of Russia | 5 |
| 36 | 5 | Druk | boss · legend of Bhutan | 5 |
| 36 | 6 | Easter Bunny | boss · legend of Germany | 5 |
| 36 | 7 | Father Christmas | boss · legend of Britain | 5 |
| 36 | 8 | Firebird | boss · legend of Russia | 5 |
| 36 | 9 | Ijapa the Tortoise | boss · legend of Nigeria | 5 |
| 37 | 1 | Jack Frost | boss · legend of Britain | 5 |
| 37 | 2 | Jade Rabbit | boss · legend of China | 5 |
| 37 | 3 | Kim Quy | boss · legend of Vietnam | 5 |
| 37 | 4 | La Befana | boss · legend of Italy | 5 |
| 37 | 5 | Mélusine | boss · legend of France | 5 |
| 37 | 6 | Papa Bois | boss · legend of Trinidad and Tobago | 5 |
| 37 | 7 | Paul Bunyan | boss · legend of United States | 5 |
| 37 | 8 | Pegasus | boss · legend of Greece | 5 |
| 37 | 9 | Shahmaran | boss · legend of Turkey | 5 |
| 38 | 1 | Simurgh | boss · legend of Iran | 5 |
| 38 | 2 | The Sandman | boss · legend of Denmark | 5 |
| 38 | 3 | Tooth Fairy | boss · legend of United States | 5 |
| 38 | 4 | Turul | boss · legend of Hungary | 5 |
