/* v0.26: accessories (rings, charms, amulets) in two slots, and the Seer's Lens. */

var ACC_IX = {x_copper: 0, x_charm: 1, x_beads: 2, x_band: 3, x_feather: 4, x_amulet: 5, x_bracer: 6, x_heart: 7, x_anting: 8, x_magatama: 9, x_evileye: 10, x_brisingamen: 11, x_draupnir: 12, x_lens: 13};
var ACC_IMG = null;
function accIco(id, size) {
  var cv = document.createElement("canvas"); cv.width = cv.height = 32; cv.className = "ico rv";
  if (size) cv.style.width = cv.style.height = size + "px";
  var draw = function () { var g = cv.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(ACC_IMG, ACC_IX[id] * 32, 0, 32, 32, 0, 0, 32, 32); };
  if (!ACC_IMG) { ACC_IMG = new Image(); ACC_IMG.src = "art/acc.png"; }
  if (ACC_IMG.complete && ACC_IMG.naturalWidth) draw(); else ACC_IMG.addEventListener("load", draw);
  return cv;
}
var _gearIcoAcc = gearIco;
gearIco = function (id, fallback, size) { return ACC_IX[id] != null && !(window.ITEM2 && ITEM2[id]) ? accIco(id, size) : _gearIcoAcc(id, fallback, size); }; // v0.45: the new item icons first

var STAT_SHORT = {hp: "HP", sp: "SP", atk: "ATK", mag: "MAG", def: "DEF", mdef: "MDEF", spd: "SPD", dex: "DEX"};
function accBonus(it) {
  return Object.keys(STAT_SHORT).filter(function (k) { return it[k]; }).map(function (k) { return "+" + it[k] + " " + STAT_SHORT[k]; }).join(" · ");
}
var _itemTextAcc = itemText;
itemText = function (it) {
  if (it.kind === "accessory") return accBonus(it) + (it.d ? ". " + it.d : "");
  return _itemTextAcc(it);
};

// the item card: wear or take off
var _bagCardAcc = bagCard;
bagCard = function (x, eq) {
  _bagCardAcc(x, eq);
  if (!x.it || x.it.kind !== "accessory") return;
  var inner = document.querySelector(".dexcard:last-of-type .gcard"); if (!inner) return;
  [].forEach.call(inner.querySelectorAll("button.gbig"), function (b) { if (/Equip/.test(b.textContent)) b.remove(); });
  var h = G.st.hero, on = h.acc === x.id || h.acc2 === x.id;
  var b = btn(on ? "Unequip" : (h.acc && h.acc2 ? "Equip (replaces " + (gcat().shop[h.acc2] || {}).name + ")" : "Equip"), function () {
    var r = gcall("equip", {id: x.id}); if (r.error) return toast(r.error);
    inner.parentNode.remove(); gstate(); gameDraw();
  });
  b.className = "gbig"; inner.insertBefore(b, inner.querySelector("button.plain"));
};

// the Hero tab: two accessory slots under the gear
var _heroTabAcc = heroTab;
heroTab = function (b, st) {
  var r = _heroTabAcc(b, st);
  try { accSection(b, st); } catch (e) {}
  return r;
};
function accSection(b, st) {
  var h = st.hero, shop = gcat().shop, own = (h.owned || []).filter(function (id) { return shop[id] && shop[id].kind === "accessory"; });
  var box = el("details", "gearsec2 accsec"); box.open = true;
  box.append(el("summary", "", "Trinkets · " + [h.acc, h.acc2].filter(Boolean).length + "/2 equipped"));
  var slots = el("div", "accslots");
  [h.acc, h.acc2].forEach(function (id, i) {
    var s = el("div", "accslot" + (id ? "" : " empty"));
    if (id && shop[id]) { s.append(accIco(id, 32), el("b", "", shop[id].name), el("small", "", accBonus(shop[id]))); s.onclick = function () { bagCard({id: id, it: shop[id], n: 1, gear: true}, true); }; }
    else s.append(el("b", "", "Empty"), el("small", "hint", "Trinket slot: rings, charms, amulets"));
    slots.append(s);
  });
  box.append(slots);
  var rest = own.filter(function (id) { return id !== h.acc && id !== h.acc2; });
  if (rest.length) {
    var g = el("div", "accrest");
    rest.sort(function (a, c) { return (shop[c].rar || 0) - (shop[a].rar || 0); }).forEach(function (id) {
      var t = el("button", "acctile r" + (shop[id].rar || 0)); t.append(accIco(id, 28), el("span", "", shop[id].name));
      t.onclick = function () { bagCard({id: id, it: shop[id], n: 1, gear: true}, false); };
      g.append(t);
    });
    box.append(g);
  } else if (!own.length) box.append(el("p", "sub hint", "Sold by armorers and merchants. The rarest drop from monsters."));
  b.append(box);
}
