"use strict";
/* For the automatic screenshot check on GitHub (emulator only, started by the app): puts the game in a fixed scene. */
function shotScene(sc) {
  try {
    gcat(); gstate();
    if (!G.st || G.st["new"] || !G.st.hero || !G.st.hero.job) { gcall("create", {job: "thief", name: "Tester", look: {}}); gcall("packseen"); gstate(); }
    [].forEach.call(document.querySelectorAll(".dexcard"), function (d) { d.remove(); });
    [].forEach.call(document.querySelectorAll("button"), function (b) { if (/^\s*Thanks!?\s*$/i.test(b.textContent) && b.offsetParent) b.click(); });
    if (/^adventure:/.test(sc)) {
      var z = +sc.split(":")[1] || 16;
      if (!WD.on) worldOn();
      var go = function () { var o = worldOrigin(); if (o && map && map.go) map.go(o.lat, o.lon, z); else setTimeout(go, 1000); };
      setTimeout(go, 1500);
    } else if (/^battle/.test(sc)) {
      if (typeof B !== "undefined" && B) return;
      gcall("encounter", {how: "explore"}); battleStart(G.st.fight);
    }
  } catch (e) { console.error("shotScene", e); }
}

// ---- v0.29c: Dragon Quest style status: small bars under each fighter instead of the big party cards ----
var _bdrawMini = bdraw;
bdraw = function () {
  _bdrawMini.apply(this, arguments);
  try {
    if (!B || !B.party) return;
    var hz = $("heroes"); if (!hz) return;
    B.party.forEach(function (u, i) {
      var d = hz.children[B.party.length - 1 - i]; if (!d) return;
      var m = d.querySelector(".mini");
      if (!m) { m = el("div", "mini"); d.append(m); }
      m.replaceChildren(el("b", "", u.name.length > 9 ? u.name.slice(0, 8) + "…" : u.name), bBar("hpbar", u.hp, u.mhp));
      if (u.msp) m.append(bBar("spbar", u.sp, u.msp));
      if (B.now === u && u.side !== "foe") { var bp = el("div", "bp"); for (var k = 0; k < 5; k++) bp.append(el("i", k < u.bp ? (k >= u.bp - B.boost ? "on use" : "on") : "")); m.append(bp); }
      d.classList.toggle("target", B.menu === "ally");
      d.onclick = function () { if (B.menu === "ally") bAct([u]); };
    });
  } catch (e) { console.warn(e); }
};
