"use strict";
/* Gear with a life of its own: generated weapons and armor with random special effects, potentials opened by real quests,
   refining, the Blacksmith's seals, soul champions, tavern rumors and the seven god weapons. */
RAR_CLS.push("r6");

// generated gear is part of the hero: add it to the catalog whenever the state changes
var _gcatGear = gcat;
gcat = function () {
  var c = _gcatGear(), g = G.st && G.st.hero && G.st.hero.gen;
  if (g && g !== G.genSeen) { Object.keys(g).forEach(function (k) { c.shop[k] = g[k]; }); G.genSeen = g; }
  return c;
};
var _gearIcoGear = gearIco;
gearIco = function (id, fallback, size) { var it = gcat().shop[id]; return _gearIcoGear(it && it.look ? it.look : id, fallback, size); };
var _itemIconGear = itemIcon;
itemIcon = function (id) { var it = gcat().shop[id]; return it && it.gen ? (it.kind === "weapon" ? it.type : "shield") : _itemIconGear(id); };

var EL_LABEL = {fire: "Fire", ice: "Ice", thunder: "Thunder", wind: "Wind", light: "Light", dark: "Dark"};
var ST_LABEL = {burn: "Burn", poison: "Poison", stun: "Stun", freeze: "Frozen"};
/** One special effect, in plain words. */
function fxText(e) {
  var p = Math.round(e.v * 100) + "%";
  switch (e.k) {
    case "elem": return EL_LABEL[e.el] + " damage +" + p;
    case "drain": return "Absorbs " + p + " of damage dealt as HP";
    case "stat": return ((window.STAT_TAG || {})[e.s] || STAT_NAME[e.s] || e.s) + " +" + p;
    case "bp": return "Starts each battle with +" + e.v + " BP";
    case "gold": return "Battle Lumens +" + p;
    case "xp": return "EXP +" + p;
    case "st": return "Inflicts " + ST_LABEL[e.s] + " on hit (" + p + ")";
    case "regen": return "Restores " + p + " HP each turn";
    case "crit": return "Critical chance +" + p;
    case "guard": return "Damage taken -" + p;
  }
  return "";
}
var _itemTextGear = itemText;
itemText = function (it) {
  if (!it.gen) return _itemTextGear(it);
  var base = it.kind === "weapon" ? it.type + " · ATK " + it.atk + (it.mag ? " · MAG " + it.mag : "") : "DEF " + it.def + " · MDEF " + it.mdef;
  return base + " · Forged by " + it.maker;
};

