"use strict";
/* v0.52: music. Original chiptune pieces written for this game, played by a small synthesizer (Web Audio): no audio files.
   Each place has its own piece: the adventure map, battles, bosses, dungeons, card duels, and a victory fanfare.
   Players can set their own track for any of them (a file from the phone, kept on the phone). Music plays only in the
   adventure (never on the plain travel-alarm screens), pauses when the app is hidden, and can be turned off in Options > Sound. */
var MUS = {on: true, vol: 1, cur: null, own: {}, ownUrl: {}, style: "lofi"};
try { var _ms = JSON.parse(localStorage.getItem("wmt.music") || "{}"); if (_ms.on === false) MUS.on = false; if (_ms.vol != null) MUS.vol = _ms.vol; MUS.own = _ms.own || {}; if (_ms.style) MUS.style = _ms.style; } catch (e) {}
function musSave() { try { localStorage.setItem("wmt.music", JSON.stringify({on: MUS.on, vol: MUS.vol, own: MUS.own, style: MUS.style})); } catch (e) {} }
var MUS_VOLS = [.18, .32, .5]; // quiet, medium, loud

// ---------- the pieces ----------
// Eight steps to a bar (eighth notes). Lead and harmony: notes like "E5", "." rest, "-" hold. Chords drive bass and arpeggio.
var MUS_SONGS = {
  map: {name: "Footpath Morning", bpm: 104, lead: "pulse25", leadVol: .5, swing: 0,
    chords: "C G Am F C G F G",
    melody: ["E5 - G5 - C6 - B5 A5", "G5 - - - D5 - E5 F5", "E5 - A5 - C6 - B5 A5", "A5 - - - G5 - F5 -",
             "E5 - G5 - C6 - D6 E6", "D6 - B5 - G5 - A5 B5", "C6 - A5 - F5 - G5 A5", "G5 - - - - - . ."],
    bass: "R . 5 . R . 5 .", arp: "R 3 5 3 R 3 5 3", drums: "k . h . s . h . | k . h k s . h ."},
  battle: {name: "Steel and Courage", bpm: 150, lead: "pulse25", leadVol: .5,
    chords: "Am F G E Am F G E",
    melody: ["A5 . A5 C6 E6 - D6 C6", "C6 - A5 - F5 - A5 C6", "B5 . B5 D6 G6 - F6 E6", "E6 - - - G#5 - B5 D6",
             "C6 . C6 E6 A6 - G6 E6", "F6 - E6 - C6 - A5 -", "D6 - B5 - G5 - B5 D6", "E6 - D6 - C6 - B5 G#5"],
    bass: "R O R O R O R O", arp: "R 5 O 5 R 5 O 5", drums: "k h s h k k s h | k h s h k h s s"},
  boss: {name: "The Crowned Shadow", bpm: 164, lead: "pulse50", leadVol: .42,
    chords: "Dm Bb C A Dm Bb C A",
    melody: ["D6 - A5 - D6 E6 F6 -", "F6 - D6 - Bb5 - D6 F6", "E6 - C6 - G5 - C6 E6", "C#6 - E6 - A6 - G6 E6",
             "F6 E6 D6 - A5 - D6 -", "D6 C6 Bb5 - F5 - Bb5 -", "C6 Bb5 A5 - G5 - E5 -", "A5 - C#6 - E6 - A6 -"],
    bass: "R R O R R O R O", arp: "R 3 5 O R 3 5 O", drums: "k h s k k h s h | k k s h k k s s"},
  dungeon: {name: "Lantern in the Deep", bpm: 76, lead: "tri", leadVol: .6, echo: true,
    chords: "Em C Am B Em C Am B",
    melody: ["B4 - - - E5 - - -", "G5 - - - E5 - D5 -", "C5 - - - A4 - - -", "B4 - - - D#5 - F#5 -",
             "G5 - - - F#5 - E5 -", "E5 - - - G5 - - -", "A5 - - - G5 - E5 -", "F#5 - - - - - . ."],
    bass: "R - - - - - - -", arp: ". . 5 . . . 3 .", drums: "k . . . . . . . | k . . . . . . ."},
  duel: {name: "The Lamplit Table", bpm: 116, lead: "pulse25", leadVol: .45, swing: .18,
    chords: "G C D G Em C D G",
    melody: ["B5 - D6 - G6 - D6 B5", "C6 - E6 - G6 - E6 C6", "D6 - F#6 - A6 - F#6 D6", "B5 - G5 - - - . .",
             "G5 - B5 - E6 - B5 G5", "E6 - D6 - C6 - B5 A5", "A5 - B5 - C6 - D6 F#6", "G6 - - - - - . ."],
    bass: "R . 5 . R . 5 .", arp: ". 3 . 5 . 3 . 5", drums: "k . h . s . h . | k . h . s . h h"},
  victory: {name: "Hard-Won Day", bpm: 138, lead: "pulse25", leadVol: .55, once: true,
    chords: "C G C C",
    melody: ["G5 E5 G5 C6 - - E6 -", "D6 C6 D6 G6 - - - -", "E6 D6 C6 G5 C6 - E6 -", "G6 - - - - - - -"],
    bass: "R . R . 5 . R .", arp: "R 3 5 O 5 3 R .", drums: "k . s . k . s . | k . s s k . . ."}
};
/* v0.52: the lofi set (the default style): slow, swung, seventh chords on a soft electric piano, warm bass, gentle drums,
   a warm filter with a little tape wobble and vinyl crackle. Pads: "X" strikes the bar's chord, "-" holds it. */
