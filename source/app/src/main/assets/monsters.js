"use strict";
/* Monsters in HD-2D pixels: 11 body shapes on a 16 by 16 plan, each monster in its own colours.
   A main colour, B second colour, C glow, E eye, W white (teeth, claws, wings), K outline. */
var SHAPES = {
  beast: [
    "................",
    "...........K.K..",
    "..........KAKAK.",
    ".........KAAAAAK",
    "........KAAEAAWK",
    ".KK.....KAAAAAKK",
    "KAAKKKKKKAAAAK..",
    "KAAAAAAAAAAAK...",
    ".KAAAAAAAAAAK...",
    ".KABBBBBBBAAK...",
    "..KAAKKKKAAK....",
    "..KAK....KAK....",
    "..KAK....KAK....",
    "..KWK....KWK....",
    "..KK.....KK.....",
    "................"],
  winged: [
    "................",
    "KK............KK",
    "KWKK........KKWK",
    "KWWWK..KK..KWWWK",
    ".KWWWKKAAKKWWWK.",
    ".KWWWKAAAAKWWWK.",
    "..KWWKAEEAKWWK..",
    "...KKKAAAAKKK...",
    ".....KBBBBK.....",
    ".....KAAAAK.....",
    ".....KBBBBK.....",
    "......KAAK......",
    ".......KK.......",
    "................",
    "................",
    "................"],
  tree: [
    "....KKK..KKK....",
    "..KKBBBKKBBBKK..",
    ".KBBBBBBBBBBBBK.",
    "KBBBBBBBBBBBBBBK",
    "KBBBKBBBBBBKBBBK",
    ".KKKAKKKKKKAKKK.",
    "..KWAAAAAAAAWK..",
    "...KACAAAACAK...",
    "...KAAAAAAAAK...",
    "...KAAKKKKAAK...",
    "...KAAAAAAAAK...",
    "..KAAAAAAAAAAK..",
    ".KAAKAAAAAAKAAK.",
    "KAAK.KAAAAK.KAAK",
    "KKK..KKKKKK..KKK",
    "................"],
  blob: [
    "................",
    "................",
    "................",
    "......KKKK......",
    "....KKCCAAKK....",
    "...KCCAAAAAAK...",
    "..KAAAAAAAAAAK..",
    "..KAAEAAAAEAAK..",
    "..KAAEAAAAEAAK..",
    ".KAAAAAAAAAAAAK.",
    ".KAAAAWWWWAAAAK.",
    ".KABBBBBBBBBBAK.",
    "..KKKKKKKKKKKK..",
    "................",
    "................",
    "................"],
  humanoid: [
    "................",
    ".....KKKKKK.....",
    "....KAAAAAAK....",
    "....KAEAAEAK....",
    "....KAAWWAAK....",
    ".....KAAAAK.....",
    "....KBBBBBBK..KK",
    "...KABBBBBBAKKWK",
    "...KABBBBBBAKWK.",
    "...KAKBBBBKAKK..",
    "....KBBBBBBK....",
    "....KBBKKBBK....",
    "....KAAK.KAAK...",
    "....KAAK.KAAK...",
    "....KKKK.KKKK...",
    "................"],
  ghost: [
    "................",
    "......KKKK......",
    "....KKAAAAKK....",
    "...KAAAAAAAAK...",
    "..KAAAAAAAAAAK..",
    "..KAAEEAAEEAAK..",
    "..KAAEEAAEEAAK..",
    "..KAAAAAAAAAAK..",
    ".KWAAAAKKAAAAWK.",
    ".KAAAAAKKAAAAAK.",
    "..KAAAAAAAAAAK..",
    "..KAAAAAAAAAAK..",
    "..KABAAABAAABK..",
    "..KK.KAK.KAK.K..",
    "......K...K.....",
    "................"],
  crab: [
    "................",
    "................",
    ".KK..........KK.",
    "KWWK........KWWK",
    "KWAK..E..E..KAWK",
    ".KAK..K..K..KAK.",
    "..KAKKAAAAKKAK..",
    "...KAAAAAAAAK...",
    "..KAABAAAABAAK..",
    "..KAAAAAAAAAAK..",
    "...KAAAAAAAAK...",
    "..KAKKKKKKKKAK..",
    ".KAK.K.KK.K.KAK.",
    ".KK..K.KK.K..KK.",
    "................",
    "................"],
  octopus: [
    "................",
    ".....KKKKKK.....",
    "....KAAAAAAK....",
    "...KAABAABAAK...",
    "...KAAAAAAAAK...",
    "...KAEEAAEEAK...",
    "...KAAAAAAAAK...",
    "....KAAAAAAK....",
    "..KKAKAKKAKAKK..",
    ".KAAKAKAAKAKAAK.",
    ".KAK.KAKKAK.KAK.",
    ".KBK.KAK.KAKKBK.",
    "KAK..KBK..KAKK..",
    "KK...KK....KK...",
    "................",
    "................"],
  jelly: [
    "................",
    "......KKKK......",
    "....KKCCAAKK....",
    "...KCAAAAAAAK...",
    "..KAAAAAAAAAAK..",
    "..KAAEAAAAEAAK..",
    "..KBBBBBBBBBBK..",
    "...KKKKKKKKKK...",
    "...KBK.KBK.KBK..",
    "....KBK.KBK.KB..",
    "...KBK.KBK.KBK..",
    "....KBK.KBK.K...",
    "...KBK..KBK.....",
    "....K....K......",
    "................",
    "................"],
  serpent: [
    "................",
    "........KKKK....",
    ".......KAAAAK...",
    "......KAEAAWWK..",
    "......KAAAAKK...",
    "......KAAK......",
    ".......KAAK.....",
    "...KKKKKAAK.....",
    "..KAAAAAAAK.....",
    ".KAABBBBBK......",
    ".KAAKKKKK..KK...",
    ".KAAAAAKKKKAAK..",
    "..KBBBBAAAAAAK..",
    "...KKKKBBBBBK...",
    ".......KKKKK....",
    "................"],
  dragon: [
    "K.............K.",
    "KK....KKKK...KWK",
    "KWK..KAAAAK.KWWK",
    "KWWKKAEAAAWKWWWK",
    "KWWWKAAAAWWKWWWK",
    ".KWWWKAAKKKWWWK.",
    "..KWWKAAAKWWWK..",
    "...KKAAAAAKKK...",
    "...KABBBBAAK....",
    "..KAABBBBAAAK...",
    "..KAABBBBAAAAK..",
    "...KAAAAAAAKAAK.",
    "...KAK..KAK.KAAK",
    "...KWK..KWK..KAK",
    "...KK...KK....KK",
    "................"]};