// ---------- the Bag card: effects, potentials, refining, scrapping ----------
var _bagCardGear = bagCard;
bagCard = function (x, eq) {
  _bagCardGear(x, eq);
  if (!x.gear) return;
  var cards = document.querySelectorAll(".dexcard"), box = cards[cards.length - 1], inner = box && box.querySelector(".gcard");
  if (!inner) return;
  var it = x.it, P = (G.st.pots || {})[x.id] || {}, where = inner.querySelector(".gbig, .plain");
  var sec = el("div", "gearsec");
  if (it.rar >= 6) sec.append(el("p", "godline", "God weapon · stage " + (P.stage || 0) + " of 10 · grows with every win and every 1,000 steps"),
    bBar("xpbar", P.stage >= 10 ? 1 : (P.gxp || 0), P.stage >= 10 ? 1 : (P.next || 1)));
  var fxs = Array.isArray(it.fx) ? it.fx : it.fx ? [String(it.fx)] : []; // v0.70: one effect can come as a plain value
  if (fxs.length) { sec.append(el("b", "fxhead", "Special effects")); fxs.forEach(function (e) { sec.append(el("p", "fxline", "✦ " + fxText(e))); }); }
  var list = P.list || [];
  if (list.length) {
    sec.append(el("b", "fxhead", "Potential"));
    list.forEach(function (q, i) {
      var row = el("div", "potrow" + (q.open ? " open" : ""));
      row.append(el("span", "pe", q.open ? "✦ " + fxText(q.e) : q.e ? "🔒 " + fxText(q.e) : "🔒 ???"));
      if (!q.open) {
        row.append(el("small", "", q.t + " · " + q.n.toLocaleString() + " / " + q.need.toLocaleString()), bBar("xpbar", q.n, q.need));
        var acts = el("div", "potacts"), items = G.st.hero.items || {}, me = G.st.hero.job, ok = function (r, msg) { if (!r.error) { toast(msg); box.remove(); gameDraw(); bagCard({id: x.id, it: gcat().shop[x.id], gear: true}, eq); } };
        if (it.rar < 6) {
          if (me === "smith" && !P.smith) acts.append(btn("Open (Blacksmith)", function () { ok(gcall("potsmith", {id: x.id, i: i}), "Potential opened"); }));
          if (items.i_smithseal) acts.append(btn("Smith's Seal (" + items.i_smithseal + ")", function () { ok(gcall("potseal", {id: x.id, i: i}), "Potential opened"); }));
          if (items.i_qstone) acts.append(btn("Change quest (" + items.i_qstone + ")", function () { ok(gcall("potreroll", {id: x.id, i: i}), "A new quest"); }));
        }
        [].forEach.call(acts.children, function (b2) { b2.className = "plain"; });
        if (acts.children.length) row.append(acts);
      }
      sec.append(row);
    });
    if (it.rar === 5 && !P.seen && list.some(function (q) { return !q.open; })) {
      var cls = G.st.stats && G.st.stats.cls, n = (G.st.hero.items || {}).i_appseal || 0;
      if (cls === "legendsmith" || n) sec.append(Object.assign(btn(cls === "legendsmith" ? "Appraise (Legendary Blacksmith)" : "Appraisal Seal (" + n + ")", function () { var r = gcall("appraise", {id: x.id}); if (!r.error) { toast("Its potential is revealed"); box.remove(); bagCard({id: x.id, it: gcat().shop[x.id], gear: true}, eq); } }), {className: "plain"}));
      else sec.append(el("p", "sub", "Mythical potential is a surprise, unless a Legendary Blacksmith appraises it."));
    }
  }
  if (it.rar >= 4 && it.kind === "weapon") {
    var soul = (G.st.recruits || {})["soul_" + x.id];
    if (soul) sec.append(el("p", "soulline", soul.joined ? "★ " + soul.name + " fights beside you" : "★ Soul champion: " + soul.name + ". Open every potential and recruit them in the Party tab"));
  }
  // refining: +1 to +10
  var ref = P.ref || 0, rar = Math.min(5, it.rar || 0);
  if (ref < 10) {
    var cost = 40 * (ref + 1) * (rar + 1), ore = 1 + Math.floor(ref / 2), chance = Math.min(98, Math.round((Math.max(.15, .95 - ref * .08) + (G.st.hero.job === "smith" ? .2 : 0) + (G.st.stats.cls === "legendsmith" ? .1 : 0)) * 100));
    var rb = btn("Refine to +" + (ref + 1) + " · " + cost + " Lumens, " + ore + " Iron Ore · " + chance + "%", function () {
      var r = gcall("refine", {id: x.id});
      if (r.error) return;
      var msg = r.refined ? "Success! Now +" + r.level : "It did not take. Only the materials were lost";
      toast(msg); if (typeof sfx === "function") sfx(r.refined ? "buff" : "debuff");
      box.remove(); gameDraw(); bagCard({id: x.id, it: gcat().shop[x.id], gear: true}, eq);
      var nc = document.querySelectorAll(".dexcard"), last = nc[nc.length - 1], act = last && last.querySelector(".gearact"); // the result also shows on the card itself
      if (act) act.parentNode.insertBefore(el("p", "refres " + (r.refined ? "ok" : "no"), msg), act);
    }); rb.className = "plain gearact"; // v0.51: readable two-line label (the pixel caps broke apart on phones)
    var haveOre = (G.st.hero.items || {}).m_ore || 0; // v0.57: show what you have, so a missing material is plain
    rb.replaceChildren(el("b", "", "Refine to +" + (ref + 1)), el("small", "", cost + " Lumens · " + ore + " Iron Ore (you have " + haveOre + ") · " + chance + "% success"));
    sec.append(rb);
  } else sec.append(el("p", "fxline", "Refined to +10, the most it can take"));
  // v0.40: show what refining adds
  var refAdd = function (v, r) { return v > 0 && r > 0 ? r * Math.max(2, Math.round(v * .10)) : 0; };
  var stats = it.kind === "weapon" ? [["Attack", it.atk], ["Magic", it.mag]] : [["Defense", it.def], ["Magic defense", it.mdef]];
  var now = stats.filter(function (q) { return q[1] > 0; }).map(function (q) { return q[0] + " " + (q[1] + refAdd(q[1], ref)) + (ref ? " (+" + refAdd(q[1], ref) + ")" : ""); }).join(" · ");
  var nxt = ref < 10 ? stats.filter(function (q) { return q[1] > 0; }).map(function (q) { return q[0] + " +" + (refAdd(q[1], ref + 1) - refAdd(q[1], ref)); }).join(" · ") : "";
  if (now) sec.insertBefore(el("p", "fxline", "Refined stats: " + now + (nxt ? ". Next level: " + nxt : "")), sec.lastChild);
  if (ref) { inner.querySelector("h3").textContent = it.name + " +" + ref;
    [].forEach.call(inner.querySelectorAll("p"), function (q) { // the summary line shows the refined numbers too
      if (q.closest(".gearsec")) return;
      q.textContent = q.textContent.replace(/\b(ATK|MAG|DEF|MDEF) (\d+)/g, function (m0, k, v) { var key = {ATK: "atk", MAG: "mag", DEF: "def", MDEF: "mdef"}[k]; return +v === (it[key] || 0) ? k + " " + refV(x.id, +v) : m0; });
    });
  }
  if (!eq && it.rar < 6) {
    var sc = btn("Scrap for Iron Ore and Lumens", function () {
      if (!sc.dataset.sure) { sc.dataset.sure = 1; sc.replaceChildren(el("b", "", "Tap again to scrap"), el("small", "", "This cannot be undone")); return; }
      var r = gcall("scrap", {id: x.id}); if (!r.error) { toast("Scrapped: " + r.scrapped.ore + " Iron Ore, " + r.scrapped.coins + " Lumens"); box.remove(); gameDraw(); }
    }); sc.className = "plain gearact"; sc.replaceChildren(el("b", "", "Scrap"), el("small", "", "Yields Iron Ore and Lumens"));
    sec.append(sc);
  }
  inner.insertBefore(sec, where);
};

