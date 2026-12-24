"use strict";
/* v0.54: each dungeon has its own look. Floors, walls and rock are painted per theme, rooms get props (some tall ones block
   the way), and the air moves: drips and dust in caves, wisps in crypts, golden motes in ruins, bubbles in the grotto.
   Battles in a dungeon use the same ground. */

var DGA = {
  cave: {floor: ["#6b4a32", "#634430", "#73503a"], fleck: "#4f3524", hi: "#86624a", rock: "#24170f", rim: "#8a6a4a", edge: "#1a100a",
    wall: "rock", wallA: "#5a4636", wallB: "#47372a", wallLine: "#2a1e15", accent: "#4f7a3a", parts: "drip"},
  crypt: {floor: ["#3e4256", "#383c50", "#44485e"], fleck: "#2c3042", hi: "#565b74", rock: "#121019", rim: "#8a90a8", edge: "#0c0a12",
    wall: "brick", wallA: "#575d72", wallB: "#454a5e", wallLine: "#22242f", accent: "#cfd6e6", parts: "wisp"},
  ruins: {floor: ["#c9a46a", "#c09a60", "#d1ad74"], fleck: "#a8834e", hi: "#e0c28c", rock: "#3a2a1c", rim: "#c9b08a", edge: "#22180f",
    wall: "block", wallA: "#b49a72", wallB: "#9d845e", wallLine: "#5e4a30", accent: "#5f8a3c", parts: "mote"},
  sea: {floor: ["#3a5a66", "#36545f", "#40626e"], fleck: "#2a4650", hi: "#5a8290", rock: "#081a26", rim: "#6aa8c0", edge: "#04101a",
    wall: "brick", wallA: "#4a6a7a", wallB: "#3c5a6a", wallLine: "#1a2e38", accent: "#e8857a", parts: "bubble"}};

function dgaRnd(x, y, k) { var n = (x * 73856093) ^ (y * 19349663) ^ ((DG.run ? DG.run.seed : 1) + (k || 0) * 83492791) ^ (DG.floor * 2654435761); n = (n ^ (n >>> 13)) * 1274126177; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }

