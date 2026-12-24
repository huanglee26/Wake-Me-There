"use strict";
/* v0.62: co-op dungeons. Two friends within 150 m explore one dungeon together; recruits fill the other party slots.
   The host's phone owns the monsters and runs every battle; the guest's phone builds the same floors from the same seed,
   shows the host's monsters and battles, and sends its own hero's moves. Chests, keys, springs and shrines are personal
   (each opens their own); the stairs take both players down; each player's own game pays their own rewards.
   The room lives on the friend server at rooms/<rid>: lobby/<uid>, run, p/<uid> (where each one stands), fl (floor),
   m (host: monsters), req/<uid> (guest: fight this one), b (host: a battle starts), s (host: the battle as it runs),
   i/<uid> (guest: stick, attack, dodge, skill, ultimate), left/<uid>. Phones watch the room with App.liveEvent
   (Phone.liveWatch streams changes); without it they read it five times a second. */
var CD = {on: false};

function cdNet(op, path, data, cb) { lvNet(op, path, data, cb || null, true); }
function cdPath(sub) { return "rooms/" + CD.rid + (sub ? "/" + sub : ""); }
function cdClean(x) { return JSON.parse(JSON.stringify(x, function (k, v) { return k === "rt" || k === "el" || k === "cv" ? undefined : v; })); }

// ---------- watching the room ----------
function cdWatch() {
  CD.room = {};
  var live = false; try { live = !window.CD_POLL && !!(window.Phone && typeof Phone.liveWatch === "function"); } catch (e) {}
  if (live) { try { Phone.liveWatch(cdPath()); } catch (e) { live = false; } }
  if (!live) CD.poll = setInterval(function () { if (CD.on && !CD.reading) { CD.reading = true; lvNet("get", cdPath(), null, function (d) { CD.reading = false; if (d && CD.on) { CD.room = d; cdSync(); } }, true); } }, 200);
}
function cdUnwatch() { clearInterval(CD.poll); CD.poll = 0; try { if (window.Phone && Phone.liveWatch) Phone.liveWatch(""); } catch (e) {} }
/** A change pushed by the friend server: {ev: "put"|"patch", d: {path, data}} under the watched room. */
App.liveEvent = function (x) {
  if (!CD.on || !x || !x.d) return;
  var parts = String(x.d.path || "/").split("/").filter(Boolean), data = x.d.data;
  if (!parts.length) { if (x.ev === "put") CD.room = data || {}; else Object.keys(data || {}).forEach(function (k) { CD.room[k] = data[k]; }); return cdSync(); }
  var node = CD.room; for (var i = 0; i < parts.length - 1; i++) { if (!node[parts[i]] || typeof node[parts[i]] !== "object") node[parts[i]] = {}; node = node[parts[i]]; }
  var last = parts[parts.length - 1];
  if (x.ev === "put") { if (data === null) delete node[last]; else node[last] = data; }
  else { if (!node[last] || typeof node[last] !== "object") node[last] = {}; Object.keys(data || {}).forEach(function (k) { if (data[k] === null) delete node[last][k]; else node[last][k] = data[k]; }); }
  cdSync();
};

