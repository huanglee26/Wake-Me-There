"use strict";
/* v0.74 (Chat B): the adventure map in Driftward's look (owner, 26 Dec 2026: "I like the style driftward used";
   chose "Real streets, pixel art").
   The real map's shapes stay: roads, water, coasts, parks, woods, sand and buildings come from the vector tiles. Only
   their look changes: every texture here is drawn in code from Driftward's own palette (huanglee26/Driftward,
   game/engine.js and game/rpg.js): meadow grass with flowers and tufts, deepwood trees, sand and wet sand along the
   water, broken foam on the shore, dirt, cobble and paved roads, and little houses standing on real buildings.
   One art pixel is DW.K css pixels on screen (Driftward draws at a whole number of screen pixels per art pixel too).
   map-sharp.mjs calls dwLook(map, on, tools) from overworldSet; the old look (hex terrain, mountains) stays in the code
   and comes back with localStorage "wmt.owlook" = "classic". */
var DW = {order: [], K: 3, saved: {}, ids: []};
// (saved paint keys are "layer|prop", saved layout keys "layer|L|prop")

function dwOn() { try { return localStorage.getItem("wmt.owlook") !== "classic"; } catch (e) { return true; } }

// ---------- small tools ----------
function dwHash(x, y, k) { var n = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
/** Smooth noise that repeats every p cells, so a texture made from it tiles without seams. */
function dwNoise(x, y, cell, p, k) {
  var gx = x / cell, gy = y / cell, x0 = Math.floor(gx), y0 = Math.floor(gy), u = gx - x0, v = gy - y0;
  var w = function (i, j) { return dwHash(((i % p) + p) % p, ((j % p) + p) % p, k) * 2 - 1; };
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  var a = w(x0, y0), b = w(x0 + 1, y0), c = w(x0, y0 + 1), d = w(x0 + 1, y0 + 1);
  return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
}
function dwRgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function dwCanvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; var g = c.getContext("2d"); g.imageSmoothingEnabled = false; return [c, g]; }
/** Driftward's blob(): a shaded round shape with an outline, used for trees, bushes and rocks. */
function dwBlob(w, h, circles, pal, ol) {
  var r = dwCanvas(w, h), c = r[0], g = r[1], m = new Uint8Array(w * h);
  for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
    var s = -1;
    for (var i = 0; i < circles.length; i++) { var q = circles[i], dx = (x + .5 - q[0]) / q[2], dy = (y + .5 - q[1]) / q[2]; if (dx * dx + dy * dy < 1) s = .5 - dx * .28 - dy * .42; }
    if (s >= 0) { m[y * w + x] = 1; var n = ((x * 7 + y * 13) % 5) / 5 * .16 + ((x + y) & 1) * .06;
      g.fillStyle = pal[Math.max(0, Math.min(pal.length - 1, Math.floor((s + n - .08) * pal.length)))]; g.fillRect(x, y, 1, 1); }
  }
  g.fillStyle = ol;
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (m[y * w + x] && (!x || !y || x === w - 1 || y === h - 1 || !m[y * w + x - 1] || !m[y * w + x + 1] || !m[y * w + x - w] || !m[y * w + x + w])) g.fillRect(x, y, 1, 1);
  return c;
}
function dwStrs(rows, pal) {
  var w = Math.max.apply(null, rows.map(function (r) { return r.length; })), r = dwCanvas(w, rows.length), c = r[0], g = r[1];
  rows.forEach(function (row, y) { for (var x = 0; x < row.length; x++) if (pal[row[x]]) { g.fillStyle = pal[row[x]]; g.fillRect(x, y, 1, 1); } });
  return c;
}

// ---------- Driftward's sprites ----------
var DW_TREE = [
  dwBlob(32, 30, [[16, 18, 11], [9, 17, 8], [23, 17, 8], [16, 10, 9]], ["#2f6b3a", "#3f8542", "#5aa24a", "#86c25a"], "#1f4433"),
  dwBlob(28, 26, [[14, 14, 12], [9, 17, 8], [20, 17, 7]], ["#35703a", "#478c43", "#66ab4c", "#97cb62"], "#1f4433"),
  dwBlob(34, 32, [[17, 20, 11], [9, 19, 9], [25, 19, 9], [17, 11, 10]], ["#235540", "#2f6d47", "#458850", "#69a65b"], "#173830")];
var DW_TRUNK = dwStrs([".obbo.", ".obBo.", ".obbo.", ".obBo.", "obbbbo", "oooooo"], {o: "#3a2536", b: "#7b4b3a", B: "#9a6446"});
var DW_TREE_S = [dwBlob(14, 13, [[7, 8, 6], [4, 8, 4], [10, 8, 4], [7, 4, 4]], ["#2f6b3a", "#3f8542", "#5aa24a", "#86c25a"], "#1f4433"),
  dwBlob(12, 12, [[6, 7, 5], [6, 3, 4]], ["#35703a", "#478c43", "#66ab4c", "#97cb62"], "#1f4433")];
/** A whole tree: trunk under its crown, one sprite, so the two always stay in the right order. */
var DW_TREES = DW_TREE.map(function (t) { var r = dwCanvas(t.width, t.height + 2), g = r[1];
  g.drawImage(DW_TRUNK, Math.floor(t.width / 2) - 3, t.height - 4); g.drawImage(t, 0, 0); return r[0]; });
var DW_TREES_S = DW_TREE_S.map(function (t) { var r = dwCanvas(t.width, t.height + 3), g = r[1];
  g.globalAlpha = .22; g.fillStyle = "#231c3a"; g.fillRect(2, t.height, t.width - 3, 3); g.globalAlpha = 1;
  g.fillStyle = "#3a2536"; g.fillRect(Math.floor(t.width / 2) - 1, t.height - 3, 3, 5); g.fillStyle = "#7b4b3a"; g.fillRect(Math.floor(t.width / 2), t.height - 3, 1, 4);
  g.drawImage(t, 0, 0); return r[0]; });
var DW_BUSH = dwBlob(16, 12, [[5, 7, 5], [11, 7, 5], [8, 5, 5]], ["#3f7f3f", "#58993f", "#80b94f"], "#1f4433");
var DW_ROCK = dwBlob(16, 12, [[8, 7, 7], [4, 8, 4]], ["#5f5969", "#7d7684", "#a19aa1", "#c8c2bd"], "#38313f");
var DW_FLOWER = ["#fff3d6", "#ff8fa3", "#ffd25e", "#b79cff"].map(function (c) { return dwStrs([".a.", "aya", ".a.", ".g.", ".g."], {a: c, y: "#e8973a", g: "#3f7f3f"}); });
var DW_TUFT = (function () { var r = dwCanvas(13, 8), c = r[0], g = r[1];
  [[4, 5], [6, 7], [8, 5]].forEach(function (b) { for (var i = 0; i < b[1]; i++) { g.fillStyle = i > b[1] - 3 ? "#a5d468" : "#4f9140"; g.fillRect(b[0], 7 - i, 1, 1); } }); return c; })();
var DW_ROOF = [["#c4553f", "#9c3b35", "#e07a55"], ["#3f6fa8", "#2f5486", "#5f95c9"], ["#7a5aa0", "#5b417d", "#9b7cc2"], ["#c98f3e", "#9c6a2c", "#e6b45e"], ["#4f8a5a", "#386644", "#73ad72"]];
var DW_WALL = [["#f0e2c4", "#c9b390"], ["#e9d3b0", "#bb9c78"], ["#dfe4ea", "#aab6c4"]];
/* Houses seen from above, as the owner sketched them (26 Dec 2026): mostly roof, with a short front wall and a door at the
   bottom. Six designs, each in several colours, sized to the hero (about 7 x 9 art pixels on the map):
   hut (gable, ridge running back), row (a narrow town house for tight blocks), cottage (bigger gable with tiles and a round window), house (long roof, chimney),
   tower (flat roof, tall front with rows of windows, the only flat-roofed one) and shop (hipped roof, striped awning, a counter). Each has a soft ground shadow. */
