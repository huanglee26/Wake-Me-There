var ACT_WEAP = [["Bronze Sword", "sword", ""], ["Iron Sword", "sword", ""], ["Knight's Blade", "sword", ""], ["Silver Rapier", "sword", ""], ["Flame Brand", "sword", "fire"], ["Mythril Sword", "sword", ""], ["Masamune", "sword", "wind"], ["Excalibur", "sword", "light"], ["Kusanagi", "sword", "wind"], ["Hand Axe", "axe", ""], ["Battle Axe", "axe", ""], ["War Axe", "axe", ""], ["Thunder Axe", "axe", "thunder"], ["Titan Axe", "axe", ""], ["Ragnarok", "axe", "fire"], ["Mjolnir", "axe", "thunder"], ["Smith's Hammer", "hammer", ""], ["Light Hammer", "hammer", ""], ["Forge Hammer", "hammer", ""], ["Rune Hammer", "hammer", "fire"], ["Starforged Hammer", "hammer", "light"], ["Wooden Spear", "spear", ""], ["Iron Spear", "spear", ""], ["Sea Trident", "spear", "ice"], ["Frost Lance", "spear", "ice"], ["Gungnir", "spear", "thunder"], ["Tide Trident", "spear", "ice"], ["Rusty Dagger", "dagger", ""], ["Steel Dagger", "dagger", ""], ["Assassin's Edge", "dagger", "dark"], ["Viper Fang", "dagger", "dark"], ["Blood Fang", "dagger", "dark"], ["Shadow Kunai", "dagger", "dark"], ["Sun Tumi", "dagger", "light"], ["Leather Whip", "whip", ""], ["Thorn Whip", "whip", ""], ["Chain Whip", "whip", ""], ["Flame Lash", "whip", "fire"], ["Dragon Lash", "whip", "fire"], ["Brass Knuckles", "fist", ""], ["Golden Gauntlets", "fist", "light"], ["Aurora Gauntlets", "fist", "ice"], ["Short Bow", "bow", ""], ["Hunter's Bow", "bow", ""], ["Long Bow", "bow", ""], ["Crossbow", "bow", ""], ["Wind Bow", "bow", "wind"], ["Moonbow", "bow", "light"], ["Thunderbird Bow", "bow", "thunder"], ["Flintlock", "gun", ""], ["Musket", "gun", ""], ["Hunting Rifle", "gun", ""], ["Thunder Blaster", "gun", "thunder"], ["Rail Gun", "gun", "thunder"], ["Oak Staff", "staff", ""], ["Crystal Staff", "staff", ""], ["Holy Rod", "staff", "light"], ["Flame Rod", "staff", "fire"], ["Sage Staff", "staff", ""], ["Archmage Staff", "staff", ""], ["Yggdrasil Staff", "staff", "wind"], ["Staff of the Sun", "staff", "fire"]]; // row i of art/act/weapons.png (sheet, row order of notes/DUNGEON_ANIM.md)
// v0.61: action frames for dungeon battles. Every hero and companion (srw characters 1-32) has drawn frames for each
// weapon motion, skills, ultimates, dodging, getting hurt, falling and winning (art/act/cNN.png: 6 x 15 frames of 32 x 32,
// facing right, feet on the bottom row). Weapons have their own frames (art/act/weapons.png, one row per weapon in
// ACT_WEAP), drawn under the hand. The 4-way walking sprite still shows while walking; frames play over it for actions.
// The art is private (private-art.enc); without it nothing here draws and the battle looks as before.
var ACT_ROW = {idle: [0, 2], slash: [1, 5], stab: [2, 4], thrust: [3, 4], smash: [4, 5], punch: [5, 4], bow: [6, 4], gun: [7, 4], cast: [8, 5],
  charge: [9, 3], ult: [10, 6], dodge: [11, 4], hurt: [12, 3], ko: [13, 3], win: [14, 3]};
