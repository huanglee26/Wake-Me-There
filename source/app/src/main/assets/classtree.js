/* v0.45: the new class tree (all 20 classes and their 190 hybrids).
 *  A test of how the tree feels on a phone. It has its own save (hero.cs2) and changes nothing in battles yet.
 *  Lines: main node (white), Misc (teal), Main skills (yellow), Subclass-related (red) with the Spirit Anchor,
 *  the bound subclass's kit (violet) and the hybrid line (blue). Waystones are straight roads between two lines.
 *  Allocate points to any node connected to one you have, in any direction. Opened from the Skills tab. */
var CT = {open: false, sel: null, guide: false, test: false, zoom: 1};
// all 20 classes in wheel order; Businessman joins Merchant (v0.45 stage 2)
var CT_KEYS = Object.keys(CT_DATA.classes).sort(function (a, b) { return CT_DATA.classes[a].ring - CT_DATA.classes[b].ring; });
var CT_JOB = {warrior: "W", mage: "M", thief: "T", cleric: "C", archer: "AR", vampire: "VA", tamer: "TA", merchant: "ME", business: "ME", guardian: "GD", cartographer: "CA", wayfarer: "WF", stargazer: "SG", geomancer: "GE", chronomancer: "CH", hermit: "HE", pilgrim: "PI", bard: "BA", apothecary: "AP", gunner: "GU", smith: "BS"};
var CT_COL = {w: ["Main node", "#8a7a68", "#ffffff"], t: ["Misc", "#2f8f86", "#d4efea"], y: ["Main skills", "#c9962c", "#f8ebc6"],
  r: ["Subclass-related", "#c25b4a", "#f6dcd3"], v: ["Subclass tree", "#8a5bb0", "#ece2f4"], g: ["2nd subclass (later)", "#a39a8e", "#e9e2d6"], b: ["Hybrid line", "#3f6fb8", "#dfe8f6"], x: ["Waystone", "#b8781f", "#fbe7c2"]};
var CT_MASTER = 30, CT_LEGEND = 60, CT_CAP = 300;

/** v0.45: the 9 Wave 2 classes have no old skill tree: the class tree is always on for them. */
var CT_W2 = {guardian: 1, cartographer: 1, wayfarer: 1, stargazer: 1, geomancer: 1, chronomancer: 1, hermit: 1, pilgrim: 1, bard: 1};
function ctSave() { var h = (G.st || {}).hero || {}; return h.cs2 || {}; }
function ctStore(s) { s = Object.assign({}, s); try { s.sum = ctSummary(s); } catch (e) { console.error("ctSummary", e); } var r = gcall("classtree", {set: s}); if (!r.error) ctDraw(); }
function ctLevel() { return (G.st || {}).level || 1; }
/** Tree points: 2 a level to Lv 100, then 1 every 2 levels, plus real-life milestones (up to +100); 300 at most. */
function ctPoints() { var lv = ctLevel(); return CT.test ? CT_CAP : Math.min(CT_CAP, Math.min(lv, 100) * 2 + Math.floor(Math.max(0, lv - 100) / 2) + Math.min(100, (G.st || {}).ctMiles || 0)); }
function ctPair(a, b) { var D = CT_DATA.classes; return D[a].ring < D[b].ring ? a + "|" + b : b + "|" + a; }
function ctMain(s) { s = s || ctSave(); if (s.main && CT_DATA.classes[s.main]) return s.main; var j = (((G.st || {}).hero || {}).job || ""); return CT_JOB[j] || "W"; }

/** Every node of the tree for this main class and bound subclass: [id, line, col, row, name, effect, cost, links, kind, need]. */
var CT_X = {t: 62, y: 142, r: 222, st: 302, sy: 382, sr: 462};
function ctNodes(main, sub) {
  var D = CT_DATA.classes[main], st = D.stats, out = [], X = CT_X;
  var add = function (id, line, x, row, name, fx, cost, links, kind, need) { out.push({id: id, line: line, x: x, row: row, name: name, fx: fx, cost: cost, links: links || [], kind: kind || "", need: need || 0}); };
  // a class's Misc line, Main skills line and their Waystones; a bound subclass gets the same at half price
  var lines = function (C, P, xt, xy, dr, root, line, half) {
    var cs = C.stats, S = C.skills, sk = function (i) { return S[i][0]; };
    var pay = function (c) { return half && c ? Math.max(1, Math.floor(c / 2)) : c; };
    var misc = [[cs[0] + " +3%", 0], [cs[1] + " +3%", 2], [cs[2] + " +3%", 2], C.specials[0], [cs[0] + " +5%", 2], [cs[1] + " +5%", 2],
      C.real[0] || [cs[2] + " +5%", 3], C.specials[1], [cs[0] + " +8%", 3], [cs[1] + " +8%", 3], C.real[1] || [cs[2] + " +8%", 3], [C.cap, "All stats +5%"]];
    var mcost = [0, 2, 2, 3, 2, 2, 3, 3, 3, 3, 3, 5];
    misc.forEach(function (m, i) { var fx = typeof m[1] === "string" ? m[1] : "Stat node"; add(P + "t" + (i + 1), line || "t", xt, i + 1 + dr, m[0], fx, pay(mcost[i]), [i ? P + "t" + i : root]); });
    var main22 = [[sk(0), S[0][2], 0], [sk(0) + " II", "Rank II: more power, less SP", 2], [sk(1), S[1][2], 2], [sk(1) + " II", "Rank II", 2],
      [sk(2), S[2][2], 2], [sk(2) + " II", "Rank II", 2], [sk(3), S[3][2], 2], [sk(3) + " II", "Rank II", 2],
      [sk(0) + " fork", "Evolution fork: choose its new form", 3, CT_MASTER], [sk(1) + " fork", "Evolution fork", 3, CT_MASTER],
      [sk(4), S[4][2], 3], [sk(4) + " II", "Rank II", 2], [sk(2) + " fork", "Evolution fork", 3, CT_MASTER], [sk(3) + " fork", "Evolution fork", 3, CT_MASTER],
      [sk(0) + " III", "Rank III", 3], [sk(1) + " III", "Rank III", 3], [sk(2) + " III", "Rank III", 3], [sk(3) + " III", "Rank III", 3],
      [sk(5), S[5][2], 4, CT_LEGEND], [sk(5) + " II", "Rank II", 3, CT_LEGEND], ["Ultimate+", "Your ultimate gains an added effect", 4, CT_LEGEND], ["Ultimate++", "Your ultimate evolves again", 5, CT_LEGEND]];
    main22.forEach(function (m, i) { add(P + "y" + (i + 1), line || "y", xy, i + 1 + dr, m[0], m[1], pay(m[2]), [i ? P + "y" + i : root], "", m[3]); });
    var xm = (xt + xy) / 2;
    add(P + "x1", "x", xm, 3.5 + dr, "First Waystone", "A straight road between " + sk(1) + " and " + C.specials[0][0] + ". " + cs[0] + " +2%", 1, [P + "y3", P + "t4"], "way");
    add(P + "x2", "x", xm, 7.5 + dr, "Special Waystone", "A straight road between " + sk(3) + " and " + C.specials[1][0] + ". " + cs[1] + " +2%", 1, [P + "y7", P + "t8"], "way");
    add(P + "x5", "x", xm, 15.5 + dr, "Legend Waystone", "A straight road between " + C.cap + " and " + sk(5) + ". " + cs[0] + " +2%", 1, [P + "t12", P + "y19"], "way", CT_LEGEND);
  };
  add("w", "w", X.y, 0, D.name, "Your main class. Free.", 0, [], "main");
  lines(D, "", X.t, X.y, 0, "w", "", false);
  // Subclass-related line: it ends at the Spirit Anchor (Twin Arms, Kindred Spirit and Bonded Path became Waystones into the hybrid line)
  var red = [["Adaptable", "Subclass effects +5%", 0], ["Quick Study", "Subclass skills cost 10% less SP", 2], ["Spirit Anchor", "Binds one subclass to your own class. Bind or swap at a guild", 2]];
  red.forEach(function (m, i) { add("r" + (i + 1), "r", X.r, i + 1, m[0], m[1], m[2], [i ? "r" + i : "w"], i === 2 ? "anchor" : ""); });
  add("x3", "x", (X.y + X.r) / 2, 4.5, "Anchor Waystone", "A straight road between " + D.skills[2][0] + " II and the Spirit Anchor. " + st[2] + " +2%", 1, ["y6", "r3"], "way");
  if (sub) {
    var B = CT_DATA.classes[sub], pk = ctPair(main, sub), H = CT_DATA.hybrids[pk], sp = "s:" + sub + ":", hp = "h:" + pk + ":";
    // the bound class's own tree, beside yours: its Misc and Main skills at half price, its subclass line saved for a 2nd subclass
    add(sp + "w", "v", X.sy, 3, B.name, "Your bound subclass. Its whole tree opens here, every node at half the points.", 0, ["r3"], "sub");
    lines(B, sp, X.st, X.sy, 3, sp + "w", "v", true);
    ["Adaptable", "Quick Study", "Spirit Anchor", "Twin Arms", "Kindred Spirit", "Bonded Path"].map(function (x) { return [x]; }).forEach(function (m, i) { add(sp + "r" + (i + 1), "g", X.sr, i + 4, m[0], "Saved for a 2nd subclass, coming in a later update.", 0, [i ? sp + "r" + i : sp + "w"], "grey"); });
    var A1 = CT_DATA.classes[pk.split("|")[0]].stats, A2 = CT_DATA.classes[pk.split("|")[1]].stats, s1 = A1[0], s2 = A2[0] !== s1 ? A2[0] : A2[1];
    var hy = [[H.name, "Signature: " + H.sig, 2, 0, "hy"], ["Hybrid stats I", s1 + " +4%, " + s2 + " +4%", 1], [H.s[0][0], H.s[0][1], 2], [H.p[0][0], H.p[0][1], 2],
      ["Hybrid stats II", s1 + " +6%, " + s2 + " +6%", 1], [H.s[1][0], H.s[1][1], 2, CT_MASTER], [H.p[1][0], H.p[1][1], 1],
      ["Signature II", "The signature's numbers rise by half", 2], [H.p[2][0], H.p[2][1], 2, CT_LEGEND], [H.u[0], "Legend ultimate: " + H.u[1] + ". Title: " + H.legend, 3, CT_LEGEND, "leg"]];
    hy[0][1] = hy[0][1].replace(/\.$/, "") + ". Opens with the Bonded Path Waystone"; // the signature already ends with a full stop
    hy.forEach(function (m, i) { add(hp + "b" + (i + 1), "b", X.r, 7 + i, m[0], m[1], i ? m[2] : 0, i ? [hp + "b" + i] : [], m[4] || "", m[3]); });
    // three Waystones into the hybrid line, each a straight road. Bonded Path joins the subclass's Misc line to the hybrid's first node and opens the hybrid
    add(hp + "wb", "x", (X.r + X.st) / 2, 7, "Bonded Path", "Opens the " + H.name + " hybrid. A straight road between " + B.name + "'s " + B.specials[0][0] + " and " + H.name + ".", 3, [sp + "t4", hp + "b1"], "way");
    add(hp + "wt", "x", (X.y + X.r) / 2, 8.5, "Twin Arms", "Subclass weapons +10% power. A straight road between " + D.skills[3][0] + " II and " + H.s[0][0] + ".", 2, ["y8", hp + "b3"], "way");
    add(hp + "wk", "x", (X.r + X.st) / 2, 9.5, "Kindred Spirit", "Subclass Misc effects +50%. A straight road between " + B.name + "'s " + B.stats[1] + " +5% and " + H.p[0][0] + ".", 3, [sp + "t6", hp + "b4"], "way");
  }
  return out;
}

