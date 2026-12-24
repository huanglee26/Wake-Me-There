"use strict";
/* Real life as gameplay, more varied battles, and goals that last: weather, shrines, roads, the passport, titles, seasons,
   the endless tower, weekly weak spots, chains, boss mechanics and battle rows. */

// ---------- weather: asked from the phone (Open-Meteo) every 30 minutes while you explore ----------
var WX = {kind: "", day: true, temp: null, at: 0};
var WX_FX = {
  rain: {name: "Rain", txt: "thunder +20%, fire −20%", el: {thunder: 1.2, fire: .8}},
  storm: {name: "Storm", txt: "thunder +40%, wind +20%", el: {thunder: 1.4, wind: 1.2}},
  snow: {name: "Snow", txt: "ice +25%, fire −15%", el: {ice: 1.25, fire: .85}},
  fog: {name: "Fog", txt: "everyone dodges more", el: {}, dodge: .06},
  clear: {name: "Clear", txt: "light +15% by day, dark +15% at night", el: {}},
  cloudy: {name: "Cloudy", txt: "no effect", el: {}}};
function wxCheck(force) {
  if (!(window.WD && WD.on) || (!force && Date.now() - WX.at < 30 * 60000)) return;
  var o = worldOrigin(); if (!o) return;
  WX.at = Date.now();
  setTimeout(function () { // off the main moment: the phone asks the weather service
    var r = {}; try { r = JSON.parse(Phone.game("weather", JSON.stringify({lat: o.lat, lon: o.lon})) || "{}"); } catch (e) {}
    if (r.weather && r.weather.kind) { WX.kind = r.weather.kind; WX.day = r.weather.day; WX.temp = r.weather.temp; wxDraw(); }
  }, 50);
}
function wxDraw() {
  var tag = $("wxtag"), f = WX_FX[WX.kind];
  if (!tag) { tag = el("div"); tag.id = "wxtag"; document.body.append(tag); }
  tag.hidden = !f;
  if (f) tag.textContent = f.name + (WX.temp != null ? " " + Math.round(WX.temp) + "°" : "") + " · " + (WX.kind === "clear" ? (WX.day ? "light +15%" : "dark +15%") : f.txt);
}
setInterval(function () { wxCheck(false); }, 60000);
var _worldOnLife = worldOn;
worldOn = function () { _worldOnLife.apply(this, arguments); wxCheck(true); setTimeout(shrineFind, 2500); };
function wxMult(types) {
  var f = WX_FX[WX.kind], k = 1; if (!f || !types) return 1;
  types.forEach(function (t) { if (f.el[t]) k *= f.el[t]; });
  if (WX.kind === "clear") { if (WX.day && types.indexOf("light") >= 0) k *= 1.15; if (!WX.day && types.indexOf("dark") >= 0) k *= 1.15; }
  return k;
}

