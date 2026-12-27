"use strict";
/*
 * v0.13: deeper battles, borrowing what published RPGs do best.
 *  - Slay the Spire: every monster shows what it will do next turn (its intent), and big moves are wound up a turn ahead.
 *  - Octopath Traveler (already here): weak spots, shields, Break and Boost. A Break cancels a wound-up move.
 *  - Final Fantasy: status effects, a Limit gauge with an ultimate for each job, bosses that change phase.
 *  - Dragon Quest: slimes that split, a rare metal slime that flees but pays a fortune in XP.
 *  - Chrono Trigger: duo techs with the adventurer in your party.
 *  - Fire Emblem: bonds with adventurers grow as you fight together (counted on the phone, in Hero.java).
 *  - Pokemon: a bestiary of every monster met.
 * This file replaces the engine's turn, action and drawing functions in game.js; the rewards are still checked by Hero.java.
 */

// ---------- statuses ----------
var STATUS = {
  poison: {name: "Poison", icon: "st_poison", color: "#7dff7a"}, burn: {name: "Burn", icon: "st_burn", color: "#ff7a2a"},
  sleep: {name: "Sleep", icon: "st_sleep", color: "#b9a8ff"}, freeze: {name: "Frozen", icon: "st_freeze", color: "#8fe3ff"},
  stun: {name: "Stun", icon: "st_stun", color: "#ffd23f"}, blind: {name: "Blind", icon: "st_blind", color: "#c06aff"},
  silence: {name: "Silence", icon: "st_silence", color: "#d0d0d0"}, charm: {name: "Charm", icon: "lovers", color: "#ff6fa8"},
  slow: {name: "Slow", icon: "hourglass", color: "#9ab0c8"}};
var STATUS_TURNS = {poison: 3, burn: 3, sleep: 3, freeze: 1, stun: 1, blind: 3, silence: 3, charm: 1, slow: 3};

// ---------- monsters: their moves, tricks and boss phases ----------
// a move: [name, kind, type, power, "all" or null, extras]. kinds: hit, magic, drain, poison, buff, heal, status, steal, flee,
// summon, wall (buffs all foes), reflect, explode. extras: st (a status), ch (its chance), charge (wound up a turn ahead), n (hits)
Object.assign(ABIL_OWN, {
  slime: [["Bounce", "hit", null, 1.1], ["Goo", "status", null, 0, null, {st: "slow", ch: .8}]],
  gleam: [["Gleam Bump", "hit", null, .8]],
  shriek: [["Shriek", "status", null, 0, "all", {st: "sleep", ch: .35}], ["Vine Lash", "hit", null, 1.2]],
  tortoise: [["Shell Up", "buff", "def", 1.8], ["Tackle", "hit", null, 1.3]],
  hawk: [["Thunder Dive", "magic", "thunder", 1.2, null, {st: "stun", ch: .25}], ["Gale Wing", "magic", "wind", .9, "all"]],
  golem: [["Earthquake", "hit", null, 1.5, "all", {charge: true}], ["Stone Fist", "hit", null, 1.4]],
  cockatrice: [["Stone Gaze", "status", null, 0, null, {st: "stun", ch: .45, turns: 2}], ["Peck", "hit", null, 1.2]],
  mimic: [["Chomp", "hit", null, 1.6], ["Gulp", "steal", null, 0]],
  imp: [["Snatch", "steal", null, 0], ["Fire Spit", "magic", "fire", 1.0, null, {st: "burn", ch: .25}]],
  armor: [["Cleave", "hit", null, 1.0, "all"], ["Shield Wall", "wall", "def", 1.5]],
  bomb: [["Spark", "magic", "fire", 1.1, null, {st: "burn", ch: .3}], ["Swell", "buff", "atk", 1.3]],
  ratking: [["Call the Swarm", "summon", "rat", 0], ["Plague Bite", "hit", null, 1.1, null, {st: "poison", ch: .6}]],
  wraith: [["Soul Drain", "drain", "dark", 1.2], ["Dread Wail", "status", null, 0, "all", {st: "silence", ch: .3}]],
  mirror: [["Mirror Guard", "reflect", null, 0], ["Shard Storm", "magic", "ice", 1.0, "all"]],
  lantern: [["Will-o'-light", "status", null, 0, "all", {st: "blind", ch: .4}], ["Flicker", "magic", "fire", 1.1, null, {st: "burn", ch: .3}]],
  boneknight: [["Grave Slash", "hit", null, .9, null, {n: 2}], ["Bone Guard", "buff", "def", 1.6]],
  angler: [["Lure Light", "status", null, 0, null, {st: "charm", ch: .35}], ["Big Bite", "hit", null, 1.6]],
  frostjelly: [["Freezing Sting", "magic", "ice", 1.1, null, {st: "freeze", ch: .3}], ["Tide Mist", "heal", null, .2]],
  hydra: [["Venom Spray", "magic", "dark", .9, "all", {st: "poison", ch: .5}], ["Triple Bite", "hit", null, .7, null, {n: 3}]],
  chimera: [["Fire Breath", "magic", "fire", 1.2, "all", {st: "burn", ch: .3}], ["Rend", "hit", null, 1.5]]});
// tricks: split (Dragon Quest slimes), metal and flee (metal slimes), ambush, thief (runs off with what it took), counter, evade,
// revive once, bomb (swells, then blows up), heads (acts more than once), regen, chimera (three heads, three sets of weak spots)
var TRAITS = {
  slime: {split: true}, gleam: {metal: true, flee: .35}, tortoise: {counter: .3}, mimic: {ambush: true, counter: .15}, imp: {thief: true, evade: .2},
  armor: {counter: .2}, bomb: {bomb: true}, wraith: {evade: .4}, boneknight: {revive: true}, hydra: {heads: 2, regen: .05}, chimera: {chimera: true},
  hawk: {evade: .15, flying: true}, bat: {flying: true}, bee: {flying: true}, manananggal: {flying: true}, tengu: {flying: true}, cockatrice: {flying: true},
  harpy: {flying: true, evade: .15}, garuda: {flying: true}, gargoyle: {flying: true, counter: .15}, wisp: {evade: .35, flee: .2}, beetle: {counter: .25},
  krasue: {flying: true}, kobold: {thief: true}, necro: {revive: true}, lougarou: {regen: .05}, tarasque: {counter: .2}, webqueen: {ambush: true}};
var TRAIT_TEXT = {split: "Splits in two when hurt", metal: "Shrugs off most damage", flee: "Flees when it can", ambush: "Strikes first",
  thief: "Steals an item and runs", counter: "Counters physical hits", evade: "Hard to hit", revive: "Rises again unless burned or blessed",
  bomb: "Swells, then explodes", heads: "Acts twice a round", regen: "Regrows unless burned", chimera: "Three heads, three weaknesses", flying: "Flies"};
var CHIMERA_HEADS = [
  {name: "Lion head", weak: ["ice", "wind", "spear"], moves: [["Fire Breath", "magic", "fire", 1.2, "all", {st: "burn", ch: .3}], ["Rend", "hit", null, 1.5]]},
  {name: "Goat head", weak: ["fire", "thunder", "axe"], moves: [["Frost Bleat", "magic", "ice", 1.2, "all", {st: "freeze", ch: .2}], ["Ram", "hit", null, 1.6, null, {st: "stun", ch: .3}]]},
  {name: "Serpent tail", weak: ["light", "dagger", "bow"], moves: [["Venom Fang", "hit", null, 1.3, null, {st: "poison", ch: .7}], ["Coil Storm", "magic", "thunder", 1.4, "all", {charge: true}]]}];
var BOSS_PHASE = {
  dragon: {line: "The Ember Dragon's scales burn white-hot!", move: ["Inferno", "magic", "fire", 1.5, "all", {charge: true, st: "burn", ch: .5}]},
  kraken: {line: "The Kraken drags the sea into a whirlpool!", move: ["Maelstrom", "magic", "wind", 1.3, "all", {charge: true, st: "stun", ch: .3}]},
  lich: {line: "The Lich King tears open the veil!", move: ["Death Knell", "magic", "dark", 1.4, "all", {charge: true, st: "silence", ch: .5}]},
  titan: {line: "The Ogre King roars and the ground cracks!", move: ["Earthshatter", "hit", null, 1.6, "all", {charge: true, st: "stun", ch: .3}]}};
function bossMove(f) { return BOSS_PHASE[f.id] && BOSS_PHASE[f.id].move; }

