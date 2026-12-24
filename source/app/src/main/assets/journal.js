"use strict";
/* v0.63: character depth. The Journal (records, milestones, habit talents, friends), friendship on the map card
   (a daily chat, story chapters at Lv 3, 6 and 9) and Bonded duo techs at friendship Lv 10 (+25% power). */
var JR = {tab: 0};
var JR_MS = {win1: "First victory", win100: "100 victories", win1000: "1,000 victories", boss1: "First boss defeated", boss25: "25 bosses defeated",
  dun1: "First dungeon cleared", dun10: "10 dungeons cleared", dun50: "50 dungeons cleared", seal1: "First monster sealed", card50: "50 monster cards", card150: "150 monster cards",
  lv10: "Reached Lv 10", lv25: "Reached Lv 25", lv50: "Reached Lv 50", lv75: "Reached Lv 75", lv100: "Reached Lv 100",
  km100: "Travelled 100 km", km1000: "Travelled 1,000 km", st100k: "Walked 100,000 steps", st1m: "Walked 1,000,000 steps", trip10: "10 stops reached", trip100: "100 stops reached", rec1: "First adventurer joined"};
var JR_ICO = "M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM17 7h2v13h-2M8 8h6M8 12h6";
function jrName(id) { var r = window.RECRUIT && RECRUIT[id]; return (r && r.name) || ((G.st.recruits || {})[id] || {}).name || id; }
function jrSrw(id) { var r = window.RECRUIT && RECRUIT[id], rc = (G.st.recruits || {})[id] || {}; return srwCanvas(r && r.srw ? r.srw : srwOf(rc.look, rc.job), "down", 40); }
function jrHearts(lv) { return "♥".repeat(Math.ceil(lv / 2)); }
function jrDate(t) { return t ? new Date(t).toLocaleDateString() : ""; }

