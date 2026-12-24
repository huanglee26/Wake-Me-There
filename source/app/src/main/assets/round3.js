"use strict";
if (!ICO.horse) ICO.horse = [370, "#c08a4a"];
/* Round 3: crafting, monster evolution, element combos, day and night, and mounts that ride faster on the right ground. */

// ---------- crafting: its own tab ----------
function craftTab(b, st) {
  var rc = gcat().recipes || {}, items = st.hero.items || {}, shop = gcat().shop, mounts = st.hero.mounts || [];
  b.append(el("p", "sub", "Turn materials from battles, chests and dungeons into items, new gear and mounts. You have " + st.coins + " Lumens."));
  var groups = [["Items", function (r) { return r.makes.indexOf(":") < 0; }], ["Forge gear", function (r) { return r.makes.indexOf("forge:") === 0; }], ["Mounts", function (r) { return r.makes.indexOf("mount:") === 0; }]];
  groups.forEach(function (g) {
    b.append(el("h2", "", g[0]));
    Object.keys(rc).filter(function (k) { return g[1](rc[k]); }).forEach(function (k) {
      var r = rc[k], ok = true, parts = Object.keys(r.needs).map(function (m) {
        var have = items[m] || 0, n = r.needs[m]; if (have < n) ok = false;
        return (shop[m] ? shop[m].name : m) + " " + Math.min(have, n) + "/" + n;
      });
      if (r.coins) { parts.push(r.coins + " Lumens"); if (st.coins < r.coins) ok = false; }
      var mk = r.makes.indexOf("mount:") === 0 ? r.makes.slice(6) : null, owned = mk && mounts.indexOf(mk) >= 0;
      var icon = mk ? ico("horse", 28) || ico("star", 28) : r.makes.indexOf("forge:") === 0 ? ico(r.makes === "forge:weapon" ? "sword2" : "shield", 28) : gearIco(r.makes, itemIcon(r.makes), 28);
      var what = (r.n > 1 ? r.n + " × " : "") + r.name, info = (r.about || (mk && (gcat().mounts || {})[mk] ? gcat().mounts[mk].d : shop[r.makes] ? itemText(shop[r.makes]) : "")) + " · " + parts.join(", ");
      b.append(gearRow(icon, what, info, owned ? "Owned" : "Make", function () {
        var x = gcall("craft", {id: k});
        if (x.error) return;
        var c = x.crafted || {};
        if (c.made) { gameDraw(); bagCard({id: c.made, it: gcat().shop[c.made], gear: true}, false); }
        else { toast(c.mount ? "Your " + gcat().mounts[c.mount].name + " is ready to ride: pick it in the Hero tab" : "Made " + (c.n > 1 ? c.n + " × " : "") + shop[c.item].name); gameDraw(); }
      }, owned || !ok));
    });
  });
}

