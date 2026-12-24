"use strict";
/* Kenney art (CC0, kenney.nl): Roguelike Characters for heroes, 1-Bit Pack for monsters and icons,
   Tiny Town for shops. Everything is painted through one HD-2D pass: light from the top left, soft shade,
   outlines in a dark shade of the colour beside them. Drawing waits until the sheets have loaded. */
var ART = {sheets: {}, waiting: [], ready: false};
(function load() {
  var names = {onebit: "art/onebit.png", chars: "art/chars.png", town: "art/town.png", dungeon: "art/dungeon.png", raven: "art/raven.png",
    slime: "art/spr/slime.png", srw: "art/srw.png", npc: "art/npc.png", gear: "art/gear.png", guns: "art/guns.png", snow: "art/snow.png", hex: "art/hex.png", hexterrain: "art/hexterrain.png", props3d: "art/props3d.png", mountains3d: "art/mountains3d.png", owhouses: "art/owhouses.png", owhouses2: "art/owhouses2.png"}, left = Object.keys(names).length + 1;
  var done = function () { if (--left === 0) { ART.ready = true; var w = ART.waiting; ART.waiting = []; w.forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", done); else done(); // the colour helpers in game.js are loaded by then
  Object.keys(names).forEach(function (k) {
    var im = new Image();
    im.onload = im.onerror = function () {
      if (im.naturalWidth) {
        var c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
        c.getContext("2d").drawImage(im, 0, 0);
        ART.sheets[k] = c.getContext("2d");
      }
      done();
    };
    im.src = names[k];
  });
})();
function whenArt(f) { if (ART.ready) f(); else ART.waiting.push(f); }

/** One 16 by 16 tile's pixels: [r, g, b, a] each, or null. sheet: onebit (49 across), chars (54 across, 1 px gaps), town and dungeon (12 across). */
function tilePx(sheet, i) {
  var g = ART.sheets[sheet]; if (!g) return null;
  var cols = sheet === "onebit" ? 49 : sheet === "chars" ? 54 : 12, gap = sheet === "chars" ? 1 : 0;
  var x = (i % cols) * (16 + gap), y = Math.floor(i / cols) * (16 + gap), d = g.getImageData(x, y, 16, 16).data, out = [];
  for (var p = 0; p < 256; p++) out.push(d[p * 4 + 3] > 40 ? [d[p * 4], d[p * 4 + 1], d[p * 4 + 2], d[p * 4 + 3]] : null);
  return out;
}
function toHex(c) { return "#" + ((1 << 24) + (c[0] << 16) + (c[1] << 8) + c[2]).toString(16).slice(1); }
/** Recolours a pixel by its lightness onto a new colour, so shading inside the art is kept. */
function tint(c, hex) {
  var t = rgb(hex), l = (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255, k = .45 + l * .9;
  return [Math.min(255, Math.round(t[0] * k)), Math.min(255, Math.round(t[1] * k)), Math.min(255, Math.round(t[2] * k)), 255];
}

/**
 * The HD-2D painter for any pixel art: px is n*n of [r,g,b,a] or null. Adds an outline ring around the shape,
 * then paints every pixel as 2 by 2 with lit and shaded edges. Returns a canvas of (n+2)*2 pixels.
 */
function paintPx(px, n, cv) {
  var m = n + 2, at = function (x, y) { return x < 1 || y < 1 || x > n || y > n ? null : px[(y - 1) * n + (x - 1)]; };
  var same = function (a, b) { return a && b && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 30; };
  cv = cv || document.createElement("canvas");
  cv.width = cv.height = m * 2;
  var g = cv.getContext("2d"), put = function (x, y, c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  for (var y = 0; y < m; y++) for (var x = 0; x < m; x++) {
    var c = at(x, y);
    if (!c) { // the outline: a deep shade of the colour beside it
      var nb = at(x + 1, y) || at(x - 1, y) || at(x, y + 1) || at(x, y - 1);
      if (nb) { var o = mix(toHex(nb), .28); put(x * 2, y * 2, o); put(x * 2 + 1, y * 2, o); put(x * 2, y * 2 + 1, o); put(x * 2 + 1, y * 2 + 1, o); }
      continue;
    }
    var base = toHex(c), up = !same(at(x, y - 1), c), left = !same(at(x - 1, y), c), down = !same(at(x, y + 1), c), right = !same(at(x + 1, y), c);
    var lit = mix(base, 1.25), dark = mix(base, .74), deep = mix(base, .58);
    put(x * 2, y * 2, up || left ? lit : base);
    put(x * 2 + 1, y * 2, up ? (right ? base : lit) : right ? dark : base);
    put(x * 2, y * 2 + 1, down && !left ? dark : base);
    put(x * 2 + 1, y * 2 + 1, down || right ? (down && right ? deep : dark) : base);
  }
  return cv;
}
/** A canvas that is painted as soon as the art has loaded. */
function later(paint, size) {
  var cv = document.createElement("canvas"); cv.width = cv.height = size || 36;
  whenArt(function () { paint(cv); });
  return cv;
}

// ---------- heroes from the Roguelike Characters layers ----------
var BODY_T = [0, 54, 108, 162];                 // skin: light, tan, brown, deep
var HAIR_T = [19, 20, 22, 74, null];            // short, long, beard, braids, none (a hood or hat)
var JOB_T = { // shirt (tinted with the outfit colour), hat, weapon by type, shield
  warrior: {shirt: 226, hat: 28, shield: 36}, mage: {shirt: 14, hat: 462}, thief: {shirt: 9, hat: 406}, cleric: {shirt: 16, hat: 244, shield: 39}};
var ARM_T = {sword: 368, axe: 50, spear: 45, dagger: 422, bow: 52, staff: 42, fist: null};
function artHero(cv, look, job, wtype) {
  look = look || {};
  cv.width = cv.height = 36;
  whenArt(function () {
    var px = tilePx("chars", BODY_T[look.skin || 0]);
    if (!px) return;
    var lay = function (i, recolor) {
      if (i == null) return;
      var t = tilePx("chars", i);
      t.forEach(function (c, k) { if (c) px[k] = recolor ? tint(c, recolor) : c; });
    };
    var j = JOB_T[job] || JOB_T.warrior;
    lay(3);                                              // trousers and boots
    lay(j.shirt, job === "warrior" ? null : OUTC[look.oc || 0]);
    if (job === "warrior") lay(j.shirt, null);
    var hair = HAIR_T[look.hair || 0];
    lay(hair, HAIRC[look.hc || 0]);
    if (hair == null || job === "mage") lay(j.hat, job === "mage" ? OUTC[look.oc || 0] : null);
    if (j.shield) lay(j.shield);
    lay(ARM_T[wtype]);
    paintPx(px, 16, cv);
  });
  return cv;
}

// ---------- monsters from the 1-Bit Pack, painted in their own colours ----------
var MON_T = {
  wolf: 374, boar: 372, bee: 271, treant: 102, sprite: 419, goblin: 466, rat: 423, bandit: 470, ogre: 325, ghost: 416, skeleton: 323,
  bat: 418, crab: 269, octo: 417, jelly: 322, serpent: 420, dragon: 421, kraken: 417, lich: 175, titan: 324,
  tikbalang: 371, aswang: 374, manananggal: 465, kapre: 325, tiyanak: 177, duwende: 129, sirena: 472, bakunawa: 420,
  kappa: 319, kitsune: 373, oni: 125, yukionna: 472, tengu: 369, jiangshi: 321, nian: 422, dokkaebi: 124, gumiho: 373,
  pontianak: 472, banshee: 416, leprechaun: 129, kelpie: 371, nessie: 420, troll: 178, krampus: 125, minotaur: 370,
  cyclops: 324, chupacabra: 423, llorona: 472, bigfoot: 367, wendigo: 126, mummy: 471,
  shriek: 99, tortoise: 103, hawk: 369, golem: 324, cockatrice: 368, mimic: 390, imp: 467, armor: 27, bomb: 486, ratking: 423,
  wraith: 318, mirror: 472, lantern: 739, boneknight: 28, angler: 1043, frostjelly: 320, hydra: 420, chimera: 422,
  spider: 273, webqueen: 272, beetle: 275, harpy: 276, orc: 171, wisp: 274, wight: 220, necro: 224, gargoyle: 123, cultist: 122, kobold: 127, drowned: 468,
  rakshasa: 173, naga: 420, garuda: 369, krasue: 465, babayaga: 176, domovoi: 128, curupira: 174, boitata: 420, bunyip: 421, yowie: 367, tarasque: 421, lougarou: 374};
var MON_SPR = {slime: "slime", gleam: "slime"}; // animated monsters
/** CSS colour shift for animated monsters: rare blue, ultra gold, the Gleam Slime silver. */
function sprTint(id, v) {
  var t = id === "gleam" ? "grayscale(1) brightness(1.5) contrast(1.3)" : "";
  if (v === 1) t += " hue-rotate(160deg) saturate(1.4)"; else if (v === 2) t += " sepia(1) saturate(3) hue-rotate(-12deg) brightness(1.2)";
  return t.trim();
}
/** The silhouette in the monster's main colour; its enclosed gaps (eyes, markings) in the second colour. */
function monsterPx(id, v) {
  var raw = tilePx("onebit", MON_T[id] != null ? MON_T[id] : 374); if (!raw) return null;
  var look = MONSTER_LOOK[id] || MONSTER_LOOK.wolf, col = variantColors(look[1], v || 0);
  var outside = new Array(256).fill(false), stack = [];
  for (var e = 0; e < 16; e++) [e, 240 + e, e * 16, e * 16 + 15].forEach(function (k) { if (!raw[k]) stack.push(k); });
  while (stack.length) {
    var k = stack.pop(); if (outside[k] || raw[k]) continue; outside[k] = true;
    var x = k % 16, y = k >> 4;
    if (x > 0) stack.push(k - 1); if (x < 15) stack.push(k + 1); if (y > 0) stack.push(k - 16); if (y < 15) stack.push(k + 16);
  }
  var A = rgb(col.A), Bc = rgb(col.B || col.A), Ec = rgb(col.E || "#ffffff");
  return raw.map(function (c, k) {
    if (c) return [A[0], A[1], A[2], 255];
    if (outside[k]) return null;
    var y = k >> 4; return y < 8 ? [Ec[0], Ec[1], Ec[2], 255] : [Bc[0], Bc[1], Bc[2], 255]; // eyes up top, markings below
  });
}
function artMonster(id, v, live) {
  if (MON_SPR[id]) {
    var sc;
    if (live) sc = sprCanvas(MON_SPR[id], live, false);
    else { sc = document.createElement("canvas"); sc.width = sc.height = SPR[MON_SPR[id]].w; whenArt(function () { var g = ART.sheets[MON_SPR[id]]; if (g) sc.getContext("2d").drawImage(g.canvas, 0, 0, SPR[MON_SPR[id]].w, SPR[MON_SPR[id]].w, 0, 0, SPR[MON_SPR[id]].w, SPR[MON_SPR[id]].w); }); }
    sc.style.filter = sprTint(id, v); if (v) sc.classList.add(v === 2 ? "ultra" : "rare");
    return sc;
  }
  var cv = document.createElement("canvas"); cv.width = cv.height = 36;
  if (v) cv.className = v === 2 ? "ultra" : "rare";
  whenArt(function () { var px = monsterPx(id, v); if (px) paintPx(px, 16, cv); });
  return cv;
};

// ---------- icons from the 1-Bit Pack, in colour, instead of emoji ----------
var ICO = {
  sword: [376, "#d6dde4"], axe: [429, "#d6dde4"], spear: [180, "#d6dde4"], dagger: [327, "#d6dde4"], bow: [282, null], staff: [229, "#c08a4a"], fist: [90, null],
  fire: [505, null], ice: [616, "#8fe3ff"], thunder: [615, "#fff36b"], wind: [568, "#9dffb0"], light: [617, "#fff4b0"], dark: [564, "#b07bff"],
  coin: [188, null], heart: [529, null], potion: [578, "#ff5a5a"], ether: [578, null], phoenix: [866, "#ff9a3a"], lure: [817, null], seal: [804, null],
  tome: [290, null], armor: [86, null], shield: [184, null], helmet: [33, "#d6dde4"], crown: [141, null], skull: [622, null], trophy: [824, "#ffd23f"],
  friends: [828, null], person: [827, null], gear: [829, null], house: [825, null], scroll: [768, null], spirit: [419, "#c8b8ff"], close: [677, null],
  full: [830, null], unfull: [831, null], tag: [293, null], sword2: [377, "#d6dde4"], key: [572, null], gem: [523, null], tree: [101, null],
  bus: [95, "#e8c33a"], moon: [564, "#c8b8ff"], sun: [566, "#ffd23f"], pear: [916, null], tower: [1023, "#d6dde4"], pot: [671, null],
  no: [1066, null], warn: [1064, null], star: [617, "#ffd23f"], pin: [576, "#ff5a5a"], check: [1056, null], lock: [240, "#e8c33a"], camera: [826, null],
  list: [769, null], bag: [242, null], hourglass: [627, null]};
/** An icon as a small canvas: ico("fire"), or ico("sword", 24) for its size in CSS pixels. */
function ico(name, size) {
  var d = ICO[name] || ICO.star, cv = document.createElement("canvas");
  cv.width = cv.height = 16; cv.className = "ico"; if (size) { cv.style.width = cv.style.height = size + "px"; }
  whenArt(function () {
    var px = tilePx("onebit", d[0]); if (!px) return;
    var g = cv.getContext("2d"), img = g.createImageData(16, 16);
    px.forEach(function (c, k) { if (!c) return; var t = d[1] ? tint(c, d[1]) : c; img.data.set([t[0], t[1], t[2], 255], k * 4); });
    g.putImageData(img, 0, 0);
  });
  return cv;
}
/** A button or label with an icon in front: icoText("fire", "Fire") as a fragment. */
function icoText(name, text) { var s = document.createElement("span"); s.className = "icot"; s.append(ico(name), document.createTextNode(text)); return s; }

// ---------- shops as Tiny Town buildings ----------
var SHOP_T = {arms: [67, 85], tomes: [63, 89], items: [67, 84], all: [63, 86]}; // roof, front
function shopCanvas(kind) {
  var cv = document.createElement("canvas"); cv.width = 32; cv.height = 64; cv.className = "shopart";
  whenArt(function () {
    var t = SHOP_T[kind] || SHOP_T.all, g = cv.getContext("2d"), s = ART.sheets.town; if (!s) return;
    g.imageSmoothingEnabled = false;
    [t[0], t[1]].forEach(function (i, k) { g.drawImage(s.canvas, (i % 12) * 16, Math.floor(i / 12) * 16, 16, 16, 0, k * 32, 32, 32); });
  });
  return cv;
}

/** A map place icon (themes.js POI: tile numbers) drawn in one colour onto a 2D context at x, y, size s. */
function drawTile(g, sheet, i, x, y, s, colour) {
  var px = tilePx(sheet, i); if (!px) return false;
  var c = colour ? rgb(colour) : null, d = g.createImageData(16, 16);
  px.forEach(function (p, k) { if (p) d.data.set(c ? [c[0], c[1], c[2], 255] : [p[0], p[1], p[2], 255], k * 4); });
  var t = document.createElement("canvas"); t.width = t.height = 16; t.getContext("2d").putImageData(d, 0, 0);
  g.imageSmoothingEnabled = false; g.drawImage(t, x, y, s, s); return true;
}
/** A place icon as a canvas, for lists and cards. */
function placeIco(tile, colour, size) {
  var cv = document.createElement("canvas"); cv.width = cv.height = 16; cv.className = "ico";
  if (size) cv.style.width = cv.style.height = size + "px";
  whenArt(function () { drawTile(cv.getContext("2d"), "onebit", tile, 0, 0, 16, colour); });
  return cv;
}

// ---------- icons from the Raven Fantasy Icons pack (32 px, in colour) for gear, items and statuses ----------
var RAVEN = {"w_bsword": 0, "w_isword": 1, "w_ksword": 2, "w_fsword": 3, "w_haxe": 4, "w_baxe": 5, "w_taxe": 6, "w_wspear": 7, "w_ispear": 8, "w_fspear": 9, "w_rdagger": 10, "w_sdagger": 11, "w_adagger": 12, "w_sbow": 13, "w_lbow": 14, "w_wbow": 15, "w_ostaff": 16, "w_cstaff": 17, "w_hrod": 18, "w_sstaff": 19, "a_cloth": 20, "a_leather": 21, "a_robe": 22, "a_chain": 23, "a_blessed": 24, "a_plate": 25, "tome": 26, "tome_fire": 27, "tome_wind": 28, "i_potion": 29, "i_ether": 30, "i_phoenix": 31, "i_lure": 32, "i_seal": 33, "i_remedy": 34, "heart": 35, "shield": 36, "luck": 37, "st_sleep": 38, "st_poison": 39, "st_stun": 40, "st_freeze": 41, "st_blind": 42, "st_silence": 43, "st_burn": 44, "skull": 45, "chest": 46, "star": 47, "trophy": 48, "bag": 49, "gem": 50, "lovers": 51, "sword": 52, "i_hipotion": 53, "i_megapotion": 54, "i_hiether": 55, "i_elixir": 56, "i_megalixir": 57, "i_spirit": 58, "i_smoke": 59, "i_bomb": 60, "i_icecrystal": 61, "i_thunderstone": 62, "i_holywater": 63, "i_tonic": 64, "i_ironskin": 65, "i_dragonfire": 66, "i_starfall": 67, "m_gel": 68, "m_fang": 69, "m_feather": 70, "m_bone": 71, "m_ore": 72, "m_ecto": 73, "m_scale": 74, "m_crystal": 75, "m_dust": 76, "m_heart": 77, "m_dragon": 78, "m_star": 79, "m_plume": 80, "w_mythril": 81, "w_excal": 82, "w_titanaxe": 83, "w_gungnir": 84, "w_kunai": 85, "w_moonbow": 86, "w_archstaff": 87, "w_yggdrasil": 88, "a_mythril": 89, "a_dragon": 90, "a_celestial": 91, "t_tree": 92, "asc": 93, "dex": 94, "hammer": 96, "hammer_g": 97, "hammer_b": 98, "whip": 99, "whip_r": 100, "whip_b": 101, "fist": 102, "fist_g": 103, "fist_b": 104, "gun": 105, "gun_g": 106, "gun_b": 107};
/** A Raven icon by name (art/raven.png), or null when there is none. */
/** v0.15 things borrow the icon of a close relative, tinted so they can be told apart. */
var RAVEN_ALIAS = {i_twilure: ["i_lure", "hue-rotate(230deg) saturate(1.5)"], i_seal2: ["i_seal", "hue-rotate(150deg)"], i_seal3: ["i_seal", "hue-rotate(260deg) saturate(1.6)"], i_seal4: ["i_seal", "sepia(1) saturate(3) hue-rotate(-12deg) brightness(1.2)"],
  i_xpotion: ["i_megapotion", "hue-rotate(40deg)"], i_turbo: ["i_hiether", "hue-rotate(60deg)"], i_galegem: ["i_thunderstone", "hue-rotate(90deg)"], i_shadoworb: ["i_bomb", "hue-rotate(220deg) brightness(.8)"],
  i_focus: ["i_tonic", "hue-rotate(200deg)"], i_herodrink: ["i_tonic", "hue-rotate(320deg)"], i_barrier: ["i_ironskin", "hue-rotate(180deg)"],
  m_silk: ["m_gel", "grayscale(1) brightness(1.6)"], m_feather2: ["m_plume", "hue-rotate(330deg) saturate(1.8)"],
  w_rapier: ["w_isword", "brightness(1.25)"], w_masamune: ["w_mythril", "hue-rotate(90deg)"], w_waraxe: ["w_baxe", "brightness(.85)"], w_trident: ["w_fspear", "hue-rotate(30deg)"],
  w_viper: ["w_adagger", "hue-rotate(90deg)"], w_hunterbow: ["w_sbow", "brightness(1.15)"], w_flamerod: ["w_cstaff", "hue-rotate(160deg) saturate(1.5)"], w_ragnarok: ["w_titanaxe", "hue-rotate(330deg) saturate(1.6)"],
  a_scale: ["a_chain", "hue-rotate(120deg)"], a_shadow: ["a_leather", "brightness(.6)"], a_genji: ["a_plate", "hue-rotate(300deg) saturate(1.4)"]};
/** v0.45: item icons drawn for this game (Gemini), one PNG per item in items2/, for things the Raven pack has none for. */
var ITEM2 = {t_fireball: 1, t_blizzard: 1, t_bolt: 1, t_gale: 1, t_cure: 1, t_haste: 1, t_barrier: 1, t_drain: 1, t_holy: 1, t_shadow: 1, t_purify: 1, t_flare: 1, t_firestorm: 1, t_frostnova: 1, t_glacier: 1, t_chainbolt: 1, t_judgebolt: 1, t_cyclone: 1, t_razorwind: 1, t_radiance: 1, t_darkpulse: 1, t_sleep: 1, t_slow: 1, t_silence: 1, t_blind: 1, t_protect: 1, t_berserk: 1, t_raise: 1, t_curaga: 1, t_meteor: 1, t_conduct: 1, t_weaken: 1, t_tempest: 1, t_regen: 1, t_smoke: 1, t_mark: 1, t_shuriken: 1, t_taunt: 1, t_crossslash: 1, t_spearwall: 1, t_breaker: 1, t_ironwill: 1, t_finisher: 1, i_mscroll: 1, hammer: 1, whip: 1, fist: 1, gun: 1, x_copper: 1, x_charm: 1, x_beads: 1, x_band: 1, x_feather: 1, x_amulet: 1, x_bracer: 1, x_heart: 1, x_anting: 1, x_magatama: 1, x_evileye: 1, x_brisingamen: 1, x_draupnir: 1, x_lens: 1, x_silverring: 1, x_leatherwrap: 1, x_pendantvigor: 1, x_bellanklet: 1, x_scarab: 1, x_quillbrooch: 1, x_emberring: 1, x_frostring: 1, x_stormring: 1, x_galering: 1, x_salamander: 1, x_selkie: 1, x_grounding: 1, x_hawkeye: 1, x_spurs: 1, x_thornband: 1, x_vampfang: 1, x_aegis: 1, x_hourglass: 1, x_sunstone: 1, x_nightstone: 1, x_mutya: 1, x_omamori: 1, x_tumbaga: 1, x_hamsa: 1, x_scarabgold: 1, x_gungnirtip: 1, x_megingjord: 1, x_andvaranaut: 1, x_cintamani: 1, i_ricecake: 1, i_adobo: 1, i_halohalo: 1, i_tea: 1, i_frostbomb: 1, i_sparkbomb: 1, i_holybomb: 1, i_venomvial: 1, i_speedberry: 1, i_giantsalt: 1, i_tauntbell: 1};
var ITEM2_TINT = {i_bell: ["i_tauntbell", "sepia(1) saturate(2.4) hue-rotate(230deg) brightness(1.1)"], hammer_g: ["hammer", "sepia(1) saturate(3) hue-rotate(5deg) brightness(1.15)"], hammer_b: ["hammer", "hue-rotate(190deg) saturate(1.4)"],
  whip_r: ["whip", "hue-rotate(330deg) saturate(1.6)"], whip_b: ["whip", "hue-rotate(190deg) saturate(1.4)"], fist_g: ["fist", "sepia(1) saturate(3) hue-rotate(5deg) brightness(1.15)"],
  fist_b: ["fist", "hue-rotate(190deg) saturate(1.4)"], gun_g: ["gun", "sepia(1) saturate(3) hue-rotate(5deg) brightness(1.15)"], gun_b: ["gun", "hue-rotate(190deg) saturate(1.4)"]};
function rico2(name, size) {
  var tn = ITEM2_TINT[name], id = tn ? tn[0] : name; if (!ITEM2[id]) return null;
  var cv = document.createElement("canvas"); cv.width = cv.height = 32; cv.className = "ico rv"; if (size) cv.style.width = cv.style.height = size + "px"; if (tn) cv.style.filter = tn[1];
  var im = new Image(); im.onload = function () { var g = cv.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0, 32, 32); }; im.src = "items2/" + id + ".png";
  return cv;
}
var RAVEN_CELLS = 96; // art/raven.png holds 16 x 6 icons: a number past that would draw nothing
function rico(name, size) {
  var r2 = rico2(name, size); if (r2) return r2;
  if (RAVEN[name] != null && RAVEN[name] >= RAVEN_CELLS) return null; // past the sheet: let the caller use its fallback icon
  var al = RAVEN[name] == null && RAVEN_ALIAS[name];
  if (al) { var c2 = rico(al[0], size); if (c2) c2.style.filter = ((c2.style.filter || "") + " " + (al[1] || "")).trim(); return c2; } // v0.45: tints add up
  if (RAVEN[name] == null) return null;
  var cv = document.createElement("canvas"); cv.width = cv.height = 32; cv.className = "ico rv";
  if (size) cv.style.width = cv.style.height = size + "px";
  whenArt(function () { var g = ART.sheets.raven; if (!g) return; var k = RAVEN[name]; cv.getContext("2d").drawImage(g.canvas, (k % 16) * 32, Math.floor(k / 16) * 32, 32, 32, 0, 0, 32, 32); });
  return cv;
}
/** Gear and items: the Raven icon when there is one, else the Kenney one. */
function gearIco(id, fallback, size) { return rico(id, size) || ico(fallback, size); }

// ---------- animated characters: Minifolks villagers, the soldier and the slime ----------
var V5 = {idle: [0, 4], walk: [1, 6], cast: [2, 3], attack: [2, 3], hurt: [3, 3], death: [4, 4]};
var A6 = {idle: [0, 6], walk: [1, 8], attack: [2, 8], cast: [3, 8], hurt: [4, 4], death: [5, 10]};
// w: the frame (cropped tight to the figure); ch: how tall the figure stands in it. Sizes asked for are the figure's height
// on screen, so every character, from Kenney's to the Minifolks, comes out the same size.
var SPR = {
  soldier: {w: 30, ch: 19, rows: A6}, slime: {w: 24, ch: 11, rows: A6},
  oldman: {w: 20, ch: 12, rows: V5}, oldwoman: {w: 20, ch: 14, rows: V5}, princess: {w: 20, ch: 14, rows: V5}, queen: {w: 20, ch: 14, rows: V5},
  nobleman: {w: 20, ch: 14, rows: V5}, noblewoman: {w: 20, ch: 14, rows: V5}, villagerman: {w: 20, ch: 13, rows: V5}, villagerwoman: {w: 20, ch: 14, rows: V5},
  peasant: {w: 26, ch: 14, rows: {idle: [0, 4], walk: [1, 6], cast: [2, 3], attack: [3, 6], hurt: [4, 3], death: [5, 4]}},
  worker: {w: 23, ch: 13, rows: {idle: [0, 4], walk: [1, 6], cast: [2, 3], attack: [4, 5], hurt: [5, 3], death: [6, 4]}}};
/** Canvas size in CSS pixels for a figure `tall` pixels high. */
function sprPx(name, tall) { var d = SPR[name]; return Math.round(d.w * (tall || 64) / d.ch); }
var SPR_LIVE = [];
/** An animated sprite, its figure `tall` CSS pixels high. play(cv, "attack") runs a move once, then goes back to idle. */
function sprCanvas(name, tall, flip) {
  var d = SPR[name], cv = document.createElement("canvas"), px = sprPx(name, tall);
  cv.width = cv.height = d.w; cv.className = "spr"; cv.dataset.spr = name; cv.style.width = cv.style.height = px + "px";
  cv.style.margin = "0 " + Math.min(0, (64 - px) / 2) + "px"; // a wide canvas spills over evenly instead of pushing its neighbours
  if (flip) cv.style.transform = "scaleX(-1)";
  cv._a = "idle"; cv._f = 0; cv._loop = true; cv._t = Date.now();
  SPR_LIVE.push(cv);
  whenArt(function () { sprDraw(cv); });
  return cv;
}
/** The first frame of a sprite, still (for lists). */
function sprStill(name, tall) {
  var d = SPR[name], cv = document.createElement("canvas"); cv.width = cv.height = d.w; cv.className = "sprs";
  var px = sprPx(name, tall); cv.style.width = cv.style.height = px + "px"; cv.style.imageRendering = "pixelated";
  cv.style.margin = Math.min(0, (tall * 1.15 - px) / 2) + "px"; // keeps the space a figure of this height needs
  whenArt(function () { var g = ART.sheets[name]; if (g) cv.getContext("2d").drawImage(g.canvas, 0, 0, d.w, d.w, 0, 0, d.w, d.w); });
  return cv;
}
function sprDraw(cv) {
  var d = SPR[cv.dataset.spr], g = ART.sheets[cv.dataset.spr]; if (!g) return;
  var r = d.rows[cv._a] || d.rows.idle, x = cv.getContext("2d");
  x.clearRect(0, 0, d.w, d.w); x.imageSmoothingEnabled = false;
  x.drawImage(g.canvas, (cv._f % r[1]) * d.w, r[0] * d.w, d.w, d.w, 0, 0, d.w, d.w);
}
function sprPlay(cv, a, hold) { if (!cv || !SPR[cv.dataset.spr]) return; cv._a = SPR[cv.dataset.spr].rows[a] ? a : "idle"; cv._f = 0; cv._loop = a === "idle" || a === "walk"; cv._hold = !!hold; sprDraw(cv); }
setInterval(function () {
  if (!ART.ready) return;
  var now = Date.now();
  SPR_LIVE = SPR_LIVE.filter(function (cv) { return cv.isConnected || (!cv._seen && now - cv._t < 3000); });
  SPR_LIVE.forEach(function (cv) {
    if (!cv.isConnected) return; cv._seen = true;
    var r = SPR[cv.dataset.spr].rows[cv._a] || [0, 1];
    if (cv._f + 1 >= r[1] && !cv._loop) { if (cv._hold) return; cv._a = "idle"; cv._f = 0; cv._loop = true; }
    else cv._f++;
    sprDraw(cv);
  });
}, 130);

// ---------- effect animations (Free Pixel Effects, Pixel Holy Spell, Will's Pixel Explosions, craftpix slashes and smoke, VFX Free Pack) ----------
var FX = {"fire": {"w": 56, "n": 16}, "ice": {"w": 86, "n": 16}, "dark": {"w": 62, "n": 16}, "heal": {"w": 52, "n": 7}, "buff": {"w": 50, "n": 16}, "shield": {"w": 92, "n": 16}, "magic": {"w": 62, "n": 16}, "phantom": {"w": 80, "n": 16}, "fel": {"w": 74, "n": 16}, "vortex": {"w": 80, "n": 16}, "sun": {"w": 66, "n": 16}, "thunder": {"w": 110, "n": 12}, "wind": {"w": 64, "n": 16}, "ultimate": {"w": 140, "n": 10}, "poison": {"w": 110, "n": 12}, "flameslash": {"w": 110, "n": 12}, "waterslash": {"w": 110, "n": 12}, "smoke": {"w": 110, "n": 10}, "puff": {"w": 120, "n": 8}, "toxic": {"w": 110, "n": 6}, "water": {"w": 52, "n": 9}, "fireball": {"w": 90, "n": 8}, "boom": {"w": 86, "n": 18}, "xboom": {"w": 82, "n": 16}, "bighit": {"w": 130, "n": 6}, "stars": {"w": 80, "n": 16}, "bolt": {"w": 110, "n": 15}, "nova": {"w": 150, "n": 15}, "ring": {"w": 150, "n": 15}, "blood": {"w": 65, "n": 16}, "magma": {"w": 120, "n": 15}, "charge": {"w": 120, "n": 13}, "hit": {"w": 96, "n": 16}, "slash": {"w": 58, "n": 9}, "seal": {"w": 96, "n": 8}, "earth": {"w": 58, "n": 10}, "bloom": {"w": 56, "n": 16}, "frost": {"w": 58, "n": 9}, "flare": {"w": 88, "n": 9}, "light": {"w": 66, "n": 16}};
/** Plays an effect on top of an element: fxPlay(el, "fire", {size: 120, delay: 100, dx: 0, dy: 0, flip: false}). */
function fxPlay(host, name, o) {
  o = o || {}; var d = FX[name]; if (!host || !d) return;
  setTimeout(function () {
    var s = o.size || Math.min(160, Math.max(90, d.w * 1.3)), f = document.createElement("div"), i = 0;
    f.className = "fxs"; f.style.width = f.style.height = s + "px";
    f.style.backgroundImage = "url(art/fx/" + name + ".png)"; f.style.backgroundSize = d.n * s + "px " + s + "px";
    f.style.left = "calc(50% - " + s / 2 + "px + " + (o.dx || 0) + "px)"; f.style.top = "calc(45% - " + s / 2 + "px + " + (o.dy || 0) + "px)";
    if (o.flip) f.style.transform = "scaleX(-1)";
    if (o.rot) f.style.transform = (o.flip ? "scaleX(-1) " : "") + "rotate(" + o.rot + "deg)";
    if (o.blend) f.style.mixBlendMode = o.blend;
    host.append(f);
    var t = setInterval(function () { i++; if (i >= d.n) { clearInterval(t); f.remove(); return; } f.style.backgroundPosition = -i * s + "px 0"; }, o.ms || 55);
  }, o.delay || 0);
}

// ---------- battle backgrounds (craftpix: summer, autumn, desert, nature, ocean and winter packs) ----------
var BG = {
  wild: ["meadow", "pines", "hills", "grove", "field", "sunflowers"], autumn: ["autumn", "oak", "gold", "darkwood"], dusk: ["dusk", "pinksky", "cloudsea"],
  town: ["farm", "field", "sunflowers", "oasis"], sea: ["beach", "bay", "rocks", "sea"], seadusk: ["sunsetsea", "pinksky"], night: ["moonsea", "snow3"],
  spirit: ["darkwood", "storm", "cloudsea", "snow3"], desert: ["oasis", "arch", "dunes", "canyon"], snow: ["snow1", "snow2", "snow3", "snow4"], moor: ["autumn", "darkwood", "peaks"],
  boss: {dragon: "mesa", kraken: "storm", lich: "moonsea", titan: "peaks", chimera: "canyon"}};
var BG_REGION = {EG: "desert", MX: "desert", NO: "snow", DE: "snow", GB: "moor", IE: "moor", RU: "snow", AU: "desert"};
/** The scene for a battle: the area, the time of day, the month, and a legend's homeland. seed keeps it steady for one fight. */
function battleBg(area, foes, seed) {
  var now = new Date(), h = now.getHours(), mo = now.getMonth(), night = h >= 19 || h < 5, eve = h >= 17 && h < 19, list;
  var mons = (window.G && G.cat && G.cat.monsters) || {}, rg = "";
  (foes || []).forEach(function (f) { var m = mons[f.id]; if (m && m.region && !rg) rg = m.region; });
  if (area === "boss") return {img: BG.boss[(foes[0] || {}).id] || "volcano", night: false};
  if (BG_REGION[rg]) list = BG[BG_REGION[rg]];
  else if (area === "sea") list = night ? ["moonsea"] : eve ? BG.seadusk : BG.sea;
  else if (area === "spirit") list = night ? BG.night : BG.spirit;
  else if (area === "town") list = eve ? BG.dusk : BG.town;
  else list = eve ? BG.dusk : mo >= 8 && mo <= 10 ? BG.autumn : BG.wild;
  var k = 0; String(seed || "").split("").forEach(function (ch) { k = (k * 31 + ch.charCodeAt(0)) >>> 0; });
  return {img: list[k % list.length], night: night && area !== "sea" && list !== BG.night};
}

// buttons in the page marked data-ico="name" get their Kenney icon
whenArt(function () { [].forEach.call(document.querySelectorAll("[data-ico]"), function (b) { if (!b.querySelector("canvas.ico")) b.prepend(ico(b.dataset.ico, 24)); }); });

// ---------- top-down characters (Super Retro World character pack by Gif, Noiracide and Romi) ----------
// 32 characters, each 3 frames by 4 directions of 16 x 20: rows down, left, right, up.
var SRW_DIR = {down: 0, left: 1, right: 2, up: 3};
var SRW_JOB = {warrior: 1, mage: 3, thief: 19, cleric: 2};
var SRW_LIVE = [];
/** The top-down character of a look: its own pick, the two digits friends send, or one for the job. */
function srwOf(look, job) {
  look = look || {};
  var n = look.srw || (look.sa != null ? look.sa * 10 + (look.sb || 0) : 0);
  return n >= 1 && n <= 32 ? n : SRW_JOB[job] || 1;
}
/** A top-down character, `tall` CSS pixels high, facing dir. live: it breathes, and walks when told (srwWalk). */
function srwCanvas(n, dir, tall, live) {
  var cv = document.createElement("canvas"); cv.width = 16; cv.height = 20; cv.className = "srw";
  tall = tall || 60; cv.style.width = Math.round(tall * .8) + "px"; cv.style.height = tall + "px"; cv.style.imageRendering = "pixelated";
  cv._n = n; cv._d = SRW_DIR[dir] != null ? SRW_DIR[dir] : dir || 0; cv._f = 1; cv._walk = 0;
  if (live) { SRW_LIVE.push(cv); cv._t = Date.now(); }
  whenArt(function () { srwDraw(cv); });
  return cv;
}
function srwDraw(cv) {
  var g = ART.sheets[cv._sheet || "srw"]; if (!g) return;
  var k = cv._n - 1, x = cv.getContext("2d");
  x.clearRect(0, 0, 16, 20); x.imageSmoothingEnabled = false;
  x.drawImage(g.canvas, (k % 8) * 48 + cv._f * 16, Math.floor(k / 8) * 80 + cv._d * 20, 16, 20, 0, 0, 16, 20);
}
/** Walks in place for ms (an attack, a cast). */
function srwWalk(cv, ms) { if (cv) { cv._walk = Date.now() + (ms || 600); } }
setInterval(function () {
  if (!ART.ready) return;
  var now = Date.now();
  SRW_LIVE = SRW_LIVE.filter(function (cv) { return cv.isConnected || now - cv._t < 3000; });
  SRW_LIVE.forEach(function (cv) {
    if (!cv.isConnected) return;
    var f = cv._walk > now ? [0, 1, 2, 1][Math.floor(now / 120) % 4] : 1;
    if (f !== cv._f) { cv._f = f; srwDraw(cv); }
  });
}, 60);
/** Heroes everywhere are their top-down character now, facing you. */
function artHeroTD(cv, look, job) {
  cv.width = 16; cv.height = 20; cv.className = (cv.className || "") + " srw"; cv._n = srwOf(look, job); cv._d = 0; cv._f = 1;
  cv.style.imageRendering = "pixelated";
  whenArt(function () { srwDraw(cv); });
  return cv;
}

// ---------- the top-down battlefield, laid with Kenney's Tiny Town and Tiny Dungeon tiles ----------
/** Draws the field for an area onto a canvas of w x h CSS pixels (tiles drawn 3x). */
function arenaCanvas(area, foes, seed, w, h, night) {
  var T = 16, Z = 3, cols = Math.max(7, Math.ceil(w / (T * Z))), rows = Math.ceil(h / (T * Z)) + 1;
  var cv = document.createElement("canvas"); cv.width = cols * T; cv.height = rows * T; cv.className = "arena";
  cv.style.width = cols * T * Z + "px"; cv.style.height = rows * T * Z + "px";
  cv.style.left = Math.round((w - cols * T * Z) / 2) + "px"; // centred, so both edges show the same amount
  var r = 0; String(seed || "x").split("").forEach(function (ch) { r = (r * 31 + ch.charCodeAt(0)) >>> 0; });
  var rnd = function () { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; };
  var mons = (window.G && G.cat && G.cat.monsters) || {}, rg = "";
  (foes || []).forEach(function (f) { var m = mons[f.id]; if (m && m.region && !rg) rg = m.region; });
  var mo = new Date().getMonth(), autumn = mo >= 8 && mo <= 10;
  var kind = area === "boss" ? "boss" : BG_REGION[rg] === "desert" ? "desert" : BG_REGION[rg] === "snow" ? "snow" : area;
  whenArt(function () {
    var g = cv.getContext("2d"), town = ART.sheets.town.canvas, dun = ART.sheets.dungeon.canvas;
    g.imageSmoothingEnabled = false;
    var put = function (sheet, i, x, y) { g.drawImage(sheet, (i % 12) * T, Math.floor(i / 12) * T, T, T, x * T, y * T, T, T); };
    var pick = function (a) { return a[Math.floor(rnd() * a.length)]; };
    // whole trees only: a tall tree is two tiles (top over trunk), the rest fit in one
    var gold = autumn || kind === "spirit";
    var tree = function (x, y) {
      var r = rnd();
      if (r < .3 && y + 1 < rows) { put(town, gold ? 3 : 4, x, y); put(town, gold ? 15 : 16, x, y + 1); }
      else put(town, r < .65 ? (gold ? 27 : 28) : r < .9 ? 5 : (gold ? 28 : 27), x, y);
    };
    var x, y;
    // the ground
    for (y = 0; y < rows; y++) for (x = 0; x < cols; x++) {
      if (kind === "boss") put(dun, pick([0, 0, 0, 12, 24, 13]), x, y);
      else if (kind === "desert") put(dun, pick([48, 48, 49, 50, 51, 53]), x, y);
      else if (kind === "town") { // grass all round, and a dirt square with proper grassy borders inside the fence
        var L0 = 2, R0 = cols - 3, T0 = 2;
        if (x < L0 || x > R0 || y < T0) put(town, pick([0, 0, 1, 2]), x, y);
        else put(town, y === T0 ? (x === L0 ? 12 : x === R0 ? 14 : 13) : (x === L0 ? 24 : x === R0 ? 26 : 25), x, y);
      }
      else if (kind === "sea") { if (y < rows * .45) { g.fillStyle = (x + y) % 2 ? "#3d8fd1" : "#3a8acb"; g.fillRect(x * T, y * T, T, T); } else put(dun, pick([48, 49, 50, 51]), x, y); }
      else put(town, pick([0, 0, 1, 1, 2]), x, y);
    }
    // what stands on it, along the edges, leaving the middle clear for the fight
    var edge = function (x, y) { return y === 0 || x === 0 || x === cols - 2 || x === cols - 1; };
    if (kind === "town") { // houses along the top, a fence that joins up, trees outside it
      // proper little houses along the top (two roof rows over a wall with a door), whole trees between them
      var hx = 0;
      while (hx < cols) {
        if (hx + 4 <= cols && rnd() < .8) { g.drawImage(town, rnd() < .6 ? 64 : 0, 64, 64, 48, hx * T, -T, 4 * T, 3 * T); hx += 4; }
        else { tree(hx, 0); hx += 1; }
      }
      for (x = 1; x <= cols - 2; x++) put(town, x === 1 ? 44 : x === cols - 2 ? 46 : 45, x, 1);
      for (y = 2; y < rows; y++) { put(town, 59, 1, y); put(town, 59, cols - 2, y); }
      for (y = 2; y < rows; y += 2) { if (rnd() < .75) tree(0, y); if (rnd() < .75) tree(cols - 1, y); }
    }
    for (y = 0; y < rows; y++) for (x = 0; x < cols; x++) {
      if (kind === "town") break;
      if (!edge(x, y)) { if (rnd() < .05 && kind !== "sea" && kind !== "boss") put(kind === "desert" ? dun : town, kind === "desert" ? 52 : pick([29, 1, 2, 29]), x, y); continue; }
      if (kind === "wild" || kind === "snow") { if (rnd() < .8 && !(y > 0 && ((x + y) % 2))) tree(x, y); }
      else if (kind === "spirit") put(dun, rnd() < .5 ? pick([64, 65]) : 40, x, y);
      else if (kind === "town") { if (y === 0) put(town, x % 4 === 1 ? 85 : pick([72, 73, 75]), x, y); else put(town, pick([45, 57, 69]), x, y); }
      else if (kind === "boss") put(dun, y === 0 && x % 3 === 1 ? 29 : 40, x, y);
      else if (kind === "desert") { if (rnd() < .4) put(town, 27, x, y); }
    }
    if (kind === "sea") { // foam along the shore
      var sy = Math.ceil(rows * .45);
      for (x = 0; x < cols; x++) { g.fillStyle = "#e8f6ff"; g.fillRect(x * T, sy * T - 2, T, 2); if (x % 3 === 0) g.fillRect(x * T + 4, sy * T - 5, 6, 2); }
      for (var k = 0; k < cols * 2; k++) { g.fillStyle = "#9fd3ff"; g.fillRect(Math.floor(rnd() * cols * T), Math.floor(rnd() * sy * T), 4, 1); }
    }
    if (kind === "snow") { g.globalCompositeOperation = "source-atop"; g.fillStyle = "#e8f4ffb0"; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = "source-over"; }
    if (kind === "spirit") { g.fillStyle = "#1a0f3a88"; g.fillRect(0, 0, cv.width, cv.height); }
    if (night) { g.fillStyle = "#0a1030aa"; g.fillRect(0, 0, cv.width, cv.height); }
  });
  return cv;
}

// ---------- v0.49: NPC walkers (art/npc.png, drawn for the game by tools/npc/gen.py; same layout as srw.png) ----------
var NPC_LOOKS = [{n: 1, id: "villager_m", name: "Villager"}, {n: 2, id: "villager_f", name: "Villager"}, {n: 3, id: "farmer", name: "Farmer"}, {n: 4, id: "guard", name: "Town guard"}, {n: 5, id: "merchant", name: "Merchant"}, {n: 6, id: "priest", name: "Priest"}, {n: 7, id: "scholar", name: "Scholar"}, {n: 8, id: "smith", name: "Blacksmith"}, {n: 9, id: "bard", name: "Bard"}, {n: 10, id: "child", name: "Child"}, {n: 11, id: "elder", name: "Elder"}, {n: 12, id: "noble", name: "Noble"}, {n: 13, id: "ranger", name: "Ranger"}, {n: 14, id: "nun", name: "Sister"}, {n: 15, id: "innkeeper", name: "Innkeeper"}, {n: 16, id: "duelist", name: "Card duelist"}, {n: 17, id: "miner", name: "Miner"}, {n: 18, id: "sailor", name: "Sailor"}, {n: 19, id: "monk", name: "Monk"}, {n: 20, id: "witch", name: "Hedge witch"}, {n: 21, id: "knight", name: "Knight"}, {n: 22, id: "courier", name: "Courier"}, {n: 23, id: "chef", name: "Cook"}, {n: 24, id: "gardener", name: "Gardener"}, {n: 25, id: "fisher", name: "Fisher"}, {n: 26, id: "mage_npc", name: "Wandering mage"}, {n: 27, id: "traveler", name: "Traveller"}, {n: 28, id: "dancer", name: "Dancer"}, {n: 29, id: "hunter", name: "Hunter"}, {n: 30, id: "healer", name: "Healer"}, {n: 31, id: "gambler", name: "Card sharp"}, {n: 32, id: "pilgrim", name: "Pilgrim"}, {n: 33, id: "boss_marisol", name: "Marisol of the Tide", boss: true, aura: "#4ae0ff"}, {n: 34, id: "boss_kael", name: "Kael the Ember", boss: true, aura: "#ff7a1a"}, {n: 35, id: "boss_bram", name: "Old Bram", boss: true, aura: "#5aff8a"}, {n: 36, id: "boss_selene", name: "Guildmaster Selene", boss: true, aura: "#e07aff"}];
function npcLook(id) { for (var i = 0; i < NPC_LOOKS.length; i++) if (NPC_LOOKS[i].id === id) return NPC_LOOKS[i]; return null; }
/** An NPC walking sprite: n is 1..NPC_LOOKS.length (or an id from NPC_LOOKS). */
function npcCanvas(n, dir, tall, live) {
  if (typeof n === "string") { var l = npcLook(n); n = l ? l.n : 1; }
  var cv = srwCanvas(n, dir, tall, false), L = NPC_LOOKS[n - 1]; cv._sheet = "npc"; cv.classList.add("npcspr");
  if (L && L.boss) { cv.classList.add("npcboss"); cv.style.setProperty("--aura", L.aura); } // boss duelists glow in their colour
  if (live) { SRW_LIVE.push(cv); cv._t = Date.now(); }
  whenArt(function () { srwDraw(cv); });
  return cv;
}
