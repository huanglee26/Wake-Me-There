/* v0.36: the new trading card front, on the antique-gold template: a name ribbon, an HP slot and an element gem on top,
 *  the painting in the art window, two moves, a stat strip and the Weak pill on parchment. The gold frame is recoloured
 *  for each element with CSS filters; rare cards get a brighter trim, ultra a deep gold, shiny a holographic foil. */
var CARD2_EL = {
  fire:    {f: "hue-rotate(-28deg) saturate(1.7) brightness(.95)", gem: "radial-gradient(circle at 35% 30%,#ffd0a0,#e8481c 55%,#7a1606)", ico: "fire"},
  ice:     {f: "hue-rotate(165deg) saturate(.55) brightness(1.25)", gem: "radial-gradient(circle at 35% 30%,#e8fbff,#4ab8f0 55%,#0d4f8a)", ico: "ice"},
  water:   {f: "hue-rotate(175deg) saturate(1.1) brightness(1.05)", gem: "radial-gradient(circle at 35% 30%,#d8f0ff,#2f8be0 55%,#0b3570)", ico: "ice"},
  wind:    {f: "hue-rotate(55deg) saturate(1.1)", gem: "radial-gradient(circle at 35% 30%,#eaffd8,#5cc04a 55%,#1d5a20)", ico: "wind"},
  thunder: {f: "hue-rotate(10deg) saturate(1.6) brightness(1.12)", gem: "radial-gradient(circle at 35% 30%,#fffbd0,#f0c12c 55%,#7a5200)", ico: "thunder"},
  dark:    {f: "hue-rotate(235deg) saturate(.75) brightness(.85)", gem: "radial-gradient(circle at 35% 30%,#e8d8ff,#7a4ac8 55%,#2a1050)", ico: "dark"},
  light:   {f: "hue-rotate(290deg) saturate(.6) brightness(1.22)", gem: "radial-gradient(circle at 35% 30%,#fff,#ffd6f2 50%,#c060a0)", ico: "light"},
  earth:   {f: "none", gem: "radial-gradient(circle at 35% 30%,#ffe9c0,#b07a3a 55%,#4a2c10)", ico: "gem"}};
