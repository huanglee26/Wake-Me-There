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

// ---------- v0.45 stage 2: the class specials (Misc line), while the class tree is in use ----------
function ctSpecials() { try { if (!ctLive()) return []; return (ctSave().sum.specials || []).map(function (q) { return q.replace(/^~?[A-Z]+:/, "").replace(/’/g, "'"); }); } catch (e) { return []; } }
/** A special's strength: 1 from your own or the bound class, .75 from a class you bought into but have not bound, 0 if not owned. */
function ctSp(name) {
  try { if (!ctLive()) return 0; var m = 0; (ctSave().sum.specials || []).forEach(function (q) { q = q.replace(/’/g, "'"); if (q.replace(/^~?[A-Z]+:/, "") !== name) return; m = Math.max(m, q.charAt(0) === "~" ? CT_PART : 1); }); return m; } catch (e) { return 0; }
}
/** An on/off special from an unbound class works 75% of the time: rolled once a battle. */
function ctSpOn(u, name) { var m = ctSp(name); if (!m) return false; if (m >= 1) return true; u.spRoll = u.spRoll || {}; if (!(name in u.spRoll)) u.spRoll[name] = Math.random() < m; return u.spRoll[name]; }
function ctHero(u) { return !!(u && B && u === B.party[0] && !u.mon && !u.pet && !u.ai); }
function ctNight() { var hr = new Date().getHours(); return hr >= 18 || hr < 6; }
function ctBond(u) { if (u && (u.pet || u.mon) && !u.bonded && ctSp("Monster Bond")) { var bm = 1 + .1 * ctSp("Monster Bond"); u.bonded = true; ["atk", "mag", "def", "mdef"].forEach(function (k) { u[k] = Math.round(u[k] * bm); }); u.mhp = Math.round(u.mhp * bm); u.hp = Math.round(u.hp * bm); } }
// at the start of a battle: Mana Flow, Evasion, Monster Bond
var _battleStart45 = battleStart;
battleStart = function (fight) {
  var r = _battleStart45.apply(this, arguments);
  try {
    var h = B && B.party[0]; if (!h || !ctLive()) return r;
    h.spRoll = {};
    if (ctSp("Mana Flow")) { h.pas = h.pas || {}; h.pas.manaflow = true; h.manaflowM = ctSp("Mana Flow"); }
    if (ctSp("Evasion")) h.evade = (h.evade || 0) + .05 * ctSp("Evasion");
    B.party.forEach(ctBond);
  } catch (e) {}
  return r;
};
var _callCard45 = callCard;
callCard = function (cd) { var r = _callCard45.apply(this, arguments); try { B.party.forEach(ctBond); } catch (e) {} return r; };
// Item Lore takes over the Apothecary's item bonus while the tree is in use (so it never counts twice)
if (typeof hasPassive === "function") (function () {
  var _hp = hasPassive;
  hasPassive = function (p) { if (p === "herbalist" && typeof ctLive === "function" && ctLive()) return ctSp("Item Lore"); return _hp.apply(this, arguments); };
})();
// Seal Sense: seal chance +10%
var _sealChance45 = sealChance;
sealChance = function (f, pow) { var c = _sealChance45.apply(this, arguments); return c < 1 && ctSp("Seal Sense") ? Math.min(.97, c + .1 * ctSp("Seal Sense")) : c; };
// your actions: Healer's Grace, Blood Thirst, Armour Piercer, Quick Reload, Light Fingers
var _doAction45b = doAction;
doAction = function (u, x, targets, boost) {
  if (!B || !x || !ctHero(u) || x.item || !ctLive()) return _doAction45b.apply(this, arguments);
  var types = []; try { types = x.kind === "attack" ? hitTypes(u, {kind: "attack"}) : String(x.type || "").split(","); } catch (e) {}
  var gun = types.indexOf("gun") >= 0, hp0 = u.hp, sp0 = u.sp;
  if ((x.kind === "heal" || x.kind === "cure") && ctSp("Healer's Grace")) B.healBoost = u;
  var apv = .1 * ctSp("Armour Piercer");
  if (gun && apv) B.defPierce = Math.max(B.defPierce || 0, apv);
  if (x.kind === "steal" && ctSp("Light Fingers")) B.stealBoost = .15 * ctSp("Light Fingers");
  try { var r = _doAction45b.apply(this, arguments); }
  finally { B.healBoost = null; B.stealBoost = 0; if (gun && apv && B.defPierce === apv) B.defPierce = 0; }
  if (ctSp("Blood Thirst") && u.hp > hp0 && u.hp < u.mhp) u.hp = Math.min(u.mhp, u.hp + Math.round((u.hp - hp0) * .2 * ctSp("Blood Thirst"))); // drains heal 20% more
  if (gun && x.sp && !u.quickReload && ctSpOn(u, "Quick Reload")) { u.quickReload = true; u.sp = Math.min(u.msp, u.sp + (sp0 - u.sp)); floatTxt(u, "Quick Reload", "#ffd23f"); }
  return r;
};
var _bStat45b = bStat;
bStat = function (u, k) { var v = _bStat45b.apply(this, arguments); return B && B.healBoost === u && k === "mag" ? v * (1 + .1 * ctSp("Healer's Grace")) : v; };
// damage: Element Mastery, First Arrow, Night Power (yours); Holy Ward, Iron Will, Counter (taken); Eagle Eye (criticals)
var _hurt45b = hurt;
hurt = function (src, t, d, o) {
  o = o || {};
  if (!B || !ctLive() || o.eagle) return _hurt45b.apply(this, arguments);
  var types = o.types || [];
  if (ctHero(src) && !o.counter) {
    if (o.weak && ctSp("Element Mastery")) d *= 1 + .1 * ctSp("Element Mastery");
    if (B.round === 1 && ctSp("First Arrow")) d *= 1 + .2 * ctSp("First Arrow");
    if (ctNight() && ctSp("Night Power")) d *= 1 + .1 * ctSp("Night Power");
  }
  if (ctHero(t)) {
    if (types.indexOf("dark") >= 0 && ctSp("Holy Ward")) d *= 1 - .25 * ctSp("Holy Ward");
    if (ctSpOn(t, "Iron Will") && !t.ironWill && d >= t.hp && t.hp > 1) { t.ironWill = true; d = t.hp - 1; setTimeout(function () { floatTxt(t, "Iron Will", "#ffd23f"); }, 200); }
  }
  B.critOn = null;
  var hp0 = t ? t.hp : 0, dealt = _hurt45b.call(this, src, t, d, o);
  // Iron Will also catches a blow made lethal by a critical or a weak spot
  if (ctHero(t) && t.hp <= 0 && hp0 > 1 && ctSpOn(t, "Iron Will") && !t.ironWill) { t.ironWill = true; t.hp = 1; t.st = {}; floatTxt(t, "Iron Will", "#ffd23f"); }
  if (ctHero(src) && B.critOn === t && dealt > 0 && t.hp > 0 && ctSp("Eagle Eye")) _hurt45b.call(this, src, t, dealt * .15 * ctSp("Eagle Eye"), {eagle: true, types: []});
  if (ctHero(t) && ctSp("Counter") && o.phys && !o.counter && !o.thorns && t.hp > 0 && src && src.hp > 0 && src.side !== t.side && Math.random() < .1 * ctSp("Counter")) {
    floatTxt(t, "Counter", "#ffd23f");
    hurt(t, src, bStat(t, "atk") * 100 / (100 + bStat(src, "def") * 4) * .8, {phys: true, counter: true, types: [t.wtype || "sword"]});
  }
  return dealt;
};
var _floatTxt45b = floatTxt;
floatTxt = function (u, s, color) { if (B && /Critical/i.test(s)) B.critOn = u; return _floatTxt45b.apply(this, arguments); };
