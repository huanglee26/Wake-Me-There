/* v0.34: rounds with a command phase.
 *  At the start of each round you give orders to the hero and to every recruit you control; then everyone acts in speed
 *  order. Support skills (buffs and debuffs) move first: +15 speed, up to +50 with BP poured in. Quick skills get +25.
 *  Defend, Run, seals, summons and swaps happen at once, when you choose them.
 *  Big skills (damage skills costing 14 SP or more, or marked) can be overcharged with all 6 BP.
 *  Recruits are yours to command; the Auto button hands them back to the phone, which now also uses their support skills. */

// ---------- who you command ----------
function allyCtlMode() { try { return localStorage.getItem("wmt.allyCtl") || "manual"; } catch (e) { return "manual"; } }
function setAllyCtl(m) { try { localStorage.setItem("wmt.allyCtl", m); } catch (e) {} }
function isRecruit(u) { return u && u.side === "ally" && !u.mon && !u.pet && (u.rid || (window.rec && rec(u))); }
var _battleStartT = battleStart;
battleStart = function (fight) {
  _battleStartT.apply(this, arguments);
  if (!B) return;
  var manual = allyCtlMode() === "manual";
  var src = {}; (G.st.team || []).concat(G.st.bench || []).forEach(function (a) { src[a.id] = a; });
  B.party.concat(B.bench || []).forEach(function (u) { if (isRecruit(u)) { u.ctlable = true; u.ai = !manual; if (src[u.rid] && src[u.rid].cls) u.cls = src[u.rid].cls; } });
};

// ---------- overcharge ----------
var OVER_IDS = {holy: 1, shadow: 1, fireball: 1, bolt: 1, s_flare: 1, s_judgebolt: 1, s_radiance: 1, s_darkpulse: 1};
function canOver(x) { return !!x && (x.over || OVER_IDS[x.id] || ((x.kind === "hit" || x.kind === "magic") && (x.sp || 0) >= 14)); }
var _doActionT = doAction;
doAction = function (u, x, targets, boost) {
  if (boost >= 6 && u.side !== "foe" && canOver(x)) {
    x = Object.assign({}, x, {pow: (x.pow || 1) * 1.8, brk: (x.brk || 0) + 2, ch: x.ch ? Math.min(1, x.ch * 2) : x.ch, hits: x.hits ? x.hits + 1 : x.hits});
    u.bp -= 3; // the other 3 are spent below as an ordinary max boost
    floatTxt(u, "OVERCHARGE!", "#ff5aff"); if (window.shake) shake(); fxOn(u, "charge", {size: 170});
    return _doActionT.call(this, u, x, targets, 3);
  }
  return _doActionT.apply(this, arguments);
};

// ---------- speed: who moves first ----------
var PRIO = [15, 27, 38, 50];
function isSupport(x) {
  if (!x || x.item) return false;
  if (x.kind === "buff" || x.kind === "status") return true;
  return (x.kind === "hit" || x.kind === "magic") && (x.pow || 1) <= .8 && !!(x.implant || x.st === "exposed" || x.st === "soaked" || x.reveal);
}
function isQuick(x) { return !!x && (x.quick || /swift|quick|snipe|shadow step|jab/i.test(x.name || "")); }
function cmdPrio(c) {
  if (!c) return 0;
  if (c.fn) return c.prio || 0;
  var b = Math.min(3, c.boost || 0);
  return isSupport(c.x) ? PRIO[b] : isQuick(c.x) ? 25 : 0;
}
var _bStatT = bStat;
bStat = function (u, k) {
  var v = _bStatT.apply(this, arguments);
  return k === "spd" && B && B.prioOn && u.prio ? v + u.prio : v;
};

