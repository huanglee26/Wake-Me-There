"use strict";
/* v0.52: sound effects for skills and battle moments (v0.57: the combat sounds are now big and cinematic). Synth sounds (Web Audio, no files), quieter than the
   music's peaks and never harsh: a swish for blades, a thump for blunt blows, a twang for bows, one sound for each element,
   a rising chime for healing, a sparkle for buffs, a glassy crack for a Break. Options > Sound > Sound effects. */
var SFX = {on: true, last: {}};
try { var _sx = JSON.parse(localStorage.getItem("wmt.sfx") || "{}"); if (_sx.on === false) SFX.on = false; } catch (e) {}
function sfxSave() { try { localStorage.setItem("wmt.sfx", JSON.stringify({on: SFX.on})); } catch (e) {} }
function sfxCtx() {
  if (!SFX.on || typeof musCtx !== "function") return null;
  var c = musCtx(); if (!c) return null;
  if (!SFX.out) { // v0.57: a bigger chain. Bright and loud, a hall behind the blows, a drive bus for grit; a limiter keeps it from clipping
    var master = c.createGain(); master.gain.value = .9;
    var comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 6; comp.ratio.value = 8; comp.attack.value = .002; comp.release.value = .18;
    master.connect(comp); comp.connect(c.destination);
    SFX.dry = c.createGain(); SFX.dry.gain.value = .55; SFX.dry.connect(master); // menus, cards and coins stay small and clean
    SFX.out = c.createGain(); SFX.out.gain.value = .85;
    var air = c.createBiquadFilter(); air.type = "lowpass"; air.frequency.value = 14000; SFX.out.connect(air); air.connect(master);
    var hall = c.createConvolver(), len = Math.floor(c.sampleRate * 1.6), ir = c.createBuffer(2, len, c.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = ir.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    hall.buffer = ir; var send = c.createGain(); send.gain.value = .07; // just a touch of room SFX.out.connect(send); send.connect(hall); hall.connect(master);
    SFX.drive = c.createWaveShaper(); var cv = new Float32Array(1024); for (var k = 0; k < 1024; k++) { var x = k / 511.5 - 1; cv[k] = Math.tanh(x * 3.2) / Math.tanh(3.2); }
    SFX.drive.curve = cv; SFX.drive.oversample = "2x"; SFX.drive.connect(SFX.out);
  }
  if (c.state === "suspended") { try { c.resume(); } catch (e) {} }
  return c;
}
// small building blocks
function sfxTone(type, f0, f1, t, dur, vol, att) {
  var c = SFX.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (att || .01)); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  o.connect(g); g.connect(SFX.bus || SFX.out); o.start(t); o.stop(t + dur + .02);
}
function sfxNoise(type, f0, f1, t, dur, vol, q, att) {
  var c = SFX.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = MUS.noise;
  f.type = type; f.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q || 1;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (att || .015)); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  s.connect(f); f.connect(g); g.connect(SFX.bus || SFX.out); s.start(t, Math.random() * .3); s.stop(t + dur + .02);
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
  SFX.bus = SFX_DRY[name] ? SFX.dry : null;
  try { f(now); } catch (e) {}
  SFX.bus = null;
}
var SFX_DRY = {card: 1, draw: 1, dice: 1, diceland: 1, coin: 1, turn: 1, tap: 1, sleep: 1, shield: 1, trap: 1};
/** Run part of a sound through the drive bus (grit and weight). */
function sfxGrit(fn) { var b = SFX.bus; SFX.bus = SFX.drive; try { fn(); } finally { SFX.bus = b; } }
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

