/* v0.35: bigger class changes and a wider skill tree.
 *  - Every advanced class: a class art at once (no SP, ready again after 4 turns), two more skills at Lv 38 and 46,
 *    a legend skill at Legendary rank, on top of its stat boost, class skill and passive.
 *  - Recruits pick a class when they ascend and get the same kit.
 *  - Crossroads in every skill tree: bridges that open from either of two branches, their skills, deep links between
 *    the ends of branches, and a Keystone for any two crossroads skills. Builds can wander across the whole tree.
 *  - Past the level where your next class waits, XP is halved until you take it. */

function kitOf(cid) { return (gcat().kits || {})[cid]; }
function kitText(cid) {
  var k = kitOf(cid), sk = gcat().skills; if (!k) return "";
  var nm = function (id) { return (sk[id] || {}).name || id; };
  return "Art: " + nm(k.art) + " · Lv 38: " + nm(k.skills[0][1]) + " · Lv 46: " + nm(k.skills[1][1]) + " · Legend: " + nm(k.legend);
}
function nodeOpen(n, mine) {
  if (n.need && mine.indexOf(n.need) < 0) return false;
  if (n.needAny) { var got = n.needAny.filter(function (q) { return mine.indexOf(q) >= 0; }).length; if (got < (n.needN || 1)) return false; }
  return true;
}
function nodeName(job, id) { var t = gcat().trees[job]; var n = t && t.nodes.filter(function (x) { return x.id === id; })[0]; return n ? n.name : id; }

var _skillsTabC2 = skillsTab;
skillsTab = function (b, st) {
  var r = _skillsTabC2.apply(this, arguments);
  try {
    var h = st.hero, s = st.stats, cat = gcat(), tree = cat.trees[h.job], mine = h.tree || [];
    // the class picks and the ascended card name the whole kit
    [].forEach.call(b.querySelectorAll(".classpick"), function (x, i) {
      var c = (cat.classes[h.job] || [])[i]; if (!c) return;
      var sm = x.querySelector("small"); if (sm) sm.textContent += " · " + kitText(c.id); // the Trait is named by passives.js
    });
    var ascSm = b.querySelector(".gcard.asc small");
    if (s.cls && ascSm) ascSm.textContent = "Your class has evolved: a stat boost, 3 more skill points, a class skill, a passive and a class art. " + kitText(s.cls) + ".";
    if (st.xpHalved) {
      var warn = el("div", "gcard xphalf");
      warn.append(el("b", "", "XP halved"), el("small", "", "You have reached the level for your next class. Until you take it, battles give half XP and auto-battles give none."));
      var asc = b.querySelector(".gcard.asc"); if (asc) asc.after(warn); else b.prepend(warn);
    }
    // the crossroads
    var cross = (tree && tree.nodes || []).filter(function (n) { return n.cross; });
    if (cross.length && b.querySelector(".tree")) { // v0.45: no old tree in view, no crossroads
      var grid = b.querySelector(".tree"), box = el("div", "crossroads");
      box.append(el("h2", "", "Crossroads"));
      box.append(el("p", "sub", "Paths between the branches: a bridge opens from either branch it joins, so you can cross over to build your own way. Deep links join the ends of two branches, and the Keystone needs any two crossroads skills."));
      var row = el("div", "crossgrid");
      cross.forEach(function (n) {
        var have = mine.indexOf(n.id) >= 0, open = !have && nodeOpen(n, mine);
        var x = el("button", "node cross" + (have ? " have" : open ? " open" : " locked"));
        x.append(n.skill ? ico(skillIco(skillOf(n.skill)), 22) : (rico("t_tree", 22) || ico("star", 22)), el("span", "", n.name));
        var req = n.needAny ? (n.needN > 1 ? "Any " + n.needN + " of: " : "Either: ") + n.needAny.map(function (q) { return nodeName(h.job, q); }).join(" / ") : n.need ? "After " + nodeName(h.job, n.need) : "";
        x.append(el("small", "req", req));
        x.onclick = function () { nodeCard(n, have, open, s.points); };
        if (n.skill && typeof holdTip === "function") holdTip(x, function () { return skillOf(n.skill); });
        row.append(x);
      });
      box.append(row);
      if (grid) grid.after(box); else b.append(box);
    }
  } catch (e) { console.error("crossroads", e); }
  return r;
};
// the node card says which nodes open a crossroads one
var _nodeCardC2 = nodeCard;
nodeCard = function (n, have, open, points) {
  _nodeCardC2.apply(this, arguments);
  if (!n.needAny || have) return;
  var p = [].slice.call(document.querySelectorAll(".dexcard .gcard p")).filter(function (q) { return /Learn the one above/.test(q.textContent); })[0];
  if (p) p.textContent = (n.needN > 1 ? "Learn any " + n.needN + " of " : "Learn either ") + n.needAny.map(function (q) { return nodeName(G.st.hero.job, q); }).join(" or ") + " first.";
};

