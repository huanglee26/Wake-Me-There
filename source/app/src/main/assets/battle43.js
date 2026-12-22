"use strict";
/* v0.43: battles that flow.
   - Tap a foe on your turn to attack it at once (hold any foe to read it).
   - Shorter pauses between turns (PACE).
   - While others act, a tap on the field speeds things up until your next turn (BTURBO). */
var PACE = .55, BTURBO = 1;
function myTurnNow() { return !!(B && !B.over && B.now && ctlUnit(B.now) && B.menu === "main"); }
function setTurbo(on) {
  var was = BTURBO > 1; BTURBO = on ? 3 : 1;
  var bt = $("battle"); if (bt) bt.classList.toggle("turbo", on);
  var c = $("cmds"); if (on && !was && c && c.hasAttribute("data-wait")) c.setAttribute("data-wait", c.getAttribute("data-wait").replace("tap to speed up", "speeding up"));
}
(function () {
  var hold = 0, held = false, sx = 0, sy = 0;
  function foeAt(e) {
    var box = $("foes"); if (!box || !B) return null;
    var d = e.target.closest && e.target.closest("#foes > *"); if (!d) return null;
    var i = Array.prototype.indexOf.call(box.children, d), f = B.foes[i];
    return f && f.hp > 0 ? {f: f, i: i} : null;
  }
  document.addEventListener("pointerdown", function (e) {
    var t = foeAt(e); held = false; clearTimeout(hold); if (!t) return;
    sx = e.clientX; sy = e.clientY;
    hold = setTimeout(function () { held = true; if (typeof dqFoeCard === "function") dqFoeCard(t.f, t.i); try { navigator.vibrate && navigator.vibrate(12); } catch (x) {} }, 450);
  }, true);
  document.addEventListener("pointermove", function (e) { if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 14) clearTimeout(hold); }, true);
  document.addEventListener("pointerup", function () { clearTimeout(hold); }, true);
  document.addEventListener("click", function (e) {
    if (!B || B.over || $("battle").hidden) return;
    var inBattle = e.target.closest && e.target.closest("#battle");
    if (!inBattle) return;
    var t = foeAt(e);
    if (held) { held = false; if (t) { e.stopPropagation(); e.preventDefault(); } return; }
    if (t && myTurnNow()) {
      // one tap: a basic attack on this foe, just as Attack and then the foe would
      e.stopPropagation(); e.preventDefault();
      B.boost = 0; heroCmd("attack");
      if (B.menu === "target" && B.pick) bAct(B.pick.to === "all" ? bAlive(B.foes) : [t.f]);
      try { localStorage.setItem("wmt.tapHint", "1"); } catch (x) {}
      return;
    }
    if (B.menu === "target") return;
    // someone else is acting: speed up until it is your turn again
    if (!myTurnNow() && !e.target.closest("button, #cmds, .dexcard")) { if (t) { e.stopPropagation(); e.preventDefault(); } setTurbo(true); }
  }, true);
})();
var _bdraw43 = bdraw;
bdraw = function () {
  _bdraw43.apply(this, arguments);
  if (!B) return;
  if (B.over || myTurnNow()) setTurbo(false);
  // while someone else acts, the command frame stays in place and says whose turn it is (no blinking panel)
  var c = $("cmds");
  if (c) {
    var u = B.now, who = u && !B.over && !myTurnNow() && B.menu !== "target" && B.menu !== "skills" && B.menu !== "items" ? u : null;
    if (who) c.setAttribute("data-wait", (who.side === "foe" ? who.name + " acts" : who.name + "'s turn") + (BTURBO > 1 ? "  ·  speeding up" : "  ·  tap to speed up"));
    else c.removeAttribute("data-wait");
  }
  // a one-time hint on your first turn
  if (myTurnNow()) {
    var seen = "1"; try { seen = localStorage.getItem("wmt.tapHint"); } catch (e) {}
    if (!seen && !B.tapHinted) { B.tapHinted = true; toast("Tip: tap a foe to attack it. Hold a foe to inspect it."); }
  }
};
var _battleEnd43 = battleEnd;
battleEnd = function () { setTurbo(false); var c = $("cmds"); if (c) c.removeAttribute("data-wait"); return _battleEnd43.apply(this, arguments); };
var _battleStart43 = battleStart;
battleStart = function () { setTurbo(false); return _battleStart43.apply(this, arguments); };

