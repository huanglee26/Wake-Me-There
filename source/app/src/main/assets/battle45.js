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
  // foes never stand on each other: spread them apart, and shrink them a little only when the row is too narrow.
  // Measured only when the field changes (a foe falls, the screen turns); otherwise the same places are put back.
  var sig = innerWidth + "x" + innerHeight + ":" + B.foes.map(function (f) { return f.id + (f.hp > 0 ? "" : "x"); }).join(",");
  if (box.dataset.b45 !== sig) { b45Spread(box); box.dataset.b45 = sig; b45Keep(box, true); b45Again(box, sig); } else b45Keep(box, false);
  // party cards: one height for all, so their tops line up (measured when the party changes)
  var psig = B.party.map(function (u) { return u.name; }).join(",");
  if (heroes && heroes.dataset.b45 !== psig) {
    heroes.dataset.b45 = psig;
    var minis = [].slice.call(heroes.querySelectorAll(".hs .mini"));
    minis.forEach(function (m) { m.style.minHeight = ""; });
    var hmax = 0; minis.forEach(function (m) { hmax = Math.max(hmax, m.offsetHeight); });
    if (hmax) minis.forEach(function (m) { m.style.minHeight = Math.round(hmax) + "px"; });
  }
  // going down and getting back up: a puff of dust as one falls, a spring as one rises
  b45Down(heroes);
  // the command panel: one frame for every menu
  b45Cmds();
  // a big foe's labels slide up over its own sprite rather than onto the party
  var PARTS = ":scope > .nm, :scope > .hpbar, :scope > .sh, :scope > .wk, :scope > .intent, :scope > .sts";
  if (box.dataset.b45lab === sig) { // same field: put the same lift back on (status tags can be new)
    [].forEach.call(box.querySelectorAll(":scope > .foe"), function (d) { var up = d.dataset.up || ""; [].forEach.call(d.querySelectorAll(PARTS), function (p) { if (p.style.translate !== up) p.style.translate = up; }); });
    return;
  }
  box.dataset.b45lab = sig;
  var tops = heroes ? [].map.call(heroes.querySelectorAll(".hs canvas, .hs img"), function (c) { var q = c.getBoundingClientRect(); return q.height ? q.top : Infinity; }) : [];
  var limit = tops.length ? Math.min.apply(null, tops) - 6 : Infinity;
  [].forEach.call(box.querySelectorAll(":scope > .foe"), function (d) {
    var parts = [].slice.call(d.querySelectorAll(PARTS));
    parts.forEach(function (p) { p.style.translate = ""; }); d.dataset.up = "";
    if (limit === Infinity) return;
    var bottom = 0; parts.forEach(function (p) { var q = p.getBoundingClientRect(); if (q.height) bottom = Math.max(bottom, q.bottom); });
    var over = bottom - limit; if (over <= 0) return;
    var em = d.querySelector(":scope > .em"), eh = em ? em.getBoundingClientRect().height : 0;
    var up = Math.min(over, Math.max(0, eh * .6));
    if (up > 0) { d.dataset.up = "0 " + (-Math.round(up)) + "px"; parts.forEach(function (p) { p.style.translate = d.dataset.up; }); }
  });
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

// foes slide in when a battle starts: measured mid-slide they land in the wrong spots, so spread them again once the slide ends
function b45Again(box, sig) {
  var an = [];
  try { [].forEach.call(box.querySelectorAll(":scope > .foe"), function (d) { d.getAnimations({subtree: true}).forEach(function (x) { var t = x.effect && x.effect.getComputedTiming(); if (x.playState === "running" && t && isFinite(t.endTime)) an.push(x.finished.catch(function () {})); }); }); } catch (e) { return; }
  var again = function () {
    if (!B || box.dataset.b45 !== sig) return;
    [].forEach.call(box.querySelectorAll(":scope > .foe"), function (d) { if (d.dataset.l0) d.style.left = d.dataset.l0; });
    b45Spread(box); b45Keep(box, true);
  };
  // the first draw can come before the field has its final size: look again a moment later, and once any entry slide ends
  setTimeout(again, 450); setTimeout(again, 1400);
  if (an.length) Promise.all(an).then(again);
}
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

// keep the places b45Spread chose: the formation code resets them on every redraw
function b45Keep(box, save) {
  [].forEach.call(box.querySelectorAll(":scope > .foe"), function (d) {
    if (save) { d.dataset.kl = d.style.left; d.dataset.ks = d.style.scale; return; }
    if (d.dataset.kl && d.style.left !== d.dataset.kl) d.style.left = d.dataset.kl;
    if (d.dataset.ks && d.style.scale !== d.dataset.ks) d.style.scale = d.dataset.ks;
  });
}