// ---------- the command phase ----------
// v0.43: live turns are the default. Each unit acts when its turn comes up in the turn order panel; the old
// order phase (everyone's orders first, then the round plays out) stays behind the hidden "wmt.plan" switch.
function planMode() { try { return localStorage.getItem("wmt.plan") === "1"; } catch (e) { return false; } }
var _nextRoundT = nextRound;
nextRound = function () {
  if (!B || B.over || !planMode()) return _nextRoundT.apply(this, arguments);
  B.party.forEach(function (u) { u.cmd = null; u.early = false; u.prio = 0; });
  var who = B.party.filter(function (u) {
    var st = stOf(u);
    return u.hp > 0 && ctlUnit(u) && !st.sleep && !st.freeze && !st.stun && !u.jumping;
  });
  if (!who.length || !bAlive(B.foes).length) return runRound();
  B.planning = true; B.planList = who; B.planIdx = -1; B.round = (B.round || 0) + 1; B.planBumped = true; // shown as the coming round
  planNext();
};
function planNext() {
  if (!B || B.over) return;
  if (!bAlive(B.foes).length || !bAlive(B.party).length) { B.planning = false; return nextTurn(); }
  B.planIdx++;
  var u = B.planList[B.planIdx];
  while (u && (u.hp <= 0 || !ctlUnit(u))) u = B.planList[++B.planIdx];
  if (!u) { B.planning = false; B.now = null; B.menu = null; return runRound(); }
  B.now = u;
  if (!u.boosted) u.bp = Math.min(6, u.bp + 1);
  u.boosted = true; // the BP for this round is given now, not again when it acts
  u.guard = false; B.boost = 0; B.menu = "main";
  bdraw();
}
function runRound() {
  if (!B || B.over) return;
  B.party.forEach(function (u) { u.prio = cmdPrio(u.cmd); if (u.cmd && !u.cmd.fn) u.ai = true; });
  if (B.planBumped) { B.round--; B.planBumped = false; }
  B.prioOn = true;
  try { _nextRoundT(); } finally { if (B) B.prioOn = false; }
}
var _nextTurnT = nextTurn;
nextTurn = function () {
  if (B && B.planning) { // something was done at once (Defend, Run, a seal, a summon, a swap): that is this one's turn
    if (B.now && B.now.side !== "foe") B.now.early = true;
    return setTimeout(planNext, 200);
  }
  if (B) { B.prioOn = false; while (B.queue && B.queue[0] && B.queue[0].side !== "foe" && B.queue[0].early) B.queue.shift(); }
  return _nextTurnT.apply(this, arguments);
};
// choosing an attack, skill or item during the command phase only readies it
var _bActT = bAct;
bAct = function (targets) {
  if (B && B.planning && B.now && !B.execCmd) {
    var u = B.now, x = B.pick;
    u.cmd = {x: x, targets: targets || [], boost: Math.min(B.boost || 0, u.bp)};
    B.menu = null;
    var p = cmdPrio(u.cmd);
    blog(u.name + " readies " + (x.name || (x.kind === "attack" ? "an attack" : "a move")) + (p ? " · moves first (+" + p + " speed)" : ""));
    bdraw(); return setTimeout(planNext, 250);
  }
  return _bActT.apply(this, arguments);
};
function retarget(u, c) {
  var foes = bAlive(B.foes), party = bAlive(B.party), x = c.x, t = c.targets || [];
  if (x.to === "all" || x.to === "rnd") return foes;
  if (x.to === "party") return party;
  if (x.to === "self") return [u];
  if (x.kind === "revive" || x.revive) return t.filter(function (q) { return q.hp <= 0; }).length ? t : (B.party.filter(function (q) { return q.hp <= 0; }).slice(0, 1).length ? B.party.filter(function (q) { return q.hp <= 0; }).slice(0, 1) : [u]);
  return t.map(function (q) {
    if (q.hp > 0) return q;
    if (q.side === "foe") return foes[Math.floor(Math.random() * foes.length)];
    return u;
  }).filter(Boolean);
}
// when its turn comes, a readied command runs
var _allyActT = allyAct;
allyAct = function (u) {
  if (u.cmd) {
    var c = u.cmd; u.cmd = null; if (u.ctlable || u.side === "hero") u.ai = false;
    if (!bAlive(B.foes).length) return nextTurn();
    if (c.fn) { c.fn(); bdraw(); return setTimeout(nextTurn, 900); }
    if (c.x.sp && u.sp < c.x.sp) { blog(u.name + " has run out of SP!"); bdraw(); return setTimeout(nextTurn, 600); }
    B.now = u; B.pick = c.x; B.boost = Math.min(c.boost, u.bp); B.execCmd = true;
    try { _bActT(retarget(u, c)); } finally { B.execCmd = false; }
    return;
  }
  if (u.ctlable && u.ai && !u.mon) { if (supportAI(u)) return; }
  return _allyActT.apply(this, arguments);
};

