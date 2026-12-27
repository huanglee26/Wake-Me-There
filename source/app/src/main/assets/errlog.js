"use strict";
/* Loaded FIRST in index.html, so errors in every later script are caught.
   v0.76: a log of the page's own errors, kept on the phone, so a problem a player meets can be read afterwards.
   Uncaught errors, failed promises and console.error (the game catches many errors and reports them there) are kept,
   the last 40, with the version, the time, the file and line, and how many times each came. Same message: one entry.
   Options > "Error log" shows it with a Copy button. Nothing is sent anywhere. Globals start with ERL. */
var ERL = {key: "wmt.errlog", max: 40, list: null, busy: false};
function erlLoad() {
  if (ERL.list) return ERL.list;
  try { ERL.list = JSON.parse(localStorage.getItem(ERL.key) || "[]"); } catch (e) { ERL.list = []; }
  if (!Array.isArray(ERL.list)) ERL.list = [];
  return ERL.list;
}
function erlAdd(kind, msg, where) {
  if (ERL.busy) return; ERL.busy = true; // an error while logging must not log itself again
  try {
    msg = String(msg || "").replace(/\s+/g, " ").slice(0, 300);
    if (!msg) return;
    where = String(where || "").replace(/^.*\/(?=[^/]+$)/, "").slice(0, 80); // just the file name and line
    var L = erlLoad(), v = (window.st && st.version) || "", now = new Date().toISOString().slice(0, 19).replace("T", " ");
    var same = L.filter(function (e) { return e.m === msg && e.w === where; })[0];
    if (same) { same.n = (same.n || 1) + 1; same.t = now; same.v = v; L.splice(L.indexOf(same), 1); L.push(same); }
    else { L.push({k: kind, m: msg, w: where, t: now, v: v, n: 1}); while (L.length > ERL.max) L.shift(); }
    try { localStorage.setItem(ERL.key, JSON.stringify(L)); } catch (e) {}
  } catch (e) {} finally { ERL.busy = false; }
}
addEventListener("error", function (ev) {
  if (!ev || ev.target !== window && ev.target && ev.target.tagName) return; // a picture that did not load is not a script error
  erlAdd("error", ev.message || (ev.error && ev.error.message), (ev.filename || "") + ":" + (ev.lineno || 0));
}, true);
addEventListener("unhandledrejection", function (ev) {
  var r = ev && ev.reason; erlAdd("promise", r && (r.message || r), r && r.stack ? (String(r.stack).split("\n")[1] || "").trim() : "");
});
(function () {
  var ce = console.error;
  console.error = function () {
    try {
      var a = [].slice.call(arguments), e = a.filter(function (x) { return x && x.stack; })[0];
      var msg = a.map(function (x) { return x && x.message ? x.message : typeof x === "object" ? (function () { try { return JSON.stringify(x); } catch (q) { return String(x); } })() : String(x); }).join(" ");
      erlAdd("logged", msg, e ? (String(e.stack).split("\n")[1] || "").trim() : "");
    } catch (q) {}
    return ce.apply(console, arguments);
  };
})();
function erlText() {
  var L = erlLoad();
  if (!L.length) return "";
  return "Wake Me There error log (" + L.length + ")\n" + L.slice().reverse().map(function (e) {
    return e.t + " v" + e.v + " " + e.k + (e.n > 1 ? " x" + e.n : "") + "\n  " + e.m + (e.w ? "\n  at " + e.w : "");
  }).join("\n");
}
function erlShow() {
  var old = document.getElementById("erlcard"); if (old) old.remove();
  var t = erlText();
  var d = document.createElement("div"); d.id = "erlcard"; d.className = "dexcard";
  var box = document.createElement("div"); box.className = "erlbox";
  var h = document.createElement("h3"); h.textContent = "Error log"; box.append(h);
  var p = document.createElement("p"); p.className = "erlnote";
  p.textContent = t ? "Errors the game met on this phone. Copy them and send them to the maker if something went wrong." : "No errors so far.";
  box.append(p);
  if (t) { var ta = document.createElement("textarea"); ta.readOnly = true; ta.value = t; ta.className = "erltext"; box.append(ta); }
  var row = document.createElement("div"); row.className = "erlrow";
  if (t) {
    row.append(btn("Copy", function () {
      var ta2 = box.querySelector("textarea"), ok = false;
      try { ta2.focus(); ta2.select(); ok = document.execCommand("copy"); } catch (e) {}
      if (!ok && navigator.clipboard) { navigator.clipboard.writeText(t).then(function () { toast("Copied"); }, function () { toast("Select the text and copy it"); }); return; }
      toast(ok ? "Copied" : "Select the text and copy it");
    }));
    row.append(btn("Clear", function () { ERL.list = []; try { localStorage.removeItem(ERL.key); } catch (e) {} d.remove(); toast("Error log cleared"); }));
  }
  row.append(btn("Close", function () { d.remove(); }));
  box.append(row); d.append(box); document.body.append(d);
}
(function () {
  var st0 = document.createElement("style");
  st0.textContent = "#erlcard .erlbox{background:#fff8e7;color:#2b1f3d;border-radius:14px;padding:16px;max-width:520px;width:calc(100% - 32px);box-sizing:border-box}" +
    "#erlcard h3{margin:0 0 6px;font-size:18px}#erlcard .erlnote{margin:0 0 10px;font-size:14px;line-height:1.4}" +
    "#erlcard .erltext{width:100%;height:45vh;box-sizing:border-box;font:12px/1.4 monospace;color:#2b1f3d;background:#fff;border:1px solid #c9b89a;border-radius:8px;padding:8px}" +
    "#erlcard .erlrow{display:flex;gap:8px;justify-content:flex-end;margin-top:10px;flex-wrap:wrap}#erlcard .erlrow button{min-height:44px}" +
    "#erlopen{margin-top:6px}";
  document.head.append(st0);
  var place = function () {
    var anchor = document.getElementById("wnopen") || document.getElementById("ver");
    if (typeof btn !== "function") return false; // loads first, before the game's helpers
    if (!anchor || document.getElementById("erlopen")) return !!anchor;
    var b = btn("Error log", erlShow); b.id = "erlopen"; b.className = "plain"; anchor.after(b); return true;
  };
  if (!place()) { var n = 0, tm = setInterval(function () { if (place() || ++n > 30) clearInterval(tm); }, 1000); }
})();
