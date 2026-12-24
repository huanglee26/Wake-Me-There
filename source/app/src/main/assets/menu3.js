/* v0.45: the minimal Adventure menu (the "Adventure menu" page of the Class system screens canvas).
 *  A slim header (portrait, name, level, HP/SP/XP bars, Lumens, Options), seven tabs at the bottom
 *  (Hero, Party, Cards, Skills, Bag, Craft, Guild), one section at a time behind a small switch,
 *  the seal card binder in its own Cards tab, an icon Bag with a detail sheet, a Hero status screen,
 *  and an Options window that drives the app's own settings. Everything the tabs drew before still works:
 *  this layer moves and restyles it, the tabs keep their data and their buttons. */
var M3 = {view: {}, text: "m", calm: false};
try { Object.assign(M3, JSON.parse(localStorage.getItem("wmt.m3") || "{}")); } catch (e) {}
function m3Save() { try { localStorage.setItem("wmt.m3", JSON.stringify({view: M3.view, text: M3.text, calm: M3.calm})); } catch (e) {} }
function m3Body() {
  document.body.classList.toggle("m3text-s", M3.text === "s");
  document.body.classList.toggle("m3text-l", M3.text === "l");
  document.body.classList.toggle("m3calm", !!M3.calm);
}
m3Body();

var M3_ICO = {
  hero: "M5 15a7 7 0 0 1 14 0v4H5zM9 15v4M15 15v4", party: "M9 11a3 3 0 1 0 0-6a3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M18 20a5 5 0 0 0-3-5",
  cards: "M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM12 8l3 4-3 4-3-4z", skills: "M12 3l2.6 5.6 6 .7-4.4 4.1 1.2 6L12 16.4l-5.4 3 1.2-6-4.4-4.1 6-.7z",
  bag: "M6 8h12l1 12H5zM9 8a3 3 0 0 1 6 0", craft: "M4 9h11l5-3v4l-4 2v3H8v-3L4 11zM9 15l-2 5h10l-2-5", guild: "M4 11l8-7 8 7M6 10v10h12V10M10 20v-5h4v5",
  shop: "M4 9l2-5h12l2 5M4 9h16v11H4zM9 20v-6h6v6", gear: "M12 15a3 3 0 1 0 0-6a3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1",
  back: "M15 5l-7 7 7 7", close: "M6 6l12 12M18 6L6 18", sort: "M8 4v16M4 16l4 4 4-4M16 20V4M12 8l4-4 4 4", tree: "M6 8.5a2.5 2.5 0 1 0 0-5a2.5 2.5 0 0 0 0 5zM18 14.5a2.5 2.5 0 1 0 0-5a2.5 2.5 0 0 0 0 5zM6 20.5a2.5 2.5 0 1 0 0-5a2.5 2.5 0 0 0 0 5zM8.5 6.5l7 4.5M8.5 17.5l7-4.5",
  journey: "M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12zM12 11a2 2 0 1 0 0-4a2 2 0 0 0 0 4z", adventure: "M14 4h6v6l-9 9-3-3zM5 16l3 3M4 20l2-2",
  display: "M3 12s3-7 9-7 9 7 9 7-3 7-9 7-9-7-9-7zM12 15a3 3 0 1 0 0-6a3 3 0 0 0 0 6z", sound: "M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11",
  system: "M12 15a3 3 0 1 0 0-6a3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1", plus: "M12 7v10M7 12h10"
};
function m3svg(name, size) {
  var ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", size || 22); s.setAttribute("height", size || 22); s.setAttribute("aria-hidden", "true");
  s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "1.9"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
  p.setAttribute("d", M3_ICO[name] || name); s.append(p); return s;
}
function m3btn(cls, kids, fn, label) {
  var b = document.createElement("button"); b.type = "button"; b.className = cls; (kids || []).forEach(function (k) { if (k != null) b.append(k); });
  if (label) b.setAttribute("aria-label", label); b.onclick = fn; return b;
}
function m3bar(cls, now, max) { var d = el("div", "m3bar " + cls), i = el("i"); i.style.width = Math.max(0, Math.min(100, Math.round(now / Math.max(1, max) * 100))) + "%"; d.append(i); return d; }
/** 3,663 · 48,210 · 512K · 9.9M: Lumens that always fit the header. */
function m3short(n) { return n < 100000 ? n.toLocaleString() : n < 1000000 ? Math.floor(n / 1000) + "K" : (Math.floor(n / 100000) / 10) + "M"; }
function m3pct(now, max) { return Math.max(0, Math.min(100, Math.round(now / Math.max(1, max) * 100))); }

