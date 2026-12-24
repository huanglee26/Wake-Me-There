/* v0.65 The market board (Chat B): sell to friends and buy from them, at prices that move with supply.
   - Listing: Hero.java "market" list holds the goods (h.mkEsc) and the page posts market/<you>/<lid> on the friends' server.
   - Buying: the buyer writes market/<seller>/<lid>/buy (the rules let only one friend, once), then Hero.java "market" buy
     takes their Lumens and gives the goods. If that fails, the claim is taken back.
   - The seller's phone sees the claim (on the Market view, and every 2 minutes), Hero.java "market" paid pays them once,
     and the listing comes down. Unsold listings come down after 7 days and the goods come back.
   - The price guide starts at an item's worth (Hero.valueOf) and moves: many listed brings it down, recent sales push it up.
   Needs the market rules in firebase/rules.json on the friends' server. Wraps guildTab; uses lvNet (live.js). */
var MK = {friends: {}, mine: {}, at: 0, busy: false, err: "", sales: null, want: 0};
var MK_RAR = [40, 120, 300, 800, 2000, 5000, 20000], MK_DAYS = 7;

function mkValue(it) { if (!it) return 0; return it.price > 0 ? it.price : MK_RAR[Math.max(0, Math.min(MK_RAR.length - 1, it.rar || 0))]; }
function mkSales() { if (!MK.sales) { try { MK.sales = JSON.parse(localStorage.getItem("wmt.mksales") || "{}"); } catch (e) { MK.sales = {}; } } return MK.sales; }
function mkSaw(lid, id, at) { var s = mkSales(); if (s[lid]) return; s[lid] = {id: id, at: at || Date.now()}; Object.keys(s).forEach(function (k) { if (s[k].at < Date.now() - MK_DAYS * 864e5) delete s[k]; }); try { localStorage.setItem("wmt.mksales", JSON.stringify(s)); } catch (e) {} }
/** What one of this item fetches among your friends now: more on the board pulls it down, recent sales push it up. */
function mkGuide(id) {
  var it = gcat().shop[id], base = mkValue(it); if (!base) return 0;
  var listed = 0, s = mkSales(), sold = 0;
  mkAll().forEach(function (l) { if (l.id === id && !l.buy) listed += l.n || 1; });
  Object.keys(s).forEach(function (k) { if (s[k].id === id) sold++; });
  var f = Math.max(.5, Math.min(2, 1 + .12 * sold - .06 * listed));
  return Math.max(1, Math.round(base * f));
}
function mkAll() {
  var out = [];
  Object.keys(MK.friends).forEach(function (uid) { var o = MK.friends[uid] || {}; Object.keys(o).forEach(function (lid) { var l = o[lid]; if (l && l.id) out.push(Object.assign({lid: lid, seller: uid}, l)); }); });
  Object.keys(MK.mine).forEach(function (lid) { var l = MK.mine[lid]; if (l && l.id) out.push(Object.assign({lid: lid, seller: "me"}, l)); });
  return out;
}
function mkFriends() { return (window.FR && FR.friends || []).filter(function (f) { return f.uid; }); }
function mkName(id) { var it = gcat().shop[id]; return it ? it.name : id; }
function mkIcon(id, size) { var it = gcat().shop[id] || {}; return gearIco(id, it.kind === "weapon" ? it.type : it.kind === "armor" ? "shield" : it.kind === "mat" ? "gem" : "potion", size || 28); }

