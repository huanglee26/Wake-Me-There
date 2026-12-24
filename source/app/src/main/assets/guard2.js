"use strict";
/* v0.66b: support skills from books: Aegis and Bulwark (shields that soak damage), Protect (take an ally's blows),
   Sanctuary (the party takes 20% less damage), Phoenix Blessing (rise once with 30% HP) and Spell Mirror (reflect spells).
   Turn battles count rounds (3, Phoenix 5, Mirror 2); dungeon battles count seconds (4 per round).
   Outside their classes they work at 60% (shields) or for one round less. */
var GD_SEC = 4;
function gdNative(u, x) { try { return typeof cbNative === "function" ? cbNative(u, x) : true; } catch (e) { return true; } }
function gdMsg(t, s, col) { try { floatTxt(t, s, col || "#8fd8ff"); } catch (e) {} }
(function () {
  // ---------- turn battles ----------
  var _da = doAction;
  doAction = function (u, x, targets, boost) {
    if (!x || !x.sup || !window.B || u.side === "foe" || x.item) return _da.apply(this, arguments);
    boost = boost || 0;
    var full = gdNative(u, x), k = full ? 1 : .6, R = B.round || 0, extra = Math.floor(boost / 2), lose = full ? 0 : 1;
    try { anim(u, "cast", 500); } catch (e) {}
    if (boost) { u.bp -= boost; u.boosted = true; }
    if (x.sp) u.sp = Math.max(0, u.sp - x.sp);
    var alive = function (l) { return l.filter(function (t) { return t && t.hp > 0; }); };
    var tg = x.to === "party" ? alive(B.party) : x.to === "self" ? [u] : alive(targets || []), said = u.name + " uses " + x.name;
    var mult = 1 + boost * .3;
    tg.forEach(function (t) {
      if (x.sup === "aegis" || x.sup === "bulwark") {
        var n = Math.round((x.sup === "aegis" ? bStat(u, "mag") * 1.6 + t.mhp * .12 : bStat(u, "def") * 1.2 + t.mhp * .08) * k * mult);
        t.ward = Math.max(t.ward || 0, n); t.wardTo = R + 3 + extra; gdMsg(t, "Shield " + n);
        try { fxOn(t, "shield", {size: 110}); } catch (e) {}
      } else if (x.sup === "protect") { if (t !== u) { t.coverBy = u; t.coverTo = R + 3 + extra - lose; gdMsg(t, "Protected by " + u.name.split(" ")[0]); } }
      else if (x.sup === "sanct") { t.sanctTo = R + 3 + extra - lose; gdMsg(t, "Sanctuary"); }
      else if (x.sup === "phoenix") { t.reraise = R + 5 + extra - lose; gdMsg(t, "Phoenix Blessing", "#ffb46a"); }
      else if (x.sup === "mirror") { t.mirrorTo = R + 2 + extra - lose; t.reflect = true; gdMsg(t, "Spell Mirror", "#bfe3ff"); }
      try { auraFx(t, x.sup === "phoenix" ? "#ffb46a" : "#8fd8ff"); } catch (e) {}
    });
    blog(said);
  };
  if (typeof hurt === "function") {
    var _h = hurt;
    hurt = function (src, t, d, o) {
      if (!t || !window.B || t.side === "foe") return _h.apply(this, arguments);
      var R = B.round || 0;
      if (t.mirrorTo != null && R > t.mirrorTo) { t.mirrorTo = null; t.reflect = false; }
      if (t.coverBy && R <= (t.coverTo || 0) && t.coverBy.hp > 0 && t.coverBy !== t && src && src.side === "foe") { gdMsg(t.coverBy, "Protect"); try { anim(t.coverBy, "lunge", 300); } catch (e) {} t = t.coverBy; d *= .7; }
      if (t.sanctTo != null && R <= t.sanctTo) d *= .8;
      var w = t.ward > 0 && R <= (t.wardTo || 0) ? t.ward : 0, hp0 = t.hp;
      if (w) t.hp = hp0 + w; // the shield soaks first
      var out = _h.call(this, src, t, d, o);
      if (w) {
        var lost = hp0 + w - t.hp, soak = Math.min(w, lost);
        t.ward = w - soak; t.hp = lost <= w ? hp0 : t.hp;
        if (soak > 0) gdMsg(t, t.ward > 0 ? "Shield −" + soak : "Shield broke");
      }
      if (t.hp <= 0 && t.reraise != null && R <= t.reraise) { t.reraise = null; t.hp = Math.max(1, Math.round(t.mhp * .3)); gdMsg(t, "Rises again!", "#ffb46a"); try { fxOn(t, "heal"); } catch (e) {} }
      return out;
    };
  }
  if (typeof skillText === "function") {
    var _st = skillText;
    skillText = function (x) {
      if (x && x.sup) { var to = {ally: "one ally", party: "all allies", self: "self"}[x.to]; return (x.d || x.name) + " · " + to + (x.sp ? " · " + x.sp + " SP" : ""); }
      return _st.apply(this, arguments);
    };
  }
  // ---------- dungeon battles ----------
  if (typeof rtUse === "function") {
    var _ru = rtUse;
    rtUse = function (m, id, x) {
      if ((window.RT && RT.puppet) || !x || !x.sup) return _ru.apply(this, arguments);
      if (!rtReady(m, id, x)) return false;
      m.cds[id] = RT.t + rtCd(x); m.u.sp = Math.max(0, (m.u.sp || 0) - (x.sp || 0));
      rtFloat(m, x.name, "skill"); try { rtAnim(m, "cast"); } catch (e) {}
      var full = gdNative(m.u, x), k = full ? 1 : .6, lose = full ? 0 : 1, team = RT.units.filter(function (o) { return o.side === "hero" && o.u.hp > 0; });
      var tg = x.to === "party" ? team : [team.filter(function (o) { return o !== m; }).sort(function (a, b) { return a.u.hp / a.u.mhp - b.u.hp / b.u.mhp; })[0] || m];
      tg.forEach(function (o) {
        if (x.sup === "aegis" || x.sup === "bulwark") { var n = Math.round((x.sup === "aegis" ? rtStat(m.u, "mag") * 1.6 + o.u.mhp * .12 : rtStat(m.u, "def") * 1.2 + o.u.mhp * .08) * k); o.u.ward = Math.max(o.u.ward || 0, n); o.u.wardT = RT.t + 3 * GD_SEC; rtFloat(o, "Shield " + n, "heal"); }
        else if (x.sup === "protect") { if (o !== m) { o.coverBy = m; o.coverT = RT.t + (3 - lose) * GD_SEC; rtFloat(o, "Protected", "heal"); } }
        else if (x.sup === "sanct") { o.sanctT = RT.t + (3 - lose) * GD_SEC; rtFloat(o, "Sanctuary", "heal"); }
        else if (x.sup === "phoenix") { o.reraiseT = RT.t + (5 - lose) * GD_SEC; rtFloat(o, "Phoenix Blessing", "heal"); }
        else if (x.sup === "mirror") { o.mirrorT = RT.t + (2 - lose) * GD_SEC; rtFloat(o, "Spell Mirror", "heal"); }
        try { rtFx(o, "heal"); } catch (e) {}
      });
      try { rtSkills(); } catch (e) {}
      return true;
    };
  }
  if (typeof rtDmgMul === "function") {
    var _dm = rtDmgMul;
    rtDmgMul = function (m, t, x) {
      var k = _dm.apply(this, arguments);
      if (t && t.side === "hero") { if (t.sanctT > RT.t) k *= .8; if (t.mirrorT > RT.t && x && x.kind === "magic") k *= .5; }
      return k;
    };
  }
  if (typeof rtHit === "function") {
    var _rh = rtHit;
    rtHit = function (m, t, x, type) {
      if (!t || t.side !== "hero" || !window.RT) return _rh.apply(this, arguments);
      if (!(x && x._cov) && t.coverBy && t.coverT > RT.t && t.coverBy.u.hp > 0 && t.coverBy !== t && m && m.side === "foe") { rtFloat(t.coverBy, "Protect", "heal"); var cov = t.coverBy; return rtHitCovered(m, cov, x, type, _rh); }
      var w = t.u.ward > 0 && t.u.wardT > RT.t ? t.u.ward : 0, hp0 = t.u.hp;
      if (w) t.u.hp = hp0 + w;
      var r = _rh.apply(this, arguments);
      if (w) { var lost = hp0 + w - t.u.hp, soak = Math.min(w, lost); t.u.ward = w - soak; if (lost <= w) t.u.hp = hp0; if (soak > 0 && t.u.ward <= 0) rtFloat(t, "Shield broke", "miss"); }
      if (t.u.hp <= 0 && t.reraiseT > RT.t) { t.reraiseT = 0; t.u.hp = Math.max(1, Math.round(t.u.mhp * .3)); t.dying = 0; t.el.classList.remove("dead"); rtFloat(t, "Rises again!", "heal"); try { rtFx(t, "heal"); } catch (e) {} }
      return r;
    };
  }
  function rtHitCovered(m, cov, x, type, orig) { var px = Object.assign({}, x, {pow: (x.pow || 1) * .7, _cov: true}); return rtHit(m, cov, px, type); }
})();
