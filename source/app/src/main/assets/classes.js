"use strict";
/* v0.15: what makes each of the newer classes fight differently. Loaded after rpg.js, so it wraps the battle there. */
var SRW_MORE = {archer: 5, vampire: 23, tamer: 12, merchant: 7, apothecary: 14, gunner: 26, business: 9, smith: 18,
  guardian: 4, cartographer: 6, wayfarer: 8, stargazer: 10, geomancer: 11, chronomancer: 13, hermit: 15, pilgrim: 16, bard: 17}; // v0.45 Wave 2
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
  smith: {name: "Forge of Ages", kind: "hit", type: "axe", pow: 2.4, to: "one", brk: 4, fx: "bighit"},
  // v0.45 Wave 2
  guardian: {name: "Unbreakable", kind: "revive", to: "party", buff: {def: 1.5, mdef: 1.4}, fx: "ring"},
  cartographer: {name: "World Reader", kind: "hit", type: "bow", pow: .7, hits: 7, to: "rnd", reveal: true, fx: "stars"},
  wayfarer: {name: "Endless Road", kind: "hit", type: "spear", pow: 1.5, to: "all", fx: "bighit"},
  stargazer: {name: "Celestial Mind", kind: "magic", type: "light", pow: 1.4, to: "all", st: "blind", ch: .4, fx: "stars"},
  geomancer: {name: "World Shaper's Will", kind: "magic", type: "earth", pow: 1.6, to: "all", st: "stun", ch: .3, fx: "bighit"},
  chronomancer: {name: "Timeless Body", kind: "magic", type: "dark", pow: 1.3, to: "all", st: "slow", ch: .6, fx: "magic"},
  hermit: {name: "Mountain Heart", kind: "hit", type: "fist", pow: 3, to: "one", fx: "bighit"},
  pilgrim: {name: "Eternal Path", kind: "revive", full: true, to: "party", fx: "heal"},
  bard: {name: "Golden Voice", kind: "hit", type: "wind", pow: .6, hits: 6, to: "rnd", st: "sleep", ch: .3, fx: "magic"}});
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

// ---------- v0.18: folk tales and fairy tales from around the world ----------
Object.assign(MONSTER_LOOK, {
  bigbadwolf: ["beast", {A: "#5a5f6a", B: "#2f333a", E: "#ffd23f", W: "#e8e8e8"}], candywitch: ["humanoid", {A: "#ff7ab8", B: "#7a2f6a", E: "#3aff8a", W: "#ffe0f0"}],
  beanstalk: ["humanoid", {A: "#c9a36a", B: "#3f7a2f", E: "#2a1a0a", W: "#f0dcb0"}], thornbriar: ["tree", {A: "#3f6a2f", B: "#a0304a", E: "#ff5a7a", W: "#c9e0a0"}],
  frogprince: ["blob", {A: "#4fbf4a", B: "#ffd23f", E: "#1a2a10", W: "#e0ffd0"}], redcap: ["humanoid", {A: "#b3261e", B: "#5a3a2a", E: "#ffd23f", W: "#e0c0a0"}],
  snowguard: ["humanoid", {A: "#e9f6ff", B: "#6fa8d6", E: "#2a7bd6", W: "#ffffff"}], sigbin: ["beast", {A: "#2a1a2a", B: "#6a3a5a", E: "#ff3b30", W: "#c0a0b0"}],
  jorogumo: ["crab", {A: "#3a1a2a", B: "#d6407a", E: "#ffd23f", W: "#f0c0d0"}], bulgasari: ["beast", {A: "#7a7f86", B: "#3f444a", E: "#ff8a1f", W: "#c9ced4"}],
  vetala: ["ghost", {A: "#4a5a3a", B: "#9ab07a", E: "#ff3b30", W: "#e0f0c0"}], blackshuck: ["beast", {A: "#141418", B: "#2a2a30", E: "#ff3b30", W: "#5a5a66"}],
  erlking: ["ghost", {A: "#2a3a2a", B: "#7a9a6a", E: "#ffe27a", W: "#d0e0c0"}], jackalope: ["beast", {A: "#c9a06a", B: "#8a6a3a", E: "#1a1a1a", W: "#f5e6c8"}],
  nahual: ["beast", {A: "#c08a2a", B: "#2a1a0a", E: "#3aff8a", W: "#f0d090"}], koschei: ["ghost", {A: "#1a1a24", B: "#ffd23f", E: "#7dfcff", W: "#e0e0e0"}],
  saci: ["humanoid", {A: "#5a3a2a", B: "#d0302a", E: "#ffd23f", W: "#d9b38c"}], dropbear: ["beast", {A: "#8a8f96", B: "#4a4f56", E: "#ff3b30", W: "#d0d4d8"}],
  gevaudan: ["beast", {A: "#7a4a2a", B: "#3a2010", E: "#ff3b30", W: "#c9a07a"}], mada: ["ghost", {A: "#2a5a6a", B: "#7ac0d0", E: "#e0ffff", W: "#c0f0ff"}],
  thuongluong: ["serpent", {A: "#2a6a4a", B: "#7ad6a0", E: "#ffd23f", W: "#d0ffe0"}], orangminyak: ["humanoid", {A: "#1a1a1a", B: "#3a3a3a", E: "#ff3b30", W: "#5a5a5a"}],
  toyol: ["blob", {A: "#6a8a3a", B: "#3a5a1a", E: "#ff3b30", W: "#c0e0a0"}], taniwha: ["dragon", {A: "#1a4a6a", B: "#4fa0c0", E: "#ffd23f", W: "#c0e8ff"}],
  patupaiarehe: ["humanoid", {A: "#f0e0c0", B: "#c0a060", E: "#2a7bd6", W: "#ffffff"}], tokoloshe: ["humanoid", {A: "#3a2a1a", B: "#6a4a2a", E: "#ffd23f", W: "#a08060"}],
  inkanyamba: ["serpent", {A: "#3a3a6a", B: "#8a7ad6", E: "#ff3b30", W: "#d0c8ff"}], anansi: ["crab", {A: "#2a1a0a", B: "#ffb020", E: "#ffffff", W: "#f0d090"}],
  sasabonsam: ["winged", {A: "#3a1a1a", B: "#8a3a2a", E: "#ff3b30", W: "#d0a090"}], amaru: ["serpent", {A: "#ffd23f", B: "#2a8a5a", E: "#ff3b30", W: "#fff6c0"}],
  leshy: ["tree", {A: "#4a6a2a", B: "#7a5a2a", E: "#ffd23f", W: "#c9e0a0"}], bazyliszek: ["winged", {A: "#5a8a3a", B: "#ffd23f", E: "#ff3b30", W: "#e0f0c0"}],
  monaciello: ["humanoid", {A: "#5a3a2a", B: "#d0302a", E: "#1a1a1a", W: "#e0c0a0"}], orco: ["humanoid", {A: "#6a7a5a", B: "#3a4a2a", E: "#ff3b30", W: "#b0c0a0"}],
  elcoco: ["ghost", {A: "#1a1a2a", B: "#4a4a6a", E: "#ffd23f", W: "#8a8aa0"}], cuelebre: ["dragon", {A: "#3a7a4a", B: "#ffd23f", E: "#ff3b30", W: "#d0f0c0"}],
  yulecat: ["beast", {A: "#1a1a24", B: "#e9f6ff", E: "#ffd23f", W: "#ffffff"}], nykur: ["beast", {A: "#6a8aa0", B: "#2a4a6a", E: "#e0ffff", W: "#d0e8f0"}],
  ogopogo: ["serpent", {A: "#2a6a3a", B: "#a0d06a", E: "#ffd23f", W: "#e0ffd0"}]});
