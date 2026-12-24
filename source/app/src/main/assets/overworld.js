/* v0.28: the overworld. Towns are safe (no monsters), houses nearby mean weak monsters, woods and empty land hold strong
   ones. Each kind of monster has a tier from its legend; its level comes from the tier and the place. The map turns into
   an RPG overworld while you explore, the sprites are smaller, and you can dash. */

var TIER_BAND = [[1, 15], [5, 30], [20, 50], [40, 70], [60, 90]];
// which kinds of monster each kind of place holds: near towns only minor and common ones, the legends only in the wilds
var OW_ZONES = {}, OW_WET = {}, OW_DRY = {}, OW_SRCAT = {}, OW_TRY = {}; // v0.31: which spawns stand on water; v0.32: on sand, rock or a volcano
var ZONE_MAX_TIER = {rural: 2, open: 3, wild: 5};
var SPECIAL_IDS = {cait: 1, goldmimic: 1, sagewisp: 1};
/** Same sums as the server (Hero.zoneLevel), so the level you see is the level you fight. */
function zoneLevel(s, zone) {
  var t = s.tier || 2, b = TIER_BAND[t - 1], lr = s.lr || 0;
  var lo = zone === "rural" ? 0 : zone === "wild" ? .5 : .2, span = zone === "wild" ? .5 : zone === "rural" ? .25 : .35;
  var lv = Math.round(b[0] + (b[1] - b[0]) * Math.min(1, lo + lr * span)) + (zone === "wild" ? Math.floor(lr * 5) : 0);
  // v0.32c: monsters keep near your own level, more so close to town; the wilds stay dangerous but not hopeless
  var me = (G.st && G.st.level) || 1, room = zone === "rural" ? 2 : zone === "wild" ? 15 : 6;
  if (!(zone === "wild" && t >= 5)) lv = Math.max(1, Math.min(lv, me + room - (lr < .5 ? 3 : 0))); // legendary roamers stay Lv 60+
  if (SPECIAL_IDS[s.id]) lv += 8;
  return lv + (s.v === 2 ? 10 : s.v === 1 ? 5 : 0) + (s.s ? 3 : 0);
}
/** v0.53: a realm monster's level, the same sums as the server (Hero.realmLevel). */
function realmLevel(s) { var t = s.tier || 2; return 60 + (t - 1) * 8 + Math.round((s.lr || 0) * 14) + (s.v === 2 ? 10 : s.v === 1 ? 5 : 0) + (s.s ? 3 : 0); }
/** How dangerous a monster is for you: green (easy) to purple (deadly). */
function danger(lv) { var me = (G.st && G.st.level) || 1, d = lv - me; return d <= -3 ? "easy" : d <= 3 ? "even" : d <= 10 ? "hard" : "deadly"; }
var ZONE_NAME = {rural: "Near town", open: "Open land", wild: "The wilds", water: "Waters"};

/** Each spawn's place, looked up once it is on screen (towns hide it). */
function spawnZone(s) {
  if (s.lured) return s.zone || "open";
  // decided once per monster and kept, so monsters do not pop in and out as the map redraws
  var memo = OW_ZONES[s.sid]; if (memo) return memo;
  var la = s.lat0 != null ? s.lat0 : s.lat, lo = s.lon0 != null ? s.lon0 : s.lon;
  // v0.44: water monsters are placed from the map data before they scroll into view, so they no longer pop in at the edge
  if (s.w && map && map.waterSrc) {
    var t = Date.now(); if (!(OW_SRCAT[s.sid] > t - 1000)) { OW_SRCAT[s.sid] = t;
      if (map.waterSrc(la, lo) === "water") { OW_WET[s.sid] = 1; return (OW_ZONES[s.sid] = "wild"); } }
  }
  var z = map && map.zoneAt ? map.zoneAt(la, lo) : "open";
  if (z && s.d && map.dryAt) {
    if (map.dryAt(la, lo)) OW_DRY[s.sid] = 1;
    // v0.44: the sand and rock layers may not be drawn yet: ask again a few times instead of deciding "not desert" for good
    else if (map.owGround && !map.owGround() && (OW_TRY[s.sid] = (OW_TRY[s.sid] || 0) + 1) < 12) return "";
  }
  if (z) { if (z === "water") { OW_WET[s.sid] = 1; z = s.w ? "wild" : "open"; } else if (s.w) z = "open"; OW_ZONES[s.sid] = z; }
  return z || "";
}
/** v0.32b: whether a monster's home ground is inside a shop's safe circle. Judged from where it was born, not where it has
 *  wandered, and kept, so monsters do not blink in and out as they drift across the edge. Checked again only when the
 *  list of shops changes; once safe it stays hidden. */
