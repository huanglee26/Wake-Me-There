"use strict";
/* v0.14: the Skills screen (skill tree, ascension, spell mastery and evolution, adventurers' ascension), the Bag, and the daily reward.
   Every change is asked of Hero.java, which checks it; this file only shows and asks. */
var STAT_NAME = {hp: "HP", sp: "SP", atk: "attack", mag: "magic", def: "defense", mdef: "magic defense", spd: "speed"};
var RAR_CLS = ["r0", "r1", "r2", "r3", "r4", "r5"];
function rarName(r) { return (gcat().rarity || [])[r || 0] || "Normal"; }
var STAT_TAG = {hp: "HP", sp: "SP", atk: "ATK", mag: "MAG", def: "DEF", mdef: "MDEF", spd: "SPD", dex: "DEX", bp: "BP"};
function bonusText(b) { return Object.keys(b || {}).map(function (k) { return (STAT_TAG[k] || k.toUpperCase()) + " +" + Math.round(b[k] * 100) + "%"; }).join(", "); }

// ---------- the Skills screen ----------
function skillsTab(b, st) {
  var h = st.hero, s = st.stats, cat = gcat(), tree = cat.trees[h.job], mine = h.tree || [];
  // ascension
  var q = st.ascension || {}, ac = el("div", "gcard asc");
  ac.append(el("b", "", s.clsName ? "Ascended: " + s.clsName : "Ascension"));
  if (s.clsName) ac.append(el("small", "", "Class ascended! +3 skill points and a new class skill."));
  else if (!q.open) ac.append(el("small", "", "At level " + (q.level || 10) + " your " + cat.jobs[h.job].name + " can take the ascension quest and evolve into a stronger class."));
  else {
    var live = typeof ctLive === "function" && ctLive(); // v0.45: with the class tree in use, the tree decides the path and the trial has a pure or a hybrid version
    if (live && q.version) { var hb = ac.querySelector("b"); if (hb) hb.textContent = "Master trial"; var vp = el("p", "ascver", q.version === "hybrid" ? "Hybrid version · " + ((ctSave().sum || {}).title || "") : "Pure version · " + cat.jobs[h.job].name); vp.style.cssText = "margin:2px 0 8px;font-weight:700;color:#8a5a2b"; ac.append(vp); }
    (q.steps || []).forEach(function (x) { var r = el("div", "qstep" + (x.n >= x.need ? " done" : "")); r.append(el("span", "", x.t), el("i", "", x.n + " / " + x.need)); ac.append(r); });
    if (live) {
      var mb = btn("Take the Master rank", function () { var r = gcall("ascend", {}); if (!r.error) { toast("Master rank: " + ((G.st.stats || {}).rankName || "")); gameDraw(); } });
      mb.className = "classpick"; mb.disabled = !q.done; ac.append(mb);
    } else
    (cat.classes[h.job] || []).forEach(function (c) {
      var x = btn("", function () { var r = gcall("ascend", {cls: c.id}); if (!r.error) { toast("You are now a " + c.name + "!"); gameDraw(); } });
      x.append(el("b", "", c.name), el("small", "", c.about + " · " + bonusText(c.bonus) + " · " + (cat.skills[c.skill] || {}).name));
      x.className = "classpick"; x.disabled = !q.done; ac.append(x);
    });
  }
  b.append(ac);
  // the tree: three paths (v0.45: once the class tree rules, the old tree is gone from view; its points stay saved)
  var ctOn = typeof ctRules === "function" && ctRules(ctSave()), items = h.items || {};
  if (!ctOn) {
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
  }
  // spells grow with use (v0.45: with the class tree, Fork nodes evolve skills instead)
  if (!ctOn) {
  b.append(el("h2", "", "Mastery"));
  b.append(el("p", "sub", "Hold a skill to inspect it. Use it 20 times to master it, then evolve it with Arcane Dust and a Mana Crystal (monster drops; sold at churches)."));
  var ms = h.mastery || {}, ev = h.evolved || [];
  s.skills.forEach(function (id) {
    var x = skillOf(id), n = ms[id] || 0, done = ev.indexOf(id) >= 0, ready = !done && n >= 20;
    var row = gearRow(skillIco(x), x.name + (done ? " (evolved)" : ""), done ? "Evolved: greater power and effect" : "Mastery " + Math.min(n, 20) + " / 20" + (ready ? " · ready to evolve into " + (EVO_NAME[id] || x.name + " II") : ""),
      done ? "" : "Evolve", function () { var r = gcall("evolve", {skill: id}); if (!r.error) { toast(x.name + " evolved into " + (EVO_NAME[id] || x.name + " II") + "!"); gameDraw(); } },
      !ready || !items.m_dust || !items.m_crystal);
    row.classList.add("mastrow"); row.append(bBar("xpbar", Math.min(n, 20), 20));
    if (typeof holdTip === "function") holdTip(row, function () { return x; });
    b.append(row);
  });
  }
  // adventurers ascend too
  var party = h.party || [];
  if (party.length) {
    b.append(el("h2", "", "Adventurers' ascension"));
    b.append(el("p", "sub", "Ally Ascension: win 30 battles together and offer a Monster Heart. Grants a new title and a stronger ultimate."));
    party.forEach(function (k) {
      var r = (st.recruits || {})[k], wins = (h.bond || {})[k] || 0, done = (h.allyAsc || []).indexOf(k) >= 0; if (!r) return;
      var alT = (st.team || []).concat(st.bench || []).filter(function (q) { return q.id === k; })[0], liveT = done && alT && alT.branch && alT.clsName ? r.name.split(" the ")[0] + " the " + alT.clsName : null; // v0.45
      var row = gearRow(srwCanvas(RECRUIT[k] ? RECRUIT[k].srw : 1, "down", 32), done ? liveT || ASC_TITLE[k] || r.name : r.name, done ? "Ascended" : "Battles together " + Math.min(wins, 30) + " / 30",
        done ? "" : "Ascend", function () { if (window.allyAscPick && !(typeof ctLive === "function" && ctLive())) return allyAscPick(k, r); var x = gcall("allyAscend", {id: k}); if (!x.error) { toast(r.name + " is now " + (ASC_TITLE[k] || r.name) + "!"); gameDraw(); } },
        wins < 30 || !items.m_heart);
      b.append(row);
      var al = (st.team || []).concat(st.bench || []).filter(function (q) { return q.id === k; })[0], br = al && al.branch; // v0.45: the two paths toward the recruit's hybrids
      if (br) {
        var pr = el("div", "rbranch"), lead = br.lead === "a" ? br.A : br.lead === "b" ? br.B : "";
        var tx = el("span", ""); tx.append(el("b", "", br.A + " " + br.a + "  ·  " + br.B + " " + br.b), el("small", "", (br.set ? "Trained" : "Auto") + " · " + (done ? (lead ? "Now " + lead : "Pure path") : lead ? "Leads: " + lead : "Even"))); pr.append(tx);
        var tb = btn("Train", function () { rbranchSheet(k, Object.assign({}, r, {asc: done}), br); }); tb.className = "plain"; pr.append(tb);
        b.append(pr);
      }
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
// the Bag tab is drawn by menu3.js (v0.45)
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
  if (it.chestfind) return "Reveals every treasure chest within 30 km.";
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

/** v0.45: place a recruit's branch points toward its two hybrids (at a guild; the first time is free, then 200 Lumens). */
function rbranchSheet(k, r, br) {
  var a = br.a, box = el("div", "dexcard"), inner = el("div", "gcard");
  var pas = el("div", "rbpas"), drawPas = function () { // v0.45: the hybrid passives each path opens (4, 8 and 12 points; the signature at the Master rank)
    pas.innerHTML = ""; if (!br.pa || !window.CT_DATA) return;
    var b2 = br.pts - a, lead = a > b2 ? "a" : b2 > a ? "b" : "";
    [["a", br.pa, br.A, a], ["b", br.pb, br.B, b2]].forEach(function (q) {
      var H = CT_DATA.hybrids[q[1]] || CT_DATA.hybrids[q[1].split("|").reverse().join("|")] || {}, box2 = el("div", "rbp");
      box2.append(el("b", "", q[2] + (lead && lead !== q[0] ? " · works at 75%" : "")));
      (H.p || []).forEach(function (pp, i) { var need = [4, 8, 12][i], on = q[3] >= need, r2 = el("div", "rbprow" + (on ? " on" : ""));
        r2.append(el("span", "", (on ? "✓ " : need + " pts · ") + String(pp[0]).replace(/’/g, "'")), el("small", "", pp[1])); box2.append(r2); });
      if (H.sig) { var r3 = el("div", "rbprow" + (r && r.asc && lead === q[0] ? " on" : "")); r3.append(el("span", "", "Signature · at the Master rank"), el("small", "", H.sig)); box2.append(r3); }
      pas.append(box2);
    });
  };
  var line = el("p", "rbline"), draw = function () { line.textContent = br.A + " " + a + "  ·  " + br.B + " " + (br.pts - a); drawPas(); };
  inner.append(el("h3", "", (r && r.name || "Adventurer") + " · Paths"), el("p", "sub", "At the Master rank the path with more points decides the hybrid. A tie keeps the pure path."));
  draw(); inner.append(line);
  var row = el("div", "rbrow");
  var mA = btn("+ " + br.A, function () { if (a < br.pts) { a++; draw(); } }), mB = btn("+ " + br.B, function () { if (a > 0) { a--; draw(); } });
  row.append(mA, mB); inner.append(row, pas);
  var save = function (auto) {
    if (typeof ctAtGuild === "function" && !ctAtGuild()) { toast("Train adventurers at a guild in a town"); return; }
    var go = function () { var x = gcall("rbranch", auto ? {id: k, auto: true} : {id: k, a: a}); box.remove(); if (!x.error) { toast("Paths set"); gameDraw(); } };
    if (br.set) m3Ask("Train again", "Change " + (r && r.name || "their") + " paths for 200 Lumens?", "Train · 200", go); else go();
  };
  var ok = btn("Save", function () { save(false); }); ok.className = "gbig"; inner.append(ok);
  var au = btn("Auto (their own way)", function () { save(true); }); au.className = "plain"; inner.append(au);
  var c = btn("Close", function () { box.remove(); }); c.className = "plain"; inner.append(c);
  box.append(inner); box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box); if (typeof m3Sheet === "function") m3Sheet();
}
