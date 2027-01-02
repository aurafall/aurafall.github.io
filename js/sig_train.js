'use strict';
/* Aurafall — GHOST TRAIN. The last train went at 3:33. You are still on the platform, so to speak: sat on your
   case with a lamp held up, and it goes round you, and round you. The line it runs on puts itself down just
   in front of the engine and falls away behind the last carriage. Your head goes round with it. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C, V = A.FX.V, SF = K.surf;
  const sn = Math.sin, cs = Math.cos, hs = A.hash, PI = Math.PI, lerp = A.lerp;
  const { add, sub, dot, cross, nrm, lerp3, PJ, dep, face, paint, shade, ramp, cl, dkn, lump, halo, CAMV } = A.FX.SOLID;
  const AMB = '#ffc766', PALE = '#f0e8ff', VIO = '#a984ff';

  // ---------------- what it is made of ----------------
  // blocks and barrels given in the engine's own terms (t along it, r across, u up) and put into the world by m,
  // which is free to bend them
  const bx = (L, m, t0, t1, r0, r1, u0, u1, col, o = {}) => { const q = [t0, t1].map((t) => [r0, r1].map((r) => [u0, u1].map((u) => m(t, r, u)))), mid = m((t0 + t1) / 2, (r0 + r1) / 2, (u0 + u1) / 2), F = []; for (const s of [0, 1]) { if (o.ends !== 0) face(F, [q[s][0][0], q[s][1][0], q[s][1][1], q[s][0][1]], mid, col); face(F, [q[0][s][0], q[1][s][0], q[1][s][1], q[0][s][1]], mid, col); face(F, [q[0][0][s], q[1][0][s], q[1][1][s], q[0][1][s]], mid, col); } L.push({ d: dep(mid) + (o.d || 0), y: mid[1], F }); };
  const tube = (L, m, ax, P, n, col, o = {}) => { const G = P.map(([t, r, u, w]) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * TAU, x = cs(a) * w, y = sn(a) * w; return ax === 't' ? m(t, r + x, u + y) : ax === 'u' ? m(t + x, r + y, u) : m(t + x, r, u + y); })); for (let k = 0; k < P.length - 1; k++) { const M = lerp3(m(P[k][0], P[k][1], P[k][2]), m(P[k + 1][0], P[k + 1][1], P[k + 1][2]), 0.5), F = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(F, [G[k][i], G[k][j], G[k + 1][j], G[k + 1][i]], M, col); } L.push({ d: dep(M) + (o.d || 0), y: M[1], F }); } const e = P.length - 1, a = m(P[0][0], P[0][1], P[0][2]), b = m(P[e][0], P[e][1], P[e][2]), F = []; if (P[0][3] > 0.02) face(F, G[0], b, o.cap || col); if (P[e][3] > 0.02) face(F, G[e], a, o.cap || col); L.push({ d: Math.max(dep(a), dep(b)) + (o.d || 0), y: (a[1] + b[1]) / 2, F }); };
  const IRON = ramp([20, 15, 40], [104, 90, 158], [214, 196, 255], 0.5, 0.25), DARK = ramp([12, 9, 26], [60, 50, 98], [170, 150, 230], 0.45, 0.1), BRASS = ramp([104, 58, 26], [255, 204, 116], [255, 246, 214], 0.5, 0.5), WINE = ramp([46, 12, 52], [168, 62, 122], [255, 196, 232], 0.4, 0.2), ROOF = ramp([26, 18, 46], [126, 110, 180], [226, 212, 255], 0.5, 0.25), BONE = ramp([86, 80, 122], [226, 218, 250], [255, 255, 255], 0.35, 0.2), GLASS = (k) => () => A.rgb(A.mix([120, 52, 40], [255, 216, 128], k)), LENS = () => '#fff8dc', CASE = ramp([72, 34, 22], [196, 118, 70], [255, 220, 176], 0.35, 0.2), STRAP = ramp([44, 22, 18], [120, 70, 44], [230, 180, 130], 0.3);
  const LN = [3.5, 2.75, 2.75, 2.75], GAP = 0.34, BIG = 1.46; // how long each one is, and the coupling between

  // the engine, its middle at t = 0, facing +t
  function engine(L, m, o) {
    const q = o.q, n = q < 0.5 ? 7 : 12; bx(L, m, -1.55, 1.5, -0.52, 0.52, 0.4, 0.66, DARK, { d: -0.5 });
    if (q >= 0.5) for (const s of [-1, 1]) { for (const [t, w] of [[-1.05, 0.44], [-0.1, 0.44], [0.85, 0.34]]) tube(L, m, 'r', [[t, s * 0.56, w, w], [t, s * 0.68, w, w]], 11, BRASS, { cap: IRON, d: -0.2 }); const a = o.w || 0, c = [cs(a) * 0.24, sn(a) * 0.24]; bx(L, m, -1.05 + c[0], -0.1 + c[0], s * 0.7 - 0.04, s * 0.7 + 0.04, 0.4 + c[1], 0.52 + c[1], BRASS, { d: 0.3 }); }
    tube(L, m, 't', [[-0.45, 0, 1.18, 0.56], [0.95, 0, 1.18, 0.56], [1.0, 0, 1.18, 0.63], [1.5, 0, 1.18, 0.63], [1.62, 0, 1.18, 0.46]], n, IRON, { cap: DARK }); for (const t of [-0.05, 0.6]) tube(L, m, 't', [[t - 0.04, 0, 1.18, 0.6], [t + 0.04, 0, 1.18, 0.6]], n, BRASS);
    tube(L, m, 'u', [[1.2, 0, 1.7, 0.17], [1.2, 0, 2.3, 0.2], [1.2, 0, 2.38, 0.34], [1.2, 0, 2.58, 0.28]], 8, IRON, { cap: () => '#0a0616', d: 0.3 }); tube(L, m, 'u', [[0.28, 0, 1.64, 0.27], [0.28, 0, 1.9, 0.25], [0.28, 0, 2.06, 0.1]], 8, BRASS, { d: 0.3 });
    bx(L, m, -1.55, -0.42, -0.62, 0.62, 0.62, 1.95, WINE, { d: 0.1 }); for (const s of [-1, 1]) bx(L, m, -1.3, -0.68, s * 0.63 - 0.02, s * 0.63 + 0.02, 1.25, 1.75, GLASS(o.g), { d: 0.35 }); bx(L, m, -1.75, -0.26, -0.76, 0.76, 1.95, 2.1, ROOF, { d: 0.5 });
    tube(L, m, 't', [[1.5, 0, 1.86, 0.2], [1.78, 0, 1.86, 0.27]], 9, BRASS, { cap: LENS, d: 0.45 }); // its lamp
    const g = [m(1.5, -0.6, 0.55), m(1.5, 0.6, 0.55), m(1.5, 0.6, 0.08), m(1.5, -0.6, 0.08), m(2.15, 0, 0.1)], M = m(1.6, 0, 0.3), F = []; for (const P of [[g[0], g[1], g[4]], [g[1], g[2], g[4]], [g[0], g[3], g[4]]]) face(F, P, M, BRASS); L.push({ d: dep(M) + 0.2, y: M[1], F });
  }
  // a carriage
  function coach(L, m, o) {
    const q = o.q; bx(L, m, -1.3, 1.3, -0.5, 0.5, 0.36, 0.58, DARK, { d: -0.5 }); if (q >= 0.5) for (const s of [-1, 1]) for (const t of [-0.82, 0.82]) tube(L, m, 'r', [[t, s * 0.54, 0.3, 0.3], [t, s * 0.64, 0.3, 0.3]], 9, BRASS, { cap: IRON, d: -0.2 });
    bx(L, m, -1.3, 1.3, -0.62, 0.62, 0.58, 1.02, WINE); bx(L, m, -1.3, 1.3, -0.6, 0.6, 1.02, 1.62, IRON, { d: 0.05 }); bx(L, m, -1.32, 1.32, -0.65, 0.65, 0.99, 1.05, BRASS, { d: 0.1 });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const t = -0.93 + i * 0.62; bx(L, m, t - 0.22, t + 0.22, s * 0.61 - 0.02, s * 0.61 + 0.02, 1.12, 1.54, GLASS(o.g * (0.82 + 0.18 * sn((o.t || 0) * 2 + i * 2.1 + (o.i || 0)))), { d: 0.25 }); }
    bx(L, m, -1.42, 1.42, -0.72, 0.72, 1.62, 1.76, ROOF, { d: 0.3 }); bx(L, m, -1.2, 1.2, -0.4, 0.4, 1.76, 1.94, ROOF, { d: 0.45 });
    if (o.last) for (const s of [-1, 1]) tube(L, m, 't', [[-1.3, s * 0.4, 0.86, 0.13], [-1.44, s * 0.4, 0.86, 0.13]], 7, BRASS, { cap: () => '#ff5a4a', d: 0.5 });
  }

  // ---------------- the line round you ----------------
  // low in front of you and high behind, with a dip and a climb of its own. Measured out so that it runs at one speed
  const LOOP = (() => { const n = 120, P = [], f = (a) => [8.3 * cs(a), 6.5 * sn(a), 3.8 - 3 * sn(a) + 0.8 * sn(2 * a + 0.9)]; let l = 0; for (let i = 0; i <= n; i++) { const p = f((i / n) * TAU); if (i) l += Math.hypot(...sub(p, P[i - 1].p)); P.push({ p, l }); } return { P, len: l }; })();
  const N0 = Math.round(LOOP.len / 1.06), DS = LOOP.len / N0;
  function onLoop(s) { const l = ((s % LOOP.len) + LOOP.len) % LOOP.len, P = LOOP.P; let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P[m].l <= l) a = m; else b = m; } const u = (l - P[a].l) / (P[b].l - P[a].l || 1); return lerp3(P[a].p, P[b].p, u); }
  function frame(st, h, s) {
    const k = st.rk, W = (p) => [st.lx + p[0] * k, st.ly + p[1] * k, h.z + 0.3 + p[2] * (0.35 + 0.65 * k)], p = W(onLoop(s)), T = nrm(sub(W(onLoop(s + 0.35)), W(onLoop(s - 0.35)))), iw = nrm([st.lx - p[0], st.ly - p[1], 0]); let U = nrm(add([0, 0, 1], iw, 0.34)); U = nrm(add(U, T, -dot(U, T))); return { p, T, U, R: cross(T, U) };
  }
  const put = (f, z) => (t, r, u) => [0, 1, 2].map((i) => f.p[i] + (f.T[i] * t + f.R[i] * r + f.U[i] * u) * z);
  const AHEAD = 8.5, BEHIND = 5.8, LONG = LN.reduce((a, b) => a + b + GAP, 0) * BIG;
  function build(I, h) {
    const st = I.st, L = [], z = BIG * (0.3 + 0.7 * st.up), q = I.q; let s = st.s; st.rk = 0.12 + 0.88 * st.up; st.car = [];
    LN.forEach((l0, i) => { const l = l0 * BIG, GP = GAP * BIG; s -= l / 2; const a = frame(st, h, s), m = put(a, z), G = [], o = { q, g: st.g, t: st.t, i, w: -st.s / 0.44, last: i === 3 }; if (i) coach(G, m, o); else engine(G, m, o); G.sort((x, y) => x.d - y.d); L.push({ d: dep(a.p), y: a.p[1], G, m, i }); if (!i) { st.lamp = m(1.85, 0, 1.86); st.ch = m(1.2, 0, 2.6); st.dir = a.T; st.cyl = [m(0.9, -0.8, 0.4), m(0.9, 0.8, 0.4)]; st.eng = a.p; } st.car.push(m); if (i < 3) { const c = frame(st, h, s - l / 2 - GP / 2), cm = put(c, z), E = []; bx(E, cm, -GAP * 0.8, GAP * 0.8, -0.08, 0.08, 0.44, 0.54, DARK); L.push({ d: dep(c.p) - 0.6, y: c.p[1], G: E, i: -1 }); } s -= l / 2 + GP; });
    L.sort((a, b) => a.d - b.d); st.L = L;
    // the sleepers: each comes up into its place ahead of the engine, and drops out of it behind the last carriage
    const T = [], hd = st.s, tl = st.s - LONG, k0 = Math.ceil((tl - BEHIND) / DS), k1 = Math.floor((hd + AHEAD) / DS); st.rail = []; for (let k = k0; k <= k1; k++) { const x = k * DS, e = cl((hd + AHEAD - x) / 2.4), v = cl((x - tl + BEHIND) / 3.4), f = frame(st, h, x), b = 1 - e, w = 1 - v; if (b > 0 && e > 0) { const o = b * b * (1 + 1.8 * e); f.p = add(f.p, f.U, -2.2 * o); } if (w > 0) { f.p = [f.p[0], f.p[1], f.p[2] - 3.4 * w * w]; const a = w * 1.5 * (hs(k) > 0.5 ? 1 : -1), U = add(f.U.map((c) => c * cs(a)), f.R, sn(a)); f.R = cross(f.T, U); f.U = U; } const sz = z * Math.min(1, 0.2 + e) * (0.25 + 0.75 * v); bx(T, put(f, sz), -0.17, 0.17, -0.98, 0.98, -0.14, 0.04, BONE); const m = put(f, z); st.rail.push([m(0, -0.56, 0.1), m(0, 0.56, 0.1), Math.min(e * 1.3, v) * st.up, f.p[1]]); }
    T.sort((a, b) => a.d - b.d); st.T = T; const B = []; for (const g of L) if (g.y < h.y) B.push(...g.G); st.cut = shade(B); const F = []; for (const g of L) if (g.y >= h.y) F.push(...g.G); st.cutF = shade(F);
  }
  function rails(ctx, st, h, front, lit) {
    const R = st.rail; ctx.lineCap = 'round'; for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1]; if (((a[3] + b[3]) / 2 >= h.y) !== front) continue; const al = Math.min(a[2], b[2]); if (al < 0.03) continue; ctx.globalAlpha = al * (lit || 1); for (const s of [0, 1]) { const p = PJ(a[s]), q = PJ(b[s]); for (const [w, c] of lit ? [[0.3, VIO]] : [[0.24, '#4a3a86'], [0.15, '#b79cff'], [0.06, '#ffffff']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); } } } ctx.globalAlpha = 1; ctx.lineCap = 'butt';
  }
  const train = (ctx, st, h, front) => { for (const g of st.L) if ((g.y >= h.y) === front) paint(ctx, g.G, null, 0); };

  // ---------------- your things: the case and the lamp ----------------
  function things(I, h) {
    const st = I.st, d = K.dirs(h), L = [], k = st.sit, hl = K.hand(h, -1), hr = K.hand(h, 1), c = lerp3([hl[0], hl[1], hl[2] - 0.72], [h.x - d.fx * 0.1, h.y - d.fy * 0.1, h.z + 0.44], k), a = k * PI / 2, X = [d.fx * cs(a) + d.rx * sn(a), d.fy * cs(a) + d.ry * sn(a), 0], Y = [-X[1], X[0], 0], m = (t, r, u) => [c[0] + X[0] * t + Y[0] * r, c[1] + X[1] * t + Y[1] * r, c[2] + u];
    bx(L, m, -0.78, 0.78, -0.27, 0.27, -0.44, 0.44, CASE); for (const t of [-0.42, 0.42]) bx(L, m, t - 0.07, t + 0.07, -0.29, 0.29, -0.46, 0.46, STRAP, { d: 0.05 }); for (const t of [-0.74, 0.74]) for (const u of [-0.4, 0.4]) bx(L, m, t - 0.07, t + 0.07, -0.29, 0.29, u - 0.07, u + 0.07, BRASS, { d: 0.08 }); if (k < 0.5) bx(L, m, -0.2, 0.2, -0.05, 0.05, 0.44, 0.54, STRAP); L.sort((p, q) => p.d - q.d); st.case = L; st.cy = k > 0.5 ? h.y - d.fy * 0.6 : c[1];
    const M = [], o = st.sw, b = [hr[0] + o * 0.5, hr[1] + 0.05, hr[2] - 0.8], n = (t, r, u) => [b[0] + t + o * u * -0.5, b[1] + r, b[2] + u]; st.hook = [hr, n(0, 0, 0.42)]; tube(M, n, 'u', [[0, 0, -0.4, 0.3], [0, 0, -0.28, 0.3]], 8, BRASS); tube(M, n, 'u', [[0, 0, -0.28, 0.23], [0, 0, 0.14, 0.23]], 8, () => '#ffe9ae', { d: 0.02 }); tube(M, n, 'u', [[0, 0, 0.14, 0.32], [0, 0, 0.34, 0.1], [0, 0, 0.42, 0.06]], 8, BRASS, { d: 0.04 }); M.sort((p, q) => p.d - q.d); st.lan = M; st.lp = b;
  }

  // ---------------- smoke, and who is in it ----------------
  lump('gtsmoke', { n: 8, N: 96, fade: 4, s: 1.7, seed: 12, rag: 1.3, hard: 1.7, al: 0.9, base: 0.5, con: 1.2, top: 0.3 });
  // one of the passengers
  V.flip('gtghost', 8, 96, (u, v, t, o, i) => { const x = u * 2 - 1, y = v * 2 - 1, sw = 0.16 * sn(y * 3.4 + i * 0.8) * cl((y + 0.3) * 1.2), X = x - sw, w = y < -0.25 ? Math.sqrt(Math.max(0, 1 - Math.pow((y + 0.25) / 0.55, 2))) * 0.5 : 0.5 - 0.3 * Math.pow(cl((y + 0.25) / 1.15), 1.6) + 0.05 * sn(y * 11 + i), n = SF.fbm(x * 2 + 3, y * 2 - i * 0.2, 4, 3) - 0.5, d = (w - Math.abs(X)) * 6 + n * 0.8, eye = (q, r) => Math.hypot((X - q) * 1.5, y + 0.33) < r, mouth = Math.hypot(X * 1.5, (y + 0.03) * 1.05) < 0.1 + 0.03 * sn(i * 0.8); o[1] = cl(d) * cl((1 - y) * 1.5) * 0.95; o[0] = eye(-0.17, 0.095) || eye(0.17, 0.095) || mouth ? 0 : 0.62 + 0.3 * cl((w - Math.abs(X)) * 3) - 0.16 * cl(y) + n * 0.25; }, (c, l) => (l < 0.05 ? [34, 20, 62] : A.mix(A.mix([94, 74, 150], c, cl(l * 1.5)), [255, 255, 255], cl((l - 0.72) * 2))));
  // the ticket it wants to see
  V.def('gtticket', (g, c, v, N) => { const w = N * 0.8, h = N * 0.42; g.translate(N / 2, N / 2); g.fillStyle = V.rgba(c, 1); g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2, -h / 2); g.arc(w / 2, 0, h * 0.2, -PI / 2, PI / 2, true); g.lineTo(w / 2, h / 2); g.lineTo(-w / 2, h / 2); g.arc(-w / 2, 0, h * 0.2, PI / 2, -PI / 2, true); g.closePath(); g.fill(); g.strokeStyle = 'rgba(70,34,40,0.8)'; g.lineWidth = N * 0.03; g.stroke(); g.fillStyle = 'rgba(70,34,40,0.75)'; for (let i = 0; i < 3; i++) g.fillRect(-w * 0.3, -h * 0.26 + i * h * 0.2, w * (i === 1 ? 0.6 : 0.42), h * 0.08); if (v) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(w * 0.28, h * 0.12, h * 0.13, 0, TAU); g.fill(); } }, { vars: 2, size: 64 });

  function pose(I, h) {
    const st = I.st, t = st.t, k = st.sit, y = h && h.yaw !== undefined ? h.yaw : PI / 2; let hy = 0; if (st.eng && h) { const a = Math.atan2(st.eng[1] - h.y, st.eng[0] - h.x) - y; hy = Math.max(-1.15, Math.min(1.15, Math.atan2(sn(a), cs(a)))) * (Math.cos(a) < -0.55 ? 0.35 : 1); } st.hy += (hy - st.hy) * 0.12;
    return { bob: 1 - k, dz: -0.58 * k, legL: 1.18 * k + 0.16 * k * sn(t * 2.2), legR: 1.18 * k - 0.16 * k * sn(t * 2.2), stepLL: 1 - k, stepLR: 1 - k, legLside: 0.08 * k, legRside: -0.08 * k, armR: 1.72 + 0.1 * sn(t * 1.6), armRside: -0.5 + 0.06 * sn(t * 1.1), armL: lerp(0.05, 0.62, k), armLside: 0.14, stepAL: 0.35 * (1 - k), lean: 0.05 * k, headYaw: st.hy, look: 0.14 + 0.1 * k };
  }
  const here = (I, h) => [I.st.lx === null ? h.x : I.st.lx, I.st.ly === null ? h.y : I.st.ly, h.z], at = (k, z = 0) => (I, h) => (I.st[k] ? [I.st[k][0], I.st[k][1], I.st[k][2] + z] : [h.x, h.y, h.z + 3]);
  // the lamp on the front, lighting up the line before it has finished arriving
function beam(ctx, st, al) { const a = PJ(st.lamp), e = add(st.lamp, st.dir, 5.6), b = PJ([e[0], e[1], e[2] - 0.6]), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, R = Math.max(l, 1.6), w = 1.7 + 0.7 * (1 - Math.min(1, l / 5)); for (let i = 0; i < 4; i++) { const k = 1 - i * 0.23, g = ctx.createRadialGradient(a[0], a[1], 0.1, a[0], a[1], R); g.addColorStop(0, `rgba(255,232,170,${0.4 * al})`); g.addColorStop(0.35, `rgba(255,206,120,${0.15 * al})`); g.addColorStop(0.75, `rgba(255,190,110,${0.03 * al})`); g.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(a[0] + nx * 0.16, a[1] + ny * 0.16); ctx.quadraticCurveTo(a[0] + dx * 0.6 + nx * w * k * 0.62, a[1] + dy * 0.6 + ny * w * k * 0.62, b[0] + nx * w * k, b[1] + ny * w * k); ctx.lineTo(b[0] - nx * w * k, b[1] - ny * w * k); ctx.quadraticCurveTo(a[0] + dx * 0.6 - nx * w * k * 0.62, a[1] + dy * 0.6 - ny * w * k * 0.62, a[0] - nx * 0.16, a[1] - ny * 0.16); ctx.fill(); } }

  A.FX.SIG.ghosttrain = {
    parts: { engine, coach, bx, tube, LN, GAP, BONE, IRON, BRASS, DARK, CASE, STRAP, AMB, PALE, VIO }, // for its cutscene (js/film_train.js)
    plateZ: 20.4, soft: 1, view: { k: 0.39, y: -6.9 }, reach: { rx: 12.8, up: 20.6, dn: 9.4, mv: 4 }, clearSolid: 1, clearBody: 0.8,
    occlude(ctx, I) { const st = I.st; ctx.fillStyle = '#000'; if (st.cut) ctx.fill(st.cut); if (st.cutF) ctx.fill(st.cutF); },
    init(I, st) { st.t = st.up = st.mv = st.hy = st.sw = 0; st.sit = 1; st.s = Math.random() * LOOP.len; st.g = 1; st.rk = 0.1; st.lx = st.ly = null; st.L = st.T = st.rail = st.cut = st.cutF = st.lamp = st.ch = st.dir = st.cyl = st.eng = st.case = st.lan = st.lp = st.hook = null; st.car = []; },
    tint: () => ({ c: [182, 174, 226], k: 0.75, e: 0, ol: 1, lk: 0.3, lc: [255, 206, 130] }),
    light: (I) => ({ r: 14, c: '#d8b4ff', f: 0.86 + 0.1 * sn(I.st.t * 3), g: 0.22 }),
    pose,
    update(I, dt, h) {
      const st = I.st; st.t += dt; st.up = K.ease(Math.min(1, st.t / 0.9)); st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 7); st.sit += ((st.mv > 0.4 ? 0 : 1) - st.sit) * Math.min(1, dt * 8); st.s += dt * (6.4 + 1.6 * st.mv); st.g = 0.9 + 0.1 * sn(st.t * 7) * sn(st.t * 2.3); st.sw = 0.3 * sn(st.t * 2.6) * (0.5 + 0.9 * st.mv);
      if (st.lx === null || Math.hypot(st.lx - h.x, st.ly - h.y) > 5) { st.lx = h.x; st.ly = h.y; } const k = Math.min(1, dt * 9); st.lx += (h.x - st.lx) * k; st.ly += (h.y - st.ly) * k; build(I, h); things(I, h);
    },
    ground(ctx, I, h) { const st = I.st, r = 7.2 * (0.4 + 0.6 * st.up); ctx.save(); K.ground(ctx, st.lx === null ? h.x : st.lx, st.ly === null ? h.y : st.ly, h.z); const g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, r); g.addColorStop(0, 'rgba(20,12,46,0.5)'); g.addColorStop(0.65, 'rgba(30,18,64,0.32)'); g.addColorStop(1, 'rgba(30,18,64,0)'); ctx.globalAlpha = st.up; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; },
    solidBack(ctx, I, h) { const st = I.st; if (!st.L) return; paint(ctx, st.T, false, h.y); rails(ctx, st, h, false); train(ctx, st, h, false); if (st.cy < h.y) paint(ctx, st.case, null, 0); if (st.lp[1] < h.y) this.lantern(ctx, st); },
    solidFront(ctx, I, h) { const st = I.st; if (!st.L) return; if (st.cy >= h.y) paint(ctx, st.case, null, 0); if (st.lp[1] >= h.y) this.lantern(ctx, st); paint(ctx, st.T, true, h.y); rails(ctx, st, h, true); train(ctx, st, h, true); },
    lantern(ctx, st) { const a = PJ(st.hook[0]), b = PJ(st.hook[1]); ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); paint(ctx, st.lan, null, 0); },
    back() {}, front() {},
    vfx: () => [
      // smoke off the chimney, laid back along the roofs, and some of it has a face
      { solid: 1, add: 0, at: at('ch', 0.2), rate: 21, prewarm: 1.2, life: [0.9, 1.7], speed: [3.4, 4.6], dir: 'up', spread: 0.2, drag: 1.1, acc: [0, 0, 1.2], tex: 'gtsmoke', size: [0.22, 0.8, 1.5, 1.9], sj: [0.75, 1.25], alpha: [0.95, 0.9, 0.55, 0], pick: ['#efe8ff', '#cdbef4', '#a590dc', '#8f78cc'], rot: [0, TAU], spin: [-0.8, 0.8] },
      { solid: 1, add: 0, at: at('ch', 1.6), rate: 1.7, prewarm: 2, life: [1.7, 2.5], speed: [2.2, 3], dir: 'up', spread: 0.3, drag: 0.6, tex: 'gtghost', size: [0.3, 1.25, 1.3, 0.9], sj: [0.8, 1.25], alpha: [0, 0.97, 0.9, 0], pick: ['#efe6ff', '#dccdff'], rot: [-0.2, 0.2], spin: [-0.15, 0.15], fps: 9 },
      // the ones looking for their seats
      { solid: 1, add: 0, local: 1, at: here, shape: { k: 'ring', r: 6, r0: 3.4 }, rate: 1.5, prewarm: 3, life: [2.2, 3.2], speed: [0.8, 1.4], dir: 'up', orbit: 0.8, tex: 'gtghost', size: [0.4, 1.05, 1.1, 0.7], sj: [0.75, 1.3], alpha: [0, 0.9, 0.85, 0], pick: ['#efe6ff', '#c8b6ff', '#ffe2c0'], rot: [-0.15, 0.15], fps: 8 },
      // steam from the cylinders
      ...[0, 1].map((i) => ({ solid: 1, add: 0, at: (I, h) => (I.st.cyl ? I.st.cyl[i] : [h.x, h.y, h.z]), rate: 13, when: (I) => (sn(I.st.s * 2.2 + i * 2) > 0 ? 1 : 0), life: [0.35, 0.7], speed: [1, 2.4], dir: 'down', spread: 1, drag: 1.5, tex: 'gtsmoke', size: [0.2, 0.75, 1], alpha: [0.8, 0.6, 0], pick: ['#ffffff', '#dcd0ff'], rot: [0, TAU] })),
      // sparks where the line is being laid, and off the wheels
      { at: (I, h) => (I.st.rail && I.st.rail.length > 3 ? I.st.rail[I.st.rail.length - 2][Math.random() < 0.5 ? 0 : 1] : [h.x, h.y, h.z]), rate: 34, life: [0.25, 0.6], speed: [1.5, 4.5], dir: 'up', spread: 1.1, acc: [0, 0, -9], tex: 'streak', stretch: 0.06, maxLen: 0.8, size: [0.1, 0.13, 0.03], alpha: [1, 1, 0], pick: ['#ffffff', '#d8c4ff', VIO] },
      { at: (I, h) => (I.st.car.length ? I.st.car[(Math.random() * 4) | 0](A.rnd(-1, 1), Math.random() < 0.5 ? -0.62 : 0.62, 0.05) : [h.x, h.y, h.z]), rate: 24, life: [0.2, 0.5], speed: [1.5, 4], dir: 'up', spread: 1.2, acc: [0, 0, -10], tex: 'streak', stretch: 0.06, maxLen: 0.7, size: [0.08, 0.11, 0.03], alpha: [1, 1, 0], pick: ['#fff2c8', AMB, '#ff8a4a'] },
      // tickets, please
      { solid: 1, add: 0, local: 1, at: here, shape: { k: 'ring', r: 5.6, r0: 1.5 }, rate: 2.6, prewarm: 3, life: [2, 3.2], speed: [0.5, 1.1], dir: 'up', orbit: 1, tex: 'gtticket', size: [0.1, 0.46, 0.46, 0.1], sj: [0.8, 1.2], alpha: [0, 1, 1, 0], pick: ['#ffe2b0', '#ffcaa0', '#f4ecff'], rot: [0, TAU], spin: [-1.8, 1.8] },
      // low mist
      { solid: 1, add: 0, local: 1, at: here, shape: { k: 'ring', r: 6, r0: 1.4 }, rate: 11, prewarm: 2.5, life: [1.5, 2.6], speed: [0.1, 0.5], dir: 'up', orbit: 0.35, tex: 'gtsmoke', size: [1, 2.1, 2.7], sj: [0.7, 1.3], aspect: 0.55, alpha: [0, 0.34, 0], side: -1, pick: ['#b9a8ec', '#8f7ccc', '#d8ccff'] },
      // light: the lamp, the windows, the rails
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st, f = pass === 'front'; if (!st.L || !st.lamp) return; const d = 0.5 + 0.5 * dkn(h); K.add(ctx); if ((st.lamp[1] + st.dir[1] * 2 >= h.y) === f) { beam(ctx, st, st.up * (0.55 + 0.45 * d)); const p = PJ(st.lamp); K.glow(ctx, '#ffe6a0', p[0], p[1], 1.7, 0.95 * st.up); } if (dot(st.dir, CAMV) > 0.2 && f) { const p = PJ(st.lamp); K.glow(ctx, '#fff4d0', p[0], p[1], 0.8, 1); } ctx.globalAlpha = 1; rails(ctx, st, h, f, 0.5 * d); for (let i = 0; i < st.car.length; i++) { const m = st.car[i], c = m(0, 0, 1.3); if ((c[1] >= h.y) !== f) continue; const p = PJ(c); K.glow(ctx, '#ff9a4a', p[0], p[1], 2.3, 0.3 * d * st.g); } if (f) { const p = PJ(st.lp); K.glow(ctx, '#ffc870', p[0], p[1], 1.5, 0.8); } ctx.globalAlpha = 1; K.norm(ctx); } },
      halo((I, h) => [h.x, h.y - 2.5, h.z + 5], 8.5, '#6a3fd8', 0.32), halo(at('ch', 0.8), 2.8, '#b48cff', 0.4, { side: undefined }),
      { at: here, shape: { k: 'ring', r: 6.6, r0: 2 }, rate: 11, prewarm: 2, life: [1, 2], speed: [0.4, 1.1], dir: 'up', tex: 'glint', size: [0.04, 0.2, 0.04], sj: [0.5, 1.5], alpha: [0, 0.9, 0], twinkle: 5, pick: ['#ffffff', '#dcc8ff', '#ffe2b0'] },
    ],
  };
  void S; void C; void PALE; void BY;
})();
