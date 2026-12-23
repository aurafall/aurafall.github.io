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
  // chase each other round you, the dark one with a light heart and the light one with a dark
  // heart, and never catch up. Half a halo; where the other half was, a horn.
  // =====================================================================
  const RR = 8.3, OR = 1.36, UV = [150, 92, 255], AU = [255, 190, 78];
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
    for (const [q, w, c] of [[1, 0.26, 'rgba(30,12,60,0.8)'], [-1, 0.26, 'rgba(20,8,44,0.8)'], [-1, 0.14, 'rgba(206,172,255,1)'], [1, 0.1, 'rgba(255,214,130,1)']]) { ctx.beginPath(); for (const f of h.faces) if (f.half * q > 0) { const p = f.pts; ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); } ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); }
    ctx.restore();
  }

  // ---- the two of them: the lines each one drags behind it, that split round its heart and run off the back ----
  const outer = (p) => (p < PI ? 1 : 1 + 0.1 * (p - PI)), inner = (p) => (p < PI / 2 ? 0 : p < PI ? 0.9 * -cs(p) : 0.9 + 0.1 * cl((p - PI) / 0.9));
  const NB = 6, LC = 0.47;
  const BLADE = Array.from({ length: NB }, (_, j) => { const m = (j + 0.5) / NB, sg = m < 0.5 ? -1 : 1; return { m, sg, ro: 0.23 + 0.25 * (Math.abs(2 * m - 1) - 0.16) / 0.67, th: 0.05 + 0.35 * hs(j * 4.7 + 2), end: PI * (sg < 0 ? 0.8 + 0.4 * m : 0.82 + 0.36 * m) + 0.3 * (hs(j * 9.1 + 1) - 0.5), d: [0.1, -0.9, 0.6, -0.6, 0.9, 0.1][j], sp: 2.6 + 2.2 * hs(j * 5.3) }; });
  function comet(st, q) {
    const a0 = st.sp + (q > 0 ? PI : 0), t = st.t, G = st.G, R = RR * st.k, er = [cs(a0), sn(a0)], et = [-sn(a0), cs(a0)];
    const at = (x, y, d) => [G.c[0] + (G.u[0] * x + G.w[0] * y) * R + G.n[0] * d, G.c[1] + (G.u[1] * x + G.w[1] * y) * R + G.n[1] * d, G.c[2] + (G.u[2] * x + G.w[2] * y) * R + G.n[2] * d];
    const on = (b, j, s, e = 0) => {
      let r; const lift = b.d * K.ease(cl(s / 1.2));
      if (s < 1) { const h = b.th + (PI / 2 - b.th) * s; r = b.ro + e * 0.05; return at(LC * er[0] + r * (cs(h) * et[0] + b.sg * sn(h) * er[0]), LC * er[1] + r * (cs(h) * et[1] + b.sg * sn(h) * er[1]), lift); }
      const u = s - 1, en = b.end + 0.18 * sn(t * 2.1 + j * 2.3 + q), p = en * u, i = inner(p), o = outer(p), k = K.ease(p / 1.5), m = LC + b.sg * b.ro + (b.m - LC - b.sg * b.ro) * k, wd = o - i; r = i + wd * (m + e / NB) + 0.03 * sn(t * 3 + j * 1.9 - p * 2.8 + q) * cl((p - 0.6) / 1.4); const a = a0 - p; return at(cs(a) * r, sn(a) * r, lift * (1 + 1.1 * u) + 0.5 * sn(t * 2.4 + j - p * 2) * u);
    };
    const c = [0, 1, 2].map((i) => G.c[i] + (G.u[i] * er[0] + G.w[i] * er[1]) * LC * R);
    return { c, on, q };
  }
  const EDGE = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, k = Math.min(0.8, (OR * 1.05) / d); return a.map((x, i) => x + (b[i] - x) * k); };
  // both of them run in one tilted plane. Each trail is a few whole pictures of streaks turning at their own
  // speeds, torn open by another, and cut to the shape of that trail; then laid down in the plane
  const sheet = (st, k) => st.sh[k] || (st.sh[k] = (() => { const c = document.createElement('canvas'); c.width = c.height = st.dn; return c; })());
  const turnOn = (g, img, a) => { const n = g.canvas.width; g.setTransform(cs(a), sn(a), -sn(a), cs(a), n / 2, n / 2); g.drawImage(img, -n / 2 - 1, -n / 2 - 1, n + 2, n + 2); };
  const NEED = [['ugarm', '#ffffff'], ['ugptear', '#ffffff'], ['ugpink', '#8a4cff'], ['ugpgold', '#ffb640'], ['ugprim', '#b27cff'], ['ugprim', '#ffe2a0'], ['ugpthr', '#6a2cf0', 0], ['ugpthr', '#ff9c28', 0], ['ugpthr', '#9a5aff', 1], ['ugpthr', '#ffcf78', 1]]; let got = 0;
  // px : how many pixels across they are on the screen
  function weave(st, lite, px) {
    const n = Math.max(160, Math.min(340, Math.ceil(px / 20) * 20)); if (!st.dn || Math.abs(n - st.dn) > 20 || (n > st.dn && n === 340)) { st.dn = n; st.sh = {}; st.wv = 0; }
    if (got < NEED.length) { V.tex(...NEED[got++]); if (got < NEED.length) return; } st.wu = st.wu || st.t;
    const t = st.t, fr = (st.fr = (st.fr || 0) + 1), first = !st.wv; st.wv = 1; let i = 0; for (const o of st.cm) {
      const turn = (fr + i++) % (lite ? 4 : 2); if (turn && !first) continue;
      const D = o.q < 0, a = D ? 1 : -1, c = sheet(st, D ? 'd' : 'l'), g = c.getContext('2d'), c1 = D ? '#8a4cff' : '#ffb640';
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'copy'; turnOn(g, V.tex(D ? 'ugpink' : 'ugpgold', c1), t * 1.5 + a); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.55; turnOn(g, V.tex(D ? 'ugpink' : 'ugpgold', c1), t * 2.6 + 2.5 * a); g.globalAlpha = 1;
      g.globalCompositeOperation = 'destination-out'; turnOn(g, V.tex('ugptear', '#ffffff'), t * 1.1 + a * 2); g.globalCompositeOperation = 'source-atop'; turnOn(g, V.tex('ugprim', D ? '#b27cff' : '#ffe2a0'), t * 1.1 + a * 2); g.globalCompositeOperation = 'destination-in'; turnOn(g, V.tex('ugarm', '#ffffff'), 0);
      if (lite) continue; const c2 = sheet(st, D ? 'de' : 'le'), e = c2.getContext('2d'); e.setTransform(1, 0, 0, 1, 0, 0); e.globalAlpha = 1; e.globalCompositeOperation = 'copy'; turnOn(e, V.tex('ugpthr', D ? '#6a2cf0' : '#ff9c28', 0), t * 2.2 + a); e.globalCompositeOperation = 'lighter'; turnOn(e, V.tex('ugpthr', D ? '#9a5aff' : '#ffcf78', 1), t * 3.6 + a * 3); e.globalCompositeOperation = 'destination-in'; turnOn(e, V.tex('ugarm', '#ffffff'), 0.04);
    }
    if (lite) return; const g = sheet(st, 'e').getContext('2d'); g.globalAlpha = 1; g.globalCompositeOperation = 'copy'; turnOn(g, sheet(st, 'le'), PI); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.72; turnOn(g, sheet(st, 'de'), 0);
  }
  // lay a sheet in the plane: lift off it, size, and the half of it in front of you or behind
  function put(ctx, st, h, k, a, lift, size, al, front) {
    if (!st.wu) return; al *= cl((st.t - st.wu) * 3 + 0.15);
    const G = st.G, R = RR * st.k * 1.16 * size, c = [0, 1, 2].map((i) => G.c[i] + G.n[i] * lift), p = PJ(c), ux = G.u[0], uy = BY(G.u[1], G.u[2]), wx = G.w[0], wy = BY(G.w[1], G.w[2]), nl = Math.hypot(G.u[1], G.w[1]), nx = G.u[1] / nl, ny = G.w[1] / nl, d = Math.max(0.05, (PJ([h.x, h.y, h.z])[1] + 0.45 - p[1]) / (R * (nx * uy + ny * wy))) + 0.05 + 0.055 * lift + (k === 'd' ? 0 : 0.035) + (front ? -0.0003 : 0.0003), f = front ? 1 : -1, ox = nx * d, oy = ny * d;
    ctx.save(); ctx.transform(ux * R, uy * R, wx * R, wy * R, p[0], p[1]); ctx.beginPath(); ctx.moveTo(ox - ny * 2, oy + nx * 2); ctx.lineTo(ox + ny * 2, oy - nx * 2); ctx.lineTo(ox + ny * 2 + nx * f * 3, oy - nx * 2 + ny * f * 3); ctx.lineTo(ox - ny * 2 + nx * f * 3, oy + nx * 2 + ny * f * 3); ctx.closePath(); ctx.clip(); ctx.rotate(st.sp + a); ctx.globalAlpha = al * st.up; ctx.drawImage(sheet(st, k), -1, -1, 2, 2); ctx.restore(); ctx.globalAlpha = 1;
  }
  function heart(ctx, o, t, k) {
    const p = PJ(o.c), r = OR * k, dark = o.q > 0, g = ctx.createRadialGradient(p[0] - r * 0.34, p[1] - r * 0.4, r * 0.05, p[0], p[1], r); if (r < 0.02) return;
    if (dark) { g.addColorStop(0, '#5a4488'); g.addColorStop(0.24, '#1a1030'); g.addColorStop(0.72, '#07040e'); g.addColorStop(0.9, '#2c1360'); g.addColorStop(1, '#a874ff'); }
    else { g.addColorStop(0, '#fffdf4'); g.addColorStop(0.42, '#ffeebc'); g.addColorStop(0.8, '#ffc65c'); g.addColorStop(1, '#ff9a2c'); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fill();
  }

  // ---- textures ----
  V.def('uginkshard', (g, c, v, N) => { const m = N / 2, r = K.rng(11 + v * 7), P = []; for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + 0.5 * r(), q = m * (k % 2 ? 0.34 + 0.2 * r() : 0.7 + 0.24 * r()); P.push([m + cs(a) * q * 0.62, m + sn(a) * q]); } const go = () => { g.beginPath(); P.forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); }; go(); g.fillStyle = 'rgba(12,8,22,1)'; g.fill(); g.lineWidth = N * 0.055; g.strokeStyle = V.rgba(c, 1); g.stroke(); }, { size: 40, vars: 3 });
  V.def('uggildleaf', (g, c, v, N) => { const m = N / 2; g.translate(m, m); g.rotate(v * 0.8); g.beginPath(); g.moveTo(0, -m * 0.9); g.quadraticCurveTo(m * 0.46, -m * 0.1, 0, m * 0.9); g.quadraticCurveTo(-m * 0.46, -m * 0.1, 0, -m * 0.9); g.fillStyle = V.rgba(V.hot(c, 0.8), 1); g.fill(); g.beginPath(); g.moveTo(0, -m * 0.9); g.quadraticCurveTo(m * 0.46, -m * 0.1, 0, m * 0.9); g.closePath(); g.fillStyle = V.rgba(c, 1); g.fill(); }, { size: 36, vars: 3 });
  const FB = (x, y, z, o) => K.surf.fbm(x, y, z, o), HOT = (c, l) => (l < 0.5 ? A.mix([c[0] * 0.8, c[1] * 0.62, c[2] * 0.72], c, l * 2) : A.mix(c, [255, 255, 255], Math.min(0.9, (l - 0.5) * 1.5)));
  // black, with its torn edges alight
  const INKT = (c, l) => A.mix([13, 7, 26], A.mix(c, [244, 232, 255], cl(l * 1.7 - 0.85)), cl(l * 1.35));
  const PAL = (c, l) => A.mix(A.mix(c, [255, 252, 238], 0.8), A.mix(c, [255, 160, 30], 0.35), cl(l));
  // streaks bent round a middle: long the way they run, fine across it
  const PN = (r, a, kr, ka, z, tw = 0.9, o = 3) => { const b = a + r * tw; return FB(cs(b) * ka + 6.1, sn(b) * ka + 6.1, r * kr + z, o); }, POL = (fn) => (u, v, t, o, i) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r < 1) fn(r, Math.atan2(y, x), o, i, x, y); }, LN = (n, w) => Math.pow(cl(1 - Math.abs(n * 2 - 1.02) * w), 1.7);
  V.flip('ugpink', 1, 300, POL((r, a, o) => { const n = PN(r, a, 13, 0.8, 3), m = PN(r, a, 20, 0.9, 11, 1.2, 2), k = PN(r, a, 7, 0.7, 23); o[0] = cl(0.05 + 0.42 * LN(n, 6) + 0.3 * LN(m, 7) + (k - 0.5) * 1.1); o[1] = 1; }), INKT, 1);
  V.flip('ugpgold', 1, 300, POL((r, a, o) => { const n = PN(r, a, 13, 0.8, 43), m = PN(r, a, 20, 0.9, 51, 1.2, 2), k = PN(r, a, 7, 0.7, 63); o[0] = cl(0.34 + (k - 0.5) * 1.9 + 0.5 * LN(n, 5) - 0.4 * LN(m, 6)); o[1] = 1; }), PAL, 1);
  const TEAR = (r, a) => (PN(r, a, 9, 0.75, 81, 1.1) - 0.535) * 7;
  V.flip('ugptear', 1, 300, POL((r, a, o) => { o[0] = 1; o[1] = cl(TEAR(r, a) * 1.6); }), (c) => c, 1);
  V.flip('ugprim', 1, 300, POL((r, a, o) => { const d = TEAR(r, a); o[0] = 0.75; o[1] = Math.exp(-Math.pow((d + 0.02) / 0.24, 2)); }), HOT, 1);
  V.flip('ugpthr', 2, 300, POL((r, a, o, i) => { const n = PN(r, a, 17, 0.7, 91 + i * 20, 1), m = PN(r, a, 24, 0.8, 101 + i * 20, 1.3, 2), g = cl((PN(r, a, 4, 1.6, 7 + i * 9) - 0.4) * 4), k = (LN(n, 7) + 0.8 * LN(m, 6)) * g; o[0] = 0.22 + k * 0.42; o[1] = k; }), HOT, 1);
  // the shape of a trail: its nose in front of its heart, running back round and thinning out. (1.16 is the edge of the picture)
  V.flip('ugarm', 1, 300, POL((r0, a, o) => {
    const r = r0 * 1.16, p = (-a + TAU) % TAU, nz = PN(r, a, 9, 0.9, 131, 0.9), n2 = (nz - 0.5) * 0.34, nr = (FB(cs(a + r * 1.1) * 3.4 + 7, sn(a + r * 1.1) * 3.4 + 7, r * 2.2 + 151, 3) - 0.56) * 1.15, x = r * cs(a), y = r * sn(a), lb = Math.hypot(x - LC, y), head = cl((0.5 + n2 * 0.4 - lb) * 9), pp = p > 5.6 ? 0 : p, i = inner(pp), ot = outer(pp) + n2 * 0.5 + Math.min(0.15, nr), w = Math.max(0.05, ot - i), e = Math.min((r - i - n2 * 0.25) / 0.09, (ot - r) / 0.1), tail = cl((3.75 + n2 * 4 + (r - 0.75) * 1.3 - pp) / 1.3);
    o[0] = 1; o[1] = p > 5.6 ? head : Math.max(head * (p < 1.6 || p > 5 ? 1 : 0), cl(e) * tail * (0.55 + 0.45 * cl(w * 3)));
  }), (c) => c, 1);
  // fire standing off the edge of a ball, dragged round
  const COR = (u, v, i) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 0.99 || r < 0.36) return -1; const a = Math.atan2(y, x) + (r - 0.4) * 2.6, n = FB(cs(a) * 2.3 + 5, sn(a) * 2.3 + 5, r * 2.2 - i * 0.42 + 9, 4), m = FB(cs(a) * 6 + 9, sn(a) * 6 + 9, r * 1.6 - i * 0.6 + 3, 2); return cl(1 - (r - 0.44) / (0.05 + 0.78 * Math.pow(cl(n * 1.5 - 0.22), 1.5) + 0.12 * m)) * cl((r - 0.37) * 16) * cl((0.99 - r) * 9); };
  V.flip('ugcorona', 8, 128, (u, v, t, o, i) => { const k = COR(u, v, i); if (k <= 0) return; o[0] = 0.16 + k * 0.5; o[1] = Math.pow(k, 0.9); }, HOT, 1);
  // a tall tongue that tears off as it goes: once as light, once as black with a burning edge
  const TONG = (u, v, t) => { const x = u * 2 - 1, y = 1 - v, n = FB(x * 3.1 + 8, y * 2.2 - t * 2.9 + 4, 6.1, 4) - 0.5, wd = 0.34 * Math.pow(cl(Math.min(y * 3, (1 - y) * 1.25)), 0.7) + 0.03; return (1 - Math.abs(x + n * (0.5 + 1.5 * y)) / wd + n * 3 - y * 0.3 - Math.max(0, t - 0.3) * 1.5 - Math.max(0, t * 1.2 - 0.3 - y) * 2.6) * cl(y * 6) * cl((1 - y) * 5) * cl((1 - Math.abs(x)) * 5); };
  V.flip('ugtongue', 9, 84, (u, v, t, o) => { const d = TONG(u, v, t); o[0] = 0.28 + cl(d * 0.75) * 0.6; o[1] = cl(d * 1.6); }, HOT);
  V.flip('ugblack', 9, 84, (u, v, t, o) => { const d = TONG(u, v, t); o[1] = cl(d * 7); o[0] = Math.max(Math.exp(-Math.pow((d - 0.13) / 0.11, 2)), 0.25 * t); }, INKT);
  // the light at the middle: a long flat streak, violet out of one end of it and gold out of the other
  const STREAK = () => K.surf.canvas('ugstreak', 512, 128, (g) => { g.globalCompositeOperation = 'lighter'; for (const [q, c] of [[-1, UV], [1, AU]]) for (const [w, hh, a] of [[250, 5, 0.9], [170, 14, 0.4], [90, 34, 0.35]]) { g.save(); g.translate(256, 64); g.scale(w, hh); const e = g.createRadialGradient(0, 0, 0, 0, 0, 1); e.addColorStop(0, tone(A.mix(c, [255, 255, 255], 0.7), a)); e.addColorStop(0.3, tone(c, a * 0.6)); e.addColorStop(1, tone(c, 0)); g.fillStyle = e; g.fillRect(q < 0 ? -1 : 0, -1, 1, 2); g.restore(); } });
  // the ring on the floor: one half black light, one half gold, cut into marks and broken in places
  const RINGF = () => K.surf.canvas('ugfloor', 640, 640, (g) => { g.translate(320, 320); g.lineCap = 'butt'; for (const q of [0, 1]) { const c = q ? AU : UV, h0 = q * PI + 0.07, h1 = q * PI + PI - 0.07; for (const [r, w, a] of [[286, 26, 0.12], [286, 9, 0.4], [286, 3.4, 1], [262, 2, 0.7], [196, 2, 0.6]]) { g.lineWidth = w; g.strokeStyle = tone(w < 5 ? A.mix(c, [255, 255, 255], 0.45) : c, a); g.beginPath(); g.arc(0, 0, r, h0, h1); g.stroke(); } for (let i = 0; i < 44; i++) { const a = h0 + ((h1 - h0) * (i + 0.5)) / 44, l = i % 11 === 5 ? 52 : i % 4 ? 9 : 20; if (hs(i * 3.7 + q * 9) < 0.16) continue; g.lineWidth = i % 11 === 5 ? 4 : 2; g.strokeStyle = tone(A.mix(c, [255, 255, 255], 0.35), 0.85); g.beginPath(); g.moveTo(cs(a) * 262, sn(a) * 262); g.lineTo(cs(a) * (262 - l), sn(a) * (262 - l)); g.stroke(); } } g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const a = hs(i * 5.1 + 2) * TAU; g.lineWidth = 60; g.beginPath(); g.arc(0, 0, 290, a, a + 0.03 + 0.09 * hs(i * 2.3)); g.stroke(); } });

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
  const along = (i) => ({ k: 'fn', fn: (I, h) => { const c = I.st.cm && I.st.cm[i]; if (!c) return [[0, 0, 0], null]; const G = I.st.G, p = A.rnd(-0.1, 3.1), a = I.st.sp + (i ? PI : 0) - p, r = RR * (p < 0.5 ? A.rnd(0.72, 0.98) : inner(p) + (outer(p) - inner(p)) * A.rnd(0.5, 1.03)); return [[G.u[0] * cs(a) * r + G.w[0] * sn(a) * r, G.u[1] * cs(a) * r + G.w[1] * sn(a) * r, G.u[2] * cs(a) * r + G.w[2] * sn(a) * r], null]; } }), MID = (I, h) => (I.st.G ? I.st.G.c : [h.x, h.y - 1, h.z + ZC]);

  A.FX.SIG.ungodly = {
    plateZ: 21.6, soft: 1, view: { k: 0.35, y: -7 }, reach: { rx: 12.4, up: 20, dn: 8, mv: 4 }, clearSolid: 1, clearBody: 0.86,
    occlude(ctx, I) { const st = I.st; ctx.fillStyle = '#000'; if (st.cut) ctx.fill(st.cut); if (st.cm && st.up > 0.3) { const p = PJ(st.cm[1].c); ctx.beginPath(); ctx.arc(p[0], p[1], 0.88 * OR * st.k, 0, TAU); ctx.fill(); } },
    init(I, st) { st.sh = {}; st.wu = st.wv = st.fr = st.dn = 0; st.t = st.up = st.mv = 0; st.k = 0.01; st.sp = 0.6; st.lx = null; st.L = st.cut = st.cm = st.G = null; st.seam = []; st.tips = []; },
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
      // they run right round you: low in front of you and high behind, and the whole of it leans about
      const T = 0.5 + 0.07 * sn(st.t * 0.6), Y = 0.16 * sn(st.t * 0.45), w = nrm([0.16 * sn(st.t * 0.52), cs(T), -sn(T)]), n0 = nrm(cross([cs(Y), sn(Y) * 0.6, 0.1 * sn(st.t * 0.7)], w)), u = nrm(cross(w, n0)), n = nrm(cross(u, w)); if (n[2] < 0) for (let i = 0; i < 3; i++) n[i] = -n[i];
      st.G = { c: [st.lx, st.ly, h.z + 3.9 + (st.dz || 1)], u, w, n }; st.cm = [comet(st, -1), comet(st, 1)]; build(I, h);
    },
    ground(ctx, I, h) {
      const st = I.st, d = K.dirs(h), r = 6.7 * (0.5 + 0.5 * st.up), g0 = ctx.createRadialGradient(0, 0, 0.4, 0, 0, 6.4); ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.globalAlpha = st.up;
      g0.addColorStop(0, 'rgba(14,6,34,0.5)'); g0.addColorStop(0.7, 'rgba(14,6,34,0.24)'); g0.addColorStop(1, 'rgba(14,6,34,0)'); ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(0, 0, 6.4, 0, TAU); ctx.fill();
      K.add(ctx); for (const [q, c, a] of [[-1, '120,60,255', 0.5], [1, '255,190,90', 0.5]]) { const x = d.rx * q * 1.6, y = d.ry * q * 1.6, g = ctx.createRadialGradient(x, y, 0.1, x, y, 3.4); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, TAU); ctx.fill(); }
      ctx.rotate(st.sp * 0.5); ctx.drawImage(RINGF(), -r, -r, r * 2, r * 2); K.norm(ctx); ctx.restore();
    },
    solidBack(ctx, I, h) { this.ball(ctx, I, h, false); },
    solidFront(ctx, I, h) { this.ball(ctx, I, h, true); },
    ball(ctx, I, h, front) {
      const st = I.st; if (!st.cm) return; if (!front) weave(st, I.q < 0.5, Math.abs(ctx.getTransform().a) * RR * 2.32); put(ctx, st, h, 'l', PI, -0.35, 1, 1, front); put(ctx, st, h, 'd', 0, 0, 1, 1, front);
      for (const o of st.cm) if (o.c[1] >= h.y === front) heart(ctx, o, st.t, st.k); paint(ctx, st.L, front, h.y);
    },
    back(ctx, I, h) { halve(h, I.st); edge(ctx, h, I.st.up); }, front() {},
    vfx: () => [
      // the energy itself, running back off each of them
      { kind: 'draw', draw: (ctx, I, h, pass) => {
        const st = I.st; if (!st.cm) return; const f = pass === 'front', t = st.t; K.add(ctx);
        if (I.q >= 0.5) for (const [l, z, al] of [[-0.5, 1, 1], [0.75, 0.94, 0.8]]) put(ctx, st, h, 'e', l * 0.16, l, z, al, f);
        // bright bits racing down it
        ctx.lineCap = 'round'; for (const o of st.cm) { const D = o.q < 0, c = D ? [176, 116, 255] : [255, 206, 112]; for (let i = 0; i < 18; i++) { const j = i % NB, b = BLADE[j], T0 = t * (0.55 + 0.45 * hs(i * 3.7)) + hs(i * 7.3 + o.q), u = T0 - Math.floor(T0), s0 = 2.3 * u, L = 0.05 + 0.1 * hs(i * 2.1), e = hs(i * 5.9 + Math.floor(T0)) * 1.5 - 0.75, a = Math.min(1.97, s0), z = Math.max(0.03, s0 - L); if (a <= z) continue; const P = o.on(b, j, a, e), M = o.on(b, j, (a + z) / 2, e), Q = o.on(b, j, z, e); if (M[1] >= h.y !== f) continue; const A0 = PJ(P), B0 = PJ(M), C0 = PJ(Q), al = cl((2 - a) * 4) * st.up; ctx.strokeStyle = tone(c, 0.55 * al); ctx.lineWidth = 0.13; ctx.beginPath(); ctx.moveTo(...A0); ctx.lineTo(...B0); ctx.lineTo(...C0); ctx.stroke(); ctx.strokeStyle = tone([255, 250, 255], al); ctx.lineWidth = 0.075; ctx.beginPath(); ctx.moveTo(...B0); ctx.lineTo(...C0); ctx.stroke(); } }
        ctx.lineCap = 'butt'; K.norm(ctx); } },
      // soft light low in it
      { lo: 1, local: 1, at: MID, shape: along(0), rate: 11, prewarm: 2, life: [0.9, 1.6], speed: [0.2, 0.7], dir: 'up', tex: 'vapor', size: [1.2, 2.5, 2.9], alpha: [0, 0.42, 0], pick: ['#7a34ff', '#5a1ce0'], rot: [0, TAU] },
      { lo: 1, local: 1, at: MID, shape: along(1), rate: 11, prewarm: 2, life: [0.9, 1.6], speed: [0.2, 0.7], dir: 'up', tex: 'vapor', size: [1.2, 2.5, 2.9], alpha: [0, 0.4, 0], pick: ['#ffb03c', '#ff9020'], rot: [0, TAU] },
      { lo: 1, kind: 'glow', at: HEART(0), r: 4, color: '#ffa840', alpha: 0.45, pulse: [0.1, 5.1] },
      { lo: 1, kind: 'glow', at: HEART(1), r: 4.2, color: '#6a24f0', alpha: 0.55, pulse: [0.1, 4.4] },
      // each of them burns at its edge
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st, f = pass === 'front'; if (!st.cm) return; K.add(ctx); for (const o of st.cm) { if (o.c[1] >= h.y !== f) continue; const p = PJ(o.c), D = o.q > 0, r = (OR * st.k) / 0.43, fr = Math.floor(st.t * 13); if (!D) { K.norm(ctx); ctx.globalAlpha = st.up; heart(ctx, o, st.t, st.k * 0.96); K.add(ctx); } for (const [k, w, c, al] of [[1.08, 0.5, D ? '#6a2cf0' : '#ff9420', 1], [0.86, -0.9, D ? '#a468ff' : '#ffc85c', 0.8]]) { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(st.t * w * o.q); ctx.globalAlpha = al * st.up; ctx.drawImage(V.tex('ugcorona', c, (fr + (k < 1 ? 3 : 0)) % 8), -r * k, -r * k, r * 2 * k, r * 2 * k); ctx.restore(); } if (!D) { ctx.globalAlpha = 0.4 * st.up; const w = OR * st.k * 0.7; ctx.drawImage(V.tex('soft', '#fff2cc'), p[0] - w, p[1] - w, w * 2, w * 2); ctx.globalAlpha = 0.9 * st.up; const z = 3.1 + 0.5 * sn(st.t * 7); ctx.fillStyle = '#fff8e6'; for (const [a, l, w] of [[0, z, 0.1], [PI / 2, z * 0.8, 0.1], [PI / 4, z * 0.42, 0.07], [-PI / 4, z * 0.42, 0.07]]) { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-l, 0); ctx.lineTo(0, -w); ctx.lineTo(l, 0); ctx.lineTo(0, w); ctx.fill(); ctx.restore(); } } } ctx.globalAlpha = 1; K.norm(ctx); } },
      // black fire standing up off one of them, and light coming down onto the other
      { local: 1, solid: 1, add: 0, at: MID, shape: along(0), rate: 40, prewarm: 1.5, life: [0.45, 0.85], speed: [1.6, 3.4], dir: 'up', tex: 'ugblack', size: [0.6, 1.15, 0.8], sj: [0.6, 1.35], aspect: 1.45, alpha: [0, 0.95, 0.8, 0], pick: ['#8a4cff', '#a060ff', '#6a2cf0'] },
      { local: 1, at: MID, shape: along(0), rate: 20, prewarm: 1.5, life: [0.5, 0.9], speed: [2, 4], dir: 'up', tex: 'ugtongue', size: [0.7, 1.4, 0.8], sj: [0.6, 1.3], aspect: 1.7, alpha: [0, 0.8, 0.5, 0], pick: ['#8a4cff', '#6a2cf0'] },
      { local: 1, at: MID, shape: along(1), rate: 34, prewarm: 1.5, life: [0.5, 0.95], speed: [1.4, 3], dir: 'up', tex: 'ugtongue', size: [0.8, 1.4, 0.8], sj: [0.6, 1.3], aspect: 1.5, alpha: [0, 0.95, 0.7, 0], pick: ['#ffc24e', '#ffdc92', '#ffa030'] },
      // both of them reach for you
      ...[[1, ['#f0e2ff', '#a860ff'], -1], [0, ['#fff6dc', '#ffb030'], 1]].flatMap(([k, c, q]) => [
        { on: 1, kind: 'arc', n: 2, every: [0.2, 0.7], life: 0.34, jag: 1.15, seg: 9, ends: (I, h) => { const b = K.chest(h, 0, 0.2); b[2] += A.rnd(-0.6, 0.6); return [EDGE(HEART(k)(I, h), b), b]; }, width: [0.17, 0.08], color: c, alpha: 1 },
        { on: 1, kind: 'arc', n: 1, every: [0.35, 1], life: 0.3, jag: 0.9, seg: 9, ends: (I, h) => { const a = HEART(k)(I, h), g = A.rnd(0, TAU), l = A.rnd(2.6, 4.4), G = I.st.G; const b = G ? a.map((x, i) => x + (G.u[i] * cs(g) + G.w[i] * sn(g)) * l) : K.hand(h, q); return [EDGE(a, b), b]; }, width: [0.17, 0.04], color: c, alpha: 1 }]),
      // the light where you are joined
      { on: 1, side: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st; if (pass !== 'front' || !st.up) return; const p = PJ(K.chest(h, 0.5, 0.2)), d = K.dirs(h), w = 6.4 * st.up * (0.86 + 0.1 * sn(st.t * 6.3) + 0.06 * sn(st.t * 17)), f = d.fy < -0.05 ? -1 : 1; K.add(ctx); ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(f, 1); ctx.globalAlpha = 0.95; ctx.drawImage(STREAK(), -w, -w / 4, w * 2, w / 2); ctx.restore(); ctx.globalAlpha = 1; K.norm(ctx); } },
      // what they throw off
      { solid: 1, add: 0, at: MID, shape: along(0), rate: 26, prewarm: 2, life: [0.8, 1.5], speed: [0.6, 1.8], dir: 'out', acc: [0, 0, 1.4], tex: 'uginkshard', size: [0.08, 0.3, 0.03], sj: [0.4, 1.7], alpha: [0, 1, 1, 0], pick: ['#a874ff', '#7a3cff', '#d8b8ff'], rot: [0, TAU], spin: [-4, 4] },
      { at: MID, shape: along(1), rate: 26, prewarm: 2, life: [0.8, 1.6], speed: [0.6, 1.8], dir: 'out', acc: [0, 0, 1.2], tex: 'uggildleaf', size: [0.07, 0.3, 0.03], sj: [0.4, 1.6], alpha: [0, 1, 1, 0], pick: ['#ffc860', '#ffe6b0', '#ffffff'], rot: [0, TAU], spin: [-4, 4] },
      { at: MID, shape: along(0), rate: 22, prewarm: 1, life: [0.5, 1.1], speed: [2.4, 5.5], dir: 'up', spread: 0.35, tex: 'spark', stretch: 0.16, size: [0.09, 0.12, 0.02], sj: [0.6, 1.6], alpha: [0, 1, 0.8, 0], pick: ['#a874ff', '#d0b0ff'] },
      { at: MID, shape: along(1), rate: 22, prewarm: 1, life: [0.5, 1.1], speed: [2.4, 5.5], dir: 'up', spread: 0.35, tex: 'spark', stretch: 0.16, size: [0.09, 0.12, 0.02], sj: [0.6, 1.6], alpha: [0, 1, 0.8, 0], pick: ['#ffc860', '#fff0c0'] },
      // the two fires in your hands
      { local: 1, solid: 1, add: 0, at: hand(-1), shape: { k: 'sphere', r: 0.18 }, rate: 15, prewarm: 1, life: [0.35, 0.7], speed: [1, 2.2], dir: 'up', tex: 'ugblack', size: [0.5, 0.95, 0.5], sj: [0.7, 1.3], aspect: 1.3, alpha: [0, 1, 0.9, 0], pick: ['#8a4cff', '#a060ff'] },
      { local: 1, at: hand(1), shape: { k: 'sphere', r: 0.18 }, rate: 15, prewarm: 1, life: [0.35, 0.7], speed: [1, 2.2], dir: 'up', tex: 'ugtongue', size: [0.5, 0.95, 0.5], sj: [0.7, 1.3], aspect: 1.3, alpha: [0, 1, 0.8, 0], pick: ['#ffc860', '#ffe0a0'] },
      // your dark side comes away upward
      { solid: 1, add: 0, at: at0, shape: half(-1), rate: 16, prewarm: 2, life: [0.8, 1.5], speed: [0.6, 1.8], dir: 'up', tex: 'uginkshard', size: [0.05, 0.2, 0.03], sj: [0.5, 1.7], alpha: [0, 1, 1, 0], pick: ['#a874ff', '#7a3cff'], rot: [0, TAU], spin: [-4, 4] },
      // the join
      { on: 1, kind: 'draw', side: 1, draw: (ctx, I, h, pass) => { const st = I.st; if (pass !== 'front' || !st.seam || !st.seam.length) return; K.add(ctx); ctx.lineCap = 'round'; const f = Math.floor(st.t * 14); st.seam.forEach(([a, b], n) => { const P = [], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; for (let i = 0; i <= 5; i++) { const u = i / 5, j = i && i < 5 ? (hs(f * 3.1 + i * 7.7 + n * 13) - 0.5) * 0.24 : 0; P.push([a[0] + dx * u - (dy / l) * j, a[1] + dy * u + (dx / l) * j]); } wire(ctx, P, [[0.28, 0.24, UV], [0.13, 0.45, AU], [0.05, 1, [255, 255, 255]]]); }); K.norm(ctx); ctx.lineCap = 'butt'; } },
      // every so often it goes out across the floor
      { ground: 1, kind: 'ring', at: (I, h) => [h.x, h.y, h.z], every: [1.5, 2.1], life: 1, r: [1, 7.6], width: [0.3, 0.03], color: ['#ffe6b8', '#b48cff'], alpha: [0.85, 0] },
      // where you go, the lines come off each side of you
      ...[[-1, 0.5, 0.2], [-1, 1.9, 0.34], [-1, 3.3, 0.16], [1, 0.9, 0.16], [1, 2.4, 0.34], [1, 3.9, 0.2]].map(([q, z, w], i) => ({ side: -1, kind: 'trail', at: (I, h) => { const d = K.dirs(h); return [h.x + d.rx * q * 0.8 - d.fx * 0.3, h.y + d.ry * q * 0.8 - d.fy * 0.3, h.z + 0.6 + z + 0.16 * sn(I.st.t * 3 + i * 1.7)]; }, time: 0.85 + 0.5 * hs(i * 3.3), width: [w, w * 0.8, 0], color: q < 0 ? ['#c8a0ff', '#7a3cff', '#3a12a0'] : ['#fff0c8', '#ffc050', '#ff9020'], alpha: [1, 0.85, 0], when: (I) => I.st.mv })),
    ],
  };
})();
