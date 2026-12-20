"use strict";
/* For the automatic screenshot check on GitHub (emulator only, started by the app): puts the game in a fixed scene. */
function shotScene(sc) {
  try {
    gcat(); gstate();
    if (!G.st || G.st["new"] || !G.st.hero || !G.st.hero.job) { gcall("create", {job: "thief", name: "Tester", look: {}}); gcall("packseen"); gstate(); }
    [].forEach.call(document.querySelectorAll(".dexcard"), function (d) { d.remove(); });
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
