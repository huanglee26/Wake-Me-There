"use strict";
/* v0.58: opening a Weapon, Armor or Trinket Box plays a little show: the box shakes, glows in the colour of what is
   inside, bursts open with rays and sparks, and the item rises out. Tap to see it in full. Several boxes queue up. */
var BOXFX = {q: [], busy: false};
var BOX_LOOK = {weapon: ["#8a5a2b", "#6b4420", "#c9a03a"], armor: ["#7d8a99", "#5c6775", "#d9e2ec"], trinket: ["#7a3aa8", "#57287a", "#f2c94c"]};
var RAR_GLOW = ["#d9d2c2", "#d9d2c2", "#5fd16b", "#5aa0ff", "#c07aff", "#ffb347", "#ff5a5a"];
(function () {
  var _open = openBoxShow;
  openBoxShow = function (id) { BOXFX.q.push(id); if (!BOXFX.busy) boxNext(); };
  function boxNext() {
    var id = BOXFX.q.shift(); if (!id) { BOXFX.busy = false; return; }
    var bx = gcat().shop[id]; if (!bx || !bx.box) return boxNext();
    var r = gcall("openbox", {id: id}); if (r.error) return boxNext();
    var it = gcat().shop[r.opened]; if (!it) return boxNext();
    BOXFX.busy = true; boxShow(bx, r.opened, it, boxNext);
  }
})();
function boxShow(bx, newId, it, done) {
  var look = BOX_LOOK[bx.box] || BOX_LOOK.weapon, glow = RAR_GLOW[Math.min(6, it.rar || 0)];
  var ov = el("div", "boxfx"), stage = el("div", "bxstage"), rays = el("div", "bxrays"), crate = el("div", "bxcrate"), lid = el("i", "bxlid"), body = el("i", "bxbody"), band = el("i", "bxband");
  ov.style.setProperty("--bx1", look[0]); ov.style.setProperty("--bx2", look[1]); ov.style.setProperty("--bx3", look[2]); ov.style.setProperty("--glow", glow);
  crate.append(body, band, lid); stage.append(rays, crate);
  var cap = el("p", "bxcap", "Opening the " + bx.name + "…"); ov.append(stage, cap); document.body.append(ov);
  var t0 = setTimeout(function () { crate.classList.add("shake"); }, 150);
  if (typeof sfx === "function") sfx("whoosh", .1);
  setTimeout(function () { crate.classList.remove("shake"); crate.classList.add("glow"); }, 1150);
  setTimeout(function () { // burst
    crate.classList.add("open"); rays.classList.add("on");
    if (typeof sfx === "function") { sfx((it.rar || 0) >= 3 ? "light" : "buff"); }
    for (var i = 0; i < 18; i++) { var s = el("i", "bxspark"); s.style.setProperty("--a", (i * 20) + "deg"); s.style.setProperty("--d", (60 + Math.random() * 70) + "px"); stage.append(s); }
    var item = el("div", "bxitem"), kind = it.kind === "weapon" ? it.type : it.kind === "armor" ? "shield" : "star"; item.append(gearIco(newId, kind, 64)); stage.append(item);
    cap.replaceChildren(el("b", "", it.name), el("small", "", (typeof rarName === "function" ? rarName(it.rar) : "") + " " + (it.kind === "accessory" ? "trinket" : it.kind)));
    var row = el("div", "bxbtns"), see = btn("See it", function () { finish(); bagCard({id: newId, it: it, gear: true}, false); }), ok = btn(BOXFX.q.length ? "Next box" : "Done", function () { finish(); });
    see.className = "bxsee"; ok.className = "bxok"; row.append(see, ok); ov.append(row);
  }, 1650);
  var fin = false;
  function finish() { if (fin) return; fin = true; clearTimeout(t0); ov.remove(); if (typeof gameDraw === "function" && $("game") && !$("game").hidden) gameDraw(); done(); }
}