/** Reads the board: your own listings and every friend's. Then settles your sales and old listings. */
function mkLoad(then) {
  MK.cbs = MK.cbs || []; if (then) MK.cbs.push(then);
  if (MK.busy) return; MK.busy = true; MK.err = "";
  var all = function () { var q = MK.cbs; MK.cbs = []; q.forEach(function (f) { try { f(); } catch (e) {} }); };
  then = all;
  lvMe(function (me) {
    if (!me) { MK.busy = false; MK.err = "Sign in to the friends' server (👥 Friends) to use the market board."; if (then) then(); return; }
    var fs = mkFriends(), left = fs.length + 1, got = {}, okAll = true;
    var fin = function () { if (--left > 0) return; MK.busy = false; MK.friends = got; MK.at = Date.now(); if (!okAll) MK.err = "The friends' server does not have the market rules yet. Ask whoever runs it to publish the latest rules.json."; else { try { mkSettle(); } catch (e) { console.error("market settle", e); } } if (then) then(); };
    lvNet("get", "market/" + me, null, function (d, ok) { if (!ok) okAll = false; else MK.mine = d || {}; fin(); }, true);
    fs.forEach(function (f) { lvNet("get", "market/" + f.uid, null, function (d, ok) { got[f.uid] = d || {}; Object.keys(d || {}).forEach(function (lid) { if (d[lid] && d[lid].buy) mkSaw(lid, d[lid].id, d[lid].buy.at); }); fin(); }, true); });
  });
}
/** Your side of each deal: get paid for what sold, take down what is stale, return what never made it to the board. */
function mkSettle() {
  var h = G.st && G.st.hero, esc = (h && h.mkEsc) || {}, me = LV.me; if (!me) return;
  Object.keys(MK.mine).forEach(function (lid) {
    var l = MK.mine[lid] || {};
    if (l.buy && esc[lid]) {
      mkSaw(lid, l.id, l.buy.at);
      var r = gcall("market", {op: "paid", lid: lid});
      lvNet("delete", "market/" + me + "/" + lid, null, null, true); delete MK.mine[lid];
      try { if (!r.error && r.paid) toast("Sold " + mkName(l.id) + (l.n > 1 ? " × " + l.n : "") + " to " + (l.buy.name || "a friend") + ": +" + r.paid + " Lumens"); } catch (e) {}
    } else if (!esc[lid]) { lvNet("delete", "market/" + me + "/" + lid, null, null, true); delete MK.mine[lid]; } // already settled here
    else if (!l.buy && l.at < Date.now() - MK_DAYS * 864e5) { mkDown(lid, true); }
  });
  Object.keys(esc).forEach(function (lid) { // held, but never reached the board: give it back
    if (!MK.mine[lid] && esc[lid].at < Date.now() - 60000) { gcall("market", {op: "unlist", lid: lid}); }
  });
}
function mkDown(lid, quiet) {
  var me = LV.me, l = MK.mine[lid];
  lvNet("get", "market/" + me + "/" + lid + "/buy", null, function (b) {
    if (b) { MK.mine[lid] = Object.assign({}, l, {buy: b}); mkSettle(); if (!quiet) gameDraw(); return; } // a friend got there first: it sold
    lvNet("delete", "market/" + me + "/" + lid, null, function (x, ok) {
      if (!ok) { if (!quiet) toast("Could not reach the board. Try again"); return; }
      delete MK.mine[lid]; var r = gcall("market", {op: "unlist", lid: lid});
      if (!r.error && !quiet) { toast(mkName(l && l.id) + " is back in your bag"); gameDraw(); }
    });
  }, true);
}
// sales settle in the background too, every 2 minutes while you have friends
setInterval(function () { try { if (mkFriends().length && G.st && G.st.hero && Object.keys(G.st.hero.mkEsc || {}).length) mkLoad(function () { if (G.tab === "guild" && !$("game").hidden) gameDraw(); }); } catch (e) {} }, 120000);

