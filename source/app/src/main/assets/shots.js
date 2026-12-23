"use strict";
/* For the automatic screenshot check on GitHub (emulator only, started by the app): puts the game in a fixed scene. */
function shotScene(sc) {
  try {
    gcat(); gstate();
    if (!G.st || G.st["new"] || !G.st.hero || !G.st.hero.job) { gcall("create", {job: "thief", name: "Tester", look: {}}); gcall("packseen"); gstate(); }
    [].forEach.call(document.querySelectorAll(".dexcard"), function (d) { d.remove(); });
    [].forEach.call(document.querySelectorAll("button"), function (b) { if (/^\s*Thanks!?\s*$/i.test(b.textContent) && b.offsetParent) b.click(); });
    if (/^adventure:/.test(sc)) {
      var z = +sc.split(":")[1] || 16;
      if (!WD.on) worldOn();
      var go = function () { var o = worldOrigin(); if (o && map && map.go) map.go(o.lat, o.lon, z); else setTimeout(go, 1000); };
      setTimeout(go, 1500);
    } else if (/^battle/.test(sc)) {
      if (typeof B !== "undefined" && B) return;
      gcall("encounter", {how: "explore"}); battleStart(G.st.fight);
    }
  } catch (e) { console.error("shotScene", e); }
}

// ---- v0.29c: Dragon Quest style status: small bars under each fighter instead of the big party cards ----
var _bdrawMini = bdraw;
bdraw = function () {
  _bdrawMini.apply(this, arguments);
  try {
    if (!B || !B.party) return;
    var hz = $("heroes"); if (!hz) return;
    B.party.forEach(function (u, i) {
      var d = hz.children[B.party.length - 1 - i]; if (!d) return;
      var m = d.querySelector(".mini");
      if (!m) { m = el("div", "mini"); d.append(m); }
      var nm = String(u.name || "").split(/ the |,/)[0].replace(/^(Brother|Sister|Princess|Prince|Lord|Lady|Granny|Elder|Sir) /, ""); // v0.45: the first name, whole ("Sela", not "Sela th…")
      m.replaceChildren(el("b", "", nm.length > 9 ? nm.slice(0, 8) + "…" : nm), bBar("hpbar", u.hp, u.mhp));
      if (u.msp) m.append(bBar("spbar", u.sp, u.msp));
      if (u.lim != null && !u.mon) { var lb = bBar("limbar", Math.min(200, u.lim || 0), 200); lb.classList.toggle("full", (u.lim || 0) >= 100); m.append(lb); } // the Limit (ultimate) gauge
      d.classList.toggle("target", B.menu === "ally");
      d.onclick = function () { if (B.menu === "ally") bAct([u]); };
    });
  } catch (e) { console.warn(e); }
};

// ---- v0.29c: HD-2D scenery. Trees, rocks and plants baked from 3D models (Quaternius, CC0) stand upright around the tilted arena:
// a back row that hides the far edge, and columns down both sides that grow as they come closer.
var PROPS3D = {green: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], autumn: [16, 17, 18, 19, 20, 21, 22, 23], snow: [24, 25, 26, 27, 28, 29, 30, 31],
  desert: [32, 33, 34, 35, 36, 37, 38, 39], dead: [40, 41, 42, 43, 44, 45, 46, 47], sea: [48, 49, 50, 51, 52, 53, 54, 55]};
function propsTheme(fight) {
  if (fight.theme && PROPS3D[fight.theme]) return fight.theme;
  var mons = gcat().monsters || {}, rg = "";
  (fight.foes || []).forEach(function (f) { var m = mons[f.id]; if (m && m.region && !rg) rg = m.region; });
  var mo = new Date().getMonth();
  if (fight.area === "spirit" || fight.area === "boss") return "dead";
  if (fight.area === "sea") return "sea";
  if (window.BG_REGION && BG_REGION[rg] === "desert") return "desert";
  if (window.BG_REGION && BG_REGION[rg] === "snow") return "snow";
  return mo >= 8 && mo <= 10 ? "autumn" : "green";
}
function propsLayer(fight) {
  var stg = $("bstage"); if (!stg) return;
  stg.querySelectorAll(".props3d").forEach(function (x) { x.remove(); });
  if (!matchMedia("(max-aspect-ratio:1/1)").matches) return;
  var sheet = ART.sheets.props3d && ART.sheets.props3d.canvas; if (!sheet) return;
  var set = PROPS3D[propsTheme(fight)], lay = el("div", "props3d"), W = stg.clientWidth || innerWidth, H = stg.clientHeight || innerHeight;
  var r = 0; String(fight.token || "x").split("").forEach(function (ch) { r = (r * 31 + ch.charCodeAt(0)) >>> 0; });
  var rnd = function () { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; };
  var put = function (x, y, size) {
    var i = set[Math.floor(rnd() * set.length)], cv = document.createElement("canvas"); cv.width = cv.height = 64;
    var g = cv.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(sheet, (i % 16) * 64, Math.floor(i / 16) * 64, 64, 64, 0, 0, 64, 64);
    cv.style.cssText = "left:" + Math.round(x - size / 2) + "px;top:" + Math.round(y - size) + "px;width:" + size + "px;height:" + size + "px;z-index:" + Math.round(y);
    lay.append(cv);
  };
  var top = H * .13;
  // a mountain or two far behind the back row (a volcano at boss lairs)
  var mt = ART.sheets.mountains3d && ART.sheets.mountains3d.canvas, th = propsTheme(fight);
  var mts = {green: [0, 1], autumn: [0, 1], snow: [4, 1], desert: [3, 5], dead: [2], sea: []}[th] || [];
  if (fight.area === "boss") mts = [2];
  if (fight.area === "spirit") mts = [];
  if (mt) mts.forEach(function (i, n) {
    var cv = document.createElement("canvas"); cv.width = cv.height = 96; var g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    g.drawImage(mt, i * 96, 0, 96, 96, 0, 0, 96, 96);
    var sz = 150 + rnd() * 40, x = n === 0 ? W * (.22 + rnd() * .12) : W * (.66 + rnd() * .12);
    cv.style.cssText = "left:" + Math.round(x - sz / 2) + "px;top:" + Math.round(top + 12 - sz) + "px;width:" + sz + "px;height:" + sz + "px;z-index:1;filter:saturate(.8) brightness(.95)";
    lay.append(cv);
  });
  for (var x = -10; x < W + 30; x += 26 + rnd() * 16) put(x, top + rnd() * 10, 46 + rnd() * 14);             // far row along the back
  for (var k = 0; k < 9; k++) {                                                                          // both sides, nearer = bigger
    var t = k / 8, y = top + 30 + t * H * .5, s = 50 + t * 70;
    put(W * (.03 + rnd() * .05) - t * 10, y, s * (.85 + rnd() * .3));
    put(W * (.97 - rnd() * .05) + t * 10, y, s * (.85 + rnd() * .3));
  }
  stg.append(lay);
}
var _battleStartProps = battleStart;
battleStart = function (fight) { var r = _battleStartProps.apply(this, arguments); try { whenArt(function () { if (B) propsLayer(fight); }); } catch (e) { console.warn(e); } return r; };
