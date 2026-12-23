"use strict";
/* The simple map: ready-made pictures. Runs on anything. Both maps offer the same few functions. */
function simpleMap(box, start, on, opt) {
  opt = opt || {};
  var theme = THEMES[opt.theme] ? opt.theme : "normal", T = THEMES[theme], pix = theme === "pixel";
  var myIcon = MARKERS[opt.marker] || T.me;
  box.classList.add("look-" + theme);
  var map = L.map(box, {zoomControl: false, attributionControl: false}).setView([start.lat, start.lon], start.z);
  L.control.attribution({position: "bottomleft", prefix: false}).addTo(map);
  // the pixel look shows each picture at double size without smoothing, so the pixels show
  var tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", pix ? {maxZoom: 19, tileSize: 512, zoomOffset: -1,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'} : {
    maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  tiles.on("tileerror", function () { on.piece(false); });
  tiles.on("tileload", function () { on.piece(true); });
  var icon = function (spec) {
    return L.divIcon({className: "mark " + (spec.cls || ""), html: '<div class="anchor-center">' + spec.html + "</div>", iconSize: null});
  };
  var me = L.marker([0, 0], {icon: theme === "normal" && !MARKERS[opt.marker] ? L.divIcon({className: "me youmk", iconSize: [20, 20]}) : icon(Object.assign({}, myIcon, {cls: (myIcon.cls || "") + " youmk"})), interactive: false});
  var pin = L.marker([0, 0], {interactive: false, icon: L.divIcon({className: "mark pin", iconSize: null,
    html: '<div class="anchor-' + (T.pin.anchor || "bottom") + '">' + T.pin.html + "</div>"})});
  var ringColor = LOOK[theme].ring;
  var ring = L.circle([0, 0], {radius: 1, color: ringColor, weight: pix ? 4 : 3, dashArray: theme === "fantasy" ? "6 4" : null,
    fillColor: ringColor, fillOpacity: .18, interactive: false});
  map.on("click", function (e) { var p = e.latlng.wrap(); on.tap(p.lat, p.lng); });
  map.on("moveend", function () { var c = map.getCenter().wrap(); on.moved({lat: c.lat, lon: c.lng, z: map.getZoom()}); });
  var touched = 0, line = null, pals = [], things = {};
  map.on("dragstart", function () { touched = Date.now(); });
  return {
    kind: "simple", theme: theme,
    zoom: function () { return map.getZoom(); },
    project: function (lat, lon) { return map.latLngToContainerPoint([lat, lon]); },
    center: function () { var c = map.getCenter(); return {lat: c.lat, lon: c.lng}; },
    turned: function () { return 0; },
    go: function (lat, lon, z) { map.setView([lat, lon], z); },
    fit: function (b) { map.fitBounds([[b.s, b.w], [b.n, b.e]], {padding: [30, 30], maxZoom: 16}); },
    follow: function (lat, lon) { if (Date.now() - touched > 15000) map.panTo([lat, lon]); },
    face: function () {},
    unfollow: function () {},
    north: function () {},
    route: function (coords, straight) {
      if (line) line.remove();
      line = coords && coords.length > 1 ? L.polyline(coords.map(function (c) { return [c[1], c[0]]; }),
        {color: ringColor === "#f8f8f8" ? "#ffffff" : ringColor, weight: straight ? 3 : 6, opacity: .9, dashArray: straight ? "4 8" : null, interactive: false}).addTo(map) : null;
    },
    pois: function () {},
    poiNames: function () {},
    move: function (id, lat, lon) { var m = things[id]; if (m) m.setLatLng([lat, lon]); },
    follow: function (lat, lon) { map.panTo([lat, lon], {animate: false}); },
    things: function (list, tap) {
      var seen = {};
      (list || []).forEach(function (t) {
        seen[t.id] = 1;
        var m = things[t.id];
        if (!m) {
          var e = t.make(), w = document.createElement("div"); w.className = "anchor-bottom"; w.append(e);
          m = things[t.id] = L.marker([t.lat, t.lon], {zIndexOffset: 400, icon: L.divIcon({className: "mark", iconSize: null, html: w})}).addTo(map);
          m.on("click", function () { if (tap) tap(t.id); });
        } else m.setLatLng([t.lat, t.lon]);
        var el = m.getElement(); if (el && t.flip != null) el.classList.toggle("flip", !!t.flip);
      });
      Object.keys(things).forEach(function (id) { if (!seen[id]) { things[id].remove(); delete things[id]; } });
    },
    places: function () { return []; },
    terrainAt: function () { return "open"; },
    nearRail: function () { return false; },
    dryAt: function () { return false; },
    waterSrc: function () { return ""; },
    owGround: function () { return false; },
    /** Friends on the map. list: [{uid, html, lat, lon}]. tap(uid) when one is touched. */
    friends: function (list, tap) {
      pals.forEach(function (m) { m.remove(); });
      pals = (list || []).map(function (f) {
        var m = L.marker([f.lat, f.lon], {zIndexOffset: 500, icon: L.divIcon({className: "mark", iconSize: null, html: '<div class="anchor-center">' + f.html + "</div>"})}).addTo(map);
        m.on("click", function () { if (tap) tap(f.uid); });
        return m;
      });
    },
    zoomNow: function (z) { map.setZoom(Math.round(z)); },
    project: function (lat, lon) { return map.latLngToContainerPoint([lat, lon]); },
    me: function (lat, lon, heading) {
      me.setLatLng([lat, lon]).addTo(map);
      var e = me.getElement();
      if (e && myIcon.turn) e.firstChild.firstChild.style.transform = "rotate(" + (heading || 0) + "deg)";
    },
    dest: function (p, r) {
      if (!p) { pin.remove(); ring.remove(); return; }
      pin.setLatLng([p.lat, p.lon]).addTo(map);
      ring.setLatLng([p.lat, p.lon]).setRadius(r).addTo(map);
    },
    resize: function () { map.invalidateSize({pan: false}); },
    refresh: function () { tiles.redraw(); },
    remove: function () { map.remove(); }
  };
}
