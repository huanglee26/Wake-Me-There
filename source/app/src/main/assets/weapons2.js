/* v0.35b: the basic attack depends on the weapon.
 *  Every weapon type swings its own way (a dagger stabs twice, a whip lashes every foe, a staff casts, an axe hits hard but late ...),
 *  and some weapons change the basic attack further (Masamune cuts three times, Ragnarok cleaves everyone ...).
 *  God weapons keep their secret in the shop and bag until you own one. */
var BASIC_TYPE = {
  sword:  {name: "Slash", pow: 1.0, proc: {ch: .15, hits: 2, pow: .75, txt: "Follow-up!"}, d: "a clean slash; 15% chance of a follow-up cut"},
  axe:    {name: "Cleave", pow: 1.3, prio: -10, d: "a heavy chop: 130% damage, but you act a little later"},
  spear:  {name: "Thrust", pow: 1.1, proc: {ch: .3, pierce: 1, txt: "Pierce!"}, d: "110% damage; 30% chance to break a shield even without a weak spot"},
  dagger: {name: "Stab", pow: .6, hits: 2, d: "two quick stabs at 60% each"},
  bow:    {name: "Shot", pow: 1.0, prio: 10, d: "a shot that never misses and flies first (+10 speed)"},
  staff:  {name: "Arcane Bolt", pow: .9, magic: true, d: "a bolt of magic: uses your Magic, 90%"},
  hammer: {name: "Smash", pow: 1.2, brk: 1, d: "120% damage; breaks an extra shield on a weak spot"},
  whip:   {name: "Lash", pow: .55, all: true, d: "lashes every foe at 55%"},
  gun:    {name: "Fire", pow: 1.15, proc: {ch: .15, pow: 1.6, txt: "Headshot!"}, d: "115% damage; 15% chance of a headshot for 60% more"},
  fist:   {name: "Combo", pow: .4, hits: 3, d: "three punches at 40% each"}};
var BASIC_SPECIAL = {
  w_excal: {name: "Holy Slash", pow: 1.15, type: "light", d: "light-bound, 115%"},
  w_masamune: {name: "Iaido", pow: .55, hits: 3, prio: 15, d: "three lightning cuts at 55%, moves first"},
  w_gungnir: {name: "Gungnir Thrust", pow: 1.2, pierce: 1, d: "always breaks a shield"},
  w_moonbow: {name: "Moon Shot", night: {hits: 2}, d: "two arrows at night"},
  w_archstaff: {name: "Archbolt", pow: 1.3, magic: true, d: "a 130% magic bolt"},
  w_yggdrasil: {name: "World Root", heal: .05, magic: true, d: "a magic bolt that heals the party 5%"},
  w_ragnarok: {name: "Ragnarok Cleave", pow: .8, all: true, d: "cleaves every foe at 80%"},
  w_railgun: {name: "Rail Shot", pow: 1.4, pierce: 2, d: "140%, breaks 2 shields"},
  w_dragonlash: {name: "Dragon Lash", pow: .7, all: true, type: "fire", d: "fire lash on every foe at 70%"},
  w_starhammer: {name: "Starfall Smash", pow: 1.3, brk: 2, d: "130%, breaks 2 extra shields on a weak spot"},
  g_kusanagi: {name: "Grass Cutter", pow: .8, all: true, type: "wind", god: true},
  g_mjolnir: {name: "Thunder Strike", pow: 1.3, type: "thunder", st: "stun", ch: .2, god: true},
  g_rastaff: {name: "Sunbeam", pow: 1.3, magic: true, type: "fire", st: "burn", ch: .35, god: true},
  g_thunderbird: {name: "Thunderbird Volley", pow: .7, hits: 2, type: "thunder", god: true},
  g_tumi: {name: "Sun Tumi Cut", pow: .7, hits: 2, drain: true, god: true},
  g_trident: {name: "Tide Thrust", pow: 1.2, type: "ice", st: "soaked", ch: 1, god: true},
  g_aurora: {name: "Aurora Combo", pow: .4, hits: 4, type: "ice", god: true}};
