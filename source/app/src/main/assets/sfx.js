"use strict";
/* v0.52: sound effects for skills and battle moments. Soft, rounded synth sounds (Web Audio, no files), quieter than the
   music's peaks and never harsh: a swish for blades, a thump for blunt blows, a twang for bows, one sound for each element,
   a rising chime for healing, a sparkle for buffs, a glassy crack for a Break. Options > Sound > Sound effects. */
var SFX = {on: true, last: {}};
try { var _sx = JSON.parse(localStorage.getItem("wmt.sfx") || "{}"); if (_sx.on === false) SFX.on = false; } catch (e) {}
function sfxSave() { try { localStorage.setItem("wmt.sfx", JSON.stringify({on: SFX.on})); } catch (e) {} }
function sfxCtx() {
  if (!SFX.on || typeof musCtx !== "function") return null;
  var c = musCtx(); if (!c) return null;
  if (!SFX.out) {
    SFX.out = c.createGain(); SFX.out.gain.value = .55;
    var soft = c.createBiquadFilter(); soft.type = "lowpass"; soft.frequency.value = 6500; soft.Q.value = .4; // rounds off any edge
    var comp = c.createDynamicsCompressor(); comp.threshold.value = -24; comp.ratio.value = 4; // many sounds at once never pile up loud
    SFX.out.connect(soft); soft.connect(comp); comp.connect(c.destination);
  }
  if (c.state === "suspended") { try { c.resume(); } catch (e) {} }
  return c;
}
// small building blocks
function sfxTone(type, f0, f1, t, dur, vol, att) {
  var c = SFX.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (att || .01)); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  o.connect(g); g.connect(SFX.out); o.start(t); o.stop(t + dur + .02);
}
function sfxNoise(type, f0, f1, t, dur, vol, q, att) {
  var c = SFX.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = MUS.noise;
  f.type = type; f.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q || 1;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (att || .015)); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  s.connect(f); f.connect(g); g.connect(SFX.out); s.start(t, Math.random() * .3); s.stop(t + dur + .02);
}
var SFX_LIB = {
  swish: function (t) { sfxNoise("bandpass", 1800, 600, t, .18, .22, 1.4, .03); },
  thump: function (t) { sfxTone("sine", 150, 60, t, .16, .32, .006); sfxNoise("lowpass", 900, 300, t, .08, .08, .7); },
  tap: function (t) { sfxTone("triangle", 420, 260, t, .07, .12, .004); },
  twang: function (t) { sfxTone("triangle", 330, 300, t, .25, .16, .004); sfxNoise("bandpass", 3000, 1200, t, .14, .07, 2); },
  pop: function (t) { sfxTone("sine", 520, 180, t, .09, .2, .003); sfxNoise("lowpass", 2500, 600, t, .07, .1, .6); },
  fire: function (t) { sfxNoise("bandpass", 500, 1600, t, .42, .22, .8, .06); sfxTone("sine", 140, 90, t, .35, .12, .05); },
  ice: function (t) { [1568, 2093, 2637].forEach(function (f, i) { sfxTone("sine", f, f, t + i * .05, .5, .09); }); sfxNoise("highpass", 5000, 5000, t, .12, .04, .5); },
  thunder: function (t) { sfxTone("sawtooth", 880, 110, t, .22, .1, .003); sfxNoise("bandpass", 2400, 400, t, .3, .14, .9, .005); },
  wind: function (t) { sfxNoise("bandpass", 400, 2200, t, .45, .16, 2.5, .12); },
  earth: function (t) { sfxTone("sine", 90, 50, t, .45, .3, .02); sfxNoise("lowpass", 400, 150, t, .4, .12, .5, .02); },
  water: function (t) { sfxTone("sine", 420, 900, t, .12, .16, .01); sfxTone("sine", 600, 1100, t + .09, .1, .1, .01); },
  light: function (t) { [1047, 1319, 1568, 2093].forEach(function (f, i) { sfxTone("sine", f, f, t + i * .04, .6, .06); }); },
  dark: function (t) { sfxTone("sine", 110, 80, t, .55, .18, .25); sfxTone("triangle", 165, 120, t, .55, .06, .25); },
  poison: function (t) { [0, .07, .15].forEach(function (d, i) { sfxTone("sine", 300 + i * 90, 520 + i * 90, t + d, .08, .1, .01); }); },
  magic: function (t) { sfxTone("sine", 660, 990, t, .3, .1, .02); sfxTone("sine", 990, 1320, t + .06, .3, .06, .02); },
  heal: function (t) { [523, 659, 784, 1047].forEach(function (f, i) { sfxTone("sine", f, f, t + i * .07, .55, .09, .015); }); },
  buff: function (t) { [784, 988, 1175].forEach(function (f, i) { sfxTone("triangle", f, f * 1.02, t + i * .05, .3, .06); }); sfxNoise("highpass", 6000, 6000, t, .2, .03, .5, .05); },
  debuff: function (t) { sfxTone("triangle", 440, 300, t, .35, .1, .02); sfxTone("triangle", 466, 310, t, .35, .06, .02); },
  revive: function (t) { [392, 523, 659, 784].forEach(function (f) { sfxTone("sine", f, f, t, .9, .07, .08); }); sfxTone("sine", 1047, 1047, t + .2, .7, .06, .05); },
  coin: function (t) { sfxTone("square", 1976, 1976, t, .08, .04, .002); sfxTone("square", 2637, 2637, t + .07, .18, .04, .002); },
  brk: function (t) { [2093, 2794, 3136].forEach(function (f, i) { sfxTone("sine", f, f * .97, t + i * .02, .45, .07); }); sfxNoise("highpass", 3000, 1500, t, .3, .12, .6, .003); },
  dodge: function (t) { sfxNoise("bandpass", 900, 2600, t, .2, .12, 2, .04); },
  ko: function (t) { sfxTone("sine", 330, 120, t, .3, .14, .01); },
  card: function (t) { sfxNoise("bandpass", 2600, 1100, t, .09, .12, 1.2, .004); sfxTone("triangle", 230, 170, t + .03, .09, .1, .004); }, // a card laid on the table
  draw: function (t) { sfxNoise("bandpass", 2200, 4200, t, .13, .07, 1.5, .02); },
  dice: function (t) { for (var i = 0; i < 6; i++) { var d = i * (.06 + i * .012); sfxTone("triangle", 800 + Math.random() * 700, 600, t + d, .04, .07 - i * .007, .002); } },
  diceland: function (t) { sfxTone("triangle", 520, 380, t, .08, .1, .003); sfxTone("sine", 180, 120, t, .1, .1, .003); },
  trap: function (t) { sfxNoise("bandpass", 2600, 1100, t, .09, .1, 1.2, .004); sfxTone("sine", 220, 330, t + .05, .45, .1, .08); sfxTone("sine", 330, 494, t + .12, .45, .07, .08); },
  shield: function (t) { sfxTone("sine", 1319, 1319, t, .4, .07, .005); sfxTone("sine", 1976, 1976, t + .02, .3, .04, .005); },
  turn: function (t) { sfxTone("sine", 659, 659, t, .5, .07, .01); sfxTone("sine", 988, 988, t + .11, .6, .07, .01); },
  sleep: function (t) { sfxTone("sine", 660, 440, t, .5, .07, .05); },
  rumble: function (t) { sfxNoise("lowpass", 260, 70, t, 2.6, .2, .7, .35); sfxNoise("lowpass", 160, 60, t + .5, 2.2, .14, .7, .5); }, // distant thunder
  miss: function (t) { sfxNoise("bandpass", 1400, 900, t, .12, .06, 2, .02); }
};
var SFX_ELEM = {fire: "fire", flame: "fire", ice: "ice", frost: "ice", thunder: "thunder", lightning: "thunder", bolt: "thunder", wind: "wind", air: "wind",
  earth: "earth", stone: "earth", water: "water", light: "light", holy: "light", dark: "dark", shadow: "dark", poison: "poison"};
