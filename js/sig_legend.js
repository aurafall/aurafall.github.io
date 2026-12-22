'use strict';
/* Aurafall — hand-built Legendary signature, part one: Starweaver. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

  // =====================================================================
  // STARWEAVER — stars hang round you in a figure, and a needle of light flies from one to the
  // next, stitching them together with golden thread run down from a spindle over your head.
  // When the figure is done it glows, comes unpicked and is woven again in a new shape. The
  // ground under you is a loom; walk and every step is pinned with a star and stitched.
  // =====================================================================
  {
    const GOLD = '#fff1a8', BLU = '#7a8aff', PER = 7, NS = 9;
    function figure(seed) {
      const P = [];
      for (let i = 0; i < NS; i++) {
        const a = Math.PI - 0.35 + (i / (NS - 1)) * (Math.PI + 0.7) + (A.hash(seed * 7 + i) - 0.5) * 0.25;
        P.push({ a, r: 2.9 + A.hash(seed * 3 + i * 5) * 1.5, z: 1.2 + A.hash(seed * 11 + i * 3) * 4 });
      }
      const E = [];
      for (let i = 0; i < NS - 1; i++) E.push([i, i + 1]);
      E.push([1, 4 + (seed % 2)], [5, 8 - (seed % 2)]);
      return { P, E };
    }
    const sp = (h, p) => [h.x + Math.cos(p.a) * p.r, BY(h.y + Math.sin(p.a) * p.r * 0.85, h.z + p.z)];
    const ESEG = 0.42;
    function stitchState(st) {
      // how far along the stitching we are: edges done, and the fraction of the current one
      const c = st.ct, n = st.fig.E.length, tStitch = n * ESEG;
      if (c < tStitch) return { done: Math.floor(c / ESEG), f: (c % ESEG) / ESEG, glow: 0, un: 0 };
      if (c < PER - 0.9) return { done: n, f: 0, glow: cl((c - tStitch) / 0.4), un: 0 };
      return { done: n, f: 0, glow: 1, un: cl((c - (PER - 0.9)) / 0.9) };
    }
    function thread(ctx, x0, y0, x1, y1, a, w) {
      ctx.strokeStyle = A.rgb('#ffd860', 0.35 * a); ctx.lineWidth = 0.24 * w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = A.rgb('#ffffff', 0.95 * a); ctx.lineWidth = 0.06 * w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }
    function weave(ctx, I, h, front) {
      const st = I.st, t = I.t, F = st.fig, ss = stitchState(st), mix = st.mix;
      // star positions, drifting from the last figure into this one
      const pos = F.P.map((p, i) => { const q = st.prev.P[i], m = K.ease(mix); return sp(h, { a: q.a + (p.a - q.a) * m, r: q.r + (p.r - q.r) * m, z: q.z + (p.z - q.z) * m + Math.sin(t * 0.9 + i) * 0.12 }); });
      const ang = F.P.map((p) => p.a);
      K.add(ctx); ctx.lineCap = 'round';
      const ta = (1 - ss.un) * (0.75 + 0.25 * ss.glow);
      for (let e = 0; e < F.E.length; e++) {
        if (e > ss.done) break;
        const [i, j] = F.E[e], mid = (ang[i] + ang[j]) / 2;
        if ((Math.sin(mid) > 0) !== front) continue;
        const f = e < ss.done ? 1 : ss.f, A0 = pos[i], B0 = pos[j];
        thread(ctx, A0[0], A0[1], A0[0] + (B0[0] - A0[0]) * f, A0[1] + (B0[1] - A0[1]) * f, ta, 1 + ss.glow * 0.6);
      }
      for (let i = 0; i < NS; i++) {
        if ((Math.sin(ang[i]) > 0) !== front) continue;
        const q = pos[i], k = 0.6 + 0.4 * Math.sin(t * 2.3 + i * 1.7) + ss.glow * 0.5;
        K.glow(ctx, '#ffe890', q[0], q[1], 1.3 + 0.5 * ss.glow, 0.55 * k);
        ctx.fillStyle = A.rgb('#ffffff', Math.min(1, 0.8 * k)); K.flare(ctx, q[0], q[1], 0.5 + 0.18 * k, 0.12, 0); ctx.fill();
        ctx.fillStyle = A.rgb('#ffffff', 0.6 * k); K.flare(ctx, q[0], q[1], 0.28, 0.12, Math.PI / 4); ctx.fill();
      }
      // the needle, and the thread run down to it from the spindle
      if (ss.done < F.E.length) {
        const [i, j] = F.E[ss.done], A0 = pos[i], B0 = pos[j], f = K.ease(ss.f), nx = A0[0] + (B0[0] - A0[0]) * f, ny = A0[1] + (B0[1] - A0[1]) * f;
        if ((Math.sin((ang[i] + ang[j]) / 2) > 0) === front) {
          const dx = B0[0] - A0[0], dy = B0[1] - A0[1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(nx + ux * 0.45, ny + uy * 0.45); ctx.lineTo(nx - uy * 0.05, ny + ux * 0.05); ctx.lineTo(nx - ux * 0.35, ny - uy * 0.35); ctx.lineTo(nx + uy * 0.05, ny - ux * 0.05); ctx.closePath(); ctx.fill();
          K.glow(ctx, '#fff1a8', nx, ny, 0.9, 0.9);
        }
        if (front) { const sx = h.x, sy = BY(h.y, h.z + 5.4); ctx.strokeStyle = A.rgb('#ffe890', 0.45); ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + nx) / 2, Math.max(sy, ny) + 0.6, nx, ny); ctx.stroke(); }
      }
      ctx.lineCap = 'butt'; K.norm(ctx);
    }
    function spindle(ctx, I, h) {
      const t = I.t, x = h.x, y = BY(h.y, h.z + 5.4), sp = t * 6;
      ctx.strokeStyle = '#c8a860'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(x, y - 0.6); ctx.lineTo(x, y + 0.6); ctx.stroke();
      // the wound thread, a gold cocoon
      const g = ctx.createLinearGradient(x - 0.3, 0, x + 0.3, 0);
      g.addColorStop(0, '#c89a30'); g.addColorStop(0.5 + 0.3 * Math.sin(sp), '#fff1a8'); g.addColorStop(1, '#c89a30');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y - 0.1, 0.26, 0.38, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(160,110,30,0.7)'; ctx.lineWidth = 0.02;
      for (let i = 0; i < 4; i++) { const yy = y - 0.38 + i * 0.2 + ((sp * 0.05) % 0.2); ctx.beginPath(); ctx.ellipse(x, yy, 0.25 * Math.sqrt(Math.max(0, 1 - ((yy - y + 0.1) / 0.38) ** 2)), 0.04, 0.15, 0, TAU); ctx.stroke(); }
      // the whorl
      ctx.fillStyle = '#8a6a3a'; ctx.beginPath(); ctx.ellipse(x, y + 0.45, 0.34, 0.1, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#c8a060'; ctx.beginPath(); ctx.ellipse(x, y + 0.42, 0.34, 0.1, 0, 0, TAU); ctx.fill();
      K.add(ctx); K.glow(ctx, '#fff1a8', x, y, 0.9, 0.45); K.norm(ctx);
    }
    // ---- particle layers: gold dust shaken off the spinning spindle, a loom of light glowing
    // between your hands with sparks flying off it, stars twinkling in the air round the
    // figure, and glints running along the thread
    const SPN = (I, h) => [h.x, h.y, h.z + 5.4];
    const SWG = ['#ffe890', '#fff4c8', '#ffd04a'];
    const swvVfx = () => [
      { kind: 'glow', side: -1, at: (I, h) => [h.x, h.y, h.z + 3.4], r: 4.6, sy: 1, color: '#ffe08a', alpha: 0.09 },
      { at: SPN, shape: { k: 'ring', r: 0.5, r0: 0.2 }, rate: 10, life: [1.4, 2.2], speed: [0.3, 0.7], dir: 'down', spread: 0.8, orbit: 1, tex: 'dust', size: 0.06, alpha: [0, 1, 0], pick: SWG },
      { kind: 'glow', at: (I, h) => K.hand(h, 1), r: 0.9, sy: 1, color: '#ffe890', alpha: 0.4 },
      { kind: 'glow', at: (I, h) => K.hand(h, -1), r: 0.9, sy: 1, color: '#ffe890', alpha: 0.4 },
      { at: (I, h) => K.hand(h, Math.random() < 0.5 ? -1 : 1), shape: { k: 'sphere', r: 0.15 }, rate: 10, life: [0.4, 0.8], speed: [1, 2.2], dir: 'out', acc: [0, 0, -3], tex: 'spark', size: [0.07, 0.05, 0], alpha: [0, 1, 0], pick: SWG },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 3], shape: { k: 'shell', r: 3.4 }, rate: 12, life: [0.6, 1.2], tex: 'star', size: [0, 0.2, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#fff0c0', '#c8d8ff'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 1], shape: { k: 'cyl', r: 3, r0: 0.6, h: 4.5 }, rate: 8, life: [0.3, 0.6], tex: 'glint', size: [0, 0.2, 0], alpha: [0, 1, 0], pick: SWG },
    ];
    SIG.starweaver = {
      vfx: swvVfx,
      reach: { rx: 11, up: 14, dn: 8 },
      plateZ: 8,
      view: { k: 0.6, y: -2.6 },
      init(I, st) { st.seed = 1; st.fig = figure(1); st.prev = st.fig; st.mix = 1; st.ct = 2.4; st.pins = []; st.lx = null; st.ly = 0; },
      tint() { return { c: [210, 214, 255], k: 0.2, e: 0.15, ol: 1.1 }; },
      light(I) { return { r: 9, c: '#ffe890', f: 0.5 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt;
        if (st.ct >= PER) { st.ct -= PER; st.prev = st.fig; st.seed++; st.fig = figure(st.seed); st.mix = 0; }
        st.mix = Math.min(1, st.mix + dt * 2.5);
        if (st.lx === null) { st.lx = h.x; st.ly = h.y; }
        if (Math.hypot(h.x - st.lx, h.y - st.ly) > 0.9) { st.pins.push({ x: h.x, y: h.y, px: st.lx, py: st.ly, age: 0 }); st.lx = h.x; st.ly = h.y; }
        for (const p of st.pins) p.age += dt;
        st.pins = st.pins.filter((p) => p.age < 5);
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.fillStyle = 'rgba(30,30,80,0.28)'; ctx.beginPath(); ctx.arc(0, 0, 4.8, 0, TAU); ctx.fill();
        // the loom: warp running out from you, weft running round
        ctx.rotate(t * 0.06);
        ctx.strokeStyle = 'rgba(255,225,140,0.45)'; ctx.lineWidth = 0.035; ctx.beginPath();
        for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; ctx.moveTo(Math.cos(a) * 1.1, Math.sin(a) * 1.1); ctx.lineTo(Math.cos(a) * 4.6, Math.sin(a) * 4.6); }
        ctx.stroke();
        ctx.setLineDash([0.32, 0.22]);
        for (let i = 0; i < 6; i++) { const r = 1.4 + i * 0.6; ctx.lineDashOffset = (i % 2 ? 1 : -1) * t * 0.3; ctx.strokeStyle = A.rgb(i % 2 ? '#ffe890' : '#b8c0ff', 0.55); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
        ctx.setLineDash([]);
        ctx.restore();
        // every step pinned and stitched
        K.add(ctx);
        for (const p of st.pins) {
          const a = p.age < 0.2 ? p.age / 0.2 : 1 - cl((p.age - 3.5) / 1.5);
          const x0 = p.px, y0 = BY(p.py, h.z), x1 = p.x, y1 = BY(p.y, h.z);
          ctx.setLineDash([0.2, 0.14]); ctx.strokeStyle = A.rgb('#ffe890', 0.8 * a); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = A.rgb('#ffffff', 0.9 * a); K.flare(ctx, x1, y1, 0.3, 0.12, 0); ctx.fill();
          K.glow(ctx, '#ffe890', x1, y1, 0.6, 0.5 * a);
        }
        K.norm(ctx);
      },
      back(ctx, I, h) { weave(ctx, I, h, false); },
      front(ctx, I, h) { spindle(ctx, I, h); weave(ctx, I, h, true); },
    };
  }

})();
