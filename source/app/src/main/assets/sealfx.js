/* v0.21: an epic sealing scene. The card flies out spinning, a rune circle opens under the monster, light pillars rise,
   the monster is pulled into the card in a stream of light, the beast fights the seal and the card rips, more with every struggle, then either bursts into a sealed card
   with the monster's portrait, or cracks and shatters as the monster breaks free. */

var SEAL_TIER = {
  i_seal:  {a: "#c9823a", b: "#ffd9a0", glow: "#ffb347", name: "Seal"},
  i_seal2: {a: "#2f7fd6", b: "#bfe6ff", glow: "#5fc8ff", name: "Great Seal"},
  i_seal3: {a: "#8a3fd1", b: "#ffd84a", glow: "#d68bff", name: "Ultra Seal"},
  i_seal4: {a: "#d23a6e", b: "#fff3a8", glow: "#ffffff", name: "Master Seal", rainbow: true}
};

/** The card itself, drawn as pixel art: a framed card with a star crest. 2 px per art pixel. */
function sealCardArt(sid, monId, v) {
  var T = SEAL_TIER[sid] || SEAL_TIER.i_seal, P = 3, W = 20, H = 28, cv = document.createElement("canvas");
  cv.width = W * P; cv.height = H * P; var g = cv.getContext("2d");
  var r = function (x, y, w, h, c) { g.fillStyle = c; g.fillRect(x * P, y * P, w * P, h * P); };
  r(0, 1, W, H - 2, "#1d1020"); r(1, 0, W - 2, H, "#1d1020");
  if (T.rainbow) { var rb = g.createLinearGradient(0, 0, W * P, H * P); ["#ff5a5a", "#ffb13b", "#fff35a", "#5aff8a", "#5ac8ff", "#a05aff"].forEach(function (c, i) { rb.addColorStop(i / 5, c); }); g.fillStyle = rb; g.fillRect(P, P, (W - 2) * P, (H - 2) * P); }
  else r(1, 1, W - 2, H - 2, T.a);
  r(2, 2, W - 4, H - 4, "#1d1020"); r(3, 3, W - 6, H - 6, T.b);
  // corner gems
  [[2, 2], [W - 3, 2], [2, H - 3], [W - 3, H - 3]].forEach(function (p) { r(p[0], p[1], 1, 1, "#ffffff"); });
  if (monId && typeof monsterCanvas === "function") {
    var mc = monsterCanvas(monId, v || 0); g.imageSmoothingEnabled = false;
    try { g.drawImage(mc, 3 * P, 4 * P, (W - 6) * P, (W - 6) * P); } catch (e) {}
    r(3, H - 7, W - 6, 1, T.a);
  } else {
    // the star crest
    var s = [[9, 6, 2, 2], [8, 8, 4, 2], [5, 10, 10, 2], [7, 12, 6, 2], [6, 14, 3, 2], [11, 14, 3, 2], [5, 16, 2, 2], [13, 16, 2, 2]];
    s.forEach(function (q) { r(q[0], q[1], q[2], q[3], T.a); });
    r(9, 10, 2, 2, "#ffffff");
    r(4, 20, 12, 1, T.a); r(6, 22, 8, 1, T.a);
  }
  return cv;
}