function jrOpen(tab) {
  var g = gcall("journal"); if (!g || g.error || !g.journal) return toast((g && g.error) || "The journal is closed"); var r = g.journal;
  if (tab != null) JR.tab = tab;
  var old = document.querySelector(".jrnl"); if (old) old.remove();
  var ov = el("div", "jrnl"), card = el("div", "jrcard"), head = el("div", "jrhead"), seg = el("div", "jrseg"), body = el("div", "jrbody");
  head.append(el("h3", "", (G.st.hero.name || "Hero") + "'s Journal"));
  var x = btn("Close", function () { ov.remove(); }); x.className = "jrclose"; head.append(x);
  ["Records", "Milestones", "Talents", "Friends"].forEach(function (t, i) { var b = btn(t, function () { JR.tab = i; draw(); }); b.setAttribute("aria-pressed", JR.tab === i); seg.append(b); });
  card.append(head, seg, body); ov.append(card); document.body.append(ov);
  ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
  function draw() {
    [].forEach.call(seg.children, function (b, i) { b.setAttribute("aria-pressed", JR.tab === i); });
    body.replaceChildren(); body.scrollTop = 0;
    [jrRecords, jrMilestones, jrTalents, jrFriends][JR.tab](body, r);
  }
  draw();
}
function jrRecords(b, r) {
  var R = r.records || {}, g = el("div", "jrgrid");
  [["Level", R.level], ["Victories", R.wins], ["Bosses defeated", R.bosses], ["Dungeons cleared", R.dungeons], ["Monsters sealed", R.seals], ["Monster cards", R.cards],
   ["Adventurers", R.recruits], ["Steps walked", R.steps], ["Distance travelled", (R.km || 0).toLocaleString() + " km"], ["Stops reached", R.trips], ["Quests finished", R.quests],
   ["Lands visited", R.lands], ["Shrines visited", R.shrines], ["Night victories", R.nights], ["Tower best", R.towerBest ? "Floor " + R.towerBest : "—"]].forEach(function (x) {
    var c = el("div", "jrrec"); c.append(el("small", "", x[0]), el("b", "", typeof x[1] === "number" ? x[1].toLocaleString() : String(x[1] == null ? 0 : x[1]))); g.append(c);
  });
  b.append(g);
  if (R.since) b.append(el("p", "jrsub", "Adventuring since " + jrDate(R.since)));
}
function jrMilestones(b, r) {
  var M = r.milestones || {}, list = [];
  Object.keys(JR_MS).forEach(function (k) { list.push({name: JR_MS[k], at: M[k] || 0}); });
  Object.keys(M).filter(function (k) { return k.indexOf("bff:") === 0; }).forEach(function (k) { list.push({name: "Best friends with " + jrName(k.slice(4)), at: M[k]}); });
  Object.keys(r.titleAt || {}).forEach(function (t) { list.push({name: "Title: " + t, at: r.titleAt[t]}); });
  var got = list.filter(function (x) { return x.at; }).sort(function (a, c) { return c.at - a.at; }), left = list.filter(function (x) { return !x.at; });
  b.append(el("p", "jrhead2", got.length + " reached"));
  got.forEach(function (x) { var row = el("div", "jrms"); row.append(el("i", "jrdot"), el("b", "", x.name), el("small", "", jrDate(x.at))); b.append(row); });
  if (left.length) { b.append(el("p", "jrhead2", "Still ahead")); left.forEach(function (x) { var row = el("div", "jrms left"); row.append(el("i", "jrdot"), el("b", "", x.name)); b.append(row); }); }
}
function jrTalents(b, r) {
  b.append(el("p", "jrsub", "Habit talents grow from real life. Each has 5 levels."));
  (r.talents || []).forEach(function (t) {
    var c = el("div", "jrtal" + (t.lv ? "" : " zero")), top = el("div", "jrtaltop");
    top.append(el("b", "", t.name), el("span", "jrlv", "Lv " + t.lv + "/5"));
    c.append(top, el("small", "jrfx", t.fx));
    var pct = t.lv >= 5 ? 100 : Math.max(0, Math.min(100, Math.round((t.v - t.prev) / Math.max(1, t.next - t.prev) * 100)));
    var bar = el("div", "jrbar"), i = el("i"); i.style.width = pct + "%"; bar.append(i); c.append(bar);
    c.append(el("small", "jrnext", t.lv >= 5 ? "Mastered · " + Number(t.v).toLocaleString() + " " + t.of : Number(t.v).toLocaleString() + " / " + Number(t.next).toLocaleString() + " " + t.of));
    b.append(c);
  });
}
function jrFriends(b, r) {
  var F = r.friends || {}, rs = G.st.recruits || {}, ids = Object.keys(rs).filter(function (id) { return rs[id] && rs[id].joined && F[id]; });
  if (!ids.length) { b.append(el("p", "jrsub", "Recruit adventurers and they appear here. Fight beside them, walk with them on your team, clear dungeons together and chat with them on the map to grow closer.")); return; }
  b.append(el("p", "jrsub", "Battles won together, steps walked as a team, dungeons cleared and a daily chat on the map all bring you closer. Stories open at Lv 3, 6 and 9. At Lv 10, duo techs become Bonded."));
  ids.sort(function (a, c) { return F[c].pts - F[a].pts; }).forEach(function (id) {
    var f = F[id], c = el("div", "jrfr"), top = el("div", "jrfrtop"), t = el("span");
    t.append(el("b", "", jrName(id)), el("small", "", "Friendship Lv " + f.lv + "/10 " + jrHearts(f.lv) + (f.lv >= 10 ? " · Bonded" : "")));
    top.append(jrSrw(id), t); c.append(top);
    var pct = f.lv >= 10 ? 100 : Math.round((f.pts - f.prev) / Math.max(1, f.next - f.prev) * 100), bar = el("div", "jrbar fr"), i = el("i"); i.style.width = pct + "%"; bar.append(i); c.append(bar);
    c.append(jrStoryRow(id, f.lv));
    b.append(c);
  });
}
function jrStoryRow(id, lv) {
  var row = el("div", "jrstories"), st = FR_STORY[id] || [];
  st.forEach(function (ch, i) {
    var open = lv >= FR_STORY_AT[i], b = btn(open ? ch[0] : "Lv " + FR_STORY_AT[i], function () { if (open) jrStory(id, i); });
    b.className = open ? "jrch" : "jrch locked"; b.disabled = !open; row.append(b);
  });
  return row;
}
function jrStory(id, i) {
  var ch = (FR_STORY[id] || [])[i]; if (!ch) return;
  var ov = el("div", "jrstory"), c = el("div", "jrscard");
  c.append(jrSrw(id), el("small", "", jrName(id) + " · Chapter " + (i + 1)), el("h3", "", ch[0]), el("p", "", ch[1]));
  var ok = btn("Close", function () { ov.remove(); }); ok.className = "jrclose"; c.append(ok);
  ov.append(c); ov.onclick = function (e) { if (e.target === ov) ov.remove(); }; document.body.append(ov);
}

