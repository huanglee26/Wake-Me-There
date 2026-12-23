"use strict";
/* v0.49: card duels between two players. The challenger's phone (host) runs the duel; the friend's phone (guest) shows it
   and sends its moves. They meet in rooms/<rid> on the friend server (the parent game's lvNet):
   rooms/<rid>/state = {v, g (the duel, from the host's side), pops, log}; rooms/<rid>/acts/<seq> = a guest move.
   On the guest the duel is shown flipped (the guest is "you"), so the same screen and controls work. */
const PVP = (() => {
  const S = (typeof SETUP !== "undefined" && SETUP && SETUP.pvp) || null;
  if (!S) return null;
  const P = {role: S.role, rid: S.rid, v: 0, seen: 0, lastSeq: 0, seq: 0, pops: [], timer: 0, pushT: 0, idle: 0, idleAt: 0, gone: false};
  const net = (op, path, data, cb) => { try { window.parent.pvpNet(op, "rooms/" + P.rid + (path ? "/" + path : ""), data, cb || (() => {})); } catch (e) {} };
  P.net = net;
  return P;
})();

if (PVP) {
  // ---------- both phones: a duel as plain data and back ----------
  const flipSide = s => s === "you" ? "ai" : s === "ai" ? "you" : s;
  const packUnit = u => u ? Object.assign({}, u, {c: undefined, cid: u.c && u.c.id}) : null;
  const unpackUnit = (u, flip) => { if (!u) return null; const x = Object.assign({}, u); x.c = DATA.monsters[u.cid] || DATA.monsters[u.id]; delete x.cid; if (flip) x.owner = flipSide(x.owner); return x; };
  const packPlayer = Q => Object.assign({}, Q, {active: Q.active.map(packUnit), bench: Q.bench.map(packUnit)});
  const unpackPlayer = (Q, flip) => { const x = Object.assign({}, Q, {active: Q.active.map(u => unpackUnit(u, flip)), bench: Q.bench.map(u => unpackUnit(u, flip))}); if (flip) x.side = flipSide(x.side); return x; };
  window.pvpPack = () => {
    const g = Object.assign({}, G, {you: packPlayer(G.you), ai: packPlayer(G.ai)});
    return JSON.parse(JSON.stringify(g));
  };
  // ---------- the host: runs the duel; the friend plays the "ai" side ----------
  if (PVP.role === "host") {
    const _pop = pop;
    pop = function (u, text, cls) { if (u) PVP.pops.push({uid: u.uid, text, cls: cls || ""}); return _pop.apply(this, arguments); };
    const push = () => {
      if (PVP.pushT) return;
      PVP.pushT = setTimeout(() => { PVP.pushT = 0;
        if (!G) return;
        PVP.v++;
        const st = {v: PVP.v, at: Date.now(), g: window.pvpPack(), pops: PVP.pops.splice(0), log: ($("ticker") || {}).textContent || ""};
        PVP.net("put", "state", st);
      }, 200);
    };
    const _render = render;
    render = function () { const r = _render.apply(this, arguments); push(); return r; };
    // the friend's turn: no AI; their moves come from the room
    aiTurn = function () { PVP.idleAt = Date.now(); push(); };
    const unitBy = uid => [...G.you.active, ...G.you.bench, ...G.ai.active, ...G.ai.bench].find(u => u && u.uid === uid) || null;
    const target = t => t == null ? null : Array.isArray(t) ? t : t.uid ? unitBy(t.uid) : null;
    const apply = a => {
      if (!G || G.over) return;
      const Q = G.ai;
      if (a.t === "leave") return finish(G.you, G.foeName + " left the duel.");
      if (G.cur !== "ai") return;
      PVP.idleAt = Date.now(); PVP.idle = 0;
      if (a.t === "play") playCard(Q, a.hi, target(a.target));
      else if (a.t === "move") { const u = unitBy(a.uid); if (u && Q.active.includes(u)) useMove(Q, u, a.mi, target(a.tgt), !!a.over); }
      else if (a.t === "swap") swap(Q, a.ai, a.bi);
      else if (a.t === "end") nextTurn();
      render();
    };
    const poll = () => {
      if (!G || PVP.gone) return;
      PVP.net("get", "acts", null, d => {
        if (d) Object.keys(d).map(Number).filter(k => k > PVP.lastSeq).sort((a, b) => a - b).forEach(k => { PVP.lastSeq = k; try { apply(d[k]); } catch (e) { console.error(e); } });
        // a friend who stays silent for 2 minutes on their turn loses it; three in a row forfeits
        if (G && !G.over && G.cur === "ai" && PVP.idleAt && Date.now() - PVP.idleAt > 120000) {
          PVP.idleAt = Date.now(); PVP.idle++;
          if (PVP.idle >= 3) finish(G.you, G.foeName + " stopped playing.");
          else { say(G.foeName + " ran out of time."); nextTurn(); render(); }
        }
        if (G && G.over) push();
        PVP.timer = setTimeout(poll, 900);
      });
    };
    setTimeout(poll, 1500);
  }
  // ---------- the guest: shows the host's duel flipped, and sends its moves ----------
  if (PVP.role === "guest") {
    const send = a => { PVP.seq++; PVP.net("put", "acts/" + PVP.seq, Object.assign({at: Date.now()}, a)); toastWait(); };
    const toastWait = () => { const t = $("ticker"); if (t) t.classList.add("pvpwait"); };
    const enc = t => t == null ? null : Array.isArray(t) ? t : t.uid ? {uid: t.uid} : null;
    playCard = function (Q, hi, tgt) { if (Q !== G.you || G.cur !== "you") return false; send({t: "play", hi, target: enc(tgt)}); return true; };
    useMove = function (Q, u, mi, tgt, over) { if (Q !== G.you || G.cur !== "you") return; send({t: "move", uid: u.uid, mi, tgt: enc(tgt), over: !!over}); };
    swap = function (Q, ai, bi) { if (Q !== G.you || G.cur !== "you") return; send({t: "swap", ai, bi}); };
    nextTurn = function () { if (G && G.cur === "you" && !G.over) send({t: "end"}); };
    aiTurn = function () {};
    const show = st => {
      const g = st.g, over = g.over;
      G = Object.assign({}, g, {you: unpackPlayer(g.ai, true), ai: unpackPlayer(g.you, true), cur: flipSide(g.cur), swap: false, picking: false, over: false, rules: Object.assign({}, g.rules, {idle: 0}),
        foeName: (SETUP.pvp && SETUP.pvp.foeName) || "Your friend"});
      if (G.field) G.field = Object.assign({}, G.field, {owner: flipSide(G.field.owner)});
      $("rollov").style.display = "none";
      const t = $("ticker"); if (t) t.classList.remove("pvpwait");
      render();
      if (t && st.log) t.textContent = st.log.replace(/\bYour /g, G.foeName + "'s ").replace(/\bYou\b/g, G.foeName).replace(new RegExp("\\b" + (SETUP.pvp.selfName || "\u0000") + "\\b", "g"), "You");
      (st.pops || []).forEach(p => FX.push(p)); showPops();
      if (over) {
        const youWon = g.result ? !g.result.won : G.you.ko >= G.rules.ko;
        G.result = {won: youWon, kos: G.you.ko, foeKos: G.ai.ko, turns: G.turn, why: (g.result && g.result.why) || "", rev: {}};
        finish(youWon ? G.you : G.ai, youWon ? "You won the duel!" : G.foeName + " won the duel.");
        G.result.won = youWon;
      }
    };
    const poll = () => {
      PVP.net("get", "state", null, st => {
        if (st && st.v && st.v !== PVP.seen) { PVP.seen = st.v; try { show(st); } catch (e) { console.error(e); } }
        if (st && !(G && G.over) && Date.now() - (st.at || 0) > 150000) { G = G || {}; if (!G.over) { say("The host left the duel."); } }
        if (!(G && G.over)) PVP.timer = setTimeout(poll, 900);
      });
    };
    window.pvpGuestStart = () => {
      try { FOEKEY = "you"; } catch (e) {} // the host's deck is the foe's
      $("rollov").style.display = "none";
      const t = $("ticker"); if (t) t.textContent = "Waiting for the duel to start...";
      poll();
    };
    window.pvpGuestLeave = () => send({t: "leave"});
  }
}
// test hook: the duel's own functions, as the duel itself sees them (after the friend-duel changes)
if (PVP) window.PVPT = () => ({playCard, useMove, swap, nextTurn, render, G});
