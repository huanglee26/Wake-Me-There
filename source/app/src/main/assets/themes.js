"use strict";
/* The four looks. Shared by the app screen and the floating minimap. */
var THEMES = {
  normal: {name: "Normal",
    words: {idle: "Sleep. I will wake you there.", go: "Wake me there", end: "End trip", tag: "", bar: "", mine: "My stop"},
    me: {cls: "me", html: ""},
    pin: {html: '<svg width="40" height="48" viewBox="0 0 20 24" class="pinsvg"><path d="M10 1C5 1 1.5 4.7 1.5 9.3 1.5 15.5 10 23 10 23s8.5-7.5 8.5-13.7C18.5 4.7 15 1 10 1z"/><circle cx="10" cy="9.2" r="3.4"/></svg>', anchor: "bottom"}},
  fantasy: {name: "Fantasy",
    words: {idle: "Rest, traveler. I shall wake thee.", go: "Begin the quest", end: "End the quest", tag: "Quest", bar: "Journey", mine: "Destination"},
    me: {cls: "seal", html: '<svg width="28" height="28" viewBox="0 0 28 28"><circle cx="14" cy="14" r="12" fill="#8b1e1e" stroke="#e3c46f" stroke-width="2.5"/><path d="M14 6.5l2.300 4.800 5.200.7-3.800 3.600 1 5.200-4.700-2.500-4.700 2.500 1-5.200-3.800-3.600 5.200-.7z" fill="#e3c46f"/></svg>'},
    pin: {html: '<svg width="42" height="42" viewBox="0 0 40 40"><path d="M8 8L32 32M32 8L8 32" stroke="#f3e5bd" stroke-width="11" stroke-linecap="round"/><path d="M8 8L32 32M32 8L8 32" stroke="#8b1e1e" stroke-width="6.5" stroke-linecap="round"/></svg>', anchor: "center"}},
  pixel: {name: "Pixel",
    words: {idle: "ZZZ... I'll wake you up!", go: "START!", end: "QUIT TRIP", tag: "NEXT STOP", bar: "EXP", mine: "GOAL"},
    me: {cls: "sprite", html: '<svg width="36" height="28" viewBox="0 0 18 14" shape-rendering="crispEdges"><path fill="#202020" d="M2 0h14v1h1v10h-1v1H2v-1H1V1h1z"/><path fill="#f8d030" d="M2 1h14v9H2z"/><path fill="#5898f8" d="M3 2h3v3H3zM7 2h3v3H7zM11 2h4v3h-4z"/><path fill="#d82800" d="M2 7h14v1H2z"/><path fill="#202020" d="M3 10h4v4H3zM11 10h4v4h-4z"/><path fill="#b8b8b8" d="M4 11h2v2H4zM12 11h2v2h-2z"/></svg>'},
    pin: {html: '<svg width="32" height="40" viewBox="0 0 16 20" shape-rendering="crispEdges"><path fill="#202020" d="M2 0h2v20H2zM4 1h10v1h1v7h-1v1H4z"/><path fill="#d82800" d="M4 2h10v7H4z"/><path fill="#f8f8f8" d="M6 3h2v2H6zM10 3h2v2h-2zM8 5h2v2H8zM6 7h2v1H6zM10 7h2v1h-2z"/></svg>', anchor: "bottom-left", offset: [-6, 0]}},
  world: {name: "Open world",
    words: {idle: "Set a waypoint. Get some sleep.", go: "Set waypoint", end: "Cancel mission", tag: "Objective", bar: "", mine: "Waypoint"},
    me: {cls: "arrow", html: '<svg width="30" height="30" viewBox="0 0 30 30"><path d="M15 2.500l9.500 24-9.500-5.500-9.500 5.500z" fill="#fff" stroke="#10181c" stroke-width="2.200" stroke-linejoin="round"/></svg>', turn: true},
    pin: {html: '<svg width="36" height="36" viewBox="0 0 34 34"><circle cx="17" cy="17" r="14.500" fill="#ffd23f" stroke="#10181c" stroke-width="2.500"/><path d="M13 9.500v15M13 10.500h9l-2.500 3.500 2.500 3.500h-9" fill="#10181c" stroke="#10181c" stroke-width="2" stroke-linejoin="round"/></svg>', anchor: "center"}}
};
// unlocked with coins in the shop
THEMES.blueprint = {name: "Blueprint", price: 150,
  words: {idle: "Plan the route. Rest the engineer.", go: "Start the plan", end: "End the plan", tag: "Target", bar: "Progress", mine: "Target"},
  me: {cls: "", html: '<svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="9" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M13 1v8M13 17v8M1 13h8M17 13h8" stroke="#fff" stroke-width="2"/></svg>'},
  pin: {html: '<svg width="34" height="34" viewBox="0 0 34 34"><rect x="5" y="5" width="24" height="24" fill="#ffd166" stroke="#173f70" stroke-width="2.5" transform="rotate(45 17 17)"/></svg>', anchor: "center"}};
