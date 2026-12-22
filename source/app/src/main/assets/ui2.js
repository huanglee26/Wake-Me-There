/* v0.36: the menu redesign (from the reference layout). It only rearranges and restyles what the tabs already draw:
 *  every sprite, item, recipe, recruit and section stays; the tabs still own their data and their buttons.
 *  Global: a slim amber "XP halved" banner, HP and SP as filled bars, badges on the Party and Skills tabs.
 *  Hero: a Current Loadout card with totals, Gear in one place (Weapons | Armor | Trinkets), type pills and an off-class toggle,
 *        rarity stripes, stronger gear first, split delta chips, a balanced stats grid.
 *  Party: Battle rows above Recruit, ready recruits first, All / Ready / In progress pills, clear Teach buttons.
 *  Skills: progress bars for trials, skill points and Order of arts in one bar, coloured branch headers, node icons,
 *          connectors and lock badges, readable Training, gold Evolve when ready.
 *  Bag: one scrolling row of filters, "N items", no rarity words on the cards, an EQ badge.
 *  Craft: Craftable only, green or red ingredient chips, gold Make when you can.
 *  Guild: claimed / claimable / locked season tiers, claimable quests first, All / Found / Missing in the bestiary. */
var UI2 = {gear: "weapons", wtype: "all", off: false, rec: "all", craftOnly: false, dex: "all"};
try { var _u2 = JSON.parse(localStorage.getItem("wmt.ui2") || "{}"); Object.assign(UI2, _u2); } catch (e) {}
function ui2Save() { try { localStorage.setItem("wmt.ui2", JSON.stringify(UI2)); } catch (e) {} }
function ui2Set(k, v) { UI2[k] = v; ui2Save(); var sc = $("game") && $("game").scrollTop; gameDraw(); if (sc != null) $("game").scrollTop = sc; }
var RAR_NAMES = {normal: 0, common: 0, uncommon: 1, rare: 2, epic: 3, unique: 3, legendary: 4, mythical: 5, divine: 6};
function rarOf(text) { var w = String(text || "").split(" · ")[0].trim().toLowerCase(); return RAR_NAMES[w] != null ? RAR_NAMES[w] : -1; }
function pill(label, on, fn, cls) { var b = btn(label, fn); b.className = "u2pill" + (on ? " on" : "") + (cls ? " " + cls : ""); return b; }
function strip(pills) { var s = el("div", "u2strip"); pills.forEach(function (p) { s.append(p); }); return s; }
function u2toggle(label, on, fn) { var b = btn((on ? "✓ " : "○ ") + label, fn); b.className = "u2toggle" + (on ? " on" : ""); return b; }
function nextH2(start) { var n = start; while (n && n.tagName !== "H2") n = n.nextElementSibling; return n; }
function h2By(b, re) { return [].filter.call(b.querySelectorAll(":scope > h2"), function (x) { return re.test(x.textContent); })[0]; }