// ---------- starting and joining ----------
/** The host: opens a dungeon with a Dungeon Key and invites the friend. */
function cdHost(f) {
  if ((((G.st.hero && G.st.hero.items) || G.st.items || {}).i_dkey || 0) <= 0) return toast("You need a Dungeon Key");
  lvMe(function (me) {
    if (!me) return toast("Connect to your friend server first");
    dungeonStart({key: true, go: true});
    if (!DG.on || !DG.run) return;
    var rid = me.slice(0, 12) + "_d" + Date.now().toString(36), members = {}, lobby = {};
    members[me] = true; members[f.uid] = true;
    lobby[me] = {name: G.st.hero.name || "Hero", unit: lvMine()[0], at: Date.now()};
    var run = {theme: DG.run.theme, rar: DG.run.rar || 0, lv: DG.run.lv, seed: DG.run.seed, mons: DG.run.mons || null, bossId: DG.run.bossId || ""};
    var room = {host: me, at: Date.now(), kind: "dungeon", members: members, lobby: lobby, run: run, fl: 1};
    lvNet("put", "rooms/" + rid, room, function (d, ok) {
      if (!ok) return dgMsg("Your friend server needs the newest rules for co-op");
      lvNet("put", "invites/" + f.uid + "/" + me, {rid: rid, at: Date.now(), kind: "dungeon", what: "a dungeon", name: G.st.hero.name || "A friend"});
      cdBegin({host: true, rid: rid, me: me, peer: f.uid, peerName: f.name || "your friend"});
      dgMsg("Waiting for " + CD.peerName + " to join…");
    });
  });
}
/** The guest: joins the room and walks into the same dungeon. */
function cdJoin(from, iv) {
  lvMe(function (me) {
    lvNet("get", "rooms/" + iv.rid, null, function (room) {
      lvNet("delete", "invites/" + me + "/" + from);
      if (!room || !room.run) return toast("That dungeon is closed");
      gstate();
      lvNet("put", "rooms/" + iv.rid + "/lobby/" + me, {name: G.st.hero.name || "Hero", unit: lvMine()[0], at: Date.now()}, function (d, ok) {
        if (!ok) return toast("That dungeon is closed");
        dungeonStart({join: room.run, go: true});
        if (!DG.on) return;
        cdBegin({host: false, rid: iv.rid, me: me, peer: room.host, peerName: (room.lobby && room.lobby[room.host] && room.lobby[room.host].name) || iv.name || "your friend"});
        if ((room.fl || 1) > 1) cdFloorTo(room.fl);
        dgMsg("You join " + CD.peerName + " in " + dgName());
      });
    });
  });
}
function cdBegin(o) {
  CD = Object.assign({on: true, room: {}, pal: {fx: DG.fx, fy: DG.fy, tx: DG.fx, ty: DG.fy, face: "down", fl: 1, at: 0}, ev: [], evN: 0, evSeen: 0, bid: 0, bSeen: 0, sq: 0,
    inp: {sx: 0, sy: 0, a: 0, au: 0, d: 0, sk: null, u: 0, f: -1}, did: {d: 0, sk: 0, u: 0}, reqN: 0, reqSeen: 0, mons: {}, lastP: "", lastPAt: 0}, o);
  cdWatch(); dgDraw();
}
/** Co-op ends (someone left, or the run is over): the dungeon goes on alone. */
function cdEnd(msg) {
  if (!CD.on) return;
  if (CD.rid) cdNet("put", cdPath("left/" + CD.me), Date.now());
  cdUnwatch(); var was = CD; CD = {on: false};
  if (window.RT && RT.puppet) { RT.puppet = false; }
  if (was.host && was.rid) { var rid = was.rid; setTimeout(function () { lvNet("delete", "rooms/" + rid, null, null, true); }, 30000); }
  if (msg) { try { dgMsg(msg); } catch (e) { toast(msg); } }
  try { dgDraw(); } catch (e) {}
}

// ---------- keeping in step ----------
function cdSync() {
  var r = CD.room || {};
  if (r.left && r.left[CD.peer]) return cdEnd(CD.peerName + " left the dungeon.");
  var lp = r.lobby && r.lobby[CD.peer];
  if (lp && !CD.peerUnit) { CD.peerUnit = lp.unit; CD.peerName = lp.name || CD.peerName; if (CD.host) dgMsg(CD.peerName + " joins you!"); dgDraw(); }
  var p = r.p && r.p[CD.peer];
  if (p && p.at !== CD.pal.at) { CD.pal.at = p.at; CD.pal.tx = p.x; CD.pal.ty = p.y; CD.pal.fl = p.fl; if (p.f && p.f !== CD.pal.face) { CD.pal.face = p.f; if (CD.palCv) { CD.palCv._d = SRW_DIR[p.f]; srwDraw(CD.palCv); } } CD.pal.mv = performance.now(); }
  if ((r.fl || 1) > DG.floor && !DG.fighting) cdFloorTo(r.fl);
  if (CD.host) {
    var rq = r.req && r.req[CD.peer];
    if (rq && rq.n > CD.reqSeen) { CD.reqSeen = rq.n; var e = cdEntByK(rq.k); if (e && !DG.fighting && !e.gone && (!rq.fl || rq.fl === DG.floor)) dgFight(e); }
    var ip = r.i && r.i[CD.peer]; if (ip) CD.gin = ip;
  } else {
    if (r.m && r.m.fl === DG.floor) CD.mons = r.m;
    var b = r.b; if (b && b.id > CD.bSeen && b.fl === DG.floor) { CD.bSeen = b.id; cdGuestBattle(b); }
    if (r.s && RT.puppet && r.s.id === CD.bSeen) cdGuestSnap(r.s);
  }
}
function cdEntByK(k) { return DG.ents.filter(function (e) { return e.k === k; })[0]; }
function cdFloorTo(n) { if (n <= DG.floor) return; CD.remoteFloor = true; try { dgFloor(n); } finally { CD.remoteFloor = false; } dgMsg(CD.peerName + " leads the way down · Floor " + n); }

