"use strict";
/* RPG mode: hero, adventure, shop, guild and Octopath-style battles.
   Coins, items and rewards are kept by the phone (Phone.game); this page only draws and plays the battle. */
var G = {cat: null, st: null, tab: "hero", shop: null, look: {skin: 1, hair: 0, hc: 0, oc: 0}, job: "warrior", name: ""};
var ICON = {}; // icons are Kenney pixel icons now (art.js: ico), never emoji
var SKIN = ["#f8d9b6", "#eebd8f", "#c68642", "#8d5524"];
var HAIRC = ["#2b1b0e", "#5a3825", "#a0522d", "#e0b040", "#e8e8e8", "#c0392b", "#2e86de", "#8e44ad", "#16a085", "#ff6fa8"];
var OUTC = ["#3d6fb6", "#b63d3d", "#3d9b55", "#7a4bb6", "#d08a2a", "#2b2b33", "#e8e2d0", "#2aa3a3", "#c2417e", "#6b5a3a"];
var HAIRS = ["Short", "Long", "Spiky", "Bun", "Hood"];

function gcat() { if (!G.cat) { try { G.cat = JSON.parse(Phone.gameCatalog()); } catch (e) { G.cat = {jobs: {}, skills: {}, shop: {}, monsters: {}}; } } return G.cat; }
/** v0.57: refined gear counts its plus everywhere it is listed (each level adds 10% of base, at least +2, as the server does). */
function refLv(id) { var st = G.st || {}; return ((st.pots || {})[id] || {}).ref || ((st.hero || {}).ref || {})[id] || 0; }
function refV(id, v) { var lv = refLv(id); return v > 0 && lv > 0 ? v + lv * Math.max(2, Math.round(v * .10)) : (v || 0); }
function gcall(action, args) {
  var r;
  try { r = JSON.parse(Phone.game(action, args ? JSON.stringify(args) : "") || "{}"); } catch (e) { r = {error: "Something went wrong"}; }
  if (r.error) toast(r.error); else G.st = r;
  return r;
}
function gstate() { return gcall("state"); }

// ---------- drawing a hero in pixels ----------
var BODY = [
  "................",
  "................",
  ".....KKKKKK.....",
  "....KSSSSSSK....",
  "....KSSSSSSK....",
  "....KSESSESK....",
  "....KSSSSSSK....",
  ".....KSSSSK.....",
  "....KOOOOOOK....",
  "...KOOOOOOOOK...",
  "...KSOODDOOSK...",
  "...KSOOOOOOSK...",
  "....KOOOOOOK....",
  "....KOOKKOOK....",
  "....KBBK.KBBK...",
  "....KKKK.KKKK..."];
var HAIR = [
  ["....HHHHHH......", "...HHHHHHHH.....", "...HH......H....", "................"],
  ["....HHHHHH......", "...HHHHHHHH.....", "...H........H...", "...H........H...", "...H........H...", "...H........H..."],
  ["..H.H.HH.H.H....", "...HHHHHHHH.....", "...HH.H..H.H....", "................"],
  ["......HH........", "....HHHHHH......", "...HHHHHHHH.....", "...HH......H...."],
  ["....DDDDDD......", "...DDDDDDDD.....", "...DD......D....", "...D........D...", "...D........D..."]];
var JOBWEAR = {
  warrior: {rows: {8: "....KMMOOMMK....", 9: "...KMMOOOOMMK..."}},
  mage: {top: ["......DD........", ".....DDDD.......", "....DDDDDD......", "...DDDDDDDD.....", "..DDDDDDDDDD...."], rows: {13: "....KOOOOOOK...."}},
  thief: {rows: {6: "....KDDDDDDK....", 7: ".....KDDDDK....."}},
  cleric: {rows: {8: "....KWWWWWWK....", 9: "...KWWWOOWWWK...", 11: "...KSWWWWWWSK..."}, top: ["................", "....YYYYYY......"]}};
var WEAPON = {
  sword: [[13, 6, "M"], [13, 7, "M"], [13, 8, "M"], [13, 9, "M"], [12, 10, "Y"], [13, 10, "Y"], [14, 10, "Y"], [13, 11, "B"]],
  axe: [[13, 6, "M"], [14, 6, "M"], [14, 7, "M"], [13, 7, "M"], [13, 8, "B"], [13, 9, "B"], [13, 10, "B"], [13, 11, "B"]],
  spear: [[13, 2, "M"], [13, 3, "M"], [13, 4, "B"], [13, 5, "B"], [13, 6, "B"], [13, 7, "B"], [13, 8, "B"], [13, 9, "B"], [13, 10, "B"], [13, 11, "B"], [13, 12, "B"]],
  dagger: [[13, 9, "M"], [13, 10, "M"], [13, 11, "B"]],
  bow: [[13, 6, "B"], [14, 7, "B"], [14, 8, "B"], [14, 9, "B"], [14, 10, "B"], [13, 11, "B"], [13, 7, "W"], [13, 8, "W"], [13, 9, "W"], [13, 10, "W"]],
  staff: [[13, 4, "G"], [12, 5, "G"], [14, 5, "G"], [13, 5, "R"], [13, 6, "B"], [13, 7, "B"], [13, 8, "B"], [13, 9, "B"], [13, 10, "B"], [13, 11, "B"], [13, 12, "B"]]};
