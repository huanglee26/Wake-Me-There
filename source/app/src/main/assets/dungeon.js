"use strict";
/* Dungeons you walk through: rooms of monsters, chests and traps over two floors, and a boss at the end.
   Found at real places on the adventure map (caves at parks, crypts at churches and cemeteries, ruins at old sites, grottos by the sea),
   or opened anywhere with a Dungeon Key. The phone (Hero.java "dungeon") keeps the run, pays chests and the treasure room. */
var DG = {on: false, run: null, grid: null, W: 38, H: 28, x: 0, y: 0, floor: 1, ents: [], fighting: null, hold: 0, busy: false, seenTrap: {}};
var DG_TILE = {
  floor: {cave: 0, crypt: 24, ruins: 48, sea: 49}, wall: {cave: 40, crypt: 14, ruins: 57, sea: 58},
  stairs: 18, chest: 89, open: 91, spikes: 41, portal: 32, torch: 29, door: 45};
var DG_NAME = {cave: "Cave", crypt: "Crypt", ruins: "Ruins", sea: "Sunken Grotto"};
/** v0.56: the run's own name (24 themes come from the phone's server); rarity colours. */
function dgName() { return (DG.run && (DG.run.tname || dgName())) || "Dungeon"; }
var DG_RAR_CLS = ["common", "uncommon", "rare", "epic", "legendary"];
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
    // v0.52: you walk freely with a stick (like the adventure map); light and darkness on top of the floor
    box.innerHTML = '<div id="dgview"><div id="dgworld"><canvas id="dgmap"></canvas></div><canvas id="dglight"></canvas></div><canvas id="dgmini" width="132" height="96"></canvas>' +
      '<div id="dgtop"><b id="dgtitle"></b><span id="dghp"></span><button id="dgexit">Leave</button></div>' +
      '<div id="dgjoy"><div class="jbase"><div class="jknob"></div></div></div><button id="dgdash" aria-label="Dash"><span>Dash</span></button>' +
      '<p id="dgmsg"></p>';
    document.body.append(box);
    var base = box.querySelector("#dgjoy .jbase"), knob = base.firstChild, pid = null;
    var at = function (e) {
      var r = base.getBoundingClientRect(), R = r.width / 2, x = e.clientX - r.left - R, y = e.clientY - r.top - R, d = Math.hypot(x, y);
      if (d > R) { x = x / d * R; y = y / d * R; }
      knob.style.transform = "translate(" + x + "px," + y + "px)"; DG.stick = {x: x / R, y: y / R};
    };
    var end = function () { pid = null; DG.stick = null; knob.style.transform = ""; };
    base.addEventListener("pointerdown", function (e) { e.preventDefault(); pid = e.pointerId; try { base.setPointerCapture(pid); } catch (x) {} at(e); });
    base.addEventListener("pointermove", function (e) { if (pid === e.pointerId) at(e); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (ev) { base.addEventListener(ev, end); });
    var dash = box.querySelector("#dgdash");
    dash.addEventListener("pointerdown", function (e) { e.preventDefault(); DG.dash = true; dash.classList.add("on"); });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { dash.addEventListener(ev, function () { DG.dash = false; dash.classList.remove("on"); }); });
    $("dgexit").onclick = function () {
      if (!this.dataset.sure) { this.dataset.sure = 1; this.textContent = "Leave?"; dgMsg("Tap again to leave. Treasure is lost"); var b0 = this; setTimeout(function () { if (b0.dataset.sure) { b0.dataset.sure = ""; b0.textContent = "Leave"; } }, 4000); return; }
      dgLeave();
    };
    var keys = {};
    var kv = function () { var x = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), y = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0); DG.keys = x || y ? {x: x, y: y} : null; };
    document.addEventListener("keydown", function (e) { if (!DG.on || !/^Arrow/.test(e.key)) return; e.preventDefault(); keys[e.key] = 1; kv(); });
    document.addEventListener("keyup", function (e) { if (/^Arrow/.test(e.key)) { delete keys[e.key]; kv(); } });
  }
  $("dgexit").dataset.sure = ""; $("dgexit").textContent = "Leave";
  box.hidden = false; box.className = DG.run.theme;
  try { Phone.fullscreen(true); } catch (e) {}
  dgLoop();
}
function dgLeave() {
  gcall("dungeon", {op: "leave"});
  DG.on = false; clearInterval(DG.hold);
  if ($("dungeon")) $("dungeon").hidden = true;
  try { Phone.fullscreen(false); } catch (e) {}
  gstate(); if (window.WD && WD.on) { worldLoad(true); hudDraw(); }
}

