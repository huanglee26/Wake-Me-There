/* v0.48: hidden passives (Traits) on every monster (notes/tcg-design.md, "Hidden passives"; server: Passives.java).
   Wild foes use theirs against you; sealed cards keep them for life, in fights (up to 3 active) and duels (up to 2 active).
   A passive stays "???" until it shows itself in a fight or duel, or the card reaches Lv 10. The ids match the duel's TRAITS. */
var PAS = {
  thick: {t: 0, n: "Thick Hide", d: "DEF +8%.", dd: "DEF +3."},
  claws: {t: 0, n: "Sharp Claws", d: "ATK +8%.", dd: "ATK +3."},
  mind: {t: 0, n: "Keen Mind", d: "MAG +8%.", dd: "MAG +3."},
  sturdy: {t: 0, n: "Sturdy", d: "HP +10%.", dd: "HP +10."},
  pack: {t: 1, n: "Pack Howl", d: "Other Allies ATK +5%.", dd: "Other Allies ATK +2."},
  rain: {t: 1, n: "Rain Bringer", d: "At battle start, inflicts Soaked on a random foe.", dd: "When placed, inflicts Soaked on a random foe."},
  shell: {t: 1, n: "Tough Shell", d: "Shields +1. As an Ally: DEF +12%.", dd: "Shields +1."},
  berserk: {t: 1, n: "Berserker", d: "ATK +20%, DEF -12%.", dd: "ATK +8, DEF -5."},
  wind2: {t: 2, n: "Second Wind", d: "Once, Restores 25% HP when below 25% HP.", dd: "Once, Restores 25% HP when below 25% HP."},
  glow: {t: 2, n: "Warm Glow", d: "Restores 3% HP to all Allies each round.", dd: "Restores 5 HP to all Allies each turn."},
  hex: {t: 2, n: "Hex Touch", d: "Ailment chance +30%.", dd: "Its Ailment numbers -2."},
  glass: {t: 2, n: "Glass Wings", d: "ATK and MAG +15%. Damage taken +10%.", dd: "Critical on 18+. Damage taken +10%."},
  adapt: {t: 3, n: "Adaptive Scales", d: "Damage taken -15%.", dd: "Damage taken -15%."},
  dread: {t: 3, n: "Dread Aura", d: "At battle start, inflicts Slow on all foes.", dd: "When placed, inflicts Slow on all foes."},
  rally: {t: 3, n: "Rallying Cry", d: "When it falls, Allies ATK +15% for the battle.", dd: "When it falls, Allies ATK +10 for the duel."},
  undying: {t: 4, n: "Undying", d: "Once, endures a fatal blow with 1 HP.", dd: "Once, endures a fatal blow with 1 HP."},
  guard: {t: 4, n: "Guardian Spirit", d: "Allies take 10% less damage.", dd: "Allies take 10% less damage."},
  // v0.53: Traits for day and night (f: "c" only on the cozy family, "d" only on the darker monsters; Passives.java has the same)
  sunlit: {t: 0, f: "c", n: "Sunlit", d: "By day (5:00 to 19:00): ATK and MAG +10%.", dd: "By day (5:00 to 19:00): ATK and MAG +3."},
  moonlit: {t: 0, f: "d", n: "Moonlit", d: "At night (19:00 to 5:00): ATK and MAG +10%.", dd: "At night (19:00 to 5:00): ATK and MAG +3."},
  friendly: {t: 1, f: "c", n: "Friendly", d: "Other Allies DEF +5%. As a foe: easier to seal.", dd: "Other Allies DEF +2."},
  lullaby: {t: 1, n: "Lullaby", d: "At battle start, 30% chance to inflict Sleep on a random foe.", dd: "When placed, 30% chance to inflict Sleep on a random foe."},
  gift: {t: 2, f: "c", n: "Gift Giver", d: "As a foe: leaves a gift when it falls. As an Ally: when it falls, Restores 15% HP to all Allies.", dd: "When it falls, its owner draws a card."},
  quick: {t: 3, n: "Quickstep", d: "25% chance to act twice in a round.", dd: "20% chance to act again after its move, once a turn."}
};
function pasFam(id) { var m = window.gcat && gcat().monsters && gcat().monsters[id]; return !m ? null : m.cozy ? "c" : "d"; }
function pasIsDay() { if (typeof dnNight === "function") return !dnNight(); var h = new Date().getHours(); return h >= 5 && h < 19; } // dnNight: daynight.js, on the music clock
var PAS_TIER = ["Basic", "Uncommon", "Rare", "Epic", "Legendary"], PAS_COL = ["#9a8f80", "#4fae5a", "#4a8fe0", "#a05ad8", "#e0a020"];
function pasOf(cd) { return ((cd && cd.pas) || []).filter(function (k) { return PAS[k]; }); }
function pasBest(list, n) { return list.slice().sort(function (a, b) { return PAS[b].t - PAS[a].t; }).slice(0, n); }
function pasSeen(cd) { var all = pasOf(cd); return (cd && (cd.lv || 1) >= 10) ? all : all.filter(function (k) { return (cd.pseen || []).indexOf(k) >= 0; }); }
function pasRpg(cd) { var all = pasOf(cd); return cd && cd.pon ? cd.pon.filter(function (k) { return all.indexOf(k) >= 0; }).slice(0, 3) : pasBest(all, 3); }
function pasDuel(cd) { var all = pasOf(cd); return cd && cd.pdu ? cd.pdu.filter(function (k) { return all.indexOf(k) >= 0; }).slice(0, 2) : pasBest(all, 2); }
/** The same roll as the server (for duelists' monsters): tier odds by monster tier, extra slots one tier lower. */
function pasRoll(mtier, roamer, up, rnd, fam) {
  var ODDS = [[85, 13, 1.8, .2, 0], [78, 18, 3.5, .5, 0], [68, 24, 6.5, 1.3, .2], [58, 28, 10, 3.4, .6], [45, 32, 15, 6.5, 1.5], [.5, 1, 63.5, 30, 5]];
  var row = roamer ? ODDS[5] : ODDS[Math.max(1, Math.min(5, mtier || 1)) - 1], have = [];
  var tierRoll = function () { var x = rnd() * 100; for (var i = 0; i < 5; i++) { x -= row[i]; if (x < 0) return i; } return 0; };
  var pick = function (t) { for (var u = t; u >= 0; u--) { var pool = Object.keys(PAS).filter(function (k) { return PAS[k].t === u && have.indexOf(k) < 0 && (!PAS[k].f || PAS[k].f === fam); }); if (pool.length) return pool[Math.floor(rnd() * pool.length)]; } return null; };
  var t = tierRoll(); if (up && rnd() < .25) t = Math.min(4, t + 1);
  var f = pick(t); if (f) have.push(f);
  [25, 30, 20, 10].some(function (ch) { if (rnd() * 100 >= ch) return true; var tt = tierRoll(); if (!roamer) tt = Math.max(0, tt - 1); var k = pick(tt); if (k) have.push(k); return false; });
  return have;
}
function pasRng(seed) { var v = 0; String(seed).split("").forEach(function (c) { v = (v * 31 + c.charCodeAt(0)) | 0; }); v = v >>> 0 || 7; return function () { v = (Math.imul(v, 1664525) + 1013904223) >>> 0; return v / 4294967296; }; }