// ---------- adventurers: a passive, a special, an ultimate and a duo tech each ----------
// effect fields: kind (hit, magic, heal, cure, buff, status, revive), type, pow, to (one, all, party, self, rnd), hits, st, ch,
// buff {atk, def, mag, spd}, shield (extra shield damage on a weak spot), drain, steal, provoke, reveal, full, sp, stun, jump
var RECRUIT = {
  brom: {srw: 9, passive: "cover", pText: "Cover: takes hits for allies below 40% HP",
    sp: {name: "Shield Bash", kind: "hit", type: "sword", pow: 1.3, to: "one", st: "stun", ch: .4},
    ult: {name: "Aegis Blade", kind: "hit", type: "sword", pow: 2.4, to: "one", buff: {def: 1.4}, fx: "ultimate"},
    duo: {name: "Cross Slash", kind: "hit", type: "sword", pow: 1.5, hits: 2, to: "one", shield: 2, fx: "slash"}},
  lira: {srw: 16, passive: "first", pText: "Eagle Eye: acts first, and her arrows never miss",
    sp: {name: "Pinning Shot", kind: "hit", type: "bow", pow: 1.2, to: "one", st: "slow", ch: 1},
    ult: {name: "Starfall Volley", kind: "hit", type: "bow", pow: 1.2, hits: 2, to: "all", fx: "nova"},
    duo: {name: "Arrow Rain Duet", kind: "hit", type: "bow", pow: .8, hits: 3, to: "all"}},
  sela: {srw: 11, passive: "scholar", pText: "Scholar: reveals one weak spot of every monster",
    sp: {name: "Analyze", kind: "magic", type: "best", pow: 1.4, to: "one", reveal: true},
    ult: {name: "Meteor", kind: "magic", type: "fire", pow: 2.0, to: "all", fx: "boom"},
    duo: {name: "Twin Spell", kind: "magic", type: "fire,ice", pow: .9, to: "all"}},
  tomas: {srw: 4, passive: "regen", pText: "Blessing: the party heals 3% each round",
    sp: {name: "Purify", kind: "cure", pow: 1.0, to: "party"},
    ult: {name: "Miracle", kind: "revive", full: true, to: "party", fx: "ring"},
    duo: {name: "Holy Judgment", kind: "magic", type: "light", pow: 1.6, to: "all", heal: .5}},
  kaya: {srw: 13, passive: "dragoon", pText: "Dragoon: hits fliers 50% harder; Jump dodges a round",
    sp: {name: "Jump", kind: "hit", type: "spear", pow: 2.6, to: "one", jump: true},
    ult: {name: "Dragon Dive", kind: "hit", type: "spear", pow: 2.0, to: "all", fx: "bighit"},
    duo: {name: "Highwind", kind: "hit", type: "spear", pow: 1.8, hits: 2, to: "one"}},
  mira: {srw: 3, passive: "pickpocket", pText: "Pickpocket: her hits may steal Lumens",
    sp: {name: "Smoke Bomb", kind: "status", st: "blind", ch: .6, to: "all", fx: "smoke"},
    ult: {name: "Thousand Cuts", kind: "hit", type: "dagger", pow: .6, hits: 6, to: "rnd", fx: "phantom"},
    duo: {name: "Shadow Twin", kind: "hit", type: "dagger", pow: .9, hits: 4, to: "one", st: "blind", ch: .5}},
  garran: {srw: 20, passive: "guard", pText: "Guard: counters 35% of physical hits",
    sp: {name: "Provoke", kind: "buff", to: "self", buff: {def: 1.5}, provoke: 2},
    ult: {name: "Bulwark", kind: "buff", to: "party", buff: {def: 1.6}, provoke: 3, fx: "shield"},
    duo: {name: "Shield Wall", kind: "hit", type: "sword", pow: .9, to: "all", buff: {def: 1.4}}},
  oswin: {srw: 18, passive: "haste", pText: "Time Sage: the party is 15% faster",
    sp: {name: "Slowga", kind: "status", st: "slow", ch: .9, to: "all", fx: "vortex"},
    ult: {name: "Time Stop", kind: "status", st: "stun", ch: 1, to: "all", fx: "vortex"},
    duo: {name: "Chrono Strike", kind: "hit", type: "staff", pow: 2.2, to: "one", st: "stun", ch: .8}},
  ilse: {srw: 14, passive: "herbalist", pText: "Herbalist: items heal 50% more",
    sp: {name: "Herbal Brew", kind: "cure", pow: .8, to: "party"},
    ult: {name: "Elixir Rain", kind: "heal", full: true, sp: .5, to: "party", fx: "heal"},
    duo: {name: "Witch's Brew", kind: "magic", type: "dark", pow: .9, to: "all", st: "poison", ch: .8}},
  pip: {srw: 27, passive: "lucky", pText: "Lucky: 20% critical hits (and 5% for you)",
    sp: {name: "Harvest", kind: "hit", type: "spear", pow: 1.3, to: "one", drain: true},
    ult: {name: "Bumper Crop", kind: "hit", type: "spear", pow: 1.0, hits: 3, to: "one", steal: true},
    duo: {name: "Pitchfork Charge", kind: "hit", type: "spear", pow: 1.3, to: "all"}},
  hob: {srw: 17, passive: "demolisher", pText: "Demolisher: breaks two shields with a weak-spot hit",
    sp: {name: "Blast Charge", kind: "magic", type: "fire", pow: 1.1, to: "all", st: "burn", ch: .3, fx: "xboom"},
    ult: {name: "Big Bang", kind: "magic", type: "fire", pow: 2.2, to: "all", fx: "boom"},
    duo: {name: "Siege Engine", kind: "hit", type: "axe", pow: 2.6, to: "one", shield: 3, fx: "bighit"}},
  aveline: {srw: 12, passive: "inspire", pText: "Inspire: the party's Limit fills 50% faster",
    sp: {name: "Royal Decree", kind: "buff", to: "party", buff: {atk: 1.3, mag: 1.3}},
    ult: {name: "Crown's Grace", kind: "heal", full: true, to: "party", buff: {def: 1.3, mag: 1.3}, fx: "ring"},
    duo: {name: "Royal Guard", kind: "magic", type: "light", pow: 1.2, to: "all", buff: {def: 1.3}}},
  morwen: {srw: 31, passive: "frost", pText: "Frost Crown: her ice freezes 35% of the time",
    sp: {name: "Glacial Throne", kind: "magic", type: "ice", pow: 1.2, to: "all", st: "freeze", ch: .35},
    ult: {name: "Absolute Zero", kind: "magic", type: "ice", pow: 2.2, to: "all", st: "freeze", ch: .6, fx: "frost"},
    duo: {name: "Diamond Dust", kind: "magic", type: "ice", pow: 1.6, to: "all", st: "freeze", ch: .4}},
  cedric: {srw: 6, passive: "riposte", pText: "Riposte: counters 40% of physical hits",
    sp: {name: "Flurry", kind: "hit", type: "dagger", pow: .7, hits: 4, to: "one"},
    ult: {name: "Grand Duel", kind: "hit", type: "dagger", pow: 3.0, to: "one", fx: "ultimate"},
    duo: {name: "Twin Fencers", kind: "hit", type: "dagger", pow: .8, hits: 5, to: "one"}},
  rosalind: {srw: 5, passive: "encore", pText: "Encore: the party heals 2% each round and starts with 1 more BP",
    sp: {name: "Ballad of Courage", kind: "buff", to: "party", buff: {def: 1.3}, bp: 1},
    ult: {name: "Lullaby Finale", kind: "status", st: "sleep", ch: .6, to: "all", heal: .6, fx: "bloom"},
    duo: {name: "Duet", kind: "heal", pow: .8, to: "party", buff: {atk: 1.3, mag: 1.3}}}};
// each job's ultimate, once the Limit gauge is full
var JOB_LIMIT = {
  warrior: {name: "Blade Storm", kind: "hit", type: "weapon", pow: .9, hits: 6, to: "rnd", fx: "ultimate"},
  mage: {name: "Prismatic Nova", kind: "magic", type: "fire,ice,thunder,wind,light,dark", pow: .45, to: "all", reveal: true, fx: "nova"},
  thief: {name: "Shadow Heist", kind: "hit", type: "weapon", pow: .8, hits: 4, to: "one", steal: 4, st: "blind", ch: .7, fx: "phantom"},
  cleric: {name: "Sanctuary", kind: "revive", full: true, to: "party", buff: {def: 1.4}, fx: "ring"}};

// ---------- helpers ----------
function rec(u) { return u && u.rid ? RECRUIT[u.rid] : null; }
function hasPassive(p) { return B && B.party.some(function (u) { return u.hp > 0 && rec(u) && rec(u).passive === p; }); }
function stOf(u) { return u.st || (u.st = {}); }
function addSt(u, s, ch, turns) {
  if (!u || u.hp <= 0 || Math.random() >= (ch == null ? 1 : ch)) return false;
  if (u.boss && (s === "sleep" || s === "freeze" || s === "charm")) return false;
  if (s === "slow") { u.buff.spd = [.6, turns || 3]; floatTxt(u, "Slow", STATUS.slow.color); return true; }
  stOf(u)[s] = u.boss ? 1 : turns || STATUS_TURNS[s];
  floatTxt(u, STATUS[s].name, STATUS[s].color);
  if (s === "freeze") fxOn(u, "frost"); else if (s === "stun") fxOn(u, "stars"); else if (s === "poison") fxOn(u, "toxic", {size: 90}); else if (s === "burn") fxOn(u, "fire", {size: 80});
  else if (s === "sleep") fxOn(u, "bloom", {size: 90});
  return true;
}
function cureAll(u) { u.st = {}; if (u.buff.spd && u.buff.spd[0] < 1) delete u.buff.spd; }
function floatTxt(u, s, color) {
  var at = u.side === "foe" ? $("foes").children[B.foes.indexOf(u)] : $("party").children[B.party.indexOf(u)];
  if (!at) return;
  var d = el("div", "dmg tag", s); if (color) d.style.color = color; at.append(d);
  setTimeout(function () { d.remove(); }, 1100);
}
function fxOn(u, name, o) { fxPlay(spriteOf(u), name, o); }
function addLimit(u, n) {
  if (!u || u.side === "foe" || u.mon || u.hp <= 0) return;
  u.lim = Math.min(100, (u.lim || 0) + n * (hasPassive("inspire") ? 1.5 : 1));
}
function remember() { try { localStorage.setItem("rpgLimit", Math.round(B.party[0].lim || 0)); } catch (e) {} }

