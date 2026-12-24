"use strict";
/* v0.60 (Chat B): dungeon battle poses (owner, 24 Dec 2026). Every top-down character (all 104 of chars.js) gets action frames
   built in code from its own walking frames: the sprite is cut into head (rows 0-10), body (11-15) and legs (16-19), and the parts
   lean, crouch and step for each move. So nothing new is drawn and every character keeps its own face and clothes.
   - Basic attacks by weapon: slash (sword, whip, katana, scythe), stab (dagger, claw), thrust (spear), smash (axe, hammer),
     punch (fist), shoot (bow, gun), cast (staff and spells).
   - A skill crouches and charges first; an ultimate crouches, leaps, strikes and lands.
   - Hurt (knocked back), dodge (a low sidestep, also when a blow is Evaded), knocked out (lying down), victory (a hop).
   Only a fallback: where act.js has drawn frames (the private pack, and chars.js recolours them for 33-104), act.js plays those and
   these code-built poses stay off. Wraps srwDraw, rtAnim, rtHit, rtFloat, rtKo, rtFinish and rtxUnleash; motion.js effects play on top. */

// a step: h, b, l = [dx, dy] for head, body and legs (dx is forward, toward where they face); f = walking frame 0-2; ms = how long
var POSE_SEQ = {
  slash: [{h: [-2, 0], b: [-1, 0], f: 1, ms: 110}, {h: [2, 1], b: [1, 0], f: 0, ms: 90}, {h: [1, 1], b: [1, 0], f: 2, ms: 110}],
  stab: [{h: [-1, 0], b: [-1, 0], f: 1, ms: 70}, {h: [2, 0], b: [2, 0], l: [1, 0], f: 0, ms: 80}, {h: [0, 0], f: 1, ms: 60}, {h: [2, 0], b: [2, 0], l: [1, 0], f: 2, ms: 80}],
  thrust: [{h: [-1, 0], b: [-2, 0], f: 1, ms: 120}, {h: [1, 0], b: [3, 0], l: [1, 0], f: 0, ms: 120}, {h: [1, 0], b: [2, 0], f: 0, ms: 80}],
  smash: [{h: [-1, -1], b: [0, -1], f: 1, ms: 140}, {h: [2, 2], b: [1, 1], f: 0, ms: 120}, {h: [1, 1], b: [0, 0], f: 1, ms: 100}],
  punch: [{b: [-1, 0], f: 1, ms: 70}, {h: [1, 0], b: [2, 0], f: 0, ms: 80}, {b: [-1, 0], f: 1, ms: 60}, {h: [1, 0], b: [2, 0], f: 2, ms: 80}],
  shoot: [{h: [0, 0], f: 1, ms: 120}, {h: [-1, 0], b: [-1, 0], f: 1, ms: 90}, {f: 1, ms: 90}],
  cast: [{h: [0, 1], f: 1, ms: 120}, {h: [0, -1], b: [0, -1], f: 1, ms: 140}, {h: [1, 0], b: [1, 0], f: 0, ms: 120}],
  charge: [{h: [0, 2], b: [0, 1], f: 1, ms: 110}, {h: [0, -1], b: [0, 0], f: 1, ms: 90}],
  ult: [{h: [0, 2], b: [0, 1], f: 1, ms: 150}, {h: [0, -3], b: [0, -3], l: [0, -3], f: 1, ms: 140}, {h: [2, -2], b: [1, -2], l: [0, -2], f: 0, ms: 120}, {h: [2, 2], b: [1, 1], f: 0, ms: 140}, {h: [0, 0], f: 1, ms: 100}],
  hurt: [{h: [-2, 0], b: [-1, 0], f: 1, ms: 120, hurt: 1}, {h: [-1, 0], f: 1, ms: 120}],
  dodge: [{h: [-2, 2], b: [-1, 1], f: 1, ms: 200}, {h: [-1, 1], f: 2, ms: 120}],
  win: [{h: [0, -2], b: [0, -2], l: [0, -2], f: 1, ms: 160}, {f: 1, ms: 140}, {h: [0, -2], b: [0, -2], l: [0, -2], f: 1, ms: 160}, {h: [0, -1], f: 1, ms: 300}]
};
var POSE_W = {sword: "slash", whip: "slash", katana: "slash", scythe: "slash", dagger: "stab", claw: "stab", spear: "thrust", lance: "thrust",
  axe: "smash", hammer: "smash", fist: "punch", bow: "shoot", gun: "shoot", staff: "cast"};
function poseKind(u, k) { var w = String((u && u.wtype) || "").split(",")[0]; return k === "cast" && POSE_W[w] !== "shoot" ? "cast" : POSE_W[w] || "slash"; }

