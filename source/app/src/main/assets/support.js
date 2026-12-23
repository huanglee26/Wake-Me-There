/* v0.44: support cards on the gold card template, plus text that always fits its place on every card.
 *  c2fit shrinks a text box's font until the text fits (it waits until the card is on screen to measure). */
function c2fit(box, min, lines, done) {
  var tries = 0;
  var over = function () { return lines ? box.scrollHeight > box.clientHeight + 1 : box.scrollWidth > box.clientWidth + 1; };
  var fit = function () {
    var fs = parseFloat(getComputedStyle(box).fontSize) || 10;
    while (over() && fs > min) { fs -= .3; box.style.setProperty("font-size", fs + "px", "important"); }
    if (done) done();
  };
  (function go() {
    if (!box.isConnected) { if (++tries < 120) requestAnimationFrame(go); return; }
    fit();
    // fonts can finish loading after the first measure and make the text wider: measure again then
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    setTimeout(fit, 400); setTimeout(fit, 1500);
  })();
}
// monster cards: fit the name, the move names and the Weak line instead of cutting them off
var _tcgFrontFit = tcgFront;
tcgFront = function (cd) {
  var card = _tcgFrontFit.apply(this, arguments);
  if (card && card.classList.contains("tcg2")) {
    var nm = card.querySelector(".c2name"); if (nm) { nm.style.removeProperty("font-size"); c2fit(nm, 5.5); }
    [].forEach.call(card.querySelectorAll(".c2move b"), function (b) { c2fit(b, 6); });
    var st = card.querySelector(".c2stats"); if (st) c2fit(st, 5.5);
    var wk = card.querySelector(".c2weak"); if (wk) c2fit(wk, 5);
  }
  return card;
};

var SUP_RAR = {
  Common:    {f: "sepia(.55) saturate(1.25) hue-rotate(-12deg) brightness(.88)", gem: "radial-gradient(circle at 35% 30%,#ffe3c0,#b4743a 55%,#4a2a10)"},
  Uncommon:  {f: "grayscale(1) brightness(1.22) contrast(1.05)", gem: "radial-gradient(circle at 35% 30%,#ffffff,#b8c2cc 55%,#4c5660)"},
  Rare:      {f: "saturate(1.35) brightness(1.08)", gem: "radial-gradient(circle at 35% 30%,#fff6c8,#e8b020 55%,#7a5200)"},
  Epic:      {f: "hue-rotate(235deg) saturate(.95) brightness(.95)", gem: "radial-gradient(circle at 35% 30%,#f0e0ff,#9a5ae0 55%,#3a1270)"},
  Legendary: {f: "saturate(1.5) brightness(1.1) sepia(.15)", gem: "conic-gradient(#ff6a6a,#ffd86a,#7affa0,#6ad8ff,#b46aff,#ff6a6a)"}};
var SUP_ICO = {Weapon: "sword2", Summon: "star", Trap: "shield", Spell: "light", Item: "heart", Field: "gem", Trinket: "gem", Combo: "star"};
/** The front of a support card (sc: an entry of SUPPORT_CARDS). */
function supportFront(sc) {
  var R = SUP_RAR[sc.rarity] || SUP_RAR.Common;
  var card = el("div", "tcg front tcg2 tcg2s r-" + sc.rarity.toLowerCase());
  var art = el("div", "c2art"); art.style.background = "#1d2636";
  var img = el("img", "c2sart"); img.src = "art/support/" + sc.id + ".webp"; img.alt = ""; art.append(img);
  var parch = el("div", "c2parch"), nameBg = el("div", "c2namebg"), hpBg = el("div", "c2hpbg");
  var frame = el("div", "c2frame"); frame.style.filter = R.f;
  card.append(art, parch, nameBg, hpBg, frame);
  var nm = el("div", "c2name", sc.name); card.append(nm); c2fit(nm, 5.5);
  var ty = el("div", "c2hp c2type", sc.type); card.append(ty); c2fit(ty, 6);
  var gem = el("div", "c2gem"); gem.style.background = R.gem; var ic = SUP_ICO[sc.type]; gem.append(ico(window.ICO && ICO[ic] ? ic : "star", 16)); card.append(gem);
  card.append(el("div", "c2lv", "COST " + sc.cost));
  // the effect text sits on the parchment's ruled lines: one text line per band (up to 3); a single line goes in the middle band
  var tx = el("div", "c2stext"), txi = el("span", "", sc.text); tx.append(txi); card.append(tx);
  c2fit(tx, 5.5, true, function () { tx.classList.toggle("one", txi.getClientRects().length <= 1); });
  var og = el("div", "c2weak c2origin", sc.origin); card.append(og); c2fit(og, 5);
  if (sc.rarity === "Epic" || sc.rarity === "Legendary") card.append(el("div", "c2holo " + (sc.rarity === "Legendary" ? "s" : "u")));
  if (sc.rarity === "Legendary") card.append(el("div", "c2foil"));
  return card;
}
/** A support card at a given size (1 = 204 px wide), like tcgCard. */
function supportCard(sc, size) {
  var wrap = el("div", "tcgwrap"), inner = el("div", "tcgin"), flipper = el("div", "tcgflip");
  wrap.style.setProperty("--s", size || 1);
  flipper.append(supportFront(sc)); inner.append(flipper); wrap.append(inner);
  return wrap;
}
/** The support set gallery: every card, by rarity. Tap a card to see it large. */
function supportGallery() {
  var ov = el("div", "supgal"), head = el("div", "supgalhead");
  var close = el("button", "", "Close"); close.onclick = function () { ov.remove(); };
  head.append(el("b", "", "Support cards · " + SUPPORT_CARDS.length), close);
  var grid = el("div", "supgrid");
  ["Legendary", "Epic", "Rare", "Uncommon", "Common"].forEach(function (r) {
    var list = SUPPORT_CARDS.filter(function (c) { return c.rarity === r; });
    grid.append(el("p", "supgalr", r + " · " + list.length));
    list.forEach(function (sc) {
      var w = supportCard(sc, .46);
      w.onclick = function () {
        var big = el("div", "supbig"); big.append(supportCard(sc, 1.45), el("p", "supbigo", sc.origin + " · " + sc.region));
        big.onclick = function () { big.remove(); };
        ov.append(big);
      };
      grid.append(w);
    });
  });
  ov.append(head, grid);
  document.body.append(ov);
}
// a button under the binder that opens the gallery
if (typeof binderDraw === "function") {
  var _binderDrawSup = binderDraw;
  binderDraw = function (host) {
    var r = _binderDrawSup.apply(this, arguments);
    try {
      if (host && !host.querySelector(".supopen")) {
        var b = el("button", "supopen", "Support card set (" + SUPPORT_CARDS.length + ")");
        b.onclick = supportGallery; host.append(b);
      }
    } catch (e) {}
    return r;
  };
}
