"use strict";
/* Dungeons you walk through: rooms of monsters, chests and traps over two floors, and a boss at the end.
   Found at real places on the adventure map (caves at parks, crypts at churches and cemeteries, ruins at old sites, grottos by the sea),
   or opened anywhere with a Dungeon Key. The phone (Hero.java "dungeon") keeps the run, pays chests and the treasure room. */
var DG = {on: false, run: null, grid: null, W: 30, H: 22, x: 0, y: 0, floor: 1, ents: [], fighting: null, hold: 0, busy: false, seenTrap: {}};
var DG_TILE = {
  floor: {cave: 0, crypt: 24, ruins: 48, sea: 49}, wall: {cave: 40, crypt: 14, ruins: 57, sea: 58},
  stairs: 18, chest: 89, open: 91, spikes: 41, portal: 32, torch: 29, door: 45};
var DG_NAME = {cave: "Cave", crypt: "Crypt", ruins: "Ruins", sea: "Sunken Grotto"};
var DG_PX = 16, DG_S = 3; // tile pixels, and how much bigger on screen

function dgRand(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- entering ----------
/** At a dungeon on the map (place: its key), or anywhere with a key. */
function dungeonStart(opt) {
  var r = gcall("dungeon", Object.assign({op: "start"}, opt));
  if (r.error) return toast(r.error);
  G.st = r; DG.run = r.dungeon; DG.floor = 1; DG.on = true; DG.fighting = null; DG.seenTrap = {};
  $("gpop").hidden = true; $("game").hidden = true; var dc = document.querySelector(".dexcard"); if (dc) dc.remove();
  dgOpen(); dgFloor(1);
}
function dgOpen() {
  var box = $("dungeon");
  if (!box) {
    box = el("div"); box.id = "dungeon";
    box.innerHTML = '<div id="dgview"><div id="dgworld"><canvas id="dgmap"></canvas></div></div>' +
      '<div id="dgtop"><b id="dgtitle"></b><span id="dghp"></span><button id="dgexit">Leave</button></div>' +
      '<div id="dgpad"><button data-d="0,-1" aria-label="Up">▲</button><button data-d="-1,0" aria-label="Left">◀</button><button data-d="1,0" aria-label="Right">▶</button><button data-d="0,1" aria-label="Down">▼</button></div>' +
      '<p id="dgmsg"></p>';
    document.body.append(box);
    [].forEach.call(box.querySelectorAll("#dgpad button"), function (b) {
      var d = b.dataset.d.split(",").map(Number);
      var go = function (e) { e.preventDefault(); dgStep(d[0], d[1]); clearInterval(DG.hold); DG.hold = setInterval(function () { dgStep(d[0], d[1]); }, 170); };
      var stop = function () { clearInterval(DG.hold); };
      b.addEventListener("pointerdown", go); b.addEventListener("pointerup", stop); b.addEventListener("pointerleave", stop); b.addEventListener("pointercancel", stop);
    });
    $("dgexit").onclick = function () {
      if (!this.dataset.sure) { this.dataset.sure = 1; this.textContent = "Tap again: leave (no treasure)"; return; }
      dgLeave();
    };
    document.addEventListener("keydown", function (e) { if (!DG.on) return; var k = {ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0]}[e.key]; if (k) { e.preventDefault(); dgStep(k[0], k[1]); } });
  }
  $("dgexit").dataset.sure = ""; $("dgexit").textContent = "Leave";
  box.hidden = false; box.className = DG.run.theme;
  try { Phone.fullscreen(true); } catch (e) {}
}
function dgLeave() {
  gcall("dungeon", {op: "leave"});
  DG.on = false; clearInterval(DG.hold);
  if ($("dungeon")) $("dungeon").hidden = true;
  try { Phone.fullscreen(false); } catch (e) {}
  gstate(); if (window.WD && WD.on) { worldLoad(true); hudDraw(); }
}

