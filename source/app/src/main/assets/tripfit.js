"use strict";
/* v0.72 (Chat B): adventure mode during a trip (owner's bug, 26 Dec 2026: "setting a trip and opening rpg mode gave this ui").
   With a trip running, the trip card takes the bottom of the screen, so the map is short and its controls piled up:
   the trip button column (#tripbar) ran into the map buttons and Dash, and the travel chip hid behind the hero bar.
   1. Opening adventure mode folds the trip card to its small size (not saved as the player's choice); closing it unfolds it again.
   2. trfFit, after every render and every 400 ms: the trip column turns into two columns (smaller buttons first, then two columns) when it would
      reach the map buttons, and the travel chip becomes one line under the hero bar and its status line, with the joystick below it. */
var TRF = {auto: false};

function trfBox(id) {
  var e = document.getElementById(id); if (!e || e.hidden) return null;
  var s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden") return null;
  var r = e.getBoundingClientRect(); return r.width && r.height ? r : null;
}

function trfFit() {
  var tb = document.getElementById("tripbar"), adv = document.body.classList.contains("adventure");
  if (tb) {
    tb.classList.remove("trf2", "trfsm");
    if (adv && !tb.hidden) {
      // the highest map button on the right that the column must stay above
      var floor = Infinity;
      ["filt", "locate", "dashbtn"].forEach(function (id) { var r = trfBox(id); if (r && r.left > innerWidth / 2) floor = Math.min(floor, r.top); });
      var clash = function () { var r = tb.getBoundingClientRect(); return r.bottom > floor - 8; };
      if (clash()) tb.classList.add("trfsm");
      if (clash()) tb.classList.add("trf2");
    }
  }
  var chip = document.getElementById("travelchip"), joy = document.getElementById("joy");
  if (chip) chip.classList.toggle("trf1", adv);
  if (joy) joy.style.top = "";
  if (!adv) { if (chip) chip.style.top = chip.style.left = ""; return; }
  // the chip goes under the hero bar and its status line
  var low = 0;
  ["ghud", "groundtag"].forEach(function (id) { var r = trfBox(id); if (r && r.top < innerHeight / 2) low = Math.max(low, r.bottom); });
  var cr = chip && trfBox("travelchip");
  var hr = trfBox("ghud");
  if (cr) {
    chip.style.top = Math.round(low + 6) + "px";
    chip.style.left = hr ? Math.round(hr.left + hr.width / 2) + "px" : ""; // centred under the hero bar (in landscape the trip card has the left side)
    cr = chip.getBoundingClientRect(); low = cr.bottom;
  }
  // and the joystick (when it sits up top, during a trip) goes under them both
  if (joy && !document.body.classList.contains("calm")) {
    var jr = trfBox("joy");
    if (jr && jr.top < low + 8) joy.style.top = Math.round(low + 8) + "px";
  }
}

(function () {
  var st0 = document.createElement("style");
  st0.textContent =
    "body.adventure #tripbar.trf2{display:grid;grid-template-columns:repeat(2,50px);gap:8px;direction:rtl}" +
    "body.adventure #tripbar.trf2>*{direction:ltr}" +
    "body.adventure #tripbar.trfsm{gap:6px}" +
    "body.adventure #tripbar.trfsm>button{width:42px;height:42px;font-size:18px}" +
    "body.adventure #tripbar.trf2.trfsm{grid-template-columns:repeat(2,42px)}" +
    "body.adventure #travelchip.trf1{bottom:auto!important;flex-wrap:nowrap;max-width:calc(100vw - 120px);padding:4px 10px;gap:6px;white-space:nowrap}" +
    "body.adventure #travelchip.trf1 b{font-size:12px;overflow:hidden;text-overflow:ellipsis}" +
    "body.adventure #travelchip.trf1 small{display:none}" +
    "body.adventure #travelchip.trf1 canvas{width:20px;height:20px;flex:none}";
  document.head.append(st0);

  // 1. fold the trip card while adventure mode is on
  var _on = worldOn, _off = worldOff;
  worldOn = function () {
    var r = _on.apply(this, arguments);
    try { if (st && st.trip && !small) { small = true; TRF.auto = true; render(); } } catch (e) { console.error("trf on", e); }
    try { trfFit(); } catch (e) {}
    return r;
  };
  worldOff = function () {
    var r = _off.apply(this, arguments);
    try { if (TRF.auto && small) { small = false; render(); } TRF.auto = false; } catch (e) { console.error("trf off", e); }
    try { trfFit(); } catch (e) {}
    return r;
  };
  // the player's own tap on the fold button counts as their choice
  var tm = document.getElementById("tmin");
  if (tm) tm.addEventListener("click", function () { TRF.auto = false; }, true);

  // 2. fit after each render, and keep fitting (the chip and the map buttons come and go)
  var _render = render;
  render = function () { var r = _render.apply(this, arguments); try { trfFit(); } catch (e) {} return r; };
  setInterval(function () { try { trfFit(); } catch (e) {} }, 400);
  addEventListener("resize", function () { try { trfFit(); } catch (e) {} });
})();
