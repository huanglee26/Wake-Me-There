"use strict";
/* v0.54: skills in dungeon (real-time) battles.
   - Loadout: choose up to 4 skills per hero for these battles (saved); chosen skills fill the buttons and lead the AI.
   - SP: battles start with at least half SP; basic hits and Breaks give SP back.
   - Ultimates: a Limit gauge fills as you deal and take blows and on every Break. Full, the ultimate is ready; duo techs pair
     your hero with a recruit (half a gauge each). Allies unleash theirs on their own unless told to hold.
   - Hints: a skill glows when the target is weak to it. Orders per ally: Attack, Support or Hold.
   - Combo window: after a Break (everyone) or a well-timed dodge (that hero), skills hit 25% harder for a moment. */

var RTL = {};
try { RTL = JSON.parse(localStorage.getItem("wmt.rtload") || "{}") || {}; } catch (e) { RTL = {}; }
function rtlSave() { try { localStorage.setItem("wmt.rtload", JSON.stringify(RTL)); } catch (e) {} }
function rtlKey(u) { return u.rid || (u.mon ? "pet:" + u.mon : "hero"); }
function rtlEligible(u) { return (u.skills || []).filter(function (id) { return typeof rtSkill === "function" && rtSkill(id); }); }

// ---------- the loadout sheet (opened from the dungeon entrance) ----------
function rtLoadoutSheet(onDone) {
  var party = [];
  try { party = [unitFromHero(G.st)].concat((G.st.team || []).map(allyUnit)); } catch (e) {}
  var ov = el("div", "dgsheet"), box = el("div", "dgsbox rtlbox");
  box.append(el("h2", "", "Battle skills"), el("p", "dgsub", "Choose up to 4 skills for each hero in dungeon battles."));
  party.forEach(function (u) {
    var key = rtlKey(u), all = rtlEligible(u), pick = (RTL[key] || []).filter(function (id) { return all.indexOf(id) >= 0; });
    if (!pick.length) pick = all.slice(0, 4);
    var sec = el("div", "rtlhero"), chips = el("div", "rtlchips");
    sec.append(el("b", "", u.name + " · " + pick.length + "/4"));
    var draw = function () {
      chips.replaceChildren(); sec.firstChild.textContent = u.name + " · " + pick.length + "/4";
      if (!all.length) chips.append(el("small", "", "No skills for these battles yet."));
      all.forEach(function (id) {
        var x = gcat().skills[id], on = pick.indexOf(id) >= 0, c = btn("", function () {
          if (on) { if (pick.length <= 1) return toast("Keep at least one skill."); pick.splice(pick.indexOf(id), 1); } else if (pick.length < 4) pick.push(id); else return toast("Four skills at most. Remove one first.");
          RTL[key] = pick.slice(); draw();
        });
        c.className = "rtlchip" + (on ? " on" : ""); c.append(el("b", "", x ? x.name : id), el("small", "", (x && x.sp ? x.sp : 0) + " SP"));
        chips.append(c);
      });
    };
    draw(); sec.append(chips); box.append(sec);
  });
  var done = btn("Done", function () { rtlSave(); ov.remove(); if (onDone) onDone(); }); done.className = "dgclose"; box.append(done);
  ov.append(box); document.body.append(ov);
}
// the entrance sheet gets a Battle skills button
(function () {
  var _start = dungeonStart;
  dungeonStart = function (opt) {
    var r = _start.apply(this, arguments);
    if (!(opt && opt.diff)) setTimeout(function () {
      var box = document.querySelector(".dgsheet .dgsbox"); if (!box || box.querySelector(".rtlopen")) return;
      var b = btn("", function () { rtLoadoutSheet(); }); b.className = "rtlopen"; b.append(el("b", "", "Battle skills"), el("small", "", "Choose each hero's skills"));
      var last = box.querySelector(".plain"); box.insertBefore(b, last);
    }, 0);
    return r;
  };
})();