var CARD2_STATUSY = ["buff", "heal", "status", "steal", "summon", "flee", "reflect", "wall", "cover", "healally"];
function card2MoveIco(mv) {
  var t = mv[2] && ICO[mv[2]] ? mv[2] : mv[1] === "poison" ? "skull" : mv[1] === "heal" || mv[1] === "healally" ? "heart" : mv[1] === "buff" || mv[1] === "wall" ? "shield" : mv[1] === "drain" ? "dark" : CARD2_STATUSY.indexOf(mv[1]) >= 0 ? "star" : "sword2";
  return ico(t, 14);
}
tcgFront = function (cd) {
  var m = gcat().monsters[cd.id] || {}, u = petUnit(cd), el0 = tcgElem(cd.id), E = CARD2_EL[el0] || CARD2_EL.earth;
  var card = el("div", "tcg front tcg2 e-" + el0 + (cd.v === 2 ? " ultra" : cd.v === 1 ? " rare" : "") + (cd.s ? " shiny" : ""));
  // the painting first, then the frame over it
  var art = el("div", "c2art");
  art.style.background = window.cardBgCss ? cardBgCss(cd.id) : "#1d2636";
  // the whole painting on the card (the bestiary keeps its close-up)
  var mc = window.MON_HD && MON_HD[cd.id] ? artCanvas(cd.id, cd.v || 0, "art/hd/" + cd.id + ".webp", 256, "monhd") : (window.monsterHD || monsterCanvas)(cd.id, cd.v || 0); mc.className = "c2mon" + (mc.classList.contains("monhd") ? " hd" : "");
  if (typeof shinyIt === "function") shinyIt(mc, !!cd.s);
  art.append(mc);
  var parch = el("div", "c2parch"), nameBg = el("div", "c2namebg"), hpBg = el("div", "c2hpbg");
  var frame = el("div", "c2frame"); frame.style.filter = E.f + (cd.v === 1 ? " brightness(1.08) contrast(1.05)" : cd.v === 2 ? " saturate(1.25) brightness(1.05)" : "");
  card.append(art, parch, nameBg, hpBg, frame);
  // top bar
  var nmT = (typeof monPrefix === "function" ? monPrefix(cd.v, cd.s) : "") + (m.name || cd.id), nmE = el("div", "c2name", nmT);
  if (nmT.length > 15) nmE.style.fontSize = Math.max(7, 10.2 - (nmT.length - 15) * .42) + "px"; card.append(nmE);
  var hp = el("div", "c2hp"); hp.append(el("small", "", "HP"), document.createTextNode(" " + u.mhp)); card.append(hp);
  var gem = el("div", "c2gem"); gem.style.background = E.gem; gem.append(ico(E.ico, 18)); card.append(gem);
  card.append(el("div", "c2lv", "LV " + (cd.lv || 1)));
  // the text box
  var moves = (abilities(cd.id) || []).slice(0, 2); if (!moves.length) moves = [["Attack", "hit", null, 1]];
  moves.forEach(function (mv, i) {
    var r = el("div", "c2move m" + i); r.append(card2MoveIco(mv), el("b", "", mv[0]));
    r.append(el("span", "", CARD2_STATUSY.indexOf(mv[1]) >= 0 || !mv[3] ? "★" : String(Math.round((mv[1] === "magic" || mv[1] === "drain" ? u.mag : u.atk) * mv[3]))));
    card.append(r);
  });
  card.append(el("div", "c2stats", "ATK " + u.atk + " · MAG " + u.mag + " · DEF " + u.def + " · SPD " + u.spd));
  if (m.weak && m.weak.length) {
    var wk = el("div", "c2weak"); wk.append(document.createTextNode("Weak: "));
    m.weak.slice(0, 2).forEach(function (w, i) { if (i) wk.append(document.createTextNode(", ")); if (ICO[w]) wk.append(ico(w, 11)); wk.append(document.createTextNode(" " + w.charAt(0).toUpperCase() + w.slice(1))); });
    card.append(wk);
  }
  // holographic foil: on the frame for rare and ultra cards, over the whole card (softly) for shiny ones
  if (cd.v || cd.s) card.append(el("div", "c2holo" + (cd.s ? " s" : cd.v === 2 ? " u" : " r")));
  if (cd.s) card.append(el("div", "c2foil"));
  if (cd.v === 2) card.append(el("div", "c2shine"));
  return card;
};

// ---------- the new card backs: one painted design for each sigil, with the seal that bound it as a small badge ----------
Object.assign(DESIGN_INFO, {classic: "Compass Rose", retro: "Storm Compass", forest: "Verdant Leaf", sakura: "Prism Crystal", ocean: "Trident Tide",
  celestial: "Winged Sun", abyss: "Crescent Moon", dragon: "Frost Crystal", gilded: "Royal Crown", phoenix: "Phoenix",
  rosegold: "Rose Gold", burgundy: "Royal Burgundy", sonata: "Starlight Sonata",
  ambersun: "Amber Sun", catstar: "Cat Star", clover: "Emerald Clover", iceballet: "Ice Ballet", mintfeather: "Mint Feather", tarot: "Mystic Tarot", oceanwave: "Ocean Wave", sweetberry: "Sweet Berry"});
tcgBack = function (sid, design) {
  var d = DESIGN_INFO[design] ? design : "classic", T = (window.SEAL_TIER && SEAL_TIER[sid]) || {name: "Seal"};
  var card = el("div", "tcg back tcg2b d-" + d);
  card.style.backgroundImage = "url(art/card2/back_" + d + ".webp)";
  var tier = sid === "i_seal4" ? "master" : sid === "i_seal3" ? "gold" : sid === "i_seal2" ? "silver" : "bronze";
  card.append(el("div", "c2seal " + tier, T.name || "Seal"));
  if (sid === "i_seal4") card.append(el("div", "c2foil"));
  return card;
};