(function () {
  // every monster gets a name from where it was placed, the same on both phones
  var _f = dgFloor;
  dgFloor = function (n) {
    var r = _f.apply(this, arguments);
    DG.ents.forEach(function (e) { if (e.t === "mon" || e.t === "boss") e.k = e.t + e.x + "_" + e.y; });
    if (CD.on) {
      CD.mons = {}; CD.pal.fx = CD.pal.tx = DG.fx; CD.pal.fy = CD.pal.ty = DG.fy;
      if (!CD.remoteFloor && n > 1) cdNet("put", cdPath("fl"), n);
      try { dgDraw(); } catch (e) {}
    }
    return r;
  };
  // your friend walks beside you
  var _d = dgDraw;
  dgDraw = function () {
    _d.apply(this, arguments);
    if (!CD.on || !CD.peerUnit || !$("dgworld")) return;
    var z = DG_PX * DG_S, u = CD.peerUnit, cv = srwCanvas(srwOf(u.look, u.job), CD.pal.face || "down", z * 1.15, true);
    cv.style.width = Math.round(z * .92) + "px"; cv.style.height = Math.round(z * 1.15) + "px"; CD.palCv = cv;
    var d = el("div", "dge dgme dgpal"); d._e = CD.pal; d.style.width = d.style.height = z + "px";
    d.append(cv, el("b", "dgpaln", CD.peerName)); $("dgworld").append(d); dgPlace(d);
    d.hidden = CD.pal.fl !== DG.floor;
  };
  // each frame: send where you are; the host's monsters may chase your friend; the guest shows the host's monsters
  var _t = dgTick;
  dgTick = function (dt, now) {
    if (!CD.on) return _t.apply(this, arguments);
    var before = {};
    DG.ents.forEach(function (e) { if ((e.t === "mon" || e.t === "boss") && !e.gone) before[e.k] = [e.fx, e.fy]; });
    var r = _t.apply(this, arguments);
    var k = Math.min(1, dt * 10);
    CD.pal.fx += (CD.pal.tx - CD.pal.fx) * k; CD.pal.fy += (CD.pal.ty - CD.pal.fy) * k;
    if (CD.palCv && performance.now() - (CD.pal.mv || 0) < 300) srwWalk(CD.palCv, 160);
    var palHere = CD.peerUnit && CD.pal.fl === DG.floor;
    if (CD.host && palHere && !dgPaused()) { // monsters go for whoever is nearer
      DG.ents.forEach(function (e) {
        if (e.gone || (e.t !== "mon" && e.t !== "boss") || !before[e.k] || now < (e.calm || 0)) return;
        var dp = Math.hypot(e.fx - CD.pal.fx, e.fy - CD.pal.fy), dm = Math.hypot(e.fx - DG.fx, e.fy - DG.fy);
        if (dp >= dm || dp > (e.t === "boss" ? 3 : 3.8)) return;
        var b = before[e.k], dx = CD.pal.fx - b[0], dy = CD.pal.fy - b[1], l = Math.hypot(dx, dy) || 1, m = Math.min(l, (e.t === "boss" ? 1.5 : 2.2) * dt);
        e.fx = b[0]; e.fy = b[1];
        if (dgFreeR(e.fx + dx / l * m, e.fy, .3)) e.fx += dx / l * m;
        if (dgFreeR(e.fx, e.fy + dy / l * m, .3)) e.fy += dy / l * m;
        e.flip = dx < 0; e.chase = true; e.x = Math.floor(e.fx); e.y = Math.floor(e.fy);
        if (dp < .78 && !DG.fighting) dgFight(e);
      });
    }
    if (!CD.host && CD.mons && CD.mons.l) { // the guest sees the host's monsters where they are
      var seen = {};
      CD.mons.l.forEach(function (q) { seen[q[0]] = q; });
      DG.ents.forEach(function (e) {
        if (e.t !== "mon" && e.t !== "boss") return;
        var q = seen[e.k];
        if (!q) { if (!e.gone && CD.mons.l.length >= 0 && !DG.fighting) { e.gone = true; dgDraw(); } return; }
        var b = before[e.k] || [e.fx, e.fy];
        e.fx = b[0] + (q[1] - b[0]) * Math.min(1, dt * 8); e.fy = b[1] + (q[2] - b[1]) * Math.min(1, dt * 8); e.chase = !!q[3]; e.flip = !!q[4];
        e.x = Math.floor(e.fx); e.y = Math.floor(e.fy);
      });
    }
    var tnow = Date.now(), pk = DG.fx.toFixed(2) + "," + DG.fy.toFixed(2) + "," + DG.floor + "," + (DG.face || "");
    if (tnow - CD.lastPAt > 180 && (pk !== CD.lastP || tnow - CD.lastPAt > 2500)) {
      CD.lastP = pk; CD.lastPAt = tnow;
      cdNet("put", cdPath("p/" + CD.me), {x: +DG.fx.toFixed(2), y: +DG.fy.toFixed(2), fl: DG.floor, f: DG.face || "down", at: tnow});
    }
    if (CD.host && (!CD.mAt || tnow - CD.mAt > 240)) {
      CD.mAt = tnow;
      var l = DG.ents.filter(function (e) { return (e.t === "mon" || e.t === "boss") && !e.gone; }).map(function (e) { return [e.k, +e.fx.toFixed(2), +e.fy.toFixed(2), e.chase ? 1 : 0, e.flip ? 1 : 0]; });
      cdNet("put", cdPath("m"), {fl: DG.floor, l: l, at: tnow});
    }
    [].forEach.call(document.querySelectorAll("#dgworld .dgpal"), function (d) { d.hidden = CD.pal.fl !== DG.floor; });
    return r;
  };
  // the guest touching a monster asks the host to start the fight
  var _fi = dgFight;
  dgFight = function (e) {
    if (CD.on && !CD.host) {
      if (!CD.reqAt || Date.now() - CD.reqAt > 1200) { CD.reqAt = Date.now(); CD.reqN++; cdNet("put", cdPath("req/" + CD.me), {k: e.k, n: CD.reqN, fl: DG.floor, at: Date.now()}); }
      e.calm = performance.now() + 1500; return;
    }
    return _fi.apply(this, arguments);
  };
  // leaving ends co-op for both
  var _l = dgLeave;
  dgLeave = function () { if (CD.on) cdEnd(); return _l.apply(this, arguments); };
})();

