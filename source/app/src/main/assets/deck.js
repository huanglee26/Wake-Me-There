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
// the deck at the top of the card binder
var _binderDrawDeck = binderDraw;
binderDraw = function (host) {
  _binderDrawDeck.apply(this, arguments);
  var cards = (G.st.hero && G.st.hero.cards) || []; if (!cards.length) return;
  var box = el("div", "deckrow"), chosen = deckKeys().length > 0;
  box.append(el("b", "", "Summon deck"), el("small", "", chosen ? "These cards answer the Summon command in battle. Touch one to take it out." : "Your four strongest answer the Summon command. Open a card and add it to choose your own."));
  var row = el("div", "deckslots"), list = deckCards();
  for (var i = 0; i < DECK_MAX; i++) (function (cd) {
    var s = el("div", "deckslot" + (cd ? "" : " empty"));
    if (cd) {
      var a = monsterCanvas(cd.id, cd.v || 0); if (cd.s) shinyIt(a, true); s.append(a, el("small", "", "Lv " + (cd.lv || 1)));
      s.onclick = function () { if (chosen) { deckToggle(cd); binderDraw(host); } else cardInfo(cd, 1); };
    }
    row.append(s);
  })(list[i]);
  box.append(row);
  var bar = host.querySelector(".bindbar"); if (bar) bar.before(box); else host.prepend(box);
};
// a button on every card to put it in or take it out of the deck
var _cardInfoDeck = cardInfo;
cardInfo = function (cd, count) {
  _cardInfoDeck.apply(this, arguments);
  var inner = document.querySelector(".dexcard:last-of-type .cardinfo"); if (!inner || window.B && B && !B.over) return;
  var b = btn(inDeck(cd) ? "Take out of summon deck" : "Add to summon deck", function () {
    deckToggle(cd); b.textContent = inDeck(cd) ? "Take out of summon deck" : "Add to summon deck";
    var host = document.querySelector(".binderhost"); if (host) binderDraw(host);
  });
  b.className = "deckbtn";
  var close = [].filter.call(inner.querySelectorAll(":scope > button"), function (x) { return /close|back/i.test(x.textContent); })[0];
  if (close) close.before(b); else inner.append(b);
};
