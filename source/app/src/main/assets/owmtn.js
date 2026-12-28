"use strict";
/* v0.53: mountains and volcanoes on the adventure map, drawn like a classic RPG overworld instead of blurred colour spots.
   Each mountain peak (from the map's mountain_peak data) gets a patterned massif shaped around it: rows of small pixel peaks
   on khaki rock, a snowy crown on high summits, and a dark outline. Volcanoes get dark basalt with lava veins around a
   glowing crater. Sizes follow the peak's height. Layer ids keep the "ow-volc" prefix (desert and volcano monsters use it). */

var OWM = {key: "", last: 0};

function owmRnd(seed) { var s = (Math.abs(Math.floor(seed)) % 2147483646) + 1; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
/** An irregular rounded blob around a point, radius in metres, as a GeoJSON ring. */
function owmBlob(lon, lat, rM, seed, n, rough) {
  var r = owmRnd(seed), ring = [], k = 111320 * Math.cos(lat * Math.PI / 180), jit = [];
  n = n || 22; rough = rough == null ? .22 : rough;
  for (var i = 0; i < n; i++) jit.push(1 - rough / 2 + r() * rough);
  for (var j = 0; j < n; j++) { // smooth the jitter so the edge rolls instead of zigzagging
    var a = j / n * Math.PI * 2, f = (jit[(j + n - 1) % n] + jit[j] * 2 + jit[(j + 1) % n]) / 4, d = rM * f;
    ring.push([lon + Math.cos(a) * d / k, lat + Math.sin(a) * d * .92 / 110540]);
  }
  ring.push(ring[0]);
  return [ring];
}
function owmFeature(kind, lon, lat, rM, seed, props) {
  return {type: "Feature", properties: Object.assign({k: kind}, props || {}), geometry: {type: "Polygon", coordinates: owmBlob(lon, lat, rM, seed, kind === "core" || kind === "lava" ? 16 : 24, kind === "core" || kind === "lava" ? .12 : .26)}};
}
/** Peaks to shapes. peaks: [{lon, lat, ele, volcano}] */
function owmShapes(peaks) {
  var out = [];
  peaks.forEach(function (p) {
    var seed = Math.round(p.lon * 1e5) * 31 + Math.round(p.lat * 1e5);
    if (p.kind === "hill") return; // hills: a sprite only (dwlook.js), no rocky ground
    if (p.volcano) {
      var rv = Math.max(900, Math.min(1700, 500 + (p.ele || 1000) * .45)), f = rv / 1500; // v0.80: the size follows the height (Mayon 2460 m: about 1.6 km)
      out.push(owmFeature("volc", p.lon, p.lat, rv, seed));
      var kv = 111320 * Math.cos(p.lat * Math.PI / 180);
      out.push(owmFeature("lit", p.lon - 330 * f / kv, p.lat + 300 * f / 110540, 900 * f, seed + 17));
      out.push(owmFeature("shade", p.lon + 390 * f / kv, p.lat - 360 * f / 110540, 880 * f, seed + 19));
      out.push(owmFeature("core", p.lon, p.lat + .0006 * f, 360 * f, seed + 7));
      out.push(owmFeature("lava", p.lon, p.lat + .0006 * f, 170 * f, seed + 11));
      return;
    }
    var e = Math.max(500, Math.min(4500, p.ele || 800)), r = 750 + e * .55; // neighbours in a range overlap into one massif
    out.push(owmFeature("mtn", p.lon, p.lat, r, seed));
    var k = 111320 * Math.cos(p.lat * Math.PI / 180);
    out.push(owmFeature("lit", p.lon - r * .22 / k, p.lat + r * .2 / 110540, r * .62, seed + 17));   // the sunlit slopes (light from the north-west)
    out.push(owmFeature("shade", p.lon + r * .26 / k, p.lat - r * .24 / 110540, r * .6, seed + 19)); // the far side in shade
    if (e >= 1100) out.push(owmFeature("high", p.lon, p.lat + r * .06 / 110540, r * .58, seed + 5));
    if (e >= 2200) out.push(owmFeature("snow", p.lon, p.lat + r * .1 / 110540, r * (e >= 3200 ? .32 : .24), seed + 3));
  });
  return {type: "FeatureCollection", features: out};
}

// ---------- the pixel patterns ----------
function owmPeak(g, x, y, w, h, light, dark, line, cap) {
  g.fillStyle = line; g.beginPath(); g.moveTo(x - 1, y + h); g.lineTo(x + w / 2, y - 1); g.lineTo(x + w + 1, y + h); g.fill();
  g.fillStyle = light; g.beginPath(); g.moveTo(x + 1, y + h - 1); g.lineTo(x + w / 2, y + 2); g.lineTo(x + w / 2, y + h - 1); g.fill();
  g.fillStyle = dark; g.beginPath(); g.moveTo(x + w / 2, y + 2); g.lineTo(x + w - 1, y + h - 1); g.lineTo(x + w / 2, y + h - 1); g.fill();
  if (cap) { g.fillStyle = cap; g.beginPath(); g.moveTo(x + w / 2 - w * .2, y + h * .38); g.lineTo(x + w / 2, y + 2); g.lineTo(x + w / 2 + w * .2, y + h * .38); g.lineTo(x + w / 2 + w * .05, y + h * .3); g.lineTo(x + w / 2 - w * .06, y + h * .42); g.fill(); }
}
function owmTile(kind) {
  var S = 128, c = document.createElement("canvas"); c.width = c.height = S; var g = c.getContext("2d"), r = owmRnd(kind.length * 977 + 13);
  if (kind === "mtn" || kind === "high" || kind === "snow") {
    var C = {mtn: {bg: "#8c7a55", fleck: "#7d6b48", lt: "#b8a37a", dk: "#6a5636", ln: "#3b2c1b", cap: null},
             high: {bg: "#7f776b", fleck: "#6f685d", lt: "#aaa192", dk: "#5c554b", ln: "#2f2a24", cap: "#e9edf2"},
             snow: {bg: "#cfd8e1", fleck: "#bac6d1", lt: "#f6f9fc", dk: "#a6b5c4", ln: "#4f5f73", cap: null}}[kind];
    g.fillStyle = C.bg; g.fillRect(0, 0, S, S);
    g.fillStyle = C.fleck; for (var i = 0; i < 30; i++) g.fillRect(Math.floor(r() * S), Math.floor(r() * S), 3, 2);
    // peaks of mixed sizes, drawn again one tile over so the pattern wraps without seams; back rows first
    var big = kind === "high" ? 1.25 : 1, P = [[6, 10, 34, 26], [50, 2, 46, 36], [98, 14, 30, 24], [22, 60, 42, 32], [72, 70, 36, 28], [110, 62, 30, 24], [0, 104, 30, 22], [44, 100, 38, 26], [90, 108, 34, 22]];
    P.forEach(function (q) { for (var ox = -S; ox <= S; ox += S) for (var oy = -S; oy <= S; oy += S) owmPeak(g, q[0] + ox, q[1] + oy, q[2] * big, q[3] * big, C.lt, C.dk, C.ln, C.cap); });
  } else if (kind === "volc") {
    S = 128; g.fillStyle = "#4a3630"; g.fillRect(0, 0, S, S);
    g.fillStyle = "#5c463d"; for (var a = 0; a < 34; a++) g.fillRect(Math.floor(r() * S), Math.floor(r() * S), 4, 3);
    g.fillStyle = "#2f221e"; for (var b = 0; b < 24; b++) g.fillRect(Math.floor(r() * S), Math.floor(r() * S), 2, 2);
    g.strokeStyle = "#e0662a"; g.lineWidth = 2; g.lineCap = "square";
    [[0, 26, 40, 44, 78, 34, 128, 52], [0, 92, 30, 82, 60, 102, 128, 90], [54, 0, 62, 24, 50, 52, 66, 80]].forEach(function (v) { g.beginPath(); g.moveTo(v[0], v[1]); for (var q = 2; q < v.length; q += 2) g.lineTo(v[q], v[q + 1]); g.stroke(); });
    g.strokeStyle = "#ffb04a"; g.lineWidth = 1; [[40, 44, 78, 34], [30, 82, 60, 102]].forEach(function (v) { g.beginPath(); g.moveTo(v[0], v[1]); g.lineTo(v[2], v[3]); g.stroke(); });
  }
  return g.getImageData(0, 0, S, S);
}

// ---------- the layers ----------
/** Adds (or refreshes) the mountain layers. getPeaks() returns [{lon, lat, ele, volcano}]; before: a layer id to draw under. */
function owMountainsSetup(map, getPeaks, before) {
  try {
    ["mtn", "high", "snow", "volc"].forEach(function (k) { if (!map.hasImage("owm-" + k)) map.addImage("owm-" + k, owmTile(k), {pixelRatio: 2}); });
    if (!map.getSource("owmtn")) map.addSource("owmtn", {type: "geojson", data: {type: "FeatureCollection", features: []}});
    var b = before && map.getLayer(before) ? before : undefined, is = function (k) { return ["==", ["get", "k"], k]; };
    var add = function (spec) { if (!map.getLayer(spec.id)) map.addLayer(spec, b); };
    // cast shadows (south-east of each massif), soft at the edge
    var sh = OWM_LIGHT.noon;
    add({id: "ow-mtn-shadow", type: "fill", source: "owmtn", filter: ["in", ["get", "k"], ["literal", ["mtn", "volc"]]], paint: {"fill-color": "#140f0a", "fill-opacity": sh.so, "fill-translate": sh.t, "fill-antialias": true}});
    add({id: "ow-mtn-shadowsoft", type: "line", source: "owmtn", filter: ["in", ["get", "k"], ["literal", ["mtn", "volc"]]], paint: {"line-color": "#140f0a", "line-opacity": sh.so * .8, "line-width": 10, "line-blur": 9, "line-translate": sh.t}});
    add({id: "ow-mtn-edge", type: "line", source: "owmtn", filter: is("mtn"), paint: {"line-color": "#3b2c1b", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 1.5, 14, 4], "line-opacity": .85}});
    add({id: "ow-mtn", type: "fill", source: "owmtn", filter: is("mtn"), paint: {"fill-pattern": "owm-mtn", "fill-antialias": false}});
    add({id: "ow-mtn-highedge", type: "line", source: "owmtn", filter: is("high"), paint: {"line-color": "#2f2a24", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 1, 14, 3], "line-opacity": .75}});
    add({id: "ow-mtn-high", type: "fill", source: "owmtn", filter: is("high"), paint: {"fill-pattern": "owm-high", "fill-antialias": false}});
    add({id: "ow-mtn-snow", type: "fill", source: "owmtn", filter: is("snow"), paint: {"fill-pattern": "owm-snow", "fill-antialias": false}});
    add({id: "ow-mtn-snowedge", type: "line", source: "owmtn", filter: is("snow"), paint: {"line-color": "#55657a", "line-width": 1.5, "line-opacity": .7}});
    add({id: "ow-volc-edge", type: "line", source: "owmtn", filter: is("volc"), paint: {"line-color": "#1e1411", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 1.5, 14, 4], "line-opacity": .9}});
    add({id: "ow-volc", type: "fill", source: "owmtn", filter: is("volc"), paint: {"fill-pattern": "owm-volc", "fill-antialias": false}});
    add({id: "ow-mtn-shade", type: "fill", source: "owmtn", filter: is("shade"), paint: {"fill-color": "#1a120a", "fill-opacity": sh.do * .75, "fill-antialias": true}});
    add({id: "ow-mtn-lit", type: "fill", source: "owmtn", filter: is("lit"), paint: {"fill-color": sh.lc, "fill-opacity": sh.lo * .75, "fill-antialias": true}});
    var soft = ["interpolate", ["exponential", 1.6], ["zoom"], 8, 6, 12, 24, 15, 70];
    add({id: "ow-mtn-litsoft", type: "line", source: "owmtn", filter: is("lit"), paint: {"line-color": sh.lc, "line-opacity": sh.lo * .7, "line-width": soft, "line-blur": soft}});
    add({id: "ow-mtn-shadesoft", type: "line", source: "owmtn", filter: is("shade"), paint: {"line-color": "#1a120a", "line-opacity": sh.do * .7, "line-width": soft, "line-blur": soft}});
    add({id: "ow-volc-glow", type: "line", source: "owmtn", filter: is("core"), paint: {"line-color": "#ff7a2a", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 4, 14, 14], "line-blur": ["interpolate", ["linear"], ["zoom"], 8, 3, 14, 10], "line-opacity": .55}});
    add({id: "ow-volc-core", type: "fill", source: "owmtn", filter: is("core"), paint: {"fill-color": "#d9481e"}});
    add({id: "ow-volc-coreedge", type: "line", source: "owmtn", filter: is("core"), paint: {"line-color": "#2a120a", "line-width": 2}});
    add({id: "ow-volc-lava", type: "fill", source: "owmtn", filter: is("lava"), paint: {"fill-color": "#ffb84a"}});
    var refresh = function () {
      if (!map.getSource("owmtn")) return;
      var peaks = (getPeaks() || []).filter(function (p) { return p.kind !== "hill"; }).sort(function (x, y) { return (y.volcano ? 1e5 : y.ele || 0) - (x.volcano ? 1e5 : x.ele || 0); }).slice(0, 260);
      var key = peaks.length + ":" + peaks.reduce(function (s, p) { return s + p.lon * 7 + p.lat * 13; }, 0).toFixed(3);
      if (key === OWM.key) return; OWM.key = key; OWM.volc = peaks.some(function (p) { return p.volcano; });
      map.getSource("owmtn").setData(owmShapes(peaks));
    };
    refresh(); OWM.per = ""; owmLight(map); owmPulse(map);
    if (!map._owmHook) { map._owmHook = true; map.on("idle", function () { if (map.getSource("owmtn")) { refresh(); owmLight(map); owmPulse(map); } }); }
    OWM.refresh = refresh;
  } catch (e) { console.warn("mountains", e); }
}
function owMountainsOff(map) {
  ["ow-mtn-shadow", "ow-mtn-shadowsoft", "ow-mtn-shade", "ow-mtn-lit", "ow-mtn-litsoft", "ow-mtn-shadesoft", "ow-mtn-edge", "ow-mtn", "ow-mtn-highedge", "ow-mtn-high", "ow-mtn-snow", "ow-mtn-snowedge", "ow-volc-edge", "ow-volc", "ow-volc-glow", "ow-volc-core", "ow-volc-coreedge", "ow-volc-lava"].forEach(function (id) { if (map.getLayer(id)) map.removeLayer(id); });
  if (map.getSource("owmtn")) map.removeSource("owmtn"); OWM.key = "";
}
// ---------- light: shadows, sunlit slopes and the lava glow follow the time of day ----------
// t: shadow offset in pixels (x, y), so: shadow strength, lc/lo: light colour and strength, do: shade strength, glow: lava glow strength
var OWM_LIGHT = {
  dawn: {t: [14, 6], so: .34, lc: "#ffd2b0", lo: .2, do: .22, glow: .65},
  morning: {t: [9, 7], so: .3, lc: "#fff4d6", lo: .2, do: .18, glow: .5},
  noon: {t: [5, 5], so: .26, lc: "#fffbe8", lo: .16, do: .14, glow: .45},
  golden: {t: [15, 7], so: .36, lc: "#ffc27a", lo: .24, do: .24, glow: .7},
  night: {t: [6, 6], so: .2, lc: "#9fb4ff", lo: .08, do: .3, glow: 1}};