var DW_INK = "#2b1f3d";
function dwPaint(w, h, draw) { var r = dwCanvas(w, h + 2), g = r[1], f = function (x, y, a, b, q) { g.fillStyle = q; g.fillRect(x, y, a, b); };
  g.globalAlpha = .22; f(1, h - 1, w - 1, 3, "#231c3a"); g.globalAlpha = 1; draw(f); return r[0]; }
/** Gable roof seen from above: two slopes either side of a ridge running from the front to the back, then the front gable. */
function dwGable(w, h, roof, wall, opt) {
  opt = opt || {};
  return dwPaint(w, h, function (f) {
    var mid = Math.floor(w / 2), front = opt.front || 5, eave = h - 4, peak = eave - front + 1;   // roof to the eaves, wall below
    f(0, 0, w, eave + 1, DW_INK);
    for (var y = 1; y < eave; y++) {
      f(1, y, mid - 1, 1, roof[1]); f(mid, y, w - mid - 1, 1, roof[2]);        // shaded left slope, lit right slope
      if (opt.tiles && y % 2 === 0) for (var x = 1 + (y % 4 ? 1 : 0); x < w - 1; x += 2) if (x !== mid) f(x, y, 1, 1, x < mid ? roof[0] : roof[1]);
    }
    f(mid - 1, 1, 1, eave - 1, DW_INK);                                         // the ridge, running from the back to the gable
    // the gable: a wall triangle cut into the roof's front, its point on the ridge, so the eaves come down at the sides
    for (var i = 0; peak + i < eave; i++) { var hw = Math.min(mid - 1, 1 + i); f(mid - hw - 1, peak + i, hw * 2 + 1, 1, DW_INK); if (i) f(mid - hw, peak + i, hw * 2 - 1, 1, wall[0]); }
    if (opt.window) f(mid - 1, peak + 2, 1, 1, "#ffe08a");
    // the front wall under the eaves, with the door in the middle
    f(1, eave, w - 2, 4, DW_INK); f(2, eave, w - 4, 3, wall[0]); f(2, eave + 2, w - 4, 1, wall[1]);
    f(mid - 2, h - 4, 3, 4, DW_INK); f(mid - 1, h - 3, 1, 3, "#8a5236");
    if (w > 11) [2, w - 4].forEach(function (x) { f(x, eave + 1, 2, 1, "#ffe08a"); });
  });
}
function dwLong(w, h, roof, wall) { // a long roof facing the front: back slope lit, front slope shaded, then the front wall
  return dwPaint(w, h, function (f) {
    var ridge = Math.floor((h - 6) * .45), eave = h - 6;
    f(0, 0, w, eave + 1, DW_INK);
    for (var y = 1; y < eave; y++) f(1, y, w - 2, 1, y < ridge ? roof[2] : y === ridge ? DW_INK : y % 2 ? roof[0] : roof[1]);
    f(w - 5, 0, 3, 3, DW_INK); f(w - 4, 0, 1, 2, "#8a7a80");                   // chimney
    f(1, eave, w - 2, 6, DW_INK); f(2, eave + 1, w - 4, 4, wall[0]); f(2, eave + 4, w - 4, 1, wall[1]);
    var d = Math.floor(w / 2) - 2; f(d, h - 5, 4, 5, DW_INK); f(d + 1, h - 4, 2, 4, "#8a5236"); f(d + 2, h - 2, 1, 1, "#ffd25e");
    [3, w - 6].forEach(function (x) { f(x, eave + 1, 3, 3, DW_INK); f(x + 1, eave + 2, 1, 1, "#ffe08a"); });
  });
}
function dwTower(w, h, wall, cap) { // flat roof on top, a tall front with rows of windows
  return dwPaint(w, h, function (f) {
    f(0, 0, w, h, DW_INK); f(1, 1, w - 2, 3, cap[0]); f(2, 2, w - 4, 1, cap[1]);
    f(1, 4, w - 2, h - 5, wall[0]); f(1, h - 3, w - 2, 2, wall[1]);
    for (var y = 6; y < h - 4; y += 3) for (var x = 2; x < w - 2; x += 3) f(x, y, 2, 2, (x + y) % 4 ? "#ffe08a" : "#5b6b8a");
    var d = Math.floor(w / 2) - 2; f(d, h - 5, 4, 4, DW_INK); f(d + 1, h - 4, 2, 3, "#8a5236");
  });
}
function dwShop(w, h, roof, wall) { // a shop is a house too: a hipped roof, a striped awning, an open counter with goods, a door
  return dwPaint(w, h, function (f) {
    var eave = h - 7;
    for (var y = 0; y <= eave; y++) { var q = Math.max(0, 2 - y); // hipped: the roof narrows to a short ridge at the back
      f(q, y, w - q * 2, 1, DW_INK); if (y && y < eave) f(q + 1, y, w - q * 2 - 2, 1, y < 3 ? roof[2] : y % 2 ? roof[0] : roof[1]); }
    f(1, eave, w - 2, 7, DW_INK); f(2, eave + 3, w - 4, 3, wall[0]); f(2, eave + 5, w - 4, 1, wall[1]);
    for (var x = 1; x < w - 1; x++) { var c = Math.floor((x - 1) / 2) % 2 ? roof[0] : "#fff3d6"; f(x, eave + 1, 1, 2, c); if (x % 2) f(x, eave + 3, 1, 1, c); } // the awning, scalloped
    f(3, eave + 4, 6, 2, "#4a3550"); f(4, eave + 4, 1, 1, "#ffd25e"); f(6, eave + 4, 1, 1, "#e06a5a"); f(7, eave + 5, 1, 1, "#9bd46a"); // the counter and its goods
    f(w - 5, eave + 3, 3, 4, DW_INK); f(w - 4, eave + 4, 1, 3, "#8a5236");
  });
}
function dwHouses() {
  var out = {};
  DW_ROOF.forEach(function (roof, i) {
    out["hut" + i] = dwGable(12, 12, roof, DW_WALL[i % 2], {front: 5});
    out["row" + i] = dwGable(9, 12, roof, DW_WALL[(i + 1) % 2], {front: 5}); // a narrow town house for tight city blocks
    out["cottage" + i] = dwGable(16, 17, roof, DW_WALL[(i + 1) % 2], {front: 6, tiles: true, window: true});
    out["house" + i] = dwLong(20, 16, roof, DW_WALL[i % 3]);
    out["shop" + i] = dwShop(15, 13, roof, DW_WALL[i % 2]);
  });
  [[["#dfe4ea", "#aab6c4"], ["#9aa6b4", "#c3ccd6"]], [["#e9d3b0", "#bb9c78"], ["#a08a6a", "#c9b390"]], [["#d9a07a", "#b07a56"], ["#8a6a5a", "#b08a72"]]].forEach(function (c, i) {
    out["tower" + i] = dwTower(11, 24, c[0], c[1]); });
  return out;
}