function shade(hex, k) {
  var n = parseInt(hex.slice(1), 16), r = Math.round((n >> 16) * k), g = Math.round((n >> 8 & 255) * k), b = Math.round((n & 255) * k);
  return "rgb(" + Math.min(255, r) + "," + Math.min(255, g) + "," + Math.min(255, b) + ")";
}
function rgb(c) {
  if (c.charAt(0) === "#") { var n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  return c.match(/\d+/g).map(Number);
}
function mix(c, k, toward) { // k > 1 lighter (toward warm light), k < 1 darker (toward cool shade)
  var a = rgb(c);
  if (k >= 1) { var t = k - 1; return "rgb(" + a.map(function (v, i) { return Math.round(v + ((toward || [255, 244, 214])[i] - v) * t); }).join(",") + ")"; }
  var sh = [38, 30, 78]; // shadows lean blue-violet, as in HD-2D
  return "rgb(" + a.map(function (v, i) { return Math.round(v * k + sh[i] * (1 - k) * .35); }).join(",") + ")";
}
/**
 * The hero in HD-2D style: drawn on a 16 by 16 plan, then painted at 32 by 32 with light from the top left:
 * lit edges, shaded edges, outlines in a dark shade of the colour beside them, and a shine in the eyes.
 */
function drawHero(cv, look, job, wtype) {
  look = look || {};
  var grid = BODY.map(function (r) { return r.split(""); });
  var put = function (rows, from) { rows.forEach(function (r, i) { r.split("").forEach(function (ch, x) { if (ch !== "." && grid[from + i]) grid[from + i][x] = ch; }); }); };
  var wear = JOBWEAR[job] || {};
  if (wear.rows) Object.keys(wear.rows).forEach(function (y) { grid[y] = wear.rows[y].split(""); });
  put(HAIR[look.hair || 0], 1);
  if (wear.top) put(wear.top, job === "mage" ? 0 : 1);
  (WEAPON[wtype] || []).forEach(function (p) { grid[p[1]][p[0]] = p[2]; });
  var col = {S: SKIN[look.skin || 0], H: HAIRC[look.hc || 0], O: OUTC[look.oc || 0], D: shade(OUTC[look.oc || 0], job === "mage" || look.hair === 4 ? .75 : .6),
    M: "#c9d1d9", B: "#7a4a1e", Y: "#e8c33a", W: "#f5f5f0", G: "#8fd3ff", R: "#e0457b", E: "#1d1a2e"};
  var at = function (x, y) { return y < 0 || y > 15 || x < 0 || x > 15 ? "." : grid[y][x]; };
  var solid = function (ch) { return ch !== "." && ch !== "K"; };
  cv.width = cv.height = 32;
  var g = cv.getContext("2d");
  g.clearRect(0, 0, 32, 32);
  var px = function (x, y, c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) {
    var ch = grid[y][x];
    if (ch === ".") continue;
    var base;
    if (ch === "K") { // outline: a deep shade of the colour next to it, not flat black
      var nb = [at(x + 1, y), at(x - 1, y), at(x, y + 1), at(x, y - 1)].filter(solid)[0];
      base = nb ? mix(col[nb], .3) : "#17141f";
      for (var k = 0; k < 4; k++) px(x * 2 + k % 2, y * 2 + (k >> 1), base);
      continue;
    }
    base = col[ch];
    var up = !solid(at(x, y - 1)) || at(x, y - 1) !== ch, left = !solid(at(x - 1, y)) || at(x - 1, y) !== ch;
    var down = !solid(at(x, y + 1)) || at(x, y + 1) !== ch, right = !solid(at(x + 1, y)) || at(x + 1, y) !== ch;
    var light = mix(base, 1.28), mid = base, dark = mix(base, .72), deep = mix(base, .55);
    if (ch === "E") { px(x * 2, y * 2, "#ffffff"); px(x * 2 + 1, y * 2, base); px(x * 2, y * 2 + 1, base); px(x * 2 + 1, y * 2 + 1, base); continue; }
    if (ch === "M" || ch === "G" || ch === "Y") { light = mix(base, 1.6, [255, 255, 255]); } // metal and gems shine
    px(x * 2, y * 2, up || left ? light : mid);
    px(x * 2 + 1, y * 2, up ? (right ? mid : light) : right ? dark : mid);
    px(x * 2, y * 2 + 1, down ? (left ? mid : dark) : left ? mid : mid);
    px(x * 2 + 1, y * 2 + 1, down || right ? (down && right ? deep : dark) : mid);
  }
  // a soft rim of cool light on the right side, like a second light in the scene
  for (var yy = 0; yy < 32; yy++) for (var xx = 31; xx > 0; xx--) {
    var d = g.getImageData(xx, yy, 1, 1).data;
    if (d[3] > 0) { var c2 = "rgba(150,190,255,.35)"; g.fillStyle = c2; g.fillRect(xx, yy, 1, 1); break; }
  }
  return cv;
}
function heroCanvas(look, job, wtype) { return drawHero(document.createElement("canvas"), look, job, wtype); }

// ---------- the screens ----------
function gameOpen(tab) {
  gcat(); gstate();
  if (tab) G.tab = tab;
  $("game").hidden = false;
  gameDraw();
  if (typeof dailyCheck === "function") setTimeout(dailyCheck, 300);
  if (G.st && G.st.fight && !G.battle) setTimeout(function () { if (confirmResume()) battleStart(G.st.fight); }, 50);
}
function confirmResume() { return true; }
function gameDraw() {
  var b = $("gbody"), st = G.st || {};
  b.replaceChildren();
  if (!st.hero || st["new"] || G.creating) return creator(b);
  var h = st.hero, s = st.stats;
  var head = el("div", "ghead"), t = el("span");
  head.append(heroCanvas(h.look, h.job, s.wtype));
  t.append(el("b", "", (h.name || "Hero") + " · Lv " + st.level + " " + (s.rankName || s.clsName || gcat().jobs[h.job].name)));
  var xb = el("div", "xpbar"), xi = el("i"); xi.style.width = Math.min(100, Math.round((h.xp - st.xpFrom) / Math.max(1, st.xpNext - st.xpFrom) * 100)) + "%"; xb.append(xi);
  var cur = st.cur || {}, pills = el("div", "hpills");
  pills.append(el("span", "pill hp", "HP " + (cur.hp != null ? cur.hp : s.hp) + " / " + s.hp), el("span", "pill sp", "SP " + (cur.sp != null ? cur.sp : s.sp) + " / " + s.sp), el("span", "pill coin", st.coins.toLocaleString() + " Lumens"));
  t.append(pills, xb);
  head.append(t); b.append(head);
  var tabs = el("div", "tabs");
  if (G.tab === "shop" && !G.shop) G.tab = "hero";
  if (G.tab === "adventure") G.tab = "hero";
  [["hero", "Hero"], ["party", "Party"], ["skills", "Skills"], ["bag", "Bag"], ["craft", "Craft"], ["guild", "Guild"]].concat(G.shop ? [["shop", G.shop.title]] : []).forEach(function (x) {
    var bt = btn("", function () { G.tab = x[0]; $("game").scrollTop = 0; gameDraw(); });
    var TI = {hero: "helmet", party: "friends", skills: "star", bag: "bag", craft: "pot", guild: "house", shop: "coin"};
    bt.append(ico(TI[x[0]] || "tag"), el("span", "", x[0] === "shop" ? "Shop" : x[1])); bt.title = x[1];
    bt.setAttribute("aria-pressed", G.tab === x[0]); tabs.append(bt);
  });
  tabs.id = "gtabs"; b.append(tabs);
  ({hero: heroTab, party: partyTab, shop: shopTab, guild: guildTab, skills: skillsTab, bag: bagTab, craft: function (b2, s2) { craftTab(b2, s2); }, cards: function (b2, s2) { cardsTab(b2, s2); }})[G.tab](b, st);
}

function creator(b) {
  var c = el("div"); c.id = "creator"; b.append(c);
  var h = G.st && G.st.hero && G.st.hero.job ? G.st.hero : null;
  if (h && !G.creating) { G.look = Object.assign({}, h.look); G.job = h.job; G.name = h.name; }
  c.append(el("h2", "", h ? "Change your hero" : "Make your hero"));
  var cv = heroCanvas(G.look, G.job, ({warrior: "sword", mage: "staff", thief: "dagger", cleric: "staff", archer: "bow", vampire: "dagger", tamer: "whip", merchant: "axe", apothecary: "staff", gunner: "gun", business: "fist", smith: "axe",
    guardian: "spear", cartographer: "bow", wayfarer: "spear", stargazer: "staff", geomancer: "staff", chronomancer: "staff", hermit: "staff", pilgrim: "staff", bard: "dagger"})[G.job]);
  c.append(cv);
  var nm = el("input", "txt"); nm.maxLength = 16; nm.placeholder = "Hero name"; nm.value = G.name || ""; nm.oninput = function () { G.name = nm.value; };
  c.append(nm);
  var row = function (label, key, n, colors, names) {
    c.append(el("h2", "", label));
    var p = el("div", "pick");
    for (var i = 0; i < n; i++) (function (i) {
      var x = btn(names ? names[i] : "", function () { G.look[key] = i; gameDraw(); });
      if (colors) x.style.background = colors[i];
      x.setAttribute("aria-pressed", (G.look[key] || 0) === i); x.setAttribute("aria-label", label + " " + (names ? names[i] : i + 1));
      p.append(x);
    })(i);
    c.append(p);
  };
  // the look is one of 32 top-down characters (Super Retro World)
  c.append(el("h2", "", "Look"));
  var looks = el("div", "srwpick"), mine = srwOf(G.look, G.job);
  for (var n = 1; n <= 32; n++) (function (n) {
    var x = el("button"); x.append(srwCanvas(n, "down", 40)); x.setAttribute("aria-pressed", mine === n); x.setAttribute("aria-label", "Look " + n);
    x.onclick = function () { G.look.srw = n; gameDraw(); }; looks.append(x);
  })(n);
  c.append(looks);
  c.append(el("h2", "", "Main class"));
  var jobs = el("div", "jobs");
  var about = {warrior: "Sword, axe, spear · High HP and DEF", mage: "Fire, Ice, Thunder · High MAG", thief: "Dagger, bow · High SPD · Steals", cleric: "Restores HP · Light magic",
    archer: "Bow · Priority · Never misses", vampire: "Absorbs HP · Stronger at night · Weak to Light", tamer: "Whip · Two pets that hit harder",
    merchant: "Coin arts · Shop prices -15% · Better loot", apothecary: "Brews potions · Item healing +50%", gunner: "Gun · Heavy damage that pierces DEF",
    business: "Battle Lumens +25% · Invests, bribes", smith: "Hammer · Better refines · Opens potentials · Forges seals",
    guardian: "Spear, hammer · Taunts and shields allies", cartographer: "Bow, dagger · Reveals weaknesses · Stronger in new places",
    wayfarer: "Spear, bow · Grows with distance walked", stargazer: "Staff, bow · Light magic · Stronger at night",
    geomancer: "Staff, hammer · Earth magic · Calls the rain", chronomancer: "Staff, dagger · Bends the turn order",
    hermit: "Staff, fist · Stronger when you stay still", pilgrim: "Staff, fist · Heals and revives · Saved places",
    bard: "Dagger, staff · Songs that carry the party"};
  var ctLocked = h && typeof ctRules === "function" && ctRules(ctSave()); // v0.45: with the class tree the main class changes there, not here
  if (ctLocked) {
    c.append(el("p", "sub ckhint", "Your main class changes in the Class tree (Skills tab)."), ctClassCard(CT_JOB[h.job] || "W"));
    var go2 = btn("Open the Class tree", function () { G.creating = false; gameDraw(); ctOpen(); }); go2.className = "plain"; c.append(go2);
  } else if (typeof ctClock === "function") { // v0.45: the class clock: the 20 classes around a dial; Businessman shares Merchant's place
    var ck = CT_JOB[G.job] || "W";
    c.append(el("p", "sub ckhint", "Turn the wheel: tap a class."));
    c.append(ctClock({sel: ck, onPick: function (k) { G.job = k === "ME" && G.job === "business" ? "business" : ctJobOf(k); gameDraw(); }, desc: function (k) { return about[G.job] || CT_ABOUT[k]; }}));
    if (ck === "ME") { var mt = el("div", "ckpair"); [["merchant", "Merchant"], ["business", "Businessman"]].forEach(function (p) { var x = btn(p[1], function () { G.job = p[0]; gameDraw(); }); x.setAttribute("aria-pressed", G.job === p[0]); mt.append(x); }); c.append(mt); }
    c.append(ctClassCard(ck));
    c.append(el("h2", "", "Hybrids with " + CT_DATA.classes[ck].name), el("p", "sub", "Bind a subclass at a guild later; together they make a hybrid."), ctClockHybrids(ck));
  } else {
    Object.keys(gcat().jobs).forEach(function (j) {
      var x = el("button"); x.append(el("b", "", gcat().jobs[j].name), el("small", "", about[j]));
      x.setAttribute("aria-pressed", G.job === j); x.onclick = function () { G.job = j; gameDraw(); };
      jobs.append(x);
    });
    c.append(jobs);
  }
  if (h && G.job !== h.job) c.append(el("p", "sub", "Changing your job costs 100 Lumens. Each class has its own level, skill tree and ascension: a new one starts at level 1, and an old one comes back as you left it. Lumens, gear and items are shared."));
  c.append(btn(h ? "Save" : "Begin the adventure", function () {
    var r = h && G.job === h.job ? gcall("look", {look: G.look, name: G.name}) : gcall("create", {job: G.job, look: G.look, name: G.name});
    if (!r.error) {
      G.creating = false; G.tab = "hero"; gameDraw();
      if (!h) { $("game").hidden = true; worldOn(); toast("Your adventure begins! Monsters walk the map near you. Tap one to fight"); }
    }
  }, true));
  c.lastChild.className = "gbig";
  if (h) { c.append(btn("Cancel", function () { G.creating = false; gameDraw(); })); c.lastChild.className = "plain"; }
}

/** Your team (up to 3 adventurers), the bench, recruits still to win, and your pet monster. */
function partyTab(b, st) {
  var h = st.hero, rs = st.recruits || {}, team = (st.team || []).map(function (a) { return a.id; });
  var joined = Object.keys(rs).filter(function (k) { return rs[k].joined; }), waiting = Object.keys(rs).filter(function (k) { return !rs[k].joined; });
  var setTeam = function (ids) { var r = gcall("team", {ids: ids}); if (r.error) toast(r.error); gameDraw(); };
  var face = function (k, r) { var ri = window.RECRUIT && RECRUIT[k]; return srwCanvas(ri ? ri.srw : srwOf(r.look, r.job), "down", 40); };
  var cap = st.teamCap != null ? st.teamCap : 3;
  b.append(el("h2", "", "Team " + team.length + " of " + cap));
  b.append(el("p", "sub", st.tform ? (st.tform === "pack" ? "Beast Pack: you and 3 monsters. Recruits rest on the bench." : "Mixed: you, 2 monsters and 1 recruit. Reserves sit on the bench and can swap in mid-battle.")
    : "Party: you and up to 3 allies, plus a pet and one summoned friend. Reserves sit on the bench and can swap in mid-battle."));
  if (st.tform) {
    var tf = el("div", "gcard tform"), tfr = el("div", "tfrow");
    tf.append(el("b", "", "Formation"), el("small", "", st.tform === "pack" ? "Beast Pack: you and 3 monsters, your recruits rest on the bench. Pack Bond: your monsters' ATK, MAG, DEF, MDEF and HP +15%."
      : "Mixed: you, 2 monsters and 1 recruit. A Beast Pack trades the recruit for a third monster, and its monsters gain Pack Bond (+15%)."));
    [["pack", "Beast Pack", "3 monsters"], ["mixed", "Mixed", "2 monsters + 1 recruit"]].forEach(function (o) {
      var x = btn("", function () { var r = gcall("tform", {f: o[0]}); if (r && r.error) toast(r.error); gameDraw(); });
      x.append(el("b", "", o[1]), el("small", "", o[2])); x.className = st.tform === o[0] ? "on" : "off"; tfr.append(x);
    });
    tf.append(tfr); b.append(tf);
  }
  if (!joined.length) b.append(el("p", "sub", "No allies yet. Complete a Contract below to recruit one."));
  joined.forEach(function (k) {
    var r = rs[k], on = team.indexOf(k) >= 0, row = el("div", "grow" + (on ? " on" : "")), t = el("span"), bond = Math.min(5, Math.floor(((h.bond || {})[k] || 0) / 10));
    t.append(el("b", "", r.name), el("small", "", gcat().jobs[r.job].name + " · Bond " + bond + " · " + (on ? "In the team" : "On the bench")));
    row.append(face(k, r), t);
    var x = btn(on ? "Bench" : "Add", function () { setTeam(on ? team.filter(function (q) { return q !== k; }) : team.concat([k])); });
    if (!on && team.length >= cap) { x.disabled = true; x.className = "off"; }
    row.append(x); b.append(row);
  });
  // the pet: a monster you sealed fights in every battle
  var cards = h.cards || [], pet = h.pet || "";
  b.append(el("h2", "", "Pet"));
  b.append(el("p", "sub", cards.length ? (h.job === "tamer" ? "Tamers bring 2 pets. Tap a card to assign it; tap again to dismiss." : "Tap a monster card to assign it as your pet. It joins every battle. Tap again to dismiss.") : "Seal a weakened monster with a Seal Card to make it an ally."));
  var cg = el("div", "tiles"), seen = {};
  cards.forEach(function (cd) { var key = cd.id + ":" + (cd.v || 0) + ":" + (cd.s ? 1 : 0); seen[key] = (seen[key] || 0) + 1; });
  Object.keys(seen).forEach(function (key) {
    var p2 = key.split(":"), m = gcat().monsters[p2[0]] || {}, v = +p2[1], sh = p2[2] === "1", t2 = el("button", "tile card" + (v === 2 ? " ultra" : v === 1 ? " rare" : "") + (sh ? " shiny" : "") + (pet === key ? " pet" : ""));
    var cv2 = monsterCanvas(p2[0], v); cv2.style.cssText = "width:48px;height:48px;image-rendering:pixelated"; shinyIt(cv2, sh);
    t2.append(cv2, el("b", "", monPrefix(v, sh) + (m.name || p2[0])), el("span", "pr", pet === key ? "Your pet" : "× " + seen[key]));
    t2.onclick = function () {
      var tamer = h.job === "tamer", r;
      if (pet === key) r = gcall("pet", {key: ""});
      else if (tamer && h.pet2 === key) r = gcall("pet", {key: "", slot: 2});
      else if (tamer && h.pet3 === key && st.tform === "pack") r = gcall("pet", {key: "", slot: 3});
      else if (tamer && pet && !h.pet2) r = gcall("pet", {key: key, slot: 2});
      else if (tamer && pet && h.pet2 && st.tform === "pack" && !h.pet3) r = gcall("pet", {key: key, slot: 3});
      else r = gcall("pet", {key: key});
      if (r.error) toast(r.error); gameDraw();
    };
    if (h.job === "tamer" && h.pet2 === key) { t2.classList.add("pet"); t2.querySelector(".pr").textContent = "Your pet 2"; }
    if (h.job === "tamer" && st.tform === "pack" && h.pet3 === key) { t2.classList.add("pet"); t2.querySelector(".pr").textContent = "Your pet 3"; }
    cg.append(t2);
  });
  b.append(cg);
  // adventurers still to win
  if (waiting.length) b.append(el("h2", "", "Recruit"));
  waiting.forEach(function (k) {
    var r = rs[k], ri = window.RECRUIT && RECRUIT[k], row = el("div", "grow recruit"), t = el("span");
    t.append(el("b", "", r.name + " · " + gcat().jobs[r.job].name), el("small", "", r.mission + " · " + r.n.toLocaleString() + " of " + r.need.toLocaleString()));
    var pb = el("div", "xpbar"), pi = el("i"); pi.style.width = Math.min(100, Math.round(r.n / r.need * 100)) + "%"; pb.append(pi); t.append(pb);
    if (ri) { var more = el("details", "tip2"); more.append(el("summary", "", "Abilities"), el("small", "", ri.pText + " · Special: " + ri.sp.name + " · Ultimate: " + ri.ult.name + " · Duo: " + ri.duo.name)); t.append(more); }
    row.append(face(k, r), t);
    var x = btn("Recruit", function () { var q = gcall("recruit", {id: k}); if (q.error) toast(q.error); else { toast(r.name + " joins you!"); gameDraw(); } });
    if (r.n < r.need) { x.className = "off"; x.disabled = true; }
    row.append(x); b.append(row);
  });
}
function heroTab(b, st) {
  var h = st.hero, s = st.stats, shop = gcat().shop, sk = gcat().skills;
  var cu = st.cur || {hp: s.hp, sp: s.sp};
  var hpc = el("div", "gcard");
  hpc.append(el("b", "", "HP " + cu.hp + " / " + s.hp + " · SP " + cu.sp + " / " + s.sp), bBar("hpbar", cu.hp, s.hp), bBar("spbar", cu.sp, s.sp),
    el("small", "", "HP comes back as you rest (3% a minute), and fully when you level up."));
  ["i_potion", "i_ether"].forEach(function (id) {
    var n = (h.items || {})[id] || 0;
    if (n) { var u = btn("Use " + gcat().shop[id].name + " (" + n + ")", function () { var r = gcall("use", {id: id}); if (!r.error) gameDraw(); }); u.className = "plain"; hpc.append(u); }
  });
  b.append(hpc);
  b.append(el("h2", "", "Stats"));
  var g = el("div", "gcard");
  g.className = "statgrid";
  [["heart", "HP", s.hp], ["ether", "SP", s.sp], ["sword", "Attack", s.atk], ["staff", "Magic", s.mag], ["shield", "Defense", s.def], ["spirit", "Magic defense", s.mdef], ["wind", "Speed", s.spd]].forEach(function (x) {
    var c = el("div", "statchip"); c.append(ico(x[0], 16), el("span", "", x[1]), el("b", "", String(x[2]))); g.append(c);
  });
  b.append(g);
  // weapons, sorted into their kinds: what your class uses first, the strongest first, with how each compares to what you hold
  var arms = gcat().jobs[h.job].arms, TYPE_NAME = {sword: "Swords", axe: "Axes", spear: "Spears", dagger: "Daggers", bow: "Bows", staff: "Staves", gun: "Guns", whip: "Whips", fist: "Fist weapons", hammer: "Hammers"};
  var held = shop[h.weapon] || {}, heldAtk = s.atk, power = function (it, id) { return refV(id, it.atk || 0) + refV(id, it.mag || 0); };
  var ws = h.owned.filter(function (id) { return shop[id] && shop[id].kind === "weapon"; });
  var types = {}; ws.forEach(function (id) { (types[shop[id].type] = types[shop[id].type] || []).push(id); });
  var order = Object.keys(types).sort(function (a, c) { return (arms.indexOf(a) < 0) - (arms.indexOf(c) < 0) || (TYPE_NAME[a] || a).localeCompare(TYPE_NAME[c] || c); });
  b.append(el("h2", "", "Weapon"));
  b.append(el("p", "sub", "Holding: " + (held.name || "nothing") + ". Your class uses " + arms.map(function (t) { return (TYPE_NAME[t] || t).toLowerCase(); }).join(", ") + "; other weapons work at " + (h.job === "smith" ? "80" : "60") + "% in your hands."));
  order.forEach(function (ty) {
    var mineT = arms.indexOf(ty) >= 0, sec = el("details", "gearsec2"); sec.open = mineT || types[ty].indexOf(h.weapon) >= 0;
    sec.append(el("summary", "", (TYPE_NAME[ty] || ty) + " · " + types[ty].length + (mineT ? "" : " · not your class")));
    types[ty].sort(function (a, c) { return (shop[c].rar || 0) - (shop[a].rar || 0) || power(shop[c], c) - power(shop[a], a); }).forEach(function (id) {
      var it = shop[id], diff = power(it, id) - power(held, h.weapon), ref = refLv(id) ? " +" + refLv(id) : "";
      var info = rarName(it.rar) + " · Attack " + refV(id, it.atk) + (it.mag ? " · Magic " + refV(id, it.mag) : "") + (it.elem ? " · " + it.elem : "") + (h.weapon === id ? "" : diff ? " · " + (diff > 0 ? "▲ +" : "▼ ") + diff : " · same");
      var row = gearRow(gearIco(id, it.type, 28), it.name + ref, info, h.weapon === id ? "Equipped" : "Equip", function () {
        var r = gcall("equip", {id: id}); if (!r.error && !mineT) toast(offText(h.job)); gameDraw(); }, h.weapon === id);
      row.classList.add(RAR_CLS[it.rar || 0]);
      var nm = row.querySelector("b"); if (nm) { nm.style.cursor = "pointer"; nm.onclick = function () { bagCard({id: id, it: it, gear: true}, h.weapon === id); }; }
      sec.append(row);
    });
    b.append(sec);
  });
  b.append(el("h2", "", "Armor"));
  var heldA = shop[h.armor] || {}, guard = function (it, id) { return refV(id, it.def || 0) + refV(id, it.mdef || 0); };
  var ars = h.owned.filter(function (id) { return shop[id] && shop[id].kind === "armor"; }).sort(function (a, c) { return (shop[c].rar || 0) - (shop[a].rar || 0) || guard(shop[c], c) - guard(shop[a], a); });
  var secA = el("details", "gearsec2"); secA.open = true; secA.append(el("summary", "", "Armor · " + ars.length));
  ars.forEach(function (id) {
    var it = shop[id], diff = guard(it, id) - guard(heldA, h.armor);
    var row = gearRow(gearIco(id, "shield", 28), it.name + (refLv(id) ? " +" + refLv(id) : ""), rarName(it.rar) + " · Defense " + refV(id, it.def) + " · Magic defense " + refV(id, it.mdef) + (h.armor === id ? "" : diff ? " · " + (diff > 0 ? "▲ +" : "▼ ") + diff : " · same"),
      h.armor === id ? "Equipped" : "Equip", function () { gcall("equip", {id: id}); gameDraw(); }, h.armor === id);
    row.classList.add(RAR_CLS[it.rar || 0]);
    var nm = row.querySelector("b"); if (nm) { nm.style.cursor = "pointer"; nm.onclick = function () { bagCard({id: id, it: it, gear: true}, h.armor === id); }; }
    secA.append(row);
  });
  b.append(secA);

  var lv = gcat().jobs[h.job].skills.filter(function (q) { return q[0] > st.level; });
  if (lv.length) b.append(el("p", "sub", "Next skill: " + sk[lv[0][1]].name + " at level " + lv[0][0] + ". Spell tomes in the shop teach more."));
  var ch = btn(typeof ctRules === "function" && ctRules(ctSave()) ? "Change look" : "Change look or job", function () { G.creating = true; G.look = Object.assign({}, h.look); G.job = h.job; G.name = h.name; gameDraw(); });
  ch.className = "plain"; b.append(ch);
}
function skillText(x) {
  var to = {one: "one foe", all: "all foes", self: "self", ally: "one ally", party: "all allies"}[x.to];
  if (x.kind === "heal") return "Restores HP · " + to + " · " + x.sp + " SP";
  var TAGS = {atk: "ATK", def: "DEF", mag: "MAG", mdef: "MDEF", spd: "SPD"};
  if (x.kind === "buff") return "Grants " + (x.buff && typeof x.buff === "object" ? Object.keys(x.buff).map(function (k) { return TAGS[k] || k.toUpperCase(); }).join(" and ") : TAGS[x.stat]) + " up · " + to + " · " + x.sp + " SP";
  if (x.kind === "revive") return "Revives an ally · " + x.sp + " SP";
  if (x.kind === "steal") return "Steals Lumens · " + x.sp + " SP";
  return (x.kind === "magic" ? "MAG" : "ATK") + " · " + x.type + " · " + to + (x.hits ? " · " + x.hits + " hits" : "") + " · " + x.sp + " SP";
}
function skillIco(x) { return x.type && ICO[x.type] ? x.type : x.kind === "heal" ? "heart" : x.kind === "buff" ? "star" : x.kind === "revive" ? "phoenix" : x.kind === "steal" ? "coin" : "sword2"; }
/** icon: an icon name (art.js), or a canvas such as a monster. */
function gearRow(icon, name, info, action, fn, off) {
  var r = el("div", "grow"), t = el("span"), gi = el("div", "gi");
  t.append(el("b", "", name), el("small", "", info));
  gi.append(typeof icon === "string" ? ico(icon, 28) : icon);
  r.append(gi, t);
  if (action) { var x = btn(action, fn || function () {}); if (off) { x.className = "off"; x.disabled = true; } r.append(x); }
  return r;
}

function itemInfo(id) {
  var it = gcat().shop[id];
  if (it.kind !== "tome" && typeof itemText === "function") return itemText(it);
  return it.kind === "weapon" ? it.type + " · ATK " + it.atk + (it.mag ? " · MAG " + it.mag : "") + (it.elem ? " · " + it.elem : "")
    : it.kind === "armor" ? "DEF " + it.def + " · MDEF " + it.mdef
    : it.kind === "tome" ? "Teaches " + gcat().skills[it.spell].name + ". " + skillText(gcat().skills[it.spell])
    : it.heal ? "Restores " + it.heal + " HP." : it.sp ? "Restores " + it.sp + " SP." : it.lure ? "Lures 3 monsters to you on the map." : it.chestfind ? "Reveals every treasure chest within 30 km." : "Revives a fallen ally.";
}
function itemIcon(id) {
  var it = gcat().shop[id];
  return it.kind === "weapon" ? it.type : it.kind === "armor" ? (id === "a_robe" || id === "a_blessed" || id === "a_cloth" ? "armor" : "shield") : it.kind === "tome" ? "tome"
    : id === "i_potion" ? "potion" : id === "i_ether" ? "ether" : id === "i_lure" ? "lure" : it.seal ? "seal" : it.dmg ? "star" : it.buff ? "shield" : it.cure ? "potion" : it.sp ? "ether" : it.heal ? "potion" : it.revive ? "phoenix" : it.escape ? "person" : "potion";
}
function shopTab(b, st) {
  var shop = gcat().shop, h = st.hero, sh = G.shop;
  var kinds = {arms: ["weapon", "armor"], tomes: ["tome"], items: ["item"], church: ["mat"], all: ["weapon", "armor", "tome", "item"]}[sh.sells] || ["item"];
  if (sh.sells === "all") {
    var f = G.shopKind || "weapon", chips = el("div", "seg");
    [["weapon", "Weapons"], ["armor", "Armor"], ["tome", "Tomes"], ["item", "Items"]].forEach(function (k) {
      var x = btn(k[1], function () { G.shopKind = k[0]; gameDraw(); }); x.setAttribute("aria-pressed", f === k[0]); chips.append(x);
    });
    b.append(chips); kinds = [f];
  }
  b.append(el("p", "sub", sh.title + (sh.name ? " · " + sh.name : "") + " · you have " + st.coins + " Lumens"));
  var dl = shopDeals(sh), nd = Object.keys(dl.deals).length;
  if (nd) b.append(el("p", "dealnote", "This week's deals here: " + nd + " item" + (nd > 1 ? "s" : "") + " on sale. Other shops have other deals"));
  b.append(el("p", "sub hint", "Stock refreshes weekly. Each shop carries its own wares."));
  var grid = el("div", "tiles");
  var stock = dl.stock;
  Object.keys(shop).filter(function (id) { return kinds.indexOf(shop[id].kind) >= 0 && (shop[id].price > 0 || dl.prices[id] > 0) && (!stock || stock.indexOf(id) >= 0); })
    .sort(function (a, c) { return (dl.deals[c] ? 1 : 0) - (dl.deals[a] ? 1 : 0); }).forEach(function (id) {
    var it = shop[id], stack = it.kind === "item" || it.kind === "mat", have = it.kind === "tome" ? h.spells.indexOf(it.spell) >= 0 : !stack && h.owned.indexOf(id) >= 0;
    var count = stack ? (h.items || {})[id] || 0 : 0;
    var pr = shopPrice(id), off = dl.deals[id] || 0;
    var t = el("button", "tile shopt" + (have ? " own" : "") + (st.coins < pr && !have ? " dear" : "") + (off ? " hasdeal" : ""));
    if (off && !have) t.append(el("i", "deal", "−" + off + "%"));
    var ti = el("div", "ti"); ti.append(gearIco(it.kind === "tome" ? "tome" : id, itemIcon(id), 30));
    if (it.kind === "tome" && ICO[gcat().skills[it.spell].type]) { var sm = ico(gcat().skills[it.spell].type, 16); sm.className = "ico badge2"; ti.append(sm); }
    var prs = el("span", "pr"); if (!have && pr !== it.price && it.price > 0) prs.append(el("s", "was", it.price + "")); prs.append(have ? "Owned" : pr + " Lumens");
    t.append(ti, el("b", "", it.name.replace("Tome of ", "")), prs);
    if (count) t.append(el("i", "have", "×" + count));
    if (id === "i_rune" && dl.runeLeft != null) t.append(el("i", "deal", dl.runeLeft ? dl.runeLeft + " left" : "Sold out")); // v0.48
    t.onclick = function () { shopPop(id); };
    grid.append(t);
  });
  b.append(grid);
}
/** This shop's deals this week, and what each thing costs you (deals and haggling counted). Asked once per visit. */
function shopDeals(sh) {
  var key = sh.sells + ":" + sh.lat + ":" + sh.lon + ":" + (G.st.week || "");
  if (!sh.dl || sh.dlKey !== key) {
    var keep = G.st, r = {};
    try { r = JSON.parse(Phone.game("deals", JSON.stringify({shop: {sells: sh.sells, lat: sh.lat, lon: sh.lon}})) || "{}"); } catch (e) {}
    if (r.error || !r.deals) r = {deals: {}, prices: {}}; else G.st = r;
    if (!G.st) G.st = keep;
    sh.dl = {deals: r.deals || {}, prices: r.prices || {}, stock: r.stock || null, runeLeft: r.runeLeft}; sh.dlKey = key;
  }
  return sh.dl;
}
function shopPrice(id) { var d = G.shop && shopDeals(G.shop); return d && d.prices[id] != null ? d.prices[id] : gcat().shop[id].price; }
/** An item from the shop, in a pop-up: what it does, what you have, and Buy. */
function shopPop(id) {
  var old = document.querySelector(".dexcard"); if (old) old.remove();
  var st = G.st, sh = G.shop, it = gcat().shop[id], h = st.hero;
  var stack = it.kind === "item" || it.kind === "mat", have = it.kind === "tome" ? h.spells.indexOf(it.spell) >= 0 : !stack && h.owned.indexOf(id) >= 0;
  var count = stack ? (h.items || {})[id] || 0 : 0;
  var box = el("div", "dexcard"), inner = el("div", "gcard shoppop " + (window.RAR_CLS ? RAR_CLS[it.rar || 0] : ""));
  inner.append(gearIco(it.kind === "tome" ? "tome" : id, itemIcon(id), 64), el("h3", "", it.name));
  if (typeof rarName === "function" && it.kind !== "tome") inner.append(el("p", "rar", rarName(it.rar)));
  inner.append(el("p", "", itemInfo(id)));
  if (it.kind === "weapon" && gcat().jobs[h.job].arms.indexOf(it.type) < 0) inner.append(el("p", "warn", offText(h.job)));
  inner.append(el("p", "sub", have ? "You already have this" : (count ? "In your bag: " + count + " · " : "") + "Your Lumens: " + st.coins));
  var pr = shopPrice(id), off = shopDeals(sh).deals[id] || 0;
  if (off && !have) inner.append(el("p", "dealnote", "On sale here this week: " + off + "% off (was " + it.price + ")"));
  else if (pr < it.price && !have) inner.append(el("p", "dealnote", "Your haggling: " + pr + " instead of " + it.price));
  var buy = btn(have ? "Owned" : st.coins < pr ? "Need " + (pr - st.coins) + " more Lumens" : "Buy for " + pr + " Lumens", function () {
    var r = gcall("buy", {id: id, shop: {sells: sh.sells, lat: sh.lat, lon: sh.lon}});
    if (r.error) return toast(r.error);
    toast("Bought " + it.name); gameDraw(); if (typeof hudDraw === "function") hudDraw();
    shopPop(id); // stays open with the new count, to buy more
  }, true);
  buy.className = "gbig"; buy.disabled = have || st.coins < pr; inner.append(buy);
  var back = btn("Back", function () { box.remove(); }); back.className = "plain"; inner.append(back);
  box.append(inner); box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box);
}
function guildTab(b, st) {
  var h = st.hero, kills = h.kills && h.kills.week === st.week ? h.kills : {}, claimed = h.claimed && h.claimed.week === st.week ? h.claimed : {};
  b.append(el("h2", "", "Guild board"));
  b.append(el("p", "sub", "Weekly Bounties, shared by all. Refreshed every Monday."));
  (st.board || []).forEach(function (q) {
    var n = Math.min(q.n, kills[q.mon] || 0), done = n >= q.n, m = gcat().monsters[q.mon];
    var reward = q.reward === "coins" ? q.amount + " Lumens" : gcat().shop[q.reward].name + " × " + q.amount;
    var r = gearRow(m ? monsterCanvas(q.mon) : "sword2", q.title, n + " of " + q.n + " · Reward: " + reward,
      claimed[q.id] ? "Claimed" : done ? "Claim" : "", function () { var x = gcall("guild", {claim: q.id}); if (!x.error) { toast("Reward claimed: " + reward); gameDraw(); } }, claimed[q.id]);
    b.append(r);
  });
  var fs = (window.FR && FR.friends || []).filter(function (f) { return f.hero; });
  b.append(el("h2", "", "Friends this week"));
  if (!fs.length) b.append(el("p", "sub", "Friends with a hero appear here, with this week's monster tally."));
  fs.forEach(function (f) {
    var hc = f.hero, thisWeek = hc.week === st.week;
    var r = el("div", "grow"), t = el("span");
    t.append(el("b", "", hc.name + " · Lv " + hc.lv + " " + (gcat().jobs[hc.job] || {}).name), el("small", "", (thisWeek ? hc.kills : 0) + " slain" + (thisWeek && hc.boss ? " · beat the boss ✓" : "")));
    var cv = heroCanvas(hc.look, hc.job, hc.wtype); cv.style.cssText = "width:40px;height:40px;image-rendering:pixelated";
    r.append(cv, t); b.append(r);
  });
}