function owmLight(map) {
  if (!map || !map.getLayer("ow-mtn-shadow")) return;
  var per = typeof todPeriod === "function" ? todPeriod() : "noon", L = OWM_LIGHT[per] || OWM_LIGHT.noon;
  if (OWM.per === per) return; OWM.per = per; OWM.glow = L.glow;
  try {
    map.setPaintProperty("ow-mtn-shadow", "fill-translate", L.t); map.setPaintProperty("ow-mtn-shadow", "fill-opacity", L.so);
    map.setPaintProperty("ow-mtn-shadowsoft", "line-translate", L.t); map.setPaintProperty("ow-mtn-shadowsoft", "line-opacity", L.so * .8);
    map.setPaintProperty("ow-mtn-shade", "fill-opacity", L.do * .75); map.setPaintProperty("ow-mtn-shadesoft", "line-opacity", L.do * .7);
    ["ow-mtn-lit"].forEach(function (id) { map.setPaintProperty(id, "fill-color", L.lc); map.setPaintProperty(id, "fill-opacity", L.lo * .75); });
    map.setPaintProperty("ow-mtn-litsoft", "line-color", L.lc); map.setPaintProperty("ow-mtn-litsoft", "line-opacity", L.lo * .7);
    map.setPaintProperty("ow-volc-lava", "fill-color", per === "night" ? "#ffd36a" : "#ffb84a");
  } catch (e) {}
}
/** The crater glow breathes (about 6 updates a second, only while the volcano layers exist and the page is visible). */
function owmPulse(map) {
  if (OWM.pulse) return;
  OWM.pulse = setInterval(function () {
    if (!map.getLayer("ow-volc-glow")) { clearInterval(OWM.pulse); OWM.pulse = 0; return; }
    if (document.hidden || !OWM.volc) return; // no volcano among the peaks: nothing to breathe, and the map can rest
    try { if (map.getLayoutProperty("ow-volc-glow", "visibility") === "none") return; } catch (e) { return; }
    var t = Date.now() / 1000, g = OWM.glow || .5, w = .75 + .25 * Math.sin(t * 2.1) + .08 * Math.sin(t * 5.3);
    try { map.setPaintProperty("ow-volc-glow", "line-opacity", Math.min(1, g * w)); } catch (e) {}
  }, 170);
}
/* v0.80: what a peak really is. OpenStreetMap tags every volcanic landform natural=volcano, old cinder cones too:
   Ligñon Hill in Legazpi (156 m, a prehistoric cinder cone) and the low cones round Camalig were drawn as erupting
   volcanoes as big as Mayon. The map tiles carry no status (active or extinct), so height decides:
   - volcano: tagged volcano and at least 1000 m high, or a known active volcano lower than that (Taal 311 m and others);
   - mountain: 600 m or more (a volcanic cone this high is drawn as a mountain);
   - hill: lower, and named or at least 80 m (unnamed bumps are left out). Hills get a small sprite, no rocky ground. */
