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
var DW = {K: 3, saved: {}, ids: []};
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
var DW_BUSH = dwBlob(16, 12, [[5, 7, 5], [11, 7, 5], [8, 5, 5]], ["#3f7f3f", "#58993f", "#80b94f"], "#1f4433");
var DW_ROCK = dwBlob(16, 12, [[8, 7, 7], [4, 8, 4]], ["#5f5969", "#7d7684", "#a19aa1", "#c8c2bd"], "#38313f");
var DW_FLOWER = ["#fff3d6", "#ff8fa3", "#ffd25e", "#b79cff"].map(function (c) { return dwStrs([".a.", "aya", ".a.", ".g.", ".g."], {a: c, y: "#e8973a", g: "#3f7f3f"}); });
var DW_TUFT = (function () { var r = dwCanvas(13, 8), c = r[0], g = r[1];
  [[4, 5], [6, 7], [8, 5]].forEach(function (b) { for (var i = 0; i < b[1]; i++) { g.fillStyle = i > b[1] - 3 ? "#a5d468" : "#4f9140"; g.fillRect(b[0], 7 - i, 1, 1); } }); return c; })();
var DW_ROOF = [["#c4553f", "#9c3b35", "#e07a55"], ["#3f6fa8", "#2f5486", "#5f95c9"], ["#7a5aa0", "#5b417d", "#9b7cc2"], ["#c98f3e", "#9c6a2c", "#e6b45e"], ["#4f8a5a", "#386644", "#73ad72"]];
var DW_WALL = [["#f0e2c4", "#c9b390"], ["#e9d3b0", "#bb9c78"], ["#dfe4ea", "#aab6c4"]];
/** Driftward's house(): walls, a stepped roof, a door with a light, and lit windows. */
function dwHouse(w, wall, roof, big) {
  var h = big ? 34 : 25, r = dwCanvas(w, h + 3), c = r[0], g = r[1], eave = big ? 16 : 12;
  var f = function (x, y, a, b, q) { g.fillStyle = q; g.fillRect(x, y, a, b); };
  g.globalAlpha = .24; f(2, h - 1, w, 4, "#231c3a"); g.globalAlpha = 1; // its shadow on the ground
  f(1, eave - 1, w - 2, h - eave + 1, "#2b1f3d"); f(2, eave, w - 4, h - eave - 1, wall[0]); f(2, h - 5, w - 4, 4, wall[1]);
  for (var i = 0; i < eave; i++) { var q = Math.max(0, Math.round((eave - i - 1) * .45)); f(q, i, w - q * 2, 1, "#2b1f3d"); if (i) f(q + 1, i, w - q * 2 - 2, 1, i % 3 === 2 ? roof[1] : i < 4 ? roof[2] : roof[0]); }
  f(0, eave - 1, w, 1, "#2b1f3d");
  var dx = Math.floor(w / 2) - 3; f(dx, h - 10, 6, 9, "#2b1f3d"); f(dx + 1, h - 9, 4, 8, "#8a5236"); f(dx + 3, h - 5, 1, 1, "#ffd25e");
  (w > 26 ? [4, w - 9] : [4]).forEach(function (x) { (big ? [eave + 3, h - 9] : [h - 10]).forEach(function (y) { f(x, y, 5, 5, "#2b1f3d"); f(x + 1, y + 1, 3, 3, "#ffe08a"); f(x + 1, y + 1, 1, 1, "#fff6d0"); }); });
  return c;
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
  if (decorate) decorate(function (sprite, x, y) { for (var ox = -w; ox <= w; ox += w) for (var oy = -h; oy <= h; oy += h) g.drawImage(sprite, x + ox, y + oy); }, w, h);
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
        var t = DW_TREE[Math.floor(dwHash(i, j, 43) * 3)], x = i * 24 + Math.floor(dwHash(i, j, 44) * 8) - 4, y = j * 24 + Math.floor(dwHash(i, j, 45) * 8) - 6;
        put(DW_TRUNK, x + Math.floor(t.width / 2) - 3, y + t.height - 4); put(t, x, y); } });
  T.park = dwTexture(96, 96, meadow(50, 96), function (put) {
    for (var i = 0; i < 3; i++) { var t = DW_TREE[i % 3], x = Math.floor(dwHash(i, 1, 51) * 80), y = Math.floor(dwHash(i, 2, 51) * 70);
      put(DW_TRUNK, x + Math.floor(t.width / 2) - 3, y + t.height - 4); put(t, x, y); }
    put(DW_BUSH, 70, 80); put(DW_FLOWER[1], 20, 84); put(DW_FLOWER[2], 54, 12); put(DW_TUFT, 40, 50); });
  T.water = dwTexture(64, 64, function (x, y) { var n = dwNoise(x, y, 16, 4, 60) * .6 + (dwHash(x, y, 61) - .5) * .1; return DW_G.sea[n > .25 ? 0 : 1]; },
    function (put) { var r = dwCanvas(5, 1), c = r[0], g = r[1]; g.fillStyle = "#bfeee6"; g.fillRect(0, 0, 5, 1);
      for (var i = 0; i < 5; i++) put(c, Math.floor(dwHash(i, 1, 62) * 60), Math.floor(dwHash(i, 2, 62) * 64)); });
  T.deep = dwTexture(64, 64, function (x, y) { var n = dwNoise(x, y, 16, 4, 63) * .6 + (dwHash(x, y, 64) - .5) * .1; return DW_G.sea[n > .2 ? 2 : 3]; });
  T.sand = dwTexture(64, 64, function (x, y) { return DW_G.sand[dwNoise(x, y, 16, 4, 70) + (dwHash(x, y, 71) - .5) * .3 > .1 ? 1 : 0]; });
  T.pave = dwTexture(64, 64, function (x, y) { // Driftward's town paving: offset blocks with dark joints
    var c = (((x + ((y >> 2) & 1) * 4) >> 3) + (y >> 2) & 1) ? DW_G.pave[0] : DW_G.pave[1]; if (!(y & 3) || !((x + ((y >> 2) & 1) * 4) & 7)) c = DW_G.pave[2]; return c; });
  T.snow = dwTexture(64, 64, function (x, y) { var n = dwNoise(x, y, 16, 4, 80) + (dwHash(x, y, 81) - .5) * .2; return DW_G.snow[n < -.2 ? 0 : n < .3 ? 1 : 2]; });
  T.rock = dwTexture(64, 64, function (x, y) { var n = dwNoise(x, y, 16, 4, 90) + (dwHash(x, y, 91) - .5) * .3; return DW_G.rock[n < -.2 ? 2 : n < .3 ? 0 : 1]; },
    function (put) { put(DW_ROCK, 10, 12); put(DW_ROCK, 44, 40); });
  T.farm = dwTexture(64, 64, function (x, y) { return DW_G.farm[(y >> 3) % 2 ? 1 : (y & 7) === 0 ? 0 : 2]; });
  T.houses = [];
  DW_ROOF.forEach(function (roof, i) { T.houses.push(dwHouse(24, DW_WALL[i % 2], roof), dwHouse(30, DW_WALL[(i + 1) % 2], roof)); });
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
    DW.saved = {}; return;
  }
  DW.map = map; // for tests and debugging
  if (!DW.tex) DW.tex = dwMakeTextures();
  var T = DW.tex;
  ["grass", "town", "wood", "park", "water", "deep", "sand", "pave", "snow", "rock", "farm"].forEach(function (k) { dwImage(map, "dw-" + k, T[k]); });
  T.houses.forEach(function (c, i) { dwImage(map, "dw-house" + i, c); });
  var add = function (layer, under) { if (map.getLayer(layer.id)) map.removeLayer(layer.id); map.addLayer(layer, under); DW.ids.push(layer.id); };
  var W = function () { var a = ["interpolate", ["exponential", 1.5], ["zoom"]]; for (var i = 0; i < arguments.length; i++) a.push(arguments[i]); return a; };
  // the ground
  paint("land", "background-pattern", "dw-grass");
  paint("town", "fill-pattern", "dw-town"); paint("town", "fill-opacity", 1);
  paint("green", "fill-opacity", 0); paint("park", "fill-pattern", "dw-park"); paint("park", "fill-opacity", 1);
  add({id: "dw-wood", type: "fill", source: "m", "source-layer": "landcover", filter: is("class", "wood", "forest"), paint: {"fill-pattern": "dw-wood"}}, before("park"));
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
  var road = function (id, fill, edge, w) {
    paint(id, "line-color", fill); paint(id + "-edge", "line-color", edge);
    paint(id, "line-width", W.apply(null, w)); paint(id + "-edge", "line-width", W.apply(null, w.map(function (v, i) { return i % 2 ? v + 3 : v; })));
    [id, id + "-edge"].forEach(function (l) { lay(l, "line-cap", "butt"); lay(l, "line-join", "miter"); });
  };
  road("minor", "#c6a476", "#8f6c48", [13, 2, 15, 7, 17, 16, 18, 24]);
  road("main", "#d3bf98", "#7d6650", [10, 2, 14, 7, 16, 14, 18, 34]);
  road("big", "#c9b8a0", "#5e5257", [6, 1.5, 12, 6, 16, 18, 18, 44]);
  paint("path", "line-color", "#b48a5e"); paint("path", "line-width", W(14, 1.5, 18, 6));
  // buildings: a little Driftward house stands on each one, with its real footprint as a soft yard under it
  paint("house", "fill-color", "#b9a585"); paint("house", "fill-opacity", .35);
  add({id: "dw-house", type: "symbol", source: "m", "source-layer": "building", minzoom: 15.5,
    layout: {"icon-image": ["concat", "dw-house", ["to-string", ["%", ["to-number", ["id"], 0], 10]]], "icon-anchor": "bottom", "icon-allow-overlap": false, "icon-padding": 0,
      "icon-size": ["interpolate", ["linear"], ["zoom"], 15.5, .55, 17, .8, 18, 1]}}, before("path"));
}
window.dwLook = dwLook;
