"use strict";
/* v0.31: vehicles and travel mode, the idle auto-battler, and fifty more monsters (19 of them out on the water). */

// ---------- v0.31: fifty more monsters (Kenney 1-Bit tiles in their own colours) ----------
Object.assign(MON_T, {
  thornhog: 372,
  mossling: 419,
  venomwasp: 271,
  duneskink: 423,
  emberfox: 373,
  ironbeetle: 275,
  windkite: 736,
  frostfang: 374,
  stormhawk: 369,
  mirebeast: 325,
  sandreaper: 272,
  lavapup: 373,
  sunlion: 370,
  cragtroll: 324,
  crystalgolem: 324,
  manticore: 422,
  skyroc: 368,
  alleycat: 373,
  gutterhound: 372,
  streetbrute: 470,
  scrapgolem: 324,
  rogueblade: 221,
  hexbinder: 469,
  ironsentinel: 30,
  duskmoth: 270,
  candlewraith: 416,
  bonehound: 374,
  bogwitch: 467,
  gravewarden: 172,
  duskstag: 370,
  rotwood: 102,
  bubblefish: 896,
  reefcrab: 269,
  seaskater: 362,
  tidejelly: 322,
  pufferspine: 419,
  inkling: 417,
  barracuda: 1043,
  sirenwing: 276,
  deepeel: 420,
  pearlclam: 366,
  coralgolem: 324,
  reefserpent: 420,
  drownedsailor: 468,
  hammershark: 1043,
  merknight: 472,
  tidewyrm: 421,
  maelstrom: 416,
  abyssangler: 1043,
  leviathan: 420});
