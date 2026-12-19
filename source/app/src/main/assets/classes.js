"use strict";
/* v0.15: what makes each of the newer classes fight differently. Loaded after rpg.js, so it wraps the battle there. */
var SRW_MORE = {archer: 5, vampire: 23, tamer: 12, merchant: 7, apothecary: 14, gunner: 26, business: 9, smith: 18};
Object.assign(SRW_JOB, SRW_MORE);
Object.assign(ICO, {gun: [478, "#d6dde4"], whip: [45, "#c08a4a"]});
if (typeof ARM_T !== "undefined") Object.assign(ARM_T, {gun: 478, whip: 45});
Object.assign(JOB_LIMIT, {
  archer: {name: "Starfall Barrage", kind: "hit", type: "bow", pow: .7, hits: 8, to: "rnd", fx: "stars"},
  vampire: {name: "Crimson Night", kind: "magic", type: "dark", pow: 1.4, to: "all", drain: true, fx: "blood"},
  tamer: {name: "Wild Hunt", kind: "hit", type: "whip", pow: 1.2, to: "all", st: "stun", ch: .5, fx: "bighit"},
  merchant: {name: "Golden Avalanche", kind: "hit", type: "coin", pow: .8, hits: 6, to: "rnd", steal: 6, fx: "sun"},
  apothecary: {name: "Elixir of Life", kind: "revive", full: true, to: "party", fx: "heal"},
  gunner: {name: "Bullet Hell", kind: "hit", type: "gun", pow: .55, hits: 10, to: "rnd", fx: "xboom"},
  business: {name: "Hostile Acquisition", kind: "hit", type: "fist", pow: 1.3, to: "all", st: "charm", ch: .4, fx: "magic"},
  smith: {name: "Forge of Ages", kind: "hit", type: "axe", pow: 2.4, to: "one", brk: 4, fx: "bighit"}});
function isNight() { var h = new Date().getHours(); return h >= 19 || h < 5; }
// damage: vampires drain and grow stronger at night but fear light; gunners pierce armor
var _hurtCls = hurt;
hurt = function (src, t, d, o) {
  o = o || {};
  var types = o.types || [];
  if (src && src.job === "vampire" && isNight()) d *= 1.15;
  if (t && t.job === "vampire" && types.indexOf("light") >= 0) d *= 1.5;
  if (src && src.job === "gunner" && o.phys) d *= 1.15;
  var dealt = _hurtCls(src, t, d, o);
  if (src && src.job === "vampire" && dealt > 0 && src.hp > 0) src.hp = Math.min(src.mhp, src.hp + Math.round(dealt * .2));
  return dealt;
};
// the apothecary makes items stronger, like Granny Ilse
var _hasPassiveCls = hasPassive;
hasPassive = function (p) { return _hasPassiveCls(p) || (p === "herbalist" && B && B.party[0] && B.party[0].job === "apothecary"); };
// archers act first; tamers' pets hit harder
var _battleStartCls = battleStart;
battleStart = function (fight) {
  _battleStartCls(fight);
  var hero = B.party[0];
  if (hero.job === "archer") hero.spd += 30;
  if (hero.job === "tamer") B.party.forEach(function (u) { if (u.pet || u.mon) ["atk", "mag", "def", "mdef"].forEach(function (k) { u[k] = Math.round(u[k] * 1.3); }), u.mhp = u.hp = Math.round(u.mhp * 1.3); });
  bdraw();
};
// coins as a weapon: an icon for skills of that type
if (!ICO.coin) ICO.coin = [188, null];