var ACT_KIND = {sword: "slash", whip: "slash", dagger: "stab", spear: "thrust", axe: "smash", hammer: "smash", fist: "punch", bow: "bow", gun: "gun", staff: "cast"};
var ACT = {img: {}, bad: {}, wimg: null};
function actImg(n) {
  if (ACT.bad[n]) return null; var im = ACT.img[n];
  if (!im) { im = ACT.img[n] = new Image(); im.onerror = function () { ACT.bad[n] = 1; }; im.src = "art/act/c" + (n < 10 ? "0" : "") + n + ".png"; }
  return im.complete && im.naturalWidth ? im : null;
}
function actWimg() {
  if (!ACT.wimg) { ACT.wimg = new Image(); ACT.wimg.src = "art/act/weapons.png"; }
  return ACT.wimg.complete && ACT.wimg.naturalWidth ? ACT.wimg : null;
}
/** Which weapon row a fighter holds: the hero's own weapon if it has frames, else the closest of the same kind (same element if any). */
function actWeapon(u) {
  var kind = String(u.wtype || "").split(",")[0], name = "";
  try { if (u.side === "hero" && G.st && G.st.hero) { var it = gcat().shop[G.st.hero.weapon]; if (it) name = it.name; } } catch (e) {}
  var best = -1;
  for (var i = 0; i < ACT_WEAP.length; i++) {
    var w = ACT_WEAP[i]; if (name && w[0] === name) return i;
    if (w[1] !== kind) continue;
    if (best < 0 || (u.welem && w[2] === u.welem && ACT_WEAP[best][2] !== u.welem)) best = i;
  }
  return best;
}
/** Plays an action on a dungeon fighter. hold: keep the last frame (knocked out, victory). */
function actPlay(m, name, ms, hold) {
  if (!m || !m.cv || !m.cv.classList.contains("srw") || !ACT_ROW[name]) return;
  if (m._act && m._act.hold && name !== "win") return; // fallen heroes stay down until raised
  if (m._act && !m._act.hold && name === "hurt" && /slash|stab|thrust|smash|punch|bow|gun|cast|ult|charge/.test(m._act.name) && performance.now() < m._act.t0 + m._act.ms) return; // a blow does not break a swing
  m._act = {name: name, row: ACT_ROW[name][0], n: ACT_ROW[name][1], t0: performance.now(), ms: ms || 360, hold: !!hold,
    w: /slash|stab|thrust|smash|punch|bow|gun/.test(name) || (name === "cast" && /staff/.test(m.u.wtype || "")) ? actWeapon(m.u) : -1};
}
function actCanvas(m) {
  if (m._acv && m._acv.isConnected) return m._acv;
  var c = document.createElement("canvas"); c.width = c.height = 32; c.className = "rtact"; m.el.append(c); m._acv = c; return c;
}
function actFace(m) { // right or left, from the target while striking, else from the way they face
  var t = m._atkTg && m._atkTg.u.hp > 0 ? m._atkTg : m.focus && m.focus.u.hp > 0 ? m.focus : null;
  if (t && Math.abs(t.x - m.x) > 4) return t.x < m.x ? -1 : 1;
  var d = m.cv._d4; return d === 1 ? -1 : d === 2 ? 1 : (m.face || 1);
}
function actTick() {
  if (!window.RT || !RT.on || !RT.units) return;
  var now = performance.now();
  RT.units.forEach(function (m) {
    var a = m._act; if (!a) return;
    var im = actImg(m.cv._n);
    var done = now - a.t0 >= a.ms;
    if (!im || (done && !a.hold) || (a.hold && a.name === "ko" && m.u.hp > 0)) { // over: back to walking
      m._act = null; if (m._acv) m._acv.style.display = "none"; m.cv.style.visibility = ""; return;
    }
    var f = Math.min(a.n - 1, Math.floor((now - a.t0) / a.ms * a.n)), c = actCanvas(m), g = c.getContext("2d");
    // v0.78: the sprite's box is measured once per fighter (it was read every frame: a full page layout each time)
    var bx = m._actBox; if (!bx || !bx.w) bx = m._actBox = {w: m.cv.offsetWidth, h: m.cv.offsetHeight, l: m.cv.offsetLeft, t: m.cv.offsetTop};
    var w = bx.w, h = bx.h;
    c.style.display = "block"; c.style.width = w * 2 + "px"; c.style.height = h * 1.6 + "px";
    c.style.left = bx.l - w / 2 + "px"; c.style.top = bx.t + h - h * 1.6 + "px";
    c.style.scale = actFace(m) < 0 ? "-1 1" : "1 1";
    g.clearRect(0, 0, 32, 32); g.imageSmoothingEnabled = false;
    var wi = a.w >= 0 ? actWimg() : null; if (wi) g.drawImage(wi, f * 32, a.w * 32, 32, 32, 0, 0, 32, 32);
    g.drawImage(im, f * 32, a.row * 32, 32, 32, 0, 0, 32, 32);
    m.cv.style.visibility = "hidden";
  });
}
setInterval(actTick, 33);
(function () {
  var dur = {slash: 380, stab: 300, thrust: 340, smash: 460, punch: 300, bow: 420, gun: 360, cast: 460};
  if (typeof rtBasic === "function") {
    var _b = rtBasic;
    rtBasic = function (m, tg) { var r = _b.apply(this, arguments); try { if (r && !m.u.mon) { m._atkTg = tg; var k = ACT_KIND[String(m.u.wtype || "").split(",")[0]] || "punch"; actPlay(m, k, dur[k]); } } catch (e) {} return r; };
  }
  if (typeof rtUse === "function") {
    var _u = rtUse;
    rtUse = function (m, id, x) {
      var r = _u.apply(this, arguments);
      try {
        if (r && m && !m.u.mon) {
          var k = x && /magic|heal|buff|cure|revive|status/.test(x.kind) ? "cast" : ACT_KIND[String(m.u.wtype || "").split(",")[0]] || "punch";
          actPlay(m, "charge", 180); setTimeout(function () { if (RT.on && m.u.hp > 0) actPlay(m, k, dur[k] || 400); }, 180);
        }
      } catch (e) {}
      return r;
    };
  }
  if (typeof rtxUnleash === "function") {
    var _x = rtxUnleash;
    rtxUnleash = function (m, x, partner) { try { if (m) actPlay(m, "ult", 900); if (partner) actPlay(partner, "ult", 900); } catch (e) {} return _x.apply(this, arguments); };
  }
  if (typeof rtDodge === "function") {
    var _d = rtDodge;
    rtDodge = function () { var m = RT.ctl, cd = m && m.dodgeCd, r = _d.apply(this, arguments); try { if (m && m.dodgeCd !== cd) { m._act = null; actPlay(m, "dodge", 280); } } catch (e) {} return r; };
  }
  if (typeof rtHit === "function") {
    var _h = rtHit;
    rtHit = function (m, t) { var hp = t && t.u.hp, r = _h.apply(this, arguments); try { if (t && t.side === "hero" && t.u.hp > 0 && t.u.hp < hp) actPlay(t, "hurt", 240); } catch (e) {} return r; };
  }
  if (typeof rtKo === "function") {
    var _k = rtKo;
    rtKo = function (t) { try { if (t && t.side === "hero") { t._act = null; actPlay(t, "ko", 450, true); } } catch (e) {} return _k.apply(this, arguments); };
  }
  if (typeof rtFinish === "function") {
    var _f = rtFinish;
    rtFinish = function (won) { try { if (won) RT.units.forEach(function (m) { if (m.side === "hero" && m.u.hp > 0) { m._act = null; actPlay(m, "win", 600, true); } }); } catch (e) {} return _f.apply(this, arguments); };
  }
})();
