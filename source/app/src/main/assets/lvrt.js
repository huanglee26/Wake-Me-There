"use strict";
/* v0.79: friend duels in real time, on the same rules as dungeon battles (rtbattle.js, rtskills.js): move, attack, dodge,
   skills on cooldowns, Ultimates. They used to run on an old turn system of their own (live.js lvApply).
   The host's phone runs the duel. The host's hero and pet are the "hero" side there; the friend's are the "foe" side,
   steered by the friend's inputs. While the friend's fighters act, the sides are swapped for a moment, so every rule
   written for heroes (skills, healing, Ultimates, combos) works for them too.
   The friend's phone shows the same duel from its own side (its fighters on the left) and sends its stick and buttons.
   Room keys: rt (the start: fighters and their order), s (host: the duel as it runs), i/<uid> (friend: inputs), left/<uid>.
   Each phone pays its own player (Hero.java "live", kind pvp). A duel lasts at most three minutes. */
var LVR = {on: false};
var LVR_MAX = 180;

function lvrPath(sub) { return "rooms/" + LVR.rid + (sub ? "/" + sub : ""); }
function lvrNet(op, sub, data, cb) { lvNet(op, lvrPath(sub), data, cb || null, true); }
function lvrKey(u) { return (u.owner || "") + ":" + (u.pet ? "p" : "h"); }
/** Fighters for the duel from a lobby entry: full HP and SP, everything a real-time battle needs. */
function lvrUnits(list, owner) {
  return (list || []).map(function (u) {
    var x = Object.assign({}, u, {owner: owner, buff: {}, st: {}, bp: 1, lim: 0, known: {}, weak: [], sh: 0, msh: 0, broken: 0});
    x.hp = x.mhp; x.sp = x.msp || 0; if (!x.skills) x.skills = [];
    delete x.side; return x;
  });
}
function lvrMine(m) { return m && m.u && m.u.owner === LVR.me; }
function lvrPeer(m) { return m && m.u && LVR.on && m.u.owner === LVR.peer; }
function lvrHero(owner) { return (RT.units || []).filter(function (m) { return m.u.owner === owner && !m.u.pet; })[0]; }

// ---------- the sides, swapped while the friend's fighters act on the host's phone ----------
function lvrSwap() { RT.units.forEach(function (o) { o.side = o.side === "foe" ? "hero" : "foe"; }); LVR.swapped = !LVR.swapped; }
function lvrAs(m, fn) {
  if (!(LVR.on && LVR.host && lvrPeer(m)) || LVR.swapped) return fn();
  var s = {ctl: RT.ctl, stick: RT.stick, hold: RT.atkHold, tap: RT.atkTap, auto: RT.auto}, gi = LVR.gin || {}, hero = !m.u.pet;
  lvrSwap();
  if (hero) { RT.ctl = m; RT.stick = Math.hypot(gi.sx || 0, gi.sy || 0) > .2 ? {x: gi.sx, y: gi.sy} : null; RT.atkHold = !!gi.a; RT.atkTap = false; RT.auto = !!gi.au; }
  else RT.ctl = LVR.gm || null;
  try { return fn(); } finally { lvrSwap(); RT.ctl = s.ctl; RT.stick = s.stick; RT.atkHold = s.hold; RT.atkTap = s.tap; RT.auto = s.auto; }
}

