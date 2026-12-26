(function () {
  function get(u) { var x = new XMLHttpRequest(); x.open("GET", u, false); x.send(); return x.responseText; }
  var base = {
    game: function (a, args) { return get("/api/game?a=" + encodeURIComponent(a) + "&args=" + encodeURIComponent(args || "")); },
    gameCatalog: function () { return get("/api/catalog"); },
    quests: function () { return "{}"; }, load: function () { return "{}"; }, buy: function () { return "{}"; }, routeLine: function () { return ""; }, saveIcon: function () { return false; }
  };
  window.Phone = new Proxy(base, { get: function (t, k) { return k in t ? t[k] : function () { return ""; }; } });
  window.labSeed = function (patch) { return JSON.parse(get("/api/seed?patch=" + encodeURIComponent(JSON.stringify(patch)))); };
})();
