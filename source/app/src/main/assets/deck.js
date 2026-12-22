"use strict";
/* v0.32b: idle animations for monsters in battle, and a summon deck: you choose which four cards the Summon menu offers. */

// ---------- idle animations: every monster breathes, fliers hover, serpents sway, slimes wobble ----------
var IDLE_ANIM = {winged: "hover", ghost: "float", serpent: "sway", dragon: "sway", octopus: "sway", jelly: "float", blob: "wobble", crab: "breathe", tree: "sway", beast: "breathe", humanoid: "breathe"};
function idleAnimate(root) {
  [].forEach.call(root.querySelectorAll(".foe .em canvas, #heroes .hs.mon canvas"), function (cv) {
    if (cv.dataset.idle) return;
    var foe = cv.closest(".foe"), i = foe ? [].indexOf.call(foe.parentNode.children, foe) : 0;
    var u = foe ? B && B.foes[i] : null, id = u ? u.id : (cv.closest(".hs") && cv.closest(".hs").dataset.mon) || "";
    var shape = (MONSTER_LOOK[id] || ["beast"])[0];
    cv.dataset.idle = IDLE_ANIM[shape] || "breathe";
    cv.classList.add("idle-" + cv.dataset.idle);
    cv.style.animationDelay = (-(Math.random() * 2)).toFixed(2) + "s"; // not all in step
  });
}
var _bdrawIdle = bdraw;
bdraw = function () { _bdrawIdle.apply(this, arguments); try { if (B) idleAnimate($("battle")); } catch (e) {} };

// ---------- the summon deck ----------
var DECK_MAX = 4, DECK_KEY = "wmt.deck";
function deckKeys() { try { return JSON.parse(localStorage.getItem(DECK_KEY) || "[]"); } catch (e) { return []; } }
function deckSave(k) { try { localStorage.setItem(DECK_KEY, JSON.stringify(k.slice(0, DECK_MAX))); } catch (e) {} }
/** The cards the Summon menu offers: the ones you chose, or your four strongest kinds if you chose none. */
function deckCards() {
  var cards = (G.st && G.st.hero && G.st.hero.cards) || [], byKey = {};
  cards.forEach(function (c) { var k = cardKey(c); if (!byKey[k] || (c.lv || 1) > (byKey[k].lv || 1)) byKey[k] = c; });
  var mine = deckKeys().filter(function (k) { return byKey[k]; }).map(function (k) { return byKey[k]; });
  if (mine.length) return mine;
  return Object.keys(byKey).map(function (k) { return byKey[k]; }).sort(function (a, b) { return (b.lv || 1) - (a.lv || 1) || (b.v || 0) - (a.v || 0); }).slice(0, DECK_MAX);
}
function inDeck(cd) { return deckKeys().indexOf(cardKey(cd)) >= 0; }
function deckToggle(cd) {
  var k = deckKeys(), key = cardKey(cd), at = k.indexOf(key);
  if (at >= 0) { k.splice(at, 1); deckSave(k); toast("Taken out of your summon deck"); return; }
  if (k.length >= DECK_MAX) return toast("Your summon deck is full (" + DECK_MAX + "). Take one out first");
  k.push(key); deckSave(k); toast("Added to your summon deck");
}
// v0.45: the summon deck is gone; Summon in battle opens the whole binder (menu3.js)