// ---------- foe deaths: the sprite breaks into pixels, in a way that fits the blow that finished it, then leaves the field ----------
var DIE_KIND = {fire: "fire", ice: "ice", thunder: "thunder", wind: "wind", earth: "earth", water: "water", light: "light", dark: "dark",
  sword: "slash", axe: "slash", dagger: "slash", whip: "slash", spear: "pierce", bow: "pierce", gun: "pierce",
  hammer: "blunt", fist: "blunt", bonk: "blunt", staff: "blunt"};
var DIE_TINT = {fire: [255, 140, 40], ice: [170, 225, 255], thunder: [255, 240, 120], wind: [190, 255, 200], earth: [150, 110, 70],
  water: [90, 160, 255], light: [255, 245, 200], dark: [150, 80, 220]};
function dieKind(types) {
  types = types || [];
  // an element wins over the weapon that carried it
  for (var i = 0; i < types.length; i++) if (DIE_TINT[types[i]]) return types[i];
  for (var j = 0; j < types.length; j++) if (DIE_KIND[types[j]]) return DIE_KIND[types[j]];
  return "fade";
}
function foeEl(f) { var box = $("foes"); return box && B ? box.children[B.foes.indexOf(f)] : null; }
function deathFx(f, types) {
  var d = foeEl(f); if (!d || f._diefx) return;
  f._diefx = true;
  var src = d.querySelector(".em canvas"), r = src ? src.getBoundingClientRect() : null;
  f._dying = true; d.classList.add("dying");
  var kind = dieKind(types), done = function () { f._dying = false; var e = foeEl(f) || d; e.classList.add("gone"); e.classList.remove("dying"); };
  if (!src || !r || !r.width) return setTimeout(done, 400);
  var px;
  try { px = src.getContext("2d").getImageData(0, 0, src.width, src.height); } catch (e) { return setTimeout(done, 400); }
  // the overlay: three times the sprite's size, centred on it, so pieces can fly
  var W = Math.round(r.width * 3), H = Math.round(r.height * 3), ox = r.left - r.width, oy = r.top - r.height;
  var cv = document.createElement("canvas"), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.className = "diefx"; cv.width = W * dpr; cv.height = H * dpr;
  cv.style.cssText = "position:fixed;left:" + ox + "px;top:" + oy + "px;width:" + W + "px;height:" + H + "px;z-index:6000;pointer-events:none";
  document.body.append(cv);
  var g = cv.getContext("2d"); g.scale(dpr, dpr);
  var step = src.width > 48 ? 2 : 1, sc = r.width / src.width, cell = Math.max(1.5, step * sc), parts = [];
  var cx = r.width * 1.5, cy = r.height * 1.5, tint = DIE_TINT[kind];
  for (var y = 0; y < src.height; y += step) for (var x = 0; x < src.width; x += step) {
    var k = (y * src.width + x) * 4; if (px.data[k + 3] < 90) continue;
    var p = {x: r.width + x * sc, y: r.height + y * sc, r: px.data[k], g: px.data[k + 1], b: px.data[k + 2], vx: 0, vy: 0, d: Math.random() * .35, s: 1};
    var dx = p.x - cx, dy = p.y - cy, dist = Math.sqrt(dx * dx + dy * dy) || 1, rnd = function (a) { return (Math.random() - .5) * a; };
    if (kind === "slash") { var side = (dx - dy * .6) > 0 ? 1 : -1; p.vx = side * 60 + rnd(30); p.vy = -side * 36 + rnd(30); p.d = .15 + Math.random() * .2; p.split = side; }
    else if (kind === "blunt") { p.vx = dx / dist * (160 + Math.random() * 160); p.vy = dy / dist * (160 + Math.random() * 160) - 40; p.gr = 420; }
    else if (kind === "pierce") { p.vx = rnd(120) + dx * .8; p.vy = -180 - Math.random() * 200; p.d = Math.max(0, (cy - p.y) / r.height) * .15 + Math.random() * .15; }
    else if (kind === "fire") { p.vx = rnd(40); p.vy = -60 - Math.random() * 90; p.d = (1 - (p.y - r.height) / r.height) * .3 + Math.random() * .25; }
    else if (kind === "ice") { p.vx = dx / dist * (80 + Math.random() * 120); p.vy = -40 + rnd(80); p.gr = 520; p.d = .12 + Math.random() * .05; }
    else if (kind === "thunder") { p.vx = rnd(260); p.vy = rnd(260); p.d = .2 + Math.random() * .1; p.jit = 1; }
    else if (kind === "wind") { p.vx = 160 + Math.random() * 200; p.vy = -30 + rnd(60); p.d = (p.x - r.width) / r.width * .3 + Math.random() * .1; p.swirl = 1; }
    else if (kind === "earth") { p.vx = rnd(40); p.vy = 20 + Math.random() * 40; p.gr = 600; p.d = (1 - (p.y - r.height) / r.height) * .35 + Math.random() * .1; p.floor = r.height * 2.05; }
    else if (kind === "water") { p.vx = rnd(20); p.vy = 30 + Math.random() * 60; p.gr = 300; p.d = Math.random() * .45; }
    else if (kind === "light") { p.vx = rnd(30); p.vy = -40 - Math.random() * 60; p.d = Math.random() * .4; }
    else if (kind === "dark") { p.vx = -dx * 2.2; p.vy = -dy * 2.2; p.d = Math.random() * .2; p.implode = 1; }
    else { p.vx = rnd(30); p.vy = 10 + Math.random() * 30; p.d = Math.random() * .5; }
    parts.push(p);
  }
  var speed = (window.FF || 1) * (window.BTURBO || 1), dur = 1000 / speed, t0 = performance.now(), last = t0;
  if (src) src.style.visibility = "hidden";
  var flash = kind === "thunder" || kind === "light" ? 1 : 0;
  (function frame(now) {
    var t = (now - t0) / dur, dt = Math.min(.05, (now - last) / 1000) * speed; last = now;
    g.clearRect(0, 0, W, H);
    if (flash && t < .12) { g.globalAlpha = .6 * (1 - t / .12); g.fillStyle = kind === "thunder" ? "#fff8c0" : "#fffbe8"; g.fillRect(0, 0, W, H); }
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], lt = (t - p.d) / (1 - p.d);
      var a = lt < 0 ? 1 : Math.max(0, 1 - lt);
      if (lt > 0) {
        if (p.split && lt < .35) { p.x += p.vx * dt * .5; p.y += p.vy * dt * .5; } // the two halves slide apart first
        else {
          if (p.split && !p.free) { p.free = 1; p.vx += (Math.random() - .5) * 140; p.vy += (Math.random() - .5) * 140; }
          if (p.gr) p.vy += p.gr * dt;
          if (p.swirl) p.vy += Math.sin(now / 90 + i) * 6;
          if (p.jit) { p.x += (Math.random() - .5) * 3; p.y += (Math.random() - .5) * 3; }
          if (p.implode && lt > .55) { p.vx *= -1.04; p.vy *= -1.04; p.implode = 0; } // drawn in, then flung out as dust
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.floor && p.y > p.floor) { p.y = p.floor; p.vy = 0; p.vx *= .8; }
        }
      }
      var m = tint ? Math.min(1, Math.max(0, lt) * 1.6) : 0;
      var R = Math.round(p.r + (tint ? (tint[0] - p.r) * m : 0)), G2 = Math.round(p.g + (tint ? (tint[1] - p.g) * m : 0)), Bc = Math.round(p.b + (tint ? (tint[2] - p.b) * m : 0));
      if (kind === "fire" && lt > .5) { R = Math.round(R * (1.5 - lt)); G2 = Math.round(G2 * (1.5 - lt)); Bc = Math.round(Bc * (1.5 - lt)); }
      g.globalAlpha = a; g.fillStyle = "rgb(" + R + "," + G2 + "," + Bc + ")";
      var sz = cell * (kind === "light" || kind === "fire" ? (1 - Math.max(0, lt) * .5) : 1);
      g.fillRect(p.x, p.y, sz, sz);
      if ((kind === "fire" || kind === "light" || kind === "thunder") && lt > 0 && a > .3 && (i % 7 === 0)) { g.globalAlpha = a * .35; g.fillRect(p.x - sz, p.y - sz, sz * 3, sz * 3); }
    }
    g.globalAlpha = 1;
    if (t < 1) requestAnimationFrame(frame); else { cv.remove(); done(); }
  })(t0);
}
var _onDeath43 = onDeath;
onDeath = function (t, types) {
  var r = _onDeath43.apply(this, arguments);
  try { if (t && t.side === "foe" && t.hp <= 0 && !t.sealed) deathFx(t, types); } catch (e) {}
  return r;
};
// a foe that is brought back (by its own trait or a healer) stands on the field again
var _bdrawDie43 = bdraw;
bdraw = function () {
  _bdrawDie43.apply(this, arguments);
  if (!B) return;
  B.foes.forEach(function (f) {
    if (f.hp > 0 && f._diefx) { f._diefx = false; f._dying = false; var d = foeEl(f); if (d) { d.classList.remove("gone", "dying"); var c = d.querySelector(".em canvas"); if (c) c.style.visibility = ""; } }
    else if (f.hp <= 0 && f._diefx) { var d2 = foeEl(f); if (d2) d2.classList.add(f._dying ? "dying" : "gone"); }
  });
};

