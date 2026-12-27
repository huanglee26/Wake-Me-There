"use strict";
/* v0.52: real-time battles in dungeons (in the spirit of Last Cloudia).
   The usual battle set-up runs first (battleStart and all its add-ons: class, gear, Traits, recruits, cards),
   then the turn engine is paused (B.rt) and this screen takes over: the party of four runs and fights on its own,
   you steer one hero with the stick and tap skills when they are ready, and tap a portrait to take another hero.
   Monsters come in waves; a boss has a break gauge (its shields): weak hits wear it down, and a broken boss
   is stunned and takes double damage. At the end the usual battleEnd runs: XP, drops, the dungeon's own rules. */
var RT = {on: false};
var RT_FX = {}; // effect sheets: art/fx/<name>.png, square frames in a row
["slash", "hit", "bighit", "fire", "ice", "bolt", "earth", "light", "dark", "poison", "heal", "buff", "boom", "puff", "frost", "magic", "shield", "nova", "flare", "ring"].forEach(function (n) {
  var i = new Image(); i.onload = function () { RT_FX[n] = {img: i, n: Math.max(1, Math.round(i.width / i.height))}; }; i.src = "art/fx/" + n + ".png";
});
var RT_REACH = {bow: 200, gun: 210, staff: 175, whip: 96, spear: 74}; // v0.52: how far each weapon reaches; anything else is close quarters (54)
var RT_FXOF = {fire: "fire", ice: "ice", thunder: "bolt", lightning: "bolt", wind: "puff", earth: "earth", water: "frost", light: "light", holy: "light", dark: "dark", shadow: "dark", poison: "poison"};

// the turn engine waits while a real-time battle runs
(function () {
  var _nr = nextRound, _nt = nextTurn;
  nextRound = function () { if (window.B && B.rt) return; return _nr.apply(this, arguments); };
  nextTurn = function () { if (window.B && B.rt) return; return _nt.apply(this, arguments); };
  var _bs = battleStart;
  battleStart = function (fight) {
    var r = _bs.apply(this, arguments);
    if (window.DG && DG.on && B && fight && (fight.how === "dungeon" || DG.fighting)) { B.rt = true; try { rtStart(); } catch (e) { console.error("rt battle", e); B.rt = false; setTimeout(nextRound, 50); } }
    return r;
  };
})();

function rtStat(u, k) { var b = u.rt && u.rt.buff[k]; return (u[k] || 0) * (b && b.until > RT.t ? b.m : 1); }
function rtAlive(list) { return list.filter(function (x) { return x.u.hp > 0; }); }
function rtSkill(id) { var x = gcat().skills[id]; return x && /^(hit|magic|heal|buff|revive|cure|status|steal)$/.test(x.kind) ? x : null; }

