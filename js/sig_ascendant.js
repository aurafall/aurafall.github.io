'use strict';
/* Aurafall — hand-built signatures for the Ascendant auras:
   Genesis, Nullborn, Astral Throne and Paradise Lost. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const lerp = A.lerp;
  const facesPath = (ctx, faces) => {
    ctx.beginPath();
    for (const f of faces) { const p = f.pts; ctx.moveTo(p[0], p[1]); for (let q = 2; q < p.length; q += 2) ctx.lineTo(p[q], p[q + 1]); ctx.closePath(); }
  };

  // =====================================================================
  // GENESIS — the first tree. It stands over you, older than the ground, its trunk running with
  // gold, its crown in leaf and flower at once; and the fruit that hangs in it is worlds, each with
  // its own weather. Its petals never stop falling. The earth round your feet has come up in
  // flowers. Every so often you lift your arms, the light answers, and one more world ripens.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V, TY = -1.9, GK = 0.63; // GK: the size of the whole tree
    V.def('gpetal', (g, c, v, N) => { const m = N / 2; g.save(); g.translate(m, m); g.rotate(v * 0.7); const q = g.createLinearGradient(-m, 0, m, 0); q.addColorStop(0, V.rgba(c, 1)); q.addColorStop(1, V.rgba(V.hot(c, 0.75), 1)); g.fillStyle = q; g.beginPath(); g.moveTo(-m * 0.8, 0); g.bezierCurveTo(-m * 0.2, -m * 0.8, m * 0.8, -m * 0.6, m * 0.7, 0); g.bezierCurveTo(m * 0.8, m * 0.5, -m * 0.2, m * 0.6, -m * 0.8, 0); g.fill(); g.restore(); }, { vars: 3 });
    // ---- a bough's worth of leaves, painted from the shadow up into the sun. k: 0 deep, 1 lit, 2 in full flower
    const flower = (g, x, y, r, c, rot) => { g.save(); g.translate(x, y); g.rotate(rot); for (let k = 0; k < 5; k++) { g.rotate(TAU / 5); g.fillStyle = 'rgba(120,40,70,0.35)'; g.beginPath(); g.ellipse(r * 0.62, 0.6, r * 0.56, r * 0.42, 0, 0, TAU); g.fill(); const q = g.createRadialGradient(0, 0, 0, 0, 0, r * 1.2); q.addColorStop(0, c[1]); q.addColorStop(1, c[0]); g.fillStyle = q; g.beginPath(); g.ellipse(r * 0.6, 0, r * 0.54, r * 0.4, 0, 0, TAU); g.fill(); } g.fillStyle = '#ffd040'; g.beginPath(); g.arc(0, 0, r * 0.26, 0, TAU); g.fill(); g.restore(); };
    const FLC = [['#fff4fa', '#ff9cc8'], ['#ffffff', '#ffd8a0'], ['#ffd0e6', '#ff6aa8']];
    const BOUGH = (k, n) => F.canvas('gnb' + k + n, 170, 170, (g) => {
      const r = K.rng(100 + k * 17 + n * 5), PAL = [['#123c26', '#1f5c2c', '#3a7e30', '#6aa436'], ['#1f5c2c', '#4a9434', '#98c840', '#e8ec6a'], ['#2a6a30', '#6aac38', '#c0dc4e', '#fff08a']][k]; g.lineCap = 'round';
      for (let i = 0; i < 330; i++) { const u = i / 330, a = r() * TAU, d = Math.sqrt(r()) * (74 - u * 26), x = 85 + Math.cos(a) * d - u * 9, y = 88 + Math.sin(a) * d * 0.86 - u * 13, L = 9 + r() * 8, an = Math.atan2(y - 60, x - 85) + (r() - 0.5) * 1.8, ci = Math.min(3, Math.floor(u * 3.2 + r() * 1.1)); g.save(); g.translate(x, y); g.rotate(an); g.fillStyle = 'rgba(8,34,20,0.4)'; g.beginPath(); g.ellipse(1, 2.2, L * 0.62, L * 0.32, 0, 0, TAU); g.fill(); g.fillStyle = PAL[ci]; g.beginPath(); g.moveTo(-L * 0.6, 0); g.quadraticCurveTo(0, -L * 0.42, L * 0.7, 0); g.quadraticCurveTo(0, L * 0.42, -L * 0.6, 0); g.fill(); g.strokeStyle = 'rgba(255,255,210,0.3)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-L * 0.5, 0); g.lineTo(L * 0.6, 0); g.stroke(); g.restore(); }
      for (let i = 0; i < [2, 7, 26][k]; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 56; flower(g, 80 + Math.cos(a) * d, 78 + Math.sin(a) * d * 0.85, 6.5 + r() * 5, FLC[Math.floor(r() * 3)], r() * TAU); }
      g.globalCompositeOperation = 'source-atop'; const q = g.createRadialGradient(60, 46, 8, 84, 84, 88); q.addColorStop(0, 'rgba(255,252,196,0.3)'); q.addColorStop(0.45, 'rgba(255,252,196,0)'); q.addColorStop(0.72, 'rgba(6,46,40,0.22)'); q.addColorStop(1, 'rgba(4,34,36,0.72)'); g.fillStyle = q; g.fillRect(0, 0, 170, 170); g.globalCompositeOperation = 'source-over';
    });
    // ---- the tree: limbs that go back and come forward, and the leaf at the ends of them
    const LIMB = [], LEAF = [], FRUIT = []; { const r = K.rng(42);
      const grow = (p, a, el, len, w, lv) => { const q = [p[0] + Math.cos(a) * Math.cos(el) * len, p[1] + Math.sin(a) * Math.cos(el) * len * 0.75, p[2] + Math.sin(el) * len * 1.25], m = [0, 1, 2].map((k) => (p[k] + q[k]) / 2 + (r() - 0.5) * len * 0.2); LIMB.push({ p, m, q, w0: w, w1: w * 0.6, y: (p[1] + q[1]) / 2 }); if (lv < 3) { const n = lv ? 2 + (r() < 0.45) : 5; for (let i = 0; i < n; i++) grow(q, lv ? a + (i - (n - 1) / 2) * 1.05 + (r() - 0.5) * 0.4 : (i / n) * TAU + 0.35 + (r() - 0.5) * 0.4, lv ? el * 0.72 + (r() - 0.3) * 0.35 : 0.42 + r() * 0.34, len * (lv ? 0.76 : 1.3), w * 0.58, lv + 1); } if (lv >= 2) for (let i = 0; i < (lv === 3 ? 1 : 1); i++) LEAF.push([q[0] + (r() - 0.5), q[1] + (r() - 0.5), q[2] + 0.3 + r() * 0.6]); };
      grow([0.3, 0, 5.6], 1.6, 1.45, 3.1, 0.9, 0);
      { const m = LEAF.reduce((q, p) => q + p[2], 0) / LEAF.length; for (let i = 0; i < 20; i++) { const a = i * 2.4, d = Math.sqrt((i + 0.5) / 20), e = 1 - d * d; LEAF.push([0.3 + Math.cos(a) * d * 4.6, 0.4 + Math.sin(a) * d * 3.2, m + 0.6 + 3.4 * e + (r() - 0.5)]); } }
      const cx = LEAF.reduce((q, p) => q + p[0], 0) / LEAF.length, mz = LEAF.reduce((q, p) => q + p[2], 0) / LEAF.length; LEAF.forEach((p, i) => { p[3] = 2.05 + r() * 0.8; p[4] = i % 3; p[5] = r() * TAU; const lit = (p[2] - mz) * 0.32 - (p[0] - cx) * 0.07 + p[1] * 0.1 + (r() - 0.5) * 0.9; p[6] = lit < -0.45 ? 0 : lit < 0.55 ? 1 : 2; });
      LEAF.sort((a, b) => a[1] * C + a[2] * S * 0.55 - b[1] * C - b[2] * S * 0.55); const X0 = Math.min(...LEAF.map((p) => p[0])), X1 = Math.max(...LEAF.map((p) => p[0])), left = LEAF.filter((p) => p[1] > -1); for (let i = 0; i < 7; i++) { const tx = X0 + 0.6 + ((X1 - X0 - 1.2) * i) / 6, tz = mz + [-1.4, 1.4, -1.8, 2.6, -1.2, 1.8, -1.6][i]; left.sort((a, b) => Math.abs(a[0] - tx) + 0.6 * Math.abs(a[2] - tz) - Math.abs(b[0] - tx) - 0.6 * Math.abs(b[2] - tz)); const p = left.shift(); FRUIT.push([p[0], p[1] + 0.9, p[2] - 1.5 - 0.8 * A.hash(i * 3.1), 0.86 + 0.42 * A.hash(i * 7.3)]); } }
    const TOPZ = Math.max(...LEAF.map((p) => p[2]));
    const WR = [['#123a8a', '#2a86d8', '#4aa860', '#f4f8ff'], ['#5a1a4a', '#c84a7a', '#ffb070', '#fff2d0'], ['#0c4a4a', '#20a898', '#a8f0c0', '#ffffff'], ['#4a2a0c', '#c8862a', '#ffe08a', '#fffbe8'], ['#24185a', '#6a4ad8', '#d08aff', '#ffeaff'], ['#5a1408', '#d8481a', '#ffb040', '#fff0c0'], ['#1a3a1a', '#4a9a3a', '#e0d878', '#ffffff']].map((c) => F.ramp(c.map((q, i) => [i / 3, q])));
    const W3 = (I, p) => { const s = I.st.sw * p[2] * 0.02; return [I.st.O[0] + (p[0] + s) * GK, I.st.O[1] + TY + p[1] * GK, I.st.O[2] + p[2] * GK]; };
    const TRUNK = [[-2.7, 0.9, 0], [-0.75, 0.3, 1.2], [-0.5, 0, 3.2], [-0.42, 0, 6]], TRUNK2 = [[2.9, 0.7, 0], [1.2, 0.3, 1.2], [1.0, 0, 3.2], [0.95, 0, 6]];
    function bark(ctx, I) {
      // roots, trunk, limbs: dark edge, warm wood, gold where the light runs
      const X = (p) => { const w = W3(I, p); return [w[0], BY(w[1], w[2])]; }, limb = (l, k, c) => { const a = X(l.p), m = X(l.m), b = X(l.q), n = (p, q, w) => { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1; return [(-dy / d) * w, (dx / d) * w]; }, q0 = k * GK, na = n(a, m, l.w0 * q0), nm = n(a, b, ((l.w0 + l.w1) / 2) * q0), nb = n(m, b, l.w1 * q0); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(a[0] + na[0], a[1] + na[1]); ctx.quadraticCurveTo(m[0] + nm[0], m[1] + nm[1], b[0] + nb[0], b[1] + nb[1]); ctx.lineTo(b[0] - nb[0], b[1] - nb[1]); ctx.quadraticCurveTo(m[0] - nm[0], m[1] - nm[1], a[0] - na[0], a[1] - na[1]); ctx.closePath(); ctx.fill(); };
      for (const r of ROOT) for (const [k, c] of [[1.25, '#2a1608'], [1, '#7a4a20'], [0.45, '#c08a3a']]) limb(r, k, c);
      const t = TRUNK.map(X), u = TRUNK2.map(X), body = (g) => { g.beginPath(); g.moveTo(t[0][0], t[0][1]); g.bezierCurveTo(t[1][0], t[1][1], t[2][0], t[2][1], t[3][0], t[3][1]); g.lineTo(u[3][0], u[3][1]); g.bezierCurveTo(u[2][0], u[2][1], u[1][0], u[1][1], u[0][0], u[0][1]); g.quadraticCurveTo((t[0][0] + u[0][0]) / 2, u[0][1] + 0.45, t[0][0], t[0][1]); g.closePath(); };
      for (const l of LIMB) limb(l, 1.22, '#2a1608'); body(ctx); ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 0.16; ctx.stroke(); const g = ctx.createLinearGradient(t[2][0] - 0.3, 0, u[2][0] + 0.3, 0); g.addColorStop(0, '#e0a850'); g.addColorStop(0.35, '#a8702e'); g.addColorStop(1, '#4e2a10'); for (const l of LIMB) { limb(l, 1, '#7a4a20'); limb(l, 0.5, '#c08a3a'); } ctx.fillStyle = g; body(ctx); ctx.fill();
      ctx.save(); body(ctx); ctx.clip(); const w = u[2][0] - t[2][0]; for (let i = 0; i < 9; i++) { const f = (i + 0.5) / 9, x0 = t[0][0] + (u[0][0] - t[0][0]) * f, x1 = t[2][0] + w * f, x2 = t[3][0] + (u[3][0] - t[3][0]) * f, gold = i % 3 === 1; for (const [lw, c] of gold ? [[0.16, 'rgba(255,190,60,0.5)'], [0.06, '#fff2b0']] : [[0.06, 'rgba(40,18,4,0.6)']]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, t[0][1] + 0.4); ctx.bezierCurveTo(x1 + 0.12 * Math.sin(i * 2), t[1][1], x1 - 0.1 * Math.cos(i * 3), t[2][1], x2, t[3][1]); ctx.stroke(); } } ctx.restore();
    }
    const ROOT = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU + 0.2, l = 3 + 1.8 * A.hash(i * 3.7), c = Math.cos(a), s = Math.sin(a); return { p: [0.25 + c * 1.2, 0.5 + s * 0.7, 0.75], m: [0.25 + c * l * 0.55, 0.5 + s * l * 0.5, 0.42], q: [0.25 + c * l + 0.4 * Math.sin(i * 5), 0.5 + s * l * 0.9, 0], w0: 0.42, w1: 0.05 }; });
    function tree(ctx, I) {
      const st = I.st, t = I.t; bark(ctx, I); let fi = 0;
      for (const p of LEAF) { const w = W3(I, p), s = p[3] * GK * st.g * (1 + 0.012 * Math.sin(t * 1.3 + p[5])), x = w[0] + 0.07 * Math.sin(t * 0.9 + p[5]), y = BY(w[1], w[2]) + 0.05 * Math.sin(t * 1.1 + p[5] * 2); (st.lf || (st.lf = []))[fi++] = [x, y, s, p]; ctx.save(); ctx.translate(x, y); ctx.rotate(0.05 * Math.sin(t * 0.8 + p[5])); ctx.drawImage(BOUGH(p[6], p[4]), -s, -s, s * 2, s * 2); ctx.restore(); }
      // the fruit: worlds, on their stems
      const O = st.orbs || (st.orbs = FRUIT.map(() => F.orb(I.q < 0.6 ? 34 : 52)));
      FRUIT.forEach((p, i) => { const w = W3(I, p), sw = Math.sin(t * 0.9 + i * 1.7) * 0.09, r = p[3] * GK * 1.1 * st.g * (i === st.ri ? K.ease(cl(st.rt / 1.6)) : 1), y0 = BY(w[1], w[2] + 1.7 * GK), x = w[0] + sw * 2, y = BY(w[1], w[2]); ctx.strokeStyle = '#4e2a10'; ctx.lineWidth = 0.09; ctx.beginPath(); ctx.moveTo(w[0], y0); ctx.quadraticCurveTo(w[0] + sw, (y0 + y) / 2, x, y - r); ctx.stroke(); if (r < 0.03) return; F.paint(O[i], { t, a: F.map(i % 2 ? 'bands' : 'cloud'), b: F.map('gran'), ra: t * 0.35 + i, rb: t * 0.35 + i * 2, ramp: WR[i] }); F.put(ctx, O[i], x, y, r); F.shade(ctx, x, y, r, -2.2, 0.6); ctx.fillStyle = '#6aac38'; ctx.beginPath(); ctx.ellipse(x + 0.2, y - r - 0.02, 0.26, 0.1, -0.5, 0, TAU); ctx.fill(); st.fp[i] = [x, y, r]; });
    }
    // ---- butterflies: two wings, really beating
    const BFLY = (n) => F.canvas('gnfly' + n, 60, 90, (g) => { const c = [['#ffb030', '#ff5a1a'], ['#6ad8ff', '#2a5aff'], ['#ff9ad0', '#d83aa0'], ['#fff6b0', '#f0b020']][n]; for (const [cx, cy, rx, ry, a] of [[27, 28, 28, 21, -0.5], [22, 62, 21, 16, 0.55]]) { g.save(); g.translate(cx, cy); g.rotate(a); const q = g.createRadialGradient(-rx, 0, 0, 0, 0, rx * 1.2); q.addColorStop(0, '#ffffff'); q.addColorStop(0.4, c[0]); q.addColorStop(1, c[1]); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill(); g.strokeStyle = '#1c0c14'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#fff'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(rx * 0.72, (k - 1) * ry * 0.45, 1.8, 0, TAU); g.fill(); } g.restore(); } });
    function flies(ctx, I, h, front) { const t = I.t; for (let i = 0; i < 8; i++) { const a = t * (0.35 + 0.1 * A.hash(i)) * (i & 1 ? 1 : -1) + i * 0.8, r = 3.4 + 2.6 * A.hash(i * 3.3) + 0.6 * Math.sin(t * 0.7 + i), x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r * 0.8, z = h.z + 2 + 5 * A.hash(i * 5.1) + 0.6 * Math.sin(t * 1.3 + i * 2); if ((y > h.y) !== front) continue; const f = Math.abs(Math.sin(t * (9 + i) + i)) * 0.9 + 0.12, s = 0.62; ctx.save(); ctx.translate(x, BY(y, z)); ctx.rotate(0.4 * Math.sin(t * 0.9 + i) * (i & 1 ? 1 : -1)); for (const q of [-1, 1]) { ctx.save(); ctx.scale(q * f, 1); ctx.drawImage(BFLY(i % 4), 0, -s, s * 1.3, s * 2); ctx.restore(); } ctx.fillStyle = '#1c0c14'; ctx.beginPath(); ctx.ellipse(0, 0, 0.055, s * 0.62, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
    const CROWN = (I) => W3(I, [0.3, 0.6, TOPZ - 5]), B = (z) => (I, h) => [h.x, h.y, h.z + z], GREEN = ['#c8ff6a', '#8af04a', '#ffe87a'], BLOOM = ['#ff8ac0', '#ffd0e8', '#ffe08a', '#c8a0ff'];
    // ---- what its light is made of: everything here grows
    const leafP = (g, s) => { g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(-s * 0.1, -s * 0.72, s, 0); g.quadraticCurveTo(-s * 0.1, s * 0.72, -s, 0); g.closePath(); };
    const leafS = (g, s, k, c) => { const q = g.createLinearGradient(-s, 0, s, 0); q.addColorStop(0, V.rgba(c, 0.35 * k)); q.addColorStop(1, V.rgba(V.hot(c, 0.55), k)); g.fillStyle = q; leafP(g, s); g.fill(); g.strokeStyle = V.rgba(V.hot(c, 0.8), 0.8 * k); g.lineWidth = Math.max(0.8, s * 0.07); g.beginPath(); g.moveTo(-s * 0.8, 0); g.lineTo(s * 0.8, 0); g.stroke(); };
    const petalS = (g, s, k, c, n = 5) => { for (let i = 0; i < n; i++) { g.save(); g.rotate((i / n) * TAU); const q = g.createLinearGradient(0, 0, s, 0); q.addColorStop(0, V.rgba(V.hot(c, 0.9), k)); q.addColorStop(1, V.rgba(c, 0.75 * k)); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * 0.3, -s * 0.62, s, -s * 0.5, s * 0.92, 0); g.bezierCurveTo(s, s * 0.5, s * 0.3, s * 0.62, 0, 0); g.fill(); g.restore(); } g.fillStyle = V.rgba([255, 214, 90], k); g.beginPath(); g.arc(0, 0, s * 0.2, 0, TAU); g.fill(); };
    V.def('edenleaf', (g, c, v, N) => { g.translate(N / 2, N / 2); g.rotate(v); leafS(g, N * 0.46, 1, c); }, { vars: 2 });
    V.def('bloom', (g, c, v, N) => { g.translate(N / 2, N / 2); g.rotate(v * 0.6); petalS(g, N * 0.48, 1, c, 5 + v); }, { vars: 2, size: 72 });
    // a seed on its parachute
    V.def('seed', (g, c, v, N) => { g.translate(N / 2, N * 0.62); g.lineCap = 'round'; for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + (i / 12 - 0.5) * 2.5, r = N * (0.42 + 0.08 * (i & 1)); g.strokeStyle = V.rgba(V.hot(c, 0.4), 0.55); g.lineWidth = N * 0.018; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); g.fillStyle = V.rgba(V.hot(c, 0.9), 0.95); g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, N * 0.028, 0, TAU); g.fill(); } g.strokeStyle = V.rgba(c, 0.9); g.lineWidth = N * 0.03; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, N * 0.26); g.stroke(); g.fillStyle = V.rgba(V.hot(c, 0.5), 1); g.beginPath(); g.ellipse(0, N * 0.29, N * 0.035, N * 0.07, 0, 0, TAU); g.fill(); }, { size: 96 });
    // a wreath of leaves, turning; and the ring of flowers that opens on the ground
    V.lay('wreath', (g, s, k, c, i) => { g.strokeStyle = V.rgba(c, 0.5 * k); g.lineWidth = 2.4; g.beginPath(); g.moveTo(-s * 1.1, 0); g.lineTo(s * 1.1, 0); g.stroke(); for (const q of [-1, 1]) { g.save(); g.translate(q * s * 0.2, 0); g.rotate(q * 0.85); g.translate(s * 0.8, 0); leafS(g, s * 0.85, k, c); g.restore(); } if (i % 4 === 2) petalS(g, s * 0.62, k, [255, 150, 200]); }, { arms: 3, n: 13, turn: 2.3, r0: 0.4, r1: 0.86, s0: 0.06, s1: 0.1, fade: 'both', size: 288 });
    V.lay('garland', (g, s, k, c, i) => petalS(g, s * (i & 1 ? 0.72 : 1), k, i & 1 ? [255, 240, 200] : c), { n: 22, r0: 0.88, s0: 0.105, size: 288 });
    // a vine, for ribbons: it is always the same vine, running
    V.def('vine', (g, c, v, N) => { const y = (x) => N / 2 + Math.sin((x / N) * TAU) * N * 0.13; g.lineCap = 'round'; V.lit(g, c, N * 0.035, 0.8, (q) => { for (let i = -1; i <= 25; i++) q.lineTo((i / 24) * N, y((i / 24) * N)); }); for (let i = 0; i < 6; i++) { const x = ((i + 0.5) / 6) * N, d = i & 1 ? 1 : -1; for (const w of [-N, 0, N]) { g.save(); g.translate(x + w, y(x)); g.rotate(d * 0.95); g.translate(N * 0.15, 0); leafS(g, N * 0.16, 1, i % 3 === 2 ? [255, 160, 205] : c); g.restore(); } } }, { size: 128 });
    // sun through leaves: soft bars, with holes and shadows running down them
    V.def('dapple', (g, c, v, N) => { const r = K.rng(9 + v * 7), q = g.createLinearGradient(0, 0, 0, N); for (let k = 0; k <= 10; k++) q.addColorStop(k / 10, V.rgba(c, 0.6 * Math.pow(Math.sin((Math.PI * k) / 10), 2))); g.fillStyle = q; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 13; i++) { const x = r() * N, y = r() * N, s = N * (0.07 + 0.09 * r()), a = r() * 6; for (const w of [-N, 0, N]) { g.save(); g.translate(x + w, y); g.rotate(a); g.fillStyle = 'rgba(0,0,0,0.42)'; leafP(g, s); g.fill(); g.restore(); } } }, { vars: 2, size: 128 });
    // the roots, seen through the ground: light goes out along them
    const RT = []; { const r = K.rng(21), go = (x, y, a, l, w, lv) => { const P = [[x, y]]; for (let i = 0; i < 5; i++) { a += (r() - 0.5) * 0.7; x += Math.cos(a) * l; y += Math.sin(a) * l; P.push([x, y]); } RT.push([P, w, lv]); if (lv < 2) for (const q of [-1, 1]) go(x, y, a + q * (0.4 + 0.3 * r()), l * 0.66, w * 0.62, lv + 1); }; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; go(Math.cos(a) * 0.1, Math.sin(a) * 0.1, a, 0.09, 1, 0); } }
    V.def('roots', (g, c, v, N) => { g.translate(N / 2, N / 2); g.lineCap = 'round'; g.lineJoin = 'round'; const m = N * 0.49; for (const [P, w, lv] of RT) V.lit(g, c, 3.6 * w, 1 - lv * 0.22, (q) => P.forEach((p) => q.lineTo(p[0] * m, p[1] * m))); }, { size: 360 });
    // small birds of light, really flying
    const bird = (ctx, p, i, I) => { const x = p[0], y = BY(p[1], p[2]), f = Math.sin(I.t * 9 + i * 2.1), s = 0.8, d = I.st.bx && I.st.bx[i] !== undefined && x < I.st.bx[i] ? -1 : 1; (I.st.bx || (I.st.bx = []))[i] = x; K.add(ctx); const g = V.tex('glow', '#fff0a0'); ctx.globalAlpha = 0.55; ctx.drawImage(g, x - 1.3, y - 1.3, 2.6, 2.6); ctx.globalAlpha = 1; ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.ellipse(x, y, s * 0.55, s * 0.17, -0.12 * d, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - d * s * 0.4, y); ctx.lineTo(x - d * s * 1.05, y - 0.16); ctx.lineTo(x - d * s * 1.0, y + 0.16); ctx.closePath(); ctx.fill(); for (const q of [1, 0.62]) { ctx.beginPath(); ctx.moveTo(x + d * s * 0.3, y - 0.04); ctx.quadraticCurveTo(x + d * s * 0.05, y - f * s * 0.95 * q, x - d * s * 0.62, y - f * s * 1.35 * q); ctx.quadraticCurveTo(x - d * s * 0.3, y - f * s * 0.4 * q, x - d * s * 0.32, y + 0.05); ctx.closePath(); ctx.fill(); } };
    const vineUp = (I, h, i, a) => { const u = (((a * 0.11 + i / 3) % 1) + 1) % 1, w = a * 1.25 + (i / 3) * TAU, r = u < 0.45 ? lerp(5.4, 2.4, u / 0.45) : lerp(2.4, 6, K.ease((u - 0.45) / 0.55)), o = I.st.O; return [o[0] + Math.cos(w) * r, o[1] - 0.6 + Math.sin(w) * r * 0.76, o[2] + 0.3 + 13.6 * u]; };
    const onLeaf = (I, h) => { const L = LEAF[(Math.random() * LEAF.length) | 0], w = W3(I, L), a = Math.random() * TAU, r = L[3] * GK * 0.85 * Math.sqrt(Math.random()); return [[w[0] - h.x + Math.cos(a) * r, w[1] - h.y + 0.7, w[2] - h.z + (Math.sin(a) * r) / C], [0, 0, 1]]; };
    const sunbeam = (i) => { const x = [-4.6, -2.2, 0.4, 2.8, 5][i]; return { lo: 1, hq: i & 1, kind: 'beam', side: -1, tex: 'dapple', v: i % 2, tile: 9, scroll: 0.7 + 0.2 * i, seg: 10, from: (I) => { const c = CROWN(I); return [c[0] + x * 0.75 + 3, c[1] + 0.4, c[2] + 5]; }, to: (I) => { const p = I.st.O; return [p[0] + x * 1.05 - 1 + 0.5 * Math.sin(I.t * 0.4 + i * 2), p[1] - 0.8 + 0.9 * (i % 3), p[2]]; }, width: [0.9, 1.9, 2.6], color: ['#ffe890', '#ffe070', '#d8f070'], alpha: [0, 0.5, 0.34, 0], when: (I) => (0.7 + 0.3 * I.st.bk) * (0.8 + 0.2 * Math.sin(I.t * 0.9 + i * 1.7)) }; };
    const gnVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const f = pass === 'solidFront'; if (!f) tree(ctx, I); flies(ctx, I, h, f); } },
      // its leaves and its fruit keep a light of their own in the dark
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { if (pass !== 'back') return; const st = I.st, dk = h.preview ? 0.8 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0; K.add(ctx); if (dk > 0.1) { ctx.globalAlpha = 0.34 * dk; for (const [x, y, s, p] of st.lf || []) if (p[6]) ctx.drawImage(BOUGH(p[6], p[4]), -s + x, -s + y, s * 2, s * 2); ctx.globalAlpha = 1; } for (const p of st.fp) if (p) K.glow(ctx, '#ffd890', p[0], p[1], p[2] * 2.1, 0.2 + 0.25 * dk); K.norm(ctx); } },
      { lo: 1, hq: 1, kind: 'glow', side: -1, at: CROWN, r: 7.6, color: '#a8d830', alpha: 0.3, pulse: [0.06, 0.9] },
      ...[0, 1, 2, 3, 4].map(sunbeam),
      // three vines climbing round you, up the tree and out over the top of it, always growing
      { kind: 'orbit', n: 3, speed: 1.15, path: vineUp, trail: { ribbon: 1, tex: 'vine', tile: 2.3, time: 2.1, width: [0.6, 1.5, 1.6, 1.4, 0.5], color: ['#d8ff6a', '#7ae83a', '#34b83a', '#1a7a3a'], alpha: [1, 1, 0.9, 0.6, 0] }, draw: (ctx, p, i, I) => { const x = p[0], y = BY(p[1], p[2]); K.add(ctx); ctx.drawImage(V.tex('glow', '#e8ff80'), x - 1, y - 1, 2, 2); ctx.save(); ctx.translate(x, y); ctx.rotate(I.t + i); ctx.drawImage(V.tex('bloom', BLOOM[i]), -0.7, -0.7, 1.4, 1.4); ctx.restore(); } },
      { hq: 1, kind: 'orbit', n: 3, at: (I) => { const c = CROWN(I); return [c[0], c[1] + 0.6, c[2] + 0.6]; }, r: [6.4, 5.4, 6], tilts: [0.35, -0.4, 0.2], yaws: [0.2, 1.6, 2.7], speeds: [0.95, -1.15, 0.8], bob: 0.9, draw: bird },
      { lo: 2, local: 1, at: B(3.4), flat: [0.06, 0.3], rate: 0.42, prewarm: 6, life: [4, 5.4], tex: 'wreath', size: [3.4, 5.8, 6.4], alpha: [0, 0.85, 0.75, 0], spin: [0.35, 0.6], rot: [0, TAU], pick: GREEN },
      // falling, floating, rising: petals, seeds, pollen
      { solid: 1, add: 0, local: 1, at: CROWN, shape: { k: 'disk', r: 6 }, rate: 15, prewarm: 6, life: [3.6, 5.4], speed: [1.3, 2.2], dir: 'down', spread: 0.35, tex: 'gpetal', size: [0.2, 0.26, 0.22], sj: [0.7, 1.5], alpha: [0, 1, 1, 0], pick: ['#ffc0dc', '#ffe6f2', '#fff0b8', '#ff8ab8'], rot: [0, TAU], spin: [-2, 2] },
      { local: 1, at: B(1), shape: { k: 'cyl', r: 6, r0: 2, h: 7 }, rate: 3.4, prewarm: 5, life: [4, 6], speed: [0.7, 1.4], dir: 'up', spread: 0.3, orbit: 0.14, tex: 'seed', size: [0.3, 0.7, 0.62], sj: [0.7, 1.4], alpha: [0, 1, 0.9, 0], pick: ['#ffffff', '#fff2c0'], rot: [-0.4, 0.4], spin: [-0.3, 0.3] },
      { at: B(0.1), shape: { k: 'disk', r: 6 }, rate: 30, prewarm: 2, life: [2.4, 4], speed: [0.6, 1.8], dir: 'up', orbit: 0.2, twinkle: 3, tex: 'dust', size: [0.07, 0.14, 0.05], sj: [0.5, 1.7], alpha: [0, 1, 0], pick: ['#fff2a0', '#ffffff', '#c8ff7a'] },
      { local: 1, shape: { k: 'fn', fn: onLeaf }, rate: 9, prewarm: 2, life: [1.6, 2.8], speed: [0.1, 0.4], tex: 'glow', size: [0.2, 0.5, 0.2], sj: [0.6, 1.5], alpha: [0, 0.95, 0.2, 0.9, 0], pick: ['#e8ff60', '#ffe080'] },
      // the ground wakes: roots of light, and flowers that open where they like and close again
      { lo: 2, kind: 'draw', draw: (ctx, I, h, pass) => { if (pass !== 'back') return; const o = I.st.O, im = V.tex('roots', '#c8f050'), im2 = V.tex('roots', '#ffd060'); ctx.save(); K.ground(ctx, o[0], o[1] - 0.7, o[2]); K.add(ctx); ctx.globalAlpha = 0.55; ctx.drawImage(im, -6.2, -6.2, 12.4, 12.4); for (const q of [0, 0.5]) { const u = (I.t * 0.28 + q) % 1, r = u * 6.4; ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r + 0.9, 0, TAU); ctx.arc(0, 0, Math.max(0, r - 0.9), 0, TAU, true); ctx.clip(); ctx.globalAlpha = Math.sin(Math.PI * u); ctx.drawImage(im2, -6.2, -6.2, 12.4, 12.4); ctx.restore(); } K.norm(ctx); ctx.restore(); } },
      { solid: 1, add: 0, at: B(0.12), shape: { k: 'ring', r: 5.6, r0: 1.7 }, rate: 7, prewarm: 4, life: [3, 4.6], tex: 'bloom', size: [0, 0.5, 0.52, 0.52, 0.5, 0], sj: [0.6, 1.4], alpha: [1, 1], pick: BLOOM, rot: [0, TAU], flat: [0, 0.2] },
      { solid: 1, add: 0, at: B(0.3), shape: { k: 'ring', r: 5.8, r0: 1.5 }, rate: 26, prewarm: 3, life: [2.2, 3.6], tex: 'edenleaf', size: [0, 0.42, 0.44, 0.42, 0], sj: [0.6, 1.5], alpha: [1, 1], pick: ['#3f8f34', '#6ab43c', '#a4d44a'], rot: [-Math.PI / 2 - 0.6, -Math.PI / 2 + 0.6] },
      { lo: 2, local: 1, at: B(0.1), flat: [0, 0], rate: 0.5, prewarm: 3, life: [2.6, 3], tex: 'garland', size: [0.6, 4, 6.2], alpha: [0, 1, 0.7, 0], spin: [0.2, 0.4], rot: [0, TAU], pick: ['#ff8ac0', '#ffc070'] },
      // you: leaves and flowers come off you
      { at: B(3), shape: { k: 'body' }, rate: 13, life: [0.9, 1.7], speed: [0.8, 2], dir: 'up', spread: 0.5, orbit: 0.8, tex: 'edenleaf', size: [0.08, 0.36, 0.28], sj: [0.6, 1.4], alpha: [0, 0.95, 0.8, 0], pick: GREEN, rot: [0, TAU], spin: [-3, 3] },
      // and where you walk, a garden comes up behind you
      { solid: 1, add: 0, at: B(0.15), shape: { k: 'disk', r: 2.6 }, rate: 24, life: [2, 3.4], tex: 'bloom', size: [0, 0.55, 0.56, 0.52, 0], sj: [0.6, 1.5], alpha: [1, 1], pick: BLOOM, rot: [0, TAU], flat: [0, 0.25], when: (I) => I.st.mv },
      { solid: 1, add: 0, at: B(0.3), shape: { k: 'disk', r: 3 }, rate: 40, life: [1.8, 3], tex: 'edenleaf', size: [0, 0.46, 0.46, 0], sj: [0.6, 1.5], alpha: [1, 1], pick: ['#3f8f34', '#6ab43c', '#a4d44a'], rot: [-Math.PI / 2 - 0.6, -Math.PI / 2 + 0.6], when: (I) => I.st.mv },
      { at: B(2), shape: { k: 'cyl', r: 1.6, h: 4 }, rate: 22, life: [1, 2], speed: [0.4, 1.4], dir: 'up', tex: 'edenleaf', size: [0.1, 0.4, 0.2], sj: [0.6, 1.4], alpha: [0, 1, 0], pick: GREEN, rot: [0, TAU], spin: [-3, 3], when: (I) => I.st.mv },
      // you lift your arms, and all of it answers
      { shape: { k: 'fn', fn: onLeaf }, rate: 130, when: (I) => (I.st.rt < 0.5 ? 1 : 0), life: [1.4, 2.6], speed: [2, 6], dir: 'out', spread: 1, drag: 1.2, acc: [0, 0, -1.6], tex: 'bloom', size: [0.1, 0.5, 0.34], sj: [0.6, 1.5], alpha: [0, 1, 0.9, 0], pick: BLOOM, rot: [0, TAU], spin: [-3, 3] },
      { lo: 2, local: 1, at: B(0.1), flat: [0, 0], rate: 12, when: (I) => (I.st.rt < 0.16 ? 1 : 0), life: [1.6, 2], tex: 'garland', size: [1, 5, 8], alpha: [1, 0.9, 0], rot: [0, TAU], pick: ['#fff0a0', '#ff9ac8'] },
    ];
    SIG.genesis = {
      parts: { tree, flower, BFLY, TY },
      vfx: gnVfx,
      soft: 1,
      reach: { rx: 10, up: 22, dn: 7.5, mv: 3.5 },
      plateZ: 20.2,
      view: { k: 0.5, y: -3.6 },
      occlude(ctx, I) { ctx.fillStyle = 'rgba(0,0,0,0.9)'; ctx.beginPath(); for (const [x, y, s] of I.st.lf || []) { ctx.moveTo(x + s * 0.8, y); ctx.arc(x, y, s * 0.8, 0, TAU); } for (const p of I.st.fp) if (p) { ctx.moveTo(p[0] + p[2], p[1]); ctx.arc(p[0], p[1], p[2], 0, TAU); } ctx.fill(); ctx.beginPath(); for (const p of [...TRUNK, ...TRUNK2.slice().reverse()]) { const w = W3(I, p); ctx.lineTo(w[0], BY(w[1], w[2])); } ctx.fill(); },
      init(I, st) { st.g = 0.2; st.bc = 0; st.bk = 0; st.sw = 0; st.mv = 0; st.O = [0, 0, 0]; st.fp = []; st.ri = 3; st.rt = 9; st.now = false; },
      tint() { return { c: [255, 244, 214], k: 0.32, e: 0.02 }; },
      light() { return { r: 16, c: '#e8f0a0', f: 1, g: 0.34 }; },
      pose(I) { const b = I.st.bk || 0; if (b < 0.01) return null; const cur = (I.mant && I.mant.cur) || {}, m = (k, v) => (cur[k] || 0) * (1 - b) + v * b; return { armL: m('armL', 2.3), armR: m('armR', 2.3), armLside: m('armLside', 0.55), armRside: m('armRside', -0.55), look: m('look', 0.6), lean: m('lean', -0.12) }; },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12, d = K.dirs(h), was = st.bc; st.O = [h.x, h.y, h.z]; st.mv += ((mv ? 1 : 0) - st.mv) * Math.min(1, dt * 5); st.g = Math.min(1, st.g + dt / 1.2); st.sw += ((mv ? -d.fx * 1.6 : 0) - st.sw) * Math.min(1, dt * 2.4); st.rt += dt; st.now = false;
        // the lifting of the arms, and the world that ripens for it
        if (!mv) st.bc = (st.bc + dt) % 10; const u = st.bc; st.bk = mv ? Math.max(0, st.bk - dt * 3) : u < 5 ? 0 : u < 6.4 ? K.ease((u - 5) / 1.4) : u < 7.6 ? 1 : 1 - K.ease(cl((u - 7.6) / 1.5)); if (was < 6.4 && u >= 6.4) { st.now = true; st.ri = (st.ri + 2) % FRUIT.length; st.rt = 0; }
      },
      ground(ctx, I, h) { const dk = h.preview ? 1 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 1, r = 7 * I.st.g; ctx.save(); K.ground(ctx, h.x, h.y - 0.7, h.z); const g = ctx.createRadialGradient(0, 0, 1, 0, 0, r); g.addColorStop(0, `rgba(20,52,14,${0.5 - 0.1 * dk})`); g.addColorStop(0.6, `rgba(16,44,16,${0.3})`); g.addColorStop(1, 'rgba(10,34,14,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); K.add(ctx); K.glow(ctx, '#b8e040', 0, 0, 5.6, 0.16 + 0.2 * I.st.bk); K.norm(ctx); ctx.restore(); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // NULLBORN — colour is not allowed near you. You are ink, and you will not keep your shape: it pours
  // off your shoulders and runs from your fingers, it flies round you in black ribbons with the wet
  // light on their edges, and it splashes up again where it falls. Two hands stand up out of it
  // behind you, black, each as tall as you are, and close slowly round you, and open.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V;
    V.def('inkdrop', (g, c, v, N) => { const m = N / 2; g.fillStyle = V.rgba(c, 1); g.beginPath(); g.moveTo(m, N * 0.08); g.bezierCurveTo(m + N * 0.08, N * 0.4, m + N * 0.27, N * 0.5, m + N * 0.27, N * 0.67); g.arc(m, N * 0.67, N * 0.27, 0, Math.PI); g.bezierCurveTo(m - N * 0.27, N * 0.5, m - N * 0.08, N * 0.4, m, N * 0.08); g.fill(); g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(m - N * 0.1, N * 0.62, N * 0.045, N * 0.1, 0.3, 0, TAU); g.fill(); });
    // the pool: gloss on black
    const POOL = () => F.tex('nbpool', 240, 240, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y), a = Math.atan2(y, x), e = 0.74 + 0.3 * (F.fbm(Math.cos(a) * 2.2 + 4, Math.sin(a) * 2.2 + 4, 5.5, 3) - 0.4), al = cl((e - r) * 40); if (al <= 0) return null; const w = F.fbm(x * 2.4 + 5, y * 2.4, 3.3, 3), g = Math.pow(F.ridge(x * 1.8 + w * 1.6 + 6, y * 2.8 + w, 2.4, 3), 5), l = 9 + 130 * g * cl((e - r) * 5) + 150 * cl(1 - Math.abs(e - r - 0.035) * 60) * cl(0.35 - y * 0.8); return [l, l, l * 1.03, al]; });
    // ---- the hands. Each is an arm, a palm, four fingers spread and a thumb; c closes it
    const FB = [[-1.3, 0.75, 2.2, 0.95], [-0.5, 1.3, 1.84, 1.12], [0.42, 1.3, 1.48, 1.06], [1.22, 0.75, 1.1, 0.84]];
    function hand(I, h, side) {
      const st = I.st, t = I.t, o = st.O, c = cl(st.c + 0.05 * Math.sin(t * 0.8 + side)), up = st.up, sw = 0.14 * Math.sin(t * 0.7 + side * 1.3), HK = 0.72, gx = o[0], gy = BY(o[1] - 0.4, o[2]), pt = (x, u) => [gx + side * x * HK, gy - u * up * HK];
      const px = 5.5 - 0.7 * c + sw, pu = 4.9 + 0.12 * Math.sin(t * 0.9 + side), P = [{ p: [[3.7, -2.7], [3.8, -1.7], [4.5, 0.4], [5.2 + sw * 0.5, 2.5], [px, pu - 0.7]].map((q) => pt(...q)), w: [0.5, 1.75, 1.1, 0.9, 1.25] }, { p: [[px + 0.1, pu - 1.2], [px, pu], [px - 0.05, pu + 1.0]].map((q) => pt(...q)), w: [1.15, 1.72, 1.45] }];
      FB.forEach(([dx, du, a0, k], i) => { let a = a0 - 0.12 + c * 0.16, x = px + dx, u = pu + du; const L = [[px + dx * 0.55, pu + du * 0.25], [x, u]], b = 0.05 + c * 0.86 + 0.06 * Math.sin(t * 1.1 + i * 0.9 + side); [1.9, 1.45, 1.25].forEach((l, j) => { a += b * (j ? 1 : 0.5); x += Math.cos(a) * l * k; u += Math.sin(a) * l * k; L.push([x, u]); }); P.push({ p: L.map((q) => pt(...q)), w: [0.6, 0.58, 0.5, 0.4, 0.03], i }); });
      { let a = 2.75 - c * 0.1, x = px - 1.25, u = pu - 0.75; const L = [[px - 0.4, pu - 1.2], [x, u]]; for (const l of [1.5, 1.35]) { x += Math.cos(a) * l; u += Math.sin(a) * l; L.push([x, u]); a -= 0.5 + c * 0.35; } P.push({ p: L.map((q) => pt(...q)), w: [0.75, 0.66, 0.48, 0.03], i: 4 }); }
      return P;
    }
    // a limb of ink: a smooth skin over its joints. grow: how much bigger all round
    function skin(ctx, q, grow, sc = 0.72) { const n = q.p.length, N = (n - 1) * 5, A1 = [], B1 = []; const at = (u) => { const i = Math.min(n - 2, Math.floor(u)), f = u - i, p = [q.p[Math.max(0, i - 1)], q.p[i], q.p[i + 1], q.p[Math.min(n - 1, i + 2)]]; return [0, 1].map((k) => 0.5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * f + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * f * f + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * f * f * f)); }; let pr = at(0); for (let k = 0; k <= N; k++) { const u = (k / N) * (n - 1), i = Math.min(n - 2, Math.floor(u)), f = K.ease(u - i), w = (q.w[i] + (q.w[i + 1] - q.w[i]) * f) * sc + grow, p = at(u), nx = at(Math.min(n - 1, u + 0.05)), dx = nx[0] - (k === N ? pr[0] : p[0]), dy = nx[1] - (k === N ? pr[1] : p[1]), l = Math.hypot(dx, dy) || 1; A1.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w]); B1.unshift([p[0] + (dy / l) * w, p[1] - (dx / l) * w]); pr = p; } ctx.beginPath(); [...A1, ...B1].forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); return A1; }
    function hands(ctx, I, h, front) {
      for (const side of [-1, 1]) {
        const P = I.st.H && I.st.H[side > 0 ? 1 : 0]; if (!P) continue; const L = P.filter((q) => (q.i === 0 || q.i === 1 || q.i === 4) === front); ctx.lineJoin = 'round'; if (!front) L.sort((a, b) => (b.i === undefined ? -1 : b.i) - (a.i === undefined ? -1 : a.i));
        for (const [g, c] of [[0.045, 'rgba(206,210,226,0.6)'], [0, '#08080a']]) for (const q of L) { if (g && q.i === undefined && q.p.length > 3) continue; ctx.fillStyle = c; skin(ctx, q, g); ctx.fill(); }
        // wet: a light along each bone of it, and a crease at each knuckle
        for (const q of L) {
          if (q.i !== undefined) { ctx.strokeStyle = 'rgba(236,236,242,0.28)'; ctx.lineWidth = 0.07; skin(ctx, q, 0); ctx.save(); ctx.clip(); ctx.stroke(); ctx.restore(); }
          for (let k = q.i === undefined ? 0 : 1; k < q.p.length - 1; k++) { const p = q.p[k], n = q.p[k + 1], dx = n[0] - p[0], dy = n[1] - p[1], l = Math.hypot(dx, dy) || 1, w = (q.w[k] + q.w[k + 1]) * 0.36, nx = -dy / l, ny = dx / l, sg = -nx * 0.7 - ny > 0 ? 1 : -1, x = (p[0] + n[0]) / 2 + nx * w * 0.48 * sg, y = (p[1] + n[1]) / 2 + ny * w * 0.48 * sg; for (const [wd, a] of [[0.4, 0.1], [0.24, 0.14], [0.09, 0.5]]) { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.ellipse(x, y, l * 0.34, w * wd, Math.atan2(dy, dx), 0, TAU); ctx.fill(); } if (q.i !== undefined && k > 1) { ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(p[0], p[1], q.w[k] * 0.4, Math.atan2(dy, dx) - 0.9, Math.atan2(dy, dx) + 0.9); ctx.stroke(); } }
        }
      }
    }
    const B = (z, y = 0) => (I, h) => [h.x, h.y + y, h.z + z], INK = ['#08080a'];
    // five ribbons, each on a track of its own
    const RB = [{ r: 5.0, tl: 0.3, yw: 0.2, z: 2.2, w: 2.8, b: 0.6 }, { r: 5.6, tl: -0.6, yw: 1.3, z: 4.4, w: -2.4, b: 0.8 }, { r: 5.1, tl: 0.85, yw: -0.6, z: 5, w: 2.5, b: 0.7 }, { r: 6.3, tl: 0.12, yw: 0.9, z: 1.2, w: 1.9, b: 0.8 }];
    const RP = (k, i) => (I, h) => { const a = I.t * k.w + i * 1.9, R = k.r * (1 + 0.16 * Math.sin(I.t * 1.3 + i * 2)) * (0.3 + 0.7 * I.st.up), x = Math.cos(a) * R, y = Math.sin(a) * R * Math.cos(k.tl) * 0.9, z = Math.sin(a) * R * Math.sin(k.tl), c = Math.cos(k.yw), s = Math.sin(k.yw); return [h.x + x * c - y * s, h.y + (x * s + y * c) * 0.95, Math.max(h.z + 0.4, h.z + k.z + z + k.b * Math.sin(I.t * 2.3 + i))]; };
    const TIPQ = (s, i) => (I) => { const H = I.st.H; if (!H) return [0, 0, 0]; const q = H[s][i + 2].p, p = q[q.length - 1]; return [p[0], I.st.O[1], (I.st.O[1] * S - p[1]) / C]; };
    const DRAIN = (ctx, R) => { const g = ctx.createRadialGradient(0, 0, R * 0.55, 0, 0, R); g.addColorStop(0, 'rgba(128,128,128,1)'); g.addColorStop(1, 'rgba(128,128,128,0)'); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; };
    // ---- the pieces its effects are made of
    {
      const V = A.FX.V;
      V.def('brushline', (g, c, v, N) => { const m = N / 2, r = K.rng(3 + v * 7); for (let i = 0; i < 9; i++) { const y = m + ((i - 4) / 9) * N * 0.26, x0 = N * 0.55 * r(), e = 1 - Math.abs(i - 4) / 6; g.fillStyle = V.rgba(c, 0.95); g.fillRect(x0, y, N * (0.86 + 0.1 * e) - x0, N * 0.026); } g.beginPath(); g.ellipse(N * 0.86, m, N * 0.12, N * 0.13, 0, 0, TAU); g.fill(); }, { vars: 3 });
      // one stroke of a dry brush, round and nearly closed
      V.def('enso', (g, c, v, N) => { const m = N / 2, r = K.rng(14 + v * 6); g.translate(m, m); g.rotate(v * 2); g.lineCap = 'round'; for (let i = 0; i < 40; i++) { const f = i / 39, R = m * (0.66 + 0.28 * f), a0 = 0.1 * r(), a1 = 5.3 - 1.6 * r() * r() - 0.7 * Math.abs(f - 0.45); let a = a0; while (a < a1) { const L = 0.3 + 1.6 * r(), u = a / 5.3; if (r() > 0.1 + 0.62 * u) { g.strokeStyle = V.rgba(c, (0.95 - 0.5 * u) * (0.55 + 0.45 * r())); g.lineWidth = N * 0.011 * (1.25 - 0.6 * u); g.beginPath(); g.arc(0, 0, R * (1 - 0.03 * u), a, Math.min(a1, a + L)); g.stroke(); } a += L; } } }, { vars: 3, size: 288 });
      V.def('splat', (g, c, v, N) => { const m = N / 2, r = K.rng(8 + v * 5); g.fillStyle = V.rgba(c, 1); g.translate(m, m); g.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU, R = m * (0.42 + 0.07 * Math.sin(a * 3 + v) + (i % 5 === 0 ? 0.24 * r() : 0)); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); } g.fill(); for (let i = 0; i < 15; i++) { const a = r() * TAU, d = m * (0.6 + 0.36 * r()), s = m * (0.02 + 0.07 * r()); g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d, s * 1.6, s, a, 0, TAU); g.fill(); } }, { vars: 3, size: 96 });
      V.def('fleck', (g, c, v, N) => { const r = K.rng(5 + v * 3); g.fillStyle = V.rgba(c, 0.95); g.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, d = N * (0.14 + 0.3 * r()); g.lineTo(N / 2 + Math.cos(a) * d, N / 2 + Math.sin(a) * d); } g.closePath(); g.fill(); }, { vars: 3 });
    }
    const nbVfx = () => [
      // pale mist behind, for you to be black against
      { lo: 1, side: -1, local: 1, at: B(3.8), shape: { k: 'disk', r: 3 }, rate: 8, prewarm: 3, life: [2, 3.2], speed: [0.4, 1.2], dir: 'up', spread: 0.6, tex: 'vapor', size: [1.8, 3.2, 4.2], alpha: [0, 0.26, 0.18, 0], pick: ['#c8ccd8', '#9aa0b4', '#787e94'], rot: [0, TAU], spin: [-0.5, 0.5] },
      { lo: 1, kind: 'glow', side: -1, at: B(3.8), r: 6, color: '#b8c0d8', alpha: 0.3, pulse: [0.05, 1.4] },
      // the hands
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const f = pass === 'solidFront'; hands(ctx, I, h, f); if (f) { ctx.save(); ctx.translate(h.x, BY(h.y, h.z + 2.4)); DRAIN(ctx, 3); ctx.restore(); } } },
      // ink: off your back, down from your arms, up from the floor
      { solid: 1, add: 0, side: -1, at: B(3), shape: { k: 'body', parts: ['torso', 'armL', 'armR', 'head'] }, rate: 15, prewarm: 2, life: [1.1, 1.9], speed: [0.6, 1.7], dir: 'up', spread: 0.9, tex: 'ink', size: [0.45, 1.15, 1.6], sj: [0.6, 1.3], alpha: [1, 1, 1], color: INK, rot: [0, TAU], spin: [-1, 1] },
      { solid: 1, add: 0, at: B(3), shape: { k: 'body', parts: ['armL', 'armR', 'legL', 'legR'] }, rate: 15, life: [0.7, 1.1], speed: [0.2, 0.7], dir: 'out', acc: [0, 0, -5], tex: 'ink', size: [0.22, 0.5, 0.62], sj: [0.6, 1.3], alpha: [1, 1, 1], color: INK, rot: [0, TAU], spin: [-1, 1] },
      { solid: 1, add: 0, at: B(0.2), shape: { k: 'ring', r: 4.6, r0: 2 }, rate: 12, life: [0.9, 1.5], speed: [1, 2.4], dir: 'up', spread: 0.35, orbit: 0.9, tex: 'ink', size: [0.4, 0.95, 1.2], sj: [0.6, 1.3], alpha: [1, 1, 1], color: INK, rot: [0, TAU], spin: [-1.4, 1.4] },
      { solid: 1, add: 0, side: -1, at: B(4), shape: { k: 'disk', r: 1.9 }, rate: 11, prewarm: 2, life: [1.4, 2.1], speed: [2, 3.8], dir: 'up', spread: 0.3, orbit: 0.8, tex: 'ink', size: [0.6, 1.5, 2.1], sj: [0.6, 1.25], alpha: [1, 1, 1], color: INK, rot: [0, TAU], spin: [-0.9, 0.9] },
      ...[-1, 1].map((s) => ({ solid: 1, add: 0, at: (I, h) => K.hand(h, s), shape: { k: 'sphere', r: 0.25 }, rate: 16, life: [0.5, 0.75], speed: [0, 0.4], dir: 'down', acc: [0, 0, -11], tex: 'inkdrop', size: [0.12, 0.26, 0.2], sj: [0.6, 1.3], alpha: [1, 1, 1, 0], pick: INK })),
      ...[0, 1].flatMap((s) => [0, 1, 2, 3].map((i) => ({ solid: 1, add: 0, at: TIPQ(s, i), shape: { k: 'point' }, rate: 1.6, life: [0.9, 1.3], speed: [0, 0.4], dir: 'down', acc: [0, 0, -9], tex: 'inkdrop', size: [0.1, 0.24, 0.2], alpha: [1, 1, 1, 0], pick: INK }))),
      // ribbons of it, and the light along them
      ...RB.map((k, i) => ({ kind: 'trail', solid: 1, add: 0, ribbon: 1, at: RP(k, i), time: 1.05, width: [0.12, 0.66, 0.5, 0.3, 0], color: INK, edge: '#aab0c4', edgeW: 0.07, edgeA: 0.75, alpha: [1, 1, 1, 0.9] })),
      ...RB.map((k, i) => ({ kind: 'trail', ribbon: 1, at: RP(k, i), time: 0.45, width: [0.16, 0.08, 0], color: ['#e8ecff', '#a8b0c8'], alpha: [0.7, 0] })),
      // tendrils out of your back
      ...[[-3.4, 7.4], [3.6, 6.6], [-4.7, 4.6], [4.6, 4.2]].map((q, i) => ({ kind: 'beam', solid: 1, add: 0, tex: 'inkflow', v: i % 2, tile: 3, scroll: 2.4, seg: 14, from: (I, h) => K.chest(h, -0.4, 0.3), to: (I, h) => [h.x + (q[0] + 0.9 * Math.sin(I.t * 1.5 + i * 2)) * I.st.up, h.y - 0.6 + 1.6 * Math.sin(I.t * 1.1 + i * 1.7), h.z + 3 + (q[1] - 3 + 1.1 * Math.sin(I.t * 1.9 + i)) * I.st.up], mid: (I, h, a) => [h.x + q[0] * 0.75, h.y - 1.2, h.z + 2 + 0.9 * Math.sin(I.t * 2.4 + i * 1.3)], width: [0.95, 0.7, 0.4, 0.1], color: INK, alpha: 1 })),
      // black blades, white blades
      { solid: 1, add: 0, local: 1, at: B(2.6), flat: [0.05, 0.6], rate: 1.6, life: [0.6, 0.85], tex: 'inkslash', size: [2.2, 3.9, 4.6], alpha: [0, 1, 1, 0], spin: [6, 9], rot: [0, TAU], pick: INK },
      // it splashes: crowns of drops thrown up off the floor
      ...[0, 1, 2].map((n) => ({ solid: 1, add: 0, at: (I, h) => { const q = I.st.spl[n]; return [h.x + q[0], h.y + q[1], h.z + 0.1]; }, shape: { k: 'ring', r: 0.4 }, burst: { n: 11, every: [0.9, 1.5] }, life: [0.55, 0.8], speed: [3.4, 5.6], dir: 'up', spread: 0.42, acc: [0, 0, -14], tex: 'inkdrop', size: [0.16, 0.24, 0.1], sj: [0.6, 1.5], alpha: [1, 1, 1], pick: INK })),
      { solid: 1, add: 0, at: B(0.1), shape: { k: 'cyl', r: 6, r0: 1, h: 1 }, rate: 24, life: [0.8, 1.4], speed: [3.5, 8], dir: 'up', tex: 'brushline', stretch: 0.15, maxLen: 1.6, size: [0.07, 0.12, 0.04], alpha: [0, 1, 0], pick: ['#000000'] },
      { kind: 'arc', n: 1, every: [0.5, 1.2], life: 0.22, jag: 0.6, seg: 9, ends: (I, h) => { const s = Math.random() < 0.5 ? 0 : 1; return [TIPQ(s, (Math.random() * 4) | 0)(I), K.chest(h, 0, 0.5)]; }, width: [0.12, 0.05], color: ['#ffffff', '#c0c8e0'], alpha: 1 },
      // a circle, painted round you in one breath, again and again, never quite closed
      { lo: 2, local: 1, at: B(2.8), flat: [0.05, 0.75], rate: 0.75, prewarm: 3, life: [1.8, 2.6], tex: 'enso', size: [4.6, 5.6, 6.2], alpha: [0, 0.75, 0.55, 0], spin: [1.2, 2.2], rot: [0, TAU], pick: ['#ffffff', '#c8d0e4'] },
      { lo: 2, local: 1, at: B(0.1), flat: [0, 0], rate: 0.5, prewarm: 3, life: [2.2, 3], tex: 'enso', size: [1.2, 4.6, 6.4], alpha: [0, 0.8, 0.5, 0], spin: [0.5, 1], rot: [0, TAU], pick: ['#ffffff', '#b8c0d8'] },
      { solid: 1, add: 0, side: -1, at: B(0.05), shape: { k: 'ring', r: 5.6, r0: 1.6 }, flat: [0, 0], rate: 3.2, prewarm: 2, life: [1.6, 2.8], tex: 'splat', size: [0.1, 0.95, 1, 1], sj: [0.5, 1.5], alpha: [1, 0.95, 0.9, 0], pick: ['#08080e', '#101018'], rot: [0, TAU] },
      { local: 1, at: B(4), shape: { k: 'sphere', r: 6, fz: 0.9 }, rate: 22, prewarm: 2, life: [1.4, 2.6], speed: [0.4, 1.2], dir: 'up', orbit: 0.2, tex: 'fleck', size: [0.06, 0.15, 0.05], sj: [0.5, 1.8], alpha: [0, 0.95, 0], pick: ['#ffffff', '#d8dcec'], rot: [0, TAU], spin: [-3, 3] },
    ];
    SIG.nullborn = {
      parts: { skin, POOL },
      vfx: nbVfx,
      soft: 1,
      reach: { rx: 8.5, up: 20, dn: 6.5, mv: 5 },
      plateZ: 17.6,
      view: { k: 0.58, y: -3.4 },
      init(I, st) { st.c = 0.3; st.up = 0; st.T = 2; st.O = [0, 0, 0]; st.H = null; st.age = 0; st.spl = [[2, 1], [-2.6, 0.6], [0.6, 2.8]]; st.sq = 0; },
      tint() { return { c: [16, 16, 20], k: 1, e: 0, ol: 1.6 }; },
      light() { return { r: 14, c: '#f0f4ff', f: 0.95, g: 0.3 }; },
      // as they open, you do
      pose(I) { const L = K.ease(cl((0.3 - I.st.c) / 0.3)); if (L < 0.02) return null; const cur = (I.mant && I.mant.cur) || {}; return { look: (cur.look || 0) + 0.8 * L, armLside: (cur.armLside || 0) + 0.5 * L, armRside: (cur.armRside || 0) - 0.5 * L, lean: (cur.lean || 0) - 0.12 * L }; },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12; st.age += dt; st.up = K.ease(cl(st.age / 1.1)); st.T = (st.T + dt) % 7; st.sq -= dt; if (st.sq <= 0) { st.sq = 0.4; const n = (Math.random() * 3) | 0, a = Math.random() * TAU, r = 1.6 + Math.random() * 3; st.spl[n] = [Math.cos(a) * r, Math.sin(a) * r]; }
        const c = mv ? 0.3 + 0.16 * Math.sin(I.t * 4) : st.T < 3.6 ? 0.18 + 0.76 * K.ease(st.T / 3.6) : st.T < 3.9 ? 0.94 - 0.94 * K.ease((st.T - 3.6) / 0.3) : 0.18 * K.ease(cl((st.T - 5) / 2)); st.c += (c - st.c) * Math.min(1, dt * 12);
        // they come after you a little late
        if (st.age <= dt * 1.5) st.O = [h.x, h.y, h.z]; const k = Math.min(1, dt * 8); st.O = [st.O[0] + (h.x - st.O[0]) * k, st.O[1] + (h.y - st.O[1]) * k, h.z]; if (Math.hypot(st.O[0] - h.x, st.O[1] - h.y) > 5) st.O = [h.x, h.y, h.z]; st.H = [hand(I, h, -1), hand(I, h, 1)];
      },
      ground(ctx, I, h) { const st = I.st, r = 6.6 * st.up; ctx.save(); K.ground(ctx, st.O[0], st.O[1], h.z); DRAIN(ctx, 7.6); ctx.rotate(I.t * 0.25); ctx.drawImage(POOL(), -r, -r, r * 2, r * 2); ctx.restore(); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // ASTRAL THRONE — a throne cut out of the night sky. Every face of it is a window: you look into
  // the same deep blue space through all of them, whichever way it turns. Five spires rise behind
  // the seat with a new moon caught on the tallest, and the stars nobody has named stand round it,
  // joined up. Stand still and you sit, and hold court. Walk, and it comes along behind you.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V, SKY = () => F.canvas('atsky', 460, 460, (g) => {
      g.drawImage(F.tex('atsky0', 460, 460, (u, v) => { const x = u * 5, y = v * 5, w = F.fbm(x * 0.7 + 2, y * 0.7, 4.4, 3) * 2.6, d = F.fbm(x * 0.8 + w, y * 1.1 - w, 7.4, 5), e = cl((d - 0.4) * 3.4), k = cl((F.fbm(x * 0.6 + 9, y * 0.6 + w, 2.6, 3) - 0.44) * 5), t = cl((F.fbm(x * 0.9 + 4 - w, y * 0.9, 9.2, 3) - 0.52) * 5), n = F.noise(u * 150, v * 150, 3), st = n > 0.955 ? (n - 0.955) * 4600 : 0; return [14 + e * (60 + 150 * k) + t * 20 + st, 18 + e * (70 + 20 * k) + t * 110 + st, 74 + e * 140 + t * 70 + st, 1]; }), 0, 0);
      const r = K.rng(5); g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const x = r() * 460, y = r() * 460, q = 1.2 + r() * 3.4; g.globalAlpha = 0.5 + 0.5 * r(); g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU, d = k & 1 ? q * 0.22 : q; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.fill(); }
    });
    // ---- the throne, in its own space: x across, y out of the seat, z up
    const PCS = [], swing = (p, w) => { if (!w) return p; const [q, hx, a, mx = 0, my = 0] = w, c = Math.cos(a), s = Math.sin(a) * q, x = p[0] - q * hx, y = p[1] + 1.4; return [q * hx + x * c - y * s + q * mx, -1.4 + x * s + y * c + my, p[2]]; }, ZQ = (z) => (z > 4 ? 4 + (z - 4) * 0.84 : z), W1 = (q) => [q, 1.5, 0.12], W2 = (q) => [q, 2.5, 0.46], W3 = (q) => [q, 3.4, 0.86, -0.1, 0.42], ext = (O, y0, y1, o = {}) => { if (o.back) O = O.map((p) => [p[0], ZQ(p[1])]); const n = O.length, v = [...O.map((p) => [p[0], y1, p[1]]), ...O.map((p) => [p[0], y0, p[1]])].map((p) => swing(p, o.w)), f = [O.map((_, i) => i), O.map((_, i) => n + i)]; for (let i = 0; i < n; i++) f.push([i, (i + 1) % n, n + ((i + 1) % n), n + i]); PCS.push({ v, f, ...o }); }, box = (x0, x1, y0, y1, z0, z1, o) => ext([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, o);
    const oct = (r, z0, z1, i) => { const v = []; for (const z of [z1, z0]) for (let k = 0; k < 10; k++) { const a = ((k + 0.5) / 10) * TAU; v.push([Math.cos(a) * r, Math.sin(a) * r + 0.2, z]); } const f = [[...Array(10).keys()]]; for (let k = 0; k < 10; k++) f.push([k, (k + 1) % 10, 10 + ((k + 1) % 10), 10 + k]); PCS.push({ v, f, dais: i, step: 1 }); };
    oct(6.2, 0, 0.35, 1); oct(5.0, 0.35, 0.7, 2); oct(3.9, 0.7, 1.05, 3);
    box(-2.2, 2.2, -1.3, 1.7, 1.05, 1.7, { bias: -0.2 }); box(-1.75, 1.75, -1.0, 1.35, 1.7, 2.6, { seat: 1 });
    for (const q of [-1, 1]) { const m = (L) => L.map((p) => [p[0] * q, p[1]]); ext(m([[1.75, 1.7], [2.5, 1.7], [2.5, 3.7], [2.2, 4.15], [1.75, 3.7]]), -1.1, 1.5, { arm: q });
      ext(m([[1.5, 2.4], [2.55, 2.4], [3.05, 9.8], [2.5, 14.2], [1.62, 9.6]]), -1.75, -1.15, { back: 1, bias: -0.3, w: W1(q) }); ext(m([[2.5, 2.0], [3.5, 2.0], [4.9, 7.2], [4.9, 10.4], [3.35, 7.4]]), -1.65, -1.1, { back: 1, wing: 1, bias: -0.2, w: W2(q) }); ext(m([[3.4, 1.7], [4.2, 1.7], [6.5, 4.9], [7.0, 7.2], [4.9, 5.4]]), -1.55, -1.05, { back: 1, wing: 1, bias: -0.1, w: W3(q) }); }
    ext([[-1.55, 2.6], [1.55, 2.6], [1.75, 11.2], [0, 17.6], [-1.75, 11.2]], -1.7, -1.0, { back: 1, bias: -0.35 });
    ext([[-1.05, 5.4], [0, 4.2], [1.05, 5.4], [1.1, 10.4], [0, 13.6], [-1.1, 10.4]], -1.0, -0.86, { back: 1, bias: 0.1, inlay: 1 });
    const TIPS = [[0, -1.35, ZQ(17.9)], ...[1, -1].flatMap((q) => [swing([2.5 * q, -1.45, ZQ(14.5)], W1(q)), swing([4.95 * q, -1.4, ZQ(10.7)], W2(q)), swing([7.05 * q, -1.3, ZQ(7.4)], W3(q))]), [2.15, 1.45, 4.4], [-2.15, 1.45, 4.4]], CAM = [0, C, S], LIT = [-0.42, 0.5, 0.76];
    for (const P of PCS) { P.c = [0, 1, 2].map((k) => P.v.reduce((q, v) => q + v[k], 0) / P.v.length); }
    const place = (I, p) => { const st = I.st, o = st.O, y = st.ty, rx = Math.sin(y), ry = -Math.cos(y), fx = Math.cos(y), fy = Math.sin(y); return [o[0] + p[0] * rx + p[1] * fx, o[1] + p[0] * ry + p[1] * fy, o[2] + p[2]]; };
    function throne(ctx, I, h, front) {
      const st = I.st, sky = SKY(), x0 = st.O[0], y0 = BY(st.O[1], st.O[2]), pat = st.pat || (st.pat = ctx.createPattern(sky, 'repeat')), k = 18 / 460; pat.setTransform(new DOMMatrix([k, 0, 0, k, x0 - 9 + Math.sin(I.t * 0.05) * 2, y0 - 13 + I.t * 0.04]));
      if (!front) st.pol = []; const L = PCS.map((P) => { const c = place(I, P.c); return { P, c, key: P.dais ? -90 + P.dais : c[1] + (P.bias || 0) }; }).sort((a, b) => a.key - b.key); ctx.lineJoin = 'round';
      for (const { P, c } of L) {
        const fr = !P.dais && !!(!P.back || P.wing) && !P.seat && c[1] - h.y > 1.05; if (fr !== front) continue; const bo = st.build ? st.build(P) : null; if (bo && !(bo[3] > 0)) continue; const W = P.v.map((v) => { const w = place(I, v); return bo ? [0, 1, 2].map((j) => c[j] + bo[j] + (w[j] - c[j]) * bo[3]) : w; }); if (bo) for (let j = 0; j < 3; j++) c[j] += bo[j];
        for (const f of P.f) {
          const a = W[f[0]], b = W[f[1]], d = W[f[2]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map((q) => q / l); const m = [0, 1, 2].map((j) => f.reduce((q, i) => q + W[i][j], 0) / f.length - c[j]); if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) n = n.map((q) => -q); if (n[1] * CAM[1] + n[2] * CAM[2] <= 0.01) continue;
          const li = Math.max(0, n[0] * LIT[0] + n[1] * LIT[1] + n[2] * LIT[2]); ctx.beginPath(); f.forEach((i, q) => (q ? ctx.lineTo(W[i][0], BY(W[i][1], W[i][2])) : ctx.moveTo(W[i][0], BY(W[i][1], W[i][2])))); ctx.closePath();
          ctx.fillStyle = '#0a0824'; ctx.fill(); ctx.globalAlpha = P.inlay ? 0.95 : 0.6; ctx.fillStyle = pat; ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = li < 0.55 ? `rgba(4,3,22,${(0.7 * (0.55 - li)) / 0.55})` : `rgba(170,190,255,${(li - 0.55) * (P.inlay ? 0.7 : 0.34)})`; ctx.fill(); if (st.pol) st.pol.push([f.map((i) => [W[i][0], BY(W[i][1], W[i][2])]), front, P.step || 0, P.inlay || 0]);
          ctx.strokeStyle = P.step ? '#a8823e' : '#d8a848'; ctx.lineWidth = 0.075; ctx.stroke(); ctx.strokeStyle = '#ffeec0'; ctx.lineWidth = 0.025; ctx.stroke();
        }
      }
    }
    // a new moon, on the highest spire
    const MOON = () => F.canvas('atmoon', 150, 150, (g) => { g.translate(75, 75); g.beginPath(); g.arc(0, 0, 62, -0.62, Math.PI + 0.62); g.arc(0, -27, 51.5, Math.PI + 0.28, -0.28, true); g.closePath(); const q = g.createLinearGradient(-50, -20, 50, 60); q.addColorStop(0, '#fffdf0'); q.addColorStop(0.5, '#ffe2a0'); q.addColorStop(1, '#f0b860'); g.fillStyle = q; g.fill(); g.strokeStyle = '#6a4416'; g.lineWidth = 2.5; g.stroke(); });
    // its edges burn in the dark
    function edges(ctx, I, h, pass) {
      const L = I.st.pol; if (!L) return; const f = pass === 'front', dk = h.preview ? 0.8 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0, p = 0.85 + 0.15 * Math.sin(I.t * 1.7); K.add(ctx); ctx.lineJoin = 'round';
      for (const st of [0, 1]) { ctx.beginPath(); for (const [P, fr, step] of L) { if (fr !== f || step !== st) continue; P.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); } const k = st ? 0.6 : 1; ctx.strokeStyle = `rgba(255,160,50,${(0.06 + 0.2 * dk) * p * k})`; ctx.lineWidth = 0.34; ctx.stroke(); ctx.strokeStyle = `rgba(255,216,130,${(0.1 + 0.6 * dk) * p * k})`; ctx.lineWidth = 0.07; ctx.stroke(); }
      if (!f) for (const [P, , , inl] of L) if (inl) { ctx.fillStyle = `rgba(110,130,255,${0.1 + 0.16 * dk})`; ctx.beginPath(); P.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.fill(); }
      K.norm(ctx);
    }
    // ---- the court: six standing stones, each with its star, going slowly round you
    const OB = [[0, 0, 1.7], [0.42, 0, 0], [0, 0.42, 0], [-0.42, 0, 0], [0, -0.42, 0], [0, 0, -1.3]], OF = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1], [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]], obAt = (I, i) => { const a = (i / 6) * TAU + I.t * 0.13, o = I.st.O; return [o[0] + Math.cos(a) * 7, o[1] + Math.sin(a) * 5.8, o[2] + 2.9 + 0.35 * Math.sin(I.t * 0.9 + i * 1.7)]; };
    function court(ctx, I, h, front) {
      ctx.lineJoin = 'round'; for (let i = 0; i < 6; i++) { const p = obAt(I, i); if ((p[1] >= h.y) !== front) continue; const w = I.t * 0.5 + i, c = Math.cos(w), n = Math.sin(w), Q = OB.map((q) => [p[0] + q[0] * c - q[1] * n, p[1] + q[0] * n + q[1] * c, p[2] + q[2]]);
        for (const f of OF) { const [A0, B0, D0] = f.map((k) => Q[k]), u = [0, 1, 2].map((k) => B0[k] - A0[k]), v = [0, 1, 2].map((k) => D0[k] - A0[k]); let N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...N) || 1, m = [0, 1, 2].map((k) => (A0[k] + B0[k] + D0[k]) / 3 - p[k]); N = N.map((q) => q / l); if (N[0] * m[0] + N[1] * m[1] + N[2] * m[2] < 0) N = N.map((q) => -q); if (N[1] * C + N[2] * S < 0) continue; const li = Math.max(0, N[0] * LIT[0] + N[1] * LIT[1] + N[2] * LIT[2]); ctx.fillStyle = A.toHex(A.mix('#0a0824', '#5a62c8', li * li)); ctx.beginPath(); for (const q of [A0, B0, D0]) ctx.lineTo(q[0], BY(q[1], q[2])); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#e6b95c'; ctx.lineWidth = 0.05; ctx.stroke(); } }
    }
    // ---- the unnamed stars, joined up: a net of them on every side, turning as one
    const ST = [], LN = []; { const r = K.rng(66), n = 34; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, a = i * 2.39996; ST.push([Math.cos(a) * (6.2 + 1.3 * r()), Math.sin(a) * (5 + 1.1 * r()), 3.4 + u * 13.6, 0.3 + 0.45 * r() * r(), r() * TAU]); } ST.forEach((p, i) => { const N = ST.map((q, j) => [j, Math.hypot(p[0] - q[0], p[1] - q[1], (p[2] - q[2]) * 0.8)]).filter((q) => q[0] > i).sort((a, b) => a[1] - b[1]).slice(0, i % 3 ? 1 : 2); for (const [j, d] of N) if (d < 7) LN.push([i, j]); }); }
    function stars(ctx, I, h, pass) {
      const f = pass === 'front', st = I.st, t = I.t, o = st.O, c = Math.cos(t * 0.07), n = Math.sin(t * 0.07), P = ST.map((p) => [o[0] + p[0] * c - p[1] * n * 1.2, o[1] + p[0] * n * 0.83 + p[1] * c, o[2] + p[2] + 0.2 * Math.sin(t * 0.5 + p[4] * 2)]), Y = P.map((p) => BY(p[1], p[2])); K.add(ctx);
      ctx.lineWidth = 0.06; LN.forEach(([a, b], i) => { if ((P[a][1] + P[b][1] >= 2 * h.y) !== f) return; const w = Math.pow(0.5 + 0.5 * Math.sin(t * 1.1 + i * 2), 2); ctx.strokeStyle = `rgba(150,180,255,${0.3 + 0.6 * w})`; ctx.lineWidth = 0.05 + 0.07 * w; ctx.beginPath(); ctx.moveTo(P[a][0], Y[a]); ctx.lineTo(P[b][0], Y[b]); ctx.stroke(); });
      const G = V.tex('glint', '#ffffff'), D = V.tex('glow', '#7a94ff'); ST.forEach((p, i) => { if ((P[i][1] >= h.y) !== f) return; const s = p[3] * (1.5 + 0.4 * Math.sin(t * 2 + p[4] * 3)); ctx.drawImage(D, P[i][0] - s, Y[i] - s, s * 2, s * 2); ctx.drawImage(G, P[i][0] - s, Y[i] - s, s * 2, s * 2); });
      K.norm(ctx);
    }
    // a lamp on every point of it, and a star on every stone
    function lamps(ctx, I, h, pass) {
      const f = pass === 'front', t = I.t, G = V.tex('glint', '#ffffff'); K.add(ctx); const put = (x, y, s, c) => { const im = V.tex('glow', c); ctx.drawImage(im, x - s * 1.4, y - s * 1.4, s * 2.8, s * 2.8); ctx.drawImage(G, x - s, y - s, s * 2, s * 2); };
      if (!f) TIPS.forEach((p, i) => { if (!i) return; const w = place(I, p); put(w[0], BY(w[1], w[2]), (i > 6 ? 0.7 : 1.05) * (1 + 0.16 * Math.sin(t * 2.2 + i)), i > 6 ? '#ffb850' : '#7a94ff'); });
      for (let i = 0; i < 6; i++) { const p = obAt(I, i); if ((p[1] >= h.y) !== f) continue; put(p[0], BY(p[1], p[2] + 2.4), 1.15 + 0.2 * Math.sin(t * 2.6 + i * 2), i % 2 ? '#ffb850' : '#8a7aff'); } K.norm(ctx);
    }
    // the map of them all, on the floor
    V.def('starmap', (g, c, v, N) => { const m = N / 2, U = m * 0.96, r = K.rng(12), ln = (f, w) => { for (const [k, al, q] of [[4.5, 0.12, 0], [2.2, 0.3, 0.1], [0.9, 0.95, 0.5]]) { g.strokeStyle = V.rgba(V.hot(c, q), al); g.lineWidth = w * k; f(); g.stroke(); } }; g.translate(m, m);
      for (const [k, w] of [[1, 2], [0.94, 0.8], [0.7, 1.4], [0.42, 1.2]]) ln(() => { g.beginPath(); g.arc(0, 0, U * k, 0, TAU); }, w); ln(() => { g.beginPath(); g.ellipse(U * 0.18, 0, U * 0.68, U * 0.6, 0.3, 0, TAU); }, 0.8);
      ln(() => { g.beginPath(); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.moveTo(Math.cos(a) * U * 0.42, Math.sin(a) * U * 0.42); g.lineTo(Math.cos(a) * U * 0.94, Math.sin(a) * U * 0.94); } }, 0.6);
      ln(() => { g.beginPath(); for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU, q = i % 6 ? 0.97 : 0.9; g.moveTo(Math.cos(a) * U * q, Math.sin(a) * U * q); g.lineTo(Math.cos(a) * U, Math.sin(a) * U); } }, 0.8);
      for (let i = 0; i < 12; i++) { const a0 = (i / 12) * TAU, P = []; for (let k = 0; k < 4 + (i % 3); k++) { const a = a0 + 0.08 + r() * 0.36, d = U * (0.47 + 0.42 * r()); P.push([Math.cos(a) * d, Math.sin(a) * d]); } ln(() => { g.beginPath(); P.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); }, 0.7); for (const p of P) { const q = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], 7); q.addColorStop(0, V.rgba(V.hot(c, 0.95), 1)); q.addColorStop(0.35, V.rgba(c, 0.8)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.fillRect(p[0] - 7, p[1] - 7, 14, 14); } } }, { size: 420 });
    const TOP = (I) => place(I, [0, -1.35, 17.6]), BASE = (I) => I.st.O, BZ = (z) => (I) => { const o = I.st.O; return [o[0], o[1], o[2] + z]; }, B = (z) => (I, h) => [h.x, h.y, h.z + z], NIGHT = ['#6a7cff', '#8a5aff', '#4a5af0', '#b07aff'], COURT = ['#c8d4ff', '#6a7cff', '#4a2ae0', '#1c1080'], STARC = ['#ffffff', '#b8ccff', '#ffe0a0', '#d0b0ff'];
    // light poured out of the moon, down past you on every side, into the map
    const pour = (i) => { const an = (I) => (i / 5) * TAU + 0.6 + I.t * 0.1; return { hq: i % 2, kind: 'beam', tex: 'starriver', v: i % 2, tile: 4, scroll: 3.4, seg: 18, from: (I) => TOP(I), mid: (I) => { const o = I.st.O, a = an(I) - 0.7; return [o[0] + Math.cos(a) * 9, o[1] + Math.sin(a) * 7.4, o[2] + 15]; }, to: (I) => { const o = I.st.O, a = an(I); return [o[0] + Math.cos(a) * 6.8, o[1] + Math.sin(a) * 5.6, o[2] + 0.1]; }, width: [0.5, 1.3, 1.9], color: ['#ffe8b8', '#8a94ff', '#6a5aff'], alpha: [0.8, 0.5, 0.5, 0.2] }; };
    // ---- the pieces its effects are made of
    {
      const V = A.FX.V;
      V.def('startail', (g, c, v, N) => { const m = N / 2, q = g.createLinearGradient(0, 0, N * 0.86, 0), r = K.rng(8); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(1, V.rgba(V.hot(c, 0.5), 0.9)); g.fillStyle = q; g.beginPath(); g.moveTo(0, m); g.lineTo(N * 0.84, m - N * 0.045); g.lineTo(N * 0.84, m + N * 0.045); g.closePath(); g.fill(); for (let i = 0; i < 12; i++) { const f = r(); g.fillStyle = V.rgba(V.hot(c, 0.7), f); g.fillRect(N * 0.8 * f, m + (r() - 0.5) * N * 0.2, 1.5, 1.5); } g.fillStyle = '#ffffff'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU, d = N * (k & 1 ? 0.035 : 0.15); g.lineTo(N * 0.84 + Math.cos(a) * d, m + Math.sin(a) * d); } g.closePath(); g.fill(); });
      V.def('orrery', (g, c, v, N) => { const m = N / 2, r = K.rng(7 + v * 11); g.translate(m, m); for (const [R, w, d] of [[0.94, 1.6, 0], [0.74, 1, 1], [0.52, 1.2, 0]]) { if (d) { for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU; g.fillStyle = V.rgba(V.hot(c, 0.5), 0.9); g.beginPath(); g.arc(Math.cos(a) * m * R, Math.sin(a) * m * R, 1.1, 0, TAU); g.fill(); } } else V.lit(g, c, w, 0.9, (q) => q.arc(0, 0, m * R, 0, TAU)); for (let k = 0; k < 2; k++) { const a = r() * TAU, x = Math.cos(a) * m * R * 0.985, y = Math.sin(a) * m * R * 0.985, s = N * (0.012 + 0.016 * r()), q = g.createRadialGradient(x - s * 0.4, y - s * 0.4, 0, x, y, s); q.addColorStop(0, '#ffffff'); q.addColorStop(1, V.rgba(k ? [255, 184, 80] : c, 1)); g.fillStyle = q; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); if (k) V.lit(g, [255, 210, 130], 0.9, 1, (p) => p.ellipse(x, y, s * 2, s * 0.6, a, 0, TAU)); } } }, { vars: 3, size: 320 });
      V.def('star8', (g, c, v, N) => { const m = N / 2, q = g.createRadialGradient(m, m, 0, m, m, m * 0.5); q.addColorStop(0, V.rgba(c, 0.7)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.fillRect(0, 0, N, N); for (const [L, o, h, w] of [[0.5, Math.PI / 4, 0.3, 0.05], [0.98, 0, 0.9, 0.045]]) { g.fillStyle = V.rgba(V.hot(c, h), 1); g.beginPath(); for (let k = 0; k < 4; k++) { const a = o + (k * TAU) / 4; g.lineTo(m + Math.cos(a) * m * L, m + Math.sin(a) * m * L); g.lineTo(m + Math.cos(a + Math.PI / 4) * N * w, m + Math.sin(a + Math.PI / 4) * N * w); } g.closePath(); g.fill(); } }, { size: 80 });
      // a fold of the northern lights, standing on the bottom edge
      V.def('curtain', (g, c, v, N) => { const r = K.rng(9 + v * 4); for (let i = 0; i < 56; i++) { const x = (i / 56) * N, f = i / 56, e = Math.sin(f * Math.PI), h = N * (0.45 + 0.5 * Math.abs(Math.sin(f * 7 + v * 2)) * (0.6 + 0.4 * r())), y = N * (0.96 - 0.06 * Math.sin(f * 9 + v)), q = g.createLinearGradient(0, y, 0, y - h), al = e * (0.4 + 0.6 * Math.pow(Math.sin(f * 16 + v * 3), 2)); q.addColorStop(0, V.rgba(V.hot(c, 0.6), 0)); q.addColorStop(0.07, V.rgba(V.hot(c, 0.6), al)); q.addColorStop(0.35, V.rgba(c, al * 0.6)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.fillRect(x, y - h, N / 56 + 0.6, h); } }, { vars: 3, size: 128 });
      V.lay('starhoop', (g, s, k, c, i) => { V.lit(g, c, 1, 0.8, (q) => { q.moveTo(-s, i & 1 ? s * 0.4 : -s * 0.4); q.lineTo(s, i & 1 ? -s * 0.4 : s * 0.4); }); const r = s * (i % 4 ? 0.13 : 0.3), q = g.createRadialGradient(s, 0, 0, s, 0, r * 2.4); q.addColorStop(0, '#ffffff'); q.addColorStop(0.3, V.rgba(V.hot(c, 0.4), 1)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.arc(s, i & 1 ? -s * 0.4 : s * 0.4, r * 2.4, 0, TAU); g.fill(); }, { n: 24, r0: 0.86, s0: 0.115, size: 288 });
      V.def('starriver', (g, c, v, N) => { const r = K.rng(23 + v * 9), P = []; for (let i = 0; i < 6; i++) P.push([((i + 0.5) / 6) * N, N * (0.3 + 0.4 * r())]); const q = g.createLinearGradient(0, N * 0.1, 0, N * 0.9); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.5, V.rgba(c, 0.34)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.fillRect(0, 0, N, N); V.lit(g, c, N * 0.012, 0.9, (p) => { p.moveTo(P[5][0] - N, P[5][1]); P.forEach((w) => p.lineTo(...w)); p.lineTo(P[0][0] + N, P[0][1]); }); const st = (x, y, s) => { const e = g.createRadialGradient(x, y, 0, x, y, s); e.addColorStop(0, '#ffffff'); e.addColorStop(0.3, V.rgba(V.hot(c, 0.5), 0.9)); e.addColorStop(1, V.rgba(c, 0)); g.fillStyle = e; g.fillRect(x - s, y - s, s * 2, s * 2); }; P.forEach((p, i) => st(p[0], p[1], N * (i % 3 ? 0.045 : 0.08))); for (let i = 0; i < 30; i++) { const x = N * (0.03 + 0.94 * r()); st(x, N * (0.16 + 0.68 * r()), N * 0.016); } }, { vars: 2, size: 160 });
    }
    const atVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const f = pass === 'solidFront'; if (!f) court(ctx, I, h, false); throne(ctx, I, h, f); if (f) court(ctx, I, h, true); if (!f) { const w = TOP(I), r = 1.6, y = BY(w[1], w[2]) + 0.08 * Math.sin(I.t * 1.2); ctx.save(); ctx.translate(w[0], y); ctx.scale(0.35 + 0.65 * Math.abs(Math.sin(I.st.ty)), 1); ctx.drawImage(MOON(), -r, -r, r * 2, r * 2); ctx.restore(); } } },
      { on: 1, kind: 'draw', draw: edges },
      { on: 1, kind: 'draw', draw: lamps },
      // behind it all
      { lo: 1, hq: 1, kind: 'glow', side: -1, at: BZ(8), r: 9.4, color: '#3a2ae0', alpha: 0.34, pulse: [0.05, 1.1] },
      // the moon is where the light is
      { lo: 2, kind: 'glow', side: -1, at: TOP, tex: 'star8', r: 5, spin: 0.12, color: '#ffb850', alpha: 0.8, pulse: [0.12, 1.8] },
      { kind: 'glow', side: -1, at: TOP, tex: 'halo', v: 0, r: 2.9, spin: -0.2, color: '#ffd890', alpha: 0.85, pulse: [0.08, 1.3] },
      ...[0, 1, 2, 3, 4].map(pour),
      { kind: 'draw', draw: stars },
      // wandering stars
      { kind: 'orbit', n: 3, at: BZ(7.6), r: [7.2, 6.6, 7.4], tilts: [0.7, -0.85, 1.2], yaws: [0.3, 1.9, 2.8], speeds: [1.2, -1.45, 1.05], bob: 0.4, trail: { ribbon: 1, tex: 'starriver', tile: 3.4, time: 1.2, width: [0.35, 0.85, 0.55, 0.25, 0], color: ['#fff0d0', '#ffc060', '#7a6aff', '#3a2ae0'], alpha: [0.95, 0.85, 0.5, 0.2, 0] }, draw: (ctx, p, i, I) => { const x = p[0], y = BY(p[1], p[2]), r = 1.5; K.add(ctx); ctx.drawImage(V.tex('glow', '#ffb850'), x - r, y - r, r * 2, r * 2); ctx.save(); ctx.translate(x, y); ctx.rotate(I.t * 1.6 + i); ctx.drawImage(V.tex('star', '#fff6e0'), -r * 0.6, -r * 0.6, r * 1.2, r * 1.2); ctx.restore(); } },
      { local: 1, at: BZ(13), shape: { k: 'shell', r: 7, r0: 4 }, rate: 1.7, life: [0.6, 0.9], speed: [13, 18], dir: [-0.7, 0.1, -0.7], tex: 'startail', stretch: 0.2, maxLen: 4.4, size: [0.1, 0.2, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#c8dcff'] },
      // the floor: the map, turning, and night burning round the edge of it
      { lo: 2, kind: 'draw', draw: (ctx, I, h, pass) => { if (pass !== 'back') return; const o = I.st.O; ctx.save(); K.ground(ctx, o[0], o[1], h.z); K.add(ctx); for (const [r, w, a, c] of [[7.8, 0.09, 0.8, '#7a84ff'], [5.2, -0.13, 0.42, '#ffb850']]) { ctx.save(); ctx.rotate(I.t * w); ctx.globalAlpha = a; ctx.drawImage(V.tex('starmap', c), -r, -r, r * 2, r * 2); ctx.restore(); } K.norm(ctx); ctx.restore(); } },
      { at: BASE, shape: { k: 'cyl', r: 6.8, r0: 2.4, h: 4 }, rate: 20, life: [0.9, 1.6], speed: [5, 9], dir: 'up', tex: 'startail', stretch: 0.17, maxLen: 3, size: [0.06, 0.13, 0.04], alpha: [0, 0.8, 0], pick: ['#c8d4ff', '#8a8cff', '#ffd890'] },
      // you: a little light, for whoever sits in the middle of it
      { at: B(3), shape: { k: 'sphere', r: 1 }, burst: { n: 9, every: [0.6, 1.2] }, life: [0.6, 1.1], speed: [5, 11], drag: 1.8, tex: 'startail', stretch: 0.12, maxLen: 2, size: [0.1, 0.09, 0.02], alpha: [1, 1, 0], pick: ['#ffe0a0', '#a8b8ff'] },
      ...[-1, 1].map((s) => ({ hq: 1, kind: 'trail', ribbon: 1, tex: 'starriver', tile: 3.4, at: (I, h) => K.hand(h, s), time: 0.55, width: [0.1, 0.36, 0.18, 0], color: s < 0 ? ['#ffe0a0', '#ff9a40'] : ['#c8d4ff', '#5a5aff'], alpha: [0.75, 0.45, 0] })),
      // rings of the great instrument, each tipped its own way, their planets going round
      { lo: 2, local: 1, at: BZ(6.6), flat: [0.3, 1.15], rate: 0.3, prewarm: 7, life: [5, 6.4], tex: 'orrery', size: [6.4, 7.2, 7.6], alpha: [0, 0.8, 0.7, 0], spin: [-0.5, 0.5], rot: [0, TAU], pick: ['#8a9aff', '#ffc060', '#b08aff'] },
      // northern lights standing round the edge of the floor
      { local: 1, at: (I) => { const o = I.st.O; return [o[0], o[1], o[2] + 1.6]; }, shape: { k: 'ring', r: 7, r0: 6.6, even: 1 }, rate: 8, prewarm: 4, life: [2.6, 4], speed: [0, 0.2], dir: 'up', orbit: 0.16, tex: 'curtain', size: [1.5, 1.8, 1.9], sj: [0.8, 1.3], alpha: [0, 0.62, 0.55, 0], pick: ['#4a8aff', '#8a5aff', '#3ae0c0', '#b06aff'] },
      { local: 1, at: BZ(8), shape: { k: 'sphere', r: 7.2, fz: 1.1 }, rate: 20, prewarm: 2, life: [1.4, 2.8], speed: [0.1, 0.4], dir: 'up', tex: 'star8', size: [0.05, 0.62, 0.05], sj: [0.5, 1.6], alpha: [0, 1, 0], pick: STARC },
      { at: TOP, shape: { k: 'sphere', r: 0.8 }, rate: 13, life: [1.4, 2.6], speed: [1, 3], acc: [0, 0, -3.4], spread: 1, dir: 'out', tex: 'star8', size: [0.2, 0.46, 0.05], sj: [0.5, 1.4], alpha: [0, 1, 0.9, 0], pick: ['#fff0c0', '#ffc870', '#c8d0ff'] },
      { lo: 2, local: 1, at: BZ(0.12), flat: [0, 0], rate: 0.5, prewarm: 3, life: [2.8, 3.4], tex: 'starhoop', size: [1.4, 5.6, 8.2], alpha: [0, 1, 0.7, 0], spin: [0.1, 0.24], rot: [0, TAU], pick: ['#ffd890', '#8a8cff'] },
      { at: B(3), shape: { k: 'body' }, rate: 9, life: [0.8, 1.6], speed: [0.6, 1.6], dir: 'up', spread: 0.3, tex: 'star8', size: [0.05, 0.34, 0.05], sj: [0.6, 1.4], alpha: [0, 1, 0], pick: ['#ffe0a0', '#a8b8ff', '#ffffff'] },
      { at: BASE, shape: { k: 'disk', r: 4.6 }, rate: 46, life: [1, 2.2], speed: [0.3, 1.2], dir: 'up', tex: 'star8', size: [0.4, 0.55, 0], sj: [0.5, 1.6], alpha: [0, 1, 0], pick: STARC, when: (I) => I.st.mv },
    ];
    SIG.astralthrone = {
      vfx: atVfx,
      soft: 1,
      reach: { rx: 10.5, up: 24, dn: 8, mv: 3.5 },
      plateZ: 24.4,
      occlude(ctx, I) { const L = I.st.pol; if (!L) return; ctx.fillStyle = 'rgba(0,0,0,0.92)'; ctx.beginPath(); for (const [P] of L) { P.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); } ctx.fill('nonzero'); },
      view: { k: 0.42, y: -4.8 },
      init(I, st) { st.sit = 0; st.still = 0; st.ty = Math.PI / 2; st.mv = 0; st.gap = 0; st.O = [0, 0, 0]; st.pat = null; },
      tint() { return { c: [214, 226, 255], k: 0.42, e: 0.04 }; },
      light() { return { r: 18, c: '#8a94ff', f: 0.95, g: 0.36 }; },
      // seated: one leg over the other, an arm along the rest, chin on the other hand, looking round the court
      pose(I) {
        const s = K.ease(I.st.sit || 0), t = I.t; if (s < 0.02) return null;
        const cur = (I.mant && I.mant.cur) || {}, o = {}, mix = (k, v) => { o[k] = (cur[k] || 0) * (1 - s) + v * s; };
        mix('legL', 1.5); mix('legR', 1.25); mix('legLside', 0.1); mix('legRside', -0.28); mix('legRturn', 0.3); mix('armL', 0.55); mix('armLside', 0.12); mix('armR', 1.35 + Math.sin(t * 0.9) * 0.04); mix('armRside', 0.42);
        mix('dz', 1.42); mix('lean', -0.06); mix('roll', 0.05); mix('look', 0.08 + Math.sin(t * 0.5) * 0.05); mix('bob', 0); o.headYaw = Math.sin(t * 0.37) * 0.45 * s; return o;
      },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12; st.still = mv ? 0 : st.still + dt; st.mv += ((mv ? 1 : 0) - st.mv) * Math.min(1, dt * 4);
        // it turns as you turn, but never puts its back to you: facing away, you stand before it
        let d = ((h.yaw === undefined ? Math.PI / 2 : h.yaw) - Math.PI / 2) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; const away = Math.abs(d) > 1.75, to = Math.PI / 2 + (away ? Math.sign(d) * (Math.PI - Math.abs(d)) * 0.6 : Math.max(-1.05, Math.min(1.05, d))); st.ty += (to - st.ty) * Math.min(1, dt * 5);
        const sit = st.still > 0.45 && !away ? 1 : 0; st.sit = sit ? Math.min(1, st.sit + dt * 0.95) : Math.max(0, st.sit - dt * 3.5);
        // walking, it follows a few steps behind, up the screen, off the ground
        const g = sit ? 0 : mv || away ? 1 : 0.8; st.gap += (g - st.gap) * Math.min(1, dt * 3.4); st.O = [h.x, h.y - 2.3 * st.gap, h.z + 0.25 * st.gap * (1 + 0.5 * Math.sin(I.t * 2))];
      },
      ground(ctx, I, h) { const B0 = A.Biomes, dk = h.preview ? 1 : B0 && B0.darkness ? B0.darkness() : 1, o = I.st.O; ctx.save(); K.ground(ctx, o[0], o[1] - 1, h.z); const g = ctx.createRadialGradient(0, 0, 2.5, 0, 0, 12); g.addColorStop(0, `rgba(6,6,40,${0.2 + 0.46 * dk})`); g.addColorStop(0.6, `rgba(6,6,36,${0.12 + 0.32 * dk})`); g.addColorStop(1, 'rgba(4,4,28,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill(); ctx.translate(0, 1); K.add(ctx); K.glow(ctx, '#4a4aff', 0, 0, 7.6, 0.4); K.norm(ctx); ctx.restore(); },
      back() {}, front() {},
      // its pieces, for its cutscene
      parts: { PCS, TIPS, place, throne, edges, lamps, stars, court, TOP, MOON, ST, LN },
    };
  }

  // =====================================================================
  // PARADISE LOST — fell from heaven, kept the wings. You kneel where you landed, and the ground is
  // still split open and burning from it. The feathers nearest your back are white yet; the long ones
  // are black and alight, and one wing is broken. Your halo hangs behind your head, snapped, dripping.
  // Others are still falling, down and round and into the ground. From far above one last shaft of
  // clean light finds you; every few seconds it flares, and you reach for it. It is red down here.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V, PER = 9, FLARE = 6.2;
    // ---- feathers: n 0 burnt through, 1 scorched, 2 still white
    const QUILL = (n) => F.canvas('plquill' + n, 210, 54, (g, W, H) => {
      const m = H / 2, rr = K.rng(60 + n), P = [[3, m - 3]]; const top = (x) => m - (n === 2 ? 20 : 22) * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + x * 0.86)), 0.6), bot = (x) => m + (n === 2 ? 19 : 20) * Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + x * 0.88)), 0.6), tear = n === 2 ? 0 : n ? 5 : 11;
      for (let i = 1; i <= 16; i++) { const x = i / 17; P.push([x * W, top(x) + (i > 4 && i % 2 ? rr() * tear : 0)]); } P.push([W - 5, m]); for (let i = 16; i >= 1; i--) { const x = i / 17; P.push([x * W, bot(x) - (i > 4 && i % 2 ? rr() * tear : 0)]); } P.push([3, m + 3]);
      const path = () => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); }, lg = g.createLinearGradient(0, 0, W, 0);
      for (const [k, c] of [[[0, '#6a4032'], [0.35, '#33201c'], [0.62, '#4a1c10'], [0.8, '#c03a0c'], [0.95, '#ff8a1e'], [1, '#ffe08a']], [[0, '#d8bfa0'], [0.35, '#8a5a40'], [0.66, '#4a2016'], [0.86, '#c8440e'], [1, '#ffc050']], [[0, '#ffffff'], [0.55, '#fff0d8'], [0.85, '#dca06a'], [1, '#7a3418']]][n]) lg.addColorStop(k, c);
      path(); g.fillStyle = lg; g.fill(); g.save(); g.clip();
      for (let x = 6; x < W; x += 5) { g.lineWidth = 1; g.strokeStyle = n === 2 ? 'rgba(140,90,50,0.25)' : x % 3 ? 'rgba(0,0,0,0.4)' : 'rgba(255,150,70,0.18)'; g.beginPath(); g.moveTo(x, m); g.quadraticCurveTo(x + 14, m - 8, x + 24, m - 27); g.moveTo(x, m); g.quadraticCurveTo(x + 14, m + 8, x + 24, m + 27); g.stroke(); }
      // it still burns, inside
      if (n < 2) for (let i = 0; i < 9 - n * 3; i++) { let x = W * (0.3 + 0.6 * rr()), y = m + (rr() - 0.5) * 26; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += 4 + rr() * 9; y += (rr() - 0.5) * 12; g.lineTo(x, y); } g.strokeStyle = 'rgba(255,90,10,0.55)'; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#ffcf6a'; g.lineWidth = 1; g.stroke(); }
      const sh = g.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(255,235,210,0.3)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)'); sh.addColorStop(0.54, 'rgba(0,0,0,0.35)'); sh.addColorStop(1, 'rgba(0,0,0,0.12)'); g.fillStyle = sh; g.fillRect(0, 0, W, H); g.restore();
      path(); g.strokeStyle = n === 2 ? 'rgba(120,70,34,0.8)' : 'rgba(255,130,40,0.75)'; g.lineWidth = n === 2 ? 1.8 : 1.4; g.stroke(); g.strokeStyle = n === 2 ? '#fffaf0' : '#f0a860'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, m); g.quadraticCurveTo(W * 0.5, m - 2, W - 12, m); g.stroke();
    });
    // the bone of each wing: one whole, one that broke when you landed
    const mk = (ARM, a0, a1, L, gone) => { const at = (s) => { const a = 1 - s, b = [a * a * a, 3 * a * a * s, 3 * a * s * s, s * s * s]; return [0, 1].map((k) => b.reduce((q, w, i) => q + w * ARM[i][k], 0)); }, fl = [], cv = []; for (let i = 0; i < 14; i++) { if (gone.includes(i)) continue; const s = 0.05 + 0.95 * (i / 13); fl.push({ s, p: at(s), a: a0 + (a1 - a0) * Math.pow(s, 1.3), len: (2.3 + L * Math.sin(0.35 + s * 2.2)) * (0.86 + 0.28 * A.hash(i * 3.3 + L)), w: 0.76 + 0.1 * s, i }); } for (let i = 0; i < 10; i++) { const s = 0.02 + 0.74 * (i / 9); cv.push({ s, p: at(s), a: a0 + 0.1 + (a1 - a0) * 0.9 * Math.pow(s, 1.25), len: 1.25 + 0.65 * s, w: 0.6, i }); } return { ARM, fl, cv }; };
    const WHOLE = mk([[0.1, 0.2], [0.8, 3.0], [3.0, 4.4], [5.6, 3.3]], -1.72, -0.12, 1.9, []), BROKE = mk([[0.1, 0.2], [1.2, 2.9], [3.1, 3.2], [4.3, 0.9]], -1.8, -1.15, 1.3, [5, 9, 12]);
    // the great pair, and a small burnt one under it
    const wingFrame = (I, h, side, lo) => { const st = I.st, b = K.chest(h, -0.42, 0.35), op = st.op, wh = st.pure !== undefined; if (lo) return { W: K.wingPlane({ x: b[0], y: b[1], yaw: h.yaw }, side, b[2] - 0.5, { sweep: 0.85 - op * 0.2, v: 1.2, back: 0.2, spread: 0.26 }), sc: 0.98 + 0.06 * op, rot: -0.62 + 0.12 * op + 0.04 * Math.sin(I.t * 1.2 + side + 1) + st.mv * 0.16 * Math.sin(I.t * 5.2 - 0.7), M: side > 0 && !wh ? BROKE : WHOLE }; return { W: K.wingPlane({ x: b[0], y: b[1], yaw: h.yaw }, side, b[2], { sweep: 0.36 - op * 0.3 + st.mv * 0.35, v: 1.2, back: 0.24, spread: 0.3 }), sc: (side > 0 ? 1.24 : 1.36) * (0.94 + 0.1 * op), rot: (side > 0 ? 0.02 : -0.06) + 0.16 * (op - 0.5) + 0.04 * Math.sin(I.t * 1.2 + side) + st.mv * 0.22 * Math.sin(I.t * 5.2), M: side > 0 || wh ? WHOLE : BROKE }; };
    // before the fall they are white, and they burn in from the tips: st.pure is how far out they're white yet
    function wings(ctx, I, h, front) {
      const t = I.t, pu = I.st.pure, qn = (e, n) => (pu !== undefined && e.s <= pu ? 2 : n); for (const [side, lo] of [[-1, 1], [1, 1], [-1, 0], [1, 0]]) {
        const f = wingFrame(I, h, side, lo), M = f.M; if (f.W.front !== front) continue; ctx.save(); ctx.transform(...f.W.m); ctx.scale(f.sc, f.sc); ctx.rotate(f.rot);
        for (const e of M.fl) { ctx.save(); ctx.translate(e.p[0], e.p[1]); ctx.rotate(e.a + Math.sin(t * 1.7 - e.i * 0.45) * 0.03); ctx.drawImage(QUILL(qn(e, e.i % 4 === 1 ? 1 : 0)), 0, -e.w / 2, e.len, e.w); ctx.restore(); }
        for (const e of M.cv) { ctx.save(); ctx.translate(e.p[0], e.p[1]); ctx.rotate(e.a + Math.sin(t * 1.7 - e.i * 0.5) * 0.025); ctx.drawImage(QUILL(qn(e, lo || e.i > 6 ? 1 : 2)), 0, -e.w / 2, e.len, e.w); ctx.restore(); }
        ctx.lineCap = 'round'; F.metal(ctx, (g) => { g.moveTo(...M.ARM[0]); g.bezierCurveTo(...M.ARM[1], ...M.ARM[2], ...M.ARM[3]); }, 0.19, ['#2a100a', '#6a3a26', '#c89a72', '#ffeccc']); ctx.restore();
      }
    }
    // a point of a wing, on the screen
    const onWing = (f, p) => { const c = Math.cos(f.rot), n = Math.sin(f.rot), x = (p[0] * c - p[1] * n) * f.sc, y = (p[0] * n + p[1] * c) * f.sc, m = f.W.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; };
    const HELL = ['#ffb060', '#ff3a1a', '#c0102a', '#4a0624'], BURN = ['#ffd8a0', '#ff6a2a', '#e01a2a', '#6a0a2a'], PALE = ['#ffffff', '#ffe8d8', '#ffd0c0'];
    // a halo of light, in three pieces that no longer meet
    V.def('snapped', (g, c, v, N) => {
      const m = N / 2, R = m * 0.8; g.translate(m, m); const seg = (a0, a1, dx, dy, rot) => { g.save(); g.translate(dx, dy); g.rotate(rot); for (const [w, al, h] of [[0.17, 0.12, 0], [0.09, 0.34, 0.1], [0.04, 1, 0.55]]) { g.strokeStyle = V.rgba(V.hot(c, h), al); g.lineWidth = m * w; g.beginPath(); g.arc(0, 0, R, a0, a1); g.stroke(); } for (let a = a0 + 0.08; a < a1 - 0.04; a += 0.13) { g.strokeStyle = V.rgba(V.hot(c, 0.3), 0.7); g.lineWidth = m * 0.012; g.beginPath(); g.moveTo(Math.cos(a) * R * 1.05, Math.sin(a) * R * 1.05); g.lineTo(Math.cos(a) * R * 1.16, Math.sin(a) * R * 1.16); g.stroke(); } for (const a of [a0, a1]) { const x = Math.cos(a) * R, y = Math.sin(a) * R, r = m * 0.13, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, V.rgba([255, 244, 220], 1)); q.addColorStop(0.4, V.rgba([255, 90, 40], 0.8)); q.addColorStop(1, V.rgba([255, 30, 30], 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } g.restore(); };
      seg(-0.62, 2.0, 0, 0, -0.02); seg(2.2, 4.3, -m * 0.05, m * 0.035, -0.09); seg(4.52, 5.36, m * 0.03, -m * 0.1, 0.16);
    }, { size: 256 });
    const SETS = [[-1, 1], [1, 1], [-1, 0], [1, 0]];
    // a point of a wing in the world: k of the way along feather e
    const wingPt = (I, h, side, lo, e, k) => { const f = wingFrame(I, h, side, lo), x0 = (e.p[0] + Math.cos(e.a) * e.len * k) * f.sc, y0 = (e.p[1] + Math.sin(e.a) * e.len * k) * f.sc, c = Math.cos(f.rot), n = Math.sin(f.rot), u = x0 * c - y0 * n, v = x0 * n + y0 * c, W = f.W, bz = K.chest(h, -0.42, 0.35)[2] - (lo ? 0.5 : 0); return [W.x0 + W.ox * u, W.y0 + W.oy * u, bz + 1.2 * v]; };
    const anyWing = (k0, k1) => (I, h) => { const q = SETS[Math.random() < 0.28 ? (Math.random() * 2) | 0 : 2 + ((Math.random() * 2) | 0)], M = q[0] > 0 ? BROKE : WHOLE, e = M.fl[(Math.random() * M.fl.length) | 0], p = wingPt(I, h, q[0], q[1], e, A.rnd(k0, k1)); return [[p[0] - h.x, p[1] - h.y, p[2] - h.z], [0, 0, 1]]; };
    const TIP = (side) => (I, h) => { const L = (side > 0 ? BROKE : WHOLE).fl; return wingPt(I, h, side, 0, L[L.length - 1], 0.95); };
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], HC = (I, h) => { const p = K.head(h); return [p[0], p[1] - 0.9, p[2] + 2.2]; }, moving = (I) => I.st.mv, still = (I) => 1 - I.st.mv, flare = (I) => (I.st.fl > 0.55 ? 1 : 0);
    // fire running out along the feathers, wave after wave
    function wingFire(ctx, I, h, pass) {
      const st = I.st, t = I.t, im = V.tex('tongue', '#ff2a14'), im2 = V.tex('tongue', '#ff8a3a'); K.add(ctx);
      for (const [side, lo] of SETS) { const f = wingFrame(I, h, side, lo); if (f.W.front !== (pass === 'front')) continue; ctx.save(); ctx.transform(...f.W.m); ctx.scale(f.sc, f.sc); ctx.rotate(f.rot); for (const e of f.M.fl) { if (e.s <= st.pure) continue; const w = Math.pow(Math.max(0, Math.sin(t * 2.9 - e.i * 0.45 - lo * 2)), 3); ctx.save(); ctx.translate(e.p[0], e.p[1]); ctx.rotate(e.a + Math.sin(t * 1.7 - e.i * 0.45) * 0.03); ctx.globalAlpha = Math.min(1, 0.3 + 0.55 * w + 0.35 * st.fl); ctx.drawImage(w > 0.4 ? im2 : im, e.len * 0.25, -e.w * 0.7, e.len * (0.9 + 0.2 * w), e.w * 1.4); ctx.restore(); } ctx.restore(); }
      ctx.globalAlpha = 1; K.norm(ctx);
    }
    // those still falling: from high up on one side, round, and into the ground
    const fallen = (I, h, i, a) => { const u = ((((a / TAU) * 0.34 + i / 3) % 1) + 1) % 1, w = a * 0.9 + i * 2.1 + u * 2.4, r = 7.4 - 2.6 * u; return [h.x + Math.cos(w) * r, h.y + Math.sin(w) * r * 0.86, h.z + 19 * Math.pow(1 - u, 1.25) + 0.1]; };
    const soul = (ctx, p, i, I) => { const x = p[0], y = BY(p[1], p[2]), r = 1.5; K.add(ctx); ctx.drawImage(V.tex('glow', '#ff5a3a'), x - r, y - r, r * 2, r * 2); ctx.save(); ctx.translate(x, y); ctx.rotate(I.t * 2 + i); ctx.drawImage(V.tex('flare', '#ff8a5a', i % 3), -r, -r, r * 2, r * 2); ctx.restore(); };
    // ---- the pieces its effects are made of
    {
      const V = A.FX.V;
      // light with a grain to it, like a feather seen edge-on
      V.def('quill', (g, c, v, N) => { const m = N / 2; g.lineCap = 'round'; for (let i = 0; i < 22; i++) { const f = i / 21, x = N * (0.04 + 0.8 * f), L = N * 0.13 * Math.sin(Math.PI * Math.min(1, f * 1.05)); g.strokeStyle = V.rgba(V.hot(c, 0.3 + 0.4 * f), 0.25 + 0.6 * f); g.lineWidth = N * 0.018; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + N * 0.08, m); g.lineTo(x - N * 0.02, m + d * L); g.stroke(); } } g.strokeStyle = V.rgba(V.hot(c, 0.9), 1); g.lineWidth = N * 0.03; g.beginPath(); g.moveTo(N * 0.05, m); g.lineTo(N * 0.98, m); g.stroke(); });
      const stem = (g, c, w, al, path) => { for (const [k, a, h] of [[2.6, 0.22, 0], [1, 1, 0], [0.3, 0.9, 0.5]]) { g.strokeStyle = V.rgba(V.hot(c, h), a * al); g.lineWidth = w * k; g.beginPath(); path(g); g.stroke(); } };
      V.lay('thorns', (g, s, k, c, i) => { stem(g, c, s * 0.34, k, (q) => { q.moveTo(-s * 1.1, s * 0.16 * (i & 1 ? 1 : -1)); q.quadraticCurveTo(0, s * 0.3 * (i & 1 ? -1 : 1), s * 1.1, s * 0.16 * (i & 1 ? 1 : -1)); }); for (const d of [-1, 1]) { const x = d * s * 0.35; g.fillStyle = V.rgba(V.hot(c, 0.16), k); g.beginPath(); g.moveTo(x - s * 0.26, 0); g.quadraticCurveTo(x, d * s * 0.3, x + s * 0.42, d * s * 1.05); g.quadraticCurveTo(x + s * 0.26, d * s * 0.3, x + s * 0.2, 0); g.closePath(); g.fill(); } }, { arms: 2, n: 17, turn: 3.7, r0: 0.38, r1: 0.88, s0: 0.055, s1: 0.1, fade: 'both', size: 300 });
      V.lay('briar', (g, s, k, c, i) => { const w = i & 1 ? 1 : -1; stem(g, c, s * 0.26, 1, (q) => { q.moveTo(-s, w * s * 0.5); q.quadraticCurveTo(0, -w * s * 0.7, s, w * s * 0.5); }); g.fillStyle = V.rgba(V.hot(c, 0.2), 1); g.beginPath(); g.moveTo(-s * 0.26, w * s * 0.1); g.lineTo(s * 0.35, w * s * 1.25); g.lineTo(s * 0.22, w * s * 0.1); g.closePath(); g.fill(); }, { n: 30, r0: 0.84, s0: 0.095, size: 300 });
      // three claws, down through the air
      V.def('claw', (g, c, v, N) => { const r = K.rng(2 + v * 5); for (let j = 0; j < 3; j++) { const x = N * (0.26 + 0.24 * j), y0 = N * (0.12 + 0.1 * Math.abs(j - 1)), y1 = N * (0.92 - 0.08 * Math.abs(j - 1)), w = N * 0.05; for (const [k, al, h] of [[2.1, 0.22, 0], [1, 1, 0.12], [0.4, 1, 0.85]]) { g.fillStyle = V.rgba(V.hot(c, h), al); g.beginPath(); const L = [], R = []; for (let i = 0; i <= 14; i++) { const f = i / 14, b = Math.sin(f * Math.PI) * w * k * (0.7 + 0.6 * r()), cx = x + Math.sin(f * 2.4) * N * 0.09 - f * N * 0.06, y = y0 + (y1 - y0) * f; L.push([cx - b, y]); R.unshift([cx + b, y]); } [...L, ...R].forEach((q) => g.lineTo(...q)); g.closePath(); g.fill(); } } }, { vars: 3, size: 160 });
      V.def('ash', (g, c, v, N) => { const r = K.rng(6 + v * 5), P = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, d = N * (0.2 + 0.27 * r()); P.push([N / 2 + Math.cos(a) * d, N / 2 + Math.sin(a) * d * 0.7]); } g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.closePath(); g.fillStyle = V.rgba(c, 1); g.fill(); g.strokeStyle = 'rgba(255,110,40,0.9)'; g.lineWidth = N * 0.05; g.beginPath(); P.slice(0, 3 + v).forEach((p) => g.lineTo(...p)); g.stroke(); }, { vars: 3 });
      // a drop, falling (it points the way it goes)
      V.def('drip', (g, c, v, N) => { const m = N / 2; g.fillStyle = V.rgba(V.hot(c, 0.1), 0.95); g.beginPath(); g.moveTo(0, m); g.quadraticCurveTo(N * 0.6, m - N * 0.06, N * 0.76, m - N * 0.16); g.arc(N * 0.8, m, N * 0.17, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(N * 0.6, m + N * 0.06, 0, m); g.fill(); g.fillStyle = V.rgba(V.hot(c, 0.85), 0.95); g.beginPath(); g.arc(N * 0.83, m - N * 0.05, N * 0.055, 0, TAU); g.fill(); });
      // cloth, or hair, or what is left of a robe
      V.def('fray', (g, c, v, N) => { const r = K.rng(31); g.lineCap = 'round'; for (let i = 0; i < 17; i++) { const y = N * (0.12 + (0.76 * i) / 16), e = 1 - Math.abs(i / 16 - 0.5) * 1.5, L = 0.35 + 0.6 * r(), x0 = r() * N, p = r() * 6; for (const w of [-N, 0, N]) { g.strokeStyle = V.rgba(V.hot(c, 0.7 * r() * e), 0.35 + 0.65 * e); g.lineWidth = N * (0.012 + 0.03 * r()); g.beginPath(); for (let k = 0; k <= 12; k++) g.lineTo(x0 + w + (k / 12) * L * N, y + Math.sin((k / 12) * TAU * L + p) * N * 0.035); g.stroke(); } } });
    }
    const plVfx = () => [
      // behind it all: red
      { lo: 1, hq: 1, kind: 'glow', side: -1, at: B(4), r: 9.4, color: '#d0101a', alpha: 0.3, pulse: [0.06, 1.4] },
      // above: what is left of heaven, and its light
      { lo: 2, kind: 'glow', side: -1, at: B(17.4), tex: 'flare', v: 1, r: 4.4, sy: 0.6, spin: 0.1, color: '#ffc8a0', alpha: 0.7, pulse: [0.14, 1.6] },
      ...[0, 1, 2].map((i) => ({ hq: i === 2 ? 1 : 0, kind: 'beam', side: -1, tex: 'flow', v: i % 2, tile: 9, scroll: 7 + i * 2, seg: 14, from: (I, h) => [h.x + (i - 1) * 0.9, h.y - 0.5, h.z + 17.6], to: (I, h) => [h.x + (i - 1) * 2.6 + 0.3 * Math.sin(I.t * 0.5 + i), h.y - 0.5, h.z], width: [1.3, 2.1, 3], color: ['#ffe8d0', '#ffc090', '#ff8a6a'], alpha: [0.75, 0.6, 0.35, 0.05] })),
      { local: 1, at: B(16), shape: { k: 'disk', r: 2.4 }, rate: 20, life: [1, 1.8], speed: [5, 9], dir: 'down', tex: 'quill', stretch: 0.17, maxLen: 3, size: [0.06, 0.13, 0.04], alpha: [0, 0.9, 0], pick: PALE },
      // the halo, and what runs out of the breaks in it
      { kind: 'glow', side: -1, at: HC, tex: 'snapped', v: 0, r: 3.9, spin: 0.12, color: '#ffa050', alpha: 1, pulse: [0.1, 6] },
      { at: HC, shape: { k: 'fn', fn: (I, h) => { const a = [-0.62, 2, 2.2, 4.3, 4.5, 5.4][(Math.random() * 6) | 0] + I.t * 0.12, r = 3.1; return [[Math.cos(a) * r, 0, -(Math.sin(a) * r) / C * 0.98], [0, 0, -1]]; } }, rate: 26, life: [0.7, 1.3], speed: [0.2, 1.4], spread: 0.6, acc: [0, 0, -9], tex: 'ember', stretch: 0.07, maxLen: 1, size: [0.17, 0.18, 0.05], sj: [0.6, 1.5], alpha: [1, 1, 0], color: ['#fff0c0', '#ff8a30', '#e01a1a'] },
      // the wings burn
      { lo: 2, kind: 'draw', draw: wingFire },
      { shape: { k: 'fn', fn: anyWing(0.6, 1) }, rate: 78, life: [0.5, 1.1], speed: [0.7, 2], dir: 'up', spread: 0.45, tex: 'lick', size: [0.26, 0.66, 0.48], sj: [0.6, 1.5], alpha: [0, 0.9, 0.65, 0], color: BURN, rot: [-0.4, 0.4] },
      { shape: { k: 'fn', fn: anyWing(0.3, 1) }, rate: 40, life: [1, 2.2], speed: [0.4, 1.6], dir: 'up', spread: 0.9, twinkle: 9, tex: 'ember', size: [0.14, 0.2, 0.06], sj: [0.6, 1.8], alpha: [1, 1, 0], color: ['#ffe0a0', '#ff5a20', '#c0102a'] },
      { solid: 1, add: 0, shape: { k: 'fn', fn: anyWing(0.4, 1) }, rate: 6, life: [2.4, 3.8], speed: [0.4, 1.3], dir: 'down', spread: 0.7, orbit: 0.15, tex: 'feather', size: [0.42, 0.56, 0.4], sj: [0.7, 1.4], alpha: [0, 1, 1, 0], color: ['#fff4e8', '#ffb080', '#8a2a1a', '#2a0c0c'], rot: [0, TAU], spin: [-1.6, 1.6] },
      ...[-1, 1].map((s) => ({ kind: 'trail', ribbon: 1, tex: 'fray', tile: 2.4, at: TIP(s), time: 0.75, width: [0.1, 0.55, 0.4, 0.2, 0], color: ['#ff9a40', '#ff2a14', '#a0102a'], alpha: [0.85, 0.7, 0.4, 0] })),
      // the others, still falling
      { kind: 'orbit', n: 3, speed: 1.5, path: fallen, trail: { ribbon: 1, tex: 'fray', tile: 2.4, time: 1, width: [0.35, 0.85, 0.55, 0.25, 0], color: ['#ffe8d0', '#ff7a4a', '#e01a2a', '#6a0a3a'], alpha: [0.95, 0.85, 0.55, 0.25, 0] }, draw: soul },
      // the ground where you landed: split, and burning in the splits
      { lo: 2, kind: 'draw', draw: (ctx, I, h, pass) => { if (pass !== 'back') return; const st = I.st; ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx); const k = 0.55 + 0.45 * st.gr; for (const [v, r, a, c] of [[1, 7.6, 0.85, '#ff3a14'], [2, 5.6, 0.75, '#ff8a2a'], [0, 3.6, 0.6, '#ffc060']]) { ctx.globalAlpha = Math.min(1, a * k * (0.8 + 0.2 * Math.sin(I.t * 2.4 + v * 2)) + 0.25 * st.fl); ctx.drawImage(V.tex('crack', c, v), -r * k, -r * k, r * 2 * k, r * 2 * k); } K.norm(ctx); ctx.restore(); } },
      { local: 1, at: B(0.05), shape: { k: 'ring', r: 6, r0: 5.2 }, rate: 30, life: [0.5, 1], speed: [0.8, 2.2], dir: 'up', tex: 'lick', size: [0.4, 1.05, 0.75], sj: [0.6, 1.7], alpha: [0, 0.85, 0.65, 0], color: HELL, rot: [-0.25, 0.25] },
      { local: 1, at: B(0.05), shape: { k: 'disk', r: 5 }, rate: 26, when: still, life: [0.4, 0.8], speed: [0.6, 1.6], dir: 'up', tex: 'lick', size: [0.24, 0.6, 0.4], sj: [0.6, 1.5], alpha: [0, 0.7, 0.5, 0], color: HELL, rot: [-0.25, 0.25] },
      { add: 0, solid: 1, at: B(0.3), shape: { k: 'disk', r: 5.4 }, rate: 7, life: [1.4, 2.6], speed: [1.5, 4], dir: 'up', spread: 0.4, tex: 'shard', size: [0.18, 0.28, 0.1], sj: [0.6, 1.6], alpha: [0, 1, 1, 0], pick: ['#3a2018', '#5a2a18', '#1a0e0c'], rot: [0, TAU], spin: [-4, 4] },
      { at: B(0.1), shape: { k: 'cyl', r: 6.6, r0: 0.6, h: 3 }, rate: 56, prewarm: 2, life: [1.4, 2.8], speed: [1.8, 5], dir: 'up', spread: 0.25, orbit: 0.3, twinkle: 7, tex: 'ember', size: [0.13, 0.22, 0.07], sj: [0.5, 1.9], alpha: [0, 1, 0.9, 0], color: ['#ffd890', '#ff4a1a', '#a00a2a'] },
      // on you
      { at: B(2.4), shape: { k: 'body' }, rate: 26, life: [0.5, 0.95], speed: [0.9, 2.2], dir: 'up', spread: 0.25, tex: 'lick', size: [0.3, 0.68, 0.5], sj: [0.6, 1.4], alpha: [0, 0.6, 0.45, 0], color: HELL, rot: [-0.35, 0.35] },
      { at: B(2.4), shape: { k: 'sphere', r: 1 }, burst: { n: 12, every: [0.5, 1] }, life: [0.6, 1.1], speed: [6, 13], drag: 1.8, acc: [0, 0, -8], tex: 'quill', stretch: 0.12, maxLen: 2, size: [0.12, 0.1, 0.02], alpha: [1, 1, 0], pick: ['#ffe8c0', '#ff5a2a', '#ff2a3a'] },
      // the light flares, and for a moment it is all white
      { kind: 'ring', ground: 1, fire: (I) => I.st.now, life: 1.6, r: [1, 10], alpha: [0.95, 0.45, 0], width: [0.6, 0.2, 0.03], color: ['#ffffff', '#ffc090', '#c0102a'] },
      { kind: 'ring', local: 1, at: HC, axis: () => V.plane([0, C, S]), fire: (I) => I.st.now, life: 1.4, r: [1.5, 9], alpha: [0.95, 0.5, 0], width: [0.45, 0.2, 0.03], color: ['#ffffff', '#ffc090', '#ff4a2a'] },
      { at: B(16), shape: { k: 'disk', r: 3 }, rate: 130, when: flare, life: [0.7, 1.2], speed: [12, 20], dir: 'down', tex: 'quill', stretch: 0.16, maxLen: 4, size: [0.08, 0.17, 0.05], alpha: [0, 1, 0], pick: PALE },
      { shape: { k: 'fn', fn: anyWing(0.2, 1) }, rate: 90, when: flare, life: [0.6, 1.2], speed: [2, 6], dir: 'out', spread: 1, drag: 1.4, tex: 'glint', size: [0.1, 0.7, 0], sj: [0.5, 1.4], alpha: [1, 1, 0], pick: PALE },
      // when you walk, the fire walks with you
      { at: B(0.1), shape: { k: 'disk', r: 2.2 }, rate: 54, life: [0.9, 1.9], speed: [0.6, 2], dir: 'up', tex: 'lick', size: [0.5, 1.05, 0.55], sj: [0.6, 1.6], alpha: [0, 0.85, 0.65, 0], color: BURN, rot: [-0.3, 0.3], when: moving },
      { shape: { k: 'fn', fn: anyWing(0.7, 1) }, rate: 40, life: [0.6, 1.2], speed: [0.4, 1.4], dir: 'up', spread: 0.5, tex: 'lick', size: [0.4, 0.8, 0.4], sj: [0.6, 1.4], alpha: [0, 0.8, 0.55, 0], color: BURN, rot: [-0.4, 0.4], when: moving },
      // briars grow round you, slowly; claws come down through the air
      { lo: 2, local: 1, at: B(3.4), flat: [0.1, 0.75], rate: 0.45, prewarm: 6, life: [4, 5.4], tex: 'thorns', size: [3.6, 6.4, 7.4], alpha: [0, 0.95, 0.85, 0], spin: [-0.5, -0.2], rot: [0, TAU], pick: ['#e00a1e', '#ff2410', '#b00a34'] },
      { lo: 2, local: 1, at: B(0.1), flat: [0, 0], rate: 0.34, prewarm: 5, life: [3.4, 4.4], tex: 'briar', size: [2, 5.8, 7.4], alpha: [0, 1, 0.8, 0], spin: [0.08, 0.2], rot: [0, TAU], pick: ['#e80c1c', '#ff3410'] },
      { local: 1, at: B(6.4), shape: { k: 'shell', r: 5.8, r0: 3.4 }, rate: 1.5, prewarm: 1, life: [0.45, 0.8], tex: 'claw', size: [1.5, 2, 2.05], sj: [0.7, 1.3], alpha: [1, 1, 0.7, 0], pick: ['#ff2a2a', '#ff6a3a'], rot: [-0.9, 0.9] },
      // ash comes down on all of it, and you bleed light
      { add: 0, solid: 1, local: 1, at: B(15), shape: { k: 'disk', r: 7.4 }, rate: 17, prewarm: 8, life: [5, 7.4], speed: [1.6, 2.6], dir: 'down', spread: 0.35, orbit: 0.1, tex: 'ash', size: [0.12, 0.24, 0.22], sj: [0.5, 1.6], alpha: [0, 1, 1, 0], pick: ['#2a2024', '#4a3c3c', '#181216'], rot: [0, TAU], spin: [-1.6, 1.6] },
      { at: B(2.4), shape: { k: 'body' }, rate: 20, life: [0.7, 1.2], speed: [0, 0.4], dir: 'down', acc: [0, 0, -7], tex: 'drip', stretch: 0.13, maxLen: 1.4, size: [0.1, 0.16, 0.1], sj: [0.6, 1.4], alpha: [1, 1, 0.8, 0], pick: ['#ff2a2a', '#ff5a3a', '#ffb070'] },
    ];
    SIG.paradiselost = {
      parts: { wings, wingFire },
      vfx: plVfx,
      soft: 1,
      reach: { rx: 10.5, up: 23, dn: 7.5, mv: 3.5 },
      plateZ: 21.4,
      view: { k: 0.44, y: -4.4 },
      init(I, st) { st.ct = 2; st.op = 0.5; st.mv = 0; st.fl = 0; st.now = false; st.gr = 1; },
      tint() { return { c: [255, 214, 196], k: 0.42, e: 0.03 }; },
      light(I) { return { r: 18, c: '#ff5a3a', f: 0.95, g: 0.36 + 0.25 * ((I.st && I.st.fl) || 0) }; },
      // your wings hide the light behind them
      occlude(ctx, I, h) { ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineCap = 'round'; for (const [side, lo] of SETS) { const f = wingFrame(I, h, side, lo); ctx.save(); ctx.transform(...f.W.m); ctx.scale(f.sc, f.sc); ctx.rotate(f.rot); for (const e of f.M.fl) { ctx.lineWidth = e.w * 0.62; ctx.beginPath(); ctx.moveTo(e.p[0], e.p[1]); ctx.lineTo(e.p[0] + Math.cos(e.a) * e.len * 0.86, e.p[1] + Math.sin(e.a) * e.len * 0.86); ctx.stroke(); } ctx.restore(); } },
      // the light flares, and you lift your head and reach for it, and it goes
      pose(I) {
        const st = I.st, cur = (I.mant && I.mant.cur) || {}, u = st.ct - FLARE, k = (u < -0.4 ? 0 : u < 0.7 ? K.ease((u + 0.4) / 1.1) : 1 - K.ease(cl((u - 1.5) / 1))) * (1 - st.mv); if (k <= 0.01) return null; const mix = (n, v) => (cur[n] || 0) * (1 - k) + v * k;
        return { look: mix('look', 0.62), lean: mix('lean', -0.1), dz: mix('dz', -0.95), armR: mix('armR', 2.5), armRside: mix('armRside', -0.22), armL: mix('armL', 0.35), armLside: mix('armLside', 0.45) };
      },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12, was = st.ct; st.mv += ((mv ? 1 : 0) - st.mv) * Math.min(1, dt * 5); st.ct = (st.ct + dt) % PER; st.now = was < FLARE && st.ct >= FLARE;
        if (st.now) st.fl = 1; else if (st.ct > FLARE + 1.1 || st.ct < FLARE) st.fl = Math.max(0, st.fl - dt * 0.8);
        const to = (mv ? 0.55 + 0.45 * Math.sin(I.t * 5.2) : 0.42 + 0.12 * Math.sin(I.t * 1.2)) + 0.7 * st.fl; st.op += (to - st.op) * Math.min(1, dt * 5);
        // the ground burns where you kneel; walk, and it cools behind you
        st.gr += ((mv ? 0 : 1) - st.gr) * Math.min(1, dt * (mv ? 6 : 1.8));
      },
      ground(ctx, I, h) { const B0 = A.Biomes, dk = h.preview ? 1 : B0 && B0.darkness ? B0.darkness() : 1; ctx.save(); K.ground(ctx, h.x, h.y - 1.5, h.z); const g = ctx.createRadialGradient(0, 0, 2.5, 0, 0, 12); g.addColorStop(0, `rgba(30,4,10,${0.16 + 0.52 * dk})`); g.addColorStop(0.55, `rgba(24,4,14,${0.1 + 0.36 * dk})`); g.addColorStop(1, 'rgba(16,2,12,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill(); ctx.translate(0, 1.5); K.add(ctx); K.glow(ctx, '#ff2a14', 0, 0, 7.2, 0.4 + 0.2 * I.st.fl); K.norm(ctx); ctx.restore(); },
      solidBack(ctx, I, h) { wings(ctx, I, h, false); },
      solidFront(ctx, I, h) { wings(ctx, I, h, true); },
      back() {}, front() {},
    };
  }
})();