var _gameDrawU2 = gameDraw;
gameDraw = function () {
  var r = _gameDrawU2.apply(this, arguments);
  try { ui2(); } catch (e) { console.error("ui2", e); }
  return r;
};
function ui2() {
  var b = $("gbody"), st = G.st || {};
  if (!b || !st.hero || st["new"] || G.creating) return;
  b.classList.add("u2");
  // ---------- global ----------
  if (st.xpHalved && !b.querySelector(".u2banner")) { var bn = el("div", "u2banner", "⚠ XP halved · your next class is waiting (Skills tab)"); b.prepend(bn); }
  [].forEach.call(b.querySelectorAll(".gcard.xphalf"), function (x) { x.remove(); });
  var head = b.querySelector(".ghead");
  if (head) {
    var cur = st.cur || {}, s = st.stats || {};
    [["hp", cur.hp != null ? cur.hp : s.hp, s.hp], ["sp", cur.sp != null ? cur.sp : s.sp, s.sp]].forEach(function (v) {
      var p = head.querySelector(".pill." + v[0]); if (!p || p.querySelector("i")) return;
      var f = el("i"); f.style.width = Math.max(0, Math.min(100, Math.round(v[1] / Math.max(1, v[2]) * 100))) + "%"; p.prepend(f); p.classList.add("u2bar");
    });
  }
  var tabs = $("gtabs");
  if (tabs) {
    var badge = function (i, n) { var t = tabs.children[i]; if (!t || !n || t.querySelector(".u2badge")) return; t.append(el("i", "u2badge", n > 99 ? "99+" : String(n))); };
    badge(1, readyRecruits(st));
    badge(2, (st.stats || {}).points || 0);
  }
  var tab = G.tab;
  if (tab === "hero") ui2Hero(b, st);
  else if (tab === "party") ui2Party(b, st);
  else if (tab === "skills") ui2Skills(b, st);
  else if (tab === "bag") ui2Bag(b, st);
  else if (tab === "craft") ui2Craft(b, st);
  else if (tab === "guild") ui2Guild(b, st);
}
function readyRecruits(st) {
  var rs = st.recruits || {}, n = 0;
  Object.keys(rs).forEach(function (k) { var r = rs[k]; if (r && !r.joined && r.need && r.n >= r.need) n++; });
  return n;
}

