'use strict';
/* Aurafall — auras asked for by players. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C, V = A.FX.V;
  const sn = Math.sin, cs = Math.cos, hs = A.hash, PI = Math.PI;
  const { add, cross, nrm, lerp3, PJ, part, limb, paint, shade, curve, cl, ramp, wire, rad, dkn, aim } = A.FX.SOLID;
  const tone = (c, a) => A.rgb(c, a);

  // =====================================================================
  // UNGODLY — heaven would not have you, and neither would the other place, so each of them kept half.
  // One side of you is black light and the other is white, and the join does not quite hold. Two comets
  // chase each other round behind you, the dark one with a light heart and the light one with a dark
  // heart, and never catch up. Half a halo; where the other half was, a horn.
  // =====================================================================
  const RR = 8.3, OR = 1.36, UV = [150, 92, 255], UVH = [226, 204, 255], INK = [10, 7, 18], AU = [255, 190, 78], AUH = [255, 240, 204], IVO = [255, 252, 244];
  const ZC = 5.5;

  // ---- you, in two halves: every face of the body is given to its side, and the ones in the middle are cut ----
  function halve(h, st) {
    const L = h.faces, rig = h.rig; if (!L || !L.length || !rig || !rig.torso || L.cut2) return; L.cut2 = 1; st.seam = [];
    const n0 = L.length, side = (f, q) => {
      const k = A.R.shadeK(f.n), g = f.glove ? 0.62 : 1, w = Math.min(1, 0.64 + 0.38 * k), B = q < 0 ? [40 * k, 30 * k, 64 * k] : [255 * w, 250 * w, 236 * w * w]; f.half = q;
      if (f.rgb && g < 1) { f.fill = tone(A.mix(f.rgb, q < 0 ? [20, 14, 34] : [255, 246, 226], g), 1); f.stroke = q < 0 ? tone(UV, 0.9) : tone([214, 160, 70], 1); return; }
      f.fill = tone(B, 1); f.stroke = q < 0 ? tone([104, 66, 188], 1) : tone([214, 176, 108], 1);
    };
    for (let i = 0; i < n0; i++) {
      const f = L[i], p = f.part; if (!p) continue;
      if (p !== 'torso' && p !== 'head') { side(f, /L$/.test(p) ? -1 : 1); continue; }
      const O = A.R.M.ap(rig[p], [0, 0, 0]), X1 = A.R.M.ap(rig[p], [1, 0, 0]), X = [X1[0] - O[0], X1[1] - O[1], X1[2] - O[2]], xl = Math.hypot(X[0], X[1], X[2]), nx = (f.n[0] * X[0] + f.n[1] * X[1] + f.n[2] * X[2]) / xl;
      if (Math.abs(nx) > 0.7 || f.pts.length !== 8) { side(f, nx); continue; }
      // the two edges that run across you are the ones to cut
      const P = f.pts, ax = X[0], ay = BY(X[1], X[2]), e = (a, b) => { const x = P[b * 2] - P[a * 2], y = P[b * 2 + 1] - P[a * 2 + 1]; return [Math.abs(x * ay - y * ax) / (Math.hypot(x, y) || 1), x * ax + y * ay]; }, e0 = e(0, 1), e1 = e(1, 2), o = e0[0] < e1[0] ? 0 : 1, q = (i) => [P[((i + o) % 4) * 2], P[((i + o) % 4) * 2 + 1]], a = q(0), b = q(1), c = q(2), d = q(3), dir = (o ? e1 : e0)[1] > 0 ? 1 : -1, m1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m2 = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
      const g = Object.assign({}, f); f.pts = [...a, ...m1, ...m2, ...d]; g.pts = [...m1, ...b, ...c, ...m2]; side(f, -dir); side(g, dir); L.push(g); st.seam.push([m1, m2, f.close]);
    }
  }

  // a line round each half, so you stand out from whatever is behind you
  function edge(ctx, h, up) {
    if (!h.faces) return; ctx.save(); ctx.lineJoin = 'round'; ctx.globalAlpha = up;
    for (const [q, w, c] of [[1, 0.34, 'rgba(30,12,60,0.95)'], [-1, 0.34, 'rgba(20,8,44,0.9)'], [-1, 0.2, 'rgba(206,172,255,1)'], [1, 0.16, 'rgba(255,208,110,1)']]) { ctx.beginPath(); for (const f of h.faces) if (f.half * q > 0) { const p = f.pts; ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); } ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); }
    ctx.restore();
  }

  // ---- the two comets: ten blades each, that split round its heart at the nose and run off behind it ----
  const outer = (p) => (p < PI ? 1 : 1 + 0.1 * (p - PI)), inner = (p) => (p < PI / 2 ? 0 : p < PI ? 0.9 * -cs(p) : 0.9 + 0.1 * cl((p - PI) / 0.9));
  const NB = 12, LC = 0.47;
  const BLADE = Array.from({ length: NB }, (_, j) => { const m = (j + 0.5) / NB, sg = m < 0.5 ? -1 : 1; return { m, sg, ro: 0.225 + 0.27 * (Math.abs(2 * m - 1) - 0.1) / 0.8, th: 0.1 + 0.5 * hs(j * 4.7 + 2), end: PI * (sg < 0 ? 0.74 + 0.4 * m : 0.8 + 0.3 * m) + 0.3 * (hs(j * 9.1 + 1) - 0.5), fat: 0.56 + 0.34 * hs(j * 6.3 + 4), d: [0.2, -1, 0.7, -0.5, 1.2, -0.2, 0.9, -0.7, 0.5, -1.1, 0.8, 0.1][j], hue: hs(j * 3.3 + 7) }; });
  function comet(st, q) {
    const a0 = st.sp + (q > 0 ? PI : 0), t = st.t, G = st.G, R = RR * st.k, er = [cs(a0), sn(a0)], et = [-sn(a0), cs(a0)];
    const at = (x, y, d) => PJ([G.c[0] + (G.u[0] * x + G.w[0] * y) * R + G.n[0] * d, G.c[1] + (G.u[1] * x + G.w[1] * y) * R + G.n[1] * d, G.c[2] + (G.u[2] * x + G.w[2] * y) * R + G.n[2] * d]);
    // a point on blade b: s runs 0 at the nose, 1 where it passes its heart, 2 at its tip; e is across it, -1 to 1
    const on = (b, j, s, e) => {
      let r, w, x, y; const lift = b.d * K.ease(cl(s / 1.2));
      if (s < 1) { const h = b.th + (PI / 2 - b.th) * s; w = 0.025 * b.fat * Math.pow(cl(s / 0.55), 0.8); r = b.ro + e * w * b.sg; x = LC * er[0] + r * (cs(h) * et[0] + b.sg * sn(h) * er[0]); y = LC * er[1] + r * (cs(h) * et[1] + b.sg * sn(h) * er[1]); return at(x, y, lift + 0.25); }
      const u = s - 1, en = b.end + 0.14 * sn(t * 2.1 + j * 2.3 + q), p = en * u, i = inner(p), o = outer(p), k = K.ease(p / 1.5), m = LC + b.sg * b.ro + (b.m - LC - b.sg * b.ro) * k, wd = o - i; w = (0.025 + (wd / NB * 0.5 - 0.025) * cl(p / 0.8)) * b.fat * Math.pow(cl((1 - u) / 0.55), 0.8) * (1 + 0.5 * k);
      r = i + wd * m + e * w + 0.022 * sn(t * 3 + j * 1.9 - p * 2.8 + q) * cl((p - 1) / 1.4); const a = a0 - p; return at(cs(a) * r, sn(a) * r, lift * (1 + 0.8 * u) + 0.25);
    };
    const F = [new Path2D(), new Path2D()], H = new Path2D(), E = [], soft = (X, P) => { for (let i = 1; i < P.length - 1; i++) X.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); const l = P[P.length - 1]; X.lineTo(l[0], l[1]); }, run = (P, Q, X) => { X.moveTo(P[0][0], P[0][1]); soft(X, P); const R = Q.slice().reverse(); X.lineTo(R[0][0], R[0][1]); soft(X, R); X.closePath(); }, N = 24;
    BLADE.forEach((b, j) => { const A1 = [], B1 = [], C1 = [], ou = 1; for (let i = 0; i <= N; i++) { const s = (2 * i) / N; A1.push(on(b, j, s, ou)); B1.push(on(b, j, s, -ou)); C1.push(on(b, j, s, 0.3 * ou)); } run(A1, B1, F[b.hue > 0.55 ? 1 : 0]); run(A1, C1, H); E.push(A1); });
    const c = [0, 1, 2].map((i) => G.c[i] + (G.u[i] * er[0] + G.w[i] * er[1]) * LC * R + G.n[i] * 0.9);
    return { F, H, E, c, on, q };
  }
  function heart(ctx, o, t, k) {
    const p = PJ(o.c), r = OR * k, dark = o.q > 0, g = ctx.createRadialGradient(p[0] - r * 0.34, p[1] - r * 0.4, r * 0.05, p[0], p[1], r); if (r < 0.02) return;
    if (dark) { g.addColorStop(0, '#5a4488'); g.addColorStop(0.24, '#1a1030'); g.addColorStop(0.72, '#07040e'); g.addColorStop(0.9, '#2c1360'); g.addColorStop(1, '#a874ff'); }
    else { g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#fff6e0'); g.addColorStop(0.82, '#ffd98c'); g.addColorStop(1, '#fff3d0'); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fill();
  }

  // ---- textures ----
  V.def('inkshard', (g, c, v, N) => { const m = N / 2, r = K.rng(11 + v * 7), P = []; for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + 0.5 * r(), q = m * (k % 2 ? 0.34 + 0.2 * r() : 0.7 + 0.24 * r()); P.push([m + cs(a) * q * 0.62, m + sn(a) * q]); } const go = () => { g.beginPath(); P.forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); }; go(); g.fillStyle = 'rgba(12,8,22,1)'; g.fill(); g.lineWidth = N * 0.055; g.strokeStyle = V.rgba(c, 1); g.stroke(); }, { size: 40, vars: 3 });
  V.def('gildleaf', (g, c, v, N) => { const m = N / 2; g.translate(m, m); g.rotate(v * 0.8); g.beginPath(); g.moveTo(0, -m * 0.9); g.quadraticCurveTo(m * 0.46, -m * 0.1, 0, m * 0.9); g.quadraticCurveTo(-m * 0.46, -m * 0.1, 0, -m * 0.9); g.fillStyle = V.rgba(V.hot(c, 0.8), 1); g.fill(); g.beginPath(); g.moveTo(0, -m * 0.9); g.quadraticCurveTo(m * 0.46, -m * 0.1, 0, m * 0.9); g.closePath(); g.fillStyle = V.rgba(c, 1); g.fill(); }, { size: 36, vars: 3 });
  V.flip('whitefire', 8, 76, (u, v, t, o, i) => { const x = (u * 2 - 1) * 1.15, y = 1 - v, w = 0.5 * Math.pow(1 - y, 0.8) * Math.min(1, y * 7 + 0.25), n = K.surf.fbm(u * 3 + 8, v * 2.6 + i * 0.36, i * 0.2 + 9, 3) - 0.5, d = w - Math.abs(x + n * 0.6 * y) + n * 0.2; o[0] = cl(d * 4); o[1] = cl(d * 8); }, (c, l) => A.mix(c, [255, 255, 255], cl(l * 1.4)), 1);
  V.flip('duskfire', 8, 76, (u, v, t, o, i) => { const x = (u * 2 - 1) * 1.15, y = 1 - v, w = 0.5 * Math.pow(1 - y, 0.8) * Math.min(1, y * 7 + 0.25), n = K.surf.fbm(u * 3 + 3, v * 2.6 + i * 0.36, i * 0.2 + 2, 3) - 0.5, d = w - Math.abs(x + n * 0.6 * y) + n * 0.2; o[0] = 1 - cl(d * 3.2); o[1] = cl(d * 9); }, (c, l) => A.mix([30, 12, 66], A.mix(c, [236, 214, 255], cl(l * 2 - 1.1)), cl(l * 1.5)), 1);
  V.def('joinspark', (g, c, v, N) => { const m = N / 2; rad(g, m, m, m * 0.7, [[0, V.rgba(V.hot(c, 0.9), 1)], [0.3, V.rgba(c, 0.5)], [1, V.rgba(c, 0)]]); g.fillStyle = V.rgba(V.hot(c, 0.85), 1); g.beginPath(); g.moveTo(m, 0); g.lineTo(m * 1.09, m); g.lineTo(m, N); g.lineTo(m * 0.91, m); g.fill(); }, { size: 44 });

  // ---- solid pieces ----
  const GOLD = ramp([150, 92, 26], [255, 214, 112], [255, 250, 220], 0.6, 0.55), HORN = (l, f, z) => A.rgb(A.mix(A.mix(A.mix([14, 9, 24], [74, 54, 112], l), [176, 128, 255], 0.75 * Math.pow(1 - f, 2.2)), [214, 176, 255], cl((z - 0.72) * 2.6))), OBS = ramp([10, 6, 18], [62, 44, 100], [190, 140, 255], 0.95, 0.4), PEARL = ramp([206, 176, 128], [255, 250, 238], [255, 224, 150], 0.7, 0.3);
  const HC = curve([[-0.4, -0.22, 0.6], [-0.92, -0.3, 0.74], [-1.45, -0.4, 1.25], [-1.6, -0.45, 2.05], [-1.22, -0.4, 2.65], [-0.74, -0.32, 2.86]], 4), HR = HC.map((_, i) => { const z = i / (HC.length - 1); return 0.27 * Math.pow(1 - z, 0.7) * (i % 2 ? 1.13 : 0.93) + 0.02; });
  const HALO = (a, r = 1.45) => [cs(a) * r, sn(a) * r, 1.62 + 0.2 * cs(a)];
  function build(I, h) {
    const st = I.st, t = st.t, L = [], hp = (v) => part(h, 'head', v), k = st.up;
    limb(L, HC.map((p) => hp([p[0] * (0.3 + 0.7 * k), p[1], p[2] * (0.3 + 0.7 * k)])), HR.map((r) => r * k), 6, HORN);
    // the half of the halo that is left, and what the other half broke into
    const arc = (a, b, n, w, col, dz = 0, r) => { const P = [], R = []; for (let i = 0; i <= n; i++) { const p = HALO(a + ((b - a) * i) / n, r); P.push(hp([p[0], p[1], p[2] + dz])); R.push(w * k); } limb(L, P, R, 4, col, { cap: 1, off: 0.5 }); };
    arc(-1.42, 1.5, 12, 0.15, GOLD);
    for (let i = 0; i < 3; i++) { const a = -0.9 + 0.9 * i, r = 1.86 + 0.05 * sn(t * 2 + i), u = nrm([cs(a), sn(a), 0.5]), p = HALO(a, r), q = add(p, u, i === 1 ? 1.05 : 0.7); limb(L, [hp(p), hp(lerp3(p, q, 0.35)), hp(q)], [0.02, 0.15 * k, 0.01], 4, GOLD); }
    [[1.86, 2.2], [2.5, 2.72], [-1.95, -1.72]].forEach(([a, b], i) => arc(a, b, 2, 0.15, OBS, 0.12 * sn(t * 1.6 + i * 2) + 0.14 * i, 1.5 + 0.12 * i));
    // three of theirs and three of the others', going round you, one lot rising while the other sinks
    st.tips = [];
    for (let i = 0; i < 6; i++) { const q = i % 2 ? 1 : -1, a = (i / 6) * TAU + t * 0.42, r = 6.9 + 0.4 * sn(t * 0.7 + i), z = 2.9 + q * 1.35 * sn(t * 0.8 + i * 0.2) + 0.5 * hs(i * 3.1), H = (1 + 0.6 * hs(i * 5.7)) * k, x = h.x + cs(a) * r, y = h.y + sn(a) * r * 0.9, ln = nrm([0.3 * cs(a + 0.6 + t * 0.4), 0.3 * sn(a + 0.6 + t * 0.4), q]), c = [x, y, h.z + z]; limb(L, [add(c, ln, -H * 0.62), add(c, ln, -H * 0.1), add(c, ln, H * 0.25), add(c, ln, H * 1.15)], [0.01, 0.46 * k, 0.38 * k, 0.01], q < 0 ? 4 : 5, q < 0 ? OBS : PEARL); st.tips.push([add(c, ln, H * 1.15), q]); }
    L.sort((p, q) => p.d - q.d); st.L = L; st.cut = shade(L);
  }

  const side3 = (h, q) => () => { const d = K.dirs(h), x = q * A.rnd(0.35, 1.9), y = A.rnd(-0.5, 0.5); return [[d.rx * x + d.fx * y, d.ry * x + d.fy * y, A.rnd(0.4, 5)], null]; };
  const half = (q) => ({ k: 'fn', fn: (I, h) => side3(h, q)() }), at0 = (I, h) => [h.x, h.y, h.z + (I.st.dz || 0)], HEART = (i) => (I, h) => (I.st.cm ? I.st.cm[i].c : [h.x, h.y - 1, h.z + ZC]), hand = (q) => (I, h) => K.hand(h, q);
  const along = (i) => ({ k: 'fn', fn: (I, h) => { const c = I.st.cm && I.st.cm[i]; if (!c) return [[0, 0, 0], null]; const G = I.st.G, p = A.rnd(1.2, 3.6), a = I.st.sp + (i ? PI : 0) - p, r = RR * outer(p) * A.rnd(0.94, 1.06); return [[G.u[0] * cs(a) * r + G.w[0] * sn(a) * r, G.u[1] * cs(a) * r + G.w[1] * sn(a) * r, G.u[2] * cs(a) * r + G.w[2] * sn(a) * r], null]; } }), MID = (I, h) => (I.st.G ? I.st.G.c : [h.x, h.y - 1, h.z + ZC]);

  A.FX.SIG.ungodly = {
    plateZ: 23.2, soft: 1, view: { k: 0.35, y: -7 }, reach: { rx: 12.4, up: 25, dn: 8.5, mv: 4 }, clearSolid: 0.35,
    occlude(ctx, I) { const st = I.st; ctx.fillStyle = '#000'; if (st.cut) ctx.fill(st.cut); if (st.cm) { const p = PJ(st.cm[1].c); ctx.beginPath(); ctx.arc(p[0], p[1], 0.88 * OR * st.k, 0, TAU); ctx.fill(); } },
    init(I, st) { st.t = st.up = st.mv = 0; st.k = 0.01; st.sp = 0.6; st.lx = null; st.L = st.cut = st.cm = st.G = null; st.seam = []; st.tips = []; },
    tint: () => ({ c: [255, 255, 255], k: 0, e: 0, ol: 1 }),
    light: () => ({ r: 17, c: '#f4e4ff', f: 0.8, g: 0.34 }),
    // one hand up for what is above, one hand down for what is below
    pose(I, h) {
      const st = I.st, t = st.t || 0, m = st.mv || 0, H = h || st.h, d = H ? K.dirs(H) : { fx: 0, fy: 1 }; if (Math.abs(d.fy) > 0.3) st.as = d.fy > 0 ? 1 : -1; const s = st.as || 1, r = aim(d.fx, d.fy, [s * 0.9, -0.15 + 0.5 * m * sn(1), 0.5 + 0.08 * sn(t * 1.3) - 0.35 * m]), l = aim(d.fx, d.fy, [-s * 0.9, 0.1, -0.52 + 0.08 * sn(t * 1.3 + 1)]);
      return { dz: (st.dz = 1.0 + 0.16 * sn(t * 1.1)), bob: 0, lean: 0.05 + 0.24 * m, roll: 0.05 * sn(t * 0.8) * (1 - m), look: 0.08 - 0.1 * m, headYaw: 0.08 * sn(t * 0.6), armR: r[0], armRside: r[1], armL: l[0], armLside: l[1], legR: 0.06 - 0.5 * m + 0.06 * sn(t * 1.2), legL: 0.55 - 0.85 * m + 0.05 * sn(t * 1.2 + 1), legLside: 0.06 };
    },
    update(I, dt, h) {
      const st = I.st; st.h = h; st.t += dt; st.up = K.ease(Math.min(1, st.t / 0.9)); st.k = 0.25 + 0.75 * st.up; st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5); st.sp += dt * (0.95 + 0.7 * st.mv);
      if (st.lx === null || Math.hypot(st.lx - h.x, st.ly - h.y) > 5) { st.lx = h.x; st.ly = h.y; } const k = Math.min(1, dt * 9); st.lx += (h.x - st.lx) * k; st.ly += (h.y - st.ly) * k;
      // the plane they run in leans about, so it is never a picture on a wall
      const n = nrm([0.34 * sn(st.t * 0.55), C + 0.1 * sn(st.t * 0.4), S + 0.3 * cs(st.t * 0.47)]), u = nrm(cross(n, [0, -S, C]).map((v) => -v)), w = nrm(cross(n, u)); if (u[0] < 0) for (let i = 0; i < 3; i++) u[i] = -u[i]; if (w[2] < 0) for (let i = 0; i < 3; i++) w[i] = -w[i];
      st.G = { c: [st.lx, st.ly - 1.3, h.z + ZC + (st.dz || 1) * 0.6], u, w, n }; st.cm = [comet(st, -1), comet(st, 1)]; build(I, h);
    },
    ground(ctx, I, h) {
      const st = I.st, d = K.dirs(h); ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.globalAlpha = st.up;
      for (const [q, c, a] of [[-1, '14,6,34', 0.72], [1, '255,240,206', 0.42]]) { const x = d.rx * q * 1.5, y = d.ry * q * 1.5, g = ctx.createRadialGradient(x, y, 0.2, x, y, 3.6); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, TAU); ctx.fill(); }
      ctx.restore();
    },
    solidBack(ctx, I, h) {
      const st = I.st; if (!st.cm) return; ctx.save(); ctx.globalAlpha = st.up; const R = RR * 1.75 * st.k;
      for (const o of st.cm) { const p = PJ(o.c), D = o.q < 0; [0, 1].forEach((i) => { const g = ctx.createRadialGradient(p[0], p[1], 0.6, p[0], p[1], R); for (const [k, c] of (D ? [[[0, [74, 38, 158]], [0.3, [24, 12, 52]], [1, [12, 8, 24]]], [[0, [132, 84, 240]], [0.35, [66, 28, 150]], [1, [38, 14, 96]]]] : [[[0, [255, 255, 255]], [0.45, [255, 250, 234]], [1, [255, 226, 160]]], [[0, [255, 240, 200]], [0.4, [255, 212, 122]], [1, [240, 160, 50]]]])[i]) g.addColorStop(k, tone(c, 1)); ctx.fillStyle = g; ctx.fill(o.F[i]); });
        ctx.fillStyle = D ? tone([122, 74, 226], 0.42) : tone([255, 255, 255], 0.55); ctx.fill(o.H); }
      ctx.restore(); for (const o of st.cm) heart(ctx, o, st.t, st.k); paint(ctx, st.L, false, h.y);
    },
    solidFront(ctx, I, h) { if (I.st.L) paint(ctx, I.st.L, true, h.y); },
    back(ctx, I, h) { halve(h, I.st); edge(ctx, h, I.st.up); }, front() {},
    vfx: () => [
      // the light along their edges, and what runs through them
      { kind: 'draw', side: -1, draw: (ctx, I, h, pass) => {
        const st = I.st; if (pass === 'front' || !st.cm) return; const t = st.t, dk = dkn(h); K.add(ctx); ctx.lineJoin = ctx.lineCap = 'round';
        if (dk > 0.05) { ctx.fillStyle = tone([255, 236, 196], 0.95 * dk * st.up); ctx.fill(st.cm[1].F[0]); ctx.fillStyle = tone([255, 200, 110], 1 * dk * st.up); ctx.fill(st.cm[1].F[1]); { const p = PJ(st.cm[0].c); ctx.fillStyle = tone([255, 230, 180], 0.85 * dk * st.up); ctx.beginPath(); ctx.arc(p[0], p[1], OR * st.k, 0, TAU); ctx.fill(); } ctx.fillStyle = tone([96, 44, 210], 0.34 * dk * st.up); ctx.fill(st.cm[0].F[1]); ctx.fill(st.cm[0].H); }
        for (const o of st.cm) { const D = o.q < 0, c = D ? UV : AU, hc = D ? UVH : AUH; o.E.forEach((E, j) => { const last = j === NB - 1, md = (i) => (i <= 0 ? E[0] : i >= E.length ? E[E.length - 1] : [(E[i - 1][0] + E[i][0]) / 2, (E[i - 1][1] + E[i][1]) / 2]), n = 6, z = Math.ceil(E.length / n); for (let q = 0; q < n; q++) { const u = (q + 0.5) / n, a = Math.min(1, u * 6) * (1 - 0.75 * u), i0 = q * z, i1 = Math.min(E.length, i0 + z); if (i0 >= i1) break; ctx.beginPath(); let m = md(i0); ctx.moveTo(m[0], m[1]); for (let i = i0; i < i1; i++) { m = md(i + 1); ctx.quadraticCurveTo(E[i][0], E[i][1], m[0], m[1]); } if (last) { ctx.lineWidth = 0.56; ctx.strokeStyle = tone(c, 0.16 * a * st.up); ctx.stroke(); } ctx.lineWidth = last ? 0.11 : 0.055; ctx.strokeStyle = tone(last ? hc : D ? [186, 140, 255] : [255, 206, 110], a * st.up); ctx.stroke(); } });
          // what runs along them
          for (let i = 0; i < 24; i++) { const j = i % NB, b = BLADE[j], T = t * (0.5 + 0.3 * hs(i * 3.7)) + hs(i * 7.3), u = T - Math.floor(T), s0 = 2.25 * u, L = 0.3 + 0.35 * hs(i * 2.1), e = hs(i * 5.9 + Math.floor(T)) * 1.6 - 0.8; for (let s = 0; s < 5; s++) { const a = s0 - (L * s) / 5, z = s0 - (L * (s + 1)) / 5; if (z < 0.02 || a > 1.98) continue; const P = o.on(b, j, a, e), Q = o.on(b, j, z, e); ctx.strokeStyle = tone(s < 2 ? hc : c, (1 - s / 5) * cl((2 - a) * 4) * st.up); ctx.lineWidth = (0.115 - 0.017 * s) * (0.6 + 0.8 * hs(i * 5.1)); ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]); ctx.stroke(); } } }
        K.norm(ctx); ctx.lineCap = 'butt'; } },
      { lo: 1, kind: 'glow', side: -1, at: HEART(0), r: 4.6, color: '#fff0cc', alpha: 0.6, pulse: [0.08, 2.1] },
      { lo: 1, kind: 'glow', side: -1, at: HEART(1), r: 4.6, color: '#8a4cff', alpha: 0.7, pulse: [0.08, 2.4] },
      // without the late light the glow lands on top of them, so they are put back over it
      { kind: 'draw', side: -1, draw: (ctx, I, h, pass) => { const st = I.st; if (pass === 'front' || I.q >= 0.5 || !st.cm) return; ctx.globalAlpha = st.up; for (const o of st.cm) heart(ctx, o, st.t, st.k); ctx.globalAlpha = 1; paint(ctx, st.L, false, h.y); } },
      // each heart has a small hard corona
      { on: 1, kind: 'draw', side: -1, draw: (ctx, I, h, pass) => { const st = I.st; if (pass !== 'front' || !st.cm) return; K.add(ctx); for (const o of st.cm) { const p = PJ(o.c), r = OR * st.k, c = o.q > 0 ? UV : AU, hc = o.q > 0 ? UVH : [255, 255, 255]; ctx.lineWidth = 0.08; ctx.strokeStyle = tone(hc, 0.95 * st.up); ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.stroke(); for (let i = 0; i < 3; i++) { const a = st.t * (1.6 + i * 0.5) * o.q + i * 2.1; ctx.lineWidth = 0.07 - 0.014 * i; ctx.strokeStyle = tone(i ? c : hc, 0.9 * st.up); ctx.beginPath(); ctx.ellipse(p[0], p[1], r * (1.34 + 0.17 * i), r * (1.34 + 0.17 * i) * (0.86 - 0.2 * i), a * 0.3 + i, a, a + 1.9 - 0.3 * i); ctx.stroke(); } } K.norm(ctx); } },
      // what they throw off behind them
      { solid: 1, add: 0, side: -1, at: MID, shape: along(0), rate: 34, prewarm: 2, life: [0.9, 1.7], speed: [0.2, 0.8], dir: 'out', tex: 'inkshard', size: [0.13, 0.42, 0.05], sj: [0.5, 1.7], alpha: [0, 1, 1, 0], pick: ['#a874ff', '#7a3cff', '#d8b8ff'], rot: [0, TAU], spin: [-3, 3] },
      { side: -1, at: MID, shape: along(1), rate: 38, prewarm: 2, life: [0.9, 1.8], speed: [0.2, 0.8], dir: 'out', tex: 'gildleaf', size: [0.1, 0.4, 0.05], sj: [0.5, 1.6], alpha: [0, 1, 1, 0], pick: ['#ffc860', '#ffe6b0', '#ffffff'], rot: [0, TAU], spin: [-3, 3] },
      // the two fires in your hands
      { local: 1, at: hand(-1), shape: { k: 'sphere', r: 0.18 }, rate: 20, prewarm: 1, life: [0.35, 0.65], speed: [0.8, 1.7], dir: 'up', solid: 1, add: 0, tex: 'duskfire', fps: 14, size: [0.42, 0.74, 0.3], sj: [0.7, 1.3], alpha: [0, 1, 0.9, 0], pick: ['#8a4cff', '#a060ff', '#7a3cff'], rot: [-0.35, 0.35] },
      { local: 1, at: hand(1), shape: { k: 'sphere', r: 0.18 }, rate: 20, prewarm: 1, life: [0.35, 0.65], speed: [0.8, 1.7], dir: 'up', tex: 'whitefire', fps: 14, size: [0.42, 0.72, 0.3], sj: [0.7, 1.3], alpha: [0, 0.95, 0.8, 0], pick: ['#ffc860', '#ffd88a'], rot: [-0.35, 0.35] },
      // two small ones that go round you, in front as well as behind
      { side: 0, kind: 'orbit', n: 1, at: (I, h) => [h.x, h.y, h.z + 2.4], r: 3.2, speed: 2.1, tilt: 0.3, body: { tex: 'joinspark', size: 0.5, color: '#b48cff' }, trail: { time: 0.75, width: [0.16, 0], color: ['#f0e4ff', '#9a5aff', '#4a1cc0'], alpha: [1, 0.8, 0] } },
      { side: 0, kind: 'orbit', n: 1, phase: 0.5, at: (I, h) => [h.x, h.y, h.z + 2.4], r: 3.2, speed: 2.1, tilt: 0.3, body: { tex: 'joinspark', size: 0.5, color: '#ffd27a' }, trail: { time: 0.75, width: [0.16, 0], color: ['#ffffff', '#ffd27a', '#ff9a2a'], alpha: [1, 0.8, 0] } },
      // your dark side comes away upward, and your light side settles on you
      { solid: 1, add: 0, at: at0, shape: half(-1), rate: 24, prewarm: 2, life: [0.8, 1.6], speed: [0.5, 1.6], dir: 'up', tex: 'inkshard', size: [0.05, 0.22, 0.03], sj: [0.5, 1.7], alpha: [0, 1, 1, 0], pick: ['#a874ff', '#7a3cff'], rot: [0, TAU], spin: [-4, 4] },
      { at: at0, shape: half(1), rate: 26, prewarm: 2, life: [1, 2], speed: [-0.9, -0.3], dir: 'up', tex: 'gildleaf', size: [0.04, 0.2, 0.03], sj: [0.5, 1.6], alpha: [0, 1, 1, 0], pick: ['#ffd27a', '#ffffff', '#ffe9bc'], rot: [0, TAU], spin: [-2, 2] },
      // the join
      { on: 1, kind: 'draw', side: 1, draw: (ctx, I, h, pass) => { const st = I.st; if (pass !== 'front' || !st.seam || !st.seam.length) return; K.add(ctx); ctx.lineCap = 'round'; const f = Math.floor(st.t * 14); st.seam.forEach(([a, b], n) => { const P = [], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; for (let i = 0; i <= 5; i++) { const u = i / 5, j = i && i < 5 ? (hs(f * 3.1 + i * 7.7 + n * 13) - 0.5) * 0.22 : 0; P.push([a[0] + dx * u - (dy / l) * j, a[1] + dy * u + (dx / l) * j]); } wire(ctx, P, [[0.26, 0.2, UV], [0.13, 0.4, AU], [0.05, 1, [255, 255, 255]]]); }); K.norm(ctx); ctx.lineCap = 'butt'; } },
      { at: (I, h) => K.chest(h, 0, 0.4), shape: { k: 'fn', fn: (I, h) => [[0, 0.1, A.rnd(-1, 2.2)], null] }, rate: 9, life: [0.2, 0.45], tex: 'joinspark', size: [0.05, 0.62, 0], sj: [0.5, 1.4], alpha: [1, 1, 0], pick: ['#ffffff', '#d8b8ff', '#ffe2a0'], rot: [-0.3, 0.3] },
      // where you go, the lines come off each side of you
      ...[[-1, 0.5, 0.2], [-1, 1.9, 0.34], [-1, 3.3, 0.16], [1, 0.9, 0.16], [1, 2.4, 0.34], [1, 3.9, 0.2]].map(([q, z, w], i) => ({ side: -1, kind: 'trail', at: (I, h) => { const d = K.dirs(h); return [h.x + d.rx * q * 0.8 - d.fx * 0.3, h.y + d.ry * q * 0.8 - d.fy * 0.3, h.z + 0.6 + z + 0.16 * sn(I.st.t * 3 + i * 1.7)]; }, time: 0.55 + 0.35 * hs(i * 3.3), width: [w, w * 0.8, 0], color: q < 0 ? ['#e6d4ff', '#8a4cff', '#4a1cc0'] : ['#ffffff', '#ffd27a', '#ffa030'], alpha: [1, 0.85, 0], when: (I) => I.st.mv })),
    ],
  };
})();