// ---------- shrines: famous places nearby, prayed at once each, in person ----------
var SHRINE_CLS = /^(attraction|monument|memorial|castle|museum|place_of_worship|religion|historic|ruins|viewpoint|archaeological_site|artwork|fort)$/;
var SHRINES = [];
function shrineFind() {
  if (!(window.WD && WD.on) || !map || !map.places) return;
  var o = worldOrigin(); if (!o) return;
  var mine = (G.st && G.st.hero && G.st.hero.shrines) || {}, seen = {};
  SHRINES = map.places().filter(function (p) { return p.name && (SHRINE_CLS.test(p.cls) || SHRINE_CLS.test(p.sub)); }).map(function (p) {
    var key = (p.name + ":" + Math.round(p.lat * 1000) + ":" + Math.round(p.lon * 1000)).replace(/[^A-Za-z0-9:_-]/g, "").slice(0, 60);
    return {id: "shrine:" + key, key: key, name: p.name, lat: p.lat, lon: p.lon, d: metresApart(o, p), done: !!mine[key]};
  }).filter(function (s) { if (seen[s.key] || s.d > 1500) return false; seen[s.key] = 1; return true; })
    .sort(function (a, b) { return (a.done - b.done) || (a.d - b.d); }).slice(0, 3);
}
setInterval(shrineFind, 20000);
function shrineThings(list) {
  SHRINES.forEach(function (s) {
    list.push({id: s.id, lat: s.lat, lon: s.lon, make: function () { var d = thingEl("shrine" + (s.done ? " done" : ""), ico("star", 30), s.done ? "Prayed" : "Shrine"); return d; }});
  });
}
// the map's thing list is built inside worldTick2; wrap map.things once it exists so shrines ride along
setInterval(function () {
  if (!map || !map.things || map.things._life) return;
  var orig = map.things;
  map.things = function (list, tap) { if (window.WD && WD.on && list && list.length) shrineThings(list); return orig.call(map, list, tap); };
  map.things._life = true;
}, 1000);
var _worldTapLife = worldTap;
worldTap = function (id) {
  if (String(id).indexOf("shrine:") !== 0) return _worldTapLife(id);
  var s = SHRINES.filter(function (x) { return x.id === id; })[0]; if (!s) return;
  var o = worldOrigin(), card = $("gpop"), box = $("gpopin"), here = st.here, d = here ? Math.round(metresApart(here, s)) : 9999;
  box.replaceChildren();
  var row = el("div", "gprow"), t = el("span"), n = Object.keys((G.st.hero.shrines) || {}).length;
  t.append(el("b", "", s.name), el("small", "", (s.done ? "You prayed here. " : "") + d + " m from where you really are · shrines visited: " + n + " · every 5 make you 1% stronger (up to 10%)"));
  row.append(ico("star", 40), t); box.append(row);
  if (!s.done) {
    var go = btn(d <= 120 && !(o && (o.roam || o.spirit)) ? "Pray here" : "Walk there in person (" + d + " m)", function () {
      if (d > 120 || (o && (o.roam || o.spirit))) return toast("Shrines need you there in person, not your explorer or spirit");
      var r = gcall("shrine", {key: s.key, name: s.name, lat: s.lat, lon: s.lon});
      if (r.error) return;
      s.done = true; card.hidden = true;
      toast("Prayed at " + s.name + ". Shrines: " + r.shrine.n + (r.shrine.bonus ? " · +" + Math.round(r.shrine.bonus * 100) + "% to everything" : ""));
    }, true); go.className = "gbig"; box.append(go);
  }
  var x = btn("Close", function () { card.hidden = true; }); x.className = "plain"; box.append(x);
  card.hidden = false;
};

