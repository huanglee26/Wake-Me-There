/* v0.48: the card duel, phase 1. Your sealed monster cards and owned support cards make a Quick deck (20 cards,
   40 points); AI duelists wait in the Cards tab. The duel itself runs in duel/index.html (the tested web prototype,
   fed with game data through window.DUEL_SETUP). Rewards are on the server (SupCards.java: supduel, suppick). */
var DUEL_SUP_OK = ["druid_s_oak_staff", "hoplite_s_xiphos", "ogun_s_iron", "robin_s_longbow", "viking_round_shield", "baba_yaga_s_mortar", "bakeneko", "brownie", "hound_of_annwn", "yaksha_guardian", "anansi_s_web", "curupira_s_tracks", "manananggal_s_flight", "patupaiarehe_mist", "thorns_of_briar_rose", "will_o_the_wisp_lure", "agni_s_ember", "breath_of_yuki_onna", "coyote_s_taunt", "humbaba_s_roar", "rain_of_tlaloc", "spark_of_perun", "albularyo_s_salve", "gold_of_el_dorado", "kava_bowl", "menehune_s_craft", "mugwort_bundle", "rapunzel_s_braid", "soma_draught", "tortoise_s_shell", "amaterasu_leaves_the_cave", "baobab_of_life", "bunyip_s_swamp", "sedna_s_depths", "winds_of_aeolus", "hamsa_hand", "hei_tiki_pendant", "sack_of_daikoku", "rama_setu", "romulus_and_remus", "axe_of_gilgamesh", "skadi_s_spear", "staff_of_shango", "xiuhcoatl_blade", "naga_of_the_mekong", "rakhsh_steed_of_rostam", "taniwha_guardian", "tikbalang_runner", "wild_hunt_rider", "kumbhakarna_s_slumber", "lakshmana_rekha", "perseus_s_mirror_shield", "achilles_heel", "eshu_s_crossroads", "firebird_feather", "raven_steals_the_light", "sandals_of_hermes", "flying_carpet", "foxfire_veil", "haoma_elixir", "monsoon_of_indra", "mana_stone", "pele_s_tear", "sinbad_s_compass", "yin_and_yang", "gada_of_hanuman", "gae_bolg", "kris_of_mpu_gandring", "kapre_s_smoke", "knight_of_the_round_table", "mokele_mbembe", "thunderbird", "gleipnir_s_thread", "mirror_of_mami_wata", "curse_of_the_evil_eye", "kantele_of_vainamoinen", "moly_herb", "feather_of_the_simurgh", "milk_of_kamadhenu", "night_of_the_aswang", "eye_of_the_oracle", "hero_twins_of_xibalba", "bow_of_sundiata", "fang_of_the_strigoi", "cry_of_the_bennu", "garuda_s_descent", "seal_of_solomon", "sudarshana_chakra", "wave_of_namaka", "wrath_of_susanoo", "forge_of_hephaestus", "sky_of_quetzalcoatl", "spindle_of_the_norns", "wu_xing_convergence", "ruyi_jingu_bang", "diwata_s_blessing", "fury_of_bakunawa", "fires_of_ragnarok", "maui_s_fishhook", "lamp_of_the_djinn", "iktomi_s_mischief", "oracle_bones_of_shang", "duwende_s_trick", "sampo", "call_of_the_pied_piper", "sungura_s_trade", "kupe_s_star_path", "pandora_s_jar", "churning_of_the_ocean", "tablet_of_destinies", "loom_of_the_norns"]; // v0.48: every support card has duel rules
// v0.48: duel wording where a card works differently in duels (no SPD, water or Ultimates there); the same table is in duel/index.html
var DUEL_TXT = {
  tikbalang_runner: "Your side ATK +10 this round.",
  bunyip_s_swamp: "Ice moves +20%, wind moves -20%.",
  sedna_s_depths: "Ice moves +20%, fire moves -20%.",
  winds_of_aeolus: "Wind moves +20%.",
  night_of_the_aswang: "Dark moves +20%, light moves -20%.",
  sky_of_quetzalcoatl: "Wind and light moves +20%. Your Allies Restore 5 HP each turn.",
  sack_of_daikoku: "Draw 1 card, or 2 on your first turn.",
  mana_stone: "Your next 3 moves each cost 1 less energy.",
  sinbad_s_compass: "Look at your top 3 cards. Take 1; the rest go to the bottom.",
  eye_of_the_oracle: "Reveal your top card. If it is a support card, take it.",
  coyote_s_taunt: "Choose an Ally: foes must target it this round.",
  romulus_and_remus: "Two Allies with a strike move: both ATK +10 this turn.",
  lamp_of_the_djinn: "Three wishes. At the start of each of your turns one wish Restores 30 HP, Grants +2 energy or draws 1 card.",
  baobab_of_life: "All monsters Restore 5 HP at the end of each turn.",
  breath_of_yuki_onna: "Deals light ice damage. Inflicts Slow.",
  mokele_mbembe: "Deals heavy damage to one foe. Inflicts Soaked.",
  wave_of_namaka: "Deals heavy damage to all foes. Inflicts Soaked.",
  flying_carpet: "Your next swap is free.",
  rapunzel_s_braid: "Your next swap is free.",
  foxfire_veil: "Your next swap is free; the next attack on the one brought in misses.",
  rakhsh_steed_of_rostam: "Deals medium damage to one foe. Your next monster costs 1 less energy to place.",
};
function duelSc(sc) { return sc && DUEL_TXT[sc.id] ? Object.assign({}, sc, {text: DUEL_TXT[sc.id]}) : sc; }
var DUEL_OPPS = [
  {id: "marisol", name: "Marisol of the Tide", title: "Harbour duelist", lv: 8, mat: "seasia", back: "oceanwave", needs: [],
    mon: ["jelly", "nessie", "yukionna", "hawk", "frostjelly", "icewolf", "naga", "barracuda", "nurikabe", "reefserpent"],
    sup: ["albularyo_s_salve", "rain_of_tlaloc", "spark_of_perun", "kava_bowl", "skadi_s_spear", "anansi_s_web", "monsoon_of_indra", "hamsa_hand", "oracle_bones_of_shang", "call_of_the_pied_piper"]},
  {id: "kael", name: "Kael the Ember", title: "Wandering duelist", lv: 10, mat: "southasia", back: "burgundy", needs: [],
    mon: ["kitsune", "ghost", "tiyanak", "imp", "lantern", "garuda", "vampbat", "wraith", "candlewraith", "wyvern"],
    sup: ["soma_draught", "agni_s_ember", "firebird_feather", "curse_of_the_evil_eye", "sandals_of_hermes", "gae_bolg", "fang_of_the_strigoi", "will_o_the_wisp_lure", "perseus_s_mirror_shield", "hei_tiki_pendant"]},
  {id: "bram", name: "Old Bram", title: "Card master of the guild", lv: 15, mat: "westeurope", back: "clover", needs: ["marisol", "kael"],
    mon: ["golem", "treant", "mossling", "boar", "wolf", "kapre", "tikbalang", "leshy", "thornhog", "beetle"],
    sup: ["hoplite_s_xiphos", "forge_of_hephaestus", "albularyo_s_salve", "kava_bowl", "hamsa_hand", "anansi_s_web", "perseus_s_mirror_shield", "sampo", "oracle_bones_of_shang", "call_of_the_pied_piper"]},
  {id: "selene", name: "Guildmaster Selene", title: "Duelist Leader", lv: 22, mat: "northeurope", back: "tarot", needs: ["bram"],
    mon: ["stormhawk", "impundulu", "banshee", "strigoi", "nue", "tengu", "kamaitachi", "jorogumo", "gumiho", "manticore"],
    sup: ["spark_of_perun", "gae_bolg", "fang_of_the_strigoi", "curse_of_the_evil_eye", "monsoon_of_indra", "will_o_the_wisp_lure", "pandora_s_jar", "tablet_of_destinies", "loom_of_the_norns", "hei_tiki_pendant"]}
];
var DUEL_PTS_MON = {1: 1, 2: 2, 3: 3, 4: 5, 5: 8}, DUEL_PTS_SUP = {Common: 1, Uncommon: 2, Rare: 3, Epic: 5, Legendary: 8};
var DUEL_MAX = 20, DUEL_MIN = 10, DUEL_PTS = 40, DUEL_SUP_COPIES = 3;
/** v0.49: the two modes from the design notes: Quick (10-20 cards, 40 points, 6 KOs) and Full (30-40 cards, 80 points, 10 KOs).
 *  Copy caps: at most 1 Legendary support card in Quick (2 in Full), at most 3 Epic. */
