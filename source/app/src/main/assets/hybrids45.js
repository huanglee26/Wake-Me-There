/* v0.45: the 190 hybrids in battle.
 * Skills: each hybrid skill (two per hybrid, plus the Legend ultimate) comes from the catalog with a list of steps (x.a) that hyRun plays.
 * Passives: the signature and the three passives of the bound hybrid (HY_P, from hybrids-data.js) become hooks while the class tree is in battle.
 * Hooks that need systems the game does not have yet (Chimes, Faith, terrain, saved places...) stay shown in the tree but do nothing. */

// ---------- the clock, the moon and the road ----------
function hyMoon() { // 0 at new moon, 1 at full moon
  var f = (((Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % 29.530588) / 29.530588; if (f < 0) f += 1;
  return 1 - Math.abs(f - .5) * 2;
}
function hyKm() { try { return Math.min(10, (G.st.stepsToday || 0) * .75 / 1000 * (1 + hyWalkX())); } catch (e) { return 0; } }
function hyWalkX() { try { return Math.min(1, hyHooks().filter(function (h) { return h.t === "walkx"; }).reduce(function (n, h) { return n + (h.v || .1); }, 0)); } catch (e) { return 0; } }
/** Real life where the battle is (real45.js), worked out once a battle. */
function hyCtx() { if (B && B.hyCtx) return B.hyCtx; try { var c = rlCtx(typeof worldOrigin === "function" ? worldOrigin() : null); if (B) B.hyCtx = c; return c; } catch (e) { return {ground: {}, meta: {}}; } }
function hyW(w, u) {
  if (!w) return true;
  try {
    if (w === "night") return ctNight();
    if (w === "r1") return !B || (B.round || 1) <= 1;
    if (w === "guard") return !!(u && u.guard);
    if (w === "low") return !!(u && u.hp < u.mhp / 2);
    if (w === "rain") return !!(window.WX && /rain|storm/.test(WX.kind || ""));
    if (w === "streak") return ((G.st.hero || {}).streak || 0) >= 2;
    if (w === "walk") return (G.st.stepsToday || 0) >= 1300;
    if (w === "km") return hyKm() >= 1;
    if (w === "pet") return !!(B && bAlive(B.party).some(function (p) { return p.pet || p.mon; }));
    if (w === "full") return hyMoon() > .86;
    if (w === "new") return hyMoon() < .14;
    var c = hyCtx(), g = c.ground || {};
    if (w === "newplace") return !!c.newplace;
    if (w === "revisit") return !!c.revisit;
    if (w === "saved") return !!c.saved;
    if (w === "still1") return c.still >= 1;
    if (w === "still2") return c.still >= 2;
    if (w === "still6") return c.still >= 6;
    if (w === "trip") return !!c.trip;
    if (w === "storm") return !!c.storm;
    if (w === "solstice") return !!c.solstice;
    if (w === "weather") return !!c.weather;
    if (w === "vow") return !!(B && B.hyVow);
    if (w === "forestsand") return !!(g.forest || g.sand);
    if (/^(forest|sand|high|rock|holy|water|town)$/.test(w)) return !!g[w] || (w === "holy" && c.saved && hyHooks().some(function (h) { return h.t === "stat" && h.w === "saved" && h.k === "spd"; }));
    if (w === "terrain") return Object.keys(g).length > 0;
  } catch (e) {}
  return false; // "never": a system that is not in the game yet
}

// ---------- which hybrid is bound, and which of its passives are allocated ----------
function hyActive() {
  try { if (!ctLive()) return null; var sm = ctSave().sum, h = sm.hy; if (h && HY_P[h.k]) return h; return (sm.hyo || []).length ? {k: "", p: [], sig: false, sig2: false} : null; } catch (e) { return null; } // other hybrids' passives work without a bound one
}
/** Every live hook of the bound hybrid: the signature (stronger with Signature II) and the allocated passives. */
/** v0.45: a recruit's hybrid passives, from its two path lines: 4, 8 and 12 points open the 3 passives; the leading line works fully,
 *  the other at 75%; the signature comes when the recruit ascends into the leading hybrid. */
function hyRecruitSet(a) {
  var b = a && a.branch; if (!b || !b.pa) return null; var out = [];
  [["a", b.pa, b.a], ["b", b.pb, b.b]].forEach(function (q) {
    var k = "hy_" + String(q[1]).replace("|", "_").toLowerCase(); if (!HY_P[k]) return;
    var p = []; if (q[2] >= 4) p.push(0); if (q[2] >= 8) p.push(1); if (q[2] >= 12) p.push(2);
    var lead = b.lead === q[0], sig = !!(a.asc && lead); if (!p.length && !sig) return;
    out.push({k: k, p: p, sig: sig, m: lead || !b.lead ? 1 : CT_PART});
  });
  return out.length ? out : null;
}
function hyRecHooks(u) {
  if (!u.hyR) return []; if (u.hyRHooks) return u.hyRHooks; var out = [];
  u.hyR.forEach(function (h) { var P = HY_P[h.k] || {sig: [], p: []};
    if (h.sig) P.sig.forEach(function (x) { if (x.t !== "note") out.push(x); });
    h.p.forEach(function (i) { (P.p[i] || []).forEach(function (x) { if (x.t !== "note") out.push(h.m < 1 ? ctPartHook(x) : x); }); }); });
  return (u.hyRHooks = out);
}
/** Hero, or a recruit with hybrid passives. */
function hyUnit(u) { return ctHero(u) || !!(u && u.hyR); }
function hyOn(u) { return !!(u && B && (u.hyR ? true : ctHero(u) && hyActive())); }
function hyRecs() { return B ? B.party.filter(function (p) { return p.hyR && p.hp > 0; }) : []; }
function hyHooks(u) {
  if (u && u.recruit) return hyRecHooks(u);
  var h = hyActive(); if (!h) return [];
  var hkey = h.k + h.p.join("") + h.sig + h.sig2 + JSON.stringify((ctSave().sum || {}).hyo || []);
  if (B && B.hyHooks && B.hyHooksFor === hkey) return B.hyHooks;
  var P = HY_P[h.k] || {sig: [], p: []}, out = [];
  if (h.sig) P.sig.forEach(function (x) { if (x.t !== "note") out.push(h.sig2 && x.v ? Object.assign({}, x, {v: x.v * 1.5}) : x); });
  h.p.forEach(function (i) { (P.p[i] || []).forEach(function (x) { if (x.t !== "note") out.push(x); }); });
  try { (ctSave().sum.hyo || []).forEach(function (o) { var Q = HY_P[o.k]; if (Q) o.p.forEach(function (i) { (Q.p[i] || []).forEach(function (x) { if (x.t !== "note") out.push(ctPartHook(x)); }); }); }); } catch (e) {} // other hybrids' passives stay on, at 75%
  if (B) { B.hyHooks = out; B.hyHooksFor = hkey; }
  return out;
}
/** The element of today's real weather: rain and storms carry thunder, snow ice, fog dark, a clear sky light, wind elsewhere. */
function hyWxEl() { var k = (window.WX && WX.kind) || ""; return /storm|rain/.test(k) ? "thunder" : k === "snow" ? "ice" : k === "fog" ? "dark" : k === "clear" ? (ctNight() ? "dark" : "light") : "wind"; }
function hyOf(t, u) { return hyHooks(u).filter(function (x) { return x.t === t && x.w !== "never" && hyW(x.w, u); }); }
/** A hook's value: some grow per hour still, per new place this week, per km, per Chime, per town, per streak day or per round (up to a cap). */
function hyVal(h) {
  if (!h.per) return h.v || 0;
  var c = hyCtx(), n = 0;
  try {
    n = h.per === "still" ? Math.floor(c.still) : h.per === "newweek" ? c.newweek : h.per === "km" ? Math.floor(hyKm()) : h.per === "chime" ? (c.meta.chimes || 0)
      : h.per === "towns" ? c.towns : h.per === "streak" ? ((G.st.hero || {}).streak || 0) : h.per === "round" ? Math.max(0, ((B && B.round) || 1) - 1) : h.per === "kills" ? ((B && B.hyKills) || 0) : 0;
  } catch (e) {}
  return Math.min(h.cap || (h.v || 0) * 6, (h.v || 0) * n);
}
function hySum(t, u, f) { return hyOf(t, u).filter(f || function () { return true; }).reduce(function (n, x) { return n + hyVal(x); }, 0); }
function hyHas(t, u) { return hyOf(t, u).length > 0; }
function hyPets() { return B ? bAlive(B.party).filter(function (p) { return p.pet || p.mon; }) : []; }

// ---------- running a hybrid skill ----------
var HY_ELS = ["fire", "ice", "thunder", "wind", "light", "dark"];
function hyCond(u, x, t) {
  var c = x.cond || {}, m = 1;
  if (c.moon) m += c.moon * hyMoon();
  if (c.km) m += c.km * Math.min(6, hyKm());
  if (c.night && ctNight()) m += c.night;
  if (c.streak && hyW("streak")) m += c.streak;
  if (c.wait && B) m += c.wait * Math.min(3, (B.round || 1) - 1);
  if (c.still) { try { m += c.still * Math.min(6, hyCtx().still || 0) / 6; } catch (e) {} } // v0.45 Wave 2: stronger the longer you stayed still
  if (c.flat) m += c.flat * .5;
  var rc = hyCtx(), g = rc.ground || {};
  if (c.newplace && rc.newplace) m += c.newplace;
  if (c.newweek) m += Math.min(.3, c.newweek * (rc.newweek || 0));
  if (c.saved && rc.saved) m += c.saved;
  if (c.rain && rc.rain) m += c.rain;
  if (c.towns) m += Math.min(.3, c.towns * (rc.towns || 0));
  if ((c.holy && (g.holy || rc.saved)) || (c.rock && (g.rock || g.high)) || (c.forestsand && (g.forest || g.sand)) || (c.terrain && Object.keys(g).length)) m += .1;
  if (c.vs && t && t.id && c.vs === "undead" && typeof monShape === "function" && monShape(t.id) === "ghost") m *= 2;
  return m;
}
function hyTypes(u, s, t) {
  var ty = s.ty;
  if (ty === "weapon" || !ty || !ty.length) return hitTypes(u, {kind: "attack"}).slice(0, 1);
  if (ty === "best" || ty[0] === "best") { var w = (t && t.weak || []).filter(function (e) { return HY_ELS.indexOf(e) >= 0; }); return [w[0] || (u.welem || "light")]; }
  if (/^rnd(\d)$/.test(ty[0])) { var n = +ty[0].slice(3), out = []; while (out.length < n) { var e = HY_ELS[Math.floor(Math.random() * 6)]; if (out.indexOf(e) < 0) out.push(e); } return out; }
  return ty;
}
function hyFoes(s, targets, last) {
  var foes = bAlive(B.foes); if (!foes.length) return [];
  var t0 = targets && targets[0] && targets[0].side === "foe" && targets[0].hp > 0 ? targets[0] : foes[0];
  if (s.to === "same") return last && last.hp > 0 ? [last] : [t0];
  if (s.to === "all") return foes;
  if (s.to === "two") return [t0].concat(foes.filter(function (f) { return f !== t0; }).slice(0, 1));
  if (s.to === "rnd") { var r = []; for (var i = 0; i < (s.hits || 1); i++) r.push(foes[Math.floor(Math.random() * foes.length)]); return r; }
  if (s.marked) { var mk = foes.filter(function (f) { return f.hyMark; })[0]; if (mk) return [mk]; }
  return [t0];
}
function hyAllies(u, s, targets) {
  var party = bAlive(B.party);
  if (s.to === "self") return [u];
  if (s.to === "pets") return (s.revive ? B.party : party).filter(function (p) { return p.pet || p.mon; });
  if (s.to === "ally") { var a = targets && targets[0] && targets[0].side !== "foe" ? targets[0] : party.slice().sort(function (p, q) { return p.hp / p.mhp - q.hp / q.mhp; })[0]; return a ? [a] : [u]; }
  return s.revive ? B.party.slice() : party;
}
function hyDmg(u, s, t, mult, x, broke) {
  var types = hyTypes(u, s, t), magic = s.k === "magic", n = types.length;
  var dealtAll = 0;
  for (var h = 0; h < (s.to === "rnd" ? 1 : s.hits || 1) && t.hp > 0; h++) types.forEach(function (ty, k) {
    if (t.hp <= 0) return;
    var a = magic ? bStat(u, "mag") * (u.job === "mage" ? 1.3 : 1) : bStat(u, "atk");
    var dv = magic ? bStat(t, "mdef") : bStat(t, "def"), weak = (t.weak || []).indexOf(ty) >= 0;
    if (s.pierce) dv *= 1 - s.pierce;
    var d = a * s.pow * (n > 1 ? 1.3 / n : 1) * mult * hyCond(u, x, t) * 100 / (100 + dv * 4) * (.9 + Math.random() * .2) * (weak ? 1.5 : 1);
    if (s.crit) { d *= 1.8; floatTxt(t, "Critical!", "#ffd23f"); }
    if (weak) t.known[ty] = true;
    if (typeof hitFx === "function") hitFx(t, ty, (k + h) * 120, u);
    var dealt = hurt(u, t, d, {phys: !magic, magic: magic, types: [ty], weak: weak, hy: 1});
    dealtAll += Math.max(0, dealt || 0);
    if (weak) breakShield(u, t, 1, broke);
    if (s.shred && t.hp > 0) breakShield(u, t, s.shred, broke);
    if (s.splash && dealt > 0) bAlive(B.foes).forEach(function (o) { if (o !== t) hurt(u, o, dealt * s.splash, {types: [ty], magic: magic, phys: !magic, noreact: true}); });
  });
  if (s.drain && dealtAll > 0 && u.hp > 0) { var g = Math.round(dealtAll * s.drain * (1 + hySum("drain", u))); u.hp = Math.min(u.mhp, u.hp + g); floatNum(u, g, "heal"); }
  return dealtAll;
}
function hyHeal(u, t, s, mult, x) {
  var was = t.hp;
  if (t.hp <= 0) { if (!s.revive) return; t.hp = Math.round(t.mhp * (s.full ? 1 : .5)); floatNum(t, t.hp, "heal"); fxOn(t, "ring"); }
  else if (!s.onlysp) {
    var n = s.full ? t.mhp - t.hp : s.pct ? t.mhp * s.pct : bStat(u, "mag") * (s.to === "ally" || s.to === "self" ? 1 : .8) * (x.ult ? 1.3 : 1) * 2.2 * mult + 10;
    n = Math.round(n * hyCond(u, x) * (1 + hySum("heal", u, function (h) { return !h.item; })));
    var over = t.hp + n - t.mhp;
    t.hp = Math.min(t.mhp, t.hp + n); if (n) floatNum(t, Math.min(n, t.mhp - was), "heal"); fxOn(t, "heal");
    if (over > 0 && hyHas("overheal", u)) t.hyBar = Math.min(Math.round(t.mhp * .25), (t.hyBar || 0) + over);
  }
  if (s.sp) t.sp = Math.min(t.msp, t.sp + Math.round(t.msp * s.sp));
  if (s.dispel) cureAll(t);
}
function hyLonger(u) { return hyOf("longer", u).length ? 1 : 0; }
function hyStep(u, s, x, targets, mult, ctx) {
  var foes = function () { return hyFoes(s, targets, ctx.last); };
  switch (s.t) {
    case "dmg":
      var who = [u].concat(s.pets ? hyPets() : []);
      foes().forEach(function (t) { who.forEach(function (w) { if (t.hp > 0) { ctx.dealt += hyDmg(w, s, t, mult * (w === u ? 1 : .7), x, ctx.broke); ctx.last = t; } }); });
      (s.then || []).forEach(function (n) { hyStep(u, n, x, targets, mult, ctx); });
      return;
    case "allatk": bAlive(B.party).forEach(function (p) { var fs = bAlive(B.foes); if (fs.length) hyDmg(p, {k: "hit", ty: "weapon", pow: .8}, fs[Math.floor(Math.random() * fs.length)], 1, x, ctx.broke); }); return;
    case "heal": hyAllies(u, s, targets).forEach(function (t) { hyHeal(u, t, s, mult, x); }); return;
    case "cure": hyAllies(u, s, targets).forEach(function (t) { if (t.hp > 0) { cureAll(t); fxOn(t, "heal"); } }); return;
    case "regen": hyAllies(u, s, targets).forEach(function (t) { t.hyRegen = [s.pct || .08, (s.turns || 3) + hyLonger(u) + (x.w2 === "BA" && ctHero(u) && ctSpOn(u, "Long Song") ? 1 : 0)]; fxOn(t, "heal"); }); floatTxt(u, "Regen", "#7dffa0"); return;
    case "buff":
      if (s.night && !ctNight()) return;
      hyAllies(u, s, targets).forEach(function (t) {
        Object.keys(s.stats).forEach(function (k) {
          var v = s.stats[k], tn = (s.turns || 3) + hyLonger(u) + 1 + (x.w2 === "BA" && ctHero(u) && ctSpOn(u, "Long Song") ? 1 : 0); // Long Song
          if (k === "eva") t.hyEva = [Math.min(.6, (v - 1) * 1.5 + .1), tn];
          else if (k === "crit") t.hyCrit = [v - 1, tn];
          else t.buff[k] = [v, tn];
        });
        fxOn(t, "buff");
      });
      return;
    case "debuff": foes().forEach(function (t) { Object.keys(s.stats).forEach(function (k) { t.buff[k] = [s.stats[k], 3 + hyLonger(u)]; }); floatTxt(t, Object.keys(s.stats).join(" ").toUpperCase() + " down", "#9ab0c8"); }); return;
    case "st":
      var ch = Math.min(1, s.ch * (1 + hySum("stchance", u)));
      foes().forEach(function (t) { s.st.forEach(function (a) {
        var list = a === "rnd" ? ["poison", "slow", "blind", "sleep", "stun", "silence"] : a.split("|");
        addSt(t, list[Math.floor(Math.random() * list.length)], ch);
      }); });
      return;
    case "shred": foes().forEach(function (t) { breakShield(u, t, s.n || 1, ctx.broke); }); return;
    case "mark": foes().forEach(function (t) { t.hyMark = Math.max(t.hyMark || 0, s.v); floatTxt(t, "Marked", "#ff8a3a"); }); return;
    case "finish": foes().forEach(function (t) { if (t.hp > 0 && !t.boss && t.hp < t.mhp * (s.v + hySum("finish", u))) { floatTxt(t, "Finish!", "#ff5a3a"); hurt(u, t, t.hp * 3, {noreact: true, phys: true, types: []}); } }); return;
    case "reveal": foes().forEach(function (t) { (t.weak || []).forEach(function (w) { t.known[w] = true; }); }); floatTxt(u, "Revealed", "#c8b8ff"); return;
    case "push": foes().forEach(function (t) { var i = B.queue.indexOf(t); if (i >= 0) { B.queue.splice(i, 1); B.queue.push(t); } }); return;
    case "stun":
      if (s.once) { if (B.hyStopped) { floatTxt(u, "Time resists", "#c8d0dc"); return; } B.hyStopped = true; } // Stop: once a battle, and sure
      foes().forEach(function (t) { if (addSt(t, "stun", s.once ? (t.boss ? .6 : 1) : t.boss ? .4 : .8)) floatTxt(t, "Turn stolen", "#ffd23f"); }); return;
    case "rain": B.hyRain = B.round + (s.turns || 3); floatTxt(u, "Rain falls", "#7dc8ff"); try { fxOn(u, "frost"); } catch (e) {} return; // v0.45 Wave 2: Water and Thunder +25%
    case "bomb": foes().forEach(function (t) { t.hyBomb = {at: B.round + (s.turns || 2), u: u, s: Object.assign({}, s, {t: "dmg"}), m: mult, x: x}; floatTxt(t, "Time Bomb", "#ffb84a"); }); return;
    case "rewind": hyAllies(u, s, targets).forEach(function (t) { if (t.hp <= 0) return; var lost = Math.max(0, (t.hpMark != null ? t.hpMark : t.mhp) - t.hp), n = Math.min(t.mhp - t.hp, Math.max(Math.round(t.mhp * .1), Math.round(lost * mult))); if (n > 0) { t.hp += n; floatNum(t, n, "heal"); } fxOn(t, "heal"); floatTxt(t, "Rewind", "#c8b8ff"); }); return;
    case "owe": u.hySkip = B.round + 1; floatTxt(u, "Borrowed time", "#c8b8ff"); return;
    case "steal":
      foes().forEach(function (t) {
        if (Math.random() < .6 + (B.stealBoost || 0) + hySum("steal", u)) { var got = 1 + Math.floor(Math.random() * (2 + (t.lv || 1) / 3)); B.stolen += got; floatTxt(u, "+" + got + " Lumens", "#ffd23f"); }
        else floatTxt(t, "Nothing", "#c8d0dc");
      });
      return;
    case "stealbuff": var bf = bAlive(B.foes).filter(function (f) { return Object.keys(f.buff || {}).some(function (k) { return f.buff[k][0] > 1; }); })[0];
      if (bf) { var k = Object.keys(bf.buff).filter(function (k) { return bf.buff[k][0] > 1; })[0], al = hyAllies(u, {to: "ally"}, targets)[0]; al.buff[k] = bf.buff[k]; delete bf.buff[k]; floatTxt(al, k.toUpperCase() + " up", "#7dffa0"); }
      return;
    case "taunt": u.provoke = (s.turns || 2) + 1 + hyLonger(u) + (typeof ctSpOn === "function" && ctHero(u) && ctSpOn(u, "Long Taunt") ? 1 : 0); if (s.cover) u.hyCover = (s.turns || 2) + 1; floatTxt(u, "Provoke", "#ff5a3a"); return;
    case "guard": (s.to === "party" ? bAlive(B.party) : [u]).forEach(function (t) { t.guard = true; fxOn(t, "shield", {size: 100}); }); return;
    case "barrier": hyAllies(u, s, targets).forEach(function (t) { t.hyBar = Math.max(t.hyBar || 0, Math.round(t.mhp * s.pct * hyCond(u, x) * (1 + hySum("heal", u, function (h) { return h.item; })))); fxOn(t, "shield", {size: 100}); }); floatTxt(u, "Barrier", "#8fc7ff"); return;
    case "cut": hyAllies(u, s, targets).forEach(function (t) { t.hyCut = [s.v, (s.turns || 2) + 1]; fxOn(t, "shield", {size: 100}); }); floatTxt(u, s.v >= 1 ? "Immune" : "Damage cut", "#8fc7ff"); return;
    case "extra":
      if (s.to === "party") { var al2 = bAlive(B.party).filter(function (p) { return p !== u; }); al2.forEach(function (p) { var i = B.queue.indexOf(p); if (i > 0) B.queue.splice(i, 1); if (B.queue.indexOf(p) < 0) B.queue.unshift(p); }); floatTxt(u, "Allies up!", "#ffd23f"); return; }
      var w2 = s.to === "ally" ? hyAllies(u, s, targets)[0] : u;
      if (w2.hyExtra === B.round) { floatTxt(w2, "Not twice", "#c8d0dc"); return; }
      w2.hyExtra = B.round; B.queue.unshift(w2); floatTxt(w2, "Extra turn!", "#ffd23f"); return;
    case "repeat":
      var last = B.hyLast; if (!last || last.x.id === x.id || last.x.hy && last.x.ult) { floatTxt(u, "Nothing to repeat", "#c8d0dc"); return; }
      var y = Object.assign({}, last.x, {sp: 0}); if (s.half && y.pow) y.pow *= .5;
      if (y.a) y = Object.assign(y, {a: y.a.map(function (q) { return q.pow && s.half ? Object.assign({}, q, {pow: q.pow * .5}) : q; })});
      setTimeout(function () { if (!B || B.over) return; var tg = y.to === "one" ? bAlive(B.foes).slice(0, 1) : y.to === "ally" ? [u] : y.to === "self" ? [u] : y.to === "all" ? bAlive(B.foes) : bAlive(B.party); doAction(u, y, tg, 0); bdraw(); }, 300);
      return;
    case "reflect": u.hyReflect = (s.turns || 1) + 1; floatTxt(u, "Reflect", "#c8b8ff"); return;
    case "counter": u.hyCounter = s.all ? 3 : 2; floatTxt(u, "Counter", "#ff8a3a"); return;
    case "burst": foes().forEach(function (t) { if (stOf(t).poison) { delete stOf(t).poison; floatTxt(t, "Burst!", "#7dff7a"); hurt(u, t, t.mhp * .07 * s.mul, {noreact: true, types: ["poison"]}); } }); return;
    case "next": (s.to === "party" ? bAlive(B.party) : s.to === "ally" ? hyAllies(u, s, targets) : [u]).forEach(function (t) { t.hyNext = {v: s.v, crit: s.crit, drain: s.drain}; floatTxt(t, "Charged", "#ffd23f"); }); return;
    case "hpcost": u.hp = Math.max(1, u.hp - Math.round(u.mhp * s.v)); return;
    case "seal": B.hySeal = Math.max(B.hySeal || 0, s.v); floatTxt(u, "Seal +" + Math.round(s.v * 100) + "%", "#c8b8ff"); return;
    case "chimes":
      var have = RL.meta.chimes || 0; if (!have) { floatTxt(u, "No Chimes", "#c8d0dc"); return; }
      var n = s.all ? rlSpend("chimes") : rlSpend("chimes", 1);
      if (s.stats) bAlive(B.party).forEach(function (t) { Object.keys(s.stats).forEach(function (k) { t.buff[k] = [1 + (s.stats[k] - 1) * (s.all ? n : 1), 3]; }); fxOn(t, "buff"); });
      if (s.extra) bAlive(B.party).forEach(function (p) { if (p !== u && B.queue.indexOf(p) < 0) B.queue.unshift(p); });
      floatTxt(u, n + " Chime" + (n > 1 ? "s" : ""), "#ffd76a"); return;
    case "meta": if (s.k === "faith") { B.hyFaith = (B.hyFaith || 0) + (s.n || 1); floatTxt(u, "Faith +" + (s.n || 1), "#ffd76a"); } else { RL.meta.chimes = Math.min(10, (RL.meta.chimes || 0) + (s.n || 1)); rlSave(); } return;
    case "loot": var c2 = 2 + Math.floor(Math.random() * 4); B.stolen += c2; floatTxt(u, "+" + c2 + " Lumens", "#ffd23f"); return;
  }
}
function hyRun(u, x, targets, boost) {
  boost = boost || 0;
  if (boost) { u.bp -= boost; u.boosted = true; if (typeof addLimit === "function" && window.LIM_PER_BP) addLimit(u, boost * LIM_PER_BP); }
  if (x.sp && !hyFree(u, x)) u.sp -= x.sp;
  u.hyUsed = true;
  if (x.kind === "magic" && stOf(u).silence) { blog(u.name + " is silenced and cannot cast!"); floatTxt(u, "Silenced"); return; }
  var hit = x.a.some(function (s) { return s.t === "dmg"; });
  anim(u, hit && x.kind === "hit" ? "lunge" : "cast", 500);
  try { var sp = spriteOf(u); if (sp) sprPlay(sp.querySelector("canvas.spr"), hit && x.kind === "hit" ? "attack" : "cast"); } catch (e) {}
  try { if (typeof skillFx === "function") skillFx(u, x, targets && targets[0]); } catch (e) {}
  var ctx = {broke: [], last: null, dealt: 0}, mult = (1 + boost * .7) * (typeof ctPartM === "function" ? ctPartM(x.id) : 1); // an unbound class's skill works at 75%
  x.a.forEach(function (s) { try { hyStep(u, s, x, targets || [], mult, ctx); } catch (e) { if (window.console) console.error("hybrid step", s.t, e); } });
  if (ctx.dealt > 0) hyRally(u);
  if (!(x.a.length === 1 && x.a[0].t === "repeat")) B.hyLast = {u: u, x: x};
  blog(u.name + " uses " + x.name + "!" + (ctx.broke.length ? " · BREAK! " + ctx.broke.join(", ") : ""));
}
/** The share of a skill's SP that the hybrid's passives cut. */
function hyCutSp(x) {
  var u = B && B.party[0]; if (!u || !hyActive()) return 0;
  var types = String(x.type || "");
  return Math.min(.5, hySum("spcost", u, function (h) { return !h.f || (h.f === "magic" && x.kind === "magic") || (h.f === "heal" && x.kind === "heal") || types.indexOf(h.f) >= 0; }));
}
/** The first skill each battle is free with that passive. */
function hyFree(u, x) {
  if (!x.sp || !hyUnit(u) || u.hyFreeUsed || x.kind === "attack" || !hyHas("firstfree", u)) return false;
  u.hyFreeUsed = true; floatTxt(u, "Free cast", "#7dc8ff"); return true;
}
function hyRally(u) { if (!hyUnit(u)) return; var v = hySum("rally", u); if (v) bAlive(B.party).forEach(function (p) { if (p !== u) p.hyNext = p.hyNext || {v: v}; }); }

var _doActionHy = doAction;
doAction = function (u, x, targets, boost) {
  if (!B || !x || u.side === "foe" || x.item) return _doActionHy.apply(this, arguments);
  if (x.hy && x.a) return hyRun(u, x, targets, boost);
  var sp0 = u.sp, free = hyFree(u, x);
  var r = _doActionHy.apply(this, arguments);
  if (free && u.sp < sp0) u.sp = sp0; // the first skill each battle costs no SP
  if (x.id && x.kind !== "attack") B.hyLast = {u: u, x: x};
  // free shots and other "every Nth" procs on basic attacks
  if (hyOn(u) && x.kind === "attack") {
    u.hyAtk = (u.hyAtk || 0) + 1;
    hyOf("proc", u).forEach(function (p) {
      if (u.hyAtk % (p.n || 3)) return;
      var fs = bAlive(B.foes); if (!fs.length) return;
      if (p.heal) { bAlive(B.party).forEach(function (a) { var g = Math.round(a.mhp * .05); a.hp = Math.min(a.mhp, a.hp + g); }); return; }
      if (p.buff) { bAlive(B.party).forEach(function (a) { a.buff.atk = [1.1, 3]; }); floatTxt(u, "Party ATK up", "#ffd23f"); return; }
      setTimeout(function () { if (!B || B.over) return; var f2 = bAlive(B.foes); if (!f2.length) return;
        (p.all ? f2 : [f2[0]]).forEach(function (t) { hyDmg(p.pet && hyPets()[0] || u, {k: "hit", ty: p.pet ? "weapon" : ["gun"], pow: p.all ? .5 : .7}, t, 1, {}, []); });
        floatTxt(u, p.pet ? "Pet strike!" : "Free shot!", "#ffd23f"); bdraw(); }, 380);
    });
  }
  return r;
};

// ---------- passives in battle ----------
var _bStatHy = bStat;
bStat = function (u, k) {
  var v = _bStatHy.apply(this, arguments);
  if (!B || !u || u.side === "foe") return v;
  var m0 = 1;
  try { // v0.45: recruits' hybrid passives: their own stats, and party-wide ones for everyone
    hyRecs().forEach(function (q) { hyRecHooks(q).forEach(function (h) { if (h.t !== "stat" || h.k !== k || h.w === "never" || !hyW(h.w, q)) return; if (q === u || h.party) m0 += h.per ? hyVal(h) : h.v; }); });
  } catch (e) {}
  v *= m0;
  var hk = hyHooks(); if (!hk.length) return v;
  var hero = ctHero(u), pet = u.pet || u.mon, m = 1;
  hk.forEach(function (h) {
    if (h.w === "never" || !hyW(h.w, u)) return;
    if (h.t === "stat" && h.k === k && (h.w || h.each || h.per ? hero || h.party : !hero && h.party)) { // the hero's unconditional ones are in its stats already
      var add = h.per ? hyVal(h) : h.v;
      if (!h.per && h.each && h.w === "km") add = Math.min(h.cap || h.v * 6, h.v * Math.floor(hyKm()));
      else if (!h.per && h.each) add = Math.min(h.cap || h.v * 5, h.v * Math.max(1, B.round || 1));
      m += add;
    }
    if (h.t === "bless" && B.hyBless && k !== "hp" && k !== "sp") m += h.v;
    if (h.t === "petstat" && pet && (h.k === k || h.k === "stats" || (h.k === "hp" && k === "mhp"))) m += h.v;
    if (h.t === "hitdef" && hero && k === "def") m += Math.min(h.cap || .3, (u.hyHits || 0) * h.v);
    if (h.t === "killatk" && hero && k === "atk") m += (B.hyKills || 0) * h.v;
  });
  return v * m;
};
var _hurtHy = hurt;
hurt = function (src, t, d, o) {
  o = o || {};
  if (!B || !t || t.hp <= 0 || o.noreact || !(hyActive() || B.hyRec)) return _hurtHy.apply(this, arguments);
  var types = o.types || [], mine = src && src.side !== "foe", foe = t.side === "foe";
  // hero and allies dealing damage
  if (mine && foe) {
    var hero = hyOn(src);
    if (src.hyNext) { d *= 1 + src.hyNext.v; if (src.hyNext.crit) { d *= 1.8; floatTxt(t, "Critical!", "#ffd23f"); } var nd = src.hyNext.drain; src.hyNext = null; if (nd) o.hyDrainAll = true; }
    if (t.hyMark) d *= 1 + t.hyMark;
    if (hero) {
      hyOf("dmg", src).forEach(function (h) {
        var ok = (!h.el || types.indexOf(h.el) >= 0) && (!h.wpn || types.indexOf(h.wpn) >= 0) && (!h.poison || stOf(t).poison) && (!h.marked || t.hyMark) && (!h.pet || src.pet || src.mon)
          && (!h.first || !src.hyFirstDone) && (!h.vs || (h.vs === "boss" ? t.boss : h.vs === "broken" ? t.broken > 0 : h.vs === "poison" ? stOf(t).poison : true))
          && (!h.wx || types.indexOf(hyWxEl()) >= 0) && (!h.rune || t.mark) && (h.k !== "magic" || o.magic);
        if (ok) d *= 1 + hyVal(h);
      });
      var pr = hySum("pierce", src); if (pr && (o.phys || o.magic)) d *= 1 + pr * .6;
      var crit = hySum("crit", src) + (src.hyCrit && src.hyCrit[1] > 0 ? src.hyCrit[0] : 0);
      if (!src.hyFirstDone && hyHas("firstcrit", src)) crit = 1;
      if (crit && (o.phys || o.magic) && !o.hy && Math.random() < crit) { d *= 1.8 * (1 + hySum("critdmg", src)); floatTxt(t, "Critical!", "#ffd23f"); }
      src.hyFirstDone = true;
    }
  }
  // damage to your side
  if (!foe && src && src.side === "foe") {
    if (t.hyCut && t.hyCut[1] > 0) d *= 1 - Math.min(1, t.hyCut[0]);
    var heroT = ctHero(t);
    if (heroT || t.pet || t.mon) hyOf("taken", B.party[0]).forEach(function (h) { if (heroT || h.pets) d *= 1 + hyVal(h); });
    if (t.hyR) hyOf("taken", t).forEach(function (h) { d *= 1 + hyVal(h); }); // v0.45: a recruit's own hybrid passives
    if (heroT || t.hyR) hyOf("res", t).forEach(function (h) { if (types.indexOf(h.el) >= 0) d *= .6; });
    if (heroT && t.hyEva && t.hyEva[1] > 0 && o.phys && Math.random() < t.hyEva[0]) { floatTxt(t, "Miss"); return 0; }
    if (heroT && o.magic && t.hyReflect > 0) { floatTxt(t, "Reflect", "#c8b8ff"); _hurtHy.call(this, t, src, d * .5, {magic: true, types: types, noreact: true}); return 0; }
    // the hybrid's guard covers an ally
    var hero0 = B.party[0];
    if (!heroT && hero0 && hero0.hp > 0 && t !== hero0 && (hero0.hyCover > 0 || hyHas("cover", hero0) && t.hp < t.mhp / 2)) { floatTxt(hero0, "Cover", "#8fc7ff"); t = hero0; d *= .8; }
    if (t.hyBar > 0) { var ab = Math.min(t.hyBar, d); t.hyBar -= ab; d -= ab; floatTxt(t, "Barrier", "#8fc7ff"); if (d <= 0) return 0; }
    if (hyUnit(t) && d >= t.hp && !t.hyEndured) {
      var en = hyOf("endure", t).filter(function (h) { return !h.refined; })[0];
      if (en) { t.hyEndured = true; d = t.hp - 1; setTimeout(function () { floatTxt(t, "Last stand!", "#ffd23f"); if (en.heal) { t.hp = Math.min(t.mhp, t.hp + Math.round(t.mhp * en.heal)); } }, 200); }
    }
  }
  var dealt = _hurtHy.call(this, src, t, d, o);
  if (!dealt || dealt <= 0) return dealt;
  // after hitting a foe
  if (mine && foe && hyOn(src)) {
    var dr = hySum("drain", src, function (h) { return !h.wpn || types.indexOf(h.wpn) >= 0; }) * (o.hy ? 0 : .5) + (o.hyDrainAll ? 1 : 0);
    if (dr && src.hp > 0) { var g = Math.max(1, Math.round(dealt * dr)); src.hp = Math.min(src.mhp, src.hp + g); }
    if (t.hp > 0 && o.weak) hyOf("shred", src).forEach(function () { breakShield(src, t, 1, []); });
    hyOf("onhit", src).forEach(function (h) { if (t.hp > 0 && (!h.wpn || types.indexOf(h.wpn) >= 0)) { if (h.st) addSt(t, h.st, h.ch); if (h.mark) t.hyMark = Math.max(t.hyMark || 0, h.mark); } });
    hyOf("defdown", src).forEach(function (h) { if (t.hp > 0 && o.phys) { t.hyDD = Math.min(3, (t.hyDD || 0) + 1); t.buff.def = [1 - h.v * t.hyDD, 3]; } });
    hyOf("splash", src).forEach(function (h) { if (o.noreact || (h.f === "gun" && types.indexOf("gun") < 0)) return; bAlive(B.foes).forEach(function (f) { if (f !== t) _hurtHy.call(this, src, f, dealt * h.v, {types: types, noreact: true, phys: o.phys, magic: o.magic}); }); });
    hyOf("lightheal", src).forEach(function (h) { if (types.indexOf("light") < 0) return; var lo = bAlive(B.party).sort(function (a, b) { return a.hp / a.mhp - b.hp / b.mhp; })[0]; if (lo) lo.hp = Math.min(lo.mhp, lo.hp + Math.round(dealt * h.v)); });
    if (t.hp > 0 && !t.boss) { var fin = hySum("finish", src); if (fin && t.hp < t.mhp * fin) { floatTxt(t, "Finish!", "#ff5a3a"); _hurtHy.call(this, src, t, t.hp * 3, {noreact: true, types: []}); } }
    if (t.hp <= 0) { B.hyKills = (B.hyKills || 0) + 1; var ks = hySum("killsp", src); if (ks) src.sp = Math.min(src.msp, src.sp + Math.round(src.msp * ks)); }
  }
  if (!foe && src && src.side === "foe" && hyUnit(t)) {
    t.hyHits = (t.hyHits || 0) + 1;
    if (o.magic) { var sg = hyOf("spgain", t)[0]; if (sg) t.sp = Math.min(t.msp, t.sp + sg.v); }
    if (t.hp > 0 && src.hp > 0) {
      var cnt = hyOf("counter", t).filter(function (h) { return !h.guard || t.guard; }), stc = cnt.filter(function (h) { return h.st; })[0];
      if (stc && Math.random() < stc.v) addSt(src, stc.st, 1);
      var cch = cnt.filter(function (h) { return !h.st; }).reduce(function (n, h) { return n + (h.v || .25); }, 0) + (t.hyCounter > 0 ? 1 : 0);
      if (o.phys && cch && Math.random() < Math.min(1, cch)) {
        var cb = 1 + cnt.reduce(function (n, h) { return n + (h.boost || 0); }, 0);
        setTimeout(function () { if (!B || B.over || src.hp <= 0 || t.hp <= 0) return; floatTxt(t, "Counter!", "#ff8a3a"); anim(t, "lunge", 300); _hurtHy(t, src, bStat(t, "atk") * .9 * cb * 100 / (100 + bStat(src, "def") * 4), {phys: true, types: hitTypes(t, {kind: "attack"}), noreact: true}); bdraw(); }, 260);
      }
    }
  }
  return dealt;
};
// status resistance for the hero
var _addStHy = addSt;
addSt = function (u, s, ch, turns) {
  if (B && u && hyOn(u)) { var r = hySum("stres", u); if (r) ch = (ch == null ? 1 : ch) * (1 - Math.min(.9, r)); }
  return _addStHy.call(this, u, s, ch, turns);
};
var _sealChanceHy = sealChance;
sealChance = function (f, pow) { var c = _sealChanceHy.apply(this, arguments); var add = (B && B.hySeal || 0) + (hyActive() ? hySum("seal", B && B.party[0]) : 0); return c < 1 && add ? Math.min(.97, c + add) : c; };
var _hasPassiveHy = hasPassive;
hasPassive = function (p) { if (_hasPassiveHy.apply(this, arguments)) return true; return p === "herbalist" && !!B && hyActive() && hySum("heal", B.party[0], function (h) { return h.item; }) > 0; };

// at the start of a battle
var _battleStartHy = battleStart;
battleStart = function () {
  var r = _battleStartHy.apply(this, arguments);
  try {
    if (!B) return r;
    B.hyRec = B.party.some(function (p) { return p.hyR; });
    hyRecs().forEach(function (q) { // v0.45: recruits' hybrid passives at the start (no real-life charges: those are the hero's)
      q.evade = (q.evade || 0) + hyOf("eva", q).reduce(function (n, h) { return n + h.v; }, 0);
      if (hyHas("taunt", q)) q.provoke = 2;
      if (hyOf("prio", q).length && B.queue) { var j = B.queue.indexOf(q); if (j > 0) { B.queue.splice(j, 1); B.queue.unshift(q); } }
      var fs = hyOf("firstskill", q).reduce(function (n, h) { return n + hyVal(h); }, 0); if (fs) q.hyNext = {v: fs};
      if (hyHas("golem", q)) { q.hyBar = Math.round(q.mhp * (.15 + hySum("golem", q))); q.hyCover = 3; }
    });
    if (!hyActive()) return r;
    var u = B.party[0]; B.hyHooks = null; B.hyKills = 0; B.hyLast = null;
    u.evade = (u.evade || 0) + hyOf("eva", u).reduce(function (n, h) { return n + h.v; }, 0);
    if (hyHas("taunt", u)) u.provoke = 2;
    var spS = hyOf("spstart", u)[0]; if (spS) u.sp = Math.min(u.msp, u.sp + Math.min(spS.cap, Math.floor(hyKm()) * spS.v));
    if (hyOf("prio", u).length && B.queue) { var i = B.queue.indexOf(u); if (i > 0) { B.queue.splice(i, 1); B.queue.unshift(u); } }
    hyOf("prio", u).filter(function (h) { return h.pets; }).forEach(function () { hyPets().forEach(function (p) { var j = B.queue.indexOf(p); if (j > 0) { B.queue.splice(j, 1); B.queue.unshift(p); } }); });
    hyStartReal(u);
  } catch (e) { if (window.console) console.error("hybrid start", e); }
  return r;
};
/** What real life brings into a battle: the first skill's charge (hours still, a Vow, the Star Beam), Blood, Faith, an opener, runes, the golem... */
function hyStartReal(u) {
  var M = (hyCtx().meta || {}), tell = [], first = 0;
  hyOf("firstskill", u).forEach(function (h) { first += hyVal(h); });
  if (hyHas("vow", u) && RL.meta.vow) { first += hyOf("vow", u)[0].v || .3; B.hyVow = true; rlSpend("vow", 1); tell.push("Vow"); }
  if (hyHas("beam", u) && (RL.meta.beam || 0) > 0) { var bm = Math.min(.3 + hySum("beam", u), rlSpend("beam")); first += bm; tell.push("Star Beam +" + Math.round(bm * 100) + "%"); }
  if (first > 0) u.hyNext = {v: Math.min(1, first)};
  if (hyHas("blood", u) && (RL.meta.blood || 0) > 0) { B.hyBlood = rlSpend("blood") + hyOf("blood", u).reduce(function (n, h) { return n + (h.n || 0); }, 0); tell.push("Blood ×" + B.hyBlood); }
  if (hyHas("faithrest", u) && (RL.meta.faith || 0) > 0) { var fh = rlSpend("faith") * .05 * (1 + hySum("faith", u)); bAlive(B.party).forEach(function (p) { p.hp = Math.min(p.mhp, p.hp + Math.round(p.mhp * fh)); }); tell.push("Faith heals the party"); }
  if (hyHas("restfull", u)) { u.hp = u.mhp; B.hyDrainUp = hyOf("restfull", u)[0].v || .2; tell.push("Rested"); }
  if (hyHas("spfull", u)) u.sp = u.msp;
  var bless = RL.meta.blessDay === rlDay(); if (bless && hyHas("bless", u)) { B.hyBless = true; tell.push("Blessed"); }
  hyOf("opener", u).forEach(function (h) {
    var fs = bAlive(B.foes);
    if (h.def) fs.forEach(function (f) { f.buff.def = [h.def, 3]; });
    if (h.blind) fs.forEach(function (f) { addSt(f, "blind", .8); });
    if (h.stun && fs.length) addSt(fs[Math.floor(Math.random() * fs.length)], "stun", .8);
    if (h.extra) { var al = bAlive(B.party).filter(function (p) { return p !== u; })[0]; if (al) { var j = B.queue.indexOf(al); if (j > 0) B.queue.splice(j, 1); B.queue.unshift(al); } }
  });
  hyOf("runes", u).forEach(function (h) { bAlive(B.foes).forEach(function (f, i) { f.mark = {el: h.els[i % h.els.length] || "fire", round: B.round || 0}; }); tell.push("Runes"); });
  hyOf("reveal", u).forEach(function (h) { bAlive(B.foes).forEach(function (f) { if (!h.undead || (typeof monShape === "function" && monShape(f.id) === "ghost")) (f.weak || []).forEach(function (w) { f.known[w] = true; }); }); });
  if (hyHas("gunfx", u)) { var gx = [{t: "crit", v: .1}, {t: "pierce", v: .2}, {t: "drain", v: .1}, {t: "stchance", v: .15}][Math.floor(Math.random() * 4)], gv = hySum("gunfx", u); gx.v += gv; gx.wpn = "gun"; B.hyHooks.push(gx); tell.push("Gun: " + {crit: "Critical", pierce: "Pierce", drain: "Drain", stchance: "Ailments"}[gx.t]); }
  if (hyHas("forgedel", u)) { var de = ["fire", "ice", "thunder", "wind", "light", "dark"][new Date().getDate() % 6]; if (!u.welem) u.welem = de; }
  if (hyHas("golem", u)) { u.hyBar = Math.round(u.mhp * (.15 + hySum("golem", u))); u.hyCover = 3; tell.push("Golem guard"); }
  if (tell.length) setTimeout(function () { try { floatTxt(u, tell.join(" · "), "#ffd76a"); } catch (e) {} }, 700);
}
// items: a healing item can bring Guard and a barrier
var _doActionHyItem = doAction;
doAction = function (u, x, targets, boost) {
  var r = _doActionHyItem.apply(this, arguments);
  try {
    if (B && x && x.item && hyOn(u)) {
      if (hyHas("itemguard", u)) u.guard = true;
      var ib = hySum("itembar", u); if (ib) (targets || [u]).forEach(function (t) { if (t && t.hp > 0) t.hyBar = Math.max(t.hyBar || 0, Math.round(t.mhp * (.1 + ib))); });
    }
  } catch (e) {}
  return r;
};
// Faith: every gun shot adds one; at 5 a blessing heals the party. Blood: a free drain on each basic attack while it lasts.
var _hurtHyReal = hurt;
hurt = function (src, t, d, o) {
  var dealt = _hurtHyReal.apply(this, arguments);
  try {
    o = o || {};
    if (!B || !src || !ctHero(src) || !t || t.side !== "foe" || !(dealt > 0) || o.noreact || !hyActive()) return dealt;
    if (hyHas("faith", src) && (o.types || []).indexOf("gun") >= 0) {
      B.hyFaith = (B.hyFaith || 0) + 1;
      if (B.hyFaith >= 5) { B.hyFaith = 0; var fh = hyOf("faith", src).reduce(function (n, h) { return n + (h.heal || 0) + (h.v || 0); }, 0) || .15, fsp = hyOf("faith", src).filter(function (h) { return h.sp; })[0];
        bAlive(B.party).forEach(function (p) { var g = Math.round(p.mhp * fh); p.hp = Math.min(p.mhp, p.hp + g); floatNum(p, g, "heal"); if (fsp) p.sp = Math.min(p.msp, p.sp + Math.round(p.msp * fsp.sp)); });
        floatTxt(src, "Blessing!", "#ffd76a"); }
    }
    var drained = false;
    if (B.hyBlood > 0 && o.phys && !o.hy) { B.hyBlood--; var g2 = Math.round(dealt * .5); src.hp = Math.min(src.mhp, src.hp + g2); floatNum(src, g2, "heal"); drained = true; }
    if (B.hyDrainUp && o.phys) { src.hp = Math.min(src.mhp, src.hp + Math.round(dealt * B.hyDrainUp)); drained = true; }
    if ((drained || hySum("drain", src) > 0) && hyHas("drainpush", src) && t.hp > 0) { var qi = B.queue.indexOf(t); if (qi >= 0) { B.queue.splice(qi, 1); B.queue.push(t); } }
  } catch (e) {}
  return dealt;
};
// gear effects grow with the gear passives
if (typeof potsOf === "function") (function () {
  var _potsOfHy = potsOf;
  potsOf = function (u, k) {
    var l = _potsOfHy.apply(this, arguments);
    try { if (B && u && ctHero(u) && hyActive()) { var g = hySum("gear", u); if (g && l && l.length) l = l.map(function (e) { return e && typeof e.v === "number" ? Object.assign({}, e, {v: e.v * (1 + g)}) : e; }); } } catch (e) {}
    return l;
  };
})();
// each round: timers, regen, cleanse, pet revive
var _nextRoundHy = nextRound;
nextRound = function () {
  try {
    if (B && !B.over && !B.planning) {
      var live = hyActive(), hero = B.party[0];
      B.party.forEach(function (u) {
        ["hyCut", "hyEva", "hyCrit", "hyRegen"].forEach(function (k) { if (u[k] && --u[k][1] <= 0) u[k] = null; });
        ["hyCover", "hyReflect", "hyCounter"].forEach(function (k) { if (u[k] > 0) u[k]--; });
        if (u.hyRegen && u.hp > 0) { var g = Math.max(1, Math.round(u.mhp * u.hyRegen[0])); u.hp = Math.min(u.mhp, u.hp + g); floatNum(u, g, "heal"); }
      });
      hyRecs().forEach(function (q) { // v0.45: recruits' regen and cleanse
        hyOf("regen", q).forEach(function (h) { (h.party ? bAlive(B.party) : h.pets ? hyPets() : [q]).forEach(function (u) { u.hp = Math.min(u.mhp, u.hp + Math.max(1, Math.round(u.mhp * Math.min(.1, h.v)))); }); });
        if (hyHas("cleanse", q)) bAlive(B.party).forEach(function (u) { var s = stOf(u), k = Object.keys(s)[0]; if (k) delete s[k]; });
      });
      if (live && hero) {
        hyOf("regen", hero).forEach(function (h) {
          (h.party ? bAlive(B.party) : h.pets ? hyPets() : hero.hp > 0 ? [hero] : []).forEach(function (u) { u.hp = Math.min(u.mhp, u.hp + Math.max(1, Math.round(u.mhp * Math.min(.1, h.v)))); });
        });
        if (hyHas("petbuff", hero) && hyPets().length) { var al3 = bAlive(B.party), pick = al3[Math.floor(Math.random() * al3.length)], kk = ["atk", "mag", "def", "spd"][Math.floor(Math.random() * 4)]; pick.buff[kk] = [1.1, 2]; }
        if (hyHas("cleanse", hero)) bAlive(B.party).forEach(function (u) { var s = stOf(u), k = Object.keys(s)[0]; if (k) delete s[k]; });
        if (hyHas("revive", hero) && !B.hyRevived) { var dp = B.party.filter(function (p) { return (p.pet || p.mon) && p.hp <= 0; })[0]; if (dp) { B.hyRevived = true; dp.hp = Math.round(dp.mhp * .5); floatNum(dp, dp.hp, "heal"); } }
      }
    }
  } catch (e) { if (window.console) console.error("hybrid round", e); }
  return _nextRoundHy.apply(this, arguments);
};
// the bound hybrid's skills work at full power, like your own
if (typeof cbNative === "function") (function () {
  var _cbnHy = cbNative;
  cbNative = function (u, x) { return !!(x && x.hy) || _cbnHy.apply(this, arguments); };
})();
// skills of the hybrid cost less where a passive says so (the menu shows the real cost)
var _skillOfHy = skillOf;
skillOf = function (id) {
  var x = _skillOfHy.apply(this, arguments);
  try { var c = x && x.sp && B ? hyCutSp(x) : 0; if (c) x = Object.assign({}, x, {sp: Math.max(1, Math.round(x.sp * (1 - c)))}); } catch (e) {}
  return x;
};
// a hybrid skill's card: its own words, then the numbers of each step
var _skillLongHy = skillLong;
skillLong = function (x) {
  var r = _skillLongHy.apply(this, arguments);
  if (!x || !x.hy || !x.a || !r || !r.lines) return r;
  try {
    var pct = function (p) { return Math.round(p * 100) + "%"; }, TO = {one: "one foe", all: "all foes", rnd: "random foes", two: "two foes", same: "the same foe"};
    var who = {self: "self", ally: "one ally", party: "all allies", pets: "your monsters"};
    var lines = [String(x.d || "").replace(/\.?$/, ".")];
    x.a.forEach(function (s) {
      if (s.t === "dmg") lines.push("Deals " + pct(s.pow) + " " + (s.k === "magic" ? "MAG" : "ATK") + " damage to " + (TO[s.to] || "one foe") + (s.hits > 1 ? ", " + s.hits + " hits" : "") + (s.crit ? ", always critical" : "") + (s.pierce ? ", ignores " + pct(s.pierce) + " DEF" : "") + (s.drain ? ", absorbs " + pct(s.drain) + " as HP" : "") + (s.shred ? ", shreds " + s.shred + " shield" + (s.shred > 1 ? "s" : "") + " weakness or not" : "") + (s.pets ? "; your monsters join in" : "") + ".");
      if (s.t === "dmg" && s.then) s.then.forEach(function (n) { lines.push("Then " + (n.hits > 1 ? n.hits + " shots" : "a free shot") + ": " + pct(n.pow) + " ATK damage" + (n.to === "rnd" ? " to random foes" : "") + "."); });
      else if (s.t === "heal" && !s.onlysp) lines.push((s.revive ? "Revives and restores " : "Restores ") + (s.full ? "all HP" : s.pct ? pct(s.pct) + " HP" : "HP (" + pct((s.to === "ally" || s.to === "self" ? 1 : .8) * (x.ult ? 1.3 : 1) * 2.2) + " MAG + 10)") + " to " + (who[s.to] || "all allies") + (s.sp ? ", and " + pct(Math.min(1, s.sp)) + " SP" : "") + ".");
      else if (s.t === "st") lines.push("Inflicts " + s.st.map(function (a) { return a === "rnd" ? "a random Ailment" : a.split("|").map(function (q) { return STATUS[q] ? STATUS[q].name : q; }).join(" or "); }).join(", ") + " (" + pct(s.ch) + ").");
      else if (s.t === "buff") lines.push("Grants " + (who[s.to] || "all allies") + " " + Object.keys(s.stats).map(function (k) { return (k === "eva" ? "Evasion" : k === "crit" ? "Critical" : (window.STAT_TAG && STAT_TAG[k]) || k.toUpperCase()) + " +" + pct(s.stats[k] - 1); }).join(", ") + " for " + (s.turns || 3) + " turns" + (s.night ? " at night" : "") + ".");
      else if (s.t === "regen") lines.push("Restores " + pct(s.pct) + " HP each round to " + (who[s.to] || "all allies") + " for " + s.turns + " rounds.");
      else if (s.t === "barrier") lines.push("Grants " + (who[s.to] || "all allies") + " a barrier of " + pct(s.pct) + " max HP.");
      else if (s.t === "cut") lines.push((who[s.to] || "All allies").replace(/^./, function (c) { return c.toUpperCase(); }) + " take " + (s.v >= 1 ? "no" : pct(s.v) + " less") + " damage for " + s.turns + " turns.");
      else if (s.t === "shred") lines.push("Shreds " + (s.n >= 9 ? "every" : s.n) + " shield" + (s.n > 1 ? "s" : "") + ".");
      else if (s.t === "mark") lines.push("Marks " + (TO[s.to] || "one foe") + ": damage taken +" + pct(s.v) + ".");
      else if (s.t === "taunt") lines.push("Draws foes' attacks for " + s.turns + " turns" + (s.cover ? " and covers allies" : "") + ".");
      else if (s.t === "extra") lines.push(s.to === "party" ? "Allies act next." : "Grants " + (s.to === "ally" ? "one ally" : "self") + " an extra turn.");
    });
    var c = x.cond || {}, b = [];
    if (c.moon) b.push("up to +" + pct(c.moon) + " at full moon"); if (c.night) b.push("+" + pct(c.night) + " at night"); if (c.km) b.push("+" + pct(c.km) + " per km walked today");
    if (c.streak) b.push("+" + pct(c.streak) + " on streak days"); if (c.wait) b.push("+" + pct(c.wait) + " per round passed");
    if (b.length) lines.push("Bonus: " + b.join(", ") + ".");
    var dm = x.a.filter(function (s) { return s.t === "dmg"; })[0];
    if (dm) lines.push("Boost (1 / 2 / 3 BP): " + [1, 2, 3].map(function (q) { return pct(dm.pow * (1 + q * .7)); }).join(" / ") + ".");
    if (x.ult) lines.push("Legend ultimate.");
    r = Object.assign({}, r, {lines: lines});
  } catch (e) {}
  return r;
};

// v0.45: a battle's end goes to the server once; if the end runs again (a called card's last hit), it reuses that answer
// so the result screen keeps its Lumens, XP and card level-ups instead of "That battle is over".
(function () {
  var _gcallOnce = gcall;
  gcall = function (action, args) {
    if (action === "end" && B && args && B.fight && args.token === B.fight.token) {
      if (B.endAnswer && !B.endAnswer.error) return B.endAnswer;
      var r = _gcallOnce.apply(this, arguments); if (r && !r.error) B.endAnswer = r; return r;
    }
    return _gcallOnce.apply(this, arguments);
  };
})();

// ---------- v0.45 Wave 2: turns owed and Time Bombs, HP marks for Rewind ----------
(function () {
  var _nrW2 = nextRound;
  nextRound = function () {
    try { if (B && !B.over) B.foes.forEach(function (f) { var b = f.hyBomb; if (b && f.hp > 0 && b.at <= B.round + 1) { f.hyBomb = null; floatTxt(f, "Boom!", "#ff8a3a"); hyDmg(b.u, b.s, f, b.m, b.x, []); } }); } catch (e) {}
    return _nrW2.apply(this, arguments);
  };
  var _ntW2 = nextTurn;
  nextTurn = function () {
    try {
      if (B && !B.over && B.queue && B.queue.length) {
        var q = B.queue[0];
        if (q && q.hySkip && q.hySkip <= B.round && q.hyExtra !== B.round && q.hp > 0) { q.hySkip = 0; B.queue.shift(); floatTxt(q, "Time repaid", "#c8b8ff"); bdraw(); return setTimeout(nextTurn, 500); }
        if (q) q.hpMark = q.hp;
      }
    } catch (e) {}
    return _ntW2.apply(this, arguments);
  };
})();

// ---------- v0.45 Wave 2: the 9 new classes' specials and real-life nodes (Misc line) ----------
function w2Hour() { return new Date().getHours(); }
function w2Ctx() { try { return hyCtx(); } catch (e) { return {}; } }
// ailments: Stalwart, Inner Calm (all), Clear Sky (Blind), Steady Clock (Slow, Stun), Steady Faith (Charm)
(function () {
  var _addStW2 = addSt;
  addSt = function (u, s, ch, turns) {
    try {
      if (u && ctHero(u) && ctLive() && u.side !== "foe") {
        var r = .2 * ctSp("Stalwart") + .15 * ctSp("Inner Calm");
        if (s === "blind") r += .5 * ctSp("Clear Sky");
        if (s === "slow" || s === "stun") r += .5 * ctSp("Steady Clock");
        if (s === "charm") r += .5 * ctSp("Steady Faith");
        if (r > 0) { ch = (ch == null ? 1 : ch) * (1 - Math.min(.9, r)); if (Math.random() >= ch) { floatTxt(u, "Resisted", "#c8d0dc"); return false; } ch = 1; }
      }
    } catch (e) {}
    return _addStW2.call(this, u, s, ch, turns);
  };
})();
// at the start of a battle: Surveyor's Eye, Terrain Bond, New Ground, Long Walk, Night Sky, Saved Places, Visit Streak, Stillness, Deep Rest
(function () {
  var _bsW2 = battleStart;
  battleStart = function (fight) {
    var r = _bsW2.apply(this, arguments);
    try {
      var h = B && B.party[0]; if (!h || !ctLive()) return r;
      var c = w2Ctx(), up = 0;
      if (ctSpOn(h, "Surveyor's Eye")) B.foes.forEach(function (f) { (f.weak || []).forEach(function (w) { f.known[w] = true; }); });
      if (c.ground && Object.keys(c.ground).length) up += .05 * ctSp("Terrain Bond");
      if (c.newplace) up += .05 * ctSp("New Ground");
      up += Math.min(.1, .02 * hyKm()) * ctSp("Long Walk");
      if (ctNight()) up += .1 * ctSp("Night Sky");
      if (c.saved) up += .08 * ctSp("Saved Places");
      up += Math.min(.1, .01 * ((G.st.hero || {}).streak || 0)) * ctSp("Visit Streak");
      if (up > 0) { ["atk", "mag", "def", "mdef", "spd"].forEach(function (k) { h[k] = Math.round(h[k] * (1 + up)); }); h.w2Up = up; }
      if (ctSp("Stillness") && (c.still || 0) >= 1) h.hyNext = h.hyNext || {v: Math.min(.3, .05 * Math.floor(c.still)) * ctSp("Stillness")};
      if (ctSpOn(h, "Deep Rest") && (c.still || 0) >= 6) { h.hp = h.mhp; h.sp = h.msp; floatTxt(h, "Deep Rest", "#7dffa0"); }
    } catch (e) {}
    return r;
  };
})();
// damage: Weather Sense, Moon Phase, Dawn and Dusk, rain from Rain Call
(function () {
  var _hurtW2 = hurt;
  hurt = function (src, t, d, o) {
    o = o || {};
    try {
      if (B && ctLive() && !o.counter) {
        var types = o.types || [], magic = !o.phys;
        if (B.hyRain >= B.round && (types.indexOf("thunder") >= 0 || types.indexOf("ice") >= 0 || types.indexOf("water") >= 0) && src && src.side !== "foe") d *= 1.25;
        if (ctHero(src) && magic) {
          var wx = (B.hyRain >= B.round) ? "thunder" : hyWxEl();
          if (types.indexOf(wx) >= 0) d *= 1 + .1 * ctSp("Weather Sense");
          if (ctSp("Moon Phase")) d *= 1 + .15 * hyMoon() * ctSp("Moon Phase");
          var hr = w2Hour(); if ((hr >= 5 && hr < 8) || (hr >= 17 && hr < 20)) d *= 1 + .12 * ctSp("Dawn and Dusk");
        }
      }
    } catch (e) {}
    var hp0 = t ? t.hp : 0, dealt = _hurtW2.call(this, src, t, d, o);
    try { // Second Wind: once a battle, low on HP, restores 10%
      if (t && ctHero(t) && ctLive() && t.hp > 0 && t.hp < t.mhp * .35 && !t.secondWind && ctSp("Second Wind")) { t.secondWind = true; var g = Math.round(t.mhp * .1 * ctSp("Second Wind")); t.hp = Math.min(t.mhp, t.hp + g); floatNum(t, g, "heal"); floatTxt(t, "Second Wind", "#7dffa0"); }
    } catch (e) {}
    return dealt;
  };
})();
// SP: Star Chart (spells at night), Quick Hands (turn-order spells)
(function () {
  var _cutW2 = hyCutSp;
  hyCutSp = function (x) {
    var v = _cutW2.apply(this, arguments);
    try {
      if (!ctLive() || !x) return v;
      if ((x.kind === "magic" || x.kind === "heal") && ctNight()) v += .1 * ctSp("Star Chart");
      if (x.a && x.a.some(function (q) { return /^(extra|push|stun|owe|bomb|rewind)$/.test(q.t); })) v += .1 * ctSp("Quick Hands");
    } catch (e) {}
    return Math.min(.5, v);
  };
  // the cut applies even when no hybrid is bound
  var _skW2 = skillOf;
  skillOf = function (id) {
    var x = _skW2.apply(this, arguments);
    try { if (x && x.sp && ctLive() && !hyActive() && (ctSp("Star Chart") || ctSp("Quick Hands"))) { var c = hyCutSp(x); if (c > 0) { x = Object.assign({}, x); x.sp = Math.max(1, Math.round(x.sp * (1 - c))); } } } catch (e) {}
    return x;
  };
})();
// healing received: Devotion; item buffs last longer: Frugal
(function () {
  var _daW2 = doAction;
  doAction = function (u, x, targets, boost) {
    var h = B && B.party[0], hp0 = h ? h.hp : 0, snap = null;
    try { if (x && x.item && ctLive() && ctHero(u) && ctSp("Frugal")) { snap = (targets || []).map(function (t) { return [t, JSON.stringify(t.buff || {})]; }); } } catch (e) {}
    var r = _daW2.apply(this, arguments);
    try {
      if (h && ctLive() && ctSp("Devotion") && h.hp > hp0 && hp0 > 0 && x && (x.kind === "heal" || x.kind === "revive" || x.item || (x.a && x.a.some(function (q) { return q.t === "heal"; })))) h.hp = Math.min(h.mhp, h.hp + Math.round((h.hp - hp0) * .1 * ctSp("Devotion")));
      if (snap && ctSpOn(u, "Frugal")) snap.forEach(function (p) { var was = JSON.parse(p[1]); Object.keys(p[0].buff || {}).forEach(function (k) { if (!was[k] || p[0].buff[k][1] > was[k][1]) p[0].buff[k][1]++; }); });
    } catch (e) {}
    return r;
  };
})();
// Road Feet: walking distance counts +10%; Chime Keeper: an alarm trip gives one more Chime
(function () {
  var _wxW2 = hyWalkX;
  hyWalkX = function () { var v = _wxW2.apply(this, arguments); try { if (ctLive()) v += .1 * ctSp("Road Feet"); } catch (e) {} return Math.min(1, v); };
  if (typeof rlGain === "function") { var _rgW2 = rlGain; rlGain = function (on) { var v = _rgW2.apply(this, arguments); try { if (on === "trip" && ctLive() && ctSp("Chime Keeper")) v += 1; } catch (e) {} return v; }; }
})();
// Wave 2 skills at Rank II / III and with a fork: the steps grow too (their power lives in the steps)
(function () {
  var _skR = skillOf;
  skillOf = function (id) {
    var x = _skR.apply(this, arguments);
    try {
      if (!x || !x.w2 || !x.a || !ctLive()) return x;
      var sum = ctSave().sum || {}, r = (sum.rank || {})[id] || 1, fork = (sum.evo || []).indexOf(id) >= 0, k = (r === 3 ? 1.3 : r === 2 ? 1.15 : 1) * (fork ? 1.1 : 1);
      if (k > 1) x = Object.assign({}, x, {a: x.a.map(function (q) { return q.pow ? Object.assign({}, q, {pow: Math.round(q.pow * k * 100) / 100}) : q.pct && q.t !== "regen" ? Object.assign({}, q, {pct: Math.round(q.pct * k * 100) / 100}) : q; })});
    } catch (e) {}
    return x;
  };
})();
/** v0.45 Wave 2, Mapmaker: in a place you visit for the first time, rare and shiny monsters stand out on the map. */
function w2Mapmark(s) { try { return !!(s && (s.v >= 1 || s.s) && ctLive() && ctSp("Mapmaker") && w2Ctx().newplace); } catch (e) { return false; } }

// v0.45: a recruit brings its hybrid passives into battle
(function () {
  var _allyHy = allyUnit;
  allyUnit = function (a) { var u = _allyHy.apply(this, arguments); try { if (typeof ctLive === "function" && ctLive()) { var set = hyRecruitSet(a); if (set) u.hyR = set; } } catch (e) {} return u; };
})();