// ---------- monster evolution: your pet grows in two stages ----------
var EVO_TAG = ["", "Great ", "Elder "];
var _petUnitR3 = petUnit;
petUnit = function (cd) {
  var u = _petUnitR3(cd), e = cd.evo || 0;
  if (!e) return u;
  var k = 1 + .35 * e;
  ["mhp", "hp", "atk", "mag", "def", "mdef"].forEach(function (s) { u[s] = Math.round(u[s] * k); });
  u.spd += 3 * e; u.evo = e; u.name = EVO_TAG[e] + u.name;
  return u;
};
var _partyTabR3 = partyTab;
partyTab = function (b, st) {
  _partyTabR3(b, st);
  var pet = st.pet;
  if (!pet) return;
  var m = gcat().monsters[pet.id] || {}, e = pet.evo || 0, card = el("div", "gcard evo"), items = st.hero.items || {}, shop = gcat().shop;
  card.append(el("b", "", "Evolve " + EVO_TAG[e] + (m.name || pet.id) + (e ? " (stage " + e + " of 2)" : "")));
  if (e >= 2) card.append(el("small", "", "Fully grown: 70% stronger than when you sealed it."));
  else {
    var need = e === 0 ? [["m_dust", 2], ["m_crystal", 1]] : [["m_heart", 1], ["m_crystal", 2]], coins = e === 0 ? 200 : 500, ok = st.coins >= coins;
    var txt = need.map(function (n) { if ((items[n[0]] || 0) < n[1]) ok = false; return shop[n[0]].name + " " + Math.min(items[n[0]] || 0, n[1]) + "/" + n[1]; }).join(", ");
    var needLv = e === 0 ? 20 : 40, lvNow = pet.lv || 1; if (lvNow < needLv) ok = false;
    card.append(el("small", "", "It becomes " + EVO_TAG[e + 1] + (m.name || pet.id) + ": 35% stronger and faster. Needs card level " + needLv + " (now " + lvNow + "), " + txt + ", " + coins + " Lumens."));
    var go = btn("Evolve", function () { var r = gcall("evolvecard", {key: st.hero.pet}); if (!r.error) { toast((m.name || "Your pet") + " evolved!" + (r.pasUp && window.PAS && PAS[r.pasUp] ? " Trait awakened: " + PAS[r.pasUp].n + "!" : "")); gameDraw(); } });
    go.className = "gbig"; go.disabled = !ok; card.append(go);
  }
  var at = b.querySelector(".tiles") ; if (at && at.nextSibling) b.insertBefore(card, at.nextSibling); else b.append(card);
};

// ---------- element combos: one element after another on the same foe sets off a reaction ----------
var COMBOS = {
  "ice>fire": {name: "Melt", k: 1.6}, "fire>ice": {name: "Shatter", k: 1.5}, "ice>thunder": {name: "Superconduct", k: 1.4, st: "stun"},
  "fire>wind": {name: "Firestorm", k: 1.3, splash: .35}, "wind>fire": {name: "Wildfire", k: 1.3, st: "burn"},
  "thunder>ice": {name: "Freeze Shock", k: 1.3, st: "freeze"}, "dark>light": {name: "Eclipse", k: 1.7}, "light>dark": {name: "Twilight", k: 1.5, st: "blind"},
  "earth>thunder": {name: "Overload", k: 1.5}, "fire>thunder": {name: "Overload", k: 1.4, splash: .25}};
var ELEMS = ["fire", "ice", "thunder", "wind", "light", "dark", "earth"];
var _hurtCombo = hurt;
hurt = function (src, t, d, o) {
  o = o || {};
  var el1 = (o.types || []).filter(function (x) { return ELEMS.indexOf(x) >= 0; })[0], combo = null;
  if (el1 && t && t.mark && t.mark.el !== el1 && B && B.round - t.mark.round <= 1) combo = COMBOS[t.mark.el + ">" + el1];
  if (combo) d *= combo.k;
  var dealt = _hurtCombo(src, t, d, o);
  if (!t || !el1 || o.combo) return dealt;
  if (combo && dealt > 0) {
    t.mark = null;
    floatTxt(t, combo.name + "!", "#ffd23f");
    try { fxOn(t, "boom", {size: 120}); } catch (e) {}
    if (combo.st && t.hp > 0) addSt(t, combo.st, .6);
    if (combo.splash) bAlive(t.side === "foe" ? B.foes : B.party).forEach(function (x) { if (x !== t) _hurtCombo(src, x, dealt * combo.splash, {types: [el1], combo: true, magic: true}); });
    if (B) B.combos = (B.combos || 0) + 1;
  } else if (t.hp > 0) t.mark = {el: el1, round: B ? B.round : 0}; // the first element waits for the second
  return dealt;
};

