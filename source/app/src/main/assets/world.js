"use strict";
/* Adventure on the map: monsters wander near you, shops sit at real places, the boss waits in its lair. */
var WD = {on: false, data: null, at: null, shops: [], timer: 0, last: 0, tick: 0, selected: null};
var SHOPKIND = [
  [/^(shop|clothing_store|hardware|marketplace|mall|department_store|convenience|grocery|supermarket|car|bicycle|furniture|electronics|jewelry)$/, "arms", "sword2", "Armory"],
  [/^(place_of_worship|church|chapel|cathedral|temple|shrine|monastery)$/, "church", "star", "Church"],
  [/^(library|school|college|university|museum|art_gallery|books?|bookshop|kindergarten)$/, "tomes", "tome", "Spell library"],
  [/^(pharmacy|hospital|doctors|clinic|dentist|chemist|health|veterinary|bakery|cafe)$/, "items", "potion", "Apothecary"]];

function worldOrigin() {
  var sp = G.st && G.st.spirit;
  if (sp && sp.until > Date.now()) return {lat: sp.lat, lon: sp.lon, spirit: true};
  if (WD.roam && st.here && metresApart(WD.roam, st.here) <= ROAM_M) return {lat: WD.roam.lat, lon: WD.roam.lon, roam: true};
  return st.here ? {lat: st.here.lat, lon: st.here.lon} : null;
}
function worldToggle() {
  gcat(); gstate();
  if (!G.st || G.st["new"] || !G.st.hero || !G.st.hero.job) { G.tab = "hero"; gameOpen(); return; }
  if (WD.on) worldOff(); else worldOn();
  if (typeof gameBadge === "function") gameBadge();
}
function worldOn() {
  WD.on = true; write("worldOn", true);
  // a spot picked in Wake Me There mode (no alarm set yet) is dropped, so its sheet closes and the game gets the whole screen;
  // a running alarm is kept
  if (typeof dest !== "undefined" && dest && !(st && st.trip)) { try { unchoose(); } catch (e) {} }
  document.body.classList.add("adventure");
  $("ghud").hidden = false;
  if (G.st && G.st.roam) WD.roam = {lat: G.st.roam.lat, lon: G.st.roam.lon};
  document.body.classList.toggle("calm", !(st && st.trip) && $("pick").hidden);
  try { hudDraw(); joyMake(); } catch (e) { console.error(e); }
  try { if (map && map.poiFade) map.poiFade(false); } catch (e) {}
  try { worldLoad(true); } catch (e) { console.error(e); }
  if (typeof drawPals === "function") { palShown = {}; drawPals(); } // friends become heroes on the adventure map
  setTimeout(dailyCheck, 600);
  if (!WD.timer) WD.timer = setInterval(worldTick, 250);
  var o = worldOrigin();
  requestAnimationFrame(function () { try { if (map) map.resize(); } catch (e) {} }); // the map fills the space the sheet left
  if (o && map) map.go(o.lat, o.lon, 16.5);
  if (!o) toast("Finding where you are…");
}
function worldOff() {
  WD.on = false; write("worldOn", false);
  try { advShare(true); } catch (e) {}
  document.body.classList.remove("adventure", "calm");
  $("ghud").hidden = true; $("gpop").hidden = true; if ($("joy")) $("joy").hidden = true;
  clearInterval(WD.timer); WD.timer = 0;
  if (map && map.things) map.things([]);
  if (map && map.poiFade) map.poiFade(true);
  if (typeof drawPals === "function") { palShown = {}; drawPals(); } // round friend pins come back on the normal map
}
function worldLoad(force) {
  var o = worldOrigin();
  if (!o) return;
  if (!force && WD.at && metresApart(WD.at, o) < 150 && Date.now() - WD.last < 60000) return;
  var r;
  try { r = JSON.parse(Phone.game("world", JSON.stringify({lat: o.lat, lon: o.lon})) || "{}"); } catch (e) { return; }
  if (r.error) return;
  G.st = r; WD.data = r.world; WD.at = o; WD.last = Date.now();
  // shops are remembered once seen, so zooming (which changes what the map shows) never moves them or the monsters around them
  WD.shopMemo = WD.shopMemo || {};
  findShops(o).forEach(function (sh) { if (!WD.shopMemo[sh.id]) WD.shopMemo[sh.id] = sh; });
  var keepS = Object.keys(WD.shopMemo).map(function (k) { return WD.shopMemo[k]; }).filter(function (sh) { return metresApart(o, sh) <= 1500; });
  keepS.forEach(function (sh) { sh.d = metresApart(o, sh); });
  // v0.32b: shops already chosen stay chosen while they are in reach, so their safe circles (and the monsters at the
  // edges) do not blink on and off as you walk and a nearer shop of the same kind comes into view
  var was = {}; (WD.shops || []).forEach(function (sh) { was[sh.id] = 1; });
  var pickS = keepS.filter(function (sh) { return was[sh.id]; }), perS = {};
  pickS.forEach(function (sh) { perS[sh.sells] = (perS[sh.sells] || 0) + 1; });
  keepS.sort(function (a, b) { return a.d - b.d; }).forEach(function (sh) {
    if (was[sh.id]) return;
    if ((perS[sh.sells] || 0) >= 2 || pickS.some(function (q) { return metresApart(q, sh) < 220; })) return;
    perS[sh.sells] = (perS[sh.sells] || 0) + 1; pickS.push(sh);
  });
  WD.shops = pickS;
  WD.duns = typeof findDungeons === "function" ? findDungeons(o) : [];
  hudDraw();
}
/** Shops at real places nearby: up to 3 of each kind within about 1.2 km. */
function findShops(o) {
  if (!map || !map.places) return [];
  var seen = {}, out = [];
  map.places().forEach(function (p) {
    var kind = null;
    SHOPKIND.forEach(function (k) { if (!kind && (k[0].test(p.cls) || k[0].test(p.sub))) kind = k; });
    if (!kind) return;
    var d = metresApart(o, p), key = kind[1] + Math.round(p.lat * 3000) + ":" + Math.round(p.lon * 3000);
    if (d > 1200 || seen[key]) return;
    seen[key] = 1;
    out.push({id: "shop:" + key, sells: kind[1], icon: kind[2], title: kind[3], name: p.name, lat: p.lat, lon: p.lon, d: d});
  });
  // the nearest first; at most 2 of each kind, and never two shops close together, so their signs do not pile up
  var pick = [], per = {};
  out.sort(function (a, b) { return a.d - b.d; }).forEach(function (s) {
    if ((per[s.sells] || 0) >= 2) return;
    if (pick.some(function (q) { return metresApart(q, s) < 220; })) return;
    per[s.sells] = (per[s.sells] || 0) + 1; pick.push(s);
  });
  return pick;
}
function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
/** Where a monster is now: it walks loops around its home, so it is never far from where the server put it. */
function wander(s, t) {
  var ph = hash(s.sid) % 628 / 100, sp = 6000 + hash(s.sid) % 5000, a = t / sp + ph, r = s.lured ? 10 : 22;
  var dlat = Math.sin(a) * r + Math.sin(a * 2.3 + ph) * 5, dlon = Math.cos(a * .8) * r;
  var k = 111320 * Math.cos(s.lat * Math.PI / 180);
  return {lat: s.lat + dlat / 110540, lon: s.lon + dlon / k, flip: Math.sin(a * .8) > 0};
}
function thingEl(cls, child, label) {
  var d = el("div", "thing " + cls), w = el("span", "body");
  w.append(child); d.append(w);
  if (label) d.append(el("b", "", label));
  return d;
}
function worldTick() {
  if (!WD.on) return;
  // calm: no search bar or stop card while you explore (a trip still shows). Set first, so nothing below can stop it
  document.body.classList.toggle("calm", !(st && st.trip) && $("pick").hidden);
  if (!map || !map.things) return;
  try { worldTick2(); } catch (e) { if (!WD.err) { WD.err = 1; console.error("worldTick", e); } }
}
function worldTick2() {
  WD.tick++;
  if (WD.tick % 40 === 0) worldLoad(false);
  if (WD.tick % 240 === 2 && (window.FR && (FR.friends || []).length)) advShare(); // every 60 seconds, and only with friends to see you
  if (WD.tick % 8 === 1 && map.poiFade) map.poiFade(false); // also after the map reloads (a new look)
  // things shrink as you zoom out, and monsters hide when far out
  var z = map.zoom ? map.zoom() : 17, tz = Math.max(.16, Math.min(1, Math.pow(2, (z - 17) * .4)));
  document.body.style.setProperty("--tz", tz.toFixed(2)); document.body.classList.toggle("tzsmall", tz < .5);
  var w = WD.data; if (!w) return;
  var t = Date.now(), list = [], far = z < 13.5;
  var o = worldOrigin();
  if (o) list.push({id: "me", lat: o.lat, lon: o.lon, make: function () {
    var cv = srwCanvas(srwOf(G.st.hero.look, G.st.hero.job), "down", 46, true); WD.meCv = cv;
    var d = thingEl("hero" + (o.spirit ? " spirit" : ""), cv); return d; }});
  heroWalk(o);
  if (far) { map.things(list, worldTap); return; }
  (w.spawns || []).forEach(function (s) {
    var p = wander(s, t);
    list.push({id: s.sid, lat: p.lat, lon: p.lon, flip: p.flip, make: function () { return thingEl("mon" + (s.lured ? " lured" : "") + (s.s ? " shiny" : "") + (window.w2Mapmark && w2Mapmark(s) ? " mapmark" : "") + (gcat().monsters[s.id] && gcat().monsters[s.id].special ? " special" : "") + (s.v === 2 ? " ultra" : s.v === 1 ? " rare" : ""), shinyIt((window.mapSprite || monsterCanvas)(s.id, s.v), s.s)); }});
  });
  friendsExploring().forEach(function (f) {
    list.push({id: "fr:" + f.uid, lat: f.adv.lat, lon: f.adv.lon, make: function () {
      var look = f.hero && f.hero.look, job = f.hero && f.hero.job;
      var cv = srwCanvas(look ? srwOf(look, job) : 0, "down", 42, true);
      return thingEl("pal" + (f.adv.spirit ? " spirit" : ""), cv, (f.name || "Friend") + (f.hero && f.hero.lv ? " · Lv " + f.hero.lv : ""));
    }});
  });
  // v0.51: every lair and merchant in sight, each fixed on the world grid (marker ids lair:<lat,lon> and merchant:<lat,lon>)
  (w.lairs || (w.lair && w.lair.lat ? [w.lair] : [])).forEach(function (q) {
    list.push({id: "lair:" + q.lat.toFixed(6) + "," + q.lon.toFixed(6), lat: q.lat, lon: q.lon, make: function () { return thingEl("lair", (window.mapSprite || monsterCanvas)(q.boss), "Boss lair"); }}); });
  // v0.53: people stroll around their spot like monsters do (the spot itself stays fixed on the world grid)
  var stroll = function (key, q) { return wander({sid: key, lat: q.lat, lon: q.lon}, t); };
  (w.merchants || (w.merchant && w.merchant.lat ? [w.merchant] : [])).forEach(function (q) {
    var id = "merchant:" + q.lat.toFixed(6) + "," + q.lon.toFixed(6), p = stroll(id, q);
    list.push({id: id, lat: p.lat, lon: p.lon, flip: p.flip, make: function () {
      return thingEl("merchant", srwCanvas(28, "down", 40, false), "Merchant"); }}); });
  bossSpots().forEach(function (q) { // v0.51: every boss duelist home in sight, fixed on the world grid
    var p = {lat: q.lat, lon: q.lon, flip: false}; // v0.59: a boss stands at its spot for the week (owner); it does not stroll
    list.push({id: "bd:" + q.key, lat: p.lat, lon: p.lon, flip: p.flip, make: function () { return thingEl("duelistm boss", npcCanvas("boss_" + q.id, "down", 46, true), q.name); }}); });
  (w.duelists || []).forEach(function (q) { if (q.done || !q.lat) return; // v0.49: wandering duelists
    var p = stroll("dl:" + q.id, q);
    list.push({id: "dl:" + q.id, lat: p.lat, lon: p.lon, flip: p.flip, make: function () { return thingEl("duelistm", duelistSprite(q, 40), q.name.split(" ")[0] + " · Lv " + q.lv); }}); });
  if (typeof chestsAll === "function") chestsAll().forEach(function (q) { // v0.53: treasure chests (realm.js)
    list.push({id: "chest:" + q.id, lat: q.lat, lon: q.lon, make: function () { return thingEl("chestm" + (q.realm ? " realm" : "") + (q.found ? " found" : ""), chestCanvas(30, q.realm), ""); }}); });
  (w.folk || []).forEach(function (q) { // v0.53: recruitable adventurers roaming the world (personality.js)
    var p = stroll("folk:" + q.key, q), ri = window.RECRUIT && RECRUIT[q.id];
    list.push({id: "folk:" + q.key, lat: p.lat, lon: p.lon, flip: p.flip, make: function () {
      return thingEl("folkm", srwCanvas(ri ? ri.srw : srwOf(q.look, q.job), "down", 42, true), q.name.split(" ")[0]); }}); });
  WD.shops.forEach(function (s) { list.push({id: s.id, lat: s.lat, lon: s.lon, make: function () { return thingEl("shopm " + s.sells, shopCanvas(s.sells), s.title); }}); });
  (WD.duns || []).forEach(function (g) { list.push({id: g.id, lat: g.lat, lon: g.lon, make: function () { return thingEl("dunm", dungeonIcon(g.theme), "Unknown Dungeon"); }}); });
  map.things(list, worldTap);
}
/** Friends on the adventure map: where they explore (seen in the last 3 minutes), else where they share their location from (the last 30 minutes). */
function friendsExploring() {
  return (window.FR && FR.friends || []).map(function (f) {
    if (f.adv && f.adv.lat != null && Date.now() - (f.adv.at || 0) < 3 * 60000) return f;
    if (f.loc && f.loc.lat != null && Date.now() - (f.loc.at || 0) < 30 * 60000) return Object.assign({}, f, {adv: {lat: f.loc.lat, lon: f.loc.lon, at: f.loc.at, here: true}});
    return null;
  }).filter(Boolean);
}
/** Tells friends where your explorer is. Only when location sharing is on. */
function advShare(off) {
  if (!window.FR || !FR.ready || FR.mode === "off") return;
  var o = worldOrigin();
  if (off) { friends("adv", {off: true}); return; }
  if (o) friends("adv", {lat: o.lat, lon: o.lon, spirit: !!o.spirit});
}
function worldTap(id) {
  // v0.51: a tapped lair or merchant becomes "the" lair or merchant for the card below
  var m51 = /^(lair|merchant):(-?[\d.]+),(-?[\d.]+)$/.exec(String(id));
  if (m51 && WD.data) { var la51 = +m51[2], lo51 = +m51[3], arr = WD.data[m51[1] + "s"] || [];
    var hit = arr.filter(function (q) { return Math.abs(q.lat - la51) < 1e-6 && Math.abs(q.lon - lo51) < 1e-6; })[0]; if (hit) WD.data[m51[1]] = hit; id = m51[1]; }
  if (String(id).indexOf("fr:") === 0) {
    var f = (FR.friends || []).filter(function (x) { return "fr:" + x.uid === id; })[0], o0 = worldOrigin();
    var fx = friendsExploring().filter(function (x) { return "fr:" + x.uid === id; })[0] || f;
    if (fx) f = fx;
    if (f) lvFriendCard(f, o0);
    return;
  }
  if (id === "me") { G.tab = "hero"; gameOpen("hero"); return; }
  if (String(id).indexOf("dun:") === 0) { var dg = (WD.duns || []).filter(function (x) { return x.id === id; })[0]; if (dg) dungeonCard(dg); return; }
  var w = WD.data || {}, o = worldOrigin(), card = $("gpop"), box = $("gpopin");
  if (!o) return toast("Finding where you are…");
  box.replaceChildren();
  var row = function (art, title, sub) { var r = el("div", "gprow"), t = el("span"); t.append(el("b", "", title), el("small", "", sub)); r.append(art, t); box.append(r); };
  var go = function (label, fn) { var b = btn(label, fn, true); b.className = "gbig"; box.append(b); };
  var s = (w.spawns || []).filter(function (x) { return x.sid === id; })[0];
  if (s) {
    var p = wander(s, Date.now()), d = Math.round(metresApart(o, p)), m = gcat().monsters[s.id];
    monsterPreview(box, s, m, d);
    go(d <= 110 ? "Fight" : "Walk closer (" + d + " m)", function () { if (d > 110) return toast("Walk within about 100 m"); card.hidden = true; encounter({how: "spawn", sid: s.sid}); });
    var near = typeof lvNearby === "function" ? lvNearby() : [];
    if (near.length) go("Fight together · " + near.map(function (x) { return x.name || "Friend"; }).join(", "), function () {
      if (d > 110) return toast("Walk within about 100 m"); card.hidden = true;
      var lv = Math.max(1, (G.st.level || 1)), foes = [{id: s.id, lv: lv, v: s.v || 0, s: !!s.s}];
      var pool = Object.keys(gcat().monsters).filter(function (k) { var x = gcat().monsters[k]; return x.area === m.area && !x.region && !x.rare && k !== s.id; });
      near.forEach(function (x, i) { if (pool.length) foes.push({id: pool[(hash(s.sid) + i * 7) % pool.length], lv: lv}); });
      lvInvite("coop", near, {what: m.name + (foes.length > 1 ? " and friends" : ""), foes: foes, sid: s.sid, area: m.area});
    });
  } else if (id === "lair") {
    var dl = Math.round(metresApart(o, w.lair)), bm = gcat().monsters[w.lair.boss];
    row(monsterCanvas(w.lair.boss), bm.name + "'s lair", dl + " m away · this week's boss, the same for everyone");
    go(dl <= 120 ? "Challenge" : "Walk to the lair (" + dl + " m)", function () { if (dl > 120) return toast("Walk within about 100 m"); card.hidden = true; encounter({how: "boss"}); });
    var nearB = typeof lvNearby === "function" ? lvNearby() : [];
    if (nearB.length) go("Raid together · " + nearB.map(function (x) { return x.name || "Friend"; }).join(", "), function () {
      if (dl > 120) return toast("Walk within about 100 m"); card.hidden = true;
      lvInvite("coop", nearB, {what: bm.name + " (raid)", foes: [{id: w.lair.boss, lv: Math.max(5, (G.st.level || 1) + 2), boss: true}], area: "boss"});
    });
  } else if (String(id).indexOf("bd:") === 0) { // v0.49: a boss duelist
    var bs = bossSpots().filter(function (x) { return "bd:" + x.key === id; })[0], bo = bs && (window.DUEL_OPPS || []).filter(function (x) { return x.id === bs.id; })[0]; if (!bo || !bs) return;
    var beat = (G.st.hero.duelBeaten || []), open = bo.needs.every(function (n) { return beat.indexOf(n) >= 0; }), db = Math.round(metresApart(o, bs));
    row(npcCanvas("boss_" + bo.id, "down", 48, true), bo.name, bo.title + " · cards Lv " + bo.lv + (beat.indexOf(bo.id) >= 0 ? " · beaten" : "") + " · " + db + " m away");
    if (!open) box.append(el("p", "sub", "Defeat " + bo.needs.map(function (n) { return DUEL_OPPS.filter(function (x) { return x.id === n; })[0].name; }).join(" and ") + " first."));
    else box.append(el("p", "sub", "Boss duelist. Victory: claim a card from their deck."));
    go(!open ? "Locked" : db <= 150 ? "Duel" : "Walk to them (" + db + " m)", function () {
      if (!open) return toast("Defeat the earlier duelists first.");
      if (db > 150) return toast("Walk within about 150 m");
      var d = duelDeckLoad(), prob = duelDeckProblem(d); if (prob) { toast(prob); return; }
      card.hidden = true; duelStart(bo, d);
    });
  } else if (String(id).indexOf("dl:") === 0) { // v0.49: a wandering duelist
    var q = (w.duelists || []).filter(function (x) { return "dl:" + x.id === id; })[0]; if (!q) return;
    var dq = Math.round(metresApart(o, q));
    row(duelistSprite(q, 44), q.name, "Wandering duelist · cards Lv " + q.lv + " · " + q.region + " · " + dq + " m away");
    box.append(el("p", "sub", "Victory: claim 1 of 3 cards from their deck. Defeated duelists move on."));
    go(dq <= 150 ? "Duel" : "Walk to them (" + dq + " m)", function () {
      if (dq > 150) return toast("Walk within about 150 m");
      var d = duelDeckLoad(), prob = duelDeckProblem(d); if (prob) { toast(prob); return; }
      card.hidden = true; duelStart({id: q.id, name: q.name, title: q.title, lv: q.lv, mat: q.mat, back: q.back, needs: [], mon: q.mon, sup: q.sup}, d);
    });
  } else if (id === "merchant") {
    var dm = Math.round(metresApart(o, w.merchant));
    row(srwCanvas(28, "down", 40), "Traveling merchant", dm + " m away · sells a little of everything");
    go(dm <= 150 ? "Trade" : "Walk to the merchant (" + dm + " m)", function () { if (dm > 150) return toast("Walk within about 150 m"); card.hidden = true; openShop2({sells: "all", icon: "coin", title: "Traveling merchant", name: "", lat: w.merchant.lat, lon: w.merchant.lon}); });
  } else {
    var sh = WD.shops.filter(function (x) { return x.id === id; })[0]; if (!sh) return;
    var ds = Math.round(metresApart(o, sh));
    row(shopCanvas(sh.sells), sh.title + (sh.name ? " · " + sh.name : ""), ds + " m away · " + ({arms: "weapons and armor", tomes: "spell tomes", items: "potions and lures", church: "arcane dust, crystals and relics"})[sh.sells] + " · safe zone: no monsters within 100 m");
    go(ds <= 150 ? "Enter" : "Walk to the shop (" + ds + " m)", function () { if (ds > 150) return toast("Walk within about 150 m"); card.hidden = true; openShop2(sh); });
  }
  var x = btn("Close", function () { card.hidden = true; }); x.className = "plain"; box.append(x);
  card.hidden = false;
}
function openShop2(sh) { G.shop = sh; G.tab = "shop"; gameOpen("shop"); }