Object.assign(MONSTER_LOOK, {
  thornhog: ["beast", {A: "#6b5a3a", B: "#9ad06b", E: "#ff3b30", W: "#ffffff"}],
  mossling: ["blob", {A: "#5a8f3a", B: "#a8d86b", E: "#1a1a1a", W: "#ffffff"}],
  venomwasp: ["winged", {A: "#a8d84a", B: "#2a2a2a", E: "#ff3b30", W: "#ffffff"}],
  duneskink: ["beast", {A: "#c9a25a", B: "#8a6a3a", E: "#1a1a1a", W: "#ffffff"}],
  emberfox: ["beast", {A: "#d9572b", B: "#ffd08a", E: "#ffe06a", W: "#ffffff"}],
  ironbeetle: ["crab", {A: "#5d6b7a", B: "#a8b4c0", E: "#ff6a2a", W: "#ffffff"}],
  windkite: ["winged", {A: "#9fd0e0", B: "#ffffff", E: "#2a4b8f", W: "#ffffff"}],
  frostfang: ["beast", {A: "#bcd7ea", B: "#5a7ea8", E: "#7dfcff", W: "#ffffff"}],
  stormhawk: ["winged", {A: "#4a5a8a", B: "#d9e6ff", E: "#ffd23f", W: "#ffffff"}],
  mirebeast: ["humanoid", {A: "#5a6b3a", B: "#3a2a1a", E: "#ffd23f", W: "#ffffff"}],
  sandreaper: ["crab", {A: "#c9a25a", B: "#5a3a1a", E: "#ff3b30", W: "#ffffff"}],
  lavapup: ["beast", {A: "#ff6a2a", B: "#3a1a1a", E: "#ffe06a", W: "#ffffff"}],
  sunlion: ["beast", {A: "#e0b040", B: "#fff0b0", E: "#ff6a2a", W: "#ffffff"}],
  cragtroll: ["humanoid", {A: "#7d7468", B: "#4a443a", E: "#ff6a2a", W: "#ffffff"}],
  crystalgolem: ["humanoid", {A: "#9fe9ff", B: "#4a7ea8", E: "#ffffff", W: "#ffffff"}],
  manticore: ["beast", {A: "#c0703a", B: "#6a2a1a", E: "#ffd23f", W: "#ffffff"}],
  skyroc: ["winged", {A: "#8a6a4a", B: "#f0e0c0", E: "#ff3b30", W: "#ffffff"}],
  alleycat: ["beast", {A: "#5a5a6a", B: "#e0d0a0", E: "#9dff6a", W: "#ffffff"}],
  gutterhound: ["beast", {A: "#6a6a5a", B: "#a89a7a", E: "#ff3b30", W: "#ffffff"}],
  streetbrute: ["humanoid", {A: "#a86a3a", B: "#2b2b33", E: "#1a1a1a", W: "#ffffff"}],
  scrapgolem: ["humanoid", {A: "#8a5a3a", B: "#c08a4a", E: "#7dfcff", W: "#ffffff"}],
  rogueblade: ["humanoid", {A: "#5a3a2a", B: "#c9d1d9", E: "#ff3b30", W: "#ffffff"}],
  hexbinder: ["humanoid", {A: "#3a2a5a", B: "#d9b0ff", E: "#7dfcff", W: "#ffffff"}],
  ironsentinel: ["humanoid", {A: "#9aa5b0", B: "#4a5560", E: "#ff6a2a", W: "#ffffff"}],
  duskmoth: ["winged", {A: "#7a5aa8", B: "#e0d0ff", E: "#ffd23f", W: "#ffffff"}],
  candlewraith: ["ghost", {A: "#f0e6c0", B: "#ff9a3a", E: "#1d1a2e", W: "#ffffff"}],
  bonehound: ["beast", {A: "#e8e2d0", B: "#7a6a5a", E: "#ff3b30", W: "#ffffff"}],
  bogwitch: ["humanoid", {A: "#4f7a4a", B: "#2a1f3a", E: "#ffd23f", W: "#ffffff"}],
  gravewarden: ["humanoid", {A: "#8a95a5", B: "#3a3a4a", E: "#7dfcff", W: "#ffffff"}],
  duskstag: ["beast", {A: "#3a3a5a", B: "#9fd0ff", E: "#9fd0ff", W: "#ffffff"}],
  rotwood: ["tree", {A: "#4a3a2a", B: "#5a3a5a", E: "#c4b5fd", W: "#ffffff"}],
  bubblefish: ["blob", {A: "#5ab0e8", B: "#e0f4ff", E: "#1a1a1a", W: "#ffffff"}],
  reefcrab: ["crab", {A: "#e06a4a", B: "#ffd0b0", E: "#1a1a1a", W: "#ffffff"}],
  seaskater: ["crab", {A: "#4aa0d0", B: "#d0f0ff", E: "#1a1a1a", W: "#ffffff"}],
  tidejelly: ["jelly", {A: "#7ad0e0", B: "#e0ffff", E: "#1a3a5a", W: "#ffffff"}],
  pufferspine: ["blob", {A: "#e0c060", B: "#fff0b0", E: "#1a1a1a", W: "#ffffff"}],
  inkling: ["octopus", {A: "#3a3a6a", B: "#8a8ad0", E: "#ffffff", W: "#ffffff"}],
  barracuda: ["serpent", {A: "#a8b8c8", B: "#4a5a6a", E: "#ff3b30", W: "#ffffff"}],
  sirenwing: ["winged", {A: "#5ac0b0", B: "#e0fff0", E: "#ffd23f", W: "#ffffff"}],
  deepeel: ["serpent", {A: "#3a3a2a", B: "#7ae0ff", E: "#7ae0ff", W: "#ffffff"}],
  pearlclam: ["crab", {A: "#e0e0f0", B: "#a0a0c0", E: "#ff8ad0", W: "#ffffff"}],
  coralgolem: ["humanoid", {A: "#ff8a8a", B: "#ffd0c0", E: "#2a5a9a", W: "#ffffff"}],
  reefserpent: ["serpent", {A: "#2a7a5a", B: "#e0c060", E: "#ffd23f", W: "#ffffff"}],
  drownedsailor: ["humanoid", {A: "#5a7a8a", B: "#2a3a4a", E: "#7dfcff", W: "#ffffff"}],
  hammershark: ["serpent", {A: "#6a7a8a", B: "#d0d8e0", E: "#1a1a1a", W: "#ffffff"}],
  merknight: ["humanoid", {A: "#5ab0b0", B: "#e0c060", E: "#ffffff", W: "#ffffff"}],
  tidewyrm: ["dragon", {A: "#2a5a9a", B: "#7ae0ff", E: "#ffe06a", W: "#ffffff"}],
  maelstrom: ["ghost", {A: "#9fd0ff", B: "#2a5a9a", E: "#1a1a1a", W: "#ffffff"}],
  abyssangler: ["serpent", {A: "#2a1a3a", B: "#ffe06a", E: "#ffe06a", W: "#ffffff"}],
  leviathan: ["serpent", {A: "#1a3a5a", B: "#5ab0e8", E: "#ff6a2a", W: "#ffffff"}]});

// ---------- vehicles: our own pixel plans, painted like the monsters ----------
var VEH_PLAN = {
  car: ["................", "................", "................", "................", "....KKKKKK......", "...KWWKWWWK.....", "..KWWWKWWWWK....", ".KAAAAAAAAAAKKK.",
    "KAAAAAAAAAAAAAYK", "KAAAAAAAAAAAAAAK", "KAKKKAAAAAAKKKAK", ".KKTKKKKKKKKTKK.", "..KTTK....KTTK..", "...KK......KK...", "................", "................"],
  boat: ["................", ".......K........", "......KWK.......", "......KWWK......", "......KWWWK.....", "......KWWWWK....", "......KWWWWWK...", "......KKKKKKKK..",
    ".......K........", "KKKKKKKKKKKKKKKK", "KAAAAAAAAAAAAAAK", ".KAAAAAAAAAAAAK.", "..KBBBBBBBBBBK..", "...KKKKKKKKKK...", "................", "................"],
  train: ["................", "................", "..KKK...........", "..KAK..KKKKKKKK.", "..KAK..KWWKWWAK.", ".KKKKKKKWWKWWAK.", "KAAAAAAAAAAAAAK.", "KAYAAAAAAAAAAAK.",
    "KAAAAAAAAAAAAAK.", "KBBBBBBBBBBBBBK.", "KKKKKKKKKKKKKKK.", ".KTTK.KTTK.KTTK.", "..KK...KK...KK..", "KKKKKKKKKKKKKKKK", "................", "................"],
  plane: ["................", "................", "..KK............", "..KAK...........", "..KAAK..KK......", "...KAAKKAAK.....", "KKKKKAAAAAAKKKK.", "KAAAAAAAAAAWWAAK",
    "KAAAAAAAAAAAAAAK", ".KKKKKAAAAAKKKK.", ".......KAAK.....", "........KAK.....", ".........KK.....", "................", "................", "................"]};
