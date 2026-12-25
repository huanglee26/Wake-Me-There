/**
 * v0.67 (Chat B): livelier dungeon characters (owner, 25 Dec).
 *  - Idle: a hero standing still breathes; in dungeon battles they play their drawn idle frames (act.js row 0) when the
 *    private art is there, and breathe otherwise. Walking or acting stops it at once.
 *  - Roll: Dodge is a forward roll: tuck, four quarter turns that follow the dash, unroll, with dust where it starts
 *    and lands (replaces the side-step frames). Built from the character's own sprite, so every hero and recruit has it.
 *  - Spellcasters: staff and magic attacks gather light first (a turning magic circle under the caster, motes drawn
 *    into the hand), release with a flare and a small recoil, fly as a glowing bolt with a sparkling trail, and burst
 *    on the foe. Magic skills drop a sigil and a column of light on each target. Colours follow the element.
 * Names start with dgm / DGANIM: dgart.js owns the global DGA (its dungeon themes) and dga* painters.
 * Wraps rtDodge, rtBasic, rtShot and rtUse (rtbattle.js, after act.js and motion.js have wrapped them) and reads dgTick's
 * DG._vel (fluid.js). Changes no numbers: damage, timing and who is hit stay as they were.
 */
var DGANIM = {roll: 340, arcane: "#c9a2ff"};
function dgmCol(m, x) {
  var C = window.MOT_COL || {}, t = (x && (x.type || x.elem)) || (m && m.u && m.u.welem) || "";
  return C[t] || DGANIM.arcane;
}
function dgmFx(cls, x, y, ms, col, size) {
  var fx = $("rtfx"); if (!fx) return null;
  var d = el("div", "dga " + cls); d.style.left = x + "px"; d.style.top = y + "px";
  if (col) d.style.setProperty("--c", col);
  if (size) d.style.setProperty("--s", size + "px");
  fx.append(d); setTimeout(function () { d.remove(); }, ms); return d;
}
function dgmFace(m, tg) {
  if (typeof actFace === "function") try { return actFace(m); } catch (e) {}
  return tg && tg.x < m.x ? -1 : 1;
}
function dgmCaster(m) {
  if (!m || m.side !== "hero" || m.u.mon || !(m.range > 100)) return false;
  return !/bow|gun/.test(String(m.u.wtype || ""));
}
/** light gathers: a turning circle under the feet and motes drawn into the hand */
function dgmGather(m, col, big) {
  var size = (m.size || 48) * (big ? 1.9 : 1.35), face = dgmFace(m, m._atkTg || m.focus);
  dgmFx("circle" + (big ? " big" : ""), m.x, m.y - 2, big ? 720 : 480, col, size);
  var hx = m.x + face * (m.size || 48) * .32, hy = m.y - (m.size || 48) * .62;
  for (var i = 0; i < (big ? 9 : 6); i++) {
    var a = Math.random() * Math.PI * 2, r = (m.size || 48) * (.55 + Math.random() * .45);
    var d = dgmFx("mote", hx + Math.cos(a) * r, hy + Math.sin(a) * r * .7, 420, col);
    if (d) try { d.animate([{transform: "translate(-50%,-50%) scale(1)", opacity: 0}, {opacity: 1, offset: .3}, {transform: "translate(" + (-Math.cos(a) * r - 2) + "px," + (-Math.sin(a) * r * .7 - 2) + "px) scale(.4)", opacity: .2}], {duration: 260 + i * 18, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards"}); } catch (e) {}
  }
  return {x: hx, y: hy};
}
function dgmRecoil(m, face) {
  var t = m._acv && m._acv.style.display === "block" ? m._acv : m.cv;
  try { t.animate([{translate: "0 0"}, {translate: (-face * 3) + "px 0"}, {translate: "0 0"}], {duration: 170, easing: "ease-out"}); } catch (e) {}
}

// ---------- spell casters ----------
if (typeof rtBasic === "function") {
  var _rtBasicDGA = rtBasic;
  rtBasic = function (m, tg) {
    var cast = dgmCaster(m), col = cast ? dgmCol(m) : null;
    if (cast) m._dgaCol = col;
    var r = _rtBasicDGA.apply(this, arguments);
    try { if (r && cast) { var h = dgmGather(m, col, false); dgmFx("flare", h.x, h.y, 260, col); dgmRecoil(m, dgmFace(m, tg)); } } catch (e) {}
    return r;
  };
}
if (typeof rtShot === "function") {
  var _rtShotDGA = rtShot;
  rtShot = function (m, tg, kind, land) {
    var r = _rtShotDGA.apply(this, arguments);
    try {
      if (kind === "bow" || kind === "gun" || !m || !tg || !$("rtfx")) return r;
      var shot = $("rtfx").lastElementChild, col = (m.side === "hero" && m._dgaCol) || dgmCol(m);
      if (shot && shot.classList.contains("rtshot")) { shot.classList.add("dgabolt"); shot.style.setProperty("--c", col); }
      // the same path rtShot flies, so the trail follows the bolt
      var y0 = m.y - (m.size || 50) * .5, y1 = tg.y - (tg.size || 50) * .5, dist = Math.hypot(tg.x - m.x, y1 - y0);
      var ms = Math.max(90, dist / .6), x0 = m.x, x1 = tg.x, t0 = performance.now();
      var iv = setInterval(function () {
        var p = (performance.now() - t0) / ms; if (p >= 1 || !RT.on) { clearInterval(iv); return; }
        dgmFx("spark", x0 + (x1 - x0) * p + (Math.random() - .5) * 6, y0 + (y1 - y0) * p + (Math.random() - .5) * 6, 300, col);
      }, 28);
      setTimeout(function () { if (RT.on) dgmFx("burst", x1, y1, 380, col, (tg.size || 48) * 1.1); }, ms);
    } catch (e) {}
    return r;
  };
}
if (typeof rtUse === "function") {
  var _rtUseDGA = rtUse;
  rtUse = function (m, id, x) {
    var magic = x && /magic|heal|buff|cure|revive|status/.test(x.kind) && m && m.side === "hero";
    var r = _rtUseDGA.apply(this, arguments);
    try {
      if (r && magic) {
        var col = dgmCol(m, x), h = dgmGather(m, col, true);
        setTimeout(function () { if (RT.on) { dgmFx("flare big", h.x, h.y, 320, col); dgmRecoil(m, dgmFace(m)); } }, 200);
        if (x.kind === "magic" || x.kind === "status") {
          var foes = RT.units.filter(function (o) { return o.side !== m.side && o.u.hp > 0 && !(o.enter > 0); });
          var tg = m.focus && m.focus.u.hp > 0 ? m.focus : (typeof rtNearest === "function" ? rtNearest(m, foes) : foes[0]);
          (x.to === "all" ? foes : tg ? [tg] : []).forEach(function (o, k) {
            setTimeout(function () { if (!RT.on) return; dgmFx("sigil", o.x, o.y - 2, 560, col, (o.size || 48) * 1.3); dgmFx("pillar", o.x, o.y, 420, col, (o.size || 48) * .7); }, k * 90);
          });
        }
      }
    } catch (e) {}
    return r;
  };
}

// ---------- roll ----------
if (typeof rtDodge === "function") {
  var _rtDodgeDGA = rtDodge;
  rtDodge = function () {
    var m = window.RT && RT.ctl, cd = m && m.dodgeCd, r = _rtDodgeDGA.apply(this, arguments);
    try {
      if (m && m.dodgeCd !== cd && m.dash) {
        m._act = null; if (m._acv) m._acv.style.display = "none";
        m._roll = {t0: performance.now(), ms: DGANIM.roll, dir: m.dash.vx < 0 ? -1 : 1};
        dgmFx("dust", m.x - Math.sign(m.dash.vx || 1) * 8, m.y, 420);
        setTimeout(function () { if (RT.on) dgmFx("dust", m.x, m.y, 420); }, DGANIM.roll - 60);
        dgmRollLoop();
      }
    } catch (e) {}
    return r;
  };
}
var DGA_ROLLING = false;
function dgmRollLoop() {
  if (DGA_ROLLING) return; DGA_ROLLING = true;
  (function frame() {
    var any = false, now = performance.now();
    if (window.RT && RT.units) RT.units.forEach(function (m) {
      var R = m._roll; if (!R) return;
      var p = (now - R.t0) / R.ms;
      if (p >= 1 || !RT.on || m.u.hp <= 0) { m._roll = null; if (m._rcv) m._rcv.style.display = "none"; if (!m._act) m.cv.style.visibility = ""; return; }
      any = true;
      var src = m.cv, sw = src.width, sh = src.height, n = Math.max(sw, sh);
      var c = m._rcv && m._rcv.isConnected ? m._rcv : null;
      if (!c) { c = document.createElement("canvas"); c.className = "dgaroll"; m.el.append(c); m._rcv = c; }
      if (c.width !== n) c.width = c.height = n;
      var k = (m.cv.offsetHeight || 40) / sh, ow = n * k;
      c.style.display = "block"; c.style.width = c.style.height = ow + "px";
      c.style.left = m.cv.offsetLeft + (m.cv.offsetWidth - ow) / 2 + "px"; c.style.top = m.cv.offsetTop + (m.cv.offsetHeight - ow) + "px";
      var g = c.getContext("2d"); g.imageSmoothingEnabled = false; g.clearRect(0, 0, n, n);
      // tuck, four quarter turns in the way of the dash, then unroll
      var ang = 0, sq = 1;
      if (p < .14) sq = 1 - .28 * p / .14;
      else if (p < .86) { ang = (Math.min(3, Math.floor((p - .14) / .72 * 4)) + 1) * 90 * R.dir; sq = .72; }
      else sq = .72 + .28 * (p - .86) / .14;
      g.save(); g.translate(n / 2, n - sh * sq / 2); g.rotate(ang * Math.PI / 180); g.scale(1, sq);
      g.drawImage(src, -sw / 2, -sh / 2); g.restore();
      m.cv.style.visibility = "hidden";
    });
    if (any) requestAnimationFrame(frame); else DGA_ROLLING = false;
  })();
}

// ---------- idle ----------
setInterval(function () {
  var now = performance.now();
  // dungeon battles
  if (window.RT && RT.on && RT.units) RT.units.forEach(function (m) {
    if (m.side !== "hero" || m.u.mon || !m.cv) return;
    var moved = m._dgaPx == null || Math.abs(m.x - m._dgaPx) > .6 || Math.abs(m.y - m._dgaPy) > .6;
    m._dgaPx = m.x; m._dgaPy = m.y;
    var busy = m.u.hp <= 0 || m._roll || (m.dash && RT.t < m.dash.until);
    if (moved || busy) {
      m._dgaStill = 0;
      if (m._act && m._act.name === "idle") { m._act = null; if (m._acv) m._acv.style.display = "none"; m.cv.style.visibility = ""; }
      m.cv.classList.remove("dgabreath");
      return;
    }
    m._dgaStill = (m._dgaStill || 0) + 120;
    if (m._dgaStill < 300 || (m._act && m._act.name !== "idle")) return;
    var art = typeof actImg === "function" && actImg(m.cv._n);
    if (art && typeof actPlay === "function") { if (!m._act) actPlay(m, "idle", 1100); }
    else m.cv.classList.add("dgabreath");
  });
  // walking about a dungeon floor
  if (window.DG && DG.on && DG.meCv) {
    var v = DG._vel, still = !v || Math.hypot(v.x, v.y) < .02;
    DG._dgaStill = still ? (DG._dgaStill || 0) + 120 : 0;
    DG.meCv.classList.toggle("dgabreath", DG._dgaStill >= 360);
  }
}, 120);
