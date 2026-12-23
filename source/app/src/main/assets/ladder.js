/* v0.27: the class ladder. Amateur, the class, an Advanced path (the ascension), a Legendary form reached by chance
   after hard real-life quests, and a hidden god at the pinnacle. Each step evolves the class's ultimate (Limit). */

var GODS = {
  warrior: {name: "Tyr", title: "Norse god of war and justice", srw: 1},
  mage: {name: "Thoth", title: "Egyptian god of wisdom and magic", srw: 3},
  thief: {name: "Hermes", title: "Greek god of travellers and thieves", srw: 19},
  cleric: {name: "Ra", title: "Egyptian god of the sun", srw: 2},
  archer: {name: "Artemis", title: "Greek goddess of the hunt", srw: 6},
  vampire: {name: "Nyx", title: "Greek goddess of the night", srw: 12},
  tamer: {name: "Cernunnos", title: "Celtic horned lord of beasts", srw: 9},
  merchant: {name: "Plutus", title: "Greek god of wealth", srw: 14},
  apothecary: {name: "Asclepius", title: "Greek god of medicine", srw: 4},
  gunner: {name: "Perun", title: "Slavic god of thunder", srw: 22},
  business: {name: "Fortuna", title: "Roman goddess of fortune", srw: 16},
  smith: {name: "Hephaestus", title: "Greek god of the forge", srw: 27}
};
var RANK_LABEL = ["Amateur", "Class", "Advanced", "Legendary", "???"];

// ---------- the Limit of each path: one at Advanced, a stronger one at Legendary ----------
var LIMIT_PATH = {
  paladin: [{name: "Judgment Blade", type: "light", pow: 1.1, hits: 5, buff: {def: 1.5}}, {name: "Crusader's Last Light", type: "light", pow: 1.5, hits: 7, buff: {def: 1.7, mdef: 1.5}}],
  dragoon: [{name: "Dragon Dive", type: "spear", pow: 2.6, hits: 1, to: "all", brk: 3}, {name: "Wyrmfall", type: "spear,fire", pow: 3.4, to: "all", brk: 4, st: "stun", ch: .5}],
  archmage: [{name: "Ultima Nova", pow: .75}, {name: "Ultima Genesis", pow: 1.05, st: "stun", ch: .3}],
  sage: [{name: "Arcane Balance", pow: .55, heal: .4}, {name: "Wheel of the Cosmos", pow: .75, heal: .7}],
  ninja: [{name: "Thousand Shadows", pow: .7, hits: 8, to: "rnd"}, {name: "Kage no Mai", pow: .85, hits: 12, to: "rnd", st: "blind", ch: .8}],
  sniper: [{name: "Killshot", pow: 4.2, hits: 1, to: "one", brk: 4}, {name: "Eye of Heaven", pow: 6, hits: 1, to: "one", brk: 6}],
  saint: [{name: "Miracle", buff: {def: 1.5, mdef: 1.5}}, {name: "Hymn of Ascension", buff: {def: 1.7, mdef: 1.7, atk: 1.3, mag: 1.3}}],
  monk: [{name: "Hundred Fists", type: "fist", pow: .5, hits: 10, to: "one"}, {name: "Heaven-Splitting Palm", type: "fist,light", pow: .7, hits: 14, to: "one", st: "stun", ch: .6}],
  rangerlord: [{name: "Storm of Ten Thousand", pow: .8, hits: 10}, {name: "Starlight Deluge", pow: 1, hits: 14}],
  windwalker: [{name: "Gale Tempest", type: "wind", pow: 1.5, to: "all", st: "stun", ch: .3}, {name: "Eye of the Hurricane", type: "wind", pow: 2.1, to: "all", st: "stun", ch: .5}],
  nosferatu: [{name: "Eternal Night", pow: 1.8, drain: true}, {name: "World Without Dawn", pow: 2.4, drain: true, st: "charm", ch: .3}],
  bloodlord: [{name: "Sanguine Throne", type: "dagger", pow: 3, to: "one", drain: true}, {name: "Crimson Coronation", type: "dagger,dark", pow: 4, to: "one", drain: true}],
  beastlord: [{name: "King's Roar", pow: 1.6, st: "stun", ch: .65}, {name: "Sovereign of the Wild", pow: 2.1, st: "stun", ch: .8}],
  dragontamer: [{name: "Dragon Call", type: "fire", pow: 1.8, to: "all"}, {name: "Dragon Emperor's Flight", type: "fire,wind", pow: 2.4, to: "all", st: "burn", ch: .6}],
  tycoon: [{name: "Treasure Tempest", pow: 1.1, hits: 8, steal: 12}, {name: "Rain of Kings' Gold", pow: 1.3, hits: 10, steal: 20}],
  guildmaster: [{name: "Guild Army", pow: 1.8, to: "all"}, {name: "Grand Caravan", pow: 2.4, to: "all", buff: {atk: 1.3}}],
  alchemist: [{name: "Panacea of Gold", buff: {mdef: 1.5, atk: 1.2}}, {name: "Magnum Opus", buff: {mdef: 1.7, atk: 1.35, mag: 1.35}}],
  plague: [{name: "Black Miasma", type: "dark", pow: 1.4, to: "all", poison: true, st: "slow", ch: .7}, {name: "Pestilence", type: "dark", pow: 1.9, to: "all", poison: true, st: "slow", ch: .9}],
  deadeye: [{name: "Six-Shooter Requiem", pow: 1.2, hits: 6, to: "one"}, {name: "High Noon", pow: 1.6, hits: 6, to: "one", brk: 4}],
  artillery: [{name: "Carpet Barrage", type: "gun,fire", pow: .8, hits: 14}, {name: "Siege of a Thousand Guns", type: "gun,fire", pow: .95, hits: 18}],
  ceo: [{name: "Hostile Empire", pow: 1.8, st: "charm", ch: .5}, {name: "Global Monopoly", pow: 2.4, st: "charm", ch: .65}],
  mogul: [{name: "Golden Parachute", buff: {def: 1.4}, steal: 10}, {name: "Market Crash", pow: 2.2, to: "all", st: "stun", ch: .5, steal: 15}],
  legendsmith: [{name: "Forge of Legends", pow: 3, brk: 5}, {name: "Hammer of Creation", pow: 3.8, brk: 6, st: "stun", ch: .6}],
  runesmith: [{name: "Rune Storm", type: "fire,thunder", pow: 1.6, to: "all", brk: 2}, {name: "Words of Making", type: "fire,thunder,ice", pow: 2.2, to: "all", brk: 3}]
};
function heroRank() { var s = (G.st && G.st.stats) || {}; return s.rank != null ? s.rank : (s.cls ? 2 : 1); }
/** The hero's Limit as it stands: none for an Amateur, then the class's, the path's, the Legendary path form. */
limitOf = function (job) {
  var base = JOB_LIMIT[job]; if (!base) return null;
  var s = (G.st && G.st.stats) || {}, rk = s.job && s.job !== job ? 1 : heroRank(), x = Object.assign({}, base);
  var path = s.cls && LIMIT_PATH[s.cls];
  if (rk >= 2 && path) Object.assign(x, path[rk >= 3 ? 1 : 0]);
  x.tier = Math.min(2, Math.max(0, rk - 1));
  return x;
};
limitTier = function () { return Math.min(2, Math.max(0, heroRank() - 1)); };