var VEH_COL = {
  car: {A: "#d9472b", W: "#bfe6ff", Y: "#ffe06a", T: "#2a2a2a"},
  boat: {A: "#8a5a2a", B: "#5a3a1a", W: "#f5f0e0"},
  train: {A: "#2a5a9a", B: "#8a8a8a", Y: "#ffe06a", W: "#bfe6ff", T: "#2a2a2a"},
  plane: {A: "#e8eef5", W: "#5ab0e8"}};
function vehCanvas(id, px) {
  var plan = VEH_PLAN[id], col = Object.assign({K: "#1a1a24"}, VEH_COL[id]), s = px || 3, cv = document.createElement("canvas");
  cv.width = cv.height = 16 * s; cv.className = "vehcv";
  var x = cv.getContext("2d");
  plan.forEach(function (row, y) { for (var i = 0; i < 16; i++) { var k = row[i]; if (k === "." || !col[k]) continue; x.fillStyle = col[k]; x.fillRect(i * s, y * s, s, s); } });
  // a little light from the top left, as on everything else
  x.globalCompositeOperation = "source-atop"; var g = x.createLinearGradient(0, 0, 16 * s, 16 * s); g.addColorStop(0, "#ffffff30"); g.addColorStop(.6, "#00000000"); g.addColorStop(1, "#00000040");
  x.fillStyle = g; x.fillRect(0, 0, 16 * s, 16 * s);
  return cv;
}
/** What each vehicle does while you explore with the pad. speed: how much faster than walking, by ground (v0.51: raised). */
var VEH = {
  car: {name: "Car", lv: 5, price: 800, range: 30000, speed: {road: 4, open: 1.8, forest: .6, water: .35}, d: "Fast on roads, slow off them. Cannot cross water. Up to 30 km away"},
  boat: {name: "Boat", lv: 10, price: 1500, range: 30000, speed: {road: 1, open: 1, forest: .8, water: 3.6}, d: "Sails fast on water, where the water monsters live. On land you walk. Up to 30 km away"},
  train: {name: "Train Pass", lv: 15, price: 2000, range: 60000, d: "Ride the train to a town up to 50 km away. The fare is 10 Lumens and 2 a km"},
  plane: {name: "Plane", lv: 25, price: 5000, range: 80000, speed: {road: 7, open: 7, forest: 7, water: 7}, d: "Flies anywhere fast, up to 80 km away. Monsters cannot reach you in the air: land to fight"}};
function vehRide() { var h = G.st && G.st.hero; return h && h.ride && VEH[h.ride] ? h.ride : ""; }
function vehOwn(id) { var h = G.st && G.st.hero; return !!(h && h.vehs && h.vehs.indexOf(id) >= 0); }
var FAR_KEY = "wmt.roamFar";
function farRange() { try { return +localStorage.getItem(FAR_KEY) || 0; } catch (e) { return 0; } }

// speed and reach: on top of the mount, every 200 ms (the mount is worked out every 400 ms)
setInterval(function () {
  if (!(window.WD && WD.on) || !map || !map.terrainAt) return;
  var rd = vehRide(), v = VEH[rd], o = worldOrigin();
  if (v && v.speed && o) { var k = v.speed[map.terrainAt(o.lat, o.lon)]; if (k == null) k = 1; ROAM_SPEED = MOUNT_BASE.roam * k; SPIRIT_SPEED = MOUNT_BASE.spirit * k; }
  ROAM_M = Math.max(ROAM_M, v ? v.range : 0, WD.roam ? farRange() : 0);
  if (!WD.roam && farRange()) try { localStorage.removeItem(FAR_KEY); } catch (e) {}
  vehShow();
}, 200);

