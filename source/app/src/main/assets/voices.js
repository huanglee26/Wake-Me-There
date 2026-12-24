"use strict";
/* v0.57 (Chat B): the Voice Studio (owner's design, 24 Dec 2026). Options > Sound > Character voices.
   Pick your hero or a recruit, browse the lines they say (the speech bubbles of personality.js) with what makes them say it,
   and record each line the way a voice actor does: the line on screen, a live waveform, up to 20 seconds.
   In battle (and when you meet a recruit on the road) the bubble then plays your clip.
   Clips stay on this phone (Voices.java: files/voices). "Share a voice pack" saves them as one zip for friends;
   "Add a voice pack" takes such a zip in. The hero has no personality of their own: here you pick one for their lines only
   (no battle Trait). Each character can also get a voice changer (Sprite, Giant, Demon, Golem, Ghost, Dungeon echo, Retro console,
   RPG beeps, RPG babble) and a pitch; it is applied when a clip plays, so the recording itself is never changed.
   On the map, your team and your hero talk as you walk (new ground, the weather or the hour changing, now and then),
   in a bubble over your hero, with the clip if it is recorded. Wraps personaPick, persSay, personaChat, unitFromHero, battleStart, doAction, hurt, battleEnd, m3Groups. */

var VS = {meta: {}, on: true, vol: 2, hero: "", fx: {}, mapt: 1, mem: {}, audio: null, last: null, lastText: ""};
var VS_VOLS = [.35, .6, .85, 1];
var VS_MAX = 20;
var VS_BATTLE = [["start", "Battle start"], ["skill", "Uses a skill"], ["trait", "Trait shows"], ["low", "Low on HP"], ["ko", "Knocked out"], ["win", "Victory"]];
var VS_ROAD = {hi: "Greeting", road: "On a road", open: "Open ground", forest: "In a forest", water: "By the water", town: "In town",
  dungeon: "Near a dungeon", dawn: "At dawn", morning: "Morning", noon: "Noon", golden: "Golden hour", night: "At night",
  clear: "Clear sky", cloudy: "Cloudy", rain: "Rain", snow: "Snow", fog: "Fog", storm: "Thunderstorm", severe: "Severe weather",
  hot: "Hot day", cold: "Cold day", season: "The season", food: "Local food", mission: "Their contract", adv: "Your adventure"};

// ---------- lines with a blank, as players record them ----------
// personality.js fills {food}, {temp}, {season}, {lv}, {wins}, {storm}, {mission} as it goes, so those lines cannot be voiced as written.
// Each has a version here without the blank, in the same personality. Once a character's version is recorded, their bubble shows it
// (a contract line still names the task), so the words match the voice. Indexes match PL[persona][kind].
var VS_PLAIN = {"brave": {"hot": ["Hot as a forge today. Drink water, hero."],"cold": ["Cold wind, warm heart!"],"severe": ["A storm! Brave isn't foolish. Get indoors, friend.","Even I wait out a storm. Stay safe inside."],"food": ["After a fight, nothing beats a hot meal.","I'd cross a dragon's den for a good plate of food."],"season": ["This season suits a hero.","Every season brings new quests."],"adv": ["Look at you! You've grown strong.","So many battles won. Songs will be sung!"],"mission": ["Prove yourself and I'll fight beside you. Finish my contract.","Show me your mettle: finish my contract."]},"cheerful": {"hot": ["It's so hot! I'm melting like ice cream!"],"cold": ["So cold! Brrr! Hug for warmth?"],"severe": ["A storm? Let's stay in and play cards!","Indoors, please! A storm is no fun at all."],"food": ["Have you tried the food here? So good!","I could eat this every single day!"],"season": ["This season's my favourite! They're all my favourite!","Ooh, I love this time of year!"],"adv": ["Look how strong you've got! You're amazing!","All those wins! Let's celebrate!"],"mission": ["Wanna team up? Finish my contract, then we're besties!","Oh! If you finish my contract, I'll join you!"]},"stoic": {"hot": ["Heat. Endure."],"cold": ["Cold. Tolerable."],"severe": ["A storm. Even stone seeks shelter. Go indoors.","Wait out the storm. Patience is strength."],"food": ["The food. Adequate.","...The food here is acceptable. Very acceptable."],"season": ["Seasons pass. I remain.","Another season. Nothing more."],"adv": ["You progress.","Many victories. Do not grow proud."],"mission": ["Earn my blade. Fulfil my contract.","Words mean little. Fulfil my contract."]},"grumpy": {"hot": ["This heat. Ridiculous."],"cold": ["This cold. My joints hate it."],"severe": ["A storm. Inside. Now. Don't argue.","I'm not going out in a storm, and neither are you."],"food": ["The food here? ...Fine, it's good. Don't tell anyone.","Only thing worth this trip is the food."],"season": ["Same season. Every year, same thing.","Don't like this season. Don't like any season."],"adv": ["Hmph. You've grown. Not bad.","All those wins. Still sloppy footwork."],"mission": ["Want my help? Do my contract. Then we'll talk.","Do my contract. No shortcuts."]},"shy": {"hot": ["It's so hot... I'm wilting."],"cold": ["It's cold... I should've brought a scarf."],"severe": ["A storm... please stay somewhere safe.","Um... the storm is scary. Let's both go inside."],"food": ["I-I found a food stall... want some?","This is my comfort food... is that silly?"],"season": ["This season... it feels gentle.","I like this season. Quietly."],"adv": ["You've grown... you're really strong.","So many wins... I'm proud of you. Um. Sorry."],"mission": ["If... if you finish my contract... maybe I could join you?","Um, if you finish my contract... I'd like to come along."]},"cocky": {"hot": ["It's hot. Like me."],"cold": ["It's cold. I'm cool, so I fit right in."],"severe": ["A storm. Even I take a break. Inside, quickly.","A storm? Stay in. Wait for me there."],"food": ["The food here is almost as good as me.","I only eat the finest food. Obviously."],"season": ["This season? My season. They all are.","Every season needs a star. Hello."],"adv": ["Levelling up? Not bad. Not me, but not bad.","All those wins. I'd have doubled it."],"mission": ["Want me on your team? Earn it. Finish my contract.","Finish my contract and I'm yours. You're welcome."]},"wise": {"hot": ["This heat. Fire spells burn fiercer today."],"cold": ["This cold. Ice magic thrives. Keep warm."],"severe": ["A storm brings real danger. The wise stay indoors.","Shelter from the storm. Knowledge waits; lives do not."],"food": ["The food here tells the story of its people.","A wise traveller always tries the local food."],"season": ["The seasons turn, and so must we.","Each season has its own lessons."],"adv": ["Strength grows with every step.","So many victories. And how many lessons?"],"mission": ["A test of character: fulfil my contract.","Show me wisdom in action. Fulfil my contract."]},"mischievous": {"hot": ["Too hot to run. Too hot to sneak."],"cold": ["Brr. Cold fingers are clumsy fingers."],"severe": ["A storm? Even I'm staying in. Go on, inside!","No pranks in a storm. Stay safe, okay?"],"food": ["I may have borrowed some snacks. Want a bite?","Best food in town? I know a back door."],"season": ["New season! New pockets, new tricks.","This season is great for sneaking. Every season is."],"adv": ["Levelled up? Strong enough to catch me yet?","All those wins? I counted. Twice."],"mission": ["I'll join you, for a price: finish my contract.","Hehe. Finish my contract, and I'm all yours."]},"gentle": {"hot": ["It's so hot. Please drink some water."],"cold": ["It's cold out. Are you warm enough?"],"severe": ["A storm! Please go inside, dear. I'll worry otherwise.","Stay sheltered until the storm passes. Promise me."],"food": ["Have something to eat. You look hungry.","Warm food heals the heart."],"season": ["Every season is a blessing in its own way.","I hope you're enjoying this season."],"adv": ["You've grown so much. You've worked so hard.","So many battles... are you hurt anywhere?"],"mission": ["I'd gladly help you. Only finish my contract first.","If you finish my contract, I'll come and look after you."]},"hothead": {"hot": ["This heat! Now we're talking!"],"cold": ["Cold?! I'll warm us up. With fire."],"severe": ["A storm?! Can't punch weather. Get inside!","Fine! I'll wait out the storm. Inside. You too!"],"food": ["Food! Extra spicy!","Fighting makes me starving. Where's the food?"],"season": ["Hot season or not, I'm burning!","Who cares about the season? Let's fight!"],"adv": ["Levelled up? Spar with me!","All those wins? I'd have made it double!"],"mission": ["Want me in your party? Finish my contract! Go, go!","Finish my contract! What are you waiting for?!"]}};
function vsPlainOf(p, kind, i) { var o = VS_PLAIN[p] && VS_PLAIN[p][kind]; return o && o[i] || ""; }

