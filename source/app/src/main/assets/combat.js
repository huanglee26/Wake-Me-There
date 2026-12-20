/* v0.33: combat variety.
 *  1. Enemy behaviours: every kind of monster has a role (guardian, healer, hunter, hexer, trickster, skirmisher, charger)
 *     and its own class moves plus one or two picked from a shared pool. Any normal foe may flee when hurt (5%),
 *     unless it is enraged (Enrage, Taunt, Alpha Roar or a Taunt Bell).
 *  2. Combos: chains of weak hits, crushing broken foes, and element reactions between statuses
 *     (soaked + thunder, soaked + ice, burn + wind, poison + fire, frozen or burning + the opposite element ...).
 *  3. Battle events from the weather and the ground: lightning, rain, waves, lava, snow, fog, sunlight.
 *  4. Elites and Alphas (made on the server, which pays them more) with a signature move.
 *  5. New skill effects: implant a weak spot, pierce shields, execute broken foes, conduct, catalyst; class affinity for
 *     skills learned from tomes, scrolls and manuals (their own classes get them whole, everyone else at 60%).
 *  Every move and skill is plain data, so the trading card game can read them later (see cardMove / cardSkill below). */

// ---------- new statuses ----------
Object.assign(STATUS, {
  soaked: {name: "Soaked", icon: "water", color: "#6ab8ff"},
  exposed: {name: "Exposed", icon: "skull", color: "#ff9a6a"},
  enraged: {name: "Enraged", icon: "fist", color: "#ff4a3a"}});
Object.assign(STATUS_TURNS, {soaked: 3, exposed: 3, enraged: 3});
if (window.ST_DO) Object.assign(ST_DO, {soaked: "is drenched: thunder conducts, ice freezes, fire turns to steam", exposed: "takes 30% more damage",
  enraged: "rages at the one who enraged it, hits 25% harder and cannot flee"});
var CB_ROUND_ST = ["soaked", "exposed", "enraged"]; // these wear off at the start of each round
var _addStCB = addSt;
addSt = function (u, s, ch, turns) {
  var ok = _addStCB.apply(this, arguments);
  if (ok && s === "enraged") { u.enragedBy = B && B.now && B.now.side !== "foe" ? B.now : B && B.party[0]; u.flee = 0; }
  return ok;
};

// ---------- monster roles and moves ----------
var MON_ROLE = {beast: "hunter", winged: "skirmisher", tree: "healer", blob: "trickster", humanoid: "guardian", ghost: "hexer",
  crab: "guardian", octopus: "trickster", jelly: "trickster", serpent: "hexer", dragon: "charger"};
var ROLE_NAME = {hunter: "Hunter: goes for the weakest", skirmisher: "Skirmisher: quick and slippery", healer: "Healer: mends its allies",
  trickster: "Trickster: drenches, blinds and slows", guardian: "Guardian: shields hurt allies", hexer: "Hexer: curses you to take more damage",
  charger: "Charger: winds up huge attacks"};
// the shared pool: each monster kind gets one or two of these, always the same ones
var POOL_MOVES = [
  ["Rending Claw", "hit", null, 1.2, null, {st: "exposed", ch: .5}],
  ["Hex", "status", null, 0, null, {st: "exposed", ch: .9}],
  ["Splash", "magic", "ice", .9, null, {st: "soaked", ch: .8}],
  ["Spark", "magic", "thunder", 1.2, null, {st: "stun", ch: .15}],
  ["Ember", "magic", "fire", 1.1, null, {st: "burn", ch: .4}],
  ["Frost Bite", "magic", "ice", 1.1, null, {st: "freeze", ch: .15}],
  ["Gust", "magic", "wind", 1.0, "all"],
  ["Harden", "buff", "def", 1.5],
  ["Quick Jab", "hit", null, .6, null, {n: 2}],
  ["Mudslide", "hit", null, .9, "all", {st: "slow", ch: .4}],
  ["Dazzle", "status", null, 0, null, {st: "blind", ch: .6}],
  ["Toxic Spit", "poison", null, 1.0],
  ["Soul Sap", "drain", null, 1.0],
  ["Drench", "status", null, 0, "all", {st: "soaked", ch: .7}]];