// ---------- the frame: header, tabs, views ----------
var _gameDrawM3 = gameDraw;
gameDraw = function () {
  var r = _gameDrawM3.apply(this, arguments);
  try { m3(); } catch (e) { console.error("m3", e); }
  return r;
};
function m3Tabs(st) {
  var t = [["hero", "Hero"], ["party", "Party"], ["cards", "Cards"], ["skills", "Skills"], ["bag", "Bag"], ["craft", "Craft"], ["guild", "Guild"]];
  if (G.shop) t.push(["shop", "Shop"]);
  return t;
}
function m3() {
  var game = $("game"), b = $("gbody"), st = G.st || {};
  var old = $("m3nav"); if (old) old.remove();
  if (typeof CT === "object" && CT.dock && G.tab !== "skills") ctClose(); // v0.45: the docked class tree belongs to the Skills tab
  if (!b || !st.hero || st["new"] || G.creating) { game.classList.remove("m3"); return; }
  game.classList.add("m3");
  [].forEach.call(b.querySelectorAll(":scope > .u2banner, :scope > .ghead, :scope > #gtabs, :scope > .tabs, :scope > .stepline"), function (x) { x.remove(); });
  b.prepend(m3Head(st));
  // bottom tabs
  var nav = el("nav"); nav.id = "m3nav"; nav.setAttribute("aria-label", "Adventure menu");
  var badges = {party: typeof readyRecruits === "function" ? readyRecruits(st) : 0, skills: typeof ctRules === "function" && ctRules(ctSave()) ? 0 : (st.stats || {}).points || 0}; // v0.45: old skill points no longer count once the class tree rules
  m3Tabs(st).forEach(function (t) {
    var on = G.tab === t[0], ic = el("span", "m3ti"); ic.append(m3svg(t[0], 22));
    var n = badges[t[0]]; if (n) ic.append(el("i", "m3badge", n > 99 ? "99+" : String(n)));
    else if (t[0] === "skills" && st.xpHalved) ic.append(el("i", "m3dot"));
    var x = m3btn("m3tab" + (on ? " on" : ""), [ic, el("span", "m3tl", t[1])], function () { G.tab = t[0]; game.scrollTop = 0; gameDraw(); });
    if (on) x.setAttribute("aria-current", "page");
    nav.append(x);
  });
  game.append(nav);
  var fn = {hero: m3Hero, party: m3Party, skills: m3Skills, craft: m3Craft, guild: m3Guild}[G.tab];
  if (fn) fn(b, st);
}
function m3Head(st) {
  var h = st.hero, s = st.stats || {}, cur = st.cur || {}, head = el("div", "m3head");
  var back = m3btn("m3icon", [m3svg("back", 22)], function () { var g = $("gshut"); if (g) g.click(); }, "Close the adventure");
  var face = el("div", "m3face"); try { face.append(heroCanvas(h.look, h.job, s.wtype)); } catch (e) {}
  var mid = el("div", "m3who"), line = el("div", "m3line");
  var cls = s.rankName || s.clsName || ((gcat().jobs || {})[h.job] || {}).name || "";
  line.append(el("b", "", h.name || "Hero"), el("span", "", "Lv " + st.level));
  line.title = (h.name || "Hero") + " · Lv " + st.level + " · " + cls;
  var bars = el("div", "m3bars");
  var hp = cur.hp != null ? cur.hp : s.hp, sp = cur.sp != null ? cur.sp : s.sp;
  bars.append(m3bar("hp", hp, s.hp), m3bar("sp", sp, s.sp), m3bar("xp", h.xp - st.xpFrom, st.xpNext - st.xpFrom));
  bars.setAttribute("aria-label", "HP " + hp + " of " + s.hp + ", SP " + sp + " of " + s.sp + ", " + m3pct(h.xp - st.xpFrom, st.xpNext - st.xpFrom) + "% to the next level");
  mid.append(line, bars);
  var coin = el("div", "m3coin"); coin.append(el("i", "m3coinic"), el("span", "", m3short(st.coins || 0)));
  coin.setAttribute("aria-label", (st.coins || 0).toLocaleString() + " Lumens");
  var opt = m3btn("m3icon", [m3svg("gear", 22)], function () { m3Options("adventure"); }, "Options");
  head.append(back, face, mid, coin, opt);
  return head;
}

/* Views: one section of a tab at a time. groups: [[label, test(h2 text) or null]], the first group also takes what comes before any heading. */
function m3Views(b, key, groups, place) {
  var cur = M3.view[key] != null ? M3.view[key] : 0; if (cur >= groups.length) cur = 0;
  var kids = [].slice.call(b.children).filter(function (x) { return !x.classList.contains("m3head"); });
  var g = 0;
  kids.forEach(function (x) {
    if (x.tagName === "H2") { var t = x.textContent, f = -1; groups.forEach(function (q, i) { if (f < 0 && q[1] && q[1].test(t)) f = i; }); g = f < 0 ? g : f; }
    var pin = place && place(x); x.dataset.m3v = pin != null ? pin : g;
    x.hidden = +x.dataset.m3v !== cur;
  });
  var seg = el("div", "m3seg"); seg.setAttribute("role", "tablist");
  groups.forEach(function (q, i) {
    var x = m3btn(i === cur ? "on" : "", [document.createTextNode(q[0])], function () { M3.view[key] = i; m3Save(); $("game").scrollTop = 0; gameDraw(); });
    x.setAttribute("role", "tab"); x.setAttribute("aria-selected", i === cur); seg.append(x);
  });
  b.querySelector(".m3head").after(seg);
  var shown = kids.filter(function (x) { return !x.hidden; });
  if (!shown.length) { var e = el("p", "sub m3empty", "Nothing here yet."); seg.after(e); }
  return cur;
}

