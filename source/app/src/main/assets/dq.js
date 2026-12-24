"use strict";
/* v0.30: the HD-2D Dragon Quest look.
   Battle: a 3-layer stage (backdrop plate per biome, the sprite plane, an atmosphere layer), dark-navy windows,
   a 2-column command list with a gold cursor, a hero status card, and calm monsters (details in a strip on demand).
   Overworld: one status strip under the top bar. Combat logic is untouched: this only changes how things look. */

var DQ_BIOME = {wild: "grass", town: "town", snow: "snow", desert: "desert", sea: "sea", spirit: "spirit_journey", boss: "boss_lair", dungeon: "spirit_journey"};
var DQ = {info: false};
try { DQ.info = localStorage.getItem("wmt.einfo") === "1"; } catch (e) {}

/** Which backdrop plate a fight uses. */
function dqBiome(fight) {
  if (fight.theme === "autumn") return "autumn";
  var t = typeof propsTheme === "function" ? propsTheme(fight) : "green";
  if (fight.area === "wild" || !DQ_BIOME[fight.area]) return t === "autumn" ? "autumn" : t === "snow" ? "snow" : t === "desert" ? "desert" : t === "sea" ? "sea" : "grass";
  return DQ_BIOME[fight.area];
}

/** Builds the three stage layers once per battle. The plate image is swappable: art/plates/<biome>.jpg. */
function dqStage(fight) {
  var stg = $("bstage"); if (!stg) return;
  var bio = dqBiome(fight);
  stg.querySelectorAll(".dqbg,.dqatmo").forEach(function (x) { x.remove(); });
  stg.dataset.biome = bio;
  var bg = el("div", "dqbg"), img = el("div", "dqplate"), blur = el("div", "dqplate blur");
  var wide = matchMedia("(min-aspect-ratio:1/1)").matches; // v0.31e: wide paintings for landscape
  img.style.backgroundImage = blur.style.backgroundImage = "url(art/" + (wide ? "wide" : "plates") + "/" + bio + ".jpg)";
  bg.append(img, blur);
  var at = el("div", "dqatmo " + bio);
  var kind = {snow: "snow", boss_lair: "ember", spirit_journey: "wisp", desert: "dust", sea: "spray"}[bio] || "firefly";
  for (var i = 0; i < 16; i++) {
    var p = el("i", "dqp " + kind);
    p.style.left = (Math.random() * 100).toFixed(1) + "%"; p.style.top = (Math.random() * 100).toFixed(1) + "%";
    p.style.animationDelay = (-Math.random() * 9).toFixed(2) + "s"; p.style.animationDuration = (6 + Math.random() * 6).toFixed(2) + "s";
    at.append(p);
  }
  stg.prepend(bg); stg.append(at);
  $("battle").dataset.biome = bio;
}

/** Top-left: ROUND X | Speed: 1x, as plain text you can tap. */
function dqTopline() {
  var t = $("bturn"); if (!t || !B) return;
  t.textContent = "ROUND " + B.round + "  |  Speed: " + (window.FF || 1) + "x";
  if (!t.dataset.dq) { t.dataset.dq = 1; t.onclick = function () { var s = $("bspeed"); if (s) s.click(); dqTopline(); }; }
}

/** Middle-right: a compact status card for each fighter on your side. */
function dqStatus() {
  var box = $("dqstat");
  if (!box) { box = el("div"); box.id = "dqstat"; $("battle").append(box); }
  box.replaceChildren();
  B.party.forEach(function (u) {
    var c = el("div", "dqcard" + (B.now === u && u.side !== "foe" ? " now" : "") + (u.hp <= 0 ? " ko" : ""));
    c.append(el("b", "", u.name));
    var hp = el("div", "dqrow"); hp.append(el("span", "", "HP"), el("em", "", u.hp + "/" + u.mhp)); c.append(hp, bBar("dqbar hp", u.hp, u.mhp));
    if (u.msp) { var mp = el("div", "dqrow"); mp.append(el("span", "", "MP"), el("em", "", u.sp + "/" + u.msp)); c.append(mp, bBar("dqbar mp", u.sp, u.msp)); }
    if (B.now === u && u.side !== "foe" && u.bp != null) { var bp = el("div", "dqbp"); for (var k = 0; k < 6; k++) bp.append(el("i", k < u.bp ? "on" : "")); c.append(bp); }
    c.onclick = function () { if (B.menu === "ally") bAct([u]); };
    box.append(c);
  });
}

