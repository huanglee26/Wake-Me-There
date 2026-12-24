"use strict";
/* v0.63: opening a booster pack and opening a gear chest are proper little shows.
   Packs: the sealed pack shakes, tears open, three cards fly out and fan, then flip one by one (rarer cards build up
   first); tap one to see it big; "Open 1 more" while free packs or Lumens remain.
   Chests: a Weapon Chest (oak and iron), an Armor Chest (riveted steel) and a Trinket Casket (velvet and gold) each
   drawn in pixel art. It drops in, rattles, light leaks from the seams, the lid bursts open, a beam in the colour
   of the find rises and the item floats up. "Open 1 more" while you have more of that chest. */
var PK_GLOW = ["#e8e0cf", "#7fd18b", "#5aa0ff", "#c07aff", "#ffcc4d"];
var PACKFX = {pending: null};
function pkSfx(k, v) { try { if (typeof sfx === "function") sfx(k, v); } catch (e) {} }
function pkBuzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

(function () {
  var _g = gcall;
  gcall = function (a, args) {
    var r = _g.apply(this, arguments);
    if (a === "suppack" && r && !r.error && r.pack) PACKFX.pending = r.pack.slice();
    return r;
  };
  var _rv = supReveal;
  supReveal = function (ids, done) {
    var p = PACKFX.pending; PACKFX.pending = null;
    if (p && ids && ids.length > 1 && ids.join() === p.join()) return packShow(ids, done);
    return _rv.apply(this, arguments);
  };
})();

