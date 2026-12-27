(function () {
  var mem = {};
  function get(u) { var x = new XMLHttpRequest(); x.open("GET", u, false); x.send(); return x.responseText; }
  var base = {
    game: function (a, args) { return get("/api/game?a=" + encodeURIComponent(a) + "&args=" + encodeURIComponent(args || "")); },
    gameCatalog: function () { return get("/api/catalog"); },
    // the lab's stand-in friend server: this page plays as ?u=A (the default) or ?u=B
    friends: function (id, action, args) {
      var u = (location.search.match(/[?&]u=([A-Za-z0-9]+)/) || [0, "A"])[1];
      setTimeout(function () {
        var r = {}; try { r = JSON.parse(get("/api/friends?u=" + u + "&a=" + encodeURIComponent(action) + "&args=" + encodeURIComponent(args || ""))); } catch (e) { r = {error: String(e)}; }
        if (window.App && App.friendsDone) App.friendsDone(id, r);
      }, 20);
    },
    net: function () { return get("/api/net"); }, netMode: function (on) { get("/api/net?mode=" + (on ? 1 : 0)); },
    quests: function () { return "{}"; },
    // saved settings live in memory, as on a phone: a key never saved answers nothing
    load: function (k) { return k in mem ? mem[k] : null; }, save: function (k, v) { mem[k] = v; }, buy: function () { return "{}"; }, routeLine: function () { return ""; }, saveIcon: function () { return false; }
  };
  window.CD_POLL = true; // no live stream from the friend server in the lab: co-op and duels read their room five times a second
  window.Phone = new Proxy(base, { get: function (t, k) { return k in t ? t[k] : function () { return ""; }; } });
  window.labSeed = function (patch) { return JSON.parse(get("/api/seed?patch=" + encodeURIComponent(JSON.stringify(patch)))); };
})();
