/* v0.65 Shop bounties (Chat B). Every shop on the map posts one bounty every 3 days: defeat a few of one monster
   at a real named place near the shop, then bring word back for Lumens and a find. Server: Hero.java "bounty" and the
   "bounty" encounter. Here: the board in the shop, markers at the places, the card for them, a list in the Guild.
   Wraps shopTab, guildTab, worldTap, map.things (flag _bty, copying the others' flags) and gcall (progress after a fight). */
var BTY = {see: {}};

/** The real place a shop's bounty points to: the named landmark nearest a spot about 700 m off, in the bounty's own direction. */
function btyPlace(sh, bearing) {
  var list = (map && map.places ? map.places() : []).filter(function (p) {
    if (!p.name || p.name === sh.name || p.name.length > 40) return false;
    var d = metresApart(sh, p); return d >= 200 && d <= 1600;
  });
  if (!list.length) return null;
  var rad = (bearing || 0) * Math.PI / 180, k = 700 / 111320;
  var aim = {lat: sh.lat + Math.cos(rad) * k, lon: sh.lon + Math.sin(rad) * k / Math.max(.2, Math.cos(sh.lat * Math.PI / 180))};
  list.sort(function (a, b) { return metresApart(aim, a) - metresApart(aim, b) || (a.name < b.name ? -1 : 1); });
  return {name: list[0].name, lat: list[0].lat, lon: list[0].lon};
}
function btyList() { var h = G.st && G.st.hero, o = (h && h.bounties) || {}; return Object.keys(o).map(function (k) { return o[k]; }).filter(function (b) { return b.until > Date.now(); }); }
function btyArt(mon, size) { var c = window.mapSprite ? mapSprite(mon, 0) : monsterCanvas(mon); try { c.style.width = c.style.height = (size || 44) + "px"; } catch (e) {} return c; }
function btyReward(b) { var it = gcat().shop[b.item]; return b.coins + " Lumens" + (it ? " + " + it.name : ""); }
function btyLeft(b) { var ms = b.until - Date.now(), d = Math.floor(ms / 864e5), hr = Math.max(1, Math.round((ms % 864e5) / 36e5)); return d > 0 ? d + " d " + hr + " h left" : hr + " h left"; }

// ---------- the board inside a shop ----------
(function () {
  if (typeof shopTab !== "function") return;
  var _st = shopTab;
  shopTab = function (b, st) {
    var r = _st.apply(this, arguments);
    try { btyBoard(b); } catch (e) {}
    return r;
  };
})();
function btyBoard(b) {
  var sh = G.shop; if (!sh || sh.sells === "all" || sh.lat == null) return;
  var shop = {sells: sh.sells, lat: sh.lat, lon: sh.lon, title: sh.title, name: sh.name || ""};
  var keep = G.st, r = gcall("bounty", {op: "see", shop: shop});
  if (r.error || !r.bounty) { G.st = keep; return; }
  var q = r.bounty, box = el("section", "btyboard");
  box.append(el("h2", "", "Bounty board"));
  var place = r.taken ? r.taken.place : btyPlace(shop, q.bearing);
  var art = btyArt(q.mon, 46), t = r.taken;
  var head = el("div", "btyhead"), txt = el("div", "btytxt");
  txt.append(el("b", "", "Wanted: " + q.name + " × " + q.need),
    el("span", "", place ? "Seen near " + place.name : "No landmark near this shop to send you to"),
    el("small", "", "Reward: " + btyReward(q) + " · " + btyLeft(q)));
  head.append(art, txt); box.append(head);
  var act = function (label, fn, off) { var x = btn(label, fn, true); x.className = "gbig" + (off ? " off" : ""); if (off) x.disabled = true; box.append(x); return x; };
  if (r.done) box.append(el("p", "btynote", "You finished this bounty. A new one is posted in a few days."));
  else if (t && t.got >= t.need) act("Claim the reward", function () {
    var x = gcall("bounty", {op: "claim", bid: t.bid}); if (x.error) return;
    toast("Bounty claimed: " + btyReward(t)); if (typeof sfx === "function") try { sfx("coin"); } catch (e) {} gameDraw();
  });
  else if (t) box.append(el("p", "btynote", "Taken · " + t.got + " of " + t.need + " defeated. They roam near " + t.place.name + ": look for the Bounty mark on the map."));
  else if (place) act("Take the bounty", function () {
    var x = gcall("bounty", {op: "take", shop: shop, place: place}); if (x.error) return;
    toast("Bounty taken: " + q.name + " near " + place.name); gameDraw();
  }, btyList().length >= 3);
  if (!t && !r.done && btyList().length >= 3) box.append(el("p", "btynote", "You can hold 3 bounties at a time."));
  b.append(box);
  G.st = r.error ? keep : G.st;
}

