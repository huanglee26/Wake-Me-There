/* v0.45: real life for the hybrids. What the class tree's real-world passives read:
 *   places   new places (a 250 m square first reached today), places revisited after a long time, new places this week,
 *            saved places (your alarm places, within 300 m), towns entered this week
 *   still    hours since you last moved more than 150 m
 *   ground   water, forest, sand, rock, high ground, holy ground or town, from the map around the battle
 *   sky      the real weather, the moon, solstices and equinoxes
 *   counters Chimes, Faith, Vows, Blood and the Star Beam, earned from all of the above and spent in battle
 * Kept on this phone (localStorage "wmt.rl"); a tick every minute while the app is open. */
var RL = (function () { try { return JSON.parse(localStorage.getItem("wmt.rl") || "{}"); } catch (e) { return {}; } })();
["cells", "towns", "meta"].forEach(function (k) { if (!RL[k] || typeof RL[k] !== "object") RL[k] = {}; });
function rlSave() { try { localStorage.setItem("wmt.rl", JSON.stringify(RL)); } catch (e) {} }
function rlDay(t) { var d = new Date(t || Date.now()); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function rlDays(a, b) { return Math.round((new Date(b) - new Date(a)) / 864e5); }
function rlCell(p) { return Math.round(p.lat * 444) + ":" + Math.round(p.lon * 444); } // about 250 m squares
function rlHere() { try { return window.st && st.here && st.here.lat != null ? st.here : null; } catch (e) { return null; } }
function rlNight() { var h = new Date().getHours(); return h >= 18 || h < 6; }
var RL_CAP = {chimes: 10, blood: 5, beam: .3, faith: 5};

function rlTick() {
  var now = Date.now(), day = rlDay(now), p = rlHere(), M = RL.meta;
  if (p) {
    // places: first and last day in each square
    var k = rlCell(p), c = RL.cells[k];
    if (!c) { RL.cells[k] = [day, day]; RL.newAt = now; }
    else if (c[1] !== day) {
      if (rlDays(c[1], day) >= 30) { rlChime(1 + rlGain("revisit")); RL.revisitAt = now; } // back after a long time: a Chime
      c[1] = day;
    }
    // still: hours since the last move of more than 150 m; a still night turns into a Chime in the morning
    if (!RL.anchor || metresApart(RL.anchor, p) > 150) {
      var stillH = RL.anchor ? (now - RL.anchor.at) / 36e5 : 0;
      if (stillH >= 6 && RL.anchor && new Date(RL.anchor.at).getHours() >= 18 && M.stillNight !== day) { rlChime(1 + rlGain("still")); M.stillNight = day; }
      RL.anchor = {lat: p.lat, lon: p.lon, at: now};
    }
    // a saved place: a Vow once a day, a Chime once a day, Faith while you stay
    var sv = rlSavedNear(p, 300);
    if (sv) {
      if (M.vowDay !== day) { M.vow = 1; M.vowDay = day; }
      if (M.savedDay !== day) { rlChime(1 + (rlGain("saved") && new Date().getDate() % 3 === 0 ? 1 : 0)); M.savedDay = day; }
      if (rlHas("bless")) M.blessDay = rlNight() ? rlDay(now + (new Date().getHours() >= 18 ? 864e5 : 0)) : day; // a saved place blesses the day (at night, the next one)
      if (!M.faithAt || now - M.faithAt >= 30 * 6e4) { M.faith = Math.min(RL_CAP.faith, (M.faith || 0) + (M.faithAt ? 1 : 0)); M.faithAt = now; }
    } else M.faithAt = 0;
    // the Star Beam charges while you stay put at night (+10% an hour, up to 30%)
    if (rlNight() && rlStill() >= 1) { if (!M.beamAt || now - M.beamAt >= 36e5) { M.beam = Math.min(RL_CAP.beam, (M.beam || 0) + (M.beamAt ? .1 : 0)); M.beamAt = now; } }
    else M.beamAt = 0;
  }
  // Blood: walking at night stores one free drain strike every 500 m (about 650 steps)
  try {
    var s = (G.st && G.st.stepsToday) || 0;
    if (M.stepsDay !== day) { M.stepsDay = day; M.steps0 = s; }
    if (rlNight() && s > (M.steps0 || 0)) { M.nightSteps = (M.nightSteps || 0) + s - M.steps0; }
    M.steps0 = s;
    while ((M.nightSteps || 0) >= 650) { M.nightSteps -= 650; M.blood = Math.min(RL_CAP.blood, (M.blood || 0) + 1); }
  } catch (e) {}
  // an alarm trip that just ended: a Chime
  try { if (RL.wasTrip && !window.wasTrip) { RL.lastTrip = now; rlChime(1 + rlGain("trip")); } RL.wasTrip = !!window.wasTrip; } catch (e) {}
  // towns entered on the overworld (dq.js names them)
  try { if (window.DQ && DQ.lastPlace) RL.towns[DQ.lastPlace] = RL.towns[DQ.lastPlace] || day; } catch (e) {}
  // keep the log small: squares not seen for a year go
  if (Math.random() < .02) Object.keys(RL.cells).forEach(function (q) { if (rlDays(RL.cells[q][1], day) > 365) delete RL.cells[q]; });
  rlSave();
}
function rlChime(n) { RL.meta.chimes = Math.min(RL_CAP.chimes, (RL.meta.chimes || 0) + n); }
function rlGain(on) { try { return typeof hyHooks === "function" && hyHooks().some(function (h) { return h.t === "chimegain" && h.on === on; }) ? 1 : 0; } catch (e) { return 0; } }
function rlHas(t) { try { return typeof hyHooks === "function" && hyHooks().some(function (h) { return h.t === t; }); } catch (e) { return false; } }
function rlSavedNear(p, m) {
  try { var list = (window.places || []).filter(function (q) { return q && q.lat != null && metresApart(q, p) <= m; }); return list[0] || null; } catch (e) { return null; }
}
function rlStill() { return RL.anchor ? (Date.now() - RL.anchor.at) / 36e5 : 0; }
/** The ground under the battle: map data around the spot. */
function rlGround(o) {
  var g = {};
  try {
    if (!o || !window.map) return g;
    var t = map.terrainAt ? map.terrainAt(o.lat, o.lon) : "open";
    if (t === "water") g.water = 1; if (t === "forest") g.forest = 1;
    if (map.dryAt && map.dryAt(o.lat, o.lon)) { g.sand = 1; g.rock = 1; }
    if (map.zoneAt) { var z = map.zoneAt(o.lat, o.lon); if (z === "town") g.town = 1; if (z === "wild") g.forest = 1; if (z === "water") g.water = 1; }
    (map.places ? map.places() : []).forEach(function (p) {
      var d = metresApart(o, p), c = (p.cls || "") + " " + (p.sub || "");
      if (d < 600 && /\b(peak|hill|viewpoint|volcano|mountain_pass|saddle|ridge|cliff)\b/.test(c)) { g.high = 1; g.rock = 1; }
      if (d < 400 && /\b(beach|sand|dune|desert)\b/.test(c)) g.sand = 1;
      if (d < 250 && /\b(place_of_worship|church|chapel|cathedral|temple|shrine|monastery|mosque)\b/.test(c)) g.holy = 1;
      if (d < 400 && /\b(park|forest|wood|nature_reserve|garden)\b/.test(c)) g.forest = 1;
      if (d < 400 && /\b(river|lake|harbor|harbour|marina|beach|water)\b/.test(c)) g.water = 1;
    });
  } catch (e) {}
  return g;
}
function rlSolstice() { var d = new Date(), m = d.getMonth() + 1, dd = d.getDate(); return [[3, 20], [6, 21], [9, 22], [12, 21]].some(function (x) { return x[0] === m && Math.abs(x[1] - dd) <= 2; }); }
/** Everything the passives ask about, worked out once per battle (and for forging and shopping). */
function rlCtx(o) {
  var p = rlHere(), day = rlDay(), c = p ? RL.cells[rlCell(p)] : null, wk = Object.keys(RL.cells).filter(function (k) { return rlDays(RL.cells[k][0], day) < 7; }).length;
  var towns = Object.keys(RL.towns).filter(function (k) { return rlDays(RL.towns[k], day) < 7; }).length;
  var g = rlGround(o || p), wx = (window.WX && WX.kind) || "";
  return {newplace: !!(c && c[0] === day), revisit: !!(RL.revisitAt && Date.now() - RL.revisitAt < 6 * 36e5), newweek: Math.max(0, wk - 1),
    saved: !!(p && rlSavedNear(p, 300)), still: rlStill(), ground: g, rain: /rain|storm/.test(wx), storm: wx === "storm", weather: wx,
    solstice: rlSolstice(), trip: !!(RL.lastTrip && Date.now() - RL.lastTrip < 3 * 36e5), towns: towns, meta: Object.assign({}, RL.meta)};
}
/** Spend a counter (battle start, a skill). */
function rlSpend(k, n) { var v = RL.meta[k] || 0, take = n == null ? v : Math.min(v, n); RL.meta[k] = v - take; rlSave(); return take; }
setInterval(function () { try { rlTick(); } catch (e) {} }, 60000);
setTimeout(function () { try { rlTick(); } catch (e) {} }, 4000);

// forging, refining, battles and sales tell the server where you are in real life (the hybrid's passives that act there)
var _gcallRL = gcall;
gcall = function (action, args) {
  try {
    if (/^(refine|craft|end|scrap|buy|quest|claim)$/.test(action) && typeof hyActive === "function" && hyActive()) {
      var c = rlCtx(typeof worldOrigin === "function" ? worldOrigin() : null), g = c.ground || {};
      args = Object.assign({}, args || {}, {ctx: Object.assign({newplace: c.newplace, saved: c.saved, revisit: c.revisit, trip: c.trip, still1: c.still >= 1, still2: c.still >= 2, still6: c.still >= 6,
        stillH: Math.round(c.still * 10) / 10, walk: ((G.st || {}).stepsToday || 0) >= 1300, terrain: Object.keys(g).length > 0, rain: c.rain, solstice: c.solstice}, g)});
      if (action === "end" && B && B.party && B.party[0]) args.hyUsed = !!B.party[0].hyUsed; // a hybrid trial counts battles won using the hybrid's skills
    }
  } catch (e) {}
  return _gcallRL.call(this, action, args);
};

/** The hero's status shows what real life holds for the bound hybrid: its counters and where you are now. */
function rlCard() {
  if (typeof hyActive !== "function" || !hyActive()) return null;
  var c = rlCtx(), m = c.meta || {}, ch = [], uses = function (t) { return hyHooks().some(function (h) { return h.t === t || h.per === t; }); };
  if (uses("chime") || uses("chimegain") || m.chimes) ch.push("Chimes " + (m.chimes || 0));
  if (uses("vow")) ch.push(m.vow ? "Vow ready" : "No Vow");
  if (uses("blood")) ch.push("Blood ×" + (m.blood || 0));
  if (uses("beam")) ch.push("Star Beam +" + Math.round((m.beam || 0) * 100) + "%");
  if (uses("faithrest") || uses("faith")) ch.push("Faith " + (m.faith || 0));
  if (m.blessDay === rlDay() && uses("bless")) ch.push("Blessed");
  if (c.newplace) ch.push("New place"); if (c.saved) ch.push("Saved place"); if (c.still >= 1) ch.push("Still " + Math.floor(c.still) + " h");
  if (c.trip) ch.push("After a trip"); if (c.newweek) ch.push(c.newweek + " new place" + (c.newweek > 1 ? "s" : "") + " this week");
  Object.keys(c.ground || {}).forEach(function (k) { ch.push({water: "Water", forest: "Forest", sand: "Sand", rock: "Rocky ground", high: "High ground", holy: "Holy ground", town: "Town"}[k] || k); });
  if (!ch.length) return null;
  var box = el("div", "rlcard"); box.append(el("b", "", "Real life"));
  var row = el("div", "rlchips"); ch.forEach(function (t) { row.append(el("span", "", t)); }); box.append(row);
  return box;
}