// ---------- status icons: no more stray warning signs ----------
// A status with no picture (Soaked, Exposed and others) used to fall back to a yellow warning sign. Now: its own icon
// if the 1-bit set has one, otherwise a small coloured tag with its first letters, and its name on a long press.
function stIcon(s, size) {
  var S = STATUS[s] || {name: s}, c = (S.icon && rico(S.icon, size)) || (S.icon && window.ICO && ICO[S.icon] ? ico(S.icon, size) : null);
  if (!c) { c = el("i", "stl", (S.name || s).slice(0, 3)); if (S.color) c.style.setProperty("--sc", S.color); }
  c.title = S.name || s; return c;
}
stChips = function (box, u) {
  box.replaceChildren();
  Object.keys(stOf(u)).forEach(function (s) { box.append(stIcon(s, 16)); });
  if (u.buff && u.buff.spd && u.buff.spd[1] > 0 && u.buff.spd[0] < 1) box.append(el("i", "slowtag", "Slow"));
  if (u.reflect) box.append(el("i", "slowtag", "Reflect"));
  if (u.provoke) box.append(el("i", "slowtag", "Provoke"));
};

// ---------- one foe left: Attack (or a single-target skill) hits it at once, no target list ----------
function loneFoe() { var a = B && bAlive(B.foes); return a && a.length === 1 ? a[0] : null; }
function autoTarget() {
  if (!B || B.over || B.menu !== "target" || !B.pick) return;
  var f = loneFoe(); if (!f) return;
  bAct(B.pick.to === "all" ? [f] : [f]);
}
var _heroCmd43 = heroCmd;
heroCmd = function () { var r = _heroCmd43.apply(this, arguments); autoTarget(); return r; };
var _bChoose43 = bChoose;
bChoose = function () { var r = _bChoose43.apply(this, arguments); autoTarget(); return r; };