// ---------- a fuller look at a monster before you fight it ----------
function monsterPreview(box, s, m, d) {
  var lv = G.st.level || 1, dex = (G.st.hero.dex || {})[s.id] || {}, known = (dex.won || 0) >= 3;
  var head = el("div", "mprev"), art = window.monsterCard ? monsterCard(s.id, s.v, 72) : shinyIt(monsterLive(s.id, s.v, 64), s.s), t = el("span");
  if (window.monsterCard && s.s) shinyIt(art._art, true);
  art.classList.add("big");
  var rar = (s.s ? "Shiny " : "") + (s.v === 2 ? "Ultra rare" : s.v === 1 ? "Rare" : "");
  t.append(el("b", "", (rar ? rar.trim() + " " : "") + s.name), el("small", "", "Lv " + Math.max(1, lv - 1) + " to " + (lv + 1) + " · " + d + " m away" + (s.lured ? " · lured" : "")),
    el("small", "", ({wild: "Wild lands", town: "Towns", spirit: "Spirit places", sea: "By the sea", water: "Out on the water (by boat)", dry: "Deserts, sand and volcanoes", boss: "Boss"})[m.area] + (m.region ? " · a legend of this land" : "")));
  head.append(art, t); box.append(head);
  var k = (1 + .22 * (lv - 1)) * (s.v === 2 ? 1.75 : s.v === 1 ? 1.35 : 1);
  var stats = el("div", "mstats");
  [["HP", m.hp], ["Attack", m.atk], ["Magic", m.mag], ["Defense", m.def], ["Speed", m.spd]].forEach(function (x) {
    var c = el("div"); c.append(el("i", "", x[0]), el("b", "", String(Math.round(x[1] * (x[0] === "Speed" ? 1 : k))))); stats.append(c);
  });
  box.append(stats);
  var dv = el("p", "mline"); dv.append(el("b", "", "Stats: "), document.createTextNode("each varies up to 20%; " + (s.v || s.s ? "this one rolls high more often" : "rarer foes roll high more often"))); box.append(dv); // v0.45
  var tw = typeof twiceText === "function" ? twiceText({side: "foe", id: s.id, v: s.v || 0, boss: m.area === "boss", name: ""}) : ""; // v0.45
  if (tw) { var tl = el("p", "mline"); tl.append(el("b", "", "Speed: "), document.createTextNode(tw)); box.append(tl); }
  if (m.special) { var sp0 = el("p", "dealnote", "★ Special: " + (m.about || "pays far better than other monsters")); box.append(sp0); }
  var tr = window.TRAITS && TRAITS[s.id] || {};
  var line = function (label, text) { var p = el("p", "mline"); p.append(el("b", "", label + ": "), document.createTextNode(text)); box.append(p); };
  line("Moves", (abilities(s.id) || []).map(function (a) { return a[0]; }).join(", ") || "Attack");
  var tt = Object.keys(tr).filter(function (x) { return TRAIT_TEXT[x]; }).map(function (x) { return TRAIT_TEXT[x]; });
  if (tt.length) line("Tricks", tt.join(" · "));
  line("Shields", String(Math.min(9, m.sh + (s.v || 0) + (m.area === "boss" ? 2 : m.region ? ((m.tier || 0) >= 4 ? 2 : 1) : (m.tier || 0) >= 4 ? 1 : 0)))); // v0.45: as the battle gives them
  line("Weak to", known ? m.weak.join(", ") : "hidden (beat it 3 times to learn them)");
  var mats = (gcat().drops || {})[m.area] || [];
  line("May drop", mats.map(function (id) { return gcat().shop[id].name; }).join(", ") + ", and rare finds up to Mythical" + (s.v ? " (better odds)" : ""));
}