// ---------- travel mode: on a real trip the hero rides what you ride (from how fast you really go) ----------
var TRAVEL = {kind: "", kmh: 0, since: 0};
function travelSense() {
  var spd = G.st && G.st.realSpd, here = st && st.here, kmh = spd ? spd * 3.6 : 0, kind = "";
  if (here && kmh >= 15) {
    var ground = map && map.terrainAt ? map.terrainAt(here.lat, here.lon) : "open";
    kind = ground === "water" ? "boat" : kmh >= 200 ? "plane" : map && map.nearRail && map.nearRail(here.lat, here.lon) ? "train" : "car";
  }
  if (kind !== TRAVEL.kind) TRAVEL.since = Date.now();
  TRAVEL.kind = kind; TRAVEL.kmh = kmh;
  var chip = $("travelchip");
  if (!kind) { if (chip) chip.hidden = true; return; }
  if (!chip) { chip = el("div"); chip.id = "travelchip"; document.body.append(chip); }
  chip.hidden = !(window.WD && WD.on);
  chip.replaceChildren(vehCanvas(kind, 1.5), el("b", "", "Travel mode · " + {car: "By road", boat: "By sea", train: "By train", plane: "In the air"}[kind] + " · " + Math.round(kmh) + " km/h"),
    el("small", "", "Your party auto-battles on the way (small XP, Lumens, materials)"));
}
/** The vehicle on the map in place of the hero: the one you ride, or the one travel mode sees. */
function vehShow() {
  var o = worldOrigin(), kind = vehRide() || (o && !o.roam && !o.spirit ? TRAVEL.kind : "");
  var me = document.querySelector(".thing.hero .body"); if (!me) return;
  var have = me.querySelector(".vehcv");
  if (have && have.dataset.k === kind) return;
  if (have) have.remove();
  var hero = me.querySelector("canvas:not(.vehcv)"); if (hero) hero.style.display = kind ? "none" : "";
  if (kind) { var cv = vehCanvas(kind, 3); cv.dataset.k = kind; me.append(cv); }
  document.body.classList.toggle("riding", !!kind);
}

// you cannot fight from a plane, and the water monsters need a boat
var _encounterVeh = encounter;
encounter = function (args) {
  if (args && args.how === "spawn") {
    var s = ((WD.data && WD.data.spawns) || []).filter(function (x) { return x.sid === args.sid; })[0];
    if (vehRide() === "plane") return toast("Land first: pick On foot in Travel, then fight");
    if (s && s.w && vehRide() !== "boat" && TRAVEL.kind !== "boat") return toast("It is out on the water. You need a boat to reach it (Travel menu)");
  }
  return _encounterVeh.apply(this, arguments);
};

// ---------- the Travel menu: vehicles, your real place, towns in reach, and towns by train ----------
warpMenu = function () {
  var here = st && st.here; if (!here) return toast("Finding where you are…");
  gstate();
  var box = el("div", "dexcard"), inner = el("div", "gcard warp");
  var rd = vehRide(), lv = (G.st && G.st.level) || 1, coins = (G.st && G.st.coins) || 0;
  inner.append(el("h3", "", "Travel"));
  var vrow = el("div", "vehrow");
  var foot = btn("", function () { if (gcall("vehicle", {id: ""}).error) return; box.remove(); toast("On foot"); warpMenu(); });
  foot.className = "vehbtn" + (!rd ? " on" : ""); foot.append(ico("person", 26), el("b", "", "On foot"), el("small", "", !rd ? "Now" : "Walk")); vrow.append(foot);
  Object.keys(VEH).forEach(function (id) {
    var v = VEH[id], own = vehOwn(id), b = btn("", function () {
      if (!own) {
        if (lv < v.lv) return toast("Reach level " + v.lv + " first");
        if (coins < v.price) return toast("You need " + v.price + " Lumens");
        var buy = function () { if (gcall("vehicle", {id: id, op: "buy"}).error) return; toast("You got the " + v.name + "!"); box.remove(); warpMenu(); };
        if (typeof m3Ask === "function") return m3Ask("Buy the " + v.name + "?", v.d, "Buy · " + v.price + " Lumens", buy); // v0.45: an in-game window, not the phone's
        if (!confirm("Buy the " + v.name + " for " + v.price + " Lumens?\n\n" + v.d)) return;
        buy(); return;
      }
      if (id === "train") return toast("Pick a town below to take the train there");
      if (gcall("vehicle", {id: id}).error) return; box.remove(); toast("You ride the " + v.name); warpMenu();
    });
    b.className = "vehbtn" + (rd === id ? " on" : "") + (own ? "" : lv < v.lv ? " locked" : " buy");
    b.append(vehCanvas(id, 2), el("b", "", v.name), el("small", "", own ? (rd === id ? "Riding" : id === "train" ? "Pass" : "Ride") : lv < v.lv ? "Lv " + v.lv : v.price + " Lumens"));
    if (typeof holdTip === "function") holdTip(b, function () { return {name: v.name, d: v.d, sp: 0}; });
    vrow.append(b);
  });
  inner.append(vrow);
  var reach = Math.max(ROAM_M, 10000), train = vehOwn("train");
  inner.append(el("p", "sub hint", "Return to where you really are, or travel to a safe town within " + Math.round(reach / 1000) + " km" + (train ? ", or up to 50 km by train." : ".")));
  var go = function (p, label) {
    box.remove();
    if (!p) { roamHome(); toast("Back where you are"); return; }
    WD.roam = {lat: p.lat, lon: p.lon}; roamSend();
    if (WD.roam && map) { map.go(p.lat, p.lon, 16.5); toast("You travel to " + label); }
  };
  var me = btn("", function () { go(null); }); me.className = "gbig"; me.append(icoText("person", "My real location (GPS)")); inner.append(me);
  var seen = {}, towns = (map && map.townsNear ? map.townsNear() : []).filter(function (t) {
    if (!t.name || seen[t.name]) return false; seen[t.name] = 1;
    t.d = metresApart(here, t); return t.d <= (train ? 50000 : reach);
  }).sort(function (a, b) { return a.d - b.d; }).slice(0, 14);
  if (!towns.length) inner.append(el("p", "sub", "No towns in reach on the map here. Zoom out a little to load more of the map."));
  towns.forEach(function (t) {
    var byTrain = t.d > reach, km = Math.ceil(t.d / 1000), fare = 10 + km * 2;
    var r = btn("", function () {
      if (!byTrain) return go(t, t.name);
      var res = gcall("vehicle", {op: "train", lat: t.lat, lon: t.lon, km: km}); if (res.error) return;
      try { localStorage.setItem(FAR_KEY, String(km * 1000 + 3000)); } catch (e) {}
      ROAM_M = Math.max(ROAM_M, km * 1000 + 3000);
      box.remove(); WD.roam = {lat: t.lat, lon: t.lon};
      if (map) map.go(t.lat, t.lon, 16.5); toast("The train takes you to " + t.name + " (" + fare + " Lumens)"); worldLoad(true);
    });
    r.className = "warprow" + (byTrain ? " bytrain" : "");
    r.append(el("b", "", t.name), el("small", "", (t.cls === "city" ? "City" : t.cls === "town" ? "Town" : "Village") + " · " + (t.d >= 1000 ? (t.d / 1000).toFixed(1) + " km" : Math.round(t.d) + " m") + (byTrain ? " · train, " + fare + " Lumens" : " · safe")));
    inner.append(r);
  });
  var c = btn("Close", function () { box.remove(); }); c.className = "plain"; inner.append(c);
  box.append(inner); box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box);
};