// ---------- booster packs ----------
function packShow(ids, done) {
  var ov = el("div", "pkfx"), design = (G.st.hero && G.st.hero.design) || "classic";
  document.body.append(ov);
  run(ids);
  function close() { ov.remove(); if (done) done(); }
  function run(list) {
    list = list.filter(function (id) { return supById(id); });
    var own = supOwned(), best = 0;
    list.forEach(function (id) { best = Math.max(best, supRar(supById(id))); });
    ov.replaceChildren(); ov.style.setProperty("--best", PK_GLOW[best]);
    var stage = el("div", "pkstage"), pack = el("div", "pkpack"), cap = el("p", "pkcap", "Tap the pack to tear it open");
    pack.append(el("i", "pkfoil"), el("i", "pktop"), el("i", "pkseal"), el("b", "pklabel", "Booster Pack"), el("small", "pkcount", list.length + " cards"));
    stage.append(pack); ov.append(stage, cap);
    var opened = false, auto = setTimeout(open, 2600);
    pack.onclick = open;
    function open() {
      if (opened) return; opened = true; clearTimeout(auto); cap.textContent = "";
      pack.classList.add("shake"); pkSfx("whoosh", .1);
      setTimeout(function () {
        pack.classList.remove("shake"); pack.classList.add("tear"); pkSfx(best >= 2 ? "light" : "buff"); pkBuzz(20);
        var burst = el("i", "pkburst"); stage.append(burst);
        for (var s = 0; s < 14; s++) { var sp = el("i", "pkspark"); sp.style.setProperty("--a", (s * 26) + "deg"); sp.style.setProperty("--d", (50 + Math.random() * 60) + "px"); stage.append(sp); }
        setTimeout(deal, 420);
      }, 760);
    }
    function deal() {
      pack.classList.add("gone");
      var row = el("div", "pkrow"), sc0 = Math.max(.34, Math.min(.62, (innerWidth - 44) / list.length / 210, innerHeight * .42 / 300));
      var cards = list.map(function (id, i) {
        var sc = supById(id), r = supRar(sc), fresh = (own[id] || 0) <= list.slice(0, i + 1).filter(function (x) { return x === id; }).length;
        var cell = el("div", "pkcell r" + r), card = el("div", "pkcard"), inn = el("div", "pkin"), back = el("div", "pkback"), front = el("div", "pkfront");
        back.style.backgroundImage = "url(art/card2/back_" + design + ".webp)";
        front.append(supportCard(sc, sc0)); inn.append(back, front); card.append(inn);
        cell.style.setProperty("--i", i); cell.style.setProperty("--g", PK_GLOW[r]);
        var tag = el("p", "pktag"); tag.append(el("b", "", sc.rarity)); if (fresh) tag.append(el("i", "pknew", "NEW"));
        cell.append(card, tag); row.append(cell);
        return {cell: cell, sc: sc, r: r};
      });
      stage.replaceChildren(row);
      // size the card boxes to the card faces
      cards.forEach(function (c) { var f = c.cell.querySelector(".tcgwrap"); if (f) { c.cell.querySelector(".pkcard").style.width = f.offsetWidth + "px"; c.cell.querySelector(".pkcard").style.height = f.offsetHeight + "px"; } });
      cap.textContent = "";
      var k = 0, t = 520 + list.length * 110;
      (function flipNext() {
        if (k >= cards.length) return setTimeout(finish, 350);
        var c = cards[k++], tease = c.r >= 2;
        if (tease) c.cell.classList.add("tease");
        setTimeout(function () {
          c.cell.classList.remove("tease"); c.cell.classList.add("open");
          pkSfx(c.r >= 3 ? "light" : c.r >= 2 ? "buff" : "coin", .05);
          if (c.r >= 3) { pkBuzz([20, 40, 60]); ov.classList.remove("flash"); void ov.offsetWidth; ov.classList.add("flash"); }
          c.cell.onclick = function () { pkZoom(c.sc); };
          setTimeout(flipNext, c.r >= 2 ? 520 : 300);
        }, tease ? 700 : 0);
      })();
      function finish() {
        var inf = gcall("supinfo"), P = (inf && inf.parlour) || {}, free = P.free || 0, price = P.pack || 1500, coins = inf.coins || 0;
        cap.textContent = "Tap a card to see it up close";
        var bar = el("div", "pkbtns");
        if (free > 0 || coins >= price) {
          var more = btn("", function () {
            var res = gcall("suppack", free > 0 ? {free: true} : {}); PACKFX.pending = null;
            if (!res || res.error || !res.pack) return toast((res && res.error) || "No packs left");
            run(res.pack);
          });
          more.className = "pkmore"; more.append(el("b", "", "Open 1 more"), el("small", "", free > 0 ? "Free · " + free + " left" : price.toLocaleString() + " Lumens"));
          bar.append(more);
        }
        var ok = btn("Done", close); ok.className = "pkdone"; bar.append(ok);
        ov.append(bar);
      }
    }
  }
}
function pkZoom(sc) {
  var z = el("div", "pkzoom");
  z.append(supportCard(sc, Math.min(1.2, (innerHeight * .62) / 300, (innerWidth - 40) / 210)), el("p", "pkzname", sc.name), el("p", "pkzsub", sc.rarity + " · " + sc.region), el("p", "pkztap", "Tap to go back"));
  z.onclick = function (e) { e.stopPropagation(); z.remove(); };
  document.body.append(z);
}

