"use strict";
/* v0.72 (Chat B): the twelve newer adventurers become full characters (owner, 26 Dec 2026: "make new characters").
   Hana, Vladislav, Ruka, Goldie, Fenna, Jax, Sterling, Bjorn, Tala, Dayang, Lumi and Kit joined in v0.19 with no RECRUIT entry,
   so they had no passive, Special, Ultimate or Duo move (and rpg.js crashed reading their Duo before v0.71).
   Each now gets the same four abilities as the first fifteen, built only from effects runEffect already knows,
   plus an ascended title. Their sprite numbers are the v0.60 ones (CH_REC), so they look the same as before.
   Only missing ids are added: an entry someone writes into rpg.js later wins. */
var NREC = {
  hana: {passive: "dragoon", pText: "Skyhunter: her arrows strike fliers 50% harder",
    sp: {name: "Snare Shot", kind: "hit", type: "bow", pow: 1.1, to: "one", st: "slow", ch: .8},
    ult: {name: "Hundred Hawks", kind: "hit", type: "bow", pow: .8, hits: 4, to: "rnd", fx: "nova"},
    duo: {name: "Crossfire", kind: "hit", type: "bow,wind", pow: .8, to: "all"}},
  vlad: {passive: "riposte", pText: "Night Duelist: counters 40% of physical hits",
    sp: {name: "Blood Kiss", kind: "hit", type: "dark", pow: 1.3, to: "one", drain: true},
    ult: {name: "Crimson Moon", kind: "magic", type: "dark", pow: 1.5, to: "all", drain: true, fx: "vortex"},
    duo: {name: "Danse Macabre", kind: "hit", type: "dagger,dark", pow: .8, hits: 2, to: "one", drain: true}},
  ruka: {passive: "scholar", pText: "Beast Lore: reveals one weak spot of every monster",
    sp: {name: "Taming Lash", kind: "status", st: "sleep", ch: .5, to: "one"},
    ult: {name: "Stampede", kind: "hit", type: "spear", pow: 1.1, hits: 3, to: "rnd", fx: "bighit"},
    duo: {name: "Pack Hunt", kind: "hit", type: "spear,wind", pow: .8, to: "all"}},
  goldie: {passive: "pickpocket", pText: "Haggler: her hits may pocket Lumens",
    sp: {name: "Coin Toss", kind: "hit", type: "axe", pow: 1.1, to: "one", steal: 3},
    ult: {name: "Golden Avalanche", kind: "hit", type: "axe", pow: 1, hits: 2, to: "all", steal: 6, fx: "boom"},
    duo: {name: "Hard Bargain", kind: "hit", type: "axe", pow: 1.6, to: "one", shield: 1, steal: 2}},
  fenna: {passive: "herbalist", pText: "Apothecary: items heal 50% more",
    sp: {name: "Tonic Mist", kind: "heal", to: "party", pow: .6},
    ult: {name: "Verdant Bloom", kind: "heal", full: true, to: "party", fx: "bloom"},
    duo: {name: "Venom Draught", kind: "magic", type: "wind", pow: 1, to: "all", st: "poison", ch: .5}},
  jax: {passive: "first", pText: "Quickdraw: acts first, and his shots never miss",
    sp: {name: "Piercing Round", kind: "hit", type: "gun", pow: 1.4, to: "one", shield: 1},
    ult: {name: "Dead Eye", kind: "hit", type: "gun", pow: 3, to: "one", fx: "ultimate"},
    duo: {name: "Covering Fire", kind: "hit", type: "gun", pow: .6, hits: 4, to: "rnd"}},
  sterling: {passive: "inspire", pText: "Rousing Speech: the party's Limit fills 50% faster",
    sp: {name: "Market Rally", kind: "buff", to: "party", buff: {atk: 1.25, def: 1.2}},
    ult: {name: "Golden Parachute", kind: "heal", to: "party", pow: 1, buff: {def: 1.4}, fx: "ring"},
    duo: {name: "Golden Handshake", kind: "hit", type: "light", pow: 1.4, to: "one", shield: 1}},
  bjorn: {passive: "demolisher", pText: "Shieldbreaker: breaks two shields with a weak-spot hit",
    sp: {name: "Anvil Drop", kind: "hit", type: "axe", pow: 1.4, to: "one", st: "stun", ch: .35},
    ult: {name: "Forgefire", kind: "magic", type: "fire", pow: 1.4, to: "all", buff: {atk: 1.3}, fx: "boom"},
    duo: {name: "Hammer and Tongs", kind: "hit", type: "axe,fire", pow: .9, to: "one", shield: 2}},
  tala: {passive: "haste", pText: "Tidecaller: the party is 15% faster",
    sp: {name: "Riptide", kind: "magic", type: "ice", pow: 1.3, to: "one", st: "slow", ch: .6},
    ult: {name: "Tidal Wave", kind: "magic", type: "ice", pow: 1.5, to: "all", fx: "vortex"},
    duo: {name: "Maelstrom", kind: "magic", type: "wind", pow: 1.1, to: "all"}},
  dayang: {passive: "lucky", pText: "Moonlit Edge: 20% critical hits (and 5% for you)",
    sp: {name: "Crescent Cut", kind: "hit", type: "sword", pow: .8, to: "all"},
    ult: {name: "Eclipse Blade", kind: "hit", type: "sword", pow: 1.1, hits: 3, to: "one", fx: "ultimate"},
    duo: {name: "Twin Moons", kind: "hit", type: "sword", pow: .9, hits: 3, to: "one", fx: "slash"}},
  lumi: {passive: "regen", pText: "Lantern Light: the party heals 3% each round",
    sp: {name: "Guiding Light", kind: "magic", type: "light", pow: 1.2, to: "one", st: "blind", ch: .5},
    ult: {name: "Dawn Lantern", kind: "revive", to: "party", fx: "ring"},
    duo: {name: "Radiant Path", kind: "magic", type: "light", pow: 1.1, to: "all", heal: .3}},
  kit: {passive: "guard", pText: "Deck Brawler: counters 35% of physical hits",
    sp: {name: "Grapeshot", kind: "hit", type: "gun", pow: .7, to: "all"},
    ult: {name: "Broadside", kind: "hit", type: "gun,fire", pow: 1, to: "all", fx: "xboom"},
    duo: {name: "Boarding Party", kind: "hit", type: "gun,sword", pow: .8, hits: 2, to: "rnd", steal: 3}}
};
var NREC_TITLE = {hana: "Hana the Hawk Queen", vlad: "Vladislav, Lord of Night", ruka: "Ruka the Beast Sovereign", goldie: "Goldie the Gold Baroness",
  fenna: "Fenna the Grand Apothecary", jax: "Jax Deadeye", sterling: "Sterling the Tycoon", bjorn: "Bjorn the Forgelord",
  tala: "Tala the Tidecaller", dayang: "Dayang of the Silver Moon", lumi: "Lumi the Lightbringer", kit: "Captain Kit"};
(function () {
  if (typeof RECRUIT === "undefined") return;
  Object.keys(NREC).forEach(function (k) {
    if (RECRUIT[k]) return;
    var r = NREC[k]; r.srw = (window.CH_REC && CH_REC[k]) || 0;
    if (!r.srw) delete r.srw; // chSrw then falls back to the class look
    RECRUIT[k] = r;
    if (typeof ASC_TITLE !== "undefined" && !ASC_TITLE[k]) ASC_TITLE[k] = NREC_TITLE[k];
  });
})();