// ---------- the phone's recruits use their support skills too ----------
function supportAI(u) {
  var sk = gcat().skills, foes = bAlive(B.foes), party = bAlive(B.party);
  if (!foes.length || stOf(u).silence) return false;
  var can = (u.skills || []).map(function (k) { return Object.assign({id: k}, sk[k]); }).filter(function (x) { return x.name && (x.sp || 0) <= u.sp; });
  var pick = function (test) { return can.filter(test)[0]; };
  var thunder = party.some(function (p) { return p !== u && (p.skills || []).some(function (k) { return sk[k] && String(sk[k].type || "").indexOf("thunder") >= 0; }); });
  var tough = foes.some(function (f) { return f.boss || f.elite; }), hurtFoe = foes.some(function (f) { return f.hp < f.mhp * .5 && !stOf(f).enraged && !f.boss; });
  var x = null, targets = null;
  // keep a hurt foe from running off
  if (!x && hurtFoe && Math.random() < .6) { x = pick(function (s) { return s.st === "enraged" || s.enrage; }); if (x) targets = x.to === "all" ? foes : [foes.filter(function (f) { return f.hp < f.mhp * .5; })[0]]; }
  // soak them when a teammate has thunder
  if (!x && thunder && Math.random() < .5 && foes.some(function (f) { return !stOf(f).soaked; })) { x = pick(function (s) { return s.st === "soaked"; }); if (x) targets = x.to === "all" ? foes : [foes.filter(function (f) { return !stOf(f).soaked; })[0]]; }
  // expose or brand a tough foe
  if (!x && tough && Math.random() < .5) { var f0 = foes.filter(function (f) { return f.boss || f.elite; })[0]; if (!stOf(f0).exposed) { x = pick(function (s) { return s.st === "exposed" || s.implant; }); if (x) targets = x.to === "all" ? foes : [f0]; } }
  // party buffs now and then
  if (!x && B.round % 3 === 1 && Math.random() < .5) { x = pick(function (s) { return s.kind === "buff" && s.to === "party"; }); if (x) targets = party; }
  if (!x) return false;
  if (x.sp) {} // doAction takes the SP
  doAction(u, x, targets, 0); bdraw(); setTimeout(nextTurn, 800);
  return true;
}

// ---------- the menu: Auto / Control, and a recruit's own special and ultimate ----------
var _cmdsT = cmds;
cmds = function () {
  _cmdsT.apply(this, arguments);
  var c = $("cmds"), u = B && B.now;
  if (!c || !B || B.over || !u) return;
  if (B.planning && B.menu === "main") {
    var head = c.querySelector(":scope > .boost");
    if (head && !head.querySelector(".plantag")) head.append(el("small", "plantag", (B.planList.length > 1 ? "Orders " + (B.planIdx + 1) + "/" + B.planList.length + " · " : "") + u.name));
  }
  if (!ctlUnit(u) || B.menu !== "main") return;
  var anyRecruit = B.party.some(function (p) { return p.ctlable && p.hp > 0; }), autoOn = B.party.some(function (p) { return p.ctlable && p.ai; });
  if (!anyRecruit || (!isRecruit(u) && !autoOn)) return;
  var auto = btn(isRecruit(u) ? "Auto: let recruits fight on their own" : "Command your recruits", function () {
    if (isRecruit(u)) {
      setAllyCtl("auto"); B.party.concat(B.bench || []).forEach(function (p) { if (p.ctlable) p.ai = true; });
      toast("Your recruits fight on their own now"); B.menu = null;
      // this recruit's turn goes to the phone
      if (B.planning) { u.cmd = null; return setTimeout(planNext, 150); }
      bdraw(); return setTimeout(function () { allyAct(u); }, 300);
    }
    setAllyCtl("manual"); B.party.concat(B.bench || []).forEach(function (p) { if (p.ctlable) p.ai = false; });
    toast("You command your recruits from next round"); bdraw();
  });
  // v0.43: a small switch in the BP strip, so it never needs a row of its own
  var head = c.querySelector(":scope > .boost");
  auto.textContent = isRecruit(u) ? "Allies: Manual" : "Allies: Auto";
  auto.title = isRecruit(u) ? "Let your recruits fight on their own" : "Command your recruits";
  auto.className = "ctlbtn" + (isRecruit(u) ? "" : " on");
  if (head) head.append(auto); else { auto.className += " wide"; c.append(auto); }
};
// skills menu: a recruit's special as the first button; the limit menu: its ultimate
var _cmdsT2 = cmds;
cmds = function () {
  _cmdsT2.apply(this, arguments);
  var c = $("cmds"), u = B && B.now, r = u && window.rec && rec(u);
  if (!c || !r || !ctlUnit(u) || B.over || !B.menu) return; // no menu while a move plays out
  var ready = function (cmd) {
    if (B.planning) { u.cmd = cmd; B.menu = null; blog(u.name + " readies " + cmd.name); bdraw(); return setTimeout(planNext, 250); }
    B.menu = null; cmd.fn(); bdraw(); setTimeout(nextTurn, 900);
  };
  if (B.menu === "main" && r.sp && !c.querySelector(".recsp")) { // v0.45: on the main menu, after Swap
    var cd = u.cd || 0, b = btn("", function () {
      if (cd > 0) return toast("Ready in " + cd + " turn" + (cd > 1 ? "s" : ""));
      ready({name: r.sp.name, prio: isSupport(r.sp) ? 15 : 0, fn: function () { u.cd = 3; runEffect(u, r.sp); }});
    });
    var lab = icoText("star", r.sp.name); lab.append(el("small", "spc", cd > 0 ? "in " + cd : "Special")); b.append(lab);
    b.className = "recsp" + (cd > 0 ? " nosp" : ""); c.append(b);
    if (typeof holdTip === "function") holdTip(b, function () { return Object.assign({sp: 0}, r.sp); });
  }
  if (B.menu === "limit" && r.ult && !c.querySelector(".recult")) {
    var ok = (u.lim || 0) >= 100, ub = btn("", function () {
      if (!ok) return toast("Not enough Limit");
      ready({name: r.ult.name, fn: function () { u.lim -= 100; runEffect(u, r.ult); }});
    });
    var ul = icoText("star", r.ult.name); ul.append(el("small", "spc", "100%")); ub.append(ul);
    ub.className = "limopt recult" + (ok ? " ready" : " nosp"); var f2 = c.querySelector(":scope > button"); if (f2) f2.before(ub); else c.append(ub);
  }
};
// the recruit's special cools down once per round
var _nextRoundT2 = nextRound;
nextRound = function () { if (B && !B.planning) B.party.forEach(function (u) { if (u.ctlable && !u.ai && u.cd > 0) u.cd--; }); return _nextRoundT2.apply(this, arguments); };