// ---------- Hero ----------
function ui2Hero(b, st) {
  var h = st.hero, s = st.stats || {}, shop = gcat().shop;
  // the loadout card
  var lo = el("div", "u2dark u2loadout");
  var lv = el("div", "u2title"); lv.append(el("span", "", "CURRENT LOADOUT"), el("span", "", "LV " + st.level + " " + (s.rankName || s.clsName || "").toUpperCase())); lo.append(lv);
  var grid = el("div", "u2slots");
  [["Weapon", h.weapon, "weapons"], ["Armor", h.armor, "armor"], ["Trinket 1", h.acc, "trinkets"], ["Trinket 2", h.acc2, "trinkets"]].forEach(function (sl) {
    var it = sl[1] && shop[sl[1]], rr = it ? Math.max(0, it.rar || 0) : -1;
    var c = el("button", "u2slot" + (it ? " filled r" + rr : ""));
    c.append(el("small", "", sl[0]));
    var icn = el("span", "u2slotico"); try { icn.append(it ? ico(itemIcon(sl[1]), 28) : document.createTextNode("＋")); } catch (e) { icn.textContent = "◆"; } c.append(icn);
    c.append(el("b", "", it ? it.name : "Empty"));
    c.onclick = function () { ui2Set("gear", sl[2]); var g = b.querySelector(".u2gear"); if (g) g.scrollIntoView({behavior: "smooth"}); };
    grid.append(c);
  });
  lo.append(grid, el("div", "u2totals", "Total: ATK " + (s.atk || 0) + " · DEF " + (s.def || 0) + " · MDEF " + (s.mdef || 0)));
  var potions = b.querySelector(":scope > .gcard"); // the HP card with the potion buttons stays, right under the loadout
  (potions || b.querySelector(".tabs")).after(lo);
  if (potions) lo.after(potions);
  // stats: an even grid (Power fills the gap left by Speed)
  var sg = b.querySelector(".statgrid");
  if (sg && sg.children.length % 2 === 1) { var pw = el("div", "statchip"); pw.append(ico("star", 16), el("span", "", "Power"), el("b", "", String((s.atk || 0) + (s.mag || 0) + (s.def || 0) + (s.mdef || 0)))); sg.append(pw); }
  // gear in one place
  var wH = h2By(b, /^Weapon/), aH = h2By(b, /^Armor/), acc = b.querySelector(".accsec");
  if (!wH) return;
  var wSecs = [], n = wH.nextElementSibling, holding = null;
  while (n && n.tagName !== "H2") { if (n.matches("details.gearsec2")) wSecs.push(n); else if (n.matches("p.sub") && !holding) holding = n; n = n.nextElementSibling; }
  var aSecs = []; n = aH ? aH.nextElementSibling : null;
  while (n && n.tagName !== "H2") { if (n.matches("details.gearsec2")) aSecs.push(n); n = n.nextElementSibling; }
  var gear = el("div", "u2gear");
  var gh = el("h2", "", "Gear"); gear.append(gh);
  var seg = el("div", "u2seg");
  [["weapons", "Weapons"], ["armor", "Armor"], ["trinkets", "Trinkets"]].forEach(function (g) { var x = btn(g[1], function () { ui2Set("gear", g[0]); }); if (UI2.gear === g[0]) x.className = "on"; seg.append(x); });
  gear.append(seg);
  wH.before(gear);
  if (UI2.gear === "weapons") {
    // flatten the weapon groups into one list with type pills and an off-class toggle
    var rows = [], types = [], offN = 0;
    wSecs.forEach(function (d) {
      var sum = d.querySelector("summary"), name = sum ? sum.textContent : "", off = /not your class/i.test(name), type = name.split(" · ")[0];
      if (off) offN += d.querySelectorAll(".grow").length; else if (types.indexOf(type) < 0) types.push(type);
      [].forEach.call(d.querySelectorAll(".grow"), function (g) { g.dataset.type = type; g.dataset.off = off ? 1 : ""; rows.push(g); });
    });
    var pills = [pill("All", UI2.wtype === "all", function () { ui2Set("wtype", "all"); })];
    types.forEach(function (t) { pills.push(pill(t, UI2.wtype === t, function () { ui2Set("wtype", t); })); });
    var bar = strip(pills); bar.append(u2toggle("Off-class (" + offN + ")", UI2.off, function () { ui2Set("off", !UI2.off); })); gear.append(bar);
    if (holding) gear.append(holding);
    var list = el("div", "u2list");
    rows.filter(function (g) { return (UI2.off || !g.dataset.off) && (UI2.wtype === "all" || g.dataset.type === UI2.wtype || g.dataset.off); })
      .sort(function (x, y) { return gearScore(y) - gearScore(x); }).forEach(function (g) { list.append(gearRow2(g, "ATK")); });
    if (!list.children.length) list.append(el("p", "sub", "Nothing here yet."));
    gear.append(list);
  } else if (UI2.gear === "armor") {
    var al = el("div", "u2list");
    aSecs.forEach(function (d) { [].forEach.call(d.querySelectorAll(".grow"), function (g) { al.append(g); }); });
    [].slice.call(al.children).sort(function (x, y) { return gearScore(y) - gearScore(x); }).forEach(function (g) { al.append(gearRow2(g, "DEF")); });
    gear.append(al);
  } else if (acc) { acc.open = true; gear.append(acc); }
  // the old sections go (their rows were moved into Gear)
  wSecs.concat(aSecs).forEach(function (d) { d.remove(); });
  if (UI2.gear !== "trinkets" && acc) acc.remove();
  [wH, aH].forEach(function (x) { if (x) x.remove(); });
}
function gearScore(g) {
  var t = g.textContent, eq = /Equipped/.test(t) ? 1000 : 0;
  var m = t.match(/Attack (\d+)/), d = t.match(/Defense (\d+)/), md = t.match(/Magic defense (\d+)/);
  return eq + (m ? +m[1] : 0) + (d ? +d[1] : 0) + (md ? +md[1] : 0) + Math.max(0, rarOf((g.querySelector("small") || {}).textContent)) * .5;
}
/** A gear row with a rarity stripe and the deltas split into coloured chips. */
function gearRow2(g, unit) {
  if (g.dataset.u2) return g; g.dataset.u2 = 1;
  var sm = g.querySelector("small"), txt = sm ? sm.textContent : "", rr = rarOf(txt);
  g.classList.add("u2gr", "r" + Math.max(0, rr));
  if (/Equipped/.test(g.textContent)) g.classList.add("eq");
  var parts = txt.split(" · "), keep = [], chips = el("div", "u2chips");
  parts.forEach(function (p) {
    var m = p.match(/^([▲▼])\s*([+-]?\d+)\s*(.*)$/);
    if (m) { var v = (m[1] === "▼" ? "-" : "+") + String(Math.abs(+m[2])), lab = (m[3] || unit).trim().toUpperCase() || unit; chips.append(el("span", m[1] === "▲" ? "up" : "down", v + " " + lab)); return; }
    if (/^same$/i.test(p.trim())) { chips.append(el("span", "same", "= " + unit)); return; }
    keep.push(p.replace(/Magic defense/, "MDEF").replace(/Defense/, "DEF").replace(/Attack/, "ATK").replace(/Magic/, "MAG"));
  });
  if (g.dataset.off) keep.push("off-class 60%");
  if (sm) sm.textContent = keep.join(" · ");
  if (chips.children.length && sm) sm.after(chips);
  var gi = g.querySelector(".gi"); if (gi) gi.classList.add("u2frame", "r" + Math.max(0, rr));
  return g;
}

