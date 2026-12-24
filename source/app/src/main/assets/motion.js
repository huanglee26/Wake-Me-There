"use strict";
/* v0.59: fluid battle motion (turn battles and dungeon battles).
   1. One smooth effects layer: trails, rings and sparks are drawn on a canvas by a single 60 fps loop; the old sprite
      effects step with the display (Web Animations) instead of a timer.
   2. Attacks wind up, strike and settle (anticipation, squash and stretch, overshoot). Monsters breathe while idle.
   3. Swoosh trails drawn in code: crescents for blades, streaks for thrusts and shots, impact rings for heavy blows.
   4. Impact: sparks, a white flash, the target flinches back, and strong blows freeze time for a moment (dungeon battles).
   Options > Display > Battle effects: Full or Light (Light also follows the phone's reduce-motion setting). */
var MOT = {on: true, items: [], layers: {}, raf: 0, pauseUntil: 0};
try { var _mo = localStorage.getItem("wmt.motion"); if (_mo === "light") MOT.on = false; else if (_mo == null && window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) MOT.on = false; } catch (e) {}
var MOT_COL = {fire: "#ff8a3a", ice: "#9fe8ff", thunder: "#fff36b", wind: "#9dffb0", light: "#fff3b0", holy: "#fff3b0", dark: "#b07aff", earth: "#d9a35a", water: "#6ac8ff", poison: "#a5e05a", bonk: "#ffffff"};
var MOT_WCOL = {sword: "#7cc8ff", katana: "#ff8cc0", dagger: "#c98cff", claw: "#ff7a6a", whip: "#ffc85a", scythe: "#a070ff", axe: "#ffab4a", hammer: "#ffd36a", spear: "#9fe0ff", fist: "#ffcf7a", bow: "#d8f0ff", gun: "#fff0a0", staff: "#c8a8ff"};
var MOT_BLADE = /sword|katana|dagger|scythe|claw|blade|knife|whip/, MOT_THRUST = /spear|lance|rapier/, MOT_SHOT = /bow|gun/, MOT_HEAVY = /axe|hammer|fist|club|mace|bonk|staff/;

// ---------- the layer ----------
function motLayer(host, key) {
  var L = MOT.layers[key];
  if (L && L.cv.isConnected && L.cv.parentNode === host) return L;
  var cv = document.createElement("canvas"); cv.className = "motcv"; host.append(cv);
  L = MOT.layers[key] = {cv: cv, g: cv.getContext("2d"), host: host, w: 0, h: 0, dpr: 1};
  return L;
}
function motSize(L) {
  var r = L.host.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  if (Math.abs(r.width - L.w) > 1 || Math.abs(r.height - L.h) > 1 || dpr !== L.dpr) { L.w = r.width; L.h = r.height; L.dpr = dpr; L.cv.width = Math.round(r.width * dpr); L.cv.height = Math.round(r.height * dpr); }
  return r;
}
function motAdd(L, it) {
  if (!MOT.on || !L) return; it.L = L; it.t0 = performance.now();
  if (MOT.items.length > 140) MOT.items.shift(); // a cap, so phones stay smooth
  MOT.items.push(it); if (!MOT.raf) MOT.raf = requestAnimationFrame(motLoop);
}
function motLoop(now) {
  MOT.raf = 0;
  var used = {};
  MOT.items = MOT.items.filter(function (it) { return it.L.cv.isConnected && now - it.t0 < it.life; });
  Object.keys(MOT.layers).forEach(function (k) { var L = MOT.layers[k]; if (!L.cv.isConnected) return; motSize(L); L.g.setTransform(1, 0, 0, 1, 0, 0); L.g.clearRect(0, 0, L.cv.width, L.cv.height); used[k] = L; });
  MOT.items.forEach(function (it) {
    var L = it.L, g = L.g, ms = Math.max(0, now - it.t0), p = Math.min(1, ms / it.life); g.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
    var cm = it.cam ? it.cam() : null, ox = cm ? -cm[0] : 0, oy = cm ? -cm[1] : 0;
    g.save(); try { g.translate(it.x + ox, it.y + oy); it.draw(g, p, ms); } catch (e) {} g.restore(); // a frame drawn early (rAF time before the item) starts at 0
  });
  if (MOT.items.length) MOT.raf = requestAnimationFrame(motLoop);
}
var ease = {out: function (t) { return 1 - Math.pow(1 - t, 3); }, inout: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }};