function ctOwned(s, main) { var o = (s.own || {})[main] || []; return o; }
function ctFree(n) { return n.cost === 0 && n.kind !== "grey" && (n.id === "w" || /(^|:)(t1|y1|r1)$/.test(n.id) || n.kind === "sub"); }

function ctOpen() { CT.open = true; CT.sel = null; CT.dock = false; CT.browse = null; try { ctConvert(); } catch (e) { console.error("ctConvert", e); } ctDraw(); }
/** v0.45: an existing hero's first look at the new tree: the job becomes the main class, the advanced class its subclass and hybrid. */
var CT_OLDCLS = {paladin: "C", sage: "C", monk: "PI", sniper: "AR", windwalker: "M", bloodlord: "W", dragontamer: "M", guildmaster: "W", plaguedoctor: "VA", artillery: "BS", mogul: "BA", runesmith: "M"};
function ctConvert() {
  var s = ctSave(); if (s.v2) return;
  var h = (G.st || {}).hero || {}, main = CT_JOB[h.job] || ctMain(s), sub = CT_OLDCLS[h.cls] || null, rk = ((G.st || {}).stats || {}).rank || 0;
  var n = Object.assign({}, s, {v2: 1, main: main}), own = Object.assign({}, n.own || {}), mine = (own[main] || []).slice();
  if (!mine.length && sub && rk >= 1 && CT_DATA.classes[sub]) {
    // the path to the hybrid: the Spirit Anchor, the subclass's first four nodes, the Bonded Path (its signature opens with it)
    var path = ["r1", "r2", "r3", "s:" + sub + ":t1", "s:" + sub + ":t2", "s:" + sub + ":t3", "s:" + sub + ":t4", "h:" + ctPair(main, sub) + ":wb"], at = {}, cost = 0;
    ctNodes(main, sub).forEach(function (q) { at[q.id] = q; });
    path.forEach(function (id) { var q = at[id]; if (q && cost + (ctFree(q) ? 0 : q.cost) <= ctPoints()) { cost += ctFree(q) ? 0 : q.cost; mine.push(id); } });
    if (mine.indexOf("r3") >= 0) n.sub = sub;
  }
  own[main] = mine; n.own = own;
  ctStore(n);
}
/** A class you have held as your main before: switching back is free. */
function ctKnown(k) { var h = (G.st || {}).hero || {}, j = ctJobOf(k); return !!j && (h.job === j || !!(h.jobs || {})[j]); }
/** Changing the main class while the tree is in use: free for one you have held, a Main Class Change Scroll for a new one. */
function ctMainChange(k) {
  var j = ctJobOf(k), nm = CT_DATA.classes[k].name; if (!j) return;
  var go = function () { var r = gcall("mainclass", {job: j}); if (r.error) return; var s2 = ctSave(); CT.sel = null; ctStore(Object.assign({}, s2)); toast("Main class: " + nm); };
  if (ctKnown(k)) return m3Ask("Switch main class", "Switch back to " + nm + "? It keeps its rank and tree, and your level stays.", "Switch", go);
  var have = (((G.st || {}).hero || {}).items || {}).i_mscroll || 0;
  if (!have) return toast("A new main class needs a Main Class Change Scroll (Traveling Merchant)");
  m3Ask("Change main class", "Use a Main Class Change Scroll to become a " + nm + "? Your level stays; " + nm + " starts at Novice and clears its own trials.", "Use scroll", go);
}
/** At a guild: a town on the map within 1.5 km of you (the Guild tab counts there). */
function ctAtGuild() {
  if (window.CT_GUILD_TEST) return true;
  try {
    var o = (window.st && st.here) || (typeof worldOrigin === "function" ? worldOrigin() : null); if (!o || !window.map) return false;
    if (map.zoneAt && map.zoneAt(o.lat, o.lon) === "town") return true;
    return (map.townsNear ? map.townsNear() || [] : []).some(function (p) { return (p.cls === "city" || p.cls === "town") && metresApart(o, p) < 1500; });
  } catch (e) { return false; }
}
function ctBrowse() { try { ctConvert(); } catch (e) {} CT.browse = {}; CT.open = true; CT.dock = false; CT.sel = null; ctDraw(); }
function ctClose() { CT.open = false; CT.browse = null; CT.dock = false; var o = $("ctree"); if (o) o.remove(); }