// ---------- Hero ----------
function m3Hero(b, st) {
  var h = st.hero, s = st.stats || {}, shop = gcat().shop || {}, cur = st.cur || {};
  var box = el("div", "m3status");
  var cls = s.rankName || s.clsName || ((gcat().jobs || {})[h.job] || {}).name || "";
  var top = el("div", "m3stTop"); top.append(el("h2", "m3name", h.name || "Hero"));
  var chips = el("div", "m3chips"); chips.append(el("span", "m3chip dark", cls + " · Lv " + st.level));
  if (s.rank != null && (gcat().rankNames || [])[s.rank]) chips.append(el("span", "m3chip", gcat().rankNames[s.rank]));
  top.append(chips); box.append(top);
  var slot = function (label, id) {
    var it = id && shop[id], w = el("div", "m3slotw"), t;
    if (it) {
      t = m3btn("m3slot r" + (it.rar || 0), [gearIco(id, it.kind === "weapon" ? it.type : it.kind === "armor" ? "shield" : "star", 30)], function () { bagCard({id: id, n: 1, it: it, gear: true}, true); m3Sheet(); }, label + ": " + it.name);
    } else { t = el("div", "m3slot empty"); t.append(m3svg("plus", 22)); t.setAttribute("aria-label", label + ": empty"); t.setAttribute("role", "img"); }
    w.append(t, el("span", "", label)); return w;
  };
  var row = el("div", "m3doll"), L = el("div", "m3col"), R = el("div", "m3col"), mid = el("div", "m3sprite");
  L.append(slot("Weapon", h.weapon), slot("Armor", h.armor));
  R.append(slot("Trinket", h.acc), slot("Trinket", h.acc2));
  try { var cv = heroCanvas(h.look, h.job, s.wtype); cv.setAttribute("role", "img"); cv.setAttribute("aria-label", (h.name || "Your hero") + "'s sprite"); mid.append(cv); } catch (e) {}
  mid.append(el("i", "m3plinth"));
  row.append(L, mid, R); box.append(row);
  var bars = el("div", "m3vitals");
  var hp = cur.hp != null ? cur.hp : s.hp, sp = cur.sp != null ? cur.sp : s.sp;
  [["HP", "hp", hp, s.hp, hp + " / " + s.hp], ["SP", "sp", sp, s.sp, sp + " / " + s.sp], ["XP", "xp", h.xp - st.xpFrom, st.xpNext - st.xpFrom, m3pct(h.xp - st.xpFrom, st.xpNext - st.xpFrom) + "% to Lv " + (st.level + 1)]].forEach(function (v) {
    var r = el("div", "m3vital"); r.append(el("span", "m3tag", v[0]), m3bar(v[1], v[2], v[3]), el("b", "", v[4])); bars.append(r);
  });
  box.append(bars);
  var grid = el("div", "m3stats");
  [["ATK", s.atk], ["MAG", s.mag], ["DEF", s.def], ["MDEF", s.mdef], ["SPD", s.spd], ["DEX", s.dex]].forEach(function (v) {
    if (v[1] == null) return; var c = el("div", "m3stat"); c.append(el("span", "m3tag", v[0]), el("b", "", String(v[1]))); grid.append(c);
  });
  box.append(grid);
  try { var rc = typeof rlCard === "function" && rlCard(); if (rc) box.append(rc); } catch (e) {} // v0.45: real life for the bound hybrid
  if (typeof ctOpen === "function") box.append(m3btn("m3big", [m3svg("tree", 18), document.createTextNode(" Class tree")], ctOpen));
  b.querySelector(".m3head").after(box);
  var cur2 = m3Views(b, "hero", [["Status", null], ["Gear", /^Gear/], ["Style", /^(Mount|Titles|Passport|Look)/]], function (x) {
    if (x === box) return 0;
    if (x.matches(".gcard") && /Use (Potion|Ether)|HP comes back/.test(x.textContent)) { x.classList.add("m3rest"); return 0; }
    if (x.matches(".u2gear")) return 1;
    if ((x.tagName === "H2" && /^Stats/.test(x.textContent)) || x.matches(".statgrid")) return 9; // the status screen shows these
    if (x.matches("button.plain") && /look|job/i.test(x.textContent)) return 2;
    return null;
  });
  box.hidden = cur2 !== 0;
}

// ---------- Party (the binder moved to Cards) ----------
function m3Party(b, st) {
  var drop = false;
  [].slice.call(b.children).forEach(function (x) {
    if (x.tagName === "H2") drop = /^(Cards|Pet)$/.test(x.textContent.trim());
    if ((drop && !x.matches(".gcard.rows")) || x.matches(".gcard.evo, .designbtn, .binderhost")) x.remove(); // v0.45: Battle rows is kept
  });
  m3Views(b, "party", [["Team", /^Team/], ["Recruit", /^Recruit/]], function (x) { return x.matches(".gcard.rows, .teachrow") ? 0 : null; });
}

// ---------- Cards: the seal card binder ----------
function cardsTab(b, st) {
  var tmp = el("div"), keep = [], on = false;
  partyTab(tmp, st);
  [].slice.call(tmp.children).forEach(function (x) {
    if (x.tagName === "H2") on = /^(Cards|Pet)$/.test(x.textContent.trim());
    else if (on || x.matches(".gcard.evo")) keep.push(x);
  });
  if (!keep.length) b.append(el("p", "sub", "Seal a weakened monster in battle to start your binder."));
  keep.forEach(function (x) { b.append(x); });
}