// ---------- the Guild: your roads, the endless tower and the season ----------
var _guildTabLife = guildTab;
guildTab = function (b, st) {
  var h = st.hero;
  // season
  var s = h.season || {}, tierXp = st.seasonTierXp || 150, tiers = st.seasonTiers || 30, tier = Math.min(tiers, Math.floor((s.xp || 0) / tierXp)), claimed = s.claimed || [];
  b.append(el("h2", "", s.name || "Season"));
  b.append(el("p", "sub", "Tier " + tier + " of " + tiers + " · " + (s.xp || 0) + " season XP. Wins, dungeons, road bosses, trips, shrines and new lands all count. A new season every two months."));
  b.append(bBar("xpbar", tier >= tiers ? 1 : (s.xp || 0) % tierXp, tier >= tiers ? 1 : tierXp));
  var tr = el("div", "seasontrack");
  for (var t = 1; t <= tiers; t++) (function (t) {
    var rw = (st.seasonRewards || [])[t - 1] || {}, got = claimed.indexOf(String(t)) >= 0, can = t <= tier && !got;
    var txt = rw.items ? Object.keys(rw.items).map(function (k) { return (gcat().shop[k] || {}).name + (rw.items[k] > 1 ? " ×" + rw.items[k] : ""); }).join(", ") : "";
    var c = el("button", "stier" + (got ? " got" : can ? " can" : ""));
    c.append(el("b", "", String(t)), el("small", "", (rw.coins ? rw.coins + " Lumens" + (txt ? ", " : "") : "") + txt));
    c.onclick = function () { if (!can) return toast(got ? "Already claimed" : "Reach tier " + t + " first"); var r = gcall("seasonclaim", {tier: t}); if (!r.error) { toast("Claimed tier " + t); gameDraw(); } };
    tr.append(c);
  })(t);
  b.append(tr);
  // roads
  var roads = h.roads || {}, keys = Object.keys(roads).sort(function (a, c) { return (roads[c].n || 0) - (roads[a].n || 0); });
  b.append(el("h2", "", "Your roads"));
  b.append(el("p", "sub", keys.length ? "Every stop you reach with the alarm is a road. Arrivals pay more for each week in a row, and every 5 arrivals a Warden waits there." : "Reach a stop with the alarm and it becomes one of your roads, with a streak, Lumens and a boss."));
  keys.slice(0, 8).forEach(function (k) {
    var r = roads[k];
    b.append(gearRow(ico("person", 28), r.name, r.n + " arrivals · " + (r.streak || 0) + " week streak" + (r.bosses ? " · " + r.bosses + " Wardens beaten" : ""), r.boss ? "Fight the Warden" : "", function () {
      var x = gcall("roadboss", {key: k}); if (x.error) return; $("game").hidden = true; battleStart(x.fight);
    }, !r.boss));
  });
  // the endless tower
  var tw = h.tower && h.tower.week === st.week ? h.tower : {floor: 1, best: 0};
  b.append(el("h2", "", "Endless tower"));
  b.append(el("p", "sub", "One fight per floor, harder each time, a floor lord every 10 floors and a prize every 5. It starts over each Monday. This week: floor " + tw.floor + " · best " + (tw.best || 0) + "."));
  var climb = btn("Climb to floor " + tw.floor, function () { var x = gcall("tower"); if (x.error) return; $("game").hidden = true; battleStart(x.fight); }); climb.className = "gbig"; b.append(climb);
  var board = [{name: (h.name || "You") + " (you)", f: tw.best || 0}].concat((window.FR && FR.friends || []).filter(function (f) { return f.hero && f.hero.tower; }).map(function (f) { return {name: f.name || f.hero.name, f: f.hero.tower}; }))
    .sort(function (a, c) { return c.f - a.f; });
  if (board.length > 1) { var lb = el("div", "gcard"); lb.append(el("b", "", "This week among friends")); board.slice(0, 8).forEach(function (x, i) { lb.append(el("small", "", (i + 1) + ". " + x.name + " · floor " + x.f)); }); b.append(lb); }
  _guildTabLife(b, st);
};

// ---------- the Hero tab: titles and the passport ----------
var LAND_NAMES = {PH: "Philippines", JP: "Japan", CN: "China", KR: "Korea", ID: "Indonesia", IE: "Ireland", GB: "Britain", NO: "Norway", DE: "Germany", GR: "Greece", MX: "Mexico",
  US: "United States", EG: "Egypt", IN: "India", TH: "Thailand", RU: "Russia", BR: "Brazil", AU: "Australia", FR: "France", VN: "Vietnam", MY: "Malaysia", NZ: "New Zealand",
  ZA: "South Africa", GH: "Ghana", PE: "Peru", PL: "Poland", IT: "Italy", ES: "Spain", IS: "Iceland", CA: "Canada",
  asia: "Asia", europe: "Europe", africa: "Africa", namerica: "North America", samerica: "South America", oceania: "Oceania", antarctica: "Antarctica"};
