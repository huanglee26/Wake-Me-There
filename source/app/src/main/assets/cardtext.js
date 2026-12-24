/* v0.62 readable card text (Chat B). Wraps tcgCard, supportCard and c2fit; changes no card data.
   - A small card (thumbnails in the binder, party, duel, packs) can't show its print legibly, so its
     print is hidden and a caption at real size (name, then level and HP, or cost and type) sits on the parchment.
   - A large card is shown at 1.3x at least, and its print never shrinks below 10.5 px on screen:
     a long name goes onto two lines and long effect text uses more, tighter lines instead. */
var CT_SMALL = .6, CT_BIG = 1.3, CT_S = 1;

function ctCaption(wrap, s, sup) {
  if (s >= CT_SMALL) return;
  wrap.classList.add("ctsm");
  if (s < .36) wrap.classList.add("ctxs");
  var f = wrap.querySelector(".tcg.front") || wrap.querySelector(".tcg");
  if (!f || wrap.querySelector(".c2cap")) return;
  var txt = function (sel) { var e = f.querySelector(sel); return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; };
  var name = txt(".c2name"), line;
  if (sup) line = [txt(".c2lv").replace(/^COST/i, "Cost"), txt(".c2type")].filter(Boolean).join(" · ");
  else {
    var lv = txt(".c2lv").replace(/^LV/i, "Lv"), hp = txt(".c2hp").replace(/^HP\s*/i, "");
    line = [lv, hp ? "HP " + hp : ""].filter(Boolean).join(" · ");
  }
  var cap = el("div", "c2cap");
  cap.append(el("b", "", name));
  if (line) {
    var sp = el("span", "", line); cap.append(sp);
    // when the second line won't fit, keep its first part (level, or cost)
    var tries = 0, short = line.split(" · ")[0];
    (function trim() {
      if (!sp.isConnected) { if (++tries < 120) requestAnimationFrame(trim); return; }
      if (sp.scrollWidth > sp.clientWidth + 1) sp.textContent = short;
    })();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (sp.isConnected && sp.scrollWidth > sp.clientWidth + 1) sp.textContent = short; });
  }
  wrap.append(cap);
}
function ctSize(size) {
  var s = size || 1;
  return s >= .9 && s < CT_BIG ? CT_BIG : s;
}

var _tcgCardCT = tcgCard;
tcgCard = function (cd, size, flip) {
  var s = ctSize(size), was = CT_S; CT_S = s;
  try { var w = _tcgCardCT.call(this, cd, s, flip); } finally { CT_S = was; }
  if (s >= .9) w.classList.add("ctbig");
  ctCaption(w, s, false);
  return w;
};
var _supportCardCT = supportCard;
supportCard = function (sc, size) {
  var s = ctSize(size), was = CT_S; CT_S = s;
  try { var w = _supportCardCT.call(this, sc, s); } finally { CT_S = was; }
  if (s >= .9) w.classList.add("ctbig");
  ctCaption(w, s, true);
  return w;
};

// big cards: keep print at 10.5 px or more on screen; when that won't fit, use more lines instead
function ctOverflow(box, lines, need) {
  if (lines) {
    // effect text: 3 ruled lines of 24.4 px; then 4 or 5 tighter lines
    [18.3, 14.6].some(function (lh) {
      if (box.scrollHeight <= box.clientHeight + 1) return true;
      box.classList.remove("one"); box.classList.add("ctlines");
      box.style.setProperty("line-height", lh + "px", "important");
      box.style.setProperty("padding-top", "0px", "important");
      return false;
    });
  } else if (box.scrollWidth > box.clientWidth + 1 && box.classList.contains("c2name")) box.classList.add("ct2");
}
var _c2fitCT = c2fit;
c2fit = function (box, min, lines, done) {
  var s = CT_S;
  if (s >= .9 && box) {
    var need = 10.5 / s + .3;   // the fit steps down .3 at a time and can stop one step under its floor
    if ((min || 0) < need) {
      min = need;
      var d0 = done;
      done = function () { if (d0) d0(); ctOverflow(box, lines, need); };
      // the name's own fit has no done hook in some callers: check after the last refit too
      setTimeout(function () { ctOverflow(box, lines, need); }, 1600);
    }
  }
  return _c2fitCT.call(this, box, min, lines, done);
};
