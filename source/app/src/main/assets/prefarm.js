"use strict";
/* v0.73 (Chat B): owner, 26 Dec 2026: "the level reduction is not enough" and "make it so that you can prefarm the requirements to the next advancement".
   Hero.java now keeps 20% of battle XP at the level where your next class waits, half as much for each level past it (never under 1%),
   and counts the next rank's steps (and the ascension quest's) from the moment you take a rank, before its level.
   Here: the Skills screen shows that early progress on the trial cards, and the XP notes give the real percentage. */
function pfRows(card, q, lead) {
  if (!card || !q || !q.early || !(q.steps || []).length || card.querySelector(".pfearly")) return;
  var note = el("p", "pfearly", lead); // a <p>: the restyled trial cards hide their <small> lines
  card.append(note);
  q.steps.forEach(function (x) {
    var row = el("div", "qstep" + (x.n >= x.need ? " done" : ""));
    row.append(el("span", "", x.t), el("i", "", (+x.n).toLocaleString() + " / " + (+x.need).toLocaleString()));
    card.append(row);
  });
}

(function () {
  var st0 = document.createElement("style");
  st0.textContent = "#game .gcard p.pfearly{font-size:12px;line-height:1.35;font-weight:700;margin:6px 0 4px}";
  document.head.append(st0);
})();
var _skillsTabPf = skillsTab;
skillsTab = function (b, st) {
  var r = _skillsTabPf.apply(this, arguments);
  try {
    var s = st.stats || {}, rk = s.rank != null ? s.rank : 1, q = st.rankQuest || {}, a = st.ascension || {};
    if (rk === 0 || rk === 2) pfRows(b.querySelector(".gcard.ladder"), q, "Prepare now: these already count, and the trial opens at level " + q.level + ".");
    if (rk === 1 && !a.ascended) pfRows(b.querySelector(".gcard.asc"), a, "Prepare now: these already count, and the quest opens at level " + (a.level || 30) + ".");
    // the XP note says how much is kept
    var w = b.querySelector(".gcard.xphalf");
    if (w && st.xpBrake != null && st.xpBrake < 100) {
      var wb = w.querySelector("b"), ws = w.querySelector("small");
      if (wb) wb.textContent = "XP slowed to " + st.xpBrake + "%";
      if (ws) ws.textContent = "You have reached the level for your next class. Until you take it, battles give only " + st.xpBrake +
        "% XP (halved again with every level past it) and auto-battles give none.";
    }
  } catch (e) { console.error("prefarm", e); }
  return r;
};

var _battleEndPf = battleEnd;
battleEnd = function (won, ran) {
  var orig = gcall, got = null;
  gcall = function (a, args) { var r = orig(a, args); if (a === "end") got = r; return r; };
  try { _battleEndPf.apply(this, arguments); } finally { gcall = orig; }
  try {
    var res = got && (got.result || got), p = document.querySelector("#bresult p.sharexp");
    if (won && res && res.halved && res.brake != null && p && /XP halved/.test(p.textContent))
      p.textContent = "XP slowed to " + res.brake + "%: your next class is waiting. Take it in the Skills tab.";
  } catch (e) {}
};