(function () {
  // the Journal button sits beside the Class tree in the Hero tab
  var _ht = heroTab;
  heroTab = function (b) {
    var r = _ht.apply(this, arguments);
    try {
      if (!b.querySelector(".jropen")) {
        var jb = m3btn("m3big jropen", [m3svg(JR_ICO, 18), document.createTextNode(" Journal")], function () { jrOpen(); });
        var ct = [].filter.call(b.querySelectorAll("button.m3big"), function (x) { return /Class tree/.test(x.textContent); })[0];
        if (ct) ct.after(jb); else { var h = b.querySelector(".m3head"); if (h) h.after(jb); else b.prepend(jb); }
      }
    } catch (e) {}
    return r;
  };
  // friendship on the map card: the daily chat counts, and the stories open from here
  if (typeof folkCard === "function") {
    var _fc = folkCard;
    folkCard = function (q) {
      var r = _fc.apply(this, arguments);
      try {
        var rs = (G.st.recruits || {})[q.id], F = (G.st.fship || {})[q.id], box = $("gpopin");
        if (!rs || !rs.joined || !F || !box) return r;
        var line = el("div", "folkfr"), bar = el("div", "jrbar fr"), i = el("i");
        i.style.width = (F.lv >= 10 ? 100 : Math.round((F.pts - F.prev) / Math.max(1, F.next - F.prev) * 100)) + "%"; bar.append(i);
        line.append(el("small", "", "Friendship Lv " + F.lv + "/10 " + jrHearts(F.lv) + (F.talked ? " · Chatted today" : "")), bar);
        var row = box.querySelector(".folkbtns"); if (row) row.before(line); else box.append(line);
        var opened = (FR_STORY[q.id] || []).filter(function (c, k) { return F.lv >= FR_STORY_AT[k]; }).length;
        if (opened) box.append(jrStoryRow(q.id, F.lv));
        var tb = row && [].filter.call(row.querySelectorAll("button"), function (x) { return x.textContent === "Talk"; })[0];
        if (tb && !F.talked) {
          var orig = tb.onclick;
          tb.onclick = function (e) {
            if (orig) orig.call(this, e);
            if (F.talked) return; F.talked = true;
            var g = gcall("friendtalk", {id: q.id}); if (!g || g.error || !g.talked) return;
            G.st = g; var nf = (g.fship || {})[q.id] || F;
            toast(g.lvUp ? jrName(q.id) + ": Friendship Lv " + g.lvUp + "!" + (FR_STORY_AT.indexOf(g.lvUp) >= 0 ? " A new story opens." : g.lvUp >= 10 ? " Duo techs are Bonded." : "") : "Friendship +3 with " + jrName(q.id));
            line.firstChild.textContent = "Friendship Lv " + nf.lv + "/10 " + jrHearts(nf.lv) + " · Chatted today";
          };
        }
      } catch (e) {}
      return r;
    };
  }
  // Bonded duo techs (friendship Lv 10): 25% more power
  var bonded = function (rid) { var f = G.st && G.st.fship && G.st.fship[rid]; return !!(f && f.lv >= 10); };
  if (typeof rtxUnleash === "function") {
    var _ru = rtxUnleash;
    rtxUnleash = function (m, x, partner) {
      try { if (partner && x && m && (!m.u.rid || bonded(m.u.rid)) && (!partner.u.rid || bonded(partner.u.rid)) && (m.u.rid || partner.u.rid)) x = Object.assign({}, x, {pow: (x.pow || 1) * 1.25, name: x.name + " · Bonded"}); } catch (e) {}
      return _ru.call(this, m, x, partner);
    };
  }
  if (typeof useDuo === "function") {
    var _ud = useDuo;
    useDuo = function (ally) {
      var t = null, old = null;
      try { if (ally && ally.rid && bonded(ally.rid) && window.RECRUIT && RECRUIT[ally.rid] && RECRUIT[ally.rid].duo) { t = RECRUIT[ally.rid].duo; old = t.pow; t.pow = (t.pow || 1) * 1.25; } } catch (e) {}
      try { return _ud.apply(this, arguments); } finally { if (t) t.pow = old; }
    };
  }
  // a habit talent that levels up says so
  setInterval(function () {
    var n = G.st && G.st.hero && G.st.hero.newTalent; if (!n) return;
    var seen = ""; try { seen = localStorage.getItem("wmt.talseen") || ""; } catch (e) {}
    if (seen === n) return;
    try { localStorage.setItem("wmt.talseen", n); } catch (e) {}
    toast("Talent up: " + n.replace(/ (\d)$/, " Lv $1") + ". See it in your Journal.");
  }, 5000);
})();