// ---------- battle start: loadout order, SP floor, gauges ----------
var RTX = {order: {}, combo: 0};
(function () {
  var _rs = rtStart;
  rtStart = function () {
    try {
      (window.B && B.party || []).forEach(function (u) {
        if (u.side === "foe") return;
        var pick = (RTL[rtlKey(u)] || []).filter(function (id) { return (u.skills || []).indexOf(id) >= 0; });
        if (pick.length) u.skills = pick.concat((u.skills || []).filter(function (id) { return pick.indexOf(id) < 0; }));
        if (u.msp) u.sp = Math.max(u.sp || 0, Math.round(u.msp * .5)); // never start a dungeon fight drained
        u.lim = Math.min(100, u.lim || 0);
      });
    } catch (e) {}
    RTX.combo = 0;
    var r = _rs.apply(this, arguments);
    try { (RT.units || []).forEach(function (m) { if (m.side === "hero") m.comboUntil = 0; }); } catch (e) {}
    return r;
  };
})();

// ---------- SP and gauge from fighting ----------
function rtxLim(u, n) { if (!u || u.hp <= 0) return; u.lim = Math.min(100, (u.lim || 0) + n); }
(function () {
  var _hit = rtHit;
  rtHit = function (m, t, x, type) {
    var hp0 = t && t.u ? t.u.hp : 0;
    var r = _hit.apply(this, arguments);
    try {
      var d = hp0 - (t && t.u ? t.u.hp : hp0);
      if (d > 0 && m && m.side === "hero") rtxLim(m.u, x && x.ult ? 0 : 2.5);
      if (d > 0 && t && t.side === "hero") rtxLim(t.u, d / Math.max(1, t.u.mhp) * 60);
    } catch (e) {}
    return r;
  };
  var _basic = rtBasic;
  rtBasic = function (m) {
    var r = _basic.apply(this, arguments);
    if (r && m && m.side === "hero" && m.u.msp) m.u.sp = Math.min(m.u.msp, (m.u.sp || 0) + Math.max(1, Math.round(m.u.msp * .02)));
    return r;
  };
  var _float = rtFloat;
  rtFloat = function (m, txt, cls) {
    if (cls === "break" && window.RT && RT.units) { // a Break: SP and gauge for the party, and a combo window
      RT.units.forEach(function (o) { if (o.side === "hero" && o.u.hp > 0) { if (o.u.msp) o.u.sp = Math.min(o.u.msp, (o.u.sp || 0) + Math.round(o.u.msp * .08)); rtxLim(o.u, 12); } });
      RTX.combo = RT.t + 3; setTimeout(function () { if (window.RT && RT.on) rtBanner("Chain! Skills +25%", 900); }, 350);
    }
    return _float.apply(this, arguments);
  };
  var _dodge = rtDodge;
  rtDodge = function () {
    var m = RT.ctl, before = m && m.dodgeCd;
    var r = _dodge.apply(this, arguments);
    if (m && m.dodgeCd !== before) m.dodgeAt = RT.t;
    return r;
  };
  // a dodge that makes a blow miss opens that hero's combo window
  var _float2 = rtFloat;
  rtFloat = function (m, txt, cls) {
    if (txt === "Evaded" && m && m.side === "hero" && m.dodgeAt && RT.t - m.dodgeAt < .6) { m.comboUntil = RT.t + 2.5; setTimeout(function () { if (window.RT && RT.on) _float2(m, "Counter chance!", "skill"); }, 200); }
    return _float2.apply(this, arguments);
  };
})();
// combo bonus on skills (wraps the dungeon damage hook)
(function () {
  var _dm = typeof rtDmgMul === "function" ? rtDmgMul : function () { return 1; };
  rtDmgMul = function (m, t, x) {
    var k = _dm.apply(this, arguments);
    if (m && m.side === "hero" && x && x.name && (RT.t < RTX.combo || RT.t < (m.comboUntil || 0))) k *= 1.25;
    return k;
  };
})();

