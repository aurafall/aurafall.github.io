'use strict';
/* Aurafall — VFX kit. Auras built the way a game engine builds effects: many small layers, each
   one an emitter of particles (with size, fade and colour over their life, speed, spread, drag,
   swirl), a beam between two points, a trail behind a moving point, bodies orbiting with trails,
   shockwave rings, lightning arcs, a soft light, or a sigil on the floor. A signature lists its
   layers in vfx(I) and the engine runs them in 3D round the body: each piece is drawn behind or
   in front of you by where it is.
   Light (additive) is for energy: sparks, flame, plasma, stars. Solid (normal) is for matter:
   smoke, dust, shards. Not everything should glow.
   Layer fields (all optional):
     at(I, h) → [x, y, z]    where it is anchored (default: your feet)
     shape {k: point|sphere|shell|ring|disk|cyl|fn, r, r0, h, axis(I, h) → [u, v] in-plane unit vectors,
            fn(I, h) → [offset, outward] for a shape of your own}
     rate, burst {n, every: [a, b]}, life [a, b], prewarm (seconds)
     speed [a, b], dir 'out'|'up'|'down'|'in'|'tan'|[x, y, z], spread (rad), acc [x, y, z], drag
     orbit (rad/s round the anchor's upright axis), pull (inward speed), local (follow the anchor)
     size n | [s0, s1, …] over life, sj [a, b] size jitter, alpha [a0, …] over life
     color [c0, …] over life, pick [c, …] one colour per particle, tex, add (1 light, 0 solid)
     stretch (length per unit speed), rot [a, b], spin [a, b], hq (only at full quality)
     when(I, h) → 0..1  multiplies the rate (e.g. only when still) */