var OW_SAFE = {};
function owSafe(s) {
  var shops = safeShops(), key = shops.length + ":" + (shops[0] ? shops[0].lat : 0);
  var m = OW_SAFE[s.sid]; if (m && (m.v || m.k === key)) return m.v;
  var home = {lat: s.lat0 != null ? s.lat0 : s.lat, lon: s.lon0 != null ? s.lon0 : s.lon};
  var v = shops.some(function (sh) { return metresApart(sh, home) < SAFE_M + 40; });
  OW_SAFE[s.sid] = {v: v, k: key};
  return v;
}
var _worldTick2OW = worldTick2;
worldTick2 = function () {
  var w = WD.data;
  if (!w || !w.spawns) return _worldTick2OW.apply(this, arguments);
  var all = w.spawns;
  w.spawns = all.filter(function (s) {
    if (s.realm) { s.dlv = realmLevel(s); s.danger = danger(s.dlv); return true; } // v0.53: the Monster Realm has no towns, only the wild
    var z = spawnZone(s);
    if (z === "town") return false; // towns are safe
    if (!s.lured && typeof inSafeZone === "function" && owSafe(s)) return false; // shops are safe too
    if (!z) { if (s.w || s.d) return false; z = "open"; } // v0.37: land monsters show at once (the ground is checked when the map has drawn it)
    if (!s.lured && (s.w ? !OW_WET[s.sid] : OW_WET[s.sid])) return false;
    if (!s.lured && s.d && !OW_DRY[s.sid]) return false; // desert and volcano monsters keep to their ground // v0.31: water monsters only on water, land ones only on land
    if ((s.tier || 2) > (ZONE_MAX_TIER[z] || 3) && !s.lured) return false; // too mighty for this kind of place
    s.dlv = zoneLevel(s, z); s.danger = danger(s.dlv);
    return true;
  });
  try { _worldTick2OW.apply(this, arguments); } finally { w.spawns = all; }
  // level tags and danger colours on the markers
  w.spawns.forEach(function (s) {
    if (!s.dlv || !map || !map.thingEl) return;
  });
  owTags();
};
/** Puts a small level tag on each monster marker. */
function owTags() {
  var w = WD.data; if (!w) return;
  var by = {}; (w.spawns || []).forEach(function (s) { by[s.sid] = s; });
  [].forEach.call(document.querySelectorAll(".thing.mon"), function (d) {
    var sid = d.dataset.sid; if (!sid) return;
    var s = by[sid]; if (!s || !s.dlv) return;
    var tag = d.querySelector(".lvtag");
    if (!tag) { tag = el("i", "lvtag"); d.append(tag); }
    if (tag.textContent !== "Lv " + s.dlv) tag.textContent = "Lv " + s.dlv;
    d.dataset.danger = s.danger;
  });
}
// remember which spawn each marker is, so tags can find it
var _thingsOW = null;
function owHookThings() {
  if (!map || !map.things || map.things._ow) return;
  var orig = map.things;
  map.things = function (list, tap) {
    (list || []).forEach(function (t) {
      if (t._ow) return; t._ow = true;
      var mk = t.make;
      t.make = function () { var e = mk.apply(this, arguments); e.dataset.sid = t.id; return e; };
    });
    return orig.call(this, list, tap);
  };
  map.things._ow = true;
}
// fights use the level of the place
var _encounterOW = encounter;
encounter = function (args) {
  if (args && args.how === "spawn" && WD.data) {
    var s = (WD.data.spawns || []).filter(function (x) { return x.sid === args.sid; })[0];
    if (s) {
      var z = spawnZone(s) || "open";
      if (z === "town") return toast("Monsters stay out of towns");
      args = Object.assign({}, args, {zone: z});
      if (s.dlv && s.dlv - ((G.st && G.st.level) || 1) > 10 && !args.braved && !owNoWarn()) { owDanger(s, args); return; }
    }
  }
  return _encounterOW(args);
};
// the monster card shows the real level and the kind of place
var _monsterPreviewOW = monsterPreview;
monsterPreview = function (box, s, m, d) {
  _monsterPreviewOW(box, s, m, d);
  try {
    var z = spawnZone(s) || "open", lv = s.dlv || zoneLevel(s, z);
    var sm = box.querySelector(".mprev small");
    if (sm) sm.textContent = "Lv " + lv + " · " + (ZONE_NAME[z] || "") + " · " + d + " m away" + (s.lured ? " · lured" : "");
    var tier = ["", "Minor", "Common", "Dangerous", "Great", "Legendary"][s.tier || 2];
    var row = el("small", "tierline t" + (s.tier || 2), tier + " monster · " + {easy: "easy for you", even: "an even fight", hard: "tough for you", deadly: "deadly for you"}[danger(lv)]);
    var head = box.querySelector(".mprev span"); if (head) head.append(row);
    // its stats at its real level
    var k = (1 + .22 * (lv - 1)) * (s.v === 2 ? 1.75 : s.v === 1 ? 1.35 : 1), ka = 1 + .14 * (lv - 1), kd = 1 + .1 * (lv - 1);
    var vals = [Math.round(m.hp * k), Math.round(m.atk * ka), Math.round(m.mag * ka), Math.round(m.def * kd), m.spd];
    [].forEach.call(box.querySelectorAll(".mstats b"), function (b, i) { if (vals[i] != null) b.textContent = String(vals[i]); });
  } catch (e) {}
};

