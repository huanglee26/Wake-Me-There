/* v0.23: sealed monsters as trading cards. The front uses the modular fantasy card frames (colour by element,
   ornate for rare, ultra and shiny); the back shows the seal card that caught it, in the design the player chose. */

var TCG_SHEET = null, TCG_CACHE = {};
function tcgSheet(cb) {
  if (TCG_SHEET && TCG_SHEET.complete) return cb(TCG_SHEET);
  if (!TCG_SHEET) { TCG_SHEET = new Image(); TCG_SHEET.src = "art/cards/frames.png"; TCG_SHEET._w = []; TCG_SHEET.onload = function () { TCG_SHEET._w.forEach(function (f) { f(TCG_SHEET); }); TCG_SHEET._w = []; }; }
  TCG_SHEET._w.push(cb);
}
// frame cells on the sheet: [column, row]; even columns plain, odd ornate
var TCG_ELEM = {
  ice: {cell: [0, 0], bg: ["#dff4ff", "#8cc8f0"], ink: "#1d4f7a", name: "Ice"},
  fire: {cell: [2, 0], bg: ["#ffd9b8", "#e0603a"], ink: "#6b1414", name: "Fire"},
  wind: {cell: [4, 0], bg: ["#e2f7d4", "#6fbf5a"], ink: "#1d5a20", name: "Wind"},
  thunder: {cell: [0, 1], bg: ["#fff7c2", "#f0c12c"], ink: "#6b4a00", name: "Thunder"},
  dark: {cell: [2, 1], bg: ["#d9c8f0", "#5a3a8c"], ink: "#2e1650", name: "Dark"},
  earth: {cell: [4, 1], bg: ["#efe3cf", "#b49a74"], ink: "#4a3a22", name: "Earth"},
  light: {cell: [0, 2], bg: ["#ffe6f6", "#f0a0d8"], ink: "#6b1f55", name: "Light"},
  water: {cell: [2, 2], bg: ["#d6ecff", "#4a9be0"], ink: "#123f6e", name: "Water"}
};
/** A monster's element for its card: from its moves, then its family. */
function tcgElem(id) {
  var mv = abilities(id) || [];
  for (var i = 0; i < mv.length; i++) {
    var k = mv[i][1], a = mv[i][2];
    if (TCG_ELEM[k]) return k;
    if (k === "poison") return "dark";
    if ((k === "hit" || k === "magic") && TCG_ELEM[a]) return a;
  }
  var fam = (window.MONSTER_LOOK && MONSTER_LOOK[id] || [""])[0];
  return {blob: "water", jelly: "water", octopus: "water", crab: "water", serpent: "water", ghost: "dark", winged: "wind", tree: "wind", beast: "earth", humanoid: "earth", dragon: "fire"}[fam] || "earth";
}
/** One frame cut from the sheet as a canvas: col/row of the 68x95 cells, or "back0..2" for the big back frames. */
function tcgFrame(key, cb) {
  if (TCG_CACHE[key]) return cb(TCG_CACHE[key]);
  tcgSheet(function (sh) {
    var big = /^back/.test(key), cv = document.createElement("canvas"), g;
    if (big) { var n = +key.slice(4); cv.width = 76; cv.height = 103; g = cv.getContext("2d"); g.drawImage(sh, 456 + n * 76, 0, 76, 103, 0, 0, 76, 103); }
    else { var p = key.split(","); cv.width = 68; cv.height = 95; g = cv.getContext("2d"); g.drawImage(sh, 4 + +p[0] * 76, 4 + +p[1] * 103, 68, 95, 0, 0, 68, 95); }
    TCG_CACHE[key] = cv; cb(cv);
  });
}
function copyCanvas(src, cls) { var c = document.createElement("canvas"); c.width = src.width; c.height = src.height; c.getContext("2d").drawImage(src, 0, 0); if (cls) c.className = cls; return c; }