// ---------- marks on the map, and their card ----------
setInterval(function () {
  if (typeof map === "undefined" || !map || !map.things || map.things._bty) return;
  var orig = map.things, w = function (list, tap) {
    try { if (window.WD && WD.on && list) list = btyThings(list.slice()); } catch (e) {}
    return orig.call(map, list, tap);
  };
  Object.keys(orig).forEach(function (k) { w[k] = orig[k]; });
  w._bty = true; map.things = w;
}, 1000);
function btyThings(list) {
  btyList().forEach(function (b) {
    var done = b.got >= b.need;
    list.push({id: "bounty:" + b.bid, lat: done ? b.shop.lat : b.place.lat, lon: done ? b.shop.lon : b.place.lon, make: function () {
      return thingEl("btym" + (done ? " done" : ""), done ? ico("scroll", 30) : btyArt(b.mon, 40), done ? "Claim bounty" : "Bounty · " + b.got + "/" + b.need);
    }});
  });
  return list;
}
(function () {
  if (typeof worldTap !== "function") return;
  var _wt = worldTap;
  worldTap = function (id) {
    if (String(id).indexOf("bounty:") !== 0) return _wt.apply(this, arguments);
    var b = btyList().filter(function (x) { return "bounty:" + x.bid === id; })[0]; if (!b) return;
    var o = worldOrigin(), card = $("gpop"), box = $("gpopin"); if (!o) return toast("Finding where you are…");
    box.replaceChildren();
    var done = b.got >= b.need, at = done ? b.shop : b.place, d = Math.round(metresApart(o, at));
    var row = el("div", "gprow"), t = el("span");
    t.append(el("b", "", (done ? "Bounty done: " : "Bounty: ") + b.name + " " + b.got + "/" + b.need),
      el("small", "", (done ? "Bring word back to the " + b.shop.title : "Near " + b.place.name) + " · " + d + " m away · " + btyReward(b) + " · " + btyLeft(b)));
    row.append(done ? ico("scroll", 40) : btyArt(b.mon, 44), t); box.append(row);
    var go = function (label, fn) { var x = btn(label, fn, true); x.className = "gbig"; box.append(x); };
    if (done) go(d <= 150 ? "Enter the shop" : "Walk to the shop (" + d + " m)", function () {
      if (d > 150) return toast("Walk within about 150 m"); card.hidden = true;
      var sh = (WD.shops || []).filter(function (x) { return Math.abs(x.lat - b.shop.lat) < 1e-6 && Math.abs(x.lon - b.shop.lon) < 1e-6; })[0];
      openShop2(sh || {sells: b.shop.sells, lat: b.shop.lat, lon: b.shop.lon, title: b.shop.title, name: "", icon: "coin"});
    });
    else go(d <= 150 ? "Hunt" : "Walk to " + b.place.name + " (" + d + " m)", function () {
      if (d > 150) return toast("Walk within about 150 m"); card.hidden = true; encounter({how: "bounty", bid: b.bid});
    });
    var x = btn("Close", function () { card.hidden = true; }); x.className = "plain"; box.append(x);
    card.hidden = false;
  };
})();

// ---------- after a bounty fight ----------
(function () {
  var _gc = gcall;
  gcall = function (action, args) {
    var keep = G.st, r = _gc.apply(this, arguments);
    // an empty answer is never a game state: keep the old one (it used to open the hero maker, as recruit Ascend did)
    if (r && !r.error && typeof r === "object" && !Object.keys(r).length && action !== "state") { G.st = keep; r.error = "Something went wrong"; try { toast(r.error); } catch (e) {} return r; }
    try { if (action === "end" && r && r.result && r.result.bounty && r.result.bounty.need) { var q = r.result.bounty; setTimeout(function () { toast(q.got >= q.need ? "Bounty done: " + q.name + " " + q.got + "/" + q.need + ". Bring word back to the shop" : "Bounty: " + q.name + " " + q.got + "/" + q.need); }, 1200); } } catch (e) {}
    return r;
  };
})();

// ---------- the Guild keeps your list ----------
(function () {
  if (typeof guildTab !== "function") return;
  var _gt = guildTab;
  guildTab = function (b, st) {
    var r = _gt.apply(this, arguments);
    try {
      var list = btyList(); b.append(el("h2", "", "Shop bounties"));
      if (!list.length) { b.append(el("p", "sub", "Shops on the map post bounties for monsters near real places. Visit a shop to take one (up to 3 at a time).")); return r; }
      var o = worldOrigin && worldOrigin();
      list.forEach(function (q) {
        var done = q.got >= q.need, at = done ? q.shop : q.place, d = o ? Math.round(metresApart(o, at)) : null;
        b.append(gearRow(btyArt(q.mon, 30), q.name + " · " + q.got + " of " + q.need, (done ? "Done: return to the " + q.shop.title : "Near " + q.place.name) + (d != null ? " · " + d + " m" : "") + " · " + btyReward(q) + " · " + btyLeft(q),
          done ? "" : "Drop", function () { var x = gcall("bounty", {op: "drop", bid: q.bid}); if (!x.error) { toast("Bounty dropped"); gameDraw(); } }));
      });
      var n = (st.hero && st.hero.bountiesDone) || 0; if (n) b.append(el("p", "sub", n + (n === 1 ? " bounty" : " bounties") + " finished so far."));
    } catch (e) {}
    return r;
  };
})();