var OWM_LOWVOLC = /\b(taal|stromboli|vulcano|krakatau|krakatoa|didicas|soufri[eè]re hills|camiguin de babuyanes|mount smith|nishinoshima|kavachi)\b/i;
function owmKind(cls, ele, name) {
  if (cls === "volcano" && (ele >= 1000 || OWM_LOWVOLC.test(name || ""))) return "volcano";
  if (ele >= 600) return "mountain";
  return "hill";
}
/** Peaks from the map's vector tiles (OpenMapTiles mountain_peak): [{lon, lat, ele, name, kind, volcano}]. */
function owPeaksFromTiles(map) {
  var seen = {}, out = [];
  try {
    map.querySourceFeatures("m", {sourceLayer: "mountain_peak"}).forEach(function (f) {
      var c = f.geometry && f.geometry.coordinates, p = f.properties || {}; if (!c) return;
      var cls = p["class"], ele = +p.ele || 0, name = p.name || p["name:latin"] || p.name_en || "";
      if (cls !== "volcano" && cls !== "peak") return;
      var kind = owmKind(cls, ele, name);
      if (kind === "hill" && !name && ele < 80) return;
      var k = c[0].toFixed(4) + "," + c[1].toFixed(4); if (seen[k]) return; seen[k] = 1;
      out.push({lon: c[0], lat: c[1], ele: ele, name: name, kind: kind, volcano: kind === "volcano"});
    });
  } catch (e) {}
  // a summit with no height given that sits on a mountain or volcano (Malinao's North and South Summit) is part of it, not a hill
  var big = out.filter(function (p) { return p.kind !== "hill"; });
  var near = function (p, q, m) { var dx = (p.lon - q.lon) * 111320 * Math.cos(p.lat * Math.PI / 180), dy = (p.lat - q.lat) * 110540; return dx * dx + dy * dy < m * m; };
  return out.filter(function (p) {
    // the same summit mapped twice, once as a volcano and once as a peak (Masaraga), is the volcano
    if (p.kind === "mountain" && big.some(function (q) { return q.volcano && Math.abs(q.ele - p.ele) <= 50 && near(p, q, 3500); })) return false;
    if (p.kind !== "hill" || p.ele) return true;
    return !big.some(function (q) { var dx = (p.lon - q.lon) * 111320 * Math.cos(p.lat * Math.PI / 180), dy = (p.lat - q.lat) * 110540; return dx * dx + dy * dy < 4000 * 4000; });
  });
}
