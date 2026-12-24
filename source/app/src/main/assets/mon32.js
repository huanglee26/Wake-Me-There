/**
 * v0.66: monsters redrawn in the heroes' style (chibi, dark outline, bright colours), 32 x 32 px, by the owner with Gemini.
 * tools/mon32/import.py puts each one in art/mon32 and lists it in mon32list.js. Used in turn-based battles only:
 * dungeons and the map keep their art. Shiny, rare and ultra recolours still apply.
 */
var MON32 = {}, MON32_ON = false;
(window.MON32_IDS || []).forEach(function (k) { MON32[k] = true; });
if (typeof pixCanvas === "function") {
  var _pixCanvas32 = pixCanvas;
  pixCanvas = function (id, v) { return MON32_ON && MON32[id] ? artCanvas(id, v, "art/mon32/" + id + ".png", 32, "monpix mon32") : _pixCanvas32.apply(this, arguments); };
}
// only while the turn-based battle draws itself (dungeon fights draw elsewhere)
["bdraw", "battleStart"].forEach(function (name) {
  var f = window[name]; if (typeof f !== "function") return;
  window[name] = function () { var was = MON32_ON; MON32_ON = true; try { return f.apply(this, arguments); } finally { MON32_ON = was; } };
});
setTimeout(function () { Object.keys(MON32).forEach(function (k) { monImg("art/mon32/" + k + ".png"); }); }, 1600);
