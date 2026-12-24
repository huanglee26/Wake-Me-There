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
    if (p.volcano) {
      out.push(owmFeature("volc", p.lon, p.lat, 1500, seed));
      out.push(owmFeature("core", p.lon, p.lat + .0006, 360, seed + 7));
      out.push(owmFeature("lava", p.lon, p.lat + .0006, 170, seed + 11));
      return;
    }
    var e = Math.max(500, Math.min(4500, p.ele || 800)), r = 750 + e * .55; // neighbours in a range overlap into one massif
    out.push(owmFeature("mtn", p.lon, p.lat, r, seed));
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
    add({id: "ow-mtn-edge", type: "line", source: "owmtn", filter: is("mtn"), paint: {"line-color": "#3b2c1b", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 1.5, 14, 4], "line-opacity": .85}});
    add({id: "ow-mtn", type: "fill", source: "owmtn", filter: is("mtn"), paint: {"fill-pattern": "owm-mtn", "fill-antialias": false}});
    add({id: "ow-mtn-highedge", type: "line", source: "owmtn", filter: is("high"), paint: {"line-color": "#2f2a24", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 1, 14, 3], "line-opacity": .75}});
    add({id: "ow-mtn-high", type: "fill", source: "owmtn", filter: is("high"), paint: {"fill-pattern": "owm-high", "fill-antialias": false}});
    add({id: "ow-mtn-snow", type: "fill", source: "owmtn", filter: is("snow"), paint: {"fill-pattern": "owm-snow", "fill-antialias": false}});
    add({id: "ow-mtn-snowedge", type: "line", source: "owmtn", filter: is("snow"), paint: {"line-color": "#55657a", "line-width": 1.5, "line-opacity": .7}});
    add({id: "ow-volc-edge", type: "line", source: "owmtn", filter: is("volc"), paint: {"line-color": "#1e1411", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 1.5, 14, 4], "line-opacity": .9}});
    add({id: "ow-volc", type: "fill", source: "owmtn", filter: is("volc"), paint: {"fill-pattern": "owm-volc", "fill-antialias": false}});
    add({id: "ow-volc-glow", type: "line", source: "owmtn", filter: is("core"), paint: {"line-color": "#ff7a2a", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 4, 14, 14], "line-blur": ["interpolate", ["linear"], ["zoom"], 8, 3, 14, 10], "line-opacity": .55}});
    add({id: "ow-volc-core", type: "fill", source: "owmtn", filter: is("core"), paint: {"fill-color": "#d9481e"}});
    add({id: "ow-volc-coreedge", type: "line", source: "owmtn", filter: is("core"), paint: {"line-color": "#2a120a", "line-width": 2}});
    add({id: "ow-volc-lava", type: "fill", source: "owmtn", filter: is("lava"), paint: {"fill-color": "#ffb84a"}});
    var refresh = function () {
      if (!map.getSource("owmtn")) return;
      var peaks = (getPeaks() || []).slice().sort(function (x, y) { return (y.volcano ? 1e5 : y.ele || 0) - (x.volcano ? 1e5 : x.ele || 0); }).slice(0, 260);
      var key = peaks.length + ":" + peaks.reduce(function (s, p) { return s + p.lon * 7 + p.lat * 13; }, 0).toFixed(3);
      if (key === OWM.key) return; OWM.key = key;
      map.getSource("owmtn").setData(owmShapes(peaks));
    };
    refresh();
    if (!map._owmHook) { map._owmHook = true; map.on("idle", function () { if (map.getSource("owmtn")) refresh(); }); }
    OWM.refresh = refresh;
  } catch (e) { console.warn("mountains", e); }
}
function owMountainsOff(map) {
  ["ow-mtn-edge", "ow-mtn", "ow-mtn-highedge", "ow-mtn-high", "ow-mtn-snow", "ow-mtn-snowedge", "ow-volc-edge", "ow-volc", "ow-volc-glow", "ow-volc-core", "ow-volc-coreedge", "ow-volc-lava"].forEach(function (id) { if (map.getLayer(id)) map.removeLayer(id); });
  if (map.getSource("owmtn")) map.removeSource("owmtn"); OWM.key = "";
}
/** Peaks from the map's vector tiles (OpenMapTiles mountain_peak): mountains from 500 m up, and every volcano. */
function owPeaksFromTiles(map) {
  var seen = {}, out = [];
  try {
    map.querySourceFeatures("m", {sourceLayer: "mountain_peak"}).forEach(function (f) {
      var c = f.geometry && f.geometry.coordinates, p = f.properties || {}; if (!c) return;
      var vol = p["class"] === "volcano", ele = +p.ele || 0; if (!vol && (p["class"] !== "peak" || ele < 500)) return;
      var k = c[0].toFixed(4) + "," + c[1].toFixed(4); if (seen[k]) return; seen[k] = 1;
      out.push({lon: c[0], lat: c[1], ele: ele, volcano: vol});
    });
  } catch (e) {}
  return out;
}