// ---------- a floor: rooms joined by corridors ----------
function dgFloor(n) {
  DG.floor = n;
  var rnd = dgRand(DG.run.seed + n * 7919), W = DG.W, H = DG.H, g = [], rooms = [];
  for (var y = 0; y < H; y++) { g.push([]); for (var x = 0; x < W; x++) g[y].push(1); } // 1 wall, 0 floor
  for (var t = 0; t < 60 && rooms.length < 7; t++) {
    var w = 4 + Math.floor(rnd() * 4), h = 4 + Math.floor(rnd() * 3), rx = 1 + Math.floor(rnd() * (W - w - 2)), ry = 1 + Math.floor(rnd() * (H - h - 2));
    if (rooms.some(function (q) { return rx < q.x + q.w + 1 && rx + w + 1 > q.x && ry < q.y + q.h + 1 && ry + h + 1 > q.y; })) continue;
    rooms.push({x: rx, y: ry, w: w, h: h, cx: rx + (w >> 1), cy: ry + (h >> 1)});
  }
  rooms.sort(function (a, b) { return a.cx - b.cx; }); // left to right, so the last room is far from the first
  rooms.forEach(function (q) { for (var y = q.y; y < q.y + q.h; y++) for (var x = q.x; x < q.x + q.w; x++) g[y][x] = 0; });
  for (var i = 1; i < rooms.length; i++) { // an L-shaped corridor to the room before
    var a = rooms[i - 1], b = rooms[i], x0 = a.cx, y0 = a.cy;
    while (x0 !== b.cx) { g[y0][x0] = 0; x0 += b.cx > x0 ? 1 : -1; }
    while (y0 !== b.cy) { g[y0][x0] = 0; y0 += b.cy > y0 ? 1 : -1; }
  }
  DG.grid = g; DG.rooms = rooms; DG.ents = [];
  var first = rooms[0], last = rooms[rooms.length - 1];
  DG.x = first.cx; DG.y = first.cy;
  var free = function (q) { for (var k = 0; k < 20; k++) { var x = q.x + Math.floor(rnd() * q.w), y = q.y + Math.floor(rnd() * q.h); if (!(x === DG.x && y === DG.y) && !dgEnt(x, y)) return [x, y]; } return null; };
  rooms.slice(1).forEach(function (q, k) {
    var isLast = q === last;
    if (!isLast || n === 1) { var m = free(q); if (m) DG.ents.push({t: "mon", x: m[0], y: m[1], id: dgPickMon(rnd)}); }
    if (!isLast && rnd() < .5) { var c = free(q); if (c) DG.ents.push({t: "chest", x: c[0], y: c[1], i: n * 20 + k}); }
    if (rnd() < .6) { var s = free(q); if (s) DG.ents.push({t: "trap", x: s[0], y: s[1]}); }
  });
  if (n === 1) DG.ents.push({t: "stairs", x: last.cx, y: last.cy});
  else DG.ents.push({t: "boss", x: last.cx, y: last.cy, id: dgPickMon(rnd, true)});
  var cv = $("dgmap"); cv.width = W * DG_PX; cv.height = H * DG_PX; cv.style.width = W * DG_PX * DG_S + "px"; cv.style.height = H * DG_PX * DG_S + "px";
  whenArt(function () { dgPaint(); dgDraw(); });
  dgMsg(n === 1 ? DG_NAME[DG.run.theme] + " · floor 1. Find the stairs down" : "Floor 2. The boss waits in the far room");
}
function dgPickMon(rnd, boss) {
  var area = {cave: "wild", crypt: "spirit", ruins: "town", sea: "sea"}[DG.run.theme], ms = gcat().monsters;
  var pool = Object.keys(ms).filter(function (k) { return ms[k].area === area && !ms[k].region && !ms[k].rare; });
  if (boss) return pool.sort(function (a, b) { return ms[b].hp - ms[a].hp; })[0];
  return pool[Math.floor(rnd() * pool.length)];
}
function dgEnt(x, y) { return DG.ents.filter(function (e) { return e.x === x && e.y === y && !e.gone; })[0]; }
/** The 3/4 view of Kenney's Tiny Dungeon sample: plain floors, solid rock outside the rooms with a stone rim along its edge,
    and brick only on the wall faces that look toward you. Each dungeon keeps its own colors. */