// ---------- v0.57: epic combat sounds (blows, spells, Breaks and knockouts) ----------
(function () {
  var boom = function (t, f0, f1, dur, vol) { sfxGrit(function () { sfxTone("sine", f0, f1, t, dur, vol, .004); }); }; // the weight under every blow
  var crack = function (t, vol, dur) { sfxNoise("highpass", 2500, 1200, t, dur || .05, vol, .7, .001); };              // the transient that makes it hit
  Object.assign(SFX_LIB, {
    // a steel blade: a bright shing, the cut, a thud and a ring that hangs in the hall
    swish: function (t) {
      sfxNoise("bandpass", 7000, 1800, t, .14, .42, 3, .004); sfxGrit(function () { sfxTone("sawtooth", 2200, 500, t, .09, .12, .002); });
      crack(t + .05, .45); boom(t + .05, 150, 42, .32, .75);
      sfxTone("sine", 2637, 2600, t + .05, .5, .05, .002); sfxTone("sine", 3520, 3480, t + .05, .38, .035, .002);
    },
    // a heavy blow: a crack, a deep boom and dust
    thump: function (t) {
      crack(t, .5, .035); boom(t, 120, 34, .5, .95);
      sfxGrit(function () { sfxNoise("lowpass", 2200, 180, t, .26, .5, .8, .003); });
    },
    // a bowshot: the string, the whistle and the arrow striking home
    twang: function (t) {
      sfxTone("triangle", 196, 170, t, .22, .22, .002); sfxNoise("bandpass", 1200, 4200, t + .02, .16, .3, 4, .01);
      crack(t + .17, .45); boom(t + .17, 130, 45, .3, .7);
    },
    // a gunshot: a sharp report, the kick and the echo
    pop: function (t) {
      sfxGrit(function () { sfxNoise("highpass", 900, 600, t, .07, .9, .6, .001); }); boom(t, 95, 38, .34, .9);
      sfxNoise("lowpass", 1400, 300, t + .04, .6, .18, .5, .02);
    },
    // fire: a roaring burst that crackles
    fire: function (t) {
      sfxGrit(function () { sfxNoise("lowpass", 300, 3200, t, .5, .6, .9, .03); }); boom(t, 80, 40, .55, .8);
      for (var i = 0; i < 6; i++) crack(t + .08 + Math.random() * .4, .14 + Math.random() * .12, .02);
    },
    // ice: a cold flash, then a crystal shattering
    ice: function (t) {
      sfxNoise("highpass", 6000, 3000, t, .2, .3, .8, .01); [1760, 2349, 2960, 3520].forEach(function (f, i) { sfxTone("sine", f, f * .99, t + .1 + i * .03, .6, .09, .002); });
      crack(t + .1, .55, .09); boom(t + .1, 140, 50, .4, .7);
    },
    // thunder: a blinding crack and a long rolling tail
    thunder: function (t) {
      sfxGrit(function () { sfxTone("sawtooth", 1600, 90, t, .16, .4, .001); sfxNoise("bandpass", 3000, 500, t, .22, .8, .7, .002); });
      boom(t, 70, 28, .9, 1); sfxNoise("lowpass", 500, 80, t + .1, 1.4, .35, .6, .08);
    },
    // wind: a howling gust that tears past
    wind: function (t) { sfxNoise("bandpass", 300, 3000, t, .5, .45, 3, .08); sfxNoise("bandpass", 2400, 500, t + .25, .4, .3, 3, .02); boom(t + .3, 110, 45, .3, .5); },
    // earth: the ground heaves and stone tumbles
    earth: function (t) {
      boom(t, 62, 26, 1, 1); sfxGrit(function () { sfxNoise("lowpass", 900, 120, t, .7, .6, .7, .01); });
      for (var i = 0; i < 5; i++) sfxNoise("bandpass", 600 + Math.random() * 800, 300, t + .1 + i * .09, .08, .2, 2, .003);
    },
    // water: a crashing wave
    water: function (t) { sfxNoise("bandpass", 600, 2600, t, .25, .5, 1.2, .04); sfxNoise("lowpass", 1800, 250, t + .15, .6, .4, .7, .02); boom(t + .12, 100, 40, .4, .65); },
    // holy light: a radiant chord over a deep swell
    light: function (t) {
      [523, 659, 784, 1047, 1319].forEach(function (f, i) { sfxTone("sawtooth", f, f, t + i * .02, .9, .035, .08); sfxTone("sine", f * 2, f * 2, t + i * .03, .7, .04, .01); });
      boom(t, 90, 45, .7, .6); sfxNoise("highpass", 7000, 5000, t, .6, .12, .5, .1);
    },
    // darkness: a growl rising out of the deep, then the impact
    dark: function (t) {
      sfxGrit(function () { sfxTone("sawtooth", 55, 82, t, .55, .3, .3); sfxTone("sawtooth", 58, 87, t, .55, .2, .3); });
      crack(t + .5, .4); boom(t + .5, 90, 30, .6, .9);
    },
    poison: function (t) { sfxGrit(function () { sfxNoise("bandpass", 400, 1400, t, .35, .4, 5, .02); }); for (var i = 0; i < 4; i++) sfxTone("sine", 200 + i * 70, 600 + i * 90, t + .05 + i * .06, .1, .1, .005); boom(t + .1, 100, 45, .3, .5); },
    // arcane magic: a charging zap and a blast
    magic: function (t) {
      sfxTone("sine", 300, 1800, t, .22, .2, .02); sfxTone("triangle", 450, 2700, t, .22, .1, .02);
      crack(t + .22, .45); boom(t + .22, 140, 40, .45, .8); sfxNoise("highpass", 4000, 2000, t + .22, .4, .15, .6, .01);
    },
    // a Break: armour shattering
    brk: function (t) {
      crack(t, .8, .12); [2093, 2794, 3136, 3951].forEach(function (f, i) { sfxTone("sine", f, f * .95, t + i * .025, .7, .08, .002); });
      boom(t, 160, 36, .7, 1); sfxGrit(function () { sfxNoise("bandpass", 3500, 900, t, .5, .5, 1.2, .002); });
    },
    // a knockout: a heavy fall
    ko: function (t) { boom(t, 200, 30, .8, .9); sfxNoise("lowpass", 1200, 100, t, .5, .35, .6, .005); sfxTone("sawtooth", 220, 55, t, .6, .08, .01); },
    // a dodge or a miss: a fast whoosh
    dodge: function (t) { sfxNoise("bandpass", 600, 3600, t, .22, .4, 2.5, .03); },
    miss: function (t) { sfxNoise("bandpass", 2600, 700, t, .18, .3, 2.5, .01); }
  });
})();

