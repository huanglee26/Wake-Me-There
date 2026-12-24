/* v0.54 (Chat B): landscape battle stage. On a wide, short screen the monsters stood high up, close under the round label, and large.
   Lower them into the middle of the field along the same V (middle farther back, sides nearer) and draw them smaller (cozy.css: the sprite box is 66px instead of 84px, with no CSS zoom on top,
   since a zoomed sprite reports its size before the zoom and would sink into its name tag).
   Wraps battle43.js FIELD_L, the landscape formation dqDepth reads at each layout, so its boss placement and foot measuring stay. */
var LAND_DROP = .11, LAND_V = .5, LAND_MORE = .12, LAND_SIDE = .1;
var _FIELD_L_land = FIELD_L;
FIELD_L = function (n) {
  var c = _FIELD_L_land.apply(this, arguments) || {};
  var top = c.s ? Math.min.apply(null, c.s.map(function (sp) { return sp.y; })) : 0, n = c.s ? c.s.length : 0;
  var s = c.s && c.s.map(function (sp) { return {x: sp.x, y: sp.y + LAND_DROP + (sp.y - top) * LAND_V, s: sp.s}; });
  // keep each foe's labels clear of the party: a foe above a hero stops at the hero's head, a foe off to the side of the party
  // may stand lower, down to the message bar. With four or five foes this gives the wide arc the owner drew (24 Dec).
  try {
    var lim = landLimits(s, n);
    if (s && lim) {
      // the whole V moves down as far as the tightest spot allows (or up, if a spot is already too low): its shape stays
      var d = Math.min.apply(null, s.map(function (sp, i) { return lim[i] - sp.y; }));
      d = Math.min(d, n >= 4 ? LAND_MORE : 0);
      s.forEach(function (sp) { sp.y += d; });
      // with four or five, the outer two stand beside the party, not over it: they step lower, for a wide arc
      if (n >= 4) [0, s.length - 1].forEach(function (i) { s[i].y = Math.min(lim[i], s[i].y + LAND_SIDE); });
    }
  } catch (e) {}
  return {f: 1, s: s};
};

/** For each spot, the lowest its feet may go (a fraction of the battle height): labels must end above any hero they would
    sit over (sprite or card), and above the message bar. */
function landLimits(s, n) {
  var bt = $("battle"), fz = $("foes"); if (!bt || !fz || !s) return null;
  var Hs = bt.clientHeight, br = bt.getBoundingClientRect(), fr = fz.getBoundingClientRect();
  var heroes = [].map.call(document.querySelectorAll("#heroes .hs"), function (h) { return h.getBoundingClientRect(); }).filter(function (q) { return q.height; });
  var bar = $("blog"), barTop = bar && bar.getBoundingClientRect().height ? bar.getBoundingClientRect().top - br.top : Hs;
  var f0 = fz.querySelector(".foe"), lab = 0, w0 = f0 ? f0.offsetWidth : 130;
  if (f0) [].forEach.call(f0.querySelectorAll(":scope > .nm, :scope > .hpbar, :scope > .sh, :scope > .wk, :scope > .sts"), function (p) { lab += p.offsetHeight + 4; });
  lab = lab || 92;
  return s.map(function (sp) {
    var cx = fr.left + fr.width * sp.x / 100, half = w0 * sp.s / 2, floor = barTop - 6;
    heroes.forEach(function (q) { if (q.right > cx - half && q.left < cx + half) floor = Math.min(floor, q.top - br.top - 8); });
    return (floor - lab * sp.s) / Hs;
  });
}
// battle45.js slides a foe's labels up over its own sprite when they would reach the party's height, wherever the foe stands.
// In landscape a foe off to the side of the party has room below: put its labels back under its feet.
var _b45Land = b45;
b45 = function () {
  var out = _b45Land.apply(this, arguments);
  try {
    if (!(innerWidth > innerHeight)) return out;
    var bt = $("battle"), br = bt.getBoundingClientRect(), bar = $("blog"), barTop = bar && bar.getBoundingClientRect().height ? bar.getBoundingClientRect().top : br.bottom;
    var heroes = [].map.call(document.querySelectorAll("#heroes .hs"), function (h) { return h.getBoundingClientRect(); }).filter(function (q) { return q.height; });
    [].forEach.call(document.querySelectorAll("#foes > .foe"), function (d) {
      if (!d.dataset.up) return;
      var up = -parseFloat(d.dataset.up.split(" ")[1]) || 0, parts = [].slice.call(d.querySelectorAll(":scope > .nm, :scope > .hpbar, :scope > .sh, :scope > .wk, :scope > .intent, :scope > .sts"));
      var l = Infinity, r = -Infinity, bottom = 0;
      parts.forEach(function (p) { var q = p.getBoundingClientRect(); if (!q.height) return; l = Math.min(l, q.left); r = Math.max(r, q.right); bottom = Math.max(bottom, q.bottom + up); });
      var clear = bottom <= barTop - 4 && !heroes.some(function (q) { return q.right > l && q.left < r && bottom > q.top - 6; });
      if (clear) { d.dataset.up = ""; parts.forEach(function (p) { p.style.translate = ""; }); }
    });
  } catch (e) {}
  return out;
};