// ---------- textures ----------
var DW_G = {meadow: ["#6fb04a", "#7fbd50", "#91c95a"].map(dwRgb), deep: ["#3f8450", "#4a9156", "#58a05c"].map(dwRgb), flowerDot: dwRgb("#b5de75"),
  town: ["#86b85a", "#93c264", "#a3cb70"].map(dwRgb), sand: ["#e3c98d", "#efd9a0"].map(dwRgb), wet: dwRgb("#c9aa74"),
  sea: ["#5cc0bd", "#43a9b3", "#3594ab", "#2a7d9d"].map(dwRgb), pave: [[201, 184, 160], [190, 171, 148], [163, 143, 126]],
  snow: ["#cfe0ea", "#dceaf1", "#ecf5f8"].map(dwRgb), rock: ["#8c8377", "#a0978a", "#7b7268"].map(dwRgb), farm: ["#b9b04f", "#c8be5b", "#d6cc6c"].map(dwRgb)};
/** Fills a w x h art-pixel texture: ground(x, y) gives each pixel's colour, then decorate(g) draws sprites (wrapped). */
function dwTexture(w, h, ground, decorate) {
  var r = dwCanvas(w, h), c = r[0], g = r[1], im = g.createImageData(w, h), d = im.data;
  for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var col = ground(x, y), o = (y * w + x) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255; }
  g.putImageData(im, 0, 0);
  if (decorate) {
    // collect every copy (the texture repeats, so a sprite near an edge also shows on the far side), then draw from the
    // back (top of the screen) to the front, so a lower tree always covers the one behind it
    var list = [];
    decorate(function (sprite, x, y) { for (var ox = -w; ox <= w; ox += w) for (var oy = -h; oy <= h; oy += h) list.push([sprite, x + ox, y + oy]); }, w, h);
    list.sort(function (p, q) { return (p[2] + p[0].height) - (q[2] + q[0].height); });
    list.forEach(function (p) { g.drawImage(p[0], p[1], p[2]); });
    DW.order.push(list.map(function (p) { return p[2] + p[0].height; })); // the feet, in drawing order (checked by the smoke test)
  }
  return c;
}
function dwMakeTextures() {
  var T = {};
  // repeats come from the noise period, so every texture is a whole number of noise cells wide: 64 or 96 art px
  var meadow = function (k, size) { var p = (size || 64) / 16; return function (x, y) { var n = dwNoise(x, y, 16, p, k) * .8 + dwNoise(x, y, 8, p * 2, k + 1) * .3 + (dwHash(x, y, k + 2) - .5) * .12;
    return dwHash(x, y, k + 3) > .985 ? DW_G.flowerDot : DW_G.meadow[n < -.14 ? 0 : n < .2 ? 1 : 2]; }; };
  T.grass = dwTexture(64, 64, meadow(10), function (put) {
    for (var i = 0; i < 16; i++) { var a = dwHash(i, 1, 21), x = Math.floor(dwHash(i, 2, 21) * 64), y = Math.floor(dwHash(i, 3, 21) * 64);
      put(a < .3 ? DW_FLOWER[i % 4] : DW_TUFT, x, y); } });
  T.town = dwTexture(64, 64, function (x, y) { var n = dwNoise(x, y, 16, 4, 30) * .8 + (dwHash(x, y, 31) - .5) * .2; return DW_G.town[n < -.2 ? 0 : n < .25 ? 1 : 2]; },
    function (put) { for (var i = 0; i < 6; i++) put(DW_TUFT, Math.floor(dwHash(i, 2, 32) * 64), Math.floor(dwHash(i, 3, 32) * 64)); });
  T.wood = dwTexture(96, 96, function (x, y) { var n = dwNoise(x, y, 16, 6, 40) * .8 + (dwHash(x, y, 41) - .5) * .12; return DW_G.deep[n < -.14 ? 0 : n < .2 ? 1 : 2]; },
    function (put) { // trees on a jittered grid, back rows first so the front ones overlap them
      for (var j = 0; j < 4; j++) for (var i = 0; i < 4; i++) { if (dwHash(i, j, 42) > .92) continue;
        var t = DW_TREES[Math.floor(dwHash(i, j, 43) * 3)], x = i * 24 + Math.floor(dwHash(i, j, 44) * 8) - 4, y = j * 24 + Math.floor(dwHash(i, j, 45) * 8) - 6;
        put(t, x, y); } });
  // v0.81: further out the same woods are drawn with smaller trees, so a forest keeps its size next to a mountain or a
  // volcano instead of showing trees half as big as the crater (patterns stay the same size on screen at every zoom)
  var woodGround = function (x, y) { var n = dwNoise(x, y, 16, 6, 40) * .8 + (dwHash(x, y, 41) - .5) * .12; return DW_G.deep[n < -.14 ? 0 : n < .2 ? 1 : 2]; };
  var DW_TREES_XS = [dwBlob(9, 8, [[4.5, 4.6, 3.6], [3, 3.4, 2.4]], ["#2f6b3a", "#3f8542", "#5aa24a", "#86c25a"], "#1f4433"), dwBlob(8, 8, [[4, 4.4, 3.4]], ["#235540", "#2f6d47", "#458850", "#69a65b"], "#173830")];
  T.woodS = dwTexture(96, 96, woodGround, function (put) {
    for (var j = 0; j < 8; j++) for (var i = 0; i < 8; i++) { if (dwHash(i, j, 46) > .9) continue;
      put(DW_TREES_S[Math.floor(dwHash(i, j, 47) * 2)], i * 12 + Math.floor(dwHash(i, j, 48) * 5) - 3, j * 12 + Math.floor(dwHash(i, j, 49) * 5) - 4); } });
  T.woodXS = dwTexture(96, 96, woodGround, function (put) {
    for (var j = 0; j < 12; j++) for (var i = 0; i < 12; i++) { if (dwHash(i, j, 146) > .88) continue;
      put(DW_TREES_XS[Math.floor(dwHash(i, j, 147) * 2)], i * 8 + Math.floor(dwHash(i, j, 148) * 3) - 1, j * 8 + Math.floor(dwHash(i, j, 149) * 3) - 2); } });
  T.parkS = dwTexture(96, 96, meadow(50, 96), function (put) {
    for (var i = 0; i < 6; i++) put(DW_TREES_S[i % 2], Math.floor(dwHash(i, 1, 52) * 84), Math.floor(dwHash(i, 2, 52) * 80));
    put(DW_FLOWER[1], 20, 84); put(DW_TUFT, 40, 50); });
  T.parkXS = dwTexture(96, 96, meadow(50, 96), function (put) {
    for (var i = 0; i < 16; i++) put(DW_TREES_XS[i % 2], Math.floor(dwHash(i, 1, 53) * 88), Math.floor(dwHash(i, 2, 53) * 88)); });
  T.park = dwTexture(96, 96, meadow(50, 96), function (put) {
    for (var i = 0; i < 3; i++) { var t = DW_TREES[i % 3], x = Math.floor(dwHash(i, 1, 51) * 80), y = Math.floor(dwHash(i, 2, 51) * 70);
      put(t, x, y); }
    put(DW_BUSH, 70, 80); put(DW_FLOWER[1], 20, 84); put(DW_FLOWER[2], 54, 12); put(DW_TUFT, 40, 50); });
  T.water = dwTexture(64, 64, function (x, y) { var n = dwNoise(x, y, 16, 4, 60) * .6 + (dwHash(x, y, 61) - .5) * .1; return DW_G.sea[n > .25 ? 0 : 1]; },
    function (put) { var r = dwCanvas(5, 1), c = r[0], g = r[1]; g.fillStyle = "#bfeee6"; g.fillRect(0, 0, 5, 1);
      for (var i = 0; i < 5; i++) put(c, Math.floor(dwHash(i, 1, 62) * 60), Math.floor(dwHash(i, 2, 62) * 64)); });
  T.deep = dwTexture(64, 64, function (x, y) { var n = dwNoise(x, y, 16, 4, 63) * .6 + (dwHash(x, y, 64) - .5) * .1; return DW_G.sea[n > .2 ? 2 : 3]; });
  T.sand = dwTexture(64, 64, function (x, y) { return DW_G.sand[dwNoise(x, y, 16, 4, 70) + (dwHash(x, y, 71) - .5) * .3 > .1 ? 1 : 0]; });
  T.pave = dwTexture(64, 64, function (x, y) { // Driftward's town paving: offset blocks with dark joints
    var c = (((x + ((y >> 2) & 1) * 4) >> 3) + (y >> 2) & 1) ? DW_G.pave[0] : DW_G.pave[1]; if (!(y & 3) || !((x + ((y >> 2) & 1) * 4) & 7)) c = DW_G.pave[2]; return c; });
  T.snow = dwTexture(64, 64, function (x, y) { var n = dwNoise(x, y, 16, 4, 80) + (dwHash(x, y, 81) - .5) * .2; return DW_G.snow[n < -.2 ? 0 : n < .3 ? 1 : 2]; }, function (put) { // a few ice glints and drifts
    var gl = dwCanvas(3, 3), q = gl[1]; q.fillStyle = "#ffffff"; q.fillRect(1, 0, 1, 3); q.fillRect(0, 1, 3, 1);
    var dr = dwCanvas(6, 2), q2 = dr[1]; q2.fillStyle = "#b9cfdd"; q2.fillRect(0, 1, 6, 1); q2.fillStyle = "#f6fbfd"; q2.fillRect(1, 0, 4, 1);
    for (var i = 0; i < 7; i++) put(i % 2 ? gl[0] : dr[0], Math.floor(dwHash(i, 1, 82) * 60), Math.floor(dwHash(i, 2, 82) * 62)); });
  T.rock = dwTexture(64, 64, function (x, y) { var n = dwNoise(x, y, 16, 4, 90) + (dwHash(x, y, 91) - .5) * .3; return DW_G.rock[n < -.2 ? 2 : n < .3 ? 0 : 1]; },
    function (put) { put(DW_ROCK, 10, 12); put(DW_ROCK, 44, 40); });
  T.farm = dwTexture(64, 64, function (x, y) { return DW_G.farm[(y >> 3) % 2 ? 1 : (y & 7) === 0 ? 0 : 2]; });
  T.basalt = dwTexture(64, 64, function (x, y) { var n = dwNoise(x, y, 16, 4, 95) + (dwHash(x, y, 96) - .5) * .35;
      if (dwHash(x, y, 97) > .992) return [226, 104, 42];                   // a glowing crack here and there
      return [[58, 46, 46], [74, 58, 56], [92, 74, 68]][n < -.2 ? 0 : n < .3 ? 1 : 2]; },
    function (put) { put(DW_ROCK, 14, 20); put(DW_ROCK, 46, 48); });
  T.high = dwTexture(64, 64, function (x, y) { var n = dwNoise(x, y, 16, 4, 98) + (dwHash(x, y, 99) - .5) * .3; return [[112, 104, 96], [128, 120, 110], [100, 92, 86]][n < -.2 ? 2 : n < .3 ? 0 : 1]; },
    function (put) { put(DW_ROCK, 8, 40); put(DW_ROCK, 40, 10); });
  T.peaks = dwPeaks();
  T.houses = dwHouses();
  T.trees = DW_TREES_S;
  return T;
}

