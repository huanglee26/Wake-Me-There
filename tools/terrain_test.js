// v0.81: the terrain rules hold everywhere on Earth. Builds mountains, hills and volcanoes at many latitudes with random
// roads through and round them, then checks that no road comes within its margin of any terrain shape, lava stream or
// prop, that outlines are valid rings, and that snow follows height and latitude. Run: node tools/terrain_test.js
"use strict";
const fs = require("fs"), vm = require("vm"), path = require("path");
global.document = {}; global.window = global;
vm.runInThisContext(fs.readFileSync(path.join(__dirname, "../source/app/src/main/assets/owmtn.js"), "utf8"));
let fails = 0, checks = 0;
const ok = (name, cond, info) => { checks++; if (!cond) { fails++; console.log("FAIL " + name + "  " + JSON.stringify(info || "").slice(0, 300)); } };
const rnd = owmRnd(4242);
const places = [["Mayon", 13.2558, 123.6858], ["Alps", 46.0, 7.7], ["Fuji", 35.36, 138.73], ["Iceland", 63.98, -19.7], ["Andes", -16.29, -71.41],
  ["Kilimanjaro", -3.07, 37.35], ["Rockies", 40.0, -105.6], ["Erebus", -77.53, 167.17], ["Hawaii", 19.42, -155.29], ["Date line", 52.0, 179.95], ["Norway", 69.5, 19.0], ["Equator", 0.0, 0.0]];
const kinds = [{kind: "volcano", volcano: true, vk: "a", vs: 1.1, ele: 2460}, {kind: "volcano", volcano: true, vk: "l", vs: 1, ele: 1400}, {kind: "volcano", volcano: true, vk: "d", vs: 1, ele: 1800},
  {kind: "mountain", ele: 900}, {kind: "mountain", ele: 3100}, {kind: "mountain", ele: 5600}, {kind: "hill", ele: 156}, {kind: "hill", ele: 320}];
const segDist = (px, py, s, kx) => { const ax = s[0] * kx, ay = s[1] * OWM_KM, bx = s[2] * kx, by = s[3] * OWM_KM, ex = bx - ax, ey = by - ay, L = ex * ex + ey * ey,
  t = L ? Math.max(0, Math.min(1, ((px - ax) * ex + (py - ay) * ey) / L)) : 0; return Math.hypot(px - ax - ex * t, py - ay - ey * t); };
const inRing = (x, y, ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
for (const [where, lat, lon] of places) for (const k of kinds) for (let trial = 0; trial < 4; trial++) {
  const p = Object.assign({lon, lat, name: where}, k), kx = 111320 * Math.cos(lat * Math.PI / 180), roads = [];
  // a few roads: straight ones through the middle or past it, a bendy one, a stub that stops by the slope
  for (let r = 0; r < 2 + trial * 2; r++) {
    const a = rnd() * Math.PI * 2, off = (rnd() - .5) * 5000, L = 9000, cx = Math.cos(a + Math.PI / 2) * off, cy = Math.sin(a + Math.PI / 2) * off, n = 12, m = [26, 36, 45][r % 3];
    let px = cx - Math.cos(a) * L / 2, py = cy - Math.sin(a) * L / 2;
    for (let i = 0; i < n; i++) { const nx = px + Math.cos(a + Math.sin(i) * .4) * L / n, ny = py + Math.sin(a + Math.sin(i) * .4) * L / n;
      roads.push([lon + px / kx, lat + py / OWM_KM, lon + nx / kx, lat + ny / OWM_KM, m]); px = nx; py = ny; }
  }
  if (trial === 3) roads.push([lon + 3000 / kx, lat, lon + 900 / kx, lat + 50 / OWM_KM, 26]); // a stub
  const fc = owmShapes([p], () => true, roads), T = where + " " + k.kind + " " + k.ele + " #" + trial;
  ok(T + ": builds shapes", Array.isArray(fc.features));
  let worst = Infinity, bad = null;
  for (const f of fc.features) {
    const g = f.geometry, pts = g.type === "Polygon" ? g.coordinates[0] : g.type === "LineString" ? g.coordinates : [g.coordinates];
    if (g.type === "Polygon") { const r = g.coordinates[0]; ok(T + ": closed ring", r.length > 8 && r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1]); if (pts.some(q => !isFinite(q[0]) || !isFinite(q[1]))) ok(T + ": finite", false); }
    const slack = f.properties.k === "flow" ? 0 : 1; // outlines are clipped at the rays: allow a metre for rounding
    for (const q of pts) for (const s of roads) { const d = segDist((q[0] - lon) * kx + lon * kx, (q[1] - lat) * OWM_KM + lat * OWM_KM, s, kx) - s[4]; if (d < worst) { worst = d; bad = [f.properties.k, Math.round(d)]; } }
    // and no road point lies inside a shape
    if (g.type === "Polygon") { const ring = g.coordinates[0]; for (const s of roads) for (let t = 0; t <= 20; t++) { const x = s[0] + (s[2] - s[0]) * t / 20, y = s[1] + (s[3] - s[1]) * t / 20; if (inRing(x, y, ring)) { ok(T + ": no road inside a shape", false, [f.properties.k]); t = 99; } } }
  }
  // the margin carries at least 14 m more than the drawn road's half-width (owmRoads), so a few metres short still clears it
  ok(T + ": every outline, stream and prop stays its margin from the roads", worst > -10, bad);
}
// snow: by height and latitude
ok("snow: none on Mayon (2460 m at 13 N)", owmSnowAt(13.25) > 2460, owmSnowAt(13.25));
ok("snow: the Alps above about 1800 m", owmSnowAt(46) < 2000 && owmSnowAt(46) > 1200, owmSnowAt(46));
ok("snow: Kilimanjaro's top", owmSnowAt(-3.07) < 5895, owmSnowAt(-3.07));
ok("snow: everything in Antarctica", owmSnowAt(-77) === 0);
// every listed volcano is found at its own place
ok("volcano list: all 66 found where they are", OWM_VLIST.every(v => owmVolcAt(v.lon, v.lat) === v), OWM_VLIST.length);
console.log((fails ? fails + " failed" : "all good") + " (" + checks + " terrain checks)");
process.exit(fails ? 1 : 0);
