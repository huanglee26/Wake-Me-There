/**
 * v0.67 (Chat B): fluid movement for walking on the map and in dungeons.
 *  1. The stick: a round dead zone (12% of the radius) and a soft response curve, so small pushes walk slowly and
 *     the hero never creeps when your thumb rests on the knob.
 *  2. Weight: speed eases up to the stick (full speed in about a sixth of a second) and eases down when you let go
 *     (a short glide of about a tenth of a second), and turns blend instead of snapping. Frame-rate independent.
 *  3. Dungeon corners: walking into the edge of a wall slips you around it instead of stopping you dead.
 *  4. Dungeon camera: it leads a little ahead of where you walk and settles smoothly when you stop.
 * Wraps dgTick and dgCam (dungeon.js); world.js's joystick calls FLUID.shape and FLUID.approach.
 */
var FLUID = {
  dead: .12, curve: 1.35, accel: 16, decel: 26, lead: .9, camRate: 7,
  /** stick vector (-1..1) to a walking vector: round dead zone, rescaled, soft curve */
  shape: function (v) {
    if (!v) return {x: 0, y: 0};
    var d = Math.hypot(v.x, v.y); if (d <= FLUID.dead) return {x: 0, y: 0};
    var m = Math.pow(Math.min(1, (d - FLUID.dead) / (1 - FLUID.dead)), FLUID.curve);
    return {x: v.x / d * m, y: v.y / d * m};
  },
  /** moves vel toward target: faster when speeding up or turning than when coming to rest */
  approach: function (vel, target, dt) {
    vel = vel || {x: 0, y: 0};
    var speeding = Math.hypot(target.x, target.y) > .01;
    var k = 1 - Math.exp(-(speeding ? FLUID.accel : FLUID.decel) * dt);
    var n = {x: vel.x + (target.x - vel.x) * k, y: vel.y + (target.y - vel.y) * k};
    if (!speeding && Math.hypot(n.x, n.y) < .02) n = {x: 0, y: 0};
    return n;
  },
  moving: function (vel) { return !!vel && Math.hypot(vel.x, vel.y) > .02; }
};

// ---------- dungeons ----------
if (typeof dgTick === "function") {
  var _dgTickFluid = dgTick;
  dgTick = function (dt, now) {
    if (!window.DG || !DG.grid) return _dgTickFluid.apply(this, arguments);
    var raw = DG.stick, keys = DG.keys, paused = typeof dgPaused === "function" && dgPaused();
    DG._vel = paused ? {x: 0, y: 0} : FLUID.approach(DG._vel, FLUID.shape(raw || keys), dt);
    var x0 = DG.fx, y0 = DG.fy, v = DG._vel;
    // the original step moves the hero by the vector it reads; it walks only above 0.15, so the glide's tail stops there
    DG.stick = FLUID.moving(v) ? v : null; DG.keys = null;
    try { _dgTickFluid.apply(this, arguments); } finally { DG.stick = raw; DG.keys = keys; }
    if (!paused && FLUID.moving(v) && Math.hypot(v.x, v.y) > .15) dgSlip(v, x0, y0, dt);
    dgCamEase(dt);
  };
}
/** Walking into the corner of a wall: if the way ahead is blocked but open a little to one side, slide that way. */
function dgSlip(v, x0, y0, dt) {
  if (typeof dgFreeR !== "function") return;
  var r = .27, sp = (DG.dash ? 5.6 : 3.4) * dt, ax = Math.abs(v.x), ay = Math.abs(v.y);
  var tryAxis = function (main) { // main: "x" or "y", the way you are mostly pushing
    var moved = main === "x" ? Math.abs(DG.fx - x0) : Math.abs(DG.fy - y0);
    if (moved > sp * .25) return false;
    var dir = (main === "x" ? v.x : v.y) > 0 ? 1 : -1, step = sp * Math.max(ax, ay);
    for (var off = .08; off <= .36; off += .07) {
      for (var s = -1; s <= 1; s += 2) {
        var ox = main === "x" ? DG.fx + dir * step : DG.fx + s * off, oy = main === "x" ? DG.fy + s * off : DG.fy + dir * step;
        if (dgFreeR(ox, oy, r)) {
          var nx = main === "x" ? DG.fx : DG.fx + s * Math.min(step, off), ny = main === "x" ? DG.fy + s * Math.min(step, off) : DG.fy;
          if (dgFreeR(nx, ny, r)) { DG.fx = nx; DG.fy = ny; if (typeof dgTiles === "function") dgTiles(); return true; }
        }
      }
    }
    return false;
  };
  if (ax >= ay * .6 && ay < .45) tryAxis("x"); else if (ay >= ax * .6 && ax < .45) tryAxis("y");
}
// the camera leads where you walk and settles when you stop
if (typeof dgCam === "function") {
  var _dgCamFluid = dgCam;
  dgCam = function () {
    var w = $("dgworld"), view = $("dgview"); if (!w || !view || !window.DG) return _dgCamFluid.apply(this, arguments);
    var z = DG_PX * DG_S, vs = dgViewWH(), vw = vs.w, vh = vs.h; // v0.78: remembered, not read every frame
    var lx = DG._camLX || 0, ly = DG._camLY || 0;
    DG.camX = Math.round(vw / 2 - (DG.fx + lx) * z); DG.camY = Math.round(vh / 2 - (DG.fy + ly) * z);
    w.style.transform = "translate(" + DG.camX + "px," + DG.camY + "px)";
  };
}
function dgCamEase(dt) {
  var v = DG._vel || {x: 0, y: 0}, k = 1 - Math.exp(-FLUID.camRate * dt);
  var tx = v.x * FLUID.lead, ty = v.y * FLUID.lead, lx = DG._camLX || 0, ly = DG._camLY || 0;
  if (Math.abs(tx - lx) < .002 && Math.abs(ty - ly) < .002) return;
  DG._camLX = lx + (tx - lx) * k; DG._camLY = ly + (ty - ly) * k;
  dgCam();
}
