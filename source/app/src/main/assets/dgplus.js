"use strict";
/* v0.54: what fills a dungeon run. Difficulty at the entrance; rooms with a purpose (packs, vaults and keys, cracked walls,
   plate puzzles, springs, shrines, a merchant); traps you can see and dash past; a power-up (1 of 3) at each staircase;
   each theme's boss has its own trick. */

var DGP_BOONS = {
  vigor: {name: "Vigor", text: "Max HP +15% in battle"},
  fury: {name: "Fury", text: "ATK and MAG +10% in battle"},
  swift: {name: "Swift", text: "SPD +15% in battle"},
  iron: {name: "Ironhide", text: "Damage taken −10%"},
  focus: {name: "Focus", text: "Skill cooldowns −15%"},
  mend: {name: "Mend", text: "Restores 8% HP after each won battle"},
  plunder: {name: "Plunder", text: "Chests hold 50% more Lumens"},
  lucky: {name: "Fortune", text: "Chests hold an extra find"},
  ward: {name: "Ward", text: "Trap damage halved"}};
var DGP_DIFF = {normal: {name: "Normal", lv: 0, mult: 1}, hard: {name: "Hard", lv: 5, mult: 1.6}, nightmare: {name: "Nightmare", lv: 12, mult: 2.5}};
function dgBoons() { return (DG.run && DG.run.boons) || []; }
function dgHas(b) { return dgBoons().indexOf(b) >= 0; }

// ---------- the entrance: an unknown dungeon (v0.56: theme and rarity are hidden; a Dungeon Lens shows the rarity) ----------
(function () {
  var _start = dungeonStart;
  dungeonStart = function (opt) {
    opt = opt || {};
    if (opt.go) return _start.call(this, opt);
    var ov = el("div", "dgsheet"), box = el("div", "dgsbox"), known = opt.rar != null && opt.rar >= 0;
    box.append(el("h2", "", "Unknown Dungeon"), el("p", "dgsub", opt.key ? "Your key opens a way down. Where it leads, no one knows." : "Its depths and dangers are hidden. Rarer dungeons run deeper, with stronger monsters and richer treasure."));
    box.append(el("p", "dgrar " + (known ? DG_RAR_CLS[opt.rar] : "unknown"), known ? "Rarity: " + opt.rarName : "Rarity: unknown"));
    var go = btn("Enter", function () { ov.remove(); _start.call(null, Object.assign({}, opt, {go: true})); }); go.className = "dgdiff normal"; box.append(go);
    var c = btn("Not now", function () { ov.remove(); }); c.className = "plain"; box.append(c);
    ov.append(box); document.body.append(ov);
  };
})();