// ---------- starting ----------
/** Builds the battle object and opens the real-time field. mine: your fighters (left), theirs: the other player's. */
function lvrBattle(mine, theirs) {
  B = {fight: {foes: [], area: "wild", how: "pvp"}, party: mine, foes: theirs.map(function (u, i) { u.i = i; return u; }),
    used: {}, stolen: 0, sealed: [], round: 0, queue: [], boost: 0, over: false, rt: true, pvp: true};
  LVR.starting = true;
  try { rtStart(); } finally { LVR.starting = false; }
  RT.units.forEach(function (m) { m.enter = 0; if (m.x0 != null) m.x = m.x0; m.u.sp = m.u.msp || 0; });
  RT.boss = RT.units.filter(function (m) { return m.side === "foe" && !m.u.pet; })[0] || null; // the rival's name and health along the top (and the boss music)
  try { rtBossBar(); } catch (e) {}
  $("rtwave").textContent = "Duel";
  rtBanner("Duel!", 1200);
  var fl = $("rtflee"); LVR.fleeWas = fl.onclick; fl.textContent = "Yield"; fl.dataset.sure = "";
  fl.onclick = function () {
    if (!this.dataset.sure) { this.dataset.sure = 1; this.textContent = "Yield?"; var b = this; setTimeout(function () { b.dataset.sure = ""; b.textContent = "Yield"; }, 2500); return; }
    lvrYield();
  };
  LVR.t0 = Date.now();
  lvrWatch();
}
/** The host presses Start in the duel lobby. */
function lvrHostStart() {
  var room = LV.room, lobby = room.lobby || {}, guest = Object.keys(lobby).filter(function (u) { return u !== room.host; })[0];
  if (!guest) return toast("Waiting for friends to join");
  clearTimeout(LV.timer); LV.timer = 0;
  LVR = {on: true, host: true, rid: LV.rid, me: LV.me, peer: guest, myName: lobby[room.host].name, peerName: lobby[guest].name || "Your friend", bet: room.bet || 0,
    sq: 0, ev: [], evN: 0, did: {d: 0, sk: 0, u: 0}, gin: {}, room: {}};
  var a = lvrUnits(lobby[room.host].units, room.host), b = lvrUnits(lobby[guest].units, guest);
  lvrBattle(a, b);
  LVR.gm = lvrHero(guest);
  LVR.st = {v: 1, rt: true, at: Date.now()}; LV.st = null;
  lvrNet("put", "rt", {id: Date.now(), a: a, b: b, order: RT.units.map(function (m) { return lvrKey(m.u); }), host: LV.me, at: Date.now()});
}
/** The friend: the host started the duel. */
function lvrGuestStart(rt) {
  clearTimeout(LV.timer); LV.timer = 0;
  var room = LV.room || {}, lobby = room.lobby || {};
  LVR = {on: true, host: false, rid: LV.rid, me: LV.me, peer: rt.host, myName: (lobby[LV.me] || {}).name, peerName: (lobby[rt.host] || {}).name || "Your rival", bet: room.bet || 0,
    inp: {sx: 0, sy: 0, a: 0, au: 0, f: -1, d: 0, sk: null, u: 0}, snap: null, evSeen: 0, room: {}, rtId: rt.id};
  lvrBattle(lvrUnits(rt.b, LV.me), lvrUnits(rt.a, rt.host));
  // the host's unit order, mapped to the units on this phone
  var byKey = {}; RT.units.forEach(function (m) { byKey[lvrKey(m.u)] = m; });
  LVR.map = (rt.order || []).map(function (k) { return byKey[k] || null; });
  LVR.back = function (m) { return LVR.map.indexOf(m); };
  LVR.lastSnap = Date.now();
}

// ---------- watching the room ----------
function lvrWatch() {
  LVR.room = {};
  var live = false; try { live = !window.CD_POLL && !!(window.Phone && typeof Phone.liveWatch === "function"); } catch (e) {}
  if (live) { try { Phone.liveWatch(lvrPath()); } catch (e) { live = false; } }
  if (!live) LVR.poll = setInterval(function () {
    if (LVR.on && !LVR.reading) { LVR.reading = true; lvNet("get", lvrPath(), null, function (d) { LVR.reading = false; if (d && LVR.on) { LVR.room = d; lvrSync(); } }, true); }
  }, 200);
}
function lvrUnwatch() { clearInterval(LVR.poll); LVR.poll = 0; try { if (window.Phone && Phone.liveWatch) Phone.liveWatch(""); } catch (e) {} }
(function () {
  var _ev = App.liveEvent;
  App.liveEvent = function (x) {
    if (!LVR.on) return _ev ? _ev.apply(this, arguments) : undefined;
    if (!x || !x.d) return;
    var parts = String(x.d.path || "/").split("/").filter(Boolean), data = x.d.data;
    if (!parts.length) { if (x.ev === "put") LVR.room = data || {}; else Object.keys(data || {}).forEach(function (k) { LVR.room[k] = data[k]; }); return lvrSync(); }
    var node = LVR.room; for (var i = 0; i < parts.length - 1; i++) { if (!node[parts[i]] || typeof node[parts[i]] !== "object") node[parts[i]] = {}; node = node[parts[i]]; }
    var last = parts[parts.length - 1];
    if (x.ev === "put") { if (data === null) delete node[last]; else node[last] = data; }
    else { if (!node[last] || typeof node[last] !== "object") node[last] = {}; Object.keys(data || {}).forEach(function (k) { if (data[k] === null) delete node[last][k]; else node[last][k] = data[k]; }); }
    lvrSync();
  };
})();
function lvrSync() {
  var r = LVR.room || {};
  if (LVR.done) return;
  if (r.left && r.left[LVR.peer] && RT.on && !RT.over) { // the other player yielded or left
    if (LVR.host) lvrEndNow(LVR.me, LVR.peerName + " yields!");
    else lvrGuestOver({over: LVR.me}, LVR.peerName + " left the duel");
    return;
  }
  if (LVR.host) { var ip = r.i && r.i[LVR.peer]; if (ip) LVR.gin = ip; }
  else if (r.s && r.s.q > ((LVR.snap && LVR.snap.q) || 0)) { LVR.snap = r.s; LVR.lastSnap = Date.now(); lvrGuestSnap(r.s); }
}