function cbHash(s) { var h = 0; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
function monShape(id) { return (window.MONSTER_LOOK && (MONSTER_LOOK[id] || MONSTER_LOOK.wolf) || ["beast"])[0]; }
function monRole(id) { return MON_ROLE[monShape(id)] || ["hunter", "guardian", "hexer", "trickster"][cbHash(id) % 4]; }
/** The one or two pool moves a kind of monster knows: a match for its element first. */
function poolMoves(id) {
  var m = (window.gcat && gcat().monsters[id]) || {}, h = cbHash(id), n = 1 + h % 2, out = [];
  var fit = POOL_MOVES.filter(function (p) { return m.e && p[2] === m.e; });
  if (fit.length) out.push(fit[h % fit.length]);
  for (var i = 0; out.length < n && i < POOL_MOVES.length; i++) { var p = POOL_MOVES[(h + i * 7) % POOL_MOVES.length]; if (out.indexOf(p) < 0) out.push(p); }
  return out;
}
var _abilitiesCB = abilities;
abilities = function (id) {
  var own = _abilitiesCB(id) || [];
  return own.concat(poolMoves(id).filter(function (p) { return !own.some(function (o) { return o[0] === p[0]; }); }));
};
/** An elite's signature: a big wound-up blow in its element. */
function eliteMove(f) {
  var e = f.e && ELEM[f.e] ? f.e : f.mag > f.atk ? ["fire", "ice", "thunder", "wind", "dark", "light"][cbHash(f.id) % 6] : null;
  return e ? [f.elite === 2 ? "Alpha Cataclysm" : "Cataclysm", "magic", e, f.elite === 2 ? 2.2 : 1.8, "all", {charge: true}]
    : [f.elite === 2 ? "Alpha Rampage" : "Rampage", "hit", null, f.elite === 2 ? 2.3 : 1.9, "all", {charge: true}];
}

// ---------- battle start: roles, elites, flee chances, rain ----------
var _battleStartCB = battleStart;
battleStart = function (fight) {
  _battleStartCB.apply(this, arguments);
  if (!B) return;
  B.foes.forEach(function (f, i) {
    var src = fight.foes[i] || {};
    f.role = monRole(f.id); f.elite = src.elite || 0;
    if (f.elite) { f.sig = eliteMove(f); f.flee = 0; }
    else if (!f.boss && !f.special) f.flee = Math.min(f.flee || .05, .05); // 5%, and only once it is hurt (see plan)
    if (f.boss) f.flee = 0;
    plan(f);
  });
  var wx = window.WX && WX.kind;
  if (wx === "rain" || wx === "storm") {
    bAlive(B.party).concat(bAlive(B.foes)).forEach(function (u) { stOf(u).soaked = 2; });
    blog("The rain soaks everyone: thunder will conduct!");
  }
  if (B.foes.some(function (f) { return f.elite === 2; })) blog("An elite pack, led by an Alpha!");
  else if (B.foes.some(function (f) { return f.elite; })) blog("An elite monster is here!");
  bdraw();
};

// ---------- what monsters plan ----------
var _planCB = plan;
plan = function (f) {
  _planCB.apply(this, arguments);
  if (!B || f.charging || f.hp <= 0) return;
  var p = f.plan || [], st = stOf(f);
  if (p[1] === "flee") { // fleeing: only when hurt, never when enraged, never an elite or boss
    if (st.enraged || f.elite || f.boss || f.hp > f.mhp * .5) { f.plan = ["Attack", "hit", null, 1.0]; } else return;
  } else if (!st.enraged && !f.elite && !f.boss && !f.special && f.flee && f.hp < f.mhp * .5 && Math.random() < .05) {
    f.plan = ["Flee", "flee", null, 0]; return;
  }
  if (f.sig && !f.sigUsed && Math.random() < (f.hp < f.mhp * .6 ? .45 : .2)) { f.plan = f.sig; f.sigUsed = true; return; }
  if (f.sigUsed && Math.random() < .5) f.sigUsed = false; // it can wind up again later
  var mates = bAlive(B.foes).filter(function (x) { return x !== f; });
  var low = function (list) { return list.slice().sort(function (a, b) { return a.hp / a.mhp - b.hp / b.mhp; })[0]; };
  var r = Math.random();
  switch (f.role) {
    case "guardian": var g = low(mates); if (g && g.hp < g.mhp * .5 && !g.coverBy && r < .45) f.plan = ["Cover", "cover", null, 0]; break;
    case "healer": var hl = low(mates.concat([f])); if (hl && hl.hp < hl.mhp * .5 && r < .5) f.plan = ["Mend", "healally", null, .25]; break;
    case "hexer": if (r < .25) f.plan = ["Hex", "status", null, 0, null, {st: "exposed", ch: .9}]; break;
    case "trickster": if (r < .25) f.plan = [["Drench", "status", null, 0, "all", {st: "soaked", ch: .7}], ["Dazzle", "status", null, 0, null, {st: "blind", ch: .6}], ["Goo", "status", null, 0, null, {st: "slow", ch: .7}]][Math.floor(Math.random() * 3)]; break;
    case "skirmisher": if (r < .2) f.plan = ["Flit", "buff", "spd", 1.5]; break;
    case "charger": if (r < .18) f.plan = ["Crushing Charge", "hit", null, 2.1, null, {charge: true}]; break;
  }
};
/** Who a monster attacks: the one who enraged it, a hunter's weakest prey, else as before. */
var _pickTargetCB = pickTarget;
pickTarget = function (list) {
  var f = B && B.now;
  if (f && f.side === "foe") {
    if (stOf(f).enraged && f.enragedBy && f.enragedBy.hp > 0 && list.indexOf(f.enragedBy) >= 0) return f.enragedBy;
    if (f.role === "hunter" && Math.random() < .6 && !list.some(function (u) { return u.provoke > 0; }))
      return list.slice().sort(function (a, b) { return a.hp / a.mhp - b.hp / b.mhp; })[0];
  }
  return _pickTargetCB.apply(this, arguments);
};
var _foeActCB = foeAct;
foeAct = function (f) { return _foeActCB.apply(this, arguments); };
var _monsterMoveCB = monsterMove;
monsterMove = function (u, a, against, isFoe) {
  var kind = a[1];
  var done = function () { if (isFoe && u.hp > 0 && !u.charging) { u.acted = true; plan(u); } bdraw(); setTimeout(nextTurn, 800); };
  if (kind === "cover") {
    var mates = bAlive(B.foes).filter(function (x) { return x !== u; }).sort(function (a, b) { return a.hp / a.mhp - b.hp / b.mhp; });
    if (mates[0]) { mates[0].coverBy = u; u.buff.def = [1.4, 2]; anim(u, "lunge", 400); fxOn(mates[0], "shield", {size: 110}); blog(u.name + " shields " + mates[0].name + "!"); }
    return done();
  }
  if (kind === "healally") {
    var hl = bAlive(B.foes).sort(function (a, b) { return a.hp / a.mhp - b.hp / b.mhp; })[0];
    if (hl) { var n = Math.round(hl.mhp * (a[3] || .25)); hl.hp = Math.min(hl.mhp, hl.hp + n); floatNum(hl, n, "heal"); fxOn(hl, "heal"); anim(u, "cast", 500); blog(u.name + " mends " + (hl === u ? "itself" : hl.name) + "!"); }
    return done();
  }
  return _monsterMoveCB.apply(this, arguments);
};

// ---------- every hit: chains, crushes, cover, exposed, enraged, element reactions ----------
var REACT_COL = "#ffe36a";
var _hurtCB = hurt;
hurt = function (src, t, d, o) {
  o = o || {};
  if (!B || !t || t.hp <= 0 || o.noreact) return _hurtCB.apply(this, arguments);
  var mine = src && src.side !== "foe", types = o.types || [], has = function (ty) { return types.indexOf(ty) >= 0; };
  // a guardian takes the blow for the ally it covers
  if (mine && t.side === "foe" && t.coverBy && t.coverBy.hp > 0 && t.coverBy !== t) { floatTxt(t.coverBy, "Cover", "#8fc7ff"); t = t.coverBy; d *= .6; }
  var st = stOf(t);
  if (st.exposed) d *= 1.3;
  if (src && src.side === "foe" && stOf(src).enraged) d *= 1.25;
  if (mine && o.weak && t.broken > 0) { d *= 1.25; floatTxt(t, "Crush!", "#ff8a3a"); } // chains live in life.js
  // element reactions
  var side = t.side === "foe" ? B.foes : B.party, react = null, after = null;
  if (st.soaked && has("thunder")) { react = "Conduct!"; d *= 1.6; delete st.soaked; after = function () { addSt(t, "stun", 1); }; }
  else if (st.soaked && has("ice")) { react = "Flash Freeze!"; delete st.soaked; after = function () { addSt(t, "freeze", 1); }; }
  else if (st.soaked && has("fire")) { react = "Steam!"; d *= .7; delete st.soaked; after = function () { addSt(t, "blind", .6); }; }
  else if ((st.burn && has("ice")) || (st.freeze && has("fire"))) { react = "Melt!"; d *= 1.8; delete st.burn; delete st.freeze; }
  else if (st.burn && has("wind")) { react = "Wildfire!"; delete st.burn; after = function () { bAlive(side).forEach(function (x) { addSt(x, "burn", 1); }); }; }
  else if (st.poison && has("fire")) { react = "Toxic Blast!"; delete st.poison; after = function () { bAlive(side).forEach(function (x) { _hurtCB(null, x, x.mhp * .1, {types: ["fire"], noreact: true}); }); fxOn(t, "toxic", {size: 150}); }; }
  else if ((st.stun || st.sleep) && has("dark")) { react = "Nightmare!"; d *= 1.5; }
  else if (st.exposed && has("light")) { react = "Judged!"; (t.weak || []).forEach(function (w) { t.known[w] = true; }); }
  if (react) { floatTxt(t, react, REACT_COL); B.reacts = (B.reacts || 0) + 1; }
  var out = _hurtCB.call(this, src, t, d, o);
  if (after && t.hp >= 0) after();
  return out;
};

// ---------- your skills: affinity, implant, pierce, execute, conduct, catalyst ----------
function cbNative(u, x) {
  if (!x.cls || !x.cls.length || u.side === "foe" || u.mon) return true;
  if (x.cls.indexOf(u.job) >= 0 || (u.cls && x.cls.indexOf(u.cls) >= 0)) return true;
  if (u === B.party[0] && G.st && G.st.stats && x.cls.indexOf(G.st.stats.cls) >= 0) return true;
  var js = (gcat().jobs[u.job] || {}).skills || [];
  return js.some(function (p) { return p[1] === x.id; });
}
var CB_TYPES = ["fire", "ice", "thunder", "wind", "light", "dark"];
function cbImplant(t, ty) {
  if (!t || t.hp <= 0) return;
  if (ty === "rnd") { var free = CB_TYPES.filter(function (e) { return (t.weak || []).indexOf(e) < 0; }); if (!free.length) return; ty = free[Math.floor(Math.random() * free.length)]; }
  if ((t.weak || []).indexOf(ty) < 0) t.weak = (t.weak || []).concat([ty]);
  t.known[ty] = true;
  floatTxt(t, "Weak: " + ((window.EL_NAME && EL_NAME[ty]) || ty), "#ffd23f");
}
var _doActionCB = doAction;
doAction = function (u, x, targets, boost) {
  if (!B || !x || u.side === "foe" || x.item) return _doActionCB.apply(this, arguments);
  x = Object.assign({}, x); targets = targets || [];
  var off = !cbNative(u, x);
  if (off) {
    x.pow = (x.pow || 1) * .6; if (x.ch) x.ch *= .6; if (x.brk) x.brk = Math.max(0, x.brk - 1); if (x.pierce) x.pierce = Math.max(0, x.pierce - 1);
    floatTxt(u, "Not their class: 60%", "#c8d0dc");
  }
  var t0 = targets[0], foesHit = x.to === "all" ? bAlive(B.foes) : targets.filter(function (t) { return t.side === "foe"; });
  if (x.implant && (!off || Math.random() < .5)) foesHit.forEach(function (t) { cbImplant(t, x.implant === "self" ? String(x.type || "").split(",")[0] : x.implant); });
  if (x.reveal) foesHit.forEach(function (t) { (t.weak || []).forEach(function (w) { t.known[w] = true; }); });
  if (x.exec && t0 && t0.broken > 0) { x.pow *= 2; floatTxt(t0, "Execute!", "#ff5a3a"); }
  if (x.conduct && t0 && stOf(t0).soaked) { x.pow *= 2; }
  if (x.catalyst && t0) { var n = Object.keys(stOf(t0)).length; if (n) { x.pow *= 1 + .6 * n; t0.st = {}; floatTxt(t0, "Catalyst ×" + n, REACT_COL); } }
  if (x.kind === "buff" && (x.stat === "atk" || x.stat === "regen")) { // support the old code does not know
    if (x.sp) u.sp -= x.sp; if (boost) { u.bp -= boost; u.boosted = true; }
    (x.to === "party" ? bAlive(B.party) : x.to === "self" ? [u] : targets).forEach(function (t) {
      if (x.stat === "atk") t.buff.atk = [x.pow, 3 + (boost || 0)]; else { t.regenT = 3 + (boost || 0); t.regenP = x.pow; }
      fxOn(t, x.stat === "atk" ? "buff" : "heal");
    });
    anim(u, "cast", 500); blog(u.name + " uses " + x.name + (x.stat === "atk" ? ": attack up" : ": health returns each turn"));
    return;
  }
  var shBefore = foesHit.map(function (t) { return t.sh; });
  _doActionCB.call(this, u, x, targets, boost);
  if (x.pierce) foesHit.forEach(function (t, i) { if (t.hp > 0 && t.sh === shBefore[i]) { var br = []; breakShield(u, t, x.pierce, br); if (br.length) blog("Pierced! " + br.join(", ") + " breaks"); } });
  if (x.enrage) foesHit.forEach(function (t) { addSt(t, "enraged", 1); });
};

// ---------- rounds: statuses wear off, regen, covers lapse, Alphas act twice, battle events ----------
var _nextRoundCB = nextRound;
nextRound = function () {
  if (!B || B.over) return _nextRoundCB.apply(this, arguments);
  bAlive(B.party).concat(bAlive(B.foes)).forEach(function (u) {
    var st = stOf(u);
    CB_ROUND_ST.forEach(function (s) { if (st[s]) { st[s]--; if (st[s] <= 0) { delete st[s]; if (s === "enraged") u.enragedBy = null; } } });
    if (u.regenT > 0 && u.hp > 0) { var g = Math.max(1, Math.round(u.mhp * u.regenP)); u.hp = Math.min(u.mhp, u.hp + g); floatNum(u, g, "heal"); u.regenT--; }
    u.coverBy = null;
  });
  if ((B.round || 0) >= 1) battleEvent();
  _nextRoundCB.apply(this, arguments);
  if (!B || B.over) return;
  B.foes.forEach(function (f) { if (f.elite === 2 && f.hp > 0 && f.hp < f.mhp / 2) B.queue.push(f); });
};
/** The weather and the ground take a hand now and then. */
function battleEvent() {
  var wx = window.WX && WX.kind, all = bAlive(B.party).concat(bAlive(B.foes)), rnd = function () { return all[Math.floor(Math.random() * all.length)]; };
  if (!all.length) return;
  var dry = B.foes.some(function (f) { var m = gcat().monsters[f.id]; return m && m.area === "dry"; }), sea = B.fight.area === "sea";
  var r = Math.random();
  if (wx === "storm" && r < .25) { var t = rnd(); blog("Lightning strikes " + t.name + "!"); hitFx(t, "thunder", 0); if (window.shake) shake(); hurt(null, t, t.mhp * .1, {magic: true, types: ["thunder"]}); return; }
  if (wx === "rain" && r < .15) { var t2 = rnd(); stOf(t2).soaked = 3; floatTxt(t2, "Soaked", STATUS.soaked.color); blog("A downpour drenches " + t2.name); return; }
  if (sea && r < .2) { all.forEach(function (u) { stOf(u).soaked = 2; }); blog("A wave crashes over the battle: everyone is soaked!"); return; }
  if (dry && r < .2) { var t3 = rnd(); blog("Lava bursts under " + t3.name + "!"); hitFx(t3, "fire", 0); hurt(null, t3, t3.mhp * .06, {magic: true, types: ["fire"]}); addSt(t3, "burn", .7); return; }
  if (wx === "snow" && r < .15) { var t4 = rnd(); addSt(t4, "slow", 1); blog("Biting cold slows " + t4.name); return; }
  if (wx === "fog" && r < .15) { var t5 = rnd(); addSt(t5, "blind", 1); blog(t5.name + " is lost in the fog"); return; }
  if (wx === "clear" && WX.day && r < .1) { bAlive(B.party).forEach(function (u) { var n = Math.round(u.mhp * .05); u.hp = Math.min(u.mhp, u.hp + n); floatNum(u, n, "heal"); }); blog("Warm sunlight heals your party"); }
}

// ---------- items: the Taunt Bell ----------
var _bChooseCB = window.bChoose;
if (_bChooseCB) bChoose = function (x) { if (x && x.item && x.enrage) x = Object.assign({}, x, {to: "self"}); return _bChooseCB.call(this, x); };
var _bActCB = bAct;
bAct = function (targets) {
  var x = B && B.pick, u = B && B.now;
  if (x && x.item && x.enrage) {
    B.used[x.item] = (B.used[x.item] || 0) + 1; B.menu = null; anim(u, "cast", 500);
    bAlive(B.foes).forEach(function (f) { addSt(f, "enraged", 1); f.enragedBy = u; });
    blog(u.name + " rings the Taunt Bell: every foe is enraged and will not flee!"); bdraw(); return setTimeout(nextTurn, 800);
  }
  return _bActCB.apply(this, arguments);
};

// ---------- drawing: elite marks and roles ----------
var _bdrawCB = bdraw;
bdraw = function () {
  _bdrawCB.apply(this, arguments);
  if (!B) return;
  var fs = $("foes"); if (!fs) return;
  B.foes.forEach(function (f, i) {
    var d = fs.children[i]; if (!d) return;
    d.classList.toggle("elite", f.elite === 1); d.classList.toggle("alpha", f.elite === 2);
    d.classList.toggle("covered", !!(f.coverBy && f.coverBy.hp > 0));
    d.title = ROLE_NAME[f.role] || "";
  });
};

// ---------- skill tips: the new effects and class affinity ----------
var _skillLongCB = skillLong;
skillLong = function (x) {
  var d = _skillLongCB.apply(this, arguments);
  if (x.implant) d.lines.push(x.implant === "rnd" ? "Gives the foe a new elemental weak spot." : "Makes the foe weak to " + ((window.EL_NAME && EL_NAME[x.implant]) || x.implant) + ".");
  if (x.pierce) d.lines.push("Breaks " + x.pierce + " shield point" + (x.pierce > 1 ? "s" : "") + " even without a weak spot.");
  if (x.multi) d.lines.push("Several elements at once: every weak spot it finds breaks a shield.");
  if (x.exec) d.lines.push("Double damage on a broken foe.");
  if (x.conduct) d.lines.push("Double damage on a soaked foe (and it conducts).");
  if (x.catalyst) d.lines.push("Sets off every status on the foe: +60% damage for each, then clears them.");
  if (x.enrage) d.lines.push("Enrages the foes: they target you, hit harder and cannot flee.");
  if (x.d && !d.lines.length) d.lines.push(x.d);
  if (x.cls && x.cls.length) d.lines.push("Best for: " + x.cls.map(function (j) {
    if (gcat().jobs[j]) return gcat().jobs[j].name;
    var cs = gcat().classes || {}, hit = null; Object.keys(cs).forEach(function (k) { (cs[k] || []).forEach(function (c) { if (c.id === j) hit = c.name; }); }); return hit || j;
  }).join(", ") + ". Others use it at 60%.");
  return d;
};

// ---------- the Party tab: teach skills from your books to your adventurers ----------
function bookSkills() {
  var shop = gcat().shop, sk = gcat().skills, mine = (G.st.hero && G.st.hero.spells) || [], out = [];
  Object.keys(shop).forEach(function (id) { var it = shop[id]; if (it.kind === "tome" && mine.indexOf(it.spell) >= 0 && sk[it.spell]) out.push({id: it.spell, book: it, x: Object.assign({id: it.spell}, sk[it.spell])}); });
  return out;
}
function teachCard(who) {
  var box = el("div", "dexcard"), inner = el("div", "gcard teachcard"), list = bookSkills();
  inner.append(el("h3", "", "Teach " + who.name));
  inner.append(el("p", "sub", "Skills you learned from tomes, scrolls and manuals. Teaching costs half the book's price. Up to 4 per adventurer."));
  var known = (who.skills || "").split(",");
  if (!list.length) inner.append(el("p", "", "You have not learned any skills from books yet. Shops that sell tomes have scrolls and manuals too."));
  list.forEach(function (b) {
    var fit = !b.x.cls || b.x.cls.indexOf(who.job) >= 0, have = known.indexOf(b.id) >= 0, price = Math.max(10, Math.round((b.book.price || 0) / 2));
    var r = gearRow(skillIco ? skillIco(b.x) : "star", b.x.name, (fit ? "Full strength for a " : "60% for a ") + ((gcat().jobs[who.job] || {}).name || who.job) + " · " + price + " coins",
      have ? "Known" : "Teach", function () {
        var res = gcall("teach", {skill: b.id, who: who.id});
        if (res && res.error) return toast(res.error);
        toast(who.name + " learns " + b.x.name + "!"); box.remove(); gameDraw && gameDraw();
      }, have);
    inner.append(r);
  });
  inner.append(btn("Close", function () { box.remove(); }));
  box.append(inner); box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box);
}
var _partyTabCB = partyTab;
partyTab = function (b, st) {
  var r = _partyTabCB.apply(this, arguments);
  try {
    var all = (st.team || []).concat(st.bench || []);
    if (all.length) {
      var h2 = [].filter.call(b.querySelectorAll("h2"), function (x) { return /^Team /.test(x.textContent); })[0];
      var row = el("div", "teachrow"); row.append(el("small", "", "Teach skills from your books:"));
      all.forEach(function (a) { var x = btn(a.name.split(" ")[0], function () { teachCard(a); }); x.className = "plain"; row.append(x); });
      var n = h2 ? h2.nextElementSibling : null; while (n && n.tagName !== "H2") n = n.nextElementSibling;
      if (n) n.before(row); else b.append(row);
    }
  } catch (e) {}
  return r;
};