// ---------- the command panel: a header row, a body and a footer, the same size in every menu ----------
var B45_TITLE = {items: "Items", seal: "Seals", swap: "Swap", summon: "Summon", target: "Choose a target", ally: "Choose an ally", limit: "Limit"};
var _cmds45 = cmds;
cmds = function () { var r; try { r = _cmds45.apply(this, arguments); } catch (e) { console.error("cmds", e); } /* v0.71: an error in an earlier menu step no longer leaves the menu unarranged */ try { b45Cmds(); } catch (e) { console.error("b45Cmds", e); } return r; };
function b45Cmds() { if (!B) return; b45Wrap($("cmds")); }
/** v0.79: the same arrangement for any command panel, battles with friends included (they have no B). */
function b45Wrap(c) {
  if (!c) return;
  if (!c.children.length || c.querySelector(":scope > .b45body")) return;
  var menu = c.getAttribute("data-menu") || "main", kids = [].slice.call(c.children);
  var head = kids.filter(function (k) { return k.matches(".boost"); })[0];
  var hints = kids.filter(function (k) { return k.matches("p.hint, p"); });
  var pager = kids.filter(function (k) { return k.matches(".skpager"); })[0];
  var back = kids.filter(function (k) { return k.tagName === "BUTTON" && /^\s*Back\b/i.test(k.textContent); })[0];
  if (!head) { head = el("div", "b45head", hints.length ? hints[0].textContent : B45_TITLE[menu] || ""); hints = hints.slice(1); }
  var body = el("div", "b45body " + (menu === "main" ? "main fill" : menu === "skills" ? "skills fill" : "list"));
  hints.forEach(function (h) { h.classList.add("b45note"); body.append(h); });
  kids.forEach(function (k) { if (k !== head && k !== pager && k !== back && hints.indexOf(k) < 0 && !k.matches("p.hint") ) body.append(k); });
  kids.forEach(function (k) { if (k.matches("p") && k !== head && hints.indexOf(k) < 0) k.remove(); });
  var slots = [].filter.call(body.children, function (x) { return !x.classList.contains("b45note"); }).length;
  var want = menu === "main" ? 8 : menu === "skills" ? 4 : slots + (slots % 2);
  for (var i = slots; i < want; i++) body.append(el("span", "b45gap"));
  c.replaceChildren(head, body);
  if (pager || back) { var foot = el("div", "b45foot"); if (pager) foot.append(pager); if (back) foot.append(back); c.append(foot); }
  // a skill's name in its own span, so a long one ends in "…" and the cost always shows
  [].forEach.call(body.querySelectorAll(":scope > button > .icot"), function (ic) {
    [].slice.call(ic.childNodes).forEach(function (n) { if (n.nodeType === 3 && n.nodeValue.trim()) { var sp = el("span", "b45name", n.nodeValue); ic.replaceChild(sp, n); } });
  });
  // the gold cursor: the first button you can use
  var bs = [].slice.call(body.querySelectorAll(":scope > button"));
  if (bs.length && !body.querySelector(":scope > button.sel")) {
    var mark = function (b) { bs.forEach(function (x) { x.classList.toggle("sel", x === b); }); };
    bs.forEach(function (b) { b.addEventListener("pointerenter", function () { mark(b); }); });
    mark(bs.filter(function (b) { return !b.disabled; })[0] || bs[0]);
  }
}

// ---------- damage numbers: drawn over each fighter's sprite, above the battle (z 5600: over the battle at 5200, under pop-ups at 6000) (the old ones sat inside hidden cards or faded at once) ----------
function b45Anchor(u) {
  if (!B || !u) return null;
  if (u.side === "foe") { var d = $("foes").children[B.foes.indexOf(u)]; return d && (d.querySelector(".em") || d); }
  var hz = $("heroes"), i = B.party.indexOf(u); return hz && i >= 0 ? hz.children[B.party.length - 1 - i] : null;
}
function b45Float(u, text, cls, color) {
  var a = b45Anchor(u); if (!a) return;
  var q = a.getBoundingClientRect(); if (!q.width) return;
  var now = Date.now(); if (!u._numT || now - u._numT > 450) u._numK = 0; u._numT = now; var k = u._numK++; // several at once stack upward
  var d = el("div", "b45num " + (cls || ""), text);
  if (color) d.style.color = color;
  d.style.left = Math.round(q.left + q.width / 2) + "px";
  d.style.top = Math.round(q.top + q.height * (u.side === "foe" ? .38 : .3) - k * 26) + "px";
  document.body.append(d);
  setTimeout(function () { d.remove(); }, 1150);
}
var _floatNum45 = floatNum;
floatNum = function (u, n, cls) {
  if (!B) return _floatNum45.apply(this, arguments);
  b45Float(u, (cls === "heal" ? "+" : "") + n, cls === "heal" ? "heal" : cls === "weak" ? "weak" : cls || "hit");
};
var _floatTxt45 = floatTxt;
floatTxt = function (u, s, color) {
  if (!B) return _floatTxt45.apply(this, arguments);
  b45Float(u, s, "tag", color);
  if (/Critical|Shatter/i.test(s) && typeof dqImpact === "function") dqImpact(u);
};

function b45Down(hz) {
  if (!hz || !B) return;
  B.party.forEach(function (u, i) {
    var d = hz.children[B.party.length - 1 - i]; if (!d) return;
    var down = u.hp <= 0, was = d.dataset.down === "1";
    if (down && !was) { d.dataset.down = "1"; try { setTimeout(function () { fxOn(u, "puff", {size: 90}); }, 420); } catch (e) {} }
    else if (!down && was) { d.dataset.down = ""; d.classList.add("rise"); setTimeout(function () { d.classList.remove("rise"); }, 650); }
  });
}