// ---------- the start: traits, passives, the scene ----------
var _battleStart = battleStart;
battleStart = function (fight) {
  _battleStart(fight);
  B.foes.forEach(function (f) { Object.assign(f, TRAITS[f.id] || {}); f.st = {}; if (f.chimera) chimeraHead(f, 0, true); });
  var hero = B.party[0];
  try { hero.lim = +localStorage.getItem("rpgLimit") || 0; } catch (e) { hero.lim = 0; }
  B.party.concat(B.bench || []).forEach(function (u) { u.st = {}; });
  $("heroes").replaceChildren(); // redrawn below with each one's top-down character
  if (hasPassive("scholar")) B.foes.forEach(function (f) { var w = f.weak[Math.floor(Math.random() * f.weak.length)]; if (w) f.known[w] = true; });
  if (hasPassive("encore")) B.party.forEach(function (u) { u.bp = Math.min(6, u.bp + 1); });
  var stg = $("bstage"), h0 = new Date().getHours(), night = (h0 >= 19 || h0 < 5) && fight.area !== "boss";
  stg.querySelectorAll("canvas.arena").forEach(function (x) { x.remove(); });
  stg.prepend(arenaCanvas(fight.area, fight.foes, fight.token, stg.clientWidth || innerWidth, stg.clientHeight || innerHeight, night));
  stg.classList.add("td"); stg.classList.remove("art");
  bdraw();
};

// ---------- rounds and turns ----------
/** v0.45: the chance a monster takes a second turn this round (1 = every round). */
function twiceChance(f) {
  if (!f || f.side !== "foe") return 0;
  var m = (gcat().monsters || {})[f.id] || {}, tier = m.tier || 0, elite = f.elite || (/^Alpha /.test(f.name || "") ? 2 : /^Elite /.test(f.name || "") ? 1 : 0);
  if (f.boss || elite === 2) return 1;
  var c = 0;
  if (m.region) c = tier >= 4 ? 1 : .5; // a legend of this land
  if (f.v === 2) c = Math.max(c, .5); else if (f.v === 1) c = Math.max(c, .25);
  if (elite === 1) c = Math.max(c, .35);
  if (tier >= 5) c = Math.max(c, .5); else if (tier === 4) c = Math.max(c, .3);
  return c;
}
function twiceText(f) { var c = twiceChance(f); return c >= 1 ? "Acts twice every round" : c >= .5 ? "Often acts twice a round" : c > 0 ? "Sometimes acts twice a round" : ""; }
nextRound = function () {
  if (!B || B.over) return;
  // v0.45: Break lasts the rest of the round it happened in and the whole next round; shields come back as the round after that begins
  B.foes.forEach(function (f) { if (f.broken > 0 && f.brokeAt == null) f.brokeAt = B.round || 0; });
  B.round++;
  B.foes.forEach(function (f) { if (f.broken > 0 && f.hp > 0 && f.brokeAt != null && B.round >= f.brokeAt + 2) { f.broken = 0; f.brokeAt = null; f.sh = f.msh; blog(f.name + " recovers from the break"); } });
  var alive = bAlive(B.party).concat(bAlive(B.foes));
  B.queue = alive.map(function (u) {
    var s = bStat(u, "spd") * (.85 + Math.random() * .3);
    if (u.side !== "foe" && hasPassive("haste")) s *= 1.15;
    if (rec(u) && rec(u).passive === "first") s += 999;
    if (u.ambush && B.round === 1) s += 2000;
    return {u: u, s: s};
  }).sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.u; });
  B.foes.forEach(function (f) {
    if (f.hp <= 0) return;
    // v0.45: some monsters act twice a round: bosses and Alphas always, legends of the land often, the stronger kinds sometimes.
    // The second action comes later in the round, not straight after the first. Hydras keep their extra heads' turn.
    var n = f.heads ? 1 : 0, ch = twiceChance(f);
    if (ch >= 1 || Math.random() < ch) n++;
    if (f.boss && f.phase2 && Math.random() < .3) n++; // a boss in its second phase may take a third turn
    for (var k = 0; k < n; k++) {
      var i0 = B.queue.lastIndexOf(f), lo = Math.min(B.queue.length, Math.max(i0 + 2, Math.ceil(B.queue.length / 2)));
      B.queue.splice(lo + Math.floor(Math.random() * (B.queue.length - lo + 1)), 0, f);
    }
    f.twice = n > 0 ? B.round : 0;
  });
  // heal-over-time from adventurers
  var regen = (hasPassive("regen") ? .03 : 0) + (hasPassive("encore") ? .02 : 0);
  if (regen) bAlive(B.party).forEach(function (u) { var n = Math.max(1, Math.round(u.mhp * regen)); u.hp = Math.min(u.mhp, u.hp + n); });
  bAlive(B.foes).forEach(function (f) { if (!f.plan || f.charging) plan(f); }); // a monster shows its next move as soon as it has acted
  bdraw();
  nextTurn();
};
/** What a monster will do on its next turn: shown above it, like the intents in Slay the Spire. */
function plan(f) {
  if (f.charging) { f.plan = f.charging; f.plan.now = true; return; }
  var moves = f.chimera ? CHIMERA_HEADS[f.head].moves : abilities(f.id);
  if (f.boss && f.phase2 && bossMove(f) && Math.random() < .35) moves = [bossMove(f)];
  if (f.flee && (B.round > 1 || f.acted) && Math.random() < f.flee) { f.plan = ["Flee", "flee", null, 0]; return; }
  if (f.thief && f.loot) { f.plan = ["Run off", "flee", null, 0]; return; }
  if (f.bomb && f.hp < f.mhp * .35) { f.plan = ["Self-Destruct", "explode", "fire", 0, "all", {charge: true}]; return; }
  var magic = f.mag > f.atk;
  f.plan = moves.length && Math.random() < .45 ? moves[Math.floor(Math.random() * moves.length)]
    : magic ? ["Spell", "magic", ["fire", "ice", "thunder", "wind", "dark"][Math.floor(Math.random() * 5)], 1.0] : ["Attack", "hit", null, 1.0];
  if (f.boss && !f.phase2 && Math.random() < .25) f.plan = ["Sweep", "hit", null, .75, "all"];
}
nextTurn = function () {
  if (!B || B.over) return;
  if (!bAlive(B.foes).length) return victory();
  if (!bAlive(B.party).length) return defeat();
  var u = B.queue.shift();
  if (!u) return nextRound();
  if (u.hp <= 0) return nextTurn();
  B.now = u;
  var st = stOf(u), skip = null;
  // damage over time and statuses that cost the turn
  ["poison", "burn"].forEach(function (s) {
    if (!st[s] || u.hp <= 0) return;
    var p = Math.max(1, Math.round(u.mhp * (s === "poison" ? .06 : .05)));
    if (u.metal) p = 1;
    u.hp = Math.max(0, u.hp - p); floatNum(u, p, s); st[s]--; if (!st[s]) delete st[s];
  });
  if (u.regen && !st.burn && u.hp > 0) { var g = Math.round(u.mhp * u.regen); u.hp = Math.min(u.mhp, u.hp + g); floatNum(u, g, "heal"); }
  if (u.hp <= 0) { onDeath(u, null); bdraw(); return setTimeout(nextTurn, 500); }
  ["sleep", "freeze", "stun"].forEach(function (s) { if (st[s] && !skip) skip = s; });
  if (skip) {
    st[skip]--; if (!st[skip] || (skip === "sleep" && Math.random() < .3)) delete st[skip];
    blog(u.name + (skip === "sleep" ? " is asleep" : skip === "freeze" ? " is frozen solid" : " is stunned"));
    if (u.charging && skip !== "sleep") { u.charging = null; blog(u.name + " loses its focus!"); }
    Object.keys(u.buff).forEach(function (k) { u.buff[k][1]--; });
    bdraw(); return setTimeout(nextTurn, 800);
  }
  ["blind", "silence"].forEach(function (s) { if (st[s]) { st[s]--; if (!st[s]) delete st[s]; } });
  Object.keys(u.buff).forEach(function (k) { u.buff[k][1]--; });
  if (u.provoke) u.provoke--;
  if (u.reflect) u.reflect--;
  if (st.charm) { // charmed: strikes its own side
    delete st.charm;
    var own = bAlive(u.side === "foe" ? B.foes : B.party).filter(function (x) { return x !== u; });
    if (own.length) {
      var t = own[Math.floor(Math.random() * own.length)];
      blog(u.name + " is charmed and attacks " + t.name + "!"); anim(u, "lunge", 500);
      hurt(u, t, u.atk * 100 / (100 + bStat(t, "def") * 4), {phys: true, types: [u.wtype || "bonk"]});
      bdraw(); return setTimeout(nextTurn, 800);
    }
  }
  if (u.side === "foe") {
    if (u.broken > 0) { // v0.45: recovery happens at the start of a round (nextRound), not on its turn
      blog(u.name + " is broken and cannot move!");
      bdraw(); return setTimeout(nextTurn, 800);
    }
    bdraw(); return setTimeout(function () { foeAct(u); }, 600);
  }
  if (u.jumping) { // Kaya lands
    var jt = bAlive(B.foes); u.jumping = false;
    if (jt.length) { runEffect(u, u.leap || {name: "Jump", kind: "hit", type: "spear", pow: 2.6, to: "one"}, [jt[Math.floor(Math.random() * jt.length)]]); }
    u.leap = null; // v0.45: Dragoon's Leap lands with its own name and power
    bdraw(); return setTimeout(nextTurn, 800);
  }
  if (!u.boosted) u.bp = Math.min(6, u.bp + 1);
  u.boosted = false; u.guard = false;
  B.boost = 0;
  if (u.ai) { bdraw(); return setTimeout(function () { allyAct(u); }, 700); }
  B.menu = "main"; bdraw();
};

