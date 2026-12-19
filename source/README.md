# Wake Me There

An Android alarm that rings by place, not by time. Pick your stop, choose how far before it to ring, and sleep.

- Works with the screen off and without internet. Only the map and search need internet.
- Rings if GPS is lost for too long, if you seem to have passed your stop, or if the phone closes the app.
- Sleep proof: after 10 seconds it asks the people nearby to wake you, in English or Filipino. After 20 seconds it blinks the light. To stop it you must tap a moving bus 5 times and then confirm you are awake.
- The sharp map can be saved for the whole Philippines, with offline place search. If it ever crashes, the app changes to the simple map by itself.
- Four looks: Normal, Fantasy, Pixel and Open world, with a quest-style trip screen and a floating game minimap over other apps.
- Coins for travelling and arriving, a level, achievements, and a shop with new looks, map icons, alarm sounds and a trip log. No real money.
- A game-style route line to your stop, places as icons you can filter, and an AR mode: a black screen (see-through on AR glasses) or the camera, with a compass and the minimap.
- No account, no ads. Places and trips stay on the phone. Map and search use OpenStreetMap.

Needs Android 9 or newer.

## Build
The source lives in `source/` of https://github.com/huanglee26/Wake-Me-There. Push a change there and the **Build APK** action tests it and makes the APK. Download it from the finished run.

`app/signing.jks` is the key that lets updates install over older versions. **Never commit it: this repo is public.** Store it as the repository secret `SIGNING_KEY` (the file in base64: `base64 -w0 signing.jks`) and its password as `SIGNING_PASSWORD`. A new key was made on 2026-12-19, so v0.15 cannot install over v0.14.2 or older: people must uninstall first. Without those secrets the action still builds, but with a test key, so that APK will not install over the released app.

## Private art
Some art packs may be used inside the app but not shared as files (CraftPix, Super Retro World, Raven, Will's explosions and others). This repo is public, so that art lives only in `app/private-art.enc`, encrypted. `tools/private-art.txt` lists what is private; everything else, such as the Kenney packs, is public.

The build unlocks it with the repository secret `ART_KEY`. To change private art locally: `ART_KEY=... tools/art.sh unpack`, edit, then `ART_KEY=... tools/art.sh pack` and commit only the `.enc` file. The raw files are in `.gitignore`.

## Publish a new version
Public downloads live in https://github.com/huanglee26/Wake-Me-There. Put the APK in `builds/`, its notes in `notes/`, and update `latest.json` there. Phones find it within about 6 hours. Never put `signing.jks` in the repo.

| File | What it does |
|---|---|
| `TripLogic.java` | Decides when to ring. Tested by `test/TripLogicTest.java` |
| `TripService.java` | Follows the trip and plays the alarm |
| `Lines.java`, `Announcer.java` | What the phone says, and the voice that says it |
| `Torch.java` | Blinks the light |
| `Tiles.java`, `MapFile.java`, `OfflineMap.java` | Map pieces: online, inside the saved file, and downloading that file |
| `PlaceSearch.java`, `PlaceList.java` | Search online and offline |
| `assets/map-sharp.mjs`, `assets/map-simple.js` | The two maps |
| `assets/themes.js`, `assets/mini.html`, `Overlay.java` | The game looks and the floating minimap |
| `Compass.java` | Which way the phone points |
| `Updater.java` | Finds, downloads and installs new versions by itself |
| `Wallet.java` | Coins, levels, achievements and the trip log |
| `Route.java` | The road route line, from the OSRM demo server |
| `Watchdog.java` | Backup system alarm in case the app is closed |
| `RingActivity.java` | Alarm screen over the lock screen |
| `MainActivity.java` | Connects the map page to the phone |
| `assets/index.html` | The whole visible app |

Map data © OpenStreetMap contributors. Sharp map by OpenFreeMap and OpenMapTiles, drawn by MapLibre. Simple map drawn by Leaflet. Fonts Cinzel, IM Fell English, Press Start 2P and Rajdhani under the Open Font License.
The offline map is made by the **Build the offline map** action in the public repo.