// ---------- the skill tip says what moves first and what can be overcharged ----------
var _skillLongT = skillLong;
skillLong = function (x) {
  var d = _skillLongT.apply(this, arguments);
  if (planMode() && isSupport(x)) d.lines.push("Priority: Support. SPD +15 this round (+50 at 3 BP).");
  else if (planMode() && isQuick(x)) d.lines.push("Priority: Quick. SPD +25 this round.");
  if (canOver(x)) d.lines.push("Overcharge: at 6 BP, drag past 3 BP for a massive blow (Shreds +2 shields).");
  return d;
};

// ---------- shared XP: the card you called in battle counts too, and the result says who grew ----------
var _callCardT = callCard;
callCard = function (cd) { if (B) B.calledCard = cd; return _callCardT.apply(this, arguments); };
var _battleEndT = battleEnd;
battleEnd = function (won, ran) {
  if (!B) return _battleEndT.apply(this, arguments);
  var orig = gcall, cd = B.calledCard, got = null;
  gcall = function (action, args) {
    if (action === "end" && cd) args.called = cd.id + ":" + (cd.v || 0) + ":" + (cd.s ? 1 : 0);
    var r = orig(action, args); if (action === "end") got = r; return r;
  };
  try { _battleEndT.apply(this, arguments); } finally { gcall = orig; }
  try {
    var res = got && (got.result || got), box = $("bresult").firstElementChild;
    if (won && res && res.share && box) {
      var line = el("p", "sharexp", "Shared XP: +" + res.share + " to each recruit and card that fought");
      (res.cardUp || []).forEach(function (u) { var m = gcat().monsters[u.id]; line.append(el("br"), document.createTextNode((m ? m.name : u.id) + " card reached Lv " + u.lv + "!")); });
      var btnEl = box.querySelector(".gbig"); if (btnEl) btnEl.before(line); else box.append(line);
    }
  } catch (e) {}
};