// ---------- encounters ----------
function encounter(args) {
  if (st && st.trip && st.trip.dist != null && st.trip.dist < st.trip.radius * 2) return toast("Almost at your stop. Get ready to get off!");
  var r = gcall("encounter", args);
  if (r.error || !r.fight) return;
  battleStart(r.fight);
}

// ---------- the battle ----------
var B = null;
function unitFromHero(st) {
  var s = st.stats, h = st.hero;
  var cur = st.cur || {hp: s.hp, sp: s.sp};
  return {side: "hero", name: h.name || "Hero", look: h.look, job: h.job, wtype: s.wtype, welem: s.welem, mhp: s.hp, hp: Math.max(1, cur.hp), msp: s.sp, sp: cur.sp,
    atk: s.atk, def: s.def, mag: s.mag, mdef: s.mdef, spd: s.spd, skills: s.skills, bp: 1, buff: {}};
}
/** An adventurer from your team or bench, ready to fight. */
function allyUnit(a) {
  var u = unitFromCard(a); u.recruit = true; u.rid = a.id; u.bond = a.bond || 0; u.lim = 0; u.cd = 1; u.st = {};
  var r = window.RECRUIT && RECRUIT[a.id]; if (r) u.look = Object.assign({}, u.look, {srw: r.srw});
  if (a.asc) { u.asc = true; u.name = (window.ASC_TITLE && ASC_TITLE[a.id]) || u.name; }
  return u;
}
/** A sealed monster as a fighter: from its card. */
function cardFightLv(cd) { return Math.max(1, Math.min(cd.lv || 1, ((G.st && G.st.level) || 1) + 5)); }
function petUnit(cd) {
  // v0.32c: a card fights at most 5 levels above you; it keeps its real level and grows into it as you level up
  var m = gcat().monsters[cd.id], lv = cardFightLv(cd), k = (1 + .22 * (lv - 1)) * (cd.v === 2 ? 1.75 : cd.v === 1 ? 1.35 : 1) * (cd.s ? 1.1 : 1);
  return {side: "ally", ai: true, mon: cd.id, v: cd.v || 0, shiny: !!cd.s, name: monPrefix(cd.v, cd.s) + m.name, mhp: Math.round(m.hp * k), hp: Math.round(m.hp * k),
    msp: 0, sp: 0, atk: Math.round(m.atk * k), mag: Math.round(m.mag * k), def: Math.round(m.def * k), mdef: Math.round(m.def * .8 * k), spd: m.spd, skills: [], bp: 1, buff: {}, st: {}};
}
function unitFromCard(c) {
  return {side: "ally", ai: true, name: c.name, look: c.look, job: c.job, wtype: c.wtype, welem: c.welem, mhp: c.hp, hp: c.hp, msp: c.sp, sp: c.sp,
    atk: c.atk, def: c.def, mag: c.mag, mdef: c.mdef, spd: c.spd, dex: c.dex, soul: c.soul, skills: (c.skills || "").split(",").filter(function (k) { return gcat().skills[k]; }), bp: 1, buff: {}};
}
function battleStart(fight) {
  gcat();
  if (!G.st || !G.st.stats) gstate();
  B = {fight: fight, party: [unitFromHero(G.st)], foes: fight.foes.map(function (f, i) {
    return {side: "foe", i: i, id: f.id, v: f.v || 0, shiny: !!f.shiny, special: f.special || "", name: monPrefix(f.v, f.shiny) + f.name, e: f.e, lv: f.lv, mhp: f.hp, hp: f.hp, atk: f.atk, mag: f.mag, def: f.def, mdef: Math.round(f.def * .8), spd: f.spd,
      weak: f.weak, msh: f.sh, sh: f.sh, known: {}, broken: 0, boss: f.boss, elite: f.elite || 0, tower: f.tower || 0, buff: {}};
  }), used: {}, stolen: 0, sealed: [], round: 0, queue: [], boost: 0, pick: null, over: false, called: false};
  (G.st.team || (G.st.ally ? [G.st.ally] : [])).forEach(function (a) { B.party.push(allyUnit(a)); });
  B.bench = (G.st.bench || []).map(allyUnit);
  if (G.st.pet && gcat().monsters[G.st.pet.id]) { var pu = petUnit(G.st.pet); pu.pet = true; B.party.push(pu); B.petIn = true; }
  if (G.st.pet2 && gcat().monsters[G.st.pet2.id]) { var pu2 = petUnit(G.st.pet2); pu2.pet = true; B.party.push(pu2); }
  if (G.st.pet3 && G.st.tform === "pack" && gcat().monsters[G.st.pet3.id]) { var pu3 = petUnit(G.st.pet3); pu3.pet = true; B.party.push(pu3); } // v0.45: a Beast Pack's third monster
  if (G.st.tform === "pack") B.party.forEach(function (u) { if (u.pet || u.mon) { ["atk", "mag", "def", "mdef"].forEach(function (k) { u[k] = Math.round(u[k] * 1.15); }); u.mhp = Math.round(u.mhp * 1.15); u.hp = u.mhp; u.packBond = true; } }); // Pack Bond
  $("battle").className = fight.area; $("battle").hidden = false; $("bresult").hidden = true;
  $("foes").replaceChildren(); $("heroes").replaceChildren();
  stage(fight.area);
  try { Phone.fullscreen(true); } catch (e) {}
  blog(fight.foes.length > 1 ? "Monsters appear!" : fight.foes[0].name + " appears!");
  bdraw();
  setTimeout(nextRound, 700);
}
function bAlive(list) { return list.filter(function (u) { return u.hp > 0; }); }
function bStat(u, k) { return u[k] * (u.buff[k] && u.buff[k][1] > 0 ? u.buff[k][0] : 1); }
function nextRound() {
  if (!B || B.over) return;
  // v0.45: Break lasts the rest of the round it happened in and the whole next round; shields come back as the round after that begins
  B.foes.forEach(function (f) { if (f.broken > 0 && f.brokeAt == null) f.brokeAt = B.round || 0; });
  B.round++;
  B.foes.forEach(function (f) { if (f.broken > 0 && f.hp > 0 && f.brokeAt != null && B.round >= f.brokeAt + 2) { f.broken = 0; f.brokeAt = null; f.sh = f.msh; blog(f.name + " recovers from the break"); } });
  B.queue = bAlive(B.party).concat(bAlive(B.foes)).map(function (u) { return {u: u, s: bStat(u, "spd") * (.85 + Math.random() * .3)}; })
    .sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.u; });
  // a strong boss acts twice when hurt
  B.foes.forEach(function (f) { if (f.boss && f.hp > 0 && f.hp < f.mhp / 2) B.queue.push(f); });
  nextTurn();
}
function nextTurn() {
  if (!B || B.over) return;
  if (!bAlive(B.foes).length) return victory();
  if (!bAlive(B.party).length) return defeat();
  var u = B.queue.shift();
  if (!u) return nextRound();
  if (u.hp <= 0) return nextTurn();
  B.now = u;
  // poison, and buffs wearing off
  if (u.poison > 0) { var p = Math.max(1, Math.round(u.mhp * .06)); u.hp = Math.max(0, u.hp - p); u.poison--; floatNum(u, p, ""); if (u.hp <= 0) { bdraw(); return setTimeout(nextTurn, 500); } }
  Object.keys(u.buff).forEach(function (k) { u.buff[k][1]--; });
  if (u.side === "foe") {
    if (u.broken > 0) { // v0.45: recovery happens at the start of a round (nextRound), not on its turn
      blog(u.name + " is broken and cannot move!");
      bdraw(); return setTimeout(nextTurn, 800);
    }
    bdraw(); return setTimeout(function () { foeAct(u); }, 600 * (window.PACE || 1));
  }
  if (!u.boosted) u.bp = Math.min(6, u.bp + 1);
  u.boosted = false; u.guard = false;
  B.boost = 0;
  if (u.ai) { bdraw(); return setTimeout(function () { allyAct(u); }, 700 * (window.PACE || 1)); }
  B.menu = "main"; bdraw();
}
// ----- what an action does -----
/** A weapon not made for your class: weaker in your hands. Blacksmiths lose half as much, but their grip may seal an effect. */
function offText(job, short) {
  var smith = job === "smith", name = (gcat().jobs[job] || {}).name || "hero";
  if (short) return smith ? "not a hammer: 80% attack" : "not for a " + name + ": 60% attack";
  return smith ? "Not a hammer. A Blacksmith still makes it work: 80% of its attack, effects at three quarters, but each battle one of its effects may be sealed"
    : "Not made for a " + name + ": you can use it, at 60% of its attack and with its effects at half strength";
}
function hitTypes(u, x) {
  var split = function (s) { return String(s || "").replace(/\bhammer\b/, "hammer,axe").split(",").filter(Boolean); }; // "gun,thunder" hits both weak spots; a hammer hits where an axe would
  if (x.kind === "magic") return split(x.type);
  var t = split(x.type || u.wtype); if (!x.type && u.welem) t.push(u.welem);
  return t;
}
function doAction(u, x, targets, boost) {
  boost = boost || 0;
  if (u.side !== "foe") {
    var magicLike = x.kind === "magic" || x.kind === "heal" || x.kind === "buff" || x.kind === "revive";
    var sp = spriteOf(u); if (sp) sp.style.setProperty("--c", ELEM[x.type] || (x.kind === "heal" || x.kind === "revive" ? "#7dffa0" : "#ffd23f"));
    anim(u, magicLike ? "cast" : "lunge", 500);
  }
  if (boost) { u.bp -= boost; u.boosted = true; }
  if (x.sp) u.sp -= x.sp;
  var mult = 1 + boost * .7, said = x.name ? u.name + " uses " + x.name : u.name + " attacks";
  if (x.kind === "heal") {
    targets.forEach(function (t) { if (t.hp <= 0) return; var n = Math.round(bStat(u, "mag") * x.pow * 2.2 * mult + 10); t.hp = Math.min(t.mhp, t.hp + n); floatNum(t, n, "heal"); anim(t, "healed", 800); sparkle(t); });
    blog(said); return;
  }
  if (x.kind === "revive") {
    targets.forEach(function (t) { if (t.hp > 0) return; t.hp = Math.round(t.mhp * x.pow); floatNum(t, t.hp, "heal"); });
    blog(said); return;
  }
  if (x.kind === "buff") {
    targets.forEach(function (t) { t.buff[x.stat] = [x.pow, 3 + boost]; auraFx(t, {def: "#8fc7ff", mag: "#d08aff", spd: "#9dffb0"}[x.stat]); });
    if (x.stat === "def" && x.to === "self") u.guard = true;
    blog(said + ": " + ({def: "defense", mag: "magic", spd: "speed"})[x.stat] + " up"); return;
  }
  var types = hitTypes(u, x), hits = (x.hits || 1) + (x.kind === "attack" ? boost : 0), weakHit = false, broke = [];
  targets.forEach(function (t) {
    for (var h = 0; h < hits && t.hp > 0; h++) {
      var weak = t.weak && types.some(function (ty) { return t.weak.indexOf(ty) >= 0; });
      var magic = x.kind === "magic", a = magic ? bStat(u, "mag") * (u.job === "mage" ? 1.3 : 1) : bStat(u, "atk");
      var d = a * (x.pow || 1) * (x.kind === "attack" ? 1 : mult) * 100 / (100 + (magic ? bStat(t, "mdef") : bStat(t, "def")) * 4) * (.9 + Math.random() * .2);
      if (weak) { d *= 1.5; weakHit = true; types.forEach(function (ty) { if (t.weak.indexOf(ty) >= 0) t.known[ty] = true; }); }
      if (t.broken > 0) d *= 2;
      if (t.guard) d /= 2;
      d = Math.max(1, Math.round(d));
      t.hp = Math.max(0, t.hp - d);
      floatNum(t, d, weak ? "weak" : "");
      hitFx(t, x.kind === "magic" ? x.type : (x.type || u.wtype), h * 140, u);
      if (weak && t.broken === 0 && t.sh > 0) { t.sh--; if (t.sh === 0) { t.broken = 2; broke.push(t.name); shatter(t); } }
      if (x.drain) { u.hp = Math.min(u.mhp, u.hp + Math.round(d / 2)); }
    }
    if (x.poison && t.hp > 0) t.poison = 3;
    if (x.kind === "steal" && t.hp > 0) {
      if (Math.random() < .55 + (B.stealBoost || 0)) { var got = 1 + Math.floor(Math.random() * (2 + (t.lv || 1) / 3)); B.stolen += got; said += ": stole " + got + " Lumens!"; } // v0.45: Light Fingers
      else said += ": nothing to steal";
    }
  });
  blog(said + (broke.length ? " · BREAK! " + broke.join(", ") : weakHit ? " · a weak spot!" : ""));
}
function foeAct(f) {
  var party = bAlive(B.party);
  if (!party.length) return defeat();
  var ab = abilities(f.id);
  if (ab.length && Math.random() < .4) return monsterMove(f, ab[Math.floor(Math.random() * ab.length)], party, true);
  var t = party[Math.floor(Math.random() * party.length)], magic = f.mag > f.atk && Math.random() < .6;
  var power = f.boss ? 1.2 : 1.0, aoe = f.boss && Math.random() < .3;
  anim(f, "lunge", 500);
  (aoe ? party : [t]).forEach(function (t) {
    setTimeout(function () { anim(t, "hurt", 400); }, 180);
    var d = (magic ? f.mag : f.atk) * power * 100 / (100 + (magic ? bStat(t, "mdef") : bStat(t, "def")) * 4) * (.85 + Math.random() * .3);
    if (t.guard) d /= 2;
    if (aoe) d *= .7;
    d = Math.max(1, Math.round(d)); t.hp = Math.max(0, t.hp - d); floatNum(t, d, "");
  });
  blog(f.name + (aoe ? " strikes everyone!" : magic ? " casts a spell on " + t.name : " attacks " + t.name));
  bdraw(); setTimeout(nextTurn, 750);
}
/** A monster's ability, for a foe against your party, or for your sealed monster against the foes. */
function monsterMove(u, a, against, isFoe) {
  var name = a[0], kind = a[1], type = a[2], pow = a[3], all = a[4] === "all";
  anim(u, isFoe ? "lunge" : "lunge", 500);
  if (kind === "buff") { u.buff[type] = [pow, 3]; auraFx(u, type === "def" ? "#8fc7ff" : "#ff7a2a"); blog(u.name + " uses " + name); bdraw(); return setTimeout(nextTurn, 750); }
  if (kind === "heal") { var n = Math.round(u.mhp * pow); u.hp = Math.min(u.mhp, u.hp + n); floatNum(u, n, "heal"); sparkle(u); blog(u.name + " uses " + name); bdraw(); return setTimeout(nextTurn, 750); }
  var targets = all ? against : [against[Math.floor(Math.random() * against.length)]];
  targets.forEach(function (t, i) {
    var magic = kind === "magic", a1 = magic ? u.mag : u.atk;
    var d = a1 * pow * 100 / (100 + (magic ? bStat(t, "mdef") : bStat(t, "def")) * 4) * (.85 + Math.random() * .3) * (all ? .7 : 1);
    if (!isFoe && t.weak && t.weak.indexOf(type) >= 0) { d *= 1.5; if (t.broken === 0 && t.sh > 0 && --t.sh === 0) { t.broken = 2; shatter(t); } }
    if (t.broken > 0) d *= 2;
    if (t.guard) d /= 2;
    d = Math.max(1, Math.round(d)); t.hp = Math.max(0, t.hp - d); floatNum(t, d, "");
    hitFx(t, magic ? type : "bonk", i * 120, u);
    if (!isFoe) {} else setTimeout(function () { anim(t, "hurt", 400); }, 180);
    if (kind === "poison" && t.hp > 0) t.poison = 3;
    if (kind === "drain") { u.hp = Math.min(u.mhp, u.hp + Math.round(d / 2)); }
  });
  blog(u.name + " uses " + name + (all ? " on everyone!" : " on " + targets[0].name));
  bdraw(); setTimeout(nextTurn, 800);
}
/** A friend's hero, played by the phone: heal when someone is hurt, hit weak spots, boost on a broken foe. */
function allyAct(u) {
  if (u.mon) {
    var ab = abilities(u.mon).filter(function (a) { return a[1] !== "buff" && a[1] !== "heal"; });
    var fo = bAlive(B.foes);
    if (!fo.length) return nextTurn();
    return monsterMove(u, ab.length ? ab[Math.floor(Math.random() * ab.length)] : ["Strike", "hit", null, 1.2], fo, false);
  }
  var sk = gcat().skills, foes = bAlive(B.foes), party = bAlive(B.party), hurt = party.filter(function (p) { return p.hp < p.mhp * .45; })[0];
  var can = u.skills.map(function (k) { return Object.assign({id: k}, sk[k]); }).filter(function (x) { return x.sp <= u.sp; });
  var fallen = B.party.filter(function (p) { return p.hp <= 0; })[0];
  var pick = null, targets = null;
  var rev = can.filter(function (x) { return x.kind === "revive"; })[0];
  if (fallen && rev) { pick = rev; targets = [fallen]; }
  var heal = can.filter(function (x) { return x.kind === "heal"; }).sort(function (a, b) { return b.pow - a.pow; })[0];
  if (!pick && hurt && heal) { pick = heal; targets = heal.to === "party" ? party : [hurt]; }
  if (!pick) {
    var best = null, bestScore = 0;
    foes.forEach(function (f) {
      can.concat([{kind: "attack", pow: 1, to: "one"}]).forEach(function (x) {
        if (["hit", "magic", "attack"].indexOf(x.kind) < 0) return;
        var types = hitTypes(u, x), weak = types.some(function (t) { return f.weak.indexOf(t) >= 0; });
        var score = (x.pow || 1) * (x.to === "all" ? foes.length * .8 : 1) * (weak && f.broken === 0 ? 2 : 1) * (f.broken > 0 ? 1.5 : 1) * (x.kind === "magic" ? u.mag / Math.max(1, u.atk) : 1);
        if (score > bestScore) { bestScore = score; best = [x, f]; }
      });
    });
    pick = best[0]; targets = pick.to === "all" ? foes : [best[1]];
  }
  var boost = targets.some(function (t) { return t.broken > 0; }) && u.bp >= 2 ? Math.min(3, u.bp - 1) : 0;
  doAction(u, pick, targets, boost);
  bdraw(); setTimeout(nextTurn, 800);
}
// ----- the player's turn -----
/** v0.34: a unit you command: the hero, and recruits you have not set to Auto. */
function ctlUnit(u) { return !!u && u.side !== "foe" && !u.ai && !u.mon; }
function heroCmd(kind) {
  var u = B.now; if (!ctlUnit(u)) return;
  if (kind === "attack") { B.pick = {kind: "attack", pow: 1, to: "one"}; B.menu = "target"; }
  else if (kind === "skills") B.menu = "skills";
  else if (kind === "items") B.menu = "items";
  else if (kind === "defend") { u.guard = true; u.bp = Math.min(6, u.bp + 1); blog(u.name + " defends"); B.menu = null; bdraw(); return setTimeout(nextTurn, 500); }
  else if (kind === "summon") B.menu = "summon";
  else if (kind === "run") {
    if (B.fight.how === "boss" && false) return;
    if (Math.random() < .7) { blog("You got away!"); return setTimeout(function () { battleEnd(false, true); }, 700); }
    blog("Could not get away!"); B.menu = null; bdraw(); return setTimeout(nextTurn, 600);
  } else if (kind === "back") B.menu = "main";
  bdraw();
}
function bChoose(x) {
  B.pick = x;
  if (x.to === "self") { bAct([B.now]); return; }
  if (x.to === "all" || x.to === "rnd") { bAct(bAlive(B.foes)); return; }
  if (x.to === "party") { bAct(bAlive(B.party)); return; }
  B.menu = x.to === "ally" ? "ally" : "target"; bdraw();
}
function bAct(targets) {
  var u = B.now, x = B.pick, boost = Math.min(B.boost, u.bp);
  B.menu = null;
  if (x.item) {
    var t = targets[0];
    B.used[x.item] = (B.used[x.item] || 0) + 1;
    if (x.heal) { t.hp = Math.min(t.mhp, t.hp + x.heal); floatNum(t, x.heal, "heal"); }
    if (x.sp) { t.sp = Math.min(t.msp, t.sp + x.sp); }
    if (x.revive) { t.hp = Math.round(t.mhp * x.revive); floatNum(t, t.hp, "heal"); }
    blog(u.name + " uses " + x.name);
  } else doAction(u, x, targets, boost);
  bdraw(); setTimeout(nextTurn, 700);
}
function itemsLeft() {
  var have = (G.st.hero.items || {}), out = [];
  Object.keys(have).forEach(function (id) { var n = have[id] - (B.used[id] || 0), it = gcat().shop[id]; if (n > 0 && it && it.kind === "item" && !it.lure && !it.spirit && !it.seal && !it.merchant) out.push([id, n]); /* v0.45: not the Main Class Change Scroll */ });
  return out;
}
function bSummon(uid) {
  // a friend's hero joins: their latest hero card is already on the phone, so it works even with a weak signal
  var f = (window.FR && FR.friends || []).filter(function (x) { return x.uid === uid && x.hero; })[0];
  if (!f) { toast("That friend has no hero yet"); B.called = false; return; }
  var r = gcall("usesummon");
  if (r && r.error) { toast(r.error); B.called = false; B.menu = "main"; bdraw(); return; }
  B.menu = null;
  var a = unitFromCard(f.hero); a.friend = true; B.party.push(a); B.queue.push(a);
  blog(a.name + " answers the call!"); bdraw();
  setTimeout(nextTurn, 700);
}
// ----- the end -----
function victory() {
  if (B.over) return; B.over = true;
  B.party.forEach(function (u) { if (u.hp > 0) anim(u, "win", 1800); });
  setTimeout(function () { battleEnd(true); }, 600);
}
function defeat() {
  if (B.over) return; B.over = true;
  setTimeout(function () { battleEnd(false); }, 600);
}
function battleEnd(won, ran) {
  var hero = B.party[0];
  var r = gcall("end", {token: B.fight.token, won: !!won, ran: !!ran, used: B.used, stolen: B.stolen, sealed: B.sealed, sealBy: B.sealBy || {}, pasShown: B.pasShown || {}, pasReveal: B.pasCard || {}, hp: hero.hp, sp: hero.sp});
  var box = $("bresult").firstElementChild; box.replaceChildren();
  var res = r.result || {};
  if (won) {
    box.append(el("h3", "", B.fight.how === "boss" ? "Boss defeated!" : "Victory!"));
    box.append(el("p", "", "+" + (res.coins || 0) + " Lumens · +" + (res.xp || 0) + " XP" + (res.levelUp ? " · LEVEL UP!" : "")));
    // v0.57: a preview of what dropped: icon, name, rarity, count; tap one to see it in full
    var dk = Object.keys(res.drops || {}).filter(function (k) { return gcat().shop[k]; }).sort(function (a, c) { return (gcat().shop[c].rar || 0) - (gcat().shop[a].rar || 0); });
    if (dk.length) {
      var grid = el("div", "dropgrid");
      dk.forEach(function (k) {
        var it = gcat().shop[k], n = res.drops[k], kindIco = it.kind === "weapon" ? it.type : it.kind === "armor" ? "shield" : it.kind === "accessory" ? "star" : it.kind === "mat" ? "gem" : "potion";
        var cell = el("button", "dropcell r" + (it.rar || 0)), fr = el("span", "dropico"); fr.append(gearIco(k, kindIco, 32)); if (n > 1) fr.append(el("i", "dropn", "×" + n));
        cell.append(fr, el("b", "", it.name), el("small", "", it.rar ? rarName(it.rar) : (it.kind === "mat" ? "Material" : "Item")));
        cell.onclick = function () { var gear = /weapon|armor|accessory/.test(it.kind); bagCard({id: k, it: it, n: n, gear: gear}, false); };
        grid.append(cell);
      });
      box.append(el("p", "drophead", "Found"), grid);
    }
    if (B.sealed.length) box.append(el("p", "", "Sealed: " + B.sealed.map(function (i) { return B.foes[i].name; }).join(", ") + " · added to your cards"));
  } else box.append(el("h3", "", ran ? "Escaped" : "You fainted…"), el("p", "", ran ? "Live to fight another day." : "Rest, gear up and try again."));
  var ok = btn("Continue", function () { $("battle").hidden = true; B = null; $("game").hidden = true; if (typeof WD !== "undefined" && WD.on) { worldLoad(true); hudDraw(); } try { Phone.fullscreen(!!(st && st.trip && full)); } catch (e) {} gameDraw(); if (typeof wallet === "function") wallet(); }, true);
  ok.className = "gbig"; box.append(ok);
  $("bresult").hidden = false;
}
// ----- drawing the battle -----
function blog(s) { $("blog").textContent = s; }
function floatNum(u, n, cls) {
  var at = u.side === "foe" ? $("foes").children[u.i] : $("party").children[B.party.indexOf(u)];
  if (!at) return;
  var d = el("div", "dmg " + cls, (cls === "heal" ? "+" : "") + n); at.append(d);
  if (u.side === "foe" && cls !== "heal") { at.classList.remove("hit"); void at.offsetWidth; at.classList.add("hit"); }
  setTimeout(function () { d.remove(); }, 1000);
}
function bBar(cls, v, m) { var b = el("div", cls + (cls === "hpbar" && v < m * .3 ? " low" : "")), i = el("i"); i.style.width = Math.max(0, v / m * 100) + "%"; b.append(i); return b; }
function bdraw() {
  if (!B) return;
  var fz = $("foes");
  if (fz.children.length !== B.foes.length) {
    fz.replaceChildren.apply(fz, B.foes.map(function (f) {
      var d = el("div", "foe" + (f.boss ? " boss" : ""));
      var em = el("div", "em"); em.append(typeof monsterCanvas === "function" && MONSTER_LOOK[f.id] ? shinyIt(monsterCanvas(f.id, f.v), f.shiny) : document.createTextNode(f.e));
      if (f.v) d.classList.add(f.v === 2 ? "ultra" : "rare");
      if (f.shiny) d.classList.add("shiny");
      d.append(el("div", "brk", "BREAK"), em, el("div", "nm", f.name + " Lv" + f.lv), el("div", "hpbar"), el("span", "sh"), el("div", "wk"));
      d.onclick = function () { if (B.menu === "target" && f.hp > 0) bAct(B.pick.to === "all" ? bAlive(B.foes) : [f]); };
      return d;
    }));
  }
  B.foes.forEach(function (f, i) {
    var d = fz.children[i];
    var keep = ["lunge", "flash", "hit", "sealing"].filter(function (k) { return d.classList.contains(k); }).map(function (k) { return " " + k; }).join("");
    d.className = "foe" + (f.boss ? " boss" : "") + (f.v === 2 ? " ultra" : f.v === 1 ? " rare" : "") + (f.shiny ? " shiny" : "") + (f.special ? " special" : "") + (f.sealed ? " sealed" : f.hp <= 0 ? " dead" : "") + (f.broken > 0 ? " broken" : "") + (B.menu === "target" && f.hp > 0 ? " target" : "") + (B.menu === "seal" && B.sealWith && f.hp > 0 && !f.boss ? " target sealpick" : "") + keep;
    d.children[3].replaceWith(bBar("hpbar", f.hp, f.mhp));
    d.children[4].textContent = f.broken > 0 ? "0" : f.sh;
    var wk = d.children[5]; wk.replaceChildren();
    f.weak.forEach(function (w) { var i = el("i", f.known[w] ? "known" : ""); i.append(f.known[w] ? ico(w, 16) : el("span", "", "?")); wk.append(i); });
  });
  var pz = $("party"); pz.replaceChildren();
  B.party.forEach(function (u) {
    var c = el("div", "pc" + (B.now === u && u.side !== "foe" ? " turn" : "") + (u.hp <= 0 ? " ko" : "") + (B.menu === "ally" ? " target" : "")), t = el("span");
    c.append(u.mon ? shinyIt(monsterCanvas(u.mon, u.v), u.shiny) : heroCanvas(u.look, u.job, u.wtype));
    t.append(el("b", "", u.name), bBar("hpbar", u.hp, u.mhp), bBar("spbar", u.sp, u.msp));
    var bp = el("div", "bp");
    for (var i = 0; i < 6; i++) bp.append(el("i", i < u.bp ? (B.now === u && i >= u.bp - B.boost ? "on use" : "on") : ""));
    t.append(bp, el("small", "", u.hp + "/" + u.mhp));
    c.append(t);
    c.onclick = function () { if (B.menu === "ally") bAct([u]); };
    pz.append(c);
  });
  var hz = $("heroes");
  if (hz.children.length !== B.party.length) {
    hz.replaceChildren();
    B.party.slice().reverse().forEach(function (u) { var d = el("div", "hs" + (u.mon ? " mon" : "")); d.append(u.mon ? shinyIt(monsterCanvas(u.mon, u.v), u.shiny) : heroCanvas(u.look, u.job, u.wtype)); hz.append(d); });
  }
  B.party.forEach(function (u, i) {
    var d = hz.children[B.party.length - 1 - i];
    ["turn", "ko"].forEach(function (k) { d.classList.toggle(k, k === "turn" ? B.now === u : u.hp <= 0); });
  });
  $("bturn").textContent = "Round " + B.round;
  cmds();
}
/** Drag a battle button upward to boost it: every 34 px is one more BP, shown on the button. Letting go uses it. */
function dragBoost(b, u, use) {
  b.classList.add("boostable");
  b.addEventListener("pointerdown", function (e) {
    var y0 = e.clientY, lvl = 0, dragged = false, over = b.dataset.over && u.bp >= 6, max = over ? 4 : Math.min(3, u.bp);
    var tag = el("i", "bstag"); b.append(tag);
    try { b.setPointerCapture(e.pointerId); } catch (x) {}
    var move = function (m) {
      var dy = y0 - m.clientY;
      if (dy > 14) dragged = true;
      var n = Math.max(0, Math.min(max, Math.floor((dy - 10) / 34) + (dy > 10 ? 1 : 0)));
      if (n !== lvl) { lvl = n; try { navigator.vibrate && navigator.vibrate(15 + n * 10); } catch (x) {} }
      tag.textContent = dragged ? (max ? (over && lvl === 4 ? "OVERCHARGE · 6 BP" : "Boost " + lvl + (lvl === max ? " · max" : "")) : "No BP") : "";
      b.dataset.boost = lvl; b.classList.toggle("boosting", dragged); b.style.setProperty("--lift", Math.min(14, Math.max(0, dy) / 6) + "px");
    };
    var up = function () {
      b.removeEventListener("pointermove", move); b.removeEventListener("pointerup", up); b.removeEventListener("pointercancel", cancel);
      tag.remove(); b.classList.remove("boosting"); b.style.removeProperty("--lift");
      if (!dragged) return; // a plain tap: the button's own click does it, without a boost
      var eat = function (c) { c.stopImmediatePropagation(); c.preventDefault(); }; b.addEventListener("click", eat, {capture: true, once: true}); setTimeout(function () { b.removeEventListener("click", eat, true); }, 400);
      B.boost = over && lvl === 4 ? 6 : lvl; use();
    };
    var cancel = function () { dragged = false; up(); };
    b.addEventListener("pointermove", move); b.addEventListener("pointerup", up); b.addEventListener("pointercancel", cancel);
  });
}
function cmds() {
  var c = $("cmds"), u = B.now, sk = gcat().skills, shop = gcat().shop;
  c.dataset.menu = B.menu || "main";
  c.replaceChildren();
  if (!ctlUnit(u) || !B.menu || B.over) return;
  var add = function (label, fn, cls, off) { var b = btn(typeof label === "string" ? label : "", fn); if (typeof label !== "string") b.append(label); if (cls) b.className = cls; if (off) b.disabled = true; c.append(b); return b; };
  // boosting, as in Octopath Traveler: drag Attack or a skill upward; each step spends one more BP (up to 3)
  var boostRow = function () {
    var r = el("div", "boost");
    var pips = el("span", "bpips"); for (var i = 0; i < 6; i++) pips.append(el("i", i < u.bp ? "on" : ""));
    r.append(el("b", "", "BP"), pips, el("small", "", u.bp ? "Draw an art upward to pour in Brave Points" : "Guard or bide a turn to gather Brave Points"));
    c.append(r);
  };
  if (B.menu === "main") {
    boostRow();
    dragBoost(add(icoText("sword2", "Attack"), function () { B.boost = 0; heroCmd("attack"); }, "go"), u, function () { heroCmd("attack"); });
    add(icoText("star", "Skills"), function () { heroCmd("skills"); });
    add(icoText("potion", "Items"), function () { heroCmd("items"); }, null, !itemsLeft().length);
    add(icoText("shield", "Defend"), function () { heroCmd("defend"); });
    var friendsWithHero = (window.FR && FR.friends || []).filter(function (f) { return f.hero; });
    var seals = sealKinds().reduce(function (n, k) { return n + k[1]; }, 0);
    add("Seal (" + seals + ")", function () { var ks = sealKinds(); B.sealWith = ks.length === 1 ? ks[0][0] : null; B.menu = "seal"; bdraw(); }, null, seals <= 0 || !bAlive(B.foes).some(function (f) { return !f.boss; }));
    var cards = B.petIn && B.cardSwapped ? 0 : (G.st.hero.cards || []).length /* v0.45: the card out can be switched once a battle */, helpers = B.called ? 0 : friendsWithHero.length && (G.st.summons || 0) > 0 ? 1 : 0;
    add("Summon", function () { heroCmd("summon"); }, null, !cards && !helpers);
    if ((B.bench || []).length) add(icoText("friends", "Swap"), function () { B.menu = "swap"; B.swapOut = null; bdraw(); });
    add(icoText("person", "Run"), function () { heroCmd("run"); }, null, B.fight.how === "boss" && false);
  } else if (B.menu === "skills") {
    boostRow();
    var allSk = skOrdered(u), pages = Math.max(1, Math.ceil(allSk.length / 4)); B.skPage = Math.min(B.skPage || 0, pages - 1);
    allSk.slice(B.skPage * 4, B.skPage * 4 + 4).forEach(function (id) {
      var x = skillOf(id);
      var cant = x.cd && u.cds && u.cds[id] > 0 ? "Ready in " + u.cds[id] + " turn" + (u.cds[id] > 1 ? "s" : "") : x.sp > u.sp ? "Not enough SP (" + u.sp + " / " + x.sp + ")" : x.kind === "revive" && !B.party.some(function (p) { return p.hp <= 0; }) ? "No one has fallen" : "";
      // not disabled, so it can still be held to read; a tap says why it cannot be used
      var lab = icoText(skillIco(x), x.name); lab.append(el("small", "spc", x.cd ? (u.cds && u.cds[id] > 0 ? "in " + u.cds[id] : "Art") : x.sp + " SP")); var sb = add(lab, function () { if (cant) return toast(cant); B.boost = 0; bChoose(x); }, cant ? "nosp" : null);
      if (typeof holdTip === "function") holdTip(sb, function () { return x; });
      if (!cant) { if (window.canOver && canOver(x)) { sb.dataset.over = "1"; sb.classList.add("canover"); } dragBoost(sb, u, function () { bChoose(x); }); }
    });
    for (var pad = allSk.slice(B.skPage * 4, B.skPage * 4 + 4).length; pad < 4 && pages > 1; pad++) c.append(el("span", "skgap"));
    var pg = el("div", "skpager");
    var prev = btn("◀", function () { B.skPage = (B.skPage + pages - 1) % pages; bdraw(); }), next = btn("▶", function () { B.skPage = (B.skPage + 1) % pages; bdraw(); });
    var dots = el("span", "skdots"); for (var di = 0; di < pages; di++) { (function (n) { var d = el("button", "skdot" + (n === B.skPage ? " on" : ""), String(n + 1)); d.onclick = function () { B.skPage = n; bdraw(); }; dots.append(d); })(di); }
    prev.disabled = next.disabled = pages < 2; pg.append(prev, dots, next); c.append(pg);
    skSwipe(c, pages);
    add("Back", function () { B.skPage = 0; heroCmd("back"); }, "wide");
  } else if (B.menu === "items") {
    itemsLeft().forEach(function (p) {
      var it = shop[p[0]], x = Object.assign({}, it, {item: p[0], to: it.dmg ? (it.to === "all" ? "all" : "one") : it.escape ? "self" : it.all ? "party" : "ally"});
      add(it.name + " × " + p[1], function () { bChoose(x); }, null, (it.revive && !B.party.some(function (q) { return q.hp <= 0; })) || (it.escape && B.fight.how === "boss"));
    });
    add("Back", function () { heroCmd("back"); }, "wide");
  } else if (B.menu === "summon") {
    if (!B.called && (G.st.summons || 0) > 0) (window.FR && FR.friends || []).filter(function (f) { return f.hero; }).forEach(function (f) {
      add(f.hero.name + " · Lv " + f.hero.lv, function () { B.called = true; bSummon(f.uid); });
    });
    var seen = {};
    (B.petIn ? [] : window.deckCards ? deckCards() : G.st.hero.cards || []).forEach(function (cd, k) {
      var key = cd.id + ":" + (cd.v || 0) + ":" + (cd.s ? 1 : 0); if (seen[key]) return; seen[key] = 1;
      var m = gcat().monsters[cd.id] || {};
      add(monPrefix(cd.v, cd.s) + (m.name || cd.id) + " card", function () { callCard(cd); });
    });
    add("Back (" + (G.st.summons || 0) + " summons left today)", function () { heroCmd("back"); }, "wide");
  } else if (B.menu === "seal" && !B.sealWith) {
    var w1 = el("p", "hint", "Which seal shall you cast?"); w1.style.cssText = "grid-column:span 6;text-align:center;margin:4px 0"; c.append(w1);
    sealKinds().forEach(function (k) { add(shop[k[0]].name + " × " + k[1], function () { B.sealWith = k[0]; bdraw(); }); });
    add("Back", function () { heroCmd("back"); }, "wide");
  } else if (B.menu === "seal") {
    var w0 = el("p", "hint", "Cast the " + shop[B.sealWith].name + " upon…"); w0.style.cssText = "grid-column:span 6;text-align:center;margin:4px 0"; c.append(w0);
    bAlive(B.foes).filter(function (f) { return !f.boss; }).forEach(function (f) {
      var ch = sealChance(f, +shop[B.sealWith].seal || 1), lens = G.st && G.st.stats && G.st.stats.lens;
      var word = ch >= .6 ? "High chance" : ch >= .3 ? "Moderate chance" : "Low chance", lab = el("span", "tgname");
      lab.append(el("b", "", f.name), el("small", "chance " + (ch >= .6 ? "hi" : ch >= .3 ? "mid" : "lo"), lens ? Math.round(ch * 100) + "% chance" : word));
      add(lab, function () { sealTry(f); }, "tgbtn").dataset.fi = B.foes.indexOf(f);
    });
    add("Back", function () { if (sealKinds().length > 1) { B.sealWith = null; bdraw(); } else heroCmd("back"); }, "wide");
  } else if (B.menu === "swap") {
    var w2 = el("p", "", B.swapOut ? "Who comes in for " + B.swapOut.name + "?" : "Who steps back?"); w2.style.cssText = "grid-column:span 3;text-align:center;margin:4px 0"; c.append(w2);
    if (!B.swapOut) B.party.filter(function (p) { return p.rid; }).forEach(function (p) { add(p.name + (p.hp <= 0 ? " (down)" : ""), function () { B.swapOut = p; bdraw(); }); });
    else B.bench.forEach(function (p) { add(p.name + " · " + Math.max(0, p.hp) + " HP", function () { swapIn(B.swapOut, p); }, null, p.hp <= 0); });
    add("Back", function () { if (B.swapOut) { B.swapOut = null; bdraw(); } else heroCmd("back"); }, "wide");
  } else if (B.menu === "target" || B.menu === "ally") {
    var w = el("p", "hint", B.menu === "target" ? "Choose your foe" : "Choose an ally"); w.style.cssText = "grid-column:span 6;text-align:center;margin:4px 0";
    c.append(w);
    if (B.menu === "target") {
      if (B.pick && (B.pick.to === "all" || B.pick.to === "rnd")) add(icoText("skull", "All foes"), function () { bAct(bAlive(B.foes)); }, "tgbtn wide");
      else bAlive(B.foes).forEach(function (f) {
        var lab = el("span", "tgname"); lab.append(el("b", "", f.name), el("small", "", "Lv " + f.lv + " · " + Math.max(0, Math.round(f.hp / f.mhp * 100)) + "% HP"));
        add(lab, function () { bAct([f]); }, "tgbtn").dataset.fi = B.foes.indexOf(f);
      });
    } else B.party.forEach(function (u) {
      var pk = B.pick || {}, hpT = Math.max(0, u.hp) + "/" + u.mhp + " HP", spT = u.msp ? Math.max(0, u.sp || 0) + "/" + u.msp + " SP" : "";
      var lab = el("span", "tgname"); lab.append(el("b", "", u.name), el("small", "", pk.sp && !pk.heal && spT ? spT : pk.sp && pk.heal && spT ? hpT + " · " + spT : hpT)); // an Ether shows SP
      add(lab, function () { bAct([u]); }, "tgbtn", B.pick && !B.pick.life && ((B.pick.kind === "revive" || B.pick.revive ? u.hp > 0 : u.hp <= 0) || (pk.sp && !pk.heal && !u.msp))); // Elixir of Life: anyone
      c.lastChild.dataset.ai = B.party.indexOf(u); // v0.45: which ally this button aims at
    });
    add("Back", function () { heroCmd("back"); }, "wide");
  }
}
function gameBack() {
  if ($("trade")) { if (window.TR && TR.pick) tradeDraw(); else tradeClose(); return true; }
  var pop = document.querySelector(".dexcard"); if (pop) { pop.remove(); return true; } // a pop-up closes first
  if (!$("gpop").hidden) { $("gpop").hidden = true; return true; }
  if (window.LV && LV.rid) return true; // a live battle has its own Leave button
  if (B) return true; // a battle has its own buttons
  if (window.DG && DG.on && $("game").hidden) { $("dgexit").click(); return true; } // twice to leave a dungeon
  if (!$("game").hidden) { if (G.creating && G.st && G.st.hero && G.st.hero.job) { G.creating = false; gameDraw(); } else $("game").hidden = true; return true; }
  return false;
}
$("bquit").onclick = function () { if (B && !B.over && ctlUnit(B.now)) heroCmd("run"); };

