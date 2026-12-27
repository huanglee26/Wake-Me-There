"use strict";
/* v0.53: the sky over the adventure map follows the real weather where you are.
   Clouds (how many follow the live cloud cover, and they drift with the real wind), rain, downpours, thunderstorms with lightning,
   tropical cyclones (typhoon, hurricane or cyclone by region), gales, snow, blizzards, hail, fog, heat haze and deep frost.
   The season sets the land's look: wet and dry seasons in the tropics, four seasons elsewhere (south of the equator they turn).
   One half-resolution canvas over the map, drawn only while the adventure map shows. Options > Display: Clouds, Weather effects, Seasons. */
var WXFX = {clouds: true, weather: true, season: true, cv: null, g: null, raf: 0, t: 0, parts: [], cl: [], fog: [], flash: 0, nextBolt: 0, bolt: null, kind: "", W: 0, H: 0};
try { var _wf = JSON.parse(localStorage.getItem("wmt.wxfx") || "{}"); ["clouds", "weather", "season"].forEach(function (k) { if (_wf[k] === false) WXFX[k] = false; }); } catch (e) {}
function wxfxSave() { try { localStorage.setItem("wmt.wxfx", JSON.stringify({clouds: WXFX.clouds, weather: WXFX.weather, season: WXFX.season})); } catch (e) {} }

// ---------- severe weather: names, battle effects and a plain safety note ----------
var WX_SEV = {
  cyclone: {name: "", txt: "wind +30%, water +20%", el: {wind: 1.3, water: 1.2}, warn: " winds near you. Stay indoors and safe: battles, dungeons and card duels all work from home."},
  gale: {name: "Gale", txt: "wind +25%", el: {wind: 1.25}, warn: "Gale winds near you. Take care outdoors."},
  blizzard: {name: "Blizzard", txt: "ice +20%, fire −10%", el: {ice: 1.2, fire: .9}, warn: "Blizzard near you. Stay warm and indoors."},
  hail: {name: "Hailstorm", txt: "earth +20%", el: {earth: 1.2}, warn: "Hail near you. Take shelter."},
  downpour: {name: "Downpour", txt: "water +20%", el: {water: 1.2}, warn: "Heavy rain near you. Watch for floods."},
  heat: {name: "Heat Wave", txt: "fire +25%, ice −15%", el: {fire: 1.25, ice: .85}, warn: "Heat wave. Drink water and rest in the shade."},
  freeze: {name: "Deep Freeze", txt: "ice +25%, fire −15%", el: {ice: 1.25, fire: .85}, warn: "Deep freeze. Dress warmly."}
};
/** The weather's element effects with severe weather merged in, each element once: "thunder +40%, wind +56%, water +20%". */
function wxEffectsText(max) {
  var f = WX_FX[WX.kind] || {el: {}}, s = WX.sev && WX_SEV[WX.sev], all = Object.assign({}, f.el || {});
  if (s) Object.keys(s.el).forEach(function (t) { all[t] = (all[t] || 1) * s.el[t]; });
  var out = Object.keys(all).map(function (t) { var k = all[t]; return t + (k >= 1 ? " +" : " −") + Math.round(Math.abs(k - 1) * 100) + "%"; });
  if (f.dodge) out.push("dodge +" + Math.round(f.dodge * 100) + "%");
  if (max && out.length > max) { var mag = function (x) { return +(x.match(/(\d+)%/) || [0, 0])[1]; }; out = out.slice().sort(function (a, b) { return mag(b) - mag(a); }).slice(0, max); } // the strongest effects only
  return out.join(", ");
}
function wxSevName() { var s = WX.sev && WX_SEV[WX.sev]; return !s ? "" : WX.sev === "cyclone" ? (WX.cyclone || "Cyclone") : s.name; }
// severe weather adds its own element effects on top of the base weather
(function () {
  if (typeof wxMult !== "function") return;
  var _m = wxMult;
  wxMult = function (types) { var k = _m.apply(this, arguments), s = WX.sev && WX_SEV[WX.sev]; if (s && types) types.forEach(function (t) { if (s.el[t]) k *= s.el[t]; }); return k; };
})();

