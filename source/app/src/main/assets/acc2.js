/* v0.37: trinket effects in battle (worn by the hero), day and night in every fight, and evolution waits for card level. */
function accFx() {
  var h = G.st && G.st.hero, shop = gcat().shop, out = [];
  if (!h) return out;
  [h.acc, h.acc2].forEach(function (id) { var it = id && shop[id]; if (it && it.fx) out.push(it.fx); });
  return out;
}
function hasFx(u, fx) { return !!(u && u.fx && u.fx.indexOf(fx) >= 0); }
var _battleStartAcc = battleStart;
battleStart = function (fight) {
  _battleStartAcc.apply(this, arguments);
  if (!B) return;
  var hero = B.party[0]; hero.fx = accFx();
  if (hasFx(hero, "guard")) { hero.buff.def = [1.3, 3]; }
  if (hasFx(hero, "bp")) hero.bp = Math.min(6, (hero.bp || 0) + 1);
  if (hasFx(hero, "first")) hero.ambush = true;
};
var _nextRoundAcc = nextRound;
nextRound = function () {
  if (B && !B.planning) {
    var hero = B.party[0];
    if (hero && hero.hp > 0 && hero.fx && hero.fx.length) {
      if (hasFx(hero, "regen")) { var n = Math.max(1, Math.round(hero.mhp * .04)); hero.hp = Math.min(hero.mhp, hero.hp + n); floatNum(hero, n, "heal"); }
      if (hasFx(hero, "spregen")) hero.sp = Math.min(hero.msp, hero.sp + Math.max(1, Math.round(hero.msp * .05)));
    }
  }
  return _nextRoundAcc.apply(this, arguments);
};
function isNightNow() { var hr = new Date().getHours(); return hr >= 19 || hr < 5; }
var _hurtAcc = hurt;
hurt = function (src, t, d, o) {
  o = o || {};
  if (!B || !t || t.hp <= 0 || o.noreact) return _hurtAcc.apply(this, arguments);
  var types = o.types || [], has = function (x) { return types.indexOf(x) >= 0; };
  // trinkets
  if (src && src.fx) {
    src.fx.forEach(function (f) { if (f.indexOf("boost:") === 0 && has(f.slice(6))) d *= 1.2; });
    if (hasFx(src, "crit") && o.phys && Math.random() < .1) { d *= 1.8; floatTxt(t, "Critical!", "#ffd23f"); }
  }
  if (t.fx) t.fx.forEach(function (f) { if (f.indexOf("resist:") === 0 && has(f.slice(7))) d *= .7; });
  // day and night: dark grows at night, light by day (a clear sky already does this through the weather)
  if (!(window.WX && WX.kind === "clear")) { if (isNightNow() && has("dark")) d *= 1.15; else if (!isNightNow() && has("light")) d *= 1.1; }
  if (isNightNow() && src && src.side === "foe" && (monShape(src.id) === "ghost" || (gcat().monsters[src.id] || {}).night)) d *= 1.15;
  var dealt = _hurtAcc.call(this, src, t, d, o);
  if (dealt > 0 && src && src.hp > 0) {
    if (hasFx(src, "lifesteal")) { var g = Math.max(1, Math.round(dealt * .1)); src.hp = Math.min(src.mhp, src.hp + g); }
    if (hasFx(t, "thorns") && o.phys && src.side !== t.side) { var th = Math.max(1, Math.round(dealt * .15)); _hurtAcc(t, src, th, {noreact: true, types: ["bonk"]}); }
  }
  return dealt;
};
// ---------- ride your grown pet ----------
var _heroTabAcc2 = heroTab;
heroTab = function (b, st) {
  _heroTabAcc2.apply(this, arguments);
  try {
    var pet = st.pet, h2 = [].filter.call(b.querySelectorAll("h2"), function (x) { return x.textContent === "Mount"; })[0];
    if (!pet || !h2) return;
    var m = gcat().monsters[pet.id] || {}, ok = (pet.evo || 0) >= 1 && (pet.lv || 1) >= 30;
    var kind = /sea|water/.test(m.area || "") ? "swims like a Sea Turtle" : (m.tier || 1) >= 4 ? "flies like a Griffin" : "runs like a Dire Wolf";
    var cv = monsterCanvas(pet.id, pet.v || 0); cv.style.cssText = "width:32px;height:32px;image-rendering:pixelated";
    var row = gearRow(cv, "Ride " + (m.name || "your pet"), ok ? "Your pet carries you: it " + kind : "When your pet is level 30 and evolved once, it can carry you (now level " + (pet.lv || 1) + ")",
      st.hero.petRide === pet.id ? "Riding" : "Ride", function () { var r = gcall("mount", {id: "pet"}); if (!r.error) { toast((m.name || "Your pet") + " carries you now"); gameDraw(); } }, !ok);
    var n = h2.nextElementSibling; while (n && n.tagName !== "H2") n = n.nextElementSibling;
    if (n) n.before(row); else b.append(row);
  } catch (e) {}
};

// ---------- the welcome gift: two trinkets ----------
setInterval(function () {
  var h = G.st && G.st.hero, got = h && h.welcomeNew;
  if (!got || !got.length || h.packNew || document.querySelector(".dexcard.pack, .dexcard.welcome") || (window.B && B && !$("battle").hidden) || !$("game") || $("game").hidden) return;
  var shop = gcat().shop, box = el("div", "dexcard welcome"), inner = el("div", "gcard"), g = el("div", "drew");
  inner.append(el("h3", "", "Welcome gift"), el("p", "", "Two trinkets to start you off. Wear them in the Hero tab, under Gear → Trinkets."));
  got.forEach(function (id) { var it = shop[id]; if (!it) return; var d = el("div"); d.append(gearIco(id, itemIcon(id), 32), el("span", "", it.name), el("small", "", it.d || "")); g.append(d); });
  inner.append(g);
  var wear = btn("Wear them", function () { box.remove(); got.forEach(function (id) { gcall("equip", {id: id}); }); gcall("welcomeseen"); toast("Trinkets on!"); gameDraw(); });
  wear.className = "gbig"; inner.append(wear);
  var later = btn("Later", function () { box.remove(); gcall("welcomeseen"); gameDraw(); }); later.className = "plain"; inner.append(later);
  box.append(inner); document.body.append(box);
}, 3000);
