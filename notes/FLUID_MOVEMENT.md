# Fluid movement: study and plan (Chat B, 25 Dec 2026)

The owner asked for a study of fluid movement and to bring it into the game. Chat A's motion.js (v0.59) already covers
battle animation (wind-up, squash and stretch, trails, hit-stop). This note covers walking: on the map and in dungeons.

## What the game did before
- Map (world.js joyMake): speed followed the stick at once, with no dead zone, so walking started and stopped in one frame
  and a resting thumb made the hero creep. The camera is locked to the hero every frame (that part was already smooth).
- Dungeon (dungeon.js dgTick): the same instant start and stop; walls already let you slide along them (each axis is
  tested on its own), but walking into the very edge of a corner stopped you dead. The camera was locked to the centre.

## What good games do (sources below)
1. Acceleration and deceleration: speed eases toward the stick. High values keep it responsive; a slightly faster stop
   than start reads as precise. Too low feels like ice.
2. A round (radial) dead zone, rescaled so movement starts from zero at its edge, plus a soft response curve; 10–15% of
   the radius suits a virtual joystick.
3. Frame-rate independent smoothing: value += (target − value) · (1 − e^(−rate·dt)), not a fixed lerp factor per frame.
4. Corner correction: when a small part of the body catches a corner, nudge the character sideways into the gap.
5. A camera that leads a little in the walking direction and eases back when you stop.

## Done in v0.67 (fluid.js, last script; world.js joystick)
- Stick: 12% round dead zone, curve 1.35 (half tilt = about a third of full speed).
- Weight: 95% of full speed in 0.2 s (accel 16/s), rest in 0.15 s (decel 26/s), turns blend. Same at 30 and 60 fps.
- Map: the hero glides to a stop after you let go; the server is told once it has stopped.
- Dungeon: wraps dgTick (eased vector fed in as DG.stick) and dgCam (camera leads up to 0.9 tiles ahead, eases at 7/s);
  dgSlip nudges you up to 0.36 tiles around corners. Checked in the lab: 3.3 tiles in the first second at walk speed,
  0.09-tile glide, camera lead settles, corner nudges seen, no page errors.

## Next, if the owner wants more
- Walk cycle speed tied to real speed (slower steps at a slow walk), and facing that does not flicker on diagonals
  (needs the srw walk timer; dungeon.js sets the facing itself).
- Dash: ease into and out of the faster speed, with dust puffs at the start.
- Recruits that follow on the map: a spring on each follower instead of fixed trail steps.
- Real-time dungeon battles (rtbattle.js, Chat A's): the same easing for fighters' steps.

Sources: Game Developer, "Doing thumbstick dead zones right" and "Improved Lerp Smoothing"; abratabia.com,
"Building a Virtual Joystick"; GDevelop top-down movement and corner sliding docs; Game Developer, "Analyzing core
character movement in 3D".