// ---------- the season, from the month and your latitude ----------
function wxSeason() {
  var o = (typeof worldOrigin === "function" && worldOrigin()) || (window.st && st.here) || null, lat = o ? o.lat : 15, m = window.WXFX_MONTH != null ? WXFX_MONTH : new Date().getMonth(); // 0 = January (WXFX_MONTH: tests)
  if (Math.abs(lat) < 23.5) { // tropics: rains with the high sun
    var wet = lat >= 0 ? (m >= 5 && m <= 10) : (m >= 10 || m <= 3);
    return wet ? {id: "wet", name: "Wet season"} : {id: "dry", name: "Dry season"};
  }
  var q = lat >= 0 ? m : (m + 6) % 12;
  return q >= 2 && q <= 4 ? {id: "spring", name: "Spring"} : q >= 5 && q <= 7 ? {id: "summer", name: "Summer"} : q >= 8 && q <= 10 ? {id: "autumn", name: "Autumn"} : {id: "winter", name: "Winter"};
}
var WX_SEASON_TINT = {wet: "rgba(40,120,90,.06)", dry: "rgba(255,190,110,.07)", spring: "rgba(255,190,220,.05)", summer: "rgba(255,210,120,.05)", autumn: "rgba(230,130,50,.08)", winter: "rgba(200,225,255,.10)"};