// ---------- the idle auto-battler: away, resting or travelling, your party keeps fighting for small XP, coins and materials ----------
var IDLE = {input: Date.now(), last: 0, shown: false};
["pointerdown", "keydown", "wheel"].forEach(function (t) { document.addEventListener(t, function () { var was = Date.now() - IDLE.input; IDLE.input = Date.now(); if (was > 4 * 60000) idlePing(true); idleBar(false); }, true); });
document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") { IDLE.input = Date.now(); setTimeout(function () { idlePing(true); }, 800); } });
function idleActive() { return document.visibilityState === "visible" && Date.now() - IDLE.input < 120000 && !TRAVEL.kind; }
/** "I am here": a gap of 5 minutes or more since the last one was spent auto-battling, and pays now. */
function idlePing(force) {
  if (!G.st || !G.st.hero || !G.st.hero.job || G.st["new"]) return;
  if (window.B && B && !B.over) return; // not in the middle of a fight
  if (!force && !idleActive()) return;
  if (!force && Date.now() - IDLE.last < 25000) return;
  IDLE.last = Date.now();
  var r; try { r = JSON.parse(Phone.game("idle", "") || "{}"); } catch (e) { return; }
  if (r.error) return;
  G.st = r;
  var got = r.idle || {};
  if (got.fights > 0) idleCard(got);
}
setInterval(function () {
  idlePing(false);
  if (window.WD && WD.on) { travelSense(); idleBar(document.visibilityState === "visible" && Date.now() - IDLE.input > 5 * 60000); }
}, 5000);
setTimeout(function () { idlePing(true); }, 3000);
function idleBar(on) {
  var b = $("idlebar");
  if (!on) { if (b) b.hidden = true; return; }
  if (!b) { b = el("div"); b.id = "idlebar"; b.append(el("i", "spin"), el("b", "", "Auto-battling while you rest"), el("small", "", "Small XP, Lumens and materials · tap anywhere to take over")); document.body.append(b); }
  b.hidden = false;
}
// v0.45: a small banner that fades on its own, not a window to close every time
function idleCard(got) {
  if ((got.mins || 0) < 30) return; // only after 30 minutes or more away (the rewards still count)
  var old = $("idlenote"); if (old) old.remove();
  var h = Math.floor(got.mins / 60), m = got.mins % 60, shop = (typeof gcat === "function" && gcat().shop) || {}, loot = got.loot || {};
  var n = Object.keys(loot).reduce(function (a, k) { return a + loot[k]; }, 0);
  var b = el("div", ""); b.id = "idlenote";
  b.append(el("b", "", "While you were away"),
    el("span", "", got.fights + " auto-battle" + (got.fights === 1 ? "" : "s") + " in " + (h ? h + " h " : "") + m + " min · +" + (got.coins || 0).toLocaleString() + " Lumens" + (n ? " · " + n + " material" + (n === 1 ? "" : "s") : "")),
    el("small", "", got.lvTo > got.lvFrom ? "Level " + got.lvFrom + " → " + got.lvTo + "!" : got.capped ? "No XP until you take your class change" : "+" + (got.xp || 0).toLocaleString() + " XP"));
  b.title = Object.keys(loot).map(function (k) { return loot[k] + "× " + ((shop[k] || {}).name || k); }).join(", ");
  b.onclick = function () { b.remove(); };
  document.body.append(b);
  setTimeout(function () { b.classList.add("out"); setTimeout(function () { b.remove(); }, 500); }, 3000);
  if (typeof gameDraw === "function" && G.open) try { gameDraw(); } catch (e) {}
}