// ---------- the adventure bar on the map: your character and a few round buttons ----------
function hudDraw() {
  var h = $("ghud"); if (h.hidden || !G.st || !G.st.hero || !G.st.hero.job) return;
  var me = G.st.hero;
  h.replaceChildren();
  var who = el("button", "who");
  who.append(srwCanvas(srwOf(me.look, me.job), "down", 40), el("span", "", "Lv " + G.st.level));
  who.onclick = function () { G.tab = "hero"; gameOpen("hero"); };
  h.append(who);
  var b = function (icon, label, fn, n) { var x = btn("", fn); x.append(icon); x.setAttribute("aria-label", label); if (n > 0) x.append(el("i", "n", String(n))); else if (n === 0) x.classList.add("none"); h.append(x); };
  b(rico("bag", 26) || ico("bag", 24), "Bag", function () { G.tab = "bag"; gameOpen("bag"); });
  b(ico("scroll", 24), "Guild", function () { G.tab = "guild"; gameOpen("guild"); });
  b(rico("i_lure", 26) || ico("lure", 24), "Monster Lure", lureCard, (me.items || {}).i_lure || 0);
  b(rico("i_spirit", 26) || ico("spirit", 24), "Spirit journey", function () {
    var sp = G.st.spirit; if (sp && sp.until > Date.now()) spiritShow(true);
    else if ((G.st.journeys || 0) > 0) spiritPick(); else toast("You need a Spirit Elixir. You get 2 free every day");
  }, G.st.journeys || 0);
}

