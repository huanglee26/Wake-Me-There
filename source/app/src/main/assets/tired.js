"use strict";
/* v0.74 (Chat B): tired skills, Driftward's rule (owner, 26 Dec 2026: brought over from Driftward).
   A skill you cannot afford still works: it takes the SP that is left, everything it does is halved (damage, healing,
   buffs and wards), and an art with a cooldown recharges 25% slower. Its button shows ½. Monsters are not affected.
   Turn-based battles: the outermost doAction marks the user tired; hurt() halves their damage, floatNum() their healing
   (it shows the halved number), and any buff they gave is halved afterwards.
   Dungeon battles: rtUse gets a copy of the skill at half power. */
var TIRED = {u: null, rt: null};

function trdFree(u, x) { try { return typeof hyFree === "function" && hyFree(u, x); } catch (e) { return false; } }
/** Would this skill run tired for u? (A hero or an ally, the skill costs SP, and u has less than that.) */
function trdIs(u, x) { return !!(u && x && u.side !== "foe" && !u.mon && x.sp && (u.sp || 0) < x.sp && !trdFree(u, x)); }

(function () {
  // ---------- turn-based ----------
  if (typeof doAction === "function") {
    var _do = doAction;
    doAction = function (u, x, targets, boost) {
      if (TIRED.u || !trdIs(u, x)) return _do.apply(this, arguments);
      var snap = {};
      ((window.B && B.party) || []).forEach(function (p, i) { snap[i] = JSON.stringify(p.buff || {}); });
      TIRED.u = u;
      try { floatTxt(u, "Tired · ½", "#ffd76a"); } catch (e) {}
      try { return _do.apply(this, arguments); }
      finally {
        TIRED.u = null;
        u.sp = Math.max(0, u.sp || 0); // it took what was left
        // buffs and wards it gave are halved: a +30% becomes +15%
        ((window.B && B.party) || []).forEach(function (p, i) {
          var was = {}; try { was = JSON.parse(snap[i] || "{}"); } catch (e) {}
          Object.keys(p.buff || {}).forEach(function (k) {
            var v = p.buff[k]; if (!Array.isArray(v) || typeof v[0] !== "number") return;
            if (JSON.stringify(was[k]) !== JSON.stringify(v)) v[0] = 1 + (v[0] - 1) / 2;
          });
        });
        if (x.cd && u.cds && u.cds[x.id] > 0) u.cds[x.id] = Math.ceil(x.cd * 1.25); // recharges slower
      }
    };
  }
  if (typeof hurt === "function") {
    var _hurt = hurt;
    hurt = function (src, t, d, o) { if (TIRED.u && src === TIRED.u && t && t.side === "foe") d = d * .5; return _hurt.call(this, src, t, d, o); };
  }
  if (typeof floatNum === "function") {
    var _fn = floatNum;
    floatNum = function (u, n, cls) {
      if (TIRED.u && cls === "heal" && u && u.side !== "foe" && n > 1) { var cut = Math.floor(n / 2); u.hp = Math.max(1, u.hp - cut); n -= cut; }
      return _fn.call(this, u, n, cls);
    };
  }

  // ---------- dungeon (real-time) ----------
  if (typeof rtReady === "function" && typeof rtUse === "function") {
    var _ready = rtReady, _use = rtUse;
    rtReady = function (m, id, x) {
      if (_ready.apply(this, arguments)) return true;
      // only short of SP: still usable, tired (cooldown and silence still count)
      return !!(m && x && (m.cds[id] || 0) <= RT.t && !(m.u.rt && m.u.rt.st && m.u.rt.st.silence > RT.t && x.kind !== "hit") && (TIRED.rt === m || m.side === "hero"));
    };
    rtUse = function (m, id, x) {
      if (!(m && x && x.sp && (m.u.sp || 0) < x.sp)) return _use.apply(this, arguments);
      var half = Object.assign({}, x, {pow: (x.pow || 1) * .5, tired: 1});
      if (x.heal) half.heal = x.heal * .5;
      if (x.buff) { half.buff = {}; Object.keys(x.buff).forEach(function (k) { half.buff[k] = 1 + (x.buff[k] - 1) / 2; }); }
      TIRED.rt = m;
      var ok;
      try { ok = _use.call(this, m, id, half); } finally { TIRED.rt = null; }
      if (ok) {
        m.u.sp = Math.max(0, m.u.sp || 0);
        if (m.cds[id] > RT.t) m.cds[id] = RT.t + (m.cds[id] - RT.t) * 1.25;
        try { rtFloat(m, "Tired · ½", "miss"); } catch (e) {}
      }
      return ok;
    };
  }
})();
