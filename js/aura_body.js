'use strict';
/* Aurafall — what makes an aura read as an aura on the body, for every aura at once:
   - the mantle: a living envelope of light (or smoke, frost, static...) rising off the body,
     anchored to the body's own footprint so it turns with you, and streaming back when you move;
   - the bearing: how you hold yourself while you wear it — hovering, arms spread, sat in the
     air, slumped, conducting — and gliding instead of walking when you float.
   Every aura picks a pose and a mantle style below; the hand-built signatures draw on top. */
(function () {
  const A = window.A, R = A.R, TAU = A.TAU, FX = A.FX, K = FX.K;
  const S = R.S, C = R.C, BY = (y, z) => y * S - z * C;
  const sn = Math.sin, cs = Math.cos;
  const lerp = (a, b, k) => a + (b - a) * k;
  const fr = (x) => x - Math.floor(x);
  const hash = (i, k) => fr(sn(i * 127.1 + k * 311.7) * 43758.5453);

  // =====================================================================
  // POSES — each returns [idle, moving]; the two are mixed by how fast you move.
  // Fields (see character.js): dz, lean, roll, spin, bob, look, headYaw,
  // legL/legR, legLside/legRside, legLturn/legRturn, armL/armR, armLside/armRside
  // =====================================================================
  const up = (x) => Math.max(0, x);
  const LIMBS = ['legL', 'legR', 'armL', 'armR'], STEP = { legL: 'stepLL', legR: 'stepLR', armL: 'stepAL', armR: 'stepAR' };
  const sym = (p, k, v) => { p[k + 'L'] = v; p[k + 'R'] = -v; return p; };
  const POSES = {
    // grounded: you still walk, you just carry yourself differently
    stance: (t) => [{ armLside: 0.2 + 0.03 * sn(t * 1.6), armRside: -0.2 - 0.03 * sn(t * 1.6) }, { armLside: 0.14, armRside: -0.14 }],
    power: (t) => [
      { armLside: 0.5 + 0.02 * sn(t * 31), armRside: -0.5 - 0.02 * sn(t * 29), armL: 0.12, armR: 0.12, legLside: 0.15, legRside: -0.15, lean: 0.07, look: -0.08, dz: 0.01 * sn(t * 37) },
      { armLside: 0.2, armRside: -0.2, armL: -0.35, armR: -0.35, legLside: 0, legRside: 0, lean: 0.12, look: 0, dz: 0 },
    ],
    regal: (t, w, m) => [
      { lean: -0.05, look: 0.1, armL: -0.3, armR: -0.3, armLside: 0.1, armRside: -0.1 },
      { lean: -0.03, look: 0.06, armL: -0.3 - sn(w) * 0.2, armR: -0.3 + sn(w) * 0.2, armLside: 0.1, armRside: -0.1 },
    ],
    drift: (t) => [
      { dz: 0.3 + 0.07 * sn(t * 1.4), bob: 0.3, roll: 0.05 * sn(t * 0.8), armLside: 0.17, armRside: -0.17 },
      { dz: 0.3, bob: 0.3, roll: 0, armLside: 0.12, armRside: -0.12 },
    ],
    // floating: idle in the air; moving, you lean into it and trail your legs
    hover: (t) => [
      { dz: 0.62 + 0.1 * sn(t * 1.5), bob: 0, lean: 0, look: 0.04, legL: 0.1 + 0.05 * sn(t * 1.1), legR: -0.04 + 0.05 * sn(t * 1.1 + 1.3), legLside: 0.05, legRside: -0.05, armL: 0.1, armR: 0.1, armLside: 0.22 + 0.04 * sn(t * 1.5), armRside: -0.22 - 0.04 * sn(t * 1.5) },
      { dz: 0.72, bob: 0, lean: 0.32, look: 0.26, legL: -0.45, legR: -0.3, legLside: 0.04, legRside: -0.04, armL: -0.5, armR: -0.5, armLside: 0.3, armRside: -0.3 },
    ],
    ascend: (t) => [
      { dz: 1.25 + 0.14 * sn(t * 1.2), bob: 0, lean: -0.02, look: 0.3, legL: -0.05, legR: -0.13, legLside: 0.02, legRside: -0.02, armL: 0.15 + 0.05 * sn(t), armR: 0.15 + 0.05 * sn(t), armLside: 1.22 + 0.07 * sn(t * 1.2), armRside: -1.22 - 0.07 * sn(t * 1.2) },
      { dz: 1.3, bob: 0, lean: 0.36, look: 0.32, legL: -0.42, legR: -0.3, legLside: 0.03, legRside: -0.03, armL: -0.4, armR: -0.4, armLside: 0.95, armRside: -0.95 },
    ],
    // not born yet: curled up and floating while the egg is shut; unfurling, arms opening, when it opens
    unborn: (t) => [
      { dz: 2.1 + 0.15 * sn(t * 0.9), bob: 0, lean: -0.08, look: 0.34, roll: 0.04 * sn(t * 0.45), legL: 0.22 + 0.06 * sn(t * 0.9), legR: 0.05 + 0.06 * sn(t * 0.9 + 1), legLside: 0.12, legRside: -0.12, armL: 0.5 + 0.08 * sn(t * 0.9), armR: 0.5 + 0.08 * sn(t * 0.9), armLside: 0.95 + 0.1 * sn(t * 0.9), armRside: -0.95 - 0.1 * sn(t * 0.9) },
      { dz: 1.9, bob: 0, lean: 0.42, look: -0.55, roll: 0, legL: 1.05, legR: 0.9, legLside: 0.05, legRside: -0.05, armL: 0.95, armR: 0.95, armLside: -0.32, armRside: 0.32 },
    ],
    slump: (t) => [
      { dz: 1.0 + 0.1 * sn(t * 1.1), bob: 0, lean: 0.28, look: -0.5, roll: 0.05 * sn(t * 0.7), legL: 0.18 + 0.1 * sn(t * 0.9), legR: 0.05 + 0.1 * sn(t * 0.9 + 1.2), legLside: 0.06, legRside: -0.06, armL: 0.35, armR: 0.3, armLside: 0.12, armRside: -0.1 },
      { dz: 1.0, bob: 0, lean: 0.5, look: -0.2, roll: 0, legL: -0.2, legR: -0.35, legLside: 0.04, legRside: -0.04, armL: -0.15, armR: -0.15, armLside: 0.18, armRside: -0.18 },
    ],
    lotus: (t) => [
      { dz: 0.85 + 0.1 * sn(t * 1.2), bob: 0, lean: -0.04, look: -0.04, legL: 1.42, legR: 1.42, legLturn: 0.52, legRturn: -0.52, armL: 0.85, armR: 0.85, armLside: 0.34, armRside: -0.34 },
      { dz: 0.95, bob: 0, lean: 0.16, look: 0.12, legL: 1.3, legR: 1.3, legLturn: 0.45, legRturn: -0.45, armL: 0.75, armR: 0.75, armLside: 0.3, armRside: -0.3 },
    ],
    reach: (t) => [
      { dz: 0.9 + 0.1 * sn(t * 1.3), bob: 0, lean: -0.03, look: 0.45, legL: -0.1, legR: 0.12, legLside: 0.03, legRside: -0.03, armL: 0.12, armR: 2.95 + 0.05 * sn(t * 2), armLside: 0.32, armRside: -0.12 },
      { dz: 0.95, bob: 0, lean: 0.32, look: 0.36, legL: -0.45, legR: -0.3, legLside: 0.03, legRside: -0.03, armL: -0.45, armR: 2.55, armLside: 0.3, armRside: -0.12 },
    ],
    cast: (t) => [
      { dz: 0.55 + 0.08 * sn(t * 1.6), bob: 0, lean: 0.05, look: -0.05, legL: 0.05, legR: -0.1, legLside: 0.04, legRside: -0.04, armL: 1.35 + 0.09 * sn(t * 2.2), armR: 1.35 + 0.09 * sn(t * 2.2 + 0.8), armLside: 0.26, armRside: -0.26 },
      { dz: 0.62, bob: 0, lean: 0.28, look: 0.15, legL: -0.45, legR: -0.3, legLside: 0.03, legRside: -0.03, armL: 1.15, armR: 1.15, armLside: 0.2, armRside: -0.2 },
    ],
    conduct: (t) => [
      { dz: 0.45 + 0.06 * sn(t * 1.2), bob: 0, look: 0.1, headYaw: 0.2 * sn(t * 1.2), legL: 0.02, legR: -0.08, armL: 1.25 + 0.45 * sn(t * 2.4), armR: 1.25 + 0.45 * sn(t * 2.4 + Math.PI), armLside: 0.35 + 0.15 * sn(t * 1.2), armRside: -0.35 + 0.15 * sn(t * 1.2), lean: 0 },
      { dz: 0.5, bob: 0, look: 0.15, headYaw: 0, legL: -0.4, legR: -0.28, armL: 1.0 + 0.3 * sn(t * 3), armR: 1.0 - 0.3 * sn(t * 3), armLside: 0.3, armRside: -0.3, lean: 0.24 },
    ],
    sleep: (t) => [
      { dz: 1.15 + 0.12 * sn(t * 1.0), bob: 0, lean: -1.42, look: -0.2, roll: 0.07 * sn(t * 0.6), legL: 0.05, legR: -0.1, legLside: 0.04, legRside: -0.04, armL: 0.25, armR: 0.1, armLside: 0.28, armRside: -0.4 },
      { dz: 1.2, bob: 0, lean: -0.95, look: 0.1, roll: 0, legL: -0.1, legR: -0.25, legLside: 0.04, legRside: -0.04, armL: 0.1, armR: 0.1, armLside: 0.35, armRside: -0.35 },
    ],
    spin: (t) => [
      { dz: 0.6 + 0.08 * sn(t * 2), bob: 0, look: 0.15, lean: 0, legL: 0.1, legR: -0.25, legLside: 0.04, legRside: -0.04, armL: 0.1, armR: 0.1, armLside: 1.3, armRside: -1.3 },
      { dz: 0.62, bob: 0, look: 0.25, lean: 0.3, legL: -0.45, legR: -0.3, legLside: 0.03, legRside: -0.03, armL: -0.4, armR: -0.4, armLside: 0.8, armRside: -0.8 },
    ],
    charge: (t) => [
      { dz: 0.85 + 0.06 * sn(t * 1.4) + 0.012 * sn(t * 37), bob: 0, lean: 0.14, look: -0.12, legL: -0.55, legR: -0.3, legLside: 0.08, legRside: -0.08, armL: 0.1, armR: 0.1, armLside: 0.5 + 0.02 * sn(t * 33), armRside: -0.5 - 0.02 * sn(t * 29) },
      { dz: 0.9, bob: 0, lean: 0.42, look: 0.25, legL: -0.6, legR: -0.4, legLside: 0.04, legRside: -0.04, armL: -0.6, armR: -0.6, armLside: 0.35, armRside: -0.35 },
    ],
    menace: (t) => [
      { dz: 1.05 + 0.1 * sn(t * 0.9), bob: 0, lean: 0.12, look: -0.25, legL: 0.05, legR: -0.05, legLside: 0.03, legRside: -0.03, armL: 0.05, armR: 0.05, armLside: 0.62 + 0.05 * sn(t * 0.9), armRside: -0.62 - 0.05 * sn(t * 0.9) },
      { dz: 1.05, bob: 0, lean: 0.36, look: 0, legL: -0.4, legR: -0.3, legLside: 0.03, legRside: -0.03, armL: -0.4, armR: -0.4, armLside: 0.45, armRside: -0.45 },
    ],
    angel: (t) => [
      { dz: 1.0 + 0.14 * sn(t * 1.2), bob: 0, lean: 0, look: 0.18, legL: -0.28, legR: 0.06, legLside: 0.03, legRside: -0.03, armL: 0.3, armR: 0.3, armLside: 0.48 + 0.05 * sn(t * 1.2), armRside: -0.48 - 0.05 * sn(t * 1.2) },
      { dz: 1.05, bob: 0, lean: 0.3, look: 0.25, legL: -0.5, legR: -0.35, legLside: 0.03, legRside: -0.03, armL: -0.3, armR: -0.3, armLside: 0.55, armRside: -0.55 },
    ],
    // a fighter's guard, hanging in the air: left fist up, right drawn back, weight on the back foot
    impact: (t) => [
      { dz: 0.7 + 0.12 * sn(t * 1.3), bob: 0, lean: 0.06, look: -0.04, roll: 0.03 * sn(t * 0.65), legL: 0.28, legR: -0.22, legLside: 0.16, legRside: -0.14, armL: 0.85 + 0.05 * sn(t * 1.3), armR: 0.35 + 0.05 * sn(t * 1.3 + 1), armLside: 0.12, armRside: -0.28 },
      { dz: 0.75, bob: 0, lean: 0.38, look: 0.1, roll: 0, legL: -0.45, legR: -0.2, legLside: 0.05, legRside: -0.05, armL: -0.65, armR: -0.65, armLside: 0.2, armRside: -0.2 },
    ],
    // knelt where you fell (R6 has no knees: one leg forward, one back), head bowed, a hand on the knee
    // fallen to your knees (R6 has none: both legs lie back along the ground like shins), head bowed,
    // arms hanging
    fallen: (t) => [
      { dz: -1.25 + 0.03 * sn(t * 1.1), bob: 0, lean: 0.22, look: -0.6 + 0.04 * sn(t * 1.1), roll: 0, legL: -1.03, legR: -1.03, legLside: 0.12, legRside: -0.12, armL: 0.08, armR: 0.08, armLside: 0.16 + 0.03 * sn(t * 1.1), armRside: -0.16 - 0.03 * sn(t * 1.1) },
      { dz: 1.25 + 0.12 * sn(t * 5.2), bob: 0, lean: 0.5, look: 0.4, roll: 0.08 * sn(t * 2.6), legL: -0.55, legR: -0.3, legLside: 0.04, legRside: -0.04, armL: -0.85, armR: -0.85, armLside: 0.32, armRside: -0.32 },
    ],
    // walking out ahead of your stars: chin up, hands back, gliding a little off the ground
    sovereign: (t) => [
      { dz: 0.3 + 0.05 * sn(t * 1.2), bob: 0, lean: -0.04, look: 0.14, legL: 0.05, legR: -0.05, armL: -0.15, armR: -0.15, armLside: 0.22, armRside: -0.22, headYaw: 0.2 * sn(t * 0.4) },
      { dz: 0.4, bob: 0, lean: 0.1, look: 0.1, legL: -0.18, legR: -0.12, legLside: 0.02, legRside: -0.02, armL: -0.45, armR: -0.45, armLside: 0.26, armRside: -0.26 },
    ],
    tilt: (t) => [
      { dz: 0.85 + 0.1 * sn(t * 1.1), bob: 0, roll: 0.22 + 0.06 * sn(t * 0.6), lean: 0.1, look: -0.1, legL: -0.2, legR: 0.15, legLside: 0.05, legRside: -0.02, armL: 0.2, armR: -0.1, armLside: 0.5, armRside: -0.2 },
      { dz: 0.9, bob: 0, roll: 0.1, lean: 0.36, look: 0.2, legL: -0.5, legR: -0.3, legLside: 0.04, legRside: -0.02, armL: -0.4, armR: -0.4, armLside: 0.4, armRside: -0.25 },
    ],
    mourn: (t) => [
      { dz: 0.75 + 0.07 * sn(t * 0.8), bob: 0, lean: 0.18, look: -0.55, legL: 0.02, legR: -0.02, armL: 0.6, armR: 0.6, armLside: -0.1, armRside: 0.1 },
      { dz: 0.8, bob: 0, lean: 0.32, look: -0.3, legL: -0.35, legR: -0.25, armL: 0.3, armR: 0.3, armLside: 0.05, armRside: -0.05 },
    ],
    sovereign: (t) => [
      { dz: 0.7 + 0.08 * sn(t * 1.1), bob: 0, lean: -0.05, look: 0.12, legL: 0.02, legR: 0.02, legLside: 0.02, legRside: -0.02, armL: -0.3, armR: -0.3, armLside: 0.16, armRside: -0.16 },
      { dz: 0.75, bob: 0, lean: 0.22, look: 0.25, legL: -0.35, legR: -0.25, legLside: 0.02, legRside: -0.02, armL: -0.45, armR: -0.45, armLside: 0.2, armRside: -0.2 },
    ],
    // the eye of a storm: high up, arms raised in a V, legs trailing, turning slowly on the spot
    vortex: (t) => [
      { dz: 1.55 + 0.16 * sn(t * 1.3), bob: 0, lean: -0.04, look: 0.38 + 0.05 * sn(t * 0.9), legL: 0.12 + 0.06 * sn(t * 1.3), legR: -0.08 + 0.06 * sn(t * 1.3 + 1), legLside: 0.06, legRside: -0.06, armL: 0.25, armR: 0.25, armLside: 2.25 + 0.08 * sn(t * 1.3), armRside: -2.25 - 0.08 * sn(t * 1.3) },
      { dz: 1.6, bob: 0, lean: 0.34, look: 0.3, legL: -0.45, legR: -0.3, legLside: 0.04, legRside: -0.04, armL: -0.3, armR: -0.3, armLside: 1.6, armRside: -1.6 },
    ],
    // the maker: floating, one hand raised with something newborn over the palm, the other open and low,
    // looking up at what you hold
    creator: (t) => [
      { dz: 1.05 + 0.12 * sn(t * 1.1), bob: 0, lean: -0.05, look: 0.32, headYaw: -0.3, legL: 0.22 + 0.05 * sn(t * 1.1), legR: -0.12, legLside: 0.05, legRside: -0.03, armL: 0.3, armR: 2.0 + 0.05 * sn(t * 1.4), armLside: 0.62 + 0.05 * sn(t * 1.1), armRside: -0.42 },
      { dz: 1.1, bob: 0, lean: 0.3, look: 0.3, headYaw: -0.15, legL: -0.45, legR: -0.3, legLside: 0.04, legRside: -0.04, armL: -0.4, armR: 1.6, armLside: 0.5, armRside: -0.35 },
    ],
    // risen out of the ink: a little off the ground, head bowed, arms hanging open from the sides
    hollow: (t) => [
      { dz: 0.35 + 0.06 * sn(t * 0.9), bob: 0, lean: 0.1, look: -0.62 + 0.04 * sn(t * 0.9), roll: 0.03 * sn(t * 0.5), legL: 0.04, legR: -0.04, legLside: 0.07, legRside: -0.07, armL: 0.22, armR: 0.22, armLside: 0.44 + 0.04 * sn(t * 0.9), armRside: -0.44 - 0.04 * sn(t * 0.9) },
      { dz: 0.45, bob: 0, lean: 0.36, look: -0.35, roll: 0, legL: -0.3, legR: -0.2, legLside: 0.05, legRside: -0.05, armL: -0.35, armR: -0.35, armLside: 0.32, armRside: -0.32 },
    ],
    // under the first tree: face lifted to the light, arms open and low, palms out; you still walk
    bless: (t) => [
      { lean: -0.06, look: 0.3 + 0.04 * sn(t * 0.55), armL: 0.5 + 0.06 * sn(t * 1.1), armR: 0.5 + 0.06 * sn(t * 1.1 + 0.6), armLside: 0.72 + 0.04 * sn(t * 1.1), armRside: -0.72 - 0.04 * sn(t * 1.1 + 0.6) },
      { lean: 0.12, look: 0.12, armL: 0.05, armR: 0.05, armLside: 0.38, armRside: -0.38 },
    ],
    // the core of a star: floating curled a little in the fire, head bowed, arms loose
    core: (t) => [
      { dz: 1.0 + 0.1 * sn(t * 1.1), bob: 0, lean: 0.08, look: -0.38, roll: 0.04 * sn(t * 0.6), legL: 0.35 + 0.05 * sn(t * 1.1), legR: 0.12 + 0.05 * sn(t * 1.1 + 1), legLside: 0.06, legRside: -0.06, armL: 0.35, armR: 0.3, armLside: 0.5 + 0.05 * sn(t * 1.1), armRside: -0.5 - 0.05 * sn(t * 1.1) },
      { dz: 1.05, bob: 0, lean: 0.45, look: 0.2, roll: 0, legL: -0.5, legR: -0.35, legLside: 0.04, legRside: -0.04, armL: -0.6, armR: -0.6, armLside: 0.35, armRside: -0.35 },
    ],
    // seen by too much: floating, head bowed and tipped, the left hand over your face, the right
    // arm hanging open at your side
    seer: (t) => [
      { dz: 0.6 + 0.08 * sn(t * 1.0), bob: 0, lean: 0.06, look: -0.22, roll: -0.12 + 0.04 * sn(t * 0.6), legL: 0.06, legR: -0.12 + 0.04 * sn(t * 1.0), legLside: 0.04, legRside: -0.06, armL: 2.35 + 0.04 * sn(t * 1.3), armR: 0.3, armLside: 0.92, armRside: -0.62 - 0.05 * sn(t * 1.0) },
      { dz: 0.65, bob: 0, lean: 0.32, look: 0.05, roll: -0.05, legL: -0.45, legR: -0.3, legLside: 0.03, legRside: -0.03, armL: 2.15, armR: -0.4, armLside: 0.85, armRside: -0.38 },
    ],
    // basking in the sun behind you: floating, arms spread wide and a little raised, palms up,
    // face lifted to the sky
    sunward: (t) => [
      { dz: 0.95 + 0.12 * sn(t * 1.1), bob: 0, lean: -0.1, look: 0.4 + 0.04 * sn(t * 0.7), legL: 0.04, legR: -0.14, legLside: 0.04, legRside: -0.04, armL: 0.28 + 0.05 * sn(t * 1.1), armR: 0.28 + 0.05 * sn(t * 1.1 + 0.5), armLside: 1.62 + 0.06 * sn(t * 1.1), armRside: -1.62 - 0.06 * sn(t * 1.1 + 0.5) },
      { dz: 1.0, bob: 0, lean: 0.3, look: 0.3, legL: -0.45, legR: -0.3, legLside: 0.03, legRside: -0.03, armL: -0.3, armR: -0.3, armLside: 1.25, armRside: -1.25 },
    ],
    // the choirmaster: you stand and walk; the right hand beats out four in a bar, the left holds
    // the choir, the head follows the beat
    maestro: (t) => {
      const b = (t * 1.5) % 4, k = Math.floor(b), u = b - k, e = u * u * (3 - 2 * u);
      const B = [[0.85, -0.12], [1.2, 0.28], [1.25, -0.7], [1.9, -0.3]], p0 = B[k], p1 = B[(k + 1) % 4];
      const ar = p0[0] + (p1[0] - p0[0]) * e, as = p0[1] + (p1[1] - p0[1]) * e, hit = k === 0 ? (1 - u) * (1 - u) : 0;
      return [
        { lean: -0.04 + 0.05 * hit, look: 0.16 + 0.04 * sn(t * 0.75), headYaw: -0.35 * as, armR: ar, armRside: as, armL: 1.6 + 0.12 * sn(t * 0.75), armLside: 0.42 },
        { lean: 0.12, look: 0.1, headYaw: 0, armR: 0.6 + 0.3 * ar, armRside: -0.2, armL: 0.9, armLside: 0.3 },
      ];
    },
    // looking up into an eclipse: head back, the right hand held flat over your eyes; you still walk
    visor: (t) => [
      { lean: -0.08, look: 0.5 + 0.03 * sn(t * 0.6), headYaw: 0.1 * sn(t * 0.3), armR: 2.55, armRside: -0.75, armL: -0.12 + 0.03 * sn(t * 1.1), armLside: 0.2 },
      { lean: 0.08, look: 0.32, headYaw: 0, armR: 2.45, armRside: -0.7, armL: -0.3, armLside: 0.16 },
    ],
    // upside down, hanging in the air with your feet to the sky
    // Prism Sovereign: one hand held out to the light, the other behind your back, chin up
    prism: (t) => [
      { dz: 0.5 + 0.06 * sn(t * 1.1), bob: 0, lean: -0.06, look: 0.22, headYaw: 0.15 * sn(t * 0.5), legL: 0.12, legR: -0.06, legLside: 0.03, legRside: -0.05, armR: 0.55, armRside: -1.3 + 0.05 * sn(t * 0.9), armL: -0.4, armLside: -0.28 },
      { dz: 0.55, bob: 0, lean: 0.2, look: 0.1, legL: -0.3, legR: -0.2, legLside: 0.02, legRside: -0.02, armR: -0.1, armRside: -0.9, armL: -0.5, armLside: -0.25 },
    ],
    // Requiem: hands clasped in front of you, head bowed, hanging still in the air
    vigil: (t) => [
      { dz: 0.7 + 0.06 * sn(t * 0.8), bob: 0, lean: 0.1, look: -0.55, roll: 0.03 * sn(t * 0.5), legL: -0.08, legR: -0.16, legLside: 0.02, legRside: -0.02, armL: 0.62, armR: 0.62, armLside: -1.1, armRside: 1.1 },
      { dz: 0.75, bob: 0, lean: 0.3, look: -0.3, roll: 0, legL: -0.35, legR: -0.25, legLside: 0.02, legRside: -0.02, armL: 0.5, armR: 0.5, armLside: -1.0, armRside: 1.0 },
    ],
    // Daydream: asleep on your back on the cloud, one hand under your head, one on your middle
    dream: (t) => [
      { dz: 0.35 + 0.04 * sn(t * 1.1), bob: 0, roll: 1.5708, lean: -1.45, look: 0.12, legL: 0.1, legR: -0.05, legLside: -0.06, legRside: 0.03, armL: 2.85, armLside: 0.55, armR: 0.65, armRside: 0.5 },
      { dz: 0.4, bob: 0, roll: 1.5708, lean: -1.42, look: 0.12, legL: 0.1, legR: -0.05, legLside: -0.06, legRside: 0.03, armL: 2.85, armLside: 0.55, armR: 0.65, armRside: 0.5 },
    ],
    // Singularity: curled up tight in the air, folded over your knees, arms wrapped in
    crush: (t) => [
      { dz: 1.5 + 0.08 * sn(t * 1.3), bob: 0, lean: 0.62, look: -0.6, roll: 0.06 * sn(t * 0.7), legL: 1.45, legR: 1.32, legLside: 0.05, legRside: -0.05, armL: 0.62, armR: 0.62, armLside: -1.15, armRside: 1.15 },
      { dz: 1.5, bob: 0, lean: 0.72, look: -0.6, roll: 0, legL: 1.45, legR: 1.32, legLside: 0.05, legRside: -0.05, armL: 0.62, armR: 0.62, armLside: -1.15, armRside: 1.15 },
    ],
    // Midnight Sovereign: a hand held up to the moon over your left shoulder, the other on your heart
    moonward: (t) => [
      { dz: 0.35 + 0.05 * sn(t * 0.9), bob: 0, lean: -0.1, look: 0.42, headYaw: 0.32, roll: -0.05, legL: 0.06, legR: -0.12, legLside: 0.04, legRside: -0.03, armL: 2.78 + 0.05 * sn(t * 1.1), armLside: -0.42, armR: 0.95, armRside: 0.95 },
      { dz: 0.4, bob: 0, lean: 0.18, look: 0.3, headYaw: 0.15, roll: 0, legL: -0.35, legR: -0.25, legLside: 0.02, legRside: -0.02, armL: 2.5, armLside: -0.4, armR: 0.7, armRside: 0.7 },
    ],
    // Mirage: leaning forward, the left hand shading your eyes as you look for water; you still walk
    heatgaze: (t) => [
      { lean: 0.16, look: 0.04 + 0.03 * sn(t * 0.7), headYaw: 0.3 * sn(t * 0.35), roll: 0.04, armL: 2.5, armLside: 0.78, armR: 0.3 + 0.03 * sn(t * 1.2), armRside: -0.62 },
      { lean: 0.2, look: 0.1, headYaw: 0, roll: 0, armL: 2.4, armLside: 0.72, armR: -0.2, armRside: -0.3 },
    ],
    // Dragonsoul: feet planted wide, the left fist held high, the right one clenched at your side
    dragonfist: (t) => [
      { lean: -0.06, look: 0.3 + 0.03 * sn(t * 0.8), headYaw: -0.12, legLside: 0.2, legRside: -0.2, armL: 2.92 + 0.08 * Math.max(0, sn(t * 1.6)), armLside: -0.12, armR: 0.18, armRside: -0.34 },
      { lean: 0.12, look: 0.15, headYaw: 0, legLside: 0, legRside: 0, armL: 2.7, armLside: -0.1, armR: -0.3, armRside: -0.25 },
    ],
    // Winter's Crown: the heir of the long winter, chin up, arms held a little out, palms down,
    // standing just off the frost
    frostheir: (t) => [
      { dz: 0.22 + 0.05 * sn(t * 0.9), bob: 0, lean: -0.06, look: 0.2 + 0.03 * sn(t * 0.45), headYaw: 0.18 * sn(t * 0.3), legL: 0.04, legR: -0.04, legLside: 0.05, legRside: -0.05, armL: 0.12, armR: 0.12, armLside: 0.42 + 0.03 * sn(t * 0.9), armRside: -0.42 - 0.03 * sn(t * 0.9) },
      { dz: 0.3, bob: 0, lean: 0.14, look: 0.12, headYaw: 0, legL: -0.25, legR: -0.15, legLside: 0.03, legRside: -0.03, armL: -0.3, armR: -0.3, armLside: 0.38, armRside: -0.38 },
    ],
    // Borealis: floating in the lights, head tipped back, arms spread low and a little behind,
    // swaying as if under water
    aurora: (t) => [
      { dz: 0.95 + 0.12 * sn(t * 0.8), bob: 0, lean: -0.1, look: 0.48 + 0.04 * sn(t * 0.55), roll: 0.06 * sn(t * 0.5), headYaw: 0.1 * sn(t * 0.35), legL: 0.18 + 0.06 * sn(t * 0.8), legR: -0.1 + 0.06 * sn(t * 0.8 + 1.1), legLside: 0.05, legRside: -0.05, armL: -0.25 + 0.06 * sn(t * 0.8), armR: -0.25 + 0.06 * sn(t * 0.8 + 0.7), armLside: 0.72 + 0.06 * sn(t * 0.8), armRside: -0.72 - 0.06 * sn(t * 0.8 + 0.7) },
      { dz: 1.0, bob: 0, lean: 0.3, look: 0.25, roll: 0, headYaw: 0, legL: -0.45, legR: -0.3, legLside: 0.04, legRside: -0.04, armL: -0.7, armR: -0.7, armLside: 0.55, armRside: -0.55 },
    ],
    // Thunderhead: the right arm held up into the cloud like a lightning rod, the left braced
    // across your chest, feet apart; the raised arm trembles with the charge
    rod: (t) => [
      { lean: 0.05, look: 0.32 + 0.03 * sn(t * 0.7), headYaw: -0.15, legLside: 0.18, legRside: -0.18, armR: 2.95 + 0.03 * sn(t * 1.3), armRside: -0.3 - 0.015 * sn(t * 31), armL: 0.9, armLside: -0.85 + 0.03 * sn(t * 1.3) },
      { lean: 0.15, look: 0.2, headYaw: 0, legLside: 0, legRside: 0, armR: 2.8, armRside: -0.3, armL: 0.5, armLside: -0.4 },
    ],
    // Celestine: hanging in the air with your chest lifted and your arms swept back like wings
    dawn: (t) => [
      { dz: 1.0 + 0.12 * sn(t * 1.15), bob: 0, lean: -0.12, look: 0.3 + 0.03 * sn(t * 0.6), legL: -0.12, legR: 0.1 + 0.04 * sn(t * 1.15), legLside: 0.02, legRside: -0.02, armL: -0.55 + 0.05 * sn(t * 1.15), armR: -0.55 + 0.05 * sn(t * 1.15), armLside: 0.42, armRside: -0.42 },
      { dz: 1.05, bob: 0, lean: 0.32, look: 0.25, legL: -0.5, legR: -0.35, legLside: 0.03, legRside: -0.03, armL: -0.8, armR: -0.8, armLside: 0.35, armRside: -0.35 },
    ],
    // Hollow King: hung inside the armour like a puppet, chin down, first one hand and then the
    // other drawn up by its strings
    marionette: (t) => [
      { dz: 0.55 + 0.08 * sn(t * 0.9), bob: 0, lean: 0.06, look: -0.42 + 0.05 * sn(t * 0.6), roll: 0.05 * sn(t * 0.45), headYaw: 0.12 * sn(t * 0.45), legL: 0.05 + 0.06 * sn(t * 0.9), legR: -0.08 - 0.05 * sn(t * 0.9), legLside: 0.02, legRside: -0.02, armL: 0.72 + 0.22 * sn(t * 0.9), armLside: 0.55, armR: 0.3 - 0.16 * sn(t * 0.9), armRside: -0.3 },
      { dz: 0.6, bob: 0, lean: 0.24, look: -0.15, roll: 0, headYaw: 0, legL: -0.3, legR: -0.18, legLside: 0.02, legRside: -0.02, armL: 0.4, armLside: 0.5, armR: -0.2, armRside: -0.35 },
    ],
    // Verdant Monarch: receiving the forest: one arm laid across your chest, the other held out low
    courtly: (t) => [
      { lean: 0.02 + 0.03 * sn(t * 0.7), look: 0.24, headYaw: 0.16 * sn(t * 0.4), roll: 0.02 * sn(t * 0.7), legL: 0.12, legR: -0.1, legLside: 0.03, legRside: -0.05, armR: 0.98 + 0.03 * sn(t * 1.1), armRside: 0.88, armL: 0.16, armLside: 1.12 + 0.07 * sn(t * 0.9) },
      { lean: 0.12, look: 0.16, headYaw: 0, roll: 0, legLside: 0, legRside: 0, armR: 0.7, armRside: 0.6, armL: -0.3, armLside: 0.75 },
    ],
    // Errorborn: picked up by the collar, everything hanging, swinging a little
    dangled: (t) => [
      { dz: 1.5 + 0.14 * sn(t * 1.5), bob: 0, lean: 0.3 + 0.05 * sn(t * 1.5), look: -0.3, roll: 0.17 * sn(t * 1.15), headYaw: 0.14 * sn(t * 0.8), legL: 0.05 + 0.2 * sn(t * 1.5 + 0.8), legR: 0.02 + 0.2 * sn(t * 1.5 + 2.2), legLside: 0.05, legRside: -0.05, armL: 0.38 + 0.12 * sn(t * 1.5), armR: 0.38 + 0.12 * sn(t * 1.5 + 0.6), armLside: 0.24, armRside: -0.24 },
      { dz: 1.55, bob: 0, lean: 0.42, look: -0.1, roll: 0.1 * sn(t * 3), headYaw: 0, legL: -0.6, legR: -0.5, legLside: 0.05, legRside: -0.05, armL: -0.5, armR: -0.5, armLside: 0.26, armRside: -0.26 },
    ],
    // Chronos: looking at your watch, one hand behind your back, one foot tapping
    punctual: (t) => [
      { lean: 0.03, look: -0.3 + 0.04 * sn(t * 0.7), headYaw: 0.24, roll: 0, legL: 0.03, legR: 0.13 * Math.max(0, sn(t * 4.33)), legLside: 0.05, legRside: -0.08, armL: 1.5 + 0.03 * sn(t * 1.2), armLside: -0.5, armR: -0.42, armRside: 0.26 },
      { lean: 0.14, look: -0.12, headYaw: 0.15, roll: 0, legLside: 0, legRside: 0, armL: 1.35, armLside: -0.45, armR: -0.4, armRside: 0.15 },
    ],
    // Eclipse Warden: on guard: feet wide, the shield arm forward, the other holding the glaive upright
    guard: (t) => [
      { lean: 0.05, look: 0.05 + 0.03 * sn(t * 0.6), headYaw: 0.14 * sn(t * 0.35), legL: 0.2, legR: -0.16, legLside: 0.16, legRside: -0.16, armL: 1.12 + 0.03 * sn(t * 1.1), armLside: 0.42, armR: 0.78, armRside: -0.62 },
      { lean: 0.16, look: 0.05, headYaw: 0, legLside: 0, legRside: 0, armL: 1.2, armLside: 0.35, armR: 0.6, armRside: -0.55 },
    ],
    // Sanguine: hung from the heart by its own veins: chest out, head back, arms drawn wide, and a
    // jolt in all of it at every beat
    heartstrung: (t) => { const b = Math.exp(-Math.pow(((t % 1.2) - 0.1) * 11, 2)) + 0.6 * Math.exp(-Math.pow(((t % 1.2) - 0.36) * 11, 2)); return [
      { dz: 0.7 + 0.07 * sn(t * 0.8) + 0.12 * b, bob: 0, lean: -0.13 - 0.07 * b, look: 0.36 + 0.08 * b, roll: 0.03 * sn(t * 0.6), headYaw: 0.1 * sn(t * 0.45), legL: -0.12 - 0.1 * b, legR: -0.26 - 0.1 * b, legLside: 0.06, legRside: -0.03, armL: 0.24 + 0.06 * b, armLside: 1.02 + 0.1 * b, armR: 0.24 + 0.06 * b, armRside: -1.02 - 0.1 * b },
      { dz: 0.75, bob: 0, lean: 0.2, look: 0.16, roll: 0, headYaw: 0, legL: -0.42, legR: -0.32, legLside: 0.04, legRside: -0.04, armL: -0.35, armLside: 0.7, armR: -0.35, armRside: -0.7 },
    ]; },
    // Tempest: braced against the wind, one hand on a rope, the other arm up before your face
    helmsman: (t) => [
      { lean: 0.13 + 0.03 * sn(t * 1.7), look: 0.08, headYaw: -0.2 + 0.06 * sn(t * 0.8), roll: 0.11 + 0.035 * sn(t * 1.1), legL: 0.3, legR: -0.26, legLside: 0.17, legRside: -0.2, armL: 1.18 + 0.07 * sn(t * 2.3), armLside: -0.3, armR: 2.3 + 0.05 * sn(t * 1.1), armRside: -0.72 },
      { lean: 0.27, look: 0.05, headYaw: -0.1, roll: 0.08, legLside: 0, legRside: 0, armL: 1.3, armLside: -0.25, armR: 1.9, armRside: -0.6 },
    ],
    // Starfallen: you caught it: knees bent, both arms straight up under the weight, giving a little
    // each time it comes down
    caught: (t) => { const p = Math.exp(-Math.pow(((t % 3.4) - 0.25) * 4.5, 2)); return [
      { dz: -0.12 - 0.28 * p, bob: 0, lean: 0.04 - 0.05 * p, look: 0.3 - 0.45 * p, headYaw: 0.05 * sn(t * 0.7), roll: 0.02 * sn(t * 9) * p, legL: 0.42 + 0.2 * p, legR: -0.34 - 0.18 * p, legLside: 0.24 + 0.06 * p, legRside: -0.24 - 0.06 * p, armL: 3.12 - 0.3 * p + 0.012 * sn(t * 23), armLside: 0.12, armR: 3.12 - 0.3 * p + 0.012 * sn(t * 21), armRside: -0.12 },
      { lean: 0.12, look: 0.1, headYaw: 0, roll: 0.03 * sn(t * 5), legLside: 0.06, legRside: -0.06, armL: 3, armLside: 0.12, armR: 3, armRside: -0.12 },
    ]; },
    // Leviathan: up to your knees in it and keeping very still: arms held out over the water, looking down
    wading: (t) => [
      { dz: -0.3 + 0.07 * sn(t * 1.1), bob: 0, lean: 0.09, look: -0.4 + 0.05 * sn(t * 0.9), headYaw: 0.4 * sn(t * 0.42), roll: 0.03 * sn(t * 1.1), legL: 0.06, legR: -0.06, legLside: 0.05, legRside: -0.05, armL: 0.42 + 0.08 * sn(t * 1.1), armLside: 0.86 + 0.08 * sn(t * 1.1 + 1), armR: 0.42 + 0.08 * sn(t * 1.1 + 2), armRside: -0.86 - 0.08 * sn(t * 1.1 + 0.4) },
      { dz: -0.28, bob: 0, lean: 0.2, look: -0.05, headYaw: 0, roll: 0.05 * sn(t * 4), legLside: 0.03, legRside: -0.03, armL: 0.3, armLside: 0.7, armR: 0.3, armRside: -0.7 },
    ],
    // Inferno Regent: taking a bow from the fire: one fist on your hip, the other hand held out over it
    acclaimed: (t) => { const u = t % 5.2, b = Math.min(1, Math.max(0, (u - 1.5) / 0.7)) * (1 - Math.min(1, Math.max(0, (u - 3.1) / 0.35))); return [
      { lean: -0.05 + 0.02 * sn(t * 0.8), look: 0.2 - 0.38 * b, headYaw: 0.22 * sn(t * 0.5) * (1 - b), roll: 0, legL: 0.14, legR: -0.12, legLside: 0.09, legRside: -0.12, armL: -0.42, armLside: 0.62, armR: 1.35 + 0.3 * (1 - b), armRside: -0.62 + 0.4 * b },
      { lean: 0.08, look: 0.18, headYaw: 0, roll: 0, legLside: 0, legRside: 0, armL: -0.35, armLside: 0.5, armR: 1.2, armRside: -0.5 },
    ]; },
    // Starweaver: pulling the thread through: one hand drawn high and back, the other held low and out
    threading: (t) => { const p = sn(t * 1.5); return [
      { lean: -0.05 + 0.03 * p, look: 0.24, headYaw: 0.22 + 0.1 * p, roll: -0.05 - 0.03 * p, legL: 0.22, legR: -0.18, legLside: 0.12, legRside: -0.14, armL: 0.75 - 0.14 * p, armLside: 0.55, armR: 2.42 + 0.26 * p, armRside: -0.5 - 0.1 * p },
      { lean: 0.14, look: 0.14, headYaw: 0.1, roll: -0.04, legLside: 0, legRside: 0, armL: 0.6, armLside: 0.5, armR: 2.3 + 0.15 * p, armRside: -0.5 },
    ]; },
    // Polaris: one arm straight up with the whole thing balanced on the end of it, up on your toes
    pivot: (t) => { const w = Math.max(0, 1 - Math.max(0, (t % 8.2) - 0.2) / 2); return [
      { dz: 0.1 + 0.03 * sn(t * 1.3), bob: 0, lean: -0.03, look: 0.34, headYaw: 0.12 * sn(t * 0.6), roll: 0.035 * sn(t * 1.3) + 0.05 * w * sn(t * 9), legL: 0.05, legR: -0.1, legLside: 0.03, legRside: -0.02, armL: 0.25, armLside: 1 + 0.08 * sn(t * 1.3), armR: 3.1 + 0.03 * sn(t * 1.3), armRside: -0.06 },
      { lean: 0.1, look: 0.16, headYaw: 0, roll: 0.03 * sn(t * 4), legLside: 0, legRside: 0, armL: 0.1, armLside: 0.8, armR: 3.05, armRside: -0.08 },
    ]; },
    // Stardust: stood under it with your hands cupped up and your face to it
    showered: (t) => [
      { lean: -0.12, look: 0.42 + 0.04 * sn(t * 0.8), headYaw: 0.16 * sn(t * 0.5), roll: 0.04 * sn(t * 0.7), legL: 0.12, legR: -0.1, legLside: 0.1, legRside: -0.1, armL: 2.35 + 0.05 * sn(t * 1.1), armLside: -0.12, armR: 2.35 + 0.05 * sn(t * 1.1 + 0.4), armRside: 0.12 },
      { lean: 0.06, look: 0.26, headYaw: 0, roll: 0.03 * sn(t * 4), legLside: 0, legRside: 0, armL: 2.15, armLside: -0.1, armR: 2.15, armRside: 0.1 },
    ],
    // Aether: hung in the middle of it, one knee drawn up, something small held between your hands
    fifth: (t) => [
      { dz: 1.7 + 0.14 * sn(t * 0.9), bob: 0, lean: 0.05, look: -0.2 + 0.05 * sn(t * 0.7), headYaw: 0.08 * sn(t * 0.4), roll: 0.05 * sn(t * 0.6), legL: 0.75 + 0.06 * sn(t * 0.9), legR: -0.22 + 0.05 * sn(t * 0.9 + 1), legLside: 0.05, legRside: -0.05, armL: 1.2 + 0.05 * sn(t * 0.9), armLside: -0.34, armR: 1.32 + 0.05 * sn(t * 0.9 + 0.5), armRside: 0.34 },
      { dz: 1.7, bob: 0, lean: 0.24, look: 0.06, headYaw: 0, roll: 0, legL: -0.2, legR: -0.5, legLside: 0.04, legRside: -0.04, armL: 1.1, armLside: -0.3, armR: 1.1, armRside: 0.3 },
    ],
    // Sandwraith: the same shape as what is behind you: hunched, arms out and down, fingers spread
    spite: (t) => { const u = t % 6.6, s = Math.min(1, Math.max(0, (u - 4.7) / 0.25)) * (1 - Math.min(1, Math.max(0, (u - 5.6) / 0.7))); return [
      { dz: -0.16, bob: 0, lean: 0.3 + 0.1 * s + 0.02 * sn(t * 1.5), look: 0.2 + 0.1 * s, headYaw: 0.14 * sn(t * 0.7), roll: 0.03 * sn(t * 21) * s, legL: 0.42, legR: -0.36, legLside: 0.26, legRside: -0.26, armL: 0.78 + 0.25 * s, armLside: 0.62, armR: 0.78 + 0.25 * s, armRside: -0.62 },
      { dz: -0.1, bob: 0, lean: 0.36, look: 0.22, headYaw: 0, roll: 0, legLside: 0.08, legRside: -0.08, armL: 0.6, armLside: 0.6, armR: 0.6, armRside: -0.6 },
    ]; },
    // Obsidian: stood wide with one palm flung out at it. Stop. And it stopped
    halting: (t) => [
      { dz: -0.06, bob: 0, lean: -0.06 + 0.015 * sn(t * 1.2), look: 0.2, headYaw: 0.34 + 0.05 * sn(t * 0.5), roll: 0.08, legL: 0.3, legR: -0.26, legLside: 0.26, legRside: -0.34, armL: 0.35, armLside: 1.72 + 0.03 * sn(t * 1.2), armR: -0.5, armRside: -0.5 - 0.03 * sn(t * 1.2) },
      { lean: 0.16, look: 0.1, headYaw: 0.1, roll: 0.03, legLside: 0.04, legRside: -0.04, armL: 0.3, armLside: 1.6, armR: -0.6, armRside: -0.4 },
    ],
    // Sakura Drift: the handle on one shoulder, turning it; the other hand out to see what lands
    parasol: (t) => [
      { lean: -0.05, look: 0.08 + 0.05 * sn(t * 0.6), headYaw: 0.2 + 0.12 * sn(t * 0.4), roll: 0.06 * sn(t * 0.7), legL: 0.05, legR: 0.24, legLside: 0.02, legRside: 0.16, armL: 1.42 + 0.05 * sn(t * 0.9), armLside: 0.42, armR: 1.5 + 0.04 * sn(t * 1.7), armRside: -0.12 },
      { lean: 0.06, look: 0.05, headYaw: 0.06, roll: 0.05 * sn(t * 3), legLside: 0, legRside: 0, armL: 0.5, armLside: 0.7, armR: 1.5, armRside: -0.12 },
    ],
    // Permafrost: up on the ice, into the wind, a hand up to keep the snow out of your eyes
    adrift: (t) => [
      { dz: 3.4 + 0.1 * sn(t * 0.9), bob: 0, lean: 0.12 + 0.02 * sn(t * 1.6), look: 0.02, headYaw: -0.3 + 0.1 * sn(t * 0.4), roll: -0.07 + 0.025 * sn(t * 0.7), legL: 0.34, legR: -0.3, legLside: 0.14, legRside: -0.14, armL: 2.05 + 0.04 * sn(t * 1.6), armLside: -0.42, armR: -0.42, armRside: -0.42 - 0.05 * sn(t * 1.6) },
      { dz: 3.4 + 0.1 * sn(t * 0.9), bob: 0, lean: 0.26, look: 0, headYaw: 0, roll: 0, legL: 0.4, legR: -0.4, legLside: 0.06, legRside: -0.06, armL: 1.9, armLside: -0.35, armR: -0.7, armRside: -0.35 },
    ],
    // Phantasm: a hand held up by the chain, the other on your hip, being patted on the head
    adored: (t) => { const p = Math.max(0, sn(t * 5.2)); return [
      { dz: -0.04 * (1 - p), bob: 0, lean: 0.02, look: 0.24 - 0.05 * p, headYaw: 0.26 + 0.05 * sn(t * 0.6), roll: 0.1 + 0.02 * sn(t * 0.9), legL: 0.02, legR: 0.12, legLside: 0.04, legRside: -0.3, armL: -0.22, armLside: 0.62, armR: 0.4, armRside: -1.5 - 0.07 * sn(t * 1.9) },
      { lean: 0.1, look: 0.1, headYaw: 0.1, roll: 0.05 * sn(t * 4), legLside: 0, legRside: 0, armL: 0.2, armLside: 0.5, armR: 0.3, armRside: -1.35 },
    ]; },
    // Hollowed: pulled backward by the middle, one hand gone to the hole, the other reaching after it
    bereft: (t) => [
      { dz: 0.12 + 0.05 * sn(t * 1.1), bob: 0, lean: -0.24 + 0.03 * sn(t * 1.1), look: -0.3 + 0.06 * sn(t * 0.6), headYaw: 0.5 + 0.06 * sn(t * 0.5), roll: 0.05 * sn(t * 0.8), legL: 0.3, legR: 0.12, legLside: 0.1, legRside: -0.06, armL: 0.95 + 0.04 * sn(t * 1.1), armLside: -0.62, armR: -1.25 + 0.06 * sn(t * 1.3), armRside: -0.72 },
      { dz: 0.05, bob: 0, lean: 0.2, look: -0.26, headYaw: 0.2, roll: 0.04 * sn(t * 3), legLside: 0.02, legRside: -0.02, armL: 0.8, armLside: -0.55, armR: -1, armRside: -0.5 },
    ],
    // Monsoon: face up, arms out, about to jump in it
    puddles: (t) => [
      { dz: 0, bob: 0, lean: -0.05, look: 0.26 + 0.05 * sn(t * 0.7), headYaw: 0.16 * sn(t * 0.5), roll: 0.03 * sn(t * 1.1), legL: 0.08, legR: 0.02, legLside: 0.1, legRside: -0.1, armL: 0.2, armLside: 0.6, armR: 0.2, armRside: -0.6 },
      { dz: 0, bob: 1, lean: 0.12, look: 0.12, headYaw: 0, roll: 0, legLside: 0.02, legRside: -0.02, armL: 0.35, armLside: 0.75, armR: 0.35, armRside: -0.75 },
    ],
    // Voltaic Crown: feet wide, one hand a fist at your side, the other a fist over everything
    decree: (t) => [
      { dz: 0, bob: 0, lean: -0.07, look: 0.24, headYaw: -0.1 + 0.05 * sn(t * 0.6), roll: -0.03, legL: 0.16, legR: -0.14, legLside: 0.24, legRside: -0.24, armL: -0.3, armLside: 0.42, armR: 3, armRside: -0.16 },
      { dz: 0, bob: 0.6, lean: 0.16, look: 0.12, headYaw: 0, roll: 0, legLside: 0.03, legRside: -0.03, armL: -0.4, armLside: 0.35, armR: 2.75, armRside: -0.14 },
    ],
    // Glacier Heart: weight on one leg, a hand on the top of its head
    oldfriend: (t) => [
      { dz: 0, bob: 0, lean: 0.02, look: -0.02 + 0.03 * sn(t * 0.5), headYaw: 0.42 + 0.06 * sn(t * 0.4), roll: -0.05, legL: 0.02, legR: 0.16, legLside: 0.02, legRside: -0.12, armL: 0.3, armLside: 1.36 + 0.025 * sn(t * 0.55), armR: 0.05 + 0.02 * sn(t * 0.75), armRside: -0.2 },
      { dz: 0, bob: 0.7, lean: 0.08, look: 0.02, headYaw: 0.14, roll: 0, legLside: 0, legRside: 0, armL: 0.3, armLside: 1.25, armR: -0.2, armRside: -0.14 },
    ],
    // Gale Dancer: one fan up, one fan down, a foot off the ground
    fandance: (t) => [
      { dz: 0.6, bob: 0, lean: -0.04 + 0.05 * sn(t * 1.7), look: 0.12, headYaw: -0.34 + 0.24 * sn(t * 0.85), roll: 0.13 * sn(t * 1.7), legL: 0.04, legR: -0.52 + 0.14 * sn(t * 1.7), legLside: 0.02, legRside: -0.16, armL: 0.72, armLside: 0.55, armR: 0.1, armRside: -2.45 },
      { dz: 0.6, bob: 0, lean: 0.34, look: 0.24, headYaw: 0, roll: 0.05 * sn(t * 3), legL: -0.3, legR: -0.6, legLside: 0.02, legRside: -0.02, armL: -0.5, armLside: 0.95, armR: -0.5, armRside: -0.95 },
    ],
    // Eventide: on the swing, both hands on the ropes
    swinging: (t) => [
      { dz: 0.5, bob: 0, lean: 0, look: 0.1, headYaw: -0.24 + 0.14 * sn(t * 0.36), roll: 0.02 * sn(t * 0.9), legL: 1.42, legR: 1.36, legLside: 0.03, legRside: -0.03, armL: 2.62, armLside: 0.1, armR: 2.62, armRside: -0.1 },
      { dz: 0.5, bob: 0, lean: 0.1, look: 0.12, headYaw: 0, roll: 0, legL: 1.2, legR: 1.15, legLside: 0.03, legRside: -0.03, armL: 2.62, armLside: 0.1, armR: 2.62, armRside: -0.1 },
    ],
    // Lunar Veil: hands up, keeping the threads apart
    unspooling: (t) => [
      { dz: 0.1, bob: 0.2, lean: -0.05, look: 0.1, headYaw: 0.2 * sn(t * 0.6), roll: 0.03 * sn(t * 0.9), legL: 0.05, legR: -0.02, legLside: 0.07, legRside: -0.07, armL: 1.7, armLside: 0.6, armR: 1.7, armRside: -0.6 },
      { dz: 0.1, bob: 0.4, lean: 0.13, look: 0.12, headYaw: 0, roll: 0, legLside: 0.02, legRside: -0.02, armL: -0.7, armLside: 0.5, armR: -0.7, armRside: -0.5 },
    ],
    // Bloodthorn: a finger under its chin, the other hand kept well out of reach
    unafraid: (t) => [
      { dz: 0, bob: 0, lean: -0.08, look: 0.26 + 0.03 * sn(t * 0.7), headYaw: -0.42 + 0.05 * sn(t * 0.5), roll: 0.08, legL: 0.1, legR: -0.06, legLside: 0.12, legRside: -0.05, armL: -0.62, armLside: -0.16, armR: 2.35 + 0.05 * sn(t * 0.8), armRside: -0.62 },
      { dz: 0, bob: 0.7, lean: 0.1, look: 0.1, headYaw: -0.2, roll: 0, legLside: 0, legRside: 0, armL: -0.5, armLside: 0.1, armR: 1.9, armRside: -0.4 },
    ],
    // Lullaby: face down along the back of it, everything hanging
    flopped: (t) => [
      { dz: 2.05, bob: 0, lean: 1.5, look: -0.05, headYaw: 0.9, roll: 0, legL: 0.26, legR: 0.14, legLside: 0.2, legRside: -0.14, armL: 1.5, armLside: 0.3, armR: 1.44, armRside: -0.3 },
      { dz: 1.95, bob: 0, lean: 1.4, look: 0.1, headYaw: 0.4, roll: 0, legL: -0.12, legR: -0.02, legLside: 0.24, legRside: -0.2, armL: 1.5, armLside: 0.35, armR: 1.44, armRside: -0.4 },
    ],
    // Runeweaver: one hand on the dial
    combination: (t) => [
      { dz: 0.35, bob: 0, lean: -0.03, look: 0.08, headYaw: -0.2 + 0.05 * sn(t * 0.7), roll: -0.04, legL: 0.18, legR: -0.1, legLside: 0.04, legRside: -0.1, armL: 0.5, armLside: 0.5, armR: 1.55, armRside: -0.42 },
      { dz: 0.4, bob: 0, lean: 0.22, look: 0.12, headYaw: 0, roll: 0, legL: -0.2, legR: -0.35, legLside: 0.03, legRside: -0.03, armL: -0.4, armLside: 0.45, armR: 1.9, armRside: -0.2 },
    ],
    // Nebulite: along for the ride, by one hand
    intow: (t) => [
      { dz: 0.9, bob: 0, lean: 0.06 * sn(t * 0.8), look: 0.2, headYaw: -0.24 + 0.1 * sn(t * 0.6), roll: -0.3, legL: -0.12 + 0.16 * sn(t * 1.5), legR: -0.3 + 0.16 * sn(t * 1.5 + 0.9), legLside: 0.1, legRside: -0.02, armL: 0.15, armLside: 0.62 + 0.12 * sn(t * 1.2), armR: 0.12, armRside: -2.55 },
      { dz: 1, bob: 0, lean: 0.42, look: 0.26, headYaw: 0, roll: -0.12, legL: -0.4 + 0.16 * sn(t * 3), legR: -0.55 + 0.16 * sn(t * 3 + 1), legLside: 0.05, legRside: -0.05, armL: -0.5, armLside: 0.5, armR: 0.12, armRside: -2.75 },
    ],
    // Seraph: one hand on the horn, one on your hip, one knee up behind
    heralding: (t) => [
      { dz: 0.95, bob: 0, lean: -0.16, look: 0.3, headYaw: 0, roll: 0.03 * sn(t * 1.3), legL: 0.1 + 0.08 * sn(t * 2.1), legR: -0.7 + 0.1 * sn(t * 1.7), legLside: 0.05, legRside: -0.05, armL: -0.5, armLside: 0.42, armR: 2.05, armRside: 0.1 },
      { dz: 1, bob: 0, lean: 0.12, look: 0.34, headYaw: 0, roll: 0, legL: -0.4, legR: -0.75, legLside: 0.04, legRside: -0.04, armL: -0.5, armLside: 0.42, armR: 2.05, armRside: 0.1 },
    ],
    // Stormcaller: hanging on to the string, heels dug in
    kitehand: (t) => [
      { dz: 0.12, bob: 0, lean: -0.1, look: 0.26, headYaw: 0.34 + 0.08 * sn(t * 1.05), roll: 0.15, legL: 0.3, legR: -0.12, legLside: 0.1, legRside: -0.3, armL: 0.2, armLside: 2.25 + 0.12 * sn(t * 1.05), armR: 1.9, armRside: 0.62 },
      { dz: 0.12, bob: 0.7, lean: 0.12, look: 0.16, headYaw: 0.1, roll: 0, legLside: 0.02, legRside: -0.02, armL: 0.2, armLside: 2.4, armR: 0.4, armRside: -0.3 },
    ],
    // Pyroclast: about to put your foot down
    stamping: (t) => [
      { dz: 2.6, bob: 0, lean: 0, look: 0.05, headYaw: 0.1 * sn(t * 0.6), roll: 0, legL: 0, legR: 0, legLside: 0.12, legRside: -0.14, armL: -0.25, armLside: 0.5, armR: 0.2, armRside: -0.5 },
      { dz: 2.6, bob: 0.4, lean: 0.12, look: 0.1, headYaw: 0, roll: 0, legLside: 0.04, legRside: -0.04, armL: 0.5, armLside: 0.6, armR: 0.5, armRside: -0.6 },
    ],
    // Cryolith: like this, for about ten thousand years
    snapfrozen: () => [
      { dz: 1.15, bob: 0, lean: 0.06, look: 0.1, headYaw: -0.3, roll: 0.13, legL: 0.95, legR: -0.7, legLside: 0.08, legRside: -0.1, armL: -0.9, armLside: 0.35, armR: 1.9, armRside: -0.75 },
      { dz: 1.15, bob: 0, lean: 0.06, look: 0.1, headYaw: -0.3, roll: 0.13, legL: 0.95, legR: -0.7, legLside: 0.08, legRside: -0.1, armL: -0.9, armLside: 0.35, armR: 1.9, armRside: -0.75 },
    ],
    // Comet: knees bent, arms out, looking where you are going
    cometrider: (t) => [
      { dz: 2.5, bob: 0, lean: 0.16, look: 0.02, headYaw: 0.6, roll: 0.1, legL: 0.3, legR: 0.12, legLside: 0.42, legRside: -0.42, armL: 0.3, armLside: 1.85, armR: 0.3, armRside: -1.25 },
      { dz: 2.5, bob: 0, lean: 0.24, look: 0.04, headYaw: 0.6, roll: 0.14, legL: 0.36, legR: 0.16, legLside: 0.46, legRside: -0.46, armL: 0.3, armLside: 1.85, armR: 0.3, armRside: -1.25 },
    ],
    // Hexbloom: one hand on the brim of an enormous hat
    hattip: (t) => [
      { dz: 0.06, bob: 0, lean: 0.02, look: 0.05, headYaw: 0.12 * sn(t * 0.7), roll: 0.04 + 0.03 * sn(t * 0.9), legL: 0.12, legR: -0.16, legLside: -0.06, legRside: -0.1, armL: -0.45, armLside: 0.3, armR: 0.3, armRside: -2.42 + 0.06 * sn(t * 1.1) },
      { dz: 0.06, bob: 0.6, lean: 0.1, look: 0.05, headYaw: 0, roll: 0, legLside: 0.02, legRside: -0.02, armL: -0.5, armLside: 0.3, armR: 0.3, armRside: -2.42 },
    ],
    // Wraith: leaning on the pole
    ferrying: () => [
      { dz: 0.85, bob: 0, lean: 0.06, look: 0.05, headYaw: 0, roll: 0, legL: 0.28, legR: -0.28, legLside: 0.1, legRside: -0.1, armL: 1, armLside: -0.16, armR: 1.75, armRside: 0.3 },
      { dz: 0.85, bob: 0, lean: 0.06, look: 0.05, headYaw: 0, roll: 0, legL: 0.28, legR: -0.28, legLside: 0.1, legRside: -0.1, armL: 1, armLside: -0.16, armR: 1.75, armRside: 0.3 },
    ],
    // Abyssal Tide: up on your toes, reaching for it
    baited: (t) => [
      { dz: 0.5, bob: 0, lean: -0.04, look: 0.4, headYaw: -0.45, roll: 0.05, legL: 0.2, legR: -0.05, legLside: 0.1, legRside: -0.03, armL: -0.35, armLside: 0.5 + 0.08 * sn(t * 1.6), armR: 0.12, armRside: -2.55 },
      { dz: 0.45, bob: 0.6, lean: 0.1, look: 0.34, headYaw: 0, roll: 0, legLside: 0.02, legRside: -0.02, armL: 0.2, armLside: 0.3, armR: 0.12, armRside: -2.55 },
    ],
    // Solaris: a big swing, both feet planted
    gongstrike: () => [
      { dz: 0.12, bob: 0, lean: 0, look: 0.05, headYaw: 0, roll: 0, legL: 0.25, legR: -0.3, legLside: 0.16, legRside: -0.16, armL: 0.55, armLside: 0.35, armR: 0.25, armRside: -0.35 },
      { dz: 0.12, bob: 0.5, lean: 0.1, look: 0.05, headYaw: 0, roll: 0, legLside: 0.02, legRside: -0.02, armL: 0.55, armLside: 0.35, armR: 0.25, armRside: -0.35 },
    ],
    // Moonlit: hands low and loose, eyes up
    juggling: () => [
      { dz: 0.06, bob: 0, lean: -0.05, look: 0.34, headYaw: 0, roll: 0, legL: 0.08, legR: -0.08, legLside: 0.14, legRside: -0.14, armL: 1.12, armLside: 0.42, armR: 1.12, armRside: -0.42 },
      { dz: 0.06, bob: 0.6, lean: 0.06, look: 0.34, headYaw: 0, roll: 0, legLside: 0.03, legRside: -0.03, armL: 1.12, armLside: 0.42, armR: 1.12, armRside: -0.42 },
    ],
    // Prismatic: a stick in each hand, as wide as they go
    bubbling: (t) => [
      { dz: 0.06, bob: 0, lean: -0.04, look: 0.32, headYaw: 0.15 * sn(t * 0.8), roll: 0.03 * sn(t * 1.1), legL: 0.08, legR: -0.08, legLside: 0.14, legRside: -0.14, armL: 0.3, armLside: 2.3, armR: 0.3, armRside: -2.3 },
      { dz: 0.06, bob: 0.6, lean: 0.06, look: 0.3, headYaw: 0, roll: 0, legLside: 0.03, legRside: -0.03, armL: 0.3, armLside: 2.3, armR: 0.3, armRside: -2.3 },
    ],
    // Nocturne: at the piano
    recital: () => [
      { dz: 0.02, bob: 0, lean: 0.04, look: 0, headYaw: 0, roll: 0, legL: 1.3, legR: 1.42, legLside: 0.05, legRside: -0.05, armL: 1.2, armLside: 0.1, armR: 1.2, armRside: -0.1 },
      { dz: 0.02, bob: 0, lean: 0.04, look: 0, headYaw: 0, roll: 0, legL: 1.3, legR: 1.42, legLside: 0.05, legRside: -0.05, armL: 1.2, armLside: 0.1, armR: 1.2, armRside: -0.1 },
    ],
    // Volt: keeping two things apart that would rather not be
    prying: () => [
      { dz: 0.05, bob: 0, lean: -0.03, look: 0.2, headYaw: 0, roll: 0, legL: 0.2, legR: -0.2, legLside: 0.26, legRside: -0.26, armL: 0.1, armLside: 1.9, armR: 0.1, armRside: -1.9 },
      { dz: 0.05, bob: 0.5, lean: 0.08, look: 0.2, headYaw: 0, roll: 0, legLside: 0.05, legRside: -0.05, armL: 0.1, armLside: 1.9, armR: 0.1, armRside: -1.9 },
    ],
    // Zephyr: sat on a paper plane, arms not in
    windborne: (t) => [
      { dz: 0.18, bob: 0, lean: -0.1, look: 0.12, headYaw: 0.2 * sn(t * 0.6), roll: 0, legL: 1.52, legR: 1.44, legLside: 0.12, legRside: -0.12, armL: 0.5 + 0.12 * sn(t * 2.1), armLside: 1.75 + 0.14 * sn(t * 1.6), armR: 0.5 + 0.12 * sn(t * 1.8), armRside: -1.75 - 0.14 * sn(t * 1.9) },
      { dz: 0.18, bob: 0, lean: 0.08, look: 0.14, headYaw: 0, roll: 0, legL: 1.52, legR: 1.44, legLside: 0.12, legRside: -0.12, armL: 0.2 + 0.1 * sn(t * 3.1), armLside: 1.75 + 0.12 * sn(t * 2.6), armR: 0.2 + 0.1 * sn(t * 2.8), armRside: -1.75 - 0.12 * sn(t * 2.9) },
    ],
    // Verdant: sat in the bottom of a nest, holding on to the edge
    nesting: (t, w) => [
      { dz: 0.32, bob: 0, lean: -0.06, look: 0.14, headYaw: 0.35 * sn(t * 0.5), roll: 0.03 * sn(t * 0.8), legL: 1.4, legR: 1.5, legLside: 0.2, legRside: -0.2, armL: 0.35, armLside: 0.75, armR: 0.35, armRside: -0.75 },
      { dz: 0.32, bob: 0, lean: 0.02, look: 0.12, headYaw: 0, roll: 0.04 * sn(t * 5), legL: 1.4, legR: 1.5, legLside: 0.2, legRside: -0.2, armL: 0.35, armLside: 1.15 + 0.5 * cs(w * 3), armR: 0.35, armRside: -1.15 - 0.5 * cs(w * 3) },
    ],
    // Snowglobe: both hands on the glass
    bottled: (t) => [
      { dz: 0.96, bob: 0, lean: 0.05, look: 0.1, headYaw: 0.2 * sn(t * 0.6), roll: 0, legL: 0.05, legR: -0.05, legLside: 0.1, legRside: -0.1, armL: 1.85 + 0.12 * Math.max(0, sn(t * 5)) * (sn(t * 0.7) > 0.5 ? 1 : 0), armLside: 0.3, armR: 1.85, armRside: -0.3 },
      { dz: 0.96, bob: 0.4, lean: 0.06, look: 0.1, headYaw: 0, roll: 0, legLside: 0.03, legRside: -0.03, armL: 1.85, armLside: 0.3, armR: 1.85, armRside: -0.3 },
    ],
    // Lumen: bent under it, thumbs in the straps
    portering: (t) => [
      { dz: 0.02, bob: 0, lean: 0.24, look: 0.22, headYaw: 0.12 * sn(t * 0.6), roll: 0.03 * sn(t * 1.4), legL: 0.3, legR: -0.12, legLside: 0.1, legRside: -0.1, armL: 1.25, armLside: -0.34, armR: 1.25, armRside: 0.34 },
      { dz: 0.02, bob: 1.1, lean: 0.3, look: 0.24, headYaw: 0, roll: 0.05 * sn(t * 7), legLside: 0.04, legRside: -0.04, armL: 1.25, armLside: -0.34, armR: 1.25, armRside: 0.34 },
    ],
    // Dune: sat on the top step
    pharaoh: (t) => [
      { dz: 1.06, bob: 0, lean: -0.08, look: 0.06, headYaw: 0.3 * sn(t * 0.45), roll: 0, legL: 1.3, legR: 1.18, legLside: 0.16, legRside: -0.16, armL: -0.55, armLside: 0.4, armR: 0.95, armRside: -0.06 },
      { dz: 1.06, bob: 0, lean: 0.02, look: 0.06, headYaw: 0, roll: 0.03 * sn(t * 5), legL: 1.3, legR: 1.18, legLside: 0.16, legRside: -0.16, armL: -0.55, armLside: 0.4, armR: 0.95, armRside: -0.06 },
    ],
    // Ashfall: both hands out to the fire
    warming: () => [
      { dz: 0.02, bob: 0, lean: 0.1, look: -0.12, headYaw: 0, roll: 0, legL: 0.1, legR: -0.1, legLside: 0.08, legRside: -0.08, armL: 1.3, armLside: 0.02, armR: 1.3, armRside: -0.02 },
      { dz: 0.02, bob: 0.8, lean: 0.12, look: -0.05, headYaw: 0, roll: 0, legLside: 0.02, legRside: -0.02, armL: 0.9, armLside: -0.7, armR: 0.9, armRside: 0.7 },
    ],
    // Copperwire: clockwork
    clockwork: () => [
      { dz: 0.1, bob: 0, lean: 0, look: 0.1, headYaw: 0, roll: 0, legL: 0.06, legR: -0.06, legLside: 0.1, legRside: -0.1, armL: 1.5, armLside: 0.12, armR: 0.1, armRside: -0.12 },
      { dz: 0.06, bob: 1.2, lean: 0.04, look: 0.05, headYaw: 0, roll: 0, legLside: 0.02, legRside: -0.02 },
    ],
    // Drizzle: the end of a lead
    dogwalking: (t) => [
      { dz: 0.02, bob: 0, lean: -0.04, look: -0.06, headYaw: 0, roll: 0, legL: 0.08, legR: -0.08, legLside: 0.08, legRside: -0.08, armL: 0.05, armLside: 0.1, armR: 1.05, armRside: -0.1 },
      { dz: 0.02, bob: 1, lean: 0.05, look: -0.04, headYaw: 0, roll: 0, legLside: 0.02, legRside: -0.02, armLside: 0.1, armRside: -0.1 },
    ],
    // Riptide: whatever you can get hold of
    tugged: (t) => [
      { dz: 0.62, bob: 0, lean: 0, look: -0.12, headYaw: 0.5 * sn(t * 1.25), roll: 0, legL: 0.4 * sn(t * 4.2), legR: -0.4 * sn(t * 4.2), legLside: 0.2, legRside: -0.2, armL: 2.3 + 0.35 * sn(t * 2.9), armLside: 0.75, armR: 2.3 + 0.35 * sn(t * 2.9 + 2), armRside: -0.75 },
      { dz: 0.62, bob: 0, lean: 0.18, look: -0.1, headYaw: 0, roll: 0.06 * sn(t * 5), legL: -0.35 + 0.35 * sn(t * 9), legR: -0.35 - 0.35 * sn(t * 9), legLside: 0.08, legRside: -0.08, armL: 2.2, armLside: 0.8, armR: 2.2, armRside: -0.8 },
    ],
    // Thornveil: very still
    unhugged: () => [
      { dz: 0.1, bob: 0, lean: 0.03, look: -0.05, headYaw: 0, roll: 0, legL: 0.05, legR: -0.05, legLside: 0.02, legRside: -0.02, armL: 0.12, armLside: 0.3, armR: 0.12, armRside: -0.3 },
      { dz: 0.02, bob: 1, lean: 0.24, look: -0.1, headYaw: 0, roll: 0, legLside: 0.02, legRside: -0.02, armLside: 0.14, armRside: -0.14 },
    ],
    // Gilded: climbing out of the picture
    outofframe: (t) => [
      { dz: 0.34, bob: 0, lean: 0.12, look: 0.06, headYaw: 0, roll: -0.04, legL: 0.95, legR: -0.12, legLside: 0.08, legRside: -0.08, armL: 0.75, armLside: 1.15, armR: 0.75, armRside: -1.15 },
      { dz: 0.05, bob: 0.9, lean: 0.06, look: 0.02, headYaw: 0, roll: 0, legLside: 0.02, legRside: -0.02, armL: 0.5, armLside: 0.8, armR: 0.5, armRside: -0.8 },
    ],
    // Firefly: in the hammock
    hammocked: () => [
      { dz: 0.1, bob: 0, lean: -1.12, look: 0.36, headYaw: 0, roll: 0, legL: 0.6, legR: 0.42, legLside: 0.05, legRside: -0.02, armL: 2.9, armLside: 0.5, armR: 0.5, armRside: -0.5 },
      { dz: 0.1, bob: 0, lean: -1.12, look: 0.36, headYaw: 0, roll: 0, legL: 0.6, legR: 0.42, legLside: 0.05, legRside: -0.02, armL: 2.9, armLside: 0.5, armR: 0.5, armRside: -0.5 },
    ],
    // Quartz: seconds out
    sparring: (t) => [
      { dz: 0.06, bob: 0, lean: 0.1, look: 0.06, headYaw: 0, roll: 0, legL: 0.3, legR: -0.28, legLside: 0.12, legRside: -0.12, armL: 1.95, armLside: -0.38, armR: 1.85, armRside: 0.42 },
      { dz: 0.06, bob: 1.2, lean: 0.14, look: 0.04, headYaw: 0, roll: 0.03 * sn(t * 7), legLside: 0.03, legRside: -0.03, armL: 1.9 + 0.12 * sn(t * 7), armLside: -0.34, armR: 1.9 - 0.12 * sn(t * 7), armRside: 0.34 },
    ],
    // Frostbite: low, with the hands out like claws
    scorpion: (t) => [
      { dz: -0.08, bob: 0, lean: 0.42, look: -0.36, headYaw: 0, roll: 0, legL: 0.42, legR: -0.35, legLside: 0.34, legRside: -0.34, armL: 1.55, armLside: 0.62, armR: 1.55, armRside: -0.62 },
      { dz: -0.06, bob: 0.6, lean: 0.42, look: -0.36, headYaw: 0, roll: 0.05 * sn(t * 6), legLside: 0.24, legRside: -0.24, armL: 1.5 + 0.15 * sn(t * 8), armLside: 0.6, armR: 1.5 - 0.15 * sn(t * 8), armRside: -0.6 },
    ],
    // Cinder: arms out, round they go
    firepoi: () => [
      { dz: 0.02, bob: 0, lean: 0.02, look: 0.04, headYaw: 0, roll: 0, legL: 0.1, legR: -0.14, legLside: 0.16, legRside: -0.16, armL: 0.2, armLside: 1.5, armR: 0.2, armRside: -1.5 },
      { dz: 0.02, bob: 1, lean: 0.08, look: 0.02, headYaw: 0, roll: 0, legLside: 0.03, legRside: -0.03, armL: 0.2, armLside: 1.5, armR: 0.2, armRside: -1.5 },
    ],
    // Bloom: leaning back under the weight of it
    armful: (t) => [
      { dz: 0.02, bob: 0, lean: -0.16, look: 0.12, headYaw: -0.3 + 0.12 * sn(t * 0.7), roll: -0.1 + 0.03 * sn(t * 1.6), legL: 0.16, legR: -0.1, legLside: 0.12, legRside: -0.12, armL: 1.2, armLside: -0.5, armR: 1.35, armRside: 0.05 },
      { dz: 0.02, bob: 0.9, lean: -0.1, look: 0.1, headYaw: -0.25, roll: -0.06 + 0.04 * sn(t * 7), legLside: 0.05, legRside: -0.05, armL: 1.2, armLside: -0.5, armR: 1.35, armRside: 0.05 },
    ],
    // Static: cross-legged on the set
    telly: (t, w) => [
      { dz: 0.94, bob: 0, lean: 0.06, look: 0.12, headYaw: 0, roll: 0, legL: 1.5, legR: 1.5, legLside: -0.42, legRside: 0.42, armL: 0.62, armLside: 0.42, armR: 0.62, armRside: -0.42 },
      { dz: 0.94, bob: 0, lean: 0.12, look: 0.06, headYaw: 0, roll: 0.05 * sn(t * 7), legL: 1.5, legR: 1.5, legLside: -0.42, legRside: 0.42, armL: 0.4, armLside: 0.75 + 0.55 * sn(w), armR: 0.4, armRside: -0.75 - 0.55 * sn(w) },
    ],
    // Tide: arms up out of the water
    waterline: (t) => [
      { dz: 0.02, bob: 0, lean: 0.02, look: 0.06, headYaw: 0, roll: 0, legL: 0.06, legR: -0.06, legLside: 0.1, legRside: -0.1, armL: 0.62, armLside: 1.25, armR: 0.62, armRside: -1.25 },
      { dz: 0.02, bob: 0.7, lean: 0.12, look: 0.02, headYaw: 0, roll: 0.05 * sn(t * 6), legLside: 0.03, legRside: -0.03, armL: 0.9 + 0.2 * sn(t * 6), armLside: 1.05, armR: 0.9 - 0.2 * sn(t * 6), armRside: -1.05 },
    ],
    // Haze: one very large candyfloss
    candyfloss: () => [
      { dz: 0.02, bob: 0, lean: -0.03, look: 0, headYaw: -0.32, roll: 0.05, legL: 0.05, legR: -0.08, legLside: 0.08, legRside: -0.08, armL: 0.9, armLside: 0.1, armR: 0.34, armRside: -1.86 },
      { dz: 0.02, bob: 1, lean: 0.04, look: 0.02, headYaw: -0.2, roll: 0.03, legLside: 0.02, legRside: -0.02, armLside: 0.1, armR: 0.34, armRside: -1.86 },
    ],
    // Glint: heads or tails
    cointoss: () => [
      { dz: 0.02, bob: 0, lean: 0, look: -0.06, headYaw: -0.22, roll: 0, legL: 0.12, legR: -0.12, legLside: 0.06, legRside: -0.06, armL: 0.1, armLside: 0.42, armR: 0.62, armRside: -1.62 },
      { dz: 0.02, bob: 1, lean: 0.04, look: -0.06, headYaw: -0.12, roll: 0, legLside: 0.02, legRside: -0.02, armLside: 0.1, armR: 0.62, armRside: -1.62 },
    ],
    // Breeze: face in the fan
    fanface: () => [
      { dz: 0.02, bob: 0, lean: 0.42, look: -0.3, headYaw: 0, roll: 0, legL: 0.16, legR: -0.3, legLside: 0.05, legRside: -0.05, armL: -0.9, armLside: 0.3, armR: -0.9, armRside: -0.3 },
      { dz: 0.02, bob: 0.9, lean: 0.16, look: -0.06, headYaw: 0, roll: 0, legLside: 0.02, legRside: -0.02, armL: -0.5, armLside: 0.4, armR: -0.5, armRside: -0.4 },
    ],
    // Pebble: leaning on a friend
    elbowrest: () => [
      { dz: 0.02, bob: 0, lean: 0, look: 0.1, headYaw: 0, roll: 0, legL: 0.1, legR: -0.1, legLside: 0.05, legRside: -0.05, armL: 0.2, armLside: 0.5, armR: 0.2, armRside: -0.5 },
      { dz: 0.02, bob: 1.1, lean: 0.03, look: 0.06, headYaw: 0, roll: 0, legLside: 0.02, legRside: -0.02, armLside: 0.12, armRside: -0.12 },
    ],
    // Moss: sunk into the armchair, and not getting up
    sunken: (t, w) => [
      { dz: 0.06, bob: 0, lean: -0.1, look: 0.06, headYaw: 0, roll: 0, legL: 1.48, legR: 1.48, legLside: 0.08, legRside: -0.08, armL: 1.12, armLside: 0.42, armR: 1.12, armRside: -0.42 },
      { dz: 0.06, bob: 0, lean: -0.02, look: 0.06, headYaw: 0.16 * sn(w), roll: 0.17 * sn(w), legL: 1.48 + 0.16 * up(sn(w)), legR: 1.48 + 0.16 * up(-sn(w)), legLside: 0.08, legRside: -0.08, armL: 1.12, armLside: 0.42, armR: 1.12, armRside: -0.42 },
    ],
    // Dewdrop: one foot, both arms, no plan
    dropbalance: () => [
      { dz: 1.28, bob: 0, lean: 0, look: 0.12, headYaw: 0, roll: 0, legL: 0, legR: 0.1, legLside: 0, legRside: -0.62, armL: 0.1, armLside: 1.5, armR: 0.1, armRside: -1.5 },
      { dz: 1.28, bob: 0.4, lean: 0.06, look: 0.16, headYaw: 0, roll: 0, legLside: 0.02, legRside: -0.02, armL: 0.1, armLside: 1.35, armR: 0.1, armRside: -1.35 },
    ],
    // Ember: turning it slowly
    toasting: (t, w) => [
      { dz: 0.08, bob: 0, lean: 0.14, look: 0.12, headYaw: 0, roll: 0, legL: 1.42, legR: 1.42, legLside: 0.1, legRside: -0.1, armL: 1.05, armLside: 0, armR: 1.05, armRside: 0 },
      { dz: 0.08, bob: 0, lean: 0.14 + 0.08 * cs(w * 2), look: 0.1, headYaw: 0, roll: 0, legL: 1.32 + 0.34 * sn(w), legR: 1.32 - 0.34 * sn(w), legLside: 0.1, legRside: -0.1, armL: 1.05 + 0.1 * cs(w * 2), armLside: 0, armR: 1.05 + 0.1 * cs(w * 2), armRside: 0 },
    ],
    // Spark: at arm's length
    matchstaff: () => [
      { dz: 0.02, bob: 0, lean: 0, look: -0.05, headYaw: 0, roll: 0, legL: 0.16, legR: -0.16, legLside: 0.12, legRside: -0.12, armL: 0.5, armLside: 0.95, armR: 1.2, armRside: -0.8 },
      { dz: 0.02, bob: 1, lean: 0.08, look: 0, headYaw: 0, roll: 0, legLside: 0.02, legRside: -0.02, armLside: 0.12, armR: 1.2, armRside: -0.8 },
    ],
    // Dust: left a bit, right a bit
    sweeping: () => [
      { dz: 0.02, bob: 0, lean: 0.12, look: 0.2, headYaw: 0, roll: 0, legL: 0.2, legR: -0.2, legLside: 0.1, legRside: -0.1, armL: 0.7, armLside: 0, armR: 1.4, armRside: 0 },
      { dz: 0.02, bob: 0.8, lean: 0.16, look: 0.16, headYaw: 0, roll: 0, legLside: 0.03, legRside: -0.03, armL: 0.7, armLside: 0, armR: 1.4, armRside: 0 },
    ],
    // Faint: looking at the next one
    firststep: () => [
      { dz: 0.44, bob: 0, lean: -0.02, look: -0.26, headYaw: 0.3, roll: 0, legL: 0, legR: 0, legLside: 0.05, legRside: -0.05, armL: 0.08, armLside: 0.16, armR: -0.08, armRside: -0.16 },
      { dz: 0.44, bob: 0.8, lean: 0.04, look: -0.08, headYaw: 0, roll: 0, legLside: 0.02, legRside: -0.02, armLside: 0.1, armRside: -0.1 },
    ],
    inverted: (t) => [
      { dz: 3.4 + 0.12 * sn(t * 1.1), bob: 0, lean: Math.PI, look: 0.25, roll: 0.06 * sn(t * 0.7), legL: 0.08, legR: -0.08, legLside: 0.05, legRside: -0.05, armL: 0.1, armR: 0.1, armLside: 0.35, armRside: -0.35 },
      { dz: 3.4, bob: 0, lean: Math.PI - 0.4, look: 0.1, roll: 0, legL: 0.3, legR: 0.2, legLside: 0.05, legRside: -0.05, armL: 0.5, armR: 0.5, armLside: 0.3, armRside: -0.3 },
    ],
  };
  FX.POSES = POSES;
  // poses that turn you slowly on the spot while you stand (radians a second)
  const SPINS = new Map([[POSES.spin, 1.7], [POSES.vortex, 0.9]]);

  // =====================================================================
  // WHO WEARS WHAT — [pose, mantle style, options]
  //  options: n (tongue count), h (height), w (width), k (strength), sp (speed),
  //  c (colour indices or hex [main, light, deep]), rainbow, dark (smoke colour)
  // =====================================================================
  const WEAR = {
    faint: ['firststep', 'wisp', { lift: 0, k: 0.4 }], dust: ['sweeping', 'sand', { lift: 0, k: 0.4 }], spark: ['matchstaff', 'spark', { lift: 0, k: 0.4 }], ember: ['toasting', 'flame', { lift: 0, k: 0.4 }],
    dewdrop: ['dropbalance', 'water', { lift: 0, k: 0.4 }], moss: ['sunken', 'leaf', { lift: 0, k: 0.4 }], pebble: ['elbowrest', 'sand', { lift: 0, k: 0.4 }], breeze: ['fanface', 'wisp', { lift: 0, k: 0.4 }],
    glint: ['cointoss', 'shine', { lift: 0, k: 0.4 }], haze: ['candyfloss', 'wisp', { lift: 0, k: 0.4 }], tide: ['waterline', 'water', { lift: 0, k: 0.4 }], static: ['telly', 'spark', { lift: 0, k: 0.4 }],
    bloom: ['armful', 'leaf', { lift: 0, k: 0.4 }], cinder: ['firepoi', 'flame', { lift: 0, k: 0.4 }],
    frostbite: ['scorpion', 'frost', { lift: 0, k: 0.4 }], quartz: ['sparring', 'shine', { lift: 0, k: 0.4 }], firefly: ['hammocked', 'leaf', { c: ['#d8ff7a', '#fffbd0', '#7ab83a'], lift: 0, k: 0.4 }], gilded: ['outofframe', 'shine', { lift: 0, k: 0.4 }],
    thornveil: ['unhugged', 'leaf', { lift: 0, k: 0.4 }], riptide: ['tugged', 'water', { lift: 0, k: 0.4 }], drizzle: ['dogwalking', 'water', { lift: 0, k: 0.4 }], copperwire: ['clockwork', 'spark', { lift: 0, k: 0.4 }],
    ashfall: ['warming', 'smoke', { lift: 0, k: 0.4, dark: '#3a3634' }], dune: ['pharaoh', 'sand', { lift: 0, k: 0.4 }], lumen: ['portering', 'shine', { lift: 0, k: 0.4 }], snowglobe: ['bottled', 'frost', { lift: 0, k: 0.4 }],
    verdant: ['nesting', 'leaf', { lift: 0, k: 0.4 }], zephyr: ['windborne', 'wisp', { lift: 0, k: 0.4 }], volt: ['prying', 'spark', { lift: 0, k: 0.4 }],
    nocturne: ['recital', 'cosmic', { lift: 0, k: 0.4 }], prismatic: ['bubbling', 'shine', { lift: 0, k: 0.4, rainbow: 1 }], moonlit: ['juggling', 'wisp', { lift: 0, k: 0.4 }], solaris: ['gongstrike', 'flame', { lift: 0, k: 0.4 }],
    abyssaltide: ['baited', 'water', { lift: 0, k: 0.4 }], wraith: ['ferrying', 'smoke', { lift: 0, k: 0.4 }], hexbloom: ['hattip', 'leaf', { lift: 0, k: 0.4 }], comet: ['cometrider', 'shine', { lift: 0, k: 0.4 }],
    cryolith: ['snapfrozen', 'frost', { lift: 0, k: 0.4 }], pyroclast: ['stamping', 'flame', { lift: 0, k: 0.4 }], stormcaller: ['kitehand', 'spark', { lift: 0, k: 0.4 }], seraph: ['heralding', 'holy', { lift: 0, k: 0.4 }],
    nebulite: ['intow', 'cosmic', { lift: 0, k: 0.4 }], runeweaver: ['combination', 'wisp', { lift: 0, k: 0.4 }], bloodthorn: ['unafraid', 'flame', { lift: 0, k: 0.4, c: ['#d81a3a', '#ff8a9a', '#5a0010'] }],
    nightmare: ['ascend', 'wisp', { lift: 0, k: 0.3 }], lullaby: ['flopped', 'wisp', { lift: 0, k: 0.4 }], eventide: ['swinging', 'wisp', { lift: 0, k: 0.4 }], lunarveil: ['unspooling', 'wisp', { lift: 0, k: 0.4 }],
    galedancer: ['fandance', 'wisp', { lift: 0, k: 0.4 }], glacierheart: ['oldfriend', 'frost', { lift: 0, k: 0.4 }], voltaiccrown: ['decree', 'spark', { lift: 0, k: 0.4 }],
    monsoon: ['puddles', 'water', { lift: 0, k: 0.4 }], hollowed: ['bereft', 'smoke', { lift: 0, k: 0.4 }], phantasm: ['adored', 'wisp', { lift: 0, k: 0.4 }],
    permafrost: ['adrift', 'frost', { lift: 0, k: 0.4 }], sakuradrift: ['parasol', 'leaf', { lift: 0, k: 0.4 }], obsidian: ['halting', 'smoke', { lift: 0, k: 0.4 }], sandwraith: ['spite', 'sand', { lift: 0, k: 0.4 }],
    aether: ['fifth', 'wisp', { lift: 0, k: 0.4 }],
    polaris: ['pivot', 'shine', { lift: 0, k: 0.4 }], stardust: ['showered', 'shine', { lift: 0, k: 0.4 }], starweaver: ['threading', 'cosmic', { lift: 0, k: 0.4 }], infernoregent: ['acclaimed', 'flame', { lift: 0, k: 0.4 }],
    leviathan: ['wading', 'water', { lift: 0, k: 0.45 }], starfallen: ['caught', 'shine', { lift: 0, k: 0.45 }], tempest: ['helmsman', 'water', { lift: 0, k: 0.4 }], sanguine: ['heartstrung', 'smoke', { lift: 0, k: 0.4 }],
    eclipsewarden: ['guard', 'holy', { lift: 0, k: 0.4 }], chronos: ['punctual', 'wisp', { lift: 0, k: 0.4 }], errorborn: ['dangled', 'glitch', { lift: 0, k: 0.45 }], verdantmonarch: ['courtly', 'leaf', { lift: 0, k: 0.45 }],
    hollowking: ['marionette', 'smoke', { lift: 0, k: 0.45 }], celestine: ['dawn', 'holy', { lift: 0, k: 0.4 }], thunderhead: ['rod', 'spark', { lift: 0, k: 0.4 }],
    borealis: ['aurora', 'wisp', { lift: 0, k: 0.4 }], midnightsovereign: ['moonward', 'cosmic', { lift: 0, k: 0.5 }], bonewake: ['ascend', 'wisp', { lift: 0, k: 0.4 }], dragonsoul: ['dragonfist', 'flame', { lift: 0, k: 0.45 }], wintercrown: ['frostheir', 'frost', { lift: 0, k: 0.45 }],
    mirage: ['heatgaze', 'sand', { lift: 0, k: 0.45 }], singularity: ['crush', 'cosmic', { lift: 0, k: 0.55 }], daydream: ['dream', 'wisp', { lift: 0, k: 0.4, w: 1.2 }], requiem: ['vigil', 'wisp', { lift: 0, k: 0.5 }],
    prismsovereign: ['prism', 'shine', { rainbow: 1, lift: 0, k: 0.5 }], crimsoneclipse: ['visor', 'smoke', { lift: 0, k: 0.45 }], maelstrom: ['vortex', 'water', { lift: 0 }],
    umbralchoir: ['maestro', 'smoke', { lift: 0, k: 0.5 }], helios: ['sunward', 'flame', { lift: 0, k: 0.45 }], thousandeyes: ['seer', 'smoke', { lift: 0, k: 0.5 }], jackpot: ['ascend', 'flame', { lift: 0, k: 0.12 }], galactic: ['ascend', 'cosmic', { lift: 0, k: 0.08 }], popquiz: ['ascend', 'leaf', { lift: 0, k: 0.06 }], ghosttrain: ['ascend', 'smoke', { lift: 0, k: 0.06 }], superhero: ['ascend', 'shine', { lift: 0, k: 0.04 }], marionette: ['ascend', 'petal', { lift: 0, k: 0.04 }],
    supernova: ['core', 'flame', { lift: 0, k: 0.6 }], genesis: ['bless', 'holy', { lift: 0, k: 0.32 }], nullborn: ['hollow', 'smoke', { lift: 0 }], astralthrone: ['sovereign', 'cosmic'],
    fragmented: ['tilt', 'glitch'], paradiselost: ['fallen', 'holy'], shatterpoint: ['impact', 'shine'], ungodly: ['ascend', 'shine', { lift: 0, k: 0.18 }],
    whitehole: ['ascend', 'holy', { lift: 0, k: 0.2 }], eventhorizon: ['slump', 'cosmic', { lift: 0, k: 0.3 }], cosmogenesis: ['creator', 'cosmic', { lift: 0 }], empyrean: ['ascend', 'holy', { lift: 0, k: 0.35 }], eternity: ['lotus', 'wisp', { lift: 0, k: 0.5 }],
    primordial: ['unborn', 'cosmic', { rainbow: 1, lift: 0 }],
    paradox: ['inverted', 'glitch', { lift: 0 }], paradoxmatrix: ['ascend', 'glitch', { lift: 0, k: 0.14 }], silentnight: ['ascend', 'holy', { lift: 0, k: 0.16, c: ['#fff0c8', '#ffffff', '#a8ccff'] }], fairylights: ['ascend', 'shine', { lift: 0, k: 0.3 }], lastlight: ['ascend', 'holy', { mantle: 1, lift: 0, k: 0.26, c: ['#ffe0a8', '#fff8e8', '#ffc060'] }],
  };
  FX.WEAR = WEAR;
  // Sat on something: it can't walk, so it gets along in its own way, and you with it. How far it leaves the
  // ground (w: your step, 0 to 2π for a left and a right)
  const RIDE = {
    ember: (w) => 0.55 * Math.abs(sn(w)), // the log skips along
    moss: (w) => 0.4 * Math.abs(sn(w)), // the armchair waddles, foot to foot
    static: (w) => 0.85 * Math.pow(up(sn(w)), 0.7), // the set takes one good hop a stride
    verdant: (w) => 0.5 * Math.abs(sn(w * 1.5)), // quick little bird hops
    dune: (w) => 0.3 * Math.pow(Math.abs(cs(w)), 3), // whoever is carrying it is in step
  };
  FX.Inst.prototype.ride = function (walk, amt) { const f = RIDE[this.aura.id]; return f && amt > 0.01 ? f(walk) * amt : 0; };
  // auras whose floor piece took over the picture: how much smaller to draw it
  const GS = {
    astralthrone: 0.74,
   
   
   
  };
  FX.GS = GS;

  // per style: how many tongues, how tall, how fast they live, how much they lean out, and the sprite
  const STY = {
    flame: { n: 1.1, h: 1.0, rate: 1.5, out: 0.22, spr: 'flame', motes: 'ember', mr: 1.3 },
    wisp: { n: 0.8, h: 1.35, rate: 0.6, out: 0.35, spr: 'wisp', motes: 'mote', mr: 0.55 },
    spark: { n: 0.7, h: 0.8, rate: 1.9, out: 0.3, spr: 'flame', motes: 'spark', mr: 1.6 },
    smoke: { n: 0.9, h: 1.2, rate: 0.55, out: 0.4, spr: 'smoke', motes: 'ash', mr: 0.5 },
    water: { n: 0.8, h: 1.0, rate: 0.75, out: 0.3, spr: 'wisp', motes: 'bubble', mr: 0.7 },
    frost: { n: 0.8, h: 0.95, rate: 0.6, out: 0.3, spr: 'wisp', motes: 'crystal', mr: 0.5 },
    leaf: { n: 0.75, h: 1.05, rate: 0.7, out: 0.32, spr: 'wisp', motes: 'leaf', mr: 0.6 },
    sand: { n: 0.6, h: 0.75, rate: 0.9, out: 0.45, spr: 'smoke', motes: 'grain', mr: 0.9 },
    shine: { n: 0.75, h: 1.1, rate: 0.9, out: 0.25, spr: 'wisp', motes: 'glint', mr: 0.8 },
    cosmic: { n: 0.85, h: 1.25, rate: 0.6, out: 0.32, spr: 'wisp', motes: 'star', mr: 0.45 },
    holy: { n: 0.9, h: 1.4, rate: 0.85, out: 0.12, spr: 'ray', motes: 'glint', mr: 0.9 },
    glitch: { n: 0.6, h: 0.9, rate: 1.2, out: 0.2, spr: 'flame', motes: 'pixel', mr: 1.0 },
  };

  // ---------- sprites: one tongue of light per colour pair, cached ----------
  const sprCache = new Map();
  A.onWipe(() => sprCache.clear());
  function tongueSprite(kind, c0, c1) {
    const key = kind + c0 + c1;
    let cv = sprCache.get(key);
    if (cv) return cv;
    cv = document.createElement('canvas');
    const W = 64, H = 192;
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    const soft = (blur, draw) => { g.save(); if ('filter' in g) g.filter = 'blur(' + blur + 'px)'; draw(); g.restore(); };
    const shape = (wk, top) => {
      const cx = W / 2, hw = (W / 2 - 8) * wk;
      g.beginPath();
      g.moveTo(cx, top);
      g.bezierCurveTo(cx + hw * 0.5, H * 0.3, cx + hw * 1.05, H * 0.62, cx + hw * 0.62, H * 0.86);
      g.quadraticCurveTo(cx, H - 6, cx - hw * 0.62, H * 0.86);
      g.bezierCurveTo(cx - hw * 1.05, H * 0.62, cx - hw * 0.5, H * 0.3, cx, top);
      g.closePath();
    };
    const vg = (stops) => { const gr = g.createLinearGradient(0, 0, 0, H); for (const [o, c, a] of stops) gr.addColorStop(o, A.rgb(c, a)); return gr; };
    if (kind === 'smoke') {
      soft(7, () => { g.fillStyle = vg([[0, c0, 0], [0.35, c0, 0.55], [0.8, c0, 0.85], [1, c0, 0]]); shape(1.25, 14); g.fill(); });
    } else if (kind === 'ray') {
      soft(3, () => { g.fillStyle = vg([[0, c0, 0], [0.5, c0, 0.55], [0.92, c1, 0.95], [1, c1, 0]]); g.fillRect(W / 2 - 7, 4, 14, H - 8); });
      soft(1, () => { g.fillStyle = vg([[0, '#ffffff', 0], [0.6, c1, 0.7], [0.95, '#ffffff', 1], [1, '#ffffff', 0]]); g.fillRect(W / 2 - 2, 10, 4, H - 16); });
    } else if (kind === 'wisp') {
      soft(6, () => { g.fillStyle = vg([[0, c0, 0], [0.4, c0, 0.65], [0.82, c1, 0.95], [1, c1, 0.1]]); shape(0.8, 6); g.fill(); });
      soft(2, () => { g.fillStyle = vg([[0, c1, 0], [0.55, c1, 0.6], [0.9, '#ffffff', 0.85], [1, '#ffffff', 0.1]]); shape(0.3, 30); g.fill(); });
    } else {
      soft(5, () => { g.fillStyle = vg([[0, c0, 0], [0.4, c0, 0.65], [0.8, c1, 0.95], [1, c1, 0.2]]); shape(1, 6); g.fill(); });
      soft(2, () => { g.fillStyle = vg([[0, c1, 0], [0.55, c1, 0.6], [0.88, '#ffffff', 0.95], [1, '#ffffff', 0.3]]); shape(0.42, 40); g.fill(); });
    }
    sprCache.set(key, cv);
    return cv;
  }

  // =====================================================================
  // per-instance state
  // =====================================================================
  function setup(I) {
    const a = I.aura, w = WEAR[a.id] || [null, 'wisp', {}], o = w[2] || {};
    const sty = STY[w[1]] || STY.wisp, T = a.tier;
    const pick = (i) => (o.c ? o.c[i] : a.c[i] || a.c[0]);
    const m = {
      pose: w[0] && POSES[w[0]] ? POSES[w[0]] : null, style: w[1], sty, o, T,
      c0: pick(0), c1: pick(1), c2: pick(2),
      k: (o.k || 1) * (0.85 + T * 0.08),
      w: o.w || 1, h: (o.h || 1) * sty.h * (1.05 + T * 0.2), sp: o.sp || 1,
      cur: null, spinA: 0, bolts: [], boltT: 0,
    };
    m.dark = w[1] === 'smoke' ? o.dark || A.toHex(A.mix(a.c[2] || a.c[0], '#06040a', 0.72)) : null;
    const n = Math.round((8 + T * 3.2) * sty.n * (o.n || 1));
    m.tongues = [];
    for (let i = 0; i < n; i++) {
      m.tongues.push({
        a: hash(i, 1) * TAU, z: Math.pow(hash(i, 2), 1.35), r: 0.82 + 0.3 * hash(i, 3), ph: hash(i, 4),
        rate: sty.rate * (0.75 + 0.5 * hash(i, 5)), len: 0.75 + 0.5 * hash(i, 6), wd: 0.8 + 0.4 * hash(i, 7), alt: i % 3,
      });
    }
    m.nm = Math.round((4 + T * 1.8) * (w[1] === 'sand' ? 2 : 1));
    I.mant = m;
    I.lift = 0;
    return m;
  }

  // =====================================================================
  // pose blending: idle/moving mixed by speed, then eased so changes never snap
  // =====================================================================
  const P = FX.Inst.prototype;
  const poseSig = P.pose;
  P.pose = function (host) {
    const m = this.mant || setup(this);
    let out = null;
    if (m.cur) out = Object.assign({}, m.cur);
    if (m.pose && m.style !== null && m.spinA && out) out.spin = (out.spin || 0) + m.spinA;
    const sp = poseSig.call(this, host);
    if (sp) out = Object.assign(out || {}, sp);
    this.lift = out && out.dz ? out.dz : 0;
    return out;
  };
  const upd0 = P.update;
  P.update = function (dt, host) {
    const m = this.mant || setup(this);
    const mv = Math.min(1, host.moving || 0);
    if (m.pose) {
      const [idle, move] = m.pose(this.t, host.walk || 0, mv);
      const tgt = {};
      for (const k in idle) tgt[k] = move[k] === undefined ? idle[k] : lerp(idle[k], move[k], K3(mv));
      // a leg or arm the moving half says nothing about lets go of its idle angle, and walks (character.js adds the step)
      for (const k of LIMBS) if (idle[k] !== undefined && move[k] === undefined) { tgt[k] = idle[k] * (1 - K3(mv)); tgt[STEP[k]] = 1; }
      if (!m.cur) m.cur = tgt;
      else { const e = Math.min(1, dt * 7); for (const k in tgt) m.cur[k] = m.cur[k] === undefined ? tgt[k] : lerp(m.cur[k], tgt[k], e); }
      const sr = SPINS.get(m.pose);
      if (sr) {
        if (mv < 0.15) m.spinA += dt * sr * (1 - mv * 4);
        else { const goal = Math.round(m.spinA / TAU) * TAU; m.spinA += (goal - m.spinA) * Math.min(1, dt * 5); }
      }
    }
    host.bz = host.z + (this.lift || 0);
    // static: bolts re-strike every so often
    if (m.style === 'spark' && m.o.mantle) {
      m.boltT -= dt;
      if (m.boltT <= 0) {
        m.boltT = 0.06 + Math.random() * 0.12;
        m.bolts = [];
        const nb = 1 + Math.floor(Math.random() * (1.5 + m.T * 0.35));
        for (let b = 0; b < nb; b++) {
          const a0 = Math.random() * TAU, z0 = 0.6 + Math.random() * 3.2, ln = 0.9 + Math.random() * (1 + m.T * 0.15);
          const pts = [];
          let x = cs(a0) * 0.7, y = sn(a0) * 0.45, z = z0;
          const dx = cs(a0 + A.rnd(-0.8, 0.8)), dy = sn(a0 + A.rnd(-0.8, 0.8)), dz = A.rnd(-0.6, 0.9);
          for (let s = 0; s <= 6; s++) {
            pts.push([x, y, z]);
            x += dx * ln / 6 + A.rnd(-0.18, 0.18); y += dy * ln / 6 + A.rnd(-0.18, 0.18); z += dz * ln / 6 + A.rnd(-0.18, 0.18);
          }
          m.bolts.push(pts);
        }
      }
    }
    upd0.call(this, dt, host);
  };
  const K3 = (x) => x * x * (3 - 2 * x);

  // =====================================================================
  // the mantle
  // =====================================================================
  function mantle(ctx, I, h, pass) {
    const m = I.mant;
    // the shared envelope is opt-in now: each aura is its own thing, not a recoloured glow
    if (!m || m.o.off || !m.o.mantle) return;
    const t = I.t, T = m.T, q = I.q === undefined ? 1 : I.q;
    const bz = h.z + (I.lift || 0);
    const yaw = h.yaw === undefined ? Math.PI / 2 : h.yaw;
    const fx = cs(yaw), fy = sn(yaw), rx = sn(yaw), ry = -cs(yaw);
    const mv = Math.min(1, h.moving || 0);
    const k = m.k, dark = m.dark;
    const rain = m.o.rainbow;
    const col = (i, j) => (rain ? FX.rainbowHex(t * 60 + i * 40 + j * 25) : j === 1 ? m.c1 : j === 2 ? m.c2 : m.c0);
    // reach of the light: the envelope round the body, and the pool it throws on the floor
    if (pass === 'ground') {
      ctx.save(); ctx.translate(h.x, BY(h.y, h.z)); ctx.scale(1, S);
      ctx.globalCompositeOperation = dark ? 'source-over' : K.ADD;
      const pr = (1.5 + T * 0.24) * m.w * (1 - Math.min(0.35, (I.lift || 0) * 0.12));
      const glow = A.glowSprite(dark || col(0, 0));
      ctx.globalAlpha = Math.min(1, (dark ? 0.32 : 0.22) * k * (1 + 0.08 * sn(t * 2.3)));
      ctx.drawImage(glow, -pr, -pr, pr * 2, pr * 2);
      if (!dark) { ctx.globalAlpha = 0.18 * k; ctx.drawImage(A.glowSprite(col(0, 1)), -pr * 0.45, -pr * 0.45, pr * 0.9, pr * 0.9); }
      ctx.restore();
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      return;
    }
    const front = pass === 'front';
    const cz = bz + 2.2;
    if (!front) {
      // the envelope: a tall soft glow the body stands inside
      ctx.save(); ctx.translate(h.x, BY(h.y, cz)); ctx.scale(1, 1.55);
      const er = (2.0 + T * 0.26) * m.w;
      if (dark) {
        ctx.globalAlpha = Math.min(0.85, 0.42 * k);
        ctx.drawImage(A.glowSprite(dark), -er * 1.1, -er * 1.1, er * 2.2, er * 2.2);
        ctx.globalCompositeOperation = K.ADD;
        ctx.globalAlpha = 0.12 * k;
        ctx.drawImage(A.glowSprite(col(0, 0)), -er * 0.8, -er * 0.8, er * 1.6, er * 1.6);
      } else {
        ctx.globalCompositeOperation = K.ADD;
        ctx.globalAlpha = Math.min(1, 0.42 * k * (1 + 0.06 * sn(t * 3.1)));
        ctx.drawImage(A.glowSprite(col(0, 0)), -er, -er, er * 2, er * 2);
        ctx.globalAlpha = Math.min(1, 0.26 * k);
        ctx.drawImage(A.glowSprite(col(0, 1)), -er * 0.55, -er * 0.55, er * 1.1, er * 1.1);
      }
      ctx.restore();
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    if (!front) silhouette(ctx, I, h, m, col);
    // tongues rising off the body's footprint (turns with you), streaming back as you move
    const sty = m.sty;
    const nT = Math.max(2, Math.round(m.tongues.length * Math.min(1, 0.4 + q * 0.6)));
    const L0 = 2.1 * m.h;
    const back = 0.9 * mv;
    for (let i = 0; i < nT; i++) {
      const g = m.tongues[i];
      const u = fr(t * g.rate * m.sp + g.ph);
      const a = g.a + t * 0.25 * m.sp * (i % 2 ? 1 : -1);
      // body footprint: wide across the shoulders, narrow front to back, in the body's own frame
      const lx = cs(a) * 1.08 * g.r * m.w, ly = sn(a) * 0.5 * g.r * m.w;
      const wx = h.x + rx * lx + fx * ly - fx * back * 0.25, wy = h.y + ry * lx + fy * ly - fy * back * 0.25;
      if ((wy >= h.y) !== front) continue;
      const z0 = bz + 0.1 + g.z * 2.9 + u * (0.9 + 0.6 * m.h);
      const env = sn(Math.PI * u);
      const len = L0 * g.len * (0.35 + 0.65 * env) * (1 + 0.12 * sn(t * 6 + i));
      // direction: up, a little outward, swaying, and swept back by your motion
      const ox = cs(a) * sty.out, oy = sn(a) * sty.out * 0.5;
      const sw = sn(t * 2.2 * m.sp + i * 1.7) * 0.22;
      let dx = rx * (ox + sw) + fx * oy - fx * back, dy = ry * (ox + sw) + fy * oy - fy * back, dz = 1;
      const dl = Math.hypot(dx, dy, dz); dx /= dl; dy /= dl; dz /= dl;
      const bx = wx, byy = BY(wy, z0);
      const tx = wx + dx * len, ty = BY(wy + dy * len, z0 + dz * len);
      const sl = Math.hypot(tx - bx, ty - byy);
      if (sl < 0.05) continue;
      const ang = Math.atan2(tx - bx, -(ty - byy));
      const wd = (sty.spr === 'ray' ? 0.55 : sty.spr === 'smoke' ? 1.3 : 0.8) * g.wd * m.w * (0.6 + 0.4 * env) * (1 + T * 0.03) * (front ? 0.75 : 1);
      let al = k * Math.pow(env, 0.6) * (front ? 0.36 : 0.85);
      ctx.save();
      ctx.translate(bx, byy); ctx.rotate(ang);
      if (dark) {
        ctx.globalAlpha = Math.min(1, al * 0.75);
        ctx.drawImage(tongueSprite('smoke', dark, dark), -wd, -sl, wd * 2, sl * 1.12);
        if (g.alt === 0) {
          ctx.globalCompositeOperation = K.ADD; ctx.globalAlpha = al * 0.5;
          ctx.drawImage(tongueSprite('flame', col(i, 0), col(i, 1)), -wd * 0.35, -sl * 0.8, wd * 0.7, sl * 0.9);
        }
      } else {
        ctx.globalCompositeOperation = K.ADD;
        ctx.globalAlpha = Math.min(1, al);
        const c0 = col(i, g.alt === 2 ? 2 : 0), c1 = col(i, 1);
        ctx.drawImage(tongueSprite(sty.spr, c0, c1), -wd, -sl, wd * 2, sl * 1.12);
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // motes: rising, spiralling with the body
    drawMotes(ctx, I, h, m, bz, front, col);
    // static: bolts crawling over you
    if (m.style === 'spark' && m.bolts.length) {
      ctx.globalCompositeOperation = K.ADD; ctx.lineJoin = 'round';
      for (const pts of m.bolts) {
        const p0 = pts[0];
        const wy0 = h.y + ry * p0[0] + fy * p0[1];
        if ((wy0 >= h.y) !== front) continue;
        for (const [lw, c, a] of [[0.16, col(0, 0), 0.35 * k], [0.05, '#ffffff', 0.95]]) {
          ctx.strokeStyle = A.rgb(c, Math.min(1, a)); ctx.lineWidth = lw;
          ctx.beginPath();
          pts.forEach((p, j) => {
            const x = h.x + rx * p[0] + fx * p[1], y = BY(h.y + ry * p[0] + fy * p[1], bz + p[2]);
            j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          });
          ctx.stroke();
        }
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    // the light falling on you from inside: a faint wash over the front of the body
    if (front && !dark) {
      ctx.save(); ctx.translate(h.x, BY(h.y, cz)); ctx.scale(1, 1.6);
      ctx.globalCompositeOperation = K.ADD;
      const er = (1.0 + T * 0.08) * m.w;
      ctx.globalAlpha = Math.min(0.5, 0.14 * k * (1 + 0.1 * sn(t * 2.7)));
      ctx.drawImage(A.glowSprite(col(0, 1)), -er, -er, er * 2, er * 2);
      ctx.restore();
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
  }

  // ---------- the glow that hugs your silhouette ----------
  // The body (as it is posed this frame) is drawn flat into a small canvas, then shrunk twice:
  // scaling down and back up blurs it for free, in every browser. Drawn behind the body, the soft
  // copies are the aura's glow and the sharp one, nudged round in a circle, its bright rim.
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const [SIL, SX] = mk(160, 200), [B1, B1X] = mk(40, 50), [B2, B2X] = mk(20, 25), [B3, B3X] = mk(10, 13);
  // the glows and the rim are put together in small canvases first, so the screen takes two draws, not nine
  const [GLO, GX] = mk(72, 96), [RIM, RX] = mk(160, 200);
  // canvas blur where the browser has it; otherwise the shrink-and-grow blur alone
  const BLUR = (() => { try { B3X.filter = 'blur(1px)'; const ok = B3X.filter === 'blur(1px)'; B3X.filter = 'none'; return ok; } catch (e) { return false; } })();
  function silhouette(ctx, I, h, m, col) {
    const faces = h.faces;
    if (!faces || !faces.length) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const f of faces) { const p = f.pts; for (let i = 0; i < p.length; i += 2) { if (p[i] < x0) x0 = p[i]; if (p[i] > x1) x1 = p[i]; if (p[i + 1] < y0) y0 = p[i + 1]; if (p[i + 1] > y1) y1 = p[i + 1]; } }
    if (!(x1 > x0)) return;
    const pad = 1.9 + m.T * 0.12;
    x0 -= pad; x1 += pad; y0 -= pad * 1.5; y1 += pad * 0.6;
    const bw = x1 - x0, bh = y1 - y0, sc = Math.min(SIL.width / bw, SIL.height / bh);
    const pw = bw * sc, ph = bh * sc;
    SX.setTransform(1, 0, 0, 1, 0, 0); SX.clearRect(0, 0, SIL.width, SIL.height);
    SX.setTransform(sc, 0, 0, sc, -x0 * sc, -y0 * sc);
    const dark = m.dark, c0 = col(0, 0), c1 = col(0, 1);
    R.drawSilhouette(SX, faces, dark || c0);
    B1X.clearRect(0, 0, 40, 50);
    if (BLUR) B1X.filter = 'blur(1.6px)';
    B1X.drawImage(SIL, 0, 0, pw, ph, 0, 0, 40 * pw / SIL.width, 50 * ph / SIL.height);
    if (BLUR) B1X.filter = 'none';
    B2X.clearRect(0, 0, 20, 25);
    if (BLUR) { B2X.filter = 'blur(1.4px)'; B2X.drawImage(B1, 0, 0, 20, 25); B2X.filter = 'none'; }
    else { B3X.clearRect(0, 0, 10, 13); B3X.drawImage(B1, 0, 0, 10, 13); B2X.drawImage(B3, 0, 0, 20, 25); }
    const u1 = (40 * pw / SIL.width), v1 = (50 * ph / SIL.height);
    const t = I.t, k = m.k * (0.5 + Math.min(m.T, 8) * 0.07);
    const cx = (x0 + x1) / 2, fy = y1 - pad * 0.6;
    // the glow layer covers the outer glow's reach: wider than the body box, and taller
    const gx0 = cx - bw * 0.82, gy0 = fy - bh * 1.66, gw = bw * 1.64, gh = y1 - gy0;
    const gs = Math.min(GLO.width / gw, GLO.height / gh);
    GX.setTransform(1, 0, 0, 1, 0, 0); GX.globalAlpha = 1; GX.globalCompositeOperation = 'source-over';
    GX.clearRect(0, 0, GLO.width, GLO.height);
    GX.setTransform(gs, 0, 0, gs, -gx0 * gs, -gy0 * gs);
    GX.imageSmoothingEnabled = true;
    // outer: very soft, larger, licking upward
    const fl = 1 + 0.05 * sn(t * 5.3) + 0.04 * sn(t * 8.9);
    GX.globalCompositeOperation = dark ? 'source-over' : 'lighter';
    for (let j = 0; j < 2; j++) {
      const sx = (1.28 + j * 0.22) * fl, sy = (1.22 + j * 0.3) * fl;
      GX.globalAlpha = Math.min(1, (dark ? 0.55 : 0.5) * k * (j ? 0.55 : 1));
      GX.drawImage(B2, 0, 0, u1 / 2, v1 / 2, cx - bw * sx / 2, fy - bh * sy, bw * sx, bh * sy);
    }
    // inner: the glow close round the body
    GX.globalAlpha = Math.min(1, (dark ? 0.7 : 0.75) * k);
    GX.drawImage(B1, 0, 0, u1, v1, cx - bw * 0.56, fy - bh * 1.06, bw * 1.12, bh * 1.06);
    ctx.imageSmoothingEnabled = true;
    ctx.globalCompositeOperation = dark ? 'source-over' : K.ADD;
    ctx.globalAlpha = 1;
    ctx.drawImage(GLO, 0, 0, Math.min(GLO.width, gw * gs), Math.min(GLO.height, gh * gs), gx0, gy0, Math.min(GLO.width, gw * gs) / gs, Math.min(GLO.height, gh * gs) / gs);
    // rim: the sharp silhouette nudged round in a circle, so only a bright edge shows past the body
    SX.setTransform(1, 0, 0, 1, 0, 0); SX.globalCompositeOperation = 'source-in';
    SX.fillStyle = dark ? A.rgb(c0) : A.rgb(A.mix(c1, '#ffffff', 0.35)); SX.fillRect(0, 0, SIL.width, SIL.height);
    SX.globalCompositeOperation = 'source-over';
    const rw = (0.09 + m.T * 0.012) * sc;
    RX.setTransform(1, 0, 0, 1, 0, 0); RX.globalAlpha = 1; RX.globalCompositeOperation = 'source-over';
    RX.clearRect(0, 0, RIM.width, RIM.height);
    RX.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      RX.drawImage(SIL, cs(a) * rw, sn(a) * rw - rw * 0.5);
    }
    ctx.globalCompositeOperation = K.ADD;
    ctx.globalAlpha = Math.min(1, (dark ? 0.55 : 0.8) * Math.min(1.2, k) * 1.6);
    ctx.drawImage(RIM, 0, 0, pw, ph, x0, y0, bw, bh);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  function drawMotes(ctx, I, h, m, bz, front, col) {
    const t = I.t, kind = m.sty.motes, n = Math.round(m.nm * Math.min(1, 0.4 + (I.q === undefined ? 1 : I.q) * 0.6));
    const top = kind === 'grain' ? 2.6 : 4.4 + m.T * 0.35;
    for (let j = 0; j < n; j++) {
      const ph = hash(j, 9), rate = m.sty.mr * (0.6 + 0.6 * hash(j, 10)) * m.sp;
      const u = fr(t * rate * 0.3 + ph);
      const ang = hash(j, 11) * TAU + u * (kind === 'grain' ? 6 : 2.2) * (j % 2 ? 1 : -1);
      const rr = (kind === 'grain' ? 1.2 + 0.5 * hash(j, 12) : 0.9 + 0.9 * u * hash(j, 12)) * m.w;
      const x = h.x + cs(ang) * rr, y = h.y + sn(ang) * rr * 0.75;
      if ((y >= h.y) !== front) continue;
      const z = (kind === 'grain' ? h.z : bz) + 0.2 + u * top;
      const sx = x, sy = BY(y, z);
      const a = sn(Math.PI * u) * Math.min(1, m.k);
      if (a < 0.02) continue;
      const c = col(j, j % 3 === 0 ? 1 : 0);
      const s = 0.09 + 0.06 * hash(j, 13);
      switch (kind) {
        case 'ember': case 'mote': case 'spark':
          ctx.globalCompositeOperation = K.ADD;
          ctx.globalAlpha = a * (kind === 'ember' ? 0.7 + 0.3 * sn(t * 18 + j) : 0.8);
          ctx.drawImage(A.glowSprite(c, 1), sx - s * 3, sy - s * 3, s * 6, s * 6);
          break;
        case 'glint': case 'star': {
          ctx.globalCompositeOperation = K.ADD;
          const tw = kind === 'star' ? 0.4 + 0.6 * Math.abs(sn(t * 3 + j * 1.3)) : 1;
          ctx.globalAlpha = a * 0.6 * tw;
          ctx.drawImage(A.glowSprite(c), sx - s * 3.5, sy - s * 3.5, s * 7, s * 7);
          ctx.globalAlpha = a * tw;
          ctx.fillStyle = '#ffffff';
          const r = s * (kind === 'star' ? 1.6 : 2.6);
          ctx.beginPath();
          for (let i = 0; i < 8; i++) { const aa = (i / 8) * TAU, q = i % 2 ? r * 0.16 : r; ctx.lineTo(sx + cs(aa) * q, sy + sn(aa) * q); }
          ctx.fill();
          break;
        }
        case 'bubble':
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = a * 0.75; ctx.strokeStyle = A.rgb(col(j, 1)); ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.arc(sx, sy, s * 1.2, 0, TAU); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(sx - s * 0.5, sy - s * 0.6, s * 0.3, s * 0.3);
          break;
        case 'crystal': {
          ctx.globalCompositeOperation = K.ADD;
          ctx.globalAlpha = a * 0.9; ctx.strokeStyle = A.rgb(A.mix(c, '#ffffff', 0.5)); ctx.lineWidth = 0.025;
          const r = s * 1.6, rot = t * 0.6 + j;
          ctx.beginPath();
          for (let i = 0; i < 3; i++) { const aa = rot + (i / 3) * Math.PI; ctx.moveTo(sx - cs(aa) * r, sy - sn(aa) * r); ctx.lineTo(sx + cs(aa) * r, sy + sn(aa) * r); }
          ctx.stroke();
          ctx.globalAlpha = a * 0.4; ctx.drawImage(A.glowSprite(c), sx - s * 2.5, sy - s * 2.5, s * 5, s * 5);
          break;
        }
        case 'leaf': {
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = a * 0.9; ctx.fillStyle = A.rgb(c);
          ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 1.5 + j); ctx.scale(1, 0.45 + 0.4 * Math.abs(sn(t * 2 + j)));
          ctx.beginPath(); ctx.ellipse(0, 0, s * 1.6, s * 0.75, 0, 0, TAU); ctx.fill();
          ctx.restore();
          break;
        }
        case 'ash': case 'grain':
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = a * 0.8; ctx.fillStyle = A.rgb(kind === 'ash' ? A.mix(c, '#000000', 0.2) : col(j, j % 2 ? 0 : 2));
          ctx.fillRect(sx - s * 0.5, sy - s * 0.5, s, s);
          break;
        case 'pixel': {
          const on = hash(j, Math.floor(t * 10)) > 0.35;
          if (!on) break;
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = a; ctx.fillStyle = A.rgb(col(j, j % 3));
          const r = s * 2.2;
          ctx.fillRect(Math.round(sx / r) * r - r / 2, Math.round(sy / r) * r - r / 2, r, r);
          break;
        }
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  // =====================================================================
  // LIGHT ON THE BODY — the aura lights you in its colour; it doesn't paint you. Only a few
  // auras really change your skin (Nullborn's void, Paradox's inverted self, mutations later):
  // they say skin:1, or ask for a near-black body outright.
  // =====================================================================
  const tint0 = P.tint;
  P.tint = function () {
    const m = this.mant || setup(this);
    const r = tint0.call(this);
    if (r && (r.lk || r.skin || m.o.skin)) return r;
    if (r && r.c && (r.k === undefined ? 1 : r.k) >= 0.7 && Math.max(r.c[0], r.c[1], r.c[2]) < 70) return r;
    const T = Math.min(8, this.aura.tier);
    let lc, lk = 0.2 + T * 0.04 + (r && r.k ? Math.min(0.9, r.k) * 0.25 : 0);
    if (m.o.light !== undefined) lk = m.o.light;
    if (r && r.rainbow) return { lrainbow: true, lk, lc: [255, 255, 255] };
    lc = r && r.c ? r.c : A.hex(this.aura.c[0]);
    // light is bright: lift the colour to full strength, whatever the tint's darkness was
    const mx = Math.max(lc[0], lc[1], lc[2], 1), u = 255 / mx;
    lc = [lc[0] * u, lc[1] * u, lc[2] * u];
    return { lc, lk, ol: r ? r.ol : undefined };
  };

  // =====================================================================
  // BLOOM — what Roblox's bloom does for Sol's auras: the aura's own bright pieces spill soft
  // light round themselves. It adds no shapes. For each aura pass, the light the pass added is
  // measured in a small copy of the screen round you (after, less before: max(after, before) − before,
  // so smoke and dark pieces add none), the sum is blurred, and it is laid on with 'lighter' after the
  // night pass, so glows glow in the dark too. The copies are kept large enough to stay on the GPU.
  // =====================================================================
  const BWID = 288, BHEI = 352;
  const [BB, BBX] = mk(BWID, BHEI), [BA, BAX] = mk(BWID, BHEI), [BS, BSX] = mk(BWID, BHEI), [BW, BWX] = mk(BWID, BHEI), [BV, BVX] = mk(BWID >> 2, BHEI >> 2);
  const smooth = () => { for (const g of [BBX, BAX, BSX, BWX, BVX]) { g.imageSmoothingEnabled = true; try { g.imageSmoothingQuality = 'high'; } catch (e) {} } };
  smooth(); A.onWipe(smooth);
  let BL = null; // this frame's region: device px box, small size, owner
  function bloomK(I) {
    const o = I.mant.o;
    if (o.bloom !== undefined) return o.bloom;
    return 0.55 + Math.min(8, I.aura.tier) * 0.06;
  }
  function bloomRegion(ctx, I, h) {
    const tf = ctx.getTransform ? ctx.getTransform() : null;
    if (!tf || tf.b || tf.c) return null;
    const T = Math.min(8, I.aura.tier), o = I.mant.o;
    const rx = o.bx || 4.5 + T * 1.7, up = o.bu || 7.5 + T * 2.1, dn = 3 + T * 0.5;
    const bz = h.z + (I.lift || 0);
    let x0 = (h.x - rx) * tf.a + tf.e, x1 = (h.x + rx) * tf.a + tf.e;
    let y0 = BY(h.y, bz + up) * tf.d + tf.f, y1 = (BY(h.y, h.z) + dn) * tf.d + tf.f;
    const cw = ctx.canvas.width, ch = ctx.canvas.height;
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(cw, Math.ceil(x1)); y1 = Math.min(ch, Math.ceil(y1));
    const pw = x1 - x0, ph = y1 - y0;
    if (pw < 8 || ph < 8) return null;
    // the small copy: about one pixel for every 4 to 8 of the screen's
    const f = Math.max(3, pw / (BWID - 2), ph / (BHEI - 2));
    return { x0, y0, pw, ph, sw: Math.max(2, Math.round(pw / f)), sh: Math.max(2, Math.round(ph / f)), I, tf, n: 0 };
  }
  function grab(dst, ctx, b) {
    dst.globalCompositeOperation = 'copy';
    dst.globalAlpha = 1;
    dst.drawImage(ctx.canvas, b.x0, b.y0, b.pw, b.ph, 0, 0, b.sw, b.sh);
    dst.globalCompositeOperation = 'source-over';
  }
  // after a pass: what it added, into the sum
  function measure(ctx, b, cut) {
    grab(BAX, ctx, b);
    BAX.globalCompositeOperation = 'lighten'; BAX.drawImage(BB, 0, 0, b.sw, b.sh, 0, 0, b.sw, b.sh);
    BAX.globalCompositeOperation = 'difference'; BAX.drawImage(BB, 0, 0, b.sw, b.sh, 0, 0, b.sw, b.sh);
    BAX.globalCompositeOperation = 'source-over';
    if (!b.n) { BSX.globalCompositeOperation = 'copy'; BSX.drawImage(BA, 0, 0, b.sw, b.sh, 0, 0, b.sw, b.sh); }
    else { BSX.globalCompositeOperation = 'lighter'; BSX.drawImage(BA, 0, 0, b.sw, b.sh, 0, 0, b.sw, b.sh); }
    BSX.globalCompositeOperation = 'source-over';
    b.n++;
    // what was drawn behind you mostly stays behind you: the body takes most of it out again
    // (painted black, not erased, so the sum stays opaque for the threshold below)
    if (cut && cut.length) {
      const f = b.sw / b.pw, tf = b.tf;
      BSX.save();
      BSX.setTransform(tf.a * f, 0, 0, tf.d * f, (tf.e - b.x0) * f, (tf.f - b.y0) * f);
      BSX.globalAlpha = 0.8;
      R.drawSilhouette(BSX, cut, '#000');
      BSX.restore();
    }
  }
  function bloomOut(ctx, b) {
    if (!b.n) return;
    const k = bloomK(b.I);
    if (k <= 0) return;
    const sw = b.sw, sh = b.sh;
    // only light well above the scene blooms: max(x, t) − t, so dim washes and solid props
    // (a brown plank over grass is "brighter" in red) add next to nothing; glows and hot cores do
    BWX.globalCompositeOperation = 'copy'; BWX.globalAlpha = 1;
    BWX.drawImage(BS, 0, 0, sw, sh, 0, 0, sw, sh);
    BWX.fillStyle = 'rgb(46,46,46)';
    BWX.globalCompositeOperation = 'lighten'; BWX.fillRect(0, 0, sw, sh);
    BWX.globalCompositeOperation = 'difference'; BWX.fillRect(0, 0, sw, sh);
    BAX.globalCompositeOperation = 'copy'; BAX.drawImage(BW, 0, 0, sw, sh, 0, 0, sw, sh); BAX.globalCompositeOperation = 'source-over';
    BWX.globalCompositeOperation = 'copy';
    BWX.filter = BLUR ? 'blur(1.2px)' : 'none';
    BWX.drawImage(BA, 0, 0, sw, sh, 0, 0, sw, sh);
    BWX.filter = 'none';
    BWX.globalCompositeOperation = 'source-over';
    // a wide, faint second halo from a quarter-size copy
    const vw = Math.max(1, sw >> 2), vh = Math.max(1, sh >> 2);
    BVX.globalCompositeOperation = 'copy'; BVX.globalAlpha = 1;
    BVX.filter = BLUR ? 'blur(1.5px)' : 'none';
    BVX.drawImage(BW, 0, 0, sw, sh, 0, 0, vw, vh);
    BVX.filter = 'none';
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.globalCompositeOperation = K.ADD;
    ctx.globalAlpha = Math.min(1, k);
    ctx.drawImage(BW, 0, 0, sw, sh, b.x0, b.y0, b.pw, b.ph);
    ctx.globalAlpha = Math.min(1, k);
    ctx.drawImage(BV, 0, 0, vw, vh, b.x0, b.y0, b.pw, b.ph);
    ctx.restore();
  }

  const draw0 = P.draw;
  function drawPass(I, ctx, host, pass) {
    // the aura's own pieces float up with you (floor pieces in the ground pass stay down);
    // the projection is orthographic, so lifting everything by dz is a plain shift up the screen
    const lf = (I.lift || 0) * (I.mant.o.lift === undefined ? 1 : I.mant.o.lift);
    const gs = GS[I.aura.id];
    if (lf && (pass === 'back' || pass === 'front')) { ctx.save(); ctx.translate(0, -lf * C); draw0.call(I, ctx, host, pass); ctx.restore(); }
    else if (pass === 'ground' && gs && I.sig && I.sig.ground) {
      // the aura's floor piece, drawn smaller round your feet so the eye goes up to you; particles
      // (trails, footprints) are left alone, so they stay where they fell
      const sig = I.sig, fy = BY(host.y, host.z);
      ctx.save(); ctx.translate(host.x, fy); ctx.scale(gs, gs); ctx.translate(-host.x, -fy);
      try { sig.ground(ctx, I, host); } catch (e) { console.error('sig', I.aura.id, 'ground', e); }
      ctx.restore();
      I.sig = null;
      try { draw0.call(I, ctx, host, pass); } finally { I.sig = sig; }
    } else draw0.call(I, ctx, host, pass);
  }
  P.draw = function (ctx, host, pass) {
    K.ADD = this.sig && this.sig.soft ? 'screen' : 'lighter';
    try { drawAura.call(this, ctx, host, pass); } finally { K.ADD = 'lighter'; }
  };
  function drawAura(ctx, host, pass) {
    if (!this.mant) setup(this);
    host.bz = host.z + (this.lift || 0);
    // solid pieces behind you (a tree, ink) that should not glow: drawn before the back pass is
    // measured for bloom, and before the mantle, so they sit furthest back
    if (pass === 'back' && this.vfx) { try { this.vfx.draw(ctx, host, 'solidBack'); } catch (e) { console.error('vfx', e); } }
    if (pass === 'back' && this.sig && this.sig.solidBack) { ctx.save(); try { this.sig.solidBack(ctx, this, host); } catch (e) { console.error('sig', this.aura.id, 'solidBack', e); } ctx.restore(); }
    if (pass === 'ground' || pass === 'back') { ctx.save(); try { mantle(ctx, this, host, pass); } catch (e) { console.error('mantle', e); } ctx.restore(); }
    // bloom: measured round the back, front and post passes, laid on after the post pass
    const blm = A.BLOOM !== false && (pass === 'back' || pass === 'front' || pass === 'post');
    if (blm && pass === 'back') BL = bloomRegion(ctx, this, host);
    const b = blm && BL && BL.I === this ? BL : null;
    if (b) { try { grab(BBX, ctx, b); } catch (e) { BL = null; } }
    drawPass(this, ctx, host, pass);
    if (pass === 'front') { ctx.save(); try { mantle(ctx, this, host, pass); } catch (e) { console.error('mantle', e); } ctx.restore(); }
    if (b && BL) {
      try {
        measure(ctx, b, pass === 'back' ? host.faces : null);
        if (pass === 'post') { bloomOut(ctx, b); BL = null; }
      } catch (e) { console.error('bloom', e); BL = null; }
    }
    // solid pieces in front of you (feathers, stone, glass) that should not glow: drawn after the
    // front pass was measured for bloom, so they cast none
    if (pass === 'front' && this.sig && this.sig.solidFront) { ctx.save(); try { this.sig.solidFront(ctx, this, host); } catch (e) { console.error('sig', this.aura.id, 'solidFront', e); } ctx.restore(); }
    if (pass === 'front' && this.vfx) { try { this.vfx.draw(ctx, host, 'solidFront'); } catch (e) { console.error('vfx', e); } }
  }
})();