var MONSTER_LOOK = {
  wolf: ["beast", {A: "#7d8597", B: "#c9ced8", E: "#ffd23f", W: "#ffffff"}],
  boar: ["beast", {A: "#7a4a2a", B: "#a87a52", E: "#ff3b30", W: "#f3e7c9"}],
  bee: ["winged", {A: "#ffcc33", B: "#3a2f1a", E: "#1a1a1a", W: "#dff4ff"}],
  treant: ["tree", {A: "#6b4a2b", B: "#3f8f3f", C: "#ffd23f", W: "#2b1b0e"}],
  sprite: ["blob", {A: "#9fe9ff", B: "#e6fbff", C: "#ffffff", E: "#2a4b8f", W: "#2a4b8f"}],
  goblin: ["humanoid", {A: "#4caf50", B: "#6b4a2b", E: "#ff3b30", W: "#f5f5dc"}],
  rat: ["beast", {A: "#8a8a8a", B: "#d9b3b3", E: "#ff3b30", W: "#ffffff"}],
  bandit: ["humanoid", {A: "#c68642", B: "#2b2b33", E: "#1a1a1a", W: "#c9d1d9"}],
  ogre: ["humanoid", {A: "#7fa05a", B: "#5a3a1a", E: "#ffd23f", W: "#f5f5dc"}],
  ghost: ["ghost", {A: "#e8f1ff", B: "#b7c6e6", E: "#1d1a2e", W: "#c4b5fd"}],
  skeleton: ["humanoid", {A: "#e8e2d0", B: "#bdb39a", E: "#ff3b30", W: "#3a3328"}],
  bat: ["winged", {A: "#4a3a6b", B: "#2b2040", E: "#ff3b30", W: "#6b5a8f"}],
  crab: ["crab", {A: "#d9472b", B: "#f08a5d", E: "#1a1a1a", W: "#f5d0c0"}],
  octo: ["octopus", {A: "#c2417e", B: "#f06aa8", E: "#ffffff"}],
  jelly: ["jelly", {A: "#a78bfa", B: "#e9d5ff", C: "#ffffff", E: "#3b0764"}],
  serpent: ["serpent", {A: "#2a9d8f", B: "#e9c46a", E: "#ffd23f", W: "#ffffff"}],
  dragon: ["dragon", {A: "#c0392b", B: "#f1c40f", E: "#ffd23f", W: "#e8784a"}],
  kraken: ["octopus", {A: "#5b2a86", B: "#9b59b6", E: "#7dffea"}],
  lich: ["humanoid", {A: "#cfd8dc", B: "#3b2a5a", E: "#7dfcff", W: "#7dfcff"}],
  titan: ["humanoid", {A: "#8d8d8d", B: "#4d5656", E: "#ff6a2a", W: "#ffb070"}]};

