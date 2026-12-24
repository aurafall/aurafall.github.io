'use strict';
/* Aurafall — hand-built signatures for Shatterpoint, Supernova and Fragmented. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const lerp = A.lerp;

  // =====================================================================
  // SHATTERPOINT — the exact place reality cracked, and you are the impact. The air round you is
  // glass, and your fist has just gone through it: eighty pieces of it hang where the blow threw them,
  // on every side of you, turning, and white light comes through the hole and splits into colours.
  // The cracks run on through the air. Then it all goes backwards: every piece comes home, and for
  // a moment you stand inside a whole crystal; and you hit it again.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V, PER = 9.6, BACK = 5, HOME = 7.4, WIND = 7.8;
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, LIT = nrm([-0.45, 0.4, 0.85]);
    // ---- the crystal: a ball of triangles, each of them a piece with a place, a way out and an axis of its own
    const SH = []; {
      const g = (1 + Math.sqrt(5)) / 2, P = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(nrm);
      const T = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]], rr = K.rng(208), M = {};
      // no two alike: where an edge is broken it is not broken in the middle
      const mid = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (M[k]) return M[k]; const u = 0.36 + 0.28 * rr(), p = a < b ? P[a] : P[b], q = a < b ? P[b] : P[a]; return (M[k] = nrm([0, 1, 2].map((j) => p[j] + (q[j] - p[j]) * u))); };
      for (const [a, b, c] of T) { const x = mid(a, b), y = mid(b, c), z = mid(c, a); for (const t of [[P[a], x, z], [x, P[b], y], [z, y, P[c]], [x, y, z]]) { const m = [0, 1, 2].map((j) => (t[0][j] + t[1][j] + t[2][j]) / 3); SH.push({ d: nrm(m), p: t.map((v) => v.map((q, j) => q - m[j])), m, ax: nrm([rr() - 0.5, rr() - 0.5, rr() - 0.5]), sp: (rr() < 0.5 ? -1 : 1) * (0.7 + rr()), k: 0.35 + 0.85 * Math.pow(rr(), 0.8), ph: rr() * TAU, hu: (rr() * 4) | 0 }); } }
    }
    const TINT = [[120, 226, 255], [170, 200, 255], [206, 170, 255], [130, 255, 236]], R0 = 3.5, OUT = 4.6;
    // how far out the pieces are, a moment u after the blow
    const out = (u) => (u < BACK ? (1 - Math.exp(-u * 7)) * (0.92 + 0.03 * u) : u < HOME ? (0.92 + 0.03 * BACK) * (1 - Math.pow((u - BACK) / (HOME - BACK), 2.4)) : 0);
    // every piece as it is now: its corners, how it faces the light, how far from the eye
    function pieces(I) {
      const st = I.st; if (st.pt === I.t && st.ps) return st.ps; st.pt = I.t; const e = st.e, t = I.t, O = st.O, sy = Math.sin(t * 0.12), cy = Math.cos(t * 0.12), L = [];
      for (const s of SH) {
        const k = e * s.k, r = OUT * k, an = e * (s.sp * (1.2 + t * 0.35) + s.ph), c = Math.cos(an), n = Math.sin(an), sz = R0 * (1 - 0.06 * (1 - e));
        const q = s.p.map((v) => { const w = V.rot(v, s.ax, c, n); return w; }), D = [s.d[0] * cy - s.d[1] * sy, s.d[0] * sy + s.d[1] * cy, s.d[2]], M0 = [s.m[0] * cy - s.m[1] * sy, s.m[0] * sy + s.m[1] * cy, s.m[2]];
        const bob = e * 0.25 * Math.sin(t * 0.9 + s.ph), m = [O[0] + M0[0] * sz + D[0] * r, O[1] + M0[1] * sz + D[1] * r, O[2] + M0[2] * sz * 1.25 + D[2] * r * 1.35 + bob];
        const p = q.map((w) => { const x = w[0] * cy - w[1] * sy, y = w[0] * sy + w[1] * cy; return [m[0] + x * sz, m[1] + y * sz, m[2] + w[2] * sz * 1.25]; }); if (p[0][2] < 0.02 && p[1][2] < 0.02 && p[2][2] < 0.02) continue;
        const a = [0, 1, 2].map((j) => p[1][j] - p[0][j]), b = [0, 1, 2].map((j) => p[2][j] - p[0][j]); let N = nrm([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]); if (N[1] * C + N[2] * S < 0) N = N.map((v) => -v);
        L.push({ p, m, y: m[1], d: m[1] * C + m[2] * S, sh: Math.pow(Math.max(0, N[0] * LIT[0] + N[1] * LIT[1] + N[2] * LIT[2]), 7), fa: N[1] * C + N[2] * S, c: TINT[s.hu] });
      }
      L.sort((u, v) => u.d - v.d); return (st.ps = L);
    }
    function glass(ctx, I, h, front) {
      ctx.lineJoin = 'round';
      for (const s of pieces(I)) {
        if ((s.y >= h.y) !== front) continue; const Q = s.p.map((q) => [q[0], BY(q[1], q[2])]), path = (dx) => { ctx.beginPath(); ctx.moveTo(Q[0][0] + dx, Q[0][1]); ctx.lineTo(Q[1][0] + dx, Q[1][1]); ctx.lineTo(Q[2][0] + dx, Q[2][1]); ctx.closePath(); };
        // dark glass, deep in the middle, that only shines where it turns to the light (in front of you, whole, it is thin enough to see you through)
        const e = I.st.e, al = front ? 0.24 + 0.56 * e : 0.84, dk = 0.3 + 0.4 * s.fa, col = (k, w) => s.c.map((v, j) => Math.min(255, (v * dk * k + [4, 12, 34][j] + 255 * w) | 0)).join(','); path(0); const g = ctx.createLinearGradient(Q[0][0], Q[0][1], (Q[1][0] + Q[2][0]) / 2, (Q[1][1] + Q[2][1]) / 2); g.addColorStop(0, `rgba(${col(0.95, s.sh * 0.8)},${al})`); g.addColorStop(0.5, `rgba(${col(0.2, s.sh * 0.35)},${al})`); g.addColorStop(1, `rgba(${col(0.62, s.sh * 0.6)},${al})`); ctx.fillStyle = g; ctx.fill();
        ctx.lineWidth = 0.07; path(-0.05); ctx.strokeStyle = 'rgba(255,80,190,0.6)'; ctx.stroke(); path(0.05); ctx.strokeStyle = 'rgba(70,220,255,0.75)'; ctx.stroke(); path(0); ctx.lineWidth = 0.05; ctx.strokeStyle = 'rgba(246,255,255,0.95)'; ctx.stroke();
      }
    }
    // the edges keep their light in the dark, and a face that catches it flashes
    function gleam(ctx, I, h, pass) {
      const f = pass === 'front', dk = h.preview ? 0.7 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0; K.add(ctx); ctx.beginPath();
      for (const s of pieces(I)) { if ((s.y >= h.y) !== f) continue; s.p.forEach((q, i) => (i ? ctx.lineTo(q[0], BY(q[1], q[2])) : ctx.moveTo(q[0], BY(q[1], q[2])))); ctx.closePath(); }
      ctx.lineJoin = 'round'; ctx.strokeStyle = `rgba(60,200,255,${0.05 + 0.08 * dk + 0.4 * I.st.fx})`; ctx.lineWidth = 0.24; ctx.stroke(); ctx.strokeStyle = `rgba(190,246,255,${0.15 + 0.5 * dk})`; ctx.lineWidth = 0.06; ctx.stroke();
      for (const s of pieces(I)) if ((s.y >= h.y) === f && s.sh > 0.45) { const r = 1.5 * s.sh, x = s.m[0], y = BY(s.m[1], s.m[2]); ctx.globalAlpha = Math.min(1, (s.sh - 0.4) * 2); ctx.drawImage(V.tex('glint', '#e8ffff'), x - r, y - r, r * 2, r * 2); } ctx.globalAlpha = 1; K.norm(ctx);
    }
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], OC = (I) => I.st.O, hit = (I) => I.st.now, ICE = ['#e8ffff', '#5ae0ff', '#4a7aff', '#4a2ad0'], RAIN = ['#ff3a7a', '#ff9a2a', '#ffe04a', '#3af0a0', '#2ac8ff', '#5a6aff', '#c04aff'], ICY = ['#ffffff', '#8af0ff', '#c8b0ff', '#ff9ad8'];
    const open = (I) => (I.st.e > 0.5 ? 1 : 0), heal = (I) => (I.st.u > BACK && I.st.u < HOME ? 1 : 0), apart = (I) => cl(I.st.e * 1.4);
    // white light coming through the hole, split
    const prism = (i) => { const an = (I) => (i / 7) * TAU + I.t * 0.22 + 0.25 * Math.sin(I.t * 0.7 + i), el = 0.25 + 0.5 * A.hash(i * 3.7); return { when: apart, kind: 'beam', tex: 'flow', v: i % 2, tile: 7, scroll: 13 + i, seg: 12, from: (I) => OC(I), to: (I) => { const O = OC(I), a = an(I), L = 8.4; return [O[0] + Math.cos(a) * L * Math.cos(el * 0.6), O[1] + Math.sin(a) * L * 0.8 * Math.cos(el * 0.6), O[2] + Math.sin(el * 2 - 0.5 + 0.3 * Math.sin(I.t * 0.5 + i * 2)) * L * 1.25]; }, width: [0.3, 1.5, 2.6], color: ['#ffffff', RAIN[i], RAIN[i]], alpha: [0.9, 0.8, 0.45, 0] }; };
    const flown = (I, h, i, a) => { const O = I.st.O, w = a + i * 2.1, tl = 0.5 + i * 0.55, r = 6.6 + 0.8 * Math.sin(a * 0.7 + i); const x = Math.cos(w) * r, y = Math.sin(w) * r; return [O[0] + x, O[1] + y * Math.cos(tl) * 0.95, O[2] + 0.6 + y * Math.sin(tl) * 1.1]; };
    // ---- the pieces its effects are made of
    {
      const V = A.FX.V;
      V.def('sliver', (g, c, v, N) => { const m = N / 2; for (const [d, k, al] of [[-1, 0.75, 1], [1, 0.1, 0.7]]) { g.fillStyle = V.rgba(V.hot(c, k), al); g.beginPath(); g.moveTo(0, m); g.lineTo(N * 0.7, m + d * N * 0.11); g.lineTo(N, m); g.closePath(); g.fill(); } });
      V.lay('splinters', (g, s, k, c, i) => { const L = s * (i % 3 ? 0.6 : 1.25), w = s * 0.085; for (const [y, h, al] of [[-w, 0.45, 0.95], [w, 0.02, 0.5]]) { g.fillStyle = V.rgba(V.hot(c, h), al); g.beginPath(); g.moveTo(-L * 0.55, 0); g.lineTo(0, y); g.lineTo(L, 0); g.closePath(); g.fill(); } }, { n: 30, r0: 0.6, s0: 0.3, sj: 0.8, jit: 0.16, out: 1, vars: 3, size: 288 });
      V.def('facets', (g, c, v, N) => { const m = N / 2, r = K.rng(4 + v * 9), n = 9, P = [], Q = []; g.translate(m, m); g.lineJoin = 'miter'; for (let i = 0; i < n; i++) { const a = ((i + 0.6 * r()) / n) * TAU; P.push([Math.cos(a) * m * 0.93, Math.sin(a) * m * 0.93]); Q.push([Math.cos(a + 0.2) * m * (0.62 + 0.12 * r()), Math.sin(a + 0.2) * m * (0.62 + 0.12 * r())]); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (const [T, al] of [[[P[i], P[j], Q[i]], 0.28 * r()], [[Q[i], Q[j], P[j]], 0.16 * r()]]) { g.fillStyle = V.rgba(V.hot(c, 0.4), al); g.beginPath(); T.forEach((q) => g.lineTo(...q)); g.closePath(); g.fill(); } } V.lit(g, c, 2, 1, (q) => { for (let i = 0; i <= n; i++) q.lineTo(...P[i % n]); }); V.lit(g, c, 1, 0.7, (q) => { for (let i = 0; i < n; i++) { q.moveTo(...P[i]); q.lineTo(...Q[i]); q.lineTo(...P[(i + 1) % n]); } }); }, { vars: 2, size: 256 });
      // white light, come apart
      V.def('prismstar', (g, c, v, N) => { const m = N / 2; g.globalCompositeOperation = 'lighter'; [[-0.045, [255, 40, 70]], [0, [40, 255, 110]], [0.045, [60, 90, 255]]].forEach(([d, col]) => { g.save(); g.translate(m + d * N, m); g.rotate(v * 0.5); for (let k = 0; k < 6; k++) { const L = m * (k % 3 ? 0.45 : 0.95); g.rotate(TAU / 6); g.fillStyle = V.rgba(col, 0.95); g.beginPath(); g.moveTo(0, -N * 0.022); g.lineTo(L, 0); g.lineTo(0, N * 0.022); g.fill(); } g.restore(); }); void c; }, { vars: 2, size: 96 });
      // a spike of it, standing on the bottom edge
      V.def('spike', (g, c, v, N) => { for (const [x, w, h, l] of [[0.5, 0.13, 0.96, 0], [0.32, 0.08, 0.55, -0.12], [0.68, 0.09, 0.66, 0.12]]) { const b = [x * N, N], t = [(x + l) * N, N * (1 - h)], s = N * w; for (const [d, k, al] of [[-1, 0.4, 0.9], [1, 0.0, 0.55]]) { g.fillStyle = V.rgba(V.hot(c, k), al); g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] + d * s, N * (1 - h * 0.12)); g.lineTo(t[0] + d * s * 0.6, t[1] + N * 0.16); g.lineTo(t[0], t[1]); g.closePath(); g.fill(); } g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(t[0], t[1] + N * 0.1); g.stroke(); } }, { size: 96 });
      V.band('facetband', 4, (g, w, N, c, i) => { const h = N * 0.4, T = (p, k, al) => { g.fillStyle = V.rgba(V.hot(c, k), al); g.beginPath(); p.forEach((q) => g.lineTo(...q)); g.closePath(); g.fill(); }; T([[-w / 2, h], [w / 2, h], [0, -h]], i & 1 ? 0.6 : 0.15, 0.85); T([[0, -h], [w, -h], [w / 2, h]], i & 1 ? 0 : 0.35, 0.5); g.strokeStyle = V.rgba(V.hot(c, 0.9), 1); g.lineWidth = N * 0.016; g.beginPath(); g.moveTo(-w / 2, h); g.lineTo(0, -h); g.lineTo(w / 2, h); g.stroke(); });
    }
    const spVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => glass(ctx, I, h, pass === 'solidFront') },
      // behind it all, and the hole itself: white, with the dark blue of elsewhere round it
      { lo: 1, hq: 1, kind: 'glow', side: -1, at: OC, r: 9.4, color: '#1a5aff', alpha: 0.32, pulse: [0.05, 1.3] },
      { lo: 2, kind: 'glow', side: -1, at: OC, tex: 'splinters', r: 6.4, spin: 0.14, color: '#2a90ff', alpha: 0.5, pulse: [0.16, 2.6] },
      { kind: 'glow', side: -1, at: OC, tex: 'crack', v: 0, r: 7.4, color: '#7ae8ff', alpha: 0.9, pulse: [0.12, 5] },
      { hq: 1, kind: 'glow', side: -1, at: OC, tex: 'crack', v: 1, r: 5.2, spin: 0, color: '#d08aff', alpha: 0.6, pulse: [0.2, 7] },
      ...[0, 1, 2, 3, 4, 5, 6].map(prism),
      { on: 1, kind: 'draw', draw: gleam },
      // the air goes on breaking, here and there, all round you
      { local: 1, at: B(5), shape: { k: 'shell', r: 6.6, r0: 3.6, fz: 1 }, rate: 4.4, prewarm: 1, life: [0.4, 0.8], tex: 'crack', size: [0.8, 1.9, 2.1], sj: [0.5, 1.3], alpha: [0, 1, 0.8, 0], pick: ['#8af0ff', '#c8a0ff', '#ff8ad0'], rot: [0, TAU] },
      { solid: 1, add: 0, local: 1, at: B(5), shape: { k: 'shell', r: 7.2, r0: 3.4, fz: 1.1 }, rate: 14, prewarm: 4, life: [2, 3.6], speed: [0.1, 0.6], orbit: 0.22, tex: 'shard', size: [0.12, 0.28, 0.12], sj: [0.6, 1.9], alpha: [0, 1, 1, 0], pick: ['#eaffff', '#8ae8ff', '#c8b0ff', '#4ab8e0'], rot: [0, TAU], spin: [-2.4, 2.4] },
      // three splinters that never stopped
      { kind: 'orbit', n: 3, speed: 1.7, path: flown, trail: { ribbon: 1, tex: 'facetband', tile: 2.2, time: 0.95, width: [0.3, 0.75, 0.5, 0.2, 0], color: ['#ffffff', '#6ae4ff', '#5a7aff', '#a04aff'], alpha: [0.95, 0.85, 0.5, 0.2, 0] }, draw: (ctx, p, i, I) => { const x = p[0], y = BY(p[1], p[2]), r = 1.5; K.add(ctx); ctx.drawImage(V.tex('glow', '#4ac8ff'), x - r, y - r, r * 2, r * 2); ctx.save(); ctx.translate(x, y); ctx.rotate(I.t * 3 + i); ctx.drawImage(V.tex('glint', '#ffffff'), -r * 0.8, -r * 0.8, r * 1.6, r * 1.6); ctx.restore(); } },
      // winds and edges
      { local: 1, at: OC, shape: { k: 'sphere', r: 0.6 }, rate: 34, when: open, life: [0.5, 0.9], speed: [6, 12], dir: 'out', tex: 'sliver', stretch: 0.15, maxLen: 2.8, size: [0.06, 0.14, 0.04], alpha: [0, 0.95, 0], pick: ['#ffffff', ...RAIN] },
      { kind: 'arc', n: 2, every: [0.25, 0.7], life: 0.24, jag: 0.8, seg: 11, ends: (I) => { const L = pieces(I), a = L[(Math.random() * L.length) | 0], b = Math.random() < 0.4 ? null : L[(Math.random() * L.length) | 0]; return [a ? a.m : OC(I), b ? b.m : OC(I)]; }, width: [0.13, 0.05], color: ['#ffffff', '#5ad8ff'], alpha: 1 },
      // the ground is broken too
      { lo: 2, kind: 'draw', draw: (ctx, I, h, pass) => { if (pass !== 'back') return; const st = I.st; ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx); for (const [v, r, a, c] of [[0, 7.6, 0.75, '#4ad0ff'], [2, 5.4, 0.5, '#a07aff']]) { ctx.globalAlpha = Math.min(1, a * (0.7 + 0.12 * Math.sin(I.t * 4 + v)) + 0.4 * st.fx); ctx.drawImage(V.tex('crack', c, v), -r, -r, r * 2, r * 2); } K.norm(ctx); ctx.restore(); } },
      // on you
      { kind: 'trail', ribbon: 1, tex: 'facetband', tile: 2.2, at: (I, h) => K.hand(h, 1), time: 0.7, width: [0.2, 0.7, 0.4, 0], color: ['#ffffff', '#5ad8ff', '#6a5aff'], alpha: [0.9, 0.6, 0] },
      { at: (I, h) => K.hand(h, 1), shape: { k: 'sphere', r: 0.4 }, rate: 24, life: [0.3, 0.7], speed: [1, 4], tex: 'sliver', stretch: 0.12, maxLen: 1.4, size: [0.1, 0.1, 0.02], alpha: [1, 0.9, 0], pick: ICY },
      // the blow
      { solid: 1, add: 0, at: OC, shape: { k: 'sphere', r: 1.6 }, rate: 520, when: (I) => (I.st.u < 0.1 ? 1 : 0), life: [1, 2.4], speed: [6, 17], drag: 2.6, acc: [0, 0, -3], tex: 'shard', size: [0.36, 0.28, 0.1], sj: [0.5, 1.6], alpha: [1, 1, 0], pick: ['#eaffff', '#8ae8ff', '#c8b0ff', '#4ab8e0'], rot: [0, TAU], spin: [-9, 9] },
      { at: OC, shape: { k: 'sphere', r: 0.8 }, rate: 900, when: (I) => (I.st.u < 0.12 ? 1 : 0), life: [0.5, 1.1], speed: [12, 26], drag: 2, tex: 'sliver', stretch: 0.1, maxLen: 3.6, size: [0.18, 0.14, 0.02], alpha: [1, 1, 0], pick: ['#ffffff', ...RAIN] },
      { at: OC, shape: { k: 'sphere', r: 3 }, rate: 60, when: (I) => (I.st.u < 0.14 ? 1 : 0), life: [0.5, 0.9], tex: 'crack', size: [1.2, 3.2, 3.4], sj: [0.6, 1.3], alpha: [1, 0.9, 0], pick: ['#ffffff', '#8af0ff', '#d0a0ff'], rot: [0, TAU] },
      ...[0.79, -0.3, 1.8].map((tl, i) => ({ hq: i === 2 ? 1 : 0, kind: 'ring', local: 1, at: OC, axis: () => V.plane([0.3 * (i - 1), Math.sin(tl), Math.cos(tl)]), fire: hit, life: 0.9 + i * 0.15, r: [0.6, 11], alpha: [1, 0.6, 0], width: [0.7, 0.3, 0.03], color: ['#ffffff', '#8af0ff', '#6a5aff'] })),
      { kind: 'ring', ground: 1, fire: hit, life: 1.2, r: [0.6, 10], alpha: [0.95, 0.45, 0], width: [0.6, 0.2, 0.03], color: ['#ffffff', '#8af0ff', '#6a8aff'] },
      // and back
      { at: OC, shape: { k: 'shell', r: 8.4, r0: 6 }, rate: 90, when: heal, life: [0.5, 0.8], speed: [7, 11], dir: 'in', tex: 'sliver', stretch: 0.15, maxLen: 2.4, size: [0.06, 0.14, 0.08], alpha: [0, 0.95, 0.6, 0], pick: ICY },
      { solid: 1, add: 0, at: B(0.2), shape: { k: 'cyl', r: 1.8, h: 4 }, rate: 16, life: [0.9, 1.8], speed: [0.3, 1.2], acc: [0, 0, -2], tex: 'shard', size: [0.34, 0.26, 0.06], sj: [0.6, 1.5], alpha: [1, 1, 0], pick: ['#eaffff', '#8ae8ff', '#c8b0ff'], rot: [0, TAU], spin: [-6, 6], when: (I) => I.st.mv },
      // it breaks again and again in the air round you: out at once, and then hanging there
      { lo: 2, local: 1, at: B(4.6), flat: [0.1, 1.2], rate: 1, prewarm: 2, life: [1.7, 2.6], tex: 'splinters', size: [1, 6.6, 7.2, 7.4, 7.5], alpha: [0.8, 0.55, 0.45, 0.3, 0], rot: [0, TAU], pick: ['#2a9aff', '#6a6aff', '#4ad0ff'] },
      { local: 1, at: B(5), shape: { k: 'sphere', r: 7.2, fz: 1.05 }, rate: 19, prewarm: 2, life: [0.5, 1.2], tex: 'prismstar', size: [0, 0.95, 0.1], sj: [0.5, 1.6], alpha: [0, 1, 0], pick: ['#ffffff'], rot: [0, TAU] },
      // and the ground answers: plates of it, and spikes that jump up and go to pieces
      { lo: 2, local: 1, at: B(0.1), flat: [0, 0], rate: 0.7, prewarm: 2, life: [1.8, 2.4], tex: 'facets', size: [0.6, 6, 7.4, 7.8], alpha: [1, 0.85, 0.5, 0], rot: [0, TAU], pick: ['#3ab0ff', '#7a7aff'] },
      { local: 1, at: B(0.8), shape: { k: 'ring', r: 6.6, r0: 2.6 }, rate: 13, prewarm: 2, life: [1.4, 2.4], tex: 'spike', size: [0.2, 1, 1.02, 1, 0.9], sj: [0.5, 1.5], alpha: [1, 1, 1, 0], pick: ['#2a90ff', '#6a70ff', '#4ad8ff'], rot: [-0.3, 0.3] },
      { at: B(0.8), shape: { k: 'disk', r: 2.4 }, rate: 24, life: [1, 1.9], tex: 'spike', size: [0.2, 1, 1, 0.9], sj: [0.5, 1.5], alpha: [1, 1, 1, 0], pick: ['#2a90ff', '#6a70ff', '#4ad8ff'], rot: [-0.35, 0.35], when: (I) => I.st.mv },
      { at: B(3), shape: { k: 'body' }, rate: 6, life: [0.16, 0.34], tex: 'crack', size: [0.9, 1.3], sj: [0.6, 1.3], alpha: [1, 0.8, 0], pick: ['#8af0ff', '#d0a0ff'], rot: [0, TAU] },
      { at: B(3), shape: { k: 'body' }, rate: 20, life: [0.5, 1.1], speed: [1, 3], dir: 'out', drag: 2.4, tex: 'shard', size: [0.24, 0.24, 0.04], sj: [0.5, 1.5], alpha: [1, 1, 0], pick: ['#8af0ff', '#c0c8ff', '#ffffff'], rot: [0, TAU], spin: [-5, 5] },
    ];
    SIG.shatterpoint = {
      parts: { glass, gleam },
      vfx: spVfx,
      soft: 1,
      reach: { rx: 10.5, up: 22, dn: 7.5, mv: 3.5 },
      plateZ: 20.6,
      view: { k: 0.42, y: -3.8 },
      // the glass is glass: it hides what burns behind it
      occlude(ctx, I) { ctx.fillStyle = '#000'; const e = I.st.e; for (const s of pieces(I)) { ctx.globalAlpha = s.y >= I.st.O[1] ? 0.2 + 0.5 * e : 0.8; ctx.beginPath(); s.p.forEach((q, i) => (i ? ctx.lineTo(q[0], BY(q[1], q[2])) : ctx.moveTo(q[0], BY(q[1], q[2])))); ctx.closePath(); ctx.fill(); } ctx.globalAlpha = 1; },
      init(I, st) { st.u = 0.6; st.e = 0; st.fx = 0; st.now = false; st.mv = 0; st.O = [0, 0, 4]; st.ps = null; },
      tint() { return { c: [222, 244, 255], k: 0.42, e: 0.03 }; },
      light(I) { return { r: 18, c: '#6ad4ff', f: 0.95, g: 0.36 + 0.4 * ((I.st && I.st.fx) || 0) }; },
      // the pane comes whole; you wind up, and put your fist through it
      pose(I) {
        const u = I.st.u, cur = (I.mant && I.mant.cur) || {}, w = u >= WIND ? K.ease(cl((u - WIND) / 1.1)) * (1 - cl((u - (PER - 0.12)) / 0.1)) : 0, p = u >= PER - 0.13 ? K.ease(cl((u - (PER - 0.13)) / 0.12)) : u < 1.3 ? 1 - K.ease(cl((u - 0.6) / 0.7)) : 0;
        if (w <= 0 && p <= 0) return null;
        const o = {}, mix = (key, v, k) => { o[key] = (o[key] !== undefined ? o[key] : cur[key] || 0) * (1 - k) + v * k; };
        mix('armR', -0.9, w); mix('armRside', -0.4, w); mix('armL', 0.75, w); mix('armLside', 0.2, w); mix('lean', -0.14, w); mix('roll', -0.08, w); mix('look', 0.12, w);
        mix('armR', 1.55, p); mix('armRside', 0.08, p); mix('armL', -0.55, p); mix('armLside', 0.35, p); mix('lean', 0.3, p); mix('roll', 0.06, p); mix('look', -0.05, p);
        return o;
      },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12, was = st.u; st.now = false; st.O = [h.x, h.y - 0.1, h.z + 4.6]; st.mv += ((mv ? 1 : 0) - st.mv) * Math.min(1, dt * 5);
        // walking keeps the pieces out; it only heals while you stand
        if (!(mv && st.u > BACK - 0.6 && st.u < BACK)) st.u += dt;
        if (st.u >= PER) { st.u = 0; st.now = true; st.fx = 1; I.glitchAmt = Math.max(I.glitchAmt || 0, 0.16); }
        if (was < HOME && st.u >= HOME) st.fx = 0.55;
        st.e = out(st.u); st.fx = Math.max(0, st.fx - dt * 1.6);
      },
      ground(ctx, I, h) { const B0 = A.Biomes, dk = h.preview ? 1 : B0 && B0.darkness ? B0.darkness() : 1; ctx.save(); K.ground(ctx, h.x, h.y - 1.5, h.z); const g = ctx.createRadialGradient(0, 0, 2.5, 0, 0, 12); g.addColorStop(0, `rgba(4,14,44,${0.12 + 0.5 * dk})`); g.addColorStop(0.55, `rgba(4,12,40,${0.07 + 0.34 * dk})`); g.addColorStop(1, 'rgba(2,8,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill(); ctx.translate(0, 1.5); K.add(ctx); K.glow(ctx, '#3ab8ff', 0, 0, 7, 0.36 + 0.3 * I.st.fx); K.norm(ctx); ctx.restore(); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // SUPERNOVA — you are the core of a star. A cracked shell of black rock holds the fire in round you,
  // open where it is looked into; light stands in every crack, loops of plasma arch from plate to
  // plate, and one ring of torn gas after another is thrown off, gold, then rose, then blue as it
  // cools. The plates lift, the cracks go white, it falls in on itself as you curl up — and it goes
  // off, flinging you open and the shell with you. A nebula hangs round you, a pulsar sweeps through
  // it, and piece by piece the shell gathers again.
  // =====================================================================
  {
    const PER = 18, UNST = 9.5, COLL = 12.2, TB = 12.9, REB = 16.2;
    const CAM = [0, C, S];
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    // turn a direction about the star's tilted axis
    const TL = 0.42, cT = Math.cos(TL), sT = Math.sin(TL);
    const spin = (v, a) => { const ca = Math.cos(a), sa = Math.sin(a), x = v[0] * ca - v[1] * sa, y = v[0] * sa + v[1] * ca, z = v[2]; return [x, y * cT - z * sT, y * sT + z * cT]; };
    // loops of fire: two feet on the surface and an arch between them
    const LOOP = [];
    for (let i = 0; i < 7; i++) {
      const c = nrm([A.hash(i * 2.3) - 0.5, A.hash(i * 4.7) - 0.5, (A.hash(i * 6.1) - 0.5) * 1.4]);
      const tg = nrm([-c[1], c[0], 0.3 * (A.hash(i * 8.9) - 0.5)]), sp = 0.24 + A.hash(i * 9.7) * 0.18;
      LOOP.push({ f0: nrm([c[0] + tg[0] * sp, c[1] + tg[1] * sp, c[2] + tg[2] * sp]), f1: nrm([c[0] - tg[0] * sp, c[1] - tg[1] * sp, c[2] - tg[2] * sp]), h: 0.2 + A.hash(i * 11.3) * 0.26, ph: A.hash(i * 12.7) * TAU });
    }
    // the star's radius and heat through the cycle
    const RS = 1.24;
    const phase = (ct) => {
      if (ct < UNST) { const born = ct < 1.5 ? K.ease(ct / 1.5) : 1; return { R: RS * (lerp(0.5, 2.9, born) + Math.sin(ct * 1.7) * 0.08), hot: 0, un: 0 }; }
      if (ct < COLL) { const k = (ct - UNST) / (COLL - UNST); return { R: RS * (2.9 + k * 0.9 + Math.sin(ct * (14 + k * 30)) * 0.12 * k), hot: k, un: k }; }
      if (ct < TB) { const k = (ct - COLL) / (TB - COLL); return { R: RS * lerp(3.8, 0.1, k * k), hot: 1, un: 1, col: k }; }
      if (ct < REB) return { R: 0, hot: 1, rem: 1 };
      { const k = (ct - REB) / (PER - REB); return { R: RS * K.ease(k) * 0.6, hot: 0, born: k }; }
    };
    function streakUpd(p, dt) { const k = Math.max(0, 1 - 1.4 * dt); p.vx *= k; p.vy *= k; p.vz *= k; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
    function streakDraw(ctx, p, bx, by, a, k) {
      const ex = bx - p.vx * 0.07, ey = BY(p.y - p.vy * 0.07, p.z - p.vz * 0.07);
      ctx.strokeStyle = A.rgb(k < 0.3 ? '#ffffff' : p.c || '#ffb84a', a); ctx.lineWidth = p.sz; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(bx, by); ctx.stroke();
    }
    function plasmaDraw(ctx, p, bx, by, a, k) { K.glow(ctx, k < 0.35 ? '#ffd080' : '#ff5a1a', bx, by, p.sz * (1 + k * 1.5), a * 0.55); }
    function plasmaUpd(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
    // the loops: points in the world, each marked as on the near or far side of the star
    function loopPts(I, L, i) {
      const st = I.st, R = st.ph.R, c = st.C, rot = I.t * 0.12;
      const f0 = spin(L.f0, rot), f1 = spin(L.f1, rot), er = st.ei === i ? 1 + 3.2 * K.ease(st.ek) : 1, un = st.ph.un || 0;
      const hgt = L.h * (0.75 + 0.25 * Math.sin(I.t * 0.9 + L.ph)) * (1 + un * 0.7) * er, out = [];
      for (let k = 0; k <= 16; k++) {
        const u = k / 16, v = nrm([lerp(f0[0], f1[0], u), lerp(f0[1], f1[1], u), lerp(f0[2], f1[2], u)]), r = R * (1 + hgt * Math.sin(u * Math.PI));
        const p = [v[0] * r, v[1] * r, v[2] * r];
        out.push([c[0] + p[0], BY(c[1] + p[1], c[2] + p[2]), p[1] * C + p[2] * S]);
      }
      return out;
    }
    function loops(ctx, I, front) {
      const st = I.st, hot = st.ph.hot, t = I.t;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let i = 0; i < LOOP.length; i++) {
        const la = st.la[i];
        if (la <= 0.02) continue;
        const P = loopPts(I, LOOP[i], i), ea = st.ei === i ? 1 - cl((st.ek - 0.7) / 0.3) : 1;
        for (const [w, c, al] of [[0.55, hot > 0.5 ? '#ffd8a0' : '#ff3a10', 0.16], [0.24, hot > 0.5 ? '#fff0d0' : '#ff7a20', 0.4], [0.07, hot > 0.5 ? '#ffffff' : '#ffe0a0', 0.85]]) {
          ctx.strokeStyle = A.rgb(c, al * la * ea); ctx.lineWidth = w; ctx.beginPath();
          let on = false;
          for (let k = 0; k < P.length; k++) { const f = P[k][2] >= 0; if (f === front) { on ? ctx.lineTo(P[k][0], P[k][1]) : ctx.moveTo(P[k][0], P[k][1]); on = true; } else on = false; }
          ctx.stroke();
        }
        // plasma running along it
        const u = (t * 0.45 + LOOP[i].ph) % 1, q = P[Math.round(u * 16)];
        if ((q[2] >= 0) === front) K.glow(ctx, '#fff0c8', q[0], q[1], 0.55, 0.8 * la * ea);
      }
    }
    // ---- the shell: thick plates of black rock on a sphere, the gaps between them full of light.
    // The ones that would come between you and the eye draw back, so you are always seen inside it
    const PLATE = []; { const n = 30, r = K.rng(88); for (let i = 0; i < n; i++) { const z = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - z * z), th = i * 2.39996, v = [Math.cos(th) * q, Math.sin(th) * q, z], u = nrm(Math.abs(v[2]) > 0.9 ? [1, 0, 0] : [-v[1], v[0], 0]), w = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], m = 6 + (i % 2), P = []; for (let k = 0; k < m; k++) { const a = (k / m) * TAU + r() * 0.5, d = 0.3 + r() * 0.12; P.push([u[0] * Math.cos(a) * d + w[0] * Math.sin(a) * d, u[1] * Math.cos(a) * d + w[1] * Math.sin(a) * d, u[2] * Math.cos(a) * d + w[2] * Math.sin(a) * d]); } PLATE.push({ v, P, t: 0.09 + 0.08 * r(), c: 0.8 + 0.4 * r(), ph: r() * TAU }); } }
    function plates(I) {
      const st = I.st, t = I.t; if (st.pf === t && st.pp) return st.pp; st.pf = t; const ph = st.ph, ct = st.ct, L = (st.pp = []); if (!ph) return L;
      // how far they stand off, and how much of them there is
      const go = ct >= TB && ct < REB ? ct - TB : -1, R = go >= 0 ? 1 + 15 * (1 - Math.exp(-go * 2.2)) : ph.born !== undefined ? lerp(7.5, RS * 1.2, K.ease(cl(ph.born * 1.05))) : Math.max(ph.R, 0.25), sc = go >= 0 ? cl(1.1 - go * 0.8) : ph.born !== undefined ? K.ease(cl(ph.born * 1.6)) : 1, un = go >= 0 ? 0 : ph.un || 0, base = go >= 0 ? RS * 3.4 : ph.born !== undefined ? RS * 1.5 : Math.max(ph.R, 0.25); if (sc < 0.02) return L;
      const cc = st.C, e = go >= 0 ? go * 5 : 0;
      for (const p of PLATE) {
        const v = spin(p.v, t * 0.12), f = v[1] * CAM[1] + v[2] * CAM[2], k = go >= 0 ? 1 : Math.max(st.shut || 0, cl((0.52 - f) / 0.22)); if (k * sc < 0.03) continue;
        const r = R * (1.02 + 0.025 * Math.sin(t * 1.3 + p.ph) + un * (0.1 + 0.05 * Math.sin(t * 31 + p.ph))), ce = Math.cos(e + p.ph * 0), se = Math.sin(e), pt = (q, d) => { let w = spin(q, t * 0.12); if (e) w = [w[0] * ce - w[2] * se, w[1], w[0] * se + w[2] * ce]; const s = base * k * sc; return [cc[0] + v[0] * (r - d * base) + w[0] * s, cc[1] + v[1] * (r - d * base) + w[1] * s, cc[2] + v[2] * (r - d * base) + w[2] * s]; };
        const O = p.P.map((q) => pt(q, 0)), N = p.P.map((q) => pt([q[0] * 0.9, q[1] * 0.9, q[2] * 0.9], p.t)); L.push({ f, k: k * sc, O, N, c: p.c, y: v[1], v });
      }
      return L.sort((a, b) => a.f - b.f);
    }
    const poly = (ctx, P) => { ctx.beginPath(); P.forEach((q, i) => (i ? ctx.lineTo(q[0], BY(q[1], q[2])) : ctx.moveTo(q[0], BY(q[1], q[2])))); ctx.closePath(); };
    function shell(ctx, I, front) {
      const hot = I.st.ph.hot || 0; ctx.lineJoin = 'round';
      for (const p of plates(I)) { if ((p.f >= 0) !== front) continue; const m = p.O.length, li = cl(0.5 - 0.5 * p.v[0] + 0.3 * p.v[2]);
        // the near ones show their outside, the far ones their inside, with the fire on it
        for (let k = 0; k < m; k++) { const a = p.O[k], b = p.O[(k + 1) % m], c = p.N[(k + 1) % m], d = p.N[k]; poly(ctx, [a, b, c, d]); ctx.fillStyle = A.toHex(A.mix('#6a1a06', hot > 0.5 ? '#ffd080' : '#ff7a1c', 0.35 + 0.5 * A.hash(k * 3 + p.c * 9))); ctx.fill(); }
        poly(ctx, front ? p.O : p.N); ctx.fillStyle = front ? A.toHex(A.mix('#120a0c', '#5a4644', li * 0.8 * p.c)) : A.toHex(A.mix('#260a08', '#7a2408', 0.55 * p.c + 0.4 * hot)); ctx.fill(); }
    }
    // the light in the cracks
    function seams(ctx, I, h, pass) {
      const f = pass === 'front', hot = I.st.ph.hot || 0, dk = h.preview ? 0.8 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0, p = 0.75 + 0.25 * Math.sin(I.t * 3.1), L = plates(I); K.add(ctx); ctx.lineJoin = 'round'; ctx.beginPath(); for (const q of L) { if ((q.f >= 0) !== f) continue; const P = f ? q.O : q.N; P.forEach((w, i) => (i ? ctx.lineTo(w[0], BY(w[1], w[2])) : ctx.moveTo(w[0], BY(w[1], w[2])))); ctx.closePath(); }
      ctx.strokeStyle = A.rgb(hot > 0.5 ? '#ffb060' : '#ff4a10', (0.16 + 0.2 * dk) * p); ctx.lineWidth = 0.42; ctx.stroke(); ctx.strokeStyle = A.rgb(hot > 0.5 ? '#ffffff' : '#ffc060', (0.4 + 0.45 * dk) * p); ctx.lineWidth = 0.08; ctx.stroke(); K.norm(ctx);
    }
    // ---- broken crust: rock with fire in its cracks, its hot side always to the star
    const ROCK = (n) => F.canvas('snrock' + n, 72, 72, (g) => {
      const rr = K.rng(31 + n * 17), P = []; for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + rr() * 0.4, r = 22 + rr() * 12; P.push([36 + Math.cos(a) * r, 36 + Math.sin(a) * r]); }
      const path = () => { g.beginPath(); P.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
      const M = [36 + (rr() - 0.5) * 12, 36 + (rr() - 0.5) * 12];
      P.forEach((q, i) => { const w = P[(i + 1) % 9], l = cl(1 - (q[0] + w[0]) / 2 / 72), c = A.mix('#170b10', '#ff8a3a', Math.pow(l, 1.7) * 0.95 + rr() * 0.08); g.fillStyle = A.rgb(c); g.strokeStyle = g.fillStyle; g.lineWidth = 1; g.beginPath(); g.moveTo(M[0], M[1]); g.lineTo(q[0], q[1]); g.lineTo(w[0], w[1]); g.closePath(); g.fill(); g.stroke(); });
      g.save(); path(); g.clip(); g.lineJoin = 'round'; g.beginPath(); for (let k = 0; k < 3; k++) { let x = 8 + rr() * 10, y = 14 + k * 20 + rr() * 6; g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += 8 + rr() * 6; y += (rr() - 0.5) * 16; g.lineTo(x, y); } }
      g.strokeStyle = 'rgba(255,90,20,0.55)'; g.lineWidth = 4.5; g.stroke(); g.strokeStyle = '#ffd070'; g.lineWidth = 1.5; g.stroke(); g.restore();
    });
    const CRUST = []; for (let i = 0; i < 9; i++) CRUST.push({ a: (i / 9) * TAU + A.hash(i * 3.3) * 0.5, r: 1.42 + A.hash(i * 7.1) * 0.24, z: (A.hash(i * 5.7) - 0.5) * 0.5, s: 0.24 + A.hash(i * 9.1) * 0.34, w: 0.2 + A.hash(i * 2.7) * 0.12, n: i % 4, ph: A.hash(i * 4.4) * TAU });
    function crust(ctx, I, h, front) {
      const st = I.st, ph = st.ph, c = st.C, t = I.t, ct = st.ct;
      // it falls in with the star, and is blown clean away; the new star gathers more
      const R = ph.rem ? 3.6 * (1 + (ct - TB) * 3) : Math.max(ph.R, 0.3), a = ph.rem ? cl(1 - (ct - TB) / 1.1) : ph.born !== undefined ? ph.born : ct < 1 ? cl(ct) : 1;
      if (a < 0.02) return;
      for (const q of CRUST) {
        const an = q.a + t * q.w, r = q.r * R, y0 = Math.sin(an) * r, x = Math.cos(an) * r, z = q.z * R - x * 0.22 + Math.sin(t * 0.7 + q.ph) * 0.15, y = y0;
        if ((y >= 0) !== front) continue;
        const sx = c[0] + x, sy = BY(c[1] + y, c[2] + z), dir = Math.atan2(BY(c[1], c[2]) - sy, c[0] - sx);
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(dir + Math.PI + 0.25 * Math.sin(t * 0.9 + q.ph)); ctx.scale(1, 0.82 + 0.18 * Math.sin(t * 1.1 + q.ph)); ctx.globalAlpha = a;
        ctx.drawImage(ROCK(q.n), -q.s * 1.1, -q.s * 1.1, q.s * 2.2, q.s * 2.2); ctx.restore();
      }
    }
    // ---- what its light is made of
    const SV = A.FX.V, F = K.surf, SPL = SV.plane([0, C, S]), CORE = (I, h) => (I.st.C || K.chest(h, 0, 1)), B = (z) => (I, h) => [h.x, h.y, h.z + z];
    // the face of a star: bright grains with dark lanes between them
    SV.flip('grain', 3, 168, (u, v, t, o, i) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return; const z = Math.sqrt(1 - r * r), k = 1 / (0.55 + z), n = 1 - Math.abs(F.noise(x * k * 5 + 7 + i * 5, y * k * 5 + 7, i * 3 + 2) * 2 - 1), m = 1 - Math.abs(F.noise(x * k * 10 + 3, y * k * 10 + 9 + i * 4, i + 6) * 2 - 1), q = Math.pow(cl(1.15 - (n * 0.6 + m * 0.4)), 1.6) * 1.7; o[0] = 0.3 + q * 0.6; o[1] = cl(q * (0.45 + 0.55 * Math.pow(1 - z, 1.4))) * cl((1 - r) * 14); }, undefined, 1);
    // torn gas: a ring of filaments, knotted, streaming outward
    SV.flip('remnant', 3, 224, (u, v, t, o, i) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1 || r < 0.3) return; const a = Math.atan2(y, x), ca = Math.cos(a), sa = Math.sin(a), w = F.noise(ca * 2 + 5, sa * 2 + 5, i * 3 + 1) * 0.24, n = 1 - Math.abs(F.noise(ca * 7 + 11 + i, sa * 7 + 11, r * 4) * 2 - 1), n2 = 1 - Math.abs(F.noise(ca * 3 + r * 6, sa * 3 + 4, i * 7 + r * 5) * 2 - 1), e = Math.exp(-Math.pow((r - 0.62 - w) / 0.13, 2)), k = Math.pow(n, 5) * e * 1.5 + Math.pow(n2, 7) * e * 1.3; o[0] = 0.12 + k * 0.5; o[1] = cl(k) * cl((1 - r) * 8); }, undefined, 1);
    // a needle of plasma, hot at its foot
    SV.def('spicule', (g, c, v, N) => { const q = g.createLinearGradient(0, 0, N, 0); q.addColorStop(0, SV.rgba(c, 0)); q.addColorStop(0.7, SV.rgba(SV.hot(c, 0.35), 0.9)); q.addColorStop(1, SV.rgba(SV.hot(c, 0.9), 0.9)); g.fillStyle = q; g.beginPath(); g.moveTo(0, N / 2); g.quadraticCurveTo(N * 0.7, N * 0.3, N, N * 0.42); g.lineTo(N, N * 0.58); g.quadraticCurveTo(N * 0.7, N * 0.7, 0, N / 2); g.fill(); });
    // a clot of it, thrown
    SV.def('clot', (g, c, v, N) => { const r = K.rng(4 + v * 9), m = N / 2; for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * m * 0.5, s = m * (0.16 + 0.3 * r()), x = m + Math.cos(a) * d, y = m + Math.sin(a) * d, q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, SV.rgba(SV.hot(c, 0.7), 0.8)); q.addColorStop(0.5, SV.rgba(c, 0.5)); q.addColorStop(1, SV.rgba(c, 0)); g.fillStyle = q; g.fillRect(x - s, y - s, s * 2, s * 2); } }, { vars: 3 });
    const onStar = (k) => (I) => { const R = (I.st.ph && I.st.ph.R) || 0.1, z = Math.random() * 2 - 1, a = Math.random() * TAU, q = Math.sqrt(1 - z * z), d = [Math.cos(a) * q, Math.sin(a) * q, z]; return [[d[0] * R * k, d[1] * R * k, d[2] * R * k], d]; };
    const burning = (I) => (I.st.ct < COLL ? 1 : 0), shaking = (I) => (I.st.ct >= UNST && I.st.ct < COLL ? 1 : 0), falling = (I) => (I.st.ct >= COLL - 0.5 && I.st.ct < TB - 0.05 ? 1 : 0), after = (k) => (I) => { const ct = I.st.ct; return ct >= TB && ct < TB + k ? 1 : 0; }, blast = after(0.35), neb = (I) => { const ct = I.st.ct; return ct >= TB + 0.1 && ct < REB + 0.4 ? 1 : 0; }, born = (I) => (I.st.ph && I.st.ph.born !== undefined && I.st.ct > 1 ? 1 : 0), once = (key) => (I) => { const b = blast(I), f = b && !I.st[key]; I.st[key] = b; return f; };
    // the fire inside, seen through the shell
    function fire(ctx, I, h, pass) {
      const st = I.st, ph = st.ph, t = I.t, R = ph.R; if (R < 0.1) return; const c = st.C, x = c[0], y = BY(c[1], c[2]), hot = ph.hot, cc = ph.col || 0; K.add(ctx); if (pass === 'front') return; const col = cc > 0.3 ? ['#5a9aff', '#c0e4ff'] : hot > 0.5 ? ['#ffa040', '#fff0c0'] : ['#e83a08', '#ff8a20'];
      for (const [w, v, k, q, al] of [[0.05, 0, 1.0, 0, 0.8], [-0.07, 1, 0.95, 1, 0.5]]) { const s = R * k; ctx.save(); ctx.translate(x, y); ctx.rotate(t * w); ctx.globalAlpha = al; ctx.drawImage(SV.tex('grain', col[q], v), -s, -s, s * 2, s * 2); ctx.restore(); } K.norm(ctx);
    }
    const snVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const f = pass === 'solidFront'; if (!f) crust(ctx, I, h, false); shell(ctx, I, f); if (f) crust(ctx, I, h, true); } },
      { on: 1, kind: 'draw', draw: seams },
      { lo: 1, kind: 'glow', side: -1, at: CORE, r: 7.4, color: '#ff4a10', alpha: 0.42, pulse: [0.12, 1.9], when: burning },
      { kind: 'draw', draw: fire },
      { kind: 'draw', draw: (ctx, I, h, pass) => { K.add(ctx); loops(ctx, I, pass === 'front'); K.norm(ctx); } },
      // fire standing up out of the cracks, and falling back
      { at: CORE, shape: { k: 'fn', fn: onStar(1.0) }, rate: 74, life: [0.35, 0.8], speed: [1.6, 4], dir: 'out', drag: 0.8, tex: 'spicule', stretch: 0.34, maxLen: 1.5, size: [0.16, 0.2, 0.05], sj: [0.6, 1.7], alpha: [0, 1, 0], pick: ['#ff7a1c', '#ffb040', '#ff4a14'], when: burning },
      { at: CORE, shape: { k: 'fn', fn: onStar(1.02) }, burst: { n: 7, every: [0.4, 0.9] }, life: [1, 1.7], speed: [4, 7.5], dir: 'out', spread: 0.25, acc: [0, 0, -7], tex: 'clot', size: [0.34, 0.5, 0.16], sj: [0.5, 1.5], alpha: [1, 0.9, 0], color: ['#fff0c0', '#ffa030', '#d0300c'], when: burning },
      { at: CORE, shape: { k: 'fn', fn: onStar(1.1) }, rate: 130, life: [0.4, 0.9], speed: [5, 11], dir: 'out', tex: 'spicule', stretch: 0.16, maxLen: 2.6, size: [0.12, 0.2, 0.04], sj: [0.6, 1.5], alpha: [0, 1, 0], pick: ['#ffffff', '#ffd890', '#ffa040'], when: shaking },
      // the skins it throws off, one after another, cooling as they go
      { lo: 2, local: 1, at: CORE, flat: [0.15, 1.1], rate: 0.72, prewarm: 4, life: [3.2, 4.4], tex: 'remnant', size: [2.4, 5.4, 7.2], alpha: [0, 0.95, 0.75, 0], color: ['#ffd070', '#ff7a30', '#ff3a7a', '#7a4aff', '#2a8aff'], spin: [-0.25, 0.25], rot: [0, TAU], when: burning },
      { at: CORE, shape: { k: 'fn', fn: onStar(1.5) }, rate: 30, prewarm: 1, life: [1.6, 3], speed: [0.8, 2], dir: 'out', orbit: 0.4, tex: 'spark', size: [0.1, 0.22, 0.05], sj: [0.5, 1.6], alpha: [0, 1, 0.8, 0], color: ['#fff0b0', '#ff9a30', '#ff3a6a', '#5a5aff'], when: burning },
      // on the floor: it scorches
      { local: 1, at: B(0.08), shape: { k: 'ring', r: 5.2, r0: 1.4 }, rate: 34, life: [0.5, 1], speed: [2, 5], dir: 'up', spread: 0.3, tex: 'spicule', stretch: 0.22, maxLen: 1.6, size: [0.1, 0.16, 0.03], alpha: [0, 0.9, 0], pick: ['#ff7a1c', '#ffb040'], when: burning },
      { lo: 2, local: 1, at: B(0.1), flat: [0, 0], rate: 0.6, prewarm: 3, life: [2, 2.6], tex: 'remnant', size: [2, 5, 6.6], alpha: [0, 0.75, 0.5, 0], color: ['#ffb040', '#ff4a14', '#a01440'], spin: [-0.3, 0.3], rot: [0, TAU], when: burning },
      // it falls in
      { at: CORE, shape: { k: 'shell', r: 8.4, r0: 6 }, rate: 190, life: [0.4, 0.6], speed: [12, 17], dir: 'in', tex: 'spicule', stretch: 0.16, maxLen: 3, size: [0.06, 0.2, 0.14], alpha: [0, 1, 0.9, 0], color: ['#ff9a40', '#ffffff', '#8ac8ff'], when: falling },
      // it goes off
      { at: CORE, shape: { k: 'sphere', r: 0.4 }, rate: 900, life: [0.7, 1.7], speed: [7, 18], drag: 1.5, tex: 'spicule', stretch: 0.12, maxLen: 2.6, size: [0.3, 0.24, 0.02], sj: [0.5, 1.5], alpha: [1, 1, 0], pick: ['#ffffff', '#ffc060', '#5ab8ff', '#ff5a9a'], when: blast },
      { at: CORE, shape: { k: 'sphere', r: 0.6 }, rate: 170, life: [1, 2.2], speed: [4, 10], drag: 1.5, tex: 'clot', size: [0.8, 1.5, 0.6], sj: [0.6, 1.5], alpha: [0.9, 0.7, 0], color: ['#fff0c0', '#ff9a40', '#ff3a7a', '#4a5aff'], when: blast },
      ...[[0.79, '_a'], [-0.3, '_b'], [1.7, '_c']].map(([tl, key], i) => ({ kind: 'ring', at: CORE, axis: () => SV.plane([0.2 * i, Math.sin(tl), Math.cos(tl)]), fire: once(key), life: 1.5 + i * 0.25, r: [0.8, 9.6], alpha: [0.9, 0.4, 0], width: [0.6, 0.2, 0.02], color: ['#ffffff', ['#ffd090', '#ff8ab0', '#7ac8ff'][i], '#3a5aff'] })),
      { lo: 2, local: 1, at: CORE, flat: [0, 1.4], rate: 16, life: [2.4, 3.4], tex: 'remnant', size: [1, 6.4, 7.6], alpha: [0, 1, 0.8, 0], color: ['#ffffff', '#ff9ac0', '#7a7aff', '#2a6aff'], spin: [-0.2, 0.2], rot: [0, TAU], when: blast },
      // what is left hangs round you, and something in the middle of it is turning very fast
      { lo: 1, local: 1, at: CORE, shape: { k: 'shell', r: 5.2, r0: 2.6 }, rate: 26, life: [1.4, 2.4], speed: [0.2, 0.9], dir: 'out', orbit: 0.2, tex: 'vapor', size: [1.2, 2.3, 2.8], alpha: [0, 0.42, 0.28, 0], pick: ['#3a6aff', '#ff4a8a', '#8a4aff', '#2ab0d8'], rot: [0, TAU], spin: [-0.4, 0.4], when: neb },
      { local: 1, at: CORE, shape: { k: 'shell', r: 5.8, r0: 2 }, rate: 60, life: [0.8, 1.6], speed: [0.2, 0.8], dir: 'out', orbit: 0.25, tex: 'spark', size: [0.08, 0.24, 0.04], sj: [0.5, 1.6], alpha: [0, 1, 0], pick: ['#ffffff', '#8ad0ff', '#ff9ac8', '#ffd090'], when: neb },
      ...[-1, 1].map((q) => ({ kind: 'beam', tex: 'flow', tile: 6, scroll: 24, seg: 8, from: (I) => I.st.C, to: (I) => { const c = I.st.C, a = I.t * 4.2; return [c[0] + q * Math.cos(a) * 7.6, c[1] + q * Math.sin(a) * 5.4, c[2] + q * Math.cos(a * 1 + 0.7) * 4.4]; }, width: [0.3, 0.9, 1.5], color: ['#ffffff', '#8ad0ff', '#3a6aff'], alpha: [1, 0.75, 0], when: (I) => { const k = I.st.ct - TB; return k < 0 ? 0 : cl((k - 0.5) / 0.6) * cl((REB + 0.6 - I.st.ct) / 0.9); } })),
      // and it gathers again
      { at: CORE, shape: { k: 'shell', r: 8, r0: 5.6 }, rate: 80, life: [0.9, 1.3], speed: [1, 3], dir: 'tan', attract: { to: () => [0, 0, 0], k: 15, swirl: 6, kill: 0.6 }, tex: 'spicule', stretch: 0.16, maxLen: 2.4, size: [0.06, 0.18, 0.12], alpha: [0, 1, 0.8, 0], color: ['#5a8aff', '#ff8a60', '#ffe0a0'], when: born },
    ];
    SIG.supernova = {
      parts: { phase, shell, seams, fire, loops, crust, ROCK },
      vfx: snVfx,
      soft: 1,
      reach: { rx: 10.5, up: 21, dn: 9, mv: 3.5 },
      plateZ: 17,
      clearSolid: 0.3,
      occlude(ctx, I) { ctx.fillStyle = '#000'; ctx.beginPath(); for (const p of plates(I)) { const P = p.f >= 0 ? p.O : p.N; P.forEach((q, i) => (i ? ctx.lineTo(q[0], BY(q[1], q[2])) : ctx.moveTo(q[0], BY(q[1], q[2])))); ctx.closePath(); } ctx.fill(); },
      view: { k: 0.5, y: -3.4 },
      init(I, st) { st.ct = 0.3; st.boom = false; st.pl = 0; st.ph = phase(0.3); st.C = [0, 0, 4]; st.la = LOOP.map(() => 1); st.ei = -1; st.ek = 0; st.et = 3; },
      tint(I) { const ph = phase(I.st.ct); return ph.rem ? { c: [200, 225, 255], k: 0.35, e: 0.35 } : { c: [58, 18, 14], k: 0.86, e: 0 }; },
      light(I) {
        const ct = I.st.ct, fl = ct > TB ? Math.max(0, 1 - (ct - TB) / 1.4) : 0;
        if (fl > 0) return { r: 12 + fl * 10, c: '#ffe8d0', f: 1 };
        const ph = phase(ct);
        if (ph.rem) return { r: 9, c: '#9ab8ff', f: 0.8 };
        return { r: 8 + ph.R * 2.2, c: ph.hot > 0.5 ? '#ffe0b0' : '#ff7a3a', f: 0.95 };
      },
      // you curl up as the star falls in, and are flung open when it goes
      pose(I) {
        const ct = I.st.ct, cur = (I.mant && I.mant.cur) || {}, mv = I.st.mv || 0;
        let cu = 0, op = 0;
        if (ct >= UNST && ct < TB) cu = K.ease((ct - UNST) / (TB - UNST - 0.2));
        if (ct >= TB) op = K.ease(cl((ct - TB) / 0.25)) * (1 - K.ease(cl((ct - TB - 1.4) / 1.6)));
        cu *= 1 - mv; op *= 1 - mv;
        if (cu < 0.01 && op < 0.01) return {};
        const o = {}, mix = (k, v, w) => { o[k] = (o[k] !== undefined ? o[k] : cur[k] || 0) * (1 - w) + v * w; };
        if (cu > 0) { mix('look', -0.85, cu); mix('lean', 0.45, cu); mix('legL', 1.3, cu); mix('legR', 1.2, cu); mix('armL', 1.05, cu); mix('armR', 1.05, cu); mix('armLside', -0.3, cu); mix('armRside', 0.3, cu); mix('dz', 1.7, cu); }
        if (op > 0) { mix('look', 0.5, op); mix('lean', -0.15, op); mix('legL', 0, op); mix('legR', 0, op); mix('legLside', 0.42, op); mix('legRside', -0.42, op); mix('armL', 0.15, op); mix('armR', 0.15, op); mix('armLside', 1.5, op); mix('armRside', -1.5, op); }
        return o;
      },
      update(I, dt, h) {
        const st = I.st, mvb = (h.moving || 0) > 0.12;
        st.mv = (st.mv || 0) + ((mvb ? 1 : 0) - (st.mv || 0)) * Math.min(1, dt * 4);
        st.ct += dt;
        if (st.ct >= PER) { st.ct -= PER; st.boom = false; }
        const ct = st.ct, ph = phase(ct);
        st.ph = ph;
        st.C = K.chest(h, 0, 0.7);
        const c = st.C;
        // a loop now and then tears loose and is thrown off
        for (let i = 0; i < LOOP.length; i++) if (i !== st.ei) st.la[i] = Math.min(1, st.la[i] + dt * 0.8);
        if (st.ei < 0) { st.et -= dt; if (st.et <= 0 && ct < COLL && ph.R > 2) { st.et = A.rnd(2.5, 4.5); st.ei = (Math.random() * LOOP.length) | 0; st.ek = 0; } }
        else {
          st.ek += dt / 0.9;
          if (st.ek >= 1) {
            const P = loopPts(I, LOOP[st.ei], st.ei), m = P[8], L = LOOP[st.ei], v = spin(nrm([L.f0[0] + L.f1[0], L.f0[1] + L.f1[1], L.f0[2] + L.f1[2]]), I.t * 0.12);
            const r = ph.R * 1.6;
            for (let k = 0; k < 7; k++) {
              const sp = A.rnd(6, 11), j = [v[0] + A.rnd(-0.25, 0.25), v[1] + A.rnd(-0.25, 0.25), v[2] + A.rnd(-0.25, 0.25)];
              I.add({ x: c[0] + v[0] * r, y: c[1] + v[1] * r, z: c[2] + v[2] * r, vx: j[0] * sp, vy: j[1] * sp, vz: j[2] * sp, life: A.rnd(0.7, 1.2), sz: A.rnd(0.1, 0.18), add: 1, post: 1, c: '#ffb84a', upd: streakUpd, draw: streakDraw });
            }
            st.la[st.ei] = 0; st.ei = -1; void m;
          }
        }
        if (ct >= TB && !st.boom) {
          st.boom = true;
          I.glitchAmt = Math.max(I.glitchAmt, 0.4);
        }
        // plasma shed behind you as you go
        if (mvb && ph.R > 1) {
          st.pl += dt * 22 * I.q;
          while (st.pl > 1) { st.pl -= 1; const a = Math.random() * TAU, e = A.rnd(-1, 1), r = ph.R * A.rnd(0.7, 1), q = Math.sqrt(1 - e * e); I.add({ x: c[0] + Math.cos(a) * q * r, y: c[1] + Math.sin(a) * q * r, z: c[2] + e * r, vx: A.rnd(-0.3, 0.3), vy: A.rnd(-0.3, 0.3), vz: A.rnd(0, 0.6), life: A.rnd(0.6, 1.1), sz: A.rnd(0.5, 0.9), add: 1, upd: plasmaUpd, draw: plasmaDraw }); }
        }
      },
      ground(ctx, I, h) {
        const st = I.st, ct = st.ct, ph = st.ph || phase(ct), t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        { const dk = h.preview ? 1 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 1, g = ctx.createRadialGradient(0, 0, 1, 0, 0, 8.4); g.addColorStop(0, `rgba(24,6,4,${0.42 + 0.3 * dk})`); g.addColorStop(0.55, `rgba(24,8,6,${0.24 + 0.2 * dk})`); g.addColorStop(1, 'rgba(24,8,6,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 8.4, 0, TAU); ctx.fill(); }
        K.add(ctx);
        if (ph.R > 0.2) {
          K.glow(ctx, ph.hot > 0.5 ? '#ffb070' : '#e04a14', 0, 0, 4 + ph.R * 2, 0.34 + ph.hot * 0.2);
        }
        if (ct > TB && ct < TB + 2.6) { const k = (ct - TB) / 2.6, r = 1 + K.ease(k) * 13, a = 1 - k; for (const [w, c, al] of [[2 * a + 0.2, '#ff7a30', 0.35], [0.5 * a + 0.08, '#ffe0b0', 0.8]]) { ctx.strokeStyle = A.rgb(c, al * a); ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); } }
        K.norm(ctx);
        ctx.restore();
      },
      back() {}, front() {},
      post(ctx, I) {
        // the dark before it, and the light of it
        const st = I.st, ct = st.ct, c = st.C, cx = c[0], cy = BY(c[1], c[2]);
        if (ct > COLL - 0.4 && ct < TB) { const k = cl((ct - (COLL - 0.4)) / (TB - COLL + 0.4)); ctx.save(); ctx.translate(cx, cy); ctx.scale(1, S); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 10); g.addColorStop(0, A.rgb('#05040c', 0.5 * k)); g.addColorStop(0.6, A.rgb('#05040c', 0.36 * k)); g.addColorStop(1, 'rgba(5,4,12,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fill(); ctx.restore(); }
        const k = ct - TB; if (k > 0 && k < 0.9) { K.add(ctx); K.glow(ctx, '#ffd8a0', cx, cy, 5 + k * 6, 0.75 * (1 - k / 0.9)); K.norm(ctx); }
      },
    };
  }
  // =====================================================================
  // FRAGMENTED — you have not finished loading. Pieces of you arrive late,
  // the world forgot some of its textures, and the debug view is still on.
  // The terrain under you never finished generating, vertices tear loose,
  // and sometimes the walk animation just doesn't load.
  // =====================================================================
  {
    const GREEN = '#19e3a0', PINK = '#ff3d8b', MAG = '#ff00dc';
    const CUBES = [], WIRES = [];
    for (let k = 0; k < 8; k++) CUBES.push({ a: (k / 8) * TAU, r: 4.6 + A.hash(k * 3.1) * 1.9, z: 1.4 + A.hash(k * 5.3) * 11.5, s: 0.32 + A.hash(k * 7.7) * 0.36, sp: 0.25 + A.hash(k) * 0.25, ph: A.hash(k * 9.1) * TAU, ax: [A.hash(k * 2.1) - 0.5, A.hash(k * 4.3) - 0.5, A.hash(k * 6.5) - 0.5], ts: 0.5 + A.hash(k * 8.7) });
    for (let k = 0; k < 5; k++) WIRES.push({ a: (k / 5) * TAU + 0.6, r: 5 + A.hash(k * 13.1) * 1.6, z: 2 + A.hash(k * 15.3) * 11, s: 0.5 + A.hash(k * 17.7) * 0.5, sp: -(0.18 + A.hash(k * 19) * 0.2), ph: A.hash(k * 21.1) * TAU, ax: [A.hash(k * 23.1) - 0.5, A.hash(k * 25.3) - 0.5, A.hash(k * 27.5) - 0.5], ts: 0.4 + A.hash(k * 29.7) * 0.6, col: k % 2 ? '#ff3d8b' : '#19e3a0' });
    const TXT = ['LOADING', 'LOADING.', 'LOADING..', 'LOADING...'];
    const quad = (ctx, a, b, c, d) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); };
    const bl = (a, b, c, d, u, v) => [lerp(lerp(a[0], b[0], u), lerp(d[0], c[0], u), v), lerp(lerp(a[1], b[1], u), lerp(d[1], c[1], u), v)];
    function checkerFace(ctx, a, b, c, d, shade, wire) {
      if (wire) { quad(ctx, a, b, c, d); ctx.strokeStyle = GREEN; ctx.lineWidth = 0.03; ctx.stroke(); return; }
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        quad(ctx, bl(a, b, c, d, i / 2, j / 2), bl(a, b, c, d, (i + 1) / 2, j / 2), bl(a, b, c, d, (i + 1) / 2, (j + 1) / 2), bl(a, b, c, d, i / 2, (j + 1) / 2));
        ctx.fillStyle = (i + j) % 2 ? A.toHex(A.mul(A.hex(MAG), shade)) : A.toHex(A.mul([16, 0, 16], shade)); ctx.fill();
      }
      quad(ctx, a, b, c, d); ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 0.025; ctx.stroke();
    }
    // ---- solid boxes in real 3D: a missing-texture cube, an outline box, or a late copy of a limb.
    // V: the 8 corners in the world; faces facing the camera are filled, far to near ----
    const BF = [[4, 5, 6, 7], [0, 1, 2, 3], [0, 1, 5, 4], [2, 3, 7, 6], [3, 0, 4, 7], [1, 2, 6, 5]];
    const BE = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
    const nrm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const rot3 = (v, k, a) => {
      const c = Math.cos(a), s = Math.sin(a), d = (k[0] * v[0] + k[1] * v[1] + k[2] * v[2]) * (1 - c);
      return [v[0] * c + (k[1] * v[2] - k[2] * v[1]) * s + k[0] * d, v[1] * c + (k[2] * v[0] - k[0] * v[2]) * s + k[1] * d, v[2] * c + (k[0] * v[1] - k[1] * v[0]) * s + k[2] * d];
    };
    function solidBox(ctx, V, style, al = 1) {
      const cx = (V[0][0] + V[6][0]) / 2, cy = (V[0][1] + V[6][1]) / 2, cz = (V[0][2] + V[6][2]) / 2;
      const P = V.map((v) => [v[0], BY(v[1], v[2])]), vis = [];
      for (const f of BF) {
        const a = V[f[0]], b = V[f[1]], c = V[f[2]];
        let n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])];
        const fc = [(a[0] + c[0]) / 2 - cx, (a[1] + c[1]) / 2 - cy, (a[2] + c[2]) / 2 - cz];
        if (n[0] * fc[0] + n[1] * fc[1] + n[2] * fc[2] < 0) n = [-n[0], -n[1], -n[2]];
        const nn = nrm3(n), f2 = nn[1] * C + nn[2] * S;
        if (f2 > 0) vis.push([f, f2, nn[2]]);
      }
      ctx.globalAlpha = al;
      for (const [f, f2, up] of vis) {
        const q = f.map((i) => P[i]), sh = 0.55 + 0.25 * f2 + 0.2 * Math.max(0, up);
        if (style === 'tex') checkerFace(ctx, q[0], q[1], q[2], q[3], sh, false);
        else {
          quad(ctx, q[0], q[1], q[2], q[3]);
          ctx.fillStyle = style === 'pink' ? A.toHex(A.mul(A.hex(PINK), sh)) : style === 'dark' ? A.toHex(A.mul([40, 46, 44], sh)) : A.rgb(GREEN, 0.12 + 0.1 * sh);
          ctx.fill();
          ctx.strokeStyle = style === 'holo' ? A.rgb(GREEN, 0.9) : 'rgba(0,0,0,0.55)'; ctx.lineWidth = 0.03; ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }
    function wireBox(ctx, V, col, al) {
      const P = V.map((v) => [v[0], BY(v[1], v[2])]), dep = V.map((v) => v[1] * C + v[2] * S);
      const dm = dep.reduce((a, b) => a + b, 0) / 8;
      ctx.lineWidth = 0.035; ctx.lineCap = 'round';
      for (const [i, j] of BE) {
        const near = (dep[i] + dep[j]) / 2 > dm;
        ctx.strokeStyle = A.rgb(col, al * (near ? 1 : 0.4));
        ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); ctx.stroke();
      }
    }
    // an orbiting box this frame: its corners, tumbling about its own axis
    function orbitBox(h, cb, t, jump) {
      const a = cb.a + t * cb.sp + jump, x = h.x + Math.cos(a) * cb.r, y = h.y + Math.sin(a) * cb.r, z = h.z + cb.z + Math.sin(t * 1.1 + cb.ph) * 0.3;
      const ax = nrm3(cb.ax), ang = t * cb.ts + cb.ph, s = cb.s;
      return corners(-s, s, -s, s, -s, s).map((v) => { const r = rot3(v, ax, ang); return [x + r[0], y + r[1], z + r[2]]; });
    }
    function cubes(ctx, I, h, front) {
      const st = I.st, t = I.t, db = h.y * C + (h.z + 3) * S, L = [];
      CUBES.forEach((cb, k) => { const cs = st.cs[k]; if (cs.gone > 0) return; const V = orbitBox(h, cb, t, cs.jump); L.push({ V, d: (V[0][1] + V[6][1]) / 2 * C + (V[0][2] + V[6][2]) / 2 * S, wire: cs.wire > 0 }); });
      WIRES.forEach((cb) => { const V = orbitBox(h, cb, t, 0); L.push({ V, d: (V[0][1] + V[6][1]) / 2 * C + (V[0][2] + V[6][2]) / 2 * S, col: cb.col }); });
      L.sort((a, b) => a.d - b.d);
      for (const b of L) {
        if ((b.d > db) !== front) continue;
        if (b.col) wireBox(ctx, b.V, b.col, 0.85);
        else if (b.wire) wireBox(ctx, b.V, GREEN, 1);
        else solidBox(ctx, b.V, 'tex');
      }
    }
    // ---- pieces of you arriving late: copies of an arm, a leg or your head, a moment behind ----
    const LIMB = { armL: [-0.5, 0.5, -0.5, 0.5, -1.75, 0.25], armR: [-0.5, 0.5, -0.5, 0.5, -1.75, 0.25], legL: [-0.5, 0.5, -0.5, 0.5, -2, 0], legR: [-0.5, 0.5, -0.5, 0.5, -2, 0], head: [-0.61, 0.61, -0.61, 0.61, -0.61, 0.61] };
    const PARTS = ['armL', 'armR', 'legL', 'legR', 'armR', 'head'], STY = ['holo', 'pink', 'holo', 'dark', 'holo'];
    function rigNow(I, h) {
      const r = h.rig;
      if (!r || !r.base) return null;
      const M = A.R.M, cur = (I.mant && I.mant.cur) || {}, sw = Math.sin(h.walk || 0) * 0.8 * (h.moving || 0);
      const leg = (sd, a, side) => M.chain(r.base, M.t(sd * 0.5, 0, 2), M.ry(side || 0), M.rx(a));
      return { armL: r.armL, armR: r.armR, head: r.head, legL: leg(-1, cur.legL !== undefined ? cur.legL : sw, cur.legLside), legR: leg(1, cur.legR !== undefined ? cur.legR : -sw, cur.legRside) };
    }
    function lateLimbs(ctx, I, h, front) {
      const st = I.st, t = I.t, db = h.y * C + (h.z + 3) * S;
      if (!st.hist || !st.hist.length) return;
      for (const g of st.late) {
        // the copy from a moment ago
        const want = t - g.d;
        let e = st.hist[0];
        for (const q of st.hist) { if (q.t <= want) e = q; else break; }
        const m = e.r[g.part];
        if (!m) continue;
        const M = A.R.M, b = LIMB[g.part];
        const V = corners(b[0], b[1], b[2], b[3], b[4], b[5]).map((v) => { const p = M.ap(m, v); return [p[0] + g.ox, p[1] + g.oy, p[2] + g.oz]; });
        const c = V.reduce((a, v) => [a[0] + v[0] / 8, a[1] + v[1] / 8, a[2] + v[2] / 8], [0, 0, 0]);
        if ((c[1] * C + c[2] * S > db) !== front) continue;
        // a copy flickers in and out, the way a late packet does
        const fl = ((t * 14 + g.ph) | 0) % 5 === 0 ? 0 : 1, al = Math.min(1, g.age / 0.15, (g.life - g.age) / 0.25) * fl;
        if (al <= 0.02) continue;
        if (g.sty === 'holo') { solidBox(ctx, V, 'holo', al); wireBox(ctx, V, GREEN, al); }
        else solidBox(ctx, V, g.sty, al * 0.92);
      }
    }
    function boxEdges(ctx, h, x0, x1, y0, y1, z0, z1, dx = 0) {
      const P = (x, y, z) => [h.x + x + dx, BY(h.y + y, h.z + z)];
      const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = c[i], b = c[(i + 1) % 4];
        for (const z of [z0, z1]) { const p = P(a[0], a[1], z), q = P(b[0], b[1], z); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
        const p = P(a[0], a[1], z0), q = P(a[0], a[1], z1); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
      }
      ctx.stroke();
    }
    const label = (ctx, txt, x, y, sz, col, bg) => {
      ctx.save(); ctx.translate(x, y); ctx.scale(sz / 20, sz / 20);
      ctx.font = '700 20px "Space Mono", "Courier New", monospace'; ctx.textBaseline = 'middle';
      if (bg) { const w = ctx.measureText(txt).width; ctx.fillStyle = bg; ctx.fillRect(-4, -13, w + 8, 26); }
      ctx.fillStyle = col; ctx.fillText(txt, 0, 0);
      ctx.restore();
    };
    function rainUpd(p, dt) { p.z -= p.vz0 * dt; }
    function rainDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(p.c, a * 0.85); ctx.fillRect(bx - p.sz / 2, by - p.sz / 2, p.sz, p.sz * (p.tall ? 3 : 1)); }
    // the terrain under you never finished generating: world-aligned columns glitch up out of the floor,
    // and a regeneration wave rolls out through them every few seconds
    const RI = 1.9, RO = 5.4;
    function terrain(ctx, I, h, front) {
      const st = I.st, t = I.t, calm = st.calm || 0, z0 = h.z;
      const gx0 = Math.floor(h.x - RO), gx1 = Math.ceil(h.x + RO);
      const gyA = front ? Math.floor(h.y - 0.5) : Math.floor(h.y - RO), gyB = front ? Math.ceil(h.y + RO) : Math.ceil(h.y);
      for (let gy = gyA; gy <= gyB; gy++) {
        const cy = gy + 0.5;
        if ((cy >= h.y) !== front) continue;
        for (let gx = gx0; gx <= gx1; gx++) {
          const cx = gx + 0.5, d = Math.hypot(cx - h.x, cy - h.y);
          if (d < RI || d > RO) continue;
          const hs = A.hash(gx * 12.9898 + gy * 78.233);
          const ts = Math.floor(t * 1.4 + hs * 6), hn = A.hash(gx * 3.71 + gy * 9.13 + ts * 1.37);
          const w = Math.exp(-((d - st.wr) ** 2) / 0.6);
          // only some tiles are mid-generation at any moment; the scan wave pops every tile it passes
          const on = hn < 0.1 + 0.1 * calm;
          if (!on && w < 0.25) continue;
          const f = cl((d - RI) / 0.9) * cl((RO - d) / 1.4);
          const q = on ? 0.18 + Math.round(Math.pow(hn / 0.36, 2) * 4) / 4 * (front ? 0.5 : 1.7) : 0;
          let hg = (q * (0.45 + 0.55 * calm) + w * (0.55 + 0.6 * hs)) * f;
          hg = Math.min(hg, front ? 0.85 : 2.2);
          if (hg < 0.07) continue;
          const x0 = gx + 0.06, wd = 0.88, y0 = gy + 0.06, y1 = gy + 0.94, zt = z0 + hg;
          const tA = BY(y0, zt), tB = BY(y1, zt), fB = BY(y1, z0);
          const kind = A.hash(gx * 5.17 + gy * 2.31 + Math.floor(t * 0.5 + hs * 3));
          ctx.lineWidth = 0.03;
          if (kind < 0.07) {
            // a missing texture, solid
            ctx.fillStyle = '#2c0028'; ctx.fillRect(x0, tB, wd, fB - tB);
            for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? MAG : '#140014'; ctx.fillRect(x0 + i * wd / 2, tA + j * (tB - tA) / 2, wd / 2, (tB - tA) / 2); }
            ctx.strokeStyle = A.rgb(PINK, 0.7); ctx.strokeRect(x0, tA, wd, tB - tA);
          } else if (kind < 0.13) {
            // a hole where the block should be
            ctx.fillStyle = '#020604'; ctx.fillRect(x0, tB, wd, fB - tB); ctx.fillStyle = '#071a12'; ctx.fillRect(x0, tA, wd, tB - tA);
            ctx.strokeStyle = A.rgb(GREEN, 0.7); ctx.strokeRect(x0, tA, wd, tB - tA);
          } else {
            // most are still a hologram of the block they will become
            ctx.fillStyle = A.rgb(GREEN, 0.1 + w * 0.12); ctx.fillRect(x0, tB, wd, fB - tB);
            ctx.fillStyle = A.rgb(GREEN, 0.2 + w * 0.2); ctx.fillRect(x0, tA, wd, tB - tA);
            ctx.strokeStyle = A.rgb(GREEN, 0.4); ctx.strokeRect(x0, tB, wd, fB - tB);
            ctx.strokeStyle = w > 0.3 ? A.rgb('#d8fff4', 0.55 + w * 0.45) : A.rgb(GREEN, 0.85); ctx.strokeRect(x0, tA, wd, tB - tA);
          }
        }
      }
    }
    // a vertex that lost its place: a long stretched triangle torn out of your mesh
    function spike(st, h) {
      const fs = h.faces;
      if (!fs || !fs.length) return;
      const f = fs[(Math.random() * fs.length) | 0].pts, n = f.length >> 1;
      if (n < 3) return;
      const i = (Math.random() * n) | 0, a = Math.random() * TAU, L = A.rnd(2.5, 6), wb = A.rnd(0.35, 0.8);
      const x = f[i * 2], y = f[i * 2 + 1], px = -Math.sin(a) * wb, py = Math.cos(a) * wb * 0.6;
      st.spk.push({ p0: [x - px / 2, y - py / 2], p1: [x + px / 2, y + py / 2], tip: [x + Math.cos(a) * L, y + Math.sin(a) * L * 0.6], age: 0, life: A.rnd(0.25, 0.5), miss: Math.random() < 0.55 });
    }
    function spikes(ctx, I) {
      const st = I.st, t = I.t;
      for (const sp of st.spk) {
        const k = sp.age / sp.life;
        if (k > 0.5 && ((t * 40) | 0) % 4 === 0) continue;
        const tx = sp.tip[0] + (Math.random() - 0.5) * 0.3, ty = sp.tip[1] + (Math.random() - 0.5) * 0.3;
        const g = ctx.createLinearGradient(sp.p0[0], sp.p0[1], tx, ty);
        if (sp.miss) {
          for (let b = 0; b < 7; b++) { const c = b % 2 ? '#140014' : MAG; g.addColorStop(b / 7, c); g.addColorStop((b + 1) / 7 - 0.001, c); }
        } else { g.addColorStop(0, '#2a302d'); g.addColorStop(0.35, '#7a8a84'); g.addColorStop(0.7, GREEN); g.addColorStop(1, '#ffffff'); }
        ctx.globalAlpha = 1 - k * k;
        // a colour-split echo, then the torn polygon itself
        ctx.fillStyle = A.rgb(sp.miss ? GREEN : PINK, 0.45);
        ctx.beginPath(); ctx.moveTo(sp.p0[0] + 0.12, sp.p0[1]); ctx.lineTo(sp.p1[0] + 0.12, sp.p1[1]); ctx.lineTo(tx + 0.5, ty + 0.15); ctx.closePath(); ctx.fill();
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(sp.p0[0], sp.p0[1]); ctx.lineTo(sp.p1[0], sp.p1[1]); ctx.lineTo(tx, ty); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = sp.miss ? GREEN : PINK; ctx.lineWidth = 0.03; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // packets of you, streaming in from all round to rebuild the model (or blown out and pulled back)
    function pkUpd(p, dt, I, host) {
      const k = Math.min(1, p.age / p.life), e = p.out ? Math.sin(k * Math.PI) : 1 - K.ease(k);
      const an = p.a + (p.out ? k : 1 - k) * 1.5 * p.spin, r = p.r * e;
      p.x = host.x + p.tx + Math.cos(an) * r;
      p.y = host.y + p.ty + Math.sin(an) * r * 0.8;
      p.z = host.z + p.tz + (p.oz - p.tz) * e;
    }
    function pkDraw(ctx, p, bx, by, a, k) {
      const s = p.sz, hot = !p.out && k > 0.85;
      ctx.fillStyle = A.rgb(hot ? '#ffffff' : p.c, a); ctx.fillRect(bx - s, by - s * S - s * C, 2 * s, 2 * s * S);
      ctx.fillStyle = A.rgb(hot ? '#c8fff0' : p.c2, a); ctx.fillRect(bx - s, by + s * S - s * C, 2 * s, 2 * s * C);
    }
    const PKC = [[GREEN, '#0a7a55'], [PINK, '#8a1a48'], ['#e8f0ec', '#7a8a84'], ['#2a302d', '#141816'], [MAG, '#5a0050']];
    function packet(I, h, out) {
      const c = PKC[(Math.random() * PKC.length) | 0], tz = A.rnd(0.4, 4.0);
      I.add({ x: h.x, y: h.y, z: h.z + tz, out, a: Math.random() * TAU, spin: Math.random() < 0.5 ? -1 : 1, r: out ? A.rnd(2.5, 6) : A.rnd(6, 10.5), tx: A.rnd(-0.8, 0.8), ty: A.rnd(-0.3, 0.3), tz, oz: out ? tz + A.rnd(-1, 3) : A.rnd(0.5, 6.5), sz: A.rnd(0.09, 0.2), c: c[0], c2: c[1], life: out ? A.rnd(1.0, 1.5) : A.rnd(0.9, 1.7), fin: 0.15, upd: pkUpd, draw: pkDraw });
    }
    // ---- what fills the space round you, as particle layers: a wireframe dome of the world's
    // bounds turning over you, the world's code pouring down round you, glyphs climbing round you
    // in a helix, glitch blocks blinking in and out, tears flashing across, and pixels coming loose
    const FGV = A.FX.V, FGC = (I, h) => K.chest(h, 0, 0);
    FGV.def('glyph', (g, c, v, N) => { g.fillStyle = FGV.rgba(FGV.hot(c, 0.3), 1); g.font = 'bold ' + Math.round(N * 0.8) + 'px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('01#/<>{}$%&*'[v % 12], N / 2, N / 2 + N * 0.04); }, { vars: 12 });
    const F = K.surf;
    // ---- you, forty feet tall, still loading. It is your own body, face for face, so it does
    // everything you do; under the line it has its surface, above it is only wire; it gets as far
    // as the head, and it crashes, and starts again.
    const GS = 2.95, HT = 11.6, GW2 = 400, GH2 = 400, GU2 = 25, NB = 14;
    function giant(I, h) {
      const st = I.st; if (!st.gc) { st.gc = document.createElement('canvas'); st.gc.width = GW2; st.gc.height = GH2; st.gb = new Array(NB).fill(0); }
      if (!h.faces || !h.faces.length || Math.abs(I.t - (st.gt || -9)) < 0.03) return st.gc; st.gt = I.t;
      let y1 = -1e9; for (const f of h.faces) for (let i = 1; i < f.pts.length; i += 2) if (f.pts[i] > y1) y1 = f.pts[i];
      const g = st.gc.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, GW2, GH2); g.translate(GW2 / 2, GH2 - 16); g.scale(GU2, GU2); g.lineJoin = 'round';
      const T = h.faces.map((f) => { const p = []; for (let i = 0; i < f.pts.length; i += 2) p.push([(f.pts[i] - h.x) * GS, (f.pts[i + 1] - y1) * GS]); return p; }), path = (p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); }, yl = -HT * st.sc;
      // still wire
      g.save(); g.beginPath(); g.rect(-20, -30, 40, 30 + yl); g.clip(); g.lineWidth = 0.05;
      for (const p of T) { path(p); g.fillStyle = 'rgba(3,26,20,0.82)'; g.fill(); g.strokeStyle = 'rgba(70,255,196,0.38)'; g.beginPath(); if (p.length === 4) for (let k = 1; k < 4; k++) { const u = k / 4; for (const [a, b] of [[bl(...p, u, 0), bl(...p, u, 1)], [bl(...p, 0, u), bl(...p, 1, u)]]) { g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } } g.stroke(); path(p); g.strokeStyle = '#8affdc'; g.lineWidth = 0.09; g.stroke(); g.lineWidth = 0.05; }
      g.restore();
      // loaded
      g.save(); g.beginPath(); g.rect(-20, yl, 40, 40); g.clip();
      T.forEach((p, n) => {
        const nn = h.faces[n].n, k = nn ? cl(A.R.shadeK(nn)) : 0.7, base = A.mix('#020d0b', '#1d6e5c', k * k); path(p); g.fillStyle = A.rgb(base); g.fill();
        if (p.length === 4) for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const q = A.hash(n * 17.3 + i * 5.7 + j * 9.9 + (st.gsd || 0)); let c = null; if (q < 0.09) c = (i + j) & 1 ? MAG : '#1a0018'; else if (q < 0.16) c = '#020a08'; else if (q > 0.86) c = A.rgb(A.mix(base, '#ffffff', 0.42)); else if (q > 0.62) c = A.rgb(A.mul(base, 0.82)); if (!c) continue; const a = bl(...p, i / 5, j / 5), b = bl(...p, (i + 1) / 5, j / 5), d = bl(...p, (i + 1) / 5, (j + 1) / 5), e = bl(...p, i / 5, (j + 1) / 5); g.fillStyle = c; quad(g, a, b, d, e); g.fill(); }
        path(p); g.strokeStyle = 'rgba(2,30,24,0.9)'; g.lineWidth = 0.13; g.stroke(); g.strokeStyle = 'rgba(190,255,236,0.75)'; g.lineWidth = 0.04; g.stroke();
      });
      g.restore();
      // the line it is loading along
      g.globalCompositeOperation = 'source-atop'; const lg = g.createLinearGradient(0, yl - 0.9, 0, yl + 0.9); lg.addColorStop(0, 'rgba(120,255,214,0)'); lg.addColorStop(0.46, 'rgba(160,255,226,0.75)'); lg.addColorStop(0.5, '#ffffff'); lg.addColorStop(0.54, 'rgba(160,255,226,0.75)'); lg.addColorStop(1, 'rgba(120,255,214,0)'); g.fillStyle = lg; g.fillRect(-20, yl - 0.9, 40, 1.8); g.globalCompositeOperation = 'source-over';
      return st.gc;
    }
    const FOOT = (I, h) => [h.x, h.y - 1.1, h.z + 0.2];
    // blit it in bands, some of which have slipped
    function giantPut(ctx, I, h, a = 1) {
      const st = I.st, cv = giant(I, h), f = FOOT(I, h), x = f[0], y = BY(f[1], f[2]), w = GW2 / GU2, hh = GH2 / GU2, y0 = y + 16 / GU2 - hh; ctx.globalAlpha = a;
      for (let i = 0; i < NB; i++) ctx.drawImage(cv, 0, (i * GH2) / NB, GW2, GH2 / NB, x - w / 2 + st.gb[i], y0 + (i * hh) / NB, w, hh / NB + 0.03);
      ctx.globalAlpha = 1;
    }
    function giantDraw(ctx, I, h, pass) {
      const f = FOOT(I, h), x = f[0], y = BY(f[1], f[2]);
      if (pass === 'solidBack') { giantPut(ctx, I, h); return; }
      if (pass !== 'back') return;
      const B = A.Biomes, dk = h.preview ? 0.7 : B && B.darkness ? B.darkness() : 0; K.add(ctx); giantPut(ctx, I, h, 0.12 + 0.5 * dk);
      // picked out, like something in an editor
      const bx = 5.6, t0 = y - 12.8, t1 = y + 0.9; ctx.lineWidth = 0.09; ctx.strokeStyle = '#b8ffe8'; ctx.beginPath(); for (const [cx, cy, sx, sy] of [[x - bx, t0, 1, 1], [x + bx, t0, -1, 1], [x - bx, t1, 1, -1], [x + bx, t1, -1, -1]]) { ctx.moveTo(cx + sx * 1.7, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + sy * 1.7); } ctx.stroke(); ctx.fillStyle = '#ffffff'; for (const [cx, cy] of [[x - bx, t0], [x + bx, t0], [x - bx, t1], [x + bx, t1], [x, t0], [x, t1]]) ctx.fillRect(cx - 0.17, cy - 0.17, 0.34, 0.34);
      K.norm(ctx);
    }
    const LINE = (I, h) => { const f = FOOT(I, h); return [f[0], f[1], f[2] + (HT * I.st.sc) / C]; };
    // ---- the pieces its light is made of: nothing round
    FGV.def('codes', (g, c, v, N) => { const q = N / 8; g.font = 'bold ' + Math.round(q * 1.25) + 'px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let r = 0; r < 3; r++) { const off = [0, 3, 6][r] + v; for (let i = 0; i < 8; i++) { const k = ((i + off) % 8) / 7, al = Math.pow(k, 1.5); g.save(); g.translate((i + 0.5) * q, N * (0.24 + r * 0.26)); g.rotate(-Math.PI / 2); g.fillStyle = FGV.rgba(FGV.hot(c, k > 0.95 ? 0.95 : 0.15), 0.08 + 0.92 * al); g.fillText('01#/<>{}$%&*+=;'[(i * 5 + r * 7 + v * 3) % 16], 0, 0); g.restore(); } } }, { vars: 3, size: 160 });
    FGV.def('bits', (g, c, v, N) => { const m = N / 2, q = N * 0.05; g.translate(m, m); for (const [j, R] of [[0, 0.93], [1, 0.8], [2, 0.66], [3, 0.5]]) { const r = R * m, n = Math.floor((TAU * r) / (q * 1.25)); for (let i = 0; i < n; i++) { const f = i / n, h0 = A.hash(i * 3.7 + j * 11 + v * 29); if (h0 < 0.25 + 0.6 * f) continue; const a = f * TAU + j * 1.4 + v, s = q * (0.45 + 0.55 * h0), x = Math.round((Math.cos(a) * r) / q) * q, y = Math.round((Math.sin(a) * r) / q) * q; g.fillStyle = FGV.rgba(FGV.hot(c, h0 > 0.9 ? 0.8 : 0.1), Math.pow(1 - f, 1.1)); g.fillRect(x - s / 2, y - s / 2, s, s); } } }, { vars: 2, size: 256 });
    FGV.def('bitslash', (g, c, v, N) => { const m = N / 2, q = N * 0.036; g.translate(m, m); const n = 64; for (let j = 0; j < 5; j++) for (let i = 0; i < n; i++) { const f = i / n, w = Math.sin(f * Math.PI), h0 = A.hash(i * 5.1 + j * 7.7 + v * 13); if (j > w * 5.2 || h0 < 0.14) continue; const r = m * 0.95 - j * q, a = f * 3.6; g.fillStyle = FGV.rgba(FGV.hot(c, 0.75 - j * 0.16), Math.pow(f, 1.2) * (1 - j * 0.13)); g.fillRect(Math.round((Math.cos(a) * r) / q) * q, Math.round((Math.sin(a) * r) / q) * q, q * 0.92, q * 0.92); } }, { vars: 2, size: 256 });
    FGV.def('panel', (g, c, v, N) => { const w = N * 0.86, h0 = N * 0.6, x = N * 0.07, y = N * 0.2, L = (X, Y, W, H, k, al) => { g.fillStyle = FGV.rgba(FGV.hot(c, k), al); g.fillRect(X, Y, W, H); }; L(x, y, w, h0, 0, 0.16); L(x, y, w, N * 0.09, 0.1, 0.85); for (const [X, Y, W, H] of [[x, y, w, 2], [x, y + h0, w, 2], [x, y, 2, h0], [x + w, y, 2, h0 + 2]]) L(X, Y, W, H, 0.6, 1); L(x + w - N * 0.08, y + N * 0.02, N * 0.05, N * 0.05, 1, 1); for (let i = 0; i < 4; i++) L(x + N * 0.06, y + N * (0.16 + i * 0.1), w * (0.25 + 0.55 * A.hash(i * 3 + v * 7)), N * 0.04, 0.35, 0.8); }, { vars: 3, size: 96 });
    FGV.def('sqring', (g, c, v, N) => { const m = N / 2; for (const [w, al, k] of [[9, 0.13, 0], [4.4, 0.4, 0.1], [1.8, 1, 0.6]]) { g.strokeStyle = FGV.rgba(FGV.hot(c, k), al); g.lineWidth = w; g.strokeRect(6, 6, N - 12, N - 12); } g.fillStyle = FGV.rgba(FGV.hot(c, 0.7), 1); for (const [X, Y] of [[4, 4], [N - 14, 4], [4, N - 14], [N - 14, N - 14]]) g.fillRect(X, Y, 10, 10); void m; }, { size: 180 });
    FGV.def('tear', (g, c, v, N) => { for (let i = 0; i < 7; i++) { const w = N * (0.2 + 0.75 * A.hash(i * 3.1 + v * 7)), x = (N - w) * A.hash(i * 5.3 + v), y = N * (0.3 + i * 0.06); for (const [dx, k, al] of [[-4, 0, 0.5], [0, 0.7, 0.95]]) { g.fillStyle = FGV.rgba(FGV.hot(c, k), al); g.fillRect(x + dx, y, w, N * 0.028); } } }, { vars: 3, size: 96 });
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], MIX = ['#19e3a0', '#19e3a0', '#8affdc', '#ff2ad0'], crash = (I) => (I.st.cr > 0 ? 1 : 0), dkOf = (h) => (h.preview ? 0.8 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0);
    // data on its way to you: it only knows how to turn a corner
    const WAY = [[-6.6, -4.4, 1], [-6.6, 5, 1], [-6.6, 5, 8.6], [1.8, 5, 8.6], [1.8, -4.8, 8.6], [1.8, -4.8, 15.4], [-5.2, -4.8, 15.4], [-5.2, 1.6, 15.4], [-5.2, 1.6, 5.4], [-6.6, 1.6, 5.4], [-6.6, -4.4, 5.4]], WL = [0]; for (let i = 0; i < WAY.length; i++) { const p = WAY[i], q = WAY[(i + 1) % WAY.length]; WL.push(WL[i] + Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); }
    const bus = (I, h, i, a) => { const T = WL[WL.length - 1], u = ((((a / TAU) * 0.3 + i * 0.27) % 1) + 1) % 1, d = u * T; let k = 0; while (WL[k + 1] < d) k++; const p = WAY[k], q = WAY[(k + 1) % WAY.length], f = (d - WL[k]) / (WL[k + 1] - WL[k]), m = i & 1 ? -1 : 1; return [h.x + m * lerp(p[0], q[0], f), h.y + lerp(p[1], q[1], f) * (i > 1 ? -1 : 1), h.z + lerp(p[2], q[2], f) + (i > 1 ? 1.5 : 0)]; };
    // the frame it is being built in: it goes up with the line
    function frame(ctx, I, h, pass) {
      const f = pass === 'front', L = LINE(I, h), t = I.t, z = L[2] - 0.6, w = t * 0.35, P = []; for (let k = 0; k < 4; k++) { const a = w + (k / 4) * TAU; P.push([Math.cos(a) * 7.4, Math.sin(a) * 6.4]); } K.add(ctx); ctx.lineCap = 'butt';
      for (const [zz, al] of [[z, 1], [z - 0.9, 0.4], [z - 1.8, 0.2]]) { if (zz < h.z) continue; ctx.beginPath(); for (let k = 0; k < 4; k++) { const p = P[k], q = P[(k + 1) % 4]; for (let i = 0; i < 8; i++) { const y0 = lerp(p[1], q[1], i / 8), y1 = lerp(p[1], q[1], (i + 1) / 8); if ((y0 + y1 >= 0) !== f) continue; ctx.moveTo(h.x + lerp(p[0], q[0], i / 8), BY(h.y + y0, zz)); ctx.lineTo(h.x + lerp(p[0], q[0], (i + 1) / 8), BY(h.y + y1, zz)); } } for (const [lw, c, k] of [[0.5, '#19e3a0', 0.22], [0.12, '#a8ffe4', 0.95]]) { ctx.strokeStyle = A.rgb(c, k * al); ctx.lineWidth = lw; ctx.stroke(); } }
      for (const p of P) if ((p[1] >= 0) === f) { const x = h.x + p[0], y = BY(h.y + p[1], z); ctx.fillStyle = '#e8fff6'; ctx.fillRect(x - 0.22, y - 0.22, 0.44, 0.44); K.glow(ctx, '#19e3a0', x, y, 1.1, 0.6); } K.norm(ctx);
    }
    const col = (i) => { const an = (I) => (i / 7) * TAU + I.t * 0.07; const p = (I, h, z) => [h.x + Math.cos(an(I)) * 7, h.y + Math.sin(an(I)) * 5.8, h.z + z]; return { hq: i % 3 === 2 ? 1 : 0, kind: 'beam', tex: 'codes', v: i % 3, tile: 3.2, scroll: 5 + (i % 3) * 2.4, seg: 6, from: (I, h) => p(I, h, 17.5 - (i % 3)), to: (I, h) => p(I, h, 0.4), width: [1.8, 1.8, 1.8], color: [i % 4 === 3 ? '#ff4ad4' : '#2affb0'], alpha: [0, 0.85, 0.7, 0.25] }; };
    { const V = A.FX.V;
      V.def('bitline', (g, c, v, N) => { const m = N / 2, q = N / 12; for (let i = 0; i < 12; i++) { const f = i / 11; if (A.hash(i * 3.7 + v) < 0.3 * (1 - f)) continue; g.fillStyle = V.rgba(V.hot(c, f * 0.8), 0.25 + 0.75 * f); g.fillRect(i * q, m - q * 0.45, q * 0.9, q * 0.9); if (f > 0.6) g.fillRect(i * q, m + (i & 1 ? q * 0.6 : -q * 1.5), q * 0.9, q * 0.9); } }, { vars: 3, size: 72 });
    }
    const fgVfx = () => [
      { kind: 'draw', solid: 1, draw: giantDraw },
      { on: 1, kind: 'draw', draw: giantDraw },
      { lo: 1, hq: 1, kind: 'glow', side: -1, at: B(6), r: 9.4, color: '#0c9a6c', alpha: 0.32, pulse: [0.05, 2.3] },
      // space it has not filled in yet: big faint squares, blinking
      { lo: 2, side: -1, local: 1, at: B(8), shape: { k: 'sphere', r: 6.6, fz: 1.05 }, rate: 16, prewarm: 1, life: [0.3, 1.4], tex: 'pixel', size: [0.6, 1.1], sj: [0.6, 1.7], alpha: [0.2, 0.13], pick: ['#19e3a0', '#0c9a6c', '#ff2ad0'] },
      ...[0, 1, 2, 3, 4, 5, 6].map(col),
      { lo: 2, kind: 'glow', side: -1, at: LINE, tex: 'bits', r: 4.8, sy: 0.6, color: '#19e3a0', alpha: 0.7, pulse: [0.2, 9] },
      { kind: 'draw', draw: frame },
      // squares arriving on the line it loads along
      { local: 1, at: LINE, shape: { k: 'fn', fn: () => [(Math.random() - 0.5) * 8, (Math.random() - 0.5) * 3, 0] }, rate: 54, life: [0.35, 0.9], speed: [1, 4], dir: 'up', tex: 'pixel', size: [0.3, 0.2, 0.05], sj: [0.5, 1.7], alpha: [1, 1, 0], pick: ['#8affdc', '#ffffff', '#3affc0', '#ff2ad0'] },
      { kind: 'orbit', n: 4, speed: 1.5, path: bus, trail: { ribbon: 1, time: 1.1, width: [0.42, 0.42, 0.42, 0.3, 0], color: ['#e8fff6', '#19e3a0', '#0c9a6c', '#ff2ad0'], alpha: [1, 0.85, 0.5, 0.3, 0] }, draw: (ctx, p, i) => { const x = p[0], y = BY(p[1], p[2]), s = 0.36; K.add(ctx); ctx.drawImage(FGV.tex('glow', i % 2 ? '#ff2ad0' : '#19e3a0'), x - 1.3, y - 1.3, 2.6, 2.6); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - s, y - s, s * 2, s * 2); } },
      // winds and edges, all of them in steps
      { lo: 2, local: 1, at: B(4.6), flat: [0.1, 0.8], rate: 0.6, prewarm: 5, life: [3, 4.2], fps: 0, tex: 'bits', size: [5.2, 6.8, 7.4], alpha: [0, 0.75, 0.55, 0], spin: [0.8, 1.5], rot: [0, TAU], pick: ['#19e3a0', '#8affdc', '#ff2ad0'] },
      { lo: 2, local: 1, at: B(3.2), flat: [0.05, 0.9], rate: 1.7, life: [0.5, 0.85], tex: 'bitslash', size: [3, 6, 7.2], alpha: [0, 1, 0.75, 0], spin: [4, 7], rot: [0, TAU], pick: ['#3affc0', '#ff3ad4', '#c8fff0'] },
      // what it is made of, going by
      { local: 1, at: B(10), shape: { k: 'cyl', r: 7, r0: 4, h: 6 }, rate: 18, life: [1.2, 1.8], speed: [6, 9], dir: 'down', tex: 'glyph', size: [0.42, 0.42], sj: [0.7, 1.3], alpha: [0, 0.9, 0.9, 0], pick: MIX },
      { local: 1, at: B(0.2), shape: { k: 'ring', r: 5.6, r0: 5.2 }, rate: 14, life: [2.2, 3], speed: [2, 3], dir: 'up', orbit: 1.1, tex: 'glyph', size: [0.4, 0.4], alpha: [0, 0.95, 0], pick: ['#3affc0', '#b8ffe8'] },
      { local: 1, at: B(6.5), shape: { k: 'shell', r: 7, r0: 4.4, fz: 1.05 }, rate: 2.2, prewarm: 2, life: [0.9, 2], tex: 'panel', size: [1, 1.1], sj: [0.7, 1.4], alpha: [0.95, 0.9, 0.9, 0], pick: ['#19e3a0', '#19e3a0', '#ff2ad0'] },
      { local: 1, at: B(6), shape: { k: 'shell', r: 7, r0: 3, fz: 1.05 }, rate: 24, life: [0.08, 0.3], tex: 'pixel', size: [0.22, 0.42], sj: [0.6, 1.8], alpha: [0.95, 0.9], pick: MIX },
      { local: 1, at: B(6), shape: { k: 'shell', r: 6.8, r0: 3, fz: 1.05 }, rate: 5, life: [0.07, 0.2], tex: 'tear', size: [1.4, 1.6], sj: [0.7, 1.6], alpha: [1, 0.9], pick: MIX },
      { local: 1, at: B(1), shape: { k: 'cyl', r: 6.4, h: 12 }, rate: 12, life: [0.06, 0.16], speed: 36, dir: [1, 0, 0], tex: 'bitline', stretch: 0.06, maxLen: 4, size: [0.1, 0.1], alpha: [1, 1], pick: ['#3affc0', '#ff2ad0'] },
      { at: B(0.1), shape: { k: 'cyl', r: 6.6, r0: 1.6, h: 2 }, rate: 46, prewarm: 2, life: [1.2, 2.6], speed: [1.4, 4.4], dir: 'up', twinkle: 8, tex: 'pixel', size: [0.12, 0.17, 0.06], sj: [0.5, 1.9], alpha: [0, 1, 0.9, 0], pick: MIX },
      { kind: 'arc', n: 2, every: [0.2, 0.6], life: 0.16, jag: 1, seg: 7, ends: (I, h) => { const a = Math.random() * TAU, z = A.rnd(2, 13); return [K.chest(h, 0, A.rnd(-0.6, 0.8)), [h.x + Math.cos(a) * 5.8, h.y + Math.sin(a) * 4.8, h.z + z]]; }, width: [0.12, 0.05], color: ['#ffffff', '#ff2ad0'], alpha: 1 },
      // the floor
      { lo: 2, local: 1, at: B(0.08), flat: [0, 0], yaw: [0, 0], rate: 0.8, prewarm: 2, life: [1.8, 2.2], tex: 'sqring', size: [1, 5, 7.6], alpha: [0, 0.9, 0.6, 0], pick: ['#19e3a0', '#19e3a0', '#ff2ad0'] },
      { lo: 2, local: 1, at: B(0.12), flat: [0, 0.04], rate: 0.55, prewarm: 4, life: [3, 4], tex: 'bits', size: [3.6, 6.8, 8], alpha: [0, 0.8, 0.6, 0], spin: [0.9, 1.6], rot: [0, TAU], pick: ['#19e3a0', '#2affb0'] },
      // you
      { at: B(3), shape: { k: 'body' }, rate: 34, life: [0.4, 0.9], speed: [0.6, 2.4], dir: 'up', spread: 0.2, tex: 'pixel', size: [0.16, 0.2, 0.05], sj: [0.6, 1.7], alpha: [1, 0.95, 0], pick: MIX },
      { at: B(3), shape: { k: 'body' }, rate: 4, life: [0.12, 0.24], fps: 26, tex: 'bolt', size: [1, 1.5], sj: [0.7, 1.4], alpha: [1, 0.8, 0], pick: ['#3affc0', '#ff3ad4'], rot: [0, TAU] },
      ...[-1, 1].map((s) => ({ hq: 1, kind: 'trail', ribbon: 1, at: (I, h) => K.hand(h, s), time: 0.55, width: [0.3, 0.3, 0.3, 0.1], color: s < 0 ? ['#ffc8f4', '#ff2ad0'] : ['#d8fff2', '#19e3a0'], alpha: [0.85, 0.5, 0] })),
      // it crashes
      { at: (I, h) => [h.x, h.y - 1, h.z + 8], shape: { k: 'fn', fn: () => [(Math.random() - 0.5) * 8, 0, (Math.random() - 0.5) * 14] }, rate: 420, when: crash, life: [0.5, 1.3], speed: [2, 9], dir: 'out', drag: 1.4, acc: [0, 0, -9], tex: 'pixel', size: [0.32, 0.26, 0.08], sj: [0.5, 1.9], alpha: [1, 1, 0], pick: ['#19e3a0', '#8affdc', '#0c5a44', '#ff2ad0'] },
      { lo: 2, local: 1, at: B(5), flat: [0, 1.2], rate: 14, when: crash, life: [0.35, 0.6], tex: 'sqring', size: [1, 6, 8], alpha: [1, 0.8, 0], pick: ['#ff2ad0', '#19e3a0'] },
      // and when you walk, you leave blocks of yourself behind
      { at: B(1.6), shape: { k: 'cyl', r: 1.4, h: 4 }, rate: 40, life: [0.8, 1.8], speed: [0.1, 0.8], dir: 'up', tex: 'pixel', size: [0.5, 0.36, 0.1], sj: [0.4, 1.5], alpha: [0.9, 0.7, 0], pick: ['#19e3a0', '#19e3a0', '#8affdc', '#ff2ad0'], when: (I) => I.st.mvk || 0 },
      { at: B(5), shape: { k: 'cyl', r: 3, h: 8 }, rate: 5, life: [0.8, 1.4], tex: 'panel', size: [0.9, 0.9], sj: [0.7, 1.3], alpha: [0.9, 0.7, 0], pick: ['#19e3a0', '#ff2ad0'], when: (I) => I.st.mvk || 0 },
    ];
    SIG.fragmented = {
      parts: { solidBox, wireBox, corners },
      plateZ: 23.6,
      occlude(ctx, I, h) { giantPut(ctx, I, h, 0.85); },
      soft: 1,
      vfx: fgVfx,
      reach: { rx: 10.5, up: 23, dn: 8, mv: 3.5 },
      view: { k: 0.4, y: -5.6 },
      init(I, st) {
        st.off = new Array(10).fill(0); st.tick = 0; st.pct = 99; st.pctT = 0; st.ghost = null; st.ghostT = 0; st.rain = 0; st.gl = 2;
        st.cs = CUBES.map(() => ({ wire: 0, gone: 0, jump: 0 }));
        st.spk = []; st.tp = 0; st.tpT = A.rnd(4, 7); st.spT = 1.5; st.wr = RI - 1.2; st.wT = 0.6; st.calm = 1; st.still = 0;
        st.trail = []; st.trT = 0; st.pk = 0;
        st.hist = []; st.late = [0, 1, 2].map((k) => ({ age: 9, life: 0, d: 0.2, part: 'armL', sty: 'holo', ox: 0, oy: 0, oz: 0, ph: k * 1.7 }));
        st.tw = 0; st.twT = 2; st.twS = 0; st.twv = null; st.sc = 0.35; st.scT = 0; st.cr = 0;
      },
      // the walk animation fails to load now and then, and you snap into the default pose
      pose(I) {
        const st = I.st;
        if (st.tp > 0) return { armL: 0, armR: 0, armLside: Math.PI / 2, armRside: -Math.PI / 2, legL: 0, legR: 0, dz: 0.35 + (((I.t * 14) | 0) % 2) * 0.06 };
        // standing, you twitch: a few frames from somewhere else, then back
        const v = st.tw > 0 && st.twv;
        if (!v) return null;
        const cur = (I.mant && I.mant.cur) || {}, o = { headYaw: v.hy, look: (cur.look || 0) + v.lk, roll: (cur.roll || 0) + v.rl, dz: (cur.dz || 0) + v.dz };
        o[v.arm] = v.av; o[v.arm + 'side'] = v.as;
        return o;
      },
      tint(I) {
        const st = I.st;
        // in the default pose you have no texture either: missing-texture pink, flickering
        if (st.tp > 0) return ((I.t * 9) | 0) % 4 === 0 ? { c: [20, 20, 20], k: 0.9, e: 0.1, ol: 1.4 } : { c: [255, 0, 220], k: 0.92, e: 0.4, ol: 1.4 };
        return st.flash > 0 ? { c: [255, 0, 220], k: 0.85, e: 0.3 } : { c: [206, 255, 238], k: 0.5, e: 0.05, ol: 1.4 };
      },
      light() { return { r: 18, c: GREEN, f: 0.95, g: 0.32 }; },
      update(I, dt, h) {
        const st = I.st;
        st.mvk = (st.mvk || 0) + ((h.moving > 0.12 ? 1 : 0) - (st.mvk || 0)) * Math.min(1, dt * 5);
        st.flash = Math.max(0, (st.flash || 0) - dt);
        // the big one loads in lurches, sticks near the top, and crashes
        if (st.cr > 0) { st.cr -= dt; if (st.cr <= 0) { st.sc = 0; st.gsd = Math.random() * 50; } }
        else { st.scT -= dt; if (st.scT <= 0) { st.scT = A.rnd(0.12, 0.7); st.scv = st.sc > 0.8 ? A.rnd(0, 0.09) : Math.random() < 0.25 ? 0 : A.rnd(0.12, 0.42); } st.sc += (st.scv || 0) * dt; if (st.sc > 0.9) { st.cr = 0.55; I.glitchAmt = Math.max(I.glitchAmt, 0.4); } }
        if (st.gb) for (let i = 0; i < st.gb.length; i++) if (Math.random() < dt * (st.cr > 0 ? 26 : 0.5)) st.gb[i] = A.rnd(-1, 1) * (st.cr > 0 ? 2.6 : 0.9); else if (Math.random() < dt * (st.cr > 0 ? 2 : 9)) st.gb[i] = 0;
        st.tick -= dt;
        if (st.tick <= 0) {
          st.tick = A.rnd(0.06, 0.22);
          for (let i = 0; i < st.off.length; i++) {
            if (Math.random() < 0.18) st.off[i] = (Math.random() - 0.5) * 1.3 * (Math.random() < 0.3 ? 2 : 1);
            else st.off[i] *= 0.35;
          }
          if (Math.random() < 0.05) st.flash = 0.12;
        }
        for (const cs of st.cs) {
          cs.wire = Math.max(0, cs.wire - dt); cs.gone = Math.max(0, cs.gone - dt);
          if (Math.random() < dt * 0.25) cs.wire = 0.35;
          if (Math.random() < dt * 0.12) { cs.gone = 0.5; cs.jump = Math.random() * TAU; }
        }
        // the loading bar that never finishes
        st.pctT -= dt;
        if (st.pctT <= 0) { st.pct = st.pct === 99 ? (Math.random() < 0.3 ? 100 : 99) : st.pct === 100 ? -1 : 99; st.pctT = st.pct === 99 ? A.rnd(1.2, 3) : 0.25; }
        // you arrive late: an echo of where you were a moment ago
        st.ghostT -= dt;
        if (st.ghostT <= 0 && h.faces && h.faces.length) {
          st.ghostT = A.rnd(0.9, 1.6);
          st.ghost = { faces: h.faces.map((f) => f.pts.slice()), age: 0, dx: (Math.random() - 0.5) * 1.2, dy: (Math.random() - 0.5) * 0.4 };
        }
        if (st.ghost) st.ghost.age += dt;
        // standing still lets the terrain finish (badly) generating
        const mv = h.moving > 0.12;
        st.still = mv ? 0 : st.still + dt;
        st.calm = st.still > 0.1 ? Math.min(1, st.calm + dt * 3) : Math.max(0.72, st.calm - dt * 1.2);
        st.wr += dt * 5.5;
        if (st.wr > RO + 2) { st.wT -= dt; if (st.wT <= 0) { st.wr = RI - 1.2; st.wT = A.rnd(1.2, 2.6); } }
        // torn vertices
        for (const sp of st.spk) sp.age += dt;
        st.spk = st.spk.filter((sp) => sp.age < sp.life);
        st.spT -= dt * (mv ? 1.6 : 1);
        if (st.spT <= 0) { st.spT = A.rnd(1.8, 3.8); const n = 3 + ((Math.random() * 3) | 0); for (let i = 0; i < n; i++) spike(st, h); }
        // the animation that didn't load
        st.tp = Math.max(0, st.tp - dt);
        st.tpT -= dt;
        if (st.tpT <= 0) {
          st.tpT = A.rnd(8, 13); st.tp = 1.15; st.flash = 0.1; I.glitchAmt = Math.max(I.glitchAmt, 0.5);
          st.wr = RI - 1.2; st.wT = A.rnd(1.2, 2.6);
          for (let i = 0; i < 6; i++) spike(st, h);
          for (let i = 0; i < 30 * I.q; i++) packet(I, h, 1);
        }
        // packets streaming in to rebuild you
        st.pk += dt * 15 * I.q;
        while (st.pk > 1) { st.pk -= 1; packet(I, h, 0); }
        // where every limb was, a moment ago, so copies of them can arrive late
        const rn = rigNow(I, h);
        if (rn) { st.hist.push({ t: I.t, r: rn }); while (st.hist.length > 2 && st.hist[1].t < I.t - 0.6) st.hist.shift(); }
        for (const g of st.late) {
          g.age += dt;
          if (g.age < g.life) continue;
          const a = Math.random() * TAU, far = mv ? A.rnd(0, 0.2) : A.rnd(0.45, 0.9);
          Object.assign(g, { age: 0, life: A.rnd(0.9, 1.8), d: A.rnd(0.12, 0.45), part: A.pick(PARTS), sty: A.pick(STY), ox: Math.cos(a) * far, oy: Math.sin(a) * far * 0.7, oz: A.rnd(-0.15, 0.35) });
        }
        // the twitch: a third of a second of wrong frames, every few seconds you stand still
        st.tw = Math.max(0, st.tw - dt);
        st.twT -= dt;
        if (st.twT <= 0) { st.twT = A.rnd(1.8, 3.6); if (!mv && !(st.tp > 0)) { st.tw = 0.34; st.twS = 0; } }
        if (st.tw > 0) {
          st.twS -= dt;
          if (st.twS <= 0) { st.twS = 0.085; const sd = Math.random() < 0.5 ? 'armL' : 'armR'; st.twv = { hy: A.rnd(-0.7, 0.7), lk: A.rnd(-0.4, 0.3), rl: A.rnd(-0.15, 0.15), dz: A.rnd(0, 0.25), arm: sd, av: A.rnd(-0.8, 1.8), as: (sd === 'armL' ? 1 : -1) * A.rnd(0, 0.9) }; }
        }
        // dropped frames left behind you as you walk
        for (const g of st.trail) g.age += dt;
        st.trail = st.trail.filter((g) => g.age < 0.6);
        st.trT -= dt;
        if (mv && st.trT <= 0 && h.faces && h.faces.length) { st.trT = 0.24; st.trail.push({ faces: h.faces.map((f) => f.pts.slice()), age: 0, j: (Math.random() - 0.5) * 0.25 }); }
        st.gl -= dt;
        if (st.gl <= 0) { st.gl = A.rnd(1.6, 3.2); I.glitchAmt = Math.max(I.glitchAmt, 0.28); }
        st.rain += dt * 22 * I.q;
        while (st.rain > 1) {
          st.rain -= 1;
          const a = Math.random() * TAU, r = Math.random() * 5;
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.8, z: h.z + A.rnd(4, 9), vz0: A.rnd(2, 4), life: A.rnd(1, 2), sz: A.rnd(0.07, 0.13), c: Math.random() < 0.65 ? GREEN : PINK, tall: Math.random() < 0.3, post: 1, upd: rainUpd, draw: rainDraw });
        }
      },
      ground(ctx, I, h) {
        const t = I.t;
        { const dk = dkOf(h); ctx.save(); K.ground(ctx, h.x, h.y - 1.5, h.z); const g = ctx.createRadialGradient(0, 0, 2.5, 0, 0, 12); g.addColorStop(0, `rgba(2,22,18,${0.12 + 0.5 * dk})`); g.addColorStop(0.55, `rgba(2,18,16,${0.07 + 0.34 * dk})`); g.addColorStop(1, 'rgba(0,12,12,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill(); ctx.restore(); }
        // the floor's debug mesh, world-aligned, with tiles that failed to load
        const R = RO, gx0 = Math.floor(h.x - R), gy0 = Math.floor(h.y - R);
        ctx.save();
        ctx.translate(0, BY(0, h.z)); ctx.scale(1, S);
        ctx.beginPath(); ctx.arc(h.x, h.y, R, 0, TAU); ctx.clip();
        for (let gx = gx0; gx <= gx0 + 2 * R + 1; gx++) for (let gy = gy0; gy <= gy0 + 2 * R + 1; gy++) {
          const hsh = A.hash(gx * 12.9898 + gy * 78.233);
          if (hsh < 0.07) { ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(gx, gy, 1, 1); }
          else if (hsh < 0.13) { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? MAG : '#100010'; ctx.fillRect(gx + i / 2, gy + j / 2, 0.5, 0.5); } }
          else if (hsh > 0.97 && Math.sin(t * 9 + hsh * 50) > 0) { ctx.fillStyle = 'rgba(25,227,160,0.35)'; ctx.fillRect(gx, gy, 1, 1); }
        }
        ctx.strokeStyle = 'rgba(25,227,160,0.45)'; ctx.lineWidth = 0.025;
        ctx.beginPath();
        for (let gx = gx0; gx <= gx0 + 2 * R + 1; gx++) { ctx.moveTo(gx, gy0); ctx.lineTo(gx, gy0 + 2 * R + 1); }
        for (let gy = gy0; gy <= gy0 + 2 * R + 1; gy++) { ctx.moveTo(gx0, gy); ctx.lineTo(gx0 + 2 * R + 1, gy); }
        ctx.stroke();
        ctx.restore();
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.strokeStyle = GREEN; ctx.lineWidth = 0.05; ctx.setLineDash([0.3, 0.2]); ctx.lineDashOffset = -t;
        ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.restore();
      },
      back(ctx, I, h) {
        const st = I.st, g = st.ghost;
        terrain(ctx, I, h, false);
        for (const tg of st.trail) {
          const a = 1 - tg.age / 0.6;
          ctx.save(); ctx.translate(tg.j, 0);
          ctx.beginPath();
          for (const p of tg.faces) { ctx.moveTo(p[0], p[1]); for (let q = 2; q < p.length; q += 2) ctx.lineTo(p[q], p[q + 1]); ctx.closePath(); }
          ctx.fillStyle = A.rgb(((tg.age * 20) | 0) % 2 ? PINK : '#0a1a14', 0.16 * a); ctx.fill();
          ctx.strokeStyle = A.rgb(GREEN, 0.55 * a); ctx.lineWidth = 0.025; ctx.stroke();
          ctx.restore();
        }
        if (g && g.age < 0.7) {
          const a = 1 - g.age / 0.7;
          ctx.save(); ctx.translate(g.dx, g.dy);
          ctx.beginPath();
          for (const p of g.faces) { ctx.moveTo(p[0], p[1]); for (let q = 2; q < p.length; q += 2) ctx.lineTo(p[q], p[q + 1]); ctx.closePath(); }
          ctx.fillStyle = A.rgb(PINK, 0.25 * a); ctx.fill();
          ctx.strokeStyle = A.rgb(GREEN, 0.8 * a); ctx.lineWidth = 0.03; ctx.stroke();
          ctx.restore();
        }
        cubes(ctx, I, h, false); lateLimbs(ctx, I, h, false);
      },
      front(ctx, I, h) { cubes(ctx, I, h, true); lateLimbs(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st, t = I.t;
        // you, in slices that arrived out of order
        const x0 = h.x - 2.3, x1 = h.x + 2.3, y0 = BY(h.y, h.z + 5.0), y1 = BY(h.y, h.z) + 0.45;
        // (in short fits: it takes a copy of the screen, which is slow, and it reads better as a fit)
        const sn = st.cr > 0 || st.tp > 0 || st.tw > 0 || I.glitchAmt > 0.2 ? K.snap(ctx, x0 - 1.4, y0, x1 + 1.4, y1) : null;
        if (sn) {
          const n = st.off.length, hh = (y1 - y0) / n;
          for (let i = 0; i < n; i++) {
            const d = st.off[i];
            if (Math.abs(d) < 0.02) continue;
            ctx.save(); ctx.beginPath(); ctx.rect(x0 - 1.4, y0 + i * hh, x1 - x0 + 2.8, hh); ctx.clip();
            K.paste(ctx, sn, d, 0);
            if (Math.abs(d) > 0.4) { K.add(ctx); ctx.fillStyle = d > 0 ? 'rgba(25,227,160,0.22)' : 'rgba(255,61,139,0.22)'; ctx.fillRect(x0 + d, y0 + i * hh, x1 - x0, hh); K.norm(ctx); }
            ctx.restore();
          }
        }
        spikes(ctx, I);
      },
    };
  }
})();