function duelLim(d) {
  var x = d && d.mode === "full" ? {mode: "full", name: "Full", min: 30, max: 40, pts: 80, ko: 10, leg: 2, epic: 3, mons: 18} : {mode: "quick", name: "Quick", min: 10, max: 20, pts: 40, ko: 6, leg: 1, epic: 3, mons: 10};
  try { x.pts += (G.st.hero.tcgTree || {}).pts || 0; } catch (e) {} // duel skill "Bigger Deck"
  return x;
}
function duelIsLegend(id) { var m = gcat().monsters[id] || {}; return !!(m.region && (m.tier || 1) >= 4); }

function duelTier(id) { var m = gcat().monsters[id] || {}; return Math.max(1, Math.min(5, m.tier || 1)); }
function duelCardKey(c) { return c.id + "@" + (c.at || 0); }
function duelMonPts(c) { // v0.48: each active Epic passive +1, Legendary +2; v0.49: Rare variant +1, Ultra +2, +1 per evolution, legends 10 (design notes)
  var p = duelIsLegend(c.id) ? 10 : DUEL_PTS_MON[duelTier(c.id)] || 1;
  p += (c.v === 2 ? 2 : c.v === 1 ? 1 : 0) + (c.evo || 0);
  if (window.pasDuel) pasDuel(c).forEach(function (k) { var t = (PAS[k] || {}).t; if (t === 3) p += 1; else if (t === 4) p += 2; });
  return p;
}

/** A game monster as a duel card: stats rescaled to the duel's range (the same formula the test decks used). */
function duelMon(id, lv, key, roll, card) {
  var c = cardMonster(id, lv || 1); if (!c) return null;
  card = card || {};
  // v0.49: card versions count in duels: Rare +8% stats, Ultra +15% and a third move, +5% per evolution; shiny is foil with +5 HP
  var vm = (card.v === 2 ? 1.15 : card.v === 1 ? 1.08 : 1) * (1 + .05 * (card.evo || 0));
  if (vm !== 1) ["hp", "atk", "mag", "def"].forEach(function (k) { c[k] = Math.round(c[k] * vm); });
  if (roll && window.rollMul) { var rc = {roll: roll}; ["hp", "atk", "mag", "def"].forEach(function (k) { c[k] = Math.round(c[k] * rollMul(rc, k)); }); } // v0.48: rolled stats
  var tier = duelTier(id), st = function (v) { return Math.min(45, Math.round(5 + v / 3.5)); };
  var mv = (c.moves || []).map(duelMove).filter(Boolean), dmg = mv.filter(function (m) { return ["hit", "magic", "drain", "poison", "steal"].indexOf(m.kind) >= 0; });
  var pick = [];
  if (dmg.length) pick.push(dmg[0]);
  var nMoves = card.v === 2 ? 3 : 2;
  mv.forEach(function (m) { if (pick.length < nMoves && pick.indexOf(m) < 0) pick.push(m); });
  if (!pick.length) pick.push({name: "Strike", kind: "hit", el: "", cost: 1, target: "one", fx: []});
  return {id: key || id, art: id, name: c.name, el: tcgElem(id), tier: tier, lv: lv || 1, role: c.role || "",
    hp: Math.round((70 + 25 * tier + Math.min(70, c.hp / 12)) / 10) * 10 + (card.v === 2 ? 20 : card.v === 1 ? 10 : 0) + (card.s ? 5 : 0), atk: st(c.atk), mag: st(c.mag), def: st(c.def),
    sh: Math.max(1, Math.min(4, c.shields || 2)), weak: (c.weak || []).slice(0, 4), moves: pick, v: card.v || 0, shiny: !!card.s, legend: duelIsLegend(id)};
}
function duelMove(m) {
  var kind = {summon: "hit"}[m.kind] || m.kind;
  if (["hit", "magic", "drain", "poison", "steal", "status", "heal", "buff", "wall", "reflect"].indexOf(kind) < 0) kind = "hit";
  var el = m.element || "";
  if (kind === "buff") el = ["atk", "def", "mag", "spd"].indexOf(el) >= 0 ? el : "atk";
  var fx = (m.effects || []).filter(function (e) { return e.st; }).map(function (e) { return {st: e.st, ch: e.ch == null ? 1 : e.ch}; });
  return {name: m.name, kind: kind, el: kind === "hit" && ["sword", "axe", "bow", "spear", "gun"].indexOf(el) >= 0 ? "" : el, cost: Math.max(1, Math.min(3, m.cost || 1)),
    target: kind === "heal" ? "all" : m.target === "all" ? "all" : "one", fx: fx};
}