/** A jagged tear across the card, from one side. */
function ripLine(side) {
  // a tear that runs edge to edge across the card only: a slanted, ragged line with paper fibres on both lips
  var r = el("i", "rip"), n = 14, k, ys = [];
  var y0 = side === "left" ? 30 : side === "right" ? 62 : 46, y1 = side === "left" ? 52 : side === "right" ? 38 : 22;
  for (k = 0; k <= n; k++) ys.push(y0 + (y1 - y0) * k / n + (Math.random() - .5) * 7);
  var band = function (top, bot, j) {
    var a = [], b = [];
    for (k = 0; k <= n; k++) {
      var x = (k / n * 100).toFixed(1) + "%";
      a.push(x + " " + (ys[k] - top - Math.random() * j).toFixed(1) + "%");
      b.unshift(x + " " + (ys[k] + bot + Math.random() * j).toFixed(1) + "%");
    }
    return "polygon(" + a.concat(b).join(",") + ")";
  };
  var edge = el("i", "ripedge"), gap = el("i", "ripgap");
  edge.style.clipPath = band(2.6, 3.6, 1.8); gap.style.clipPath = band(1, 1.8, .6);
  r.append(edge, gap);
  return r;
}
/** Bits of torn card. */
function scraps(L, x, y, T, n) {
  for (var i = 0; i < n; i++) {
    var a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 60, s = sealSfx(L, "scrap", x, y);
    s.style.background = i % 2 ? T.a : "#f4ead2"; s.style.setProperty("--dx", Math.cos(a) * d + "px"); s.style.setProperty("--dy", Math.sin(a) * d + 30 + "px");
    s.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg"); s.style.animationDuration = 700 / FF + "ms";
  }
}
function sealLayer() { var L = el("div", "sealfx"); document.body.append(L); return L; }
function biggestIn(n) { var best = null, ba = 0; [].forEach.call(n.querySelectorAll("canvas,img"), function (c) { var r = c.getBoundingClientRect(), a = r.width * r.height; if (a > ba) { ba = a; best = c; } }); return best || n; }
function centreOf(node) { var r = node.getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height}; }
/** v0.54 fix: renamed from sfx, which sfx.js (the sound effects, loaded later) also declares, so every seal lost its scene. */
function sealSfx(L, cls, x, y, css) { var d = el("div", "sfx " + cls); d.style.left = x + "px"; d.style.top = y + "px"; if (css) d.style.cssText += css; L.append(d); return d; }
function sparkTrail(L, x, y, col, n, spread, ms) {
  for (var i = 0; i < n; i++) {
    var a = Math.random() * Math.PI * 2, d = spread * (.3 + Math.random() * .7);
    sealSfx(L, "spark", x, y, "--dx:" + Math.cos(a) * d + "px;--dy:" + Math.sin(a) * d + "px;background:" + col + ";animation-duration:" + (ms || 700) / FF + "ms;animation-delay:" + Math.random() * 120 / FF + "ms");
  }
}