// ---------- the overworld look, smaller sprites ----------
var _worldOnOW = worldOn, _worldOffOW = worldOff;
worldOn = function () {
  _worldOnOW.apply(this, arguments);
  owHookThings();
  try { if (map && map.overworld) map.overworld(true); } catch (e) {}
  dashMake();
};
worldOff = function () {
  try { if (map && map.overworld) map.overworld(false); } catch (e) {}
  _worldOffOW.apply(this, arguments);
  if ($("dashbtn")) $("dashbtn").hidden = true;
};
// a map reload (new look) drops the overworld layers: put them back
setInterval(function () { if (window.WD && WD.on && map && map.overworld) { owHookThings(); map.overworld(true); } }, 5000);

// ---------- dash ----------
var DASH = {on: false, until: 0};
function dashMake() {
  var b = $("dashbtn");
  if (!b) {
    b = el("button", "dashbtn", ""); b.id = "dashbtn"; b.setAttribute("aria-label", "Dash");
    b.append(ico("wind", 22), el("span", "", "Dash"));
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); DASH.on = true; b.classList.add("on"); });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { b.addEventListener(ev, function () { DASH.on = false; b.classList.remove("on"); }); });
    document.body.append(b);
  }
  // v0.45: hidden until it has found a free spot, so it never sits on other buttons for a moment
  b.style.visibility = "hidden";
  b.hidden = false;
  requestAnimationFrame(ovPlace); setTimeout(ovPlace, 250);
}