var DG_LOOK = {
  ruins: {floor: "", rock: "", face: 40},
  crypt: {floor: "rgba(40,44,70,.55)", rock: "rgba(30,20,50,.45)", face: 14},
  cave: {floor: "rgba(90,50,30,.45)", rock: "rgba(40,20,10,.35)", face: 57},
  sea: {floor: "rgba(40,110,170,.35)", rock: "rgba(10,40,80,.45)", face: 58}};
function dgPaint() {
  var g = $("dgmap").getContext("2d"), sh = ART.sheets.dungeon, th = DG.run.theme, lk = DG_LOOK[th] || DG_LOOK.ruins; if (!sh) return;
  var P = DG_PX, W = DG.W, H = DG.H, floor = function (x, y) { return x >= 0 && y >= 0 && x < W && y < H && DG.grid[y][x] === 0; };
  var tile = function (i, x, y) { g.drawImage(sh.canvas, (i % 12) * 16, Math.floor(i / 12) * 16, 16, 16, x * P, y * P, P, P); };
  var seed = function (x, y) { var n = (x * 73856093) ^ (y * 19349663) ^ DG.run.seed ^ DG.floor; return (n >>> 0) % 997; };
  g.imageSmoothingEnabled = false;
  // floors: plain sand, a stray pebble here and there
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    if (floor(x, y)) { var k = seed(x, y); tile(k % 13 === 0 ? 49 : k % 17 === 0 ? 51 : 48, x, y); }
    else tile(0, x, y);
  }
  if (lk.floor) { g.globalCompositeOperation = "source-atop"; } // tint below
  // colors per dungeon: floors and rock separately
  for (var y2 = 0; y2 < H; y2++) for (var x2 = 0; x2 < W; x2++) {
    var c = floor(x2, y2) ? lk.floor : lk.rock;
    if (c) { g.fillStyle = c; g.fillRect(x2 * P, y2 * P, P, P); }
  }
  g.globalCompositeOperation = "source-over";
  // wall faces: rock with floor just below it shows its brick face, with a banner or a carving now and then
  var deco = [29, 19, 7, 28];
  for (var y3 = 0; y3 < H; y3++) for (var x3 = 0; x3 < W; x3++) {
    if (floor(x3, y3) || !floor(x3, y3 + 1)) continue;
    tile(lk.face, x3, y3);
    var kk = seed(x3, y3);
    if (kk % 9 === 0 && floor(x3 - 1, y3 + 1) && floor(x3 + 1, y3 + 1)) tile(deco[kk % deco.length], x3, y3);
    g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x3 * P, (y3 + 1) * P, P, 3); // its shadow on the floor
  }
  // the stone rim where the rock meets the room
  var rim = "#a9b5c6", edge = "#2b2a3a", t = 3;
  for (var y4 = 0; y4 < H; y4++) for (var x4 = 0; x4 < W; x4++) {
    if (floor(x4, y4)) continue;
    var face = floor(x4, y4 + 1), px = x4 * P, py = y4 * P;
    var top = !face && floor(x4, y4 - 1), left = floor(x4 - 1, y4) && !face, right = floor(x4 + 1, y4) && !face;
    var above = !floor(x4, y4) && floor(x4, y4 + 2) && !floor(x4, y4 + 1); // the rock right above a wall face
    g.fillStyle = edge;
    if (top) g.fillRect(px, py, P, t + 1);
    if (left) g.fillRect(px, py, t + 1, P);
    if (right) g.fillRect(px + P - t - 1, py, t + 1, P);
    if (above) g.fillRect(px, py + P - t - 1, P, t + 1);
    g.fillStyle = rim;
    if (top) g.fillRect(px, py, P, t);
    if (left) g.fillRect(px, py, t, P);
    if (right) g.fillRect(px + P - t, py, t, P);
    if (above) g.fillRect(px, py + P - t, P, t);
  }
}

