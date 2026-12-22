/* v0.45: battle layout fixes.
 *  - A foe with more weaknesses than fit takes turns showing them: the row fades to the next few every 2.4 s, with page dots.
 *  - A big foe's name, bar, shield and weaknesses never sit on your heroes: they slide up over its sprite.
 *  - Foes never overlap: a sprite wider than its slot is centred on it, then the row is spread out (and shrunk if it must be).
 *  - The party cards line up: a pet's card is as tall as a hero's.
 *  The Special gets a full-width row on the skills page (battle45.css), so a page reads Special, then 2 × 2 skills. */
var _bdraw45 = bdraw;
bdraw = function () {
  var r = _bdraw45.apply(this, arguments);
  try { b45(); } catch (e) { console.error("b45", e); }
  return r;
};
function b45() {
  if (!window.B || !B) return;
  var box = $("foes"), heroes = $("heroes"); if (!box) return;
  // weaknesses past the first few take turns in the same row (no "+N", no second line)
  wkCycle(false);
  // foes never stand on each other: spread them apart, and shrink them a little only when the row is too narrow
  b45Spread(box);
  // a big foe's labels slide up over its own sprite rather than onto the party
  var tops = heroes ? [].map.call(heroes.querySelectorAll(".hs canvas, .hs img"), function (c) { var q = c.getBoundingClientRect(); return q.height ? q.top : Infinity; }) : [];
  var limit = tops.length ? Math.min.apply(null, tops) - 6 : Infinity;
  [].forEach.call(box.querySelectorAll(":scope > .foe"), function (d) {
    var parts = [].slice.call(d.querySelectorAll(":scope > .nm, :scope > .hpbar, :scope > .sh, :scope > .wk, :scope > .intent, :scope > .sts"));
    parts.forEach(function (p) { p.style.translate = ""; });
    if (limit === Infinity) return;
    var bottom = 0; parts.forEach(function (p) { var q = p.getBoundingClientRect(); if (q.height) bottom = Math.max(bottom, q.bottom); });
    var over = bottom - limit; if (over <= 0) return;
    var em = d.querySelector(":scope > .em"), eh = em ? em.getBoundingClientRect().height : 0;
    var up = Math.min(over, Math.max(0, eh * .6));
    if (up > 0) parts.forEach(function (p) { p.style.translate = "0 " + (-Math.round(up)) + "px"; });
  });
  // party cards: one height for all, so their tops line up
  if (heroes) {
    var minis = [].slice.call(heroes.querySelectorAll(".hs .mini"));
    minis.forEach(function (m) { m.style.minHeight = ""; });
    var hmax = 0; minis.forEach(function (m) { hmax = Math.max(hmax, m.offsetHeight); });
    if (hmax) minis.forEach(function (m) { m.style.minHeight = Math.round(hmax) + "px"; });
  }
}

// one clock for every foe, so a redraw never restarts the turn
var WK_PAGE_MS = 2400;
function wkCycle(fade) {
  var box = $("foes"); if (!box || !window.B || !B) return;
  var tick = Math.floor(Date.now() / WK_PAGE_MS);
  [].forEach.call(box.querySelectorAll(".foe .wk"), function (wk) {
    var more = wk.querySelector(".wkmore"); if (more) more.remove();
    var kids = [].filter.call(wk.children, function (c) { return c.tagName === "I"; });
    var dots = wk.querySelector(".wkpg");
    var per = typeof WK_MAX === "number" ? WK_MAX : 5, pages = Math.ceil(kids.length / per);
    if (pages < 2) { kids.forEach(function (c) { c.classList.remove("wkhide"); }); if (dots) dots.remove(); return; }
    var pg = tick % pages;
    kids.forEach(function (c, k) {
      var show = Math.floor(k / per) === pg, was = !c.classList.contains("wkhide");
      c.classList.toggle("wkhide", !show);
      if (show && !was && fade) { c.classList.remove("wkin"); void c.offsetWidth; c.classList.add("wkin"); }
    });
    if (!dots) { dots = el("b", "wkpg"); wk.append(dots); }
    if (dots.childElementCount !== pages) { dots.textContent = ""; for (var i = 0; i < pages; i++) dots.append(el("u")); }
    [].forEach.call(dots.children, function (u, i) { u.classList.toggle("on", i === pg); });
  });
}
setInterval(function () {
  var bt = $("battle"); if (!bt || bt.hidden) return;
  try { wkCycle(true); } catch (e) {}
}, 400);

function b45Spread(box) {
  var fs = [].slice.call(box.querySelectorAll(":scope > .foe"));
  fs.forEach(function (d) {
    // start from the spot the formation gave, every draw
    if (d.dataset.l0 && d.style.left.indexOf("calc") === 0) d.style.left = d.dataset.l0; else d.dataset.l0 = d.style.left;
    if (d.dataset.s0 && d.dataset.k) d.style.scale = d.dataset.s0; else d.dataset.s0 = d.style.scale || "1";
    delete d.dataset.k;
  });
  // measure where they really stand: no slide in progress while we look
  fs.forEach(function (d) { d.style.transition = "none"; });
  void box.offsetWidth;
  try { b45Lay(box, fs); } finally { void box.offsetWidth; fs.forEach(function (d) { d.style.transition = ""; }); }
}
function b45Lay(box, fs) {
  var live = fs.filter(function (d) { return !d.hidden && getComputedStyle(d).display !== "none" && !d.classList.contains("gone"); });
  if (live.length < 2) return;
  var W = box.getBoundingClientRect().width, X0 = box.getBoundingClientRect().left, GAP = 6;
  var spr = function (d) { var c = d.querySelector(".em canvas, .em img"); return c ? c.getBoundingClientRect() : d.querySelector(".em").getBoundingClientRect(); };
  var rows = live.map(function (d) { var q = spr(d); return {d: d, l: q.left - X0, w: q.width}; }).sort(function (a, b) { return a.l + a.w / 2 - (b.l + b.w / 2); });
  var need = rows.reduce(function (t, r) { return t + r.w; }, 0) + GAP * (rows.length - 1);
  if (need > W - 4) {
    var k = (W - 4 - GAP * (rows.length - 1)) / (need - GAP * (rows.length - 1));
    rows.forEach(function (r) { r.d.style.scale = (parseFloat(r.d.dataset.s0) || 1) * k; r.d.dataset.k = "1"; });
    void box.offsetWidth;
    rows.forEach(function (r) { var q = spr(r.d); r.l = q.left - X0; r.w = q.width; });
  }
  // keep each sprite where it is when it can: one sweep pushes right, one pulls back so the row stays on screen
  var x = rows.map(function (r) { return r.l; }), n = rows.length;
  x[0] = Math.max(x[0], 2);
  for (var i = 1; i < n; i++) x[i] = Math.max(x[i], x[i - 1] + rows[i - 1].w + GAP);
  x[n - 1] = Math.min(x[n - 1], W - 2 - rows[n - 1].w);
  for (var i2 = n - 2; i2 >= 0; i2--) x[i2] = Math.min(x[i2], x[i2 + 1] - rows[i2].w - GAP);
  rows.forEach(function (r, i) { var dx = Math.round(x[i] - r.l); if (dx) r.d.style.left = "calc(" + r.d.dataset.l0 + " + " + dx + "px)"; });
}
