/* The sharp map: drawn by the phone's graphics chip, so it stays sharp at every zoom. Four looks. */
import * as gl from "./maplibre-gl.mjs";

const NAME = ["coalesce", ["get", "name:latin"], ["get", "name:en"], ["get", "name"]];
const grow = (...stops) => ["interpolate", ["exponential", 1.5], ["zoom"], ...stops];
const is = (key, ...v) => ["in", ["get", key], ["literal", v]];
const up = s => ["upcase", s];

/* Colors. edge is the outline of roads; ring is the circle around the stop. */
const PAL = {
  normal: {
    light: {land: "#f5f4f0", town: "#eceae4", green: "#d9e8d0", water: "#b4d7ea", waterText: "#3f7896", edge: "#d5d1c7", path: "#c9c4b8",
      minor: "#ffffff", main: "#ffffff", big: "#ffdf94", rail: "#a9a9b2", border: "#a7a2b5", house: "#e4e1d8", text: "#23282f", soft: "#59626d", halo: "#ffffff", transit: "#9a5b00", ring: "#ffb300"},
    dark: {land: "#171b20", town: "#1d2228", green: "#18261e", water: "#10283a", waterText: "#6f9fbd", edge: "#0f1216", path: "#3a424d",
      minor: "#343b45", main: "#465060", big: "#6b5a2c", rail: "#4d5663", border: "#5a6472", house: "#20262d", text: "#d5dae0", soft: "#97a1ad", halo: "#14171c", transit: "#ffc247", ring: "#ffb300"}},
  fantasy: {
    light: {land: "#ead7a4", town: "#e2cb92", green: "#c9c88f", water: "#9fc4b6", waterText: "#3c6a60", edge: "#ead7a4", path: "#9a7a52",
      minor: "#a98559", main: "#7a4e26", big: "#8b2e1a", rail: "#5b3b1e", border: "#8b2e1a", house: "#d9bf86", text: "#3b2a17", soft: "#6b4f2f", halo: "#f0e2b8", transit: "#8b1e1e", ring: "#8b1e1e", coast: "#5f8277"},
    dark: {land: "#2c2418", town: "#33291c", green: "#2e321f", water: "#1b3433", waterText: "#93b8aa", edge: "#2c2418", path: "#7a6040",
      minor: "#8a6d48", main: "#c49a5c", big: "#d0643f", rail: "#a5875d", border: "#a8573a", house: "#3a2f20", text: "#ead7a4", soft: "#bfa679", halo: "#1e180f", transit: "#ff8f6b", ring: "#ff7b54", coast: "#5e8a7d"}},
  pixel: {
    light: {land: "#88c070", town: "#b8d890", green: "#489848", water: "#5898f8", waterText: "#f8f8f8", edge: "#405038", path: "#d8c080",
      minor: "#f8e8b0", main: "#f8d878", big: "#f8a858", rail: "#585858", border: "#c03030", house: "#e86858", text: "#202020", soft: "#283828", halo: "#f8f8f8", transit: "#d82800", ring: "#f8f8f8", waterHalo: "#2050a0"},
    dark: {land: "#2f4a2f", town: "#3d5a3a", green: "#1f3a24", water: "#183870", waterText: "#d0e0f8", edge: "#101810", path: "#807048",
      minor: "#a89868", main: "#c8a860", big: "#d88848", rail: "#888888", border: "#c05050", house: "#a04840", text: "#f8f8f8", soft: "#d8e8c8", halo: "#101810", transit: "#f8a020", ring: "#f8f8f8", waterHalo: "#0c1c40"}},
  blueprint: {
    any: {land: "#1d4e89", town: "#22579a", green: "#1f5390", water: "#163d6d", waterText: "#cfe3ff", edge: "#1d4e89", path: "#9cc3ff",
      minor: "#a9cdfb", main: "#ffffff", big: "#ffffff", rail: "#cfe3ff", border: "#cfe3ff", house: "#2a62a8", text: "#ffffff", soft: "#cfe3ff", halo: "#1d4e89", transit: "#ffd166", ring: "#ffffff"}},
  xmas: {
    light: {land: "#f4f7fb", town: "#e9eef5", green: "#2f7d4f", water: "#9cc9e8", waterText: "#2b5f80", edge: "#c9d4df", path: "#b9c6d3",
      minor: "#ffffff", main: "#ffffff", big: "#ffffff", rail: "#8a96a3", border: "#1e8f4e", house: "#f0d9c8", text: "#7a1616", soft: "#2f5d44", halo: "#ffffff", transit: "#d62839", ring: "#d62839", stripe: "#d62839", mainStripe: "#1e8f4e"},
    dark: {land: "#18202d", town: "#1e2838", green: "#173b2a", water: "#0f2a44", waterText: "#9cc9e8", edge: "#0f141c", path: "#3a4656",
      minor: "#3b4757", main: "#ffd166", big: "#ffffff", rail: "#5a6676", border: "#2fae68", house: "#2a3446", text: "#fdf6e3", soft: "#b8c9d9", halo: "#141b26", transit: "#ff6b6b", ring: "#ff4d5e", stripe: "#e63946", mainStripe: "#ffd166"}},
  neon: {
    any: {land: "#120b24", town: "#1a1030", green: "#10241f", water: "#0b1640", waterText: "#5ee7ff", edge: "#120b24", path: "#4b2a6b",
      minor: "#5b2d8a", main: "#ff3fb4", big: "#00e5ff", rail: "#8a5cff", border: "#ff3fb4", house: "#23163d", text: "#f6e9ff", soft: "#b9a3d9", halo: "#0b0616", transit: "#ffe14d", ring: "#ff3fb4"}},
  world: {
    any: {land: "#1e2a30", town: "#243238", green: "#1f3a2b", water: "#2c5a78", waterText: "#9cc9e6", edge: "#1e2a30", path: "#3e4c54",
      minor: "#55646d", main: "#8c9aa3", big: "#d8a43a", rail: "#6c7a83", border: "#6f8592", house: "#2b3a41", text: "#e9eef2", soft: "#9fb0bb", halo: "#10181c", transit: "#ffd23f", ring: "#ffd23f"}}
};
const FONT = {
  normal: {r: ["Roboto", "sans-serif"], b: ["Roboto Bold", "sans-serif"], i: ["Roboto Italic", "sans-serif"], k: 1},
  fantasy: {r: ["Fell", "serif"], b: ["Cinzel Bold", "serif"], i: ["Fell", "serif"], k: 1.12},
  pixel: {r: ["Pixel", "monospace"], b: ["Pixel", "monospace"], i: ["Pixel", "monospace"], k: .85},
  world: {r: ["Rajdhani Bold", "sans-serif"], b: ["Rajdhani Bold", "sans-serif"], i: ["Rajdhani", "sans-serif"], k: 1.12},
  blueprint: {r: ["Rajdhani", "sans-serif"], b: ["Rajdhani Bold", "sans-serif"], i: ["Rajdhani", "sans-serif"], k: 1.12},
  xmas: {r: ["Fell", "serif"], b: ["Cinzel Bold", "serif"], i: ["Fell", "serif"], k: 1.1},
  neon: {r: ["Rajdhani Bold", "sans-serif"], b: ["Rajdhani Bold", "sans-serif"], i: ["Rajdhani", "sans-serif"], k: 1.12}
};

/* the route line's colors in each look */
const ROUTE = {normal: {color: "#1a73e8", edge: "#ffffff"}, fantasy: {color: "#8b1e1e", edge: "#f3e5bd", dash: [2, 1.2]},
  pixel: {color: "#f8f8f8", edge: "#202020", dash: [2, 1]}, world: {color: "#ffd23f", edge: "#10181c"}, blueprint: {color: "#ffd166", edge: "#173f70", dash: [3, 1.5]},
  xmas: {color: "#d62839", edge: "#ffffff", dash: [1.5, 1]}, neon: {color: "#00e5ff", edge: "#0b0616"}};