// ---------- for the trading card game later: every move and skill as a card ----------
/** A monster move as card data: {name, kind, element, power, target, effects[], cost, text}. */
function cardMove(m) {
  var ex = m[5] || {}, eff = [];
  if (ex.st) eff.push({st: ex.st, ch: ex.ch == null ? 1 : ex.ch});
  if (ex.charge) eff.push({charge: true}); if (ex.n) eff.push({hits: ex.n});
  if (m[1] === "drain") eff.push({drain: true}); if (m[1] === "poison") eff.push({st: "poison", ch: 1});
  var dmg = Math.round((m[3] || 0) * 30);
  return {name: m[0], kind: m[1], element: m[2] || "", power: m[3] || 0, target: m[4] === "all" ? "all" : "one", effects: eff,
    cost: Math.max(1, Math.min(4, Math.round((m[3] || .5) * 1.5 + (m[4] === "all" ? 1 : 0) + (ex.charge ? 1 : 0)))),
    text: (dmg ? dmg + " damage" + (m[4] === "all" ? " to all" : "") : "") + eff.map(function (e) { return e.st ? (dmg ? ", " : "") + Math.round(e.ch * 100) + "% " + e.st : e.charge ? " (charges a turn)" : e.hits ? " ×" + e.hits : e.drain ? ", drains" : ""; }).join("")};
}
/** A skill as card data. */
function cardSkill(id) {
  var x = gcat().skills[id]; if (!x) return null;
  var eff = ["implant", "pierce", "brk", "exec", "conduct", "catalyst", "enrage", "reveal", "drain", "multi"].filter(function (k) { return x[k]; }).map(function (k) { var o = {}; o[k] = x[k]; return o; });
  if (x.st) eff.push({st: x.st, ch: x.ch == null ? 1 : x.ch});
  return {id: id, name: x.name, kind: x.kind, element: x.type || "", power: x.pow || 0, target: x.to, hits: x.hits || 1, cost: Math.max(1, Math.round((x.sp || 6) / 6)), cls: x.cls || [], effects: eff, text: x.d || ""};
}
/** A monster as card data, at a level: stats, role, moves, weak spots. */
function cardMonster(id, lv) {
  var m = gcat().monsters[id]; if (!m) return null; lv = lv || 1;
  var k = 1 + .22 * (lv - 1);
  return {id: id, name: m.name, element: m.e || "", tier: m.tier || 1, region: m.region || "", role: monRole(id), shape: monShape(id), lv: lv,
    hp: Math.round(m.hp * k), atk: Math.round(m.atk * k), mag: Math.round(m.mag * k), def: Math.round(m.def * k), spd: m.spd, shields: m.sh, weak: m.weak || [],
    moves: abilities(id).map(cardMove)};
}
