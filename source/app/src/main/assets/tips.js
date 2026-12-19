"use strict";
/* Hold a skill to read what it does: in battle, in the skill tree and in the Skills tab.
   A short tap still uses or opens it; a hold (about half a second) shows the card until you let go. */
var EL_NAME = {fire: "Fire", ice: "Ice", thunder: "Thunder", wind: "Wind", earth: "Earth", water: "Water", light: "Light", dark: "Dark",
  sword: "Sword", dagger: "Dagger", axe: "Axe", spear: "Spear", bow: "Bow", staff: "Staff", gun: "Gun", whip: "Whip", fist: "Fist", weapon: "Weapon"};
var EL_COL = {fire: "#c2410c", ice: "#0e7490", thunder: "#a16207", wind: "#15803d", earth: "#7c4a1e", water: "#1d4ed8", light: "#a16207", dark: "#5b21b6"};
var ST_DO = {poison: "loses HP each turn", burn: "burns each turn and hits weaker", sleep: "falls asleep until hit", freeze: "is frozen for a turn",
  stun: "loses its next turn", blind: "often misses", silence: "cannot cast spells", charm: "may attack its own side", slow: "acts less often"};

/** Everything a skill does, in plain words. */
function skillLong(x) {
  var to = {one: "one foe", all: "all foes", self: "yourself", ally: "one ally", party: "your whole party", rnd: "random foes"}[x.to] || "one foe";
  var tags = [], lines = [];
  var kind = {hit: "Physical", magic: "Magic", heal: "Healing", buff: "Support", status: "Status", steal: "Steal", revive: "Revive", cure: "Cure"}[x.kind] || "Skill";
  tags.push({t: kind});
  String(x.type || "").split(",").forEach(function (t) { if (t && EL_NAME[t]) tags.push({t: EL_NAME[t], c: EL_COL[t]}); });
  tags.push({t: x.sp + " SP"});
  var pct = function (p) { return Math.round(p * 100) + "%"; };
  var boosted = function (p) { return [1, 2, 3].map(function (b) { return Math.round(p * (1 + b * .7) * 100) + "%"; }).join(" / "); };
  if (x.kind === "hit" || x.kind === "magic") {
    lines.push("Hits " + to + (x.hits ? " " + x.hits + " times" : "") + " for " + pct(x.pow || 1) + " of your " + (x.kind === "magic" ? "magic" : "attack") + (x.hits ? " each" : "") + ".");
    lines.push("Boosted with 1 / 2 / 3 BP: " + boosted(x.pow || 1) + (x.hits ? " each hit" : "") + ".");
    if (x.kind === "magic" && x.type && EL_NAME[x.type.split(",")[0]]) lines.push("Strong against foes weak to " + x.type.split(",").map(function (t) { return EL_NAME[t]; }).join(" and ") + ".");
  } else if (x.kind === "heal") { lines.push("Heals " + to + " for " + pct((x.pow || 1) * 2.2) + " of your magic, plus 10."); lines.push("Boosted with 1 / 2 / 3 BP: " + boosted((x.pow || 1) * 2.2) + " of your magic."); }
  else if (x.kind === "buff") { lines.push("Raises the " + (STAT_NAME[x.stat] || x.stat) + " of " + to + " by " + pct((x.pow || 1) - 1) + " for 3 turns."); lines.push("Boosted with 1 / 2 / 3 BP: lasts 4 / 5 / 6 turns."); }
  else if (x.kind === "steal") lines.push("A light hit on " + to + " that also takes some of its coins.");
  else if (x.kind === "revive") lines.push("Brings a fallen ally back with some HP.");
  else if (x.kind === "cure") lines.push("Clears bad effects from " + to + ".");
  else if (x.kind === "status") { lines.push("Does no damage but tries to affect " + to + "."); lines.push("Boosting makes its effect stronger: ×1.7 / ×2.4 / ×3.1 power."); }
  if (x.st) lines.push((x.ch >= 1 ? "Always" : pct(x.ch || .3) + " chance:") + " the target " + (ST_DO[x.st] || "is hit by " + x.st) + " (" + (STATUS[x.st] ? STATUS[x.st].name : x.st) + ") for " + ((window.STATUS_TURNS || {})[x.st] || 2) + " turn" + (((window.STATUS_TURNS || {})[x.st] || 2) > 1 ? "s" : "") + ".");
  if (x.drain) lines.push("You heal for half the damage you deal.");
  if (x.poison) lines.push("Poisons what it hits.");
  if (x.brk) lines.push("Breaks " + x.brk + " shield point" + (x.brk > 1 ? "s" : "") + ": a broken foe takes more damage.");
  if (x.reveal) lines.push("Shows the foe's weaknesses.");
  if (x.evo) lines.push("Evolved: stronger with a bigger effect.");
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