// ---------- steps: the phone only counts for us once it is allowed ----------
var _gameDrawSteps = gameDraw;
gameDraw = function () {
  _gameDrawSteps.apply(this, arguments);
  try {
    var s = G.st && G.st.steps, g = $("game"), tabs = g && g.querySelector(".tabs");
    if (!tabs || !G.st.hero || !G.st.hero.job) return;
    if (s === "ask" && (G.tab === "hero" || G.tab === "party")) {
      if (!localStorage.getItem("wmt.stepsAsked")) { localStorage.setItem("wmt.stepsAsked", "1"); if (window.Phone && Phone.askSteps) Phone.askSteps(); }
      var box = el("div", "stepask");
      box.append(el("b", "", "Your steps are not being counted"), el("small", "", "Walking quests, recruits and more need them. Allow Physical activity."));
      var b = btn("Let the app count my steps", function () { if (window.Phone && Phone.askSteps) Phone.askSteps(); });
      box.append(b); tabs.after(box);
    } else if (s === "on" && (G.tab === "hero" || G.tab === "party")) {
      var at = G.st.stepsAt || 0, ago = at ? Math.round((Date.now() - at) / 60000) : -1;
      var when = ago < 0 ? "not read yet" : ago < 2 ? "just now" : ago < 120 ? ago + " min ago" : Math.round(ago / 60) + " h ago";
      tabs.after(el("p", "sub stepline", "Steps today: " + (G.st.stepsToday || 0).toLocaleString() + " · read " + when));
    }
  } catch (e) {}
};

