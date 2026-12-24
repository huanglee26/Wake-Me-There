/**
 * Battle sprites for the hero and recruits in the style of the monster art: 64 by 64, three-quarter view,
 * a dark outline, muted earthy colours and four or five tones of shading with light from the top left.
 * Drawn from the same look as the small sprites (skin, hair style and colour, outfit colour, class and weapon),
 * so every hero and recruit gets one. Original art, made in code: no outside pictures.
 */
var HD_SIZE = 64;
var HD_FAMILY = {warrior: "warrior", mage: "mage", thief: "thief", cleric: "cleric"};
function hdFamily(job) {
  if (HD_FAMILY[job]) return HD_FAMILY[job];
  try { // a class from the class tree: use the family it grew from
    var cl = (typeof G !== "undefined" && G.cat && G.cat.classes) || {};
    var c = cl[job];
    for (var n = 0; c && n < 6; n++) { if (HD_FAMILY[c.base || c.from || c.family]) return HD_FAMILY[c.base || c.from || c.family]; c = cl[c.base || c.from]; }
  } catch (e) {}
  if (/mage|wiz|sorc|witch|sage|warlock|necro|elem|summon|chron|arcan/.test(job)) return "mage";
  if (/cleric|priest|monk|healer|paladin|bishop|saint|shaman|druid|bard/.test(job)) return "cleric";
  if (/thief|rogue|ninja|assas|archer|hunter|ranger|scout|gunner|dancer/.test(job)) return "thief";
  return "warrior";
}
function hdRgb(c) { return rgb(c); }
function hdMute(c, k) { // toward the monsters' muted, earthy palette
  var a = hdRgb(c), g = (a[0] * .3 + a[1] * .59 + a[2] * .11), warm = [g * 1.04, g * .98, g * .9];
  k = k == null ? .28 : k;
  return a.map(function (v, i) { return Math.max(0, Math.min(255, (v * (1 - k) + warm[i] * k) * .92)); });
}
function hdRamp(base) { // deep, dark, mid, light, shine
  var sh = [40, 30, 70], lt = [255, 236, 200];
  var dk = function (k) { return base.map(function (v, i) { return Math.round(v * k + sh[i] * (1 - k) * .45); }); };
  var li = function (t) { return base.map(function (v, i) { return Math.round(v + (lt[i] - v) * t); }); };
  return [dk(.46), dk(.7), base.map(Math.round), li(.2), li(.42)];
}