// ---------- your deck ----------
function duelOwnedMon() { return ((G.st && G.st.hero && G.st.hero.cards) || []).slice(); }
function duelOwnedSup() { var s = (G.st && G.st.hero && G.st.hero.sup) || {}, out = {}; DUEL_SUP_OK.forEach(function (id) { if (s[id] > 0) out[id] = Math.min(DUEL_SUP_COPIES, s[id]); }); return out; }
// v0.48: several saved decks (up to 6) in "wmt.duelDecks" = {act, list: [{name, mon, sup}]}; the old single deck becomes Deck 1
var DUEL_DECKS_MAX = 6;
function duelDecks() {
  var D = null;
  try { D = JSON.parse(localStorage.getItem("wmt.duelDecks") || "null"); } catch (e) {}
  if (!D || !D.list || !D.list.length) {
    var old = null; try { old = JSON.parse(localStorage.getItem("wmt.duelDeck") || "null"); } catch (e) {}
    var first = old && old.mon && old.sup ? old : duelAuto();
    D = {act: 0, list: [{name: "Deck 1", mon: first.mon, sup: first.sup}]};
  }
  D.act = Math.max(0, Math.min(D.list.length - 1, D.act || 0));
  return D;
}
function duelDecksPut(D) { try { localStorage.setItem("wmt.duelDecks", JSON.stringify(D)); } catch (e) {} }
function duelDeckName() { var D = duelDecks(); return D.list[D.act].name; }
function duelDeckLoad() { var D = duelDecks(), d = D.list[D.act], x = duelDeckClean({mon: (d.mon || []).slice(), sup: (d.sup || []).slice()}); x.mode = d.mode || "quick"; return x; }
function duelDeckSave(d, name) { var D = duelDecks(), cur = D.list[D.act]; D.list[D.act] = {name: name || cur.name, mode: d.mode || "quick", mon: d.mon.slice(), sup: d.sup.slice()}; duelDecksPut(D); }
function duelDeckNew(d, name) { var D = duelDecks(); if (D.list.length >= DUEL_DECKS_MAX) return false; D.list.push({name: name || "Deck " + (D.list.length + 1), mode: d.mode || "quick", mon: d.mon.slice(), sup: d.sup.slice()}); D.act = D.list.length - 1; duelDecksPut(D); return true; }
/** Drops cards you no longer own. */
function duelDeckClean(d) {
  var keys = {}; duelOwnedMon().forEach(function (c) { keys[duelCardKey(c)] = 1; });
  var own = duelOwnedSup(), used = {};
  return {mon: d.mon.filter(function (k) { return keys[k]; }), sup: d.sup.filter(function (id) { used[id] = (used[id] || 0) + 1; return used[id] <= (own[id] || 0); })};
}
function duelPoints(d) {
  var byKey = {}; duelOwnedMon().forEach(function (c) { byKey[duelCardKey(c)] = c; });
  return d.mon.reduce(function (a, k) { return a + (byKey[k] ? duelMonPts(byKey[k]) : 0); }, 0) + d.sup.reduce(function (a, id) { var sc = supById(id); return a + (sc ? DUEL_PTS_SUP[sc.rarity] : 0); }, 0);
}
/** Best monsters first (level, then tier), then support cards, within 20 cards and 40 points. */
function duelAuto(mode) {
  var L = duelLim({mode: mode}), mons = duelOwnedMon().sort(function (a, b) { return (b.lv || 1) - (a.lv || 1) || duelTier(b.id) - duelTier(a.id); });
  var d = {mode: L.mode, mon: [], sup: []}, pts = 0, own = duelOwnedSup(), rc = {Legendary: 0, Epic: 0};
  mons.forEach(function (c) { if (d.mon.length < L.mons && pts + duelMonPts(c) <= L.pts - L.pts * .15) { d.mon.push(duelCardKey(c)); pts += duelMonPts(c); } });
  Object.keys(own).sort(function (a, b) { return DUEL_PTS_SUP[supById(a).rarity] - DUEL_PTS_SUP[supById(b).rarity]; }).forEach(function (id) {
    var rr = supById(id).rarity;
    for (var i = 0; i < own[id]; i++) { var p = DUEL_PTS_SUP[rr]; if (rr === "Legendary" && rc.Legendary >= L.leg || rr === "Epic" && rc.Epic >= L.epic) break;
      if (d.mon.length + d.sup.length < L.max && pts + p <= L.pts) { d.sup.push(id); pts += p; if (rc[rr] != null) rc[rr]++; } }
  });
  mons.forEach(function (c) { var k = duelCardKey(c); if (d.mon.indexOf(k) < 0 && d.mon.length + d.sup.length < L.max && pts + duelMonPts(c) <= L.pts) { d.mon.push(k); pts += duelMonPts(c); } });
  return d;
}
function duelDeckProblem(d) {
  var n = d.mon.length + d.sup.length;
  if (d.mon.length < 5) return "A deck needs at least 5 monster cards. Seal more monsters in battle.";
  var L = duelLim(d), rc = {Legendary: 0, Epic: 0};
  d.sup.forEach(function (id) { var sc = supById(id); if (sc && rc[sc.rarity] != null) rc[sc.rarity]++; });
  if (n < L.min) return "A " + L.name + " deck needs at least " + L.min + " cards.";
  if (n > L.max) return "A " + L.name + " deck holds at most " + L.max + " cards.";
  if (duelPoints(d) > L.pts) return "Over " + L.pts + " deck points.";
  if (rc.Legendary > L.leg) return "At most " + L.leg + " Legendary support card" + (L.leg > 1 ? "s" : "") + " in a " + L.name + " deck.";
  if (rc.Epic > L.epic) return "At most " + L.epic + " Epic support cards in a deck.";
  return "";
}