const poiFilter = groups => {
  const all = [];
  for (const g of groups) if (window.POI && POI[g]) all.push(...Object.keys(POI[g].classes));
  return ["in", ["get", "class"], ["literal", all.length ? all : ["-"]]];
};
let shownPois = window.POI ? Object.keys(POI) : [], poiNames = false;

function look(theme, dark) {
  const p = PAL[theme] || PAL.normal, c = p.any || (dark ? p.dark : p.light), f = FONT[theme] || FONT.normal, R = ROUTE[theme] || ROUTE.normal;
  const pix = theme === "pixel", fan = theme === "fantasy", world = theme === "world" || theme === "neon" || theme === "blueprint";
  const neon = theme === "neon", xmas = theme === "xmas", blue = theme === "blueprint";
  const k = n => Math.round(n * f.k);
  // pixel art: no soft outlines, thicker lines so they survive the chunky pixels
  const thick = pix ? 1.6 : 1;
  const W = (...s) => grow(...s.map((v, i) => i % 2 ? v * thick : v));
  const line = (id, src, filter, color, width, more) => ({id, type: "line", source: "m", "source-layer": src, filter,
    layout: {"line-cap": pix ? "butt" : "round", "line-join": pix ? "miter" : "round"}, paint: Object.assign({"line-color": color, "line-width": width}, more)});
  const road = (id, classes, color, width, gap, minzoom, dash) => [
    {...line(id + "-edge", "transportation", is("class", ...classes), c.edge, W(...width.map((v, i) => i % 2 ? v + gap : v))), minzoom},
    {...line(id, "transportation", is("class", ...classes), color, W(...width), dash ? {"line-dasharray": dash} : {}), minzoom}];
  const halo = pix ? 0 : 1.6;
  const label = (id, src, filter, size, color, more = {}, paint = {}) => ({id, type: "symbol", source: "m", "source-layer": src, filter,
    layout: Object.assign({"text-field": NAME, "text-font": f.r, "text-size": size, "text-max-width": pix ? 10 : 8}, more),
    paint: Object.assign({"text-color": color, "text-halo-color": c.halo, "text-halo-width": pix ? 2 : halo, "text-halo-blur": 0}, paint)});
  const town = (extra) => Object.assign(world ? {"text-transform": "uppercase", "text-letter-spacing": .08} : fan ? {"text-letter-spacing": .06} : {}, extra);
  // in the fantasy look small roads are inked trails, not white streets
  const minor = road("minor", ["minor", "service", "track", "busway", "bus_guideway"], c.minor, [12, .6, 14, 2.5, 18, 16], fan ? 0 : 1.5, 12, fan ? [3, 1.5] : null);
  const main = road("main", ["primary", "secondary", "tertiary"], c.main, [8, .8, 12, 2.4, 14, 5, 18, 24], fan ? 0 : 2, 8);
  const big = road("big", ["motorway", "trunk"], c.big, [5, .8, 9, 2.2, 14, 7, 18, 28], fan ? 0 : 2, 5);
  const layers = [
    {id: "land", type: "background", paint: {"background-color": c.land}},
    {id: "town", type: "fill", source: "m", "source-layer": "landuse", filter: is("class", "residential", "commercial", "industrial", "retail", "school", "university", "hospital"), paint: {"fill-color": c.town}},
    {id: "green", type: "fill", source: "m", "source-layer": "landcover", filter: is("class", "wood", "grass", "wetland"), paint: {"fill-color": c.green, "fill-opacity": pix ? 1 : .8, "fill-antialias": !pix}},
    {id: "park", type: "fill", source: "m", "source-layer": "park", paint: {"fill-color": c.green, "fill-opacity": .6}},
    {id: "water", type: "fill", source: "m", "source-layer": "water", paint: {"fill-color": c.water, "fill-antialias": !pix}},
    {...line("river", "waterway", ["!=", ["get", "brunnel"], "tunnel"], c.water, W(8, .5, 14, 2.5, 18, 8)), minzoom: 8},
    {id: "house", type: "fill", source: "m", "source-layer": "building", minzoom: pix ? 14 : 15, paint: {"fill-color": c.house, "fill-antialias": !pix}},
    {...line("path", "transportation", is("class", "path"), c.path, W(14, .8, 18, 3), {"line-dasharray": [2, 1.5]}), minzoom: 14},
    minor[0], main[0], big[0], minor[1], main[1], big[1],
    {...line("rail", "transportation", is("class", "rail", "transit"), c.rail, W(9, .8, 14, 2, 18, 4), {"line-dasharray": [3, 2]}), minzoom: 9},
    {...line("ferry", "transportation", is("class", "ferry"), c.waterText, 1.2 * thick, {"line-dasharray": [4, 4], "line-opacity": .7}), minzoom: 7},
    line("border", "boundary", ["all", ["<=", ["get", "admin_level"], 4], ["!=", ["get", "maritime"], 1]], c.border, W(4, .6, 10, 1.6), {"line-dasharray": [4, 2]}),
    {id: "ring-fill", type: "fill", source: "ring", paint: {"fill-color": c.ring, "fill-opacity": fan ? .12 : pix ? .25 : .18}},
    {id: "ring-line", type: "line", source: "ring", paint: Object.assign({"line-color": c.ring, "line-width": pix ? 4 : 3}, fan ? {"line-dasharray": [2, 1.2]} : {})},
    // the route to the stop, like the line in a game. A dashed straight line when there is no road route.
    {id: "route-edge", type: "line", source: "route", filter: ["!", ["get", "straight"]], layout: {"line-cap": pix ? "butt" : "round", "line-join": "round"},
      paint: {"line-color": R.edge, "line-width": grow(8, 4, 14, 8, 18, 16), }},
    {id: "route", type: "line", source: "route", filter: ["!", ["get", "straight"]], layout: {"line-cap": pix ? "butt" : "round", "line-join": "round"},
      paint: Object.assign({"line-color": R.color, "line-width": grow(8, 2.5, 14, 5, 18, 11)}, R.dash ? {"line-dasharray": R.dash} : {})},
    {id: "route-straight", type: "line", source: "route", filter: ["get", "straight"], layout: {"line-cap": "round"},
      paint: {"line-color": R.color, "line-width": 3, "line-dasharray": [1, 2], "line-opacity": .9}},
    label("sea", "water_name", ["has", "name"], k(13), c.waterText, {"text-font": f.i, "text-letter-spacing": fan ? .3 : 0},
      pix ? {"text-halo-color": c.waterHalo, "text-halo-width": 1.2} : {}),
    {...label("street", "transportation_name", ["has", "name"], grow(12, k(11), 18, k(15)), c.soft, {"symbol-placement": "line", "text-max-width": 99}), minzoom: 12},
    // places are icons, not names: tap one to see its name
    {id: "poi-icon", type: "symbol", source: "m", "source-layer": "poi", minzoom: 13, filter: poiFilter(shownPois),
      layout: {"icon-image": ["concat", "i-", ["get", "class"]], "icon-size": grow(13, .7, 17, 1), "icon-allow-overlap": false, "icon-padding": 1,
        "symbol-sort-key": ["coalesce", ["get", "rank"], 99],
        // with names on, the name sits under the icon and is dropped first when places crowd together
        "text-field": poiNames ? NAME : "", "text-font": f.r, "text-size": grow(13, k(10.5), 17, k(13)), "text-max-width": pix ? 9 : 7,
        "text-anchor": "top", "text-offset": [0, 1.1], "text-optional": true, "text-padding": 2},
      paint: {"text-color": c.soft, "text-halo-color": c.halo, "text-halo-width": pix ? 2 : halo, "text-halo-blur": 0}},
    {...label("airport", "aerodrome_label", ["has", "name"], k(12), c.transit), minzoom: 10},
    {...label("area", "place", is("class", "suburb", "quarter", "neighbourhood", "hamlet", "isolated_dwelling", "island", "islet"), grow(11, k(11), 16, k(15)), c.soft), minzoom: 11},
    {...label("village", "place", is("class", "village"), grow(10, k(11), 16, k(17)), c.text), minzoom: 10},
    {...label("towns", "place", is("class", "town"), grow(7, k(11), 14, k(19)), c.text, town({"text-font": f.b})), minzoom: 7},
    {...label("city", "place", is("class", "city"), grow(4, k(12), 12, k(24)), c.text, town({"text-font": f.b, "symbol-sort-key": ["coalesce", ["get", "rank"], 99]})), minzoom: 4},
    {...label("country", "place", is("class", "country"), k(15), c.soft, {"text-font": f.b, "text-transform": "uppercase", "text-letter-spacing": .2}), maxzoom: 7}
  ];
  const at = id => layers.findIndex(l => l.id === id);
  // neon: every big road glows
  if (neon) for (const id of ["big", "main", "route"]) {
    const l = layers[at(id)];
    layers.splice(at(id), 0, {...l, id: id + "-glow", paint: {...l.paint, "line-blur": 6, "line-opacity": .55, "line-width": W(5, 4, 9, 8, 14, 18, 18, 40)}});
  }
  // christmas: candy cane stripes on the big roads, tinsel on the others
  if (xmas) {
    layers.splice(at("big") + 1, 0, {...line("big-stripe", "transportation", is("class", "motorway", "trunk"), c.stripe, W(5, .8, 9, 2.2, 14, 7, 18, 28), {"line-dasharray": [1.2, 1.2]}), minzoom: 5});
    layers.splice(at("main") + 1, 0, {...line("main-stripe", "transportation", is("class", "primary", "secondary", "tertiary"), c.mainStripe, W(8, .5, 12, 1, 14, 2, 18, 8), {"line-dasharray": [2, 2]}), minzoom: 10});
  }
  // blueprint: houses as outlines, like a technical drawing
  if (blue) layers.splice(at("house") + 1, 0, {id: "house-line", type: "line", source: "m", "source-layer": "building", minzoom: 15, paint: {"line-color": "#cfe3ff", "line-width": .8, "line-opacity": .7}});
  // an inked coastline, like on an old chart
  if (fan) layers.splice(5, 0, {id: "coast", type: "line", source: "m", "source-layer": "water", paint: {"line-color": c.coast, "line-width": grow(5, .6, 14, 1.6), "line-opacity": .8}},
    {id: "coast2", type: "line", source: "m", "source-layer": "water", paint: {"line-color": c.coast, "line-width": .7, "line-offset": grow(5, 2, 14, 5), "line-opacity": .35}});
  if (world) layers.find(l => l.id === "towns").layout["text-field"] = up(NAME);
  return {version: 8, sources: {m: {type: "vector", tiles: ["drawn://{z}/{x}/{y}"], minzoom: 0, maxzoom: 14},
    ring: {type: "geojson", data: {type: "FeatureCollection", features: []}},
    route: {type: "geojson", data: {type: "FeatureCollection", features: []}}}, layers};
}