// ---------- the host: the friend's moves, the record of what happens, the end ----------
(function () {
  // a fighter of the friend's acts with the sides swapped (hero rules), steered by the friend's stick and buttons
  var _foe = rtFoe;
  rtFoe = function (m, dt, team) {
    if (!(LVR.on && LVR.host && lvrPeer(m))) return _foe.apply(this, arguments);
    return lvrAs(m, function () {
      var foes = rtAlive(RT.units.filter(function (o) { return o.side === "foe" && !(o.enter > 0); })), mates = rtAlive(RT.units.filter(function (o) { return o.side === "hero"; }));
      var gi = LVR.gin || {};
      if (!m.u.pet && gi.f >= 0 && RT.units[gi.f] && RT.units[gi.f].u.hp > 0 && RT.units[gi.f].side === "foe") m.focus = RT.units[gi.f];
      return rtAlly(m, dt, foes, mates);
    });
  };
  var _st = rtStatus;
  rtStatus = function (m) { var a = arguments, me = this; return lvrAs(m, function () { return _st.apply(me, a); }); };
  var _hit = rtHit;
  rtHit = function (m, t, x, type) {
    if (!(LVR.on && LVR.host)) return _hit.apply(this, arguments);
    var me = this, a = arguments, hp0 = t && t.u ? t.u.hp : 0;
    var r = lvrPeer(m) ? lvrAs(m, function () { return _hit.apply(me, a); }) : _hit.apply(this, arguments);
    if (lvrPeer(t) && !lvrPeer(m) && !LVR.swapped) { var d = hp0 - t.u.hp; if (d > 0 && typeof rtxLim === "function") rtxLim(t.u, d / Math.max(1, t.u.mhp) * 60); } // being hit fills the gauge, as it does for heroes
    return r;
  };
  var _fl = rtFloat;
  rtFloat = function (m, txt, cls) {
    if (LVR.on && LVR.host && RT.on) lvrRec({i: RT.units.indexOf(m), s: String(txt), c: cls || ""});
    if (LVR.on && LVR.host && txt === "Evaded" && lvrPeer(m) && !LVR.swapped) { var me = this, a = arguments; return lvrAs(m, function () { return _fl.apply(me, a); }); }
    return _fl.apply(this, arguments);
  };
  if (typeof actPlay === "function") {
    var _ap = actPlay;
    actPlay = function (m, a, ms, h) { if (LVR.on && LVR.host && RT.on && RT.units) lvrRec({i: RT.units.indexOf(m), a: a, ms: ms || 360, h: h ? 1 : 0}); return _ap.apply(this, arguments); };
  }
  var _sh = rtShot;
  rtShot = function (m, t, kind) { if (LVR.on && LVR.host && RT.on) lvrRec({i: RT.units.indexOf(m), j: RT.units.indexOf(t), sh: kind || "orb"}); return _sh.apply(this, arguments); };
  var _bn = rtBanner;
  rtBanner = function (t, ms) { if (LVR.on && LVR.host && RT.on && !LVR.starting) lvrRec({i: 0, b: t, ms: ms || 1200}); return _bn.apply(this, arguments); };
  var _an = rtAnim;
  rtAnim = function (m, k) { if (LVR.on && LVR.host && RT.on) lvrRec({i: RT.units.indexOf(m), an: k}); return _an.apply(this, arguments); };

  var _tk = rtTick;
  rtTick = function (dt) {
    if (LVR.on && !LVR.host) return lvrPuppet(dt);
    if (LVR.on && LVR.host && RT.on && !RT.over) {
      var gm = LVR.gm, gi = LVR.gin || {};
      if (gm && gm.u.hp > 0) { // the friend's dodge, skills and Ultimate
        if ((gi.d || 0) > LVR.did.d) { LVR.did.d = gi.d; lvrAs(gm, function () { rtDodge(); }); }
        if (gi.sk && gi.sk[1] > LVR.did.sk) { LVR.did.sk = gi.sk[1]; var x = rtSkill(gi.sk[0]); if (x && (gm.u.skills || []).indexOf(gi.sk[0]) >= 0) lvrAs(gm, function () { rtUse(gm, gi.sk[0], x); }); }
        if ((gi.u || 0) > LVR.did.u) { LVR.did.u = gi.u; try { var ux = typeof rtxUlt === "function" && rtxUlt(gm.u); if (ux && (gm.u.lim || 0) >= 100) lvrAs(gm, function () { rtxUnleash(gm, ux); }); } catch (e) {} }
      }
      // the duel ends when a hero falls, or after three minutes (more health left wins)
      var hh = lvrHero(LVR.me), late = (Date.now() - LVR.t0) / 1000 > LVR_MAX;
      if (hh && gm && (hh.u.hp <= 0 || gm.u.hp <= 0 || late)) {
        var mineWins = late ? hh.u.hp / hh.u.mhp >= gm.u.hp / gm.u.mhp : hh.u.hp > 0;
        lvrEndNow(mineWins ? LVR.me : LVR.peer, (late ? "Time! " : "") + (mineWins ? LVR.myName || "You" : LVR.peerName) + " wins the duel!");
      }
    }
    return _tk.apply(this, arguments);
  };
  var _fin = rtFinish;
  rtFinish = function (won, ran) {
    if (!LVR.on) return _fin.apply(this, arguments);
    if (!RT.on) return;
    RT.on = false; RT.over = true;
    RT.units.forEach(function (m) { if (m.aoe && m.aoe.el) m.aoe.el.remove(); });
    if (B) B.over = true;
    $("rtb").classList.add("done"); $("battle").classList.add("rtend"); // the field stays behind the result card, the lobby does not
    lvrResult(LVR.winner === LVR.me);
  };
})();
function lvrRec(o) { if (!LVR.on || !LVR.host || o.i < 0) return; o.n = ++LVR.evN; LVR.ev.push(o); if (LVR.ev.length > 40) LVR.ev.shift(); }
/** The host decides the winner; the friend's phone hears it in the next snapshot. */
function lvrEndNow(winner, text) {
  if (RT.over) return;
  LVR.winner = winner; RT.over = true;
  rtBanner(text, 1800);
  lvrSnap(winner);
  RT.endAt = RT.t + 1.6; RT.endFn = function () { rtFinish(winner === LVR.me); };
}
function lvrSnap(over) {
  if (!LVR.on || !LVR.host) return;
  var u = RT.units.map(function (m) { return [+(m.x / RT.W).toFixed(4), +(m.y / RT.H).toFixed(4), Math.round(m.u.hp), Math.round(m.u.mhp), Math.round(m.u.sp || 0), m.face < 0 ? -1 : 1, m.moving ? 1 : 0, Math.round(m.u.lim || 0), m.stun > RT.t ? 1 : 0, m.inv > RT.t ? 1 : 0]; });
  lvrNet("put", "s", {q: ++LVR.sq, u: u, ev: LVR.ev.slice(-30), over: over || 0, t: Math.round((Date.now() - LVR.t0) / 1000), at: Date.now()});
}
setInterval(function () { if (LVR.on && LVR.host && window.RT && RT.on && !RT.over) lvrSnap(0); }, 160);