function hdParts(look, job, wtype, back) {
  look = look || {};
  if (back) return hdBack(look, job, wtype);
  var fam = hdFamily(job), hair = look.hair || 0, P = [];
  var add = function (m, f) { P.push([m, f]); };
  var ell = function (x, y, rx, ry) { return function (g) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); }; };
  var poly = function (pts) { return function (g) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); }; };
  var line = function (x1, y1, x2, y2, w) { return function (g) { g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }; };
  var robe = fam === "mage" || fam === "cleric", cloth = fam === "cleric" ? "W" : "O";
  // behind everything: long hair, the hood, a cloak
  if (hair === 1) add("H", poly([20, 14, 41, 14, 43, 30, 40, 38, 22, 38, 19, 30]));
  if (hair === 4) add("D", ell(31, 18, 13.5, 13.5)), add("D", poly([18, 22, 44, 22, 45, 36, 17, 36]));
  if (fam === "thief") add("D", poly([20, 30, 42, 30, 45, 49, 40, 51, 22, 51, 17, 49]));
  // the far arm
  add(cloth, line(23, 32, 20, 42, 5.5)); add("S", ell(19.8, 44, 2.6, 2.6));
  // legs and boots
  if (!robe) { add("P", poly([24, 46, 30.5, 46, 30, 56, 25, 56])); add("P", poly([32, 46, 38.5, 46, 38, 56, 33, 56])); }
  add("K", poly([23.5, 54, 30.5, 54, 31, 61, 22.5, 61])); add("K", poly([32, 54, 38.5, 54, 41.5, 59, 41, 61, 32, 61]));
  // body
  if (robe) add(cloth, poly([22, 30, 40, 30, 43, 46, 45, 58, 18, 58, 20, 46]));
  else add(cloth, poly([22, 30, 40, 30, 41, 44, 42.5, 50, 19.5, 50, 21, 44]));
  if (fam === "cleric") { add("O", poly([28, 31, 31, 31, 31, 57, 27, 57])); add("O", poly([33, 31, 36, 31, 37, 57, 34, 57])); add("Y", poly([18.5, 55.5, 44.6, 55.5, 45, 58, 18, 58])); }
  if (fam === "mage") add("D", poly([29, 31, 34, 31, 35, 57, 28, 57]));
  if (!robe || fam === "mage") add("B", poly([21.5, 41.5, 40.5, 41.5, 40.8, 44.5, 21.2, 44.5]));
  if (fam === "warrior") { add("M", poly([23, 31, 39, 31, 38.5, 41, 23.5, 41])); add("Y", ell(31, 43, 1.8, 1.6)); }
  if (fam === "thief") add("B", poly([23, 31, 26, 31, 38, 41.5, 35, 41.5]));
  // head
  add("S", poly([28.5, 25, 34, 25, 34, 31, 28.5, 31]));
  add("S", ell(31, 17.5, 10, 10));
  add("S", ell(21.6, 19, 2, 2.8));
  // hair on top
  if (hair === 0) { add("H", poly([20.5, 17, 21, 10, 27, 6.6, 35, 6.6, 41, 10.5, 41.6, 15.5, 37, 12.5, 33, 14, 28, 12, 23.5, 14, 22.6, 20])); }
  if (hair === 1) { add("H", poly([20.5, 18, 21, 10, 27, 6.6, 35, 6.6, 41, 10.5, 41.8, 19, 38.5, 13, 33, 14.5, 27, 12, 23, 15, 22.4, 26])); }
  if (hair === 2) { add("H", poly([19.5, 17, 18, 8, 23, 9, 24, 3, 28.5, 7, 31, 1.5, 34, 6.5, 38.5, 3, 39, 9, 43.5, 9, 41.6, 15.5, 37, 12.5, 33, 14.5, 28, 12, 23.5, 14.5, 22.4, 20])); }
  if (hair === 3) { add("H", ell(26, 5.5, 4.2, 3.8)); add("H", poly([20.5, 17, 21, 10, 27, 6.6, 35, 6.6, 41, 10.5, 41.6, 15.5, 36, 11.5, 30, 12.5, 24, 13, 22.6, 20])); add("H", line(22, 7, 17, 18, 3)); }
  if (hair === 4) add("D", poly([19, 16, 21, 8.5, 28, 5, 36, 5, 42, 9, 43.5, 17, 40.5, 12.5, 32, 10.6, 24, 12, 21, 20]));
  if (fam === "mage") { add("D", poly([21, 9, 41, 9, 40, 4.5, 36, -1, 33, 4])); add("D", ell(31, 9.5, 15, 3.6)); add("Y", poly([22, 8.2, 40.5, 8.2, 40.5, 9.6, 22, 9.6])); }
  if (fam === "cleric") add("Y", poly([21.4, 10.8, 41, 10.8, 41.2, 12.6, 21.2, 12.6]));
  if (fam === "thief" && wtype !== "bow") add("D", poly([22.5, 21.5, 41, 21, 40.5, 25.5, 35, 28.5, 28, 28.5, 23, 25.5]));
  // shoulders, the near arm, the weapon in that hand
  if (fam === "warrior") { add("M", ell(22, 31.5, 4.8, 3.8)); add("M", ell(40.5, 31.5, 4.8, 3.8)); }
  add(cloth, line(39.5, 32, 42.5, 41.5, 5.8));
  var hx = 43.2, hy = 43.5;
  var W = {
    sword: function () { add("M", poly([42.6, 41, 45.4, 41, 50.5, 19, 48.5, 17.5])); add("Y", poly([40, 41, 48, 41, 48, 43, 40, 43])); add("B", line(43.6, 43, 42.8, 48, 2.2)); },
    axe: function () { add("B", line(42.5, 54, 47.5, 20, 2.4)); add("M", poly([45.5, 19, 52.5, 16, 55, 23, 52, 30, 46, 27])); },
    spear: function () { add("B", line(42, 60, 49, 9, 2.2)); add("M", poly([47.5, 10, 50.5, 10.5, 50.5, 1.5])); add("Y", ell(48.6, 11, 1.8, 1.4)); },
    dagger: function () { add("M", poly([43, 42, 45, 43, 49.5, 34.5, 48.5, 33.5])); add("B", line(42.6, 43.5, 41.8, 47, 2)); },
    bow: function () { add("B", function (g) { g.lineWidth = 2.4; g.beginPath(); g.moveTo(45, 21); g.quadraticCurveTo(54, 40, 45, 59); g.stroke(); }); add("W", line(45.2, 21.5, 45.2, 58.5, 1)); },
    staff: function () { add("B", line(42.5, 60, 47, 12, 2.4)); add("G", ell(47.4, 9.5, 3.6, 3.6)); add("R", ell(46.6, 8.8, 1.2, 1.2)); }
  };
  (W[wtype] || W[fam === "mage" ? "staff" : fam === "cleric" ? "staff" : fam === "thief" ? "dagger" : "sword"])();
  add("S", ell(hx, hy, 2.7, 2.7));
  return {parts: P, fam: fam};
}