// ---------- Skills ----------
function m3Skills(b, st) {
  var cur = m3Views(b, "skills", [["Class tree", /^Skill tree/], ["Arts", null], ["Trials", /^(Mastery|Adventurers)/], ["Subclass", null]], function (x) {
    if (x.matches(".ctbrowse")) return 3;
    if (x.matches(".ctentry")) return 0;
    if (x.matches(".skarr")) return 1;
    if (x.matches(".gcard.ladder, .gcard.asc, .gcard.xphalf")) return 2;
    return null;
  });
  // v0.45: once the class tree rules, the Class tree and Subclass tabs show the tree itself, docked in the tab
  if (typeof ctRules === "function" && ctRules(ctSave()) && (cur === 0 || cur === 3)) {
    [].forEach.call(b.querySelectorAll(":scope > .ctentry, :scope > .ctbrowse"), function (x) { x.hidden = true; });
    var e0 = b.querySelector(".m3empty"); if (e0) e0.remove();
    var was = CT.open && CT.dock && !!CT.browse === (cur === 3);
    if (!was) { try { ctConvert(); } catch (e) {} CT.sel = null; }
    CT.open = true; CT.dock = true; CT.browse = cur === 3 ? CT.browse || {} : null; ctDraw();
  } else if (typeof CT === "object" && CT.dock) ctClose();
}

// ---------- Craft ----------
function m3Craft(b, st) {
  var bar = b.querySelector(".u2craftbar");
  var cur = m3Views(b, "craft", [["Items", /^Items/], ["Gear", /^Forge/], ["Mounts", /^Mounts/]], function (x) { return x.matches(".u2craftbar") || (x.tagName === "P" && x === b.querySelector(".m3head").nextElementSibling) ? -1 : null; });
  [].forEach.call(b.querySelectorAll(":scope > h2"), function (x) { x.classList.add("m3quiet"); });
  if (bar) { bar.hidden = false; b.querySelector(".m3seg").after(bar); }
  [].forEach.call(b.querySelectorAll(":scope > p.sub"), function (p) { if (/Turn materials/.test(p.textContent)) p.remove(); });
}

// ---------- Guild ----------
function m3Guild(b, st) {
  m3Views(b, "guild", [["Season", null], ["Bounties", /^(Guild board|Shop bounties|Friends this week)/], ["Market", /^Market board/], ["Tower", /^Endless tower/], ["Records", /^(Your roads|Bestiary|Tavern rumors|Titles|Passport)/]]);
}

// ---------- Bag: icons only, details in a sheet ----------
var M3_RCOL = ["#8a8070", "#4f8a3c", "#3f6fb8", "#8a5bb0", "#c26d14", "#c23b5a", "#b08a1e"];
bagTab = function (b, st) {
  var h = st.hero, shop = gcat().shop, list = [], arms = ((gcat().jobs || {})[h.job] || {}).arms || [];
  Object.keys(h.items || {}).forEach(function (id) { if (h.items[id] > 0 && shop[id]) list.push({id: id, n: h.items[id], it: shop[id]}); });
  (h.owned || []).forEach(function (id) { if (shop[id]) list.push({id: id, n: 1, it: shop[id], gear: true}); });
  var chips = el("div", "m3chiprow");
  [["all", "All"], ["heal", "Healing"], ["battle", "Battle"], ["spirit", "Spirit"], ["mat", "Reagents"], ["gear", "Gear"]].forEach(function (c) {
    var x = m3btn("m3fchip" + (BAG.cat === c[0] ? " on" : ""), [document.createTextNode(c[1])], function () { BAG.cat = c[0]; gameDraw(); });
    x.setAttribute("aria-pressed", BAG.cat === c[0]); chips.append(x);
  });
  b.append(chips);
  list = list.filter(function (x) { return BAG.cat === "all" || (x.it.cat || "gear") === BAG.cat; });
  var SORTS = [["rar", "Rarest first"], ["power", "Strongest first"], ["name", "By name"], ["n", "Most first"]], si = Math.max(0, SORTS.map(function (c) { return c[0]; }).indexOf(BAG.sort));
  var pw = function (it) { return (it.atk || 0) + (it.mag || 0) + (it.def || 0) + (it.mdef || 0); };
  list.sort(function (a, c) { return BAG.sort === "name" ? a.it.name.localeCompare(c.it.name) : BAG.sort === "n" ? c.n - a.n : BAG.sort === "power" ? pw(c.it) - pw(a.it) || (c.it.rar || 0) - (a.it.rar || 0) : (c.it.rar || 0) - (a.it.rar || 0) || a.it.name.localeCompare(c.it.name); });
  var row = el("div", "m3countrow");
  row.append(el("span", "", list.length ? list.length + (list.length === 1 ? " item" : " items") : "Nothing here yet"),
    m3btn("m3sortbtn", [document.createTextNode(SORTS[si][1] + " "), m3svg("sort", 14)], function () { BAG.sort = SORTS[(si + 1) % SORTS.length][0]; gameDraw(); }, "Sort: " + SORTS[si][1] + ". Tap to change"));
  b.append(row);
  if (!list.length) { b.append(el("p", "sub", "Monster drops range from Normal to Mythical.")); return; }
  var eqW = shop[h.weapon] || {}, eqA = shop[h.armor] || {};
  var g = el("div", "m3grid");
  list.forEach(function (x) {
    var it = x.it, eq = x.gear && (h.weapon === x.id || h.armor === x.id || h.acc === x.id || h.acc2 === x.id);
    var off = x.gear && it.kind === "weapon" && arms.indexOf(it.type) < 0;
    var up = x.gear && !eq && !off && (it.kind === "weapon" ? (it.atk || 0) + (it.mag || 0) > (eqW.atk || 0) + (eqW.mag || 0) : it.kind === "armor" ? (it.def || 0) + (it.mdef || 0) > (eqA.def || 0) + (eqA.mdef || 0) : false);
    var t = m3btn("m3cell r" + (it.rar || 0) + (off ? " off" : ""), [gearIco(x.id, it.kind === "weapon" ? it.type : it.kind === "armor" ? "shield" : it.kind === "mat" ? "gem" : "potion", 30)], function () { bagCard(x, eq); m3Sheet(); },
      it.name + ", " + rarName(it.rar) + (x.n > 1 ? ", " + x.n + " held" : "") + (eq ? ", equipped" : "") + (up ? ", stronger than yours" : "") + (off ? ", not your class" : ""));
    if (eq) t.append(el("i", "m3eq", "E"));
    if (up) t.append(el("i", "m3up", "▲"));
    if (x.n > 1) t.append(el("i", "m3n", "×" + x.n));
    g.append(t);
  });
  b.append(g);
};
/** Turns the newest item card into a sheet at the bottom of the screen. */
function m3Sheet() {
  var all = document.querySelectorAll(".dexcard"), box = all[all.length - 1]; if (!box) return;
  box.classList.add("m3sheet");
  var inner = box.querySelector(".gcard"); if (!inner) return;
  var cls = [].filter.call(inner.classList, function (c) { return /^r\d$/.test(c); })[0];
  if (cls) inner.style.setProperty("--m3r", M3_RCOL[+cls.slice(1)] || M3_RCOL[0]);
}