// ---------- the Blacksmith forges seals; the tavern tells of god weapons ----------
var _skillsTabGear = skillsTab;
skillsTab = function (b, st) {
  if (st.hero.job === "smith") {
    var card = el("div", "gcard"), legend = st.stats.cls === "legendsmith";
    card.append(el("b", "", "The forge"), el("small", "", "Once a day, forge a Smith's Seal from 2 Iron Ore" + (legend ? " (and an Appraisal Seal)" : "") + ". A seal opens one potential of any gear, yours or a friend's: trade it to them. Refining succeeds more often for you."));
    var f = btn("Forge seals", function () { var r = gcall("forgeseal"); if (!r.error) { toast("Forged: " + r.forged); gameDraw(); } }); f.className = "gbig";
    card.append(f); b.append(card);
  }
  _skillsTabGear(b, st);
};
var _guildTabGear = guildTab;
guildTab = function (b, st) {
  _guildTabGear(b, st);
  var rs = st.rumors || [];
  b.append(el("h2", "", "Tavern rumors"));
  b.append(el("p", "sub", rs.length ? "Travelers whisper of old legends hidden around the world. New talk every Monday." : "No one has anything new to tell."));
  rs.forEach(function (t) { var c = el("div", "gcard rumor"); c.append(el("small", "", "“" + t + "”")); b.append(c); });
};

