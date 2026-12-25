"use strict";
/* v0.70b: a button on the map (and a row in Options > Display) shows or hides your team walking behind you (follow.js). */
var FOLT = {hide: false};
try { FOLT.hide = localStorage.getItem("wmt.follow") === "off"; } catch (e) {}
function foltSet(hide) {
  FOLT.hide = !!hide;
  try { localStorage.setItem("wmt.follow", FOLT.hide ? "off" : "on"); } catch (e) {}
  foltDraw();
}
function foltDraw() {
  var b = $("advfol"); if (!b) return;
  b.classList.toggle("off", FOLT.hide); b.setAttribute("aria-pressed", String(!FOLT.hide));
  b.setAttribute("aria-label", FOLT.hide ? "Show your team on the map" : "Hide your team on the map");
}
(function () {
  if (typeof folOn === "function") { var _on = folOn; folOn = function () { return FOLT.hide ? false : _on.apply(this, arguments); }; }
  var side = $("advside");
  if (side && !$("advfol")) {
    var b = document.createElement("button"); b.id = "advfol"; b.dataset.ico = "person";
    b.append(el("i", "foltx"));
    try { whenArt(function () { if (!b.querySelector("canvas.ico")) b.prepend(ico("person", 24)); }); } catch (e) {}
    b.onclick = function () { foltSet(!FOLT.hide); toast(FOLT.hide ? "Your team stays out of sight" : "Your team walks with you"); };
    side.append(b); foltDraw();
  }
  if (typeof m3Groups === "function") {
    var _g = m3Groups;
    m3Groups = function () {
      var g = _g.apply(this, arguments);
      if (g.display) g.display.rows.push({id: "follow", label: "Team on the map", help: "Your team walks behind you on the map. Hide them for a clearer view.", kind: "pick", vals: ["Hidden", "Shown"],
        get: function () { return FOLT.hide ? 0 : 1; }, set: function (v) { foltSet(!v); }});
      return g;
    };
  }
})();