// ---------- the Cards tab: a third view, Duel ----------
var _cardsTabDuel = cardsTab;
cardsTab = function (b, st) {
  _cardsTabDuel.apply(this, arguments);
  var seg = b.querySelector(".supseg"); if (!seg) return;
  var x = btn("Duel", function () { SUPV.view = "duel"; supTabRedraw(b, G.st || st); });
  x.className = "plain" + (SUPV.view === "duel" ? " on" : ""); seg.append(x);
  if (SUPV.view === "duel") {
    [].forEach.call(b.children, function (c) { if (c !== seg) c.hidden = true; });
    var host = el("div", "duelhost"); b.append(host); duelView(host);
  }
};
function duelLv(xp) { return Math.floor(Math.sqrt((xp || 0) / 50)) + 1; }
// ---------- v0.49: duel skills (the design notes' "TCG nodes"): 1 point per Duelist level, +1 for beating the Duelist Leader ----------
var DUEL_SKILLS = [
  ["hp", "Hardy Monsters", "Your monsters +5 HP in duels.", 3],
  ["hand", "Quick Draw", "Start every duel with 1 extra card.", 1],
  ["hex", "Sharp Eye", "Your Ailment numbers -1.", 2],
  ["place", "First Step", "The first monster you place costs 1 less energy.", 1],
  ["pts", "Bigger Deck", "+1 deck point.", 5]];
