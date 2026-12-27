/* v0.64 battle numbers and skill names never pile on top of each other (Chat B). Wraps rtFloat (rtbattle.js).
   A new float that would cover one still showing moves up above it; after a few steps up it moves to the side. */
/** A float's size without measuring it: from how wide one letter of its kind was the first time that kind showed
    (measured once per kind of float and text size), times its length. Measuring every new number was a full page
    layout each, many times a second in a busy battle. */
var FT_SIZE = {};
function ftSize(d) {
  var k = d.className + "|" + (document.body.className.match(/\btext-[sml]\b/) || [""])[0], m = FT_SIZE[k], n = Math.max(1, (d.textContent || "").length);
  if (!m) { var w = d.offsetWidth, h = d.offsetHeight; m = FT_SIZE[k] = {per: w / n, h: h}; }
  d._ftw = Math.round(m.per * n); d._fth = m.h;
}
function ftBox(d, now) {
  // layout box (the float is centred with translate -50%), plus how far its rise animation has carried it.
  // v0.78: the size is measured once per float and the place read from its own style, so placing a new number no longer
  // makes the browser lay the page out again for every number on screen
  if (!d._ftw) ftSize(d);
  var w = d._ftw, h = d._fth, x = (parseFloat(d.style.left) || 0) - w / 2, y = parseFloat(d.style.top) || 0;
  var t = Math.max(0, Math.min(1, (now - (d._ft0 || now)) / 1000));
  var dy = t < .15 ? 6 - 80 * t : -6 - 28 * (1 - Math.pow(1 - (t - .15) / .85, 2));
  return {l: x, r: x + w, t: y + dy, b: y + dy + h};
}
function ftPlace(d) {
  var fx = d.parentElement; if (!fx) return;
  var now = performance.now(); d._ft0 = now;
  var others = [].filter.call(fx.querySelectorAll(".rtdmg"), function (o) { return o !== d && o._ft0 && now - o._ft0 < 900; });
  if (!others.length) return;
  var top0 = parseFloat(d.style.top) || 0, left0 = parseFloat(d.style.left) || 0, side = 1;
  for (var n = 0; n < 8; n++) {
    var a = ftBox(d, now), hit = null;
    others.some(function (o) { var b = ftBox(o, now); if (a.l < b.r + 3 && a.r > b.l - 3 && a.t < b.b + 2 && a.b > b.t - 2) { hit = b; return true; } return false; });
    if (!hit) return;
    var up = (parseFloat(d.style.top) || 0) - (a.b - hit.t) - 3;
    if (top0 - up < 64 && up > -10) d.style.top = Math.round(up) + "px";
    else { // stacked high enough: try beside the first spot instead
      d.style.top = top0 + "px";
      d.style.left = Math.round(left0 + side * ((a.r - a.l) / 2 + (hit.r - hit.l) / 2 + 6) * (1 + (n >> 2))) + "px"; side = -side;
    }
  }
}
var _rtFloatFT = rtFloat, FT_W = {at: 0, w: 0};
function ftShow(m, txt, cls) {
  var fx = $("rtfx"), last = fx && fx.lastElementChild;
  var r = _rtFloatFT.call(this, m, txt, cls);
  var d = fx && fx.lastElementChild;
  if (d && d !== last && d.classList.contains("rtdmg")) try {
    ftPlace(d);
    var now2 = Date.now(); // the field's width, read at most once a second
    if (!FT_W.at || now2 - FT_W.at > 1000 || !FT_W.w) { FT_W.at = now2; FT_W.w = fx.offsetWidth || (fx.parentElement && fx.parentElement.offsetWidth) || 0; }
    if (!d._ftw) ftSize(d);
    var W = FT_W.w, w = d._ftw; // keep it on the field
    if (W && w) d.style.left = Math.round(Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, parseFloat(d.style.left) || 0))) + "px";
  } catch (e) {}
  return r;
}
// skill names: one at a time per fighter (a burst at the start of a fight showed 20 at once); numbers show at once and stack
rtFloat = function (m, txt, cls) {
  if (!m || !/\bskill\b/.test(cls || "")) return ftShow(m, txt, cls);
  var now = performance.now(), q = m._ftq || (m._ftq = []);
  if (!q.length && !(m._ftBusy > now)) { m._ftBusy = now + 420; return ftShow(m, txt, cls); }
  q.push([txt, cls]); if (q.length > 2) q.shift(); // more than two waiting: the oldest is skipped
  if (!m._ftT) (function next() {
    m._ftT = setTimeout(function () {
      m._ftT = 0; var x = q.shift(); if (!x) return;
      if (window.RT && RT.on) { m._ftBusy = performance.now() + 420; ftShow(m, x[0], x[1]); }
      if (q.length) next();
    }, Math.max(60, (m._ftBusy || 0) - performance.now()));
  })();
};