(function () {
  const A = window.A, K = A.FX.K, BY = K.BY, S = K.S, C = K.C, TAU = A.TAU;
  const V = (A.FX.V = {});
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rr = (v, d) => (v === undefined ? d : Array.isArray(v) ? rnd(v[0], v[1]) : v);
  const toRGB = (c) => (Array.isArray(c) ? c : A.hex(c));
  // a piecewise-linear sequence over 0..1
  const seq = (arr, u) => {
    if (typeof arr === 'number') return arr;
    const n = arr.length - 1;
    if (n <= 0) return arr[0];
    const f = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(f), k = f - i;
    return arr[i] + (arr[i + 1] - arr[i]) * k;
  };
  const mixRGB = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const seqRGB = (arr, u) => {
    const n = arr.length - 1;
    if (n <= 0) return arr[0];
    const f = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(f);
    return mixRGB(arr[i], arr[i + 1], f - i);
  };
  V.seq = seq;

  // ---------------- textures: drawn once per colour, white-hot where light is hottest ----------------
  const TS = 64, TEX = {};
  const cv = (w = TS, h = TS) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rgba = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
  const hot = (c, k) => mixRGB(c, [255, 255, 255], k);
  const PAINT = {
    soft(g, c) { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, rgba(c, 1)); r.addColorStop(0.35, rgba(c, 0.55)); r.addColorStop(0.7, rgba(c, 0.15)); r.addColorStop(1, rgba(c, 0)); g.fillStyle = r; g.fillRect(0, 0, 64, 64); },
    glow(g, c) { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, rgba(hot(c, 0.85), 1)); r.addColorStop(0.12, rgba(hot(c, 0.4), 0.9)); r.addColorStop(0.35, rgba(c, 0.45)); r.addColorStop(0.7, rgba(c, 0.1)); r.addColorStop(1, rgba(c, 0)); g.fillStyle = r; g.fillRect(0, 0, 64, 64); },
    spark(g, c) { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, rgba([255, 255, 255], 1)); r.addColorStop(0.1, rgba(hot(c, 0.6), 1)); r.addColorStop(0.25, rgba(c, 0.5)); r.addColorStop(0.55, rgba(c, 0.08)); r.addColorStop(1, rgba(c, 0)); g.fillStyle = r; g.fillRect(0, 0, 64, 64); },
    star(g, c) {
      PAINT.spark(g, c);
      g.globalCompositeOperation = 'lighter';
      for (const [w, l, a] of [[2.2, 31, 0.9], [5, 22, 0.35]]) {
        for (const rot of [0, Math.PI / 2]) {
          g.save(); g.translate(32, 32); g.rotate(rot);
          const lg = g.createLinearGradient(-l, 0, l, 0); lg.addColorStop(0, rgba(c, 0)); lg.addColorStop(0.5, rgba(hot(c, 0.7), a)); lg.addColorStop(1, rgba(c, 0));
          g.fillStyle = lg; g.beginPath(); g.ellipse(0, 0, l, w / 2, 0, 0, TAU); g.fill(); g.restore();
        }
      }
    },
    // a soft dash along x, hot in the middle: drawn stretched along the way a particle moves
    streak(g, c) { const lg = g.createLinearGradient(0, 0, 64, 0); lg.addColorStop(0, rgba(c, 0)); lg.addColorStop(0.55, rgba(c, 0.7)); lg.addColorStop(0.85, rgba(hot(c, 0.7), 1)); lg.addColorStop(1, rgba(c, 0)); g.fillStyle = lg; g.beginPath(); g.ellipse(32, 32, 32, 7, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'destination-in'; const rg = g.createLinearGradient(0, 24, 0, 40); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(0.5, 'rgba(0,0,0,1)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); },
    // a tongue of flame pointing up the sprite
    flame(g, c) {
      g.beginPath(); g.moveTo(32, 1); g.bezierCurveTo(46, 22, 56, 36, 52, 48); g.bezierCurveTo(48, 60, 16, 60, 12, 48); g.bezierCurveTo(8, 36, 18, 22, 32, 1); g.closePath();
      const lg = g.createLinearGradient(0, 64, 0, 0); lg.addColorStop(0, rgba(hot(c, 0.75), 1)); lg.addColorStop(0.35, rgba(c, 0.85)); lg.addColorStop(1, rgba(c, 0)); g.fillStyle = lg; g.fill();
      g.globalCompositeOperation = 'destination-in'; const rg = g.createRadialGradient(32, 44, 4, 32, 36, 34); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(0.7, 'rgba(0,0,0,0.7)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
    },
    // a flame lying along +x, hot at its root on the left: stretched along the way it moves
    tongue(g, c) {
      g.beginPath(); g.moveTo(2, 32); g.bezierCurveTo(14, 14, 36, 20, 63, 32); g.bezierCurveTo(36, 44, 14, 50, 2, 32); g.closePath();
      const lg = g.createLinearGradient(0, 0, 64, 0); lg.addColorStop(0, rgba(hot(c, 0.85), 1)); lg.addColorStop(0.3, rgba(hot(c, 0.3), 0.9)); lg.addColorStop(0.7, rgba(c, 0.5)); lg.addColorStop(1, rgba(c, 0)); g.fillStyle = lg; g.fill();
      g.globalCompositeOperation = 'destination-in'; const rg = g.createLinearGradient(0, 18, 0, 46); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(0.5, 'rgba(0,0,0,1)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
    },
    // a lumpy puff for smoke and dust clouds (three shapes, picked per particle)
    smoke(g, c, v) {
      const R = K.rng(7 + v * 13);
      for (let i = 0; i < 7; i++) { const x = 18 + R() * 28, y = 18 + R() * 28, r = 9 + R() * 12, rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, rgba(c, 0.5)); rg.addColorStop(0.6, rgba(c, 0.25)); rg.addColorStop(1, rgba(c, 0)); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); }
    },
    // a small cut stone: dark and lit facets, a bright edge
    shard(g, c) {
      const P = [[32, 4], [50, 28], [36, 60], [16, 34]];
      g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = rgba(mixRGB(c, [0, 0, 0], 0.45), 1); g.fill();
      g.beginPath(); g.moveTo(32, 4); g.lineTo(50, 28); g.lineTo(30, 32); g.closePath(); g.fillStyle = rgba(hot(c, 0.35), 1); g.fill();
      g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.strokeStyle = rgba(hot(c, 0.7), 0.9); g.lineWidth = 2; g.stroke();
    },
    ring(g, c) { g.strokeStyle = rgba(c, 0.35); g.lineWidth = 9; g.beginPath(); g.arc(32, 32, 24, 0, TAU); g.stroke(); g.strokeStyle = rgba(hot(c, 0.5), 0.95); g.lineWidth = 2.5; g.beginPath(); g.arc(32, 32, 24, 0, TAU); g.stroke(); },
    dust(g, c) { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, rgba(c, 1)); r.addColorStop(0.45, rgba(c, 0.9)); r.addColorStop(0.6, rgba(c, 0)); g.fillStyle = r; g.fillRect(0, 0, 64, 64); },
    // a little glyph: a circle with marks, for magic and sigils
    rune(g, c, v) {
      const R = K.rng(3 + v * 31);
      g.strokeStyle = rgba(hot(c, 0.4), 1); g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.arc(32, 32, 22, 0, TAU); g.stroke();
      for (let i = 0; i < 4; i++) { const a = R() * TAU, b = a + 1 + R() * 2; g.beginPath(); g.moveTo(32 + Math.cos(a) * 14, 32 + Math.sin(a) * 14); g.lineTo(32 + Math.cos(b) * (6 + R() * 8), 32 + Math.sin(b) * (6 + R() * 8)); g.stroke(); }
    },
  };
  const VARS = { smoke: 3, rune: 4 }, SIZE = {};
  V.tex = (name, col, v = 0) => {
    const c = toRGB(col).map((x) => Math.round(x / 8) * 8), key = name + v + ':' + c.join(',');
    let t = TEX[key];
    if (!t) { const N = SIZE[name] || TS; t = cv(N, N); PAINT[name](t.getContext('2d'), c, v, N); TEX[key] = t; }
    return t;
  };
  // a texture of your own: paint(g, rgb, variant, N) on an N×N canvas, drawn once per colour.
  // vars: how many different shapes to draw (each particle picks one)
  V.def = (name, paint, o = {}) => { PAINT[name] = paint; VARS[name] = o.vars || 0; SIZE[name] = o.size || TS; };
  V.rgba = rgba; V.hot = hot;
  const blob = (g, x, y, r, col, a) => { const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, rgba(col, a)); rg.addColorStop(0.5, rgba(col, a * 0.45)); rg.addColorStop(1, rgba(col, 0)); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const edgeFade = (g, N, k = 0.5) => { g.globalCompositeOperation = 'destination-in'; const rg = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(k, 'rgba(0,0,0,0.85)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'source-over'; };
  // a tongue of real fire (it keeps its own colours)
  V.def('blaze', (g, c, v, N) => { const w = (N * 64) / 104; g.drawImage(K.surf.fire(v * 3), (N - w) / 2, 0, w, N); }, { vars: 6, size: 104 });
  // one hard square, as if a screen had lost it
  V.def('pixel', (g, c, v, N) => { g.fillStyle = V.rgba(c, 0.35); g.fillRect(N * 0.1, N * 0.1, N * 0.8, N * 0.8); g.fillStyle = V.rgba(V.hot(c, 0.5), 1); g.fillRect(N * 0.3, N * 0.3, N * 0.4, N * 0.4); });
  // a cloud of gas with knots of light and dark gaps torn through it
  V.def('nebula', (g, c, v, N) => {
    const R = K.rng(17 + v * 29);
    for (let i = 0; i < 11; i++) blob(g, N * (0.22 + 0.56 * R()), N * (0.22 + 0.56 * R()), N * (0.12 + 0.2 * R()), mixRGB(c, hot(c, 0.3), R()), 0.55);
    for (let i = 0; i < 5; i++) blob(g, N * (0.3 + 0.4 * R()), N * (0.3 + 0.4 * R()), N * (0.03 + 0.05 * R()), hot(c, 0.55), 0.7);
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 5; i++) blob(g, N * (0.2 + 0.6 * R()), N * (0.2 + 0.6 * R()), N * (0.06 + 0.1 * R()), [0, 0, 0], 0.45);
    edgeFade(g, N, 0.35);
  }, { size: 128, vars: 4 });
  // a tiny spiral galaxy: a hot core and two arms
  V.def('galaxy', (g, c, v, N) => {
    const m = N / 2, R = K.rng(5 + v * 7);
    blob(g, m, m, N * 0.5, c, 0.25);
    for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 26; i++) {
      const u = i / 26, a = arm * Math.PI + u * 3.6, r = N * (0.05 + 0.38 * u);
      blob(g, m + Math.cos(a) * r, m + Math.sin(a) * r * 0.62, N * (0.07 - 0.04 * u), mixRGB(hot(c, 0.4), c, u), 0.5 * (1 - u * 0.6) * (0.7 + 0.3 * R()));
    }
    blob(g, m, m, N * 0.14, [255, 255, 255], 1);
  }, { vars: 2 });
  // a lump of burning matter
  V.def('ember', (g, c, v, N) => {
    const R = K.rng(3 + v * 11);
    for (let i = 0; i < 5; i++) blob(g, N * (0.38 + 0.24 * R()), N * (0.38 + 0.24 * R()), N * (0.12 + 0.12 * R()), c, 0.7);
    blob(g, N / 2, N / 2, N * 0.16, hot(c, 0.8), 1);
  }, { vars: 3 });
  // a six-armed flake of snow, every arm branched
  V.def('flake', (g, c, v, N) => {
    const m = N / 2, R = K.rng(9 + v * 5);
    g.strokeStyle = rgba(hot(c, 0.6), 1); g.lineCap = 'round'; g.lineWidth = N * 0.045;
    const b1 = 0.35 + 0.2 * R(), b2 = 0.6 + 0.15 * R(), l1 = 0.12 + 0.08 * R(), l2 = 0.08 + 0.06 * R();
    for (let k = 0; k < 6; k++) {
      g.save(); g.translate(m, m); g.rotate((k / 6) * TAU);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -m * 0.88);
      for (const [b, l] of [[b1, l1], [b2, l2]]) { g.moveTo(0, -m * b); g.lineTo(-m * l, -m * (b + l)); g.moveTo(0, -m * b); g.lineTo(m * l, -m * (b + l)); }
      g.stroke(); g.restore();
    }
    g.globalCompositeOperation = 'destination-over'; blob(g, m, m, m, c, 0.45);
  }, { vars: 3 });
  // a soft upright ray: brightest low down, thinning to nothing at the top
  V.def('ray', (g, c, v, N) => {
    const lg = g.createLinearGradient(0, 0, N, 0); lg.addColorStop(0, rgba(c, 0)); lg.addColorStop(0.5, rgba(hot(c, 0.25), 1)); lg.addColorStop(1, rgba(c, 0));
    g.fillStyle = lg; g.fillRect(0, 0, N, N);
    g.globalCompositeOperation = 'destination-in'; const vg = g.createLinearGradient(0, 0, 0, N); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.55, 'rgba(0,0,0,0.75)'); vg.addColorStop(0.9, 'rgba(0,0,0,1)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = vg; g.fillRect(0, 0, N, N);
  });
  // a thin glint: long up and down, short across
  V.def('glint', (g, c, v, N) => {
    const m = N / 2; blob(g, m, m, N * 0.2, hot(c, 0.7), 1);
    g.globalCompositeOperation = 'lighter';
    for (const [w, l] of [[N * 0.03, N * 0.5], [N * 0.025, N * 0.22]]) {
      for (const vert of [1, 0]) {
        const L = vert ? l : l * 0.55, lg = vert ? g.createLinearGradient(m, m - L, m, m + L) : g.createLinearGradient(m - L, m, m + L, m);
        lg.addColorStop(0, rgba(c, 0)); lg.addColorStop(0.5, rgba(hot(c, 0.8), 1)); lg.addColorStop(1, rgba(c, 0)); g.fillStyle = lg;
        g.beginPath(); vert ? g.ellipse(m, m, w, L, 0, 0, TAU) : g.ellipse(m, m, L, w, 0, 0, TAU); g.fill();
      }
    }
  });
  // a curl of smoke or spirit: an S of soft light
  V.def('wisp', (g, c, v, N) => {
    const R = K.rng(21 + v * 3), k = v % 2 ? 1 : -1;
    g.lineCap = 'round';
    for (const [w, a] of [[N * 0.16, 0.18], [N * 0.07, 0.45], [N * 0.025, 0.9]]) {
      g.strokeStyle = rgba(w < N * 0.03 ? hot(c, 0.5) : c, a); g.lineWidth = w;
      g.beginPath(); g.moveTo(N * 0.5, N * 0.92); g.bezierCurveTo(N * (0.5 + 0.35 * k), N * 0.7, N * (0.5 - 0.3 * k), N * (0.35 + 0.1 * R()), N * (0.5 + 0.12 * k), N * 0.08); g.stroke();
    }
    g.globalCompositeOperation = 'destination-in'; const vg = g.createLinearGradient(0, 0, 0, N); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.4, 'rgba(0,0,0,1)'); vg.addColorStop(1, 'rgba(0,0,0,0.3)'); g.fillStyle = vg; g.fillRect(0, 0, N, N);
  }, { vars: 4 });

  // ---------------- the system: one per aura instance ----------------
  const NC = 8; // colour steps along a colour-over-life ramp
  function makeEmitter(o) {
    const e = { o, kind: 'emit', ps: [], acc: Math.random(), bt: 0, tex: o.tex || 'soft', add: o.add === undefined ? 1 : o.add, tc: [] };
    if (o.pick) e.pick = o.pick.map(toRGB);
    else { const cols = (o.color || ['#ffffff']).map(toRGB); e.ramp = []; for (let i = 0; i < NC; i++) e.ramp.push(cols.length > 1 ? seqRGB(cols, i / (NC - 1)) : cols[0]); }
    return e;
  }
  function makeItem(o) {
    if (!o.kind || o.kind === 'emit') return makeEmitter(o);
    const it = { o, kind: o.kind, t: 0, list: [], next: 0 };
    if (o.kind === 'orbit') { it.trails = []; it.ph = []; for (let i = 0; i < (o.n || 1); i++) { it.trails.push([]); it.ph.push(((o.phase || 0) + i / (o.n || 1)) * TAU); } }
    if (o.kind === 'trail') it.pts = [];
    return it;
  }
  // a point in a shape round the origin; returns [offset, outward direction]
  function shapePoint(o, I, h) {
    const s = o.shape || { k: 'point' }, k = s.k || 'point', r = s.r || 0;
    if (k === 'point') return [[0, 0, 0], null];
    // a shape of the layer's own: fn(I, h) → [offset, outward direction or null]
    if (k === 'fn') return s.fn(I, h);
    if (k === 'sphere' || k === 'shell') {
      const u = Math.random() * 2 - 1, a = Math.random() * TAU, q = Math.sqrt(1 - u * u), d = [q * Math.cos(a), q * Math.sin(a), u * (s.fz || 1)];
      const rad = k === 'shell' ? rnd(s.r0 === undefined ? r * 0.85 : s.r0, r) : r * Math.cbrt(Math.random());
      return [[d[0] * rad, d[1] * rad, d[2] * rad], d];
    }
    if (k === 'ring' || k === 'disk') {
      const a = Math.random() * TAU, rad = k === 'ring' ? rnd(s.r0 === undefined ? r * 0.92 : s.r0, r) : r * Math.sqrt(Math.random());
      const ax = s.axis ? s.axis(I, h) : null, ca = Math.cos(a), sa = Math.sin(a);
      if (ax) { const [U, W] = ax; const d = [U[0] * ca + W[0] * sa, U[1] * ca + W[1] * sa, U[2] * ca + W[2] * sa]; return [[d[0] * rad, d[1] * rad, d[2] * rad], d]; }
      return [[ca * rad, sa * rad * (s.fy || 1), (s.h ? rnd(0, s.h) : 0)], [ca, sa, 0]];
    }
    if (k === 'cyl') { const a = s.even ? ((o._n = (o._n || 0) + 1) * 2.39996) % TAU : Math.random() * TAU, rad = rnd(s.r0 || 0, r); return [[Math.cos(a) * rad, Math.sin(a) * rad * (s.fy || 1), rnd(0, s.h || 1)], [Math.cos(a), Math.sin(a), 0]]; }
    return [[0, 0, 0], null];
  }
  function spawn(e, I, h, O) {
    const o = e.o;
    if (o.cap && e.ps.length >= o.cap) return;
    const [off, out] = shapePoint(o, I, h);
    const sp = rr(o.speed, 0), dir = o.dir || 'out';
    let d;
    if (typeof dir === 'function') d = dir(I, h, off).slice();
    else if (Array.isArray(dir)) d = dir.slice();
    else if (dir === 'up') d = [0, 0, 1];
    else if (dir === 'down') d = [0, 0, -1];
    else if (dir === 'tan') { const l = Math.hypot(off[0], off[1]) || 1; d = [-off[1] / l, off[0] / l, 0]; }
    else if (dir === 'in') d = out ? [-out[0], -out[1], -out[2]] : [0, 0, -1];
    else d = out || (() => { const u = Math.random() * 2 - 1, a = Math.random() * TAU, q = Math.sqrt(1 - u * u); return [q * Math.cos(a), q * Math.sin(a), u]; })();
    if (o.spread) { d[0] += rnd(-o.spread, o.spread); d[1] += rnd(-o.spread, o.spread); d[2] += rnd(-o.spread, o.spread); const l = Math.hypot(d[0], d[1], d[2]) || 1; d[0] /= l; d[1] /= l; d[2] /= l; }
    const p = {
      x: off[0], y: off[1], z: off[2], vx: d[0] * sp, vy: d[1] * sp, vz: d[2] * sp,
      age: 0, life: rr(o.life, 1), sj: rr(o.sj, 1), rot: rr(o.rot, 0), vr: rr(o.spin, 0), v: VARS[e.tex] ? Math.floor(Math.random() * VARS[e.tex]) : 0,
      ci: e.pick ? Math.floor(Math.random() * e.pick.length) : 0,
    };
    if (!o.local) { p.x += O[0]; p.y += O[1]; p.z += O[2]; }
    e.ps.push(p);
  }
  // turn v about the unit axis k by angle (cos c, sin s)
  const rot = (v, k, c, s) => {
    const d = (k[0] * v[0] + k[1] * v[1] + k[2] * v[2]) * (1 - c);
    return [v[0] * c + (k[1] * v[2] - k[2] * v[1]) * s + k[0] * d, v[1] * c + (k[2] * v[0] - k[0] * v[2]) * s + k[1] * d, v[2] * c + (k[0] * v[1] - k[1] * v[0]) * s + k[2] * d];
  };
  V.rot = rot;
  // two unit vectors spanning the plane square to n
  V.plane = (n) => {
    const l = Math.hypot(n[0], n[1], n[2]) || 1, N = [n[0] / l, n[1] / l, n[2] / l];
    let U = Math.abs(N[2]) < 0.9 ? [N[1], -N[0], 0] : [1, 0, 0];
    const ul = Math.hypot(U[0], U[1], U[2]); U = [U[0] / ul, U[1] / ul, U[2] / ul];
    if (Math.abs(N[2]) >= 0.9) { const d = U[0] * N[0]; U = [U[0] - d * N[0], -d * N[1], -d * N[2]]; const m = Math.hypot(U[0], U[1], U[2]); U = [U[0] / m, U[1] / m, U[2] / m]; }
    const W = [N[1] * U[2] - N[2] * U[1], N[2] * U[0] - N[0] * U[2], N[0] * U[1] - N[1] * U[0]];
    return [U, W, N];
  };
  const fnv = (v, I, h) => (typeof v === 'function' ? v(I, h) : v);
  function stepEmitter(e, I, h, dt, O) {
    const o = e.o, q = Math.max(0.3, Math.min(1, I.q === undefined ? 1 : I.q));
    if (!(o.hq && q < 0.7)) {
      const w = o.when ? o.when(I, h) : 1;
      if (o.rate && w > 0) { e.acc += dt * o.rate * q * w; while (e.acc >= 1) { e.acc -= 1; spawn(e, I, h, O); } }
      if (o.burst && w > 0) { e.bt -= dt; if (e.bt <= 0) { e.bt = rr(o.burst.every, 1); const n = Math.max(1, Math.round(o.burst.n * q * w)); for (let i = 0; i < n; i++) spawn(e, I, h, O); } }
    }
    const ps = e.ps;
    if (!ps.length) return;
    const acc = o.acc, dr = o.drag ? Math.max(0, 1 - o.drag * dt) : 1, ow = o.orbit || 0, pull = o.pull || 0;
    const cw = Math.cos(ow * dt), sw = Math.sin(ow * dt), ax = o.spinAxis ? fnv(o.spinAxis, I, h) : null;
    const at = o.attract, T = at ? at.to(I, h) : null, tax = at && at.axis ? fnv(at.axis, I, h) : [0, 0, 1];
    const LX = o.local ? O[0] : 0, LY = o.local ? O[1] : 0, LZ = o.local ? O[2] : 0, id = 1 / Math.max(1e-4, dt);
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      p.age += dt;
      if (p.age >= p.life) { ps[i] = ps[ps.length - 1]; ps.pop(); continue; }
      const x0 = p.x, y0 = p.y, z0 = p.z;
      if (T) {
        // pulled toward a point, and swirled round it
        const dx = T[0] - (p.x + LX), dy = T[1] - (p.y + LY), dz = T[2] - (p.z + LZ), dd = Math.hypot(dx, dy, dz) || 1e-4;
        if (at.kill && dd < at.kill) { ps[i] = ps[ps.length - 1]; ps.pop(); continue; }
        const k = (at.k || 4) * dt / dd;
        p.vx += dx * k; p.vy += dy * k; p.vz += dz * k;
        if (at.swirl) { const sk = at.swirl * dt / dd; p.vx += (tax[1] * dz - tax[2] * dy) * sk; p.vy += (tax[2] * dx - tax[0] * dz) * sk; p.vz += (tax[0] * dy - tax[1] * dx) * sk; }
      }
      if (acc) { p.vx += acc[0] * dt; p.vy += acc[1] * dt; p.vz += acc[2] * dt; }
      if (dr !== 1) { p.vx *= dr; p.vy *= dr; p.vz *= dr; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (ow || pull) {
        // swirl round the anchor (about its upright, or about spinAxis), and draw in toward it
        const cx = o.local ? 0 : O[0], cy = o.local ? 0 : O[1], cz = o.local ? 0 : O[2];
        if (ax) {
          let v = rot([p.x - cx, p.y - cy, p.z - cz], ax, cw, sw);
          if (pull) { const l = Math.hypot(v[0], v[1], v[2]) || 1, k = Math.max(0, l - pull * dt) / l; v = [v[0] * k, v[1] * k, v[2] * k]; }
          p.x = cx + v[0]; p.y = cy + v[1]; p.z = cz + v[2];
        } else {
          const rx = p.x - cx, ry = p.y - cy;
          let nx = rx * cw - ry * sw, ny = rx * sw + ry * cw;
          if (pull) { const l = Math.hypot(nx, ny) || 1, k = Math.max(0, l - pull * dt) / l; nx *= k; ny *= k; }
          p.x = cx + nx; p.y = cy + ny;
        }
      }
      // gone once it crosses the edge of a hole, as you see it (skill: radius on the screen)
      if (T && at.skill) { const sx = p.x + LX - T[0], sy = BY(p.y + LY, p.z + LZ) - BY(T[1], T[2]); if (sx * sx + sy * sy < at.skill * at.skill) { ps[i] = ps[ps.length - 1]; ps.pop(); continue; } }
      // how it really moved this frame (for streaks), whatever moved it
      p.ux = (p.x - x0) * id; p.uy = (p.y - y0) * id; p.uz = (p.z - z0) * id;
      p.rot += p.vr * dt;
    }
  }
  // draw sprites with their own transforms, multiplied onto the canvas's current one
  function drawEmitter(ctx, e, I, h, front, O, M) {
    const o = e.o, ps = e.ps;
    if (!ps.length) return;
    ctx.globalCompositeOperation = e.add ? K.ADD : 'source-over';
    const st = o.stretch || 0, al = o.alpha || [0, 1, 1, 0], sz = o.size === undefined ? 0.3 : o.size, ga = o.a === undefined ? 1 : o.a;
    const vis = e.vis === undefined ? 1 : e.vis;
    if (vis <= 0.004) return;
    let xf = false;
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      const x = o.local ? O[0] + p.x : p.x, y = o.local ? O[1] + p.y : p.y, z = o.local ? O[2] + p.z : p.z;
      if (front !== null && (y + (o.zb || 0) >= h.y) !== front) continue;
      const u = p.age / p.life, a = seq(al, u) * ga * vis;
      if (a <= 0.004) continue;
      const s = seq(sz, u) * p.sj;
      if (s <= 0.002) continue;
      const ci = e.pick ? p.ci : Math.min(NC - 1, Math.floor(u * NC)), key = ci * 4 + p.v;
      const img = e.tc[key] || (e.tc[key] = V.tex(e.tex, e.pick ? e.pick[ci] : e.ramp[ci], p.v)), bx = x, by = BY(y, z);
      let ca, sa, sx = s * 2, sy = s * 2;
      if (!st && !p.rot) {
        // upright and unturned: a plain blit, no transform of its own (much cheaper without a GPU)
        if (o.aspect) sy = sx * o.aspect;
        if (xf) { ctx.setTransform(M); xf = false; }
        ctx.globalAlpha = Math.min(1, a);
        ctx.drawImage(img, bx - sx / 2, by - sy / 2, sx, sy);
        continue;
      }
      xf = true;
      if (st) {
        const ux = p.ux === undefined ? p.vx : p.ux, uy = p.uy === undefined ? p.vy : p.uy, uz = p.uz === undefined ? p.vz : p.uz;
        const dx = ux, dy = uy * S - uz * C, l = Math.hypot(dx, dy) || 1e-6;
        ca = dx / l; sa = dy / l; sx = s * 2 + Math.min(o.maxLen || 99, l * st); sy = s * (e.tex === 'streak' || e.tex === 'tongue' ? 1.2 : 2);
      } else { ca = Math.cos(p.rot); sa = Math.sin(p.rot); if (o.aspect) sy = s * 2 * o.aspect; }
      // M · [translate(bx, by) rotate scale]
      const la = ca * sx, lb = sa * sx, lc = -sa * sy, ld = ca * sy;
      ctx.setTransform(M.a * la + M.c * lb, M.b * la + M.d * lb, M.a * lc + M.c * ld, M.b * lc + M.d * ld, M.a * bx + M.c * by + M.e, M.b * bx + M.d * by + M.f);
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(img, -0.5, -0.5, 1, 1);
    }
    ctx.setTransform(M);
    ctx.globalAlpha = 1;
  }

  // ---------------- beams: a curved strip of light between two points ----------------
  const bez = (a, c, b, u) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1], v * v * a[2] + 2 * v * u * c[2] + u * u * b[2]]; };
  function beamPts(o, I, h, a, b, mid, seg) {
    const c = mid || [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], P = [];
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, p = bez(a, c, b, u);
      if (o.jag && i > 0 && i < seg) { const j = o.jag * Math.sin(Math.PI * u); p[0] += rnd(-j, j); p[1] += rnd(-j, j) * 0.6; p[2] += rnd(-j, j); }
      P.push(p);
    }
    return P;
  }
  // a strip drawn in a few runs rather than one stroke per segment: each run takes the width,
  // colour and fade of its middle, so a long trail costs a handful of strokes, not dozens
  function strokeStrip(ctx, P, front, h, wf, colf, alf, runs = 7) {
    const n = P.length - 1;
    if (n < 1) return;
    const g = Math.max(1, Math.round(n / runs));
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let s0 = 0; s0 < n; s0 += g) {
      const s1 = Math.min(n, s0 + g), u = (s0 + s1) / 2 / n, a = alf(u);
      if (a <= 0.004) continue;
      let open = false;
      ctx.beginPath();
      for (let i = s0 + 1; i <= s1; i++) {
        const p = P[i - 1], q = P[i];
        if (((p[1] + q[1]) / 2 >= h.y) !== front) { open = false; continue; }
        if (!open) { ctx.moveTo(p[0], BY(p[1], p[2])); open = true; }
        ctx.lineTo(q[0], BY(q[1], q[2]));
      }
      ctx.strokeStyle = rgba(colf(u), Math.min(1, a)); ctx.lineWidth = wf(u);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
  // one filled ribbon along P, its colour and fade running smoothly from end to end
  function ribbon(ctx, P, front, h, wf, colf, alf) {
    const n = P.length - 1, Q = P.map((p) => [p[0], BY(p[1], p[2])]), a = Q[0], b = Q[n];
    const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1] === a[1] && b[0] === a[0] ? b[1] + 0.01 : b[1]);
    for (let k = 0; k <= 5; k++) g.addColorStop(k / 5, rgba(colf(k / 5), Math.min(1, Math.max(0, alf(k / 5)))));
    ctx.fillStyle = g;
    const side = (i) => (P[i - 1][1] + P[i][1]) / 2 >= h.y;
    for (let i = 1; i <= n; ) {
      if (side(i) !== front) { i++; continue; }
      const i0 = i; while (i <= n && side(i) === front) i++;
      const L = [], R = [];
      for (let k = i0 - 1; k < i; k++) {
        const p = Q[Math.max(0, k - 1)], q = Q[Math.min(n, k + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, w = wf(k / n) / 2;
        L.push([Q[k][0] - (dy / l) * w, Q[k][1] + (dx / l) * w]); R.push([Q[k][0] + (dy / l) * w, Q[k][1] - (dx / l) * w]);
      }
      ctx.beginPath(); L.forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); for (let k = R.length - 1; k >= 0; k--) ctx.lineTo(R[k][0], R[k][1]);
      ctx.closePath(); ctx.fill();
    }
  }
  function drawBeam(ctx, it, I, h, front, P) {
    const o = it.o, cols = (o.color || ['#ffffff']).map(toRGB), W = o.width || [0.3, 0.3], al = o.alpha || 1, f = it.fade === undefined ? 1 : it.fade;
    const wf = (u) => seq(W, u), colf = (u) => seqRGB(cols, u), alf = (u) => seq(al, u) * f;
    ctx.globalCompositeOperation = o.add === 0 ? 'source-over' : K.ADD;
    // a wide beam is laid as soft-edged ribbons: thick strokes would show their round ends as a
    // row of discs all the way along it
    if (!o.jag && Math.max(wf(0), wf(0.5), wf(1)) * (o.glow || 3) > 1.2) {
      const G = o.glow || 3;
      for (const k of [1, 0.87, 0.74, 0.61, 0.48, 0.35, 0.22]) ribbon(ctx, P, front, h, (u) => wf(u) * G * k, colf, (u) => alf(u) * 0.055);
      for (const k of [1, 0.72, 0.46]) ribbon(ctx, P, front, h, (u) => wf(u) * k, colf, (u) => alf(u) * 0.2);
      if (o.core !== 0) for (const k of [0.34, 0.2]) ribbon(ctx, P, front, h, (u) => wf(u) * k, (u) => hot(colf(u), 0.8), (u) => alf(u) * 0.5);
      flowAlong(ctx, it, h, front, P, colf, alf);
      return;
    }
    strokeStrip(ctx, P, front, h, (u) => wf(u) * (o.glow || 3), colf, (u) => alf(u) * 0.18);
    strokeStrip(ctx, P, front, h, wf, colf, (u) => alf(u) * 0.6);
    if (o.core !== 0) strokeStrip(ctx, P, front, h, (u) => wf(u) * 0.3, (u) => hot(colf(u), 0.8), alf);
    flowAlong(ctx, it, h, front, P, colf, alf);
  }
  // pulses running along a beam
  function flowAlong(ctx, it, h, front, P, colf, alf) {
    const o = it.o;
    if (o.flow) {
      const n = o.flow.n || 3, spd = o.flow.speed || 1, s = o.flow.size || 0.5;
      for (let k = 0; k < n; k++) {
        const u = (((it.t * spd + k / n) % 1) + 1) % 1, fi = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(fi)), m = fi - i;
        const p = [P[i][0] + (P[i + 1][0] - P[i][0]) * m, P[i][1] + (P[i + 1][1] - P[i][1]) * m, P[i][2] + (P[i + 1][2] - P[i][2]) * m];
        if ((p[1] >= h.y) !== front) continue;
        const img = V.tex('glow', colf(u));
        ctx.globalAlpha = Math.min(1, alf(u) * Math.sin(Math.PI * u) * 1.2);
        ctx.drawImage(img, p[0] - s, BY(p[1], p[2]) - s, s * 2, s * 2);
      }
      ctx.globalAlpha = 1;
    }
  }

  // ---------------- the system ----------------
  const HF = { y: -Infinity }, HB = { y: Infinity };
  V.sys = (I, layers) => {
    const items = layers.filter(Boolean).map(makeItem);
    const sys = { items, warm: false };
    const anchor = (o, h) => (o.at ? o.at(I, h) : [h.x, h.y, h.z]);
    sys.update = (dt, h) => {
      if (!sys.warm) {
        sys.warm = true;
        for (const it of items) if (it.kind === 'emit' && it.o.prewarm) { const O = anchor(it.o, h); for (let s = 0; s < it.o.prewarm; s += 1 / 15) stepEmitter(it, I, h, 1 / 15, O); }
      }
      for (const it of items) {
        const o = it.o;
        it.t += dt;
        if (it.kind === 'emit') { it.O = anchor(o, h); it.vis = o.vis ? o.vis(I, h) : 1; stepEmitter(it, I, h, dt, it.O); continue; }
        if (o.hq && I.q < 0.7) { it.off = 1; continue; }
        it.off = 0;
        if (o.when) it.fade = o.when(I, h);
        if (it.kind === 'beam') {
          const a = o.from(I, h), b = o.to(I, h), mid = o.mid ? o.mid(I, h, a, b) : null;
          if (!o.jag || it.t >= it.next) { it.P = beamPts(o, I, h, a, b, mid, o.seg || 14); it.next = it.t + (o.flick || 0.06); }
        } else if (it.kind === 'trail') {
          const p = o.at(I, h), pts = it.pts;
          for (const q of pts) q[3] += dt;
          if (!pts.length || pts.length < 2 || pts[1][3] >= 1 / 30) pts.unshift([p[0], p[1], p[2], 0]); else pts[0] = [p[0], p[1], p[2], 0];
          while (pts.length > 2 && pts[pts.length - 1][3] > (o.time || 0.5)) pts.pop();
        } else if (it.kind === 'orbit') {
          const n = o.n || 1, Cn = anchor(o, h);
          it.pos = [];
          for (let i = 0; i < n; i++) {
            it.ph[i] += dt * (o.speed || 1) * (o.speeds ? o.speeds[i] : 1);
            const r = Array.isArray(o.r) ? o.r[i % o.r.length] : o.r || 2, tl = (o.tilt || 0) + (o.tilts ? o.tilts[i % o.tilts.length] : 0), spin = (o.yaw || 0) + (o.yaws ? o.yaws[i % o.yaws.length] : 0);
            const a = it.ph[i], lx = Math.cos(a) * r, ly = Math.sin(a) * r * Math.cos(tl), lz = Math.sin(a) * r * Math.sin(tl);
            const p = [Cn[0] + lx * Math.cos(spin) - ly * Math.sin(spin), Cn[1] + lx * Math.sin(spin) + ly * Math.cos(spin), Cn[2] + lz + (o.bob || 0) * Math.sin(it.t * 1.7 + i)];
            it.pos.push(p);
            const tr = it.trails[i]; for (const q of tr) q[3] += dt;
            if (tr.length < 2 || tr[1][3] >= 1 / 30) tr.unshift([p[0], p[1], p[2], 0]); else tr[0] = [p[0], p[1], p[2], 0];
            while (tr.length > 2 && tr[tr.length - 1][3] > (o.trail ? o.trail.time || 0.5 : 0)) tr.pop();
          }
        } else if (it.kind === 'ring' || it.kind === 'arc') {
          if (o.fire ? o.fire(I, h) : it.t >= it.next) {
            it.next = it.t + rr(o.every, 1);
            const O = anchor(o, h);
            if (it.kind === 'ring') it.list.push({ age: 0, O, ax: o.axis ? o.axis(I, h) : [[1, 0, 0], [0, 1, 0]] });
            else for (let k = 0; k < (o.n || 1); k++) { const [a, b] = o.ends(I, h, O); it.list.push({ age: 0, a, b, P: beamPts(o, I, h, a, b, null, o.seg || 9) }); }
          }
          for (const r of it.list) { r.age += dt; if (o.local && it.kind === 'ring') r.O = anchor(o, h); if (it.kind === 'arc' && o.jag && Math.random() < dt * 20) r.P = beamPts(o, I, h, r.a, r.b, null, o.seg || 9); }
          it.list = it.list.filter((r) => r.age < (o.life || 1));
        }
      }
    };
    // pass: ground | back | front | solidBack | solidFront. under: 1 = before the signature's own
    // drawing for this pass, 0 = after it. A layer with ground: 1 lies on the floor (whole, out of the
    // bloom); solid: 1 is matter drawn outside the bloom; under: 1 sits beneath the main piece.
    // Light (additive layers that aren't on the floor or under the main piece) is drawn after the
    // night has been laid over the world, so it glows in the dark the way light should: the half
    // behind you goes into a layer of its own, your body (and any solid piece the signature names in
    // occlude) is cut out of it, and it is added on; the half in front is drawn straight on top.
    const lightOf = (o, kind) => !o.ground && !o.under && !o.solid && o.add !== 0 && kind !== 'sigil';
    const glowsLate = () => A.FX.V.late !== false && !(I.q < 0.5);
    sys.draw = (ctx, h, pass, under) => {
      if (pass === 'post') { if (under === 0 && glowsLate()) drawLate(ctx, h); return; }
      const solidPass = pass === 'solidBack' || pass === 'solidFront', late = glowsLate();
      const M = ctx.getTransform();
      ctx.save();
      for (const it of items) {
        const o = it.o;
        if (it.off) continue;
        const isGround = !!o.ground;
        if ((pass === 'ground') !== isGround) continue;
        if (!isGround) {
          if (!!o.solid !== solidPass) continue;
          if (!solidPass && !!o.under !== !!under) continue;
          if (late && lightOf(o, it.kind)) continue;
        } else if (under === 0) continue;
        drawItem(ctx, it, h, pass, pass === 'front' || pass === 'solidFront', M);
      }
      ctx.restore();
    };
    const EM = document.createElement('canvas'), EMX = EM.getContext('2d');
    function drawLate(ctx, h) {
      const cv = ctx.canvas, W = cv.width, H = cv.height, M = ctx.getTransform();
      if (!(M.a > 0) || M.b || M.c) return;
      const sg = I.sig || {}, rc = sg.reach || {}, rx = rc.rx || 15, up = rc.up || 28, dn = rc.dn || 7;
      const x0 = Math.max(0, Math.floor((h.x - rx) * M.a + M.e)), x1 = Math.min(W, Math.ceil((h.x + rx) * M.a + M.e));
      const y0 = Math.max(0, Math.floor(BY(h.y, h.z + up) * M.d + M.f)), y1 = Math.min(H, Math.ceil((BY(h.y, h.z) + dn) * M.d + M.f));
      const w = x1 - x0, hg = y1 - y0;
      if (w < 2 || hg < 2) return;
      const all = items.filter((it) => !it.off && lightOf(it.o, it.kind));
      if (!all.length) return;
      const lights = all.filter((it) => !it.o.lo), soft = all.filter((it) => it.o.lo);
      // the layer is only as big as the aura's reach (a canvas drawn as an image is copied whole)
      const nw = Math.ceil(w / 64) * 64, nh = Math.ceil(hg / 64) * 64;
      if (EM.width < nw || EM.height < nh || EM.width > nw * 1.6 || EM.height > nh * 1.6) { EM.width = nw; EM.height = nh; }
      const lf = (I.lift || 0) * (I.mant && I.mant.o && I.mant.o.lift !== undefined ? I.mant.o.lift : 1);
      const MO = new DOMMatrix([M.a, M.b, M.c, M.d, M.e - x0, M.f - y0]), ML = MO.translate(0, -lf * C);
      // behind you, into its own layer
      EMX.setTransform(1, 0, 0, 1, 0, 0); EMX.globalCompositeOperation = 'source-over'; EMX.globalAlpha = 1;
      EMX.clearRect(0, 0, w, hg);
      EMX.save(); EMX.beginPath(); EMX.rect(0, 0, w, hg); EMX.clip();
      EMX.setTransform(ML); EMX.lineWidth = ctx.lineWidth;
      for (const it of lights) drawItem(EMX, it, h, 'back', false, ML);
      // your body and the solid pieces in front of it take it out again
      EMX.setTransform(ML); EMX.globalCompositeOperation = 'destination-out'; EMX.globalAlpha = 1;
      if (sg.occlude) { try { sg.occlude(EMX, I, h); } catch (e) { console.error('occlude', e); } }
      EMX.setTransform(MO);
      if (h.faces && h.faces.length && A.R.drawSilhouette) A.R.drawSilhouette(EMX, h.faces, '#000');
      // in front of you, on top
      EMX.globalCompositeOperation = 'source-over'; EMX.setTransform(ML);
      for (const it of lights) drawItem(EMX, it, h, 'front', true, ML);
      EMX.restore();
      if (soft.length) softPass(soft, h, ML, MO, w, hg);
      // at night it is pure light, added on; by day it is laid on like paint, so its colours hold on
      // bright ground instead of washing out to white (only while dusk turns is it both at once)
      const B = A.Biomes, dk = h.preview ? 1 : B && B.darkness ? B.darkness() : 1;
      const em = sg.emission !== undefined ? sg.emission : Math.min(1, Math.max(0, (dk - 0.15) / 0.3));
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (em < 0.99) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1 - em; ctx.drawImage(EM, 0, 0, w, hg, x0, y0, w, hg); }
      if (em > 0.01) { ctx.globalCompositeOperation = K.ADD; ctx.globalAlpha = em; ctx.drawImage(EM, 0, 0, w, hg, x0, y0, w, hg); }
      ctx.restore();
    }
    // soft layers (lo: 1, big clouds and hazes) are drawn at a quarter of the resolution, your body
    // cut out of the half behind you there too, and laid into the light layer in one go: they are
    // blurred by nature, so nothing is lost, and they cost a sixteenth of the pixels
    const LO = document.createElement('canvas'), LOX = LO.getContext('2d'), LK = 0.25;
    function softPass(list, h, ML, MO, w, hg) {
      const lw = Math.ceil(w * LK) + 2, lh = Math.ceil(hg * LK) + 2, sg = I.sig || {};
      if (LO.width < lw || LO.height < lh || LO.width > lw * 1.6 || LO.height > lh * 1.6) { LO.width = lw; LO.height = lh; }
      LOX.setTransform(1, 0, 0, 1, 0, 0); LOX.globalCompositeOperation = 'source-over'; LOX.globalAlpha = 1;
      LOX.clearRect(0, 0, lw, lh);
      const LKM = new DOMMatrix([LK, 0, 0, LK, 0, 0]), MS = LKM.multiply(ML);
      LOX.setTransform(MS);
      for (const it of list) drawItem(LOX, it, h, 'back', false, MS);
      LOX.globalCompositeOperation = 'destination-out'; LOX.globalAlpha = 1;
      if (sg.occlude) { try { sg.occlude(LOX, I, h); } catch (e) { console.error('occlude', e); } }
      LOX.setTransform(LKM.multiply(MO));
      if (h.faces && h.faces.length && A.R.drawSilhouette) A.R.drawSilhouette(LOX, h.faces, '#000');
      LOX.globalCompositeOperation = 'source-over'; LOX.setTransform(MS);
      for (const it of list) drawItem(LOX, it, h, 'front', true, MS);
      EMX.save(); EMX.setTransform(1, 0, 0, 1, 0, 0); EMX.globalCompositeOperation = K.ADD; EMX.globalAlpha = 1;
      EMX.drawImage(LO, 0, 0, lw - 2, lh - 2, 0, 0, (lw - 2) / LK, (lh - 2) / LK);
      EMX.restore();
    }
    function drawItem(ctx, it, h, pass, front, M) {
        const o = it.o, isGround = !!o.ground;
        // side: -1 keeps the whole layer behind you, 1 in front (for pieces hung in the plane of
        // the screen, where the split by depth would cut them in two)
        const hh = o.side ? (o.side > 0 ? HF : HB) : h;
        if (it.kind === 'emit') { drawEmitter(ctx, it, I, hh, isGround ? null : front, it.O || [h.x, h.y, h.z], M); return; }
        const f = it.fade === undefined ? 1 : it.fade;
        if (f <= 0.004) return;
        if (it.kind === 'glow') {
          const O = anchor(o, h);
          if (!isGround && ((O[1] + (o.zb || 0) >= hh.y) !== front)) return;
          ctx.globalCompositeOperation = o.add === 0 ? 'source-over' : K.ADD;
          const r = seq(o.r || 2, 0) * (1 + (o.pulse ? o.pulse[0] * Math.sin(it.t * o.pulse[1]) : 0));
          ctx.globalAlpha = Math.min(1, (o.alpha === undefined ? 0.5 : o.alpha) * f);
          if (isGround) { ctx.save(); K.ground(ctx, O[0], O[1], O[2]); ctx.drawImage(V.tex(o.tex || 'soft', o.color || '#ffffff'), -r, -r, r * 2, r * 2); ctx.restore(); }
          else { const sy = o.sy || 1; ctx.drawImage(V.tex(o.tex || 'soft', o.color || '#ffffff'), O[0] - r, BY(O[1], O[2]) - r * sy, r * 2, r * 2 * sy); }
          ctx.globalAlpha = 1;
        } else if (it.kind === 'beam') {
          if (it.P) drawBeam(ctx, it, I, hh, front, it.P);
        } else if (it.kind === 'trail') {
          const pts = it.pts, cols = (o.color || ['#ffffff']).map(toRGB), W = o.width || [0.3, 0];
          if (pts.length > 1) {
            ctx.globalCompositeOperation = o.add === 0 ? 'source-over' : K.ADD;
            const al = o.alpha || [1, 0];
            strokeStrip(ctx, pts, front, hh, (u) => seq(W, u) * (o.glow || 2.5), (u) => seqRGB(cols, u), (u) => seq(al, u) * 0.2 * f);
            strokeStrip(ctx, pts, front, hh, (u) => seq(W, u), (u) => seqRGB(cols, u), (u) => seq(al, u) * f);
          }
        } else if (it.kind === 'orbit') {
          if (!it.pos) return;
          const b = o.body || {}, bc = b.color || '#ffffff';
          for (let i = 0; i < it.pos.length; i++) {
            if (o.trail) {
              const tr = it.trails[i], tc = (o.trail.color || [bc]).map(toRGB), TW = o.trail.width || [0.25, 0];
              if (tr.length > 1) {
                ctx.globalCompositeOperation = o.trail.add === 0 ? 'source-over' : K.ADD;
                const tal = o.trail.alpha || [0.9, 0];
                strokeStrip(ctx, tr, front, hh, (u) => seq(TW, u) * 3, (u) => seqRGB(tc, u), (u) => seq(tal, u) * 0.18 * f);
                strokeStrip(ctx, tr, front, hh, (u) => seq(TW, u), (u) => seqRGB(tc, u), (u) => seq(tal, u) * f);
              }
            }
            const p = it.pos[i];
            if ((p[1] >= hh.y) !== front) continue;
            if (o.body === false) continue;
            if (o.draw) { o.draw(ctx, p, i, I, h, it); continue; }
            ctx.globalCompositeOperation = b.add === 0 ? 'source-over' : K.ADD;
            const s = b.size || 0.4, img = V.tex(b.tex || 'glow', Array.isArray(bc) && typeof bc[0] !== 'number' ? bc[i % bc.length] : bc);
            ctx.globalAlpha = f; ctx.drawImage(img, p[0] - s, BY(p[1], p[2]) - s, s * 2, s * 2); ctx.globalAlpha = 1;
          }
        } else if (it.kind === 'ring') {
          for (const r of it.list) {
            const k = r.age / (o.life || 1), rad = seq(o.r || [0.5, 4], k), a = seq(o.alpha || [0.8, 0], k) * f, w = seq(o.width || [0.2, 0.05], k);
            if (a <= 0.004) continue;
            const [U, W2] = r.ax, col = seqRGB((o.color || ['#ffffff']).map(toRGB), k);
            ctx.globalCompositeOperation = o.add === 0 ? 'source-over' : K.ADD;
            if (isGround) {
              ctx.save(); K.ground(ctx, r.O[0], r.O[1], r.O[2]);
              ctx.strokeStyle = rgba(col, a * 0.25); ctx.lineWidth = w * 3; ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.stroke();
              ctx.strokeStyle = rgba(hot(col, 0.4), a); ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.stroke();
              ctx.restore();
            } else {
              for (const [ww, aa, hc] of [[3, 0.25, 0], [1, 1, 0.4]]) {
                ctx.strokeStyle = rgba(hot(col, hc), a * aa); ctx.lineWidth = w * ww; ctx.beginPath();
                K.ring3(ctx, r.O[0], r.O[1], r.O[2], rad, U, W2, front, hh.y, 40); ctx.stroke();
              }
            }
          }
        } else if (it.kind === 'arc') {
          for (const r of it.list) {
            const k = r.age / (o.life || 0.3), fl = (Math.sin(r.age * 60) > -0.3 ? 1 : 0.35) * (1 - k);
            drawBeam(ctx, { o, t: it.t, fade: fl * f }, I, hh, front, r.P);
          }
        } else if (it.kind === 'sigil') {
          if (!isGround) return;
          const O = anchor(o, h), img = sigilTex(o);
          ctx.globalCompositeOperation = o.add === 0 ? 'source-over' : K.ADD;
          ctx.save(); K.ground(ctx, O[0], O[1], O[2]); ctx.rotate(it.t * (o.spin || 0.2));
          const r = o.r || 2.5, pa = o.pulse ? 1 + o.pulse[0] * Math.sin(it.t * o.pulse[1]) : 1;
          ctx.globalAlpha = Math.min(1, (o.alpha === undefined ? 0.7 : o.alpha) * f * pa);
          ctx.drawImage(img, -r, -r, r * 2, r * 2);
          ctx.restore(); ctx.globalAlpha = 1;
        } else if (it.kind === 'band') {
          // a ring that stays: a halo or a belt of dust, round in 3D, split in front of and behind you
          const O = anchor(o, h), ax = o.axis(I, h), col = toRGB(o.color || '#ffffff'), a = (o.alpha === undefined ? 0.5 : o.alpha) * f;
          ctx.globalCompositeOperation = o.add === 0 ? 'source-over' : K.ADD;
          for (const [ww, aa, hc] of [[o.glow || 4, 0.16, 0], [1, 0.7, 0.35]]) {
            ctx.strokeStyle = rgba(hot(col, hc), a * aa); ctx.lineWidth = (o.width || 0.1) * ww; ctx.beginPath();
            K.ring3(ctx, O[0], O[1], O[2], seq(o.r || 3, 0), ax[0], ax[1], front, hh.y, 72); ctx.stroke();
          }
        } else if (it.kind === 'draw') {
          ctx.save(); o.draw(ctx, I, h, pass, it); ctx.restore();
        }
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    return sys;
  };
  // ground emitters draw in the ground pass, everything else in back/front
  // (set ground: 1 on a layer to keep it on the floor and out of the bloom)

  // a floor sigil: rings, ticks and glyphs, drawn once in white-hot colour
  const SIGIL = {};
  function sigilTex(o) {
    const col = toRGB(o.color || '#ffffff'), key = (o.style || 'runes') + col.join(',') + (o.seed || 0);
    if (SIGIL[key]) return SIGIL[key];
    const N = 256, c = cv(N, N), g = c.getContext('2d'), R = K.rng(11 + (o.seed || 0)), m = N / 2;
    g.translate(m, m); g.lineCap = 'round';
    const line = (w, a, cc = col) => { g.lineWidth = w; g.strokeStyle = rgba(cc, a); };
    if (o.style === 'swirl') {
      for (let k = 0; k < 5; k++) {
        line(3 + k, 0.5 - k * 0.07); g.beginPath();
        for (let i = 0; i <= 80; i++) { const u = i / 80, a = u * 5 + (k / 5) * TAU, r = (0.12 + u * 0.86) * m; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
        g.stroke();
      }
    } else {
      for (const [r, w, a] of [[0.97, 3, 0.9], [0.9, 1.5, 0.7], [0.62, 2.5, 0.8], [0.56, 1, 0.5], [0.28, 2, 0.7]]) { line(w, a); g.beginPath(); g.arc(0, 0, r * m, 0, TAU); g.stroke(); }
      line(2, 0.8);
      for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, l = i % 4 ? 0.04 : 0.08; g.beginPath(); g.moveTo(Math.cos(a) * 0.9 * m, Math.sin(a) * 0.9 * m); g.lineTo(Math.cos(a) * (0.9 - l) * m, Math.sin(a) * (0.9 - l) * m); g.stroke(); }
      // glyphs in the band
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU, cx = Math.cos(a) * 0.74 * m, cy = Math.sin(a) * 0.74 * m;
        g.save(); g.translate(cx, cy); g.rotate(a + Math.PI / 2); line(2, 0.85);
        for (let s = 0; s < 3; s++) { const x0 = (R() - 0.5) * 14, y0 = (R() - 0.5) * 14, x1 = (R() - 0.5) * 14, y1 = (R() - 0.5) * 14; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
        g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.stroke(); g.restore();
      }
      // a star across the middle
      line(1.5, 0.7); g.beginPath();
      for (let i = 0; i <= 6; i++) { const a = (i * 2 / 6) * TAU * 1.5 - Math.PI / 2, r = 0.56 * m; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      g.stroke();
    }
    // soft glow under the lines
    const r2 = g.createRadialGradient(0, 0, 0, 0, 0, m); r2.addColorStop(0, rgba(col, 0.25)); r2.addColorStop(0.6, rgba(col, 0.08)); r2.addColorStop(1, rgba(col, 0));
    g.globalCompositeOperation = 'destination-over'; g.fillStyle = r2; g.fillRect(-m, -m, N, N);
    return (SIGIL[key] = c);
  }
})();