var MUS_LOFI = {
  map: {name: "Rainy Window Walk", bpm: 82, swing: .22, chords: "Fmaj7 Em7 Dm7 Cmaj7 Fmaj7 Em7 Dm7 G7",
    melody: [". . A5 - G5 - E5 -", "D5 - - - . . . .", ". . F5 - E5 - C5 -", "B4 - - - G4 - . .",
             ". . A5 - C6 - B5 A5", "G5 - - - E5 - . .", "F5 - E5 - D5 - C5 -", "D5 - - - - - . ."],
    pad: "X - - - - - X -", bass: "R - - . 5 - R .", drums: "k . h . s . h k | . k h . s . h ."},
  battle: {name: "Steady Focus", bpm: 92, swing: .15, chords: "Am7 Dm7 G7 Cmaj7 Fmaj7 Bm7b5 E7 Am7",
    melody: [". E5 A5 - C6 - B5 A5", "F5 - - - A5 - G5 F5", "D5 - G5 - B5 - A5 G5", "E5 - - - . . . .",
             ". A5 C6 - E6 - D6 C6", "B5 - - - D6 - C6 B5", "G#5 - B5 - D6 - B5 G#5", "A5 - - - - - . ."],
    pad: "X - - X - - X -", bass: "R - R 5 - R 5 .", drums: "k . h k s . h . | k k h . s . h h"},
  boss: {name: "Heavy Clouds", bpm: 86, swing: .1, chords: "Dm7 Bbmaj7 Gm7 A7 Dm7 Bbmaj7 Gm7 A7",
    melody: ["D5 - F5 - A5 - - .", ". . D6 - C6 - Bb5 -", "G5 - - - Bb5 - A5 G5", "C#5 - E5 - G5 - - .",
             "F5 - A5 - D6 - - .", ". . F6 - E6 - D6 -", "Bb5 - A5 - G5 - F5 -", "E5 - - - C#5 - - ."],
    pad: "X - - - X - - -", bass: "R - - R 5 - O .", drums: "k . h . s . h . | k . k . s . h ."},
  dungeon: {name: "Candle Corridors", bpm: 68, swing: .2, echo: true, chords: "Em7 Cmaj7 Am7 B7 Em7 Cmaj7 Am7 B7",
    melody: ["B4 - - - . . . .", ". . E5 - - - D5 -", "C5 - - - . . . .", ". . D#5 - F#5 - - -",
             "G5 - - - . . . .", ". . B5 - - - G5 -", "A5 - - - E5 - - -", "F#5 - - - - - . ."],
    pad: "X - - - - - - -", bass: "R - - - 5 - - -", drums: "k . . . . . h . | k . . . s . . ."},
  duel: {name: "Tavern Tea", bpm: 80, swing: .25, chords: "Gmaj7 Em7 Am7 D7 Gmaj7 Em7 Am7 D7",
    melody: ["B4 - D5 - F#5 - - .", "G5 - - - E5 - . .", ". . C5 - E5 - G5 -", "F#5 - - - D5 - . .",
             "B5 - A5 - G5 - F#5 -", "E5 - - - G5 - B5 -", "A5 - G5 - E5 - C5 -", "D5 - - - - - . ."],
    pad: "X - - - X - - -", bass: "R - 5 - R - 5 -", drums: "k . h . s . h . | k . h k s . h ."},
  victory: {name: "Small Win", bpm: 84, swing: .2, once: true, chords: "Cmaj7 Am7 Dm7 Cmaj7",
    melody: ["E5 - G5 - B5 - - .", "C6 - - - A5 - . .", ". . F5 - A5 - C6 -", "E6 - - - - - - -"],
    pad: "X - - - - - - -", bass: "R - - - 5 - - -", drums: "k . h . s . h . | k . . . . . . ."}
};
Object.keys(MUS_LOFI).forEach(function (k) { MUS_LOFI[k].lofi = true; });
function musSongs() { return MUS.style === "chip" ? MUS_SONGS : MUS_LOFI; }
var MUS_PLACES = [["map", "Adventure map"], ["battle", "Battles"], ["boss", "Boss battles"], ["dungeon", "Dungeons"], ["duel", "Card duels"], ["victory", "Victory"]];