// ---------- selling ----------
function mkSellable() {
  var h = G.st.hero, shop = gcat().shop, out = [], eq = [h.weapon, h.armor, h.acc, h.acc2];
  Object.keys(h.items || {}).forEach(function (id) { var it = shop[id]; if (h.items[id] > 0 && it && !it.notrade && !/^(weapon|armor|accessory|tome)$/.test(it.kind) && !/^i_rune/.test(id)) out.push({id: id, n: h.items[id], kind: "item", it: it}); });
  (h.owned || []).forEach(function (id) { var it = shop[id]; if (it && /^(weapon|armor|accessory)$/.test(it.kind) && eq.indexOf(id) < 0 && (it.rar || 0) < 6) out.push({id: id, n: 1, kind: "gear", it: it}); });
  return out.sort(function (a, b) { return (b.it.rar || 0) - (a.it.rar || 0) || a.it.name.localeCompare(b.it.name); });
}
function mkSheet(title) {
  var box = el("div", "dexcard mksheet"), inner = el("div", "gcard"); box.append(inner);
  inner.append(el("h3", "", title));
  box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box); return inner;
}
function mkPick() {
  var inner = mkSheet("Sell on the board"), list = mkSellable();
  if (!list.length) inner.append(el("p", "mknote", "Nothing you can sell. Gear you wear, god weapons and runes stay with you."));
  var g = el("div", "mkpick");
  list.forEach(function (x) {
    var t = btn("", function () { inner.closest(".dexcard").remove(); mkPrice(x); }); t.className = "mkpickc r" + (x.it.rar || 0);
    t.append(mkIcon(x.id, 28), el("b", "", x.it.name), el("small", "", (x.n > 1 ? "× " + x.n + " · " : "") + "~" + mkGuide(x.id) + " each"));
    g.append(t);
  });
  inner.append(g);
  var c = btn("Close", function () { inner.closest(".dexcard").remove(); }); c.className = "plain"; inner.append(c);
}
function mkPrice(x) {
  var inner = mkSheet(x.it.name), guide = mkGuide(x.id), base = mkValue(x.it), st = {n: 1, p: guide};
  var head = el("div", "mkhead"); head.append(mkIcon(x.id, 40), el("p", "mknote", rarName(x.it.rar) + " · worth " + base + " · fetches about " + guide + " among your friends now"));
  inner.append(head);
  var qty = el("div", "mkstep"), pr = el("div", "mkstep"), sum = el("p", "mksum");
  var draw = function () {
    qty.replaceChildren(); pr.replaceChildren();
    if (x.n > 1) { qty.append(el("span", "", "How many")); [-10, -1].forEach(function (d) { qty.append(btn((d > 0 ? "+" : "−") + Math.abs(d), function () { st.n = Math.max(1, Math.min(x.n, st.n + d)); draw(); })); });
      qty.append(el("b", "", String(st.n))); [1, 10].forEach(function (d) { qty.append(btn("+" + d, function () { st.n = Math.max(1, Math.min(x.n, st.n + d)); draw(); })); }); }
    var step = Math.max(1, Math.round(base * .05));
    pr.append(el("span", "", "Price each"));
    [-step * 4, -step].forEach(function (d) { pr.append(btn("−" + Math.abs(d), function () { st.p = Math.max(1, st.p + d); draw(); })); });
    pr.append(el("b", "", String(st.p)));
    [step, step * 4].forEach(function (d) { pr.append(btn("+" + d, function () { st.p = Math.min(base * 10, st.p + d); draw(); })); });
    var f = st.p / guide;
    sum.textContent = st.n + " for " + (st.n * st.p) + " Lumens · " + (f <= .85 ? "a bargain: it should sell fast" : f >= 1.3 ? "pricey: it may wait a while" : "a fair price");
  };
  draw(); inner.append(qty, pr, sum);
  var go = btn("Put it on the board", function () { inner.closest(".dexcard").remove(); mkList(x, st.n, st.p); }, true); go.className = "gbig"; inner.append(go);
  var c = btn("Cancel", function () { inner.closest(".dexcard").remove(); }); c.className = "plain"; inner.append(c);
}
function mkList(x, n, price) {
  lvMe(function (me) {
    if (!me) return toast("Sign in to the friends' server first (👥 Friends)");
    var r = gcall("market", {op: "list", id: x.id, kind: x.kind, n: n, price: price}); if (r.error) return;
    var l = {id: x.id, n: r.listing.n, price: price, kind: x.kind, rar: x.it.rar || 0, name: String((G.st.hero && G.st.hero.name) || "Hero").slice(0, 30), at: Date.now() - 2000};
    lvNet("put", "market/" + me + "/" + r.lid, l, function (d, ok) {
      if (!ok) { gcall("market", {op: "unlist", lid: r.lid}); toast("The friends' server would not take it. It may need the new market rules"); gameDraw(); return; }
      MK.mine[r.lid] = l; toast(mkName(x.id) + " is on the board"); gameDraw();
    });
  });
}