// ---------- battles ----------
(function () {
  var _rs = rtStart;
  rtStart = function () {
    if (CD.on && CD.host && CD.peerUnit && CD.pal.fl === DG.floor && window.B && B.party) { // your friend's hero fights second, recruits fill the rest
      var g = Object.assign({side: "hero", buff: {}, bp: 1, st: {}, lim: 0}, cdClean(CD.peerUnit), {remote: CD.peer, name: CD.peerUnit.name || CD.peerName});
      g.hp = Math.max(1, g.hp || g.mhp);
      B.party.splice(1, 0, g);
    }
    if (CD.on && !CD.host && CD.roster && window.B) { B.party = CD.roster.map(function (u) { return Object.assign({buff: {}}, u); }); CD.roster = null; }
    var r = _rs.apply(this, arguments);
    if (!CD.on || !RT.on) return r;
    if (CD.host) {
      CD.gm = RT.units.filter(function (m) { return m.u.remote === CD.peer; })[0] || null;
      if (CD.gm) {
        CD.gm.steer = false; CD.inBattle = true; CD.bid = (CD.bid || 0) + 1; CD.ev = []; CD.did = {d: (CD.gin || {}).d || 0, sk: ((CD.gin || {}).sk || [0, 0])[1] || 0, u: (CD.gin || {}).u || 0};
        var e = DG.fighting;
        cdNet("put", cdPath("b"), {id: CD.bid, fl: DG.floor, k: e && e.k, boss: !!(e && e.t === "boss"), fight: cdClean(B.fight), roster: cdClean(B.party), gi: RT.units.indexOf(CD.gm), at: Date.now()});
      }
    } else if (RT.puppet) {
      RT.ctl = RT.units[CD.gi] || RT.ctl;
      RT.units.forEach(function (m) { m.steer = m === RT.ctl; });
      if ($("rtflee")) $("rtflee").hidden = true;
      try { rtParty(); } catch (x) {}
    }
    return r;
  };
})();
/** The guest: the host started a battle; it plays here as the host runs it. Your own game still pays you for it. */
function cdGuestBattle(b) {
  if (DG.fighting || !b.fight) return;
  var e = cdEntByK(b.k) || {t: b.boss ? "boss" : "mon", x: Math.floor(DG.fx), y: Math.floor(DG.fy), k: b.k};
  var mine = gcall("encounter", {how: "dungeon", boss: !!b.boss, rt: true}); // your own fight, so your game pays you
  var fight = Object.assign({}, b.fight); if (!mine.error && mine.fight) { fight.token = mine.fight.token; G.st = mine; }
  DG.fighting = e; CD.roster = b.roster; CD.gi = b.gi; CD.snap = null; CD.evSeen = 0; CD.inBattle = true;
  RT.puppet = true;
  try { battleStart(fight); } catch (x) { console.error("coop battle", x); RT.puppet = false; }
}
/** The guest: the battle as the host sees it. */
function cdGuestSnap(s) {
  if (!RT.on) return;
  while (s.w > RT.wave && RT.wave + 1 < RT.waves.length) rtNextWave();
  CD.snap = s;
  (s.ev || []).forEach(function (v) { if (v.n > CD.evSeen) { CD.evSeen = v.n; cdPlayEv(v); } });
  if (s.over && !CD.overDone) {
    CD.overDone = true;
    var won = s.over === "w", ran = s.over === "r";
    setTimeout(function () {
      RT.puppet = false; CD.inBattle = false;
      var gi = B.party.filter(function (u) { return u.remote === CD.me; })[0] || B.party[CD.gi]; // your game counts your own hero's HP
      if (gi) { B.party.splice(B.party.indexOf(gi), 1); B.party.unshift(gi); }
      rtFinish(won, ran); CD.overDone = false;
    }, won ? 900 : 300);
  }
}
function cdPlayEv(v) {
  var m = RT.units[v.i]; if (!m) return;
  try {
    if (v.s != null) rtFloat(m, v.s, v.c);
    if (v.a) actPlay(m, v.a, v.ms, v.h);
    if (v.x) { m.el.classList.remove("hitflash"); void m.el.offsetWidth; m.el.classList.add("hitflash"); }
    if (v.sh && RT.units[v.j]) rtShot(m, RT.units[v.j], v.sh, function () {});
    if (v.b) rtBanner(v.b, v.ms);
  } catch (e) {}
}
(function () {
  // the host writes down what everyone should see
  var rec = function (o) { if (CD.on && CD.host && CD.inBattle && RT.on) { o.n = ++CD.evN; CD.ev.push(o); if (CD.ev.length > 40) CD.ev.shift(); } };
  var idx = function (m) { return RT.units.indexOf(m); };
  var _fl = rtFloat; rtFloat = function (m, s, c) { if (!RT.puppet) rec({i: idx(m), s: String(s), c: c || ""}); return _fl.apply(this, arguments); };
  if (typeof actPlay === "function") { var _ap = actPlay; actPlay = function (m, a, ms, h) { if (!RT.puppet && window.RT && RT.units) rec({i: idx(m), a: a, ms: ms || 360, h: h ? 1 : 0}); return _ap.apply(this, arguments); }; }
  var _h = rtHit; rtHit = function (m, t) { if (!RT.puppet) rec({i: idx(t), x: 1}); return _h.apply(this, arguments); };
  var _sh = rtShot; rtShot = function (m, t, kind) { if (!RT.puppet) rec({i: idx(m), j: idx(t), sh: kind || "orb"}); return _sh.apply(this, arguments); };
  var _bn = rtBanner; rtBanner = function (t, ms) { if (!RT.puppet && RT.on) rec({i: 0, b: t, ms: ms || 1200}); return _bn.apply(this, arguments); };
  // the host steers your friend's hero with your friend's moves
  var _al = rtAlly;
  rtAlly = function (m, dt) {
    if (!(CD.on && CD.host && m === CD.gm)) return _al.apply(this, arguments);
    var gi = CD.gin || {}, s = {ctl: RT.ctl, stick: RT.stick, hold: RT.atkHold, tap: RT.atkTap, auto: RT.auto};
    RT.ctl = m; RT.stick = Math.hypot(gi.sx || 0, gi.sy || 0) > .2 ? {x: gi.sx, y: gi.sy} : null; RT.atkHold = !!gi.a; RT.atkTap = false; RT.auto = !!gi.au;
    if (gi.f >= 0 && RT.units[gi.f] && RT.units[gi.f].u.hp > 0) m.focus = RT.units[gi.f];
    try { return _al.apply(this, arguments); } finally { RT.ctl = s.ctl; RT.stick = s.stick; RT.atkHold = s.hold; RT.atkTap = s.tap; RT.auto = s.auto; }
  };
  var _tk = rtTick;
  rtTick = function (dt) {
    if (RT.puppet) return cdPuppetTick(dt);
    if (CD.on && CD.host && CD.gm && RT.on && !RT.over) { // your friend's dodge, skills and ultimate
      var gi = CD.gin || {}, m = CD.gm;
      if (m.u.hp > 0) {
        if ((gi.d || 0) > CD.did.d) { CD.did.d = gi.d; var s = {ctl: RT.ctl, stick: RT.stick}; RT.ctl = m; RT.stick = Math.hypot(gi.sx || 0, gi.sy || 0) > .2 ? {x: gi.sx, y: gi.sy} : null; try { rtDodge(); } finally { RT.ctl = s.ctl; RT.stick = s.stick; } }
        if (gi.sk && gi.sk[1] > CD.did.sk) { CD.did.sk = gi.sk[1]; var x = rtSkill(gi.sk[0]); if (x && (m.u.skills || []).indexOf(gi.sk[0]) >= 0) rtUse(m, gi.sk[0], x); }
        if ((gi.u || 0) > CD.did.u) { CD.did.u = gi.u; try { var ux = typeof rtxUlt === "function" && rtxUlt(m.u); if (ux && (m.u.lim || 0) >= 100) rtxUnleash(m, ux); } catch (e) {} }
      }
      if (RT.ctl === m) { RT.ctl = RT.units.filter(function (o) { return o.steer && o.u.hp > 0; })[0] || RT.ctl; }
    }
    return _tk.apply(this, arguments);
  };
  var _fin = rtFinish;
  rtFinish = function (won, ran) {
    if (CD.on && CD.host && CD.inBattle) { CD.inBattle = false; cdSnapWrite(won ? "w" : ran ? "r" : "l"); }
    return _fin.apply(this, arguments);
  };
  // the guest's buttons go to the host
  var _dg = rtDodge;
  rtDodge = function () { if (RT.puppet) { CD.inp.d++; cdInpWrite(true); if (RT.ctl) actPlay(RT.ctl, "dodge", 280); return; } return _dg.apply(this, arguments); };
  var _us = rtUse;
  rtUse = function (m, id, x) {
    if (RT.puppet) {
      if (m !== RT.ctl || !rtReady(m, id, x)) return false;
      m.cds[id] = RT.t + rtCd(x); CD.inp.sk = [id, ((CD.inp.sk || [0, 0])[1] || 0) + 1]; cdInpWrite(true); rtFloat(m, x.name, "skill"); return true;
    }
    return _us.apply(this, arguments);
  };
  if (typeof rtxUnleash === "function") { var _ux = rtxUnleash; rtxUnleash = function (m) { if (RT.puppet) { CD.inp.u++; cdInpWrite(true); return; } return _ux.apply(this, arguments); }; }
})();
function cdSnapWrite(over) {
  if (!CD.on || !CD.host) return;
  var u = RT.units.map(function (m) { return [+(m.x / RT.W).toFixed(4), +(m.y / RT.H).toFixed(4), Math.round(m.u.hp), Math.round(m.u.mhp), Math.round(m.u.sp || 0), m.face < 0 ? -1 : 1, m.moving ? 1 : 0, Math.round(m.u.lim || 0), m.u.sh || 0, m.u.broken > 0 ? 1 : 0]; });
  cdNet("put", cdPath("s"), {id: CD.bid, q: ++CD.sq, w: RT.wave, u: u, ev: CD.ev.slice(-30), over: over || 0, at: Date.now()});
}
setInterval(function () { if (CD.on && CD.host && CD.inBattle && window.RT && RT.on && !RT.over) cdSnapWrite(0); }, 160);
function cdInpWrite(now) {
  if (!CD.on || CD.host || !RT.puppet) return;
  var s = RT.stick, i = CD.inp; i.sx = s ? +s.x.toFixed(2) : 0; i.sy = s ? +s.y.toFixed(2) : 0; i.a = RT.atkHold || RT.atkTap ? 1 : 0; i.au = RT.auto ? 1 : 0;
  i.f = RT.ctl && RT.ctl.focus ? RT.units.indexOf(RT.ctl.focus) : -1;
  var key = JSON.stringify(i);
  if (!now && key === CD.lastIn && Date.now() - (CD.lastInAt || 0) < 1500) return;
  CD.lastIn = key; CD.lastInAt = Date.now(); RT.atkTap = false;
  cdNet("put", cdPath("i/" + CD.me), Object.assign({at: Date.now()}, i));
}
setInterval(function () { if (CD.on && !CD.host && window.RT && RT.puppet && RT.on) cdInpWrite(false); }, 100);
/** The guest's battle frame: everyone moves to where the host says, smoothly. */
function cdPuppetTick(dt) {
  RT.t += dt;
  var s = CD.snap;
  if (s) {
    var k = Math.min(1, dt * 12);
    s.u.forEach(function (q, i) {
      var m = RT.units[i]; if (!m) return;
      var tx = q[0] * RT.W, ty = q[1] * RT.H, was = m.u.hp;
      m.x += (tx - m.x) * k; m.y += (ty - m.y) * k; m.u.hp = q[2]; m.u.mhp = q[3]; m.u.sp = q[4]; m.face = q[5]; m.moving = !!q[6]; m.u.lim = q[7]; m.u.sh = q[8]; m.u.broken = q[9] ? 1 : 0;
      if (m.enter > 0) m.enter = 0;
      if (was > 0 && q[2] <= 0) { try { rtKo(m); } catch (e) {} }
      if (was <= 0 && q[2] > 0) { m.dying = 0; m.el.classList.remove("dead"); }
      if (m.dying > 0) m.dying -= dt;
    });
  }
  try { rtCam(dt); } catch (e) {}
  if (Math.floor(RT.t * 4) !== RT.hud) { RT.hud = Math.floor(RT.t * 4); try { rtPartyBars(); rtSkills(); rtBossBar(); } catch (e) {} }
  rtDraw();
}

