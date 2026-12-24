/* v0.64 battle numbers and skill names never pile on top of each other (Chat B). Wraps rtFloat (rtbattle.js).
   A new float that would cover one still showing moves up above it; after a few steps up it moves to the side. */
function ftBox(d, now) {
  // layout box (the float is centred with translate -50%), plus how far its rise animation has carried it
  var w = d.offsetWidth, h = d.offsetHeight, x = d.offsetLeft - w / 2, y = d.offsetTop;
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
var _rtFloatFT = rtFloat;
rtFloat = function (m, txt, cls) {
  var fx = $("rtfx"), last = fx && fx.lastElementChild;
  var r = _rtFloatFT.apply(this, arguments);
  var d = fx && fx.lastElementChild;
  if (d && d !== last && d.classList.contains("rtdmg")) try { ftPlace(d); } catch (e) {}
  return r;
};