// ---------- Party ----------
function ui2Party(b, st) {
  var rows = b.querySelector(".gcard.rows"), recH = h2By(b, /^Recruit/);
  if (rows && recH) recH.before(rows);
  if (recH) {
    var list = [].slice.call(b.querySelectorAll(".grow.recruit"));
    var ready = function (g) { var x = g.querySelector(":scope > button"); return x && !x.disabled && /recruit/i.test(x.textContent); };
    var nReady = list.filter(ready).length;
    recH.textContent = "Recruit";
    var sub = el("span", "u2h2sub", nReady + " ready"); recH.append(sub);
    var bar = strip([pill("All (" + list.length + ")", UI2.rec === "all", function () { ui2Set("rec", "all"); }),
      pill("Ready (" + nReady + ")", UI2.rec === "ready", function () { ui2Set("rec", "ready"); }),
      pill("In progress", UI2.rec === "progress", function () { ui2Set("rec", "progress"); })]);
    recH.after(bar);
    var anchor = bar;
    list.sort(function (x, y) { return ready(y) - ready(x); }).forEach(function (g) {
      var ok = ready(g); g.classList.toggle("u2ready", ok);
      var x = g.querySelector(":scope > button"); if (x && ok) x.classList.add("u2gold");
      g.hidden = UI2.rec === "ready" ? !ok : UI2.rec === "progress" ? ok : false;
      anchor.after(g); anchor = g;
    });
  }
  // the teach buttons say what they do
  [].forEach.call(b.querySelectorAll(".teachrow button"), function (x) { if (!/^Teach/.test(x.textContent)) x.textContent = "Teach " + x.textContent + " a skill"; });
  var tl = b.querySelector(".teachrow small"); if (tl) tl.textContent = "Skills from your tomes, scrolls and manuals:";
}