// ---------- drawing the things and you ----------
function dgDraw() {
  var w = $("dgworld"); if (!w) return;
  [].forEach.call(w.querySelectorAll(".dge"), function (e) { e.remove(); });
  var z = DG_PX * DG_S, put = function (node, x, y, cls) { var d = el("div", "dge " + (cls || "")); d.style.left = x * z + "px"; d.style.top = y * z + "px"; d.style.width = d.style.height = z + "px"; d.append(node); w.append(d); return d; };
  var tileCv = function (i) { var c = dgTileCv(i, 0); c.style.width = c.style.height = "100%"; return c; };
  DG.ents.forEach(function (e) {
    if (e.gone) return;
    if (e.t === "mon" || e.t === "boss") { var mc = monsterCanvas(e.id, e.t === "boss" ? 2 : 0); mc.style.cssText = "width:100%;height:100%;image-rendering:pixelated"; put(mc, e.x, e.y, e.t === "boss" ? "boss" : "mon"); }
    else if (e.t === "chest") put(tileCv(e.open ? DG_TILE.open : DG_TILE.chest), e.x, e.y);
    else if (e.t === "stairs") put(tileCv(DG_TILE.stairs), e.x, e.y, "stairs");
    else if (e.t === "portal") put(tileCv(DG_TILE.portal), e.x, e.y, "portal");
    else if (e.t === "trap" && e.seen) put(tileCv(DG_TILE.spikes), e.x, e.y);
  });
  var me = srwCanvas(srwOf(G.st.hero.look, G.st.hero.job), DG.face || "down", z, true); DG.meCv = me;
  me.style.width = z + "px"; me.style.height = "auto"; put(me, DG.x, DG.y, "dgme");
  // the view follows you
  var v = $("dgview"), vw = v.clientWidth || innerWidth, vh = v.clientHeight || innerHeight;
  w.style.transform = "translate(" + Math.round(vw / 2 - (DG.x + .5) * z) + "px," + Math.round(vh / 2 - (DG.y + .5) * z) + "px)";
  var cu = G.st.cur || {}, s = G.st.stats || {};
  $("dgtitle").textContent = DG_NAME[DG.run.theme] + " · Lv " + DG.run.lv + " · floor " + DG.floor;
  $("dghp").textContent = "HP " + (cu.hp != null ? cu.hp : s.hp) + "/" + s.hp;
}
function dgMsg(s) { var m = $("dgmsg"); m.textContent = s; m.classList.remove("show"); void m.offsetWidth; m.classList.add("show"); }

// ---------- moving and what you bump into ----------
function dgStep(dx, dy) {
  if (!DG.on || DG.busy || (window.B && !$("battle").hidden)) return;
  DG.face = dx > 0 ? "right" : dx < 0 ? "left" : dy > 0 ? "down" : "up";
  var nx = DG.x + dx, ny = DG.y + dy;
  if (nx < 0 || ny < 0 || nx >= DG.W || ny >= DG.H || DG.grid[ny][nx] === 1) { dgDraw(); return; }
  var e = dgEnt(nx, ny);
  if (e && (e.t === "mon" || e.t === "boss")) { clearInterval(DG.hold); return dgFight(e); }
  DG.x = nx; DG.y = ny;
  if (e && e.t === "chest" && !e.open) {
    var r = gcall("dungeon", {op: "chest", i: e.i}); e.open = true;
    if (!r.error) { G.st = r; var l = r.loot || {}; dgMsg("Chest: " + dgLoot(l)); if (typeof hudDraw === "function") hudDraw(); }
  } else if (e && e.t === "trap" && !e.seen) {
    e.seen = true; var t = gcall("dungeon", {op: "trap"});
    if (!t.error) { G.st = t; dgMsg("Spikes! −" + (t.hurt || 0) + " HP"); var dv = $("dungeon"); dv.classList.add("hurt"); setTimeout(function () { dv.classList.remove("hurt"); }, 300); }
  } else if (e && e.t === "stairs") { clearInterval(DG.hold); dgFloor(2); return; }
  else if (e && e.t === "portal") { clearInterval(DG.hold); return dgClear(); }
  dgDraw();
}
function dgLoot(l) {
  var shop = gcat().shop, d = Object.keys(l.drops || {}).map(function (k) { return shop[k] ? shop[k].name + (l.drops[k] > 1 ? " × " + l.drops[k] : "") : k; });
  return (l.coins ? l.coins + " Lumens" : "") + (d.length ? (l.coins ? ", " : "") + d.join(", ") : "");
}
function dgFight(e) {
  var r = gcall("encounter", {how: "dungeon", boss: e.t === "boss"});
  if (r.error) return toast(r.error);
  DG.fighting = e; G.st = r;
  battleStart(r.fight);
}
/** After a battle in the dungeon: a won fight clears the way; fainting carries you out. */
var _battleEndDg = battleEnd;
battleEnd = function (won, ran) {
  _battleEndDg(won, ran);
  if (!DG.on || !DG.fighting) return;
  var e = DG.fighting; DG.fighting = null;
  if (won) {
    e.gone = true;
    if (e.t === "boss") { DG.ents.push({t: "portal", x: e.x, y: e.y}); dgMsg("The boss falls! Step into the portal for the treasure"); }
  } else if (!ran) { setTimeout(function () { toast("You were carried out of the dungeon"); dgLeave(); }, 400); return; }
  setTimeout(dgDraw, 50);
};
function dgClear() {
  var r = gcall("dungeon", {op: "clear"});
  if (r.error) return toast(r.error);
  G.st = r;
  var box = el("div", "dexcard"), inner = el("div", "gcard");
  inner.append(el("h3", "", DG_NAME[DG.run.theme] + " cleared!"), el("p", "", "Treasure: " + dgLoot(r.loot || {})));
  var ok = btn("Back to the map", function () { box.remove(); dgLeave(); }); ok.className = "gbig"; inner.append(ok);
  box.append(inner); document.body.append(box);
}