/** The front of a card as a 204 x 285 element. cd: {id, lv, v, s, evo}. */
function tcgFront(cd) {
  var m = gcat().monsters[cd.id] || {}, u = petUnit(cd), el0 = tcgElem(cd.id), E = TCG_ELEM[el0], fancy = cd.v || cd.s;
  var card = el("div", "tcg front" + (cd.v === 2 ? " ultra" : cd.v === 1 ? " rare" : "") + (cd.s ? " shiny" : ""));
  card.style.setProperty("--ink", E.ink);
  var art = el("div", "tart"); art.style.background = window.cardBgCss ? "linear-gradient(" + E.bg[0] + "33," + E.bg[1] + "44)," + cardBgCss(cd.id) : "radial-gradient(circle at 50% 70%," + E.bg[0] + "," + E.bg[1] + ")";
  var mc = (window.monsterHD || monsterCanvas)(cd.id, cd.v || 0); mc.className = "tmon" + (mc.classList.contains("monhd") ? " hd" : ""); if (typeof shinyIt === "function") shinyIt(mc, !!cd.s); art.append(mc);
  var box = el("div", "tbox");
  var moves = (abilities(cd.id) || []).slice(0, 2);
  if (!moves.length) moves = [["Attack", "hit", null, 1]];
  moves.forEach(function (mv) {
    var r = el("div", "tmove"), pw = mv[3] ? Math.round(u.atk * mv[3]) : "";
    r.append(el("b", "", mv[0]), el("span", "", ["buff", "heal", "status", "steal", "summon", "flee", "reflect"].indexOf(mv[1]) >= 0 ? "★" : String(pw)));
    box.append(r);
  });
  var st = el("div", "tstats"); st.textContent = "ATK " + u.atk + " · MAG " + u.mag + " · DEF " + u.def + " · SPD " + u.spd; box.append(st);
  if (m.weak && m.weak.length) box.append(el("div", "tweak", "Weak: " + m.weak.slice(0, 3).join(", ")));
  var frameHolder = el("div", "tframe");
  tcgFrame((E.cell[0] + (fancy ? 1 : 0)) + "," + E.cell[1], function (f) { frameHolder.append(copyCanvas(f)); });
  var name = el("div", "tname", (typeof monPrefix === "function" ? monPrefix(cd.v, cd.s) : "") + (m.name || cd.id));
  var hp = el("div", "thp"); hp.append(el("small", "", "HP"), document.createTextNode(String(u.mhp)));
  var lv = el("div", "tlv", "Lv " + (cd.lv || 1));
  var elb = el("div", "telem", E.name);
  var stars = el("div", "tstars", cd.v === 2 ? "★★★" : cd.v === 1 ? "★★" : "★");
  card.append(art, box, frameHolder, name, hp, lv, elb, stars);
  if (fancy) card.append(el("div", "tfoil"));
  return card;
}