// ---------- Skills ----------
var BRANCH_COL = ["#2c5b8a", "#8f2d2d", "#2e6d5e"], BRANCH_ICO = ["shield", "sword2", "star"];
var STAT_ICO = {def: "shield", mdef: "spirit", hp: "heart", atk: "sword2", mag: "star", spd: "full", sp: "ether", dex: "pin"};
function ui2Skills(b, st) {
  // trial steps as progress bars
  [].forEach.call(b.querySelectorAll(".qstep"), function (q) {
    if (q.dataset.u2) return; q.dataset.u2 = 1;
    var sp = q.querySelector("span"), i = q.querySelector("i"), m = (i ? i.textContent : "").replace(/,/g, "").match(/(\d+)\s*\/\s*(\d+)/);
    var pct = m ? Math.min(100, Math.round(+m[1] / Math.max(1, +m[2]) * 100)) : 0;
    q.replaceChildren();
    var hd = el("div", "u2ph"); hd.append(el("span", "", sp ? sp.textContent : ""), el("span", pct >= 100 ? "ok" : "", (pct >= 100 ? "✓ " : "") + (i ? i.textContent : "")));
    var tr = el("div", "u2track"), f = el("i"); f.style.width = pct + "%"; tr.append(f);
    q.append(hd, tr); q.classList.add("u2prog");
  });
  // skill points + Order of arts in one bar
  var arts = b.querySelector("details.skarr"), spH = h2By(b, /^Skill tree/), spP = spH && spH.nextElementSibling;
  if (arts && spP && /Skill points/.test(spP.textContent)) {
    var pts = (st.stats || {}).points || 0, sum = arts.querySelector("summary");
    if (sum && !sum.querySelector(".u2sp")) { var chip = el("span", "u2sp", "Skill points " + pts); sum.prepend(chip); }
    arts.classList.add("u2arts");
    spP.textContent = "Each path learns from the top down.";
    if (spH) spH.after(arts);
  }
  // branches: colours, icons, connectors, locks
  var tree = st.hero && gcat().trees[st.hero.job];
  [].forEach.call(b.querySelectorAll(".tree .branch"), function (br, bi) {
    var nm = br.querySelector(".bname"); if (nm && !nm.dataset.u2) { nm.dataset.u2 = 1; nm.prepend(ico(BRANCH_ICO[bi] || "star", 14)); nm.style.setProperty("--bc", BRANCH_COL[bi] || "#2c5b8a"); nm.classList.add("u2bh"); }
    var nodes = tree ? tree.nodes.filter(function (n) { return n.b === bi; }) : [];
    [].forEach.call(br.querySelectorAll(".node"), function (x, k) {
      var n = nodes[k]; if (!n || n.skill) return;
      var stat = n.passive ? "check" : Object.keys(n.bonus || {})[0], c = x.querySelector("canvas");
      if (c) c.replaceWith(ico(n.passive ? "trophy" : STAT_ICO[stat] || "star", 22));
    });
  });
  // crossroads: icons by what the node gives
  [].forEach.call(b.querySelectorAll(".crossgrid .node"), function (x) {
    var nm = (x.querySelector("span") || {}).textContent, n = tree && tree.nodes.filter(function (q) { return q.cross && q.name === nm; })[0];
    if (!n || n.skill) return; var c = x.querySelector("canvas"); if (c) c.replaceWith(ico(n.needN ? "crown" : STAT_ICO[Object.keys(n.bonus || {})[0]] || "star", 22));
  });
  // mastery: gold when ready, dim when not
  [].forEach.call(b.querySelectorAll(":scope > .grow"), function (g) {
    var x = g.querySelector(":scope > button"), m = (g.textContent.match(/Mastery (\d+) \/ (\d+)/) || []);
    if (!x || !m.length) return;
    var ready = +m[1] >= +m[2]; g.classList.toggle("u2ready", ready); x.classList.toggle("u2gold", ready && !x.disabled);
  });
}

// ---------- Bag ----------
function ui2Bag(b, st) {
  var seg = b.querySelector(".seg.cats"); if (seg) seg.classList.add("u2scroll");
  var ks = b.querySelector(".bagsort .sub"); if (ks) ks.textContent = ks.textContent.replace(/kinds? of things?/, "items");
  [].forEach.call(b.querySelectorAll(".tiles.bag .tile"), function (t) {
    var pr = t.querySelector(".pr"); if (!pr || t.dataset.u2) return; t.dataset.u2 = 1;
    var parts = pr.textContent.split(" · ").filter(function (p) {
      if (/^Equipped$/i.test(p.trim())) { t.append(el("i", "u2eq", "EQ")); return false; }
      return RAR_NAMES[p.trim().toLowerCase()] == null;
    });
    pr.textContent = parts.join(" · ");
  });
}