// ---------- battle: special effects and open potentials ----------
var _battleStartGear = battleStart;
battleStart = function (fight) {
  _battleStartGear(fight);
  var hero = B.party[0], pots = (G.st.stats && G.st.stats.pots) || [];
  hero.pots = pots;
  pots.forEach(function (e) {
    if (e.k === "bp") hero.bp = Math.min(6, hero.bp + e.v);
    if (e.k === "regen") hero.regen = (hero.regen || 0) + e.v;
  });
  // soul champions carry their weapon's element
  B.party.forEach(function (u) { if (u.soul && u.welem) u.welem = u.welem; });
  bdraw();
};
function potsOf(u, k) { return (u && u.pots || []).filter(function (e) { return e.k === k; }); }
var _hurtGear = hurt;
hurt = function (src, t, d, o) {
  o = o || {};
  var types = o.types || [];
  if (src && src.pots) {
    potsOf(src, "elem").forEach(function (e) { if (types.indexOf(e.el) >= 0) d *= 1 + e.v; });
    var cr = potsOf(src, "crit").reduce(function (n, e) { return n + e.v; }, 0);
    if (cr && Math.random() < cr) { d *= 2; floatTxt(t, "Critical!", "#ffd23f"); }
  }
  if (t && t.pots) potsOf(t, "guard").forEach(function (e) { d *= 1 - e.v; });
  var dealt = _hurtGear(src, t, d, o);
  if (src && src.pots && dealt > 0) {
    var dr = potsOf(src, "drain").reduce(function (n, e) { return n + e.v; }, 0);
    if (dr && src.hp > 0) src.hp = Math.min(src.mhp, src.hp + Math.max(1, Math.round(dealt * dr)));
    if (t.hp > 0) potsOf(src, "st").forEach(function (e) { if (Math.random() < e.v) addSt(t, e.s, 1); });
  }
  return dealt;
};

// ---------- the god weapon's hidden room, on the second floor of a worthy dungeon ----------
var _dgFloorGear = dgFloor;
dgFloor = function (n) {
  _dgFloorGear(n);
  if (n !== 2 || !DG.run || !DG.run.god) return;
  // a cracked wall beside a room, behind which the guardian waits
  for (var t = 0; t < 400; t++) {
    var q = DG.rooms[1 + (t % Math.max(1, DG.rooms.length - 2))] || DG.rooms[0];
    var x = q.x - 1, y = q.y + (t % q.h);
    if (x > 0 && DG.grid[y][x] === 1 && DG.grid[y][x - 1] === 1 && !dgEnt(x, y)) {
      DG.grid[y][x] = 0;
      DG.ents.push({t: "secret", x: x, y: y});
      DG.ents.push({t: "guardian", x: x - 1, y: y, id: dgPickMon(Math.random, true)});
      DG.grid[y][x - 1] = 0;
      break;
    }
  }
  whenArt(function () { dgPaint(); dgDraw(); });
  setTimeout(function () { dgMsg("Something calls to you from behind a cracked wall…"); }, 3800);
};
var _dgDrawGear = dgDraw;
dgDraw = function () {
  _dgDrawGear();
  var w = $("dgworld"), z = DG_PX * DG_S;
  if (!w) return;
  DG.ents.forEach(function (e) {
    if (e.gone || (e.t !== "secret" && e.t !== "guardian" && e.t !== "godaltar")) return;
    var d = el("div", "dge " + e.t); d._e = e; d.style.width = d.style.height = z + "px"; // v0.52: placed like every dungeon thing (dgPlace)
    if (e.t === "guardian") { var mc = monsterCanvas(e.id, 2); mc.style.cssText = "width:100%;height:100%;image-rendering:pixelated"; d.append(mc); }
    else d.append(dgTileCv(e.t === "secret" ? DG_TILE.wall[DG.run.theme] : DG_TILE.portal, 0)), d.firstChild.style.width = d.firstChild.style.height = "100%";
    w.append(d); if (typeof dgPlace === "function") dgPlace(d);
  });
};
var _dgStepGear = dgStep;
dgStep = function (dx, dy) {
  if (DG.on && !DG.busy && !(window.B && !$("battle").hidden)) {
    var e = dgEnt(DG.x + dx, DG.y + dy);
    if (e && e.t === "guardian") {
      clearInterval(DG.hold);
      var r = gcall("encounter", {how: "dungeon", trial: true});
      if (r.error) return;
      DG.fighting = e; e.trialFight = true;
      toast("The guardian of the " + gcat().shop[DG.run.god].name + " tests your worth!");
      return battleStart(r.fight);
    }
    if (e && e.t === "godaltar") {
      DG.x += dx; DG.y += dy;
      var c = gcall("dungeon", {op: "claim"});
      if (!c.error) {
        e.gone = true;
        var it = gcat().shop[c.god], box = el("div", "dexcard"), inner = el("div", "gcard r6");
        inner.append(gearIco(c.god, "sword2", 64), el("h3", "", it.name), el("p", "rar", "God weapon"),
          el("p", "", "It chose you. It starts weak, but it grows with every battle you win and every step you walk, until it becomes " + it.gname + "."));
        var ok = btn("Take it", function () { box.remove(); }); ok.className = "gbig"; inner.append(ok);
        box.append(inner); document.body.append(box);
      }
      return dgDraw();
    }
  }
  return _dgStepGear(dx, dy);
};
var _battleEndGear = battleEnd;
battleEnd = function (won, ran) {
  var e = DG.on && DG.fighting;
  _battleEndGear(won, ran);
  if (e && e.trialFight && won) { DG.ents.push({t: "godaltar", x: e.x, y: e.y}); setTimeout(function () { dgMsg("You are worthy. Step onto the altar"); dgDraw(); }, 100); }
};