function ctDraw() {
  var old = $("ctree"), os = old && old.querySelector(".ctscroll"), sc = os ? [os.scrollTop, os.scrollLeft] : null;
  if (old) old.remove();
  if (!CT.open) return;
  // a subclass counts only once this class's Spirit Anchor is allocated; otherwise it is none
  var s = ctSave(), main = ctMain(s), sub = s.sub && s.sub !== main && CT_DATA.classes[s.sub] && ctOwned(s, main).indexOf("r3") >= 0 ? s.sub : null;
  if (CT.browse) { // v0.45: Browse shows another class's subclass part of your tree: its nodes can be bought (with your Spirit Anchor), its hybrid line only by binding it at a guild
    if (!CT.browse.k || CT.browse.k === main || !CT_DATA.classes[CT.browse.k]) CT.browse.k = sub || CT_KEYS.filter(function (k) { return k !== main; })[0]; // v0.45: opens on your bound subclass
    sub = CT.browse.k;
  }
  var nodes = ctNodes(main, sub), at = {}; nodes.forEach(function (n) { at[n.id] = n; });
  var owned = ctOwned(s, main), own = function (id) { var n = at[id]; if (!n) return false; if (/:b1$/.test(id)) return owned.indexOf(id.replace(/b1$/, "wb")) >= 0; return ctFree(n) || owned.indexOf(id) >= 0; };
  var nb = function (n) { return n.links.concat(nodes.filter(function (m) { return m.links.indexOf(n.id) >= 0; }).map(function (m) { return m.id; })); };
  var spent = 0; nodes.forEach(function (n) { if (!ctFree(n) && owned.indexOf(n.id) >= 0) spent += n.cost; });
  // kits and hybrid lines of subclasses not bound now still count against the cap
  var others = {};
  owned.forEach(function (id) {
    if (at[id]) return;
    var m = id.match(/^s:([A-Z]+):/), q = id.match(/^h:([A-Z]+)\|([A-Z]+):/);
    if (m) others[m[1]] = 1; else if (q) others[q[1] === main ? q[2] : q[1]] = 1;
  });
  Object.keys(others).forEach(function (k) { if (!CT_DATA.classes[k] || k === main) return; ctNodes(main, k).forEach(function (n) { if (/^[sh]:/.test(n.id) && owned.indexOf(n.id) >= 0) spent += n.cost; }); });
  var pts = ctPoints(), left = pts - spent, lv = ctLevel();
  var why = function (n) {
    if (own(n.id)) return "";
    if (n.kind === "grey") return "Saved for a 2nd subclass";
    if (CT.browse && /^h:/.test(n.id)) return "Bind " + CT_DATA.classes[sub].name + " at a guild";
    if (CT.browse && /^s:/.test(n.id) && !own("r3")) return "Needs the Spirit Anchor";
    if (n.line === "b" && /:b1$/.test(n.id)) return "Opens with Bonded Path";
    if (n.line === "b" && !own(n.id.replace(/b\d+$/, "b1"))) return "Needs Bonded Path";
    if (n.need && lv < n.need) return "Needs Lv " + n.need + (n.need === CT_LEGEND ? " (Legend)" : " (Master)");
    if (ctRules(s)) { // v0.45: ranks open the tree: Class for the Spirit Anchor, Master for Master nodes and hybrid skills, Legend for Legend nodes
      var rk = ((G.st || {}).stats || {}).rank || 0;
      if (n.id === "r3" && rk < 1) return "Needs the Class rank";
      if (n.need >= CT_LEGEND && rk < 3) return "Needs the Legend rank";
      if ((n.need >= CT_MASTER || (n.line === "b" && /:b(3|6|10)$/.test(n.id))) && rk < 2) return "Needs the Master rank";
    }
    if (!nb(n).some(own)) return "Needs " + nb(n).map(function (p) { return at[p] ? at[p].name : ""; }).filter(String).join(" or ");
    if (n.cost > left) return "Needs " + n.cost + " points";
    return "";
  };
  var o = el("div", ""); o.id = "ctree";
  // header
  var hd = el("div", "cthead"), t1 = el("div", "ctrow");
  var ttl = el("div", ""); var rkN = ["Novice", "Class", "Master", "Legend", "Legend"][Math.min(4, ((G.st || {}).stats || {}).rank || 0)];
  ttl.append(el("small", "", (CT.browse ? "SUBCLASS · " + CT_DATA.classes[main].name.toUpperCase() + " + " + CT_DATA.classes[sub].name.toUpperCase() : (ctRules(s) ? rkN.toUpperCase() : "PREVIEW") + " · " + CT_DATA.classes[main].name.toUpperCase())), el("b", "", CT.browse ? "Subclass" : "Class Tree")); // v0.45: while in use, the header shows your rank
  var pp = el("div", "ctpts"); pp.append(el("b", "", spent + " / " + pts), el("small", "", "points" + (CT.test ? " (test)" : (G.st || {}).ctMiles ? " · +" + Math.min(100, G.st.ctMiles) + " real life" : "")));
  t1.append(ttl, pp); hd.append(t1);
  var t2 = el("div", "ctrow");
  var mainSel = el("select", "ctsel");
  CT_KEYS.forEach(function (k) {
    if (ctRules(s) && !ctJobOf(k)) return; // while the tree is in use, the main class is a job you can play
    var op = el("option", "", "Main: " + CT_DATA.classes[k].name + (ctRules(s) && k !== main && !ctKnown(k) ? " (Scroll)" : "")); op.value = k; if (k === main) op.selected = true; mainSel.append(op);
  });
  if (CT.browse) { mainSel = el("select", "ctsel"); CT_KEYS.forEach(function (k) { if (k === main) return; var op = el("option", "", "Class: " + CT_DATA.classes[k].name); op.value = k; if (k === sub) op.selected = true; mainSel.append(op); }); }
  mainSel.onchange = function () {
    if (CT.browse) { CT.browse.k = mainSel.value; CT.sel = null; ctDraw(); return; }
    if (ctRules(s)) { var k = mainSel.value; mainSel.value = main; ctMainChange(k); return; }
    var n = Object.assign({}, s, {main: mainSel.value}); delete n.sub; CT.sel = null; ctStore(n); // a new main starts with no subclass
  };
  var subSel = el("select", "ctsel"); var o0 = el("option", "", "Subclass: none"); o0.value = ""; subSel.append(o0);
  CT_KEYS.forEach(function (k) { if (k === main) return; var op = el("option", "", "Subclass: " + CT_DATA.classes[k].name + ""); op.value = k; if (k === sub) op.selected = true; subSel.append(op); });
  subSel.onchange = function () {
    if (subSel.value && !own("r3")) { toast("Allocate the Spirit Anchor first"); subSel.value = sub || ""; return; }
    if (ctRules(s) && !ctAtGuild()) { toast("Bind a subclass at a guild in a town"); subSel.value = sub || ""; return; } // v0.45
    var n = Object.assign({}, s); if (subSel.value) n.sub = subSel.value; else delete n.sub; CT.sel = null; ctStore(n);
  };
  if (!CT.browse) { // v0.45: the Main class is picked on the class clock
    var mb = el("button", "ctsel ctmainbtn", "Main: " + CT_DATA.classes[main].name); mb.onclick = ctMainClock; mainSel = mb;
  }
  if (!CT.browse) { var sb = el("button", "ctsel ctmainbtn", "Subclass: " + (sub ? CT_DATA.classes[sub].name : "none")); sb.onclick = ctSubClock; subSel = sb; } // v0.45: the class clock
  if (CT.browse) t2.append(mainSel); else t2.append(mainSel, subSel); hd.append(t2);
  var t3 = el("div", "ctrow");
  t3.append(btn(CT.guide ? "Close guide" : "Guide", function () { CT.guide = !CT.guide; ctDraw(); }));
  if (CT.browse) t3.append(btn(s.sub && s.sub === sub ? "Bound" : "Bind " + CT_DATA.classes[sub].name, function () { if (s.sub === sub) return toast(CT_DATA.classes[sub].name + " is your subclass"); ctSubClock(sub); })); // v0.45
  if (!CT.dock) t3.append(btn("Close", ctClose)); // v0.45: docked in the Skills tab, there is nothing to close
  hd.append(t3); o.append(hd);
  // guide
  if (CT.guide) {
    var gd = el("div", "ctguide");
    [["Lines", "w", "Allocate points to any node connected to one you have, in any direction: up, down or across. The first node of each line is free."],
     ["Spirit Anchor", "r", "Binds a second class to your own. Bind one subclass at a guild; its tree opens from here. Three Waystones lead into your hybrid line: Bonded Path, from the subclass's Misc line, opens the hybrid; Twin Arms and Kindred Spirit join it further down. Points you allocate stay yours if you unbind."],
     ["Waystones", "x", "Marker stones where two lines meet. Allocate one to step onto either line without allocating the nodes between. 1 point each, and your first stat +2%."],
     ["Subclass tree", "v", "Your bound class's own tree opens beside yours: its Misc and Main skills, every node at half the points. Its subclass line is saved for a 2nd subclass in a later update."],
     ["Main class", "y", "Your main class stays yours. A Main Class Change Scroll, sold by Merchants for 10,000 Lumens, lets you pick another (coming in the full version)."]
    ].forEach(function (g) { var r = el("div", "ctgi"); var dot = el("i", "ctdot " + g[1]); r.append(dot); var tx = el("div", ""); tx.append(el("b", "", g[0]), el("span", "", g[2])); r.append(tx); gd.append(r); });
    gd.append(el("p", "ctnote", "Preview: the tree is saved, but it does not change battles yet. Points are 2 per level up to 300."));
    o.append(gd);
  }
  // the tree
  var scr = el("div", "ctscroll"), area = el("div", "ctarea"), rowH = 54, top = 36;
  var Y = function (n) { return top + n.row * rowH; };
  var maxRow = 0; nodes.forEach(function (n) { maxRow = Math.max(maxRow, n.row); }); area.style.height = (top + maxRow * rowH + 60) + "px";
  // bands
  var bands = [["t", 1, 12], ["y", 1, 22], ["r", 1, 3]];
  if (sub) bands.push(["st", 4, 15, "v"], ["sy", 4, 25, "v"], ["sr", 4, 9, "g"], ["b", 7, 16, "b", "r"]);
  var dx = CT.browse ? 180 : 0; // v0.45: Browse draws only the subclass part (the hybrid line and the class's own lines)
  var dr = 0; if (CT.browse) { dr = 99; nodes.forEach(function (n) { if (/^[sh]:/.test(n.id)) dr = Math.min(dr, n.row); }); dr = Math.max(0, dr - 1); } // and starts at its top
  var drawN = CT.browse ? nodes.filter(function (n) { return /^[sh]:/.test(n.id); }).map(function (n) { return Object.assign({}, n, {x: n.x - dx, row: n.row - dr}); }) : nodes, atD = {};
  drawN.forEach(function (n) { atD[n.id] = n; });
  if (CT.browse) bands = bands.filter(function (b) { return /^(st|sy|sr|b)$/.test(b[0]); }).map(function (b) { return [b[0], b[1] - dr, b[2] - dr, b[3], b[4]]; });
  bands.forEach(function (b) {
    var x = CT_X[b[4] || b[0]] - dx, d = el("div", "ctband"); d.style.cssText = "left:" + (x - 19) + "px;top:" + (top + b[1] * rowH - 22) + "px;height:" + ((b[2] - b[1]) * rowH + 44) + "px;background:" + CT_COL[b[3] || b[0]][2];
    area.append(d);
  });
  area.style.width = (CT.browse ? 340 : sub ? 510 : 390) + "px";
  // links
  drawN.forEach(function (n) { n.links.forEach(function (p) {
    var A = atD[p]; if (!A) return;
    var x1 = A.x, y1 = Y(A), x2 = n.x, y2 = Y(n), len = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    var lit = own(p) && own(n.id), col = CT_COL[n.line === "x" ? A.line : n.line][1];
    var sg = el("div", "ctseg"); sg.style.cssText = "left:" + x1 + "px;top:" + (y1 - 2.5) + "px;width:" + len + "px;transform:rotate(" + ang + "deg);background:" + (lit ? "#fff" : col) + ";box-shadow:" + (lit ? "0 0 0 1.5px " + col : "none") + ";opacity:" + (lit ? 1 : .4);
    area.append(sg);
  }); });
  // labels
  var labs = [["Misc", 62, "#2f8f86"], ["Main", 142, "#8a6414"], ["Subclass", 222, "#c25b4a"]];
  // a subclass's columns: its name above "Misc" / "Skills", so long names never run into each other
  if (sub) { var bn = CT_DATA.classes[sub].name; labs.push([bn + "\nMisc", 302, "#8a5bb0"], [bn + "\nSkills", 382, "#8a5bb0"], ["2nd sub", 462, "#a39a8e"]); }
  if (CT.browse) labs = labs.filter(function (l) { return l[1] > 222; });
  labs.forEach(function (l) { l = [l[0], l[1] - dx, l[2]]; var two = l[0].indexOf("\n") >= 0, s0 = el("span", "ctlab" + (two ? " two" : ""), l[0]); s0.style.cssText = "left:" + l[1] + "px;top:" + (two ? 3 : 6) + "px;color:" + l[2] + ";transform:translateX(-50%)"; area.append(s0); });
  if (sub) { var sl = el("span", "ctlab", CT_DATA.hybrids[ctPair(main, sub)].name); sl.style.cssText = "left:" + (222 - dx) + "px;transform:translateX(-50%);top:" + (top + (16 - dr) * rowH + 26) + "px;color:#3f6fb8"; area.append(sl); }
  // nodes
  var dots = {}, frames = {};
  drawN.forEach(function (n) {
    var c = CT_COL[n.line], o2 = own(n.id), w = why(n), open = !o2 && !w, b = el("button", "ctnode"), big = /main|sub|hy|anchor/.test(n.kind), way = n.kind === "way";
    var sz = big ? 32 : way ? 20 : 26;
    b.style.cssText = "left:" + (n.x - 18) + "px;top:" + (Y(n) - 18) + "px";
    var d = el("span", "ctdot2", n.kind === "main" ? CT_DATA.classes[main].name.slice(0, 2) : n.kind === "sub" ? CT_DATA.classes[sub].name.slice(0, 2) : n.kind === "anchor" ? "S" : n.kind === "leg" ? "★" : "");
    if ((n.kind === "main" && main) || (n.kind === "sub" && sub)) { d.textContent = ""; d.classList.add("cticon"); d.append(ctIcon(n.kind === "main" ? main : sub)); } // v0.45: class icons
    d.style.cssText = "width:" + sz + "px;height:" + sz + "px;border-radius:" + (way ? "4px" : n.kind === "anchor" ? "8px" : "50%") + ";transform:" + (way ? "rotate(45deg)" : "none") +
      ";border:3px solid " + c[1] + ";background:" + (o2 ? (n.line === "w" ? "#fff" : c[1]) : open ? "#fffdf7" : "#f1e7d4") + ";color:" + (o2 ? (n.line === "w" ? "#3b2a1c" : "#fff") : c[1]) +
      ";opacity:1;box-shadow:none"; // v0.45: solid, never see-through; locked shows by its grey frame and softer icon
    if (!d.classList.contains("cticon") && n.kind !== "leg" && n.kind !== "anchor" || n.kind === "anchor" || n.kind === "leg") { // v0.45: node icons
      try { var gl = ctGlyphName(n, main, sub); if (gl) { d.textContent = ""; d.classList.add("ctg"); var gcv = ctGlyph(gl, o2 ? (n.line === "w" ? "#3b2a1c" : "#ffffff") : c[1], Math.round(sz * (way ? .55 : .62))); if (way) gcv.style.transform = "rotate(-45deg)"; if (!o2 && !open) gcv.style.opacity = ".55"; d.append(gcv); } } catch (e) {}
    }
    dots[n.id] = d;
    b.append(d);
    // v0.45: pixel frames (Gemini) around the node: the colour fill and icon sit inside the rim
    var fk = n.kind === "leg" ? "legend" : n.kind === "anchor" ? "anchor" : way ? "way" : (n.kind === "grey" || (!o2 && !open)) ? "locked" : big ? "big" : "small";
    var fs = Math.round((way ? sz * 1.414 : sz) / (way ? .78 : .74)), fr = el("img", "ctframe" + (CT.sel === n.id ? " sel" : "")); fr.alt = ""; fr.src = "ctframes/" + fk + ".png";
    fr.style.cssText = "width:" + fs + "px;height:" + fs + "px;transform:translate(-50%," + (fk === "legend" ? -55 : -50) + "%)";
    fr.onerror = function () { fr.remove(); d.style.borderWidth = "3px"; };
    d.style.borderWidth = "0"; frames[n.id] = fr; b.append(fr); b.setAttribute("aria-label", n.name + (o2 ? ", allocated" : open ? ", open" : ", locked"));
    b.onclick = function () {
      if (dots[CT.sel]) dots[CT.sel].style.boxShadow = "none";
      if (frames[CT.sel]) frames[CT.sel].classList.remove("sel");
      CT.sel = n.id; if (frames[n.id]) frames[n.id].classList.add("sel"); else d.style.boxShadow = "0 0 0 4px #f5d08a";
      var nc = mkCard(); o.querySelector(".ctcard").replaceWith(nc);
    };
    area.append(b);
  });
  // zoom: pinch, or the - and + buttons; the point under your fingers stays put
  area.style.zoom = CT.zoom;
  var wrap = el("div", "ctwrap"), zb = el("div", "ctzoom");
  var setZoom = function (z, mx, my) {
    z = Math.max(0.4, Math.min(1.5, z)); var z0 = CT.zoom; if (Math.abs(z - z0) < 0.001) return;
    if (mx == null) { mx = scr.clientWidth / 2; my = scr.clientHeight / 2; }
    var px = (scr.scrollLeft + mx) / z0, py = (scr.scrollTop + my) / z0;
    CT.zoom = z; area.style.zoom = z;
    scr.scrollLeft = px * z - mx; scr.scrollTop = py * z - my;
  };
  zb.append(btn("\u2212", function () { setZoom(CT.zoom / 1.25); }), btn("+", function () { setZoom(CT.zoom * 1.25); }));
  var pinch = null, gap = function (t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); };
  scr.addEventListener("touchstart", function (e) { if (e.touches.length === 2) pinch = {d: gap(e.touches), z: CT.zoom}; }, {passive: true});
  scr.addEventListener("touchmove", function (e) {
    if (!pinch || e.touches.length !== 2) return;
    e.preventDefault();
    var r = scr.getBoundingClientRect(), t = e.touches;
    setZoom(pinch.z * gap(t) / pinch.d, (t[0].clientX + t[1].clientX) / 2 - r.left, (t[0].clientY + t[1].clientY) / 2 - r.top);
  }, {passive: false});
  scr.addEventListener("touchend", function (e) { if (e.touches.length < 2) pinch = null; });
  scr.append(area); wrap.append(scr, zb); o.append(wrap);
  // the selected node
  var mkCard = function () {
    var cur = at[CT.sel] || (CT.browse ? at["s:" + sub + ":w"] : null) || at.r3, card = el("div", "ctcard"), o3 = own(cur.id), w3 = why(cur);
    var r1 = el("div", "ctrow"); r1.append(el("b", "", cur.name), el("span", "ctchip " + (o3 ? "own" : w3 ? "lock" : "open"), o3 ? "Allocated" : w3 ? "Locked" : "Open")); card.append(r1);
    card.append(el("small", "", CT_COL[cur.line][0] + (cur.cost ? " · " + cur.cost + (cur.cost > 1 ? " points" : " point") : " · free")), el("p", "", cur.fx));
    if (CT.browse && /^[sh]:/.test(cur.id) && CT_DATA.classes[sub]) card.append(el("small", "ctsoon", "Works at 75% until " + CT_DATA.classes[sub].name + " is your bound subclass."));
    // a hybrid passive that needs a part of the game still to come says so
    try { var hm = sub && cur.id.match(/^h:[A-Z]+\|[A-Z]+:b(\d+)$/), hpI = hm ? {1: "sig", 4: 0, 7: 1, 9: 2}[hm[1]] : null;
      if (hpI != null && window.HY_P) { var hl = HY_P["hy_" + ctPair(main, sub).replace("|", "_").toLowerCase()], hs = hpI === "sig" ? hl.sig : hl.p[hpI];
        if (hs && hs.every(function (q) { return q.t === "note" || q.w === "never"; })) card.append(el("small", "ctsoon", "Takes effect in a coming update.")); } } catch (e) {}
    var act = btn(o3 ? "Allocated" : w3 || "Allocate (" + cur.cost + ")", function () {
      if (o3 || w3) return;
      var n = Object.assign({}, s), ow = Object.assign({}, n.own || {}); ow[main] = owned.concat([cur.id]); n.own = ow; if (!n.main) n.main = main; ctStore(n);
    });
    if (o3 || w3) act.className = "off";
    var rs = btn("Reset tree", function () {
      var go = function () { var n = Object.assign({}, s), ow = Object.assign({}, n.own || {}); ow[main] = []; n.own = ow; delete n.sub; CT.sel = null; ctStore(n); };
      var paid = ctRules(s) && s.convAt && Date.now() - s.convAt > 7 * 864e5; // v0.45: free in the first week; then 500 Lumens at a guild
      if (!paid) return go();
      if (!ctAtGuild()) { toast("Reset the tree at a guild in a town"); return; }
      m3Ask("Reset the tree", "Return every point of your " + CT_DATA.classes[main].name + " tree for 500 Lumens?", "Reset · 500", function () { var r = gcall("ctreset", {}); if (!r.error) go(); });
    });
    rs.className = "ctghost";
    var r2 = el("div", "ctrow"); r2.append(act, rs);
    if (CT.browse) { r2 = el("div", "ctrow"); r2.append(act); } // v0.45: no reset from Browse
    card.append(r2);
      return card;
  };
  o.append(mkCard());
  if (CT.dock) { // v0.45: the tree fills the Skills tab between its tabs and the bottom bar
    var gm = $("game"), sg = gm && gm.querySelector(".m3seg"), nv = $("m3nav");
    o.classList.add("dock"); o.style.top = (sg ? Math.round(sg.getBoundingClientRect().bottom + 6) : 120) + "px"; o.style.bottom = (nv ? Math.max(0, Math.round(innerHeight - nv.getBoundingClientRect().top)) : 72) + "px";
    (gm || document.body).append(o);
  } else document.body.append(o);
  if (sc) { scr.scrollTop = sc[0]; scr.scrollLeft = sc[1]; }
}

