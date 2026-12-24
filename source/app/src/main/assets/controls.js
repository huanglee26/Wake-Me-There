/* v0.64 RPG controls (Chat B): icons on the battle buttons, for the look in cozy.css ("RPG controls").
   Wraps rtSkills (after rtskills.js): each skill gets its element icon, Attack the weapon's, Dodge a wind mark. Behaviour is unchanged. */
(function () {
  if (typeof rtSkills !== "function") return;
  var _sk = rtSkills;
  rtSkills = function () {
    var r = _sk.apply(this, arguments);
    try {
      var box = $("rtskills"), m = RT.ctl; if (!box || !m) return r;
      box.classList.add("rpgctl");
      var atk = box.querySelector(".rtatk");
      if (atk && atk._ico !== (m.u.wtype || "sword")) {
        var old = atk.querySelector(".ctlico"); if (old) old.remove();
        var w = m.u.wtype || "sword", ic = el("span", "ctlico"); ic.append(ico(ICO[w] ? w : "sword2", 30)); atk.insertBefore(ic, atk.firstChild); atk._ico = w;
      }
      var dg = box.querySelector(".rtdodge");
      if (dg && !dg.querySelector(".ctlico")) { var di = el("span", "ctlico"); di.append(ico("wind", 22)); dg.insertBefore(di, dg.firstChild); }
      var ul = box.querySelector(".rtult");
      if (ul && !ul.querySelector(".ctlico")) { var ui = el("span", "ctlico"); ui.append(ico("star", 18)); ul.insertBefore(ui, ul.querySelector("b")); }
      [].forEach.call(box.querySelectorAll(".rtsk"), function (b) {
        if (b._icoFor === b._id) return;
        var x = rtSkill(b._id); if (!x) return;
        var o = b.querySelector(".ctlico"); if (o) o.remove();
        var s = el("span", "ctlico"); s.append(ico(skillIco(x), 20)); b.insertBefore(s, b.firstChild); b._icoFor = b._id;
        // a long name shrinks to fit, never under 10.5 px; past that it ends in "…"
        var nm = b.querySelector("b"); if (nm) requestAnimationFrame(function () { var f = 12.5; nm.style.removeProperty("font-size"); while (nm.scrollWidth > nm.clientWidth + 1 && f > 10.5) { f -= .5; nm.style.setProperty("font-size", f + "px", "important"); } });
      });
    } catch (e) {}
    return r;
  };
})();