function vsLoad() {
  try { var o = JSON.parse(localStorage.getItem("wmt.voices") || "{}"); VS.meta = o.meta || {}; VS.on = o.on !== false; VS.vol = o.vol == null ? 2 : o.vol; VS.hero = o.hero || ""; VS.fx = o.fx || {}; VS.mapt = o.mapt == null ? 1 : o.mapt; } catch (e) {}
}
function vsSave() { try { localStorage.setItem("wmt.voices", JSON.stringify({meta: VS.meta, on: VS.on, vol: VS.vol, hero: VS.hero, fx: VS.fx, mapt: VS.mapt})); } catch (e) {} }
vsLoad();

function vsPersona(id) { return id === "hero" ? VS.hero : personaOf(id); }
function vsKey(id) { return String(id).toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 40); }
function vsName(id, persona, kind, i) { return vsKey(id) + "__" + persona + "__" + kind + "__" + i + ".webm"; }
function vsHas(n) { return !!VS.meta[n]; }
function vsNative() { return typeof Phone !== "undefined" && Phone.voiceSave && String(Phone.voiceList()).charAt(0) === "["; }
function vsUrl(n) { return VS.mem[n] || ("my/voice/" + n + "?t=" + ((VS.meta[n] || {}).t || 0)); }

/** The lines one character can record: battle lines, then road lines with no {blanks} in them. */
function vsLines(id) {
  var p = vsPersona(id), L = PL[p]; if (!L) return [];
  var out = [];
  VS_BATTLE.forEach(function (k) {
    if (id === "hero" && k[0] === "trait") return; // the hero's personality is for lines only
    (L[k[0]] || []).forEach(function (t, i) { out.push({group: "In battle", kind: k[0], label: k[1], i: i, text: t, name: vsName(id, p, k[0], i)}); });
  });
  Object.keys(VS_ROAD).forEach(function (k) {
    if (id === "hero" && k === "mission") return; // the hero has no contract to offer
    (L[k] || []).forEach(function (t, i) {
      var blank = t.indexOf("{") >= 0; if (blank) t = vsPlainOf(p, k, i); // a line with a blank is recorded in its plain version
      if (t) out.push({group: "On the road", kind: k, label: VS_ROAD[k], i: i, text: t, blank: blank, name: vsName(id, p, k, i)});
    });
  });
  return out;
}

// ---------- playing a clip ----------
function vsPlay(n, studio, then) {
  if ((!VS.on && !studio) || !vsHas(n) || (!studio && !vsWhereOk())) { if (then) then(); return; }
  var fx = vsFxOf(n.split("__")[0]);
  if (fx.k !== "none" || fx.p) { vsFxClip(n, fx).then(function (b) { vsPlayBuf(b, then); }).catch(function () { vsPlainPlay(n, then); }); return; }
  vsPlainPlay(n, then);
}
/** Several clips one after another (a greeting, then what they say). */
function vsPlaySeq(names) { var i = 0, next = function () { var n = names[i++]; if (n) vsPlay(n, false, next); }; next(); }
function vsPlainPlay(n, then) {
  vsStopAll();
  var a = new Audio(vsUrl(n)); a.volume = VS_VOLS[VS.vol] || .85; VS.audio = a;
  var back = vsDuck(), fin = function () { back(); if (then) { var t = then; then = null; t(); } };
  a.onended = fin; a.onerror = fin;
  var p = a.play(); if (p && p.catch) p.catch(function () {
    // some WebViews will not stream an intercepted file: fetch it whole and play that
    fetch(vsUrl(n)).then(function (r) { return r.blob(); }).then(function (b) { a.src = URL.createObjectURL(b); return a.play(); }).catch(fin);
  });
}
/** While a line plays: music down to 35%, battle sounds down a little (voices sit under the blows, not over them). */
function vsDuck() {
  var ducked = false, sx = null, was = 0;
  try { if (window.MUS && MUS.play && typeof musFade === "function") { musFade(musLevel() * .35, .15); ducked = true; } } catch (e) {}
  try {
    if (window.SFX && SFX.out && SFX.out.context) {
      sx = SFX.out.gain; was = sx.value; var t = SFX.out.context.currentTime;
      sx.cancelScheduledValues(t); sx.setValueAtTime(was, t); sx.linearRampToValueAtTime(was * .7, t + .12);
    }
  } catch (e) { sx = null; }
  return function () {
    if (ducked) try { musFade(musLevel(), .6); } catch (e) {} ducked = false;
    if (sx) try { var t = SFX.out.context.currentTime; sx.cancelScheduledValues(t); sx.setValueAtTime(sx.value, t); sx.linearRampToValueAtTime(was, t + .5); } catch (e) {} sx = null;
  };
}
/** Voices play only where the music would: the adventure, battles, dungeons, duels. Never on the travel alarm screens. */
function vsWhereOk() { try { return typeof musWhere !== "function" || musWhere() !== null; } catch (e) { return true; } }
function vsStopAll() {
  try { if (VS.audio) VS.audio.pause(); } catch (e) {}
  try { if (VSX.src) { VSX.src.onended = null; VSX.src.stop(); if (VSX.back) VSX.back(); } } catch (e) {}
  VSX.src = null; VSX.back = null;
}