// ---------- spirit journey: your spirit hunts in other parts of the world ----------
var spiritPicking = false;
function spiritPick() {
  spiritPicking = true; $("game").hidden = true;
  $("spiritbar").hidden = false;
  $("spirittext").textContent = "Tap anywhere on the map, or search for a place, to send your spirit there";
  $("spiritback").textContent = "Cancel";
  if (map) map.go(view.lat, view.lon, Math.min(view.z, 6));
}
function spiritGo(lat, lon) {
  spiritPicking = false;
  var r = gcall("spirit", {how: "go", lat: lat, lon: lon});
  if (r.error) { $("spiritbar").hidden = true; return; }
  toast("Your spirit arrives. Walk anywhere with the pad for 2 hours");
  if (typeof WD !== "undefined" && !WD.on) worldOn();
  spiritShow(true);
}
function spiritWalk(lat, lon) {
  var r = gcall("spirit", {how: "walk", lat: lat, lon: lon});
  if (!r.error) spiritShow(false);
}
function spiritBack() {
  gcall("spirit", {how: "back"}); spiritPicking = false;
  $("spiritbar").hidden = true; drawPals();
  if (st.here && map) map.go(st.here.lat, st.here.lon, 15);
  toast("Your spirit is back in your body");
  if (!$("game").hidden) gameDraw();
}
/** The banner and the spirit on the map. centre: move the map to the spirit. */
function spiritShow(centre) {
  var sp = G.st && G.st.spirit;
  if (!sp || sp.until < Date.now()) { if (!spiritPicking) $("spiritbar").hidden = true; drawPals(); return; }
  $("spiritbar").hidden = false;
  var left = Math.max(1, Math.round((sp.until - Date.now()) / 60000));
  $("spirittext").textContent = "Spirit journey · " + (left >= 60 ? Math.floor(left / 60) + " h " + (left % 60) + " min" : left + " min") + " · " + sp.hunts + " hunts left · walk with the pad";
  $("spiritback").textContent = "Return";
  drawPals();
  if (map) map.go(sp.lat, sp.lon, centre ? 16 : Math.max(15, Math.round(map.zoom())));
}
$("spiritback").onclick = function () { if (spiritPicking) { spiritPicking = false; $("spiritbar").hidden = true; } else spiritBack(); };
setInterval(function () { if (!document.hidden && G.st && G.st.spirit) { gstate(); spiritShow(false); } }, 30000);
setTimeout(function () { gcat(); gstate(); if (G.st && G.st.spirit) spiritShow(false); }, 3000);