/** A texture as a map image: each art pixel becomes s x s device pixels, so it stays crisp on any screen. */
function dwImage(map, id, cv) {
  if (map.hasImage(id)) map.removeImage(id);
  var dpr = window.devicePixelRatio || 1, s = Math.max(1, Math.round(DW.K * dpr)), r = dwCanvas(cv.width * s, cv.height * s), g = r[1];
  g.drawImage(cv, 0, 0, cv.width * s, cv.height * s);
  map.addImage(id, g.getImageData(0, 0, cv.width * s, cv.height * s), {pixelRatio: s / DW.K});
}

// ---------- the look ----------
function dwLook(map, on, t) {
  var is = t.is, before = function (id) { return map.getLayer(id) ? id : undefined; };
  var paint = function (l, prop, v) { if (!map.getLayer(l)) return; var k = l + "|" + prop; if (!(k in DW.saved)) DW.saved[k] = map.getPaintProperty(l, prop); map.setPaintProperty(l, prop, v); };
  if (!on) {
    DW.ids.forEach(function (id) { if (map.getLayer(id)) map.removeLayer(id); }); DW.ids = [];
    Object.keys(DW.saved).forEach(function (k) { var p = k.split("|"); try { if (!map.getLayer(p[0])) return;
      if (p[1] === "L") map.setLayoutProperty(p[0], p[2], DW.saved[k]); else map.setPaintProperty(p[0], p[1], DW.saved[k]); } catch (e) {} });
    DW.saved = {};
    if (window.owMountainsOff) owMountainsOff(map);
    ["mtn", "high", "snow", "volc"].forEach(function (k) { if (map.hasImage("owm-" + k)) map.removeImage("owm-" + k); });
    return;
  }
  // overworld.js calls this every 5 s to put the look back after a map reload: when it is all still there, do nothing
  // (rebuilding it redrew about 60 images and every layer, a hitch every 5 s while walking)
  if (DW.map === map && DW.ids.length && DW.ids.every(function (id) { return map.getLayer(id); }) && map.hasImage("dw-grass") && map.getSource("dw-props")) { DWP.hook(map); return; }
  DW.map = map; // for tests and debugging
  if (!DW.tex) DW.tex = dwMakeTextures();
  var T = DW.tex;
  ["grass", "town", "wood", "park", "water", "deep", "sand", "pave", "snow", "rock", "farm"].forEach(function (k) { dwImage(map, "dw-" + k, T[k]); });
  [["wood-s", "woodS"], ["wood-xs", "woodXS"], ["park-s", "parkS"], ["park-xs", "parkXS"]].forEach(function (q) { dwImage(map, "dw-" + q[0], T[q[1]]); });
  var byZoom = function (k) { return ["step", ["zoom"], "dw-" + k + "-xs", 13, "dw-" + k + "-s", 16, "dw-" + k]; }; // smaller trees further out: full size only at street level
  Object.keys(T.houses).forEach(function (k) { dwImage(map, "dw-h-" + k, T.houses[k]); });
  T.trees.forEach(function (c, i) { dwImage(map, "dw-tree" + i, c); });
  var add = function (layer, under) { if (map.getLayer(layer.id)) map.removeLayer(layer.id); map.addLayer(layer, under); DW.ids.push(layer.id); };
  var W = function () { var a = ["interpolate", ["exponential", 1.5], ["zoom"]]; for (var i = 0; i < arguments.length; i++) a.push(arguments[i]); return a; };
  // the ground
  paint("land", "background-pattern", "dw-grass");
  paint("town", "fill-pattern", "dw-town"); paint("town", "fill-opacity", 1);
  paint("green", "fill-opacity", 0); paint("park", "fill-pattern", byZoom("park")); paint("park", "fill-opacity", 1);
  add({id: "dw-wood", type: "fill", source: "m", "source-layer": "landcover", filter: is("class", "wood", "forest"), paint: {"fill-pattern": byZoom("wood")}}, before("park"));
  add({id: "dw-sandland", type: "fill", source: "m", "source-layer": "landcover", filter: is("class", "sand", "beach"), paint: {"fill-pattern": "dw-sand"}}, before("park"));
  add({id: "dw-snow", type: "fill", source: "m", "source-layer": "landcover", filter: is("class", "ice", "glacier", "snow"), paint: {"fill-pattern": "dw-snow"}}, before("park"));
  add({id: "dw-rock", type: "fill", source: "m", "source-layer": "landcover", filter: is("class", "rock"), paint: {"fill-pattern": "dw-rock"}}, before("park"));
  add({id: "dw-farm", type: "fill", source: "m", "source-layer": "landcover", filter: is("class", "farmland"), paint: {"fill-pattern": "dw-farm"}}, before("park"));
  add({id: "dw-plaza", type: "fill", source: "m", "source-layer": "landuse", filter: is("class", "commercial", "retail", "square", "pedestrian"), minzoom: 14, paint: {"fill-pattern": "dw-pave"}}, before("water"));
  // the shore: sand, then wet sand, under the water; broken foam on top of it
  add({id: "dw-beach", type: "line", source: "m", "source-layer": "water", paint: {"line-color": "#e3c98d", "line-width": W(10, 3, 14, 12, 18, 30)}}, before("water"));
  add({id: "dw-wet", type: "line", source: "m", "source-layer": "water", paint: {"line-color": "#c9aa74", "line-width": W(10, 1.5, 14, 6, 18, 14)}}, before("water"));
  paint("water", "fill-pattern", "dw-water");
  add({id: "dw-foam", type: "line", source: "m", "source-layer": "water", paint: {"line-color": "#f0fcf6", "line-opacity": .8, "line-width": W(10, .8, 14, 2.4, 18, 6), "line-dasharray": [3, 1, 1, 1]}}, before("river"));
  paint("river", "line-color", "#43a9b3"); paint("river", "line-width", W(10, 1.5, 14, 4, 18, 16));
  add({id: "dw-bank", type: "line", source: "m", "source-layer": "waterway", minzoom: 12, filter: ["!=", ["get", "brunnel"], "tunnel"],
    paint: {"line-color": "#c9aa74", "line-width": W(10, 3, 14, 7, 18, 22)}}, before("river"));
  // roads: wide flat bands with a dark edge, as in Driftward (dirt lanes, stone streets, paved highways, dirt paths)
  var lay = function (l, prop, v) { if (!map.getLayer(l)) return; var k = l + "|L|" + prop; if (!(k in DW.saved)) DW.saved[k] = map.getLayoutProperty(l, prop); map.setLayoutProperty(l, prop, v); };
  var grow = function (w, by) { return W.apply(null, w.map(function (v, i) { return i % 2 ? v + by : v; })); };
  // each road fades into the grass, as in Driftward: a soft rim, then a pale band of worn ground that blurs out
  var road = function (id, fill, edge, w) {
    paint(id, "line-color", fill); paint(id + "-edge", "line-color", edge); paint(id + "-edge", "line-opacity", .45);
    paint(id, "line-width", W.apply(null, w)); paint(id + "-edge", "line-width", grow(w, 4));
    [id, id + "-edge"].forEach(function (l) { lay(l, "line-cap", "butt"); lay(l, "line-join", "miter"); });
    var src = map.getStyle().layers.filter(function (l) { return l.id === id; })[0];
    if (!src) return;
    var base = {source: src.source, "source-layer": src["source-layer"], filter: src.filter, minzoom: src.minzoom, layout: {"line-cap": "butt", "line-join": "round"}};
    // one band, blurred at its edge: the same fade as two stepped bands for half the drawing (phones felt the second one)
    add(Object.assign({id: "dw-fade-" + id, type: "line", paint: {"line-color": fill, "line-opacity": .4, "line-width": grow(w, 14), "line-blur": 6}}, base), before(id + "-edge"));
  };
  road("minor", "#c6a476", "#8f6c48", [13, 2, 15, 7, 17, 16, 18, 24]);
  road("main", "#d3bf98", "#7d6650", [10, 2, 14, 7, 16, 14, 18, 34]);
  road("big", "#c9b8a0", "#5e5257", [6, 1.5, 12, 6, 16, 18, 18, 44]);
  paint("path", "line-color", "#b48a5e"); paint("path", "line-width", W(14, 1.5, 18, 6));
  // mountains and volcanoes: owmtn.js builds them as ground, in Driftward's terraces, ash and lava (v0.81), with crisp pixels
  Object.keys(T.peaks).forEach(function (k) { dwImage(map, "dw-pk-" + k, T.peaks[k]); });
  if (window.owMountainsSetup) {
    owMountainsSetup(map, function () { return owPeaksFromTiles(map); }, before(map.getLayer("dw-fade-minor") ? "dw-fade-minor" : "minor-edge"), dwImage); // over rivers, lakes and footpaths; under roads (which it keeps clear of)
    if (!map.getSource("dw-peaks")) map.addSource("dw-peaks", {type: "geojson", data: {type: "FeatureCollection", features: []}});
    add({id: "dw-peaks", type: "symbol", source: "dw-peaks", minzoom: 8,
      layout: {"icon-image": ["get", "k"], "icon-anchor": "center", "icon-allow-overlap": true, "icon-ignore-placement": true, "symbol-z-order": "viewport-y",
        "icon-size": ["interpolate", ["linear"], ["zoom"], 8, ["*", .45, ["coalesce", ["get", "s"], 1]], 12, ["*", .8, ["coalesce", ["get", "s"], 1]], 15, ["*", 1.4, ["coalesce", ["get", "s"], 1]], 17, ["*", 2, ["coalesce", ["get", "s"], 1]]]}}, before("path"));
    var peaksNow = function () { if (!map.getSource("dw-peaks") || !DW.ids.length) return;
      var f = owPeaksFromTiles(map).filter(function (p) { return false; }).map(function (p) { // v0.81: hills, mountains and volcanoes are all ground now (owmtn.js); no pictures
        return {type: "Feature", properties: {k: p.volcano ? "dw-pk-volcano" : p.kind === "hill" ? "dw-pk-hill" : p.ele >= 2200 ? "dw-pk-snowpeak" : "dw-pk-mountain", n: p.name || "", s: p.kind === "hill" ? .7 : 1}, geometry: {type: "Point", coordinates: [p.lon, p.lat]}}; });
      var key = f.length + ":" + f.reduce(function (t, q) { return t + q.geometry.coordinates[0] * 7 + q.geometry.coordinates[1] * 13; }, 0).toFixed(3);
      if (key !== DW.peakKey) { DW.peakKey = key; map.getSource("dw-peaks").setData({type: "FeatureCollection", features: f}); } };
    DW.peakKey = ""; peaksNow();
    if (!map._dwPeakHook) { map._dwPeakHook = true; map.on("idle", peaksNow); }
  }
  // the Monster Realm (Antarctica, south of 60 S, as realm.js has it): all land is snow; the sea is drawn over it
  if (!map.getSource("dw-polar")) map.addSource("dw-polar", {type: "geojson", data: {type: "Feature", properties: {}, geometry: {type: "Polygon",
    coordinates: [[[-180, -60], [180, -60], [180, -85.06], [-180, -85.06], [-180, -60]]]}}});
  add({id: "dw-polar", type: "fill", source: "dw-polar", paint: {"fill-pattern": "dw-snow"}}, before("town"));
  // building footprints are hidden: houses are placed by dwPlace() on town land, clear of roads, water, parks and woods
  paint("house", "fill-opacity", 0);
  if (!map.getSource("dw-props")) map.addSource("dw-props", {type: "geojson", data: {type: "FeatureCollection", features: []}});
  var firstLabel = (map.getStyle().layers.filter(function (l) { return l.type === "symbol" && !/^dw-/.test(l.id); })[0] || {}).id;
  // one symbol layer for houses and town trees, sorted by screen y: what stands lower is drawn in front
  add({id: "dw-props", type: "symbol", source: "dw-props", minzoom: DWP.minZoom,
    layout: {"icon-image": ["get", "k"], "icon-anchor": "bottom", "icon-allow-overlap": true, "icon-ignore-placement": true,
      "symbol-z-order": "viewport-y", "icon-size": DWP.sizeExpr()}}, firstLabel);
  DWP.reset(); DWP.hook(map);
}
window.dwLook = dwLook;