// ---------- more monsters: night ones, day ones, and a few tough new faces ----------
Object.assign(MON_T, {nightmare: 371, wraithlord: 318, sunbird: 369, golemite: 324, sandworm: 420, seahorse: 420, mushroom: 101, vampbat: 418, bandking: 470, icewolf: 374});
Object.assign(MONSTER_LOOK, {
  nightmare: ["beast", {A: "#1a1028", B: "#7a2fd6", E: "#ff3b30", W: "#c9b8ff"}], wraithlord: ["ghost", {A: "#3a2a5a", B: "#9a7ad6", E: "#7dfcff", W: "#e0d6f0"}],
  sunbird: ["winged", {A: "#ffb020", B: "#ff5a1f", E: "#ffffff", W: "#fff1c2"}], golemite: ["humanoid", {A: "#7a6f66", B: "#4a433d", E: "#ffd23f", W: "#b3aaa1"}],
  sandworm: ["serpent", {A: "#c9a05a", B: "#8a6a3a", E: "#ff3b30", W: "#f0dcb0"}], seahorse: ["serpent", {A: "#2a8fd6", B: "#fff36b", E: "#ffffff", W: "#cfe9ff"}],
  mushroom: ["tree", {A: "#d0402a", B: "#f5ead6", E: "#2a1a1a", W: "#fff1e0"}], vampbat: ["winged", {A: "#3a1a2a", B: "#c0392b", E: "#ff3b30", W: "#e0c0c8"}],
  bandking: ["humanoid", {A: "#5a3a2a", B: "#ffd23f", E: "#ff3b30", W: "#e9c7a0"}], icewolf: ["beast", {A: "#cfe9ff", B: "#6fa8d6", E: "#2a7bd6", W: "#ffffff"}]});
Object.assign(ABIL_OWN, {
  nightmare: [["Dream Eater", "drain", null, 1.4], ["Night Terror", "magic", "dark", 1.1, "all"]], wraithlord: [["Soul Rend", "magic", "dark", 1.6], ["Wail of the Dead", "magic", "dark", 1.0, "all"]],
  sunbird: [["Solar Flare", "magic", "fire", 1.2, "all"], ["Sun Dive", "hit", null, 1.5]], golemite: [["Rock Slam", "hit", null, 1.8], ["Harden", "buff", "def", 1.8]],
  sandworm: [["Burrow Strike", "hit", null, 1.7], ["Sandstorm", "magic", "wind", 1.0, "all"]], seahorse: [["Water Jet", "magic", "ice", 1.4], ["Static Tail", "magic", "thunder", 1.2]],
  mushroom: [["Spore Cloud", "poison", null, 1.0], ["Bonk", "hit", null, 1.2]], vampbat: [["Blood Suck", "drain", null, 1.3], ["Screech", "magic", "dark", .8, "all"]],
  bandking: [["Plunder", "hit", null, 1.6], ["Rally Thieves", "buff", "atk", 1.5]], icewolf: [["Frost Fang", "magic", "ice", 1.4], ["Blizzard Howl", "magic", "ice", .9, "all"]]});
Object.assign(TRAITS, {vampbat: {flying: true, evade: .2}, sunbird: {flying: true}, nightmare: {evade: .2}, golemite: {counter: .2}, bandking: {thief: true}, wraithlord: {evade: .3}});

// ---------- v0.16: special enemies. Rare, they try to get away, and they pay far better than anything else ----------
Object.assign(MON_T, {cait: 373, goldmimic: 302, sagewisp: 366});
Object.assign(MONSTER_LOOK, {
  cait: ["beast", {A: "#ffcf3a", B: "#e08a1a", E: "#2a7b3a", W: "#fff6cf"}],
  goldmimic: ["crab", {A: "#c9922a", B: "#ffd23f", E: "#ff3b30", W: "#fff1c2"}],
  sagewisp: ["ghost", {A: "#7de0ff", B: "#e9fbff", E: "#2a6bd6", W: "#ffffff"}]});
Object.assign(ABIL_OWN, {
  cait: [["Lucky Swipe", "hit", null, 1.0], ["Pilfer", "steal", null, 0]],
  goldmimic: [["Chomp", "hit", null, 1.6], ["Golden Glare", "status", null, 0, null, {st: "stun", ch: .3}]],
  sagewisp: [["Mind Spark", "magic", "light", 1.2], ["Fade", "buff", "def", 1.6]]});
Object.assign(TRAITS, {cait: {flee: .4, evade: .3}, goldmimic: {ambush: true, counter: .2}, sagewisp: {flee: .3, evade: .25}});
