"use strict";
/* Live co-op and duels with friends nearby on the adventure map.
   The player who starts it hosts: their phone runs the battle and writes each turn to the friend server (rooms/<id>/state).
   The others read it about once a second, and send their moves to rooms/<id>/acts/<uid>. Rewards are paid by each player's own game (Hero.java "live"). */
var LV = {me: "", rid: "", room: null, st: null, host: false, kind: "", timer: 0, inv: 0, seen: {}, sent: 0, done: false, myAct: null, lastV: 0, wait: 0};
var LIVE_NEAR = 150, LIVE_PLAYERS = 4;

/** One read or write on the friend server. cb(data, ok). */
function lvNet(op, path, data, cb, quiet) {
  friends("live", {op: op, path: path, data: data === undefined ? null : data, quiet: !!quiet}, function (r) {
    if (r && r.me) LV.me = r.me;
    if (cb) cb(r && r.ok ? r.data : null, !!(r && r.ok));
  });
}
function lvMe(cb) { if (LV.me) return cb(LV.me); lvNet("me", "", null, function () { cb(LV.me); }); }

/** Friends exploring within reach of your explorer, nearest first. */
function lvNearby() {
  var o = worldOrigin(); if (!o || typeof friendsExploring !== "function") return [];
  return friendsExploring().filter(function (f) { return !f.adv.here && metresApart(o, f.adv) <= LIVE_NEAR; })
    .sort(function (a, b) { return metresApart(o, a.adv) - metresApart(o, b.adv); }).slice(0, LIVE_PLAYERS - 1);
}

/** You, as a fighter: your hero and your pet, with your current HP. */
function lvMine() {
  gstate();
  var h = unitFromHero(G.st), out = [];
  out.push({name: h.name, look: h.look, job: h.job, wtype: h.wtype, welem: h.welem, mhp: h.mhp, hp: h.hp, msp: h.msp, sp: h.sp, atk: h.atk, mag: h.mag, def: h.def, mdef: h.mdef, spd: h.spd, skills: h.skills, lv: G.st.level});
  if (G.st.pet && gcat().monsters[G.st.pet.id]) {
    var p = petUnit(G.st.pet);
    out.push({name: p.name, mon: p.mon, v: p.v, shiny: p.shiny, mhp: p.mhp, hp: p.hp, msp: 0, sp: 0, atk: p.atk, mag: p.mag, def: p.def, mdef: p.mdef, spd: p.spd, skills: [], pet: true});
  }
  return out;
}

// ---------- starting: an invitation to friends nearby ----------
/** kind: "coop" (foes: [{id, lv, v, s, boss}], sid) or "pvp" (bet). friends: the ones you invite. */
function lvInvite(kind, list, opt) {
  if (!list.length) return toast("No friends exploring nearby");
  lvMe(function (me) {
    if (!me) return toast("Connect to your friend server first");
    var rid = me.slice(0, 12) + "_" + Date.now().toString(36), members = {}, lobby = {};
    members[me] = true; list.forEach(function (f) { members[f.uid] = true; });
    lobby[me] = {name: G.st.hero.name || "Hero", units: lvMine(), at: Date.now()};
    var room = {host: me, at: Date.now(), kind: kind, members: members, lobby: lobby, what: opt.what || "", foes: opt.foes || [], sid: opt.sid || "", bet: opt.bet || 0, area: opt.area || "wild"};
    lvNet("put", "rooms/" + rid, room, function (d, ok) {
      if (!ok) return toast("Your friend server needs the newest rules for live battles");
      list.forEach(function (f) {
        lvNet("put", "invites/" + f.uid + "/" + me, {rid: rid, at: Date.now(), kind: kind, what: opt.what || "", name: G.st.hero.name || "A friend", bet: opt.bet || 0});
      });
      LV.rid = rid; LV.room = room; LV.host = true; LV.kind = kind; LV.st = null; LV.done = false;
      if (kind === "trade") return tradeOpen();
      lvOpen(); lvPoll();
    });
  });
}

/** While you explore: are you invited? Checked every few seconds. */
function lvInvites() {
  if (LV.rid || !window.FR || !FR.ready || !lvFree()) return;
  lvMe(function (me) {
    if (!me) return;
    lvNet("get", "invites/" + me, null, function (d) {
      if (!d || LV.rid) return;
      Object.keys(d).forEach(function (from) {
        var iv = d[from];
        if (!iv || LV.seen[iv.rid]) return;
        LV.seen[iv.rid] = true;
        if (Date.now() - (iv.at || 0) > 120000) { lvNet("delete", "invites/" + me + "/" + from); return; }
        lvAsk(from, iv);
      });
    });
  });
}
function lvAsk(from, iv) {
  var card = $("gpop"), box = $("gpopin");
  box.replaceChildren();
  box.append(el("h3", "", iv.kind === "trade" ? "A trade?" : iv.kind === "pvp" ? "A duel!" : "Fight together?"));
  box.append(el("p", "", iv.kind === "trade" ? iv.name + " wants to trade items, gear or monster cards with you." : iv.kind === "pvp" ? iv.name + " challenges you to a duel" + (iv.bet ? ". Bet: " + iv.bet + " Lumens each, the winner takes them" : ", just for fun") + "."
    : iv.name + " asks you to fight " + (iv.what || "a monster") + " together."));
  var go = btn(iv.kind === "trade" ? "Trade" : iv.kind === "pvp" ? "Accept the duel" : "Join", function () {
    if (iv.bet && (G.st.coins || 0) < iv.bet) return toast("You need " + iv.bet + " Lumens for this bet");
    card.hidden = true; lvJoin(from, iv);
  }, true); go.className = "gbig"; box.append(go);
  var no = btn("No thanks", function () { card.hidden = true; lvNet("delete", "invites/" + LV.me + "/" + from); }); no.className = "plain"; box.append(no);
  card.hidden = false;
}
function lvJoin(from, iv) {
  gstate();
  var mine = {name: G.st.hero.name || "Hero", units: lvMine(), at: Date.now()};
  lvNet("put", "rooms/" + iv.rid + "/lobby/" + LV.me, mine, function (d, ok) {
    lvNet("delete", "invites/" + LV.me + "/" + from);
    if (!ok) return toast("That battle is over");
    LV.rid = iv.rid; LV.host = false; LV.kind = iv.kind; LV.st = null; LV.done = false; LV.room = null; LV.myAct = null;
    if (iv.kind === "trade") return tradeOpen();
    lvOpen(); lvPoll();
  });
}