/** The stage behind a battle: far scenery in soft focus, light rays, motes of light drifting up. */
var SCENERY = {wild: [["town", 16], ["town", 4], ["town", 28], ["town", 5], ["town", 16], ["town", 27]],
  town: [["town", 67], ["town", 63], ["town", 85], ["town", 67], ["town", 89], ["town", 63]],
  spirit: [["dungeon", 64], ["town", 28], ["dungeon", 65], ["dungeon", 64], ["town", 16], ["dungeon", 65]],
  sea: [["town", 16], ["dungeon", 82], ["town", 5], ["dungeon", 63], ["town", 16], ["dungeon", 82]],
  boss: [["dungeon", 29], ["dungeon", 41], ["dungeon", 29], ["dungeon", 41], ["dungeon", 29], ["dungeon", 41]]};
function tileArt(sheet, i, scale) {
  var cv = document.createElement("canvas"); cv.width = cv.height = 16 * (scale || 4);
  cv.style.imageRendering = "pixelated";
  whenArt(function () { var s2 = ART.sheets[sheet]; if (!s2) return; var g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    g.drawImage(s2.canvas, (i % 12) * 16, Math.floor(i / 12) * 16, 16, 16, 0, 0, cv.width, cv.height); });
  return cv;
}
function stage(area) {
  var far = document.querySelector("#bstage .far");
  far.replaceChildren.apply(far, (SCENERY[area] || SCENERY.wild).map(function (e, i) { var x = el("span"); x.append(tileArt(e[0], e[1], 5)); x.style.setProperty("--d", (i % 3) * 12); return x; }));
  var st0 = $("bstage");
  st0.querySelectorAll("i.mote").forEach(function (m) { m.remove(); });
  for (var i = 0; i < 18; i++) {
    var m = el("i", "mote");
    m.style.left = Math.random() * 100 + "%"; m.style.top = 30 + Math.random() * 60 + "%";
    m.style.animationDelay = -Math.random() * 6 + "s"; m.style.animationDuration = 4 + Math.random() * 5 + "s";
    st0.append(m);
  }
}