// ---------- damage: every hit goes through here ----------
/** src hits t for d. o: {phys, magic, types, weak, nofx}. Returns the damage dealt (0 for a miss). */
function hurt(src, t, d, o) {
  o = o || {};
  if (t.hp <= 0) return 0;
  // Brom covers a badly hurt ally
  if (t.side !== "foe" && src && src.side === "foe" && t.hp < t.mhp * .4) {
    var cov = B.party.filter(function (p) { return p !== t && p.hp > p.mhp * .3 && rec(p) && rec(p).passive === "cover"; })[0];
    if (cov) { floatTxt(cov, "Cover"); anim(cov, "lunge", 300); t = cov; d *= .7; }
  }
  var types = o.types || [], st = stOf(t);
  // misses
  var trueAim = src && rec(src) && rec(src).passive === "first";
  if (o.phys && src && stOf(src).blind && Math.random() < .5) { floatTxt(t, "Miss"); return 0; }
  if (o.phys && t.evade && !trueAim && types.indexOf("light") < 0 && types.indexOf("bow") < 0 && Math.random() < t.evade) { floatTxt(t, "Miss"); return 0; }
  if (t.side !== "foe" && t.jumping) { floatTxt(t, "Miss"); return 0; }
  // the Mirror Specter sends spells back
  if (o.magic && t.reflect && src && src !== t) { floatTxt(t, "Reflect", "#bfe3ff"); fxOn(t, "shield", {size: 110}); return hurt(t, src, d, {magic: true, types: types, reflected: true}); }
  if (src && src.side !== "foe" && stOf(src).burn) d *= .85;
  if (src && rec(src) && rec(src).passive === "dragoon" && t.flying) d *= 1.5;
  var crit = src && src.side !== "foe" && o.phys && Math.random() < ((rec(src) && rec(src).passive === "lucky") ? .2 : hasPassive("lucky") ? .05 : 0);
  if (crit) { d *= 1.8; floatTxt(t, "Critical!", "#ffd23f"); }
  if (st.freeze && o.phys) { d *= 1.5; delete st.freeze; floatTxt(t, "Shatter!", "#8fe3ff"); fxOn(t, "frost"); }
  if (st.freeze && types.indexOf("fire") >= 0) delete st.freeze;
  if (t.broken > 0) d *= 2;
  if (t.guard) d /= 2;
  if (t.metal) d = o.weak || crit ? 2 + Math.floor(Math.random() * 3) : Math.random() < .5 ? 1 : 0;
  d = Math.max(t.metal ? 0 : 1, Math.round(d));
  t.hp = Math.max(0, t.hp - d);
  floatNum(t, d, o.weak ? "weak" : "");
  if (st.sleep && d > 0) { delete st.sleep; floatTxt(t, "Awake"); }
  if (t.side !== "foe") { addLimit(t, d / t.mhp * 90); setTimeout(function () { anim(t, "hurt", 400); }, 160); }
  if (t.bomb && t.hp > 0) t.atk = Math.round(t.atk * 1.08);
  // a slime splits once, when it first drops below half
  if (t.split && !t.didSplit && t.hp > 0 && t.hp < t.mhp / 2 && bAlive(B.foes).length < 5) {
    t.didSplit = true; var half = Math.ceil(t.hp / 2); t.hp -= half;
    spawnFoe(Object.assign({}, t, {name: "Mini " + t.name.replace(/^(Ultra |Rare )/, ""), hp: half, mhp: Math.max(half, Math.round(t.mhp / 2)), didSplit: true, split: false, st: {}, buff: {}, known: t.known}));
    blog(t.name + " splits in two!");
  }
  if (t.hp <= 0) onDeath(t, types, src);
  else if (t.side === "foe" && !t.chimera && t.boss && !t.phase2 && t.hp < t.mhp / 2) phase2(t);
  else if (t.chimera) chimeraCheck(t);
  // counters
  var cc = t.counter || (rec(t) && rec(t).passive === "guard" ? .35 : rec(t) && rec(t).passive === "riposte" ? .4 : 0);
  if (o.phys && !o.counter && cc && t.hp > 0 && src && src.hp > 0 && src.side !== t.side && Math.random() < cc) {
    setTimeout(function () { anim(t, "lunge", 400); }, 250);
    floatTxt(t, "Counter", "#ffd23f");
    hurt(t, src, bStat(t, "atk") * 100 / (100 + bStat(src, "def") * 4) * .8, {phys: true, counter: true, types: [t.wtype || "bonk"]});
  }
  return d;
}
function onDeath(t, types, src) {
  if (t.revive && !t.revived && !(types && (types.indexOf("light") >= 0 || types.indexOf("fire") >= 0))) {
    t.revived = true; t.hp = Math.round(t.mhp * .4); t.st = {};
    blog(t.name + " pulls itself back together!"); fxOn(t, "dark"); return;
  }
  if (t.side === "foe") {
    if (t.loot) { B.used[t.loot] = Math.max(0, (B.used[t.loot] || 0) - 1); blog("You get your " + gcat().shop[t.loot].name + " back!"); t.loot = null; }
    t.charging = null;
    if (t.metal) toast("A Gleam Slime! Huge XP!");
  } else { t.st = {}; t.jumping = false; }
  if (src && src.side !== "foe") addLimit(src, 6);
}
function spawnFoe(f) {
  f.i = B.foes.length; f.spawn = true; f.plan = null; f.charging = null;
  B.foes.push(f); plan(f);
}
function phase2(f) {
  f.phase2 = true; f.atk = Math.round(f.atk * 1.2); f.mag = Math.round(f.mag * 1.2); f.sh = f.msh; f.broken = 0; f.brokeAt = null;
  blog((BOSS_PHASE[f.id] || {}).line || f.name + " is enraged!"); shake(); fxOn(f, "charge", {size: 160});
  floatTxt(f, "Phase 2", "#ff5a3a");
}
function chimeraHead(f, k, quiet) {
  f.head = k; var h = CHIMERA_HEADS[k];
  f.weak = h.weak.slice(); f.known = {}; f.sh = f.msh; f.broken = 0; f.brokeAt = null; f.charging = null;
  if (!quiet) { blog("The Chimera turns its " + h.name.toLowerCase() + " to you: its weak spots change!"); shake(); fxOn(f, "charge", {size: 160}); }
}
function chimeraCheck(f) { var k = f.hp < f.mhp / 3 ? 2 : f.hp < f.mhp * 2 / 3 ? 1 : 0; if (k > f.head) chimeraHead(f, k); }