// ---------- your character on the map: it faces where it goes and walks ----------
function heroWalk(o) {
  var cv = WD.meCv; if (!cv || !o) return;
  var p = WD.mePrev; WD.mePrev = {lat: o.lat, lon: o.lon};
  if (!p) return;
  var dy = (o.lat - p.lat) * 110540, dx = (o.lon - p.lon) * 111320 * Math.cos(o.lat * Math.PI / 180);
  if (Math.abs(dx) + Math.abs(dy) < .4) return;
  cv._d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 1) : (dy > 0 ? 3 : 0);
  srwWalk(cv, 500); srwDraw(cv);
}

// ---------- walking with the on-screen controls, up to 10 km from where you really are ----------
var ROAM_M = 10000, ROAM_SPEED = 25, SPIRIT_SPEED = 60; // metres a second at full tilt: a spirit floats faster
function joyMake() {
  var j = $("joy");
  if (!j) {
    j = el("div"); j.id = "joy";
    var base = el("div", "jbase"), knob = el("div", "jknob"), home = btn("", roamHome); home.className = "jhome"; home.append(ico("house", 20)); home.setAttribute("aria-label", "Back to where I am");
    base.append(knob); j.append(base, home); document.body.append(j);
    var v = null, id = null, timer = 0, sent = 0, last = 0, vel = null, ended = null; // vel: the eased walk (fluid.js)
    var at = function (e) {
      var r = base.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2;
      var x = e.clientX - cx, y = e.clientY - cy, d = Math.hypot(x, y);
      if (d > R) { x = x / d * R; y = y / d * R; }
      knob.style.transform = "translate(" + x + "px," + y + "px)"; v = {x: x / R, y: y / R};
    };
    var step = function () {
      var sp = G.st && G.st.spirit && G.st.spirit.until > Date.now() ? G.st.spirit : null;
      if (!st.here && !sp) return v ? undefined : "stop";
      var now = Date.now(), dt = Math.min(.2, (now - (last || now)) / 1000); last = now;
      if (window.FLUID) { vel = FLUID.approach(vel, FLUID.shape(v), dt); if (!FLUID.moving(vel)) { vel = null; if (!v) return "stop"; return; } }
      else if (!v) return "stop";
      var w = window.FLUID ? vel : v;
      var o = sp || WD.roam || {lat: st.here.lat, lon: st.here.lon};
      var m = (sp ? SPIRIT_SPEED : ROAM_SPEED) * (window.DASH && DASH.on ? 2.5 : 1) * dt, k = 111320 * Math.cos(o.lat * Math.PI / 180);
      var n = {lat: o.lat - w.y * m / 110540, lon: o.lon + w.x * m / k};
      if (sp) { // a spirit walks freely
        sp.lat = n.lat; sp.lon = n.lon;
        if (map && map.follow) { map.move("me", n.lat, n.lon); map.follow(n.lat, n.lon); }
        else if (map && now - (WD.panAt || 0) > 300) { WD.panAt = now; map.go(n.lat, n.lon, map.zoom()); }
        if (now - sent > 1500) { sent = now; spiritWalk(n.lat, n.lon); }
        return;
      }
      var d = metresApart(st.here, n);
      if (d > ROAM_M) { // stop at the edge of the circle you may walk in
        var f = ROAM_M / d; n = {lat: st.here.lat + (n.lat - st.here.lat) * f, lon: st.here.lon + (n.lon - st.here.lon) * f};
        if (!WD.edgeToast || now - WD.edgeToast > 4000) { toast("You can go up to " + (ROAM_M / 1000) + " km from where you are"); WD.edgeToast = now; }
      }
      WD.roam = n;
      if (map && map.follow) { map.move("me", n.lat, n.lon); map.follow(n.lat, n.lon); } // smooth: every frame
      else if (map && now - (WD.panAt || 0) > 300) { WD.panAt = now; map.go(n.lat, n.lon, map.zoom()); }
      if (now - sent > 1500) { sent = now; roamSend(); }
    };
    var frame = function () { if (!timer) return; if (step() === "stop") { timer = 0; if (ended) { var f = ended; ended = null; f(); } return; } requestAnimationFrame(frame); }; // every screen frame, not every 50 ms
    base.addEventListener("pointerdown", function (e) { id = e.pointerId; base.setPointerCapture(id); at(e); last = 0; if (!timer) { timer = 1; requestAnimationFrame(frame); } e.preventDefault(); });
    base.addEventListener("pointermove", function (e) { if (e.pointerId === id) at(e); });
    var up = function (e) {
      if (e.pointerId !== id) return; id = null; v = null; knob.style.transform = "";
      var done = function () {
        var sp = G.st && G.st.spirit && G.st.spirit.until > Date.now() ? G.st.spirit : null;
        if (sp) spiritWalk(sp.lat, sp.lon); else roamSend();
        worldLoad(true);
      };
      if (timer && window.FLUID) ended = done; else { timer = 0; done(); } // with fluid.js the hero glides to a stop first
    };
    base.addEventListener("pointerup", up); base.addEventListener("pointercancel", up);
  }
  j.hidden = false;
}
function roamSend() {
  if (!WD.roam) return;
  var r; try { r = JSON.parse(Phone.game("roam", JSON.stringify({lat: WD.roam.lat, lon: WD.roam.lon})) || "{}"); } catch (e) { r = {}; }
  if (r.error) { toast(r.error); WD.roam = null; }
}
function roamHome() {
  if (G.st && G.st.spirit && G.st.spirit.until > Date.now()) { spiritBack(); return; }
  WD.roam = null; try { Phone.game("roam", JSON.stringify({off: true})); } catch (e) {}
  if (st.here && map) map.go(st.here.lat, st.here.lon, map.zoom());
  worldLoad(true);
}
function lureCard() {
  var box = $("gpopin"), have = (G.st.hero.items || {}).i_lure || 0;
  box.replaceChildren(el("b", "", "Monster Lure"), el("small", "", "Calls 3 monsters right to you for 10 minutes. You have " + have + ". Apothecaries and the merchant sell them."));
  [["wild", "Beasts"], ["town", "Goblins"], ["spirit", "Spirits"], ["sea", "Sea creatures"], ["water", "Water creatures"], ["dry", "Desert and volcano"]].forEach(function (a) {
    var x = btn(a[1], function () {
      var o = worldOrigin(); if (!o) return toast("Finding where you are…");
      var r;
      try { r = JSON.parse(Phone.game("world", JSON.stringify({lat: o.lat, lon: o.lon, lure: true, area: a[0]})) || "{}"); } catch (e) { r = {error: "?"}; }
      if (r.error) return toast(r.error);
      G.st = r; WD.data = r.world; WD.last = Date.now(); $("gpop").hidden = true; toast("Monsters are coming!"); hudDraw();
    }, true);
    x.className = "gbig"; x.disabled = !have; box.append(x);
  });
  var c = btn("Close", function () { $("gpop").hidden = true; }); c.className = "plain"; box.append(c);
  $("gpop").hidden = false;
}
$("gpop").onclick = function (e) { if (e.target === this) this.hidden = true; };
if (read("worldOn", false)) setTimeout(function () { gcat(); gstate(); if (G.st && G.st.hero && G.st.hero.job) worldOn(); }, 3500);

