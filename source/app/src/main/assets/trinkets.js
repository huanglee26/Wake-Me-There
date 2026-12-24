/* v0.64 trinket icons (Chat B): the 30 trinkets added after art/acc.png had no picture.
   art/trinkets.png (one row of 32 px cells, sealed private art) holds them; ACC_IX keeps the older ones. */
var TRK_IX = {x_silverring: 0, x_leatherwrap: 1, x_pendantvigor: 2, x_bellanklet: 3, x_scarab: 4, x_quillbrooch: 5, x_emberring: 6,
  x_frostring: 7, x_stormring: 8, x_galering: 9, x_salamander: 10, x_selkie: 11, x_grounding: 12, x_hawkeye: 13, x_spurs: 14,
  x_thornband: 15, x_vampfang: 16, x_aegis: 17, x_hourglass: 18, x_sunstone: 19, x_nightstone: 20, x_mutya: 21, x_omamori: 22,
  x_tumbaga: 23, x_hamsa: 24, x_scarabgold: 25, x_gungnirtip: 26, x_megingjord: 27, x_andvaranaut: 28, x_cintamani: 29};
var TRK_IMG = null;
function trkIco(id, size) {
  var cv = document.createElement("canvas"); cv.width = cv.height = 32; cv.className = "ico rv";
  if (size) cv.style.width = cv.style.height = size + "px";
  var draw = function () { var g = cv.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(TRK_IMG, TRK_IX[id] * 32, 0, 32, 32, 0, 0, 32, 32); };
  if (!TRK_IMG) { TRK_IMG = new Image(); TRK_IMG.src = "art/trinkets.png"; }
  if (TRK_IMG.complete && TRK_IMG.naturalWidth) draw(); else TRK_IMG.addEventListener("load", draw);
  return cv;
}
var _accIcoTrk = accIco;
accIco = function (id, size) {
  if (ACC_IX[id] == null && TRK_IX[id] != null) return trkIco(id, size);
  if (ACC_IX[id] == null) return ico("star", size); // a trinket added later without a picture still shows something
  return _accIcoTrk(id, size);
};
var _gearIcoTrk = gearIco;
gearIco = function (id, fallback, size) {
  if (TRK_IX[id] != null && ACC_IX[id] == null && !(window.ITEM2 && ITEM2[id])) return trkIco(id, size);
  return _gearIcoTrk(id, fallback, size);
};