// ---------- the card popup: its passives, and which are active ----------
function pasRows(cd, host) {
  host.replaceChildren();
  var all = pasOf(cd), seen = pasSeen(cd);
  if (!all.length) { host.append(el("p", "sub", "No Traits.")); return; }
  var on = pasRpg(cd), du = pasDuel(cd), pick = all.length > 2;
  all.slice().sort(function (a, b) { return PAS[b].t - PAS[a].t; }).forEach(function (k) {
    var P = PAS[k], known = seen.indexOf(k) >= 0, row = el("div", "pasrow");
    var chip = el("span", "paschip", PAS_TIER[P.t]); chip.style.background = PAS_COL[P.t]; row.append(chip);
    var txt = el("div", "pastxt");
    txt.append(el("b", "", known ? P.n : "???"), el("small", "", known ? (P.d === P.dd ? P.d : "Battle: " + P.d + " Duel: " + P.dd) : "Hidden. Revealed in battle or at Lv 10."));
    row.append(txt);
    if (pick) {
      var tg = el("div", "pastg");
      [["Battle", on, 3, "rpg"], ["Duel", du, 2, "duel"]].forEach(function (w) {
        if (w[0] === "Battle" && all.length <= 3) return;
        var b = btn(w[0], function () {
          var list = w[1].slice(), i = list.indexOf(k);
          if (i >= 0) list.splice(i, 1); else { if (list.length >= w[2]) return toast(w[0] + ": up to " + w[2] + " Traits active."); list.push(k); }
          var arg = {at: cd.at}; arg[w[3]] = list; var r = gcall("passet", arg); if (r && r.error) return toast(r.error);
          if (w[3] === "rpg") cd.pon = list; else cd.pdu = list; pasRows(cd, host);
        });
        b.className = "pastgb" + (w[1].indexOf(k) >= 0 ? " on" : ""); tg.append(b);
      });
      row.append(tg);
    }
    host.append(row);
  });
  pasTools(cd, host);
  host.append(el("p", "sub pasnote", all.length > 2 ? "Active: up to 3 in battle, 2 in duels." : "All Traits active."));
}
var _cardInfoPas = cardInfo;
cardInfo = function (cd, count) {
  _cardInfoPas(cd, count);
  var inner = document.querySelector(".dexcard:last-of-type .cardinfo"); if (!inner || !cd) return;
  var copies = ((G.st && G.st.hero && G.st.hero.cards) || []).filter(function (c) { return c.id === cd.id && (c.v || 0) === (cd.v || 0) && !!c.s === !!cd.s; })
    .sort(function (a, b) { return (b.lv || 1) - (a.lv || 1) || (a.at || 0) - (b.at || 0); });
  var idx = Math.max(0, copies.indexOf(cd)), sec = el("div", "passec"), head = el("div", "pashead"), rows = el("div", "paslist");
  head.append(el("h4", "", "Traits"));
  window.PAS_AT = cd.at || 0;
  if (copies.length > 1) {
    var nav = el("div", "pasnav"), lab = el("small", "");
    var show = function () { var c = copies[idx]; window.PAS_AT = c.at || 0; lab.textContent = "Copy " + (idx + 1) + " of " + copies.length + " · Lv " + (c.lv || 1); pasRows(c, rows); };
    var pv = btn("‹", function () { idx = (idx + copies.length - 1) % copies.length; show(); }), nx = btn("›", function () { idx = (idx + 1) % copies.length; show(); });
    pv.className = nx.className = "pasarrow"; nav.append(pv, lab, nx); head.append(nav); sec.append(head, rows); show();
  } else { sec.append(head, rows); pasRows(cd, rows); }
  var rt = rollText(cd), stats = inner.querySelector(".cstats");
  if (rt && stats) { var rl = el("p", "sub rollline", "Stats: " + rt); stats.after(rl); }
  var anchor = inner.querySelector(".cweak") || inner.querySelector("button.plain");
  inner.insertBefore(sec, anchor);
};