THEMES.xmas = {name: "Christmas", price: 250,
  words: {idle: "Snooze. Santa's elf will wake you.", go: "Ho ho, let's go!", end: "End the sleigh ride", tag: "Sleigh ride to", bar: "Presents", mine: "Chimney"},
  me: {cls: "", html: '<svg width="30" height="30" viewBox="0 0 30 30"><path d="M15 3l4 7h-2.5l4.5 7h-3l5 8H7l5-8H9l4.5-7H11z" fill="#1e8f4e" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><circle cx="15" cy="3" r="2.4" fill="#ffd166"/><path d="M13 25h4v3h-4z" fill="#8b5a2b"/></svg>'},
  pin: {html: '<svg width="34" height="36" viewBox="0 0 34 36"><rect x="4" y="12" width="26" height="22" rx="2" fill="#d62839" stroke="#fff" stroke-width="2"/><path d="M17 12v22M4 21h26" stroke="#ffd166" stroke-width="4"/><path d="M17 12c-3-7-11-6-7-1 2 2 7 1 7 1zm0 0c3-7 11-6 7-1-2 2-7 1-7 1z" fill="#ffd166"/></svg>', anchor: "bottom"}};
THEMES.neon = {name: "Neon", price: 300,
  words: {idle: "Night city. Systems on standby.", go: "Engage", end: "Disconnect", tag: "Destination", bar: "Sync", mine: "Target"},
  me: {cls: "arrow", html: '<svg width="30" height="30" viewBox="0 0 30 30"><path d="M15 2.5l9.5 24-9.5-5.5-9.5 5.5z" fill="#0b0616" stroke="#00e5ff" stroke-width="2.4" stroke-linejoin="round"/></svg>', turn: true},
  pin: {html: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="13" fill="none" stroke="#ff3fb4" stroke-width="3"/><circle cx="18" cy="18" r="5" fill="#ff3fb4"/></svg>', anchor: "center"}};
// accent: arrows and pointers; ring: the circle around the stop; bars: phone bars, light and dark; coin: what the coins are called
var LOOK = {
  normal: {accent: "#ffb300", ring: "#ffb300", bars: ["#ffffff", "#14171c"], coin: "Lumens", swatch: ["#f5f4f0", "#b4d7ea"]},
  fantasy: {accent: "#8b1e1e", ring: "#8b1e1e", bars: ["#f1e2b8", "#241d14"], coin: "Lumens", swatch: ["#ead7a4", "#9fc4b6"]},
  pixel: {accent: "#d82800", ring: "#f8f8f8", bars: ["#f8f8f8", "#101810"], coin: "Lumens", swatch: ["#88c070", "#5898f8"]},
  world: {accent: "#ffd23f", ring: "#ffd23f", bars: ["#0e1519", "#0e1519"], coin: "cash", swatch: ["#1e2a30", "#2c5a78"]},
  blueprint: {accent: "#ffd166", ring: "#ffffff", bars: ["#173f70", "#173f70"], coin: "Lumens", swatch: ["#1d4e89", "#ffffff"]},
  xmas: {accent: "#d62839", ring: "#d62839", bars: ["#fffaf3", "#141b26"], coin: "candy canes", swatch: ["#f4f7fb", "#d62839"]},
  neon: {accent: "#ff3fb4", ring: "#ff3fb4", bars: ["#120b24", "#120b24"], coin: "credits", swatch: ["#120b24", "#ff3fb4"]}
};
// icons for you on the map, bought in the shop. They replace the look's own.
var MARKERS = {
  plane: {name: "Paper plane", turn: true, html: '<svg width="32" height="32" viewBox="0 0 32 32"><path d="M16 2l11 27-11-7-11 7z" fill="#fff" stroke="#3a4a5a" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 2v20" stroke="#3a4a5a" stroke-width="1.5"/></svg>'},
  duck: {name: "Rubber duck", html: '<svg width="34" height="30" viewBox="0 0 34 30"><path d="M4 18c0 6 6 10 14 10s12-4 12-9c0-3-3-4-6-3-1-6-5-11-10-11S6 9 8 14c-2 0-4 1-4 4z" fill="#ffd23f" stroke="#8a6a00" stroke-width="1.6"/><circle cx="12" cy="10" r="1.6" fill="#1a1a1a"/><path d="M5 11l-4 1 4 2z" fill="#ff8a00"/></svg>'},
  rocket: {name: "Rocket", turn: true, html: '<svg width="30" height="36" viewBox="0 0 30 36"><path d="M15 1c6 5 8 13 7 22H8C7 14 9 6 15 1z" fill="#f4f4f4" stroke="#333" stroke-width="1.6"/><path d="M15 1c3 2.500 5 5 6 8H9c1-3 3-5.500 6-8z" fill="#e53935"/><circle cx="15" cy="14" r="3" fill="#4fc3f7" stroke="#333" stroke-width="1.2"/><path d="M8 18l-5 7 5-1zM22 18l5 7-5-1z" fill="#e53935" stroke="#333" stroke-width="1.2"/><path d="M11 24h8l-4 11z" fill="#ff9800"/></svg>'},
  jeepney: {name: "Jeepney", cls: "sprite", html: '<svg width="44" height="28" viewBox="0 0 22 14" shape-rendering="crispEdges"><path fill="#202020" d="M2 1h17v1h1v9h1v2H1v-2h1z"/><path fill="#c8ccd2" d="M3 2h16v8H3z"/><path fill="#d82800" d="M3 2h16v1H3z"/><path fill="#2050d8" d="M3 3h16v1H3z"/><path fill="#f8d030" d="M3 8h16v1H3z"/><path fill="#304050" d="M4 5h2v2H4zM7 5h2v2H7zM10 5h2v2h-2zM13 5h2v2h-2zM16 5h2v2h-2z"/><path fill="#f8d030" d="M10 0h2v1h-2z"/><path fill="#202020" d="M4 11h3v3H4zM15 11h3v3h-3z"/></svg>'}
};
/** Your own picture, once you have chosen one. v changes with every new picture. */
function customMarker(v) {
  if (!v) { delete MARKERS.custom; return; }
  MARKERS.custom = {name: "Your picture", html: '<img class="myicon" src="my/icon?v=' + v + '" alt="">'};
}
var SOUNDS = {chiptune: "8-bit fanfare", bells: "Bell tower", reveille: "Bugle call"};
/** The level grows with every coin ever earned, spent or not. */
function levelOf(earned) { return Math.floor(Math.sqrt((earned || 0) / 25)) + 1; }
function levelStart(l) { return 25 * (l - 1) * (l - 1); }
function themeOf(t) { return THEMES[t] ? t : "normal"; }

/* Places shown as icons on the map. The class names are the ones in the map data. */
var POI = { // icon and classes are 1-Bit Pack tile numbers (kenney.nl), drawn by art.js
  transit: {name: "Transit", icon: 95, color: "#1565c0", classes: {bus: 95, railway: 94, ferry_terminal: 95, harbor: 95, aerialway: 95}},
  food: {name: "Food", icon: 817, color: "#e65100", classes: {restaurant: 817, fast_food: 817, cafe: 671, bar: 670, beer: 670, ice_cream: 818, bakery: 818}},
  shop: {name: "Shops", icon: 242, color: "#6a1b9a", classes: {shop: 242, grocery: 916, clothing_store: 87, alcohol_shop: 670, mobile_phone: 242, hardware: 288, books: 290, laundry: 242, jewelry: 388, florist: 568, department_store: 242, furniture: 396, music: 823}},
  health: {name: "Health", icon: 582, color: "#c62828", classes: {hospital: 582, pharmacy: 578, dentist: 582, doctors: 582, veterinary: 373}},
  school: {name: "Schools", icon: 290, color: "#2e7d32", classes: {school: 290, college: 290, library: 290, kindergarten: 290}},
  church: {name: "Churches", icon: 825, color: "#5d4037", classes: {place_of_worship: 825}},
  money: {name: "Money", icon: 188, color: "#00695c", classes: {bank: 188, atm: 239, bureau_de_change: 819}},
  fuel: {name: "Fuel", icon: 488, color: "#37474f", classes: {fuel: 488, car: 43, charging_station: 488}},
  stay: {name: "Hotels", icon: 396, color: "#ad1457", classes: {lodging: 396, campsite: 396}},
  fun: {name: "Fun", icon: 617, color: "#f9a825", classes: {attraction: 617, cinema: 823, theatre: 823, museum: 1023, stadium: 824, zoo: 373, art_gallery: 617, castle: 1023}},
  outdoors: {name: "Outdoors", icon: 101, color: "#558b2f", classes: {park: 101, garden: 101, playground: 101, swimming: 101, golf: 101, beach: 101}},
  gov: {name: "Public", icon: 1023, color: "#455a64", classes: {town_hall: 1023, police: 33, post: 293, fire_station: 505}}
};
function poiGroup(cls) { for (var g in POI) if (POI[g].classes[cls]) return g; return null; }

/** The part of the route still ahead of you, starting where you are. line is [[lon, lat], ...]. */
function routeAhead(line, lat, lon) {
  if (!line || line.length < 2) return null;
  var k = Math.cos(lat * Math.PI / 180), best = 1e18, at = 0, px = lon, py = lat;
  for (var i = 0; i + 1 < line.length; i++) {
    var ax = (line[i][0] - lon) * k, ay = line[i][1] - lat, bx = (line[i + 1][0] - lon) * k, by = line[i + 1][1] - lat;
    var dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy, u = len ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len)) : 0;
    var cx = ax + u * dx, cy = ay + u * dy, d = cx * cx + cy * cy;
    if (d < best) { best = d; at = i; px = lon + cx / k; py = lat + cy; }
  }
  return [[lon, lat], [px, py]].concat(line.slice(at + 1));
}