// ---------- ultimates and duo techs ----------
function rtxUlt(u) {
  var x = null;
  if (u.rid && window.RECRUIT && RECRUIT[u.rid]) x = RECRUIT[u.rid].ult;
  else if (!u.mon && typeof limitOf === "function") x = limitOf(u.job);
  if (!x && !u.mon && window.JOB_LIMIT) x = JOB_LIMIT[u.job];
  if (!x) x = {name: "Overdrive", kind: "hit", type: "weapon", pow: 1.4, hits: 3, to: "one"};
  return x;
}
function rtxDuoPartner(m) {
  if (!m || (m.u.lim || 0) < 50) return null;
  var c = RT.units.filter(function (o) { return o !== m && o.side === "hero" && o.u.hp > 0 && o.u.rid && window.RECRUIT && RECRUIT[o.u.rid] && RECRUIT[o.u.rid].duo && (o.u.lim || 0) >= 50; });
  return c.sort(function (a, b) { return (b.u.lim || 0) - (a.u.lim || 0); })[0] || null;
}
function rtxCut(text, sub) {
  var c = $("rtcut"); if (!c) { c = el("div"); c.id = "rtcut"; ($("rtb") || document.body).append(c); }
  c.replaceChildren(el("b", "", text), el("small", "", sub || "")); c.className = ""; void c.offsetWidth; c.className = "show";
  var f = $("rtfield"); if (f) { f.classList.remove("ultflash"); void f.offsetWidth; f.classList.add("ultflash"); }
  if (typeof sfx === "function") sfx("light");
}
/** Unleash an ultimate (or a duo tech with partner). */
function rtxUnleash(m, x, partner) {
  if (!m || !x || !RT.on) return;
  if (partner) { m.u.lim -= 50; partner.u.lim -= 50; } else m.u.lim = 0;
  if (!partner && !m.u.rid && !m.u.mon) { try { var k = "wmt.limit." + m.u.job; localStorage.setItem(k, (+localStorage.getItem(k) || 0) + 1); } catch (e) {} } // evolves the class's Limit, as in turn battles
  rtxCut(x.name, partner ? m.u.name.split(" ")[0] + " & " + partner.u.name.split(" ")[0] : m.u.name.split(" ")[0]);
  rtAnim(m, "cast"); if (partner) rtAnim(partner, "cast");
  var foes = rtAlive(RT.units.filter(function (o) { return o.side === "foe" && !(o.enter > 0); })), team = rtAlive(RT.units.filter(function (o) { return o.side === "hero"; }));
  var types = String(x.type || "").split(","), ty = types[0] === "weapon" ? String(m.u.wtype || "").split(",")[0] : types[Math.floor(Math.random() * types.length)];
  var hitX = {name: x.name, ult: true, kind: x.kind === "magic" ? "magic" : "hit", pow: (x.pow || 1) * 1.6, type: ty};
  setTimeout(function () {
    if (!RT.on) return;
    if (x.kind === "revive" || x.kind === "heal") {
      RT.units.filter(function (o) { return o.side === "hero"; }).forEach(function (o) {
        if (o.u.hp <= 0 && x.kind === "revive") { o.u.hp = Math.round(o.u.mhp * .6); o.dying = 0; o.el.classList.remove("dead"); rtFloat(o, "+" + o.u.hp, "heal"); }
        else if (o.u.hp > 0) { var n = x.full ? Math.round(o.u.mhp * .45) : Math.round(rtStat(m.u, "mag") * (x.pow || .8) * 2.6 + 20); o.u.hp = Math.min(o.u.mhp, o.u.hp + n); rtFloat(o, "+" + n, "heal"); }
        rtFx(o, "heal");
      });
    } else if (foes.length) {
      var hits = x.hits || 1, list = x.to === "all" ? foes : x.to === "rnd" ? null : [m.focus && m.focus.u.hp > 0 ? m.focus : rtNearest(m, foes)];
      for (var h = 0; h < hits; h++) (function (h) {
        setTimeout(function () {
          if (!RT.on) return;
          var alive = rtAlive(RT.units.filter(function (o) { return o.side === "foe" && !(o.enter > 0); })); if (!alive.length) return;
          var tg = list ? list.filter(function (o) { return o.u.hp > 0; }) : [alive[Math.floor(Math.random() * alive.length)]];
          tg.forEach(function (t) {
            rtHit(m, t, hitX, ty);
            if (x.st && t.u.hp > 0 && Math.random() < (x.ch != null ? x.ch : .5)) rtAil(t, x.st);
            if (x.brk && t.u.sh > 0) { t.u.sh = Math.max(0, t.u.sh - x.brk); if (!t.u.sh && !(t.u.broken > 0)) { t.u.broken = 1; t.brokeUntil = RT.t + 5; t.stun = RT.t + 5; rtFloat(t, "BREAK!", "break"); } }
          });
        }, h * 110);
      })(h);
      if (x.steal) { B.stolen = (B.stolen || 0) + x.steal; rtFloat(m, "+" + x.steal + " Lumens", "skill"); }
    }
    if (x.buff) team.forEach(function (o) { Object.keys(x.buff).forEach(function (k) { o.u.rt.buff[k] = {m: x.buff[k], until: RT.t + 15}; }); rtFx(o, "buff"); });
    if (x.shield) foes.forEach(function (t) { if (t.u.sh > 0) t.u.sh = Math.max(0, t.u.sh - x.shield); });
    rtShake();
  }, 450);
  rtSkills();
}
// allies unleash theirs on their own (unless told to hold)
(function () {
  var _ally = rtAlly;
  rtAlly = function (m, dt, foes, team) {
    if (m !== RT.ctl && m.side === "hero" && (m.u.lim || 0) >= 100 && (RTX.order[rtlKey(m.u)] || "attack") !== "hold" && foes.length && !RT.over) {
      var x = rtxUlt(m.u), helps = x.kind === "revive" || x.kind === "heal";
      if (!helps || team.some(function (o) { return o.u.hp < o.u.mhp * .5; }) || RT.units.some(function (o) { return o.side === "hero" && o.u.hp <= 0; })) { rtxUnleash(m, x); return; }
    }
    return _ally.apply(this, arguments);
  };
})();
// orders: Attack (damage skills), Support (healing and buffs), Hold (no skills)
(function () {
  var _ai = rtAiSkill;
  rtAiSkill = function (m, foes, team) {
    var o = RTX.order[rtlKey(m.u)] || "attack";
    if (o === "hold") return false;
    var keep = m.u.skills, want = o === "support" ? /heal|cure|revive|buff/ : null;
    if (want) m.u.skills = (keep || []).filter(function (id) { var x = rtSkill(id); return x && want.test(x.kind); });
    try { return _ai.apply(this, arguments); } finally { m.u.skills = keep; }
  };
})();

