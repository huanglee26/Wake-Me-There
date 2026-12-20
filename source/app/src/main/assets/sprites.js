"use strict";
/* v0.31e: hand-made monster art. Pixel sprites (art/mon/<id>.png) in battle and on the map,
   HD portraits (art/hd/<id>.webp) on cards and in the bestiary. Monsters without new art keep their old look. */
var MON_PIX = {}, MON_HD = {};
["alleycat", "anansi", "armor", "aswang", "babayaga", "bakunawa", "bandit", "bee", "beetle", "bigbadwolf", "bigfoot", "boar", "boitata", "bomb", "bulgasari", "bunyip", "cait", "candywitch", "chimera", "chupacabra", "cultist", "curupira", "dokkaebi", "domovoi", "dragon", "dropbear", "duneskink", "duwende", "emberfox", "frogprince", "gargoyle", "gleam", "goblin", "golemite", "gutterhound", "hydra", "icewolf", "imp", "inkanyamba", "ironbeetle", "jackalope", "jiangshi", "jorogumo", "kappa", "kapre", "kelpie", "kitsune", "kobold", "kraken", "krampus", "leprechaun", "leviathan", "lich", "llorona", "manananggal", "mimic", "minotaur", "monaciello", "mossling", "mushroom", "naga", "nessie", "nian", "nykur", "ogopogo", "oni", "orangminyak", "rat", "redcap", "rogueblade", "saci", "sasabonsam", "scrapgolem", "sigbin", "sirena", "slime", "spider", "streetbrute", "taniwha", "tengu", "thornhog", "tikbalang", "titan", "tiyanak", "tokoloshe", "tortoise", "venomwasp", "wendigo", "yukionna", "yulecat"].forEach(function (k) { MON_PIX[k] = 1; });
["alleycat", "anansi", "armor", "aswang", "babayaga", "bakunawa", "bandit", "bee", "beetle", "bigbadwolf", "bigfoot", "boar", "boitata", "bomb", "bulgasari", "bunyip", "cait", "candywitch", "chimera", "chupacabra", "cultist", "curupira", "dokkaebi", "domovoi", "dragon", "dropbear", "duneskink", "duwende", "emberfox", "frogprince", "gargoyle", "gleam", "goblin", "golemite", "gutterhound", "hydra", "icewolf", "imp", "inkanyamba", "ironbeetle", "jackalope", "jiangshi", "jorogumo", "kappa", "kapre", "kelpie", "kitsune", "kobold", "kraken", "krampus", "leprechaun", "leviathan", "lich", "llorona", "manananggal", "mimic", "minotaur", "monaciello", "mossling", "mushroom", "naga", "nessie", "nian", "nykur", "ogopogo", "oni", "orangminyak", "rat", "redcap", "rogueblade", "saci", "sasabonsam", "scrapgolem", "sigbin", "sirena", "slime", "spider", "streetbrute", "taniwha", "tengu", "thornhog", "tikbalang", "titan", "tiyanak", "tokoloshe", "tortoise", "venomwasp", "wendigo", "yukionna", "yulecat"].forEach(function (k) { MON_HD[k] = 1; });
delete MON_SPR.slime; delete MON_SPR.gleam; // the slimes have new art now
var MON_IMG = {};
function monImg(src) { var i = MON_IMG[src]; if (!i) { i = new Image(); i.decoding = "async"; i.src = src; MON_IMG[src] = i; } return i; }
function monVariantFilter(v) { return v === 1 ? "hue-rotate(160deg) saturate(1.4)" : v === 2 ? "sepia(1) saturate(3) hue-rotate(-12deg) brightness(1.2)" : ""; }
/** A pixel sprite as a 64 x 64 canvas, drawn as soon as its picture has loaded. */
function pixCanvas(id, v) {
  var cv = document.createElement("canvas"); cv.width = cv.height = 64; cv.className = "monpix" + (v === 2 ? " ultra" : v === 1 ? " rare" : "");
  var f = monVariantFilter(v); if (f) cv.style.filter = f;
  var im = monImg("art/mon/" + id + ".png");
  var draw = function () { var g = cv.getContext("2d"); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 64, 64); g.drawImage(im, 0, 0, 64, 64); };
  if (im.complete && im.naturalWidth) draw(); else im.addEventListener("load", draw);
  return cv;
}
var _monsterCanvasArt = monsterCanvas;
monsterCanvas = function (id, v) { return MON_PIX[id] ? pixCanvas(id, v) : _monsterCanvasArt.apply(this, arguments); };
var _monsterLiveArt = monsterLive;
monsterLive = function (id, v, size) { return MON_PIX[id] ? pixCanvas(id, v) : _monsterLiveArt.apply(this, arguments); };
/** The card portrait: the HD painting when there is one, otherwise the sprite. */
function monsterHD(id, v) {
  if (!MON_HD[id]) return monsterCanvas(id, v);
  var im = new Image(); im.src = "art/hd/" + id + ".webp"; im.alt = ""; im.draggable = false;
  im.className = "monhd" + (v === 2 ? " ultra" : v === 1 ? " rare" : "");
  var f = monVariantFilter(v); if (f) im.style.filter = f;
  return im;
}
// load the sprites early, so the first battle and the map never show an empty frame
setTimeout(function () { Object.keys(MON_PIX).forEach(function (k) { monImg("art/mon/" + k + ".png"); }); }, 1500);