// ---------- party cards: short names, so "Princess Aveline" reads "Aveline" instead of "Princess…" ----------
var TITLE_WORDS = /^(princess|prince|brother|sister|sir|lady|lord|dame|master|mistress|father|mother|old|captain|young|elder|saint|king|queen|elite|alpha|rare|ultra|shiny)\s+/i;
function shortHeroName(n) {
  n = String(n || "");
  var s = n.split(/\s+the\s+/i)[0];
  while (TITLE_WORDS.test(s) && s.split(/\s+/).length > 1) s = s.replace(TITLE_WORDS, "");
  return s.split(/\s+/)[0] || n;
}
var _bdrawName43 = bdraw;
bdraw = function () {
  _bdrawName43.apply(this, arguments);
  if (!B) return;
  var full = {};
  B.party.concat(B.bench || []).forEach(function (u) { if (u.name && !u.mon) full[u.name] = shortHeroName(u.name); }); // a summoned card keeps its whole name
  ["heroes", "party"].forEach(function (id) {
    var box = $(id); if (!box) return;
    var walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), n;
    while ((n = walk.nextNode())) { var t = n.nodeValue.trim(); if (full[t] && full[t] !== t) { if (n.parentNode) n.parentNode.title = t; n.nodeValue = n.nodeValue.replace(t, full[t]); } }
  });
};