/** The enemy strip above the commands: open while choosing a target, or when Enemy Info is on. */
function dqEnemyStrip() {
  var s = $("dqenemy");
  if (!s) { s = el("div"); s.id = "dqenemy"; var c = $("cmds"); c.parentNode.insertBefore(s, c); }
  var show = false; // details now open when you tap a monster
  s.hidden = !show; if (!show) return;
  s.replaceChildren();
  B.foes.forEach(function (f, i) {
    if (f.hp <= 0 || f.sealed) return;
    var r = el("div", "dqfoe"), d = $("foes").children[i];
    r.append(el("b", "", f.name + " Lv" + f.lv));
    r.append(bBar("dqbar hp", f.hp, f.mhp));
    r.append(el("span", "dqsh", "Shield " + (f.broken > 0 ? 0 : f.sh)));
    var wk = el("span", "dqwk"); (f.weak || []).forEach(function (w) { wk.append(f.known[w] ? ico(w, 14) : el("i", "", "?")); }); r.append(wk);
    var it = d && d.querySelector(".intent:not(.off)"); if (it) r.append(el("small", "dqint", "Next: " + it.textContent));
    r.onclick = function () { if (B.menu === "target" && f.hp > 0) bAct(B.pick.to === "all" ? bAlive(B.foes) : [f]); };
    s.append(r);
  });
}

/** Commands: a 2-column list with a gold cursor that follows your finger; Enemy Info toggle at the end. */
function dqCmds() {
  var c = $("cmds"); if (!c) return;
  var bs = [].slice.call(c.querySelectorAll(":scope > button:not(.limit):not(.wide)"));
  if (!bs.length) return;
  var mark = function (b) { bs.forEach(function (x) { x.classList.toggle("sel", x === b); }); };
  bs.forEach(function (b) { b.addEventListener("pointerenter", function () { mark(b); }); b.addEventListener("focus", function () { mark(b); }); });
  mark(bs.filter(function (b) { return !b.disabled; })[0] || bs[0]);
  if (false) {
    var ib = btn(DQ.info ? "Enemy info: on" : "Enemy info", function () { DQ.info = !DQ.info; try { localStorage.setItem("wmt.einfo", DQ.info ? "1" : "0"); } catch (e) {} bdraw(); });
    ib.className = "dqinfo wide"; c.append(ib);
  }
}

/** A bouncing arrow over every monster you can pick while targeting. */
function dqArrows() {
  [].forEach.call($("foes").children, function (d, i) {
    var f = B.foes[i]; if (!f) return;
    var a = d.querySelector(".dqarrow"); if (!a) { a = el("i", "dqarrow"); d.append(a); }
    a.hidden = !(B.menu === "target" && f.hp > 0 && !f.sealed);
  });
}

var _bdrawDQ = bdraw;
bdraw = function () {
  _bdrawDQ.apply(this, arguments);
  if (!B) return; // v0.31b: portrait and landscape both
  try { dqTopline(); dqEnemyStrip(); dqArrows(); dqCmds(); dqDepth(); } catch (e) { console.warn("dq", e); }
};
var _battleStartDQ = battleStart;
battleStart = function (fight) {
  var r = _battleStartDQ.apply(this, arguments);
  try { document.body.classList.add("dqb"); dqStage(fight); bdraw(); } catch (e) { console.warn("dq", e); }
  return r;
};
// Run sits at the top right as plain text (the menu does not repeat it)

// ---------- overworld: one status strip under the top bar ----------
setInterval(function () {
  if (!document.body.classList.contains("adventure")) return;
  var g = $("groundtag"), w = $("wxtag"); if (!g && !w) return;
  var s = $("hudstrip"); if (!s) { s = el("div"); s.id = "hudstrip"; document.body.append(s); }
  var txt = [g && g.textContent, w && w.textContent].filter(Boolean).join("   ·   ").replace(/\s*·\s*no effect/i, ""); // nothing to say about calm weather
  if (s.textContent !== txt) s.textContent = txt;
  var h = $("ghud"); if (h && !h.hidden) { var r = h.getBoundingClientRect(); s.style.top = Math.round(r.bottom + 6) + "px"; }
}, 500);