// ---------- what your side does ----------
/** Skills, spells and attacks from the menu or the AI. Same rules as before, now through hurt(). */
doAction = function (u, x, targets, boost) {
  boost = boost || 0;
  var magicLike = x.kind === "magic" || x.kind === "heal" || x.kind === "buff" || x.kind === "revive" || x.kind === "cure";
  if (u.side !== "foe") { var sp = spriteOf(u); if (sp) sp.style.setProperty("--c", ELEM[x.type] || (x.kind === "heal" || x.kind === "revive" ? "#7dffa0" : "#ffd23f")); anim(u, magicLike ? "cast" : "lunge", 500); }
  if (boost) { u.bp -= boost; u.boosted = true; }
  if (x.sp) u.sp -= x.sp;
  var mult = 1 + boost * .7, said = x.name ? u.name + " uses " + x.name : u.name + " attacks";
  if (x.kind === "heal" || x.kind === "cure") {
    targets.forEach(function (t) { if (t.hp <= 0) return; var n = Math.round(bStat(u, "mag") * (x.pow || .8) * 2.2 * mult + 10); t.hp = Math.min(t.mhp, t.hp + n); floatNum(t, n, "heal"); fxOn(t, "heal"); if (x.kind === "cure") cureAll(t); });
    blog(said); return;
  }
  if (x.kind === "revive") { targets.forEach(function (t) { if (t.hp > 0) return; t.hp = Math.round(t.mhp * x.pow); floatNum(t, t.hp, "heal"); fxOn(t, "ring"); }); blog(said); return; }
  if (x.kind === "buff") {
    targets.forEach(function (t) { t.buff[x.stat] = [x.pow, 3 + boost]; fxOn(t, "buff"); });
    if (x.stat === "def" && x.to === "self") u.guard = true;
    blog(said + ": " + ({def: "defense", mag: "magic", spd: "speed"})[x.stat] + " up"); return;
  }
  if (x.kind === "magic" && stOf(u).silence) { blog(u.name + " is silenced and cannot cast!"); floatTxt(u, "Silenced"); return; }
  var types = hitTypes(u, x), hits = (x.hits || 1) + (x.kind === "attack" ? boost : 0), weakHit = false, broke = [];
  targets.forEach(function (t) {
    for (var h = 0; h < hits && t.hp > 0; h++) {
      var weak = t.weak && types.some(function (ty) { return t.weak.indexOf(ty) >= 0; });
      var magic = x.kind === "magic", a = magic ? bStat(u, "mag") * (u.job === "mage" ? 1.3 : 1) : bStat(u, "atk");
      var d = a * (x.pow || 1) * (x.kind === "attack" ? 1 : mult) * 100 / (100 + (magic ? bStat(t, "mdef") : bStat(t, "def")) * 4) * (.9 + Math.random() * .2);
      if (weak) { d *= 1.5; weakHit = true; types.forEach(function (ty) { if (t.weak.indexOf(ty) >= 0) t.known[ty] = true; }); }
      hitFx(t, magic ? x.type : (x.type || u.wtype), h * 140, u);
      var dealt = hurt(u, t, d, {phys: !magic, magic: magic, types: types, weak: weak});
      if (weak && dealt >= 0) breakShield(u, t, 1, broke);
      if (x.drain) u.hp = Math.min(u.mhp, u.hp + Math.round(dealt / 2));
      if (dealt && rec(u) && rec(u).passive === "pickpocket" && Math.random() < .3) { var c = 1 + Math.floor(Math.random() * 2); B.stolen += c; floatTxt(u, "+" + c + " Lumens", "#ffd23f"); }
      if (dealt && rec(u) && rec(u).passive === "frost" && types.indexOf("ice") >= 0) addSt(t, "freeze", .35);
    }
    if (x.poison && t.hp > 0) addSt(t, "poison", 1);
    if (x.kind === "steal" && t.hp > 0) {
      if (Math.random() < .55 + (B.stealBoost || 0)) { /* v0.45: Light Fingers */ var got = 1 + Math.floor(Math.random() * (2 + (t.lv || 1) / 3)); B.stolen += got; said += ": stole " + got + " Lumens!"; }
      else said += ": nothing to steal";
    }
  });
  if (weakHit) addLimit(u, 4);
  blog(said + (broke.length ? " · BREAK! " + broke.join(", ") : weakHit ? " · a weak spot!" : ""));
};
function breakShield(u, t, n, broke) {
  if (t.hp <= 0 || t.broken > 0 || t.sh <= 0) return;
  if (rec(u) && rec(u).passive === "demolisher") n++;
  t.sh = Math.max(0, t.sh - n);
  if (t.sh === 0) {
    t.broken = 2; broke.push(t.name); shatter(t); fxOn(t, "bighit", {size: 150}); addLimit(u, 12);
    if (t.charging) { blog(t.name + "'s " + t.charging[0] + " is cancelled!"); t.charging = null; t.plan = null; }
  }
}
/** Limits, specials and duo techs. */
function runEffect(u, e, targets, partner) {
  var foes = bAlive(B.foes), party = bAlive(B.party), broke = [], hits = e.hits || 1;
  anim(u, e.kind === "hit" ? "lunge" : "cast", 500); if (partner) anim(partner, e.kind === "hit" ? "lunge" : "cast", 500);
  var sp = spriteOf(u); if (sp) sprPlay(sp.querySelector("canvas.spr"), e.kind === "hit" ? "attack" : "cast");
  if (partner) { var pp = spriteOf(partner); if (pp) sprPlay(pp.querySelector("canvas.spr"), e.kind === "hit" ? "attack" : "cast"); }
  if (!targets) targets = e.to === "all" ? foes : e.to === "party" ? party : e.to === "self" ? [u] : e.to === "rnd" ? foes : foes.slice(0, 1);
  if (e.fx && targets.length) (e.to === "party" || e.to === "self" ? targets : [targets[0]]).forEach(function (t) { fxOn(t, e.fx, {size: 160}); });
  if (e.kind === "hit" || e.kind === "magic") {
    var types = e.type === "weapon" ? hitTypes(u, {kind: "attack"}) : e.type === "best" ? null : e.type.split(",");
    var list = e.to === "rnd" ? [] : targets;
    if (e.to === "rnd") for (var r = 0; r < hits; r++) list.push(foes[Math.floor(Math.random() * foes.length)]);
    list.forEach(function (t, k) {
      var tys = types || [t.weak.filter(function (w) { return ELEM[w]; })[0] || "fire"];
      if (e.reveal) t.weak.forEach(function (w) { t.known[w] = true; });
      for (var h = 0; h < (e.to === "rnd" ? 1 : hits) && t.hp > 0; h++) tys.forEach(function (ty) {
        if (t.hp <= 0) return;
        var magic = e.kind === "magic", weak = t.weak.indexOf(ty) >= 0;
        var a = magic ? bStat(u, "mag") * (u.job === "mage" ? 1.3 : 1) : bStat(u, "atk");
        if (partner) a = (a + (magic ? bStat(partner, "mag") : bStat(partner, "atk"))) * .75;
        var d = a * e.pow * 100 / (100 + (magic ? bStat(t, "mdef") : bStat(t, "def")) * 4) * (.9 + Math.random() * .2) * (weak ? 1.5 : 1);
        if (weak) t.known[ty] = true;
        hitFx(t, ty, (k + h) * 120, u);
        var dealt = hurt(u, t, d, {phys: !magic, magic: magic, types: [ty], weak: weak});
        if (weak) breakShield(u, t, 1 + (e.shield || 0), broke);
        else if (e.shield && t.sh > 0) breakShield(u, t, e.shield, broke);
        if (e.drain) u.hp = Math.min(u.mhp, u.hp + Math.round(dealt / 2));
        if (e.st && t.hp > 0) addSt(t, e.st, e.ch);
      });
    });
    if (e.steal) { var got = typeof e.steal === "number" ? e.steal + Math.floor(Math.random() * 3) : 2 + Math.floor(Math.random() * 3); B.stolen += got; floatTxt(u, "+" + got + " Lumens", "#ffd23f"); }
    if (e.jump) { u.jumping = true; }
  }
  if (e.kind === "status") targets.forEach(function (t) { addSt(t, e.st, e.ch); });
  if (e.kind === "heal" || e.kind === "cure" || e.kind === "revive" || e.heal) {
    (e.kind === "revive" ? B.party : party).forEach(function (t) {
      if (e.kind === "revive" && t.hp <= 0) { t.hp = Math.round(t.mhp * (e.full ? 1 : .5)); floatNum(t, t.hp, "heal"); return; }
      if (t.hp <= 0) return;
      var n = e.full ? t.mhp - t.hp : Math.round(bStat(u, "mag") * (e.pow || e.heal || .8) * 2.2 + 10);
      t.hp = Math.min(t.mhp, t.hp + n); if (n) floatNum(t, n, "heal");
      if (e.kind === "cure" || e.kind === "revive") cureAll(t);
      if (e.sp) t.sp = Math.min(t.msp, t.sp + Math.round(t.msp * e.sp));
      fxOn(t, "heal");
    });
  }
  if (e.buff) (e.to === "self" ? [u] : party).forEach(function (t) { Object.keys(e.buff).forEach(function (k) { t.buff[k] = [e.buff[k], 3]; }); fxOn(t, "buff"); });
  if (e.provoke) { u.provoke = e.provoke; floatTxt(u, "Provoke", "#ff5a3a"); }
  if (e.bp) party.forEach(function (t) { t.bp = Math.min(6, t.bp + e.bp); });
  if (e.jump) { blog(u.name + " leaps high into the air!"); return; }
  blog((partner ? u.name + " and " + partner.name + ": " : u.name + ": ") + e.name + "!" + (broke.length ? " · BREAK! " + broke.join(", ") : ""));
}

// ---------- what monsters do ----------
foeAct = function (f) {
  if (!B || B.over) return; // the battle already ended (closed or fled) before this foe's turn came
  var party = bAlive(B.party);
  if (!party.length) return defeat();
  var m = f.plan || ["Attack", "hit", null, 1.0]; f.plan = null;
  var ex = m[5] || {};
  if (ex.charge && !f.charging) { // wind up now, strike next round
    f.charging = m; anim(f, "cast", 600); fxOn(f, "charge", {size: 140});
    blog(f.name + " is gathering power for " + m[0] + "! Break it to stop it, or Defend.");
    bdraw(); return setTimeout(nextTurn, 900);
  }
  f.charging = null;
  return monsterMove(f, m, party, true);
};
/** Who a monster picks: a provoking guard if there is one, else anyone. */
function pickTarget(list) {
  var pv = list.filter(function (u) { return u.provoke > 0; });
  return pv.length ? pv[0] : list[Math.floor(Math.random() * list.length)];
}
monsterMove = function (u, a, against, isFoe) {
  var name = a[0], kind = a[1], type = a[2], pow = a[3], all = a[4] === "all", ex = a[5] || {};
  var power = isFoe && u.boss ? 1.2 : 1.0;
  anim(u, "lunge", 500);
  var done = function (ms) { if (isFoe && u.hp > 0 && !u.charging) { u.acted = true; plan(u); } bdraw(); setTimeout(nextTurn, ms || 800); };
  if (kind === "flee") {
    u.hp = 0; u.fled = true; fxOn(u, "smoke", {size: 130});
    blog(u.name + (u.loot ? " runs off with your " + gcat().shop[u.loot].name + "!" : " flees!")); return done(900);
  }
  if (kind === "buff") { u.buff[type] = [pow, 3]; fxOn(u, "buff"); blog(u.name + " uses " + name); return done(750); }
  if (kind === "wall") { bAlive(isFoe ? B.foes : B.party).forEach(function (t) { t.buff[type] = [pow, 2]; fxOn(t, "shield", {size: 100}); }); blog(u.name + " uses " + name); return done(750); }
  if (kind === "heal") { var n = Math.round(u.mhp * pow); u.hp = Math.min(u.mhp, u.hp + n); floatNum(u, n, "heal"); fxOn(u, "heal"); blog(u.name + " uses " + name); return done(750); }
  if (kind === "reflect") { u.reflect = 3; fxOn(u, "shield", {size: 110}); blog(u.name + " raises a mirror: spells bounce back!"); return done(750); }
  if (kind === "summon") {
    if (bAlive(B.foes).length < 4 && gcat().monsters[type]) {
      var m = gcat().monsters[type], k = 1 + .22 * ((u.lv || 1) - 1);
      spawnFoe({side: "foe", id: type, v: 0, name: m.name, lv: u.lv, mhp: Math.round(m.hp * k), hp: Math.round(m.hp * k), atk: Math.round(m.atk * k), mag: m.mag, def: m.def, mdef: Math.round(m.def * .8), spd: m.spd,
        weak: m.weak, msh: m.sh, sh: m.sh, known: typeof kinKnown === "function" ? kinKnown(type) : {}, broken: 0, buff: {}, st: {}});
      blog(u.name + " calls a " + m.name + "!");
    } else blog(u.name + " squeaks, but no one comes");
    return done(800);
  }
  if (kind === "steal") {
    var have = itemsLeft().filter(function (p) { return !gcat().shop[p[0]].seal; });
    if (!isFoe || !have.length || u.loot) { blog(u.name + " finds nothing to take"); return done(700); }
    var it = have[Math.floor(Math.random() * have.length)][0];
    B.used[it] = (B.used[it] || 0) + 1; u.loot = it;
    blog(u.name + " snatches a " + gcat().shop[it].name + "! Beat it before it runs off."); fxOn(pickTarget(against), "puff", {size: 100});
    return done(900);
  }
  if (kind === "explode") {
    u.hp = 0; fxOn(u, "boom", {size: 170}); shake();
    against.forEach(function (t) { hurt(u, t, t.mhp * .35, {types: ["fire"]}); });
    blog(u.name + " explodes!"); return done(1000);
  }
  var targets = all ? against : [isFoe ? pickTarget(against) : against[Math.floor(Math.random() * against.length)]];
  var n = ex.n || 1;
  targets.forEach(function (t, i) {
    for (var h = 0; h < n && t.hp > 0; h++) {
      if (kind === "status") { addSt(t, ex.st, ex.ch, ex.turns); continue; }
      var magic = kind === "magic" || kind === "drain", a1 = (magic ? u.mag : u.atk) * power;
      var d = a1 * pow * 100 / (100 + (magic ? bStat(t, "mdef") : bStat(t, "def")) * 4) * (.85 + Math.random() * .3) * (all ? .7 : 1);
      var weak = !isFoe && t.weak && t.weak.indexOf(type) >= 0;
      if (weak) { d *= 1.5; var br = []; breakShield(u, t, 1, br); }
      hitFx(t, magic ? type : "bonk", (i + h) * 120, u);
      var dealt = hurt(u, t, d, {phys: !magic, magic: magic, types: [type || "bonk"], weak: weak});
      if (kind === "poison" && t.hp > 0) addSt(t, "poison", 1);
      if (kind === "drain") u.hp = Math.min(u.mhp, u.hp + Math.round(dealt / 2));
      if (ex.st && t.hp > 0 && dealt) addSt(t, ex.st, ex.ch, ex.turns);
    }
  });
  blog(u.name + " uses " + name + (all ? " on everyone!" : " on " + targets[0].name));
  done(800);
};