// ---------- card backs ----------
var DESIGN_INFO = {
  classic: "Classic", retro: "Retro Grid", forest: "Forest Leaf", sakura: "Sakura", ocean: "Ocean Waves",
  celestial: "Celestial", abyss: "Abyss Runes", dragon: "Dragon Scale", gilded: "Gilded", phoenix: "Phoenix",
  rosegold: "Rose Gold", burgundy: "Royal Burgundy", sonata: "Starlight Sonata",
  ambersun: "Amber Sun", catstar: "Cat Star", clover: "Emerald Clover", iceballet: "Ice Ballet", mintfeather: "Mint Feather", tarot: "Mystic Tarot", oceanwave: "Ocean Wave", sweetberry: "Sweet Berry"
};
/** The back of a card: the seal's frame (bronze, silver or gold) around the design's pattern. */
function tcgBack(sid, design) {
  var T = (window.SEAL_TIER && SEAL_TIER[sid]) || {a: "#c9823a", b: "#ffd9a0"}, d = design || "classic";
  var card = el("div", "tcg back d-" + d), cv = document.createElement("canvas"); cv.width = 76; cv.height = 103; cv.className = "tbackart";
  var g = cv.getContext("2d"), R = function (x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); };
  var pal = {
    classic: [T.a, T.b], retro: ["#1d3b2a", "#5fd38a"], forest: ["#1f4a22", "#7cc860"], sakura: ["#f7c6dc", "#e0609a"], ocean: ["#0f3d6e", "#7fd0ff"],
    celestial: ["#141a40", "#ffe68a"], abyss: ["#1f0f33", "#b06bff"], dragon: ["#5a0f0f", "#ff6a3a"], gilded: ["#2a1c08", "#f0c040"], phoenix: ["#7a1f00", "#ffb43a"]
  }[d] || [T.a, T.b];
  R(4, 4, 68, 95, pal[0]);
  var rnd = (function () { var x = 7; return function () { x = (x * 9301 + 49297) % 233280; return x / 233280; }; })();
  if (d === "retro") for (var y = 4; y < 99; y += 6) for (var x = 4; x < 72; x += 6) if (((x + y) / 6) % 2 < 1) R(x, y, 6, 6, "#24503a");
  if (d === "forest") for (var i = 0; i < 26; i++) { var lx = 6 + rnd() * 62, ly = 6 + rnd() * 90; R(lx, ly, 3, 2, pal[1]); R(lx + 1, ly + 2, 1, 2, "#2f6b2a"); }
  if (d === "sakura") for (i = 0; i < 22; i++) { lx = 6 + rnd() * 62; ly = 6 + rnd() * 90; R(lx, ly + 1, 3, 1, pal[1]); R(lx + 1, ly, 1, 3, pal[1]); R(lx + 1, ly + 1, 1, 1, "#fff"); }
  if (d === "ocean") for (y = 10; y < 96; y += 8) for (x = 4; x < 72; x += 8) { R(x, y, 4, 1, pal[1]); R(x + 4, y + 1, 4, 1, "#3a8ad0"); }
  if (d === "celestial") { for (i = 0; i < 40; i++) R(5 + rnd() * 66, 5 + rnd() * 92, 1, 1, rnd() > .7 ? pal[1] : "#9fb0ff"); R(54, 12, 8, 8, pal[1]); R(57, 12, 6, 6, pal[0]); }
  if (d === "abyss") { g.strokeStyle = pal[1]; g.lineWidth = 1; g.beginPath(); g.arc(38, 51, 26, 0, 7); g.stroke(); g.beginPath(); g.arc(38, 51, 20, 0, 7); g.stroke(); for (i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2; R(38 + Math.cos(a) * 23 - 1, 51 + Math.sin(a) * 23 - 1, 2, 2, "#fff"); } }
  if (d === "dragon") for (y = 6; y < 98; y += 5) for (x = 4 + (y % 10 ? 3 : 0); x < 72; x += 6) { R(x, y, 4, 3, "#7a1a12"); R(x + 1, y, 2, 1, pal[1]); }
  if (d === "gilded") for (i = -100; i < 100; i += 9) { g.strokeStyle = pal[1]; g.globalAlpha = .5; g.beginPath(); g.moveTo(4 + i, 4); g.lineTo(76 + i, 99); g.stroke(); g.beginPath(); g.moveTo(76 - i, 4); g.lineTo(4 - i, 99); g.stroke(); g.globalAlpha = 1; }
  if (d === "phoenix") { var gr = g.createLinearGradient(0, 99, 0, 4); gr.addColorStop(0, "#ffd23a"); gr.addColorStop(.5, "#e0461a"); gr.addColorStop(1, pal[0]); g.fillStyle = gr; g.fillRect(4, 4, 68, 95); for (i = 0; i < 14; i++) { lx = 8 + rnd() * 60; R(lx, 60 + rnd() * 30, 2, 6, "#fff3a0"); } }
  // the emblem: the seal's star in a ring
  g.fillStyle = "#1d1020"; g.beginPath(); g.arc(38, 51, 15, 0, 7); g.fill();
  g.fillStyle = d === "classic" ? T.b : pal[1]; g.beginPath(); g.arc(38, 51, 13, 0, 7); g.fill();
  var star = [[37, 41, 2, 3], [36, 44, 4, 2], [31, 46, 14, 3], [33, 49, 10, 3], [32, 52, 4, 3], [40, 52, 4, 3], [31, 55, 3, 3], [42, 55, 3, 3]];
  star.forEach(function (q) { R(q[0], q[1], q[2], q[3], d === "classic" ? T.a : pal[0]); });
  card.append(cv);
  var frameHolder = el("div", "tbackframe");
  tcgFrame("back" + (sid === "i_seal3" || sid === "i_seal4" ? 2 : sid === "i_seal2" ? 1 : 0), function (f) { frameHolder.append(copyCanvas(f)); });
  card.append(frameHolder);
  if (sid === "i_seal4") card.append(el("div", "tfoil"));
  return card;
}
/** A flippable card: tap to turn it over. size: CSS scale (1 = 204 px wide). */
function tcgCard(cd, size, flip) {
  var wrap = el("div", "tcgwrap"), inner = el("div", "tcgin"), flipper = el("div", "tcgflip");
  wrap.style.setProperty("--s", size || 1);
  flipper.append(tcgFront(cd), tcgBack(cd.sd || "i_seal", cd.dz || "classic"));
  inner.append(flipper); wrap.append(inner);
  if (flip) wrap.onclick = function (e) { e.stopPropagation(); wrap.classList.toggle("flipped"); };
  return wrap;
}

