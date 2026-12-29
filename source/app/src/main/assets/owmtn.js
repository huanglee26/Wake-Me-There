"use strict";
/* Mountains and volcanoes on the adventure map.
   v0.81: drawn the way Driftward draws them (game/peaks.js), as ground and not as a picture laid on top:
   - a mountain rises in terraces, each with its own cliff face on the south side, rock on top with grass on the lower
     steps, snow by height and latitude, boulders at its foot and firs on its ledges;
   - a volcano stands in a wide field of grey ash, rises in ash terraces to a crater, and by its kind (Driftward's list of
     real volcanoes) holds a lava pool with three lava streams running down its flanks and smoke, a crater lake, or a cold
     floor; dead trees, moss stones and boulders lie on the ash.
   Every shape comes from the peak's place, so it is the same on every visit. Layer ids keep "ow-mtn" (rock) and "ow-volc"
   (ash): towns keep off them (dwlook.js dwpMask) and volcano monsters live on the ash (map-sharp.mjs). */

var OWM = {key: "", last: 0};

function owmRnd(seed) { var s = (Math.abs(Math.floor(seed)) % 2147483646) + 1; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
function owmHash(x, y, k) { var n = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
/** Value noise that repeats every S pixels (so a pattern tiles without seams), -0.5 to 0.5. */
function owmVN(x, y, cell, S, k) {
  var n = S / cell, gx = x / cell, gy = y / cell, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
  var h = function (i, j) { return owmHash(((i % n) + n) % n, ((j % n) + n) % n, k); };
  var sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  var a = h(x0, y0) + (h(x0 + 1, y0) - h(x0, y0)) * sx, b = h(x0, y0 + 1) + (h(x0 + 1, y0 + 1) - h(x0, y0 + 1)) * sx;
  return a + (b - a) * sy - .5;
}

// ---------- the real volcanoes (Driftward's list, game/peaks.js MTV): name, latitude, longitude, kind (a lava, l lake, d asleep), size
var OWM_VLIST = "Mayon|13.257|123.685|a|1.1;Taal|14.01|120.99|l|1;Pinatubo|15.14|120.35|l|1;Kanlaon|10.41|123.13|a|.9;Apo|6.987|125.271|d|1;Fuji|35.361|138.727|d|1.2;Sakurajima|31.585|130.657|a|.8;Aso|32.884|131.104|a|1;Krakatau|-6.102|105.423|a|.8;Merapi|-7.54|110.446|a|1;Bromo|-7.942|112.95|a|.9;Tambora|-8.25|118|l|1.1;Rinjani|-8.42|116.47|l|.9;Kelimutu|-8.77|121.82|l|.8;Agung|-8.343|115.508|a|.8;Kerinci|-1.697|101.264|a|1;Etna|37.748|14.999|a|1.2;Vesuvius|40.821|14.426|d|.9;Teide|28.272|-16.642|d|.9;Hekla|63.98|-19.7|a|1;Katla|63.63|-19.05|a|1;Krafla|65.73|-16.78|a|.9;Ararat|39.702|44.298|d|1.2;Damavand|35.955|52.11|d|1.2;Elbrus|43.355|42.439|d|1.2;Kilimanjaro|-3.076|37.353|d|1.25;Nyiragongo|-1.52|29.25|a|1;Lengai|-2.764|35.914|a|.9;Erta Ale|13.6|40.67|a|1;Mount Cameroon|4.217|9.173|a|1;Jebel Marra|12.95|24.27|l|1;Emi Koussi|19.79|18.55|d|1.1;Piton de la Fournaise|-21.244|55.708|a|.8;Erebus|-77.53|167.17|a|1.1;Kilauea|19.421|-155.287|a|.9;Mauna Loa|19.475|-155.608|a|1.1;Mount St. Helens|46.2|-122.18|a|1;Rainier|46.853|-121.76|d|1.2;Mount Hood|45.374|-121.696|d|1;Mount Mazama|42.94|-122.1|l|1.1;Shasta|41.409|-122.195|d|1.1;Redoubt|60.485|-152.742|a|1;Katmai|58.28|-154.96|l|1;Popocatépetl|19.023|-98.622|a|1.1;Colima|19.514|-103.62|a|1;Fuego|14.473|-90.88|a|1;Masaya|11.984|-86.161|a|.8;Arenal|10.463|-84.703|a|.9;Cotopaxi|-.677|-78.436|a|1.1;Chimborazo|-1.469|-78.817|d|1.2;Nevado del Ruiz|4.895|-75.322|d|1.1;Misti|-16.294|-71.409|d|1.1;Lascar|-23.37|-67.73|a|1;Ojos del Salado|-27.109|-68.541|d|1.2;Villarrica|-39.42|-71.93|a|1;Osorno|-41.1|-72.493|d|1;Klyuchevskaya|56.056|160.644|a|1.2;Kronotsky|54.753|160.533|d|1;Paektu|41.998|128.078|l|1.1;Hallasan|33.362|126.529|l|.8;Tavurvur|-4.24|152.21|a|.8;Ulawun|-5.05|151.33|a|1;Yasur|-19.53|169.44|a|.7;Ruapehu|-39.28|175.57|l|1.1;Taranaki|-39.297|174.064|d|1.1;Mount Pelée|14.8|-61.17|a|.7"
  .split(";").map(function (r) { var q = r.split("|"); return {name: q[0], lat: +q[1], lon: +q[2], k: q[3], s: +q[4]}; });
/** The listed volcano within 8 km of a spot, or null. */
function owmVolcAt(lon, lat) {
  var best = null, bd = 8000 * 8000, kx = 111320 * Math.cos(lat * Math.PI / 180);
  OWM_VLIST.forEach(function (v) { var dx = (v.lon - lon) * kx, dy = (v.lat - lat) * 110540, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = v; } });
  return best;
}
/** Where snow lies on a mountain, in metres: high near the equator, low towards the poles (Mayon 2460 m at 13° has none, the Alps do). */
function owmSnowAt(lat) { var a = Math.abs(lat); return a >= 60 ? 0 : Math.max(250, 5200 - a * 75); }

// ---------- shapes ----------
var OWM_KM = 110540;
/** A smoothed ring of radius factors (about 1) for an irregular outline: n points, rough: how much it varies. */
function owmJit(seed, n, rough) {
  var r = owmRnd(seed), j = [], o = [], m = n * 3;
  for (var i = 0; i < n; i++) j.push(1 - rough / 2 + r() * rough);
  for (var q = 0; q < m; q++) { // n broad bumps, smoothed, then three points each with a small wobble so long edges are never straight
    var f = q / 3, a = Math.floor(f), t = f - a, s = t * t * (3 - 2 * t), v0 = (j[(a + n - 1) % n] + j[a % n] * 2 + j[(a + 1) % n]) / 4, v1 = (j[a % n] + j[(a + 1) % n] * 2 + j[(a + 2) % n]) / 4;
    o.push(v0 + (v1 - v0) * s + (r() - .5) * rough * .12);
  }
  return o;
}
/** A polygon round lon/lat: radius rM metres, outline jit, centre moved dx/dy metres (y north), squash y by .92.
    While OWM.cs holds the roads round this peak, the outline stops short of them (v0.81: no road crosses the terrain);
    null when almost nothing is left. */
function owmPoly(lon, lat, rM, jit, dx, dy) {
  var k = 111320 * Math.cos(lat * Math.PI / 180), n = jit.length, ring = [], lim = OWM.cs ? owmLimits(OWM.cs, dx || 0, (dy || 0) / .92, n) : null, full = 0, kept = 0;
  for (var i = 0; i < n; i++) {
    if (lim && lim[i] < Math.max(8, rM * .15)) return null; // a road through or close by the middle: only a sliver would be left
    var a = i / n * Math.PI * 2, d0 = rM * jit[i], d = lim ? Math.min(d0, lim[i]) : d0;
    full += d0 * d0; kept += d * d;
    ring.push([lon + (Math.cos(a) * d + (dx || 0)) / k, lat + (Math.sin(a) * d * .92 + (dy || 0)) / OWM_KM]);
  }
  if (lim && kept < full * .06) return null;
  ring.push(ring[0]);
  return {type: "Polygon", coordinates: [ring]};
}

// ---------- roads keep the terrain off them ----------
/** Road segments from the map tiles, in lon/lat with a margin in metres. Footpaths are left out: they go under the terrain. */
/* Roads are drawn some pixels wide whatever the zoom, so further out they cover more ground: the margin is the drawn
   half-width (with its edge) at the zoom the terrain is built for, in metres, and never less than the road itself. */
var OWM_RW = {big: [6, 1.5, 12, 6, 16, 18, 18, 44], main: [10, 2, 14, 7, 16, 14, 18, 34], minor: [13, 2, 15, 7, 17, 16, 18, 24], rail: [9, .8, 14, 2, 18, 4]};
function owmRoadPx(w, z) { if (z <= w[0]) return w[1]; for (var i = 2; i < w.length; i += 2) if (z <= w[i]) return w[i - 1] + (w[i + 1] - w[i - 1]) * (z - w[i - 2]) / (w[i] - w[i - 2]); return w[w.length - 1]; }
function owmRoads(map) {
  var segs = [], z = map.getZoom(), mpp = 156543 * Math.cos(map.getCenter().lat * Math.PI / 180) / Math.pow(2, z), M = {};
  [["big", 45], ["main", 36], ["minor", 26], ["rail", 30]].forEach(function (q) { M[q[0]] = Math.max(q[1], (owmRoadPx(OWM_RW[q[0]], z) + 4) / 2 * mpp + 14); });
  try {
    map.querySourceFeatures("m", {sourceLayer: "transportation"}).forEach(function (f) {
      var q = f.properties || {}, cl = q["class"] || ""; if (cl === "path" || cl === "ferry" || q.brunnel === "tunnel") return;
      var m = /motorway|trunk/.test(cl) ? M.big : /primary|secondary|tertiary/.test(cl) ? M.main : /rail|transit/.test(cl) ? M.rail : M.minor;
      var g = f.geometry, lines = g.type === "LineString" ? [g.coordinates] : g.type === "MultiLineString" ? g.coordinates : [];
      lines.forEach(function (l) { for (var i = 0; i + 1 < l.length; i++) segs.push([l[i][0], l[i][1], l[i + 1][0], l[i + 1][1], m]); });
    });
  } catch (e) {}
  return segs;
}
/** The roads within rM metres of a peak, in metres from it (y divided by .92, the squash of the outlines). */
function owmRoadsNear(segs, lon, lat, rM) {
  var kx = 111320 * Math.cos(lat * Math.PI / 180), ky = OWM_KM / .92, out = [], r2 = rM * rM, bx = rM / kx, by = rM / OWM_KM;
  segs.forEach(function (s) {
    if ((s[0] < lon - bx && s[2] < lon - bx) || (s[0] > lon + bx && s[2] > lon + bx) || (s[1] < lat - by && s[3] < lat - by) || (s[1] > lat + by && s[3] > lat + by)) return; // quick: well away
    var x1 = (s[0] - lon) * kx, y1 = (s[1] - lat) * ky, x2 = (s[2] - lon) * kx, y2 = (s[3] - lat) * ky;
    var ex = x2 - x1, ey = y2 - y1, L = ex * ex + ey * ey, t = L ? Math.max(0, Math.min(1, -(x1 * ex + y1 * ey) / L)) : 0, cx = x1 + ex * t, cy = y1 + ey * t;
    if (cx * cx + cy * cy < r2) out.push([x1, y1, x2, y2, s[4] / .92]); // a margin good in every direction of the squashed space
  });
  return out;
}
/** How far each of n rays from (cx, cy) may run before it comes within a road's margin. */
function owmLimits(cs, cx, cy, n) {
  var lim = new Array(n).fill(Infinity), TAU = Math.PI * 2;
  cs.forEach(function (s) {
    var x1 = s[0] - cx, y1 = s[1] - cy, x2 = s[2] - cx, y2 = s[3] - cy, m = s[4], ex = x2 - x1, ey = y2 - y1;
    var a1 = Math.atan2(y1, x1), a2 = Math.atan2(y2, x2), da = a2 - a1; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU;
    var d1 = Math.hypot(x1, y1), d2 = Math.hypot(x2, y2);
    // the rays that cross the segment
    var i0 = Math.floor(Math.min(a1, a1 + da) / TAU * n) - 1, i1 = Math.ceil(Math.max(a1, a1 + da) / TAU * n) + 1;
    for (var i = i0; i <= i1; i++) {
      var a = i / n * TAU, ux = Math.cos(a), uy = Math.sin(a), den = ux * ey - uy * ex; if (Math.abs(den) < 1e-9) continue;
      var d = (x1 * ey - y1 * ex) / den, t = (x1 * uy - y1 * ux) / den; if (d <= 0 || t < 0 || t > 1) continue;
      // back off far enough to be m metres from the road itself, not only along the ray (a road met at a slant is nearer)
      var sn = Math.abs(den) / (Math.hypot(ex, ey) || 1), back = m / Math.max(sn, .12), j = ((i % n) + n) % n; if (d - back < lim[j]) lim[j] = d - back;
    }
    // and the rays that pass close to an end of it (a road that stops by the slope)
    // (always the two rays either side of the end and one more each way, so no edge between two rays runs round it)
    [[a1, d1], [a2, d2]].forEach(function (e) { if (e[1] < 1) { lim.fill(0); return; } var w = Math.asin(Math.min(1, m / e[1])), j0 = Math.floor((e[0] - w) / TAU * n) - 1, j1 = Math.ceil((e[0] + w) / TAU * n) + 1;
      for (var j = j0; j <= j1; j++) { var q = ((j % n) + n) % n; if (e[1] - m < lim[q]) lim[q] = e[1] - m; } });
  });
  // no thin spikes between two cuts: each ray goes no further than its neighbours two either side allow, plus a little
  var out = lim.slice();
  for (var i = 0; i < n; i++) { var lo = Infinity; for (var k = -2; k <= 2; k++) lo = Math.min(lo, lim[(i + k + n) % n] + Math.abs(k) * 40); out[i] = Math.min(lim[i], lo); }
  return out;
}
/** True when a spot (metres from the peak, y north) is clear of every road round it, with room to spare. */
function owmClear(dx, dy, extra) {
  var cs = OWM.cs; if (!cs) return true; var X = dx, Y = dy / .92;
  return !cs.some(function (s) { var ex = s[2] - s[0], ey = s[3] - s[1], L = ex * ex + ey * ey, t = L ? Math.max(0, Math.min(1, ((X - s[0]) * ex + (Y - s[1]) * ey) / L)) : 0;
    return Math.hypot(X - s[0] - ex * t, Y - s[1] - ey * t) < s[4] + (extra || 0); });
}
/** Two outlines blended: b (0 to 1) of the shared one, the rest its own. */
function owmMix(a, own, b) { return a.map(function (v, i) { return v * b + own[i] * (1 - b); }); }
function owmPt(lon, lat, dx, dy) { return [lon + dx / (111320 * Math.cos(lat * Math.PI / 180)), lat + dy / OWM_KM]; }

/** Peaks to shapes. peaks: [{lon, lat, ele, kind, volcano, vk, vs}]; roads: segments from owmRoads (the terrain keeps
    off them). Props (stones, firs, smoke) only for the nearest few. */
function owmShapes(peaks, near, roads) {
  var out = [], props = 0;
  try { peaks.forEach(function (p, idx) {
    var seed = Math.round(p.lon * 1e3) * 31 + Math.round(p.lat * 1e3), rnd = owmRnd(seed + 99), snow = owmSnowAt(p.lat), withProps = near(p) && props++ < 24;
    OWM.cs = roads && roads.length ? owmRoadsNear(roads, p.lon, p.lat, 4600) : null; if (OWM.cs && !OWM.cs.length) OWM.cs = null;
    var F = function (geom, prop) { if (geom) out.push({type: "Feature", properties: prop, geometry: geom}); };
    var prop = function (dx, dy, icon) { if (owmClear(dx, dy, 10)) F({type: "Point", coordinates: owmPt(p.lon, p.lat, dx, dy)}, {k: "prop", i: icon}); };
    if (p.kind === "hill") { // v0.81: a hill is ground too: two or three grassy steps with earth banks
      var Rh = Math.max(160, Math.min(900, 120 + (p.ele || 110) * 1.6)), nh = (p.ele || 0) >= 200 ? 3 : 2, bh = owmJit(seed, 30, .3), hh = Rh * .06;
      for (var v = 0; v < nh; v++) {
        var rv = Rh * [1, .66, .38][v], jv = owmMix(bh, owmJit(seed + 10 + v, 30, .34), .5);
        F(owmPoly(p.lon, p.lat, rv, jv, 0, -hh), {k: "tier", p: "owm2-earth", o: v * 2, e: 0});
        F(owmPoly(p.lon, p.lat, rv, jv, 0, 0), {k: "tier", p: v ? "owm2-grass2" : "owm2-grass", o: v * 2 + 1, e: 1, base: v === 0 ? 1 : 0, fc: "#7fbd50"});
      }
      if (withProps) for (var hq = 0; hq < 10; hq++) { var ah = rnd() * Math.PI * 2, dh = Rh * (.2 + rnd() * .7); prop(Math.cos(ah) * dh, Math.sin(ah) * dh * .92, rnd() < .6 ? "owm2-stone" : "owm2-moss"); }
      return;
    }
    if (p.volcano) {
      var vk = p.vk || "d", R = Math.max(900, Math.min(1700, 500 + (p.ele || 1000) * .45)) * Math.max(.75, Math.min(1.25, p.vs || 1));
      var base = owmJit(seed, 40, .26), N = 4, h = R * .045;
      // the field of ash, its edge fading into the land
      F(owmPoly(p.lon, p.lat, R * 1.5, owmMix(base, owmJit(seed + 1, 40, .4), .4)), {k: "ash"});
      // terraces of ash, each with a cliff face on its south side; above the snow line they are white
      for (var t = 0; t < N; t++) {
        var rt = R * [1, .78, .58, .4][t], jt = owmMix(base, owmJit(seed + 10 + t, 40, .3), .55), el = (p.ele || 1500) * (.35 + .65 * (t + 1) / N), sn = el >= snow;
        F(owmPoly(p.lon, p.lat, rt, jt, 0, -h), {k: "tier", p: sn ? "owm2-snowface" : "owm2-ashface", o: t * 2, e: 0});
        F(owmPoly(p.lon, p.lat, rt, jt, 0, 0), {k: "tier", p: sn ? "owm2-snowtop" : "owm2-ashtop", o: t * 2 + 1, e: 1, base: t === 0 ? 1 : 0, fc: ""});
      }
      // the crater: its far wall, then the pool (lava), the lake or the cold floor
      var rc = R * .24, jc = owmJit(seed + 30, 28, .14);
      F(owmPoly(p.lon, p.lat, rc, jc, 0, 0), {k: "tier", p: "owm2-ashface", o: 8, e: 1});
      var pool = owmPoly(p.lon, p.lat, rc * .84, jc, 0, -rc * .14);
      if (vk === "l") F(pool, {k: "lake"});
      else F(pool, {k: "pool", p: vk === "a" ? "owm2-lava" : "owm2-crater", lava: vk === "a" ? 1 : 0});
      if (vk === "a") {
        // three streams of lava from the rim down the flanks (as in Driftward: mtLava)
        var a0 = Math.PI * 1.5 + (rnd() - .5) * 1.1, wm = R * .03;
        for (var s = 0; s < 3; s++) {
          var a = a0 + (s - 1) * (1.55 + (rnd() - .5) * .5), len = R * (.62 + .33 * rnd()), line = [];
          for (var q = 0; q <= 14; q++) { var tq = rc * .85 + (len - rc * .85) * q / 14, side = Math.sin(q * .9 + s * 2.3) * R * .045 * Math.min(1, q / 4);
            var fx = Math.cos(a) * tq - Math.sin(a) * side, fy = (Math.sin(a) * tq + Math.cos(a) * side) * .92;
            if (!owmClear(fx, fy, wm * 2)) break; // the stream stops before a road
            line.push(owmPt(p.lon, p.lat, fx, fy)); }
          if (line.length > 1) F({type: "LineString", coordinates: line}, {k: "flow", w: wm / (156543 * Math.cos(p.lat * Math.PI / 180))});
        }
        if (owmClear(0, rc * .2, 20)) F({type: "Point", coordinates: owmPt(p.lon, p.lat, 0, rc * .2)}, {k: "smoke"});
      }
      var ashLim = OWM.cs ? owmLimits(OWM.cs, 0, 0, 180) : null;
      if (withProps) for (var b = 0; b < 90; b++) { // on the ash: dead trees, moss stones and boulders, thicker near the foot
        var ang = rnd() * Math.PI * 2, d = R * (1.02 + Math.pow(rnd(), 1.6) * .44);
        if (ashLim && d > ashLim[Math.round(ang / (Math.PI * 2) * 180) % 180]) continue; // not on the grass past a road
        prop(Math.cos(ang) * d, Math.sin(ang) * d * .92, ["owm2-boulder", "owm2-moss", "owm2-moss", "owm2-dead", "owm2-stone", "owm2-stone"][Math.floor(rnd() * 6)]);
      }
      return;
    }
    // a mountain: terraces up to the summit
    var e = Math.max(600, Math.min(6000, p.ele || 900)), Rm = 750 + e * .55, n = Math.max(2, Math.min(5, Math.round(e / 700))), bm = owmJit(seed, 44, .34), hm = Rm * .04, cx = 0, cy = 0;
    var polar = p.lat < -60;
    for (var u = 0; u < n; u++) {
      var ru = Rm * (1 - .74 * u / n), ju = owmMix(bm, owmJit(seed + 10 + u, 44, .42), .45), elu = e * (.3 + .7 * (u + 1) / n), su = polar || elu >= snow;
      if (u) { cx += (rnd() - .5) * Rm * .1; cy += (rnd() - .5) * Rm * .1; }
      F(owmPoly(p.lon, p.lat, ru, ju, cx, cy - hm), {k: "tier", p: su ? "owm2-snowface" : "owm2-face", o: u * 2, e: 0});
      F(owmPoly(p.lon, p.lat, ru, ju, cx, cy), {k: "tier", p: su ? "owm2-snowtop" : u === 0 ? "owm2-rockg" : "owm2-rock", o: u * 2 + 1, e: 1, base: u === 0 ? 1 : 0, fc: su ? "#dceaf1" : "#7fbd50"});
    }
    var footLim = OWM.cs ? owmLimits(OWM.cs, 0, 0, 180) : null, onFoot = function (a, d) { return !footLim || d <= footLim[Math.round(a / (Math.PI * 2) * 180) % 180]; };
    if (withProps) {
      for (var m = 0; m < 40; m++) { var am = rnd() * Math.PI * 2, dm = Rm * (.98 + rnd() * .16); if (onFoot(am, dm)) prop(Math.cos(am) * dm, Math.sin(am) * dm * .92 - hm, rnd() < .5 ? "owm2-scree" : "owm2-stone"); } // scree at the foot
      if (!polar && e * .45 < snow) for (var f = 0; f < 24; f++) { var af = rnd() * Math.PI * 2, df = Rm * (.6 + rnd() * .32); if (onFoot(af, df)) prop(Math.cos(af) * df, Math.sin(af) * df * .92, "owm2-fir"); } // firs on the low ledges
    }
  }); } finally { OWM.cs = null; }
  return {type: "FeatureCollection", features: out};
}

// ---------- the pictures: patterns (64 px, repeating) and props ----------
function owmCanvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }
function owmTex(fn) {
  var S = 64, r = owmCanvas(S, S), g = r[1], im = g.createImageData(S, S), d = im.data;
  for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) { var col = fn(x, y, S), o = (y * S + x) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255; }
  g.putImageData(im, 0, 0); return r[0];
}
var OWM_ASH = [[74, 66, 72], [88, 79, 82], [104, 94, 93]], OWM_LAVA = [[92, 26, 30], [178, 44, 28], [238, 98, 34], [255, 170, 58], [255, 232, 140]];
/** Ground in steps: palette pal chosen by noise; cracks: thin dark lines. */
function owmGround(pal, k, crack, fleck) {
  return function (x, y, S) {
    var n = owmVN(x, y, 16, S, k) + owmVN(x, y, 8, S, k + 1) * .5 + (owmHash(x, y, k + 2) - .5) * .25, c = pal[n < -.18 ? 0 : n < .16 ? 1 : 2];
    if (crack && Math.abs(owmVN(x, y, 32, S, k + 3) + owmVN(x, y, 16, S, k + 4) * .3) < .012) c = crack;
    if (fleck && owmHash(x, y, k + 5) > .985) c = fleck;
    return c;
  };
}
/** A cliff face: strata in bands, columns, cracks, darker at the foot. */
function owmFace(lo, hi, k) {
  return function (x, y, S) {
    var col = owmHash(x >> 2, 0, k), st = owmVN(x, y * 2.6, 16, S, k + 1), q = .55 + (col - .5) * .45 + st * .5 - ((y % 16) / 16) * .35;
    if (owmHash(x >> 1, y >> 3, k + 2) < .07) q -= .3;
    q = Math.max(0, Math.min(1, Math.floor(q * 4) / 4));
    return [0, 1, 2].map(function (i) { return Math.round(lo[i] + (hi[i] - lo[i]) * q); });
  };
}
function owmPics() {
  var P = {};
  P["owm2-ash"] = owmTex(owmGround(OWM_ASH, 3101, null, [128, 118, 112]));
  P["owm2-ashtop"] = owmTex(owmGround([[88, 79, 82], [104, 94, 93], [120, 110, 106]], 3111, null, [140, 130, 122]));
  P["owm2-ashface"] = owmTex(owmFace([44, 38, 44], [86, 77, 80], 3121));
  P["owm2-crater"] = owmTex(owmGround([[52, 46, 50], [62, 56, 60], [72, 65, 68]], 3131, [40, 35, 40]));
  P["owm2-rock"] = owmTex(owmGround([[118, 110, 102], [134, 126, 116], [150, 142, 130]], 3141, [92, 86, 80], [170, 162, 148]));
  P["owm2-rockg"] = owmTex(function (x, y, S) { // the lowest step: rock with grass growing over it
    var g = owmVN(x, y, 16, S, 3151) + owmVN(x, y, 8, S, 3152) * .5; if (g > .05) return g > .2 ? [104, 150, 72] : [86, 130, 60];
    return owmGround([[118, 110, 102], [134, 126, 116], [150, 142, 130]], 3141, [92, 86, 80])(x, y, S); });
  P["owm2-face"] = owmTex(owmFace([70, 64, 62], [122, 114, 106], 3161));
  P["owm2-grass"] = owmTex(owmGround([[86, 136, 58], [104, 156, 66], [122, 172, 78]], 3201, null, [196, 214, 120]));
  P["owm2-grass2"] = owmTex(owmGround([[98, 150, 64], [116, 168, 74], [138, 186, 88]], 3211, null, [226, 222, 140]));
  P["owm2-earth"] = owmTex(owmFace([84, 60, 40], [150, 112, 72], 3221));
  P["owm2-snowtop"] = owmTex(owmGround([[205, 218, 232], [228, 236, 245], [243, 248, 252]], 3171, [176, 192, 214], [255, 255, 255]));
  P["owm2-snowface"] = owmTex(owmFace([128, 142, 168], [200, 212, 228], 3181));
  P["owm2-lava"] = owmTex(function (x, y, S) { var n = owmVN(x, y, 16, S, 3191) + owmVN(x, y, 8, S, 3192) * .5 + (owmHash(x, y, 3193) - .5) * .12; return OWM_LAVA[Math.max(0, Math.min(4, Math.floor(n * 2.8 + 2.4)))]; });
  // props, in Driftward's style: dark outline, lit from the upper left
  var spr = function (w, h, fn) { var r = owmCanvas(w, h); fn(r[1]); return r[0]; };
  var blob = function (g, w, h, cols, ink) { // a rounded stone: ink, base, light, highlight
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var u = (x + .5 - w / 2) / (w / 2), v = (y + .5 - h * .55) / (h * .5), d = u * u + v * v; if (d > 1) continue;
      var edge = d > .72, l = -u * .6 - v * .8 + (owmHash(x, y, w * 7 + h) - .5) * .3;
      g.fillStyle = edge ? ink : l > .55 ? cols[3] : l > .1 ? cols[2] : l > -.35 ? cols[1] : cols[0]; g.fillRect(x, y, 1, 1);
    } };
  P["owm2-boulder"] = spr(18, 15, function (g) { blob(g, 18, 15, ["#6b3f2a", "#a5623c", "#c88152", "#e0a36e"], "#3a2219"); });
  P["owm2-stone"] = spr(12, 10, function (g) { blob(g, 12, 10, ["#55505c", "#7d7684", "#a19aa1", "#c8c2bd"], "#38313f"); });
  P["owm2-scree"] = spr(16, 10, function (g) { blob(g, 9, 8, ["#55505c", "#7d7684", "#a19aa1", "#c8c2bd"], "#38313f"); g.translate(7, 3); blob(g, 9, 7, ["#55505c", "#6f6876", "#948d96", "#b9b2b0"], "#38313f"); });
  P["owm2-moss"] = spr(16, 13, function (g) { blob(g, 16, 13, ["#3f4a42", "#5a6a5c", "#768a6c", "#93a881"], "#2a2f2c"); });
  P["owm2-dead"] = spr(14, 22, function (g) { var ink = "#2c2a33", a = "#8a8893", b = "#b9b8c0";
    g.fillStyle = ink; g.fillRect(5, 6, 4, 16); g.fillRect(1, 2, 3, 6); g.fillRect(10, 0, 3, 8); g.fillRect(3, 6, 3, 3); g.fillRect(8, 6, 3, 3);
    g.fillStyle = a; g.fillRect(6, 7, 2, 14); g.fillRect(2, 3, 1, 4); g.fillRect(11, 1, 1, 6); g.fillRect(4, 7, 2, 1); g.fillRect(8, 7, 2, 1);
    g.fillStyle = b; g.fillRect(6, 7, 1, 12); });
  P["owm2-fir"] = spr(16, 26, function (g) { var ink = "#1d2a22";
    for (var y = 0; y < 21; y++) { var tier = y % 7, w = Math.min(7, 1 + Math.floor(y / 3)) - (tier < 2 ? 1 : 0), x0 = 8 - w;
      g.fillStyle = ink; g.fillRect(x0 - 1, y, w * 2 + 2, 1); g.fillStyle = "#2f6b45"; g.fillRect(x0, y, w * 2, 1); g.fillStyle = "#4c8a55"; g.fillRect(x0, y, w, 1); }
    g.fillStyle = ink; g.fillRect(6, 21, 4, 5); g.fillStyle = "#6b4326"; g.fillRect(7, 21, 2, 4); });
  P["owm2-smoke"] = spr(26, 34, function (g) { [[13, 26, 7, "#6a5f68"], [10, 18, 6, "#7a6f77"], [15, 11, 6, "#857a80"], [11, 5, 5, "#958b90"]].forEach(function (c) {
      for (var y = -c[2]; y <= c[2]; y++) for (var x = -c[2]; x <= c[2]; x++) { var d = x * x + y * y; if (d > c[2] * c[2]) continue; g.fillStyle = d > (c[2] - 1) * (c[2] - 1) ? "#3e383f" : (x + y < -2 ? "#a49aa0" : c[3]); g.fillRect(c[0] + x, c[1] + y, 1, 1); } }); });
  return P;
}