// ---------- a larger field: bigger foes that use the empty space at the top, spread wider when there are few ----------
// v0.45: smaller foes again, standing in the inverse V (middle farther back and higher, sides closer and lower)
var FIELD_P = {
  1: {f: 1.45, s: [{x: 50, y: .29, s: 1}]},
  2: {f: 1.3, s: [{x: 29, y: .3, s: .95}, {x: 71, y: .3, s: .95}]},
  3: {f: 1.15, s: [{x: 17, y: .315, s: .95}, {x: 50, y: .265, s: .86}, {x: 83, y: .315, s: .95}]},
  4: {f: 1, s: [{x: 12, y: .33, s: .95}, {x: 36, y: .285, s: .86}, {x: 64, y: .285, s: .86}, {x: 88, y: .33, s: .95}]},
  5: {f: .92, s: [{x: 11, y: .355, s: .95}, {x: 30, y: .315, s: .86}, {x: 50, y: .28, s: .78}, {x: 70, y: .315, s: .86}, {x: 89, y: .355, s: .95}]}};
// a boss stands a bit larger than the others (about a third), however big its own art is
var BOSS_X = 1.35;
function foeZoom(fs, f) {
  var w = function (d) { var c = d.querySelector(".em canvas, .em img"); return c ? (c.offsetWidth || c.width || 0) : 0; };
  var norm = fs.filter(function (d) { return !d.classList.contains("boss"); }).map(w).filter(Boolean).sort(function (a, b) { return a - b; });
  var mid = norm.length ? norm[norm.length >> 1] : 72;
  fs.forEach(function (d) {
    var em = d.querySelector(".em"); if (!em) return;
    var k = 1;
    if (d.classList.contains("boss")) { var bw = w(d); if (bw) k = Math.min(BOSS_X, BOSS_X * mid / bw); }
    em.style.zoom = f * k;
  });
}
// landscape: the same V as before, a little higher, so the bigger foes keep clear of the party
var FIELD_L = function (n) {
  var base = DQ_PICK[n] ? DQ_PICK[n].map(function (k) { return DQ_SPOTS[k]; }) : null;
  return {f: n <= 3 ? 1.2 : 1.1, s: base && base.map(function (sp) { return {x: sp.x, y: sp.y - .04, s: sp.s}; })};
};
var _dqDepth43 = dqDepth;
dqDepth = function () {
  var fz = $("foes"); if (!fz || !B) return _dqDepth43.apply(this, arguments);
  var fs = [].slice.call(fz.children), n = fs.length, land = innerWidth > innerHeight;
  var conf = land ? FIELD_L(n) : (FIELD_P[n] || {f: 1, s: null});
  foeZoom(fs, conf.f);
  if (!conf.s) return _dqDepth43.apply(this, arguments);
  var spots = DQ_SPOTS, pick = DQ_PICK, order = conf.s.map(function (s, i) { return i; });
  // a boss takes the middle of the V, the back of the formation
  var bi = fs.findIndex(function (d) { return d.classList.contains("boss"); }), mid = n % 2 ? (n - 1) / 2 : n / 2 - 1;
  if (bi >= 0 && n > 2 && bi !== mid) { order[bi] = mid; order[mid] = bi; }
  DQ_SPOTS = conf.s; DQ_PICK = {}; DQ_PICK[n] = order;
  try { _dqDepth43.apply(this, arguments); } finally { DQ_SPOTS = spots; DQ_PICK = pick; }
  // feet on their spot, measured on screen (a zoomed sprite reports its size before the zoom)
  try {
    var bt = $("battle"), Hs = bt.clientHeight, fr = fz.getBoundingClientRect(), top = fr.top - bt.getBoundingClientRect().top;
    fs.forEach(function (d) { d.style.transition = "none"; });
    fs.forEach(function (d, i) {
      var em = d.querySelector(".em"), sp = conf.s[order[i]]; if (!em || !sp) return;
      var foot = Hs * sp.y - top, now = em.getBoundingClientRect().bottom - fr.top;
      d.style.top = Math.round((parseFloat(d.style.top) || 0) + foot - now) + "px";
    });
    void fz.offsetWidth; fs.forEach(function (d) { d.style.transition = ""; });
  } catch (e) {}
};

