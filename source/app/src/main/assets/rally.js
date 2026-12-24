"use strict";
/* v0.66: Brave Point and SP sharing skills (from books: War Cry, Second Wind, Rallying Blow, Inspire, Kindred Chorus,
   Spirit Link, Mana Tide). In turn battles they give BP and share SP; outside their classes they work at reduced
   strength (half the BP, 60% of the SP). Dungeon battles have no BP, so each BP fills 12% of the Ultimate gauge there. */
function rlNative(u, x) { try { return typeof cbNative === "function" ? cbNative(u, Object.assign({id: x.id}, x)) : true; } catch (e) { return true; } }
function rlAlive(l) { return l.filter(function (t) { return t && t.hp > 0; }); }
(function () {
  // ---------- turn battles ----------
  var _da = doAction;
  doAction = function (u, x, targets, boost) {
    if (!x || !window.B || u.side === "foe" || x.item) return _da.apply(this, arguments);
    if (x.rally) {
      boost = boost || 0;
      var full = rlNative(u, x), said = u.name + " uses " + x.name, bits = [];
      try { anim(u, "cast", 500); } catch (e) {}
      if (boost) { u.bp -= boost; u.boosted = true; }
      if (x.sp) u.sp = Math.max(0, u.sp - x.sp);
      if (x.hpCost) { var cost = Math.round(u.mhp * x.hpCost); u.hp = Math.max(1, u.hp - cost); try { floatNum(u, cost, ""); } catch (e) {} }
      var tg = x.to === "self" ? [u] : x.to === "party" ? rlAlive(B.party) : rlAlive(targets || []);
      var bp = x.bp ? (full ? x.bp : Math.max(1, Math.floor(x.bp / 2))) + Math.floor(boost / 2) : 0;
      if (bp) { tg.forEach(function (t) { t.bp = Math.min(6, (t.bp || 0) + bp); try { floatTxt(t, "+" + bp + " BP", "#ffd23f"); } catch (e) {} }); bits.push("+" + bp + " BP"); }
      if (x.spPct) tg.forEach(function (t) { if (!t.msp) return; var n = Math.min(t.msp - t.sp, Math.round(t.msp * x.spPct * (full ? 1 : .6) * (1 + boost * .25))); if (n > 0) { t.sp += n; try { floatTxt(t, "+" + n + " SP", "#8fc7ff"); } catch (e) {} } });
      if (x.spGive) {
        var pool = Math.min(u.sp, Math.round(u.msp * x.spGive * (full ? 1 : .6) * (1 + boost * .25))), rec = tg.filter(function (t) { return t !== u && t.msp > 0 && t.sp < t.msp; }), given = 0;
        if (rec.length && pool > 0) {
          var each = Math.max(1, Math.floor(pool / rec.length));
          rec.forEach(function (t) { var n = Math.min(each, t.msp - t.sp, pool - given); if (n <= 0) return; t.sp += n; given += n; try { floatTxt(t, "+" + n + " SP", "#8fc7ff"); } catch (e) {} });
          u.sp -= given; bits.push(given + " SP shared");
        } else bits.push("no one needs SP");
      }
      try { tg.forEach(function (t) { auraFx(t, x.spGive || x.spPct ? "#8fc7ff" : "#ffd23f"); }); } catch (e) {}
      blog(said + (bits.length ? ": " + bits.join(", ") : ""));
      return;
    }
    var r = _da.apply(this, arguments);
    if (x.bpGain && u.hp > 0) { var g = rlNative(u, x) ? x.bpGain : 1; u.bp = Math.min(6, (u.bp || 0) + g); try { floatTxt(u, "+" + g + " BP", "#ffd23f"); } catch (e) {} }
    return r;
  };
  if (typeof skillText === "function") {
    var _st = skillText;
    skillText = function (x) {
      if (x && (x.rally || x.bpGain)) { var to = {one: "one foe", all: "all foes", self: "self", ally: "one ally", party: "all allies"}[x.to]; return (x.d || x.name) + " · " + to + (x.sp ? " · " + x.sp + " SP" : ""); }
      return _st.apply(this, arguments);
    };
  }
  // ---------- dungeon battles: BP becomes Ultimate gauge ----------
  if (typeof rtUse === "function") {
    var _ru = rtUse;
    rtUse = function (m, id, x) {
      if (window.RT && RT.puppet) return _ru.apply(this, arguments); // a co-op guest: the host runs it
      if (!x || !(x.rally || x.bpGain)) return _ru.apply(this, arguments);
      if (x.bpGain) { var r0 = _ru.apply(this, arguments); if (r0) { m.u.lim = Math.min(100, (m.u.lim || 0) + 12); } return r0; }
      if (!rtReady(m, id, x)) return false;
      m.cds[id] = RT.t + rtCd(x); m.u.sp = Math.max(0, (m.u.sp || 0) - (x.sp || 0));
      rtFloat(m, x.name, "skill"); try { rtAnim(m, "cast"); } catch (e) {}
      var full = rlNative(m.u, x), team = RT.units.filter(function (o) { return o.side === "hero" && o.u.hp > 0; });
      if (x.hpCost) { var c = Math.round(m.u.mhp * x.hpCost); m.u.hp = Math.max(1, m.u.hp - c); rtFloat(m, "-" + c, ""); }
      var tg = x.to === "self" ? [m] : x.to === "party" ? team : [team.filter(function (o) { return o !== m; }).sort(function (a, b) { return (a.u.lim || 0) - (b.u.lim || 0); })[0] || m];
      if (x.bp) { var g = (full ? x.bp : Math.max(1, Math.floor(x.bp / 2))) * 12; tg.forEach(function (o) { o.u.lim = Math.min(100, (o.u.lim || 0) + g); rtFloat(o, "Ultimate +" + g + "%", "heal"); }); }
      if (x.spPct) tg.forEach(function (o) { if (!o.u.msp) return; var n = Math.min(o.u.msp - (o.u.sp || 0), Math.round(o.u.msp * x.spPct * (full ? 1 : .6))); if (n > 0) { o.u.sp += n; rtFloat(o, "+" + n + " SP", "heal"); } });
      if (x.spGive) {
        var rec = (x.to === "ally" ? [team.filter(function (o) { return o !== m && o.u.msp > 0; }).sort(function (a, b) { return (a.u.sp / a.u.msp) - (b.u.sp / b.u.msp); })[0]] : team.filter(function (o) { return o !== m && o.u.msp > 0; })).filter(Boolean);
        var pool = Math.min(m.u.sp || 0, Math.round(m.u.msp * x.spGive * (full ? 1 : .6))), given = 0, each = rec.length ? Math.max(1, Math.floor(pool / rec.length)) : 0;
        rec.forEach(function (o) { var n = Math.min(each, o.u.msp - (o.u.sp || 0), pool - given); if (n > 0) { o.u.sp += n; given += n; rtFloat(o, "+" + n + " SP", "heal"); } });
        m.u.sp -= given;
      }
      try { rtSkills(); rtPartyBars(); } catch (e) {}
      return true;
    };
  }
})();