// ---------- the layers ----------
var OWM_IDS = ["ow-mtn-fade", "ow-volc-fade", "ow-volc", "ow-mtn-shadow", "ow-mtn", "ow-mtn-edge", "ow-volc-lake", "ow-volc-lakeedge", "ow-volc-glow", "ow-volc-pool", "ow-volc-flow-o", "ow-volc-flow", "ow-volc-flow-c", "ow-mtn-props", "ow-volc-smoke"];
/** Adds (or refreshes) the mountain layers. getPeaks() returns peaks; before: a layer id to draw under;
    addImg(map, id, canvas): how pictures are added (dwlook.js passes its own, for crisp pixels). */
function owMountainsSetup(map, getPeaks, before, addImg) {
  try {
    var pics = OWM.pics || (OWM.pics = owmPics());
    var put = addImg || function (m, id, cv) { if (m.hasImage(id)) m.removeImage(id); m.addImage(id, cv.getContext("2d").getImageData(0, 0, cv.width, cv.height), {pixelRatio: 1}); };
    Object.keys(pics).forEach(function (id) { if (!map.hasImage(id) || addImg) put(map, id, pics[id]); });
    if (!map.getSource("owmtn")) map.addSource("owmtn", {type: "geojson", data: {type: "FeatureCollection", features: []}});
    var b = before && map.getLayer(before) ? before : undefined, is = function (k) { return ["==", ["get", "k"], k]; };
    var add = function (spec) { if (!map.getLayer(spec.id)) map.addLayer(spec, b); };
    var sh = OWM_LIGHT.noon, mw = function (f) { return ["interpolate", ["exponential", 2], ["zoom"], 8, ["*", ["get", "w"], 256 * f], 18, ["*", ["get", "w"], 262144 * f]]; };
    // v0.81: woods stop before the terrain: a soft band of open ground round its foot, wide enough to take in a whole tree
    // crown (Driftward's trees are up to 34 px, drawn 3 times), so no tree is cut in half by a cliff or by the ash
    var band = ["interpolate", ["linear"], ["zoom"], 8, 10, 11, 40, 13, 90, 16, 120], blur = ["interpolate", ["linear"], ["zoom"], 8, 4.5, 11, 18, 13, 40, 16, 54];
    add({id: "ow-mtn-fade", type: "line", source: "owmtn", filter: ["all", is("tier"), ["==", ["get", "base"], 1], ["!=", ["get", "fc"], ""]], layout: {"line-join": "round"}, paint: {"line-color": ["get", "fc"], "line-opacity": .92, "line-width": band, "line-blur": blur}});
    add({id: "ow-volc-fade", type: "line", source: "owmtn", filter: is("ash"), layout: {"line-join": "round"}, paint: {"line-color": "#5d5458", "line-opacity": .9, "line-width": band, "line-blur": blur}});
    add({id: "ow-volc", type: "fill", source: "owmtn", filter: is("ash"), paint: {"fill-pattern": "owm2-ash", "fill-antialias": false}});
    add({id: "ow-mtn-shadow", type: "fill", source: "owmtn", filter: ["all", is("tier"), ["==", ["get", "base"], 1]], paint: {"fill-color": "#140f0a", "fill-opacity": sh.so, "fill-translate": sh.t}});
    add({id: "ow-mtn", type: "fill", source: "owmtn", filter: is("tier"), layout: {"fill-sort-key": ["get", "o"]}, paint: {"fill-pattern": ["get", "p"], "fill-antialias": false}});
    add({id: "ow-mtn-edge", type: "line", source: "owmtn", filter: ["all", is("tier"), ["==", ["get", "e"], 1]], layout: {"line-join": "round"}, paint: {"line-color": "#2b1f3d", "line-opacity": .6, "line-width": ["interpolate", ["linear"], ["zoom"], 8, .5, 13, 1.2, 17, 3]}});
    add({id: "ow-volc-lake", type: "fill", source: "owmtn", filter: is("lake"), paint: {"fill-color": "#3d8fd1"}});
    add({id: "ow-volc-lakeedge", type: "line", source: "owmtn", filter: is("lake"), paint: {"line-color": "#bfeee6", "line-width": ["interpolate", ["linear"], ["zoom"], 10, 1, 16, 3], "line-opacity": .7}});
    add({id: "ow-volc-glow", type: "line", source: "owmtn", filter: ["all", is("pool"), ["==", ["get", "lava"], 1]], paint: {"line-color": "#ff7a2a", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 3, 14, 12, 17, 26], "line-blur": ["interpolate", ["linear"], ["zoom"], 8, 3, 14, 10, 17, 22], "line-opacity": .6}});
    add({id: "ow-volc-pool", type: "fill", source: "owmtn", filter: is("pool"), paint: {"fill-pattern": ["get", "p"], "fill-antialias": false}});
    add({id: "ow-volc-flow-o", type: "line", source: "owmtn", filter: is("flow"), layout: {"line-cap": "round", "line-join": "round"}, paint: {"line-color": "#5c1a1e", "line-width": mw(1.5)}});
    add({id: "ow-volc-flow", type: "line", source: "owmtn", filter: is("flow"), layout: {"line-cap": "round", "line-join": "round"}, paint: {"line-color": "#ee6222", "line-width": mw(1.05)}});
    add({id: "ow-volc-flow-c", type: "line", source: "owmtn", filter: is("flow"), layout: {"line-cap": "round", "line-join": "round"}, paint: {"line-color": "#ffc04a", "line-width": mw(.45)}});
    // props keep their size on the ground (a boulder some 20 m across), so they grow as the map comes closer
    var icon = ["interpolate", ["exponential", 2], ["zoom"], 14, .16, 16, .64, 18, 2.4];
    add({id: "ow-mtn-props", type: "symbol", source: "owmtn", minzoom: 14, filter: is("prop"), layout: {"icon-image": ["get", "i"], "icon-anchor": "bottom", "icon-size": icon, "icon-allow-overlap": true, "icon-ignore-placement": true, "symbol-z-order": "viewport-y"}});
    add({id: "ow-volc-smoke", type: "symbol", source: "owmtn", minzoom: 10, filter: is("smoke"), layout: {"icon-image": "owm2-smoke", "icon-anchor": "bottom", "icon-size": ["interpolate", ["exponential", 2], ["zoom"], 10, .1, 13, .55, 15, 1.6, 18, 3], "icon-allow-overlap": true, "icon-ignore-placement": true}, paint: {"icon-opacity": .9}});
    var refresh = function () {
      if (!map.getSource("owmtn")) return;
      var peaks = (getPeaks() || []).sort(function (x, y) { return (y.volcano ? 1e5 : y.ele || 0) - (x.volcano ? 1e5 : x.ele || 0); }).slice(0, 260);
      var roads = peaks.length ? owmRoads(map) : []; // v0.81: the terrain keeps off the roads; new map tiles bring new roads, so they are part of the key
      var key = peaks.length + ":" + peaks.reduce(function (s, p) { return s + p.lon * 7 + p.lat * 13; }, 0).toFixed(3) + ":" + (map.getZoom() >= 11 ? 1 : 0) + ":" + roads.length + ":" + Math.round(map.getZoom() * 2);
      if (key === OWM.key) return; OWM.key = key; OWM.lava = peaks.filter(function (p) { return p.volcano && p.vk === "a"; }).map(function (p) { return [p.lon, p.lat]; });
      var c = map.getCenter(), z = map.getZoom() >= 11, kx = 111320 * Math.cos(c.lat * Math.PI / 180);
      var near = function (p) { if (!z) return false; var dx = (p.lon - c.lng) * kx, dy = (p.lat - c.lat) * OWM_KM; return dx * dx + dy * dy < 30000 * 30000; };
      map.getSource("owmtn").setData(owmShapes(peaks, near, roads));
      if (window.DWP && DWP.cache) DWP.level = -1; // the town's houses and trees are placed again against the new terrain
    };
    refresh(); OWM.per = ""; owmLight(map); owmPulse(map);
    if (!map._owmHook) { map._owmHook = true; map.on("idle", function () { if (map.getSource("owmtn")) { refresh(); owmLight(map); owmPulse(map); } }); }
    OWM.refresh = refresh;
  } catch (e) { console.warn("mountains", e); }
}
function owMountainsOff(map) {
  OWM_IDS.concat(["ow-mtn-shadowsoft", "ow-mtn-shade", "ow-mtn-lit", "ow-mtn-litsoft", "ow-mtn-shadesoft", "ow-mtn-highedge", "ow-mtn-high", "ow-mtn-snow", "ow-mtn-snowedge", "ow-volc-edge", "ow-volc-core", "ow-volc-coreedge", "ow-volc-lava"]).forEach(function (id) { if (map.getLayer(id)) map.removeLayer(id); });
  if (map.getSource("owmtn")) map.removeSource("owmtn"); OWM.key = "";
}
// ---------- light: the cast shadow and the lava glow follow the time of day ----------
var OWM_LIGHT = {
  dawn: {t: [14, 6], so: .34, glow: .65}, morning: {t: [9, 7], so: .3, glow: .5}, noon: {t: [5, 5], so: .26, glow: .45},
  golden: {t: [15, 7], so: .36, glow: .7}, night: {t: [6, 6], so: .2, glow: 1}};
