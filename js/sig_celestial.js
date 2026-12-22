'use strict';
/* Aurafall — hand-built signatures for the Paradox and Celestial auras. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C, R = A.R;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

  // =====================================================================
  // THE LAST LIGHT — every other light has gone out. You are the one that stayed.
  // The night you carry stands round you, and in it the last sun still burns, behind your head, in
  // the hub of a great golden wheel that once turned the heavens and is broken now. Three pairs of
  // wings open from your back. Round you on one slow ring go the dead suns, black and cold; when
  // your wings beat, the light reaches one of them, and it remembers, and burns again for a while.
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
    // ---- the night: near black, gold dust in it, and the far galaxies going out
    const NIGHT = () => F.canvas('llnight', 320, 320, (g) => {
      g.drawImage(F.tex('llnight0', 320, 320, (u, v) => {
        const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y), ed = F.fbm((x * 0.8 + y * 0.6) * 3.6 + 3, (y * 0.8 - x * 0.6) * 3.6, 8.4, 4), al = K.ease(cl((0.98 - r - (ed - 0.5) * 0.34) / 0.34));
        if (al < 0.01) return null;
        const w = F.fbm((x * 0.7 + y * 0.7) * 2.3, (y * 0.7 - x * 0.7) * 2.3 + 5, 2.4, 3) * 2.4, d = F.fbm(x * 2.2 + w, y * 3.1 - w, 6.5, 4), e = cl((d - 0.47) * 3.4), b = cl((0.46 - d) * 3), n = F.noise(x * 80, y * 80, 2), st = n > 0.955 ? (n - 0.955) * 4600 : 0;
        const k = cl((F.fbm(x * 1.4 + 7 + w, y * 1.4 - w, 11.3, 3) - 0.42) * 4); return [7 + (34 + 40 * k) * e + st, 9 + (30 + 18 * k) * e + 14 * b + st, 26 + (74 - 30 * k) * e + 34 * b + st, al * 0.97];
      }), 0, 0);
      const rr = K.rng(91); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) { const a = rr() * TAU, d = 50 + rr() * 82, w = 3 + rr() * 7, c = ['255,150,90', '150,170,255', '255,210,150', '220,120,120'][i % 4]; g.save(); g.translate(160 + Math.cos(a) * d, 160 + Math.sin(a) * d); g.rotate(rr() * 3); g.scale(1, 0.25 + rr() * 0.4); const q = g.createRadialGradient(0, 0, 0, 0, 0, w); q.addColorStop(0, `rgba(${c},0.75)`); q.addColorStop(0.3, `rgba(${c},0.28)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(-w, -w, w * 2, w * 2); g.restore(); }
    });
    // ---- the wheel: an outer wheel of rays and pointed arches, broken in two places, and an inner one
    const WHEEL = () => F.canvas('llwheel', 480, 480, (g) => {
      const U = 236, at = (r, a) => [Math.sin(a) * r * U, -Math.cos(a) * r * U], ring = (r) => (q) => { q.moveTo(r * U, 0); q.arc(0, 0, r * U, 0, TAU); };
      g.translate(240, 240);
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * TAU, big = i % 4 === 0, md = i % 4 === 2, r1 = big ? 1 : md ? 0.93 : 0.865, w = big ? 0.045 : md ? 0.026 : 0.014, p0 = at(0.76, a), p1 = at(r1, a), l = at(0.83, a - w), r = at(0.83, a + w);
        for (const [q, c0, c1] of [[l, '#fff0bc', '#e2a53a'], [r, '#c07d22', '#6b3c0c']]) { const lg = g.createLinearGradient(p0[0], p0[1], p1[0], p1[1]); lg.addColorStop(0, c1); lg.addColorStop(1, c0); g.fillStyle = lg; g.beginPath(); g.moveTo(...p0); g.lineTo(...q); g.lineTo(...p1); g.closePath(); g.fill(); g.strokeStyle = 'rgba(50,24,4,0.7)'; g.lineWidth = 0.8; g.stroke(); }
      }
      // arches inside the rim
      for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, h = TAU / 48; F.metal(g, (q) => { q.moveTo(...at(0.7, a - h)); q.quadraticCurveTo(...at(0.58, a - h * 0.9), ...at(0.535, a)); q.quadraticCurveTo(...at(0.58, a + h * 0.9), ...at(0.7, a + h)); }, 3.2); }
      F.metal(g, ring(0.71), 17); F.metal(g, ring(0.795), 5); F.metal(g, ring(0.525), 7);
      for (let i = 0; i < 48; i++) { const [x, y] = at(0.71, ((i + 0.5) / 48) * TAU); g.fillStyle = '#5a3208'; g.beginPath(); g.arc(x, y, i % 4 === 1 ? 5 : 2.6, 0, TAU); g.fill(); g.fillStyle = i % 4 === 1 ? '#ffe9ac' : '#ffd070'; g.beginPath(); g.arc(x - 0.6, y - 0.8, i % 4 === 1 ? 3.3 : 1.4, 0, TAU); g.fill(); }
      // broken through
      g.globalCompositeOperation = 'destination-out'; const rr = K.rng(12);
      for (const [a0, a1] of [[0.86, 1.16], [3.72, 3.92], [5.3, 5.38]]) { g.beginPath(); for (let k = 0; k <= 9; k++) g.lineTo(...at(0.48 + k * 0.06, a0 + (rr() - 0.5) * 0.08)); for (let k = 9; k >= 0; k--) g.lineTo(...at(0.48 + k * 0.06, a1 + (rr() - 0.5) * 0.08)); g.closePath(); g.fill(); }
    });
    const HUB = () => F.canvas('llhub', 300, 300, (g) => {
      const U = 146, at = (r, a) => [Math.sin(a) * r * U, -Math.cos(a) * r * U]; g.translate(150, 150);
      for (const o of [0, TAU / 16]) F.metal(g, (q) => { for (let i = 0; i <= 8; i++) { const p = at(0.9, o + ((i * 3) / 8) * TAU); i ? q.lineTo(...p) : q.moveTo(...p); } }, 3);
      F.metal(g, (q) => { q.moveTo(0.92 * U, 0); q.arc(0, 0, 0.92 * U, 0, TAU); }, 8);
      for (let i = 0; i < 16; i++) { const [x, y] = at(0.92, (i / 16) * TAU); g.fillStyle = '#4a2606'; g.beginPath(); g.arc(x, y, 7.5, 0, TAU); g.fill(); const q = g.createRadialGradient(x - 2, y - 2, 0, x, y, 6); q.addColorStop(0, '#ffffff'); q.addColorStop(0.45, i % 2 ? '#ffd070' : '#bfe4ff'); q.addColorStop(1, i % 2 ? '#8a5210' : '#3a5a9a'); g.fillStyle = q; g.beginPath(); g.arc(x, y, 5.6, 0, TAU); g.fill(); }
    });
    // light standing off the sun in long uneven rays
    const RAYT = () => F.tex('llrays', 256, 256, (u, v) => {
      const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return null;
      const cx = x / (r || 1), cy = y / (r || 1), a = Math.pow(F.ridge(cx * 3.2 + 9, cy * 3.2 + 9, 4, 3), 3.2) * 1.5 + 0.1 * F.noise(cx * 14, cy * 14, 2), b = a * Math.pow(1 - r, 1.35) * cl(r * 5);
      return [255, 214 - 50 * r, 140 - 90 * r, cl(b * 1.5)];
    });
    // ---- feathers: a real vane with barbs, cream at the root, gold, and copper at the tip
    const QUILL = (n) => F.canvas('llquill' + n, 200, 52, (g, W, H) => {
      const m = H / 2, tip = n ? 0.9 : 1, path = () => { g.beginPath(); g.moveTo(2, m - 3); g.bezierCurveTo(W * 0.18, m - 20, W * 0.62 * tip, 1, W - 5, m - 5); g.quadraticCurveTo(W, m, W - 7, m + 6); g.bezierCurveTo(W * 0.66, H - 4, W * 0.2, m + 21, 2, m + 3); g.closePath(); };
      const lg = g.createLinearGradient(0, 0, W, 0); for (const [k, c] of n ? [[0, '#fffaf0'], [0.55, '#ffeec4'], [1, '#f0b85c']] : [[0, '#fff4dc'], [0.4, '#ffdf9c'], [0.72, '#f3a83e'], [0.92, '#c2601c'], [1, '#8a3a12']]) lg.addColorStop(k, c);
      path(); g.fillStyle = lg; g.fill(); g.save(); path(); g.clip();
      const sh = g.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(255,255,255,0.42)'); sh.addColorStop(0.48, 'rgba(255,255,255,0)'); sh.addColorStop(0.52, 'rgba(110,50,10,0.32)'); sh.addColorStop(1, 'rgba(110,50,10,0.08)'); g.fillStyle = sh; g.fillRect(0, 0, W, H);
      g.lineWidth = 1; for (let x = 6; x < W; x += 5) { g.strokeStyle = x % 3 ? 'rgba(120,60,14,0.24)' : 'rgba(255,255,255,0.4)'; g.beginPath(); g.moveTo(x, m); g.quadraticCurveTo(x + 14, m - 8, x + 24, m - 25); g.moveTo(x, m); g.quadraticCurveTo(x + 14, m + 8, x + 24, m + 25); g.stroke(); }
      g.restore(); path(); g.strokeStyle = 'rgba(96,44,8,0.85)'; g.lineWidth = 2; g.stroke();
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
    const PAIRS = [{ rot: -0.82, sc: 1.12, sw: 0.62, z: -0.75, lag: 0.3 }, { rot: 0.5, sc: 1.34, sw: 0.42, z: 0.3, lag: 0.16 }, { rot: -0.1, sc: 1.68, sw: 0.16, z: 0, lag: 0 }];
    const wingFrame = (I, h, side, q) => {
      const st = I.st, b = K.chest(h, -0.45, 0.35), op = st.open + 0.5 * st.beat;
      return { W: K.wingPlane({ x: b[0], y: b[1], yaw: h.yaw }, side, b[2] + q.z, { sweep: q.sw + 0.3 - op * 0.35, v: 1.2, back: 0.2, spread: 0.3 }), sc: q.sc * (0.86 + 0.18 * op), rot: q.rot + 0.05 * Math.sin(I.t * 1.1 - q.lag * 4) + 0.3 * K.ease(cl(st.beat * 1.4 - q.lag)) };
    };
    function wings(ctx, I, h, front) {
      const st = I.st, t = I.t, Q0 = QUILL(0), Q1 = QUILL(1);
      for (const q of PAIRS) for (const side of [-1, 1]) {
        const f = wingFrame(I, h, side, q); if (f.W.front !== front) continue;
        ctx.save(); ctx.transform(...f.W.m); ctx.scale(f.sc, f.sc); ctx.rotate(f.rot);
        for (const [set, im] of [[FLIGHT, Q0], [COVERT, Q1]]) for (const e of set) { ctx.save(); ctx.translate(e.p[0], e.p[1]); ctx.rotate(e.a + Math.sin(t * 1.6 - e.i * 0.45 - q.lag * 6) * 0.035 + st.beat * 0.1 * e.s); ctx.drawImage(im, 0, -e.w / 2, e.len, e.w); ctx.restore(); }
        ctx.lineCap = 'round'; F.metal(ctx, (g) => { g.moveTo(...ARM[0]); g.bezierCurveTo(...ARM[1], ...ARM[2], ...ARM[3]); }, 0.17);
        ctx.restore();
      }
    }
    // ---- where it all stands
    const E = (h) => [h.x, h.y - 1.2, h.z + 8.6], RW = 9, RSUN = 2.6;
    const RING = F.tilt(0.5, 0.12), RR = 10.4, NDEAD = 7;
    const DEAD = F.ramp([[0, '#120e18'], [0.42, '#2c2633'], [0.62, '#544a58'], [0.76, '#8a3214'], [1, '#ff8a3a']]), ALIVE = F.ramp([[0, '#a03408'], [0.35, '#ff8a20'], [0.7, '#ffd468'], [1, '#fffbe8']]), WAKE = [0, 1, 2, 3, 4, 5, 6].map((i) => F.mixRamp(DEAD, ALIVE, i / 6));
    const SUN = F.ramp([[0, '#d65a0a'], [0.35, '#ffa02c'], [0.65, '#ffcf60'], [1, '#fff0b8']]), SLZ = F.curve((z) => 0.6 + 0.4 * z), SUP = F.curve((z) => 0.05 + 0.13 * z);
    const COR = F.ramp([[0, '#8a3206'], [0.35, '#f08a20'], [0.7, '#ffcf70'], [1, '#fff8dc']]);
    const deadPos = (I, i) => { const a = (i / NDEAD) * TAU + I.t * 0.07, c = Math.cos(a) * RR, s = Math.sin(a) * RR, e = I.st.E; return [e[0] + RING[0][0] * c + RING[1][0] * s, e[1] + RING[0][1] * c + RING[1][1] * s, e[2] - 5 + RING[0][2] * c + RING[1][2] * s]; };
    const deadR = (i) => 0.62 + 0.62 * A.hash(i * 7.7);
    function deadSuns(ctx, I, h, front) {
      const st = I.st, t = I.t, O = st.orbs || (st.orbs = Array.from({ length: NDEAD }, () => F.orb(I.q < 0.6 ? 32 : 48))), ex = st.E[0], ey = BY(st.E[1], st.E[2]);
      for (let i = 0; i < NDEAD; i++) {
        const p = deadPos(I, i); if ((p[1] >= h.y) !== front) continue;
        const x = p[0], y = BY(p[1], p[2]), r = deadR(i), k = st.lit[i];
        F.paint(O[i], { t, a: F.map('gran'), b: F.map('veins'), ra: t * 0.22 + i, rb: t * 0.22 + i * 2, ramp: WAKE[Math.round(k * 6)] }); F.put(ctx, O[i], x, y, r);
        if (k < 0.9) F.shade(ctx, x, y, r, Math.atan2(ey - y, ex - x), 1 - k);
      }
    }
    function deadLight(ctx, I, h, pass) {
      const st = I.st, t = I.t; K.add(ctx);
      for (let i = 0; i < NDEAD; i++) {
        const p = deadPos(I, i), k = st.lit[i]; if (k < 0.02 || (p[1] >= h.y) !== (pass === 'front')) continue;
        const x = p[0], y = BY(p[1], p[2]), q = deadR(i) / 0.4; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.1 + i); ctx.globalAlpha = k; ctx.drawImage(F.corona('ll', 0.4, COR, 3), -q, -q, q * 2, q * 2); ctx.restore();
        K.glow(ctx, '#ffb050', x, y, q * 1.6, 0.4 * k);
      }
      K.norm(ctx);
    }
    // the wheel, with a dark copy under it so it has weight
    function wheel(ctx, I) {
      const st = I.st, t = I.t, x = st.E[0], y = BY(st.E[1], st.E[2]);
      for (const [im, r, w, tl] of [[WHEEL, RW, 0.045, 0.05], [HUB, 4.5, -0.08, 0.03]]) for (const sh of [1, 0]) {
        ctx.save(); ctx.translate(x, y + sh * 0.22); ctx.scale(1 - tl * (1 + Math.sin(t * 0.4 + r)), 1 - tl * (1 + Math.cos(t * 0.33 + r))); ctx.rotate(t * w + 0.35 * st.beatA * Math.sign(w)); if (sh) { ctx.globalAlpha = 0.55; ctx.drawImage(shadow(im), -r, -r, r * 2, r * 2); } else ctx.drawImage(im(), -r, -r, r * 2, r * 2); ctx.restore();
      }
    }
    const shadow = (im) => { const s = im(); return F.canvas('sh' + s.width + 'll', s.width, s.height, (g) => { g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1c0c04'; g.fillRect(0, 0, s.width, s.height); }); };
    // the last sun, in the hub, behind your head
    function sun(ctx, I, h, pass) {
      if (pass !== 'back') return;
      const st = I.st, t = I.t, x = st.E[0], y = BY(st.E[1], st.E[2]), b = 1 + 0.03 * Math.sin(t * 1.3) + 0.12 * st.beat, R2 = RSUN * b;
      K.add(ctx);
      K.glow(ctx, '#ff8a24', x, y, 11, 0.26 + 0.2 * st.beat);
      for (const [r, w, a] of [[13.5, 0.03, 0.62], [11, -0.045, 0.5]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * w + r); ctx.globalAlpha = a * (0.85 + 0.15 * Math.sin(t * 0.8 + r)) + 0.35 * st.beat; ctx.drawImage(RAYT(), -r * b, -r * b, r * 2 * b, r * 2 * b); ctx.restore(); }
      for (const [w, k] of [[0.06, 1], [-0.045, 1.2]]) { const q = (R2 / 0.4) * k; ctx.save(); ctx.translate(x, y); ctx.rotate(t * w); ctx.globalAlpha = 0.9; ctx.drawImage(F.corona('ll', 0.4, COR, 3), -q, -q, q * 2, q * 2); ctx.restore(); }
      K.norm(ctx);
      const o = st.sun || (st.sun = F.orb(I.q < 0.6 ? 56 : 88));
      F.paint(o, { t, a: F.map('gran'), b: F.map('veins'), ra: t * 0.16, rb: -t * 0.12, ramp: SUN, lz: SLZ, up: SUP }); F.put(ctx, o, x, y, R2);
      K.add(ctx); if (st.beat > 0.02) K.glow(ctx, '#ffd890', x, y, R2 * 1.6, 0.35 * st.beat);
      ctx.fillStyle = A.rgb('#ffe9b8', 0.4); K.flare(ctx, x, y, 7.5 * b, 0.02, 0); ctx.fill(); K.norm(ctx);
    }
    const EE = (I) => I.st.E, CH = (I, h) => K.chest(h, 0, 0);
    const llVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const f = pass === 'solidFront', e = I.st.E; if (!f) { const r = 18; ctx.drawImage(NIGHT(), e[0] - r, BY(e[1], e[2]) + 2.2 - r, r * 2, r * 2); } if (!f) { deadSuns(ctx, I, h, false); wheel(ctx, I); } else deadSuns(ctx, I, h, true); } },
      { kind: 'draw', draw: sun },
      { kind: 'draw', draw: deadLight },
      { kind: 'band', at: (I) => [I.st.E[0], I.st.E[1], I.st.E[2] - 5], axis: () => RING, r: RR, width: 0.05, glow: 5, color: '#ffcf80', alpha: 0.4 },
      { local: 1, at: (I) => [I.st.E[0], I.st.E[1], I.st.E[2] - 5], shape: { k: 'ring', r: RR + 0.7, r0: RR - 0.7, axis: () => RING }, rate: 34, prewarm: 4, life: [2.5, 4], tex: 'dust', size: [0.05, 0.1, 0.05], sj: [0.5, 1.7], alpha: [0, 1, 0], pick: ['#ffe8b8', '#ffc870', '#ffffff'] },
      { kind: 'beam', side: -1, from: (I, h) => [h.x, h.y - 0.6, h.z + 40], to: (I) => I.st.E, width: [3.4, 1.6], color: ['#fff4dc', '#ffd890'], alpha: [0, 0.3], glow: 2.2, core: 0, seg: 5 },
      { solid: 1, add: 0, local: 1, at: (I, h) => [h.x, h.y, h.z + 14], shape: { k: 'cyl', r: 8, h: 4 }, rate: 2.6, prewarm: 9, life: [8, 10], speed: [0.9, 1.4], dir: 'down', spread: 0.35, tex: 'feather', size: [0.5, 0.62, 0.55], sj: [0.7, 1.3], alpha: [0, 1, 1, 0], pick: ['#fff6e0', '#ffe2a8', '#ffc870'], rot: [0, TAU], spin: [-0.8, 0.8] },
      { at: (I, h) => [h.x, h.y, h.z + 0.1], shape: { k: 'ring', r: 7, r0: 3 }, rate: 20, life: [2.6, 3.8], speed: [1.4, 2.4], dir: 'up', attract: { to: EE, k: 4, swirl: 5, kill: 2.2 }, tex: 'ember', stretch: 0.1, maxLen: 1.4, size: [0.06, 0.09, 0.04], alpha: [0, 1, 0.9, 0], color: ['#fff0c8', '#ffb050'] },
      // broken pieces of the wheel, still going round with it
      { solid: 1, add: 0, local: 1, at: EE, shape: { k: 'ring', r: 9.4, r0: 6.6, axis: () => V.plane([0, C, S]) }, rate: 2.2, prewarm: 7, life: [6, 9], orbit: 0.05, tex: 'shard', size: [0.22, 0.34, 0.28], sj: [0.6, 1.6], alpha: [0, 1, 1, 0], pick: ['#e2a53a', '#fff0bc', '#a8691c'], rot: [0, TAU], spin: [-0.8, 0.8] },
      // far off, the last of the other stars going out
      { local: 1, at: EE, shape: { k: 'shell', r: 14, r0: 8, fz: 0.8 }, rate: 12, prewarm: 3, life: [2.2, 3.6], tex: 'star', size: [0.42, 0.3, 0.08], sj: [0.6, 1.3], alpha: [0, 1, 0.5, 0], color: ['#ffffff', '#ffe6b8', '#9a90a0', '#4a4450'] },
      { kind: 'ring', local: 1, at: EE, axis: () => V.plane([0, C, S]), fire: (I) => I.st.bnow, life: 1.8, r: [2.5, 15], alpha: [0.7, 0.3, 0], width: [0.3, 0.1, 0.03], color: ['#fffbe8', '#ffc860', '#c0601a'] },
      { kind: 'ring', ground: 1, every: [2, 2.6], life: 3, r: [1.5, 12], alpha: [0.5, 0.2, 0], width: [0.18, 0.08, 0.03], color: ['#fff4dc', '#ffd890', '#c07a2a'] },
    ];
    SIG.lastlight = {
      plateZ: 26.6,
      soft: 1,
      view: { k: 0.33, y: -6.6 },
      vfx: llVfx,
      reach: { rx: 16, up: 30, dn: 11.5 },
      // your wings hide the light behind them
      occlude(ctx, I, h) {
        ctx.fillStyle = '#000';
        for (const q of PAIRS) for (const side of [-1, 1]) { const f = wingFrame(I, h, side, q); ctx.save(); ctx.transform(...f.W.m); ctx.scale(f.sc, f.sc); ctx.rotate(f.rot); ctx.beginPath(); HULL.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); ctx.restore(); }
      },
      init(I, st) { st.open = 0.5; st.beat = 0; st.beatT = 2.2; st.beatA = 0; st.still = 0; st.E = [0, 0, 5]; st.lit = new Array(NDEAD).fill(0); st.hold = new Array(NDEAD).fill(0); st.hold[1] = 4; st.next = 3; },
      tint() { return { c: [255, 224, 164], k: 0.5, e: 0.03 }; },
      light(I) { return { r: 25, c: '#ffcf86', f: 1, g: 0.35 + 0.2 * I.st.beat }; },
      update(I, dt, h) {
        const st = I.st, t = I.t, mv = (h.moving || 0) > 0.12;
        st.E = E(h); st.still = mv ? 0 : st.still + dt;
        // the wings breathe; every few seconds they beat once
        st.open += ((mv ? 0.2 : 0.55 + 0.35 * Math.sin(t * 0.9)) - st.open) * Math.min(1, dt * 3);
        st.beatT -= dt; st.bnow = false;
        if (st.beatT <= 0) { st.beatT = 5 + Math.random() * 1.5; st.beat = 1; st.bnow = true; st.hold[st.next % NDEAD] = 4.2; st.next += 3; }
        st.beatA += st.beat * dt; st.beat = Math.max(0, st.beat - dt * 1.1);
        for (let i = 0; i < NDEAD; i++) { st.hold[i] = Math.max(0, st.hold[i] - dt); st.lit[i] += ((st.hold[i] > 0 ? 1 : 0) - st.lit[i]) * Math.min(1, dt * (st.hold[i] > 0 ? 2.4 : 0.9)); }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx);
        K.glow(ctx, '#ffb850', 0, 0, 8, 0.42 + 0.2 * st.beat);
        // the wheel's light lies on the floor under you
        ctx.save(); ctx.rotate(t * 0.045); ctx.globalAlpha = 0.34 + 0.2 * st.beat; ctx.drawImage(WHEEL(), -7, -7, 14, 14); ctx.restore();
        ctx.restore(); K.norm(ctx);
      },
      solidBack(ctx, I, h) { wings(ctx, I, h, false); },
      solidFront(ctx, I, h) { wings(ctx, I, h, true); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // PARADOX — this should not exist. A triangle of cubes that climbs for ever and never gets any
  // higher: every corner of it is a true corner, and the whole cannot be. It ticks round behind you,
  // block after block, and inside it hangs another, and inside that another. Behind them the world
  // is a well of cubes, going down without end, and you hang in the mouth of it the wrong way up.
  // Turn, and the light goes round the blocks, and the triangles twist out of step with one another.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V, HU = ['#ff1f8f', '#ff3b5c', '#d22bff', '#6a3cff', '#1fb8ff', '#ff1f8f'];
    // the three ways a cube's edges run, seen down its corner
    const AX = [0, 1, 2].map((k) => { const a = -Math.PI / 2 + (k * TAU) / 3; return [Math.cos(a), Math.sin(a)]; });
    const NS = 8, NC = NS * 3, CUT = 3.5; // cubes to a side, and where in the first side the loop is joined
    // ---- the well: cubes on a spiral that repeats itself at every size, so it can be fallen into for ever
    const LAM = Math.exp((Math.sqrt(3) / 2) * (TAU / 22)), TWIST = TAU / 44;
    const WELL = () => F.tex('pxwell', 480, 480, (u, v) => {
      const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r < 0.03) return [6, 2, 12, 1];
      const a = (Math.log(r) * 22) / TAU, b = (Math.atan2(y, x) / TAU) * 22, q = Math.sqrt(3) / 2, i0 = Math.floor(a / q); let best = 9, da = 0, db = 0;
      for (let i = i0; i <= i0 + 1; i++) { const o = i & 1 ? 0.5 : 0, j = Math.round(b - o) + o, dx = a - i * q, dy = b - j, d = dx * dx + dy * dy; if (d < best) { best = d; da = dx; db = dy; } }
      const an = ((Math.atan2(db, da) / TAU) * 3 + 6.0) % 3, k = Math.floor(an), e = Math.abs(an - Math.round(an)) * Math.sqrt(best), g = [0.34, 0.62, 1][k] * (0.75 + 0.9 * Math.sqrt(best)), ln = cl(1 - e * 30) * 0.55;
      return [16 + 104 * g + 130 * ln, 4 + 16 * g + 50 * ln, 34 + 116 * g + 120 * ln, 1];
    });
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
    // the hole the world has here: whole blocks are gone from it, and more are going
    const HR = 0.075, hexes = () => { const L = [], w = Math.sqrt(3) * HR, a = 1.5 * HR; for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const x = (i + (j & 1 ? 0.5 : 0)) * w, y = j * a, r = Math.hypot(x, y), q = A.hash(i * 7.1 + j * 13.7); if (r < 0.7 + 0.12 * q || (r < 0.95 && q > 0.93 - (0.95 - r) * 1.1 && !(y < -0.6 && Math.abs(x) < 0.6))) L.push([x, y, r]); } return L; };
    const hexPath = (g, x, y, r) => { for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + TAU / 12; k ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); };
    const HOLE = () => F.canvas('pxhole', 340, 340, (g) => { g.translate(170, 170); g.scale(170, 170); g.fillStyle = '#fff'; g.beginPath(); for (const [x, y] of hexes()) hexPath(g, x, y, HR * 1.02); g.fill(); });
    // the wall you see in the far edge of the hole, and the line of light along its lip
    const LIP = () => F.canvas('pxlip', 340, 340, (g, W) => {
      const m = HOLE(), d = 9; g.drawImage(m, 0, 0); g.globalCompositeOperation = 'destination-out'; g.drawImage(m, 0, d); g.globalCompositeOperation = 'source-in'; const lg = g.createLinearGradient(0, 0, 0, W); lg.addColorStop(0, '#ff5ab8'); lg.addColorStop(0.45, '#a03aff'); lg.addColorStop(1, '#3a8aff'); g.fillStyle = lg; g.fillRect(0, 0, W, W);
      g.globalCompositeOperation = 'source-over'; const e = document.createElement('canvas'); e.width = e.height = W; const q = e.getContext('2d'); for (const [x, y] of [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) q.drawImage(m, x, y); q.globalCompositeOperation = 'destination-out'; q.drawImage(m, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ffd2ee'; q.fillRect(0, 0, W, W); g.drawImage(e, 0, 0);
    });
    const PO = (I) => I.st.O, RING = F.tilt(0.42, -0.16), TILE = V.plane([0, C, S]);
    function blocks(ctx, I, h, front) {
      const o = I.st.O, t = I.t;
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU + t * 0.12, r = 9.6 + (i % 2) * 1.2, c = Math.cos(a) * r, s = Math.sin(a) * r, p = [0, 1, 2].map((k) => o[k] + RING[0][k] * c + RING[1][k] * s); if ((p[1] >= h.y) !== front) continue;
        // they turn a third at a time, and look the same
        const q = 0.85 + 0.5 * A.hash(i * 3.3), u = t * 0.45 + i * 0.37, w = Math.floor(u) + K.ease(cl(((u % 1) - 0.6) / 0.4)); ctx.save(); ctx.translate(p[0], BY(p[1], p[2]) + Math.sin(t * 0.8 + i) * 0.25); ctx.rotate((w * TAU) / 3); ctx.drawImage(BLOCK(i % 3), -q * 1.3, -q * 1.3, q * 2.6, q * 2.6); ctx.restore();
      }
    }
    function well(ctx, I) {
      const st = I.st, o = st.O, N = 340, cv = st.well || (st.well = document.createElement('canvas')), r = 13.6; if (cv.width !== N) cv.width = cv.height = N;
      if (Math.abs(I.t - (st.wt || -9)) > 0.034) {
        st.wt = I.t; const g = cv.getContext('2d'), f = ((st.fall % 1) + 1) % 1, k = Math.pow(LAM, f); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, N, N); g.drawImage(HOLE(), 0, 0); g.globalCompositeOperation = 'source-in'; g.translate(N / 2, N / 2); g.rotate(TWIST * st.fall + st.tw * 0.3); g.scale(k, k); g.drawImage(WELL(), -N / 2, -N / 2, N, N);
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; const d = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N * 0.5); d.addColorStop(0, 'rgba(6,0,12,1)'); d.addColorStop(0.2, 'rgba(8,0,18,0.92)'); d.addColorStop(0.7, 'rgba(12,0,26,0.2)'); d.addColorStop(1, 'rgba(12,0,26,0.45)'); g.fillStyle = d; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'source-over'; g.drawImage(LIP(), 0, 0);
      }
      ctx.drawImage(cv, o[0] - r, BY(o[1], o[2]) - r, r * 2, r * 2);
    }
    // the nested triangles, deepest first, each turned a little further out of step
    const NEST = [[0.13, 3], [0.225, 2.2], [0.4, 1.4]];
    function triangles(ctx, I) {
      const st = I.st, o = st.O, x = o[0], y = BY(o[1], o[2]);
      for (const [k, w] of NEST) { ctx.save(); ctx.translate(x, y); ctx.rotate(TAU / 12 + st.tw * w + Math.sin(I.t * 0.35 + w) * 0.12 * w); ctx.globalAlpha = 0.5 + 0.5 * k; triPut(ctx, I, k); ctx.restore(); }
      ctx.save(); ctx.translate(x, y); ctx.rotate(TAU / 12 + st.tw * 0.55); triPut(ctx, I, 1); ctx.restore();
    }
    const pxVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { if (pass === 'solidBack') { well(ctx, I); blocks(ctx, I, h, false); triangles(ctx, I); } else blocks(ctx, I, h, true); } },
      // the light the blocks give off, so they hold their colour in the dark
      { kind: 'draw', draw: (ctx, I, h, pass) => { if (pass !== 'back') return; const st = I.st, o = st.O, x = o[0], y = BY(o[1], o[2]), dk = h.preview ? 0.7 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0; K.add(ctx); K.glow(ctx, '#ff2a90', x, y, 9.5, 0.2 + 0.2 * st.tick); ctx.globalAlpha = 0.25 + 0.5 * dk; ctx.drawImage(LIP(), x - 13.6, y - 13.6, 27.2, 27.2); ctx.globalAlpha = 1; ctx.save(); ctx.translate(x, y); ctx.rotate(TAU / 12 + st.tw * 0.55); ctx.globalAlpha = 0.12 + 0.6 * dk + 0.2 * st.tick; triPut(ctx, I, 1); ctx.restore(); ctx.globalAlpha = 1; K.norm(ctx); } },
      // rain that falls up, and thin square rings that shrink to nothing at your chest
      { at: (I, h) => [h.x, h.y, h.z + 0.05], shape: { k: 'disk', r: 7.5 }, rate: 24, life: [1.2, 1.9], speed: [6, 9], dir: 'up', tex: 'streak', stretch: 0.16, maxLen: 1.7, size: [0.06, 0.09, 0.05], alpha: [0, 0.9, 0.7, 0], pick: ['#ff8ac8', '#ffffff', '#b07aff', '#6ae0ff'] },
      { kind: 'ring', local: 1, at: PO, axis: () => TILE, fire: (I) => I.st.tnow && I.st.n0 % 3 === 0, life: 1.6, r: [12, 3.4], alpha: [0, 0.55, 0], width: [0.05, 0.1, 0.06], color: ['#ff4aa8', '#ffffff'] },
      { solid: 1, add: 0, local: 1, at: PO, shape: { k: 'ring', r: 9.5, r0: 4, axis: () => TILE }, rate: 5, prewarm: 5, life: [3, 5], speed: [0.2, 0.7], dir: 'in', tex: 'checker', size: [0.3, 0.26, 0.05], sj: [0.6, 1.5], alpha: [0, 1, 1, 0], pick: ['#ff6ab8', '#ffffff', '#8a4aff'], rot: [0, TAU], spin: [-1.6, 1.6] },
      { local: 1, at: PO, shape: { k: 'shell', r: 9, r0: 5 }, rate: 14, life: [0.5, 1.1], tex: 'glint', size: [0, 0.4, 0], sj: [0.6, 1.4], alpha: [0, 1, 0], pick: ['#ffffff', '#ffb0e0', '#a0ecff'] },
    ];
    SIG.paradox = {
      plateZ: 27,
      soft: 1,
      view: { k: 0.38, y: -4.6 },
      vfx: pxVfx,
      reach: { rx: 14, up: 27, dn: 11 },
      init(I, st) { st.p = 0; st.n0 = 0; st.tk = 0; st.tick = 0; st.la = 0.6; st.tw = 0; st.fall = 0; st.rew = 0; st.next = 6; st.O = [0, 0, 4]; },
      tint() { return { c: [255, 236, 248], k: 0.5, e: 0.05 }; },
      light(I) { return { r: 21, c: '#ff9ad4', f: 1, g: 0.45 }; },
      update(I, dt, h) {
        const st = I.st, c = K.chest(h, 0, 0); st.O = [c[0], c[1] - 0.8, c[2] + 1.5];
        // time runs, then stutters backwards, and the stair climbs down the way it came
        st.next -= dt; if (st.next <= 0) { st.next = 6 + Math.random() * 3; st.rew = 1.5; }
        const back = st.rew > 0; st.rew = Math.max(0, st.rew - dt);
        st.tk += dt * (back ? -2.4 : 1) / 0.72; st.tnow = false;
        const n = Math.floor(st.tk); if (n !== st.n1) { st.n1 = n; st.n0 = -n; st.tick = 1; st.tnow = !back; }
        const f = st.tk - n; st.p = K.ease(cl(f / 0.55)); st.tick = Math.max(0, st.tick - dt * 3);
        st.fall += dt * (back ? -0.7 : 0.16);
        // the light goes round the blocks as you turn, and the triangles twist after you
        let d = ((h.yaw === undefined ? Math.PI / 2 : h.yaw) - Math.PI / 2) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
        const e = Math.min(1, dt * 5); st.la += (0.6 + d * 1.3 - st.la) * e; st.tw += (d * 0.42 - st.tw) * e;
      },
      // when time stutters back you turn over with it
      pose(I) { const st = I.st, cur = (I.mant && I.mant.cur) || {}; return st.rew > 0 ? { spin: (cur.spin || 0) - K.ease(1 - st.rew / 1.5) * TAU } : null; },
      ground(ctx, I, h) { ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx); K.glow(ctx, '#ff3a9a', 0, 0, 7, 0.36 + 0.2 * I.st.tick); K.norm(ctx); ctx.restore(); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // ETERNITY — you are the neck of the hourglass. Over your head hangs a bulb full of all the nights
  // still to come, a sea of stars turning slowly down its drain; under you is one half full of gold,
  // every day that was. They pass through you one at a time, blue on the way in and gold on the way
  // out, and a great clock face goes round you at your waist. When the last star has fallen, time
  // stops where it is. Then you lift your hands, and all of it goes back up.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V, RUN = 13, VC = 1.65, ROM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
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
    // ---- the frame: two heavy gold caps, twisted columns between them, and the two collars at the neck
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
    function column(g, x, v0, v1, w, dim) {
      const y0 = -v1, y1 = -v0; g.save(); g.beginPath(); g.rect(x - w / 2, y0, w, y1 - y0); g.clip(); g.fillStyle = goldX(g, x - w / 2, x + w / 2); g.fillRect(x - w / 2, y0, w, y1 - y0);
      for (let y = y0 - 1; y < y1 + 1; y += 0.42) { g.strokeStyle = 'rgba(70,36,4,0.75)'; g.lineWidth = 0.09; g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y + 0.34, x + w / 2, y + 0.3); g.stroke(); g.strokeStyle = 'rgba(255,246,210,0.6)'; g.lineWidth = 0.04; g.beginPath(); g.moveTo(x - w / 2, y + 0.09); g.quadraticCurveTo(x, y + 0.43, x + w / 2, y + 0.39); g.stroke(); }
      if (dim) { g.fillStyle = 'rgba(30,20,40,0.45)'; g.fillRect(x - w, y0, w * 2, y1 - y0); } g.restore();
      for (const v of [v0 + 0.1, v0 + (v1 - v0) * 0.36, v0 + (v1 - v0) * 0.66, v1 - 0.1]) { const r = w * 0.95, q = g.createRadialGradient(x - r * 0.35, -v - r * 0.35, 0, x, -v, r); q.addColorStop(0, '#fff8dc'); q.addColorStop(0.4, '#eab448'); q.addColorStop(1, dim ? '#4a2c10' : '#6a3e0c'); g.fillStyle = q; g.beginPath(); g.arc(x, -v, r, 0, TAU); g.fill(); }
    }
    const collar = (g, v, r) => F.metal(g, (q) => q.ellipse(0, -v, r, r * 0.3, 0, 0, TAU), 0.26);
    const FRB = () => frame('etfrb', (g) => { cap(g, DN0 - BH, 5.5, 0.8); for (const x of [-2.5, 2.5]) column(g, x, DN0 - BH + 0.9, UP0 + BH, 0.34, 1); });
    const FRF = () => frame('etfrf', (g) => { collar(g, UP0, 0.86); collar(g, DN0, 0.86); for (const x of [-4.75, 4.75]) column(g, x, DN0 - BH - 0.75, UP0 + BH, 0.44, 0); cap(g, UP0 + BH + 0.55, 5.4, 0.8); F.metal(g, (q) => { for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU, d = 1 + Math.sin(a) * Math.sin(a), x = (1.15 * Math.cos(a)) / d, y = (1.15 * Math.sin(a) * Math.cos(a)) / d; i ? q.lineTo(x, y - UP0 - BH - 1.9) : q.moveTo(x, y - UP0 - BH - 1.9); } }, 0.2); });
    // ---- the clock face, and the slim ring that runs the other way
    const DIAL = () => F.canvas('etdial', 520, 520, (g) => {
      g.translate(260, 260); const U = 256, ring = (r) => (q) => q.arc(0, 0, r * U, 0, TAU);
      const q = g.createRadialGradient(0, 0, U * 0.7, 0, 0, U); q.addColorStop(0, '#061a30'); q.addColorStop(0.5, '#0e3a58'); q.addColorStop(1, '#051426'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, U * 0.985, 0, TAU); g.arc(0, 0, U * 0.7, 0, TAU, true); g.fill();
      for (let i = 0; i < 60; i++) { g.save(); g.rotate((i / 60) * TAU); g.fillStyle = i % 5 ? '#e2ac4a' : '#fff0bc'; g.fillRect(-(i % 5 ? 1 : 2.4), -U * 0.955, i % 5 ? 2 : 4.8, i % 5 ? 7 : 12); g.restore(); }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 38px Cinzel, Georgia, serif';
      for (let i = 0; i < 12; i++) { g.save(); g.rotate((i / 12) * TAU); g.translate(0, -U * 0.825); g.fillStyle = '#3a1f06'; g.fillText(ROM[i], 1.5, 2.5); const lg = g.createLinearGradient(0, -16, 0, 16); lg.addColorStop(0, '#fffbe4'); lg.addColorStop(0.5, '#f4c65e'); lg.addColorStop(1, '#c07f22'); g.fillStyle = lg; g.fillText(ROM[i], 0, 0); g.restore(); }
      F.metal(g, ring(0.985), 8); F.metal(g, ring(0.705), 10); F.metal(g, ring(0.915), 2.6);
    });
    const SLIM = () => F.canvas('etslim', 420, 420, (g) => { g.translate(210, 210); const U = 206; F.metal(g, (q) => q.arc(0, 0, U * 0.955, 0, TAU), 8); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, x = Math.cos(a) * U * 0.955, y = Math.sin(a) * U * 0.955, r = i % 6 ? 3.4 : 8; g.fillStyle = '#4a2a08'; g.beginPath(); g.arc(x, y, r * 1.35, 0, TAU); g.fill(); const q = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r); q.addColorStop(0, '#ffffff'); q.addColorStop(1, i % 12 === 0 ? '#ffb830' : i % 6 === 0 ? '#5ad8ff' : '#e0a040'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } });
    const DARK = (im, k) => F.canvas('etdk' + k, im.width, im.height, (g) => { g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1a0e08'; g.fillRect(0, 0, im.width, im.height); });
    const T1 = F.tilt(0.31, 0.05), T2 = F.tilt(0.4, -0.22);
    function rings(ctx, I, h, front) {
      const st = I.st, c = [h.x, h.y, h.z + VC / C];
      for (const [im, k, r, T, w] of [[SLIM(), 's', 10.6, T2, -0.2], [DIAL(), 'd', 7.9, T1, 0.14]]) for (const sh of [1, 0]) {
        ctx.save(); F.plane(ctx, [c[0], c[1], c[2] - sh * 0.42], T[0], T[1]); ctx.beginPath(); ctx.rect(-r - 1, front ? 0 : -r - 1, r * 2 + 2, r + 1); ctx.clip(); ctx.rotate(st.rt * w); ctx.drawImage(sh ? DARK(im, k) : im, -r, -r, r * 2, r * 2); ctx.restore();
      }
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
      const st = I.st, y0 = BY(h.y, h.z), n = Math.round(90 * (I.q || 1)), B1 = V.tex('dust', '#8af0ff'), B2 = V.tex('dust', '#ffcf6a'), B3 = V.tex('glint', '#ffffff'); K.add(ctx);
      for (let i = 0; i < n; i++) { const u = (((st.lt * (0.3 + 0.12 * A.hash(i)) + A.hash(i * 7.7)) % 1) + 1) % 1, p = fall(st, i, u); if ((p[2] > 0) !== front) continue; const mid = cl((UP0 - p[1]) / (UP0 - DN0)), s = (0.09 + 0.12 * A.hash(i * 5.3)) * (i % 7 ? 1 : 2.6); ctx.globalAlpha = 0.95; ctx.drawImage(i % 7 === 0 ? B3 : mid < 0.5 ? B1 : B2, h.x + p[0] - s, y0 - p[1] - s, s * 2, s * 2); }
      ctx.globalAlpha = 1; K.norm(ctx);
    }
    const etVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => {
        const st = I.st, x = h.x, y = BY(h.y, h.z), f = pass === 'solidFront', W = FW / FP, HH = FH / FP;
        const inBulb = (up, fn) => { ctx.save(); ctx.translate(x, y - (up ? UP0 : DN0)); if (up) ctx.scale(1, -1); fn(); ctx.restore(); }, gl = (im) => ctx.drawImage(im, -GW / GP / 2, -0.2, GW / GP, GH / GP);
        if (!f) { ctx.drawImage(FRB(), x - W / 2, y - FT, W, HH); inBulb(1, () => { gl(GLB()); sea(ctx, I); gl(GLF()); }); inBulb(0, () => { gl(GLB()); dune(ctx, I); gl(GLF()); }); rings(ctx, I, h, false); }
        else { ctx.drawImage(FRF(), x - W / 2, y - FT, W, HH); rings(ctx, I, h, true); } void st;
      } },
      { kind: 'draw', draw: (ctx, I, h, pass) => {
        const st = I.st, f = pass === 'front', x = h.x, y = BY(h.y, h.z), pk = DN0 - BH * (1 - 0.16 - 0.72 * (1 - st.f)), fl = Math.min(1, Math.abs(st.w));
        grains(ctx, I, h, f); if (f) return; K.add(ctx);
        K.glow(ctx, '#3ad0ff', x, y - UP0 - 3.4, 5.4, 0.42 * (0.35 + 0.65 * st.f)); K.glow(ctx, '#ffb040', x, y - DN0 + 4, 5.4, 0.46 * (1.05 - 0.7 * st.f)); K.glow(ctx, '#e8f8ff', x, y - 2.4, 2.8, 0.3);
        // the thread that runs through you
        const g = ctx.createLinearGradient(0, y - UP0, 0, y - pk); g.addColorStop(0, '#5ae0ff'); g.addColorStop(0.36, '#ffffff'); g.addColorStop(0.55, '#ffe6a0'); g.addColorStop(1, '#ffa830'); ctx.fillStyle = g; for (const [w, a] of [[0.5, 0.16], [0.24, 0.3], [0.09, 0.9]]) { ctx.globalAlpha = a * fl; ctx.fillRect(x - w / 2, y - UP0 - 0.4, w, UP0 + 0.4 - pk); } ctx.globalAlpha = 1; K.norm(ctx);
      } },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + VC / C], shape: { k: 'ring', r: 11.2, r0: 8.4, axis: () => T2 }, rate: 30, prewarm: 4, life: [2.5, 4], tex: 'dust', size: [0.05, 0.1, 0.05], sj: [0.5, 1.6], alpha: [0, 1, 0], pick: ['#8af0ff', '#ffe0a0', '#ffffff'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 5], shape: { k: 'shell', r: 11, r0: 6, fz: 1.2 }, rate: 12, prewarm: 2, life: [0.9, 1.8], tex: 'glint', size: [0, 0.44, 0], sj: [0.5, 1.4], alpha: [0, 1, 0], pick: ['#ffffff', '#ffe8b0', '#a8f0ff'] },
      { kind: 'ring', local: 1, at: (I, h) => [h.x, h.y, h.z + VC / C], axis: () => T1, fire: (I) => I.st.now, life: 2, r: [3, 15], alpha: [0.8, 0.35, 0], width: [0.26, 0.1, 0.03], color: ['#ffffff', '#8af0ff', '#ffb040'] },
    ];
    SIG.eternity = {
      vfx: etVfx,
      soft: 1,
      reach: { rx: 13, up: 23, dn: 10.5 },
      plateZ: 24.4,
      view: { k: 0.36, y: -1.8 },
      init(I, st) { st.lt = 3; st.rt = 0; st.w = 1; st.f = 1; st.ph = 'run'; st.pt = 0; },
      tint() { return { c: [226, 246, 255], k: 0.32, e: 0.04 }; },
      light() { return { r: 23, c: '#ffe8c0', f: 1, g: 0.5 }; },
      // time going back: you lift it up with both hands
      pose(I) {
        const st = I.st, cur = (I.mant && I.mant.cur) || {}, k = K.ease(cl(-st.w / 2)); if (k <= 0.01) return null;
        const mix = (n, v) => (cur[n] === undefined ? 0 : cur[n]) * (1 - k) + v * k;
        return { armL: mix('armL', 2.75), armR: mix('armR', 2.75), armLside: mix('armLside', 0.28), armRside: mix('armRside', -0.28), look: mix('look', 0.55) };
      },
      update(I, dt, h) {
        const st = I.st; st.pt += dt; st.now = false; const go = (p) => { st.ph = p; st.pt = 0; if (p !== 'stop') st.now = true; };
        if (st.ph === 'run' && st.lt >= RUN) go('stop'); else if (st.ph === 'stop' && st.pt > 1.5) go('back'); else if (st.ph === 'back' && st.lt <= 0) go('rest'); else if (st.ph === 'rest' && st.pt > 0.7) go('run');
        const to = st.ph === 'run' ? ((h.moving || 0) > 0.12 ? 1.5 : 1) : st.ph === 'back' ? -3.4 : 0; st.w += (to - st.w) * Math.min(1, dt * 4);
        st.lt = Math.max(-0.2, Math.min(RUN + 0.2, st.lt + st.w * dt)); st.rt += st.w * dt; st.f = 1 - cl(st.lt / RUN);
      },
      ground(ctx, I, h) { ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx); K.glow(ctx, '#ffc060', 0, 0, 8, 0.32); K.glow(ctx, '#4ad8ff', 0, 0, 5, 0.25); K.norm(ctx); ctx.restore(); },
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
  // PRIMORDIAL — you have not been born yet. A cosmic egg is round you: two solid halves of black
  // shell, thick and gold at the break, and the whole inside of it is sky — clouds of the first
  // nebula moving over the wall, and the first star burning at the top of it over your head. Gold
  // runs in the cracks and brightens with a heartbeat. Four new worlds circle it on one tilted
  // plane, each turning, each lit on the side that faces the egg. Walk and the halves draw in round
  // you and you curl up; stand still and they swing open like doors and you unfurl.
  // =====================================================================
  {
    const F = K.surf, RH = 3.8, RV = 5.6, NT = 11, NP = 16;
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
    // the first star, burning at the top of the egg, and the few long rays that leave it
    const FSTAR = F.ramp([[0, '#c8307a'], [0.35, '#ff8a5a'], [0.6, '#ffd890'], [0.82, '#fffbe8'], [1, '#e8ffff']]), FA = F.curve((z) => 1), FU = F.curve((z) => 0.02 + 0.2 * z);
    const RAYS = [[-1.25, 10, 1.5, '#ff6ab0'], [-0.72, 13, 1.1, '#ffc46a'], [-0.24, 11.5, 0.9, '#7ae8ff'], [0.3, 13.5, 1.2, '#ffd890'], [0.8, 11, 1.4, '#9a7aff'], [1.32, 10, 1.3, '#5ad8ff']];
    const shaft = () => F.tex('pshaft', 48, 128, (u, v) => { const x = Math.abs(u * 2 - 1) / (0.16 + 0.84 * v); if (x >= 1) return null; return [255, 255, 255, Math.pow(1 - x, 1.4) * Math.min(1, v * 9) * Math.pow(1 - v, 1.3)]; });
    const TINT = {}; const tinted = (c) => TINT[c] || (TINT[c] = (() => { const cv = document.createElement('canvas'); cv.width = 48; cv.height = 128; const g = cv.getContext('2d'); g.drawImage(shaft(), 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, 48, 128); return cv; })());
    function firstStar(ctx, I, h, pass) {
      if (pass !== 'back') return;
      const st = I.st, t = I.t, E = st.E, x = E[0], y = BY(E[1] - 0.2, E[2] + 2.9), op = 0.35 + 0.65 * st.calm, R = 0.98 * (1 + 0.07 * st.beat);
      K.add(ctx);
      K.glow(ctx, '#ff9a6a', x, y, R * 4.4, (0.42 + 0.25 * st.beat) * op); K.glow(ctx, '#ffe0a0', x, y, R * 2.1, 0.5 * op);
      K.norm(ctx);
      const o = st.so || (st.so = F.orb(I.q < 0.6 ? 48 : 72));
      F.paint(o, { t, a: F.map('gran'), b: F.map('veins'), ra: t * 0.5, rb: -t * 0.35, ramp: FSTAR, az: FA, up: FU }); F.put(ctx, o, x, y, R);
      K.add(ctx); ctx.fillStyle = A.rgb('#fff6e0', 0.75 * op); K.flare(ctx, x, y, R * (2.5 + 0.5 * st.beat), 0.045, 0); ctx.fill(); K.norm(ctx);
    }
    // the four worlds: small shaded balls, turning, with their night side away from the egg
    const WORLD = [
      { r: 6.4, w: 0.36, s: 0.62, m: 'veins', n: 'gran', c: [[0, '#1a0806'], [0.45, '#5a1408'], [0.66, '#ff5a14'], [1, '#ffe890']] },
      { r: 7.9, w: 0.27, s: 1.08, m: 'bands', n: 'bands', ring: 1, c: [[0, '#7a4a8a'], [0.4, '#e0a0b0'], [0.7, '#ffe0b8'], [1, '#fff8ea']] },
      { r: 9.4, w: 0.21, s: 0.8, m: 'cloud', n: 'gran', c: [[0, '#04184a'], [0.48, '#0c5cb8'], [0.56, '#2aa86a'], [0.7, '#8ad070'], [0.85, '#ffffff'], [1, '#ffffff']] },
      { r: 10.9, w: 0.16, s: 0.7, m: 'gran', n: 'veins', c: [[0, '#1a5a7a'], [0.5, '#7ad8e8'], [0.8, '#e0fbff'], [1, '#ffffff']] },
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
    // the light of the clouds behind it all, and the star's long rays: laid together small, about 25
    // times a second, then drawn once. The egg and the worlds are cut out of the clouds' light, so it
    // never veils them; by day the clouds need none.
    function skyLight(ctx, I, h, pass) {
      if (pass !== 'back') return;
      const st = I.st, t = I.t, E = st.E, x = E[0], r = 13.2, yy = BY(E[1] - 1, E[2] + 1.4), N = 200, k = N / (2 * r), dk = h.preview ? 0.7 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0;
      if (!st.skc || !st.sh) return;
      const lc = st.skl || (st.skl = document.createElement('canvas')); if (lc.width !== N) lc.width = lc.height = N;
      if (Math.abs(t - (st.sklt || -9)) > 0.036) {
        st.sklt = t; const g = lc.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, N, N);
        if (dk > 0.05) { g.globalAlpha = Math.min(1, dk * 1.4) * (0.55 + 0.12 * st.beat); g.drawImage(st.skc, 0, 0, N, N); g.globalAlpha = 1; }
        g.setTransform(k, 0, 0, k, (r - x) * k, (r - yy) * k);
        if (dk > 0.05) {
          g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath();
          for (const f of st.sh) { const q = f.p, s1 = (q[1][0] - q[0][0]) * (BY(q[2][1], q[2][2]) - BY(q[0][1], q[0][2])) - (q[2][0] - q[0][0]) * (BY(q[1][1], q[1][2]) - BY(q[0][1], q[0][2])); for (let n = 0; n < 4; n++) { const v = q[s1 < 0 ? 3 - n : n], X = v[0], Y = BY(v[1], v[2]); n ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); }
          for (let i = 0; i < WORLD.length; i++) { const p = wpos(I, i), X = p[0], Y = BY(p[1], p[2]); g.moveTo(X + WORLD[i].s, Y); g.arc(X, Y, WORLD[i].s, 0, TAU); }
          g.fill();
        }
        g.globalCompositeOperation = 'lighter'; const sy = BY(E[1] - 0.2, E[2] + 2.9), op = 0.35 + 0.65 * st.calm;
        for (const [a, L, w, c] of RAYS) { g.save(); g.translate(x, sy); g.rotate(a + Math.PI + 0.06 * Math.sin(t * 0.4 + a * 5)); g.globalAlpha = op * (0.42 + 0.14 * Math.sin(t * 0.7 + a * 9) + 0.25 * st.beat); g.drawImage(tinted(c), -w, 0, w * 2, L); g.restore(); }
      }
      K.add(ctx); ctx.drawImage(lc, x - r, yy - r, r * 2, r * 2); K.norm(ctx);
    }
    // a round piece of the first night behind it all: clouds and stars, painted once, two sheets of it
    // turning slowly against each other so it has depth
    const SKY = (n) => F.tex('psky' + n, 320, 320, (u, v) => {
      const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y), ed = F.fbm(x * 2.6 + 9, y * 2.6 + n * 5, 3, 3), al = K.ease(cl((0.98 - r - (ed - 0.5) * 0.7) / 0.5));
      if (al < 0.01) return null;
      const w = F.fbm(x * 2 + 4, y * 2 + n * 7, 1, 3) * 2.2, d = F.fbm(x * 2.6 + w, y * 2.6 - w, n * 3, 4), k = cl((F.fbm(x * 1.5 + 8, y * 1.5, 5 + n, 3) - 0.4) * 4), e = cl((d - 0.36) * 2.3), A1 = F.at(WARM, e * 190), B1 = F.at(COLD, e * 180), st = F.noise(x * 95, y * 95, 3 + n) > 0.965 ? 190 * F.noise(x * 20, y * 20, 9) + 50 : 0;
      if (n) return [Math.min(255, A1[0] + (B1[0] - A1[0]) * k + st), Math.min(255, A1[1] + (B1[1] - A1[1]) * k + st), Math.min(255, A1[2] + (B1[2] - A1[2]) * k + st), al * cl(e * 1.7 + st / 160) * 0.8];
      return [Math.min(255, A1[0] * 0.75 + (B1[0] - A1[0]) * 0.75 * k + 8 + st), Math.min(255, A1[1] * 0.75 + (B1[1] - A1[1]) * 0.75 * k + 4 + st), Math.min(255, A1[2] * 0.75 + (B1[2] - A1[2]) * 0.75 * k + 26 + st), al * 0.9];
    });
    function sky(ctx, I, h) {
      const E = I.st.E, x = E[0], y = BY(E[1] - 1, E[2] + 1.4), t = I.t, b = 1 + 0.015 * I.st.beat;
      const st = I.st; if (!st.skc) { st.skc = document.createElement('canvas'); st.skc.width = st.skc.height = 320; st.skt = -9; }
      if (Math.abs(t - st.skt) > 0.12) { st.skt = t; const g = st.skc.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 320, 320); for (const [n, r, w] of [[0, 160, 0.016], [1, 148, -0.028]]) { g.setTransform(1, 0, 0, 1, 160, 160); g.rotate(t * w); g.drawImage(SKY(n), -r, -r, r * 2, r * 2); } }
      const r = 13.2 * b; ctx.drawImage(st.skc, x - r, y - r, r * 2, r * 2);
    }
    // the particle layers: stars lighting and being born in the first night, gold dust riding the
    // worlds' plane, a ring of creation thrown off at every heartbeat, matter drawn up off the floor
    // into it, comets falling in, and pieces of the shell drifting round it
    const PV = A.FX.V;
    const PE = (I) => I.st.E, PF = (I, h) => [I.st.E[0], I.st.E[1], h.z];
    const RB1 = PV.plane([-TLT[0], TLT[1], 1]), RBH = PV.plane([0, -0.32, 1]);
    const primVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { if (pass === 'solidBack') sky(ctx, I, h); worlds(ctx, I, h, pass === 'solidFront'); } },
      { kind: 'draw', draw: skyLight },
      { kind: 'draw', draw: firstStar },
      // clouds of it coming loose and drifting in front of the rest
      { local: 1, side: -1, at: PF, shape: { k: 'cyl', even: 1, r: 11, r0: 6.5, h: 11, fy: 0.45 }, rate: 1.8, lo: 1, prewarm: 9, life: [7, 10], orbit: 0.08, tex: 'nebula', size: [2.6, 3.6, 4], alpha: [0, 0.3, 0.22, 0], pick: ['#a0188a', '#1a52c0', '#5a28c0', '#10889a'] },
      { local: 1, at: (I) => { const E = PE(I); return [E[0], E[1], E[2] + 2]; }, shape: { k: 'shell', r: 12, r0: 6 }, rate: 34, prewarm: 2, life: [1, 2.6], tex: 'glint', size: [0, 0.42, 0], sj: [0.5, 1.5], alpha: [0, 1, 0], pick: ['#ffffff', '#ffe0c0', '#d8f0ff', '#ffd0ec'] },
      { at: (I) => { const E = PE(I); return [E[0], E[1], E[2] + 2]; }, shape: { k: 'shell', r: 11, r0: 7 }, burst: { n: 1, every: [0.6, 1.4] }, life: [0.7, 1.1], tex: 'star', size: [0, 1.5, 0.4, 0], alpha: [0, 1, 0.6, 0], pick: ['#ffc8e8', '#b8ecff', '#ffe8b0'] },
      // the worlds' paths, and gold dust along them
      ...WORLD.map((q) => ({ kind: 'band', at: (I) => [PE(I)[0], PE(I)[1], PE(I)[2] - 0.4], axis: () => RB1, r: q.r * 0.985, width: 0.035, glow: 5, color: '#ffd9a0', alpha: 0.32 })),
      { local: 1, at: (I) => [PE(I)[0], PE(I)[1], PE(I)[2] - 0.4], shape: { k: 'ring', r: 11, r0: 5.8, axis: () => RB1 }, rate: 44, prewarm: 4, life: [2.5, 4], spinAxis: RB1[2], orbit: 0.24, tex: 'dust', size: [0.05, 0.09, 0.05], sj: [0.5, 1.7], alpha: [0, 0.9, 0], pick: ['#fff0b0', '#ffc890', '#ffd0f0', '#c8e8ff'] },
      // at every heartbeat a ring of creation thrown out round it
      { kind: 'ring', local: 1, at: PE, axis: () => RBH, fire: (I) => I.st.bnow, life: 2.2, r: [3.8, 13.5], alpha: [0.6, 0.25, 0], width: [0.24, 0.1, 0.03], color: ['#fff0d0', '#ff9ac8', '#6a5aff'] },
      { kind: 'ring', at: (I) => { const E = PE(I); return [E[0], E[1], 0.1]; }, local: 1, ground: 1, fire: (I) => I.st.bnow, life: 2.4, r: [2, 11], alpha: [0.45, 0.2, 0], width: [0.22, 0.08, 0.03], color: ['#fff0d0', '#ff9ac8', '#6a5aff'] },
      { at: PF, shape: { k: 'ring', r: 8.5, r0: 4 }, rate: 16, life: [2.5, 3.8], speed: [1, 2], dir: 'up', attract: { to: PE, k: 7, swirl: 8, kill: RH * 0.95 }, tex: 'streak', stretch: 0.12, maxLen: 2, size: [0.05, 0.08, 0.05], alpha: [0, 1, 0.8, 0], pick: ['#ffc890', '#ff9ad0', '#9ae0ff'] },
      { at: PE, shape: { k: 'shell', r: 16, r0: 15, fz: 0.6 }, rate: 0.5, life: [2.2, 3], speed: [2, 3], dir: 'tan', attract: { to: PE, k: 16, kill: RH * 1.05 }, tex: 'streak', stretch: 0.3, maxLen: 6, size: [0.14, 0.18, 0.08], alpha: [0, 1, 1, 0], color: ['#ffffff', '#b8e4ff'] },
      { local: 1, at: PF, shape: { k: 'cyl', r: 5.8, r0: 4.4, h: 10 }, rate: 1.8, prewarm: 5, life: [5, 7], orbit: 0.2, speed: [0.05, 0.2], tex: 'shard', solid: 1, add: 0, size: [0.2, 0.36, 0.28], sj: [0.6, 1.5], alpha: [0, 1, 1, 0], pick: ['#2a1c50', '#3a2a6a', '#ffcf80'], rot: [0, TAU], spin: [-1.2, 1.2] },
      { kind: 'sigil', ground: 1, at: PF, r: 7.4, spin: 0.05, color: '#ffe0b8', alpha: 0.2, seed: 1 },
    ];
    SIG.primordial = {
      plateZ: 18.4,
      soft: 1,
      view: { k: 0.34, y: -5 },
      vfx: primVfx,
      reach: { rx: 16, up: 31, dn: 11 },
      // the front of the shell hides the light behind it
      occlude(ctx, I) {
        const sh = I.st.sh;
        if (!sh) return;
        ctx.fillStyle = '#000'; ctx.beginPath();
        for (const F of sh) { if (!F.f || F.kind) continue; const q = F.p; for (let k = 0; k < 4; k++) { const x = q[k][0], y = BY(q[k][1], q[k][2]); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); }
        ctx.fill();
      },
      init(I, st) { st.mote = 0; st.still = 0; st.calm = 1; st.open = 1; st.bt = 0; st.beat = 0; st.rip = []; st.ch = 0; st.E = [0, 0, 3]; st.V = []; },
      tint(I) { return { c: [255, 226, 214], k: 0.34, e: 0.05 + 0.06 * I.st.beat }; },
      light(I) { return { r: 13, c: '#ffc0b0', f: 0.75 + 0.2 * I.st.beat }; },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12;
        st.still = mv ? 0 : st.still + dt;
        st.calm += ((st.still > 0.35 ? 1 : 0) - st.calm) * Math.min(1, dt * (mv ? 2.2 : 1.6));
        st.open = 0.2 + 0.56 * K.ease(st.calm);
        const ch = K.chest(h, -0.2, -0.2); st.E = [ch[0], ch[1], Math.max(ch[2], h.z + RV * 0.98)];
        // a heartbeat: lub, dub
        st.bt += dt;
        if (st.bt > 2.6) { st.bt -= 2.6; }
        st.beat = K.pulse(st.bt, 2.6, 0.22) + 0.7 * K.pulse(st.bt - 0.32, 2.6, 0.22);
        st.bnow = st.lastB !== undefined && st.bt < st.lastB;
        if (st.bnow) st.rip.push({ age: 0 });
        st.lastB = st.bt;
        for (const r of st.rip) r.age += dt;
        st.rip = st.rip.filter((r) => r.age < 2.4);
        st.sea = 1.7 + 1.1 * st.calm;
        // walking, the closing shell sheds chips behind you
        if (mv) {
          st.ch += dt * 5 * I.q;
          while (st.ch > 1) { st.ch -= 1; const d = K.dirs(h), sd = Math.random() < 0.5 ? -1 : 1; I.add({ x: st.E[0] + d.rx * sd * 2.2 - d.fx * 1.2, y: st.E[1] + d.ry * sd * 2.2 - d.fy * 1.2, z: st.E[2] + A.rnd(-2.5, 2.5), vx: A.rnd(-0.6, 0.6), vy: A.rnd(-0.4, 0.4), vz: A.rnd(-0.5, 0.5), g: -3, life: A.rnd(1.2, 2), sz: A.rnd(0.12, 0.22), rot: Math.random() * TAU, vr: A.rnd(-4, 4), draw: chipDraw }); }
        }
        st.mote += dt * 8 * I.q;
        while (st.mote > 1) {
          st.mote -= 1;
          const a = Math.random() * TAU, r2 = A.rnd(0.6, Math.max(1.2, st.sea * 0.9));
          I.add({ x: h.x + Math.cos(a) * r2, y: h.y + Math.sin(a) * r2 * 0.8, z: h.z + 0.1, vz: A.rnd(0.6, 1.4), life: A.rnd(2, 3.5), sz: A.rnd(0.07, 0.13), add: 1, hue: Math.random() * 360, draw: moteDraw, upd: moteUpd });
        }
      },
      ground(ctx, I, h) {
        const t = I.t, st = I.st, R = st.sea || 1.7;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // the first sea: a pool of the same sky under you
        ctx.save(); ctx.rotate(t * 0.05); ctx.globalAlpha = 0.85; ctx.drawImage(SKY(0), -R * 1.7, -R * 1.7, R * 3.4, R * 3.4); ctx.restore();
        K.add(ctx); K.glow(ctx, '#ffb080', 0, 0, R * 1.3, 0.22 + 0.2 * st.beat);
        ctx.globalAlpha = 1;
        for (const rp of st.rip) {
          const k = rp.age / 2.4, r = 0.6 + k * (R + 1.6);
          ctx.strokeStyle = A.rgb('#ffffff', (1 - k) * 0.6); ctx.lineWidth = 0.14 * (1 - k) + 0.03;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        }
        ctx.restore();
      },
      back(ctx, I, h) { drawShell(ctx, I, h, false); inner(ctx, I, h, false); },
      front(ctx, I, h) { inner(ctx, I, h, true); drawShell(ctx, I, h, true); },
    };
    function moteUpd(p, dt) { p.z += p.vz * dt; p.x += Math.sin(p.age * 2 + p.sw) * 0.3 * dt; p.hue += dt * 60; }
    const MOTE_C = []; for (let i = 0; i < 12; i++) MOTE_C.push(['#ffd08a', '#ff8ab8', '#8ad8ff', '#b48aff'][i % 4]);
    function moteDraw(ctx, p, bx, by, a) { K.glow(ctx, MOTE_C[Math.floor(((p.hue % 360) + 360) % 360 / 30) % 12], bx, by, p.sz * 4, a * 0.8); }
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
  // EMPYREAN — the great window of the highest heaven stands behind you: a pointed arch of carved
  // marble, a rose of coloured glass over five tall lights, sun behind all of it. Its colours fall
  // through the air in shafts and lie in pools on a floor of real cloud. Two rows of marble columns
  // walk out from it to either side of you with fire burning on their heads. It is a place, so it
  // keeps its face to you whichever way you turn; the light on you does the turning.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V;
    // the window's own measures, in world units on the screen: half width, height, and the rose
    const WW = 5.5, WH = 13.6, WY = -3.3, RCY = 8.7, RR = 3.55, PX = 58;
    const JEWEL = ['#e8203a', '#ffb81c', '#1c5cff', '#12b886', '#ff7a1c', '#8a3cff', '#18b4e8', '#ff3c8c'];
    const TW = Math.round((WW * 2 + 1.4) * PX), TH = Math.round((WH + 1) * PX);
    // window space: x across from the middle, y up from the foot; to the picture's pixels
    const wx = (x) => TW / 2 + x * PX, wy = (y) => TH - 0.4 * PX - y * PX;
    // a pointed arch, w wide each side of cx, standing from y0, springing at y1
    function ogive(g, cx, w, y0, y1, lift) {
      g.moveTo(wx(cx - w), wy(y0)); g.lineTo(wx(cx - w), wy(y1));
      g.bezierCurveTo(wx(cx - w), wy(y1 + lift * 0.55), wx(cx - w * 0.42), wy(y1 + lift * 0.9), wx(cx), wy(y1 + lift));
      g.bezierCurveTo(wx(cx + w * 0.42), wy(y1 + lift * 0.9), wx(cx + w), wy(y1 + lift * 0.55), wx(cx + w), wy(y1));
      g.lineTo(wx(cx + w), wy(y0)); g.closePath();
    }
    const FR = [WW, 0, 6.9, 6.5], IN = [WW - 0.75, 0.55, 6.9, 5.55];
    // marble, painted once: warm white, soft grey clouding, thin gold veins
    const marble = () => F.tex('marble', 256, 256, (u, v) => {
      const w = F.fbm(u * 4, v * 4, 1, 3) * 2.4, c = F.fbm(u * 5 + w, v * 3 + w, 4, 4), r = Math.pow(F.ridge(u * 3 + w * 0.8, v * 2.2 - w * 0.6, 7, 3), 5);
      const g = 0.86 + 0.2 * (c - 0.5), k = Math.min(1, r * 1.7);
      return [255 * g * (1 - k * 0.12), 250 * g * (1 - k * 0.28), 238 * g * (1 - k * 0.52), 1];
    });
    // every pane of glass, as [path, colour]: the rose (an eye, eight petals, sixteen lancets,
    // sixteen roundels), five tall lights under it, and the small pieces between
    function panes(g) {
      const out = [], P = (c, f) => { const q = new Path2D(); f(q); out.push([q, c]); };
      const cx = wx(0), cy = wy(RCY), U = RR * PX, pt = (r, a) => [cx + Math.sin(a) * r * U, cy - Math.cos(a) * r * U];
      P('#ffd24a', (q) => q.arc(cx, cy, U * 0.13, 0, TAU));
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU, h = TAU / 16;
        P(i % 2 ? '#e8203a' : '#1c5cff', (q) => { const [x0, y0] = pt(0.17, a), [x1, y1] = pt(0.36, a - h * 0.82), [x2, y2] = pt(0.5, a), [x3, y3] = pt(0.36, a + h * 0.82); q.moveTo(x0, y0); q.quadraticCurveTo(...pt(0.24, a - h * 0.95), x1, y1); q.quadraticCurveTo(...pt(0.46, a - h * 0.7), x2, y2); q.quadraticCurveTo(...pt(0.46, a + h * 0.7), x3, y3); q.quadraticCurveTo(...pt(0.24, a + h * 0.95), x0, y0); });
        P('#ffb81c', (q) => { const b = a + h, [x, y] = pt(0.435, b); q.arc(x, y, U * 0.052, 0, TAU); });
      }
      for (let i = 0; i < 16; i++) {
        const a = ((i + 0.5) / 16) * TAU, h = TAU / 32 * 0.86, c = ['#1c5cff', '#8a3cff', '#e8203a', '#ff7a1c'][i % 4];
        // each tall light of the rose in three pieces, so no big flat colour
        const arc3 = (r0, r1, cc, tip) => P(cc, (q) => { const [ax, ay] = pt(r0, a - h), [bx, by] = pt(r1, a - h), [dx, dy] = pt(r1, a + h), [ex, ey] = pt(r0, a + h); q.moveTo(ax, ay); q.lineTo(bx, by); if (tip) q.quadraticCurveTo(...pt(r1 + 0.1, a - h * 0.55), ...pt(r1 + 0.115, a)), q.quadraticCurveTo(...pt(r1 + 0.1, a + h * 0.55), dx, dy); else q.lineTo(dx, dy); q.lineTo(ex, ey); q.closePath(); });
        arc3(0.535, 0.6, '#ffb81c'); arc3(0.615, 0.72, c, 1);
        P(i % 2 ? '#18b4e8' : '#ff3c8c', (q) => { const b = (i / 16) * TAU, [x, y] = pt(0.905, b); q.arc(x, y, U * 0.072, 0, TAU); });
        P('#ffd24a', (q) => { const [x0, y0] = pt(0.86, a), [x1, y1] = pt(0.915, a - h * 0.42), [x2, y2] = pt(0.965, a), [x3, y3] = pt(0.915, a + h * 0.42); q.moveTo(x0, y0); q.lineTo(x1, y1); q.lineTo(x2, y2); q.lineTo(x3, y3); q.closePath(); });
      }
      // the five tall lights: each a stack of diamonds and borders under its own pointed head
      for (let k = -2; k <= 2; k++) {
        const c0 = k * 1.84, w = 0.72, top = k ? (Math.abs(k) === 1 ? 4.35 : 4.7) : 3.95, base = [['#1c5cff', '#18b4e8'], ['#e8203a', '#ff7a1c'], ['#ffb81c', '#ff7a1c'], ['#e8203a', '#ff3c8c'], ['#8a3cff', '#1c5cff']][k + 2];
        const clipP = new Path2D(); { const gg = { moveTo: (x, y) => clipP.moveTo(x, y), lineTo: (x, y) => clipP.lineTo(x, y), bezierCurveTo: (...q) => clipP.bezierCurveTo(...q), closePath: () => clipP.closePath() }; ogive(gg, c0, w, 0.95, top - 0.7, 1.1); }
        out.push([clipP, base[0], 1]);
        for (let j = 0; j < 7; j++) { const y = 1.35 + j * 0.56; if (y > top - 0.35) break; P(j % 2 ? '#ffd24a' : base[1], (q) => { q.moveTo(wx(c0), wy(y + 0.27)); q.lineTo(wx(c0 + 0.36), wy(y)); q.lineTo(wx(c0), wy(y - 0.27)); q.lineTo(wx(c0 - 0.36), wy(y)); q.closePath(); }); }
      }
      // the spandrels between the rose and the arch
      for (const sd of [-1, 1]) {
        P('#12b886', (q) => { const [x, y] = [wx(sd * 3.75), wy(5.35)]; q.moveTo(x, y - PX * 0.55); q.lineTo(x + PX * 0.42, y); q.lineTo(x, y + PX * 0.55); q.lineTo(x - PX * 0.42, y); q.closePath(); });
        P('#ffb81c', (q) => q.arc(wx(sd * 4.25), wy(6.35), PX * 0.2, 0, TAU));
        P('#8a3cff', (q) => q.arc(wx(sd * 0.75), wy(12.05 - 0.55), PX * 0.2, 0, TAU));
      }
      P('#18b4e8', (q) => { const x = wx(0), y = wy(12.55 - 0.35); q.moveTo(x, y - PX * 0.42); q.lineTo(x + PX * 0.26, y); q.lineTo(x, y + PX * 0.36); q.lineTo(x - PX * 0.26, y); q.closePath(); });
      return out;
    }
    // the glass on its own (light), in three sets so they can glimmer in turn, and the stone round it
    const glass = (set) => F.canvas('emglass' + set, TW, TH, (g) => {
      const L = panes(g), rr = K.rng(5);
      L.forEach(([q, c, big], i) => {
        const a = rr(), b = rr();
        if (set >= 0 && i % 3 !== set) return;
        g.save(); g.clip(q);
        // old glass: never one flat colour, brighter to the heart, streaked and seeded
        g.fillStyle = c; g.fillRect(0, 0, TW, TH);
        const mx = wx(0), my = wy(RCY), lg = g.createRadialGradient(mx, my, 0, mx, my, PX * 8);
        lg.addColorStop(0, 'rgba(255,250,225,0.4)'); lg.addColorStop(0.3, 'rgba(255,240,200,0.06)'); lg.addColorStop(1, 'rgba(20,0,50,0.42)'); g.fillStyle = lg; g.fillRect(0, 0, TW, TH);
        g.globalAlpha = 0.5; g.globalCompositeOperation = 'overlay'; g.drawImage(streaks(), a * -120, b * -120, TW + 240, TH + 240);
        g.restore();
        if (big) { g.save(); g.clip(q); g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 5; g.stroke(q); g.restore(); }
      });
    });
    const streaks = () => F.tex('emstreak', 256, 256, (u, v) => { const n = F.fbm(u * 5, v * 14, 2, 4), m = F.noise(u * 40, v * 40, 5); const k = Math.max(0, Math.min(255, (n - 0.5) * 520 + 128 + (m > 0.86 ? 60 : 0))); return [k, k, k, 1]; });
    const stone = () => F.canvas('emstone', TW, TH, (g) => {
      const M = g.createPattern(marble(), 'repeat');
      // the whole arch in marble, lit from the upper left, then its openings cut through it
      g.beginPath(); ogive(g, 0, ...FR); g.fillStyle = M; g.fill();
      const lg = g.createLinearGradient(wx(-WW), 0, wx(WW), 0); lg.addColorStop(0, 'rgba(255,248,226,0.35)'); lg.addColorStop(0.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(110,80,60,0.38)'); g.fillStyle = lg; g.fill();
      // mouldings: a deep groove with a gold line inside it, twice
      for (const [d, w, c] of [[0.2, 0.05, '#8d7350'], [0.27, 0.07, '#e8bb52'], [0.33, 0.03, '#fff0bd'], [0.62, 0.07, '#7a6248'], [0.68, 0.05, '#ffe6a4']]) { g.beginPath(); ogive(g, 0, WW - d, 0, 6.9, 6.5 - d * 1.25); g.strokeStyle = c; g.lineWidth = w * PX; g.stroke(); }
      // carved studs up the arch
      for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { const x = wx(sd * (WW - 0.47)), y = wy(0.6 + i * 0.78); const sg = g.createRadialGradient(x - 2, y - 3, 1, x, y, 8); sg.addColorStop(0, '#fff6d4'); sg.addColorStop(0.5, '#e0ae48'); sg.addColorStop(1, '#6e4a18'); g.fillStyle = sg; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); }
      // the dark of the tracery behind the glass
      g.save(); g.beginPath(); ogive(g, 0, ...IN); g.clip();
      // night-blue star glass fills the gaps between the big pieces
      { const cxx = wx(0), cyy = wy(RCY), ng = g.createRadialGradient(cxx, cyy, PX * 2, cxx, cyy, PX * 8.5); ng.addColorStop(0, '#3c56d8'); ng.addColorStop(0.55, '#1f2f96'); ng.addColorStop(1, '#1a1250'); g.fillStyle = ng; g.fillRect(0, 0, TW, TH);
        g.strokeStyle = 'rgba(14,8,34,0.75)'; g.lineWidth = 2; g.beginPath(); for (let k = -30; k < 60; k++) { g.moveTo(k * 30, 0); g.lineTo(k * 30 + TH * 0.6, TH); g.moveTo(k * 30, 0); g.lineTo(k * 30 - TH * 0.6, TH); } g.stroke();
        const rr = K.rng(8); for (let k = 0; k < 170; k++) { const x = rr() * TW, y = rr() * TH, r = 1.2 + rr() * 3.4; g.fillStyle = rr() < 0.7 ? '#ffe08a' : '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = i % 2 ? r * 0.34 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); } }
      const cx = wx(0), cy = wy(RCY), U = RR * PX, ring = (r, w, hi) => { g.beginPath(); g.arc(cx, cy, r * U, 0, TAU); g.lineWidth = w * PX; g.strokeStyle = '#6b5a4a'; g.stroke(); g.lineWidth = w * PX * 0.72; g.strokeStyle = M; g.stroke(); g.beginPath(); g.arc(cx - 1, cy - 1.5, r * U, 0, TAU); g.lineWidth = w * PX * 0.18; g.strokeStyle = hi || '#fff8e6'; g.stroke(); };
      // stone bars: the mullions, the sill, the rose's rings and spokes
      const bar = (x, y0, y1, w) => { const bg = g.createLinearGradient(wx(x) - w * PX / 2, 0, wx(x) + w * PX / 2, 0); bg.addColorStop(0, '#b9a78c'); bg.addColorStop(0.35, '#fffaf0'); bg.addColorStop(1, '#8b7760'); g.fillStyle = bg; g.fillRect(wx(x) - w * PX / 2, wy(y1), w * PX, (y1 - y0) * PX); };
      for (const x of [-2.76, -0.92, 0.92, 2.76]) bar(x, 0.5, 5.2, 0.24);
      g.fillStyle = M; g.fillRect(wx(-WW), wy(0.86), WW * 2 * PX, 0.4 * PX); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(wx(-WW), wy(0.86), WW * 2 * PX, 3);
      g.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, dx = Math.sin(a), dy = -Math.cos(a); for (const [w, c] of [[0.17, '#6b5a4a'], [0.12, '#f3e8d2']]) { g.beginPath(); g.moveTo(cx + dx * U * 0.52, cy + dy * U * 0.52); g.lineTo(cx + dx * U * 0.8, cy + dy * U * 0.8); g.lineWidth = w * PX; g.strokeStyle = c; g.stroke(); } }
      ring(0.52, 0.16); ring(0.155, 0.1, '#ffe6a4'); ring(1.02, 0.34); ring(0.835, 0.13);
      g.restore();
      // the glass, and lead round every piece
      g.drawImage(glass(-1), 0, 0);
      g.lineJoin = 'round'; for (const [q] of panes(g)) { g.strokeStyle = '#1d1420'; g.lineWidth = 3.4; g.stroke(q); g.strokeStyle = 'rgba(255,230,180,0.3)'; g.lineWidth = 1; g.stroke(q); }
      // the finial on the point of the arch: a small gold sun
      const fx = wx(0), fy = wy(13.45) + 2, sg = g.createRadialGradient(fx - 3, fy - 4, 1, fx, fy, 0.34 * PX); sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.5, '#ffd468'); sg.addColorStop(1, '#9a6a1c');
      g.fillStyle = sg; g.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, r = (i % 2 ? 0.2 : 0.4) * PX; g.lineTo(fx + Math.cos(a) * r, fy + Math.sin(a) * r); } g.closePath(); g.fill(); g.beginPath(); g.arc(fx, fy, 0.2 * PX, 0, TAU); g.fill();
    });
    // the arch's thickness: its shape in shadowed stone, laid behind it a little further back each time
    const side = () => F.canvas('emside', TW, TH, (g) => { g.beginPath(); ogive(g, 0, ...FR); g.fillStyle = g.createPattern(marble(), 'repeat'); g.fill(); g.fillStyle = 'rgba(92,66,58,0.52)'; g.fill(); });
    const DEEP = Math.round(0.72 * PX), arch = () => F.canvas('emarch', TW, TH + DEEP, (g) => { for (let i = 4; i >= 1; i--) g.drawImage(side(), 0, DEEP - i * 0.16 * PX); g.drawImage(stone(), 0, DEEP); });
    // a column, fluted, gold at its foot and head
    const CW = 1.9, CH = 6.2, column = () => F.canvas('emcol', Math.round(CW * PX), Math.round(CH * PX), (g, w, h) => {
      const u = PX, m = w / 2, M = g.createPattern(marble(), 'repeat'), sw = 0.5 * u, shade = (x0, x1, a) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, `rgba(120,96,84,${a})`); q.addColorStop(0.28, 'rgba(255,252,240,0.35)'); q.addColorStop(0.55, 'rgba(255,255,255,0)'); q.addColorStop(1, `rgba(74,52,58,${a + 0.12})`); return q; };
      const gold = (x0, x1) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, '#7e5418'); q.addColorStop(0.3, '#fff0b4'); q.addColorStop(0.55, '#eab548'); q.addColorStop(1, '#6a430f'); return q; };
      const drum = (y0, y1, r, f) => { const ry = r * 0.42; g.fillStyle = f; g.beginPath(); g.moveTo(m - r, y0); g.lineTo(m - r, y1); g.ellipse(m, y1, r, ry, 0, Math.PI, 0, true); g.lineTo(m + r, y0); g.closePath(); g.fill(); };
      const lid = (y, r, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(m, y, r, r * 0.42, 0, 0, TAU); g.fill(); };
      const foot = h - 0.4 * u, head = 0.9 * u;
      for (const [y0, y1, r] of [[foot - 0.26 * u, foot, 0.86 * u], [foot - 0.5 * u, foot - 0.3 * u, 0.7 * u]]) { drum(y0, y1, r, M); drum(y0, y1, r, shade(m - r, m + r, 0.5)); lid(y0, r, '#fff6e2'); }
      drum(foot - 0.64 * u, foot - 0.5 * u, 0.6 * u, gold(m - 0.6 * u, m + 0.6 * u)); lid(foot - 0.64 * u, 0.6 * u, '#ffe9a8');
      drum(head, foot - 0.62 * u, sw, M); drum(head, foot - 0.62 * u, sw, shade(m - sw, m + sw, 0.62));
      for (let i = -3; i <= 3; i++) { const x = m + Math.sin(i * 0.42) * sw * 0.96, a = Math.cos(i * 0.42), dy = a * sw * 0.42; g.strokeStyle = 'rgba(92,70,66,0.4)'; g.lineWidth = 3.2 * a + 0.6; g.beginPath(); g.moveTo(x, head + dy); g.lineTo(x, foot - 0.66 * u + dy); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 2.4 * a + 0.5, head + dy); g.lineTo(x + 2.4 * a + 0.5, foot - 0.66 * u + dy); g.stroke(); }
      // the head: a gold ring, a flared bell with leaves, a wide top
      drum(head - 0.02 * u, head + 0.16 * u, 0.57 * u, gold(m - 0.57 * u, m + 0.57 * u));
      g.fillStyle = M; g.beginPath(); g.moveTo(m - 0.52 * u, head); g.quadraticCurveTo(m - 0.56 * u, 0.6 * u, m - 0.84 * u, 0.5 * u); g.lineTo(m + 0.84 * u, 0.5 * u); g.quadraticCurveTo(m + 0.56 * u, 0.6 * u, m + 0.52 * u, head); g.ellipse(m, head, 0.52 * u, 0.2 * u, 0, 0, Math.PI); g.closePath(); g.fill(); g.fillStyle = shade(m - 0.84 * u, m + 0.84 * u, 0.5); g.fill();
      for (let i = -2; i <= 2; i++) { const x = m + i * 0.27 * u; g.fillStyle = i % 2 ? '#f2c860' : '#d99f34'; g.beginPath(); g.moveTo(x - 0.1 * u, head + 0.14 * u); g.quadraticCurveTo(x - 0.16 * u, 0.7 * u, x + i * 0.05 * u, 0.56 * u); g.quadraticCurveTo(x + 0.16 * u, 0.7 * u, x + 0.1 * u, head + 0.14 * u); g.closePath(); g.fill(); g.strokeStyle = '#8a5c18'; g.lineWidth = 1; g.stroke(); }
      drum(0.38 * u, 0.52 * u, 0.88 * u, M); drum(0.38 * u, 0.52 * u, 0.88 * u, shade(m - 0.88 * u, m + 0.88 * u, 0.5)); lid(0.38 * u, 0.88 * u, '#fffaf0'); lid(0.38 * u, 0.62 * u, '#e9bd58'); lid(0.4 * u, 0.5 * u, '#7a4a14');
    });
    // cloud, painted once: heaped balls of vapour, lit warm from the window and cool underneath
    const cloud = (n) => F.tex('emcloud' + n, 192, 120, (() => {
      const rr = K.rng(40 + n * 13), B = []; for (let i = 0; i < 17; i++) { const u = rr() * 2 - 1, r = 0.17 + rr() * 0.2 * (1.15 - Math.abs(u)); B.push([0.5 + u * 0.33, 0.7 - r * 0.45 - (1 - Math.abs(u)) * rr() * 0.26, r]); }
      return (u, v) => {
        let h = 0, best = null; const y = v * 0.625, nz = (F.fbm(u * 7 + n * 5, v * 4.5, 2, 3) - 0.5) * 0.12;
        for (const b of B) { const dx = u - b[0], dy = y - b[1] * 0.625, r = b[2] * 0.62 + nz * 0.7, d = dx * dx + dy * dy; if (d < r * r) { const q = Math.sqrt(r * r - d) + (0.625 - Math.abs(b[1])) * 0.02; if (q > h) { h = q; best = [dx / r, dy / r, q / r]; } } }
        if (!best) return null;
        const l = Math.max(0, Math.min(1, 0.6 - best[1] * 0.42 - best[0] * 0.14 + nz * 1.6)), al = Math.min(1, best[2] * 2.6) * (v > 0.8 ? Math.max(0, 1 - (v - 0.8) / 0.18) : 1);
        return [150 + 105 * l, 156 + 95 * l, 204 + 38 * l, al];
      };
    })());
    const DRIFT = []; { const rr = K.rng(19); for (let i = 0; i < 26; i++) { const ring = i % 2; DRIFT.push({ a: (i / 26) * TAU + rr() * 0.16, r: (ring ? 6.1 : 4.3) + rr() * 1.1, s: (ring ? 1.75 : 1.25) + rr() * 0.6, n: i % 4, ph: rr() * TAU, w: 0.03 + rr() * 0.02 }); } }
    const COLS = [[-6.9, -2.5], [6.9, -2.5], [-8.1, 0.9], [8.1, 0.9]];
    const ON = (I, h) => [h.x, h.y, h.z], SC = (y) => y / C; // a height on the screen, as a height in the world
    // where a pane's light starts, and where on the floor it lands
    const BEAMS = [[-2.4, 9.6, -4.6, 1.9, '#4a7cff'], [-1.3, 11.1, -2.9, 0.4, '#a060ff'], [0.2, 11.4, -0.6, 2.7, '#ffd24a'], [1.5, 10.9, 2.2, 0.6, '#ff4a5e'], [2.5, 9.4, 4.6, 1.7, '#3cc8f0'], [-0.6, 7.6, -1.6, 3.6, '#ff8a3c'], [1.0, 7.5, 2.9, 3.4, '#ff5a9a']];
    const shaft = (c) => { const q = A.hex(c), m = q.map((v) => v + (255 - v) * 0.25); return F.tex('emshaft' + c, 48, 128, (u, v) => { const x = Math.abs(u * 2 - 1), e = Math.pow(Math.max(0, 1 - x), 1.5) * (0.72 + 0.28 * Math.sin(u * 23 + 1)); return [m[0], m[1], m[2], e * Math.min(1, v * 7) * Math.pow(1 - v, 0.85)]; }); };
    function beams(ctx, I, h, front) {
      const t = I.t, bx = h.x, by = BY(h.y + WY, h.z), fl = I.st.fl || 0;
      K.add(ctx);
      BEAMS.forEach(([x0, y0, x1, y1, c], i) => {
        if ((i >= 5) !== front) return;
        const ax = bx + x0, ay = by - y0, zx = h.x + x1, zy = BY(h.y + y1, h.z), dx = zx - ax, dy = zy - ay, L = Math.hypot(dx, dy), w = 1.35 + (i % 3) * 0.3, br = 0.5 + 0.5 * Math.sin(t * 0.5 + i * 2.1);
        ctx.save(); ctx.translate(ax, ay); ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2); ctx.globalAlpha = Math.min(1, (front ? 0.5 : 0.85) + 0.15 * br + 0.2 * fl); ctx.drawImage(shaft(c), -w, 0, w * 2, L * 1.06); ctx.restore();
      });
      K.norm(ctx);
    }
    const flame = (x, y) => (I, h) => [h.x + x, h.y + y, h.z + SC(CH - 0.75) + 0.35 + Math.sin(I.t * 0.7 + x) * 0.12];
    const emVfx = () => [
      { kind: 'draw', draw: (ctx, I, h, pass) => beams(ctx, I, h, pass === 'front') },
      // fire on the heads of the columns
      ...COLS.map(([x, y]) => ({ side: -1, local: 1, at: flame(x, y), shape: { k: 'disk', r: 0.26 }, rate: 13, prewarm: 1, life: [0.55, 0.95], speed: [1.5, 2.6], dir: 'up', spread: 0.12, tex: 'flame', size: [0.42, 0.5, 0.12], sj: [0.7, 1.2], alpha: [0, 0.85, 0], color: ['#fff6cc', '#ffc850', '#ff8a2a'] })),
      ...COLS.map(([x, y]) => ({ kind: 'glow', side: -1, at: flame(x, y), r: 1.9, color: '#ffc460', alpha: 0.4, pulse: [0.07, 6 + x * 0.2] })),
      // gold leaf and dust hanging in the shafts, feathers coming down through them
      { local: 1, at: ON, shape: { k: 'cyl', r: 4.8, h: 13 }, rate: 22, prewarm: 3, life: [2.5, 4], speed: [0.1, 0.35], dir: 'down', spread: 0.8, tex: 'dust', size: [0.05, 0.08, 0.05], sj: [0.6, 1.6], alpha: [0, 1, 0], pick: ['#fff0b0', '#ffd878', '#ffffff', '#ffc0d0', '#c0e0ff'] },
      { local: 1, at: ON, shape: { k: 'cyl', r: 4.6, h: 9 }, rate: 6, life: [0.5, 1], tex: 'glint', size: [0, 0.34, 0], alpha: [0, 1, 0], pick: ['#fff4cc', '#ffe08a'] },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 15], shape: { k: 'cyl', r: 5, h: 3 }, rate: 2.4, prewarm: 4, life: [6, 8], speed: [1.3, 1.9], dir: 'down', spread: 0.4, tex: 'feather', size: 0.36, sj: [0.7, 1.3], alpha: [0, 1, 1, 0], pick: ['#ffffff', '#fff4dc', '#ffe8b8'], rot: [0, TAU], spin: [-1.3, 1.3] },
      { solid: 1, kind: 'draw', draw: (ctx, I, h, pass) => clouds(ctx, I, h, pass === 'solidFront') },
    ];
    function clouds(ctx, I, h, front) {
      const t = I.t, up = K.ease(I.st.calm);
      for (const q of DRIFT) {
        const a = q.a + t * q.w, y = Math.sin(a) * q.r * 0.72 + 0.3;
        if ((y >= 0.2) !== front) continue;
        const x = h.x + Math.cos(a) * q.r * 1.12, by = BY(h.y + y, h.z + 0.25 + Math.sin(t * 0.5 + q.ph) * 0.14), s = q.s * (0.9 + 0.1 * Math.sin(t * 0.35 + q.ph)) * (0.7 + 0.3 * up);
        ctx.globalAlpha = 0.96; ctx.drawImage(cloud(q.n), x - s * 1.3, by - s * 1.1, s * 2.6, s * 1.62);
      }
      ctx.globalAlpha = 1;
    }
    SIG.empyrean = {
      vfx: emVfx,
      soft: 1,
      reach: { rx: 16, up: 31, dn: 9 },
      plateZ: 28.4,
      view: { k: 0.36, y: -8 },
      init(I, st) { st.calm = 0; st.still = 0; st.toll = 2.5; st.rings = []; st.fl = 0; },
      tint() { return { c: [255, 246, 226], k: 0.42, e: 0.06 }; },
      light() { return { r: 15, c: '#ffe2a8', f: 0.9 }; },
      update(I, dt, h) {
        const st = I.st;
        st.calm = Math.min(1, st.calm + dt * 1.1);
        // the bell: a ring of gold across the cloud, and the whole window flares
        st.toll -= dt; st.fl = Math.max(0, st.fl - dt * 0.8);
        if (st.toll <= 0) { st.toll = 7.5; st.rings.push({ age: 0 }); st.fl = 1; }
        for (const r of st.rings) r.age += dt;
        st.rings = st.rings.filter((r) => r.age < 2.2);
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, up = K.ease(st.calm);
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // a floor of haze, and the window lying on it in colour
        ctx.save(); ctx.scale(1.25, 1); K.glow(ctx, '#eef0ff', 0, 0, 7.6, 0.75); K.glow(ctx, '#fffaf0', 0, 0.4, 5.6, 0.6); ctx.restore();
        ctx.save(); ctx.translate(0, 1.1); ctx.globalAlpha = (0.62 + 0.1 * Math.sin(t * 0.6) + 0.2 * st.fl) * up;
        const sx = RR * PX, k = 4.6 / RR; ctx.drawImage(glass(-1), wx(0) - sx, wy(RCY) - sx, sx * 2, sx * 2, -4.6 * 1.12, -3.9, 4.6 * 2.24, 4.6 * 1.72); void k;
        ctx.restore(); ctx.globalAlpha = 1;
        K.add(ctx);
        for (const r of st.rings) {
          const q = r.age / 2.2, rr = 1 + K.ease(q) * 15;
          ctx.strokeStyle = A.rgb('#ffd890', (1 - q) * 0.5); ctx.lineWidth = 0.4 * (1 - q) + 0.05; ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke();
          ctx.strokeStyle = A.rgb('#ffffff', (1 - q) * 0.7); ctx.lineWidth = 0.07; ctx.beginPath(); ctx.arc(0, 0, rr - 0.3, 0, TAU); ctx.stroke();
        }
        K.norm(ctx); ctx.restore();
      },
      // the window and the columns: matter, so drawn outside the bloom
      solidBack(ctx, I, h) {
        const st = I.st, up = K.ease(st.calm), t = I.t, bx = h.x, by = BY(h.y + WY, h.z) + (1 - up) * 3 + Math.sin(t * 0.45) * 0.08, w = TW / PX, hh = TH / PX;
        ctx.globalAlpha = up;
        // sun behind it all
        K.add(ctx); K.glow(ctx, '#ffdf9a', bx, by - RCY, 10.5, 0.5 * up + 0.2 * st.fl); K.norm(ctx); ctx.globalAlpha = up;
        ctx.drawImage(arch(), bx - w / 2, by - hh + 0.4 - DEEP / PX, w, hh + DEEP / PX);
        ctx.globalAlpha = 1;
        COLS.forEach(([x, y], i) => { const u = K.ease(cl(st.calm * 1.6 - i * 0.12)), yy = BY(h.y + y, h.z) + 0.45 + (1 - u) * 2.5 + Math.sin(t * 0.5 + i) * 0.06; if (u < 0.02) return; ctx.globalAlpha = u; ctx.drawImage(column(), h.x + x - CW / 2, yy - CH, CW, CH); });
        ctx.globalAlpha = 1;
      },
      back() {},
      front() {},
      post(ctx, I, h) {
        // light coming through the glass: each third of the panes brightens in turn, all of them at the bell
        const st = I.st, up = K.ease(st.calm), t = I.t, bx = h.x, by = BY(h.y + WY, h.z) + (1 - up) * 3 + Math.sin(t * 0.45) * 0.08, w = TW / PX, hh = TH / PX;
        ctx.save();
        // (you, and your title, stand in front of it)
        if (h.faces && h.faces.length) { ctx.beginPath(); ctx.rect(bx - 12, by - 20, 24, 40); for (const f of h.faces) { const p = f.pts; ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); } ctx.clip('evenodd'); }
        K.add(ctx);
        for (let i = 0; i < 3; i++) { ctx.globalAlpha = up * (0.16 + 0.3 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.9 + i * 2.09), 2) + 0.3 * st.fl); ctx.drawImage(glass(i), bx - w / 2, by - hh + 0.4, w, hh); }
        ctx.globalAlpha = 1; K.glow(ctx, '#fff2cc', bx, by - RCY, 2.1, 0.4 + 0.3 * st.fl);
        K.norm(ctx); ctx.restore();
      },
    };
  }
})();
