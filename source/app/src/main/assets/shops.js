/* v0.20: shops get a clear market-stall sign, and each shop is a safe zone: monsters keep at least 100 m away. */

// ---------- the stall icon: a striped awning in the shop's colour, a counter, and a hanging sign with what it sells ----------
var SHOP_LOOK = {
  arms:  {a: "#c8463c", b: "#f4e3c1", sign: "w_isword", label: "Armory"},
  tomes: {a: "#6b46b0", b: "#efe4fb", sign: "tome", label: "Spell library"},
  items: {a: "#2f8f4e", b: "#e6f6e9", sign: "i_potion", label: "Apothecary"},
  church: {a: "#d9c27e", b: "#fbf6e6", sign: "m_dust", label: "Church"},
  all:   {a: "#c99316", b: "#fff2c4", sign: null, label: "Merchant"}
};
var stallCanvas = function (kind) {
  var L = SHOP_LOOK[kind] || SHOP_LOOK.all, P = 2; // one art pixel = 2 screen pixels
  var cv = document.createElement("canvas"); cv.width = 24 * P; cv.height = 30 * P; cv.className = "shopart stall";
  var g = cv.getContext("2d"), oy = 0, r = function (x, y, w, h, c) { g.fillStyle = c; g.fillRect(x * P, (y + oy) * P, w * P, h * P); };
  oy = 2;
  // posts and back wall
  r(3, 12, 18, 13, "#7a4a24"); r(4, 13, 16, 11, "#a8703c");
  r(3, 10, 2, 16, "#5b3518"); r(19, 10, 2, 16, "#5b3518");
  // goods on the shelf
  for (var i = 0; i < 4; i++) r(6 + i * 3.5, 16, 2, 2, ["#e8c05a", L.a, "#7fb7d9", L.a][i]);
  // counter
  r(2, 20, 20, 3, "#5b3518"); r(2, 20, 20, 1, "#c48a4c"); r(3, 23, 18, 3, "#7a4a24");
  // the awning: stripes and a scalloped edge
  r(1, 6, 22, 5, "#3a2410");
  for (var s = 0; s < 11; s++) r(2 + s * 2, 6, 2, 4, s % 2 ? L.b : L.a);
  for (var k = 0; k < 6; k++) { r(2 + k * 4, 10, 2, 1, L.a); r(4 + k * 4, 10, 2, 1, L.b); }
  r(1, 5, 22, 1, "#3a2410");
  // the hanging sign
  oy = 0; r(7, 0, 10, 9, "#3a2410"); r(8, 1, 8, 7, "#fff6dc");
  if (L.sign && RAVEN[L.sign] != null) whenArt(function () {
    var sh = ART.sheets.raven, n = RAVEN[L.sign]; if (!sh) return;
    g.imageSmoothingEnabled = false; g.drawImage(sh.canvas, (n % 16) * 32, Math.floor(n / 16) * 32, 32, 32, 8.5 * P, 1.5 * P, 7 * P, 6 * P);
  });
  else { r(10, 2.5, 4, 4, "#e8b21c"); r(11.5, 3.5, 1, 2, "#8a5a00"); } // a gold coin for the merchant
  return cv;
};

// v0.20: shops show as little isometric rooms (the diorama pack); the drawn stall stays as a fallback
shopCanvas = function (kind) {
  var k = SHOP_LOOK[kind] ? kind : "all", im = new Image();
  im.className = "shopart dio"; im.alt = SHOP_LOOK[k].label; im.draggable = false;
  im.onerror = function () { var c = stallCanvas(k); im.replaceWith(c); };
  im.src = "art/shops/" + k + ".png";
  return im;
};
// the shop screen opens with its room
if (typeof shopTab === "function") {
  var _shopTab0 = shopTab;
  shopTab = function (b, st) {
    var sh = G.shop, k = sh && SHOP_LOOK[sh.sells] ? sh.sells : "all";
    var hd = el("div", "shophero"); hd.append(shopCanvas(k), el("small", "", "Safe zone · monsters stay 100 m away"));
    b.append(hd);
    return _shopTab0(b, st);
  };
}

// ---------- safe zones: no monster within 100 m of a shop ----------
var SAFE_M = 100;
function safeShops() { return (window.WD && WD.shops || []).concat(WD.data && WD.data.merchant && WD.data.merchant.lat ? [WD.data.merchant] : []); }
/** Moves a monster's home out of every shop's safe zone, far enough that its wandering never brings it inside. */
function pushOut(s) {
  var keep = SAFE_M + 40; // wandering reaches about 35 m from home
  safeShops().forEach(function (sh) {
    var d = metresApart(sh, s);
    if (d >= keep) return;
    var k = 111320 * Math.cos(sh.lat * Math.PI / 180), dy = (s.lat - sh.lat) * 110540, dx = (s.lon - sh.lon) * k;
    if (d < 1) { var a = (hash(s.sid || "m") % 628) / 100; dx = Math.cos(a); dy = Math.sin(a); d = 1; }
    s.lat = sh.lat + dy / d * keep / 110540; s.lon = sh.lon + dx / d * keep / k;
  });
}
var _wander0 = wander;
wander = function (s, t) {
  // each monster's home is settled once (pushed out of any shop's safe zone) and then stays put;
  // only a shop found later right next to it moves it again
  if (s.lat0 == null) { s.lat0 = s.lat; s.lon0 = s.lon; pushOut(s); s.safeAt = 1; }
  else if (safeShops().some(function (sh) { return metresApart(sh, s) < SAFE_M + 40; })) pushOut(s);
  return _wander0(s, t);
};
/** True when a point is inside a shop's safe zone. */
function inSafeZone(p) { return safeShops().some(function (sh) { return metresApart(sh, p) < SAFE_M; }); }

// a late timer can try to end a battle that is already closed; ignore it
var _battleEndSafe = battleEnd;
battleEnd = function () { if (!B) return; return _battleEndSafe.apply(this, arguments); };