/** Paints a 16 by 16 plan at 32 by 32 in HD-2D light: lit edges top left, shade bottom right, coloured outlines, eye shine. */
function paintHD(cv, grid, col, flip) {
  var at = function (x, y) { return y < 0 || y > 15 || x < 0 || x > 15 ? "." : grid[y][x]; };
  var solid = function (ch) { return ch !== "." && ch !== "K"; };
  cv.width = cv.height = 32;
  var g = cv.getContext("2d");
  g.clearRect(0, 0, 32, 32);
  var px = function (x, y, c) { g.fillStyle = c; g.fillRect(flip ? 31 - x : x, y, 1, 1); };
  for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) {
    var ch = grid[y][x];
    if (ch === "." || (ch !== "K" && !col[ch])) continue;
    if (ch === "K") {
      var nb = [at(x + 1, y), at(x - 1, y), at(x, y + 1), at(x, y - 1)].filter(function (c) { return solid(c) && col[c]; })[0];
      var o = nb ? mix(col[nb], .3) : "#17141f";
      px(x * 2, y * 2, o); px(x * 2 + 1, y * 2, o); px(x * 2, y * 2 + 1, o); px(x * 2 + 1, y * 2 + 1, o);
      continue;
    }
    var base = col[ch];
    if (ch === "E") { px(x * 2, y * 2, "#ffffff"); px(x * 2 + 1, y * 2, base); px(x * 2, y * 2 + 1, base); px(x * 2 + 1, y * 2 + 1, mix(base, .7)); continue; }
    var up = at(x, y - 1) !== ch, left = at(x - 1, y) !== ch, down = at(x, y + 1) !== ch, right = at(x + 1, y) !== ch;
    var light = ch === "C" || ch === "W" ? mix(base, 1.6, [255, 255, 255]) : mix(base, 1.28), dark = mix(base, .72), deep = mix(base, .55);
    px(x * 2, y * 2, up || left ? light : base);
    px(x * 2 + 1, y * 2, up ? (right ? base : light) : right ? dark : base);
    px(x * 2, y * 2 + 1, down && !left ? dark : base);
    px(x * 2 + 1, y * 2 + 1, down || right ? (down && right ? deep : dark) : base);
  }
  return cv;
}
function monsterCanvas(id) {
  var m = MONSTER_LOOK[id] || MONSTER_LOOK.wolf;
  return paintHD(document.createElement("canvas"), SHAPES[m[0]].map(function (r) { return r.split(""); }), m[1], false);
}

