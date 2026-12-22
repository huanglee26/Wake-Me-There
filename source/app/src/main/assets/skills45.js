/* v0.45 stage 2: the special parts of the 12 class tree skills that were new to the game (defined in the catalog as ct_*).
 *  leap    Dragoon's Leap: out of reach this turn (foes miss), lands next turn for heavy damage
 *  crit    Shadow Cut: always a critical hit
 *  pets    Alpha Call: every monster on your side strikes at once
 *  life    Elixir of Life: fully restores one ally, or revives a fallen one at full HP
 *  extra   Reload Rush: an extra turn at once, not twice in a row
 *  thorns  Anvil Guard: sends back part of the physical damage taken, for 3 turns */
var _doAction45 = doAction;
doAction = function (u, x, targets, boost) {
  if (!B || !x || u.side === "foe" || x.item) return _doAction45.apply(this, arguments);
  var said = u.name + " uses " + x.name;
  if (x.leap) { // into the sky now; rpg.js lands it on this unit's next turn
    if (x.sp) u.sp -= x.sp;
    if (boost) { u.bp -= boost; u.boosted = true; }
    u.jumping = true; u.leap = {name: x.name, kind: "hit", type: hitTypes(u, {kind: "attack"})[0] || x.type, pow: x.pow * (1 + (boost || 0) * .7), to: "one"};
    anim(u, "lunge", 400); blog(u.name + " leaps out of reach!"); return;
  }
  if (x.life) { // full HP, alive or fallen
    if (x.sp) u.sp -= x.sp;
    targets.forEach(function (t) { var was = t.hp; t.hp = t.mhp; floatNum(t, t.mhp - Math.max(0, was), "heal"); fxOn(t, was > 0 ? "heal" : "ring"); });
    blog(said); return;
  }
  if (x.pets) { // every monster on your side strikes now
    if (x.sp) u.sp -= x.sp;
    var pets = bAlive(B.party).filter(function (p) { return p !== u && (p.pet || p.mon); }), foes = bAlive(B.foes);
    if (!pets.length || !foes.length) { blog(said + ", but no monster answers"); return; }
    pets.forEach(function (p, i) {
      setTimeout(function () {
        var fs = bAlive(B.foes); if (!fs.length || !B) return;
        runEffect(p, {name: x.name, kind: "hit", type: "weapon", pow: 1.2, to: "one"}, [fs[Math.floor(Math.random() * fs.length)]]);
        bdraw();
      }, i * 260);
    });
    blog(said + ": " + pets.length + (pets.length > 1 ? " monsters strike!" : " monster strikes!")); return;
  }
  if (x.extra) { // act again at once
    if (u.lastExtra === B.round) { toast("Not twice in a row"); return; }
    if (x.sp) u.sp -= x.sp;
    u.lastExtra = B.round; B.queue.unshift(u); floatTxt(u, "Extra turn!", "#ffd23f");
    blog(said + ": an extra turn!"); return;
  }
  if (x.crit) B.critNext = u;
  if (x.defpierce) B.defPierce = x.defpierce;
  try { var r = _doAction45.apply(this, arguments); } finally { if (B) { B.critNext = null; B.defPierce = 0; } }
  if (x.thorns) { u.thorns = [x.thorns, B.round + 3]; blog(said + ": defense up; it reflects damage"); }
  if (x.kind === "buff" && x.stat === "atk" && !x.pets) blog(said + ": attack up");
  return r;
};
var _hurt45 = hurt;
hurt = function (src, t, d, o) {
  o = o || {};
  if (B && B.critNext && src === B.critNext && !o.counter) { d *= 1.8; floatTxt(t, "Critical!", "#ffd23f"); }
  var dealt = _hurt45.call(this, src, t, d, o);
  // Anvil Guard: part of the physical damage goes back to the attacker
  if (B && dealt > 0 && o.phys && !o.counter && !o.thorns && t && t.thorns && t.thorns[1] >= B.round && src && src.hp > 0 && src.side !== t.side) {
    var back = Math.max(1, Math.round(dealt * t.thorns[0]));
    _hurt45.call(this, t, src, back, {thorns: true, nofx: true, types: []});
  }
  return dealt;
};

// the skill card says what the new parts do
if (typeof skillLong === "function") (function () {
  var _sl = skillLong;
  skillLong = function (x) {
    var d = _sl.apply(this, arguments);
    try {
      if (x.pets || x.extra || x.life) d.lines = d.lines.filter(function (l) { return !/^Boost/.test(l); }); // no power or duration to boost
      var add = x.defpierce ? "Hits twice (bow, then Wind); ignores " + Math.round(x.defpierce * 100) + "% of DEF." : x.leap ? "Leaps out of reach this turn (foes miss); lands next turn." : x.crit ? "Always a critical hit." : x.pets ? "Every monster on your side strikes at once." :
        x.life ? "Fully restores one ally, or revives a fallen one at full HP." : x.extra ? "Grants an extra turn at once; not twice in a row." : x.thorns ? "Reflects " + Math.round(x.thorns * 100) + "% of physical damage for 3 turns." : "";
      if (add && d && d.lines) { if (x.pets || x.extra || x.life) d.lines[0] = add; else d.lines.splice(1, 0, add); } // those three have no plain line of their own
    } catch (e) {}
    return d;
  };
})();
// Gale Arrow: the foe's DEF counts for less while it lands
var _bStat45 = bStat;
bStat = function (u, k) { var v = _bStat45.apply(this, arguments); return B && B.defPierce && u && u.side === "foe" && (k === "def" || k === "mdef") ? v * (1 - B.defPierce) : v; };