// ---------- painting the floor and walls ----------
function dgaFloorTile(g, x, y, P, A, th) {
  th = A.pat || th;
  var r = dgaRnd(x, y, 1), px = x * P, py = y * P;
  g.fillStyle = A.floor[Math.floor(r * 3)]; g.fillRect(px, py, P, P);
  if (th === "crypt") { // slate slabs: two per tile, with seams and the odd crack
    g.fillStyle = A.fleck; g.fillRect(px, py + P - 1, P, 1); g.fillRect(px + (y % 2 ? 0 : P / 2), py, 1, P);
    if (r > .86) { g.fillStyle = "#24273a"; g.fillRect(px + 4, py + 5, 6, 1); g.fillRect(px + 9, py + 6, 1, 4); }
  } else if (th === "ruins") { // worn sandstone tiles
    g.fillStyle = A.fleck; g.fillRect(px, py + P - 1, P, 1); g.fillRect(px + P - 1, py, 1, P);
    g.fillStyle = A.hi; g.fillRect(px, py, P - 1, 1);
    if (r > .9) { g.fillStyle = "#8f6e40"; g.fillRect(px + 3, py + 8, 7, 1); }
  } else if (th === "sea") { // wet stone with small puddles
    g.fillStyle = A.fleck; g.fillRect(px + Math.floor(r * 10), py + Math.floor(dgaRnd(x, y, 2) * 12), 3, 2);
    if (r > .8) { g.fillStyle = "rgba(120,200,230,.35)"; g.beginPath(); g.ellipse(px + 8, py + 9, 5, 2.5, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(px + 6, py + 8, 2, 1); }
  } else { // cave: packed earth and pebbles
    for (var i = 0; i < 3; i++) { var a = dgaRnd(x, y, 3 + i); g.fillStyle = i ? A.fleck : A.hi; g.fillRect(px + Math.floor(a * 14), py + Math.floor(dgaRnd(x, y, 7 + i) * 14), 2, 2); }
    if (r > .88) { g.fillStyle = "rgba(79,122,58,.55)"; g.fillRect(px + 2, py + 3, 6, 3); g.fillRect(px + 4, py + 2, 3, 1); }
  }
}
function dgaWallFace(g, x, y, P, A, th) {
  th = A.pat || th;
  var px = x * P, py = y * P, r = dgaRnd(x, y, 4);
  g.fillStyle = A.wallA; g.fillRect(px, py, P, P);
  if (A.wall === "rock") { // rough rock with cracks and moss
    g.fillStyle = A.wallB; g.fillRect(px, py + 9, P, 7); g.fillRect(px + Math.floor(r * 8), py + 2, 6, 5);
    g.fillStyle = A.wallLine; g.fillRect(px + 3, py + 7, 5, 1); g.fillRect(px + 10, py + 4, 1, 5); g.fillRect(px, py + P - 1, P, 1);
    if (r > .6) { g.fillStyle = A.accent; g.fillRect(px + 1, py, 5, 2); g.fillRect(px + 2, py + 2, 2, 2); }
  } else if (A.wall === "block") { // big sandstone blocks
    g.fillStyle = A.wallLine; g.fillRect(px, py + 7, P, 1); g.fillRect(px, py + P - 1, P, 1); g.fillRect(px + (x % 2 ? 4 : 11), py, 1, 7); g.fillRect(px + (x % 2 ? 11 : 4), py + 8, 1, 7);
    g.fillStyle = "rgba(255,240,210,.25)"; g.fillRect(px, py, P, 1);
    if (r > .7) { g.fillStyle = A.accent; g.fillRect(px + 2, py, 2, 6); g.fillRect(px + 3, py + 5, 3, 2); g.fillRect(px + 5, py + 6, 1, 4); } // vines
  } else { // brick
    g.fillStyle = A.wallLine; for (var row = 0; row < 4; row++) { g.fillRect(px, py + row * 4 + 3, P, 1); g.fillRect(px + ((row + x) % 2 ? 3 : 11), py + row * 4, 1, 3); }
    g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(px, py, P, 1);
    if (th === "sea" && r > .65) { g.fillStyle = A.accent; g.fillRect(px + 2, py + 11, 3, 3); g.fillStyle = "#f2c06a"; g.fillRect(px + 10, py + 12, 2, 2); } // coral and barnacles
    if (th === "crypt" && r > .82) { g.fillStyle = "rgba(220,225,235,.45)"; g.fillRect(px, py, 4, 1); g.fillRect(px, py, 1, 4); g.fillRect(px + 1, py + 1, 2, 1); } // cobweb
  }
  g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(px, (y + 1) * P, P, 3); // its shadow on the floor
}

// ---------- props ----------
var DGA_PROPS = {
  cave: [["stalag", 1, 3], ["rubble", 0, 3], ["mush", 0, 2], ["moss", 0, 2], ["puddle", 0, 1]],
  crypt: [["grave", 1, 3], ["coffin", 1, 2], ["candles", 0, 3], ["bones", 0, 3], ["urn", 1, 1]],
  ruins: [["pillar", 1, 2], ["statue", 1, 1], ["shelf", 1, 1], ["rubble", 0, 3], ["pot", 0, 2], ["vine", 0, 2]],
  sea: [["coral", 0, 3], ["shell", 0, 3], ["kelp", 0, 2], ["barrel", 1, 2], ["puddle", 0, 2]]};
var DGA_SHEET = {grave: 65, coffin: 54, shelf: 63, urn: 64}; // sheet tiles with clear backgrounds; the rest is drawn here
// v0.56: twenty more dungeons, each painted on one of the four base patterns (pat) with its own colours and air
(function () {
  var T = function (pat, floor, fleck, hi, rock, rim, edge, wall, wallA, wallB, wallLine, accent, parts, cold) { return {pat: pat, floor: floor, fleck: fleck, hi: hi, rock: rock, rim: rim, edge: edge, wall: wall, wallA: wallA, wallB: wallB, wallLine: wallLine, accent: accent, parts: parts, cold: !!cold}; };
  Object.assign(DGA, {
    forge: T("cave", ["#4a2a22", "#44261e", "#522e24"], "#2e1712", "#7a3a22", "#120806", "#c2541e", "#0a0403", "rock", "#3e2620", "#2e1b16", "#1a0d0a", "#ff6a1e", "ember"),
    tomb: T("ruins", ["#d9b877", "#d0ae6c", "#e2c283"], "#b3904f", "#efd59c", "#3e2c18", "#d9c08e", "#24190d", "block", "#c4a46e", "#a88a58", "#6a5232", "#3a8fb0", "mote"),
    frost: T("cave", ["#a9c4d6", "#a0bccf", "#b3cde0"], "#7f9fb6", "#d6e8f4", "#1c2a38", "#e4f2fc", "#0f1822", "rock", "#8aa8bf", "#7392aa", "#3e5568", "#ffffff", "snow", true),
    jungle: T("ruins", ["#7a8a52", "#72824c", "#82925a"], "#5a6a3a", "#9aaa6a", "#1e2a12", "#a4b07a", "#121a0a", "block", "#8a8a5e", "#74744c", "#3e3e26", "#3f9a3a", "leaf"),
    bog: T("cave", ["#4a5236", "#444c30", "#50583c"], "#33391f", "#66704a", "#141a0c", "#7a8a52", "#0c1006", "rock", "#3e4630", "#2f3622", "#1a1e10", "#8ab83a", "spore"),
    crystal: T("cave", ["#3e3a5e", "#383458", "#444064"], "#2a2744", "#5e58a0", "#110f20", "#9ae6ff", "#08071a", "rock", "#4a4672", "#3a3760", "#1c1a34", "#7af0ff", "star", true),
    fungal: T("cave", ["#4e3e52", "#48384c", "#544458"], "#36293a", "#6e5874", "#160f18", "#c07ad8", "#0e0810", "rock", "#4a3a4e", "#3a2c3e", "#1e1420", "#d86ab0", "spore"),
    clock: T("crypt", ["#5a524a", "#544c44", "#605850"], "#3e3832", "#7a7066", "#18140f", "#d8a64a", "#0e0b08", "brick", "#6a5e50", "#564c40", "#2a241e", "#e0b04a", "mote"),
    manor: T("crypt", ["#5a3a3a", "#543434", "#604040"], "#3e2424", "#7a5050", "#140a0c", "#b89aa0", "#0c0608", "brick", "#5e4448", "#4a3438", "#24181a", "#d8c0c8", "wisp", true),
    bones: T("crypt", ["#5e584e", "#585248", "#645e54"], "#403a32", "#7e776a", "#15120e", "#e0d6c0", "#0c0a07", "brick", "#6a6254", "#565044", "#2a2620", "#f0e8d2", "wisp", true),
    sky: T("ruins", ["#d6dce6", "#ccd4e0", "#e0e6ee"], "#a8b2c2", "#f2f6fa", "#3a5a8a", "#ffffff", "#24406a", "block", "#c2cad8", "#a8b2c4", "#6a7690", "#ffd23f", "star"),
    abyss: T("sea", ["#1e2e46", "#1a2a40", "#22344c"], "#121e30", "#2e4a6e", "#03060e", "#3a7ab8", "#010308", "brick", "#24385a", "#1c2c48", "#0c1424", "#6af0d8", "bubble", true),
    coral: T("sea", ["#4a8a96", "#44828e", "#52929e"], "#33707a", "#6ab0bc", "#0a2a36", "#9ae0e8", "#061a22", "brick", "#5a9aa6", "#488a96", "#22545e", "#ff8a7a", "bubble", true),
    wreck: T("ruins", ["#6a5038", "#624a32", "#72583e"], "#4a3622", "#8a6a4a", "#140e08", "#a88a62", "#0a0704", "block", "#5e4630", "#4a3624", "#2a1e12", "#4aa0a8", "bubble", true),
    shadow: T("crypt", ["#2a2236", "#261e32", "#2e263a"], "#1a1424", "#40345a", "#08050e", "#8a6ad8", "#040208", "brick", "#342a46", "#282036", "#120c1c", "#b08aff", "wisp", true),
    fey: T("ruins", ["#7aa86a", "#72a062", "#82b072"], "#5a8a4a", "#9ac88a", "#1a3a1e", "#f0c0e8", "#0e2412", "block", "#8ab07a", "#749a64", "#3e5a36", "#ff9ae0", "star"),
    warren: T("cave", ["#5e4a2e", "#58442a", "#645034"], "#42321c", "#7e6642", "#1a120a", "#9a7a4a", "#100a05", "rock", "#54422c", "#423220", "#221810", "#8aa03a", "drip"),
    lair: T("cave", ["#523a2a", "#4c3426", "#58402e"], "#36241a", "#76523a", "#140a06", "#e0a03a", "#0a0503", "rock", "#4a3426", "#38261c", "#1e140e", "#ffc23a", "ember"),
    sanctum: T("ruins", ["#e6dcc0", "#ded4b6", "#eee4ca"], "#c2b48e", "#fff6dc", "#5a4a2a", "#ffe08a", "#3a2e16", "block", "#d8ccaa", "#c2b48e", "#86764e", "#ffd23f", "star"),
    sewer: T("crypt", ["#4a4e40", "#44483a", "#505446"], "#30342a", "#666a58", "#101208", "#7a8a5a", "#080a04", "brick", "#4e5244", "#3e4236", "#1e2018", "#9ac03a", "drip")});
  DGA_PROPS.forge = [["rubble", 0, 3], ["stalag", 1, 2], ["barrel", 1, 1]]; DGA_PROPS.tomb = [["pillar", 1, 2], ["statue", 1, 1], ["urn", 1, 2], ["pot", 0, 3]];
  DGA_PROPS.frost = [["stalag", 1, 3], ["rubble", 0, 2], ["puddle", 0, 2]]; DGA_PROPS.jungle = [["vine", 0, 4], ["pillar", 1, 2], ["moss", 0, 3], ["statue", 1, 1]];
  DGA_PROPS.bog = [["mush", 0, 3], ["moss", 0, 3], ["puddle", 0, 3], ["bones", 0, 1]]; DGA_PROPS.crystal = [["stalag", 1, 3], ["rubble", 0, 2]];
  DGA_PROPS.fungal = [["mush", 0, 5], ["moss", 0, 2], ["stalag", 1, 1]]; DGA_PROPS.clock = [["shelf", 1, 2], ["barrel", 1, 2], ["rubble", 0, 2], ["urn", 1, 1]];
  DGA_PROPS.manor = [["shelf", 1, 2], ["candles", 0, 3], ["coffin", 1, 1], ["urn", 1, 1]]; DGA_PROPS.bones = [["bones", 0, 4], ["grave", 1, 2], ["coffin", 1, 2], ["candles", 0, 2]];
  DGA_PROPS.sky = [["pillar", 1, 3], ["statue", 1, 1], ["pot", 0, 2]]; DGA_PROPS.abyss = [["kelp", 0, 3], ["shell", 0, 2], ["coral", 0, 2]];
  DGA_PROPS.coral = [["coral", 0, 4], ["shell", 0, 3], ["kelp", 0, 2]]; DGA_PROPS.wreck = [["barrel", 1, 3], ["shell", 0, 2], ["kelp", 0, 2], ["rubble", 0, 2]];
  DGA_PROPS.shadow = [["candles", 0, 2], ["grave", 1, 2], ["bones", 0, 2], ["urn", 1, 1]]; DGA_PROPS.fey = [["vine", 0, 3], ["mush", 0, 3], ["moss", 0, 3], ["statue", 1, 1]];
  DGA_PROPS.warren = [["rubble", 0, 3], ["barrel", 1, 2], ["bones", 0, 2], ["pot", 0, 2]]; DGA_PROPS.lair = [["bones", 0, 3], ["rubble", 0, 3], ["stalag", 1, 2]];
  DGA_PROPS.sanctum = [["pillar", 1, 3], ["statue", 1, 2], ["candles", 0, 2], ["pot", 0, 1]]; DGA_PROPS.sewer = [["puddle", 0, 4], ["barrel", 1, 2], ["rubble", 0, 2], ["bones", 0, 1]];
})();

/** Props for this floor, placed after the rooms and things. Tall props (second value 1) stand by the walls and block the way. */
function dgaProps() {
  var th = DG.run.theme, list = DGA_PROPS[th] || DGA_PROPS.cave, out = [], taken = {};
  DG.block = DG.block || {}; // doors and cracked walls are already in it (dgFloor starts it fresh)
  DG.ents.forEach(function (e) { for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) taken[(e.x + dx) + "," + (e.y + dy)] = 1; });
  taken[DG.x + "," + DG.y] = 1;
  var fl = function (x, y) { return x >= 0 && y >= 0 && x < DG.W && y < DG.H && DG.grid[y][x] === 0; };
  (DG.rooms || []).forEach(function (q, ri) {
    var n = Math.max(2, Math.round(q.w * q.h / 9)), tries = 0;
    while (n > 0 && tries++ < 40) {
      var x = q.x + Math.floor(dgaRnd(ri, tries, 11) * q.w), y = q.y + Math.floor(dgaRnd(ri, tries, 12) * q.h), key = x + "," + y;
      if (taken[key]) continue;
      var pick = list[Math.floor(dgaRnd(x, y, 13) * list.length)], tall = pick[1] === 1;
      if (tall) { // only against a wall, never in a doorway (every neighbour outside the room must be rock)
        var edge = x === q.x || x === q.x + q.w - 1 || y === q.y || y === q.y + q.h - 1; if (!edge) continue;
        var door = false; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var ox = x + d[0], oy = y + d[1]; if ((ox < q.x || ox >= q.x + q.w || oy < q.y || oy >= q.y + q.h) && fl(ox, oy)) door = true; });
        if (door) continue;
        DG.block[key] = 1;
      }
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) taken[(x + dx) + "," + (y + dy)] = 1;
      out.push({k: pick[0], x: x, y: y}); n--;
    }
  });
  DG.props = out;
}
function dgaDrawProp(g, p, P, sh) {
  var px = p.x * P, py = p.y * P, k = p.k, tile = function (i, ox, oy) { g.drawImage(sh.canvas, (i % 12) * 16, Math.floor(i / 12) * 16, 16, 16, px + (ox || 0), py + (oy || 0), P, P); };
  if (DGA_SHEET[k] != null && sh) { g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(px + 8, py + 14, 6, 2, 0, 0, 7); g.fill(); tile(DGA_SHEET[k]); if (k === "shelf") tile(75, 0, 0); return; }
  if (k === "rubble") { [[3, 9, 4, 3], [8, 11, 5, 3], [10, 6, 3, 3], [5, 5, 3, 2]].forEach(function (b) { g.fillStyle = "#2a2622"; g.fillRect(px + b[0] - 1, py + b[1] - 1, b[2] + 2, b[3] + 2); g.fillStyle = "#8a8378"; g.fillRect(px + b[0], py + b[1], b[2], b[3]); g.fillStyle = "#b0a99c"; g.fillRect(px + b[0], py + b[1], b[2], 1); }); return; }
  if (k === "pillar") { g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(px + 2, py + 13, 12, 3); g.fillStyle = "#5e4a30"; g.fillRect(px + 3, py - 7, 10, 21); g.fillStyle = "#cdb48a"; g.fillRect(px + 4, py - 6, 8, 19); g.fillStyle = "#a88f66"; g.fillRect(px + 9, py - 6, 3, 19); g.fillStyle = "#e6d2ac"; g.fillRect(px + 2, py - 8, 12, 3); g.fillRect(px + 2, py + 11, 12, 3); return; }
  if (k === "statue") { g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(px + 2, py + 13, 12, 3); g.fillStyle = "#4a3e30"; g.fillRect(px + 3, py + 9, 10, 6); g.fillStyle = "#9d9384"; g.fillRect(px + 4, py + 10, 8, 4); g.fillRect(px + 6, py - 4, 4, 14); g.fillRect(px + 5, py - 7, 6, 4); g.fillStyle = "#7a7062"; g.fillRect(px + 9, py - 4, 1, 14); g.fillStyle = "#5f8a3c"; g.fillRect(px + 5, py + 6, 2, 3); return; }
  if (k === "barrel") { g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(px + 3, py + 13, 10, 3); g.fillStyle = "#3a2414"; g.fillRect(px + 3, py + 2, 10, 13); g.fillStyle = "#8a5a32"; g.fillRect(px + 4, py + 3, 8, 11); g.fillStyle = "#a8743f"; g.fillRect(px + 5, py + 3, 2, 11); g.fillStyle = "#5a5a60"; g.fillRect(px + 3, py + 5, 10, 1); g.fillRect(px + 3, py + 11, 10, 1); return; }
  if (k === "stalag") { g.fillStyle = "#2a1e15"; g.beginPath(); g.moveTo(px + 3, py + 15); g.lineTo(px + 8, py + 1); g.lineTo(px + 13, py + 15); g.fill(); g.fillStyle = "#7a6048"; g.beginPath(); g.moveTo(px + 4, py + 14); g.lineTo(px + 8, py + 3); g.lineTo(px + 8, py + 14); g.fill(); g.fillStyle = "#5a4636"; g.beginPath(); g.moveTo(px + 8, py + 3); g.lineTo(px + 12, py + 14); g.lineTo(px + 8, py + 14); g.fill(); }
  else if (k === "mush") { [[4, 9, "#7ad7c6"], [10, 11, "#a8f0e0"]].forEach(function (m) { g.fillStyle = "#e9e2d0"; g.fillRect(px + m[0], py + m[1], 2, 4); g.fillStyle = m[2]; g.fillRect(px + m[0] - 2, py + m[1] - 2, 6, 3); }); }
  else if (k === "moss") { g.fillStyle = "rgba(79,122,58,.7)"; g.fillRect(px + 1, py + 6, 11, 5); g.fillRect(px + 4, py + 4, 7, 9); }
  else if (k === "puddle") { g.fillStyle = "rgba(90,150,190,.45)"; g.beginPath(); g.ellipse(px + 8, py + 9, 7, 4, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(px + 4, py + 7, 3, 1); }
  else if (k === "candles") { [[4, 8], [9, 6], [12, 10]].forEach(function (c) { g.fillStyle = "#e9e2d0"; g.fillRect(px + c[0], py + c[1], 2, 5); g.fillStyle = "#ffcf5a"; g.fillRect(px + c[0], py + c[1] - 2, 2, 2); }); }
  else if (k === "bones") { g.fillStyle = "#e6e0cf"; g.fillRect(px + 3, py + 9, 9, 2); g.fillRect(px + 2, py + 8, 2, 4); g.fillRect(px + 11, py + 8, 2, 4); g.fillRect(px + 6, py + 4, 4, 3); g.fillStyle = "#2a2430"; g.fillRect(px + 7, py + 5, 1, 1); g.fillRect(px + 9, py + 5, 1, 1); }
  else if (k === "pot") { g.fillStyle = "#8a4a2a"; g.fillRect(px + 4, py + 7, 8, 7); g.fillRect(px + 6, py + 5, 4, 2); g.fillStyle = "#b36a3a"; g.fillRect(px + 5, py + 8, 2, 4); }
  else if (k === "vine") { g.fillStyle = "#5f8a3c"; g.fillRect(px + 2, py + 2, 2, 12); g.fillRect(px + 4, py + 6, 3, 2); g.fillRect(px + 9, py + 4, 2, 9); g.fillRect(px + 11, py + 9, 3, 2); }
  else if (k === "coral") { g.fillStyle = "#e8857a"; g.fillRect(px + 7, py + 4, 2, 10); g.fillRect(px + 4, py + 6, 2, 5); g.fillRect(px + 10, py + 5, 2, 6); g.fillRect(px + 4, py + 10, 8, 2); g.fillStyle = "#f5b0a0"; g.fillRect(px + 7, py + 4, 1, 2); }
  else if (k === "shell") { g.fillStyle = "#f2d9b0"; g.beginPath(); g.arc(px + 8, py + 10, 4, Math.PI, 0); g.fill(); g.fillStyle = "#c9a878"; g.fillRect(px + 6, py + 7, 1, 3); g.fillRect(px + 9, py + 7, 1, 3); }
  else if (k === "kelp") { g.fillStyle = "#3f8a5a"; g.fillRect(px + 5, py + 2, 2, 12); g.fillRect(px + 9, py + 5, 2, 9); g.fillStyle = "#5fb07a"; g.fillRect(px + 4, py + 5, 1, 3); g.fillRect(px + 11, py + 8, 1, 3); }
}

/** A wall torch: an iron bracket and a flame (cold blue in the crypt and the grotto). */
function dgaTorch(g, px, py, th) {
  var cold = th === "crypt" || th === "sea" || (DGA[th] && DGA[th].cold), f1 = cold ? "#8ec8ff" : "#ffb02e", f2 = cold ? "#e6f4ff" : "#fff1a0", f0 = cold ? "#3d6ad8" : "#e0501c";
  g.fillStyle = "#1a1410"; g.fillRect(px + 6, py + 9, 4, 6); g.fillRect(px + 4, py + 8, 8, 2);
  g.fillStyle = "#6b5a48"; g.fillRect(px + 7, py + 10, 2, 4);
  g.fillStyle = f0; g.fillRect(px + 5, py + 4, 6, 4); g.fillStyle = f1; g.fillRect(px + 6, py + 2, 4, 5); g.fillStyle = f2; g.fillRect(px + 7, py + 4, 2, 3);
}
// ---------- the new painter ----------
dgPaint = function () {
  var cv = $("dgmap"), g = cv && cv.getContext("2d"), sh = ART.sheets && ART.sheets.dungeon, th = DG.run.theme, A = DGA[th] || DGA.cave; if (!g || !DG.grid) return;
  var P = DG_PX, W = DG.W, H = DG.H, fl = function (x, y) { return x >= 0 && y >= 0 && x < W && y < H && DG.grid[y][x] === 0; };
  g.imageSmoothingEnabled = false;
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    if (fl(x, y)) dgaFloorTile(g, x, y, P, A, th);
    else { g.fillStyle = A.rock; g.fillRect(x * P, y * P, P, P); if (dgaRnd(x, y, 5) > .9) { g.fillStyle = "rgba(255,255,255,.04)"; g.fillRect(x * P + 3, y * P + 4, 4, 3); } }
  }
  // soft shadows where floor meets rock
  for (var y1 = 0; y1 < H; y1++) for (var x1 = 0; x1 < W; x1++) {
    if (!fl(x1, y1)) continue; var px = x1 * P, py = y1 * P;
    g.fillStyle = "rgba(0,0,0,.22)"; if (!fl(x1 - 1, y1)) g.fillRect(px, py, 3, P); if (!fl(x1 + 1, y1)) g.fillRect(px + P - 3, py, 3, P); if (!fl(x1, y1 + 1)) g.fillRect(px, py + P - 2, P, 2);
  }
  for (var y3 = 0; y3 < H; y3++) for (var x3 = 0; x3 < W; x3++) if (!fl(x3, y3) && fl(x3, y3 + 1)) dgaWallFace(g, x3, y3, P, A, th);
  // the rim where the rock meets the room
  for (var y4 = 0; y4 < H; y4++) for (var x4 = 0; x4 < W; x4++) {
    if (fl(x4, y4)) continue;
    var face = fl(x4, y4 + 1), px4 = x4 * P, py4 = y4 * P, t = 2;
    var top = !face && fl(x4, y4 - 1), left = fl(x4 - 1, y4) && !face, right = fl(x4 + 1, y4) && !face, above = fl(x4, y4 + 2) && !fl(x4, y4 + 1);
    g.fillStyle = A.edge; if (top) g.fillRect(px4, py4, P, t + 1); if (left) g.fillRect(px4, py4, t + 1, P); if (right) g.fillRect(px4 + P - t - 1, py4, t + 1, P); if (above) g.fillRect(px4, py4 + P - t - 1, P, t + 1);
    g.fillStyle = A.rim; if (top) g.fillRect(px4, py4, P, t); if (left) g.fillRect(px4, py4, t, P); if (right) g.fillRect(px4 + P - t, py4, t, P); if (above) g.fillRect(px4, py4 + P - t, P, t);
  }
  // torches on the wall faces, then the props
  (DG.torches || []).forEach(function (q) { var tx = Math.floor(q.x), ty = Math.floor(q.y); if (!fl(tx, ty) && fl(tx, ty + 1)) dgaTorch(g, tx * P, ty * P, th); });
  (DG.props || []).slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (p) { dgaDrawProp(g, p, P, sh); });
};
// props are chosen when a floor is built
(function () {
  var _floor = dgFloor;
  dgFloor = function () { var r = _floor.apply(this, arguments); try { dgaProps(); dgPaint(); } catch (e) { console.error("props", e); } return r; };
})();

