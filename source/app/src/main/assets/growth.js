"use strict";
/* v0.14: the Skills screen (skill tree, ascension, spell mastery and evolution, adventurers' ascension), the Bag, and the daily reward.
   Every change is asked of Hero.java, which checks it; this file only shows and asks. */
var STAT_NAME = {hp: "HP", sp: "SP", atk: "attack", mag: "magic", def: "defense", mdef: "magic defense", spd: "speed"};
var RAR_CLS = ["r0", "r1", "r2", "r3", "r4", "r5"];
function rarName(r) { return (gcat().rarity || [])[r || 0] || "Normal"; }
function bonusText(b) { return Object.keys(b || {}).map(function (k) { return "+" + Math.round(b[k] * 100) + "% " + STAT_NAME[k]; }).join(", "); }

// ---------- the Skills screen ----------
function skillsTab(b, st) {
  var h = st.hero, s = st.stats, cat = gcat(), tree = cat.trees[h.job], mine = h.tree || [];
  // ascension
  var q = st.ascension || {}, ac = el("div", "gcard asc");
  ac.append(el("b", "", s.clsName ? "Ascended: " + s.clsName : "Ascension"));
  if (s.clsName) ac.append(el("small", "", "Class ascended! +3 skill points and a new class skill."));
  else if (!q.open) ac.append(el("small", "", "At level " + (q.level || 10) + " your " + cat.jobs[h.job].name + " can take the ascension quest and evolve into a stronger class."));
  else {
    (q.steps || []).forEach(function (x) { var r = el("div", "qstep" + (x.n >= x.need ? " done" : "")); r.append(el("span", "", x.t), el("i", "", x.n + " / " + x.need)); ac.append(r); });
    (cat.classes[h.job] || []).forEach(function (c) {
      var x = btn("", function () { var r = gcall("ascend", {cls: c.id}); if (!r.error) { toast("You are now a " + c.name + "!"); gameDraw(); } });
      x.append(el("b", "", c.name), el("small", "", c.about + " · " + bonusText(c.bonus) + " · " + (cat.skills[c.skill] || {}).name));
      x.className = "classpick"; x.disabled = !q.done; ac.append(x);
    });
  }
  b.append(ac);
  // the tree: three paths
  b.append(el("h2", "", "Skill tree"));
  b.append(el("p", "sub", "Skill points: " + s.points + ". You get one each level. Each path learns from the top down."));
  var grid = el("div", "tree");
  tree.branches.forEach(function (name, bi) {
    var col = el("div", "branch"); col.append(el("b", "bname", name));
    tree.nodes.filter(function (n) { return n.b === bi; }).forEach(function (n) {
      var have = mine.indexOf(n.id) >= 0, open = !have && (!n.need || mine.indexOf(n.need) >= 0);
      var x = el("button", "node" + (have ? " have" : open ? " open" : " locked"));
      x.append(n.skill ? ico(skillIco(skillOf(n.skill)), 22) : (rico("t_tree", 22) || ico("star", 22)), el("span", "", n.name));
      x.onclick = function () { nodeCard(n, have, open, s.points); };
      if (n.skill && typeof holdTip === "function") holdTip(x, function () { return skillOf(n.skill); });
      col.append(x);
    });
    grid.append(col);
  });
  b.append(grid);
  // v0.29b: spare points train a stat (+2% each), so every point has a use
  var at = s.attr || {}, tr = el("div", "attrs");
  tr.append(el("b", "bname", "Training · +2% per point"));
  [["hp", "HP"], ["sp", "SP"], ["atk", "Attack"], ["mag", "Magic"], ["def", "Defense"], ["mdef", "Magic def."], ["spd", "Speed"]].forEach(function (q) {
    var n = at[q[0]] || 0, x = el("button", "attr" + (s.points > 0 ? " open" : ""));
    x.append(el("span", "", q[1]), el("small", "", n ? "+" + (n * 2) + "% (" + n + ")" : "—"));
    x.disabled = s.points <= 0;
    x.onclick = function () { var r = gcall("attr", {stat: q[0]}); if (!r.error) { toast(q[1] + " +2%"); gameDraw(); } };
    tr.append(x);
  });
  b.append(tr);
  if (mine.length || Object.keys(at).length) { var rs = btn("Reset the tree (100 Lumens)", function () { var r = gcall("reset"); if (!r.error) { toast("Skill points returned"); gameDraw(); } }); rs.className = "plain"; b.append(rs); }
  // spells grow with use
  b.append(el("h2", "", "Mastery"));
  b.append(el("p", "sub", "Hold a skill to inspect it. Use it 20 times to master it, then evolve it with Arcane Dust and a Mana Crystal (monster drops; sold at churches)."));
  var ms = h.mastery || {}, ev = h.evolved || [], items = h.items || {};
  s.skills.forEach(function (id) {
    var x = skillOf(id), n = ms[id] || 0, done = ev.indexOf(id) >= 0, ready = !done && n >= 20;
    var row = gearRow(skillIco(x), x.name + (done ? " (evolved)" : ""), done ? "Evolved: greater power and effect" : "Mastery " + Math.min(n, 20) + " / 20" + (ready ? " · ready to evolve into " + (EVO_NAME[id] || x.name + " II") : ""),
      done ? "" : "Evolve", function () { var r = gcall("evolve", {skill: id}); if (!r.error) { toast(x.name + " evolved into " + (EVO_NAME[id] || x.name + " II") + "!"); gameDraw(); } },
      !ready || !items.m_dust || !items.m_crystal);
    row.append(bBar("xpbar", Math.min(n, 20), 20));
    if (typeof holdTip === "function") holdTip(row, function () { return x; });
    b.append(row);
  });
  // adventurers ascend too
  var party = h.party || [];
  if (party.length) {
    b.append(el("h2", "", "Adventurers' ascension"));
    b.append(el("p", "sub", "Ally Ascension: win 30 battles together and offer a Monster Heart. Grants a new title and a stronger ultimate."));
    party.forEach(function (k) {
      var r = (st.recruits || {})[k], wins = (h.bond || {})[k] || 0, done = (h.allyAsc || []).indexOf(k) >= 0; if (!r) return;
      var row = gearRow(srwCanvas(RECRUIT[k] ? RECRUIT[k].srw : 1, "down", 32), done ? ASC_TITLE[k] || r.name : r.name, done ? "Ascended" : "Battles together " + Math.min(wins, 30) + " / 30",
        done ? "" : "Ascend", function () { if (window.allyAscPick) return allyAscPick(k, r); var x = gcall("allyAscend", {id: k}); if (!x.error) { toast(r.name + " is now " + (ASC_TITLE[k] || r.name) + "!"); gameDraw(); } },
        wins < 30 || !items.m_heart);
      b.append(row);
    });
  }
}
function nodeCard(n, have, open, points) {
  var box = el("div", "dexcard"), inner = el("div", "gcard");
  var what = n.skill ? (typeof skillLong === "function" ? (function (d) { return d.tags.map(function (t) { return t.t; }).join(" · ") + ". " + d.lines.join(" "); })(skillLong(skillOf(n.skill))) : skillText(skillOf(n.skill))) : bonusText(n.bonus);
  inner.append(el("h3", "", n.name), el("p", "", (n.skill ? "New skill: " + gcat().skills[n.skill].name + ". " : "") + what),
    el("p", "", have ? "Learned" : open ? "Costs 1 skill point. You have " + points : "Learn the one above it first"));
  if (!have && open) { var l = btn("Learn", function () { var r = gcall("learn", {node: n.id}); box.remove(); if (!r.error) { toast(n.name + " learned!"); gameDraw(); } }); l.className = "gbig"; l.disabled = points <= 0; inner.append(l); }
  var c = btn("Back", function () { box.remove(); }); c.className = "plain"; inner.append(c);
  box.append(inner); box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box);
}