// ---------- the screen ----------
function lvOpen() {
  $("game").hidden = true; $("gpop").hidden = true;
  var bt = $("battle"); bt.className = (LV.room && LV.room.area) || "wild"; bt.classList.add("live"); bt.hidden = false; $("bresult").hidden = true;
  $("foes").replaceChildren(); $("heroes").replaceChildren(); $("party").replaceChildren(); $("cmds").replaceChildren();
  try { stage("wild"); } catch (e) {}
  try { Phone.fullscreen(true); } catch (e) {}
  lvDraw();
}
function lvClose() {
  clearTimeout(LV.timer); LV.timer = 0;
  if (LV.host && LV.rid) { var rid = LV.rid; setTimeout(function () { lvNet("delete", "rooms/" + rid); }, 60000); }
  LV.rid = ""; LV.room = null; LV.st = null; LV.myAct = null;
  $("battle").hidden = true; $("battle").classList.remove("live");
  ["bquit", "bspeed", "bturn"].forEach(function (id) { if ($(id)) $(id).style.display = ""; });
  try { Phone.fullscreen(false); } catch (e) {}
  if (window.WD && WD.on) { worldLoad(true); hudDraw(); }
}

/** Everyone reads the room about once a second; the host also reads the moves it waits for. */
function lvPoll() {
  clearTimeout(LV.timer);
  if (!LV.rid) return;
  lvNet("get", "rooms/" + LV.rid, null, function (room, ok) {
    if (!LV.rid) return;
    if (ok && !room) { toast("The battle was closed"); return lvClose(); }
    if (room) {
      LV.room = room;
      if (LV.host) lvHostTick();
      else if (room.state && room.state.v !== LV.lastV) { LV.st = room.state; LV.lastV = room.state.v; lvDraw(); lvRewards(); }
      else if (!room.state) lvDraw(); // the lobby: who has joined
      if (!LV.host && room.state && Date.now() - (room.state.at || 0) > 90000 && !room.state.over) { toast("The host left the battle"); return lvClose(); }
    }
    LV.timer = setTimeout(lvPoll, 1000);
  });
}

// ---------- the host runs the battle ----------
function lvHostTick() {
  var room = LV.room;
  if (!LV.st) { lvDraw(); if (Date.now() - room.at > 120000 && Object.keys(room.lobby || {}).length < 2) { toast("Nobody joined"); lvNet("delete", "rooms/" + LV.rid); lvClose(); } return; }
  // moves sent ahead by friends: each is used when that fighter's gauge is full
  Object.keys(room.acts || {}).forEach(function (uid) { var a = room.acts[uid]; if (a && a.seq > (LV.st.got[uid] || 0)) { LV.st.got[uid] = a.seq; LV.queue[uid] = a.act; } });
}
/** The host starts once friends have joined. */
function lvStart() {
  var room = LV.room, lobby = room.lobby || {}, uids = Object.keys(lobby);
  if (uids.length < 2) return toast("Waiting for friends to join");
  if (room.kind === "pvp") uids = [room.host].concat(uids.filter(function (u) { return u !== room.host; }).slice(0, 1));
  var units = [];
  uids.forEach(function (uid, n) {
    (lobby[uid].units || []).forEach(function (u, k) {
      units.push(Object.assign({}, u, {key: uid + ":" + k, owner: uid, ai: !!u.pet, side: room.kind === "pvp" && n > 0 ? "b" : "a", hp: Math.max(1, u.hp), buff: {}, st: {}}));
    });
  });
  if (room.kind === "coop") {
    var players = uids.length, mons = gcat().monsters;
    (room.foes || []).forEach(function (f, i) {
      var m = mons[f.id]; if (!m) return;
      var k = (1 + .22 * ((f.lv || 1) - 1)) * (f.v === 2 ? 1.75 : f.v === 1 ? 1.35 : 1) * (f.boss ? 3.2 : 1);
      var hp = Math.round(m.hp * k * (1 + .9 * (players - 1)));
      units.push({key: "foe:" + i, side: "b", ai: true, foe: true, id: f.id, v: f.v || 0, shiny: !!f.s, boss: !!f.boss, name: monPrefix(f.v, f.s) + m.name, lv: f.lv,
        mhp: hp, hp: hp, atk: Math.round(m.atk * k), mag: Math.round(m.mag * k), def: Math.round(m.def * k), mdef: Math.round(m.def * .8 * k), spd: m.spd, weak: m.weak || [], buff: {}, st: {}});
      // v0.45: each stat rolls up to 20% either way, as in solo battles; rarer foes roll a rise more often (the host rolls, everyone sees the same)
      var fu = units[units.length - 1], up = Math.min(.85, .5 + .08 * ((f.v || 0) + (f.s ? 1 : 0) + (f.boss ? 2 : 0) + (m.special ? 1 : 0)));
      ["mhp", "atk", "mag", "def", "mdef", "spd"].forEach(function (q) { if (fu[q] > 0) fu[q] = Math.max(1, Math.round(fu[q] * (1 + .2 * Math.random() * (Math.random() < up ? 1 : -1)))); });
      fu.hp = fu.mhp;
    });
  }
  units.forEach(function (u) { u.g = Math.random() * 40; });
  LV.st = {v: 1, units: units, log: room.kind === "pvp" ? "The duel begins!" : "The battle begins!", used: {}, over: null, at: Date.now(), players: uids, got: {}, done: {}};
  LV.queue = {}; LV.busy = false; LV.pushedAt = 0;
  clearInterval(LV.atb); LV.atb = setInterval(lvAtb, 250);
  lvPush();
}
function lvU(key) { return LV.st.units.filter(function (u) { return u.key === key; })[0]; }
function lvAlive(side) { return LV.st.units.filter(function (u) { return u.side === side && u.hp > 0; }); }
/** Still standing: in a duel only the heroes count (the pets help, but the duel ends when a hero falls). */
function lvStanding(side) { return lvAlive(side).filter(function (u) { return LV.room.kind !== "pvp" || !u.pet; }); }
function lvLog(s) { LV.st.log = s; }
/** Active time: every fighter's gauge fills by speed; whoever is full acts. Players act when their gauge is full and a move is chosen. */
function lvAtb() {
  var st = LV.st;
  if (!st || !LV.host || !LV.rid) { clearInterval(LV.atb); return; }
  if (st.over) { clearInterval(LV.atb); return; }
  if (!lvStanding("a").length || !lvStanding("b").length) return lvOver();
  if (LV.busy) return; // one move at a time, so everyone can see it
  var ready = null;
  st.units.forEach(function (u) {
    if (u.hp <= 0) { u.g = 0; return; }
    u.g = Math.min(100, (u.g || 0) + (6 + lvStat(u, "spd") * .55) * .25 * 4); // about 2 to 4 seconds to fill
    if (u.g >= 100 && !ready && (u.ai || LV.queue[u.owner])) ready = u;
  });
  if (ready) {
    var u = ready, act = u.ai ? lvAi(u) : LV.queue[u.owner];
    if (!u.ai) { delete LV.queue[u.owner]; st.done[u.owner] = st.got[u.owner] || st.done[u.owner] || 0; }
    u.g = 0; u.guard = false;
    Object.keys(u.buff).forEach(function (k) { if (--u.buff[k][1] <= 0) delete u.buff[k]; });
    if (u.st.poison > 0) { var pd = Math.max(1, Math.round(u.mhp * .06)); u.hp = Math.max(0, u.hp - pd); u.st.poison--; if (u.hp <= 0) { lvLog(u.name + " falls to poison"); return lvPush(); } }
    LV.busy = true; st.turn = u.key;
    lvApply(u.key, act);
    setTimeout(function () { LV.busy = false; }, 700);
  } else if (Date.now() - LV.pushedAt > 1000) lvPush(); // the gauges, for everyone, once a second
  else lvDraw();
}
/** Saves the state for everyone, redraws, then carries on. */
function lvPush() {
  var st = LV.st; st.v++; st.at = Date.now(); LV.pushedAt = Date.now();
  lvNet("put", "rooms/" + LV.rid + "/state", st);
  lvDraw(); lvRewards();
}
function lvOver() {
  var st = LV.st;
  if (LV.room.kind === "pvp") { var a = lvStanding("a").length > 0; st.over = a ? LV.room.host : (st.players[1] || "b"); lvLog((a ? lvOwnerName(LV.room.host) : lvOwnerName(st.players[1])) + " wins the duel!"); }
  else { st.over = lvStanding("b").length ? "lose" : "win"; lvLog(st.over === "win" ? "Victory! Well fought, everyone!" : "The party has fallen…"); }
  clearInterval(LV.atb); lvPush();
}
function lvOwnerName(uid) { var l = LV.room && LV.room.lobby && LV.room.lobby[uid]; return l ? l.name : "Someone"; }