// ---------- travel: back to your real place, or to a safe town within reach ----------
function warpMake() {
  var j = $("joy"); if (!j || j.querySelector(".jwarp")) return;
  var b = btn("", warpMenu); b.className = "jwarp"; b.append(ico("star", 18), el("small", "", "Travel")); b.setAttribute("aria-label", "Travel");
  j.append(b);
}
function warpMenu() {
  var here = st && st.here; if (!here) return toast("Finding where you are…");
  var box = el("div", "dexcard"), inner = el("div", "gcard warp");
  inner.append(el("h3", "", "Travel"), el("p", "sub hint", "Return to where you really are, or travel to a safe town within " + (ROAM_M / 1000) + " km."));
  var go = function (p, label) {
    box.remove();
    if (!p) { roamHome(); toast("Back where you are"); return; }
    WD.roam = {lat: p.lat, lon: p.lon}; roamSend();
    if (WD.roam && map) { map.go(p.lat, p.lon, 16.5); toast("You travel to " + label); }
  };
  var me = btn("", function () { go(null); }); me.className = "gbig"; me.append(icoText("person", "My real location (GPS)")); inner.append(me);
  var seen = {}, towns = (map && map.townsNear ? map.townsNear() : []).filter(function (t) {
    if (!t.name || seen[t.name]) return false; seen[t.name] = 1;
    t.d = metresApart(here, t); return t.d <= ROAM_M;
  }).sort(function (a, b) { return a.d - b.d; }).slice(0, 12);
  if (!towns.length) inner.append(el("p", "sub", "No towns in reach on the map here. Zoom out a little to load more of the map."));
  towns.forEach(function (t) {
    var r = btn("", function () { go(t, t.name); }); r.className = "warprow";
    r.append(el("b", "", t.name), el("small", "", (t.cls === "city" ? "City" : t.cls === "town" ? "Town" : "Village") + " · " + (t.d >= 1000 ? (t.d / 1000).toFixed(1) + " km" : Math.round(t.d) + " m") + " · safe"));
    inner.append(r);
  });
  var c = btn("Close", function () { box.remove(); }); c.className = "plain"; inner.append(c);
  box.append(inner); box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box);
}
var _joyMakeOW = joyMake;
joyMake = function () { _joyMakeOW.apply(this, arguments); warpMake(); };

// ---------- shops as town buildings on the map (the room still shows inside the shop) ----------
var SHOP_BLD = {arms: {roof: [48, 49, 50, 60, 61, 62], wall: [76, 90, 79]}, tomes: {roof: [52, 53, 54, 64, 65, 66], wall: [72, 85, 75]},
  items: {roof: [52, 53, 54, 64, 65, 66], wall: [76, 89, 79]}, all: {roof: [48, 49, 50, 60, 61, 62], wall: [72, 86, 75]},
  church: {roof: [48, 49, 50, 60, 61, 62], wall: [76, 88, 79]}};
var shopRoom = shopCanvas; // the diorama, for the shop screen
shopCanvas = function (kind) {
  var k = SHOP_BLD[kind] ? kind : "all", B = SHOP_BLD[k], cv = document.createElement("canvas"); cv.width = 48; cv.height = 52; cv.className = "shopbld";
  whenArt(function () {
    var g = cv.getContext("2d"), t = ART.sheets.town.canvas; g.imageSmoothingEnabled = false;
    var put = function (i, x, y) { g.drawImage(t, (i % 12) * 16, Math.floor(i / 12) * 16, 16, 16, x, y, 16, 16); };
    for (var i = 0; i < 3; i++) { put(B.roof[i], i * 16, 0); put(B.roof[3 + i], i * 16, 16); put(B.wall[i], i * 16, 32); }
    // the sign over the door: what the shop sells
    var L = SHOP_LOOK[k];
    g.fillStyle = "#3a2410"; g.fillRect(14, 22, 20, 13); g.fillStyle = "#fff6dc"; g.fillRect(15, 23, 18, 11);
    if (L.sign && RAVEN[L.sign] != null && ART.sheets.raven) { var n = RAVEN[L.sign]; g.drawImage(ART.sheets.raven.canvas, (n % 16) * 32, Math.floor(n / 16) * 32, 32, 32, 18, 23, 12, 12); }
    else { g.fillStyle = "#e8b21c"; g.fillRect(21, 26, 6, 6); }
    g.fillStyle = "#00000040"; g.fillRect(2, 48, 44, 3);
  });
  return cv;
};
if (typeof shopTab === "function") { // the shop screen keeps its room
  var _shopTabOW = shopTab;
  shopTab = function (b, s) {
    var keep = shopCanvas; shopCanvas = shopRoom;
    try { return _shopTabOW(b, s); } finally { shopCanvas = keep; }
  };
}