// ---------- the Bag ----------
var BAG = {cat: "all", sort: "rar"};
function bagTab(b, st) {
  var h = st.hero, shop = gcat().shop, list = [];
  Object.keys(h.items || {}).forEach(function (id) { if (h.items[id] > 0 && shop[id]) list.push({id: id, n: h.items[id], it: shop[id]}); });
  (h.owned || []).forEach(function (id) { if (shop[id]) list.push({id: id, n: 1, it: shop[id], gear: true}); });
  var seg = el("div", "seg cats");
  [["all", "All"], ["heal", "Healing"], ["battle", "Battle"], ["spirit", "Spirit"], ["mat", "Materials"], ["gear", "Gear"]].forEach(function (c) {
    var x = btn(c[1], function () { BAG.cat = c[0]; gameDraw(); }); x.setAttribute("aria-pressed", BAG.cat === c[0]); seg.append(x);
  });
  b.append(seg);
  var SORTS = [["rar", "Rarest"], ["power", "Power"], ["name", "Name"], ["n", "Most"]], si = Math.max(0, SORTS.map(function (c) { return c[0]; }).indexOf(BAG.sort));
  var so = el("div", "bagsort"), sb = btn("Sort: " + SORTS[si][1] + " ⇅", function () { BAG.sort = SORTS[(si + 1) % SORTS.length][0]; gameDraw(); }); sb.className = "plain sortbtn"; so.append(sb);
  list = list.filter(function (x) { return BAG.cat === "all" || (x.it.cat || "gear") === BAG.cat; });
  if (BAG.cat === "gear") { // gear by kind: each weapon type, armor, and what your class can use
    var kinds = {}, TN = {sword: "Swords", axe: "Axes", spear: "Spears", dagger: "Daggers", bow: "Bows", staff: "Staves", gun: "Guns", whip: "Whips", fist: "Fists", hammer: "Hammers"};
    list.forEach(function (x) { var k = x.it.kind === "armor" ? "armor" : x.it.kind === "accessory" ? "accessory" : x.it.type; kinds[k] = (kinds[k] || 0) + 1; });
    var ks = el("div", "seg kinds"), add = function (k, label) { var x = btn(label, function () { BAG.kind = k; gameDraw(); }); x.setAttribute("aria-pressed", (BAG.kind || "all") === k); ks.append(x); };
    add("all", "All"); add("mine", "My class");
    Object.keys(kinds).sort().forEach(function (k) { add(k, (k === "armor" ? "Armor" : k === "accessory" ? "Trinkets" : TN[k] || k) + " " + kinds[k]); });
    b.append(ks);
    var arms = gcat().jobs[h.job].arms;
    list = list.filter(function (x) { var k = x.it.kind === "armor" ? "armor" : x.it.kind === "accessory" ? "accessory" : x.it.type, kd = BAG.kind || "all"; return kd === "all" || (kd === "mine" ? k === "armor" || k === "accessory" || arms.indexOf(k) >= 0 : k === kd); });
  }
  var pw = function (it) { return (it.atk || 0) + (it.mag || 0) + (it.def || 0) + (it.mdef || 0); };
  list.sort(function (a, c) { return BAG.sort === "name" ? a.it.name.localeCompare(c.it.name) : BAG.sort === "n" ? c.n - a.n : BAG.sort === "power" ? pw(c.it) - pw(a.it) || (c.it.rar || 0) - (a.it.rar || 0) : (c.it.rar || 0) - (a.it.rar || 0) || a.it.name.localeCompare(c.it.name); });
  so.prepend(el("span", "sub", list.length ? list.length + " kinds of things" : "Nothing here yet")); b.append(so);
  if (!list.length) b.append(el("p", "sub", "Monster drops range from Normal to Mythical."));
  var g = el("div", "tiles bag");
  list.forEach(function (x) {
    var t = el("div", "tile " + RAR_CLS[x.it.rar || 0]), ti = el("div", "ti");
    ti.append(gearIco(x.id, x.it.kind === "weapon" ? x.it.type : x.it.kind === "armor" ? "shield" : x.it.kind === "mat" ? "gem" : "potion", 34));
    var eq = x.gear && (h.weapon === x.id || h.armor === x.id || h.acc === x.id || h.acc2 === x.id);
    var ref = x.gear && G.st.pots && G.st.pots[x.id] && G.st.pots[x.id].ref ? " +" + G.st.pots[x.id].ref : "";
    var stat = x.gear ? (x.it.kind === "armor" ? "DEF " + ((x.it.def || 0) + (x.it.mdef || 0)) : "ATK " + ((x.it.atk || 0) + (x.it.mag || 0))) : "";
    t.append(ti, el("b", "", x.it.name + ref), el("span", "pr", x.gear ? (eq ? "Equipped" : rarName(x.it.rar)) + " · " + stat : "× " + x.n));
    if (x.gear && x.it.kind === "weapon" && gcat().jobs[h.job].arms.indexOf(x.it.type) < 0) t.classList.add("offclass");
    t.onclick = function () { bagCard(x, eq); };
    g.append(t);
  });
  b.append(g);
}
function itemText(it) {
  if (it.d) return it.d;
  if (it.kind === "weapon") return it.type + " · ATK " + it.atk + (it.mag ? " · MAG " + it.mag : "") + (it.elem ? " · " + it.elem : "");
  if (it.kind === "armor") return "DEF " + it.def + " · MDEF " + it.mdef;
  if (it.kind === "mat") return "Reagent for spell evolution and ascension.";
  if (it.spirit) return "Begins a Spirit Journey. 2 granted daily.";
  if (it.all) return "Fully restores HP to all allies.";
  if (it.heal && it.sp) return "Fully restores HP and SP.";
  if (it.heal) return "Restores " + it.heal + " HP.";
  if (it.sp) return "Restores " + it.sp + " SP.";
  if (it.revive) return "Revives a fallen ally.";
  if (it.cure) return "Dispels all ailments.";
  if (it.dmg) return "Deals " + it.dmg + " " + ((window.EL_NAME && EL_NAME[it.type]) || it.type) + " damage to " + (it.to === "all" ? "all foes." : "one foe.");
  if (it.buff) return "Grants " + ({atk: "ATK", mag: "MAG", def: "DEF", mdef: "MDEF", spd: "SPD", hp: "HP", sp: "SP"}[it.buff] || STAT_NAME[it.buff]) + " up in battle.";
  if (it.escape) return "Guaranteed escape. No effect on bosses.";
  if (it.lure) return "Lures nearby monsters.";
  if (it.seal) return "Seals a weakened monster into a card.";
  return "";
}
function bagCard(x, eq) {
  var it = x.it, box = el("div", "dexcard"), inner = el("div", "gcard " + RAR_CLS[it.rar || 0]);
  var ic = gearIco(x.id, "potion", 64); inner.append(ic, el("h3", "", it.name), el("p", "rar", rarName(it.rar)), el("p", "", itemText(it)));
  if (!x.gear) inner.append(el("p", "", "You have " + x.n));
  var use = function (label, fn) { var u = btn(label, fn); u.className = "gbig"; inner.append(u); };
  if (it.dkey && typeof dungeonStart === "function") use("Open a dungeon", function () {
    box.remove(); var pick = el("div", "dexcard"), inner = el("div", "gcard"); inner.append(el("h3", "", "Which dungeon?"));
    ["cave", "crypt", "ruins", "sea"].forEach(function (t) { var b = btn(DG_NAME[t], function () { pick.remove(); dungeonStart({theme: t, key: true}); }); b.className = "gbig"; inner.append(b); });
    var c = btn("Back", function () { pick.remove(); }); c.className = "plain"; inner.append(c); pick.append(inner); document.body.append(pick);
  });
  if (it.kind === "item" && (it.heal || it.sp)) use("Use", function () { var r = gcall("use", {id: x.id}); box.remove(); if (!r.error) { toast(it.name + " used"); gameDraw(); } });
  if (x.gear && !eq) use("Equip", function () { var r = gcall("equip", {id: x.id}); box.remove(); if (!r.error) gameDraw(); });
  var c = btn("Close", function () { box.remove(); }); c.className = "plain"; inner.append(c);
  box.append(inner); box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box);
}

// ---------- the daily reward ----------
function dailyCheck() {
  if (!G.st || !G.st.daily || !G.st.hero || !G.st.hero.job || dailyCheck.busy) return;
  dailyCheck.busy = true;
  var r = gcall("daily"); dailyCheck.busy = false;
  if (r.error || !r.daily || r.daily.done) return;
  var box = el("div", "dexcard"), inner = el("div", "gcard daily");
  inner.append(el("h3", "", "Daily reward"), el("p", "", "Day " + r.daily.streak + " in a row" + (r.daily.streak < 7 ? ". Come back tomorrow for more Lumens" : "")));
  var g = el("div", "drew"), add = function (icon, text) { var d = el("div"); d.append(icon, el("span", "", text)); g.append(d); };
  add(ico("coin", 32), r.daily.coins + " Lumens");
  add(gearIco("i_potion", "potion", 32), "Potion");
  add(gearIco("i_ether", "potion", 32), "Ether");
  add(gearIco("i_spirit", "spirit", 32), "2 Spirit Elixirs");
  inner.append(g);
  var ok = btn("Thanks!", function () { box.remove(); }); ok.className = "gbig"; inner.append(ok);
  box.append(inner); document.body.append(box);
  if (typeof hudDraw === "function") hudDraw();
}