Object.assign(ABIL_OWN, {
  bigbadwolf: [["Huff and Puff", "magic", "wind", 1.1, "all"], ["Big Teeth", "hit", null, 1.6]],
  candywitch: [["Candy Curse", "status", null, 0, null, {st: "sleep", ch: .4}], ["Oven Blast", "magic", "fire", 1.3]],
  beanstalk: [["Fee-Fi-Fo-Stomp", "hit", null, 1.2, "all"], ["Club Smash", "hit", null, 1.9]],
  thornbriar: [["Hundred-Year Sleep", "status", null, 0, "all", {st: "sleep", ch: .3}], ["Thorns", "hit", null, 1.2]],
  frogprince: [["Tongue Lash", "hit", null, 1.2], ["Royal Croak", "status", null, 0, null, {st: "stun", ch: .35}]],
  redcap: [["Iron Boots", "hit", null, 1.5], ["Bloody Cap", "drain", null, 1.2]],
  snowguard: [["Ice Mirror", "magic", "ice", 1.3], ["Frozen Heart", "status", null, 0, null, {st: "freeze", ch: .3}]],
  koschei: [["Deathless", "buff", "def", 1.8], ["Soul Needle", "magic", "dark", 1.7]],
  yulecat: [["New-Clothes Check", "hit", null, 1.6], ["Winter Pounce", "magic", "ice", 1.2]],
  anansi: [["Web of Tales", "status", null, 0, "all", {st: "slow", ch: .5}], ["Trick", "steal", null, 0]],
  jackalope: [["Antler Hop", "hit", null, 1.1], ["Mimic Voice", "status", null, 0, null, {st: "blind", ch: .4}]],
  dropbear: [["Drop!", "hit", null, 2.0], ["Cuddle", "hit", null, .8]]});
Object.assign(TRAITS, {jackalope: {evade: .3, flee: .2}, koschei: {revive: true}, erlking: {evade: .3}, mada: {evade: .25}, saci: {thief: true, evade: .25},
  dropbear: {ambush: true}, anansi: {thief: true}, sasabonsam: {flying: true}, bazyliszek: {flying: true}, monaciello: {thief: true}, nykur: {counter: .2}});