function rtStart() {
  var box = $("rtb");
  if (!box) {
    box = el("div"); box.id = "rtb";
    box.innerHTML = '<div id="rtfield"><div id="rtworld"><div id="rtfloor"></div><div id="rtunits"></div><div id="rtfx"></div></div><div id="rtedges"></div></div>' +
      '<div id="rttop"><div id="rtwave"></div><div id="rtboss" hidden><b></b><div class="rtbhp"><i></i></div><div class="rtbsh"></div></div><button id="rtauto">Auto</button><button id="rtflee">Flee</button></div>' +
      '<div id="rtbanner"></div>' +
      '<div id="rtbottom"><div id="rtjoy"><div class="jbase"><div class="jknob"></div></div></div><div id="rtskills"></div></div><div id="rtparty"></div>';
    document.body.append(box);
    var base = box.querySelector("#rtjoy .jbase"), knob = base.firstChild, pid = null;
    var at = function (e) { var r = base.getBoundingClientRect(), R = r.width / 2, x = e.clientX - r.left - R, y = e.clientY - r.top - R, d = Math.hypot(x, y); if (d > R) { x = x / d * R; y = y / d * R; } knob.style.transform = "translate(" + x + "px," + y + "px)"; RT.stick = {x: x / R, y: y / R}; };
    var end = function () { pid = null; RT.stick = null; knob.style.transform = ""; };
    base.addEventListener("pointerdown", function (e) { e.preventDefault(); pid = e.pointerId; try { base.setPointerCapture(pid); } catch (x) {} at(e); });
    base.addEventListener("pointermove", function (e) { if (pid === e.pointerId) at(e); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (ev) { base.addEventListener(ev, end); });
    $("rtauto").onclick = function () { RT.auto = !RT.auto; this.classList.toggle("on", RT.auto); try { localStorage.setItem("wmt.rtauto", RT.auto ? "1" : ""); } catch (e) {} };
    $("rtflee").onclick = function () {
      if (RT.boss) return rtBanner("Can't escape!", 1200);
      if (!this.dataset.sure) { this.dataset.sure = 1; this.textContent = "Flee?"; var b = this; setTimeout(function () { b.dataset.sure = ""; b.textContent = "Flee"; }, 2500); return; }
      rtFinish(false, true);
    };
    $("rtfield").addEventListener("pointerdown", function (e) { // tap a monster to focus it
      var f = e.target.closest && e.target.closest(".rtu.foe"); if (!f || !RT.ctl) return;
      var m = RT.units.filter(function (x) { return x.el === f; })[0]; if (m && m.u.hp > 0) { RT.ctl.focus = m; rtDrawMarks(); }
    });
  }
  box.hidden = false; // measure the field first
  var fld = $("rtfield"), VW = fld.clientWidth || innerWidth, VH = fld.clientHeight || innerHeight * .62;
  // v0.52: the battlefield is larger than the screen; the camera follows the hero you steer
  var W = Math.round(VW * 1.7), H = Math.round(VH * 1.45);
  RT.VW = VW; RT.VH = VH; RT.camX = 0; RT.camY = Math.max(0, (H - VH) / 2);
  var wd = $("rtworld"); wd.style.width = W + "px"; wd.style.height = H + "px";
  try { RT.auto = localStorage.getItem("wmt.rtauto") === "1"; } catch (e) { RT.auto = false; }
  $("rtauto").classList.toggle("on", RT.auto); $("rtflee").dataset.sure = ""; $("rtflee").textContent = "Flee";
  $("rtunits").replaceChildren(); $("rtfx").replaceChildren(); $("rtbanner").className = "";
  box.className = (window.DG && DG.run ? DG.run.theme : "cave"); box.hidden = false; $("battle").classList.remove("rtend");
  RT.atkHold = false; RT.atkTap = false;
  RT.on = true; RT.t = 0; RT.W = W; RT.H = H; RT.units = []; RT.over = false; RT.endAt = 0; RT.boss = null;
  // the party: up to four heroes you can steer, then the monster cards (they fight on their own)
  var heroes = B.party.filter(function (u) { return !u.pet; }).slice(0, 4), helpers = B.party.filter(function (u) { return u.pet; });
  heroes.concat(helpers).forEach(function (u, i) {
    var m = rtUnit(u, "hero", W * (.14 + (i % 2) * .07), H * (.36 + i * .1));
    m.steer = !u.pet; RT.units.push(m);
  });
  RT.ctl = RT.units.filter(function (m) { return m.steer && m.u.hp > 0; })[0] || RT.units[0];
  // the monsters, in waves of up to three; a boss comes in the last wave
  var raw = (B.fight && B.fight.foes) || [], foes = B.foes.slice();
  foes.forEach(function (f) { var r0 = raw[f.i] || {}; if (r0.dboss || r0.trial) f.boss = true; }); // the dungeon's Elder and a god weapon's guardian are bosses here
  var boss = foes.filter(function (f) { return f.boss; })[0];
  if (boss) foes.splice(foes.indexOf(boss), 1);
  RT.waves = [];
  while (foes.length) RT.waves.push(foes.splice(0, 3));
  if (boss) { if (RT.waves.length && RT.waves[RT.waves.length - 1].length < 3 && RT.waves.length > 1) RT.waves[RT.waves.length - 1].push(boss); else RT.waves.push([boss]); }
  if (!RT.waves.length) RT.waves.push([]);
  RT.wave = -1;
  rtFloor();
  rtParty(); rtNextWave(); rtCam(0);
  rtLoop();
}
/** The battle floor: the dungeon's own stones, a wall along the top, torchlight and a dark rim. */
function rtFloor() {
  var f = $("rtfloor"), th = window.DG && DG.run ? DG.run.theme : "cave", sh = ART.sheets && ART.sheets.dungeon; if (!f || !sh) return;
  var S = 3, T = 16 * S, cw = Math.ceil(RT.W / T) + 1, ch = Math.ceil(RT.H / T) + 1, cv = document.createElement("canvas");
  cv.width = cw * 16; cv.height = ch * 16; var g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
  var lk = (window.DG_LOOK || {})[th] || {}, face = lk.face || 40, tile = function (i, x, y) { g.drawImage(sh.canvas, (i % 12) * 16, Math.floor(i / 12) * 16, 16, 16, x * 16, y * 16, 16, 16); };
  for (var y = 0; y < ch; y++) for (var x = 0; x < cw; x++) { var k = (x * 7 + y * 13 + x * y) % 23; tile(y === 0 ? face : k === 0 ? 49 : k === 5 ? 51 : 48, x, y); }
  if (lk.floor) { g.fillStyle = lk.floor; g.fillRect(0, 16, cv.width, cv.height); }
  if (lk.rock) { g.fillStyle = lk.rock; g.fillRect(0, 0, cv.width, 16); }
  for (var x2 = 1; x2 < cw; x2 += 4) tile(29, x2, 0);
  g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(0, 16, cv.width, 3);
  f.style.backgroundImage = "url(" + cv.toDataURL() + ")"; f.style.backgroundSize = cv.width * S + "px " + cv.height * S + "px";
}
function rtUnit(u, side, x, y) {
  u.rt = {buff: {}, st: {}};
  var big = side === "foe" && u.boss, size = big ? 116 : side === "foe" ? 72 : u.pet || u.mon ? 60 : 58;
  var d = el("div", "rtu " + side + (big ? " rtbig" : "") + (u.elite ? " elite" : ""));
  var cv;
  if (u.mon || side === "foe") { cv = window.pixCanvas && window.MON_PIX && MON_PIX[u.mon || u.id] ? pixCanvas(u.mon || u.id, u.v) : monsterCanvas(u.mon || u.id, u.v); cv.style.width = cv.style.height = size + "px"; }
  else { cv = srwCanvas(srwOf(u.look, u.job), side === "foe" ? "left" : "right", size, true); }
  cv.classList.add("rtspr");
  var hp = el("div", "rthp"), i = el("i"); hp.append(i);
  d.append(el("div", "rtshadow"), cv, hp, el("b", "rtmark"));
  if (side === "foe" && u.msh) { var sh = el("div", "rtsh"); d.append(sh); }
  $("rtunits").append(d);
  var wt = String(u.wtype || "").split(",")[0], range = side === "foe" || u.mon ? (u.mag > u.atk * 1.2 ? 150 : 52 + (big ? 30 : 0)) : RT_REACH[wt] || 54;
  return {u: u, side: side, el: d, cv: cv, x: x, y: y, r: big ? 44 : side === "foe" ? 28 : 26, size: size, range: range, atkCd: .6 + Math.random() * .6, wind: 0, cds: {}, focus: null, face: side === "foe" ? -1 : 1, spAcc: 0};
}
function rtNextWave() {
  RT.wave++;
  if (RT.wave >= RT.waves.length) return rtFinish(true);
  var list = RT.waves[RT.wave];
  list.forEach(function (f, i) {
    var m = rtUnit(f, "foe", RT.W * (.5 + (i % 2) * .12 + Math.random() * .08), RT.H * (f.boss ? .55 : .3 + i * .2));
    m.enter = .6; m.x0 = m.x; m.x = RT.W + 80; RT.units.push(m);
    if (f.boss) { RT.boss = m; m.special = 5 + Math.random() * 2; }
  });
  $("rtwave").textContent = "Wave " + (RT.wave + 1) + "/" + RT.waves.length;
  rtBanner(RT.boss && list.indexOf(RT.boss.u) >= 0 ? RT.boss.u.name + "!" : "Wave " + (RT.wave + 1), 1100);
  rtBossBar();
}
function rtBanner(t, ms) { var b = $("rtbanner"); b.textContent = t; b.className = ""; rtReplay(b, "show"); clearTimeout(RT.bannerT); RT.bannerT = setTimeout(function () { b.className = ""; }, ms || 1200); }

// ---------- the loop ----------
function rtLoop() {
  if (RT.loopOn) return; RT.loopOn = true; var last = performance.now();
  var tick = function (now) {
    if (!RT.on) { RT.loopOn = false; return; }
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    try { rtTick(dt); } catch (e) { console.error("rt", e); }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function rtTick(dt) {
  RT.t += dt;
  if (RT.over) { if (RT.endAt && RT.t > RT.endAt) { RT.endAt = 0; RT.endFn(); } rtDraw(); return; }
  var foes = rtAlive(RT.units.filter(function (m) { return m.side === "foe"; })), team = rtAlive(RT.units.filter(function (m) { return m.side === "hero"; }));
  if (!team.length) { RT.over = true; rtBanner("Defeated…", 1600); RT.endAt = RT.t + 1.4; RT.endFn = function () { rtFinish(false); }; rtDraw(); return; }
  if (!foes.length && !RT.units.some(function (m) { return m.side === "foe" && m.dying > 0; })) {
    if (RT.wave + 1 >= RT.waves.length) { RT.over = true; rtBanner("Victory!", 1500); RT.endAt = RT.t + 1.3; RT.endFn = function () { rtFinish(true); }; }
    else if (!RT.gap) RT.gap = RT.t + .3; // v0.69: the next wave comes sooner (the old pause felt like lag)
    if (RT.gap && RT.t > RT.gap) { RT.gap = 0; rtNextWave(); }
    rtDraw(); return;
  }
  if (RT.ctl && RT.ctl.u.hp <= 0) { var nx = team.filter(function (m) { return m.steer; })[0]; if (nx) { RT.ctl = nx; rtParty(); } }
  RT.units.forEach(function (m) {
    if (m.dying > 0) { m.dying -= dt; return; }
    if (m.u.hp <= 0) return;
    if (m.enter > 0) { m.enter -= dt; m.x += (m.x0 - m.x) * Math.min(1, dt * 6); return; }
    rtStatus(m, dt);
    if (m.dash && RT.t < m.dash.until) { m.x += m.dash.vx * dt; m.y += m.dash.vy * dt; return; } // a dodge in progress
    if (m.stun > RT.t) return;
    if (m.side === "foe") rtFoe(m, dt, team); else rtAlly(m, dt, foes, team);
  });
  // they do not stand inside each other
  var live = RT.units.filter(function (m) { return m.u.hp > 0 && !(m.enter > 0); });
  for (var a = 0; a < live.length; a++) for (var b = a + 1; b < live.length; b++) {
    var p = live[a], q = live[b], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || .01, min = (p.r + q.r) * .9;
    if (d < min) { var k = (min - d) / 2 / d; p.x -= dx * k; p.y -= dy * k; q.x += dx * k; q.y += dy * k; }
  }
  var top = 60; // below the wall
  live.forEach(function (m) { var hx = m.size * .5 + 4; m.x = Math.max(hx, Math.min(RT.W - hx, m.x)); m.y = Math.max(top + m.size * .75, Math.min(RT.H - 14, m.y)); });
  rtCam(dt);
  if (Math.floor(RT.t * 4) !== RT.hud) { RT.hud = Math.floor(RT.t * 4); rtPartyBars(); rtSkills(); rtBossBar(); }
  rtDraw();
}
/** The camera follows the hero you steer (a little ahead toward the foe it fights); arrows at the edge point to foes out of sight. */
function rtCam(dt) {
  var m = RT.ctl; if (!m) return;
  var foes = RT.units.filter(function (o) { return o.side === "foe" && o.u.hp > 0 && !(o.enter > 0); });
  var tg = m.focus && m.focus.u.hp > 0 ? m.focus : rtNearest(m, foes), fx = m.x, fy = m.y - 30;
  if (tg && Math.hypot(tg.x - m.x, tg.y - m.y) < Math.max(RT.VW, RT.VH) * 1.1) { fx = m.x + (tg.x - m.x) * .5; fy = m.y - 30 + (tg.y - m.y) * .5; } // keep the fight in view
  var cx = Math.max(0, Math.min(RT.W - RT.VW, fx - RT.VW / 2)), cy = Math.max(0, Math.min(RT.H - RT.VH, fy - RT.VH / 2));
  var k = dt ? Math.min(1, dt * 4) : 1; RT.camX += (cx - RT.camX) * k; RT.camY += (cy - RT.camY) * k;
  $("rtworld").style.transform = "translate(" + Math.round(-RT.camX) + "px," + Math.round(-RT.camY) + "px)";
  var ed = $("rtedges");
  while (ed.children.length < foes.length) ed.append(el("i", "rtedge"));
  [].forEach.call(ed.children, function (a, i) {
    var f = foes[i]; if (!f) { a.hidden = true; return; }
    var sx = f.x - RT.camX, sy = f.y - f.size * .5 - RT.camY, inV = sx > 0 && sx < RT.VW && sy > 0 && sy < RT.VH;
    a.hidden = inV; if (inV) return;
    var ax = Math.max(16, Math.min(RT.VW - 16, sx)), ay = Math.max(16, Math.min(RT.VH - 16, sy)), ang = Math.atan2(sy - RT.VH / 2, sx - RT.VW / 2) * 180 / Math.PI;
    a.style.transform = "translate(" + Math.round(ax) + "px," + Math.round(ay) + "px) rotate(" + ang + "deg)"; a.classList.toggle("boss", f === RT.boss);
  });
}
function rtMoveTo(m, x, y, dt, stopAt) {
  var dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy); if (d <= (stopAt || 0)) return true;
  var sp = (m.side === "foe" ? 70 : 110) * Math.max(.6, Math.min(1.5, Math.sqrt(rtStat(m.u, "spd") / RT.avgSpd()))) * (m.u.rt.st.slow > RT.t ? .5 : 1) * dt;
  m.x += dx / d * Math.min(sp, d - (stopAt || 0) + .5); m.y += dy / d * Math.min(sp, d - (stopAt || 0) + .5);
  if (Math.abs(dx) > 2) m.face = dx < 0 ? -1 : 1;
  m.moving = true; return false;
}
RT.avgSpd = function () { if (RT._avg && RT._avgT === RT.wave) return RT._avg; var l = RT.units.map(function (m) { return m.u.spd || 10; }); RT._avg = Math.max(1, l.reduce(function (a, b) { return a + b; }, 0) / l.length); RT._avgT = RT.wave; return RT._avg; };
function rtInterval(m) { return 1.25 * Math.max(.6, Math.min(1.7, RT.avgSpd() / Math.max(1, rtStat(m.u, "spd")))) * (m.u.rt.st.slow > RT.t ? 1.6 : 1); }
function rtNearest(m, list) { var b = null, bd = 1e9; list.forEach(function (o) { var d = Math.hypot(o.x - m.x, o.y - m.y); if (d < bd) { bd = d; b = o; } }); return b; }

function rtAlly(m, dt, foes, team) {
  m.moving = false;
  var me = m === RT.ctl && !RT.auto, v = me && RT.stick;
  if (!me) { // fighting on their own, they step out of a boss's red circle
    var z = RT.units.filter(function (o) { return o.aoe; }).map(function (o) { return o.aoe; }).filter(function (a) { return Math.hypot(m.x - a.x, m.y - a.y) < a.r + m.r; })[0];
    if (z) { var dd = Math.hypot(m.x - z.x, m.y - z.y) || 1; rtMoveTo(m, z.x + (m.x - z.x) / dd * (z.r + m.r + 12), z.y + (m.y - z.y) / dd * (z.r + m.r + 12), dt, 2); return rtSp(m, dt); }
  }
  if (m.focus && m.focus.u.hp <= 0) m.focus = null;
  var tg = m.focus || rtNearest(m, foes);
  if (v && Math.hypot(v.x, v.y) > .2) { // you steer
    var sp = 120 * dt; m.x += v.x * sp; m.y += v.y * sp; if (Math.abs(v.x) > .1) m.face = v.x < 0 ? -1 : 1; m.moving = true; m.wind = 0;
  } else if (tg) {
    // skills first, when they fight on their own (yours wait for your tap unless Auto is on)
    if (!me && m.steer || m.u.pet || (m === RT.ctl && RT.auto)) { if (rtAiSkill(m, foes, team)) return; }
    var holdOn = me ? RT.atkHold || RT.atkTap : true; // the hero you steer strikes only when you press Attack (or with Auto)
    if (!holdOn) { m.wind = 0; return rtSp(m, dt); }
    var d0 = Math.hypot(tg.x - m.x, tg.y - m.y) || 1, ux = (m.x - tg.x) / d0, uy = (m.y - tg.y) / d0;
    if (m.range > 100) { // keep your distance: stand at about four fifths of your reach, step back if a foe comes too close
      var want = m.range * .8, gx = tg.x + ux * want, gy = tg.y + uy * want;
      if (d0 > m.range + tg.r || d0 < m.range * (me ? .35 : .55)) rtMoveTo(m, gx, gy, dt, 6);
    } else if (d0 > m.range + tg.r) rtMoveTo(m, tg.x + ux * (m.range * .7), tg.y + uy * (m.range * .3), dt, 4);
    if (Math.hypot(tg.x - m.x, tg.y - m.y) < m.range + tg.r + 6) { m.face = tg.x < m.x ? -1 : 1; if (rtBasic(m, tg, dt) && me) RT.atkTap = false; }
  }
  rtSp(m, dt);
}
function rtSp(m, dt) {
  // SP comes back slowly as you fight
  m.spAcc += dt; if (m.spAcc > 1.5 && m.u.msp) { m.spAcc = 0; m.u.sp = Math.min(m.u.msp, (m.u.sp || 0) + Math.max(1, Math.round(m.u.msp * .03))); }
}
function rtBasic(m, tg, dt) {
  m.atkCd -= dt; if (m.atkCd > 0) return false;
  m.atkCd = rtInterval(m);
  var x = {kind: "hit", pow: 1};
  if (m.u.mon) x.kind = m.u.mag > m.u.atk ? "magic" : "hit";
  if (m.range > 100) { rtAnim(m, "cast"); rtShot(m, tg, m.u.mon ? "orb" : String(m.u.wtype || "").split(",")[0], function () { rtHit(m, tg, x, m.u.mon ? null : m.u.wtype); }); }
  else { rtAnim(m, "lunge"); rtHit(m, tg, x, m.u.mon ? null : m.u.wtype); }
  if (m.u.msp) m.u.sp = Math.min(m.u.msp, (m.u.sp || 0) + 1);
  return true;
}
/** v0.52: a shot that flies across the field: an arrow, a bullet, or a ball of magic. The blow lands when it arrives. */
function rtShot(m, tg, kind, land) {
  var d = el("div", "rtshot " + (kind === "bow" ? "arrow" : kind === "gun" ? "bullet" : "orb")), fx = $("rtfx");
  var y0 = m.y - (m.size || 50) * .5, y1 = tg.y - (tg.size || 50) * .5, dist = Math.hypot(tg.x - m.x, y1 - y0), ang = Math.atan2(y1 - y0, tg.x - m.x) * 180 / Math.PI;
  var ms = Math.max(90, dist / (kind === "gun" ? 1.4 : kind === "bow" ? .9 : .6));
  if (m.side === "foe") d.classList.add("foe");
  fx.append(d);
  try { d.animate([{transform: "translate(" + m.x + "px," + y0 + "px) rotate(" + ang + "deg)"}, {transform: "translate(" + tg.x + "px," + y1 + "px) rotate(" + ang + "deg)"}], {duration: ms, easing: "linear", fill: "forwards"}); } catch (e) {}
  setTimeout(function () { d.remove(); if (RT.on && tg.u.hp > 0 && m.u.hp > 0) land(); }, ms);
}
/** v0.52: Dodge: a quick dash (where the stick points, else away from the nearest foe); no blow lands for a moment. */
function rtDodge() {
  var m = RT.ctl; if (!RT.on || RT.over || !m || m.u.hp <= 0) return;
  if ((m.dodgeCd || 0) > RT.t) return rtFloat(m, "Recharging", "miss");
  if (m.stun > RT.t) return rtFloat(m, "Can't move!", "miss");
  var v = RT.stick && Math.hypot(RT.stick.x, RT.stick.y) > .2 ? RT.stick : null;
  if (!v) { var f = rtNearest(m, RT.units.filter(function (o) { return o.side === "foe" && o.u.hp > 0; })); v = f ? {x: m.x - f.x, y: m.y - f.y} : {x: -m.face, y: 0}; }
  var l = Math.hypot(v.x, v.y) || 1, sp = 520;
  m.dash = {vx: v.x / l * sp, vy: v.y / l * sp, until: RT.t + .22}; m.inv = RT.t + .45; m.dodgeCd = RT.t + 1.6; m.wind = 0;
  if (Math.abs(v.x) > .1) m.face = v.x < 0 ? -1 : 1;
  rtReplay(m.el, "dodge");
  rtSkills();
}
/** A hero or card fighting on its own picks a skill: heal the hurt, raise the fallen, else strike. */
function rtAiSkill(m, foes, team) {
  var ready = (m.u.skills || []).map(function (id) { return {id: id, x: rtSkill(id)}; }).filter(function (s) { return s.x && rtReady(m, s.id, s.x); });
  if (!ready.length) return false;
  var hurt = team.filter(function (o) { return o.u.hp < o.u.mhp * .55; }), down = RT.units.filter(function (o) { return o.side === "hero" && o.u.hp <= 0 && !o.gone; });
  var pick = ready.filter(function (s) { return s.x.kind === "revive"; })[0] && down.length ? ready.filter(function (s) { return s.x.kind === "revive"; })[0] : null;
  if (!pick && hurt.length) pick = ready.filter(function (s) { return s.x.kind === "heal" || s.x.kind === "cure"; })[0];
  if (!pick && RT.t < 4) pick = ready.filter(function (s) { return s.x.kind === "buff"; })[0];
  if (!pick) pick = ready.filter(function (s) { return /hit|magic|status|steal/.test(s.x.kind); }).sort(function (a, b) { return (b.x.pow || 0) - (a.x.pow || 0); })[0];
  if (!pick || Math.random() < .35) return false; // not every moment: they also just fight
  rtUse(m, pick.id, pick.x); return true;
}
function rtCd(x) { return Math.max(3, Math.min(14, 2.5 + (x.sp || 0) * .35)); }
function rtReady(m, id, x) { return (m.cds[id] || 0) <= RT.t && (m.u.sp || 0) >= (x.sp || 0) && !(m.u.rt.st.silence > RT.t && x.kind !== "hit"); }
function rtUse(m, id, x) {
  if (!rtReady(m, id, x)) return false;
  m.cds[id] = RT.t + rtCd(x); m.u.sp = (m.u.sp || 0) - (x.sp || 0);
  B.used = B.used || {};
  var foes = rtAlive(RT.units.filter(function (o) { return o.side === "foe" && !(o.enter > 0); })), team = rtAlive(RT.units.filter(function (o) { return o.side === "hero"; }));
  rtFloat(m, x.name, "skill"); rtAnim(m, /magic|heal|buff|cure|revive|status/.test(x.kind) ? "cast" : "lunge");
  var tg = m.focus && m.focus.u.hp > 0 ? m.focus : rtNearest(m, foes);
  if (x.kind === "hit" || x.kind === "magic" || x.kind === "steal" || x.kind === "status") {
    var list = x.to === "all" ? foes : x.to === "rnd" ? [foes[Math.floor(Math.random() * foes.length)]] : tg ? [tg] : [];
    if (x.kind === "hit" && tg && x.to !== "all" && m.range < 100) { m.x = tg.x - Math.sign(tg.x - m.x || 1) * (tg.r + m.r + 4); m.y = tg.y; } // a dash to the foe
    list.forEach(function (t, k) { if (!t) return; setTimeout(function () { if (RT.on && t.u.hp > 0) rtSkillHit(m, t, x); }, k * 90); });
  } else if (x.kind === "heal" || x.kind === "cure") {
    var who = x.to === "party" ? team : [team.slice().sort(function (a, b) { return a.u.hp / a.u.mhp - b.u.hp / b.u.mhp; })[0]];
    who.forEach(function (t) { if (!t) return; var n = Math.round(rtStat(m.u, "mag") * (x.pow || 1) * 2.2 + 10); t.u.hp = Math.min(t.u.mhp, t.u.hp + n); rtFloat(t, "+" + n, "heal"); rtFx(t, "heal"); if (x.kind === "cure") t.u.rt.st = {}; });
  } else if (x.kind === "revive") {
    var dn = RT.units.filter(function (o) { return o.side === "hero" && o.u.hp <= 0; })[0];
    if (dn) { dn.u.hp = Math.round(dn.u.mhp * (x.pow || .5)); dn.dying = 0; dn.el.classList.remove("dead"); rtFloat(dn, "+" + dn.u.hp, "heal"); rtFx(dn, "light"); }
  } else if (x.kind === "buff") {
    var to = x.to === "party" ? team : [m];
    to.forEach(function (t) { if (x.stat === "regen") t.u.rt.st.regen = RT.t + 12; else t.u.rt.buff[x.stat] = {m: x.pow || 1.3, until: RT.t + 12}; rtFx(t, "buff"); });
  }
  rtSkills(); return true;
}
function rtSkillHit(m, t, x) {
  if (x.kind === "steal") {
    if (Math.random() < .55 + (B.stealBoost || 0)) { var got = 1 + Math.floor(Math.random() * (2 + (t.u.lv || 1) / 3)); B.stolen = (B.stolen || 0) + got; rtFloat(t, "+" + got + " Lumens", "skill"); }
    else rtFloat(t, "Steal failed", "miss");
    return;
  }
  if (x.kind !== "status") for (var h = 0; h < (x.hits || 1); h++) (function (h) { setTimeout(function () { if (RT.on && t.u.hp > 0) rtHit(m, t, x, x.type); }, h * 120); })(h);
  if (x.st && Math.random() < (x.ch != null ? x.ch : .5)) rtAil(t, x.st);
}

// ---------- damage, weak spots and the break ----------
function rtHit(m, t, x, type) {
  if (t.inv > RT.t) { rtFloat(t, "Evaded", "miss"); return; } // dodging: no blow lands
  if (m.u.rt.st.blind > RT.t && Math.random() < .5) { rtFloat(t, "Miss", "miss"); return; }
  var magic = x.kind === "magic", a = magic ? rtStat(m.u, "mag") * (m.u.job === "mage" ? 1.3 : 1) : rtStat(m.u, "atk");
  var d = a * (x.pow || 1) * 100 / (100 + (magic ? rtStat(t.u, "mdef") : rtStat(t.u, "def")) * 4) * (.9 + Math.random() * .2);
  var types = m.side === "foe" ? [] : (typeof hitTypes === "function" ? hitTypes(m.u, x.kind === "magic" ? x : {kind: x.kind, type: type || x.type}) : []);
  var weak = t.u.weak && types.some(function (ty) { return t.u.weak.indexOf(ty) >= 0; });
  if (weak) { d *= 1.5; types.forEach(function (ty) { if (t.u.weak.indexOf(ty) >= 0) t.u.known[ty] = true; }); }
  if (typeof persHit === "function" && (m.u.rid || t.u.rid)) { var pk = persHit(m.u, t.u, {magic: magic, phys: !magic, types: types}); if (pk === 0) { rtFloat(t, "Evaded", "miss"); return; } d *= pk; } // v0.53: personality Traits
  if (typeof rtDmgMul === "function") { d *= rtDmgMul(m, t, x); if (d <= 0) return; } // v0.54: dungeon power-ups and boss wards
  if (t.u.broken > 0) d *= 2;
  if (t.guard > RT.t) d *= .5;
  d = Math.max(1, Math.round(d));
  t.u.hp = Math.max(0, t.u.hp - d);
  rtFloat(t, d, weak ? "weak" : t.side === "hero" ? "hurt" : "");
  rtFx(t, magic ? (RT_FXOF[x.type] || "magic") : weak ? "bighit" : /sword|axe|dagger|katana|spear|claw|scythe/.test(String(type || "")) ? "slash" : "hit");
  rtReplay(t.el, "hitflash");
  if (x.drain) m.u.hp = Math.min(m.u.mhp, m.u.hp + Math.round(d / 2));
  if (weak && t.side === "foe" && !(t.u.broken > 0) && t.u.sh > 0) {
    t.u.sh--;
    if (t.u.sh === 0) { t.u.broken = 1; t.brokeUntil = RT.t + 5; t.stun = RT.t + 5; t.wind = 0; rtFloat(t, "BREAK!", "break"); rtFx(t, "boom"); rtShake(); }
  }
  if (t.u.hp <= 0) rtKo(t);
}
function rtKo(t) {
  t.dying = .6; t.el.classList.add("dead");
  if (t.side === "foe") { t.u.hp = 0; if (t === RT.boss) rtShake(); }
  RT.units.forEach(function (o) { if (o.focus === t) o.focus = null; });
}
function rtAil(t, st) {
  var dur = {stun: 2.5, sleep: 3.5, freeze: 2.5, charm: 3, poison: 9, burn: 7, slow: 6, blind: 6, silence: 6, exposed: 8, soaked: 8, enraged: 6}[st] || 5;
  if (t.u.boss && /stun|sleep|freeze|charm/.test(st)) dur *= .5;
  t.u.rt.st[st] = RT.t + dur;
  if (/stun|sleep|freeze|charm/.test(st)) { t.stun = Math.max(t.stun || 0, RT.t + dur); t.wind = 0; }
  if (st === "exposed") t.u.rt.buff.def = {m: .7, until: RT.t + dur};
  rtFloat(t, ({poison: "Poison", burn: "Burn", stun: "Stun", sleep: "Sleep", freeze: "Freeze", slow: "Slow", blind: "Blind", charm: "Charm", silence: "Silence", exposed: "Exposed", soaked: "Soaked", enraged: "Enraged"})[st] || st, "ail");
}
function rtStatus(m, dt) {
  var s = m.u.rt.st;
  m.dot = (m.dot || 0) + dt;
  if (m.dot >= 1.5) {
    m.dot = 0;
    ["poison", "burn"].forEach(function (k) { if (s[k] > RT.t) { var n = Math.max(1, Math.round(m.u.mhp * (k === "burn" ? .05 : .04))); m.u.hp = Math.max(m.side === "hero" ? 1 : 0, m.u.hp - n); rtFloat(m, n, "dot"); if (m.u.hp <= 0) rtKo(m); } });
    if (s.regen > RT.t) { var g = Math.max(1, Math.round(m.u.mhp * .04)); m.u.hp = Math.min(m.u.mhp, m.u.hp + g); rtFloat(m, "+" + g, "heal"); }
  }
  if (m.brokeUntil && RT.t > m.brokeUntil) { m.brokeUntil = 0; m.u.broken = 0; m.u.sh = m.u.msh; rtFloat(m, "Shield restored", "skill"); }
}

// ---------- the monsters ----------
function rtFoe(m, dt, team) {
  m.moving = false;
  if (m.special != null && m.special > 0) m.special -= dt;
  if (m.aoe) { // a boss's big move lands where the red circle was
    if (RT.t >= m.aoe.at) {
      var z = m.aoe; m.aoe = null; z.el.remove(); rtShake();
      team.forEach(function (t) { if (Math.hypot(t.x - z.x, t.y - z.y) < z.r + t.r * .5) rtHit(m, t, {kind: m.u.mag > m.u.atk ? "magic" : "hit", pow: 1.7, type: m.u.e}); });
      rtFx({x: z.x, y: z.y, el: null}, "boom", z.r * 2.2);
    }
    return;
  }
  if (m === RT.boss && m.special <= 0 && team.length) { // the boss winds up a blow you can step away from
    var t0 = team[Math.floor(Math.random() * team.length)], ring = el("div", "rtaoe"), R = 82;
    ring.style.cssText = "left:" + (t0.x - R) + "px;top:" + (t0.y - R) + "px;width:" + R * 2 + "px;height:" + R * 2 + "px";
    $("rtfx").append(ring); m.aoe = {x: t0.x, y: t0.y, r: R, at: RT.t + 1.25, el: ring}; m.special = 6.5 + Math.random() * 2.5; rtAnim(m, "cast"); return;
  }
  if (!m.tg || m.tg.u.hp <= 0 || Math.random() < dt * .15) m.tg = rtNearest(m, team);
  var tg = m.tg; if (!tg) return;
  var dist = Math.hypot(tg.x - m.x, tg.y - m.y);
  if (m.wind > 0) { // the blow is coming: step out of reach to dodge it
    m.wind -= dt;
    if (m.wind <= 0) {
      var fx0 = {kind: m.u.mag > m.u.atk * 1.2 ? "magic" : "hit", pow: 1, type: m.u.e};
      if (m.range > 100) rtShot(m, tg, "orb", function () { rtHit(m, tg, fx0); }); // a spell you can see coming
      else if (Math.hypot(tg.x - m.x, tg.y - m.y) < m.range + tg.r + 18) rtHit(m, tg, fx0);
      else rtFloat(tg, "Evaded", "miss");
      m.el.classList.remove("windup");
    }
    return;
  }
  if (dist > m.range + tg.r) { rtMoveTo(m, tg.x + Math.sign(m.x - tg.x || 1) * (m.range * .7), tg.y, dt, 4); return; }
  m.face = tg.x < m.x ? -1 : 1;
  m.atkCd -= dt; if (m.atkCd > 0) return;
  m.atkCd = rtInterval(m) * (m.u.boss ? .9 : 1.15);
  m.wind = m.u.boss ? .55 : .45; m.el.classList.add("windup"); rtAnim(m, "lunge");
}

// ---------- drawing ----------
function rtDraw() {
  RT.units.forEach(function (m) {
    if (m.gone) return;
    if (m.dying <= 0 && m.u.hp <= 0 && m.side === "foe") { m.gone = true; m.el.remove(); return; }
    m.el.style.transform = "translate(" + Math.round(m.x - m.size / 2) + "px," + Math.round(m.y - m.size) + "px)";
    m.el.style.zIndex = Math.round(m.y);
    m.el.classList.toggle("flip", m.side === "foe" ? m.face > 0 : m.face < 0);
    m.el.classList.toggle("ctl", m === RT.ctl);
    m.el.classList.toggle("stun", m.stun > RT.t);
    m.el.classList.toggle("broken", m.u.broken > 0);
    var bar = m.el.querySelector(".rthp i"); if (bar) bar.style.width = Math.max(0, m.u.hp / m.u.mhp * 100) + "%";
    var sh = m.el.querySelector(".rtsh"); if (sh) sh.textContent = m.u.broken > 0 ? "" : "◆".repeat(Math.max(0, m.u.sh || 0));
    if (m.cv && m.cv.classList.contains("srw")) { var d = m.face < 0 ? "left" : "right"; if (m.cv._dd !== d) { m.cv._dd = d; m.cv._d = SRW_DIR[d]; srwDraw(m.cv); } if (m.moving) srwWalk(m.cv, 150); }
  });
}
function rtDrawMarks() { RT.units.forEach(function (m) { m.el.classList.toggle("focus", !!(RT.ctl && RT.ctl.focus === m)); }); }
function rtAnim(m, k) { if (!m.el) return; rtReplay(m.el, k, ["lunge", "cast"]); if (m.cv && m.cv.classList.contains("srw")) srwWalk(m.cv, 400); }
/** v0.78: restarts a CSS animation by taking its class off now and putting it back two frames later, instead of
    "void el.offsetWidth" (that forced a full page layout on every hit, lunge, dodge and shake). */
function rtReplay(e, add, off) {
  if (!e) return;
  e.classList.remove(add); if (off) off.forEach(function (k) { e.classList.remove(k); });
  if (e._rpl) cancelAnimationFrame(e._rpl);
  e._rpl = requestAnimationFrame(function () { e._rpl = requestAnimationFrame(function () { e._rpl = 0; e.classList.add(add); }); });
}
function rtFloat(m, txt, cls) {
  var d = el("div", "rtdmg " + (cls || ""), String(txt));
  d.style.left = Math.round(m.x + (Math.random() * 20 - 10)) + "px"; d.style.top = Math.round(m.y - m.size * .9) + "px";
  $("rtfx").append(d); setTimeout(function () { d.remove(); }, 1000);
}
function rtFx(m, name, px) {
  var f = RT_FX[name] || RT_FX.hit; if (!f) return;
  var s = px || (m.size ? Math.max(52, m.size * .85) : 80), d = el("div", "rtfxs");
  d.style.cssText = "left:" + Math.round(m.x - s / 2) + "px;top:" + Math.round(m.y - (m.size ? m.size * .55 : 0) - s / 2) + "px;width:" + s + "px;height:" + s + "px;background-image:url(" + f.img.src + ");background-size:" + s * f.n + "px " + s + "px";
  $("rtfx").append(d);
  try { d.animate([{backgroundPosition: "0 0"}, {backgroundPosition: -s * f.n + "px 0"}], {duration: Math.min(700, 60 * f.n), easing: "steps(" + f.n + ")"}); } catch (e) {}
  setTimeout(function () { d.remove(); }, Math.min(700, 60 * f.n));
}
function rtShake() { rtReplay($("rtfield"), "shake"); }
function rtBossBar() {
  var bb = $("rtboss"), m = RT.boss;
  if (!m || m.gone || RT.waves[RT.wave].indexOf(m.u) < 0) { bb.hidden = true; return; }
  bb.hidden = false; bb.querySelector("b").textContent = m.u.name + (m.u.broken > 0 ? " · BREAK" : "");
  bb.querySelector(".rtbhp i").style.width = Math.max(0, m.u.hp / m.u.mhp * 100) + "%";
  bb.classList.toggle("broken", m.u.broken > 0);
  var sh = bb.querySelector(".rtbsh"), n = m.u.msh || 0, k = m.u.broken > 0 ? 0 : m.u.sh || 0, wk = (m.u.weak || []).filter(function (w) { return m.u.known && m.u.known[w]; });
  sh.textContent = (n ? "Shield " + "◆".repeat(k) + "◇".repeat(Math.max(0, n - k)) : "") + (wk.length ? " · Weak: " + wk.join(", ") : "");
}
function rtParty() {
  var p = $("rtparty"); p.replaceChildren();
  RT.units.filter(function (m) { return m.side === "hero"; }).forEach(function (m) {
    var b = el("button", "rtpc" + (m.steer ? "" : " helper")), cv;
    if (m.u.mon) { cv = window.pixCanvas && window.MON_PIX && MON_PIX[m.u.mon] ? pixCanvas(m.u.mon, m.u.v) : monsterCanvas(m.u.mon, m.u.v); cv.style.width = cv.style.height = "34px"; }
    else { cv = srwCanvas(srwOf(m.u.look, m.u.job), "down", 36, false); }
    var t = el("span", "rtpt"); t.append(el("b", "", m.u.name.split(" ")[0]), el("div", "rtpb hp", ""), el("div", "rtpb sp", ""));
    t.children[1].append(el("i")); t.children[2].append(el("i"));
    b.append(cv, t); b._m = m;
    b.onclick = function () { if (!m.steer) return rtFloat(m, "Acts on its own", "skill"); if (m.u.hp <= 0) return; RT.ctl = m; rtParty(); rtSkills(); rtDrawMarks(); };
    p.append(b);
  });
  rtPartyBars(); rtSkills();
}
function rtPartyBars() {
  [].forEach.call($("rtparty").children, function (b) {
    var m = b._m; b.classList.toggle("on", m === RT.ctl); b.classList.toggle("down", m.u.hp <= 0);
    b.querySelector(".hp i").style.width = Math.max(0, m.u.hp / m.u.mhp * 100) + "%";
    b.querySelector(".sp i").style.width = m.u.msp ? Math.max(0, (m.u.sp || 0) / m.u.msp * 100) + "%" : "0%";
  });
}
function rtSkills() {
  var box = $("rtskills"), m = RT.ctl; if (!box || !m) return;
  var ids = (m.u.skills || []).filter(function (id) { return rtSkill(id); }).slice(0, 4);
  if (box._for !== m || box.querySelectorAll(".rtsk").length !== ids.length) {
    box._for = m; box.replaceChildren();
    var atk = el("button", "rtatk"); atk.append(el("b", "", "Attack"), el("small", "", "Hold to chain"));
    var on = function (e) { e.preventDefault(); RT.atkHold = true; RT.atkTap = true; atk.classList.add("on"); }, off = function () { RT.atkHold = false; atk.classList.remove("on"); };
    atk.addEventListener("pointerdown", on); ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { atk.addEventListener(ev, off); });
    var dg = el("button", "rtdodge"); dg.append(el("b", "", "Dodge"), el("small", "", "Evade blows"), el("i", "rtcd"));
    dg.addEventListener("pointerdown", function (e) { e.preventDefault(); rtDodge(); });
    box.append(atk, dg);
    ids.forEach(function (id) {
      var x = rtSkill(id), b = el("button", "rtsk"); b._id = id;
      b.append(el("b", "", x.name), el("small", "", (x.sp || 0) + " SP"), el("i", "rtcd"));
      b.onclick = function () { if (!rtUse(m, id, x)) rtFloat(m, (m.cds[id] || 0) > RT.t ? "Recharging" : "Not enough SP", "miss"); };
      box.append(b);
    });
  }
  var dgb = box.querySelector(".rtdodge"); if (dgb) { var dl = Math.max(0, (m.dodgeCd || 0) - RT.t); dgb.querySelector(".rtcd").style.height = (dl / 1.6 * 100) + "%"; dgb.classList.toggle("ready", dl <= 0); }
  [].forEach.call(box.querySelectorAll(".rtsk"), function (b) {
    var x = rtSkill(b._id), left = Math.max(0, (m.cds[b._id] || 0) - RT.t), full = rtCd(x);
    b.querySelector(".rtcd").style.height = (left / full * 100) + "%";
    b.classList.toggle("ready", rtReady(m, b._id, x)); b.classList.toggle("nosp", (m.u.sp || 0) < (x.sp || 0));
    var lack = (m.u.sp || 0) < (x.sp || 0), sm = b.querySelector("small"), t = (lack ? "½ · " : "") + (x.sp || 0) + " SP"; // v0.74: short of SP runs tired (tired.js)
    if (sm && sm.textContent !== t) sm.textContent = t;
  });
}

// ---------- the end: back to the usual battle result ----------
function rtFinish(won, ran) {
  if (!RT.on) return;
  RT.on = false; RT.over = true;
  RT.units.forEach(function (m) { if (m.aoe && m.aoe.el) m.aoe.el.remove(); });
  if (won) B.foes.forEach(function (f) { f.hp = 0; });
  B.party.forEach(function (u) { delete u.rt; });
  B.foes.forEach(function (u) { delete u.rt; });
  $("rtb").classList.add("done"); // it stays behind the result card
  $("battle").classList.add("rtend");
  B.over = true;
  try { bdraw(); } catch (e) {}
  battleEnd(!!won, !!ran);
}

// when the result card is closed, the battle field goes with it
setInterval(function () {
  var r = $("rtb"), b = $("battle");
  if (r && !r.hidden && !RT.on && b && b.hidden) { r.hidden = true; r.classList.remove("done"); b.classList.remove("rtend"); }
}, 200);
