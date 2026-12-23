"use strict";
/* Passive skills: learned at the end of every skill tree path, and one gift for each ascended class. They work on their own in battle. */
var PASSIVE_TEXT = {
  secondwind: "Once per battle: below 25% HP, restores 30% HP.",
  counter: "20% chance to counter physical attacks.",
  firststrike: "SPD +25 in round 1. Usually acts first.",
  keen: "Critical rate +10% (crits deal double damage).",
  echo: "12% chance for spells to strike twice.",
  leech: "Absorbs 6% of damage dealt as HP.",
  thorns: "Reflects 15% of physical damage taken.",
  nimble: "Evasion up (DEX +6 in battle).",
  momentum: "Begin each battle with +1 BP.",
  resolve: "40% chance to dispel an ailment at turn start.",
  executioner: "Deals +30% damage to foes below 30% HP.",
  guardian: "While standing: allies take 10% less damage.",
  manaflow: "Restores 5% SP at turn start.",
  elemental: "Fire, Ice, Thunder, Wind, Light and Dark damage +15%.",
  laststand: "Class Trait: once per battle, survive a lethal hit with 1 HP.",
  doubleturn: "Class Trait: 10% chance each round to act twice.",
  aura: "Class Trait: while standing, all allies deal +10% damage.",
  sanctuary: "Class Trait: all allies restore 5% HP each round."};
var PASSIVE_NAME = {laststand: "Last Stand", doubleturn: "Double Turn", aura: "Battle Aura", sanctuary: "Sanctuary"};
function passiveName(p) { return PASSIVE_NAME[p] || (gcat().passives || {})[p] || p; }

// the skill tree: passive nodes say what they do
var _nodeCardP = nodeCard;
nodeCard = function (n, have, open, points) {
  if (!n.passive) return _nodeCardP(n, have, open, points);
  _nodeCardP(Object.assign({}, n, {bonus: {}}), have, open, points);
  var cards = document.querySelectorAll(".dexcard"), inner = cards.length && cards[cards.length - 1].querySelector(".gcard");
  if (inner) { var p = inner.querySelector("p"); if (p) p.textContent = "Passive: " + PASSIVE_TEXT[n.passive]; }
};
// the class picker and the Skills tab name the class gift
var _skillsTabP = skillsTab;
skillsTab = function (b, st) {
  _skillsTabP(b, st);
  (gcat().classes[st.hero.job] || []).forEach(function (c) {
    [].forEach.call(b.querySelectorAll(".classpick"), function (x) {
      if (x.querySelector("b") && x.querySelector("b").textContent === c.name && c.passive && !x.dataset.gift) { x.dataset.gift = 1; x.querySelector("small").textContent += " · Trait: " + passiveName(c.passive); }
    });
  });
  var ps = (st.stats && st.stats.passives) || [];
  if (ps.length) {
    var card = el("div", "gcard"); card.append(el("b", "", "Active Passives"));
    ps.forEach(function (p) { card.append(el("small", "", passiveName(p) + ": " + PASSIVE_TEXT[p])); });
    var tree = b.querySelector(".tree"); if (tree) b.insertBefore(card, tree); else b.append(card);
  }
};

