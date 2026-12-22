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
    const MOON = () => F.tex('cemoon', 260, 260, (u, v) => {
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
    function organ(ctx, I, h, mode) {
      const up = I.st.in; if (mode === 'light') K.add(ctx);
      for (const k of [1, 0]) for (const p of PIPE) {
        if ((p.i & 1) !== k) continue; const b = pipeAt(I, h, p), x = b[0], y0 = BY(b[1], b[2]), hh = p.H * C * up; if (mode === 'cut') { ctx.fillRect(x - p.w, y0 - hh, p.w * 2, hh * 0.97); continue; }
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