// ---------- your adventurers' turns ----------
var _allyAct = allyAct;
allyAct = function (u) {
  var r = rec(u);
  if (r && !u.mon) {
    var foes = bAlive(B.foes), party = bAlive(B.party);
    if (u.lim >= 100 && foes.length) { u.lim -= 100; runEffect(u, r.ult); bdraw(); return setTimeout(nextTurn, 1000); }
    u.cd = (u.cd || 0) - 1;
    var hurtNow = party.some(function (p) { return p.hp < p.mhp * .5; }), ailing = party.some(function (p) { return Object.keys(stOf(p)).length; });
    var useful = r.sp.kind === "heal" || r.sp.kind === "cure" ? hurtNow || ailing : r.sp.kind === "buff" ? B.round % 3 === 1 : true;
    if (u.cd <= 0 && useful && foes.length) { u.cd = 3; runEffect(u, r.sp); bdraw(); return setTimeout(nextTurn, 900); }
  }
  if (stOf(u).silence) u.skills = u.skills.filter(function (k) { return (gcat().skills[k] || {}).kind !== "magic"; });
  _allyAct(u);
};

// ---------- your commands: Limit and Duo ----------
var _cmds = cmds;
cmds = function () {
  _cmds();
  var u = B && B.now, c = $("cmds");
  if (!ctlUnit(u) || B.menu !== "main" || B.over) return;
  // v0.71: only a recruit with a Duo of their own (the newer recruits have none; rec(ally).duo used to throw here and stop the whole menu)
  var ally = B.party.filter(function (p) { return p.rid && p.hp > 0 && rec(p) && rec(p).duo; })[0];
  var LM = JOB_LIMIT[u.job] || {}, pct = Math.floor(u.lim || 0);
  var lb = btn("", function () { useLimit(); }); lb.append(icoText("star", (u.lim >= 100 ? "Limit ready: " : "Limit: ") + LM.name + (u.lim >= 100 ? "!" : " · " + pct + "%")));
  if (typeof holdTip === "function") holdTip(lb, function () { return Object.assign({sp: 0, limitTip: true}, LM); });
  lb.className = "limit" + (u.lim >= 100 ? " ready" : ""); lb.disabled = u.lim < 100; c.prepend(lb);
  if (ally) {
    var dt = rec(ally).duo, db = btn("", function () { useDuo(ally); }); db.append(icoText("friends", "Duo: " + dt.name));
    db.className = "limit duo" + (u.lim >= 50 && ally.lim >= 50 ? " ready" : ""); db.disabled = !(u.lim >= 50 && ally.lim >= 50);
    lb.after(db);
  }
  if (stOf(u).silence) [].forEach.call(c.querySelectorAll("button"), function (b) { if (/Skills/.test(b.textContent)) b.title = "Silenced: only skills, no spells"; });
};
function useLimit() {
  var u = B.now; B.menu = null; u.lim = Math.max(0, (u.lim || 0) - 100); remember();
  var lt = $("battle"); lt.classList.add("limitflash"); setTimeout(function () { lt.classList.remove("limitflash"); }, 700);
  runEffect(u, JOB_LIMIT[u.job]); bdraw(); setTimeout(nextTurn, 1100);
}
function useDuo(ally) {
  var u = B.now; B.menu = null; u.lim -= 50; ally.lim -= 50; remember();
  var lt = $("battle"); lt.classList.add("limitflash"); setTimeout(function () { lt.classList.remove("limitflash"); }, 700);
  runEffect(u, rec(ally).duo, null, ally); bdraw(); setTimeout(nextTurn, 1100);
}
// skills menu: spells are greyed out while silenced; items: Remedy cures, Ilse makes items stronger
var _bAct = bAct;
bAct = function (targets) {
  var x = B.pick, u = B.now;
  if (x && x.item) {
    var k = hasPassive("herbalist") ? 1 + .5 * (typeof ctLive === "function" && ctLive() ? ctSp("Item Lore") || 1 : 1) : 1, t = targets[0];
    if (x.cure) { B.used[x.item] = (B.used[x.item] || 0) + 1; cureAll(t); fxOn(t, "heal"); blog(u.name + " uses " + x.name); B.menu = null; bdraw(); return setTimeout(nextTurn, 700); }
    if (x.heal) x = Object.assign({}, x, {heal: Math.round(x.heal * k)}); B.pick = x;
    fxOn(t, "heal");
  }
  if (x && !x.item && x.kind === "magic" && stOf(u).silence) { blog(u.name + " is silenced!"); B.menu = "main"; bdraw(); return; }
  if (x && !x.item && x.kind === "cure") { B.menu = null; doAction(u, x, targets, Math.min(B.boost, u.bp)); bdraw(); return setTimeout(nextTurn, 700); }
  _bAct(targets);
};

// ---------- drawing: intents, statuses, Limit gauges, sprites ----------
var INTENT_ICON = {hit: "sword2", magic: "star", drain: "skull", poison: "potion", buff: "shield", wall: "shield", heal: "heart", status: "warn",
  steal: "bag", flee: "person", summon: "friends", reflect: "shield", explode: "warn"};
var _bdraw = bdraw;
bdraw = function () {
  if (!B) return;
  _bdraw();
  var fz = $("foes");
  B.foes.forEach(function (f, i) {
    var d = fz.children[i]; if (!d) return;
    d.classList.toggle("fled", !!f.fled); d.classList.toggle("jump", false);
    var it = d.querySelector(".intent"); if (!it) { it = el("div", "intent"); d.append(it); } // after the parts game.js counts by position
    it.replaceChildren();
    var p = f.charging || f.plan;
    if (f.hp > 0 && p && !f.broken) {
      var k = p[1], all = p[4] === "all", t = p[0];
      var icn = k === "magic" && ICO[p[2]] ? ico(p[2], 16) : ico(INTENT_ICON[k] || "sword2", 16);
      var est = (k === "hit" || k === "magic") ? Math.round((k === "magic" ? f.mag : f.atk) * (p[3] || 1) * (f.boss ? 1.2 : 1) * ((p[5] || {}).n || 1) * (all ? .7 : 1)) : 0;
      it.append(icn, document.createTextNode((f.charging ? "Charging: " : "") + t + (est ? " " + est + (all ? " all" : "") : all ? " (all)" : "")));
      it.className = "intent" + (f.charging ? " charging" : "") + (k === "flee" ? " flee" : "");
    } else it.className = "intent off";
    var sb = d.querySelector(".sts"); if (!sb) { sb = el("div", "sts"); d.append(sb); }
    stChips(sb, f);
  });
  var pz = $("party");
  B.party.forEach(function (u, i) {
    var c = pz.children[i]; if (!c) return;
    if (u.side !== "foe" && !u.mon) {
      var t = c.querySelector("span");
      var lim = bBar("limbar" + (u.lim >= 100 ? " full" : ""), Math.min(200, u.lim || 0), 200); lim.title = "Limit";
      t.insertBefore(lim, t.querySelector(".bp"));
      if (u.rid) { var bd = el("small", "bond", "Bond " + (u.bond || 0)); t.querySelector("b").after(bd); }
    }
    var sb = el("div", "sts"); stChips(sb, u); c.append(sb);
    if (!u.mon) { var old = c.querySelector("canvas"); if (old) old.replaceWith(srwCanvas(srwOf(u.look, u.job), "down", 44)); }
  });
  // animated sprites for adventurers and slimes
  var hz = $("heroes");
  B.party.forEach(function (u, i) {
    var d = hz.children[B.party.length - 1 - i]; if (!d) return;
    if (!u.mon && !d.querySelector("canvas.srw.live")) { var tv = srwCanvas(srwOf(u.look, u.job), "up", 76, true); tv.classList.add("live"); d.replaceChildren(tv); }
    if (u.mon && MON_SPR[u.mon] && !d.querySelector("canvas.spr")) d.replaceChildren(monsterLive(u.mon, u.v, 40));
    d.classList.toggle("jump", !!u.jumping);
    var cv = d.querySelector("canvas.spr"); if (cv && u.hp <= 0 && cv._a !== "death") sprPlay(cv, "death", true);
  });
  B.foes.forEach(function (f, i) {
    var em = fz.children[i] && fz.children[i].querySelector(".em");
    if (em && MON_SPR[f.id] && !em.querySelector("canvas.spr")) em.replaceChildren(monsterLive(f.id, f.v, 52));
  });
};
function stChips(box, u) {
  box.replaceChildren();
  Object.keys(stOf(u)).forEach(function (s) { var c = rico(STATUS[s].icon, 16) || ico("warn", 16); c.title = STATUS[s].name; box.append(c); });
  if (u.buff && u.buff.spd && u.buff.spd[1] > 0 && u.buff.spd[0] < 1) box.append(rico("st_stun", 16) ? el("i", "slowtag", "Slow") : el("i"));
  if (u.reflect) box.append(el("i", "slowtag", "Reflect"));
  if (u.provoke) box.append(el("i", "slowtag", "Provoke"));
}
// the hurt, attack and cast animations also drive animated sprites
var _anim = anim;
anim = function (u, cls, ms) {
  _anim(u, cls, ms);
  var e = spriteOf(u), cv = e && e.querySelector("canvas.spr"), tv = e && e.querySelector("canvas.srw");
  if (tv && (cls === "lunge" || cls === "cast" || cls === "win")) srwWalk(tv, cls === "win" ? 1800 : 600);
  if (cv) sprPlay(cv, cls === "lunge" ? "attack" : cls === "cast" ? "cast" : cls === "hurt" ? "hurt" : cls === "win" ? "cast" : "idle");
};
// effects drawn from the art packs instead of CSS shapes
hitFx = function (t, kind, delay, u) {
  setTimeout(function () {
    var e = spriteOf(t); if (!e) return;
    var flip = t.side !== "foe";
    if (kind === "sword") fxPlay(e, "slash", {size: 120, flip: flip});
    else if (kind === "axe") { fxPlay(e, "slash", {size: 150, rot: 40, flip: flip}); fxPlay(e, "hit", {size: 110, delay: 120}); shake(); }
    else if (kind === "spear") { fxPlay(e, "hit", {size: 120}); fxPlay(e, "earth", {size: 90, delay: 80}); }
    else if (kind === "dagger") { fxPlay(e, "slash", {size: 90, flip: flip}); fxPlay(e, "slash", {size: 90, delay: 110, flip: !flip}); }
    else if (kind === "bow") { arrowFx(u, e); fxPlay(e, "hit", {size: 90, delay: 260}); }
    else if (kind === "staff") fxPlay(e, "magic", {size: 110});
    else if (kind === "fire") { fxPlay(e, "fire", {size: 130}); fxPlay(e, "flare", {size: 110, delay: 120}); }
    else if (kind === "ice") fxPlay(e, "ice", {size: 130});
    else if (kind === "thunder") { fxPlay(e, "thunder", {size: 140}); fxPlay(e, "bolt", {size: 120, delay: 100}); shake(); }
    else if (kind === "wind") fxPlay(e, "wind", {size: 130});
    else if (kind === "light") fxPlay(e, "light", {size: 140});
    else if (kind === "dark") fxPlay(e, "dark", {size: 130});
    else fxPlay(e, "hit", {size: 100});
    _anim(t, "flash", 320);
  }, delay || 0);
};