// ---------- impact juice: hit-stop, white flash, shake and sparkles on criticals, shatters and shield breaks ----------
function dqImpact(u) {
  try {
    var e = typeof spriteOf === "function" && spriteOf(u), r = e && e.getBoundingClientRect();
    var fl = el("div", "dqflash"); document.body.append(fl); setTimeout(function () { fl.remove(); }, 160);
    var bt = $("battle"); bt.classList.remove("dqshake"); void bt.offsetWidth; bt.classList.add("dqshake");
    // hit-stop: freeze sprite animations for a moment
    bt.style.setProperty("animation-play-state", "paused");
    [].forEach.call(bt.querySelectorAll("canvas"), function (c) { c.style.animationPlayState = "paused"; });
    setTimeout(function () { [].forEach.call(bt.querySelectorAll("canvas"), function (c) { c.style.animationPlayState = ""; }); }, 75);
    if (r) for (var i = 0; i < 10; i++) {
      var s = el("i", "dqspark"), a = Math.random() * 6.283, d = 30 + Math.random() * 40;
      s.style.left = (r.left + r.width / 2) + "px"; s.style.top = (r.top + r.height / 2) + "px";
      s.style.setProperty("--dx", Math.cos(a) * d + "px"); s.style.setProperty("--dy", Math.sin(a) * d + "px");
      document.body.append(s); (function (s) { setTimeout(function () { s.remove(); }, 520); })(s);
    }
  } catch (x) {}
}
// floating numbers: the party cards are gone, so numbers float over the fighters themselves
floatTxt = function (u, s, color) {
  if (!B) return;
  var at = u.side === "foe" ? $("foes").children[B.foes.indexOf(u)] : $("heroes").children[B.party.length - 1 - B.party.indexOf(u)];
  if (!at) return;
  var d = el("div", "dmg tag", s); if (color) d.style.color = color; at.append(d);
  setTimeout(function () { d.remove(); }, 1100);
  if (/Critical|Shatter/i.test(s)) dqImpact(u);
};
var _shatterDQ = shatter;
shatter = function (t) { var r = _shatterDQ.apply(this, arguments); dqImpact(t); return r; };

// ---------- cut-in banners ----------
function dqCut(title, sub) {
  var c = el("div", "dqcut"); c.append(document.createTextNode(title)); if (sub) c.append(el("small", "", sub));
  document.body.append(c); setTimeout(function () { c.remove(); }, 1250);
}
var _useDuoDQ = useDuo;
useDuo = function (ally) { try { var t = rec(ally).duo; dqCut(t && t.name || "Duo Tech", "DUO TECH"); } catch (e) {} return _useDuoDQ.apply(this, arguments); };
// entering a landmark on the overworld: the nearest town name, once per place
DQ.lastPlace = "";
setInterval(function () {
  if (!document.body.classList.contains("adventure") || !window.map || !map.townsNear) return;
  try {
    var o = worldOrigin(); if (!o) return;
    var t = (map.townsNear() || []).filter(function (p) { return (p.cls === "city" || p.cls === "town") && p.name && metresApart(o, p) < 1500; })
      .sort(function (a, b) { return metresApart(o, a) - metresApart(o, b); })[0]; if (!t) return;
    if (t.name !== DQ.lastPlace) { DQ.lastPlace = t.name; dqCut(t.name, "NOW ENTERING"); }
  } catch (e) {}
}, 4000);

/** Formation: monsters stand in one shallow arc across the field, the middle ones farther back (higher, smaller),
    the ones at the sides a step closer (lower, bigger), like a Dragon Quest battle line. */
// the five marked spots (x in % of the width, feet in % of the screen height): middle farthest, sides nearest
var DQ_SPOTS = [{x: 12, y: .396, s: .95}, {x: 31, y: .366, s: .86}, {x: 50, y: .336, s: .78}, {x: 69, y: .366, s: .86}, {x: 88, y: .396, s: .95}]; // a straight, symmetrical V
var DQ_PICK = {1: [2], 2: [1, 3], 3: [1, 2, 3], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4]};
function dqDepth() {
  var fz = $("foes"), fs = [].slice.call(fz.children); if (!fs.length) return;
  var Hs = $("battle").clientHeight, top = fz.getBoundingClientRect().top - $("battle").getBoundingClientRect().top, n = fs.length;
  var pick = DQ_PICK[n];
  fz.classList.add("arc");
  fs.forEach(function (d, i) {
    var sp = pick ? DQ_SPOTS[pick[i]] : {x: 8 + i * 84 / Math.max(1, n - 1), y: .37, s: .8};
    var em = d.querySelector(".em"), feet = em ? em.offsetTop + em.offsetHeight : d.offsetHeight * .55;
    var foot = Hs * sp.y - top;
    d.style.left = sp.x + "%"; d.style.top = Math.round(foot - feet * sp.s) + "px";
    d.style.scale = sp.s; d.style.zIndex = Math.round(foot);
    d.classList.remove("far", "near");
  });
}

