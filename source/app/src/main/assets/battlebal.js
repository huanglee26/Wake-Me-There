"use strict";
/* v0.57: battle balance.
   - Monsters hit harder: defense still softens a blow, but it no longer walls monsters out (the divisor uses DEF x2, not x4).
   - Basic attacks restore SP (8% of max SP, at least 3), and each SP-restoring trinket you wear adds 4% more.
   Real-time battles get the same: monsters' blows are stronger and basic hits restore the same SP. */
var BAL = {foe: 1.6, sp: .08, spItem: .04};
function balSpItems(u) { return (u && u.fx ? u.fx.filter(function (f) { return f === "spregen"; }).length : 0); }
function balSpGain(u) { return Math.max(3, Math.round((u.msp || 0) * (BAL.sp + BAL.spItem * balSpItems(u)))); }
(function () {
  var _hurt = hurt;
  hurt = function (src, t, d, o) {
    try {
      if (src && t && src.side === "foe" && t.side !== "foe" && d > 0 && o && (o.phys || o.magic) && typeof bStat === "function") {
        var D = Math.max(0, bStat(t, o.magic ? "mdef" : "def") || 0);
        d = d * (100 + D * 4) / (100 + D * 2) * BAL.foe;
      }
    } catch (e) {}
    return _hurt.call(this, src, t, d, o);
  };
  var _da = doAction;
  doAction = function (u, x, targets, boost) {
    var r = _da.apply(this, arguments);
    try {
      if (u && u.side !== "foe" && x && x.kind === "attack" && u.msp && u.hp > 0 && u.sp < u.msp) {
        var n = Math.min(u.msp - u.sp, balSpGain(u)); u.sp += n;
        setTimeout(function () { try { floatNum(u, "+" + n + " SP", "sp"); } catch (e) {} }, 350);
      }
    } catch (e) {}
    return r;
  };
})();
// real time
(function () {
  if (typeof rtDmgMul === "function") { var _dm = rtDmgMul; rtDmgMul = function (m, t, x) { var k = _dm.apply(this, arguments); return m && m.side === "foe" ? k * 1.4 : k; }; }
  if (typeof rtBasic === "function") {
    var _rb = rtBasic;
    rtBasic = function (m) {
      var sp0 = m && m.u ? m.u.sp : 0, r = _rb.apply(this, arguments);
      if (r && m && m.side === "hero" && m.u.msp) { var want = sp0 + balSpGain(m.u); if (m.u.sp < want) m.u.sp = Math.min(m.u.msp, want); }
      return r;
    };
  }
})();
