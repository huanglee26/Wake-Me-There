"use strict";
/* Hold a skill to read what it does: in battle, in the skill tree and in the Skills tab.
   A short tap still uses or opens it; a hold (about half a second) shows the card until you let go. */
var EL_NAME = {fire: "Fire", ice: "Ice", thunder: "Thunder", wind: "Wind", earth: "Earth", water: "Water", light: "Light", dark: "Dark",
  sword: "Sword", dagger: "Dagger", axe: "Axe", spear: "Spear", bow: "Bow", staff: "Staff", gun: "Gun", whip: "Whip", fist: "Fist", weapon: "Weapon"};
var EL_COL = {fire: "#c2410c", ice: "#0e7490", thunder: "#a16207", wind: "#15803d", earth: "#7c4a1e", water: "#1d4ed8", light: "#a16207", dark: "#5b21b6"};
var ST_DO = {poison: "loses HP each turn", burn: "takes fire damage each turn; ATK down", sleep: "skips turns until struck", freeze: "skips 1 turn",
  stun: "skips its next turn", blind: "attacks often miss", silence: "cannot cast spells", charm: "may strike its own allies", slow: "SPD down; acts less often"};
var STAT_TAG = {hp: "HP", sp: "SP", atk: "ATK", mag: "MAG", def: "DEF", mdef: "MDEF", spd: "SPD", dex: "DEX"};