// ---------- v0.57b: real recorded combat sounds, softened to the game's cozy feel (rounded highs, tamed hits, warm and quiet) (CC0 recordings in assets/sfx, see sfx/CREDITS.txt) ----------
// Each name plays one of a few takes at a slightly varied pitch, so repeated hits never sound the same. Until a take has
// loaded, the synth version above stands in.
var SFX_REC = {swish: ["blade", 3], thump: ["blunt", 4], maul: ["maul", 3], twang: ["bow", 2], pop: ["gun", 3], fire: ["fire", 2], ice: ["ice", 4],
  thunder: ["thunder", 2], wind: ["wind", 2], earth: ["earth", 2], water: ["water", 3], light: ["light", 2], dark: ["dark", 3], poison: ["poison", 2],
  magic: ["magic", 5], brk: ["brk", 2], ko: ["ko", 1], dodge: ["whoosh", 4], miss: ["whoosh", 4]};
var SFX_BUF = {}, SFX_LOADING = false;
function sfxLoadAll(c) {
  if (SFX_LOADING || !c || typeof fetch !== "function") return; SFX_LOADING = true;
  var seen = {};
  Object.keys(SFX_REC).forEach(function (k) {
    var base = SFX_REC[k][0], n = SFX_REC[k][1]; if (seen[base]) return; seen[base] = 1;
    for (var i = 1; i <= n; i++) (function (url) {
      fetch(url).then(function (r) { return r.ok ? r.arrayBuffer() : null; }).then(function (ab) {
        if (!ab) return; c.decodeAudioData(ab, function (buf) { (SFX_BUF[base] = SFX_BUF[base] || []).push(buf); }, function () {});
      }).catch(function () {});
    })("sfx/" + base + "_" + i + ".ogg");
  });
}
SFX_LIB.maul = SFX_LIB.thump; // a monster's blow (the synth stand-in)
(function () {
  var _ctx = sfxCtx;
  sfxCtx = function () { var c = _ctx.apply(this, arguments); if (c) sfxLoadAll(c); return c; };
  var _sfx = sfx;
  sfx = function (name, delay, vol) {
    var rec = SFX_REC[name], bufs = rec && SFX_BUF[rec[0]];
    if (rec && (!bufs || !bufs.length)) return; // a combat sound before its recording has loaded: stay quiet
    if (!bufs || !bufs.length) return _sfx.apply(this, arguments);
    var c = sfxCtx(); if (!c) return;
    var now = c.currentTime + (delay || 0);
    if (SFX.last[name] && now - SFX.last[name] < .05) return; SFX.last[name] = now;
    try {
      var src = c.createBufferSource(), g = c.createGain();
      src.buffer = bufs[Math.floor(Math.random() * bufs.length)];
      src.playbackRate.value = .96 + Math.random() * .08;
      g.gain.value = (vol || 1) * (SFX_REC_VOL[name] || 1);
      src.connect(g); g.connect(SFX.out); src.start(now);
    } catch (e) {}
  };
})();
var SFX_REC_VOL = {dodge: .6, miss: .45, ko: .8, light: .9};
// a monster's blow sounds different from yours
(function () {
  if (typeof rtHit === "function") { var _h = rtHit; rtHit = function (m) { var keep = SFX_LIB.thump, k2 = sfx; if (m && m.side === "foe") { var s0 = sfx; sfx = function (n, d, v) { return s0(n === "thump" ? "maul" : n, d, v); }; try { return _h.apply(this, arguments); } finally { sfx = s0; } } return _h.apply(this, arguments); }; }
  if (typeof monsterMove === "function") { var _mm = monsterMove; monsterMove = function () { var s0 = sfx; sfx = function (n, d, v) { return s0(n === "thump" ? "maul" : n, d, v); }; try { return _mm.apply(this, arguments); } finally { sfx = s0; } }; }
})();