// ---------- the end: foes that fled pay nothing ----------
var _battleEnd = battleEnd;
battleEnd = function (won, ran) {
  remember();
  var fled = B.foes.filter(function (f) { return f.fled && !f.spawn; }).map(function (f) { return f.i; });
  B.sealed = B.sealed.filter(function (i) { return B.foes[i] && !B.foes[i].spawn; });
  var orig = gcall;
  gcall = function (action, args) { if (action === "end") args.fled = fled; return orig(action, args); };
  try { _battleEnd(won, ran); } finally { gcall = orig; }
  var all = B.foes.filter(function (f) { return !f.spawn; });
  if (won && fled.length && fled.length === all.length) {
    var box = $("bresult").firstElementChild; box.querySelector("h3").textContent = "It got away!";
  }
};
// seal: not on monsters that split off or were called in
var _sealTry = sealTry;
sealTry = function (f) { if (f.spawn) { blog("That one has no true form to seal"); return; } _sealTry(f); };

// ---------- the bestiary (like a Pokedex) ----------
function bestiary(b, st) {
  var mons = gcat().monsters, dex = st.hero.dex || {}, ids = Object.keys(mons);
  var order = {wild: 0, town: 1, spirit: 2, sea: 3, boss: 4};
  ids.sort(function (a, c) { return (order[mons[a].area] - order[mons[c].area]) || (mons[a].region ? 1 : 0) - (mons[c].region ? 1 : 0) || mons[a].name.localeCompare(mons[c].name); });
  var seen = ids.filter(function (k) { return dex[k]; }).length;
  b.append(el("h2", "", "Bestiary (" + seen + " of " + ids.length + ")"));
  b.append(el("p", "sub", "Every monster you meet is listed here. Beat one 3 times to learn its weak spots."));
  var grid = el("div", "tiles dex");
  ids.forEach(function (k) {
    var m = mons[k], d = dex[k], t = el("div", "tile" + (d ? "" : " unseen"));
    var cv = window.monsterCard ? monsterCard(k, 0, 64) : monsterCanvas(k, 0); if (!window.monsterCard) cv.style.cssText = "width:56px;height:56px;image-rendering:pixelated"; if (!d) cv.style.filter = "brightness(0) opacity(.5)";
    t.append(cv, el("b", "", d ? m.name : "???"), el("span", "pr", d ? (d.won || 0) + " beaten" : m.region ? "Legend" : m.area));
    if (d) t.onclick = function () { dexCard(k, m, d); };
    grid.append(t);
  });
  b.append(grid);
}
function dexCard(k, m, d) {
  var box = el("div", "dexcard"), inner = el("div", "gcard");
  var cv = window.monsterCard ? monsterCard(k, 0, 150) : monsterLive(k, 0, 44); cv.style.margin = "0 auto"; if (!window.monsterCard) cv.style.imageRendering = "pixelated";
  var tr = TRAITS[k] || {}, abil = (abilities(k) || []).map(function (a) { return a[0]; });
  inner.append(cv, el("h3", "", m.name), el("small", "", ({wild: "Wild lands", town: "Towns", spirit: "Spirit places", sea: "By the sea", boss: "Boss"})[m.area] + (m.region ? " · only in its homeland" : "")),
    el("p", "", "Moves: " + (abil.join(", ") || "Attack")),
    el("p", "", Object.keys(tr).filter(function (t) { return TRAIT_TEXT[t]; }).map(function (t) { return TRAIT_TEXT[t]; }).join(" · ") || "No special tricks"),
    el("p", "", (d.won || 0) >= 3 ? "Weak to: " + m.weak.join(", ") : "Weak spots: beat it " + (3 - (d.won || 0)) + " more times"));
  var ok = btn("Close", function () { box.remove(); }); ok.className = "gbig"; inner.append(ok);
  box.append(inner); box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box);
}

var _guildTab = guildTab;
guildTab = function (b, st) { _guildTab(b, st); bestiary(b, st); };

// ---------- v0.14: evolved spells, a signature effect for every skill, battle items, mastery ----------
var EVO_NAME = {fire: "Fira", ice: "Blizzara", thunder: "Thundara", heal: "Cura", light: "Radiance", slash: "Crescent Slash", cleave: "Earthsplitter",
  pierce: "Skewer", guard: "Fortress", focus: "Clarity", swift: "Flash Strike", steal: "Plunder", rain: "Storm of Arrows", venom: "Plague Edge",
  bless: "Benediction", revive: "Arise", fireball: "Meteor Ball", blizzard: "Diamond Storm", bolt: "Judgment Bolt", gale: "Cyclone", holy: "Holy Star",
  shadow: "Oblivion", drain: "Soul Feast", cure: "Curaga", haste: "Hastega", barrier: "Aegis", purify: "Sanctify"};