// the way in: a card at the top of the Skills tab
var _ui2SkillsCT = ui2Skills;
ui2Skills = function (b, st) {
  _ui2SkillsCT.apply(this, arguments);
  if (b.querySelector(".ctentry")) return;
  var cd = el("div", "gcard ctentry");
  var live = ctLive();
  var w2 = CT_W2[((G.st || {}).hero || {}).job];
  var always = w2 || !!ctSave().v2; // v0.45: once converted, the class tree is always used in battle
  var tg = btn(always ? "Class tree in battle: Always on" : live ? "Class tree in battle: On" : "Class tree in battle: Off", function () {
    if (always) return toast(w2 ? CT_DATA.classes[CT_JOB[G.st.hero.job]].name + " has only the class tree" : "Your class tree is always used in battle now");
    var n = Object.assign({}, ctSave()); n.live = !live; if (!n.main) n.main = ctMain(n); ctStore(n); gstate(); gameDraw();
    toast(n.live ? "Your class tree now sets your stats and skills" : "Back to your old skill tree");
  });
  tg.className = "plain cttoggle" + (live ? " on" : "");
  cd.append(el("b", "", always ? "Class tree" : "New class tree · test"), el("p", "ctnote", always
      ? "Your stats, skills and specials come from your class tree: your main class, your bound subclass and its hybrid." : live
      ? "Your stats and skills now come from the class tree. Turn it off to go back to your old skill tree, as it was."
      : "Try the coming class system: all 20 classes, the Spirit Anchor, Waystones and 190 hybrids. Turn it on to use it in battle; your old skill tree stays as it is."),
    btn("Open the class tree", ctOpen), tg);
  var h2 = b.querySelector(":scope > h2"); if (h2) h2.before(cd); else b.prepend(cd);
  // while the class tree is in use, the old skill tree does not count: hide it (it is kept, and comes back when switched off)
  if (live) {
    var oh = [].filter.call(b.querySelectorAll(":scope > h2"), function (x) { return /^Skill tree/.test(x.textContent); })[0];
    if (oh) { var n = oh.nextElementSibling; oh.classList.add("ctold"); while (n && n.tagName !== "H2") { n.classList.add("ctold"); n = n.nextElementSibling; } } // the old tree, its Crossroads and trained stats
    [].forEach.call(b.querySelectorAll(":scope > .tree"), function (x) { x.classList.add("ctold"); });
  }
  // v0.45: the Browse tab, added after the old tree is hidden so it is never hidden with it
  var bw = el("div", "gcard ctbrowse"); // every class's tree and hybrid line, to plan ahead
  bw.append(el("h3", "", "Browse classes"), el("p", "ctnote", "Look at another class's part of your tree and buy into it with your Spirit Anchor. Its hybrid line opens when you bind the class at a guild."));
  var bb = btn("Browse the class trees", ctBrowse); bb.className = "gbig"; bw.append(bb); b.append(bw);
};

