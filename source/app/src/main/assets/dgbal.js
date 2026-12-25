"use strict";
/* v0.69: dungeon monsters were too easy (owner). In dungeon battles every monster has more HP and hits harder,
   more so in rarer dungeons: HP x1.7 (Common) up to x2.5 (Legendary), bosses x1.25 on top; their blows x1.2 up to x1.52. */
function dgbRar() { return window.DG && DG.on && DG.run ? Math.max(0, Math.min(4, DG.run.rar || 0)) : -1; }
(function () {
  if (typeof rtNextWave === "function") {
    var _nw = rtNextWave;
    rtNextWave = function () {
      var r = _nw.apply(this, arguments), rar = dgbRar();
      try {
        if (rar >= 0 && window.RT && RT.on && !RT.puppet) RT.units.forEach(function (m) {
          if (m.side !== "foe" || m._dgb) return; m._dgb = true;
          var k = (1.7 + .2 * rar) * (m.u.boss ? 1.25 : 1);
          m.u.mhp = Math.round(m.u.mhp * k); m.u.hp = Math.round(m.u.hp * k);
        });
      } catch (e) {}
      return r;
    };
  }
  if (typeof rtDmgMul === "function") {
    var _dm = rtDmgMul;
    rtDmgMul = function (m, t, x) { var k = _dm.apply(this, arguments), rar = dgbRar(); return m && m.side === "foe" && rar >= 0 ? k * (1.2 + .08 * rar) : k; };
  }
})();
