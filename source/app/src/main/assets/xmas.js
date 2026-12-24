"use strict";
/* v0.58: the Christmas 2026 gift for every player, once, 24 Dec to 6 Jan. A festive card with falling snow and a present to open. */
var XMAS = {shown: false, later: false};
function xmasCard() {
  if (document.querySelector(".xmas")) return;
  XMAS.shown = true;
  var ov = el("div", "xmas"), snow = el("canvas", "xsnow"), card = el("div", "xcard");
  ov.append(snow, card); document.body.append(ov);
  // falling snow
  var g = snow.getContext("2d"), flakes = [], W = 0, H = 0, run = true;
  var size = function () { W = snow.width = innerWidth; H = snow.height = innerHeight; };
  size(); for (var i = 0; i < 90; i++) flakes.push({x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.6, v: 20 + Math.random() * 50, w: Math.random() * 6});
  var last = performance.now();
  (function tick(now) {
    if (!run) return; var dt = Math.min(.05, (now - last) / 1000); last = now;
    g.clearRect(0, 0, W, H); g.fillStyle = "rgba(255,255,255,.85)";
    flakes.forEach(function (f) { f.y += f.v * dt; f.x += Math.sin(now / 900 + f.w) * .4; if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; } g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); });
    requestAnimationFrame(tick);
  })(last);
  var close = function () { run = false; ov.remove(); };
  // the closed present
  var gift = el("div", "xgift"); gift.append(el("i", "xlid"), el("i", "xbox"), el("i", "xribv"), el("i", "xbow"));
  card.append(el("p", "xkick", "Merry Christmas"), el("h2", "", "A gift for every adventurer"), gift,
    el("p", "xsub", "Thank you for walking with Wake Me There this year."));
  var open = btn("Open your gift", function () {
    open.disabled = true; gift.classList.add("shake");
    setTimeout(function () {
      var r = gcall("xmas"); if (r.error) { close(); return; }
      gift.classList.remove("shake"); gift.classList.add("burst");
      if (typeof sfx === "function") { sfx("light"); sfx("brk", .25); }
      setTimeout(function () { xmasReveal(card, r.xmas || {}, close); }, 650);
    }, 900);
  }); open.className = "xopen"; card.append(open);
  var later = btn("Later", function () { XMAS.later = true; close(); }); later.className = "xlater"; card.append(later);
}
function xmasReveal(card, x, close) {
  var shop = gcat().shop; card.replaceChildren();
  card.append(el("p", "xkick", "Merry Christmas!"), el("h2", "", "Your gift"));
  var big = el("div", "xbig"); big.append(el("b", "", Number(x.coins || 0).toLocaleString()), el("small", "", "Lumens")); card.append(big);
  var gear = el("div", "xgear");
  [x.weapon, x.armor].forEach(function (id) { var it = shop[id]; if (!it) return; var c = el("button", "xcell myth"), fr = el("span", "xico");
    fr.append(gearIco(id, it.kind === "weapon" ? it.type : "shield", 40)); c.append(fr, el("b", "", it.name), el("small", "", typeof rarName === "function" ? rarName(it.rar) : "Mythical"));
    c.onclick = function () { bagCard({id: id, it: it, gear: true}, false); }; gear.append(c); });
  card.append(gear);
  var grid = el("div", "xgrid"), packs = el("div", "xcell"), pf = el("span", "xico"); pf.append(el("i", "xpack")); packs.append(pf, el("b", "", (x.packs || 0) + " card packs"), el("small", "", "Card Parlour")); grid.append(packs);
  Object.keys(x.items || {}).forEach(function (k) { var it = shop[k]; if (!it) return; var c = el("div", "xcell"), fr = el("span", "xico");
    fr.append(gearIco(k, it.kind === "mat" ? "gem" : "potion", 30)); fr.append(el("i", "xn", "×" + x.items[k])); c.append(fr, el("b", "", it.name)); grid.append(c); });
  card.append(grid);
  var ok = btn("Thank you!", function () { close(); if (typeof gameDraw === "function" && $("game") && !$("game").hidden) gameDraw(); if (typeof hudDraw === "function" && window.WD && WD.on) hudDraw(); });
  ok.className = "xopen"; card.append(ok);
}
setInterval(function () {
  if (XMAS.later || !G.st || !G.st.xmasGift || document.querySelector(".xmas, .dexcard")) return;
  var adv = document.body.classList.contains("adventure") || ($("game") && !$("game").hidden);
  if (!adv || (window.B && B && $("battle") && !$("battle").hidden) || (window.RT && RT.on) || ($("dungeon") && !$("dungeon").hidden)) return;
  xmasCard();
}, 2500);