/** A sensible move for a monster or a pet. */
function lvAi(u) {
  var foes = lvAlive(u.side === "a" ? "b" : "a");
  var ab = (u.id || u.mon) ? abilities(u.id || u.mon) : [];
  if (ab.length && Math.random() < .45) { var p = ab[Math.floor(Math.random() * ab.length)]; return {k: "abil", a: p, t: p[4] === "all" ? foes.map(function (f) { return f.key; }) : [lvPick(foes).key]}; }
  return {k: "attack", t: [lvPick(foes).key]};
}
function lvPick(list) { var low = list.filter(function (x) { return x.hp < x.mhp * .35; }); return (low.length && Math.random() < .5 ? low : list)[Math.floor(Math.random() * (low.length && Math.random() < .5 ? low : list).length)] || list[0]; }
function lvAuto(u) { return [lvPick(lvAlive(u.side === "a" ? "b" : "a")).key]; }
function lvStat(u, k) { return u[k] * (u.buff[k] ? u.buff[k][0] : 1); }

/** Carries out a move. act: {k: attack|skill|item|defend|abil, id, t: [keys], a: ability}. */
function lvApply(key, act) {
  var st = LV.st, u = lvU(key); if (!u || st.over || u.hp <= 0) return;
  var ts = (act.t || []).map(lvU).filter(Boolean), sk = gcat().skills, shop = gcat().shop, said = u.name;
  var hit = function (t, pow, magic, types, drain) {
    if (t.hp <= 0) return 0;
    var a = magic ? lvStat(u, "mag") * (u.job === "mage" ? 1.3 : 1) : lvStat(u, "atk");
    var d = a * (pow || 1) * 100 / (100 + (magic ? lvStat(t, "mdef") : lvStat(t, "def")) * 4) * (.9 + Math.random() * .2);
    types = [].concat.apply([], (types || []).map(function (ty) { return String(ty || "").split(","); }));
    var weak = t.weak && types.some(function (ty) { return ty && t.weak.indexOf(ty) >= 0; });
    if (weak) d *= 1.5;
    if (t.guard) d /= 2;
    d = Math.max(1, Math.round(d)); t.hp = Math.max(0, t.hp - d);
    if (drain) u.hp = Math.min(u.mhp, u.hp + Math.round(d / 2));
    t.fx = (weak ? "w" : "d") + d + ":" + st.v;
    return d;
  };
  if (act.k === "defend") { u.guard = true; said += " defends"; }
  else if (act.k === "attack") { var t0 = ts[0] && ts[0].hp > 0 ? ts[0] : lvU(lvAuto(u)[0]); if (t0) { var d0 = hit(t0, 1, false, [u.wtype, u.welem]); said += " attacks " + t0.name + " (" + d0 + ")"; } }
  else if (act.k === "skill" && sk[act.id] && (u.skills || []).indexOf(act.id) >= 0) {
    var x = sk[act.id]; u.sp = Math.max(0, u.sp - (x.sp || 0)); said += " uses " + x.name;
    var allies = lvAlive(u.side), enemies = lvAlive(u.side === "a" ? "b" : "a");
    var targ = x.to === "all" ? (x.kind === "heal" ? allies : enemies) : x.to === "self" ? [u] : x.to === "party" ? allies : ts.length ? ts : [x.kind === "heal" ? u : enemies[0]];
    if (x.kind === "heal") targ.forEach(function (t) { if (t.hp > 0) { var n = Math.round(lvStat(u, "mag") * x.pow * 2.2 + 10); t.hp = Math.min(t.mhp, t.hp + n); t.fx = "h" + n + ":" + st.v; } });
    else if (x.kind === "revive") targ.forEach(function (t) { if (t.hp <= 0) { t.hp = Math.round(t.mhp * (x.pow || .5)); t.fx = "h" + t.hp + ":" + st.v; } });
    else if (x.kind === "buff") targ.forEach(function (t) { t.buff[x.stat] = [x.pow, 3]; if (x.stat === "def" && x.to === "self") t.guard = true; });
    else targ.forEach(function (t) { for (var h2 = 0; h2 < (x.hits || 1); h2++) hit(t, x.pow, x.kind === "magic", [x.type, u.wtype], x.drain); if (x.poison && t.hp > 0) t.st.poison = 3; });
  } else if (act.k === "item" && shop[act.id]) {
    var it = shop[act.id], t1 = ts[0] || u, used = st.used[u.owner] = st.used[u.owner] || {};
    used[act.id] = (used[act.id] || 0) + 1; said += " uses " + it.name;
    if (it.revive && t1.hp <= 0) t1.hp = Math.round(t1.mhp * it.revive);
    else if (it.dmg) (it.to === "all" ? lvAlive(u.side === "a" ? "b" : "a") : [ts[0] || lvAlive(u.side === "a" ? "b" : "a")[0]]).forEach(function (t) { if (!t) return; var dd = it.dmg; if (t.weak && t.weak.indexOf(it.type) >= 0) dd = Math.round(dd * 1.5); t.hp = Math.max(0, t.hp - dd); t.fx = "d" + dd + ":" + st.v; });
    else if (it.buff) t1.buff[it.buff] = [it.pow || 1.5, 3];
    else if (it.cure) t1.st = {};
    else if (t1.hp > 0) { if (it.heal) { t1.hp = Math.min(t1.mhp, t1.hp + it.heal); t1.fx = "h" + it.heal + ":" + st.v; } if (it.sp) t1.sp = Math.min(t1.msp, t1.sp + it.sp); }
  } else if (act.k === "abil" && act.a) {
    var p = act.a, kind = p[1]; said += " uses " + p[0];
    if (kind === "buff") u.buff[p[2] || "atk"] = [p[3] || 1.4, 3];
    else if (kind === "heal") { var hn = Math.round(u.mhp * (p[3] || .25)); u.hp = Math.min(u.mhp, u.hp + hn); u.fx = "h" + hn + ":" + st.v; }
    else ts.forEach(function (t) { hit(t, (p[3] || 1) * (p[4] === "all" ? .7 : 1), kind === "magic", [p[2]], kind === "drain"); if (kind === "poison" && t.hp > 0) t.st.poison = 3; });
  } else { var t2 = lvU(lvAuto(u)[0]); if (t2) hit(t2, 1, false, [u.wtype]); said += " attacks"; }
  lvLog(said);
  lvPush();
}

