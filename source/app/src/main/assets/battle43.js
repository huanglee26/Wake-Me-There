"use strict";
/* v0.43: battles that flow.
   - Tap a foe on your turn to attack it at once (hold any foe to read it).
   - Shorter pauses between turns (PACE).
   - While others act, a tap on the field speeds things up until your next turn (BTURBO). */
var PACE = .55, BTURBO = 1;
function myTurnNow() { return !!(B && !B.over && B.now && ctlUnit(B.now) && B.menu === "main"); }
function setTurbo(on) {
  var was = BTURBO > 1; BTURBO = on ? 3 : 1;
  var bt = $("battle"); if (bt) bt.classList.toggle("turbo", on);
  var c = $("cmds"); if (on && !was && c && c.hasAttribute("data-wait")) c.setAttribute("data-wait", c.getAttribute("data-wait").replace("tap to speed up", "speeding up"));
}
(function () {
  var hold = 0, held = false, sx = 0, sy = 0;
  function foeAt(e) {
    var box = $("foes"); if (!box || !B) return null;
    var d = e.target.closest && e.target.closest("#foes > *"); if (!d) return null;
    var i = Array.prototype.indexOf.call(box.children, d), f = B.foes[i];
    return f && f.hp > 0 ? {f: f, i: i} : null;
  }
  document.addEventListener("pointerdown", function (e) {
    var t = foeAt(e); held = false; clearTimeout(hold); if (!t) return;
    sx = e.clientX; sy = e.clientY;
    hold = setTimeout(function () { held = true; if (typeof dqFoeCard === "function") dqFoeCard(t.f, t.i); try { navigator.vibrate && navigator.vibrate(12); } catch (x) {} }, 450);
  }, true);
  document.addEventListener("pointermove", function (e) { if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 14) clearTimeout(hold); }, true);
  document.addEventListener("pointerup", function () { clearTimeout(hold); }, true);
  document.addEventListener("click", function (e) {
    if (!B || B.over || $("battle").hidden) return;
    var inBattle = e.target.closest && e.target.closest("#battle");
    if (!inBattle) return;
    var t = foeAt(e);
    if (held) { held = false; if (t) { e.stopPropagation(); e.preventDefault(); } return; }
    if (t && myTurnNow()) {
      // one tap: a basic attack on this foe, just as Attack and then the foe would
      e.stopPropagation(); e.preventDefault();
      B.boost = 0; heroCmd("attack");
      if (B.menu === "target" && B.pick) bAct(B.pick.to === "all" ? bAlive(B.foes) : [t.f]);
      try { localStorage.setItem("wmt.tapHint", "1"); } catch (x) {}
      return;
    }
    if (B.menu === "target") return;
    // someone else is acting: speed up until it is your turn again
    if (!myTurnNow() && !e.target.closest("button, #cmds, .dexcard")) { if (t) { e.stopPropagation(); e.preventDefault(); } setTurbo(true); }
  }, true);
})();
var _bdraw43 = bdraw;
bdraw = function () {
  _bdraw43.apply(this, arguments);
  if (!B) return;
  if (B.over || myTurnNow()) setTurbo(false);
  // while someone else acts, the command frame stays in place and says whose turn it is (no blinking panel)
  var c = $("cmds");
  if (c) {
    var u = B.now, who = u && !B.over && !myTurnNow() && B.menu !== "target" && B.menu !== "skills" && B.menu !== "items" ? u : null;
    if (who) c.setAttribute("data-wait", (who.side === "foe" ? who.name + " acts" : who.name + "'s turn") + (BTURBO > 1 ? "  ·  speeding up" : "  ·  tap to speed up"));
    else c.removeAttribute("data-wait");
  }
  // a one-time hint on your first turn
  if (myTurnNow()) {
    var seen = "1"; try { seen = localStorage.getItem("wmt.tapHint"); } catch (e) {}
    if (!seen && !B.tapHinted) { B.tapHinted = true; toast("Tip: tap a foe to attack it. Hold a foe to inspect it."); }
  }
};
var _battleEnd43 = battleEnd;
battleEnd = function () { setTurbo(false); var c = $("cmds"); if (c) c.removeAttribute("data-wait"); return _battleEnd43.apply(this, arguments); };
var _battleStart43 = battleStart;
battleStart = function () { setTurbo(false); return _battleStart43.apply(this, arguments); };
