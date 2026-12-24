'use strict';
/* Aurafall — the Christmas mutations: THE LAST LIGHT: SILENT NIGHT and FIREFLY: FAIRY LIGHTS. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C, V = A.FX.V, F = K.surf;
  const sn = Math.sin, cs = Math.cos, hs = A.hash, PI = Math.PI;
  const { add, sub, nrm, lerp3, PJ, limb, paint, shade, curve, face, cl, ramp, wire, dkn, aim, CAMV, turn, rad, box, B, sig, solids, shine, halo, floor } = A.FX.SOLID;
  const GOLD = [255, 206, 110], CREAM = [255, 246, 220];

  // =====================================================================
  // THE LAST LIGHT: SILENT NIGHT — every star went out except one, and that one has come down to sit
  // on top of a tree. The six wings are its boughs now, tier on tier of them, opened round you like a
  // coat; the five suns are glass, and trail gold tinsel; and every few seconds the star rings, the
  // boughs lift, and the snow comes off all of them at once.
  // =====================================================================
  {
    // ---- a bough of fir, seen from above: a stem, its twigs, needles on all of it, and snow lying on that
    const BW = 380, BH = 210;
    const BOUGH = (v) => F.canvas('xmbough' + v, BW, BH, (g) => {
      const r = K.rng(31 + v * 17), m = BH / 2, L = BW - 20, TW = [], bend = (r() - 0.5) * 16, stem = (s) => [4 + L * s, m + bend * sn(s * 3)];
      TW.push([stem(0), stem(0.5), stem(1), 1]);
      for (let i = 0; i < 24; i++) { const s = 0.05 + 0.9 * (i / 23), q = i & 1 ? 1 : -1, l = (12 + 100 * Math.pow(1 - s, 0.72) * (0.8 + 0.4 * r())) * (s < 0.12 ? 0.7 : 1), a = q * (0.62 + 0.36 * r()) * (1 - 0.25 * s), p = stem(s), e = [p[0] + cs(a) * l, p[1] + sn(a) * l * 0.94]; TW.push([p, [(p[0] + e[0]) / 2 + 4, (p[1] + e[1]) / 2 + q * 5], e, 0]); }
      const at = (T, u) => { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; return [T[0][0] * a + T[1][0] * b + T[2][0] * c, T[0][1] * a + T[1][1] * b + T[2][1] * c]; };
      g.lineCap = 'round';
      // three coats of needles: the dark underneath, the green, and the ends that catch the light
      for (const [dy, w, len, step, col] of [[5, 3.4, 15, 3.6, ['#04211d', '#062a22', '#0a352a']], [1, 2.2, 13, 2.6, ['#125a40', '#1a6e4c', '#0e4c3a', '#237f55']], [-1, 1.5, 11, 4.6, ['#48b07a', '#7fd69a', '#3a9d6c']]]) for (const T of TW) {
        const n = Math.max(3, Math.round(Math.hypot(T[2][0] - T[0][0], T[2][1] - T[0][1]) / step)); g.lineWidth = w;
        for (let i = 0; i <= n; i++) { const u = i / n, p = at(T, u), q = at(T, Math.min(1, u + 0.03)), a = Math.atan2(q[1] - p[1], q[0] - p[0]) || 0; for (const k of [-1, 1]) { const b = a + k * (0.62 + 0.5 * r()), l = len * (0.65 + 0.5 * r()) * (T[3] && u > 0.9 ? 0.8 : 1); g.strokeStyle = col[(r() * col.length) | 0]; g.beginPath(); g.moveTo(p[0], p[1] + dy); g.lineTo(p[0] + cs(b) * l, p[1] + dy + sn(b) * l); g.stroke(); } }
      }
      // snow, in lumps along the tops, blue underneath
      const lump = (x, y, q) => { g.fillStyle = 'rgba(112,152,214,0.95)'; g.beginPath(); g.ellipse(x, y + q * 0.34, q * 1.25, q * 0.78, 0, 0, TAU); g.fill(); const lg = g.createRadialGradient(x - q * 0.3, y - q * 0.4, 0, x, y, q * 1.25); lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.6, '#eaf4ff'); lg.addColorStop(1, '#bcd6f6'); g.fillStyle = lg; g.beginPath(); g.ellipse(x, y, q * 1.2, q * 0.72, 0, 0, TAU); g.fill(); };
      for (const T of TW) { const n = T[3] ? 13 : 3; for (let i = 0; i < n; i++) { if (r() < (T[3] ? 0.12 : 0.34)) continue; const p = at(T, T[3] ? 0.1 + 0.86 * (i / n) : 0.35 + 0.5 * (i / n) + 0.1 * r()); lump(p[0] + (r() - 0.5) * 5, p[1] - 3 + (r() - 0.5) * 4, (T[3] ? 8 : 5) * (0.7 + 0.6 * r())); } }
    });
    // ---- glass: a ball with the room it hangs in still in it
    const BALL = (n) => F.canvas('xmball' + n, 128, 150, (g) => {
      const [lo, mid, hi] = [['#4a0410', '#d8182c', '#ff8a7a'], ['#6a3a04', '#f0a828', '#fff0b0'], ['#08204e', '#2c6ad8', '#b0dcff'], ['#24405e', '#a8cfec', '#ffffff']][n], x = 64, y = 86, R = 58;
      let q = g.createRadialGradient(x - 16, y - 20, 4, x, y, R); q.addColorStop(0, hi); q.addColorStop(0.32, mid); q.addColorStop(0.86, lo); q.addColorStop(0.95, mid); q.addColorStop(1, lo); g.fillStyle = q; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
      g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip();
      // the light off the snow below, and one band of frost painted round it
      q = g.createRadialGradient(x + 14, y + 64, 6, x + 10, y + 52, 46); q.addColorStop(0, 'rgba(214,236,255,0.75)'); q.addColorStop(1, 'rgba(214,236,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 150);
      g.lineCap = 'round'; g.strokeStyle = 'rgba(255,252,240,0.85)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y - 8, R, 17, 0, 0.1, PI - 0.1); g.stroke(); g.beginPath(); g.ellipse(x, y + 14, R, 17, 0, 0.1, PI - 0.1); g.stroke();
      for (let i = 0; i < 7; i++) { const a = 0.35 + (i / 6) * (PI - 0.7), px = x + cs(a) * R * 0.98, py = y + 3 + sn(a) * 17; g.lineWidth = 2.4; for (let j = 0; j < 3; j++) { const b = (j / 3) * PI + 0.5; g.beginPath(); g.moveTo(px - cs(b) * 6, py - sn(b) * 7); g.lineTo(px + cs(b) * 6, py + sn(b) * 7); g.stroke(); } }
      g.restore();
      g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(x - 24, y - 28, 12, 7, -0.75, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(x - 38, y - 8, 3.4, 0, TAU); g.fill();
      const c = g.createLinearGradient(50, 0, 78, 0); c.addColorStop(0, '#8a5a10'); c.addColorStop(0.35, '#fff2b8'); c.addColorStop(1, '#a86a14'); g.fillStyle = c; g.fillRect(52, 16, 24, 15); g.strokeStyle = '#f0c050'; g.lineWidth = 4; g.beginPath(); g.arc(64, 11, 7, 0, TAU); g.stroke();
    });
    // ---- the light: a long cross with four short arms between, and fine rays standing off it
    const GLARE = () => F.tex('xmglare', 256, 256, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return null; const cx = x / (r || 1), cy = y / (r || 1), a = Math.atan2(y, x), long = Math.pow(Math.abs(cs(a * 2)), 26), sh = Math.pow(Math.abs(sn(a * 2)), 34) * 0.55, fine = Math.pow(F.ridge(cx * 4.2 + 3, cy * 4.2 + 7, 2, 3), 4) * 0.85, k = (long * Math.pow(1 - r, 0.9) + sh * Math.pow(Math.max(0, 1 - r * 1.55), 1.1) + fine * Math.pow(1 - r, 1.7)) * cl(r * 3.4 - 0.24); return [255, 226 - 56 * r, 150 - 80 * r, cl(k * 1.15)]; });
    V.def('xmglint', (g, c, v, N) => { const m = N / 2; rad(g, m, m, m * 0.62, [[0, '#fffdf2'], [0.18, V.rgba(V.hot(c, 0.6), 0.95)], [0.42, V.rgba(c, 0.4)], [1, V.rgba(c, 0)]]); g.strokeStyle = V.rgba(V.hot(c, 0.75), 0.8); g.lineCap = 'round'; g.lineWidth = N * 0.022; g.beginPath(); g.moveTo(m, N * 0.03); g.lineTo(m, N * 0.97); g.moveTo(N * 0.14, m); g.lineTo(N * 0.86, m); g.stroke(); }, { size: 64 });
    // a flake: six arms with a pair of barbs each; and a plain soft one
    V.def('xmflake', (g, c, v, N) => { g.translate(N / 2, N / 2); g.lineCap = 'round'; g.strokeStyle = V.rgba(V.hot(c, 0.5), 1); const R1 = N * 0.44; g.lineWidth = N * 0.05; for (let i = 0; i < 6; i++) { g.save(); g.rotate((i / 6) * TAU); g.beginPath(); g.moveTo(0, 0); g.lineTo(R1, 0); for (const q of v ? [0.45, 0.7] : [0.6]) for (const s of [-1, 1]) { g.moveTo(R1 * q, 0); g.lineTo(R1 * (q + 0.2), s * R1 * 0.24); } g.stroke(); g.restore(); } }, { vars: 2, size: 44 });
    V.def('xmsnow', (g, c, v, N) => rad(g, N / 2, N / 2, N / 2, [[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(244,250,255,0.95)'], [0.72, V.rgba(c, 0.5)], [1, V.rgba(c, 0)]]), { size: 32 });
    V.flip('xmpowder', 7, 96, (u, v, t, o) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r > 1) return; const n = F.fbm(x * 2.1 + 4, y * 2.1 + t * 0.8, 3 + t * 1.6, 4), g = F.noise(u * 46, v * 46, t * 9); o[0] = 0.62 + (n - 0.5) * 1.3 - y * 0.2; o[1] = cl((0.98 - r + (n - 0.5) * 1.6 - t * 0.9) * 2) * (0.35 + 0.65 * cl((g - 0.35) * 3)); });
    // tinsel: a gold thread with a thousand short bright ends on it
    V.band('xmtinsel', 3, (g, w, N, c, i) => { const r = K.rng(60 + i * 7), q = g.createLinearGradient(0, -N / 2, 0, N / 2); for (const [p, a] of [[0, 0], [0.3, 0.35], [0.5, 0.7], [0.7, 0.35], [1, 0]]) q.addColorStop(p, V.rgba(c, a)); g.fillStyle = q; g.fillRect(-w / 2, -N / 2, w, N); for (let k = 0; k < 30; k++) { const x = (r() - 0.5) * w, l = N * (0.16 + 0.28 * r()), a = (r() < 0.5 ? 1 : -1) * (0.9 + 0.7 * r()); g.strokeStyle = r() < 0.4 ? 'rgba(255,253,236,0.95)' : V.rgba(V.hot(c, 0.35 * r()), 0.85); g.lineWidth = N * 0.022; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + cs(a) * l * 0.6, sn(a) * l); g.stroke(); } g.strokeStyle = '#fffbe6'; g.lineWidth = N * 0.05; g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.stroke(); }, { size: 160 });
    // starlight coming down: threads of it, with motes in them
    V.flip('xmshaft', 1, 128, (u, v, t, o) => { const y = Math.abs(v * 2 - 1), a = u * TAU, th = cl((F.fbm(v * 15, 2.2, 5, 2) - 0.4) * 3.4), m = Math.pow(cl((F.fbm(cs(a) * 2.6 + 4, sn(a) * 2.6 + 4, v * 26, 2) - 0.6) * 6), 1.5); o[0] = 0.45 + 0.4 * th + 0.4 * m; o[1] = (0.3 + 0.55 * th * (0.6 + 0.4 * sn(a * 2 + v * 20)) + 0.8 * m) * Math.pow(1 - y, 0.8); }, (c, l) => A.mix(c, [255, 255, 250], cl((l - 0.4) * 1.3)), 1);
    // wind with snow in it, going round
    V.lay('xmgale', (g, s, k, c, i) => { const r = K.rng(i * 13 + 5); g.strokeStyle = V.rgba(c, 0.5 * k); g.lineWidth = s * 0.16; g.beginPath(); g.moveTo(-s * 1.6, s * 0.2); g.quadraticCurveTo(0, -s * 0.35, s * 1.6, s * 0.1); g.stroke(); for (let j = 0; j < 7; j++) { g.fillStyle = V.rgba(V.hot(c, 0.7), k * (0.5 + 0.5 * r())); g.beginPath(); g.arc((r() - 0.5) * s * 3.2, (r() - 0.5) * s * 1.9, s * (0.06 + 0.12 * r()), 0, TAU); g.fill(); } }, { arms: 3, n: 12, turn: 1.7, r0: 0.62, r1: 0.9, s0: 0.07, s1: 0.11, sj: 0.4, fade: 'both', vars: 2, size: 288 });

    // ---- the tree: where each tier starts, how long its boughs are, and how many
    const TIER = [[3.1, 11, 17], [5.9, 9.2, 15], [8.7, 7.4, 13], [11.4, 5.7, 11], [13.9, 4.1, 9], [16.2, 2.6, 7]], TOP = 19.6;
    const W5 = { r: [10.4, 8.8, 11.2, 8, 9.8], tl: [0.18, 0.62, -0.36, 0.95, -0.7], yw: [0.2, 1.4, -0.7, 2.3, 0.9], w: [0.95, -1.1, 0.85, 1.25, -1] }, BIG = [0, 1, 2, 0, 1];
    const STAR = (I) => I.st.E, FACE = () => V.plane([0, C, S]);
    function plant(I, h) {
      const st = I.st, t = st.t, A0 = st.ax, G = [], low = st.low, head = BY(h.y, h.z + 5.6 + (st.dz || 1.4)) - 0.7;
      TIER.forEach(([z0, len, n0], j) => {
        const n = low ? Math.round(n0 * 0.72) : n0, un = st.unfold ? st.unfold(j) : st.up, z = A0[2] + z0, root = [A0[0], A0[1], z + 0.7], row = [], bt = st.beat * Math.max(0, sn(PI * cl((1 - st.beat) * 1.7 - j * 0.09)));
        for (let i = 0; i < n; i++) {
          const a = -PI / 2 + (i / n) * TAU + j * 0.4 + 0.07 * sn(i * 5.3 + j) + 0.02 * sn(t * 0.7 + j), sa = sn(a), ca = cs(a), q = hs(i * 3.7 + j * 9.1); if (un < 0.03) continue;
          // the tree stands open at the front, so that you are in it and never behind it
          if (j < 2 && sa > [0.42, 0.5][j]) continue;
          let l = len * (0.9 + 0.2 * q) * un; const dr = 0.4 + 0.05 * sn(t * 1.15 + i * 1.7 + j) + 0.1 * q - 0.34 * bt + (1 - un) * 0.9, lag = st.lean, dir = [ca - lag[0] * 0.24, sa - lag[1] * 0.24, -dr], tip = () => add(root, dir, l);
          if (sa > 0) { const p = PJ(tip()), ry = BY(root[1], root[2]); if (Math.abs(p[0] - h.x) < 3.4 + 1.2 * j * 0.2 && p[1] > head) l *= Math.max(0, (head - ry) / (p[1] - ry)); if (l < len * 0.2) continue; }
          const T = tip(); T[2] += 0.12 * l; row.push({ a, l, i, j, q, root, dir, T, w: 0.6 + 0.05 * q, sa, k: (i * 7 + j * 3) % 4 });
        }
        row.sort((x, y) => x.a - y.a); G.push(row);
      });
      st.G = G;
      // the outline of it all, to stop the light behind
      const P = new Path2D(); for (const row of G) { if (row.length < 2) continue; const o = PJ(row[0].root); P.moveTo(o[0], o[1]); row.forEach((b, i) => { const p = PJ(lerp3(b.root, b.T, 0.93)), c = row[(i + 1) % row.length], d = c.a - b.a, m = PJ(lerp3(lerp3(b.root, b.T, 0.72), lerp3(c.root, c.T, 0.72), 0.5)); P.lineTo(p[0], p[1]); if (d > 0 && d < 1.3) P.lineTo(m[0], m[1]); else P.lineTo(o[0], o[1]); }); P.closePath(); } st.cut = P;
    }
    // one bough: the root half lies flatter, the end half hangs
    function bough(ctx, b, im, al) {
      const m = lerp3(b.root, add(b.root, b.dir, b.l), 0.5); m[2] += 0.1 * b.l; const w = b.w * b.l * (b.j > 3 ? 1.1 : 0.86), tx = -sn(b.a) * w * 0.5, ty = cs(b.a) * w * 0.5 * S; ctx.globalAlpha = al;
      const half = (p, q, s0) => { const x = q[0] - p[0], y = BY(q[1] - p[1], q[2] - p[2]); ctx.save(); ctx.transform(x * 1.02, y * 1.02, tx * 2, ty * 2, p[0], BY(p[1], p[2])); ctx.drawImage(im, s0 * im.width, 0, im.width / 2, im.height, 0, -0.5, 1, 1); ctx.restore(); };
      half(b.root, m, 0); half(m, b.T, 0.5);
    }
    // tips next to each other in a tier, for what hangs between them
    const swags = (row, fn) => { for (let i = 0; i < row.length; i++) { const a = row[i], b = row[(i + 1) % row.length]; let d = b.a - a.a; if (i === row.length - 1) d += TAU; if (row.length < 3 || d > 1.15) continue; const m = lerp3(lerp3(a.root, a.T, 0.9), lerp3(b.root, b.T, 0.9), 0.5); m[2] -= 0.09 * a.l + 0.25; fn(PJ(lerp3(a.root, a.T, 0.9)), PJ(m), PJ(lerp3(b.root, b.T, 0.9)), a, i); } };
    function tree(ctx, I, h, al = 1, glowing) {
      const st = I.st, M = ctx.getTransform(), px = Math.hypot(M.a, M.b) * 1.3;
      // the trunk, what there is of it to see
      const a = PJ(add(st.ax, [0, 0, 0.6])), b = PJ(add(st.ax, [0, 0, 6])); ctx.globalAlpha = al * st.up; ctx.lineCap = 'round'; for (const [w, c] of [[1.5, '#1c100c'], [1.1, '#3a2218'], [0.4, '#6a4630']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      st.G.forEach((row, j) => {
        if (!row.length) return; const im = [0, 1, 2, 3].map((v) => V.fit(BOUGH(v), row[0].l * px, row[0].l * 0.6 * px)), o = PJ(row[0].root), r = TIER[j][1] * 0.62 * st.up;
        // its shadow on the tier below
        if (j && !glowing) { ctx.save(); ctx.translate(o[0], o[1] + 1.3); ctx.scale(1, 0.72); const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.25); g.addColorStop(0, 'rgba(2,14,22,0.75)'); g.addColorStop(1, 'rgba(2,14,22,0)'); ctx.fillStyle = g; ctx.globalAlpha = al; ctx.beginPath(); ctx.arc(0, 0, r * 1.25, 0, TAU); ctx.fill(); ctx.restore(); }
        for (const b of row.slice().sort((x, y) => x.sa - y.sa)) bough(ctx, b, im[b.k], al);
        if (glowing) return;
        // gold beads on a thread, from tip to tip
        ctx.globalAlpha = al * st.up; ctx.lineCap = 'round'; ctx.beginPath(); swags(row, (p, m, q) => { ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(m[0], m[1], q[0], q[1]); });
        ctx.strokeStyle = '#6a3c08'; ctx.lineWidth = 0.1; ctx.stroke(); if (!st.low) ctx.setLineDash([0, 0.3]); ctx.lineWidth = 0.25; ctx.strokeStyle = '#b8720e'; ctx.stroke(); ctx.lineWidth = 0.15; ctx.strokeStyle = '#ffe49a'; ctx.stroke(); ctx.setLineDash([]);
        // glass on every other bough
        for (const b of row) if ((b.i + j) % 3 === 0 && b.l > 1.6) { const p = PJ(lerp3(b.root, b.T, 0.8)), s = (0.62 - 0.045 * j) * st.up, sw = 0.16 * sn(st.t * 1.6 + b.i * 2 + j) + 0.4 * st.beat * sn(st.t * 9 + b.i); ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(sw); ctx.globalAlpha = al * st.up; ctx.drawImage(BALL([0, 1, 0, 2][(b.i * 5 + j) % 4]), -s, -s * 0.1, s * 2, s * 2.34); ctx.restore(); }
      });
      ctx.globalAlpha = 1;
    }
    // ---- the star itself: eight points, the lowest of them the longest, every facet its own shade
    const PTS = Array.from({ length: 16 }, (_, i) => { const a = -PI / 2 + (i / 16) * TAU, r = i % 2 ? 0.52 : i % 4 ? 1.15 : i === 8 ? 2.35 : i === 0 ? 2.2 : 1.75; return [cs(a) * r, sn(a) * r]; });
    function star(ctx, I) {
      const st = I.st, E = PJ(st.E), k = 1.5 * st.sk * (1 + 0.05 * st.beat), tw = 0.32 * sn(st.t * 0.6), pt = (x, y, z) => [E[0] + (x * cs(tw) + z * sn(tw)) * k, E[1] + y * k + 0.05 * x * sn(tw) * k];
      const c = pt(0, 0, 0.75); ctx.lineJoin = 'round';
      for (let i = 0; i < 16; i++) { const p = PTS[i], q = PTS[(i + 1) % 16], a = pt(p[0], p[1], 0), b = pt(q[0], q[1], 0), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, l = cl(0.5 + 0.42 * (-mx * 0.5 - my * 0.6) / (Math.hypot(mx, my) || 1) + (i % 2 ? -0.2 : 0.22) + 0.25 * sn(tw) * Math.sign(mx)); const col = l < 0.5 ? A.mix([214, 126, 26], [255, 214, 112], l * 2) : A.mix([255, 214, 112], [255, 255, 246], (l - 0.5) * 2); ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.closePath(); ctx.fillStyle = ctx.strokeStyle = A.rgb(col); ctx.lineWidth = 0.03; ctx.fill(); ctx.stroke(); }
    }
    const tips = (k0, k1) => (I, h) => { const G = I.st.G, O = [h.x, h.y, h.z]; if (!G) return [[0, 0, -99], null]; const row = G[Math.min(5, Math.floor(Math.pow(Math.random(), 1.3) * 6))]; if (!row.length) return [[0, 0, -99], null]; const b = row[(Math.random() * row.length) | 0], p = lerp3(b.root, b.T, A.rnd(k0, k1)); return [sub(p, O), nrm([cs(b.a), sn(b.a), 0.35])]; };
    // the lights in it: one at every tip and one in the low of every swag; they go round it from the bottom up
    function lamps(ctx, I) {
      const st = I.st, t = st.t, im = V.tex('xmglint', '#ffb83c'), im2 = V.tex('xmglint', '#fff0c0'), im3 = V.tex('glow', '#ff9a20'); K.add(ctx);
      const put = (p, z, e, s) => { const w = Math.pow(Math.max(0, sn(t * 1.7 - z * 0.42 + e * 0.5)), 6), f = 0.62 + 0.2 * sn(t * (1.4 + hs(e)) + e * 2.7) + 0.8 * w + 0.9 * st.beat, r = s * (0.86 + 0.5 * w + 0.35 * st.beat); if (!st.low) { ctx.globalAlpha = Math.min(1, 0.32 * f) * st.up; ctx.drawImage(im3, p[0] - r * 2, p[1] - r * 2, r * 4, r * 4); } ctx.globalAlpha = Math.min(1, f) * st.up; ctx.drawImage(w > 0.4 || st.beat > 0.5 ? im2 : im, p[0] - r, p[1] - r, r * 2, r * 2); };
      st.G.forEach((row, j) => { const s = 0.62 - 0.035 * j; for (const b of row) put(PJ(b.T), j * 2.6, b.i * 1.9 + j, s); if (!st.low) swags(row, (p, m, q, a, i) => put([(p[0] + 2 * m[0] + q[0]) / 4, (p[1] + 2 * m[1] + q[1]) / 4], j * 2.6 + 1, i * 3.1 + j, s * 0.72)); }); K.norm(ctx); ctx.globalAlpha = 1;
    }
    function glare(ctx, I, h, pass) {
      if (pass !== 'back') return; const st = I.st, E = PJ(st.E), b = (1 + 0.04 * sn(st.t * 2.1) + 0.3 * st.beat) * st.sk; K.add(ctx);
      for (const [r, w, a] of [[9.4, 0, 0.85], [6.6, 0.785, 0.5]]) { ctx.save(); ctx.translate(E[0], E[1]); ctx.rotate(w + 0.05 * sn(st.t * 0.5 + r)); ctx.globalAlpha = Math.min(1, a * (0.85 + 0.15 * sn(st.t * 1.3 + r)) + 0.3 * st.beat); ctx.drawImage(GLARE(), -r * b, -r * b, r * 2 * b, r * 2 * b); ctx.restore(); } K.norm(ctx); ctx.globalAlpha = 1;
    }
    const FL = ['#ffffff', '#dcecff', '#b8d8ff'], AU = ['#fff0b8', '#ffc850', '#ff9a2a'];
    const layers = () => [
      { solid: 1, kind: 'draw', draw: (ctx, I, h, pass) => { if (pass === 'solidBack' && I.st.G) { tree(ctx, I, h); star(ctx, I); } } },
      // the tree keeps its own colours in the dark
      { on: 1, side: -1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st, dk = dkn(h); if (pass === 'front' || !st.G) return; if (dk > 0.1 && !st.low) { K.add(ctx); tree(ctx, I, h, 0.24 * dk, 1); K.norm(ctx); } if (dk > 0.1) { K.add(ctx); ctx.globalAlpha = 0.45 * dk; star(ctx, I); K.norm(ctx); ctx.globalAlpha = 1; } lamps(ctx, I); } },
      { lo: 1, hq: 1, kind: 'glow', side: -1, at: (I) => add(I.st.ax, [0, 0, 9]), r: 14, color: '#1c4cc0', alpha: 0.22, pulse: [0.05, 0.9] },
      { lo: 1, kind: 'glow', side: -1, at: STAR, r: 9.5, color: '#ff9a2a', alpha: 0.42, pulse: [0.06, 1.4] },
      { kind: 'draw', draw: glare },
      // starlight, down through the tree to you
      { hq: 1, kind: 'beam', side: -1, tex: 'xmshaft', tile: 10, scroll: 1.6, seg: 12, from: STAR, to: (I, h) => [h.x, h.y - 0.8, h.z], width: [0.8, 3.4, 6], color: ['#ffdc80', '#ffb030'], alpha: [0.4, 0.2, 0.12, 0] },
      { kind: 'beam', side: 1, tex: 'xmshaft', tile: 7, scroll: 1.2, seg: 8, from: (I, h) => [h.x, h.y + 0.4, h.z + 8.4], to: (I, h) => [h.x, h.y + 0.4, h.z], width: [2.6, 4.4], color: ['#ffe7a0', '#ffd070'], alpha: [0, 0.2, 0.12, 0] },
      // five great glass balls, going round you on tinsel
      { kind: 'orbit', n: 5, at: B(6), r: W5.r, tilts: W5.tl, yaws: W5.yw, speeds: W5.w, bob: 0.5, trail: { ribbon: 1, tex: 'xmtinsel', tile: 2.6, time: 1.7, width: [0.9, 1.25, 1, 0.55, 0], color: ['#ffdc80', '#ffc040', '#f08a18'], alpha: [1, 0.95, 0.75, 0.3, 0] }, draw: (ctx, p, i, I) => { const x = p[0], y = BY(p[1], p[2]), r = 1.18 * I.st.up; I.st.bb[i] = [x, y, p[1]]; K.norm(ctx); ctx.save(); ctx.translate(x, y); ctx.rotate(0.22 * sn(I.st.t * 1.9 + i * 2)); ctx.globalAlpha = 1; ctx.drawImage(BALL(BIG[i]), -r, -r * 1.34, r * 2, r * 2.34); ctx.restore(); K.add(ctx); const q = V.tex('xmglint', '#fff0c0'), s = 0.8 + 0.2 * sn(I.st.t * 4 + i * 2.2); ctx.globalAlpha = 0.9; ctx.drawImage(q, x - 0.42 - s, y - 0.5 - s, s * 2, s * 2); ctx.globalAlpha = 1; } },
      // snow: soft and slow, and some of it near enough to see
      { solid: 1, add: 0, local: 1, at: B(0), shape: box(-13, 13, -7, 7, 8, 21), rate: 34, prewarm: 6, life: [4.4, 6.4], speed: [1.6, 2.8], dir: [0.12, 0, -1], spread: 0.16, orbit: 0.12, tex: 'xmsnow', size: [0.08, 0.17, 0.15], sj: [0.6, 1.9], alpha: [0, 1, 1, 0], pick: FL },
      { local: 1, at: B(0), shape: box(-12, 12, -6, 7, 6, 19), rate: 9, prewarm: 6, life: [4, 6], speed: [1.2, 2], dir: [0.1, 0, -1], spread: 0.2, orbit: 0.16, tex: 'xmflake', size: [0.12, 0.44, 0.4], sj: [0.6, 1.5], alpha: [0, 1, 1, 0], pick: FL, rot: [0, TAU], spin: [-1.2, 1.2] },
      // sparks off the lights, going up the way candle sparks do
      { shape: { k: 'fn', fn: tips(0.5, 1) }, rate: 40, prewarm: 2, life: [1.1, 2.4], speed: [0.4, 1.4], dir: 'up', spread: 0.5, twinkle: 6, tex: 'xmglint', size: [0.08, 0.34, 0.06], sj: [0.5, 1.7], alpha: [0, 1, 0.8, 0], pick: AU },
      { at: STAR, shape: { k: 'sphere', r: 0.7 }, rate: 22, life: [1.2, 2.2], speed: [1, 3], dir: 'out', drag: 0.8, acc: [0, 0, -1.2], tex: 'xmglint', size: [0.3, 0.26, 0.04], sj: [0.5, 1.6], alpha: [1, 0.9, 0], pick: AU },
      // when the star rings: the snow comes off every bough, and a ring of it goes out along the ground
      { solid: 1, add: 0, shape: { k: 'fn', fn: tips(0.35, 1) }, rate: 190, when: (I) => (I.st.beat > 0.6 && I.st.beat < 0.92 ? 1 : 0), life: [0.8, 1.5], speed: [0.8, 2.6], dir: 'out', drag: 1.2, acc: [0, 0, -5], tex: 'xmpowder', size: [0.5, 1.5, 2.1], sj: [0.5, 1.4], alpha: [0, 0.9, 0.6, 0], color: ['#ffffff', '#cfe2fa'], rot: [0, TAU] },
      { shape: { k: 'fn', fn: tips(0.3, 1) }, rate: 230, when: (I) => (I.st.beat > 0.55 ? 1 : 0), life: [0.8, 1.7], speed: [1.5, 4.5], dir: 'out', drag: 1.3, acc: [0, 0, -5], tex: 'xmflake', size: [0.1, 0.26, 0.1], sj: [0.5, 1.6], alpha: [1, 1, 0], pick: FL, rot: [0, TAU], spin: [-3, 3] },
      { kind: 'ring', local: 1, at: STAR, axis: FACE, fire: (I) => I.st.bnow, life: 1.7, r: [1.4, 15], alpha: [1, 0.35, 0], width: [0.34, 0.1, 0.03], color: ['#fffbe8', '#ffcf6a', '#c07818'] },
      { kind: 'ring', at: B(0.1), fire: (I) => I.st.bnow, life: 1.4, r: [2, 13.5], alpha: [0.7, 0.3, 0], width: [1, 0.5, 0.1], color: ['#ffffff', '#bcd8ff', '#6a9ae0'] },
      // the wind, with snow in it
      { lo: 2, local: 1, at: B(4.6), flat: [0.04, 0.3], rate: 0.8, prewarm: 5, life: [2.6, 3.6], tex: 'xmgale', size: [7, 11, 13], alpha: [0, 0.75, 0.5, 0], spin: [0.9, 1.6], rot: [0, TAU], pick: ['#dcecff', '#a8ccff'] },
      { lo: 2, local: 1, at: B(0.3), flat: [0, 0.05], rate: 0.6, prewarm: 4, life: [2.6, 3.4], tex: 'xmgale', size: [3, 7.6, 10], alpha: [0, 0.6, 0.4, 0], spin: [0.8, 1.3], rot: [0, TAU], pick: ['#cfe4ff', '#8ab8f8'] },
      // on you
      { at: B(2.8), shape: { k: 'body' }, rate: 12, life: [0.9, 1.5], speed: [0.4, 1.1], dir: 'up', spread: 0.3, tex: 'xmglint', size: [0.06, 0.3, 0.05], sj: [0.6, 1.4], alpha: [0, 0.9, 0], pick: AU },
      ...[0.7, 3].map((z, i) => ({ side: -1, kind: 'trail', ribbon: 1, tex: i ? 'xmtinsel' : 'xmgale0', tile: 3, at: (I, h) => [h.x, h.y - 0.5 + 0.7 * i, h.z + z + 0.2 * sn(I.st.t * 2 + i * 2)], time: 1.4, width: [1, 1.9, 1.4], color: i ? ['#ffdc80', '#ffb030', '#c8640c'] : FL, alpha: [0.95, 0.7, 0], when: (I) => I.st.mv })),
      { solid: 1, add: 0, at: B(0.2), shape: { k: 'disk', r: 1.8 }, rate: 16, life: [0.7, 1.2], speed: [0.5, 1.4], dir: 'up', tex: 'xmpowder', size: [0.5, 1.3, 1.7], sj: [0.6, 1.3], alpha: [0, 0.75, 0], color: ['#ffffff', '#cfe2fa'], rot: [0, TAU], when: (I) => I.st.mv },
    ];
    // a ribbon of blown snow
    V.band('xmgale0', 3, (g, w, N, c, i) => { const r = K.rng(8 + i * 5); for (let k = 0; k < 26; k++) { const y = (r() - 0.5) * N * 0.8; g.fillStyle = V.rgba(V.hot(c, 0.6), 0.9 - 1.5 * Math.abs(y / N)); g.beginPath(); g.ellipse((r() - 0.5) * w, y, N * (0.02 + 0.05 * r()), N * (0.012 + 0.02 * r()), 0, 0, TAU); g.fill(); } }, { size: 128 });
    // on the snow under you: the star again, in light
    const GOBO = () => F.canvas('xmgobo', 320, 320, (g) => { g.translate(160, 160); K.add(g); for (const [k, a] of [[1, 0.5], [0.72, 0.5], [0.4, 0.6]]) { g.beginPath(); for (let i = 0; i < 32; i++) { const b = (i / 32) * TAU, r = (i % 2 ? 0.3 : i % 4 ? 0.52 : i % 8 ? 0.76 : 1) * 150 * k; g.lineTo(cs(b) * r, sn(b) * r); } g.closePath(); const q = g.createRadialGradient(0, 0, 10, 0, 0, 150 * k); q.addColorStop(0, `rgba(255,236,170,${a})`); q.addColorStop(1, `rgba(255,170,60,${a * 0.35})`); g.fillStyle = q; g.fill(); } K.norm(g); g.strokeStyle = 'rgba(255,240,196,0.8)'; g.lineWidth = 3; for (const r of [96, 128]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); } });
    const DRIFT = () => F.tex('xmdrift', 256, 256, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y), n = F.fbm(x * 2.6 + 7, y * 2.6 + 3, 4, 4), e = F.fbm(x * 2.6 + 7.12, y * 2.6 + 3.16, 4, 4), l = cl(0.62 + (n - e) * 7), k = cl((0.96 - r + (n - 0.5) * 0.8) * 3.4); return k <= 0 ? null : [A.lerp(140, 255, l), A.lerp(174, 255, l), A.lerp(226, 255, l), k * 0.86]; });

    A.FX.SIG.silentnight = {
      plateZ: 29.8, soft: 1, clearSolid: 0.7, clearBody: 0.75, view: { k: 0.31, y: -7 }, vfx: layers,
      reach: { rx: 14.5, up: 31, dn: 9, mv: 4 },
      occlude(ctx, I) { const st = I.st; ctx.fillStyle = 'rgba(0,0,0,0.88)'; if (st.cut) ctx.fill(st.cut); if (st.bb) { ctx.fillStyle = '#000'; } },
      init(I, st) { Object.assign(st, { t: 0, up: 0, sk: 0, mv: 0, beat: 0, beatT: 2.6, bnow: false, ax: null, lean: [0, 0], G: null, cut: null, bb: [], E: [0, 0, 0], dz: 1.4, low: false }); },
      tint: () => ({ c: [255, 226, 170], k: 0.32, e: 0.04, ol: 0.8 }),
      light(I) { return { r: 23, c: '#ffc060', f: 0.86, g: 0.28 + 0.2 * (I.st ? I.st.beat : 0) }; },
      // off the ground, chin up, one hand out for the snow to land in
      pose(I, h) { const st = I.st, t = st.t, m = st.mv; return { dz: (st.dz = 1.4 + 0.16 * sn(t * 1.1)), bob: 0, lean: -0.08 + 0.34 * m, look: 0.42 - 0.2 * m + 0.05 * sn(t * 0.7), headYaw: 0.18 * sn(t * 0.35), roll: 0.02 * sn(t * 0.8), armR: 1.12 + 0.06 * sn(t * 1.3) - 0.9 * m, armRside: -0.42 - 0.3 * m, armL: 0.32 - 0.6 * m, armLside: 0.78 + 0.06 * sn(t), legL: 0.05 - 0.36 * m, legR: -0.24 - 0.2 * m, legLside: 0.04, legRside: -0.04 }; },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12 ? 1 : 0; st.t += dt; st.low = I.q < 0.5; st.up = K.ease(cl(st.t / 1.2)); st.sk = st.grow === undefined ? K.ease(cl(st.t / 0.7)) : st.grow; st.mv += (mv - st.mv) * Math.min(1, dt * 5);
        const want = [h.x, h.y - 2.3, h.z + 0.4 + 0.18 * sn(st.t * 0.9)]; if (!st.ax || Math.hypot(st.ax[0] - want[0], st.ax[1] - want[1]) > 6) { st.ax = want; st.lean = [0, 0]; }
        const e = Math.min(1, dt * 8), vx = want[0] - st.ax[0], vy = want[1] - st.ax[1]; st.lean[0] += (cl(Math.abs(vx)) * Math.sign(vx) - st.lean[0]) * Math.min(1, dt * 4); st.lean[1] += (cl(Math.abs(vy)) * Math.sign(vy) - st.lean[1]) * Math.min(1, dt * 4); for (let i = 0; i < 3; i++) st.ax[i] += (want[i] - st.ax[i]) * e;
        st.beatT -= dt; st.bnow = false; if (st.beatT <= 0) { st.beatT = 5 + Math.random() * 1.5; st.beat = 1; st.bnow = true; } st.beat = Math.max(0, st.beat - dt * 0.8);
        st.E = [st.ax[0] - st.lean[0] * 0.9, st.ax[1], st.ax[2] + TOP + 0.15 * sn(st.t * 1.3)]; plant(I, h);
      },
      ground(ctx, I, h) {
        const st = I.st, dk = h.preview ? 1 : dkn(h); ctx.save(); K.ground(ctx, h.x, h.y, h.z); let g = ctx.createRadialGradient(0, -2, 3, 0, -2, 17); g.addColorStop(0, `rgba(8,18,46,${0.2 + 0.42 * dk})`); g.addColorStop(0.55, `rgba(8,18,46,${0.12 + 0.3 * dk})`); g.addColorStop(1, 'rgba(8,18,46,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -2, 17, 0, TAU); ctx.fill();
        const r = 7.6 * (0.3 + 0.7 * st.up); ctx.globalAlpha = st.up; ctx.drawImage(DRIFT(), -r * 1.15, -r, r * 2.3, r * 2); K.add(ctx); ctx.save(); ctx.rotate(0.1 * sn(st.t * 0.3)); const q = 5 * st.up * (1 + 0.04 * sn(st.t * 1.6) + 0.12 * st.beat); ctx.globalAlpha = (0.42 + 0.3 * st.beat) * st.up; ctx.drawImage(GOBO(), -q, -q, q * 2, q * 2); ctx.restore(); K.norm(ctx); ctx.restore();
      },
      solidBack() {}, solidFront() {}, back() {}, front() {},
      parts: { GLARE, DRIFT, TOP, star },
    };
  }

  // =====================================================================
  // FIREFLY: FAIRY LIGHTS — somebody untangled these in November, and they were fine. You are in the
  // middle of them now, holding the one end you can find, and the fireflies have never been so happy.
  // =====================================================================
  {
    const HUE = ['#ff3648', '#ffc23a', '#3ad86a', '#3aa8ff', '#ff6ad8'], RGB = HUE.map((c) => A.hex(c)), NB = 36;
    // a bulb: glass, a green cap, and the bright thing inside
    const BULB = (n, on) => F.canvas('flbulb' + n + on, 48, 84, (g) => { const c = RGB[n], q = g.createLinearGradient(8, 0, 40, 0); g.fillStyle = '#0e3a22'; g.fillRect(15, 2, 18, 22); g.fillStyle = '#2f8a4e'; g.fillRect(17, 2, 6, 22); g.fillStyle = '#082818'; for (const y of [9, 16]) g.fillRect(15, y, 18, 2.4); const lo = A.mix(c, [10, 6, 20], on ? 0.18 : 0.6), hi = A.mix(c, [255, 255, 255], on ? 0.6 : 0.12); q.addColorStop(0, A.rgb(lo)); q.addColorStop(0.42, A.rgb(hi)); q.addColorStop(1, A.rgb(lo)); g.fillStyle = q; g.beginPath(); g.moveTo(15, 24); g.bezierCurveTo(0, 40, 8, 62, 24, 81); g.bezierCurveTo(40, 62, 48, 40, 33, 24); g.closePath(); g.fill(); if (on) { rad(g, 24, 44, 17, [[0, '#ffffff'], [0.45, A.rgb(A.mix(c, [255, 255, 255], 0.7), 0.9)], [1, A.rgb(c, 0)]]); } g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(14, 38); g.quadraticCurveTo(12, 48, 17, 58); g.stroke(); });
    const CORD = ramp([14, 66, 40], [62, 178, 100], [190, 255, 206], 0.3, 0.2), PLUG = ramp([16, 18, 24], [86, 92, 108], [220, 230, 250], 0.4, 0.3), PIN = ramp([120, 90, 30], [250, 220, 130], [255, 255, 230], 0.3, 0.5);
    // the way it goes round you: up from the plug, three and a half turns no two of them level, and into your hand
    function path(I, h) {
      const st = I.st, t = st.t, s = st.fc, k = st.k, H = K.hand(h, s), P = [], bz = h.bz === undefined ? h.z : h.bz, pl = [h.x - 3.2 * s, h.y + 1.5, h.z + 1.05 + 0.18 * sn(t * 1.4)]; st.pl = pl;
      P.push(pl, [h.x - 2.7 * s, h.y + 1.95, h.z + 0.35]);
      for (let i = 0; i <= 15; i++) { const u = i / 15, a = (2.7 - s * 0.35) + s * u * TAU * 2.6, r = 2.2 + 0.4 * sn(i * 2.3) - 0.45 * u, tl = 0.42 * sn(a * 1 + i * 0.55); P.push([h.x + cs(a) * r * (0.55 + 0.45 * k), h.y + sn(a) * r * 0.78 * (0.55 + 0.45 * k), bz + 0.55 + 4.1 * u + tl + 0.09 * sn(t * 1.7 + i * 1.3)]); }
      const top = add(H, [0.1 * s, 0.35, 0.35]); P.push(add(H, [-0.9 * s, 0.6, -0.55]), top, add(top, [0.85 * s, 0.25, -0.35 + 0.1 * sn(t * 2)]), add(top, [1.25 * s, 0.35, -1.5 + 0.12 * sn(t * 2 + 1)]), add(top, [1.0 * s + 0.14 * sn(t * 1.6), 0.4, -2.55])); return P;
    }
    const PROG = 4;
    sig('fairylights', {
      plateZ: 9.6, clearBody: 0.35, shade: ['16,14,40', 3.6], reach: { rx: 7, up: 13, dn: 5.5, mv: 5 }, view: { k: 0.72, y: -2.6 },
      start(st) { st.b = []; st.on = new Float32Array(NB); st.zap = 0; st.md = 0; st.pl = [0, 0, 0]; },
      build(I, h, dt) {
        const st = I.st, t = st.t, L = [], C0 = curve(path(I, h), 5); st.C = C0;
        // the cord goes into the picture in short lengths, so that it can be both behind you and in front
        for (let i = 0; i < C0.length - 1; i += 2) limb(L, C0.slice(i, Math.min(C0.length, i + 3)), [0.085, 0.085, 0.085], 5, CORD, { ref: CAMV });
        // the plug, waving about, in nothing
        const p = st.pl, d = nrm([-0.75 * st.fc, 0.3, 0.55 + 0.25 * sn(t * 1.4)]), e = add(p, d, 0.42), sd = nrm([d[2], 0, -d[0]]); limb(L, [p, add(p, d, 0.16), e], [0.11, 0.24, 0.27], 6, PLUG, { cap: 1 }); for (const q of [-1, 1]) limb(L, [add(e, sd, 0.12 * q), add(add(e, sd, 0.12 * q), d, 0.3)], [0.045, 0.04], 4, PIN, { cap: 1 }); st.pe = add(e, d, 0.3);
        // which of them are lit: it has four programs and will not stay on the one you like
        const m = Math.floor(t / 4.2) % PROG; if (m !== st.md) { st.md = m; st.zap = 1; } st.zap = Math.max(0, st.zap - dt * 1.6); const bz0 = Math.floor(t * 17);
        st.b = Array.from({ length: NB }, (_, i) => { const u = 0.05 + 0.945 * (i / (NB - 1)), x = u * (C0.length - 1), j = Math.min(C0.length - 2, Math.floor(x)), q = lerp3(C0[j], C0[j + 1], x - j); let w = m === 0 ? ((i - Math.floor(t * 7)) % 3 + 3) % 3 === 0 ? 1 : 0.16 : m === 1 ? 0.25 + 0.75 * Math.pow(Math.abs(sn(t * 1.5 + i * 2.4)), 2) : m === 2 ? (i % 5 === Math.floor(t * 2.4) % 5 || i % 5 === (Math.floor(t * 2.4) + 2) % 5 ? 1 : 0.14) : 0.55 + 0.45 * sn(t * 3.2 - i * 0.45); if (i === 17) w = hs(bz0) > 0.55 ? 0.9 : 0.05; if (st.zap > 0.75) w = 1; st.on[i] += (w - st.on[i]) * Math.min(1, dt * 16); const sw = 0.3 * sn(t * 2.1 + i * 1.7) + (i & 1 ? 0.5 : -0.5), a = [sn(sw) * 0.8, 0.25, -cs(sw)]; return { q, a, c: i % 5, w: st.on[i], y: q[1] }; });
        L.sort((a, b) => a.d - b.d); st.L = L;
      },
      pose(I, h) { const st = I.st, t = st.t, s = st.fc, r = Math.max(0, sn(t * 0.5)); const up = { a: 2.35 + 0.08 * sn(t * 1.3), s: 0.3 }, dn = { a: 0.55 + 0.35 * r, s: 0.5 }; return Object.assign(turn(h, 0.25 * s, 1, 0.6), { lean: -0.06 + 0.05 * sn(t * 0.9), dz: 0.05 * Math.abs(sn(t * 1.3)), look: 0.3 - 0.75 * r, headYaw: s * (0.42 - 0.8 * r), roll: 0.05 * s, armR: s > 0 ? up.a : dn.a, armRside: s > 0 ? -up.s : -dn.s, armL: s > 0 ? dn.a : up.a, armLside: s > 0 ? dn.s : up.s, legL: 0.12, legR: -0.1, legLside: 0.12, legRside: -0.12 }); },
      tint(I) { const st = I && I.st, k = st && st.b && st.b.length ? st.b : null; if (!k) return { c: [255, 220, 190], k: 0.12, e: 0.03, ol: 1.2 }; let c = [0, 0, 0], w = 0.001; for (const b of k) { for (let i = 0; i < 3; i++) c[i] += RGB[b.c][i] * b.w; w += b.w; } return { c: c.map((v) => A.lerp(v / w, 255, 0.35)), k: 0.2, e: 0.04, ol: 1.2 }; },
      light: () => ({ r: 8, c: '#ffd0a0', f: 0.42, g: 0.24 }),
      // the colours they throw on the ground
      under(ctx, I, h) { const st = I.st; if (!st.b.length) return; ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx); const dk = h.preview ? 1 : dkn(h); for (let i = 0; i < NB; i += 3) { const b = st.b[i], g = V.tex('glow', HUE[b.c]), r = 1.5; ctx.globalAlpha = (0.16 + 0.32 * dk) * b.w * st.up; ctx.drawImage(g, (b.q[0] - h.x) * 1.35 - r, (b.q[1] - h.y) * 1.35 + 0.3 - r, r * 2, r * 2); } K.norm(ctx); ctx.restore(); ctx.globalAlpha = 1; },
      vfx: () => [
        solids((ctx, I, h, f) => { const st = I.st, s = 0.27 * st.k; for (const b of st.b) { if (b.y >= h.y !== f) continue; const p = PJ(b.q), e = PJ(add(b.q, b.a, 0.9 * st.k)), a = Math.atan2(e[1] - p[1], e[0] - p[0]) - PI / 2; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a); ctx.drawImage(BULB(b.c, 0), -s, -0.03, s * 2, s * 3.5); if (b.w > 0.06) { ctx.globalAlpha = Math.min(1, b.w * 1.1); ctx.drawImage(BULB(b.c, 1), -s, -0.03, s * 2, s * 3.5); ctx.globalAlpha = 1; } ctx.restore(); } }),
        ...[-1, 1].map((sd) => ({ on: 1, side: sd, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st, f = pass === 'front'; K.add(ctx); for (const b of st.b) { if (b.y >= h.y !== f || b.w < 0.05) continue; const p = PJ(add(b.q, b.a, 0.55)), r = 0.95 + 0.35 * b.w; ctx.globalAlpha = Math.min(1, 0.42 * b.w) * st.up; ctx.drawImage(V.tex('glow', HUE[b.c]), p[0] - r, p[1] - r, r * 2, r * 2); const q = 0.5 * (0.5 + 0.5 * b.w); ctx.globalAlpha = 0.5 * b.w * st.up; ctx.drawImage(V.tex('flstar', HUE[b.c]), p[0] - q, p[1] - q, q * 2, q * 2); } K.norm(ctx); ctx.globalAlpha = 1; } })),
        halo(B(3), 5, '#ff9a5a', 0.16),
        // fireflies: each of them has picked a bulb and will not be told
        { local: 1, at: B(0), shape: { k: 'fn', fn: (I, h) => { const b = I.st.b; if (!b.length) return [[0, 0, 2], null]; const q = b[(Math.random() * b.length) | 0].q; return [[q[0] - h.x + A.rnd(-0.6, 0.6), q[1] - h.y + A.rnd(-0.4, 0.4), q[2] - h.z + A.rnd(-0.5, 0.5)], null]; } }, rate: 5, prewarm: 4, life: [2, 3.4], speed: [0.2, 0.6], dir: 'tan', spread: 1, orbit: 0.9, tex: 'lampbug', fps: 12, size: [0.06, 0.32, 0.32, 0.06], sj: [0.7, 1.2], alpha: [0, 1, 0.3, 1, 0.3, 0], pick: ['#d8ff6a', '#fff07a'] },
        // the plug isn't in anything. It is best not to think about it
        { at: (I) => I.st.pe || [0, 0, -99], rate: 26, life: [0.25, 0.6], speed: [1.6, 4], dir: 'out', spread: 1, acc: [0, 0, -9], tex: 'flspark', stretch: 0.09, maxLen: 0.8, size: [0.1, 0.07, 0.02], sj: [0.6, 1.4], alpha: [1, 1, 0], pick: ['#ffffff', '#ffe070', '#7ad8ff'], when: (I) => (I.st.zap > 0.15 || hs(Math.floor(I.st.t * 3)) > 0.82 ? 1 : 0) },
        { kind: 'arc', at: B(1), n: 1, every: [0.5, 1.6], life: 0.16, jag: 0.3, seg: 6, ends: (I) => { const p = I.st.pe || [0, 0, -99]; return [p, add(p, [A.rnd(-0.9, 0.9), 0.2, A.rnd(-0.6, 0.6)])]; }, width: [0.09, 0.03], color: ['#ffffff', '#7ad8ff'], alpha: 1 },
        // a colour comes off each of them, when it is lit
        { shape: { k: 'fn', fn: (I, h) => { const L = I.st.b.filter((b) => b.w > 0.6); if (!L.length) return [[0, 0, -99], null]; const q = L[(Math.random() * L.length) | 0].q; return [[q[0] - h.x, q[1] - h.y, q[2] - h.z - 0.3], null]; } }, rate: 13, life: [0.9, 1.6], speed: [0.2, 0.7], dir: 'up', spread: 0.5, tex: 'flstar', size: [0.06, 0.2, 0.03], sj: [0.6, 1.5], alpha: [0, 1, 0], pick: HUE },
        // and it has started to snow
        { solid: 1, add: 0, local: 1, at: B(0), shape: box(-3.4, 3.4, -2, 2.2, 6, 8.6), rate: 9, prewarm: 5, life: [3, 4.2], speed: [1.5, 2.2], dir: [0.1, 0, -1], spread: 0.15, tex: 'xmsnow', size: [0.05, 0.11, 0.1], sj: [0.7, 1.5], alpha: [0, 1, 1, 0], pick: ['#ffffff', '#dcecff'] },
        { side: -1, kind: 'trail', ribbon: 1, tex: 'flstring', tile: 2.6, at: (I, h) => [h.x, h.y - 0.4, h.z + 1.6 + 0.3 * sn(I.st.t * 3)], time: 1.4, width: [0.5, 0.9, 0.8], color: ['#ffffff'], alpha: [1, 0.85, 0], when: (I) => I.st.mv },
      ],
    });
    V.def('flstar', (g, c, v, N) => { const m = N / 2; g.fillStyle = V.rgba(V.hot(c, 0.35), 1); g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU - PI / 2, r = i % 2 ? m * 0.16 : m * 0.96; g.lineTo(m + cs(a) * r, m + sn(a) * r); } g.closePath(); g.fill(); rad(g, m, m, m * 0.5, [[0, '#ffffff'], [0.4, V.rgba(V.hot(c, 0.5), 0.8)], [1, V.rgba(c, 0)]]); }, { size: 48 });
    V.def('flspark', (g, c, v, N) => { const q = g.createLinearGradient(0, 0, N, 0); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.8, V.rgba(V.hot(c, 0.4), 1)); q.addColorStop(1, '#ffffff'); g.fillStyle = q; g.beginPath(); g.moveTo(0, N / 2); g.lineTo(N * 0.8, N * 0.34); g.lineTo(N, N / 2); g.lineTo(N * 0.8, N * 0.66); g.closePath(); g.fill(); }, { size: 32 });
    // when you walk, a string of coloured dots follows you
    V.band('flstring', 5, (g, w, N, c, i) => { const y = N * 0.16 * (i % 2 ? 1 : -1); g.strokeStyle = 'rgba(80,200,120,0.55)'; g.lineWidth = N * 0.03; g.beginPath(); g.moveTo(-w / 2, 0); g.quadraticCurveTo(0, y * 2, w / 2, 0); g.stroke(); rad(g, 0, y, N * 0.3, [[0, '#ffffff'], [0.25, A.rgb(A.mix(RGB[i % 5], [255, 255, 255], 0.35))], [0.5, A.rgb(RGB[i % 5], 0.6)], [1, A.rgb(RGB[i % 5], 0)]]); }, { size: 160 });
  }
})();
