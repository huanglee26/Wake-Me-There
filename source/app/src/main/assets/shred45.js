/* v0.45: shield shaving. Monsters that act twice also carry more shields, so every class gets one art that shreds shields,
   weakness or not (a hit that already struck a weakness does not shred twice). Most shred 1; the Gunner's Snipe, made for breaking, shreds 2
   (the Blacksmith's Sunder already shreds 2). The Apothecary, all support, has none. */
var SHRED_ARTS = {W: ["Pierce", 1], M: ["Thunder", 1], T: ["Swift Strike", 1], C: ["Holy Light", 1], AR: ["Pinning Shot", 1], VA: ["Blood Bite", 1],
  TA: ["Whip Lash", 1], ME: ["Coin Toss", 1], GU: ["Snipe", 2], GD: ["Bulwark Bash", 1], CA: ["Marked Shot", 1], WF: ["Trek Shot", 1],
  SG: ["Starlight", 1], GE: ["Stone Spike", 1], CH: ["Time Bomb", 1], HE: ["Still Strike", 1], PI: ["Palm Strike", 1], BA: ["Dissonance", 1]};
function shredPatch(c) {
  if (!c || !c.skills || c._shred || typeof ctSkillId !== "function" || !Object.keys(c.skills).length) return;
  c._shred = true;
  Object.keys(SHRED_ARTS).forEach(function (k) {
    var id; try { id = ctSkillId(SHRED_ARTS[k][0], k); } catch (e) { id = null; }
    var x = id && c.skills[id], n = SHRED_ARTS[k][1]; if (!x) return;
    var st = x.a || x.steps;
    if (st && st.length) {
      var d = st.filter(function (s) { return s.t === "dmg"; })[0], bomb = st.filter(function (s) { return s.t === "bomb"; })[0];
      if (d) d.shred = Math.max(d.shred || 0, n);
      else if (bomb) { bomb.shred = Math.max(bomb.shred || 0, n); if (x.d && !/shield/.test(x.d)) x.d += "; shreds " + n + " shield when it goes off"; } // Time Bomb
    }
    else x.pierce = Math.max(x.pierce || 0, n);
    x.shred45 = n;
  });
}
(function () {
  var _gcatShred = gcat;
  gcat = function () { var c = _gcatShred.apply(this, arguments); try { shredPatch(c); } catch (e) {} return c; };
})();