// ---------- v0.18: the starter pack, gear boxes and dodging ----------
setInterval(function () {
  var h = G.st && G.st.hero;
  if (!h || !h.packNew || document.querySelector(".dexcard.pack") || (window.B && B && !$("battle").hidden)) return;
  var box = el("div", "dexcard pack"), inner = el("div", "gcard"), g = el("div", "drew");
  inner.append(el("h3", "", "Starter pack"), el("p", "", "Supplies for your journey. Boxes hold new gear; the Dungeon Key opens a dungeon anywhere."));
  [["i_potion", "potion", "10 Potions"], ["i_hipotion", "potion", "3 Hi-Potions"], ["i_ether", "ether", "5 Ethers"], ["i_seal", "seal", "10 Seal Cards"], ["i_seal2", "seal", "3 Great Seal Cards"],
    ["m_ore", "potion", "12 Iron Ore"], ["i_wbox", "sword2", "2 Weapon Boxes"], ["i_abox", "shield", "2 Armor Boxes"], ["i_dkey", "chest", "Dungeon Key"]].concat(h.packCoins ? [["coin", "coin", h.packCoins + " Lumens"]] : []).forEach(function (x) {
    var d = el("div"); d.append(gearIco(x[0], x[1], 32), el("span", "", x[2])); g.append(d);
  });
  inner.append(g);
  var ok = btn("Open the boxes now", function () {
    box.remove(); gcall("packseen");
    ["i_wbox", "i_abox"].forEach(function (b) { var n = (G.st.hero.items || {})[b] || 0; for (var k = 0; k < Math.min(n, 2); k++) openBoxShow(b); }); // v0.52: two of each
  }); ok.className = "gbig"; inner.append(ok);
  var later = btn("Later", function () { box.remove(); gcall("packseen"); }); later.className = "plain"; inner.append(later);
  box.append(inner); document.body.append(box);
}, 2500);
/** Opens a gear box and shows what came out. */
function openBoxShow(id) {
  var r = gcall("openbox", {id: id});
  if (r.error) return;
  var it = gcat().shop[r.opened];
  if (!it) return;
  bagCard({id: r.opened, it: it, gear: true}, false);
  var cards = document.querySelectorAll(".dexcard"), top = cards[cards.length - 1];
  if (top) { var p = el("p", "boxnew", "New from the box!"); top.querySelector(".gcard").prepend(p); }
}
var _bagCardBox = bagCard;
bagCard = function (x, eq) {
  _bagCardBox(x, eq);
  if (!x.it || !x.it.box || x.gear) return;
  var cards = document.querySelectorAll(".dexcard"), box = cards[cards.length - 1], inner = box && box.querySelector(".gcard");
  if (!inner) return;
  var b = btn("Open", function () { box.remove(); openBoxShow(x.id); if (G.tab === "bag") gameDraw(); }); b.className = "gbig";
  inner.insertBefore(b, inner.querySelector(".plain"));
};
// dodging: the more dexterity, the more often an attack misses you (half as often for spells)
function dexOf(u) { return u.dex != null ? u.dex : Math.round((u.spd || 8) * (u.side === "foe" ? .7 : .8)); }
var _hurtDodge = hurt;
hurt = function (src, t, d, o) {
  o = o || {};
  if (src && t && src !== t && t.hp > 0 && !o.reflected && !o.dot && (o.phys || o.magic)) {
    var ch = Math.max(.02, Math.min(.3, (dexOf(t) - dexOf(src) * .5) / 100)) * (o.magic && !o.phys ? .5 : 1);
    if (stOf(t).stun || stOf(t).sleep || stOf(t).freeze) ch = 0; // no dodging when you cannot move
    if (Math.random() < ch) { floatTxt(t, "Dodge!", "#8ec8ff"); if (typeof anim === "function") anim(t, "dodge", 300); return 0; }
  }
  return _hurtDodge(src, t, d, o);
};
var _battleStartDodge = battleStart;
battleStart = function (fight) {
  _battleStartDodge(fight);
  if (B && B.party[0] && G.st.stats) B.party[0].dex = G.st.stats.dex;
};