// ---------- the card details popup shows the card, which turns over ----------
var _cardInfoTcg = cardInfo;
cardInfo = function (cd, count) {
  _cardInfoTcg(cd, count);
  var inner = document.querySelector(".dexcard:last-of-type .cardinfo");
  if (!inner) return;
  var old = inner.querySelector(".monframe") || inner.querySelector("canvas"); var t = tcgCard(cd, 1, true);
  if (old) old.replaceWith(t); else inner.prepend(t);
  var hint = el("p", "sub tflipnote", "Bound by a " + ((window.SEAL_TIER && SEAL_TIER[cd.sd || "i_seal"] || {}).name || "Seal") + " · " + (DESIGN_INFO[cd.dz || "classic"] || "Classic") + " sigil · touch the card to turn it");
  t.after(hint);
};

// ---------- the Party tab shows small cards ----------
function tcgTiles(root) {
  var cards = (G.st && G.st.hero && G.st.hero.cards) || [];
  [].forEach.call(root.querySelectorAll(".tile.card"), function (t) {
    if (t.querySelector(".tcgwrap")) return;
    var cv = t.querySelector("canvas"), name = (t.querySelector("b") || {}).textContent || "";
    var cd = cards.filter(function (c) { return (monPrefix(c.v, c.s) + ((gcat().monsters[c.id] || {}).name || c.id)) === name; })
      .sort(function (a, b) { return (b.lv || 1) - (a.lv || 1); })[0];
    if (!cd || !cv) return;
    cv.replaceWith(tcgCard(cd, .42));
    t.classList.add("tcgtile");
  });
}
var _gameDrawTcg = gameDraw;
gameDraw = function () {
  var r = _gameDrawTcg.apply(this, arguments);
  try { var g = $("game"); if (g) { tcgTiles(g); designEntry(g); } } catch (e) {}
  return r;
};

// ---------- the card design shop ----------
function designEntry(root) {
  if (G.tab !== "party" && G.tab !== "shop") return;
  if (root.querySelector(".designbtn")) return;
  var h2 = [].filter.call(root.querySelectorAll("h2"), function (x) { return /^(Pet|Cards)$/.test(x.textContent); })[0];
  var b = btn("Seal sigils", designShop); b.className = "gbig designbtn";
  if (G.tab === "party" && h2) { var host = root.querySelector(".binderhost"); (host || h2).after(b); }
  else if (G.tab === "shop") { var hero = root.querySelector(".shophero"); if (hero) hero.after(b); }
}
function designShop() {
  var st = G.st || {}, list = st.designList || [{id: "classic", price: 0}], own = st.designs || ["classic"], cur = st.design || "classic";
  var box = el("div", "dexcard"), inner = el("div", "gcard designshop");
  inner.append(el("h3", "", "Seal sigils"), el("p", "sub", "The sigil you bear marks every seal you cast, and the back of every beast you bind. The border still tells which seal bound it."));
  var grid = el("div", "dgrid");
  list.forEach(function (d) {
    var cell = el("div", "dcell" + (d.id === cur ? " on" : "")), have = own.indexOf(d.id) >= 0;
    cell.append(tcgBack("i_seal", d.id), el("b", "", DESIGN_INFO[d.id] || d.id));
    var act = btn(d.id === cur ? "Borne" : have ? "Bear" : d.price.toLocaleString() + " Lumens", function () {
      var r = gcall("design", {id: d.id, buy: !have});
      if (r.error) return toast(r.error);
      gstate(); box.remove(); toast((have ? "Now bearing the " : "Gained the ") + (DESIGN_INFO[d.id] || d.id) + " sigil"); designShop();
    });
    act.disabled = d.id === cur; act.className = have ? "plain" : "gbig"; cell.append(act); grid.append(cell);
  });
  inner.append(grid);
  var c = btn("Close", function () { box.remove(); try { gameDraw(); } catch (e) {} }); c.className = "plain"; inner.append(c);
  box.append(inner); box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box);
}