// ---------- what to draw ----------
function wxLook() {
  var f = window.WXFX_FORCE || {}, k = f.kind || WX.kind || "", sev = f.sev !== undefined ? f.sev : WX.sev || "";
  var cloud = f.cloud != null ? f.cloud : WX.cloud != null ? WX.cloud : ({clear: 8, cloudy: 75, fog: 90, rain: 85, storm: 95, snow: 85})[k] || 0;
  var wind = f.wind != null ? f.wind : WX.wind || 8, gust = f.gust != null ? f.gust : WX.gust || wind, dir = f.wdir != null ? f.wdir : WX.wdir != null ? WX.wdir : 90;
  if (sev === "cyclone") cloud = 100;
  var to = (dir + 180) * Math.PI / 180; // wind blows toward this bearing
  return {kind: k, sev: sev, cloud: cloud, wind: wind, gust: gust, vx: Math.sin(to), vy: -Math.cos(to), day: f.day != null ? f.day : WX.day !== false};
}
function wxfxSize() {
  var mp = $("map"); if (!mp || !WXFX.cv) return;
  var w = Math.max(1, Math.round(mp.clientWidth / 2)), h = Math.max(1, Math.round(mp.clientHeight / 2));
  if (w !== WXFX.W || h !== WXFX.H) { WXFX.cv.width = WXFX.W = w; WXFX.cv.height = WXFX.H = h; WXFX.kind = ""; }
}
function wxfxMake() {
  var mp = $("map"); if (!mp) return false;
  if (WXFX.cv && WXFX.cv.parentNode === mp && WXFX.sizeAt && Date.now() - WXFX.sizeAt < 1000) return true; // size read once a second
  WXFX.sizeAt = Date.now();
  if (!WXFX.cv || !mp.contains(WXFX.cv)) {
    WXFX.cv = document.createElement("canvas"); WXFX.cv.id = "wxcv"; WXFX.cv.setAttribute("aria-hidden", "true");
    mp.append(WXFX.cv); WXFX.g = WXFX.cv.getContext("2d"); WXFX.W = WXFX.H = 0;
  }
  wxfxSize(); return true;
}
// a soft cloud built from overlapping round puffs, drawn once per size
function wxCloudSprite(r, dark) {
  var c = document.createElement("canvas"), s = Math.ceil(r * 2.6); c.width = s * 2; c.height = s; var g = c.getContext("2d");
  for (var i = 0; i < 7; i++) {
    var x = s * (.35 + Math.random() * 1.3), y = s * (.35 + Math.random() * .3), rr = r * (.45 + Math.random() * .5);
    var gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, dark); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
  }
  return c;
}
/** Where the cloud field sits on screen: an anchor on the land, projected each frame, and the zoom since the clouds formed. */
function wxMapOff(W, H) {
  var A = WXFX.anc, z = 0, P = null;
  try { z = map.rawZoom ? map.rawZoom() : map.zoom(); } catch (e) {}
  try {
    if (!A) { var c0 = map.center(); A = WXFX.anc = {lat: c0.lat, lon: c0.lon, z: z}; }
    P = map.project(A.lat, A.lon);
    if (!P || !isFinite(P.x) || Math.abs(P.x) > 6000 || Math.abs(P.y) > 6000) { // far from the anchor: re-anchor without a jump
      var c1 = map.center(), Q = map.project(c1.lat, c1.lon), s0 = Math.max(.6, Math.min(1.8, Math.pow(2, z - A.z)));
      if (P && isFinite(P.x)) { var dx = (P.x - Q.x) / s0, dy = (P.y - Q.y) / s0; WXFX.cl.forEach(function (c) { c.x += dx; c.y += dy; }); }
      A = WXFX.anc = {lat: c1.lat, lon: c1.lon, z: A.z}; P = Q;
    }
  } catch (e) { P = null; }
  if (!P) return {x: W / 2, y: H / 2, s: 1};
  var r = WXFX.cv.getBoundingClientRect(), mr = (document.querySelector("#map") || WXFX.cv).getBoundingClientRect();
  return {x: P.x + mr.left - r.left, y: P.y + mr.top - r.top, s: Math.max(.6, Math.min(1.8, Math.pow(2, z - A.z)))};
}
function wxfxSeed(L) {
  var W = WXFX.W, H = WXFX.H, wet = /rain|storm/.test(L.kind), sev = L.sev;
  // clouds: shadows on the land; storms and cyclones darker and more of them
  var n = Math.round(L.cloud / 100 * 8) + (sev === "cyclone" ? 6 : 0), shade = sev === "cyclone" ? .34 : L.kind === "storm" ? .3 : wet ? .24 : .17;
  WXFX.cl = []; WXFX.anc = null;
  for (var i = 0; i < n; i++) { var r = (40 + Math.random() * 50) * (W / 206); WXFX.cl.push({x: Math.random() * (W + 360) - (W + 360) / 2, y: Math.random() * (H + 300) - (H + 300) / 2, r: r, sp: .7 + Math.random() * .6, img: wxCloudSprite(r, "rgba(16,20,30," + (shade * (.7 + Math.random() * .5)).toFixed(3) + ")")}); }
  var big = 0; WXFX.cl.forEach(function (c) { big = Math.max(big, c.img.width, c.img.height); }); var SW = W + big + 40, SH = H + big + 40;
  WXFX.cl.forEach(function (c) { c.x = (Math.random() - .5) * SW; c.y = (Math.random() - .5) * SH; }); // spread over the whole repeating field
  // falling and drifting things
  WXFX.parts = [];
  var rainN = sev === "cyclone" ? 360 : sev === "downpour" ? 280 : L.kind === "storm" ? 230 : L.kind === "rain" ? 130 : 0;
  var snowN = L.kind === "snow" ? (sev === "blizzard" ? 320 : 130) : 0;
  for (var a = 0; a < rainN; a++) WXFX.parts.push({t: "r", x: Math.random() * W, y: Math.random() * H, v: .8 + Math.random() * .5, l: 6 + Math.random() * 6});
  for (var b = 0; b < snowN; b++) WXFX.parts.push({t: "s", x: Math.random() * W, y: Math.random() * H, v: .5 + Math.random() * .7, r: .7 + Math.random() * 1.3, ph: Math.random() * 7});
  if (sev === "hail") for (var c = 0; c < 70; c++) WXFX.parts.push({t: "h", x: Math.random() * W, y: Math.random() * H, v: 1 + Math.random() * .4});
  if (sev === "gale" || sev === "cyclone") for (var d = 0; d < (sev === "cyclone" ? 30 : 34); d++) WXFX.parts.push({t: "g", x: Math.random() * W, y: Math.random() * H, v: .8 + Math.random() * .8, l: 18 + Math.random() * 30});
  if (sev === "gale") for (var e = 0; e < 26; e++) WXFX.parts.push({t: "leaf", x: Math.random() * W, y: Math.random() * H, v: .6 + Math.random() * .8, ph: Math.random() * 7, c: ["#7a9a3c", "#a7742e", "#5d7f35"][e % 3]});
  WXFX.fog = [];
  if (L.kind === "fog" || sev === "blizzard") for (var f = 0; f < 6; f++) WXFX.fog.push({x: Math.random() * W, y: Math.random() * H, rx: W * (.5 + Math.random() * .5), ry: H * (.1 + Math.random() * .1), sp: .3 + Math.random() * .4});
  // the season's own drifting things, only in calm weather
  WXFX.sea = WXFX.season ? wxSeason() : null;
  if (WXFX.sea && !sev && !rainN && !snowN && (WXFX.sea.id === "spring" || WXFX.sea.id === "autumn")) for (var s = 0; s < 12; s++) WXFX.parts.push({t: WXFX.sea.id === "spring" ? "petal" : "leaf", x: Math.random() * W, y: Math.random() * H, v: .25 + Math.random() * .3, ph: Math.random() * 7, c: WXFX.sea.id === "spring" ? "#f7c6d9" : ["#d9822b", "#b5531c", "#e0a83a"][s % 3]});
}
function wxfxOn() {
  // offsetParent makes the browser lay the page out again: ask it at most twice a second (it was every frame)
  var now = Date.now();
  if (!WXFX.visAt || now - WXFX.visAt > 500) { WXFX.visAt = now; var mp = $("map"); WXFX.vis = !!(mp && mp.offsetParent !== null); }
  return document.body.classList.contains("adventure") && !document.hidden && WXFX.vis && (WXFX.clouds || WXFX.weather || WXFX.season);
}
function wxfxFrame(now) {
  WXFX.raf = 0;
  if (!wxfxOn()) { if (WXFX.cv) WXFX.cv.style.display = "none"; return; }
  if (!wxfxMake()) return;
  // 30 frames a second is smooth for rain, snow and clouds, and half the work of 60
  if (WXFX.drawn && now - WXFX.drawn < 30) { WXFX.raf = requestAnimationFrame(wxfxFrame); return; }
  WXFX.drawn = now;
  if (WXFX.cv.style.display) WXFX.cv.style.display = "";
  var L = wxLook(), key = L.kind + "|" + L.sev + "|" + Math.round(L.cloud / 10) + "|" + WXFX.clouds + WXFX.weather + WXFX.season;
  if (key !== WXFX.kind) { WXFX.kind = key; wxfxSeed(L); }
  var dt = Math.min(.05, (now - (WXFX.t || now)) / 1000); WXFX.t = now;
  var g = WXFX.g, W = WXFX.W, H = WXFX.H, sev = WXFX.weather ? L.sev : "", t = now / 1000;
  g.clearRect(0, 0, W, H);
  // the season's light over the land
  if (WXFX.season && WXFX.sea) { g.fillStyle = WX_SEASON_TINT[WXFX.sea.id]; g.fillRect(0, 0, W, H); }
  // weather gloom: overcast skies, storms and cyclones darken the land
  if (WXFX.weather) {
    var gloom = sev === "cyclone" ? .3 : L.kind === "storm" ? .2 : /rain|snow/.test(L.kind) ? .1 : L.kind === "fog" ? 0 : L.cloud > 60 ? .05 : 0;
    if (gloom) { g.fillStyle = "rgba(20,26,38," + gloom + ")"; g.fillRect(0, 0, W, H); }
    if (L.kind === "fog") { g.fillStyle = "rgba(225,232,238,.16)"; g.fillRect(0, 0, W, H); }
    if (sev === "heat") { var hp = .07 + Math.sin(t * .8) * .025; g.fillStyle = "rgba(255,140,40," + hp.toFixed(3) + ")"; g.fillRect(0, 0, W, H); }
    if (sev === "freeze" || (sev === "blizzard")) { var fr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .7); fr.addColorStop(0, "rgba(220,240,255,0)"); fr.addColorStop(1, "rgba(225,242,255,.42)"); g.fillStyle = fr; g.fillRect(0, 0, W, H); }
  }
  // gusts: a cyclone's wind swings back and forth
  var sway = sev === "cyclone" ? 1 + Math.sin(t * 1.7) * .45 + Math.sin(t * 4.1) * .2 : sev === "gale" ? 1 + Math.sin(t * 2.3) * .3 : 1;
  var drift = (3 + L.wind * .35) * sway * (W / 206);
  // cloud shadows drifting with the wind
  // they sit over the land: panning and zooming the map carries them along (wxMapOff)
  if (WXFX.clouds && WXFX.cl.length) { var mo = wxMapOff(W, H), big = 0; WXFX.cl.forEach(function (c) { big = Math.max(big, c.img.width, c.img.height); });
    var mx = big * mo.s / 2 + 20, PW = W + 2 * mx, PH = H + 2 * mx; // a cloud leaves one edge fully before it comes back at the other
    WXFX.cl.forEach(function (c) {
      c.x += L.vx * drift * c.sp * dt / mo.s; c.y += L.vy * drift * c.sp * dt / mo.s;
      var w = c.img.width * mo.s, h = c.img.height * mo.s;
      var x = ((mo.x + c.x * mo.s + mx) % PW + PW) % PW - mx - w / 2, y = ((mo.y + c.y * mo.s + mx) % PH + PH) % PH - mx - h / 2;
      g.drawImage(c.img, x, y, w, h);
    });
  }
  if (WXFX.weather && WXFX.fog.length) WXFX.fog.forEach(function (f) {
    f.x += (L.vx * 6 + 3) * f.sp * dt; if (f.x - f.rx > W) f.x = -f.rx;
    var gr = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.rx); gr.addColorStop(0, "rgba(235,240,245,.34)"); gr.addColorStop(1, "rgba(235,240,245,0)");
    g.save(); g.scale(1, f.ry / f.rx); g.fillStyle = gr; g.beginPath(); g.arc(f.x, f.y * f.rx / f.ry, f.rx, 0, 7); g.fill(); g.restore();
  });
  // rain, snow, hail, wind lines and leaves
  var lean = L.vx * Math.min(1.4, .15 + L.wind / 45) * sway;
  g.lineCap = "round";
  WXFX.parts.forEach(function (p) {
    if (p.t === "r" && WXFX.weather) {
      var fall = 330 * p.v * (W / 206); p.y += fall * dt; p.x += fall * lean * dt;
      if (p.y > H) { p.y = -p.l; p.x = Math.random() * (W + 80) - 40; } if (p.x > W + 20) p.x = -10; else if (p.x < -20) p.x = W + 10;
      g.strokeStyle = sev === "cyclone" ? "rgba(205,218,235,.42)" : "rgba(200,214,235,.34)"; g.lineWidth = .8;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - lean * p.l, p.y - p.l); g.stroke();
    } else if (p.t === "s" && WXFX.weather) {
      var sf = 28 * p.v * (W / 206) * (sev === "blizzard" ? 2.2 : 1); p.y += sf * dt; p.x += (Math.sin(t * 1.3 + p.ph) * 8 + lean * sf * (sev === "blizzard" ? 2.5 : 1)) * dt;
      if (p.y > H) { p.y = -3; p.x = Math.random() * W; } if (p.x > W + 5) p.x = -4; else if (p.x < -5) p.x = W + 4;
      g.fillStyle = "rgba(250,252,255,.85)"; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
    } else if (p.t === "h" && WXFX.weather) {
      var hf = 380 * p.v * (W / 206); p.y += hf * dt; p.x += hf * lean * .5 * dt;
      if (p.y > H) { p.y = -4; p.x = Math.random() * W; }
      g.fillStyle = "rgba(240,246,255,.9)"; g.beginPath(); g.arc(p.x, p.y, 1.2, 0, 7); g.fill();
    } else if (p.t === "g" && WXFX.weather) {
      var gf = (90 + L.gust * 1.6) * p.v * sway * (W / 206); p.x += L.vx * gf * dt; p.y += L.vy * gf * dt;
      if (p.x > W + p.l) p.x = -p.l; else if (p.x < -p.l) p.x = W + p.l; if (p.y > H + p.l) p.y = -p.l; else if (p.y < -p.l) p.y = H + p.l;
      g.strokeStyle = "rgba(245,248,252,.4)"; g.lineWidth = .9; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - L.vx * p.l, p.y - L.vy * p.l); g.stroke();
    } else if ((p.t === "leaf" || p.t === "petal") && (sev ? WXFX.weather : WXFX.season)) {
      var lf = (sev ? 70 + L.wind : 14) * p.v * (W / 206); p.ph += dt * 2;
      p.x += (sev ? L.vx * lf : Math.sin(p.ph) * 10 + L.vx * 6) * dt; p.y += (sev ? L.vy * lf + Math.sin(p.ph * 2) * 20 : lf) * dt;
      if (p.y > H + 6) p.y = -6; else if (p.y < -8) p.y = H + 4; if (p.x > W + 6) p.x = -6; else if (p.x < -8) p.x = W + 4;
      g.save(); g.translate(p.x, p.y); g.rotate(p.ph); g.fillStyle = p.c; g.beginPath(); g.ellipse(0, 0, p.t === "petal" ? 1.8 : 2.4, p.t === "petal" ? 1.1 : 1.2, 0, 0, 7); g.fill(); g.restore();
    }
  });
  // lightning in thunderstorms, hailstorms and cyclones
  if (WXFX.weather && (L.kind === "storm" || sev === "cyclone" || sev === "hail")) {
    if (!WXFX.nextBolt) WXFX.nextBolt = now + 3000 + Math.random() * 6000;
    if (now > WXFX.nextBolt) {
      WXFX.nextBolt = now + (sev === "cyclone" ? 2500 : 4500) + Math.random() * 8000; WXFX.flash = 1;
      WXFX.bolt = Math.random() < .55 ? wxBolt(W, H) : null; WXFX.boltAt = now;
      if (typeof sfx === "function") setTimeout(function () { sfx("rumble"); }, 400 + Math.random() * 1500);
    }
    if (WXFX.flash > 0) {
      var calm = window.M3 && M3.calm, fl = calm ? WXFX.flash * .25 : WXFX.flash * (now - WXFX.boltAt < 90 ? 1 : now - WXFX.boltAt < 160 ? .3 : .8); // Reduce motion: a soft glow, no flicker
      g.fillStyle = "rgba(235,240,255," + (fl * .38).toFixed(3) + ")"; g.fillRect(0, 0, W, H);
      if (WXFX.bolt && now - WXFX.boltAt < 260) { g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 1.4; g.beginPath(); WXFX.bolt.forEach(function (q, i) { i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); }
      WXFX.flash = Math.max(0, WXFX.flash - dt * 3.2);
    }
  }
  WXFX.raf = requestAnimationFrame(wxfxFrame);
}
function wxBolt(W, H) { var x = W * (.15 + Math.random() * .7), y = 0, pts = [[x, y]]; while (y < H * (.45 + Math.random() * .3)) { y += 6 + Math.random() * 12; x += (Math.random() - .5) * 14; pts.push([x, y]); } return pts; }
function wxfxKick() { if (!WXFX.raf && wxfxOn()) WXFX.raf = requestAnimationFrame(wxfxFrame); }
setInterval(wxfxKick, 1000);
document.addEventListener("visibilitychange", wxfxKick);
addEventListener("resize", function () { WXFX.sizeAt = 0; WXFX.visAt = 0; if (WXFX.cv) wxfxSize(); });