function unitWeapon(u) {
  if (u === (B && B.party[0]) && G.st && G.st.hero) return G.st.hero.weapon || "";
  return "";
}
function basicOf(u) {
  var wid = unitWeapon(u), it = wid ? gcat().shop[wid] : null, type = (it && it.type) || u.wtype || "sword";
  var o = Object.assign({}, BASIC_TYPE[type] || BASIC_TYPE.sword), sp = BASIC_SPECIAL[wid];
  if (sp) { o = Object.assign({}, o, sp); delete o.proc; if (sp.hits == null && o.hits && sp.pow) delete o.hits; }
  o.wtype = type;
  return o;
}
function basicPrio(u) { var b = basicOf(u); return b.prio || 0; }
var _doActionW2 = doAction;
doAction = function (u, x, targets, boost) {
  if (!B || !x || x.kind !== "attack" || u.side === "foe" || u.mon || x.item) return _doActionW2.apply(this, arguments);
  var b = basicOf(u), y = Object.assign({}, x, {name: b.name});
  y.pow = (x.pow || 1) * (b.pow || 1);
  if (b.hits) y.hits = b.hits;
  if (b.night && new Date().getHours() >= 19 || b.night && new Date().getHours() < 5) Object.assign(y, b.night);
  if (b.magic) { y.kind = "magic"; y.type = (b.type || u.welem || "staff"); }
  else if (b.type) y.type = (b.wtype || u.wtype || "sword") + "," + b.type;
  if (b.brk) y.brk = b.brk; if (b.pierce) y.pierce = b.pierce; if (b.st) { y.st = b.st; y.ch = b.ch; } if (b.drain) y.drain = true;
  if (b.proc && Math.random() < b.proc.ch) {
    if (b.proc.hits) { y.hits = b.proc.hits; y.pow = (x.pow || 1) * b.proc.pow; }
    else if (b.proc.pow) y.pow *= b.proc.pow;
    if (b.proc.pierce) y.pierce = b.proc.pierce;
    floatTxt(u, b.proc.txt, "#ffd23f");
  }
  if (b.all) targets = bAlive(B.foes);
  var r = _doActionW2.call(this, u, y, targets, boost);
  if (b.heal) bAlive(B.party).forEach(function (p) { var n = Math.max(1, Math.round(p.mhp * b.heal)); p.hp = Math.min(p.mhp, p.hp + n); floatNum(p, n, "heal"); });
  return r;
};
// moving first or late with your basic attack
if (typeof cmdPrio === "function") {
  var _cmdPrioW2 = cmdPrio;
  cmdPrio = function (c) { var p = _cmdPrioW2.apply(this, arguments); return c && c.x && c.x.kind === "attack" && c.u ? p + basicPrio(c.u) : p; };
  var _bActW2 = bAct;
  bAct = function (targets) { var u = B && B.now; var r = _bActW2.apply(this, arguments); if (u && u.cmd && !u.cmd.u) u.cmd.u = u; return r; };
}
// the weapon text says what its basic attack does (a god weapon only once you own it)
var _itemTextW2 = itemText;
itemText = function (it) {
  var t = _itemTextW2.apply(this, arguments);
  if (!it || it.kind !== "weapon") return t;
  var id = Object.keys(gcat().shop).filter(function (k) { return gcat().shop[k] === it; })[0], sp = BASIC_SPECIAL[id], base = BASIC_TYPE[it.type];
  if (sp && sp.god && !((G.st.hero.owned || []).indexOf(id) >= 0)) return t + " · Basic attack: ???";
  if (sp && sp.d) return t + " · Basic attack: " + sp.name + ", " + sp.d;
  if (sp && sp.god) return t + " · Basic attack: " + sp.name;
  return base ? t + " · Basic attack: " + base.name + ", " + base.d : t;
};
// the Attack button can be held to read what it does
var _cmdsW2 = cmds;
cmds = function () {
  _cmdsW2.apply(this, arguments);
  var u = B && B.now; if (!u || !ctlUnit(u) || B.menu !== "main" || typeof holdTip !== "function") return;
  var a = [].filter.call($("cmds").querySelectorAll(":scope > button"), function (x) { return /attack/i.test(x.textContent); })[0];
  if (!a || a._w2) return; a._w2 = true;
  var b = basicOf(u);
  holdTip(a, function () { return {name: b.name, kind: b.magic ? "magic" : "hit", type: b.wtype, pow: b.pow, sp: 0, to: b.all ? "all" : "one", hits: b.hits, d: b.d || ""}; });
};