function circle(p, r) {
  const pts = [], k = r / 6371000, la = p.lat * Math.PI / 180, lo = p.lon * Math.PI / 180;
  for (let i = 0; i <= 72; i++) {
    const a = i / 72 * 2 * Math.PI, y = Math.asin(Math.sin(la) * Math.cos(k) + Math.cos(la) * Math.sin(k) * Math.cos(a));
    pts.push([(lo + Math.atan2(Math.sin(a) * Math.sin(k) * Math.cos(la), Math.cos(k) - Math.sin(la) * Math.sin(y))) * 180 / Math.PI, y * 180 / Math.PI]);
  }
  return {type: "Feature", properties: {}, geometry: {type: "Polygon", coordinates: [pts]}};
}

/** A round badge with an emoji, in the look's style. */
function badge(map, id, theme) {
  const cls = id.slice(2), g = window.POI && poiGroup(cls);
  if (!g) { map.addImage(id, {width: 1, height: 1, data: new Uint8Array(4)}); return; }
  const s = 64, cv = document.createElement("canvas"), x = cv.getContext("2d"), col = POI[g].color, emoji = POI[g].classes[cls];
  cv.width = cv.height = s;
  const dark = {world: "#10181c", neon: "#0b0616", blueprint: "#173f70"}[theme];
  x.beginPath();
  if (theme === "pixel") x.rect(6, 6, 52, 52); else x.arc(32, 32, 26, 0, 7);
  x.fillStyle = theme === "fantasy" ? "#f1e2b8" : dark || col; x.fill();
  x.lineWidth = theme === "pixel" ? 6 : 5;
  x.strokeStyle = theme === "fantasy" ? "#5b3b1e" : theme === "pixel" ? "#202020" : dark ? col : theme === "xmas" ? "#ffd166" : "#ffffff";
  if (theme === "neon") { x.shadowColor = col; x.shadowBlur = 8; }
  x.stroke();
  x.shadowBlur = 0;
  // the place's pixel icon (1-Bit Pack tile number), light on the coloured badge, dark on the parchment one
  const lum = (h => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255; })(col);
  const ink = theme === "fantasy" ? "#3b2a17" : theme === "pixel" && lum > .5 ? "#202020" : "#ffffff";
  const glyph = () => {
    const sh = window.ART && ART.sheets && ART.sheets.onebit; if (!sh || typeof emoji !== "number") return false;
    const t = document.createElement("canvas"); t.width = t.height = 16; const tx = t.getContext("2d");
    tx.drawImage(sh.canvas, (emoji % 49) * 16, Math.floor(emoji / 49) * 16, 16, 16, 0, 0, 16, 16);
    tx.globalCompositeOperation = "source-in"; tx.fillStyle = ink; tx.fillRect(0, 0, 16, 16);
    x.imageSmoothingEnabled = false; x.drawImage(t, 0, 0, 16, 16, 16, 16, 32, 32);
    return true;
  };
  if (!glyph()) { // the art is still loading: a letter for now, the icon once it is ready
    x.font = "bold 26px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = ink;
    x.fillText((POI[g].name || "?").charAt(0), 32, 34);
    if (window.whenArt && !badge.later) whenArt(() => { try { badge.later = true; if (map.hasImage(id)) map.removeImage(id); badge(map, id, theme); } catch (e) {} finally { badge.later = false; } });
  }
  map.addImage(id, x.getImageData(0, 0, s, s), {pixelRatio: 2});
}