/* ---------- town placement ----------
   Houses and garden trees stand on a world-anchored grid in town land. A spot is used only when its whole sprite
   (with a small gap all round) touches no road, rail, river, water, park, wood or other prop. Bigger towns, where
   most cells around are town land, fill in; a village gets a few. The grid is redone at each whole zoom level. */
var DWP = {minZoom: 14.5, cell: 64, gap: 6, roadGap: 2, cache: {}, placed: [], level: null, busy: false, hooked: null,
  scale: function (z) { return Math.min(1, Math.pow(2, (z - 16) * .4)); },       // the hero's own scale on the map
  sizeExpr: function () { return ["interpolate", ["exponential", Math.pow(2, .4)], ["zoom"], 14, DWP.scale(14), 16, 1]; },
  reset: function () { DWP.cache = {}; DWP.placed = []; DWP.level = null; },
  hook: function (map) {
    if (DWP.hooked === map) return; DWP.hooked = map;
    // at most every 1.2 s while the hero walks (the map moves every frame), and once more when it settles
    var t = null, last = 0, go = function () { t = null; last = Date.now(); try { dwPlace(map); } catch (e) { console.warn(e); } };
    var run = function () { if (t) return; t = setTimeout(go, Math.max(150, 1200 - (Date.now() - last))); };
    map.on("idle", function () { clearTimeout(t); t = setTimeout(go, 60); }); map.on("moveend", run);
    run();
  }};
