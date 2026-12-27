"use strict";
/* v0.59 (Chat B): your team walks with you on the map (owner, 24 Dec 2026).
   On foot, the recruits in your team follow your hero in a line, along the path you walked. On a mount, on a spirit journey or
   zoomed far out they are not shown. When one of them speaks (map talk in voices.js, or a roaming recruit's card) they hop.
   Tap a follower and they say something. Their roaming copy elsewhere on the map is hidden while they walk with you.
   People stay off the water (owner, 24 Dec): a merchant, duelist, boss duelist, roaming recruit or boss lair that would stand on
   water moves to the nearest land within 100 m (inside the distance their cards and the server allow), or is not shown if the sea
   is all around. Monsters are left alone (some live in the water).
   Hooks: wraps map.things (like life.js and overworld.js, copying their flags so they do not wrap again) and worldTap. */

var FOL = {trail: [], at: {}, cv: {}, on: false};
function folTeam() {
  try {
    if (!G.st || !(G.st.team || []).length) return [];
    return G.st.team.map(function (a) { return a && a.id; }).filter(function (id) { return id && ((window.RECRUIT && RECRUIT[id]) || (window.CH_REC && CH_REC[id])); }).slice(0, 4);
  } catch (e) { return []; }
}
/** Whether the team walks with you now: on foot, not a spirit, and close enough in to see them. */
function folOn(o) {
  if (!(window.WD && WD.on) || !o || o.spirit || !map || !map.zoom) return false;
  try { if (typeof mountNow === "function" && mountNow()) return false; } catch (e) {}
  return map.zoom() >= 13.5;
}
function folMpp(lat) { return 156543.03 * Math.cos(lat * Math.PI / 180) / Math.pow(2, map.zoom()); } // metres per screen pixel
function folMetres(a, b) {
  var dy = (b.lat - a.lat) * 110540, dx = (b.lon - a.lon) * 111320 * Math.cos(a.lat * Math.PI / 180);
  return {dx: dx, dy: dy, d: Math.hypot(dx, dy)};
}
function folMove(p, dx, dy) { return {lat: p.lat + dy / 110540, lon: p.lon + dx / (111320 * Math.cos(p.lat * Math.PI / 180))}; }
/** The spot `dist` metres back along the path you walked, or a place in a little group behind you. */
function folSpot(o, dist, k, gap) {
  var t = FOL.trail, prev = o, left = dist;
  for (var i = t.length - 1; i >= 0; i--) {
    var m = folMetres(prev, t[i]);
    if (m.d >= left && m.d > 0) { var f = left / m.d; return {lat: prev.lat + (t[i].lat - prev.lat) * f, lon: prev.lon + (t[i].lon - prev.lon) * f}; }
    left -= m.d; prev = t[i];
  }
  var fan = [[-.9, -.7], [.9, -.7], [-.5, -1.6], [.5, -1.6]][k] || [0, -2];
  return folMove(o, fan[0] * gap, fan[1] * gap);
}
/** Adds the followers to the map's list. Called with the list worldTick2 builds, four times a second. */
function folThings(list) {
  var me = list.filter(function (t) { return t.id === "me"; })[0], o = worldOrigin();
  var ids = folOn(o) && me ? folTeam() : [];
  FOL.on = ids.length > 0;
  if (!FOL.on) { FOL.trail = []; FOL.at = {}; return list; }
  var gap = 42 * folMpp(o.lat); // about 42 screen pixels between each of you
  var last = FOL.trail[FOL.trail.length - 1];
  if (!last || folMetres(last, o).d > gap * .3) { FOL.trail.push({lat: o.lat, lon: o.lon}); if (FOL.trail.length > 240) FOL.trail.shift(); }
  if (last && folMetres(last, o).d > gap * 40) FOL.trail = [{lat: o.lat, lon: o.lon}]; // a jump home: start the line again
  // their roaming copies elsewhere on the map step aside while they walk with you
  var folk = ((WD.data || {}).folk || []).filter(function (q) { return ids.indexOf(q.id) >= 0; }).map(function (q) { return "folk:" + q.key; });
  if (folk.length) list = list.filter(function (t) { return folk.indexOf(t.id) < 0; });
  ids.forEach(function (id, k) {
    var want = folSpot(o, gap * (k + 1), k, gap), cur = FOL.at[id];
    if (!cur || folMetres(cur, want).d > gap * 25) cur = {lat: want.lat, lon: want.lon};
    var nx = {lat: cur.lat + (want.lat - cur.lat) * .45, lon: cur.lon + (want.lon - cur.lon) * .45}, mv = folMetres(cur, nx);
    FOL.at[id] = nx;
    var cv = FOL.cv[id];
    if (cv && mv.d > gap * .04) { cv._d = Math.abs(mv.dx) > Math.abs(mv.dy) ? (mv.dx > 0 ? 2 : 1) : (mv.dy > 0 ? 3 : 0); srwWalk(cv, 450); srwDraw(cv); }
    list.push({id: "follow:" + id, lat: nx.lat, lon: nx.lon, make: function () {
      var c = srwCanvas(typeof chSrw === "function" ? chSrw(id) : RECRUIT[id].srw, "down", 40, true); FOL.cv[id] = c; return thingEl("follow", c);
    }});
  });
  return list;
}
// ---------- people stay on land ----------
var LAND = {seen: {}};
var LAND_KINDS = /^(merchant|bd|dl|folk|lair):/;
function landWet(lat, lon) { try { return map.terrainAt(lat, lon) === "water"; } catch (e) { return false; } }
/** The nearest dry spot within 100 m (rings of 20 m, 16 directions), or null. */
function landNear(p) {
  for (var r = 20; r <= 100; r += 20) for (var a = 0; a < 16; a++) {
    var q = folMove(p, Math.cos(a * Math.PI / 8) * r, Math.sin(a * Math.PI / 8) * r);
    if (!landWet(q.lat, q.lon)) return q;
  }
  return null;
}
/** Moves people off the water, or leaves them out. Checks each one about once a second. */
function landThings(list) {
  if (!map || !map.terrainAt) return list;
  var now = Date.now();
  return list.filter(function (t) {
    if (!LAND_KINDS.test(t.id)) return true;
    var m = LAND.seen[t.id];
    if (!m || now - m.t > (m.wet ? 15000 : 5000)) {
      var wet = landWet(t.lat, t.lon), spot = wet ? landNear(t) : null;
      m = LAND.seen[t.id] = {t: now, wet: wet, spot: spot};
    }
    if (!m.wet) return true;
    if (!m.spot) return false; // all sea around: not shown
    t.lat = m.spot.lat; t.lon = m.spot.lon; return true;
  });
}

