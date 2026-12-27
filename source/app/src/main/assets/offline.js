"use strict";
/* v0.77: Offline mode and knowing when there is no internet.
   Everything you play alone runs on the phone (battles, dungeons, quests, cards, the adventure map from the saved map and
   the map pictures already seen), so offline the game simply goes on. What needs the internet (friends, market, chat,
   co-op, live sharing, the weather, map downloads and update checks) says so instead of waiting.
   Options > System > Offline mode stops every internet request (Net.java on the phone); handy in airplane mode or to
   save data. Globals start with OFL / ofl. */
var OFL = {up: true, mode: false, at: 0, was: null, wxTries: 0};
function oflRead() {
  try { var r = JSON.parse(Phone.net() || "{}"); if (typeof r.up === "boolean") { OFL.up = r.up; OFL.mode = !!r.mode; } } catch (e) {}
  OFL.at = Date.now();
  return OFL;
}
/** No internet for the game now: no connection, or Offline mode. */
function oflOff() { if (Date.now() - OFL.at > 3000) oflRead(); return OFL.mode || !OFL.up; }
function oflWhy() { return OFL.mode ? "Offline mode" : "Offline"; }
function oflTick() {
  if (document.hidden) return;
  oflRead();
  var off = OFL.mode || !OFL.up;
  document.body.classList.toggle("offline", off);
  if (OFL.was !== null && off !== OFL.was && typeof toast === "function") {
    toast(off ? (OFL.mode ? "Offline mode is on. Your adventure goes on; friends, market, chat and weather wait."
                          : "No internet. Your adventure goes on; friends, market, chat and weather wait for a connection.")
              : "Back online.");
    if (!off) { try { if (typeof wxCheck === "function") wxCheck(true); } catch (e) {} }
  }
  OFL.was = off;
  try { if (typeof wxDraw === "function" && window.WD && WD.on) wxDraw(); } catch (e) {}
}
setInterval(oflTick, 4000);
setTimeout(oflTick, 1500);
document.addEventListener("visibilitychange", function () { if (!document.hidden) oflTick(); });

// the weather tag says when the weather is old or missing because there is no internet
(function () {
  if (typeof wxDraw !== "function") return;
  var _draw = wxDraw;
  wxDraw = function () {
    _draw.apply(this, arguments);
    var tag = $("wxtag"); if (!tag || !(window.WD && WD.on)) return;
    if (oflOff()) {
      var t = !tag.hidden && WX.kind ? tag.textContent : ""; // the last known weather, if any
      tag.hidden = false;
      tag.textContent = oflWhy() + (t ? " · " + t : " · no weather");
      tag.classList.add("offtag");
    } else tag.classList.remove("offtag");
  };
})();
// the weather now comes in the background on the phone: while it loads, ask again shortly (a few times), not in 30 minutes
(function () {
  if (typeof wxCheck !== "function") return;
  var _check = wxCheck;
  wxCheck = function (force) {
    var before = WX.at;
    _check.apply(this, arguments);
    if (WX.at === before) return; // it did not ask
    setTimeout(function () {
      var r = {}; try { r = JSON.parse(Phone.game("weather", JSON.stringify(worldOrigin() || {})) || "{}"); } catch (e) {}
      var w = r.weather || {};
      if ((w.pending || w.error === "loading" || w.stale) && !oflOff() && OFL.wxTries < 4) { OFL.wxTries++; setTimeout(function () { wxCheck(true); }, 8000); }
      else OFL.wxTries = 0;
    }, 300);
  };
})();

// Options > System > Offline mode
(function () {
  if (typeof m3Groups !== "function") return;
  var _g = m3Groups;
  m3Groups = function () {
    var g = _g.apply(this, arguments), grp = g.system || g.display;
    if (grp) grp.rows.push({id: "offline", label: "Offline mode",
      help: "Use no internet at all: no weather, friends, market, chat, co-op, map downloads or update checks. Your adventure goes on with the map saved on this phone.",
      kind: "pick", vals: ["Off", "On"], get: function () { oflRead(); return OFL.mode ? 1 : 0; },
      set: function (v) { try { Phone.netMode(!!v); } catch (e) {} oflTick(); }});
    return g;
  };
})();
(function () {
  var st0 = document.createElement("style");
  st0.textContent = "#wxtag.offtag{background:#3a3550;color:#fff3d6}";
  document.head.append(st0);
})();
