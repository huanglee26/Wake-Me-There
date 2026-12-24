/* v0.47: the support card binder, the Card Parlour (3 cards a day, booster packs, Card Dust) and the reveal when a
   support card drops. Owned cards stack (G.st.hero.sup = {id: copies}). Server side: SupCards.java. */
var SUPV = {view: "mon", page: 0, filter: "all"};
var SUPC_RAR = ["Common", "Uncommon", "Rare", "Epic", "Legendary"];
var SUP_DUST_GET = [5, 15, 40, 100, 300], SUP_DUST_MAKE = [30, 90, 240, 600, 1800];
function supById(id) { for (var i = 0; i < SUPPORT_CARDS.length; i++) if (SUPPORT_CARDS[i].id === id) return SUPPORT_CARDS[i]; return null; }
function supRar(sc) { return Math.max(0, SUPC_RAR.indexOf(sc.rarity)); }
function supOwned() { return (G.st && G.st.hero && G.st.hero.sup) || {}; }
var SUP_REGIONS = ["Southeast Asia", "East Asia", "South Asia", "Middle East and Central Asia", "Mediterranean", "Western Europe", "Northern and Eastern Europe", "Africa", "The Americas", "Oceania and the Pacific"];
/** Binder order: region by region, rarest last within a region. */
function supOrder() {
  return SUPPORT_CARDS.slice().sort(function (a, b) { return (SUP_REGIONS.indexOf(a.region) - SUP_REGIONS.indexOf(b.region)) || (supRar(a) - supRar(b)) || a.name.localeCompare(b.name); });
}

// ---------- the Cards tab: Monster cards | Support cards ----------
var _cardsTabSup = cardsTab;
cardsTab = function (b, st) {
  _cardsTabSup.apply(this, arguments);
  var seg = el("div", "supseg");
  [["mon", "Monster cards"], ["sup", "Support cards"]].forEach(function (v) {
    var x = btn(v[1], function () { SUPV.view = v[0]; supTabRedraw(b, G.st || st); });
    x.className = "plain" + (SUPV.view === v[0] ? " on" : ""); seg.append(x);
  });
  var nw = (st.hero && st.hero.supNew) || [];
  if (nw.length) { var dot = el("i", "supdot", String(nw.length)); seg.children[1].append(dot); }
  b.prepend(seg);
  if (SUPV.view === "sup") {
    [].forEach.call(b.children, function (x) { if (x !== seg) x.hidden = true; });
    var host = el("div", "suphost"); b.append(host); supBinder(host);
  }
};
function supTabRedraw(b, st) { b.replaceChildren(); cardsTab(b, st); }