/** Tap a monster (when not picking a target) to see what it is: HP, shields, weaknesses and its next move. */
function dqFoeCard(f, i) {
  var old = document.querySelector(".dexcard"); if (old) old.remove();
  var box = el("div", "dexcard"), inner = el("div", "gcard dqfoecard");
  var cv = window.monsterCard ? monsterCard(f.id, f.v, 120) : monsterCanvas(f.id, f.v); cv.style.margin = "0 auto 6px"; if (!window.monsterCard) cv.style.cssText += ";width:72px;height:72px;image-rendering:pixelated;display:block"; inner.append(cv); if (f.shiny) shinyIt(cv._art || cv, true);
  inner.append(cv, el("h3", "", f.name + " · Lv " + f.lv)); // the picture was made but never shown (fixed in v0.45)
  var hp = el("p", "", "HP " + Math.max(0, f.hp) + " / " + f.mhp); inner.append(hp, bBar("dqbar hp", f.hp, f.mhp));
  inner.append(el("p", "", "Shields: " + (f.broken > 0 ? "broken" : f.sh)));
  var tw = typeof twiceText === "function" ? twiceText(f) : ""; if (tw) inner.append(el("p", "", "Speed: " + tw)); // v0.45
  var wk = el("p", "dqwkrow", "Weak to: ");
  (f.weak || []).forEach(function (w) { if (f.known[w]) wk.append(ico(w, 18)); else wk.append(el("b", "", " ? ")); });
  inner.append(wk);
  var d = $("foes").children[i], it = d && d.querySelector(".intent:not(.off)");
  if (it && it.textContent) inner.append(el("p", "", "Next: " + it.textContent));
  var c = btn("Close", function () { box.remove(); }); c.className = "plain"; inner.append(c);
  box.append(inner); box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box);
}
var _bdrawFoeTap = bdraw;
bdraw = function () {
  _bdrawFoeTap.apply(this, arguments);
  if (!B) return;
  [].forEach.call($("foes").children, function (d, i) {
    if (d.dataset.tap) return; d.dataset.tap = 1;
    d.addEventListener("click", function () { var f = B && B.foes[i]; if (f && B.menu !== "target" && f.hp > 0) dqFoeCard(f, i); });
  });
};

/** The backdrop ends just above the message line, so its ground meets the menu and monsters stand on it. */
function dqFit() {
  var bg = document.querySelector("#bstage .dqbg"), lg = $("blog"), st = $("bstage"); if (!bg || !lg || !st) return;
  var bottom = st.getBoundingClientRect().bottom - lg.getBoundingClientRect().top + 4;
  if (bottom > 0 && Math.abs((parseFloat(bg.style.bottom) || 0) - bottom) > 2) bg.style.bottom = Math.round(bottom) + "px";
}
var _bdrawFit = bdraw;
bdraw = function () { _bdrawFit.apply(this, arguments); try { if (B && document.body.classList.contains("dqb")) dqFit(); } catch (e) {} };