// ---------- a floor: rooms joined by corridors ----------
// v0.54: short runs: three floors of up to 8 rooms. Rooms have a purpose: a fight, a pack, a puzzle, a spring, a shrine,
// a merchant, a trap hall or a treasure room; side rooms hide a vault (behind a locked door) or a secret (behind a cracked wall).
var DG_FLOORS = 3;
function dgFloor(n) {
  DG.floor = n;
  DG_FLOORS = DG.run.floors || 3; DG.W = Math.round((DG.run.w || 38) * 1.55); DG.H = Math.round((DG.run.h || 28) * 1.5); // v0.62: roomier floors for the bigger rooms // v0.56: rarer dungeons are bigger and deeper
  var RAR = DG.run.rar || 0;
  var rnd = dgRand(DG.run.seed + n * 7919), W = DG.W, H = DG.H, g = [], rooms = [];
  for (var y = 0; y < H; y++) { g.push([]); for (var x = 0; x < W; x++) g[y].push(1); } // 1 wall, 0 floor
  for (var t = 0; t < 400 && rooms.length < (DG.run.rooms || 8); t++) {
    var w = 8 + Math.floor(rnd() * 6), h = 6 + Math.floor(rnd() * 4), // v0.62: bigger rooms (were 5-9 by 4-6)
        rx = 2 + Math.floor(rnd() * (W - w - 4)), ry = 2 + Math.floor(rnd() * (H - h - 4));
    if (rooms.some(function (q) { return rx < q.x + q.w + 2 && rx + w + 2 > q.x && ry < q.y + q.h + 2 && ry + h + 2 > q.y; })) continue;
    rooms.push({x: rx, y: ry, w: w, h: h, cx: rx + (w >> 1), cy: ry + (h >> 1)});
  }
  rooms.sort(function (a, b) { return a.cx - b.cx; }); // left to right, so the last room is far from the first
  rooms.forEach(function (q) { for (var y = q.y; y < q.y + q.h; y++) for (var x = q.x; x < q.x + q.w; x++) g[y][x] = 0; });
  for (var i = 1; i < rooms.length + Math.floor(rooms.length / 4); i++) { // an L-shaped corridor to the room before, and a loop or two
    var a = i < rooms.length ? rooms[i - 1] : rooms[Math.floor(rnd() * (rooms.length - 2))], b = i < rooms.length ? rooms[i] : rooms[Math.min(rooms.length - 1, rooms.indexOf(a) + 2)], x0 = a.cx, y0 = a.cy;
    while (x0 !== b.cx) { g[y0][x0] = 0; x0 += b.cx > x0 ? 1 : -1; }
    while (y0 !== b.cy) { g[y0][x0] = 0; y0 += b.cy > y0 ? 1 : -1; }
  }
  DG.grid = g; DG.rooms = rooms; DG.ents = []; DG.block = {}; DG.keysHeld = 0; // keys open doors on their own floor only
  var first = rooms[0], last = rooms[rooms.length - 1];
  DG.x = first.cx; DG.y = first.cy;
  var free = function (q, edge) { for (var k = 0; k < 30; k++) { var x = q.x + 1 + Math.floor(rnd() * Math.max(1, q.w - 2)), y = q.y + 1 + Math.floor(rnd() * Math.max(1, q.h - 2)); if (!(x === DG.x && y === DG.y) && !dgEnt(x, y)) return [x, y]; } return null; };
  var put = function (e) { DG.ents.push(e); return e; };
  var cid = n * 25; // chest ids: unique per floor (the phone opens each once)
  // the rooms between the first and the last get a purpose
  var mid = rooms.slice(1, -1), kinds = ["fight", "fight"];
  if (n >= 2) kinds.push("pack");
  for (var ex = 0; ex < RAR; ex++) kinds.push(ex % 2 ? "pack" : "fight"); // more monsters in rarer dungeons
  if (rnd() < .6) kinds.push("spring");
  if (rnd() < .5) kinds.push("puzzle");
  if (rnd() < .45) kinds.push("shrine");
  if (n === 2 || (n === 1 && rnd() < .3)) kinds.push("merchant");
  while (kinds.length < mid.length) { var pk = ["fight", "treasure", "traps"][Math.floor(rnd() * 3)]; if (pk === "traps" && kinds.indexOf("traps") >= 0) pk = rnd() < .6 ? "fight" : "treasure"; kinds.push(pk); } // at most one trap hall a floor
  for (var s1 = kinds.length - 1; s1 > 0; s1--) { var j = Math.floor(rnd() * (s1 + 1)), tmp = kinds[s1]; kinds[s1] = kinds[j]; kinds[j] = tmp; }
  var TRAP = {cave: ["spike", "gas"], crypt: ["spike", "dart"], ruins: ["dart", "spike"], sea: ["gas", "spike"]}[DG.run.base || DG.run.theme] || ["spike"];
  var trap = function (x, y) { return put({t: "trap", x: x, y: y, kind: TRAP[Math.floor(rnd() * TRAP.length)], per: 2.2 + rnd() * 1.2, ph: rnd() * 3}); };
  mid.forEach(function (q, k) {
    var kind = kinds[k] || "fight"; q.kind = kind; var c = [q.cx, q.cy], p;
    if (kind === "fight") { p = free(q); if (p) put({t: "mon", x: p[0], y: p[1], id: dgPickMon(rnd)}); if (RAR >= 2 && rnd() < .5) { p = free(q); if (p) put({t: "mon", x: p[0], y: p[1], id: dgPickMon(rnd)}); } if (rnd() < .4 + RAR * .1) { p = free(q); if (p) put({t: "chest", x: p[0], y: p[1], i: cid++}); } }
    else if (kind === "pack") { var gid = "p" + n + k; for (var m = 0; m < 3 + (RAR >> 1); m++) { p = free(q); if (p) put({t: "mon", x: p[0], y: p[1], id: dgPickMon(rnd), pack: gid}); } p = free(q); if (p) put({t: "chest", x: p[0], y: p[1], i: cid++, rich: true}); }
    else if (kind === "spring") put({t: "spring", x: c[0], y: c[1]});
    else if (kind === "shrine") put({t: "shrine", x: c[0], y: c[1]});
    else if (kind === "merchant") put({t: "merchant", x: c[0], y: c[1]});
    else if (kind === "puzzle") { // step on every plate to open the chest
      var pid = "z" + n + k; put({t: "chest", x: c[0], y: c[1], i: cid++, rich: true, locked: pid});
      [[q.x + 1, q.y + 1], [q.x + q.w - 2, q.y + 1], [q.x + (q.w >> 1), q.y + q.h - 2]].forEach(function (pp) { if (!dgEnt(pp[0], pp[1])) put({t: "plate", x: pp[0], y: pp[1], grp: pid}); });
    }
    else if (kind === "treasure") { put({t: "chest", x: c[0], y: c[1], i: cid++}); for (var tt = 0; tt < 2; tt++) { p = free(q); if (p) trap(p[0], p[1]); } }
    else if (kind === "traps") { for (var t2 = 0; t2 < 4; t2++) { p = free(q); if (p) trap(p[0], p[1]); } p = free(q); if (p) put({t: "chest", x: p[0], y: p[1], i: cid++}); }
  });
  // side rooms off the main path: a vault behind a locked door (its key lies on this floor) and sometimes a secret room
  var side = function (kind) {
    for (var tr = 0; tr < 80; tr++) {
      var q = rooms[1 + Math.floor(rnd() * Math.max(1, rooms.length - 2))], sw = 6, sh2 = 4, dir = Math.floor(rnd() * 4), gap = 2;
      var x1, y1, dx, dy, doorX, doorY;
      if (dir === 0) { x1 = q.x + Math.floor(rnd() * Math.max(1, q.w - sw)); y1 = q.y - gap - sh2; doorX = x1 + 1 + Math.floor(rnd() * 2); doorY = q.y - 1; dx = 0; dy = -1; }
      else if (dir === 1) { x1 = q.x + Math.floor(rnd() * Math.max(1, q.w - sw)); y1 = q.y + q.h + gap; doorX = x1 + 1 + Math.floor(rnd() * 2); doorY = q.y + q.h; dx = 0; dy = 1; }
      else if (dir === 2) { x1 = q.x - gap - sw; y1 = q.y + Math.floor(rnd() * Math.max(1, q.h - sh2)); doorX = q.x - 1; doorY = y1 + 1; dx = -1; dy = 0; }
      else { x1 = q.x + q.w + gap; y1 = q.y + Math.floor(rnd() * Math.max(1, q.h - sh2)); doorX = q.x + q.w; doorY = y1 + 1; dx = 1; dy = 0; }
      if (x1 < 1 || y1 < 1 || x1 + sw >= W - 1 || y1 + sh2 >= H - 1) continue;
      var clear = true; for (var yy = y1 - 1; yy <= y1 + sh2 && clear; yy++) for (var xx = x1 - 1; xx <= x1 + sw && clear; xx++) if (g[yy][xx] === 0) clear = false;
      var cx2 = doorX, cy2 = doorY; for (var st = 0; st < gap && clear; st++) { if (g[cy2][cx2] === 0) clear = false; cx2 += dx; cy2 += dy; }
      if (!clear) continue;
      for (var yy2 = y1; yy2 < y1 + sh2; yy2++) for (var xx2 = x1; xx2 < x1 + sw; xx2++) g[yy2][xx2] = 0;
      cx2 = doorX; cy2 = doorY; for (var st2 = 0; st2 < gap; st2++) { g[cy2][cx2] = 0; cx2 += dx; cy2 += dy; }
      var sr = {x: x1, y: y1, w: sw, h: sh2, cx: x1 + 3, cy: y1 + 2, kind: kind, side: true}; rooms.push(sr);
      put({t: kind === "vault" ? "door" : "crack", x: doorX, y: doorY}); DG.block[doorX + "," + doorY] = 1;
      put({t: "chest", x: sr.cx, y: sr.cy, i: cid++, rich: true});
      if (kind === "vault") { put({t: "chest", x: sr.cx - 1, y: sr.cy, i: cid++, rich: true}); }
      return true;
    }
    return false;
  };
  for (var xv = 0; xv < (RAR >> 1); xv++) if (rnd() < .6) side("secret"); // rarer dungeons hide more treasure
  if (rnd() < .65 && side("vault")) { var kr = mid.filter(function (q) { return q.kind === "fight" || q.kind === "traps" || q.kind === "pack"; }); var kq = kr.length ? kr[Math.floor(rnd() * kr.length)] : mid[0]; var kp = kq && free(kq); if (kp) put({t: "key", x: kp[0], y: kp[1]}); }
  if (rnd() < .45) side("secret");
  if (n < DG_FLOORS) put({t: "stairs", x: last.cx, y: last.cy});
  else { put({t: "boss", x: last.cx, y: last.cy, id: dgPickMon(rnd, true)}); last.kind = "boss"; }
  // you and the monsters stand anywhere (tile + fraction); monsters roam their room and give chase when they see you
  DG.fx = DG.x + .5; DG.fy = DG.y + .5; DG.seen = {}; DG.seenT = {}; DG.lastTile = DG.x + "," + DG.y;
  DG.ents.forEach(function (e) {
    e.fx = e.x + .5; e.fy = e.y + .5;
    if (e.t === "mon" || e.t === "boss") { var q = rooms.filter(function (r) { return e.x >= r.x && e.x < r.x + r.w && e.y >= r.y && e.y < r.y + r.h; })[0]; e.room = q; e.wx = e.fx; e.wy = e.fy; e.calm = 0; }
  });
  DG.torches = [];
  rooms.forEach(function (q) { for (var x = q.x + 1; x < q.x + q.w - 1; x += 3) if (q.y > 0 && g[q.y - 1][x] === 1) DG.torches.push({x: x + .5, y: q.y - .15, k: rnd() * 6}); });
  var cv = $("dgmap"); cv.width = W * DG_PX; cv.height = H * DG_PX; cv.style.width = W * DG_PX * DG_S + "px"; cv.style.height = H * DG_PX * DG_S + "px";
  whenArt(function () { dgPaint(); dgDraw(); });
  dgMsg(n === 1 ? dgName() + " · Floor 1 of " + DG_FLOORS + " · Seek the stairs down" : n < DG_FLOORS ? "Floor " + n + " of " + DG_FLOORS + " · Seek the stairs down" : "Floor " + n + " · The boss awaits in the deepest room");
}
function dgPickMon(rnd, boss) {
  var ms = gcat().monsters;
  if (boss && DG.run.bossId && ms[DG.run.bossId]) return DG.run.bossId;
  var own = (DG.run.mons || []).filter(function (k) { return ms[k]; }); if (own.length) return own[Math.floor(rnd() * own.length)];
  var area = {cave: "wild", crypt: "spirit", ruins: "town", sea: "sea"}[DG.run.base || DG.run.theme];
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
  var z = DG_PX * DG_S, put = function (node, e, cls) { var d = el("div", "dge " + (cls || "")); d._e = e; d.style.width = d.style.height = z + "px"; d.append(node); w.append(d); dgPlace(d); return d; };
  var tileCv = function (i) { var c = dgTileCv(i, 0); c.style.width = c.style.height = "100%"; return c; };
  DG.ents.forEach(function (e) {
    if (e.gone) return;
    if (e.t === "mon" || e.t === "boss") {
      var mc = (window.pixCanvas && window.MON_PIX && MON_PIX[e.id]) ? mapSprite(e.id, e.t === "boss" ? 2 : 0) : monsterCanvas(e.id, e.t === "boss" ? 2 : 0);
      mc.style.cssText = "width:100%;height:100%;image-rendering:pixelated"; var d = put(mc, e, e.t === "boss" ? "boss" : "mon"); d.append(el("i", "dgalert", "!"));
    }
    else if (e.t === "chest") put(tileCv(e.open ? DG_TILE.open : DG_TILE.chest), e);
    else if (e.t === "stairs") put(tileCv(DG_TILE.stairs), e, "stairs");
    else if (e.t === "portal") put(tileCv(DG_TILE.portal), e, "portal");
    else if (e.t === "trap" && e.seen) put(tileCv(DG_TILE.spikes), e);
  });
  var me = srwCanvas(srwOf(G.st.hero.look, G.st.hero.job), DG.face || "down", z * 1.15, true); DG.meCv = me;
  me.style.width = Math.round(z * .92) + "px"; me.style.height = Math.round(z * 1.15) + "px";
  var md = put(me, {me: true}, "dgme");
  dgCam();
  var cu = G.st.cur || {}, s = G.st.stats || {};
  $("dgtitle").textContent = dgName() + " · Lv " + DG.run.lv + " · Floor " + DG.floor;
  $("dghp").textContent = "HP " + (cu.hp != null ? cu.hp : s.hp) + "/" + s.hp;
}
/** v0.52: where a thing stands on screen (entities and you can be between tiles). */
function dgPlace(d) {
  var e = d._e, z = DG_PX * DG_S; if (!e) return;
  var fx = e.me ? DG.fx : e.fx != null ? e.fx : e.x + .5, fy = e.me ? DG.fy : e.fy != null ? e.fy : e.y + .5;
  d.style.transform = "translate(" + Math.round((fx - .5) * z) + "px," + Math.round((fy - .5) * z - (e.me ? z * .15 : 0)) + "px)";
  d.style.zIndex = Math.round(fy * 10);
}
/** v0.78: the dungeon view's size, read at most once a second (and after a resize). Reading clientWidth every frame
    made the browser lay the whole page out again on each frame, and battles stuttered more the longer they ran. */