function supBinder(host) {
  var own = supOwned(), all = supOrder(), h = G.st.hero;
  var kinds = all.filter(function (c) { return own[c.id] > 0; }).length, copies = Object.keys(own).reduce(function (a, k) { return a + (own[k] || 0); }, 0);
  host.replaceChildren();
  host.append(el("p", "sub hint", kinds ? "Cards of lore from every land. Touch a card to read it." : "Support cards drop very rarely after battles, or come from the Card Parlour. Cards from the land you are in drop more often."));
  var bar = el("div", "bindbar");
  var pl = btn("Card Parlour", function () { supParlour(host); }); pl.className = "gbig";
  var cv = btn("Cover", function () { if (typeof binderCovers === "function") binderCovers(null, function () { supBinder(host); }); }); cv.className = "plain";
  bar.append(pl, cv, el("span", "bcount", kinds + " / " + all.length + " kinds · " + copies + " cards · " + (h.dust || 0) + " Card Dust"));
  host.append(bar);
  // filter by region or rarity
  var fl = el("select", "supfilter");
  [["all", "All lands"]].concat(SUP_REGIONS.map(function (r) { return [r, r]; })).concat([["owned", "Only cards I have"], ["missing", "Cards I lack"]]).forEach(function (o) { var op = el("option", "", o[1]); op.value = o[0]; if (SUPV.filter === o[0]) op.selected = true; fl.append(op); });
  fl.onchange = function () { SUPV.filter = fl.value; SUPV.page = 0; supBinder(host); };
  host.append(fl);
  var list = all.filter(function (c) { return SUPV.filter === "all" || (SUPV.filter === "owned" ? own[c.id] > 0 : SUPV.filter === "missing" ? !own[c.id] : c.region === SUPV.filter); });
  var pages = Math.max(1, Math.ceil(list.length / 9)); SUPV.page = Math.max(0, Math.min(SUPV.page, pages - 1));
  var skin = typeof binderSkin === "function" ? binderSkin() : "classic";
  var book = el("div", "binder supbook skin-" + skin), pageEl = el("div", "bpage"), nw = h.supNew || [];
  for (var i = 0; i < 9; i++) (function (sc) {
    var pocket = el("div", "pocket" + (sc ? "" : " empty"));
    if (sc) {
      var n = own[sc.id] || 0, w = supportCard(sc, .46);
      if (!n) pocket.classList.add("supmissing");
      pocket.append(w);
      if (n > 1) pocket.append(el("i", "pcount", "×" + n));
      if (n && nw.indexOf(sc.id) >= 0) pocket.append(el("i", "supnewtag", "NEW"));
      pocket.onclick = function () { supCardSheet(sc, host); };
    }
    pageEl.append(pocket);
  })(list[SUPV.page * 9 + i]);
  book.append(pageEl); host.append(book);
  if (typeof binderFit === "function") { binderFit(book); requestAnimationFrame(function () { binderFit(book); }); }
  var lands = list.slice(SUPV.page * 9, SUPV.page * 9 + 9).map(function (c) { return c.region; }).filter(function (r, i, a) { return a.indexOf(r) === i; });
  var nav = el("div", "bnav");
  var prev = btn("◀", function () { SUPV.page--; supBinder(host); }), next = btn("▶", function () { SUPV.page++; supBinder(host); });
  prev.disabled = SUPV.page === 0; next.disabled = SUPV.page >= pages - 1;
  nav.append(prev, el("span", "", "Page " + (SUPV.page + 1) + " of " + pages + (lands.length ? " · " + lands.join(", ") : "")), next);
  host.append(nav);
  var x0 = null;
  book.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
  book.addEventListener("pointerup", function (e) { if (x0 == null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) < 60) return; var d = dx < 0 ? 1 : -1; if (SUPV.page + d < 0 || SUPV.page + d >= pages) return; book._sw = Date.now(); SUPV.page += d; supBinder(host); });
  book.addEventListener("click", function (e) { if (book._sw && Date.now() - book._sw < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
  if (nw.length) setTimeout(function () { try { Phone.game("supseen", ""); G.st.hero.supNew = []; } catch (e) {} }, 1500);
}

function supSheet(inner) {
  var box = el("div", "dexcard supsheet"); box.append(inner);
  box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box); return box;
}
function supCardSheet(sc, host) {
  var own = supOwned(), n = own[sc.id] || 0, r = supRar(sc), h = G.st.hero;
  var inner = el("div", "gcard supview"), big = supportCard(sc, 1.2);
  if (!n) big.classList.add("supmissing");
  inner.append(big, el("h3", "", sc.name), el("p", "sub", sc.rarity + " " + sc.type + " · " + sc.origin + " · " + sc.region),
    el("p", "supown", n ? "You have " + n + (n === 1 ? " copy" : " copies") + "." : "Not found yet."));
  var acts = el("div", "supacts"), box;
  if (n > 1) {
    var d = btn("Turn 1 spare into dust (+" + SUP_DUST_GET[r] + ")", function () { var res = gcall("supdust", {id: sc.id}); if (!res.error) { box.remove(); supBinder(host); supCardSheet(sc, host); } });
    d.className = "plain"; acts.append(d);
  }
  var mk = btn("Make a copy (" + SUP_DUST_MAKE[r] + " dust)", function () { var res = gcall("supcraft", {id: sc.id}); if (!res.error) { box.remove(); supBinder(host); supReveal([sc.id]); } });
  mk.className = "plain"; mk.disabled = (h.dust || 0) < SUP_DUST_MAKE[r]; acts.append(mk);
  var c = btn("Close", function () { box.remove(); }); c.className = "plain"; acts.append(c);
  inner.append(acts, el("p", "sub", "Card Dust: " + (h.dust || 0)));
  box = supSheet(inner);
}

// ---------- the Card Parlour ----------
function supParlour(host) {
  var r = gcall("supinfo"); if (r.error) return;
  var P = r.parlour, own = supOwned(), inner = el("div", "gcard parlour"), box;
  inner.append(el("h3", "", "Card Parlour"), el("p", "sub", "Lumens " + (r.coins || 0).toLocaleString() + " · Card Dust " + (r.hero.dust || 0)));
  // booster pack
  var pack = el("div", "parpack");
  pack.append(el("div", "packart"), el("div", "", ""));
  pack.lastChild.append(el("b", "", "Booster pack"), el("p", "sub", "3 random cards from every land, at least one Uncommon or better."));
  var bp = btn("Open for " + P.pack.toLocaleString() + " Lumens", function () {
    var res = gcall("suppack"); if (res.error) return;
    box.remove(); supReveal(res.pack, function () { if (host) supBinder(host); supParlour(host); });
  });
  bp.className = "gbig"; bp.disabled = (r.coins || 0) < P.pack;
  if (P.free) { // v0.56: one free pack a day
    var fb = btn(P.free > 1 ? "Open a free pack (" + P.free + " left)" : "Open your free pack", function () {
      var res = gcall("suppack", {free: true}); if (res.error) return toast(res.error);
      box.remove(); supReveal(res.pack, function () { if (host) supBinder(host); supParlour(host); });
    });
    fb.className = "gbig freepack"; pack.lastChild.append(fb);
  } else pack.lastChild.append(el("p", "sub", "Free daily pack: back tomorrow."));
  try { localStorage.setItem("wmt.giftseen", "1"); } catch (e) {}
  pack.lastChild.append(bp);
  inner.append(pack);
  // today's three cards
  inner.append(el("p", "parhead", "Today's cards (new ones tomorrow)"));
  var row = el("div", "parrow");
  (P.stock || []).forEach(function (id) {
    var sc = supById(id); if (!sc) return;
    var cell = el("div", "parcell"), price = P.prices[supRar(sc)], sold = (P.bought || []).indexOf(id) >= 0;
    cell.append(supportCard(sc, .5));
    var b = btn(sold ? "Sold" : price.toLocaleString() + " Lumens", function () { var res = gcall("supbuy", {id: id}); if (res.error) return; box.remove(); supReveal([id], function () { if (host) supBinder(host); supParlour(host); }); });
    b.className = "plain"; b.disabled = sold || (r.coins || 0) < price; cell.append(b);
    cell.firstChild.onclick = function () { supCardSheet(sc, host); };
    row.append(cell);
  });
  inner.append(row);
  inner.append(el("p", "sub", "Legendary cards are never sold: find them in battle or make them from Card Dust in the binder. Spare copies turn into dust there too."));
  var c = btn("Close", function () { box.remove(); }); c.className = "plain"; inner.append(c);
  box = supSheet(inner);
}

// ---------- the reveal: each card flips from its back ----------
function supReveal(ids, done) {
  ids = (ids || []).filter(function (id) { return supById(id); }); if (!ids.length) { if (done) done(); return; }
  var ov = el("div", "suprev"), i = 0, own = supOwned();
  var design = (G.st.hero && G.st.hero.design) || "classic";
  function show() {
    ov.replaceChildren();
    var sc = supById(ids[i]), r = supRar(sc), fresh = (own[sc.id] || 0) <= ids.slice(0, i + 1).filter(function (x) { return x === sc.id; }).length;
    var stage = el("div", "suprevstage r" + r), flip = el("div", "suprevflip"), back = el("div", "suprevback"), front = el("div", "suprevfront");
    back.style.backgroundImage = "url(art/card2/back_" + design + ".webp)";
    front.append(supportCard(sc, 1.15)); flip.append(back, front); stage.append(flip);
    ov.append(el("p", "suprevtop", ids.length > 1 ? "Card " + (i + 1) + " of " + ids.length : "Support card!"), stage,
      el("p", "suprevname", sc.name), el("p", "suprevsub", sc.rarity + " · " + sc.region + (fresh ? " · NEW" : "")), el("p", "suprevtap", i < ids.length - 1 ? "Tap for the next card" : "Tap to close"));
    setTimeout(function () { flip.classList.add("open"); try { if (r >= 3 && navigator.vibrate) navigator.vibrate([20, 40, 60]); } catch (e) {} }, 350);
  }
  ov.onclick = function () { if (!ov.querySelector(".suprevflip.open")) return; i++; if (i >= ids.length) { ov.remove(); if (done) done(); } else show(); };
  document.body.append(ov); show();
}

// ---------- drops: after a battle, and from auto-battles ----------
var _battleEndSup = battleEnd;
battleEnd = function (won, ran) {
  var orig = gcall, got = null;
  gcall = function (a, args) { var r = orig(a, args); if (a === "end") got = r; return r; };
  try { _battleEndSup.apply(this, arguments); } finally { gcall = orig; }
  try {
    var res = got && got.result, box = $("bresult").firstElementChild;
    if (won && res && res.supDrop && box) {
      var sc = supById(res.supDrop);
      if (sc) {
        var p = el("p", "supdropline", "Support card: " + sc.name + " (" + sc.rarity + ")");
        var g = box.querySelector(".gbig"); if (g) g.before(p); else box.append(p);
        setTimeout(function () { supReveal([res.supDrop]); }, 700);
      }
    }
  } catch (e) {}
};
if (typeof idleCard === "function") {
  var _idleCardSup = idleCard;
  idleCard = function (got) {
    var r = _idleCardSup.apply(this, arguments);
    try { if (got && got.supDrops && got.supDrops.length) supReveal(got.supDrops); } catch (e) {}
    return r;
  };
}

// v0.56: tell new and returning players about the welcome gift once
setTimeout(function () { try { if (!localStorage.getItem("wmt.giftseen") && typeof toast === "function") { localStorage.setItem("wmt.giftseen", "1"); toast("Welcome gift: 5 free card packs, plus 1 free each day. Open them in Cards › Support cards › Card Parlour."); } } catch (e) {} }, 6000);