// ---------- the air moves ----------
var DGA_DARK = {cave: "rgba(10,6,4,.9)", crypt: "rgba(6,5,14,.93)", ruins: "rgba(14,10,6,.86)", sea: "rgba(2,10,20,.9)"};
(function () {
  if (typeof DG_DARK === "object") Object.assign(DG_DARK, DGA_DARK);
  var _light = dgLight;
  dgLight = function (now) {
    _light.apply(this, arguments);
    var cv = $("dglight"), v = $("dgview"); if (!cv || !v || !DG.run || (window.M3 && M3.calm)) return;
    var g = cv.getContext("2d"), W = v.clientWidth || innerWidth, H = v.clientHeight || innerHeight, th = DG.run.theme, A = DGA[th] || DGA.cave;
    if (!DG.parts || DG.partsTh !== th) { DG.partsTh = th; DG.parts = []; for (var i = 0; i < 34; i++) DG.parts.push({x: Math.random() * W, y: Math.random() * H, v: .3 + Math.random() * .7, ph: Math.random() * 7}); }
    var dt = Math.min(.05, (now - (DG.partsAt || now)) / 1000); DG.partsAt = now;
    g.save();
    DG.parts.forEach(function (p) {
      if (A.parts === "drip") { p.y += 160 * p.v * dt; if (p.y > H) { p.y = -10; p.x = Math.random() * W; } g.fillStyle = "rgba(150,190,220,.5)"; g.fillRect(p.x, p.y, 1.5, 5); }
      else if (A.parts === "bubble") { p.y -= 30 * p.v * dt; p.x += Math.sin(now / 600 + p.ph) * .3; if (p.y < -6) { p.y = H + 6; p.x = Math.random() * W; } g.strokeStyle = "rgba(180,230,255,.45)"; g.lineWidth = 1; g.beginPath(); g.arc(p.x, p.y, 1.5 + p.v * 2, 0, 7); g.stroke(); }
      else if (A.parts === "wisp") { p.x += Math.sin(now / 1400 + p.ph) * .4; p.y -= 6 * p.v * dt; if (p.y < -8) { p.y = H + 8; p.x = Math.random() * W; } var a = .18 + .14 * Math.sin(now / 700 + p.ph); g.fillStyle = "rgba(170,160,255," + a.toFixed(3) + ")"; g.beginPath(); g.arc(p.x, p.y, 2 + p.v * 2, 0, 7); g.fill(); }
      else if (A.parts === "ember") { p.y -= 40 * p.v * dt; p.x += Math.sin(now / 500 + p.ph) * .4; if (p.y < -6) { p.y = H + 6; p.x = Math.random() * W; } var e = .45 + .3 * Math.sin(now / 300 + p.ph); g.fillStyle = "rgba(255," + (120 + Math.round(p.v * 80)) + ",40," + e.toFixed(3) + ")"; g.fillRect(p.x, p.y, 2, 2); }
      else if (A.parts === "snow") { p.y += 26 * p.v * dt; p.x += Math.sin(now / 900 + p.ph) * .35; if (p.y > H + 4) { p.y = -4; p.x = Math.random() * W; } g.fillStyle = "rgba(255,255,255,.7)"; g.beginPath(); g.arc(p.x, p.y, 1 + p.v * 1.2, 0, 7); g.fill(); }
      else if (A.parts === "spore") { p.y -= 9 * p.v * dt; p.x += Math.sin(now / 1100 + p.ph) * .3; if (p.y < -6) { p.y = H + 6; p.x = Math.random() * W; } var sp = .25 + .2 * Math.sin(now / 800 + p.ph); g.fillStyle = "rgba(" + (A.accent === "#d86ab0" ? "230,140,220," : "170,230,90,") + sp.toFixed(3) + ")"; g.beginPath(); g.arc(p.x, p.y, 1.6, 0, 7); g.fill(); }
      else if (A.parts === "leaf") { p.y += 18 * p.v * dt; p.x += Math.sin(now / 700 + p.ph) * .7; if (p.y > H + 6) { p.y = -6; p.x = Math.random() * W; } g.fillStyle = "rgba(90,160,60,.6)"; g.fillRect(p.x, p.y, 3, 2); }
      else if (A.parts === "star") { var tw = Math.max(0, Math.sin(now / 600 + p.ph * 3)); if (tw > .2) { g.fillStyle = "rgba(255,250,210," + (tw * .7).toFixed(3) + ")"; g.fillRect(p.x - 1, p.y, 3, 1); g.fillRect(p.x, p.y - 1, 1, 3); } p.y -= 3 * p.v * dt; if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; } }
      else { p.x += Math.sin(now / 1800 + p.ph) * .3 + 4 * p.v * dt; p.y += Math.cos(now / 2100 + p.ph) * .2; if (p.x > W + 4) p.x = -4; var b = .2 + .15 * Math.sin(now / 900 + p.ph); g.fillStyle = "rgba(255,220,150," + b.toFixed(3) + ")"; g.fillRect(p.x, p.y, 2, 2); }
    });
    g.restore();
  };
})();