// ---------- dungeons on the adventure map ----------
var DG_KIND = [[/^(park|garden|nature_reserve|forest|wood|campsite|playground|zoo)$/, "cave"], [/^(place_of_worship|religion|cemetery|grave_yard|memorial)$/, "crypt"],
  [/^(castle|ruins|monument|museum|historic|archaeological_site|attraction)$/, "ruins"], [/^(beach|harbor|harbour|marina|ferry_terminal)$/, "sea"]];
/** This week's dungeons near you: at most 2 within 2 km, at real places. */
function findDungeons(o) {
  if (!map || !map.places || !G.st) return [];
  var wk = G.st.week || "", out = [], seen = {};
  map.places().forEach(function (p) {
    var kind = null; DG_KIND.forEach(function (k) { if (!kind && (k[0].test(p.cls) || k[0].test(p.sub))) kind = k[1]; });
    if (!kind) return;
    var key = Math.round(p.lat * 2000) + ":" + Math.round(p.lon * 2000);
    if (seen[key] || hash(wk + key) % 4 !== 0) return; // a different set each week
    seen[key] = 1;
    var d = metresApart(o, p); if (d > 2000) return;
    out.push({id: "dun:" + key, key: key, theme: kind, name: p.name, lat: p.lat, lon: p.lon, d: d});
  });
  return out.sort(function (a, b) { return a.d - b.d; }).slice(0, 2);
}
function dgTileCv(i, px) {
  var c = document.createElement("canvas"); c.width = c.height = 16;
  whenArt(function () { var sh = ART.sheets.dungeon; if (sh) c.getContext("2d").drawImage(sh.canvas, (i % 12) * 16, Math.floor(i / 12) * 16, 16, 16, 0, 0, 16, 16); });
  c.style.cssText = "width:" + px + "px;height:" + px + "px;image-rendering:pixelated"; return c;
}
function dungeonIcon(theme) { return dgTileCv(DG_TILE.door, 38); }
function dungeonCard(dg) {
  var o = worldOrigin(), card = $("gpop"), box = $("gpopin"), d = o ? Math.round(metresApart(o, dg)) : 9999;
  box.replaceChildren();
  var row = el("div", "gprow"), t = el("span"), cv = dgTileCv(DG_TILE.door, 48);
  t.append(el("b", "", DG_NAME[dg.theme] + (dg.name ? " · " + dg.name : "")), el("small", "", d + " m away · two floors, chests, traps and a boss · changes each week"));
  row.append(cv, t); box.append(row);
  var go = btn(d <= 150 ? "Enter" : "Walk to the entrance (" + d + " m)", function () {
    if (d > 150) return toast("Walk within about 150 m");
    dungeonStart({theme: dg.theme, place: dg.key, lat: dg.lat, lon: dg.lon});
  }, true); go.className = "gbig"; box.append(go);
  var x = btn("Close", function () { card.hidden = true; }); x.className = "plain"; box.append(x);
  card.hidden = false;
}