// Amateurs have no Limit yet; Legendary Limits come with a cut-in
var _cmdsLadder = cmds;
cmds = function () {
  _cmdsLadder();
  var u = B && B.now, lb = document.querySelector("#cmds button.limit:not(.duo)");
  if (!u || !lb || !ctlUnit(u)) return;
  var rk = heroRank();
  if (rk === 0) { lb.disabled = true; lb.classList.remove("ready"); var t = lb.querySelector(".icot"); if (t) t.lastChild.textContent = "Limit sealed: become a full " + (gcat().jobs[u.job] || {}).name; }
  else if (rk >= 3) { var t2 = lb.querySelector(".icot"), nm = limitOf(u.job).name; if (t2 && t2.lastChild.textContent.indexOf("✦") < 0) t2.lastChild.textContent = t2.lastChild.textContent.replace(nm, nm + " ✦"); }
  // the god form, once a battle
  if (rk >= 4 && !B.godUsed && GODS[u.job]) {
    var gb = btn("", function () { godForm(u); }); gb.append(icoText("star", "Avatar of " + GODS[u.job].name)); gb.className = "limit godform ready";
    lb.after(gb);
  }
};
var _useLimitLadder = useLimit;
useLimit = function () {
  if (heroRank() >= 3 && B && B.now) cutIn(B.now, limitOf(B.now.job).name, function () { _useLimitLadder(); });
  else _useLimitLadder();
};
/** A cinematic: the screen darkens, the hero slides in with the name of the move. */
function cutIn(u, title, then) {
  var ov = el("div", "cutin"), band = el("div", "cutband"), who = typeof heroCanvas === "function" ? heroCanvas(u.look, u.job, u.wtype) : el("span");
  who.className = (who.className || "") + " cutwho";
  band.append(who, el("b", "", title));
  ov.append(band); document.body.append(ov);
  try { navigator.vibrate && navigator.vibrate([30, 40, 60]); } catch (e) {}
  setTimeout(function () { ov.classList.add("out"); }, 1300);
  setTimeout(function () { ov.remove(); then(); }, 1600);
}
/** God form: the hero takes on the god's power for three turns. */
function godForm(u) {
  var g = GODS[u.job]; B.godUsed = true; B.menu = null;
  cutIn(u, "Avatar of " + g.name, function () {
    ["atk", "mag", "def", "mdef", "spd"].forEach(function (k) { u.buff[k] = [1.6, 4]; });
    u.hp = u.mhp; u.godform = true;
    blog(u.name + " takes on the power of " + g.name + "!");
    var sp = spriteOf(u); if (sp) sp.classList.add("godglow");
    bdraw(); setTimeout(nextTurn, 900);
  });
}
// the god walks beside a god-touched hero
var _battleStartGod = battleStart;
battleStart = function (fight) {
  _battleStartGod(fight);
  try {
    var s = G.st.stats, g = GODS[s.job];
    if (heroRank() >= 4 && g && B.party.length < 6) {
      var hu = B.party[0];
      var gu = {side: "ally", ai: true, god: true, name: g.name, look: {srw: g.srw}, job: s.job, wtype: hu.wtype, mhp: Math.round(hu.mhp * 1.5), hp: Math.round(hu.mhp * 1.5), msp: 999, sp: 999,
        atk: Math.round(hu.atk * 1.4), mag: Math.round(hu.mag * 1.4), def: Math.round(hu.def * 1.4), mdef: Math.round(hu.mdef * 1.4), spd: hu.spd + 5, dex: hu.dex,
        skills: (hu.skills || []).slice(), bp: 1, buff: {}, st: {}};
      B.party.push(gu); $("heroes").replaceChildren(); bdraw();
      blog(g.name + ", " + g.title + ", fights at your side.");
    }
  } catch (e) {}
};