// ---------- Options: the RPG settings window ----------
var M3O = {tab: "adventure", sel: null};
// v0.48: the Updates row says what the updater is doing
function m3UpdVal() {
  var a = m3App(), u = a.update || {}, g = u.stage || "";
  if (u.name && g === "loading") return "Downloading " + (u.percent || 0) + "%";
  if (u.name && g === "asking") return "Installing…";
  if (u.name && g === "later") return "v" + u.name + " ready";
  if (u.name && g !== "current") return "v" + u.name + " new";
  return "v" + (a.version || "");
}
function m3App() { try { return st || {}; } catch (e) { return {}; } }
function m3Click(id) { var x = $(id); if (x) x.click(); }
function m3Turn(key) { var x = document.querySelector('#set [data-turn="' + key + '"]'); if (x) x.click(); }
function m3Themes() {
  try { return Object.keys(THEMES).filter(function (t) { try { return owns("theme." + t); } catch (e) { return t === "normal"; } }); } catch (e) { return []; }
}
function m3Groups() {
  var a = m3App(), onOff = function (key) { return {kind: "pick", vals: ["Off", "On"], get: function () { return m3App()[key] ? 1 : 0; }, set: function () { m3Turn(key); }}; };
  var vol = $("vol"), name = $("name");
  return {
    journey: {label: "Journey", rows: [
      Object.assign({id: "bus", label: "Tap the bus to stop", help: "Stops the alarm only after 5 taps on a moving bus. No sleepy thumbs."}, onOff("game")),
      Object.assign({id: "light", label: "Blink the light", help: "Blinks the flashlight 20 seconds after the alarm starts."}, onOff("light")),
      Object.assign({id: "voice", label: "Ask people to wake me", help: "After 10 seconds, asks the people nearby out loud. It never says your stop."}, onOff("voice")),
      Object.assign({id: "ar", label: "AR screen saver", help: "After 40 seconds untouched on a trip: a black screen with the minimap. Black is see-through on AR glasses."}, onOff("arSaver"))
    ]},
    adventure: {label: "Adventure", rows: [
      {id: "speed", label: "Battle speed", help: "How fast battles play. Ultra skips most pauses between turns.", kind: "pick", vals: ["Normal", "Fast", "Ultra"],
        get: function () { return Math.max(0, Math.min(2, ((window.FF || 1) | 0) - 1)); }, set: function (v) { window.FF = v + 1; try { localStorage.setItem("rpgSpeed", v + 1); } catch (e) {} }},
      Object.assign({id: "hints", label: "Guide's whispers", help: "Short tips from the Guide in the adventure. Off keeps the tale free of them."}, onOff("hints")),
      {id: "name", label: "Your name", help: "The alarm calls you this, and friends see it.", kind: "text", el: name}
    ]},
    display: {label: "Display", rows: [
      {id: "look", label: "Look", help: "The look of the app and the adventure. Your hero and save stay the same.", kind: "pick",
        vals: m3Themes().map(function (t) { return THEMES[t].name; }),
        get: function () { var t = ""; try { t = theme; } catch (e) {} return Math.max(0, m3Themes().indexOf(t)); },
        set: function (v) { var ks = m3Themes(); if (ks[v] && typeof setTheme === "function") setTheme(ks[v]); if (typeof settings === "function") try { settings(); } catch (e) {} }},
      {id: "text", label: "Text size", help: "The size of words in the adventure menus.", kind: "pick", vals: ["Small", "Medium", "Large"],
        get: function () { return {s: 0, m: 1, l: 2}[M3.text] || 1; }, set: function (v) { M3.text = ["s", "m", "l"][v]; m3Save(); m3Body(); }},
      {id: "calm", label: "Reduce motion", help: "Calms screen shake, flashes and sliding menus.", kind: "pick", vals: ["Off", "On"],
        get: function () { return M3.calm ? 1 : 0; }, set: function (v) { M3.calm = !!v; m3Save(); m3Body(); }},
      {id: "style", label: "Map type", help: "How the map under your journey is drawn.", kind: "go", el: "style"},
      {id: "save", label: "Offline map", help: "Keeps the map for places with no signal.", kind: "go", el: "save"},
      {id: "mini", label: "Floating minimap", help: "Shows the minimap over other apps during a trip.", kind: "go", el: "mini"},
      {id: "tips", label: "Hints and tips", help: "Short explanations on each screen.", kind: "go", el: "tipsbtn"}
    ]},
    sound: {label: "Sound", rows: [
      {id: "sound", label: "Alarm sound", help: "The sound that wakes you at your stop.", kind: "go", el: "sound"},
      {id: "vol", label: "Loudness", help: "How loud the alarm rings.", kind: "pips", el: vol},
      Object.assign({id: "vib", label: "Vibrate", help: "Shakes the phone with the alarm."}, onOff("vibrate")),
      {id: "lang", label: "Voice", help: "The voice that asks people to wake you.", kind: "go", el: "lang"},
      {id: "line", label: "Your wake-up line", help: "What the voice says out loud. It never says your stop.", kind: "text", el: $("line")},
      {id: "test", label: "Test the alarm", help: "Rings the alarm in 10 seconds, just as on a trip.", kind: "go", el: "test", val: "In 10 s"}
    ]},
    system: {label: "System", rows: [
      {id: "upd", label: "Updates", help: "Checks for a new version.", kind: "go", el: "check", val: m3UpdVal()},
      Object.assign({id: "auto", label: "Install updates by itself", help: "Installs new versions while you are not using the app. Never during a trip."}, onOff("autoUpdate")),
      Object.assign({id: "simple", label: "Simple mode", help: "Just the travel alarm: no adventure, monsters or battles. Your hero waits until you turn this off."}, onOff("simple")),
      {id: "credits", label: "Art credits", help: "The artists whose work fills the world.", kind: "go", el: "credits"}
    ]}
  };
}
function m3Options(tab) {
  if (typeof settings === "function") try { settings(); } catch (e) {}
  if (tab) M3O.tab = tab;
  var old = $("m3opt"), keep = old ? old.querySelector(".m3olist").scrollTop : 0; if (old) old.remove();
  var G2 = m3Groups(), grp = G2[M3O.tab] || G2.adventure, a = m3App();
  if (!grp.rows.some(function (r) { return r.id === M3O.sel; })) M3O.sel = grp.rows[0].id;
  var o = el("div"); o.id = "m3opt"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Options");
  var top = el("div", "m3otop"); top.append(el("h1", "", "Options"), m3btn("m3icon", [m3svg("close", 22)], function () { o.remove(); }, "Close options"));
  var tabs = el("div", "m3otabs"); tabs.setAttribute("role", "tablist");
  var bad = typeof CHECKS !== "undefined" && a.ok && CHECKS.some(function (c) { return a.ok[c[0]] === false; });
  Object.keys(G2).forEach(function (k) {
    var ic = el("span", "m3ti"); ic.append(m3svg(k, 22)); if (k === "journey" && bad) ic.append(el("i", "m3dot"));
    var x = m3btn("m3otab" + (k === M3O.tab ? " on" : ""), [ic, el("span", "", G2[k].label)], function () { M3O.tab = k; M3O.sel = null; m3Options(); });
    x.setAttribute("role", "tab"); x.setAttribute("aria-selected", k === M3O.tab); tabs.append(x);
  });
  var list = el("div", "m3olist");
  if (M3O.tab === "journey" && typeof CHECKS !== "undefined" && a.ok) {
    CHECKS.forEach(function (c) {
      if (a.ok[c[0]] !== false) return;
      var w = el("div", "m3warn"); w.append(el("span", "", c[1]), m3btn("", [document.createTextNode("Fix")], function () { if (c[0] === "location") Phone.askLocation(); else Phone.fix(c[0]); }));
      list.append(w);
    });
    if (!bad) list.append(el("p", "m3ok", "The alarm is ready: every check passed."));
  }
  grp.rows.forEach(function (r) {
    var on = r.id === M3O.sel, row = el("div", "m3orow" + (on ? " on" : ""));
    var pick = function () { M3O.sel = r.id; m3Options(); };
    row.append(m3btn("m3olabel", [document.createTextNode(r.label)], pick));
    if (r.kind === "pick" || r.kind === "pips") {
      var cur = r.kind === "pips" ? Math.round((+(r.el && r.el.value) || 0) / 10) : r.get(), n = r.kind === "pips" ? 10 : r.vals.length;
      var step = function (d) { return function () {
        M3O.sel = r.id;
        if (r.kind === "pips") { var v = Math.max(1, Math.min(10, cur + d)); if (r.el) { r.el.value = v * 10; r.el.dispatchEvent(new Event("input", {bubbles: true})); r.el.dispatchEvent(new Event("change", {bubbles: true})); } }
        else r.set((cur + d + n) % n);
        setTimeout(m3Options, 60);
      }; };
      var val;
      if (r.kind === "pips") { val = el("span", "m3pips"); val.setAttribute("role", "img"); val.setAttribute("aria-label", r.label + " " + cur + " of 10"); for (var i = 0; i < 10; i++) val.append(el("i", i < cur ? "on" : "")); }
      else val = el("b", "m3oval", r.vals[cur] || "");
      row.append(m3btn("m3arrow", [document.createTextNode("◀")], step(-1), r.label + ": previous"), val, m3btn("m3arrow", [document.createTextNode("▶")], step(1), r.label + ": next"));
    } else if (r.kind === "go") {
      var src = $(r.el), shown = r.val != null ? r.val : src && src.querySelector("em") ? src.querySelector("em").textContent : src && src.getAttribute("role") === "switch" ? (src.getAttribute("aria-checked") === "true" ? "On" : "Off") : "";
      row.append(m3btn("m3ogo", [el("span", "", shown), m3svg("M9 5l7 7-7 7", 16)], function () {
        M3O.sel = r.id;
        if (r.el === "credits") { var d = document.querySelector("#set details.credits"); m3Note("Art credits", d ? d.querySelector("p").textContent : ""); return; }
        if (src) src.click(); setTimeout(m3Options, 120);
      }, r.label));
    } else if (r.kind === "text" && r.el) {
      var inp = document.createElement("input"); inp.className = "m3oinput"; inp.value = r.el.value; inp.maxLength = r.el.maxLength > 0 ? r.el.maxLength : 60; inp.placeholder = r.el.placeholder || "";
      inp.setAttribute("aria-label", r.label);
      inp.onfocus = function () { if (M3O.sel !== r.id) { M3O.sel = r.id; var hb = o.querySelector(".m3ohelp"); if (hb) { hb.firstChild.textContent = r.label; hb.lastChild.textContent = r.help; } } };
      inp.oninput = function () { r.el.value = inp.value; r.el.dispatchEvent(new Event("input", {bubbles: true})); };
      inp.onchange = function () { r.el.dispatchEvent(new Event("change", {bubbles: true})); };
      row.append(inp);
    }
    list.append(row);
  });
  var sel = grp.rows.filter(function (r) { return r.id === M3O.sel; })[0] || grp.rows[0];
  var help = el("div", "m3ohelp"); help.setAttribute("role", "status"); help.append(el("b", "", sel.label), el("span", "", sel.help));
  o.append(top, tabs, list, help);
  document.body.append(o);
  list.scrollTop = keep;
  m3Body();
}
function m3Note(title, text) {
  var box = el("div", "dexcard m3sheet"), inner = el("div", "gcard"); inner.append(el("h3", "", title), el("p", "", text));
  var c = btn("Close", function () { box.remove(); }); c.className = "plain"; inner.append(c); box.append(inner);
  box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box);
}
// the app's settings buttons open the Options window
window.addEventListener("load", function () {
  var open = function (t) { return function (e) { if (e) { e.preventDefault(); e.stopImmediatePropagation(); } m3Options(t); }; };
  [["gear", "adventure"], ["warn", "journey"], ["tbset", "adventure"], ["advset", "adventure"]].forEach(function (x) { var b = $(x[0]); if (b) b.onclick = open(x[1]); });
});