// ---------- the shapes ----------
/** A crescent swoosh: sweeps in fast, then fades and widens a little. */
function motCrescent(L, x, y, ang, r, col, opt) {
  opt = opt || {}; var sweep = (opt.sweep || 150) * Math.PI / 180, wid = opt.w || r * .34, flip = opt.flip ? -1 : 1, cam = opt.cam;
  motAdd(L, {x: x, y: y, cam: cam, life: opt.life || 300, draw: function (g, p) {
    var grow = Math.min(1, p / .28), a = p < .28 ? 1 : 1 - ease.out((p - .28) / .72), rr = r * (1 + .12 * ease.out(p));
    var a0 = ang - flip * sweep / 2, a1 = a0 + flip * sweep * ease.out(grow), n = 22;
    var band = function (w, c, al) {
      g.beginPath();
      for (var i = 0; i <= n; i++) { var t = i / n, aa = a0 + (a1 - a0) * t; g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
      for (var j = n; j >= 0; j--) { var t2 = j / n, aa2 = a0 + (a1 - a0) * t2, th = w * Math.sin(Math.PI * Math.min(1, t2 * 1.08)) * (.35 + .65 * t2); g.lineTo(Math.cos(aa2) * (rr - th), Math.sin(aa2) * (rr - th)); }
      g.closePath(); g.globalAlpha = al * a; g.fillStyle = c; g.fill();
    };
    band(wid * 1.5, col, .55); band(wid, col, .95); band(wid * .4, "#ffffff", .95);
  }});
}
/** A straight streak (thrusts and shots), tapering at the tail. */
function motStreak(L, x, y, ang, len, col, opt) {
  opt = opt || {}; var w = opt.w || 7, cam = opt.cam;
  motAdd(L, {x: x, y: y, cam: cam, life: opt.life || 240, draw: function (g, p) {
    var head = ease.out(Math.min(1, p / .35)), a = p < .35 ? 1 : 1 - (p - .35) / .65;
    g.rotate(ang); var hx = len * (head - .5), tx = hx - len * .9 * Math.min(1, head + .2);
    var bar = function (ww, c, al) { g.beginPath(); g.moveTo(tx, 0); g.lineTo(hx - ww, -ww / 2); g.lineTo(hx, 0); g.lineTo(hx - ww, ww / 2); g.closePath(); g.globalAlpha = al * a; g.fillStyle = c; g.fill(); };
    bar(w * 2.2, col, .4); bar(w, col, .9); bar(w * .4, "#fff", 1);
  }});
}
/** An impact: an expanding ring with short radial lines. */
function motImpact(L, x, y, r, col, opt) {
  opt = opt || {}; var cam = opt.cam, rays = opt.rays == null ? 8 : opt.rays, rot = Math.random() * Math.PI;
  motAdd(L, {x: x, y: y, cam: cam, life: opt.life || 320, draw: function (g, p) {
    var e = ease.out(p), a = 1 - p;
    g.globalAlpha = a * .9; g.strokeStyle = col; g.lineWidth = Math.max(1, (1 - p) * r * .18); g.beginPath(); g.arc(0, 0, r * (.3 + .9 * e), 0, 7); g.stroke();
    g.globalAlpha = a; g.strokeStyle = "#fff"; g.lineWidth = Math.max(1, (1 - p) * 3);
    for (var i = 0; i < rays; i++) { var aa = rot + i * Math.PI * 2 / rays, r0 = r * (.35 + .7 * e), r1 = r0 + r * .35 * (1 - p); g.beginPath(); g.moveTo(Math.cos(aa) * r0, Math.sin(aa) * r0); g.lineTo(Math.cos(aa) * r1, Math.sin(aa) * r1); g.stroke(); }
  }});
}
/** Sparks: small square bits that fly out, fall a little and fade. */
function motSparks(L, x, y, col, n, opt) {
  opt = opt || {}; var cam = opt.cam, dir = opt.dir, spread = opt.spread || Math.PI * 2, sp = opt.speed || 160;
  var ps = []; for (var i = 0; i < n; i++) { var a = dir == null ? Math.random() * Math.PI * 2 : dir + (Math.random() - .5) * spread, v = sp * (.4 + Math.random() * .8); ps.push({vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, s: 2 + Math.random() * 2.5, c: Math.random() < .35 ? "#fff" : col}); }
  motAdd(L, {x: x, y: y, cam: cam, life: opt.life || 420, draw: function (g, p, ms) {
    var t = ms / 1000; g.globalAlpha = 1 - p * p;
    ps.forEach(function (q) { var px = q.vx * t, py = q.vy * t + 260 * t * t, s = q.s * (1 - p * .5); g.fillStyle = q.c; g.fillRect(Math.round(px - s / 2), Math.round(py - s / 2), s, s); });
  }});
}
/** A soft dust puff on the ground. */
function motDust(L, x, y, opt) {
  opt = opt || {}; var cam = opt.cam, puffs = []; for (var i = 0; i < 5; i++) puffs.push({a: Math.PI + (Math.random() - .5) * 2.4, r: 4 + Math.random() * 5});
  motAdd(L, {x: x, y: y, cam: cam, life: 420, draw: function (g, p) {
    var e = ease.out(p); g.globalAlpha = .45 * (1 - p); g.fillStyle = "#e8dcc0";
    puffs.forEach(function (q) { g.beginPath(); g.arc(Math.cos(q.a) * 18 * e * (q.a > Math.PI ? 1 : -1), -4 - 6 * e, q.r * (1 + e), 0, 7); g.fill(); });
  }});
}
/** The whole effect for one blow: picks the shape from the weapon or element. */
function motBlow(L, x, y, ang, size, kind, opt) {
  opt = opt || {}; var k = String(kind || "bonk").toLowerCase(), col = MOT_COL[k] || opt.col || "#ffffff", cam = opt.cam, strong = !!opt.strong;
  if (!opt.col) { var wk = Object.keys(MOT_WCOL).filter(function (w) { return k.indexOf(w) >= 0; })[0]; if (wk) opt.col = MOT_WCOL[wk]; }
  var r = Math.max(26, size * .55);
  if (MOT_BLADE.test(k)) {
    var flip = Math.random() < .5;
    motCrescent(L, x, y, ang + Math.PI / 2 * (flip ? -1 : 1) * .15, r, opt.col || "#ffd9e6", {flip: flip, cam: cam});
    if (/dagger|claw/.test(k)) setTimeout(function () { motCrescent(L, x, y, ang + .6, r * .8, opt.col || "#ffd9e6", {flip: !flip, cam: cam, life: 240}); }, 90);
    motSparks(L, x, y, "#ffe9a8", strong ? 12 : 7, {cam: cam, dir: ang, spread: 1.6});
  } else if (MOT_THRUST.test(k)) {
    motStreak(L, x - Math.cos(ang) * r * .4, y - Math.sin(ang) * r * .4, ang, r * 2.6, opt.col || "#e8f4ff", {cam: cam});
    motImpact(L, x, y, r * .7, "#ffffff", {cam: cam, rays: 6, life: 260});
    motSparks(L, x, y, "#ffe9a8", 8, {cam: cam, dir: ang, spread: 1});
  } else if (MOT_SHOT.test(k)) {
    if (opt.from) motStreak(L, (opt.from[0] + x) / 2, (opt.from[1] + y) / 2, ang, Math.hypot(x - opt.from[0], y - opt.from[1]), /gun/.test(k) ? "#fff1b0" : "#e8f4ff", {cam: cam, w: 4, life: 200});
    motImpact(L, x, y, r * .6, "#ffffff", {cam: cam, rays: 6, life: 240}); motSparks(L, x, y, "#ffe9a8", 6, {cam: cam, dir: ang, spread: 1.2});
  } else if (MOT_HEAVY.test(k)) {
    motImpact(L, x, y, r * (strong ? 1.2 : 1), "#ffffff", {cam: cam, rays: 10}); motSparks(L, x, y, "#ffe9a8", strong ? 14 : 9, {cam: cam, speed: 200});
    motDust(L, x, y + size * .35, {cam: cam});
  } else { // spells and elements
    motImpact(L, x, y, r * 1.1, col, {cam: cam, rays: 0, life: 380}); motImpact(L, x, y, r * .7, "#ffffff", {cam: cam, rays: 8, life: 260});
    motSparks(L, x, y, col, strong ? 16 : 10, {cam: cam, speed: 150, life: 520});
  }
}
/** Flinch: the struck figure is knocked back a few pixels and springs back. */
function motFlinch(e, ang, px) {
  if (!MOT.on || !e || !e.animate) return;
  var dx = Math.round(Math.cos(ang) * (px || 7)), dy = Math.round(Math.sin(ang) * (px || 7) * .5);
  try { e.animate([{translate: "0 0"}, {translate: dx + "px " + dy + "px", offset: .25}, {translate: Math.round(-dx * .2) + "px 0", offset: .7}, {translate: "0 0"}], {duration: 260, easing: "ease-out", composite: "add"}); } catch (er) {}
}

// ---------- 1. the old sprite effects step with the display ----------
(function () {
  if (typeof fxPlay !== "function") return;
  var _fx = fxPlay;
  fxPlay = function (host, name, o) {
    o = o || {}; var d = window.FX && FX[name]; if (!host || !d) return;
    if (!document.body.animate) return _fx.apply(this, arguments);
    setTimeout(function () {
      var s = o.size || Math.min(160, Math.max(90, d.w * 1.3)), f = document.createElement("div");
      f.className = "fxs"; f.style.width = f.style.height = s + "px";
      f.style.backgroundImage = "url(art/fx/" + name + ".png)"; f.style.backgroundSize = d.n * s + "px " + s + "px";
      f.style.left = "calc(50% - " + s / 2 + "px + " + (o.dx || 0) + "px)"; f.style.top = "calc(45% - " + s / 2 + "px + " + (o.dy || 0) + "px)";
      var tf = (o.flip ? "scaleX(-1) " : "") + (o.rot ? "rotate(" + o.rot + "deg)" : ""); if (tf) f.style.transform = tf.trim();
      if (o.blend) f.style.mixBlendMode = o.blend;
      host.append(f);
      var ms = (o.ms || 55) * d.n;
      try { var an = f.animate([{backgroundPosition: "0 0"}, {backgroundPosition: -s * d.n + "px 0"}], {duration: ms, easing: "steps(" + d.n + ")"}); an.onfinish = function () { f.remove(); }; }
      catch (e) { f.remove(); }
      setTimeout(function () { if (f.isConnected) f.remove(); }, ms + 80);
    }, o.delay || 0);
  };
})();

// ---------- turn battles ----------
function motTurnPos(t) {
  var e = typeof spriteOf === "function" ? spriteOf(t) : null, host = $("battle"); if (!e || !host) return null;
  var tgt = e.querySelector(".em canvas, canvas, .em") || e, r = tgt.getBoundingClientRect(), h = host.getBoundingClientRect();
  return {x: r.left - h.left + r.width / 2, y: r.top - h.top + r.height * .5, size: Math.max(r.width, r.height), el: tgt};
}
(function () {
  if (typeof hitFx !== "function") return;
  var _hf = hitFx;
  hitFx = function (t, kind, delay, u) {
    var r = _hf.apply(this, arguments);
    if (!MOT.on) return r;
    setTimeout(function () {
      var P = motTurnPos(t); if (!P) return; var L = motLayer($("battle"), "turn"), S = u ? motTurnPos(u) : null;
      var ang = S ? Math.atan2(P.y - S.y, P.x - S.x) : (t.side === "foe" ? -Math.PI / 4 : Math.PI * .75);
      var k = MOT_SHOT.test(kind || "") || MOT_BLADE.test(kind || "") || MOT_THRUST.test(kind || "") || MOT_HEAVY.test(kind || "") || MOT_COL[kind] ? kind : (u && u.wtype ? String(u.wtype).split(",")[0] : kind);
      motBlow(L, P.x, P.y, ang, P.size, k, {from: S ? [S.x, S.y] : null, strong: t.broken > 0, col: u && u.welem && MOT_COL[u.welem] ? MOT_COL[u.welem] : null});
      motFlinch(P.el, ang, t.boss ? 4 : 8);
    }, (delay || 0) + (MOT_SHOT.test(kind || "") ? 230 : 40));
    return r;
  };
})();

// ---------- dungeon (real-time) battles ----------
function motRtCam() { return [(window.RT && RT.camX) || 0, (window.RT && RT.camY) || 0]; }
(function () {
  if (typeof rtHit !== "function") return;
  var _hit = rtHit;
  rtHit = function (m, t, x, type) {
    var hp0 = t && t.u ? t.u.hp : 0, br0 = t && t.u ? t.u.broken : 0;
    var r = _hit.apply(this, arguments);
    try {
      if (!MOT.on || !m || !t || !t.u || !$("rtfield")) return r;
      var dealt = hp0 - t.u.hp; if (dealt <= 0) return r;
      var L = motLayer($("rtfield"), "rt"), ang = Math.atan2(t.y - m.y, t.x - m.x), size = t.size || 48, ty = t.y - size * .5;
      var k = x && x.kind === "magic" ? (type || x.type || "magic") : (x && x.name && type && MOT_COL[type] ? type : String(m.u.wtype || type || "bonk").split(",")[0]);
      var strong = (t.u.broken > 0 && !br0) || (x && x.ult) || dealt >= t.u.mhp * .18;
      motBlow(L, t.x, ty, ang, size, k, {cam: motRtCam, from: [m.x, m.y - (m.size || 40) * .5], strong: strong, col: m.u.welem && MOT_COL[m.u.welem] ? MOT_COL[m.u.welem] : null});
      motFlinch(t.cv || t.el, ang, t.u.boss ? 3 : 7);
      if (!t.u.boss && t.side !== m.side && t.u.hp > 0) { t.x += Math.cos(ang) * 5; t.y += Math.sin(ang) * 3; } // a small knockback
      if (strong) { MOT.pauseUntil = performance.now() + (x && x.ult ? 110 : 70); if (typeof rtShake === "function" && (x && x.ult || t.u.broken > 0)) rtShake(); }
    } catch (e) {}
    return r;
  };
  // hit pause: time crawls for a moment after a strong blow
  if (typeof rtTick === "function") { var _tick = rtTick; rtTick = function (dt) { return _tick.call(this, performance.now() < MOT.pauseUntil ? dt * .06 : dt); }; }
  // attacks wind up, strike and settle; monsters breathe
  if (typeof rtAnim === "function") {
    var _an = rtAnim;
    rtAnim = function (m, k) { var r = _an.apply(this, arguments); if (m && k === "lunge") m.sqT = performance.now(); if (m && k === "lunge" && MOT.on && $("rtfield")) motDust(motLayer($("rtfield"), "rt"), m.x, m.y - 2, {cam: motRtCam}); return r; };
  }
  setInterval(function () { // breathing and squash: one small scale per unit (keeps the facing flip)
    if (!window.RT || !RT.on || !RT.units) return;
    var now = performance.now();
    RT.units.forEach(function (m, i) {
      var cv = m.cv || (m.el && m.el.querySelector(".rtspr")); if (!cv || m.u.hp <= 0) return;
      var flip = m.el && m.el.classList.contains("flip") ? -1 : 1, sx = 1, sy = 1;
      if (MOT.on) {
        if (m.side === "foe") { var b = Math.sin(now / 420 + i * 1.7); sx = 1 + .025 * b; sy = 1 - .025 * b; }
        var q = m.sqT ? (now - m.sqT) / 300 : 9;
        if (q < 1) { if (q < .25) { sx *= 1.1; sy *= .9; } else if (q < .5) { sx *= .9; sy *= 1.1; } else { var s2 = (1 - q) * .08; sx *= 1 + s2; sy *= 1 - s2; } }
      }
      var v = (flip * sx).toFixed(3) + " " + sy.toFixed(3); if (cv._sc !== v) { cv._sc = v; cv.style.scale = v; cv.style.transformOrigin = "50% 100%"; }
    });
  }, 33);
})();

// ---------- Options > Display ----------
(function () {
  if (typeof m3Groups !== "function") return;
  var _g = m3Groups;
  m3Groups = function () {
    var g = _g.apply(this, arguments);
    if (g.display) g.display.rows.push({id: "motion", label: "Battle effects", help: "Full: swoosh trails, sparks, impact pauses and breathing monsters. Light: calmer, for slower phones or less motion.", kind: "pick", vals: ["Light", "Full"],
      get: function () { return MOT.on ? 1 : 0; }, set: function (v) { MOT.on = !!v; try { localStorage.setItem("wmt.motion", MOT.on ? "full" : "light"); } catch (e) {} if (!MOT.on) MOT.items = []; }});
    return g;
  };
})();
