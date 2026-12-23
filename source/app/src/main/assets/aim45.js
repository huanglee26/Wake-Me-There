/* v0.45: aiming. A single-target pick (an attack, a one-foe art, a seal, an item for one ally) marks only the one you are about to choose:
   the button under your finger, or the first one. An art that hits every foe still marks them all. */
function aimSingle() {
  if (!B) return false;
  if (B.menu === "seal") return true;
  if (B.menu === "target") return !(B.pick && (B.pick.to === "all" || B.pick.to === "rnd"));
  if (B.menu === "ally") return !(B.pick && B.pick.to === "all");
  return false;
}
function aimAt(btnEl) {
  if (!B || !aimSingle()) return;
  var c = $("cmds"); if (!c) return;
  var b = btnEl || c.querySelector("button.sel[data-fi], button.sel[data-ai]") || c.querySelector("button[data-fi]:not([disabled]), button[data-ai]:not([disabled])");
  var fi = b && b.dataset.fi != null ? +b.dataset.fi : -1, ai = b && b.dataset.ai != null ? +b.dataset.ai : -1;
  if (B.menu !== "ally") [].forEach.call($("foes").children, function (d, i) {
    var on = i === fi; d.classList.toggle("target", on); if (B.menu === "seal") d.classList.toggle("sealpick", on);
    var a = d.querySelector(".dqarrow"); if (a) a.hidden = !on;
  });
  else { var hz = $("heroes"); if (hz) B.party.forEach(function (u, i) { var d = hz.children[B.party.length - 1 - i]; if (d) d.classList.toggle("target", i === ai); }); }
  if (b) [].forEach.call(c.querySelectorAll("button[data-fi], button[data-ai]"), function (x) { x.classList.toggle("sel", x === b); });
}
(function () {
  var _bdrawAim = bdraw;
  bdraw = function () { var r = _bdrawAim.apply(this, arguments); try { aimAt(); } catch (e) { console.warn("aim", e); } return r; };
  var hook = function () {
    var c = $("cmds"); if (!c || c._aim) return; c._aim = true;
    var pick = function (e) { var b = e.target && e.target.closest && e.target.closest("button[data-fi], button[data-ai]"); if (b && !b.disabled) aimAt(b); };
    c.addEventListener("pointerover", pick); c.addEventListener("pointerdown", pick); c.addEventListener("focusin", pick);
  };
  var _bsAim = battleStart;
  battleStart = function () { var r = _bsAim.apply(this, arguments); try { hook(); } catch (e) {} return r; };
})();

/* v0.45: a monster's second turn in a round is called out, so it never looks like a bug */
(function () {
  var _foeActTw = foeAct;
  foeAct = function (f) {
    try { if (B && f) { if (f.lastActRound === B.round) { floatTxt(f, "Again!", "#ffd23f"); } f.lastActRound = B.round; } } catch (e) {}
    return _foeActTw.apply(this, arguments);
  };
})();
