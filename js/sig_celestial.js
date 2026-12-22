'use strict';
/* Aurafall — hand-built signatures for the Paradox and Celestial auras. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C, R = A.R;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

  // =====================================================================
  // THE LAST LIGHT — every other light has gone out. You are the one that stayed, and all that was
  // ever bright is coming home to you. Three pairs of wings open from your back, alight from root
  // to tip and shedding it; a halo of old gold turns behind your head; the last five suns go round
  // you on great crossing tracks, burning trails across the dark; and the light stands up out of
  // the ground all about you, and goes on up for ever.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V;
    V.def('feather', (g, c, v, N) => {
      const m = N / 2, k = v ? 1 : -1;
      g.save(); g.translate(m, m); g.rotate(-0.5);
      const lg = g.createLinearGradient(-m, 0, m, 0);
      lg.addColorStop(0, V.rgba(V.hot(c, 0.6), 0.2)); lg.addColorStop(0.3, V.rgba(V.hot(c, 0.4), 0.95)); lg.addColorStop(1, V.rgba(c, 0.85));
      g.fillStyle = lg;
      g.beginPath(); g.moveTo(-m * 0.85, 0); g.bezierCurveTo(-m * 0.3, -m * 0.3 * k, m * 0.5, -m * 0.32 * k, m * 0.9, -m * 0.04 * k);
      g.bezierCurveTo(m * 0.5, m * 0.2 * k, -m * 0.2, m * 0.22 * k, -m * 0.85, 0); g.closePath(); g.fill();
      g.strokeStyle = V.rgba([255, 255, 255], 0.9); g.lineWidth = N * 0.025; g.beginPath(); g.moveTo(-m * 0.9, 0); g.quadraticCurveTo(0, -m * 0.06 * k, m * 0.88, -m * 0.04 * k); g.stroke();
      g.restore();
    }, { vars: 2 });
    // light standing off the sun in long uneven rays
    const RAYT = () => F.tex('llrays', 256, 256, (u, v) => {
      const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return null;
      const cx = x / (r || 1), cy = y / (r || 1), a = Math.pow(F.ridge(cx * 3.2 + 9, cy * 3.2 + 9, 4, 3), 3.2) * 1.5 + 0.1 * F.noise(cx * 14, cy * 14, 2), b = a * Math.pow(1 - r, 1.35) * cl(r * 5);
      return [255, 214 - 50 * r, 140 - 90 * r, cl(b * 1.5)];
    });
    // ---- feathers: a real vane with barbs, cream at the root, gold, and copper at the tip
    const QUILL = (n) => F.canvas('llquill' + n, 200, 52, (g, W, H) => {
      const m = H / 2, tip = n ? 0.9 : 1, path = () => { g.beginPath(); g.moveTo(2, m - 3); g.bezierCurveTo(W * 0.18, m - 20, W * 0.62 * tip, 1, W - 5, m - 5); g.quadraticCurveTo(W, m, W - 7, m + 6); g.bezierCurveTo(W * 0.66, H - 4, W * 0.2, m + 21, 2, m + 3); g.closePath(); };
      const lg = g.createLinearGradient(0, 0, W, 0); for (const [k, c] of n ? [[0, '#fff2d0'], [0.55, '#ffd684'], [1, '#f0a038']] : [[0, '#ffe4ac'], [0.38, '#ffc455'], [0.7, '#ff9620'], [0.9, '#f2600e'], [1, '#c23808']]) lg.addColorStop(k, c);
      path(); g.fillStyle = lg; g.fill(); g.save(); path(); g.clip();
      const sh = g.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(255,255,255,0.42)'); sh.addColorStop(0.48, 'rgba(255,255,255,0)'); sh.addColorStop(0.52, 'rgba(110,50,10,0.32)'); sh.addColorStop(1, 'rgba(110,50,10,0.08)'); g.fillStyle = sh; g.fillRect(0, 0, W, H);
      g.lineWidth = 2.4; for (let x = 6; x < W; x += 9) { g.strokeStyle = x % 2 ? 'rgba(150,64,8,0.2)' : 'rgba(255,236,170,0.3)'; g.beginPath(); g.moveTo(x, m); g.quadraticCurveTo(x + 14, m - 8, x + 24, m - 25); g.moveTo(x, m); g.quadraticCurveTo(x + 14, m + 8, x + 24, m + 25); g.stroke(); }
      g.restore(); path(); g.strokeStyle = 'rgba(255,214,120,0.55)'; g.lineWidth = 1.6; g.stroke();
      g.strokeStyle = '#fffdf2'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, m); g.quadraticCurveTo(W * 0.5, m - 2, W - 12, m); g.stroke();
    });
    const ARM = [[0.1, 0.2], [1.0, 2.3], [3.0, 3.3], [5.2, 2.0]];
    const armAt = (s) => { const a = 1 - s, b = [a * a * a, 3 * a * a * s, 3 * a * s * s, s * s * s]; return [0, 1].map((k) => b.reduce((q, w, i) => q + w * ARM[i][k], 0)); };
    const FLIGHT = [], COVERT = [], HULL = [];
    for (let i = 0; i < 14; i++) { const s = 0.05 + 0.95 * (i / 13); FLIGHT.push({ s, p: armAt(s), a: -1.72 + 1.42 * Math.pow(s, 1.25), len: 2.1 + 1.4 * Math.sin(s * 2.4), w: 0.66 + 0.12 * s, i }); }
    for (let i = 0; i < 11; i++) { const s = 0.02 + 0.86 * (i / 10); COVERT.push({ s, p: armAt(s), a: -1.62 + 1.3 * Math.pow(s, 1.2), len: 1.15 + 0.6 * s, w: 0.56, i }); }
    for (let i = 0; i <= 10; i++) HULL.push(armAt(i / 10));
    for (let i = FLIGHT.length - 1; i >= 0; i--) { const f = FLIGHT[i], e = FLIGHT[i - 1], at = (q, k) => [q.p[0] + Math.cos(q.a) * q.len * k, q.p[1] + Math.sin(q.a) * q.len * k]; HULL.push(at(f, 0.97)); if (e) { const a = at(f, 0.74), b = at(e, 0.74); HULL.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); } }
    // the three pairs: low, high and the great middle one; how they are turned in their plane, how
    // big, how far folded back, and how far behind in the beat
    const PAIRS = [{ rot: -0.82, sc: 1.2, sw: 0.62, z: -0.75, lag: 0.3 }, { rot: 0.5, sc: 1.5, sw: 0.42, z: 0.3, lag: 0.16 }, { rot: -0.1, sc: 1.8, sw: 0.16, z: 0, lag: 0 }];
    const wingFrame = (I, h, side, q) => {
      const st = I.st, b = K.chest(h, -0.45, 0.35), op = st.open + 0.5 * st.beat;
      return { z: b[2] + q.z, W: K.wingPlane({ x: b[0], y: b[1], yaw: h.yaw }, side, b[2] + q.z, { sweep: q.sw + 0.3 - op * 0.35, v: 1.2, back: 0.2, spread: 0.3 }), sc: q.sc * (0.86 + 0.18 * op), rot: q.rot + 0.05 * Math.sin(I.t * 1.1 - q.lag * 4) + 0.3 * K.ease(cl(st.beat * 1.4 - q.lag)) };
    };
    function wings(ctx, I, h, front) {
      const st = I.st, t = I.t, M = ctx.getTransform(), px = Math.hypot(M.a, M.b) * 1.4, Q0 = V.fit(QUILL(0), 3.4 * px, 0.74 * px), Q1 = V.fit(QUILL(1), 1.6 * px, 0.56 * px);
      for (const q of PAIRS) for (const side of [-1, 1]) {
        const f = wingFrame(I, h, side, q); if (f.W.front !== front) continue;
        ctx.save(); ctx.transform(...f.W.m); ctx.scale(f.sc, f.sc); ctx.rotate(f.rot);
        for (const [set, im] of [[FLIGHT, Q0], [COVERT, Q1]]) for (const e of set) { ctx.save(); ctx.translate(e.p[0], e.p[1]); ctx.rotate(e.a + Math.sin(t * 1.6 - e.i * 0.45 - q.lag * 6) * 0.035 + st.beat * 0.1 * e.s); ctx.drawImage(im, 0, -e.w / 2, e.len, e.w); ctx.restore(); }
        ctx.lineCap = 'round'; F.metal(ctx, (g) => { g.moveTo(...ARM[0]); g.bezierCurveTo(...ARM[1], ...ARM[2], ...ARM[3]); }, 0.17);
        ctx.restore();
      }
    }
    // a point on a wing in the world: k of the way along feather e
    const WP = (I, h, side, q, e, k) => { const f = wingFrame(I, h, side, q), a = e.a, x0 = (e.p[0] + Math.cos(a) * e.len * k) * f.sc, y0 = (e.p[1] + Math.sin(a) * e.len * k) * f.sc, c = Math.cos(f.rot), s = Math.sin(f.rot), u = x0 * c - y0 * s, v = x0 * s + y0 * c, W = f.W; return [W.x0 + W.ox * u, W.y0 + W.oy * u, f.z + 1.2 * v]; };
    const anyWing = (k0, k1) => (I, h) => { const O = [h.x, h.y, h.z], q = PAIRS[(Math.random() * 3) | 0], e = FLIGHT[(Math.random() * FLIGHT.length) | 0], p = WP(I, h, Math.random() < 0.5 ? -1 : 1, q, e, A.rnd(k0, k1)); return [[p[0] - O[0], p[1] - O[1], p[2] - O[2]], [0, 0, 1]]; };
    const TIP = (side, n) => (I, h) => WP(I, h, side, PAIRS[n], FLIGHT[FLIGHT.length - 1], 0.95);
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], EE = (I) => I.st.E, E = (h) => [h.x, h.y - 1.1, h.z + 7.6], GOLD = ['#ffcc60', '#ffa020', '#ff6410', '#9a2004'], FACE = () => V.plane([0, C, S]);
    const COR = F.ramp([[0, '#8a3206'], [0.35, '#f08a20'], [0.7, '#ffcf70'], [1, '#fff8dc']]);
    // light running out along the feathers, wave after wave
    function wingFire(ctx, I, h, pass) {
      const st = I.st, t = I.t, im = V.tex('tongue', '#ff9a24'), im2 = V.tex('tongue', '#ffd070'); K.add(ctx);
      for (const q of PAIRS) for (const side of [-1, 1]) {
        const f = wingFrame(I, h, side, q); if (f.W.front !== (pass === 'front')) continue; ctx.save(); ctx.transform(...f.W.m); ctx.scale(f.sc, f.sc); ctx.rotate(f.rot);
        for (const e of FLIGHT) { const w = Math.pow(Math.max(0, Math.sin(t * 2.6 - e.i * 0.42 - q.lag * 8)), 3), a = 0.4 + 0.5 * w + 0.4 * st.beat; ctx.save(); ctx.translate(e.p[0], e.p[1]); ctx.rotate(e.a + Math.sin(t * 1.6 - e.i * 0.45 - q.lag * 6) * 0.035 + st.beat * 0.1 * e.s); ctx.globalAlpha = Math.min(1, a); ctx.drawImage(w > 0.4 ? im2 : im, 0, -e.w * 0.7, e.len * (1.12 + 0.2 * w), e.w * 1.4); ctx.restore(); }
        ctx.restore();
      }
      K.norm(ctx);
    }
    // what stands behind your head: rays, and the fire round where the sun was
    function core(ctx, I, h, pass) {
      if (pass !== 'back') return; const st = I.st, t = I.t, x = st.E[0], y = BY(st.E[1], st.E[2]), b = 1 + 0.03 * Math.sin(t * 1.7) + 0.14 * st.beat; K.add(ctx);
      for (const [r, w, a] of [[14.5, 0.05, 0.44], [10.5, -0.075, 0.3]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * w + r); ctx.globalAlpha = a * (0.8 + 0.2 * Math.sin(t * 0.9 + r)) + 0.3 * st.beat; ctx.drawImage(RAYT(), -r * b, -r * b, r * 2 * b, r * 2 * b); ctx.restore(); }
      for (const [w, k, a] of [[0.12, 1, 0.6]]) { const q = 4.1 * k * b; ctx.save(); ctx.translate(x, y); ctx.rotate(t * w); ctx.globalAlpha = a; ctx.drawImage(F.corona('ll', 0.4, COR, 3), -q, -q, q * 2, q * 2); ctx.restore(); }
      K.norm(ctx);
    }
    const SUNS = { r: [9.6, 8.2, 10.6, 7.6, 9.2], tl: [0.22, 0.8, -0.42, 1.12, -0.9], yw: [0.2, 1.4, -0.7, 2.3, 0.9], w: [1.25, -1.45, 1.1, 1.6, -1.3] };
    const llVfx = () => [
      // behind it all
      { lo: 1, hq: 1, kind: 'glow', side: -1, at: EE, r: 13, color: '#ff7a14', alpha: 0.3, pulse: [0.05, 1.1] },
      { lo: 1, hq: 1, side: -1, local: 1, at: B(6), shape: { k: 'disk', r: 7 }, rate: 7, prewarm: 4, life: [2.6, 4], speed: [0.5, 1.6], dir: 'up', spread: 0.7, tex: 'vapor', size: [2.4, 4.6, 6], alpha: [0, 0.2, 0.13, 0], color: ['#ffb040', '#ff6a14', '#7a1c06'], rot: [0, TAU], spin: [-0.35, 0.35] },
      { lo: 1, kind: 'draw', draw: core },
      { kind: 'glow', side: -1, at: EE, tex: 'halo', v: 0, r: 6.6, spin: 0.22, color: '#ff9c1c', alpha: 0.9 },
      { lo: 2, kind: 'glow', side: -1, at: EE, tex: 'flare', v: 1, r: 8, spin: 0.1, color: '#ffa428', alpha: 0.85, pulse: [0.12, 2.3] },
      // light standing up out of the ground, all round you
      ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ hq: i % 2, kind: 'beam', tex: 'flow', v: i % 2, tile: 8, scroll: 9 + i * 0.9, seg: 16, from: (I, h) => { const a = (i / 7) * TAU + I.t * 0.16, r = 6.4 + 2.4 * A.hash(i * 3.3); return [h.x + Math.cos(a) * r, h.y + Math.sin(a) * r * 0.92, h.z]; }, to: (I, h) => { const a = (i / 7) * TAU + I.t * 0.16, r = 6.4 + 2.4 * A.hash(i * 3.3); return [h.x + Math.cos(a) * r * 0.86, h.y + Math.sin(a) * r * 0.8, h.z + 25]; }, width: [2.1, 1.7, 1], color: ['#ffa826', '#ff7a12', '#e84a04'], alpha: [0.2, 0.95, 0.6, 0.25, 0] })),
      { kind: 'beam', side: -1, tex: 'flow', tile: 9, scroll: 11, seg: 16, from: (I, h) => [h.x, h.y - 1.4, h.z], to: (I, h) => [h.x, h.y - 1.4, h.z + 34], width: [3, 4.4, 3.6], color: ['#ffae30', '#ff7a12'], alpha: [0.1, 0.6, 0.4, 0] },
      // the wings: alight, shedding fire, feathers and dust, with streamers off the ends
      { lo: 2, kind: 'draw', draw: wingFire },
      { shape: { k: 'fn', fn: anyWing(0.55, 1) }, rate: 64, life: [0.6, 1.2], speed: [0.6, 1.8], dir: 'up', spread: 0.5, tex: 'lick', size: [0.24, 0.56, 0.42], sj: [0.6, 1.5], alpha: [0, 0.8, 0.6, 0], color: GOLD, rot: [-0.4, 0.4] },
      { shape: { k: 'fn', fn: anyWing(0.2, 1) }, rate: 46, life: [1.1, 2.2], speed: [0.3, 1.3], dir: 'down', spread: 0.8, twinkle: 9, tex: 'ember', size: [0.15, 0.22, 0.07], sj: [0.6, 1.9], alpha: [1, 1, 0], color: ['#fff0b0', '#ffb030', '#e04a10'] },
      { shape: { k: 'fn', fn: anyWing(0.1, 1) }, rate: 16, life: [0.5, 0.9], tex: 'glint', size: [0, 1.0, 0], sj: [0.5, 1.5], alpha: [0, 1, 0], pick: ['#ffffff', '#ffe6a0'] },
      { solid: 1, add: 0, shape: { k: 'fn', fn: anyWing(0.6, 1) }, rate: 5, life: [3.2, 4.6], speed: [0.4, 1.3], dir: 'down', spread: 0.7, orbit: 0.16, tex: 'feather', size: [0.42, 0.56, 0.46], sj: [0.7, 1.4], alpha: [0, 1, 1, 0], pick: ['#ffe2a8', '#ffc860', '#ff9a30'], rot: [0, TAU], spin: [-1.4, 1.4] },
      ...[-1, 1].flatMap((s) => [0, 1, 2].map((n) => ({ hq: n === 0 ? 1 : 0, kind: 'trail', ribbon: 1, at: TIP(s, n), time: 0.75, width: [0.06, 0.5, 0.4, 0.2, 0], color: ['#ffc050', '#ff7a14', '#c02a06'], alpha: [0.8, 0.7, 0.4, 0] }))),
      // the last five suns
      { kind: 'orbit', n: 5, at: B(6.2), r: SUNS.r, tilts: SUNS.tl, yaws: SUNS.yw, speeds: SUNS.w, bob: 0.5, trail: { ribbon: 1, time: 1.4, width: [0.7, 1.15, 0.75, 0.35, 0], color: ['#ffc860', '#ff8a18', '#ff4a08', '#9a1a06'], alpha: [0.95, 0.85, 0.55, 0.25, 0] }, draw: (ctx, p, i, I) => { const x = p[0], y = BY(p[1], p[2]), r = 2.7 * (1 + 0.1 * Math.sin(I.t * 5 + i * 2)); K.add(ctx); ctx.save(); ctx.translate(x, y); ctx.rotate(I.t * 0.7 + i); ctx.drawImage(V.tex('flare', '#ff9a28', i % 3), -r, -r, r * 2, r * 2); ctx.restore(); const q = 1.25; ctx.drawImage(V.tex('glow', '#ffa028'), x - q, y - q, q * 2, q * 2); } },
      // rings of wind and blades of light turning about you, near and far
      { lo: 1, local: 1, at: B(5.4), flat: [0.1, 1.15], rate: 0.75, prewarm: 5, life: [3.4, 4.6], tex: 'swirl', size: [7.4, 10.6, 12], alpha: [0, 0.6, 0.45, 0], spin: [0.9, 1.7], rot: [0, TAU], pick: ['#ff9a1c', '#ff6a10', '#ffb840'] },
      { lo: 2, local: 1, at: B(3), flat: [0.05, 0.7], rate: 2, life: [0.6, 0.95], tex: 'slash', size: [3.4, 7.6, 10], alpha: [0, 1, 0.65, 0], spin: [5, 8], rot: [0, TAU], pick: ['#ffa826', '#ff7412', '#ffd060'] },
      { lo: 1, hq: 1, local: 1, at: B(0.3), flat: [0, 0.08], rate: 0.45, prewarm: 4, life: [3, 4], tex: 'swirl', size: [4, 9.4, 11.4], alpha: [0, 0.45, 0], spin: [1.3, 2.2], rot: [0, TAU], pick: ['#ff9a28', '#ffc860'] },
      // on the floor: a dial of light, a ring of fire
      { lo: 1, hq: 1, kind: 'draw', draw: (ctx, I, h, pass) => { if (pass !== 'back') return; const t = I.t, up = I.st.up; ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx); for (const [r, w, a] of [[12.5, 0.13, 0.6], [9.5, -0.2, 0.42]]) { ctx.save(); ctx.rotate(t * w); ctx.globalAlpha = a * up; ctx.drawImage(RAYT(), -r * up, -r * up, r * 2 * up, r * 2 * up); ctx.restore(); } K.norm(ctx); ctx.restore(); } },
      { local: 1, at: B(0.05), shape: { k: 'ring', r: 7.6, r0: 6.8 }, rate: 64, life: [0.5, 1], speed: [0.6, 1.8], dir: 'up', tex: 'lick', size: [0.5, 1.15, 0.8], sj: [0.6, 1.7], alpha: [0, 0.85, 0.7, 0], color: GOLD, rot: [-0.25, 0.25] },
      { kind: 'ring', ground: 1, every: [1.1, 1.6], life: 2.2, r: [1.2, 11.5], alpha: [0.8, 0.4, 0], width: [0.45, 0.16, 0.04], color: ['#fff0c0', '#ffa830', '#a02806'] },
      // it comes in from everywhere, and goes up
      { local: 1, at: B(5), shape: { k: 'shell', r: 13, r0: 10, fz: 0.9 }, rate: 24, life: [1.1, 1.7], speed: [1, 3], dir: 'in', attract: { to: (I) => [0, -0.6, 2], k: 13, kill: 1.4 }, tex: 'streak', stretch: 0.15, maxLen: 3, size: [0.06, 0.16, 0.18], alpha: [0, 0.9, 1], pick: ['#fff0c0', '#ffc860', '#ffa040'] },
      { at: B(0.1), shape: { k: 'cyl', r: 9.4, r0: 1, h: 3 }, rate: 60, prewarm: 2, life: [1.4, 2.8], speed: [1.6, 4.4], dir: 'up', spread: 0.2, orbit: 0.35, twinkle: 6, tex: 'ember', size: [0.15, 0.24, 0.08], sj: [0.5, 2], alpha: [0, 1, 0.9, 0], color: ['#fff0b0', '#ffb030', '#e04a10'] },
      { at: B(0.1), shape: { k: 'cyl', r: 8.6, r0: 1.6, h: 3 }, rate: 40, life: [0.8, 1.5], speed: [7, 15], dir: 'up', tex: 'streak', stretch: 0.17, maxLen: 4, size: [0.08, 0.17, 0.05], alpha: [0, 0.95, 0], pick: ['#fff0c0', '#ffc040', '#ff8a1c'] },
      { local: 1, at: B(6), shape: { k: 'sphere', r: 11, fz: 0.85 }, rate: 34, prewarm: 2, life: [1.2, 2.4], speed: [0.2, 0.8], dir: 'up', orbit: 0.12, twinkle: 6, tex: 'glint', size: [0.1, 0.8, 0.1], sj: [0.5, 1.5], alpha: [0, 1, 0], pick: ['#ffffff', '#ffe08a', '#ffb850'] },
      { lo: 1, hq: 1, local: 1, at: B(5), shape: { k: 'sphere', r: 10, fz: 0.8 }, rate: 7, prewarm: 4, life: [3, 5], speed: [0.2, 0.7], dir: 'up', tex: 'soft', size: [0.4, 0.75, 0.6], sj: [0.5, 1.8], alpha: [0, 0.42, 0], pick: ['#ffb040', '#ff8a28', '#ffe0a0'] },
      // on you
      { at: B(3), shape: { k: 'body' }, rate: 34, life: [0.5, 0.95], speed: [0.9, 2.2], dir: 'up', spread: 0.25, tex: 'lick', size: [0.34, 0.72, 0.55], sj: [0.6, 1.4], alpha: [0, 0.6, 0.5, 0], color: GOLD, rot: [-0.35, 0.35] },
      { at: B(3), shape: { k: 'sphere', r: 1 }, burst: { n: 20, every: [0.4, 0.9] }, life: [0.6, 1.2], speed: [8, 17], drag: 1.8, acc: [0, 0, -7], tex: 'streak', stretch: 0.12, maxLen: 2.4, size: [0.12, 0.1, 0.02], alpha: [1, 1, 0], pick: ['#fff6d8', '#ffc040', '#ff8a1c'] },
      { at: B(3), shape: { k: 'body' }, rate: 4, life: [0.14, 0.26], fps: 26, tex: 'bolt', size: [1.1, 1.6], sj: [0.7, 1.4], alpha: [1, 0.8, 0], pick: ['#ffd070'], rot: [0, TAU] },
      { kind: 'arc', n: 1, every: [0.35, 0.9], life: 0.26, jag: 0.9, seg: 12, ends: (I, h) => [I.st.E, TIP(Math.random() < 0.5 ? -1 : 1, (Math.random() * 3) | 0)(I, h)], width: [0.16, 0.06], color: ['#ffffff', '#ffb030'], alpha: 1 },
      // when the wings beat
      { kind: 'ring', local: 1, at: EE, axis: FACE, fire: (I) => I.st.bnow, life: 1.5, r: [2, 15], alpha: [0.9, 0.4, 0], width: [0.6, 0.2, 0.04], color: ['#fff6d8', '#ffb030', '#a02806'] },
      { shape: { k: 'fn', fn: anyWing(0.3, 1) }, rate: 260, when: (I) => (I.st.beat > 0.55 ? 1 : 0), life: [0.7, 1.4], speed: [3, 8], dir: 'out', spread: 1, drag: 1.6, tex: 'ember', stretch: 0.06, maxLen: 1, size: [0.14, 0.14, 0.03], sj: [0.6, 1.5], alpha: [1, 1, 0], color: ['#fff0b0', '#ffb030', '#e04a10'] },
      // the way you came stays lit
      { at: B(0.1), shape: { k: 'disk', r: 2.6 }, rate: 46, life: [0.9, 1.8], speed: [0.5, 1.8], dir: 'up', tex: 'lick', size: [0.5, 0.9, 0.5], sj: [0.6, 1.5], alpha: [0, 0.8, 0.6, 0], color: GOLD, rot: [-0.3, 0.3], when: (I) => I.st.mv },
    ];
    SIG.lastlight = {
      plateZ: 27.4,
      soft: 1,
      view: { k: 0.33, y: -6.6 },
      vfx: llVfx,
      reach: { rx: 14.5, up: 31, dn: 10, mv: 4 },
      // your wings hide the light behind them
      occlude(ctx, I, h) {
        ctx.fillStyle = 'rgba(0,0,0,0.8)';
        for (const q of PAIRS) for (const side of [-1, 1]) { const f = wingFrame(I, h, side, q); ctx.save(); ctx.transform(...f.W.m); ctx.scale(f.sc, f.sc); ctx.rotate(f.rot); ctx.beginPath(); HULL.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); ctx.restore(); }
      },
      init(I, st) { st.open = 0.5; st.beat = 0; st.beatT = 2.2; st.E = [0, 0, 5]; st.up = 0; st.age = 0; st.mv = 0; },
      tint() { return { c: [255, 214, 140], k: 0.5, e: 0.03 }; },
      light(I) { return { r: 23, c: '#ff9a30', f: 0.85, g: 0.3 + 0.2 * I.st.beat }; },
      update(I, dt, h) {
        const st = I.st, t = I.t, mv = (h.moving || 0) > 0.12; st.age += dt; st.up = K.ease(cl(st.age / 1.1)); st.mv += ((mv ? 1 : 0) - st.mv) * Math.min(1, dt * 5); st.E = E(h);
        // the wings breathe; every few seconds they beat once
        st.open += ((mv ? 0.2 : 0.55 + 0.35 * Math.sin(t * 0.9)) - st.open) * Math.min(1, dt * 3); st.beatT -= dt; st.bnow = false;
        if (st.beatT <= 0) { st.beatT = 4 + Math.random() * 1.5; st.beat = 1; st.bnow = true; } st.beat = Math.max(0, st.beat - dt * 1.1);
      },
      // the world darkens round you, and what light there is lies at your feet
      ground(ctx, I, h) { const B0 = A.Biomes, dk = h.preview ? 1 : B0 && B0.darkness ? B0.darkness() : 1; ctx.save(); K.ground(ctx, h.x, h.y - 3, h.z); const g = ctx.createRadialGradient(0, 0, 3, 0, 0, 19); g.addColorStop(0, `rgba(26,8,20,${0.16 + 0.6 * dk})`); g.addColorStop(0.55, `rgba(22,8,24,${0.1 + 0.42 * dk})`); g.addColorStop(1, 'rgba(16,8,24,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 19, 0, TAU); ctx.fill(); ctx.translate(0, 3); K.add(ctx); K.glow(ctx, '#ff7a18', 0, 0, 11, 0.42 + 0.2 * I.st.beat); K.norm(ctx); ctx.restore(); },
      solidBack(ctx, I, h) { wings(ctx, I, h, false); },
      solidFront(ctx, I, h) { wings(ctx, I, h, true); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // PARADOX — this should not exist. A triangle of cubes that climbs for ever and never gets any
  // higher: every corner of it is a true corner, and the whole cannot be. It ticks round behind you,
  // block after block, and throws copies of itself out into the air. Round you runs one long knot of
  // light with no beginning; loops of it stand up out of the floor and come down where they started;
  // the rain falls up on one side of you and down on the other. And you hang in it the wrong way up.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V, HU = ['#ff1f8f', '#ff3b5c', '#d22bff', '#6a3cff', '#1fb8ff', '#ff1f8f'];
    // the three ways a cube's edges run, seen down its corner
    const AX = [0, 1, 2].map((k) => { const a = -Math.PI / 2 + (k * TAU) / 3; return [Math.cos(a), Math.sin(a)]; });
    const NS = 8, NC = NS * 3, CUT = 3.5; // cubes to a side, and where in the first side the loop is joined
    // ---- one turn of the endless stair, painted into its own small picture. p: how far it has ticked
    const TW = 440, TU = TW / 15.2; // pixels, and pixels to a unit
    const tri = (i) => { const s = (((i % NC) + NC) % NC), k = Math.floor(s / NS), f = s - k * NS, P = [0, 0]; for (let j = 0; j < k; j++) { P[0] += AX[j][0] * NS; P[1] += AX[j][1] * NS; } return [P[0] + AX[k][0] * f, P[1] + AX[k][1] * f, k]; };
    const MID = [0, 0]; { for (let j = 0; j < 3; j++) { const p = tri(j * NS); MID[0] += p[0] / 3; MID[1] += p[1] / 3; } }
    const QS = 1.32; // a cube's edge, in units
    function cube(g, x, y, r, sh, c) {
      for (let k = 0; k < 3; k++) {
        const a = AX[(k + 1) % 3], b = AX[(k + 2) % 3], n = AX[k], P = [[0, 0], [-a[0], -a[1]], [n[0], n[1]], [-b[0], -b[1]]], l = sh[k], hot = Math.max(0, l - 0.78) * 1.3, base = [0, 1, 2].map((j) => { const q = c[j] * (0.2 + 0.86 * l) + [16, 2, 44][j] * (1 - l); return Math.min(255, q + (255 - q) * hot); });
        const m = [n[0] * 0.5, n[1] * 0.5], poly = (s) => { g.beginPath(); P.forEach((q, i) => { const X = x + (m[0] + (q[0] - m[0]) * s) * r, Y = y + (m[1] + (q[1] - m[1]) * s) * r; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
        g.fillStyle = A.rgb(base.map((q) => q * 0.42 + 8)); poly(1); g.fill();
        const lg = g.createLinearGradient(x, y, x + n[0] * r, y + n[1] * r); lg.addColorStop(0, A.rgb(base)); lg.addColorStop(1, A.rgb(base.map((q) => q * 0.72))); g.fillStyle = lg; poly(0.86); g.fill();
        g.strokeStyle = `rgba(255,255,255,${0.18 + 0.5 * l})`; g.lineWidth = 0.05 * r; poly(0.86); g.stroke();
      }
    }
    function triangle(I) {
      const st = I.st, key = Math.round(st.p * 40) + '|' + Math.round(st.la * 14) + '|' + Math.round(I.t * 2);
      const cv = st.tri || (st.tri = document.createElement('canvas')); if (cv.width !== TW) cv.width = cv.height = TW;
      if (st.key === key) return cv;
      st.key = key; const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, TW, TW); g.translate(TW / 2, TW / 2); g.scale(TU * QS, TU * QS); g.lineJoin = 'round';
      const sh = [0, 1, 2].map((k) => 0.5 + 0.46 * Math.cos(st.la - (k * TAU) / 3)), col = (i) => { const u = ((((i + st.n0) / NC + I.t * 0.03) % 1) + 1) % 1 * 5, k = Math.floor(u); return A.mix(HU[k], HU[k + 1], u - k); };
      const at = (i) => tri(CUT + i + st.p), R0 = 0.93;
      for (let i = 0; i < NC; i++) { const p = at(i); cube(g, p[0] - MID[0], p[1] - MID[1], R0, sh, col(i)); }
      // the join that cannot be: the first cube's near half again, over the last cube
      const p = at(0), d = AX[p[2]], x = p[0] - MID[0], y = p[1] - MID[1]; g.save(); g.beginPath(); g.moveTo(x - d[1] * 2, y + d[0] * 2); g.lineTo(x + d[1] * 2, y - d[0] * 2); g.lineTo(x + d[1] * 2 - d[0] * 2, y - d[0] * 2 - d[1] * 2); g.lineTo(x - d[1] * 2 - d[0] * 2, y + d[0] * 2 - d[1] * 2); g.closePath(); g.clip(); cube(g, x, y, R0, sh, col(0)); g.restore();
      return cv;
    }
    const triPut = (ctx, I, k) => { const st = I.st, w = 8.7 * k; ctx.drawImage(triangle(I), -w, -w, w * 2, w * 2); };
    // ---- figures of blocks that are a corner or a box, as you please
    const BLOCK = (n) => F.canvas('pxblock' + n, 110, 110, (g) => { g.translate(55, 55); g.scale(25, 25); g.lineJoin = 'round'; const L = []; for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) for (let z = 0; z < 2; z++) if (n === 0 ? x + y + z < 3 : n === 1 ? x + y + z !== 1 : (x + y + z) % 2 === 0) L.push([x, y, z]); L.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]); for (const [x, y, z] of L) { const X = AX[0][0] * (x - 0.5) + AX[1][0] * (y - 0.5) + AX[2][0] * (z - 0.5), Y = AX[0][1] * (x - 0.5) + AX[1][1] * (y - 0.5) + AX[2][1] * (z - 0.5); cube(g, X, Y, 0.96, [0.95, 0.5, 0.22], A.hex(['#ff2f9c', '#8a4aff', '#22b4ff'][n])); } });
    V.def('checker', (g, c, v, N) => { const q = N / 2; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) & 1 ? V.rgba([18, 4, 34], 1) : V.rgba(c, 1); g.fillRect(q * 0.4 + i * q * 0.3, q * 0.4 + j * q * 0.3, q * 0.3, q * 0.3); } });
    // the same triangle as three bent bars of light, for its echoes
    V.def('penrose', (g, c, v, N) => {
      const n = 3, q3 = Math.sqrt(3) / 2, m = N / 2, U = m / 5.7, cx = n / 2, cy = (n * q3) / 1.5 / 1, P = (a, b) => [m + (a + b / 2 - cx) * U, m - (b * q3 - n * q3 / 3) * U]; void cy;
      const L = [[[-1, -2], [n + 3, -2], [0, n + 1], [0, n], [n + 1, -1], [-2, -1]], [[n + 3, -2], [n + 3, -1], [-1, n + 3], [-1, 0], [0, 0], [0, n + 1]], [[-1, n + 3], [-2, n + 3], [-2, -1], [n + 1, -1], [n, 0], [-1, 0]]];
      g.lineJoin = 'round';
      L.forEach((pts, k) => {
        const Q = pts.map((p) => P(...p)); g.beginPath(); Q.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath();
        const lg = g.createLinearGradient(Q[0][0], Q[0][1], Q[3][0], Q[3][1]); lg.addColorStop(0, V.rgba(c, 0.2)); lg.addColorStop(1, V.rgba(c, 0.02)); g.fillStyle = lg; g.fill(); void k;
        for (const [w, al, h] of [[0.09, 0.12, 0], [0.05, 0.3, 0.1], [0.016, 1, 0.65]]) { g.strokeStyle = V.rgba(V.hot(c, h), al); g.lineWidth = N * w * 0.5; g.stroke(); }
      });
    }, { size: 224 });
    // a small cube of light, corner on
    V.def('cubelet', (g, c, v, N) => {
      const m = N / 2, r = m * 0.72; g.translate(m, m); g.lineJoin = 'round';
      for (let k = 0; k < 3; k++) { const a = AX[(k + 1) % 3], b = AX[(k + 2) % 3], n = AX[k]; g.beginPath(); g.moveTo(0, 0); g.lineTo(-a[0] * r, -a[1] * r); g.lineTo(n[0] * r, n[1] * r); g.lineTo(-b[0] * r, -b[1] * r); g.closePath(); g.fillStyle = V.rgba(c, [0.7, 0.4, 0.16][k]); g.fill(); for (const [w, al] of [[0.1, 0.25], [0.035, 1]]) { g.strokeStyle = V.rgba(V.hot(c, 0.6), al); g.lineWidth = N * w; g.stroke(); } }
    });
    const PO = (I) => I.st.O, B = (z) => (I, h) => [h.x, h.y, h.z + z], RING = F.tilt(0.42, -0.16), FACE = V.plane([0, C, S]), PINK = ['#ff9ad0', '#ff2f9c', '#a020e0', '#3a1a9a'];
    function blocks(ctx, I, h, front) {
      const o = I.st.O, t = I.t;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU - t * 0.3, r = 9.2 + (i % 2) * 1.4, c = Math.cos(a) * r, s = Math.sin(a) * r, p = [0, 1, 2].map((k) => o[k] + RING[0][k] * c + RING[1][k] * s); if ((p[1] >= h.y) !== front) continue;
        // they turn a third at a time, and look the same
        const q = 0.62 + 0.4 * A.hash(i * 3.3), u = t * 0.6 + i * 0.37, w = Math.floor(u) + K.ease(cl(((u % 1) - 0.6) / 0.4)); ctx.save(); ctx.translate(p[0], BY(p[1], p[2]) + Math.sin(t * 0.8 + i) * 0.25); ctx.rotate((w * TAU) / 3); ctx.drawImage(BLOCK(i % 3), -q * 1.3, -q * 1.3, q * 2.6, q * 2.6); ctx.restore();
      }
    }
    const body = (ctx, I, k, al) => { const st = I.st, o = st.O; ctx.save(); ctx.translate(o[0], BY(o[1], o[2]) + 0.12 * Math.sin(I.t * 0.9)); ctx.rotate(TAU / 12 + st.tw * 0.55); ctx.globalAlpha = al; triPut(ctx, I, 0.96 * k); ctx.restore(); ctx.globalAlpha = 1; };
    function glowOn(ctx, I, h, pass) {
      if (pass !== 'front') return; const dk = h.preview ? 0.7 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0, a = 0.05 + 0.5 * dk + 0.22 * I.st.tick; ctx.save();
      // (you stand in front of it)
      if (h.faces && h.faces.length) { ctx.beginPath(); ctx.rect(h.x - 20, BY(h.y, h.z) - 30, 40, 50); for (const f of h.faces) { const p = f.pts; ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); } ctx.clip('evenodd'); }
      K.add(ctx); body(ctx, I, 1, a); K.norm(ctx); ctx.restore();
    }
    // copies of it leaving, one after another, each turned a little further out of step. When time
    // runs back, they come home
    function echoes(ctx, I, h, pass) {
      if (pass !== 'back') return; const st = I.st, o = st.O, x = o[0], y = BY(o[1], o[2]); K.add(ctx);
      for (let k = 0; k < 3; k++) { const p = (((st.ec + k / 3) % 1) + 1) % 1, r = 9 + 5.4 * p, a = Math.sin(Math.PI * Math.pow(p, 0.7)) * 0.62; if (a < 0.02) continue; ctx.save(); ctx.translate(x, y); ctx.rotate(st.tw * 0.55 + p * 0.5); ctx.globalAlpha = a; ctx.drawImage(V.tex('penrose', ['#ff2f9c', '#7a3cff', '#22b4ff', '#d22bff'][k]), -r, -r, r * 2, r * 2); ctx.restore(); }
      ctx.globalAlpha = 1; K.norm(ctx);
    }
    // the knot: one line that goes three times round you and through itself, and joins up with its own tail
    const KN = [Math.cos(0.72), Math.sin(0.72)];
    const knot = (R, tw, dir) => (I, h, i, a) => { const o = I.st.O, u = a * dir, x = ((Math.sin(u) + 2 * Math.sin(2 * u)) / 3) * R, y = ((Math.cos(u) - 2 * Math.cos(2 * u)) / 3) * R, n = -Math.sin(3 * u) * 3.2, w = tw + I.t * 0.12 * dir, X = x * Math.cos(w) - y * Math.sin(w), Y = x * Math.sin(w) + y * Math.cos(w); return [o[0] + X, o[1] + Y * KN[0] - n * KN[1], o[2] + 0.4 + Y * KN[1] + n * KN[0]]; };
    const lamp = (col) => (ctx, p, i, I) => { const x = p[0], y = BY(p[1], p[2]), r = 1.25; K.add(ctx); ctx.globalAlpha = 0.9; ctx.drawImage(V.tex('glow', col), x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2); ctx.save(); ctx.translate(x, y); ctx.rotate(I.t * 1.4 + i); ctx.globalAlpha = 1; ctx.drawImage(V.tex('cubelet', col), -r * 0.8, -r * 0.8, r * 1.6, r * 1.6); ctx.restore(); };
    // a loop of light that leaves the floor on one side of you and comes down on the other
    const loop = (i) => { const an = (I) => (i / 4) * TAU + I.t * (i % 2 ? 0.2 : -0.16), r = 7.6 + (i % 2) * 1.6; return { hq: i === 3 ? 1 : 0, kind: 'beam', tex: 'flow', v: i % 2, tile: 7, scroll: i % 2 ? 10 : -10, seg: 22, from: (I, h) => { const a = an(I); return [h.x + Math.cos(a) * r, h.y + Math.sin(a) * r * 0.85, h.z]; }, mid: (I, h) => [h.x, h.y - 0.6, h.z + 36 + i * 3], to: (I, h) => { const a = an(I) + 2.5; return [h.x + Math.cos(a) * r, h.y + Math.sin(a) * r * 0.85, h.z]; }, width: [0.9, 1.6, 1.9, 1.6, 0.9], color: i % 2 ? ['#22b4ff', '#8a4aff', '#ff2f9c'] : ['#ff2f9c', '#d22bff', '#5a5aff'], alpha: [0.1, 0.55, 0.75, 0.55, 0.1] }; };
    const back = (I) => (I.st.rew > 0 ? 1 : 0);
    const pxVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { if (pass === 'solidBack') { blocks(ctx, I, h, false); body(ctx, I, 1, 1); } else blocks(ctx, I, h, true); } },
      // behind it all
      { lo: 1, hq: 1, kind: 'glow', side: -1, at: PO, r: 12.5, color: '#c01a9a', alpha: 0.3, pulse: [0.05, 1.3] },
      { lo: 1, hq: 1, side: -1, local: 1, at: B(6), shape: { k: 'disk', r: 7.5 }, rate: 7, prewarm: 4, life: [2.6, 4], speed: [0.4, 1.4], dir: 'up', spread: 0.8, tex: 'vapor', size: [2.4, 4.6, 6], alpha: [0, 0.16, 0.1, 0], pick: ['#e01a8a', '#7a1aff', '#2a4aff'], rot: [0, TAU], spin: [-0.4, 0.4] },
      { lo: 2, kind: 'draw', draw: echoes },
      { lo: 2, kind: 'glow', side: -1, at: PO, tex: 'flare', v: 1, r: 8.4, spin: -0.14, color: '#a01ae0', alpha: 0.5, pulse: [0.12, 2.1] },
      // the light the blocks give off, so they hold their colour in the dark
      { kind: 'draw', draw: glowOn },
      // the knot, and the loops
      { kind: 'orbit', n: 3, speed: 1.45, path: knot(10.2, 0, 1), trail: { ribbon: 1, time: 1.7, width: [0.6, 1.05, 0.8, 0.4, 0], color: ['#ff9ad4', '#ff2f9c', '#b020ff', '#4a2aff'], alpha: [0.95, 0.9, 0.7, 0.35, 0] }, draw: lamp('#ff4ab0') },
      { hq: 1, kind: 'orbit', n: 2, speed: 1.2, path: knot(8, 1.05, -1), trail: { ribbon: 1, time: 1.5, width: [0.4, 0.75, 0.5, 0.25, 0], color: ['#a8ecff', '#22b4ff', '#4a5aff', '#6a2aff'], alpha: [0.95, 0.85, 0.6, 0.3, 0] }, draw: lamp('#3ac4ff') },
      ...[0, 1, 2, 3].map(loop),
      // rings of wind and blades of light turning about you, some of them backwards
      { lo: 1, local: 1, at: B(5.4), flat: [0.15, 1.2], rate: 0.45, prewarm: 5, life: [3.2, 4.4], tex: 'swirl', size: [6.8, 10, 11.2], alpha: [0, 0.45, 0.32, 0], spin: [-1.8, 1.8], rot: [0, TAU], pick: ['#ff2a9a', '#8a3cff', '#2a8aff'] },
      { lo: 2, local: 1, at: B(3.4), flat: [0.05, 1.1], rate: 1.1, life: [0.55, 0.9], tex: 'slash', size: [3.2, 7.2, 9.4], alpha: [0, 1, 0.65, 0], spin: [-9, -5], rot: [0, TAU], pick: ['#ff4ab4', '#a04aff', '#3ab8ff'] },
      // rain: up on your left, down on your right
      { at: (I, h) => [h.x - 5, h.y, h.z + 0.1], shape: { k: 'cyl', r: 5.4, h: 4 }, rate: 34, life: [0.9, 1.6], speed: [9, 15], dir: 'up', tex: 'streak', stretch: 0.17, maxLen: 3.6, size: [0.08, 0.16, 0.05], alpha: [0, 0.95, 0], pick: ['#ff8ac8', '#ff4ab0', '#ffffff'] },
      { at: (I, h) => [h.x + 5, h.y, h.z + 18], shape: { k: 'cyl', r: 5.4, h: 5 }, rate: 34, life: [0.9, 1.35], speed: [10, 15], dir: 'down', tex: 'streak', stretch: 0.17, maxLen: 3.6, size: [0.08, 0.16, 0.05], alpha: [0, 0.95, 0], pick: ['#8ae0ff', '#4a9aff', '#ffffff'] },
      // cubes: made of light, and made of nothing
      { local: 1, at: B(1), shape: { k: 'cyl', r: 10, r0: 3, h: 16, fy: 0.85 }, rate: 11, prewarm: 3, life: [1.8, 3.2], speed: [0.5, 1.4], dir: 'up', orbit: 0.3, tex: 'cubelet', size: [0.1, 0.62, 0.5, 0.05], sj: [0.5, 1.6], alpha: [0, 1, 0.9, 0], pick: ['#ff4ab0', '#9a5aff', '#3ac0ff', '#ffb0e0'], rot: [0, TAU], spin: [-2, 2] },
      { solid: 1, add: 0, local: 1, at: PO, shape: { k: 'ring', r: 10, r0: 6, axis: () => FACE }, rate: 6, prewarm: 4, life: [2.4, 4], speed: [0.6, 1.6], dir: 'in', tex: 'checker', size: [0.34, 0.28, 0.05], sj: [0.6, 1.5], alpha: [0, 1, 1, 0], pick: ['#ff6ab8', '#ffffff', '#8a4aff'], rot: [0, TAU], spin: [-2.4, 2.4] },
      { hq: 1, local: 1, at: B(6), shape: { k: 'shell', r: 10.5, r0: 7, fz: 0.9 }, rate: 1.6, prewarm: 2, life: [1.6, 2.6], tex: 'penrose', size: [0.2, 1.4, 1.9], sj: [0.6, 1.2], alpha: [0, 0.75, 0], pick: ['#ff4ab0', '#9a5aff', '#3ac0ff'], rot: [0, TAU], spin: [-0.8, 0.8] },
      { local: 1, at: B(6), shape: { k: 'sphere', r: 10.5, fz: 0.9 }, rate: 34, prewarm: 2, life: [1, 2.2], speed: [0.2, 0.7], twinkle: 6, tex: 'glint', size: [0.1, 0.8, 0.1], sj: [0.5, 1.5], alpha: [0, 1, 0], pick: ['#ffffff', '#ffb0e0', '#a0ecff'] },
      { at: B(0.1), shape: { k: 'cyl', r: 9, r0: 1, h: 4 }, rate: 52, prewarm: 2, life: [1.4, 2.8], speed: [1.2, 3.6], dir: 'up', spread: 0.25, orbit: -0.4, twinkle: 6, tex: 'ember', size: [0.14, 0.22, 0.08], sj: [0.5, 2], alpha: [0, 1, 0.9, 0], pick: ['#ff7ac4', '#b07aff', '#6ad4ff'] },
      { lo: 1, hq: 1, local: 1, at: B(5), shape: { k: 'sphere', r: 9.6, fz: 0.8 }, rate: 7, prewarm: 4, life: [3, 5], speed: [0.2, 0.7], dir: 'up', tex: 'soft', size: [0.4, 0.75, 0.6], sj: [0.5, 1.8], alpha: [0, 0.42, 0], pick: ['#ff4ab0', '#8a5aff', '#4ac0ff'] },
      // on the floor: its shadow, turning; rings that begin wide and shrink to nothing at your feet
      { lo: 2, kind: 'draw', draw: (ctx, I, h, pass) => { if (pass !== 'back') return; const t = I.t; ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx); for (const [r, w, a, c] of [[10.4, 0.16, 0.28, '#8a2aff']]) { ctx.save(); ctx.rotate(t * w); ctx.globalAlpha = a; ctx.drawImage(V.tex('penrose', c), -r, -r, r * 2, r * 2); ctx.restore(); } K.norm(ctx); ctx.restore(); } },
      { kind: 'ring', ground: 1, every: [0.9, 1.4], life: 1.8, r: [11.5, 0.8], alpha: [0, 0.75, 0.9, 0], width: [0.04, 0.16, 0.4], color: ['#5a4aff', '#ff3aa4', '#ffffff'] },
      { local: 1, at: B(0.05), shape: { k: 'ring', r: 7.8, r0: 7 }, rate: 84, life: [0.45, 0.9], speed: [0.6, 1.6], dir: 'up', tex: 'lick', size: [0.35, 0.8, 0.55], sj: [0.6, 1.7], alpha: [0, 0.8, 0.6, 0], color: PINK, rot: [-0.25, 0.25] },
      { kind: 'ring', local: 1, at: PO, axis: () => FACE, fire: (I) => I.st.tnow && I.st.n0 % 3 === 0, life: 1.5, r: [12.5, 3], alpha: [0, 0.75, 0], width: [0.05, 0.22, 0.12], color: ['#ff4aa8', '#ffffff'] },
      // on you
      { at: B(3), shape: { k: 'body' }, rate: 32, life: [0.5, 0.95], speed: [0.9, 2.2], dir: 'up', spread: 0.25, tex: 'lick', size: [0.34, 0.72, 0.55], sj: [0.6, 1.4], alpha: [0, 0.6, 0.5, 0], color: PINK, rot: [-0.35, 0.35] },
      { at: B(3), shape: { k: 'sphere', r: 1 }, burst: { n: 18, every: [0.4, 0.9] }, life: [0.6, 1.2], speed: [8, 17], drag: 1.8, acc: [0, 0, 8], tex: 'streak', stretch: 0.12, maxLen: 2.4, size: [0.12, 0.1, 0.02], alpha: [1, 1, 0], pick: ['#ffd0ec', '#ff4ab0', '#5ac8ff'] },
      { at: B(3), shape: { k: 'body' }, rate: 5, life: [0.14, 0.26], fps: 26, tex: 'bolt', size: [1.1, 1.7], sj: [0.7, 1.4], alpha: [1, 0.8, 0], pick: ['#6ad8ff', '#ff7ac8'], rot: [0, TAU] },
      { kind: 'arc', n: 1, every: [0.3, 0.8], life: 0.26, jag: 1, seg: 12, ends: (I, h) => { const o = I.st.O, a = -Math.PI / 2 + ((Math.random() * 3) | 0) * (TAU / 3) + I.st.tw * 0.55, r = 7.4; return [K.chest(h, 0, 0), [o[0] + Math.cos(a) * r, o[1], o[2] - (Math.sin(a) * r) / C]]; }, width: [0.16, 0.06], color: ['#ffffff', '#ff4ab0'], alpha: 1 },
      ...[-1, 1].map((s) => ({ hq: 1, kind: 'trail', ribbon: 1, at: (I, h) => K.hand(h, s), time: 0.6, width: [0.1, 0.4, 0.2, 0], color: s < 0 ? ['#ff9ad4', '#ff2f9c'] : ['#a8ecff', '#22b4ff'], alpha: [0.8, 0.5, 0] })),
      // time running back: everything in the air is pulled in to you
      { at: PO, shape: { k: 'shell', r: 13, r0: 9 }, rate: 130, when: back, life: [0.5, 0.8], speed: [9, 14], dir: 'in', tex: 'streak', stretch: 0.14, maxLen: 3, size: [0.06, 0.16, 0.12], alpha: [0, 1, 0.8, 0], pick: ['#ffffff', '#ff7ac8', '#7ad8ff'] },
      // the way you came is still there
      { at: B(0.1), shape: { k: 'disk', r: 2.6 }, rate: 40, life: [0.9, 1.8], speed: [0.5, 1.8], dir: 'up', tex: 'lick', size: [0.5, 0.9, 0.5], sj: [0.6, 1.5], alpha: [0, 0.8, 0.6, 0], color: PINK, rot: [-0.3, 0.3], when: (I) => I.st.mv },
      { solid: 1, add: 0, at: B(0.4), shape: { k: 'cyl', r: 2, h: 3 }, rate: 12, life: [1, 2], speed: [0.2, 0.8], dir: 'up', tex: 'checker', size: [0.4, 0.3, 0.05], sj: [0.6, 1.4], alpha: [1, 1, 0], pick: ['#ff6ab8', '#8a4aff'], rot: [0, TAU], spin: [-3, 3], when: (I) => I.st.mv },
    ];
    SIG.paradox = {
      plateZ: 26,
      soft: 1,
      view: { k: 0.35, y: -5 },
      vfx: pxVfx,
      reach: { rx: 14, up: 30, dn: 10, mv: 4 },
      occlude(ctx, I) { if (I.st.tri) body(ctx, I, 1, 0.88); },
      init(I, st) { st.p = 0; st.n0 = 0; st.tk = 0; st.tick = 0; st.la = 0.6; st.tw = 0; st.ec = 0; st.rew = 0; st.next = 6; st.mv = 0; st.O = [0, 0, 4]; },
      tint() { return { c: [255, 226, 246], k: 0.45, e: 0.04 }; },
      light(I) { return { r: 22, c: '#e45ac8', f: 0.9, g: 0.34 + 0.12 * ((I.st && I.st.tick) || 0) }; },
      update(I, dt, h) {
        const st = I.st, c = K.chest(h, 0, 0); st.O = [c[0], c[1] - 0.9, c[2] + 2.3]; st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5);
        // time runs, then stutters backwards, and the stair climbs down the way it came
        st.next -= dt; if (st.next <= 0) { st.next = 6 + Math.random() * 3; st.rew = 1.5; }
        const rw = st.rew > 0; st.rew = Math.max(0, st.rew - dt);
        st.tk += dt * (rw ? -2.4 : 1) / 0.72; st.tnow = false; st.ec += dt * (rw ? -0.8 : 0.24);
        const n = Math.floor(st.tk); if (n !== st.n1) { st.n1 = n; st.n0 = -n; st.tick = 1; st.tnow = !rw; }
        const f = st.tk - n; st.p = K.ease(cl(f / 0.55)); st.tick = Math.max(0, st.tick - dt * 3);
        // the light goes round the blocks as you turn, and the triangle twists after you
        let d = ((h.yaw === undefined ? Math.PI / 2 : h.yaw) - Math.PI / 2) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
        const e = Math.min(1, dt * 5); st.la += (0.6 + d * 1.3 - st.la) * e; st.tw += (d * 0.42 - st.tw) * e;
      },
      // when time stutters back you turn over with it
      pose(I) { const st = I.st, cur = (I.mant && I.mant.cur) || {}; return st.rew > 0 ? { spin: (cur.spin || 0) - K.ease(1 - st.rew / 1.5) * TAU } : null; },
      ground(ctx, I, h) { const B0 = A.Biomes, dk = h.preview ? 1 : B0 && B0.darkness ? B0.darkness() : 1; ctx.save(); K.ground(ctx, h.x, h.y - 2, h.z); const g = ctx.createRadialGradient(0, 0, 3, 0, 0, 17); g.addColorStop(0, `rgba(20,4,40,${0.14 + 0.5 * dk})`); g.addColorStop(0.55, `rgba(16,4,40,${0.08 + 0.36 * dk})`); g.addColorStop(1, 'rgba(12,4,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 17, 0, TAU); ctx.fill(); ctx.translate(0, 2); K.add(ctx); K.glow(ctx, '#d01a9a', 0, 0, 9.5, 0.4 + 0.2 * I.st.tick); K.norm(ctx); ctx.restore(); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // ETERNITY — you are the neck of the hourglass. Over your head hangs a bulb full of all the nights
  // still to come, turning slowly down its drain; under you is one half full of gold, every day that
  // was. They pass through you one at a time. Clock faces made of light go round you, a hand sweeping
  // them; a sun and a moon chase one another along a track with no end to it, and you stand where it
  // crosses. When the last star has fallen, time stops. Then you lift your hands, and it all goes back.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V, RUN = 13, VC = 1.65, HK = 0.72, ROM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    // heights here are on the screen, in units up from your feet: the two bulbs, and how wide the
    // glass is at a share q of the way out from the neck
    const UP0 = 4.7, DN0 = -1.0, BH = 6.3, wide = (q) => (q < 0.7 ? 0.6 + 3.5 * Math.pow(Math.sin((Math.PI / 2) * (q / 0.7)), 1.45) : 4.1 - 0.8 * Math.pow((q - 0.7) / 0.3, 2));
    const bulb = (g, sc = 1) => { g.beginPath(); for (let i = 0; i <= 26; i++) g.lineTo(-wide(i / 26) * sc, (i / 26) * BH); for (let i = 26; i >= 0; i--) g.lineTo(wide(i / 26) * sc, (i / 26) * BH); g.closePath(); };
    const GP = 44, GW = Math.round(9.4 * GP), GH = Math.round((BH + 0.5) * GP);
    const glassCanvas = (key, f) => F.canvas(key, GW, GH, (g) => { g.translate(GW / 2, 0.2 * GP); g.scale(GP, GP); f(g); });
    const GLB = () => glassCanvas('etglb', (g) => { bulb(g); const q = g.createLinearGradient(-4, 0, 4, 0); q.addColorStop(0, 'rgba(150,240,255,0.5)'); q.addColorStop(0.22, 'rgba(20,60,96,0.55)'); q.addColorStop(0.78, 'rgba(14,44,84,0.55)'); q.addColorStop(1, 'rgba(120,220,255,0.45)'); g.fillStyle = q; g.fill(); });
    const GLF = () => glassCanvas('etglf', (g) => {
      g.save(); bulb(g); g.clip();
      for (const [w, a, c] of [[2.2, 0.1, '150,235,255'], [1.4, 0.13, '170,240,255'], [0.8, 0.2, '190,245,255'], [0.36, 0.45, '220,250,255'], [0.13, 0.95, '255,255,255']]) { bulb(g); g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = w; g.stroke(); }
      // the shine of a window down one side, and its echo on the other
      g.lineCap = 'round'; for (const [w, a] of [[0.75, 0.12], [0.45, 0.22], [0.2, 0.7]]) { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = w; g.beginPath(); for (let i = 7; i <= 21; i++) { const q = i / 26; g.lineTo(-wide(q) * 0.76, q * BH); } g.stroke(); }
      for (const [w, a] of [[0.4, 0.12], [0.14, 0.45]]) { g.strokeStyle = `rgba(200,240,255,${a})`; g.lineWidth = w; g.beginPath(); for (let i = 13; i <= 22; i++) { const q = i / 26; g.lineTo(wide(q) * 0.82, q * BH); } g.stroke(); }
      g.restore();
    });
    // the nights to come
    const SEA = () => F.tex('etsea', 224, 224, (u, v) => { const w = F.fbm(u * 3, v * 3, 4, 2) * 2.2, d = F.fbm(u * 3.4 + w, v * 3.4 - w, 9, 4), e = cl((d - 0.32) * 2.6), k = cl((F.fbm(u * 2 + 9, v * 2, 3, 2) - 0.4) * 4), n = F.noise(u * 62, v * 62, 6), st = n > 0.93 ? (n - 0.93) * 3400 : 0; return [12 + e * (40 + 130 * k) + st, 26 + e * (190 - 100 * k) + st, 74 + e * 180 + st, 1]; });
    const DRAIN = () => F.tex('etdrain', 160, 160, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return null; const a = Math.atan2(y, x), q = Math.pow(0.5 + 0.5 * Math.cos(a * 3 - Math.log(r + 0.03) * 5 + F.noise(x * 4 + 5, y * 4, 3) * 2.4), 2), b = 0.25 + 0.75 * q * (0.5 + 0.5 * r) + 0.4 * Math.pow(r, 8); return [70 * b + 150 * b * b, 210 * b + 45 * b * b, 255 * Math.min(1, b + 0.15), cl(0.55 + 0.6 * b) * cl((1 - r) * 30)]; });
    // the days that were
    const SAND = () => F.tex('etsand', 224, 224, (u, v) => { const n = F.noise(u * 90, v * 90, 2), d = F.fbm(u * 5, v * 9, 3, 3), b = 0.62 + 0.5 * (d - 0.5) + (n - 0.5) * 0.5, st = n > 0.93 ? 90 : 0; return [255 * b + 40 + st, 178 * b + 30 + st, 74 * b + st, 1]; });
    // ---- the frame: two heavy gold caps, and the two collars at the neck; what holds them apart is light
    const FP = 36, FW = 12.4 * FP, FT = 13.4, FH = Math.round(24 * FP);
    const goldX = (g, x0, x1) => { const q = g.createLinearGradient(x0, 0, x1, 0); for (const [k, c] of [[0, '#5a3408'], [0.16, '#d59a34'], [0.3, '#fff2bf'], [0.46, '#e9b24a'], [0.75, '#a2691c'], [0.92, '#e0a845'], [1, '#5a3408']]) q.addColorStop(k, c); return q; };
    const frame = (key, f) => F.canvas(key, FW, FH, (g) => { g.translate(FW / 2, FT * FP); g.scale(FP, FP); f(g); });
    function cap(g, v, rx, th) {
      const ry = rx * 0.3, y = -v, drum = (y0, y1, r) => { g.fillStyle = goldX(g, -r, r); g.beginPath(); g.ellipse(0, y1, r, r * 0.3, 0, 0, Math.PI); g.lineTo(-r, y0); g.ellipse(0, y0, r, r * 0.3, 0, Math.PI, 0, true); g.closePath(); g.fill(); };
      drum(y, y + th, rx); drum(y + th * 0.28, y + th * 0.72, rx * 1.035);
      for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI, x = Math.cos(a) * rx * 1.03, yy = y + th * 0.5 + Math.sin(a) * ry * 1.03; g.fillStyle = '#4a2a08'; g.beginPath(); g.ellipse(x, yy, 0.17 * (0.3 + 0.7 * Math.sin(a)), 0.17, 0, 0, TAU); g.fill(); g.fillStyle = i % 2 ? '#8af4ff' : '#ffb0dc'; g.beginPath(); g.ellipse(x, yy, 0.11 * (0.3 + 0.7 * Math.sin(a)), 0.11, 0, 0, TAU); g.fill(); }
      const q = g.createRadialGradient(-rx * 0.3, y - ry * 0.3, 0, 0, y, rx); q.addColorStop(0, '#fff0bc'); q.addColorStop(0.5, '#e2aa48'); q.addColorStop(1, '#98611a'); g.fillStyle = q; g.beginPath(); g.ellipse(0, y, rx, ry, 0, 0, TAU); g.fill();
      for (const k of [0.95, 0.82, 0.78]) { g.strokeStyle = k > 0.9 ? '#fff6d8' : '#7a4a12'; g.lineWidth = 0.05; g.beginPath(); g.ellipse(0, y, rx * k, ry * k, 0, 0, TAU); g.stroke(); }
    }
    const collar = (g, v, r) => F.metal(g, (q) => q.ellipse(0, -v, r, r * 0.3, 0, 0, TAU), 0.26);
    const FRB = () => frame('etfrb', (g) => cap(g, DN0 - BH, 5.3, 0.8));
    const FRF = () => frame('etfrf', (g) => { collar(g, UP0, 0.86); collar(g, DN0, 0.86); cap(g, UP0 + BH + 0.55, 5.2, 0.8); F.metal(g, (q) => { for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU, d = 1 + Math.sin(a) * Math.sin(a), x = (1.15 * Math.cos(a)) / d, y = (1.15 * Math.sin(a) * Math.cos(a)) / d; i ? q.lineTo(x, y - UP0 - BH - 1.9) : q.moveTo(x, y - UP0 - BH - 1.9); } }, 0.2); });
    // everything of the hourglass is drawn about its neck, at its own size
    const neck = (ctx, h) => { const y = BY(h.y, h.z) - VC; ctx.translate(h.x, y); ctx.scale(HK, HK); ctx.translate(-h.x, -y); };
    const TOPZ = (VC + HK * (UP0 + BH - VC)) / C, MIDZ = VC / C; // the top cap and the neck, as heights in the world
    // ---- light: a clock face, a slim ring of beads, a numeral, a little wheel, and what a hand leaves behind it
    V.def('dial', (g, c, v, N) => {
      const m = N / 2, U = m * 0.97; g.translate(m, m); const gl = (f) => { for (const [w, al, h] of [[4, 0.14, 0], [2, 0.3, 0.2], [0.8, 1, 0.6]]) { g.strokeStyle = V.rgba(V.hot(c, h), al); f(w); } };
      for (const [r, w] of [[0.985, 2.2], [0.93, 0.9], [0.7, 1.8], [0.66, 0.7]]) gl((k) => { g.lineWidth = w * k; g.beginPath(); g.arc(0, 0, U * r, 0, TAU); g.stroke(); });
      const q = g.createRadialGradient(0, 0, U * 0.68, 0, 0, U); q.addColorStop(0, V.rgba(c, 0.3)); q.addColorStop(0.5, V.rgba(c, 0.08)); q.addColorStop(1, V.rgba(c, 0.26)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, U, 0, TAU); g.arc(0, 0, U * 0.68, 0, TAU, true); g.fill();
      for (let i = 0; i < 60; i++) { g.save(); g.rotate((i / 60) * TAU); g.fillStyle = V.rgba(V.hot(c, 0.5), i % 5 ? 0.75 : 1); g.fillRect(-(i % 5 ? 1 : 2.4), -U * 0.92, i % 5 ? 2 : 4.8, U * (i % 5 ? 0.03 : 0.055)); g.restore(); }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(U * 0.15)}px Cinzel, Georgia, serif`;
      for (let i = 0; i < 12; i++) { g.save(); g.rotate((i / 12) * TAU); g.translate(0, -U * 0.8); g.shadowColor = V.rgba(c, 1); g.shadowBlur = 9; g.fillStyle = V.rgba(V.hot(c, 0.7), 1); g.fillText(ROM[i], 0, 0); g.restore(); }
    }, { size: 480 });
    V.def('beads', (g, c, v, N) => { const m = N / 2, U = m * 0.94; g.translate(m, m); for (const [w, al, h] of [[9, 0.14, 0], [4, 0.35, 0.2], [1.4, 1, 0.6]]) { g.strokeStyle = V.rgba(V.hot(c, h), al); g.lineWidth = w; g.beginPath(); g.arc(0, 0, U, 0, TAU); g.stroke(); } for (let i = 0; i < 36; i++) { const a = (i / 36) * TAU, r = i % 3 ? 3.4 : 9, x = Math.cos(a) * U, y = Math.sin(a) * U, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, V.rgba(V.hot(c, 0.9), 1)); q.addColorStop(0.4, V.rgba(c, 0.8)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } }, { size: 360 });
    V.def('sweep', (g, c, v, N) => { const m = N / 2, U = m * 0.98; g.translate(m, m); const n = 70; for (let i = 0; i < n; i++) { const k = 1 - i / n, a0 = -(i / n) * 2.1, q = g.createRadialGradient(0, 0, U * 0.1, 0, 0, U); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.75, V.rgba(c, 0.55 * k * k)); q.addColorStop(1, V.rgba(c, 0.9 * k * k)); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, U, a0 - 2.1 / n - 0.004, a0); g.closePath(); g.fill(); } for (const [w, al, h] of [[11, 0.2, 0], [5, 0.5, 0.4], [2, 1, 0.9]]) { g.strokeStyle = V.rgba(V.hot(c, h), al); g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(U * 0.16, 0); g.lineTo(U * 0.97, 0); g.stroke(); } }, { size: 320 });
    V.def('numeral', (g, c, v, N) => { const m = N / 2; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(N * (v % 12 > 5 ? 0.36 : 0.5))}px Cinzel, Georgia, serif`; g.shadowColor = V.rgba(c, 1); g.shadowBlur = N * 0.16; g.fillStyle = V.rgba(V.hot(c, 0.55), 1); g.fillText(ROM[v % 12], m, m); g.fillText(ROM[v % 12], m, m); }, { vars: 12 });
    V.def('gear', (g, c, v, N) => {
      const m = N / 2, n = v ? 12 : 9, R1 = m * 0.92, R0 = m * 0.74; g.translate(m, m); g.beginPath(); for (let i = 0; i < n; i++) for (const [d, r] of [[-0.3, R0], [-0.18, R1], [0.18, R1], [0.3, R0]]) { const a = ((i + d) / n) * TAU; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.arc(0, 0, m * 0.44, 0, TAU, true); g.closePath();
      g.fillStyle = V.rgba(c, 0.35); g.fill(); for (const [w, al, h] of [[0.09, 0.3, 0], [0.032, 1, 0.6]]) { g.strokeStyle = V.rgba(V.hot(c, h), al); g.lineWidth = N * w; g.lineJoin = 'round'; g.stroke(); } g.lineWidth = N * 0.05; g.strokeStyle = V.rgba(c, 0.8); g.beginPath(); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; g.moveTo(Math.cos(a) * m * 0.12, Math.sin(a) * m * 0.12); g.lineTo(Math.cos(a) * m * 0.44, Math.sin(a) * m * 0.44); } g.stroke();
    }, { vars: 2 });
    const T1 = F.tilt(0.34, 0.05), T2 = F.tilt(0.46, -0.24), T3 = F.tilt(0.3, 0.42);
    // the rings go round you: the far half behind, the near half in front, cut exactly where you stand
    function faces(ctx, I, h, pass) {
      const st = I.st, f = pass === 'front', c = [h.x, h.y, h.z + MIDZ]; K.add(ctx);
      for (const [tx, col, r, T, w, al] of [['beads', '#4ad8ff', 9.2, T2, -0.24, 0.95], ['beads', '#ff9a3a', 6.6, T3, 0.4, 0.8], ['dial', '#ffb43a', 8.1, T1, 0.12, 0.95], ['sweep', '#ff9a2a', 7.8, T1, 0.75, 0.8], ['sweep', '#3ac8ff', 5.5, T1, -1.9, 0.6]]) {
        ctx.save(); F.plane(ctx, c, T[0], T[1]); ctx.beginPath(); ctx.rect(-r - 1, f ? 0 : -r - 1, r * 2 + 2, r + 1); ctx.clip(); ctx.rotate(st.rt * w); if (tx === 'sweep' && st.w < 0) ctx.scale(1, -1); ctx.globalAlpha = al * (f ? 0.8 : 1); ctx.drawImage(V.tex(tx, col), -r, -r, r * 2, r * 2); ctx.restore();
      }
      ctx.globalAlpha = 1; K.norm(ctx);
    }
    // one bulb and what is in it. up: the one over your head
    function sea(ctx, I) {
      const st = I.st, q = 0.1 + 0.78 * st.f, y = q * BH, w = wide(q), t = st.rt;
      ctx.save(); bulb(ctx, 0.965); ctx.clip(); ctx.beginPath(); ctx.rect(-5, -0.5, 10, y + 0.5); ctx.clip();
      ctx.save(); ctx.scale(1, -1); const o = (((t * 0.12) % 18) + 18) % 18; for (let k = -2; k < 1; k++) { const x = o + k * 9; if (x > 4.6 || x < -13.6) continue; if (k & 1) { ctx.save(); ctx.translate(x + 9, 0); ctx.scale(-1, 1); ctx.drawImage(SEA(), 0, -8, 9, 9); ctx.restore(); } else ctx.drawImage(SEA(), x, -8, 9, 9); } ctx.restore();
      const g = ctx.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, 'rgba(4,10,40,0.7)'); g.addColorStop(0.35, 'rgba(4,10,40,0)'); g.addColorStop(0.65, 'rgba(4,10,40,0)'); g.addColorStop(1, 'rgba(4,10,40,0.7)'); ctx.fillStyle = g; ctx.fillRect(-5, -1, 10, 9); ctx.restore();
      ctx.save(); ctx.translate(0, y); ctx.scale(w * 0.955, -w * 0.955 * 0.3); ctx.rotate(t * 0.9); ctx.drawImage(DRAIN(), -1, -1, 2, 2); ctx.restore();
    }
    function dune(ctx, I) {
      const st = I.st, k = 1 - st.f, q1 = 1 - 0.1 - 0.46 * k, top = 1 - 0.16 - 0.72 * k; // edge and peak, as shares out from the neck
      ctx.save(); bulb(ctx, 0.965); ctx.clip(); ctx.beginPath(); ctx.moveTo(-5, BH + 1); ctx.lineTo(-5, q1 * BH); for (let i = -10; i <= 10; i++) { const x = i / 10; ctx.lineTo(x * 4.2, (q1 + (top - q1) * Math.pow(Math.cos((x * Math.PI) / 2), 1.3)) * BH + 0.07 * Math.sin(i * 1.7 + 2)); } ctx.lineTo(5, q1 * BH); ctx.lineTo(5, BH + 1); ctx.closePath(); ctx.clip();
      ctx.drawImage(SAND(), -4.6, -0.6, 9.2, 8); const g = ctx.createLinearGradient(-4, 0, 4, 0); g.addColorStop(0, 'rgba(96,34,20,0.7)'); g.addColorStop(0.36, 'rgba(255,240,190,0.28)'); g.addColorStop(0.62, 'rgba(120,50,20,0.1)'); g.addColorStop(1, 'rgba(80,24,30,0.8)'); ctx.fillStyle = g; ctx.fillRect(-5, -1, 10, 9); ctx.restore();
    }
    // where a grain is, at a share u of its way from the bulb above to the heap below
    const fall = (st, i, u) => { const pk = DN0 - BH * (1 - 0.16 - 0.72 * (1 - st.f)), v = UP0 + 0.3 + (pk - UP0 - 0.3) * u, sp = 0.09 + 0.85 * Math.pow(Math.sin(Math.PI * cl((UP0 - v) / (UP0 - DN0))), 2), a = A.hash(i * 3.1) * TAU + u * 9; return [Math.cos(a) * sp, v, Math.sin(a), sp]; };
    function grains(ctx, I, h, front) {
      const st = I.st, y0 = BY(h.y, h.z), n = Math.round(110 * (I.q || 1)), B1 = V.tex('dust', '#8af0ff'), B2 = V.tex('dust', '#ffcf6a'), B3 = V.tex('glint', '#ffffff'); K.add(ctx);
      for (let i = 0; i < n; i++) { const u = (((st.lt * (0.3 + 0.12 * A.hash(i)) + A.hash(i * 7.7)) % 1) + 1) % 1, p = fall(st, i, u); if ((p[2] > 0) !== front) continue; const mid = cl((UP0 - p[1]) / (UP0 - DN0)), s = (0.13 + 0.17 * A.hash(i * 5.3)) * (i % 7 ? 1 : 2.6); ctx.globalAlpha = 0.95; ctx.drawImage(i % 7 === 0 ? B3 : mid < 0.5 ? B1 : B2, h.x + p[0] - s, y0 - p[1] - s, s * 2, s * 2); }
      ctx.globalAlpha = 1; K.norm(ctx);
    }
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], NECK = B(MIDZ), GOLD = ['#ffe6a0', '#ffb030', '#f07010', '#8a2a08'], SKY = ['#c8f8ff', '#3ac8ff', '#2a6aff', '#2a1a9a'];
    // the track with no end: a great figure of eight, you at the crossing, turning about you
    const eight = (R, w0, lift, dir) => (I, h, i, a) => { const u = a * dir, d = 1 + Math.sin(u) * Math.sin(u), x = (Math.cos(u) / d) * R, y = ((Math.sin(u) * Math.cos(u)) / d) * R * 1.15, w = w0 + I.t * 0.1, X = x * Math.cos(w) - y * Math.sin(w) * 0.7, Y = x * Math.sin(w) + y * Math.cos(w) * 0.7; return [h.x + X, h.y + Y * 0.86, h.z + lift + y * 0.75 + 1.4 * Math.sin(u)]; };
    const orb = (c1, tx) => (ctx, p, i, I) => { const x = p[0], y = BY(p[1], p[2]), r = 2; K.add(ctx); ctx.save(); ctx.translate(x, y); ctx.rotate(I.t * 0.6); ctx.drawImage(V.tex('flare', c1, tx), -r, -r, r * 2, r * 2); ctx.restore(); ctx.drawImage(V.tex('glow', c1), x - 1.1, y - 1.1, 2.2, 2.2); };
    const moon = (ctx, p, i, I) => { orb('#3ab0ff', 1)(ctx, p, i, I); };
    // what holds the hourglass together: threads of light, leaning, going round it
    const strut = (i) => { const an = (I) => (i / 6) * TAU + I.st.rt * 0.3, p = (z, r, o) => (I, h) => { const a = an(I) + o; return [h.x + Math.cos(a) * r, h.y + Math.sin(a) * r * 0.5, h.z + z]; }; return { kind: 'beam', tex: 'flow', v: i % 2, tile: 5, scroll: i % 2 ? 7 : -7, seg: 14, from: p(-6.4, 3.6, 0), mid: p(MIDZ, 4.8, 0.7), to: p(TOPZ - 0.4, 3.6, 1.4), width: [0.6, 0.9, 0.6], color: ['#ff8a1a', '#ffc050', '#2aa8ff'], alpha: [0.75, 0.8, 0.75] }; };
    const back = (I) => (I.st.w < -0.6 ? 1 : 0), fwd = (I) => (I.st.w > 0.3 ? 1 : 0);
    const etVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => {
        const x = h.x, y = BY(h.y, h.z), f = pass === 'solidFront', W = FW / FP, HH = FH / FP; ctx.save(); neck(ctx, h);
        const inBulb = (up, fn) => { ctx.save(); ctx.translate(x, y - (up ? UP0 : DN0)); if (up) ctx.scale(1, -1); fn(); ctx.restore(); }, gl = (im) => ctx.drawImage(im, -GW / GP / 2, -0.2, GW / GP, GH / GP);
        if (!f) { ctx.drawImage(FRB(), x - W / 2, y - FT, W, HH); inBulb(1, () => { gl(GLB()); sea(ctx, I); gl(GLF()); }); inBulb(0, () => { gl(GLB()); dune(ctx, I); gl(GLF()); }); }
        else ctx.drawImage(FRF(), x - W / 2, y - FT, W, HH);
        ctx.restore();
      } },
      // behind it all: night above, day below
      { lo: 1, hq: 1, kind: 'glow', side: -1, at: B(14), r: 9, color: '#1a7aff', alpha: 0.32, pulse: [0.05, 1.2] },
      { lo: 1, hq: 1, kind: 'glow', side: -1, at: B(-1), r: 9, color: '#ff8a1a', alpha: 0.3, pulse: [0.05, 1.5] },
      { lo: 1, side: -1, local: 1, at: B(12), shape: { k: 'disk', r: 6 }, rate: 5, prewarm: 4, life: [2.6, 4], speed: [0.4, 1.2], dir: 'down', spread: 0.8, tex: 'vapor', size: [2.2, 4.2, 5.4], alpha: [0, 0.22, 0.14, 0], pick: ['#2a8aff', '#1ac0ff', '#5a5aff'], rot: [0, TAU], spin: [0.1, 0.5] },
      { lo: 1, hq: 1, side: -1, local: 1, at: B(1), shape: { k: 'disk', r: 6 }, rate: 5, prewarm: 4, life: [2.6, 4], speed: [0.3, 1], dir: 'up', spread: 0.8, tex: 'vapor', size: [2, 4, 5.2], alpha: [0, 0.2, 0.12, 0], pick: ['#ff9a2a', '#ff6a14', '#ffc040'], rot: [0, TAU], spin: [-0.5, -0.1] },
      { lo: 2, kind: 'glow', side: -1, at: B(TOPZ - 3), tex: 'flare', v: 1, r: 7.6, spin: 0.1, color: '#2ab0ff', alpha: 0.6, pulse: [0.1, 2] },
      // the thread that runs through you, and the shine of what is in the glass
      { kind: 'draw', draw: (ctx, I, h, pass) => {
        const st = I.st, f = pass === 'front', x = h.x, y = BY(h.y, h.z), pk = DN0 - BH * (1 - 0.16 - 0.72 * (1 - st.f)), fl = Math.min(1, Math.abs(st.w)); ctx.save(); neck(ctx, h);
        grains(ctx, I, h, f); if (f) { ctx.restore(); return; } K.add(ctx);
        K.glow(ctx, '#3ad0ff', x, y - UP0 - 3.4, 5.4, 0.42 * (0.35 + 0.65 * st.f)); K.glow(ctx, '#ffb040', x, y - DN0 + 4, 5.4, 0.46 * (1.05 - 0.7 * st.f)); K.glow(ctx, '#e8f8ff', x, y - 2.4, 2.8, 0.22);
        const g = ctx.createLinearGradient(0, y - UP0, 0, y - pk); g.addColorStop(0, '#5ae0ff'); g.addColorStop(0.36, '#ffffff'); g.addColorStop(0.55, '#ffe6a0'); g.addColorStop(1, '#ffa830'); ctx.fillStyle = g; for (const [w, al] of [[0.8, 0.14], [0.4, 0.3], [0.14, 0.9]]) { ctx.globalAlpha = al * fl; ctx.fillRect(x - w / 2, y - UP0 - 0.4, w, UP0 + 0.4 - pk); } ctx.globalAlpha = 1; K.norm(ctx); ctx.restore();
      } },
      ...[0, 1, 2, 3, 4, 5].map(strut),
      { kind: 'draw', draw: faces },
      // nights coming in from above, a slow whirl of them over the glass
      { lo: 2, local: 1, at: B(TOPZ + 3.4), flat: [0, 0.16], rate: 0.8, prewarm: 5, life: [3, 4.2], tex: 'swirl', size: [7.4, 5.6, 3.2], alpha: [0, 0.8, 0.7, 0], spin: [1.4, 2.4], rot: [0, TAU], pick: ['#3ac0ff', '#5a7aff', '#8aeaff'] },
      ...[0, 1, 2, 3].map((i) => { const a = (I) => (i / 4) * TAU + I.st.rt * 0.35; return { hq: i % 2, kind: 'beam', tex: 'flow', v: i % 2, tile: 7, scroll: 9, seg: 16, from: (I, h) => [h.x + Math.cos(a(I)) * 8.4, h.y + Math.sin(a(I)) * 7, h.z + 21], mid: (I, h) => [h.x + Math.cos(a(I) + 1.1) * 6, h.y + Math.sin(a(I) + 1.1) * 5, h.z + 20], to: (I, h) => [h.x, h.y, h.z + TOPZ + 0.8], width: [2, 1.5, 0.6], color: ['#2a5aff', '#3ac0ff', '#d0faff'], alpha: [0, 0.75, 0.9] }; }),
      { local: 1, at: B(TOPZ + 1), shape: { k: 'cyl', r: 8, r0: 4, h: 7 }, rate: 26, when: fwd, life: [0.9, 1.5], speed: [0.5, 2], dir: 'tan', attract: { to: () => [0, 0, 0.6], k: 13, swirl: 6, kill: 0.8 }, tex: 'streak', stretch: 0.16, maxLen: 3, size: [0.07, 0.16, 0.14], alpha: [0, 1, 0.9, 0], pick: ['#ffffff', '#8ae8ff', '#5a9aff'] },
      // days running out of the bottom, across the floor and up into the air round you
      { at: B(0.1), shape: { k: 'cyl', r: 8.2, r0: 2, h: 2 }, rate: 56, prewarm: 2, life: [1.4, 2.8], speed: [1.4, 4], dir: 'up', spread: 0.2, orbit: 0.6, twinkle: 6, tex: 'ember', size: [0.14, 0.24, 0.08], sj: [0.5, 2], alpha: [0, 1, 0.9, 0], color: ['#ffe6a0', '#ffb030', '#e06010'] },
      { local: 1, at: B(0.05), shape: { k: 'ring', r: 7, r0: 6.2 }, rate: 70, life: [0.45, 0.95], speed: [0.6, 1.6], dir: 'up', orbit: 0.8, tex: 'lick', size: [0.35, 0.85, 0.6], sj: [0.6, 1.6], alpha: [0, 0.8, 0.6, 0], color: GOLD, rot: [-0.25, 0.25] },
      // the sun and the moon, on the track with no end
      { kind: 'orbit', n: 1, speed: 1.5, path: eight(9.3, 0, 6.6, 1), trail: { ribbon: 1, time: 2.2, width: [0.7, 1.2, 0.85, 0.4, 0], color: ['#ffe0a0', '#ffa020', '#ff5a10', '#8a1a10'], alpha: [0.95, 0.9, 0.65, 0.3, 0] }, draw: orb('#ff9a28', 0) },
      { kind: 'orbit', n: 1, phase: 0.5, speed: 1.5, path: eight(9.3, 0, 6.6, 1), trail: { ribbon: 1, time: 2.2, width: [0.7, 1.2, 0.85, 0.4, 0], color: ['#d0f8ff', '#3ac0ff', '#2a5aff', '#2a1a9a'], alpha: [0.95, 0.9, 0.65, 0.3, 0] }, draw: moon },
      { hq: 1, kind: 'orbit', n: 2, speed: -1.25, path: eight(7.6, 1.57, 8.4, 1), trail: { ribbon: 1, time: 1.6, width: [0.3, 0.6, 0.4, 0.2, 0], color: ['#ffffff', '#ffe0a0', '#8ae0ff'], alpha: [0.9, 0.7, 0.4, 0] } },
      // winds
      { lo: 1, local: 1, at: B(5), flat: [0.1, 0.9], rate: 0.5, prewarm: 5, life: [3.2, 4.4], tex: 'swirl', size: [6, 8.4, 9.4], alpha: [0, 0.5, 0.36, 0], spin: [0.9, 1.7], rot: [0, TAU], pick: ['#ff9a2a', '#3ab0ff'] },
      { lo: 2, local: 1, at: B(3), flat: [0.05, 0.7], rate: 1.5, life: [0.55, 0.9], tex: 'slash', size: [3, 6.4, 8.2], alpha: [0, 0.95, 0.6, 0], spin: [5, 8], rot: [0, TAU], pick: ['#ffb63a', '#4ad0ff'] },
      // the works: numerals and little wheels, let go
      { local: 1, at: B(1), shape: { k: 'cyl', r: 8.6, r0: 4, h: 14, fy: 0.86 }, rate: 6, prewarm: 3, life: [2, 3.4], speed: [0.5, 1.3], dir: 'up', orbit: 0.25, tex: 'numeral', size: [0.4, 0.9, 0.8], sj: [0.7, 1.3], alpha: [0, 1, 0.8, 0], pick: ['#ffc050', '#6ae0ff'], rot: [-0.3, 0.3] },
      { hq: 1, local: 1, at: B(1), shape: { k: 'cyl', r: 8.8, r0: 5, h: 14, fy: 0.86 }, rate: 3, prewarm: 3, life: [2.4, 3.8], speed: [0.2, 0.8], dir: 'up', orbit: -0.25, tex: 'gear', size: [0.3, 1, 0.9], sj: [0.6, 1.4], alpha: [0, 0.9, 0.7, 0], pick: ['#ffa83a', '#ffd070'], rot: [0, TAU], spin: [-1.6, 1.6] },
      { local: 1, at: B(6.5), shape: { k: 'sphere', r: 9.2, fz: 1.15 }, rate: 30, prewarm: 2, life: [1.2, 2.4], speed: [0.2, 0.8], dir: 'up', orbit: 0.12, twinkle: 6, tex: 'glint', size: [0.1, 0.75, 0.1], sj: [0.5, 1.5], alpha: [0, 1, 0], pick: ['#ffffff', '#ffe0a0', '#a0ecff'] },
      { at: B(0.1), shape: { k: 'cyl', r: 7.8, r0: 1.4, h: 3 }, rate: 26, when: fwd, life: [0.8, 1.4], speed: [7, 13], dir: 'up', tex: 'streak', stretch: 0.17, maxLen: 3.6, size: [0.07, 0.15, 0.05], alpha: [0, 0.9, 0], pick: ['#ffe0a0', '#ffb040', '#8ae8ff'] },
      { lo: 1, hq: 1, local: 1, at: B(5), shape: { k: 'sphere', r: 8.6, fz: 0.9 }, rate: 6, prewarm: 4, life: [3, 5], speed: [0.2, 0.7], dir: 'up', tex: 'soft', size: [0.4, 0.75, 0.6], sj: [0.5, 1.7], alpha: [0, 0.4, 0], pick: ['#ffb040', '#4ac0ff'] },
      // on the floor: the hour, and every second of it
      { lo: 2, kind: 'draw', draw: (ctx, I, h, pass) => { if (pass !== 'back') return; ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx); ctx.rotate(-I.st.rt * 0.16); ctx.globalAlpha = 0.5; ctx.drawImage(V.tex('dial', '#ff9a2a'), -9.4, -9.4, 18.8, 18.8); K.norm(ctx); ctx.restore(); } },
      { kind: 'ring', ground: 1, every: [1, 1], life: 1.9, r: [1, 9.8], alpha: [0.75, 0.35, 0], width: [0.4, 0.14, 0.04], color: ['#fff0c0', '#ffa830', '#3a8aff'] },
      { kind: 'ring', local: 1, at: NECK, axis: () => T1, fire: (I) => I.st.now, life: 1.6, r: [2, 13], alpha: [1, 0.5, 0], width: [0.6, 0.22, 0.04], color: ['#ffffff', '#5ae0ff', '#ffa030'] },
      // on you
      { at: B(3), shape: { k: 'body' }, rate: 18, life: [0.5, 0.95], speed: [0.9, 2.2], dir: 'up', spread: 0.25, tex: 'lick', size: [0.32, 0.7, 0.52], sj: [0.6, 1.4], alpha: [0, 0.6, 0.5, 0], color: SKY, rot: [-0.35, 0.35] },
      { at: B(1), shape: { k: 'body' }, rate: 14, life: [0.5, 0.95], speed: [0.9, 2.2], dir: 'down', spread: 0.25, tex: 'lick', size: [0.32, 0.7, 0.52], sj: [0.6, 1.4], alpha: [0, 0.6, 0.5, 0], color: GOLD, rot: [Math.PI - 0.35, Math.PI + 0.35] },
      { at: B(3), shape: { k: 'sphere', r: 1 }, burst: { n: 14, every: [0.5, 0.5] }, life: [0.6, 1.1], speed: [7, 15], drag: 1.8, acc: [0, 0, -7], tex: 'streak', stretch: 0.12, maxLen: 2.2, size: [0.12, 0.1, 0.02], alpha: [1, 1, 0], pick: ['#fff2c0', '#ffb030', '#6ae0ff'] },
      { at: B(3), shape: { k: 'body' }, rate: 3.4, life: [0.14, 0.26], fps: 26, tex: 'bolt', size: [1, 1.5], sj: [0.7, 1.4], alpha: [1, 0.8, 0], pick: ['#6ad8ff', '#ffd070'], rot: [0, TAU] },
      ...[-1, 1].map((s) => ({ hq: 1, kind: 'trail', ribbon: 1, at: (I, h) => K.hand(h, s), time: 0.6, width: [0.1, 0.4, 0.2, 0], color: s < 0 ? ['#ffe0a0', '#ff9a20'] : ['#c0f4ff', '#3ab8ff'], alpha: [0.8, 0.5, 0] })),
      // time going back: it all runs up into the sky again
      { at: B(0.1), shape: { k: 'cyl', r: 8, r0: 0.6, h: 5 }, rate: 170, when: back, life: [0.7, 1.2], speed: [14, 24], dir: 'up', tex: 'streak', stretch: 0.14, maxLen: 4, size: [0.08, 0.18, 0.06], alpha: [0, 1, 0], pick: ['#ffe0a0', '#ffb030', '#8ae8ff', '#ffffff'] },
      { lo: 2, local: 1, at: B(3), flat: [0, 0.4], rate: 5, when: back, life: [0.5, 0.8], tex: 'slash', size: [3, 6.6, 8.6], alpha: [0, 1, 0.65, 0], spin: [-12, -8], rot: [0, TAU], pick: ['#8aeaff', '#ffd070'] },
      { at: B(0.1), shape: { k: 'disk', r: 2.4 }, rate: 40, life: [0.9, 1.8], speed: [0.5, 1.8], dir: 'up', tex: 'lick', size: [0.5, 0.9, 0.5], sj: [0.6, 1.5], alpha: [0, 0.8, 0.6, 0], color: GOLD, rot: [-0.3, 0.3], when: (I) => I.st.mv },
    ];
    SIG.eternity = {
      vfx: etVfx,
      soft: 1,
      reach: { rx: 12, up: 25, dn: 10, mv: 4 },
      plateZ: 23.4,
      view: { k: 0.38, y: -3.6 },
      // the gold stands in front of the light behind it
      occlude(ctx, I, h) { const W = FW / FP, HH = FH / FP, y = BY(h.y, h.z); ctx.save(); neck(ctx, h); ctx.globalAlpha = 0.85; for (const im of [FRB(), FRF()]) ctx.drawImage(im, h.x - W / 2, y - FT, W, HH); ctx.restore(); ctx.globalAlpha = 1; },
      init(I, st) { st.lt = 3; st.rt = 0; st.w = 1; st.f = 1; st.ph = 'run'; st.pt = 0; st.mv = 0; },
      tint() { return { c: [226, 240, 255], k: 0.36, e: 0.04 }; },
      light() { return { r: 21, c: '#ffc880', f: 0.95, g: 0.42 }; },
      // time going back: you lift it up with both hands
      pose(I) {
        const st = I.st, cur = (I.mant && I.mant.cur) || {}, k = K.ease(cl(-st.w / 2)); if (k <= 0.01) return null;
        const mix = (n, v) => (cur[n] === undefined ? 0 : cur[n]) * (1 - k) + v * k;
        return { armL: mix('armL', 2.75), armR: mix('armR', 2.75), armLside: mix('armLside', 0.28), armRside: mix('armRside', -0.28), look: mix('look', 0.55) };
      },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12; st.pt += dt; st.now = false; st.mv += ((mv ? 1 : 0) - st.mv) * Math.min(1, dt * 5); const go = (p) => { st.ph = p; st.pt = 0; if (p !== 'stop') st.now = true; };
        if (st.ph === 'run' && st.lt >= RUN) go('stop'); else if (st.ph === 'stop' && st.pt > 1.5) go('back'); else if (st.ph === 'back' && st.lt <= 0) go('rest'); else if (st.ph === 'rest' && st.pt > 0.7) go('run');
        const to = st.ph === 'run' ? (mv ? 1.5 : 1) : st.ph === 'back' ? -3.4 : 0; st.w += (to - st.w) * Math.min(1, dt * 4);
        st.lt = Math.max(-0.2, Math.min(RUN + 0.2, st.lt + st.w * dt)); st.rt += st.w * dt; st.f = 1 - cl(st.lt / RUN);
      },
      ground(ctx, I, h) { const B0 = A.Biomes, dk = h.preview ? 1 : B0 && B0.darkness ? B0.darkness() : 1; ctx.save(); K.ground(ctx, h.x, h.y - 2, h.z); const g = ctx.createRadialGradient(0, 0, 3, 0, 0, 14); g.addColorStop(0, `rgba(8,10,34,${0.12 + 0.44 * dk})`); g.addColorStop(0.55, `rgba(8,10,36,${0.06 + 0.3 * dk})`); g.addColorStop(1, 'rgba(6,8,28,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill(); ctx.translate(0, 2); K.add(ctx); K.glow(ctx, '#ff9a2a', 0, 0, 8.4, 0.36); K.glow(ctx, '#4ad8ff', 0, 0, 4, 0.2); K.norm(ctx); ctx.restore(); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // EVENT HORIZON — a black hole hung behind its wearer like a gate
  // =====================================================================
  {
    const HZ = 7.4, HY = -3.6, RS = 2.7;
    const DISK = ['#fffbe8', '#fff0b0', '#ffd27a', '#ffb84a', '#ff8a2a', '#e8581a', '#b8360e', '#7a1e08'];
    // the sky behind it: every star there is smeared into an arc, the nearer the hole the longer
    const EF = K.surf;
    const EHSKY = () => EF.canvas('ehsky', 380, 380, (g) => {
      g.drawImage(EF.tex('ehsky0', 380, 380, (u, v) => {
        const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return null;
        const a = Math.atan2(y, x) + 1.1 / (r + 0.12), cx = Math.cos(a), cy = Math.sin(a), ed = EF.fbm(x * 3.4 + 4, y * 3.4, 5, 3), al = K.ease(cl((0.97 - r - (ed - 0.5) * 0.36) / 0.42)); if (al < 0.01) return null;
        const d = EF.fbm(cx * 2.1 * (0.5 + r) + 6, cy * 2.1 * (0.5 + r) + 6, r * 5, 4), e = cl((d - 0.44) * 3.6), w = cl(1.25 - r * 1.3);
        return [8 + e * (40 + 92 * w), 6 + e * (18 + 34 * w), 18 + e * (62 - 40 * w), al * 0.95];
      }), 0, 0);
      const rr = K.rng(19); g.translate(190, 190); g.lineCap = 'round';
      for (let i = 0; i < 330; i++) { const r = 44 + Math.pow(rr(), 0.8) * 128, a = rr() * TAU, l = Math.min(1.5, 15 * Math.pow(r / 44, -2.2) * (0.05 + 0.13 * rr())) + 0.006, k = 1 - Math.pow(r / 176, 4); g.strokeStyle = A.rgb(['#ffffff', '#cfe0ff', '#ffe2b0', '#ffc890'][i % 4], (0.25 + 0.7 * rr()) * k); g.lineWidth = 0.6 + rr() * 1.1; g.beginPath(); g.arc(0, 0, r, a, a + l); g.stroke(); }
    });
    // hot matter, painted: threads of it drawn out along the way it turns. q0: the hole in its middle
    const HOTR = EF.ramp([[0, '#fff0c4'], [0.16, '#ffd883'], [0.36, '#ffac40'], [0.6, '#f0691c'], [0.82, '#a82e0c'], [1, '#4a0f06']]);
    const MATTER = (key, q0, fr, thin) => EF.tex('eh' + key, 360, 360, (u, v) => {
      const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1 || r <= q0) return null;
      const q = (r - q0) / (1 - q0), a = Math.atan2(y, x) + q * 1.5, cx = Math.cos(a) * 1.7 + 4, cy = Math.sin(a) * 1.7 + 4, n = EF.fbm(cx, cy, r * fr, 4), m = EF.fbm(cx * 0.7 + 3, cy * 0.7, r * fr * 0.3 + 7, 2), b = cl((n - 0.3) * 2.3) * (0.45 + 1.1 * m), c = EF.at(HOTR, Math.round(cl(q * thin + 0.12 - 0.1 * b) * 255)), l = 0.3 + 1.05 * b;
      return [Math.min(255, c[0] * l), Math.min(255, c[1] * l), Math.min(255, c[2] * l), cl(q * 14) * cl((1 - q) * 3.2) * cl(0.12 + b * 1.7)];
    });
    // the side that comes toward you burns brighter, the side that leaves is red and dim
    const beamed = (g, w, h) => { g.globalCompositeOperation = 'source-atop'; const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(255,226,150,0.3)'); q.addColorStop(0.3, 'rgba(255,190,90,0.1)'); q.addColorStop(0.5, 'rgba(60,8,0,0.05)'); q.addColorStop(1, 'rgba(58,6,2,0.68)'); g.fillStyle = q; g.fillRect(0, 0, w, h); };
    // the layers that fill the space round it: a corona of plasma licking off the rim, a jet of
    // light thrown out of its pole, a thread of you drawn up into it, matter spiralling in from all
    // round you, starlight dragged into arcs, ripples falling inward, and a swirl on the floor
    const SU = [0, -S, C], DEPTH = [0, C, S], SCR = () => [[1, 0, 0], SU];
    const JD = [Math.sin(-0.1), -S * Math.cos(-0.1), C * Math.cos(-0.1)];
    const HW = (I, h) => [h.x, h.y + HY, h.z + HZ];
    const along = (P, d, k) => [P[0] + d[0] * k, P[1] + d[1] * k, P[2] + d[2] * k];
    const ehVfx = () => [
      // a warm field behind the whole thing, so it reads as one body of light
      { kind: 'glow', under: 1, side: -1, at: HW, r: 13, color: '#ff7a2a', alpha: 0.08 },
      // corona: hot tongues licking off the rim, deep red ones further out, smoke of plasma
      { at: HW, side: -1, shape: { k: 'ring', r: RS * 1.12, r0: RS * 1.02, axis: SCR }, rate: 26, life: [0.35, 0.7], speed: [1.3, 2.8], drag: 1.4, tex: 'tongue', stretch: 0.6, maxLen: 2.6, size: [0.2, 0.36, 0.14], sj: [0.7, 1.3], alpha: [0, 0.3, 0.2, 0], color: ['#ffd890', '#ff9a3a', '#d8501a'] },
      { at: HW, side: -1, shape: { k: 'ring', r: RS * 1.3, r0: RS * 1.05, axis: SCR }, rate: 20, life: [0.6, 1.2], speed: [1.6, 3.2], drag: 0.5, tex: 'tongue', stretch: 1.4, maxLen: 5, size: [0.34, 0.6, 0.24], sj: [0.7, 1.3], alpha: [0, 0.32, 0.2, 0], color: ['#ff9a3a', '#e0481a', '#801808'] },
      { local: 1, at: HW, side: -1, shape: { k: 'ring', r: RS * 1.7, r0: RS * 1.1, axis: SCR }, rate: 16, life: [1.4, 2.4], speed: [0.3, 0.8], spinAxis: DEPTH, orbit: 0.35, tex: 'wisp', size: [0.8, 1.5, 2.1], alpha: [0, 0.2, 0.12, 0], color: ['#ff9a40', '#c0401a', '#5a1008'], rot: [0, TAU], spin: [-0.4, 0.4] },
      // flashes on the photon ring
      { at: HW, side: -1, shape: { k: 'ring', r: RS * 1.05, r0: RS, axis: SCR }, burst: { n: 2, every: [0.15, 0.45] }, life: [0.18, 0.32], tex: 'star', size: [0.2, 0.85, 0], alpha: [1, 1, 0], color: ['#ffffff'] },
      // the jet: a narrow beam out of the pole, sparks racing up it, a soft sheath, a bloom at its tip
      { kind: 'beam', side: -1, from: (I, h) => along(HW(I, h), JD, RS * 1.02), to: (I, h) => along(HW(I, h), JD, RS + 10), width: [0.2, 0.16, 0.04], color: ['#dff2ff', '#9ad0ff', '#6a9aff'], alpha: [0.8, 0.55, 0], glow: 3, flow: { n: 5, speed: 1.4, size: 0.75 }, seg: 10 },
      { at: (I, h) => along(HW(I, h), JD, RS), side: -1, shape: { k: 'sphere', r: 0.25 }, rate: 45, life: [0.5, 0.8], speed: [11, 15], dir: JD, spread: 0.035, tex: 'streak', stretch: 0.06, maxLen: 2.4, size: [0.12, 0.16, 0.06], alpha: [0, 1, 0.7, 0], color: ['#ffffff', '#a8d8ff', '#5a8cff'] },
      { at: (I, h) => along(HW(I, h), JD, RS), side: -1, shape: { k: 'sphere', r: 0.3 }, rate: 10, life: [0.9, 1.4], speed: [5, 8], dir: JD, spread: 0.06, tex: 'soft', size: [0.5, 1.0, 1.5], alpha: [0, 0.24, 0], color: ['#9ac8ff', '#4a6aff'] },
      // a thread of you, drawn up into it: a beam from your back to the shadow, motes riding it
      { kind: 'beam', side: -1, from: (I, h) => K.chest(h, 0, 0.7), to: (I, h) => along(HW(I, h), JD, -RS * 1.02), mid: (I, h, a, b) => [(a[0] + b[0]) / 2 + 0.5 * Math.sin(I.t * 1.3), (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], width: [0.1, 0.16, 0.2], color: ['#ffd28a', '#ffb050', '#ffd8a0'], alpha: [0.45, 0.7, 0.6], glow: 3, flow: { n: 4, speed: 0.9, size: 0.4 }, seg: 12 },
      { at: (I, h) => K.chest(h, 0, 0.2), shape: { k: 'sphere', r: 0.75 }, rate: 26, life: [1.6, 2.8], speed: [0.3, 0.8], dir: 'up', attract: { to: HW, k: 9, swirl: 5, axis: JD, kill: RS * 0.97, skill: RS * 1.02 }, tex: 'ember', stretch: 0.09, maxLen: 1.2, size: [0.08, 0.13, 0.06], alpha: [0, 1, 1, 0], color: ['#fff0c8', '#ffb050'] },
      // matter from all round you, spiralling up and in: long streaks through the space you stand in
      { shape: { k: 'cyl', r: 7.5, r0: 2.2, h: 4.5 }, rate: 64, life: [2.6, 4], speed: [0.2, 0.6], dir: 'up', attract: { to: HW, k: 6, swirl: 7, axis: JD, kill: RS * 1.05, skill: RS * 1.04 }, tex: 'streak', stretch: 0.16, maxLen: 3, size: [0.06, 0.11, 0.07], sj: [0.7, 1.4], alpha: [0, 0.9, 0.9, 0], color: ['#ffe2a8', '#ff9a40', '#ff6a20'] },
      // four long streams of it, swept up out of the floor round you and into the far tips of the
      // disk, swaying: a funnel of matter feeding it
      ...[0, 1, 2, 3].map((i) => {
        const sd = i < 2 ? -1 : 1, ph = i * 1.7;
        const ang = (I) => (sd < 0 ? Math.PI : 0) + (i % 2 ? 0.9 : -0.9) * sd + 0.5 * Math.sin(I.t * 0.4 + ph);
        return { kind: 'beam', from: (I, h) => { const a = ang(I); return [h.x + Math.cos(a) * 3.6, h.y + Math.sin(a) * 3, h.z + 0.1]; },
          mid: (I, h) => { const a = ang(I); return [h.x + Math.cos(a) * 1.5 + sd * 5.5, h.y + Math.sin(a) * 1.5 - 2.6, h.z + 3.4]; },
          to: (I, h) => { const H = HW(I, h), th = (i % 2 ? 0.25 : -0.3) + 0.15 * Math.sin(I.t * 0.5 + ph), r = RS * 3.6; return [H[0] + sd * r * Math.cos(th), H[1] - r * Math.sin(th) * FL * S, H[2] + r * Math.sin(th) * FL * C]; },
          width: [0.04, 0.1, 0.14], color: ['#c0501a', '#ff9a40', '#ffd8a0'], alpha: [0, 0.16, 0.26], glow: 3, core: 0, flow: { n: 9, speed: 0.4 + i * 0.06, size: 0.3 }, seg: 18 };
      }),
      // a warm haze of dust over the floor, dragged round you
      { local: 1, ground: 1, at: (I, h) => [h.x, h.y + HY * 0.3, h.z + 0.05], shape: { k: 'ring', r: 7, r0: 2.5 }, rate: 6, life: [3, 5], orbit: -0.7, pull: 0.6, tex: 'nebula', size: [1, 1.8, 2.2], alpha: [0, 0.3, 0], color: ['#ff9a40', '#c04a1a'], rot: [0, TAU], spin: [-0.3, 0.3] },
      // rocks torn off the ground, tumbling in (solid, not light)
      { shape: { k: 'disk', r: 6 }, rate: 3, life: [3, 4.5], speed: [0.6, 1.2], dir: 'up', attract: { to: HW, k: 4, swirl: 4, axis: JD, kill: RS * 1.05, skill: RS * 1.04 }, tex: 'shard', add: 0, size: [0.14, 0.2, 0.1], sj: [0.7, 1.4], alpha: [0, 1, 1, 0], color: ['#6a4a3a'], rot: [0, TAU], spin: [-5, 5] },
      // starlight dragged round into arcs, and ripples falling inward
      { local: 1, at: HW, side: -1, shape: { k: 'ring', r: 13, r0: RS * 1.7, axis: SCR }, rate: 22, life: [1.6, 2.6], spinAxis: DEPTH, orbit: 0.5, tex: 'streak', stretch: 0.55, maxLen: 2.6, size: [0.04, 0.07, 0.04], alpha: [0, 0.85, 0], color: ['#e8f0ff'] },
      { local: 1, at: HW, side: -1, shape: { k: 'sphere', r: 12 }, rate: 14, life: [0.6, 1.3], tex: 'glint', size: [0, 0.36, 0], alpha: [0, 1, 0], color: ['#fff4e0'] },
      { kind: 'ring', side: -1, at: HW, axis: SCR, every: [1, 1.4], life: 2.4, r: [12, RS * 1.08], alpha: [0, 0.1, 0.3], width: [0.35, 0.25, 0.14], color: ['#ff9a40', '#ffd8a0'] },
      // three burning fragments caught in orbit round you, with long trails
      { kind: 'orbit', at: (I, h) => [h.x, h.y, h.z + 2.6], n: 3, r: [3.2, 3.9, 4.6], tilts: [0.5, -0.45, 0.95], yaws: [0, 2.1, 4.2], speed: 1.1, speeds: [1.25, 1, 0.8], bob: 0.3, body: { tex: 'glow', size: 0.42, color: '#ffe8c0' }, trail: { time: 0.9, width: [0.16, 0], color: ['#fff0d0', '#ff9a40', '#a8300a'], alpha: [0.9, 0] } },
      // on the floor: the well's swirl, dust drawn round and in
      { kind: 'sigil', ground: 1, at: (I, h) => [h.x, h.y + HY * 0.6, h.z], style: 'swirl', r: 6.5, spin: -0.6, color: '#ff9a40', alpha: 0.32 },
      { local: 1, ground: 1, at: (I, h) => [h.x, h.y + HY * 0.6, h.z + 0.05], shape: { k: 'ring', r: 7, r0: 2.5 }, rate: 30, life: [2.5, 3.5], orbit: -0.9, pull: 1.3, tex: 'dust', size: [0.06, 0.1, 0.04], alpha: [0, 0.8, 0], color: ['#ffd28a', '#ff8a2a'] },
    ];
    SIG.eventhorizon = {
      plateZ: 24.2,
      soft: 1,
      view: { k: 0.4, y: -6.4 },
      vfx: ehVfx,
      reach: { rx: 14, up: 30, dn: 6 },
      // nothing shines through the shadow
      occlude(ctx, I) { const c = I.st.c; if (!c) return; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(c[0], c[1], RS * 0.99, 0, TAU); ctx.fill(); },
      init(I, st) { st.deb = 0; st.hist = []; st.ht = 0; st.spots = [0, 1, 2, 3, 4].map((i) => ({ a: i * 1.3, r: 1.5 + i * 0.32, w: 1.6 / (1 + i * 0.4) })); },
      tint() { return { c: [255, 214, 160], k: 0.45, e: 0.03 }; },
      light() { return { r: 22, c: '#ffb84a', f: 1, g: 0.4 }; },
      // the hole pulls on you: you lean toward it, and every few seconds an arm is dragged up into it
      pose(I) {
        const st = I.st, cur = (I.mant && I.mant.cur) || {}, k = st.pull || 0, rel = st.rel || 0;
        const o = { lean: (cur.lean || 0) + 0.18 * Math.cos(rel), roll: (cur.roll || 0) - 0.16 * Math.sin(rel) };
        if (k > 0) {
          const arm = st.pside > 0 ? 'armR' : 'armL', side = arm + 'side';
          o[arm] = (cur[arm] || 0) * (1 - k) + 2.6 * k; o[side] = (cur[side] || 0) * (1 - k) + (st.pside > 0 ? -0.35 : 0.35) * k;
          o.look = (cur.look || 0) * (1 - k) + 0.5 * k;
        }
        return o;
      },
      update(I, dt, h) {
        const st = I.st;
        st.c = [h.x, BY(h.y + HY, h.z + HZ)];
        // which way the hole is from where you face (it hangs behind you on the screen, up the world)
        const d = K.dirs(h); st.rel = Math.atan2(-d.ry, -d.fy);
        st.pt = (st.pt || 0) + dt;
        if (st.pt > 6.5) { st.pt = 0; st.pside = Math.sin(st.rel) > 0 ? 1 : -1; }
        st.pull = st.pt < 1.8 && st.pside ? Math.sin(Math.PI * st.pt / 1.8) : 0;
        if (st.pull > 0.6 && Math.random() < dt * 30 * I.q) { const hp = K.hand(h, st.pside); I.add({ x: hp[0], y: hp[1], z: hp[2], life: 6, sz: A.rnd(0.06, 0.1), add: 1, fin: 0.3, upd: debUpd, draw: debDraw, px: null, py: null, tx: h.x, ty: h.y + HY, tz: h.z + HZ, vx: 0, vy: 0, vz: 0, col: '#ffd27a' }); }
        for (const s of st.spots) s.a += dt * s.w;
        // matter torn off the ground, stretched thin on the way in
        st.deb += dt * 7 * I.q;
        while (st.deb > 1) {
          st.deb -= 1;
          const a = Math.random() * TAU, r = A.rnd(1.6, 6);
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.8, z: h.z + 0.1, life: 6, sz: A.rnd(0.06, 0.12), add: 1, fin: 0.3, upd: debUpd, draw: debDraw, px: null, py: null, tx: h.x, ty: h.y + HY, tz: h.z + HZ, col: Math.random() < 0.5 ? '#ffd27a' : '#ff8a2a' });
        }
        // afterimages when moving: dragged toward the horizon
        st.ht -= dt;
        if (h.faces && h.faces.length && h.moving > 0.2 && st.ht <= 0) { st.ht = 0.07; st.hist.push({ f: h.faces.map((f) => f.pts.slice()), age: 0 }); }
        for (const q of st.hist) q.age += dt;
        while (st.hist.length && st.hist[0].age > 0.6) st.hist.shift();
      },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y + HY * 0.6, h.z);
        K.add(ctx);
        K.glow(ctx, '#ff8a2a', 0, 0, 5, 0.32);
        K.glow(ctx, '#ffd27a', 0, -0.6, 2.6, 0.22);
        K.norm(ctx);
        ctx.restore();
        // spacetime, sagging under the weight: a grid on the floor pulled down into a well beneath the hole
        const ox = h.x, oy = h.y + HY, G = 5.5, STEP = 0.75;
        const P = (x, y) => {
          const r = Math.hypot(x, y) || 0.001, pull = Math.min(r * 0.85, 2.6 / (r * 0.55 + 0.7)), d = 3.4 / (r * 0.7 + 1) * cl(1 - r / G);
          const k = (r - pull) / r;
          return [ox + x * k, BY(oy + y * k, h.z - d)];
        };
        K.add(ctx);
        ctx.lineWidth = 0.035;
        for (let pass = 0; pass < 2; pass++) for (let i = -G; i <= G; i += STEP) {
          ctx.beginPath();
          let pen = false;
          for (let j = -G; j <= G; j += 0.5) {
            const x = pass ? j : i, y = pass ? i : j, r = Math.hypot(x, y);
            if (r > G) { pen = false; continue; }
            const p = P(x, y);
            pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true;
          }
          ctx.strokeStyle = A.rgb('#ffb060', 0.3); ctx.stroke();
        }
        // rings sliding down into the well
        for (let k = 0; k < 4; k++) {
          const u = 1 - ((t * 0.18 + k / 4) % 1), r = 0.6 + u * (G - 1);
          ctx.strokeStyle = A.rgb('#ffd27a', 0.35 * (1 - u) + 0.05); ctx.lineWidth = 0.06;
          ctx.beginPath();
          for (let q = 0; q <= 48; q++) { const an = (q / 48) * TAU, p = P(Math.cos(an) * r, Math.sin(an) * r); q ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
          ctx.closePath(); ctx.stroke();
        }
        K.norm(ctx);
      },
      solidBack(ctx, I) {
        const st = I.st, t = I.t; if (!st.c) return; const [cx, cy] = st.c;
        // the sky it has bent, turning slowly round it
        { const r = 14.5; ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.025); ctx.drawImage(EHSKY(), -r, -r, r * 2, r * 2); ctx.restore(); }
        matter(I);
        // far half of the disk, behind the hole
        disk(ctx, cx, cy, t, st, false);
        // the far side of the disk, bent by gravity up over the top of the hole and under the
        // bottom: a thick smooth arch of light, brighter on the side coming toward you
        halo(ctx, cx, cy, t, st);
        // the shadow, and the thin ring of light that has gone round it
        ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.arc(cx, cy, RS, 0, TAU); ctx.fill();
        K.add(ctx);
        ctx.strokeStyle = 'rgba(255,250,236,0.95)'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(cx, cy, RS * 1.025, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,214,160,0.35)'; ctx.lineWidth = 0.22; ctx.beginPath(); ctx.arc(cx, cy, RS * 1.05, 0, TAU); ctx.stroke();
        K.norm(ctx);
        // near half of the disk, crossing in front of the shadow
        disk(ctx, cx, cy, t, st, true);
      },
      back(ctx, I) {
        const st = I.st, [cx, cy] = st.c;
        // you, spaghettified
        if (st.hist.length) {
          K.add(ctx);
          for (const q of st.hist) {
            const k = q.age / 0.6;
            ctx.save();
            ctx.translate(cx, cy); ctx.scale(1 - k * 0.55, 1 - k * 0.2); ctx.translate(-cx, -cy);
            ctx.translate(0, -k * 1.2);
            ctx.fillStyle = A.rgb('#ffb84a', 0.32 * (1 - k));
            ctx.beginPath();
            for (const pts of q.f) { ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); }
            ctx.fill();
            ctx.restore();
          }
          K.norm(ctx);
        }
      },
      post(ctx, I) {
        const [cx, cy] = I.st.c;
        K.add(ctx);
        // the disk's own light, so it burns in the dark
        { const B = A.Biomes, dk = B && B.darkness ? B.darkness() : 0, w = RS * DR, hh = (w * DH) / DW, q = RS * HR2; if (I.st.mc) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(TILT); ctx.globalAlpha = 0.12 + 0.42 * dk; ctx.beginPath(); ctx.rect(-q, -q, q * 2, q); ctx.clip(); ctx.drawImage(I.st.hc, -q, -q, q * 2, q * 2); ctx.restore(); ctx.save(); ctx.translate(cx, cy); ctx.rotate(TILT); ctx.globalAlpha = 0.12 + 0.42 * dk; ctx.drawImage(I.st.mc, 0, DH / 2, DW, DH / 2, -w, 0, w * 2, hh); ctx.restore(); } }
        // and smeared along its plane, like a camera sees it
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.1); ctx.scale(4.2, 0.32);
        K.glow(ctx, '#ff9a40', 0, 0, RS * 1.4, 0.16);
        ctx.restore();
        K.norm(ctx);
      },
    };
    // the disk is a thick ring of hot matter: streaks at real depths and heights, faster further in,
    // the far half behind the shadow and the near half crossing in front of it
    const DP = [];
    // hot white inside, through peach and orange, to a dull red at the edge
    const HOT = ['#fffaf0', '#fff0d8', '#ffe0b8', '#ffc890', '#ffa868', '#f08848', '#d0642c', '#9a401c'];
    { const rr = K.rng(41), gs = () => (rr() + rr() + rr() - 1.5) / 1.5;
      for (let i = 0; i < 300; i++) { const u = Math.pow(rr(), 1.1), r = RS * (1.2 + u * 3.0); DP.push({ r, th: rr() * TAU, w: 1.5 * Math.pow(RS / r, 1.5), z: gs() * (0.04 + 0.14 * u), col: HOT[Math.min(7, Math.floor(u * 8))], s: 0.03 + rr() * 0.06, len: 0.35 + rr() * 0.5 }); } }
    const FL = 0.15, TILT = -0.1;
    const DR = 4.7, DW = 660, DH = 128, HW2 = 400, HR2 = 2.05;
    // the disk and the bent image of its far side, worked out about thirty times a second
    function matter(I) {
      const st = I.st, t = I.t; if (st.mc && Math.abs(t - st.mt) < 0.032) return; st.mt = t;
      if (!st.mc) { const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }; st.mc = mk(DW, DH); st.hc = mk(HW2, HW2); }
      let g = st.mc.getContext('2d'), k = DW / 2 / DR; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, DW, DH);
      for (const [key, q0, fr, r, w, off, a] of [['c', 0.5, 13, 4.7, 0.3, 0.06, 1], ['b', 0.46, 12, 3.7, 0.55, 0.03, 0.95], ['a', 0.46, 10, 2.6, 1.05, 0, 1]]) for (const lay of [1, 0]) { g.setTransform(k * r, 0, 0, k * r * FL, DW / 2, DH / 2 + (lay ? 7 : 0) + off * k); g.rotate(t * w + lay * 0.3); g.globalAlpha = lay ? 0.45 : a; g.drawImage(MATTER(key, q0, fr, key === 'a' ? 0.45 : key === 'b' ? 0.75 : 1), -1, -1, 2, 2); }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; beamed(g, DW, DH);
      g = st.hc.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, HW2, HW2); k = HW2 / 2;
      for (const [y0, key, q0, r] of [[0, 'h', 1.03 / HR2, 1], [k, 'l', 1.03 / 1.5, 1.5 / HR2]]) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(0, y0, HW2, k); g.clip(); g.translate(k, k); g.scale(k * r, k * r); g.rotate((y0 ? 1 : -1) * t * 0.5); g.drawImage(MATTER(key, q0, y0 ? 16 : 11, 0.8), -1, -1, 2, 2); g.restore(); }
      beamed(g, HW2, HW2);
    }
    function disk(ctx, cx, cy, t, st, near) {
      const ct = Math.cos(TILT), sn = Math.sin(TILT), w = RS * DR, hh = (w * DH) / DW;
      const P = (r, th, z) => { const x = r * Math.cos(th), y = r * Math.sin(th) * FL - z; return [cx + x * ct - y * sn, cy + x * sn + y * ct]; };
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(TILT); ctx.drawImage(st.mc, 0, near ? DH / 2 : 0, DW, DH / 2, -w, near ? 0 : -hh, w * 2, hh); ctx.restore();
      K.add(ctx);
      // sparks in it: fine threads at their own heights
      for (let i = 0; i < DP.length; i += 3) {
        const d = DP[i], th = d.th + t * d.w, s = Math.sin(th);
        if ((s > 0) !== near) continue;
        const beam = 0.5 - 0.45 * Math.cos(th);
        ctx.strokeStyle = A.rgb(d.col, Math.min(1, 0.6 * beam + 0.06)); ctx.lineWidth = d.s * (0.6 + 0.5 * beam);
        ctx.beginPath();
        for (let k = 0; k <= 4; k++) { const q = P(d.r, th - d.len * (k / 4), d.z * 1.6); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
        ctx.stroke();
      }
      for (const sp of st.spots) { const a = ((sp.a % TAU) + TAU) % TAU; if (a < Math.PI !== near) continue; const q = P(RS * sp.r, a, 0); K.glow(ctx, '#ffe2a0', q[0], q[1], 0.45, 0.5); }
      K.norm(ctx);
    }
    // the far side of the disk, seen bent over the top of the hole and under the bottom
    function halo(ctx, cx, cy, t, st) { const w = RS * HR2; ctx.save(); ctx.translate(cx, cy); ctx.rotate(TILT); ctx.drawImage(st.hc, -w, -w, w * 2, w * 2); ctx.restore(); K.add(ctx); K.glow(ctx, '#ff9a40', cx, cy, RS * 2.4, 0.16); K.norm(ctx); }
    function debUpd(p, dt, I) {
      const dx = p.tx - p.x, dy = p.ty - p.y, dz = p.tz - p.z, d = Math.hypot(dx, dy, dz);
      if (d < 0.9) { p.age = p.life; return; }
      const acc = 26 / Math.max(1.5, d);
      p.vx += (dx / d) * acc * dt + (-dy / d) * acc * 0.25 * dt; p.vy += (dy / d) * acc * dt + (dx / d) * acc * 0.25 * dt; p.vz += (dz / d) * acc * dt;
      p.px = p.x; p.py = BY(p.y, p.z);
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    }
    function debDraw(ctx, p, bx, by, a) {
      const sp = Math.hypot(p.vx, p.vy, p.vz);
      const len = Math.min(2.4, 0.04 + sp * 0.09);
      const dx = p.vx, dy = p.vy * S - p.vz * C, l = Math.hypot(dx, dy) || 1;
      ctx.strokeStyle = A.rgb(p.col, a * 0.9); ctx.lineWidth = p.sz * Math.max(0.25, 1 - sp * 0.05); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx - (dx / l) * len, by - (dy / l) * len); ctx.lineTo(bx, by); ctx.stroke();
      ctx.lineCap = 'butt';
    }
  }

  // =====================================================================
  // PRIMORDIAL — you have not been born yet. A cosmic egg stands open round you: two halves of black
  // shell with the first sky on the inside of them, their broken edges on fire. Over your head burns
  // the first star, and everything there will ever be is pouring up out of it: it goes over in great
  // falling arcs, all colours, and lands round you as stars, dust and little living cells of light.
  // Four new worlds circle it on burning tracks. At every heartbeat it all jumps.
  // =====================================================================
  {
    const F = K.surf, RH = 3.9, RV = 5.7, NT = 11, NP = 16;
    // the broken edges: the back seam is a hairline crack, the front a big jagged hole
    const ZB = [], ZF = [];
    for (let j = 0; j <= NP; j++) { ZB.push((A.hash(j * 3.7) - 0.5) * 0.22); ZF.push(0.42 + A.hash(j * 5.3) * 0.38 + (j % 2) * 0.16); }
    // stars hung inside the egg, at real depths round you
    const INSIDE = [];
    for (let k = 0; k < 40; k++) INSIDE.push({ a: A.hash(k * 1.7) * TAU, r: 1.4 + A.hash(k * 2.3) * 1.9, z: (A.hash(k * 3.1) * 2 - 1) * 4, s: 0.03 + A.hash(k * 4.9) * 0.05, c: ['#ffffff', '#ffe0b0', '#d0e8ff', '#ffc8f0'][k % 4], ph: A.hash(k) * TAU });
    // cracks run in from the broken edge, from corner to corner of the shell's own facets
    const CRACK = [];
    { const rr = K.rng(63); for (let n = 0; n < 6; n++) { let j = 1 + Math.floor((n + rr()) * (NP - 2) / 6), i = NT; const P = [[j, i]], len = 4 + Math.floor(rr() * 7); for (let q = 0; q < len && i > 1; q++) { if (rr() < 0.75) i--; j = Math.max(1, Math.min(NP - 1, j + Math.floor(rr() * 3) - 1)); P.push([j, i]); if (q === 2 && rr() < 0.7) { const B = [[j, i]]; let bj = j, bi = i; for (let w = 0; w < 3 && bi > 1; w++) { bi--; bj = Math.max(1, Math.min(NP - 1, bj + (rr() < 0.5 ? 1 : -1))); B.push([bj, bi]); } CRACK.push(B); } } CRACK.push(P); } }
    // the sky on the inside wall: a warm nebula and a cold one, mixed by a third cloud
    const WARM = F.ramp([[0, '#0b0524'], [0.3, '#34106e'], [0.52, '#a01c8c'], [0.7, '#ff4f7a'], [0.86, '#ffb45c'], [1, '#fff3d0']]), COLD = F.ramp([[0, '#060a2a'], [0.35, '#123a96'], [0.6, '#1c8ed8'], [0.82, '#5cf0e0'], [1, '#f0fffa']]);
    const smp = (m, la, lo) => { const x = ((lo % 1) + 1) % 1 * 256, i = x | 0, f = x - i, r = Math.max(0, Math.min(127, (la * 128) | 0)) * 256; return m[r + i] * (1 - f) + m[r + ((i + 1) & 255)] * f; };
    // one half of the shell (side -1 left, 1 right) as quads in the world, with which way each faces
    function shell(I, h, side, out) {
      const st = I.st, d = K.dirs(h), E = st.E, t = I.t;
      const psi = st.open, gap = 0.2 + 0.55 * st.calm, sc = 1 + st.beat * 0.02;
      const cps = Math.cos(psi), sps = Math.sin(psi);
      const P = (th, ph, k) => {
        const sp = Math.sin(ph), rh = RH * (1 - 0.12 * Math.cos(ph)) * k * sc;
        let x = side * sp * Math.cos(th) * rh, y = sp * Math.sin(th) * rh;
        const z = Math.cos(ph) * RV * k * sc;
        // swing open about the hinge at the back
        const yr = y + RH;
        const x2 = x * cps + side * yr * sps, y2 = -side * x * sps + yr * cps - RH;
        x = x2 + side * gap; y = y2;
        return [E[0] + d.rx * x + d.fx * y, E[1] + d.ry * x + d.fy * y, E[2] + z];
      };
      const th0 = (j) => -Math.PI / 2 + ZB[j], th1 = (j) => Math.PI / 2 - ZF[j] * (0.55 + 0.45 * st.calm);
      const V = [], VI = [];
      for (let j = 0; j <= NP; j++) {
        const ph = 0.06 + (j / NP) * (Math.PI - 0.12), row = [], rowi = [];
        for (let i = 0; i <= NT; i++) { const th = A.lerp(th0(j), th1(j), i / NT); row.push(P(th, ph, 1)); if (i === NT || i === 0) rowi.push(P(th, ph, 0.86)); }
        V.push(row); VI.push(rowi);
      }
      st.V[side < 0 ? 0 : 1] = V;
      const cx = E[0], cy = E[1], cz = E[2];
      const face = (a, b, c, e, kind, la, lo) => {
        const mx = (a[0] + b[0] + c[0] + e[0]) / 4, my = (a[1] + b[1] + c[1] + e[1]) / 4, mz = (a[2] + b[2] + c[2] + e[2]) / 4;
        // the normal, turned to point out of the egg
        const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = e[0] - b[0], vy = e[1] - b[1], vz = e[2] - b[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        if (nx * (mx - cx) + ny * (my - cy) + nz * (mz - cz) < 0) { nx = -nx; ny = -ny; nz = -nz; }
        out.push({ p: [a, b, c, e], d: my * C + mz * S, f: my >= h.y, vis: ny * C + nz * S, n: [nx, ny, nz], kind, la, lo });
      };
      for (let j = 0; j < NP; j++) for (let i = 0; i < NT; i++) face(V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i], 0, 0.06 + 0.88 * (j + 0.5) / NP, (side > 0 ? 0.5 : 0) + (i + 0.5) / NT * 0.42);
      // thickness along both broken edges
      for (let j = 0; j < NP; j++) for (const e of [0, 1]) { const i = e ? NT : 0; face(V[j][i], VI[j][e], VI[j + 1][e], V[j + 1][i], 1, j / NP, e); }
    }
    function drawShell(ctx, I, h, front) {
      const st = I.st, t = I.t;
      if (!front || st.shT !== I.t) { st.sh = []; shell(I, h, -1, st.sh); shell(I, h, 1, st.sh); st.sh.sort((p, q) => p.d - q.d); st.shT = I.t; }
      // (what is in front of you goes thin while it is shut, so you can still be seen in there)
      const ga = front ? 0.5 + 0.42 * st.calm : 1, W1 = F.soft('cloud', 4), W2 = F.soft('gran', 6), star = [st.E[0], st.E[1] - 0.2, st.E[2] + 2.9];
      ctx.lineJoin = 'round';
      if (!front) { ctx.fillStyle = '#1c0f3c'; ctx.beginPath(); for (const f of st.sh) { if (f.f) continue; const q = f.p; for (let k = 0; k < 4; k++) { const x = q[k][0], y = BY(q[k][1], q[k][2]); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); } ctx.fill('nonzero'); }
      for (const f of st.sh) {
        if (f.f !== front) continue;
        const q = f.p, m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2, (q[0][2] + q[2][2]) / 2]; let col;
        // how near it is to the first star, and so how brightly lit
        const ds = Math.hypot(m[0] - star[0], m[1] - star[1], m[2] - star[2]), lit = 1 / (1 + ds * ds * 0.045);
        if (f.kind === 1) { const l = 0.62 + 0.5 * lit + 0.25 * st.beat + 0.2 * Math.sin(f.la * 40); const m = Math.min(1, l), w = Math.max(0, l - 1) * 0.8; col = [255 * m, 160 * m + 70 * w, 84 * m + 130 * w]; }
        else if (f.vis > 0) {
          // outside: black shell, a cold sheen where it turns away and a little light from above
          const L = Math.max(0, f.n[2] * 0.8 - f.n[0] * 0.35 + f.n[1] * 0.15), e = Math.pow(1 - Math.min(1, f.vis), 2), v = smp(W2, f.la, f.lo + 0.02 * t) / 255;
          col = [22 + 44 * L + 92 * e + 26 * v, 15 + 36 * L + 62 * e + 14 * v, 44 + 70 * L + 150 * e + 40 * v];
        } else {
          // inside: sky
          const v = Math.min(255, smp(W1, f.la, f.lo + t * 0.012) * (0.62 + 0.75 * lit) + 34 * st.beat), k = cl((smp(W2, f.la, f.lo * 0.7 - t * 0.008) / 255 - 0.38) * 3.4), a = F.at(WARM, v), b = F.at(COLD, v);
          col = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        }
        ctx.fillStyle = 'rgba(' + Math.min(255, col[0] | 0) + ',' + Math.min(255, col[1] | 0) + ',' + Math.min(255, col[2] | 0) + ',' + ga + ')';
        ctx.beginPath();
        for (let k = 0; k < 4; k++) { const x = q[k][0], y = BY(q[k][1], q[k][2]); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.closePath(); ctx.fill();
      }
      // gold in the cracks, and along the lip of the break
      K.add(ctx); ctx.lineCap = 'round';
      const path = new Path2D();
      for (const V of st.V) if (V) for (const P of CRACK) { let on = false; for (let k = 1; k < P.length; k++) { const a = V[P[k - 1][0]][P[k - 1][1]], b = V[P[k][0]][P[k][1]]; if (((a[1] + b[1]) / 2 >= h.y) !== front) { on = false; continue; } if (!on) path.moveTo(a[0], BY(a[1], a[2])); path.lineTo(b[0], BY(b[1], b[2])); on = true; } }
      const g = 0.45 + 0.55 * st.beat;
      ctx.strokeStyle = A.rgb('#ff9a3c', (0.3 * g + 0.08) * ga); ctx.lineWidth = 0.3; ctx.stroke(path); ctx.strokeStyle = A.rgb('#ffd98a', (0.5 + 0.4 * g) * ga); ctx.lineWidth = 0.06; ctx.stroke(path);
      ctx.beginPath(); for (const f of st.sh) { if (f.f !== front || f.kind !== 1 || !f.lo) continue; const a = f.p[0], b = f.p[3]; ctx.moveTo(a[0], BY(a[1], a[2])); ctx.lineTo(b[0], BY(b[1], b[2])); }
      ctx.strokeStyle = A.rgb('#ffe9b8', 0.6 + 0.4 * st.beat); ctx.lineWidth = 0.07; ctx.stroke();
      ctx.lineCap = 'butt'; K.norm(ctx);
    }
    // the stars hung inside it
    function inner(ctx, I, h, front) {
      const st = I.st, t = I.t, E = st.E, op = 0.5 + 0.5 * st.calm;
      K.add(ctx);
      for (const s of INSIDE) {
        const a = s.a + t * 0.08, x = E[0] + Math.cos(a) * s.r, y = E[1] + Math.sin(a) * s.r * 0.8 - 0.3, z = E[2] + s.z;
        if ((y >= h.y) !== front) continue;
        const k = 0.55 + 0.45 * Math.sin(t * 2.4 + s.ph); ctx.fillStyle = A.rgb(s.c, k * op); K.flare(ctx, x, BY(y, z), s.s * (2.2 + 2 * k), 0.2, 0); ctx.fill();
      }
      K.norm(ctx);
    }
    // the first star, burning at the top of the egg
    const FSTAR = F.ramp([[0, '#c8307a'], [0.35, '#ff8a5a'], [0.6, '#ffd890'], [0.82, '#fffbe8'], [1, '#e8ffff']]), FA = F.curve((z) => 1), FU = F.curve((z) => 0.02 + 0.2 * z);
    function firstStar(ctx, I, h, pass) {
      if (pass !== 'back') return;
      const st = I.st, t = I.t, E = st.E, x = E[0], y = BY(E[1] - 0.2, E[2] + 2.9), op = 0.35 + 0.65 * st.calm, R = 0.98 * (1 + 0.07 * st.beat);
      K.add(ctx);
      K.glow(ctx, '#ff9a6a', x, y, R * 3.6, (0.26 + 0.2 * st.beat) * op); K.glow(ctx, '#ffe0a0', x, y, R * 1.9, 0.3 * op);
      K.norm(ctx);
      const o = st.so || (st.so = F.orb(I.q < 0.6 ? 48 : 72));
      F.paint(o, { t, a: F.map('gran'), b: F.map('veins'), ra: t * 0.5, rb: -t * 0.35, ramp: FSTAR, az: FA, up: FU }); F.put(ctx, o, x, y, R);
      K.add(ctx); ctx.fillStyle = A.rgb('#fff6e0', 0.75 * op); K.flare(ctx, x, y, R * (2.5 + 0.5 * st.beat), 0.045, 0); ctx.fill(); K.norm(ctx);
    }
    // the four worlds: small shaded balls, turning, with their night side away from the egg
    const WORLD = [
      { r: 6.4, w: 0.86, s: 0.62, m: 'veins', n: 'gran', c: [[0, '#1a0806'], [0.45, '#5a1408'], [0.66, '#ff5a14'], [1, '#ffe890']] },
      { r: 7.9, w: -0.7, s: 0.98, m: 'bands', n: 'bands', ring: 1, c: [[0, '#7a4a8a'], [0.4, '#e0a0b0'], [0.7, '#ffe0b8'], [1, '#fff8ea']] },
      { r: 9.4, w: 0.62, s: 0.78, m: 'cloud', n: 'gran', c: [[0, '#04184a'], [0.48, '#0c5cb8'], [0.56, '#2aa86a'], [0.7, '#8ad070'], [0.85, '#ffffff'], [1, '#ffffff']] },
      { r: 10.9, w: 0.54, s: 0.66, m: 'gran', n: 'veins', c: [[0, '#1a5a7a'], [0.5, '#7ad8e8'], [0.8, '#e0fbff'], [1, '#ffffff']] },
    ];
    const WAZ = F.curve((z) => 1), WLZ = F.curve((z) => 0.55 + 0.45 * z), TLT = [0.2, -0.26];
    const wpos = (I, i) => { const q = WORLD[i], a = I.t * q.w + i * 1.72 + 0.4, x = Math.cos(a) * q.r, y = Math.sin(a) * q.r; return [I.st.E[0] + x, I.st.E[1] + y * 0.93, I.st.E[2] + x * TLT[0] - y * TLT[1] - 0.4]; };
    const night = () => F.tex('nightside', 64, 64, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r > 1) return null; const z = Math.sqrt(1 - r * r), l = -x * 0.86 + z * 0.5; return [6, 3, 26, cl(0.62 - l * 0.95) * 0.94 * cl((1 - r) * 32)]; });
    function worlds(ctx, I, h, front) {
      const st = I.st, t = I.t, O = st.wo || (st.wo = WORLD.map(() => F.orb(I.q < 0.6 ? 32 : 48))), L = WORLD.map((q, i) => [i, wpos(I, i)]).sort((a, b) => a[1][1] - b[1][1]), sx = st.E[0], sy = BY(st.E[1], st.E[2]);
      for (const [i, p] of L) {
        if ((p[1] >= h.y) !== front) continue;
        const q = WORLD[i], x = p[0], y = BY(p[1], p[2]), dir = Math.atan2(sy - y, sx - x);
        const ring = (near) => { if (!q.ring) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.36); ctx.scale(1, 0.34); for (const [r, w, c] of [[1.95, 0.34, 'rgba(255,214,170,0.85)'], [1.58, 0.2, 'rgba(190,130,170,0.8)']]) { ctx.strokeStyle = c; ctx.lineWidth = w * q.s; ctx.beginPath(); ctx.arc(0, 0, r * q.s, near ? 0 : Math.PI, near ? Math.PI : TAU); ctx.stroke(); } ctx.restore(); };
        ring(false);
        q.rp = q.rp || F.ramp(q.c);
        F.paint(O[i], { t, a: F.map(q.m), b: F.map(q.n), ra: t * (0.5 - i * 0.06), rb: t * (0.5 - i * 0.06), ramp: q.rp, az: WAZ, lz: WLZ }); F.put(ctx, O[i], x, y, q.s);
        ctx.save(); ctx.translate(x, y); ctx.rotate(dir + Math.PI); ctx.drawImage(night(), -q.s * 1.02, -q.s * 1.02, q.s * 2.04, q.s * 2.04); ctx.restore();
        ring(true);
      }
    }
    const PV = A.FX.V;
    // a living cell: a skin of light, and something awake inside it
    PV.def('cell', (g, c, v, N) => {
      const m = N / 2, r = m * 0.8; const q = g.createRadialGradient(m, m, r * 0.3, m, m, r); q.addColorStop(0, PV.rgba(c, 0.04)); q.addColorStop(0.72, PV.rgba(c, 0.22)); q.addColorStop(0.9, PV.rgba(PV.hot(c, 0.5), 0.95)); q.addColorStop(1, PV.rgba(c, 0)); g.fillStyle = q; g.fillRect(0, 0, N, N);
      const n = v + 1; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + v, d = n > 1 ? r * 0.3 : r * 0.12, x = m + Math.cos(a) * d, y = m + Math.sin(a) * d, s = r * (0.46 - 0.07 * n), w = g.createRadialGradient(x, y, 0, x, y, s); w.addColorStop(0, PV.rgba(PV.hot(c, 0.8), 1)); w.addColorStop(0.5, PV.rgba(c, 0.6)); w.addColorStop(1, PV.rgba(c, 0)); g.fillStyle = w; g.fillRect(0, 0, N, N); }
      g.strokeStyle = PV.rgba([255, 255, 255], 0.8); g.lineWidth = N * 0.03; g.lineCap = 'round'; g.beginPath(); g.arc(m, m, r * 0.72, -2.5, -1.6); g.stroke();
    }, { vars: 3 });
    const PE = (I) => I.st.E, SP = (I) => [I.st.E[0], I.st.E[1] - 0.2, I.st.E[2] + 2.9], PB = (z) => (I, h) => [h.x, h.y, h.z + z], RBH = PV.plane([0, -0.32, 1]), RB1 = PV.plane([-TLT[0], TLT[1], 1]);
    const HUE = ['#ff3a8a', '#ff8a2a', '#ffd04a', '#4ad0ff', '#7a5aff', '#e04aff'], FIRE = ['#ffd890', '#ff7a4a', '#e0208a', '#4a1a9a'];
    // somewhere along the broken edge of the shell
    const LIP = (I, h) => { const W = I.st.V[(Math.random() * 2) | 0]; if (!W) return [[0, 0, 4], [0, 0, 1]]; const p = W[(Math.random() * W.length) | 0][NT]; return [[p[0] - h.x, p[1] - h.y, p[2] - h.z], [0, 0, 1]]; };
    // everything there will ever be, going over and down
    const plume = (i, n) => { const an = (I) => (i / n) * TAU + I.t * 0.14, r = 8.6 + 1.8 * A.hash(i * 5.1), c = HUE[i % 6], d = HUE[(i + 1) % 6]; return { hq: i % 3 === 2 ? 1 : 0, kind: 'beam', tex: 'flow', v: i % 2, tile: 8, scroll: 11 + i * 0.7, seg: 22, from: SP, mid: (I, h) => { const a = an(I); return [h.x + Math.cos(a) * r * 0.5, h.y + Math.sin(a) * r * 0.42, h.z + 33 + 3 * A.hash(i * 2.3)]; }, to: (I, h) => { const a = an(I); return [h.x + Math.cos(a) * r, h.y + Math.sin(a) * r * 0.84, h.z]; }, width: [0.4, 1.5, 2, 2.1, 2.3], color: [c, c, d], alpha: [0.9, 0.95, 0.75, 0.45, 0] }; };
    const helix = (o) => (I, h, i, a) => { const w = a * 1.7 + i * Math.PI + o, u = 0.5 + 0.5 * Math.sin(a * 0.42 + o), r = 9.2 - 4.4 * u; return [h.x + Math.cos(w) * r, h.y + Math.sin(w) * r * 0.86, h.z + 0.6 + 21 * u]; };
    const spark = (col) => (ctx, p) => { const x = p[0], y = BY(p[1], p[2]), r = 1.5; K.add(ctx); ctx.drawImage(PV.tex('glow', col), x - r, y - r, r * 2, r * 2); ctx.drawImage(PV.tex('glint', '#ffffff'), x - r * 0.7, y - r * 0.7, r * 1.4, r * 1.4); };
    const beatNow = (I) => I.st.bnow;
    const primVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => worlds(ctx, I, h, pass === 'solidFront') },
      // behind it all: the first clouds, all colours
      { lo: 1, hq: 1, kind: 'glow', side: -1, at: PE, r: 12, color: '#e0307a', alpha: 0.28, pulse: [0.06, 2.4] },
      { lo: 1, side: -1, local: 1, at: PB(6), shape: { k: 'disk', r: 7.6 }, rate: 8, prewarm: 4, life: [2.8, 4.2], speed: [0.4, 1.5], dir: 'up', spread: 0.8, tex: 'vapor', size: [2.4, 4.8, 6.2], alpha: [0, 0.26, 0.17, 0], pick: ['#ff3a7a', '#ff8a3a', '#8a3aff', '#2a8aff', '#e03ad0'], rot: [0, TAU], spin: [-0.35, 0.35] },
      { kind: 'draw', draw: firstStar },
      { lo: 2, kind: 'glow', side: -1, at: SP, tex: 'flare', v: 0, r: 8.4, spin: 0.12, color: '#ff5a5a', alpha: 0.6, pulse: [0.14, 2.4] },
      { lo: 2, hq: 1, kind: 'glow', side: -1, at: SP, tex: 'flare', v: 2, r: 6, spin: -0.2, color: '#ff9a3a', alpha: 0.45 },
      // the fountain of everything
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => plume(i, 8)),
      { at: SP, shape: { k: 'sphere', r: 0.6 }, rate: 60, life: [1.5, 2.3], speed: [13, 20], dir: 'up', spread: 0.42, acc: [0, 0, -14], tex: 'streak', stretch: 0.13, maxLen: 2.8, size: [0.1, 0.17, 0.08], sj: [0.6, 1.6], alpha: [0, 1, 0.9, 0], pick: ['#ff8ab8', '#ffd890', '#8ae0ff', '#c0a0ff', '#ffffff'] },
      { hq: 1, at: SP, shape: { k: 'sphere', r: 0.6 }, rate: 7, life: [1.7, 2.4], speed: [12, 18], dir: 'up', spread: 0.4, acc: [0, 0, -13], tex: 'flare', size: [0.3, 1.1, 0.5], sj: [0.6, 1.4], alpha: [0, 1, 0.9, 0], pick: ['#ff6aa8', '#ffb84a', '#5ad0ff', '#a07aff'], rot: [0, TAU], spin: [-2, 2] },
      // the broken edges of the shell, alight
      { shape: { k: 'fn', fn: LIP }, rate: 62, life: [0.5, 1], speed: [0.8, 2.2], dir: 'up', spread: 0.35, tex: 'lick', size: [0.3, 0.72, 0.5], sj: [0.6, 1.5], alpha: [0, 0.85, 0.6, 0], color: FIRE, rot: [-0.3, 0.3] },
      { shape: { k: 'fn', fn: LIP }, rate: 26, life: [0.9, 1.8], speed: [0.6, 2], dir: 'up', spread: 0.9, twinkle: 8, tex: 'ember', size: [0.14, 0.2, 0.06], sj: [0.6, 1.8], alpha: [1, 1, 0], color: ['#fff0b0', '#ffa040', '#e0308a'] },
      // the worlds' burning tracks, and dust along them
      ...WORLD.map((q, i) => ({ kind: 'trail', ribbon: 1, at: (I) => wpos(I, i), time: 1.9, width: [q.s * 0.7, q.s * 1.5, q.s, q.s * 0.45, 0], color: [['#ffc060', '#ff5a1a', '#a01a3a'], ['#ffe0d0', '#ff8ab0', '#8a3ac0'], ['#a0f0ff', '#2a9aff', '#3a3ad0'], ['#ffffff', '#6ae0ff', '#2a6ad0']][i], alpha: [0.95, 0.8, 0.5, 0.25, 0] })),
      { hq: 1, local: 1, at: (I) => [PE(I)[0], PE(I)[1], PE(I)[2] - 0.4], shape: { k: 'ring', r: 10.8, r0: 5.8, axis: () => RB1 }, rate: 40, prewarm: 3, life: [2, 3.4], spinAxis: RB1[2], orbit: 0.4, twinkle: 4, tex: 'dust', size: [0.06, 0.14, 0.06], sj: [0.5, 1.7], alpha: [0, 1, 0], pick: ['#ffd8a0', '#ffa0c8', '#a0d8ff'] },
      // two threads climbing round it all, and back down
      { kind: 'orbit', n: 2, speed: 1.15, path: helix(0), trail: { ribbon: 1, time: 1.5, width: [0.5, 1, 0.7, 0.35, 0], color: ['#ffd0a0', '#ff5a7a', '#c02ad0', '#3a2ac0'], alpha: [0.95, 0.85, 0.6, 0.3, 0] }, draw: spark('#ff8a5a') },
      { hq: 1, kind: 'orbit', n: 2, speed: -1, path: helix(2.6), trail: { ribbon: 1, time: 1.4, width: [0.4, 0.75, 0.5, 0.25, 0], color: ['#c0f4ff', '#3ab8ff', '#5a4aff', '#a02ae0'], alpha: [0.95, 0.8, 0.55, 0.25, 0] }, draw: spark('#4ac0ff') },
      // winds
      { lo: 1, local: 1, at: PB(5.4), flat: [0.1, 1.1], rate: 0.7, prewarm: 5, life: [3.4, 4.6], tex: 'swirl', size: [6.8, 9.8, 11], alpha: [0, 0.55, 0.42, 0], spin: [0.9, 1.7], rot: [0, TAU], pick: ['#ff4a8a', '#ff9a3a', '#4a9aff', '#a04aff'] },
      { lo: 2, local: 1, at: PB(3), flat: [0.05, 0.8], rate: 1.7, life: [0.6, 0.95], tex: 'slash', size: [3.2, 7, 9.2], alpha: [0, 0.95, 0.6, 0], spin: [5, 8], rot: [0, TAU], pick: ['#ff6a9a', '#ffb04a', '#5ac0ff'] },
      { lo: 1, hq: 1, local: 1, at: PB(0.3), flat: [0, 0.08], rate: 0.5, prewarm: 4, life: [3, 4], tex: 'swirl', size: [4, 8.8, 10.6], alpha: [0, 0.5, 0], spin: [1.1, 1.9], rot: [0, TAU], pick: ['#ff5a9a', '#5a8aff', '#ffb04a'] },
      // small lives, and stars being lit
      { local: 1, at: PB(0.5), shape: { k: 'cyl', r: 9.6, r0: 3, h: 14, fy: 0.86 }, rate: 8, prewarm: 4, life: [2.6, 4.4], speed: [0.5, 1.3], dir: 'up', orbit: 0.18, tex: 'cell', size: [0.1, 0.5, 0.62, 0.8], sj: [0.6, 1.6], alpha: [0, 0.9, 0.8, 0], pick: ['#ff7ab8', '#6ad8ff', '#ffc060', '#b08aff'], rot: [0, TAU], spin: [-0.7, 0.7] },
      { local: 1, at: PB(7), shape: { k: 'shell', r: 10.6, r0: 6.5, fz: 0.95 }, rate: 2.6, prewarm: 1, life: [0.8, 1.3], tex: 'flare', size: [0, 2.1, 0.6, 0], sj: [0.6, 1.3], alpha: [0, 1, 0.8, 0], pick: ['#ffb060', '#ff7ab0', '#7ac8ff'], rot: [0, TAU], spin: [-1, 1] },
      { local: 1, at: PB(6), shape: { k: 'sphere', r: 10.4, fz: 0.9 }, rate: 32, prewarm: 2, life: [1.2, 2.4], speed: [0.2, 0.8], dir: 'up', orbit: 0.12, twinkle: 6, tex: 'glint', size: [0.1, 0.8, 0.1], sj: [0.5, 1.5], alpha: [0, 1, 0], pick: ['#ffffff', '#ffd8a0', '#ffb0d8', '#b0e4ff'] },
      { at: PB(0.1), shape: { k: 'cyl', r: 8.8, r0: 1, h: 3 }, rate: 44, prewarm: 2, life: [1.4, 2.8], speed: [1.4, 3.8], dir: 'up', spread: 0.2, orbit: 0.35, twinkle: 6, tex: 'ember', size: [0.14, 0.23, 0.08], sj: [0.5, 2], alpha: [0, 1, 0.9, 0], pick: ['#ff8ab0', '#ffc060', '#7ad0ff', '#c08aff'] },
      { lo: 1, hq: 1, local: 1, at: PB(5), shape: { k: 'sphere', r: 9.4, fz: 0.8 }, rate: 7, prewarm: 4, life: [3, 5], speed: [0.2, 0.7], dir: 'up', tex: 'soft', size: [0.4, 0.8, 0.6], sj: [0.5, 1.8], alpha: [0, 0.42, 0], pick: ['#ff6aa0', '#ffa850', '#5ab8ff'] },
      { local: 1, at: PB(0), shape: { k: 'cyl', r: 6.4, r0: 4.4, h: 11 }, rate: 2.2, prewarm: 4, life: [4, 6], orbit: 0.3, speed: [0.05, 0.2], tex: 'shard', solid: 1, add: 0, size: [0.2, 0.4, 0.3], sj: [0.6, 1.5], alpha: [0, 1, 1, 0], pick: ['#2a1c50', '#3a2a6a', '#ffcf80'], rot: [0, TAU], spin: [-1.2, 1.2] },
      // every heartbeat
      { kind: 'ring', local: 1, at: PE, axis: () => RBH, fire: beatNow, life: 2, r: [3.4, 13], alpha: [0, 0.85, 0.4, 0], width: [0.14, 0.28, 0.14, 0.04], color: ['#ffb080', '#ff5aa0', '#6a4aff'] },
      { kind: 'ring', ground: 1, fire: beatNow, life: 2.2, r: [1.4, 11.5], alpha: [0.85, 0.4, 0], width: [0.45, 0.18, 0.04], color: ['#fff0c0', '#ff8a5a', '#a02ac0'] },
      { at: SP, shape: { k: 'sphere', r: 0.5 }, rate: 280, when: (I) => (I.st.beat > 0.8 ? 1 : 0), life: [0.7, 1.3], speed: [8, 17], drag: 1.7, tex: 'streak', stretch: 0.12, maxLen: 2.6, size: [0.13, 0.12, 0.02], alpha: [1, 1, 0], pick: ['#fff0c8', '#ff8ab0', '#ffb050', '#8ad8ff'] },
      // on you
      { at: PB(3), shape: { k: 'body' }, rate: 32, life: [0.5, 0.95], speed: [0.9, 2.2], dir: 'up', spread: 0.25, tex: 'lick', size: [0.34, 0.72, 0.55], sj: [0.6, 1.4], alpha: [0, 0.6, 0.5, 0], color: FIRE, rot: [-0.35, 0.35] },
      { at: PB(3), shape: { k: 'body' }, rate: 4, life: [0.14, 0.26], fps: 26, tex: 'bolt', size: [1.1, 1.6], sj: [0.7, 1.4], alpha: [1, 0.8, 0], pick: ['#ffb070', '#ff8ac0'], rot: [0, TAU] },
      { kind: 'arc', n: 1, every: [0.35, 0.9], life: 0.26, jag: 0.8, seg: 11, ends: (I, h) => { const p = LIP(I, h)[0]; return [SP(I), [h.x + p[0], h.y + p[1], h.z + p[2]]]; }, width: [0.15, 0.06], color: ['#ffffff', '#ff8a6a'], alpha: 1 },
      { at: PB(0.1), shape: { k: 'disk', r: 2.6 }, rate: 42, life: [0.9, 1.8], speed: [0.5, 1.8], dir: 'up', tex: 'lick', size: [0.5, 0.9, 0.5], sj: [0.6, 1.5], alpha: [0, 0.8, 0.6, 0], color: FIRE, rot: [-0.3, 0.3], when: (I) => I.st.mv },
    ];
    SIG.primordial = {
      plateZ: 26.2,
      soft: 1,
      view: { k: 0.35, y: -5 },
      vfx: primVfx,
      reach: { rx: 13.5, up: 28, dn: 9.5, mv: 4 },
      // the front of the shell hides the light behind it
      occlude(ctx, I) {
        const sh = I.st.sh;
        if (!sh) return;
        ctx.fillStyle = '#000'; ctx.beginPath();
        for (const F of sh) { if (!F.f || F.kind) continue; const q = F.p; for (let k = 0; k < 4; k++) { const x = q[k][0], y = BY(q[k][1], q[k][2]); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); }
        ctx.fill();
      },
      init(I, st) { st.still = 0; st.calm = 1; st.open = 1; st.bt = 0; st.beat = 0; st.ch = 0; st.mv = 0; st.E = [0, 0, 3]; st.V = []; },
      tint(I) { return { c: [255, 214, 200], k: 0.42, e: 0.04 + 0.05 * I.st.beat }; },
      light(I) { return { r: 20, c: '#ff8a80', f: 0.85, g: 0.34 + 0.16 * I.st.beat }; },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12;
        st.still = mv ? 0 : st.still + dt; st.mv += ((mv ? 1 : 0) - st.mv) * Math.min(1, dt * 5);
        st.calm += ((st.still > 0.35 ? 1 : 0) - st.calm) * Math.min(1, dt * (mv ? 2.2 : 1.6));
        st.open = 0.2 + 0.56 * K.ease(st.calm);
        const ch = K.chest(h, -0.2, -0.2); st.E = [ch[0], ch[1], Math.max(ch[2], h.z + RV * 0.98)];
        // a heartbeat: lub, dub
        st.bt += dt; if (st.bt > 2.6) st.bt -= 2.6;
        st.beat = K.pulse(st.bt, 2.6, 0.22) + 0.7 * K.pulse(st.bt - 0.32, 2.6, 0.22);
        st.bnow = st.lastB !== undefined && st.bt < st.lastB; st.lastB = st.bt;
        // walking, the closing shell sheds chips behind you
        if (mv) {
          st.ch += dt * 5 * I.q;
          while (st.ch > 1) { st.ch -= 1; const d = K.dirs(h), sd = Math.random() < 0.5 ? -1 : 1; I.add({ x: st.E[0] + d.rx * sd * 2.2 - d.fx * 1.2, y: st.E[1] + d.ry * sd * 2.2 - d.fy * 1.2, z: st.E[2] + A.rnd(-2.5, 2.5), vx: A.rnd(-0.6, 0.6), vy: A.rnd(-0.4, 0.4), vz: A.rnd(-0.5, 0.5), g: -3, life: A.rnd(1.2, 2), sz: A.rnd(0.12, 0.22), rot: Math.random() * TAU, vr: A.rnd(-4, 4), draw: chipDraw }); }
        }
      },
      ground(ctx, I, h) { const B0 = A.Biomes, dk = h.preview ? 1 : B0 && B0.darkness ? B0.darkness() : 1; ctx.save(); K.ground(ctx, h.x, h.y - 2, h.z); const g = ctx.createRadialGradient(0, 0, 3, 0, 0, 16); g.addColorStop(0, `rgba(24,6,38,${0.14 + 0.5 * dk})`); g.addColorStop(0.55, `rgba(20,6,40,${0.08 + 0.34 * dk})`); g.addColorStop(1, 'rgba(14,6,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); ctx.fill(); ctx.translate(0, 2); K.add(ctx); K.glow(ctx, '#ff4a6a', 0, 0, 9, 0.36 + 0.22 * I.st.beat); K.glow(ctx, '#ffb060', 0, 0, 4.4, 0.24); K.norm(ctx); ctx.restore(); },
      back(ctx, I, h) { drawShell(ctx, I, h, false); inner(ctx, I, h, false); },
      front(ctx, I, h) { inner(ctx, I, h, true); drawShell(ctx, I, h, true); },
    };
    function chipDraw(ctx, p, bx, by, a) {
      ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.scale(p.sz * 2, p.sz * 2 * Math.cos(p.age * 5 + p.sw));
      ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(-0.6, -0.3); ctx.lineTo(0.5, -0.45); ctx.lineTo(0.7, 0.2); ctx.lineTo(-0.2, 0.5); ctx.closePath();
      ctx.fillStyle = Math.sin(p.age * 5 + p.sw) > 0 ? '#22164a' : '#ffd0f8'; ctx.fill(); ctx.strokeStyle = '#fff0ff'; ctx.lineWidth = 0.08; ctx.stroke();
      ctx.restore(); ctx.globalAlpha = 1;
    }
  }

  // =====================================================================
  // COSMOGENESIS — a universe is born at your back. You stand in the heart of a galaxy as wide as a
  // house: two great arms wound out of a gold core, blue at the ends, pink where stars are being
  // lit, with dark lanes of dust between, and its near arm comes round in front of you. Others,
  // small and far, go round it, and one hangs over your raised hand. Every twenty seconds it all
  // falls back into you, winding tighter, to a single point of light; and it bangs back out.
  // =====================================================================
  {
    const F = K.surf, RP = 11.4, PER = 20, CB = 14.5, TB = 17.2;
    // light per pixel of a spiral galaxy, seen face on
    const spiral = (x, y, r) => {
      const n = F.fbm(x * 4 + 8, y * 4 + 8, 2, 3), ph = Math.atan2(y, x) * 2 - Math.log(r + 0.02) * 5.2 + (n - 0.5) * 2.4, arm = Math.pow(0.5 + 0.5 * Math.cos(ph), 2.4), thin = Math.pow(0.5 + 0.5 * Math.cos(ph + Math.PI * 0.86), 5) * 0.35, lane = Math.pow(0.5 + 0.5 * Math.cos(ph + 1.15), 5) * cl(r * 5);
      const cl2 = F.fbm(x * 10 + 3, y * 10, 5, 3), env = Math.exp(-r * 2.3) * 1.75 * cl((1 - r) * 3.2);
      return { arm, lane, b: env * (0.16 + 1.7 * arm * (0.2 + 1.35 * cl2) + thin) * (1 - 0.7 * lane), core: Math.exp(-Math.pow(r * 7.5, 1.2)) * 1.5 };
    };
    const GAL = (near) => F.tex('cggal' + near, 340, 340, (u, v) => {
      const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return null;
      const g = spiral(x, y, r), k = cl(r * 1.9), w = g.core, hot = g.arm > 0.45 && r > 0.16 ? cl((F.noise(x * 19 + 4, y * 19, 7) - 0.68) * 7) : 0, st = g.arm > 0.2 && F.noise(x * 120, y * 120, 4) > 0.94 ? 1 : 0;
      const L = 0.42 + g.b * 0.95, c = [(225 - 135 * k) * L, (150 - 6 * k) * L, (190 + 65 * k) * L]; let al = cl(g.b * 1.75 + w + st * g.b * 3);
      if (near) al *= cl((r - 0.2) * 5);
      return [Math.min(255, c[0] + hot * 170 + w * 200 + st * 160), Math.min(255, c[1] + hot * 10 + w * 150 + st * 160), Math.min(255, c[2] + hot * 40 + w * 60 + st * 120), al];
    });
    // the dark it floats in: dust close round the disc, so the arms stand out by day too
    const DUST = () => F.tex('cgdust', 200, 200, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return null; return [14, 5, 36, cl((1 - r) * 2.6) * (0.6 + 0.4 * F.fbm(x * 4, y * 4, 3, 3))]; });
    const PTS = () => F.canvas('cgpts', 340, 340, (g) => { const rr = K.rng(77); for (let i = 0; i < 900; i++) { const q = Math.pow(rr(), 0.75), arm = (i % 2) * Math.PI, a = arm + Math.log(q + 0.02) * 2.6 + (rr() - 0.5) * 1.3, r = q * 166, s = 0.5 + Math.pow(rr(), 4) * 1.7; g.fillStyle = ['#ffffff', '#bcd4ff', '#ffd8f0', '#fff0c8'][i % 4]; g.globalAlpha = 0.35 + 0.65 * rr(); g.beginPath(); g.arc(170 + Math.cos(a) * r, 170 + Math.sin(a) * r, s, 0, TAU); g.fill(); } });
    // deep space round it all, crowded with others
    const DEEP = () => F.canvas('cgdeep', 280, 280, (g) => {
      g.drawImage(F.tex('cgdeep0', 280, 280, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y), al = K.ease(cl((0.98 - r - (F.fbm((x * 0.8 + y * 0.6) * 3.6, (y * 0.8 - x * 0.6) * 3.6, 4.4, 4) - 0.5) * 0.36) / 0.36)); if (al < 0.01) return null; const w = F.fbm((x * 0.7 + y * 0.7) * 2.2 + 3, (y * 0.7 - x * 0.7) * 2.2, 2.4, 3) * 2.6, d = F.fbm(x * 2 + 5 + w, y * 2.4 - w, 9.4, 4), e = cl((d - 0.42) * 3.4), n = F.noise(x * 76, y * 76, 8), st = n > 0.95 ? (n - 0.95) * 4400 : 0; return [12 + 54 * e + st, 6 + 16 * e + st, 38 + 78 * e + st, al * 0.95]; }), 0, 0);
      const rr = K.rng(23); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 44; i++) { const a = rr() * TAU, d = 30 + rr() * 90, w = 2 + rr() * 5.5, c = ['190,150,255', '130,180,255', '255,170,210', '255,214,160'][i % 4]; g.save(); g.translate(140 + Math.cos(a) * d, 140 + Math.sin(a) * d); g.rotate(rr() * 3); g.scale(1, 0.25 + rr() * 0.5); const q = g.createRadialGradient(0, 0, 0, 0, 0, w); q.addColorStop(0, `rgba(${c},0.95)`); q.addColorStop(0.3, `rgba(${c},0.35)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(-w, -w, w * 2, w * 2); g.restore(); }
    });
    // the small ones, each its own colour
    const SMALL = (i) => F.canvas('cgsm' + i, 110, 110, (g) => { g.drawImage(GAL(0), 0, 0, 110, 110); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.5; g.fillStyle = ['#ff5aa0', '#3ad0ff', '#ffb04a', '#7affc8', '#ffffff'][i]; g.fillRect(0, 0, 110, 110); });
    const plane = (I, h) => { const p = F.tilt(0.52, -0.3 + 0.05 * Math.sin(I.t * 0.3)), c = K.chest(h, 0, 0); return { u: p[0], v: p[1], c: [c[0], c[1] - 0.2, c[2] + 0.2] }; };
    const size = (I) => { const st = I.st; return RP * st.open * (1 - st.fall) * (1 + 0.012 * Math.sin(I.t * 0.7)); };
    // half of the disc: dust low, the arms, and stars standing a little off it
    function galaxy(ctx, I, h, front, light) {
      const r = size(I); if (r < 0.1) return; const pl = plane(I, h), n = [pl.u[1] * pl.v[2] - pl.u[2] * pl.v[1], pl.u[2] * pl.v[0] - pl.u[0] * pl.v[2], pl.u[0] * pl.v[1] - pl.u[1] * pl.v[0]];
      const lay = (im, off, k, rot, a) => { ctx.save(); F.plane(ctx, [0, 1, 2].map((j) => pl.c[j] + n[j] * off), pl.u, pl.v); ctx.beginPath(); ctx.rect(-r * 1.2, front ? 0 : -r * 1.2, r * 2.4, r * 1.2); ctx.clip(); ctx.rotate(rot); ctx.globalAlpha = a; ctx.drawImage(im, -r * k, -r * k, r * 2 * k, r * 2 * k); ctx.restore(); }, a = I.st.rot, nr = front ? 1 : 0;
      if (!light) { if (!front) lay(DUST(), -0.5, 1.1, 0, 0.9); lay(GAL(nr), 0, 1, a, 1); }
      else { K.add(ctx); lay(GAL(nr), 0.12, 1, a, front ? 0.55 : 0.8); lay(PTS(), 0.55, 1.03, a * 1.04, 0.95); lay(PTS(), -0.4, 0.9, a * 0.93 + 2, 0.5); K.norm(ctx); }
    }
    const SATS = [[9.6, 0.3, 1.5, 0.35, 0], [12.4, 0.21, 1.9, -0.5, 1], [10.8, 0.26, 1.2, 0.7, 2], [13, 0.18, 1.45, 0.1, 3]], SP = F.tilt(0.6, 0.35);
    function sats(ctx, I, h, front) {
      const st = I.st, t = I.t, k = st.open * (1 - st.fall), c = plane(I, h).c; if (k < 0.05) return; K.add(ctx);
      SATS.forEach(([r, w, s, tl, i]) => { const a = t * w + i * 1.7, x = Math.cos(a) * r * k, y = Math.sin(a) * r * k, p = [0, 1, 2].map((j) => c[j] + SP[0][j] * x + SP[1][j] * y); if ((p[1] >= h.y) !== front) return; ctx.save(); ctx.translate(p[0], BY(p[1], p[2])); ctx.rotate(tl); ctx.scale(1, 0.5); ctx.rotate(t * 0.5 + i); ctx.globalAlpha = Math.min(1, k * 1.3); ctx.drawImage(SMALL(i), -s, -s, s * 2, s * 2); ctx.restore(); });
      // the one you hold up
      if (front && st.nb > 0.02) { const p = K.hand(h, 1), s = 1.3 * st.nb, y = BY(p[1], p[2] + 1.5) + Math.sin(t * 1.4) * 0.12; K.glow(ctx, '#b48cff', p[0], y, 1.6 * st.nb, 0.5); ctx.save(); ctx.translate(p[0], y); ctx.rotate(-0.3); ctx.scale(1, 0.46); ctx.rotate(t * 1.2); ctx.drawImage(SMALL(4), -s, -s, s * 2, s * 2); ctx.restore(); }
      K.norm(ctx);
    }
    function moteDraw(ctx, p, bx, by, a) { K.glow(ctx, p.col, bx, by, p.sz * 4, a * 0.7); ctx.fillStyle = A.rgb('#ffffff', a); ctx.fillRect(bx - p.sz * 0.4, by - p.sz * 0.4, p.sz * 0.8, p.sz * 0.8); }
    const GPL = (I, h) => { const pl = plane(I, h); return [pl.u, pl.v]; }, GC = (I, h) => plane(I, h).c, CUP = (I, h) => I.st.cup || [h.x, h.y, h.z + 3];
    const opened = (I) => (I.st.open > 0.7 && I.st.fall < 0.1 ? 1 : 0), banging = (I) => (I.st.ct > TB && I.st.ct < TB + 0.12 ? 1 : 0);
    const cgVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const f = pass === 'solidFront'; if (!f) { const c = plane(I, h).c, r = 14.5; ctx.drawImage(DEEP(), c[0] - r, BY(c[1], c[2]) - 0.6 - r, r * 2, r * 2); } galaxy(ctx, I, h, f, 0); } },
      { kind: 'draw', draw: (ctx, I, h, pass) => { const f = pass === 'front', st = I.st, r = size(I); galaxy(ctx, I, h, f, 1); if (!f && r > 0.3) { const c = plane(I, h).c, x = c[0], y = BY(c[1], c[2]); K.add(ctx); K.glow(ctx, '#ff9ae0', x, y, r * 0.52, 0.3); K.glow(ctx, '#ffd49a', x, y, r * 0.3, 0.75); K.norm(ctx); } sats(ctx, I, h, f); } },
      { at: GC, shape: { k: 'disk', r: RP * 0.9, axis: GPL }, rate: 40, life: [0.6, 1.4], tex: 'glint', size: [0, 0.4, 0], sj: [0.5, 1.5], alpha: [0, 1, 0], pick: ['#ffffff', '#c8b0ff', '#8ad0ff', '#ffc8e8'], when: opened },
      // stars rising off the disc in slow sparks
      { local: 1, at: GC, shape: { k: 'disk', r: RP * 0.8, axis: GPL }, rate: 18, prewarm: 3, life: [2, 3.4], speed: [0.4, 1.1], dir: 'up', orbit: 0.12, tex: 'dust', size: [0.05, 0.1, 0.04], alpha: [0, 1, 0], pick: ['#ffffff', '#d8b0ff', '#ffb0dc', '#9ad8ff'], when: opened },
      { local: 1, at: GC, shape: { k: 'ring', r: 9.5, r0: 7 }, rate: 0.9, life: [1.2, 1.6], speed: [7, 9], dir: 'tan', tex: 'streak', stretch: 0.2, maxLen: 3.2, size: [0.1, 0.08, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#c8e0ff'] },
      { at: CUP, shape: { k: 'shell', r: 9 }, rate: 130, life: [0.5, 0.9], speed: [10, 14], dir: 'in', tex: 'streak', stretch: 0.12, maxLen: 1.6, size: [0.07, 0.05], alpha: [0, 1, 0.5], pick: ['#ffffff', '#c8b0ff', '#ff8ad8'], when: (I) => (I.st.fall > 0 && I.st.fall < 1 ? 1 : 0) },
      { at: CUP, shape: { k: 'sphere', r: 0.2 }, rate: 1100, life: [0.7, 1.6], speed: [7, 20], drag: 1.2, tex: 'star', size: [0.36, 0.24, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#c8b0ff', '#8ad0ff', '#ffb0e0', '#ffe8a0'], when: banging },
      { kind: 'ring', at: CUP, axis: () => A.FX.V.plane([0, C, S]), fire: (I) => { const b = banging(I), f = b && !I.st._bb; I.st._bb = b; return f; }, life: 1.8, r: [0.5, 17], alpha: [0.8, 0.3, 0], width: [0.34, 0.12, 0.02], color: ['#ffffff', '#d8a0ff', '#4a2aff'] },
      { kind: 'ring', ground: 1, fire: (I) => { const b = banging(I), f = b && !I.st._bg; I.st._bg = b; return f; }, life: 2.2, r: [1, 14], alpha: [0.6, 0.25, 0], width: [0.2, 0.08, 0.02], color: ['#ffffff', '#b48cff', '#2a1a6a'] },
    ];
    SIG.cosmogenesis = {
      vfx: cgVfx,
      reach: { rx: 14.5, up: 23, dn: 11 },
      plateZ: 17.6,
      soft: 1,
      view: { k: 0.4, y: -2.6 },
      init(I, st) { st.ct = TB + 6; st.fall = 0; st.open = 1; st.life = 6; st.nb = 1; st.cup = null; st.rot = 0; },
      tint(I) { const f = I.st.flash || 0; return { c: f > 0.3 ? [255, 255, 255] : [196, 176, 255], k: 0.5 + 0.5 * f, e: 0.03 + 0.4 * f }; },
      light(I) { const st = I.st; return { r: 14 + (st.flash || 0) * 18, c: st.flash > 0.2 ? '#ffffff' : '#b48cff', f: 0.9 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct = (st.ct + dt) % PER;
        const ct = st.ct;
        // the fall: from CB the galaxy winds into your hands; at TB the bang
        st.fall = ct > CB && ct < TB ? K.ease((ct - CB) / (TB - CB - 0.5)) : 0;
        st.life = ct >= TB ? ct - TB : ct + (PER - TB);
        st.open = ct >= TB ? Math.min(1, 1 - Math.exp(-(ct - TB) * 3.5)) : st.fall >= 1 ? 0 : 1;
        st.flash = ct > TB && ct < TB + 1.2 ? Math.pow(1 - (ct - TB) / 1.2, 2) : 0;
        st.nb = ct >= TB ? K.ease((ct - TB - 2.5) / 1.5) : ct < CB ? 1 : 1 - K.ease((ct - CB) / 1.2);
        // it turns slowly, and winds up as it falls
        st.rot += dt * (0.075 + 7 * st.fall * st.fall + 3 * st.flash);
        // where your cupped hands are
        const hl = K.hand(h, -1), hr = K.hand(h, 1);
        st.cup = [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2, (hl[2] + hr[2]) / 2 + 0.25];
        // star-dust rising off you while it all turns
        if (st.fall === 0 && st.life > 2) {
          st.ms = (st.ms || 0) + dt * 6 * I.q;
          while (st.ms > 1) { st.ms -= 1; const p = K.chest(h, A.rnd(-1, 0.3), A.rnd(-2, 1.5)); I.add({ x: p[0] + A.rnd(-1.4, 1.4), y: p[1], z: p[2], vz: A.rnd(0.4, 1.0), life: A.rnd(1.6, 2.6), sz: A.rnd(0.05, 0.09), add: 1, col: ['#b48cff', '#5ad8ff', '#ff5ab8', '#ffffff'][Math.floor(Math.random() * 4)], draw: moteDraw }); }
        }
      },
      // the fall: your hands come together in front of you; the bang throws them wide
      pose(I) {
        const st = I.st, ct = st.ct, cur = (I.mant && I.mant.cur) || {};
        const cup = ct > CB - 0.4 && ct < TB ? K.ease((ct - CB + 0.4) / 0.9) : 0;
        const fl = ct >= TB && ct < TB + 1.8 ? Math.sin(Math.PI * Math.min(1, (ct - TB) / 1.8)) : 0;
        if (!cup && !fl) return null;
        const mix = (k, v) => (cur[k] === undefined ? 0 : cur[k]) * (1 - cup) + v * cup;
        return { armL: mix('armL', 1.25) + 0.5 * fl, armR: mix('armR', 1.25) + 0.3 * fl, armLside: mix('armLside', 0.16) + 1.2 * fl, armRside: mix('armRside', -0.16) - 1.2 * fl, look: mix('look', -0.35) + 0.6 * fl, headYaw: mix('headYaw', 0), lean: mix('lean', 0.08) - 0.18 * fl };
      },
      ground(ctx, I, h) {
        const st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx);
        K.glow(ctx, '#7a4aff', 0, 0, 3.2, 0.35 * st.open);
        K.norm(ctx); ctx.restore();
      },
      back() {},
      front() {},
      post(ctx, I, h) {
        const st = I.st, ct = st.ct, t = I.t, cp = st.cup || [h.x, h.y, h.z + 3];
        const cx = cp[0], cy = BY(cp[1], cp[2]);
        if (ct > CB && ct < TB) {
          // one point of light in your hands, and everything leaning towards it
          const k = K.ease((ct - CB) / (TB - CB));
          K.add(ctx);
          ctx.strokeStyle = A.rgb('#dcd2ff', 0.45 * k); ctx.lineWidth = 0.035;
          for (let i = 0; i < 18; i++) {
            const a = A.hash(i * 3 + Math.floor(ct * 5)) * TAU, r0 = 2 + ((ct * 5 + i * 0.3) % 1) * 7;
            ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r0 * 0.6, cy + Math.sin(a) * r0 * 0.6); ctx.stroke();
          }
          K.glow(ctx, '#ffffff', cx, cy, 0.4 + k * 0.9, (0.5 + 0.5 * Math.sin(t * (10 + k * 30))) * k);
          ctx.fillStyle = A.rgb('#ffffff', k); K.flare(ctx, cx, cy, 0.3 + k * 1.3, 0.07, 0); ctx.fill();
          K.norm(ctx);
        }
        if (st.flash > 0) {
          // the bang: light, and rings running out in the plane of the new galaxy
          const k = 1 - st.flash, pl = plane(I, h);
          K.add(ctx);
          K.glow(ctx, '#ffffff', cx, cy, 2.5 + k * 14, st.flash);
          K.glow(ctx, '#e0d0ff', cx, cy, 7 + k * 20, st.flash * 0.55);
          ctx.save();
          ctx.transform(pl.u[0], pl.u[1] * S - pl.u[2] * C, pl.v[0], pl.v[1] * S - pl.v[2] * C, pl.c[0], BY(pl.c[1], pl.c[2]));
          for (let i = 0; i < 3; i++) { ctx.strokeStyle = A.rgb(['#ffffff', '#b48cff', '#5ad8ff'][i], st.flash * 0.8); ctx.lineWidth = 0.35 - i * 0.08; ctx.beginPath(); ctx.arc(0, 0, Math.max(0.05, 1 + k * 16 - i * 0.6), 0, TAU); ctx.stroke(); }
          ctx.restore();
          K.norm(ctx);
        }
      },
    };
  }
  // =====================================================================
  // EMPYREAN — the highest heaven, where there is nothing left but fire and light. It opens straight
  // over your head: a great rose of coloured light, turning, and from every petal of it a shaft of its
  // own colour comes down round you to the ground. Two golden wheels, one inside the other, turn about
  // you on their own axes, set with stones that throw the light back out. Glass and feathers come down
  // through it, white flames climb round it, and every so often a bell is struck.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V, JEWEL = ['#ff2a4a', '#ffa81c', '#2a6aff', '#12c88a', '#ff6a1c', '#8a3cff', '#18b4f8', '#ff3c9c'];
    // ---- the rose, all of it light: an eye, eight petals, sixteen lancets, a ring of roundels
    V.def('rose', (g, c, v, N) => {
      const m = N / 2, U = m * 0.97; g.translate(m, m); g.lineJoin = 'round';
      const pane = (path, col, a = 1) => { path(); g.fillStyle = V.rgba(A.hex(col), 0.55 * a); g.fill(); for (const [w, al, h] of [[7, 0.16, 0], [3, 0.4, 0.15], [1.1, 1, 0.65]]) { g.strokeStyle = V.rgba(V.hot(A.hex(col), h), al * a); g.lineWidth = w; g.stroke(); } };
      const petal = (r0, r1, half) => () => { g.beginPath(); g.moveTo(0, -r0 * U); g.bezierCurveTo(-half * U, -(r0 + (r1 - r0) * 0.35) * U, -half * U, -(r0 + (r1 - r0) * 0.8) * U, 0, -r1 * U); g.bezierCurveTo(half * U, -(r0 + (r1 - r0) * 0.8) * U, half * U, -(r0 + (r1 - r0) * 0.35) * U, 0, -r0 * U); g.closePath(); };
      for (let i = 0; i < 8; i++) { g.save(); g.rotate((i / 8) * TAU); pane(petal(0.17, 0.5, 0.125), JEWEL[i]); pane(petal(0.26, 0.44, 0.05), '#ffe6b0', 0.8); g.restore(); }
      for (let i = 0; i < 16; i++) { g.save(); g.rotate(((i + 0.5) / 16) * TAU); pane(petal(0.55, 0.83, 0.085), JEWEL[(i * 3 + 2) % 8]); g.restore(); g.save(); g.rotate((i / 16) * TAU); pane(() => { g.beginPath(); g.arc(0, -0.895 * U, 0.052 * U, 0, TAU); }, JEWEL[(i * 5 + 1) % 8]); g.restore(); }
      for (const [r, w] of [[0.14, 1.6], [0.525, 2], [0.845, 1.4], [0.975, 2.4]]) for (const [k, al, h] of [[5, 0.14, 0], [2.4, 0.35, 0.2], [0.9, 1, 0.7]]) { g.strokeStyle = V.rgba(V.hot([255, 200, 90], h), al); g.lineWidth = w * k; g.beginPath(); g.arc(0, 0, r * U, 0, TAU); g.stroke(); }
      const q = g.createRadialGradient(0, 0, 0, 0, 0, U * 0.17); q.addColorStop(0, 'rgba(255,240,200,0.9)'); q.addColorStop(0.5, 'rgba(255,190,90,0.55)'); q.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = q; g.fillRect(-U, -U, U * 2, U * 2);
    }, { size: 460 });
    // a chip of coloured glass
    V.def('pane', (g, c, v, N) => { const m = N / 2, P = [[[-0.7, -0.5], [0.6, -0.75], [0.35, 0.8]], [[-0.55, -0.7], [0.7, -0.3], [0.45, 0.6], [-0.6, 0.5]], [[0, -0.85], [0.5, 0], [0, 0.85], [-0.5, 0]]][v]; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(m + p[0] * m, m + p[1] * m) : g.moveTo(m + p[0] * m, m + p[1] * m))); g.closePath(); g.lineJoin = 'round'; const q = g.createLinearGradient(0, 0, N, N); q.addColorStop(0, V.rgba(V.hot(c, 0.7), 0.95)); q.addColorStop(0.45, V.rgba(c, 0.55)); q.addColorStop(1, V.rgba(c, 0.85)); g.fillStyle = q; g.fill(); for (const [w, al] of [[0.12, 0.25], [0.04, 1]]) { g.strokeStyle = V.rgba(V.hot(c, 0.7), al); g.lineWidth = N * w; g.stroke(); } }, { vars: 3 });
    // ---- the wheels: two hoops of gold, with an inside and an outside, turning about axes of their own
    const WHEELS = [{ R: 7.5, w: 0.62, n: 40, sp: 0.5, ax: 0.9, wob: 0.34, js: 5 }, { R: 5.7, w: 0.5, n: 32, sp: -0.72, ax: -0.75, wob: 0.5, js: 4 }];
    const HZ = 6.4, LT = [-0.4, 0.45, 0.8], ROSEZ = 14.6, RR = 6.3;
    const norm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    function wheelsNow(I, h) {
      const st = I.st; if (st.wt === I.t && st.segs) return st.segs; st.wt = I.t; const out = []; st.jw = [];
      WHEELS.forEach((q, k) => {
        // its axis goes slowly round, and the wheel turns about it
        const a = I.t * q.sp * 0.55 + k * 2.2, tl = q.ax + q.wob * Math.sin(I.t * 0.37 + k * 2), N0 = [Math.sin(tl) * Math.cos(a), Math.sin(tl) * Math.sin(a), Math.cos(tl)], [U, W] = V.plane(N0), O = [h.x, h.y, h.z + HZ], tn = I.t * q.sp;
        const at = (j, d) => { const b = (j / q.n) * TAU + tn, c = Math.cos(b) * q.R, s = Math.sin(b) * q.R; return [O[0] + U[0] * c + W[0] * s + N0[0] * d, O[1] + U[1] * c + W[1] * s + N0[1] * d, O[2] + U[2] * c + W[2] * s + N0[2] * d]; };
        for (let j = 0; j < q.n; j++) {
          const A0 = at(j, -q.w), A1 = at(j, q.w), B0 = at(j + 1, -q.w), B1 = at(j + 1, q.w), m = [(A0[0] + B1[0]) / 2, (A0[1] + B1[1]) / 2, (A0[2] + B1[2]) / 2], ou = norm3([m[0] - O[0], m[1] - O[1], m[2] - O[2]]), vis = ou[1] * C + ou[2] * S;
          const nn = vis > 0 ? ou : [-ou[0], -ou[1], -ou[2]], l = Math.max(0, nn[0] * LT[0] + nn[1] * LT[1] + nn[2] * LT[2]), sp = Math.pow(l, 9), jw = j % q.js === 0 ? JEWEL[(j / q.js + k * 3) % 8 | 0] : null;
          out.push({ p: [A0, B0, B1, A1], m, y: m[1], d: m[1] * C + m[2] * S, l: (vis > 0 ? 0.24 : 0.1) + l * 0.75, sp, o: vis > 0, jw });
          if (jw) st.jw.push([m, jw, ou]);
        }
      });
      out.sort((a, b) => a.d - b.d); return (st.segs = out);
    }
    const GR = F.ramp([[0, '#3a1c08'], [0.25, '#8a5316'], [0.5, '#d89a34'], [0.75, '#ffd272'], [1, '#fff6d2']]);
    function wheels(ctx, I, h, front) {
      ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
      for (const s of wheelsNow(I, h)) {
        if ((s.y >= h.y) !== front) continue; const P = s.p.map((q) => [q[0], BY(q[1], q[2])]), c = F.at(GR, Math.min(255, s.l * 235 | 0));
        ctx.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`; ctx.beginPath(); P.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.05; ctx.stroke();
        // its two bright lips, and a groove inside each
        const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
        for (const [k, w, col] of [[0.03, 0.13, F.at(GR, Math.min(255, 120 + s.l * 160 | 0))], [0.97, 0.13, F.at(GR, Math.min(255, 120 + s.l * 160 | 0))], [0.2, 0.05, F.at(GR, 40)], [0.8, 0.05, F.at(GR, 40)]]) { const a = mix(P[0], P[3], k), b = mix(P[1], P[2], k); ctx.strokeStyle = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        if (s.sp > 0.05) { ctx.fillStyle = `rgba(255,250,226,${Math.min(0.85, s.sp)})`; ctx.beginPath(); P.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fill(); }
        if (s.jw) { const cx = (P[0][0] + P[2][0]) / 2, cy = (P[0][1] + P[2][1]) / 2; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, u = 0.5 + 0.42 * Math.cos(a), v = 0.5 + 0.3 * Math.sin(a), b = mix(mix(P[0], P[1], u), mix(P[3], P[2], u), v); i ? ctx.lineTo(b[0], b[1]) : ctx.moveTo(b[0], b[1]); } ctx.closePath(); ctx.fillStyle = s.jw; ctx.fill(); ctx.strokeStyle = '#fff2c8'; ctx.lineWidth = 0.05; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(cx - 0.12, cy - 0.12, 0.13, 0.11); }
      }
    }
    // the stones shine, and light runs along the gold
    function shine(ctx, I, h, pass) {
      const f = pass === 'front', st = I.st; wheelsNow(I, h); K.add(ctx);
      const t = I.t; ctx.lineCap = 'round';
      for (const s of st.segs) { if ((s.y >= h.y) !== f) continue; const a = 0.1 + 0.4 * s.sp + 0.3 * st.fl; const p = s.p, x0 = (p[0][0] + p[3][0]) / 2, y0 = BY((p[0][1] + p[3][1]) / 2, (p[0][2] + p[3][2]) / 2), x1 = (p[1][0] + p[2][0]) / 2, y1 = BY((p[1][1] + p[2][1]) / 2, (p[1][2] + p[2][2]) / 2); ctx.strokeStyle = A.rgb('#ff9a28', Math.min(0.4, a * 0.45)); ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
      st.jw.forEach(([m, c], i) => { if ((m[1] >= h.y) !== f) return; const r = 1.25 + 0.3 * Math.sin(t * 3 + i * 1.9) + 0.9 * st.fl, x = m[0], y = BY(m[1], m[2]); ctx.drawImage(V.tex('glow', c), x - r, y - r, r * 2, r * 2); const q = r * 0.62; ctx.drawImage(V.tex('glint', '#ffffff'), x - q, y - q, q * 2, q * 2); });
      K.norm(ctx);
    }
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], ROT = (I) => I.t * 0.16, WHITE = ['#fff8e0', '#ffd880', '#ffa030', '#a04a10'];
    // the rose overhead, and its colours lying on the ground
    function rose(ctx, I, h, pass) {
      if (pass !== 'back') return; const st = I.st, up = K.ease(st.calm), t = I.t; K.add(ctx);
      ctx.save(); F.plane(ctx, [h.x, h.y - 0.4, h.z + ROSEZ + 0.3 * Math.sin(t * 0.7)], [1, 0, 0], [0, 1, 0]); ctx.rotate(ROT(I)); const r = RR * up * (1 + 0.05 * st.fl); ctx.globalAlpha = Math.min(1, 0.9 + 0.2 * st.fl); ctx.drawImage(V.tex('rose', '#ffffff'), -r, -r, r * 2, r * 2); ctx.restore(); ctx.globalAlpha = 1; K.norm(ctx);
    }
    const shaft = (i) => { const an = (I) => ((i + 0.5) / 8) * TAU + ROT(I); return { kind: 'beam', tex: 'flow', v: i % 2, tile: 9, scroll: 8 + (i % 3), seg: 16, from: (I, h) => [h.x + Math.cos(an(I)) * RR * 0.68, h.y - 0.4 + Math.sin(an(I)) * RR * 0.68, h.z + ROSEZ], to: (I, h) => [h.x + Math.cos(an(I)) * 7.7, h.y + Math.sin(an(I)) * 6.8, h.z], width: [1.1, 1.8, 2.7], color: [JEWEL[i]], alpha: [0.95, 0.85, 0.6, 0.35, 0] }; };
    const jewelAt = (I, h) => { const L = I.st.jw; if (!L || !L.length) return [[0, 0, 6], [0, 0, 1]]; const q = L[(Math.random() * L.length) | 0]; return [[q[0][0] - h.x, q[0][1] - h.y, q[0][2] - h.z], q[2]]; };
    const seraph = (I, h, i, a) => { const w = a * 1.5 + (i / 3) * TAU, u = (((a * 0.13 + i / 3) % 1) + 1) % 1, r = 8.6 - 2.6 * u; return [h.x + Math.cos(w) * r, h.y + Math.sin(w) * r * 0.86, h.z + 0.4 + 18 * (0.5 - 0.5 * Math.cos(u * TAU))]; };
    const emVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => wheels(ctx, I, h, pass === 'solidFront') },
      // heaven, open
      { lo: 1, hq: 1, kind: 'glow', side: -1, at: B(12), r: 10, color: '#ff8a2a', alpha: 0.2, pulse: [0.05, 1.1] },
      { lo: 1, side: -1, local: 1, at: B(ROSEZ + 1), shape: { k: 'disk', r: 6.5 }, rate: 5, prewarm: 4, life: [2.8, 4.2], speed: [0.2, 0.8], spread: 0.6, orbit: 0.2, tex: 'vapor', size: [2.2, 4, 5], alpha: [0, 0.2, 0.13, 0], pick: ['#ffcf90', '#ffb060', '#c0a0ff'], rot: [0, TAU], spin: [-0.3, 0.3] },
      { kind: 'draw', draw: rose },
      { lo: 2, kind: 'glow', side: -1, at: (I, h) => [h.x, h.y - 0.4, h.z + ROSEZ], tex: 'flare', v: 1, r: 7, spin: -0.12, color: '#ff8a2a', alpha: 0.36, pulse: [0.12, 2] },
      ...[0, 1, 2, 3, 4, 5, 6, 7].map(shaft),
      { kind: 'beam', side: -1, tex: 'flow', tile: 9, scroll: 11, seg: 16, from: (I, h) => [h.x, h.y - 0.6, h.z + 23], to: (I, h) => [h.x, h.y - 0.6, h.z], width: [2.2, 2.8, 2.4], color: ['#ffb040', '#ff8a20'], alpha: [0, 0.34, 0.36, 0.1] },
      { kind: 'draw', draw: shine },
      // what the stones throw off
      { shape: { k: 'fn', fn: jewelAt }, rate: 46, life: [0.7, 1.5], speed: [1, 3.4], dir: 'out', spread: 0.5, twinkle: 8, tex: 'ember', size: [0.17, 0.22, 0.06], sj: [0.6, 1.8], alpha: [1, 1, 0], pick: JEWEL },
      { hq: 1, shape: { k: 'fn', fn: jewelAt }, rate: 9, life: [0.5, 0.9], speed: [5, 9], dir: 'out', drag: 1.2, tex: 'streak', stretch: 0.2, maxLen: 3.4, size: [0.1, 0.2, 0.05], alpha: [0, 1, 0], pick: JEWEL },
      // three white flames climbing round it
      { kind: 'orbit', n: 3, speed: 1.05, path: seraph, trail: { ribbon: 1, time: 1.4, width: [0.5, 1.05, 0.75, 0.35, 0], color: ['#fff4d8', '#ffc860', '#ff8a28', '#c03a20'], alpha: [0.95, 0.85, 0.6, 0.3, 0] }, draw: (ctx, p, i, I) => { const x = p[0], y = BY(p[1], p[2]), r = 1.9; K.add(ctx); ctx.save(); ctx.translate(x, y); ctx.rotate(I.t + i * 2); ctx.drawImage(V.tex('flare', '#ffb84a', i % 3), -r, -r, r * 2, r * 2); ctx.restore(); ctx.drawImage(V.tex('glow', '#ffe0a0'), x - 0.9, y - 0.9, 1.8, 1.8); } },
      // winds
      { lo: 1, local: 1, at: B(5.4), flat: [0.1, 0.8], rate: 0.55, prewarm: 5, life: [3.2, 4.4], tex: 'swirl', size: [6, 8.6, 9.6], alpha: [0, 0.4, 0.28, 0], spin: [0.8, 1.5], rot: [0, TAU], pick: ['#ff9a30', '#ff7a40', '#6a7aff'] },
      { lo: 2, local: 1, at: B(3), flat: [0.05, 0.7], rate: 1.5, life: [0.6, 0.95], tex: 'slash', size: [3, 6.6, 8.4], alpha: [0, 0.85, 0.5, 0], spin: [5, 8], rot: [0, TAU], pick: ['#ffb040', '#ff8a30', '#ffd070'] },
      // coming down through it: glass, feathers, gold leaf
      { local: 1, at: B(ROSEZ - 1), shape: { k: 'disk', r: 6 }, rate: 9, prewarm: 3, life: [2, 3.2], speed: [2.4, 4.4], dir: 'down', spread: 0.25, orbit: 0.3, tex: 'pane', size: [0.15, 0.5, 0.45, 0.1], sj: [0.6, 1.5], alpha: [0, 1, 0.9, 0], pick: JEWEL, rot: [0, TAU], spin: [-2.5, 2.5] },
      { add: 0, solid: 1, local: 1, at: B(ROSEZ - 1), shape: { k: 'disk', r: 6.6 }, rate: 3, prewarm: 4, life: [4.4, 6], speed: [1.8, 2.8], dir: 'down', spread: 0.4, orbit: 0.2, tex: 'feather', size: [0.36, 0.5, 0.44], sj: [0.7, 1.4], alpha: [0, 1, 1, 0], pick: ['#ffffff', '#fff4dc', '#ffe8b8'], rot: [0, TAU], spin: [-1.4, 1.4] },
      { local: 1, at: B(ROSEZ), shape: { k: 'disk', r: 6.4 }, rate: 34, prewarm: 1, life: [0.8, 1.4], speed: [7, 12], dir: 'down', tex: 'streak', stretch: 0.17, maxLen: 3.4, size: [0.07, 0.15, 0.05], alpha: [0, 0.9, 0], pick: ['#fff4d0', '#ffd070', '#ffb0a0', '#a0c8ff'] },
      { at: B(0.1), shape: { k: 'cyl', r: 8, r0: 1, h: 3 }, rate: 44, prewarm: 2, life: [1.4, 2.8], speed: [1.4, 3.8], dir: 'up', spread: 0.2, orbit: 0.3, twinkle: 6, tex: 'ember', size: [0.14, 0.22, 0.08], sj: [0.5, 2], alpha: [0, 1, 0.9, 0], color: ['#fff6d0', '#ffc850', '#e07018'] },
      { local: 1, at: B(6), shape: { k: 'sphere', r: 8.8, fz: 1 }, rate: 30, prewarm: 2, life: [1.2, 2.4], speed: [0.2, 0.8], dir: 'up', orbit: 0.12, twinkle: 6, tex: 'glint', size: [0.1, 0.75, 0.1], sj: [0.5, 1.5], alpha: [0, 1, 0], pick: ['#ffffff', '#ffe6a8', '#ffd0d8', '#c8dcff'] },
      { lo: 1, hq: 1, local: 1, at: B(5), shape: { k: 'sphere', r: 8.4, fz: 0.8 }, rate: 6, prewarm: 4, life: [3, 5], speed: [0.2, 0.7], dir: 'up', tex: 'soft', size: [0.4, 0.75, 0.6], sj: [0.5, 1.7], alpha: [0, 0.4, 0], pick: JEWEL },
      // on the ground: its colours, a low white mist, a ring of small flames
      { lo: 2, kind: 'draw', draw: (ctx, I, h, pass) => { if (pass !== 'back') return; const up = K.ease(I.st.calm); ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx); ctx.rotate(ROT(I)); ctx.globalAlpha = (0.42 + 0.3 * I.st.fl) * up; ctx.drawImage(V.tex('rose', '#ffffff'), -9, -9, 18, 18); K.norm(ctx); ctx.restore(); } },
      { lo: 1, local: 1, at: B(0.5), shape: { k: 'ring', r: 8, r0: 5.5 }, rate: 7, prewarm: 4, life: [2.6, 4], speed: [0.1, 0.5], orbit: 0.2, tex: 'vapor', size: [1.2, 2.4, 3], alpha: [0, 0.24, 0.16, 0], pick: ['#ffe6c0', '#ffd8a0', '#e0d0ff'], rot: [0, TAU], spin: [-0.4, 0.4] },
      { local: 1, at: B(0.05), shape: { k: 'ring', r: 6.8, r0: 6.1 }, rate: 60, life: [0.45, 0.95], speed: [0.6, 1.6], dir: 'up', tex: 'lick', size: [0.32, 0.8, 0.55], sj: [0.6, 1.6], alpha: [0, 0.75, 0.55, 0], color: WHITE, rot: [-0.25, 0.25] },
      { kind: 'ring', ground: 1, every: [1.3, 1.9], life: 2, r: [1.2, 9.8], alpha: [0.7, 0.35, 0], width: [0.4, 0.14, 0.04], color: ['#fff4d0', '#ffc050', '#ff8a3a'] },
      // the bell
      ...[[0, 0.5], [0.4, 1.1]].map(([d, tl]) => ({ kind: 'ring', local: 1, at: B(HZ), axis: () => V.plane([0, Math.sin(tl), Math.cos(tl)]), fire: (I) => I.st.now, life: 1.8 + d, r: [3, 13], alpha: [0, 0.8, 0.4, 0], width: [0.14, 0.26, 0.14, 0.04], color: ['#ffd070', '#ffb040', '#ff7a20'] })),
      { shape: { k: 'fn', fn: jewelAt }, rate: 240, when: (I) => (I.st.fl > 0.7 ? 1 : 0), life: [0.7, 1.4], speed: [4, 10], dir: 'out', spread: 0.8, drag: 1.6, tex: 'streak', stretch: 0.1, maxLen: 2, size: [0.13, 0.13, 0.03], sj: [0.6, 1.5], alpha: [1, 1, 0], pick: JEWEL },
      // on you
      { at: B(3), shape: { k: 'body' }, rate: 30, life: [0.5, 0.95], speed: [0.9, 2.2], dir: 'up', spread: 0.25, tex: 'lick', size: [0.32, 0.7, 0.52], sj: [0.6, 1.4], alpha: [0, 0.55, 0.45, 0], color: WHITE, rot: [-0.35, 0.35] },
      { at: B(3), shape: { k: 'sphere', r: 1 }, burst: { n: 14, every: [0.5, 1] }, life: [0.6, 1.1], speed: [7, 15], drag: 1.8, acc: [0, 0, -7], tex: 'streak', stretch: 0.12, maxLen: 2.2, size: [0.12, 0.1, 0.02], alpha: [1, 1, 0], pick: ['#fff6d8', '#ffc850', ...JEWEL] },
      { at: B(3), shape: { k: 'body' }, rate: 12, life: [0.4, 0.8], tex: 'glint', size: [0, 0.8, 0], sj: [0.5, 1.4], alpha: [0, 1, 0], pick: ['#ffffff', '#ffe6a8'] },
      { kind: 'arc', n: 1, every: [0.4, 1], life: 0.26, jag: 0.7, seg: 11, ends: (I, h) => { const p = jewelAt(I, h)[0]; return [[h.x, h.y - 0.4, h.z + ROSEZ], [h.x + p[0], h.y + p[1], h.z + p[2]]]; }, width: [0.14, 0.05], color: ['#ffffff', '#ffc050'], alpha: 0.9 },
      ...[-1, 1].map((s) => ({ hq: 1, kind: 'trail', ribbon: 1, at: (I, h) => K.hand(h, s), time: 0.6, width: [0.1, 0.4, 0.2, 0], color: ['#fff4d0', '#ffb84a'], alpha: [0.8, 0.5, 0] })),
      { at: B(0.1), shape: { k: 'disk', r: 2.4 }, rate: 40, life: [0.9, 1.8], speed: [0.5, 1.8], dir: 'up', tex: 'lick', size: [0.5, 0.9, 0.5], sj: [0.6, 1.5], alpha: [0, 0.75, 0.55, 0], color: WHITE, rot: [-0.3, 0.3], when: (I) => I.st.mv },
    ];
    SIG.empyrean = {
      vfx: emVfx,
      soft: 1,
      reach: { rx: 12, up: 25, dn: 9, mv: 4 },
      plateZ: 23.2,
      view: { k: 0.38, y: -4.6 },
      // the wheels are gold, and hide the light behind them
      occlude(ctx, I) { const L = I.st.segs; if (!L) return; ctx.fillStyle = 'rgba(0,0,0,0.9)'; ctx.beginPath(); for (const s of L) { s.p.forEach((q, i) => (i ? ctx.lineTo(q[0], BY(q[1], q[2])) : ctx.moveTo(q[0], BY(q[1], q[2])))); ctx.closePath(); } ctx.fill('nonzero'); },
      init(I, st) { st.calm = 0; st.toll = 2.5; st.fl = 0; st.now = false; st.mv = 0; st.segs = null; st.jw = []; },
      tint() { return { c: [255, 240, 214], k: 0.42, e: 0.05 }; },
      light(I) { return { r: 21, c: '#ffc070', f: 0.95, g: 0.42 + 0.2 * ((I.st && I.st.fl) || 0) }; },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12; st.calm = Math.min(1, st.calm + dt * 1.1); st.mv += ((mv ? 1 : 0) - st.mv) * Math.min(1, dt * 5);
        // the bell is struck, and every stone flares
        st.toll -= dt; st.now = false; st.fl = Math.max(0, st.fl - dt * 0.8); if (st.toll <= 0) { st.toll = 6.5; st.fl = 1; st.now = true; }
      },
      ground(ctx, I, h) { const B0 = A.Biomes, dk = h.preview ? 1 : B0 && B0.darkness ? B0.darkness() : 1; ctx.save(); K.ground(ctx, h.x, h.y - 2, h.z); const g = ctx.createRadialGradient(0, 0, 3, 0, 0, 14); g.addColorStop(0, `rgba(26,14,30,${0.1 + 0.42 * dk})`); g.addColorStop(0.55, `rgba(20,12,34,${0.06 + 0.28 * dk})`); g.addColorStop(1, 'rgba(14,8,28,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill(); ctx.translate(0, 2); K.add(ctx); K.glow(ctx, '#ffb04a', 0, 0, 8.4, 0.38 + 0.2 * I.st.fl); K.norm(ctx); ctx.restore(); },
      back() {}, front() {},
    };
  }
})();
