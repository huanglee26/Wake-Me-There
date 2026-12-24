// v0.62: bigger dungeon rooms get a layout of their own (rows of pillars, a carpet runner, a pool, braziers, rubble),
// and traps are hidden: they show only once sprung (a Thief spots them up close).
var DGR_RUG = {crypt: ["#4a2440", "#b08a3a"], ruins: ["#6a2a22", "#d0a24a"], cave: ["#3a3228", "#8a6a3a"], sea: ["#1f4a5a", "#9ad0d0"]};
function dgrRugCol() { var th = DG.run && (DG.run.base || DG.run.theme); return DGR_RUG[th] || [["#5a2430", "#c79a46"], ["#26385e", "#c9b067"], ["#2f4a2c", "#b7a45a"]][(DG.run && DG.run.seed || 0) % 3]; }
(function () {
  // room layouts, placed with the other props (after monsters and chests, never on them or a step from them)
  if (typeof dgaProps === "function") {
    var _p = dgaProps;
    dgaProps = function () {
      _p.apply(this, arguments);
      var busy = {}, out = DG.props || [];
      DG.ents.forEach(function (e) { for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) busy[(e.x + dx) + "," + (e.y + dy)] = 1; });
      busy[DG.x + "," + DG.y] = 1; out.forEach(function (p) { busy[p.x + "," + p.y] = 1; });
      var add = function (k, x, y, block) { var key = x + "," + y; if (busy[key] || DG.grid[y][x] !== 0) return false; busy[key] = 1; out.push({k: k, x: x, y: y}); if (block) DG.block[key] = 1; return true; };
      (DG.rooms || []).forEach(function (q, ri) {
        if (q.side || ri === 0 || q.w < 8 || q.h < 6) return;
        var pick = Math.floor(dgaRnd(ri, 7, 41) * 5);
        if (q.kind === "boss") pick = 0; // the boss hall always has its pillars
        if (pick === 0) { // two rows of pillars, a lane free by each wall
          for (var y = q.y + 2; y <= q.y + q.h - 3; y += 2) { add("pillar", q.x + 2, y, true); add("pillar", q.x + q.w - 3, y, true); }
          if (q.kind === "boss") for (var x0 = q.x + 3; x0 < q.x + q.w - 3; x0++) add("rug", x0, q.cy, false);
        } else if (pick === 1) { // a carpet runner down the middle, candles at its ends
          for (var x = q.x + 2; x < q.x + q.w - 2; x++) add("rug", x, q.cy, false);
          add("candles", q.x + 1, q.cy, false); add("candles", q.x + q.w - 2, q.cy, false);
        } else if (pick === 2) { // a pool in one corner
          var px = dgaRnd(ri, 3, 42) < .5 ? q.x + 2 : q.x + q.w - 4, py = dgaRnd(ri, 4, 43) < .5 ? q.y + 2 : q.y + q.h - 4;
          var ok = [[0, 0], [1, 0], [0, 1], [1, 1]].every(function (d) { return !busy[(px + d[0]) + "," + (py + d[1])]; });
          if (ok) [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (d, i) { add("pool" + i, px + d[0], py + d[1], true); });
        } else if (pick === 3) { // braziers at the four inner corners, lighting the room
          [[q.x + 1, q.y + 1], [q.x + q.w - 2, q.y + 1], [q.x + 1, q.y + q.h - 2], [q.x + q.w - 2, q.y + q.h - 2]].forEach(function (c) { if (add("brazier", c[0], c[1], true)) DG.torches.push({x: c[0] + .5, y: c[1] + .2, k: dgaRnd(c[0], c[1], 44) * 6}); });
        } else { // a collapsed corner: rubble and bones
          for (var k = 0; k < 6; k++) { var rx = q.x + 1 + Math.floor(dgaRnd(ri, k, 45) * (q.w - 2)), ry = q.y + 1 + Math.floor(dgaRnd(ri, k, 46) * (q.h - 2)); add(k % 3 ? "rubble" : "bones", rx, ry, false); }
        }
      });
      DG.props = out;
    };
  }
  if (typeof dgaDrawProp === "function") {
    var _d = dgaDrawProp;
    dgaDrawProp = function (g, p, P, sh) {
      var px = p.x * P, py = p.y * P, k = p.k;
      if (k === "rug") { var c = dgrRugCol(); g.fillStyle = c[0]; g.fillRect(px, py + 2, P, P - 4); g.fillStyle = c[1]; g.fillRect(px, py + 3, P, 1); g.fillRect(px, py + P - 4, P, 1); g.fillStyle = "rgba(255,255,255,.08)"; if ((p.x & 1) === 0) g.fillRect(px + 6, py + 6, 4, 4); return; }
      if (/^pool\d$/.test(k)) { // 2 x 2 water: each tile draws its quarter of a rounded pool
        var i = +k.slice(4), ox = (i & 1) ? -P : 0, oy = (i & 2) ? -P : 0;
        g.save(); g.beginPath(); g.rect(px, py, P, P); g.clip();
        g.fillStyle = "#2a2a36"; g.beginPath(); g.ellipse(px + ox + P, py + oy + P, P - 1, P - 2, 0, 0, 7); g.fill();
        g.fillStyle = "#3f7fa8"; g.beginPath(); g.ellipse(px + ox + P, py + oy + P + 1, P - 3, P - 4, 0, 0, 7); g.fill();
        g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(px + ox + 9, py + oy + 10, 6, 1); g.fillRect(px + ox + 18, py + oy + 19, 4, 1);
        g.restore(); return;
      }
      if (k === "brazier") {
        g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(px + 3, py + 13, 10, 3);
        g.fillStyle = "#2a2622"; g.fillRect(px + 4, py + 8, 8, 6); g.fillRect(px + 6, py + 13, 4, 2);
        g.fillStyle = "#6b5a48"; g.fillRect(px + 5, py + 9, 6, 3);
        g.fillStyle = "#ff8a2a"; g.fillRect(px + 5, py + 4, 6, 5); g.fillStyle = "#ffd35a"; g.fillRect(px + 7, py + 2, 2, 6); g.fillRect(px + 6, py + 6, 4, 2);
        return;
      }
      return _d.apply(this, arguments);
    };
  }
  // hidden traps
  var _f = dgFloor;
  dgFloor = function () { var r = _f.apply(this, arguments); DG.ents.forEach(function (e) { if (e.t === "trap") e.hid = true; }); try { dgDraw(); } catch (x) {} return r; };
  var _dr = dgDraw;
  dgDraw = function () { _dr.apply(this, arguments); [].forEach.call(document.querySelectorAll("#dgworld .dge"), function (d) { if (d._e && d._e.t === "trap") d.classList.toggle("hid", !!d._e.hid); }); };
  // a trap that springs on you shows from then on; a Thief spots one a step away
  if (typeof gcall === "function") {
    var _g = gcall;
    gcall = function (act, a) {
      if (act === "dungeon" && a && a.op === "trap" && window.DG && DG.ents) { var px = Math.floor(DG.fx), py = Math.floor(DG.fy); DG.ents.forEach(function (e) { if (e.t === "trap" && e.x === px && e.y === py) e.hid = false; }); }
      return _g.apply(this, arguments);
    };
  }
  setInterval(function () {
    if (!window.DG || !DG.ents || !DG.run || !$("dungeon") || $("dungeon").hidden) return;
    var thief = G.st && G.st.hero && /thief|rogue/.test(G.st.hero.job), px = DG.fx, py = DG.fy, found = false;
    DG.ents.forEach(function (e) { if (e.t === "trap" && e.hid && thief && Math.hypot(e.x + .5 - px, e.y + .5 - py) < 1.8) { e.hid = false; found = true; } });
    if (found) { dgMsg("You spot a hidden trap."); dgDraw(); }
  }, 200);
})();