// ---------- Limit: a gauge up to 200%, fed by spending BP; ultimates and duos live inside Skills ----------
var LIM_MAX = 200, LIM_PER_BP = 10;
addLimit = function (u, n) {
  if (!u || u.side === "foe" || u.mon || u.hp <= 0) return;
  u.lim = Math.min(LIM_MAX, (u.lim || 0) + n * (hasPassive("inspire") ? 1.5 : 1));
};
var _limDo = doAction;
doAction = function (u, x, targets, boost) {
  var r = _limDo.apply(this, arguments);
  if (boost > 0 && u && u.side !== "foe") addLimit(u, boost * LIM_PER_BP); // every BP poured in fills the gauge, recruits too
  return r;
};
function limAllies(u) { return B.party.filter(function (p) { return p !== u && p.rid && p.hp > 0 && rec(p) && rec(p).duo; }); }
/** The Limit button sits on the right of the BP row in Skills; it glows once something can be used. */
function limitButton(c, u) {
  var row = c.querySelector(":scope > .boost"); if (!row) return;
  var pct = Math.floor(u.lim || 0), LM = JOB_LIMIT[u.job];
  var ready = (LM && pct >= 100) || limAllies(u).some(function (a) { return pct >= 50 && a.lim >= 50; });
  var b = btn("", function () { B.menu = "limit"; bdraw(); }); b.className = "limbtn" + (ready ? " ready" : "");
  b.append(icoText("star", "Limit " + pct + "%")); row.append(b);
}
var _limCmds = cmds;
cmds = function () {
  _limCmds();
  var c = $("cmds"), u = B && B.now;
  if (!ctlUnit(u) || B.over) return;
  if (B.menu === "main") [].forEach.call(c.querySelectorAll(":scope > button.limit"), function (b) { b.remove(); });
  if (B.menu === "skills") limitButton(c, u);
  if (B.menu !== "limit") return;
  c.replaceChildren(); c.dataset.menu = "limit";
  var pct = Math.floor(u.lim || 0), opts = 0;
  var head = el("div", "boost"); head.append(el("b", "", "LIMIT"), el("span", "limpct", pct + "% / " + LIM_MAX + "%")); c.append(head);
  var opt = function (ico, name, cost, ok, fn, tip) {
    var lab = icoText(ico, name); lab.append(el("small", "spc", cost));
    var b = btn("", function () { if (!ok) return toast("Not enough Limit"); fn(); }); b.append(lab);
    b.className = "limopt" + (ok ? " ready" : " nosp"); c.append(b); opts++;
    if (tip && typeof holdTip === "function") holdTip(b, tip);
  };
  var LM = JOB_LIMIT[u.job];
  if (LM) opt("star", LM.name, "100%", pct >= 100, useLimit, function () { return Object.assign({sp: 0, limitTip: true}, LM); });
  limAllies(u).slice(0, 3).forEach(function (a) {
    var dt = rec(a).duo, ok = pct >= 50 && a.lim >= 50;
    opt("friends", dt.name, "50% each", ok, function () { useDuo(a); }, function () { return Object.assign({sp: 0}, dt, {name: dt.name + " (with " + a.name + ")"}); });
  });
  for (; opts < 4; opts++) c.append(el("span", "skgap"));
  var bk = btn("Back", function () { B.menu = "skills"; bdraw(); }); bk.className = "wide"; c.append(bk);
};
/** Top right, under Run: the field effects in play (today's weather), buffs in green and debuffs in red. */
var _limTop = dqTopline;
dqTopline = function () {
  _limTop();
  var b = $("battle"); if (!b || !B) return;
  var box = $("dqenv"); if (!box) { box = el("div"); box.id = "dqenv"; b.append(box); }
  box.replaceChildren();
  var f = window.WX && window.WX_FX && WX_FX[WX.kind]; if (!f) return;
  box.append(el("b", "", f.name.toUpperCase() + (WX.temp != null ? " " + Math.round(WX.temp) + "°" : "")));
  var pc = function (k) { return Math.round(Math.abs(k - 1) * 100) + "%"; }, cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  var sv0 = window.WX_SEV && WX.sev && WX_SEV[WX.sev], all = Object.assign({}, f.el || {}); // v0.53: base and severe weather merged, one chip per element
  if (sv0) Object.keys(sv0.el).forEach(function (t) { all[t] = (all[t] || 1) * sv0.el[t]; });
  Object.keys(all).forEach(function (t) { var k = all[t]; box.append(el("span", k >= 1 ? "up" : "down", cap(t) + (k >= 1 ? " +" : " −") + pc(k))); });
  if (f.dodge) box.append(el("span", "up", "Dodge +" + Math.round(f.dodge * 100) + "%"));
  if (WX.kind === "clear") box.append(el("span", "up", (WX.day ? "Light" : "Dark") + " +15%"));
  var sv = window.WX_SEV && WX.sev && WX_SEV[WX.sev]; // v0.53: severe weather adds its own effects
  if (sv) box.firstChild.textContent = wxSevName().toUpperCase() + (WX.temp != null ? " " + Math.round(WX.temp) + "°" : "");
};