// ---------- drawing (the same on every phone) ----------
function lvDraw() {
  var fz = $("foes"), hz = $("heroes"), pz = $("party"), cz = $("cmds"), st = LV.st, room = LV.room;
  ["bquit", "bspeed", "bturn"].forEach(function (id) { if ($(id)) $(id).style.display = "none"; });
  if (!st) { // the lobby: who has joined
    fz.replaceChildren(); hz.replaceChildren(); pz.replaceChildren(); cz.replaceChildren();
    var lobby = (room && room.lobby) || {}, names = Object.keys(lobby).map(function (k) { return lobby[k].name; });
    $("blog").textContent = room ? (room.kind === "pvp" ? "Duel" + (room.bet ? " for " + room.bet + " Lumens" : "") : "Fight " + (room.what || "together")) + " · " + names.join(", ") : "Joining…";
    var p = el("p", "", LV.host ? (names.length > 1 ? "Ready when you are." : "Waiting for friends to join…") : "Waiting for the host to start…");
    p.style.cssText = "grid-column:1/-1;text-align:center;margin:6px 0"; cz.append(p);
    if (LV.host) { var go = btn("Start", lvStart); go.className = "go"; if (names.length < 2) go.disabled = true; cz.append(go); }
    cz.append(btn("Leave", lvLeave));
    return;
  }
  var mine = function (u) { return u.owner === LV.me; };
  var sideMe = (st.units.filter(mine)[0] || {}).side || "a", them = sideMe === "a" ? "b" : "a";
  var top = st.units.filter(function (u) { return u.side === them; }), bottom = st.units.filter(function (u) { return u.side === sideMe; });
  // opponents up top
  fz.replaceChildren();
  top.forEach(function (u) {
    var d = el("div", "foe" + (u.hp <= 0 ? " dead" : "") + (u.boss ? " boss" : "") + (u.shiny ? " shiny" : "") + (st.turn === u.key ? " now" : ""));
    var em = el("div", "em"); em.append(lvArt(u, "down", 64)); d.append(em, el("b", "", u.name + (u.lv ? " Lv" + u.lv : "")), bBar("hpbar", u.hp, u.mhp));
    lvFloat(d, u); fz.append(d);
  });
  hz.replaceChildren();
  bottom.slice().reverse().forEach(function (u) { var h = el("div", "hs" + (u.hp <= 0 ? " ko" : "") + (st.turn === u.key ? " turn" : "")); h.append(lvArt(u, "up", 64)); lvFloat(h, u); hz.append(h); });
  pz.replaceChildren();
  bottom.forEach(function (u) {
    var c = el("div", "pc" + (st.turn === u.key ? " turn" : "") + (u.hp <= 0 ? " ko" : "")), t = el("span");
    c.append(lvArt(u, "down", 30)); t.append(el("b", "", u.name + (mine(u) ? "" : " · " + lvOwnerName(u.owner))), el("small", "", u.hp + "/" + u.mhp), bBar("hpbar", u.hp, u.mhp));
    if (u.msp) t.append(bBar("spbar", u.sp, u.msp));
    t.append(bBar("atbbar" + ((u.g || 0) >= 100 ? " full" : ""), u.g || 0, 100));
    c.append(t); pz.append(c);
  });
  $("blog").textContent = st.log;
  if (!LV.picking && (LV.menu || "main") === "main" || st.over) lvCmds(); // a menu you are in stays open while the gauges move
}
function lvArt(u, dir, size) {
  if (u.mon || u.id) { var c = shinyIt(monsterCanvas(u.mon || u.id, u.v), u.shiny); c.style.width = c.style.height = size + "px"; c.style.imageRendering = "pixelated"; return c; }
  return srwCanvas(srwOf(u.look || {}, u.job), dir, size, size > 40);
}
/** A damage or heal number floats up once for each change. */
function lvFloat(host, u) {
  if (!u.fx) return;
  var m = /^([dwh])(\d+):/.exec(u.fx); if (!m) return;
  var n = el("i", "num" + (m[1] === "h" ? " heal" : m[1] === "w" ? " weak" : ""), m[2]);
  n.style.cssText = "position:absolute;left:50%;top:0;transform:translateX(-50%);font-style:normal;font-weight:800;font-size:20px;color:" + (m[1] === "h" ? "#7dffa0" : m[1] === "w" ? "#ffd23f" : "#fff") + ";text-shadow:0 2px 0 #000;animation:lvup 1s ease-out forwards;pointer-events:none";
  LV.fxShown = LV.fxShown || {}; if (LV.fxShown[u.key] === u.fx) return; LV.fxShown[u.key] = u.fx;
  host.style.position = "relative"; host.append(n);
}