/* Landmarks on the real peaks: a volcano (dark cone, glowing crater, lava runs, a puff of smoke) and a mountain (two
   summits, a snow cap when it is high). Big next to the hero, as an RPG overworld draws them. */
function dwPeaks() {
  var cone = function (w, h, top, cols, cap) { return dwPaint(w, h, function (f) {
    var mid = Math.floor(w / 2);
    for (var y = top; y < h; y++) { var t = (y - top) / (h - top), hw = Math.round(3 + t * (mid - 2));
      f(mid - hw - 1, y, hw * 2 + 2, 1, DW_INK);
      f(mid - hw, y, hw, 1, cols[0]); f(mid, y, hw, 1, cols[1]);
      if (cap && t < cap) { f(mid - hw, y, hw * 2, 1, t < cap * .6 ? "#f4fafc" : "#cfe0ea"); }
      if (y % 3 === 0 && t > .3) f(mid - Math.round(hw * .5), y, 1, 1, cols[2]); }
    f(0, h - 1, w, 1, DW_INK); }); };
  var vol = cone(44, 30, 5, ["#4f3d3c", "#6d5550", "#3a2c2d"]), g = vol.getContext("2d"), px = function (x, y, c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  // the crater and its glow
  g.fillStyle = DW_INK; g.fillRect(17, 5, 10, 2); g.fillStyle = "#d9481e"; g.fillRect(18, 5, 8, 1); g.fillStyle = "#ffb84a"; g.fillRect(20, 5, 4, 1);
  // lava runs down the slopes
  [[19, 7, -1], [24, 7, 1], [21, 7, 0]].forEach(function (r, k) { var x = r[0]; for (var y = r[1]; y < 7 + 9 + k * 4; y++) { px(x, y, y % 4 ? "#e8662a" : "#ffb84a"); if (y % 3 === 0) x += r[2]; } });
  // a puff of smoke
  g.fillStyle = "#8f8a92"; g.fillRect(20, 1, 3, 2); g.fillRect(23, 0, 3, 2); g.fillStyle = "#b9b4bc"; g.fillRect(21, 1, 1, 1); g.fillRect(24, 0, 1, 1);
  var mtn = function (cap) { var a = cone(26, 22, 3, ["#8c8377", "#a0978a", "#6f675e"], cap), b = cone(22, 18, 3, ["#7b7268", "#958b7f", "#5f584f"], cap * .8),
      r = dwCanvas(40, 24), q = r[1]; q.drawImage(b, 18, 4); q.drawImage(a, 2, 0); return r[0]; };
  // v0.80: a hill: two rounded grassy mounds, lit from the upper left, like an RPG overworld hill
  var mound = function (f, cx, base, rx, ry, cols) {
    for (var y = base - ry; y < base; y++) { var t = (base - y) / ry, hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - t * t)));
      if (hw < 1) continue;
      f(cx - hw - 1, y, hw * 2 + 2, 1, DW_INK);
      f(cx - hw, y, hw * 2, 1, cols[1]);                                   // body
      f(cx - hw, y, Math.max(1, Math.round(hw * .9)), 1, cols[0]);          // the lit left side
      f(cx + Math.round(hw * .45), y, Math.max(1, hw - Math.round(hw * .45)), 1, cols[2]); // the shaded right side
    }
    f(cx - rx, base - ry - 1, 0, 0, DW_INK);
    var top = base - ry; f(cx - Math.round(rx * .35), top, Math.round(rx * .7), 1, DW_INK); // flat ink cap so the outline closes
  };
  var hill = dwPaint(30, 16, function (f) {
    mound(f, 20, 15, 9, 8, ["#7aa84a", "#679640", "#4f7a33"]);   // the hill behind
    mound(f, 12, 16, 11, 11, ["#94c45a", "#7cae4c", "#5e8c3b"]); // the hill in front
    [[7, 9], [10, 7], [15, 11], [5, 13], [18, 13]].forEach(function (q) { f(q[0], q[1], 1, 1, "#b4dc78"); f(q[0] + 1, q[1] - 1, 1, 1, "#b4dc78"); }); // grass tufts
    f(0, 15, 30, 1, DW_INK); });
  return {volcano: vol, mountain: mtn(0), snowpeak: mtn(.32), hill: hill};
}
var DWP_SIZE = {row: [9, 12], hut: [12, 12], cottage: [16, 17], house: [20, 16], shop: [15, 13], tower: [11, 24], tree: [14, 16]};
function dwpPick(r, d, cls) { // which kind of building a cell wants, by how built-up the area is and what the land is
  if (/commercial|retail/.test(cls)) return r < .4 ? "shop" : r < .7 && d > .55 ? "tower" : "house";
  if (d < .35) return r < .45 ? "hut" : r < .9 ? "cottage" : "house";
  if (d < .7) return r < .1 ? "hut" : r < .5 ? "cottage" : r < .9 ? "house" : "shop";
  return r < .35 ? "house" : r < .55 ? "cottage" : r < .8 ? "tower" : "shop";
}
/** Evaluates a zoom expression of a paint property (a number, or interpolate on zoom), for widths. */
function dwpEval(v, z) {
  if (typeof v === "number") return v;
  if (!Array.isArray(v) || v[0] !== "interpolate") return 4;
  var base = v[1][0] === "exponential" ? v[1][1] : 1, st = v.slice(3);
  if (z <= st[0]) return dwpEval(st[1], z);
  for (var i = 2; i < st.length; i += 2) if (z <= st[i]) {
    var z0 = st[i - 2], z1 = st[i], t = base === 1 ? (z - z0) / (z1 - z0) : (Math.pow(base, z - z0) - 1) / (Math.pow(base, z1 - z0) - 1);
    var a = dwpEval(st[i - 1], z), b = dwpEval(st[i + 1], z); return a + (b - a) * t; }
  return dwpEval(st[st.length - 1], z);
}
/** Draws what is on screen into one small mask (a third of the screen's size): red = roads and rails, blue = other
    ground a house can't stand on (water, rivers, parks, woods, farms), green = town land. sum(c, box) counts pixels:
    c 0 = roads, 1 = town, 2 = anything blocked. One pass, about a third of the old two-mask cost. */