// ---------- v0.45: the remaining pop-ups in the same light sheet ----------
// Teach (Party), a foe in battle (tap it) and a Bestiary entry. A monster card shows its art large and centred.
function m3Pop(fn, mon) {
  return function () {
    var r = fn.apply(this, arguments);
    try {
      m3Sheet();
      var all = document.querySelectorAll(".dexcard"), box = all[all.length - 1], inner = box && box.querySelector(".gcard");
      if (inner && mon) inner.classList.add("m3mon");
    } catch (e) {}
    return r;
  };
}
if (typeof teachCard === "function") teachCard = m3Pop(teachCard, false);
if (typeof dqFoeCard === "function") dqFoeCard = m3Pop(dqFoeCard, true);
if (typeof dexCard === "function") dexCard = m3Pop(dexCard, true);

// ---------- Arts: the battle menu, page by page, as it looks in battle. Tap two arts to swap them. ----------
var M3ART = {pick: -1};
skArrange = function (b) {
  var me = typeof unitFromHero === "function" ? unitFromHero(G.st) : null;
  if (!me || !(me.skills || []).length) return;
  var key = skKey(me), list = skOrdered(me), box = el("div", "skarr m3arts");
  function render() {
    box.textContent = "";
    var head = el("div", "m3artshead");
    head.append(el("b", "", "Battle menu"), el("small", "", M3ART.pick >= 0 ? "Now tap where it goes" : "Tap an art, then another, to swap them"));
    box.append(head);
    for (var p = 0; p * 4 < list.length; p++) {
      box.append(el("div", "m3artpage", "Page " + (p + 1)));
      var grid = el("div", "m3artgrid");
      list.slice(p * 4, p * 4 + 4).forEach(function (id, k) {
        var i = p * 4 + k, x = skillOf(id), t = el("button", "m3art" + (i === M3ART.pick ? " pick" : M3ART.pick >= 0 ? " drop" : ""));
        var gi = el("span", "gi"), ic = skillIco(x); gi.append(typeof ic === "string" ? ico(ic, 22) : ic); t.append(gi);
        var tx = el("span", "m3arttx"); tx.append(el("b", "", x.name), el("small", "", x.sp ? x.sp + " SP" : "Free")); t.append(tx);
        t.onclick = function () {
          if (M3ART.pick < 0) M3ART.pick = i;
          else if (M3ART.pick === i) M3ART.pick = -1;
          else { var a = list[M3ART.pick]; list[M3ART.pick] = list[i]; list[i] = a; M3ART.pick = -1; skSave(key, list); }
          render();
        };
        if (typeof holdTip === "function") holdTip(t, function () { return x; });
        grid.append(t);
      });
      box.append(grid);
    }
    var rs = btn("Reset order", function () { list = (me.skills || []).slice(); M3ART.pick = -1; skSave(key, list); render(); }); rs.className = "plain m3artreset";
    box.append(rs);
  }
  M3ART.pick = -1; render();
  b.append(box);
};