// ---------- v0.18: hammers, and weapons from other classes ----------
if (!ICO.hammer) ICO.hammer = [380, "#c9ced4"];
if (typeof ARM_T !== "undefined" && ARM_T.hammer === undefined) ARM_T.hammer = 380;
// a Blacksmith holding a weapon that is not a hammer: each battle, one of its effects may be sealed
var _battleStartSeal = battleStart;
battleStart = function (fight) {
  _battleStartSeal(fight);
  var hero = B && B.party[0], s = G.st.stats || {};
  if (!hero || G.st.hero.job !== "smith" || (s.offhand || 1) >= 1) return;
  var mine = (hero.pots || []).filter(function (e) { return e.slot === "weapon"; });
  if (!mine.length || Math.random() < .35) return;
  var e = mine[Math.floor(Math.random() * mine.length)];
  hero.pots = hero.pots.filter(function (x) { return x !== e; });
  if (e.k === "bp") hero.bp = Math.max(0, hero.bp - e.v);
  if (e.k === "regen") hero.regen = Math.max(0, (hero.regen || 0) - e.v);
  setTimeout(function () { blog("Your grip slips: “" + fxText(e) + "” is sealed this battle"); }, 900);
};
var _bagCardOff = bagCard;
bagCard = function (x, eq) {
  _bagCardOff(x, eq);
  var it = x.it, h = G.st.hero;
  if (!x.gear || !it || it.kind !== "weapon" || (gcat().jobs[h.job].arms || []).indexOf(it.type) >= 0) return;
  var cards = document.querySelectorAll(".dexcard"), inner = cards.length && cards[cards.length - 1].querySelector(".gcard");
  if (inner) inner.insertBefore(el("p", "warn", offText(h.job)), inner.querySelector(".gearsec") || inner.querySelector(".gbig"));
};

// ---------- icons for every weapon and item: hammers, whips, fists and guns have their own now ----------
Object.assign(RAVEN_ALIAS, {
  w_hammer: ["hammer", ""], w_lhammer: ["hammer", ""], w_fhammer: ["hammer_g", ""], w_runehammer: ["hammer_g", "hue-rotate(-20deg) saturate(1.4)"], w_starhammer: ["hammer_b", "hue-rotate(40deg)"],
  w_lwhip: ["whip", ""], w_thornwhip: ["whip", "hue-rotate(60deg)"], w_chainwhip: ["whip_b", ""], w_firewhip: ["whip_r", ""], w_dragonlash: ["whip_r", "saturate(1.6) brightness(1.1)"],
  w_knuckle: ["fist", ""], w_goldfist: ["fist_g", ""],
  w_flintlock: ["gun", ""], w_musket: ["gun", "brightness(.9)"], w_rifle: ["gun_g", "hue-rotate(-25deg)"], w_blaster: ["gun_b", ""], w_railgun: ["gun_b", "hue-rotate(60deg) saturate(1.5)"],
  w_fang: ["w_adagger", "hue-rotate(-40deg) saturate(1.6)"], w_crossbow: ["w_lbow", "hue-rotate(20deg) brightness(.9)"],
  g_kusanagi: ["w_excal", "hue-rotate(120deg)"], g_mjolnir: ["hammer_b", "saturate(1.6)"], g_rastaff: ["w_yggdrasil", "hue-rotate(-60deg) saturate(1.5)"],
  g_thunderbird: ["w_moonbow", "hue-rotate(180deg)"], g_tumi: ["w_kunai", "sepia(1) saturate(4) hue-rotate(-10deg)"], g_trident: ["w_gungnir", "hue-rotate(160deg)"], g_aurora: ["fist_b", "hue-rotate(120deg) brightness(1.2)"],
  i_dkey: ["chest", "hue-rotate(200deg)"], i_qstone: ["gem", "hue-rotate(90deg)"], i_smithseal: ["i_seal", "sepia(1) saturate(2) hue-rotate(-30deg)"], i_appseal: ["i_seal", "hue-rotate(300deg) saturate(1.8)"],
  i_wbox: ["chest", ""], i_abox: ["chest", "hue-rotate(160deg)"]});