// ---------- battle effects ----------
var ELEM = {fire: "#ff7a2a", ice: "#8fe3ff", thunder: "#fff36b", wind: "#9dffb0", light: "#fffbe0", dark: "#a05bff"};
function spriteOf(u) {
  if (!B) return null;
  if (u.side === "foe") return $("foes").children[u.i];
  return $("heroes").children[B.party.length - 1 - B.party.indexOf(u)];
}
function anim(u, cls, ms) {
  var e = spriteOf(u); if (!e) return;
  e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls);
  setTimeout(function () { e.classList.remove(cls); }, ms);
}
/** The effect for each weapon and each element. */
function hitFx(t, kind, delay, u) {
  setTimeout(function () {
    var e = spriteOf(t); if (!e) return;
    var add = function (cls, setup, ms) { var f = el("div", "fx " + cls); if (setup) setup(f); e.append(f); setTimeout(function () { f.remove(); }, ms || 800); return f; };
    var spread = function (cls, n, w) { for (var i = 0; i < n; i++) (function (i) { setTimeout(function () { add(cls, function (f) { f.style.setProperty("--dx", (i - (n - 1) / 2) * w + "px"); f.style.setProperty("--r", (i - (n - 1) / 2) * 18 + "deg"); }); }, i * 70); })(i); };
    if (kind === "sword") add("slash");
    else if (kind === "axe") { add("chop"); shake(); }
    else if (kind === "spear") add("thrust");
    else if (kind === "dagger") { add("slash"); setTimeout(function () { add("slash2"); }, 110); }
    else if (kind === "bow") arrowFx(u, e);
    else if (kind === "fire") { spread("flame", 3, 22); add("burst", function (f) { f.style.setProperty("--c", ELEM.fire); }); }
    else if (kind === "ice") spread("crystal", 4, 20);
    else if (kind === "thunder") { add("bolt", null, 600); shake(); }
    else if (kind === "wind") { add("gust"); setTimeout(function () { add("gust"); }, 120); }
    else if (kind === "light") add("pillar", null, 800);
    else if (kind === "dark") add("void");
    else add("bonk");
    anim(t, "flash", 320);
  }, delay || 0);
}
function arrowFx(u, target) {
  var from = u && spriteOf(u), a = (from || target).getBoundingClientRect(), b = target.getBoundingClientRect();
  var x0 = a.left + a.width / 2, y0 = a.top + a.height / 3, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
  var f = el("div", "fx arrow");
  f.style.left = "0"; f.style.top = "0";
  f.style.setProperty("--x0", x0 + "px"); f.style.setProperty("--y0", y0 + "px"); f.style.setProperty("--x1", x1 + "px"); f.style.setProperty("--y1", y1 + "px");
  f.style.setProperty("--r", Math.atan2(y1 - y0, x1 - x0) + "rad");
  $("battle").append(f); setTimeout(function () { f.remove(); }, 400);
}
function sparkle(t) {
  var e = spriteOf(t); if (!e) return;
  for (var i = 0; i < 5; i++) (function (i) { setTimeout(function () { var f = el("div", "fx spark", "+"); f.style.setProperty("--dx", (i - 2) * 14 + "px"); e.append(f); setTimeout(function () { f.remove(); }, 850); }, i * 90); })(i);
}
function auraFx(t, color) {
  var e = spriteOf(t); if (!e) return;
  var f = el("div", "fx aura"); f.style.setProperty("--c", color); e.append(f); setTimeout(function () { f.remove(); }, 850);
}
function shake() { $("battle").classList.remove("shake"); void $("battle").offsetWidth; $("battle").classList.add("shake"); }
function shatter(t) {
  var e = spriteOf(t); if (!e) return;
  for (var i = 0; i < 10; i++) {
    var s = el("div", "fx shard"), a = Math.random() * Math.PI * 2, r = 50 + Math.random() * 70;
    s.style.setProperty("--x", Math.cos(a) * r + "px"); s.style.setProperty("--y", Math.sin(a) * r + "px"); s.style.setProperty("--r", Math.random() * 720 + "deg");
    e.append(s); (function (s) { setTimeout(function () { s.remove(); }, 800); })(s);
  }
  var w = el("div", "fx breaktext", "BREAK!"); $("battle").append(w); setTimeout(function () { w.remove(); }, 950);
  $("battle").classList.remove("shake"); void $("battle").offsetWidth; $("battle").classList.add("shake");
}