function dwpMask(map, W, H, roads, other, townL) {
  var S = 1 / 3, w = Math.ceil(W * S), h = Math.ceil(H * S), r = dwCanvas(w, h), g = r[1], z = map.getZoom();
  var tr = map.transform, path = function (geom) { var polys = geom.type === "Polygon" ? [geom.coordinates] : geom.type === "MultiPolygon" ? geom.coordinates : null,
      lines = geom.type === "LineString" ? [geom.coordinates] : geom.type === "MultiLineString" ? geom.coordinates : polys ? [].concat.apply([], polys) : [];
    g.beginPath(); lines.forEach(function (l) { l.forEach(function (c, i) { var p = map.project(c); if (i) g.lineTo(p.x * S, p.y * S); else g.moveTo(p.x * S, p.y * S); }); if (polys) g.closePath(); }); return !!polys; };
  var widths = {}, draw = function (ids, col) { if (!ids.length) return;
    map.queryRenderedFeatures({layers: ids}).forEach(function (f) {
      var poly = path(f.geometry), id = f.layer.id;
      if (f.layer.type === "line") { if (!(id in widths)) widths[id] = dwpEval(map.getPaintProperty(id, "line-width"), z);
        g.strokeStyle = col; g.lineWidth = Math.max(1.2, widths[id] * S + .7); g.lineCap = "round"; g.stroke(); }
      else if (poly) { g.fillStyle = col; g.fill("evenodd"); } }); };
  g.globalCompositeOperation = "lighter"; // channels add up instead of covering each other
  draw(townL, "#00ff00"); draw(other, "#0000ff"); draw(roads, "#ff0000");
  var d = g.getImageData(0, 0, w, h).data, n = (w + 1) * (h + 1), I = [new Uint32Array(n), new Uint32Array(n), new Uint32Array(n)];
  for (var y = 0; y < h; y++) { var a = 0, b = 0, c = 0; for (var x = 0; x < w; x++) { var o = (y * w + x) * 4, k = (y + 1) * (w + 1) + x + 1, rd = d[o] > 96, bl = d[o + 2] > 96;
    a += rd ? 1 : 0; b += d[o + 1] > 96 ? 1 : 0; c += rd || bl ? 1 : 0;
    I[0][k] = I[0][k - w - 1] + a; I[1][k] = I[1][k - w - 1] + b; I[2][k] = I[2][k - w - 1] + c; } }
  return {sum: function (c, x0, y0, x1, y1) { x0 = Math.max(0, Math.floor(x0 * S)); y0 = Math.max(0, Math.floor(y0 * S)); x1 = Math.min(w, Math.ceil(x1 * S)); y1 = Math.min(h, Math.ceil(y1 * S));
      if (x1 <= x0 || y1 <= y0) return 0; var A = I[c]; return A[y1 * (w + 1) + x1] - A[y0 * (w + 1) + x1] - A[y1 * (w + 1) + x0] + A[y0 * (w + 1) + x0]; },
    area: function (x0, y0, x1, y1) { return Math.max(0, (Math.min(w, Math.ceil(x1 * S)) - Math.max(0, Math.floor(x0 * S)))) * Math.max(0, (Math.min(h, Math.ceil(y1 * S)) - Math.max(0, Math.floor(y0 * S)))); }};
}
function dwPlace(map) {
  var t0 = performance.now(); try { dwPlace1(map); } finally { DWP.ms = Math.round(performance.now() - t0); }
}
function dwPlace1(map) {
  if (!map.getLayer("dw-props") || !map.getSource("dw-props")) return;
  // still loading (often a source of ours updating on the same idle): look again shortly, as no further idle may come
  if (!map.loaded()) { clearTimeout(DWP.retry); DWP.retry = setTimeout(function () { try { dwPlace(map); } catch (e) {} }, 350); return; }
  var z = map.getZoom(), src = map.getSource("dw-props");
  if (z < DWP.minZoom) return;
  var L = Math.max(15, Math.floor(z)), sc = DWP.scale(L), C = DWP.cell * sc, K = DW.K;
  if (DWP.level !== L) { DWP.cache = {}; DWP.placed = []; DWP.level = L; DWP.why = {}; }
  var have = function (ids) { return ids.filter(function (id) { return map.getLayer(id); }); }, layers = map.getStyle().layers;
  var lines = have(layers.filter(function (l) { return l.type === "line" && /transportation|waterway|water/.test(l["source-layer"] || "") && !/^dw-fade/.test(l.id); }).map(function (l) { return l.id; }));
  var roadL = have(layers.filter(function (l) { return l.type === "line" && l["source-layer"] === "transportation" && !/^dw-fade/.test(l.id); }).map(function (l) { return l.id; }));
  var townL = have(["town"]), houseL = have(["house"]);
  var cv = map.getCanvas(), W = cv.clientWidth, H = cv.clientHeight, ws = Math.pow(2, z - L); // world px at level L -> screen px
  var world = 512 * Math.pow(2, L), mc = function (pt) { var ll = map.unproject(pt), la = ll.lat * Math.PI / 180;
    return [(ll.lng + 180) / 360 * world, (1 - Math.log(Math.tan(la) + 1 / Math.cos(la)) / Math.PI) / 2 * world]; };
  var a = mc([0, 0]), b = mc([W, H]), x0 = Math.floor(Math.min(a[0], b[0]) / C) - 1, x1 = Math.ceil(Math.max(a[0], b[0]) / C) + 1,
    y0 = Math.floor(Math.min(a[1], b[1]) / C) - 1, y1 = Math.ceil(Math.max(a[1], b[1]) / C) + 1;
  if ((x1 - x0) * (y1 - y0) > 900) return; // tilted far out: too many cells, skip this pass
  var toLL = function (wx, wy) { var n = Math.PI - 2 * Math.PI * wy / world; return [wx / world * 360 - 180, 180 / Math.PI * Math.atan(Math.sinh(n))]; };
  var toScreen = function (wx, wy) { return map.project(toLL(wx, wy)); };
  var inView = function (p, m) { return p.x >= m && p.y >= m && p.x <= W - m && p.y <= H - m; };
  // nothing new on screen (the usual case while walking a known street): just keep the boxes current
  var fresh = false, changed0 = false;
  for (var fj = y0; fj <= y1 && !fresh; fj++) for (var fi = x0; fi <= x1 && !fresh; fi++)
    if (!((L + ":" + fi + ":" + fj) in DWP.cache) && inView(toScreen((fi + .5) * C, (fj + .5) * C), C * ws * .9)) fresh = true;
  if (Object.keys(DWP.cache).length > 5000) { DWP.cache = {}; DWP.placed = []; fresh = true; } // a long trip: start the town list over
  var M = null, M2 = null, cs = C * ws;
  var refresh0 = function () { DWP.placed.forEach(function (o) { var p = toScreen(o.w[0], o.w[1]), sz = DWP_SIZE[o.k], s = K * sc * ws, bw = sz[0] * s, bh = sz[1] * s, g = DWP.gap * ws;
    o.s = [p.x - bw / 2 - g, p.y - bh - g, p.x + bw / 2 + g, p.y + 3 * s + g]; o.b = [p.x - bw / 2, p.y - bh, p.x + bw / 2, p.y + 3 * s]; }); };
  // forget props more than two screens away: the list stays short on a long walk, and each one comes back the same
  // when you return, since every spot's choice comes from its own hash
  if (DWP.placed.length > 150) {
    var mx = (x1 - x0) * C, my = (y1 - y0) * C, keepIt = function (w) { return w[0] > x0 * C - mx && w[0] < x1 * C + mx && w[1] > y0 * C - my && w[1] < y1 * C + my; };
    DWP.placed = DWP.placed.filter(function (o) { return keepIt(o.w); });
    Object.keys(DWP.cache).forEach(function (k) { var c = DWP.cache[k]; if (!c) return; var q = k.split(":"), wx = (+q[1] + .5) * C, wy = (+q[2] + .5) * C;
      if (!keepIt([wx, wy])) delete DWP.cache[k]; });
    changed0 = true;
  }
  if (!fresh) { refresh0(); if (changed0) src.setData({type: "FeatureCollection", features: Object.keys(DWP.cache).map(function (k) { return DWP.cache[k]; }).filter(Boolean)}); return; }
  M = dwpMask(map, W, H, roadL, lines.filter(function (id) { return roadL.indexOf(id) < 0; }).concat(have(["water", "park", "dw-wood", "dw-farm", "dw-sandland", "dw-rock", "dw-snow", "dw-polar", "ow-mtn", "ow-mtn-high", "ow-mtn-snow", "ow-volc"])), townL); M2 = roadL.length ? M : null;
  // 1. which cells are settled: marked town land, a real building (online map), or a tight weave of streets
  var town = {}, key = function (i, j) { return L + ":" + i + ":" + j; };
  for (var j = y0; j <= y1; j++) for (var i = x0; i <= x1; i++) {
    var p = toScreen((i + .5) * C, (j + .5) * C);
    if (!inView(p, 0)) continue;
    var bx0 = p.x - cs, by0 = p.y - cs, bx1 = p.x + cs, by1 = p.y + cs, ar = M.area(bx0, by0, bx1, by1) || 1;
    var cls = M.sum(1, p.x - cs / 2, p.y - cs / 2, p.x + cs / 2, p.y + cs / 2) > M.area(p.x - cs / 2, p.y - cs / 2, p.x + cs / 2, p.y + cs / 2) * .4 ? "residential" : "";
    if (cls && townL.length) { var f = map.queryRenderedFeatures([p.x, p.y], {layers: townL}); if (f.length) cls = f[0].properties["class"] || cls; }
    if (!cls && houseL.length && map.queryRenderedFeatures([[p.x - cs / 2, p.y - cs / 2], [p.x + cs / 2, p.y + cs / 2]], {layers: houseL}).length) cls = "residential";
    if (!cls && M2 && M2.sum(0, bx0, by0, bx1, by1) > ar * .13) cls = "streets";
    town[i + "," + j] = cls;
  }
  var dens = function (i, j) { var n = 0, t = 0; for (var dj = -2; dj <= 2; dj++) for (var di = -2; di <= 2; di++) { var v = town[(i + di) + "," + (j + dj)]; if (v === undefined) continue; n++; if (v) t++; } return n ? t / n : 0; };
  var overlaps = function (q) { for (var k = 0; k < DWP.placed.length; k++) { var o = DWP.placed[k].s; if (q[0] < o[2] && q[2] > o[0] && q[1] < o[3] && q[3] > o[1]) return true; } return false; };
  // screen boxes go stale after a pan or zoom: rebuild them from world px (also read by the smoke test)
  var refresh = refresh0;
  refresh();
  var changed = false; DWP.why = DWP.why || {};
  var why = function (k) { DWP.why[k] = (DWP.why[k] || 0) + 1; };
  // 2. decide each new cell once, back rows first, when the cell is well inside the screen (so its whole spot can be tested)
  for (j = y0; j <= y1; j++) for (i = x0; i <= x1; i++) {
    var id = key(i, j); if (id in DWP.cache) continue;
    var cls2 = town[i + "," + j]; if (cls2 === undefined) continue;
    if (!cls2) { DWP.cache[id] = null; why("not settled"); continue; }
    var h = function (n) { return dwHash(i, j, 700 + n + L * 13); }, d = dens(i, j);
    var p0 = toScreen((i + .5) * C, (j + .5) * C); if (!inView(p0, cs * .9)) { why("edge"); continue; }
    var keep = Math.min(.92, .25 + .7 * d); if (cls2 !== "streets" && houseL.length && map.queryRenderedFeatures([[p0.x - cs / 2, p0.y - cs / 2], [p0.x + cs / 2, p0.y + cs / 2]], {layers: houseL}).length) keep = Math.max(keep, .85);
    var pref = dwpPick(h(4), d, cls2), kinds = h(3) < keep ? [pref].concat(pref === "hut" ? [] : ["hut"], d > .5 ? ["row"] : [], ["tree"]) : h(5) < .25 + (1 - d) * .25 ? ["tree"] : [];
    if (!kinds.length) why("skipped by density");
    var got = null, st = 4, jx = (h(1) - .5) * .2, jy = (h(2) - .5) * .2;
    // spots on a 4 x 4 lattice in the cell, from its centre outwards: houses settle into the gaps between streets
    var spots = []; for (var sy = 0; sy < st; sy++) for (var sx = 0; sx < st; sx++) spots.push([(sx + .5) / st - .5 + jx, (sy + .5) / st - .5 + jy]);
    spots.sort(function (u, v) { return (u[0] * u[0] + u[1] * u[1]) - (v[0] * v[0] + v[1] * v[1]); });
    for (var q = 0; q < kinds.length && !got; q++) for (var sp = 0; sp < spots.length && !got; sp++) {
      var kd = kinds[q], sz = DWP_SIZE[kd], s = K * sc * ws, bw = sz[0] * s, bh = sz[1] * s, g = DWP.gap * ws;
      var wx = (i + .5 + spots[sp][0]) * C, wy = (j + .5 + spots[sp][1]) * C + bh / ws / 2, ps = toScreen(wx, wy);
      var box = [ps.x - bw / 2 - g, ps.y - bh - g, ps.x + bw / 2 + g, ps.y + 3 * s + g];
      if (box[0] < 0 || box[1] < 0 || box[2] > W || box[3] > H) { why("edge"); continue; }
      if (overlaps(box)) { why("prop"); continue; }
      var rg = DWP.roadGap * ws; // roads may come closer than other houses do
      if (M.sum(2, ps.x - bw / 2 - rg, ps.y - bh - rg, ps.x + bw / 2 + rg, ps.y + 3 * s + rg)) { why("road or water"); continue; }
      // and every building faces a street: a road within reach of its front (trees may stand anywhere settled)
      if (kd !== "tree" && M2 && !M2.sum(0, ps.x - bw / 2 - cs * .5, ps.y - bh / 2, ps.x + bw / 2 + cs * .5, ps.y + cs * .55)) { why("no street"); continue; }
      var name = kd === "tree" ? "dw-tree" + Math.floor(h(6) * DW.tex.trees.length) : "dw-h-" + kd + (kd === "tower" ? Math.floor(h(6) * 3) : Math.floor(h(6) * DW_ROOF.length));
      got = {type: "Feature", properties: {k: name, kind: kd}, geometry: {type: "Point", coordinates: toLL(wx, wy)}};
      DWP.placed.push({k: kd, w: [wx, wy], s: box}); // kept in world px of this level, so later passes (after a pan) can test against it
    }
    DWP.cache[id] = got; changed = changed || !!got;
  }
  refresh();
  if (changed || changed0) src.setData({type: "FeatureCollection", features: Object.keys(DWP.cache).map(function (k) { return DWP.cache[k]; }).filter(Boolean)});
}
