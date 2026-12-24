'use strict';
/* Aurafall — hand-built Mythic signatures, part two:
   Requiem, Prism Sovereign, Crimson Eclipse, Umbral Choir. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const facesPath = (ctx, faces) => { ctx.beginPath(); for (const f of faces) { const q = f.pts; ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); } };
  // angular distance between two angles, 0..PI
  const adist = (a, b) => { const d = (((a - b) % TAU) + TAU) % TAU; return d > Math.PI ? TAU - d : d; };

  // =====================================================================
  // REQUIEM — before it was a car, a hearse was an iron frame of candles that stood over the dead in
  // church. This one stands over you: four black ribs with a flame on every spike, and in the crown
  // of it a bronze bell that swings and tolls. The sound goes out level, in rings; the hymn goes up
  // out of your hands; wax runs, moths come to it, black feathers rise and white petals fall, and
  // one tall window of light lies across the floor.
  // =====================================================================
  {
    const V = A.FX.V, F = K.surf, CAMV = [0, C, S], SW = 1.35, AMB = '#ffb860', BK = 0.98;
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], PJ = (p) => [p[0], BY(p[1], p[2])], LT = nrm([-0.55, 0.35, 0.75]);
    const dkn = (h) => (h.preview ? 0.8 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0);
    // ---- the bell: how far down it, how wide there
    const PR = [[0, 0.24], [0.08, 0.68], [0.34, 0.96], [0.9, 1.05], [1.65, 1.14], [2.3, 1.32], [2.8, 1.62], [3.12, 1.98], [3.26, 1.96]], NB = 22, INL = [[0.52, 0.99], [2.42, 1.38], [2.62, 1.5], [3.12, 2]];
    function frame(I, h) { const st = I.st, th = 0.42 * Math.sin(st.t * SW), T = [h.x, h.y - 0.5, h.bz + 11.7], D = nrm([Math.sin(th), 0.56 * Math.cos(th), -0.83 * Math.cos(th)]), E = nrm(cross([0, 0.83, 0.56], D)), G = cross(D, E), pt = (s, r, a) => { const x = Math.cos(a) * r, y = Math.sin(a) * r, u = st.up; return [T[0] + (D[0] * s + E[0] * x + G[0] * y) * u * BK, T[1] + (D[1] * s + E[1] * x + G[1] * y) * u * BK, T[2] + (D[2] * s + E[2] * x + G[2] * y) * u * BK]; }; return { T, D, E, G, pt, mouth: pt(3.2, 0, 0) }; }
    function bell(ctx, I, mode) {
      const B = I.st.B; if (!B) return; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      const Q = []; for (let i = 0; i < PR.length; i++) { const R = []; for (let k = 0; k <= NB; k++) R.push(B.pt(PR[i][0], PR[i][1], (k / NB) * TAU)); Q.push(R); }
      if (mode === 'cut') { ctx.fillStyle = '#000'; for (let i = 1; i < PR.length; i++) { ctx.beginPath(); Q[i].forEach((p, k) => { const q = PJ(p); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.fill(); if (i < PR.length - 1) for (let k = 0; k < NB; k++) { const a = PJ(Q[i][k]), b = PJ(Q[i][k + 1]), c = PJ(Q[i + 1][k + 1]), d = PJ(Q[i + 1][k]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.fill(); } } return; }
      if (mode === 'light') { // silver let into it, brighter as it tolls
        const dk = dkn(I.h || {}), to = I.st.toll; K.add(ctx);
        for (const [s, r] of INL) { ctx.beginPath(); let on = 0; for (let k = 0; k <= 48; k++) { const a = (k / 48) * TAU, n = [0, 1, 2].map((e) => B.E[e] * Math.cos(a) + B.G[e] * Math.sin(a) - B.D[e] * 0.3), q = PJ(B.pt(s, r + 0.02, a)); if (dot(n, CAMV) < 0.02) { on = 0; continue; } on ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); on = 1; } ctx.strokeStyle = A.rgb('#ffa840', 0.35 + 0.45 * to); ctx.lineWidth = 0.26; ctx.stroke(); ctx.strokeStyle = A.rgb('#fff0d0', 0.85 + 0.15 * to); ctx.lineWidth = 0.075; ctx.stroke(); }
        // lancets engraved round the waist of it
        ctx.beginPath(); for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU, n = [0, 1, 2].map((e) => B.E[e] * Math.cos(a) + B.G[e] * Math.sin(a)); if (dot(n, CAMV) < 0.12) continue; const w = 0.17, L = [[2.2, -w], [1.25, -w], [0.8, 0], [1.25, w], [2.2, w]].map(([s, o]) => PJ(B.pt(s, 1.06 + 0.1 * cl((s - 0.9) / 1.3) + 0.03, a + o))); L.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); } ctx.strokeStyle = A.rgb(AMB, 0.8 + 0.2 * to); ctx.lineWidth = 0.075; ctx.stroke();
        K.norm(ctx); return;
      }
      // the beam it hangs from
      const w = 1.7, e = B.E, a = PJ([0, 1, 2].map((i) => B.T[i] - e[i] * w - B.D[i] * 0.22)), b = PJ([0, 1, 2].map((i) => B.T[i] + e[i] * w - B.D[i] * 0.22)); for (const [lw, c, d] of [[0.5, '#070504', 0.04], [0.4, '#221a14', 0], [0.1, '#6a5640', -0.1]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(a[0], a[1] + d); ctx.lineTo(b[0], b[1] + d); ctx.stroke(); }
      // the clapper, a little behind it
      const cs = 0.3 * Math.sin(I.st.t * SW - 0.9), c0 = PJ(B.pt(2.4, 0, 0)), c1 = B.pt(3.75, 0, 0), c2 = PJ([c1[0] - cs * 2.2, c1[1], c1[2]]); ctx.strokeStyle = '#0c0906'; ctx.lineWidth = 0.17; ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.lineTo(c2[0], c2[1]); ctx.stroke(); const cg = ctx.createRadialGradient(c2[0] - 0.12, c2[1] - 0.14, 0.02, c2[0], c2[1], 0.44); cg.addColorStop(0, '#c0a070'); cg.addColorStop(0.35, '#4a3822'); cg.addColorStop(1, '#0c0805'); ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(c2[0], c2[1], 0.42, 0, TAU); ctx.fill();
      for (let i = 0; i < PR.length - 1; i++) for (let k = 0; k < NB; k++) {
        const p = Q[i][k], q = Q[i][k + 1], r = Q[i + 1][k + 1], s = Q[i + 1][k], am = ((k + 0.5) / NB) * TAU, ds = PR[i + 1][0] - PR[i][0], dr = PR[i + 1][1] - PR[i][1], l = Math.hypot(ds, dr) || 1, n = [0, 1, 2].map((z) => (B.E[z] * Math.cos(am) + B.G[z] * Math.sin(am)) * (ds / l) - B.D[z] * (dr / l)); if (dot(n, CAMV) <= -0.05) continue;
        const li = cl(dot(n, LT)), H = nrm([LT[0], LT[1] + CAMV[1], LT[2] + CAMV[2]]), sp = Math.pow(cl(dot(n, H)), 22), f = A.toHex(A.mix(A.mix('#0a0706', '#6a5232', li * 0.9), '#ffe8c0', sp * 0.8)); ctx.fillStyle = ctx.strokeStyle = f; ctx.lineWidth = 0.03; ctx.beginPath(); [p, q, r, s].forEach((z, j) => { const y = PJ(z); j ? ctx.lineTo(y[0], y[1]) : ctx.moveTo(y[0], y[1]); }); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    // ---- the frame: four ribs up from the floor to one point, and a ring that ties them
    const RR = 4.75, rib = (I, h, i, f) => { const a = Math.PI / 4 + (i * Math.PI) / 2 + 0.1 * Math.sin(I.st.t * 0.3), u = Math.max(0, f - 0.42) / 0.58, r = RR * (1 - Math.pow(u, 1.9)), k = I.st.up; return [h.x + Math.cos(a) * r, h.y + Math.sin(a) * r * 0.86 - 0.5 * u, h.z + (Math.min(f, 0.42) / 0.42 * 5.6 + u * 7.2) * k]; }, isF = (i) => i < 2;
    const hoopZ = (I, h, a) => { const q = rib(I, h, 0, 0.76), r = Math.hypot(q[0] - h.x, (q[1] - h.y + 0.29) / 0.86); return [h.x + Math.cos(a) * r, h.y + Math.sin(a) * r * 0.86 - 0.29, q[2]]; };
    // every candle on it: [which rib, how far up] or [-1, angle on the ring]
    const CN = []; for (let i = 0; i < 4; i++) for (const f of [0.12, 0.27, 0.42, 0.55, 0.67]) CN.push([i, f]); for (let k = 0; k < 8; k++) CN.push([-1, Math.PI * (0.94 + (k / 7) * 1.12)]); const NC = CN.length;
    const CND = (v) => F.canvas('rqwax' + v, 56, 110, (g, W, H) => { g.fillStyle = '#080604'; g.beginPath(); g.ellipse(28, 98, 24, 8, 0, 0, TAU); g.fill(); g.fillStyle = '#3a2e22'; g.beginPath(); g.ellipse(28, 95, 23, 7, 0, 0, TAU); g.fill(); g.strokeStyle = '#8a7250'; g.lineWidth = 1.5; g.stroke(); const y0 = 18 + v * 14, q = g.createLinearGradient(14, 0, 42, 0); q.addColorStop(0, '#efe2c6'); q.addColorStop(0.35, '#bca888'); q.addColorStop(1, '#5a4a38'); g.fillStyle = q; g.beginPath(); g.moveTo(16, y0); g.lineTo(16, 92); g.quadraticCurveTo(28, 98, 40, 92); g.lineTo(40, y0); g.closePath(); g.fill(); const lg = g.createLinearGradient(0, y0, 0, y0 + 34); lg.addColorStop(0, 'rgba(255,170,80,0.85)'); lg.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = lg; g.fillRect(16, y0, 24, 34); g.fillStyle = '#d8c6a4'; for (const [x, l] of [[17, 30 + v * 7], [30, 18], [37, 42 - v * 5]]) { g.beginPath(); g.moveTo(x - 3, y0 + 1); g.lineTo(x - 2.4, y0 + l); g.arc(x, y0 + l, 2.8, Math.PI, 0, true); g.lineTo(x + 3, y0 + 1); g.fill(); } g.fillStyle = '#ffd898'; g.beginPath(); g.ellipse(28, y0, 12, 4.4, 0, 0, TAU); g.fill(); g.strokeStyle = '#1a1210'; g.lineWidth = 2; g.beginPath(); g.moveTo(28, y0); g.lineTo(28, y0 - 8); g.stroke(); });
    const cAt = (I, h, i) => { const c = CN[i]; if (c[0] < 0) return hoopZ(I, h, c[1]); const p = rib(I, h, c[0], c[1]), o = 0.34, a = Math.atan2(p[1] - h.y, p[0] - h.x); return [p[0] + Math.cos(a) * o, p[1] + Math.sin(a) * o, p[2]]; }, cF = (i) => CN[i][0] >= 0 && isF(CN[i][0]), CS = 0.8, wick = (I, h, i) => { const p = cAt(I, h, i); return [p[0], p[1], p[2] + (1.75 - (i % 3) * 0.23) * CS]; };
    function iron(ctx, I, h, front, mode) {
      ctx.lineCap = ctx.lineJoin = 'round'; const line = (fn, n) => { ctx.beginPath(); for (let k = 0; k <= n; k++) { const q = PJ(fn(k / n)); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } }, L = []; for (let i = 0; i < 4; i++) if (front === null || isF(i) === front) L.push([(f) => rib(I, h, i, f), 22]); if (front !== true) L.push([(f) => hoopZ(I, h, Math.PI * 0.9 + f * Math.PI * 1.2), 22]);
      for (const [fn, n] of L) { line(fn, n); if (mode === 'cut') { ctx.strokeStyle = '#000'; ctx.lineWidth = 0.34; ctx.stroke(); continue; } if (mode === 'light') { ctx.strokeStyle = A.rgb('#ff9a30', 0.22 + 0.2 * I.st.toll); ctx.lineWidth = 0.2; ctx.stroke(); continue; } for (const [w, c, d] of [[0.36, '#080605', 0.03], [0.26, '#2c241c', 0], [0.07, '#a08660', -0.08]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.save(); ctx.translate(-Math.abs(d) * 0.8, d); ctx.stroke(); ctx.restore(); } }
      if (mode === 'cut' || mode === 'light') return; // the little hooked leaves up the outside of each rib, and its foot
      for (let i = 0; i < 4; i++) { if (isF(i) !== front) continue; ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 0.13; ctx.beginPath(); for (let k = 1; k < 9; k++) { const f = 0.08 + k * 0.1, p = rib(I, h, i, f), q = PJ(p), a = p[0] > h.x ? 1 : -1; ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[0] + a * 0.34, q[1] + 0.05, q[0] + a * 0.36, q[1] - 0.26); } ctx.stroke(); const q = PJ(rib(I, h, i, 0)); ctx.fillStyle = '#0c0907'; ctx.beginPath(); ctx.ellipse(q[0], q[1], 0.46, 0.3, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#3a2e22'; ctx.beginPath(); ctx.ellipse(q[0], q[1] - 0.08, 0.4, 0.24, 0, 0, TAU); ctx.fill(); }
      if (front) { const q = PJ(rib(I, h, 0, 1)); ctx.strokeStyle = '#2c241c'; ctx.lineWidth = 0.16; ctx.beginPath(); ctx.moveTo(q[0], q[1] + 0.2); ctx.lineTo(q[0], q[1] - 1); ctx.moveTo(q[0] - 0.36, q[1] - 0.62); ctx.lineTo(q[0] + 0.36, q[1] - 0.62); ctx.stroke(); ctx.strokeStyle = '#b89a68'; ctx.lineWidth = 0.045; ctx.stroke(); }
    }
    function candles(ctx, I, h, front, mode) {
      const t = I.st.t; for (let i = 0; i < NC; i++) { if (cF(i) !== front) continue; const p = cAt(I, h, i), x = p[0], y = BY(p[1], p[2]);
        if (mode) { const w = PJ(wick(I, h, i)), f = 1 + 0.12 * Math.sin(t * 11 + i * 3) + 0.08 * Math.sin(t * 17.3 + i); K.glow(ctx, '#ff9438', w[0], w[1] - 0.2, 1.25, 0.34); ctx.globalAlpha = 1; ctx.drawImage(V.tex('taperflame', AMB, 0), w[0] - 0.36, w[1] - 0.96 * f, 0.72, 1.06 * f); } else ctx.drawImage(CND(i % 3), x - 0.42 * CS, y - 1.38 * CS, 0.84 * CS, 1.65 * CS); }
    }
    // ---- the pieces its effects are made of
    // (other auras use this one)
    V.def('note', (g, c, v, N) => {
      const col = V.rgba(V.hot(c, 0.3), 1), hx = N * 0.4, hy = N * 0.74;
      g.fillStyle = col; g.strokeStyle = col;
      g.save(); g.translate(hx, hy); g.rotate(-0.4); g.beginPath(); g.ellipse(0, 0, N * 0.15, N * 0.105, 0, 0, TAU); g.fill(); g.restore();
      g.lineWidth = N * 0.055; g.beginPath(); g.moveTo(hx + N * 0.125, hy - N * 0.03); g.lineTo(hx + N * 0.125, N * 0.12); g.stroke();
      if (v) { g.beginPath(); g.moveTo(hx + N * 0.1, N * 0.12); g.quadraticCurveTo(hx + N * 0.4, N * 0.28, hx + N * 0.32, N * 0.52); g.quadraticCurveTo(hx + N * 0.3, N * 0.36, hx + N * 0.1, N * 0.3); g.closePath(); g.fill(); }
    }, { vars: 2 });
    {
      V.def('taperflame', (g, c, v, N) => { const m = N / 2; for (const [w, y0, a, q] of [[0.24, 0.04, 0.55, 0], [0.16, 0.2, 0.9, 0.35], [0.085, 0.42, 1, 0.85]]) { const gr = g.createLinearGradient(0, y0 * N, 0, N * 0.98); gr.addColorStop(0, V.rgba(V.hot(c, q), 0)); gr.addColorStop(0.45, V.rgba(V.hot(c, q), a)); gr.addColorStop(1, V.rgba(V.hot(c, q), a * 0.6)); g.fillStyle = gr; g.beginPath(); g.moveTo(m, y0 * N); g.bezierCurveTo(m + N * w * 0.4, N * 0.4, m + N * w * 1.3, N * 0.72, m, N * 0.98); g.bezierCurveTo(m - N * w * 1.3, N * 0.72, m - N * w * 0.4, N * 0.4, m, y0 * N); g.fill(); } g.fillStyle = 'rgba(90,120,255,0.5)'; g.beginPath(); g.ellipse(m, N * 0.92, N * 0.07, N * 0.06, 0, 0, TAU); g.fill(); });
      // the sound of it: many fine rings close together, dying away inward, broken here and there
      V.def('tollwave', (g, c, v, N) => { const m = N / 2; g.translate(m, m); for (let k = 0; k < 15; k++) { const f = k / 14, r = m * (0.97 - 0.5 * Math.pow(f, 0.85)); for (let j = 0; j < 40; j++) { const h0 = A.hash(j * 3.1 + k * 17.7 + v * 5); if (h0 < 0.16) continue; g.strokeStyle = V.rgba(V.hot(c, 0.6 * (1 - f)), (1 - f) * (0.35 + 0.65 * h0)); g.lineWidth = m * (k ? 0.006 : 0.016); g.beginPath(); g.arc(0, 0, r, (j / 40) * TAU, ((j + 0.94) / 40) * TAU); g.stroke(); } } }, { vars: 2, size: 288 });
      V.band('waxsmoke', 10, (g, w, N, c, i) => { for (let k = 0; k < 3; k++) { const f = (q) => Math.sin(((i + q) / 10) * TAU + k * 2.1) * N * (0.1 + 0.07 * k); V.lit(g, c, N * (0.028 - 0.006 * k), 0.85 - 0.22 * k, (p) => { p.moveTo(-w / 2, f(0)); p.lineTo(w / 2, f(1)); }); } }, { size: 100 });
      // the hymn on its five lines
      V.band('stave', 9, (g, w, N, c, i) => { g.strokeStyle = V.rgba(c, 0.55); g.lineWidth = N * 0.009; g.beginPath(); for (let k = -2; k < 3; k++) { g.moveTo(-w / 2, k * N * 0.1); g.lineTo(w / 2, k * N * 0.1); } g.stroke(); if (i === 0) { g.lineWidth = N * 0.02; g.strokeStyle = V.rgba(V.hot(c, 0.5), 0.9); g.beginPath(); g.moveTo(0, -N * 0.2); g.lineTo(0, N * 0.2); g.stroke(); return; } const y = ([1, -1, 0, 2, -2, 1, 0, -1, 1][i] || 0) * N * 0.05, up = y > 0 ? -1 : 1, x = up < 0 ? N * 0.05 : -N * 0.05; g.fillStyle = V.rgba(V.hot(c, 0.7), 1); g.save(); g.translate(0, y); g.rotate(-0.42); g.beginPath(); g.ellipse(0, 0, N * 0.062, N * 0.043, 0, 0, TAU); g.fill(); g.restore(); g.strokeStyle = V.rgba(V.hot(c, 0.7), 1); g.lineWidth = N * 0.016; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + up * N * 0.27); if (i % 3 === 1) g.quadraticCurveTo(x + N * 0.03, y + up * N * 0.2, x + N * 0.09, y + up * N * 0.13); g.stroke(); }, { size: 200 });
      V.def('blackplume', (g, c, v, N) => { g.translate(N / 2, N / 2); const L = N * 0.45, B = v ? 0.1 : -0.06, y = (x) => B * N * (1 - (x / L) * (x / L)); g.fillStyle = V.rgba(c, 1); g.beginPath(); g.moveTo(-L, 0); for (let i = 0; i <= 14; i++) { const x = -L * 0.72 + (i / 14) * L * 1.7, w = N * 0.13 * Math.pow(Math.sin(Math.PI * (0.06 + 0.92 * (i / 14))), 0.7) * (i % 5 === 3 ? 0.55 : 1); g.lineTo(x, y(x) - w); } for (let i = 14; i >= 0; i--) { const x = -L * 0.72 + (i / 14) * L * 1.7, w = N * 0.11 * Math.pow(Math.sin(Math.PI * (0.06 + 0.92 * (i / 14))), 0.7) * (i % 4 === 2 ? 0.5 : 1); g.lineTo(x, y(x) + w); } g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,214,150,0.8)'; g.lineWidth = N * 0.022; g.beginPath(); g.moveTo(-L, 0); for (let i = 0; i <= 10; i++) { const x = -L * 0.8 + (i / 10) * L * 1.7; g.lineTo(x, y(x)); } g.stroke(); g.strokeStyle = 'rgba(200,150,90,0.45)'; g.lineWidth = N * 0.01; g.beginPath(); for (let i = 1; i < 11; i++) { const x = -L * 0.6 + (i / 11) * L * 1.35; g.moveTo(x, y(x)); g.lineTo(x + N * 0.07, y(x) - N * 0.09); g.moveTo(x, y(x)); g.lineTo(x + N * 0.07, y(x) + N * 0.08); } g.stroke(); }, { vars: 2 });
      V.def('lilypetal', (g, c, v, N) => { g.translate(N / 2, N / 2); const q = g.createLinearGradient(-N * 0.45, 0, N * 0.45, 0); q.addColorStop(0, '#a8926a'); q.addColorStop(0.4, V.rgba(c, 1)); q.addColorStop(1, '#ffffff'); g.fillStyle = q; g.beginPath(); g.moveTo(-N * 0.45, 0); g.bezierCurveTo(-N * 0.15, -N * 0.26, N * 0.24, -N * 0.2, N * 0.46, -N * 0.02); g.bezierCurveTo(N * 0.25, N * 0.16, -N * 0.15, N * 0.24, -N * 0.45, 0); g.fill(); g.strokeStyle = 'rgba(150,120,80,0.5)'; g.lineWidth = N * 0.02; g.beginPath(); g.moveTo(-N * 0.42, 0); g.quadraticCurveTo(0, -N * 0.04, N * 0.36, -N * 0.02); g.stroke(); });
      V.def('moth', (g, c, v, N) => { g.translate(N / 2, N / 2); const f = [1, 0.7, 0.42][v % 3]; for (const s of [-1, 1]) { g.save(); g.scale(s * f, 1); const q = g.createLinearGradient(0, 0, N * 0.45, 0); q.addColorStop(0, V.rgba(V.hot(c, 0.7), 1)); q.addColorStop(1, V.rgba(c, 0.75)); g.fillStyle = q; g.beginPath(); g.moveTo(0, -N * 0.04); g.bezierCurveTo(N * 0.16, -N * 0.4, N * 0.44, -N * 0.36, N * 0.46, -N * 0.24); g.quadraticCurveTo(N * 0.38, -N * 0.02, N * 0.1, N * 0.03); g.bezierCurveTo(N * 0.34, N * 0.04, N * 0.32, N * 0.3, N * 0.16, N * 0.32); g.quadraticCurveTo(N * 0.05, N * 0.24, 0, N * 0.08); g.fill(); g.strokeStyle = V.rgba(V.hot(c, 0.9), 0.9); g.lineWidth = N * 0.015; g.beginPath(); g.arc(N * 0.27, -N * 0.2, N * 0.055, 0, TAU); g.moveTo(N * 0.02, 0); g.lineTo(N * 0.4, -N * 0.28); g.moveTo(N * 0.03, N * 0.04); g.lineTo(N * 0.17, N * 0.26); g.stroke(); g.restore(); } g.fillStyle = V.rgba(V.hot(c, 0.85), 1); g.beginPath(); g.ellipse(0, N * 0.02, N * 0.035, N * 0.14, 0, 0, TAU); g.fill(); }, { vars: 3 });
      // one tall window's light, lying across the floor
      V.def('lancetlight', (g, c, v, N) => { const m = N / 2, pane = (x, w, y0, y1) => { g.beginPath(); g.moveTo(x - w, y1); g.lineTo(x - w, y0 + w * 1.7); g.quadraticCurveTo(x - w, y0 + w * 0.6, x, y0); g.quadraticCurveTo(x + w, y0 + w * 0.6, x + w, y0 + w * 1.7); g.lineTo(x + w, y1); g.closePath(); }; g.lineJoin = 'round'; for (const [x, w, y0, y1] of [[m - N * 0.115, N * 0.095, N * 0.24, N * 0.95], [m + N * 0.115, N * 0.095, N * 0.24, N * 0.95]]) { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, V.rgba(V.hot(c, 0.35), 0.75)); q.addColorStop(0.7, V.rgba(c, 0.4)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; pane(x, w, y0, y1); g.fill(); g.save(); g.clip(); g.globalCompositeOperation = 'destination-out'; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.lineWidth = N * 0.006; g.beginPath(); for (let k = -20; k < 40; k++) { g.moveTo(x - w, k * N * 0.045); g.lineTo(x + w, k * N * 0.045 + w * 2); g.moveTo(x - w, k * N * 0.045 + w * 2); g.lineTo(x + w, k * N * 0.045); } g.stroke(); g.restore(); } g.fillStyle = V.rgba(V.hot(c, 0.4), 0.8); for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.785; g.beginPath(); g.arc(m + Math.cos(a) * N * 0.036, N * 0.13 + Math.sin(a) * N * 0.036, N * 0.033, 0, TAU); g.fill(); } }, { size: 320 });
      V.def('votive', (g, c, v, N) => { const m = N / 2, q = g.createRadialGradient(m, m * 1.15, 0, m, m * 1.15, m * 0.8); q.addColorStop(0, V.rgba(V.hot(c, 0.7), 1)); q.addColorStop(0.3, V.rgba(c, 0.6)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.moveTo(m, 0); g.bezierCurveTo(m * 1.2, m * 0.7, m * 1.8, m * 1.1, m, N); g.bezierCurveTo(m * 0.2, m * 1.1, m * 0.8, m * 0.7, m, 0); g.fill(); });
      V.def('shroud', (g, c, v, N) => { const r = K.rng(12 + v * 9); for (let i = 0; i < 14; i++) { const x = N * (0.18 + 0.64 * r()), y = N * (0.36 + 0.28 * r()), s = N * (0.12 + 0.16 * r()), q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, V.rgba(c, 0.24)); q.addColorStop(1, V.rgba(c, 0)); g.save(); g.translate(x, y); g.scale(s * 1.5, s * 0.6); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); } }, { vars: 3 });
    }
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], MTH = (I, h) => (I.st.B ? I.st.B.mouth : [h.x, h.y - 0.5, h.z + 9]), anyWick = (I, h) => wick(I, h, (Math.random() * NC) | 0), PALE = ['#fff8ea', '#ffe2b0', '#ffc070'], TOPS = [3, 4, 8, 9, 13, 14, 18, 19, 21, 23, 25, 27];
    const rqVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const f = pass === 'solidFront'; iron(ctx, I, h, f, ''); if (!f) bell(ctx, I, ''); candles(ctx, I, h, f, 0); } },
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const f = pass === 'front'; if (!f) bell(ctx, I, 'light'); K.add(ctx); iron(ctx, I, h, f, 'light'); candles(ctx, I, h, f, 1); K.norm(ctx); } },
      { lo: 1, kind: 'glow', side: -1, at: B(6), r: 6.6, color: '#b05a14', alpha: 0.3, pulse: [0.08, 1.35] },
      // it tolls: the sound goes out level, and comes down over you
      { lo: 2, local: 1, at: MTH, rate: 7, flat: [0, 0.04], life: [1.5, 1.8], tex: 'tollwave', size: [1.3, 4.2, 5.2], alpha: [0, 0.95, 0], pick: PALE, rot: [0, TAU], when: (I) => (I.st.toll > 0.8 ? 1 : 0) },
      { lo: 2, local: 1, at: MTH, rate: 1, prewarm: 3, flat: [0, 0.04], life: [2.2, 2.8], speed: [0.9, 1.3], dir: 'down', tex: 'tollwave', size: [1.2, 3.6, 4.8], alpha: [0, 0.5, 0], pick: PALE, rot: [0, TAU] },
      { side: -1, at: MTH, shape: { k: 'ring', r: 1.5, r0: 1.4 }, rate: 70, life: [0.4, 0.8], speed: [3, 6], dir: 'out', drag: 2, tex: 'votive', stretch: 0.09, maxLen: 0.8, size: [0.05, 0.12, 0.02], alpha: [0, 1, 0], pick: PALE, when: (I) => (I.st.toll > 0.8 ? 1 : 0) },
      // the hymn, going up out of your hands
      ...[-1, 1].map((s) => ({ kind: 'beam', tex: 'stave', tile: 5.6, scroll: 1.5, seg: 18, from: (I, h) => K.hand(h, s), mid: (I, h) => [h.x + s * 6.4, h.y + 0.8, h.z + 5.2 + 0.4 * Math.sin(I.st.t * 0.9 + s)], to: (I, h) => [h.x + s * 2.6, h.y - 1.6, h.z + 15], width: [0.25, 1.5, 1.7, 0.6], color: ['#fff6e0', '#ffe0a8', '#ffb050'], alpha: [0.4, 1, 0.75, 0] })),
      { kind: 'beam', tex: 'stave', side: -1, tile: 5.6, scroll: 1.1, seg: 16, from: (I, h) => [h.x + 5, h.y - 2.6, h.z + 1.4], mid: (I, h) => [h.x, h.y - 3.4, h.z + 6.4 + 0.5 * Math.sin(I.st.t * 0.7)], to: (I, h) => [h.x - 5, h.y - 2.6, h.z + 8.6], width: [0.5, 1.4, 1.4, 0.5], color: ['#ffe0a8', '#ffc070'], alpha: [0, 0.6, 0.6, 0] },
      // off the candles
      ...TOPS.map((i, k) => ({ lo: 2, hq: k & 1, kind: 'beam', tex: 'waxsmoke', tile: 2.6, scroll: 1.3, seg: 7, from: (I, h) => { const p = wick(I, h, i); return [p[0], p[1], p[2] + 0.9]; }, to: (I, h) => { const p = wick(I, h, i); return [p[0] + 0.5 * Math.sin(I.st.t * 0.7 + i), p[1], p[2] + 3.3]; }, width: [0.2, 0.5, 0.8], color: ['#ffd0a0', '#c8b898', '#8a7a64'], alpha: [0.7, 0.4, 0] })),
      { at: anyWick, shape: { k: 'sphere', r: 0.1 }, rate: 26, life: [0.8, 1.6], speed: [0.8, 1.8], dir: 'up', spread: 0.4, tex: 'votive', size: [0.1, 0.12, 0.02], sj: [0.6, 1.4], alpha: [0, 1, 0], pick: [AMB, '#ff9a40', '#ffe0b0'] },
      { solid: 1, add: 0, at: (I, h) => cAt(I, h, (Math.random() * NC) | 0), rate: 5, prewarm: 1, life: [0.7, 1], speed: 0.1, dir: 'down', acc: [0, 0, -5], tex: 'votive', size: [0.05, 0.12, 0.1], alpha: [0, 1, 1, 0], pick: ['#f0dcb4', '#d8bc8c'] },
      { local: 1, at: (I, h) => { const p = anyWick(I, h); return [p[0], p[1], p[2] + 0.5]; }, shape: { k: 'sphere', r: 0.7 }, rate: 5, prewarm: 3, life: [2.4, 3.6], speed: [0.2, 0.6], dir: 'tan', orbit: 0.5, tex: 'moth', size: [0.14, 0.42, 0.42, 0.14], sj: [0.7, 1.2], alpha: [0, 1, 1, 0], pick: ['#ffd8a8', '#fff0d8'], rot: [-0.5, 0.5], spin: [-0.8, 0.8], twinkle: 6 },
      { at: MTH, shape: { k: 'disk', r: 1.4 }, rate: 13, prewarm: 3, life: [2.4, 3.4], speed: [2, 3], dir: 'down', spread: 0.35, tex: 'votive', size: [0.04, 0.12, 0.03], sj: [0.6, 1.5], alpha: [0, 1, 0], pick: PALE, twinkle: 3 },
      // feathers up, petals down
      { solid: 1, add: 0, local: 1, at: B(0.2), shape: { k: 'cyl', r: 5, r0: 2.4, h: 4, fy: 0.86 }, rate: 8, prewarm: 5, life: [3.4, 4.8], speed: [0.9, 1.7], dir: 'up', orbit: 0.28, tex: 'blackplume', size: [0.2, 0.6, 0.56, 0.2], sj: [0.7, 1.35], alpha: [0, 1, 1, 0], pick: ['#0c0906', '#1e1610'], rot: [0, TAU], spin: [-1, 1] },
      { solid: 1, add: 0, local: 1, at: B(8.6), shape: { k: 'cyl', r: 4.4, r0: 1.2, h: 1, fy: 0.86 }, rate: 8, prewarm: 6, life: [4, 5], speed: [1.6, 2], dir: 'down', spread: 0.25, orbit: -0.2, tex: 'lilypetal', size: [0.12, 0.28, 0.28, 0.16], sj: [0.7, 1.4], alpha: [0, 1, 1, 0], pick: ['#fff6e8', '#f0e2c8'], rot: [0, TAU], spin: [-2, 2] },
      // the floor
      { lo: 2, local: 1, at: (I, h) => [h.x + 0.7, h.y + 0.1, h.z + 0.05], flat: [0, 0], rate: 0.32, prewarm: 6, life: [4, 4.6], tex: 'lancetlight', size: [5.6, 5.7, 5.7], alpha: [0, 0.75, 0.75, 0], color: ['#ffc878'], rot: [1, 1] },
      ...[0, 1, 2, 3].map((i) => ({ lo: 1, kind: 'glow', ground: 1, at: (I, h) => rib(I, h, i, 0), r: 2.3, color: '#ff9a3a', alpha: 0.42, pulse: [0.12, 5 + i] })),
      { lo: 1, local: 1, at: B(0.3), shape: { k: 'ring', r: 4.8, r0: 3 }, rate: 4, prewarm: 4, life: [2.6, 3.8], speed: [0.1, 0.4], dir: 'up', orbit: 0.18, tex: 'shroud', size: [1.4, 2.4, 2.6], alpha: [0, 0.26, 0.2, 0], pick: ['#a8601c', '#8a4a1c'] },
      // on you
      { at: B(3), shape: { k: 'body' }, rate: 11, life: [0.8, 1.4], speed: [0.6, 1.5], dir: 'up', spread: 0.3, tex: 'votive', size: [0.05, 0.15, 0.03], alpha: [0, 1, 0], pick: PALE },
      ...[-1, 1].map((s) => ({ kind: 'trail', ribbon: 1, tex: 'waxsmoke', tile: 2.4, at: (I, h) => K.hand(h, s), time: 1, width: [0.2, 0.7, 0], color: ['#fff0dc', '#ffb860'], alpha: [0.95, 0.7, 0], when: (I) => I.st.mv })),
      ...[[2, 0.62], [3, 0.3], [1, 0.45]].map(([i, f]) => ({ lo: 2, kind: 'trail', ribbon: 1, tex: 'stave', tile: 5, at: (I, h) => rib(I, h, i, f), time: 1.5, width: [0.4, 1.3, 1.3, 0.5], color: ['#fff0d0', '#ffd090', '#ffa848'], alpha: [0.6, 1, 0.7, 0], when: (I) => I.st.mv })),
      { solid: 1, add: 0, at: B(0.4), shape: { k: 'disk', r: 1.6 }, rate: 14, life: [1.2, 2], speed: [0.6, 1.8], dir: 'up', spread: 0.7, acc: [0, 0, -1.6], tex: 'lilypetal', size: [0.12, 0.28, 0.2], sj: [0.7, 1.3], alpha: [0, 1, 1, 0], pick: ['#fff6e8', '#ead8b8'], rot: [0, TAU], spin: [-4, 4], when: (I) => I.st.mv },
    ];
    SIG.requiem = {
      parts: { PR, CND, cAt, NC, CS },
      vfx: rqVfx,
      soft: 1,
      reach: { rx: 8, up: 21, dn: 6.5, mv: 5 },
      plateZ: 15.6,
      clearSolid: 0.9,
      occlude(ctx, I, h) { bell(ctx, I, 'cut'); iron(ctx, I, h, null, 'cut'); ctx.fillStyle = '#000'; for (let i = 0; i < NC; i++) { const p = cAt(I, h, i), x = p[0], y = BY(p[1], p[2]), k = (1.05 - (i % 3) * 0.2) * CS; ctx.fillRect(x - 0.17, y - k, 0.34, k); } },
      view: { k: 0.56, y: -3.4 },
      init(I, st) { st.t = 0; st.up = 0; st.toll = 0; st.mv = 0; st.B = null; },
      tint() { return { c: [232, 214, 184], k: 0.34, e: 0.05, ol: 1.4 }; },
      light(I) { return { r: 11.5 + (I.st.toll || 0), c: '#ffc890', f: 0.5 + 0.2 * (I.st.toll || 0), g: 0.4 }; },
      update(I, dt, h) { const st = I.st; st.t += dt; st.up = K.ease(Math.min(1, st.t / 0.9)); st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5); const k = Math.abs(Math.sin(st.t * SW)); if (k > 0.985) st.toll = 1; else st.toll = Math.max(0, st.toll - dt * 0.75); st.B = frame(I, h); },
      ground(ctx, I, h) { const dk = dkn(h); ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 5.8); g.addColorStop(0, `rgba(20,12,6,${0.55 + 0.2 * dk})`); g.addColorStop(0.75, `rgba(24,14,8,${0.4 + 0.2 * dk})`); g.addColorStop(1, 'rgba(24,14,8,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 5.8, 0, TAU); ctx.fill(); ctx.restore(); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // PRISM SOVEREIGN — a bar of dark glass turns over your head and one shaft of white light falls into
  // it. Seven colours come out, and seven cut stones, one for each, go round you and catch them; every
  // stone throws its own colour on down to the ground. So everything near you is split: the rings under
  // your feet run through the rainbow, arcs of it go round you, the sparks come in three colours that
  // do not quite meet, and there is a halo with two false suns behind it all.
  // =====================================================================
  {
    const V = A.FX.V, F = K.surf, HUE = ['#ff3040', '#ff8a1a', '#ffe02a', '#2aff6a', '#2ac8ff', '#3a5cff', '#a83aff'], PRR = 1.5, PL = 2.3, NS = 7, NC = 7, CAMV = [0, C, S];
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    const PJ = (p) => [p[0], BY(p[1], p[2])], LT = nrm([-0.45, 0.4, 0.8]), dkn = (h) => (h.preview ? 0.8 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0);
    // the bar: three long faces and two ends, turning on two axes
    function prismGeo(st, h) {
      const O = [h.x, h.y - 0.8, h.bz + 8.5 + Math.sin(st.t * 0.9) * 0.16], yw = 0.72 + 0.16 * Math.sin(st.t * 0.23), tl = 0.3 + 0.08 * Math.sin(st.t * 0.31 + 1), L = nrm([Math.cos(yw), Math.sin(yw), tl]), M = nrm(cross([0, 0, 1], L)), N = cross(L, M), P = [], pl = PL * st.up, pr = PRR * st.up;
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const ph = st.t * 0.5 + (k / 3) * TAU, a = Math.cos(ph) * pr, b = Math.sin(ph) * pr; P.push([0, 1, 2].map((e) => O[e] + L[e] * pl * s + M[e] * a + N[e] * b)); }
      const Q = []; for (let k = 0; k < 3; k++) { const k2 = (k + 1) % 3, ph = st.t * 0.5 + ((k + 0.5) / 3) * TAU; Q.push({ v: [P[k], P[k2], P[3 + k2], P[3 + k]], n: [0, 1, 2].map((e) => M[e] * Math.cos(ph) + N[e] * Math.sin(ph)), k }); }
      Q.push({ v: [P[0], P[1], P[2]], n: [-L[0], -L[1], -L[2]], k: -1 }, { v: [P[3], P[4], P[5]], n: L, k: -1 }); return { O, F: Q.filter((f) => dot(f.n, CAMV) > 0) };
    }
    const poly = (ctx, v) => { ctx.beginPath(); v.forEach((p, i) => { const q = PJ(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); };
    function prism(ctx, I, mode, dk) {
      const G = I.st.G; if (!G) return; ctx.lineJoin = 'round';
      for (const f of G.F) {
        poly(ctx, f.v); if (mode === 'cut') { ctx.fill(); continue; }
        const li = cl(dot(f.n, LT)), at2 = (a, b) => lerp3(lerp3(f.v[0], f.v[1], a), lerp3(f.v[3] || f.v[2], f.v[2], a), b);
        if (mode === 'light') { // the colours in it, lying in bands along each face, and its edges
          if (f.k >= 0) for (let i = 0; i < 7; i++) { const a = 0.14 + i * 0.1 + 0.05 * Math.sin(I.st.t * 0.7 + f.k * 2.1), w = 0.088; poly(ctx, [at2(a, 0.04), at2(a + w, 0.04), at2(a + w, 0.96), at2(a, 0.96)]); ctx.fillStyle = A.rgb(HUE[i], 0.55 + 0.35 * li); ctx.fill(); }
          poly(ctx, f.v); ctx.strokeStyle = 'rgba(150,190,255,0.35)'; ctx.lineWidth = 0.22; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 0.06; ctx.stroke();
          if (f.k >= 0) { const gp = ((I.st.t * 0.3 + f.k * 0.37) % 1.9) - 0.3; if (gp > 0 && gp < 0.86) { poly(ctx, [at2(0, gp), at2(1, gp + 0.05), at2(1, gp + 0.12), at2(0, gp + 0.07)]); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill(); } } continue;
        }
        const a = PJ(f.v[0]), b = PJ(f.v[1]), g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]), c0 = A.toHex(A.mix('#0a1024', '#8aa2d8', li * 0.8)), c1 = A.toHex(A.mix('#080c1c', '#3e5488', li)); g.addColorStop(0, c0); g.addColorStop(0.18, c1); g.addColorStop(0.8, '#0a0e20'); g.addColorStop(1, c0); ctx.fillStyle = f.k < 0 ? c1 : g; ctx.fill();
      }
    }
    // a stone cut to six sides and pointed both ends: c centre, a axis, hh/hb up and down, rr girth
    function stone(c, a0, hh, hb, rr, sa) { const a = nrm(a0), b1 = nrm(cross(a, [0.3, 1, 0.1])), b2 = cross(a, b1), R = [], R2 = []; for (let k = 0; k < 6; k++) { const q = sa + (k / 6) * TAU, x = Math.cos(q) * rr, y = Math.sin(q) * rr; R.push([0, 1, 2].map((e) => c[e] + b1[e] * x + b2[e] * y + a[e] * hh * 0.32)); R2.push([0, 1, 2].map((e) => c[e] + b1[e] * x * 0.86 + b2[e] * y * 0.86 - a[e] * hb * 0.35)); } return { c, T: [0, 1, 2].map((e) => c[e] + a[e] * hh), B: [0, 1, 2].map((e) => c[e] - a[e] * hb), R, R2 }; }
    function drawStone(ctx, g, col, mode) {
      const { c, T, B, R, R2 } = g; ctx.lineJoin = 'round';
      for (let k = 0; k < 6; k++) { const j = (k + 1) % 6; for (const f of [[T, R[k], R[j]], [R[k], R[j], R2[j], R2[k]], [B, R2[j], R2[k]]]) {
        let n = cross(sub(f[1], f[0]), sub(f[2], f[0])); const m = [0, 1, 2].map((e) => (f[0][e] + f[1][e] + f[2][e]) / 3); if (dot(n, sub(m, c)) < 0) n = n.map((q) => -q); n = nrm(n); if (dot(n, CAMV) <= 0) continue;
        poly(ctx, f); if (mode === 'cut') { ctx.fill(); continue; } if (mode === 'light') { ctx.stroke(); continue; }
        const li = cl(dot(n, LT)); ctx.fillStyle = A.toHex(li < 0.6 ? A.mix(A.mix('#04050a', col, 0.16), A.mix('#04050a', col, 0.62), li / 0.6) : A.mix(A.mix('#04050a', col, 0.62), '#ffffff', (li - 0.6) * 1.1)); ctx.fill();
      } }
    }
    function stones(ctx, I, h, front, mode) {
      const st = I.st; if (!st.CR) return; const L = []; st.CR.forEach((g, i) => L.push([g, HUE[i]])); st.SH.forEach((g) => L.push([g, '#c8d8ff'])); L.sort((a, b) => a[0].c[1] - b[0].c[1]);
      for (const [g, c] of L) { if (front !== null && (g.c[1] > h.y) !== front) continue; if (mode === 'light') { ctx.strokeStyle = A.rgb(V.hot(c, 0.55), 0.75); ctx.lineWidth = 0.045; } drawStone(ctx, g, c, mode); }
    }
    // ---- the pieces its effects are made of
    const rgbHue = (f) => { const x = Math.min(5.999, Math.max(0, f * 6)), i = Math.floor(x); return A.mix(HUE[i], HUE[i + 1], x - i); };
    {
      // one colour with the dark lines in it that every star leaves
      V.band('fraunhofer', 11, (g, w, N, c, i) => { const q = g.createLinearGradient(0, -N * 0.36, 0, N * 0.36); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.35, V.rgba(c, 0.85)); q.addColorStop(0.5, V.rgba(V.hot(c, 0.55), 1)); q.addColorStop(0.65, V.rgba(c, 0.85)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.globalAlpha = 0.55; g.fillRect(-w / 2, -N * 0.36, w + 0.5, N * 0.72); g.globalAlpha = 1; let x = -w / 2; for (let k = 0; k < 4; k++) { const l = w * (0.12 + 0.2 * A.hash(i * 4 + k)); g.fillRect(x, -N * 0.36, Math.min(l, w / 2 - x) + 0.3, N * 0.72); x += l + w * (0.02 + 0.03 * A.hash(i * 7 + k)); if (x > w / 2) break; } }, { size: 176 });
      // all seven, side by side
      V.band('sevenfold', 6, (g, w, N, c, i) => { for (let k = 0; k < 21; k++) { const f = k / 20, y = (f - 0.5) * N * 0.76 + Math.sin((i / 6) * TAU + k) * N * 0.006, a = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin((i / 6) * TAU * (1 + (k % 3)) + k * 2.3), 1.5); g.fillStyle = V.rgba(V.hot(rgbHue(f), k % 3 ? 0 : 0.35), a); g.fillRect(-w / 2, y, w + 0.5, N * (k % 3 ? 0.022 : 0.012)); } }, { size: 144 });
      // rings where two flat glasses nearly touch: closer and closer, each one the whole rainbow
      V.def('newtons', (g, c, v, N) => { const m = N / 2; g.translate(m, m); for (let k = 0; k < 230; k++) { const f = k / 230, r = Math.sqrt(f) * m * 0.97, ph = (f * 8.5) % 1, a = Math.pow(Math.sin(Math.PI * ph), 1.2) * cl((1 - f) * 7) * cl(f * 14) * (1 - 0.35 * f); g.strokeStyle = V.rgba(rgbHue(ph), 0.85 * a); g.lineWidth = (Math.sqrt((k + 1.4) / 230) - Math.sqrt(f)) * m + 0.7; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); } }, { size: 320 });
      // light through old glass: a net of bright lines whose colours have slipped apart
      V.def('refracted', (g, c, v, N) => { const im = g.createImageData(N, N), D = im.data, G = 6, P = [], r = K.rng(4 + v * 9); for (let i = 0; i < G * G; i++) P.push([r(), r()]); const e = (x, y) => { let a = 9, b = 9; const X = Math.floor(x * G), Y = Math.floor(y * G); for (let ox = -1; ox < 2; ox++) for (let oy = -1; oy < 2; oy++) { const cx = X + ox, cy = Y + oy, p = P[((cy + G * 2) % G) * G + ((cx + G * 2) % G)], dx = (cx + p[0]) / G - x, dy = (cy + p[1]) / G - y, d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return Math.exp(-Math.pow((b - a) / 0.017, 2) * 0.6); }; const E = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, w = y / N; E[y * N + x] = e(u + 0.02 * Math.sin(w * TAU * 2), w + 0.02 * Math.sin(u * TAU * 2)); } const s = Math.round(N * 0.017); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const R = Math.hypot(x / N - 0.5, y / N - 0.5) * 2, k = cl((1 - R) * 3.4), a = [x + s, x, x - s].map((q) => E[y * N + ((q + N) % N)]), mx = Math.max(a[0], a[1], a[2]), j = (y * N + x) * 4; if (mx < 0.03) continue; D[j] = (a[0] / mx) * 255; D[j + 1] = (a[1] / mx) * 235; D[j + 2] = Math.min(255, (a[2] / mx) * 255 + 40); D[j + 3] = 255 * mx * k; } g.putImageData(im, 0, 0); }, { vars: 2, size: 176 });
      // a piece of a rainbow, one end sharp and the other worn away
      V.def('rainarc', (g, c, v, N) => { const m = N / 2; g.translate(m, m); if (v) g.rotate(2.6); const L = v ? 1.7 : 2.3; for (let k = 0; k < 14; k++) { const f = k / 13, r = m * (0.96 - 0.17 * f); for (let j = 0; j < 26; j++) { const u = j / 26; g.strokeStyle = V.rgba(rgbHue(f), 0.9 * Math.pow(1 - u, 1.3) * cl(u * 9 + 0.2)); g.lineWidth = m * 0.0155; g.beginPath(); g.arc(0, 0, r, u * L, (u + 1 / 26) * L + 0.012); g.stroke(); } } }, { vars: 2, size: 288 });
      // the halo ice makes round the sun, and the two suns that are not there
      V.def('sundogs', (g, c, v, N) => { const m = N / 2; g.translate(m, m); for (let k = 0; k < 26; k++) { const f = k / 25; for (let j = 0; j < 60; j++) { const a = (j / 60) * TAU, d = Math.pow(Math.abs(Math.cos(a)), 14); g.strokeStyle = V.rgba(f < 0.5 ? rgbHue(f * 1.5) : A.mix(rgbHue(0.75), '#ffffff', (f - 0.5) * 1.2), (0.32 + 0.68 * d) * Math.pow(1 - f, 0.9)); g.lineWidth = m * 0.0085; g.beginPath(); g.arc(0, 0, m * (0.7 + 0.2 * f), a - 0.056, a + 0.056); g.stroke(); } } for (const s of [-1, 1]) { const q = g.createRadialGradient(s * m * 0.72, 0, 0, s * m * 0.72, 0, m * 0.24); q.addColorStop(0, 'rgba(255,255,255,0.95)'); q.addColorStop(0.3, 'rgba(255,220,170,0.45)'); q.addColorStop(1, 'rgba(120,160,255,0)'); g.save(); g.scale(1, 0.7); g.fillStyle = q; g.fillRect(-m, -m, N, N); g.restore(); } }, { size: 288 });
      // a spark in three colours that do not quite meet
      V.def('trisplit', (g, c, v, N) => { g.translate(N / 2, N / 2); g.globalCompositeOperation = 'lighter'; const d = (x, y, q) => { g.fillStyle = q; g.beginPath(); g.moveTo(x, y - N * 0.36); g.quadraticCurveTo(x + N * 0.03, y - N * 0.03, x + N * 0.2, y); g.quadraticCurveTo(x + N * 0.03, y + N * 0.03, x, y + N * 0.36); g.quadraticCurveTo(x - N * 0.03, y + N * 0.03, x - N * 0.2, y); g.quadraticCurveTo(x - N * 0.03, y - N * 0.03, x, y - N * 0.36); g.fill(); }; d(-N * 0.13, N * 0.03, 'rgb(255,40,60)'); d(0, 0, 'rgb(40,255,110)'); d(N * 0.13, -N * 0.03, 'rgb(60,90,255)'); });
      // the smear a hung crystal throws on a wall
      V.def('smear', (g, c, v, N) => { for (let k = 0; k < 40; k++) { const f = k / 39, x = N * (0.06 + 0.88 * f), h = N * 0.16 * Math.sqrt(Math.sin(Math.PI * (0.05 + 0.9 * f))); const q = g.createLinearGradient(0, N / 2 - h, 0, N / 2 + h), z = rgbHue(1 - f); q.addColorStop(0, V.rgba(z, 0)); q.addColorStop(0.5, V.rgba(V.hot(z, 0.25), 1)); q.addColorStop(1, V.rgba(z, 0)); g.fillStyle = q; g.fillRect(x, N / 2 - h, N * 0.026, h * 2); } });
      V.def('whiteshaft', (g, c, v, N) => { const q = g.createLinearGradient(0, 0, 0, N); for (const [p, a] of [[0, 0], [0.3, 0.12], [0.42, 0.7], [0.5, 1], [0.58, 0.7], [0.7, 0.12], [1, 0]]) q.addColorStop(p, V.rgba(V.hot(c, 0.7), a)); g.fillStyle = q; g.fillRect(0, 0, N, N); });
    }
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], PO = (I, h) => (I.st.G ? I.st.G.O : [h.x, h.y - 0.8, h.z + 10.6]), W = ['#ffffff'];
    const crys = (i) => (I, h) => (I.st.CR ? I.st.CR[i].c : [h.x, h.y, h.z + 6]), tip = (i) => (I, h) => (I.st.CR ? I.st.CR[i].B : [h.x, h.y, h.z + 5]), land = (i) => (I, h) => { const a = I.st.dir + (i / NC) * TAU; return [h.x + Math.cos(a) * 5.1, h.y + Math.sin(a) * 4.2, h.z]; };
    const psVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const f = pass === 'solidFront'; stones(ctx, I, h, f, ''); if (!f) prism(ctx, I, ''); } },
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { K.add(ctx); const f = pass === 'front'; if (f) stones(ctx, I, h, true, 'light'); else { ctx.save(); if (I.st.G) for (const q of I.st.G.F) { ctx.beginPath(); ctx.rect(h.x - 20, BY(h.y, h.z) - 30, 40, 50); q.v.forEach((p, i) => { const s = PJ(p); i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); }); ctx.closePath(); ctx.clip('evenodd'); } stones(ctx, I, h, false, 'light'); ctx.restore(); prism(ctx, I, 'light', dkn(h)); } K.norm(ctx); } },
      { lo: 1, kind: 'glow', side: -1, at: B(7.5), r: 7.4, color: '#6a7ac8', alpha: 0.26 },
      { lo: 2, kind: 'glow', side: -1, at: PO, tex: 'sundogs', r: 4.7, color: '#ffffff', alpha: 0.75, pulse: [0.07, 0.8] },
      // white in
      { side: -1, kind: 'beam', tex: 'whiteshaft', tile: 9, scroll: 2, seg: 6, from: (I, h) => { const p = PO(I, h); return [p[0] - 2.6, p[1], p[2] + 5.4]; }, to: PO, width: [0.5, 0.85, 0.7], color: ['#ffffff', '#eaf0ff', '#ffffff'], alpha: [0, 0.75, 1] },
      { side: -1, at: PO, shape: { k: 'point' }, rate: 13, life: [0.3, 0.6], tex: 'trisplit', size: [0.2, 1.5, 0.2], sj: [0.5, 1.3], alpha: [0, 1, 0], color: W, rot: [-0.2, 0.2] },
      // seven out, one to each stone, and on to the ground
      ...HUE.map((c, i) => ({ kind: 'beam', tex: 'fraunhofer', tile: 5, scroll: 3.4, seg: 6, from: PO, to: crys(i), width: [0.35, 0.95, 1.1], color: ['#ffffff', c, c], alpha: [0.8, 1, 1] })),
      ...HUE.map((c, i) => ({ kind: 'beam', tex: 'fraunhofer', tile: 5, scroll: 3.4, seg: 6, from: tip(i), to: land(i), width: [0.7, 1.4, 2.1], color: [V.hot(c, 0.3), c, c].map((q) => (Array.isArray(q) ? A.toHex(q) : q)), alpha: [0.95, 0.7, 0.3] })),
      ...HUE.map((c, i) => ({ at: land(i), shape: { k: 'disk', r: 0.9 }, rate: 5, life: [0.6, 1.1], tex: 'smear', flat: [0, 0], size: [0.3, 1, 1.1], sj: [0.6, 1.3], alpha: [0, 0.8, 0], color: W, rot: [0, TAU] })),
      // under you
      { lo: 2, local: 1, at: B(0.05), flat: [0, 0], rate: 0.3, prewarm: 6, life: [3.9, 4.3], tex: 'newtons', size: [4.5, 4.7, 4.9], alpha: [0, 0.9, 0.9, 0], color: W },
      { lo: 2, local: 1, at: B(0.07), flat: [0, 0], rate: 0.4, prewarm: 5, life: [2.8, 3.6], tex: 'refracted', size: [4.6, 4.9, 5.1], alpha: [0, 0.42, 0.42, 0], color: W, rot: [0, TAU], spin: [-0.16, 0.16] },
      // arcs of it, going round
      { lo: 2, local: 1, at: B(5), flat: [0.1, 0.8], rate: 1.9, prewarm: 1, life: [1, 1.5], tex: 'rainarc', size: [2.8, 4.6, 5.1], alpha: [0, 1, 0], color: W, spin: [2.2, 3.4], rot: [0, TAU] },
      { kind: 'orbit', n: 2, speeds: [1.25, -1], speed: 1, r: [5, 4], tilts: [0.5, -0.6], yaws: [0.8, 2.5], at: B(5.6), bob: 0.4, trail: { ribbon: 1, tex: 'sevenfold', tile: 6, time: 1.5, width: [0.25, 1, 0.9, 0.2], color: ['#ffffff', '#ffffff'], alpha: [1, 0.7, 0.3, 0] } },
      // loose light
      { local: 1, at: B(0.4), shape: { k: 'cyl', r: 5.5, r0: 1.8, h: 11 }, rate: 24, prewarm: 2, life: [0.6, 1.3], speed: [0.1, 0.5], dir: 'up', orbit: 0.3, tex: 'trisplit', size: [0.05, 0.5, 0.05], sj: [0.4, 1.5], alpha: [0, 1, 0], color: W, rot: [-0.3, 0.3] },
      { side: -1, at: PO, shape: { k: 'sphere', r: 1 }, rate: 17, life: [0.7, 1.3], speed: [3, 6], dir: 'out', drag: 0.6, tex: 'smear', stretch: 0.12, maxLen: 0.9, size: [0.1, 0.24, 0.12], sj: [0.6, 1.5], alpha: [0, 1, 0], color: W },
      { at: B(3), shape: { k: 'body' }, rate: 13, life: [0.5, 1], speed: [0.6, 1.8], dir: 'up', spread: 0.4, tex: 'trisplit', size: [0.04, 0.34, 0.04], sj: [0.6, 1.4], alpha: [0, 1, 0], color: W },
      ...[-1, 1].map((s) => ({ kind: 'trail', ribbon: 1, tex: 'sevenfold', tile: 3, at: (I, h) => K.hand(h, s), time: 0.9, width: [0.25, 0.75, 0], color: ['#ffffff', '#ffffff'], alpha: [1, 0.8, 0] })),
      { at: B(0.08), shape: { k: 'disk', r: 1.6 }, flat: [0, 0], rate: 14, life: [1, 1.8], tex: 'smear', size: [0.3, 0.95, 0.9], sj: [0.6, 1.4], alpha: [0, 0.95, 0.7, 0], color: W, rot: [0, TAU], when: (I) => I.st.mv },
    ];
    SIG.prismsovereign = {
      parts: { HUE, stone, drawStone },
      vfx: psVfx,
      soft: 1,
      reach: { rx: 8, up: 21, dn: 6.5, mv: 5 },
      plateZ: 15.6,
      clearSolid: 0.8,
      occlude(ctx, I, h) { ctx.fillStyle = '#000'; prism(ctx, I, 'cut'); stones(ctx, I, h, null, 'cut'); },
      view: { k: 0.55, y: -3.8 },
      init(I, st) { st.t = 0; st.up = 0; st.dir = 0.3; st.G = null; st.CR = null; st.SH = null; st.mv = 0; },
      tint() { return { c: [214, 224, 255], k: 0.26, e: 0.06, ol: 1.3 }; },
      light() { return { r: 13, c: '#e8eeff', f: 0.75, g: 0.4 }; },
      update(I, dt, h) {
        const st = I.st, t = (st.t += dt); st.up = K.ease(Math.min(1, t / 0.9)); st.dir += dt * 0.34; st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5); st.G = prismGeo(st, h); const hd = K.head(h, 0.75);
        st.CR = HUE.map((c, i) => { const a = st.dir + (i / NC) * TAU, ca = Math.cos(a), sa = Math.sin(a), r = 4.7 * (0.3 + 0.7 * st.up); return stone([h.x + ca * r, h.y + sa * r * 0.84, h.z + 4.7 + 0.35 * Math.sin(t * 1.1 + i * 1.8)], [-ca * 0.25, -sa * 0.25, 1], 1.15, 1.15, 0.46, t * 0.8 + i); });
        st.SH = []; for (let i = 0; i < NS; i++) { const a = -st.dir * 1.5 + (i / NS) * TAU, ca = Math.cos(a), sa = Math.sin(a); st.SH.push(stone([hd[0] + ca * 1.35, hd[1] + sa * 1.35, hd[2] + 0.35 + 0.1 * Math.sin(t * 1.6 + i)], [ca * 0.42, sa * 0.42, 1], i & 1 ? 0.7 : 1, 0.3, 0.2, i)); }
      },
      ground(ctx, I, h) { const dk = dkn(h); ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 6.3); g.addColorStop(0, `rgba(8,10,24,${0.5 + 0.15 * dk})`); g.addColorStop(0.75, `rgba(8,10,24,${0.36 + 0.15 * dk})`); g.addColorStop(1, 'rgba(8,10,24,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 6.3, 0, TAU); ctx.fill(); ctx.restore(); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // CRIMSON ECLIPSE — the red moon is over the sun and is not going to move. It hangs behind your head,
  // black, cratered, lit only at the rim, with the corona combed out from behind it and one bead of the
  // sun still showing at its edge. From its rim a cone of red light comes down and closes round you, and
  // inside the cone it is night. Everything under it turns to crescents: the light on the ground, the
  // blades that go round you, and a ring of small moons, each one a day further on than the last.
  // =====================================================================
  {
    const V = A.FX.V, F = K.surf, MR = 1.95, CAM = [0, C, S], CPL = V.plane(CAM), NM = 9, EV = Math.PI, RED = '#ff2238';
    const dkn = (h) => (h.preview ? 0.8 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0);
    const MO = (I, h) => (I.st && I.st.M) || [h.x, h.y - 1.4, h.z + 10.6];
    const rim = (I, h, a, k) => { const c = MO(I, h), r = MR * k; return [c[0] + (CPL[0][0] * Math.cos(a) + CPL[1][0] * Math.sin(a)) * r, c[1] + (CPL[0][1] * Math.cos(a) + CPL[1][1] * Math.sin(a)) * r, c[2] + (CPL[0][2] * Math.cos(a) + CPL[1][2] * Math.sin(a)) * r]; };
    const bead = (I, h, k = 1) => rim(I, h, I.st.ba, k);
    // the moon: near black, seas and craters, red creeping in all round the edge
    const MOON = (n = 260) => F.tex(n === 260 ? 'cemoon' : 'cemoon' + n, n, n, (u, v) => {
      const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return null; const z = Math.sqrt(1 - r * r), k = 1 / (0.6 + z), n = F.fbm(x * k * 2.2 + 7, y * k * 2.2 + 4, 3, 4), m = F.ridge(x * k * 3.4 + 2, y * k * 3.4 + 8, 6, 3); let q = 0.1 + 0.26 * n + 0.08 * m;
      for (let i = 0; i < 16; i++) { const a = A.hash(i * 4.4) * TAU, d = Math.sqrt(A.hash(i * 2.6)) * 0.86, s = 0.05 + 0.13 * A.hash(i * 6.2) * (1 - d * 0.4), e = Math.hypot(x - Math.cos(a) * d, y - Math.sin(a) * d) / s; if (e < 1.35) q += e < 0.82 ? -0.07 : 0.13 * Math.exp(-Math.pow((e - 1) / 0.16, 2)) * (0.6 + 0.4 * Math.sin(Math.atan2(y - Math.sin(a) * d, x - Math.cos(a) * d) + 0.8)); }
      const e = Math.pow(1 - z, 2.6); return [14 + q * 92 + e * 230, 3 + q * 20 + e * 34, 8 + q * 26 + e * 44, cl((1 - r) * 40)];
    });
    function moon(ctx, I, h, al = 1) { const c = MO(I, h), r = MR * I.st.up; ctx.save(); ctx.translate(c[0], BY(c[1], c[2])); ctx.rotate(I.t * 0.03); ctx.globalAlpha = al; ctx.drawImage(MOON(), -r, -r, r * 2, r * 2); ctx.restore(); }
    // a small moon at phase p (0 new, 1 full, going round)
    const PHASE = (n) => F.tex('cephase' + n, 72, 72, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return null; const z = Math.sqrt(1 - r * r), a = (n / NM) * TAU, l = cl((Math.sin(a) * x - Math.cos(a) * z) * 2.2 + 0.08), q = 0.7 + 0.5 * F.noise(x * 4 + n, y * 4 + 3, z * 3), e = Math.pow(1 - z, 2); return [22 + l * 245 * q + e * 60, 5 + l * l * 120 * q + e * 6, 10 + l * l * 110 * q + e * 12, cl((1 - r) * 16)]; });
    const ring = (I, h, i) => { const a = (i / NM) * TAU + I.t * 0.34, R = 4.8 * (0.3 + 0.7 * I.st.up), tl = 0.34, x = Math.cos(a) * R, y = Math.sin(a) * R; return [h.x + x * Math.cos(tl) * 1, h.y + y * 0.84, h.z + 3.9 - x * Math.sin(tl) + 0.15 * Math.sin(I.t * 1.2 + i)]; };
    function moons(ctx, I, h, front) { for (let i = 0; i < NM; i++) { const p = ring(I, h, i); if ((p[1] >= h.y) !== front) continue; const r = 0.5 + 0.1 * Math.cos((i / NM) * TAU), x = p[0], y = BY(p[1], p[2]); ctx.drawImage(PHASE(i), x - r, y - r, r * 2, r * 2); } }
    function rimLight(ctx, I, h, pass) {
      const dk = dkn(h); K.add(ctx);
      if (pass === 'back') { const c = MO(I, h), x = c[0], y = BY(c[1], c[2]), r = MR * I.st.up, b = I.st.ba; ctx.globalAlpha = 0.55 * dk; ctx.drawImage(MOON(), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; ctx.lineCap = 'round'; for (const [w, q, al] of [[0.3, RED, 0.4], [0.1, '#ff8a8a', 0.8], [0.04, '#ffffff', 0.7]]) { ctx.strokeStyle = A.rgb(q, al); ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, r * 1.0, 0, TAU); ctx.stroke(); }
        // the last of the sun, broken into beads by the mountains
        for (let i = 0; i < 9; i++) { const a = b + (i - 4) * 0.105, k = Math.pow(1 - Math.abs(i - 4) / 5, 1.6) * (0.75 + 0.25 * Math.sin(I.t * 7 + i * 2)); K.glow(ctx, '#fff0e8', x + Math.cos(a) * r, y + Math.sin(a) * r, 0.16 + 0.42 * k, 0.95); } }
      for (let i = 0; i < NM; i++) { const p = ring(I, h, i); if ((p[1] >= h.y) !== (pass === 'front')) continue; ctx.globalAlpha = 0.5 * dk; const r = 0.5 + 0.1 * Math.cos((i / NM) * TAU), x = p[0], y = BY(p[1], p[2]); ctx.drawImage(PHASE(i), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; } K.norm(ctx);
    }
    // ---- the pieces its effects are made of
    {
      // the corona as it really looks: fine hair, combed out along the field, longer in a few places
      V.flip('coronal', 2, 300, (u, v, t, o, i) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1 || r < 0.27) return; const a = Math.atan2(y, x) + (r - 0.3) * 0.35 * Math.sin(3 * Math.atan2(y, x) + i), ca = Math.cos(a), sa = Math.sin(a), h1 = 1 - Math.abs(F.noise(ca * 16 + 20, sa * 16 + 20, r * 1.2 + i * 5) * 2 - 1), h2 = 1 - Math.abs(F.noise(ca * 7 + 9, sa * 7 + 9, r * 1.6 + i * 3) * 2 - 1), L = 0.14 + 0.5 * Math.pow(F.noise(ca * 1.7 + 4, sa * 1.7 + 4, i * 7 + 1), 1.6), d = Math.exp(-(r - 0.3) / L), k = d * (0.25 + 1.1 * Math.pow(h1, 4) + 0.7 * Math.pow(h2, 3)); o[0] = 0.1 + 0.75 * d * d; o[1] = cl(k) * cl((1 - r) * 5); }, undefined, 1);
      const cres = (g, r, k, w = 0.3) => { g.beginPath(); g.arc(0, 0, r, -EV * 0.5 * k, EV * 0.5 * k); const e = EV * 0.5 * k, x = Math.cos(e) * r, y = Math.sin(e) * r; g.quadraticCurveTo(r * (1 - w) * 1.05, 0, x, -y); g.closePath(); };
      V.def('crescent', (g, c, v, N) => { g.translate(N * 0.3, N / 2); for (const [k, a, h] of [[1.08, 0.3, 0], [1, 1, 0.45]]) { g.fillStyle = V.rgba(V.hot(c, h), a); cres(g, N * 0.42 * k, 1.05 + 0.1 * v); g.fill(); } }, { vars: 2 });
      // a moon's edge as a blade: one long crescent and its two fainter echoes
      V.def('scythe', (g, c, v, N) => { const m = N / 2; g.translate(m, m); if (v) g.rotate(2); for (const [r, w, al, rot] of [[0.93, 0.2, 1, 0], [0.78, 0.13, 0.55, -0.4], [0.66, 0.08, 0.3, -0.8]]) { g.save(); g.rotate(rot); const q = g.createRadialGradient(0, 0, m * (r - w), 0, 0, m * r); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.75, V.rgba(c, 0.8 * al)); q.addColorStop(1, V.rgba(V.hot(c, 0.75), al)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, m * r, -1.35, 1.35); g.bezierCurveTo(m * (r - w) * 0.75, m * r * 0.55, m * (r - w) * 0.75, -m * r * 0.55, Math.cos(1.35) * m * r, -Math.sin(1.35) * m * r); g.closePath(); g.fill(); g.restore(); } }, { vars: 2, size: 288 });
      V.band('phases', 6, (g, w, N, c, i) => { const r = N * 0.2, a = (i / 6) * TAU; g.fillStyle = V.rgba(c, 0.28); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.strokeStyle = V.rgba(V.hot(c, 0.2), 0.8); g.lineWidth = N * 0.02; g.stroke(); g.fillStyle = V.rgba(V.hot(c, 0.55), 1); g.beginPath(); g.arc(0, 0, r, -EV / 2, EV / 2); g.ellipse(0, 0, Math.abs(Math.cos(a)) * r, r, 0, EV / 2, -EV / 2, Math.cos(a) > 0); g.closePath(); g.fill(); g.fillStyle = V.rgba(c, 0.8); g.fillRect(w * 0.42, -N * 0.02, w * 0.16, N * 0.04); }, { size: 180 });
      // the edge of a shadow: a hard line, and the soft half-dark beside it
      V.band('penumbra', 4, (g, w, N, c, i) => { for (let k = 0; k < 16; k++) { const f = k / 15; g.fillStyle = V.rgba(c, 0.55 * Math.pow(1 - f, 1.8) * (0.75 + 0.25 * Math.sin(k * 2.1))); g.fillRect(-w / 2, -N * 0.3 + f * N * 0.62, w + 0.5, N * 0.045); } for (const [y, z, a, q] of [[0.36, 0.13, 0.4, 0], [0.34, 0.085, 0.9, 0.35]]) { g.fillStyle = V.rgba(V.hot(c, q), a); g.fillRect(-w / 2, -N * y, w + 0.5, N * z); } }, { size: 96 });
      V.def('sunbead', (g, c, v, N) => { const m = N / 2, q = g.createRadialGradient(m, m, 0, m, m, m); q.addColorStop(0, '#ffffff'); q.addColorStop(0.16, V.rgba(V.hot(c, 0.8), 1)); q.addColorStop(0.4, V.rgba(c, 0.5)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.fillRect(0, 0, N, N); g.strokeStyle = V.rgba(V.hot(c, 0.4), 0.6); g.lineWidth = N * 0.02; g.beginPath(); g.arc(m, m, m * 0.5, 0, TAU); g.stroke(); });
      V.def('mooncrumb', (g, c, v, N) => { const r = K.rng(21 + v * 7), P = []; for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + r() * 0.5, d = N * (0.26 + 0.2 * r()); P.push([N / 2 + Math.cos(a) * d, N / 2 + Math.sin(a) * d]); } const path = () => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); }; path(); g.fillStyle = V.rgba(c, 1); g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(255,90,90,0.35)'; g.beginPath(); g.arc(N * 0.3, N * 0.24, N * 0.3, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,0.4)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(N * (0.3 + 0.4 * r()), N * (0.35 + 0.4 * r()), N * (0.03 + 0.05 * r()), 0, TAU); g.fill(); } g.restore(); path(); g.strokeStyle = 'rgba(255,60,70,0.7)'; g.lineWidth = N * 0.03; g.stroke(); }, { vars: 3 });
      // the ripples of light and dark that run over the ground just before
      V.flip('shadowband', 2, 256, (u, v, t, o, i) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return; const w = Math.sin(y * 34 + 2.6 * F.noise(x * 2.4 + 3, y * 2.4 + 7, i * 4) * TAU * 0.6 + x * 3), k = Math.pow(cl(w), 5); o[0] = 0.1 + 0.3 * k; o[1] = k * cl((1 - r) * 3) * cl(r * 3.2 - 0.5) * 0.9; }, undefined, 1);
      V.def('prominent', (g, c, v, N) => { const r = K.rng(9 + v * 7); g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const h = N * (0.3 + 0.55 * r()), w = N * (0.12 + 0.3 * r()), x = N * (0.12 + 0.12 * r()), y = N / 2 + (r() - 0.5) * N * 0.2; V.lit(g, c, N * (0.008 + 0.014 * r()), 0.8, (p) => { p.moveTo(x, y - w / 2); p.bezierCurveTo(x + h, y - w * 0.8, x + h, y + w * 0.8, x, y + w / 2); }); } }, { vars: 3, size: 128 });
    }
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], REDS = ['#ff2238', '#ff5a4a', '#d0102c'];
    const ceVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const f = pass === 'solidFront'; if (!f) moon(ctx, I, h); moons(ctx, I, h, f); } },
      { on: 1, kind: 'draw', draw: rimLight },
      { lo: 1, kind: 'glow', side: -1, at: MO, r: 8, color: '#c00a20', alpha: 0.42, pulse: [0.05, 0.9] },
      // the corona, two combings of it sliding over one another
      { lo: 2, kind: 'glow', side: -1, at: MO, tex: 'coronal', v: 0, r: 5.8, spin: 0.03, color: '#ff2a38', alpha: 1, pulse: [0.03, 1.1] },
      { lo: 2, kind: 'glow', side: -1, at: MO, tex: 'coronal', v: 1, r: 5, spin: -0.045, color: '#ff7a5a', alpha: 0.75, pulse: [0.04, 1.6] },
      { local: 1, side: -1, at: (I, h) => rim(I, h, Math.random() * TAU, 0.98), shape: { k: 'point' }, rate: 5, prewarm: 2, life: [1.4, 2.2], speed: 0.02, dir: (I, h) => [0, 0, 1], tex: 'prominent', size: [0.1, 0.55, 0.6], sj: [0.7, 1.4], alpha: [0, 1, 0.8, 0], pick: ['#ff4a5a', '#ff2238'], rot: [0, TAU], spin: [-0.2, 0.2] },
      // the bead
      { kind: 'glow', side: -1, at: (I, h) => bead(I, h, 1.02), tex: 'sunbead', r: 1.5, color: '#ffc8a8', alpha: 1, pulse: [0.14, 3.1] },
      { side: -1, at: (I, h) => bead(I, h, 1.05), shape: { k: 'point' }, rate: 14, life: [0.6, 1.2], speed: [1, 4.5], dir: (I, h) => { const a = bead(I, h, 1), c = MO(I, h); return [a[0] - c[0], a[1] - c[1], a[2] - c[2]].map((q) => q / MR); }, spread: 0.6, drag: 1, tex: 'sunbead', size: [0.12, 0.26, 0.04], sj: [0.5, 1.6], alpha: [1, 1, 0], pick: ['#ffd8c0', '#ff6a5a'] },
      // the cone, and the dark inside it
      ...Array.from({ length: 10 }, (_, i) => ({ hq: i & 1, kind: 'beam', tex: 'penumbra', tile: 5, scroll: 1.6, seg: 8, from: (I, h) => rim(I, h, (i / 10) * TAU + I.t * 0.13, 1.0), to: (I, h) => { const a = (i / 10) * TAU + I.t * 0.13; return [h.x + Math.cos(a) * 4.8, h.y + Math.sin(a) * 4, h.z]; }, width: [0.4, 1.1, 1.8], color: ['#ff5a4a', '#ff2238', '#c01028'], alpha: [0.85, 0.55, 0.7] })),
      { lo: 2, local: 1, at: B(0.06), flat: [0, 0], rate: 0.6, prewarm: 4, life: [2.8, 3.6], tex: 'shadowband', size: [4.9, 5.1, 5.2], alpha: [0, 0.8, 0.8, 0], pick: ['#ff3a4a', '#e01a34'], rot: [0, TAU], spin: [-0.25, 0.25] },
      // under it the light falls in crescents, all the same way up
      { local: 1, at: B(0.07), shape: { k: 'disk', r: 4.9 }, flat: [0, 0], yaw: 0, rate: 26, prewarm: 2, life: [1.4, 2.4], tex: 'crescent', size: [0.2, 0.46, 0.46, 0.2], sj: [0.5, 1.5], alpha: [0, 1, 1, 0], pick: ['#ff6a4a', '#ffb090', '#ff2a3c'], rot: [0.5, 0.75] },
      // blades of it, going round
      { lo: 2, local: 1, at: B(3.4), flat: [0.1, 0.75], rate: 1.7, prewarm: 1, life: [0.9, 1.3], tex: 'scythe', size: [2.8, 4.5, 5.1], alpha: [0, 1, 0], pick: REDS, spin: [2.6, 4], rot: [0, TAU] },
      { kind: 'orbit', n: 2, speed: 1, speeds: [0.95, -0.8], r: [5.2, 4.2], tilts: [-0.55, 0.62], yaws: [0.6, 2.2], at: B(5), bob: 0.4, trail: { ribbon: 1, tex: 'phases', tile: 5.2, time: 2.2, width: [0.8, 1.05, 0.8, 0.2], color: ['#ff6a5a', '#e81e34', '#8a0820'], alpha: [1, 0.9, 0.6, 0] } },
      // it draws things up to it
      { at: B(0.2), shape: { k: 'disk', r: 5 }, rate: 34, prewarm: 2, life: [1.8, 2.8], speed: [0.6, 1.6], dir: 'up', attract: { to: (I, h) => MO(I, h), k: 5, swirl: 2, kill: 2 }, tex: 'crescent', size: [0.06, 0.2, 0.08], sj: [0.6, 1.5], alpha: [0, 1, 0.8, 0], pick: REDS, spin: [-3, 3], rot: [0, TAU] },
      { solid: 1, add: 0, local: 1, at: B(0.4), shape: { k: 'cyl', r: 5.2, r0: 2.4, h: 6 }, rate: 7, prewarm: 3, life: [2.2, 3.4], speed: [0.3, 0.9], dir: 'up', orbit: 0.45, tex: 'mooncrumb', size: [0.08, 0.27, 0.08], sj: [0.6, 1.6], alpha: [0, 1, 1, 0], pick: ['#2a080e', '#40101a', '#180408'], rot: [0, TAU], spin: [-2, 2] },
      // on you
      { at: B(3), shape: { k: 'body' }, rate: 14, life: [0.6, 1.1], speed: [0.7, 1.9], dir: 'up', spread: 0.4, tex: 'crescent', size: [0.05, 0.19, 0.04], alpha: [0, 1, 0], pick: REDS, rot: [0, TAU], spin: [-2, 2] },
      ...[-1, 1].map((s) => ({ kind: 'trail', ribbon: 1, tex: 'phases', tile: 2.4, at: (I, h) => K.hand(h, s), time: 0.8, width: [0.5, 0.5, 0], color: ['#ff9a8a', '#ff2238'], alpha: [1, 0.7, 0], when: (I) => I.st.mv })),
      { at: B(0.08), shape: { k: 'disk', r: 2 }, flat: [0, 0], rate: 12, life: [1.2, 2], tex: 'crescent', size: [0.3, 0.7, 0.6], sj: [0.6, 1.4], alpha: [0, 1, 0.8, 0], pick: REDS, rot: [0.5, 0.75], when: (I) => I.st.mv },
    ];
    SIG.crimsoneclipse = {
      parts: { MOON },
      vfx: ceVfx,
      soft: 1,
      reach: { rx: 8, up: 24, dn: 6.5, mv: 5 },
      plateZ: 16,
      clearSolid: 0.85,
      occlude(ctx, I, h) { const c = MO(I, h); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(c[0], BY(c[1], c[2]), MR * I.st.up, 0, TAU); ctx.fill(); for (let i = 0; i < NM; i++) { const p = ring(I, h, i), r = 0.5 + 0.1 * Math.cos((i / NM) * TAU); ctx.beginPath(); ctx.arc(p[0], BY(p[1], p[2]), r, 0, TAU); ctx.fill(); } },
      view: { k: 0.55, y: -3.8 },
      init(I, st) { st.up = 0; st.age = 0; st.ba = -0.9; st.mv = 0; st.M = null; },
      tint() { return { c: [120, 24, 34], k: 0.55, e: 0.02, ol: 1.5 }; },
      light() { return { r: 13, c: RED, f: 0.7, g: 0.4 }; },
      update(I, dt, h) { const st = I.st; st.age += dt; st.up = K.ease(Math.min(1, st.age / 0.9)); st.ba = -0.85 + 0.5 * Math.sin(st.age * 0.21); st.M = [h.x, h.y - 1.4, h.bz + 8.6 + 0.1 * Math.sin(st.age * 0.6)]; st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5); },
      ground(ctx, I, h) { const dk = dkn(h); ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 5.7); g.addColorStop(0, `rgba(30,2,10,${0.72 + 0.12 * dk})`); g.addColorStop(0.78, `rgba(38,2,12,${0.62 + 0.12 * dk})`); g.addColorStop(0.86, 'rgba(60,4,16,0.35)'); g.addColorStop(1, 'rgba(60,4,16,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 5.7, 0, TAU); ctx.fill(); ctx.restore(); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // UMBRAL CHOIR — a church of nothing, and you conduct it. A black pipe organ stands in an arc behind
  // you and seven hooded singers before it, faces only dark with two lit eyes and a singing mouth; what
  // comes out of them is all there is to see by. You see it as sound: waves that fly from each mouth to
  // you, a line that draws the voice as it goes round you, breath standing up out of the pipes as they
  // speak, old square notes rising off the books, and on the floor the figures sand makes on a drum.
  // =====================================================================
  {
    const VIO = '#9a6aff', V = A.FX.V, F = K.surf, CAMV = [0, C, S], EV = Math.PI, NF = 10, PER = 11;
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const P2 = (p) => [p[0], BY(p[1], p[2])], LW = nrm([-0.5, 0.45, 0.75]);
    const SING = []; for (let i = 0; i < 7; i++) { const u = i / 6, mid = 1 - Math.abs(u - 0.5) * 2; SING.push({ a: EV / 2 + 1.22 + u * (TAU - 2.44), r: 4 + (i % 2) * 0.45, H: 4.1 + A.hash(i * 2.7) * 0.5 + mid * 0.9, w: 0.95 + A.hash(i * 5.1) * 0.14, sp: 1.1 + A.hash(i * 3.3), ph: A.hash(i * 8.1) * TAU, i }); }
    const NP = 13, PIPE = Array.from({ length: NP }, (_, i) => { const u = i / (NP - 1), a = EV + 0.2 + u * (EV - 0.4), b = Math.sin(EV * u); return { i, x: Math.cos(a) * 4.9, y: Math.sin(a) * 3.5 - 0.6, H: 4.4 + 4.3 * Math.pow(b, 0.8) + (i & 1 ? -0.9 : 0.25), w: 0.36 + 0.09 * b }; });
    const crAt = (c) => (c < 0.6 ? K.ease(c / 0.6) : c < 2.6 ? 1 - K.ease((c - 0.6) / 2) : 0), dkn = (h) => (h.preview ? 0.8 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0);
    // a singer's frame this frame: where it stands, which way it faces, how it sways
    function frame(I, h, s) {
      const st = I.st, t = I.t, cr = st.cr, B = [st.cx + Math.cos(s.a) * s.r, st.cy + Math.sin(s.a) * s.r * 0.94, h.z]; let nx = h.x - B[0], ny = h.y - B[1]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const ex = -ny, ey = nx, sway = Math.sin(t * 0.5 + s.ph) * 0.18, H = s.H * (0.6 + 0.4 * st.in), hs = H * 0.66, w = s.w, T = [B[0] + nx * 0.12 + ex * sway, B[1] + ny * 0.12 + ey * sway, B[2] + hs], lift = -0.12 + cr, cl1 = Math.cos(lift), sl1 = Math.sin(lift), nf = [nx * cl1, ny * cl1, sl1], hr = 0.46 * w;
      return { B, T, H, hs, w, nx, ny, ex, ey, nf, hr, Hc: [T[0] + ex * sway * 0.3 - nx * 0.05, T[1] + ey * sway * 0.3 - ny * 0.05, T[2] + hr * 0.78 + 0.1 * cr], d: B[1] * C };
    }
    function robe(ctx, F) {
      const { B, T, hs, w } = F, rb = 0.95 * w, rt = 0.42 * w, base = Math.atan2(F.ny, F.nx);
      const slope = (rb - rt) / hs, vis = [];
      for (let k = 0; k < NF; k++) {
        const a0 = base + (k / NF) * TAU, a1 = base + ((k + 1) / NF) * TAU, am = (a0 + a1) / 2;
        const n = nrm([Math.cos(am), Math.sin(am), slope]);
        if (dot(n, CAMV) <= 0) continue;
        const lit = Math.max(0, dot(n, LW));
        const q = [P2([B[0] + Math.cos(a0) * rb, B[1] + Math.sin(a0) * rb, B[2]]), P2([B[0] + Math.cos(a1) * rb, B[1] + Math.sin(a1) * rb, B[2]]), P2([T[0] + Math.cos(a1) * rt, T[1] + Math.sin(a1) * rt, T[2]]), P2([T[0] + Math.cos(a0) * rt, T[1] + Math.sin(a0) * rt, T[2]])];
        const col = A.rgb(A.mix('#0c0516', '#3c2268', lit * 0.9 + 0.1));
        ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 0.025;
        ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo(q[1][0], q[1][1]); ctx.lineTo(q[2][0], q[2][1]); ctx.lineTo(q[3][0], q[3][1]); ctx.closePath(); ctx.fill(); ctx.stroke();
        vis.push(q);
      }
      // a ragged hem and a violet rim where the robe turns away from you
      if (vis.length) {
        ctx.strokeStyle = A.rgb(VIO, 0.4); ctx.lineWidth = 0.05; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(vis[0][3][0], vis[0][3][1]); ctx.lineTo(vis[0][0][0], vis[0][0][1]);
        const l = vis[vis.length - 1]; ctx.moveTo(l[2][0], l[2][1]); ctx.lineTo(l[1][0], l[1][1]); ctx.stroke();
        ctx.fillStyle = '#0a0412';
        for (const q of vis) { ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo((q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2 + 0.2); ctx.lineTo(q[1][0], q[1][1]); ctx.closePath(); ctx.fill(); }
      }
    }
    // the hood: a rounded head with a point falling back, and the face, which is nothing
    function hood(ctx, I, F, s, m) {
      const { Hc, hr, nf } = F, t = I.t, cr = I.st.cr;
      const tip = [Hc[0] - nf[0] * 0.5, Hc[1] - nf[1] * 0.5, Hc[2] + 0.42 - nf[2] * 0.3];
      const c2 = P2(Hc), tp = P2(tip), tipBehind = tip[1] * C + tip[2] * S < Hc[1] * C + Hc[2] * S;
      const drawTip = () => {
        let ax = tp[0] - c2[0], ay = tp[1] - c2[1]; const al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al;
        ctx.fillStyle = '#160a26'; ctx.beginPath(); ctx.moveTo(c2[0] - ay * hr * 0.92, c2[1] + ax * hr * 0.92); ctx.quadraticCurveTo(c2[0] + ax * al * 0.6 - ay * hr * 0.3, c2[1] + ay * al * 0.6 + ax * hr * 0.3, tp[0], tp[1]); ctx.quadraticCurveTo(c2[0] + ax * al * 0.6 + ay * hr * 0.3, c2[1] + ay * al * 0.6 - ax * hr * 0.3, c2[0] + ay * hr * 0.92, c2[1] - ax * hr * 0.92); ctx.fill();
      };
      if (tipBehind) drawTip();
      const g = ctx.createRadialGradient(c2[0] - hr * 0.35, c2[1] - hr * 0.4, hr * 0.05, c2[0], c2[1], hr);
      g.addColorStop(0, '#6a4aa8'); g.addColorStop(0.55, '#33205a'); g.addColorStop(1, '#120a22');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c2[0], c2[1], hr, 0, TAU); ctx.fill();
      // the face: an opening on the front of the hood, foreshortened as it turns
      const f = dot(nf, CAMV);
      if (f > 0.02) {
        const e1 = nrm([-F.ny, F.nx, 0]), e2 = cross(nf, e1), O = P2([Hc[0] + nf[0] * hr * 0.72, Hc[1] + nf[1] * hr * 0.72, Hc[2] + nf[2] * hr * 0.72]);
        const p1 = [e1[0], e1[1] * S - e1[2] * C], p2 = [e2[0], e2[1] * S - e2[2] * C];
        ctx.save(); ctx.beginPath(); ctx.arc(c2[0], c2[1], hr, 0, TAU); ctx.clip();
        ctx.transform(p1[0], p1[1], p2[0], p2[1], O[0], O[1]);
        ctx.globalAlpha = cl(f * 5);
        ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.ellipse(0, 0, hr * 0.6, hr * 0.74, 0, 0, TAU); ctx.fill();
        K.add(ctx);
        const eg = 0.75 + 0.25 * cr;
        for (const sx of [-1, 1]) { ctx.fillStyle = A.rgb('#e8dcff', eg); ctx.beginPath(); ctx.ellipse(sx * hr * 0.23, hr * 0.2, hr * 0.12, hr * 0.075, 0, 0, TAU); ctx.fill(); K.glow(ctx, VIO, sx * hr * 0.23, hr * 0.2, hr * 0.4, 0.6); }
        ctx.fillStyle = A.rgb(VIO, 0.6 + 0.4 * cr); ctx.beginPath(); ctx.ellipse(0, -hr * 0.24, hr * (0.08 + 0.06 * m), hr * (0.05 + 0.24 * m), 0, 0, TAU); ctx.fill();
        K.norm(ctx);
        ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.ellipse(0, -hr * 0.24, hr * (0.045 + 0.035 * m), hr * (0.02 + 0.16 * m), 0, 0, TAU); ctx.fill();
        ctx.restore();
        F.O = O; F.f = f;
      } else F.O = null;
      ctx.strokeStyle = A.rgb(VIO, 0.35 + 0.3 * cr); ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(c2[0], c2[1], hr * 0.98, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
      if (!tipBehind) drawTip();
    }
    // sleeves held together in front, and an open hymnal glowing up into the hood
    function book(ctx, I, F) {
      const { B, T, hs, w, nx, ny, ex, ey } = F, cr = I.st.cr;
      const bk = [B[0] + nx * w * 0.72, B[1] + ny * w * 0.72, B[2] + hs * 0.74];
      const pn = nrm([-nx * 0.55, -ny * 0.55, 0.85]), up = cross([ex, ey, 0], pn);
      ctx.lineCap = 'round';
      for (const sd of [-1, 1]) {
        const sh = P2([T[0] + ex * sd * w * 0.4, T[1] + ey * sd * w * 0.4, T[2] - 0.1]), hd = P2([bk[0] + ex * sd * 0.24 - nx * 0.1, bk[1] + ey * sd * 0.24 - ny * 0.1, bk[2] - 0.12]);
        ctx.strokeStyle = '#120820'; ctx.lineWidth = 0.32; ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(hd[0], hd[1]); ctx.stroke();
        ctx.strokeStyle = 'rgba(80,50,140,0.5)'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(sh[0] - 0.08, sh[1] - 0.06); ctx.lineTo(hd[0] - 0.08, hd[1] - 0.06); ctx.stroke();
      }
      ctx.lineCap = 'butt';
      // two pages in a shallow V
      const sp = (a, b) => P2([bk[0] + ex * a + up[0] * b + pn[0] * Math.abs(a) * 0.35, bk[1] + ey * a + up[1] * b + pn[1] * Math.abs(a) * 0.35, bk[2] + up[2] * b + pn[2] * Math.abs(a) * 0.35]);
      const pf = dot(pn, CAMV) > 0;
      for (const sd of [-1, 1]) {
        const q = [sp(0, -0.2), sp(sd * 0.34, -0.2), sp(sd * 0.34, 0.2), sp(0, 0.2)];
        ctx.fillStyle = pf ? A.rgb(A.mix('#c8b8f0', '#ffffff', cr)) : '#2a1440';
        ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(q[i][0], q[i][1]); ctx.closePath(); ctx.fill();
        if (pf) {
          ctx.strokeStyle = 'rgba(90,60,160,0.55)'; ctx.lineWidth = 0.02; ctx.beginPath();
          for (let j = 1; j < 5; j++) { const v = -0.2 + j * 0.08, a = sp(sd * 0.06, v), b = sp(sd * 0.29, v); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
          ctx.stroke();
        }
      }
      const bc = P2(bk);
      K.add(ctx); K.glow(ctx, VIO, bc[0], bc[1], 0.75 + 0.5 * cr, 0.35 + 0.4 * cr); K.norm(ctx);
    }
    function singer(ctx, I, h, s) {
      const st = I.st, t = I.t, cr = st.cr, F = s.F;
      const m = cr > 0.05 ? 0.6 + 0.4 * cr : 0.2 + 0.8 * Math.abs(Math.sin(t * s.sp + s.ph));
      robe(ctx, F);
      // the hymnal is in front of the robe when it faces you, behind the hood
      book(ctx, I, F);
      hood(ctx, I, F, s, m);
      s.m = m;
    }
    function solid(ctx, I, h, front) {
      const L = [];
      for (const s of SING) if (s.F && (s.F.B[1] >= h.y) === front) L.push(s);
      L.sort((a, b) => a.F.d - b.F.d);
      for (const s of L) singer(ctx, I, h, s);
    }
    // ---- the organ: pipes of black metal, a slot of light in the mouth of each
    const PSP = () => F.canvas('ucpipe', 60, 300, (g, W, H) => { const q = g.createLinearGradient(6, 0, W - 6, 0); q.addColorStop(0, '#020106'); q.addColorStop(0.2, '#1c1330'); q.addColorStop(0.33, '#6a56a0'); q.addColorStop(0.42, '#2c2048'); q.addColorStop(0.75, '#0a0614'); q.addColorStop(0.95, '#241a3e'); q.addColorStop(1, '#05030a'); g.fillStyle = q; g.beginPath(); g.moveTo(6, 10); g.lineTo(6, 246); g.lineTo(W / 2 - 6, 298); g.lineTo(W / 2 + 6, 298); g.lineTo(W - 6, 246); g.lineTo(W - 6, 10); g.closePath(); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.moveTo(16, 238); g.lineTo(W / 2, 206); g.lineTo(W - 16, 238); g.closePath(); g.fill(); for (const y of [30, 38, 170, 178]) { g.fillStyle = 'rgba(140,116,200,0.35)'; g.fillRect(6, y, W - 12, 1.6); } g.fillStyle = '#0a0614'; g.beginPath(); g.ellipse(W / 2, 10, 24, 8, 0, 0, TAU); g.fill(); g.strokeStyle = '#7a66b4'; g.lineWidth = 2; g.stroke(); });
    const pipeAt = (I, h, p) => [I.st.cx + p.x, I.st.cy + p.y, h.z], lvl = (I, i) => 0.15 + 0.85 * Math.pow(Math.abs(Math.sin(I.t * 1.35 + i * 1.7) * Math.sin(I.t * 0.62 + i * 0.83)), 0.8) * (1 - I.st.cr) + I.st.cr * 0.85;
    function organ(ctx, I, h, mode, gr) {
      const up = I.st.in; if (mode === 'light') K.add(ctx);
      for (const k of [1, 0]) for (const p of PIPE) {
        if ((p.i & 1) !== k) continue; const b = pipeAt(I, h, p), x = b[0], y0 = BY(b[1], b[2]), hh = p.H * C * (gr ? gr(p.i) : up); if (hh <= 0.01) continue; if (mode === 'cut') { ctx.fillRect(x - p.w, y0 - hh, p.w * 2, hh * 0.97); continue; }
        if (mode === 'light') { const l = lvl(I, p.i), my = y0 - hh * 0.25, dk = dkn(h); ctx.fillStyle = A.rgb('#d8c8ff', (0.35 + 0.6 * l) * (0.5 + 0.5 * dk)); ctx.beginPath(); ctx.moveTo(x - p.w * 0.46, my); ctx.lineTo(x, my - hh * 0.1); ctx.lineTo(x + p.w * 0.46, my); ctx.closePath(); ctx.fill(); K.glow(ctx, VIO, x, my - hh * 0.03, 0.75, (0.3 + 0.6 * l) * (0.4 + 0.6 * dk)); ctx.strokeStyle = A.rgb('#8a64f0', 0.22 + 0.25 * dk); ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(x - p.w * 0.78, y0 - hh * 0.2); ctx.lineTo(x - p.w * 0.78, y0 - hh * 0.96); ctx.stroke(); ctx.strokeStyle = A.rgb('#e0d4ff', 0.3 + 0.5 * l); ctx.beginPath(); ctx.ellipse(x, y0 - hh * 0.968, p.w * 0.78, p.w * 0.28, 0, 0, TAU); ctx.stroke(); continue; }
        ctx.drawImage(PSP(), x - p.w * 1.03, y0 - hh, p.w * 2.06, hh);
      }
      if (mode === 'light') K.norm(ctx);
    }
    // ---- the pieces its effects are made of
    {
      // what a mouth makes: ")))"
      V.def('voice', (g, c, v, N) => { const m = N / 2; g.lineCap = 'round'; for (let k = 0; k < 4; k++) { const r = N * (0.16 + 0.17 * k), al = 0.35 + 0.65 * (k / 3); V.lit(g, c, N * (0.012 + 0.006 * k), al, (p) => p.arc(N * 0.14, m, r, -0.62, 0.62)); } }, { size: 128 });
      // the voice itself, drawn as a line of bars
      V.band('waveform', 26, (g, w, N, c, i) => { const f = i / 26, a = 0.05 + 0.4 * Math.abs(Math.sin(f * TAU * 2) * Math.sin(f * TAU * 3 + 1.1)) + 0.07 * A.hash(i * 3.3), H = N * a; g.fillStyle = V.rgba(c, 0.32); g.fillRect(-w * 0.48, -H * 1.12, w * 0.96, H * 2.24); g.fillStyle = V.rgba(V.hot(c, 0.55), 1); g.beginPath(); g.roundRect(-w * 0.24, -H, w * 0.48, H * 2, w * 0.24); g.fill(); g.fillStyle = V.rgba(c, 0.5); g.fillRect(-w / 2, -N * 0.008, w, N * 0.016); }, { size: 208 });
      // where the sand lies still on a sounding plate
      V.flip('cymatic', 3, 288, (u, v, t, o, i) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return; const a = Math.atan2(y, x), [n, m, p, q] = [[12, 6, 4.2, 7.1], [8, 16, 5.3, 3.1], [10, 5, 3.4, 6.2]][i], f = Math.cos(n * a) * Math.sin(p * r * EV * 0.9) + 0.75 * Math.cos(m * a + 0.5 * i) * Math.cos(q * r * EV * 0.6) + 0.35 * Math.cos(r * 16), k = Math.exp(-Math.pow(f / 0.17, 2)) * (0.55 + 0.6 * A.hash(Math.floor(u * 288) * 7.3 + Math.floor(v * 288) * 3.1)), e = Math.exp(-Math.pow((r - 0.965) / 0.012, 2)); o[0] = 0.25 + k * 0.5; o[1] = cl(Math.max(k * cl(r * 5), e) * cl((1 - r) * 40)); }, undefined, 1);
      // plainsong: square notes, single, joined, and with a tail
      V.def('neume', (g, c, v, N) => { g.translate(N / 2, N / 2); const q = (x, y, s) => { for (const [k, a, h] of [[1.7, 0.25, 0], [1, 1, 0.45]]) { g.fillStyle = V.rgba(V.hot(c, h), a); g.beginPath(); g.moveTo(x - s * k, y - s * k * 0.7); g.quadraticCurveTo(x, y - s * k * 0.45, x + s * k, y - s * k * 0.7); g.lineTo(x + s * k, y + s * k * 0.7); g.quadraticCurveTo(x, y + s * k * 0.45, x - s * k, y + s * k * 0.7); g.closePath(); g.fill(); } }, s = N * 0.11, st = (x, y0, y1) => { g.strokeStyle = V.rgba(V.hot(c, 0.45), 1); g.lineWidth = N * 0.03; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); }; if (v === 0) { q(0, 0, s * 1.2); st(s * 1.15, 0, N * 0.36); } else if (v === 1) { q(-s * 1.1, s * 1.1, s); q(s * 1.1, -s * 1.1, s); st(0.02 * N, s, -s); } else if (v === 2) { q(-s * 2, -s * 1.4, s * 0.9); q(0, 0, s * 0.9); q(s * 2, s * 1.4, s * 0.9); } else { g.rotate(EV / 4); q(0, 0, s); } }, { vars: 4 });
      // breath, and a word nobody catches
      V.band('breath', 12, (g, w, N, c, i) => { for (let k = 0; k < 5; k++) { const f = (q) => ((k - 2) / 5) * N * 0.56 + Math.sin(((i + q) / 12) * TAU * (1 + (k % 2)) + k * 1.3) * N * 0.09; V.lit(g, c, N * (0.035 + 0.03 * A.hash(k * 2.9)), 0.3 + 0.45 * (1 - Math.abs(k - 2) / 2.4), (p) => { p.moveTo(-w / 2, f(0)); p.lineTo(w / 2, f(1)); }); } }, { size: 128 });
      V.def('murmur', (g, c, v, N) => { const r = K.rng(5 + v * 17), m = N / 2; let x = N * 0.08; g.lineCap = 'round'; g.lineJoin = 'round'; while (x < N * 0.9) { const n = 2 + ((r() * 4) | 0); V.lit(g, c, N * 0.011, 0.95, (p) => { p.moveTo(x, m); for (let k = 0; k < n; k++) { const hh = N * (0.03 + (r() < 0.25 ? 0.09 : 0.03)) * (r() < 0.2 ? -1 : 1); p.quadraticCurveTo(x + N * 0.012, m - hh, x + N * 0.026, m); x += N * 0.032; } }); x += N * 0.035; } }, { vars: 4, size: 160 });
      V.def('gloom', (g, c, v, N) => { const r = K.rng(8 + v * 5); for (let i = 0; i < 9; i++) { const x = N * (0.2 + 0.6 * r()), w = N * (0.1 + 0.16 * r()), y = N * (0.25 + 0.35 * r()), q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, V.rgba(c, 0.3)); q.addColorStop(1, V.rgba(c, 0)); g.save(); g.translate(x, y + N * 0.12); g.scale(w, N * 0.38); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); } }, { vars: 3 });
    }
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], mouth = (s) => (s && s.F ? [s.F.Hc[0] + s.F.nf[0] * s.F.hr, s.F.Hc[1] + s.F.nf[1] * s.F.hr, s.F.Hc[2] + s.F.nf[2] * s.F.hr - 0.12] : null), anySinger = () => SING[(Math.random() * 7) | 0];
    const LIL = ['#e4d8ff', '#b490ff', '#7a4aff'];
    const ucVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const f = pass === 'solidFront'; if (!f) organ(ctx, I, h, ''); solid(ctx, I, h, f); } },
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { if (pass === 'back') organ(ctx, I, h, 'light'); } },
      { lo: 1, kind: 'glow', side: -1, at: B(6.5), r: 7.6, color: '#5a24d8', alpha: 0.4, pulse: [0.08, 1.35] },
      // the pipes speak
      ...PIPE.map((p, i) => ({ hq: i & 1, side: -1, kind: 'beam', tex: 'breath', tile: 3.4, scroll: 3.2, seg: 8, from: (I, h) => { const b = pipeAt(I, h, p); return [b[0], b[1], b[2] + p.H * I.st.in * 0.97]; }, to: (I, h) => { const b = pipeAt(I, h, p); return [b[0] + 0.35 * Math.sin(I.t * 1.1 + i), b[1], b[2] + p.H * I.st.in + 0.8 + 3.4 * lvl(I, i)]; }, width: [0.7, 1.1, 0.7], color: ['#d8c4ff', '#9a6aff', '#5a2ae0'], alpha: [1, 0.85, 0], when: (I) => 0.25 + 0.75 * lvl(I, i) })),
      // from every mouth to you
      ...SING.map((s, i) => ({ at: (I, h) => mouth(s) || K.chest(h), shape: { k: 'point' }, rate: 1.7 + 0.25 * i, life: [0.85, 1.05], speed: 3, dir: (I, h) => { const m = mouth(s) || [h.x, h.y - 1, h.z + 3], q = K.chest(h); return nrm([q[0] - m[0], q[1] - m[1], q[2] - m[2]]); }, tex: 'voice', stretch: 0.001, size: [0.12, 0.6, 0.95], alpha: [0, 0.95, 0.5, 0], pick: LIL })),
      // the line of the voice, going round you
      { kind: 'orbit', n: 2, speeds: [1, -0.85], speed: 1.15, r: [5.6, 5.2], tilts: [0.36, -0.4], yaws: [0.4, 1.9], at: (I, h) => [h.x, h.y, h.z + 6.2], bob: 0.5, trail: { ribbon: 1, tex: 'waveform', tile: 8.5, time: 2.4, width: [0.5, 1.35, 1.1, 0.4], color: ['#c8a8ff', '#8a5af0', '#5a2ae0'], alpha: [0.95, 0.85, 0.55, 0] } },
      // the plate you stand on
      { lo: 2, local: 1, at: B(0.05), flat: [0, 0], rate: 0.5, prewarm: 5, life: [3.4, 4.2], tex: 'cymatic', size: [5.2, 5.3, 5.35], alpha: [0, 0.95, 0.95, 0], pick: ['#8a5aff', '#a888ff', '#6a3af0'], spin: [-0.1, 0.1], rot: [0, TAU] },
      { lo: 2, local: 1, side: -1, at: (I, h) => [I.st.cx, I.st.cy - 2.6, h.z + 8], rate: 0.45, prewarm: 5, life: [3.6, 4.6], tex: 'cymatic', size: [2.9, 3, 3.05], alpha: [0, 0.6, 0.6, 0], pick: ['#7a4af0', '#9a78ff'], spin: [-0.16, 0.16], rot: [0, TAU] },
      // off the books
      { at: (I, h) => { const s = anySinger().F; return s ? [s.B[0] + s.nx * 0.7, s.B[1] + s.ny * 0.7, s.B[2] + s.hs * 0.8] : [h.x, h.y, h.z + 3]; }, shape: { k: 'sphere', r: 0.3 }, rate: 15, prewarm: 2, life: [1.8, 3], speed: [0.9, 1.9], dir: 'up', spread: 0.3, orbit: 0.2, tex: 'neume', size: [0.1, 0.34, 0.3, 0.1], sj: [0.7, 1.3], alpha: [0, 1, 0.9, 0], pick: LIL, rot: [-0.25, 0.25] },
      { local: 1, at: B(1), shape: { k: 'cyl', r: 5.4, r0: 2.2, h: 8 }, rate: 5, prewarm: 3, life: [1.8, 3], speed: [0.2, 0.7], dir: 'up', orbit: 0.16, tex: 'murmur', size: [0.7, 0.95, 1], sj: [0.7, 1.3], alpha: [0, 0.9, 0.7, 0], pick: LIL, rot: [-0.12, 0.12] },
      // the dark lies thick about their feet
      { lo: 1, local: 1, at: (I, h) => [I.st.cx, I.st.cy, h.z], shape: { k: 'cyl', even: 1, r: 5.4, r0: 3.2, h: 1.4, fy: 0.85 }, rate: 8, prewarm: 3, life: [2, 3.2], speed: [0.5, 1.2], dir: 'up', tex: 'gloom', size: [1.1, 2, 2.4], alpha: [0, 0.8, 0.5, 0], pick: ['#5a2ad0', '#3a1a9a', '#7a4aff'] },
      // what your hands draw
      ...[-1, 1].map((s) => ({ kind: 'trail', ribbon: 1, tex: 'waveform', tile: 4, at: (I, h) => K.hand(h, s), time: 1.1, width: [0.25, 0.8, 0.6, 0], color: ['#e0d0ff', '#a07aff', '#6a34f0'], alpha: [1, 0.9, 0.5, 0] })),
      { at: B(3), shape: { k: 'body' }, rate: 9, life: [0.8, 1.4], speed: [0.6, 1.6], dir: 'up', spread: 0.3, tex: 'neume', size: [0.06, 0.2, 0.06], alpha: [0, 1, 0], pick: LIL },
      // the crescendo
      { side: -1, kind: 'beam', tex: 'breath', tile: 7, scroll: -7, seg: 6, from: (I, h) => [h.x, h.y - 0.4, h.z + 15], to: (I, h) => [h.x, h.y - 0.4, h.z], width: [1.6, 2.4, 3], color: ['#ffffff', '#c0a0ff', '#7a4aff'], alpha: [0, 0.9, 0.5], when: (I) => I.st.cr },
      { local: 1, at: B(2), shape: { k: 'cyl', r: 3, r0: 0.8, h: 2 }, rate: 60, life: [0.8, 1.6], speed: [4, 8], dir: 'up', drag: 0.8, tex: 'neume', size: [0.14, 0.36, 0.1], sj: [0.6, 1.5], alpha: [0, 1, 0], pick: LIL, when: (I) => I.st.cr },
      { at: B(0.1), shape: { k: 'disk', r: 1.4 }, flat: [0, 0], rate: 4, life: [1.2, 1.7], tex: 'cymatic', size: [0.2, 1.4, 1.8], alpha: [0, 0.9, 0], pick: LIL, rot: [0, TAU], when: (I) => I.st.mv },
    ];
    SIG.umbralchoir = {
      parts: { SING, frame, singer, organ, NP, PIPE },
      vfx: ucVfx,
      soft: 1,
      reach: { rx: 8, up: 19.5, dn: 6.5, mv: 5 },
      plateZ: 16.6,
      clearSolid: 0.72,
      occlude(ctx, I, h) { ctx.fillStyle = '#000'; organ(ctx, I, h, 'cut'); for (const s of SING) { const f = s.F; if (!f) continue; const b = P2(f.B), t = P2(f.T), c = P2(f.Hc); ctx.beginPath(); ctx.moveTo(b[0] - f.w * 0.9, b[1] + 0.3); ctx.lineTo(b[0] + f.w * 0.9, b[1] + 0.3); ctx.lineTo(t[0] + f.w * 0.42, t[1]); ctx.lineTo(t[0] - f.w * 0.42, t[1]); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(c[0], c[1], f.hr * 1.1, 0, TAU); ctx.fill(); } },
      view: { k: 0.56, y: -3.6 },
      init(I, st) { st.ct = PER - 3; st.cr = 0; st.cx = null; st.cy = 0; st.age = 0; st.up = 0; st.in = 0; st.mv = 0; },
      tint(I) { const c = (I.st && I.st.cr) || 0; return { c: [170, 130, 255], k: 0.34 + 0.12 * c, e: 0.03 + 0.1 * c, ol: 1.6 }; },
      light(I) { return { r: 12 + 2 * (I.st.cr || 0), c: VIO, f: 0.6 + 0.4 * (I.st.cr || 0), g: 0.45 }; },
      // the crescendo: both arms go up and you look up into the light
      pose(I) { const b = I.st.up || 0; if (b < 0.01) return {}; const cur = (I.mant && I.mant.cur) || {}, m = (k, v) => (cur[k] || 0) * (1 - b) + v * b; return { armL: m('armL', 2.75), armR: m('armR', 2.75), armLside: m('armLside', 0.5), armRside: m('armRside', -0.5), look: m('look', 0.5), lean: m('lean', -0.1) }; },
      update(I, dt, h) {
        const st = I.st; st.age += dt; st.in = K.ease(Math.min(1, st.age / 1.1)); st.ct += dt; if (st.ct >= PER) st.ct -= PER; st.cr = crAt(st.ct); st.up += ((st.ct < 2.2 ? 1 : 0) - st.up) * Math.min(1, dt * (st.ct < 2.2 ? 9 : 3)); st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5);
        if (st.cx === null) { st.cx = h.x; st.cy = h.y; } const k = Math.min(1, dt * 2.4); st.cx += (h.x - st.cx) * k; st.cy += (h.y - st.cy) * k; const dx = st.cx - h.x, dy = st.cy - h.y, dl = Math.hypot(dx, dy); if (dl > 1.1) { st.cx = h.x + (dx / dl) * 1.1; st.cy = h.y + (dy / dl) * 1.1; }
        for (const s of SING) s.F = frame(I, h, s);
      },
      ground(ctx, I, h) { const dk = dkn(h); ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 6.4); g.addColorStop(0, `rgba(12,4,26,${0.6 + 0.2 * dk})`); g.addColorStop(0.75, `rgba(14,6,30,${0.42 + 0.2 * dk})`); g.addColorStop(1, 'rgba(14,6,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 6.4, 0, TAU); ctx.fill(); ctx.restore(); },
      back() {}, front() {},
    };
  }
})();
