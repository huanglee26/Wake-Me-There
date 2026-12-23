/* v0.23: the card binder. Sealed monsters live in a book of 9-pocket pages, like a real trading card binder.
   Turn pages, tap a card to read it or take it into battle, and arrange the pockets yourself. */

var BINDER_KEY = "wmt.binder", BIND = {page: 0, arrange: false, pick: null};
// binder covers (owner's art, Dec 2026): the cards sit in the pockets painted on each page
var BINDER_SKINS = [["classic", "Classic"], ["crimson", "Crimson Sonata"], ["pink", "Pastel Velvet"], ["lavender", "Starlight Lavender"], ["ambersun", "Amber Sun"], ["catstar", "Cat Star"], ["clover", "Emerald Clover"], ["iceballet", "Ice Ballet"], ["mintfeather", "Mint Feather"], ["tarot", "Mystic Tarot"], ["oceanwave", "Ocean Wave"], ["sweetberry", "Sweet Berry"]];
function binderSkin() { try { var s = localStorage.getItem("wmt.binderskin"); return BINDER_SKINS.some(function (x) { return x[0] === s; }) ? s : "classic"; } catch (e) { return "classic"; } }
function binderCovers(host, after) {
  var box = el("div", "dexcard"), inner = el("div", "gcard covershop"), cur = binderSkin(), grid = el("div", "cgrid");
  inner.append(el("h3", "", "Binder covers"), el("p", "sub", "Choose the binder your cards rest in."));
  BINDER_SKINS.forEach(function (sk) {
    var cell = el("div", "ccell" + (sk[0] === cur ? " on" : "")), pic = el("div", "cpic cp-" + sk[0]);
    cell.append(pic, el("b", "", sk[1]));
    cell.onclick = function () { try { localStorage.setItem("wmt.binderskin", sk[0]); } catch (e) {} box.remove(); if (after) after(); else binderDraw(host); };
    grid.append(cell);
  });
  var c = btn("Close", function () { box.remove(); }); c.className = "plain";
  inner.append(grid, c); box.append(inner); box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box);
}
function binderFit(book) {
  if (binderSkin() === "classic") return;
  [].forEach.call(book.querySelectorAll(".pocket .tcgwrap"), function (w) {
    var p = w.parentNode, s = Math.min(p.clientWidth / 204, p.clientHeight / 285) * .97; if (s > 0) w.style.setProperty("--s", s.toFixed(3));
  });
}
function cardKey(cd) { return cd.id + ":" + (cd.v || 0) + ":" + (cd.s ? 1 : 0); }
function binderLoad() { try { return JSON.parse(localStorage.getItem(BINDER_KEY) || "[]"); } catch (e) { return []; } }
function binderSave(list) { try { localStorage.setItem(BINDER_KEY, JSON.stringify(list)); } catch (e) {} }
/** The pockets in order: card keys and nulls for empty pockets. New cards fill the first empty pocket. */
function binderSlots(cards) {
  var keys = {}; cards.forEach(function (c) { keys[cardKey(c)] = 1; });
  var list = binderLoad().map(function (k) { return k && keys[k] ? k : null; }), seen = {};
  list = list.map(function (k) { if (k && seen[k]) return null; if (k) seen[k] = 1; return k; });
  Object.keys(keys).forEach(function (k) {
    if (seen[k]) return;
    var e = list.indexOf(null); if (e >= 0) list[e] = k; else list.push(k);
  });
  while (list.length && list[list.length - 1] === null && list.length > 9) list.pop();
  var pages = Math.max(1, Math.ceil(list.length / 9) + (BIND.arrange ? 1 : 0)); // a spare page while arranging
  while (list.length < pages * 9) list.push(null);
  binderSave(list);
  return list;
}

