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

/* Evolving a shredding art (by its Fork node, or by Mastery before the class tree) adds a follow-up: one more strike, free of SP,
   that shreds another shield (two if it lands on a weakness). Single-target arts strike the same foe again (another foe if it fell);
   Dissonance strikes every foe again. */
function shredEvolved(x) {
  if (!x || !x.shred45) return false;
  if (x.evo) return true;
  try { return typeof ctLive === "function" && ctLive() && (((ctSave().sum || {}).evo) || []).indexOf(x.id) >= 0; } catch (e) { return false; }
}
function shredFollow(u, x, targets) {
  var foes = bAlive(B.foes); if (!foes.length) return;
  var all = x.to === "all", t = all ? foes : (targets || []).filter(function (q) { return q && q.hp > 0 && q.side === "foe"; }).slice(0, 1);
  if (!t.length) t = [foes[Math.floor(Math.random() * foes.length)]];
  var magic = x.kind === "magic", ty = String(x.type || "").split(",")[0];
  floatTxt(u, "Follow-up!", "#ffd23f");
  runEffect(u, {name: x.name, kind: magic ? "magic" : "hit", type: ty && ty !== "best" ? ty : magic ? "best" : "weapon", pow: all ? .6 : 1, to: all ? "all" : "one", shield: 1}, t);
  blog(u.name + "'s " + x.name + " strikes again!");
}
(function () {
  var _doActionShred = doAction;
  doAction = function (u, x, targets, boost) {
    var r = _doActionShred.apply(this, arguments);
    try { if (B && !B.over && u && u.side !== "foe" && !u.mon && shredEvolved(x)) shredFollow(u, x, targets); } catch (e) { console.warn("shred", e); }
    return r;
  };
  var _skillLongShred = skillLong;
  skillLong = function (x) {
    var d = _skillLongShred.apply(this, arguments);
    try { if (x && x.shred45 && d && d.lines) d.lines.push(shredEvolved(x) ? "Follow-up: strikes once more, free of SP, and shreds another shield." : "Evolved: strikes once more, free of SP, and shreds another shield."); } catch (e) {}
    return d;
  };
})();