// ---------- the voice changer ----------
// [key, name, base pitch in semitones, what it sounds like]
var VS_FX = [
  ["none", "Natural", 0, "Your own voice."],
  ["sprite", "Sprite", 6, "Higher and bright, for fairies and little folk."],
  ["giant", "Giant", -6, "Deep and booming."],
  ["demon", "Demon", -7, "Low, growling and doubled."],
  ["golem", "Golem", 0, "A metal, robotic voice."],
  ["ghost", "Ghost", 3, "Thin, wavering and far away."],
  ["cave", "Dungeon echo", 0, "Echoes off stone walls."],
  ["retro", "Retro console", 0, "Crunchy, like an old game cartridge."],
  ["beeps", "RPG beeps", 0, "Text beeps that follow how you said the line, like classic RPGs."],
  ["babble", "RPG babble", 0, "Chirpy gibberish that follows how you said the line."]
];
var VS_FXK = {}; VS_FX.forEach(function (f) { VS_FXK[f[0]] = f; });
var VSX = {ctx: null, bus: null, raw: {}, done: {}, order: [], src: null, back: null};
function vsFxOf(id) { var f = VS.fx[vsKey(id)] || {}; return {k: VS_FXK[f.k] ? f.k : "none", p: Math.max(-12, Math.min(12, +f.p || 0))}; }
/** The game's one sound context (music.js musCtx, shared with sfx.js), with a bus of the voices' own. */
function vsCtx() {
  if (!VSX.ctx) {
    var c = null; try { if (typeof musCtx === "function") c = musCtx(); } catch (e) {}
    if (!c) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; c = new AC(); }
    VSX.ctx = c;
  }
  if (!VSX.bus) { VSX.bus = VSX.ctx.createGain(); VSX.bus.gain.value = 1; VSX.bus.connect(VSX.ctx.destination); }
  try { if (VSX.ctx.state === "suspended") VSX.ctx.resume(); } catch (e) {}
  return VSX.ctx;
}
function vsDecode(ab) {
  var c = vsCtx(); if (!c) return Promise.reject("no audio");
  return new Promise(function (ok, no) { var p = c.decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no); });
}
/** A clip with its character's voice, made once and kept for this session. */
function vsFxClip(n, fx) {
  var m = VS.meta[n] || {}, rk = n + "|" + (m.t || 0), dk = rk + "|" + fx.k + "|" + fx.p;
  if (VSX.done[dk]) return Promise.resolve(VSX.done[dk]);
  var raw = VSX.raw[rk] ? Promise.resolve(VSX.raw[rk]) : fetch(vsUrl(n)).then(function (r) { return r.arrayBuffer(); }).then(vsDecode).then(function (b) { VSX.raw[rk] = b; return b; });
  return raw.then(function (b) { return vsRender(b, fx); }).then(function (out) {
    VSX.done[dk] = out; VSX.order.push(dk, rk);
    while (VSX.order.length > 80) { var k = VSX.order.shift(); delete VSX.done[k]; delete VSX.raw[k]; }
    return out;
  });
}
function vsPlayBuf(buf, then) {
  var c = vsCtx(); if (!c) return;
  vsStopAll();
  var s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; g.gain.value = VS_VOLS[VS.vol] || .85;
  s.connect(g); g.connect(VSX.bus);
  var back = vsDuck(); VSX.back = back; s.onended = function () { back(); VSX.src = null; VSX.back = null; if (then) then(); };
  VSX.src = s; s.start();
}
function vsRand(seed) { var x = (seed >>> 0) || 1; return function () { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
function vsTap(x, p) { if (p < 0) return 0; var i = Math.floor(p), f = p - i; if (i + 1 >= x.length) return i < x.length ? x[i] : 0; return x[i] + (x[i + 1] - x[i]) * f; }
/** Pitch shift that keeps the length: two read heads sweep a 50 ms window and cross-fade (the old tape-loop trick). */
function vsShift(x, sr, st) {
  if (!st) return x;
  var r = Math.pow(2, st / 12), W = Math.round(sr * .05), y = new Float32Array(x.length), ph = 0, step = (1 - r) / W;
  for (var n = 0; n < x.length; n++) {
    ph += step; ph -= Math.floor(ph);
    var q = ph + .5; q -= Math.floor(q);
    var g1 = Math.sin(Math.PI * ph), g2 = Math.sin(Math.PI * q);
    y[n] = vsTap(x, n - ph * W) * g1 * g1 + vsTap(x, n - q * W) * g2 * g2;
  }
  return y;
}
/** Loudness every 10 ms, for the beeps and the babble to follow the syllables. */
function vsEnv(x, sr) {
  var f = Math.max(1, Math.round(sr * .01)), n = Math.floor(x.length / f), e = new Float32Array(n), m = 0;
  for (var i = 0; i < n; i++) { var s = 0; for (var j = i * f; j < (i + 1) * f; j++) s += x[j] * x[j]; e[i] = Math.sqrt(s / f); if (e[i] > m) m = e[i]; }
  return {e: e, f: f, m: m};
}
function vsBeeps(x, sr, st) {
  var E = vsEnv(x, sr), y = new Float32Array(x.length), th = Math.max(E.m * .14, .004), rnd = vsRand(x.length);
  var base = 587 * Math.pow(2, st / 12), notes = [0, 0, 0, 2, -2, 3], L = Math.round(sr * .045), next = 0, last = 0;
  for (var i = 0; i < E.e.length; i++) {
    if (E.e[i] < th || i < next) continue;
    var semi = notes[Math.floor(rnd() * notes.length)]; if (semi === last && semi) semi = 0; last = semi;
    var f = base * Math.pow(2, semi / 12), amp = .3 + .45 * Math.min(1, E.e[i] / E.m), s0 = i * E.f;
    for (var k = 0; k < L && s0 + k < y.length; k++) {
      var t = k / sr, env = Math.min(1, t / .002) * Math.exp(-t / .028), ph = (t * f) % 1;
      y[s0 + k] += (ph < .5 ? 1 : -1) * amp * env;
    }
    next = i + 7; // a beep every 70 ms while the line is being said
  }
  var a = Math.exp(-2 * Math.PI * 3800 / sr), z = 0; // soften the square wave
  for (var n = 0; n < y.length; n++) { z = y[n] * (1 - a) + z * a; y[n] = z; }
  return y;
}
function vsBabble(x, sr, st) {
  var E = vsEnv(x, sr), y = new Float32Array(x.length), th = Math.max(E.m * .14, .004), rnd = vsRand(x.length + 7);
  var gl = Math.round(sr * .085), rate = 1.75 * Math.pow(2, st / 12), next = 0;
  for (var i = 0; i < E.e.length; i++) {
    if (E.e[i] < th || i < next) continue;
    var s0 = i * E.f, r = rate * (1 + (rnd() - .5) * .3);
    for (var k = 0; k < gl && s0 + k < y.length; k++) { var w = Math.sin(Math.PI * k / gl); y[s0 + k] += vsTap(x, s0 + k * r) * w * w; }
    next = i + 11; // one chirp per 110 ms of speech
  }
  return y;
}
function vsCrush(x, sr) {
  var hold = Math.max(1, Math.round(sr / 7000)), y = new Float32Array(x.length), v = 0;
  for (var n = 0; n < x.length; n++) { if (n % hold === 0) v = Math.round(x[n] * 12) / 12; y[n] = v; }
  return y;
}
function vsImpulse(c, sec) {
  var len = Math.round(c.sampleRate * sec), b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0), rnd = vsRand(len);
  for (var i = 0; i < len; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / len, 3);
  return b;
}
/** Filters, echoes and the rest, run once offline. */
function vsGraph(k, y, sr, extra) {
  var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  var tail = {sprite: .6, demon: 1, ghost: 1.8, cave: 2}[k] || .05;
  if (!OAC || !{sprite: 1, giant: 1, demon: 1, golem: 1, ghost: 1, cave: 1, retro: 1}[k]) return Promise.resolve(y);
  var c = new OAC(1, y.length + Math.round(tail * sr), sr);
  var buf = function (d) { var b = c.createBuffer(1, d.length, sr); b.getChannelData(0).set(d); var s = c.createBufferSource(); s.buffer = b; return s; };
  var f = function (type, fr, q, g) { var n = c.createBiquadFilter(); n.type = type; n.frequency.value = fr; if (q != null) n.Q.value = q; if (g != null) n.gain.value = g; return n; };
  var gain = function (v) { var g = c.createGain(); g.gain.value = v; return g; };
  var link = function () { for (var i = 0; i < arguments.length - 1; i++) arguments[i].connect(arguments[i + 1]); return arguments[arguments.length - 1]; };
  var verb = function (from, sec, wet) { var cv = c.createConvolver(); cv.normalize = true; cv.buffer = vsImpulse(c, sec); link(from, cv, gain(wet), c.destination); };
  var s = buf(y), out = gain(1); out.connect(c.destination); var srcs = [s];
  if (k === "sprite") { var a = link(s, f("highpass", 260), f("highshelf", 4000, null, 5)); a.connect(out); verb(a, .6, .22); }
  else if (k === "giant") link(s, f("lowshelf", 180, null, 7), f("lowpass", 3200), out);
  else if (k === "demon") {
    var low = buf(extra); srcs.push(low); var mix = gain(1); s.connect(mix); link(low, gain(.8), mix);
    var ws = c.createWaveShaper(), cu = new Float32Array(1024); for (var i = 0; i < 1024; i++) { var v = i / 511.5 - 1; cu[i] = 7 * v / (1 + 6 * Math.abs(v)); }
    ws.curve = cu; var d = link(mix, gain(.7), ws, f("lowpass", 2600), gain(.75)); d.connect(out); verb(d, 1, .3);
  } else if (k === "golem") {
    var ring = gain(0), osc = c.createOscillator(); osc.frequency.value = 62; osc.connect(ring.gain); srcs.push(osc);
    var dl = c.createDelay(.05); dl.delayTime.value = .006; var fb = gain(.55);
    link(s, ring, dl); link(dl, fb, dl); var bp = f("bandpass", 1300, .6); ring.connect(bp); dl.connect(bp); link(bp, gain(1.6), out); link(s, gain(.25), out);
  } else if (k === "ghost") {
    var hp = link(s, f("highpass", 380)), ch = c.createDelay(.06); ch.delayTime.value = .02;
    var lfo = c.createOscillator(), dep = gain(.006); lfo.frequency.value = .35; link(lfo, dep, ch.delayTime); srcs.push(lfo);
    link(hp, gain(.7), out); link(hp, ch, gain(.6), out); verb(hp, 2, .55);
  } else if (k === "cave") {
    s.connect(out); var e = c.createDelay(1); e.delayTime.value = .27; var eb = gain(.33), el2 = f("lowpass", 2000);
    link(s, e, el2, eb, e); link(el2, gain(.55), out); verb(s, 2, .4);
  } else if (k === "retro") link(s, f("highpass", 450), f("lowpass", 3400), gain(1.2), out);
  srcs.forEach(function (n) { n.start(0); });
  return new Promise(function (ok, no) {
    c.oncomplete = function (ev) { ok(ev.renderedBuffer.getChannelData(0)); };
    var p = c.startRendering(); if (p && p.then) p.then(function (b) { ok(b.getChannelData(0)); }, no);
  });
}
/** One recording in, the character's voice out. */
function vsRender(b, fx) {
  var sr = b.sampleRate, x = new Float32Array(b.length);
  for (var ch = 0; ch < b.numberOfChannels; ch++) { var d = b.getChannelData(ch); for (var i = 0; i < x.length; i++) x[i] += d[i] / b.numberOfChannels; }
  var k = fx.k, st = (VS_FXK[k] ? VS_FXK[k][2] : 0) + fx.p, y, extra = null;
  if (k === "beeps") y = vsBeeps(x, sr, fx.p);
  else if (k === "babble") y = vsBabble(x, sr, fx.p);
  else { y = vsShift(x, sr, st); if (k === "retro") y = vsCrush(y, sr); if (k === "demon") extra = vsShift(x, sr, -12 + fx.p); }
  return vsGraph(k, y, sr, extra).then(function (z) {
    var peak = 0, end = 0, i;
    for (i = 0; i < z.length; i++) { var a = Math.abs(z[i]); if (a > peak) peak = a; if (a > .002) end = i; }
    var len = Math.max(1, Math.min(z.length, end + Math.round(sr * .05))), g = peak > 0 ? .85 / peak : 1;
    var c = vsCtx(), out = c.createBuffer(1, len, sr), o = out.getChannelData(0);
    for (i = 0; i < len; i++) o[i] = z[i] * g;
    return out;
  });
}
/** Warm up a party's clips at the start of a battle, so the first line has no pause. */
function vsWarm(ids) {
  var q = [];
  ids.forEach(function (id) {
    var fx = vsFxOf(id); if (fx.k === "none" && !fx.p) return;
    Object.keys(VS.meta).forEach(function (n) { if (n.indexOf(vsKey(id) + "__") === 0 && VS_BATTLE.some(function (b) { return n.split("__")[2] === b[0]; })) q.push([n, fx]); });
  });
  var go = function () { var j = q.shift(); if (!j) return; vsFxClip(j[0], j[1]).catch(function () {}).then(function () { setTimeout(go, 60); }); };
  if (q.length) setTimeout(go, 400);
}

// which line a bubble showed: personality.js picks every line with personaPick
(function () {
  var _pp = personaPick;
  personaPick = function (arr) { var r = _pp.apply(this, arguments); VS.last = arr; VS.lastText = r; return r; };
})();
function vsLineOf(persona, arr, text) {
  var L = PL[persona]; if (!L || !arr) return null;
  for (var k in L) if (L[k] === arr) return {kind: k, i: arr.indexOf(text)};
  return null;
}

// ---------- the hero speaks too, once you give them a personality ----------
(function () {
  var _u = unitFromHero;
  unitFromHero = function () { var u = _u.apply(this, arguments); if (u) u.vhero = true; return u; };
})();
var VSH = {said: {}};
function vsHeroSay(u, kind, chance) {
  var p = VS.hero; if (!p || !PL[p] || !PL[p][kind] || (chance != null && Math.random() > chance)) return;
  var now = Date.now(); if (VSH.said[kind] && now - VSH.said[kind] < 7000) return; VSH.said[kind] = now;
  var host = null;
  if (window.RT && RT.units && window.B && B.rt) { var m = RT.units.filter(function (x) { return x.u === u; })[0]; host = m && m.el; }
  if (!host && typeof spriteOf === "function") host = spriteOf(u);
  if (!host || !host.getBoundingClientRect) return;
  var r = host.getBoundingClientRect(); if (!r.width) return;
  VS.last = null; var text = personaPick(PL[p][kind]), b = el("div", "pbubble", text); document.body.append(b);
  var x = Math.max(8, Math.min(innerWidth - b.offsetWidth - 8, r.left + r.width / 2 - b.offsetWidth / 2));
  b.style.left = x + "px"; b.style.top = Math.max(6, r.top - b.offsetHeight - 6) + "px";
  setTimeout(function () { b.classList.add("out"); }, 1900); setTimeout(function () { b.remove(); }, 2300);
  vsPlay(vsName("hero", p, kind, PL[p][kind].indexOf(text)));
}
(function () {
  var _ps = persSay;
  persSay = function (u, kind) {
    if (u && u.vhero && !u.rid) return vsHeroSay.apply(this, arguments);
    VS.last = null;
    var r = _ps.apply(this, arguments);
    try {
      if (VS.last && u && u.rid) { var p = personaOf(u.rid), w = vsLineOf(p, VS.last, VS.lastText); if (w && w.kind === kind && w.i >= 0) vsPlay(vsName(u.rid, p, kind, w.i)); }
    } catch (e) {}
    return r;
  };
})();
// the moments the hero speaks (recruits already have theirs in personality.js)
(function () {
  var hero = function () { return window.B && (B.party || []).filter(function (u) { return u.vhero && u.hp > 0; })[0]; };
  var _bs = battleStart;
  battleStart = function () {
    var r = _bs.apply(this, arguments);
    try {
      VSH.said = {};
      vsWarm((window.B && B.party || []).map(function (u) { return u.rid || (u.vhero ? "hero" : ""); }).filter(Boolean));
    } catch (e) {}
    try { if (VS.hero) setTimeout(function () { var h = hero(); if (h) persSay(h, "start", .45); }, 1500); } catch (e) {}
    return r;
  };
  var _da = doAction;
  doAction = function (u, x) {
    try { if (VS.hero && u && u.vhero && x) persSay(u, "skill", .18); } catch (e) {}
    return _da.apply(this, arguments);
  };
  var _hurt = hurt;
  hurt = function (src, t) {
    var before = t ? t.hp : 0, r = _hurt.apply(this, arguments);
    try {
      if (VS.hero && t && t.vhero && !t.rid) {
        if (t.hp <= 0 && before > 0) persSay(t, "ko");
        else if (t.hp < t.mhp * .3 && before >= t.mhp * .3) persSay(t, "low");
      }
    } catch (e) {}
    return r;
  };
  var _be = battleEnd;
  battleEnd = function (won) {
    try { if (won && VS.hero) { var h = hero(); if (h && Math.random() < .5) persSay(h, "win"); } } catch (e) {}
    return _be.apply(this, arguments);
  };
})();
// recruits met on the road: play the clip of the line they say (folkCard may ask personaChat a few times; the last one shows)
(function () {
  if (typeof personaChat !== "function") return;
  var _pc = personaChat;
  personaChat = function (id) {
    VS.last = null;
    var c = _pc.apply(this, arguments);
    try {
      var p = personaOf(id), w = vsLineOf(p, VS.last, VS.lastText);
      if (typeof folHop === "function") folHop(id); // the recruit hops as they talk
      clearTimeout(VSP.t); clearTimeout(VSP.ft);
      if (w && w.i >= 0) { var n = vsName(id, p, w.kind, w.i); VSP.t = setTimeout(function () { vsPlay(n); }, 80); }
    } catch (e) {}
    return c;
  };
})();

// a line with a blank that this character has recorded: show the version they said, and play it
(function () {
  if (typeof personaFill !== "function") return;
  var _pf = personaFill;
  personaFill = function (s, id) {
    var r = _pf.apply(this, arguments);
    try {
      if (id && s && s.indexOf("{") >= 0) {
        var p = vsPersona(id), L = PL[p] || {};
        for (var k in L) {
          var i = L[k].indexOf(s); if (i < 0) continue;
          var pl = vsPlainOf(p, k, i), n = vsName(id, p, k, i);
          if (!pl || !vsHas(n)) break;
          if (k === "mission") { var m = String(_pf("{mission}", id)); pl += " Task: " + m.charAt(0).toUpperCase() + m.slice(1) + "."; }
          clearTimeout(VSP.ft); VSP.ft = setTimeout(function () { vsPlay(n); }, 90);
          return pl;
        }
      }
    } catch (e) {}
    return r;
  };
})();

// meeting a recruit on the map: their greeting, then the line after it, each with its clip
var VSP = {t: 0, ft: 0};
/** The recorded lines of one character found in a piece of text, in the order they appear. */
function vsFound(id, text) {
  var hits = [];
  vsLines(id).forEach(function (l) { if (!vsHas(l.name)) return; var at = text.indexOf(l.text); if (at >= 0) hits.push([at, l.name]); });
  return hits.sort(function (a, b) { return a[0] - b[0]; }).map(function (h) { return h[1]; });
}
(function () {
  if (typeof folkCard !== "function") return;
  var _fc = folkCard;
  folkCard = function (q) {
    var r = _fc.apply(this, arguments);
    try {
      clearTimeout(VSP.t); clearTimeout(VSP.ft);
      var say = document.querySelector("#gpopin .folksay"); if (q && say) { var ns = vsFound(q.id, say.textContent); if (ns.length) vsPlaySeq(ns); }
    } catch (e) {}
    return r;
  };
})();

// ---------- talk on the map ----------
var VS_MAPT = [[0, "Off"], [360, "Sometimes"], [120, "Often"]]; // seconds between lines
var VSM = {g: "", gc: "", gt: 0, wx: null, per: null, last: 0, at: null};
function vsMapFree() {
  var hid = function (id) { var e = $(id); return !e || e.hidden; };
  return !!(window.WD && WD.on && WD.meCv && WD.meCv.isConnected && hid("battle") && hid("game") && hid("gpop") && !$("vstudio") && document.visibilityState === "visible");
}
function vsSpeakers() {
  var ids = ((G.st && G.st.team) || []).map(function (a) { return a && a.id; }).filter(function (id) { return id && PL[personaOf(id)]; });
  if (VS.hero && PL[VS.hero]) ids.push("hero");
  return ids;
}
/** One of the team says something about where you are, in a bubble over your hero. */
function vsMapSay(topic, who) {
  var ids = vsSpeakers(), o = worldOrigin(); if (!ids.length || !o) return false;
  var id = who && ids.indexOf(who) >= 0 ? who : ids[Math.floor(Math.random() * ids.length)], p = vsPersona(id), L = PL[p];
  var key = {place: personaPlace(o), weather: personaWeather() || "clear", time: typeof todPeriod === "function" ? todPeriod() : "noon", food: "food", season: "season", adv: "adv"}[topic];
  var arr = L && L[key]; if (!arr || !arr.length) return false;
  if (key === "adv" && (((G.st && G.st.hero) || {}).wins || 0) < 5) arr = arr.filter(function (x) { return x.indexOf("{wins") < 0; });
  var rec = arr.filter(function (x) { return vsHas(vsName(id, p, key, L[key].indexOf(x))); });
  var line = rec.length && Math.random() < .7 ? rec[Math.floor(Math.random() * rec.length)] : arr[Math.floor(Math.random() * arr.length)];
  var text = personaFill(line, id); text = text.charAt(0).toUpperCase() + text.slice(1);
  // the bubble sits over whoever speaks: a recruit walking with you (follow.js), else your hero; it moves with them
  var host = (id !== "hero" && typeof folCanvas === "function" && folCanvas(id)) || WD.meCv;
  if (!host.getBoundingClientRect().width) return false;
  document.querySelectorAll(".pbubble.owtalk").forEach(function (x) { x.remove(); });
  var b = el("div", "pbubble owtalk"); b.append(el("b", "", vsCharName(id).split(" ")[0] + ": "), document.createTextNode(text)); document.body.append(b);
  var place = function () {
    var r = host.getBoundingClientRect(); if (!r.width) return;
    b.style.left = Math.max(8, Math.min(innerWidth - b.offsetWidth - 8, r.left + r.width / 2 - b.offsetWidth / 2)) + "px";
    b.style.top = Math.max(6, r.top - b.offsetHeight - 8) + "px";
  };
  place(); var track = setInterval(place, 100);
  if (id !== "hero" && typeof folHop === "function") folHop(id);
  var stay = Math.max(3200, text.length * 60);
  setTimeout(function () { b.classList.add("out"); }, stay); setTimeout(function () { clearInterval(track); b.remove(); }, stay + 400);
  if (line.indexOf("{") < 0) vsPlay(vsName(id, p, key, L[key].indexOf(line)));
  VSM.last = Date.now(); VSM.at = {lat: o.lat, lon: o.lon};
  return true;
}
function vsMapTick() {
  var gap = (VS_MAPT[VS.mapt] || VS_MAPT[1])[0] * 1000; if (!gap || !vsMapFree() || !vsSpeakers().length) return;
  var o = worldOrigin(); if (!o) return;
  var now = Date.now(), g = personaPlace(o), wx = personaWeather(), per = typeof todPeriod === "function" ? todPeriod() : "";
  if (VSM.wx === null) { VSM.g = g; VSM.wx = wx; VSM.per = per; VSM.last = now - gap + 45000; VSM.at = {lat: o.lat, lon: o.lon}; return; } // a first word about 45 s in
  if (g !== VSM.gc) { VSM.gc = g; VSM.gt = now; }
  var topic = "", free = now - VSM.last > gap / 2;
  if (wx !== VSM.wx) { if (free || wx === "severe") topic = "weather"; VSM.wx = wx; }
  else if (per !== VSM.per) { if (free) topic = "time"; VSM.per = per; }
  else if (VSM.gc !== VSM.g && now - VSM.gt > 12000) { if (free) topic = "place"; VSM.g = VSM.gc; } // new ground, once you have been on it a little while
  else if (now - VSM.last > gap * 1.5 && (!VSM.at || metresApart(o, VSM.at) > 40)) topic = ["place", "time", "weather", "food", "season", "adv"][Math.floor(Math.random() * 6)];
  if (topic) vsMapSay(topic);
}
setInterval(function () { try { vsMapTick(); } catch (e) {} }, 4000);

// ---------- the studio ----------
function vsPortrait(id) {
  try {
    var h = G.st.hero, r = id === "hero" ? {look: h.look, job: h.job, name: h.name} : (G.st.recruits || {})[id] || {}, ri = id !== "hero" && window.RECRUIT && RECRUIT[id];
    if (typeof srwCanvas === "function") { var cv = srwCanvas(ri ? ri.srw : srwOf(r.look, r.job), "down", 40); cv.className = "vsface"; return cv; }
  } catch (e) {}
  return el("i", "vsface none", "?");
}
function vsCharName(id) { try { return id === "hero" ? (G.st.hero.name || "Your hero") : ((G.st.recruits || {})[id] || {}).name || id; } catch (e) { return id; } }
function vsCount(id) { var ls = vsLines(id); return {done: ls.filter(function (l) { return vsHas(l.name); }).length, all: ls.length}; }
function vsWave(peaks, w, h, live) {
  var cv = document.createElement("canvas"), k = devicePixelRatio || 1; cv.width = w * k; cv.height = h * k; cv.style.width = w + "px"; cv.style.height = h + "px"; cv.className = "vswave";
  vsDrawWave(cv, peaks, live); return cv;
}
function vsDrawWave(cv, peaks, live) {
  var g = cv.getContext("2d"), W = cv.width, H = cv.height;
  g.clearRect(0, 0, W, H);
  if (live) { // the last 3 seconds scroll by, newest on the right, over a centre line
    g.fillStyle = "#d8c3a0"; g.fillRect(0, H / 2 - 1, W, 2);
    var show = 60, bw2 = W / show, from = Math.max(0, peaks.length - show); g.fillStyle = "#b3261e";
    for (var j = from; j < peaks.length; j++) { var h2 = Math.max(H * .05, Math.min(1, peaks[j]) * H * .95); g.fillRect((j - from) * bw2, (H - h2) / 2, Math.max(2, bw2 * .6), h2); }
    return;
  }
  var n = Math.max(1, peaks.length), bw = W / n; g.fillStyle = "#6b4a2b";
  (peaks || []).forEach(function (v, i) { var bh = Math.max(H * .08, Math.min(1, v) * H * .92); g.fillRect(i * bw, (H - bh) / 2, Math.max(1, bw * .7), bh); });
}
function vsShrink(peaks, n) {
  if (peaks.length <= n) return peaks.map(function (v) { return Math.round(v * 100) / 100; });
  var out = [], s = peaks.length / n; for (var i = 0; i < n; i++) { var m = 0; for (var j = Math.floor(i * s); j < Math.floor((i + 1) * s); j++) m = Math.max(m, peaks[j]); out.push(Math.round(m * 100) / 100); }
  return out;
}
function vsSheet(title, back) {
  var o = $("vstudio"); if (!o) { o = el("div"); o.id = "vstudio"; o.setAttribute("role", "dialog"); document.body.append(o); }
  o.replaceChildren(); o.setAttribute("aria-label", title);
  var top = el("div", "vstop"), b = btn(back ? "Back" : "Close", function () { if (back) back(); else vsClose(); }, true); b.className = "vsback";
  top.append(b, el("h1", "", title)); o.append(top);
  var body = el("div", "vsbody"); o.append(body); return body;
}
function vsClose() { var o = $("vstudio"); if (o) o.remove(); vsRecStop(true); vsStopAll(); }

function vsOpen() {
  vsLoad();
  var b = vsSheet("Voice Studio");
  b.append(el("p", "vsnote", "Record the lines your hero and companions say in battle and on the map. Clips stay on this phone."));
  var ids = ["hero"].concat(Object.keys((G.st && G.st.recruits) || {}).sort(function (a, c) { return vsCharName(a).localeCompare(vsCharName(c)); }));
  var list = el("div", "vschars");
  ids.forEach(function (id) {
    var p = vsPersona(id), c = vsCount(id), row = el("button", "vschar");
    row.append(vsPortrait(id));
    var t = el("span", "vsct"); t.append(el("b", "", vsCharName(id)), el("small", "", (p ? PERSONA[p].name : "No personality yet") + (c.all ? " · " + c.done + " / " + c.all + " recorded" : "")));
    row.append(t, el("i", "vsgo", "›"));
    row.onclick = function () { vsChar(id); };
    list.append(row);
  });
  b.append(list);
  var opt = el("div", "vsopts");
  var on = btn("Play voices: " + (VS.on ? "On" : "Off"), function () { VS.on = !VS.on; vsSave(); vsOpen(); }, true); on.className = "vsbtn";
  var vol = btn("Loudness: " + ["Soft", "Medium", "Loud", "Full"][VS.vol], function () { VS.vol = (VS.vol + 1) % 4; vsSave(); vsOpen(); }, true); vol.className = "vsbtn";
  var ex = btn("Share a voice pack", vsExport, true); ex.className = "vsbtn";
  var im = btn("Add a voice pack", vsImport, true); im.className = "vsbtn";
  var mt = btn("Talk on the map: " + (VS_MAPT[VS.mapt] || VS_MAPT[1])[1], function () { VS.mapt = (VS.mapt + 1) % VS_MAPT.length; vsSave(); vsOpen(); }, true); mt.className = "vsbtn";
  opt.append(on, vol, mt, ex, im); b.append(opt);
}

function vsChar(id) {
  var b = vsSheet(vsCharName(id), vsOpen);
  if (id === "hero") {
    b.append(el("p", "vsnote", "Choose your hero's personality. It shapes what they say in battle and on the map; it grants no Trait."));
    var chips = el("div", "vschips");
    Object.keys(PERSONA).forEach(function (k) {
      var c = btn(PERSONA[k].name, function () { VS.hero = k; vsSave(); vsChar("hero"); }, true); c.className = "vschip" + (VS.hero === k ? " on" : "");
      c.setAttribute("aria-pressed", VS.hero === k ? "true" : "false"); chips.append(c);
    });
    b.append(chips);
    if (!VS.hero) return;
  } else {
    var P = PERSONA[personaOf(id)]; if (P) b.append(el("p", "vsnote", P.name + " · " + P.trait));
  }
  vsVoicePick(b, id);
  var group = "";
  vsLines(id).forEach(function (l) {
    if (l.group !== group) { group = l.group; b.append(el("h2", "vsgroup", group)); }
    var m = VS.meta[l.name], row = el("div", "vsline" + (m ? " done" : ""));
    var face = el("button", "vsplay"); face.append(vsPortrait(id), el("i", "vsdot", "")); face.setAttribute("aria-label", (m ? "Play: " : "Record: ") + l.text);
    face.onclick = function () { if (m) vsPlay(l.name, true); else vsRecorder(id, l); };
    var mid = el("div", "vsmid");
    mid.append(el("small", "vstrig", l.label), el("q", "vstext", l.text));
    var foot = el("div", "vsfoot");
    if (m) { foot.append(vsWave(m.peaks || [], 150, 22), el("span", "vsdur", m.dur.toFixed(2) + " s")); }
    else foot.append(el("span", "vsdur none", "Not recorded"));
    mid.append(foot);
    var go = btn(m ? "Redo" : "Record", function () { vsRecorder(id, l); }, true); go.className = "vsrec" + (m ? " redo" : "");
    row.append(face, mid, go); b.append(row);
  });
}

/** The voice changer row on a character's page: pick a voice, nudge the pitch, hear it on a recorded line. */
function vsVoicePick(b, id) {
  var fx = vsFxOf(id), key = vsKey(id), first = vsLines(id).filter(function (l) { return vsHas(l.name); })[0];
  var set = function (k, p) { VS.fx[key] = {k: k, p: p}; if (k === "none" && !p) delete VS.fx[key]; vsSave(); vsChar(id); if (first) vsPlay(first.name, true); };
  b.append(el("h2", "vsgroup", "Voice"));
  var chips = el("div", "vschips");
  VS_FX.forEach(function (f) {
    var c = btn(f[1], function () { set(f[0], fx.p); }, true); c.className = "vschip" + (fx.k === f[0] ? " on" : "");
    c.setAttribute("aria-pressed", fx.k === f[0] ? "true" : "false"); chips.append(c);
  });
  b.append(chips, el("p", "vsnote vsfxnote", VS_FXK[fx.k][3] + (fx.k === "none" ? "" : " Your recordings are kept as they are; the voice is added when a line plays.")));
  var row = el("div", "vspitch");
  var lo = btn("Lower", function () { set(fx.k, Math.max(-12, fx.p - 1)); }, true); lo.className = "vsbtn"; lo.disabled = fx.p <= -12;
  var hi = btn("Higher", function () { set(fx.k, Math.min(12, fx.p + 1)); }, true); hi.className = "vsbtn"; hi.disabled = fx.p >= 12;
  row.append(lo, el("b", "vspitchv", "Pitch " + (fx.p > 0 ? "+" : "") + fx.p), hi);
  if (first) { var hear = btn("Hear it", function () { vsPlay(first.name, true); }, true); hear.className = "vsbtn keep"; row.append(hear); }
  b.append(row);
  if (!first) b.append(el("p", "vsnote", "Record a line to hear this voice."));
}
/** The recorder's Play: the take as it will sound, with the character's voice. */
function vsPlayTake(id) {
  if (!VR.blob) return;
  var fx = vsFxOf(id);
  var plain = function () { var a = new Audio(VR.url); a.volume = VS_VOLS[VS.vol] || .85; vsStopAll(); VS.audio = a; a.play().catch(function () {}); };
  if (fx.k === "none" && !fx.p) { plain(); return; }
  VR.blob.arrayBuffer().then(vsDecode).then(function (b) { return vsRender(b, fx); }).then(vsPlayBuf).catch(plain);
}

// ---------- recording one line ----------
var VR = {stream: null, rec: null, ctx: null, an: null, timer: 0, t0: 0, peaks: [], chunks: [], blob: null, dur: 0, url: ""};
function vsRecStop(drop) {
  try { if (VR.rec && VR.rec.state !== "inactive") { if (drop) VR.rec.onstop = null; VR.rec.stop(); } } catch (e) {}
  clearInterval(VR.timer); VR.timer = 0;
  try { if (VR.stream) VR.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
  try { if (VR.ctx) VR.ctx.close(); } catch (e) {}
  VR.stream = null; VR.ctx = null; VR.an = null;
}
// v0.64: music is silent for as long as the recorder is open (not only while recording), and comes back on leaving it
function vsRecMute(on) {
  if (!!VR.mute === !!on) return;
  VR.mute = !!on;
  try { if (typeof musFade === "function") musFade(on ? 0 : musLevel(), on ? .25 : .6); } catch (e) {}
}
(function () {
  if (typeof musLevel === "function") { var _ml = musLevel; musLevel = function () { return VR.mute ? 0 : _ml.apply(this, arguments); }; }
  var _vc = vsChar; vsChar = function () { vsRecMute(false); return _vc.apply(this, arguments); };
  var _cl = vsClose; vsClose = function () { vsRecMute(false); return _cl.apply(this, arguments); };
})();
function vsRecorder(id, l) {
  vsRecStop(true); VR.blob = null; VR.peaks = []; VR.dur = 0;
  vsRecMute(true);
  var b = vsSheet("Record a line", function () { vsRecStop(true); vsChar(id); });
  var card = el("div", "vsreccard");
  card.append(el("small", "vstrig", vsCharName(id) + " · " + l.label), el("q", "vsbig", l.text));
  var wave = vsWave([], Math.min(320, innerWidth - 64), 64, true);
  var time = el("div", "vstime", "0.00"), max = el("small", "vsmax", "up to " + VS_MAX + ".00 s");
  var recB = el("button", "vsrecbtn"); recB.append(el("i", "vsrecdot", "")); recB.setAttribute("aria-label", "Record");
  var recL = el("span", "vsreclabel", "Rec");
  var row = el("div", "vsrecrow"); row.append(recB, recL);
  var after = el("div", "vsafter"); after.hidden = true;
  var play = btn("Play", function () { vsPlayTake(id); }, true); play.className = "vsbtn";
  var keep = btn("Keep", function () { vsKeep(id, l); }, true); keep.className = "vsbtn keep";
  var redo = btn("Redo", function () { vsRecorder(id, l); }, true); redo.className = "vsbtn";
  after.append(play, keep, redo);
  var del = null;
  if (VS.meta[l.name]) { del = btn("Delete this clip", function () { vsDelete(l.name); vsChar(id); }, true); del.className = "vsdel"; }
  card.append(wave, time, max, row, after);
  if (del) card.append(del);
  var msg = el("p", "vsnote", "Tap the red button and say the line. Tap again to stop."); card.append(msg);
  b.append(card);
  recB.onclick = function () {
    if (VR.rec && VR.rec.state === "recording") { vsRecStop(false); return; }
    vsStart(wave, time, recB, recL, after, msg);
  };
}
function vsStart(wave, time, recB, recL, after, msg) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") { msg.textContent = "This phone cannot record here."; return; }
  msg.textContent = "Allow the microphone when asked.";
  navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}}).then(function (s) {
    VR.stream = s; VR.chunks = []; VR.peaks = []; after.hidden = true;
    vsRecMute(true);
    try { vsStopAll(); } catch (e) {}
    var type = MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "";
    try { VR.rec = type ? new MediaRecorder(s, {mimeType: type, audioBitsPerSecond: 48000}) : new MediaRecorder(s); }
    catch (e) { VR.rec = new MediaRecorder(s); } // some phones refuse the settings: take their own
    VR.rec.ondataavailable = function (e) { if (e.data && e.data.size) VR.chunks.push(e.data); };
    VR.rec.onstop = function () {
      VR.blob = new Blob(VR.chunks, {type: "audio/webm"}); VR.dur = Math.min(VS_MAX, (Date.now() - VR.t0) / 1000);
      if (VR.url) URL.revokeObjectURL(VR.url); VR.url = URL.createObjectURL(VR.blob);
      recB.classList.remove("on"); recL.textContent = "Rec"; after.hidden = false; msg.textContent = "Keep it, or try again.";
    };
    try {
      var AC = window.AudioContext || window.webkitAudioContext; VR.ctx = new AC();
      var src = VR.ctx.createMediaStreamSource(s); VR.an = VR.ctx.createAnalyser(); VR.an.fftSize = 512; src.connect(VR.an);
    } catch (e) { VR.an = null; }
    var buf = new Uint8Array(512);
    VR.t0 = Date.now();
    try { VR.rec.start(250); } catch (e) { vsRecStop(true); msg.textContent = "The recorder could not start (" + (e.name || "error") + "). Try again."; return; }
    recB.classList.add("on"); recL.textContent = "Stop"; msg.textContent = "Recording…";
    VR.timer = setInterval(function () {
      var t = (Date.now() - VR.t0) / 1000;
      time.textContent = Math.min(VS_MAX, t).toFixed(2);
      var v = 0;
      if (VR.an) { VR.an.getByteTimeDomainData(buf); for (var i = 0; i < buf.length; i++) v = Math.max(v, Math.abs(buf[i] - 128) / 128); }
      VR.peaks.push(Math.min(1, v * 1.6)); vsDrawWave(wave, VR.peaks, true);
      if (t >= VS_MAX) vsRecStop(false);
    }, 50);
  }).catch(function (e) {
    var n = (e && e.name) || "";
    msg.textContent = /NotAllowed|Security|Permission/.test(n) ? "The microphone is off for this app. Allow it in the phone's settings to record."
      : /NotFound|Overconstrained/.test(n) ? "No microphone was found." : /NotReadable|Abort/.test(n) ? "Another app is using the microphone. Close it and try again."
      : "The microphone could not start" + (n ? " (" + n + ")" : "") + ". Try again.";
  });
}
function vsKeep(id, l) {
  if (!VR.blob) return;
  var name = l.name, dur = VR.dur, peaks = vsShrink(VR.peaks, 60), blob = VR.blob;
  var done = function (ok) {
    if (!ok) { toast("Could not save the clip."); return; }
    VS.meta[name] = {dur: Math.round(dur * 100) / 100, peaks: peaks, t: Date.now(), id: id, text: l.text}; vsSave();
    toast("Line saved."); vsChar(id);
  };
  if (vsNative()) {
    var fr = new FileReader();
    fr.onload = function () { var b64 = String(fr.result).split(",")[1] || ""; done(Phone.voiceSave(name, b64) === "ok"); };
    fr.onerror = function () { done(false); };
    fr.readAsDataURL(blob);
  } else { VS.mem[name] = URL.createObjectURL(blob); done(true); } // the browser test: this session only
}
function vsDelete(name) { try { if (vsNative()) Phone.voiceDelete(name); } catch (e) {} delete VS.meta[name]; delete VS.mem[name]; vsSave(); toast("Clip deleted."); }