// ---------- fights: foes and your monster cards use their passives ----------
function hasPas(u, k) { return !!(u && u.mpas && u.mpas.indexOf(k) >= 0); } // mpas: the hero unit already has a "pas" (class passives)
function pasShow(u, k) {
  if (!B || !u) return;
  u.pasShown = u.pasShown || {};
  if (u.pasShown[k]) return; u.pasShown[k] = 1;
  try { floatTxt(u, "✦ " + PAS[k].n, PAS_COL[PAS[k].t]); } catch (e) {}
  if (u.side === "foe" && u.i != null) { B.pasShown = B.pasShown || {}; (B.pasShown[u.i] = B.pasShown[u.i] || []).push(k); }
  if (u.cardAt) { B.pasCard = B.pasCard || {}; (B.pasCard[u.cardAt] = B.pasCard[u.cardAt] || []).push(k); }
}
function pasSide(u) { return !B ? [] : u.side === "foe" ? B.foes : B.party; }
function pasFoes(u) { return !B ? [] : u.side === "foe" ? B.party : B.foes; }
var _petUnitPas = petUnit;
// v0.48: a sealed card keeps the stats its monster rolled (each of HP, ATK, MAG, DEF, SPD up to 20% either way)
var ROLL_KEYS = [["hp", "HP"], ["atk", "ATK"], ["mag", "MAG"], ["def", "DEF"], ["spd", "SPD"]];
function rollMul(cd, k) { var r = cd && cd.roll; var v = r && +r[k]; return isFinite(v) && v ? Math.max(.8, Math.min(1.2, 1 + v)) : 1; }
function rollText(cd) {
  if (!cd || !cd.roll) return "";
  return ROLL_KEYS.map(function (p) { var v = Math.round((+cd.roll[p[0]] || 0) * 100); return p[1] + " " + (v > 0 ? "+" : v < 0 ? "−" : "±") + Math.abs(v) + "%"; }).join(" · ");
}
petUnit = function (cd) {
  var u = _petUnitPas.apply(this, arguments);
  if (u && cd) {
    if (cd.roll) {
      u.mhp = Math.max(1, Math.round(u.mhp * rollMul(cd, "hp"))); u.hp = u.mhp;
      ["atk", "mag", "def", "spd"].forEach(function (k) { if (u[k] != null) u[k] = Math.max(1, Math.round(u[k] * rollMul(cd, k))); });
      if (u.mdef != null) u.mdef = Math.max(1, Math.round(u.mdef * rollMul(cd, "def")));
    }
    u.mpas = pasRpg(cd); u.cardAt = cd.at;
  }
  return u;
};
function pasStatic(u) {
  var mul = function (k, m) { if (u[k] != null) u[k] = Math.max(1, Math.round(u[k] * m)); };
  if (hasPas(u, "claws")) mul("atk", 1.08);
  if (hasPas(u, "mind")) mul("mag", 1.08);
  if (hasPas(u, "thick")) { mul("def", 1.08); mul("mdef", 1.08); }
  if (hasPas(u, "sturdy")) { mul("mhp", 1.1); u.hp = u.mhp; }
  if (hasPas(u, "berserk")) { mul("atk", 1.2); mul("def", .88); }
  if (hasPas(u, "glass")) { mul("atk", 1.15); mul("mag", 1.15); }
  if (hasPas(u, "shell")) { if (u.side === "foe") { u.sh = (u.sh || 0) + 1; u.msh = (u.msh || 0) + 1; } else { mul("def", 1.12); mul("mdef", 1.12); } }
  if ((hasPas(u, "sunlit") && pasIsDay()) || (hasPas(u, "moonlit") && !pasIsDay())) { mul("atk", 1.1); mul("mag", 1.1); u.pasTod = 1; } // v0.53
}
var _battleStartPas = battleStart;
battleStart = function (fight) {
  _battleStartPas.apply(this, arguments);
  if (!B) return;
  B.pasShown = {}; B.pasCard = {};
  B.foes.forEach(function (f, i) { var src = fight.foes[i] || {}; f.mpas = (src.pas || []).filter(function (k) { return PAS[k]; }); });
  var all = B.party.concat(B.foes);
  all.forEach(function (u) { if (u.mpas && u.mpas.length) pasStatic(u); });
  all.forEach(function (u) { if (hasPas(u, "pack")) pasSide(u).forEach(function (a) { if (a !== u && a.atk) a.atk = Math.round(a.atk * 1.05); }); });
  all.forEach(function (u) { if (hasPas(u, "friendly")) pasSide(u).forEach(function (a) { if (a !== u && a.def) { a.def = Math.round(a.def * 1.05); if (a.mdef) a.mdef = Math.round(a.mdef * 1.05); } }); }); // v0.53
  // passives that act as the fight begins
  setTimeout(function () {
    if (!B || B.over) return;
    all.forEach(function (u) {
      if (u.hp <= 0) return;
      var foes = pasFoes(u).filter(function (x) { return x.hp > 0; });
      if (hasPas(u, "rain") && foes.length) { var t = foes[Math.floor(Math.random() * foes.length)]; stOf(t).soaked = 3; pasShow(u, "rain"); try { floatTxt(t, "Soaked", "#6ab8ff"); } catch (e) {} }
      if (hasPas(u, "dread") && foes.length) { foes.forEach(function (x) { addSt(x, "slow", 1); }); pasShow(u, "dread"); }
      if (hasPas(u, "lullaby") && foes.length && Math.random() < .3) { var sl = foes[Math.floor(Math.random() * foes.length)]; if (addSt(sl, "sleep", 1)) pasShow(u, "lullaby"); } // v0.53
      if (u.pasTod) pasShow(u, hasPas(u, "sunlit") ? "sunlit" : "moonlit");
      if (hasPas(u, "friendly") && pasSide(u).length > 1) pasShow(u, "friendly");
    });
    bdraw();
  }, 500);
};
var _nextRoundPas = nextRound;
nextRound = function () {
  var _r0 = B && B.round;
  if (B && !B.over && B.round > 0) B.party.concat(B.foes).forEach(function (g) {
    if (g.hp > 0 && hasPas(g, "glow")) {
      var any = false;
      pasSide(g).forEach(function (a) { if (a.hp > 0 && a.hp < a.mhp) { var n = Math.max(1, Math.round(a.mhp * .03)); a.hp = Math.min(a.mhp, a.hp + n); any = true; try { floatNum(a, n, "heal"); } catch (e) {} } });
      if (any) pasShow(g, "glow");
    }
  });
  var out = _nextRoundPas.apply(this, arguments);
  // v0.53: Quickstep: 25% chance of a second turn this round, later in the round (no more than two)
  if (B && !B.over && B.queue && B.round !== _r0) B.party.concat(B.foes).forEach(function (g) {
    if (g.hp <= 0 || !hasPas(g, "quick") || Math.random() >= .25) return;
    var n = B.queue.filter(function (q) { return q === g; }).length; if (n !== 1) return;
    var i0 = B.queue.indexOf(g), lo = Math.min(B.queue.length, Math.max(i0 + 2, Math.ceil(B.queue.length / 2)));
    B.queue.splice(lo + Math.floor(Math.random() * (B.queue.length - lo + 1)), 0, g); g.pasQuick = B.round;
  });
  return out;
};
var _hurtPas = hurt;
hurt = function (src, t, d, o) {
  if (!B || !t || t.hp <= 0) return _hurtPas.apply(this, arguments);
  if (hasPas(t, "adapt")) { d *= .85; pasShow(t, "adapt"); }
  if (hasPas(t, "glass")) d *= 1.1;
  var gd = pasSide(t).filter(function (a) { return a !== t && a.hp > 0 && hasPas(a, "guard"); })[0];
  if (gd) { d *= .9; pasShow(gd, "guard"); }
  var out = _hurtPas.call(this, src, t, d, o);
  if (out > 0) {
    if (src) ["claws", "mind", "berserk", "glass"].forEach(function (k) { if (hasPas(src, k)) pasShow(src, k); });
    if (src) pasSide(src).forEach(function (a) { if (a !== src && hasPas(a, "pack")) pasShow(a, "pack"); });
    ["thick", "sturdy", "shell"].forEach(function (k) { if (hasPas(t, k)) pasShow(t, k); });
    if (hasPas(t, "wind2") && !t.pasWind && t.hp > 0 && t.hp < t.mhp * .25) { t.pasWind = 1; var n = Math.round(t.mhp * .25); t.hp = Math.min(t.mhp, t.hp + n); pasShow(t, "wind2"); try { floatNum(t, n, "heal"); } catch (e) {} }
  }
  return out;
};
var _onDeathPas = onDeath;
onDeath = function (t, types, src) {
  if (B && hasPas(t, "undying") && !t.pasUndying) { t.pasUndying = 1; t.hp = 1; pasShow(t, "undying"); blog(t.name + " refuses to fall!"); return; }
  var r = _onDeathPas.apply(this, arguments);
  if (B && t.hp <= 0 && hasPas(t, "gift")) { // v0.53
    pasShow(t, "gift");
    if (t.side === "foe") blog(t.name + " leaves a gift behind!");
    else { pasSide(t).forEach(function (a) { if (a !== t && a.hp > 0) { var n = Math.round(a.mhp * .15); a.hp = Math.min(a.mhp, a.hp + n); try { floatNum(a, n, "heal"); } catch (e) {} } }); blog(t.name + "'s Gift Giver restores its Allies."); }
  }
  if (B && t.hp <= 0 && hasPas(t, "rally")) {
    pasSide(t).forEach(function (a) { if (a !== t && a.hp > 0) { a.atk = Math.round(a.atk * 1.15); } });
    pasShow(t, "rally"); blog(t.name + "'s Rallying Cry spurs its Allies on!");
  }
  return r;
};
var _addStPas = addSt;
addSt = function (u, s, ch, turns) {
  var src = B && B.now;
  if (src && u && src.side !== u.side && hasPas(src, "hex") && ch != null && ch < 1) {
    var ok = _addStPas.call(this, u, s, Math.min(1, ch * 1.3), turns);
    if (ok) pasShow(src, "hex"); return ok;
  }
  return _addStPas.apply(this, arguments);
};
// holding a foe shows its passives: the ones it has shown by name, the rest as ???
var _dqFoeCardPas = typeof dqFoeCard === "function" ? dqFoeCard : null;
if (_dqFoeCardPas) dqFoeCard = function (f, i) {
  _dqFoeCardPas.apply(this, arguments);
  var inner = document.querySelector(".dexcard:last-of-type .dqfoecard"); if (!inner || !f || !f.mpas || !f.mpas.length) return;
  var row = el("div", "pasfoe"); row.append(el("small", "", "Traits: "));
  f.mpas.forEach(function (k) { var s = el("span", "paschip", f.pasShown && f.pasShown[k] ? "✦ " + PAS[k].n : "✦ ???"); s.style.background = PAS_COL[PAS[k].t]; row.append(s); });
  inner.insertBefore(row, inner.querySelector("button.plain"));
};