function duelPerks() { return (G.st && G.st.hero && G.st.hero.tcgTree) || {}; }
function duelSkillPts() { var h = (G.st && G.st.hero) || {}, b = h.duelBeaten || []; return duelLv(h.tcgxp) - 1 + (b.indexOf("selene") >= 0 ? 1 : 0); }
function duelSkillsBox(host) {
  var P = duelPerks(), spent = 0; DUEL_SKILLS.forEach(function (k) { spent += P[k[0]] || 0; });
  var left = duelSkillPts() - spent, box = el("div", "duelskills");
  var hd = el("div", "dskhead"); hd.append(el("p", "duelh", "Duel skills"), el("small", "", left > 0 ? left + " point" + (left > 1 ? "s" : "") + " to spend" : "Level up by winning duels"));
  box.append(hd);
  DUEL_SKILLS.forEach(function (k) {
    var n = P[k[0]] || 0, row = el("div", "dskrow"), t = el("div", "dsktxt");
    t.append(el("b", "", k[1] + " " + n + "/" + k[3]), el("small", "", k[2]));
    var b = btn("+", function () { var r = gcall("suptree", {node: k[0]}); if (r.error) return toast(r.error); duelView(host); });
    b.className = "dskplus"; if (n >= k[3] || left <= 0) b.disabled = true;
    row.append(t, b); box.append(row);
  });
  if (spent) { var rs = btn("Reset for 500 Lumens", function () { if (!confirm("Reset your duel skills for 500 Lumens?")) return; var r = gcall("suptreereset", {}); if (r.error) return toast(r.error); duelView(host); }); rs.className = "plain dskreset"; box.append(rs); }
  return box;
}
function duelView(host) {
  var h = G.st.hero, d = duelDeckLoad(), prob = duelDeckProblem(d), beaten = h.duelBeaten || [];
  host.replaceChildren();
  var xp = h.tcgxp || 0, lv = duelLv(xp), next = lv * lv * 50, prev = (lv - 1) * (lv - 1) * 50;
  var head = el("div", "duelhead");
  head.append(el("b", "", "Duelist Lv " + lv), el("small", "", (xp - prev) + " / " + (next - prev) + " duel XP"));
  var bar = el("div", "duelxp"), bi = el("i"); bi.style.width = Math.round((xp - prev) / (next - prev) * 100) + "%"; bar.append(bi); head.append(bar);
  host.append(head);
  // your deck
  var dk = el("div", "dueldeck"), DD = duelDecks(), tabs = el("div", "deckchips");
  DD.list.forEach(function (x, i) { var b = btn(x.name, function () { var D2 = duelDecks(); D2.act = i; duelDecksPut(D2); duelView(host); }); b.className = "deckchip" + (i === DD.act ? " on" : ""); tabs.append(b); });
  if (DD.list.length < DUEL_DECKS_MAX) { var nb = btn("+ New deck", function () { duelDeckNew({mon: [], sup: []}); duelView(host); duelEditor(host, true); }); nb.className = "deckchip add"; tabs.append(nb); }
  dk.append(tabs);
  dk.append(el("p", "duelh", DD.list[DD.act].name + " · " + (d.mon.length + d.sup.length) + " cards · " + duelPoints(d) + " / " + duelLim(d).pts + " points · " + duelLim(d).name));
  var row = el("div", "duelrow"), byKey = {}; duelOwnedMon().forEach(function (c) { byKey[duelCardKey(c)] = c; });
  d.mon.slice(0, 6).forEach(function (k) { var c = byKey[k]; if (c) row.append(tcgCard(c, .32)); });
  d.sup.slice(0, 4).forEach(function (id) { var sc = supById(id); if (sc) row.append(supportCard(duelSc(sc), .32)); });
  dk.append(row);
  if (prob) dk.append(el("p", "duelwarn", prob));
  var acts = el("div", "duelacts");
  var ed = btn("Edit deck", function () { duelEditor(host); }); ed.className = "plain";
  var au = btn("Build for me", function () { duelDeckSave(duelAuto(d.mode)); duelView(host); }); au.className = "plain";
  acts.append(ed, au); dk.append(acts);
  host.append(dk);
  host.append(duelSkillsBox(host));
  // the duelists
  host.append(el("p", "duelh", "Duelists"));
  DUEL_OPPS.forEach(function (o) {
    var open = o.needs.every(function (n) { return beaten.indexOf(n) >= 0; });
    var card = el("div", "duelopp" + (open ? "" : " locked"));
    var face = el("div", "duelface"); // v0.49: the four boss duelists have their own walking sprites
    if (window.npcCanvas && npcLook("boss_" + o.id)) { face.classList.add("spr"); face.append(npcCanvas("boss_" + o.id, "down", 46, true)); }
    else face.style.backgroundImage = "url(art/hd/" + o.mon[o.mon.length - 1] + ".webp)";
    var txt = el("div", "dueltxt");
    txt.append(el("b", "", o.name), el("small", "", o.title + " · cards Lv " + o.lv + (beaten.indexOf(o.id) >= 0 ? " · beaten" : "")));
    if (!open) txt.append(el("small", "duellock", "Beat " + o.needs.map(function (n) { return DUEL_OPPS.filter(function (x) { return x.id === n; })[0].name; }).join(" and ") + " first"));
    var go = btn(open ? "Duel" : "Locked", function () { if (!open) return; if (prob) { toast(prob); return; } duelStart(o, d); });
    go.className = "gbig"; go.disabled = !open || !!prob;
    card.append(face, txt, go); host.append(card);
  });
  host.append(el("p", "sub", "Win a duel to pick 1 of 3 cards from your foe's deck (up to 3 rewarded wins a day each). You can keep up to 6 decks: tap a deck to use it."));
}
/** v0.48: the deck editor shows only your deck as a short list; "Add" opens a picker with your cards. */
function duelEditor(host, fresh) {
  var d = duelDeckLoad(), box, inner = el("div", "gcard dueledit"), deckName = duelDeckName();
  var byKey = {}; duelOwnedMon().forEach(function (c) { byKey[duelCardKey(c)] = c; });
  function head(par) {
    var prob = duelDeckProblem(d), n = d.mon.length + d.sup.length, pts = duelPoints(d);
    var bar = el("div", "dedstat");
    var L = duelLim(d);
    bar.append(el("span", n > L.max ? "bad" : "", n + " / " + L.max + " cards"), el("span", pts > L.pts ? "bad" : "", pts + " / " + L.pts + " points"), el("span", "", d.mon.length + " monsters"));
    par.append(bar); if (prob) par.append(el("p", "duelwarn", prob));
  }
  function row(art, name, meta, count, onRemove, onTap) {
    var r = el("div", "dedrow"), a = el("div", "dedart"); a.style.backgroundImage = "url(" + art + ")";
    var t = el("div", "dedtxt"); t.append(el("b", "", name), el("small", "", meta));
    r.append(a, t); if (count > 1) r.append(el("span", "dedn", "×" + count));
    if (onTap) r.onclick = function (e) { if (!e.target.closest(".dedx")) onTap(); };
    var x = btn("Remove", onRemove); x.className = "dedx"; x.setAttribute("aria-label", "Remove " + name); x.innerHTML = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'; r.append(x);
    return r;
  }
  function draw() {
    inner.replaceChildren(); inner.append(el("h3", "", "Edit deck"));
    var nm = document.createElement("input"); nm.className = "dedname"; nm.value = deckName; nm.maxLength = 20; nm.setAttribute("aria-label", "Deck name");
    nm.oninput = function () { deckName = nm.value; }; inner.append(nm);
    var ms = el("div", "dedmode");
    [["quick", "Quick · 20 cards · 6 KOs"], ["full", "Full · 40 cards · 10 KOs"]].forEach(function (q) {
      var b = btn(q[1], function () { d.mode = q[0]; draw(); }); b.className = "dedchip" + ((d.mode || "quick") === q[0] ? " on" : ""); ms.append(b); });
    inner.append(ms);
    head(inner);
    // monsters
    var hm = el("div", "dedhead"); hm.append(el("p", "duelh", "Monsters · " + d.mon.length));
    var am = btn("+ Add", function () { picker("mon"); }); am.className = "dedadd"; hm.append(am); inner.append(hm);
    var lm = el("div", "dedlist");
    d.mon.slice().sort(function (a, b) { return ((byKey[b] || {}).lv || 1) - ((byKey[a] || {}).lv || 1); }).forEach(function (k) {
      var c = byKey[k]; if (!c) return; var mn = (cardMonster(c.id, c.lv || 1) || {}).name || c.id;
      var pz = window.pasDuel ? pasDuel(c) : [], ps = window.pasSeen ? pasSeen(c) : [];
      var pt = pz.length ? " · ✦ " + pz.map(function (q) { return ps.indexOf(q) >= 0 ? PAS[q].n : "???"; }).join(", ") : "";
      lm.append(row("art/hd/" + c.id + ".webp", mn, "Lv " + (c.lv || 1) + " · " + duelMonPts(c) + " pt" + pt, 1, function () { d.mon.splice(d.mon.indexOf(k), 1); draw(); },
        function () { cardInfo(c, 1); var bx = document.querySelector(".dexcard:last-of-type"); if (bx) { bx.style.zIndex = 9999; var mo = new MutationObserver(function () { if (!bx.isConnected) { mo.disconnect(); draw(); } }); mo.observe(document.body, {childList: true}); } }));
    });
    if (!lm.children.length) lm.append(el("p", "sub", "No monsters yet. Tap Add."));
    inner.append(lm);
    // support cards, grouped with ×N
    var hs = el("div", "dedhead"); hs.append(el("p", "duelh", "Support · " + d.sup.length));
    var as = btn("+ Add", function () { picker("sup"); }); as.className = "dedadd"; hs.append(as); inner.append(hs);
    var ls = el("div", "dedlist"), cnt = {};
    d.sup.forEach(function (id) { cnt[id] = (cnt[id] || 0) + 1; });
    Object.keys(cnt).sort(function (a, b) { return supById(a).name.localeCompare(supById(b).name); }).forEach(function (id) {
      var sc = supById(id); if (!sc) return;
      ls.append(row("art/support/" + id + ".webp", sc.name, sc.rarity + " " + sc.type + " · " + DUEL_PTS_SUP[sc.rarity] + " pt", cnt[id], function () { d.sup.splice(d.sup.indexOf(id), 1); draw(); }));
    });
    if (!ls.children.length) ls.append(el("p", "sub", "No support cards yet. Tap Add."));
    inner.append(ls);
    var acts = el("div", "duelacts dedfoot");
    var auto = btn("Build for me", function () { d = duelAuto(d.mode); draw(); }); auto.className = "plain";
    var sv = btn("Save deck", function () { duelDeckSave(d, (deckName || "").trim() || "Deck"); box.remove(); duelView(host); }); sv.className = "gbig";
    var sn = btn("Save as new deck", function () {
      var D = duelDecks(); if (D.list.length >= DUEL_DECKS_MAX) return toast("You can keep up to " + DUEL_DECKS_MAX + " decks");
      var base = (deckName || "").trim() || "Deck"; duelDeckNew(d, base === duelDeckName() ? base + " (copy)" : base); box.remove(); duelView(host); toast("Saved as a new deck");
    }); sn.className = "plain";
    var dl = null;
    if (duelDecks().list.length > 1) { dl = btn("Delete deck", function () {
      if (!confirm("Delete " + duelDeckName() + "? This can't be undone.")) return;
      var D = duelDecks(); D.list.splice(D.act, 1); D.act = Math.max(0, D.act - 1); duelDecksPut(D); box.remove(); duelView(host);
    }); dl.className = "plain dedel"; }
    var cl = btn("Cancel", function () { // a new deck left empty is not kept
      if (fresh) { var D = duelDecks(), cur = D.list[D.act]; if (cur && !cur.mon.length && !cur.sup.length && D.list.length > 1) { D.list.splice(D.act, 1); D.act = Math.max(0, D.act - 1); duelDecksPut(D); } }
      box.remove(); if (host) duelView(host);
    }); cl.className = "plain";
    acts.append(sv, sn, auto, cl); if (dl) acts.append(dl); inner.append(acts);
  }
  // the picker: your cards not yet in the deck (support cards up to their copies), with type filters
  function picker(kind) {
    var pin = el("div", "gcard dueledit dedpick"), pbox, filt = "All";
    function pdraw() {
      pin.replaceChildren(); pin.append(el("h3", "", kind === "mon" ? "Add monsters" : "Add support cards")); head(pin);
      var g = el("div", "duelgrid");
      if (kind === "mon") {
        duelOwnedMon().filter(function (c) { return d.mon.indexOf(duelCardKey(c)) < 0; }).sort(function (a, b) { return (b.lv || 1) - (a.lv || 1); }).forEach(function (c) {
          var cell = el("div", "duelcell"); cell.append(tcgCard(c, .3), el("small", "", "Lv " + (c.lv || 1) + " · " + duelMonPts(c) + " pt"));
          cell.onclick = function () { d.mon.push(duelCardKey(c)); pdraw(); }; g.append(cell);
        });
        if (!g.children.length) g.append(el("p", "sub", "All your monster cards are in the deck. Seal more in battle."));
      } else {
        var own = duelOwnedSup(), types = ["All"];
        Object.keys(own).forEach(function (id) { var t = supById(id).type; if (types.indexOf(t) < 0) types.push(t); });
        var chips = el("div", "dedchips");
        types.forEach(function (t) { var b = btn(t, function () { filt = t; pdraw(); }); b.className = "dedchip" + (t === filt ? " on" : ""); chips.append(b); });
        if (types.length > 2) pin.append(chips);
        Object.keys(own).filter(function (id) { var sc = supById(id); return sc && (filt === "All" || sc.type === filt); })
          .sort(function (a, b) { return supById(a).name.localeCompare(supById(b).name); }).forEach(function (id) {
            var sc = supById(id), n = d.sup.filter(function (x) { return x === id; }).length, max = own[id];
            if (n >= max) return;
            var cell = el("div", "duelcell" + (n ? " on" : ""));
            cell.append(supportCard(duelSc(sc), .3), el("small", "", (n ? n + " in deck · " : "") + (max - n) + " left · " + DUEL_PTS_SUP[sc.rarity] + " pt"));
            cell.onclick = function () { d.sup.push(id); pdraw(); }; g.append(cell);
          });
        if (!g.children.length) g.append(el("p", "sub", Object.keys(own).length ? "Every copy you have is in the deck." : "No support cards yet. Find them in battle or at the Card Parlour."));
      }
      pin.append(el("p", "sub dedtip", "Tap a card to add it."), g);
      var acts = el("div", "duelacts dedfoot"), dn = btn("Done", function () { pbox.remove(); draw(); }); dn.className = "gbig"; acts.append(dn); pin.append(acts);
    }
    pdraw(); pbox = supSheet(pin); pbox.classList.add("duelsheet");
    pbox.onclick = function (e) { if (e.target === pbox) { pbox.remove(); draw(); } };
  }
  draw();
  box = supSheet(inner); box.classList.add("duelsheet");
}