// ---------- legends of each land ----------
Object.assign(MONSTER_LOOK, {
  tikbalang: ["beast", {A: "#3b2a1e", B: "#6b4a2b", E: "#ff3b30", W: "#d9c7a0"}],
  aswang: ["beast", {A: "#2b2233", B: "#5a4a66", E: "#ff2a2a", W: "#ffffff"}],
  manananggal: ["winged", {A: "#b5654a", B: "#7a1d1d", E: "#ff2a2a", W: "#5a2a3a"}],
  kapre: ["tree", {A: "#3a2a1a", B: "#2f5a2a", C: "#ff7a2a", W: "#1a120a"}],
  tiyanak: ["blob", {A: "#e0b090", B: "#c08060", C: "#ffe0c0", E: "#ff2a2a", W: "#ffffff"}],
  duwende: ["humanoid", {A: "#e0b090", B: "#c0392b", E: "#1a1a1a", W: "#ffffff"}],
  sirena: ["serpent", {A: "#2ab3a3", B: "#f5c6a0", E: "#2a4b8f", W: "#ffffff"}],
  bakunawa: ["dragon", {A: "#2a5aa0", B: "#8fe3ff", E: "#fff36b", W: "#5ab0ff"}],
  kappa: ["humanoid", {A: "#5aa05a", B: "#3a7a5a", E: "#ffd23f", W: "#c9e6a0"}],
  kitsune: ["beast", {A: "#f08a2a", B: "#ffffff", E: "#ffd23f", W: "#ffffff"}],
  oni: ["humanoid", {A: "#d9472b", B: "#2b2b33", E: "#ffd23f", W: "#f5f5dc"}],
  yukionna: ["ghost", {A: "#eaf6ff", B: "#9fd3ff", E: "#2a4b8f", W: "#c9ecff"}],
  tengu: ["winged", {A: "#c0392b", B: "#2b2b33", E: "#ffd23f", W: "#3a3a44"}],
  jiangshi: ["humanoid", {A: "#9fb7a8", B: "#2b3a6b", E: "#ff3b30", W: "#ffd23f"}],
  nian: ["beast", {A: "#d9472b", B: "#ffd23f", E: "#ffffff", W: "#ffd23f"}],
  dokkaebi: ["humanoid", {A: "#3a6fb6", B: "#c0392b", E: "#ffd23f", W: "#f5f5dc"}],
  gumiho: ["beast", {A: "#f5f5f5", B: "#ffb0c8", E: "#ff3b30", W: "#ffd0e0"}],
  pontianak: ["ghost", {A: "#f5f5f5", B: "#c0392b", E: "#ff2a2a", W: "#2b2b33"}],
  banshee: ["ghost", {A: "#c9e6d0", B: "#7a9a8a", E: "#1d1a2e", W: "#a0d0b0"}],
  leprechaun: ["humanoid", {A: "#f0c8a0", B: "#2a8a3a", E: "#1a1a1a", W: "#ffd23f"}],
  kelpie: ["beast", {A: "#1f5a5a", B: "#3a8a8a", E: "#9fffe0", W: "#c9ffef"}],
  nessie: ["serpent", {A: "#2a6a4a", B: "#7fb07f", E: "#ffd23f", W: "#ffffff"}],
  troll: ["humanoid", {A: "#7a8a6a", B: "#4a3a2a", E: "#ffd23f", W: "#c9c0a0"}],
  krampus: ["humanoid", {A: "#2b1a1a", B: "#7a1d1d", E: "#ffd23f", W: "#c9a07a"}],
  minotaur: ["beast", {A: "#5a3a2a", B: "#8a5a3a", E: "#ff3b30", W: "#f3e7c9"}],
  cyclops: ["humanoid", {A: "#c9a07a", B: "#6b4a2b", E: "#ff3b30", W: "#ffffff"}],
  chupacabra: ["beast", {A: "#6a7a5a", B: "#9aa08a", E: "#ff3b30", W: "#ffffff"}],
  llorona: ["ghost", {A: "#f5f5f5", B: "#9a9aaa", E: "#2a2a5a", W: "#c9d1e9"}],
  bigfoot: ["humanoid", {A: "#5a3a2a", B: "#7a5a3a", E: "#1a1a1a", W: "#d9c7a0"}],
  wendigo: ["humanoid", {A: "#d9d0c0", B: "#5a4a3a", E: "#7dfcff", W: "#c9b08a"}],
  mummy: ["humanoid", {A: "#d9c7a0", B: "#b8a580", E: "#ff3b30", W: "#8a7a5a"}]});