// ---------- the overworld look (v0.28) ----------
const OW_SAVE = {};
function owTile(sheet, idx, cv, x, y) { cv.getContext("2d").drawImage(sheet, (idx % 12) * 16, Math.floor(idx / 12) * 16, 16, 16, x, y, 16, 16); }
function owPattern(map, id, size, draw, ratio, box) {
  if (map.hasImage(id)) return;
  const w = box ? box.w : size, h = box ? box.h : size;
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
  if (box) box.draw(g); else draw(cv, g);
  map.addImage(id, g.getImageData(0, 0, w, h), {pixelRatio: ratio || 1});
}
function overworldSet(map, on) {
  // v0.74: Driftward's look (dwlook.js) unless the old one is asked for; turning the map off clears both
  if (window.dwLook) {
    const dw = on && window.dwOn && dwOn();
    try { window.dwLook(map, dw, {is}); } catch (e) { console.warn(e); }
    if (dw) return;
  }
  // the map keeps its own shapes: we only recolor it and stand little houses on the buildings
  const town = window.ART && ART.sheets && ART.sheets.town && ART.sheets.town.canvas;
  const ids = ["ow-house", "ow-hut", "ow-land", "ow-wood", "ow-water", "ow-village", "ow-snow", "ow-hex", "ow-town", "ow-bld", "ow-woodedge", "ow-sand", "ow-rock", "ow-wet", "ow-farm", "ow-peaks", "ow-coast", "ow-high", "ow-volc", "ow-volc2"];
  if (!on) {
    ids.forEach(id => { if (map.getLayer(id)) map.removeLayer(id); });
    if (window.owMountainsOff) owMountainsOff(map);
    Object.keys(OW_SAVE).forEach(k => { const [l, prop] = k.split("|"); try { if (!map.getLayer(l)) return; if (prop === "zoom") map.setLayerZoomRange(l, OW_SAVE[k], 24); else map.setPaintProperty(l, prop, OW_SAVE[k]); } catch (e) {} });
    return;
  }
  const paint = (l, prop, v) => { if (!map.getLayer(l)) return; const k = l + "|" + prop; if (!(k in OW_SAVE)) OW_SAVE[k] = map.getPaintProperty(l, prop); map.setPaintProperty(l, prop, v); };
  // storybook colours
  paint("town", "fill-color", "#e6d7a8");
  paint("green", "fill-opacity", 1);
  paint("park", "fill-color", "#6fb85a"); paint("park", "fill-opacity", .9);
  paint("water", "fill-color", "#3d8fd1"); paint("river", "line-color", "#3d8fd1");
  paint("house", "fill-opacity", 0); // real footprints stay hidden: little houses stand on them instead
  paint("path", "line-color", "#b08850"); paint("minor", "line-color", "#e2c98e"); paint("minor-edge", "line-color", "#9a7a46");
  paint("main", "line-color", "#d9d0b8"); paint("main-edge", "line-color", "#7a705c"); paint("big", "line-color", "#cfc6ae"); paint("big-edge", "line-color", "#5a5446");
  const before = id => map.getLayer(id) ? id : undefined;
  if (!town) { if (window.whenArt) whenArt(() => overworldSet(map, true)); return; }
  // decorated tiles only where they read well. Everything is drawn on the SAME grass colour
  // taken from the art, so land, woods and towns join without seams. Trees are drawn small.
  const px = town.getContext("2d").getImageData(1, 1, 1, 1).data, grass = "rgb(" + px[0] + "," + px[1] + "," + px[2] + ")";
  paint("land", "background-color", grass); paint("green", "fill-color", grass); paint("park", "fill-color", grass);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // whole trees: tall ones are two tiles (top 4 over trunk 16), small tree 28, bush 5, golden tree 27
  const tree = (cv, x, y) => { const r = rnd(); if (r < .35) { owTile(town, 4, cv, x, y - 16); owTile(town, 16, cv, x, y); } else if (r < .7) owTile(town, 28, cv, x, y); else if (r < .9) owTile(town, 5, cv, x, y); else owTile(town, 27, cv, x, y); };
  const trees = (cv, n, cell) => { for (let y = 16; y < cv.height; y += cell) for (let x = 0; x < cv.width - 16; x += cell) if (rnd() < n) tree(cv, x + Math.floor(rnd() * (cell - 16)), Math.min(cv.height - 16, y + Math.floor(rnd() * (cell - 16)))); };
  // a little house: two roof rows over a wall with a door (red or blue roof)
  const house = (cv, x, y) => cv.getContext("2d").drawImage(town, rnd() < .6 ? 64 : 0, 64, 64, 48, x, y, 64, 48);
  // open land: grass with the odd tree, only in the wide view
  owPattern(map, "owp-land", 256, (cv, g) => { g.fillStyle = grass; g.fillRect(0, 0, 256, 256); trees(cv, .1, 40); }, 3);
  // woods: the same grass, trees close together
  owPattern(map, "owp-wood", 128, (cv, g) => { g.fillStyle = grass; g.fillRect(0, 0, 128, 128); trees(cv, .95, 20); }, 3);
  // snow and ice stay white: snow ground with a frosted pine here and there (from the snowy pack)
  const snow = window.ART.sheets.snow && ART.sheets.snow.canvas;
  owPattern(map, "owp-snow", 128, (cv, g) => {
    g.fillStyle = "#f4f6fa"; g.fillRect(0, 0, 128, 128);
    if (snow) { for (let y = 0; y < 128; y += 32) for (let x = 0; x < 128; x += 32) g.drawImage(snow, 416, 0, 32, 32, x, y, 32, 32);
      g.drawImage(snow, 384, 128, 33, 57, 14, 10, 33, 57); g.drawImage(snow, 384, 128, 33, 57, 78, 60, 33, 57); }
  }, 4);
  owPattern(map, "owp-water", 64, (cv, g) => { g.fillStyle = "#3d8fd1"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#7fc0f0"; g.fillRect(8, 12, 12, 2); g.fillRect(40, 44, 12, 2); }, 2);
  // towns: little houses scattered on clear ground, until real buildings take over close up
  owPattern(map, "owp-village", 288, cv => { for (let y = 0; y < 288; y += 96) for (let x = 0; x < 288; x += 96) if (rnd() < .7) house(cv, x + 4 + Math.floor(rnd() * 26), y + 4 + Math.floor(rnd() * 40)); }, 4);
  if (false) map.addLayer({id: "ow-land", type: "background", maxzoom: 12, paint: {"background-pattern": "owp-land"}}, before("town"));
  owPattern(map, "owp-deep", 64, (cv, g) => { g.fillStyle = "#2f6b33"; g.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 14; i++) { const x = rnd() * 64, y = rnd() * 64, r = 4 + rnd() * 4; g.fillStyle = "#3a7d3c"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#285c2c"; g.beginPath(); g.arc(x + 1, y + r * .6, r * .5, 0, 7); g.fill(); } }, 2);
  if (!map.getLayer("ow-wood")) map.addLayer({id: "ow-wood", type: "fill", source: "m", "source-layer": "landcover", filter: is("class", "wood"), paint: {"fill-color": "#3d5736", "fill-opacity": .82, "fill-antialias": true}}, before("park"));
  if (!map.getLayer("ow-woodedge")) map.addLayer({id: "ow-woodedge", type: "line", source: "m", "source-layer": "landcover", filter: is("class", "wood"), paint: {"line-color": "#1f4a22", "line-width": ["interpolate", ["linear"], ["zoom"], 8, .6, 16, 2.2], "line-blur": .4}}, before("park"));
  if (!map.getLayer("ow-snow")) map.addLayer({id: "ow-snow", type: "fill", source: "m", "source-layer": "landcover", filter: is("class", "ice", "glacier", "snow"), paint: {"fill-pattern": "owp-snow", "fill-antialias": true}}, before("park"));
  if (!map.getLayer("ow-water")) map.addLayer({id: "ow-water", type: "fill", source: "m", "source-layer": "water", paint: {"fill-color": "#2d6070", "fill-antialias": true}}, before("river"));
  // wide view: towns and cities get a little hex landmark (village / castle / snowy town) under their name
  const hex = window.ART.sheets.hex && ART.sheets.hex.canvas;
  if (hex) {
    [["owx-town", 0, 1], ["owx-city", 2, 1], ["owx-snow", 6, 2]].forEach(([id, c, r]) => owPattern(map, id, 32, cv => cv.getContext("2d").drawImage(hex, c * 32, r * 32, 32, 32, 0, 0, 32, 32), 1.4));
    if (false) map.addLayer({id: "ow-hex", type: "symbol", source: "m", "source-layer": "place", minzoom: 3, maxzoom: 12,
      filter: is("class", "city", "town"),
      layout: {"icon-image": ["match", ["get", "class"], "city", "owx-city", "owx-town"],
        "icon-size": ["interpolate", ["linear"], ["zoom"], 3, .6, 8, .9, 11, 1.1], "icon-anchor": "bottom", "icon-allow-overlap": false, "icon-padding": 2,
        "symbol-sort-key": ["coalesce", ["get", "rank"], 99]}}, before("village"));
  }
  // v0.29: hex terrain. Every area is filled with a honeycomb of hex tiles, so the real coastlines,
  // forest edges and town shapes crop the hexes, and the real roads run on top.
  const ht = window.ART.sheets.hexterrain && ART.sheets.hexterrain.canvas;
  if (ht) {
    // pointy-top hexes 32 wide, rows 24 apart, odd rows shifted 16: repeats every 32 x 48
    const hexPat = (id, cols, rows, pick) => owPattern(map, id, 0, null, 2, {w: cols * 32, h: rows * 48, draw: g => {
      g.filter = "saturate(.62) brightness(.92) sepia(.12)"; // a muted atlas palette, not bright GIS green
      const R = rows * 2;
      for (let r = -1; r <= R; r++) for (let c = -1; c <= cols; c++) {
        const t = pick(((c % cols) + cols) % cols, ((r % R) + R) % R);
        const x = c * 32 + (((r % 2) + 2) % 2 ? 16 : 0), y = r * 24;
        g.drawImage(ht, t * 32, 0, 32, 32, x, y, 32, 32);
        if (t === 4) { g.drawImage(ht, 0, 0, 32, 32, x, y, 32, 32); g.drawImage(ht, 128, 0, 32, 32, x, y, 32, 32); }
      }
    }});
    hexPat("owh-grass", 1, 1, () => 0);
    hexPat("owh-forest", 1, 1, () => 1);
    hexPat("owh-water", 1, 1, () => 2);
    hexPat("owh-snow", 1, 1, () => 3);
        const setPat = (l, img) => { try { if (map.getLayer(l)) map.setPaintProperty(l, l === "ow-land" ? "background-pattern" : "fill-pattern", img); } catch (e) {} };
    try { map.setLayerZoomRange("ow-land", 0, 24); } catch (e) {}
    setPat("ow-land", "owh-grass"); setPat("ow-water", "owh-water"); setPat("ow-snow", "owh-snow");
    // towns: a soft warm tint over the town's ground, no hard border lines
    if (false) map.addLayer({id: "ow-town", type: "fill", source: "m", "source-layer": "landuse", filter: is("class", "residential", "commercial", "retail"),
      paint: {"fill-color": "#d9c27e", "fill-opacity": ["interpolate", ["linear"], ["zoom"], 9, .35, 14, .28, 17, .18], "fill-antialias": false}}, before("house"));
    if (map.getLayer("ow-village")) map.removeLayer("ow-village");
    paint("green", "fill-opacity", 0); paint("park", "fill-opacity", 0); paint("town", "fill-opacity", 0);
  }
  // v0.29b: more kinds of land, each easy to tell apart
  const terr = (id, cls, img, draw, size) => {
    owPattern(map, img, size || 64, draw, 2);
    if (!map.getLayer(id)) map.addLayer({id, type: "fill", source: "m", "source-layer": "landcover", filter: is("class", ...cls), paint: {"fill-pattern": img, "fill-antialias": true}}, before("park"));
  };
  // desert and beach sand: warm sand with wind ripples
  terr("ow-sand", ["sand"], "owp-sand", (cv, g) => { g.fillStyle = "#dca85e"; g.fillRect(0, 0, 64, 64); g.strokeStyle = "#c08640"; g.lineWidth = 2;
    for (let y = 6; y < 64; y += 14) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(16, y - 4, 32, y); g.quadraticCurveTo(48, y + 4, 64, y); g.stroke(); } });
  // bare rock and mountains: grey stone with cracks
  terr("ow-rock", ["rock"], "owp-rock", (cv, g) => { g.fillStyle = "#9c968c"; g.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 9; i++) { const x = rnd() * 60, y = rnd() * 60; g.fillStyle = "#857f76"; g.fillRect(x, y, 6, 3); g.fillStyle = "#b5afa4"; g.fillRect(x + 1, y - 1, 4, 1); } });
  // swamps: murky green with reeds
  terr("ow-wet", ["wetland"], "owp-wet", (cv, g) => { g.fillStyle = "#4e7a5a"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#3f6a6a";
    for (let i = 0; i < 6; i++) { g.fillRect(rnd() * 56, rnd() * 60, 9, 3); }
    g.fillStyle = "#2f5a32"; for (let i = 0; i < 10; i++) { const x = rnd() * 62, y = rnd() * 58; g.fillRect(x, y, 1, 5); g.fillRect(x + 2, y + 1, 1, 4); } });
  // farmland: light fields with furrows
  terr("ow-farm", ["farmland"], "owp-farm", (cv, g) => { g.fillStyle = "#93a36a"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#8a9a62"; g.fillRect(0, 31, 64, 1); g.fillRect(31, 0, 1, 64); });
  // v0.31c: colour from afar. Highlands turn khaki-brown around their peaks, volcanoes glow red and orange (v0.51: softer, earthier);
  // all of it sits under the water layer, so the sea stays clean
  const R = (a, b, c, d) => ["interpolate", ["exponential", 2], ["zoom"], 5, a, 9, b, 12, c, 15, d];
  const hiEle = ["coalesce", ["to-number", ["get", "ele"]], 0];
  // v0.53: mountains and volcanoes as patterned massifs with clear edges (owmtn.js), not blurred colour spots; under the water layer
  if (window.owMountainsSetup) owMountainsSetup(map, () => owPeaksFromTiles(map), before("ow-water"));
  // mountain peaks and volcanoes stand out as landmarks
  owPattern(map, "owi-peak", 0, null, 2, {w: 32, h: 28, draw: g => {
    g.fillStyle = "#342228"; g.beginPath(); g.moveTo(1, 27); g.lineTo(16, 2); g.lineTo(31, 27); g.fill();
    g.fillStyle = "#8d877d"; g.beginPath(); g.moveTo(4, 26); g.lineTo(16, 5); g.lineTo(28, 26); g.fill();
    g.fillStyle = "#6f6a62"; g.beginPath(); g.moveTo(16, 5); g.lineTo(28, 26); g.lineTo(18, 26); g.fill();
    g.fillStyle = "#f4f6fa"; g.beginPath(); g.moveTo(11, 14); g.lineTo(16, 5); g.lineTo(21, 14); g.lineTo(18, 12); g.lineTo(16, 15); g.lineTo(13, 12); g.fill(); }});
  owPattern(map, "owi-volcano", 0, null, 2, {w: 36, h: 34, draw: g => {
    g.fillStyle = "#ff7a2a55"; g.beginPath(); g.arc(18, 8, 8, 0, 7); g.fill();
    g.fillStyle = "#555"; g.fillRect(14, 0, 3, 3); g.fillRect(19, 2, 3, 3); g.fillStyle = "#777"; g.fillRect(16, 3, 3, 2);
    g.fillStyle = "#342228"; g.beginPath(); g.moveTo(1, 33); g.lineTo(13, 9); g.lineTo(23, 9); g.lineTo(35, 33); g.fill();
    g.fillStyle = "#6b4a3e"; g.beginPath(); g.moveTo(4, 32); g.lineTo(14, 11); g.lineTo(22, 11); g.lineTo(32, 32); g.fill();
    g.fillStyle = "#e8481c"; g.beginPath(); g.moveTo(14, 11); g.lineTo(22, 11); g.lineTo(20, 13); g.lineTo(16, 13); g.fill();
    g.fillStyle = "#ff8a2a"; g.fillRect(17, 13, 2, 8); g.fillRect(16, 20, 2, 6); g.fillRect(19, 16, 2, 5); }});
  // v0.29c: mountains and volcanoes baked from 3D models replace the drawn icons when that art is here
  const mt = window.ART.sheets.mountains3d && ART.sheets.mountains3d.canvas;
  if (mt) [["owi-peak", 0], ["owi-peak2", 1], ["owi-volcano", 2], ["owi-peak3", 4]].forEach(([id, i]) => {
    if (map.hasImage(id)) map.removeImage(id);
    owPattern(map, id, 0, null, 2, {w: 96, h: 96, draw: g => g.drawImage(mt, i * 96, 0, 96, 96, 0, 0, 96, 96)});
  });
  if (false) map.addLayer({id: "ow-peaks", type: "symbol", source: "m", "source-layer": "mountain_peak", minzoom: 6,
    filter: ["in", ["get", "class"], ["literal", ["peak", "volcano"]]],
    layout: {"icon-image": ["match", ["get", "class"], "volcano", "owi-volcano", ["case", [">", ["coalesce", ["get", "ele"], 0], 2000], "owi-peak3", [">", ["coalesce", ["get", "ele"], 0], 1000], "owi-peak2", "owi-peak"]],
      "icon-size": ["interpolate", ["linear"], ["zoom"], 6, .55, 12, .9, 16, 1.3],
      "icon-anchor": "bottom", "icon-allow-overlap": false, "icon-padding": 4, "symbol-sort-key": ["-", 0, ["coalesce", ["get", "ele"], 0]]}}, before("poi-icon"));
  // v0.30b muted fantasy atlas (from the Gemini patch): flat sage land, real building footprints, slate-teal water, no dot-tree or hex fills
  paint("land", "background-color", "#5f754d");
  paint("town", "fill-color", "#6f7d58"); paint("town", "fill-opacity", .55);
  paint("green", "fill-color", "#4c6640"); paint("green", "fill-opacity", .85);
  paint("park", "fill-color", "#577848"); paint("park", "fill-opacity", .85);
  paint("water", "fill-color", "#2d6070"); paint("river", "line-color", "#3a788a");
  paint("house", "fill-color", "#8f7e63"); paint("house", "fill-opacity", .92);
  try {
    if (map.getLayer("ow-woodedge")) { map.setPaintProperty("ow-woodedge", "line-color", "#2f472a"); map.setPaintProperty("ow-woodedge", "line-opacity", .55); map.setPaintProperty("ow-woodedge", "line-blur", 1.2); }
    if (map.getLayer("ow-bld")) map.setLayerZoomRange("ow-bld", 17, 24); // the little house sprites only very close up
  } catch (e) {}
  // v0.30 atlas look: soft roads, a light coastal halo, calmer labels
  paint("path", "line-color", "#b39a6c"); paint("path", "line-opacity", .55);
  paint("minor", "line-color", "#cdb58a"); paint("minor", "line-opacity", .6); paint("minor-edge", "line-opacity", .35);
  paint("main", "line-color", "#d6c496"); paint("main", "line-opacity", .9); paint("main-edge", "line-color", "#4f4837");
  paint("big", "line-color", "#e0c482"); paint("big-edge", "line-color", "#473b29");
  if (!map.getLayer("ow-coast")) map.addLayer({id: "ow-coast", type: "line", source: "m", "source-layer": "water", paint: {"line-color": "#8fd3d0", "line-width": ["interpolate", ["linear"], ["zoom"], 5, 1.5, 12, 4, 16, 8], "line-blur": ["interpolate", ["linear"], ["zoom"], 5, 2, 16, 6], "line-opacity": .55}}, before("river"));
  ["towns", "city", "village", "area", "country"].forEach(l => { paint(l, "text-halo-color", "#0e1622"); paint(l, "text-halo-width", 1.3); paint(l, "text-color", "#f1ead8"); });
  try { ["village", "area"].forEach(l => { const L = map.getLayer(l); if (L && !OW_SAVE[l + "|zoom"]) OW_SAVE[l + "|zoom"] = L.minzoom || 0; }); map.setLayerZoomRange("village", 13, 24); map.setLayerZoomRange("area", 15, 24); } catch (e) {}
  // soft edges instead of stair-steps
  ["town", "green", "park", "water", "house"].forEach(l => { try { if (map.getLayer(l)) map.setPaintProperty(l, "fill-antialias", true); } catch (e) {} });
  // close up: one small house (drawn in the hex village style) per building, sized to the map, thinning out by itself
  const hs = window.ART.sheets.owhouses2 && ART.sheets.owhouses2.canvas;
  if (hs) {
    // 10 kinds of house, a watchtower and 3 mansions; only some buildings get one, so a town reads as a town without crowding
    for (let i = 0; i < 10; i++) owPattern(map, "owb-" + i, 0, null, 2, {w: 24, h: 32, draw: g => g.drawImage(hs, i * 24, 0, 24, 32, 0, 0, 24, 32)});
    owPattern(map, "owb-tower", 0, null, 2, {w: 24, h: 32, draw: g => g.drawImage(hs, 240, 0, 24, 32, 0, 0, 24, 32)});
    for (let i = 0; i < 3; i++) owPattern(map, "owb-m" + i, 0, null, 2, {w: 40, h: 32, draw: g => g.drawImage(hs, 264 + i * 40, 0, 40, 32, 0, 0, 40, 32)});
    const hid = ["to-number", ["id"], 0];
    if (!map.getLayer("ow-bld")) map.addLayer({id: "ow-bld", type: "symbol", source: "m", "source-layer": "building", minzoom: 14.5,
      layout: {"icon-image": ["case",
          [">", ["coalesce", ["get", "render_height"], 0], 11], ["concat", "owb-m", ["to-string", ["%", hid, 3]]],
          ["==", ["%", hid, 31], 0], ["concat", "owb-m", ["to-string", ["%", hid, 3]]],
          ["==", ["%", hid, 37], 0], "owb-tower",
          ["concat", "owb-", ["to-string", ["%", hid, 10]]]],
        "icon-size": ["interpolate", ["exponential", 2], ["zoom"], 14.5, 1.5, 17, 3.2, 19, 6], "icon-allow-overlap": false, "icon-padding": 14, "icon-anchor": "bottom",
        "symbol-sort-key": ["-", 0, ["coalesce", ["get", "render_height"], 0]]}}, before("poi-icon"));
  }
}

let tell = () => {};
let northLock = false;
gl.addProtocol("drawn", async (q, stop) => {
  const r = await fetch("drawn/" + q.url.slice(8), {signal: stop.signal});
  if (!r.ok) { tell(false); throw new Error("map piece " + r.status); }
  const data = r.status === 204 ? new ArrayBuffer(0) : await r.arrayBuffer();
  tell(true);
  return {data};
});

/** opt.theme: normal, fantasy, pixel or world. opt.mini: the small floating map, which cannot be touched. */
export function sharpMap(box, start, on, opt = {}) {
  tell = on.piece || tell;
  const theme = window.THEMES && THEMES[opt.theme] ? opt.theme : "normal", T = window.THEMES ? THEMES[theme] : null;
  const myIcon = window.MARKERS && MARKERS[opt.marker] ? MARKERS[opt.marker] : T && T.me;
  const pix = theme === "pixel";
  const night = matchMedia("(prefers-color-scheme: dark)");
  if (opt.pois) shownPois = opt.pois;
  poiNames = !!opt.poiNames;
  const map = new gl.Map({container: box, style: look(theme, night.matches), center: [start.lon, start.lat], zoom: start.z - 1, maxZoom: 18.5,
    attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, fadeDuration: opt.mini ? 0 : 150,
    interactive: !opt.mini, renderWorldCopies: true,
    // the pixel look draws each map pixel as exactly 3 screen pixels, without smoothing: chunky, but text stays readable
    pixelRatio: pix ? Math.max(.5, (devicePixelRatio || 2) / 3) : undefined, canvasContextAttributes: pix ? {antialias: false} : undefined});
  if (pix) box.classList.add("pixelated");
  if (!opt.mini) {
    // two fingers turn the map, as in other map apps
    map.on("rotatestart", e => { if (e.originalEvent) touched = Date.now(); });
    map.addControl(new gl.AttributionControl({compact: false, customAttribution:
      '<a href="https://openfreemap.org">OpenFreeMap</a> <a href="https://www.openmaptiles.org/">© OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}), "bottom-left");
  }
  const mark = (spec, cls, fallback) => {
    const e = document.createElement("div");
    e.className = cls + " " + (spec ? spec.cls || "" : "");
    e.innerHTML = spec ? spec.html : fallback;
    e.style.pointerEvents = "none";
    return new gl.Marker({element: e, anchor: spec && spec.anchor || "center", offset: spec && spec.offset || [0, 0],
      rotationAlignment: spec && spec.turn ? "map" : "viewport"});
  };
  const me = mark(myIcon, "mark youmk", ""), pin = mark(T ? T.pin : {html: window.PIN, anchor: "bottom"}, "mark pin", "");
  let shown = null, ready = false, touched = 0, goal = null, raf = 0;
  // v0.76: map lookups that the game asks many times a second for the same spot are remembered for 1.5 s
  // (each was a query of every layer under the point); the cache is small and old entries go first
  const spot = new Map(), zoneDrawn = {t: 0, v: false};
  const spotMemo = k => { const e = spot.get(k); return e && Date.now() - e.t < 1500 ? e.v : undefined; };
  const spotKeep = (k, v) => { if (spot.size > 600) spot.delete(spot.keys().next().value); spot.set(k, {t: Date.now(), v}); return v; };
  const terrainNow = (lat, lon) => {
    try {
      const p = map.project([lon, lat]);
      const ids = map.queryRenderedFeatures(p).map(f => f.layer.id + ":" + (f.sourceLayer || ""));
      if (ids.some(i => /:water$/.test(i) || /^(ow-)?water/.test(i))) return "water";
      if (ids.some(i => /:transportation$/.test(i))) return "road";
      if (ids.some(i => /^(green|park):/.test(i))) return "forest";
    } catch (e) {}
    return "open";
  };
  // following glides the camera a little closer every frame, so turning and moving stay smooth together
  const wrap = d => ((d % 360) + 540) % 360 - 180;
  const step = () => {
    raf = 0;
    if (!goal || Date.now() - touched < 15000) return;
    const c = map.getCenter(), b = map.getBearing(), z = map.getZoom(), k = opt.mini ? .3 : .15;
    const db = goal.bearing == null ? 0 : wrap(goal.bearing - b);
    const lon = c.lng + wrap(goal.lon - c.lng) * k, lat = c.lat + (goal.lat - c.lat) * k;
    const nz = goal.zoom == null ? z : z + (goal.zoom - z) * k;
    map.jumpTo({center: [lon, lat], bearing: b + db * k, zoom: nz});
    if (goal.zoom != null && Math.abs(goal.zoom - nz) < .01 && !opt.mini) goal.zoom = null; // keep the zoom the person picks
    const done = Math.abs(goal.lon - lon) < 2e-6 && Math.abs(goal.lat - lat) < 2e-6 && Math.abs(db) < .3 && goal.zoom == null;
    if (!done) raf = requestAnimationFrame(step);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
  const draw = () => { if (ready) map.getSource("ring").setData(shown || {type: "FeatureCollection", features: []}); };
  map.on("styleimagemissing", e => { if (e.id.startsWith("i-") && !map.hasImage(e.id)) badge(map, e.id, theme); });
  let line = null, pals = [];
  const things = {};
  let poisOn = true;
  const drawRoute = () => { if (ready) map.getSource("route").setData(line || {type: "FeatureCollection", features: []}); };
  map.on("load", () => { ready = true; draw(); drawRoute(); if (on.ready) on.ready(); });
  map.on("click", e => {
    const hit = poisOn && map.queryRenderedFeatures(e.point, {layers: ["poi-icon"]})[0];
    if (hit && on.poi) {
      const g = hit.geometry.coordinates;
      return on.poi({name: hit.properties.name || POI[poiGroup(hit.properties["class"])].name, cls: hit.properties["class"], lat: g[1], lon: g[0]});
    }
    const p = e.lngLat.wrap(); if (on.tap) on.tap(p.lat, p.lng);
  });
  map.on("dragstart", () => { touched = Date.now(); });
  map.on("rotate", () => { if (on.turn) on.turn(map.getBearing()); });
  map.on("zoomstart", e => { if (e.originalEvent) touched = Date.now(); });
  map.on("moveend", () => { const p = map.getCenter().wrap(); if (on.moved) on.moved({lat: p.lat, lon: p.lng, z: map.getZoom() + 1}); });
  let lost = 0;
  map.on("webglcontextlost", () => { lost = setTimeout(() => on.broken("graphics"), 3000); });
  map.on("webglcontextrestored", () => clearTimeout(lost));
  return {
    kind: "sharp", theme,
    zoom: () => map.getZoom() + 1,
    turned: () => map.getBearing(),
    go: (lat, lon, z) => map.easeTo({center: [lon, lat], zoom: z - 1, bearing: 0, duration: 400}),
    fit: b => map.fitBounds([[b.w, b.s], [b.e, b.n]], {padding: 30, maxZoom: 15, bearing: 0, duration: 400}),
    /** Keep the traveler in the middle, heading up. Waits a while after the person moves the map by hand. */
    /** Keep the traveler in the middle. heading null keeps the turn, z null keeps the zoom. Waits 15 s after a hand moves the map. */
    follow: (lat, lon, heading, z) => {
      goal = {lat, lon, bearing: northLock ? 0 : heading == null ? goal && goal.bearing : heading, zoom: z == null ? goal && goal.zoom : z - 1};
      kick();
    },
    /** Stop following and turning with you. */
    unfollow: () => { goal = null; },
    /** North up again. */
    north: () => { if (goal) goal.bearing = 0; map.easeTo({bearing: 0, duration: 400}); },
    face: heading => { if (northLock) return; if (goal && heading != null) { goal.bearing = heading; kick(); } },
    /** Exploring keeps north up: no two-finger turning, no turning with the compass. */
    lockNorth: on => {
      northLock = !!on;
      try { if (on) { map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation(); if (goal) goal.bearing = 0; map.easeTo({bearing: 0, duration: 300}); }
        else { map.touchZoomRotate.enableRotation(); map.keyboard.enableRotation(); } } catch (e) {}
    },
    rawZoom: () => map.getZoom(),
    zoomNow: z => { map.jumpTo({zoom: z - 1}); if (goal) goal.zoom = z - 1; },
    project: (lat, lon) => map.project([lon, lat]),
    center: () => { const c = map.getCenter(); return {lat: c.lat, lon: c.lng}; },
    me: (lat, lon, heading) => { me.setLngLat([lon, lat]).setRotation(myIcon && myIcon.turn ? heading || 0 : 0).addTo(map); },
    dest: (p, r) => {
      shown = p ? circle(p, r) : null;
      if (p) pin.setLngLat([p.lon, p.lat]).addTo(map); else pin.remove();
      draw();
    },
    /** coords: the road route ahead, or null. straight: draw a dashed line from you to the stop instead. */
    route: (coords, straight) => {
      line = coords && coords.length > 1 ? {type: "Feature", properties: {straight: !!straight}, geometry: {type: "LineString", coordinates: coords}} : null;
      drawRoute();
    },
    /** Shows or hides the round place icons (hidden while exploring: shops and monsters take their place). */
    // faded out rather than removed, so the shops can still be found in the same map data
    poiFade: on => { poisOn = on; try { if (map.getLayer("poi-icon")) { map.setPaintProperty("poi-icon", "icon-opacity", on ? 1 : 0); map.setPaintProperty("poi-icon", "text-opacity", on ? 1 : 0); } } catch (e) {} },
    /** Game things on the map: [{id, lat, lon, make()}]. Moves the ones already there, so they can walk. */
    /** v0.38b: move one marker and keep the view on it, every frame while you walk (smooth instead of 4 jumps a second). */
    move: (id, lat, lon) => { const m = things[id]; if (m) m.setLngLat([lon, lat]); },
    follow: (lat, lon) => map.jumpTo({center: [lon, lat]}),
    things: (list, tap) => {
      const seen = {};
      (list || []).forEach(t => {
        seen[t.id] = 1;
        let m = things[t.id];
        if (!m) {
          const e = t.make();
          e.addEventListener("click", ev => { ev.stopPropagation(); if (tap) tap(t.id); });
          m = things[t.id] = new gl.Marker({element: e, anchor: "bottom"}).setLngLat([t.lon, t.lat]).addTo(map);
        } else m.setLngLat([t.lon, t.lat]);
        if (t.flip != null) m.getElement().classList.toggle("flip", !!t.flip);
      });
      Object.keys(things).forEach(id => { if (!seen[id]) { things[id].remove(); delete things[id]; } });
    },
    /** What the ground is at a place on screen: water, forest (woods and parks), road or open. For mounts. */
    /** v0.31: a railway within about 40 m (for travel mode: are you on a train?) */
    nearRail: (lat, lon) => {
      if (!ready) return false;
      try {
        const p = map.project([lon, lat]), m = 1 / (156543 * Math.cos(lat * Math.PI / 180) / Math.pow(2, map.getZoom())), r = Math.max(6, 40 * m);
        return map.queryRenderedFeatures([[p.x - r, p.y - r], [p.x + r, p.y + r]]).some(f => f.sourceLayer === "transportation" && /^(rail|transit)$/.test((f.properties || {}).class || ""));
      } catch (e) { return false; }
    },
    /** v0.44: water under a point, read from the loaded map data (works a little off screen too, so water monsters can be
        placed before they scroll into view). Only says "water" when sure; "" means not known (ask zoneAt later). */
    waterSrc: (lat, lon) => {
      if (!ready) return "";
      try {
        const inRing = (r) => { let inside = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
          const xi = r[i][0], yi = r[i][1], xj = r[j][0], yj = r[j][1];
          if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi) + xi)) inside = !inside; } return inside; };
        const inPoly = (rings) => rings.length && inRing(rings[0]) && !rings.slice(1).some(inRing);
        const fs = map.querySourceFeatures("m", {sourceLayer: "water"});
        for (const f of fs) {
          const g = f.geometry; if (!g) continue;
          if (g.type === "Polygon" && inPoly(g.coordinates)) return "water";
          if (g.type === "MultiPolygon" && g.coordinates.some(inPoly)) return "water";
        }
      } catch (e) {}
      return "";
    },
    /** v0.44: are the adventure ground layers (sand, rock, volcano) on the map yet? */
    owGround: () => { try { return !!(ready && map.getLayer("ow-sand")); } catch (e) { return false; } },
    /** v0.32: desert or volcano ground here? (sand or bare rock, or inside a volcano's glow) */
    dryAt: (lat, lon) => {
      if (!ready) return false;
      const k = "d" + lat.toFixed(5) + "," + lon.toFixed(5), c = spotMemo(k); if (c !== undefined) return c;
      try { return spotKeep(k, map.queryRenderedFeatures(map.project([lon, lat])).some(f => /^ow-(sand|rock|volc)/.test(f.layer.id))); } catch (e) { return false; }
    },
    terrainAt: (lat, lon) => {
      if (!ready) return "open";
      const k = "t" + lat.toFixed(5) + "," + lon.toFixed(5), c = spotMemo(k); if (c !== undefined) return c;
      return spotKeep(k, terrainNow(lat, lon));
    },
    terrainNow: (lat, lon) => terrainNow(lat, lon),
    /** v0.28: what kind of place a point is, for monsters: town (no monsters), rural (houses nearby: weak ones),
        open, wild (woods, or no houses at all around: strong ones), water, or "" when it is off screen. */
    zoneAt: (lat, lon) => {
      // Only decided when zoomed in enough for houses to be drawn, so a place never flips between kinds.
      if (!ready) return "open";
      try {
        if (map.getZoom() < 13.5) return "";
        const p = map.project([lon, lat]), c = map.getCanvas(), w = c.clientWidth, h = c.clientHeight;
        if (p.x < -20 || p.y < -20 || p.x > w + 20 || p.y > h + 20) return "";
        // map not drawn here yet? (a query over the whole screen: asked at most twice a second, not once per monster)
        const nowT = Date.now();
        if (!zoneDrawn.t || nowT - zoneDrawn.t > 500) { zoneDrawn.t = nowT; zoneDrawn.v = !!map.queryRenderedFeatures({layers: ["town", "green", "water", "house", "minor", "main"].filter(id => map.getLayer(id))}).length; }
        if (!zoneDrawn.v) return "";
        const here = map.queryRenderedFeatures(p).map(f => f.layer.id);
        if (here.some(i => /^(ow-)?water/.test(i) || i === "river")) return "water";
        const greenHere = here.some(i => /^(ow-)?(green|park|wood)/.test(i));
        const m = 1 / (156543 * Math.cos(lat * Math.PI / 180) / Math.pow(2, map.getZoom())); // pixels per metre
        const count = metres => { const r = metres * m; return map.queryRenderedFeatures([[p.x - r, p.y - r], [p.x + r, p.y + r]], {layers: ["house", "town"].filter(id => map.getLayer(id))}).length; };
        if (!greenHere && here.some(i => /^(town|house)/.test(i))) return "town";
        if (count(60) >= 3) return "town";       // right among the houses
        if (count(300) >= 3) return "rural";     // a village nearby: weak monsters only
        if (count(700) >= 1) return "open";      // houses within reach: no mighty ones
        return "wild";                           // forest or far from anyone
      } catch (e) { return ""; }
    },
    /** v0.28: the adventure overworld: grass with trees in the countryside, thick woods, paved towns with roofs, rippling water, dirt trails. */
    overworld: on => {
      if (!ready) return;
      try { overworldSet(map, !!on); } catch (e) { console.warn(e); }
    },
    /** v0.28: towns and villages in the map data (the safe zones you can travel to): [{name, cls, lat, lon}]. */
    townsNear: () => {
      if (!ready) return [];
      try {
        return map.querySourceFeatures("m", {sourceLayer: "place"}).filter(f => f.geometry.type === "Point" && /^(city|town|village|suburb|hamlet)$/.test(f.properties["class"] || ""))
          .map(f => ({name: f.properties["name:latin"] || f.properties["name:en"] || f.properties.name || "", cls: f.properties["class"], lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0]}));
      } catch (e) { return []; }
    },
    /** Places in the map data around the view, for shops: [{name, cls, lat, lon}]. */
    places: () => {
      if (!ready) return [];
      try {
        return map.querySourceFeatures("m", {sourceLayer: "poi"}).filter(f => f.geometry.type === "Point")
          .map(f => ({name: f.properties.name || "", cls: f.properties["class"] || "", sub: f.properties.subclass || "", lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0]}));
      } catch (e) { return []; }
    },
    friends: (list, tap) => {
      pals.forEach(m => m.remove());
      pals = (list || []).map(f => {
        const e = document.createElement("div");
        e.className = "mark";
        e.innerHTML = f.html;
        e.addEventListener("click", ev => { ev.stopPropagation(); if (tap) tap(f.uid); });
        return new gl.Marker({element: e, anchor: "center"}).setLngLat([f.lon, f.lat]).addTo(map);
      });
    },
    /** Names under the place icons, or icons alone. */
    poiNames: on => { poiNames = !!on; if (ready) map.setLayoutProperty("poi-icon", "text-field", on ? NAME : ""); },
    pois: groups => { shownPois = groups; if (ready) map.setFilter("poi-icon", poiFilter(groups)); },
    resize: () => map.resize(),
    refresh: () => map.refreshTiles("m"),
    remove: () => { clearTimeout(lost); map.remove(); }
  };
}
