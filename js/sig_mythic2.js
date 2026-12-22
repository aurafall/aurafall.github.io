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
  // REQUIEM — a vigil. Candles float round you in a slow spiral, each one solid wax on a little
  // brass dish, and a hymn scroll winds about you on the air with its notes travelling along it.
  // You hang in the air with your hands clasped and your head bowed; black feathers fall upward.
  // Now and then a wind comes round and puts every candle out. In the dark you look up — then
  // they light again one by one, from the bottom of the spiral to the top, and you bow again.
  // =====================================================================
  {
    const FLM = '#ffd27a', PER = 11, NC = 13, RH = 3.1, WIND = -Math.PI / 2;
    const CAND = [];
    for (let i = 0; i < NC; i++) CAND.push({ a: i * 0.97, z: 0.45 + i * 0.33, r: 2.15 + 0.3 * Math.sin(i * 1.7), h: 0.5 + A.hash(i * 3.7) * 0.5, w: 0.15 + A.hash(i * 1.3) * 0.05, ph: A.hash(i * 7.1) * TAU, d1: A.hash(i * 5.5), d2: A.hash(i * 9.2), i });
    const PET = [];
    for (let i = 0; i < 8; i++) PET.push({ a: A.hash(i * 2.9) * TAU, r: 1.2 + A.hash(i * 6.1) * 1.3, rot: A.hash(i * 9.3) * TAU, s: 0.6 + A.hash(i * 4.4) * 0.4 });
    // the wind takes the candles nearest it first; they light again from the bottom up
    const outT = (a) => 0.15 + (adist(a, WIND) / Math.PI) * 0.9;
    const relT = (c) => 2.9 + c.i * 0.23;
    const flameAt = (ct, c, a) => { const o = outT(a), r = relT(c); return ct < o ? 1 : ct < o + 0.14 ? 1 - (ct - o) / 0.14 : ct < r ? 0 : ct < r + 0.3 ? (ct - r) / 0.3 : 1; };
    // one candle: a dish, a round wax body lit from the left, drips, a melted top, the wick and flame
    function candle(ctx, c, P, l, t) {
      const x = P[0], w = c.w, ys = BY(P[1], P[2]), yb = BY(P[1], P[2] + 0.05), yt = BY(P[1], P[2] + 0.05 + c.h), dw = w * 2.05;
      ctx.fillStyle = '#5a3c16'; ctx.beginPath(); ctx.ellipse(x, ys + 0.07, dw, dw * S, 0, 0, TAU); ctx.fill();
      const dg = ctx.createLinearGradient(x - dw, 0, x + dw, 0);
      dg.addColorStop(0, '#f2cc7a'); dg.addColorStop(0.5, '#c8963e'); dg.addColorStop(1, '#8a6024');
      ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(x, ys, dw, dw * S, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(70,46,14,0.5)'; ctx.beginPath(); ctx.ellipse(x, ys, dw * 0.7, dw * 0.7 * S, 0, 0, TAU); ctx.fill();
      const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
      g.addColorStop(0, '#fffaf0'); g.addColorStop(0.45, '#efe5d3'); g.addColorStop(1, '#b8a890');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w, yt); ctx.lineTo(x - w, yb); ctx.ellipse(x, yb, w, w * S, 0, Math.PI, 0, true); ctx.lineTo(x + w, yt); ctx.ellipse(x, yt, w, w * S, 0, 0, Math.PI, true); ctx.closePath(); ctx.fill();
      // warm light from its own flame on the upper wax
      if (l > 0.05) { ctx.fillStyle = A.rgb('#ffcf80', 0.22 * l); ctx.fillRect(x - w, yt, w * 2, (yb - yt) * 0.45); }
      ctx.fillStyle = '#ece0ca'; ctx.beginPath(); ctx.ellipse(x, yt, w, w * S, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = l > 0.05 ? '#fff0c8' : '#e2d6c0'; ctx.beginPath(); ctx.ellipse(x, yt + 0.01, w * 0.68, w * 0.68 * S, 0, 0, TAU); ctx.fill();
      // drips running down the side
      ctx.fillStyle = '#fbf6ec';
      for (const d of [c.d1, c.d2]) {
        const dx = x + (d - 0.5) * 1.3 * w, len = (0.12 + 0.38 * d) * (yb - yt);
        ctx.beginPath(); ctx.moveTo(dx - 0.028, yt + w * S * 0.6); ctx.lineTo(dx - 0.028, yt + len); ctx.arc(dx, yt + len, 0.028, Math.PI, 0, true); ctx.lineTo(dx + 0.028, yt + w * S * 0.6); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 0.028; ctx.beginPath(); ctx.moveTo(x, yt); ctx.lineTo(x, yt - 0.11); ctx.stroke();
      if (l > 0.02) {
        const f = 1 + 0.12 * Math.sin(t * 11 + c.ph) + 0.08 * Math.sin(t * 17.3 + c.ph * 2), fh = 0.36 * l * f, fw = 0.09 * l, fy = yt - 0.1, sw = Math.sin(t * 3 + c.ph) * 0.035;
        ctx.fillStyle = FLM; ctx.beginPath(); ctx.moveTo(x + sw, fy - fh); ctx.quadraticCurveTo(x + fw * 1.5, fy - fh * 0.3, x, fy); ctx.quadraticCurveTo(x - fw * 1.5, fy - fh * 0.3, x + sw, fy - fh); ctx.fill();
        ctx.fillStyle = 'rgba(110,140,255,0.55)'; ctx.beginPath(); ctx.ellipse(x, fy - fh * 0.08, fw * 0.55, fh * 0.1, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.ellipse(x, fy - fh * 0.32, fw * 0.48, fh * 0.24, 0, 0, TAU); ctx.fill();
      }
    }
    function candles(ctx, I, h, front) {
      const st = I.st, t = I.t;
      if (!st.P) return;
      const L = [];
      for (const c of CAND) { const P = st.P[c.i]; if ((P[1] > h.y) === front) L.push(c); }
      L.sort((a, b) => st.P[a.i][1] * C + st.P[a.i][2] * S - (st.P[b.i][1] * C + st.P[b.i][2] * S));
      for (const c of L) candle(ctx, c, st.P[c.i], st.lit[c.i], t);
    }
    // candlelight (it blooms), and a spark where each one catches again
    function lights(ctx, I, h, front) {
      const st = I.st;
      if (!st.P) return;
      K.add(ctx);
      for (const c of CAND) {
        const P = st.P[c.i];
        if ((P[1] > h.y) !== front) continue;
        const l = st.lit[c.i], x = P[0], y = BY(P[1], P[2] + 0.05 + c.h + 0.22);
        if (l > 0.02) { K.glow(ctx, '#ffb050', x, y, 0.95 * l, 0.6 * l); K.glow(ctx, '#ff9a40', x, y + 0.3, 1.6 * l, 0.16 * l); }
        const e = st.ct - relT(c);
        if (e > 0 && e < 0.45) K.glow(ctx, '#fff4d0', x, y, 0.4 + e * 1.6, 0.9 * (1 - e / 0.45));
      }
      K.norm(ctx);
    }
    // the hymn: a long scroll of staff paper wound about you, edged in gold, notes running along it.
    // It is a real band with a near face and a far one, so it is right from every side.
    function ribbon(ctx, I, h, front) {
      const st = I.st, t = I.t, va = st.hymn;
      if (va < 0.03) return;
      const N = 60, z0 = h.z + 1.0, z1 = h.z + 4.5, turns = 1.2, a0 = t * 0.22 + 0.6;
      const P = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N, a = a0 + u * turns * TAU, taper = Math.min(1, u * 7, (1 - u) * 7), hw = 0.5 * taper, zz = z0 + (z1 - z0) * u + 0.16 * Math.sin(u * 10 - t * 2.1);
        P.push({ x: h.x + Math.cos(a) * RH, y: h.y + Math.sin(a) * RH, z: zz, hw, f: Math.sin(a) > 0 });
      }
      const at = (p, k) => BY(p.y, p.z + k * p.hw);
      ctx.globalAlpha = va;
      // runs of the band on this side of you
      let i = 0;
      while (i < N) {
        if (P[i].f !== front) { i++; continue; }
        let j = i; while (j < N && P[j + 1].f === front) j++;
        const R = P.slice(i, Math.min(N, j + 1) + 1);
        if (R.length > 1) {
          ctx.beginPath();
          R.forEach((p, k) => (k ? ctx.lineTo(p.x, at(p, 1)) : ctx.moveTo(p.x, at(p, 1))));
          for (let k = R.length - 1; k >= 0; k--) ctx.lineTo(R[k].x, at(R[k], -1));
          ctx.closePath();
          ctx.fillStyle = front ? 'rgba(246,240,252,0.7)' : 'rgba(196,184,222,0.55)'; ctx.fill();
          ctx.lineWidth = 0.022; ctx.strokeStyle = front ? 'rgba(80,66,112,0.55)' : 'rgba(80,66,112,0.3)';
          ctx.beginPath();
          for (const k of [-0.5, -0.25, 0, 0.25, 0.5]) R.forEach((p, n) => (n ? ctx.lineTo(p.x, at(p, k)) : ctx.moveTo(p.x, at(p, k))));
          ctx.stroke();
          ctx.lineWidth = 0.035; ctx.strokeStyle = front ? 'rgba(216,178,92,0.9)' : 'rgba(170,140,80,0.6)';
          ctx.beginPath();
          for (const k of [-1, 1]) R.forEach((p, n) => (n ? ctx.lineTo(p.x, at(p, k)) : ctx.moveTo(p.x, at(p, k))));
          ctx.stroke();
        }
        i = j + 1;
      }
      // the notes, travelling along it
      if (front) {
        for (let n = 0; n < 10; n++) {
          const u = (t * 0.035 + n / 10) % 1, p = P[Math.round(u * N)];
          if (!p.f || u < 0.06 || u > 0.94) continue;
          const k = (Math.floor(A.hash(n * 5.7 + Math.floor(t * 0.035 + n / 10)) * 9) - 4) * 0.14, x = p.x, y = at(p, k);
          ctx.fillStyle = '#2a2238'; ctx.strokeStyle = '#2a2238'; ctx.lineWidth = 0.035;
          ctx.beginPath(); ctx.ellipse(x, y, 0.12, 0.085, -0.4, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.moveTo(x + 0.11, y - 0.02); ctx.lineTo(x + 0.11, y - 0.5); ctx.stroke();
          if (n % 3 === 0) { ctx.beginPath(); ctx.moveTo(x + 0.11, y - 0.5); ctx.quadraticCurveTo(x + 0.3, y - 0.38, x + 0.26, y - 0.2); ctx.stroke(); }
        }
      }
      ctx.globalAlpha = 1;
    }
    // the wind coming round: pale streaks curling about you
    function wind(ctx, I, h, front) {
      const st = I.st, ct = st.ct;
      if (ct > 1.4) return;
      const k = 1 - ct / 1.4;
      K.add(ctx); ctx.lineCap = 'round';
      for (let j = 0; j < 5; j++) {
        const hd = WIND + (ct / 1.2) * TAU * 0.75 * (j % 2 ? 1 : -1) * 0.9, r = 2.3 + j * 0.32, z = h.z + 1 + j * 0.75;
        if ((Math.sin(hd - 0.4 * (j % 2 ? 1 : -1)) > 0) !== front) continue;
        ctx.beginPath();
        for (let s = 0; s <= 12; s++) { const a = hd - (s / 12) * 1.3 * (j % 2 ? 1 : -1), x = h.x + Math.cos(a) * r, y = BY(h.y + Math.sin(a) * r, z + Math.sin(s * 0.5) * 0.1); s ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = A.rgb('#e8e4f4', 0.38 * k); ctx.lineWidth = 0.09; ctx.stroke();
      }
      ctx.lineCap = 'butt'; K.norm(ctx);
    }
    function featherUpd(p, dt) { p.z += p.vz * dt; p.x += Math.sin(p.age * 2.2 + p.ph) * dt * 0.5; }
    function featherDraw(ctx, p, bx, by, a) {
      const rk = Math.sin(p.age * 2.2 + p.ph) * 0.6 + p.rot;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(rk); ctx.globalAlpha = a;
      ctx.fillStyle = '#16121c'; ctx.beginPath(); ctx.moveTo(0, -p.len); ctx.quadraticCurveTo(p.len * 0.32, -p.len * 0.3, 0.02, p.len * 0.45); ctx.quadraticCurveTo(-p.len * 0.3, -p.len * 0.2, 0, -p.len); ctx.fill();
      ctx.strokeStyle = 'rgba(220,210,240,0.8)'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(0, -p.len * 0.9); ctx.lineTo(0.02, p.len * 0.62); ctx.stroke();
      ctx.restore();
    }
    function smokeUpd(p, dt) { p.z += dt * 0.8; p.x += Math.sin(p.age * 3 + p.ph) * dt * 0.25; }
    function smokeDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb('#b8b0c0', 0.42 * a * (1 - p.age / p.life)); ctx.beginPath(); ctx.arc(bx, by, 0.07 + p.age * 0.2, 0, TAU); ctx.fill(); }
    // ---- what fills the space round you, as particle layers: a rose window of stained glass high
    // over you, its coloured light slanting down onto you with dust turning in it (it goes dark
    // with the candles), incense smoke climbing off the candles, embers, black feathers rising far
    // out, a great staff of the hymn wound round you with its notes riding it, and the bell tolling
    const RV = A.FX.V;
    RV.def('note', (g, c, v, N) => {
      const col = RV.rgba(RV.hot(c, 0.3), 1), hx = N * 0.4, hy = N * 0.74;
      g.fillStyle = col; g.strokeStyle = col;
      g.save(); g.translate(hx, hy); g.rotate(-0.4); g.beginPath(); g.ellipse(0, 0, N * 0.15, N * 0.105, 0, 0, TAU); g.fill(); g.restore();
      g.lineWidth = N * 0.055; g.beginPath(); g.moveTo(hx + N * 0.125, hy - N * 0.03); g.lineTo(hx + N * 0.125, N * 0.12); g.stroke();
      if (v) { g.beginPath(); g.moveTo(hx + N * 0.1, N * 0.12); g.quadraticCurveTo(hx + N * 0.4, N * 0.28, hx + N * 0.32, N * 0.52); g.quadraticCurveTo(hx + N * 0.3, N * 0.36, hx + N * 0.1, N * 0.3); g.closePath(); g.fill(); }
    }, { vars: 2 });
    const RWIN = (I, h) => [h.x, h.y + 2, h.z + 12.6], RWR = 2.6, RGL = ['#5a32b8', '#b8205a', '#d09018', '#2058b8'];
    function roseWindow(ctx, I, h, pass) {
      if (pass !== 'back') return;
      const lit = 1 - 0.85 * (I.st.dark || 0), p = RWIN(I, h), x = p[0], y = BY(p[1], p[2]), R = RWR, t = I.t;
      ctx.globalCompositeOperation = 'lighter';
      K.glow(ctx, '#8060d0', x, y, R * 2.4, 0.1 * lit);
      ctx.globalCompositeOperation = 'source-over'; ctx.save(); ctx.translate(x, y);
      const ring = (r0, r1, n, off, sh) => {
        for (let i = 0; i < n; i++) {
          const a0 = off + (i / n) * TAU, a1 = a0 + TAU / n, sv = 0.75 + 0.25 * Math.sin(t * 1.3 + i * 1.7 + sh);
          ctx.fillStyle = A.rgb(RGL[(i * 5 + sh) % 4], (0.6 + 0.25 * sv) * lit + 0.12);
          ctx.beginPath(); ctx.arc(0, 0, r1, a0, a1); ctx.arc(0, 0, r0, a1, a0, true); ctx.closePath(); ctx.fill();
        }
      };
      ring(R * 0.62, R * 0.94, 12, -Math.PI / 2, 0); ring(R * 0.3, R * 0.62, 6, -Math.PI / 2 + TAU / 12, 1);
      ctx.fillStyle = A.rgb('#c08a30', 0.5 * lit + 0.15); ctx.beginPath(); ctx.arc(0, 0, R * 0.3, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(26,20,32,0.9)'; ctx.lineWidth = 0.07; ctx.beginPath();
      for (const r of [0.3, 0.46, 0.62]) { ctx.moveTo(R * r, 0); ctx.arc(0, 0, R * r, 0, TAU); }
      for (let i = 0; i < 24; i++) { const a = -Math.PI / 2 + (i / 24) * TAU; ctx.moveTo(Math.cos(a) * R * 0.88, Math.sin(a) * R * 0.88); ctx.lineTo(Math.cos(a) * R * 0.94, Math.sin(a) * R * 0.94); }
      for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (i / 12) * TAU; ctx.moveTo(Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62); ctx.lineTo(Math.cos(a) * R * 0.94, Math.sin(a) * R * 0.94); }
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + TAU / 12 + (i / 6) * TAU; ctx.moveTo(Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3); ctx.lineTo(Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62); }
      for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + ((i + 0.5) / 12) * TAU, cx = Math.cos(a) * R * 0.78, cy = Math.sin(a) * R * 0.78; ctx.moveTo(cx + R * 0.1, cy); ctx.arc(cx, cy, R * 0.1, 0, TAU); }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(214,206,226,0.95)'; ctx.lineWidth = 0.2; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(120,110,140,0.9)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(0, 0, R * 1.06, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    const RCH = (I, h) => K.chest(h, 0, 0), RHZ = RV.plane([0, 0, 1]), RST = RV.plane([0.15, -0.2, 1]);
    const rqVfx = () => [
      { kind: 'glow', side: -1, at: RCH, r: 6.5, sy: 1.1, color: '#9a80d0', alpha: 0.08 },
      { kind: 'draw', draw: roseWindow },
      ...[[-1.1, '#a070ff'], [0, '#ffd890'], [1.1, '#ff80b0']].map(([dx, c]) => ({ kind: 'beam', side: -1, from: (I, h) => { const p = RWIN(I, h); return [p[0] + dx * 0.7, p[1], p[2] - 3.4]; }, to: (I, h) => { const p = K.chest(h, 0, 0); return [p[0] + dx * 0.8, p[1], p[2] - 0.6]; }, width: [0.9, 1.9], color: [c, c], alpha: [0.16, 0.05], glow: 1.6, core: 0, seg: 4 })),
      { local: 1, at: (I, h) => [h.x, h.y + 1, h.z + 2], shape: { k: 'cyl', r: 2.2, h: 8, fy: 0.6 }, rate: 10, life: [1.5, 2.5], speed: [0.05, 0.15], tex: 'glint', size: [0, 0.2, 0], alpha: [0, 0.9, 0], color: ['#ffe8c0'], vis: (I) => 1 - (I.st.dark || 0) },
      { local: 1, add: 0, at: (I, h) => [h.x, h.y, h.z + 1.5], shape: { k: 'ring', r: 2.6, r0: 1.8 }, rate: 6, prewarm: 6, life: [4.5, 6], speed: [0.9, 1.3], dir: 'up', spread: 0.25, orbit: 0.2, tex: 'smoke', size: [0.5, 1.4, 2.4], alpha: [0, 0.22, 0], pick: ['#bdb4c8', '#a89cb8', '#d0c8d8'], rot: [0, TAU], spin: [-0.4, 0.4] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.8], shape: { k: 'cyl', r: 2.6, r0: 1.8, h: 3.8 }, rate: 9, life: [1.4, 2.2], speed: [0.8, 1.4], dir: 'up', tex: 'ember', size: [0.05, 0.07, 0.02], alpha: [0, 1, 0], color: ['#fff0c0', '#ffb050'], vis: (I) => 1 - (I.st.dark || 0) },
      { local: 1, add: 0, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 7.5, r0: 3.6, h: 2 }, rate: 2.2, prewarm: 6, life: [6, 8], speed: [0.6, 1], dir: 'up', orbit: 0.08, tex: 'feather', size: [0.4, 0.5, 0.45], sj: [0.7, 1.3], alpha: [0, 0.95, 0.9, 0], pick: ['#1a1420', '#2a2034'], rot: [0, TAU], spin: [-0.8, 0.8] },
      ...[0, 1, 2, 3, 4].map((k) => ({ kind: 'band', at: (I, h) => [h.x, h.y, h.z + 3.4], axis: () => RST, r: 6.1 + k * 0.17, width: 0.018, glow: 2, color: '#e8e0f0', alpha: 0.2 })),
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 3.4], shape: { k: 'ring', r: 6.8, r0: 6, axis: () => RST }, rate: 3.5, prewarm: 6, life: [5, 7], spinAxis: RST[2], orbit: 0.3, tex: 'note', size: [0.45, 0.55, 0.45], sj: [0.8, 1.2], alpha: [0, 1, 1, 0], pick: ['#ffe8b0', '#f0e8ff'], vis: (I) => I.st.hymn === undefined ? 1 : I.st.hymn },
      { kind: 'ring', ground: 1, every: [3.6, 4.4], life: 3.4, r: [2.6, 9.5], alpha: [0.45, 0.2, 0], width: [0.16, 0.06, 0.03], color: ['#ffe0a0', '#b8a0e0', '#6a5890'] },
      { at: RCH, shape: { k: 'sphere', r: 3 }, rate: 14, when: (I) => ((I.st.dark || 0) > 0.5 ? 1 : 0), life: [1.6, 2.4], speed: 0.4, dir: 'tan', attract: { to: RCH, k: 0.4, swirl: 2.2 }, tex: 'wisp', size: [0.3, 0.6, 0.2], alpha: [0, 0.5, 0], color: ['#b8a0ff', '#6a50b0'] },
    ];
    SIG.requiem = {
      plateZ: 16.5,
      vfx: rqVfx,
      reach: { rx: 15, up: 24, dn: 10 },
      view: { k: 0.62, y: -2.4 },
      init(I, st) { st.ct = PER - 1.5; st.lit = new Float32Array(NC).fill(1); st.fe = 0; st.hymn = 1; st.dark = 0; st.up = 0; st.P = null; },
      tint() { return { c: [96, 80, 110], k: 0.38, e: 0.03, ol: 1.4 }; },
      light(I) { const st = I.st; return { r: 9, c: '#ffc070', f: 0.15 + 0.6 * (1 - st.dark) }; },
      // in the dark you lift your head and look about; when the light comes back you bow again
      pose(I) {
        const b = I.st.up || 0;
        if (b < 0.01) return {};
        const cur = (I.mant && I.mant.cur) || {}, m = (k, v) => (cur[k] || 0) * (1 - b) + v * b;
        return { look: m('look', 0.05), headYaw: m('headYaw', 0.55 * Math.sin(I.t * 1.4)), lean: m('lean', -0.02), armL: m('armL', 0.4), armR: m('armR', 0.4) };
      },
      update(I, dt, h) {
        const st = I.st, t = I.t;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        if (!st.P) st.P = CAND.map(() => [0, 0, 0]);
        let sum = 0;
        for (const c of CAND) {
          const a = c.a + t * 0.16, P = st.P[c.i];
          P[0] = h.x + Math.cos(a) * c.r; P[1] = h.y + Math.sin(a) * c.r; P[2] = h.z + c.z + 0.08 * Math.sin(t * 0.9 + c.ph);
          const l = flameAt(st.ct, c, a), was = st.lit[c.i];
          if (was > 0.5 && l <= 0.5 && !h.preview) for (let k = 0; k < 3; k++) I.add({ x: P[0], y: P[1], z: P[2] + c.h + 0.15 + k * 0.12, life: A.rnd(1.4, 2.2), ph: Math.random() * TAU, upd: smokeUpd, draw: smokeDraw });
          st.lit[c.i] = l; sum += l;
        }
        st.dark = 1 - sum / NC;
        st.hymn += ((st.dark > 0.5 ? 0.1 : 1) - st.hymn) * Math.min(1, dt * 3);
        st.up += ((st.dark > 0.5 ? 1 : 0) - st.up) * Math.min(1, dt * 4);
        st.fe += dt * 2.4 * I.q;
        while (st.fe > 1) {
          st.fe -= 1;
          const a = Math.random() * TAU, r = A.rnd(0.6, 3.4);
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.9, z: h.z + A.rnd(0, 1.5), vz: A.rnd(0.45, 0.9), life: A.rnd(5, 7), fin: 0.8, len: A.rnd(0.42, 0.66), rot: A.rnd(-0.6, 0.6), ph: Math.random() * TAU, upd: featherUpd, draw: featherDraw });
        }
      },
      ground(ctx, I, h) {
        const st = I.st, lit = 1 - st.dark;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.9);
        g.addColorStop(0, 'rgba(18,14,26,' + (0.5 + 0.25 * st.dark) + ')'); g.addColorStop(0.7, 'rgba(18,14,26,' + (0.32 + 0.2 * st.dark) + ')'); g.addColorStop(1, 'rgba(18,14,26,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 2.9, 0, TAU); ctx.fill();
        K.add(ctx);
        const w = ctx.createRadialGradient(0, 0, 0.8, 0, 0, 2.9);
        w.addColorStop(0, 'rgba(255,170,80,0)'); w.addColorStop(0.55, 'rgba(255,170,80,' + (0.2 * lit).toFixed(3) + ')'); w.addColorStop(1, 'rgba(255,170,80,0)');
        ctx.fillStyle = w; ctx.beginPath(); ctx.arc(0, 0, 2.9, 0, TAU); ctx.fill();
        K.norm(ctx);
        // a string of beads, and a few white petals
        ctx.fillStyle = 'rgba(220,214,232,0.7)';
        for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * 2.05, Math.sin(a) * 2.05, i % 10 === 0 ? 0.1 : 0.055, 0, TAU); ctx.fill(); }
        for (const p of PET) {
          ctx.save(); ctx.translate(Math.cos(p.a) * p.r, Math.sin(p.a) * p.r); ctx.rotate(p.rot);
          ctx.fillStyle = '#f4f0f8'; ctx.beginPath(); ctx.ellipse(0, 0, 0.3 * p.s, 0.1 * p.s, 0, 0, TAU); ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      },
      solidBack(ctx, I, h) { ribbon(ctx, I, h, false); candles(ctx, I, h, false); },
      solidFront(ctx, I, h) { candles(ctx, I, h, true); ribbon(ctx, I, h, true); },
      back(ctx, I, h) { lights(ctx, I, h, false); wind(ctx, I, h, false); },
      front(ctx, I, h) { lights(ctx, I, h, true); wind(ctx, I, h, true); },
    };
  }

  // =====================================================================
  // PRISM SOVEREIGN — a great glass prism turns over your head. A shaft of white light falls
  // into it from the sky and comes out split: beams of every colour that sweep round you like a
  // lighthouse. A crown of crystal shards circles your head. You stand with one hand held out to
  // the light and the other behind your back. Every so often the prism spins, the beams fan out
  // all the way round, the crown flies wide, and you turn with it, one hand raised.
  // =====================================================================
  {
    const HUE = ['#ff3b3b', '#ff8a1a', '#ffe23a', '#3aff6a', '#3ad8ff', '#3a6aff', '#a84aff'];
    const PER = 9, PRR = 0.95, PL = 1.75, BL = 4.8, DIP = 0.45, NS = 7;
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    const PJ = (p) => [p[0], BY(p[1], p[2])];
    const CAMV = [0, C, S], LT = nrm([-0.4, 0.45, 0.8]);
    const SL = HUE.map((c) => A.mix(c, '#ffffff', 0.6)), SD = HUE.map((c) => A.mix(c, '#000000', 0.12));
    const evAt = (c) => (c < 0.5 ? K.ease(c / 0.5) : c < 2.6 ? 1 - K.ease((c - 0.5) / 2.1) : 0);
    // the prism in the air: two triangles joined by three faces, turning on two axes
    function prismGeo(st, h, t) {
      const O = [h.x, h.y - 0.2, h.bz + 7.7 + Math.sin(t * 0.9) * 0.14];
      const L = [Math.cos(st.yaw), Math.sin(st.yaw), 0], M = [-Math.sin(st.yaw), Math.cos(st.yaw), 0], V = [];
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
        const ph = st.spin + (k / 3) * TAU, cp = Math.cos(ph) * PRR, sp = Math.sin(ph) * PRR;
        V.push([O[0] + L[0] * PL * s + M[0] * cp, O[1] + L[1] * PL * s + M[1] * cp, O[2] + sp]);
      }
      const F = [];
      for (let k = 0; k < 3; k++) {
        const k2 = (k + 1) % 3, ph = st.spin + ((k + 0.5) / 3) * TAU;
        F.push({ v: [V[k], V[k2], V[3 + k2], V[3 + k]], n: [M[0] * Math.cos(ph), M[1] * Math.cos(ph), Math.sin(ph)], k });
      }
      F.push({ v: [V[0], V[1], V[2]], n: [-L[0], -L[1], 0], k: -1 });
      F.push({ v: [V[3], V[4], V[5]], n: [L[0], L[1], 0], k: -1 });
      return { O, F };
    }
    function facePath(ctx, f) { ctx.beginPath(); f.v.forEach((p, i) => { const q = PJ(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); }
    function prism(ctx, I) {
      const st = I.st, t = I.t, G = st.G;
      if (!G) return;
      const O = G.O, o = PJ(O);
      ctx.lineJoin = 'round';
      // the far faces, seen through the glass
      for (const f of G.F) {
        if (dot(f.n, CAMV) > 0) continue;
        facePath(ctx, f); ctx.fillStyle = 'rgba(160,190,250,0.2)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 0.03; ctx.stroke();
      }
      // inside: the white light comes in at the top and opens into colours
      K.add(ctx);
      const top = PJ([O[0], O[1], O[2] + PRR]);
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(o[0], o[1]); ctx.stroke();
      for (let i = 0; i < 7; i++) {
        const th = st.dir + (i - 3) * 0.15, e = PJ([O[0] + Math.cos(th) * PRR * 0.95, O[1] + Math.sin(th) * PRR * 0.95, O[2] - PRR * 0.3]);
        ctx.strokeStyle = A.rgb(HUE[i], 0.75); ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(e[0], e[1]); ctx.stroke();
      }
      K.glow(ctx, '#ffffff', o[0], o[1], 0.7 + 0.2 * st.ev, 0.5);
      ctx.lineCap = 'butt';
      K.norm(ctx);
      // the near faces: clear glass, brighter at the edges, a glint sliding over
      for (const f of G.F) {
        const fc = dot(f.n, CAMV);
        if (fc <= 0) continue;
        facePath(ctx, f);
        if (f.k >= 0) {
          const a = PJ(f.v[0]), b = PJ(f.v[1]), g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
          g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.25, 'rgba(210,228,255,0.18)'); g.addColorStop(0.75, 'rgba(210,228,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0.45)');
          ctx.fillStyle = g; ctx.fill();
          // a film of colour along it
          const c = PJ(f.v[3]), hg = ctx.createLinearGradient(a[0], a[1], c[0], c[1]), off = Math.floor(t * 2 + f.k * 2);
          for (let i = 0; i < 4; i++) hg.addColorStop(i / 3, A.rgb(HUE[(off + i * 2) % 7], 0.2));
          K.add(ctx); ctx.fillStyle = hg; ctx.fill();
          // the glint
          const gp = ((t * 0.33 + f.k * 0.37) % 1.7) - 0.35;
          if (gp > -0.1 && gp < 1) {
            const g0 = Math.max(0, gp), g1 = Math.min(1, gp + 0.1);
            const p0 = PJ(lerp3(f.v[0], f.v[3], g0)), p1 = PJ(lerp3(f.v[1], f.v[2], g0)), p2 = PJ(lerp3(f.v[1], f.v[2], g1)), p3 = PJ(lerp3(f.v[0], f.v[3], g1));
            ctx.fillStyle = A.rgb('#ffffff', 0.4 * fc); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.closePath(); ctx.fill();
          }
          K.norm(ctx);
          facePath(ctx, f);
        } else { ctx.fillStyle = 'rgba(232,242,255,0.34)'; ctx.fill(); }
        // bevelled edges: a soft wide line under a hard bright one
        ctx.strokeStyle = 'rgba(190,220,255,0.4)'; ctx.lineWidth = 0.12; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 0.045; ctx.stroke();
      }
    }
    // the shaft of light coming down into it (light, so it blooms)
    function shaft(ctx, I) {
      const st = I.st, G = st.G;
      if (!G) return;
      const O = G.O, a = PJ([O[0], O[1], O[2] + 11]), b = PJ([O[0], O[1], O[2] + PRR * 0.6]);
      K.add(ctx);
      const lg = ctx.createLinearGradient(0, a[1], 0, b[1]);
      lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(1, A.rgb('#ffffff', 0.5 + 0.3 * st.ev));
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(a[0] - 0.55, a[1]); ctx.lineTo(a[0] + 0.55, a[1]); ctx.lineTo(b[0] + 0.12, b[1]); ctx.lineTo(b[0] - 0.12, b[1]); ctx.closePath(); ctx.fill();
      K.glow(ctx, '#ffffff', b[0], b[1] + 0.5, 1.5 + 0.6 * st.ev, 0.16 + 0.12 * st.ev);
      K.norm(ctx);
    }
    // beams of colour out of the prism, real lines in the air: the ones coming your way are short,
    // the ones going sideways long, as they sweep round
    function beams(ctx, I, h, front) {
      const st = I.st, G = st.G;
      if (!G) return;
      const O = G.O, o = PJ(O), ev = st.ev, t = I.t, n = ev > 0.04 ? 21 : 7, spread = 0.15 + ev * (TAU / 21 - 0.15);
      K.add(ctx);
      for (let i = 0; i < n; i++) {
        const th = st.dir + (i - (n - 1) / 2) * spread, cth = Math.cos(th), sth = Math.sin(th);
        if ((sth > 0) !== front) continue;
        const dip = DIP + 0.08 * Math.sin(t * 1.3 + i), L = BL * (0.9 + 0.1 * Math.sin(t * 2 + i * 1.7));
        const e = PJ([O[0] + cth * Math.cos(dip) * L, O[1] + sth * Math.cos(dip) * L, O[2] - Math.sin(dip) * L]), col = HUE[i % 7];
        const dx = e[0] - o[0], dy = e[1] - o[1], dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl, w1 = 0.18 + 0.45 * Math.min(1, dl / L);
        const g = ctx.createLinearGradient(o[0], o[1], e[0], e[1]);
        const ba = n > 7 ? 0.55 : 1;
        g.addColorStop(0, A.rgb(col, 0.3 * ba)); g.addColorStop(0.12, A.rgb(col, 0.8 * ba)); g.addColorStop(0.5, A.rgb(col, 0.36 * ba)); g.addColorStop(1, A.rgb(col, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(o[0] + nx * 0.05, o[1] + ny * 0.05); ctx.lineTo(e[0] + nx * w1, e[1] + ny * w1); ctx.lineTo(e[0] - nx * w1, e[1] - ny * w1); ctx.lineTo(o[0] - nx * 0.05, o[1] - ny * 0.05); ctx.closePath(); ctx.fill();
        if (I.q >= 0.7) { ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(o[0] + dx * 0.5, o[1] + dy * 0.5); ctx.stroke(); }
      }
      K.norm(ctx);
    }
    // the crown: crystal shards (six-sided, pointed both ends) circling your head, each turning
    function shardGeo(st, t, i) {
      const hd = st.hd, ev = st.ev, ph = (i / NS) * TAU + st.cr, rc = 1.45 + 0.8 * ev, cp = Math.cos(ph), sp = Math.sin(ph);
      const c = [hd[0] + cp * rc, hd[1] + sp * rc, hd[2] + 0.12 * Math.sin(t * 1.6 + i * 1.3) + 0.45 * ev];
      const a = nrm([cp * 0.38, sp * 0.38, 1]), b1 = [-sp, cp, 0], b2 = cross(a, b1);
      const hh = 0.66 + 0.1 * (i % 2), hb = 0.4, rr = 0.23, sa = t * 1.7 + i, R = [];
      for (let k = 0; k < 6; k++) { const q = sa + (k / 6) * TAU, cq = Math.cos(q) * rr, sq = Math.sin(q) * rr; R.push([c[0] + b1[0] * cq + b2[0] * sq, c[1] + b1[1] * cq + b2[1] * sq, c[2] + b1[2] * cq + b2[2] * sq]); }
      return { c, T: [c[0] + a[0] * hh, c[1] + a[1] * hh, c[2] + a[2] * hh], B: [c[0] - a[0] * hb, c[1] - a[1] * hb, c[2] - a[2] * hb], R, i };
    }
    function shard(ctx, g) {
      const { c, T, B, R, i } = g;
      ctx.lineJoin = 'round';
      for (let k = 0; k < 6; k++) {
        const k2 = (k + 1) % 6;
        for (const F of [[T, R[k], R[k2]], [B, R[k2], R[k]]]) {
          let n = cross(sub(F[1], F[0]), sub(F[2], F[0]));
          const m = [(F[0][0] + F[1][0] + F[2][0]) / 3, (F[0][1] + F[1][1] + F[2][1]) / 3, (F[0][2] + F[1][2] + F[2][2]) / 3];
          if (dot(n, sub(m, c)) < 0) n = [-n[0], -n[1], -n[2]];
          n = nrm(n);
          if (dot(n, CAMV) <= 0) continue;
          const lit = Math.max(0, dot(n, LT)), p0 = PJ(F[0]), p1 = PJ(F[1]), p2 = PJ(F[2]);
          ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.closePath();
          ctx.fillStyle = A.rgb(A.mix(SD[i], SL[i], 0.25 + 0.75 * lit), 0.92); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 0.02; ctx.stroke();
        }
      }
    }
    function crown(ctx, I, h, front) {
      const st = I.st;
      if (!st.SH) return;
      const L = st.SH.filter((g) => (g.c[1] > st.hd[1]) === front).sort((a, b) => a.c[1] * C + a.c[2] * S - (b.c[1] * C + b.c[2] * S));
      for (const g of L) shard(ctx, g);
    }
    function glints(ctx, I, front) {
      const st = I.st, t = I.t;
      if (!st.SH) return;
      K.add(ctx);
      for (const g of st.SH) {
        if ((g.c[1] > st.hd[1]) !== front) continue;
        const p = PJ(g.c), tp = PJ(g.T), tw = Math.pow(Math.max(0, Math.sin(t * 2.3 + g.i * 1.9)), 12);
        K.glow(ctx, HUE[g.i], p[0], p[1], 0.55 + 0.3 * st.ev, 0.4 + 0.3 * st.ev);
        if (tw > 0.05) { ctx.fillStyle = A.rgb('#ffffff', tw); K.flare(ctx, tp[0], tp[1], 0.5 * tw, 0.05, 0.3); ctx.fill(); }
      }
      K.norm(ctx);
    }
    // ---- what fills the space round you, as particle layers: the spectrum thrown out of the prism
    // in six bands sweeping round over the ground like a lighthouse, a splash of colour where it
    // lands, motes of every colour swirling round you, prism shards on a ring, caustics on the floor
    const PSV = A.FX.V, PSO = (I, h) => (I.st.G ? I.st.G.O : K.head(h, 1.5)), PSC = (I, h) => K.chest(h, 0, 0), PSB = PSV.plane([0.15, -0.25, 1]);
    const SPEC = ['#ff4a6a', '#ff9a3a', '#ffe24a', '#4aff8a', '#4ac8ff', '#8a5aff'], PSLAND = (I, h, k) => { const a = I.t * 0.25 + k * 0.16; return [h.x + Math.cos(a) * 8, h.y + Math.sin(a) * 6.5, h.z]; };
    // a shard of prism glass turning on the ring, faceted, its edges catching one colour of the spectrum
    function prismShard(ctx, p, i, I) {
      const t = I.t * (0.7 + i * 0.08) + i * 1.3, tl = 0.5 * Math.sin(i * 1.9), L = 0.55, w = 0.2, ct = Math.cos(tl), sn = Math.sin(tl), col = SPEC[i % 6];
      const V = [[0, 0, L], [0, 0, -L]];
      for (let k = 0; k < 3; k++) { const a = (k * TAU) / 3 + t; V.push([Math.cos(a) * w, Math.sin(a) * w, 0]); }
      const Q = V.map(([x, y, z]) => { const y2 = y * ct - z * sn, z2 = y * sn + z * ct; return [p[0] + x, BY(p[1] + y2, p[2] + z2), p[1] + y2]; });
      const F = [];
      for (let k = 0; k < 3; k++) { const a = 2 + k, b = 2 + ((k + 1) % 3); F.push([0, a, b, k], [1, a, b, k + 3]); }
      F.sort((f, g) => (Q[g[0]][2] + Q[g[1]][2] + Q[g[2]][2]) - (Q[f[0]][2] + Q[f[1]][2] + Q[f[2]][2]));
      ctx.globalCompositeOperation = 'source-over'; ctx.lineJoin = 'round';
      for (const [a, b, c, k] of F) { ctx.fillStyle = k % 2 ? 'rgba(235,242,255,0.55)' : 'rgba(200,214,240,0.45)'; ctx.beginPath(); ctx.moveTo(Q[a][0], Q[a][1]); ctx.lineTo(Q[b][0], Q[b][1]); ctx.lineTo(Q[c][0], Q[c][1]); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = A.rgb(col, 0.85); ctx.lineWidth = 0.03; ctx.beginPath();
      for (let k = 0; k < 3; k++) { const q = Q[2 + k]; ctx.moveTo(Q[0][0], Q[0][1]); ctx.lineTo(q[0], q[1]); ctx.lineTo(Q[1][0], Q[1][1]); }
      ctx.stroke();
      ctx.globalCompositeOperation = 'lighter'; K.glow(ctx, col, Q[0][0], Q[0][1], 0.35, 0.6);
    }
    const psVfx = () => [
      { kind: 'glow', side: -1, at: PSC, r: 7, sy: 1, color: '#ffffff', alpha: 0.07 },
      ...SPEC.map((c, k) => ({ kind: 'beam', from: PSO, to: (I, h) => PSLAND(I, h, k), width: [0.12, 0.75], color: [c, c], alpha: [0.32, 0.08], glow: 1.5, core: 0.4, seg: 4 })),
      { ground: 1, at: (I, h) => PSLAND(I, h, 2.5), shape: { k: 'disk', r: 1.6 }, rate: 24, life: [0.4, 0.8], tex: 'glint', size: [0, 0.4, 0], alpha: [0, 1, 0], pick: SPEC },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.5], shape: { k: 'cyl', r: 6.5, r0: 2.5, h: 6 }, rate: 30, prewarm: 3, life: [2, 3], orbit: 0.8, speed: [0.2, 0.5], dir: 'up', tex: 'dust', size: [0.05, 0.08, 0.04], alpha: [0, 1, 0], pick: SPEC },
      { kind: 'orbit', at: PSC, n: 6, r: [5.2, 5.2, 5.2, 5.2, 5.2, 5.2], tilts: [0.35, 0.35, 0.35, 0.35, 0.35, 0.35], yaws: [0.4, 0.4, 0.4, 0.4, 0.4, 0.4], speed: 0.4, bob: 0.3, draw: prismShard, trail: { time: 0.7, width: [0.06, 0], color: ['#ffffff', '#ff8ab0', '#8ad8ff'], alpha: [0.45, 0] } },
      { kind: 'band', at: PSC, axis: () => PSB, r: 5.2, width: 0.03, glow: 4, color: '#ffffff', alpha: 0.28 },
      { ground: 1, local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'ring', r: 6, r0: 2.2 }, rate: 14, life: [0.6, 1.2], tex: 'glint', size: [0, 0.35, 0], alpha: [0, 0.9, 0], pick: SPEC },
      { local: 1, at: PSC, shape: { k: 'shell', r: 8, r0: 3.5 }, rate: 10, life: [0.6, 1.2], tex: 'star', size: [0, 0.28, 0], alpha: [0, 1, 0], pick: ['#ffffff'].concat(SPEC) },
    ];
    SIG.prismsovereign = {
      plateZ: 12.2,
      vfx: psVfx,
      reach: { rx: 16, up: 22, dn: 10 },
      view: { k: 0.52, y: -3.9 },
      init(I, st) { st.ct = PER - 2; st.ev = 0; st.spin = 0; st.yaw = 0.3; st.dir = -1.2; st.cr = 0; st.G = null; st.SH = null; st.hd = [0, 0, 0]; },
      tint() { return { c: [232, 238, 255], k: 0.3, e: 0.2, ol: 1.3 }; },
      light(I) { return { r: 10 + 3 * (I.st.ev || 0), c: '#ffffff', f: 0.6 + 0.6 * (I.st.ev || 0) }; },
      // as the prism spins you turn once with it, one hand raised to it
      pose(I) {
        const st = I.st, b = st.ev || 0;
        if (b < 0.01) return {};
        const cur = (I.mant && I.mant.cur) || {}, m = (k, v) => (cur[k] || 0) * (1 - b) + v * b;
        return { armR: m('armR', 2.25), armRside: m('armRside', 0.55), look: m('look', 0.5), lean: m('lean', -0.1), spin: TAU * K.ease(Math.min(1, st.ct / 2.2)) };
      },
      update(I, dt, h) {
        const st = I.st, t = I.t;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.ev = evAt(st.ct);
        st.spin += dt * (0.6 + 10 * st.ev); st.yaw += dt * (0.18 + 1.2 * st.ev); st.dir += dt * (0.5 + 1.8 * st.ev); st.cr += dt * (0.55 + 2.6 * st.ev);
        st.hd = K.head(h, 0.75);
        st.G = prismGeo(st, h, t);
        st.SH = []; for (let i = 0; i < NS; i++) st.SH.push(shardGeo(st, t, i));
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const pg = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.9);
        pg.addColorStop(0, 'rgba(235,242,255,0.36)'); pg.addColorStop(1, 'rgba(235,242,255,0)');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, 2.9, 0, TAU); ctx.fill();
        // a small band of every colour, turning, and light netted through the glass
        K.add(ctx);
        const cg = ctx.createConicGradient(st.dir, 0, 0);
        for (let i = 0; i <= 7; i++) cg.addColorStop(i / 7, HUE[i % 7]);
        ctx.globalAlpha = 0.32 + 0.3 * st.ev; ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(0, 0, 2.15, 0, TAU); ctx.arc(0, 0, 1.78, 0, TAU, true); ctx.fill();
        ctx.globalAlpha = 1; ctx.lineWidth = 0.045;
        for (let i = 0; i < 3; i++) {
          ctx.strokeStyle = A.rgb(HUE[(i * 2 + Math.floor(t)) % 7], 0.4);
          ctx.beginPath();
          for (let j = 0; j <= 36; j++) { const a = (j / 36) * TAU, r = 0.65 + i * 0.36 + 0.14 * Math.sin(a * (3 + i) + t * (0.8 + i * 0.2)); j ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
          ctx.stroke();
        }
        if (st.ct < 1.6) { const e = st.ct / 1.6, r = 2 + K.ease(e) * 4; ctx.strokeStyle = A.rgb('#ffffff', 0.6 * (1 - e)); ctx.lineWidth = 0.16; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
        K.norm(ctx);
        ctx.restore();
      },
      solidBack(ctx, I, h) { crown(ctx, I, h, false); prism(ctx, I); },
      solidFront(ctx, I, h) { crown(ctx, I, h, true); },
      back(ctx, I, h) { shaft(ctx, I); beams(ctx, I, h, false); glints(ctx, I, false); },
      front(ctx, I, h) { beams(ctx, I, h, true); glints(ctx, I, true); },
      post(ctx, I, h) {
        if (!h.faces || !h.faces.length) return;
        // light split across you
        const st = I.st, t = I.t;
        K.add(ctx); facesPath(ctx, h.faces);
        const g = ctx.createLinearGradient(h.x - 1.2, 0, h.x + 1.2, 0), o = Math.floor(t * 3);
        for (let i = 0; i < 4; i++) g.addColorStop(i / 3, HUE[(o + i * 2) % 7]);
        ctx.globalAlpha = 0.14 + 0.2 * st.ev; ctx.fillStyle = g; ctx.fill(); ctx.globalAlpha = 1;
        K.norm(ctx);
      },
    };
  }

  // =====================================================================
  // CRIMSON ECLIPSE — a sun hangs over you and a red moon, a real ball nearer to you than the
  // sun, slides across in front of it. You shade your eyes and look up. At totality the corona
  // streams out in every direction round the black-red moon, beads of light break along the
  // rim, you drop your hand to stare — then the diamond ring flashes and you flinch from it.
  // Under you, every gap in the light on the ground is a little crescent.
  // =====================================================================
  {
    const RED = '#ff2a3a', SUN = '#fff0d8', PER = 12, SR = 1.42, MR = 1.5, CAMV = [0, C, S], CSC = 1.32;
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const off = (c) => (c < 4 ? -4.2 * Math.pow(1 - c / 4, 1.5) : c < 7 ? 0.06 * ((c - 4) / 3 - 0.5) : c < 11 ? 0.03 + 4.2 * Math.pow((c - 7) / 4, 1.5) : 4.23 + (c - 11));
    // streamers: mostly across your view, some leaning toward you or away
    const U = [0, -S, C], STRM = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU + A.hash(i * 3.1) * 0.3, k = (A.hash(i * 7.7) - 0.5) * 1.1;
      STRM.push({ d: nrm([Math.cos(a), Math.sin(a) * U[1] + k * C, Math.sin(a) * U[2] + k * S]), len: 1.1 + A.hash(i * 5.3) * 2.2, w: 0.2 + A.hash(i * 2.2) * 0.22, bend: (A.hash(i * 9.9) - 0.5) * 0.9, i });
    }
    // marks on the moon, on its surface, turning slowly with it
    const MAR = [];
    for (let i = 0; i < 7; i++) { const a = A.hash(i * 4.4) * TAU, z = A.hash(i * 2.6) * 1.6 - 0.8, r = Math.sqrt(1 - z * z); MAR.push({ v: [Math.cos(a) * r, Math.sin(a) * r, z], s: 0.16 + A.hash(i * 6.2) * 0.22 }); }
    const DAP = [];
    for (let i = 0; i < 22; i++) { const a = A.hash(i * 4.7) * TAU, r = 0.9 + Math.sqrt(A.hash(i * 1.9)) * 1.45; DAP.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, s: 0.1 + A.hash(i * 7.3) * 0.09 }); }
    const sunAt = (I, h) => [h.x, h.y - 1.0, h.bz + 8.9 + Math.sin(I.t * 0.6) * 0.08];
    // the sun and the moon: solid, unbloomed, drawn behind you
    function bodies(ctx, I, h) {
      const st = I.st, t = I.t, o = st.o, cor = st.cor, c = st.S, x = c[0], y = BY(c[1], c[2]);
      const mx = x + o, my = y, ma = cl((4.0 - Math.abs(o)) / 0.8), bare = cl(Math.abs(o) / 1.8);
      ctx.translate(x, y); ctx.scale(CSC, CSC); ctx.translate(-x, -y);
      K.add(ctx);
      K.glow(ctx, '#ffd8a0', x, y, 4.2 + 2.4 * bare, 0.25 + 0.45 * bare);
      if (cor > 0.02) { K.glow(ctx, RED, x, y, 6, 0.5 * cor); K.glow(ctx, '#ffc8d0', x, y, SR * 2.1, 0.4 * cor); }
      K.norm(ctx);
      const sg = ctx.createRadialGradient(x, y, 0, x, y, SR);
      sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.65, SUN); sg.addColorStop(1, '#ffb070');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, SR, 0, TAU); ctx.fill();
      if (ma <= 0.01) return;
      ctx.globalAlpha = ma;
      // the moon: lit from behind, so its face is dark, burning red at the edge
      ctx.fillStyle = '#17030a'; ctx.beginPath(); ctx.arc(mx, my, MR, 0, TAU); ctx.fill();
      ctx.save(); ctx.clip();
      const rot = t * 0.08, cr = Math.cos(rot), sr = Math.sin(rot);
      for (const M of MAR) {
        const vx = M.v[0] * cr - M.v[1] * sr, vy = M.v[0] * sr + M.v[1] * cr, vz = M.v[2], f = vy * C + vz * S;
        if (f <= 0.05) continue;
        const px = vx, py = vy * S - vz * C;
        ctx.save(); ctx.translate(mx + px * MR * 0.95, my + py * MR * 0.95); ctx.rotate(Math.atan2(py, px)); ctx.scale(f, 1);
        ctx.fillStyle = 'rgba(70,6,16,0.55)'; ctx.beginPath(); ctx.arc(0, 0, M.s * MR * 0.6, 0, TAU); ctx.fill();
        ctx.restore();
      }
      const rg = ctx.createRadialGradient(mx, my, MR * 0.45, mx, my, MR);
      rg.addColorStop(0, 'rgba(120,0,16,0)'); rg.addColorStop(0.8, 'rgba(150,10,28,' + (0.2 + 0.3 * cor) + ')'); rg.addColorStop(1, 'rgba(230,30,50,' + (0.45 + 0.4 * cor) + ')');
      ctx.fillStyle = rg; ctx.fillRect(mx - MR, my - MR, MR * 2, MR * 2);
      // the side toward the sun catches a thin crescent of fire
      if (Math.abs(o) > 0.05) {
        const s = -Math.sign(o), k = cl(Math.abs(o) / 1.2);
        const lg = ctx.createLinearGradient(mx + s * MR, my, mx + s * MR * 0.55, my);
        lg.addColorStop(0, 'rgba(255,90,60,' + 0.55 * k + ')'); lg.addColorStop(1, 'rgba(255,90,60,0)');
        ctx.fillStyle = lg; ctx.fillRect(mx - MR, my - MR, MR * 2, MR * 2);
      }
      ctx.restore();
      ctx.strokeStyle = A.rgb(RED, 0.55 + 0.4 * cor); ctx.lineWidth = 0.07; ctx.beginPath(); ctx.arc(mx, my, MR, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // the corona, the beads and the diamond ring: light, so they bloom
    function corona(ctx, I, h) {
      const st = I.st, t = I.t, o = st.o, cor = st.cor, c = st.S, x = c[0], y = BY(c[1], c[2]), mx = x + o;
      ctx.save(); ctx.translate(x, y); ctx.scale(CSC, CSC); ctx.translate(-x, -y);
      // nothing of the light shows through the moon
      ctx.beginPath(); ctx.rect(x - 30, y - 30, 60, 60); ctx.arc(mx, y, MR * 0.99, 0, TAU, true); ctx.clip();
      K.add(ctx);
      if (cor > 0.02) {
        const rot = t * 0.06, cr = Math.cos(rot), sr = Math.sin(rot);
        const SP = new Path2D(), LP = new Path2D();
        for (const s of STRM) {
          const d = [s.d[0] * cr - s.d[1] * sr, s.d[0] * sr + s.d[1] * cr, s.d[2]];
          const side = nrm([d[1] * CAMV[2] - d[2] * CAMV[1], d[2] * CAMV[0] - d[0] * CAMV[2], d[0] * CAMV[1] - d[1] * CAMV[0]]);
          const L = SR + s.len * (0.55 + 0.45 * cor) * (1 + 0.08 * Math.sin(t * 1.3 + s.i)), Lm = SR + (L - SR) * 0.5;
          const b = [d[0] * SR, d[1] * SR * S - d[2] * SR * C];
          const m = [d[0] * Lm + side[0] * s.bend, (d[1] * Lm + side[1] * s.bend) * S - (d[2] * Lm + side[2] * s.bend) * C];
          const e = [d[0] * L + side[0] * s.bend * 1.6, (d[1] * L + side[1] * s.bend * 1.6) * S - (d[2] * L + side[2] * s.bend * 1.6) * C];
          let px = -b[1], py = b[0]; const pl = Math.hypot(px, py) || 1; px /= pl; py /= pl;
          const w = s.w * (0.5 + 0.5 * Math.hypot(b[0], b[1]) / SR);
          SP.moveTo(x + b[0] + px * w, y + b[1] + py * w); SP.quadraticCurveTo(x + m[0] + px * w * 0.6, y + m[1] + py * w * 0.6, x + e[0], y + e[1]);
          SP.quadraticCurveTo(x + m[0] - px * w * 0.6, y + m[1] - py * w * 0.6, x + b[0] - px * w, y + b[1] - py * w); SP.closePath();
          LP.moveTo(x + b[0], y + b[1]); LP.quadraticCurveTo(x + m[0], y + m[1], x + e[0], y + e[1]);
        }
        ctx.fillStyle = A.rgb('#ff2a40', 0.34 * cor); ctx.fill(SP);
        ctx.fillStyle = A.rgb('#ff7088', 0.1 * cor); ctx.fill(SP);
        ctx.strokeStyle = A.rgb('#ffd0d8', 0.32 * cor); ctx.lineWidth = 0.045; ctx.stroke(LP);
        // prominences peeking round the rim
        ctx.fillStyle = A.rgb('#ff4a5a', 0.85 * cor);
        for (let i = 0; i < 5; i++) {
          const a = i * 1.37 + 0.4, hg = 0.16 + 0.1 * Math.sin(t * 1.5 + i), ca = Math.cos(a), sa = Math.sin(a);
          ctx.beginPath(); ctx.moveTo(mx + Math.cos(a - 0.1) * MR, y + Math.sin(a - 0.1) * MR); ctx.quadraticCurveTo(mx + ca * (MR + hg * 2), y + sa * (MR + hg * 2), mx + Math.cos(a + 0.12) * MR, y + Math.sin(a + 0.12) * MR); ctx.closePath(); ctx.fill();
        }
        // stars come out
        for (let i = 0; i < 12; i++) {
          const a = A.hash(i * 3.9) * TAU, r = 3.6 + A.hash(i * 7.7) * 3, k = (0.5 + 0.5 * Math.sin(t * 2 + i)) * cor;
          ctx.fillStyle = A.rgb('#ffffff', k); K.flare(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7, 0.22, 0.15, 0); ctx.fill();
        }
      }
      // beads of light, and the diamond ring, on the side the moon is leaving uncovered
      const ao = Math.abs(o), ea = o > 0 ? Math.PI : 0;
      if (ao > 0.005 && ao < 0.2) {
        for (let i = 0; i < 6; i++) { const a = ea + (i - 2.5) * 0.15, k = 0.5 + 0.5 * Math.sin(t * 9 + i * 2); K.glow(ctx, '#ffffff', x + Math.cos(a) * SR, y + Math.sin(a) * SR, 0.28 + 0.18 * k, 0.9); }
      }
      if (st.dr > 0.01) {
        const k = st.dr, px = x + Math.cos(ea) * SR, py = y + Math.sin(ea) * SR;
        K.glow(ctx, '#ffffff', px, py, 1.4 + 2.4 * k, k);
        ctx.fillStyle = A.rgb('#ffffff', k); K.flare(ctx, px, py, 1.1 + 3.2 * k, 0.05, 0.2); ctx.fill();
        ctx.strokeStyle = A.rgb('#fff0f0', 0.7 * k); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(mx, y, MR * 1.03, 0, TAU); ctx.stroke();
      }
      K.norm(ctx);
      ctx.restore();
    }
    function emberUpd(p, dt) { p.vz += dt * 0.4; p.x += Math.sin(p.age * 2 + p.ph) * dt * 0.4; }
    // ---- particle layers: the sun's light behind it all, the corona streaming outward in long red
    // threads at totality, red light raining slowly down from the corona, a ring flying out across
    // the sky at the diamond ring, and a ring on the ground as totality begins
    const CV = A.FX.V, CPL = CV.plane([0, C, S]), SUNC = (I, h) => I.st.S || sunAt(I, h);
    const ceVfx = () => [
      { kind: 'glow', side: -1, at: SUNC, r: 8, sy: 1, color: '#ff5a50', alpha: 0.1 },
      { side: -1, at: SUNC, shape: { k: 'ring', r: MR * CSC * 1.05, r0: MR * CSC * 0.98, axis: () => CPL }, rate: 60, life: [0.8, 1.5], speed: [2, 3.6], drag: 0.5, tex: 'streak', stretch: 0.32, maxLen: 1.6, size: [0.05, 0.04, 0], alpha: [0, 0.9, 0], pick: ['#ff3a4a', '#ff8090', '#ffd0d8'], when: (I) => I.st.cor },
      { side: -1, at: SUNC, shape: { k: 'ring', r: SR * CSC * 2.6, r0: SR * CSC * 1.2, axis: () => CPL }, rate: 10, life: [2, 3], speed: [0.3, 0.6], dir: 'down', tex: 'spark', size: [0, 0.14, 0], alpha: [0, 0.9, 0], pick: ['#ff4a5a', '#ffb0b8'], when: (I) => 0.2 + 0.8 * I.st.cor },
      { kind: 'ring', side: -1, at: SUNC, axis: () => CPL, fire: (I) => { const d = I.st.dr > 0.15, f = d && !I.st._dd; I.st._dd = d; return f; }, life: 1.4, r: [SR * CSC, 10], alpha: [0.7, 0.3, 0], width: [0.16, 0.06, 0.02], color: ['#ffffff', '#ffb0c0', '#ff2a3a'] },
      { kind: 'ring', ground: 1, fire: (I) => { const c = I.st.cor > 0.5, f = c && !I.st._cc; I.st._cc = c; return f; }, life: 2, r: [1.5, 8], alpha: [0.55, 0.2, 0], width: [0.14, 0.06, 0.03], color: ['#ffd0d8', '#ff2a3a', '#4a0010'] },
    ];
    SIG.crimsoneclipse = {
      vfx: ceVfx,
      reach: { rx: 15, up: 22, dn: 10 },
      plateZ: 14.6,
      view: { k: 0.5, y: -4 },
      init(I, st) { st.ct = 2.4; st.o = off(st.ct); st.cor = 0; st.em = 0; st.dr = 0; st.S = [0, 0, 0]; st.awe = 0; st.fl = 0; },
      tint(I) { const c = (I.st && I.st.cor) || 0; return { c: [255 - 195 * c, 214 - 208 * c, 196 - 182 * c], k: 0.2 + 0.58 * c, e: 0.02, ol: 1.5 }; },
      light(I) { const st = I.st; return st.cor > 0.3 ? { r: 9, c: RED, f: 0.6 } : { r: 11, c: '#ffd8b0', f: 0.5 + 0.4 * cl(Math.abs(st.o) / 1.5) }; },
      // at totality you lower your hand and stare; the diamond ring makes you flinch
      pose(I) {
        const st = I.st, a = st.awe || 0, f = st.fl || 0;
        if (a < 0.01 && f < 0.01) return {};
        const cur = (I.mant && I.mant.cur) || {}, m = (k, v, w) => (cur[k] || 0) * (1 - w) + v * w;
        const o = { armR: m('armR', 0.3, a), armRside: m('armRside', -0.28, a), armL: m('armL', 0.3, a), armLside: m('armLside', 0.34, a), look: m('look', 0.66, a), lean: m('lean', -0.04, a) };
        if (f > 0.01) { o.armR = o.armR * (1 - f) + 2.7 * f; o.armRside = o.armRside * (1 - f) - 0.8 * f; o.look = o.look * (1 - f) + 0.28 * f; o.lean = o.lean * (1 - f) - 0.16 * f; }
        return o;
      },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.o = off(st.ct);
        st.cor = Math.pow(cl(1 - Math.abs(st.o) / 0.5), 1.5);
        st.dr = st.o > 0.02 && st.o < 0.5 ? Math.sin(Math.PI * (st.o - 0.02) / 0.48) : 0;
        st.S = sunAt(I, h);
        st.awe += ((st.cor > 0.6 ? 1 : 0) - st.awe) * Math.min(1, dt * 3);
        st.fl += ((st.dr > 0.15 ? 1 : 0) - st.fl) * Math.min(1, dt * (st.dr > 0.15 ? 14 : 2.5));
        st.em += dt * (4 + 12 * st.cor) * I.q;
        while (st.em > 1) {
          st.em -= 1;
          const a = Math.random() * TAU, r = A.rnd(0.5, 2.6);
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.9, z: h.z + A.rnd(0, 1), vz: A.rnd(0.6, 1.4), life: A.rnd(1.5, 2.5), sz: A.rnd(0.06, 0.12), add: 1, ph: Math.random() * TAU, upd: emberUpd,
            draw(ctx, p, bx, by, al) { K.glow(ctx, RED, bx, by, p.sz * 5, al); ctx.fillStyle = A.rgb('#ffd0d0', al); ctx.fillRect(bx - p.sz * 0.4, by - p.sz * 0.4, p.sz * 0.8, p.sz * 0.8); } });
        }
      },
      ground(ctx, I, h) {
        const st = I.st, o = st.o, cor = st.cor;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const ug = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.7);
        ug.addColorStop(0, 'rgba(40,2,14,' + (0.14 + 0.5 * cor) + ')'); ug.addColorStop(0.7, 'rgba(50,2,18,' + (0.08 + 0.4 * cor) + ')'); ug.addColorStop(1, 'rgba(50,2,18,0)');
        ctx.fillStyle = ug; ctx.beginPath(); ctx.arc(0, 0, 2.7, 0, TAU); ctx.fill();
        // the moon's shadow sliding across the ground, the opposite way to the moon
        const sk = cl(1 - Math.abs(o) / 4.2);
        if (sk > 0.01) { const sx = -o * 1.2, sgr = ctx.createRadialGradient(sx, 0, 0, sx, 0, 3.4); sgr.addColorStop(0, 'rgba(70,0,20,' + 0.3 * sk + ')'); sgr.addColorStop(1, 'rgba(70,0,20,0)'); ctx.fillStyle = sgr; ctx.beginPath(); ctx.arc(sx, 0, 3.4, 0, TAU); ctx.fill(); }
        K.add(ctx);
        if (cor > 0.02) { ctx.strokeStyle = A.rgb(RED, 0.55 * cor); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(0, 0, 2.45, 0, TAU); ctx.stroke(); }
        // pinhole crescents: the eclipse, upside down on the ground
        const ao = Math.abs(o), lit = cl((ao - 0.06) / 0.4) * cl((3 - ao) / 0.5);
        if (lit > 0.01) {
          const th = o > 0 ? Math.PI : 0, sh = Math.min(ao / SR, 2.2), al = sh >= 2 ? 0 : Math.acos(sh / 2);
          ctx.beginPath();
          for (const d of DAP) {
            if (sh >= 2) { ctx.moveTo(d.x + d.s, d.y); ctx.arc(d.x, d.y, d.s, 0, TAU); continue; }
            const mx = d.x + Math.cos(th) * d.s * sh, my = d.y + Math.sin(th) * d.s * sh;
            ctx.moveTo(d.x + Math.cos(th + al) * d.s, d.y + Math.sin(th + al) * d.s);
            ctx.arc(d.x, d.y, d.s, th + al, th + TAU - al);
            ctx.arc(mx, my, d.s, th + Math.PI + al, th + Math.PI - al, true);
            ctx.closePath();
          }
          ctx.fillStyle = A.rgb('#ffe0b0', 0.6 * lit); ctx.fill();
        }
        K.norm(ctx);
        ctx.restore();
      },
      solidBack(ctx, I, h) { bodies(ctx, I, h); },
      back(ctx, I, h) { corona(ctx, I, h); },
      post(ctx, I, h) {
        const st = I.st;
        if (st.dr > 0.05 && h.faces && h.faces.length) { K.add(ctx); facesPath(ctx, h.faces); ctx.fillStyle = A.rgb('#fff0e0', 0.25 * st.dr); ctx.fill(); K.norm(ctx); }
      },
    };
  }

  // =====================================================================
  // UMBRAL CHOIR — seven robed singers stand round your back and sides, solid, hooded, faces
  // nothing but dark with two lit eyes and a singing mouth. They hold glowing hymnals, sway, and
  // sing; rings of sound roll off them toward you. You conduct them. Every so often they lift
  // their heads together for the crescendo, your arms go up, and light pours down on you.
  // =====================================================================
  {
    const VIO = '#9a6aff', PER = 10, CAMV = [0, C, S];
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const P2 = (p) => [p[0], BY(p[1], p[2])];
    const LW = nrm([-0.5, 0.45, 0.75]);
    const SING = [];
    for (let i = 0; i < 7; i++) {
      const u = i / 6, mid = 1 - Math.abs(u - 0.5) * 2;
      SING.push({ a: Math.PI / 2 + 1.3 + u * (TAU - 2.6), r: 3.5 + (i % 2) * 0.5, H: 3.6 + A.hash(i * 2.7) * 0.6 + mid * 0.7, w: 0.84 + A.hash(i * 5.1) * 0.16, sp: 1.1 + A.hash(i * 3.3) * 1.0, ph: A.hash(i * 8.1) * TAU, i });
    }
    const NS = SING.length, NF = 10;
    const crAt = (c) => (c < 0.6 ? K.ease(c / 0.6) : c < 2.6 ? 1 - K.ease((c - 0.6) / 2.0) : 0);
    // a singer's frame this frame: where it stands, which way it faces, how it sways
    function frame(I, h, s) {
      const st = I.st, t = I.t, cr = st.cr;
      const B = [st.cx + Math.cos(s.a) * s.r, st.cy + Math.sin(s.a) * s.r, h.z];
      let nx = h.x - B[0], ny = h.y - B[1]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const ex = -ny, ey = nx, sway = Math.sin(t * 0.5 + s.ph) * 0.18;
      const H = s.H * (0.85 + 0.15 * cl(st.age * 2)), hs = H * 0.66, w = s.w;
      const T = [B[0] + nx * 0.12 + ex * sway, B[1] + ny * 0.12 + ey * sway, B[2] + hs];
      const lift = -0.12 + 1.0 * cr, cl1 = Math.cos(lift), sl1 = Math.sin(lift);
      const nf = [nx * cl1, ny * cl1, sl1], hr = 0.46 * w;
      const Hc = [T[0] + ex * sway * 0.3 - nx * 0.05, T[1] + ey * sway * 0.3 - ny * 0.05, T[2] + hr * 0.78 + 0.1 * cr];
      return { B, T, H, hs, w, nx, ny, ex, ey, nf, hr, Hc, d: B[1] * C };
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
    // the song: rings that roll off each mouth toward you
    function rings(ctx, I, h, front) {
      const t = I.t, cr = I.st.cr, hd = K.head(h, 0.2);
      K.add(ctx); ctx.lineWidth = 0.05;
      for (const s of SING) {
        const F = s.F;
        if (!F || !F.O) continue;
        const o = [F.Hc[0] + F.nf[0] * F.hr, F.Hc[1] + F.nf[1] * F.hr, F.Hc[2] + F.nf[2] * F.hr];
        const dd = nrm([hd[0] - o[0], hd[1] - o[1], hd[2] - o[2]]), dl = Math.hypot(hd[0] - o[0], hd[1] - o[1], hd[2] - o[2]);
        const e1 = nrm([-dd[1], dd[0], 0]), e2 = cross(dd, e1), p1 = [e1[0], e1[1] * S - e1[2] * C], p2 = [e2[0], e2[1] * S - e2[2] * C];
        for (let j = 0; j < 3; j++) {
          const u = (t * 0.55 * s.sp + j / 3 + s.ph) % 1, c = [o[0] + dd[0] * dl * u * 0.7, o[1] + dd[1] * dl * u * 0.7, o[2] + dd[2] * dl * u * 0.7];
          if ((c[1] >= h.y) !== front) continue;
          const r = 0.18 + u * 0.75, al = 0.55 * (1 - u) * cl(u * 6) * (0.4 + 0.6 * (s.m || 0.5)) * (1 + cr);
          if (al < 0.02) continue;
          const q = P2(c);
          ctx.save(); ctx.transform(p1[0], p1[1], p2[0], p2[1], q[0], q[1]);
          ctx.strokeStyle = A.rgb(VIO, Math.min(1, al)); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
          ctx.restore();
        }
      }
      K.norm(ctx);
    }
    function wispUpd(p, dt) { p.z += dt * 0.5; p.x += p.vx * dt; }
    function wispDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb('#140a24', 0.5 * a * (1 - p.age / p.life)); ctx.beginPath(); ctx.arc(bx, by, 0.1 + p.age * 0.16, 0, TAU); ctx.fill(); }
    // ---- what fills the space round them, as particle layers: violet haze rising off the choir,
    // the light that pours down on you with motes climbing it (thrown up at the crescendo), rings
    // of song rolling out through the air, spirits of the hymn wheeling high over them, runes of
    // the score turning overhead, and glints
    const UV = A.FX.V, UCC = (I, h) => [I.st.cx === null ? h.x : I.st.cx, I.st.cx === null ? h.y : I.st.cy, h.z], UCH = (I, h) => K.chest(h, 0, 0), UHZ = UV.plane([0, 0, 1]);
    const ucVfx = () => [
      { kind: 'glow', side: -1, at: UCH, r: 7, sy: 1.1, color: '#4a2a90', alpha: 0.12 },
      { local: 1, lo: 1, side: -1, at: UCC, shape: { k: 'cyl', even: 1, r: 6.5, r0: 3.6, h: 2, fy: 0.75 }, rate: 3, prewarm: 8, life: [4, 6], speed: [0.9, 1.4], dir: 'up', tex: 'smoke', size: [1.4, 2.6, 3.4], alpha: [0, 0.16, 0], pick: ['#7a4ad0', '#5a2aa8', '#9a6aff'], rot: [0, TAU], spin: [-0.3, 0.3] },
      { kind: 'beam', side: -1, from: (I, h) => [h.x, h.y - 0.4, h.z + 30], to: (I, h) => K.head(h, 0.5), width: [2.2, 1.2], color: ['#e0d0ff', '#9a6aff'], alpha: [0, 0.18], glow: 2, core: 0, flow: { n: 4, speed: 0.5, size: 0.4 }, seg: 6 },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.3], shape: { k: 'cyl', r: 1.6, h: 1 }, rate: 12, life: [1.6, 2.4], speed: [1.6, 2.6], dir: 'up', tex: 'glint', size: [0, 0.22, 0], alpha: [0, 1, 0], color: ['#e8dcff'] },
      { local: 1, at: UCH, shape: { k: 'sphere', r: 1.5 }, when: (I) => I.st.cr || 0, rate: 40, life: [1, 1.6], speed: [3, 5], dir: 'up', spread: 0.4, tex: 'star', size: [0.2, 0.12, 0], alpha: [1, 0], color: ['#ffffff', '#c8a8ff'] },
      { kind: 'ring', at: (I, h) => [h.x, h.y, h.z + 2.6], every: [1.1, 1.4], life: 2.4, axis: () => UHZ, r: [3.2, 10], alpha: [0.45, 0.2, 0], width: [0.1, 0.05, 0.02], color: ['#c8a8ff', '#6a3ad0'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 6.5], shape: { k: 'ring', r: 5.5, r0: 3.5 }, rate: 8, prewarm: 4, life: [2.5, 3.5], orbit: 0.7, speed: [0.2, 0.5], dir: 'up', tex: 'wisp', size: [0.4, 0.7, 0.3], alpha: [0, 0.5, 0], color: ['#c8a8ff', '#7a4ad0'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 7.2], shape: { k: 'ring', r: 3.5, r0: 3.3 }, rate: 6, prewarm: 4, life: [2, 3], spinAxis: [0, 0, 1], orbit: 0.4, tex: 'rune', size: [0.28, 0.32, 0.28], alpha: [0, 0.6, 0], color: ['#a888ff'] },
      { local: 1, at: UCH, shape: { k: 'shell', r: 7, r0: 3 }, rate: 8, life: [0.6, 1.2], tex: 'glint', size: [0, 0.24, 0], alpha: [0, 1, 0], color: ['#e8dcff'] },
    ];
    SIG.umbralchoir = {
      plateZ: 12,
      vfx: ucVfx,
      reach: { rx: 15, up: 22, dn: 10 },
      view: { k: 0.55, y: -2.6 },
      init(I, st) { st.ct = PER - 2; st.cr = 0; st.cx = null; st.cy = 0; st.age = 0; st.ws = 0; st.boom = 0; st.up = 0; },
      tint(I) { const c = (I.st && I.st.cr) || 0; return { c: [170, 130, 255], k: 0.3 + 0.12 * c, e: 0.03 + 0.12 * c, ol: 1.6 }; },
      light(I) { return { r: 8 + 3 * (I.st.cr || 0), c: VIO, f: 0.5 + 0.7 * (I.st.cr || 0) }; },
      // the crescendo: both arms go up and you look up into the light
      pose(I) {
        const b = I.st.up || 0;
        if (b < 0.01) return {};
        const cur = (I.mant && I.mant.cur) || {}, m = (k, v) => (cur[k] || 0) * (1 - b) + v * b;
        return { armL: m('armL', 2.75), armR: m('armR', 2.75), armLside: m('armLside', 0.5), armRside: m('armRside', -0.5), look: m('look', 0.5), lean: m('lean', -0.1) };
      },
      update(I, dt, h) {
        const st = I.st;
        st.age += dt; st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.boom = 0; }
        st.cr = crAt(st.ct);
        st.up += ((st.ct < 2.2 ? 1 : 0) - st.up) * Math.min(1, dt * (st.ct < 2.2 ? 9 : 3));
        if (st.cr > 0.8 && !st.boom) { st.boom = 1; I.glitchAmt = Math.max(I.glitchAmt, 0.2); }
        if (st.cx === null) { st.cx = h.x; st.cy = h.y; }
        const k = Math.min(1, dt * 1.6);
        st.cx += (h.x - st.cx) * k; st.cy += (h.y - st.cy) * k;
        const dx = st.cx - h.x, dy = st.cy - h.y, dl = Math.hypot(dx, dy);
        if (dl > 1.3) { st.cx = h.x + dx / dl * 1.3; st.cy = h.y + dy / dl * 1.3; }
        for (const s of SING) s.F = frame(I, h, s);
        st.ws += dt * 7 * I.q;
        while (st.ws > 1) {
          st.ws -= 1;
          const s = SING[(Math.random() * NS) | 0], a = Math.random() * TAU;
          I.add({ x: s.F.B[0] + Math.cos(a) * 0.8, y: s.F.B[1] + Math.sin(a) * 0.8, z: h.z + 0.1, vx: A.rnd(-0.3, 0.3), life: A.rnd(1.2, 2), upd: wispUpd, draw: wispDraw });
        }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, cr = st.cr;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.7);
        g.addColorStop(0, 'rgba(10,4,18,' + (0.55 + 0.2 * cr) + ')'); g.addColorStop(0.7, 'rgba(14,6,26,' + (0.32 + 0.2 * cr) + ')'); g.addColorStop(1, 'rgba(14,6,26,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 2.7, 0, TAU); ctx.fill();
        K.add(ctx);
        for (let i = 0; i < 3; i++) {
          const u = 1 - ((t * 0.4 + i / 3) % 1), r = 0.5 + u * 2;
          ctx.strokeStyle = A.rgb(VIO, 0.3 * Math.sin(Math.PI * u)); ctx.lineWidth = 0.05;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        }
        if (cr > 0.02) { ctx.fillStyle = A.rgb('#d8c8ff', 0.3 * cr); ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, TAU); ctx.fill(); }
        K.norm(ctx);
        ctx.restore();
      },
      solidBack(ctx, I, h) { solid(ctx, I, h, false); },
      solidFront(ctx, I, h) { solid(ctx, I, h, true); },
      back(ctx, I, h) { rings(ctx, I, h, false); },
      front(ctx, I, h) { rings(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st, cr = st.cr;
        if (cr < 0.03) return;
        // the crescendo comes down on you as light
        const x = h.x, top = BY(h.y, h.bz + 15), hy = BY(h.y, h.bz + 5.5), fy = BY(h.y, h.z);
        K.add(ctx);
        const lg = ctx.createLinearGradient(0, top, 0, fy);
        lg.addColorStop(0, A.rgb('#e8dcff', 0)); lg.addColorStop(0.55, A.rgb('#e8dcff', 0.32 * cr)); lg.addColorStop(1, A.rgb(VIO, 0.18 * cr));
        ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(x - 0.9, top); ctx.lineTo(x + 0.9, top); ctx.lineTo(x + 1.9, fy); ctx.lineTo(x - 1.9, fy); ctx.closePath(); ctx.fill();
        if (h.faces && h.faces.length) { facesPath(ctx, h.faces); ctx.fillStyle = A.rgb(VIO, 0.22 * cr); ctx.fill(); }
        K.glow(ctx, '#f0e8ff', x, hy, 2.2, 0.5 * cr);
        K.norm(ctx);
      },
    };
  }
})();