function owmLight(map) {
  if (!map || !map.getLayer("ow-mtn-shadow")) return;
  var per = typeof todPeriod === "function" ? todPeriod() : "noon", L = OWM_LIGHT[per] || OWM_LIGHT.noon;
  if (OWM.per === per) return; OWM.per = per; OWM.glow = L.glow;
  try { map.setPaintProperty("ow-mtn-shadow", "fill-translate", L.t); map.setPaintProperty("ow-mtn-shadow", "fill-opacity", L.so); } catch (e) {}
}
/** The crater glow breathes (about 6 updates a second, only while a lava volcano is in view and the page is visible). */
function owmPulse(map) {
  if (OWM.pulse) return;
  OWM.pulse = setInterval(function () {
    if (!map.getLayer("ow-volc-glow")) { clearInterval(OWM.pulse); OWM.pulse = 0; return; }
    if (document.hidden || !(OWM.lava || []).length) return; // no lava among the peaks: nothing to breathe, and the map can rest
    try { var bb = map.getBounds(); if (!OWM.lava.some(function (q) { return bb.contains(q); })) return; } catch (e) { return; } // nor while no crater is on screen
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
function owmKind(cls, ele, name, lon, lat) {
  if (cls === "volcano" && (ele >= 1000 || OWM_LOWVOLC.test(name || ""))) return "volcano";
  // v0.81: one of the real volcanoes Driftward knows (Taal, Kelimutu...), whatever its height or tag
  if (lon != null && (cls === "volcano" || ele >= 1000)) { var v = owmVolcAt(lon, lat); if (v && owmNear(lon, lat, v.lon, v.lat, cls === "volcano" ? 8000 : 3000)) return "volcano"; }
  if (ele >= 600) return "mountain";
  return "hill";
}
function owmNear(lon, lat, lon2, lat2, m) { var dx = (lon - lon2) * 111320 * Math.cos(lat * Math.PI / 180), dy = (lat - lat2) * 110540; return dx * dx + dy * dy < m * m; }
/** Peaks from the map's vector tiles (OpenMapTiles mountain_peak): [{lon, lat, ele, name, kind, volcano}]. */
function owPeaksFromTiles(map) {
  var seen = {}, out = [];
  try {
    map.querySourceFeatures("m", {sourceLayer: "mountain_peak"}).forEach(function (f) {
      var c = f.geometry && f.geometry.coordinates, p = f.properties || {}; if (!c) return;
      var cls = p["class"], ele = +p.ele || 0, name = p.name || p["name:latin"] || p.name_en || "";
      if (cls !== "volcano" && cls !== "peak") return;
      var kind = owmKind(cls, ele, name, c[0], c[1]);
      if (kind === "hill" && !name && ele < 80) return;
      var k = c[0].toFixed(4) + "," + c[1].toFixed(4); if (seen[k]) return; seen[k] = 1;
      if (out.some(function (q) { return q.kind === kind && owmNear(q.lon, q.lat, c[0], c[1], 300); })) return; // the same peak from two map tiles
      var lv = kind === "volcano" ? owmVolcAt(c[0], c[1]) : null; // lava, a crater lake or asleep, and its size, from the list; others sleep
      out.push({lon: c[0], lat: c[1], ele: ele, name: name, kind: kind, volcano: kind === "volcano", vk: lv ? lv.k : OWM_LOWVOLC.test(name) ? "a" : "d", vs: lv ? lv.s : 1});
    });
  } catch (e) {}
  // v0.81: up close the map only holds the tiles in view, so a summit a few km off drops out and its mountain would vanish
  // under your feet. Peaks seen once are remembered, and the listed volcanoes are always known.
  try {
    var mem = OWM.mem || (OWM.mem = {}), ctr = map.getCenter(), cl = ctr.lng, ca = ctr.lat;
    out.forEach(function (p) { mem[p.lon.toFixed(3) + "," + p.lat.toFixed(3)] = p; });
    var ks = Object.keys(mem); if (ks.length > 600) ks.slice(0, ks.length - 600).forEach(function (k) { delete mem[k]; });
    var have = function (lon, lat, m) { return out.some(function (q) { return q.kind !== "hill" && owmNear(q.lon, q.lat, lon, lat, m); }); };
    Object.keys(mem).forEach(function (k) { var p = mem[k]; if (owmNear(p.lon, p.lat, cl, ca, 40000) && !out.some(function (q) { return owmNear(q.lon, q.lat, p.lon, p.lat, 300); })) out.push(p); });
    OWM_VLIST.forEach(function (v) { if (owmNear(v.lon, v.lat, cl, ca, 40000) && !have(v.lon, v.lat, 4000))
      out.push({lon: v.lon, lat: v.lat, ele: Math.round(1000 + 1300 * v.s), name: v.name, kind: "volcano", volcano: true, vk: v.k, vs: v.s, listed: true}); });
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
