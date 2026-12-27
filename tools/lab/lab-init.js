(function () {
  var mem = {};
  function get(u) { var x = new XMLHttpRequest(); x.open("GET", u, false); x.send(); return x.responseText; }
  var base = {
    game: function (a, args) { return get("/api/game?a=" + encodeURIComponent(a) + "&args=" + encodeURIComponent(args || "")); },
    gameCatalog: function () { return get("/api/catalog"); },
    net: function () { return get("/api/net"); }, netMode: function (on) { get("/api/net?mode=" + (on ? 1 : 0)); },
    quests: function () { return "{}"; },
    // saved settings live in memory, as on a phone: a key never saved answers nothing
    load: function (k) { return k in mem ? mem[k] : null; }, save: function (k, v) { mem[k] = v; }, buy: function () { return "{}"; }, routeLine: function () { return ""; }, saveIcon: function () { return false; }
  };
  window.Phone = new Proxy(base, { get: function (t, k) { return k in t ? t[k] : function () { return ""; }; } });
  window.labSeed = function (patch) { return JSON.parse(get("/api/seed?patch=" + encodeURIComponent(JSON.stringify(patch)))); };
})();