// ---------- the turn order strip: who acts next this round ----------
function turnOrder() {
  if (!B || B.over) return [];
  var alive = bAlive(B.party).concat(bAlive(B.foes));
  if (B.planning) {
    return alive.map(function (u) {
      var p = u.side !== "foe" && u.cmd ? cmdPrio(u.cmd) : 0;
      return {u: u, s: _bStatT(u, "spd") + p + (u.early ? 9999 : 0)};
    }).sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.u; });
  }
  var list = (B.now && B.now.hp > 0 ? [B.now] : []).concat((B.queue || []).filter(function (u) { return u.hp > 0 && !(u.side !== "foe" && u.early); }));
  return list.filter(function (u, i) { return list.indexOf(u) === i || u.side === "foe"; });
}
function shortName(u) { var n = String(u.name || "").replace(/^(Elite |Alpha |Rare |Ultra |Shiny )/, ""); return n.split(" ")[0].slice(0, 8); }
// v0.43: the turn order panel. The one acting (or taking orders) is shown large with its level and name;
// the coming turns follow as portrait cards with HP %, blue for your side, red for foes.
function tordPic(u, n) {
  u._tp = u._tp || [];
  if (u._tp[n]) return u._tp[n];
  var cv = null, mon = u.side === "foe" ? u.id : u.mon;
  try {
    if (mon && typeof monsterHD === "function") { cv = monsterHD(mon, u.v || 0); cv.classList.add("tbust"); if (u.shiny && typeof shinyIt === "function") shinyIt(cv, true); }
    else if (typeof srwCanvas === "function") { cv = srwCanvas(srwOf(u.look, u.job), "down", 40); cv.classList.add("tsrw"); }
  } catch (e) { cv = null; }
  if (!cv) cv = el("i", "tnone", String(u.name || "?").charAt(0));
  cv.classList.add("tpic");
  return (u._tp[n] = cv);
}
function tordPct(u) { return Math.max(0, Math.min(100, Math.round(100 * u.hp / Math.max(1, u.mhp)))); }
function tordLv(u) { return u.side === "hero" ? (G.st && G.st.level) || u.lv : u.lv; }
function tordFrame(u, n, cls) {
  var f = el("div", "tpf " + (cls || "")); f.append(tordPic(u, n)); return f;
}
var _bdrawT = bdraw;
bdraw = function () {
  _bdrawT.apply(this, arguments);
  var bt = $("battle"); if (!bt || !B) return;
  var bar = $("torder"); if (!bar) { bar = el("div"); bar.id = "torder"; bt.append(bar); }
  if (B.over) { bar.hidden = true; return; }
  var order = turnOrder(), now = B.now && B.now.hp > 0 ? B.now : order[0];
  if (!now) { bar.hidden = true; return; }
  bar.hidden = false; bar.replaceChildren(); bar.classList.toggle("planning", !!B.planning);
  var seen = {}, key = function (u) { var k = (u.side === "foe" ? "f" : "a") + (u.side === "foe" ? B.foes : B.party).indexOf(u); seen[k] = (seen[k] || 0) + 1; return seen[k]; };
  // the one acting now
  var side = now.side === "foe" ? "tfoe" : "tally", big = el("div", "tnow " + side + (now.boss ? " boss" : "") + (now.elite ? " elite" : ""));
  big.append(tordFrame(now, 0, "big"));
  var info = el("div", "tinfo"), nm = el("div", "tname");
  var lv = tordLv(now); if (lv) nm.append(el("span", "tlv", String(lv)));
  nm.append(el("span", "tnm", String(now.name || "")));
  info.append(nm); big.append(info);
  // the acting one's statuses, each with its name, so no icon is a mystery
  var sts = el("div", "tsts");
  try { Object.keys(stOf(now)).forEach(function (k) { var ic = typeof stIcon === "function" ? stIcon(k, 14) : null; if (ic) sts.append(ic); sts.append(el("i", "stn", (STATUS[k] || {name: k}).name)); }); } catch (e) {}
  if (sts.children.length) big.append(sts);
  bar.append(big);
  // the turns after it
  var q = el("div", "tq"), list = order.slice(), skip = !B.planning && list[0] === now;
  if (skip) list.shift();
  list.slice(0, 9).forEach(function (u) {
    var s = u.side === "foe" ? "tfoe" : "tally", c = el("div", "tc " + s + (u.elite ? " elite" : "") + (u.boss ? " boss" : "") + (B.planning && u === now ? " me" : ""));
    if (u.side !== "foe" && u.cmd && cmdPrio(u.cmd) > 0) c.classList.add("fast");
    c.append(tordFrame(u, key(u)));
    var pc = el("b", "tpct"), pf = el("i"); pf.style.width = tordPct(u) + "%"; pc.append(pf, el("span", "", tordPct(u) + "%")); c.append(pc);
    q.append(c);
  });
  bar.append(q);
  // only whole cards: drop the ones that would be cut off at the edge
  try {
    var edge = q.getBoundingClientRect().right + 1;
    for (var k = q.children.length - 1; k > 0 && q.children[k].getBoundingClientRect().right > edge; k--) q.children[k].remove();
  } catch (e) {}
};
// heroes glow when their ultimate is ready (Limit 100% or more)
var _bdrawUlt = bdraw;
bdraw = function () {
  _bdrawUlt.apply(this, arguments);
  if (!B) return; var hs = $("heroes"); if (!hs) return;
  var slots = hs.querySelectorAll(".hs");
  B.party.slice().reverse().forEach(function (u, i) { var d = slots[i]; if (d) d.classList.toggle("ultready", u.hp > 0 && !u.mon && (u.lim || 0) >= 100); }); // the row is drawn right to left
};