// ---------- invites and the friend card ----------
(function () {
  var _ask = lvAsk;
  lvAsk = function (from, iv) {
    if (!iv || iv.kind !== "dungeon") return _ask.apply(this, arguments);
    if (DG.on || CD.on) return;
    var card = $("gpop"), box = $("gpopin");
    box.replaceChildren();
    box.append(el("h3", "", "Explore together?"), el("p", "", iv.name + " invites you into a dungeon. Recruits fill the rest of the party. Your chests and rewards are your own."));
    var go = btn("Enter the dungeon", function () { card.hidden = true; cdJoin(from, iv); }, true); go.className = "gbig"; box.append(go);
    var no = btn("No thanks", function () { card.hidden = true; lvNet("delete", "invites/" + LV.me + "/" + from); }); no.className = "plain"; box.append(no);
    card.hidden = false;
  };
  var _card = lvFriendCard;
  lvFriendCard = function (f, o) {
    var r = _card.apply(this, arguments);
    try {
      var d = o ? metresApart(o, f.adv) : null;
      if (!f.adv.here && d != null && d <= LIVE_NEAR) {
        var box = $("gpopin"), keys = ((G.st.hero && G.st.hero.items) || G.st.items || {}).i_dkey || 0;
        var b = btn("Explore a dungeon together", function () { $("gpop").hidden = true; cdHost(f); });
        b.className = "gbig"; b.disabled = keys <= 0; box.append(b);
        box.append(el("p", "sub", keys > 0 ? "Uses one Dungeon Key. Recruits fill the party." : "You need a Dungeon Key."));
      }
    } catch (e) {}
    return r;
  };
})();