// ---------- buying ----------
function mkBuy(l, b) {
  if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Buy for " + (l.price * (l.n || 1)) + "?"; setTimeout(function () { if (b.isConnected) { b.dataset.sure = ""; b.textContent = "Buy"; } }, 3000); return; }
  if ((G.st.coins || 0) < l.price * (l.n || 1)) return toast("Not enough Lumens");
  if (l.kind === "gear" && (G.st.hero.owned || []).indexOf(l.id) >= 0) return toast("You have that already");
  b.disabled = true; b.textContent = "Buying…";
  lvMe(function (me) {
    var path = "market/" + l.seller + "/" + l.lid + "/buy";
    lvNet("put", path, {uid: me, name: String((G.st.hero && G.st.hero.name) || "Friend").slice(0, 30), at: Date.now() - 2000}, function (d, ok) {
      if (!ok) { toast("Someone bought it first"); mkLoad(gameDraw); return; }
      var r = gcall("market", {op: "buy", id: l.id, kind: l.kind, n: l.n || 1, price: l.price});
      if (r.error) { lvNet("delete", path, null, null, true); b.disabled = false; b.textContent = "Buy"; return; }
      mkSaw(l.lid, l.id); var o = MK.friends[l.seller]; if (o && o[l.lid]) o[l.lid].buy = {uid: me};
      toast("Bought " + mkName(l.id) + (l.n > 1 ? " × " + l.n : "") + " from " + (l.name || "a friend")); gameDraw();
    });
  });
}

// ---------- the Market view in the Guild ----------
(function () {
  if (typeof guildTab !== "function") return;
  var _gt = guildTab;
  guildTab = function (b, st) {
    var r = _gt.apply(this, arguments);
    try { mkBoard(b, st); } catch (e) { console.error(e); }
    return r;
  };
})();
function mkBoard(b, st) {
  b.append(el("h2", "", "Market board"));
  var fs = mkFriends();
  if (!fs.length) { b.append(el("p", "sub", "Buy and sell with your friends here. Add friends (👥 Friends) to see their wares.")); }
  if (Date.now() - MK.at > 45000 && !MK.busy && fs.length + Object.keys((st.hero && st.hero.mkEsc) || {}).length) { mkLoad(function () { if (G.tab === "guild") gameDraw(); }); }
  if (MK.err) b.append(el("p", "sub mkerr", MK.err));
  // yours
  var esc = (st.hero && st.hero.mkEsc) || {}, mine = Object.keys(esc);
  var bar = el("div", "mkbar"); bar.append(el("b", "", "Your stall · " + mine.length + "/12"));
  var sell = btn("Sell something", mkPick, true); sell.className = "gbig mksell"; if (mine.length >= 12) { sell.disabled = true; sell.classList.add("off"); }
  bar.append(sell); b.append(bar);
  mine.sort(function (x, y) { return esc[y].at - esc[x].at; }).forEach(function (lid) {
    var e = esc[lid], l = MK.mine[lid] || {}, sold = !!l.buy, left = Math.max(0, Math.ceil((e.at + MK_DAYS * 864e5 - Date.now()) / 864e5));
    b.append(gearRow(mkIcon(e.id, 28), mkName(e.id) + (e.n > 1 ? " × " + e.n : ""), sold ? "Sold to " + (l.buy.name || "a friend") + ": collecting " + (e.price * e.n) + " Lumens" : e.price + " each · " + left + " d left on the board",
      sold ? "" : "Take down", function () { mkDown(lid); }));
  });
  // friends' wares
  b.append(el("h3", "mkh3", "Friends' wares"));
  var all = mkAll().filter(function (l) { return l.seller !== "me" && !l.buy && l.at > Date.now() - MK_DAYS * 864e5; });
  if (MK.busy && !all.length) { b.append(el("p", "sub", "Reading the board…")); return; }
  if (!all.length) { b.append(el("p", "sub", fs.length ? "Nothing for sale right now. Check back later." : "")); return; }
  all.sort(function (x, y) { return mkName(x.id).localeCompare(mkName(y.id)) || x.price - y.price; });
  all.forEach(function (l) {
    var g = mkGuide(l.id), f = l.price / Math.max(1, g), tag = f <= .85 ? "Bargain" : f >= 1.3 ? "Pricey" : "Fair";
    var row = gearRow(mkIcon(l.id, 28), mkName(l.id) + (l.n > 1 ? " × " + l.n : ""), l.price + " each · " + (l.name || "Friend") + " · " + tag + " (about " + g + ")", "Buy", null);
    var bb = row.querySelector("button"); if (bb) bb.onclick = function () { mkBuy(l, bb); };
    b.append(row);
  });
}