(function () {
  var css = document.createElement("style");
  css.textContent = "#ctree.dock{z-index:2420;border-top:2px solid #d8b98a}#ctree.dock .cthead{padding:8px 12px;gap:6px}#ctree.dock .cthead b{font-size:17px}" + "#ctree{position:fixed;inset:0;z-index:2500;background:#f3e6cc;color:#3b2a1c;font-family:Nunito,system-ui,sans-serif;display:flex;flex-direction:column}" +
    "#ctree .cthead{background:#6b4528;color:#fff3dc;padding:10px 12px;display:flex;flex-direction:column;gap:8px;box-shadow:0 3px 0 #4e311c}" +
    "#ctree .ctrow{display:flex;gap:8px;align-items:center;justify-content:space-between}" +
    "#ctree .cthead small{display:block;font-size:11px;color:#f2cf8f;letter-spacing:.04em}#ctree .cthead b{font-size:20px}" +
    "#ctree .ctpts{background:#4e311c;border:2px solid #c9862c;border-radius:12px;padding:4px 10px;text-align:right}#ctree .ctpts b{font-size:17px;color:#f5d08a}#ctree .ctpts small{color:#f6e4c4}" +
    "#ctree .ctsel{flex:1;min-height:38px;border-radius:10px;border:2px solid #c9862c;background:#4e311c;color:#f5d08a;font-weight:800;padding:0 6px}" +
    "#ctree .cthead button{flex:1;min-height:38px;border-radius:99px;border:2px solid #c9862c;background:#d9973a;color:#3b2a1c;font-weight:800}" +
    "#ctree .ctguide{background:#fff8ea;border-bottom:2px solid #d8b98a;padding:10px 12px;display:flex;flex-direction:column;gap:8px;max-height:45vh;overflow:auto}" +
    "#ctree .ctgi{display:flex;gap:10px}#ctree .ctgi b{display:block;font-size:14px}#ctree .ctgi span{font-size:13px;color:#5a3a22}" +
    "#ctree .ctdot{flex:none;margin-top:3px;width:14px;height:14px;border-radius:50%;border:3px solid}" +
    "#ctree .ctdot.w{border-color:#8a7a68;background:#fff}#ctree .ctdot.r{border-color:#c25b4a;background:#c25b4a;border-radius:4px}#ctree .ctdot.x{border-color:#b8781f;background:#fbe7c2;border-radius:2px;transform:rotate(45deg);width:11px;height:11px}" +
    "#ctree .ctdot.v{border-color:#8a5bb0;background:#8a5bb0}#ctree .ctdot.y{border-color:#c9962c;background:#c9962c}" +
    "#ctree .ctnote{font-size:12px;color:#6e5640;margin:0}" +
    "#ctree .ctwrap{flex:1;position:relative;min-height:0;display:flex}#ctree .ctscroll{flex:1;overflow:auto;-webkit-overflow-scrolling:touch}#ctree .ctzoom{position:absolute;right:10px;bottom:10px;display:flex;flex-direction:column;gap:6px}#ctree .ctzoom button{width:40px;height:40px;padding:0;border-radius:50%;background:#6b4528;color:#fff3dc;border:2px solid #d99a3a;font-size:22px;font-weight:800;line-height:1;text-align:center;box-shadow:0 2px 0 #4e311c}#ctree .ctarea{position:relative;width:390px;margin:0 auto}" +
    "#ctree .ctband{position:absolute;width:38px;border-radius:18px}#ctree .ctseg{position:absolute;height:5px;border-radius:3px;transform-origin:0 50%}" +
    "#game .ctentry .ctnote{font-size:12.5px;line-height:1.45;margin:4px 0 8px;color:#5f4b37}" +
    "#game .ctentry button.cttoggle{width:100%;margin-top:8px}" +
    "html body #game.m3.m3 #gbody .gcard.ctentry button.cttoggle.on{background:#2f2218!important;color:#fff7e6!important;box-shadow:none!important}" +
    "html body #game #gbody .ctold{display:none!important}" +
    "#ctree .ctlab{position:absolute;font-size:11px;font-weight:800;background:#f3e6cc;padding:0 5px;border-radius:99px;white-space:nowrap}" +
    "#ctree .ctlab.two{white-space:pre;text-align:center;line-height:1.1;border-radius:8px;padding:1px 5px;max-width:76px;overflow:hidden;text-overflow:ellipsis}" +
    "#ctree .ctnode{position:absolute;width:36px;height:36px;padding:0;border:0;background:transparent;display:flex;align-items:center;justify-content:center}" +
    "#ctree .ctdot2{box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800}" +
    "#ctree .ctcard{background:#fff8ea;border-top:2px solid #d8b98a;padding:10px 14px 14px;display:flex;flex-direction:column;gap:4px}" +
    "#ctree .ctcard b{font-size:16px}#ctree .ctcard small{font-weight:800;color:#6e5640}#ctree .ctcard p{margin:0;font-size:13px;color:#5a3a22}" +
    "#ctree .ctchip{font-size:12px;font-weight:800;padding:3px 9px;border-radius:99px;background:#ead6b0}#ctree .ctchip.own{background:#6f8f5a;color:#fff8ea}#ctree .ctchip.lock{background:#e2d3bd}" +
    "#ctree .ctcard button{flex:1;min-height:44px;border-radius:12px;border:0;background:#d9973a;color:#3b2a1c;font-weight:800;box-shadow:0 3px 0 #a86f22}" +
    "#ctree .ctcard button.off{background:#efe3cc;box-shadow:none;color:#6e5640}#ctree .ctcard button.ctghost{flex:none;padding:0 14px;background:#fff8ea;border:2px solid #7a5230;box-shadow:none}";
  document.head.append(css);
})();

// ---------- v0.45 stage 2: what the tree gives in battle ----------
/* The summary of a tree: stat bonuses, skills (matched to the game's skills by name), Rank II/III, forks (evolutions) and specials.
   Saved with the tree; the game uses it only while "Use the class tree in battle" is on (cs2.live), so switching it off gives back
   the old skill tree, trained stats and job skills exactly as they were. */