// ---------- the Skills tab: the ladder card ----------
var _skillsTabLadder = skillsTab;
skillsTab = function (b, st) {
  var r = _skillsTabLadder(b, st);
  try { ladderCard(b, st); } catch (e) {}
  return r;
};
function ladderCard(b, st) {
  var s = st.stats || {}, rk = s.rank != null ? s.rank : 1, q = st.rankQuest || {}, h = st.hero, cat = gcat(), job = cat.jobs[h.job] || {};
  var asc = b.querySelector(".gcard.asc");
  if (asc && rk !== 1) asc.remove();
  var card = el("div", "gcard ladder");
  var RL2 = typeof ctRules === "function" && ctRules(ctSave()) ? ["Novice", "Class", "Master", "Legend", "???"] : RANK_LABEL; // v0.45: the class tree's rank names
  card.append(el("b", "", s.rankName || job.name), el("small", "rankline", "Rank: " + RL2[Math.min(4, rk)]));
  var lad = el("div", "ranks");
  RL2.forEach(function (n, i) { if (i === 4 && rk < 4) return; lad.append(el("i", i < rk ? "done" : i === rk ? "now" : "", n)); }); // the fifth rank shows only once reached
  card.append(lad);
  var lim = limitOf(h.job);
  card.append(el("p", "limline", rk === 0 ? "Your Limit awakens when you become a full " + job.name + "." : "Limit: " + (lim ? lim.name : "")));
  if (rk === 0 || rk === 2 || rk === 3) {
    if (!q.open) card.append(el("small", "", rk === 3 ? "Something stirs beyond the legends…" : "At level " + q.level + " your next trial opens."));
    else {
      (q.steps || []).forEach(function (x) { var row = el("div", "qstep" + (x.n >= x.need ? " done" : "")); row.append(el("span", "", x.t), el("i", "", x.n.toLocaleString() + " / " + x.need.toLocaleString())); card.append(row); });
      var label = rk === 0 ? "Become a " + job.name : rk === 2 ? "Seek the Legendary form · " + q.chance + "% chance" : "Answer a mysterious call";
      var go = btn(label, function () {
        var res = gcall("rankup", {});
        if (res.error) return toast(res.error);
        if (res.legendTry) toast(res.legendTry.won ? "The legend accepts you!" : "Not this time. Your chance grows to " + res.legendTry.next + "%");
        else if (res.ranked === 4) godReveal(h.job);
        else toast("You are now a " + (res.stats && res.stats.rankName || job.name) + "!");
        gstate(); gameDraw();
      });
      go.className = "gbig"; go.disabled = !q.done || (rk === 2 && q.triedToday);
      if (rk === 2 && q.triedToday) card.append(el("small", "", "The legend waits until tomorrow."));
      card.append(go);
    }
  }
  if (rk >= 4 && GODS[h.job]) card.append(el("p", "godline", GODS[h.job].name + ", " + GODS[h.job].title + ", walks with you."));
  var tabs = b.querySelector("#gtabs"), anchor = b.querySelector(".gcard.asc") || (tabs && tabs.nextSibling) || b.firstChild;
  b.insertBefore(card, anchor);
}
function godReveal(job) {
  var g = GODS[job]; if (!g) return;
  var ov = el("div", "dexcard godreveal"), inner = el("div", "gcard");
  var cv = typeof srwCanvas === "function" ? srwCanvas(g.srw, "down", 120, true) : el("span"); cv.classList.add("godart");
  inner.append(el("p", "sub", "The heavens open…"), cv, el("h3", "", g.name), el("p", "", g.title + " has watched your journey and now joins you. Once each battle you can take on the god's form."));
  var c = btn("Rise", function () { ov.remove(); }); c.className = "gbig"; inner.append(c);
  ov.append(inner); document.body.append(ov);
}