/** A skill as you use it: its evolved form when you have evolved it (stronger, renamed, a bigger effect). */
function skillOf(id) {
  var x = Object.assign({id: id}, gcat().skills[id] || {});
  var ev = (G.st && G.st.hero && G.st.hero.evolved) || [];
  if (ev.indexOf(id) >= 0) {
    x.evo = true; x.name = EVO_NAME[id] || x.name + " II";
    if (x.pow) x.pow = Math.round(x.pow * 1.5 * 100) / 100;
    if (x.kind === "buff") x.pow = Math.round((1 + (x.pow - 1) * 1.6) * 100) / 100;
    if (x.ch) x.ch = Math.min(1, x.ch + .2);
  }
  return x;
}
// each skill's own look: [effect, size, options], played on its first target
var SKILL_FX = {
  slash: [["slash", 150]], cleave: [["slash", 170, {rot: 40}], ["earth", 120, {delay: 120}]], pierce: [["hit", 130], ["bighit", 110, {delay: 100}]],
  swift: [["slash", 100], ["slash", 100, {delay: 90, flip: 1}], ["slash", 100, {delay: 180}]], steal: [["puff", 100]], venom: [["toxic", 110], ["poison", 110, {delay: 80}]],
  rain: [["hit", 80, {dx: -30}], ["hit", 80, {dx: 30, delay: 80}], ["hit", 80, {delay: 160}]], guard: [["shield", 120]], focus: [["magic", 110]],
  fire: [["fire", 120]], ice: [["ice", 120]], thunder: [["thunder", 130]], heal: [["heal", 110]], light: [["sun", 110]], bless: [["bloom", 130]], revive: [["ring", 150]],
  fireball: [["fireball", 130], ["boom", 140, {delay: 200}]], blizzard: [["ice", 140], ["frost", 120, {delay: 120}]], bolt: [["bolt", 130], ["thunder", 150, {delay: 80}]],
  gale: [["wind", 150], ["vortex", 120, {delay: 100}]], holy: [["light", 160], ["ring", 130, {delay: 150}]], shadow: [["phantom", 150], ["dark", 130, {delay: 100}]],
  drain: [["dark", 120], ["blood", 90, {delay: 150}]], cure: [["heal", 140], ["bloom", 110, {delay: 100}]], haste: [["vortex", 110]], barrier: [["shield", 130]], purify: [["bloom", 130]],
  t_wall: [["shield", 140]], t_unbreak: [["shield", 150], ["charge", 130, {delay: 100}]], t_reckless: [["slash", 170], ["bighit", 140, {delay: 120}]],
  t_rampage: [["ultimate", 140]], t_breaker: [["bighit", 130], ["hit", 110, {delay: 100}]], t_blades: [["ultimate", 160]],
  t_flamewall: [["flameslash", 140]], t_inferno: [["magma", 160], ["boom", 150, {delay: 200}]], t_frostlance: [["frost", 120], ["ice", 100, {delay: 90}]],
  t_zero: [["frost", 150], ["ice", 150, {delay: 150}]], t_chain: [["bolt", 120], ["thunder", 120, {delay: 90}]], t_tempest: [["wind", 160], ["thunder", 140, {delay: 150}]],
  t_backstab: [["slash", 120], ["blood", 80, {delay: 100}]], t_deathmark: [["phantom", 140], ["toxic", 110, {delay: 120}]], t_piercer: [["hit", 120], ["bighit", 120, {delay: 90}]],
  t_arrowstorm: [["hit", 90, {dx: -30}], ["hit", 90, {dx: 30, delay: 70}], ["hit", 90, {delay: 140}], ["bighit", 100, {delay: 210}]], t_mug: [["puff", 110], ["slash", 90]],
  t_smokescreen: [["smoke", 150]], t_regen: [["heal", 120]], t_holynova: [["nova", 170]], t_smite: [["light", 130], ["hit", 110, {delay: 100}]],
  t_judgment: [["sun", 160], ["bighit", 130, {delay: 150}]], t_blessmag: [["buff", 120]], t_resurrect: [["ring", 160]],
  c_holyblade: [["slash", 150], ["light", 150, {delay: 100}]], c_dragonjump: [["bighit", 160], ["earth", 140, {delay: 100}]], c_ultima: [["nova", 180], ["boom", 160, {delay: 200}]],
  c_dualcast: [["fire", 130], ["ice", 130, {delay: 120}]], c_shadowclone: [["phantom", 140], ["slash", 100, {delay: 100}]], c_headshot: [["hit", 140], ["bighit", 150, {delay: 90}]],
  c_saintlight: [["ring", 170], ["heal", 140, {delay: 120}]], c_chakra: [["hit", 120], ["hit", 120, {delay: 120}], ["stars", 100, {delay: 240}]]};
function skillFx(u, x, t) {
  var list = SKILL_FX[x.id]; if (!list || !t) return;
  var host = spriteOf(t), k = x.evo ? 1.3 : 1;
  list.forEach(function (f) { var o = Object.assign({}, f[2] || {}); o.size = Math.round(f[1] * k); fxPlay(host, f[0], o); });
  if (x.evo) { fxPlay(host, "sun", {size: 170, delay: 60, blend: "screen"}); fxOn(u, "charge", {size: 120}); }
}
var _doAction14 = doAction;
doAction = function (u, x, targets, boost) {
  if (x.id && u.side !== "foe") {
    B.casts = B.casts || {}; if (u === B.party[0]) B.casts[x.id] = (B.casts[x.id] || 0) + 1;
    skillFx(u, x, targets[0]);
  }
  // skills from the tree that hit at random, cast two elements or only bring a status: the general effect runner does those
  if (x.to === "rnd" || (x.type && x.type.indexOf(",") >= 0) || x.kind === "status") {
    boost = boost || 0;
    if (boost) { u.bp -= boost; u.boosted = true; }
    if (x.sp) u.sp -= x.sp;
    if (x.kind !== "status" && stOf(u).silence && x.kind === "magic") { blog(u.name + " is silenced and cannot cast!"); return; }
    runEffect(u, {name: x.name, kind: x.kind, type: x.type || "weapon", pow: (x.pow || 1) * (1 + boost * .7), hits: x.hits, to: x.to, st: x.st, ch: x.ch, shield: x.brk},
      x.to === "rnd" || x.to === "all" ? null : targets);
    return;
  }
  _doAction14(u, x, targets, boost);
  if (x.brk || x.st) targets.forEach(function (t) {
    if (t.hp <= 0) return;
    if (x.brk) { var br = []; breakShield(u, t, x.brk, br); }
    if (x.st) addSt(t, x.st, x.ch);
  });
};
// items in battle: bombs and crystals hurt, tonics boost, a Smoke Bomb always escapes, a Megalixir heals everyone
var _bAct14 = bAct;
bAct = function (targets) {
  var x = B.pick, u = B.now;
  if (x && x.item && (x.dmg || x.buff || x.escape || x.all)) {
    B.used[x.item] = (B.used[x.item] || 0) + 1; B.menu = null;
    anim(u, "cast", 500);
    if (x.escape) { blog(u.name + " throws a Smoke Bomb!"); fxOn(u, "smoke", {size: 150}); bdraw(); return setTimeout(function () { battleEnd(false, true); }, 700); }
    if (x.all) { bAlive(B.party).forEach(function (t) { t.hp = t.mhp; t.sp = t.msp; floatNum(t, t.mhp, "heal"); fxOn(t, "ring"); }); }
    if (x.buff) targets.forEach(function (t) { t.buff[x.buff] = [x.pow || 1.5, 3]; fxOn(t, "buff"); });
    if (x.dmg) targets.forEach(function (t, i) {
      var weak = t.weak && t.weak.indexOf(x.type) >= 0;
      hitFx(t, x.type, i * 120, u);
      hurt(u, t, x.dmg * (weak ? 1.5 : 1), {magic: true, types: [x.type], weak: weak});
      if (weak) { t.known[x.type] = true; breakShield(u, t, 1, []); }
    });
    blog(u.name + " uses " + x.name); bdraw(); return setTimeout(nextTurn, 800);
  }
  _bAct14(targets);
};
// spells used count toward evolving them (Hero.java takes up to 10 a battle)
var _battleEnd14 = battleEnd;
battleEnd = function (won, ran) {
  var orig = gcall, casts = B.casts || {};
  gcall = function (action, args) { if (action === "end") args.casts = casts; return orig(action, args); };
  try { _battleEnd14(won, ran); } finally { gcall = orig; }
};
// ascended adventurers: a new title and a stronger ultimate
var ASC_TITLE = {brom: "Brom the Paladin", lira: "Lira Windrunner", sela: "Sela the Archsage", tomas: "Saint Tomas", kaya: "Kaya the Dragoon", mira: "Mira Nightshade",
  garran: "Garran the Bulwark", oswin: "Oswin the Timeless", ilse: "Ilse the Alchemist", pip: "Pip the Harvest Lord", hob: "Hob the Engineer",
  aveline: "Queen Aveline", morwen: "Morwen the Frost Empress", cedric: "Cedric the Blademaster", rosalind: "Rosalind the Songbird"};
var _battleStart14 = battleStart;
battleStart = function (fight) {
  _battleStart14(fight);
  bdraw(); // ascended adventurers already carry their titles (allyUnit)
};
var _runEffect14 = runEffect;
runEffect = function (u, e, targets, partner) {
  if (u.asc && rec(u) && e === rec(u).ult) e = Object.assign({}, e, {pow: (e.pow || 1) * 1.5, name: e.name + " II"});
  return _runEffect14(u, e, targets, partner);
};

// ---------- fast forward: battles at 1x, 2x or 3x (remembered) ----------
// Every pause in a battle is a setTimeout, so while a battle runs they are all shortened; effect frames too.
var FF = 1;
try { FF = +localStorage.getItem("rpgSpeed") || 1; } catch (e) {}
(function () {
  var st0 = window.setTimeout.bind(window);
  window.setTimeout = function (f, ms) {
    var on = window.B && !B.over && !$("battle").hidden, k = on && FF > 1 ? FF : 1;
    // v0.43: shorter pauses between turns (PACE), and a tap on the field speeds up everyone else's turns (BTURBO)
    if (on) { if (f === window.nextTurn || f === window.planNext) ms = (ms || 0) * (window.PACE || 1); k *= window.BTURBO || 1; }
    var rest = [].slice.call(arguments, 2);
    return st0.apply(null, [f, (ms || 0) / k].concat(rest));
  };
})();
var _fxPlay14 = fxPlay;
fxPlay = function (host, name, o) {
  o = Object.assign({}, o || {});
  if (window.B && (FF > 1 || (window.BTURBO || 1) > 1)) o.ms = (o.ms || 55) / (FF * (window.BTURBO || 1));
  return _fxPlay14(host, name, o);
};
function ffButton() {
  var b = $("bspeed");
  if (!b) {
    b = document.createElement("button"); b.id = "bspeed"; b.setAttribute("aria-label", "Battle speed");
    b.onclick = function () { FF = FF >= 3 ? 1 : FF + 1; try { localStorage.setItem("rpgSpeed", FF); } catch (e) {} ffButton(); };
    $("battle").append(b);
  }
  b.replaceChildren(ico("full", 16), document.createTextNode(" " + FF + "x"));
  b.classList.toggle("on", FF > 1);
  $("battle").classList.toggle("ff", FF > 1);
}
var _battleStartFF = battleStart;
battleStart = function (fight) { _battleStartFF(fight); ffButton(); };

// v0.29b: the Run button already sits at the top of the battle, so the menu does not repeat it
var _cmdsCompact = cmds;
cmds = function () {
  _cmdsCompact.apply(this, arguments);
  [].forEach.call(document.querySelectorAll("#cmds > button"), function (b) { if (/^\s*Run\s*$/i.test(b.textContent) && $("bquit") && !$("bquit").hidden) b.remove(); });
};