var _heroTabLife = heroTab;
heroTab = function (b, st) {
  _heroTabLife(b, st);
  var h = st.hero, ts = h.titles || [];
  b.append(el("h2", "", "Titles"));
  if (!ts.length) b.append(el("p", "sub", "Earn titles by travelling, walking, praying at shrines, visiting new lands, keeping road streaks and climbing the tower. Friends see the one you pick."));
  else {
    var seg = el("div", "seg titles");
    [""].concat(ts).forEach(function (t) { var x = btn(t || "None", function () { gcall("title", {t: t}); gameDraw(); }); x.setAttribute("aria-pressed", (h.title || "") === t); seg.append(x); });
    b.append(seg);
  }
  var pp = h.passport || {}, lands = Object.keys(pp);
  b.append(el("h2", "", "Passport"));
  b.append(el("p", "sub", "A stamp for every land you are in, in person: 100 Lumens and season XP for each new one."));
  var g = el("div", "passport");
  lands.forEach(function (k) { var s = el("div", "stamp"); s.append(el("b", "", LAND_NAMES[k] || k), el("small", "", new Date(pp[k]).toLocaleDateString())); g.append(s); });
  b.append(g);
};
setInterval(function () {
  var h = G.st && G.st.hero; if (!h || !h.newTitle) return;
  toast("New title: " + h.newTitle + " (pick it in the Hero tab)");
  var t = h.newTitle; h.newTitle = null; try { Phone.game("titleseen", "{}"); } catch (e) {}
}, 4000);
// show friends' titles on their map card
var _lvFriendCardLife = typeof lvFriendCard === "function" ? lvFriendCard : null;
if (_lvFriendCardLife) lvFriendCard = function (f, o) { _lvFriendCardLife(f, o); if (f.hero && f.hero.title) { var sm = $("gpopin").querySelector("small"); if (sm) sm.textContent = "“" + f.hero.title + "” · " + sm.textContent; } };

