"use strict";
/* v0.53: Terra Incognita, the Monster Realm (Antarctica, south of 60 S), and treasure chests across the world.
   The realm: every land's monsters roam here, Lv 60 and up, and pay three times the Lumens and 2.5 times the XP, with better spoils.
   Chests: fixed spots on the world grid, the same for everyone; each refills a week after you open it. The Chest Finder reveals
   every unopened chest within 30 km for a day. */

var REALM = {
  name: "Terra Incognita",
  title: "The Monster Realm",
  lore: "Old maps marked the far south as Terra Australis Incognita, the unknown southern land. Polynesian tales tell of Ui-te-Rangiora, who sailed south past the edge of the world and found a sea of frozen foam. Beneath that ice, every monster of every legend first drew breath. Those that dwell here still are the eldest and the strongest.",
  warn: "Monsters here are Lv 60 and higher. They pay three times the Lumens and two and a half times the XP, and carry rarer spoils."
};
function realmAt(lat) { return lat != null && lat <= -60; }

// ---------- teleporting there: a warning first ----------
(function () {
  if (typeof spiritGo !== "function") return;
  var _go = spiritGo;
  spiritGo = function (lat, lon) {
    var self = this, args = arguments;
    if (!realmAt(lat)) return _go.apply(self, args);
    realmWarn(function () { _go.apply(self, args); }, function () { spiritPicking = true; toast("Choose another place"); });
  };
})();
function realmWarn(onGo, onBack) {
  var ov = el("div", "realmwarn"), box = el("div", "rwbox"), me = (G.st && G.st.level) || 1;
  box.append(el("small", "rwkick", "Warning · High-level monsters"), el("h2", "", REALM.name), el("b", "rwsub", REALM.title),
    el("p", "rwlore", REALM.lore), el("p", "rwwarn", REALM.warn + (me < 60 ? " You are Lv " + me + "." : "")));
  var row = el("div", "rwbtns");
  var back = btn("Turn back", function () { ov.remove(); if (onBack) onBack(); }), go = btn("Venture on", function () { ov.remove(); onGo(); });
  back.className = "plain"; go.className = "rwgo"; row.append(back, go); box.append(row); ov.append(box); document.body.append(ov);
}
// a welcome, once a day, when you are in the realm
setInterval(function () {
  if (!(window.WD && WD.on)) return; var o = worldOrigin(); if (!o || !realmAt(o.lat)) return;
  var d = new Date().toDateString(), k = ""; try { k = localStorage.getItem("wmt.realmseen") || ""; } catch (e) {}
  if (k === d) return; try { localStorage.setItem("wmt.realmseen", d); } catch (e) {}
  toast(REALM.name + " · " + REALM.title + ". Monsters Lv 60+, rewards ×3.");
}, 3000);