// ---------- the duel ----------
function duelStart(o, d) {
  var byKey = {}; duelOwnedMon().forEach(function (c) { byKey[duelCardKey(c)] = c; });
  var data = {monsters: {}, support: {}, decks: {you: {name: "Your deck", mon: [], sup: d.sup.slice()}, foe: {name: o.name, mon: [], sup: o.sup.slice()}}};
  d.mon.forEach(function (k, i) { var c = byKey[k]; if (!c) return; var key = "y" + i + "_" + c.id, m = duelMon(c.id, c.lv || 1, key, c.roll, c); if (m) { if (window.pasDuel) { m.tr = pasDuel(c); m.seen = pasSeen(c).filter(function (k) { return m.tr.indexOf(k) >= 0; }); m.at = c.at; } data.monsters[key] = m; data.decks.you.mon.push(key); } });
  o.mon.forEach(function (id, i) { var key = "f" + i + "_" + id, m = duelMon(id, o.lv, key); if (m) { if (window.pasRoll) { var R = pasRng(o.id + ":" + i + ":" + id); m.tr = pasBest(pasRoll(m.tier, false, false, R), 2); m.seen = []; } data.monsters[key] = m; data.decks.foe.mon.push(key); } });
  d.sup.concat(o.sup).forEach(function (id) { var sc = supById(id); if (sc) data.support[id] = sc; });
  var mat = "guildhall", table = "guild"; try { mat = localStorage.getItem("tcg.mat") || o.mat; table = localStorage.getItem("tcg.table") || "guild"; } catch (e) {}
  window.DUEL_SETUP = {data: data, foeName: o.name, opp: o.id, backY: G.st.hero.design || "classic", backF: o.back, mat: o.mat || mat, table: table,
    rules: {ko: duelLim(d).ko, sup: true, traps: 2, relics: 1}, mode: duelLim(d).mode, perks: duelPerks()};
  var ov = el("div", "duelov"), fr = document.createElement("iframe");
  fr.src = "duel/index.html"; fr.title = "Card duel"; ov.append(fr); document.body.append(ov);
  DUEL_NOW = {opp: o, ov: ov, mode: duelLim(d).mode};
}
var DUEL_NOW = null;
window.duelDone = function (res) { setTimeout(function () { duelFinish(res); }, 0); }; // after the duel page's own click is over
function duelFinish(res) {
  var cur = DUEL_NOW; DUEL_NOW = null;
  if (cur && cur.ov) cur.ov.remove();
  if (!cur) return;
  if (res && res.rev && Object.keys(res.rev).length) gcall("pasreveal", {reveal: res.rev}); // v0.48: passives your cards showed in the duel
  var r = gcall("supduel", {opp: cur.opp.id, won: !!(res && res.won), kos: (res && res.kos) || 0, mode: cur.mode || "quick"});
  if (cur.rid && cur.host) setTimeout(function () { lvNet("delete", "rooms/" + cur.rid); }, 30000); // v0.49: tidy the friend duel's room
  if (r.error) toast(r.error);
  else if (res && res.won && cur.opp.id.indexOf("w:") === 0 && window.WD && WD.data) (WD.data.duelists || []).forEach(function (q) { if (q.id === cur.opp.id) q.done = true; }); // the wanderer moves on
  if (r.error) return;
  var R = r.duel || {}, inner = el("div", "gcard duelres"), box;
  inner.append(el("h3", "", res && res.won ? "Victory!" : "Defeat"), el("p", "sub", "+" + (R.xp || 0) + " duel XP · +" + (R.coins || 0) + " Lumens" + (R.lvUp ? " · Duelist Lv " + duelLv(r.hero.tcgxp) + "!" : "")));
  var offer = (r.hero && r.hero.duelOffer && r.hero.duelOffer.items) || [];
  if (offer.length) {
    inner.append(el("p", "duelh", "Pick 1 card from " + cur.opp.name + "'s deck"));
    var row = el("div", "duelrow pick");
    offer.forEach(function (it, i) {
      var cell = el("div", "duelcell");
      if (it.k === "sup") { var sc = supById(it.id); if (sc) cell.append(supportCard(duelSc(sc), .42)); }
      else cell.append(tcgCard({id: it.id, lv: it.lv, v: 0}, .42));
      cell.onclick = function () {
        var p = gcall("suppick", {i: i}); if (p.error) return;
        box.remove();
        if (it.k === "sup") supReveal([it.id]); else toast((gcat().monsters[it.id] || {}).name + " joins your binder");
        try { m3Refresh && m3Refresh(); } catch (e) {}
      };
      row.append(cell);
    });
    inner.append(row);
  } else if (res && res.won) inner.append(el("p", "sub", "No card reward: 3 rewarded wins against " + cur.opp.name + " today already."));
  if (!offer.length) { var c = btn("Continue", function () { box.remove(); }); c.className = "gbig"; inner.append(c); }
  box = supSheet(inner);
  box.onclick = null;
}