// ---------- the synthesizer ----------
var MUS_NOTE = {C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11};
function musMidi(n) { var m = /^([A-G][#b]?)(-?\d)$/.exec(n); return m ? 12 * (+m[2] + 1) + MUS_NOTE[m[1]] : null; }
function musHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
function musChord(c) {
  var m = /^([A-G][#b]?)(maj7|m7b5|m7|7|m)?$/.exec(c), r = MUS_NOTE[m[1]], q = m[2] || "";
  var third = /^m/.test(q) && q !== "maj7" ? 3 : 4, fifth = q === "m7b5" ? 6 : 7, sev = q === "maj7" ? 11 : /7/.test(q) ? 10 : null;
  return {root: r, third: r + third, fifth: r + fifth, sev: sev == null ? null : r + sev};
}
function musCtx() {
  if (MUS.ctx) return MUS.ctx;
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  var c = new AC(); MUS.ctx = c;
  MUS.out = c.createGain(); MUS.out.gain.value = MUS_VOLS[MUS.vol] || .32; MUS.out.connect(c.destination);
  MUS.bus = c.createGain(); MUS.bus.connect(MUS.out);
  // a soft echo for the deep places
  MUS.dly = c.createDelay(1); MUS.dly.delayTime.value = .32; MUS.fb = c.createGain(); MUS.fb.gain.value = .32; MUS.wet = c.createGain(); MUS.wet.gain.value = 0;
  MUS.dly.connect(MUS.fb); MUS.fb.connect(MUS.dly); MUS.dly.connect(MUS.wet); MUS.wet.connect(MUS.out);
  var pulse = function (d) { var n = 32, re = new Float32Array(n), im = new Float32Array(n); for (var k = 1; k < n; k++) { re[k] = 2 / (k * Math.PI) * Math.sin(2 * Math.PI * k * d); im[k] = 2 / (k * Math.PI) * (1 - Math.cos(2 * Math.PI * k * d)); } return c.createPeriodicWave(re, im); };
  MUS.waves = {pulse25: pulse(.25), pulse50: pulse(.5), pulse12: pulse(.125)};
  var len = c.sampleRate * .5, nb = c.createBuffer(1, len, c.sampleRate), d0 = nb.getChannelData(0); for (var i = 0; i < len; i++) d0[i] = Math.random() * 2 - 1; MUS.noise = nb;
  // lofi: a warm filter, a slow tape wobble on the keys, and vinyl crackle
  MUS.warm = c.createBiquadFilter(); MUS.warm.type = "lowpass"; MUS.warm.frequency.value = 2300; MUS.warm.Q.value = .6; MUS.warm.connect(MUS.out);
  MUS.lfo = c.createOscillator(); MUS.lfo.frequency.value = .33; MUS.lfoAmt = c.createGain(); MUS.lfoAmt.gain.value = 9; MUS.lfo.connect(MUS.lfoAmt); MUS.lfo.start();
  var vl = c.sampleRate * 4, vb = c.createBuffer(1, vl, c.sampleRate), vd = vb.getChannelData(0);
  for (var j = 0; j < vl; j++) { vd[j] = (Math.random() * 2 - 1) * .012; if (Math.random() < .00035) vd[j] += (Math.random() < .5 ? -1 : 1) * (.25 + Math.random() * .5); }
  MUS.vinylBuf = vb; MUS.vinylGain = c.createGain(); MUS.vinylGain.gain.value = 0; var hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 900;
  MUS.vinylGain.connect(hp); hp.connect(MUS.out);
  return c;
}
function musTone(wave, hz, t, dur, vol, echo) {
  var c = MUS.ctx, o = c.createOscillator(), g = c.createGain();
  if (MUS.waves[wave]) o.setPeriodicWave(MUS.waves[wave]); else o.type = wave === "tri" ? "triangle" : wave;
  o.frequency.value = hz;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.linearRampToValueAtTime(vol * .7, t + Math.min(.08, dur * .4));
  g.gain.setValueAtTime(vol * .7, t + Math.max(.01, dur - .03)); g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g); g.connect(MUS.bus); if (echo) g.connect(MUS.dly);
  o.start(t); o.stop(t + dur + .02);
}
/** Lofi electric piano: a sine and a soft triangle an octave apart, gentle attack, a long fade; it wobbles with the tape. */
function musKeys(hz, t, dur, vol, echo) {
  var c = MUS.ctx, g = c.createGain();
  [[hz, "sine", 1], [hz * 2, "triangle", .18]].forEach(function (v) {
    var o = c.createOscillator(), og = c.createGain(); o.type = v[1]; o.frequency.value = v[0]; og.gain.value = v[2];
    if (MUS.lfoAmt) MUS.lfoAmt.connect(o.detune);
    o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + .5);
  });
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .018); g.gain.exponentialRampToValueAtTime(vol * .45, t + Math.min(.5, dur));
  g.gain.setValueAtTime(vol * .45, t + Math.max(.02, dur - .02)); g.gain.exponentialRampToValueAtTime(.0005, t + dur + .45);
  g.connect(MUS.warm); if (echo) g.connect(MUS.dly);
}
function musSoftBass(hz, t, dur, vol) {
  var c = MUS.ctx, o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.value = hz;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(vol * .6, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur + .05);
  o.connect(g); g.connect(MUS.warm); o.start(t); o.stop(t + dur + .08);
}
function musSoftDrum(k, t, vol) {
  var c = MUS.ctx;
  if (k === "k") { var o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(40, t + .18); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.connect(g); g.connect(MUS.warm); o.start(t); o.stop(t + .3); return; }
  var s = c.createBufferSource(), f = c.createBiquadFilter(), g2 = c.createGain(); s.buffer = MUS.noise;
  if (k === "s") { f.type = "lowpass"; f.frequency.value = 2600; g2.gain.setValueAtTime(vol * .42, t); g2.gain.exponentialRampToValueAtTime(.001, t + .22); }
  else { f.type = "bandpass"; f.frequency.value = 5200; g2.gain.setValueAtTime(vol * .08, t); g2.gain.exponentialRampToValueAtTime(.001, t + .05); }
  s.connect(f); f.connect(g2); g2.connect(MUS.warm); s.start(t); s.stop(t + .25);
}
function musDrum(k, t, vol) {
  var c = MUS.ctx;
  if (k === "k") { var o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.setValueAtTime(vol * .9, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g); g.connect(MUS.bus); o.start(t); o.stop(t + .18); return; }
  var s = c.createBufferSource(), f = c.createBiquadFilter(), g2 = c.createGain(); s.buffer = MUS.noise;
  if (k === "s") { f.type = "bandpass"; f.frequency.value = 1800; g2.gain.setValueAtTime(vol * .5, t); g2.gain.exponentialRampToValueAtTime(.001, t + .14); }
  else { f.type = "highpass"; f.frequency.value = 7000; g2.gain.setValueAtTime(vol * .18, t); g2.gain.exponentialRampToValueAtTime(.001, t + .04); }
  s.connect(f); f.connect(g2); g2.connect(MUS.bus); s.start(t); s.stop(t + .16);
}
/** Turn a piece into a list of steps once: what sounds at each eighth. */
function musBuild(id) {
  var S = musSongs()[id]; if (S._steps) return S;
  var chords = S.chords.split(" ").map(musChord), bars = S.melody.length, steps = [];
  var rel = function (tok, ch, oct) { var b = 12 * (oct + 1); return tok === "R" ? b + ch.root : tok === "3" ? b + ch.third : tok === "5" ? b + ch.fifth : tok === "O" ? b + 12 + ch.root : tok === "7" && ch.sev != null ? b + ch.sev : null; };
  var voicing = function (ch) { // third, fifth, seventh and ninth, kept between E3 and G5
    var v = [ch.third, ch.fifth, ch.sev != null ? ch.sev : ch.root + 12, ch.root + 14].map(function (x) { return 48 + x; });
    v = v.map(function (x) { while (x < 52) x += 12; while (x > 79) x -= 12; return x; }); return v;
  };
  var bassP = S.bass.split(" "), arpP = (S.arp || ". . . . . . . .").split(" "), padP = S.pad ? S.pad.split(" ") : null, drumP = S.drums.split(" | ").map(function (x) { return x.split(" "); });
  for (var b = 0; b < bars; b++) {
    var mel = S.melody[b].split(" "), ch = chords[b % chords.length];
    for (var i = 0; i < 8; i++) {
      var st = {}, tok = mel[i];
      if (tok !== "." && tok !== "-") { var len = 1; while (i + len < 8 && mel[i + len] === "-") len++; st.lead = [musMidi(tok), len]; }
      var bt = bassP[i]; if (bt && bt !== "." && bt !== "-") { var bl = 1; while (i + bl < 8 && bassP[i + bl] === "-") bl++; st.bass = [rel(bt, ch, 2), bl]; }
      var at = arpP[i]; if (at && at !== ".") st.arp = rel(at, ch, 4);
      if (padP && padP[i] === "X") { var pl = 1; while (i + pl < 8 && padP[i + pl] === "-") pl++; st.pad = [voicing(ch), pl]; }
      var dt = drumP[b % drumP.length][i]; if (dt && dt !== ".") st.drum = dt;
      steps.push(st);
    }
  }
  S._steps = steps; return S;
}
/** One step of a piece at time t (shared by the player and the preview renderer). */
function musStep(S, st, t, spb) {
  if (S.lofi) {
    if (st.pad) st.pad[0].forEach(function (n) { musKeys(musHz(n), t, st.pad[1] * spb * .98, .045, S.echo); });
    if (st.lead) musKeys(musHz(st.lead[0]), t, st.lead[1] * spb * .95, .13, S.echo);
    if (st.bass) musSoftBass(musHz(st.bass[0]), t, st.bass[1] * spb * .9, .22);
    if (st.drum) musSoftDrum(st.drum, t, .55);
    return;
  }
  if (st.lead) musTone(S.lead, musHz(st.lead[0]), t, st.lead[1] * spb * .95, .11 * (S.leadVol || .5) * 2, S.echo);
  if (st.bass) musTone("tri", musHz(st.bass[0]), t, st.bass[1] * spb * .9, .16);
  if (st.arp != null) musTone("pulse12", musHz(st.arp), t, spb * .5, .035, S.echo);
  if (st.drum) musDrum(st.drum, t, .5);
}
function musVinyl(on) {
  var c = MUS.ctx; if (!c) return;
  if (on && !MUS.vinyl) { var v = c.createBufferSource(); v.buffer = MUS.vinylBuf; v.loop = true; v.connect(MUS.vinylGain); v.start(); MUS.vinyl = v; }
  MUS.vinylGain.gain.setTargetAtTime(on ? .55 : 0, c.currentTime, .3);
}
function musTick() {
  var c = MUS.ctx, p = MUS.play; if (!c || !p) return;
  var S = musSongs()[p.id], spb = 60 / S.bpm / 2; // seconds per eighth
  while (p.next < c.currentTime + .25) {
    var st = S._steps[p.i], t = p.next + (S.swing && p.i % 2 ? spb * S.swing : 0);
    musStep(S, st, t, spb);
    p.i++; p.next += spb;
    if (p.i >= S._steps.length) {
      if (S.once) { MUS.play = null; return; } // the fanfare plays once; quiet until you leave the result
      p.i = 0;
    }
  }
}
// ---------- playing a place ----------
function musStop() {
  if (MUS.play) MUS.play = null;
  musVinyl(false);
  if (MUS.el) { try { MUS.el.pause(); } catch (e) {} }
}
function musPlay(id) {
  if (MUS.cur === id) return;
  MUS.cur = id; musStop();
  if (!id || !MUS.on) return;
  if (MUS.own[id]) return musOwnPlay(id);
  var c = musCtx(); if (!c) return;
  var S = musBuild(id); S.id = id;
  MUS.wet.gain.setTargetAtTime(S.echo ? .35 : 0, c.currentTime, .2); musVinyl(!!S.lofi);
  MUS.play = {id: id, i: 0, next: c.currentTime + .08};
  if (!MUS.timer) MUS.timer = setInterval(musTick, 40);
}
/** Your own track for a place: an audio file you chose, kept on the phone (IndexedDB). */
function musDB(fn) {
  try { var r = indexedDB.open("wmt-music", 1); r.onupgradeneeded = function () { r.result.createObjectStore("tracks"); }; r.onsuccess = function () { fn(r.result); }; r.onerror = function () { fn(null); }; } catch (e) { fn(null); }
}
function musOwnPlay(id) {
  var go = function (url) {
    if (MUS.cur !== id) return;
    if (!MUS.el) { MUS.el = new Audio(); MUS.el.loop = true; }
    MUS.el.loop = id !== "victory"; MUS.el.src = url; MUS.el.volume = Math.min(1, (MUS_VOLS[MUS.vol] || .32) * 1.8);
    var pr = MUS.el.play(); if (pr && pr.catch) pr.catch(function () {});
  };
  if (MUS.ownUrl[id]) return go(MUS.ownUrl[id]);
  musDB(function (db) {
    if (!db) return;
    var q = db.transaction("tracks").objectStore("tracks").get(id);
    q.onsuccess = function () { if (q.result) { MUS.ownUrl[id] = URL.createObjectURL(q.result); go(MUS.ownUrl[id]); } };
  });
}
function musOwnSet(id, file) {
  musDB(function (db) {
    if (!db) return toast("Could not keep that track");
    var tx = db.transaction("tracks", "readwrite");
    if (file) tx.objectStore("tracks").put(file, id); else tx.objectStore("tracks").delete(id);
    tx.oncomplete = function () {
      if (MUS.ownUrl[id]) { URL.revokeObjectURL(MUS.ownUrl[id]); delete MUS.ownUrl[id]; }
      if (file) MUS.own[id] = file.name || "Your track"; else delete MUS.own[id];
      musSave(); var was = MUS.cur; MUS.cur = null; musPlay(was); musOwnSheet();
    };
  });
}
// ---------- which piece fits where you are ----------
function musWhere() {
  if (document.hidden) return null;
  var vis = function (id) { var x = $(id); return !!x && !x.hidden && getComputedStyle(x).display !== "none" && x.getClientRects().length > 0; };
  if (document.querySelector(".duelov")) return "duel";
  var res = $("bresult"); if (res && !res.hidden && vis("battle") && /Victory/.test(res.innerText || "")) return "victory";
  if (window.RT && RT.on) return RT.boss && !RT.boss.gone ? "boss" : "battle";
  if (window.B && B && vis("battle")) return (B.fight && B.fight.how === "boss") || (B.foes || []).some(function (f) { return f.boss; }) ? "boss" : "battle";
  if (window.DG && DG.on) return "dungeon";
  if (document.body.classList.contains("adventure") || vis("game")) return "map";
  return null; // the travel alarm screens stay quiet
}
function musUpdate() { musPlay(MUS.on ? musWhere() : null); }
// the browser lets sound start only after a tap
["pointerdown", "keydown"].forEach(function (ev) { document.addEventListener(ev, function () { var c = MUS.on && musCtx(); if (c && c.state === "suspended") c.resume(); }, {passive: true}); });
document.addEventListener("visibilitychange", function () {
  var c = MUS.ctx; if (document.hidden) { if (c) c.suspend(); if (MUS.el) MUS.el.pause(); MUS.cur = null; MUS.play = null; } else { if (c && MUS.on) c.resume(); }
});
setInterval(musUpdate, 500);

// ---------- Options > Sound ----------
function musSetOn(on) { MUS.on = !!on; musSave(); if (!MUS.on) { musStop(); MUS.cur = null; } else { var c = musCtx(); if (c) c.resume(); MUS.cur = null; } }
function musSetVol(v) { MUS.vol = v; musSave(); if (MUS.out) MUS.out.gain.setTargetAtTime(MUS_VOLS[v], MUS.ctx.currentTime, .05); if (MUS.el) MUS.el.volume = Math.min(1, MUS_VOLS[v] * 1.8); }
/** Your own tracks: one row per place; tap to choose a file, or go back to the game's own piece. */
function musOwnSheet() {
  var old = document.querySelector(".dexcard.musown"); if (old) old.remove();
  var box = el("div", "dexcard musown"), inner = el("div", "gcard");
  inner.append(el("h3", "", "Your own tracks"), el("p", "", "Choose a song from your phone for any place. It stays on this phone."));
  var list = el("div", "muslist");
  MUS_PLACES.forEach(function (p) {
    var row = el("div", "musrow"), lab = el("div", "muslab");
    lab.append(el("b", "", p[1]), el("small", "", MUS.own[p[0]] ? MUS.own[p[0]] : "Game music: " + musSongs()[p[0]].name));
    var pick = el("button", "muspick", MUS.own[p[0]] ? "Change" : "Choose");
    pick.onclick = function () {
      var f = document.createElement("input"); f.type = "file"; f.accept = "audio/*";
      f.onchange = function () { var x = f.files && f.files[0]; if (x) musOwnSet(p[0], x); };
      f.click();
    };
    row.append(lab, pick);
    if (MUS.own[p[0]]) { var rs = el("button", "musreset", "Reset"); rs.onclick = function () { musOwnSet(p[0], null); }; row.append(rs); }
    list.append(row);
  });
  var close = el("button", "plain", "Done"); close.onclick = function () { box.remove(); };
  inner.append(list, close); box.append(inner);
  box.onclick = function (e) { if (e.target === box) box.remove(); };
  document.body.append(box);
}
(function () {
  if (typeof m3Groups !== "function") return;
  var hid = el("button"); hid.id = "musownbtn"; hid.hidden = true; hid.onclick = musOwnSheet; document.body.append(hid);
  var _g = m3Groups;
  m3Groups = function () {
    var g = _g.apply(this, arguments);
    if (g.sound) g.sound.rows.unshift(
      {id: "music", label: "Music", help: "Music for the adventure: the map, battles, dungeons and card duels. Never on the travel alarm screens.", kind: "pick", vals: ["Off", "On"],
        get: function () { return MUS.on ? 1 : 0; }, set: function (v) { musSetOn(v); }},
      {id: "musstyle", label: "Music style", help: "Lofi: slow, warm and mellow. Chiptune: bright 8-bit tunes.", kind: "pick", vals: ["Lofi", "Chiptune"],
        get: function () { return MUS.style === "chip" ? 1 : 0; }, set: function (v) { MUS.style = v ? "chip" : "lofi"; musSave(); MUS.cur = null; musStop(); }},
      {id: "musvol", label: "Music volume", help: "How loud the music plays. The alarm keeps its own loudness.", kind: "pick", vals: ["Quiet", "Medium", "Loud"],
        get: function () { return MUS.vol; }, set: function (v) { musSetVol(v); }},
      {id: "musown", label: "Your own tracks", help: "Choose songs from your phone for any place.", kind: "go", el: "musownbtn", val: Object.keys(MUS.own).length ? Object.keys(MUS.own).length + " set" : "Game music"}
    );
    return g;
  };
})();