// ---------- card sealing ----------
/** Lower HP, a better chance. A broken monster is easier; rare ones are harder. */
function sealChance(f, pow) {
  if ((pow || 1) >= 99) return 1; // the Master Seal Card
  var left = f.hp / f.mhp, c = .08 + .82 * Math.pow(1 - left, 1.6) + (f.broken > 0 ? .15 : 0);
  // v0.32c: a monster far above your level resists the seal: from 6 levels up the chance falls, down to a tenth at 20 up
  var gap = (f.lv || 1) - ((G.st && G.st.level) || 1), up = gap > 5 ? Math.max(.1, 1 - (gap - 5) * .06) : 1;
  return Math.max(.01, Math.min(.97, c * (pow || 1) * up * (f.v === 2 ? .45 : f.v === 1 ? .7 : 1) * (f.shiny ? .8 : 1)));
}
/** The seal cards you still have in this battle: [[id, count]], weakest first. */
function sealKinds() {
  var shop = gcat().shop, items = (G.st.hero.items || {});
  return Object.keys(shop).filter(function (id) { return shop[id].seal; }).sort(function (a, b) { return (+shop[a].seal) - (+shop[b].seal); })
    .map(function (id) { return [id, (items[id] || 0) - (B.used[id] || 0)]; }).filter(function (k) { return k[1] > 0; });
}
/** A benched adventurer takes the place of one in the fight. Uses your turn. */
function swapIn(out, inn) {
  var i = B.party.indexOf(out), j = B.bench.indexOf(inn); if (i < 0 || j < 0) return;
  B.party[i] = inn; B.bench[j] = out; B.queue = B.queue.filter(function (q) { return q !== out; });
  B.menu = null; B.swapOut = null;
  $("heroes").replaceChildren(); $("party").replaceChildren();
  blog(out.name + " steps back. " + inn.name + " joins the fight!");
  bdraw(); setTimeout(nextTurn, 800);
}
function sealTry(f) {
  B.menu = null;
  var sid = B.sealWith || "i_seal", pow = +gcat().shop[sid].seal || 1; B.sealWith = null;
  B.used[sid] = (B.used[sid] || 0) + 1;
  var e = spriteOf(f), card = el("div", "fx sealcard");
  if (e) e.append(card);
  blog(B.now.name + " throws a " + gcat().shop[sid].name + "…");
  bdraw();
  setTimeout(function () {
    card.remove();
    if (Math.random() < sealChance(f, pow)) {
      f.sealed = true; f.hp = 0; B.sealed.push(f.i);
      if (e) { var gl = el("div", "fx sealglow"); e.append(gl); setTimeout(function () { gl.remove(); }, 900); }
      blog(f.name + " was sealed into a card!");
    } else blog(f.name + " broke free!");
    bdraw(); setTimeout(nextTurn, 900);
  }, 900);
}
/** A sealed monster comes out of its card to fight with you. */
function callCard(cd) {
  B.called = true; B.menu = null;
  var u = petUnit(cd); u.pet = true; B.petIn = true;
  B.party.push(u); B.queue.push(u);
  blog(u.name + " leaps out of its card!");
  bdraw(); setTimeout(nextTurn, 800);
}

// The top-down characters (art.js) replace the hand-drawn hero.
if (window.artHeroTD) drawHero = artHeroTD;
