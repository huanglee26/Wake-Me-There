/* v0.64 Bag, organized (Chat B). Replaces menu3's bagTab the way menu3 replaced the old one.
   - Kind chips: All, Healing, Battle, Spirit, Weapons, Armor, Trinkets, Tomes, Reagents (only kinds you hold).
   - All is split into sections with headers and counts; tap a header to fold it. Equipped gear comes first.
   - Weapons your class can't use sit at the end of Weapons, under "Other classes".
   - Copies of the same gear stack (×N). A search box finds an item by name. New sort: Newest first. */
var BAG_SECT = [
  ["eq", "Equipped"], ["heal", "Healing"], ["battle", "Battle"], ["spirit", "Spirit"],
  ["weapon", "Weapons"], ["armor", "Armor"], ["accessory", "Trinkets"], ["tome", "Tomes"], ["mat", "Reagents"], ["other", "Other"]
];
function bagKind(x) {
  var it = x.it;
  if (/^(weapon|armor|accessory|tome)$/.test(it.kind)) return it.kind; // tomes are held as items but read like gear
  return /^(heal|battle|spirit|mat)$/.test(it.cat) ? it.cat : "other";
}
bagTab = function (b, st) {
  var h = st.hero, shop = gcat().shop, arms = ((gcat().jobs || {})[h.job] || {}).arms || [], list = [], byGear = {}, order = 0;
  if (!BAG.fold) BAG.fold = {};
  if (BAG.cat === "gear") BAG.cat = "all"; // the old Gear chip is now split into Weapons, Armor, Trinkets and Tomes
  Object.keys(h.items || {}).forEach(function (id) { if (h.items[id] > 0 && shop[id]) list.push({id: id, n: h.items[id], it: shop[id], at: order++}); });
  (h.owned || []).forEach(function (id) {
    if (!shop[id]) return;
    if (byGear[id]) { byGear[id].n++; byGear[id].at = order++; return; }
    list.push(byGear[id] = {id: id, n: 1, it: shop[id], gear: true, at: order++});
  });
  var isEq = function (x) { return x.gear && (h.weapon === x.id || h.armor === x.id || h.acc === x.id || h.acc2 === x.id); };
  var off = function (x) { return x.gear && x.it.kind === "weapon" && arms.indexOf(x.it.type) < 0; };
  var have = {}; list.forEach(function (x) { have[bagKind(x)] = (have[bagKind(x)] || 0) + 1; });
  // kind chips: only the kinds you hold
  var chips = el("div", "m3chiprow bagchips");
  [["all", "All"]].concat(BAG_SECT.filter(function (s) { return s[0] !== "eq" && have[s[0]]; })).forEach(function (c) {
    var x = m3btn("m3fchip" + (BAG.cat === c[0] ? " on" : ""), [document.createTextNode(c[1])], function () { BAG.cat = c[0]; gameDraw(); });
    x.setAttribute("aria-pressed", BAG.cat === c[0]); chips.append(x);
  });
  if (BAG.cat !== "all" && !have[BAG.cat]) BAG.cat = "all";
  b.append(chips);
  list = list.filter(function (x) { return BAG.cat === "all" || bagKind(x) === BAG.cat; });
  var SORTS = [["rar", "Rarest first"], ["power", "Strongest first"], ["new", "Newest first"], ["name", "By name"], ["n", "Most first"]], si = Math.max(0, SORTS.map(function (c) { return c[0]; }).indexOf(BAG.sort));
  var pw = function (it) { return (it.atk || 0) + (it.mag || 0) + (it.def || 0) + (it.mdef || 0) + (it.hp || 0) / 10 + (it.sp || 0) / 10; };
  list.sort(function (a, c) {
    return BAG.sort === "name" ? a.it.name.localeCompare(c.it.name) : BAG.sort === "n" ? c.n - a.n || a.it.name.localeCompare(c.it.name)
      : BAG.sort === "new" ? c.at - a.at : BAG.sort === "power" ? pw(c.it) - pw(a.it) || (c.it.rar || 0) - (a.it.rar || 0)
      : (c.it.rar || 0) - (a.it.rar || 0) || a.it.name.localeCompare(c.it.name);
  });
  var total = list.reduce(function (s, x) { return s + x.n; }, 0);
  var row = el("div", "m3countrow");
  row.append(el("span", "", list.length ? total + (total === 1 ? " item" : " items") + (total !== list.length ? " · " + list.length + " kinds" : "") : "Nothing here yet"),
    m3btn("m3sortbtn", [document.createTextNode(SORTS[si][1] + " "), m3svg("sort", 14)], function () { BAG.sort = SORTS[(si + 1) % SORTS.length][0]; gameDraw(); }, "Sort: " + SORTS[si][1] + ". Tap to change"));
  b.append(row);
  if (!list.length) { b.append(el("p", "sub", "Monster drops range from Normal to Mythical.")); return; }
  // search by name, filtered in place so the keyboard stays open
  var q = el("input", "bagfind"); q.type = "search"; q.placeholder = "Find an item"; q.value = BAG.q || ""; q.setAttribute("aria-label", "Find an item by name");
  if (list.length > 15) b.append(q);
  var eqW = shop[h.weapon] || {}, eqA = shop[h.armor] || {};
  var cell = function (x) {
    var it = x.it, eq = isEq(x), no = off(x);
    var up = x.gear && !eq && !no && (it.kind === "weapon" ? (it.atk || 0) + (it.mag || 0) > (eqW.atk || 0) + (eqW.mag || 0) : it.kind === "armor" ? (it.def || 0) + (it.mdef || 0) > (eqA.def || 0) + (eqA.mdef || 0) : false);
    var t = m3btn("m3cell r" + (it.rar || 0) + (no ? " off" : ""), [gearIco(x.id, it.kind === "weapon" ? it.type : it.kind === "armor" ? "shield" : it.kind === "mat" ? "gem" : "potion", 30)], function () { bagCard(x, eq); m3Sheet(); },
      it.name + ", " + rarName(it.rar) + (x.n > 1 ? ", " + x.n + " held" : "") + (eq ? ", equipped" : "") + (up ? ", stronger than yours" : "") + (no ? ", not your class" : ""));
    t.dataset.name = it.name.toLowerCase();
    if (eq) t.append(el("i", "m3eq", "E"));
    if (up) t.append(el("i", "m3up", "▲"));
    if (x.n > 1) t.append(el("i", "m3n", "×" + x.n));
    return t;
  };
  var grid = function (xs) { var g = el("div", "m3grid"); xs.forEach(function (x) { g.append(cell(x)); }); return g; };
  if (BAG.cat !== "all") {
    var mine = list.filter(function (x) { return !off(x); }), others = list.filter(off);
    b.append(grid(mine));
    if (others.length) { b.append(el("p", "bagsub", "Other classes · " + others.length)); b.append(grid(others)); }
  } else {
    BAG_SECT.forEach(function (s) {
      var xs = s[0] === "eq" ? list.filter(isEq) : list.filter(function (x) { return !isEq(x) && bagKind(x) === s[0]; });
      if (!xs.length) return;
      var sec = el("section", "bagsec" + (BAG.fold[s[0]] ? " folded" : "")), n = xs.reduce(function (a, x) { return a + x.n; }, 0);
      var hd = m3btn("bagsech", [el("b", "", s[1]), el("span", "", String(n)), el("i", "", BAG.fold[s[0]] ? "▸" : "▾")], function () { BAG.fold[s[0]] = !BAG.fold[s[0]]; gameDraw(); },
        s[1] + ", " + n + (BAG.fold[s[0]] ? ", folded. Tap to open" : ". Tap to fold"));
      hd.setAttribute("aria-expanded", !BAG.fold[s[0]]);
      sec.append(hd);
      // folded sections keep their cells (hidden by style), so a search still finds them
      var mine = xs.filter(function (x) { return !off(x); }), others = xs.filter(off);
      if (mine.length) sec.append(grid(mine));
      if (others.length) { sec.append(el("p", "bagsub", "Other classes · " + others.length)); sec.append(grid(others)); }
      b.append(sec);
    });
  }
  var find = function () {
    BAG.q = q.value; var w = q.value.trim().toLowerCase();
    b.classList.toggle("bagfinding", !!w);
    [].forEach.call(b.querySelectorAll(".m3cell"), function (c) { c.hidden = !!w && (c.dataset.name || "").indexOf(w) < 0; });
    [].forEach.call(b.querySelectorAll(".m3grid"), function (g) { g.hidden = !!w && !g.querySelector(".m3cell:not([hidden])"); });
    [].forEach.call(b.querySelectorAll(".bagsub"), function (p) { var g = p.nextElementSibling; p.hidden = !!(g && g.hidden); });
    [].forEach.call(b.querySelectorAll(".bagsec"), function (s) { s.hidden = !!w && !s.querySelector(".m3cell:not([hidden])"); });
  };
  q.addEventListener("input", find);
  if (q.value) find();
};