/** Draws one step of a pose on a top-down character canvas (16 x 20). */
function poseDraw(cv, st) {
  var g = ART.sheets[cv._sheet || "srw"]; if (!g) return;
  var k = cv._n - 1, x = cv.getContext("2d"), sx = (k % 8) * 48 + (st.f != null ? st.f : 1) * 16, sy = Math.floor(k / 8) * 80 + cv._d * 20;
  var fw = cv._d === 1 ? -1 : 1; // facing left: forward is to the left
  x.clearRect(0, 0, 16, 20); x.imageSmoothingEnabled = false;
  [[16, 4, st.l], [11, 5, st.b], [0, 11, st.h]].forEach(function (p) { // legs, then body, then head on top
    var o = p[2] || [0, 0]; x.drawImage(g.canvas, sx, sy + p[0], 16, p[1], o[0] * fw, p[0] + o[1], 16, p[1]);
  });
  if (st.hurt) { x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(255,70,70,.45)"; x.fillRect(0, 0, 16, 20); x.globalCompositeOperation = "source-over"; }
}
/** Starts a pose on a unit's character (dungeon battles). */
function poseDrawn(cv) { try { return typeof actImg === "function" && !!actImg(cv._n); } catch (e) { return false; } } // act.js has drawn frames: it plays them
function posePlay(m, kind) {
  var cv = m && m.cv; if (!cv || !cv.classList || !cv.classList.contains("srw") || !POSE_SEQ[kind] || poseDrawn(cv)) return;
  var seq = POSE_SEQ[kind], total = seq.reduce(function (a, s) { return a + s.ms; }, 0);
  var id = (cv._poseId || 0) + 1; cv._poseId = id;
  cv._pose = {seq: seq, t0: performance.now(), until: performance.now() + total, last: -1, kind: kind};
  var loop = function () { if (cv._poseId === id && poseTick(cv)) setTimeout(loop, 30); }; loop(); // each pose runs to its end and back to standing
}
function poseTick(cv) {
  var p = cv._pose; if (!p) return false;
  var t = performance.now() - p.t0, i = 0, acc = 0;
  while (i < p.seq.length && acc + p.seq[i].ms <= t) { acc += p.seq[i].ms; i++; }
  if (i >= p.seq.length) { cv._pose = null; srwDraw(cv); return false; }
  if (i !== p.last) { p.last = i; poseDraw(cv, p.seq[i]); }
  return true;
}
// while a pose plays, the walk cycle does not draw over it
(function () {
  var _d = srwDraw;
  srwDraw = function (cv) { if (cv && cv._pose && performance.now() < cv._pose.until) { cv._pose.last = -1; return poseTick(cv); } return _d.apply(this, arguments); };
})();
setInterval(function () {
  if (!window.RT || !RT.on || !RT.units) return;
  RT.units.forEach(function (m) {
    var cv = m.cv; if (!cv || !cv.classList || !cv.classList.contains("srw")) return;
    if (cv._pose) poseTick(cv);
    if (m.dash && m.dash.until !== m._dashSeen && m.u.hp > 0) { m._dashSeen = m.dash.until; posePlay(m, "dodge"); } // the dodge button: a low sidestep
    if (cv.classList.contains("poseko") && m.u.hp > 0) cv.classList.remove("poseko", "left"); // revived
  });
}, 30);

// ---------- the moments ----------
(function () {
  if (typeof rtAnim === "function") {
    var _an = rtAnim;
    rtAnim = function (m, k) {
      var r = _an.apply(this, arguments);
      try {
        if (m && m.side === "hero" && !m.u.mon) {
          var now = performance.now();
          if (m._ultAt && now - m._ultAt < 80) posePlay(m, "ult");
          else if (m._skillAt && now - m._skillAt < 80) { var kind = k === "cast" ? "cast" : poseKind(m.u, "lunge"); posePlay(m, "charge"); setTimeout(function () { posePlay(m, kind); }, 200); }
          else posePlay(m, poseKind(m.u, k));
        }
      } catch (e) {}
      return r;
    };
  }
  if (typeof rtFloat === "function") {
    var _fl = rtFloat;
    rtFloat = function (m, txt, cls) {
      try {
        if (m && cls === "skill") m._skillAt = performance.now();
        if (m && m.side === "hero" && txt === "Evaded") posePlay(m, "dodge");
      } catch (e) {}
      return _fl.apply(this, arguments);
    };
  }
  if (typeof rtHit === "function") {
    var _hit = rtHit;
    rtHit = function (m, t, x, type) {
      var hp0 = t && t.u ? t.u.hp : 0, r = _hit.apply(this, arguments);
      try { if (t && t.side === "hero" && t.u.hp > 0 && t.u.hp < hp0 && !(t.cv && t.cv._pose && /ult|charge/.test(t.cv._pose.kind))) posePlay(t, "hurt"); } catch (e) {}
      return r;
    };
  }
  if (typeof rtKo === "function") {
    var _ko = rtKo;
    rtKo = function (t) {
      var r = _ko.apply(this, arguments);
      try { if (t && t.cv && t.cv.classList.contains("srw") && t.side === "hero" && !poseDrawn(t.cv)) { t.cv._pose = null; t.cv.classList.add("poseko"); t.cv.classList.toggle("left", t.face < 0); } } catch (e) {}
      return r;
    };
  }
  if (typeof rtxUnleash === "function") {
    var _ul = rtxUnleash;
    rtxUnleash = function (m, x, partner) {
      try { var now = performance.now(); if (m) m._ultAt = now; if (partner) partner._ultAt = now; } catch (e) {}
      return _ul.apply(this, arguments);
    };
  }
  if (typeof rtFinish === "function") {
    var _fin = rtFinish;
    rtFinish = function (won, ran) {
      var heroes = won && window.RT && RT.units ? RT.units.filter(function (m) { return m.side === "hero" && m.u.hp > 0 && !m.u.mon; }) : [];
      var r = _fin.apply(this, arguments);
      try { heroes.forEach(function (m, i) { setTimeout(function () { posePlay(m, "win"); }, 120 * i); }); } catch (e) {}
      return r;
    };
  }
})();