/** Seen from behind, a little to the right, facing the foes: the back of the head, a cloak or cape, the weapon held up. */
function hdBack(look, job, wtype) {
  var fam = hdFamily(job), hair = look.hair || 0, P = [];
  var add = function (m, f) { P.push([m, f]); };
  var ell = function (x, y, rx, ry) { return function (g) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); }; };
  var poly = function (pts) { return function (g) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); }; };
  var line = function (x1, y1, x2, y2, w) { return function (g) { g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }; };
  var robe = fam === "mage" || fam === "cleric", cloth = fam === "cleric" ? "W" : "O";
  var W = {
    sword: function () { add("M", poly([43.6, 33, 46.4, 33, 52, 10, 50, 8.5])); add("Y", poly([41, 33, 49, 33, 49, 35, 41, 35])); add("B", line(44.6, 35, 44, 39, 2.2)); },
    axe: function () { add("B", line(43, 44, 49, 13, 2.4)); add("M", poly([47.5, 12, 54.5, 9, 57, 16, 54, 23, 48, 20])); },
    spear: function () { add("B", line(42, 58, 50, 3, 2.2)); add("M", poly([48.6, 4, 51.6, 4.6, 52, -3])); },
    dagger: function () { add("M", poly([44, 34, 46, 35, 50.5, 26.5, 49.5, 25.5])); },
    bow: function () { add("B", function (g) { g.lineWidth = 2.4; g.beginPath(); g.moveTo(47, 14); g.quadraticCurveTo(56, 32, 47, 51); g.stroke(); }); add("W", line(47.2, 14.5, 47.2, 50.5, 1)); },
    staff: function () { add("B", line(42.5, 60, 48, 6, 2.4)); add("G", ell(48.4, 4.6, 3.6, 3.6)); add("R", ell(49.2, 5.2, 1.2, 1.2)); }
  };
  var weapon = W[wtype] || W[fam === "mage" || fam === "cleric" ? "staff" : fam === "thief" ? "dagger" : "sword"];
  var bigWeapon = wtype === "spear" || wtype === "staff" || (!wtype && robe);
  if (bigWeapon) weapon(); // a long shaft stands beside the body, behind the arm
  // legs and boots, seen from behind
  if (!robe) { add("P", poly([24, 46, 30.5, 46, 30, 56, 25, 56])); add("P", poly([32, 46, 38.5, 46, 38, 56, 33, 56])); }
  add("K", poly([24, 54, 30.5, 54, 30.5, 61, 23.5, 61])); add("K", poly([32, 54, 38.5, 54, 39.5, 61, 31.5, 61]));
  // the far arm
  add(cloth, line(23, 32, 20.5, 42, 5.5)); add("S", ell(20.4, 44, 2.6, 2.6));
  // body
  if (robe) add(cloth, poly([22, 30, 40, 30, 43, 46, 45, 58, 18, 58, 20, 46]));
  else add(cloth, poly([22, 30, 40, 30, 41, 44, 42.5, 50, 19.5, 50, 21, 44]));
  if (fam === "cleric") add("Y", poly([18.5, 55.5, 44.6, 55.5, 45, 58, 18, 58]));
  if (!robe || fam === "mage") add("B", poly([21.5, 41.5, 40.5, 41.5, 40.8, 44.5, 21.2, 44.5]));
  if (fam === "warrior") { add("M", poly([23, 31, 39, 31, 38.5, 40, 23.5, 40])); add("D", poly([23.5, 31, 38.5, 31, 41, 50, 37, 52, 31, 50.5, 25, 52, 21, 50])); }
  if (fam === "thief") add("D", poly([21, 29.5, 41, 29.5, 43.5, 47, 39, 50, 31, 48.5, 23, 50, 18.5, 47]));
  if (fam === "mage") add("D", poly([24, 30, 38, 30, 39, 36, 31, 38.5, 23, 36]));
  // head: the nape, an ear and the edge of a cheek on the right, the rest is hair
  add("S", poly([28, 24, 34, 24, 34, 31, 28, 31]));
  add("S", ell(31.5, 17.5, 10, 10));
  add("S", ell(41.2, 19.5, 1.8, 2.6));
  var cap = function () { add("H", poly([21, 22, 20.5, 13, 24, 8, 30, 6, 36, 6.5, 40.5, 10, 42, 15, 41.4, 18.5, 39.6, 22.5, 37, 25.5, 31, 26.5, 25, 25.5])); };
  if (hair === 0) cap();
  if (hair === 1) { add("H", poly([20, 14, 42.4, 14, 43, 30, 40, 38, 22, 38, 19, 30])); cap(); }
  if (hair === 2) { cap(); add("H", poly([20, 15, 18, 7, 23, 8, 24, 2, 29, 6, 31.5, 0.5, 34.5, 5.5, 39, 2, 39.5, 8, 44, 8.5, 42, 15])); }
  if (hair === 3) { cap(); add("H", ell(31, 6, 4.2, 3.8)); add("H", line(31, 7, 31, 20, 3.2)); }
  if (hair === 4) { add("D", ell(31.5, 18, 13.5, 13.5)); add("D", poly([18, 22, 45, 22, 45, 35, 17, 35])); }
  if (fam === "mage") { add("D", poly([21, 9, 41, 9, 40, 4.5, 36, -1, 33, 4])); add("D", ell(31, 9.5, 15, 3.6)); add("Y", poly([22, 8.2, 40.5, 8.2, 40.5, 9.6, 22, 9.6])); }
  if (fam === "cleric" && hair !== 4) add("Y", poly([20.6, 11.6, 41.8, 11.6, 42, 13.4, 20.4, 13.4]));
  if (fam === "warrior") { add("M", ell(22, 31.5, 4.8, 3.8)); add("M", ell(40.5, 31.5, 4.8, 3.8)); }
  // the near arm, raised a little, and the weapon in that hand
  add(cloth, line(39.5, 32, 44, 37.5, 5.8));
  if (!bigWeapon) weapon();
  add("S", ell(44.6, 37.6, 2.7, 2.7));
  return {parts: P, fam: fam, back: true};
}

