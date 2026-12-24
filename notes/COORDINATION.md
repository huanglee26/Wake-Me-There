# Working in parallel without clashes (24 Dec 2026)

Two chats now work on this repo at once:
- **Chat A** (this one) built v0.52 and the v0.53 work on `main`: weather, personalities, roaming recruits, the Monster Realm, chests, mountains and the tier fixes.
- **Chat B** is adding the new cozy creatures and a day and night cycle for creatures.

Follow these rules on both sides.

## 1. Before you start, and before every push

1. `git fetch && git checkout main && git pull --rebase`. Main is at `d690f28` or later.
2. Commit small and often, one topic per commit.
3. Push: `git -c push.negotiate=true push`. If it is rejected, run `git pull --rebase`, fix any conflict, run the checks again (section 6), then push.
4. Commit as `git -c user.name="huanglee26" -c user.email="huanglee26@users.noreply.github.com" commit ...`.
5. Never commit `signing.jks` or any key. Licensed art goes only in `private-art.enc` (see HANDOVER).
6. **Do not publish a release.** Only the owner says when, and only one chat runs the publish workflow. v0.53 (code 59) was released on 24 Dec. The next release is **v0.54, code 60**. Leave `VERSION` (MainActivity.java) and `versionCode` / `versionName` (build.gradle) alone unless the owner asks you to release.

## 2. Who owns what

Chat B owns these and may edit them freely:
- The monster catalog entries for the new creatures, in a **new file** `java/app/wakemethere/CatalogCozy.java`, merged in `Hero.catalog()` next to `Catalog5`. A new file instead of new lines in Hero.java's big catalog string avoids merge conflicts.
- New `ABIL_OWN` / `MONSTER_LOOK` entries in `assets/monsters.js`. Add them in **one new block at the end of the file** (`Object.assign(ABIL_OWN, {...})`, `Object.assign(MONSTER_LOOK, {...})`). Don't edit existing lines.
- New `LORE` entries in a new block at the end of `assets/lore.js` (`Object.assign(LORE, {...})`).
- Sprite ids: the two id lists at the top of `assets/sprites.js` are long single lines that clash easily. **Add new ids in a new line after them**: `["mossbun", ...].forEach(function (k) { MON_PIX[k] = 1; MON_HD[k] = 1; });`
- Art files in `assets/art/mon/` and `assets/art/hd/`.
- The day and night creature cycle (see section 4), in a **new file** `assets/daynight.js` (client) and a new static helper on the server (section 4).

Chat A owns these; Chat B should not restructure them (small fixes are fine, but say so in HANDOVER):
`wxfx.js`, `personality.js`, `realm.js`, `owmtn.js`, `sfx.js`, `music.js`, `rtbattle.js`, `tbauto.js`, `contrast.css`, the mountain block in `map-sharp.mjs`, and in Hero.java: `realmCell`, `realmLevel`, `realmPool`, `folk`, `chestsNear`, `chestOpen`, `chestFind`, `severe`, `cycloneName`, and the catalog tier fill at the end of `catalog()`.

## 3. Hooks: wrap, don't replace

Much of the client code works by wrapping earlier functions (`var _x = x; x = function () { ...; return _x.apply(this, arguments); }`). Rules:
- **Never redeclare a function with `function name()` in a later file.** That replaces every wrapper. Always wrap.
- Always call the original and return its result.
- New script files go **at the end** of the script list in `index.html`, after `realm.js`. Current end of the list: `... duel.js, music.js, tbauto.js, rtbattle.js, sfx.js, wxfx.js, personality.js, realm.js`.

Functions that already have several wrappers (wrap them only, never rename or redeclare):
`battleStart`, `battleEnd`, `hurt`, `doAction`, `monsterMove`, `pickTarget`, `shatter`, `worldOn`, `worldOff`, `worldTick2`, `worldTap`, `worldLoad`, `hudDraw`, `partyTab`, `heroTab`, `cardsTab`, `m3Groups`, `wxCheck`, `wxDraw`, `wxMult`, `spiritGo`, `rtUse`, `rtHit`, `rtBasic`, `rtDodge`, `rtKo`, `rtFloat`, `fxHit` (duel page) and the other duel page functions listed in HANDOVER.

## 4. Day and night creatures: use the existing clocks

The game already has these. Build on them instead of adding new ones, so music, map colours and creatures agree:
- **Client:** `todPeriod()` in `music.js`: `dawn` 5-7, `morning` 7-11, `noon` 11-15, `golden` 15-19, `night` 19-5 (local time). Tests can force a period with `window.TOD_FORCE = "night"`. `isNight()` and `isNightNow()` use 19-5. (Note: `ctNight()` in skills45.js uses 18-6, for the class tree only.)
- **Server spawns:** `Hero.cell(cx, cy, slot)` makes each map cell's monsters for a 20-minute slot, with `night = hour >= 19 || hour < 5`, and checks `timeFits(mons, id, night)`, which reads the catalog fields `"night": true` / `"day": true` and the `NIGHT_TOO` set.
- For a finer cycle (for example dawn or dusk creatures), add an optional catalog field such as `"tod": ["dawn", "golden"]` and **one static helper** `Hero.todOf(Calendar)` that returns the same five periods as the client. Extend `timeFits` to check it. Keep the existing `night` and `day` fields working.
- When editing `cell()`: keep the realm branch as its first line (`if (realm(...)) return realmCell(...)`), keep the `sid` format `slot:cx:cy:i`, keep the `tier` and `lr` fields on each spawn, and keep the water spawn block. `realmCell()` picks from every land monster at any hour: if realm creatures should follow the cycle too, add the `timeFits` check inside `realmCell` rather than changing its pool.
- **Client filter:** `overworld.js` `worldTick2` filters spawns. Its first line, `if (s.realm) { ... return true; }`, must stay first.

## 5. Monster data

Follow `notes/MONSTER_SPEC.md`. Most important: **always set `"tier"`** on every new monster. Also give every new monster a lore line and both sprite files (or a `MONSTER_LOOK` stand-in until the art arrives).

## 6. Checks before any test build (owner's rule)

1. Compile the harness (see HANDOVER, "Harness") and run the tests you touched. If you add `CatalogCozy.java`, add `$J/CatalogCozy.java` to the harness `javac` line, which lists the catalog files by name.
2. Layout and button audit `s160.py` and contrast audit `s166.py`. Fix everything they report. All text needs 4.5:1 contrast (3:1 for large text).
3. Look at full screenshots yourself. The audits miss things: off-centre buttons, boxes taller than the screen, wrapped or clipped one-line text.
4. Run new screens at 360x740 and 892x412, each on a fresh harness server (`pkill -f "app.wakemethere.Server 8765"; rm -f /tmp/hero.state`).
5. Player text: crisp classic RPG style, cozy, no tutorial filler (see HANDOVER).

## 7. Notes

- `notes/HANDOVER.md`: **only append** a new section at the end, headed with your chat and date. Don't rewrite or reorder other sections (that is where most merge conflicts come from).
- Release notes for players go in `notes/v0.54.md` (start it if it does not exist yet). v0.53 is already published with notes/v0.53.md, so add the new creatures and the day and night cycle to v0.54.
