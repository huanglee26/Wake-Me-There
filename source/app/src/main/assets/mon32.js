/**
 * v0.66: monsters redrawn in the heroes' style (chibi, dark outline, bright colours), 64 x 64 px, by the owner with Gemini.
 * tools/mon32/import.py puts each one in art/mon32 (and a 32 x 32 copy in art/mon32/map) and lists it in mon32list.js.
 * Used in turn-based battles and as overworld map icons; dungeons keep their art. Shiny, rare and ultra recolours still apply.
 */
var MON32 = {}, MON32_ON = false;
// v0.74: Driftward-style versions (tools/mondw/build.py): cleaned, outlined, height by tier, standing on the frame's floor.
// art/mondw for battles (64 x 64), art/mondw/map for the map (32 x 32). Same names as art/mon32.
var MON32_DIR = "art/mondw/", MON32_MAP = "art/mondw/map/";
(window.MON32_IDS || []).forEach(function (k) { MON32[k] = true; });
if (typeof pixCanvas === "function") {
  var _pixCanvas32 = pixCanvas;
  pixCanvas = function (id, v) { return MON32_ON && MON32[id] ? artCanvas(id, v, MON32_DIR + id + ".png", 64, "monpix mon32") : _pixCanvas32.apply(this, arguments); };
}
// overworld icons (map monsters, boss lairs, bounty flags): the 32 x 32 copy; the dungeon keeps its own sprites
if (typeof mapSprite === "function") {
  var _mapSprite32 = mapSprite;
  mapSprite = function (id, v) {
    var dg = document.getElementById("dungeon");
    if (MON32[id] && !(dg && !dg.hidden)) return artCanvas(id, v, MON32_MAP + id + ".png", 32, "monpix monmap mon32");
    return _mapSprite32.apply(this, arguments);
  };
}
// only while the turn-based battle draws itself (dungeon fights draw elsewhere)
["bdraw", "battleStart"].forEach(function (name) {
  var f = window[name]; if (typeof f !== "function") return;
  window[name] = function () { var was = MON32_ON; MON32_ON = true; try { return f.apply(this, arguments); } finally { MON32_ON = was; } };
});
// each sprite loads when a battle first needs it (a canvas redraws itself once its picture arrives)