// ---------- v0.49: card duels with a friend nearby (phase 2 of the design notes) ----------
// The challenger hosts the duel on their phone; the friend's phone shows it and sends its moves (duel/pvp.js).
window.pvpNet = function (op, path, data, cb) { lvNet(op, path, data, function (d, ok) { if (cb) cb(d, ok); }, true); };
var PVPD = {rid: "", wait: null, timer: 0};
/** Your deck, as the duel needs it: the monster cards turned into duel cards, and the support card ids. */
function pvpDeck(d, tag) {
  var byKey = {}; duelOwnedMon().forEach(function (c) { byKey[duelCardKey(c)] = c; });
  var mons = {}, keys = [];
  d.mon.forEach(function (k, i) { var c = byKey[k]; if (!c) return; var key = tag + i + "_" + c.id, m = duelMon(c.id, c.lv || 1, key, c.roll, c);
    if (m) { if (window.pasDuel) { m.tr = pasDuel(c); m.seen = pasSeen(c).filter(function (q) { return m.tr.indexOf(q) >= 0; }); } mons[key] = m; keys.push(key); } });
  var sup = {}; d.sup.forEach(function (id) { var sc = supById(id); if (sc) sup[id] = duelSc(sc); });
  return {name: G.st.hero.name || "Hero", mode: d.mode || "quick", back: G.st.hero.design || "classic", monsters: mons, mon: keys, sup: d.sup.slice(), supData: sup};
}
function pvpOverlay(text, onCancel) {
  pvpOverlayClose();
  var ov = el("div", "dexcard pvpwaitov"), inner = el("div", "gcard");
  inner.append(el("h3", "", "Card duel"), el("p", "", text));
  var c = btn("Cancel", function () { pvpOverlayClose(); if (onCancel) onCancel(); }); c.className = "plain"; inner.append(c);
  ov.append(inner); document.body.append(ov); PVPD.wait = ov;
}
function pvpOverlayClose() { if (PVPD.wait) PVPD.wait.remove(); PVPD.wait = null; }
/** Challenge a friend nearby to a card duel with your current deck. */
function pvpChallenge(f) {
  var d = duelDeckLoad(), prob = duelDeckProblem(d); if (prob) return toast(prob + " Edit your deck in Cards → Duel.");
  lvMe(function (me) {
    if (!me) return toast("Connect to your friend server first");
    var rid = me.slice(0, 12) + "_tcg" + Date.now().toString(36), members = {}, lobby = {};
    members[me] = true; members[f.uid] = true;
    lobby[me] = pvpDeck(d, "h");
    var room = {host: me, at: Date.now(), kind: "tcg", members: members, lobby: lobby, mode: d.mode || "quick", what: "a card duel"};
    lvNet("put", "rooms/" + rid, room, function (x, ok) {
      if (!ok) return toast("Your friend server needs the newest rules for live battles");
      lvNet("put", "invites/" + f.uid + "/" + me, {rid: rid, at: Date.now(), kind: "tcg", what: "a card duel", name: G.st.hero.name || "A friend", mode: d.mode || "quick"});
      PVPD.rid = rid;
      pvpOverlay("Waiting for " + (f.name || "your friend") + " to accept...", function () { lvNet("delete", "rooms/" + rid); lvNet("delete", "invites/" + f.uid + "/" + me); PVPD.rid = ""; clearTimeout(PVPD.timer); });
      var t0 = Date.now(), wait = function () {
        if (!PVPD.rid) return;
        lvNet("get", "rooms/" + rid, null, function (rm) {
          if (!PVPD.rid) return;
          var guest = rm && rm.lobby && Object.keys(rm.lobby).filter(function (u) { return u !== me; })[0];
          if (guest) { pvpOverlayClose(); return pvpStartHost(rid, me, guest, rm, f); }
          if (Date.now() - t0 > 120000) { pvpOverlayClose(); toast((f.name || "Your friend") + " didn't answer"); lvNet("delete", "rooms/" + rid); PVPD.rid = ""; return; }
          PVPD.timer = setTimeout(wait, 1500);
        });
      };
      wait();
    });
  });
}
function pvpSetup(rm, me, guest) {
  var A = rm.lobby[me], B = rm.lobby[guest], data = {monsters: {}, support: {}, decks: {you: {name: A.name, mon: A.mon, sup: A.sup}, foe: {name: B.name, mon: B.mon, sup: B.sup}}};
  [A, B].forEach(function (p) { Object.keys(p.monsters || {}).forEach(function (k) { data.monsters[k] = p.monsters[k]; }); Object.keys(p.supData || {}).forEach(function (k) { data.support[k] = p.supData[k]; }); });
  var L = duelLim({mode: rm.mode});
  return {data: data, hostName: A.name, guestName: B.name, backH: A.back, backG: B.back, rules: {ko: L.ko, sup: true, traps: 2, relics: 1}};
}
function pvpOpen(setup, role, rid, foeName, foeBack, opp) {
  var mat = "guildhall", table = "guild"; try { mat = localStorage.getItem("tcg.mat") || "guildhall"; table = localStorage.getItem("tcg.table") || "guild"; } catch (e) {}
  window.DUEL_SETUP = {data: setup.data, foeName: foeName, opp: "pvp", backY: G.st.hero.design || "classic", backF: foeBack || "burgundy", mat: mat, table: table, rules: setup.rules, mode: "pvp", perks: {},
    pvp: {role: role, rid: rid, foeName: foeName, selfName: role === "guest" ? setup.guestName : setup.hostName}};
  var ov = el("div", "duelov"), fr = document.createElement("iframe");
  fr.src = "duel/index.html"; fr.title = "Card duel"; ov.append(fr); document.body.append(ov);
  DUEL_NOW = {opp: opp, ov: ov, mode: "pvp", rid: rid, host: role === "host"};
}
function pvpStartHost(rid, me, guest, rm, f) {
  var setup = pvpSetup(rm, me, guest);
  lvNet("put", "rooms/" + rid + "/setup", setup, function () {
    pvpOpen(setup, "host", rid, setup.guestName, setup.backG, {id: "pvp", name: setup.guestName});
  });
}
/** The friend accepts: their deck goes into the room, then they wait for the host's duel. */
function pvpJoin(from, iv) {
  var d = duelDeckLoad(), prob = duelDeckProblem(d); if (prob) { toast(prob + " Edit your deck in Cards → Duel first."); lvNet("delete", "invites/" + LV.me + "/" + from); return; }
  lvNet("put", "rooms/" + iv.rid + "/lobby/" + LV.me, pvpDeck(d, "g"), function (x, ok) {
    lvNet("delete", "invites/" + LV.me + "/" + from);
    if (!ok) return toast("That duel is over");
    pvpOverlay("Getting the duel ready...", function () { PVPD.rid = ""; });
    PVPD.rid = iv.rid;
    var t0 = Date.now(), wait = function () {
      if (!PVPD.rid) return;
      lvNet("get", "rooms/" + iv.rid + "/setup", null, function (setup) {
        if (!PVPD.rid) return;
        if (setup && setup.data) { pvpOverlayClose(); return pvpOpen(setup, "guest", iv.rid, setup.hostName, setup.backH, {id: "pvp", name: setup.hostName}); }
        if (Date.now() - t0 > 60000) { pvpOverlayClose(); PVPD.rid = ""; return toast("The duel didn't start"); }
        PVPD.timer = setTimeout(wait, 1200);
      });
    };
    wait();
  });
}
// the live invite flow knows card duels too
if (typeof lvJoin === "function") { var _lvJoinTcg = lvJoin; lvJoin = function (from, iv) { if (iv && iv.kind === "tcg") return pvpJoin(from, iv); return _lvJoinTcg.apply(this, arguments); }; }
if (typeof lvAsk === "function") { var _lvAskTcg = lvAsk; lvAsk = function (from, iv) {
  _lvAskTcg.apply(this, arguments);
  if (iv && iv.kind === "tcg") { var box = $("gpopin"), h = box.querySelector("h3"), p = box.querySelector("p"), b = box.querySelector("button.gbig");
    if (h) h.textContent = "A card duel!"; if (p) p.textContent = iv.name + " challenges you to a card duel (" + (iv.mode === "full" ? "Full: 40 cards, 10 KOs" : "Quick: 20 cards, 6 KOs") + "). You play with your current deck."; if (b) b.textContent = "Accept the card duel"; }
}; }
// a friend's card on the map offers a card duel
if (typeof lvFriendCard === "function") { var _lvFriendCardTcg = lvFriendCard; lvFriendCard = function (f, o) {
  _lvFriendCardTcg.apply(this, arguments);
  var d = o ? Math.round(metresApart(o, f.adv)) : null;
  if (f.adv && !f.adv.here && d != null && d <= LIVE_NEAR) {
    var box = $("gpopin"), tr = [].filter.call(box.querySelectorAll("button.gbig"), function (b) { return b.textContent === "Trade"; })[0];
    var cd = btn("Card duel", function () { $("gpop").hidden = true; pvpChallenge(f); }, true); cd.className = "gbig"; box.insertBefore(cd, tr || null);
  }
}; }