// ---------- the friend's phone: the duel as the host runs it, seen from its own side ----------
function lvrGuestSnap(s) {
  if (!RT.on) return;
  (s.ev || []).forEach(function (v) { if (v.n > LVR.evSeen) { LVR.evSeen = v.n; lvrPlay(v); } });
  if (s.over && !LVR.overSeen) { LVR.overSeen = true; lvrGuestOver(s); }
}
function lvrPlay(v) {
  var m = LVR.map[v.i]; if (!m) return;
  try {
    if (v.s != null) rtFloat(m, v.s, v.c);
    if (v.a && typeof actPlay === "function") actPlay(m, v.a, v.ms, v.h);
    if (v.an) rtAnim(m, v.an);
    if (v.sh && LVR.map[v.j]) rtShot(m, LVR.map[v.j], v.sh, function () {});
    if (v.b) rtBanner(v.b, v.ms);
  } catch (e) {}
}
/** Each frame on the friend's phone: everyone moves to where the host says, mirrored left to right. */
function lvrPuppet(dt) {
  RT.t += dt;
  var s = LVR.snap;
  if (s && RT.on) {
    var k = Math.min(1, dt * 12);
    s.u.forEach(function (q, i) {
      var m = LVR.map[i]; if (!m) return;
      var tx = (1 - q[0]) * RT.W, ty = q[1] * RT.H, was = m.u.hp;
      m.x += (tx - m.x) * k; m.y += (ty - m.y) * k; m.u.hp = q[2]; m.u.mhp = q[3]; m.u.sp = q[4]; m.face = -q[5]; m.moving = !!q[6]; m.u.lim = q[7];
      m.stun = q[8] ? RT.t + .3 : 0; m.inv = q[9] ? RT.t + .2 : 0;
      if (was > 0 && q[2] <= 0) { try { rtKo(m); } catch (e) {} }
      if (was <= 0 && q[2] > 0) { m.dying = 0; m.gone = false; m.el.classList.remove("dead"); }
      if (m.dying > 0) m.dying -= dt;
    });
  }
  if (RT.over && RT.endAt && RT.t > RT.endAt) { RT.endAt = 0; RT.endFn(); }
  if (RT.on && !RT.over && Date.now() - (LVR.lastSnap || Date.now()) > 10000) lvrGuestOver({over: "lost"}, "The connection to " + LVR.peerName + " was lost");
  try { rtCam(dt); } catch (e) {}
  if (Math.floor(RT.t * 4) !== RT.hud) { RT.hud = Math.floor(RT.t * 4); try { rtPartyBars(); rtSkills(); rtBossBar(); } catch (e) {} }
  rtDraw();
}
function lvrGuestOver(s, text) {
  if (RT.over && LVR.winner !== undefined) return;
  LVR.winner = s.over === "lost" ? null : s.over; RT.over = true;
  if (text) rtBanner(text, 1800);
  RT.endAt = RT.t + 1.4; RT.endFn = function () { rtFinish(LVR.winner === LVR.me); };
}
(function () {
  // the friend's buttons go to the host
  var _dg = rtDodge;
  rtDodge = function () {
    if (LVR.on && !LVR.host) { var m = RT.ctl; if (!m || m.u.hp <= 0 || RT.over) return; if ((m.dodgeCd || 0) > RT.t) return rtFloat(m, "Recharging", "miss"); m.dodgeCd = RT.t + 1.6; LVR.inp.d++; lvrInput(true); if (typeof actPlay === "function") actPlay(m, "dodge", 280); rtReplay(m.el, "dodge"); return; }
    return _dg.apply(this, arguments);
  };
  var _us = rtUse;
  rtUse = function (m, id, x) {
    if (LVR.on && !LVR.host) {
      if (m !== RT.ctl || !rtReady(m, id, x) || RT.over) return false;
      m.cds[id] = RT.t + rtCd(x); LVR.inp.sk = [id, ((LVR.inp.sk || [0, 0])[1] || 0) + 1]; lvrInput(true); return true;
    }
    return _us.apply(this, arguments);
  };
  if (typeof rtxUnleash === "function") { var _ux = rtxUnleash; rtxUnleash = function (m) { if (LVR.on && !LVR.host) { if (!RT.over) { LVR.inp.u++; lvrInput(true); } return; } return _ux.apply(this, arguments); }; }
})();
function lvrInput(now) {
  if (!LVR.on || LVR.host || !RT.on) return;
  var s = RT.stick, i = LVR.inp;
  i.sx = s ? -(+s.x.toFixed(2)) : 0; i.sy = s ? +s.y.toFixed(2) : 0; // the host sees the field mirrored
  i.a = RT.atkHold || RT.atkTap ? 1 : 0; i.au = RT.auto ? 1 : 0;
  i.f = RT.ctl && RT.ctl.focus ? LVR.back(RT.ctl.focus) : -1;
  var key = JSON.stringify(i);
  if (!now && key === LVR.lastIn && Date.now() - (LVR.lastInAt || 0) < 1500) return;
  LVR.lastIn = key; LVR.lastInAt = Date.now(); RT.atkTap = false;
  lvrNet("put", "i/" + LVR.me, Object.assign({at: Date.now()}, i));
}
setInterval(function () { if (LVR.on && !LVR.host && window.RT && RT.on) lvrInput(false); }, 100);