/** v0.64: places that stand still (dungeons, shrines, lairs, boss duelists, shops, chests) never sit on top of one another.
    Dungeons and shrines are often made from the same landmark. The later one in this order steps aside by a marker's size on screen. */
var SPACE_RANK = [/^dun:/, /^lair:/, /^bd:/, /^shop:/, /^shrine:/, /^chest:/];
function spaceRank(id) { for (var i = 0; i < SPACE_RANK.length; i++) if (SPACE_RANK[i].test(id)) return i; return -1; }
var SPACE_SIZE = {};
addEventListener("resize", function () { SPACE_SIZE = {}; });
function spaceThings(list) {
  if (!map || !map.project) return list;
  var fixed = list.filter(function (t) { return t.lat != null && spaceRank(String(t.id)) >= 0; });
  if (fixed.length < 2) return list;
  fixed.sort(function (a, b) { return spaceRank(String(a.id)) - spaceRank(String(b.id)); });
  var boxes = [];
  fixed.forEach(function (t) {
    var p = map.project(t.lat, t.lon); if (!p) return;
    // a marker's size is read once and kept (reading it made the browser lay the page out again, every tick)
    var sz = SPACE_SIZE[t.id];
    if (!sz) { var e = document.querySelector('.thing[data-sid="' + String(t.id).replace(/"/g, "") + '"]');
      if (e && e.offsetWidth) sz = SPACE_SIZE[t.id] = [e.offsetWidth + 8, e.offsetHeight + 4]; }
    var w = sz ? sz[0] : 120, h = sz ? sz[1] : 84;
    var hit = function (dx, dy) { var x = p.x + dx - w / 2, y = p.y + dy - h; return boxes.some(function (b) { return x < b.x + b.w && x + w > b.x && y < b.y + b.h && y + h > b.y; }); };
    var moves = [[0, 0], [0, h], [w, 0], [-w, 0], [0, -h], [w, h], [-w, h], [w, -h], [-w, -h], [0, 2 * h]], dx = 0, dy = 0;
    for (var i = 0; i < moves.length; i++) if (!hit(moves[i][0], moves[i][1])) { dx = moves[i][0]; dy = moves[i][1]; break; }
    if (dx || dy) { // turn the step on screen back into latitude and longitude
      var q = map.project(t.lat + .001, t.lon + .001);
      if (q && q.x !== p.x && q.y !== p.y) { t.lat += dy * .001 / (q.y - p.y); t.lon += dx * .001 / (q.x - p.x); }
    }
    boxes.push({x: p.x + dx - w / 2, y: p.y + dy - h, w: w, h: h});
  });
  return list;
}

/** A follower's sprite on screen, if they are walking with you now. */
function folCanvas(id) { var c = FOL.on && FOL.cv[id]; return c && c.isConnected && c.getBoundingClientRect().width ? c : null; }
/** A little jump: a follower walking with you, or that recruit roaming the map. */
function folHop(id) {
  var c = folCanvas(id), host = c && c.closest(".thing");
  if (!host) {
    var q = ((window.WD && WD.data && WD.data.folk) || []).filter(function (x) { return x.id === id; })[0];
    if (q) host = document.querySelector('.thing[data-sid="folk:' + q.key + '"]');
  }
  if (!host) return;
  host.classList.remove("hop"); void host.offsetWidth; host.classList.add("hop");
  setTimeout(function () { host.classList.remove("hop"); }, 700);
}
// wrap map.things once it exists (keep the other files' flags on the new function, so they do not wrap it again)
setInterval(function () {
  if (typeof map === "undefined" || !map || !map.things || map.things._fol) return;
  var orig = map.things, w = function (list, tap) {
    try { if (window.WD && WD.on && list) list = folThings(list.slice()); } catch (e) {}
    try { if (window.WD && WD.on && list) list = landThings(list); } catch (e) {}
    try { if (window.WD && WD.on && list) list = spaceThings(list); } catch (e) {}
    return orig.call(map, list, tap);
  };
  Object.keys(orig).forEach(function (k) { w[k] = orig[k]; });
  w._fol = true; map.things = w;
}, 1000);
// tap a follower: they say something
(function () {
  if (typeof worldTap !== "function") return;
  var _t = worldTap;
  worldTap = function (id) {
    if (String(id).indexOf("follow:") === 0) {
      var rid = String(id).slice(7);
      try { if (typeof vsMapSay === "function") vsMapSay(["place", "time", "weather", "food", "season", "adv"][Math.floor(Math.random() * 6)], rid); } catch (e) {}
      return;
    }
    return _t.apply(this, arguments);
  };
})();