// ---- v0.29: keep floating buttons from sitting on each other ----
// Each floater tries a few spots in order and takes the first one that touches no other visible control.
function ovFree(el, spots) {
  if (!el || el.hidden || getComputedStyle(el).display === "none") return;
  var mine = el.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  var others = Array.prototype.filter.call(document.querySelectorAll("button,#joy,.spiritbar,#hud,.hud"), function (o) {
    if (o === el || el.contains(o) || o.contains(el)) return false;
    var r = o.getBoundingClientRect(); if (!r.width || !r.height) return false;
    var cs = getComputedStyle(o); return cs.visibility !== "hidden" && cs.display !== "none" && +cs.opacity !== 0;
  }).map(function (o) { return o.getBoundingClientRect(); });
  function hits(x, y) { return others.some(function (r) { return x < r.right + 6 && x + mine.width > r.left - 6 && y < r.bottom + 6 && y + mine.height > r.top - 6; }); }
  for (var i = 0; i < spots.length; i++) {
    var s = spots[i](mine, W, H); if (!s) continue;
    var x = Math.max(4, Math.min(W - mine.width - 4, s[0])), y = Math.max(4, Math.min(H - mine.height - 4, s[1]));
    if (!hits(x, y)) { el.style.left = x + "px"; el.style.top = y + "px"; el.style.right = "auto"; el.style.bottom = "auto"; return; }
  }
}
function ovRect(id) { var e = $(id); if (!e) return null; var r = e.getBoundingClientRect(); return r.width ? r : null; }
function ovPlace() {
  if (!document.body.classList.contains("adventure")) return;
  var joy = ovRect("joy"), loc = ovRect("locate");
  // dash: left of the locate button, else above the pad's right edge, else above the pad
  // the top of the lower right-hand column of buttons (scroll + locate)
  var colTop = loc && Array.prototype.reduce.call(document.querySelectorAll("button"), function (t, b) {
    if (b.id === "dashbtn") return t; var r = b.getBoundingClientRect();
    return r.width && Math.abs(r.left - loc.left) < 30 && r.top > innerHeight * .45 && r.top < t ? r.top : t;
  }, loc.top);
  ovFree($("dashbtn"), [
    function (m) { return loc && [loc.left + (loc.width - m.width) / 2, colTop - m.height - 16]; },
    function (m) { return loc && [loc.left - m.width - 12, loc.top + (loc.height - m.height) / 2]; },
    function (m) { return loc && [loc.left + (loc.width - m.width) / 2, loc.top - m.height - 12]; },
    function (m) { return joy && [joy.right - m.width, joy.top - m.height - 12]; },
    function (m) { return joy && [joy.left, joy.top - m.height - 12]; },
    function (m, W, H) { return [W - m.width - 14, H * .45]; }
  ]);
  // the alarm warning: above the pad, else top-left under the header
  var w = $("warn");
  if (w && !w.hidden) { w.style.position = "fixed"; ovFree(w, [
    function (m) { return joy && [joy.left, joy.top - m.height - 84]; },
    function (m) { return joy && [joy.left, joy.top - m.height - 10]; },
    function (m, W, H) { return [12, H * .35]; },
    function (m, W, H) { return [12, H * .5]; }
  ]); }
  var d = $("dashbtn"); if (d && !d.hidden) d.style.visibility = "";
}
setInterval(ovPlace, 800);
addEventListener("resize", function () { setTimeout(ovPlace, 100); });