// ---------- the buttons: ultimate and duo, weak-spot glow, combo glow ----------
(function () {
  var _sk = rtSkills;
  rtSkills = function () {
    _sk.apply(this, arguments);
    var box = $("rtskills"), m = RT.ctl; if (!box || !m) return;
    var row = box.querySelector(".rtultrow");
    if (!row || row._for !== m) {
      if (row) row.remove();
      row = el("div", "rtultrow"); row._for = m;
      var x = rtxUlt(m.u), u = el("button", "rtult"); u.append(el("i", "rtfill"), el("b", "", x.name), el("small", "", "Ultimate"));
      u.addEventListener("pointerdown", function (e) { e.preventDefault(); if ((m.u.lim || 0) >= 100) rtxUnleash(m, rtxUlt(m.u)); else rtFloat(m, "Gauge " + Math.floor(m.u.lim || 0) + "%", "miss"); });
      var d = el("button", "rtduo"); d.append(el("b", "", "Duo"), el("small", "", ""));
      d.addEventListener("pointerdown", function (e) { e.preventDefault(); var p = rtxDuoPartner(m); if (p) rtxUnleash(m, RECRUIT[p.u.rid].duo, p); });
      row.append(u, d); box.insertBefore(row, box.firstChild);
    }
    var lim = Math.floor(m.u.lim || 0), ub = row.querySelector(".rtult"), db = row.querySelector(".rtduo"), p = rtxDuoPartner(m);
    ub.querySelector(".rtfill").style.width = lim + "%"; ub.classList.toggle("ready", lim >= 100); ub.querySelector("small").textContent = lim >= 100 ? "Ultimate · Ready" : "Ultimate · " + lim + "%";
    db.hidden = !p; row.classList.toggle("duo", !!p); if (p) { db.querySelector("small").textContent = "with " + p.u.name.split(" ")[0]; db.querySelector("b").textContent = RECRUIT[p.u.rid].duo.name; }
    // weak-spot and combo glow on the skill buttons
    var foes = rtAlive(RT.units.filter(function (o) { return o.side === "foe" && !(o.enter > 0); })), tg = m.focus && m.focus.u.hp > 0 ? m.focus : rtNearest(m, foes), combo = RT.t < RTX.combo || RT.t < (m.comboUntil || 0);
    [].forEach.call(box.querySelectorAll(".rtsk"), function (b) {
      var sx = rtSkill(b._id), weak = false;
      if (sx && tg && tg.u.weak && /hit|magic/.test(sx.kind)) { var ts = typeof hitTypes === "function" ? hitTypes(m.u, sx.kind === "magic" ? sx : {kind: sx.kind, type: sx.type}) : [sx.type]; weak = ts.some(function (q) { return tg.u.weak.indexOf(q) >= 0; }); }
      if (!b.querySelector(".rtweak")) b.append(el("span", "rtweak", "Weak")); b.classList.toggle("weak", weak); b.classList.toggle("combo", combo && /hit|magic/.test((sx || {}).kind || ""));
    });
  };
})();
// order tag and Limit bar on each portrait (tap the tag to cycle Attack, Support, Hold)
(function () {
  var NAMES = {attack: "Atk", support: "Sup", hold: "Hold"}, NEXT = {attack: "support", support: "hold", hold: "attack"};
  var _party = rtParty;
  rtParty = function () {
    var r = _party.apply(this, arguments);
    try {
      [].forEach.call($("rtparty").children, function (cell) {
        var m = cell._m, t = cell.querySelector(".rtpt"); if (!m || !t || t.querySelector(".rtpb.lim")) return;
        var lb = el("div", "rtpb lim", ""); lb.append(el("i")); t.append(lb);
        if (m.u.pet || m.u.mon || !m.u.rid) return; // orders for recruits
        var key = rtlKey(m.u), o = el("span", "rtord", NAMES[RTX.order[key] || "attack"]);
        o.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); RTX.order[key] = NEXT[RTX.order[key] || "attack"]; o.textContent = NAMES[RTX.order[key]]; o.className = "rtord " + RTX.order[key]; rtFloat(m, {attack: "Attack", support: "Support", hold: "Hold"}[RTX.order[key]], "skill"); });
        o.className = "rtord " + (RTX.order[key] || "attack"); var nm = t.querySelector("b"), row = el("span", "rtpn"); t.insertBefore(row, nm); row.append(nm, o);
      });
    } catch (e) {}
    return r;
  };
  var _bars = rtPartyBars;
  rtPartyBars = function () {
    _bars.apply(this, arguments);
    [].forEach.call($("rtparty").children, function (cell) { var i = cell.querySelector(".lim i"); if (i && cell._m) { var l = cell._m.u.lim || 0; i.style.width = l + "%"; cell.classList.toggle("limfull", l >= 100); } });
  };
})();