// ---------- Appraisal Scroll and Runes, used from the card's view ----------
var PAS_ITEMS = [["i_appraise", "Appraisal Scroll", "Reveal all"], ["i_rune", "Rune of Change", "Reroll"], ["i_runed", "Rune of Destiny", "Reroll"]];
function pasTools(cd, host) {
  var items = (G.st && G.st.hero && G.st.hero.items) || {}, hidden = pasOf(cd).length > pasSeen(cd).length, row = el("div", "pastools");
  var used = cd.runes || 0;
  PAS_ITEMS.forEach(function (it) {
    var n = items[it[0]] || 0; if (!n) return;
    if (it[0] === "i_appraise" && !hidden) return;
    var full = it[0] === "i_rune" && used >= 3;
    var b = btn(it[1] + " ×" + n, function () {
      if (full) return toast("All 3 Runes of Change used.");
      var q = it[0] === "i_appraise" ? "Use an Appraisal Scroll? Reveals all hidden Traits." :
        it[0] === "i_rune" ? "Use a Rune of Change? Rerolls all Traits; they may come out weaker. Runes used: " + used + "/3." :
        "Use the Rune of Destiny? Rerolls all Traits: 3 or more, or 1 Legendary.";
      if (!confirm(q)) return;
      var r = gcall("pasuse", {at: cd.at, item: it[0]}); if (!r || r.error) return toast((r && r.error) || "Nothing happened.");
      var nc = (r.hero.cards || []).filter(function (x) { return x.at === cd.at; })[0];
      if (nc) Object.keys(nc).forEach(function (k) { cd[k] = nc[k]; }); ["pseen", "pon", "pdu"].forEach(function (k) { if (nc && !(k in nc)) delete cd[k]; });
      toast(it[0] === "i_appraise" ? "All Traits revealed!" : "New Traits: " + pasOf(cd).map(function (k) { return PAS_TIER[PAS[k].t]; }).join(", ") + ".");
      pasRows(cd, host);
    });
    b.className = "pastool" + (full ? " off" : ""); row.append(b);
  });
  if (row.children.length) host.append(row);
  if (pasOf(cd).length) host.append(el("p", "sub pasnote", "Runes used: " + used + "/3"));
}
