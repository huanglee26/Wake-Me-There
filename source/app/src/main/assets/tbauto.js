"use strict";
/* v0.52: Auto for turn-based battles. One switch beside Run: the hero and every recruit you command fight on their own
   (the same choices as allies set to Auto: revive the fallen, heal the hurt, strike weak spots, boost on a Break).
   Turning it off gives each fighter back the setting it had. Kept between battles (wmt.tbauto). */
var TBA = {on: false};
try { TBA.on = localStorage.getItem("wmt.tbauto") === "1"; } catch (e) {}
function tbaApply() {
  if (!window.B || !B.party || B.rt) return;
  B.party.concat(B.bench || []).forEach(function (u) {
    if (u.mon || u.side === "foe") return;
    if (TBA.on) { if (u.tbaWas == null) u.tbaWas = !!u.ai; u.ai = true; }
    else if (u.tbaWas != null) { u.ai = u.tbaWas; delete u.tbaWas; }
  });
}
function tbaButton() {
  var bt = $("battle"); if (!bt) return;
  var b = $("bauto");
  if (!b) {
    b = el("button"); b.id = "bauto"; b.type = "button";
    b.onclick = function () {
      TBA.on = !TBA.on; try { localStorage.setItem("wmt.tbauto", TBA.on ? "1" : ""); } catch (e) {}
      tbaApply(); tbaButton();
      toast(TBA.on ? "Auto: your party fights on its own" : "Auto off: you command your party");
      // if it is your turn right now, hand it over at once
      if (TBA.on && B && !B.over && B.now && B.now.side !== "foe" && B.now.ai && B.menu) {
        var u = B.now; B.menu = null; bdraw();
        if (B.planning && typeof planNext === "function") { u.cmd = null; setTimeout(planNext, 150); }
        else setTimeout(function () { allyAct(u); }, 300);
      } else if (B && !B.over) bdraw();
    };
    var q = $("bquit"); if (q && q.parentNode) q.after(b); else bt.append(b);
  }
  b.textContent = TBA.on ? "Auto: On" : "Auto";
  b.classList.toggle("on", TBA.on);
  b.hidden = !(window.B && B && !B.rt);
  // sit just left of Run
  var q2 = $("bquit");
  if (q2 && !q2.hidden) { var r = q2.getBoundingClientRect(), br = bt.getBoundingClientRect(); if (r.width) { b.style.right = Math.round(br.right - r.left + 8) + "px"; b.style.top = Math.round(r.top - br.top) + "px"; } }
}
(function () {
  var _bs = battleStart;
  battleStart = function () { var r = _bs.apply(this, arguments); try { if (window.B && !B.rt) { tbaApply(); } tbaButton(); requestAnimationFrame(tbaButton); } catch (e) { console.error("tb auto", e); } return r; };
  var _bd = bdraw;
  bdraw = function () { var r = _bd.apply(this, arguments); try { tbaButton(); } catch (e) {} return r; };
})();