var CT_STAT = {HP: "hp", SP: "sp", ATK: "atk", MAG: "mag", DEF: "def", MDEF: "mdef", SPD: "spd", Crit: "dex", DEX: "dex"};
function ctJobOf(key) { for (var j in CT_JOB) if (CT_JOB[j] === key && j !== "business") return j; return null; }
function ctSkillId(name, key) {
  var sk = gcat().skills, n = name.replace(/’/g, "'").toLowerCase(), job = gcat().jobs[ctJobOf(key)] || {}, mine = (job.skills || []).map(function (p) { return p[1]; });
  var ids = Object.keys(sk).filter(function (k) { return String(sk[k].name || "").replace(/’/g, "'").toLowerCase() === n; });
  return ids.filter(function (i) { return mine.indexOf(i) >= 0; })[0] || ids[0] || null;
}
function ctSubOf(s, main) { return s.sub && s.sub !== main && CT_DATA.classes[s.sub] && ctOwned(s, main).indexOf("r3") >= 0 ? s.sub : null; }
var CT_STAT_K = {hp: "hp", sp: "sp", atk: "atk", mag: "mag", def: "def", mdef: "mdef", spd: "spd", dex: "dex"};
/** v0.45: a class you bought into but have not bound (or hybrid you are not in) works at 75%: its stats, skills, specials and passives. */
var CT_PART = .75;
function ctPartHook(x) { var y = Object.assign({}, x); if (typeof y.v === "number") y.v = Math.round(y.v * CT_PART * 1000) / 1000; if (typeof y.cap === "number") y.cap = Math.round(y.cap * CT_PART * 1000) / 1000; y.part = true; return y; }
/** 1 for your own and bound classes' skills, .75 for one from an unbound class. */
function ctPartM(id) { try { if (!ctLive()) return 1; return ((ctSave().sum || {}).part || []).indexOf(id) >= 0 ? CT_PART : 1; } catch (e) { return 1; } }
function ctSummary(s) {
  s = s || ctSave();
  var main = ctMain(s), sub = ctSubOf(s, main), owned = ctOwned(s, main);
  var nodes = ctNodes(main, sub), at = {}; nodes.forEach(function (n) { at[n.id] = n; });
  var own = function (id) { var n = at[id]; if (!n) return false; if (/:b1$/.test(id)) return owned.indexOf(id.replace(/b1$/, "wb")) >= 0; return ctFree(n) || owned.indexOf(id) >= 0; };
  var fx = {}, skills = [], rank = {}, evo = [], specials = [], missing = [], hy = null, hyx = {}, hyx2 = [];
  var addFx = function (k, v) { if (k) fx[k] = Math.round(((fx[k] || 0) + v) * 1000) / 1000; };
  var hp = sub ? "h:" + ctPair(main, sub) + ":" : "";
  var subMul = (own("r1") ? 1.05 : 1) * (sub && own(hp + "wk") ? 1.5 : 1); // Adaptable, Kindred Spirit
  nodes.forEach(function (n) {
    if (!own(n.id) || n.kind === "grey") return;
    var isSub = /^s:/.test(n.id), key = isSub ? sub : main, C = CT_DATA.classes[key], mul = isSub ? subMul : 1, m;
    if ((m = n.name.match(/^(HP|SP|ATK|MAG|DEF|MDEF|SPD|Crit|DEX) \+(\d+)%$/))) addFx(CT_STAT[m[1]], m[2] / 100 * mul);
    else if (n.fx === "All stats +5%") ["hp", "sp", "atk", "mag", "def", "mdef", "spd", "dex"].forEach(function (k) { addFx(k, .05 * mul); });
    else if (n.kind === "way" && (m = n.fx.match(/(HP|SP|ATK|MAG|DEF|MDEF|SPD|Crit|DEX) \+2%$/))) addFx(CT_STAT[m[1]], .02);
    else if (/^Hybrid stats/.test(n.name)) n.fx.split(", ").forEach(function (p) { var q = p.match(/^(\w+) \+(\d+)%$/); if (q) addFx(CT_STAT[q[1]], q[2] / 100); });
    // skills from the Main skills line (yours, or the bound subclass's)
    if (/(^|:)y\d+$/.test(n.id) && C) {
      var base = n.name.replace(/ (II|III|fork)$/, ""), suf = (n.name.match(/ (II|III|fork)$/) || [])[1];
      if (C.skills.some(function (x) { return x[0] === base; })) {
        var id = ctSkillId(base, key);
        if (!id) { if (!suf && missing.indexOf(base) < 0) missing.push(base); }
        else if (!suf) { if (skills.indexOf(id) < 0) skills.push(id); }
        else if (suf === "fork") { if (evo.indexOf(id) < 0) evo.push(id); }
        else rank[id] = Math.max(rank[id] || 1, suf === "III" ? 3 : 2);
      }
    }
    // the hybrid line: its two skills and the Legend ultimate, the signature (and Signature II) and three passives
    if (hp && n.id.indexOf(hp) === 0 && (m = n.id.slice(hp.length).match(/^b(\d+)$/))) {
      var bi = +m[1], hk = "hy_" + ctPair(main, sub).replace("|", "_").toLowerCase();
      var sid = {3: hk + "_1", 6: hk + "_2", 10: hk + "_u"}[bi]; if (sid && skills.indexOf(sid) < 0) skills.push(sid);
      hy = hy || {k: hk, p: [], sig: false, sig2: false};
      if (bi === 1) hy.sig = true; if (bi === 8) hy.sig2 = true;
      var pi = {4: 0, 7: 1, 9: 2}[bi]; if (pi != null && hy.p.indexOf(pi) < 0) hy.p.push(pi);
    }
    // specials and real-world nodes of the Misc line (their effects come in a later step)
    if (/(^|:)t\d+$/.test(n.id) && !/ \+\d+%$/.test(n.name) && n.fx !== "All stats +5%") specials.push((isSub ? key + ":" : "") + n.name);
  });
  // v0.45: every other tree you bought into stays on: its stats, general skills and passive nodes, and the other hybrids' skills and passives.
  // A class's unique passive, signature and ultimate work only while it is the bound subclass.
  var hyo = [], seen = {}, part = [];
  owned.forEach(function (id) { var m1 = id.match(/^s:([A-Z]+):/), q1 = id.match(/^h:([A-Z]+)\|([A-Z]+):/), k = m1 ? m1[1] : q1 ? (q1[1] === main ? q1[2] : q1[1]) : null; if (k && k !== sub && k !== main && CT_DATA.classes[k]) seen[k] = 1; });
  Object.keys(seen).forEach(function (k) {
    var hp2 = "h:" + ctPair(main, k) + ":", C2 = CT_DATA.classes[k], ho = null, mul2 = (own("r1") ? 1.05 : 1) * CT_PART; // an unbound class works at 75%
    ctNodes(main, k).forEach(function (n) {
      if (owned.indexOf(n.id) < 0 || n.kind === "grey" || !/^[sh]:/.test(n.id)) return;
      var m2;
      if ((m2 = n.name.match(/^(HP|SP|ATK|MAG|DEF|MDEF|SPD|Crit|DEX) \+(\d+)%$/))) addFx(CT_STAT[m2[1]], m2[2] / 100 * mul2);
      else if (n.fx === "All stats +5%") ["hp", "sp", "atk", "mag", "def", "mdef", "spd", "dex"].forEach(function (q) { addFx(q, .05 * mul2); });
      else if (/^Hybrid stats/.test(n.name)) n.fx.split(", ").forEach(function (p) { var q = p.match(/^(\w+) \+(\d+)%$/); if (q) addFx(CT_STAT[q[1]], q[2] / 100 * CT_PART); });
      if (/^s:[A-Z]+:y\d+$/.test(n.id) && !/ (II|III|fork)$/.test(n.name) && C2.skills.some(function (x) { return x[0] === n.name; })) { var id2 = ctSkillId(n.name, k); if (id2 && skills.indexOf(id2) < 0) { skills.push(id2); part.push(id2); } }
      if (/^s:[A-Z]+:t\d+$/.test(n.id) && !/ \+\d+%$/.test(n.name) && n.fx !== "All stats +5%") specials.push("~" + k + ":" + n.name);
      if (n.id.indexOf(hp2) === 0 && (m2 = n.id.slice(hp2.length).match(/^b(\d+)$/))) {
        var hk2 = "hy_" + ctPair(main, k).replace("|", "_").toLowerCase(), b2 = +m2[1];
        if (b2 === 3 || b2 === 6) { var sid2 = hk2 + "_" + (b2 === 3 ? 1 : 2); if (skills.indexOf(sid2) < 0) { skills.push(sid2); part.push(sid2); } }
        var pi2 = {4: 0, 7: 1, 9: 2}[b2]; if (pi2 != null) { ho = ho || {k: hk2, p: []}; ho.p.push(pi2); }
      }
    });
    if (ho) hyo.push(ho);
  });
  // the hybrid's passives that always apply: stats into fx, out-of-battle numbers into hyx (the server checks both)
  if (window.HY_P && ((hy && HY_P[hy.k]) || hyo.length)) {
    var P = (hy && HY_P[hy.k]) || {sig: [], p: []}, list = [];
    if (hy && hy.sig) P.sig.forEach(function (x) { list.push(hy.sig2 && x.v ? Object.assign({}, x, {v: x.v * 1.5}) : x); });
    if (hy) hy.p.forEach(function (i) { list = list.concat(P.p[i] || []); });
    hyo.forEach(function (o) { var Q = HY_P[o.k]; if (Q) o.p.forEach(function (i) { list = list.concat((Q.p[i] || []).map(ctPartHook)); }); });
    list.forEach(function (x) {
      if (x.t === "stat" && !x.w && !x.each && CT_STAT_K[x.k]) addFx(CT_STAT_K[x.k], x.v);
      if (/^(shop|sell|coins|drops|exp)$/.test(x.t) && !x.w) hyx[x.t] = Math.round(((hyx[x.t] || 0) + (x.v || 0)) * 1000) / 1000;
      else if (/^(shop|sell|coins|drops|exp)$/.test(x.t) || x.t === "srv") hyx2.push({k: x.t === "srv" ? x.k : x.t, v: x.v || 0, w: x.w || ""}); // checked by the server when it happens
    });
  }
  var title = hy && hy.sig && sub && CT_DATA.hybrids[ctPair(main, sub)] ? CT_DATA.hybrids[ctPair(main, sub)].name.replace(/[^A-Za-z '\u2019-]/g, "") : "";
  var ltitle = title ? String(CT_DATA.hybrids[ctPair(main, sub)].legend || "").replace(/[^A-Za-z '\u2019-]/g, "") : "";
  return {main: main, sub: sub, job: ctJobOf(main), subJob: sub ? ctJobOf(sub) : null, fx: fx, skills: skills, rank: rank, evo: evo, specials: specials, part: part, missing: missing, hy: hy, hyx: hyx, hyx2: hyx2, title: title, ltitle: ltitle, hyo: hyo};
}
/** v0.45: once a hero is converted, the class rules hold whether or not the tree is in battle yet: the main class is your job (a scroll changes it), a subclass is bound at a guild once a day, ranks open the tree. */
function ctRules(s) { s = s || ctSave(); return !!(s.live || s.v2); }
function ctLive() { var s = ctSave(); return !!(s.live && s.sum); }
// Rank II: more power, less SP. Rank III: more again. A fork evolves the skill. (Only while the tree is in use.)
var _skillOfCT = skillOf;
skillOf = function (id) {
  var x = _skillOfCT.apply(this, arguments);
  try {
    if (!ctLive()) return x;
    var sum = ctSave().sum, r = (sum.rank || {})[id] || 1;
    if ((sum.evo || []).indexOf(id) >= 0 && !x.evo) { var ev = ((G.st.hero.evolved || []).slice()); G.st.hero.evolved = ev.concat([id]); x = _skillOfCT.apply(this, arguments); G.st.hero.evolved = ev; }
    if (r > 1) {
      var pk = r === 3 ? 1.3 : 1.15, sk = r === 3 ? .85 : .9;
      if (x.pow) x.pow = Math.round(x.pow * (x.kind === "buff" ? 1 : pk) * 100) / 100;
      if (x.kind === "buff" && x.pow) x.pow = Math.round((1 + (x.pow - 1) * pk) * 100) / 100;
      if (x.sp) x.sp = Math.max(1, Math.round(x.sp * sk));
      x.rank = r; x.name = x.name + (r === 3 ? " III" : " II");
    }
    if (ctPartM(id) < 1) {
      x = Object.assign({}, x); x.part = CT_PART;
      if (!x.a && x.pow) x.pow = x.kind === "buff" ? Math.round((1 + (x.pow - 1) * CT_PART) * 100) / 100 : Math.round(x.pow * CT_PART * 100) / 100;
    }
  } catch (e) {}
  return x;
};
// the bound subclass's skills work at full power, like your own
if (typeof cbNative === "function") (function () {
  var _cbn = cbNative;
  cbNative = function (u, x) {
    if (_cbn.apply(this, arguments)) return true;
    try { var sj = ctLive() && u === B.party[0] && ctSave().sum.subJob; if (sj && x.cls && x.cls.indexOf(sj) >= 0) return true;
      if (sj) return ((gcat().jobs[sj] || {}).skills || []).some(function (p) { return p[1] === x.id; }); } catch (e) {}
    return false;
  };
})();

// v0.45: a tree the server marked stale (main class changed) or a Wave 2 hero without a summary yet: work it out and save it once
(function () {
  var busy = false, _gdCT = gameDraw;
  gameDraw = function () {
    try {
      var h = (G.st || {}).hero || {}, s = h.cs2;
      if (!busy && s && h.job && (s.stale || (CT_W2[h.job] && (!s.sum || !s.live)))) {
        busy = true; var n = Object.assign({}, s); delete n.stale; n.v2 = 1; if (CT_W2[h.job]) { n.live = true; n.main = CT_JOB[h.job]; }
        try { ctStore(n); } finally { busy = false; }
      }
    } catch (e) { busy = false; }
    return _gdCT.apply(this, arguments);
  };
})();

// ---------- v0.45: the class clock (from the "Choose your main class" mockup): the 20 classes around a dial ----------
var CT_INI = {W: "W", GD: "Gd", BS: "Sm", GU: "G", AR: "A", CA: "Ca", WF: "Wf", T: "T", VA: "V", SG: "St", M: "M", GE: "Ge", CH: "Ch", HE: "He", C: "C", PI: "Pi", AP: "Ap", TA: "Ta", BA: "Bd", ME: "Me"};
var CT_REALW = {CA: 1, WF: 1, SG: 1, CH: 1, HE: 1, PI: 1}, CT_NEWC = {GD: 1, GE: 1, BA: 1};
var CT_ABOUT = {W: "Swords, axes and spears. Tough", GD: "A true tank: protects allies and draws hits", BS: "Hammers. Refines gear, opens potentials, forges Seal Cards",
  GU: "Guns. Huge damage that pierces armour", AR: "Bows. Acts first, never misses", CA: "Stronger from first visits to new places", WF: "Stronger the farther you walk",
  T: "Daggers. Fast, steals", VA: "Drains life. Strong at night, weak to light", SG: "Spells follow the real moon phase", M: "Fire, ice and thunder. Strong magic",
  GE: "Earth and weather magic; real weather and terrain", CH: "Turn control; real time of day and alarm trips", HE: "Charges while you stay in one place",
  C: "Heals and holy light", PI: "Stronger by returning to places that matter", AP: "Brews potions. Items heal 50% more", TA: "Whips and a monster party",
  BA: "Songs that buff the party and grant extra turns", ME: "Coin attacks, shop discounts, better loot, more coins"};
/** A class's icon (assets/classicons/KEY.png); the letters show if it fails to load. */
function ctIcon(k) { var im = el("img", "ckicon"); im.alt = ""; im.src = "classicons/" + k + ".png"; im.onerror = function () { im.replaceWith(document.createTextNode(CT_INI[k] || k)); }; return im; }
function ctClockCol(i) { return "hsl(" + (i * 18) + ",42%,56%)"; }
/** o: {sel: key, star: key (your main: marked, not pickable), badge: fn(k) -> short text, onPick: fn(k), kicker: fn(k), desc: fn(k)} */
function ctClock(o) {
  var W = 300, C0 = W / 2, R = 122, wrap = el("div", "ctclock");
  var pos = function (i, r) { var a = (-90 + i * 18) * Math.PI / 180; return [C0 + r * Math.cos(a), C0 + r * Math.sin(a)]; };
  var si = Math.max(0, CT_KEYS.indexOf(o.sel));
  CT_KEYS.forEach(function (k, i) { var p = pos(i, 98), t = el("span", "cktick"); t.style.left = (p[0] - 2) + "px"; t.style.top = (p[1] - 2) + "px"; wrap.append(t); });
  var hp = pos(si, 44), hand = el("span", "ckhand"); hand.style.left = hp[0] + "px"; hand.style.top = (hp[1] - 3) + "px"; hand.style.transform = "rotate(" + (-90 + si * 18) + "deg)"; wrap.append(hand);
  CT_KEYS.forEach(function (k, i) {
    var on = k === o.sel, star = k === o.star, sz = on ? 38 : 30, p = pos(i, R), b = el("button", "ckn" + (on ? " on" : "") + (CT_REALW[k] ? " real" : "") + (star ? " star" : ""), "");
    b.append(ctIcon(k)); if (star) b.append(el("i", "ckbadge ckstar", "★")); // v0.45: class icons; your main wears a star
    b.style.left = (p[0] - sz / 2) + "px"; b.style.top = (p[1] - sz / 2) + "px"; b.style.width = b.style.height = sz + "px"; b.style.background = ctClockCol(i);
    b.setAttribute("aria-label", CT_DATA.classes[k].name + (star ? ", your main class" : "")); b.setAttribute("aria-pressed", on ? "true" : "false");
    var bd = o.badge && o.badge(k); if (bd && !on) b.append(el("i", "ckbadge", bd));
    b.onclick = function () { if (!star) o.onPick(k); };
    wrap.append(b);
  });
  var c = CT_DATA.classes[o.sel] || {}, mid = el("div", "ckmid");
  mid.append(el("span", "ckkick", o.kicker ? o.kicker(o.sel) : CT_REALW[o.sel] ? "REAL-WORLD CLASS" : CT_NEWC[o.sel] ? "NEW CLASS" : "CLASS"), el("b", "", c.name || ""), el("small", "", o.desc ? o.desc(o.sel) : CT_ABOUT[o.sel] || ""));
  wrap.append(mid);
  return wrap;
}
/** The hybrids a class makes with each of the other 19 (shown under the clock). */
function ctClockHybrids(k) {
  var box = el("div", "ckhy");
  CT_KEYS.forEach(function (q, i) {
    if (q === k) return; var hy = CT_DATA.hybrids[ctPair(k, q)] || {}, r = el("div", "ckrow"), dot = el("span", "ckdot" + (CT_REALW[q] ? " real" : ""));
    dot.style.background = ctClockCol(i); dot.append(ctIcon(q));
    var a = el("span", "cka"), an = el("span", "ckan"); an.append(el("b", "", CT_DATA.classes[q].name), el("small", "", (CT_SPEC[q] || [""])[0])); a.append(dot, an);
    var bb = el("span", "ckb"); bb.append(el("b", "", hy.name || ""), el("small", "", (hy.role || "") + (hy.sig ? " · " + hy.sig : "")));
    r.append(a, bb); box.append(r);
  });
  return box;
}
/** The Main class picker in the class tree: the clock in a sheet. */
function ctMainClock() {
  var s = ctSave(), main = ctMain(s), pick = main, sh = el("div", "ckcover");
  var draw = function () {
    sh.innerHTML = ""; var box = el("div", "ckbox");
    box.append(el("h3", "", "Main class"), el("p", "ctnote", ctRules(s) ? "Tap a class. Classes you have played switch back free; a new one takes a Main Class Change Scroll." : "Tap a class to preview it as your main."));
    box.append(ctClock({sel: pick, onPick: function (k) { pick = k; draw(); },
      badge: function (k) { return ctRules(s) && k !== main && !ctKnown(k) ? "S" : ""; },
      kicker: function (k) { return k === main ? "YOUR MAIN CLASS" : ctRules(s) && !ctKnown(k) ? "NEEDS A SCROLL" : ctRules(s) ? "PLAYED BEFORE · FREE" : CT_REALW[k] ? "REAL-WORLD CLASS" : "CLASS"; }}));
    box.append(ctClassCard(pick));
    var row = el("div", "ckbtns");
    var go = btn(pick === main ? "Close" : (ctRules(s) && !ctKnown(pick) ? "Use scroll: " : "Switch to ") + CT_DATA.classes[pick].name, function () {
      sh.remove(); if (pick === main) return;
      if (ctRules(s)) return ctMainChange(pick);
      var n = Object.assign({}, s, {main: pick}); delete n.sub; CT.sel = null; ctStore(n);
    });
    go.className = "ckgo"; row.append(go);
    if (pick !== main) { var cl = btn("Cancel", function () { sh.remove(); }); cl.className = "plain"; row.append(cl); }
    box.append(row); sh.append(box);
  };
  sh.onclick = function (e) { if (e.target === sh) sh.remove(); };
  draw(); document.body.append(sh);
}
/** v0.45: each class's specialty and gimmick: [tag for subclass rows, specialty, gimmick]. */
var CT_SPEC = {
  W: ["Tough melee", "Front-line fighter with high HP and DEF", "Iron Will endures one lethal blow; Counter strikes back when hit"],
  GD: ["Tank · Taunts", "Draws foe attacks and shields allies", "Taunt, Intercept and Aegis barriers; resists ailments"],
  BS: ["Crafter · Hammer", "Hammer fighter who improves gear", "Better refines, opens potentials, forges extra Seal Cards"],
  GU: ["Burst · Pierces", "Huge single hits from range", "Shots ignore part of DEF; the first shot each battle costs 0 SP"],
  AR: ["Fast · Crits", "Acts first and never misses", "Damage +20% on turn 1; heavy critical hits"],
  CA: ["Scout · New places", "Fast scout who reads the field", "Reveals weaknesses; stronger in places you visit for the first time"],
  WF: ["Walker · Endurance", "Sturdy traveller", "Stats rise with the distance you walk each day"],
  T: ["Steals · Evades", "Fast striker", "Steals items in battle and dodges hits"],
  VA: ["Drains · Night", "Life-draining fighter", "Strong at night, heals by absorbing HP, weak to Light"],
  SG: ["Light magic · Moon", "Light magic caster", "Spells follow the real moon phase; stronger at night"],
  M: ["Elements · Burst", "Fire, Ice and Thunder caster", "Hits weaknesses hard; restores SP each turn"],
  GE: ["Earth · Weather", "Earth magic caster", "Calls the rain; spells follow the real weather and terrain"],
  CH: ["Turn control", "Bends the turn order", "Haste, Slow, Time Bomb and Stop; the time of day and alarm trips"],
  HE: ["Stillness · Calm", "Patient fighter who shrugs off ailments", "Charges while you stay in one place; full rest after 6 hours"],
  C: ["Healer · Light", "Healer with holy light", "Restores HP, revives allies, resists Dark"],
  PI: ["Faith · Saved places", "Sturdy healer and fighter", "Stronger near your saved places and on visit streaks"],
  AP: ["Items · Potions", "Potion brewer", "Items heal 50% more; gathers Reagents after battles"],
  TA: ["Monsters · Seals", "Fights beside sealed monsters", "A Beast Pack or Mixed party; better seal chance"],
  BA: ["Songs · Support", "Party support", "Songs buff the party, grant extra turns and last longer"],
  ME: ["Coins · Loot", "Coin fighter and trader", "Shop prices −15%, better loot, more Lumens"]
};
/** The selected class, under the clock: specialty, gimmick, weapons, strengths and specials. */
function ctClassCard(k) {
  var c = CT_DATA.classes[k] || {}, sp = CT_SPEC[k] || ["", "", ""], card = el("div", "ckcard");
  var top = el("div", "cktop"), ic = el("span", "ckbig" + (CT_REALW[k] ? " real" : "")); ic.style.background = ctClockCol(CT_KEYS.indexOf(k)); ic.append(ctIcon(k));
  top.append(ic, el("b", "", c.name || "")); card.append(top);
  var row = function (a, b) { var r = el("div", "ckline"); r.append(el("b", "", a), el("span", "", b)); card.append(r); };
  row("Specialty", sp[1]); row("Gimmick", sp[2]); row("Weapons", c.weapons || "");
  row("Strengths", (c.stats || []).join(" · ")); row("Specials", (c.specials || []).map(function (s) { return s[0].replace(/’/g, "'"); }).join(" · "));
  return card;
}
// ---------- v0.45: node icons (what a node does, at a glance) ----------
var CT_SKNAME = null;
function ctSkillByName(name) {
  if (!CT_SKNAME) { CT_SKNAME = {}; var S = gcat().skills; Object.keys(S).forEach(function (id) { var n = (S[id].name || "").replace(/’/g, "'").toLowerCase(); if (!(n in CT_SKNAME) || /^hy_|^w2_/.test(id)) CT_SKNAME[n] = id; }); }
  return CT_SKNAME[name.replace(/’/g, "'").toLowerCase()];
}
function ctGlyphName(n, main, sub) {
  var nm = (n.name || "").replace(/\s+(II|III)$/, ""), fx = n.fx || "";
  if (n.kind === "leg") return "crown";
  if (n.kind === "way") return "gem";
  if (n.kind === "anchor") return "seal";
  if (n.kind === "grey") return "lock";
  var st = nm.match(/^(HP|SP|ATK|MAG|DEF|MDEF|SPD|DEX|Crit)\s*\+/);
  if (st) return {HP: "heart", SP: "ether", ATK: "sword2", MAG: "star", DEF: "shield", MDEF: "spirit", SPD: "full", DEX: "pin", Crit: "key"}[st[1]];
  if (/^Hybrid stats|^All stats/.test(nm)) return "gem";
  var k = /^h:/.test(n.id) ? null : /^s:([A-Z]+):/.test(n.id) ? n.id.split(":")[1] : main, id = (k && ctSkillId(nm, k)) || ctSkillByName(nm), x = id && gcat().skills[id];
  if (x && x.kind !== "passive") {
    var ty = String(x.type || "").split(",")[0];
    if (/^(fire|ice|thunder|wind|light|dark)$/.test(ty)) return ty;
    if (ty === "earth") return "gem";
    if (x.kind === "heal" || x.kind === "revive") return "heart";
    if (x.kind === "buff") return "shield";
    if (x.kind === "steal") return "bag";
    if (x.kind === "status") return "hourglass";
    if (/^(sword|axe|spear|dagger|bow|staff|fist|gun)$/.test(ty)) return ty === "gun" ? "sword2" : ty;
    return x.kind === "magic" ? "star" : "sword";
  }
  var reals = []; Object.keys(CT_DATA.classes).forEach(function (q) { (CT_DATA.classes[q].real || []).forEach(function (r) { reals.push(r[0] || r.name); }); });
  if (reals.indexOf(n.name) >= 0) return "pin";
  return "scroll";
}
/** A 1-bit icon tinted to one colour, for a node. */
function ctGlyph(name, colour, size) {
  var d = ICO[name] || ICO.star, cv = document.createElement("canvas"); cv.width = cv.height = 16; cv.className = "ctglyph"; cv.style.width = cv.style.height = size + "px";
  whenArt(function () { var px = tilePx("onebit", d[0]); if (!px) return; var g = cv.getContext("2d"), img = g.createImageData(16, 16), t = rgb(colour);
    px.forEach(function (c, k) { if (c) img.data.set([t[0], t[1], t[2], 255], k * 4); }); g.putImageData(img, 0, 0); });
  return cv;
}
/** v0.45: the Subclass picker on the class clock (the mockup's "Class wheel: pick a subclass"): your main is the star; the middle shows the hybrid. */
function ctSubClock(start) {
  var s = ctSave(), main = ctMain(s), sub = s.sub && s.sub !== main ? s.sub : null, pick = (start && start !== main && CT_DATA.classes[start] ? start : null) || sub || CT_KEYS[(CT_KEYS.indexOf(main) + 1) % 20], sh = el("div", "ckcover");
  var draw = function () {
    sh.innerHTML = ""; var box = el("div", "ckbox"), H = CT_DATA.hybrids[ctPair(main, pick)] || {};
    box.append(el("h3", "", "Subclass"), el("p", "ctnote", "Tap a class to see the hybrid it makes with " + CT_DATA.classes[main].name + ". Binding needs the Spirit Anchor" + (ctRules(s) ? ", a guild, and one change a day." : ".")));
    box.append(ctClock({sel: pick, star: main, onPick: function (k) { pick = k; draw(); },
      badge: function (k) { return k === sub ? "✓" : ""; },
      kicker: function (k) { return k === sub ? "YOUR SUBCLASS" : CT_DATA.classes[main].name.toUpperCase() + " + " + CT_DATA.classes[k].name.toUpperCase(); },
      desc: function () { return H.role || ""; }}));
    // the hybrid this pair makes, then the subclass itself
    var hc = el("div", "ckcard"), top = el("div", "cktop");
    top.append(el("b", "", H.name || "")); hc.append(top);
    var row = function (a, b) { if (!b) return; var r = el("div", "ckline"); r.append(el("b", "", a), el("span", "", b)); hc.append(r); };
    row("Hybrid", CT_DATA.classes[main].name + " + " + CT_DATA.classes[pick].name); row("Role", H.role); row("Signature", H.sig); row("Leads with", H.lead);
    row("Passives", (H.p || []).map(function (q) { return String(q[0]).replace(/’/g, "'"); }).join(" · "));
    box.append(hc, ctClassCard(pick));
    var btns = el("div", "ckbtns");
    var go = btn(pick === sub ? "Close" : "Bind " + CT_DATA.classes[pick].name, function () {
      if (pick === sub) return sh.remove();
      var own2 = ((s.own || {})[main] || []).indexOf("r3") >= 0;
      if (!own2) return toast("Allocate the Spirit Anchor first");
      if (ctRules(s) && !ctAtGuild()) return toast("Bind a subclass at a guild in a town");
      sh.remove(); var n = Object.assign({}, s); n.sub = pick; CT.sel = null; ctStore(n);
    });
    go.className = "ckgo"; btns.append(go);
    if (sub && pick === sub) { var ub = btn("Unbind", function () { if (ctRules(s) && !ctAtGuild()) return toast("Unbind a subclass at a guild in a town"); sh.remove(); var n = Object.assign({}, s); delete n.sub; CT.sel = null; ctStore(n); }); ub.className = "plain"; btns.append(ub); }
    else { var cl = btn("Cancel", function () { sh.remove(); }); cl.className = "plain"; btns.append(cl); }
    box.append(btns); sh.append(box);
  };
  sh.onclick = function (e) { if (e.target === sh) sh.remove(); };
  draw(); document.body.append(sh);
}

// v0.45: Mastery is folded into the tree: a skill you already evolved by Mastery keeps its evolution, and its Fork node costs nothing
(function () {
  var _ctNodesEv = ctNodes;
  ctNodes = function (main, sub) {
    var ns = _ctNodesEv.apply(this, arguments), ev = (((G.st || {}).hero || {}).evolved) || []; if (!ev.length) return ns;
    return ns.map(function (n) {
      if (!/ fork$/.test(n.name || "") || /^h:/.test(n.id)) return n;
      var k = /^s:([A-Z]+):/.test(n.id) ? n.id.split(":")[1] : main, id = ctSkillId(n.name.replace(/ fork$/, ""), k);
      return id && ev.indexOf(id) >= 0 ? Object.assign({}, n, {cost: 0, fx: "Already evolved by Mastery: this fork is free"}) : n;
    });
  };
})();