function hdColors(look, fam, pal) {
  var oc = OUTC[look.oc || 0], hc = HAIRC[look.hc || 0];
  var c = {S: hdMute(SKIN[look.skin || 0], .1), H: hdMute(hc, .22), O: hdMute(oc), D: hdMute(shade(oc, .62), .25),
    M: [150, 152, 158], B: [116, 78, 46], Y: [196, 160, 70], W: [222, 214, 196], G: [120, 196, 226], R: [204, 72, 104],
    K: [78, 56, 42], P: hdMute(shade(oc, .45), .55)};
  if (fam === "cleric") c.D = hdMute(shade(oc, .6), .2);
  if (pal) { // the colours of the character's own map sprite, so they look like themselves
    var hex = function (a) { return "#" + a.map(function (v) { return ("0" + Math.round(v).toString(16)).slice(-2); }).join(""); };
    if (pal.S) c.S = hdMute(hex(pal.S), .08);
    if (pal.H) c.H = hdMute(hex(pal.H), .18);
    if (pal.O) { c.O = hdMute(hex(pal.O), .22); c.P = hdMute(shade(hex(pal.O), .45), .55); }
    c.D = pal.D ? hdMute(shade(hex(pal.D), .85), .22) : hdMute(shade(hex(pal.O || hdRgb(oc).map(Math.round)), .62), .25);
    if (pal.D) c.P = hdMute(shade(hex(pal.D), .6), .3);
  }
  return c;
}

