'use strict';
/* Aurafall — surfaces: real shaded matter for the rarest auras.
   - noise maps wrapped round a ball, made once and kept;
   - orb: a small software-shaded sphere, near side or far side, whose surface turns and boils.
     Each frame only a few thousand pixels are looked up, then it is drawn scaled up;
   - tex: a picture painted pixel by pixel once (marble, corona, cloud) and reused as a sprite.
   Nothing here reads the game's canvas back. */
(function () {
  const A = window.A, K = A.FX.K, S = K.S, C = K.C, TAU = A.TAU;
  const F = (K.surf = {});
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const PM = new Uint8Array(1024);
  { const r = K.rng(77), p = []; for (let i = 0; i < 256; i++) p.push(i); for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 1024; i++) PM[i] = p[i & 255]; }
  const sm = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  // smooth value noise in space, 0..1
  F.noise = (x, y, z) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), u = sm(x - xi), v = sm(y - yi), w = sm(z - zi);
    const X = xi & 255, Y = yi & 255, Z = zi & 255;
    const h = (a, b, c) => PM[PM[PM[a & 255] + (b & 255)] + (c & 255)];
    const l = (a, b, t) => a + (b - a) * t;
    return l(l(l(h(X, Y, Z), h(X + 1, Y, Z), u), l(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v), l(l(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), l(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v), w) / 255;
  };
  const N3 = F.noise;
  F.fbm = (x, y, z, o = 4) => { let a = 0.5, s = 0, n = 0; for (let i = 0; i < o; i++) { s += a * N3(x, y, z); n += a; a *= 0.5; x = x * 2.03 + 11.7; y = y * 2.03 + 5.3; z = z * 2.03 + 3.1; } return s / n; };
  // bright threads where the noise crosses its middle
  F.ridge = (x, y, z, o = 4) => { let a = 0.5, s = 0, n = 0; for (let i = 0; i < o; i++) { const r = 1 - Math.abs(2 * N3(x, y, z) - 1); s += a * r * r; n += a; a *= 0.5; x = x * 2.1 + 7.7; y = y * 2.1 + 1.3; z = z * 2.1 + 9.1; } return s / n; };

  // ---- maps on the ball: 256 round, 128 pole to pole, taken from noise in space so there is no seam
  const MW = 256, MH = 128, MAPS = {};
  const KIND = {
    gran: (x, y, z) => { const w = F.fbm(x * 1.6 + 4, y * 1.6, z * 1.6, 2) * 1.6; return F.fbm(x * 4.2 + w, y * 4.2 + w, z * 4.2, 4) * 0.65 + F.ridge(x * 3 + w, y * 3, z * 3 - w, 2) * 0.35; },
    veins: (x, y, z) => { const w = F.fbm(x * 1.3, y * 1.3 + 9, z * 1.3, 3) * 2.2; return Math.pow(F.ridge(x * 2.1 + w, y * 2.1 - w, z * 2.1 + w * 0.5, 4), 1.4); },
    cloud: (x, y, z) => { const w = F.fbm(x * 1.2, y * 1.2, z * 1.2 + 3, 3) * 1.8; return F.fbm(x * 2 + w, y * 2 + w, z * 2 - w, 5); },
    bands: (x, y, z) => { const w = F.fbm(x * 2.5, y * 2.5, z * 5, 4) - 0.5; return 0.5 + 0.5 * Math.sin(z * 15 + w * 7) * (0.7 + 0.3 * N3(x * 6, y * 6, z * 22)); },
  };
  F.map = (kind) => {
    if (MAPS[kind]) return MAPS[kind];
    const f = KIND[kind], v = new Float32Array(MW * MH); let lo = 9, hi = -9;
    for (let j = 0; j < MH; j++) { const la = ((j + 0.5) / MH - 0.5) * Math.PI, c = Math.cos(la), z = Math.sin(la); for (let i = 0; i < MW; i++) { const lo2 = (i / MW) * TAU, q = f(Math.cos(lo2) * c + 20, Math.sin(lo2) * c + 20, z + 20); v[j * MW + i] = q; if (q < lo) lo = q; if (q > hi) hi = q; } }
    const m = new Uint8Array(MW * MH); for (let i = 0; i < m.length; i++) m[i] = ((v[i] - lo) / (hi - lo)) * 255;
    return (MAPS[kind] = m);
  };

  // the same map smoothed, for surfaces that look it up once per facet (n: how far to smooth)
  F.soft = (kind, n) => {
    const key = kind + '~' + n; if (MAPS[key]) return MAPS[key];
    const m = F.map(kind), t = new Float32Array(MW * MH), o = new Uint8Array(MW * MH), w = 2 * n + 1; let lo = 255, hi = 0;
    for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { let s = 0; for (let k = -n; k <= n; k++) s += m[j * MW + ((i + k) & 255)]; t[j * MW + i] = s / w; }
    const v = new Float32Array(MW * MH);
    for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { let s = 0; for (let k = -n; k <= n; k++) s += t[Math.max(0, Math.min(MH - 1, j + k)) * MW + i]; s /= w; v[j * MW + i] = s; if (s < lo) lo = s; if (s > hi) hi = s; }
    for (let i = 0; i < o.length; i++) o[i] = ((v[i] - lo) / (hi - lo)) * 255;
    return (MAPS[key] = o);
  };

  // ---- the ball seen from the game's camera: for each pixel, where on the map it looks, on the near
  // side and the far side, about two different axes (so two maps can turn against each other)
  const TABS = {};
  function table(N) {
    if (TABS[N]) return TABS[N];
    const px = [], nz = [], e = [], bases = [[], [], [], []], c2 = Math.cos(0.7), s2 = Math.sin(0.7);
    const at = (x, y, z) => { const lon = Math.floor(((Math.atan2(y, x) / TAU + 1) % 1) * MW) & 255, lat = Math.min(MH - 1, Math.max(0, Math.floor((Math.asin(Math.max(-1, Math.min(1, z))) / Math.PI + 0.5) * MH))); return lat * MW + lon; };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const sx = ((i + 0.5) / N) * 2 - 1, sy = ((j + 0.5) / N) * 2 - 1, r2 = sx * sx + sy * sy;
      if (r2 >= 1) continue;
      const d = Math.sqrt(1 - r2);
      px.push(j * N + i); nz.push(Math.min(255, d * 255)); e.push(Math.min(255, (1 - Math.sqrt(r2)) * N * 0.5 * 255));
      for (const far of [0, 1]) {
        const q = far ? -d : d, x = sx, y = sy * S + q * C, z = -sy * C + q * S;
        bases[far * 2].push(at(x, y, z)); bases[far * 2 + 1].push(at(x * c2 - z * s2, y, x * s2 + z * c2));
      }
    }
    return (TABS[N] = { N, px: Uint32Array.from(px), nz: Uint8Array.from(nz), e: Uint8Array.from(e), b: bases.map((q) => Uint16Array.from(q)) });
  }
  // colours by brightness: [[0, '#...'], ... [1, '#...']] → 256 packed colours
  F.ramp = (st) => {
    const out = new Uint32Array(256), P = st.map(([k, c]) => [k, A.hex(c)]);
    for (let i = 0; i < 256; i++) { const u = i / 255; let k = 0; while (k < P.length - 2 && u > P[k + 1][0]) k++; const a = P[k], b = P[k + 1], t = cl((u - a[0]) / (b[0] - a[0] || 1)), m = (j) => Math.round(a[1][j] + (b[1][j] - a[1][j]) * t); out[i] = (m(2) << 16) | (m(1) << 8) | m(0); }
    return out;
  };
  F.mixRamp = (a, b, t) => { const o = new Uint32Array(256); for (let i = 0; i < 256; i++) { let v = 0; for (const s of [0, 8, 16]) { const x = (a[i] >> s) & 255, y = (b[i] >> s) & 255; v |= Math.round(x + (y - x) * t) << s; } o[i] = v; } return o; };
  F.curve = (f) => { const o = new Uint8Array(256); for (let i = 0; i < 256; i++) o[i] = Math.max(0, Math.min(255, f(i / 255) * 255)); return o; };
  F.orb = (N) => { const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d', { willReadFrequently: true }), img = g.createImageData(N, N); return { N, cv, g, img, b: new Uint32Array(img.data.buffer), T: table(N) }; };
  // paint one side of the ball. q: a, b maps; ra, rb how far each has turned (radians); far 1 for the
  // inside of the far wall; ramp colours by value; av opacity by value; az opacity by how squarely
  // the surface faces you (0 at the rim); lz brightness the same way; up added brightness the same way
  // (t, if given, is the clock: the surface is redone at most about 30 times a second)
  F.paint = (o, q) => {
    if (q.t !== undefined) { if (o.last === q.ramp && q.t >= o.t0 && q.t - o.t0 < 0.028) return; o.t0 = q.t; o.last = q.ramp; }
    const T = o.T, n = T.px.length, b = o.b, A1 = q.a, B1 = q.b, ba = T.b[q.far ? 2 : 0], bb = T.b[q.far ? 3 : 1];
    const fa = ((((q.ra || 0) / TAU) % 1) + 1) % 1 * 256, fb = ((((q.rb || 0) / TAU) % 1) + 1) % 1 * 256, ia = fa | 0, ib = fb | 0, wa = ((fa - ia) * 256) | 0, wb = ((fb - ib) * 256) | 0;
    const R = q.ramp, AV = q.av, AZ = q.az, LZ = q.lz, UP = q.up, px = T.px, nz = T.nz, ed = T.e;
    for (let i = 0; i < n; i++) {
      const p = ba[i], r = bb[i], z = nz[i], pl = p & 65280, rl = r & 65280;
      const v1 = A1[pl | ((p + ia) & 255)] * (256 - wa) + A1[pl | ((p + ia + 1) & 255)] * wa, v2 = B1[rl | ((r + ib) & 255)] * (256 - wb) + B1[rl | ((r + ib + 1) & 255)] * wb;
      let v = (v1 + v2) >> 9;
      if (LZ) v = (v * LZ[z]) >> 8;
      if (UP) { v += UP[z]; if (v > 255) v = 255; }
      let al = AV ? AV[v] : 255;
      if (AZ) al = (al * AZ[z]) >> 8;
      al = (al * ed[i]) >> 8;
      b[px[i]] = (al << 24) | R[v];
    }
    o.g.putImageData(o.img, 0, 0);
  };
  F.put = (ctx, o, x, y, r, a = 1) => { if (a <= 0.004) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(o.cv, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; };

  // ---- a picture painted once: f(u, v) → [r, g, b, a] (0..255, a 0..1)
  const TEX = {};
  A.onWipe(() => { for (const k in TEX) delete TEX[k]; });
  F.tex = (key, w, h, f) => {
    if (TEX[key]) return TEX[key];
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) { const c = f((i + 0.5) / w, (j + 0.5) / h); if (!c) continue; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = c[3] * 255; }
    g.putImageData(im, 0, 0);
    return (TEX[key] = cv);
  };
  // the shadowed side of a ball: laid over it, dark away from the direction `dir` its light comes from
  F.shade = (ctx, x, y, r, dir, k = 1) => {
    const n = F.tex('nightside', 64, 64, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, q = Math.hypot(x, y); if (q > 1) return null; const z = Math.sqrt(1 - q * q), l = -x * 0.86 + z * 0.5; return [6, 3, 26, cl(0.62 - l * 0.95) * 0.94 * cl((1 - q) * 32)]; });
    ctx.save(); ctx.translate(x, y); ctx.rotate(dir + Math.PI); ctx.globalAlpha = k; ctx.drawImage(n, -r * 1.02, -r * 1.02, r * 2.04, r * 2.04); ctx.restore();
  };
  // draw in a plane in the world: centre c, spanned by the unit vectors u and v
  F.plane = (ctx, c, u, v) => ctx.transform(u[0], K.BY(u[1], u[2]), v[0], K.BY(v[1], v[2]), c[0], K.BY(c[1], c[2]));
  // two directions that span a plane which looks `sq` as tall as it is wide from the camera, leaning
  // up at the front, rolled by `roll`
  F.tilt = (sq, roll = 0, dn = 0) => { const f = (dn ? -1 : 1) * Math.acos(sq) - Math.atan2(C, S), v = [0, Math.cos(f), Math.sin(f)], c = Math.cos(roll), n = Math.sin(roll); void n; const u = [1, 0, 0]; return [[u[0] * c + v[0] * n, u[1] * c + v[1] * n, u[2] * c + v[2] * n], [v[0] * c - u[0] * n, v[1] * c - u[1] * n, v[2] * c - u[2] * n]]; };
  // a line worked in metal: dark edge, body, lit face, a thin bright line
  F.GOLD = ['#3a1f08', '#b8781f', '#f2c560', '#fff6d8'];
  F.metal = (g, path, w, pal = F.GOLD) => { g.lineJoin = 'round'; for (const [k, c] of [[1.5, pal[0]], [1, pal[1]], [0.62, pal[2]], [0.17, pal[3]]]) { g.lineWidth = w * k; g.strokeStyle = c; g.beginPath(); path(g); g.stroke(); } };
  // fire: a tongue of flame, worked out from noise that climbs, in 20 frames that loop
  const FIRE = 20, FR = { hot: [[0, '#5a0c02'], [0.25, '#c22c06'], [0.5, '#ff7a14'], [0.75, '#ffc445'], [1, '#fff2c0']] };
  F.fire = (i, pal = 'hot') => F.tex('fire' + pal + i, 64, 104, (u, v0) => {
    const v = 1 - v0, x = u * 2 - 1, ph = i / FIRE, n = (yy) => F.fbm(x * 1.7 + 5, yy, 3.5, 3), y = v * 2.6 - ph * 3, a = n(y) * (1 - ph) + n(y + 3) * ph, m = F.noise(x * 0.4 + 2, y + (ph > 0.5 ? 3 : 0), 8), sw = (a - 0.5) * 1.5 * v;
    void m; const w = 0.2 + 0.66 * Math.pow(1 - v, 0.55) * Math.min(1, 0.45 + v * 4), d = Math.abs(x + sw) / w, q = (1 - d * d) * (1.12 - v * 0.95) + (a - 0.5) * 2.1 * (0.25 + v) - 0.05; if (q <= 0.02) return null;
    const c = F.at(F.fireRamp[pal] || (F.fireRamp[pal] = F.ramp(FR[pal])), Math.round(cl(q * 1.15) * 255)); return [c[0], c[1], c[2], cl(q * 4.5) * cl(v * 4.2) * cl(v * 4.2)];
  });
  F.fireRamp = {};
  // one flame standing at x, y (its foot), w wide and h tall; seed keeps neighbours out of step
  F.flame = (ctx, x, y, w, h, t, seed = 0, rot = 0) => { const i = Math.floor(t * 16 + seed * 37) % FIRE, im = F.fire((i + FIRE) % FIRE); ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale((seed * 10) % 1 < 0.5 ? -1 : 1, 1); ctx.drawImage(im, -w / 2, -h * 0.94, w, h); ctx.restore(); };
  F.canvas = (key, w, h, draw) => { if (TEX[key]) return TEX[key]; const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); return (TEX[key] = cv); };
  const unpack = (r, v) => { const c = r[Math.max(0, Math.min(255, v | 0))]; return [c & 255, (c >> 8) & 255, (c >> 16) & 255]; };
  F.at = unpack;
  // a star's corona: threads of light streaming off a ball of radius `r0` (share of the half width)
  F.corona = (key, r0, ramp, seed = 0) => F.tex('cor' + key, 256, 256, (u, v) => {
    const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y);
    if (r >= 1 || r < r0 * 0.7) return null;
    const cx = x / r, cy = y / r, k = (r - r0) / (1 - r0), kk = Math.max(0, k);
    const big = F.fbm(cx * 1.7 + 30 + seed, cy * 1.7 + 30, 3, 3), thr = F.ridge(cx * 7 + 30 + kk * 0.5, cy * 7 + 30, kk * 0.9 + seed, 3), len = 0.12 + 1.05 * Math.pow(big, 2.2);
    let b = Math.exp(-kk / len * 1.6) * (0.3 + 0.95 * Math.pow(thr, 1.5)) * Math.pow(1 - r, 0.35);
    if (k < 0) b *= cl(1 + k * 6);
    const c = unpack(ramp, b * 300);
    return [c[0], c[1], c[2], cl(b * 1.15)];
  });
})();