// ---------- v0.32: sixty-three more monsters (art in art/mon, art/map, art/hd and art/bust) ----------
Object.assign(MON_T, {"diwata": 374, "santelmo": 374, "berberoka": 374, "bungisngis": 374, "amomongo": 374, "minokawa": 374, "sarimanok": 374, "nuno": 374, "mambabarang": 374, "bakeneko": 374, "nue": 374, "kamaitachi": 374, "nurikabe": 374, "hitotsume": 374, "gashadokuro": 374, "haetae": 374, "pixiu": 374, "qilin": 374, "lavagolem": 374, "magmasalamander": 374, "ashwraith": 374, "obsidiandrake": 374, "emberimp": 374, "sanddjinn": 374, "dunescorpion": 374, "mirageserpent": 374, "glassgolem": 374, "selkie": 374, "grindylow": 374, "nuckelavee": 374, "umibozu": 374, "isonade": 374, "jengu": 374, "coralwyrm": 374, "sirenqueen": 374, "ghostcaptain": 374, "basilisk": 374, "wyvern": 374, "golemprague": 374, "draugr": 374, "strigoi": 374, "lamia": 374, "fenrirwhelp": 374, "tatzelwurm": 374, "nachtkrapp": 374, "bennu": 374, "ammit": 374, "sphinx": 374, "ghoul": 374, "ifrit": 374, "grootslang": 374, "impundulu": 374, "adze": 374, "scarabswarm": 374, "jerseydevil": 374, "mothman": 374, "hodag": 374, "ahuizotl": 374, "cadejo": 374, "encantado": 374, "mapinguari": 374, "mokelembembe": 374, "yaramayhawho": 374});
Object.assign(MONSTER_LOOK, {
  diwata: ["ghost", {A: "#cfe0f0", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  santelmo: ["blob", {A: "#ff8a3a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  berberoka: ["humanoid", {A: "#7a6a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  bungisngis: ["humanoid", {A: "#7a6a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  amomongo: ["beast", {A: "#8a6a4a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  minokawa: ["winged", {A: "#6a5a8a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  sarimanok: ["winged", {A: "#6a5a8a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  nuno: ["humanoid", {A: "#7a6a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  mambabarang: ["humanoid", {A: "#7a6a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  bakeneko: ["beast", {A: "#8a6a4a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  nue: ["beast", {A: "#8a6a4a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  kamaitachi: ["beast", {A: "#8a6a4a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  nurikabe: ["blob", {A: "#ff8a3a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  hitotsume: ["humanoid", {A: "#7a6a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  gashadokuro: ["humanoid", {A: "#7a6a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  haetae: ["beast", {A: "#8a6a4a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  pixiu: ["winged", {A: "#6a5a8a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  qilin: ["beast", {A: "#8a6a4a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  lavagolem: ["humanoid", {A: "#7a6a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  magmasalamander: ["beast", {A: "#8a6a4a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  ashwraith: ["ghost", {A: "#cfe0f0", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  obsidiandrake: ["dragon", {A: "#5a3a3a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  emberimp: ["humanoid", {A: "#7a6a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  sanddjinn: ["ghost", {A: "#cfe0f0", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  dunescorpion: ["crab", {A: "#c08a4a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  mirageserpent: ["serpent", {A: "#3a7a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  glassgolem: ["humanoid", {A: "#7a6a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  selkie: ["ghost", {A: "#cfe0f0", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  grindylow: ["humanoid", {A: "#7a6a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  nuckelavee: ["beast", {A: "#8a6a4a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  umibozu: ["ghost", {A: "#cfe0f0", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  isonade: ["serpent", {A: "#3a7a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  jengu: ["ghost", {A: "#cfe0f0", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  coralwyrm: ["serpent", {A: "#3a7a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  sirenqueen: ["ghost", {A: "#cfe0f0", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  ghostcaptain: ["humanoid", {A: "#7a6a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  basilisk: ["serpent", {A: "#3a7a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  wyvern: ["dragon", {A: "#5a3a3a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  golemprague: ["humanoid", {A: "#7a6a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  draugr: ["humanoid", {A: "#7a6a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  strigoi: ["humanoid", {A: "#7a6a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  lamia: ["serpent", {A: "#3a7a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  fenrirwhelp: ["beast", {A: "#8a6a4a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  tatzelwurm: ["beast", {A: "#8a6a4a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  nachtkrapp: ["winged", {A: "#6a5a8a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  bennu: ["winged", {A: "#6a5a8a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  ammit: ["beast", {A: "#8a6a4a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  sphinx: ["winged", {A: "#6a5a8a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  ghoul: ["humanoid", {A: "#7a6a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  ifrit: ["ghost", {A: "#cfe0f0", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  grootslang: ["serpent", {A: "#3a7a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  impundulu: ["winged", {A: "#6a5a8a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  adze: ["blob", {A: "#ff8a3a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  scarabswarm: ["blob", {A: "#ff8a3a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  jerseydevil: ["winged", {A: "#6a5a8a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  mothman: ["winged", {A: "#6a5a8a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  hodag: ["beast", {A: "#8a6a4a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  ahuizotl: ["beast", {A: "#8a6a4a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  cadejo: ["beast", {A: "#8a6a4a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  encantado: ["serpent", {A: "#3a7a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  mapinguari: ["beast", {A: "#8a6a4a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  mokelembembe: ["serpent", {A: "#3a7a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}],
  yaramayhawho: ["humanoid", {A: "#7a6a5a", B: "#3a3a44", E: "#ffd23f", W: "#ffffff"}]});
Object.assign(LORE, {"diwata": "A guardian spirit of forests and mountains in Philippine belief. She rewards those who respect the land and punishes those who take too much from it.", "santelmo": "A floating ball of fire seen over Philippine fields and seas at night, said to be the soul of someone who drowned or died in the wild.", "berberoka": "A swamp giant from northern Luzon that drinks up a river to strand the fish, then swallows the people who come to gather them.", "bungisngis": "A one-eyed giant of Philippine tales with tusks and a laugh that never stops. Strong but easily tricked.", "amomongo": "A shaggy ape-like creature from Negros with long nails, blamed for raids on livestock at night.", "minokawa": "A giant bird of Bagobo myth with steel feathers and mirror eyes, said to swallow the moon. People shout to make it spit the moon back out.", "sarimanok": "The rainbow-feathered legendary bird of the Maranao people, a sign of good fortune, often shown with a fish in its beak.", "nuno": "The old man of the anthill. Filipinos say 'tabi tabi po' when passing a mound, or he may curse you with swelling or pain.", "mambabarang": "A sorcerer of Visayan belief who sends insects to torment a victim, often beetles kept in a bamboo tube.", "bakeneko": "In Japanese folklore a cat that lives long enough can become a bakeneko, walking on two legs, carrying lanterns and taking human shape.", "nue": "A chimera of Japanese legend with a monkey's face, a tiger's body and a snake for a tail, said to bring illness. The archer Minamoto no Yorimasa shot one down.", "kamaitachi": "Weasels riding a whirlwind with sickle-like claws. The cuts they leave appear suddenly and painlessly.", "nurikabe": "An invisible wall that blocks travellers at night. Tapping its lower edge with a stick is said to make it vanish.", "hitotsume": "A little one-eyed boy in a monk's robe who scares people and then runs off. Mostly harmless.", "gashadokuro": "A giant skeleton formed from the bones of those who starved or fell in battle. The rattle of its teeth is the only warning.", "haetae": "The lion-dog guardian of Korean tradition, a judge of right and wrong and a protector against fire. Statues of it guard Seoul's palaces.", "pixiu": "A winged lion of Chinese lore said to eat gold and silver and keep it, a charm for wealth.", "qilin": "A gentle scaled creature of Chinese legend with a single horn and flames, said to appear when a wise ruler is born.", "lavagolem": "Molten rock that has learned to stand. It cools a little with every step and grows angrier as it does.", "magmasalamander": "Old alchemists believed salamanders lived in fire. This one lives in lava and leaves glowing footprints.", "ashwraith": "Smoke and embers in the shape of a person, drifting over burnt ground where something was lost.", "obsidiandrake": "A dragon with scales of black volcanic glass. Its cracks glow when it breathes.", "emberimp": "A tiny flame devil that sets things alight for fun and giggles at the smoke.", "sanddjinn": "A spirit of the dunes, wrapped in a whirl of sand and gold. It grants nothing for free.", "dunescorpion": "A scorpion as big as a cart, waiting under the sand for the ground to tremble.", "mirageserpent": "A snake you can see through, born of the heat haze. Where it seems to be is never where it is.", "glassgolem": "Sand fused by lightning into a body of glass. It shatters, then pulls itself together again.", "selkie": "A seal that can shed its skin to walk on land as a person, from Scottish and Irish tales. Whoever hides the skin keeps the selkie.", "grindylow": "A water imp of English folklore with long fingers that pulls children into ponds who stray too near.", "nuckelavee": "The most feared demon of Orkney, a skinless horse and rider in one that rises from the sea. It cannot cross fresh running water.", "umibozu": "A huge dark head that rises from calm seas at night in Japanese tales and asks sailors for a barrel. Give it one without a bottom.", "isonade": "A great shark-like sea monster from western Japan that hooks boats and sailors with its barbed tail fin.", "jengu": "Water spirits of the Sawa peoples of Cameroon, with long hair and gap teeth, who bring good fortune and cure illness.", "coralwyrm": "A sea serpent that has slept so long on the reef that coral has grown all over it.", "sirenqueen": "The queen of the sirens, whose song can turn a whole fleet onto the rocks at once.", "ghostcaptain": "The captain of a ship that never reached port, still sailing in the fog with his lantern lit.", "basilisk": "The king of serpents in European legend, whose gaze could kill. Only the crowing of a rooster or a weasel could stop it.", "wyvern": "A two-legged dragon of British heraldry, smaller than the great dragons but quicker to anger.", "golemprague": "In legend Rabbi Loew made a man of clay to protect the Jewish quarter of Prague, bringing it to life with a holy word.", "draugr": "An undead warrior of Norse sagas who guards his burial mound and its treasure, strong as a bull and cold as the grave.", "strigoi": "A restless dead spirit of Romanian folklore that rises at night, one of the roots of the modern vampire story.", "lamia": "In Greek myth a queen turned into a snake-tailed monster, later a bogey to frighten children.", "fenrirwhelp": "A pup of the wolf of Norse myth whom the gods bound with a magic chain. It is already far too big.", "tatzelwurm": "A cat-faced lizard of the Alps, reported by mountain folk for centuries and never caught.", "nachtkrapp": "The night raven of German folklore, said to carry off children who will not go to bed.", "bennu": "The heron of ancient Egyptian belief tied to the sun and to rebirth, often seen as a root of the phoenix legend.", "ammit": "The Devourer of the Dead in Egyptian myth, part crocodile, part lion, part hippo, waiting to eat the hearts of the unworthy.", "sphinx": "A winged lion with a human face. In Greek myth the Sphinx asked a riddle and devoured all who answered wrongly.", "ghoul": "A desert spirit of Arabian folklore that lures travellers and haunts graveyards.", "ifrit": "A powerful fire spirit from Arabian tales, proud and dangerous, made of smokeless flame.", "grootslang": "A huge elephant-headed serpent said to live in a bottomless cave in South Africa, guarding diamonds.", "impundulu": "The lightning bird of Zulu and Xhosa folklore, whose wings cause thunder. It can take the form of a man.", "adze": "A spirit of the Ewe people that flies as a firefly and turns into a shadowy figure.", "scarabswarm": "Sacred beetles of Egypt, symbols of the rising sun. A swarm of them is another matter.", "jerseydevil": "A hooved, bat-winged creature said to roam the Pine Barrens of New Jersey since the 1700s.", "mothman": "A winged figure with glowing red eyes reported around Point Pleasant, West Virginia, in 1966 and 1967.", "hodag": "A horned, spiky beast of Wisconsin lumberjack tales, famously a hoax, now the town of Rhinelander's mascot.", "ahuizotl": "An Aztec water creature like a dog with a hand at the end of its tail, which it uses to drag people underwater.", "cadejo": "In Central American folklore a big black dog with glowing eyes follows people walking at night. A white one protects them.", "encantado": "A river dolphin of the Amazon that comes ashore as a handsome man in a white hat to dance at parties.", "mapinguari": "A giant one-eyed creature of the Amazon with a mouth in its belly, sometimes thought to be a memory of ground sloths.", "mokelembembe": "A long-necked river beast said to live in the Congo basin, 'the one who stops the flow of rivers'.", "yaramayhawho": "A small red figure from Aboriginal Australian stories that lives in fig trees and drops onto travellers."});
