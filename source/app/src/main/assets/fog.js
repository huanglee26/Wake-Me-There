"use strict";
/* Fog of war on the adventure map. Places you have been (walking, riding, with the pad or as a spirit) are clear;
   the rest of the map is under fog, and what moves in it is only a dark shape. The phone keeps the cleared cells (Fog.java). */
var FOG = {cells: [], keys: {}, pend: [], cv: null, last: "", sent: 0, CELL: .001};
function fogLoad() {
  var s = "";
  try { s = Phone.fog(FOG.pend.join(",")) || ""; FOG.pend = []; } catch (e) { return; }
  FOG.keys = {}; FOG.cells = [];
  s.split(",").forEach(function (k) { if (!k || FOG.keys[k]) return; FOG.keys[k] = 1; var p = k.split(":"); FOG.cells.push([+p[1] * FOG.CELL, +p[0] * FOG.CELL]); });
  FOG.last = "";
}
/** Clears the cells around a place (about 120 m). */
function fogClear(lat, lon) {
  var cx = Math.round(lon / FOG.CELL), cy = Math.round(lat / FOG.CELL), added = false;
  for (var x = cx - 1; x <= cx + 1; x++) for (var y = cy - 1; y <= cy + 1; y++) {
    var k = x + ":" + y;
    if (FOG.keys[k]) continue;
    FOG.keys[k] = 1; FOG.cells.push([y * FOG.CELL, x * FOG.CELL]); FOG.pend.push(k); added = true;
  }
  if (added) FOG.last = "";
  if (FOG.pend.length && Date.now() - FOG.sent > 5000) { FOG.sent = Date.now(); try { Phone.fog(FOG.pend.join(",")); FOG.pend = []; } catch (e) {} }
}
/** Is a place cleared? */
function fogClear0(lat, lon) { return !!FOG.keys[Math.round(lon / FOG.CELL) + ":" + Math.round(lat / FOG.CELL)]; }
function fogDraw() {
  if (!WD.on || !map || !map.project) { if (FOG.cv) FOG.cv.hidden = true; return; }
  var box = $("map"), w = box.clientWidth, h = box.clientHeight;
  if (!FOG.cv) { FOG.cv = document.createElement("canvas"); FOG.cv.id = "fog"; box.append(FOG.cv); }
  var cv = FOG.cv; cv.hidden = false;
  var c = map.center ? map.center() : view, a = map.project(c.lat, c.lon), b = map.project(c.lat + .01, c.lon + .01);
  var key = [w, h, Math.round(a.x), Math.round(a.y), Math.round(b.x), Math.round(b.y), FOG.cells.length].join(",");
  if (key === FOG.last) return;
  FOG.last = key;
  var dpr = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + "px"; cv.style.height = h + "px"; }
  var g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, w, h);
  g.fillStyle = "rgba(118,128,158,.62)"; g.fillRect(0, 0, w, h); // a grey mist that shows on light and dark maps alike
  // metres to pixels here, from the 0.01 degree step
  var pxLat = Math.abs(b.y - a.y) / (.01 * 110540), r = Math.max(2, 85 * pxLat);
  var latSpan = h / (Math.abs(b.y - a.y) / .01) / 2 + .003, lonSpan = w / (Math.abs(b.x - a.x) / .01) / 2 + .003;
  g.globalCompositeOperation = "destination-out";
  var drawn = 0;
  FOG.cells.forEach(function (p) {
    if (drawn > 4000 || Math.abs(p[0] - c.lat) > latSpan || Math.abs(p[1] - c.lon) > lonSpan) return;
    var q = map.project(p[0], p[1]); drawn++;
    var gr = g.createRadialGradient(q.x, q.y, r * .55, q.x, q.y, r * 1.35);
    gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(q.x, q.y, r * 1.35, 0, 7); g.fill();
  });
  g.globalCompositeOperation = "source-over";
}
(function loop() {
  try { fogDraw(); } catch (e) {}
  requestAnimationFrame(loop);
})();
setInterval(function () {
  if (!WD.on) return;
  if (st.here) fogClear(st.here.lat, st.here.lon);
  var o = worldOrigin(); if (o) fogClear(o.lat, o.lon);
}, 1000);
setTimeout(fogLoad, 2500);