// ---------- the end: each phone pays its own player ----------
function lvrYield() {
  if (!LVR.on || RT.over) return;
  lvrNet("put", "left/" + LVR.me, Date.now());
  if (LVR.host) lvrEndNow(LVR.peer, (LVR.myName || "The host") + " yields. " + LVR.peerName + " wins the duel!");
  else { LVR.winner = LVR.peer; RT.over = true; rtBanner("You yield", 1200); RT.endAt = RT.t + 1; RT.endFn = function () { rtFinish(false); }; }
}
function lvrResult(won) {
  if (LVR.done) return; LVR.done = true;
  var res = {};
  if (LVR.winner) { var r = gcall("live", {kind: "pvp", won: won, bet: LVR.bet || 0}); res = (r && r.result) || {}; }
  var old = document.querySelector(".lvrend"); if (old) old.remove();
  var box = el("div", "dexcard lvrend"), g = el("div", "gcard");
  g.append(el("h3", "", !LVR.winner ? "The duel was cut short" : won ? "You win the duel!" : "You lost the duel"));
  if (LVR.winner) g.append(el("p", "", (res.bet ? (won ? "+" : "−") + res.bet + " Lumens · " : "") + "Record: " + ((res.pvp || {}).w || 0) + " wins, " + ((res.pvp || {}).l || 0) + " losses"));
  else g.append(el("p", "sub", "No winner, no loser: nothing changes."));
  var ok = btn("Continue", lvrClose); ok.className = "gbig"; g.append(ok);
  box.append(g); document.body.append(box);
}
function lvrClose() {
  var e = document.querySelector(".lvrend"); if (e) e.remove();
  lvrUnwatch();
  var fl = $("rtflee"); if (fl) { fl.onclick = LVR.fleeWas || fl.onclick; fl.textContent = "Flee"; fl.dataset.sure = ""; }
  if (LVR.host && LVR.rid) lvrNet("put", "left/" + LVR.me, Date.now());
  LVR = {on: false};
  RT.on = false;
  var r = $("rtb"); if (r) { r.hidden = true; r.classList.remove("done"); }
  $("battle").classList.remove("rtend");
  lvClose();
}