// ---------- day and night: the map darkens after sunset, when night creatures come out ----------
// v0.52: the overworld follows the real hour: dawn (5-7), morning (7-11), afternoon (11-15), late afternoon (15-19), night (19-5).
// Each hour has its own colour filter (colours keep their hue; only light and warmth change) and a soft sky glow (game.css).
(function () {
  if (document.getElementById("wmtnightsvg")) return;
  var M = {
    wmtnight: "0.44 0.04 0.02 0 0.01  0.03 0.46 0.04 0 0.02  0.04 0.07 0.60 0 0.05  0 0 0 1 0",
    wmtdawn: "0.98 0.03 0.02 0 0.04  0.01 0.90 0.03 0 0.01  0.03 0.03 0.98 0 0.05  0 0 0 1 0",
    wmtmorning: "1.02 0 0 0 0.01  0 1.04 0 0 0.015  0 0.02 1.05 0 0.02  0 0 0 1 0",
    wmtgolden: "1.05 0.04 0 0 0.03  0.01 0.98 0 0 0.01  0 0.02 0.9 0 0  0 0 0 1 0"
  };
  var d = document.createElement("div"); d.id = "wmtnightsvg"; d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  d.innerHTML = '<svg width="0" height="0" aria-hidden="true">' + Object.keys(M).map(function (k) { return '<filter id="' + k + '" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' + M[k] + '"/></filter>'; }).join("") + '</svg>';
  (document.body || document.documentElement).append(d);
})();
function todApply() {
  var p = typeof todPeriod === "function" ? todPeriod() : (typeof isNight === "function" && isNight() ? "night" : "noon"), b = document.body;
  ["dawn", "morning", "noon", "golden", "night"].forEach(function (k) { b.classList.toggle("tod-" + k, k === p); });
  b.classList.toggle("night", p === "night");
}
setInterval(todApply, 60000);
setTimeout(todApply, 300);

// ---------- mounts: faster on the ground they suit, and farther from home ----------
var MOUNT_BASE = {roam: 25, spirit: 60, range: 10000, foot: {road: 1.1, open: 1, forest: .8, water: .35}};
function mountNow() { var m = G.st && G.st.hero && G.st.hero.mount; return m && gcat().mounts ? gcat().mounts[m] : null; }
setInterval(function () {
  if (!(window.WD && WD.on) || !map || !map.terrainAt) return;
  var o = worldOrigin(); if (!o) return;
  var ground = map.terrainAt(o.lat, o.lon), mt = mountNow(), k = mt ? (mt.speed[ground] != null ? mt.speed[ground] : 1) : MOUNT_BASE.foot[ground];
  if (mt && k === 0) { k = MOUNT_BASE.foot.water; if (!WD.swimToast || Date.now() - WD.swimToast > 6000) { WD.swimToast = Date.now(); toast("Your " + mt.name + " will not swim: you wade slowly"); } }
  ROAM_SPEED = MOUNT_BASE.roam * k; SPIRIT_SPEED = MOUNT_BASE.spirit * k; ROAM_M = Math.max(MOUNT_BASE.range, mt ? mt.range : 0); // v0.38b: riding goes at least as far as walking
  WD.ground = ground;
  var tag = $("groundtag");
  if (!tag) { tag = el("div"); tag.id = "groundtag"; document.body.append(tag); }
  tag.textContent = (mt ? mt.name + " · " : "On foot · ") + ({road: "road", open: "open ground", forest: "forest", water: "water"})[ground] + " · " + (k >= 1 ? "×" + k.toFixed(1) : "slow");
}, 400);
// choose your mount in the Hero tab
var _heroTabR3 = heroTab;
heroTab = function (b, st) {
  _heroTabR3(b, st);
  var ms = st.hero.mounts || [], all = gcat().mounts || {};
  b.append(el("h2", "", "Mount"));
  if (!ms.length) { b.append(el("p", "sub", "Make a mount in the Craft tab: a horse for roads, a wolf for forests, a turtle for water, a griffin that flies. Mounts move faster and go farther from where you are.")); return; }
  b.append(gearRow(ico("person", 28), "On foot", "Normal speed, up to 10 km away", !st.hero.mount ? "Chosen" : "Walk", function () { gcall("mount", {id: ""}); gameDraw(); }, !st.hero.mount));
  ms.forEach(function (m) {
    var x = all[m]; if (!x) return;
    b.append(gearRow(ico("horse", 28) || ico("star", 28), x.name, x.d + " · up to " + (x.range / 1000) + " km away", st.hero.mount === m ? "Riding" : "Ride", function () { gcall("mount", {id: m}); gameDraw(); }, st.hero.mount === m));
  });
};