/** Skin, hair and outfit colours read off the character's map sprite (16 x 20, facing you), or null. */
var HD_PAL = {};
function hdPalette(look, job) {
  if (typeof srwOf !== "function" || typeof srwDraw !== "function" || !window.ART || !ART.ready) return null;
  var n = srwOf(look, job); if (n in HD_PAL) return HD_PAL[n];
  var cv = document.createElement("canvas"); cv.width = 16; cv.height = 20; cv._n = n; cv._d = 0; cv._f = 1;
  try { srwDraw(cv); var d = cv.getContext("2d").getImageData(0, 0, 16, 20).data; } catch (e) { return null; }
  var skinish = function (r, g, b) { return r > g && g > b && r - b > 40 && r > 120 && r - g < 70; };
  var bins = function (y0, y1, keep) { var m = {};
    for (var y = y0; y < y1; y++) for (var x = 0; x < 16; x++) { var q = (y * 16 + x) * 4, r = d[q], g = d[q + 1], b = d[q + 2];
      if (d[q + 3] < 200 || r * .3 + g * .59 + b * .11 < 34 || !keep(r, g, b)) continue;
      var k = (r >> 5) + "," + (g >> 5) + "," + (b >> 5); (m[k] = m[k] || [0, 0, 0, 0]); m[k][0] += r; m[k][1] += g; m[k][2] += b; m[k][3]++; }
    return Object.keys(m).map(function (k) { var v = m[k]; return [v[0] / v[3], v[1] / v[3], v[2] / v[3], v[3]]; }).sort(function (a, b) { return b[3] - a[3]; }); };
  var sk = bins(4, 11, skinish)[0], notSkin = function (r, g, b) { return !skinish(r, g, b); };
  var hair = bins(0, 6, notSkin)[0], body = bins(11, 18, notSkin);
  var sat = function (c) { var mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]); return mx ? (mx - mn) / mx : 0; };
  var lum = function (c) { return c[0] * .3 + c[1] * .59 + c[2] * .11; };
  var o0 = body.filter(function (c) { return lum(c) > 72; })[0] || body[0], acc = body.filter(function (c) { return c !== o0 && c[3] >= 2 && sat(c) > .35; }).sort(function (a, b) { return b[3] * sat(b) - a[3] * sat(a); })[0];
  var pal = {S: sk && sk.slice(0, 3), H: hair && hair.slice(0, 3), O: o0 && o0.slice(0, 3), D: acc && acc.slice(0, 3)}; // the outfit, and the colour that trims it
  return (HD_PAL[n] = (pal.S || pal.H || pal.O) ? pal : null);
}

