'use strict';
/* Aurafall — Event Horizon, rank 7. The sky has torn open over you and there is a hole in it. Everything
   falls in: starlight, bent into arcs on the way; the ground, a slab at a time, drawn out into thin hot
   thread; and you, one thin copy after another. You are still here. It has not worked out why. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C, V = A.FX.V, F = K.surf;
  const sn = Math.sin, cs = Math.cos, hs = A.hash;
  const { add, sub, cross, nrm, lerp3, PJ, paint, shade, cl, slab, limb, rad, dkn } = A.FX.SOLID;
  // the hole's size, where it hangs, how far the tear reaches, and how the disk lies
  const RS = 2.8, HY = -3.2, HZ = 8.7, VR = 6.9, TILT = -0.2, FL = 0.17, DR = 3.9;
  const SCR = () => [[1, 0, 0], [0, -S, C]], DEPTH = [0, C, S], JD = [sn(TILT), -S * cs(TILT), C * cs(TILT)];
  const DISK = () => [[cs(TILT), 0, -sn(TILT) / C], [0, 1, 0]];
  const HW = (I, h) => I.st.c3 || [h.x, h.y + HY, h.z + HZ], B = (z) => (I, h) => [h.x, h.y, h.z + z];
  const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // ---- what it is made of ----
  // the disk: threads of white-hot matter, cooling to a dull red where it is furthest out
  const HOT = F.ramp([[0, '#fffdf0'], [0.15, '#fff0b8'], [0.34, '#ffc648'], [0.57, '#ff7a18'], [0.8, '#cc340a'], [1, '#420c06']]);
  // the side coming toward you is brighter, the side going away redder
  const beamed = (g, w, h) => { g.globalCompositeOperation = 'source-atop'; const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(255,240,190,0.34)'); q.addColorStop(0.34, 'rgba(255,214,120,0.16)'); q.addColorStop(0.55, 'rgba(120,20,0,0.04)'); q.addColorStop(1, 'rgba(110,8,0,0.5)'); g.fillStyle = q; g.fillRect(0, 0, w, h); };
  // the light that has gone right round the hole and come out again
  V.def('photonring', (g, c, v, N) => { const m = N / 2, R = m / 1.3; for (const [w, a, k] of [[0.12, 0.1, 0], [0.066, 0.24, 0.1], [0.03, 0.62, 0.45], [0.012, 1, 0.92]]) { const q = g.createLinearGradient(m - R, 0, m + R, 0); q.addColorStop(0, V.rgba(V.hot(c, k), a)); q.addColorStop(0.5, V.rgba(V.hot(c, k * 0.8), a * 0.8)); q.addColorStop(1, V.rgba(A.mix(c, [255, 110, 40], 0.6), a * 0.62)); g.strokeStyle = q; g.lineWidth = N * w; g.beginPath(); g.arc(m, m, R, 0, TAU); g.stroke(); } }, { size: 380 });
  // a thread of light: a bright head and a long thin tail
  V.def('fallthread', (g, c, v, N) => { const q = g.createLinearGradient(0, 0, N, 0); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.6, V.rgba(c, 0.5)); q.addColorStop(0.92, V.rgba(V.hot(c, 0.7), 1)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.moveTo(0, N / 2); g.quadraticCurveTo(N * 0.7, N * 0.34, N * 0.96, N * 0.36); g.arc(N * 0.92, N / 2, N * 0.14, -1.3, 1.3); g.quadraticCurveTo(N * 0.7, N * 0.66, 0, N / 2); g.fill(); }, { size: 48 });
  V.def('coldstar', (g, c, v, N) => { const m = N / 2; rad(g, m, m, m * 0.5, [[0, '#fff'], [0.25, V.rgba(V.hot(c, 0.5), 0.8)], [1, V.rgba(c, 0)]]); g.fillStyle = V.rgba(V.hot(c, 0.75), 1); for (let k = 0; k < 4; k++) { g.save(); g.translate(m, m); g.rotate((k / 4) * TAU); g.beginPath(); g.moveTo(0, -N * 0.03); g.quadraticCurveTo(m * 0.16, -N * 0.012, m * (k % 2 ? 0.98 : 0.62), 0); g.quadraticCurveTo(m * 0.16, N * 0.012, 0, N * 0.03); g.fill(); g.restore(); } }, { size: 52 });
  // hot crumbs, and the dirt they were
  V.def('hotcrumb', (g, c, v, N) => { const m = N / 2, r = K.rng(7 + v * 5); rad(g, m, m, m, [[0, V.rgba(c, 0.6)], [0.4, V.rgba(c, 0.2)], [1, V.rgba(c, 0)]]); g.fillStyle = V.rgba(V.hot(c, 0.65), 1); g.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU, q = m * (0.24 + 0.2 * r()); g.lineTo(m + cs(a) * q, m + sn(a) * q); } g.fill(); }, { size: 34, vars: 3 });
  V.def('clod', (g, c, v, N) => { const m = N / 2, r = K.rng(3 + v * 9), P = []; for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU, q = m * (0.62 + 0.32 * r()); P.push([m + cs(a) * q, m + sn(a) * q]); } g.fillStyle = V.rgba([c[0] * 0.55, c[1] * 0.5, c[2] * 0.5], 1); g.beginPath(); P.forEach((p) => g.lineTo(p[0], p[1])); g.fill(); g.fillStyle = V.rgba(c, 1); g.beginPath(); P.forEach((p) => g.lineTo(m * 0.9 + (p[0] - m) * 0.68, m * 0.82 + (p[1] - m) * 0.6)); g.fill(); }, { size: 30, vars: 3 });
  // the threads that run from your hand to it
  V.band('pullthread', 3, (g, w, N, c, i) => { for (let k = 0; k < 4; k++) { const f = (x) => N * (0.1 * (k - 1.5) + 0.05 * sn(((i + x) / 3) * TAU * (1 + (k % 2)) + k * 2)); V.lit(g, c, N * (k === 1 ? 0.022 : 0.012), k === 1 ? 1 : 0.7, (p) => { for (let j = 0; j <= 8; j++) p.lineTo((j / 8 - 0.5) * w, f(j / 8)); }); } }, { size: 96 });

  // ---- the disk, and the light bent over the hole: thin lines of matter, every one at its own speed, the
  // closest the quickest; worked out about thirty times a second ----
  const DW = 760, DH = 164, HN = 420, HR = 1.86, NL = 104, NB = 40;
  const LANE = Array.from({ length: NL }, (_, i) => { const q = 1.16 + (DR - 1.22) * Math.pow((i + hs(i * 3.7)) / NL, 1.25); return { q, a: hs(i * 7.1) * TAU, w: 3.3 * Math.pow(1.2 / q, 1.5) * (0.85 + 0.3 * hs(i * 2.3)), l: 0.7 + 2.3 * hs(i * 5.9), k: 0.35 + 0.65 * hs(i * 1.7), z: (1.4 + 5.6 * Math.pow(hs(i * 4.3), 2)) * (0.55 + 0.6 * (q / DR)) }; });
  const BEND = Array.from({ length: NB }, (_, i) => { const q = 1.05 + 0.76 * Math.pow((i + hs(i * 5.3)) / NB, 1.2); return { q, a: hs(i * 9.7) * TAU, w: 1.7 / q, l: 0.9 + 2.2 * hs(i * 3.1), k: 0.35 + 0.65 * hs(i * 2.9), z: 1.5 + 5 * Math.pow(hs(i * 6.1), 1.9) }; });
  const heat = (q, w) => { const c = F.at(HOT, Math.round(cl(q) * 255)); return A.mix([c[0], c[1], c[2]], [255, 250, 230], w); };
  // one line: a thin tail that thickens and whitens into its head
  const line = (g, x, y, rx, ry, a, o, q, u) => { const n = o.z > 3.4 ? 6 : 3; for (let j = 0; j < n; j++) { const e = (j + 1) / n; g.lineCap = j === n - 1 ? 'round' : 'butt'; g.strokeStyle = A.rgb(heat(q, 0.55 * o.k * e * e), (0.3 + 0.7 * o.k) * e); g.lineWidth = o.z * u * (0.4 + 0.6 * e); g.beginPath(); g.ellipse(x, y, rx, ry, 0, a + (o.l * j) / n, a + o.l * e + 0.01); g.stroke(); } };
  function matter(I, st, t) {
    if (st.mc && Math.abs(t - st.mt) < (I.q < 0.7 ? 0.07 : 0.032)) return; st.mt = t; const few = I.q < 0.5 ? 2 : 1;
    if (!st.mc) { st.mc = cvs(DW, DH); st.hc = cvs(HN, HN); }
    let g = st.mc.getContext('2d'), k = DW / 2 / DR; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, DW, DH);
    // the glow of all of it together
    g.save(); g.translate(DW / 2, DH / 2); g.scale(DW / 2, (DW / 2) * FL); { const q = g.createRadialGradient(0, 0, 1 / DR, 0, 0, 0.94); q.addColorStop(0, 'rgba(214,112,24,0.95)'); q.addColorStop(0.2, 'rgba(196,72,10,0.9)'); q.addColorStop(0.6, 'rgba(170,40,8,0.7)'); q.addColorStop(0.86, 'rgba(110,18,6,0.34)'); q.addColorStop(1, 'rgba(90,10,4,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.arc(0, 0, 1 / DR, 0, TAU, true); g.fill(); } g.restore();
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt';
    for (let i = 0; i < NL; i += few) { const o = LANE[i]; line(g, DW / 2, DH / 2, o.q * k, o.q * k * FL, o.a + t * o.w, o, 0.06 + 0.8 * Math.pow((o.q - 1.1) / (DR - 1.1), 0.8), 1); }
    beamed(g, DW, DH);
    if ((st.odd = !st.odd) && t - st.mh < 0.09) return; st.mh = t;
    g = st.hc.getContext('2d'); k = HN / 2; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, HN, HN); g.lineCap = 'butt'; { const q = g.createRadialGradient(k, k, k / HR, k, k, k * 0.98); q.addColorStop(0, 'rgba(255,190,100,0.8)'); q.addColorStop(0.22, 'rgba(220,96,20,0.36)'); q.addColorStop(0.7, 'rgba(120,36,14,0.16)'); q.addColorStop(1, 'rgba(90,14,4,0)'); g.fillStyle = q; g.beginPath(); g.arc(k, k, k, 0, TAU); g.fill(); } g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < NB; i += few) { const o = BEND[i], R = (o.q / HR) * k; line(g, k, k, R, R, o.a - t * o.w, o, 0.04 + 0.62 * ((o.q - 1.05) / 0.76), 0.9); }
    // over the top of it in full, thinner underneath, and nothing hard where it meets the disk
    g.globalCompositeOperation = 'destination-in'; { const q = g.createLinearGradient(0, 0, 0, HN); q.addColorStop(0, '#000'); q.addColorStop(0.36, '#000'); q.addColorStop(0.5, 'rgba(0,0,0,0.3)'); q.addColorStop(0.62, 'rgba(0,0,0,0.6)'); q.addColorStop(0.78, 'rgba(0,0,0,0.5)'); q.addColorStop(0.86, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, HN, HN); }
    beamed(g, HN, HN);
  }
  const at = (ctx, st, fn) => { ctx.save(); ctx.translate(st.c[0], st.c[1]); ctx.rotate(st.tl); fn(ctx); ctx.restore(); };
  const round = (ctx, st) => { ctx.beginPath(); ctx.rect(st.c[0] - 30, st.c[1] - 30, 60, 60); ctx.arc(st.c[0], st.c[1], RS * 1.0, 0, TAU, true); ctx.clip(); };
  const disk = (ctx, st, near, lap = 0) => at(ctx, st, (c) => { const w = RS * DR, hh = (w * DH) / DW, k = (w * 2) / DW; c.drawImage(st.mc, 0, near ? DH / 2 : 0, DW, DH / 2 + lap, -w, near ? 0 : -hh, w * 2, hh + lap * k); });
  const arch = (ctx, st) => at(ctx, st, (c) => { const w = RS * HR; c.drawImage(st.hc, -w, -w, w * 2, w * 2); });
  const ring = (ctx, st) => at(ctx, st, (c) => { const w = RS * 1.3 * 1.01; c.drawImage(V.tex('photonring', '#ffcf7a'), -w, -w, w * 2, w * 2); });

  // ---- the sky, coming apart round it: sharp dark slashes of it, a thin cold light along each one, that
  // wheel round and close in; and all the stars there were, streaming down after them ----
  const NS = 26, NP = 460, ARMS = 5;
  function slashes(st, t) {
    const L = []; for (let i = 0; i < NS; i++) {
      const T = t / 4.2 + i / NS, n = Math.floor(T), u = T - n, h = i * 3.7 + n * 1.9, e = Math.pow(u, 1.4), R = VR * (1.3 - 0.42 * e + 0.1 * hs(h + 3)), dp = 0.3 + 0.2 * hs(h + 7), sp = 0.95 + 0.75 * hs(h), w = VR * (0.13 + 0.13 * hs(h + 5)) * Math.pow(sn(Math.PI * Math.min(1, 0.12 + 0.88 * u)), 0.6), a = ((i * 7) / NS) * TAU + n * 2.4 + 0.3 * hs(h + 4) + 2.4 * u, f = hs(h + 9) * TAU, sq = 0.86 + 0.14 * hs(h + 2);
      const O = [], N = [], E = [], M = []; for (let j = 0; j <= 14; j++) { const z = j / 14, b = a + sp * z, m = Math.pow(sn(Math.PI * Math.pow(z, 0.8)), 1.2), Rz = R * (1 - dp * Math.pow(z, 1.25)), q = (r) => { const x = cs(b - f) * r, y = sn(b - f) * r * sq; return [st.c[0] + (x * cs(f) - y * sn(f)) * st.up, st.c[1] + (x * sn(f) + y * cs(f)) * st.up]; }; O.push(q(Rz)); N.push(q(Rz - w * m)); E.push(q(Rz - Math.min(w * 0.22, 0.13) * m)); M.push(q(Rz - w * 0.42 * m)); }
      L.push({ O, N, E, M, a: cl(u * 6) * cl((1 - u) * 5), i });
    } st.sl = L;
  }
  const band = (ctx, P, Q) => { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let j = 1; j < P.length; j++) ctx.lineTo(P[j][0], P[j][1]); for (let j = Q.length - 1; j >= 0; j--) ctx.lineTo(Q[j][0], Q[j][1]); ctx.closePath(); };
  function dark(ctx, st) {
    const g = ctx.createRadialGradient(st.c[0], st.c[1], RS, st.c[0], st.c[1], VR * 1.02 * st.up + 0.01); g.addColorStop(0, 'rgba(4,4,16,0.95)'); g.addColorStop(0.45, 'rgba(6,6,28,0.86)'); g.addColorStop(0.76, 'rgba(10,13,52,0.5)'); g.addColorStop(1, 'rgba(14,20,70,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(st.c[0], st.c[1], VR * 1.02, 0, TAU); ctx.fill();
    for (const o of st.sl) { ctx.fillStyle = `rgba(6,6,26,${0.9 * o.a})`; band(ctx, o.O, o.N); ctx.fill(); ctx.fillStyle = o.i % 4 ? `rgba(34,58,150,${0.62 * o.a})` : `rgba(88,44,120,${0.55 * o.a})`; band(ctx, o.O, o.M); ctx.fill(); }
  }
  const STAR = Array.from({ length: NP }, (_, i) => ({ a: ((i % ARMS) / ARMS) * TAU + (hs(i * 3.3) + hs(i * 8.1) - 1) * 0.62, p: 2.4 + 2.6 * hs(i * 1.9), f: hs(i * 6.7), r: 1.12 + 0.34 * hs(i * 4.9), w: hs(i * 2.7) }));
  const COLD = [[255, 226, 168], [255, 246, 226], [214, 234, 255], [150, 200, 255], [104, 150, 255], [120, 120, 255]];
  function stars(ctx, I) {
    const st = I.st, t = st.t, B6 = COLD.map(() => [[], []]), R0 = RS * 1.06, n = I.q < 0.5 ? 200 : I.q < 0.7 ? 320 : NP;
    const pos = (o, u) => { const R1 = VR * o.r, r = R0 + (R1 - R0) * (1 - Math.pow(u, 1.7)), a = o.a + 1.75 * Math.log(R1 / r) + t * 0.32; return [st.c[0] + cs(a) * r * st.up, st.c[1] + sn(a) * r * st.up, r]; };
    for (let i = 0; i < n; i++) { const o = STAR[i], u = (t / o.p + o.f) % 1, P = pos(o, u), d = (0.008 + 0.02 * u) * (0.5 + o.w), Q = pos(o, Math.max(0, u - d)), Z = pos(o, Math.max(0, u - d * 4)), k = cl((P[2] - R0) / (VR * 1.3 - R0)); B6[Math.min(5, (k * 6) | 0)][o.w > 0.86 ? 1 : 0].push(P, Q, Z); }
    K.add(ctx); ctx.lineCap = 'round';
    B6.forEach((b, i) => b.forEach((L, z) => { if (!L.length) return; for (const [w, a, m] of z ? [[0.05, 0.34, 2], [0.34, 0.2, 1], [0.13, 1, 1]] : [[0.035, 0.3, 2], [0.06, 0.95, 1]]) { ctx.strokeStyle = A.rgb(COLD[i], a * (i > 4 ? 0.6 : 1)); ctx.lineWidth = w; ctx.beginPath(); for (let j = 0; j < L.length; j += 3) { ctx.moveTo(L[j + m][0], L[j + m][1]); ctx.lineTo(L[j][0], L[j][1]); } ctx.stroke(); } }));
    ctx.lineCap = 'butt';
    // the cold light along the slashes
    for (const o of st.sl) { const c = o.i % 4 === 0 ? [255, 214, 150] : o.i % 2 ? [150, 206, 255] : [196, 226, 255]; ctx.strokeStyle = A.rgb(c, 0.13 * o.a); ctx.lineWidth = 0.34; ctx.beginPath(); for (let j = 3; j <= 11; j++) ctx.lineTo(o.O[j][0], o.O[j][1]); ctx.stroke(); ctx.fillStyle = A.rgb(c, 0.9 * o.a); band(ctx, o.O, o.E); ctx.fill(); }
    // all of it is behind the disk
    if (I.q >= 0.5 && V.late !== false) { ctx.globalCompositeOperation = 'destination-out'; disk(ctx, st, false); disk(ctx, st, true); arch(ctx, st); }
    K.norm(ctx);
  }

  // ---- the ground, a slab at a time: it rips up, goes round you, and is drawn out thin on its way in ----
  const NC = 7, PER = 8.6, EA = [[56, 36, 28], [150, 102, 70], [226, 186, 146]], GR = [[44, 88, 40], [126, 190, 86], [226, 255, 196]], GLOW = [255, 176, 70], WHITE = [255, 244, 214];
  const lit = (c, e) => (l, f) => A.rgb(A.mix(A.mix(A.mix(c[0], c[1], l), c[2], 0.3 * Math.pow(1 - f, 2)), A.mix(GLOW, WHITE, e * 0.6), cl(e * 1.7)));
  function fall(I, h, c, u) {
    const H = I.st.c3, e = K.ease(cl((u - 0.38) / 0.58)), k = K.ease(cl(u / 0.3)), an = c.a + 4.4 * Math.max(0, u - 0.1) + 3.8 * e * e, r = c.r * (1 - e) + RS * 1.3 * e, x = cs(an) * r, y = sn(an) * r * (0.84 - 0.42 * e), z = u < 0.12 ? -0.55 + 0.9 * K.ease(u / 0.12) : 0.35 + 6.2 * (u - 0.12);
    const ox = c.ox + (h.x - c.ox) * k, oy = c.oy + (h.y - c.oy) * k;
    return [(ox + x) * (1 - e) + (H[0] + x) * e, (oy + y) * (1 - e) + (H[1] + y) * e, (h.z + z) * (1 - e) + (H[2] - (x * sn(TILT)) / C) * e];
  }
  function slabs(I, h) {
    const st = I.st, L = [], far = [], t = st.t; st.hotp = []; st.str = [];
    for (let i = 0; i < NC; i++) {
      const T = t / PER + i / NC + 0.3, n = Math.floor(T), u = T - n, c = st.ch[i] || (st.ch[i] = { n: -1 });
      if (c.n !== n) { c.n = n; c.a = (i / NC) * TAU + n * 1.9; c.r = 5 + 1.5 * hs(i * 3.1 + n * 1.7); c.s = 0.62 + 0.5 * hs(i * 5.3 + n * 2.9); c.ox = h.x; c.oy = h.y; }
      const P = (c.p = fall(I, h, c, u)), e = K.ease(cl((u - 0.38) / 0.58)), q = Math.max(0, u - 0.12) * 7; c.u = u; c.e = e;
      const v = nrm(sub(fall(I, h, c, Math.min(1, u + 0.012)), P)), X0 = [cs(c.a + q) * cs(q * 0.7), sn(c.a + q) * cs(q * 0.7), sn(q * 0.7)], X = nrm(lerp3(X0, v, cl(e * 2.4))), Y = nrm(cross(X, [0.001 + 0.4 * sn(q * 0.9), 0.4 * sn(q * 0.5), -1])), Z = cross(Y, X).map((w) => -w);
      const Zu = Z[2] < 0 ? Z.map((w) => -w) : Z, g = c.s * st.up * cl((1 - u) * 14) * K.ease(cl(u / 0.05)), gs = 1 - cl((e - 0.1) / 0.3), a = g * (0.8 + 0.9 * (1 - gs)) * gs, b = g * 0.72 * gs, d = g * 0.42 * gs; if (g < 0.02) continue;
      const out = e > 0.24 ? far : L, sc = (w, k) => [w[0] * k, w[1] * k, w[2] * k];
      if (e > 0.1) { const w = g * 0.27 * cl((e - 0.1) * 6) * (1 - 0.62 * e) * cl((0.95 - e) * 6), D = 0.02 + 0.12 * Math.sqrt(e), Q = [], W = []; for (let j = 0; j < 9; j++) { const z = j / 8; Q.push(fall(I, h, c, Math.min(0.999, u + (z - 0.72) * D * 1.4))); W.push(w * Math.max(0.05, Math.pow(sn(Math.PI * Math.min(1, 0.06 + z * 0.94)), 0.8)) * (0.8 + 0.35 * hs(j * 1.3 + i))); } st.str.push({ Q: Q.map(PJ), a: cl((e - 0.12) * 4) * cl((0.93 - e) * 5), w }); limb(out, Q, W, 5, (l, f, z) => A.rgb(A.mix(A.mix(EA[0], EA[1], l), A.mix([255, 140, 50], [255, 244, 208], cl(z * 1.6 - 0.3)), cl((z - 0.2) * 2 + e * 1.1 - 0.2)))); }
      if (gs > 0.03) { slab(out, P, sc(X, a), sc(Y, b), sc(Zu, d), lit(EA, e)); slab(out, add(add(P, X, a * 0.24), Zu, -d * 1.3), sc(X, a * 0.5), sc(Y, b * 0.55), sc(Zu, d * 0.5), lit(EA, e)); slab(out, add(P, Zu, d * 1.22), sc(X, a * 1.05), sc(Y, b * 1.06), sc(Zu, d * 0.24), lit(GR, e)); }
      if (e > 0.12 && e < 0.97) st.hotp.push(P);
    }
    L.sort((p, q) => p.d - q.d); far.sort((p, q) => p.d - q.d); st.L = L; st.far = far; st.cut = shade(L);
  }

  // ---- you, thinner every time ----
  function copies(ctx, I) {
    const st = I.st; if (!st.hist.length) return; const s0 = ctx.globalCompositeOperation;
    ctx.globalCompositeOperation = 'source-over'; ctx.lineWidth = 0.05; ctx.lineJoin = 'round';
    for (const q of st.hist) {
      const k = q.age / 2.3, e = Math.pow(k, 1.3), al0 = 0.85 * cl((k - 0.1) * 6) * cl((1 - k) * 3.4), col = A.mix([120, 184, 255], [255, 176, 84], cl((k - 0.42) * 2.2)); if (al0 < 0.01) continue;
      ctx.save(); ctx.translate(q.x + (st.c[0] - q.x) * e + q.s * 2.7 * sn(Math.PI * Math.pow(k, 0.72)), q.y + (st.c[1] - q.y) * e); ctx.rotate(q.s * 1.15 * e); ctx.scale(1 - 0.86 * e, 1 + 0.45 * sn(Math.PI * k) - 0.45 * e); ctx.translate(-q.x, -q.y);
      q.f.forEach((pts, i) => { let my = 0; for (let j = 1; j < pts.length; j += 2) my += pts[j]; const low = (my / (pts.length / 2) - q.y0) / q.hg, al = al0 * cl(1.15 - low * (0.5 + 1.5 * k)); if (al < 0.01) return; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let j = 2; j < pts.length; j += 2) ctx.lineTo(pts[j], pts[j + 1]); ctx.closePath(); ctx.fillStyle = A.rgb(A.mix(col, [255, 255, 255], 0.5 * hs(i * 2.7)), al * (0.34 + 0.3 * hs(i * 1.9))); ctx.fill(); ctx.strokeStyle = A.rgb(A.mix(col, [255, 255, 255], 0.55), al * 0.22); if (I.q >= 0.7) ctx.stroke(); });
      ctx.restore();
    }
    ctx.globalCompositeOperation = s0;
  }

  const ICE = ['#ffffff', '#cfe8ff', '#8fc4ff'], IN = ['#f2faff', '#a8d6ff', '#ffdc9a', '#ff8a2a'], hotp = (I, h) => { const p = I.st.hotp; return p && p.length ? p[(Math.random() * p.length) | 0] : HW(I, h); }, hand = (I, h) => K.hand(h, 1);
  A.FX.SIG.eventhorizon = {
    plateZ: 26.2, soft: 1, view: { k: 0.33, y: -6.9 }, reach: { rx: 12.5, up: 29, dn: 8, mv: 4 }, clearSolid: 0.85,
    // nothing shines through the shadow, or through a slab of ground
    occlude(ctx, I) { const st = I.st; if (!st.c) return; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(st.c[0], st.c[1], RS * 1.0, 0, TAU); ctx.fill(); if (st.cut) ctx.fill(st.cut); },
    init(I, st) { st.t = st.up = st.mv = 0; st.mh = -1; st.lx = st.ly = null; st.ch = []; st.hist = []; st.ht = 0.3; st.sd = 1; st.L = st.far = []; st.hotp = []; st.str = []; st.cut = st.c = st.c3 = null; st.tl = TILT; },
    tint: () => ({ c: [255, 232, 204], k: 0.34, e: 0.04, ol: 1.3 }),
    light: () => ({ r: 20, c: '#ffb468', f: 0.85, g: 0.36 }),
    // it has you by one arm, and the rest of you is following
    pose(I) {
      const st = I.st, t = st.t || 0, d = st.d; if (!d) return null; const f = -d.fy, r = -d.ry, m = st.mv, lean = 0.34 * f + 0.3 * Math.abs(r) * m + 0.12 * m, roll = -0.36 * r + 0.3 * d.fy * (1 - m) + 0.05 * sn(t * 0.7);
      // the arm points straight up the screen at it, whatever the rest of you is doing
      const v = nrm([d.rx * 0.22 + 0.1 * sn(t * 0.8), -S + d.ry * 0.12, C]), vx = v[0] * d.rx + v[1] * d.ry, vy = v[0] * d.fx + v[1] * d.fy, y = vy * cs(lean) - v[2] * sn(lean), z = vy * sn(lean) + v[2] * cs(lean), x2 = vx * cs(roll) - z * sn(roll), z2 = vx * sn(roll) + z * cs(roll);
      return { dz: 1.35 + 0.2 * sn(t * 0.95), bob: 0, lean, roll, look: 0.34, headYaw: 0.12 * sn(t * 0.5), armR: Math.asin(Math.max(-1, Math.min(1, y))), armRside: Math.atan2(-x2, -z2) || 0.001, armL: 0.2 + 0.1 * sn(t * 0.9), armLside: 0.62 + 0.1 * sn(t * 1.1), legL: 0.62 + 0.12 * sn(t * 0.9) - 0.9 * m, legR: 0.1 + 0.14 * sn(t * 0.9 + 1.4) - 0.55 * m, legLside: 0.3, legRside: -0.08 };
    },
    update(I, dt, h) {
      const st = I.st; st.d = K.dirs(h); st.t += dt; st.up = K.ease(Math.min(1, st.t / 0.8)); st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5);
      // it is heavy: it comes after you, a little late
      if (st.lx === null || Math.hypot(st.lx - h.x, st.ly - h.y) > 5) { st.lx = h.x; st.ly = h.y; } const k = Math.min(1, dt * 7); st.lx += (h.x - st.lx) * k; st.ly += (h.y - st.ly) * k;
      st.c3 = [st.lx, st.ly + HY, h.z + HZ + 0.16 * sn(st.t * 0.7)]; st.c = PJ(st.c3); st.tl = TILT + 0.035 * sn(st.t * 0.4);
      slabs(I, h);
      st.ht -= dt; if (h.faces && h.faces.length && st.ht <= 0) { st.ht = st.mv > 0.5 ? 0.36 : 0.76; let x = 0, y = 0, n = 0, y0 = 1e9, y1 = -1e9; for (const q of h.faces) for (let i = 0; i < q.pts.length; i += 2) { x += q.pts[i]; y += q.pts[i + 1]; n++; y0 = Math.min(y0, q.pts[i + 1]); y1 = Math.max(y1, q.pts[i + 1]); } st.sd = -st.sd; st.hist.push({ f: h.faces.map((q) => q.pts.slice()), x: x / n, y: y / n, y0, hg: Math.max(0.5, y1 - y0), s: st.sd, age: 0 }); }
      for (const q of st.hist) q.age += dt; while (st.hist.length && st.hist[0].age > 2.3) st.hist.shift();
    },
    ground(ctx, I, h) {
      const st = I.st, t = st.t, dk = dkn(h), G = 6.6; if (!st.c) return;
      ctx.save(); K.ground(ctx, h.x, h.y, h.z); { const g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 9.4); g.addColorStop(0, `rgba(4,5,18,${0.62 + 0.2 * dk})`); g.addColorStop(0.55, `rgba(6,8,26,${0.4 + 0.24 * dk})`); g.addColorStop(1, 'rgba(8,10,30,0)'); ctx.fillStyle = g; ctx.globalAlpha = st.up; ctx.beginPath(); ctx.arc(0, 0, 9.4, 0, TAU); ctx.fill(); } ctx.restore();
      // where the slabs came out of
      for (const c of st.ch) { const u = c.u, al = cl(u * 18) * (1 - K.ease(cl((u - 0.42) / 0.25))); if (!(al > 0.01)) continue; const x = c.ox + cs(c.a) * c.r, y = c.oy + sn(c.a) * c.r * 0.84, X = [cs(c.a) * c.s * 0.86, sn(c.a) * c.s * 0.86], Y = [-X[1] * 0.9, X[0] * 0.9], q = (a, b, z) => [x + X[0] * a + Y[0] * b, BY(y + X[1] * a + Y[1] * b, h.z + z)], poly = (P, f) => { ctx.fillStyle = f; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); }; ctx.globalAlpha = al * st.up; poly([q(-1.1, -1, 0), q(0.1, -1.15, 0), q(1.1, -0.95, 0), q(1.05, 1.05, 0), q(-0.2, 1.12, 0), q(-1.08, 0.9, 0)], '#7a5238'); poly([q(-0.92, -0.84, 0), q(0.1, -0.96, 0), q(0.92, -0.8, 0), q(0.88, 0.88, 0), q(-0.2, 0.95, 0), q(-0.9, 0.74, 0)], '#120a0c'); ctx.globalAlpha = 1; }
      // the floor of the world, sagging under the weight, and sliding in
      const P = (x, y) => { const r = Math.hypot(x, y) || 0.001, pull = Math.min(r * 0.8, 2.3 / (r * 0.55 + 0.7)), d = 2.3 / (r * 0.7 + 1) * cl(1 - r / G), k = (r - pull) / r; return [h.x + x * k, BY(h.y + y * k * 0.9, h.z - d)]; };
      K.add(ctx); ctx.lineWidth = 0.045; ctx.lineCap = 'round';
      const sl = (t * 0.35) % 1, NA = 20, ink = (r) => { ctx.strokeStyle = A.rgb(A.mix([255, 196, 110], [170, 214, 255], cl((r - 1.4) / 2.6)), st.up * 0.72 * Math.pow(cl(1 - r / G), 0.7)); ctx.stroke(); };
      for (let k = 0; k < 9; k++) { const r = ((k + 1 - sl) / 9) * G; if (r < 1) continue; ctx.beginPath(); for (let j = 0; j <= 40; j++) { const a = (j / 40) * TAU, q = P(cs(a) * r, sn(a) * r); j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ink(r); }
      const spoke = (i, j) => { const r = 1 + (j / 9) * (G - 1), a = (i / NA) * TAU + 0.12 * (G - r) - t * 0.06; return P(cs(a) * r, sn(a) * r); };
      let A0 = Array.from({ length: NA }, (_, i) => spoke(i, 0)); for (let j = 1; j <= 9; j++) { const A1 = A0.map((_, i) => spoke(i, j)); ctx.beginPath(); A1.forEach((q, i) => { ctx.moveTo(A0[i][0], A0[i][1]); ctx.lineTo(q[0], q[1]); }); ink(1 + ((j - 0.5) / 9) * (G - 1)); A0 = A1; }
      K.norm(ctx); ctx.lineCap = 'butt';
    },
    solidBack(ctx, I, h) {
      const st = I.st; if (!st.c) return; matter(I, st, st.t); slashes(st, st.t);
      dark(ctx, st); paint(ctx, st.far, null, 0);
      disk(ctx, st, false, 3); arch(ctx, st);
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(st.c[0], st.c[1], RS * 1.005, 0, TAU); ctx.fill();
      ring(ctx, st); disk(ctx, st, true);
      paint(ctx, st.L, false, h.y);
    },
    solidFront(ctx, I, h) { paint(ctx, I.st.L, true, h.y); },
    back() {}, front() {},
    RS, HY, HZ,
    // the hole by itself, middle at 0,0 and RS across, lying at tilt tl; for its cutscene
    hole(ctx, J, t, tl, o = {}) {
      const st = J.st; st.c = [0, 0]; st.up = o.up === undefined ? 1 : o.up; st.tl = tl; matter(J, st, t); if (o.sky) slashes(st, t);
      if (o.part !== 'near') { if (o.sky) { dark(ctx, st); stars(ctx, J); } disk(ctx, st, false, 3); arch(ctx, st); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(0, 0, RS * 1.005, 0, TAU); ctx.fill(); ring(ctx, st); }
      if (o.part !== 'far') disk(ctx, st, true);
    },
    vfx: () => [
      // through the tear, and its edge; the light of the disk; you
      { kind: 'draw', side: -1, draw: (ctx, I, h, pass) => { if (pass !== 'front' && I.st.sl) stars(ctx, I); } },
      { lo: 1, kind: 'glow', side: -1, at: HW, r: 11, sy: 0.42, color: '#ff7a20', alpha: 0.5, pulse: [0.05, 1.1] },
      { lo: 1, kind: 'glow', side: -1, at: HW, r: 5.6, color: '#ffa040', alpha: 0.42, pulse: [0.06, 1.7] },
      { kind: 'draw', side: -1, draw: (ctx, I, h, pass) => { if (pass !== 'front') copies(ctx, I); } },
      { kind: 'draw', side: -1, draw: (ctx, I, h, pass) => { if (pass === 'front' || !I.st.str) return; K.add(ctx); ctx.lineCap = ctx.lineJoin = 'round'; for (const o of I.st.str) for (const [w, a, c, n] of [[5, 0.16, [255, 120, 30], 2], [2.2, 0.4, [255, 170, 70], 3], [0.7, 1, [255, 246, 214], 4]]) { ctx.strokeStyle = A.rgb(c, a * o.a); ctx.lineWidth = o.w * w; ctx.beginPath(); const Q = o.Q; ctx.moveTo(Q[n][0], Q[n][1]); for (let j = n + 1; j < 8; j++) ctx.quadraticCurveTo(Q[j][0], Q[j][1], (Q[j][0] + Q[j + 1][0]) / 2, (Q[j][1] + Q[j + 1][1]) / 2); ctx.lineTo(Q[8][0], Q[8][1]); ctx.stroke(); } ctx.lineCap = 'butt'; K.norm(ctx); } },
      { on: 1, side: -1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st; const dk = dkn(h); if (pass !== 'front' || !st.mc || I.q < 0.5) return; ctx.save(); round(ctx, st); K.add(ctx); ctx.globalAlpha = 0.2 + 0.26 * dk; disk(ctx, st, false); arch(ctx, st); ctx.globalAlpha = 0.22 * dk; ring(ctx, st); at(ctx, st, (c) => { c.scale(RS * DR * 0.9, 0.6); c.globalAlpha = 0.34 * dk; c.drawImage(V.tex('glow', '#ff9a40'), -1, -1, 2, 2); }); ctx.restore(); K.add(ctx); ctx.globalAlpha = 0.08 + 0.3 * dk; disk(ctx, st, true); K.norm(ctx); ctx.globalAlpha = 1; } },
      // more of it, from further out
      { side: -1, at: HW, shape: { k: 'ring', r: VR * 1.42, r0: VR * 0.7, axis: SCR }, rate: 60, prewarm: 2, life: [1.4, 2.2], speed: [0.2, 0.6], dir: 'in', orbit: -0.55, spinAxis: DEPTH, attract: { to: HW, k: 5, swirl: -4, axis: DEPTH, kill: RS * 1.1, skill: RS * 1.12 }, tex: 'fallthread', stretch: 0.2, maxLen: 2.2, size: [0.05, 0.14, 0.1], sj: [0.6, 1.5], alpha: [0, 0.9, 1, 0.8], color: IN },
      { side: -1, local: 1, at: HW, shape: { k: 'ring', r: VR * 0.95, r0: RS * 1.7, axis: SCR }, rate: 13, prewarm: 3, life: [0.9, 2], spinAxis: DEPTH, orbit: -0.16, tex: 'coldstar', size: [0.02, 0.42, 0.02], sj: [0.4, 1.5], alpha: [0, 1, 0], pick: ['#ffffff', '#bfe2ff', '#ffe2a8'], twinkle: 3 },
      { side: -1, at: HW, shape: { k: 'ring', r: VR * 1.08, r0: VR * 0.95, axis: SCR }, rate: 7, life: [0.35, 0.7], tex: 'coldstar', size: [0.05, 0.8, 0], sj: [0.6, 1.5], alpha: [1, 1, 0], pick: ICE },
      // sparks in the disk, and the bright knots at its rim
      { side: -1, local: 1, at: HW, shape: { k: 'ring', r: RS * 3.7, r0: RS * 1.25, axis: DISK }, rate: 64, prewarm: 2, life: [0.7, 1.5], spinAxis: JD, orbit: 1.5, pull: 1.1, tex: 'fallthread', stretch: 0.13, maxLen: 2, size: [0.05, 0.12, 0.07], sj: [0.6, 1.5], alpha: [0, 1, 1, 0], pick: ['#fff0c0', '#ffb040', '#ff7a1c'] },
      { side: -1, at: HW, shape: { k: 'ring', r: RS * 1.06, r0: RS * 1.02, axis: SCR }, rate: 10, life: [0.18, 0.4], tex: 'coldstar', size: [0.1, 0.85, 0], sj: [0.6, 1.4], alpha: [1, 1, 0], pick: ['#fff2d0', '#ffd890'] },
      // what comes off the slabs, and the dirt that comes up with them
      { at: hotp, shape: { k: 'sphere', r: 0.3 }, rate: 46, life: [0.4, 1], speed: [0.1, 0.7], tex: 'hotcrumb', size: [0.2, 0.14, 0.03], sj: [0.6, 1.5], alpha: [1, 0.9, 0], color: ['#ffe8b0', '#ffa040', '#e0480c'], when: (I) => (I.st.hotp.length ? 1 : 0) },
      { solid: 1, add: 0, side: -1, at: B(0), shape: { k: 'ring', r: 6.6, r0: 3.4 }, rate: 15, prewarm: 3, life: [2.6, 3.8], speed: [0.7, 1.5], dir: 'up', attract: { to: HW, k: 4.4, swirl: -3, axis: JD, kill: RS * 1.2, skill: RS * 1.12 }, tex: 'clod', size: [0.13, 0.22, 0.18, 0.05], sj: [0.5, 1.6], alpha: [0, 1, 1, 1], pick: ['#8a6044', '#6a4632', '#6fae52', '#a07a56'], rot: [0, TAU], spin: [-5, 5] },
      { at: B(0.2), shape: { k: 'ring', r: 5.4, r0: 2 }, rate: 22, prewarm: 2, life: [2, 3], speed: [0.3, 0.9], dir: 'up', attract: { to: HW, k: 6, swirl: -4, axis: JD, kill: RS * 1.15, skill: RS * 1.12 }, tex: 'fallthread', stretch: 0.18, maxLen: 2.6, size: [0.05, 0.12, 0.08], sj: [0.6, 1.4], alpha: [0, 0.9, 1, 0.6], color: IN },
      // it has you by the hand
      ...[0, 1].map((i) => ({ kind: 'beam', side: -1, tex: 'pullthread', tile: 2.6, scroll: 5 + i * 3, seg: 16, from: hand, mid: (I, h) => { const p = hand(I, h), H = HW(I, h); return [(p[0] + H[0]) / 2 + (i ? 1.3 : -1.1) + 0.4 * sn(I.st.t * 1.3 + i * 2), (p[1] + H[1]) / 2, (p[2] + H[2]) / 2]; }, to: (I, h) => add(HW(I, h), [i ? 0.5 : -0.6, 0, -RS * 1.02 / C], 1), width: [0.8, 1.3, 0.7], color: i ? ['#ffffff', '#ffd890', '#ff9a3a'] : ['#ffffff', '#bfe2ff', '#ffc870'], alpha: [0.9, 1, 0.7] })),
      { at: hand, shape: { k: 'sphere', r: 0.25 }, rate: 12, life: [0.3, 0.6], tex: 'coldstar', size: [0.05, 0.5, 0], sj: [0.6, 1.3], alpha: [1, 1, 0], pick: ICE },
      { at: (I, h) => K.chest(h, 0, 0.2), shape: { k: 'body' }, rate: 34, life: [0.9, 1.7], speed: [0.2, 0.7], dir: 'up', attract: { to: HW, k: 9, swirl: -3, axis: JD, kill: RS * 1.05, skill: RS * 1.1 }, tex: 'fallthread', stretch: 0.2, maxLen: 2.4, size: [0.06, 0.12, 0.07], alpha: [0, 1, 1, 0.5], color: IN },
      // on the low settings the light is not cut out round the hole, so the hole goes back on over it
      { kind: 'draw', side: -1, draw: (ctx, I, h, pass) => { const st = I.st; if (pass === 'front' || I.q >= 0.5 || !st.mc) return; ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(st.c[0], st.c[1], RS * 1.005, 0, TAU); ctx.fill(); ring(ctx, st); disk(ctx, st, true); } },
      // where you walk, it is all dragged after you
      { at: B(0.2), shape: { k: 'disk', r: 2.4 }, rate: 60, life: [0.8, 1.6], speed: [0.2, 0.8], dir: 'up', attract: { to: HW, k: 7, swirl: -3, axis: JD, kill: RS * 1.15, skill: RS * 1.12 }, tex: 'fallthread', stretch: 0.24, maxLen: 2.6, size: [0.06, 0.14, 0.07], alpha: [0, 1, 0.9, 0], pick: ['#ffffff', '#a8d6ff', '#ffc060'], when: (I) => I.st.mv },
      { solid: 1, add: 0, at: B(0.1), shape: { k: 'disk', r: 1.6 }, rate: 20, life: [0.8, 1.4], speed: [1.4, 3], dir: 'up', spread: 0.6, acc: [0, 0, -4], tex: 'clod', size: [0.1, 0.2, 0.06], sj: [0.5, 1.5], alpha: [1, 1, 0], pick: ['#8a6044', '#6fae52', '#6a4632'], rot: [0, TAU], spin: [-6, 6], when: (I) => I.st.mv },
    ],
  };
})();