// ---------- the battle ground matches the dungeon ----------
(function () {
  if (typeof rtFloor !== "function") return;
  var _rf = rtFloor;
  rtFloor = function () {
    var f = $("rtfloor"); if (!f || !window.DG || !DG.on || !DG.run) return _rf.apply(this, arguments);
    var th = DG.run.theme, A = DGA[th] || DGA.cave, S = 3, P = 16, cw = Math.ceil(RT.W / (P * S)) + 1, ch = Math.ceil(RT.H / (P * S)) + 1, cv = document.createElement("canvas");
    cv.width = cw * P; cv.height = ch * P; var g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    var sh = ART.sheets && ART.sheets.dungeon, keep = DG.floor; DG.floor = 99;
    for (var y = 1; y < ch; y++) for (var x = 0; x < cw; x++) dgaFloorTile(g, x, y, P, A, th);
    for (var x2 = 0; x2 < cw; x2++) dgaWallFace(g, x2, 0, P, A, th);
    // a few props along the back wall, and torches
    var props = (DGA_PROPS[th] || []).filter(function (p) { return p[1] === 0; });
    for (var k = 0; k < Math.max(3, cw / 3); k++) { var px = Math.floor(dgaRnd(k, 3, 21) * cw), py = 1 + Math.floor(dgaRnd(k, 5, 22) * (ch - 1)); if (props.length) dgaDrawProp(g, {k: props[k % props.length][0], x: px, y: py}, P, sh); }
    for (var x3 = 1; x3 < cw; x3 += 4) dgaTorch(g, x3 * P, 0, th);
    DG.floor = keep;
    g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(0, 0, cv.width, cv.height); // the fight is a touch darker than the room, so the fighters stand out
    f.style.backgroundImage = "url(" + cv.toDataURL() + ")"; f.style.backgroundSize = cv.width * S + "px " + cv.height * S + "px";
  };
})();