// ---------- treasure chests ----------
var CHF = {list: [], until: 0};
try { var _cf = JSON.parse(localStorage.getItem("wmt.chestfound") || "{}"); if (_cf.until > Date.now()) CHF = _cf; } catch (e) {}
function chfSave() { try { localStorage.setItem("wmt.chestfound", JSON.stringify(CHF)); } catch (e) {} }
/** A small treasure chest, drawn in the pixel style of the map sprites. */
function chestCanvas(px, realm) {
  var c = document.createElement("canvas"), s = 16; c.width = c.height = s; var g = c.getContext("2d");
  var wood = realm ? "#5b6f8f" : "#9a5a2a", dark = realm ? "#34425c" : "#5e3415", gold = realm ? "#bfe6ff" : "#f2c44b", line = "#24160a";
  g.fillStyle = line; g.fillRect(1, 4, 14, 11);
  g.fillStyle = wood; g.fillRect(2, 5, 12, 4); g.fillRect(2, 10, 12, 4);
  g.fillStyle = dark; g.fillRect(2, 9, 12, 1); g.fillRect(2, 13, 12, 1);
  g.fillStyle = gold; g.fillRect(2, 5, 1, 9); g.fillRect(13, 5, 1, 9); g.fillRect(7, 8, 2, 3);
  g.fillStyle = line; g.fillRect(7, 9, 2, 1);
  g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(3, 5, 9, 1);
  c.style.width = c.style.height = (px || 30) + "px"; c.style.imageRendering = "pixelated"; c.className = "chestcv";
  return c;
}
function chestsAll() {
  var w = (window.WD && WD.data) || {}, seen = {}, out = [];
  (w.chests || []).forEach(function (q) { seen[q.id] = 1; out.push(q); });
  if (CHF.until > Date.now()) CHF.list.forEach(function (q) { if (!seen[q.id] && !q.opened) out.push(Object.assign({found: true}, q)); });
  return out;
}
// chests on the map: world.js adds chestsAll() to the map things
(function () {
  var _tap = worldTap;
  worldTap = function (id) {
    if (String(id).indexOf("chest:") !== 0) return _tap.apply(this, arguments);
    var q = chestsAll().filter(function (x) { return "chest:" + x.id === id; })[0]; if (q) chestCard(q);
  };
})();
function chestCard(q) {
  var o = worldOrigin(), card = $("gpop"), box = $("gpopin"); if (!o || !card || !box) return;
  var d = Math.round(metresApart(o, q));
  box.replaceChildren();
  var r = el("div", "gprow"), t = el("span");
  t.append(el("b", "", q.realm ? "Realm treasure chest" : "Treasure chest"), el("small", "", (d <= 110 ? "Right here" : d >= 1000 ? (d / 1000).toFixed(1) + " km away" : d + " m away") + (q.realm ? " · Richer spoils" : " · Refills a week after opening")));
  r.append(chestCanvas(40, q.realm), t); box.append(r);
  var b = btn(d <= 110 ? "Open" : "Walk to the chest (" + (d >= 1000 ? (d / 1000).toFixed(1) + " km" : d + " m") + ")", function () {
    if (d > 110) return toast("Walk within about 100 m");
    var res = gcall("chest", {id: q.id}); if (res.error) return toast(res.error);
    var ch = res.chest || {}, names = Object.keys(ch.items || {}).map(function (k) { var it = gcat().shop[k]; return (it ? it.name : k) + (ch.items[k] > 1 ? " ×" + ch.items[k] : ""); });
    CHF.list.forEach(function (x) { if (x.id === q.id) x.opened = true; }); chfSave();
    box.replaceChildren();
    var r2 = el("div", "gprow"), t2 = el("span"); t2.append(el("b", "", "Treasure!"), el("small", "", ch.coins + " Lumens"));
    r2.append(chestCanvas(40, q.realm), t2); box.append(r2);
    var ul = el("ul", "chestloot"); names.forEach(function (n) { ul.append(el("li", "", n)); }); box.append(ul);
    var ok = btn("Collect", function () { card.hidden = true; }, true); ok.className = "gbig"; box.append(ok);
    if (typeof sfx === "function") sfx("coin");
    try { worldLoad(true); hudDraw(); } catch (e) {}
  }, true);
  b.className = "gbig" + (d <= 110 ? "" : " off"); box.append(b);
  card.hidden = false;
}
// the Chest Finder: a button on the map bar while you have one
function chestFind() {
  var o = worldOrigin(); if (!o) return toast("Finding where you are…");
  var r = gcall("chestfind", {lat: o.lat, lon: o.lon}); if (r.error) return toast(r.error);
  CHF = {list: r.found || [], until: Date.now() + 86400000}; chfSave();
  if (!CHF.list.length) toast("No unopened chests within 30 km");
  else { var n = CHF.list[0], km = (n.d / 1000).toFixed(1), dir = compassDir(o, n); toast(CHF.list.length + " chests within 30 km. The nearest lies " + km + " km " + dir + "."); }
  try { hudDraw(); if (map && CHF.list[0]) map.go(CHF.list[0].lat, CHF.list[0].lon, 14); } catch (e) {}
}
function compassDir(a, b) {
  var y = b.lat - a.lat, x = (b.lon - a.lon) * Math.cos(a.lat * Math.PI / 180), ang = (Math.atan2(x, y) * 180 / Math.PI + 360) % 360;
  return ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"][Math.round(ang / 45) % 8];
}
(function () {
  var _hd = hudDraw;
  hudDraw = function () {
    _hd.apply(this, arguments);
    try {
      var h = $("ghud"), me = G.st && G.st.hero; if (!h || h.hidden || !me) return;
      var n = (me.items || {}).i_chestfind || 0; if (n <= 0) return;
      var x = btn("", chestFind); x.append(chestCanvas(26, false)); x.setAttribute("aria-label", "Chest Finder"); x.append(el("i", "n", String(n))); h.append(x);
    } catch (e) {}
  };
})();