// ---------- Summon: your whole binder pops up; tap the card to call ----------
var _heroCmdM3 = heroCmd;
heroCmd = function (kind) {
  var r = _heroCmdM3.apply(this, arguments);
  if (kind === "summon" && B && B.menu === "summon") { try { m3Summon(); } catch (e) { console.error("summon", e); } }
  return r;
};
function m3Summon() {
  var old = document.querySelector(".dexcard"); if (old) old.remove();
  var box = el("div", "dexcard m3sumbox"), inner = el("div", "gcard m3summon");
  M3SUM.done = false;
  M3SUM.close = function (back) { box.remove(); if (back && !M3SUM.done && B && B.menu === "summon") heroCmd("back"); };
  inner.append(el("h3", "", "Summon"));
  // a friend's hero (each one uses a summon of the day)
  var left = G.st.summons || 0, friends = !B.called && left > 0 ? (window.FR && FR.friends || []).filter(function (f) { return f.hero; }) : [];
  if (friends.length) {
    inner.append(el("p", "m3sumlab", "Friends · " + left + " left today"));
    var fr = el("div", "m3sumfriends");
    friends.forEach(function (f) {
      var x = btn(f.hero.name + " · Lv " + f.hero.lv, function () { M3SUM.done = true; M3SUM.close(false); B.called = true; bSummon(f.uid); });
      x.className = "m3sumfriend"; fr.append(x);
    });
    inner.append(fr);
  }
  // your binder, as it is in the Cards tab: tap a card to call it
  var host = el("div", "binderhost m3sumhost"); host.dataset.summon = "1";
  inner.append(host);
  var c = btn("Back", function () { M3SUM.close(true); }); c.className = "plain m3sumback"; inner.append(c);
  box.append(inner); box.onclick = function (e) { if (e.target === box) M3SUM.close(true); };
  document.body.append(box);
  m3Sheet();
  if (window.BIND) { BIND.arrange = false; BIND.pick = null; }
  binderDraw(host);
}
var M3SUM = {done: false, close: function () {}};
var _binderDrawM3 = binderDraw;
binderDraw = function (host) {
  var r = _binderDrawM3.apply(this, arguments);
  if (host && host.dataset && host.dataset.summon) { try { m3SumBinder(host); } catch (e) { console.error("summon binder", e); } }
  return r;
};
function m3SumBinder(host) {
  [].forEach.call(host.querySelectorAll(".bindbar, .bhint, .deckrow"), function (x) { x.remove(); });
  var out = B && B.party.filter(function (u) { return u.pet; })[0], outKey = out ? out.mon + ":" + (out.v || 0) + ":" + (out.shiny ? 1 : 0) : "";
  var canCall = B && (!B.petIn || !B.cardSwapped);
  var hint = host.querySelector("p.hint");
  if (hint) hint.textContent = !canCall ? (out ? out.name : "A card") + " is fighting at your side. A card can be switched once a battle."
    : out ? out.name + " is out. Tap a card to send it in its place (once a battle)." : "Tap a card to call it to your side.";
  var cards = (G.st.hero && G.st.hero.cards) || [], list = binderSlots(cards), group = {};
  cards.forEach(function (c) { var k = cardKey(c); (group[k] = group[k] || []).push(c); });
  [].forEach.call(host.querySelectorAll(".pocket"), function (pocket, i) {
    var k = list[BIND.page * 9 + i]; if (!k || !group[k]) { pocket.onclick = null; return; }
    var best = group[k].slice().sort(function (a, b) { return (b.lv || 1) - (a.lv || 1); })[0];
    [].forEach.call(pocket.querySelectorAll(".pparty"), function (x) { x.remove(); });
    var isOut = k === outKey;
    if (isOut) { pocket.classList.add("isout"); pocket.append(el("i", "pparty", "Out")); }
    pocket.onclick = function () {
      if (isOut) return toast(best && out ? out.name + " is already out" : "Already out");
      if (!canCall) return toast("A card can be switched once a battle");
      M3SUM.done = true; M3SUM.close(false);
      if (B.petIn && out) { // the card out goes back to its card
        B.party = B.party.filter(function (u) { return u !== out; }); B.queue = (B.queue || []).filter(function (u) { return u !== out; });
        B.cardSwapped = true; blog(out.name + " returns to its card");
        var hz = $("heroes"); if (hz) hz.replaceChildren(); // the party row redraws with the new card
      }
      callCard(best);
    };
  });
}

// ---------- a yes/no window in the game's own style (the phone's "The page at … says" box looked out of place) ----------
function m3Ask(title, text, okLabel, fn) {
  var box = el("div", "dexcard m3ask"), inner = el("div", "gcard");
  inner.append(el("h3", "", title));
  if (text) inner.append(el("p", "", text));
  var ok = btn(okLabel || "OK", function () { box.remove(); fn(); }); ok.className = "gbig";
  var no = btn("Cancel", function () { box.remove(); }); no.className = "plain";
  var row = el("div", "m3askrow"); row.append(no, ok); inner.append(row);
  box.append(inner); box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box); m3Sheet();
}
// ---------- Travel: the light sheet (it scrolls when the list of towns is long) ----------
if (typeof warpMenu === "function") (function () {
  var _warp = warpMenu;
  warpMenu = function () {
    var r = _warp.apply(this, arguments);
    try { var all = document.querySelectorAll(".dexcard"), box = all[all.length - 1]; if (box && box.querySelector(".gcard.warp")) m3Sheet(); } catch (e) {}
    return r;
  };
})();