// ---------- the weather tag and the severe weather note ----------
(function () {
  wxCheck = function (force) {
    if (!(window.WD && WD.on) || (!force && Date.now() - WX.at < 30 * 60000)) return;
    var o = worldOrigin(); if (!o) return;
    WX.at = Date.now();
    setTimeout(function () {
      var r = {}; try { r = JSON.parse(Phone.game("weather", JSON.stringify({lat: o.lat, lon: o.lon})) || "{}"); } catch (e) {}
      var w = r.weather; if (!w || !w.kind) return;
      ["kind", "day", "temp", "cloud", "wind", "gust", "wdir", "rain", "sev", "cyclone", "code"].forEach(function (k) { if (w[k] !== undefined) WX[k] = w[k]; });
      wxDraw(); wxfxKick();
    }, 50);
  };
  var _draw = wxDraw;
  wxDraw = function () {
    _draw.apply(this, arguments);
    var tag = $("wxtag"), s = WX.sev && WX_SEV[WX.sev];
    if (tag && s) { tag.textContent = wxSevName() + (WX.temp != null ? " " + Math.round(WX.temp) + "°" : "") + " · " + wxEffectsText(); tag.classList.add("severe"); }
    else if (tag) tag.classList.remove("severe");
    if (s) { var day = new Date().toDateString(), seen = ""; try { seen = localStorage.getItem("wmt.sevseen") || ""; } catch (e) {}
      if (seen !== day + WX.sev) { try { localStorage.setItem("wmt.sevseen", day + WX.sev); } catch (e) {} if (typeof toast === "function") toast((WX.sev === "cyclone" ? wxSevName() : "") + s.warn); } }
  };
})();

// ---------- Options > Display ----------
(function () {
  if (typeof m3Groups !== "function") return;
  var _g = m3Groups;
  m3Groups = function () {
    var g = _g.apply(this, arguments), mk = function (id, label, help, key) {
      return {id: id, label: label, help: help, kind: "pick", vals: ["Off", "On"], get: function () { return WXFX[key] ? 1 : 0; }, set: function (v) { WXFX[key] = !!v; WXFX.kind = ""; wxfxSave(); wxfxKick(); }};
    };
    if (g.display) g.display.rows.push(
      mk("wxclouds", "Clouds", "Cloud shadows drift over the adventure map with the real wind and cloud cover where you are.", "clouds"),
      mk("wxweather", "Weather effects", "Rain, thunderstorms, typhoons and other storms, snow, hail, fog and heat, from the live weather where you are.", "weather"),
      mk("wxseason", "Seasons", "The land follows the season: wet and dry in the tropics, spring to winter elsewhere.", "season"));
    return g;
  };
})();