/** Rare monsters wear different colours; ultra rare ones are golden. */
function variantColors(col, v) {
  if (!v) return col;
  var out = {};
  Object.keys(col).forEach(function (k) {
    var c = rgb(col[k]), r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    if (v === 2) { // gold, keeping light and dark
      var l = (r * .3 + g * .59 + b * .11);
      out[k] = "rgb(" + Math.round(90 + l * 165) + "," + Math.round(60 + l * 160) + "," + Math.round(10 + l * 90) + ")";
    } else { // turn the hue by 150 degrees
      var mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, l2 = (mx + mn) / 2, d = mx - mn, s2 = d === 0 ? 0 : d / (1 - Math.abs(2 * l2 - 1));
      if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h = (h * 60 + 150 + 360) % 360;
      var C = (1 - Math.abs(2 * l2 - 1)) * s2, X = C * (1 - Math.abs((h / 60) % 2 - 1)), m = l2 - C / 2, rr, gg, bb;
      if (h < 60) { rr = C; gg = X; bb = 0; } else if (h < 120) { rr = X; gg = C; bb = 0; } else if (h < 180) { rr = 0; gg = C; bb = X; }
      else if (h < 240) { rr = 0; gg = X; bb = C; } else if (h < 300) { rr = X; gg = 0; bb = C; } else { rr = C; gg = 0; bb = X; }
      out[k] = "rgb(" + Math.round((rr + m) * 255) + "," + Math.round((gg + m) * 255) + "," + Math.round((bb + m) * 255) + ")";
    }
  });
  return out;
}
monsterCanvas = function (id, v) {
  var m = MONSTER_LOOK[id] || MONSTER_LOOK.wolf;
  var cv = paintHD(document.createElement("canvas"), SHAPES[m[0]].map(function (r) { return r.split(""); }), variantColors(m[1], v || 0), false);
  if (v) cv.className = v === 2 ? "ultra" : "rare";
  return cv;
};