sealTry = function (f) {
  B.menu = null;
  var sid = B.sealWith || "i_seal", pow = +gcat().shop[sid].seal || 1; B.sealWith = null;
  B.used[sid] = (B.used[sid] || 0) + 1;
  B.lastSeal = sid;
  var T = SEAL_TIER[sid] || SEAL_TIER.i_seal, chance = sealChance(f, pow), ok = Math.random() < chance;
  // the beast struggles and the card rips: more rips, worse odds. A sure catch barely tears; a fail tears clean in two
  var rips = ok ? (chance > .75 ? 0 : chance > .45 ? 1 : 2) : (chance > .55 ? 2 : chance > .25 ? 1 : 0);
  var foe = spriteOf(f), hero = spriteOf(B.now);
  blog(B.now.name + " throws a " + gcat().shop[sid].name + "!");
  bdraw();
  if (!foe) { // no sprite to animate: fall back to the plain result
    setTimeout(function () { sealResult(f, ok); }, 600); return;
  }
  foe.classList.add("sealing"); // its bar, shields and weak spots fade while it is being bound
  var L = sealLayer(), to = centreOf(biggestIn(foe.querySelector(".em") || foe) || foe), from = hero ? centreOf(hero.querySelector("canvas") || hero) : {x: innerWidth / 2, y: innerHeight * .7};
  var cardY = Math.max(70, to.y - to.h * .5 - 40), card = el("div", "sfx sealthrow"); card.append(typeof tcgBack === "function" ? tcgBack(sid, (G.st && G.st.design) || "classic") : sealCardArt(sid));
  card.style.left = to.x + "px"; card.style.top = cardY + "px";
  card.style.setProperty("--fx", (from.x - to.x) + "px"); card.style.setProperty("--fy", (from.y - cardY) + "px"); card.style.setProperty("--glow", T.glow);
  card.style.animationDuration = 650 / FF + "ms"; L.append(card);
  var at = function (ms, fn) { setTimeout(fn, ms); }; // battle timers already follow fast forward
  // 1. the card arrives, a rune circle opens and light pillars rise
  at(600, function () {
    sparkTrail(L, to.x, cardY, T.glow, 14, 60, 600);
    var ring = sealSfx(L, "sealring", to.x, to.y + to.h * .35); ring.style.setProperty("--c", T.glow); ring.style.animationDuration = 1600 / FF + "ms";
    var ring2 = sealSfx(L, "sealring inner", to.x, to.y + to.h * .35); ring2.style.setProperty("--c", T.b); ring2.style.animationDuration = 1600 / FF + "ms";
    for (var k = -1; k <= 1; k++) { var p = sealSfx(L, "sealpillar", to.x + k * to.w * .32, to.y + to.h * .4); p.style.setProperty("--c", T.glow); p.style.animationDelay = (Math.abs(k) * 90) / FF + "ms"; p.style.animationDuration = 1300 / FF + "ms"; }
    card.classList.add("hover");
    $("battle").classList.add("sealdim");
  });
  // 2. the monster turns to light and is drawn into the card
  at(1100, function () {
    var vx = sealSfx(L, "vortex", to.x, cardY); vx.style.setProperty("--c", T.glow); vx.style.animationDuration = 900 / FF + "ms";
    var vx2 = sealSfx(L, "vortex two", to.x, cardY); vx2.style.setProperty("--c", T.b); vx2.style.animationDuration = 900 / FF + "ms";
    foe.style.setProperty("--px", "0px");
    foe.classList.add("sealpull"); foe.style.setProperty("--py", (cardY - to.y) + "px"); foe.style.animationDuration = 760 / FF + "ms";
    for (var i = 0; i < 18; i++) {
      var s = sealSfx(L, "stream", to.x + (Math.random() - .5) * to.w * .7, to.y + (Math.random() - .3) * to.h * .6);
      s.style.setProperty("--tx", "0px"); s.style.background = i % 3 ? T.glow : "#fff";
      s.style.setProperty("--ty", (cardY - parseFloat(s.style.top)) + "px"); s.style.setProperty("--tx", (to.x - parseFloat(s.style.left)) + "px");
      s.style.animationDelay = (i * 25) / FF + "ms"; s.style.animationDuration = 620 / FF + "ms"; s.classList.add(i % 2 ? "cw" : "ccw");
    }
  });
  // 3. the card closes and shakes
  var t = 1850;
  var emEl = foe.querySelector(".em") || foe;
  at(t - 20, function () { emEl.style.visibility = "hidden"; }); // stays inside the card even if the field redraws
  at(t, function () { card.classList.remove("hover"); card.classList.add("closed"); try { navigator.vibrate && navigator.vibrate(30); } catch (e) {} });
  var ripSides = ["left", "right", "top"];
  for (var n = 0; n < rips; n++) (function (n) {
    at(t + 350 + n * 600, function () {
      card.classList.remove("jolt"); void card.offsetWidth; card.classList.add("jolt"); card.style.setProperty("--wd", 300 / FF + "ms");
      var holder = card.querySelector(".rips"); if (!holder) { holder = el("i", "rips"); card.append(holder); } holder.append(ripLine(ripSides[n % 3]));
      var c0 = centreOf(card); scraps(L, c0.x, c0.y, T, 5);
      blog(n === 0 ? "The seal tears!" : "It tears again!");
      try { navigator.vibrate && navigator.vibrate([25, 30, 25]); } catch (e) {}
    });
  })(n);
  var end = t + 450 + rips * 600 + (ok ? 0 : 250);
  at(end, function () {
    $("battle").classList.remove("sealdim");
    if (ok) {
      // 4a. sealed: a white flash, a shockwave, rays, and the card turns to show the monster
      var flash = el("div", "sealflash"); flash.style.animationDuration = 700 / FF + "ms"; L.append(flash);
      var wave = sealSfx(L, "sealwave", to.x, cardY); wave.style.setProperty("--c", T.glow); wave.style.animationDuration = 800 / FF + "ms";
      var rays = sealSfx(L, "sealrays" + (f.v || f.shiny || T.rainbow ? " gold" : ""), to.x, cardY); rays.style.animationDuration = 1600 / FF + "ms";
      sparkTrail(L, to.x, cardY, "#fff", 26, 140, 900); sparkTrail(L, to.x, cardY, T.glow, 20, 110, 900);
      card.replaceChildren(typeof tcgCard === "function" ? tcgCard({id: f.id, lv: f.lv, v: f.v, s: f.shiny, sd: sid, dz: (G.st && G.st.design) || "classic"}, .42) : sealCardArt(sid, f.id, f.v)); card.classList.remove("closed", "wobble"); card.classList.add("sealed");
      var tag = sealSfx(L, "sealtag", to.x, cardY + 70); tag.textContent = f.shiny ? "SHINY SEALED!" : f.v === 2 ? "ULTRA SEALED!" : f.v === 1 ? "RARE SEALED!" : "SEALED!";
      tag.style.animationDuration = 1500 / FF + "ms";
      $("battle").classList.add("shake"); setTimeout(function () { $("battle").classList.remove("shake"); }, 320);
      try { navigator.vibrate && navigator.vibrate([40, 40, 90]); } catch (e) {}
    } else {
      // 4b. broke free: the card cracks and shatters, the monster bursts back out
      card.classList.add("crack");
      setTimeout(function () {
        // the card tears in two: each half flies off
        var c0 = centreOf(card), zig = "50% 0,44% 12%,56% 25%,45% 38%,57% 52%,43% 66%,55% 80%,46% 92%,50% 100%";
        ["L", "R"].forEach(function (side) {
          var half = card.cloneNode(true); half.classList.remove("crack", "jolt", "closed"); half.classList.add("tornhalf", "half" + side);
          half.style.left = c0.x + "px"; half.style.top = c0.y + "px"; half.style.animationDuration = 900 / FF + "ms";
          half.style.clipPath = side === "L" ? "polygon(0 0," + zig + ",0 100%)" : "polygon(100% 0," + zig + ",100% 100%)";
          L.append(half);
        });
        card.remove(); scraps(L, c0.x, c0.y, T, 12);
        emEl.style.visibility = ""; foe.classList.remove("sealpull", "sealing"); foe.classList.add("sealpop"); foe.style.animationDuration = 450 / FF + "ms";
        setTimeout(function () { foe.classList.remove("sealpop"); }, 500);
        var tag = sealSfx(L, "sealtag fail", to.x, to.y - to.h * .6); tag.textContent = "BROKE FREE!"; tag.style.animationDuration = 1300 / FF + "ms";
        $("battle").classList.add("shake"); setTimeout(function () { $("battle").classList.remove("shake"); }, 320);
      }, 260);
    }
  });
  at(end + (ok ? 1500 : 1100), function () {
    L.remove(); emEl.style.visibility = ""; foe.classList.remove("sealpull", "sealpop", "sealing"); foe.style.removeProperty("--py");
    sealResult(f, ok);
  });
};
function sealResult(f, ok) {
  if (!B) return;
  if (ok) { f.sealed = true; f.hp = 0; B.sealed.push(f.i); B.sealBy = B.sealBy || {}; B.sealBy[f.i] = B.lastSeal || "i_seal"; blog(f.name + " was sealed into a card!"); }
  else blog(f.name + " broke free!");
  bdraw(); setTimeout(nextTurn, 700);
}