// generated gear borrows its base's icon (set as look); give the item card a sensible fallback instead of a potion
var _gearIcoFallback = gearIco;
gearIco = function (id, fallback, size) {
  var it = gcat().shop[id];
  if (it && fallback === "potion") fallback = it.kind === "weapon" ? (it.type || "sword2") : it.kind === "armor" ? "shield" : fallback;
  return _gearIcoFallback(id, fallback, size);
};

// ---------- one-of-a-kind looks: generated gear picks its icon from a big pool for its type ----------
/* gear.png: 32 px icons from 32rogues, the Pixel Weapons pack, Fantasy Epic Weapons, the axe and dagger sheets and Raven;
   guns.png: 64 px sci-fi guns from Eradication Wars by Reactorcore (CC BY 4.0). */
var GEAR_POOL = {"sword":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,74,75,76,77,78,79,80,81,82,83,84,85,86,137,146,155,164,173,230,231,232,233,234,235,236,237,238],"dagger":[20,21,22,132,141,150,159,168,177,226,227,228,229],"axe":[23,24,25,26,27,28,133,134,138,139,147,148,156,157,165,166,174,175,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224],"spear":[29,43,44,45,46,47,87,88,89,90,91,92,93,94,95,96,97,98,99,100,143,152,161,170,179],"hammer":[30,31,32,33,34,35,36,37,38,39,40,41,42,130,131,140,149,158,167,176,225],"whip":[48,49,50,129,239,240,241],"bow":[51,52,53,54,55,115,116,117,118,119,120,121,122,123,124,125,126,127,128,142,151,160,169,178],"staff":[56,57,58,59,60,61,62,63,64,65,101,102,103,104,105,106,107,108,109,110,111,112,113,114,144,153,162,171,180],"armor":[66,67,68,69,70,71,135,136],"fist":[72,73,145,154,163,172,181,242,243,244]}, GUN_POOL = [0, 1, 2, 3, 4, 5, 6, 7, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52];
function gearCell(sheet, i, cell, size) {
  var cv = document.createElement("canvas"); cv.width = cv.height = cell; cv.className = "ico rv";
  if (size) cv.style.width = cv.style.height = size + "px";
  whenArt(function () { var g = ART.sheets[sheet]; if (!g) return; var cols = g.canvas.width / cell; cv.getContext("2d").drawImage(g.canvas, (i % cols) * cell, Math.floor(i / cols) * cell, cell, cell, 0, 0, cell, cell); });
  return cv;
}
function gearLook(id, it, size) {
  var h = 0; for (var k = 0; k < id.length; k++) h = (h * 31 + id.charCodeAt(k)) | 0; h = Math.abs(h);
  if (it.kind === "weapon" && it.type === "gun") return gearCell("guns", GUN_POOL[h % GUN_POOL.length], 64, size);
  var pool = GEAR_POOL[it.kind === "armor" ? "armor" : it.type];
  if (!pool || !pool.length) return null;
  return gearCell("gear", pool[h % pool.length], 32, size);
}
var _gearIcoLook = gearIco;
gearIco = function (id, fallback, size) {
  var it = gcat().shop[id];
  if (it && (it.gen || id === "w_blaster" || id === "w_railgun")) { var c = gearLook(id, it, size); if (c) return c; }
  return _gearIcoLook(id, fallback, size);
};

// v0.45: the Main Class Change Scroll opens the class tree, where the main class is changed
var _bagCardScroll = bagCard;
bagCard = function (x, eq) {
  var r = _bagCardScroll.apply(this, arguments);
  try {
    if (x && x.id === "i_mscroll") {
      var all = document.querySelectorAll(".dexcard"), box = all[all.length - 1], inner = box && box.querySelector(".gcard");
      if (inner) { var u = btn("Use", function () { box.remove(); ctOpen(); toast("Pick the new main class at the top"); }); u.className = "gbig"; inner.insertBefore(u, inner.querySelector("button.plain")); }
    }
  } catch (e) {}
  return r;
};