// ---------- voice packs ----------
function vsExport() {
  var names = Object.keys(VS.meta); if (!names.length) { toast("Record a line first."); return; }
  if (!vsNative()) { toast("Voice packs are made on the phone."); return; }
  var chars = {}, clips = {};
  names.forEach(function (n) {
    var m = VS.meta[n], parts = n.replace(/\.webm$/, "").split("__");
    chars[parts[0]] = chars[parts[0]] || {name: vsCharName(parts[0]), persona: parts[1]};
    if (VS.fx[parts[0]]) chars[parts[0]].fx = VS.fx[parts[0]];
    clips[n] = {id: parts[0], persona: parts[1], kind: parts[2], i: +parts[3], text: m.text || "", dur: m.dur, peaks: m.peaks};
  });
  var who = (G.st && G.st.hero && G.st.hero.name) || "my";
  Phone.voiceExport(JSON.stringify({format: "wakemethere-voices", version: 1, made: new Date().toISOString().slice(0, 10), chars: chars, clips: clips}),
    "Wake Me There voices - " + String(who).replace(/[^A-Za-z0-9 _-]/g, "").slice(0, 24) + ".zip");
}
function vsImport() { if (!vsNative()) { toast("Voice packs are added on the phone."); return; } Phone.voiceImport(); }
/** The phone's answer to a voice pack being saved or added. */
function voiceDone(what, r) {
  if (what === "export") { toast(r > 0 ? "Voice pack saved: " + r + " lines." : r < 0 ? "Could not save the voice pack." : "Not saved."); return; }
  if (r == null) { toast("No voice pack added."); return; }
  var o = {}; try { o = JSON.parse(r); } catch (e) {}
  var clips = (o.manifest && o.manifest.clips) || {}, have = {};
  try { JSON.parse(Phone.voiceList() || "[]").forEach(function (n) { have[n] = 1; }); } catch (e) {}
  // every clip of the pack that is now on the phone gets its line, length and waveform from the pack's list
  Object.keys(clips).forEach(function (n) {
    if (!have[n]) return; var c = clips[n];
    VS.meta[n] = {dur: +c.dur || 0, peaks: (c.peaks || []).slice(0, 60), t: Date.now(), id: c.id, text: c.text || ""};
  });
  // a pack brings each character's voice, where yours has none set
  try { var ch = (o.manifest && o.manifest.chars) || {}; Object.keys(ch).forEach(function (k) { var f = ch[k] && ch[k].fx; if (f && VS_FXK[f.k] && !VS.fx[vsKey(k)]) VS.fx[vsKey(k)] = {k: f.k, p: Math.max(-12, Math.min(12, +f.p || 0))}; }); } catch (e) {}
  // a pack for the hero brings its personality, if yours has none yet
  try { var hp = Object.keys(clips).map(function (n) { return clips[n]; }).filter(function (c) { return c.id === "hero"; })[0]; if (hp && !VS.hero && PERSONA[hp.persona]) VS.hero = hp.persona; } catch (e) {}
  vsSave();
  toast(o.n ? "Voice pack added: " + o.n + " lines." : "No voice lines found in that file.");
  if ($("vstudio")) vsOpen();
}