// ---------- what monsters can do in battle ----------
Object.assign(MONSTER_LOOK, { // v0.13 (drawn from the Kenney 1-Bit Pack in art.js; the slimes are animated)
  slime: ["blob", {A: "#4fc46a", B: "#2f8a44", E: "#10261a", W: "#e8fff0"}], gleam: ["blob", {A: "#cfd8e3", B: "#8a97a8", E: "#1a1f29", W: "#ffffff"}],
  shriek: ["tree", {A: "#7fae3a", B: "#e86a9a", E: "#ff3b30", W: "#fff"}], tortoise: ["beast", {A: "#5f8a3c", B: "#a9874f", E: "#ffd23f", W: "#fff"}],
  hawk: ["winged", {A: "#3a6fd8", B: "#fff36b", E: "#ffd23f", W: "#fff"}], golem: ["humanoid", {A: "#8d8f97", B: "#5f6068", E: "#5ad0ff", W: "#fff"}],
  cockatrice: ["winged", {A: "#e0a23a", B: "#c0392b", E: "#9b59b6", W: "#fff"}], mimic: ["blob", {A: "#b8743a", B: "#e8c33a", E: "#ff3b30", W: "#fff"}],
  imp: ["humanoid", {A: "#c0392b", B: "#5a1a1a", E: "#ffd23f", W: "#fff"}], armor: ["humanoid", {A: "#9aa6b8", B: "#4a5568", E: "#ff5a3a", W: "#fff"}],
  bomb: ["blob", {A: "#3a3a44", B: "#ff7a2a", E: "#ffd23f", W: "#fff"}], ratking: ["beast", {A: "#7a6a5a", B: "#e8c33a", E: "#ff3b30", W: "#fff"}],
  wraith: ["ghost", {A: "#4a3a6a", B: "#9d7bd8", E: "#7dffb0", W: "#fff"}], mirror: ["ghost", {A: "#bfe3ff", B: "#7aa6d8", E: "#1a2a44", W: "#fff"}],
  lantern: ["ghost", {A: "#ffb84a", B: "#ff6a2a", E: "#fff4b0", W: "#fff"}], boneknight: ["humanoid", {A: "#e8e2d0", B: "#5a5f6b", E: "#ff3b30", W: "#fff"}],
  angler: ["octopus", {A: "#2f4f7a", B: "#fff36b", E: "#fff36b", W: "#fff"}], frostjelly: ["jelly", {A: "#8fe3ff", B: "#e8f8ff", E: "#2a5a8a", W: "#fff"}],
  hydra: ["serpent", {A: "#3a8a5a", B: "#a8d86a", E: "#ff3b30", W: "#fff"}], chimera: ["dragon", {A: "#c98a3a", B: "#7a4a9a", E: "#ff3b30", W: "#fff"}]});
var ABIL = {
  beast: [["Bite", "hit", null, 1.3], ["Howl", "buff", "atk", 1.4]],
  winged: [["Dive", "hit", null, 1.3], ["Sting", "poison", null, 1.0]],
  tree: [["Root Snare", "hit", null, 1.2, "all"], ["Regrow", "heal", null, .25]],
  blob: [["Splash", "magic", "ice", 1.2], ["Glimmer", "magic", "light", 1.3]],
  humanoid: [["Bash", "hit", null, 1.4], ["War Cry", "buff", "atk", 1.4]],
  ghost: [["Curse", "magic", "dark", 1.4], ["Wail", "magic", "dark", .9, "all"]],
  crab: [["Pinch", "hit", null, 1.5], ["Shell Up", "buff", "def", 1.6]],
  octopus: [["Ink", "magic", "dark", 1.1, "all"], ["Squeeze", "hit", null, 1.4]],
  jelly: [["Shock", "magic", "thunder", 1.4], ["Sting", "poison", null, 1.0]],
  serpent: [["Venom Fang", "poison", null, 1.2], ["Tidal Coil", "magic", "ice", 1.3]],
  dragon: [["Fire Breath", "magic", "fire", 1.2, "all"], ["Tail Swipe", "hit", null, 1.1, "all"]]};
var ABIL_OWN = { // a few legends with their own tricks
  aswang: [["Shadow Leap", "hit", null, 1.6], ["Feed", "drain", null, 1.2]],
  manananggal: [["Split Flight", "hit", null, 1.5], ["Blood Drain", "drain", null, 1.3]],
  tikbalang: [["Trickster Path", "magic", "wind", 1.3, "all"], ["Kick", "hit", null, 1.6]],
  kapre: [["Smoke Cloud", "magic", "dark", 1.0, "all"], ["Giant Fist", "hit", null, 1.7]],
  tiyanak: [["Cry", "magic", "dark", 1.0, "all"], ["Bite", "drain", null, 1.2]],
  sirena: [["Siren Song", "magic", "light", 1.0, "all"], ["Riptide", "magic", "ice", 1.4]],
  bakunawa: [["Swallow the Moon", "magic", "dark", 1.3, "all"], ["Tidal Wave", "magic", "ice", 1.2, "all"]],
  kitsune: [["Foxfire", "magic", "fire", 1.5], ["Illusion", "buff", "spd", 1.5]],
  yukionna: [["Frozen Breath", "magic", "ice", 1.3, "all"]], oni: [["Iron Club", "hit", null, 1.8]],
  krampus: [["Chains", "hit", null, 1.3, "all"]], banshee: [["Keening", "magic", "dark", 1.2, "all"]],
  nessie: [["Loch Wave", "magic", "ice", 1.2, "all"]], wendigo: [["Hunger", "drain", null, 1.5]],
  llorona: [["Lament", "magic", "dark", 1.2, "all"]], troll: [["Boulder", "hit", null, 1.8]]};