// ---------- battle variety ----------
// weekly weak spots: every monster gains one more weakness and one resistance, different each week
var ROT_TYPES = ["fire", "ice", "thunder", "wind", "light", "dark", "sword", "axe", "spear", "dagger", "bow", "staff", "gun", "whip", "fist", "hammer"];
function weekHash(s) { var w = (G.st && G.st.week) || "", h = 0; s = w + s; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
var _battleStartLife = battleStart;
battleStart = function (fight) {
  _battleStartLife(fight);
  if (!B) return;
  B.chain = 0; B.chainBy = null;
  (B.foes || []).forEach(function (f) {
    var m = gcat().monsters[f.id] || {}, weak = (f.weak || m.weak || []).slice(), h = weekHash(f.id || f.name);
    var extra = ROT_TYPES.filter(function (t) { return weak.indexOf(t) < 0; });
    if (extra.length) { var w = extra[h % extra.length]; weak.push(w); f.weekWeak = w; }
    var res = ROT_TYPES.filter(function (t) { return weak.indexOf(t) < 0; });
    if (res.length) f.resist = res[(h >> 4) % res.length];
    f.weak = weak;
  });
  // battle rows: heroes in the back take less from blows, and hit softer unless they shoot or cast
  var rows = read("rows", {});
  B.party.forEach(function (u, i) { u.row = rows[u.rid || (i === 0 ? "hero" : u.name)] || (i === 0 ? "front" : "front"); });
  if (WX.kind && WX_FX[WX.kind]) setTimeout(function () { var sv = window.WX_SEV && WX.sev && WX_SEV[WX.sev]; // v0.53: severe weather names itself
    blog(sv ? wxSevName() + ": " + wxEffectsText(2) : "Weather: " + (WX_FX[WX.kind].name + " · " + (WX.kind === "clear" ? (WX.day ? "light +15%" : "dark +15%") : WX_FX[WX.kind].txt))); }, 1400);
};
var _hurtLife = hurt;
hurt = function (src, t, d, o) {
  o = o || {};
  var types = o.types || [];
  d *= wxMult(types); // weather
  if (t && t.resist && types.indexOf(t.resist) >= 0 && !o.combo) { d *= .6; floatTxt(t, "Resist", "#9aa3ad"); }
  // rows
  if (o.phys && t && t.row === "back") d *= .7;
  if (o.phys && src && src.row === "back" && ["bow", "gun", "staff"].indexOf(src.wtype) < 0 && !o.magic) d *= .8;
  // chains: weak-spot hits by different heroes one after another build up
  var weakHit = src && src.side !== "foe" && t && t.side === "foe" && t.weak && types.some(function (x) { return t.weak.indexOf(x) >= 0; });
  if (src && src.side !== "foe" && !o.counter && !o.combo && B) {
    if (weakHit) {
      if (B.chainBy && B.chainBy !== src) { B.chain = Math.min(5, (B.chain || 0) + 1); d *= 1 + .15 * B.chain; floatTxt(t, "Chain ×" + (B.chain + 1), "#ff9a1f"); }
      B.chainBy = src;
    } else if (o.phys || o.magic) { B.chain = 0; B.chainBy = null; }
  }
  // boss wards: only the warded element breaks through
  if (t && t.ward && t.side === "foe") {
    if (types.indexOf(t.ward) >= 0) { t.wardHits = (t.wardHits || 0) + 1; if (t.wardHits >= 3) { t.ward = null; floatTxt(t, "Ward broken!", "#ffd23f"); blog(t.name + "'s ward shatters!"); markWard(t); } }
    else d *= .3;
  }
  // bosses enrage after round 10
  if (src && src.boss && B && B.round >= 10 && !src.enraged) { src.enraged = true; src.atk = Math.round(src.atk * 1.3); src.mag = Math.round(src.mag * 1.3); blog(src.name + " is enraged!"); }
  if (WX.kind === "fog" && t && Math.random() < WX_FX.fog.dodge && o.phys && src !== t) { floatTxt(t, "Lost in the fog", "#c9d3dc"); return 0; }
  return _hurtLife(src, t, d, o);
};
function markWard(f) { var e = $("foes") && $("foes").children[f.i]; if (e) e.classList.toggle("warded", !!f.ward); }
var _phase2Life = phase2;
phase2 = function (f) {
  _phase2Life(f);
  var els = (f.weak || []).filter(function (x) { return ["fire", "ice", "thunder", "wind", "light", "dark"].indexOf(x) >= 0; });
  f.ward = els.length ? els[Math.floor(Math.random() * els.length)] : "light"; f.wardHits = 0;
  setTimeout(function () { blog(f.name + " raises a " + f.ward + " ward: only " + f.ward + " gets through, and it heals every 3 rounds until the ward breaks"); markWard(f); }, 700);
};
var _nextTurnLife = nextTurn;
nextTurn = function () {
  if (B && !B.over && B.round && B.round % 3 === 0 && B.healRound !== B.round) {
    B.healRound = B.round;
    bAlive(B.foes).forEach(function (f) { if (f.ward && f.boss) { var g = Math.round(f.mhp * .08); f.hp = Math.min(f.mhp, f.hp + g); floatNum(f, g, "heal"); blog(f.name + " heals behind its ward"); } });
  }
  return _nextTurnLife();
};
// choose rows in the Party tab
var _partyTabLife = partyTab;
partyTab = function (b, st) {
  _partyTabLife(b, st);
  var rows = read("rows", {}), card = el("div", "gcard rows");
  card.append(el("b", "", "Battle rows"), el("small", "", "Front row: full strength. Back row: takes 30% less from blows, but hits 20% softer with a melee weapon (bows, guns, staves and spells lose nothing)."));
  var who = [["hero", st.hero.name || "You"]].concat((st.team || []).map(function (a) { return [a.id, a.name]; }));
  who.forEach(function (w) {
    var r = rows[w[0]] || "front", x = btn(w[1] + ": " + (r === "back" ? "back row" : "front row"), function () { rows[w[0]] = r === "back" ? "front" : "back"; write("rows", rows); gameDraw(); });
    x.className = "plain"; card.append(x);
  });
  b.append(card);
};