// ---------- Options > Sound > Character voices ----------
(function () {
  var hook = el("button"); hook.id = "vstudiobtn"; hook.hidden = true; hook.onclick = function () { setTimeout(vsOpen, 0); };
  document.body.append(hook);
  if (typeof m3Groups !== "function") return;
  var _g = m3Groups;
  m3Groups = function () {
    var g = _g.apply(this, arguments);
    try {
      if (g.sound) {
        var at = g.sound.rows.findIndex(function (r) { return r.id === "sfx"; });
        g.sound.rows.splice(at < 0 ? g.sound.rows.length : at + 1, 0, {id: "voices", label: "Character voices", help: "The voices you record for your hero and companions, in battle and on the map. Never on the travel alarm screens.",
          kind: "pick", vals: ["Off", "On"], get: function () { return VS.on ? 1 : 0; }, set: function (v) { VS.on = !!v; vsSave(); if (!VS.on) vsStopAll(); }});
      }
      if (g.sound) g.sound.rows.push({id: "vstudio", label: "Voice Studio", help: "Record the lines your hero and companions say in battle and on the map, give them a voice, and share them as a voice pack.",
        kind: "go", el: "vstudiobtn", val: Object.keys(VS.meta).length + " recorded"});
    } catch (e) {}
    return g;
  };
})();