/** Everything a skill does, as a short RPG skill card. */
function skillLong(x) {
  var to = {one: "one foe", all: "all foes", self: "self", ally: "one ally", party: "all allies", rnd: "random foes"}[x.to] || "one foe";
  var tags = [], lines = [];
  var kind = {hit: "Physical", magic: "Magic", heal: "Healing", buff: "Support", status: "Status", steal: "Steal", revive: "Revive", cure: "Cure"}[x.kind] || "Skill";
  tags.push({t: kind});
  String(x.type || "").split(",").forEach(function (t) { if (t && EL_NAME[t]) tags.push({t: EL_NAME[t], c: EL_COL[t]}); });
  tags.push({t: x.sp ? x.sp + " SP" : "Special"}); // a recruit's Special costs no SP
  if (x.part) tags.push({t: "75% · unbound", c: "#8a5bb0"}); // v0.45: a skill from a class you have not bound
  var pct = function (p) { return Math.round(p * 100) + "%"; };
  // v0.45: a buff can name one stat (stat + pow) or several at once (buff: {atk: 1.3, mag: 1.3})
  var buffs = function (o) { return Object.keys(o).map(function (k) { return (STAT_TAG[k] || STAT_NAME[k] || k.toUpperCase()) + " +" + pct((o[k] || 1) - 1); }).join(", "); };
  var boosted = function (p) { return [1, 2, 3].map(function (b) { return Math.round(p * (1 + b * .7) * 100) + "%"; }).join(" / "); };
  if (x.kind === "hit" || x.kind === "magic") {
    lines.push("Deals " + pct(x.pow || 1) + " " + (x.kind === "magic" ? "MAG" : "ATK") + " damage to " + to + (x.hits ? ", " + x.hits + " hits" : "") + ".");
    lines.push("Boost (1 / 2 / 3 BP): " + boosted(x.pow || 1) + (x.hits ? " per hit" : "") + ".");
    if (x.kind === "magic" && x.type && EL_NAME[x.type.split(",")[0]]) lines.push("Strikes " + x.type.split(",").map(function (t) { return EL_NAME[t]; }).join(" and ") + " weaknesses.");
  } else if (x.kind === "heal" && x.full) lines.push("Restores all HP to " + to + ".");
  else if (x.kind === "heal") { lines.push("Restores HP to " + to + ": " + pct((x.pow || 1) * 2.2) + " MAG + 10."); lines.push("Boost (1 / 2 / 3 BP): " + boosted((x.pow || 1) * 2.2) + " MAG."); }
  else if (x.kind === "buff") { lines.push("Grants " + to + " " + (x.buff && typeof x.buff === "object" ? buffs(x.buff) : (STAT_TAG[x.stat] || STAT_NAME[x.stat] || x.stat) + " +" + pct((x.pow || 1) - 1)) + " for 3 turns."); lines.push("Boost (1 / 2 / 3 BP): lasts 4 / 5 / 6 turns."); }
  else if (x.kind === "steal") lines.push("A light strike on " + to + " that steals Lumens.");
  else if (x.kind === "revive") lines.push("Revives a fallen ally with partial HP.");
  else if (x.kind === "cure") lines.push("Dispels ailments from " + to + ".");
  else if (x.kind === "status") { lines.push("No damage. Targets " + to + "."); lines.push("Boost (1 / 2 / 3 BP): effect ×1.7 / ×2.4 / ×3.1."); }
  if (x.st) lines.push("Inflicts " + (STATUS[x.st] ? STATUS[x.st].name : x.st) + " (" + (x.ch >= 1 ? "100%" : pct(x.ch || .3)) + ", " + ((window.STATUS_TURNS || {})[x.st] || 2) + " turn" + (((window.STATUS_TURNS || {})[x.st] || 2) > 1 ? "s" : "") + "): target " + (ST_DO[x.st] || "is afflicted") + ".");
  if (x.buff && typeof x.buff === "object" && x.kind !== "buff") lines.push("Also grants " + buffs(x.buff) + " for 3 turns.");
  if (x.provoke) lines.push("Draws foes' attacks for " + x.provoke + " turns.");
  if (x.drain) lines.push("Absorbs 50% of damage dealt as HP.");
  if (x.poison) lines.push("Inflicts Poison on hit.");
  if (x.brk) lines.push("Shreds " + x.brk + " shield" + (x.brk > 1 ? "s" : "") + ". Broken foes take more damage.");
  if (x.reveal) lines.push("Reveals the foe's weaknesses.");
  if (x.evo) lines.push("Evolved: greater power and effect.");
  return {name: x.name, tags: tags, lines: lines};
}
var TIP = {el: null, t: 0, shown: false};
function tipShow(x, extra, anchor) {
  tipHide();
  var d = skillLong(x), box = el("div", "skilltip"), tg = el("div", "tags");
  box.append(el("b", "", d.name));
  d.tags.forEach(function (t) { var i = el("i", t.c ? "el" : "", t.t); if (t.c) i.style.setProperty("--ec", t.c); tg.append(i); });
  box.append(tg);
  d.lines.concat(extra || []).forEach(function (l) { box.append(el("div", "", l)); });
  document.body.append(box); TIP.el = box; TIP.shown = true;
  // keep it clear of the finger: in battle just above the battle log, elsewhere above the button (or below it if there is no room)
  var log = $("blog"), inBattle = log && !$("battle").hidden && log.getBoundingClientRect().height > 0, h = box.offsetHeight;
  var limit = inBattle ? log.getBoundingClientRect().top : anchor ? anchor.getBoundingClientRect().top : innerHeight - 150;
  var top = limit - h - 10;
  if (top < 8 && anchor) top = anchor.getBoundingClientRect().bottom + 10;
  box.style.top = Math.max(8, top) + "px"; box.style.bottom = "auto";
  try { navigator.vibrate && navigator.vibrate(12); } catch (e) {}
}
function tipHide() { if (TIP.el) TIP.el.remove(); TIP.el = null; }
/** b: the button; get: returns the skill (or null). A hold shows it; letting go hides it and skips the tap. */
function holdTip(b, get, extra) {
  var start = function (e) {
    TIP.shown = false; clearTimeout(TIP.t);
    var sx = e.clientX, sy = e.clientY;
    TIP.t = setTimeout(function () { var x = get(); if (x) tipShow(x, typeof extra === "function" ? extra() : extra, b); }, 420);
    var move = function (m) { if (Math.abs(m.clientX - sx) + Math.abs(m.clientY - sy) > 14) { clearTimeout(TIP.t); } };
    var end = function () {
      clearTimeout(TIP.t); b.removeEventListener("pointermove", move); document.removeEventListener("pointerup", end); document.removeEventListener("pointercancel", end);
      if (TIP.shown) { tipHide(); var eat = function (c) { c.stopImmediatePropagation(); c.preventDefault(); }; b.addEventListener("click", eat, {capture: true, once: true}); setTimeout(function () { b.removeEventListener("click", eat, true); }, 400); }
    };
    b.addEventListener("pointermove", move); document.addEventListener("pointerup", end); document.addEventListener("pointercancel", end);
  };
  b.addEventListener("pointerdown", start);
  b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  b.style.webkitTouchCallout = "none"; b.style.userSelect = "none";
}