// ---------- gear chests ----------
var CHEST_NAME = {weapon: "Weapon Chest", armor: "Armor Chest", trinket: "Trinket Casket"};
/** A chest in pixel art, 48 wide: part "body" (32 tall) or "lid" (20 tall). */
function chestArt(kind, part) {
  var W = 48, H = part === "lid" ? 20 : 32, c = document.createElement("canvas"); c.width = W; c.height = H;
  var g = c.getContext("2d"), R = function (x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); };
  var P = {
    weapon: {o: "#2a1a0e", a: "#8a5a2b", b: "#6b4420", c: "#a8743e", m: "#3a3f47", mh: "#9aa3ad", em: "#dfe6ee", eh: "#ffffff"},
    armor: {o: "#1e2430", a: "#7d8a99", b: "#5c6775", c: "#aab6c4", m: "#3b4350", mh: "#e3ebf3", em: "#3f6fc4", eh: "#f2c94c"},
    trinket: {o: "#2a1230", a: "#7a3aa8", b: "#57287a", c: "#9c5fd0", m: "#b8862a", mh: "#ffe08a", em: "#ff6fa8", eh: "#ffffff"}
  }[kind] || {};
  if (part === "lid") {
    if (kind === "armor") { R(1, 6, 46, 14, P.o); R(2, 7, 44, 12, P.a); R(2, 7, 44, 2, P.c); R(2, 16, 44, 3, P.b); }
    else { // a rounded top
      R(6, 1, 36, 2, P.o); R(3, 3, 42, 2, P.o); R(1, 5, 46, 15, P.o);
      R(7, 2, 34, 2, P.a); R(4, 4, 40, 2, P.a); R(2, 6, 44, 13, P.a); R(7, 2, 34, 1, P.c); R(4, 4, 40, 1, P.c);
      if (kind === "weapon") for (var x = 9; x < 44; x += 9) R(x, 4, 1, 15, P.b); // planks
      R(2, 16, 44, 3, P.b);
    }
    // metal bands or gold trim
    if (kind === "trinket") { R(2, 17, 44, 2, P.m); R(2, 17, 44, 1, P.mh); R(22, 2, 4, 17, P.m); R(23, 2, 1, 17, P.mh); }
    else { R(9, 3, 5, 17, P.m); R(34, 3, 5, 17, P.m); R(10, 3, 1, 17, P.mh); R(35, 3, 1, 17, P.mh); }
    if (kind === "armor") for (var rx = 4; rx < 46; rx += 6) { R(rx, 9, 2, 2, P.m); R(rx, 9, 1, 1, P.mh); }
    return c;
  }
  R(1, 0, 46, 31, P.o); R(2, 0, 44, 29, P.a); R(2, 0, 44, 2, P.c); R(2, 25, 44, 4, P.b); R(0, 29, 48, 3, "rgba(0,0,0,.35)");
  if (kind === "weapon") { for (var px = 9; px < 44; px += 9) R(px, 2, 1, 23, P.b); R(2, 12, 44, 1, P.b); }
  if (kind === "armor") { R(2, 13, 44, 1, P.b); for (var ry = 4; ry < 26; ry += 7) { R(4, ry, 2, 2, P.m); R(4, ry, 1, 1, P.mh); R(42, ry, 2, 2, P.m); R(42, ry, 1, 1, P.mh); } }
  if (kind === "trinket") { R(2, 2, 44, 2, P.m); R(2, 2, 44, 1, P.mh); R(2, 24, 44, 2, P.m); for (var fx = 6; fx < 44; fx += 8) { R(fx, 7, 3, 1, P.m); R(fx + 1, 6, 1, 3, P.m); } }
  else { R(9, 0, 5, 29, P.m); R(34, 0, 5, 29, P.m); R(10, 0, 1, 29, P.mh); R(35, 0, 1, 29, P.mh); }
  // the emblem plate and lock
  R(17, 6, 14, 16, P.o); R(18, 7, 12, 14, kind === "trinket" ? P.m : P.m); R(18, 7, 12, 1, P.mh);
  if (kind === "weapon") { // crossed swords
    for (var k = 0; k < 9; k++) { R(19 + k, 8 + k, 2, 1, P.em); R(28 - k, 8 + k, 2, 1, P.em); }
    R(19, 16, 3, 1, "#c9a03a"); R(26, 16, 3, 1, "#c9a03a"); R(20, 8, 1, 1, P.eh); R(27, 8, 1, 1, P.eh);
  } else if (kind === "armor") { // a shield
    R(20, 8, 8, 7, P.em); R(21, 15, 6, 2, P.em); R(22, 17, 4, 1, P.em); R(23, 18, 2, 1, P.em); R(23, 9, 2, 8, P.eh); R(21, 11, 6, 2, P.eh);
  } else { // a gem
    R(21, 9, 6, 2, P.em); R(20, 11, 8, 3, P.em); R(21, 14, 6, 2, P.em); R(22, 16, 4, 1, P.em); R(23, 17, 2, 1, P.em); R(22, 10, 2, 2, P.eh);
  }
  R(22, 22, 4, 4, P.o); R(23, 23, 2, 2, "#111"); // keyhole
  return c;
}
function boxShow(bx, newId, it, done) {
  var kind = bx.box || "weapon", r = Math.min(6, it.rar || 0), glow = RAR_GLOW[r];
  var shop = gcat().shop, bid = Object.keys(shop).filter(function (k) { return shop[k] === bx; })[0];
  var ov = el("div", "boxfx bx2 " + kind), stage = el("div", "bxstage"), rays = el("div", "bxrays"), beam = el("i", "bxbeam"), crate = el("div", "bx2crate");
  var lid = chestArt(kind, "lid"), body = chestArt(kind, "body"), leak = el("i", "bxleak");
  lid.className = "bx2lid"; body.className = "bx2body";
  ov.style.setProperty("--glow", glow);
  crate.append(body, leak, lid); stage.append(rays, beam, crate);
  var cap = el("p", "bxcap", "Opening the " + (CHEST_NAME[kind] || bx.name) + "…"); ov.append(stage, cap); document.body.append(ov);
  var fin = false, timers = [];
  var later = function (ms, f) { timers.push(setTimeout(f, ms)); };
  later(520, function () { crate.classList.add("rattle"); pkSfx("whoosh", .1); });
  later(1300, function () { crate.classList.add("leak"); if (r >= 3) crate.classList.add("hard"); });
  later(1900, function () { // the lid bursts open
    crate.classList.remove("rattle", "hard"); crate.classList.add("open"); rays.classList.add("on"); beam.classList.add("on");
    pkSfx(r >= 3 ? "light" : "buff"); pkBuzz(r >= 4 ? [30, 40, 80] : 20);
    if (r >= 4) { ov.classList.remove("flash"); void ov.offsetWidth; ov.classList.add("flash"); }
    for (var i = 0; i < 22; i++) { var s = el("i", "bxspark"); s.style.setProperty("--a", (i * 16 + Math.random() * 8) + "deg"); s.style.setProperty("--d", (70 + Math.random() * 80) + "px"); stage.append(s); }
    var item = el("div", "bx2item"), ik = it.kind === "weapon" ? it.type : it.kind === "armor" ? "shield" : "star"; item.append(gearIco(newId, ik, 64)); stage.append(item);
    cap.replaceChildren(el("b", "", it.name), el("small", "", (typeof rarName === "function" ? rarName(it.rar) : "") + " " + (it.kind === "accessory" ? "trinket" : it.kind)));
    later(500, buttons);
  });
  function buttons() {
    var left = 0; try { gstate(); left = ((G.st.hero && G.st.hero.items) || {})[bid] || 0; } catch (e) {}
    var row = el("div", "bxbtns");
    var see = btn("See it", function () { finish(); bagCard({id: newId, it: it, gear: true}, false); }); see.className = "bxsee"; row.append(see);
    if (BOXFX.q.length) { var nx = btn("Next chest", function () { finish(); }); nx.className = "bxok"; row.append(nx); }
    else if (left > 0) { var more = btn("", function () { finish(); openBoxShow(bid); }); more.className = "bxok bxmore"; more.append(el("b", "", "Open 1 more"), el("small", "", left + " left")); row.append(more); }
    var ok = btn("Done", function () { BOXFX.q = []; finish(); }); ok.className = BOXFX.q.length || left > 0 ? "bxsee" : "bxok"; row.append(ok);
    ov.append(row);
  }
  function finish() { if (fin) return; fin = true; timers.forEach(clearTimeout); ov.remove(); if (typeof gameDraw === "function" && $("game") && !$("game").hidden) gameDraw(); done(); }
}