var HD_CACHE = {};
function hdHeroCanvas(look, job, wtype, back) {
  look = look || {};
  var pal = hdPalette(look, job);
  var key = [look.skin, look.hair, look.hc, look.oc, job, wtype, pal ? srwOf(look, job) : "-", back ? "b" : "f"].join(":");
  var cv = document.createElement("canvas"); cv.width = cv.height = HD_SIZE; cv.className = "hd";
  var g = cv.getContext("2d");
  if (HD_CACHE[key]) { g.putImageData(HD_CACHE[key], 0, 0); return cv; }
  var N = HD_SIZE, built = hdParts(look, job, wtype, back), parts = built.parts, col = hdColors(look, built.fam, pal);
  var mat = new Int16Array(N * N).fill(-1), names = [];
  var sc = document.createElement("canvas"); sc.width = sc.height = N; var s = sc.getContext("2d");
  parts.forEach(function (p, i) { // each part's silhouette, cut at half cover, laid over the ones before
    s.clearRect(0, 0, N, N); s.fillStyle = s.strokeStyle = "#fff"; p[1](s);
    var d = s.getImageData(0, 0, N, N).data;
    for (var j = 0; j < N * N; j++) if (d[j * 4 + 3] >= 128) mat[j] = i;
    names[i] = p[0];
  });
  var at = function (x, y) { return x < 0 || y < 0 || x >= N || y >= N ? -1 : mat[y * N + x]; };
  var same = function (x, y, i) { var m = at(x, y); return m >= 0 && names[m] === names[i] && Math.abs(m - i) < 2; };
  var out = g.createImageData(N, N), o = out.data, R = {};
  var ramp = function (n) { return R[n] || (R[n] = hdRamp(col[n])); };
  var hash = function (x, y) { var h = (x * 374761393 + y * 668265263) ^ (x * y); h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) & 255) / 255; };
  for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
    var i = at(x, y); if (i < 0) continue;
    var n = names[i], r = ramp(n), tl = 0, br = 0;
    for (var k = 1; k <= 3; k++) { if (!same(x - k, y - k, i)) tl++; if (!same(x + k, y + k, i)) br++; if (!same(x - k, y, i)) tl += .5; if (!same(x + k, y, i)) br += .5; }
    var v = 2 + tl * .55 - br * .62 + (n === "O" || n === "D" || n === "W" || n === "H" ? (hash(x, y) - .5) * .7 : 0);
    if (n === "M" || n === "G") v += tl > 0 ? .8 : 0;
    if (n === "H" && (x * 2 + (y >> 2) + (hash(x >> 1, y >> 3) > .5 ? 1 : 0)) % 5 === 0) v -= .9; // strands of hair
    var lvl = Math.max(0, Math.min(4, Math.round(v)));
    if (lvl === 4 && n !== "M" && n !== "G" && n !== "W" && n !== "Y" && hash(y, x) > .55) lvl = 3;
    var top = at(x, y - 1), left = at(x - 1, y); // a crease where a part lies under the one above it
    if ((top >= 0 && top > i && names[top] !== n) || (left >= 0 && left > i && names[left] !== n)) lvl = Math.min(lvl, 1);
    var c = r[lvl], q = (y * N + x) * 4;
    o[q] = c[0]; o[q + 1] = c[1]; o[q + 2] = c[2]; o[q + 3] = 255;
  }
  // eyes, mouth and a cheek, looking a little to the right
  var px = function (x, y, c) { var q = (y * N + x) * 4; o[q] = c[0]; o[q + 1] = c[1]; o[q + 2] = c[2]; o[q + 3] = 255; };
  var eye = [34, 26, 40], shine = [250, 246, 236];
  if (!built.back) {
    [[28, 18], [35, 18]].forEach(function (e, j) { px(e[0], e[1], eye); px(e[0] + 1, e[1], eye); px(e[0], e[1] + 1, eye); px(e[0] + 1, e[1] + 1, eye); px(e[0], e[1] + 2, eye); px(e[0] + 1, e[1] + 2, j ? [70, 58, 74] : eye); px(e[0] + 1, e[1], shine); });
    var lid = ramp("S")[0]; px(27, 17, lid); px(28, 17, lid); px(34, 17, lid); px(36, 17, lid);
    if (built.fam !== "thief") { var lip = ramp("S")[1]; px(32, 24, lip); px(33, 24, lip); var blush = ramp("S")[3].map(function (v, k) { return Math.round(v * .78 + [214, 120, 110][k] * .22); }); px(37, 22, blush); px(26, 22, blush); }
  }
  // outline: the deep shade of the part beside it, nearly black
  var edge = new Uint8ClampedArray(o);
  for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
    if (at(x, y) >= 0) continue;
    var nb = [at(x + 1, y), at(x - 1, y), at(x, y + 1), at(x, y - 1)].filter(function (m) { return m >= 0; })[0];
    if (nb == null) continue;
    var dc = ramp(names[nb])[0].map(function (v) { return Math.round(v * .45 + 12); }), q2 = (y * N + x) * 4;
    edge[q2] = dc[0]; edge[q2 + 1] = dc[1]; edge[q2 + 2] = dc[2]; edge[q2 + 3] = 255;
  }
  var img = new ImageData(edge, N, N); HD_CACHE[key] = img; g.putImageData(img, 0, 0);
  return cv;
}

// In turn-based battles the hero and recruits stand in these sprites, seen from behind (monsters you fight beside keep their own).
// The canvas carries "srw live" so rpg.js keeps it, and the map sprite code leaves it alone.
var HD_ON = true;
if (typeof srwDraw === "function") { var _srwDrawHD = srwDraw; srwDraw = function (cv) { if (cv && cv.classList && cv.classList.contains("hd")) return; return _srwDrawHD.apply(this, arguments); }; }
if (typeof srwWalk === "function") { var _srwWalkHD = srwWalk; srwWalk = function (cv) { if (cv && cv.classList && cv.classList.contains("hd")) return; return _srwWalkHD.apply(this, arguments); }; }
if (typeof bdraw === "function") {
  var _bdrawHD = bdraw;
  bdraw = function () {
    var r = _bdrawHD.apply(this, arguments);
    try {
      var hz = $("heroes");
      if (HD_ON && hz && B && B.party) B.party.forEach(function (u, i) {
        var d = hz.children[B.party.length - 1 - i]; if (!d || u.mon) return;
        var key = [u.name, u.job, u.wtype, hdPalette(u.look, u.job) ? 1 : 0].join("|");
        var have = d.querySelector(":scope > canvas.hd");
        if (have && have._hd === key) return;
        var old = have || d.querySelector(":scope > canvas"); if (!old) return;
        var cv = hdHeroCanvas(u.look, u.job, u.wtype, true); cv.className = "srw live hd"; cv._hd = key; old.replaceWith(cv);
      });
    } catch (e) {}
    return r;
  };
}
