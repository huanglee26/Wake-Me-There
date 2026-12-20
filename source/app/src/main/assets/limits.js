/* v0.26: Limits evolve. Each class's ultimate has three forms; using it unlocks the next (8 uses, then 25). */

var LIMIT_EVO = {
  warrior: [{name: "Blade Tempest", pow: 1.1, hits: 7}, {name: "Thousand Blade Storm", pow: 1.3, hits: 9, buff: {atk: 1.3}}],
  mage: [{name: "Prismatic Cataclysm", pow: .6}, {name: "Rainbow Apocalypse", pow: .8, st: "stun", ch: .3}],
  thief: [{name: "Phantom Heist", pow: 1, hits: 5, steal: 6}, {name: "Grand Heist of Shadows", pow: 1.2, hits: 6, steal: 10, ch: 1}],
  cleric: [{name: "Holy Sanctuary", buff: {def: 1.5, mdef: 1.4}}, {name: "Heaven's Gate", buff: {def: 1.6, mdef: 1.6, atk: 1.2}}],
  archer: [{name: "Meteor Barrage", pow: .85, hits: 9}, {name: "Sky-Splitting Starfall", pow: 1, hits: 12}],
  vampire: [{name: "Blood Moon Rising", pow: 1.7}, {name: "Eternal Crimson Night", pow: 2.1, st: "charm", ch: .3}],
  tamer: [{name: "Great Wild Hunt", pow: 1.5, ch: .6}, {name: "Stampede of the Beast Kings", pow: 1.9, ch: .75}],
  merchant: [{name: "Golden Landslide", pow: 1, hits: 7, steal: 9}, {name: "Avalanche of Fortune", pow: 1.2, hits: 9, steal: 14}],
  apothecary: [{name: "Grand Elixir of Life", buff: {mdef: 1.4}}, {name: "Philosopher's Miracle", buff: {mdef: 1.6, atk: 1.2, mag: 1.2}}],
  gunner: [{name: "Bullet Storm", pow: .65, hits: 12}, {name: "Armageddon Barrage", pow: .75, hits: 15}],
  business: [{name: "Corporate Takeover", pow: 1.6, ch: .55}, {name: "Global Monopoly", pow: 2, ch: .7}],
  smith: [{name: "Forge of Legends", pow: 3, brk: 5}, {name: "Hammer of Creation", pow: 3.8, brk: 6, st: "stun", ch: .6}]
};
var LIMIT_NEED = [8, 25];
function limitUses(job) { try { return +localStorage.getItem("wmt.limit." + job) || 0; } catch (e) { return 0; } }
function limitTier(job) { var n = limitUses(job); return n >= LIMIT_NEED[1] ? 2 : n >= LIMIT_NEED[0] ? 1 : 0; }
/** The class's Limit in its current form. */
function limitOf(job) {
  var base = JOB_LIMIT[job]; if (!base) return null;
  var t = limitTier(job), x = Object.assign({}, base);
  for (var i = 0; i < t; i++) Object.assign(x, (LIMIT_EVO[job] || [])[i] || {});
  x.tier = t;
  return x;
}
// use the evolved form, count the use, and announce an evolution
useLimit = function () {
  var u = B.now; B.menu = null; u.lim = 0; remember();
  var lt = $("battle"); lt.classList.add("limitflash"); setTimeout(function () { lt.classList.remove("limitflash"); }, 700);
  var before = limitTier(u.job), x = limitOf(u.job) || JOB_LIMIT[u.job];
  blog(u.name + " unleashes " + x.name + "!");
  runEffect(u, x);
  try { localStorage.setItem("wmt.limit." + u.job, limitUses(u.job) + 1); } catch (e) {}
  if (limitTier(u.job) > before) setTimeout(function () { toast("Your Limit evolved into " + limitOf(u.job).name + "!"); }, 1200);
  bdraw(); setTimeout(nextTurn, 1100);
};
// the Limit button shows the evolved name and its form
var _cmdsLim = cmds;
cmds = function () {
  _cmdsLim();
  var u = B && B.now, lb = document.querySelector("#cmds button.limit:not(.duo)");
  if (!u || !lb || !JOB_LIMIT[u.job]) return;
  var x = limitOf(u.job), roman = ["", " II", " III"][x.tier];
  var t = lb.querySelector(".icot"); if (!t) return;
  t.lastChild.textContent = (u.lim >= 100 ? "Limit ready: " : "Limit: ") + x.name + roman + (u.lim >= 100 ? "!" : " · " + Math.floor(u.lim || 0) + "%");
};

// ---------- ground and air: walkers stand on their shadow, flyers keep hovering over theirs ----------
var AIR_FAMILY = {winged: 1, ghost: 1};
var AIR_IDS = {bat: 1, vampbat: 1, sprite: 1, wisp: 1, lantern: 1, sagewisp: 1, hawk: 1, harpy: 1, bee: 1, garuda: 1, sunbird: 1, nightmare: 1, wraith: 1, wraithlord: 1, krasue: 1, manananggal: 1, banshee: 1, ghost: 1, mirror: 1, jelly: 1, frostjelly: 1, boitata: 1, amaru: 1, bakunawa: 1, tengu: 1};
function isAirborne(id) { return !!(AIR_IDS[id] || AIR_FAMILY[(window.MONSTER_LOOK && MONSTER_LOOK[id] || [""])[0]]); }
/** How far up from the canvas bottom the sprite's feet are, as a fraction (the art often has empty rows). */
function feetGap(cv) {
  try {
    var g = cv.getContext("2d"), w = cv.width, h = cv.height, d = g.getImageData(0, 0, w, h).data;
    for (var y = h - 1; y >= 0; y--) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) return (h - 1 - y) / h;
  } catch (e) {}
  return 0;
}
var _bdrawGround = bdraw;
bdraw = function () {
  _bdrawGround.apply(this, arguments);
  if (!B) return;
  var fz = $("foes"); if (!fz) return;
  B.foes.forEach(function (f, i) {
    var d = fz.children[i]; if (!d) return;
    var air = isAirborne(f.id);
    d.classList.toggle("air", air); d.classList.toggle("ground", !air);
    if (air) return;
    var em = d.querySelector(".em"), cv = em && em.querySelector("canvas");
    if (!em || !cv || em.querySelector(".gsh")) return;
    var sh = el("i", "gsh"); em.append(sh);
    var place = function () { var gap = feetGap(cv); sh.style.bottom = Math.round(gap * cv.getBoundingClientRect().height - 5) + "px"; };
    place(); setTimeout(place, 400);
  });
};