function abilities(id) { return ABIL_OWN[id] || ABIL[(MONSTER_LOOK[id] || MONSTER_LOOK.wolf)[0]] || []; }

// The Kenney art replaces the hand-drawn shapes once art.js is loaded (it is loaded before this file).
if (window.artMonster) monsterCanvas = artMonster;
// battles and cards show the slimes moving
function monsterLive(id, v, size) { return window.MON_SPR && MON_SPR[id] ? artMonster(id, v, size || 52) : monsterCanvas(id, v); }

/** Shiny monsters: other colours and a sparkle. Works on any monster picture, rare or not. */
function shinyIt(cv, on) {
  if (!on || !cv || !cv.style) return cv;
  cv.style.filter = (cv.style.filter ? cv.style.filter + " " : "") + "hue-rotate(200deg) saturate(1.6) brightness(1.08)";
  cv.classList.add("shiny");
  return cv;
}
function monPrefix(v, shiny) { return (shiny ? "Shiny " : "") + (v === 2 ? "Ultra " : v === 1 ? "Rare " : ""); }

// ---------- v0.15: more monsters, and legends of six more lands ----------
Object.assign(MONSTER_LOOK, {
  spider: ["crab", {A: "#3a3346", B: "#7a2f8f", E: "#ff4d4d", W: "#c9c2d6"}], webqueen: ["crab", {A: "#2a1f3a", B: "#d9d0e9", E: "#ff2a6d", W: "#ffffff"}],
  beetle: ["crab", {A: "#2f5d4a", B: "#9ad1b8", E: "#ffe14d", W: "#d9f2e6"}], harpy: ["winged", {A: "#a0623a", B: "#e9c79a", E: "#ffde59", W: "#f5e6cc"}],
  orc: ["humanoid", {A: "#4f7a3a", B: "#8a5a2a", E: "#ff3b30", W: "#d9c7a0"}], wisp: ["ghost", {A: "#7dfcff", B: "#2a7bd6", E: "#ffffff", W: "#e0ffff"}],
  wight: ["ghost", {A: "#8a9a8a", B: "#3a4a3a", E: "#7dff6b", W: "#cfd9cf"}], necro: ["humanoid", {A: "#3a2a4a", B: "#9a7ad6", E: "#7dff6b", W: "#e0d6f0"}],
  gargoyle: ["winged", {A: "#6f7377", B: "#43464a", E: "#ff8a3d", W: "#a9adb1"}], cultist: ["humanoid", {A: "#7a1f2a", B: "#2a1416", E: "#ffde59", W: "#e9c7a0"}],
  kobold: ["beast", {A: "#b3542a", B: "#e9a06a", E: "#fff36b", W: "#f5d6b8"}], drowned: ["ghost", {A: "#3a6f7a", B: "#1f3a42", E: "#7dfcff", W: "#a9d6dc"}],
  rakshasa: ["humanoid", {A: "#d97a1f", B: "#2a1a0e", E: "#ffde59", W: "#ffe9c7"}], naga: ["serpent", {A: "#2a8f6f", B: "#d9c75a", E: "#ff3b30", W: "#e9f5d6"}],
  garuda: ["winged", {A: "#e0a020", B: "#c0392b", E: "#ffffff", W: "#fff1c2"}], krasue: ["ghost", {A: "#f0e0d0", B: "#c0392b", E: "#2a1a1a", W: "#ffffff"}],
  babayaga: ["humanoid", {A: "#5a4a3a", B: "#9a8a6a", E: "#7dff6b", W: "#d9cfc0"}], domovoi: ["humanoid", {A: "#8a6a4a", B: "#d9c7a0", E: "#ffde59", W: "#f5ead6"}],
  curupira: ["humanoid", {A: "#2f8f3a", B: "#ff6a1f", E: "#fff36b", W: "#e9f5d6"}], boitata: ["serpent", {A: "#ff6a1f", B: "#ffd23f", E: "#ffffff", W: "#fff1c2"}],
  bunyip: ["dragon", {A: "#3a4a2a", B: "#6f7a4a", E: "#ff3b30", W: "#c9cfa9"}], yowie: ["humanoid", {A: "#6a4a2a", B: "#a07a4a", E: "#1a1a1a", W: "#d9c7a0"}],
  tarasque: ["dragon", {A: "#5a7a3a", B: "#c9a96a", E: "#ff3b30", W: "#e9dcc0"}], lougarou: ["beast", {A: "#4a4a52", B: "#8a8a96", E: "#ffde59", W: "#d0d0d9"}]});
