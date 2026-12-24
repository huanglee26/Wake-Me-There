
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