// ---- v0.29b: north stays up while exploring, and sprite sizes follow the zoom smoothly (no jump after a pinch) ----
(function () {
  var _on = worldOn, _off = worldOff;
  worldOn = function () { var r = _on.apply(this, arguments); try { map.lockNorth && map.lockNorth(true); } catch (e) {} return r; };
  worldOff = function () { var r = _off.apply(this, arguments); try { map.lockNorth && map.lockNorth(false); } catch (e) {} return r; };
  if (window.WD && WD.on) setTimeout(function () { try { map.lockNorth && map.lockNorth(true); } catch (e) {} }, 1500);
  var last = -1;
  (function frame() {
    try {
      if (document.body.classList.contains("adventure") && map && map.rawZoom) {
        var z = map.rawZoom() + 1;
        if (Math.abs(z - last) > .01) { last = z; var tz = Math.max(.16, Math.min(1, Math.pow(2, (z - 17) * .4)));
          document.body.style.setProperty("--tz", tz.toFixed(3)); document.body.classList.toggle("tzsmall", tz < .5); }
      }
    } catch (e) {}
    requestAnimationFrame(frame);
  })();
})();

// ---- in-game danger warning, with "don't show this again" ----
function owNoWarn() { try { return localStorage.getItem("wmt.nodanger") === "1"; } catch (e) { return false; } }
function owDanger(s, args) {
  var box = el("div", "dexcard"), inner = el("div", "gcard dangerbox");
  inner.append(el("h3", "", "A mighty foe"), el("p", "", "This " + s.name + " is level " + s.dlv + ", far stronger than you (level " + ((G.st && G.st.level) || 1) + "). Strong foes hit harder and take less from you."));
  var lab = el("label", "dangerskip"), cb = el("input"); cb.type = "checkbox"; lab.append(cb, document.createTextNode(" Don't show this again"));
  inner.append(lab);
  var go = btn("Fight anyway", function () { if (cb.checked) try { localStorage.setItem("wmt.nodanger", "1"); } catch (e) {} box.remove(); encounter(Object.assign({}, args, {braved: true})); });
  var no = btn("Back away", function () { if (cb.checked) try { localStorage.setItem("wmt.nodanger", "1"); } catch (e) {} box.remove(); }); no.className = "plain";
  inner.append(go, no); box.append(inner); box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box);
}

// ---- v0.29b: level gaps matter. Each level a foe is above you: it gets +1% and you get -1%; below you, the other way round.
// From hero level 60 the swing is halved, since levels come slower. Your HP is never cut (only how hard you hit and how well you guard).
var _battleStartLvGap = battleStart;
battleStart = function (fight) {
  var r = _battleStartLvGap.apply(this, arguments);
  try {
    if (!B || !B.foes || !B.party || B.lvGap) return r;
    var me = (G.st && G.st.level) || 1, k = me >= 60 ? .005 : .01, worst = 0;
    B.foes.forEach(function (f) {
      var d = (f.lv || me) - me; worst = Math.max(worst, d);
      var m = Math.max(.5, Math.min(2, 1 + k * d));
      ["mhp", "hp", "atk", "mag", "def", "mdef"].forEach(function (q) { if (f[q] != null) f[q] = Math.max(1, Math.round(f[q] * m)); });
    });
    var avg = B.foes.reduce(function (a, f) { return a + ((f.lv || me) - me); }, 0) / B.foes.length;
    var hm = Math.max(.5, Math.min(1.5, 1 - k * avg));
    B.party.forEach(function (p) { ["atk", "mag", "def", "mdef"].forEach(function (q) { if (p[q] != null) p[q] = Math.max(1, Math.round(p[q] * hm)); }); });
    B.lvGap = {foe: 1 + k * avg, you: hm};
    if (Math.abs(avg) >= 3) blog(avg > 0 ? "The foes outclass you: they are " + Math.round(k * avg * 100) + "% stronger, you " + Math.round(k * avg * 100) + "% weaker" : "You outclass the foes: you are " + Math.round(-k * avg * 100) + "% stronger");
  } catch (e) { console.warn(e); }
  return r;
};
