"use strict";
/* v0.79: monster types. Every monster is a Human, Animal, Monster, Demon or Spirit (Hero.java MonKinds gives "kin" and "kw").
   A type is weak to one weapon and one element, on top of the monster's own weak spots. Type weak spots are always known;
   the monster's own stay hidden until you have beaten it three times. */
var KIN_NAME = {human: "Human", animal: "Animal", monster: "Monster", demon: "Demon", spirit: "Spirit"};
var KIN_WORD = {gun: "guns", whip: "whips", hammer: "hammers", sword: "swords", staff: "staves", dark: "Dark", fire: "Fire", thunder: "Thunder", light: "Light", wind: "Wind"};

function kinOf(id) { var m = gcat().monsters[id]; return (m && m.kin) || "monster"; }
function kinWeak(id) { var m = gcat().monsters[id]; return (m && m.kw) || []; }
/** "Spirit · weak to staves and Wind" */
function kinText(id) {
  var w = kinWeak(id).map(function (x) { return KIN_WORD[x] || x; });
  return KIN_NAME[kinOf(id)] + (w.length ? " · weak to " + w.join(" and ") : "");
}
/** Its own weak spots, without the ones its type gives. */
function kinOwnWeak(id) { var m = gcat().monsters[id] || {}, kw = kinWeak(id); return (m.weak || []).filter(function (w) { return kw.indexOf(w) < 0; }); }
/** A battle foe starts out knowing its type's weak spots. */
function kinKnown(id) { var k = {}; kinWeak(id).forEach(function (w) { k[w] = true; }); return k; }

(function () {
  var line = function (label, text) { var p = el("p", "mline kinline"); p.append(el("b", "", label + ": "), document.createTextNode(text)); return p; };
  // the monster card on the map
  if (typeof monsterPreview === "function") {
    var _mp = monsterPreview;
    monsterPreview = function (box, s, m, d) {
      var r = _mp.apply(this, arguments);
      try {
        var known = (((G.st.hero.dex || {})[s.id] || {}).won || 0) >= 3, own = kinOwnWeak(s.id);
        var weakP = [].filter.call(box.querySelectorAll("p.mline"), function (p) { return /^Weak to/.test(p.textContent); })[0];
        var tl = line("Type", kinText(s.id));
        if (weakP) {
          weakP.replaceChildren(el("b", "", "Own weak spots: "), document.createTextNode(known ? (own.join(", ") || "none") : "hidden (beat it 3 times to learn them)"));
          weakP.before(tl);
        } else { var head = box.querySelector(".mprev"); if (head) head.after(tl); else box.append(tl); }
      } catch (e) { console.error("kin preview", e); }
      return r;
    };
  }
  // the bestiary
  if (typeof dexCard === "function") {
    var _dc = dexCard;
    dexCard = function (k, m, d) {
      var r = _dc.apply(this, arguments);
      try {
        var g = document.querySelector(".dexcard:last-of-type .gcard"), own = kinOwnWeak(k);
        if (g) {
          var ps = [].filter.call(g.querySelectorAll("p"), function (p) { return /^Weak (to|spots)/.test(p.textContent); })[0];
          var tp = el("p", "kinline", "Type: " + kinText(k));
          if (ps) { if ((d.won || 0) >= 3) ps.textContent = "Its own weak spots: " + (own.join(", ") || "none"); ps.before(tp); } else g.append(tp);
        }
      } catch (e) { console.error("kin dex", e); }
      return r;
    };
  }
  // a monster card in your collection
  if (typeof cardInfo === "function") {
    var _ci = cardInfo;
    cardInfo = function (cd) {
      var r = _ci.apply(this, arguments);
      try {
        var g = document.querySelector(".dexcard:last-of-type .cardinfo");
        if (g && cd && cd.id) {
          var t = el("p", "cweak kinline", "Type: " + kinText(cd.id)), w = g.querySelector(".cweak:not(.kinline)"), own = kinOwnWeak(cd.id);
          if (w) { w.textContent = "Own weak spots: " + (own.join(", ") || "none"); w.before(t); } else g.insertBefore(t, g.querySelector("button"));
        }
      } catch (e) { console.error("kin card", e); }
      return r;
    };
  }
  // tapping a foe in battle
  if (typeof dqFoeCard === "function") {
    var _fc = dqFoeCard;
    dqFoeCard = function (f, i) {
      var r = _fc.apply(this, arguments);
      try { var g = document.querySelector(".dexcard:last-of-type .dqfoecard"), h = g && g.querySelector("h3"); if (h && f.id) h.after(el("p", "kinline", "Type: " + kinText(f.id))); } catch (e) { console.error("kin foe", e); }
      return r;
    };
  }
})();