var DG_VIEW = {at: 0, w: 0, h: 0};
function dgViewWH() {
  var now = Date.now();
  if (!DG_VIEW.w || now - DG_VIEW.at > 1000) { var v = $("dgview"); DG_VIEW.at = now; DG_VIEW.w = (v && v.clientWidth) || innerWidth; DG_VIEW.h = (v && v.clientHeight) || innerHeight; }
  return DG_VIEW;
}
addEventListener("resize", function () { DG_VIEW.at = 0; });
function dgCam() {
  var w = $("dgworld"), v = $("dgview"); if (!w || !v) return;
  var z = DG_PX * DG_S, vs = dgViewWH(), vw = vs.w, vh = vs.h;
  DG.camX = Math.round(vw / 2 - DG.fx * z); DG.camY = Math.round(vh / 2 - DG.fy * z);
  w.style.transform = "translate(" + DG.camX + "px," + DG.camY + "px)";
}
function dgMsg(s) { var m = $("dgmsg"); m.textContent = s; rtReplay(m, "show"); }

// ---------- v0.52: walking freely, monsters that roam and chase, torchlight ----------
function dgLoop() {
  if (DG.loopOn) return; DG.loopOn = true; var last = performance.now();
  var tick = function (now) {
    if (!DG.on) { DG.loopOn = false; return; }
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    try { dgTick(dt, now); } catch (e) { console.error("dungeon", e); }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function dgFree(x, y) { var tx = Math.floor(x), ty = Math.floor(y); return tx >= 0 && ty >= 0 && tx < DG.W && ty < DG.H && DG.grid[ty][tx] === 0 && !(DG.block && DG.block[tx + "," + ty]); } // v0.54: tall props and closed doors block
function dgFreeR(x, y, r) { return dgFree(x - r, y - r) && dgFree(x + r, y - r) && dgFree(x - r, y + r) && dgFree(x + r, y + r); }
function dgPaused() { return !!(DG.busy || DG.fighting || (window.B && $("battle") && !$("battle").hidden) || ($("rtb") && !$("rtb").hidden) || document.querySelector(".dexcard")); }
function dgSight(e) { var n = Math.ceil(Math.hypot(DG.fx - e.fx, DG.fy - e.fy) / .3); for (var k = 1; k < n; k++) if (!dgFree(e.fx + (DG.fx - e.fx) * k / n, e.fy + (DG.fy - e.fy) * k / n)) return false; return true; }
/** Crossing into a new tile runs the tile rules (chests, traps, stairs, the guardian, monsters standing there). */
function dgTiles() {
  var tx = Math.floor(DG.fx), ty = Math.floor(DG.fy);
  if (tx === DG.x && ty === DG.y) return;
  var dx = Math.sign(tx - DG.x), dy = Math.sign(ty - DG.y), g0 = DG.grid;
  if (dx) dgStep(dx, 0);
  if (dy && DG.grid === g0 && DG.x === tx && !dgPaused()) dgStep(0, dy);
  if (DG.grid === g0) { DG.x = tx; DG.y = ty; } // never left behind the free position, even when a rule stopped the step (a new floor sets its own)
}
function dgTick(dt, now) {
  if (!DG.grid) return;
  var paused = dgPaused(), v = DG.stick || DG.keys;
  if (!paused && v) {
    var len = Math.hypot(v.x, v.y);
    if (len > .15) {
      if (len > 1) { v = {x: v.x / len, y: v.y / len}; }
      var sp = (DG.dash ? 5.6 : 3.4) * dt, r = .27, nx = DG.fx + v.x * sp, ny = DG.fy + v.y * sp;
      if (dgFreeR(nx, DG.fy, r)) DG.fx = nx;
      if (dgFreeR(DG.fx, ny, r)) DG.fy = ny;
      var f = Math.abs(v.x) > Math.abs(v.y) ? (v.x > 0 ? "right" : "left") : (v.y > 0 ? "down" : "up");
      if (DG.meCv) { if (f !== DG.face) { DG.face = f; DG.meCv._d = SRW_DIR[f]; srwDraw(DG.meCv); } srwWalk(DG.meCv, 160); }
      dgTiles();
    }
  }
  (DG.rooms || []).forEach(function (q, i) { if (DG.fx >= q.x - .5 && DG.fx < q.x + q.w + .5 && DG.fy >= q.y - .5 && DG.fy < q.y + q.h + .5) DG.seen[i] = 1; });
  // the monsters
  DG.ents.forEach(function (e) {
    if (e.gone || (e.t !== "mon" && e.t !== "boss") || paused) return;
    var d = Math.hypot(e.fx - DG.fx, e.fy - DG.fy);
    e.chase = now > (e.calm || 0) && d < (e.t === "boss" ? 3 : 3.8) && dgSight(e);
    var tx, ty, spd;
    if (e.chase) { tx = DG.fx; ty = DG.fy; spd = e.t === "boss" ? 1.5 : 2.2; }
    else if (e.t === "boss") { tx = e.wx; ty = e.wy; spd = .6; }
    else {
      if (!e.wt || now > e.wt || Math.hypot(e.wx - e.fx, e.wy - e.fy) < .1) {
        var q = e.room; if (q) { e.wx = q.x + .5 + Math.random() * Math.max(0, q.w - 1); e.wy = q.y + .5 + Math.random() * Math.max(0, q.h - 1); }
        e.wt = now + 2200 + Math.random() * 2600;
      }
      tx = e.wx; ty = e.wy; spd = .75;
    }
    var dx = tx - e.fx, dy = ty - e.fy, l = Math.hypot(dx, dy);
    if (l > .05) {
      var m = Math.min(l, spd * dt), mx = e.fx + dx / l * m, my = e.fy + dy / l * m;
      if (dgFreeR(mx, e.fy, .3)) e.fx = mx;
      if (dgFreeR(e.fx, my, .3)) e.fy = my;
      if (Math.abs(dx) > .02) e.flip = dx < 0;
    }
    e.x = Math.floor(e.fx); e.y = Math.floor(e.fy);
    if (d < .78 && now > (e.calm || 0)) { e.chase = false; dgFight(e); paused = true; }
  });
  [].forEach.call(document.querySelectorAll("#dgworld .dge"), function (d) {
    dgPlace(d);
    var e = d._e; if (e && (e.t === "mon" || e.t === "boss")) { d.classList.toggle("chase", !!e.chase); d.classList.toggle("flip", !!e.flip); }
  });
  dgCam(); dgLight(now);
  if (!DG.miniAt || now - DG.miniAt > 200) { DG.miniAt = now; dgMini(); }
}
/** v0.52: the corner map: the ground you have seen, you, and the stairs or portal once found. */
function dgMini() {
  var cv = $("dgmini"); if (!cv || !DG.grid) return;
  var g = cv.getContext("2d"), k = 3, px = Math.floor(DG.fx), py = Math.floor(DG.fy);
  for (var y = py - 3; y <= py + 3; y++) for (var x = px - 3; x <= px + 3; x++) DG.seenT[x + "," + y] = 1;
  (DG.rooms || []).forEach(function (q, i) { if (DG.seen[i]) for (var yy = q.y - 1; yy <= q.y + q.h; yy++) for (var xx = q.x - 1; xx <= q.x + q.w; xx++) DG.seenT[xx + "," + yy] = 1; });
  cv.width = DG.W * k; cv.height = DG.H * k;
  g.fillStyle = "rgba(20,12,8,.72)"; g.fillRect(0, 0, cv.width, cv.height);
  for (var y2 = 0; y2 < DG.H; y2++) for (var x2 = 0; x2 < DG.W; x2++) if (DG.grid[y2][x2] === 0 && DG.seenT[x2 + "," + y2]) { g.fillStyle = "#d9c39a"; g.fillRect(x2 * k, y2 * k, k, k); }
  DG.ents.forEach(function (e) {
    if (e.gone || !DG.seenT[e.x + "," + e.y]) return;
    var c = {stairs: "#ffd23f", portal: "#8ec8ff", chest: e.open ? null : "#e08a2a", boss: "#ff4a3a", godaltar: "#8ec8ff", guardian: "#ff4a3a"}[e.t]; if (!c) return;
    g.fillStyle = c; g.fillRect(e.x * k - 1, e.y * k - 1, k + 2, k + 2);
  });
  g.fillStyle = "#fff"; g.beginPath(); g.arc(DG.fx * k, DG.fy * k, 3, 0, 7); g.fill(); g.strokeStyle = "#2f2218"; g.lineWidth = 1; g.stroke();
}
var DG_DARK = {cave: "rgba(10,6,4,.93)", crypt: "rgba(6,6,16,.95)", ruins: "rgba(10,8,6,.9)", sea: "rgba(2,10,20,.92)"};
var DG_GLOW = {cave: "255,150,70", crypt: "150,170,255", ruins: "255,170,90", sea: "120,210,255"};
function dgLight(now) {
  var cv = $("dglight"), v = $("dgview"); if (!cv || !v || !DG.run) return;
  var vs = dgViewWH(), W = vs.w, H = vs.h, dpr = Math.min(2, window.devicePixelRatio || 1);
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + "px"; cv.style.height = H + "px"; }
  var g = cv.getContext("2d"), z = DG_PX * DG_S, th = DG.run.theme, cx = DG.camX, cy = DG.camY;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H);
  g.fillStyle = DG_DARK[th] || DG_DARK.cave; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "destination-out";
  var hole = function (x, y, r, a) { var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(0,0,0," + a + ")"); gr.addColorStop(.5, "rgba(0,0,0," + a * .8 + ")"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  // rooms you have been in stay dimly lit
  (DG.rooms || []).forEach(function (q, i) { if (!DG.seen[i]) return; g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(cx + (q.x - .6) * z, cy + (q.y - 1.6) * z, (q.w + 1.2) * z, (q.h + 2.2) * z); });
  var fl = 1 + Math.sin(now / 170) * .03 + Math.sin(now / 53) * .015;
  hole(cx + DG.fx * z, cy + DG.fy * z, z * 4.4 * fl, 1);
  var lit = (DG.torches || []).filter(function (t) { var x = cx + t.x * z, y = cy + t.y * z; return x > -z * 4 && x < W + z * 4 && y > -z * 4 && y < H + z * 4; });
  lit.forEach(function (t) { hole(cx + t.x * z, cy + (t.y + .6) * z, z * 2.6 * (1 + Math.sin(now / 110 + t.k) * .05), .9); });
  (DG.ents || []).forEach(function (e) { if (!e.gone && (e.t === "portal" || e.t === "stairs" || e.t === "godaltar")) hole(cx + (e.fx || e.x + .5) * z, cy + (e.fy || e.y + .5) * z, z * 1.8, .8); });
  // warm (or cold) glow of the flames
  g.globalCompositeOperation = "source-over";
  var col = DG_GLOW[th] || DG_GLOW.cave;
  lit.forEach(function (t) {
    var x = cx + t.x * z, y = cy + (t.y + .4) * z, r = z * 2.2 * (1 + Math.sin(now / 90 + t.k) * .06), gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(" + col + ",.22)"); gr.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  });
}
/** v0.52: a richer floor: worn stones that differ a little, soft shadows where floor meets wall, torches on the walls. */
var _dgPaint0 = dgPaint;
dgPaint = function () {
  _dgPaint0();
  var cv = $("dgmap"), g = cv && cv.getContext("2d"), sh = ART.sheets.dungeon; if (!g || !DG.grid) return;
  var P = DG_PX, W = DG.W, H = DG.H, floor = function (x, y) { return x >= 0 && y >= 0 && x < W && y < H && DG.grid[y][x] === 0; };
  var sd = function (x, y) { var n = (x * 73856093) ^ (y * 19349663) ^ DG.run.seed ^ (DG.floor * 83492791); return ((n >>> 0) % 1000) / 1000; };
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    if (!floor(x, y)) continue;
    var k = sd(x, y);
    g.fillStyle = k < .5 ? "rgba(0,0,0," + (k * .16).toFixed(3) + ")" : "rgba(255,240,220," + ((k - .5) * .08).toFixed(3) + ")"; g.fillRect(x * P, y * P, P, P);
    g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(x * P, y * P + P - 1, P, 1); g.fillRect(x * P + P - 1, y * P, 1, P); // stone seams
    if (k > .93) { g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x * P + 4, y * P + 6, 5, 1); g.fillRect(x * P + 8, y * P + 7, 1, 3); } // a crack
    // shadows along walls
    var sh2 = function (cond, fx, fy, fw, fh, a) { if (cond) { g.fillStyle = "rgba(0,0,0," + a + ")"; g.fillRect(fx, fy, fw, fh); } };
    sh2(!floor(x - 1, y), x * P, y * P, 4, P, .22); sh2(!floor(x + 1, y), x * P + P - 3, y * P, 3, P, .16);
    sh2(!floor(x, y - 1), x * P, y * P, P, 5, .18); sh2(!floor(x, y + 1), x * P, y * P + P - 2, P, 2, .2);
  }
  if (sh) (DG.torches || []).forEach(function (t) { var tx = Math.floor(t.x), ty = Math.floor(t.y); if (!floor(tx, ty) && floor(tx, ty + 1)) g.drawImage(sh.canvas, (DG_TILE.torch % 12) * 16, Math.floor(DG_TILE.torch / 12) * 16, 16, 16, tx * P, ty * P, P, P); });
};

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
    if (!r.error) { G.st = r; var l = r.loot || {}; dgMsg("Found " + dgLoot(l) + "!"); if (typeof hudDraw === "function") hudDraw(); }
  } else if (e && e.t === "trap" && !e.seen) {
    e.seen = true; var t = gcall("dungeon", {op: "trap"});
    if (!t.error) { G.st = t; dgMsg("A spike trap! −" + (t.hurt || 0) + " HP"); var dv = $("dungeon"); dv.classList.add("hurt"); setTimeout(function () { dv.classList.remove("hurt"); }, 300); }
  } else if (e && e.t === "stairs") { clearInterval(DG.hold); dgFloor(2); return; }
  else if (e && e.t === "portal") { clearInterval(DG.hold); return dgClear(); }
  dgDraw();
}
function dgLoot(l) {
  var shop = gcat().shop, d = Object.keys(l.drops || {}).map(function (k) { return shop[k] ? shop[k].name + (l.drops[k] > 1 ? " × " + l.drops[k] : "") : k; });
  return (l.coins ? l.coins + " Lumens" : "") + (d.length ? (l.coins ? ", " : "") + d.join(", ") : "");
}
function dgFight(e) {
  if (DG.fighting) return;
  var r = gcall("encounter", {how: "dungeon", boss: e.t === "boss", rt: true}); // v0.52: more monsters, in waves, for the real-time battle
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
    if (e.t === "boss") { DG.ents.push({t: "portal", x: e.x, y: e.y}); dgMsg("The boss is vanquished! Enter the portal to claim the treasure"); }
  } else if (!ran) { setTimeout(function () { toast("Your party was carried out of the dungeon"); dgLeave(); }, 400); return; }
  else { e.calm = performance.now() + 4500; var dx = e.fx - DG.fx, dy = e.fy - DG.fy, l = Math.hypot(dx, dy) || 1; [1.6, 1.2, .8].some(function (k) { var nx = e.fx + dx / l * k, ny = e.fy + dy / l * k; if (dgFreeR(nx, ny, .3)) { e.fx = nx; e.fy = ny; return true; } }); } // v0.52: fled from: it backs off a little
  setTimeout(dgDraw, 50);
};
function dgClear() {
  var r = gcall("dungeon", {op: "clear"});
  if (r.error) return toast(r.error);
  G.st = r;
  var box = el("div", "dexcard"), inner = el("div", "gcard");
  var rl = r.loot || {}; inner.append(el("h3", "", dgName() + " cleared!"), el("p", "dgrar " + DG_RAR_CLS[rl.rar || 0], (rl.rarName || "Common") + " dungeon"), el("p", "", "Treasure: " + dgLoot(rl)));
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
  var seen = gcall("dungeon", {op: "seen", place: dg.key}), rr = seen && seen.rarity >= 0 ? seen : null;
  var row = el("div", "gprow"), t = el("span"), cv = dgTileCv(DG_TILE.door, 48);
  t.append(el("b", "", "Unknown Dungeon" + (dg.name ? " · " + dg.name : "")), el("small", "", d + " m away · what waits below is unknown · changes each week"));
  row.append(cv, t); box.append(row);
  var rline = el("p", "dgrar " + (rr ? DG_RAR_CLS[rr.rarity] : "unknown"), rr ? "Rarity: " + rr.rarName : "Rarity: unknown"); box.append(rline);
  var lenses = (G.st && G.st.hero && G.st.hero.items && G.st.hero.items.i_dlens) || 0;
  if (!rr) {
    var ins = btn(lenses ? "Inspect with a Dungeon Lens (" + lenses + ")" : "Inspect (needs a Dungeon Lens)", function () {
      var q = gcall("dungeon", {op: "inspect", place: dg.key}); if (q.error) return toast(q.error);
      G.st = q; dungeonCard(dg);
    }); ins.className = "dglens"; ins.disabled = !lenses; box.append(ins);
  }
  var go = btn(d <= 150 ? "Enter" : "Walk to the entrance (" + d + " m)", function () {
    if (d > 150) return toast("Walk within about 150 m");
    dungeonStart({place: dg.key, lat: dg.lat, lon: dg.lon, rarName: rr && rr.rarName, rar: rr ? rr.rarity : -1});
  }, true); go.className = "gbig"; box.append(go);
  var x = btn("Close", function () { card.hidden = true; }); x.className = "plain"; box.append(x);
  card.hidden = false;
}