Object.assign(ABIL_OWN, {
  spider: [["Venom Bite", "poison", null, 1.2], ["Leap", "hit", null, 1.4]], webqueen: [["Silk Storm", "magic", "dark", 1.0, "all"], ["Venom Bite", "poison", null, 1.3]],
  beetle: [["Horn Charge", "hit", null, 1.6], ["Harden", "buff", "def", 1.6]], harpy: [["Talon Dive", "hit", null, 1.4], ["Gale", "magic", "wind", 1.0, "all"]],
  orc: [["Cleaver", "hit", null, 1.7], ["Roar", "buff", "atk", 1.4]], wisp: [["Lure Light", "magic", "light", 1.2], ["Fade", "buff", "spd", 1.6]],
  wight: [["Grave Touch", "drain", null, 1.3], ["Chill", "magic", "ice", 1.2]], necro: [["Bone Spear", "magic", "dark", 1.5], ["Dark Pact", "heal", null, .25]],
  gargoyle: [["Stone Claw", "hit", null, 1.5], ["Stone Skin", "buff", "def", 1.8]], cultist: [["Hex", "magic", "dark", 1.3], ["Dark Rite", "buff", "mag", 1.4]],
  kobold: [["Stab", "hit", null, 1.3], ["Sling", "hit", null, 1.0, "all"]], drowned: [["Undertow", "drain", null, 1.2], ["Brine", "magic", "ice", 1.0, "all"]],
  rakshasa: [["Shapeshift", "buff", "atk", 1.5], ["Tiger Claw", "hit", null, 1.7]], naga: [["Coil", "hit", null, 1.5], ["Monsoon", "magic", "ice", 1.2, "all"]],
  garuda: [["Sun Wings", "magic", "fire", 1.3, "all"], ["Talon", "hit", null, 1.6]], krasue: [["Floating Glow", "magic", "light", 1.2, "all"], ["Feed", "drain", null, 1.4]],
  babayaga: [["Hut on Chicken Legs", "hit", null, 1.6, "all"], ["Witch's Brew", "poison", null, 1.3]], domovoi: [["Hearth Fire", "magic", "fire", 1.3], ["Household Ward", "buff", "def", 1.5]],
  curupira: [["Backward Tracks", "magic", "wind", 1.2, "all"], ["Forest Fury", "hit", null, 1.5]], boitata: [["Fire Serpent", "magic", "fire", 1.6], ["Blinding Glow", "magic", "light", 1.0, "all"]],
  bunyip: [["Swamp Roar", "magic", "dark", 1.1, "all"], ["Drag Under", "hit", null, 1.7]], yowie: [["Crushing Hug", "hit", null, 1.8], ["Bush Howl", "buff", "atk", 1.4]],
  tarasque: [["Six-Leg Stomp", "hit", null, 1.3, "all"], ["Shell Wall", "buff", "def", 1.7]], lougarou: [["Moon Fang", "drain", null, 1.4], ["Night Howl", "buff", "atk", 1.5]]});
