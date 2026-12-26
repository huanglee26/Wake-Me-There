"use strict";
/* v0.73 (Chat B): owner, 26 Dec 2026: "When updating can we have a whats new or whats fixed popup so the players knows what is up.
   Make it pop up only once per update."
   The build copies notes/v<version>.md into assets/whatsnew/ (build.yml), so each APK carries its own release notes.
   After an update the notes show once, in a card, when nothing else is on screen (no battle, popup or AR mode).
   The version last shown is kept with Phone.save ("wnSeen"), so it survives like the other settings.
   A new player (no hero yet) is not shown old notes: the current version is just marked as seen.
   Options gets a "What's new" button to read them again. */
var WN = {tries: 0, md: null};

/** The notes as sections: [{h: "Fixes", items: ["…"]}]. Only "## heading" and "- item" lines are used. */
function wnParse(md) {
  var out = [], cur = null;
  String(md || "").split(/\r?\n/).forEach(function (line) {
    var h = line.match(/^##\s+(.+)/), li = line.match(/^\s*[-*]\s+(.+)/);
    if (h) { cur = {h: h[1].trim(), items: []}; out.push(cur); }
    else if (li) { if (!cur) { cur = {h: "", items: []}; out.push(cur); } cur.items.push(li[1].replace(/\*\*/g, "").trim()); }
  });
  return out.filter(function (s) { return s.items.length; });
}

function wnLoad(v, done) {
  if (WN.md && WN.md.v === v) return done(WN.md.text);
  fetch("whatsnew/v" + v + ".md").then(function (r) { return r.ok ? r.text() : ""; })
    .then(function (t) { WN.md = {v: v, text: t}; done(t); }, function () { done(""); });
}

function wnShow(v, text) {
  var secs = wnParse(text); if (!secs.length) return false;
  var old = document.getElementById("wnbox"); if (old) old.remove();
  var box = el("div", "dexcard"), inner = el("div", "gcard wncard"); box.id = "wnbox";
  inner.append(el("h3", "", "What's new"), el("p", "wnver", "Version " + v));
  var list = el("div", "wnlist");
  secs.forEach(function (s) {
    if (s.h) list.append(el("b", "wnh", s.h));
    var ul = el("ul"); s.items.forEach(function (t) { ul.append(el("li", "", t)); }); list.append(ul);
  });
  inner.append(list);
  var ok = btn("Got it", function () { box.remove(); }); ok.className = "gbig"; inner.append(ok);
  box.append(inner); box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box);
  return true;
}

function wnBusy() {
  var hid = function (id) { var e = document.getElementById(id); return !e || e.hidden || getComputedStyle(e).display === "none"; };
  return !!document.querySelector(".dexcard, .xmas, .godreveal") || !hid("battle") || !hid("dungeon") || !hid("ar") || document.hidden;
}

function wnCheck() {
  if (WN.done) return true;
  var v = window.st && st.version; if (!v) return false;
  var seen = read("wnSeen", "");
  if (seen === v) return (WN.done = true);
  if (!seen) { // first time with this feature: a player who already has a hero is updating; a brand-new one is not
    var hero = false; try { gstate(); hero = !!(G.st && G.st.hero && G.st.hero.job); } catch (e) {}
    if (!hero) { write("wnSeen", v); return (WN.done = true); }
  }
  if (WN.loading || wnBusy()) return false;
  WN.loading = true;
  wnLoad(v, function (t) {
    WN.loading = false;
    if (WN.done) return;
    if (wnBusy()) return; // something opened while the notes loaded: the next tick tries again
    write("wnSeen", v); WN.done = true; // once per update, even if this version has no notes file
    if (t) wnShow(v, t);
  });
  return false;
}

(function () {
  var st0 = document.createElement("style");
  st0.textContent =
    ".wncard{max-height:min(80vh, calc(100vh - 150px));display:flex;flex-direction:column}" + // clear of the toasts at the bottom
    ".wncard h3{margin:0}" +
    ".wncard .wnver{margin:2px 0 8px;font-size:13px;font-weight:700}" +
    ".wncard .wnlist{overflow:auto;min-height:0;flex:1;text-align:left}" +
    ".wncard .wnh{display:block;margin:8px 0 2px;font-size:15px}" +
    ".wncard ul{margin:0;padding-left:20px}" +
    ".wncard li{margin:4px 0;font-size:14px;line-height:1.4}" +
    ".wncard .gbig{margin-top:10px;flex:none}" +
    "#wnopen{margin-top:6px}";
  document.head.append(st0);
  // wait for the app's state and a quiet screen: every 2 s for up to 10 minutes
  var tm = setInterval(function () {
    WN.tries++;
    var fin = false; try { fin = wnCheck(); } catch (e) { console.error("whatsnew", e); fin = true; }
    if (fin || WN.tries > 300) clearInterval(tm);
  }, 2000);
  // Options: read the notes again
  var ver = document.getElementById("ver");
  if (ver && !document.getElementById("wnopen")) {
    var b = btn("What's new", function () {
      var v = window.st && st.version; if (!v) return;
      wnLoad(v, function (t) { if (!t || !wnShow(v, t)) toast("No notes for version " + v); });
    });
    b.id = "wnopen"; b.className = "plain"; ver.after(b);
  }
})();