var SFX_BLADE = /sword|axe|dagger|katana|spear|claw|scythe|blade|knife|whip/;
/** Play a named sound (lightly limited so a flurry of hits stays gentle). */
function sfx(name, delay) {
  var c = sfxCtx(), f = SFX_LIB[name]; if (!c || !f) return;
  SFX.ctx = c; var now = c.currentTime + (delay || 0);
  if (SFX.last[name] && now - SFX.last[name] < .045) return; SFX.last[name] = now;
  try { f(now); } catch (e) {}
}
/** The sound for a skill or an attack. */
function sfxFor(x, weapon) {
  if (!x) return "tap";
  var k = x.kind, ty = String(x.type || "").toLowerCase();
  if (k === "heal" || k === "cure") return "heal";
  if (k === "revive") return "revive";
  if (k === "buff") return "buff";
  if (k === "status") return "debuff";
  if (k === "steal") return "coin";
  if (SFX_ELEM[ty]) return SFX_ELEM[ty];
  if (k === "magic") return "magic";
  var w = String(weapon || ty || "");
  if (/bow/.test(w)) return "twang";
  if (/gun/.test(w)) return "pop";
  return SFX_BLADE.test(w) ? "swish" : "thump";
}

// ---------- turn-based battles ----------
(function () {
  if (typeof doAction === "function") { var _da = doAction; doAction = function (u, x, targets, boost) { try { sfx(sfxFor(x, u && u.wtype)); } catch (e) {} return _da.apply(this, arguments); }; }
  if (typeof monsterMove === "function") { var _mm = monsterMove; monsterMove = function (u, a) { try { var kind = a && a[1], ty = a && a[2]; sfx(kind === "heal" ? "heal" : kind === "buff" ? "buff" : SFX_ELEM[String(ty || "").toLowerCase()] || "thump"); } catch (e) {} return _mm.apply(this, arguments); }; }
  if (typeof shatter === "function") { var _sh = shatter; shatter = function () { sfx("brk", .05); return _sh.apply(this, arguments); }; }
})();
// ---------- real-time battles ----------
(function () {
  if (typeof rtUse === "function") { var _ru = rtUse; rtUse = function (m, id, x) { var ok = _ru.apply(this, arguments); if (ok) sfx(sfxFor(x, m && m.u && m.u.wtype)); return ok; }; }
  if (typeof rtBasic === "function") { var _rb = rtBasic; rtBasic = function (m) { var hit = _rb.apply(this, arguments); if (hit) { var w = String(m.u.wtype || "").split(",")[0]; sfx(m.side === "foe" ? "thump" : m.range > 100 ? (/gun/.test(w) ? "pop" : /bow/.test(w) ? "twang" : "magic") : sfxFor({kind: "hit"}, w)); } return hit; }; }
  if (typeof rtDodge === "function") { var _rd = rtDodge; rtDodge = function () { var m = RT.ctl, before = m && m.dodgeCd; var r = _rd.apply(this, arguments); if (m && m.dodgeCd !== before) sfx("dodge"); return r; }; }
  if (typeof rtHit === "function") { var _rh = rtHit; rtHit = function (m) { if (m && m.side === "foe") sfx("thump"); return _rh.apply(this, arguments); }; } // a monster's blow lands
  if (typeof rtKo === "function") { var _rk = rtKo; rtKo = function (t) { sfx("ko"); return _rk.apply(this, arguments); }; }
  if (typeof rtFloat === "function") { var _rf = rtFloat; rtFloat = function (m, txt, cls) { if (cls === "break") sfx("brk"); else if (txt === "Evaded") sfx("miss"); return _rf.apply(this, arguments); }; }
})();
// ---------- Options > Sound ----------
(function () {
  if (typeof m3Groups !== "function") return;
  var _g = m3Groups;
  m3Groups = function () {
    var g = _g.apply(this, arguments);
    if (g.sound) { var at = g.sound.rows.findIndex(function (r) { return r.id === "musown"; }); g.sound.rows.splice(at < 0 ? 3 : at + 1, 0,
      {id: "sfx", label: "Sound effects", help: "Soft sounds for skills, hits, healing and Breaks in battle.", kind: "pick", vals: ["Off", "On"],
        get: function () { return SFX.on ? 1 : 0; }, set: function (v) { SFX.on = !!v; sfxSave(); if (SFX.on) sfx("buff"); }}); }
    return g;
  };
})();
