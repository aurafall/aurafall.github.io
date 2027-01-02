'use strict';
/* Aurafall — Galactic, an aura asked for by a player: you had the whole world in your hands, and then you got small. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C, V = A.FX.V, SF = K.surf;
  const sn = Math.sin, cs = Math.cos, hs = A.hash, PI = Math.PI;
  const { add, sub, dot, cross, nrm, lerp3, PJ, dep, CAMV, cl, dkn, rad, lump } = A.FX.SOLID;

  // =====================================================================
  // GALACTIC — you were the size of everything, holding one small world very carefully. Then you shrank,
  // and it came with you: you still have it, clouds and seas and lit-up cities and all. Behind you stands
  // what you were, made of the night sky, with its hands round you the way yours are round the world.
  // A small sun goes round the lot of you, and it is always day on the side it is on.
  // =====================================================================

  // ---------------- a living world ----------------
  // what is where on it: colour, sea or land, city lights, and cloud; 512 round, 256 pole to pole, with a
  // half-size copy for when it is drawn small
  const MW = 512, MH = 256; let MAP = null;
  function maps() {
    if (MAP) return MAP; const n = MW * MH, col = new Uint8Array(n * 3), sea = new Uint8Array(n), city = new Uint8Array(n), cloud = new Uint8Array(n), F = SF.fbm, N = SF.noise;
    const ss = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    for (let j = 0, i = 0; j < MH; j++) {
      const la = ((j + 0.5) / MH - 0.5) * PI, c = cs(la), z = sn(la), al = Math.abs(z);
      for (let q = 0; q < MW; q++, i++) {
        const lo = (q / MW) * TAU, x = cs(lo) * c, y = sn(lo) * c, h = F(x * 1.55 + 31, y * 1.55 + 7, z * 1.7 + 12, 5) + 0.05 * (1 - al), d = N(x * 9 + 3, y * 9, z * 9 + 5), e = h - 0.53 + (d - 0.5) * 0.02, wet = N(x * 2.3 + 60, y * 2.3, z * 2.3 + 9);
        let k; const ice = ss(0.8, 0.88, al + (d - 0.5) * 0.14);
        if (e < 0) { k = mix([40, 190, 200], [14, 92, 176], ss(0, 0.035, -e)); k = mix(k, [6, 34, 104], ss(0.03, 0.17, -e)); sea[i] = 255 * (1 - ice); } else {
          const dry = ss(0.46, 0.66, wet) * ss(0.72, 0.28, al); k = mix([70, 170, 62], [22, 104, 52], ss(0.3, 0.6, d)); k = mix(k, [232, 190, 104], dry); k = mix(k, [150, 112, 84], ss(0.07, 0.15, e)); k = mix(k, [250, 250, 255], ss(0.16, 0.2, e)); if (e < 0.008) k = mix(k, [240, 222, 160], 0.7);
          const t = N(x * 17 + 8, y * 17, z * 17) * 0.6 + N(x * 41, y * 41 + 2, z * 41) * 0.4; city[i] = 255 * ss(0.5, 0.66, t) * ss(0.13, 0.02, e) * ss(0.8, 0.6, al) * (0.5 + 0.5 * hs(i * 0.37));
        }
        k = mix(k, [246, 252, 255], ice); col[i * 3] = k[0]; col[i * 3 + 1] = k[1]; col[i * 3 + 2] = k[2];
        const w = F(x * 1.4 + 2, y * 1.4, z * 2.2 + 40, 2) * 2.1, v = F(x * 2.2 + w, y * 2.2 - w, z * 3.6 + w * 0.4, 5); cloud[i] = 255 * ss(0.53, 0.7, v + 0.05 * Math.abs(sn(la * 3)));
      }
    }
    const half = (a, s) => { const w = MW / 2, h = MH / 2, o = new Uint8Array(w * h * s); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (let b = 0; b < s; b++) { const p = (j * 2 * MW + i * 2) * s + b; o[(j * w + i) * s + b] = (a[p] + a[p + s] + a[p + MW * s] + a[p + (MW + 1) * s]) >> 2; } return o; };
    const A0 = { w: MW, h: MH, col, sea, city, cloud }; return (MAP = [A0, { w: MW / 2, h: MH / 2, col: half(col, 3), sea: half(sea, 1), city: half(city, 1), cloud: half(cloud, 1) }]);
  }
  // for every pixel of the ball: which way it faces, and where on the map it is (its axis leans)
  const TILT = 0.38, TABS = {};
  function table(N, W, H) {
    const key = N + '/' + W; if (TABS[key]) return TABS[key]; const px = [], nx = [], ny = [], nz = [], f = [], ed = [], row = [], col = [], c = cs(TILT), s = sn(TILT);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const u = ((i + 0.5) / N) * 2 - 1, v = ((j + 0.5) / N) * 2 - 1, r2 = u * u + v * v; if (r2 >= 1) continue; const d = Math.sqrt(1 - r2), x = u, y = v * S + d * C, z = -v * C + d * S, X = x * c - z * s, Z = x * s + z * c;
      px.push(j * N + i); nx.push(x); ny.push(y); nz.push(z); f.push(d); ed.push(Math.min(255, (1 - Math.sqrt(r2)) * N * 0.5 * 255)); row.push(Math.min(H - 1, Math.max(0, Math.floor((Math.asin(Math.max(-1, Math.min(1, Z))) / PI + 0.5) * H))) * W); col.push(Math.floor(((Math.atan2(y, X) / TAU + 1) % 1) * W) & (W - 1));
    }
    return (TABS[key] = { px: Uint32Array.from(px), nx: Float32Array.from(nx), ny: Float32Array.from(ny), nz: Float32Array.from(nz), f: Float32Array.from(f), ed: Uint8Array.from(ed), row: Uint32Array.from(row), col: Uint16Array.from(col) });
  }
  const globe = (N) => { const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d', { willReadFrequently: true }), img = g.createImageData(N, N); return { N, cv, g, img, b: new Uint32Array(img.data.buffer), t: -1 }; };
  // paint it: turned by `turn`, its clouds a little further, and lit from `L` (a unit vector toward its sun)
  function spin(o, turn, L, t, glow = 1, wind = turn * 1.28) {
    if (t !== undefined) { if (o.t >= 0 && t >= o.t && t - o.t < 0.03) return o; o.t = t; }
    const M = maps()[o.N > 200 ? 0 : 1], T = table(o.N, M.w, M.h), W = M.w, mk = W - 1, a = Math.floor((((turn / TAU) % 1) + 1) * W), a2 = Math.floor((((wind / TAU) % 1) + 1) * W + 40), b = o.b, n = T.px.length, { col, sea, city, cloud } = M;
    const H = nrm([L[0], L[1] + C, L[2] + S]), l0 = L[0], l1 = L[1], l2 = L[2], h0 = H[0], h1 = H[1], h2 = H[2];
    for (let i = 0; i < n; i++) {
      const x = T.nx[i], y = T.ny[i], z = T.nz[i], nl = x * l0 + y * l1 + z * l2, r = T.row[i], p = r + ((T.col[i] + a) & mk), cw = cloud[r + ((T.col[i] + a2) & mk)] / 255, p3 = p * 3, fz = 1 - T.f[i], fr = fz * fz * fz;
      const day = nl <= -0.12 ? 0 : nl >= 0.22 ? 1 : (nl + 0.12) / 0.34, lit = day * (0.5 + 0.62 * (nl > 0 ? nl : 0)) + 0.045, dusk = day * (1 - day) * 2.4;
      let R = col[p3] * lit, G = col[p3 + 1] * lit, B = col[p3 + 2] * lit;
      const sw = sea[p]; if (sw > 40 && day > 0.3) { const q = x * h0 + y * h1 + z * h2; if (q > 0.9) { const k = Math.pow((q - 0.9) * 10, 3) * 210 * (sw / 255); R += k; G += k * 0.93; B += k * 0.75; } }
      if (day < 0.9) { const k = city[p] * (1 - day) * (1 - cw * 0.8) * glow / 255; R += 255 * k; G += 186 * k; B += 84 * k; }
      if (cw > 0.02) { const k = cw * 0.92, w = 255 * lit * 1.02; R += (w - R) * k; G += (w * 0.99 - G) * k; B += ((w + 6) - B) * k; }
      if (dusk > 0.05) { R += 58 * dusk; G += 14 * dusk; }
      const at = fr * (0.12 + 1.05 * day); R += 70 * at; G += 156 * at; B += 255 * at;
      b[T.px[i]] = (T.ed[i] << 24) | ((B > 255 ? 255 : B) << 16) | ((G > 255 ? 255 : G) << 8) | (R > 255 ? 255 : R);
    }
    o.g.putImageData(o.img, 0, 0); return o;
  }
  // its air: a thin blue light round the edge, more of it on the day side
  const AIR = () => SF.tex('gxair', 160, 160, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y) * 1.4; if (r >= 1.4) return null; const side = 0.3 + 0.7 * cl(0.5 + 0.62 * (x / (r || 1))), a = r < 1 ? Math.pow(r, 14) * 0.5 : Math.pow(1 - (r - 1) / 0.4, 2.6) * 0.95; return [96, 178, 255, a * side]; });
  const air = (ctx, x, y, r, L, k = 1) => { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(BY(L[1], L[2]), L[0])); ctx.globalAlpha = k; ctx.drawImage(AIR(), -r * 1.4, -r * 1.4, r * 2.8, r * 2.8); ctx.restore(); };
  // its moon
  const MOON = { c: [[0, '#4a4650'], [0.45, '#8e8a92'], [0.7, '#c9c4c4'], [1, '#fff8ec']] };

  // ---------------- the night sky ----------------
  // a piece of the Milky Way that repeats both ways: dark blue, a pale band full of stars with brown lanes in it
  const SKY = () => SF.canvas('gxsky', 512, 512, (g) => {
    const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x0 = c.getContext('2d'), im = x0.createImageData(n, n), d = im.data, F = SF.fbm, band = (u, v) => 0.5 + 0.5 * cs(TAU * (u + v * 1) + 0.9 * sn(TAU * v) + 0.5 * sn(TAU * u * 2));
    const wrap = (f, u, v) => (f(u, v) * (1 - u) + f(u - 1, v) * u) * (1 - v) + (f(u, v - 1) * (1 - u) + f(u - 1, v - 1) * u) * v;
    for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i += 4) {
      const u = k / n, v = j / n, a = wrap((p, q) => F(p * 5 + 9, q * 5 + 4, 2.2, 4), u, v), b = wrap((p, q) => F(p * 9 + 40, q * 9 + 4, 7, 4), u, v), w = Math.pow(band(u, v), 2.2), m = Math.pow(cl((a - 0.22) * 2) * w, 1.25), lane = cl((b - 0.53) * 8) * cl(w * 1.6), ro = cl((b - 0.46) * 3.6) * cl(1.15 - w), te = cl((a - 0.44) * 4.4) * (1 - w);
      const b0 = Math.pow(cl((a - 0.2) * 1.5), 1.7), o = 1 - cl(m * 0.9), R = (6 + 26 * b0 + 92 * ro * b0) * o + 268 * m, G = (10 + 92 * b0 + 90 * te * b0) * o + 222 * m, B = (34 + 250 * b0) * o + 168 * m; const q = 1 - 0.78 * lane; d[i] = R * q; d[i + 1] = G * q * 0.96; d[i + 2] = B * q; d[i + 3] = 255;
    }
    x0.putImageData(im, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, 512, 512);
    const r = K.rng(71), dotAt = (x, y, s, cc, al) => { for (const [ox, oy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) { g.globalAlpha = al; g.fillStyle = cc; g.beginPath(); g.arc(x + ox, y + oy, s, 0, TAU); g.fill(); } }, P = ['#ffffff', '#cfe0ff', '#ffe9c8', '#9fc0ff', '#ffd0a0'];
    for (let i = 0; i < 1500; i++) { const x = r() * 512, y = r() * 512, w = band(x / 512, y / 512); if (r() > 0.25 + 0.75 * w) continue; dotAt(x, y, 0.35 + 0.75 * Math.pow(r(), 4), P[(r() * 5) | 0], 0.35 + 0.6 * r()); }
    for (let i = 0; i < 46; i++) { const x = r() * 512, y = r() * 512, s = 1.1 + 1.5 * r(), cc = P[(r() * 5) | 0]; dotAt(x, y, s * 2.6, cc, 0.14); dotAt(x, y, s, '#ffffff', 0.95); g.globalAlpha = 0.6; g.strokeStyle = cc; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x - s * 4.5, y); g.lineTo(x + s * 4.5, y); g.moveTo(x, y - s * 4.5); g.lineTo(x, y + s * 4.5); g.stroke(); }
    g.globalAlpha = 1;
  });
  const TILE = 11.5; // how many steps across one piece of sky is
  const PATS = new WeakMap(); A.onWipe(() => { for (const k in TABS) delete TABS[k]; });
  const sky = (ctx, x, y) => { const im = SKY(); let p = PATS.get(ctx); if (!p || p.im !== im) { p = { im, p: ctx.createPattern(im, 'repeat') }; PATS.set(ctx, p); } const k = TILE / 512; p.p.setTransform(new DOMMatrix([k, 0, 0, k, x, y])); return p.p; };

  // ---------------- what you were ----------------
  // a block: its middle and three half-edges, narrower by tp at the far end of Z
  function block(L, O, X, Y, Z, tp, id) {
    const q = (a, b, c) => { const k = c > 0 ? tp : 1; return [O[0] + (X[0] * a + Y[0] * b) * k + Z[0] * c, O[1] + (X[1] * a + Y[1] * b) * k + Z[1] * c, O[2] + (X[2] * a + Y[2] * b) * k + Z[2] * c]; }, F = [];
    const f = (P) => { let n = nrm(cross(sub(P[1], P[0]), sub(P[3], P[0]))); const c = [0, 1, 2].map((i) => (P[0][i] + P[1][i] + P[2][i] + P[3][i]) / 4); if (dot(n, sub(c, O)) < 0) n = n.map((v) => -v); const fc = dot(n, CAMV); if (fc > 0.01) F.push({ P: P.map(PJ), n, c, fc }); };
    for (const s of [-1, 1]) { f([q(s, -1, -1), q(s, 1, -1), q(s, 1, 1), q(s, -1, 1)]); f([q(-1, s, -1), q(1, s, -1), q(1, s, 1), q(-1, s, 1)]); f([q(-1, -1, s), q(1, -1, s), q(1, 1, s), q(-1, 1, s)]); }
    L.push({ d: dep(O), y: O[1], F, id, O });
  }
  const bar = (L, a, b, w, t, tp, id, ref) => { const Z = sub(b, a).map((v) => v / 2), z = nrm(Z), X = nrm(cross(ref || [0, 1, 0.3], z)), Y = cross(z, X); block(L, lerp3(a, b, 0.5), X.map((v) => v * w), Y.map((v) => v * t), Z, tp, id); };
  const G = 3.3; // how many times bigger than you
  // the whole of it, about a middle (x, y, z) and with its hands round a point. o: { q: [l, r] hand points, lean, look, cup 0..1, hz }
  function giant(P, o) {
    const B = [], H = [], g = o.g || G, le = o.lean || 0, c = cs(le), s = sn(le), hip = P[2] - g, w = (x, y, z) => { const yy = y * g, zz = z * g + g; return [P[0] + x * g, P[1] + yy * c + zz * s, hip + zz * c - yy * s]; }, v = (x, y, z) => [x * g, (y * c + z * s) * g, (z * c - y * s) * g];
    block(B, w(0, 0, 0), v(1, 0, 0), v(0, 0.5, 0), v(0, 0, 1), 1, 'torso');
    { const a = o.yaw || 0, n = o.nod || 0, hx = [cs(a), sn(a), 0], hy = [-sn(a) * cs(n), cs(a) * cs(n), -sn(n)], hz = cross(hx, hy), k = 0.61, e = (q) => v(q[0] * k, q[1] * k, q[2] * k); block(B, w(0, 0.02, 1.64), e(hx), e(hy), e(hz), 1, 'head'); }
    const at = [], arms = []; for (const q of [-1, 1]) {
      // an arm down to a wrist, and a hand at the end of it, open and cupped
      const sh = w(q * 1.5, 0, 0.72), T = o.h[q < 0 ? 0 : 1], cup = o.cup === undefined ? 1 : o.cup, k = (g / G) * 1.22, N = nrm([-q * 0.78, -0.1, 0.62]), X = nrm(sub([-q * 0.34, 0.93, 0.06], N.map((m) => m * dot([-q * 0.34, 0.93, 0.06], N)))), Y = cross(N, X).map((m) => m * q), pl = (a, b, n) => [0, 1, 2].map((i) => T[i] + (X[i] * a + Y[i] * b + N[i] * n) * k), wr = pl(-1.35, 0.1, -0.15), ua = nrm(lerp3(nrm(sub(T, sh)), [q * 0.12, 0.2, -1], 0.55)), e0 = add(sh, ua, 1.9 * g);
      if (!o.noarm) bar(B, add(sh, ua, -0.3 * g), e0, 0.5 * g, 0.5 * g, 0.94, 'arm'); arms.push([add(sh, ua, 0.9 * g), e0, wr]); block(H, T, X.map((m) => m * 1.15 * k), Y.map((m) => m * 1.32 * k), N.map((m) => m * -0.36 * k), 0.92, 'palm');
      for (let i = 0; i < 4; i++) { const b = (i - 1.5) * 0.74, l = [1.06, 1.26, 1.18, 0.92][i], a1 = 0.35 + 0.62 * cup + 0.05 * i, a2 = a1 + 0.3 + 0.62 * cup, p0 = pl(1.12, b, -0.06), d = (a, r) => [0, 1, 2].map((m) => (X[m] * cs(a) + N[m] * sn(a)) * r * k), p1 = add(p0, d(a1, l * 1.1), 1), p2 = add(p1, d(a2, l * 0.95), 1); bar(H, p0, p1, 0.31 * k, 0.29 * k, 0.95, 'finger', Y); bar(H, p1, p2, 0.3 * k, 0.28 * k, 0.8, 'finger', Y); at.push([q, p2]); }
      { const p0 = pl(-0.5, 1.15, 0), p1 = pl(0.15, 1.75, 0.75), p2 = pl(0.75, 1.72, 1.45); bar(H, p0, p1, 0.4 * k, 0.36 * k, 0.92, 'finger', X); bar(H, p1, p2, 0.36 * k, 0.32 * k, 0.8, 'finger', X); }
    }
    B.sort((a, b) => a.d - b.d); H.sort((a, b) => a.d - b.d); return { B, H, head: w(0, 0.64, 1.64), heart: w(0, 0.52, 0.06), sh: [w(-1.5, 0, 0.9), w(1.5, 0, 0.9)], top: w(0, 0, 2.3), waist: w(0, 0, -0.8), tips: at, arms };
  }
  const RIM = (w) => SF.tex('gxrim' + w, 96, 96, (u, v) => { const d = Math.min(u, 1 - u, v, 1 - v), k = Math.exp(-d / 0.085) * 0.8 + Math.exp(-d / 0.24) * 0.22; return [...(w ? [255, 206, 140] : [92, 168, 255]), cl(k) * 0.85]; });
  const trace = (ctx, P) => { ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); };
  const outline = (L, front, y) => { const p = new Path2D(); for (const b of L) { if (front !== null && b.y >= y !== front) continue; for (const f of b.F) { const q = f.P; let a = 0; for (let i = 0; i < 4; i++) { const m = q[i], n = q[(i + 1) % 4]; a += m[0] * n[1] - n[0] * m[1]; } (a >= 0 ? q : q.slice().reverse()).forEach((m, i) => (i ? p.lineTo(m[0], m[1]) : p.moveTo(m[0], m[1]))); p.closePath(); } } return p; };
  // cut out of the sky, each face as dark as it is turned away, its edges catching the light of the sun at `sun`
  function starry(ctx, L, o) {
    const fill = sky(ctx, o.x, o.y); ctx.lineJoin = 'round';
    for (const b of L) { if (o.front !== undefined && b.y >= o.hy !== o.front) continue; for (const f of b.F) {
      const d = sub(o.sun, f.c), l = Math.hypot(d[0], d[1], d[2]) || 1, k = Math.max(0, dot(f.n, d) / l) * (1.25 / (1 + Math.pow(l / 11, 2))), up = f.n[2], dk = cl(0.24 - 0.22 * up + (Math.abs(f.n[0]) > 0.6 ? 0.2 : 0)) * (o.dark === undefined ? 1 : o.dark);
      ctx.beginPath(); trace(ctx, f.P); ctx.fillStyle = fill; ctx.fill(); ctx.fillStyle = `rgba(3,4,20,${dk})`; ctx.fill(); if (k > 0.02) { ctx.fillStyle = `rgba(255,190,120,${Math.min(0.24, 0.24 * k)})`; ctx.fill(); }
      const e = A.mix([120, 176, 255], [255, 222, 160], cl(k * 1.5)); if (o.inner) { const P = f.P; ctx.save(); ctx.transform(P[1][0] - P[0][0], P[1][1] - P[0][1], P[3][0] - P[0][0], P[3][1] - P[0][1], P[0][0], P[0][1]); ctx.globalCompositeOperation = 'source-atop'; ctx.drawImage(RIM(0), 0, 0, 1, 1); if (k > 0.05) { ctx.globalAlpha = cl(k * 1.3); ctx.drawImage(RIM(1), 0, 0, 1, 1); } ctx.restore(); } const fi = b.id === 'finger'; ctx.strokeStyle = A.rgb(e, fi ? 0.14 : 0.3); ctx.lineWidth = fi ? 0.13 : 0.2; ctx.stroke(); ctx.strokeStyle = A.rgb(e, fi ? 0.62 : 0.92); ctx.lineWidth = fi ? 0.035 : 0.075; ctx.stroke();
    } }
  }

  // ---------------- the pieces its effects are made of ----------------
  // a point of starlight, three that are not alike
  V.def('gxstar', (g, c, v, N) => { const m = N / 2; rad(g, m, m, m * 0.62, [[0, V.rgba([255, 255, 255], 1)], [0.16, V.rgba(V.hot(c, 0.6), 0.95)], [0.4, V.rgba(c, 0.28)], [1, V.rgba(c, 0)]]); if (v) { g.translate(m, m); if (v > 1) g.rotate(PI / 4); for (let i = 0; i < 2; i++) { const q = g.createLinearGradient(-m, 0, m, 0); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.5, V.rgba([255, 255, 255], 0.95)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, m * (i ? 0.6 : 0.98), N * 0.022, 0, 0, TAU); g.fill(); g.rotate(PI / 2); } } }, { vars: 3, size: 48 });
  // rocks with the sun on one side
  V.def('gxrock', (g, c, v, N) => { const r = K.rng(5 + v * 17), m = N / 2, n = 9, P = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, q = m * (0.62 + 0.34 * r()); return [m + cs(a) * q, m + sn(a) * q * 0.84]; }), K0 = [m * 0.86, m * 0.8]; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], x = (a[0] + b[0]) / 2 - m, y = (a[1] + b[1]) / 2 - m, l = cl(0.42 - (x * 0.62 + y * 0.78) / m * 0.66); g.fillStyle = A.rgb(A.mix([c[0] * 0.18, c[1] * 0.17, c[2] * 0.26], V.hot(c, 0.25), l)); g.strokeStyle = g.fillStyle; g.lineWidth = 0.8; g.beginPath(); g.moveTo(...K0); g.lineTo(...a); g.lineTo(...b); g.closePath(); g.fill(); g.stroke(); } for (let i = 0; i < 3; i++) { const x = m * (0.6 + 0.8 * r()), y = m * (0.65 + 0.7 * r()), s = N * (0.04 + 0.05 * r()); g.fillStyle = 'rgba(10,8,20,0.4)'; g.beginPath(); g.ellipse(x, y, s, s * 0.7, 0, 0, TAU); g.fill(); } }, { vars: 5, size: 56 });
  lump('gxcloud', { n: 8, N: 84, s: 1.7, rag: 1.5, hard: 1.5, al: 0.8, base: 0.5, con: 1.2 });
  // a piece of the sky with no edges to it
  V.def('gxveil', (g, c, v, N) => { const im = SF.tex('gxveilm' + v, 64, 64, (u, w) => { const x = u * 2 - 1, y = w * 2 - 1, n = SF.fbm(x * 1.9 + 7 + v * 5, y * 1.9 + 3, 4 + v, 4); return [255, 255, 255, cl((1 - Math.hypot(x, y) + (n - 0.5) * 1.5) * 1.9)]; }); g.drawImage(im, 0, 0, N, N); g.globalCompositeOperation = 'source-in'; g.drawImage(SKY(), (v * 131) % 330, (v * 97 + 40) % 330, 150, 150, 0, 0, N, N); }, { vars: 4, size: 110 });
  // the heart of it: a little spiral of stars, gold in the middle and blue at the ends of its arms
  V.def('gxspiral', (g, c, v, N) => { const m = N / 2, r = K.rng(19); g.globalCompositeOperation = 'lighter'; rad(g, m, m, m * 0.9, [[0, 'rgba(255,214,150,0.5)'], [0.3, 'rgba(220,150,130,0.2)'], [0.7, 'rgba(90,110,220,0.1)'], [1, 'rgba(60,80,200,0)']]); for (let k = 0; k < 2; k++) for (let j = 0; j < 46; j++) { const q = 0.06 + 0.86 * (j / 46), a = k * PI + q * 5.4, R = m * 0.94 * q, z = N * (0.05 + 0.05 * q); rad(g, m + cs(a) * R, m + sn(a) * R, z, [[0, A.rgb(A.mix([255, 220, 170], [110, 160, 255], cl(q * 1.6)), 0.34 * (1.1 - q))], [1, 'rgba(90,120,255,0)']]); } for (let i = 0; i < 950; i++) { const q = Math.pow(r(), 0.75), arm = (i % 2) * PI, a = arm + q * 5.4 + (r() + r() - 1) * (0.75 - 0.35 * q), R = m * 0.94 * q, x = m + cs(a) * R, y = m + sn(a) * R, s = N * (0.003 + 0.007 * Math.pow(r(), 3)), k = A.mix([255, 224, 170], i % 9 ? [140, 180, 255] : [255, 130, 170], cl(q * 1.5)); g.fillStyle = A.rgb(k, 0.9 - 0.45 * q); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); if (i % 5 === 0) { g.fillStyle = A.rgb(k, 0.07); g.beginPath(); g.arc(x, y, N * 0.035, 0, TAU); g.fill(); } } rad(g, m, m, m * 0.26, [[0, 'rgba(255,255,246,1)'], [0.25, 'rgba(255,232,180,0.85)'], [1, 'rgba(255,180,100,0)']]); }, { size: 256 });
  // starlight running down inside an arm
  V.band('gxvein', 4, (g, w, N, c, i) => { const r = K.rng(33 + i * 11); for (let k = 0; k < 3; k++) { const f = (u) => N * (0.17 * (k - 1) + 0.07 * sn(((i + u) / 4) * TAU * (k + 1) + k * 2)); V.lit(g, c, N * (k === 1 ? 0.016 : 0.009), 0.75, (p) => { for (let j = 0; j <= 8; j++) p.lineTo((j / 8 - 0.5) * w, f(j / 8)); }); } for (let k = 0; k < 9; k++) { const x = (r() - 0.5) * w, y = (r() + r() - 1) * N * 0.36, s = N * (0.012 + 0.03 * r()); g.fillStyle = V.rgba(V.hot(c, 0.8), 1); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } }, { size: 96 });
  // the skin of the sun, and what stands off it
  V.def('gxsun', (g, c, v, N) => { const m = N / 2; rad(g, m, m, m, [[0, 'rgba(255,252,232,1)'], [0.2, 'rgba(255,236,160,1)'], [0.29, 'rgba(255,186,70,0.95)'], [0.36, 'rgba(255,120,30,0.5)'], [0.6, 'rgba(255,90,20,0.14)'], [1, 'rgba(255,70,10,0)']]); }, { size: 96 });
  V.flip('gxflare', 10, 112, (u, v, t, o) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1 || r < 0.22) return; const a = Math.atan2(y, x), n = SF.fbm(cs(a) * 2.4 + 8, sn(a) * 2.4 + 3, r * 3.2 - t * 1.6 + (t > 0.5 ? 1.6 : 0) * 0, 3), k = cl((n - 0.3 - (r - 0.3) * 0.62) * 4.2) * cl((1 - r) * 4); o[0] = 0.35 + k * 0.5; o[1] = k * 0.9; }, undefined, 1);
  // a small craft's plume
  const YOU = ['#ffffff', '#cfe0ff', '#9fc0ff', '#ffe2b0'];

  const SUN = (st, h) => { const a = st.sa; return [st.lx + cs(a) * 9.4, st.ly - 1.4 + sn(a) * 6.6, h.z + 4.2 - 1.7 * sn(a) + 1.1 * cs(a)]; };
  const RC = (st) => [st.gp[0], st.gp[1], st.gp[2] + 3.9], RU = nrm([1, 0, 0.14]), RW = nrm([-0.04, 1, 0.3]), belt = (st, a, r, dz = 0) => { const c = RC(st); return [c[0] + (RU[0] * cs(a) + RW[0] * sn(a)) * r, c[1] + (RU[1] * cs(a) + RW[1] * sn(a)) * r, c[2] + (RU[2] * cs(a) + RW[2] * sn(a)) * r + dz]; };
  const RN = nrm(cross(RU, RW));
  const ROCKS = Array.from({ length: 30 }, (_, i) => ({ a: (i / 30) * TAU + hs(i * 3.1) * 0.5, r: 8.2 + 1.9 * hs(i * 5.7), z: (hs(i * 2.3) - 0.5) * 0.7, s: 0.22 + 0.48 * Math.pow(hs(i * 7.9), 2.2), w: 0.2 + 0.09 * hs(i * 4.1), v: i % 5, tr: (hs(i * 9.3) - 0.5) * 2.4, c: ['#b9a48c', '#8f9bb8', '#c9b7a8', '#d8e6f4'][i % 4] }));
  const PR = 1.4; // the world
  const CRAFT = [{ r: 1.34, w: 1.9, i: 0.5, p: 0, c: [200, 230, 255] }, { r: 1.5, w: -1.35, i: -0.7, p: 2, c: [255, 220, 160] }, { r: 1.26, w: 2.5, i: 1.3, p: 4, c: [190, 255, 220] }];

  function world(ctx, I, st) {
    const p = st.wp, x = p[0], y = BY(p[1], p[2]), r = PR * st.k, L = nrm(sub(st.sun, p)); spin(st.gl, st.t * 0.34, L, st.t); ctx.globalAlpha = 1; ctx.drawImage(st.gl.cv, x - r, y - r, r * 2, r * 2);
  }
  // round the world: its moon, and what the people on it have sent up
  const mpos = (st) => { const a = st.t * 0.8, p = st.wp, r = 2.35 * st.k; return [p[0] + cs(a) * r, p[1] + sn(a) * r * 0.93, p[2] + 0.55 * cs(a - 0.7) * st.k]; };
  function moon(ctx, st, near) { const m = mpos(st); if (m[1] >= st.wp[1] !== near) return; const o = st.mo, r = 0.37 * st.k, x = m[0], y = BY(m[1], m[2]), L = nrm(sub(st.sun, m)); MOON.rp = MOON.rp || SF.ramp(MOON.c); SF.paint(o, { t: st.t, a: SF.map('gran'), b: SF.map('cloud'), ra: st.t * 0.3, rb: st.t * 0.3, ramp: MOON.rp }); SF.put(ctx, o, x, y, r); SF.shade(ctx, x, y, r, Math.atan2(BY(L[1], L[2]), L[0]), 0.95); }
  function craft(ctx, st) {
    const p = st.wp, px = p[0], py = BY(p[1], p[2]), r = PR * st.k; ctx.lineCap = 'round'; const go = (at, c, n, dt, w) => { const P = []; for (let j = 0; j < n; j++) P.push(at(j * dt)); for (let j = 0; j < n - 1; j++) { const a = P[j], b = P[j + 1], X = a[0], Y = BY(a[1], a[2]); if (a[1] < p[1] && Math.hypot(X - px, Y - py) < r) continue; ctx.strokeStyle = A.rgb(c, Math.pow(1 - j / n, 1.6)); ctx.lineWidth = w * (1 - 0.7 * j / n); ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(b[0], BY(b[1], b[2])); ctx.stroke(); } const a = P[0], X = a[0], Y = BY(a[1], a[2]); if (a[1] >= p[1] || Math.hypot(X - px, Y - py) > r) { const s = w * 4.5; ctx.drawImage(V.tex('gxstar', c, 0), X - s, Y - s, s * 2, s * 2); } };
    for (const q of CRAFT) go((d) => { const a = (st.t - d) * q.w + q.p, R = PR * q.r * st.k; return [p[0] + cs(a) * R, p[1] + sn(a) * R * cs(q.i), p[2] + sn(a) * R * sn(q.i)]; }, q.c, 9, 0.05, 0.05);
    // every so often one leaves: up off the ground, round once, and away to the moon
    const T = st.t / 6.5, u = T - Math.floor(T), s0 = hs(Math.floor(T) * 3.3) * TAU, m = mpos(st); if (u < 0.8) go((d) => { const v = Math.max(0, u - d / 6.5) / 0.8, e = v * v * (3 - 2 * v), a = s0 + e * 7, R = PR * st.k * (1 + 0.42 * Math.min(1, v * 2.4)), P = [p[0] + cs(a) * R, p[1] + sn(a) * R * 0.9, p[2] + R * 0.35 * sn(a + 1)]; return lerp3(P, m, cl((v - 0.72) / 0.28)); }, [255, 190, 110], 15, 0.06, 0.075); ctx.lineCap = 'butt';
  }

  // its arms, from the elbows down, are arms of stars: pieces of the sky and a few hundred points of light,
  // winding round each other into its hands
  const along = (st, i, u) => { const [a, b, c] = st.g.arms[i], v = 1 - u, q = i ? 1 : -1, m = [b[0] + q * 0.9, b[1] + 0.6, b[2] - 0.6]; return [0, 1, 2].map((k) => v * v * a[k] + 2 * v * u * m[k] + u * u * c[k]); };
  function arms(ctx, st, h, front, q) {
    const n = q < 0.6 ? 9 : 15; for (let i = 0; i < 2; i++) for (let j = 0; j < n; j++) { const u = (j / n + st.t * 0.16) % 1, p = along(st, i, u), w = u * 7 + i * 2 + st.t * 0.6, k = 0.55 * sn(PI * u); p[0] += cs(w + j * 2.4) * k; p[2] += sn(w + j * 2.4) * k * 0.7; if (p[1] >= h.y !== front) continue; const s = (1.75 - 0.75 * u) * (0.85 + 0.3 * hs(j * 3.1 + i)) * st.up; ctx.save(); ctx.translate(p[0], BY(p[1], p[2])); ctx.rotate(j * 2.1 + st.t * 0.25 * (j % 2 ? 1 : -1)); ctx.globalAlpha = 0.92 * cl(u * 5) * cl((1 - u) * 7) * st.up; ctx.drawImage(V.tex('gxveil', '#ffffff', j % 4), -s, -s, s * 2, s * 2); ctx.restore(); } ctx.globalAlpha = 1;
  }
  function armstars(ctx, st, h, q) {
    const n = q < 0.6 ? 46 : 120; for (let i = 0; i < 2; i++) for (let j = 0; j < n; j++) { const sp = 0.14 + 0.12 * hs(j * 1.7), u = (hs(j * 4.3 + i) + st.t * sp) % 1, p = along(st, i, u), w = u * 8.5 + hs(j * 2.9) * TAU + st.t * 0.5, k = (0.35 + 1.05 * hs(j * 6.1)) * (1 - 0.45 * u); p[0] += cs(w) * k; p[1] += sn(w) * k; p[2] += sn(w + 1) * k * 0.4; const big = hs(j * 8.3) > 0.86, s = (big ? 0.42 : 0.1 + 0.12 * hs(j * 3.3)) * st.up; ctx.globalAlpha = cl(u * 6) * cl((1 - u) * 8) * (0.55 + 0.45 * sn(st.t * 4 + j)) * st.up; ctx.drawImage(V.tex('gxstar', YOU[j % 4], big ? 1 : 0), p[0] - s, BY(p[1], p[2]) - s, s * 2, s * 2); } ctx.globalAlpha = 1;
  }

  const ON = (k) => (I, h) => (I.st.g ? I.st.g[k] : [h.x, h.y - 3, h.z + 8]), skin = { k: 'fn', fn: (I, h) => { const g = I.st.g; if (!g) return [[0, 0, 6], null]; const L = Math.random() < 0.55 ? g.B : g.H, b = L[(Math.random() * L.length) | 0], f = b.F[(Math.random() * b.F.length) | 0]; if (!f) return [[0, 0, 6], null]; return [[f.c[0] + A.rnd(-1, 1) - h.x, f.c[1] - h.y, f.c[2] + A.rnd(-0.8, 0.8) - h.z], f.n]; } };
  const CREST = { k: 'fn', fn: (I, h) => { const g = I.st.g; if (!g) return [[0, -4, 8], null]; const e = Math.random(), x = A.rnd(-1, 1), t = g.top, p = e < 0.3 ? [t[0] + x * 1.9, t[1], t[2] - 0.5] : [t[0] + (x < 0 ? -1 : 1) * A.rnd(2.2, 6.6), t[1] + 0.2, t[2] - 4.6 - 0.6 * Math.random()]; return [[p[0] - h.x, p[1] - h.y, p[2] - h.z], null]; } };
  const palms = { k: 'fn', fn: (I, h) => { const q = Math.random() < 0.5 ? -1 : 1, a = A.rnd(0.6, 3.1); return [[q * a, A.rnd(-0.6, 2.4), A.rnd(0.2, 1.2)], [q * 0.3, 0, 1]]; } };
  const ring = (r0, r1, w) => ({ k: 'fn', fn: (I, h) => { const a = A.rnd(0, TAU), r = A.rnd(r0, r1), p = belt(I.st, a, r, A.rnd(-w, w)), c = RC(I.st); return [[p[0] - c[0], p[1] - c[1], p[2] - c[2]], null]; } });

  A.FX.SIG.galactic = {
    parts: { maps, globe, spin, air, giant, starry, outline, sky, SKY, PR, G, TILE, TILT, MOON }, // for its cutscene (js/film_galactic.js)
    plateZ: 26.2, soft: 1, view: { k: 0.325, y: -6 }, reach: { rx: 13.4, up: 27, dn: 8, mv: 4 }, clearSolid: 0.8, clearBody: 0.9,
    occlude(ctx, I) { const st = I.st; if (!st.g) return; ctx.fillStyle = '#000'; if (st.fo && st.k > 0.5) { const y1 = BY(st.g.waist[1], st.g.waist[2]), q = ctx.createLinearGradient(0, y1 - 0.6, 0, y1 + 1.1); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = q; ctx.fill(st.fo); ctx.fillStyle = '#000'; ctx.fill(st.ho); } const p = st.wp; ctx.beginPath(); ctx.arc(p[0], BY(p[1], p[2]), PR * st.k, 0, TAU); ctx.fill(); },
    init(I, st) { st.t = st.up = st.mv = st.yw = 0; st.k = 0.01; st.sa = 2.2; st.lx = null; st.g = st.fo = st.ho = null; st.dz = 1; st.gl = globe(I.q < 0.6 ? 72 : 120); st.mo = SF.orb(34); st.sun = [0, 9, 5]; st.wp = [0, 2, 3]; st.gp = [0, -3.8, 7]; },
    tint: () => ({ c: [255, 255, 255], k: 0, e: 0, ol: 1, lk: 0.14, lc: [160, 200, 255] }),
    light: (I) => ({ r: 18, c: '#cfe0ff', f: 0.84, g: 0.32 }),
    pose(I, h) {
      const st = I.st, t = st.t, m = st.mv; return { dz: (st.dz = 0.95 + 0.14 * sn(t * 1.05)), bob: 0, lean: 0.1 + 0.2 * m, look: -0.12 + 0.02 * m, headYaw: 0.1 * sn(t * 0.5), armL: 0.86 + 0.05 * sn(t * 1.05 + 0.6), armR: 0.86 + 0.05 * sn(t * 1.05 + 0.6), armLside: 0.24, armRside: -0.24, legL: 0.1 - 0.55 * m + 0.07 * sn(t * 0.9), legR: -0.22 - 0.3 * m + 0.07 * sn(t * 0.9 + 1.4), legLside: 0.05, legRside: -0.05 };
    },
    update(I, dt, h) {
      const st = I.st, d = K.dirs(h); st.t += dt; st.up = K.ease(Math.min(1, st.t / 1.1)); st.k = 0.15 + 0.85 * st.up; st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5); st.sa += dt * 0.62;
      if (st.lx === null || Math.hypot(st.lx - h.x, st.ly - h.y) > 6) { st.lx = st.vx = h.x; st.ly = h.y; } const k = Math.min(1, dt * 7), ox = h.x - st.lx; st.lx += ox * k; st.ly += (h.y - st.ly) * k; st.yw += (cl(Math.abs(ox)) * Math.sign(ox) - st.yw) * Math.min(1, dt * 5);
      // it is where you have your hands
      const a = K.hand(h, -1), b = K.hand(h, 1), m = lerp3(a, b, 0.5); st.wp = [m[0] + d.fx * 1.12, m[1] + d.fy * 1.12, m[2] + 0.1]; st.sun = SUN(st, h);
      const br = sn(st.t * 0.9), up = st.up, e = (q) => [h.x + q * (4 + 0.1 * br), h.y - 0.1, h.z + 0.95 * up + 0.12 * br - (1 - up) * 1.5]; st.gp = [st.lx, st.ly - 4.1, h.z + 7.75 * (0.55 + 0.45 * up) + 0.16 * br];
      st.g = giant(st.gp, { g: 3.62, h: [e(-1), e(1)], lean: 0.07 + 0.02 * br, yaw: -0.24 * st.yw + 0.05 * sn(st.t * 0.4), nod: -0.12, cup: 0.8 + 0.08 * br }); st.fo = outline(st.g.B, null, 0); st.ho = outline(st.g.H, null, 0); st.ox = st.lx * 0.62 + st.t * 0.16; st.oy = st.ly * 0.5 - st.t * 0.05;
    },
    ground(ctx, I, h) { const st = I.st, r = 6.4 * st.up, g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 6.4); ctx.save(); K.ground(ctx, st.lx === null ? h.x : st.lx, st.ly === null ? h.y : st.ly, h.z); ctx.globalAlpha = st.up; g.addColorStop(0, 'rgba(4,6,26,0.6)'); g.addColorStop(0.55, 'rgba(6,10,40,0.34)'); g.addColorStop(1, 'rgba(6,10,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore(); },
    // the body of it thins away to nothing below the ribs, so it is made on a canvas of its own first
    solidBack(ctx, I, h) {
      const st = I.st; if (!st.g) return; this.rocks(ctx, I, false); const zk = I.q < 0.6 ? 20 : 34, w = 16.6, ht = 18.8, x0 = st.gp[0] - w / 2, y0 = BY(st.gp[1], st.gp[2]) - 10.3, c = st.cv || (st.cv = document.createElement('canvas')), W = Math.round(w * zk), HH = Math.round(ht * zk); if (c.width !== W || c.height !== HH) { c.width = W; c.height = HH; st.cx = null; } const g = st.cx || (st.cx = c.getContext('2d'));
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, HH); g.setTransform(zk, 0, 0, zk, -x0 * zk, -y0 * zk); starry(g, st.g.B, { sun: st.sun, x: st.ox, y: st.oy, inner: I.q >= 0.5 });
      const y1 = BY(st.g.waist[1], st.g.waist[2]), q = g.createLinearGradient(0, y1 - 0.2, 0, y1 + 1.5); q.addColorStop(0, '#000'); q.addColorStop(0.45, 'rgba(0,0,0,0.7)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = q; g.fillRect(x0, y0, w, ht);
      st.cb = [x0, y0]; ctx.globalAlpha = st.up; ctx.drawImage(c, x0, y0, w, ht); ctx.globalAlpha = st.up; starry(ctx, st.g.H, { sun: st.sun, x: st.ox, y: st.oy, front: false, hy: h.y }); ctx.globalAlpha = 1; if (st.wp[1] < h.y) { moon(ctx, st, false); world(ctx, I, st); moon(ctx, st, true); }
    },
    solidFront(ctx, I, h) { const st = I.st; if (!st.g) return; if (st.wp[1] >= h.y) { moon(ctx, st, false); world(ctx, I, st); moon(ctx, st, true); } ctx.globalAlpha = st.up; starry(ctx, st.g.H, { sun: st.sun, x: st.ox, y: st.oy, front: true, hy: h.y }); ctx.globalAlpha = 1; this.rocks(ctx, I, true); },
    rocks(ctx, I, front) { const st = I.st, n = I.q < 0.5 ? 18 : 30, L = []; for (let i = 0; i < n; i++) { const o = ROCKS[i], a = o.a + st.t * o.w, p = belt(st, a, o.r * (0.6 + 0.4 * st.up), o.z); if (sn(a) > 0 === front) L.push([p, o]); } L.sort((a, b) => a[0][1] - b[0][1]); for (const [p, o] of L) { const s = o.s * st.up; ctx.save(); ctx.translate(p[0], BY(p[1], p[2])); ctx.rotate(0.35 * sn(st.t * o.tr + o.a)); ctx.drawImage(V.tex('gxrock', o.c, o.v), -s, -s, s * 2, s * 2); ctx.restore(); } },
    back() {}, front() {},
    vfx: () => [
      // the cloud it stands up out of
      { solid: 1, add: 0, zb: -9, local: 1, at: ON('waist'), shape: { k: 'fn', fn: () => [[A.rnd(-4.6, 4.6), A.rnd(1, 1.8), A.rnd(-1.6, 0.4)], null] }, rate: 15, prewarm: 3, life: [1.3, 2.4], speed: [0.3, 0.9], dir: 'down', tex: 'gxveil', size: [0.7, 1.5, 1.1, 0.2], sj: [0.7, 1.3], alpha: [0, 0.95, 0.9, 0], pick: ['#ffffff'], rot: [0, TAU], spin: [-0.3, 0.3] },
      { lo: 1, kind: 'glow', side: -1, at: ON('heart'), r: 10.4, color: '#3a5ad8', alpha: 0.34, pulse: [0.08, 1.4] },
      { lo: 1, kind: 'glow', side: -1, at: ON('waist'), r: 6, color: '#c89a78', alpha: 0.22 },
      // its edges shine, and the stars on it come and go
      { lo: 1, kind: 'draw', side: -1, draw: (ctx, I, h, pass) => { const st = I.st; if (pass === 'front' || !st.cv) return; const g = st.gw || (st.gw = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = 42; c.height = 46; return c; })), [a, b] = g.map((c) => c.getContext('2d')); // 1.7 dots a step, and a margin of 5 steps round it
        a.globalCompositeOperation = 'copy'; a.drawImage(st.cv, 8.5, 8.5, 25.5, 28.9); a.globalCompositeOperation = 'source-atop'; a.fillStyle = 'rgba(60,120,255,0.8)'; a.fillRect(0, 0, 42, 46);
        b.globalCompositeOperation = 'copy'; b.globalAlpha = 1; b.fillStyle = 'rgba(0,0,0,0)'; b.fillRect(0, 0, 42, 46); b.globalCompositeOperation = 'lighter'; b.globalAlpha = 0.07; for (let i = 0; i < 16; i++) { const q = i * 2.4, r = 0.9 + 0.32 * i; b.drawImage(g[0], cs(q) * r, sn(q) * r - 0.6); }
        K.add(ctx); ctx.globalAlpha = (0.95 + 0.1 * sn(st.t * 1.4)) * st.up; ctx.drawImage(g[1], st.cb[0] - 5, st.cb[1] - 5, 42 / 1.7, 46 / 1.7); ctx.globalAlpha = 1; K.norm(ctx); } },
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st; if (!st.g) return; K.add(ctx); if (pass !== 'front') return; const n = I.q < 0.6 ? 26 : 54, y1 = BY(st.g.waist[1], st.g.waist[2]) + 0.4; for (let i = 0; i < n; i++) { const L = i % 3 ? st.g.B : st.g.H, b = L[(hs(i * 3.7) * L.length) | 0]; if (!b.F.length) continue; const f = b.F[(hs(i * 5.1) * b.F.length) | 0], u = 0.08 + 0.84 * hs(i * 7.3), v = 0.08 + 0.84 * hs(i * 9.7), P = f.P, x = (P[0][0] * (1 - u) + P[1][0] * u) * (1 - v) + (P[3][0] * (1 - u) + P[2][0] * u) * v, y = (P[0][1] * (1 - u) + P[1][1] * u) * (1 - v) + (P[3][1] * (1 - u) + P[2][1] * u) * v; if (L === st.g.B && y > y1) continue; const k = Math.pow(0.5 + 0.5 * sn(st.t * (1.1 + 1.6 * hs(i * 2.1)) + i * 2.3), 3), z = (L === st.g.H ? 0.3 : 0.35 + 0.5 * Math.pow(hs(i * 4.9), 3)) * (0.5 + 0.5 * k); ctx.globalAlpha = (0.25 + 0.75 * k) * st.up; ctx.drawImage(V.tex('gxstar', YOU[i % 4], i % 3 ? 1 : 2), x - z, y - z, z * 2, z * 2); } ctx.globalAlpha = 1; K.norm(ctx); } },
      // its heart
      { on: 1, side: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st; if (pass !== 'front' || !st.g) return; const p = PJ(st.g.heart), w = 2.75 * st.up * (1 + 0.05 * sn(st.t * 1.8)); K.add(ctx); ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, 0.74); ctx.rotate(-st.t * 0.32); ctx.drawImage(V.tex('gxspiral', '#ffffff'), -w, -w, w * 2, w * 2); ctx.globalAlpha = 0.7; ctx.drawImage(V.tex('gxspiral', '#ffffff'), -w, -w, w * 2, w * 2); ctx.restore(); ctx.globalAlpha = 0.5; const s = 1.5 * (1 + 0.1 * sn(st.t * 1.8)); ctx.drawImage(V.tex('soft', '#ffcf8a'), p[0] - s, p[1] - s, s * 2, s * 2); ctx.globalAlpha = 1;
        // two stars where its eyes would be
        const e = st.g.head, bl = Math.pow(Math.abs(sn(st.t * 0.37 + 0.6)), 0.06), yw = 1.15 * sn(-0.24 * st.yw); for (const q of [-1, 1]) { const c = PJ([e[0] + q * 0.86 - yw, e[1], e[2] - 0.05]), z = 1.25 * st.up; for (const m of [1, 0.6]) ctx.drawImage(V.tex('gxstar', '#ffe6b8', 1), c[0] - z * m, c[1] - z * bl * m, z * 2 * m, z * 2 * bl * m); } K.norm(ctx); } },
      // its arms
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { if (I.st.g) arms(ctx, I.st, h, pass === 'solidFront', I.q); } },
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { if (!I.st.g || pass !== 'front') return; K.add(ctx); armstars(ctx, I.st, h, I.q); K.norm(ctx); } },
      // pieces of it drifting off upward, off its head and its shoulders
      { solid: 1, add: 0, zb: -9, shape: CREST, rate: 20, prewarm: 2, life: [1, 2], speed: [0.9, 2.2], dir: 'up', spread: 0.35, tex: 'gxveil', size: [0.9, 1.25, 0.9, 0.1], sj: [0.6, 1.4], alpha: [0, 0.95, 0.8, 0], pick: ['#ffffff'], rot: [0, TAU], spin: [-0.6, 0.6] },
      // it is always coming loose at the edges, one star at a time
      { shape: skin, rate: 30, prewarm: 2, life: [1.1, 2.4], speed: [0.3, 1.1], dir: 'up', spread: 0.5, tex: 'gxstar', size: [0.04, 0.3, 0.05], sj: [0.4, 1.7], alpha: [0, 1, 0.9, 0], twinkle: 3, pick: YOU },
      // dust and ice round its shoulders
      { local: 1, at: (I) => RC(I.st), shape: ring(6.9, 9.5, 0.14), rate: 74, prewarm: 4.5, life: [3, 5], spinAxis: RN, orbit: 0.24, tex: 'gxstar', size: [0.03, 0.13, 0.13, 0.03], sj: [0.4, 1.8], alpha: [0, 0.95, 0.95, 0], pick: ['#ffe2b8', '#cfe0ff', '#e8b890', '#ffffff'] },
      { lo: 1, local: 1, at: (I) => RC(I.st), shape: ring(7.1, 9.1, 0.05), rate: 16, prewarm: 4, life: [2.6, 4], spinAxis: RN, orbit: 0.24, tex: 'vapor', size: [0.7, 1.1, 0.8], alpha: [0, 0.3, 0], pick: ['#c89a70', '#7a90d8'], rot: [0, TAU] },
      // the sun
      { kind: 'trail', ribbon: 1, at: (I) => I.st.sun, time: 1.5, width: [1.1, 0.8, 0.35, 0], color: ['#ffd27a', '#ff8a2a', '#c83a1a'], alpha: [0.75, 0.45, 0] },
      { at: (I) => I.st.sun, shape: { k: 'sphere', r: 0.3 }, rate: 26, life: [0.5, 1.2], speed: [0.3, 1.3], tex: 'ember', size: [0.14, 0.18, 0.03], sj: [0.5, 1.6], alpha: [1, 0.9, 0], color: ['#fff0b0', '#ffa040', '#e04a1a'] },
      { kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st, p = st.sun; if (p[1] >= h.y !== (pass === 'front')) return; const c = PJ(p), k = st.up, f = Math.floor(st.t * 9); K.add(ctx); for (const [r, w, al] of [[2.3, 0.3, 0.8], [1.9, -0.45, 0.7]]) { ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(st.t * w); ctx.globalAlpha = al; const z = r * k; ctx.drawImage(V.tex('gxflare', '#ff9a34', (f + (w < 0 ? 5 : 0)) % 10), -z, -z, z * 2, z * 2); ctx.restore(); } ctx.globalAlpha = 1; const z = 1.9 * k; ctx.drawImage(V.tex('gxsun', '#ffffff'), c[0] - z, c[1] - z, z * 2, z * 2); K.norm(ctx); } },
      // the air round the world, and the traffic over it
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st, p = st.wp; if (p[1] >= h.y !== (pass === 'front')) return; K.add(ctx); air(ctx, p[0], BY(p[1], p[2]), PR * st.k, nrm(sub(st.sun, p)), 0.95 * st.up); ctx.globalAlpha = 1; craft(ctx, st); K.norm(ctx); } },
      // stars falling past, a long way off
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 9], shape: { k: 'fn', fn: () => [[A.rnd(-7, 11), A.rnd(-5, -2), A.rnd(3, 9)], null] }, rate: 1.3, life: [0.45, 0.8], speed: [14, 22], dir: [-0.8, 0.25, -0.55], tex: 'streak', stretch: 0.13, size: [0.03, 0.1, 0.02], alpha: [0, 1, 0], pick: ['#ffffff', '#cfe0ff'] },
      // out of its hands, up round you
      { shape: palms, rate: 20, prewarm: 2, life: [1.2, 2.3], speed: [0.5, 1.5], dir: 'up', spread: 0.3, tex: 'gxstar', size: [0.03, 0.24, 0.03], sj: [0.4, 1.6], alpha: [0, 1, 0], twinkle: 4, pick: YOU },
      // the whole night comes along behind you
      ...[[-4.6, 9.5], [-2, 12.5], [2, 12.5], [4.6, 9.5]].map(([x, z], i) => ({ side: -1, kind: 'trail', ribbon: 1, tex: 'gxvein', tile: 4, at: (I, h) => [(I.st.lx || h.x) + x, (I.st.ly || h.y) - 3.9, h.z + z + 0.3 * sn(I.st.t * 2 + i)], time: 0.9, width: [0.6, 1.6, 1.2], color: i % 2 ? ['#ffe2b8', '#c89a78'] : ['#cfe0ff', '#4a6ad8'], alpha: [0.8, 0.5, 0], when: (I) => I.st.mv })),
    ],
  };
})();