// ---------- drawing the new things ----------
function dgpCv(fn) { var c = document.createElement("canvas"); c.width = c.height = 16; var g = c.getContext("2d"); fn(g); c.style.cssText = "width:100%;height:100%;image-rendering:pixelated"; return c; }
var DGP_ART = {
  key: function (g) { g.fillStyle = "#3a2a0a"; g.fillRect(3, 6, 11, 4); g.fillStyle = "#ffd23f"; g.fillRect(4, 7, 6, 2); g.fillRect(9, 7, 4, 2); g.fillRect(11, 9, 2, 2); g.beginPath(); g.arc(5, 8, 2.6, 0, 7); g.fill(); g.fillStyle = "#3a2a0a"; g.fillRect(4, 7, 2, 2); },
  door: function (g) { g.fillStyle = "#2a1a0e"; g.fillRect(1, 0, 14, 16); g.fillStyle = "#7a4a22"; g.fillRect(2, 1, 12, 15); g.fillStyle = "#5e3818"; g.fillRect(7, 1, 1, 15); g.fillStyle = "#9aa2b0"; g.fillRect(2, 4, 12, 1); g.fillRect(2, 11, 12, 1); g.fillStyle = "#ffd23f"; g.fillRect(9, 7, 3, 3); g.fillStyle = "#2a1a0e"; g.fillRect(10, 8, 1, 2); },
  crack: function (g) { g.fillStyle = "#3d3a3a"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#5a5552"; g.fillRect(1, 1, 6, 6); g.fillRect(9, 2, 6, 5); g.fillRect(2, 9, 5, 6); g.fillRect(9, 9, 6, 6); g.fillStyle = "#121010"; g.fillRect(7, 2, 1, 6); g.fillRect(6, 7, 3, 1); g.fillRect(8, 8, 1, 5); g.fillRect(9, 12, 3, 1); g.fillRect(3, 7, 3, 1); },
  plate: function (g) { g.fillStyle = "#2a2622"; g.fillRect(2, 2, 12, 12); g.fillStyle = "#8a8378"; g.fillRect(3, 3, 10, 10); g.fillStyle = "#b0a99c"; g.fillRect(3, 3, 10, 1); g.fillStyle = "#6a645a"; g.fillRect(6, 6, 4, 4); },
  plateOn: function (g) { g.fillStyle = "#2a2622"; g.fillRect(2, 2, 12, 12); g.fillStyle = "#6a645a"; g.fillRect(3, 4, 10, 9); g.fillStyle = "#7dffb0"; g.fillRect(6, 6, 4, 4); },
  spring: function (g) { g.fillStyle = "#2a2622"; g.fillRect(1, 5, 14, 10); g.fillStyle = "#8a8378"; g.fillRect(2, 6, 12, 8); g.fillStyle = "#4aa8ff"; g.fillRect(3, 7, 10, 5); g.fillStyle = "#bfe6ff"; g.fillRect(4, 8, 3, 1); g.fillRect(9, 10, 2, 1); g.fillStyle = "#7dc4ff"; g.fillRect(7, 1, 2, 6); },
  springDry: function (g) { g.fillStyle = "#2a2622"; g.fillRect(1, 5, 14, 10); g.fillStyle = "#8a8378"; g.fillRect(2, 6, 12, 8); g.fillStyle = "#4a4440"; g.fillRect(3, 7, 10, 5); },
  shrine: function (g) { g.fillStyle = "#1e1628"; g.fillRect(4, 1, 8, 15); g.fillStyle = "#6a5a8a"; g.fillRect(5, 2, 6, 13); g.fillStyle = "#c9b8ff"; g.fillRect(7, 4, 2, 4); g.fillStyle = "#3e3058"; g.fillRect(3, 13, 10, 3); },
  shrineUsed: function (g) { g.fillStyle = "#1e1628"; g.fillRect(4, 1, 8, 15); g.fillStyle = "#4a4258"; g.fillRect(5, 2, 6, 13); g.fillStyle = "#3e3058"; g.fillRect(3, 13, 10, 3); },
  gas: function (g) { g.fillStyle = "#2a2622"; g.fillRect(4, 6, 8, 5); g.fillStyle = "#4a7a3a"; g.fillRect(5, 7, 6, 3); g.fillStyle = "#1a1410"; g.fillRect(6, 8, 1, 1); g.fillRect(9, 8, 1, 1); },
  dart: function (g) { g.fillStyle = "#2a2622"; g.fillRect(2, 6, 12, 4); g.fillStyle = "#8a8378"; g.fillRect(3, 7, 10, 2); g.fillStyle = "#1a1410"; [4, 7, 10].forEach(function (x) { g.fillRect(x, 7, 2, 2); }); }};
(function () {
  var _draw = dgDraw;
  dgDraw = function () {
    _draw.apply(this, arguments);
    var w = $("dgworld"), z = DG_PX * DG_S; if (!w) return;
    var put = function (node, e, cls) { var d = el("div", "dge " + (cls || "")); d._e = e; d.style.width = d.style.height = z + "px"; d.append(node); w.append(d); dgPlace(d); return d; };
    DG.ents.forEach(function (e) {
      if (e.gone) return;
      var art = {key: "key", door: "door", crack: "crack", plate: e.on ? "plateOn" : "plate", spring: e.used ? "springDry" : "spring", shrine: e.used ? "shrineUsed" : "shrine"}[e.t];
      if (art) { var d = put(dgpCv(DGP_ART[art]), e, "dgp " + e.t + (e.used ? " used" : "")); if (e.t === "key") d.classList.add("glint"); return; }
      if (e.t === "merchant") { put(dgTileCv(86, 0), e, "dgp merchant").firstChild.style.cssText = "width:100%;height:100%;image-rendering:pixelated"; return; }
      if (e.t === "trap" && e.kind !== "spike") put(dgpCv(DGP_ART[e.kind]), e, "dgp trap " + e.kind);
    });
    // spike traps are drawn by dungeon.js once seen: every trap is visible now
    [].forEach.call(w.querySelectorAll(".dge"), function (d) { var e = d._e; if (e && e.t === "chest" && e.locked) d.classList.add("sealed"); if (e && e.t === "chest" && e.rich && !e.open) d.classList.add("rich"); if (e && e.t === "trap") d.classList.add("trap", e.kind || "spike"); });
  };
})();

// ---------- stepping onto things ----------
function dgpBusyMsg(s) { dgMsg(s); }
(function () {
  var _step = dgStep;
  dgStep = function (dx, dy) {
    if (!DG.on || DG.busy || (window.B && !$("battle").hidden)) return _step.apply(this, arguments);
    var nx = DG.x + dx, ny = DG.y + dy, e = dgEnt(nx, ny);
    if (e && e.t === "stairs") { // a power-up, then down
      DG.x = nx; DG.y = ny; clearInterval(DG.hold);
      if (DG.floor >= DG_FLOORS) return;
      return dgBoonPick(function () { dgFloor(DG.floor + 1); });
    }
    if (e && e.t === "chest" && !e.open) {
      if (e.locked) { DG.x = nx; DG.y = ny; dgMsg("Sealed. Step on every plate in this room."); dgDraw(); return; }
      var r = gcall("dungeon", {op: "chest", i: e.i, rich: !!e.rich}); e.open = true;
      if (!r.error) { G.st = r; DG.run = r.dungeon || DG.run; dgMsg("Found " + dgLoot(r.loot || {}) + "!"); if (typeof sfx === "function") sfx("coin"); }
    }
    if (e && e.t === "key") { e.gone = true; DG.keysHeld = (DG.keysHeld || 0) + 1; dgMsg("Found a Vault Key."); if (typeof sfx === "function") sfx("buff"); }
    if (e && e.t === "plate" && !e.on) {
      e.on = true; if (typeof sfx === "function") sfx("card");
      var grp = DG.ents.filter(function (o) { return o.t === "plate" && o.grp === e.grp; });
      if (grp.every(function (o) { return o.on; })) { DG.ents.forEach(function (o) { if (o.locked === e.grp) o.locked = null; }); dgMsg("A seal breaks. The chest opens to you."); if (typeof sfx === "function") sfx("brk"); }
      else dgMsg("Click. " + grp.filter(function (o) { return o.on; }).length + " of " + grp.length + " plates.");
    }
    if (e && e.t === "spring") {
      if (e.used) dgMsg("The spring has run dry.");
      else { var f = gcall("dungeon", {op: "fountain", floor: DG.floor}); e.used = true; if (!f.error) { G.st = f; dgMsg("The spring restores your strength. HP and SP +45%."); if (typeof sfx === "function") sfx("heal"); } else dgMsg(f.error); }
    }
    if (e && e.t === "shrine" && !e.used) {
      var left = Object.keys(DGP_BOONS).filter(function (k) { return !dgHas(k); }), pick = left[Math.floor(Math.random() * left.length)];
      e.used = true;
      if (pick) { var sr = gcall("dungeon", {op: "boon", id: pick}); if (!sr.error) { DG.run = sr.dungeon; dgMsg("The shrine grants " + DGP_BOONS[pick].name + ": " + DGP_BOONS[pick].text + "."); if (typeof sfx === "function") sfx("light"); } }
    }
    if (e && e.t === "merchant") { DG.x = nx; DG.y = ny; dgMerchant(); return; }
    var res = _step.apply(this, arguments);
    if (e && /key|plate|spring|shrine|chest/.test(e.t)) dgDraw();
    return res;
  };
})();

// ---------- bumping into doors and cracked walls; traps ----------
(function () {
  var _tick = dgTick;
  dgTick = function (dt, now) {
    var v = DG.stick || DG.keys, fx0 = DG.fx, fy0 = DG.fy;
    _tick.apply(this, arguments);
    if (!DG.grid || dgPaused()) return;
    if (v && Math.hypot(v.x, v.y) > .3 && Math.abs(DG.fx - fx0) + Math.abs(DG.fy - fy0) < .002 && (!DG.bumpAt || now - DG.bumpAt > 700)) {
      var l = Math.hypot(v.x, v.y), tx = Math.floor(DG.fx + v.x / l * .55), ty = Math.floor(DG.fy + v.y / l * .55), e = dgEnt(tx, ty);
      if (e && (e.t === "door" || e.t === "crack")) {
        DG.bumpAt = now;
        if (e.t === "crack") { e.gone = true; delete DG.block[tx + "," + ty]; dgMsg("The cracked wall crumbles!"); if (typeof sfx === "function") sfx("earth"); var dv = $("dungeon"); dv.classList.add("hurt"); setTimeout(function () { dv.classList.remove("hurt"); }, 300); dgDraw(); }
        else if ((DG.keysHeld || 0) > 0) { DG.keysHeld--; e.gone = true; delete DG.block[tx + "," + ty]; dgMsg("The Vault Key turns. The door swings open."); if (typeof sfx === "function") sfx("coin"); dgDraw(); }
        else dgMsg("Locked. The key lies somewhere on this floor.");
      }
    }
    // traps: each one rises and falls on its own beat; dashing carries you over them
    var t = now / 1000, px = Math.floor(DG.fx), py = Math.floor(DG.fy);
    [].forEach.call(document.querySelectorAll("#dgworld .dge.trap"), function (d) {
      var e = d._e; if (!e) return;
      var on = ((t + e.ph) % e.per) < (e.kind === "gas" ? 1.2 : .8);
      d.classList.toggle("up", on);
      if (on && px === e.x && py === e.y && !DG.dash && (!e.hitAt || now - e.hitAt > 1100)) {
        e.hitAt = now;
        var r = gcall("dungeon", {op: "trap", kind: e.kind || "spike"});
        if (!r.error) { G.st = r; dgMsg({spike: "Spikes!", dart: "A dart trap!", gas: "Poison gas!"}[e.kind || "spike"] + " −" + (r.hurt || 0) + " HP" + (dgHas("ward") ? " (Ward)" : "")); var dv2 = $("dungeon"); dv2.classList.add("hurt"); setTimeout(function () { dv2.classList.remove("hurt"); }, 300); dgDraw(); }
      }
    });
  };
})();
// every trap shows from the start (dungeon.js hid spikes until stepped on)
(function () { var _f = dgFloor; dgFloor = function () { var r = _f.apply(this, arguments); DG.ents.forEach(function (e) { if (e.t === "trap") e.seen = true; }); try { dgDraw(); } catch (x) {} return r; }; })();

// ---------- packs: one fight for the whole group ----------
(function () {
  var _fight = dgFight;
  dgFight = function (e) {
    if (!e || !e.pack || DG.fighting) return _fight.apply(this, arguments);
    var r = gcall("encounter", {how: "dungeon", rt: true, pack: true}); if (r.error) return toast(r.error);
    DG.fighting = e; G.st = r; battleStart(r.fight);
  };
  var _end = battleEnd;
  battleEnd = function (won, ran) {
    var e = window.DG && DG.on ? DG.fighting : null;
    var res = _end.apply(this, arguments);
    if (e && won) {
      if (e.pack) DG.ents.forEach(function (o) { if (o.pack === e.pack) o.gone = true; });
      if (dgHas("mend")) { var m = gcall("dungeon", {op: "mend"}); if (!m.error) G.st = m; }
      setTimeout(dgDraw, 60);
    }
    return res;
  };
})();

// ---------- the merchant ----------
function dgMerchant() {
  DG.busy = true;
  var ov = el("div", "dgsheet"), box = el("div", "dgsbox"), shop = gcat().shop, list = el("div", "dgshop");
  var coins = function () { return (window.WALLET && WALLET.coins) || (G.st && G.st.coins) || 0; };
  box.append(el("h2", "", "Wandering Merchant"), el("p", "dgsub", "Supplies for the deep. A little dearer down here."));
  ["i_potion", "i_hipotion", "i_ether", "i_remedy", "i_phoenix"].forEach(function (id) {
    var it = shop[id]; if (!it) return;
    var price = Math.round((it.price || 20) * 1.3), row = el("div", "dgshoprow"), t = el("span"); t.append(el("b", "", it.name), el("small", "", price + " Lumens"));
    var b = btn("Buy", function () { var r = gcall("dungeon", {op: "buy", id: id}); if (r.error) return toast(r.error); G.st = r; toast(it.name + " bought"); if (typeof sfx === "function") sfx("coin"); });
    row.append(t, b); list.append(row);
  });
  box.append(list);
  var c = btn("Farewell", function () { ov.remove(); DG.busy = false; }); c.className = "dgclose"; box.append(c);
  ov.append(box); document.body.append(ov);
}

// ---------- the staircase: pick 1 of 3 power-ups ----------
function dgBoonPick(then) {
  var left = Object.keys(DGP_BOONS).filter(function (k) { return !dgHas(k); });
  if (!left.length) return then();
  DG.busy = true;
  for (var i = left.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = left[i]; left[i] = left[j]; left[j] = t; }
  var ov = el("div", "dgsheet"), box = el("div", "dgsbox");
  box.append(el("h2", "", "Floor " + DG.floor + " cleared"), el("p", "dgsub", "Choose a power-up for the rest of this run."));
  left.slice(0, 3).forEach(function (k) {
    var b = btn("", function () {
      var r = gcall("dungeon", {op: "boon", id: k}); if (!r.error) DG.run = r.dungeon;
      ov.remove(); DG.busy = false; if (typeof sfx === "function") sfx("buff"); then();
    });
    b.className = "dgboon"; b.append(el("b", "", DGP_BOONS[k].name), el("small", "", DGP_BOONS[k].text)); box.append(b);
  });
  ov.append(box); document.body.append(ov);
}

// ---------- the minimap shows the new things ----------
(function () {
  var _mini = dgMini;
  dgMini = function () {
    _mini.apply(this, arguments);
    var cv = $("dgmini"); if (!cv || !DG.grid) return; var g = cv.getContext("2d"), k = 3;
    DG.ents.forEach(function (e) {
      if (e.gone || !DG.seenT[e.x + "," + e.y]) return;
      var c = {key: "#ffd23f", door: "#b07a3a", spring: e.used ? null : "#4aa8ff", shrine: e.used ? null : "#b9a8ff", merchant: "#7dffb0", crack: "#9a948a"}[e.t]; if (!c) return;
      g.fillStyle = c; g.fillRect(e.x * k - 1, e.y * k - 1, k + 2, k + 2);
    });
  };
})();

// ---------- battles: power-ups and each boss's trick ----------
function rtDmgMul(m, t, x) {
  if (!window.DG || !DG.on) return 1;
  var k = 1;
  if (t.side === "hero" && dgHas("iron")) k *= .9;
  if (t === RT.boss && t.u.mech === "ruins") { // the Ruin Warden is shielded while its guards stand
    var guards = RT.units.filter(function (o) { return o.side === "foe" && o !== t && o.u.hp > 0; });
    if (guards.length) { k *= .25; if (!t.wardAt || RT.t - t.wardAt > 1.6) { t.wardAt = RT.t; rtFloat(t, "Warded", "miss"); } }
  }
  return k;
}
(function () {
  if (typeof rtCd === "function") { var _cd = rtCd; rtCd = function (x) { var v = _cd.apply(this, arguments); return window.DG && DG.on && dgHas("focus") ? v * .85 : v; }; }
  if (typeof rtStart === "function") {
    var _rs = rtStart;
    rtStart = function () {
      var r = _rs.apply(this, arguments);
      try {
        if (window.DG && DG.on && RT.units) RT.units.forEach(function (m) {
          if (m.side !== "hero" || m.u._dgBoon) return; m.u._dgBoon = 1;
          if (dgHas("vigor")) { m.u.mhp = Math.round(m.u.mhp * 1.15); m.u.hp = Math.round(m.u.hp * 1.15); }
          if (dgHas("fury")) { m.u.atk = Math.round(m.u.atk * 1.1); m.u.mag = Math.round(m.u.mag * 1.1); }
          if (dgHas("swift")) m.u.spd = Math.round(m.u.spd * 1.15);
        });
      } catch (e) {}
      return r;
    };
  }
  if (typeof rtFoe !== "function") return;
  var _foe = rtFoe;
  rtFoe = function (m, dt, team) {
    // the deepest floor's boss is the theme's boss (the battle copy of the foe does not carry the server's tag)
    if (m === RT.boss && m.u && !m.u.mech && window.DG && DG.on && DG.run && DG.floor >= DG_FLOORS) m.u.mech = DG.run.base || DG.run.theme;
    var mech = m === RT.boss && m.u && m.u.mech;
    if (mech && !m.aoe && !m.trick && m.special != null && m.special - dt <= 0 && team.length) {
      if (mech === "cave") { // falling rocks: three circles at once
        m.trick = []; for (var i = 0; i < 3; i++) { var tg = team[Math.floor(Math.random() * team.length)], R = 64, x = tg.x + (Math.random() - .5) * 90, y = tg.y + (Math.random() - .5) * 70, ring = el("div", "rtaoe rock"); ring.style.cssText = "left:" + (x - R) + "px;top:" + (y - R) + "px;width:" + R * 2 + "px;height:" + R * 2 + "px"; $("rtfx").append(ring); m.trick.push({x: x, y: y, r: R, at: RT.t + 1.1 + i * .25, el: ring}); }
        m.special = 7 + Math.random() * 2; rtAnim(m, "cast"); rtBanner("Falling rocks!", 900); return;
      }
      if (mech === "sea") { // a tidal wave sweeps a band across the field
        var t0 = team[Math.floor(Math.random() * team.length)], band = el("div", "rtaoe tide"), hh = 110;
        band.style.cssText = "left:0;top:" + (t0.y - hh / 2) + "px;width:" + RT.W + "px;height:" + hh + "px"; $("rtfx").append(band);
        m.trick = [{band: true, y: t0.y, h: hh, at: RT.t + 1.4, el: band}]; m.special = 7.5 + Math.random() * 2; rtAnim(m, "cast"); rtBanner("Tidal wave!", 900); return;
      }
    }
    if (m.trick) { // the trick lands
      m.special = Math.max(m.special, .5);
      m.trick = m.trick.filter(function (z) {
        if (RT.t < z.at) return true;
        z.el.remove(); rtShake();
        team.forEach(function (o) { var hitIt = z.band ? Math.abs(o.y - z.y) < z.h / 2 + o.r * .3 : Math.hypot(o.x - z.x, o.y - z.y) < z.r + o.r * .5; if (hitIt) rtHit(m, o, {kind: "magic", pow: z.band ? 1.4 : 1.2, type: z.band ? "water" : "earth"}); });
        rtFx({x: z.band ? RT.W / 2 : z.x, y: z.y, el: null}, "boom", z.band ? 200 : z.r * 2);
        return false;
      });
      if (!m.trick.length) m.trick = null;
      return;
    }
    if (mech === "crypt") { // the Barrow Lord raises the dead at two thirds and one third of its health
      var hp = m.u.hp / m.u.mhp; m.raised = m.raised || 0;
      if ((hp < .67 && m.raised < 1) || (hp < .34 && m.raised < 2)) {
        m.raised++; rtBanner("The dead rise!", 900); rtAnim(m, "cast");
        for (var k = 0; k < 2; k++) {
          var u = {id: "skeleton", name: "Risen Skeleton", lv: m.u.lv, e: "", hp: Math.round(m.u.mhp * .07), mhp: Math.round(m.u.mhp * .07), atk: Math.round(m.u.atk * .5), mag: 0, def: Math.round((m.u.def || 10) * .5), mdef: 5, spd: 10, weak: ["light", "fire", "axe", "staff", "wind"], sh: 1, msh: 1, known: {staff: true, wind: true}, buff: {}, st: {}};
          var nm = rtUnit(u, "foe", m.x + (k ? 70 : -70), m.y + 40); RT.units.push(nm);
        }
      }
    }
    return _foe.apply(this, arguments);
  };
})();