// ---------- weaknesses that do not crowd the field ----------
// Every foe shows a compact row: unknown weaknesses as small dots, found ones as small icons, at most 5 and then "+N".
// The foe in focus (the one you last aimed at, the one you hold, or the only one left) shows the full row.
var WK_MAX = 5;
function wkFocus() {
  if (!B) return null;
  var alive = bAlive(B.foes);
  if (alive.length === 1) return alive[0];
  return B.focusFoe && B.focusFoe.hp > 0 ? B.focusFoe : null;
}
var _bActWk43 = bAct;
bAct = function (targets) {
  if (B && targets && targets.length === 1 && targets[0] && targets[0].side === "foe") B.focusFoe = targets[0];
  return _bActWk43.apply(this, arguments);
};
var _dqFoeCardWk43 = typeof dqFoeCard === "function" ? dqFoeCard : null;
if (_dqFoeCardWk43) dqFoeCard = function (f) { if (B) { B.focusFoe = f; bdraw(); } return _dqFoeCardWk43.apply(this, arguments); };
var _bdrawWk43 = bdraw;
bdraw = function () {
  _bdrawWk43.apply(this, arguments);
  if (!B) return;
  var box = $("foes"); if (!box) return;
  var foc = wkFocus(), many = bAlive(B.foes).length > 1;
  B.foes.forEach(function (f, i) {
    var d = box.children[i], wk = d && d.querySelector(".wk"); if (!wk) return;
    var full = !many || f === foc;
    wk.classList.toggle("wkc", !full);
    var kids = [].slice.call(wk.children).filter(function (c) { return !c.classList.contains("wkmore"); });
    var old = wk.querySelector(".wkmore"); if (old) old.remove();
    // found weaknesses first, so the ones you know are never hidden behind "+N"
    kids.sort(function (a, b) { return (b.classList.contains("known") ? 1 : 0) - (a.classList.contains("known") ? 1 : 0); }).forEach(function (c) { wk.append(c); });
    kids.forEach(function (c, k) { c.classList.toggle("wkhide", k >= WK_MAX); });
    if (kids.length > WK_MAX) wk.append(el("b", "wkmore", "+" + (kids.length - WK_MAX)));
  });
};