var _partyTabBinder = partyTab;
partyTab = function (b, st) {
  var r = _partyTabBinder(b, st);
  try { binderInto(b); } catch (e) {}
  return r;
};
function binderInto(b) {
  var h2 = [].filter.call(b.querySelectorAll("h2"), function (x) { return x.textContent === "Pet"; })[0];
  if (!h2) return;
  h2.textContent = "Cards";
  var n = h2.nextSibling, kill = [];
  while (n && !(n.tagName === "H2")) { if (!(n.classList && n.classList.contains("designbtn"))) kill.push(n); n = n.nextSibling; }
  kill.forEach(function (x) { x.remove(); });
  var host = el("div", "binderhost"); h2.after(host);
  binderDraw(host);
}
function binderDraw(host) {
  var h = G.st.hero, cards = h.cards || [], tamer = h.job === "tamer";
  host.replaceChildren();
  host.append(el("p", "sub hint", cards.length
    ? "Your grimoire of bound beasts. Touch a card to read its tale or call it to your side" + (tamer ? " (a Tamer may call two)" : "") + "."
    : "Weaken a beast in battle and cast a seal upon it. Bound beasts rest in these pages."));
  if (!cards.length) return;
  var list = binderSlots(cards), pages = list.length / 9;
  BIND.page = Math.max(0, Math.min(BIND.page, pages - 1));
  var group = {}; cards.forEach(function (c) { var k = cardKey(c); (group[k] = group[k] || []).push(c); });
  // the toolbar
  var bar = el("div", "bindbar");
  var ar = btn(BIND.arrange ? "Done" : "Arrange", function () { BIND.arrange = !BIND.arrange; BIND.pick = null; binderDraw(host); });
  ar.className = BIND.arrange ? "gbig on" : "plain";
  var so = btn("Sort", function () { binderSort(cards); binderDraw(host); }); so.className = "plain";
  var cv = btn("Cover", function () { binderCovers(host); }); cv.className = "plain";
  bar.append(ar, so, cv, el("span", "bcount", cards.length + " cards · " + Object.keys(group).length + " kinds"));
  host.append(bar);
  if (BIND.arrange) host.append(el("p", "bhint", BIND.pick ? "Now choose the pocket where it shall rest. Turn the page to carry it further." : "Choose a card, then the pocket where it shall rest."));
  // the page
  var book = el("div", "binder skin-" + binderSkin()), pageEl = el("div", "bpage");
  for (var i = 0; i < 9; i++) (function (slot) {
    var k = list[slot], pocket = el("div", "pocket" + (k ? "" : " empty") + (BIND.pick === slot ? " picked" : ""));
    if (k) {
      var g = group[k].slice().sort(function (a, b) { return (b.lv || 1) - (a.lv || 1) || (b.evo || 0) - (a.evo || 0); }), best = g[0];
      pocket.append(tcgCard(best, .46));
      if (g.length > 1) pocket.append(el("i", "pcount", "×" + g.length));
      var pk3 = G.st.tform === "pack" && h.pet3 === k;
      if (h.pet === k || h.pet2 === k || pk3) pocket.append(el("i", "pparty", pk3 ? "Battle 3" : h.pet2 === k ? "Battle 2" : "Battle"));
    }
    pocket.onclick = function () {
      if (BIND.arrange) return binderTap(host, list, slot);
      if (k) binderOpen(host, group[k], k);
    };
    pageEl.append(pocket);
  })(BIND.page * 9 + i);
  book.append(pageEl); host.append(book);
  binderFit(book); requestAnimationFrame(function () { binderFit(book); });
  // turning pages
  var nav = el("div", "bnav");
  var prev = btn("◀", function () { binderTurn(host, -1); }), next = btn("▶", function () { binderTurn(host, 1); });
  prev.disabled = BIND.page === 0; next.disabled = BIND.page >= pages - 1;
  nav.append(prev, el("span", "", "Page " + (BIND.page + 1) + " of " + pages), next);
  host.append(nav);
  binderSwipe(book, host);
}
function binderTurn(host, d) {
  var pg = host.querySelector(".bpage"); if (!pg || host._turning) return;
  host._turning = true;
  // v0.50: hold the binder's height while the page is rebuilt, so the sheet never collapses for a frame (that was the flicker)
  host.style.minHeight = host.offsetHeight + "px";
  pg.classList.add(d > 0 ? "turnL" : "turnR");
  setTimeout(function () {
    BIND.page += d; binderDraw(host);
    var np = host.querySelector(".bpage"); if (np) np.classList.add(d > 0 ? "inR" : "inL");
    setTimeout(function () { host.style.minHeight = ""; host._turning = false; }, 280);
  }, 160);
}
function binderSwipe(book, host) {
  var x0 = null;
  book.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
  book.addEventListener("pointerup", function (e) {
    if (x0 == null) return; var dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) < 60) return;
    var pages = binderLoad().length / 9, d = dx < 0 ? 1 : -1;
    if (BIND.page + d < 0 || BIND.page + d >= pages) return;
    book._swiped = Date.now(); binderTurn(host, d);
  });
  book.addEventListener("click", function (e) { if (book._swiped && Date.now() - book._swiped < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
}
function binderTap(host, list, slot) {
  if (BIND.pick == null) { if (!list[slot]) return; BIND.pick = slot; }
  else if (BIND.pick === slot) BIND.pick = null;
  else { var t = list[slot]; list[slot] = list[BIND.pick]; list[BIND.pick] = t; binderSave(list); BIND.pick = null; try { navigator.vibrate && navigator.vibrate(15); } catch (e) {} }
  binderDraw(host);
}
/** Sort: rarest first, then by element, then by name. */
function binderSort(cards) {
  var by = {}; cards.forEach(function (c) { var k = cardKey(c); if (!by[k] || (c.lv || 1) > (by[k].lv || 1)) by[k] = c; });
  var keys = Object.keys(by).sort(function (a, b) {
    var A = by[a], Bc = by[b];
    return (Bc.v || 0) - (A.v || 0) || (Bc.s ? 1 : 0) - (A.s ? 1 : 0) || tcgElem(A.id).localeCompare(tcgElem(Bc.id)) || (gcat().monsters[A.id].name || "").localeCompare(gcat().monsters[Bc.id].name || "");
  });
  binderSave(keys); BIND.page = 0;
}
/** A card's popup, with taking it into battle. */
function binderOpen(host, group, key) {
  var h = G.st.hero, best = group.slice().sort(function (a, b) { return (b.lv || 1) - (a.lv || 1); })[0];
  cardInfo(best, group.length);
  var inner = document.querySelector(".dexcard:last-of-type .cardinfo"); if (!inner) return;
  var tamer = h.job === "tamer", pack = tamer && G.st.tform === "pack", inParty = h.pet === key || h.pet2 === key || (pack && h.pet3 === key);
  var act = btn(inParty ? "Rest in the binder" : "Call to my side", function () {
    var r;
    if (h.pet === key) r = gcall("pet", {key: ""});
    else if (tamer && h.pet2 === key) r = gcall("pet", {key: "", slot: 2});
    else if (pack && h.pet3 === key) r = gcall("pet", {key: "", slot: 3});
    else if (tamer && h.pet && !h.pet2) r = gcall("pet", {at: window.PAS_AT || 0, key: key, slot: 2});
    else if (pack && h.pet && h.pet2 && !h.pet3) r = gcall("pet", {at: window.PAS_AT || 0, key: key, slot: 3});
    else r = gcall("pet", {at: window.PAS_AT || 0, key: key});
    if (r && r.error) return toast(r.error);
    inner.parentNode.remove(); gameDraw();
  });
  act.className = "gbig";
  var close = inner.querySelector("button.plain"); inner.insertBefore(act, close);
  inner.insertBefore(el("p", "sub hint", inParty ? "This beast fights beside you in every battle." : tamer ? "A Tamer may call two beasts to battle." : "One bound beast may fight beside you."), close);
}