// ---------- Craft ----------
function ui2Craft(b, st) {
  var coins = st.coins || 0, rows = [].slice.call(b.querySelectorAll(":scope > .grow"));
  var first = b.querySelector(":scope > h2");
  var bar = el("div", "u2craftbar"); bar.append(u2toggle("Craftable only", UI2.craftOnly, function () { ui2Set("craftOnly", !UI2.craftOnly); }));
  if (first) first.before(bar);
  rows.forEach(function (g) {
    var sm = g.querySelector("small"), x = g.querySelector(":scope > button"); if (!sm) return;
    var parts = sm.textContent.split(" · "), desc = parts.length > 1 ? parts.slice(0, -1).join(" · ") : "", ings = parts[parts.length - 1];
    var chips = el("div", "u2chips"), ok = true, any = false;
    ings.split(", ").forEach(function (p) {
      var m = p.match(/^(.*?)\s(\d+)\/(\d+)$/), c = p.match(/^(\d[\d,]*) coins$/);
      if (m) { any = true; var have = +m[2] >= +m[3]; ok = ok && have; chips.append(el("span", have ? "up" : "down", m[1] + " " + m[2] + "/" + m[3])); }
      else if (c) { any = true; var cv = +c[1].replace(/,/g, ""), enough = coins >= cv; ok = ok && enough; chips.append(el("span", enough ? "up" : "down", cv.toLocaleString() + " Lumens")); }
    });
    if (!any) return;
    sm.textContent = desc; sm.after(chips);
    var can = ok && x && !x.disabled;
    g.classList.add("u2gr", can ? "r1" : "r0"); if (x) x.classList.toggle("u2gold", can);
    if (UI2.craftOnly && !can) g.hidden = true;
  });
  // headings with nothing left under them hide too
  [].forEach.call(b.querySelectorAll(":scope > h2"), function (hh) {
    var n = hh.nextElementSibling, vis = false; while (n && n.tagName !== "H2") { if (n.matches(".grow") && !n.hidden) vis = true; n = n.nextElementSibling; }
    if (UI2.craftOnly) hh.hidden = !vis;
  });
}

// ---------- Guild ----------
function ui2Guild(b, st) {
  [].forEach.call(b.querySelectorAll(".seasontrack .stier"), function (t) { t.classList.add(t.classList.contains("got") ? "u2claimed" : t.classList.contains("can") ? "u2claim" : "u2locked"); });
  var gbH = h2By(b, /^Guild board/);
  if (gbH) {
    var rows = [], n = gbH.nextElementSibling; while (n && n.tagName !== "H2") { if (n.matches(".grow")) rows.push(n); n = n.nextElementSibling; }
    var can = function (g) { var x = g.querySelector(":scope > button"); return x && !x.disabled && /claim/i.test(x.textContent) && !/claimed/i.test(x.textContent); };
    var anchor = gbH.nextElementSibling && gbH.nextElementSibling.matches("p.sub") ? gbH.nextElementSibling : gbH;
    rows.sort(function (x, y) { return can(y) - can(x); }).forEach(function (g) {
      if (can(g)) { g.classList.add("u2ready"); g.querySelector(":scope > button").classList.add("u2gold"); }
      if (/claimed/i.test((g.querySelector(":scope > button") || {}).textContent || "")) g.classList.add("u2done");
      anchor.after(g); anchor = g;
    });
  }
  var dex = b.querySelector(".tiles.dex");
  if (dex) {
    var tiles = [].slice.call(dex.children), found = tiles.filter(function (t) { return !t.classList.contains("unseen"); }).length;
    var bar = strip([pill("All", UI2.dex === "all", function () { ui2Set("dex", "all"); }), pill("Found (" + found + ")", UI2.dex === "found", function () { ui2Set("dex", "found"); }),
      pill("Missing (" + (tiles.length - found) + ")", UI2.dex === "missing", function () { ui2Set("dex", "missing"); })]);
    dex.before(bar);
    tiles.forEach(function (t) { var un = t.classList.contains("unseen"); t.hidden = UI2.dex === "found" ? un : UI2.dex === "missing" ? !un : false; });
  }
}