/** v0.49: a wandering duelist's map marker: a fanned hand of three card backs. */
function duelistIcon(q) {
  var cv = document.createElement("canvas"), x = cv.getContext("2d"); cv.width = 44; cv.height = 44; cv.className = "duelistico";
  var col = {oceanwave: "#2f6fa8", burgundy: "#7a1f2b", clover: "#2f7a3a", tarot: "#4a2f7a"}[q.back] || "#5a3e8a";
  [-18, 0, 18].forEach(function (a, i) {
    x.save(); x.translate(22, 30); x.rotate(a * Math.PI / 180);
    x.fillStyle = "#2a1a0a"; x.fillRect(-9, -22, 18, 26); x.fillStyle = col; x.fillRect(-8, -21, 16, 24);
    x.strokeStyle = "#ffd36a"; x.lineWidth = 1.2; x.strokeRect(-6, -19, 12, 20); x.fillStyle = "#ffd36a"; x.beginPath(); x.arc(0, -9, 2.4, 0, 7); x.fill();
    x.restore();
  });
  return cv;
}
/** v0.49: a wandering duelist walks the map as one of the NPC characters (card duelists, card sharps, travellers...). */
var DUELIST_LOOKS = ["duelist", "gambler", "traveler", "bard", "noble", "ranger", "mage_npc", "dancer", "courier", "pilgrim"];
function duelistSprite(q, tall) {
  if (typeof npcCanvas !== "function") return duelistIcon(q);
  var h = 0; String(q.id + q.name).split("").forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) | 0; });
  return npcCanvas(DUELIST_LOOKS[Math.abs(h) % DUELIST_LOOKS.length], "down", tall || 40, true);
}

/** v0.51: the four boss duelists stand on the world grid (the server's Scatter): every 4 km of the world holds all four,
 *  the same spots for everyone, new spots each week. Every home in sight is shown (marker id bd:<boss>:<cx>:<cy>). */
function bossSpots() {
  var w = WD.data || {}, opps = window.DUEL_OPPS || [];
  if (typeof npcCanvas !== "function") return [];
  return (w.bosses || []).map(function (b) {
    var o = opps.filter(function (x) { return x.id === b.id; })[0];
    return o ? {id: b.id, key: b.id + ":" + b.key, name: o.name, lat: b.lat, lon: b.lon} : null;
  }).filter(Boolean);
}
