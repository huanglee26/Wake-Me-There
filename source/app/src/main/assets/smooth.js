"use strict";
/* v0.70: smoother play (owner: lag when a lot happens, shops slow to appear, dodge leaves the screen).
   - A frame watch: when the phone falls under about 28 frames a second for a few seconds, effects go light for this
     session (no trails or impact pauses, at most 60 effect pieces, weather drawn at 15 frames a second). Once, a toast says so.
   - Battle numbers: at most 14 on screen; the oldest go first.
   - Dungeon battles re-measure the visible field, so the camera keeps you in view above the skill bar (a dodge toward
     the bottom used to put you behind it).
   - Shops appear as soon as the map's places load, not up to a minute later. */
var PERF = {low: false, said: false, samples: [], last: 0, bad: 0};
function perfLow(why) {
  if (PERF.low) return; PERF.low = true;
  try { if (window.MOT) { MOT.on = false; MOT.items = []; } } catch (e) {}
  document.body.classList.add("perflow");
  if (!PERF.said) { PERF.said = true; try { toast("Effects lowered for smoother play. Battle effects can be set in Options."); } catch (e) {} }
}
(function () {
  // ---------- the frame watch ----------
  function watch(now) {
    if (!document.hidden && PERF.last) {
      var d = now - PERF.last;
      if (d < 500) { PERF.samples.push(d); if (PERF.samples.length > 60) PERF.samples.shift(); }
    }
    PERF.last = now;
    requestAnimationFrame(watch);
  }
  requestAnimationFrame(watch);
  setInterval(function () {
    if (PERF.low || document.hidden || PERF.samples.length < 50) return;
    var busy = (window.RT && RT.on) || document.body.classList.contains("adventure") || (window.DG && DG.on);
    if (!busy) { PERF.bad = 0; return; }
    var avg = PERF.samples.reduce(function (a, b) { return a + b; }, 0) / PERF.samples.length;
    PERF.bad = avg > 36 ? PERF.bad + 1 : 0;
    if (PERF.bad >= 3) perfLow("slow frames " + Math.round(avg));
  }, 2000);
  // effect pieces: a tighter cap in light mode
  setInterval(function () { if (PERF.low && window.MOT && MOT.items && MOT.items.length > 60) MOT.items.splice(0, MOT.items.length - 60); }, 250);
  // weather: fewer frames in light mode
  if (typeof wxfxFrame === "function") {
    var _wf = wxfxFrame;
    wxfxFrame = function (now) {
      if (PERF.low && now - (PERF.wx || 0) < 66) { WXFX.raf = requestAnimationFrame(wxfxFrame); return; }
      PERF.wx = now; return _wf.apply(this, arguments);
    };
  }
  // ---------- battle numbers ----------
  if (typeof rtFloat === "function") {
    var _fl = rtFloat;
    rtFloat = function () {
      var r = _fl.apply(this, arguments), box = $("rtfx");
      try { if (box) { var n = box.querySelectorAll(".rtdmg"), max = PERF.low ? 8 : 14; for (var i = 0; i < n.length - max; i++) n[i].remove(); } } catch (e) {}
      return r;
    };
  }
  // ---------- the dungeon camera sees what you see ----------
  if (typeof rtCam === "function") {
    var _cam = rtCam;
    rtCam = function () {
      try {
        if (window.RT && RT.on && performance.now() - (RT._fldAt || 0) > 400) {
          RT._fldAt = performance.now(); var f = $("rtfield");
          if (f && f.clientHeight > 100) { RT.VW = f.clientWidth; RT.VH = Math.min(RT.H, f.clientHeight); }
        }
      } catch (e) {}
      var r = _cam.apply(this, arguments);
      try { // the hero you steer never leaves the view, however fast they dodge
        var m = RT.ctl;
        if (m && RT.on) {
          var mx = Math.min(56, RT.VW * .14), top = (m.size || 48) * 1.15, bot = 18;
          var cx = Math.max(m.x - RT.VW + mx, Math.min(m.x - mx, RT.camX)), cy = Math.max(m.y - RT.VH + bot, Math.min(m.y - top, RT.camY));
          cx = Math.max(0, Math.min(RT.W - RT.VW, cx)); cy = Math.max(0, Math.min(RT.H - RT.VH, cy));
          if (cx !== RT.camX || cy !== RT.camY) { RT.camX = cx; RT.camY = cy; $("rtworld").style.transform = "translate(" + Math.round(-cx) + "px," + Math.round(-cy) + "px)"; }
        }
      } catch (e) {}
      return r;
    };
  }
  // ---------- shops as soon as the places load ----------
  setInterval(function () {
    try {
      if (!window.WD || !WD.on || !window.map || !map.places || document.hidden) return;
      var n = map.places().length;
      if (n === WD._placesN) return;
      var grew = n - (WD._placesN || 0); WD._placesN = n;
      if ((grew > 3 || (WD.shops || []).length < 2) && Date.now() - (WD._shopAt || 0) > 2500) { WD._shopAt = Date.now(); worldLoad(true); }
    } catch (e) {}
  }, 1500);
})();
