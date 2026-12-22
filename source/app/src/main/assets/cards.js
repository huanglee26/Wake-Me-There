/* v0.21: look inside a sealed monster card: its level, stats, attacks and weak spots. */

var STAT_NAME = {atk: "Attack", def: "Defense", mag: "Magic", mdef: "Magic defense", spd: "Speed"};
/** Plain words for one monster move: [name, kind, arg, power, target, extra]. */
function moveWords(mv) {
  var kind = mv[1], arg = mv[2], pow = mv[3] || 1, all = mv[4] === "all", ex = mv[5] || {}, who = all ? "all foes" : "one foe", out;
  var pct = Math.round(pow * 100) + "%";
  if (kind === "hit") out = pct + " " + (arg ? arg + " " : "") + "damage to " + who;
  else if (/^(fire|ice|thunder|wind|dark|light|water|earth)$/.test(kind)) out = pct + " " + kind + " magic damage to " + who;
  else if (/^(axe|bow|spear|sword|dagger|staff)$/.test(kind)) out = pct + " " + kind + " damage to " + who;
  else if (kind === "explode") out = "Blows itself up for " + pct + " damage to " + who;
  else if (kind === "magic") out = pct + " " + (arg ? arg + " " : "") + "magic damage to " + who;
  else if (kind === "drain") out = pct + " damage to " + who + ", heals itself for half";
  else if (kind === "poison") out = pct + " damage to " + who + " and may poison";
  else if (kind === "buff") out = "Raises its " + (STAT_NAME[arg] || arg).toLowerCase() + " ×" + pow + " for 3 turns";
  else if (kind === "heal") out = "Heals " + (all ? "its side" : "itself") + " for " + pct + " of magic";
  else if (kind === "status") out = "Tries to inflict " + (arg || "a status") + " on " + who;
  else if (kind === "steal") out = "Steals Lumens or an item";
  else if (kind === "summon") out = "Calls a " + (gcat().monsters[arg] ? gcat().monsters[arg].name : arg) + " to help";
  else if (kind === "reflect") out = "Bounces magic back for a while";
  else if (kind === "flee") out = "Runs away";
  else if (kind === "charge") out = "Charges up, then hits " + who + " for " + pct;
  else out = pct + " " + kind + " to " + who;
  if (ex.st) out += " · " + Math.round((ex.ch || .3) * 100) + "% chance of " + ex.st;
  return out;
}

/** The popup for a card. cd: the card; count: how many you hold. */
function cardInfo(cd, count) {
  var m = gcat().monsters[cd.id] || {}, u = petUnit(cd), box = el("div", "dexcard"), inner = el("div", "gcard cardinfo" + (cd.v === 2 ? " r4" : cd.v === 1 ? " r3" : ""));
  var cv = window.monsterCard ? monsterCard(cd.id, cd.v || 0, 150) : monsterCanvas(cd.id, cd.v || 0); if (!window.monsterCard) cv.style.cssText = "width:88px;height:88px;image-rendering:pixelated"; shinyIt(cv._art || cv, !!cd.s);
  inner.append(cv, el("h3", "", u.name), el("p", "rar", "Level " + (cd.lv || 1) + (cd.evo ? " · evolved " + cd.evo + "×" : "") + (count > 1 ? " · you have " + count : "")));
  if (window.cardFightLv && cardFightLv(cd) < (cd.lv || 1)) inner.append(el("p", "sub capnote", "Fights at level " + cardFightLv(cd) + " for now: a card can be at most 5 levels above you. It reaches its full strength when you are level " + ((cd.lv || 1) - 5) + "."));
  var st = el("div", "cstats");
  [["HP", u.mhp], ["Attack", u.atk], ["Magic", u.mag], ["Defense", u.def], ["Magic def.", u.mdef], ["Speed", u.spd]].forEach(function (r) {
    var c = el("div"); c.append(el("small", "", r[0]), el("b", "", String(r[1]))); st.append(c);
  });
  inner.append(st);
  inner.append(el("h4", "", "Attacks"));
  var moves = (abilities(cd.id) || []).concat([["Attack", "hit", null, 1]]);
  moves.forEach(function (mv) { var row = el("div", "cmove"); row.append(el("b", "", mv[0]), el("small", "", moveWords(mv))); inner.append(row); });
  if (m.weak && m.weak.length) inner.append(el("p", "cweak", "Weak to " + m.weak.join(", ")));
  if (m.desc) inner.append(el("p", "sub", m.desc));
  var c = btn("Close", function () { box.remove(); }); c.className = "plain"; inner.append(c);
  box.append(inner); box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box);
}

// an "i" on every card in the Party tab opens it; holding the card does too
var _partyTabCards = typeof partyTab === "function" ? partyTab : null;
function cardsAddInfo(root) {
  var cards = (G.st && G.st.hero && G.st.hero.cards) || [];
  [].forEach.call(root.querySelectorAll(".tile.card"), function (t) {
    if (t.querySelector(".cinfo")) return;
    var name = (t.querySelector("b") || {}).textContent || "";
    var cd = cards.filter(function (c) { return (monPrefix(c.v, c.s) + ((gcat().monsters[c.id] || {}).name || c.id)) === name; });
    if (!cd.length) return;
    var best = cd.slice().sort(function (a, b) { return (b.lv || 1) - (a.lv || 1) || (b.evo || 0) - (a.evo || 0); })[0];
    var i = el("span", "cinfo", "i"); i.setAttribute("role", "button"); i.setAttribute("aria-label", "See " + name);
    i.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); cardInfo(best, cd.length); });
    var hold = null;
    t.addEventListener("pointerdown", function () { hold = setTimeout(function () { hold = "done"; cardInfo(best, cd.length); }, 500); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { t.addEventListener(ev, function () { if (hold && hold !== "done") clearTimeout(hold); }); });
    t.addEventListener("click", function (e) { if (hold === "done") { e.stopImmediatePropagation(); e.preventDefault(); hold = null; } }, true);
    t.append(i);
  });
}
var _gameDrawCards = gameDraw;
gameDraw = function () { var r = _gameDrawCards.apply(this, arguments); try { var g = $("game"); if (g) cardsAddInfo(g); } catch (e) {} return r; };