// ---------- hooks into the lobby (live.js) ----------
(function () {
  var _start = lvStart;
  lvStart = function () { if (LV.room && LV.room.kind === "pvp") return lvrHostStart(); return _start.apply(this, arguments); };
  var _poll = lvPoll;
  lvPoll = function () { if (LVR.on) return; return _poll.apply(this, arguments); }; // the duel watches the room itself
  var _open = lvOpen;
  lvOpen = function () { LV.gameWas = !$("game").hidden; return _open.apply(this, arguments); };
  var _close = lvClose;
  lvClose = function () { var r = _close.apply(this, arguments); if (LV.gameWas && !(window.WD && WD.on)) { $("game").hidden = false; LV.gameWas = false; } return r; };
})();
// the friend waits in the lobby until the host starts
setInterval(function () {
  if (LVR.on || !LV.rid || LV.host || LV.kind !== "pvp" || !LV.room || !LV.room.rt) return;
  if (Date.now() - (LV.room.rt.at || 0) > 120000) return;
  try { lvrGuestStart(LV.room.rt); } catch (e) { console.error("duel start", e); }
}, 300);
// a fighter of another player on the far side: drawn as a hero, not as a monster
(function () {
  var _u = rtUnit;
  rtUnit = function (u, side, x, y) {
    if (!(B && B.pvp && side === "foe" && !u.mon)) return _u.apply(this, arguments);
    var m = _u.call(this, u, "hero", x, y);
    m.side = "foe"; m.face = -1; m.el.classList.remove("hero"); m.el.classList.add("foe", "pvpfoe");
    return m;
  };
})();