// ---------- your moves ----------
function lvCmds() {
  var cz = $("cmds"), st = LV.st; cz.replaceChildren();
  if (st.over) return lvEndBox();
  var u = st.units.filter(function (x) { return x.owner === LV.me && !x.pet; })[0];
  if (!u || u.hp <= 0) { var dn = el("p", "", "You are down. Your friends fight on!"); dn.style.cssText = "grid-column:1/-1;text-align:center"; cz.append(dn, btn("Leave", lvLeave)); return; }
  var queued = LV.mine && LV.mine.seq > (st.done[LV.me] || 0) ? LV.mine.act : null;
  if (queued) { var q = el("p", "", "Ready to " + lvActName(queued) + ((u.g || 0) >= 100 ? "…" : " when your gauge is full")); q.style.cssText = "grid-column:1/-1;text-align:center;margin:4px 0"; cz.append(q); }
  var  sk = gcat().skills, shop = gcat().shop, enemies = lvAlive(u.side === "a" ? "b" : "a"), allies = st.units.filter(function (x) { return x.side === u.side; });
  var send = function (act) { LV.menu = "main"; lvSend(act); lvCmds(); };
  var pick = function (list, then) {
    LV.picking = true; cz.replaceChildren();
    list.forEach(function (t) { cz.append(btn(t.name + " · " + t.hp + " HP", function () { LV.picking = false; then([t.key]); })); });
    var b = btn("Back", function () { LV.picking = false; LV.menu = "main"; lvCmds(); }); b.className = "wide"; cz.append(b);
  };
  var menu = LV.menu || "main";
  if (menu === "main") {
    var a = btn("", function () { pick(enemies, function (t) { send({k: "attack", t: t}); }); }); a.append(icoText("sword2", "Attack")); a.className = "go"; cz.append(a);
    var s = btn("", function () { LV.menu = "skills"; lvCmds(); }); s.append(icoText("star", "Skills")); s.disabled = !(u.skills || []).length; cz.append(s);
    var it = btn("", function () { LV.menu = "items"; lvCmds(); }); it.append(icoText("potion", "Items")); cz.append(it);
    var d = btn("", function () { send({k: "defend"}); }); d.append(icoText("shield", "Defend")); cz.append(d);
    cz.append(btn("Leave", lvLeave));
  } else if (menu === "skills") {
    (u.skills || []).forEach(function (id) {
      var x = sk[id]; if (!x) return;
      var b = btn(x.name + " · " + (x.sp || 0), function () {
        LV.menu = "main";
        if (x.to === "one") pick(x.kind === "heal" || x.kind === "revive" ? allies : enemies, function (t) { send({k: "skill", id: id, t: t}); });
        else send({k: "skill", id: id, t: []});
      });
      if ((x.sp || 0) > u.sp || x.kind === "steal") b.disabled = true;
      cz.append(b);
    });
    var bk = btn("Back", function () { LV.menu = "main"; lvCmds(); }); bk.className = "wide"; cz.append(bk);
  } else if (menu === "items") {
    var have = (G.st.hero.items || {}), used = (st.used[LV.me] || {});
    Object.keys(have).forEach(function (id) {
      var x = shop[id], n = have[id] - (used[id] || 0); if (!x || n <= 0 || x.kind !== "item" || x.seal || x.lure || x.spirit || x.escape) return;
      cz.append(btn(x.name + " × " + n, function () {
        LV.menu = "main";
        if (x.dmg) { if (x.to === "all") send({k: "item", id: id, t: []}); else pick(enemies, function (t) { send({k: "item", id: id, t: t}); }); }
        else pick(allies, function (t) { send({k: "item", id: id, t: t}); });
      }));
    });
    var bk2 = btn("Back", function () { LV.menu = "main"; lvCmds(); }); bk2.className = "wide"; cz.append(bk2);
  }
}
/** Your next move, chosen ahead: it happens as soon as your gauge is full. Choosing again replaces it. */
function lvSend(act) {
  LV.seq = (LV.seq || 0) + 1; LV.mine = {seq: LV.seq, act: act};
  if (LV.host) { LV.st.got[LV.me] = LV.seq; LV.queue[LV.me] = act; return; }
  lvNet("put", "rooms/" + LV.rid + "/acts/" + LV.me, {seq: LV.seq, act: act});
}
function lvActName(a) {
  var t = (a.t || []).map(lvU).filter(Boolean)[0];
  return (a.k === "attack" ? "attack" : a.k === "defend" ? "defend" : a.k === "skill" ? "use " + ((gcat().skills[a.id] || {}).name || "a skill") : a.k === "item" ? "use " + ((gcat().shop[a.id] || {}).name || "an item") : "act") + (t ? " on " + t.name : "");
}
function lvLeave(ev) {
  var b = ev && ev.currentTarget;
  if (LV.st && !LV.st.over && b && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Tap again to leave (no rewards)"; return; }
  if (LV.rid && !LV.host && LV.room && !LV.st) lvNet("delete", "rooms/" + LV.rid + "/lobby/" + LV.me);
  if (LV.host && LV.rid && (!LV.st || !LV.st.over)) lvNet("delete", "rooms/" + LV.rid);
  lvClose();
}

// ---------- the end: each phone pays its own player ----------
function lvRewards() {
  var st = LV.st; if (!st || !st.over || LV.done) return;
  LV.done = true;
  var room = LV.room, me = st.units.filter(function (u) { return u.owner === LV.me && !u.pet; })[0], r;
  if (room.kind === "pvp") r = gcall("live", {kind: "pvp", won: st.over === LV.me, bet: room.bet || 0});
  else r = gcall("live", {kind: "coop", won: st.over === "win", foes: room.foes, sid: room.sid, hp: me ? me.hp : undefined, sp: me ? me.sp : undefined, used: st.used[LV.me] || {}});
  LV.result = r.result || {};
  lvDraw();
}
function lvEndBox() {
  var cz = $("cmds"), st = LV.st, res = LV.result || {}, room = LV.room;
  var won = room.kind === "pvp" ? st.over === LV.me : st.over === "win";
  var p = el("div", ""); p.style.cssText = "grid-column:1/-1;text-align:center";
  p.append(el("h3", "", won ? (room.kind === "pvp" ? "You win the duel!" : "Victory!") : (room.kind === "pvp" ? "You lost the duel" : "The party fell")));
  if (room.kind === "pvp") p.append(el("p", "", (res.bet ? (won ? "+" : "−") + res.bet + " Lumens · " : "") + "Record: " + ((res.pvp || {}).w || 0) + " wins, " + ((res.pvp || {}).l || 0) + " losses"));
  else if (won) {
    var d = Object.keys(res.drops || {}).map(function (k) { var it = gcat().shop[k]; return it ? it.name + (res.drops[k] > 1 ? " × " + res.drops[k] : "") : k; });
    p.append(el("p", "", "+" + (res.coins || 0) + " Lumens · +" + (res.xp || 0) + " XP" + (res.levelUp ? " · LEVEL UP!" : "")));
    if (d.length) p.append(el("p", "", "Found: " + d.join(", ")));
  }
  cz.append(p);
  var ok = btn("Continue", lvClose); ok.className = "go wide"; cz.append(ok);
}

// v0.79: the lobby and the command panel use the battle panel's layout (head, body, foot); they had text in the head row
// in dark ink and a Start button filling the screen
(function () {
  var _d = lvDraw, _c = lvCmds;
  var wrap = function (menu) { var c = $("cmds"); if (!c || !c.children.length || c.querySelector(":scope > .b45body")) return; c.setAttribute("data-menu", menu); try { b45Wrap(c); } catch (e) { console.error("lv cmds", e); } };
  lvDraw = function () { var r = _d.apply(this, arguments); if (!LV.st) wrap("lobby"); return r; };
  lvCmds = function () { var r = _c.apply(this, arguments); wrap(LV.picking ? "target" : LV.menu || "main"); return r; };
})();

// ---------- on the map ----------
// invites only matter when a friend is close enough to play with: check every 10 seconds then, and not at all otherwise (saves Firebase data)
// v0.79: checked every 10 seconds whenever you have friends, on any screen. It used to wait until you could see the friend
// exploring near you, which needs their location sharing: invites sat unread and the host waited forever.
setInterval(function () { try { if (window.FR && FR.ready && (FR.friends || []).length) lvInvites(); } catch (e) {} }, 10000);
/** Free to answer an invite: not in a battle, a card duel, a dungeon, a trade or another popup. */
function lvFree() {
  var bt = $("battle"), pop = $("gpop");
  if (bt && !bt.hidden) return false;
  if (pop && !pop.hidden) return false;
  if (document.querySelector(".duelov, #trade")) return false;
  if (window.DG && DG.on) return false;
  if (window.PVPD && PVPD.rid) return false;
  if (window.LVR && LVR.on) return false;
  return true;
}

/** Tapping a friend on the adventure map: how far, and a duel when they are close and exploring. */
function lvFriendCard(f, o) {
  var card = $("gpop"), box = $("gpopin"), d = o ? Math.round(metresApart(o, f.adv)) : null;
  box.replaceChildren();
  var row = el("div", "gprow"), t = el("span");
  t.append(el("b", "", (f.name || "Friend") + (f.hero && f.hero.lv ? " · Lv " + f.hero.lv : "")),
    el("small", "", (f.adv.here ? "Here, not exploring right now" : "Exploring" + (f.adv.spirit ? " as a spirit" : "")) + (d != null ? " · " + d + " m away" : "")));
  row.append(srwCanvas(f.hero && f.hero.look ? srwOf(f.hero.look, f.hero.job) : 0, "down", 44), t); box.append(row);
  if (!f.adv.here && d != null && d <= LIVE_NEAR) {
    var bet = 0, seg = el("div", "seg");
    [0, 10, 25, 50, 100].forEach(function (n) {
      var b = btn(n ? n + " Lumens" : "No bet", function () { bet = n; [].forEach.call(seg.children, function (x) { x.setAttribute("aria-pressed", x === b); }); });
      b.setAttribute("aria-pressed", n === 0); seg.append(b);
    });
    box.append(el("p", "sub", "A duel: your hero and pet against theirs. A bet only happens if they accept it too."), seg);
    var go = btn("Challenge to a duel", function () {
      if (bet && (G.st.coins || 0) < bet) return toast("You need " + bet + " Lumens for that bet");
      card.hidden = true; lvInvite("pvp", [f], {what: "a duel", bet: bet});
    }, true); go.className = "gbig"; box.append(go);
    var tr = btn("Trade", function () { card.hidden = true; lvInvite("trade", [f], {what: "a trade"}); }); tr.className = "gbig"; box.append(tr);
    box.append(el("p", "sub", "To fight monsters together, tap a monster while " + (f.name || "they") + " is near you."));
  } else box.append(el("p", "sub", f.adv.here ? "They need to open Adventure to duel or team up." : "Walk within " + LIVE_NEAR + " m to duel or team up."));
  if (typeof chatOpen === "function" && f.uid) { var ch = btn("Chat", function () { card.hidden = true; chatOpen((FR.friends || []).filter(function (x) { return x.uid === f.uid; })[0] || f); }); ch.className = "plain"; box.append(ch); }
  var x = btn("Close", function () { card.hidden = true; }); x.className = "plain"; box.append(x);
  card.hidden = false;
}

// ---------- trading items, gear, monster cards and coins ----------
/* rooms/<id>/offers/<uid>: {items: {id: n}, gear: [id], cards: {"id:v:s": n}, lv: {"id:v:s": level}, coins, v, okFor}.
   okFor is the version of the other offer you accept; changing your offer raises your v, so the other must accept again. */
var TR = {mine: null, other: null, otherUid: "", done: false, pick: false};
function tradeOpen() {
  TR = {mine: {items: {}, gear: [], cards: {}, lv: {}, coins: 0, v: 1, okFor: 0, name: G.st.hero.name || "Hero"}, other: null, otherUid: "", done: false, pick: false};
  var old = $("trade"); if (old) old.remove();
  var box = el("div", "dexcard"); box.id = "trade";
  box.append(el("div", "gcard trade"));
  document.body.append(box);
  tradeSave(); tradeDraw(); tradePoll();
}
function tradeSave() { lvNet("put", "rooms/" + LV.rid + "/offers/" + LV.me, TR.mine); }
function tradeChange(fn) { fn(TR.mine); TR.mine.v++; TR.mine.okFor = 0; tradeSave(); tradeDraw(); }
function tradePoll() {
  clearTimeout(LV.timer);
  if (!LV.rid || !$("trade")) return;
  lvNet("get", "rooms/" + LV.rid, null, function (room, ok) {
    if (!LV.rid || !$("trade")) return;
    if (ok && !room) { toast("The trade was closed"); return tradeClose(); }
    if (room) {
      LV.room = room;
      var offers = room.offers || {}, uid = Object.keys(offers).filter(function (u) { return u !== LV.me; })[0];
      TR.otherUid = uid || ""; TR.other = uid ? offers[uid] : null;
      if (TR.other && TR.other.left) { toast((TR.other.name || "Your friend") + " left the trade"); return tradeClose(); }
      if (TR.other && !TR.done && TR.mine.okFor && TR.mine.okFor === TR.other.v && TR.other.okFor === TR.mine.v) return tradeDo();
      if (!TR.pick) tradeDraw();
    }
    LV.timer = setTimeout(tradePoll, 1000);
  });
}
/** Both accepted each other's table: your game gives yours and takes theirs. */
function tradeDo() {
  TR.done = true;
  var r = gcall("trade", {give: TR.mine, get: TR.other, lv: TR.other.lv || {}});
  if (r.error) { toast(r.error); TR.mine.okFor = 0; TR.mine.v++; TR.done = false; tradeSave(); tradeDraw(); LV.timer = setTimeout(tradePoll, 1000); return; }
  lvNet("put", "rooms/" + LV.rid + "/done/" + LV.me, true);
  var g = $("trade").firstElementChild; g.replaceChildren(el("h3", "", "Trade complete!"), el("p", "", "You got: " + tradeText(TR.other)), el("p", "sub", "You gave: " + tradeText(TR.mine)));
  var ok = btn("Done", tradeClose); ok.className = "gbig"; g.append(ok);
  if (typeof hudDraw === "function") hudDraw();
}
function tradeClose() {
  clearTimeout(LV.timer);
  if (LV.rid && !TR.done) lvNet("update", "rooms/" + LV.rid + "/offers/" + LV.me, {left: true});
  if (LV.rid && LV.host) { var rid = LV.rid; setTimeout(function () { lvNet("delete", "rooms/" + rid); }, 30000); }
  LV.rid = ""; LV.room = null;
  var t = $("trade"); if (t) t.remove();
}
function tradeText(o) {
  if (!o) return "nothing";
  var shop = gcat().shop, mons = gcat().monsters, out = [];
  Object.keys(o.items || {}).forEach(function (id) { if (o.items[id] > 0 && shop[id]) out.push(shop[id].name + (o.items[id] > 1 ? " × " + o.items[id] : "")); });
  (o.gear || []).forEach(function (id) { if (shop[id]) out.push(shop[id].name); });
  Object.keys(o.cards || {}).forEach(function (k) { var p = k.split(":"); if (o.cards[k] > 0 && mons[p[0]]) out.push(monPrefix(+p[1], p[2] === "1") + mons[p[0]].name + " card" + (o.cards[k] > 1 ? " × " + o.cards[k] : "")); });
  if (o.coins) out.push(o.coins + " Lumens");
  return out.length ? out.join(", ") : "nothing";
}
/** The table: your offer, theirs, and Ready. */
function tradeDraw() {
  var g = $("trade") && $("trade").firstElementChild; if (!g || TR.done) return;
  TR.pick = false;
  g.replaceChildren();
  var other = TR.other, oname = other ? other.name || "Your friend" : lvOwnerName(TR.otherUid) || "Your friend";
  g.append(el("h3", "", "Trade"));
  var you = el("div", "toffer"); you.append(el("b", "", "You give"), tradeList(TR.mine, true));
  var add = btn("+ Add something", tradePicker); add.className = "plain"; you.append(add);
  var coins = el("div", "tcoins");
  coins.append(btn("−10", function () { tradeChange(function (m) { m.coins = Math.max(0, m.coins - 10); }); }), el("span", "", TR.mine.coins + " Lumens"),
    btn("+10", function () { if (TR.mine.coins + 10 > (G.st.coins || 0)) return toast("You have " + (G.st.coins || 0) + " Lumens"); tradeChange(function (m) { m.coins += 10; }); }));
  you.append(coins);
  var them = el("div", "toffer"); them.append(el("b", "", oname + " gives"), other ? tradeList(other, false) : el("p", "sub", "Waiting for " + oname + " to join…"));
  g.append(you, them);
  var meOk = TR.mine.okFor && other && TR.mine.okFor === other.v, themOk = other && other.okFor === TR.mine.v;
  g.append(el("p", "sub", !other ? "" : meOk && themOk ? "Trading…" : meOk ? "Waiting for " + oname + " to press Ready" : themOk ? oname + " is ready. Check their side, then press Ready" : "When both of you press Ready, the trade happens. Changing anything cancels Ready."));
  var rd = btn(meOk ? "Not ready" : "Ready", function () { TR.mine.okFor = meOk ? 0 : other.v; tradeSave(); tradeDraw(); }, true);
  rd.className = "gbig"; rd.disabled = !other; g.append(rd);
  var x = btn("Back", tradeClose); x.className = "plain"; g.append(x);
}
function tradeList(o, mine) {
  var list = el("div", "tlist"), shop = gcat().shop, mons = gcat().monsters, any = false;
  var row = function (art, label, rm) { var r = el("div", "trow"); r.append(art, el("span", "", label)); if (rm) { var b = btn("−", rm); r.append(b); } list.append(r); any = true; };
  Object.keys(o.items || {}).forEach(function (id) { if (!(o.items[id] > 0) || !shop[id]) return; row(gearIco(id, itemIcon(id), 24), shop[id].name + " × " + o.items[id], mine && function () { tradeChange(function (m) { m.items[id]--; if (m.items[id] <= 0) delete m.items[id]; }); }); });
  (o.gear || []).forEach(function (id) { if (!shop[id]) return; row(gearIco(id, itemIcon(id), 24), shop[id].name, mine && function () { tradeChange(function (m) { m.gear = m.gear.filter(function (q) { return q !== id; }); }); }); });
  Object.keys(o.cards || {}).forEach(function (k) {
    var p = k.split(":"), m = mons[p[0]]; if (!(o.cards[k] > 0) || !m) return;
    var cv = shinyIt(monsterCanvas(p[0], +p[1]), p[2] === "1"); cv.style.cssText = "width:24px;height:24px;image-rendering:pixelated";
    row(cv, monPrefix(+p[1], p[2] === "1") + m.name + " card Lv " + ((o.lv || {})[k] || 1) + (o.cards[k] > 1 ? " × " + o.cards[k] : ""), mine && function () { tradeChange(function (mm) { mm.cards[k]--; if (mm.cards[k] <= 0) delete mm.cards[k]; }); });
  });
  if (o.coins) row(ico("coin", 24), o.coins + " Lumens", null);
  if (!any) list.append(el("p", "sub", "Nothing yet"));
  return list;
}
/** Choose what to put on the table from your bag, gear and cards. */
function tradePicker() {
  var g = $("trade").firstElementChild, h = G.st.hero, shop = gcat().shop, mons = gcat().monsters, m = TR.mine;
  TR.pick = true; g.replaceChildren(el("h3", "", "Add to the trade"));
  var grid = el("div", "tiles"), add = function (art, label, sub, fn) { var t = el("button", "tile shopt"); var ti = el("div", "ti"); ti.append(art); t.append(ti, el("b", "", label), el("span", "pr", sub)); t.onclick = fn; grid.append(t); };
  Object.keys(h.items || {}).forEach(function (id) {
    var n = (h.items[id] || 0) - (m.items[id] || 0), it = shop[id]; if (n <= 0 || !it) return;
    add(gearIco(id, itemIcon(id), 28), it.name, "× " + n, function () { tradeChange(function (o) { o.items[id] = (o.items[id] || 0) + 1; }); });
  });
  (h.owned || []).forEach(function (id) {
    var it = shop[id]; if (!it || id === h.weapon || id === h.armor || m.gear.indexOf(id) >= 0) return;
    add(gearIco(id, itemIcon(id), 28), it.name, "Gear", function () { tradeChange(function (o) { o.gear.push(id); }); });
  });
  var counts = {}, lvs = {};
  (h.cards || []).forEach(function (cd) { var k = cd.id + ":" + (cd.v || 0) + ":" + (cd.s ? 1 : 0); counts[k] = (counts[k] || 0) + 1; lvs[k] = Math.max(lvs[k] || 1, cd.lv || 1); });
  Object.keys(counts).forEach(function (k) {
    var p = k.split(":"), n = counts[k] - (m.cards[k] || 0); if (n <= 0 || !mons[p[0]]) return;
    var cv = shinyIt(monsterCanvas(p[0], +p[1]), p[2] === "1"); cv.style.cssText = "width:28px;height:28px;image-rendering:pixelated";
    add(cv, monPrefix(+p[1], p[2] === "1") + mons[p[0]].name, "Card × " + n + (k === h.pet ? " · pet" : ""), function () { tradeChange(function (o) { o.cards[k] = (o.cards[k] || 0) + 1; o.lv[k] = lvs[k]; }); });
  });
  if (!grid.children.length) g.append(el("p", "sub", "Nothing to trade yet."));
  g.append(grid);
  var b = btn("Back to the trade", tradeDraw); b.className = "plain"; g.append(b);
}