// ---------- in battle ----------
function hasP(u, p) { return !!(u && u.pas && u.pas[p]); }
var _battleStartP = battleStart;
battleStart = function (fight) {
  _battleStartP(fight);
  var hero = B && B.party[0]; if (!hero) return;
  hero.pas = {}; ((G.st.stats && G.st.stats.passives) || []).forEach(function (p) { hero.pas[p] = true; });
  if (hasP(hero, "momentum")) hero.bp = Math.min(6, hero.bp + 1);
  if (hasP(hero, "nimble")) hero.dex = (hero.dex || 0) + 6;
  if (hasP(hero, "firststrike")) { hero.spd += 25; hero.fsBoost = true; }
  bdraw();
};
var _hurtP = hurt;
hurt = function (src, t, d, o) {
  o = o || {};
  var types = o.types || [], party = B ? B.party : [];
  if (src && src.side !== "foe") {
    if (hasP(src, "keen") && o.phys && Math.random() < .1) { d *= 2; floatTxt(t, "Critical!", "#ffd23f"); }
    if (hasP(src, "executioner") && t && t.hp < t.mhp * .3) d *= 1.3;
    if (hasP(src, "elemental") && types.some(function (x) { return ["fire", "ice", "thunder", "wind", "light", "dark"].indexOf(x) >= 0; })) d *= 1.15;
    if (party.some(function (p) { return p.hp > 0 && hasP(p, "aura"); })) d *= 1.1;
  }
  if (t && t.side !== "foe" && src && src.side === "foe") {
    if (party.some(function (p) { return p !== t && p.hp > 0 && hasP(p, "guardian"); })) d *= .9;
    if (hasP(t, "laststand") && !t.lastStood && d >= t.hp && t.hp > 1) { t.lastStood = true; d = t.hp - 1; setTimeout(function () { floatTxt(t, "Last stand!", "#ffd23f"); }, 200); }
  }
  var dealt = _hurtP(src, t, d, o);
  if (!t || !src || src === t || dealt <= 0) return dealt;
  if (hasP(src, "leech") && src.hp > 0) src.hp = Math.min(src.mhp, src.hp + Math.max(1, Math.round(dealt * .06)));
  if (hasP(t, "thorns") && o.phys && !o.thorns && src.hp > 0 && src.side !== t.side) _hurtP(t, src, dealt * .15, {thorns: true, types: ["dark"]});
  if (hasP(t, "counter") && o.phys && !o.counter && !o.thorns && t.hp > 0 && src.hp > 0 && src.side !== t.side && Math.random() < .2) {
    floatTxt(t, "Riposte", "#ffd23f");
    hurt(t, src, bStat(t, "atk") * 100 / (100 + bStat(src, "def") * 4) * .8, {phys: true, counter: true, types: [t.wtype || "sword"]});
  }
  if (hasP(src, "echo") && o.magic && !o.echo && t.hp > 0 && Math.random() < .12) { floatTxt(t, "Echo!", "#b9a8ff"); hurt(src, t, d * .6, Object.assign({}, o, {echo: true})); }
  if (hasP(t, "secondwind") && !t.windUsed && t.hp > 0 && t.hp < t.mhp * .25) { t.windUsed = true; var g = Math.round(t.mhp * .3); t.hp = Math.min(t.mhp, t.hp + g); floatNum(t, g, "heal"); blog(t.name + " catches a second wind!"); }
  return dealt;
};
var _nextTurnP = nextTurn;
nextTurn = function () {
  var u = B && B.queue && B.queue[0];
  if (u && u.hp > 0 && u.side !== "foe") {
    if (hasP(u, "manaflow")) u.sp = Math.min(u.msp, u.sp + Math.max(1, Math.round(u.msp * .05 * (u.manaflowM || 1))));
    if (hasP(u, "resolve") && Math.random() < .4) { var s = stOf(u), bad = ["sleep", "stun", "freeze", "poison", "burn", "blind", "silence", "charm", "slow"].filter(function (k) { return s[k]; }); if (bad.length) { delete s[bad[0]]; floatTxt(u, "Resolve", "#8ec8ff"); } }
    if (u.fsBoost && B.round >= 2) { u.spd -= 25; u.fsBoost = false; }
  }
  return _nextTurnP();
};
var _nextRoundP = nextRound;
nextRound = function () {
  var party = B ? B.party : [];
  if (B && !B.over) {
    if (party.some(function (p) { return p.hp > 0 && hasP(p, "sanctuary"); })) party.forEach(function (p) { if (p.hp > 0) { var g = Math.round(p.mhp * .05); p.hp = Math.min(p.mhp, p.hp + g); } });
  }
  var r = _nextRoundP();
  if (B && !B.over) party.forEach(function (p) { if (p.hp > 0 && hasP(p, "doubleturn") && Math.random() < .1 && B.queue) { B.queue.push(p); floatTxt(p, "Double turn!", "#ffd23f"); } });
  return r;
};