// ---------- recruits pick their class ----------
function allyAscPick(k, r) {
  var job = (G.st.recruits && G.st.recruits[k] && G.st.recruits[k].job) || (r && r.job);
  var cs = gcat().classes[job] || [];
  var box = el("div", "dexcard"), inner = el("div", "gcard");
  inner.append(el("h3", "", (r && r.name || "Adventurer") + " ascends"), el("p", "sub", "Choose their class. It brings a stat boost, a class skill, a class art and more skills as they level."));
  cs.forEach(function (c) {
    var x = btn("", function () {
      var res = gcall("allyAscend", {id: k, cls: c.id}); box.remove();
      if (!res.error) { toast((r && r.name || "They") + " is now a " + c.name + "!"); gameDraw(); }
    });
    x.append(el("b", "", c.name), el("small", "", c.about + " · " + bonusText(c.bonus) + " · " + kitText(c.id)));
    x.className = "classpick"; inner.append(x);
  });
  inner.append(btn("Back", function () { box.remove(); }));
  box.append(inner); box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box);
}

// ---------- class arts: a cooldown instead of SP ----------
var _doActionC2 = doAction;
doAction = function (u, x, targets, boost) {
  var r = _doActionC2.apply(this, arguments);
  if (x && x.cd && u.side !== "foe") { u.cds = u.cds || {}; u.cds[x.id] = x.cd; floatTxt(u, "Class Art!", "#ffd76a"); }
  return r;
};
var _nextRoundC2 = nextRound;
nextRound = function () {
  if (B && !B.planning) B.party.forEach(function (u) { if (u.cds) Object.keys(u.cds).forEach(function (k) { if (u.cds[k] > 0) u.cds[k]--; }); });
  return _nextRoundC2.apply(this, arguments);
};
// the phone's recruits leave an art alone while it cools down
var _allyActC2 = allyAct;
allyAct = function (u) {
  if (!u.cmd && u.cds && u.skills) {
    var keep = u.skills; u.skills = keep.filter(function (k) { return !(u.cds[k] > 0); });
    try { return _allyActC2.apply(this, arguments); } finally { u.skills = keep; }
  }
  return _allyActC2.apply(this, arguments);
};
var _skillLongC2 = skillLong;
skillLong = function (x) {
  var d = _skillLongC2.apply(this, arguments);
  if (x.cd) d.lines.unshift("Class Art: 0 SP. Cooldown " + x.cd + " turns.");
  return d;
};

// ---------- the battle result says when XP was halved ----------
var _battleEndC2 = battleEnd;
battleEnd = function (won, ran) {
  var orig = gcall, got = null;
  gcall = function (a, args) { var r = orig(a, args); if (a === "end") got = r; return r; };
  try { _battleEndC2.apply(this, arguments); } finally { gcall = orig; }
  try {
    var res = got && (got.result || got), box = $("bresult").firstElementChild;
    if (won && res && res.halved && box) {
      var p = el("p", "sharexp", "XP halved: your next class is waiting. Take it in the Skills tab.");
      var g = box.querySelector(".gbig"); if (g) g.before(p); else box.append(p);
    }
  } catch (e) {}
};
