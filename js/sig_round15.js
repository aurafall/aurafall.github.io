'use strict';
/* Aurafall — hand-built signatures, ranks 86 to 90: Quartz, Frostbite, Cinder, Bloom, Static.
   Each has one solid thing of its own and a shape of its own, and everything else about it is moving
   light. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, V = A.FX.V;
  const sn = Math.sin, cs = Math.cos;
  const SIG = A.FX.SIG;
  const { add, sub, nrm, lerp3, PJ, dep, CAMV, face, limb, paint, shade, curve, part, cl, box, B, swap, floor } = A.FX.SOLID;
  const { ramp, slab, brick, once, still, pic, wire, turn, aim, wide, rad, mote, silk, lump, air, wake, halo, sig, solids, shine } = A.FX.SOLID;

  // =====================================================================
  // QUARTZ — four clear shards, humming in tune. They stand at the corners with strings of light run
  // between them, and if you look at it a certain way it is a harp, and if you look at it another way it
  // is a boxing ring. You have only ever looked at it the one way.
  // =====================================================================
  {
    const LI = '#c49aff', PA = '#f0d8ff';
    const QZ = [ramp([116, 84, 176], [226, 204, 255], [255, 255, 255], 0.5, 0.55), ramp([150, 116, 206], [246, 234, 255], [255, 255, 255], 0.55, 0.6)], PT = [[-2.25, -1.35, 5.2, 0.44, -0.12], [2.25, -1.35, 4.7, 0.42, 0.14], [2.4, 1.35, 3.1, 0.38, 0.1], [-2.4, 1.35, 3.5, 0.38, -0.08]];
    const shard = (L, x, y, H, r, ln, id) => { const n = 6, C = [x, y, H / 2], ring = (z, q) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + id * 0.5; return [x + ln * z * 0.8 + cs(a) * r * q, y + sn(a) * r * q, z]; }), A0 = ring(0, 0.86), A1 = ring(H * 0.32, 1.06), A2 = ring(H * 0.74, 0.96), T = [x + ln * H * 0.8 + 0.07, y - 0.05, H], F = []; [[A0, A1], [A1, A2]].forEach(([p, q], w) => { for (let i = 0; i < n; i++) face(F, [p[i], p[(i + 1) % n], q[(i + 1) % n], q[i]], C, QZ[(i + w) & 1]); }); for (let i = 0; i < n; i++) face(F, [A2[i], A2[(i + 1) % n], T], C, QZ[i & 1]); L.push({ d: y * 10 + 1, y, F }); for (const [dx, dy, s] of [[0.42, 0.16, 0.36], [-0.36, 0.22, 0.27], [0.1, 0.4, 0.2]]) { const G = [], b = [x + dx, y + dy, 0], t = [x + dx * 1.7, y + dy * 1.6, H * s]; limb(G, [b, lerp3(b, t, 0.7), t], [r * 0.44, r * 0.46, 0.01], 5, QZ[id & 1]); G.forEach((g, i) => L.push({ d: y * 10 + 2 + dy + i * 0.01, y, F: g.F })); } };
    const ring = once((L) => PT.forEach((p, i) => shard(L, ...p, i)));
    const SD = [[0, 1, -1], [1, 2, 0], [2, 3, 1], [3, 0, 0]], HT = [0.3, 0.52, 0.74], CL = ['#ffffff', '#e0b8ff', '#a8c8ff'];
    const strings = (I) => { const st = I.st, R = []; for (let s = 0; s < 4; s++) for (let q = 0; q < 3; q++) { const [a, b, y] = SD[s], A0 = PT[a], B0 = PT[b], u = ((st.t * 0.55 + s * 0.31 + q * 0.47) % 1.9) / 1.9, amp = (0.05 + 0.24 * Math.exp(-u * 5)) * st.up, n = q + 1, f = 19 + q * 8, P = [], at = (e) => { const za = A0[2] * HT[q], zb = B0[2] * HT[q], w = amp * sn(Math.PI * e * n) * cs(st.t * f + s); return st.w(A0[0] + A0[4] * za * 0.8 + (B0[0] + B0[4] * zb * 0.8 - A0[0] - A0[4] * za * 0.8) * e, A0[1] + (B0[1] - A0[1]) * e, za + (zb - za) * e + w); }; for (let i = 0; i <= 18; i++) P.push(at(i / 18)); R.push({ P, y, q, a: 0.55 + 0.45 * Math.exp(-u * 4), f: y > 0 || (!y && 0) }); } return R; };
    function build(I) { const st = I.st; st.S = ring(); st.str = strings(I); }
    const draw = (ctx, I, f) => { const st = I.st; for (const s of st.str || []) { const P = s.y ? s.P : s.P.filter((p) => p[1] >= I.st.hy === f), g = s.y ? s.y > 0 === f : 1; if (!g || P.length < 2) continue; wire(ctx, P.map(PJ), [[0.17, 0.26 * s.a, LI], [0.055, 0.95 * s.a, CL[s.q]]]); } };
    // what sand does on a plate that is being played
    V.def('chladni', (g, c, v, N) => { const n = 88, [a, b] = [[3, 5], [2, 7], [4, 7]][v], q = N / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = (x + 0.5) / n, Y = (y + 0.5) / n, r = Math.hypot(X - 0.5, Y - 0.5) * 2; if (r > 0.98) continue; const z = Math.abs(cs(a * Math.PI * X) * cs(b * Math.PI * Y) - cs(b * Math.PI * X) * cs(a * Math.PI * Y)), k = Math.max(0, 1 - z * 4.6); if (k < 0.08 || A.hash(x * 91 + y * 7) > 0.35 + k) continue; g.fillStyle = V.rgba(V.hot(c, 0.3 + 0.6 * k), Math.min(1, k * 1.3) * cl((1 - r) * 5)); g.fillRect(x * q, y * q, q * 1.05, q * 1.05); } V.lit(g, c, N * 0.006, 0.8, (p) => p.arc(N / 2, N / 2, N * 0.485, 0, TAU)); }, { vars: 3, size: 264 });
    V.def('quartzchip', (g, c, v, N) => { const m = N / 2, P = [[0.5, 0.04], [0.72, 0.3], [0.66, 0.86], [0.4, 0.96], [0.28, 0.34]].map(([x, y]) => [x * N, y * N]); g.fillStyle = V.rgba(A.mix(c, [110, 70, 190], 0.4), 1); g.beginPath(); P.forEach((p) => g.lineTo(p[0], p[1])); g.fill(); g.fillStyle = V.rgba(V.hot(c, 0.5), 1); g.beginPath(); g.moveTo(...P[0]); g.lineTo(m, N * 0.42); g.lineTo(P[3][0], P[3][1]); g.lineTo(...P[4]); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(...P[0]); g.lineTo(m, N * 0.42); g.lineTo(...P[4]); g.fill(); }, { size: 36 });
    silk('sineribbon', 3, 0.26, (g, w, N, c, i) => { for (const [p, l, q, n] of [[0, 0.07, 0.3, 2], [1.6, 0.055, 0.6, 2], [3.1, 0.045, 0.95, 4]]) { g.strokeStyle = V.rgba(V.hot(c, q), 0.95); g.lineWidth = N * l; g.beginPath(); for (let j = 0; j <= 12; j++) g.lineTo((j / 12 - 0.5) * w, N * 0.29 * sn(((i + j / 12) / 3) * TAU * n + p)); g.stroke(); } }, 80);
    V.def('humring', (g, c, v, N) => { const m = N / 2; for (const [r, w, a] of [[0.92, 0.03, 1], [0.8, 0.015, 0.7], [0.7, 0.01, 0.45]]) { g.strokeStyle = V.rgba(V.hot(c, 0.55), a); g.lineWidth = N * w; g.beginPath(); for (let k = 0; k <= 72; k++) { const e = (k / 72) * TAU, q = m * (r + 0.022 * sn(e * 12)); g.lineTo(m + cs(e) * q, m + sn(e) * q); } g.stroke(); } }, { size: 130 });
    V.def('prismflare', (g, c, v, N) => { const m = N / 2; rad(g, m, m, m * 0.55, [[0, V.rgba(V.hot(c, 0.9), 1)], [1, V.rgba(c, 0)]]); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + 0.26, l = m * (k & 1 ? 0.62 : 0.98), q = g.createLinearGradient(m, m, m + cs(a) * l, m + sn(a) * l); q.addColorStop(0, '#ffffff'); q.addColorStop(0.5, ['#ffc8f0', '#c8e0ff', '#e8d0ff'][k % 3]); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.moveTo(m + cs(a + 1.57) * N * 0.03, m + sn(a + 1.57) * N * 0.03); g.lineTo(m + cs(a) * l, m + sn(a) * l); g.lineTo(m - cs(a + 1.57) * N * 0.03, m - sn(a + 1.57) * N * 0.03); g.fill(); } }, { size: 64 });
    lump('humhaze', { seed: 191, s: 1.4, rag: 0.8, hard: 1.2, al: 0.5, base: 0.62, con: 0.6 });
    mote('quartzmote', 0.15, 0.42, 30);
    const tip = (i) => (I, h) => { const p = PT[i]; return I.st.w ? I.st.w(p[0] + p[4] * p[2] * 0.8, p[1], p[2]) : B(4)(I, h); }, any = (I, h) => tip((Math.random() * 4) | 0)(I, h), CC = ['#ffffff', PA, LI];
    sig('quartz', {
      plateZ: 8.5, build: (I, h) => { I.st.hy = h.y; build(I); }, shade: ['60,30,100', 3],
      start(st) { st.str = null; st.hy = 0; },
      // on your toes, guard up, nobody else has turned up
      pose(I) { const st = I.st, t = st.t, b = Math.abs(sn(t * 4.2)), j = t % 3.4, p = j < 0.34 ? sn((j / 0.34) * Math.PI) : 0, q = j > 0.5 && j < 0.9 ? sn(((j - 0.5) / 0.4) * Math.PI) : 0; if (st.mv > 0.5) return {}; return { dz: 0.02 + 0.13 * b, roll: 0.06 * sn(t * 2.1), headYaw: 0.1 * sn(t * 2.1) + 0.2 * q, spin: 0.24 * sn(t * 1.05) - 0.35 * q, lean: 0.1 + 0.08 * (p + q), armL: 1.95 - 0.4 * p, armR: 1.85 - 0.3 * q, armLside: -0.38 + 0.38 * p, armRside: 0.42 - 0.4 * q, legL: 0.3 + 0.08 * b, legR: -0.28 - 0.08 * b }; },
      tint: () => ({ c: [240, 226, 255], k: 0.24, e: 0.05, ol: 1.4 }), light: () => ({ r: 7, c: '#dcc0ff', f: 0.36, g: 0.28 }),
      under(ctx, I, h) { const u = (I.st.t * 0.3) % 3, i = Math.floor(u), f = K.ease(cl((u - i) * 3 - 2)); floor(ctx, h, V.tex('chladni', LI, i), 2.75 * I.st.k, I.st.up * (1 - f)); if (f > 0) floor(ctx, h, V.tex('chladni', LI, (i + 1) % 3), 2.75 * I.st.k, I.st.up * f); },
      vfx: () => [
        solids((ctx, I, h, f) => draw(ctx, I, f)),
        shine((ctx, I, h) => { draw(ctx, I, false); for (let i = 0; i < 4; i++) { const a = PJ(tip(i)(I, h)), b = PJ(I.st.w(PT[i][0], PT[i][1], 0.2)), u = 0.5 + 0.5 * sn(I.st.t * 2.6 + i * 1.57); ctx.strokeStyle = A.rgb('#ffffff', 0.18 + 0.3 * u); ctx.lineWidth = 0.09; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1] + 0.2); ctx.lineTo(b[0] - 0.05, b[1]); ctx.stroke(); K.glow(ctx, LI, a[0], a[1], 0.95, 0.35 + 0.4 * u); } }),
        halo(B(4.6), 3.2, LI, 0.3), halo(B(0.8), 3.4, '#8a5ae0', 0.26),
        ...[0, 1, 2, 3].map((i) => ({ side: PT[i][1] > 0 ? 1 : -1, at: tip(i), rate: 0.62, prewarm: 2, life: [1, 1.3], tex: 'humring', size: [0.1, 0.75, 1.15], alpha: [0.95, 0.5, 0], pick: [[LI, '#ffc8f0', '#a8c8ff', PA][i]] })),
        { at: any, rate: 4.5, life: [0.4, 0.8], tex: 'prismflare', size: [0.08, 0.5, 0.06], sj: [0.6, 1.3], alpha: [0, 1, 0], pick: CC, rot: [0, 1] },
        ...[0, 1].map((k) => ({ kind: 'trail', ribbon: 1, tex: 'sineribbon', tile: 1.7, at: (I, h) => { const a = (k ? -1 : 1) * I.st.t * 1.1 + k * 2.4; return [h.x + 2.55 * cs(a), h.y + 1.7 * sn(a), h.z + 1.3 + 2.1 * k + 0.4 * sn(a * 2)]; }, time: 1.4, width: [0.15, 0.62, 0.55, 0.3], color: k ? ['#ffffff', '#b8d0ff', '#6a6ae0'] : ['#ffffff', '#e8b8ff', '#9a5ae8'], alpha: [1, 0.85, 0] })),
        { solid: 1, add: 0, local: 1, at: B(1.4), shape: { k: 'ring', r: 2.6, r0: 1.7, fy: 0.72, h: 1 }, rate: 6, prewarm: 5, life: [2.6, 4], speed: [0.3, 0.7], dir: 'up', orbit: 0.5, tex: 'quartzchip', size: [0.06, 0.16, 0.14, 0.05], sj: [0.6, 1.5], alpha: [0, 1, 1, 0], pick: [PA, '#e0c8ff', '#ffd8f4'], rot: [0, TAU], spin: [-1.4, 1.4] },
        { ground: 1, local: 1, at: B(0.03), rate: 0.8, prewarm: 2, life: [1.3, 1.5], tex: 'humring', size: [0.5, 2.3, 2.8], alpha: [0.8, 0.45, 0], pick: [LI, PA] },
        { side: -1, local: 1, at: B(0.3), shape: { k: 'ring', r: 2.5, r0: 1, fy: 0.72 }, rate: 5, prewarm: 4, life: [2, 3], speed: [0.1, 0.4], dir: 'up', tex: 'humhaze', fps: 3, size: [0.5, 1, 1.1], alpha: [0, 0.42, 0], pick: [LI, '#8a7af0'] },
        air('quartzmote', CC, { rate: 17, twinkle: 4 }),
        ...wake('sineribbon', ['#ffffff', '#e8b8ff', '#9a5ae8'], ['#ffffff', '#b8d0ff', '#6a6ae0']),
      ],
    });
  }

  // =====================================================================
  // FROSTBITE — cold enough to sting. You have grown a tail. It is made of ice, there are seven joints
  // in it, and it does its own thinking; you mostly find out what it has decided when everyone else does.
  // =====================================================================
  {
    const IC = '#a8e6ff', DB = '#5ab8ff';
    const IS = [ramp([46, 104, 178], [168, 226, 255], [255, 255, 255], 0.5, 0.5), ramp([70, 138, 208], [212, 244, 255], [255, 255, 255], 0.55, 0.55)], SG = ramp([40, 70, 170], [120, 190, 255], [240, 250, 255], 0.6, 0.7);
    const N0 = [[0, -0.42, -0.75], [0.75, -0.95, -0.8], [1.62, -1.2, -0.1], [2.12, -1.25, 0.98], [2.12, -1.05, 2.12], [1.6, -0.7, 3.08], [0.82, -0.3, 3.55], [0.05, 0.12, 3.45]], RD = [0.46, 0.52, 0.54, 0.5, 0.45, 0.4, 0.42];
    function build(I, h, dt) {
      const st = I.st, L = [], t = st.t, k = st.k, u = t % 5.2, z = u < 0.45 ? -K.ease(u / 0.45) : u < 0.62 ? -1 + 2.2 * K.ease((u - 0.45) / 0.17) : u < 1.5 ? 1.2 * (1 - K.ease((u - 0.62) / 0.88)) : 0; st.z = z; st.hit = u > 0.52 && u < 0.72 ? 1 : 0;
      const o = part(h, 'torso', [0, 0, 0]), ax = (v) => nrm(sub(part(h, 'torso', v), o)), Y = ax([0, 1, 0]), Q = nrm([Y[0], Y[1], 0]), X = [Q[1], -Q[0], 0]; if (!st.fw) st.fw = Q.slice(); const e = 1 - Math.exp(-dt * 9); st.fw = nrm(lerp3(st.fw, Q, e)); const Fw = st.fw, Rt = [Fw[1], -Fw[0], 0], sd = st.sd = (st.sd || 0) + ((Fw[1] >= -0.2 ? 1 : 1) - (st.sd || 0)) * e;
      const P = N0.map((q, i) => { const w = i / 7, a = 0.22 * w * sn(t * 1.3 - w * 2.2), b = 0.16 * w * sn(t * 0.9 - w * 1.6 + 1), f = q[1] + (w * w * z * 0.95) + b, r = (q[0] * sd + a) * (1 - 0.3 * Math.max(0, z) * w), v = q[2] + b * 0.5 - Math.max(0, z) * w * w * 0.35; return add(add(add(o, Rt, r * k), Fw, f * k), [0, 0, 1], v * k); }); st.P = P;
      for (let i = 0; i < 7; i++) { const a = P[i], b = P[i + 1], d = nrm(sub(b, a)), l = Math.hypot(...sub(b, a)), r = RD[i] * k, G = []; limb(G, [add(a, d, -0.06), add(a, d, l * 0.24), add(a, d, l * 0.62), add(a, d, l * 0.94)], [r * 0.62, r, r * 0.98, r * 0.6], 7, IS[i & 1]); const m = lerp3(a, b, 0.42), up = nrm(sub(m, add(add(o, Fw, -0.35), [0, 0, 1], 1.1 + i * 0.1))); for (const [ox, sl] of i < 6 ? [[0.2, 0.8]] : []) limb(G, [add(m, up, r * 0.75), add(add(m, up, r * 0.75 + sl * 0.5 * k), d, ox * k)], [0.17 * k, 0.01], 5, SG); G.forEach((g) => L.push({ d: g.d, y: g.y, F: g.F })); }
      { const b = P[7], d = nrm(add(add([0, 0, -0.5], Fw, 0.86), Rt, -0.2)), G = []; limb(G, [add(b, d, -0.3 * k), add(b, d, 0.05 * k), add(b, d, 0.45 * k), add(b, d, 0.72 * k)], [0.26 * k, 0.56 * k, 0.5 * k, 0.2 * k], 8, IS[1]); const t0 = add(b, d, 0.66 * k), t1 = add(add(t0, d, 0.36 * k), [0, 0, 1], -0.12 * k), t2 = add(add(t0, d, 0.5 * k), [0, 0, 1], -0.62 * k); limb(G, [t0, t1, t2], [0.2 * k, 0.14 * k, 0.01], 6, SG); G.forEach((g) => L.push({ d: g.d + 0.2, y: g.y, F: g.F })); st.tip = t2; st.bulb = add(b, d, 0.25 * k); }
      L.sort((a, b) => a.d - b.d); st.L = L;
    }
    V.def('frostfern', (g, c, v, N) => { const m = N / 2; rad(g, m, m, m, [[0, 'rgba(150,216,255,0.75)'], [0.55, 'rgba(120,196,250,0.5)'], [1, 'rgba(120,196,250,0)']]); g.lineCap = 'round'; const br = (x, y, a, l, w, n) => { const X = x + cs(a) * l, Y = y + sn(a) * l; g.strokeStyle = V.rgba(V.hot(c, 0.75), 0.95); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); if (n < 1) return; for (let k = 1; k < 7; k++) for (const s of [-1, 1]) { const q = k / 7.2; br(x + (X - x) * q, y + (Y - y) * q, a + s * 0.92, l * 0.32 * (1.1 - q), w * 0.55, n - 1); } }; for (let i = 0; i < 9; i++) br(m, m, (i / 9) * TAU + 0.2 * A.hash(i), m * (0.78 + 0.16 * A.hash(i * 3)), N * 0.01, 2); }, { size: 256 });
    silk('frostlash', 3, 0.42, (g, w, N, c, i) => { g.strokeStyle = V.rgba(V.hot(c, 0.7), 1); g.lineWidth = N * 0.07; g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.stroke(); for (let k = 0; k < 2; k++) for (const s of [-1, 1]) { const x = (k / 2 - 0.3) * w, l = N * (0.24 + 0.16 * A.hash(i * 5 + k * 3 + s)); g.fillStyle = V.rgba(V.hot(c, s > 0 ? 0.35 : 0.85), 1); g.beginPath(); g.moveTo(x - N * 0.07, 0); g.lineTo(x + N * 0.2, s * l); g.lineTo(x + N * 0.12, 0); g.fill(); } }, 76);
    V.def('coldneedle', (g, c, v, N) => { g.fillStyle = V.rgba(A.mix(c, [40, 100, 200], 0.4), 1); g.beginPath(); g.moveTo(N * 0.5, 0); g.lineTo(N * 0.64, N * 0.6); g.lineTo(N * 0.5, N); g.lineTo(N * 0.36, N * 0.6); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(N * 0.5, N * 0.04); g.lineTo(N * 0.53, N * 0.6); g.lineTo(N * 0.5, N * 0.94); g.lineTo(N * 0.4, N * 0.6); g.fill(); }, { size: 40 });
    V.def('stingdrop', (g, c, v, N) => { const m = N / 2; rad(g, m, N * 0.62, m * 0.9, [[0, V.rgba(c, 0.7)], [1, V.rgba(c, 0)]]); g.fillStyle = V.rgba(V.hot(c, 0.3), 1); g.beginPath(); g.moveTo(m, N * 0.1); g.quadraticCurveTo(N * 0.74, N * 0.58, m, N * 0.84); g.quadraticCurveTo(N * 0.26, N * 0.58, m, N * 0.1); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(N * 0.45, N * 0.6, N * 0.07, 0, TAU); g.fill(); }, { size: 40 });
    V.def('stingburst', (g, c, v, N) => { const m = N / 2, r = K.rng(17); rad(g, m, m, m * 0.6, [[0, '#ffffff'], [0.4, V.rgba(c, 0.6)], [1, V.rgba(c, 0)]]); for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU, l = m * (0.5 + 0.48 * r()); g.fillStyle = V.rgba(V.hot(c, 0.7), 1); g.beginPath(); g.moveTo(m + cs(a + 0.1) * m * 0.2, m + sn(a + 0.1) * m * 0.2); g.lineTo(m + cs(a) * l, m + sn(a) * l); g.lineTo(m + cs(a - 0.1) * m * 0.2, m + sn(a - 0.1) * m * 0.2); g.fill(); } }, { size: 90 });
    V.def('icescorpling', (g, c, v, N) => { const O = '#2a5a9a', a = v ? 0.05 : -0.05; g.lineCap = g.lineJoin = 'round'; for (const [col, e] of [[O, 0.045], [V.rgba(c, 1), 0]]) { g.strokeStyle = g.fillStyle = col; g.lineWidth = N * (0.035 + e); for (let k = 0; k < 3; k++) for (const s of [0, 1]) { const x = 0.42 + k * 0.1; g.beginPath(); g.moveTo(N * x, N * 0.7); g.lineTo(N * (x - 0.05 + (s ? a : -a)), N * 0.9); g.stroke(); } g.beginPath(); g.ellipse(N * 0.52, N * 0.68, N * (0.19 + e / 2), N * (0.095 + e / 2), 0, 0, TAU); g.fill(); g.lineWidth = N * (0.07 + e); g.beginPath(); g.moveTo(N * 0.36, N * 0.66); g.quadraticCurveTo(N * 0.06, N * 0.56, N * 0.16, N * 0.3); g.quadraticCurveTo(N * 0.24, N * 0.12, N * 0.42, N * 0.22); g.stroke(); g.lineWidth = N * (0.05 + e); g.beginPath(); g.moveTo(N * 0.68, N * 0.66); g.lineTo(N * 0.8, N * 0.58); g.lineTo(N * 0.93, N * 0.6); g.moveTo(N * 0.8, N * 0.58); g.lineTo(N * 0.9, N * 0.46); g.stroke(); } g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(N * 0.4, N * 0.14); g.lineTo(N * 0.56, N * 0.32); g.lineTo(N * 0.38, N * 0.28); g.fill(); g.fillStyle = '#123'; g.beginPath(); g.arc(N * 0.65, N * 0.64, N * 0.022, 0, TAU); g.fill(); }, { vars: 2, size: 60 });
    lump('numbbreath', { seed: 201, s: 1.7, rag: 1.1, hard: 1.4, al: 0.65, base: 0.7, con: 0.6 });
    mote('bitemote', 0.15, 0.4, 28);
    const tip = (I, h) => I.st.tip || B(6)(I, h), joint = (I, h) => (I.st.P ? add(I.st.P[(Math.random() * 8) | 0], [A.rnd(-0.3, 0.3), A.rnd(-0.3, 0.3), A.rnd(-0.3, 0.3)]) : B(4)(I, h)), CC = ['#ffffff', '#d8f4ff', IC], hit = (I) => I.st.hit;
    sig('frostbite', {
      plateZ: 8.4, build, shade: ['20,60,120', 2.8],
      start(st) { st.fw = st.P = st.tip = st.bulb = null; st.sd = 1; st.z = st.hit = 0; },
      pose(I) { const st = I.st, t = st.t, z = st.z, q = 0.12 * sn(t * 5.4); if (st.mv > 0.5) return { lean: 0.42 }; return { dz: -0.08 - 0.08 * Math.max(0, -z), lean: 0.42 + 0.14 * Math.max(0, z), look: -0.36, headYaw: 0.35 * sn(t * 0.8), armL: 1.55 + q, armR: 1.55 - q, armLside: 0.62 - 0.3 * Math.max(0, z), armRside: -0.62 + 0.3 * Math.max(0, z), legL: 0.42, legR: -0.35, legLside: 0.34, legRside: -0.34 }; },
      tint: () => ({ c: [214, 240, 255], k: 0.26, e: 0.05, ol: 1.4 }), light: () => ({ r: 7, c: '#a8e0ff', f: 0.34, g: 0.28 }),
      under(ctx, I, h) { floor(ctx, h, V.tex('frostfern', IC), 3 * I.st.k, 0.95 * I.st.up); },
      vfx: () => [
        solids(),
        shine((ctx, I) => { const st = I.st; if (st.P) for (let i = 1; i < 8; i++) { const p = PJ(st.P[i]); K.glow(ctx, DB, p[0], p[1], 0.62, 0.2 + 0.24 * (0.5 + 0.5 * sn(st.t * 3 - i * 0.7))); } if (st.tip) { const p = PJ(st.tip); K.glow(ctx, '#d8f4ff', p[0], p[1], 0.9 + 0.5 * st.hit, 0.8); } }),
        halo((I, h) => I.st.bulb || B(6)(I, h), 2.7, DB, 0.38), halo(B(1), 3.4, '#4a9ae8', 0.26),
        // it drips
        { solid: 1, add: 0, at: tip, rate: 2.6, prewarm: 1, life: [0.9, 1.1], speed: [0, 0.1], dir: 'down', acc: [0, 0, -7], tex: 'stingdrop', size: [0.05, 0.17, 0.15], alpha: [1, 1, 0.9], pick: [IC, '#7ad0ff'] },
        { at: tip, rate: 26, life: [0.25, 0.4], tex: 'stingburst', size: [0.3, 1.1, 1.3], alpha: [1, 0.7, 0], pick: ['#c8f0ff'], rot: [0, TAU], when: (I) => I.st.hit * 0.5 },
        { solid: 1, add: 0, at: tip, rate: 130, life: [0.5, 0.9], speed: [2.5, 5.5], dir: 'out', drag: 1.5, acc: [0, 0, -5], tex: 'coldneedle', stretch: 0.05, maxLen: 0.5, size: [0.15, 0.1], sj: [0.6, 1.5], alpha: [1, 1, 0], pick: CC, when: hit },
        { solid: 1, add: 0, at: joint, rate: 8, life: [0.8, 1.3], speed: [0.2, 0.7], dir: 'out', acc: [0, 0, -3], tex: 'coldneedle', size: [0.05, 0.13, 0.08], sj: [0.6, 1.4], alpha: [1, 1, 0], pick: CC, rot: [0, TAU], spin: [-3, 3] },
        { side: -1, solid: 1, add: 0, at: joint, rate: 5, prewarm: 2, life: [1.3, 2.1], speed: [0.1, 0.4], dir: 'down', tex: 'numbbreath', fps: 4, size: [0.25, 0.6, 0.75], alpha: [0, 0.55, 0], pick: ['#ffffff', '#d8f2ff'] },
        { solid: 1, add: 0, at: (I, h) => part(h, 'head', [0, 0.6, -0.15]), rate: 7, life: [0.7, 1.1], speed: [0.7, 1.2], dir: (I, h) => { const d = K.dirs(h); return [d.fx, d.fy, 0.1]; }, spread: 0.2, drag: 1.2, tex: 'numbbreath', fps: 6, size: [0.08, 0.34, 0.45], alpha: [0, 0.65, 0], pick: ['#ffffff', '#d8f2ff'], when: (I) => (I.st.t % 2.6 < 0.9 ? 1 : 0) },
        ...[0, 1].map((k) => ({ solid: 1, add: 0, kind: 'trail', ribbon: 1, tex: 'frostlash', tile: 1.15, at: (I, h) => { const a = I.st.t * 1.35 + k * Math.PI; return [h.x + 2.65 * cs(a), h.y + 1.8 * sn(a), h.z + 0.85 + 0.6 * k + 0.3 * sn(a * 2)]; }, time: 1.3, width: [0.2, 0.66, 0.56, 0.24], color: k ? ['#ffffff', '#b8ecff', '#4aa0f0'] : ['#ffffff', IC, '#3a8ae0'], alpha: [1, 1, 0.9, 0] })),
        // word has got round
        { solid: 1, add: 0, local: 1, at: B(0.32), shape: { k: 'ring', r: 2.5, r0: 2.1, fy: 0.74 }, rate: 0.9, prewarm: 7, life: [5, 7], speed: [0, 0.02], orbit: 0.3, tex: 'icescorpling', fps: 9, size: [0.08, 0.36, 0.36, 0.08], sj: [0.75, 1.2], alpha: [0, 1, 1, 0], pick: ['#8ad4ff', '#b8e8ff'] },
        { side: -1, solid: 1, add: 0, local: 1, at: B(0.15), shape: { k: 'ring', r: 2.6, r0: 1, fy: 0.75 }, rate: 7, prewarm: 4, life: [2, 3], speed: [0.2, 0.5], dir: 'tan', tex: 'numbbreath', fps: 3, size: [0.4, 0.8, 0.9], alpha: [0, 0.6, 0], pick: ['#ffffff', '#d0ecff'] },
        air('bitemote', CC, { rate: 17, twinkle: 3 }),
        ...wake('frostlash', ['#ffffff', IC, '#3a8ae0'], ['#ffffff', '#b8ecff', '#4aa0f0'], { solid: 1, add: 0, tile: 1.5 }),
      ],
    });
  }

  // =====================================================================
  // CINDER — hot coals in a lazy circle. Two iron cages, two chains, and a very relaxed attitude to
  // where they are at any given moment. They go round. So far they have always gone round.
  // =====================================================================
  {
    const OR = '#ff6a2a', AM = '#ffc06a', DK = '#7a1e0a', R0 = 1.42;
    const IR = ramp([22, 18, 24], [104, 92, 100], [230, 200, 190], 0.45, 0.4), CO = [ramp([150, 30, 8], [255, 120, 40], [255, 236, 160], 0.6, 0.5), ramp([200, 60, 10], [255, 176, 70], [255, 250, 210], 0.6, 0.5), ramp([40, 20, 20], [110, 50, 40], [255, 150, 80], 0.6)];
    function build(I, h) {
      const st = I.st, L = [], t = st.t, k = st.k, s = st.as || 1; st.cg = [];
      for (const q of [-1, 1]) { const H = K.hand(h, q), sg = q * s, a = t * 2.7 + (sg > 0 ? 0 : 1.9), d = [sg * cs(a), 0.2 * sn(a * 0.5), sn(a)], c = add(H, d, R0 * k), sp = t * 1.4 * sg; st.cg.push({ c, d, sg, H, q });
        // links
        const n = 9, G = []; for (let i = 0; i < n; i++) { const p = add(H, d, ((i + 0.3) / n) * (R0 - 0.45) * k), e = add(H, d, ((i + 0.85) / n) * (R0 - 0.45) * k); limb(G, [p, e], i & 1 ? [0.09 * k, 0.09 * k] : [0.05 * k, 0.05 * k], 5, IR); } limb(G, [add(H, d, -0.15 * k), add(H, d, 0.18 * k)], [0.13 * k, 0.13 * k], 6, IR, { cap: 1 });
        // the coals, then the cage round them
        for (let i = 0; i < 6; i++) { const e = i * 2.4 + sp, z = (i - 2.5) * 0.13, o = add(c, [cs(e) * 0.17 * k, sn(e) * 0.17 * k, z * k]), v = 0.16 * k; slab(L, o, [cs(e) * v, sn(e) * v, 0.05], [-sn(e) * v, cs(e) * v, 0.04], [0, -0.04, v * 0.85], CO[i % 3]); }
        const u = d, w = nrm([-u[2], 0.3, u[0]]), v = nrm([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]), r = 0.48 * k; for (let i = 0; i < 4; i++) { const e = (i / 4) * Math.PI + sp, m = add(w.map((x) => x * cs(e)), v, sn(e)); for (const z of [-1, 1]) { const P = Array.from({ length: 6 }, (_, j) => { const f = (j / 5) * Math.PI; return add(add(c, u, cs(f) * r * 1.12), m, sn(f) * r * z); }); limb(G, P, P.map(() => 0.045 * k), 4, IR); } } { const P = Array.from({ length: 11 }, (_, j) => add(add(c, w, cs((j / 10) * TAU) * r), v, sn((j / 10) * TAU) * r)); limb(G, P, P.map(() => 0.055 * k), 4, IR); }
        G.forEach((g) => L.push({ d: g.d, y: g.y, F: g.F })); }
      L.sort((a, b) => a.d - b.d); st.L = L;
      for (const g of st.cg) { const T = st.tr[g.sg > 0 ? 1 : 0], z = T[T.length - 1]; if (z && Math.hypot(z.p[0] - g.c[0], z.p[1] - g.c[1]) > 5) T.length = 0; if (!z || t - z.t > 0.03) T.push({ p: g.c.slice(), t }); while (T.length && t - T[0].t > 1.75) T.shift(); g.f = g.H[1] >= h.y - 0.05; }
    }
    // the shape the fire leaves on the air
    const flame = (ctx, I, W) => { const st = I.st, t = st.t; for (const g of st.cg || []) { const T = st.tr[g.sg > 0 ? 1 : 0]; if (T.length < 4) continue; const Q = T.map((e) => PJ(e.p)); Q.push(PJ(g.c)); const n = Q.length - 1, nm = Q.map((_, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }); for (const [w, c, al] of W) { const e = (i, s) => { const u = i / n, k = i * 0.62 - t * 19, wd = w * st.k * Math.pow(u, 0.62) * (0.74 + 0.2 * sn(k * 0.55 + s * 2) + 0.16 * sn(k * 1.3 + s)) * (s * g.sg > 0 ? 1.25 : 0.7); return [Q[i][0] + nm[i][0] * wd * s, Q[i][1] + nm[i][1] * wd * s]; }, P = []; for (let i = 0; i <= n; i++) P.push(e(i, 1)); for (let i = n; i >= 0; i--) P.push(e(i, -1)); ctx.fillStyle = A.rgb(c, al); ctx.beginPath(); P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if (!i) ctx.moveTo(p[0], p[1]); else ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }); ctx.fill(); } } };
    V.def('coalring', (g, c, v, N) => { const m = N / 2, r = K.rng(8); rad(g, m, m, m, [[0, 'rgba(90,20,6,0)'], [0.58, 'rgba(110,26,8,0)'], [0.78, 'rgba(120,30,10,0.62)'], [1, 'rgba(110,26,8,0)']]); for (let k = 0; k < 150; k++) { const a = r() * TAU, q = m * (0.78 + (r() - 0.5) * 0.26), x = m + cs(a) * q, y = m + sn(a) * q, s = N * (0.008 + 0.014 * r()), hot = r(); g.fillStyle = hot > 0.55 ? V.rgba(V.hot(c, hot > 0.85 ? 0.8 : 0.35), 1) : hot > 0.3 ? '#a8381a' : '#3a2420'; g.beginPath(); for (let j = 0; j < 5; j++) g.lineTo(x + cs(j * 1.26 + a) * s * (0.7 + 0.5 * r()), y + sn(j * 1.26 + a) * s); g.fill(); } }, { size: 256 });
    silk('poiflame', 4, 0.9, (g, w, N, c, i) => { for (const [l, q, al, f] of [[0.42, 0, 0.55, 1], [0.27, 0.12, 0.85, 1.7], [0.12, 0.5, 1, 2.3]]) { g.fillStyle = V.rgba(V.hot(c, q), al); g.beginPath(); for (let j = -2; j <= 12; j++) { const u = (i + j / 10) / 4; g.lineTo((j / 10 - 0.5) * w, -N * l * (0.62 + 0.38 * sn(u * TAU * 2 * Math.round(f) + l * 9))); } for (let j = 12; j >= -2; j--) { const u = (i + j / 10) / 4; g.lineTo((j / 10 - 0.5) * w, N * l * (0.62 + 0.38 * sn(u * TAU * 2 * Math.round(f) + l * 17 + 2))); } g.fill(); } }, 84);
    V.flip('lazyflame', 8, 76, (u, v, t, o, i) => { const y = 1 - v, x = (u - 0.5) * 2, n = K.surf.fbm(x * 1.8 + 9, y * 1.9 - i * 0.42, 11, 3) - 0.5, w = 0.5 * Math.pow(Math.max(0, 1 - y), 0.65) * cl(y * 7 + 0.4), d = 1 - Math.abs(x + n * 1.1 * y) / (w + 0.001) + n * 1.4; o[1] = cl(d * 1.6) * cl((1 - y) * 4); o[0] = 0.3 + 0.6 * cl(d) * (1 - y * 0.8); });
    V.def('hotcoal', (g, c, v, N) => { const r = K.rng(14 + v * 5), m = N / 2, P = Array.from({ length: 7 }, (_, k) => { const a = (k / 7) * TAU, q = m * (0.6 + 0.34 * r()); return [m + cs(a) * q, m + sn(a) * q]; }); g.fillStyle = '#3a1a16'; g.beginPath(); P.forEach((p) => g.lineTo(p[0], p[1])); g.fill(); g.save(); g.clip(); g.strokeStyle = V.rgba(c, 1); g.lineCap = 'round'; for (let k = 0; k < 5; k++) { g.lineWidth = N * (0.05 + 0.07 * r()); g.beginPath(); g.moveTo(N * r(), N * r()); g.lineTo(N * r(), N * r()); g.stroke(); } g.fillStyle = V.rgba(V.hot(c, 0.7), 0.9); g.beginPath(); g.arc(N * 0.42, N * 0.4, N * 0.13, 0, TAU); g.fill(); g.restore(); }, { vars: 3, size: 34 });
    V.def('swingspark', (g, c, v, N) => { const m = N / 2; rad(g, m, m, m, [[0, '#fffbe8'], [0.2, V.rgba(V.hot(c, 0.6), 1)], [0.5, V.rgba(c, 0.35)], [1, V.rgba(c, 0)]]); }, { size: 26 });
    lump('coalsmoke', { seed: 211, s: 1.6, rag: 1.4, hard: 1.4, al: 0.6, base: 0.5, con: 0.9 });
    mote('coalmote', 0.16, 0.42, 30);
    const cage = (i) => (I, h) => (I.st.cg && I.st.cg[i] ? I.st.cg[i].c : B(3)(I, h)), any = (I, h) => { const p = cage((Math.random() * 2) | 0)(I, h); return [p[0] + A.rnd(-0.3, 0.3), p[1] + A.rnd(-0.2, 0.2), p[2] + A.rnd(-0.3, 0.3)]; }, tn = (I) => { const g = I.st.cg && I.st.cg[(Math.random() * 2) | 0]; return g ? [-g.sg * g.d[2], 0.2, g.sg * g.d[0]] : [0, 0, 1]; }, CC = ['#fff0c8', AM, OR];
    sig('cinder', {
      plateZ: 8.3, build, shade: ['50,16,6', 2.9],
      start(st) { st.cg = null; st.tr = [[], []]; },
      pose(I, h) { const st = I.st, t = st.t, d = K.dirs(h); if (Math.abs(d.fy) > 0.3) st.as = d.fy > 0 ? 1 : -1; const s = st.as || 1, f = (sg) => { const a = t * 2.7 + (sg > 0 ? 0 : 1.9) - 0.5; return aim(d.fx, d.fy, [sg * (0.62 + 0.14 * cs(a)), 0.32, 0.42 + 0.22 * sn(a)]); }, r = f(s), l = f(-s); return { armR: r[0], armRside: r[1], armL: l[0], armLside: l[1], roll: 0.05 * sn(t * 2.7), headYaw: st.mv > 0.5 ? 0 : 0.35 * sn(t * 2.7 * 0.5) }; },
      tint: () => ({ c: [255, 224, 196], k: 0.24, e: 0.05, ol: 1.4 }), light: () => ({ r: 7, c: '#ffa060', f: 0.4, g: 0.3 }),
      under(ctx, I, h) { floor(ctx, h, V.tex('coalring', OR), 2.9 * I.st.k, 0.95 * I.st.up); },
      vfx: () => [
        { kind: 'draw', solid: 1, draw: (ctx, I, h, p) => { const f = p === 'solidFront', C0 = I.st.cg; if (!C0) return; I.st.cg = C0.filter((g) => g.f === f); flame(ctx, I, [[0.6, '#c8300e', 0.6], [0.44, '#ff6a1e', 0.9], [0.23, '#ffb040', 0.95], [0.09, '#fff0c0', 1]]); I.st.cg = C0; } },
        solids(),
        shine((ctx, I) => { flame(ctx, I, [[0.7, OR, 0.22], [0.36, '#ff8020', 0.4], [0.12, '#ffe0a0', 0.6]]); for (const { c } of I.st.cg || []) { const p = PJ(c); K.glow(ctx, OR, p[0], p[1], 1.25, 0.65); K.glow(ctx, '#ffd080', p[0], p[1], 0.5, 0.55); } }),
        halo(B(3), 4, '#c84a1a', 0.26), halo(B(0.4), 3.2, OR, 0.26),
        ...[0, 1].flatMap((i) => [
{ side: 1, solid: 1, add: 0, at: cage(i), rate: 11, life: [0.35, 0.6], speed: [0.2, 0.6], dir: 'up', tex: 'lazyflame', size: [0.4, 0.5, 0.3], sj: [0.75, 1.25], alpha: [0.2, 0.9, 0], pick: [OR, '#ff9a3a', '#ffb850'] },
        ]),
        { at: any, rate: 34, life: [0.6, 1.3], speed: [1.6, 3.6], dir: tn, spread: 0.35, drag: 0.9, acc: [0, 0, -2.4], tex: 'swingspark', stretch: 0.04, maxLen: 0.4, size: [0.13, 0.04], sj: [0.6, 1.5], alpha: [1, 0.9, 0], pick: CC },
        { solid: 1, add: 0, at: any, rate: 4, life: [1, 1.4], speed: [0.8, 1.8], dir: tn, spread: 0.3, acc: [0, 0, -5], tex: 'hotcoal', size: [0.1, 0.13, 0.1], sj: [0.6, 1.3], alpha: [1, 1, 0], pick: [OR, '#ff9a3a'], rot: [0, TAU], spin: [-5, 5] },
        { side: -1, solid: 1, add: 0, at: any, rate: 5, prewarm: 2, life: [1.3, 2], speed: [0.4, 0.9], dir: 'up', spread: 0.4, tex: 'coalsmoke', fps: 4, size: [0.2, 0.55, 0.7], alpha: [0, 0.4, 0], pick: ['#c8b0a8', '#a89490'] },
        { local: 1, at: B(0.1), shape: { k: 'ring', r: 2.5, r0: 2, fy: 0.75 }, rate: 13, prewarm: 3, life: [1.4, 2.4], speed: [0.4, 1.1], dir: 'up', spread: 0.3, orbit: 0.35, tex: 'swingspark', size: [0.05, 0.13, 0.03], sj: [0.6, 1.5], alpha: [0, 1, 0], pick: CC, twinkle: 5 },
        { solid: 1, add: 0, local: 1, at: B(0.25), shape: { k: 'ring', r: 2.35, r0: 2.1, fy: 0.76 }, rate: 6, prewarm: 1, life: [0.6, 0.9], speed: [0.1, 0.3], dir: 'up', tex: 'lazyflame', size: [0.12, 0.26, 0.12], sj: [0.6, 1.4], alpha: [0, 1, 0], pick: [OR, '#ffb050'] },
        air('coalmote', CC, { rate: 12 }),
        ...wake('poiflame', ['#ffb04a', '#ff7a2a', '#c8341a'], ['#ffa040', OR, DK], { tile: 2.4 }),
      ],
    });
  }

  // =====================================================================
  // BLOOM — petals that fall but never land. Somebody sent you flowers. All of them, by the look of it.
  // There was a card but it is in there somewhere, and so was the delivery person.
  // =====================================================================
  {
    const PK = '#ff8fb8', PA = '#ffe0ec', HP = '#ff5a8f';
    const PT = [[ramp([176, 44, 98], [255, 128, 174], [255, 232, 242], 0.3, 0.15), ramp([206, 70, 122], [255, 164, 198], [255, 240, 246], 0.3, 0.15)], [ramp([190, 130, 150], [255, 236, 242], [255, 255, 255], 0.3, 0.15), ramp([214, 150, 166], [255, 248, 250], [255, 255, 255], 0.3, 0.15)], [ramp([150, 16, 62], [246, 70, 122], [255, 200, 216], 0.3, 0.15), ramp([176, 30, 78], [255, 104, 146], [255, 214, 226], 0.3, 0.15)], [ramp([190, 100, 60], [255, 190, 140], [255, 240, 220], 0.3, 0.15), ramp([206, 126, 80], [255, 212, 168], [255, 246, 230], 0.3, 0.15)]], YE = ramp([170, 110, 30], [255, 216, 96], [255, 250, 210], 0.3), LF = ramp([30, 84, 50], [104, 186, 96], [214, 255, 180], 0.3), PP = [ramp([170, 120, 140], [255, 238, 244], [255, 255, 255], 0.2), ramp([150, 90, 116], [248, 204, 220], [255, 240, 246], 0.2)], RB = ramp([130, 14, 50], [240, 60, 106], [255, 190, 206], 0.35, 0.3);
    // one head: three rounds of petals, tighter as they go in
    const head1 = (L, c, N1, r, col, sp) => { const X = nrm(Math.abs(N1[2]) > 0.95 ? [1, 0, 0] : [N1[1], -N1[0], 0]), Y = nrm([X[1] * N1[2] - X[2] * N1[1], X[2] * N1[0] - X[0] * N1[2], X[0] * N1[1] - X[1] * N1[0]]), P = (a, q, z) => add(add(add(c, X, cs(a) * q * r), Y, sn(a) * q * r), N1, z * r), bk = add(c, N1, -1.5), F = []; for (const [n, q0, q1, z0, z1, o, m] of [[6, 0.3, 1.04, -0.1, 0.16, 0, 0], [5, 0.22, 0.74, 0.06, 0.4, 0.5, 1], [4, 0.1, 0.44, 0.2, 0.54, 0.2, 0]]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + o + sp, w = 0.62 * (6 / n) * 0.92; face(F, [P(a - w * 0.5, q0, z0), P(a - w * 0.86, (q0 + q1) * 0.56, z1 * 0.72), P(a - w * 0.36, q1, z1), P(a, q1 * 0.94, z1 + 0.05), P(a, q0, z0)], bk, PT[col][m]); face(F, [P(a + w * 0.5, q0, z0), P(a + w * 0.86, (q0 + q1) * 0.56, z1 * 0.72), P(a + w * 0.36, q1, z1), P(a, q1 * 0.94, z1 + 0.05), P(a, q0, z0)], bk, PT[col][1 - m]); } face(F, Array.from({ length: 6 }, (_, i) => P(i * 1.047, 0.16, 0.5)), bk, YE); L.push({ d: dep(c) + 0.3, y: c[1], F }); };
    const DM = []; { const n = 17; for (let i = 0; i < n; i++) { const u = 1 - (i / (n - 1)) * 0.93, r = Math.sqrt(1 - u * u), a = i * 2.4; DM.push([r * cs(a), r * sn(a), u, [0, 1, 2, 0, 3, 1, 0, 2, 1, 0, 3, 2, 1, 0, 2, 1, 0][i], 0.5 + 0.12 * A.hash(i * 7)]); } }
    function build(I, h, dt) {
      const st = I.st, L = [], t = st.t, k = st.k, bz = 0.03 * sn(t * 1.6), o = part(h, 'torso', [0.12, 0.84, -1.3]), up = part(h, 'torso', [1.42 + bz, 1.35, 1.2]), Z = nrm(sub(up, o)), X = nrm([Z[1] || 0.001, -Z[0], 0.001]), Y = nrm([Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]]), at = (a, r, z) => add(add(add(o, X, cs(a) * r * k), Y, sn(a) * r * k), Z, z * k), c = add(o, Z, 2.5 * k), R = 1.42 * k; st.c = c; st.ax = Z;
      // paper, pleated
      const n = 16, ring = (z, r, w) => Array.from({ length: n }, (_, i) => at((i / n) * TAU, r * (1 + (i & 1 ? w : -w)), z)), A0 = ring(-0.62, 0.42, 0.12), A1 = ring(0.02, 0.2, 0.05), A2 = ring(1.4, 1.12, 0.05), A3 = ring(2.15, 1.62, 0.09); [[A0, A1, 0], [A1, A2, 1], [A2, A3, 2]].forEach(([p, q, w]) => { for (let i = 0; i < n; i++) { const F = [], j = (i + 1) % n, m = lerp3(p[i], q[j], 0.5); face(F, [p[i], p[j], q[j], q[i]], at(0, 0, w ? 1 : -0.3), PP[i & 1]); if (F.length) L.push({ d: dep(m) + 0.55, y: c[1], F }); } });
      { const G = []; limb(G, [at(0, 0, -0.1), at(0, 0, 0.16)], [0.29 * k, 0.29 * k], 10, RB); const d = K.dirs(h), f = [d.fx, d.fy, 0], b = add(at(0, 0, 0.04), f, 0.3 * k); for (const s of [-1, 1]) { limb(G, curve([b, add(add(b, X, s * 0.5 * k), Z, 0.3 * k), add(add(b, X, s * 0.62 * k), Z, 0.02 * k), b], 4), Array(13).fill(0.09 * k), 5, RB); limb(G, curve([b, add(add(b, X, s * 0.2 * k), Z, -0.45 * k), add(add(b, X, s * (0.42 + 0.06 * sn(t * 2)) * k), Z, -0.95 * k)], 4), Array(9).fill(0.075 * k), 5, RB); } G.forEach((g) => L.push({ d: g.d + 0.7, y: c[1], F: g.F })); }
      for (const [x, y, u, col, r] of DM) { const N1 = nrm(add(add(X.map((v) => v * x), Y, y), Z, u)); head1(L, add(add(c, N1, R * 0.86), Z, -0.12 * k), N1, r * k * 1.06, col, x * 5); }
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, N1 = nrm(add(add(X.map((v) => v * cs(a)), Y, sn(a)), Z, 0.12)), b = add(c, N1, R * 0.86), F = [], w = nrm([N1[1] * Z[2] - N1[2] * Z[1], N1[2] * Z[0] - N1[0] * Z[2], N1[0] * Z[1] - N1[1] * Z[0]]), e = add(add(b, N1, 0.62 * k), Z, 0.05 * sn(t * 2 + i)), m = add(b, N1, 0.26 * k); face(F, [b, add(m, w, 0.2 * k), e, add(m, w, -0.2 * k)], c, LF); L.push({ d: dep(m) - 0.2, y: c[1], F }); }
      L.sort((a, b) => a.d - b.d); st.L = L;
    }
    V.def('hoverpetal', (g, c, v, N) => { const m = N / 2; g.fillStyle = V.rgba(A.mix(c, [170, 30, 90], 0.35), 1); g.beginPath(); g.moveTo(m, N * 0.94); g.bezierCurveTo(-N * 0.12, N * 0.6, N * 0.1, N * 0.02, N * 0.4, N * 0.1); g.lineTo(m, N * 0.2); g.lineTo(N * 0.62, N * 0.08); g.bezierCurveTo(N * 0.94, N * 0.06, N * 1.1, N * 0.6, m, N * 0.94); g.fill(); g.fillStyle = V.rgba(V.hot(c, v ? 0.35 : 0.15), 1); g.beginPath(); g.moveTo(m, N * 0.84); g.bezierCurveTo(N * 0.02, N * 0.56, N * 0.18, N * 0.12, N * 0.42, N * 0.19); g.lineTo(m, N * 0.28); g.bezierCurveTo(N * 0.66, N * 0.4, N * 0.62, N * 0.7, m, N * 0.84); g.fill(); }, { vars: 2, size: 36 });
    silk('bloomstream', 3, 0.4, (g, w, N, c, i) => { for (let k = 0; k < 4; k++) { const x = (k / 4 - 0.38) * w, y = N * 0.5 * (A.hash(i * 7 + k * 3) - 0.5), s = N * (0.09 + 0.05 * A.hash(i + k * 11)), a = A.hash(i * 3 + k) * 3; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = V.rgba(V.hot(c, 0.2 + 0.55 * A.hash(k + i * 5)), 1); g.beginPath(); g.moveTo(0, s); g.bezierCurveTo(-s * 1.3, s * 0.2, -s * 0.8, -s * 1.1, 0, -s * 0.6); g.bezierCurveTo(s * 0.8, -s * 1.1, s * 1.3, s * 0.2, 0, s); g.fill(); g.restore(); } g.strokeStyle = V.rgba(V.hot(c, 0.6), 0.7); g.lineWidth = N * 0.03; g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.stroke(); }, 80);
    V.def('peonyplate', (g, c, v, N) => { const m = N / 2; for (const [n, R, o, al, k] of [[11, 0.96, 0, 0.5, 0.05], [9, 0.78, 0.3, 0.55, 0.25], [7, 0.58, 0.1, 0.6, 0.45], [5, 0.36, 0.5, 0.65, 0.7]]) for (let i = 0; i < n; i++) { g.save(); g.translate(m, m); g.rotate((i / n) * TAU + o); const w = m * R * Math.sin(Math.PI / n) * 1.35, q = g.createLinearGradient(0, 0, m * R, 0); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.6, V.rgba(V.hot(c, k), al * 0.8)); q.addColorStop(1, V.rgba(V.hot(c, k + 0.25), al)); g.fillStyle = q; g.strokeStyle = V.rgba(V.hot(c, 0.75), 0.75); g.lineWidth = N * 0.005; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(m * R * 0.4, -w * 1.1, m * R * 0.95, -w * 1.1, m * R, -w * 0.2); g.lineTo(m * R * 0.95, 0); g.lineTo(m * R, w * 0.2); g.bezierCurveTo(m * R * 0.95, w * 1.1, m * R * 0.4, w * 1.1, 0, 0); g.fill(); g.stroke(); g.restore(); } }, { size: 256 });
    V.def('swishmark', (g, c, v, N) => { g.lineCap = 'round'; const q = g.createLinearGradient(0, 0, N, 0); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.5, V.rgba(V.hot(c, 0.6), 1)); q.addColorStop(1, V.rgba(c, 0)); g.strokeStyle = q; for (const [d, w] of [[0.3, 0.06], [0.48, 0.035]]) { g.lineWidth = N * w; g.beginPath(); g.moveTo(N * 0.06, N * d); g.quadraticCurveTo(N * 0.5, N * (d + 0.55), N * 0.94, N * d); g.stroke(); } }, { size: 64 });
    V.def('notecard', (g, c, v, N) => { g.fillStyle = '#d8a8b8'; g.fillRect(N * 0.08, N * 0.2, N * 0.86, N * 0.64); g.fillStyle = '#fffaf4'; g.fillRect(N * 0.06, N * 0.16, N * 0.86, N * 0.64); g.fillStyle = V.rgba(c, 1); const x = N * 0.49, y = N * 0.5, s = N * 0.15; g.beginPath(); g.moveTo(x, y + s); g.bezierCurveTo(x - s * 1.8, y - s * 0.2, x - s * 0.9, y - s * 1.4, x, y - s * 0.4); g.bezierCurveTo(x + s * 0.9, y - s * 1.4, x + s * 1.8, y - s * 0.2, x, y + s); g.fill(); }, { size: 44 });
    lump('blushmist', { seed: 221, s: 1.5, rag: 0.9, hard: 1.3, al: 0.55, base: 0.66, con: 0.6 });
    mote('perfumemote', 0.15, 0.46, 32);
    const top = (I, h) => { const c = I.st.c || B(4)(I, h), a = Math.random() * TAU, r = Math.random(); return [c[0] + cs(a) * r, c[1] + sn(a) * r * 0.8, c[2] + 0.6 + Math.random() * 0.4]; }, CC = ['#ffffff', PA, PK], PC = [PK, '#ffc0d8', HP, '#fff0f6'];
    sig('bloom', {
      plateZ: 8.2, build, shade: ['110,20,60', 2.8],
      start(st) { st.c = st.ax = null; },
      tint: () => ({ c: [255, 232, 240], k: 0.24, e: 0.05, ol: 1.4 }), light: () => ({ r: 6.8, c: '#ffb8d0', f: 0.34, g: 0.28 }),
      under(ctx, I, h) { floor(ctx, h, V.tex('peonyplate', PK), 2.6 * I.st.k, 0.72 * I.st.up, I.st.t * 0.08); },
      vfx: () => [
        solids(),
        shine((ctx, I) => { const p = I.st.c && PJ(I.st.c); if (p) K.glow(ctx, '#ff7aa8', p[0], p[1] - 0.3, 1.9, 0.32); }),
        halo((I, h) => I.st.c || B(4)(I, h), 3, HP, 0.34), halo(B(0.8), 3.2, PK, 0.26),
        // nearly. nearly. no
        { solid: 1, add: 0, local: 1, at: B(5.4), shape: { k: 'ring', r: 2.3, r0: 0.9, fy: 0.75 }, rate: 19, prewarm: 6, life: [4.2, 5.2], speed: [2.7, 3.1], dir: 'down', spread: 0.06, acc: [0, 0, 1.28], orbit: 0.75, tex: 'hoverpetal', size: [0.05, 0.21, 0.21, 0.21, 0.05], sj: [0.65, 1.45], alpha: [0, 1, 1, 1, 0], pick: PC, rot: [0, TAU], spin: [-2.2, 2.2] },
        { solid: 1, add: 0, at: top, rate: 7, prewarm: 3, life: [2.4, 3.2], speed: [0.8, 1.6], dir: 'up', spread: 1, drag: 0.8, acc: [0, 0, -0.7], tex: 'hoverpetal', size: [0.06, 0.16, 0.13], sj: [0.7, 1.4], alpha: [0, 1, 1, 0], pick: PC, rot: [0, TAU], spin: [-3, 3] },
        // where they change their minds
        { local: 1, at: B(0.42), shape: { k: 'ring', r: 2.3, r0: 0.9, fy: 0.75 }, rate: 8, prewarm: 1, life: [0.6, 0.9], tex: 'swishmark', size: [0.12, 0.34, 0.3], sj: [0.7, 1.3], alpha: [0, 0.95, 0], pick: CC, rot: [-0.3, 0.3] },
        ...[0, 1].map((k) => ({ solid: 1, add: 0, kind: 'trail', ribbon: 1, tex: 'bloomstream', tile: 1.5, at: (I, h) => { const a = I.st.t * 1.2 + k * Math.PI; return [h.x + 2.55 * cs(a), h.y + 1.8 * sn(a), h.z + 0.75 + 1.9 * Math.pow(Math.abs(sn(a * 0.75 + k)), 1.4)]; }, time: 1.6, width: [0.2, 0.72, 0.66, 0.3], color: k ? ['#fff0f6', '#ffb0cc', '#f06a98'] : ['#ffffff', PK, HP], alpha: [1, 1, 0.95, 0] })),
        { solid: 1, add: 0, local: 1, at: B(2), shape: { k: 'ring', r: 2.4, r0: 2, fy: 0.8 }, rate: 0.5, prewarm: 6, life: [4, 5], speed: [0.3, 0.6], dir: 'up', orbit: 0.6, tex: 'notecard', size: [0.08, 0.24, 0.22, 0.08], alpha: [0, 1, 1, 0], pick: [HP], rot: [-0.5, 0.5], spin: [-0.8, 0.8] },
        { side: -1, local: 1, at: B(0.4), shape: { k: 'ring', r: 2.5, r0: 1, fy: 0.75 }, rate: 6, prewarm: 4, life: [2, 3], speed: [0.2, 0.4], dir: 'up', tex: 'blushmist', fps: 3, size: [0.45, 0.9, 1], alpha: [0, 0.42, 0], pick: [PK, '#ffb0c0'] },
        { side: -1, at: top, rate: 9, prewarm: 2, life: [0.9, 1.7], speed: [0.2, 0.7], dir: 'up', spread: 0.6, tex: 'perfumemote', size: [0.05, 0.2, 0.04], sj: [0.6, 1.4], alpha: [0, 1, 0], pick: CC, twinkle: 2 },
        air('perfumemote', CC, { rate: 14, twinkle: 2 }),
        ...wake('bloomstream', ['#ffffff', PK, HP], ['#fff0f6', '#ffb0cc', '#f06a98'], { solid: 1, add: 0, tile: 2 }),
      ],
    });
  }

  // =====================================================================
  // STATIC — your hair stands up when you wear it. The set weighs more than you do, gets no channels,
  // and has been showing the same snow since it was put out on the pavement. You have the best seat for it.
  // =====================================================================
  {
    const SB = '#9fd8ff', BL = '#5a8aff';
    const WD = [ramp([70, 38, 26], [170, 106, 66], [255, 214, 170], 0.25), ramp([60, 32, 22], [146, 88, 54], [240, 196, 150], 0.25)], CR = ramp([60, 60, 74], [196, 200, 214], [255, 255, 255], 0.5, 0.5), BK = ramp([16, 16, 24], [66, 68, 84], [180, 190, 214], 0.4, 0.2), CM = ramp([130, 116, 96], [246, 236, 212], [255, 255, 246], 0.25), KN = ramp([90, 60, 26], [240, 190, 96], [255, 246, 210], 0.4, 0.4), X1 = 2.02, YF = 0.6, Z0 = 0.36, Z1 = 2.62, YB = -1.3, SC = [-0.44, YF + 0.03, 1.49], SW = 1.32, SH = 0.9;
    const set = once((L) => {
      const b = (x0, x1, y0, y1, z0, z1, c, d) => { brick(L, x0, x1, y0, y1, z0, z1, c, d); L[L.length - 1].y = -9; };
      for (const [x, y] of [[-1.5, -0.9], [1.5, -0.9], [-1.5, 0.35], [1.5, 0.35]]) { const G = []; limb(G, [[x * 1.12, y * 1.1, 0], [x, y, Z0 + 0.05]], [0.07, 0.15], 6, WD[1]); G.forEach((g) => L.push({ d: y, y: -9, F: g.F })); }
      b(-X1, X1, YB, YF, Z0, Z1, WD[0], 2); b(-X1 - 0.07, X1 + 0.07, YB - 0.05, YF + 0.06, Z1 - 0.14, Z1, WD[1], 3); b(-X1 - 0.07, X1 + 0.07, YB - 0.05, YF + 0.06, Z0, Z0 + 0.14, WD[1], 3);
      const pane = (x0, x1, z0, z1, y, c, d, r = 0) => { const F = [], P = r ? [[x0 + r, z0], [x1 - r, z0], [x1, z0 + r], [x1, z1 - r], [x1 - r, z1], [x0 + r, z1], [x0, z1 - r], [x0, z0 + r]] : [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; face(F, P.map(([x, z]) => [x, y, z]), [0, -5, 1.5], c); L.push({ d, y: -9, F }); };
      pane(SC[0] - SW - 0.13, SC[0] + SW + 0.13, SC[2] - SH - 0.1, SC[2] + SH + 0.1, YF + 0.01, CM, 4, 0.22); pane(SC[0] - SW - 0.03, SC[0] + SW + 0.03, SC[2] - SH, SC[2] + SH, YF + 0.02, BK, 5, 0.2); pane(1.12, 1.88, 0.6, 2.38, YF + 0.01, CM, 4, 0.08);
      for (const [z, r] of [[2.06, 0.22], [1.5, 0.18]]) { const G = []; limb(G, [[1.5, YF, z], [1.5, YF + 0.2, z]], [r, r * 0.8], 10, KN, { cap: 1 }); G.forEach((g) => L.push({ d: 6, y: -9, F: g.F })); } for (let i = 0; i < 5; i++) pane(1.24, 1.76, 0.7 + i * 0.1, 0.75 + i * 0.1, YF + 0.015, BK, 6);
      { const G = []; limb(G, [[0, -1.05, Z1], [0, -1.05, Z1 + 0.3]], [0.42, 0.26], 10, BK, { cap: 1 }); G.forEach((g) => L.push({ d: 7, y: -9, F: g.F })); }
    });
    function build(I, h) {
      const st = I.st, L = [], t = st.t; st.S = set(); st.ch = t % 6.5 > 6.1 ? 1 : 0; const o = st.w(0, -1.05, Z1 + 0.26), k = st.k; st.ear = [];
      for (const s of [-1, 1]) { const j = 0.02 * sn(t * 9 + s), e = st.w(s * (2.15 + j) , -1.2, 6.05 - (s > 0 ? 0.55 : 0)), G = []; limb(G, [o, lerp3(o, e, 0.4), lerp3(o, e, 0.75), e], [0.085 * k, 0.07 * k, 0.05 * k, 0.04 * k], 5, CR); limb(G, [add(e, [0, 0, -0.1]), add(e, [0, 0, 0.12])], [0.12 * k, 0.12 * k], 7, CR, { cap: 1 }); G.forEach((g) => L.push({ d: g.d, y: h.y - 1, F: g.F })); st.ear.push(e); }
      L.sort((a, b) => a.d - b.d); st.L = L;
      // every hair, separately, has had an idea
      st.hair = Array.from({ length: 17 }, (_, i) => { const a = i * 2.4, r = Math.sqrt((i + 0.6) / 17) * 0.44, x = cs(a) * r, y = sn(a) * r, l = 0.8 + 0.5 * A.hash(i * 5 + 2) - r * 0.4, b = part(h, 'head', [x, y, 0.6]), w = 0.07 * sn(t * 7 + i * 1.7) + 0.04 * sn(t * 23 + i), P = []; for (let j = 0; j <= 5; j++) { const u = j / 5; P.push([b[0] + (x * 2.1 * u + w * u * u + 0.05 * sn(u * 9 + i + t * 5) * u) * k, b[1] + y * 0.7 * u * k, b[2] + l * u * k]); } return P; });
    }
    V.def('tvsnow', (g, c, v, N) => { const n = 46, r = K.rng(60 + v * 17), q = N / n; g.fillStyle = '#1a2036'; g.fillRect(0, 0, N, N); for (let y = 0; y < n; y++) { const b = 0.75 + 0.4 * sn(y * 0.35 + v * 1.7); for (let x = 0; x < n; ) { const l = 1 + ((r() * 3) | 0), z = r(); g.fillStyle = z > 0.62 ? `rgba(236,246,255,${0.95 * b})` : z > 0.36 ? `rgba(130,164,214,${0.9 * b})` : 'rgba(30,38,64,1)'; g.fillRect(x * q, y * q, l * q + 0.4, q + 0.4); x += l; } } const G = g.createRadialGradient(N / 2, N / 2, N * 0.2, N / 2, N / 2, N * 0.75); G.addColorStop(0, 'rgba(255,255,255,0.16)'); G.addColorStop(1, 'rgba(6,10,30,0.75)'); g.fillStyle = G; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'destination-in'; g.beginPath(); const R = N * 0.16; g.moveTo(R, 0); g.arcTo(N, 0, N, N, R); g.arcTo(N, N, 0, N, R); g.arcTo(0, N, 0, 0, R); g.arcTo(0, 0, N, 0, R); g.fill(); }, { vars: 5, size: 132 });
    V.def('testcard', (g, c, v, N) => { g.beginPath(); const R = N * 0.14; g.moveTo(R, 0); g.arcTo(N, 0, N, N, R); g.arcTo(N, N, 0, N, R); g.arcTo(0, N, 0, 0, R); g.arcTo(0, 0, N, 0, R); g.clip(); ['#e8e8e8', '#e8e060', '#60e0e0', '#60d860', '#e060d8', '#e05050', '#5060e8'].forEach((q, i) => { g.fillStyle = q; g.fillRect((i / 7) * N, 0, N / 7 + 1, N * 0.72); }); g.fillStyle = '#20243a'; g.fillRect(0, N * 0.72, N, N); g.fillStyle = '#f4f8ff'; g.fillRect(N * 0.3, N * 0.78, N * 0.4, N * 0.12); g.strokeStyle = '#ffffff'; g.lineWidth = N * 0.03; g.beginPath(); g.arc(N / 2, N / 2, N * 0.3, 0, TAU); g.stroke(); }, { size: 110 });
    V.def('snowpixel', (g, c, v, N) => { g.fillStyle = V.rgba(v ? V.hot(c, 0.7) : c, 1); g.fillRect(N * 0.12, N * 0.3, N * 0.76, N * 0.4); g.fillStyle = '#ffffff'; g.fillRect(N * 0.12, N * 0.3, N * 0.3, N * 0.4); }, { vars: 2, size: 18 });
    silk('scanribbon', 3, 0.62, (g, w, N, c, i) => { const q = N / 11; for (let y = -4; y <= 4; y++) { let x = -w / 2; let k = 0; while (x < w / 2) { const l = w * (0.08 + 0.2 * A.hash(i * 31 + y * 7 + k)), z = A.hash(i * 13 + y * 17 + k * 5); if (z > 0.34) { g.fillStyle = V.rgba(V.hot(c, z > 0.75 ? 0.95 : 0.3), 1); g.fillRect(x, y * q - q * 0.36, Math.min(l, w / 2 - x) + 0.3, q * 0.72); } x += l; k++; } } }, 76);
    V.def('clingfizz', (g, c, v, N) => { const r = K.rng(25 + v * 9), m = N / 2; g.lineCap = g.lineJoin = 'round'; for (const [w, q] of [[0.1, 0.1], [0.04, 0.95]]) { g.strokeStyle = V.rgba(V.hot(c, q), q > 0.5 ? 1 : 0.6); g.lineWidth = N * w; const z = K.rng(25 + v * 9); for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + v; g.beginPath(); g.moveTo(m, m); for (let j = 1; j <= 3; j++) g.lineTo(m + cs(a + (z() - 0.5) * 0.9) * m * 0.3 * j, m + sn(a + (z() - 0.5) * 0.9) * m * 0.3 * j); g.stroke(); } } }, { vars: 3, size: 56 });
    V.def('ghostimage', (g, c, v, N) => { const m = N / 2; rad(g, m, m, m, [[0, V.rgba(V.hot(c, 0.5), 0.75)], [0.6, V.rgba(c, 0.4)], [1, V.rgba(c, 0)]]); g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 16; k++) g.fillRect(0, (k / 16) * N, N, N * 0.022); }, { size: 180 });
    lump('valveglow', { seed: 231, s: 1.3, rag: 0.9, hard: 1.2, al: 0.5, base: 0.64, con: 0.6 });
    mote('hairmote', 0.14, 0.38, 26);
    const W0 = (I, h, x, y, z) => (I.st.w ? I.st.w(x, y, z) : [h.x + x, h.y + y, h.z + z]), scr = (I, h) => W0(I, h, SC[0] + A.rnd(-SW, SW) * 0.9, YF + 0.1, SC[2] + A.rnd(-SH, SH) * 0.9), ear = (I, h) => (I.st.ear && I.st.ear.length ? I.st.ear[(Math.random() * 2) | 0] : B(5)(I, h)), hair = (I, h) => { const H = I.st.hair; return H ? H[(Math.random() * H.length) | 0][5] : B(6)(I, h); }, CC = ['#ffffff', '#d8f0ff', SB];
    const screen = (ctx, I, h, al) => { const st = I.st, f = (st.t * 14) | 0; pic(ctx, st.ch ? V.tex('testcard', SB) : V.tex('tvsnow', SB, f % 5), W0(I, h, ...SC), W0(I, h, SC[0] + SW, SC[1], SC[2]), W0(I, h, SC[0], SC[1], SC[2] - SH), al); };
    // somebody's nan made that
    V.def('lacedoily', (g, c, v, N) => { const m = N / 2; g.fillStyle = 'rgba(250,246,236,0.95)'; g.beginPath(); for (let k = 0; k <= 120; k++) { const a = (k / 120) * TAU, r = m * (0.92 + 0.06 * Math.abs(sn(a * 9))); g.lineTo(m + cs(a) * r, m + sn(a) * r); } g.fill(); g.globalCompositeOperation = 'destination-out'; for (const [n, R, s, o] of [[18, 0.86, 0.045, 0.17], [18, 0.72, 0.05, 0], [12, 0.52, 0.06, 0.1], [8, 0.3, 0.06, 0]]) for (let k = 0; k < n; k++) { const a = (k / n) * TAU + o; g.beginPath(); g.ellipse(m + cs(a) * m * R, m + sn(a) * m * R, m * s, m * s * 1.5, a, 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(190,176,150,0.8)'; g.lineWidth = N * 0.006; for (const r of [0.62, 0.41, 0.2]) { g.beginPath(); g.arc(m, m, m * r, 0, TAU); g.stroke(); } }, { size: 190 });
    const strands = (ctx, I) => { for (const P of I.st.hair || []) wire(ctx, P.map(PJ), [[0.15, 0.35, BL], [0.07, 1, '#f4faff']]); };
    sig('static', {
      plateZ: 8.1, build, shade: ['20,30,70', 2.9],
      start(st) { st.ear = []; st.hair = null; st.ch = 0; },
      pose(I, h) { const st = I.st, t = st.t, d = K.dirs(h), o = { fwd: -0.45 * d.fy, side: -0.45 * d.fx }; return st.mv > 0.5 ? o : { ...o, headYaw: 0.25 * sn(t * 0.7), roll: 0.03 * sn(t * 1.1) + (st.ch ? 0.04 * sn(t * 40) : 0) }; },
      tint: () => ({ c: [222, 240, 255], k: 0.24, e: 0.05, ol: 1.4 }), light: (I) => ({ r: 6.8, c: '#b0d4ff', f: 0.32 + (I && I.st ? 0.06 * A.hash((I.st.t * 14) | 0) : 0), g: 0.28 }),
      under(ctx, I, h) { const p = I.st.w(SC[0], 1.75, 0); floor(ctx, { x: p[0], y: p[1], z: p[2] }, V.tex('ghostimage', SB), 1.9 * I.st.k, (0.65 + 0.25 * A.hash((I.st.t * 14) | 0)) * I.st.up); },
      vfx: () => [
        solids((ctx, I, h, f) => { if (!f) { pic(ctx, V.tex('lacedoily', SB), W0(I, h, 0, -0.3, Z1 + 0.02), W0(I, h, 1.5, -0.3, Z1 + 0.02), W0(I, h, 0, 0.75, Z1 + 0.02)); screen(ctx, I, h, 1); } else strands(ctx, I); }),
        shine((ctx, I, h) => { screen(ctx, I, h, 0.4); for (const e of I.st.ear || []) { const p = PJ(e); K.glow(ctx, SB, p[0], p[1], 0.8, 0.5 + 0.3 * A.hash((I.st.t * 9) | 0)); } }),
        halo((I, h) => W0(I, h, SC[0], 1.2, SC[2]), 2.9, BL, 0.4), halo(B(5.6), 3, '#6a9aff', 0.26),
        { kind: 'arc', side: -1, every: [0.12, 0.4], life: 0.16, n: 1, jag: 0.26, seg: 10, ends: (I) => [I.st.ear[0] || [0, 0, 0], I.st.ear[1] || [0, 0, 0]], width: [0.11, 0.06], color: ['#ffffff', '#8ab8ff'], alpha: [1, 0.85] },
        { kind: 'arc', every: [0.3, 0.8], life: 0.14, n: 1, jag: 0.2, seg: 7, ends: (I, h) => [hair(I, h), ear(I, h)], width: [0.07, 0.04], color: ['#ffffff', '#b0d4ff'], alpha: [0.95, 0.75] },
        // some of it gets out
        { solid: 1, add: 0, side: 1, at: scr, rate: 30, prewarm: 2, life: [0.9, 1.8], speed: [0.5, 1.3], dir: [0, 1, 0.15], spread: 0.5, drag: 0.5, tex: 'snowpixel', size: [0.05, 0.1, 0.04], sj: [0.6, 1.5], alpha: [1, 1, 0], pick: ['#e8f4ff', '#9fc8ff', '#6a8ad0'] },
        { solid: 1, add: 0, local: 1, at: B(0.6), shape: { k: 'cyl', r0: 1.8, r: 2.8, h: 4.6, fy: 0.75 }, rate: 20, prewarm: 4, life: [1.6, 3], speed: [0.3, 0.8], dir: 'up', orbit: 0.4, tex: 'snowpixel', size: [0.04, 0.09, 0.04], sj: [0.6, 1.6], alpha: [0, 1, 1, 0], pick: ['#ffffff', '#b8dcff', '#6a9aff'], twinkle: 8 },
        ...[0, 1].map((k) => ({ kind: 'trail', solid: 1, add: 0, ribbon: 1, tex: 'scanribbon', tile: 1.6, at: (I, h) => { const a = (k ? -1 : 1) * I.st.t * 1.15 + k * 2; return [h.x + 2.55 * cs(a), h.y + 1.75 * sn(a), h.z + 1.5 + 2.2 * k + 0.3 * sn(a * 2)]; }, time: 1.1, width: [0.35, 0.55, 0.5, 0.4], color: k ? ['#ffffff', '#a8d0ff', '#4a6ad0'] : ['#ffffff', SB, BL], alpha: [1, 0.95, 0.8, 0] })),
        { at: ear, rate: 7, life: [0.15, 0.35], tex: 'clingfizz', size: [0.2, 0.42, 0.3], sj: [0.6, 1.4], alpha: [1, 1, 0], pick: [SB, '#ffffff'], rot: [0, TAU] },
        { at: B(2.6), shape: { k: 'body' }, rate: 9, life: [0.12, 0.3], tex: 'clingfizz', size: [0.12, 0.28, 0.2], sj: [0.6, 1.4], alpha: [1, 1, 0], pick: [SB, '#ffffff'], rot: [0, TAU] },
        { side: -1, local: 1, at: B(0.3), shape: { k: 'ring', r: 2.6, r0: 1.2, fy: 0.75 }, rate: 5, prewarm: 4, life: [2, 3], speed: [0.1, 0.4], dir: 'up', tex: 'valveglow', fps: 3, size: [0.5, 1, 1.1], alpha: [0, 0.4, 0], pick: [BL, '#7aa8ff'] },
        { at: hair, rate: 14, life: [0.3, 0.7], speed: [0.2, 0.8], dir: 'up', spread: 0.8, tex: 'hairmote', size: [0.04, 0.16, 0.03], sj: [0.6, 1.4], alpha: [0, 1, 0], pick: CC },
        air('hairmote', CC, { rate: 12, twinkle: 5 }),
        ...wake('scanribbon', ['#ffffff', SB, BL], ['#ffffff', '#a8d0ff', '#4a6ad0'], { solid: 1, add: 0, tile: 1.8 }),
      ],
    });
  }
})();
