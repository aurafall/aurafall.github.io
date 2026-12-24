'use strict';
/* Aurafall — hand-built signatures, ranks 26 to 30: Winter's Crown, Midnight Sovereign,
   Borealis, Thunderhead, Celestine. Each has one solid thing of its own and a shape of its own,
   and everything else about it is moving light. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const sn = Math.sin, cs = Math.cos;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const PJ = (p) => [p[0], BY(p[1], p[2])];
  const dep = (p) => p[1] * C + p[2] * S;
  const CAMV = [0, C, S], LT = nrm([-0.4, 0.45, 0.8]), WHITE = [255, 255, 255];
  const bz = (h) => (h.bz === undefined ? h.z : h.bz);

  // a point in a body part's own space (x right, y forward, z up, from the part's middle) → world
  const Z0 = { head: 4.63, torso: 3 };
  function part(h, name, v) {
    const p = K.joint(h, name, v);
    if (p) return p;
    const d = K.dirs(h);
    return [h.x + d.rx * v[0] + d.fx * v[1], h.y + d.ry * v[0] + d.fy * v[1], bz(h) + Z0[name] + v[2]];
  }

  // ---- solid pieces: flat faces, lit, and their shape as one outline to stop the light behind them ----
  // one face from its corners; mid is a point inside the piece, to tell out from in
  function face(F, P, mid, col) {
    let n = cross(sub(P[1], P[0]), sub(P[2], P[0])), mx = 0, my = 0, mz = 0;
    for (const p of P) { mx += p[0]; my += p[1]; mz += p[2]; }
    const k = 1 / P.length;
    if (n[0] * (mx * k - mid[0]) + n[1] * (my * k - mid[1]) + n[2] * (mz * k - mid[2]) < 0) n = [-n[0], -n[1], -n[2]];
    n = nrm(n); const fc = dot(n, CAMV); if (fc <= 0.01) return;
    const q = []; for (const p of P) q.push(p[0], BY(p[1], p[2]));
    F.push({ q, f: col(Math.max(0, dot(n, LT)), fc) });
  }
  // a limb: a line of points with a thickness at each, k flat sides to it. col(lit, facing, along)
  function limb(L, P, R, k, col, o = {}) {
    const n = P.length, G = []; let U = null;
    for (let i = 0; i < n; i++) {
      const T = nrm(sub(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]));
      U = U ? nrm(sub(U, T.map((v) => v * dot(U, T)))) : nrm(cross(T, o.ref || (Math.abs(T[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])));
      const W = cross(T, U), r = R[i], fl = o.flat || 1; G.push(Array.from({ length: k }, (_, j) => { const a = ((j + (o.off || 0)) / k) * TAU, c = cs(a) * r, s = sn(a) * r * fl; return [P[i][0] + U[0] * c + W[0] * s, P[i][1] + U[1] * c + W[1] * s, P[i][2] + U[2] * c + W[2] * s]; }));
    }
    for (let i = 0; i < n - 1; i++) { const m = lerp3(P[i], P[i + 1], 0.5), F = [], u = (i + 0.5) / (n - 1); for (let j = 0; j < k; j++) { const j2 = (j + 1) % k; face(F, [G[i][j], G[i][j2], G[i + 1][j2], G[i + 1][j]], m, (l, f) => col(l, f, u)); } L.push({ d: dep(m), y: m[1], F }); }
    if (o.cap) { const F = []; face(F, G[0], P[1], (l, f) => col(l, f, 0)); if (R[n - 1] > 0.01) face(F, G[n - 1], P[n - 2], (l, f) => col(l, f, 1)); L.push({ d: dep(P[0]), y: P[0][1], F }); }
  }
  // the pieces on one side of you, far ones first
  function paint(ctx, L, front, y, edge) {
    ctx.lineJoin = 'round'; ctx.lineWidth = edge ? 0.03 : 0.022;
    for (const g of L) { if (front !== null && (g.y >= y) !== front) continue; for (const it of g.F) { const q = it.q; ctx.beginPath(); ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); ctx.fillStyle = it.f; ctx.fill(); ctx.strokeStyle = edge || it.f; ctx.stroke(); } }
  }
  function shade(L) {
    const P = new Path2D();
    for (const g of L) for (const { q } of g.F) { let a = 0; const n = q.length; for (let i = 0; i < n; i += 2) { const j = (i + 2) % n; a += q[i] * q[j + 1] - q[j] * q[i + 1]; } if (a >= 0) { P.moveTo(q[0], q[1]); for (let i = 2; i < n; i += 2) P.lineTo(q[i], q[i + 1]); } else { P.moveTo(q[n - 2], q[n - 1]); for (let i = n - 4; i >= 0; i -= 2) P.lineTo(q[i], q[i + 1]); } } // left open: it is only ever filled, and closing a thousand of them is slow
    return P;
  }
  // a smooth line through a few points, m steps to each
  function curve(K0, m) {
    const O = [], n = K0.length; for (let i = 0; i < n - 1; i++) { const a = K0[Math.max(0, i - 1)], b = K0[i], c = K0[i + 1], d = K0[Math.min(n - 1, i + 2)]; for (let j = 0; j < m; j++) { const t = j / m, t2 = t * t, t3 = t2 * t; O.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } } O.push(K0[n - 1].slice()); return O;
  }
  const dkn = (h) => (h.preview ? 0.8 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0), cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  // anywhere in a box round the anchor
  const box = (x0, x1, y0, y1, z0, z1) => ({ k: 'fn', fn: () => [[A.rnd(x0, x1), A.rnd(y0, y1), A.rnd(z0, z1)], null] });
  // for the files after this one
  // which hand a thing is in: the one furthest from the camera, or (beside) the one that is out to the side of
  // you on the screen. 1 is the right hand, -1 the left, and it is passed across when you turn round
  const swap = (I, h, dt, beside) => { const st = I.st, d = K.dirs(h), q = beside ? d.fx * d.fy * 2 : d.fx; if (Math.abs(q) > 0.4) st.hw = q > 0 ? 1 : -1; st.hs += (st.hw - st.hs) * Math.min(1, dt * 9); const k = (st.hs + 1) / 2, p = lerp3(K.hand(h, -1), K.hand(h, 1), k), b = 4 * k * (1 - k); st.hd = [p[0] + d.fx * 0.7 * b, p[1] + d.fy * 0.7 * b, p[2] + 0.5 * b]; return st.hd; };
  A.FX.SOLID = { swap, add, sub, dot, cross, nrm, lerp3, PJ, dep, CAMV, LT, part, face, limb, paint, shade, curve, dkn, cl, box };

  // =====================================================================
  // WINTER'S CROWN — the long winter chose its heir, and what it put on your head was alive once.
  // Great antlers of dark ice grow out of a band round your brow, wider than you are tall, snow lying
  // along them and icicles hanging under. The blizzard is your cape: it comes off your shoulders and
  // blows away behind, straight through the antlers, and frost grows from wherever you stand.
  // =====================================================================
  {
    const V = A.FX.V, F = K.surf, ICY = '#8fd0ff';
    // one antler in your head's own space (x out, y ahead, z up): the beam, then what branches off it
    const BM = curve([[0.42, -0.05, 0.42], [0.85, -0.5, 1.05], [1.85, -1.0, 1.7], [3.05, -1.1, 2.7], [3.95, -0.8, 4.0], [4.2, -0.3, 5.4], [3.8, 0.15, 6.7]], 2), NBM = BM.length;
    const TN = [[1, [[0.8, 0.55, 1.0], [1.15, 1.0, 1.95]], 0.17], [4, [[1.75, -0.75, 2.8], [1.5, -0.4, 4.3]], 0.19], [6, [[2.75, -1.05, 4.0], [2.45, -0.7, 5.9]], 0.18], [6, [[3.8, -1.5, 2.5], [4.75, -1.4, 3.2]], 0.14], [8, [[3.45, -0.8, 5.2], [3.1, -0.45, 7.1]], 0.14], [8, [[4.75, -0.95, 4.2], [5.15, -0.7, 5.3]], 0.12], [10, [[4.75, -0.3, 6.1], [4.95, -0.1, 7.3]], 0.1]];
    const BR = [[BM, BM.map((_, i) => 0.46 * Math.pow(1 - i / (NBM - 1), 0.6)), 0]];
    for (const [i, E, r] of TN) { const P = curve([BM[i], ...E], 2); BR.push([P, P.map((_, k) => r * 1.4 * (1 - k / (P.length - 1))), i / NBM]); }
    const DK = A.hex('#081426'), MD = A.hex('#2a6cae'), PL = A.hex('#d8f2ff');
    const ice = (tip) => (l, f, u) => { const g = tip ? u * u * 0.75 : Math.max(0, u - 0.55) * 1.1; return A.rgb(A.mix(A.mix(A.mix(DK, MD, 0.08 + 0.92 * l), PL, g), WHITE, 0.42 * Math.pow(1 - f, 3) + 0.25 * l * l * l)); };
    const ICA = ice(0), ICB = ice(1);
    // where icicles hang: [side, how far along the beam, length]
    const HG = []; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) HG.push([s, 2.4 + i * 0.95, 0.55 + 0.95 * A.hash(i * 3.7 + s), A.hash(i * 9.1 + s)]);
    // (side on, the pair fold up and sweep back, or one of them would hang down in front of you)
    const horn = (h, p) => { const d = K.dirs(h), sd = Math.abs(d.fx), z = p[2] - 0.4, k = cl(z / 2); return part(h, 'head', [p[0] * (1.14 - 0.74 * sd * k), p[1] * (1.1 + 0.9 * sd * k) - 0.05 * z * sd, 0.4 + z * (1.16 + 0.06 * sd)]); };
    const onBeam = (h, s, k) => { const i = Math.min(NBM - 2, Math.floor(k)), p = lerp3(BM[i], BM[i + 1], k - i); return horn(h, [p[0] * s, p[1], p[2]]); };
    function build(I, h) {
      const st = I.st, L = [], up = st.up; st.tips = []; st.snow = [];
      for (const s of [-1, 1]) for (const [P, R, w] of BR) {
        const k = K.ease(cl(up * 1.6 - w * 0.6)); if (k < 0.02) continue; const b = P[0], W = P.map((p) => { return horn(h, [(b[0] + (p[0] - b[0]) * k) * s, b[1] + (p[1] - b[1]) * k, b[2] + (p[2] - b[2]) * k]); });
        limb(L, W, R, 5, P === BM ? ICA : ICB); st.tips.push(W[W.length - 1]); st.snow.push([W, R]);
      }
      // the band round your brow, eight plates of it, a taller one over your face
      for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, b = ((i + 1) / 10) * TAU, m = (a + b) / 2, r = 0.86, t = 0.3 + (i % 2 ? 0.1 : 0.34) + 0.3 * Math.max(0, cs(m)) ** 6, pt = (q, z, k = r) => part(h, 'head', [sn(q) * k, cs(q) * k, z]), G = []; face(G, [pt(a, 0.28), pt(b, 0.28), pt(b, 0.62), pt(m, 0.32 + t), pt(a, 0.62)], part(h, 'head', [0, 0, 0.4]), (l, f) => A.rgb(A.mix(A.mix(DK, MD, 0.2 + 0.8 * l), PL, 0.25 * (1 - f)))); L.push({ d: 0, y: pt(m, 0.4)[1], F: G }); }
      L.sort((a, b) => a.d - b.d); st.L = L; st.cut = shade(L); st.HY = part(h, 'head', [0, 0, 0.4])[1];
      st.ic = HG.map(([s, k, l, r]) => { const p = onBeam(h, s, k); return [p, l * up, r]; });
    }
    function icicles(ctx, I, front, mode) {
      const st = I.st; for (const [p, l, r] of st.ic) { if (mode !== 'cut' && (p[1] >= st.HY + 0.1) !== front) continue; const x = p[0], y = BY(p[1], p[2]) + 0.06, w = 0.1 + 0.05 * r; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w * 0.3, y + l * 0.5); ctx.lineTo(x, y + l); ctx.lineTo(x - w * 0.5, y + l * 0.45); ctx.closePath();
        if (mode === 'cut') { ctx.fill(); continue; } const g = ctx.createLinearGradient(x - w, y, x + w, y); g.addColorStop(0, '#dff4ff'); g.addColorStop(0.4, '#5f9fd0'); g.addColorStop(1, '#16304e'); ctx.fillStyle = g; ctx.fill(); }
    }
    // snow lying along the top of whatever is not too steep
    function lying(ctx, I, front) {
      const st = I.st; ctx.lineCap = 'round'; for (const [W, R] of st.snow) for (let i = 0; i < W.length - 1; i++) { const a = W[i], b = W[i + 1], dz = Math.abs(b[2] - a[2]), dl = Math.hypot(b[0] - a[0], b[1] - a[1]); if (dz > dl * 1.7 || (a[1] >= st.HY + 0.1) !== front) continue; const r = R[i] * 0.8; for (const [c, w, o] of [['#86b4dc', 0.8, 0.78], ['#f2faff', 0.55, 0.98]]) { ctx.strokeStyle = c; ctx.lineWidth = r * w; ctx.beginPath(); ctx.moveTo(a[0], BY(a[1], a[2]) - r * o); ctx.lineTo(b[0], BY(b[1], b[2]) - R[i + 1] * 0.8 * o); ctx.stroke(); } }
    }
    // ---- the pieces its effects are made of
    {
      // frost growing across the ground: long curved plumes with barbs on both sides
      V.def('hoarfrost', (g, c, v, N) => { const m = N / 2, r = K.rng(41 + v * 13); g.translate(m, m); g.lineCap = 'round'; for (let a = 0; a < 11; a++) { let q = (a / 11) * TAU + r() * 0.3, x = 0, y = 0; const bend = (r() - 0.5) * 0.13, n = 15, len = m * (0.72 + 0.26 * r()) / n; for (let i = 0; i < n; i++) { const x2 = x + cs(q) * len, y2 = y + sn(q) * len, k = 1 - i / n; V.lit(g, c, N * 0.0052 * (0.4 + k), 0.4 + 0.6 * k, (p) => { p.moveTo(x, y); p.lineTo(x2, y2); }); if (i > 1) for (const s of [-1, 1]) { const b = q + s * 0.95, l = len * (0.6 + 2.6 * Math.sin(Math.PI * i / n)) * (0.6 + 0.6 * r()); g.strokeStyle = V.rgba(c, 0.5 * (0.35 + k)); g.lineWidth = N * 0.004; g.beginPath(); g.moveTo(x2, y2); g.quadraticCurveTo(x2 + cs(b) * l * 0.6, y2 + sn(b) * l * 0.6, x2 + cs(b - s * 0.45) * l, y2 + sn(b - s * 0.45) * l); g.stroke(); } x = x2; y = y2; q += bend; } } }, { vars: 3, size: 288 });
      // snow crystals, three that are not alike
      V.def('snowlace', (g, c, v, N) => { g.translate(N / 2, N / 2); g.lineCap = 'round'; const R = N * 0.44; for (let a = 0; a < 6; a++) { g.save(); g.rotate((a / 6) * TAU); V.lit(g, c, N * 0.017, 1, (p) => { p.moveTo(0, 0); p.lineTo(R, 0); const B = [[0.35, 0.2], [0.58, 0.3], [0.8, 0.16]]; for (let i = 0; i < 3; i++) { const [u, l] = B[(i + v) % 3], x = R * [0.35, 0.58, 0.8][i]; for (const s of [-1, 1]) { p.moveTo(x, 0); p.lineTo(x + R * l * 0.5, s * R * l * 0.87); } } }); if (v === 1) { g.fillStyle = V.rgba(c, 0.5); g.beginPath(); g.moveTo(R * 0.6, 0); g.lineTo(R * 0.74, R * 0.09); g.lineTo(R * 0.96, 0); g.lineTo(R * 0.74, -R * 0.09); g.fill(); } g.restore(); } V.lit(g, c, N * 0.014, 0.9, (p) => { const q = R * (v === 2 ? 0.34 : 0.2); for (let a = 0; a <= 6; a++) { const x = cs((a / 6) * TAU + (v ? 0 : 0.52)) * q, y = sn((a / 6) * TAU + (v ? 0 : 0.52)) * q; a ? p.lineTo(x, y) : p.moveTo(x, y); } }); }, { vars: 3, size: 128 });
      // the cloth of the cape: sheets of driven snow, torn along the edges
      V.band('squallcloth', 2, (g, w, N, c, i) => { const r = K.rng(7 + i * 31), q0 = g.createLinearGradient(0, -N / 2, 0, N / 2); q0.addColorStop(0.08, V.rgba(c, 0)); q0.addColorStop(0.4, V.rgba(c, 0.4)); q0.addColorStop(0.62, V.rgba(c, 0.3)); q0.addColorStop(0.95, V.rgba(c, 0)); g.fillStyle = q0; g.fillRect(-w / 2 - 1, -N / 2, w + 2, N); for (let k = 0; k < 26; k++) { const y = (r() + r() - 1) * N * 0.46, l = w * (0.35 + 0.6 * r()), x = -w / 2 + (w - l) * r(), t = N * (0.01 + 0.045 * r() * (1 - Math.abs(y) / N * 1.6)), q = g.createLinearGradient(x, 0, x + l, 0), a = 0.3 + 0.45 * r(); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.5, V.rgba(V.hot(c, 0.3), a)); q.addColorStop(1, V.rgba(c, 0)); g.strokeStyle = q; g.lineWidth = Math.max(1, t); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + N * 0.03, x + l, y); g.stroke(); } for (let k = 0; k < 46; k++) { const y = (r() + r() - 1) * N * 0.5; g.fillStyle = V.rgba(V.hot(c, 0.8), 0.4 + 0.6 * r()); g.beginPath(); g.arc((r() - 0.5) * w, y, N * (0.003 + 0.007 * r()), 0, TAU); g.fill(); } }, { size: 256 });
      // snow running along the ground like sand
      V.band('spindrift', 3, (g, w, N, c, i) => { const r = K.rng(90 + i * 17); for (let k = 0; k < 7; k++) { const y0 = N * 0.34 - k * N * 0.075, a = 0.75 - k * 0.09, f = (u) => y0 + Math.sin((u + i) / 3 * TAU + k * 1.3) * N * 0.05; g.strokeStyle = V.rgba(V.hot(c, 0.4), a * 0.5); g.lineWidth = N * (0.05 - k * 0.005); g.beginPath(); g.moveTo(-w / 2, f(-0.5)); for (let q = 1; q <= 6; q++) g.lineTo(-w / 2 + (q / 6) * w, f(q / 6 - 0.5)); g.stroke(); } for (let k = 0; k < 40; k++) { const e = r(); g.fillStyle = V.rgba('#ffffff', 0.9 - e * 0.6); g.fillRect((r() - 0.5) * w, N * (0.38 - 0.7 * e * e), N * 0.012, N * 0.012); } }, { size: 160 });
      // breath on cold air: it rolls over into a ring and is gone
      V.flip('coldbreath', 10, 84, (u, v, t, o) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y * 1.15), R = 0.16 + 0.44 * Math.sqrt(t), n = F.fbm(x * 2.2 + 4, y * 2.2 - t * 1.6 + 8, 2.2 + t, 3) - 0.5, d = 1 - Math.abs(r - R * 0.62 + n * 0.5) / (0.3 + 0.12 * t) - Math.max(0, r - 0.8) * 5; o[0] = 0.5 + n * 0.9; o[1] = cl(d) * (0.75 - 0.4 * t) * cl((1 - r) * 4); });
      // a needle of ice, with the wind behind it
      V.def('rimeneedle', (g, c, v, N) => { const m = N / 2, q = g.createLinearGradient(0, 0, N, 0); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.75, V.rgba(c, 0.75)); q.addColorStop(1, V.rgba(V.hot(c, 0.9), 1)); g.fillStyle = q; g.beginPath(); g.moveTo(0, m); g.lineTo(N * 0.8, m - N * 0.05); g.lineTo(N, m); g.lineTo(N * 0.8, m + N * 0.05); g.fill(); g.strokeStyle = V.rgba(V.hot(c, 0.6), 0.8); g.lineWidth = N * 0.012; g.beginPath(); for (const x of [0.62, 0.74, 0.86]) for (const s of [-1, 1]) { g.moveTo(N * x, m); g.lineTo(N * (x - 0.1), m + s * N * 0.09); } g.stroke(); }, { size: 96 });
      V.def('iceshiver', (g, c, v, N) => { const r = K.rng(5 + v * 9), m = N / 2, P = [[-0.44, 0.02], [-0.12, -0.17 - 0.08 * r()], [0.42, -0.05], [0.2, 0.13 + 0.1 * r()], [-0.2, 0.12]], M = [0.02, -0.02]; g.translate(m, m); for (let i = 0; i < 5; i++) { const a = P[i], b = P[(i + 1) % 5]; g.fillStyle = ['#e6f7ff', '#a4d6f6', '#1f4a78', '#0f2744', '#5b9fd2'][i]; g.beginPath(); g.moveTo(a[0] * N, a[1] * N); g.lineTo(b[0] * N, b[1] * N); g.lineTo(M[0] * N, M[1] * N); g.fill(); } }, { vars: 3, size: 72 });
      // the light at a tip of ice
      V.def('icestar', (g, c, v, N) => { g.translate(N / 2, N / 2); for (let a = 0; a < 6; a++) { const l = N * (a % 3 === 0 ? 0.48 : 0.26); g.save(); g.rotate((a / 6) * TAU + 0.52 * 3); const q = g.createLinearGradient(0, 0, l, 0); q.addColorStop(0, V.rgba('#ffffff', 1)); q.addColorStop(0.3, V.rgba(V.hot(c, 0.5), 0.8)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.moveTo(0, -N * 0.02); g.lineTo(l, 0); g.lineTo(0, N * 0.02); g.fill(); g.restore(); } const q = g.createRadialGradient(0, 0, 0, 0, 0, N * 0.16); q.addColorStop(0, V.rgba('#ffffff', 0.9)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, N * 0.16, 0, TAU); g.fill(); }, { size: 96 });
      // the wind itself, drawn as thin lines that curl over at the end
      V.def('windlash', (g, c, v, N) => { g.lineCap = 'round'; const y0 = [0.6, 0.44, 0.52][v]; for (let k = 0; k < 3; k++) { const y = N * (y0 + (k - 1) * 0.13), r = N * (0.1 - k * 0.022), x1 = N * (0.72 - k * 0.12), s = k === 1 ? 1 : -1; for (let j = 0; j < 30; j++) { const u = j / 30, a = 0.95 * Math.pow(u, 0.8); const pt = (q) => { if (q < 0.6) return [N * 0.03 + (x1 - N * 0.03) * (q / 0.6), y + Math.sin(q * 6 + k) * N * 0.012]; const b = ((q - 0.6) / 0.4) * 4.6, rr = r * (1 - 0.13 * b); return [x1 + sn(b) * rr, y + s * (r - cs(b) * rr)]; }; const p0 = pt(u), p1 = pt(u + 1 / 30); g.strokeStyle = V.rgba(V.hot(c, 0.4), a * (k ? 0.65 : 1)); g.lineWidth = N * (0.012 - k * 0.002); g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke(); } } }, { vars: 3, size: 192 });
      V.def('firn', (g, c, v, N) => { const m = N / 2, r = K.rng(3 + v * 7); for (let i = 0; i < 7; i++) { const x = m + (r() - 0.5) * N * 0.36, y = m + (r() - 0.5) * N * 0.3, s = N * (0.12 + 0.12 * r()), q = g.createRadialGradient(x - s * 0.3, y - s * 0.4, 0, x, y, s); q.addColorStop(0, V.rgba(V.hot(c, 0.9), 1)); q.addColorStop(0.7, V.rgba(c, 0.8)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } }, { vars: 3, size: 48 });
    }
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], tip = (I, h) => (I.st.tips && I.st.tips.length ? I.st.tips[(Math.random() * I.st.tips.length) | 0] : [h.x, h.y, h.z + 8]), bough = (I, h) => onBeam(h, Math.random() < 0.5 ? -1 : 1, 2 + Math.random() * 9), WS = ['#ffffff', '#cfeaff', '#8fd0ff'];
    // the cape: from along your shoulders, out behind and wide to both sides, streaming when you move
    const CPE = [-1, -0.66, -0.33, 0, 0.33, 0.66, 1], cape = (h, u, k, mv) => { const d = K.dirs(h), a = K.shoulder(h, -1), b = K.shoulder(h, 1), p = lerp3(a, b, (u + 1) / 2), w = u * (4.6 - 1.6 * mv) * k, bk = (0.7 - 2.3 * Math.abs(u) * (1 - mv) + 1.1 * (1 - Math.abs(u)) + 4.4 * mv) * k, t = h.t || 0; return [p[0] + d.rx * w - d.fx * bk, p[1] + d.ry * w - d.fy * bk, p[2] - (p[2] - h.z - 0.25) * Math.pow(k, 1.5) * (1 - 0.35 * mv) + 0.35 * sn(t + u * 4)]; };
    const wcVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const st = I.st, f = pass === 'solidFront'; if (!st.L) return; paint(ctx, st.L, f, st.HY + 0.1); lying(ctx, I, f); icicles(ctx, I, f, ''); } },
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st, f = pass === 'front'; if (!st.tips) return; K.add(ctx); ctx.globalAlpha = 1; const im = V.tex('icestar', ICY); st.tips.forEach((p, i) => { if ((p[1] >= st.HY + 0.1) !== f) return; const s = (i % 8 ? 0.5 : 0.85) * (0.75 + 0.35 * Math.sin(st.t * 1.7 + i * 2.4)), y = BY(p[1], p[2]); ctx.drawImage(im, p[0] - s, y - s, s * 2, s * 2); }); const g = part(h, 'head', [0, 0.9, 0.62]); if (dot(sub(g, part(h, 'head', [0, 0, 0.62])), CAMV) > 0 && f) { const y = BY(g[1], g[2]); K.glow(ctx, '#60c0ff', g[0], y, 0.6, 0.8); ctx.drawImage(im, g[0] - 0.4, y - 0.4, 0.8, 0.8); } K.norm(ctx); } },
      { lo: 1, kind: 'glow', side: -1, at: B(8), r: 6, color: '#1c58b0', alpha: 0.34, pulse: [0.06, 0.9] },
      { lo: 1, kind: 'glow', side: -1, at: B(2), r: 4.4, color: '#3a80c8', alpha: 0.24 },
      // the blizzard off your shoulders
      ...CPE.map((u, i) => ({ lo: 2, side: -1, kind: 'beam', tex: 'squallcloth', tile: 5, scroll: 5.5 + (i % 3) * 1.3, seg: 14, from: (I, h) => cape(h, u, 0, 0), mid: (I, h) => { const p = cape(h, u, 0.55, I.st.mv); return [p[0], p[1], p[2] + 0.6 + 1.7 * Math.abs(u)]; }, to: (I, h) => cape(h, u, 1, I.st.mv), width: [0.8, 2, 3, 3.4], color: ['#ffffff', '#c8e8ff', '#7fbaf0', '#3f7fd0'], alpha: [0.9, 0.85, 0.62, 0] })),
      { side: -1, at: (I, h) => cape(h, Math.random() * 2 - 1, 0.15, 0), rate: 40, prewarm: 1, life: [0.7, 1.2], speed: [3, 6], dir: 'down', spread: 0.8, tex: 'rimeneedle', stretch: 0.14, maxLen: 1.3, size: [0.05, 0.12, 0.05], alpha: [0, 0.9, 0], pick: WS },
      // the wind goes straight across, through the antlers
      { at: (I, h) => [h.x - 5.2, h.y, h.z], shape: box(-1, 2, -2.6, 2, 1, 12), rate: 54, prewarm: 2, life: [0.9, 1.7], speed: [5, 9], dir: [1, 0.05, -0.2], spread: 0.12, tex: 'firn', stretch: 0.03, maxLen: 0.42, size: [0.06, 0.13, 0.08], sj: [0.5, 1.6], alpha: [0, 1, 1, 0], pick: WS },
      { hq: 1, at: (I, h) => [h.x - 5, h.y, h.z], shape: box(-0.5, 3, -2.6, 2, 1, 11), rate: 22, prewarm: 1, life: [0.6, 1], speed: [9, 13], dir: [1, 0.05, -0.16], spread: 0.06, tex: 'rimeneedle', stretch: 0.12, maxLen: 1.7, size: [0.05, 0.11, 0.04], alpha: [0, 0.85, 0], pick: WS },
      { lo: 2, side: -1, at: (I, h) => [h.x - 3.4, h.y, h.z], shape: box(-1, 3, -2, 0, 5, 12), rate: 1.7, prewarm: 2, life: [1.3, 1.9], speed: [2.4, 3.6], dir: [1, 0, 0], tex: 'windlash', size: [1.2, 1.9, 2.1], alpha: [0, 0.75, 0], pick: ['#d8f0ff', '#8fc8f4'] },
      // and brings big lazy flakes down off the boughs
      { local: 1, at: B(0), shape: box(-4.6, 4, -2.4, 2.2, 4, 12), rate: 8, prewarm: 4, life: [2.6, 4], speed: [0.7, 1.3], dir: [0.55, 0, -1], spread: 0.2, tex: 'snowlace', size: [0.1, 0.34, 0.3], sj: [0.55, 1.5], alpha: [0, 1, 1, 0], pick: WS, rot: [0, TAU], spin: [-0.9, 0.9] },
      { solid: 1, add: 0, at: bough, shape: { k: 'sphere', r: 0.2 }, rate: 9, life: [0.8, 1.5], speed: [0, 0.4], dir: 'down', acc: [0.9, 0, -4], tex: 'firn', size: [0.16, 0.24, 0.1], sj: [0.5, 1.7], alpha: [1, 1, 0], pick: ['#ffffff', '#d4e8f8'], rot: [0, TAU] },
      // an icicle lets go now and then
      { solid: 1, add: 0, at: bough, rate: 1.6, life: [1.3, 1.5], speed: 0.2, dir: 'down', acc: [0, 0, -7], tex: 'iceshiver', stretch: 0.05, maxLen: 0.95, size: 0.24, alpha: [1, 1, 1], color: ['#ffffff'] },
      { at: tip, rate: 9, life: [0.5, 1], speed: [0.1, 0.4], dir: 'out', tex: 'icestar', size: [0.05, 0.42, 0.05], sj: [0.6, 1.5], alpha: [0, 1, 0], pick: ['#ffffff', '#a8dcff'], rot: [0, 1], spin: [-0.6, 0.6] },
      // your breath, and the cold that comes off your hands
      { side: 1, at: (I, h) => part(h, 'head', [0, 0.7, -0.1]), burst: { every: [2.4, 3], n: 7 }, life: [1.1, 1.7], speed: [0.9, 1.7], dir: [0.55, 0.35, 0.25], spread: 0.22, drag: 0.8, tex: 'coldbreath', size: [0.15, 0.7, 1.05], alpha: [0.2, 0.8, 0], pick: ['#eaf6ff', '#c4e2f8'], rot: [-0.4, 0.4], spin: [-0.4, 0.4] },
      ...[-1, 1].map((s) => ({ at: (I, h) => K.hand(h, s), shape: { k: 'sphere', r: 0.2 }, rate: 9, prewarm: 1, life: [0.8, 1.3], speed: [0.9, 1.6], dir: 'down', spread: 0.25, tex: 'coldbreath', size: [0.2, 0.55, 0.8], alpha: [0, 0.6, 0], pick: ['#bfe2ff', '#7fbcf0'], rot: [0, TAU], spin: [-0.5, 0.5] })),
      { at: B(2.4), shape: { k: 'body' }, rate: 11, life: [0.7, 1.2], speed: [0, 0.15], tex: 'icestar', size: [0.04, 0.26, 0.04], alpha: [0, 0.95, 0], pick: WS },
      // frost over the ground, and loose snow running over the frost
      { ground: 1, local: 1, at: B(0.02), rate: 0.55, prewarm: 6, life: [5, 6], tex: 'hoarfrost', size: [0.8, 3.6, 4.5, 4.7], alpha: [0, 0.7, 0.55, 0], pick: ['#cdeaff', '#8cc6f8'], rot: [0, TAU] },
      { ground: 1, at: B(0.02), rate: 7, life: [1.6, 2.4], tex: 'hoarfrost', size: [0.2, 1.3, 1.5], alpha: [0, 0.95, 0], pick: ['#ffffff', '#a8d8ff'], rot: [0, TAU], when: (I) => I.st.mv },
      ...[[-1.9, 0.1], [0.4, 1.1], [2, 2.4]].map(([y, p], i) => ({ kind: 'beam', tex: 'spindrift', tile: 3.4, scroll: 4 + i, seg: 16, from: (I, h) => [h.x - 5, h.y + y - 0.3, h.z + 0.1], mid: (I, h) => [h.x, h.y + y + 0.7 * sn(I.st.t * 0.9 + p * 3), h.z + 0.5], to: (I, h) => [h.x + 5, h.y + y - 0.1, h.z + 0.1], width: [0.3, 1.1, 1.1, 0.4], color: ['#a8d4f8', '#ffffff', '#8fc4f0'], alpha: [0, 0.6, 0.6, 0] })),
      ...[-1, 1].map((s) => ({ lo: 2, kind: 'trail', ribbon: 1, tex: 'squallcloth', tile: 4, at: (I, h) => onBeam(h, s, 9), time: 0.9, width: [0.3, 1.2, 1.5], color: ['#ffffff', '#9fd4ff', '#3a70c0'], alpha: [0.9, 0.6, 0], when: (I) => I.st.mv })),
      { solid: 1, add: 0, at: B(0.1), shape: { k: 'disk', r: 0.9 }, rate: 16, life: [0.5, 0.9], speed: [1.5, 3], dir: 'up', spread: 0.7, acc: [0, 0, -6], tex: 'firn', size: [0.12, 0.2, 0.08], sj: [0.6, 1.5], alpha: [1, 1, 0], pick: ['#ffffff', '#d4e8f8'], when: (I) => I.st.mv },
    ];
    SIG.wintercrown = {
      parts: { BR, ICA, ICB },
      vfx: wcVfx,
      soft: 1,
      reach: { rx: 8, up: 19, dn: 6, mv: 5 },
      plateZ: 15,
      clearSolid: 0.35,
      occlude(ctx, I) { if (!I.st.cut) return; ctx.fillStyle = '#000'; ctx.fill(I.st.cut); icicles(ctx, I, null, 'cut'); },
      view: { k: 0.57, y: -3 },
      init(I, st) { st.t = 0; st.up = 0; st.mv = 0; st.L = st.cut = st.tips = st.snow = st.ic = null; },
      tint() { return { c: [150, 205, 245], k: 0.34, e: 0.05, ol: 1.5 }; },
      light() { return { r: 10.5, c: '#9fd4ff', f: 0.5, g: 0.35 }; },
      update(I, dt, h) { const st = I.st; st.t += dt; st.up = Math.min(1, st.up + dt / 1.3); st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 4); build(I, h); },
      ground(ctx, I, h) { const dk = dkn(h); ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 4.4); g.addColorStop(0, `rgba(196,226,250,${0.5 - 0.22 * dk})`); g.addColorStop(0.6, `rgba(150,196,236,${0.3 - 0.12 * dk})`); g.addColorStop(1, 'rgba(150,196,236,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4.4, 0, TAU); ctx.fill(); ctx.restore(); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // MIDNIGHT SOVEREIGN — the night has a ruler, and the ruler has a face. A great crescent of dark
  // metal stands round you, one horn under your feet and the other over your head, with a crown on
  // the back of it, and the face in the curve of it looks down at you. It sleeps, wakes, breathes
  // stardust on your open hand, and off its upper horn the night itself hangs down like a curtain.
  // =====================================================================
  {
    const V = A.FX.V, F = K.surf, SIL = '#c4d0ff', RO = 4.75, RI = 4.1, OX = 1.4, OY = 0.2, NS = 58;
    // the profile: from the top of the brow down to under the chin, how far it stands out into the curve
    const PF = [[1, 0], [0.8, 0.06], [0.52, 0.17], [0.4, 0.13], [0.29, -0.02], [0.18, 0.2], [0.02, 0.5], [-0.07, 0.62], [-0.13, 0.5], [-0.16, 0.2], [-0.23, 0.26], [-0.3, 0.37], [-0.345, 0.18], [-0.4, 0.33], [-0.47, 0.24], [-0.53, 0.1], [-0.65, 0.36], [-0.75, 0.32], [-0.88, 0.1], [-1, 0]], FW = 0.72;
    const prof = (s) => { if (s >= 1 || s <= -1) return 0; for (let i = 0; i < PF.length - 1; i++) if (s <= PF[i][0] && s >= PF[i + 1][0]) { const u = (PF[i][0] - s) / (PF[i][0] - PF[i + 1][0]), k = u * u * (3 - 2 * u); return PF[i][1] + (PF[i + 1][1] - PF[i][1]) * k; } return 0; };
    // where along the curve it is cut: finely over the face, coarsely elsewhere
    const D0 = Math.hypot(OX, OY), DA = Math.atan2(OY, OX), XH = (RO * RO - RI * RI + D0 * D0) / (2 * D0), HO = Math.acos(XH / RO), HI = Math.atan2(Math.sqrt(RO * RO - XH * XH), XH - D0);
    const CUT = []; { const us = []; for (let i = 0; i <= 15; i++) us.push(i / 15 * 0.36); for (let i = 1; i < PF.length * 1.5; i++) us.push(0.36 + (i / (PF.length * 1.5)) * 0.29); for (let i = 0; i <= 15; i++) us.push(0.65 + i / 15 * 0.35); us.forEach((u) => CUT.push(u)); }
    // u: 0 the horn at the top, 1 the horn at the bottom
    const inner = (u, out = 0) => { const a = DA + HI + u * (TAU - 2 * HI), s = (Math.PI + DA - a) / FW, r = RI - prof(s) + out; return [OX + cs(a) * r, OY + sn(a) * r]; }, outer = (u) => { const a = DA + HO + u * (TAU - 2 * HO); return [cs(a) * RO, sn(a) * RO]; }, uOf = (s) => (Math.PI - FW * s - HI) / (TAU - 2 * HI);
    const DK = A.hex('#050718'), MD = A.hex('#323d86'), PL = A.hex('#c8d4ff'), metal = (k) => (l, f) => A.rgb(A.mix(A.mix(DK, MD, 0.08 + 0.92 * l * l + k), PL, 0.42 * Math.pow(l, 7)));
    const M1 = metal(0), M2 = metal(0.16), GD = (l) => A.rgb(A.mix(A.hex('#2a1a0c'), A.hex('#ffdf9a'), 0.1 + 0.9 * l * l));
    // a point of it in the world: x across, y up the screen, z out toward the camera
    const at = (st, x, y, z = 0) => { const p = st.fr, c = p.c, s = p.s, k = st.up; return [p.O[0] + (x * c - z * s) * k, p.O[1] - y * S * k + (x * s + z * c) * C * k, p.O[2] + y * C * k + (x * s + z * c) * S * k]; };
    function build(I, h) {
      const st = I.st, L = [], ph = st.flip + 0.17 * Math.sin(st.t * 0.42), bob = 0.12 * Math.sin(st.t * 0.7); st.fr = { O: [h.x, h.y - 0.35, h.z + 5.1 + bob], c: cs(ph), s: sn(ph) };
      const R = CUT.map((u) => { const i = inner(u), o = outer(u), w = Math.hypot(o[0] - i[0], o[1] - i[1]), m = [i[0] * 0.6 + o[0] * 0.4, i[1] * 0.6 + o[1] * 0.4], th = 0.34 * Math.min(w, 1.5); return { I: at(st, i[0], i[1]), O: at(st, o[0], o[1]), F: at(st, m[0], m[1], th), B: at(st, m[0], m[1], -th), M: at(st, m[0], m[1]) }; });
      for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1], G = [], m = lerp3(a.M, b.M, 0.5); face(G, [a.O, b.O, b.F, a.F], m, M1); face(G, [a.F, b.F, b.I, a.I], m, M2); face(G, [a.O, b.O, b.B, a.B], m, M1); face(G, [a.B, b.B, b.I, a.I], m, M1); L.push({ d: dep(m) - 9, y: m[1], F: G }); }
      // the crown on the back of its head
      st.gem = []; for (let k = 0; k < 5; k++) { const u = 0.235 + k * 0.05, o = outer(u), a = Math.atan2(o[1], o[0]), l = [1.05, 1.2, 1.7, 1.2, 1.05][k], w = 0.36, c = cs(a), s = sn(a), p = (r, t, z) => at(st, c * (RO + r) - s * t, s * (RO + r) + c * t, z), T = p(l, 0, 0), m = p(l * 0.3, 0, 0), G = []; face(G, [p(-0.12, -w, 0), p(-0.12, 0, 0.17), T], m, GD); face(G, [p(-0.12, w, 0), p(-0.12, 0, 0.17), T], m, GD); face(G, [p(-0.12, -w, 0), p(-0.12, 0, -0.17), T], m, GD); face(G, [p(-0.12, w, 0), p(-0.12, 0, -0.17), T], m, GD); L.push({ d: dep(m), y: m[1], F: G }); st.gem.push(T); }
      for (let k = 0; k < 9; k++) { const p = (j, r, z) => { const o = outer(0.21 + j * 0.0278), q = r / RO; return at(st, o[0] * q, o[1] * q, z); }, G = [], m = p(k + 0.5, RO, 0); face(G, [p(k, RO - 0.2, 0.3), p(k + 1, RO - 0.2, 0.3), p(k + 1, RO + 0.22, 0.24), p(k, RO + 0.22, 0.24)], m, GD); face(G, [p(k, RO - 0.2, -0.3), p(k + 1, RO - 0.2, -0.3), p(k + 1, RO + 0.22, -0.24), p(k, RO + 0.22, -0.24)], m, GD); L.push({ d: dep(m) + 1, y: m[1], F: G }); }
      L.sort((a, b) => a.d - b.d); st.L = L; st.cut = shade(L); st.R = R; st.hiT = R[0].M; st.loT = R[R.length - 1].M; { const q = inner(uOf(-0.345), -0.1); st.lip = at(st, q[0], q[1]); }
    }
    // cut into the face: the lid and its lashes, the brow, the nostril, the corner of the mouth; craters and a border elsewhere
    function carve(ctx, I, front, y) {
      const st = I.st; if (!st.R) return; const vis = st.fr.c > 0 ? 1 : -1, e = st.eye, P = (s, q) => { const u = uOf(s), i = inner(u, q), w = Math.min(1.5, 1.95); return PJ(at(st, i[0], i[1], vis * 0.34 * w * Math.min(1, q / 0.75))); }, line = (Q, w, a, c = SIL) => { for (const [k, o] of [[3.4, 0.22], [1, 1]]) { ctx.strokeStyle = A.rgb(c, a * o); ctx.lineWidth = w * k; ctx.beginPath(); Q.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke(); } };
      ctx.lineCap = ctx.lineJoin = 'round';
      // moonlight down the whole inner edge of it, brightest at the face
      for (let i = 0; i < st.R.length - 1; i++) { const a = st.R[i].I, b = st.R[i + 1].I; if ((a[1] >= y) !== front) continue; const k = 0.4 + 0.6 * Math.sin(Math.PI * CUT[i]) , p = PJ(a), q = PJ(b); for (const [w, o, c] of [[0.42, 0.22, '#5a70ff'], [0.09, 0.95, '#e8eeff']]) { ctx.strokeStyle = A.rgb(c, o * k); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); } }
      if (front !== (at(st, -3.4, 0)[1] >= y)) return;
      const arcOf = (s0, s1, q0, q1, bow, n = 9) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), b = Math.sin(Math.PI * u) * bow; return P(s0 + (s1 - s0) * u + b, q0 + (q1 - q0) * u); });
      line(arcOf(0.46, 0.44, 0.12, 1.02, 0.075), 0.075, 0.75); line(arcOf(-0.1, -0.12, 0.2, 0.4, 0.05), 0.05, 0.6); line(arcOf(-0.345, -0.32, 0.02, 0.55, -0.025), 0.06, 0.8); line(arcOf(0.12, -0.42, 1.2, 1.02, 0), 0.03, 0.25); line(arcOf(-0.6, -0.5, 0.5, 1.2, -0.06), 0.03, 0.25);
      const up = arcOf(0.27, 0.25, 0.2, 0.88, 0.02 + 0.1 * e), lo = arcOf(0.27, 0.25, 0.2, 0.88, -0.055); if (e > 0.02) { ctx.globalAlpha = 1; ctx.fillStyle = A.rgb('#eaf0ff', 0.95); ctx.beginPath(); up.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); lo.slice().reverse().forEach((q) => ctx.lineTo(q[0], q[1])); ctx.fill(); const c = P(0.255 + 0.02 * e, 0.42); K.glow(ctx, '#6a80ff', c[0], c[1], 1.5, 0.75 * e); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#1626a8'; ctx.beginPath(); ctx.arc(c[0], c[1], 0.19 * Math.min(1, e * 1.4), 0, TAU); ctx.fill(); ctx.fillStyle = '#02030c'; ctx.beginPath(); ctx.arc(c[0], c[1], 0.09, 0, TAU); ctx.fill(); K.add(ctx); }
      line(e > 0.5 ? up : lo, 0.085, 1, '#ffffff'); const LQ = e > 0.5 ? up : lo; for (let i = 1; i < 8; i++) { const s = 0.26 + (e > 0.5 ? 0.1 : -0.055) * Math.sin(Math.PI * i / 8), q = 0.2 + 0.68 * i / 8, a = LQ[i], b = P(s + (e > 0.5 ? 0.075 : -0.085), q + 0.03 * (i - 4)); line([a, b], 0.035, 0.85); }
      for (const [u, k, r] of [[0.12, 0.5, 0.2], [0.17, 0.62, 0.3], [0.74, 0.55, 0.34], [0.8, 0.42, 0.18], [0.87, 0.5, 0.2], [0.44, 0.82, 0.2], [0.36, 0.72, 0.26]]) { const i = inner(u), o = outer(u), c = PJ(at(st, i[0] + (o[0] - i[0]) * k, i[1] + (o[1] - i[1]) * k, vis * 0.2)); ctx.strokeStyle = A.rgb(SIL, 0.5); ctx.lineWidth = 0.045; ctx.beginPath(); ctx.ellipse(c[0], c[1], r * Math.abs(st.fr.c) + 0.02, r, 0, 0.6, 3.6); ctx.stroke(); ctx.strokeStyle = A.rgb('#5a6ad0', 0.35); ctx.beginPath(); ctx.ellipse(c[0], c[1], r * Math.abs(st.fr.c) + 0.02, r, 0, 3.6, 6.8); ctx.stroke(); }
    }
    // ---- the pieces its effects are made of
    {
      // the night, as cloth: folds of indigo with the stars woven in
      V.band('nightsilk', 2, (g, w, N, c, i) => { const r = K.rng(61 + i * 23), q = g.createLinearGradient(0, -N / 2, 0, N / 2); q.addColorStop(0, V.rgba([3, 4, 20], 0)); q.addColorStop(0.12, V.rgba([5, 7, 32], 0.8)); q.addColorStop(0.3, V.rgba([24, 30, 98], 0.85)); q.addColorStop(0.42, V.rgba([5, 7, 34], 0.85)); q.addColorStop(0.6, V.rgba([30, 38, 120], 0.85)); q.addColorStop(0.74, V.rgba([5, 7, 32], 0.85)); q.addColorStop(0.88, V.rgba([18, 22, 80], 0.8)); q.addColorStop(1, V.rgba([3, 4, 20], 0)); g.fillStyle = q; g.fillRect(-w / 2 - 1, -N / 2, w + 2, N); for (let k = 0; k < 26; k++) { const x = (r() - 0.5) * w, y = (r() - 0.5) * N * 0.84, s = N * (0.003 + 0.009 * r() * r()); g.fillStyle = r() < 0.3 ? '#9fb0ff' : '#ffffff'; g.globalAlpha = 0.5 + 0.5 * r(); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); if (s > N * 0.007) { g.lineWidth = N * 0.003; g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(x - s * 3.4, y); g.lineTo(x + s * 3.4, y); g.moveTo(x, y - s * 3.4); g.lineTo(x, y + s * 3.4); g.stroke(); } } g.globalAlpha = 1; }, { size: 224 });
      V.band('starweft', 3, (g, w, N, c, i) => { const r = K.rng(12 + i * 41); for (let k = 0; k < 5; k++) { const y = (k - 2) * N * 0.17, f = (u) => y + Math.sin((u + i) / 3 * TAU + k * 2) * N * 0.035; V.lit(g, c, N * 0.007, 0.5, (p) => { p.moveTo(-w / 2, f(-0.5)); for (let q = 1; q <= 5; q++) p.lineTo(-w / 2 + (q / 5) * w, f(q / 5 - 0.5)); }); const u = r() - 0.5; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(u * w, f(u), N * (0.012 + 0.012 * r()), 0, TAU); g.fill(); } }, { size: 160 });
      // what it breathes out
      V.band('moonbreath', 2, (g, w, N, c, i) => { const r = K.rng(77 + i * 5); for (let k = 0; k < 7; k++) { const y = (r() - 0.5) * N * 0.5, f = (u) => y * (1 + 0.2 * Math.sin((u + i) * TAU / 2)) + Math.sin((u + i) / 2 * TAU + k) * N * 0.05; g.strokeStyle = V.rgba(c, 0.13); g.lineWidth = N * (0.05 + 0.08 * r()); g.beginPath(); g.moveTo(-w / 2, f(-0.5)); for (let q = 1; q <= 6; q++) g.lineTo(-w / 2 + (q / 6) * w, f(q / 6 - 0.5)); g.stroke(); } for (let k = 0; k < 34; k++) { g.fillStyle = V.rgba(V.hot(c, 0.8), 0.5 + 0.5 * r()); g.beginPath(); g.arc((r() - 0.5) * w, (r() + r() - 1) * N * 0.36, N * (0.004 + 0.011 * r()), 0, TAU); g.fill(); } }, { size: 176 });
      // moonlight on dark water: short bright dashes that come and go
      V.def('moonglade', (g, c, v, N) => { const m = N / 2, q = g.createLinearGradient(0, 0, N, 0); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.5, V.rgba(V.hot(c, 0.75), 1)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; for (const [dy, l, t] of v ? [[0, 0.95, 0.032], [-0.1, 0.5, 0.02]] : [[0, 1, 0.026], [0.09, 0.62, 0.022], [-0.08, 0.36, 0.018]]) { g.beginPath(); g.moveTo(m - N * l / 2, m + dy * N); g.quadraticCurveTo(m, m + (dy - t) * N, m + N * l / 2, m + dy * N); g.quadraticCurveTo(m, m + (dy + t) * N, m - N * l / 2, m + dy * N); g.fill(); } }, { vars: 2, size: 128 });
      // long thin night cloud
      V.band('nightcloud', 1, (g, w, N, c) => { const r = K.rng(19); for (let k = 0; k < 46; k++) { const x = (r() - 0.5) * w, y = (r() + r() - 1) * N * 0.26 + Math.sin(x / w * TAU) * N * 0.07, s = N * (0.07 + 0.1 * r()); for (const o of [-w, 0, w]) { const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, V.rgba(V.hot(c, 0.25), 0.17)); q.addColorStop(1, V.rgba(c, 0)); g.save(); g.translate(x + o, y); g.scale(s * 2.6, s * 0.75); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); } } }, { size: 224 });
      V.def('farstar', (g, c, v, N) => { g.translate(N / 2, N / 2); for (const [a, l, w] of [[0, 0.48, 0.016], [Math.PI / 2, 0.48, 0.016], [Math.PI / 4, 0.17, 0.012], [-Math.PI / 4, 0.17, 0.012]]) for (const s of [0, Math.PI]) { g.save(); g.rotate(a + s); const q = g.createLinearGradient(0, 0, N * l, 0); q.addColorStop(0, '#ffffff'); q.addColorStop(0.4, V.rgba(c, 0.7)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.moveTo(0, -N * w); g.lineTo(N * l, 0); g.lineTo(0, N * w); g.fill(); g.restore(); } const q = g.createRadialGradient(0, 0, 0, 0, 0, N * 0.2); q.addColorStop(0, V.rgba(V.hot(c, 0.6), 0.9)); q.addColorStop(0.3, V.rgba(c, 0.35)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, N * 0.2, 0, TAU); g.fill(); }, { size: 80 });
      // figures the night draws and rubs out again
      V.def('starfigure', (g, c, v, N) => { const FG = [[[0.1, 0.62], [0.27, 0.42], [0.44, 0.5], [0.58, 0.3], [0.8, 0.34], [0.9, 0.14]], [[0.14, 0.2], [0.34, 0.34], [0.3, 0.62], [0.56, 0.7], [0.72, 0.5], [0.5, 0.36], [0.34, 0.34]], [[0.12, 0.8], [0.36, 0.64], [0.5, 0.4], [0.76, 0.32], [0.88, 0.52], [0.66, 0.62], [0.5, 0.4]]][v]; V.lit(g, c, N * 0.007, 0.55, (p) => FG.forEach((q, i) => (i ? p.lineTo(q[0] * N, q[1] * N) : p.moveTo(q[0] * N, q[1] * N)))); FG.forEach((q, i) => { const s = N * (0.022 + 0.014 * A.hash(i * 3.3 + v)); g.fillStyle = V.rgba(c, 0.35); g.beginPath(); g.arc(q[0] * N, q[1] * N, s * 2.3, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(q[0] * N, q[1] * N, s, 0, TAU); g.fill(); }); }, { vars: 3, size: 176 });
      // a thin curl of silver, off the moon's own surface
      V.def('silverpeel', (g, c, v, N) => { const m = N / 2; g.translate(m, m); const q = g.createLinearGradient(-m, -m, m, m); q.addColorStop(0, '#5a68b8'); q.addColorStop(0.45, '#f4f7ff'); q.addColorStop(1, '#39448c'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, m * 0.86, 0.7, 5.2); g.arc(m * (v ? 0.34 : 0.2), -m * 0.1, m * 0.7, 5, 0.9, true); g.closePath(); g.fill(); }, { vars: 2, size: 48 });
      V.def('fallenstar', (g, c, v, N) => { const m = N / 2, q = g.createLinearGradient(0, 0, N, 0); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.85, V.rgba(V.hot(c, 0.4), 0.9)); q.addColorStop(1, '#ffffff'); g.fillStyle = q; g.beginPath(); g.moveTo(0, m); g.lineTo(N * 0.93, m - N * 0.06); g.arc(N * 0.94, m, N * 0.06, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fill(); }, { size: 96 });
      V.def('moonmote', (g, c, v, N) => { const m = N / 2, q = g.createRadialGradient(m, m, 0, m, m, m); q.addColorStop(0, '#ffffff'); q.addColorStop(0.22, V.rgba(V.hot(c, 0.7), 1)); q.addColorStop(0.36, V.rgba(c, 0.35)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.arc(m, m, m, 0, TAU); g.fill(); }, { size: 32 });
    }
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], sd = (I) => Math.sign(I.st.fr ? I.st.fr.c : 1) || 1, onM = (k) => (I) => { const R = I.st.R, u = k[0] + Math.random() * (k[1] - k[0]); return R ? R[Math.min(R.length - 1, Math.floor(u * R.length))].O : [0, 0, 0]; }, ST = ['#ffffff', '#c4d0ff', '#7a8cff'];
    const lip = (I, h) => I.st.lip || [h.x - 2, h.y, h.z + 5], palm = (I, h) => K.hand(h, -1), horn = (u) => (I, h) => { const R = I.st.R; return R ? R[Math.floor(u * (R.length - 1))].M : [h.x, h.y, h.z + 9]; };
    // the curtain of night: where each fold of it comes down
    const FOLD = [[0, 4.7, 0.5], [0.03, 3.6, -0.7], [0.07, 2.5, -1.5], [0.12, 1.3, -2], [0.17, 0.1, -2.2]];
    const msVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { if (I.st.L) paint(ctx, I.st.L, pass === 'solidFront', h.y); } },
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st, f = pass === 'front'; if (!st.R) return; K.add(ctx); carve(ctx, I, f, h.y); ctx.globalAlpha = 1; const im = V.tex('farstar', '#ffe2a0'); st.gem.forEach((p, i) => { if ((p[1] >= h.y) !== f) return; const s = (i === 2 ? 1 : 0.65) * (0.85 + 0.25 * Math.sin(st.t * 2.1 + i * 1.7)), y = BY(p[1], p[2]); ctx.drawImage(im, p[0] - s, y - s, s * 2, s * 2); }); K.norm(ctx); } },
      { lo: 1, kind: 'glow', side: -1, at: (I, h) => (I.st.fr ? at(I.st, -0.6, 0.6) : B(6)(I, h)), r: 6, color: '#2430b8', alpha: 0.4, pulse: [0.06, 0.8] },
      { lo: 1, kind: 'glow', side: -1, at: lip, r: 2.8, color: '#7c90ff', alpha: 0.42, pulse: [0.12, 1.3] },
      // the curtain
      ...FOLD.map(([u, x, y], i) => ({ solid: 1, add: 0, lo: 2, side: -1, kind: 'beam', tex: 'nightsilk', tile: 4.5, scroll: 0.7 + 0.12 * i, seg: 14, from: horn(u), mid: (I, h) => { const a = horn(u)(I, h), s = sd(I), t = I.st.t; return [(a[0] + h.x + s * x) / 2 + s * (0.7 + 0.4 * sn(t * 0.8 + i)), (a[1] + h.y + y) / 2, (a[2] + h.z) / 2 + 1]; }, to: (I, h) => [h.x + sd(I) * (x + 0.3 * sn(I.st.t * 0.9 + i * 1.3)) - (h.mx || 0), h.y + y, h.z + 0.1], width: [0.35, 1.4, 1.9], color: ['#ffffff'], alpha: [0.95, 0.85, 0] })),
      ...FOLD.slice(0, 4).map(([u, x, y], i) => ({ side: -1, hq: i & 1, kind: 'beam', tex: 'starweft', tile: 3.4, scroll: 1.6 + 0.3 * i, seg: 14, from: horn(u), mid: (I, h) => { const a = horn(u)(I, h), s = sd(I), t = I.st.t; return [(a[0] + h.x + s * x) / 2 + s * (0.7 + 0.4 * sn(t * 0.8 + i)), (a[1] + h.y + y) / 2, (a[2] + h.z) / 2 + 1]; }, to: (I, h) => [h.x + sd(I) * (x + 0.3 * sn(I.st.t * 0.9 + i * 1.3)), h.y + y, h.z + 0.1], width: [0.3, 1.2, 1.7], color: ['#ffffff', '#8c9cff', '#4a5cf0'], alpha: [0.9, 0.6, 0] })),
      // its breath, across to your hand, and what your hand does with it
      { side: 1, kind: 'beam', tex: 'moonbreath', tile: 2.6, scroll: 2.6, seg: 14, from: lip, mid: (I, h) => { const a = lip(I, h), b = palm(I, h); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + 0.6 + 0.3 * sn(I.st.t * 1.4)]; }, to: palm, width: [0.35, 1.25, 0.8], color: ['#ffffff', '#b4c2ff', '#ffffff'], alpha: [0.95, 0.8, 0.75], when: (I) => 0.55 + 0.45 * I.st.eye },
      { side: 1, at: lip, shape: { k: 'sphere', r: 0.15 }, rate: 24, life: [0.8, 1.3], speed: [0.6, 1.5], dir: (I, h) => sub(palm(I, h), lip(I, h)), spread: 0.35, attract: { to: palm, k: 5, kill: 0.3 }, tex: 'moonmote', size: [0.08, 0.17, 0.08], sj: [0.5, 1.6], alpha: [0, 1, 1], pick: ST },
      { at: palm, shape: { k: 'sphere', r: 0.25 }, rate: 16, prewarm: 1, life: [0.9, 1.7], speed: [0.5, 1.3], dir: 'up', spread: 0.6, tex: 'farstar', size: [0.06, 0.34, 0.06], sj: [0.5, 1.6], alpha: [0, 1, 0], pick: ST, rot: [-0.2, 0.2] },
      // the dark it keeps about it: stars coming out, figures drawn, a star let fall
      { local: 1, side: -1, at: B(0), shape: box(-4.6, 4.8, -2.6, 0, 1, 12.6), rate: 13, prewarm: 3, life: [1.6, 3], tex: 'farstar', size: [0.05, 0.42, 0.05], sj: [0.4, 1.7], alpha: [0, 1, 0], pick: ST, twinkle: 1 },
      { local: 1, side: -1, at: B(0), shape: box(-0.6, 3.4, -1.6, -0.6, 6, 10), rate: 0.55, prewarm: 3, life: [2.8, 3.6], tex: 'starfigure', size: [1.25, 1.4, 1.45], alpha: [0, 0.95, 0.95, 0], pick: ['#c4d0ff', '#94a4ff'], rot: [-0.4, 0.4] },
      { side: -1, at: B(0), shape: box(1.5, 5, -2.5, 0, 9.5, 13), rate: 0.9, life: [0.45, 0.65], speed: [11, 15], dir: [-0.85, 0.1, -0.5], tex: 'fallenstar', stretch: 0.2, maxLen: 3, size: [0.1, 0.18, 0.06], alpha: [0, 1, 0], pick: ST },
      // cloud across the face of the moon
      { lo: 2, side: -1, kind: 'beam', tex: 'nightcloud', tile: 7, scroll: 0.45, seg: 12, from: (I, h) => [h.x - 5.2, h.y - 0.6, h.z + 8], mid: (I, h) => [h.x, h.y - 0.6, h.z + 8.7], to: (I, h) => [h.x + 4.6, h.y - 0.6, h.z + 8.1], width: [0.8, 1.9, 0.9], color: ['#5a68d8', '#9fb0ff', '#5a68d8'], alpha: [0, 0.75, 0] },
      { lo: 2, side: 1, kind: 'beam', tex: 'nightcloud', tile: 6, scroll: -0.6, seg: 12, from: (I, h) => [h.x - 5.2, h.y + 1.4, h.z + 0.4], mid: (I, h) => [h.x, h.y + 2.1, h.z + 0.3], to: (I, h) => [h.x + 5.2, h.y + 1.4, h.z + 0.4], width: [0.8, 1.6, 0.8], color: ['#4452c8', '#8fa0ff', '#4452c8'], alpha: [0, 0.6, 0] },
      // silver coming off it, and running out of the lower horn
      { solid: 1, add: 0, at: onM([0.1, 0.9]), rate: 9, prewarm: 3, life: [1.6, 2.6], speed: [0.2, 0.7], dir: 'out', acc: [0.3, 0, -0.9], tex: 'silverpeel', size: [0.06, 0.17, 0.13], sj: [0.6, 1.6], alpha: [0, 1, 1, 0], color: ['#ffffff'], rot: [0, TAU], spin: [-4, 4] },
      { at: (I, h) => I.st.loT || B(1)(I, h), shape: { k: 'sphere', r: 0.12 }, rate: 34, prewarm: 1, life: [0.7, 1.1], speed: [0.1, 0.5], dir: 'down', spread: 0.3, acc: [0, 0, -3.4], tex: 'moonmote', stretch: 0.05, maxLen: 0.5, size: [0.07, 0.13, 0.06], sj: [0.5, 1.6], alpha: [0.8, 1, 0], pick: ST },
      { at: onM([0.05, 0.95]), rate: 15, prewarm: 1, life: [0.5, 1], speed: [0, 0.3], dir: 'out', tex: 'moonmote', size: [0.03, 0.17, 0.03], alpha: [0, 1, 0], pick: ST },
      // the ground is dark water with the moon on it
      { ground: 1, local: 1, at: B(0.03), shape: { k: 'fn', fn: () => { const y = A.rnd(-1.6, 4); return [[A.rnd(-1, 1) * (0.5 + 0.42 * Math.abs(y)), y, 0], null]; } }, rate: 26, prewarm: 2, life: [0.8, 1.7], tex: 'moonglade', size: [0.25, 0.85, 0.35], sj: [0.5, 1.5], alpha: [0, 0.95, 0], pick: ['#ffffff', '#a8b6ff', '#6a7cff'] },
      { at: B(2.4), shape: { k: 'body' }, rate: 16, life: [0.8, 1.4], speed: [0.2, 0.6], dir: 'up', tex: 'moonmote', size: [0.03, 0.15, 0.03], alpha: [0, 0.95, 0], pick: ST },
      // when you walk the night comes with you
      ...[-1, 1].map((s) => ({ lo: 2, add: 0, solid: 1, kind: 'trail', ribbon: 1, tex: 'nightsilk', tile: 4, at: (I, h) => { const p = K.shoulder(h, s); return [p[0], p[1], p[2] - 0.4]; }, time: 1, width: [0.4, 1.1, 1.4], color: ['#ffffff'], alpha: [0.95, 0.8, 0], when: (I) => I.st.mv })),
      { kind: 'trail', ribbon: 1, tex: 'starweft', tile: 3, at: (I, h) => I.st.hiT || B(9)(I, h), time: 0.9, width: [0.2, 0.9, 1.1], color: ['#ffffff', '#8c9cff', '#3a48d0'], alpha: [1, 0.7, 0], when: (I) => I.st.mv },
      { ground: 1, at: B(0.03), rate: 9, life: [1, 1.6], tex: 'moonglade', size: [0.3, 1.1, 1.5], alpha: [0.2, 1, 0], pick: ST, when: (I) => I.st.mv },
    ];
    SIG.midnightsovereign = {
      parts: { build, carve },
      vfx: msVfx,
      soft: 1,
      reach: { rx: 8, up: 19, dn: 6.5, mv: 5 },
      plateZ: 14.9,
      clearSolid: 0,
      occlude(ctx, I) { if (I.st.cut) { ctx.fillStyle = '#000'; ctx.fill(I.st.cut); } },
      view: { k: 0.57, y: -3 },
      init(I, st) { st.t = 0; st.up = 0; st.mv = 0; st.eye = 0; st.want = 0; st.flip = 0; st.fr = st.L = st.cut = st.R = st.gem = st.lip = st.hiT = st.loT = null; },
      tint() { return { c: [52, 62, 170], k: 0.42, e: 0.08, ol: 1.6 }; },
      light(I) { return { r: 10.5, c: '#8aa0ff', f: 0.5 + 0.14 * (I.st.eye || 0), g: 0.35 }; },
      // it keeps to the side you are not looking to, and goes round behind you when you turn
      update(I, dt, h) { const st = I.st, fx = K.dirs(h).fx; st.t += dt; st.up = K.ease(Math.min(1, st.t / 1.1)); st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5); if (fx < -0.4) st.want = Math.PI; else if (fx > 0.4) st.want = 0; st.flip += (st.want - st.flip) * Math.min(1, dt * 3.2); const c = (st.t + 6) % 11, o = c < 6.2 ? 0 : c < 6.8 ? (c - 6.2) / 0.6 : c < 10.4 ? 1 : (11 - c) / 0.6; st.eye = K.ease(cl(o)) * (c > 8.4 && c < 8.6 ? 0.1 : 1); build(I, h); },
      ground(ctx, I, h) { const dk = dkn(h); ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(0, 0.6, 0.2, 0, 0.6, 4.7); g.addColorStop(0, `rgba(10,14,62,${0.78 - 0.1 * dk})`); g.addColorStop(0.62, `rgba(8,10,46,${0.6 - 0.1 * dk})`); g.addColorStop(1, 'rgba(8,10,46,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0.6, 4.7, 0, TAU); ctx.fill(); ctx.restore(); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // BOREALIS — they say up north that the lights are made by a fox, running so fast over the snow that
  // its tail strikes fire along the sky. It has found you. It runs round and round you, low in front
  // and high behind, and what it leaves in the air is its tail: green at the hem, violet at the top,
  // standing in folds more than once round you before it fades.
  // =====================================================================
  {
    const V = A.FX.V, F = K.surf, GRN = '#4affb0', RX = 3.85, RY = 2.6, LAP = 1.22, TURNS = 1.42;
    // where the run goes: a, how far round; s, how long ago the fox was there
    const run = (I, h, a, s = 0) => { const st = I.st, k = 1 - 0.1 * s + 0.045 * sn(a * 5 + st.t * 1.3) * Math.min(1, s * 8), w = s * 1.5; return [h.x + cs(a) * RX * k * st.up - st.vx * w, h.y + 0.05 + sn(a) * RY * k * st.up - st.vy * w, h.z + 3.2 - 2.25 * sn(a) + s * 1.9 + 0.14 * sn(a * 3 + st.t)]; };
    const high = (a, s) => { const g = cl(s * 9) * cl((1 - s) * 2.6), f = 0.5 - 0.5 * sn(a); return g * (1.15 + 2.5 * f) * (0.82 + 0.18 * sn(a * 4 + s * 9)); };
    // it leans outward as it rises, so it has a face to show all the way round
    const lean = (a) => { const f = 0.5 - 0.5 * sn(a), k = 0.85 + 0.75 * f; return [cs(a) * k * 1.15, sn(a) * k]; };
    const DK = A.hex('#0b3440'), MD = A.hex('#8fdccc'), PL = A.hex('#f4fffb'), fur = (k) => (l, f, u) => A.rgb(A.mix(A.mix(DK, MD, 0.06 + 0.94 * l), PL, k + 0.3 * Math.pow(1 - f, 3))), FUR = fur(0), PALE = fur(0.5), TAILF = (l, f, u) => A.rgb(A.mix(A.mix(DK, MD, 0.1 + 0.9 * l), A.hex('#eafff6'), u * u * 0.9));
    // the fox: built along the way it is going
    function fox(I, h) { const st = I.st, a = st.a, p = run(I, h, a), q = run(I, h, a + 0.05); foxAt(st, p, nrm(sub(q, p)), 1.5, [0.014, 0.034, 0.058, 0.085].map((s) => run(I, h, a - s * TAU * TURNS, s))); }
    // at p, going along T, k its size, tp where its tail hangs
    function foxAt(st, p, T, k, tp) {
      const W = nrm(cross([0, 0, 1], T)), U = cross(T, W), g = st.gait, L = [], bnd = sn(g), rock = 0.16 * cs(g);
      const X = (x0, y, z) => { const x = x0 * 0.74; const zz = z + (x * rock) + 0.16 * Math.abs(bnd); return [p[0] + (T[0] * x + W[0] * y + U[0] * zz) * k, p[1] + (T[1] * x + W[1] * y + U[1] * zz) * k, p[2] + (T[2] * x + W[2] * y + U[2] * zz) * k]; }, st2 = 1 + 0.1 * bnd;
      limb(L, [X(-0.95 * st2, 0, 0.05), X(-0.55 * st2, 0, 0.16), X(0, 0, 0.12 + 0.1 * bnd), X(0.6 * st2, 0, 0.12), X(0.98 * st2, 0, 0.36), X(1.25 * st2, 0, 0.62)], [0.3, 0.44, 0.38, 0.52, 0.42, 0.3], 7, FUR, { cap: 1 });
      limb(L, [X(1.08 * st2, 0, 0.74), X(1.42 * st2, 0, 0.8), X(1.74 * st2, 0, 0.68), X(2.02 * st2, 0, 0.56), X(2.5 * st2, 0, 0.5)], [0.3, 0.5, 0.34, 0.16, 0.05], 6, FUR, { cap: 1 });
      for (const s of [-1, 1]) { const G = [], b = X(1.24 * st2, s * 0.18, 0.92), T0 = X(0.95 * st2, s * 0.46, 2.05); face(G, [X(1.55 * st2, s * 0.04, 1.12), X(1.45 * st2, s * 0.5, 0.95), T0], X(1.0, s * 0.2, 0.9), PALE); face(G, [X(1.0 * st2, s * 0.25, 1.05), X(1.45 * st2, s * 0.5, 0.95), T0], X(1.4, s * 0.05, 1), FUR); face(G, [X(1.0 * st2, s * 0.25, 1.05), X(1.55 * st2, s * 0.04, 1.12), T0], X(1.24, s * 0.4, 1), FUR); L.push({ d: dep(b) + 0.2, y: b[1], F: G }); }
      // four legs at a gallop: the front pair reach as the back pair push
      st.paw = []; for (const [x, s, ph] of [[0.62, -1, 0], [0.62, 1, 0.45], [-0.72, -1, 2.7], [-0.72, 1, 3.15]]) { const sw = sn(g + ph) * 0.95, li = Math.max(0, cs(g + ph)), fr = x > 0, hp = X(x * st2, s * 0.2, -0.05), kn = X(x * st2 + sw * 0.34 + (fr ? 0.05 : -0.1), s * 0.21, -0.5 + li * 0.14), pw = X(x * st2 + sw * 0.86 + (fr ? 0 : 0.12) * li, s * 0.2, -1.12 + li * 0.42); limb(L, [hp, kn, pw], [0.25, 0.145, 0.085], 5, (l, f, u) => A.rgb(A.mix(A.mix(DK, MD, 0.1 + 0.9 * l), PL, u > 0.6 ? 0.5 : 0))); st.paw.push(pw); }
      // the tail: solid for as long as it can be
      const tl = [X(-0.9 * st2, 0, 0.1), ...tp.map((c, i) => [c[0], c[1], c[2] + 0.34 + 0.13 * i + 0.08 * sn(g - i)])]; limb(L, tl, [0.2, 0.44, 0.66, 0.52, 0], 7, TAILF);
      st.eye = [X(1.8 * st2, -0.27, 0.84), X(1.8 * st2, 0.27, 0.84)]; st.ear = [X(0.95 * st2, -0.46, 2.05), X(0.95 * st2, 0.46, 2.05)]; st.nose = X(2.5 * st2, 0, 0.5); st.at = p; st.T = T; st.back = [X(1.0, 0, 0.62), X(0.5, 0, 0.5), X(0, 0, 0.44 + 0.1 * bnd), X(-0.6, 0, 0.5), X(-0.95, 0, 0.28), ...tl.slice(1)];
      L.sort((m, n) => m.d - n.d); st.L = L; st.cut = shade(L);
    }
    // the fire along the sky: one tall sheet hung on the run, its folds staying where they were struck
    function sheet(ctx, I, h, front, o) {
      const st = I.st, n = o.n, rep = o.rep; let pa = st.a - 0.05 * TAU * TURNS, P = run(I, h, pa, 0.05), px = lean(pa); K.add(ctx);
      for (let i = 1; i <= n; i++) {
        const s = 0.05 + (i / n) * 0.95, a = st.a - s * TAU * TURNS, Q = run(I, h, a, s), sm = s - 0.5 / n, am = (a + pa) / 2, H = high(am, sm) * o.h, LN = lean(am), g = cl(sm * 9); if (o.r) { Q[0] = h.x + (Q[0] - h.x) * o.r; Q[1] = h.y + (Q[1] - h.y) * o.r; Q[2] += o.z; }
        if (i === 1 && o.r) { P[0] = h.x + (P[0] - h.x) * o.r; P[1] = h.y + (P[1] - h.y) * o.r; P[2] += o.z; }
        if (((P[1] + Q[1]) / 2 >= h.y) === front && H > 0.05) {
          const x0 = P[0], y0 = BY(P[1], P[2]), dx = Q[0] - x0, dy = BY(Q[1], Q[2]) - y0, ux = LN[0] * g * o.h + sn(am * 3 + st.t) * 0.16, uy = -H * C + LN[1] * S * g * o.h, img = V.tex(o.tex, o.col[Math.min(o.col.length - 1, Math.floor(sm * o.col.length))]), N = img.width, f0 = ((((-am * rep) % 1) + 1) % 1), sw = Math.min(0.3, ((pa - a) * rep)), sx = Math.min(f0, 1 - sw) * N;
          ctx.save(); ctx.globalAlpha = o.al * cl(s * 10) * Math.pow(1 - s, 0.6) * (0.85 + 0.15 * sn(st.t * 2.3 + am * 6)); ctx.transform(dx, dy, -ux, -uy, x0 + ux, y0 + uy); ctx.drawImage(img, sx, 0, sw * N, N, 0, 0, 1.03, 1.06); ctx.restore();
        }
        P = Q; pa = a;
      }
      K.norm(ctx);
    }
    // ---- the pieces its effects are made of
    {
      const wave = (x, L) => L.reduce((q, [f, a, p]) => q + a * Math.sin(TAU * f * x + p), 0);
      // aurora: rays standing on a bright hem, each its own height
      V.def('foxfire', (g, c, v, N) => { for (let i = 0; i < N; i += 2) { const x = i / N, b = Math.pow(cl(0.56 + wave(x, [[2, 0.2, 1], [5, 0.16, 2.2], [11, 0.15, 0.4], [23, 0.14, 5]])), 1.5), t = 0.04 + 0.42 * cl(0.5 + wave(x, [[3, 0.3, 0.5], [7, 0.2, 4], [17, 0.16, 1.1]])), hem = 0.9 + wave(x, [[1, 0.02, 0], [4, 0.018, 2]]), q = g.createLinearGradient(0, t * N, 0, hem * N + N * 0.05); q.addColorStop(0, V.rgba([150, 70, 255], 0)); q.addColorStop(0.3, V.rgba(A.mix([150, 80, 255], c, 0.3), 0.62 * b)); q.addColorStop(0.7, V.rgba(c, 0.85 * b + 0.14)); q.addColorStop(0.9, V.rgba(V.hot(c, 0.55), 0.55 + 0.4 * b)); q.addColorStop(0.945, V.rgba(V.hot(c, 0.4), 0.5)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.fillRect(i, t * N, 2, (hem + 0.05 - t) * N); } }, { size: 256 });
      V.def('violethem', (g, c, v, N) => { for (let i = 0; i < N; i += 2) { const x = i / N, b = Math.pow(cl(0.5 + wave(x, [[3, 0.26, 2], [8, 0.2, 0.7], [19, 0.18, 3]])), 2.2), q = g.createLinearGradient(0, 0, 0, N); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.55, V.rgba(c, 0.8 * b)); q.addColorStop(0.86, V.rgba(V.hot(c, 0.4), 0.9 * b)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.fillRect(i, 0, 2, N); } }, { size: 192 });
      // one ray gone up on its own
      V.def('skyray', (g, c, v, N) => { const m = N / 2; for (const [w, a] of [[0.46, 0.22], [0.3, 0.3], [0.16, 0.5], [0.05, 0.9]]) { const q = g.createLinearGradient(0, 0, 0, N); q.addColorStop(0, V.rgba([160, 90, 255], 0)); q.addColorStop(0.4, V.rgba(A.mix([160, 90, 255], c, 0.55), a * 0.5)); q.addColorStop(0.72, V.rgba(V.hot(c, w < 0.1 ? 0.7 : 0.1), a)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.ellipse(m, m, w * N, m, 0, 0, TAU); g.fill(); } }, { size: 128 });
      // where a paw came down
      V.def('pawlight', (g, c, v, N) => { const m = N / 2, B = (x, y, rx, ry, a) => { for (const [k, o, q] of [[1.5, 0.25, 0], [1, 0.9, 0.35], [0.5, 1, 0.85]]) { g.fillStyle = V.rgba(V.hot(c, q), o); g.beginPath(); g.ellipse(m + x * N, m + y * N, rx * N * k, ry * N * k, a, 0, TAU); g.fill(); } }; B(0, 0.14, 0.13, 0.1, 0); B(-0.2, -0.03, 0.05, 0.075, -0.4); B(-0.075, -0.16, 0.05, 0.08, -0.12); B(0.075, -0.16, 0.05, 0.08, 0.12); B(0.2, -0.03, 0.05, 0.075, 0.4); }, { size: 96 });
      V.def('foxspark', (g, c, v, N) => { const m = N / 2, q = g.createLinearGradient(0, 0, N, 0); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.6, V.rgba(c, 0.8)); q.addColorStop(0.92, V.rgba(V.hot(c, 0.9), 1)); q.addColorStop(1, V.rgba(c, 0)); g.strokeStyle = q; g.lineCap = 'round'; for (const [y, w, b] of [[0, 0.075, 0], [-0.14, 0.03, 0.18], [0.14, 0.03, -0.18]]) { g.lineWidth = N * w; g.beginPath(); g.moveTo(N * (y ? 0.36 : 0.04), m + y * N); g.quadraticCurveTo(N * 0.6, m + (y + b * 0.4) * N, N * 0.95, m); g.stroke(); } }, { size: 72 });
      // frozen air glittering: flat six-sided plates turning
      V.def('diamonddust', (g, c, v, N) => { const m = N / 2; g.translate(m, m); g.scale([1, 0.55, 0.2][v], 1); g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(cs(i / 6 * TAU) * m * 0.62, sn(i / 6 * TAU) * m * 0.62); g.closePath(); g.fillStyle = V.rgba(V.hot(c, 0.5), 0.85); g.fill(); g.lineWidth = N * 0.05; g.strokeStyle = '#ffffff'; g.stroke(); }, { vars: 3, size: 40 });
      V.def('icepillar', (g, c, v, N) => { const m = N / 2, q = g.createLinearGradient(0, 0, 0, N); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.5, V.rgba(V.hot(c, 0.6), 1)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; for (const [x, w, l] of [[0, 0.03, 1], [0.12, 0.014, 0.6], [-0.1, 0.012, 0.45]]) g.fillRect(m + x * N - w * N / 2, m - l * m, w * N, l * N); }, { size: 80 });
      // what the lights sound like on a radio: a note that slides down
      V.def('whistler', (g, c, v, N) => { g.lineCap = 'round'; for (let k = 0; k < 2; k++) for (let i = 0; i < 60; i++) { const f = (u) => [N * (0.06 + 0.86 * u), N * (0.5 + (k ? 0.08 : 0)) + Math.sin(TAU * (9 * u - 5.2 * u * u + v * 0.3) + k) * N * (0.05 + 0.2 * u) * (k ? 0.5 : 1)], u = i / 60, a = f(u), b = f(u + 1 / 60); g.strokeStyle = V.rgba(V.hot(c, 0.5), Math.sin(Math.PI * u) * (k ? 0.45 : 1)); g.lineWidth = N * 0.016; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }, { vars: 2, size: 144 });
      V.band('skysilk', 2, (g, w, N, c, i) => { for (let k = 0; k < 9; k++) { const f = (u) => Math.sin((u + i) / 2 * TAU + k * 0.42) * N * 0.17 + (k - 4) * N * 0.052, e = 1 - Math.abs(k - 4) / 5; g.strokeStyle = V.rgba(k % 3 === 1 ? V.hot(c, 0.55) : c, 0.18 + 0.55 * e * (k % 2 ? 0.6 : 1)); g.lineWidth = N * (k % 3 === 1 ? 0.012 : 0.045); g.beginPath(); g.moveTo(-w / 2, f(-0.5)); for (let q = 1; q <= 8; q++) g.lineTo(-w / 2 + (q / 8) * w, f(q / 8 - 0.5)); g.stroke(); } }, { size: 160 });
      // green light lying on snow, in soft ribs
      V.flip('snowsheen', 2, 224, (u, v, t, o, i) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return; const w = Math.sin(y * 13 + 3.6 * F.noise(x * 1.7 + 5, y * 1.7 + 2, i * 6 + 1) * TAU * 0.5), k = Math.pow(cl(w * 0.5 + 0.5), 2.4); o[0] = 0.28 + 0.34 * k; o[1] = (0.1 + 0.75 * k) * Math.pow(1 - r, 0.8); }, undefined, 1);
    }
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], GS = ['#c8fff0', '#4affb0', '#3ad0ff', '#a878ff'], tail = (I, h) => { const s = 0.06 + Math.random() * 0.8, a = I.st.a - s * TAU * TURNS, p = run(I, h, a, s); return p; }, on = (k) => (I, h) => { const p = tail(I, h); p[2] += Math.random() * k; return p; }, paw = (I, h) => (I.st.paw ? I.st.paw[(Math.random() * 4) | 0] : B(1)(I, h)), FX = (I, h) => I.st.at || B(2)(I, h);
    const lag = (s) => (I, h) => { const a = I.st.a - s * TAU * TURNS; return run(I, h, a, s); };
    const boVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { if (I.st.L && (I.st.at[1] >= h.y) === (pass === 'solidFront')) paint(ctx, I.st.L, null, 0); } },
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st; if (!st.L || (st.at[1] >= h.y) !== (pass === 'front')) return; K.add(ctx); ctx.globalAlpha = 0.42; paint(ctx, st.L, null, 0); ctx.globalAlpha = 1; ctx.lineCap = ctx.lineJoin = 'round'; for (const [w, a, c] of [[0.3, 0.12, GRN], [0.05, 0.4, '#ffffff']]) { ctx.strokeStyle = A.rgb(c, a); ctx.lineWidth = w; ctx.beginPath(); st.back.forEach((p, i) => { const q = PJ(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); } for (const p of st.ear) { const q = PJ(p); K.glow(ctx, GRN, q[0], q[1], 0.3, 0.5); } for (const p of st.eye) { if (dot(sub(p, st.at), CAMV) < 0.1) continue; const q = PJ(p); K.glow(ctx, '#7affd8', q[0], q[1], 0.26, 0.8); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(q[0], q[1], 0.055, 0, TAU); ctx.fill(); } K.norm(ctx); } },
      { lo: 1, kind: 'glow', side: -1, at: B(7), r: 6, color: '#1a8a78', alpha: 0.36, pulse: [0.08, 0.8] },
      { lo: 1, kind: 'glow', side: -1, at: B(10), r: 4.6, color: '#5a30c8', alpha: 0.34, pulse: [0.1, 0.6] },
      { lo: 1, kind: 'glow', side: -1, at: FX, r: 2.7, color: '#2ae0a0', alpha: 0.4 },
      // the tail
      { lo: 2, kind: 'draw', draw: (ctx, I, h, pass) => sheet(ctx, I, h, pass === 'front', { tex: 'foxfire', n: 66, rep: 0.62, h: 1.18, al: 0.95, col: ['#7affc0', '#4affb0', '#3affc8', '#3adcf0', '#5aa8ff', '#9a78ff'] }) },
      { lo: 2, hq: 1, kind: 'draw', draw: (ctx, I, h, pass) => sheet(ctx, I, h, pass === 'front', { tex: 'violethem', n: 40, rep: 0.5, h: 0.95, al: 0.7, r: 0.76, z: 0.7, col: ['#5affd8', '#6a9aff', '#a06aff', '#d060ff'] }) },
      { side: -1, lo: 2, at: on(0.2), rate: 9, prewarm: 1, life: [0.7, 1.3], speed: [0.5, 1.4], dir: 'up', tex: 'skyray', aspect: 0.2, size: [0.7, 1.9, 2.2], sj: [0.6, 1.5], alpha: [0, 0.85, 0], pick: ['#6affc0', '#4adcff', '#b08aff'] },
      { at: on(1.8), rate: 24, prewarm: 2, life: [0.9, 1.7], speed: [0.2, 0.9], dir: 'up', spread: 0.3, tex: 'foxspark', stretch: 0.2, maxLen: 0.6, size: [0.04, 0.09, 0.03], alpha: [0, 1, 0], pick: GS },
      // snow it brushes up, falling back
      { solid: 1, add: 0, at: on(0.5), rate: 20, prewarm: 1, life: [1, 1.7], speed: [0.5, 1.4], dir: 'up', spread: 0.7, acc: [0, 0, -2.4], tex: 'diamonddust', size: [0.04, 0.09, 0.05], sj: [0.5, 1.5], alpha: [0, 1, 0], pick: ['#e8fff8', '#b8f4e4'], rot: [0, TAU], spin: [-5, 5] },
      // its feet strike sparks, and leave prints on the air
      { at: paw, shape: { k: 'sphere', r: 0.1 }, rate: 44, life: [0.3, 0.7], speed: [1.4, 4], dir: (I) => (I.st.T ? I.st.T.map((v, i) => -v + (i === 2 ? 0.5 : 0)) : [0, 0, 1]), spread: 0.55, acc: [0, 0, -5], tex: 'foxspark', stretch: 0.13, maxLen: 1, size: [0.1, 0.11, 0.03], alpha: [1, 1, 0], pick: ['#ffffff', '#8affd0', '#4affb0'] },
      { at: (I, h) => { const p = FX(I, h); return [p[0], p[1], p[2] - 1.05]; }, rate: 5.4, prewarm: 2, life: [2, 2.6], tex: 'pawlight', flat: [0, 0.12], size: [0.15, 0.34, 0.36], alpha: [0.6, 1, 0.8, 0], pick: ['#8affd0', '#6affe0'], rot: [0, TAU] },
      { at: (I, h) => I.st.nose || FX(I, h), rate: 12, life: [0.5, 0.9], speed: [0.3, 0.9], dir: 'up', spread: 0.5, tex: 'diamonddust', size: [0.04, 0.1, 0.05], alpha: [0, 0.9, 0], pick: ['#d8fff4', '#ffffff'], rot: [0, TAU], spin: [-4, 4] },
      // the air is full of ice
      { local: 1, at: B(0), shape: box(-4.8, 4.8, -2.6, 2.2, 0.5, 12.4), rate: 26, prewarm: 3, life: [1.6, 2.8], speed: [0.1, 0.4], dir: 'down', tex: 'diamonddust', size: [0.03, 0.09, 0.03], sj: [0.5, 1.6], alpha: [0, 1, 0], pick: ['#ffffff', '#a8ffe4', '#c8b0ff'], rot: [0, TAU], spin: [-3, 3], twinkle: 1 },
      { local: 1, side: -1, at: B(0), shape: box(-5, 5, -2.4, 0, 3, 11), rate: 6, prewarm: 2, life: [0.9, 1.7], tex: 'icepillar', size: [0.5, 0.85, 0.7], sj: [0.6, 1.4], alpha: [0, 0.9, 0], pick: ['#b8ffe8', '#c0a0ff'] },
      { side: -1, at: on(2.2), rate: 1.6, prewarm: 1, life: [0.6, 0.9], tex: 'whistler', size: [0.7, 1.05, 1.15], alpha: [0, 0.95, 0], pick: ['#c8fff0', '#d0b0ff'], rot: [-0.5, 0.5] },
      // it is tied to you: silk of the same light off your hands and shoulders
      ...[-1, 1].map((s) => ({ kind: 'beam', tex: 'skysilk', tile: 3, scroll: 1.7, seg: 12, from: (I, h) => K.hand(h, s), mid: (I, h) => { const p = K.hand(h, s), t = I.st.t; return [p[0] + s * 1.5 + 0.4 * sn(t * 0.9 + s), p[1] - 1, p[2] + 1.4]; }, to: (I, h) => { const t = I.st.t; return [h.x + s * (3.5 + 0.4 * sn(t * 0.7 + s * 2)), h.y - 1.9, h.z + 5.4]; }, width: [0.18, 0.7, 1.1], color: ['#e0fff4', '#4affb0', '#7a6aff'], alpha: [0.95, 0.75, 0] })),
      ...[-1, 1].map((s) => ({ lo: 2, side: -1, kind: 'beam', tex: 'skysilk', tile: 3.6, scroll: 2, seg: 12, from: (I, h) => K.shoulder(h, s), mid: (I, h) => { const p = K.shoulder(h, s), d = K.dirs(h); return [p[0] - d.fx * 1.1 + d.rx * s * 0.5, p[1] - d.fy * 1.1 + d.ry * s * 0.5, p[2] - 1.1]; }, to: (I, h) => { const p = K.shoulder(h, s), d = K.dirs(h), m = 1.5 + 2 * I.st.mv; return [p[0] - d.fx * m + d.rx * s * 1.1, p[1] - d.fy * m + d.ry * s * 1.1, h.z + 0.6 + 1.2 * I.st.mv]; }, width: [0.5, 1.1, 1.5], color: ['#8affd0', '#3ad8c0', '#6a5aff'], alpha: [0.85, 0.7, 0] })),
      { at: B(2.4), shape: { k: 'body' }, rate: 18, life: [0.7, 1.3], speed: [0.3, 0.9], dir: 'up', tex: 'foxspark', stretch: 0.2, maxLen: 0.5, size: [0.03, 0.08, 0.03], alpha: [0, 0.95, 0], pick: GS },
      // light lying on the ground, and prints beside yours when you walk
      { ground: 1, local: 1, lo: 2, at: B(0.02), rate: 0.6, prewarm: 6, life: [4, 5], tex: 'snowsheen', size: [3.6, 4.5, 4.8], alpha: [0, 0.8, 0], pick: ['#2ae09a', '#2ac0d8', '#7a5af0'], rot: [-0.3, 0.3], spin: [-0.08, 0.08] },
      { ground: 1, at: (I, h) => [h.x + A.rnd(-1.3, 1.3), h.y + A.rnd(-0.5, 0.8), h.z + 0.03], rate: 7, life: [1.2, 1.9], tex: 'pawlight', size: [0.2, 0.42, 0.42], alpha: [0.4, 1, 0], pick: ['#8affd0', '#5ae0ff'], rot: [0, TAU], when: (I) => I.st.mv },
      ...[-1, 1].map((s) => ({ kind: 'trail', ribbon: 1, tex: 'skysilk', tile: 3, at: (I, h) => K.hand(h, s), time: 0.9, width: [0.3, 0.9, 1], color: ['#e0fff4', '#4affb0', '#7a5aff'], alpha: [0.95, 0.7, 0], when: (I) => I.st.mv })),
    ];
    SIG.borealis = {
      parts: { foxAt },
      vfx: boVfx,
      soft: 1,
      reach: { rx: 8, up: 19, dn: 6, mv: 5 },
      plateZ: 14.7,
      clearSolid: 0.9,
      occlude(ctx, I) { if (I.st.cut) { ctx.fillStyle = '#000'; ctx.fill(I.st.cut); } },
      view: { k: 0.57, y: -3 },
      init(I, st) { st.t = 0; st.up = 0; st.mv = 0; st.a = 2.2; st.gait = 0; st.vx = st.vy = 0; st.px = st.py = null; st.L = st.cut = st.at = st.T = st.paw = st.nose = null; },
      tint() { return { c: [60, 190, 150], k: 0.32, e: 0.08, ol: 1.5 }; },
      light() { return { r: 10.5, c: '#5affc0', f: 0.5, g: 0.35 }; },
      update(I, dt, h) { const st = I.st; st.t += dt; st.up = K.ease(Math.min(1, st.t / 1.2)); st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5); st.a = (st.a + dt * LAP * (0.9 + 0.22 * sn(st.a))) ; st.gait += dt * 11.5; if (st.px !== null && dt > 0) { const lim = (v) => Math.max(-9, Math.min(9, v)), k = Math.min(1, dt * 4); st.vx += (lim((h.x - st.px) / dt) * 0.3 - st.vx) * k; st.vy += (lim((h.y - st.py) / dt) * 0.3 - st.vy) * k; } st.px = h.x; st.py = h.y; fox(I, h); },
      ground(ctx, I, h) { const dk = dkn(h); ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 4.6); g.addColorStop(0, `rgba(18,70,72,${0.42 - 0.1 * dk})`); g.addColorStop(0.7, `rgba(12,44,58,${0.26 - 0.06 * dk})`); g.addColorStop(1, 'rgba(12,44,58,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, TAU); ctx.fill(); ctx.restore(); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // THUNDERHEAD — the storm finally found its master. In your raised hand is a bolt that was caught
  // and never let go: a spear of black storm glass, still live inside. The storm it came from is
  // wound round the top of it and spreads out flat above, the way the great ones do. It rains where
  // the cloud is, lightning walks round you, and red sprites jump off the top of it into the dark.
  // =====================================================================
  {
    const V = A.FX.V, F = K.surf, ELC = '#8fa8ff', LU = 5.6, LD = 3.5;
    // the zigzag of it: how far along from your hand, how far to the side, how wide there
    const ZZ = [[-LD, 0, 0.02], [-1.75, 0.42, 0.3], [-1.25, -0.34, 0.36], [0.75, 0.36, 0.34], [1.3, -0.4, 0.42], [3.1, 0.4, 0.38], [3.6, -0.36, 0.44], [LU, 0, 0]];
    const DK = A.hex('#05070f'), MD = A.hex('#46548c'), PL = A.hex('#d4e0ff'), glass = (l, f) => A.rgb(A.mix(A.mix(DK, MD, 0.06 + 0.94 * l * l), PL, 0.5 * Math.pow(l, 9) + 0.32 * Math.pow(1 - f, 3)));
    // the cloud: round the spear from low to high, then out flat along the top. [along, round, out, size, sideways]
    const CL = []; for (let i = 0; i < 12; i++) { const u = i / 11; CL.push([1.5 + u * 3.6, i * 2.4, 0.45 + 0.75 * u, 0.85 + 0.55 * u, 0]); } for (let i = 0; i < 9; i++) { const x = (i / 8) * 2 - 1; CL.push([LU - 0.25 + 0.2 * A.hash(i * 3.1), i * 1.7, 0.35, 1.3 - 0.45 * Math.abs(x), x * 2.75]); }
    function frame(I, h) {
      const st = I.st, H = K.hand(h, 1), D = nrm([-0.6 * st.sd, -0.22, 0.86 + 0.02 * sn(st.t * 1.3)]), W = nrm(cross(D, CAMV)), k = st.up; st.H = H; st.D = D; st.W = W;
      const P = ZZ.map(([l, s]) => add(add(H, D, l * k), W, s * k)), L = []; limb(L, P, ZZ.map((z) => z[2] * k), 4, glass, { flat: 0.5, ref: CAMV }); L.sort((a, b) => a.d - b.d); st.L = L; st.P = P; st.cut = shade(L); st.tip = P[P.length - 1]; st.butt = P[0];
      const N = nrm(cross(W, D)); st.C = CL.map(([l, a, r, s, x], i) => { const q = a + st.t * (x ? 0.12 : 0.42), g = K.ease(cl(st.t * 0.9 - 0.3 - i * 0.03)), c = add(add(add(H, D, l * k), W, cs(q) * r * (x ? 1 : 1.15)), N, sn(q) * r); c[0] += x * g + 0.1 * sn(st.t * 0.6 + i); return { p: c, s: s * g * (1 + 0.05 * sn(st.t * 1.1 + i * 2)), f: sn(q) > 0 || x !== 0, i }; });
    }
    function cloud(ctx, I, front, mode) {
      const st = I.st; if (mode === 'cut') { ctx.beginPath(); for (const c of st.C) { const q = PJ(c.p), r = c.s * 0.74; ctx.moveTo(q[0] + r, q[1]); ctx.arc(q[0], q[1], r, 0, TAU); } ctx.fill(); return; }
      if (mode === 'lit') { for (const c of st.C) { const v = st.fl * cl(1.3 - 0.5 * Math.hypot(c.p[0] - st.fp[0], c.p[2] - st.fp[2])); if (v < 0.03) continue; const q = PJ(c.p); K.glow(ctx, '#aab8ff', q[0], q[1], c.s * 1.15, 0.75 * v); } return; }
      for (const c of st.C) { if (c.f !== front || c.s < 0.02) continue; const q = PJ(c.p), s = c.s * 1.12, dk = dkn(I.h || {}); ctx.globalAlpha = 1; ctx.drawImage(V.tex('stormpuff', dk > 0.5 ? '#8c9ad8' : '#a8b4e4', c.i % 3), q[0] - s, q[1] - s, s * 2, s * 2); } ctx.globalAlpha = 1;
    }
    // ---- lightning: a line that cannot make up its mind, with others leaving it
    function strike(a, b, jit, n, forks) { const P = [a], out = [P]; for (let i = 1; i < n; i++) { const u = i / n, k = Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.08)) * jit, p = lerp3(a, b, u); P.push([p[0] + A.rnd(-k, k), p[1] + A.rnd(-k, k) * 0.6, p[2] + A.rnd(-k, k) * 0.35]); } P.push(b); for (let f = 0; f < forks; f++) { const i = 1 + ((Math.random() * (n - 2)) | 0), o = P[i], d = sub(b, a), g = [o]; let q = o; const sx = A.rnd(-1, 1); for (let j = 0; j < 4; j++) { q = [q[0] + d[0] * 0.07 + sx * A.rnd(0.2, 0.75), q[1] + d[1] * 0.07 + A.rnd(-0.3, 0.3), q[2] + d[2] * 0.09 * A.rnd(0.6, 1.4)]; g.push(q); } out.push(g); } return out; }
    function bolts(ctx, I, h, front) { const st = I.st; ctx.lineCap = 'round'; ctx.lineJoin = 'miter'; for (const b of st.B) { if ((b.y >= h.y) !== front) continue; const k = 1 - b.age / b.life, fl = (b.age * 30 | 0) % 3 === 1 ? 0.45 : 1; for (const [w, a, c] of [[0.62, 0.16, '#4a62ff'], [0.26, 0.42, '#7f98ff'], [0.09, 1, '#ffffff']]) b.L.forEach((P, j) => { ctx.strokeStyle = A.rgb(c, a * k * fl * (j ? 0.7 : 1)); ctx.lineWidth = w * b.w * (j ? 0.5 : 1); ctx.beginPath(); P.forEach((p, i) => { const q = PJ(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); }); } }
    // ---- the pieces its effects are made of
    {
      // storm cloud: heads of cauliflower, pale on top, nearly black underneath
      V.def('stormpuff', (g, c, v, N) => { const r = K.rng(23 + v * 31), m = N / 2, P = []; for (let i = 0; i < 46; i++) { const a = r() * TAU, d = Math.sqrt(r()) * m * 0.66, y = m + sn(a) * d * 0.84; P.push([m + cs(a) * d, y, m * (0.15 + 0.2 * r()) * (1.12 - 0.35 * Math.abs(y - m) / m)]); } P.sort((a, b) => b[1] - a[1]); for (const [x, y, s] of P) { const k = cl((y / N - 0.12) / 0.7), top = A.mix(A.mix([255, 255, 255], c, 0.3 + 0.7 * k), [14, 17, 40], 0.12 + 0.7 * k), low = A.mix(A.mix(c, [16, 20, 46], 0.5 + 0.4 * k), [8, 10, 28], 0.15), q = g.createRadialGradient(x - s * 0.18, y - s * 0.4, 0, x, y, s); q.addColorStop(0, A.rgb(top, 0.92)); q.addColorStop(0.45, A.rgb(A.mix(top, low, 0.45), 0.8)); q.addColorStop(0.75, A.rgb(low, 0.42)); q.addColorStop(1, A.rgb(low, 0)); g.fillStyle = q; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } }, { vars: 3, size: 176 });
      // rain seen as a hanging sheet
      V.band('rainshaft', 2, (g, w, N, c, i) => { const r = K.rng(8 + i * 19); for (let k = 0; k < 40; k++) { const y = (r() + r() - 1) * N * 0.47, l = w * (0.4 + 0.58 * r()), x = -w / 2 + (w - l) * r(), a = (0.35 + 0.6 * r()) * (1 - Math.abs(y) / N), q = g.createLinearGradient(x, 0, x + l, 0); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(1, V.rgba(V.hot(c, 0.5), a)); g.strokeStyle = q; g.lineWidth = N * (0.005 + 0.005 * r()); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); } }, { size: 224 });
      V.def('raincrown', (g, c, v, N) => { const m = N / 2; g.lineCap = 'round'; V.lit(g, c, N * 0.02, 0.8, (p) => p.ellipse(m, N * 0.72, m * 0.6, m * 0.24, 0, 0, TAU)); for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI, x = m + cs(a) * m * 0.6, y = N * 0.72 + sn(a) * m * 0.12, l = N * (0.2 + 0.16 * A.hash(i * 3.3 + v)); g.strokeStyle = V.rgba(V.hot(c, 0.6), 0.9); g.lineWidth = N * 0.018; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cs(a) * l * 0.2, y - l * 0.6, x + cs(a) * l * 0.55, y - l); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + cs(a) * l * 0.7, y - l * 1.15, N * 0.018, 0, TAU); g.fill(); } }, { vars: 2, size: 80 });
      // the mark lightning leaves: branches, and branches of branches
      V.def('lichtenberg', (g, c, v, N) => { const m = N / 2, r = K.rng(301 + v * 77), S0 = []; for (let a = 0; a < 7; a++) S0.push([m, m, (a / 7) * TAU + r() * 0.5, 1]); g.lineCap = 'round'; while (S0.length) { let [x, y, a, w] = S0.pop(); const n = Math.round(4 + 9 * w); for (let i = 0; i < n; i++) { a += (r() - 0.5) * 0.95; const l = N * 0.031 * (0.5 + 0.8 * r()), x2 = x + cs(a) * l, y2 = y + sn(a) * l, d = Math.hypot(x2 - m, y2 - m) / m; if (d > 0.96) break; const k = w * (1 - i / n * 0.6); V.lit(g, c, N * 0.0062 * (0.3 + k), (0.35 + 0.65 * k) * (1 - d * 0.55), (p) => { p.moveTo(x, y); p.lineTo(x2, y2); }); if (w > 0.2 && r() < 0.36) S0.push([x2, y2, a + (r() < 0.5 ? -1 : 1) * (0.5 + 0.5 * r()), w * 0.52]); x = x2; y = y2; } } }, { vars: 3, size: 288 });
      // a red sprite: a bell of light over the storm, with its tendrils hanging down
      V.def('redsprite', (g, c, v, N) => { const m = N / 2, r = K.rng(55 + v * 11); let q = g.createRadialGradient(m, N * 0.24, 0, m, N * 0.24, N * 0.3); q.addColorStop(0, V.rgba(V.hot(c, 0.6), 0.9)); q.addColorStop(0.4, V.rgba(c, 0.5)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.ellipse(m, N * 0.24, N * 0.34, N * 0.17, 0, 0, TAU); g.fill(); g.lineCap = 'round'; for (let i = 0; i < 13; i++) { const u = (i / 12) * 2 - 1, x0 = m + u * N * 0.24, l = N * (0.34 + 0.36 * r()) * (1 - 0.35 * Math.abs(u)); q = g.createLinearGradient(0, N * 0.25, 0, N * 0.27 + l); q.addColorStop(0, V.rgba(V.hot(c, 0.4), 0.85)); q.addColorStop(1, V.rgba(A.mix(c, [110, 60, 255], 0.7), 0)); g.strokeStyle = q; g.lineWidth = N * (0.01 + 0.014 * r()); g.beginPath(); g.moveTo(x0, N * 0.25); g.bezierCurveTo(x0 + u * N * 0.05, N * 0.25 + l * 0.4, x0 + u * N * 0.13 + (r() - 0.5) * N * 0.06, N * 0.25 + l * 0.7, x0 + u * N * 0.1, N * 0.27 + l); g.stroke(); } for (let i = 0; i < 9; i++) { const u = (i / 8) * 2 - 1; g.strokeStyle = V.rgba(c, 0.6); g.lineWidth = N * 0.008; g.beginPath(); g.moveTo(m + u * N * 0.2, N * 0.18); g.lineTo(m + u * N * 0.3, N * (0.03 + 0.07 * Math.abs(u))); g.stroke(); } }, { vars: 2, size: 176 });
      // blue fire that stands on anything sharp
      V.def('elmofire', (g, c, v, N) => { const m = N / 2, r = K.rng(5 + v * 7); g.lineCap = 'round'; for (let i = 0; i < 19; i++) { const a = -Math.PI / 2 + ((i / 18) - 0.5) * 2.2, l = N * (0.24 + 0.22 * r()), q = g.createLinearGradient(m, N * 0.8, m + cs(a) * l, N * 0.8 + sn(a) * l * 1.6); q.addColorStop(0, V.rgba(V.hot(c, 0.9), 0.9)); q.addColorStop(0.4, V.rgba(c, 0.6)); q.addColorStop(1, V.rgba(c, 0)); g.strokeStyle = q; g.lineWidth = N * 0.014; g.beginPath(); g.moveTo(m, N * 0.8); g.quadraticCurveTo(m + cs(a) * l * 0.3, N * 0.8 + sn(a) * l * 0.9, m + cs(a) * l, N * 0.8 + sn(a) * l * 1.6); g.stroke(); } }, { vars: 3, size: 96 });
      // a small forked spark
      V.def('ionspark', (g, c, v, N) => { const r = K.rng(71 + v * 3), P = [[0.04, 0.5]]; for (let i = 1; i < 6; i++) P.push([0.04 + i * 0.18, 0.5 + (r() - 0.5) * 0.4]); g.lineJoin = 'miter'; V.lit(g, c, N * 0.035, 1, (p) => { P.forEach((q, i) => (i ? p.lineTo(q[0] * N, q[1] * N) : p.moveTo(q[0] * N, q[1] * N))); p.moveTo(P[2][0] * N, P[2][1] * N); p.lineTo((P[2][0] + 0.14) * N, (P[2][1] + (v ? 0.3 : -0.3)) * N); }); }, { vars: 4, size: 72 });
      // ball lightning: a slow thing with a storm of its own inside it
      V.def('balllight', (g, c, v, N) => { const m = N / 2, r = K.rng(90 + v * 13), q = g.createRadialGradient(m, m, 0, m, m, m); q.addColorStop(0, V.rgba(V.hot(c, 0.8), 0.95)); q.addColorStop(0.3, V.rgba(c, 0.55)); q.addColorStop(0.52, V.rgba(V.hot(c, 0.4), 0.7)); q.addColorStop(0.58, V.rgba(c, 0.2)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.arc(m, m, m, 0, TAU); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = N * 0.016; for (let i = 0; i < 6; i++) { let a = r() * TAU, d = 0; g.beginPath(); g.moveTo(m, m); while (d < m * 0.54) { d += m * 0.13; a += (r() - 0.5) * 1.1; g.lineTo(m + cs(a) * d, m + sn(a) * d); } g.stroke(); } }, { vars: 3, size: 96 });
      V.def('thunderring', (g, c, v, N) => { const m = N / 2, r = K.rng(33); g.translate(m, m); for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU, a2 = ((i + 1) / 72) * TAU, k = m * (0.86 + 0.09 * r()); g.strokeStyle = V.rgba(V.hot(c, 0.5), 0.35 + 0.65 * r()); g.lineWidth = N * (0.008 + 0.014 * r()); g.beginPath(); g.moveTo(cs(a) * k, sn(a) * k); g.lineTo(cs(a2) * k, sn(a2) * k); g.stroke(); g.strokeStyle = V.rgba(c, 0.2); g.lineWidth = N * 0.012; g.beginPath(); g.moveTo(cs(a) * k, sn(a) * k); g.lineTo(cs(a) * m * 0.55, sn(a) * m * 0.55); g.stroke(); } }, { size: 176 });
      V.def('hailstone', (g, c, v, N) => { const m = N / 2, q = g.createRadialGradient(m * 0.7, m * 0.6, 0, m, m, m * 0.8); q.addColorStop(0, '#ffffff'); q.addColorStop(0.55, '#b4c4ec'); q.addColorStop(1, '#4a5a92'); g.fillStyle = q; g.beginPath(); for (let i = 0; i < 7; i++) g.lineTo(m + cs(i / 7 * TAU) * m * (0.62 + 0.16 * A.hash(i + v * 7)), m + sn(i / 7 * TAU) * m * (0.62 + 0.16 * A.hash(i * 3 + v))); g.closePath(); g.fill(); }, { vars: 2, size: 32 });
      V.def('rainring', (g, c, v, N) => { const m = N / 2; V.lit(g, c, N * 0.02, 0.9, (p) => p.arc(m, m, m * 0.82, 0, TAU)); V.lit(g, c, N * 0.012, 0.5, (p) => p.arc(m, m, m * 0.5, 0, TAU)); }, { size: 72 });
    }
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], EL = ['#ffffff', '#a8b8ff', '#6a82ff'], tip = (I, h) => I.st.tip || B(10)(I, h), butt = (I, h) => I.st.butt || B(3)(I, h), pf = (lo) => (I, h) => { const L = I.st.C; if (!L) return B(9)(I, h); const c = L[lo ? (Math.random() * 7) | 0 : (Math.random() * L.length) | 0]; return [c.p[0] + A.rnd(-0.5, 0.5), c.p[1], c.p[2] - c.s * 0.5]; }, along = (I, h) => { const P = I.st.P; if (!P) return B(6)(I, h); const i = (Math.random() * (P.length - 1)) | 0; return lerp3(P[i], P[i + 1], Math.random()); }, hit = (I, h) => (I.st.G ? I.st.G : B(0)(I, h)), wh = (I) => (I.st.hit > 0 ? 1 : 0), side = (I) => I.st.sd || 1;
    const thVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const st = I.st, f = pass === 'solidFront'; if (!st.L) return; st.h = h; if (!f) cloud(ctx, I, false); paint(ctx, st.L, f, h.y); if (!f) cloud(ctx, I, true); } },
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st, f = pass === 'front'; if (!st.P) return; K.add(ctx); if (!f) cloud(ctx, I, false, 'lit'); // what is still alive inside it
        ctx.lineJoin = 'miter'; ctx.lineCap = 'round'; const n = st.P.length, ch = 0.7 + 0.3 * sn(st.t * 9) + st.fl; for (let i = 0; i < n - 1; i++) { const a = st.P[i], b = st.P[i + 1]; if (((a[1] + b[1]) / 2 >= h.y) !== f || i === n - 2) continue; const p = PJ(a), q = PJ(b); for (const [w, o, c] of [[0.42, 0.3, '#4a62ff'], [0.07, 0.95, '#ffffff']]) { ctx.strokeStyle = A.rgb(c, Math.min(1, o * ch)); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); } } bolts(ctx, I, h, f); K.norm(ctx); } },
      { lo: 1, kind: 'glow', side: -1, at: (I, h) => { const p = tip(I, h); return [p[0], p[1], p[2] - 1.2]; }, r: 5.4, color: '#2c3cc0', alpha: 0.42, pulse: [0.12, 2.1] },
      { lo: 1, kind: 'glow', side: -1, at: (I, h) => [h.x + side(I) * 1.6, h.y - 0.6, h.z + 3], r: 4, color: '#3a48b8', alpha: 0.26 },
      // the rain under it, slanting the way the wind goes
      ...[[-4.3, -0.9], [-2.9, 0.5], [-1.5, -1.5], [0.4, -1.8]].map(([x, y], i) => ({ lo: 2, side: y > 0 ? 1 : -1, kind: 'beam', tex: 'rainshaft', tile: 4.4, scroll: 15 + i, seg: 8, from: (I, h) => { const p = tip(I, h); return [p[0] + side(I) * (x + 2.4), h.y + y - 0.6, p[2] - 0.8]; }, to: (I, h) => [h.x + side(I) * (x + 0.7), h.y + y, h.z + 0.05], width: [1.9, 2.3, 2.5], color: ['#a4b8ff', '#c4d2ff', '#e4ecff'], alpha: [0.2, 1, 0.95, 0.1] })),
      { at: (I, h) => [h.x - side(I) * 1.6, h.y - 0.2, h.z + 0.05], shape: { k: 'fn', fn: () => [[A.rnd(-2.8, 2.6), A.rnd(-1.8, 1.8), 0.05], null] }, rate: 26, prewarm: 1, life: [0.25, 0.42], tex: 'raincrown', size: [0.06, 0.24, 0.3], sj: [0.6, 1.5], alpha: [0.9, 0.9, 0], pick: EL },
      { ground: 1, at: (I, h) => [h.x - side(I) * 1.4, h.y, h.z + 0.02], shape: { k: 'disk', r: 3.2 }, rate: 15, prewarm: 1, life: [0.6, 1.1], tex: 'rainring', size: [0.06, 0.4, 0.62], sj: [0.6, 1.5], alpha: [0.9, 0.6, 0], pick: EL },
      { solid: 1, add: 0, at: pf(0), rate: 13, prewarm: 1, life: [0.7, 0.9], speed: [5, 8], dir: (I) => [side(I) * 0.18, 0, -1], acc: [0, 0, -9], tex: 'hailstone', size: [0.06, 0.09, 0.09], sj: [0.6, 1.7], alpha: [0, 1, 1], color: ['#ffffff'], rot: [0, TAU], spin: [-6, 6] },
      // off the top of it, into the dark
      { side: -1, at: (I, h) => { const p = tip(I, h); return [p[0], p[1], p[2] + 1.1]; }, shape: box(-2.3, 2.3, -0.3, 0.3, -0.2, 0.3), rate: 1.7, prewarm: 1, life: [0.4, 0.65], speed: [0.4, 0.9], dir: 'up', tex: 'redsprite', size: [0.95, 1.5, 1.65], sj: [0.7, 1.2], alpha: [0, 1, 0.8, 0], pick: ['#ff3a6a', '#ff4a48'] },
      // where it is sharp, it burns blue
      ...[[tip, 0.8], [butt, 0.6]].map(([p, s]) => ({ at: p, rate: 15, life: [0.12, 0.26], tex: 'elmofire', size: [0.7 * s, 1.2 * s, 0.9 * s], alpha: [0.8, 1, 0], pick: ['#a8b8ff', '#8a78ff'], rot: [-2.6, 2.6] })),
      { at: (I, h) => K.hand(h, Math.random() < 0.5 ? 1 : -1), shape: { k: 'sphere', r: 0.25 }, rate: 14, life: [0.14, 0.28], tex: 'elmofire', size: [0.4, 0.75, 0.5], alpha: [0.8, 1, 0], pick: ['#a8b8ff', '#8a78ff'], rot: [-1, 1] },
      { at: along, shape: { k: 'sphere', r: 0.25 }, rate: 34, life: [0.1, 0.24], speed: [0.5, 2.5], dir: 'out', tex: 'ionspark', size: [0.12, 0.34, 0.2], sj: [0.6, 1.7], alpha: [1, 1, 0], pick: EL, rot: [0, TAU] },
      // where it strikes
      { ground: 1, at: hit, rate: 15, life: [0.7, 1.1], tex: 'lichtenberg', size: [0.7, 1.45, 1.55], sj: [0.7, 1.2], alpha: [1, 0.8, 0], pick: EL, rot: [0, TAU], when: wh },
      { ground: 1, at: hit, rate: 14, life: [0.4, 0.55], tex: 'thunderring', size: [0.3, 1.9, 2.5], alpha: [1, 0.6, 0], pick: ['#c8d4ff', '#8a9cff'], rot: [0, TAU], when: wh },
      { at: hit, rate: 260, life: [0.3, 0.7], speed: [2.5, 7], dir: 'up', spread: 0.8, acc: [0, 0, -11], tex: 'ionspark', stretch: 0.1, maxLen: 0.8, size: [0.12, 0.12, 0.05], alpha: [1, 1, 0], pick: EL, when: wh },
      { lo: 1, at: hit, rate: 30, life: [0.12, 0.2], tex: 'soft', size: [1.6, 2.4], alpha: [0.9, 0], pick: ['#6a80ff'], when: wh },
      { solid: 1, add: 0, at: hit, rate: 110, life: [0.4, 0.8], speed: [2, 5], dir: 'up', spread: 0.8, acc: [0, 0, -11], tex: 'hailstone', size: [0.07, 0.12, 0.08], sj: [0.6, 1.6], alpha: [1, 1, 0], color: ['#ffffff'], rot: [0, TAU], spin: [-8, 8], when: wh },
      // it goes to ground under you, and through you on the way
      { ground: 1, local: 1, at: B(0.02), rate: 1.5, prewarm: 2, life: [1.1, 1.6], tex: 'lichtenberg', size: [2, 3.6, 3.9], alpha: [0, 0.8, 0.25, 0], pick: ['#8a9cff', '#6a7cff'], rot: [0, TAU] },
      { at: B(2.4), shape: { k: 'body' }, rate: 28, life: [0.08, 0.2], tex: 'ionspark', size: [0.16, 0.36, 0.2], sj: [0.6, 1.5], alpha: [1, 1, 0], pick: EL, rot: [0, TAU] },
      // two balls of it, wandering
      { kind: 'orbit', at: B(2.6), n: 2, r: 3.6, speed: 0.55, bob: [0.7, 1.1], tilts: [0.12, -0.16], draw: (ctx, p, i, I) => { const t = I.st.t, q = PJ(p), s = 0.62 + 0.08 * sn(t * 7 + i * 2); K.add(ctx); ctx.globalAlpha = 0.95; ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(((t * 14) | 0) * 1.9); ctx.drawImage(V.tex('balllight', i ? '#b08aff' : '#8aa4ff', ((t * 14) | 0) % 3), -s, -s, s * 2, s * 2); ctx.restore(); K.norm(ctx); }, trail: { time: 0.5, width: [0.22, 0], color: ['#c8d4ff', '#5a6aff'], alpha: [0.8, 0] } },
      { hq: 1, at: pf(0), rate: 3, life: [0.1, 0.2], tex: 'ionspark', size: [0.5, 1, 0.8], alpha: [1, 1, 0], pick: EL, rot: [0, TAU] },
      // the storm pulls at everything as you walk
      ...[-1, 1].map((s) => ({ lo: 2, kind: 'trail', ribbon: 1, tex: 'rainshaft', tile: 3.6, at: (I, h) => { const p = s > 0 ? tip(I, h) : butt(I, h); return [p[0], p[1], p[2] - 0.3]; }, time: 0.8, width: [0.4, 1.5, 1.9], color: ['#ffffff', '#8ea4ff', '#4a5ae0'], alpha: [0.95, 0.7, 0], when: (I) => I.st.mv })),
      { at: B(0.1), shape: { k: 'disk', r: 0.8 }, rate: 24, life: [0.25, 0.5], tex: 'raincrown', size: [0.15, 0.5, 0.6], alpha: [1, 0.9, 0], pick: EL, when: (I) => I.st.mv },
    ];
    SIG.thunderhead = {
      vfx: thVfx,
      soft: 1,
      reach: { rx: 8, up: 20, dn: 6, mv: 5 },
      plateZ: 14.6,
      clearSolid: 0,
      occlude(ctx, I) { if (!I.st.cut) return; ctx.fillStyle = '#000'; ctx.fill(I.st.cut); cloud(ctx, I, null, 'cut'); },
      view: { k: 0.57, y: -3 },
      init(I, st) { st.t = 0; st.up = 0; st.mv = 0; st.sd = 1; st.want = 1; st.fl = 0; st.fp = [0, 0, 0]; st.nx = 0.5; st.sm = 0; st.hit = 0; st.B = []; st.G = st.L = st.cut = st.C = st.P = st.tip = st.butt = null; },
      tint() { return { c: [96, 112, 196], k: 0.36, e: 0.06, ol: 1.7 }; },
      light(I) { return { r: 10.5, c: '#a8b8ff', f: 0.42 + 0.5 * Math.min(1, I.st.fl || 0), g: 0.3 }; },
      update(I, dt, h) {
        const st = I.st, d = K.dirs(h); I.h = h; st.t += dt; st.up = K.ease(Math.min(1, st.t / 0.7)); st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5); if (Math.abs(d.rx) > 0.35) st.want = Math.sign(d.rx); st.sd += (st.want - st.sd) * Math.min(1, dt * 5); frame(I, h);
        for (const b of st.B) b.age += dt; st.B = st.B.filter((b) => b.age < b.life); st.fl = Math.max(0, st.fl - dt * 3.4); st.hit -= dt; st.nx -= dt; st.sm -= dt; if (st.t < 0.9) return;
        if (st.nx <= 0) { st.nx = A.rnd(0.32, 0.85); const c = st.C[(Math.random() * 7) | 0].p, out = Math.random() < 0.62 ? -st.want : st.want, G = [h.x + out * A.rnd(1.9, 4.5), h.y + A.rnd(-1.6, 1.9), h.z + 0.03]; st.B.push({ L: strike(c, G, 0.85, 11, 4), age: 0, life: A.rnd(0.2, 0.32), w: 1, y: G[1] }); st.G = G; st.hit = 0.07; st.fl = 1; st.fp = c; }
        if (st.sm <= 0) { st.sm = A.rnd(0.07, 0.16); const b = st.butt; st.B.push({ L: strike(b, [b[0] + A.rnd(-0.9, 0.9), b[1] + A.rnd(-0.6, 0.9), h.z + 0.03], 0.4, 7, 1), age: 0, life: 0.12, w: 0.5, y: b[1] }); if (Math.random() < 0.5) { const a = st.C[(Math.random() * st.C.length) | 0].p, q = st.C[(Math.random() * st.C.length) | 0].p; st.B.push({ L: strike(a, q, 0.5, 8, 2), age: 0, life: 0.13, w: 0.42, y: h.y - 1 }); if (st.fl < 0.35) { st.fl = 0.45; st.fp = a; } } }
      },
      ground(ctx, I, h) { const dk = dkn(h), s = I.st.sd || 1; ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(-s * 0.8, 0, 0.2, -s * 0.8, 0, 4.6); g.addColorStop(0, `rgba(10,14,40,${0.62 - 0.1 * dk})`); g.addColorStop(0.65, `rgba(10,14,40,${0.42 - 0.08 * dk})`); g.addColorStop(1, 'rgba(10,14,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(-s * 0.8, 0, 4.6, 0, TAU); ctx.fill(); ctx.restore(); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // CELESTINE — wings cut from the morning sky. They were inside a stone. It has come open behind you,
  // a rough grey half to each side, and the sky was in it: blue crystal as long as your arm, small
  // clouds, larks. It pours out over the edge and down round your feet, and pieces of the break
  // still hang in the air between the halves, trying to find how they went together.
  // =====================================================================
  {
    const V = A.FX.V, F = K.surf, SKY = '#8fd0ff', ROSE = '#ffb8dc', NR = 15, RX = 1.7, RY = 2.55;
    const rock = (k) => (l, f) => A.rgb(A.mix(A.mix([20, 24, 34], [128, 134, 150], 0.08 + 0.92 * l), [190, 198, 214], k * l)), RK = rock(0), RK2 = rock(0.5);
    const DK = A.hex('#1d57b0'), MD = A.hex('#7cc4fb'), PL = A.hex('#ffffff'), RD = A.hex('#b0508c'), RM = A.hex('#ffb4da');
    const cry = (rose, k = 0) => (l, f, u) => A.rgb(A.mix(A.mix(rose ? RD : DK, rose ? RM : MD, cl(0.04 + 1.1 * l * l + k + 0.25 * u)), PL, 0.75 * Math.pow(l, 3) * (0.25 + u) + 0.3 * Math.pow(1 - f, 3))), BOWL = (l, f) => A.rgb(A.mix(A.hex('#081c46'), A.hex('#2f74cc'), l)), BAND = [(l) => A.rgb(A.mix([64, 70, 86], [214, 220, 232], l)), (l) => A.rgb(A.mix([70, 110, 170], [226, 244, 255], l)), (l) => A.rgb(A.mix([16, 44, 96], [84, 150, 220], l))];
    // what grows in each half: where on the inside, how long, how thick, a rose one now and then
    const CR = []; for (let i = 0; i < 19; i++) { const g = i / 19, a = i * 2.39996 + 0.4, d = 0.1 + 0.72 * Math.sqrt(g); CR.push([a, d, 1.15 + 1.15 * A.hash(i * 5.3), 0.17 + 0.15 * A.hash(i * 2.9), i % 6 === 4, 0]); }
    // and the long ones that stand out past the edge, up and outward, like the feathers of a wing
    for (let i = 0; i < 8; i++) CR.push([1.72 - i * 0.3, 0.8, [1.7, 2.3, 2.7, 2.6, 2.3, 2, 1.7, 1.3][i], 0.24 - 0.01 * i, i === 3 || i === 6, 1]);
    const EDG = Array.from({ length: NR }, (_, i) => 1 + 0.17 * (A.hash(i * 7.7) - 0.5) + (i % 2 ? 0.05 : -0.03)), JG = Array.from({ length: NR }, (_, i) => 0.22 * (A.hash(i * 3.1) - 0.5));
    // the pieces of the break: how far across from one half to the other, how high, how big
    const SH = [[-0.8, 0.1, 0.3], [-0.5, 0.5, 0.42], [-0.18, 0.75, 0.3], [0.12, 0.72, 0.5], [0.42, 0.55, 0.32], [0.74, 0.16, 0.38], [-0.28, 1.35, 0.2], [0.3, 1.3, 0.24]];
    function half(I, h, s) {
      const st = I.st, t = st.t, op = st.up, sw = 0.16 * sn(t * 0.55 + s) - s * 0.42 - 0.22 * st.yw, O = [h.x + s * (0.7 + 2.1 * op), h.y - 0.75, h.z + 4.6 + 0.16 * sn(t * 0.8 + s * 0.9)];
      const N = nrm([sn(sw), C * cs(sw), S * cs(sw)]), ro = s * (0.2 + 0.03 * sn(t * 0.7)), U0 = [0, -S, C], R0 = nrm(cross(U0, N)), U1 = cross(N, R0), U = add(U1.map((v) => v * cs(ro)), R0, sn(ro)), R = nrm(cross(U, N)), pt = (x, y, z) => [0, 1, 2].map((q) => O[q] + R[q] * x + U[q] * y + N[q] * z);
      const lp = (k, z, j0) => { let j = Math.round(j0); const a = (j / NR) * TAU, e = EDG[((j % NR) + NR) % NR]; return pt(cs(a) * RX * k * e, sn(a) * RY * k * e * (1 - 0.1 * sn(a)), z + JG[((j % NR) + NR) % NR] * (k > 0.8 ? 1 : 0.3)); }, L = [], back = pt(0, 0, -6), mid = pt(0, 0, -0.4), G = [];
      for (let j = 0; j < NR; j++) { const j2 = j + 1; for (const [k0, z0, k1, z1] of [[1, 0, 1.03, -0.55], [1.03, -0.55, 0.86, -1.25], [0.86, -1.25, 0.4, -1.85]]) face(G, [lp(k0, z0, j), lp(k0, z0, j2), lp(k1, z1, j2), lp(k1, z1, j)], mid, z0 ? RK : RK2); }
      const n0 = G.length; for (let j = 0; j < NR; j++) { const j2 = j + 1; face(G, [lp(0.84, 0.08, j), lp(0.84, 0.08, j2), lp(0.5, -0.8, j2), lp(0.5, -0.8, j)], back, BOWL); face(G, [lp(0.5, -0.8, j), lp(0.5, -0.8, j2), pt(0, 0, -1.2)], back, BOWL); [[1, 0, 0.945], [0.945, 0.05, 0.895], [0.895, 0.07, 0.84]].forEach(([k0, z0, k1], i) => face(G, [lp(k0, z0, j), lp(k0, z0, j2), lp(k1, z0 + 0.03, j2), lp(k1, z0 + 0.03, j)], back, BAND[i])); }
      const X = []; st.pts[s] = []; for (const [a0, d, l, w, rose, out] of CR) { const a = out && s > 0 ? Math.PI - a0 : a0, bx = cs(a) * RX * d, by = sn(a) * RY * d, bz2 = out ? -0.35 : -1.1 + 1.1 * d * d, D = out ? nrm(add(add(N.map((v) => v * 0.28), R, cs(a)), U, sn(a) * 1.15)) : nrm(add(add(N.map((v) => v * 0.62), R, -bx * 0.36 + 0.3 * sn(a0 * 5)), U, -by * 0.2 + 0.34)), g = K.ease(cl(op * 1.7 - d * 0.6)), b = pt(bx, by, bz2 - 0.1), Q = [b, add(b, D, l * 0.72 * g), add(b, D, l * g)]; limb(X, Q, [w, w * 1.04, 0], 6, cry(rose)); st.pts[s].push([Q[2], rose]); }
      X.sort((a, b) => a.d - b.d); L.push({ d: 0, y: O[1], F: G }, ...X); st.O[s] = O; st.N[s] = N; st.lip[s] = (u) => lp(0.92, 0.1, NR * (0.75 + u * 0.17)); st.top[s] = pt(0, 2.3, 0.1); st.cor[s] = pt(0, 0, -0.5); st.rim[s] = Array.from({ length: NR + 1 }, (_, j) => lp(0.92, 0.1, j)); return L;
    }
    function shards(I, h) {
      const st = I.st, t = st.t, L = [], br = 0.5 + 0.5 * sn(t * 0.62), a = st.top[-1], b = st.top[1]; st.sh = [];
      SH.forEach(([x, z, r], i) => { const u = (x * (1.02 - 0.2 * br) + 1) / 2, c = lerp3(a, b, u); c[2] += z * (1 - 0.35 * br) * 1.1 - 0.5 + 0.12 * sn(t * 1.1 + i * 2); c[1] += 0.2 * sn(i * 4); const q = t * (0.3 + 0.2 * A.hash(i)) * (i % 2 ? 1 : -1) + i, D = nrm([sn(q) * 0.8, cs(q) * 0.5, 0.75]), k = r * st.up * 1.15; limb(L, [add(c, D, -k * 1.3), add(c, D, -k * 0.2), add(c, D, k * 0.45), add(c, D, k * 1.5)], [0, k * 0.72, k * 0.6, 0], 5, i % 3 === 1 ? RK2 : cry(i === 4, 0.05)); st.sh.push(c); });
      L.sort((m, n) => m.d - n.d); return L;
    }
    // ---- the pieces its effects are made of
    {
      // the morning sky, running like water: blue going to rose, and small clouds carried down in it
      V.band('skyfall', 2, (g, w, N, c, i) => { const r = K.rng(14 + i * 29), q = g.createLinearGradient(0, -N / 2, 0, N / 2); q.addColorStop(0, 'rgba(120,196,255,0)'); q.addColorStop(0.2, 'rgba(110,190,255,0.6)'); q.addColorStop(0.5, 'rgba(178,220,255,0.78)'); q.addColorStop(0.78, 'rgba(255,190,224,0.62)'); q.addColorStop(1, 'rgba(255,190,224,0)'); g.fillStyle = q; g.fillRect(-w / 2 - 1, -N / 2, w + 2, N); for (let k = 0; k < 4; k++) { const x = (r() - 0.5) * w * 0.7, y = (r() - 0.5) * N * 0.55, s = N * (0.05 + 0.05 * r()); for (let j = 0; j < 7; j++) { const x2 = x + (j - 3) * s * 0.62, y2 = y - s * 0.5 * Math.sin(Math.PI * (j + 0.5) / 7), s2 = s * (0.5 + 0.5 * Math.sin(Math.PI * (j + 0.5) / 7)), z = g.createRadialGradient(x2, y2 - s2 * 0.3, 0, x2, y2, s2); z.addColorStop(0, 'rgba(255,255,255,0.85)'); z.addColorStop(1, 'rgba(255,240,250,0)'); g.fillStyle = z; g.beginPath(); g.arc(x2, y2, s2, 0, TAU); g.fill(); } } for (let k = 0; k < 9; k++) { const y = (k / 8 - 0.5) * N * 0.7, y2 = y + (r() - 0.5) * N * 0.03; g.strokeStyle = `rgba(255,255,255,${0.12 + 0.25 * r()})`; g.lineWidth = N * 0.006; g.beginPath(); g.moveTo(-w / 2, y); g.quadraticCurveTo(0, y2, w / 2, y); g.stroke(); } }, { size: 224 });
      V.def('cloudlet', (g, c, v, N) => { const r = K.rng(44 + v * 17), P = []; for (let i = 0; i < 11; i++) { const u = i / 10; P.push([N * (0.16 + 0.68 * u), N * (0.6 - 0.22 * Math.sin(Math.PI * u) * (0.6 + 0.5 * r())), N * (0.09 + 0.11 * Math.sin(Math.PI * u))]); } for (const [o, k] of [[0.05, 1], [0, 0]]) for (const [x, y, s] of P) { const q = g.createRadialGradient(x - s * 0.2, y - s * 0.35, 0, x, y + o * N, s); q.addColorStop(0, k ? 'rgba(255,196,226,0.7)' : 'rgba(255,255,255,0.95)'); q.addColorStop(0.55, k ? 'rgba(190,190,240,0.5)' : 'rgba(248,250,255,0.75)'); q.addColorStop(1, 'rgba(200,220,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y + o * N, s, 0, TAU); g.fill(); } }, { vars: 3, size: 112 });
      // a lark, four beats of its wings
      V.flip('lark', 4, 72, (u, v, t, o, i) => { const x = u * 2 - 1, y = v * 2 - 1, w = [0.62, 0.2, -0.38, 0.1][i], ax = Math.abs(x), wy = -w * Math.pow(ax, 0.8) + 0.16 * ax * ax, th = 0.17 * Math.pow(Math.max(0, 1 - ax / 0.94), 0.6), wing = cl((th - Math.abs(y - wy)) * 20), body = cl((0.12 - Math.hypot(x * 1.5, (y - 0.04) * 0.42)) * 22), tail = cl((0.1 - Math.abs(x) - Math.abs(y - 0.36) * 0.2) * 22) * cl((0.46 - y) * 10) * cl(y * 8); o[1] = Math.max(wing, body, tail); o[0] = 0.6 + 0.35 * (1 - cl((y - wy + 0.08) * 5)) * (1 - body); });
      // light come through crystal, lying on the ground: a net of bright edges
      V.flip('causticnet', 2, 240, (u, v, t, o, i) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return; let d1 = 9, d2 = 9; const X = x * 4.2 + 8 + i * 5, Y = y * 4.2 + 8; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const cx = Math.floor(X) + a, cy = Math.floor(Y) + b, px = cx + A.hash(cx * 12.7 + cy * 3.1), py = cy + A.hash(cx * 5.3 + cy * 9.7), d = Math.abs(X - px) + Math.abs(Y - py) * 0.9; if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } const e = Math.exp(-(d2 - d1) * 7); o[0] = 0.3 + 0.62 * e; o[1] = (e * 0.95 + 0.12) * cl((1 - r) * 2.2); }, undefined, 1);
      V.def('rhomb', (g, c, v, N) => { const m = N / 2, q = g.createLinearGradient(0, 0, N, N); q.addColorStop(0, V.rgba(V.hot(c, 0.7), 0.95)); q.addColorStop(1, V.rgba(c, 0.25)); g.fillStyle = q; g.beginPath(); const s = [0.2, 0.34][v]; g.moveTo(N * 0.06, m + N * s * 0.4); g.lineTo(N * 0.6, m - N * s); g.lineTo(N * 0.94, m - N * s * 0.4); g.lineTo(N * 0.4, m + N * s); g.closePath(); g.fill(); g.strokeStyle = V.rgba('#ffffff', 0.9); g.lineWidth = N * 0.02; g.stroke(); }, { vars: 2, size: 64 });
      // struck crystal rings in its own shape
      V.def('hexchime', (g, c, v, N) => { const m = N / 2; for (const [k, a, w] of [[0.92, 1, 0.016], [0.74, 0.5, 0.01], [0.58, 0.25, 0.008]]) V.lit(g, c, N * w, a, (p) => { for (let i = 0; i <= 6; i++) { const q = (i / 6) * TAU + Math.PI / 6, x = m + cs(q) * m * k * 0.82, y = m + sn(q) * m * k; i ? p.lineTo(x, y) : p.moveTo(x, y); } }); }, { size: 144 });
      // light running along an edge
      V.def('facetflash', (g, c, v, N) => { const m = N / 2, q = g.createLinearGradient(0, 0, N, 0); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.5, '#ffffff'); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.moveTo(0, m); g.quadraticCurveTo(m, m - N * 0.05, N, m); g.quadraticCurveTo(m, m + N * 0.05, 0, m); g.fill(); const z = g.createRadialGradient(m, m, 0, m, m, N * 0.24); z.addColorStop(0, V.rgba(V.hot(c, 0.7), 0.9)); z.addColorStop(1, V.rgba(c, 0)); g.fillStyle = z; g.beginPath(); g.arc(m, m, N * 0.24, 0, TAU); g.fill(); g.fillStyle = V.rgba('#ffffff', 0.9); g.beginPath(); g.moveTo(m - N * 0.012, N * 0.3); g.lineTo(m, N * 0.2); g.lineTo(m + N * 0.012, N * 0.3); g.lineTo(m + N * 0.012, N * 0.7); g.lineTo(m, N * 0.8); g.lineTo(m - N * 0.012, N * 0.7); g.fill(); }, { size: 96 });
      // shafts of early light, spread like a hand
      V.def('daybreak', (g, c, v, N) => { const r = K.rng(20 + v * 9); g.translate(N / 2, N); for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + (i / 12 - 0.5) * 1.5 + (r() - 0.5) * 0.08, w = 0.022 + 0.05 * r(), l = N * (0.62 + 0.36 * r()), q = g.createLinearGradient(0, 0, cs(a) * l, sn(a) * l); q.addColorStop(0, V.rgba(V.hot(c, 0.5), 0.5)); q.addColorStop(0.4, V.rgba(i % 3 === 1 ? [255, 190, 224] : c, 0.34)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.lineTo(cs(a - w) * l, sn(a - w) * l); g.lineTo(cs(a + w) * l, sn(a + w) * l); g.fill(); } }, { vars: 2, size: 224 });
      V.def('skygrit', (g, c, v, N) => { const m = N / 2; g.fillStyle = V.rgba(V.hot(c, 0.4), 1); g.beginPath(); g.moveTo(m, N * 0.08); g.lineTo(N * [0.86, 0.7, 0.92][v], N * 0.7); g.lineTo(N * [0.2, 0.34, 0.1][v], N * [0.8, 0.9, 0.56][v]); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(m, N * 0.08); g.lineTo(m * 1.1, N * 0.6); g.lineTo(N * [0.2, 0.34, 0.1][v], N * [0.8, 0.9, 0.56][v]); g.fill(); }, { vars: 3, size: 40 });
      V.def('rockchip', (g, c, v, N) => { const r = K.rng(9 + v * 5), m = N / 2, P = Array.from({ length: 6 }, (_, i) => [m + cs(i / 6 * TAU) * m * (0.5 + 0.4 * r()), m + sn(i / 6 * TAU) * m * (0.5 + 0.4 * r())]); P.forEach((p, i) => { const q = P[(i + 1) % 6]; g.fillStyle = ['#a6acbc', '#7c8294', '#3c4152', '#262a38', '#4a5062', '#8a90a4'][(i + 4) % 6]; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(m, m); g.fill(); }); }, { vars: 3, size: 44 });
      V.band('skythread', 3, (g, w, N, c, i) => { for (let k = 0; k < 4; k++) { const f = (u) => Math.sin((u + i) / 3 * TAU + k * TAU / 4) * N * 0.2; V.lit(g, k === 2 ? [255, 180, 218] : c, N * 0.018, 0.8, (p) => { p.moveTo(-w / 2, f(-0.5)); for (let q = 1; q <= 6; q++) p.lineTo(-w / 2 + (q / 6) * w, f(q / 6 - 0.5)); }); } }, { size: 112 });
    }
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], SK = ['#ffffff', '#a8dcff', '#6abaff', '#ffc4e2'], anyS = () => (Math.random() < 0.5 ? -1 : 1), core = (s) => (I, h) => I.st.cor[s] || B(5)(I, h), tipC = (I, h) => { const L = I.st.pts[anyS()]; return L ? L[(Math.random() * L.length) | 0][0] : B(5)(I, h); }, lipP = (s, u) => (I, h) => (I.st.lip[s] ? I.st.lip[s](u) : B(3)(I, h)), topP = (s) => (I, h) => I.st.top[s] || B(8)(I, h);
    const ceVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { if (pass === 'solidFront' || !I.st.L) return; for (const L of I.st.L) paint(ctx, L, null, 0); } },
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st; if (pass === 'front' || !st.L) return; K.add(ctx); ctx.lineCap = ctx.lineJoin = 'round'; for (const s of [-1, 1]) { const c = PJ(st.cor[s]); K.glow(ctx, '#5ab0ff', c[0], c[1], 2.4, 0.3 + 0.08 * sn(st.t * 1.6 + s)); for (const [w, a, col] of [[0.34, 0.16, SKY], [0.035, 0.4, '#ffffff']]) { ctx.strokeStyle = A.rgb(col, a); ctx.lineWidth = w; ctx.beginPath(); st.rim[s].forEach((p, i) => { const q = PJ(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); } st.pts[s].forEach(([p, r], i) => { const k = Math.pow(0.5 + 0.5 * sn(st.t * 1.3 + i * 1.9 + s), 4); if (k < 0.05) return; const q = PJ(p); K.glow(ctx, r ? ROSE : '#c8ecff', q[0], q[1], 0.5, 0.9 * k); }); } K.norm(ctx); } },
      { lo: 1, kind: 'glow', side: -1, at: B(6), r: 6, color: '#3a7ac8', alpha: 0.3, pulse: [0.06, 0.9] },
      { lo: 1, kind: 'glow', side: -1, at: B(9), r: 3.6, color: '#c86aa0', alpha: 0.24 },
      // first light, up out of the stone
      ...[-1, 1].map((s) => ({ lo: 2, side: -1, at: (I, h) => { const p = topP(s)(I, h); return [p[0] - s * 0.3, p[1], p[2] - 0.2]; }, shape: { k: 'fn', fn: () => [[0, 0, 0], null] }, rate: 1.1, prewarm: 3, life: [2, 2.8], speed: 0.25, dir: 'up', tex: 'daybreak', size: [1.7, 2.1, 2.4], alpha: [0, 0.8, 0], pick: ['#a8dcff', '#d8ecff'], rot: [-0.25 + s * 0.3, 0.25 + s * 0.3] })),
      // the sky pouring out over the lower edge, and across the ground round you
      ...[-1, 1].flatMap((s) => [[-0.4, 4.9, 0.7, 0.4], [0.2, 3.5, 2.2, 0.9], [0.8, 1.7, 2.9, 1.3]].map(([u, x, y, w], i) => ({ lo: 2, side: 1, kind: 'beam', tex: 'skyfall', tile: 4.2, scroll: 1.7 + 0.35 * i, seg: 14, from: lipP(s, s > 0 ? u - 0.4 : -u + 0.4), mid: (I, h) => { const p = lipP(s, s > 0 ? u - 0.4 : -u + 0.4)(I, h); return [p[0] + s * (x * 0.12), p[1] + 0.5, h.z + 0.55]; }, to: (I, h) => [h.x + s * (x + 0.2 * sn(I.st.t + i)), h.y + y, h.z + 0.05], width: [0.45, 0.95 + w * 0.2, 1.5 + w * 0.3], color: ['#ffffff'], alpha: [0.75, 0.85, 0] }))),
      // out of it come clouds and larks
      ...[-1, 1].map((s) => ({ solid: 1, add: 0, at: core(s), shape: box(-0.8, 0.8, 0.2, 0.8, -1.4, 1.2), rate: 0.85, prewarm: 3, life: [2.8, 3.8], speed: [0.5, 1], dir: [-s * 0.45, 0.35, 0.55], spread: 0.25, tex: 'cloudlet', size: [0.25, 0.85, 1, 0.7], sj: [0.7, 1.25], alpha: [0, 0.95, 0.9, 0], color: ['#ffffff'] })),
      ...[-1, 1].map((s) => ({ solid: 1, add: 0, at: core(s), shape: box(-0.6, 0.6, 0.5, 0.9, -1, 1), rate: 0.95, prewarm: 2, life: [2, 2.8], speed: [1.8, 2.7], dir: [-s * 0.5, 0.1, 0.9], spread: 0.35, orbit: s * 0.3, tex: 'lark', fps: 9, size: [0.1, 0.36, 0.4, 0.22], sj: [0.8, 1.3], alpha: [0, 1, 1, 0], pick: ['#ffffff', '#cfe6ff', '#ffd4e8'], rot: [-0.3, 0.3] })),
      // crystal, struck and ringing
      { on: 1, side: -1, at: tipC, rate: 10, life: [0.4, 0.8], tex: 'facetflash', size: [0.1, 0.72, 0.1], sj: [0.6, 1.5], alpha: [0, 1, 0], pick: SK, rot: [-0.7, 0.7], spin: [-0.5, 0.5] },
      { on: 1, side: -1, at: tipC, rate: 1.5, prewarm: 1, life: [0.9, 1.4], tex: 'hexchime', size: [0.15, 0.95, 1.4], alpha: [1, 0.7, 0], pick: ['#ffffff', '#a8dcff', '#ffc4e2'], rot: [-0.2, 0.2] },
      { at: tipC, rate: 26, prewarm: 2, life: [1, 1.9], speed: [0.3, 1], dir: 'out', acc: [0, 0.3, -1], tex: 'skygrit', size: [0.04, 0.12, 0.05], sj: [0.5, 1.6], alpha: [0, 1, 0], pick: SK, rot: [0, TAU], spin: [-5, 5], twinkle: 1 },
      { solid: 1, add: 0, at: (I, h) => { const L = I.st.rim[anyS()]; return L ? L[(Math.random() * L.length) | 0] : B(4)(I, h); }, rate: 5, life: [0.8, 1.2], speed: [0.2, 0.9], dir: 'out', acc: [0, 0, -6], tex: 'rockchip', size: [0.08, 0.15, 0.13], sj: [0.6, 1.7], alpha: [1, 1, 0], color: ['#ffffff'], rot: [0, TAU], spin: [-4, 4] },
      { side: -1, at: (I, h) => { const L = I.st.sh; return L && L.length ? L[(Math.random() * L.length) | 0] : B(9)(I, h); }, shape: { k: 'sphere', r: 0.4 }, rate: 14, prewarm: 1, life: [0.5, 1], speed: [0.1, 0.5], dir: 'out', tex: 'skygrit', size: [0.03, 0.11, 0.03], alpha: [0, 1, 0], pick: SK, rot: [0, TAU], spin: [-4, 4] },
      ...[[0, 3], [1, 4], [2, 5]].map(([a, b], i) => ({ side: -1, kind: 'beam', tex: 'skythread', tile: 2.2, scroll: 1.3 + 0.2 * i, seg: 10, from: (I, h) => (I.st.sh && I.st.sh.length ? I.st.sh[a] : B(9)(I, h)), to: (I, h) => (I.st.sh && I.st.sh.length ? I.st.sh[b] : B(9)(I, h)), width: [0.25, 0.5, 0.25], color: ['#a8dcff', '#ffffff', '#a8dcff'], alpha: [0.3, 0.75, 0.3] })),
      // it is held to your hands
      ...[-1, 1].map((s) => ({ kind: 'beam', tex: 'skythread', tile: 2.4, scroll: 2, seg: 12, from: (I, h) => K.hand(h, s), mid: (I, h) => { const p = K.hand(h, s), g = Math.sign(p[0] - h.x) || s, q = core(g)(I, h); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 0.2, (p[2] + q[2]) / 2 + 0.9 + 0.2 * sn(I.st.t * 1.5 + s)]; }, to: (I, h) => { const p = K.hand(h, s); return core(Math.sign(p[0] - h.x) || s)(I, h); }, width: [0.3, 0.55, 0.3], color: ['#ffffff', '#8fd0ff', '#ffffff'], alpha: [0.95, 0.85, 0.5] })),
      ...[-1, 1].map((s) => ({ at: (I, h) => K.hand(h, s), shape: { k: 'sphere', r: 0.3 }, rate: 8, prewarm: 1, life: [0.5, 0.9], tex: 'facetflash', size: [0.06, 0.4, 0.06], alpha: [0, 1, 0], pick: SK, rot: [-0.6, 0.6] })),
      { at: B(2.4), shape: { k: 'body' }, rate: 13, life: [0.6, 1.1], speed: [0.1, 0.5], dir: 'up', tex: 'skygrit', size: [0.03, 0.11, 0.03], alpha: [0, 1, 0], pick: SK, rot: [0, TAU], spin: [-3, 3] },
      // colours thrown on the ground
      { ground: 1, local: 1, lo: 2, at: B(0.02), rate: 0.7, prewarm: 6, life: [3.6, 4.6], tex: 'causticnet', size: [3.4, 4, 4.3], alpha: [0, 0.75, 0], pick: ['#9fdcff', '#ffb8dc'], rot: [0, TAU], spin: [-0.12, 0.12] },
      { ground: 1, local: 1, at: B(0.03), shape: { k: 'ring', r: 4.6, r0: 1.2 }, rate: 9, prewarm: 2, life: [1.3, 2.3], speed: [0.1, 0.5], dir: 'tan', tex: 'rhomb', size: [0.1, 0.42, 0.3], sj: [0.6, 1.6], alpha: [0, 0.9, 0], pick: SK, rot: [0, TAU] },
      { solid: 1, add: 0, at: B(0.35), shape: { k: 'ring', r: 4.3, r0: 2.4 }, rate: 2.6, prewarm: 3, life: [2.2, 3.2], speed: [0.2, 0.6], dir: 'tan', tex: 'cloudlet', size: [0.4, 0.85, 0.95], sj: [0.7, 1.3], alpha: [0, 0.75, 0], color: ['#ffffff'] },
      // and it follows you
      ...[-1, 1].map((s) => ({ lo: 2, kind: 'trail', ribbon: 1, tex: 'skyfall', tile: 4, at: (I, h) => core(s)(I, h), time: 0.9, width: [0.4, 1.4, 1.7], color: ['#ffffff'], alpha: [0.9, 0.7, 0], when: (I) => I.st.mv })),
      { solid: 1, add: 0, at: B(1), shape: { k: 'disk', r: 1.4 }, rate: 4, life: [1.4, 2], speed: [2, 3.4], dir: 'up', spread: 0.8, tex: 'lark', fps: 10, size: [0.14, 0.36, 0.2], alpha: [0.6, 1, 0], pick: ['#ffffff', '#cfe6ff', '#ffd4e8'], when: (I) => I.st.mv },
    ];
    SIG.celestine = {
      vfx: ceVfx,
      soft: 1,
      reach: { rx: 8, up: 19, dn: 6, mv: 5 },
      plateZ: 14.4,
      clearSolid: 0,
      occlude(ctx, I) { if (I.st.cut) { ctx.fillStyle = '#000'; ctx.fill(I.st.cut); } },
      view: { k: 0.57, y: -3 },
      init(I, st) { st.t = 0; st.up = 0; st.mv = 0; st.yw = 0; st.L = st.cut = st.sh = null; st.pts = {}; st.O = {}; st.N = {}; st.lip = {}; st.top = {}; st.cor = {}; st.rim = {}; },
      tint() { return { c: [150, 205, 250], k: 0.32, e: 0.07, ol: 1.4 }; },
      light() { return { r: 10.5, c: '#b8dcff', f: 0.52, g: 0.35 }; },
      update(I, dt, h) { const st = I.st, d = K.dirs(h); st.t += dt; st.up = K.ease(Math.min(1, st.t / 1.2)); st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5); st.yw += (d.fx - st.yw) * Math.min(1, dt * 3); const a = half(I, h, -1), b = half(I, h, 1), c = shards(I, h); st.L = [a, b, c]; st.cut = shade([...a, ...b, ...c]); },
      ground(ctx, I, h) { const dk = dkn(h); ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 4.6); g.addColorStop(0, `rgba(150,204,250,${0.42 - 0.2 * dk})`); g.addColorStop(0.6, `rgba(236,190,226,${0.28 - 0.13 * dk})`); g.addColorStop(1, 'rgba(236,190,226,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, TAU); ctx.fill(); ctx.restore(); },
      back() {}, front() {},
    };
  }
})();
