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
    const F = K.surf, V = A.FX.V, TY = -2.6;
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
    const W3 = (I, p) => { const s = I.st.sw * p[2] * 0.02; return [I.st.O[0] + p[0] + s, I.st.O[1] + TY + p[1], I.st.O[2] + p[2]]; };
    const TRUNK = [[-2.7, 0.9, 0], [-0.75, 0.3, 1.2], [-0.5, 0, 3.2], [-0.42, 0, 6]], TRUNK2 = [[2.9, 0.7, 0], [1.2, 0.3, 1.2], [1.0, 0, 3.2], [0.95, 0, 6]];
    function bark(ctx, I) {
      // roots, trunk, limbs: dark edge, warm wood, gold where the light runs
      const X = (p) => { const w = W3(I, p); return [w[0], BY(w[1], w[2])]; }, limb = (l, k, c) => { const a = X(l.p), m = X(l.m), b = X(l.q), n = (p, q, w) => { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1; return [(-dy / d) * w, (dx / d) * w]; }, na = n(a, m, l.w0 * k), nm = n(a, b, ((l.w0 + l.w1) / 2) * k), nb = n(m, b, l.w1 * k); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(a[0] + na[0], a[1] + na[1]); ctx.quadraticCurveTo(m[0] + nm[0], m[1] + nm[1], b[0] + nb[0], b[1] + nb[1]); ctx.lineTo(b[0] - nb[0], b[1] - nb[1]); ctx.quadraticCurveTo(m[0] - nm[0], m[1] - nm[1], a[0] - na[0], a[1] - na[1]); ctx.closePath(); ctx.fill(); };
      for (const r of ROOT) for (const [k, c] of [[1.25, '#2a1608'], [1, '#7a4a20'], [0.45, '#c08a3a']]) limb(r, k, c);
      const t = TRUNK.map(X), u = TRUNK2.map(X), body = (g) => { g.beginPath(); g.moveTo(t[0][0], t[0][1]); g.bezierCurveTo(t[1][0], t[1][1], t[2][0], t[2][1], t[3][0], t[3][1]); g.lineTo(u[3][0], u[3][1]); g.bezierCurveTo(u[2][0], u[2][1], u[1][0], u[1][1], u[0][0], u[0][1]); g.quadraticCurveTo((t[0][0] + u[0][0]) / 2, u[0][1] + 0.7, t[0][0], t[0][1]); g.closePath(); };
      for (const l of LIMB) limb(l, 1.22, '#2a1608'); body(ctx); ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 0.28; ctx.stroke(); const g = ctx.createLinearGradient(t[2][0] - 0.3, 0, u[2][0] + 0.3, 0); g.addColorStop(0, '#e0a850'); g.addColorStop(0.35, '#a8702e'); g.addColorStop(1, '#4e2a10'); for (const l of LIMB) { limb(l, 1, '#7a4a20'); limb(l, 0.5, '#c08a3a'); } ctx.fillStyle = g; body(ctx); ctx.fill();
      ctx.save(); body(ctx); ctx.clip(); const w = u[2][0] - t[2][0]; for (let i = 0; i < 9; i++) { const f = (i + 0.5) / 9, x0 = t[0][0] + (u[0][0] - t[0][0]) * f, x1 = t[2][0] + w * f, x2 = t[3][0] + (u[3][0] - t[3][0]) * f, gold = i % 3 === 1; for (const [lw, c] of gold ? [[0.16, 'rgba(255,190,60,0.5)'], [0.06, '#fff2b0']] : [[0.06, 'rgba(40,18,4,0.6)']]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, t[0][1] + 0.4); ctx.bezierCurveTo(x1 + 0.12 * Math.sin(i * 2), t[1][1], x1 - 0.1 * Math.cos(i * 3), t[2][1], x2, t[3][1]); ctx.stroke(); } } ctx.restore();
    }
    const ROOT = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU + 0.2, l = 3 + 1.8 * A.hash(i * 3.7), c = Math.cos(a), s = Math.sin(a); return { p: [0.25 + c * 1.2, 0.5 + s * 0.7, 0.75], m: [0.25 + c * l * 0.55, 0.5 + s * l * 0.5, 0.42], q: [0.25 + c * l + 0.4 * Math.sin(i * 5), 0.5 + s * l * 0.9, 0], w0: 0.42, w1: 0.05 }; });
    function tree(ctx, I) {
      const st = I.st, t = I.t; bark(ctx, I); let fi = 0;
      for (const p of LEAF) { const w = W3(I, p), s = p[3] * st.g * (1 + 0.012 * Math.sin(t * 1.3 + p[5])), x = w[0] + 0.07 * Math.sin(t * 0.9 + p[5]), y = BY(w[1], w[2]) + 0.05 * Math.sin(t * 1.1 + p[5] * 2); ctx.save(); ctx.translate(x, y); ctx.rotate(0.05 * Math.sin(t * 0.8 + p[5])); ctx.drawImage(BOUGH(p[6], p[4]), -s, -s, s * 2, s * 2); ctx.restore(); }
      // the fruit: worlds, on their stems
      const O = st.orbs || (st.orbs = FRUIT.map(() => F.orb(I.q < 0.6 ? 34 : 52)));
      FRUIT.forEach((p, i) => { const w = W3(I, p), sw = Math.sin(t * 0.9 + i * 1.7) * 0.09, r = p[3] * st.g * (i === st.ri ? K.ease(cl(st.rt / 1.6)) : 1), y0 = BY(w[1], w[2] + 1.7), x = w[0] + sw * 2, y = BY(w[1], w[2]); ctx.strokeStyle = '#4e2a10'; ctx.lineWidth = 0.09; ctx.beginPath(); ctx.moveTo(w[0], y0); ctx.quadraticCurveTo(w[0] + sw, (y0 + y) / 2, x, y - r); ctx.stroke(); if (r < 0.03) return; F.paint(O[i], { t, a: F.map(i % 2 ? 'bands' : 'cloud'), b: F.map('gran'), ra: t * 0.35 + i, rb: t * 0.35 + i * 2, ramp: WR[i] }); F.put(ctx, O[i], x, y, r); F.shade(ctx, x, y, r, -2.2, 0.6); ctx.fillStyle = '#6aac38'; ctx.beginPath(); ctx.ellipse(x + 0.2, y - r - 0.02, 0.26, 0.1, -0.5, 0, TAU); ctx.fill(); st.fp[i] = [x, y, r]; }); void fi;
    }
    // ---- the garden: grass and flowers in a round, thick at your feet, thin at the edge
    const GARDEN = () => F.canvas('gngarden', 420, 420, (g) => {
      const r = K.rng(77), q = g.createRadialGradient(210, 210, 0, 210, 210, 205); q.addColorStop(0, 'rgba(120,180,60,0.95)'); q.addColorStop(0.6, 'rgba(74,144,52,0.85)'); q.addColorStop(1, 'rgba(60,130,50,0)'); g.fillStyle = q; g.fillRect(0, 0, 420, 420); const L = []; for (let i = 0; i < 1300; i++) { const a = r() * TAU, d = Math.pow(r(), 0.62) * 200; L.push([210 + Math.cos(a) * d, 210 + Math.sin(a) * d, d, r(), r()]); } L.sort((a, b) => a[1] - b[1]); g.lineCap = 'round';
      for (const [x, y, d, u, v] of L) { if (u < 0.8 || d > 188) { g.strokeStyle = ['#2f7a34', '#5aa63a', '#9cd04a', '#d8ec70'][Math.floor(v * 4)]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (u - 0.4) * 5, y - 6, x + (u - 0.4) * 14, y - 9 - v * 5); g.stroke(); } else flower(g, x, y - 3, 3.6 + v * 4.6, u > 0.94 ? ['#9ad8ff', '#4a7aff'] : u > 0.9 ? ['#fff07a', '#ffb020'] : FLC[Math.floor(v * 3)], v * 6); }
    });
    // ---- butterflies: two wings, really beating
    const BFLY = (n) => F.canvas('gnfly' + n, 60, 90, (g) => { const c = [['#ffb030', '#ff5a1a'], ['#6ad8ff', '#2a5aff'], ['#ff9ad0', '#d83aa0'], ['#fff6b0', '#f0b020']][n]; for (const [cx, cy, rx, ry, a] of [[27, 28, 28, 21, -0.5], [22, 62, 21, 16, 0.55]]) { g.save(); g.translate(cx, cy); g.rotate(a); const q = g.createRadialGradient(-rx, 0, 0, 0, 0, rx * 1.2); q.addColorStop(0, '#ffffff'); q.addColorStop(0.4, c[0]); q.addColorStop(1, c[1]); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill(); g.strokeStyle = '#1c0c14'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#fff'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(rx * 0.72, (k - 1) * ry * 0.45, 1.8, 0, TAU); g.fill(); } g.restore(); } });
    function flies(ctx, I, h, front) { const t = I.t; for (let i = 0; i < 8; i++) { const a = t * (0.35 + 0.1 * A.hash(i)) * (i & 1 ? 1 : -1) + i * 0.8, r = 3.4 + 2.6 * A.hash(i * 3.3) + 0.6 * Math.sin(t * 0.7 + i), x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r * 0.8, z = h.z + 2 + 5 * A.hash(i * 5.1) + 0.6 * Math.sin(t * 1.3 + i * 2); if ((y > h.y) !== front) continue; const f = Math.abs(Math.sin(t * (9 + i) + i)) * 0.9 + 0.12, s = 0.62; ctx.save(); ctx.translate(x, BY(y, z)); ctx.rotate(0.4 * Math.sin(t * 0.9 + i) * (i & 1 ? 1 : -1)); for (const q of [-1, 1]) { ctx.save(); ctx.scale(q * f, 1); ctx.drawImage(BFLY(i % 4), 0, -s, s * 1.3, s * 2); ctx.restore(); } ctx.fillStyle = '#1c0c14'; ctx.beginPath(); ctx.ellipse(0, 0, 0.055, s * 0.62, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
    const RAYS = () => F.tex('gnrays', 170, 230, (u, v) => { const w = 0.3 + 0.7 * v, x = (u * 2 - 1) / w; if (Math.abs(x) > 1) return null; const n = F.noise(x * 4.5 + 7, 1.5, 4.5) * 0.65 + F.noise(x * 11 + 3, 4.5, 4.5) * 0.35; return [255, 240, 170, cl(Math.pow(1 - x * x, 1.3) * Math.pow(n, 1.7) * 2 * (1 - v) * cl(v * 6))]; });
    const CROWN = (I) => W3(I, [0.3, 0.6, TOPZ - 5]);
    const gnVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const f = pass === 'solidFront'; if (!f) tree(ctx, I); flies(ctx, I, h, f); } },
      { kind: 'draw', draw: (ctx, I, h, pass) => {
        if (pass !== 'back') return; const st = I.st, t = I.t, c = CROWN(I), y = BY(c[1], c[2]); ctx.save(); ctx.globalCompositeOperation = K.ADD; ctx.translate(c[0] + 1, y - 7); ctx.rotate(0.12 + 0.02 * Math.sin(t * 0.4)); ctx.globalAlpha = 0.24 + 0.4 * st.bk; ctx.drawImage(RAYS(), -10, 0, 20, 21); ctx.restore(); K.add(ctx); K.glow(ctx, '#ffe07a', c[0], y, 10, 0.05 + 0.16 * st.bk); for (const p of st.fp) if (p) K.glow(ctx, '#ffe8b0', p[0], p[1], p[2] * 2.2, 0.22); K.norm(ctx);
      } },
      { solid: 1, add: 0, local: 1, at: CROWN, shape: { k: 'disk', r: 9 }, rate: 19, prewarm: 8, life: [5, 7.5], speed: [1.3, 2.2], dir: 'down', spread: 0.35, tex: 'gpetal', size: [0.2, 0.26, 0.22], sj: [0.7, 1.5], alpha: [0, 1, 1, 0], pick: ['#ffc0dc', '#ffe6f2', '#fff0b8', '#ff8ab8'], rot: [0, TAU], spin: [-2, 2] },
      { local: 1, at: CROWN, shape: { k: 'shell', r: 10, r0: 5 }, rate: 26, life: [0.9, 1.8], tex: 'glint', size: [0, 0.42, 0], sj: [0.5, 1.4], alpha: [0, 1, 0], pick: ['#ffffff', '#ffe890', '#ffd0e6'] },
      { at: (I, h) => [h.x, h.y, h.z + 0.1], shape: { k: 'disk', r: 6.5 }, rate: 22, life: [2.4, 4], speed: [0.6, 1.5], dir: 'up', orbit: 0.2, tex: 'dust', size: [0.06, 0.12, 0.04], alpha: [0, 1, 0], pick: ['#fff2a0', '#ffffff', '#d8ff9a'] },
      { solid: 1, add: 0, at: (I, h) => [h.x, h.y, h.z + 0.1], shape: { k: 'disk', r: 1.4 }, rate: 20, life: [1.4, 2.2], speed: [0.5, 1.4], dir: 'up', acc: [0, 0, -0.5], tex: 'gpetal', size: [0.12, 0.26, 0.18], alpha: [0, 1, 1, 0], pick: ['#ffc0dc', '#ffe6f2', '#fff0b8', '#8ac84a'], rot: [0, TAU], spin: [-2, 2], when: (I) => I.st.mv },
      { kind: 'ring', ground: 1, fire: (I) => I.st.now, life: 2.4, r: [1.5, 11], alpha: [0.8, 0.35, 0], width: [0.3, 0.12, 0.03], color: ['#ffffff', '#fff0a0', '#8ad04a'] },
    ];
    SIG.genesis = {
      vfx: gnVfx,
      soft: 1,
      reach: { rx: 14, up: Math.ceil(TOPZ + 10), dn: 8 },
      plateZ: Math.round((TOPZ + 7.4 - (TY * S) / C) * 10) / 10,
      view: { k: 0.42, y: -4.9 },
      init(I, st) { st.g = 0.2; st.bc = 0; st.bk = 0; st.sw = 0; st.mv = 0; st.O = [0, 0, 0]; st.fp = []; st.ri = 3; st.rt = 9; st.now = false; },
      tint() { return { c: [255, 244, 214], k: 0.32, e: 0.02 }; },
      light() { return { r: 24, c: '#fff2d4', f: 1, g: 0.24 }; },
      pose(I) { const b = I.st.bk || 0; if (b < 0.01) return null; const cur = (I.mant && I.mant.cur) || {}, m = (k, v) => (cur[k] || 0) * (1 - b) + v * b; return { armL: m('armL', 2.3), armR: m('armR', 2.3), armLside: m('armLside', 0.55), armRside: m('armRside', -0.55), look: m('look', 0.6), lean: m('lean', -0.12) }; },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12, d = K.dirs(h), was = st.bc; st.O = [h.x, h.y, h.z]; st.mv += ((mv ? 1 : 0) - st.mv) * Math.min(1, dt * 5); st.g = Math.min(1, st.g + dt / 1.2); st.sw += ((mv ? -d.fx * 1.6 : 0) - st.sw) * Math.min(1, dt * 2.4); st.rt += dt; st.now = false;
        // the lifting of the arms, and the world that ripens for it
        if (!mv) st.bc = (st.bc + dt) % 10; const u = st.bc; st.bk = mv ? Math.max(0, st.bk - dt * 3) : u < 5 ? 0 : u < 6.4 ? K.ease((u - 5) / 1.4) : u < 7.6 ? 1 : 1 - K.ease(cl((u - 7.6) / 1.5)); if (was < 6.4 && u >= 6.4) { st.now = true; st.ri = (st.ri + 2) % FRUIT.length; st.rt = 0; }
      },
      ground(ctx, I, h) { const r = 7.8 * I.st.g; ctx.save(); K.ground(ctx, h.x, h.y - 0.6, h.z); ctx.drawImage(GARDEN(), -r, -r, r * 2, r * 2); K.add(ctx); K.glow(ctx, '#ffe890', 0, 0, 7, 0.2 + 0.2 * I.st.bk); K.norm(ctx); ctx.restore(); },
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
      { lo: 2, local: 1, at: B(2.4), flat: [0.05, 0.7], rate: 1.1, life: [0.5, 0.75], tex: 'slash', size: [2.4, 4.4, 5.2], alpha: [0, 0.75, 0.5, 0], spin: [7, 10], rot: [0, TAU], pick: ['#ffffff', '#b8c0d8'] },
      { lo: 2, local: 1, at: B(0.4), flat: [0, 0.14], rate: 0.6, prewarm: 3, life: [2.2, 3], tex: 'swirl', size: [2.6, 5.2, 6], alpha: [0, 0.55, 0], spin: [1.5, 2.4], rot: [0, TAU], pick: ['#ffffff', '#b8c0d8'] },
      // it splashes: crowns of drops thrown up off the floor
      ...[0, 1, 2].map((n) => ({ solid: 1, add: 0, at: (I, h) => { const q = I.st.spl[n]; return [h.x + q[0], h.y + q[1], h.z + 0.1]; }, shape: { k: 'ring', r: 0.4 }, burst: { n: 11, every: [0.9, 1.5] }, life: [0.55, 0.8], speed: [3.4, 5.6], dir: 'up', spread: 0.42, acc: [0, 0, -14], tex: 'inkdrop', size: [0.16, 0.24, 0.1], sj: [0.6, 1.5], alpha: [1, 1, 1], pick: INK })),
      { solid: 1, add: 0, at: B(0.1), shape: { k: 'cyl', r: 6, r0: 1, h: 1 }, rate: 24, life: [0.8, 1.4], speed: [3.5, 8], dir: 'up', tex: 'streak', stretch: 0.15, maxLen: 1.6, size: [0.07, 0.12, 0.04], alpha: [0, 1, 0], pick: ['#000000'] },
      { local: 1, at: B(4), shape: { k: 'sphere', r: 6, fz: 0.9 }, rate: 24, prewarm: 2, life: [1.2, 2.2], speed: [0.3, 1], dir: 'up', twinkle: 6, tex: 'glint', size: [0.08, 0.34, 0.08], sj: [0.5, 1.5], alpha: [0, 1, 0], pick: ['#ffffff', '#d0d8f0'] },
      { at: B(3), shape: { k: 'body' }, rate: 5, life: [0.12, 0.24], fps: 26, tex: 'bolt', size: [0.9, 1.3], sj: [0.7, 1.4], alpha: [1, 0.9, 0], pick: ['#ffffff'], rot: [0, TAU] },
      { kind: 'arc', n: 1, every: [0.5, 1.2], life: 0.22, jag: 0.6, seg: 9, ends: (I, h) => { const s = Math.random() < 0.5 ? 0 : 1; return [TIPQ(s, (Math.random() * 4) | 0)(I), K.chest(h, 0, 0.5)]; }, width: [0.12, 0.05], color: ['#ffffff', '#c0c8e0'], alpha: 1 },
      { kind: 'ring', ground: 1, every: [0.8, 1.3], life: 1.9, r: [0.8, 6.4], alpha: [0.8, 0.35, 0], width: [0.2, 0.08, 0.02], color: ['#ffffff', '#c8c8d0', '#8a8a92'] },
    ];
    SIG.nullborn = {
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
    const PCS = [], swing = (p, w) => { if (!w) return p; const [q, hx, a, mx = 0, my = 0] = w, c = Math.cos(a), s = Math.sin(a) * q, x = p[0] - q * hx, y = p[1] + 1.4; return [q * hx + x * c - y * s + q * mx, -1.4 + x * s + y * c + my, p[2]]; }, W1 = (q) => [q, 1.5, 0.12], W2 = (q) => [q, 2.5, 0.46], W3 = (q) => [q, 3.4, 0.86, -0.1, 0.42], ext = (O, y0, y1, o = {}) => { const n = O.length, v = [...O.map((p) => [p[0], y1, p[1]]), ...O.map((p) => [p[0], y0, p[1]])].map((p) => swing(p, o.w)), f = [O.map((_, i) => i), O.map((_, i) => n + i)]; for (let i = 0; i < n; i++) f.push([i, (i + 1) % n, n + ((i + 1) % n), n + i]); PCS.push({ v, f, ...o }); }, box = (x0, x1, y0, y1, z0, z1, o) => ext([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, o);
    const oct = (r, z0, z1, i) => { const v = []; for (const z of [z1, z0]) for (let k = 0; k < 10; k++) { const a = ((k + 0.5) / 10) * TAU; v.push([Math.cos(a) * r, Math.sin(a) * r + 0.2, z]); } const f = [[...Array(10).keys()]]; for (let k = 0; k < 10; k++) f.push([k, (k + 1) % 10, 10 + ((k + 1) % 10), 10 + k]); PCS.push({ v, f, dais: i, step: 1 }); };
    oct(6.2, 0, 0.35, 1); oct(5.0, 0.35, 0.7, 2); oct(3.9, 0.7, 1.05, 3);
    box(-2.2, 2.2, -1.3, 1.7, 1.05, 1.7, { bias: -0.2 }); box(-1.75, 1.75, -1.0, 1.35, 1.7, 2.6, { seat: 1 });
    for (const q of [-1, 1]) { const m = (L) => L.map((p) => [p[0] * q, p[1]]); ext(m([[1.75, 1.7], [2.5, 1.7], [2.5, 3.7], [2.2, 4.15], [1.75, 3.7]]), -1.1, 1.5, { arm: q });
      ext(m([[1.5, 2.4], [2.55, 2.4], [3.05, 9.8], [2.5, 14.2], [1.62, 9.6]]), -1.75, -1.15, { back: 1, bias: -0.3, w: W1(q) }); ext(m([[2.5, 2.0], [3.5, 2.0], [4.9, 7.2], [4.9, 10.4], [3.35, 7.4]]), -1.65, -1.1, { back: 1, wing: 1, bias: -0.2, w: W2(q) }); ext(m([[3.4, 1.7], [4.2, 1.7], [6.5, 4.9], [7.0, 7.2], [4.9, 5.4]]), -1.55, -1.05, { back: 1, wing: 1, bias: -0.1, w: W3(q) }); }
    ext([[-1.55, 2.6], [1.55, 2.6], [1.75, 11.2], [0, 17.6], [-1.75, 11.2]], -1.7, -1.0, { back: 1, bias: -0.35 });
    ext([[-1.05, 5.4], [0, 4.2], [1.05, 5.4], [1.1, 10.4], [0, 13.6], [-1.1, 10.4]], -1.0, -0.86, { back: 1, bias: 0.1, inlay: 1 });
    const TIPS = [[0, -1.35, 17.9], ...[1, -1].flatMap((q) => [swing([2.5 * q, -1.45, 14.5], W1(q)), swing([4.95 * q, -1.4, 10.7], W2(q)), swing([7.05 * q, -1.3, 7.4], W3(q))]), [2.15, 1.45, 4.4], [-2.15, 1.45, 4.4]], CAM = [0, C, S], LIT = [-0.42, 0.5, 0.76];
    for (const P of PCS) { P.c = [0, 1, 2].map((k) => P.v.reduce((q, v) => q + v[k], 0) / P.v.length); }
    const place = (I, p) => { const st = I.st, o = st.O, y = st.ty, rx = Math.sin(y), ry = -Math.cos(y), fx = Math.cos(y), fy = Math.sin(y); return [o[0] + p[0] * rx + p[1] * fx, o[1] + p[0] * ry + p[1] * fy, o[2] + p[2]]; };
    function throne(ctx, I, h, front) {
      const st = I.st, sky = SKY(), x0 = st.O[0], y0 = BY(st.O[1], st.O[2]), pat = st.pat || (st.pat = ctx.createPattern(sky, 'repeat')), k = 18 / 460; pat.setTransform(new DOMMatrix([k, 0, 0, k, x0 - 9 + Math.sin(I.t * 0.05) * 2, y0 - 13 + I.t * 0.04]));
      const L = PCS.map((P) => { const c = place(I, P.c); return { P, c, key: P.dais ? -90 + P.dais : c[1] + (P.bias || 0) }; }).sort((a, b) => a.key - b.key); ctx.lineJoin = 'round';
      for (const { P, c } of L) {
        const fr = !P.dais && !!(!P.back || P.wing) && !P.seat && c[1] - h.y > 1.05; if (fr !== front) continue; const W = P.v.map((v) => place(I, v));
        for (const f of P.f) {
          const a = W[f[0]], b = W[f[1]], d = W[f[2]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map((q) => q / l); const m = [0, 1, 2].map((j) => f.reduce((q, i) => q + W[i][j], 0) / f.length - c[j]); if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) n = n.map((q) => -q); if (n[1] * CAM[1] + n[2] * CAM[2] <= 0.01) continue;
          const li = Math.max(0, n[0] * LIT[0] + n[1] * LIT[1] + n[2] * LIT[2]); ctx.beginPath(); f.forEach((i, q) => (q ? ctx.lineTo(W[i][0], BY(W[i][1], W[i][2])) : ctx.moveTo(W[i][0], BY(W[i][1], W[i][2])))); ctx.closePath();
          ctx.fillStyle = pat; ctx.fill(); ctx.fillStyle = li < 0.5 ? `rgba(6,4,34,${(0.62 * (0.5 - li)) / 0.5})` : `rgba(190,214,255,${(li - 0.5) * (P.inlay ? 0.9 : 0.5)})`; ctx.fill();
          ctx.strokeStyle = 'rgba(8,6,40,0.9)'; ctx.lineWidth = 0.2; ctx.stroke(); ctx.strokeStyle = P.step ? '#c8a45a' : '#e6b95c'; ctx.lineWidth = 0.11; ctx.stroke(); ctx.strokeStyle = '#fff6d6'; ctx.lineWidth = 0.035; ctx.stroke();
        }
      }
    }
    // a new moon, on the highest spire
    const MOON = () => F.canvas('atmoon', 150, 150, (g) => { g.translate(75, 75); g.beginPath(); g.arc(0, 0, 62, -0.62, Math.PI + 0.62); g.arc(0, -27, 51.5, Math.PI + 0.28, -0.28, true); g.closePath(); const q = g.createLinearGradient(-50, -20, 50, 60); q.addColorStop(0, '#fffdf0'); q.addColorStop(0.5, '#ffe2a0'); q.addColorStop(1, '#f0b860'); g.fillStyle = q; g.fill(); g.strokeStyle = '#6a4416'; g.lineWidth = 2.5; g.stroke(); });
    // ---- the unnamed stars: a net of them standing in the air behind it
    const ST = [], LN = []; { const r = K.rng(66); for (let i = 0; i < 34; i++) { const a = -0.25 + (i / 33) * (Math.PI + 0.5), q = 9 + r() * 5.5; ST.push([Math.cos(a) * q * 1.02, -2.2 - r() * 3, Math.max(1.5, 4 + Math.sin(a) * q * 1.25), 0.25 + 0.45 * r() * r(), r() * TAU]); } ST.forEach((p, i) => { const N = ST.map((q, j) => [j, Math.hypot(p[0] - q[0], (p[2] - q[2]) * 0.62)]).filter((q) => q[0] > i).sort((a, b) => a[1] - b[1]).slice(0, i % 3 ? 1 : 2); for (const [j, d] of N) if (d < 5.2) LN.push([i, j]); }); }
    function stars(ctx, I, h, pass) {
      if (pass !== 'back') return; const st = I.st, t = I.t, o = st.O, P = ST.map((p) => [o[0] + p[0] + 0.12 * Math.sin(t * 0.6 + p[4]), BY(o[1] + p[1], o[2] + p[2] + 0.15 * Math.sin(t * 0.5 + p[4] * 2))]); K.add(ctx);
      const m = place(I, [0, -1.35, 10]), x = m[0], y = BY(m[1], m[2]); K.glow(ctx, '#5a6aff', x, y, 9.5, 0.36); K.glow(ctx, '#b06aff', x, y - 2, 6, 0.25);
      ctx.lineWidth = 0.05; LN.forEach(([a, b], i) => { ctx.strokeStyle = `rgba(190,214,255,${0.4 + 0.3 * Math.sin(t * 1.1 + i * 2)})`; ctx.beginPath(); ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(P[b][0], P[b][1]); ctx.stroke(); });
      const G = V.tex('glint', '#ffffff'), D = V.tex('glow', '#9ab8ff'); ST.forEach((p, i) => { const s = p[3] * (1.7 + 0.5 * Math.sin(t * 2 + p[4] * 3)); ctx.drawImage(D, P[i][0] - s * 0.9, P[i][1] - s * 0.9, s * 1.8, s * 1.8); ctx.drawImage(G, P[i][0] - s, P[i][1] - s, s * 2, s * 2); });
      K.norm(ctx);
    }
    function lamps(ctx, I, h, pass) { if (pass !== 'front') return; const t = I.t; K.add(ctx); const G = V.tex('glint', '#ffffff'); TIPS.forEach((p, i) => { if (!i) return; const w = place(I, p), x = w[0], y = BY(w[1], w[2]), s = (i > 6 ? 0.7 : 0.95) * (1 + 0.16 * Math.sin(t * 2.2 + i)); K.glow(ctx, i > 6 ? '#ffd890' : '#a8c4ff', x, y, s * 1.3, 0.7); ctx.drawImage(G, x - s, y - s, s * 2, s * 2); }); const w = place(I, [0, -1.35, 19.2]); K.glow(ctx, '#ffe6b0', w[0], BY(w[1], w[2]), 3.4, 0.4); K.norm(ctx); }
    const TOP = (I) => place(I, [0, -1.35, 12]), BASE = (I) => I.st.O;
    const atVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const f = pass === 'solidFront'; throne(ctx, I, h, f); if (!f) { const w = place(I, [0, -1.35, 19.3]), r = 1.75, y = BY(w[1], w[2]) + 0.08 * Math.sin(I.t * 1.2); ctx.save(); ctx.translate(w[0], y); ctx.scale(0.35 + 0.65 * Math.abs(Math.sin(I.st.ty)), 1); ctx.drawImage(MOON(), -r, -r, r * 2, r * 2); ctx.restore(); } } },
      { kind: 'draw', draw: stars },
      { kind: 'draw', draw: lamps },
      { local: 1, at: BASE, shape: { k: 'cyl', r: 8.5, r0: 3, h: 15 }, rate: 22, prewarm: 4, life: [2, 4], speed: [0.2, 0.7], dir: 'up', tex: 'glint', size: [0, 0.42, 0], sj: [0.5, 1.5], alpha: [0, 1, 0], pick: ['#ffffff', '#b8ccff', '#ffe6b0', '#d0b0ff'] },
      { at: BASE, shape: { k: 'ring', r: 6.4, r0: 5.6 }, rate: 26, life: [2, 3.2], speed: [0.8, 1.8], dir: 'up', tex: 'dust', size: [0.06, 0.1, 0.03], alpha: [0, 1, 0], pick: ['#ffffff', '#9ab8ff', '#ffe0a0'] },
      { local: 1, at: TOP, shape: { k: 'shell', r: 11, r0: 9 }, rate: 0.8, life: [0.9, 1.3], speed: [10, 14], dir: [-0.75, 0, -0.6], tex: 'streak', stretch: 0.22, maxLen: 3.6, size: [0.09, 0.12, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#c8dcff'] },
      { kind: 'ring', ground: 1, every: [2.6, 3.2], life: 3, r: [5.8, 11], alpha: [0.6, 0.2, 0], width: [0.14, 0.06, 0.02], color: ['#ffe6b0', '#9ab8ff', '#5a6aff'] },
      { at: BASE, shape: { k: 'disk', r: 5 }, rate: 60, life: [1, 2], speed: [0.3, 1], dir: 'up', tex: 'star', size: [0.32, 0.2, 0], sj: [0.6, 1.5], alpha: [0, 1, 0], pick: ['#ffffff', '#b8ccff', '#ffe6b0'], when: (I) => I.st.mv },
    ];
    SIG.astralthrone = {
      vfx: atVfx,
      soft: 1,
      reach: { rx: 16, up: 27, dn: 7 },
      plateZ: 26.6,
      view: { k: 0.42, y: -4.8 },
      init(I, st) { st.sit = 0; st.still = 0; st.ty = Math.PI / 2; st.mv = 0; st.gap = 0; st.O = [0, 0, 0]; st.pat = null; },
      tint() { return { c: [214, 226, 255], k: 0.42, e: 0.04 }; },
      light() { return { r: 22, c: '#a8bcff', f: 1, g: 0.42 }; },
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
      ground(ctx, I, h) { const st = I.st; ctx.save(); K.ground(ctx, st.O[0], st.O[1], h.z); ctx.fillStyle = 'rgba(4,4,30,0.4)'; ctx.beginPath(); ctx.arc(0, 0.3, 6.6, 0, TAU); ctx.fill(); K.add(ctx); K.glow(ctx, '#6a84ff', 0, 0, 10, 0.4); K.norm(ctx); ctx.restore(); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // PARADISE LOST — fell from heaven, kept the wings. You kneel where you landed, in a crater still
  // running with fire. The feathers nearest your back are white yet; the long ones are burnt black
  // and burning, and one wing is broken. Your halo hangs behind your head, snapped. Far above you the
  // clouds have not quite closed: a last shaft of gold comes down through the hole you made in them.
  // Every few seconds it flares, and you reach for it. When you walk, the fire walks with you.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V, PER = 9, FLARE = 6.2, GY = 10.2;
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
    const wingFrame = (I, h, side, lo) => { const st = I.st, b = K.chest(h, -0.42, 0.35), op = st.op; if (lo) return { W: K.wingPlane({ x: b[0], y: b[1], yaw: h.yaw }, side, b[2] - 0.5, { sweep: 0.85 - op * 0.2, v: 1.2, back: 0.2, spread: 0.26 }), sc: 0.98 + 0.06 * op, rot: -0.62 + 0.12 * op + 0.04 * Math.sin(I.t * 1.2 + side + 1) + st.mv * 0.16 * Math.sin(I.t * 5.2 - 0.7), M: side > 0 ? BROKE : WHOLE }; return { W: K.wingPlane({ x: b[0], y: b[1], yaw: h.yaw }, side, b[2], { sweep: 0.36 - op * 0.3 + st.mv * 0.35, v: 1.2, back: 0.24, spread: 0.3 }), sc: (side > 0 ? 1.24 : 1.36) * (0.94 + 0.1 * op), rot: (side > 0 ? 0.02 : -0.06) + 0.16 * (op - 0.5) + 0.04 * Math.sin(I.t * 1.2 + side) + st.mv * 0.22 * Math.sin(I.t * 5.2), M: side > 0 ? WHOLE : BROKE }; };
    function wings(ctx, I, h, front) {
      const t = I.t; for (const [side, lo] of [[-1, 1], [1, 1], [-1, 0], [1, 0]]) {
        const f = wingFrame(I, h, side, lo), M = f.M; if (f.W.front !== front) continue; ctx.save(); ctx.transform(...f.W.m); ctx.scale(f.sc, f.sc); ctx.rotate(f.rot);
        for (const e of M.fl) { ctx.save(); ctx.translate(e.p[0], e.p[1]); ctx.rotate(e.a + Math.sin(t * 1.7 - e.i * 0.45) * 0.03); ctx.drawImage(QUILL(e.i % 4 === 1 ? 1 : 0), 0, -e.w / 2, e.len, e.w); ctx.restore(); }
        for (const e of M.cv) { ctx.save(); ctx.translate(e.p[0], e.p[1]); ctx.rotate(e.a + Math.sin(t * 1.7 - e.i * 0.5) * 0.025); ctx.drawImage(QUILL(lo || e.i > 6 ? 1 : 2), 0, -e.w / 2, e.len, e.w); ctx.restore(); }
        ctx.lineCap = 'round'; F.metal(ctx, (g) => { g.moveTo(...M.ARM[0]); g.bezierCurveTo(...M.ARM[1], ...M.ARM[2], ...M.ARM[3]); }, 0.19, ['#2a100a', '#6a3a26', '#c89a72', '#ffeccc']); ctx.restore();
      }
    }
    // a point of a wing, on the screen
    const onWing = (f, p) => { const c = Math.cos(f.rot), n = Math.sin(f.rot), x = (p[0] * c - p[1] * n) * f.sc, y = (p[0] * n + p[1] * c) * f.sc, m = f.W.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; };
    // and they burn: the bone of each wing is alight from end to end, and the tips of the feathers smoulder
    function fire(ctx, I, h) {
      const st = I.st, t = I.t, k = 1 + 0.5 * st.fl, lx = -st.vx * 0.05, bx = h.x, by = BY(h.y, h.z + 2.2);
      const put = (q, w, tl, sd, r) => { if (Math.hypot(q[0] - bx, (q[1] - by) * 0.8) < 1.9) return; F.flame(ctx, q[0], q[1] + w * 0.35, w, w * tl, t, sd, r); };
      for (const [side, lo] of [[-1, 1], [1, 1], [-1, 0], [1, 0]]) {
        const f = wingFrame(I, h, side, lo), fl = f.M.fl;
        for (const e of fl) { const sd = A.hash(e.i * 2.7 + side + lo * 5); if (e.i > 2 && (!lo || e.i & 1)) put(onWing(f, [e.p[0] + Math.cos(e.a) * e.len * 0.97, e.p[1] + Math.sin(e.a) * e.len * 0.97]), (0.6 + 0.4 * sd) * k, 1.9, sd, lx + 0.12 * Math.sin(t * 2 + e.i)); }
        if (!lo) for (let i = 0; i < fl.length; i++) { const e = fl[i], n = fl[i + 1], sd = A.hash(e.i * 4.1 + side); if (e.i < 3) continue; for (const m of n ? [0, 0.5] : [0]) { const p = n ? [e.p[0] + (n.p[0] - e.p[0]) * m, e.p[1] + (n.p[1] - e.p[1]) * m] : e.p; put(onWing(f, p), (1.0 + 0.8 * A.hash(e.i * 1.9 + m * 7 + side)) * (0.7 + 0.3 * Math.sin((e.i / 13) * Math.PI)) * k, 2.2, (sd + m * 0.73) % 1, lx + 0.1 * Math.sin(t * 1.7 + e.i + m)); } if (!n) for (const m of [0.22, 0.42, 0.62, 0.8]) put(onWing(f, [e.p[0] + Math.cos(e.a) * e.len * m, e.p[1] + Math.sin(e.a) * e.len * m]), (1.25 - m * 0.7) * k, 2.1, (sd + m) % 1, lx); }
      }
    }
    // ---- heaven: the hole in the clouds
    const CLOUD = () => F.tex('plcloud', 320, 177, (u, v) => {
      const ex = ((u - 0.5) * 380) / 122, ey = ((v - 0.52) * 210) / 52, r = Math.hypot(ex, ey), D = (x, y) => { const q = Math.hypot(x, y), w = F.fbm(x * 1.3 + 9, y * 0.8 + 4, 2.4, 2) * 0.8; return 1 - Math.abs(q - 1.13) / 0.4 + (F.fbm(x * 3.1 + 7 + w, y * 1.7 + 7, 5.5, 5) - 0.52) * 2.6; }, d = D(ex, ey), in1 = cl((1.12 - r) * 2.4), al = cl(d * 2.6), core = Math.exp(-r * r * 1.5);
      if (al < 0.01 && in1 < 0.01) return null;
      // lit from inside the ring, and a little from above
      const k = cl(0.52 + (d - D(ex * 0.9, ey * 0.86 - 0.16)) * 1.15 + (1.1 - r) * 0.5), c = [186 + 69 * k, 124 + 122 * k, 122 + 84 * k], g = [255, 206 + 49 * core, 104 + 140 * core], t = al, a = Math.max(al, in1 * 0.97) * cl((1.62 - r) * 6);
      return [c[0] * t + g[0] * (1 - t), c[1] * t + g[1] * (1 - t), c[2] * t + g[2] * (1 - t), a];
    });
    const SHAFT = () => F.tex('plshaft', 160, 220, (u, v) => { const w = 0.34 + 0.6 * (1 - v), x = (u * 2 - 1) / w; if (Math.abs(x) > 1) return null; const n = F.noise(x * 5 + 9, 2.5, 1.5) * 0.6 + F.noise(x * 13 + 4, 6.5, 1.5) * 0.4, e = Math.pow(1 - x * x, 1.2); return [255, 226 - 30 * v, 150 - 40 * v, cl(e * (0.25 + 0.9 * n) * (1 - v * 0.55) * cl((1 - v) * 7) * K.ease(cl(v * 5)))]; });
    // ---- the halo, snapped
    const HALO = () => F.canvas('plhalo', 300, 300, (g) => {
      g.translate(150, 150); const seg = (a0, a1) => { F.metal(g, (q) => q.arc(0, 0, 122, a0, a1), 21); g.save(); g.lineCap = 'butt'; for (let a = a0 + 0.06; a < a1 - 0.03; a += 0.105) { const x = Math.cos(a), y = Math.sin(a); g.strokeStyle = 'rgba(70,34,4,0.85)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x * 115, y * 115); g.lineTo(x * 128, y * 128); g.stroke(); g.strokeStyle = 'rgba(255,248,214,0.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x * 115 + 1.6, y * 115); g.lineTo(x * 128 + 1.6, y * 128); g.stroke(); } g.restore();
        for (const a of [a0, a1]) { const q = g.createRadialGradient(Math.cos(a) * 122, Math.sin(a) * 122, 0, Math.cos(a) * 122, Math.sin(a) * 122, 17); q.addColorStop(0, '#fffbe0'); q.addColorStop(0.4, 'rgba(255,150,40,0.9)'); q.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = q; g.fillRect(-150, -150, 300, 300); } };
      g.lineCap = 'butt'; g.save(); g.rotate(-0.02); seg(-0.62, 2.0); g.restore(); g.save(); g.translate(-7, 5); g.rotate(-0.09); seg(2.2, 4.3); g.restore(); g.save(); g.translate(4, -13); g.rotate(0.16); seg(4.52, 5.36); g.restore();
    });
    // ---- the crater
    const LAVA = (hot) => F.tex('pllava' + hot, 230, 230, (u, v) => {
      const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y), a = Math.atan2(y, x), rim = 0.74 + 0.2 * (F.fbm(Math.cos(a) * 2.4 + 5, Math.sin(a) * 2.4 + 5, 3, 3) - 0.3); let c1 = 9, c2 = 9; const X = x * 7 + 20, Y = y * 7 + 20, xi = Math.floor(X), yi = Math.floor(Y);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const px = xi + i + 0.15 + 0.7 * A.hash((xi + i) * 3.1 + (yi + j) * 17.3), py = yi + j + 0.15 + 0.7 * A.hash((xi + i) * 9.7 + (yi + j) * 5.9), d = Math.hypot(px - X, py - Y); if (d < c1) { c2 = c1; c1 = d; } else if (d < c2) c2 = d; }
      const gap = c2 - c1 + (F.noise(x * 26 + 3, y * 26, 4) - 0.5) * 0.16, w = 0.1 + 0.5 * Math.pow(cl(1 - r / 0.62), 1.4), m = cl((w - gap) / 0.1), crack = r > rim ? 0 : 1, al = r < rim ? 1 : cl(1 - (r - rim) / 0.05); if (al <= 0) { return null; }
      const n = F.fbm(x * 12 + 4, y * 12, 5, 3), h = cl(1.15 - r * 0.95 + 0.2 * n), L = [255 * h + 60 * (1 - h), 60 + 180 * h * h, 10 + 110 * h * h * h]; if (hot) return m * crack > 0.03 ? [L[0], L[1], L[2], cl(m * crack * al * (1.25 - r))] : null;
      const b = 26 + 40 * n + 34 * cl(gap), R2 = [b + 14, b * 0.74 + 4, b * 0.7 + 4]; return [R2[0] + (L[0] - R2[0]) * m, R2[1] + (L[1] - R2[1]) * m, R2[2] + (L[2] - R2[2]) * m, al];
    });
    const HC = (I, h) => { const p = K.head(h); return [p[0], p[1] - 0.8, p[2] + 3.6]; }, SKY = (I, h) => [h.x, h.y - 0.8, h.z + GY / C], TIP = (side) => (I) => I.st.tip[side > 0 ? 1 : 0], still = (I) => 1 - I.st.mv, moving = (I) => I.st.mv;
    const plVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => {
        if (pass !== 'solidBack') return; const st = I.st, t = I.t, s = SKY(I, h), y = BY(s[1], s[2]), b = 1 + 0.02 * Math.sin(t * 0.7); ctx.drawImage(CLOUD(), s[0] - 8.6 * b, y - 4.7, 17.2 * b, 9.05);
        const c = HC(I, h), r = 4.1; ctx.save(); ctx.translate(c[0], BY(c[1], c[2]) - 0.6 + 0.1 * Math.sin(t * 1.1)); ctx.rotate(-0.16 + 0.05 * Math.sin(t * 0.5)); ctx.scale(1, 0.9); ctx.drawImage(HALO(), -r, -r, r * 2, r * 2); ctx.restore(); void st;
      } },
      { kind: 'draw', draw: (ctx, I, h, pass) => {
        const st = I.st, s = SKY(I, h), y = BY(s[1], s[2]), y1 = BY(h.y, h.z); if (pass === 'back') { const a = 0.42 + 0.5 * st.fl; ctx.save(); ctx.globalCompositeOperation = K.ADD; ctx.globalAlpha = a; ctx.drawImage(SHAFT(), h.x - 5.4, y - 0.2, 10.8, y1 - y + 1.4); ctx.restore(); K.add(ctx); K.glow(ctx, '#ffd070', s[0], y, 6, 0.3 + 0.35 * st.fl); K.glow(ctx, '#ff7a1a', h.x, y1 - 2, 8, 0.2 + 0.12 * st.fl); K.norm(ctx); } else fire(ctx, I, h);
      } },
      // embers going up past you, and feathers coming down, white at the top and burning by the time they land
      { at: (I, h) => [h.x, h.y, h.z + 0.1], shape: { k: 'disk', r: 5.2 }, rate: 34, life: [1.6, 3], speed: [1.8, 4], dir: 'up', spread: 0.3, tex: 'ember', stretch: 0.08, maxLen: 1, size: [0.08, 0.12, 0.03], sj: [0.6, 1.5], alpha: [0, 1, 0.9, 0], color: ['#fff0b0', '#ff9a30', '#d8340a'] },
      { solid: 1, add: 0, local: 1, at: (I, h) => [h.x, h.y, h.z + GY / C - 1], shape: { k: 'cyl', r: 4.6, h: 1 }, rate: 3.2, prewarm: 8, life: [7, 9], speed: [1.4, 2.1], dir: 'down', spread: 0.3, tex: 'feather', size: [0.62, 0.62, 0.5], sj: [0.7, 1.25], alpha: [0, 1, 1, 0], color: ['#ffffff', '#fff0d0', '#ffb050', '#5a1c0c'], rot: [0, TAU], spin: [-0.9, 0.9] },
      ...[-1, 1].map((q) => ({ at: TIP(q), shape: { k: 'sphere', r: 0.5 }, rate: 46, life: [0.45, 0.9], speed: [0.6, 1.8], dir: 'up', spread: 0.6, tex: 'blaze', size: [0.9, 1.1, 0.4], sj: [0.7, 1.3], alpha: [0, 0.95, 0.8, 0], color: ['#ffffff'], rot: [-0.35, 0.35], when: moving })),
      { at: (I, h) => [h.x, h.y, h.z + 0.05], shape: { k: 'disk', r: 1.1 }, rate: 24, life: [1.1, 2], speed: [0.2, 0.7], dir: 'up', tex: 'blaze', size: [0.7, 1.2, 0.4], sj: [0.6, 1.3], alpha: [0, 1, 0.8, 0], color: ['#ffffff'], rot: [-0.15, 0.15], when: moving },
      { add: 0, solid: 1, at: (I, h) => [h.x, h.y, h.z + 0.4], shape: { k: 'disk', r: 4 }, rate: 5, life: [1.4, 2.4], speed: [1.5, 3.5], dir: 'up', spread: 0.5, tex: 'shard', size: [0.14, 0.18, 0.08], sj: [0.6, 1.5], alpha: [0, 1, 1, 0], pick: ['#3a2018', '#5a2a18', '#1a0e0c'], rot: [0, TAU], spin: [-4, 4], when: still },
      { kind: 'ring', ground: 1, fire: (I) => I.st.now, life: 1.8, r: [2, 12], alpha: [0.8, 0.35, 0], width: [0.4, 0.16, 0.03], color: ['#fff0c0', '#ff9a30', '#8a1c06'] },
    ];
    SIG.paradiselost = {
      vfx: plVfx,
      soft: 1,
      reach: { rx: 13.5, up: 26, dn: 8 },
      plateZ: 25.4,
      view: { k: 0.44, y: -5 },
      init(I, st) { st.ct = 2; st.op = 0.5; st.mv = 0; st.fl = 0; st.now = false; st.vx = 0; st.gr = 1; st.tip = [[0, 0, 0], [0, 0, 0]]; },
      tint() { return { c: [255, 220, 186], k: 0.4, e: 0.03 }; },
      light(I) { return { r: 21, c: '#ffa24a', f: 1, g: 0.42 + 0.25 * ((I.st && I.st.fl) || 0) }; },
      // the light flares, and you lift your head and reach for it, and it goes
      pose(I) {
        const st = I.st, cur = (I.mant && I.mant.cur) || {}, u = st.ct - FLARE, k = (u < -0.4 ? 0 : u < 0.7 ? K.ease((u + 0.4) / 1.1) : 1 - K.ease(cl((u - 1.5) / 1))) * (1 - st.mv); if (k <= 0.01) return null; const mix = (n, v) => (cur[n] || 0) * (1 - k) + v * k;
        return { look: mix('look', 0.62), lean: mix('lean', -0.1), dz: mix('dz', -0.95), armR: mix('armR', 2.5), armRside: mix('armRside', -0.22), armL: mix('armL', 0.35), armLside: mix('armLside', 0.45) };
      },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12, was = st.ct; st.mv += ((mv ? 1 : 0) - st.mv) * Math.min(1, dt * 5); st.ct = (st.ct + dt) % PER; st.now = was < FLARE && st.ct >= FLARE;
        if (st.now) st.fl = 1; else if (st.ct > FLARE + 1.1 || st.ct < FLARE) st.fl = Math.max(0, st.fl - dt * 0.8);
        const to = (mv ? 0.55 + 0.45 * Math.sin(I.t * 5.2) : 0.42 + 0.12 * Math.sin(I.t * 1.2)) + 0.7 * st.fl; st.op += (to - st.op) * Math.min(1, dt * 5);
        if (st.lx !== undefined && dt > 0) st.vx += (Math.max(-9, Math.min(9, (h.x - st.lx) / dt)) - st.vx) * Math.min(1, dt * 6); st.lx = h.x;
        // the ground melts where you kneel; walk, and it cools behind you
        st.gr += ((mv ? 0 : 1) - st.gr) * Math.min(1, dt * (mv ? 6 : 1.8));
        for (const side of [-1, 1]) { const f = wingFrame(I, h, side), e = f.M.fl[f.M.fl.length - 2], p = onWing(f, [e.p[0] + Math.cos(e.a) * e.len, e.p[1] + Math.sin(e.a) * e.len]); st.tip[side > 0 ? 1 : 0] = [p[0], h.y, (h.y * S - p[1]) / C]; }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, r = 7.4 * (0.6 + 0.4 * st.gr); ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.globalAlpha = Math.min(1, st.gr * 1.2); ctx.drawImage(LAVA(0), -r, -r, r * 2, r * 2); K.add(ctx); ctx.globalAlpha = st.gr * (0.55 + 0.2 * Math.sin(t * 1.7) + 0.3 * st.fl); ctx.drawImage(LAVA(1), -r, -r, r * 2, r * 2); ctx.globalAlpha = 1; K.glow(ctx, '#ff6a1a', 0, 0, 8, 0.32 + 0.2 * st.fl); K.norm(ctx); ctx.restore();
      },
      solidBack(ctx, I, h) { wings(ctx, I, h, false); },
      solidFront(ctx, I, h) { wings(ctx, I, h, true); },
      back() {}, front() {},
    };
  }
})();
