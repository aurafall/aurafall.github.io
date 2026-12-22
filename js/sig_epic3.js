'use strict';
/* Aurafall — hand-built Epic signatures, part three:
   Monsoon, Permafrost, Sandwraith, Hollowed, Lullaby. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const yawOf = (h) => (h.yaw === undefined ? Math.PI / 2 : h.yaw);

  // =====================================================================
  // MONSOON — an oil-paper umbrella hangs over you, turning slowly, and the season pours down
  // everywhere except under it: rain all round, water streaming off its rim, the ground
  // flooded into a pond with ripples, lily pads and a paper boat sailing in circles round
  // you. Every so often the downpour comes and the umbrella spins, flinging the water off.
  // =====================================================================
  {
    const PER = 8, UZ = 7.7, RZ = 6.7, UR = 2.0, NR = 12, WR = 4.1;
    const RAIN = [];
    for (let i = 0; i < 60; i++) { const a = A.hash(i * 3) * TAU, r = UR + 0.25 + Math.sqrt(A.hash(i * 5)) * (WR - UR - 0.1); RAIN.push([Math.cos(a) * r, Math.sin(a) * r, A.hash(i * 7), 0.95 + A.hash(i * 11) * 0.4, i >= 36 ? 1 : 0]); }
    const RIP = [];
    for (let i = 0; i < 22; i++) { const a = A.hash(i * 13) * TAU, r = 0.9 + Math.sqrt(A.hash(i * 17)) * 3.0; RIP.push([Math.cos(a) * r, Math.sin(a) * r, A.hash(i * 19), 0.7 + A.hash(i * 23) * 0.5, i >= 14 ? 1 : 0]); }
    const PADS = [[-2.7, 1.1, 0.55, 0.3, 1], [2.9, 0.5, 0.45, 2.0, 0], [-1.3, -2.9, 0.5, 4.1, 0], [1.5, 2.7, 0.6, 1.1, 1], [3.2, -1.7, 0.4, 5.0, 0], [-3.3, -1.0, 0.42, 2.7, 0]];
    const rimPt = (h, a, k, sag) => { const r = UR * k * (sag ? 0.93 : 1); return [h.x + Math.cos(a) * r, BY(h.y + Math.sin(a) * r, h.z + UZ - (UZ - RZ) * k + (sag ? 0.08 : 0))]; };
    function rain(ctx, I, h, front) {
      const t = I.t, st = I.st, p = new Path2D(), q = new Path2D();
      for (const [x, y, ph, v, ex] of RAIN) {
        if ((y > 0) !== front || (ex && st.dp < 0.05)) continue;
        const u = (t * v * (1 + 0.35 * st.dp) + ph) % 1, z = 9.6 * (1 - u), X = h.x + x, Y = h.y + y;
        const a = BY(Y, h.z + z), b = BY(Y, h.z + z + 0.8);
        p.moveTo(X, a); p.lineTo(X - 0.09, b); q.moveTo(X + 0.03, a - 0.05); q.lineTo(X - 0.05, b - 0.1);
      }
      ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(26,62,140,0.6)'; ctx.lineWidth = 0.06; ctx.stroke(p); ctx.strokeStyle = 'rgba(225,240,255,0.65)'; ctx.lineWidth = 0.025; ctx.stroke(q); ctx.lineCap = 'butt';
    }
    function runoff(ctx, I, h, front) {
      const t = I.t, st = I.st, p = new Path2D();
      for (let i = 0; i < NR; i++) {
        const a = st.rot + (i / NR) * TAU; if ((Math.sin(a) > 0) !== front) continue;
        for (let k = 0; k < 3; k++) {
          const u = (t * 1.3 + i * 0.29 + k / 3) % 1, r = UR + st.dp * u * 2.2, z = RZ * (1 - u * u), X = h.x + Math.cos(a) * r, Y = h.y + Math.sin(a) * r;
          const y0 = BY(Y, h.z + z); p.moveTo(X, y0); p.lineTo(X, y0 - 0.3 - u * 0.25);
        }
      }
      ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(26,62,140,0.75)'; ctx.lineWidth = 0.09; ctx.stroke(p); ctx.strokeStyle = 'rgba(235,245,255,0.8)'; ctx.lineWidth = 0.035; ctx.stroke(p); ctx.lineCap = 'butt';
    }
    function umbrella(ctx, I, h) {
      const t = I.t, st = I.st, ap = [h.x, BY(h.y, h.z + UZ)];
      // panels, shaded by which way they face (light from the upper left)
      for (let j = 0; j < NR; j++) {
        const a0 = st.rot + (j / NR) * TAU, a1 = a0 + TAU / NR, am = (a0 + a1) / 2;
        const p0 = rimPt(h, a0, 1), pm = rimPt(h, am, 1, 1), p1 = rimPt(h, a1, 1), sh = 0.5 + 0.5 * Math.cos(am + 2.3);
        ctx.fillStyle = A.rgb(A.mix([28, 52, 128], [72, 116, 206], sh), 1);
        ctx.beginPath(); ctx.moveTo(ap[0], ap[1]); ctx.lineTo(p0[0], p0[1]); ctx.quadraticCurveTo(pm[0] * 2 - (p0[0] + p1[0]) / 2, pm[1] * 2 - (p0[1] + p1[1]) / 2, p1[0], p1[1]); ctx.closePath(); ctx.fill();
      }
      // the pale ring painted on the paper
      ctx.fillStyle = 'rgba(236,244,255,0.9)'; ctx.beginPath();
      for (const k of [0.7, 0.56]) { for (let j = 0; j <= NR * 2; j++) { const a = st.rot + (j / (NR * 2)) * TAU, q = rimPt(h, a, k, j % 2); j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.closePath(); }
      ctx.fill('evenodd');
      // ribs, rim, cap
      ctx.strokeStyle = 'rgba(14,26,64,0.8)'; ctx.lineWidth = 0.035; ctx.beginPath();
      for (let j = 0; j < NR; j++) { const q = rimPt(h, st.rot + (j / NR) * TAU, 1); ctx.moveTo(ap[0], ap[1]); ctx.lineTo(q[0], q[1]); } ctx.stroke();
      ctx.strokeStyle = '#0e1a40'; ctx.lineWidth = 0.06; ctx.beginPath();
      for (let j = 0; j <= NR * 2; j++) { const q = rimPt(h, st.rot + (j / (NR * 2)) * TAU, 1, j % 2); j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.closePath(); ctx.stroke();
      ctx.fillStyle = '#c83a3a'; ctx.strokeStyle = '#5a1010'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.ellipse(ap[0], ap[1], 0.16, 0.12, 0, 0, TAU); ctx.fill(); ctx.stroke();
      // wet shine, and drops bouncing off the paper
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.09; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(ap[0], ap[1] + 0.2, UR * 0.62, UR * 0.62 * S, 0, Math.PI * 1.1, Math.PI * 1.4); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = 'rgba(235,245,255,0.9)';
      for (let i = 0; i < 9; i++) { const u = (t * 2.3 + A.hash(i * 31)) % 1; if (u > 0.3) continue; const a = A.hash(i * 37) * TAU + Math.floor(t * 2.3 + A.hash(i * 31)) * 1.7, k = 0.3 + A.hash(i * 41) * 0.6, q = rimPt(h, a, k); K.flare(ctx, q[0], q[1] - u * 0.4, 0.22 * (1 - u / 0.3), 0.2, 0); ctx.fill(); }
    }
    function boat(ctx, x, y, dir, bob) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(bob) * 0.08); ctx.scale(dir, 1);
      ctx.strokeStyle = 'rgba(220,240,255,0.7)'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(-0.5, 0.05); ctx.lineTo(-1.0, -0.05); ctx.moveTo(-0.5, 0.1); ctx.lineTo(-1.0, 0.22); ctx.stroke();
      ctx.fillStyle = '#f4f0e6'; ctx.strokeStyle = '#6a6458'; ctx.lineWidth = 0.035;
      ctx.beginPath(); ctx.moveTo(-0.5, -0.2); ctx.lineTo(0.5, -0.2); ctx.lineTo(0.32, 0.08); ctx.lineTo(-0.32, 0.08); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e4ded0'; ctx.beginPath(); ctx.moveTo(-0.26, -0.2); ctx.lineTo(0.02, -0.72); ctx.lineTo(0.3, -0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.02, -0.72); ctx.lineTo(0.02, -0.2); ctx.stroke();
      ctx.restore();
    }
    // ---- particle layers: rain falling all round the umbrella (never over the screen),
    // splashes jumping off the ground, light mist rolling low (matter, outside the glow), and
    // a cool blue light under the canopy
    const msVfx = () => [
      { kind: 'glow', at: (I, h) => [h.x, h.y, h.z + 3], r: 4.2, sy: 1, color: '#78a8ff', alpha: 0.08 },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 9], shape: { k: 'cyl', r: 4.6, r0: 2.3, h: 3 }, rate: 70, life: [0.6, 0.8], speed: [12, 15], dir: 'down', tex: 'streak', stretch: 0.05, maxLen: 1.1, size: [0.035, 0.03], alpha: [0.7, 0.7, 0.3], pick: ['#c8dcff', '#a8c4f0', '#e8f0ff'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.05], shape: { k: 'ring', r: 4.6, r0: 2.2 }, rate: 26, life: [0.25, 0.4], speed: [1, 2], dir: 'up', spread: 0.8, acc: [0, 0, -10], tex: 'dust', size: 0.06, alpha: [0, 1, 0], pick: ['#e8f0ff', '#c8dcff'] },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 0.1], shape: { k: 'ring', r: 4.4, r0: 1.5 }, rate: 4, prewarm: 4, life: [3, 4], orbit: 0.12, speed: [0.05, 0.12], dir: 'up', tex: 'smoke', size: [1.2, 1.8, 2.1], alpha: [0, 0.28, 0], pick: ['#dce6f4', '#c8d6ea'] },
    ];
    SIG.monsoon = {
      vfx: msVfx,
      reach: { rx: 11, up: 16, dn: 8 },
      plateZ: 10.8,
      view: { k: 0.42, y: -3.6 },
      init(I, st) { st.ct = 0; st.dp = 0; st.rot = 0; st.boat = 1.2; },
      tint() { return { c: [120, 170, 235], k: 0.22, e: 0.05 }; },
      light(I) { return { r: 9, c: '#5a9aff', f: 0.45 }; },
      update(I, dt) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.dp = st.ct < 0.5 ? K.ease(st.ct / 0.5) : st.ct < 2.4 ? 1 : st.ct < 3.2 ? 1 - K.ease((st.ct - 2.4) / 0.8) : 0;
        st.rot += dt * (0.35 + 3.4 * st.dp); st.boat += dt * 0.42;
      },
      ground(ctx, I, h) {
        const t = I.t, st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, WR); g.addColorStop(0, 'rgba(46,104,190,0.5)'); g.addColorStop(0.85, 'rgba(70,136,214,0.45)'); g.addColorStop(1, 'rgba(70,136,214,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, WR, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(10,30,80,0.22)'; ctx.beginPath(); ctx.arc(0, 0, UR * 0.95, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(225,240,255,0.55)'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(0, 0, WR - 0.3, 0, TAU); ctx.stroke();
        // ripples where the rain lands
        const pd = new Path2D(), pl = new Path2D();
        for (const [x, y, ph, v, ex] of RIP) { if (ex && st.dp < 0.05) continue; const u = (t * v + ph) % 1, r = 0.08 + u * 0.62; pl.moveTo(x + r, y); pl.arc(x, y, r, 0, TAU); if (u < 0.6) { pd.moveTo(x + r * 0.6, y); pd.arc(x, y, r * 0.6, 0, TAU); } }
        ctx.strokeStyle = 'rgba(20,56,130,0.5)'; ctx.lineWidth = 0.05; ctx.stroke(pd);
        ctx.strokeStyle = 'rgba(235,245,255,0.75)'; ctx.lineWidth = 0.04; ctx.stroke(pl);
        // lily pads
        for (const [x, y, r, a0, fl] of PADS) {
          const a = a0 + Math.sin(t * 0.4 + a0) * 0.15;
          ctx.fillStyle = '#3a9a4a'; ctx.strokeStyle = '#1a5a2a'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, a + 0.3, a + TAU - 0.3); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(20,80,30,0.6)'; ctx.lineWidth = 0.025; ctx.beginPath(); for (let k = 1; k < 6; k++) { const b = a + 0.3 + (k / 6) * (TAU - 0.6); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(b) * r * 0.85, y + Math.sin(b) * r * 0.85); } ctx.stroke();
        }
        ctx.restore();
        // lotus flowers stand up off their pads
        for (const [x, y, r, a0, fl] of PADS) {
          if (!fl) continue; const fx = h.x + x + 0.1, fy = BY(h.y + y, h.z + 0.15);
          for (let k = 0; k < 6; k++) { const b = (k / 6) * TAU; ctx.fillStyle = k % 2 ? '#ffb0d0' : '#ff8ab8'; ctx.beginPath(); ctx.ellipse(fx + Math.cos(b) * 0.16, fy + Math.sin(b) * 0.08 - 0.08, 0.1, 0.2, b + Math.PI / 2, 0, TAU); ctx.fill(); }
          ctx.fillStyle = '#ffe25a'; ctx.beginPath(); ctx.arc(fx, fy - 0.1, 0.07, 0, TAU); ctx.fill();
        }
        const ba = st.boat, bx = h.x + Math.cos(ba) * 3.05, by = BY(h.y + Math.sin(ba) * 3.05 * 0.9, h.z);
        ctx.fillStyle = 'rgba(10,30,80,0.25)'; ctx.beginPath(); ctx.ellipse(bx, by + 0.05, 0.55, 0.14, 0, 0, TAU); ctx.fill();
        boat(ctx, bx, by, -Math.sin(ba) >= 0 ? 1 : -1, t * 2.2);
      },
      back(ctx, I, h) { rain(ctx, I, h, false); runoff(ctx, I, h, false); },
      front(ctx, I, h) { rain(ctx, I, h, true); runoff(ctx, I, h, true); umbrella(ctx, I, h); },
    };
  }

  // =====================================================================
  // PERMAFROST — the ground round you is a frozen pond, and things are trapped under its ice:
  // the skull of something with great curling tusks, a fish stopped mid-swim, autumn leaves,
  // stacks of frozen bubbles. Cracks run across it and heal over. Plates of ice have been
  // shoved up at its edges, and frost has crept up your legs. Every so often the ice groans:
  // the cracks race out, the plates heave and the frost climbs.
  // =====================================================================
  {
    const PER = 9, IR = 4.0;
    const CRK = [];
    for (let i = 0; i < 8; i++) {
      let a = (i / 8) * TAU + A.hash(i * 3) * 0.5, r = 0.7 + A.hash(i * 5) * 0.5, L = 0; const P = [[Math.cos(a) * r, Math.sin(a) * r, 0]];
      while (r < IR - 0.35) { const na = a + (A.hash(i * 7 + P.length) - 0.5) * 0.5, nr = r + 0.35 + A.hash(i * 11 + P.length) * 0.25, q = [Math.cos(na) * nr, Math.sin(na) * nr]; L += Math.hypot(q[0] - P[P.length - 1][0], q[1] - P[P.length - 1][1]); P.push([q[0], q[1], L]); a = na; r = nr; }
      const br = []; for (let k = 2; k < P.length - 1; k += 2) { const s = A.hash(i * 13 + k) > 0.5 ? 1 : -1, ang = Math.atan2(P[k][1], P[k][0]) + s * (0.7 + A.hash(i * 17 + k) * 0.4), l = 0.35 + A.hash(i * 19 + k) * 0.4; br.push([k, P[k][0] + Math.cos(ang) * l, P[k][1] + Math.sin(ang) * l]); }
      CRK.push({ P, L, br, per: 5 + A.hash(i * 23) * 3, ph: A.hash(i * 29) });
    }
    const SLAB = [];
    for (let i = 0; i < 8; i++) { const a = (i < 4 ? -0.4 : 2.5) + (i % 4) * 0.42 + A.hash(i * 31) * 0.15; SLAB.push({ a, r: 3.0 + A.hash(i * 37) * 0.5, w: 1.0 + A.hash(i * 41) * 0.5, H: 1.2 + A.hash(i * 43) * 0.9, lean: 0.3 + A.hash(i * 47) * 0.35 }); }
    const BANK = [];
    for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; BANK.push([Math.cos(a) * IR, Math.sin(a) * IR, 0.24 + A.hash(i * 53) * 0.14]); }
    const BUB = [[-0.4, 2.3], [2.4, 1.9], [-2.6, -1.5]];
    const LEAF = [[1.0, 1.2, 0.4, '#e8783a'], [-2.4, 0.2, 2.1, '#d84a2a'], [0.5, -2.6, 4.4, '#e8b03a'], [2.9, -0.3, 1.2, '#c85a2a']];
    const frostWash = (g, w, hh) => { const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, 'rgba(240,250,255,0.9)'); gr.addColorStop(1, 'rgba(170,220,250,0.95)'); return gr; };
    function leaf(ctx, x, y, r, c) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillStyle = c; ctx.beginPath();
      for (let k = 0; k < 5; k++) { const b = -Math.PI / 2 + (k - 2) * 0.62, R = k === 2 ? 0.38 : k % 2 ? 0.3 : 0.24; ctx.lineTo(Math.cos(b) * R, Math.sin(b) * R); ctx.lineTo(Math.cos(b + 0.31) * 0.12, Math.sin(b + 0.31) * 0.12); }
      ctx.lineTo(0, 0.12); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(90,30,10,0.6)'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(0, 0.25); ctx.lineTo(0, -0.3); ctx.stroke(); ctx.restore();
    }
    function skull(ctx, x, y) {
      ctx.save(); ctx.translate(x, y);
      ctx.strokeStyle = '#e6d8b8'; ctx.lineCap = 'round';
      for (const s of [-1, 1]) { ctx.lineWidth = 0.2; ctx.beginPath(); ctx.moveTo(s * 0.25, 0.3); ctx.bezierCurveTo(s * 0.5, 1.1, s * 1.4, 1.0, s * 1.3, 0.2); ctx.stroke(); ctx.lineWidth = 0.1; ctx.beginPath(); ctx.moveTo(s * 1.3, 0.22); ctx.quadraticCurveTo(s * 1.25, -0.05, s * 1.05, -0.1); ctx.stroke(); }
      ctx.lineCap = 'butt';
      ctx.fillStyle = '#e8dcc0'; ctx.strokeStyle = '#8a7a60'; ctx.lineWidth = 0.04;
      ctx.beginPath(); ctx.moveTo(-0.45, 0.1); ctx.quadraticCurveTo(-0.55, -0.6, 0, -0.65); ctx.quadraticCurveTo(0.55, -0.6, 0.45, 0.1); ctx.quadraticCurveTo(0.3, 0.55, 0, 0.6); ctx.quadraticCurveTo(-0.3, 0.55, -0.45, 0.1); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3a3428'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.22, -0.12, 0.1, 0.13, s * 0.3, 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(0, 0.28, 0.08, 0.05, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
    function fish(ctx, x, y) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.4);
      ctx.fillStyle = '#e8783a'; ctx.strokeStyle = '#7a3010'; ctx.lineWidth = 0.035;
      ctx.beginPath(); ctx.moveTo(0.6, 0); ctx.quadraticCurveTo(0.2, -0.32, -0.35, -0.05); ctx.lineTo(-0.7, -0.3); ctx.lineTo(-0.62, 0); ctx.lineTo(-0.7, 0.3); ctx.lineTo(-0.35, 0.05); ctx.quadraticCurveTo(0.2, 0.32, 0.6, 0); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff4e8'; ctx.beginPath(); ctx.ellipse(-0.05, -0.02, 0.18, 0.08, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#1a1010'; ctx.beginPath(); ctx.arc(0.38, -0.05, 0.04, 0, TAU); ctx.fill();
      ctx.restore();
    }
    function slabs(ctx, I, h, front) {
      const st = I.st, list = SLAB.filter((s) => (Math.sin(s.a) > 0) === front).sort((p, q) => Math.sin(p.a) - Math.sin(q.a));
      for (const s of list) {
        const ca = Math.cos(s.a), sa = Math.sin(s.a), cx = ca * s.r, cy = sa * s.r, tx = -sa * s.w / 2, ty = ca * s.w / 2, H = s.H * (1 + 0.45 * st.heave);
        const P = (x, y, z) => [h.x + x, BY(h.y + y, h.z + z)];
        const b1 = P(cx - tx, cy - ty, 0), b2 = P(cx + tx, cy + ty, 0), t1 = P(cx - tx + ca * s.lean, cy - ty + sa * s.lean, H), t2 = P(cx + tx + ca * s.lean * 0.8, cy + ty + sa * s.lean * 0.8, H * 0.82);
        const lit = 0.5 + 0.5 * Math.cos(s.a + 2.3);
        ctx.fillStyle = A.rgb(A.mix([120, 190, 235], [225, 245, 255], lit), 0.88); ctx.strokeStyle = '#3a78b0'; ctx.lineWidth = 0.04;
        ctx.beginPath(); ctx.moveTo(b1[0], b1[1]); ctx.lineTo(t1[0], t1[1]); ctx.lineTo(t2[0], t2[1]); ctx.lineTo(b2[0], b2[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(58,120,176,0.55)'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo((b1[0] + b2[0]) / 2, (b1[1] + b2[1]) / 2); ctx.lineTo((t1[0] * 0.6 + t2[0] * 0.4), (t1[1] * 0.6 + t2[1] * 0.4) + 0.15); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.09; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(t1[0], t1[1]); ctx.lineTo(t2[0], t2[1]); ctx.stroke(); ctx.lineCap = 'butt';
      }
    }
    function frost(ctx, I, h) {
      const st = I.st, t = I.t, fc = K.faces(ctx, h, st, frostWash, 'frost'); if (!fc) return;
      const fy = BY(h.y, h.z), yl = BY(h.y, h.z + 1.5 + 0.2 * Math.sin(t * 0.7) + 1.3 * st.heave), x0 = h.x + fc.ox - 0.1, x1 = x0 + fc.ww + 0.2;
      ctx.save(); ctx.beginPath(); ctx.moveTo(x0, fy + 1);
      for (let x = x0; x <= x1 + 0.001; x += 0.1) { const j = ((Math.round(x * 10) % 2) ? -0.16 : 0.05) + 0.05 * Math.sin(x * 7 + t); ctx.lineTo(x, yl + j); }
      ctx.lineTo(x1, fy + 1); ctx.closePath(); ctx.clip();
      ctx.globalAlpha = 0.85; ctx.drawImage(fc.cv, 0, 0, fc.w, fc.h, h.x + fc.ox, fy + fc.oy, fc.ww, fc.wh); ctx.globalAlpha = 1;
      ctx.restore();
      ctx.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const k = Math.max(0, Math.sin(t * 1.7 + i * 2.2)); if (k > 0.6) { K.flare(ctx, h.x + (i - 1) * 0.3, yl + 0.25 + i * 0.2, 0.3 * k, 0.15, 0); ctx.fill(); } }
    }
    // ---- particle layers: spikes of ice pushing up out of the pond round you and melting back,
    // snow falling, light frost mist rolling over the ice (matter, outside the glow), glints
    // across it, and your breath showing in the cold
    const pfVfx = () => [
      { kind: 'glow', at: (I, h) => [h.x, h.y, h.z + 1.5], r: 4.6, sy: 0.8, color: '#9ad8ff', alpha: 0.08 },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 0.5], shape: { k: 'ring', r: IR - 0.2, r0: 2.6 }, rate: 3, prewarm: 3, life: [2.5, 3.5], tex: 'shard', size: [0, 0.6, 0.6, 0], sj: [0.7, 1.4], alpha: [0, 1, 1, 0], pick: ['#e8f8ff', '#b8e4ff', '#d0f0ff'], rot: [-0.25, 0.25] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 9], shape: { k: 'cyl', r: 4.5, h: 1 }, rate: 12, life: [2.5, 3.5], speed: [0.6, 1], dir: 'down', spread: 0.4, tex: 'flake', size: 0.12, sj: [0.6, 1.3], alpha: [0, 1, 1, 0], pick: ['#ffffff', '#e0f4ff'], rot: [0, TAU], spin: [-1, 1] },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 0.15], shape: { k: 'ring', r: IR, r0: 1.2 }, rate: 4, prewarm: 4, life: [3, 4], orbit: 0.12, speed: [0.04, 0.1], dir: 'up', tex: 'smoke', size: [1.1, 1.7, 2], alpha: [0, 0.3, 0], pick: ['#eef6ff', '#dcecff'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.05], shape: { k: 'disk', r: IR }, rate: 8, life: [0.3, 0.6], tex: 'glint', size: [0, 0.24, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#c8ecff'] },
      { add: 0, solid: 1, at: (I, h) => K.head(h, -0.1), shape: { k: 'point' }, rate: 1.5, life: [0.8, 1.2], speed: [0.4, 0.7], dir: (I, h) => { const y = yawOf(h); return [Math.cos(y), Math.sin(y), 0.15]; }, tex: 'smoke', size: [0.1, 0.4, 0.6], alpha: [0, 0.4, 0], pick: ['#ffffff'] },
    ];
    SIG.permafrost = {
      vfx: pfVfx,
      reach: { rx: 11, up: 14, dn: 8 },
      plateZ: 7.6,
      view: { k: 0.46, y: -2.4 },
      init(I, st) { st.ct = 0; st.heave = 0; st.race = 0; st.ss = 0; },
      tint() { return { c: [200, 232, 250], k: 0.35, e: 0.08 }; },
      light(I) { return { r: 9, c: '#8ae0ff', f: 0.5 }; },
      update(I, dt, h) {
        const st = I.st, was = st.ct;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.heave = K.pulse(st.ct, PER, 1.8);
        st.race = st.ct < 0.7 ? st.ct / 0.7 : st.ct < 2.6 ? 1 : 0;
        if (was > st.ct) for (let i = 0; i < 16; i++) { const a = Math.random() * TAU, r = A.rnd(2.6, 3.6); I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, z: h.z + 0.6, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 1.4, vz: A.rnd(1.5, 3), g: -6, life: 1.2, draw: (c, p, bx, by, al) => { c.fillStyle = A.rgb('#ffffff', al); c.fillRect(bx - 0.06, by - 0.06, 0.12, 0.12); } }); }
        st.ss += dt * 7; while (st.ss > 1) { st.ss -= 1; I.add({ x: h.x + A.rnd(-3.5, 3.5), y: h.y + A.rnd(-3.5, 3), z: h.z + A.rnd(4, 6.5), vz: -A.rnd(0.5, 0.9), vx: A.rnd(-0.3, 0.3), life: 6, draw: (c, p, bx, by, al) => { c.fillStyle = A.rgb('#ffffff', al); c.beginPath(); c.arc(bx, by, 0.07, 0, TAU); c.fill(); c.strokeStyle = A.rgb('#5a9ad0', al * 0.7); c.lineWidth = 0.02; c.stroke(); } }); }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, IR); g.addColorStop(0, 'rgba(30,96,160,0.72)'); g.addColorStop(0.7, 'rgba(90,170,220,0.66)'); g.addColorStop(1, 'rgba(170,225,250,0.7)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, IR, 0, TAU); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, IR, 0, TAU); ctx.clip();
        // what the ice is keeping
        ctx.globalAlpha = 0.72; skull(ctx, -1.5, 1.1); fish(ctx, 1.8, -0.9); for (const [x, y, r, c] of LEAF) leaf(ctx, x, y, r, c);
        ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(240,250,255,0.8)';
        for (const [bx, by] of BUB) for (let k = 0; k < 5; k++) { const r = 0.16 - k * 0.022; ctx.beginPath(); ctx.ellipse(bx + Math.sin(k * 1.7) * 0.06, by - k * 0.2, r, r * 0.6, 0, 0, TAU); ctx.fill(); }
        // frosted veil over it all, clearer in patches
        ctx.fillStyle = 'rgba(225,242,252,0.24)'; ctx.fillRect(-IR, -IR, IR * 2, IR * 2);
        ctx.fillStyle = 'rgba(245,252,255,0.32)'; ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = A.hash(i * 61) * TAU, r = 1 + A.hash(i * 67) * 2.4, R = 0.5 + A.hash(i * 71) * 0.5; ctx.moveTo(Math.cos(a) * r + R, Math.sin(a) * r); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, R, R * 0.7, a, 0, TAU); } ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.22; ctx.beginPath(); ctx.moveTo(-2.8, 1.6); ctx.lineTo(-0.6, -2.2); ctx.moveTo(-1.6, 2.6); ctx.lineTo(0.3, -0.7); ctx.stroke();
        // cracks: each runs out, holds, then heals over; the groan sends them all out at once
        ctx.lineCap = 'round';
        for (const c of CRK) {
          const u = ((t / c.per + c.ph) % 1), grow = Math.max(cl(u * 3), st.race), heal = Math.max(cl((u - 0.66) * 3), 0) * (1 - st.race);
          const Lc = grow * c.L; if (Lc <= 0.01) continue;
          const path = new Path2D(); path.moveTo(c.P[0][0], c.P[0][1]);
          for (let k = 1; k < c.P.length; k++) { const a = c.P[k - 1], b = c.P[k]; if (b[2] <= Lc) path.lineTo(b[0], b[1]); else { const f = (Lc - a[2]) / (b[2] - a[2]); path.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); break; } }
          for (const [k, bx, by] of c.br) if (c.P[k][2] < Lc) { path.moveTo(c.P[k][0], c.P[k][1]); path.lineTo(bx, by); }
          ctx.strokeStyle = A.rgb([20, 70, 120], 0.55 * (1 - heal)); ctx.lineWidth = 0.1; ctx.stroke(path);
          ctx.strokeStyle = A.rgb([255, 255, 255], (0.9 - heal * 0.6) * (1 + st.heave) > 1 ? 1 : (0.9 - heal * 0.6)); ctx.lineWidth = 0.04 + st.heave * 0.04; ctx.stroke(path);
        }
        ctx.lineCap = 'butt';
        ctx.restore();
        // snowbank round the edge
        ctx.fillStyle = '#f4faff'; ctx.strokeStyle = 'rgba(110,160,205,0.7)'; ctx.lineWidth = 0.04; ctx.beginPath();
        for (const [x, y, r] of BANK) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } ctx.stroke(); ctx.fill();
        ctx.restore();
      },
      back(ctx, I, h) { slabs(ctx, I, h, false); },
      front(ctx, I, h) { frost(ctx, I, h); slabs(ctx, I, h, true); },
    };
  }

  // =====================================================================
  // SANDWRAITH — a hooded thing made of sand rises behind you, glaring out of its cowl with
  // two furious eyes. It is always falling apart — sand pours off its shoulders and blows off
  // its edges — and always pulling itself back together out of the dunes at its base. Every
  // so often it screams: the mouth tears open, a blast of sand rolls out across the ground,
  // and it slumps, then hauls itself back up.
  // =====================================================================
  {
    const PER = 8, HT = 5.5, BK = 1.5;
    const PROF = [[0, 2.15], [0.12, 1.5], [0.3, 1.2], [0.5, 1.45], [0.62, 1.9], [0.72, 1.7], [0.8, 1.28], [0.9, 1.05], [0.97, 0.58], [1, 0]];
    const wAt = (v) => { for (let i = 1; i < PROF.length; i++) if (v <= PROF[i][0]) { const a = PROF[i - 1], b = PROF[i], f = (v - a[0]) / (b[0] - a[0]), s = f * f * (3 - 2 * f); return a[1] + (b[1] - a[1]) * s; } return 0; };
    const GD = new Path2D(), GL = new Path2D();
    for (let i = 0; i < 220; i++) { const v = A.hash(i * 3), u = (A.hash(i * 5) * 2 - 1) * 2.1, x = u, y = -v * HT, s = 0.05 + A.hash(i * 7) * 0.05; (i % 3 ? GD : GL).rect(x, y, s, s); }
    function shape(I, h, sq) {
      const t = I.t, st = I.st, L = [], R = [], ax = h.x, ay = BY(h.y - BK, h.z), Ht = HT * sq * (1 + 0.06 * st.scr), sway = 0.22 * Math.sin(t * 0.6);
      for (let i = 0; i <= 24; i++) {
        const v = i / 24, w = wAt(v) * (1 + 0.05 * st.scr), y = ay - v * Ht, xs = sway * v * v;
        const nl = 0.09 * Math.sin(v * 17 + t * 2.6) + 0.05 * Math.sin(v * 41 - t * 4.1), nr = 0.09 * Math.sin(v * 17 + t * 2.9 + 1.3) + 0.05 * Math.sin(v * 37 - t * 3.7 + 2);
        L.push([ax + xs - w - nl * (v < 0.98 ? 1 : 0), y]); R.push([ax + xs + w + nr * (v < 0.98 ? 1 : 0), y]);
      }
      return { L, R, ax, ay, Ht, sway };
    }
    function body(ctx, I, h) {
      const st = I.st, t = I.t, sh = shape(I, h, st.form), { L, R, ax, ay, Ht, sway } = sh;
      const path = new Path2D(); path.moveTo(L[0][0], L[0][1]); for (const p of L) path.lineTo(p[0], p[1]); for (let i = R.length - 1; i >= 0; i--) path.lineTo(R[i][0], R[i][1]); path.closePath();
      const g = ctx.createLinearGradient(0, ay - Ht, 0, ay); g.addColorStop(0, '#e2a656'); g.addColorStop(0.55, '#c48038'); g.addColorStop(1, 'rgba(160,104,52,0.85)');
      ctx.fillStyle = g; ctx.fill(path);
      ctx.save(); ctx.clip(path);
      const hg = ctx.createLinearGradient(ax - 2.2, 0, ax + 2.2, 0); hg.addColorStop(0, 'rgba(80,40,14,0.45)'); hg.addColorStop(0.5, 'rgba(80,40,14,0)'); hg.addColorStop(1, 'rgba(255,226,170,0.2)');
      ctx.fillStyle = hg; ctx.fillRect(ax - 2.6, ay - Ht - 0.2, 5.2, Ht + 0.4);
      ctx.save(); ctx.translate(ax, ay); ctx.scale(1, Ht / HT); ctx.fillStyle = 'rgba(96,52,18,0.4)'; ctx.fill(GD); ctx.fillStyle = 'rgba(255,232,180,0.55)'; ctx.fill(GL); ctx.restore();
      // wind-carved streaks
      ctx.strokeStyle = 'rgba(255,226,170,0.4)'; ctx.lineWidth = 0.05; ctx.beginPath();
      for (let i = 0; i < 6; i++) { const v = 0.1 + i * 0.1 + 0.02 * Math.sin(t + i), y = ay - v * Ht; ctx.moveTo(ax - 2, y); ctx.bezierCurveTo(ax - 0.8, y - 0.25, ax + 0.4, y + 0.2, ax + 2, y - 0.1); }
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = '#6a3a14'; ctx.lineWidth = 0.05; ctx.stroke(path);
      // the cowl: a dark hollow with a lit rim, two furious eyes, and the mouth when it screams
      const cx = ax + sway * 0.64, cy = ay - 0.8 * Ht, cw = 0.8, chh = 0.66 * (1 + 0.15 * st.scr);
      ctx.fillStyle = '#e8b464'; ctx.beginPath(); ctx.moveTo(cx - cw - 0.14, cy + chh * 0.55); ctx.quadraticCurveTo(cx - cw - 0.1, cy - chh - 0.2, cx, cy - chh - 0.32); ctx.quadraticCurveTo(cx + cw + 0.1, cy - chh - 0.2, cx + cw + 0.14, cy + chh * 0.55); ctx.closePath(); ctx.fill();
      const fg = ctx.createRadialGradient(cx, cy, 0.1, cx, cy, cw * 1.2); fg.addColorStop(0, '#2a1206'); fg.addColorStop(1, '#0e0602');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(cx - cw, cy + chh * 0.6); ctx.quadraticCurveTo(cx - cw, cy - chh, cx, cy - chh - 0.18); ctx.quadraticCurveTo(cx + cw, cy - chh, cx + cw, cy + chh * 0.6); ctx.quadraticCurveTo(cx, cy + chh * 0.9, cx - cw, cy + chh * 0.6); ctx.fill();
      const glare = 0.85 + 0.15 * Math.sin(t * 9) + st.scr * 0.6, sq = (t % 4.3) < 0.1 ? 0.25 : 1;
      K.add(ctx); K.glow(ctx, '#ff9a3a', cx, cy - 0.12, 1.4, 0.55 * glare); K.norm(ctx);
      ctx.fillStyle = '#ffd27a';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 0.5, cy - 0.28 * sq); ctx.lineTo(cx + s * 0.1, cy - 0.03); ctx.lineTo(cx + s * 0.16, cy + 0.06 * sq); ctx.lineTo(cx + s * 0.46, cy - 0.06 * sq); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = '#ffffff'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * 0.27, cy - 0.08, 0.045, 0, TAU); ctx.fill(); }
      if (st.scr > 0.02) {
        const mh = 0.42 * st.scr, my = cy + 0.28;
        ctx.fillStyle = '#ff7a1a'; K.add(ctx); K.glow(ctx, '#ff7a1a', cx, my + mh * 0.5, 0.9, 0.7 * st.scr); K.norm(ctx);
        ctx.fillStyle = '#1a0600'; ctx.beginPath(); ctx.moveTo(cx - 0.3, my);
        for (let k = 0; k <= 6; k++) ctx.lineTo(cx - 0.3 + k * 0.1, my + (k % 2 ? 0.07 : 0));
        for (let k = 6; k >= 0; k--) ctx.lineTo(cx - 0.3 + k * 0.1, my + mh * (1 - 0.3 * Math.abs(k - 3) / 3) - (k % 2 ? 0.06 : 0));
        ctx.closePath(); ctx.fill();
      }
      arms(ctx, I, h, sh);
    }
    // two arms of sand reaching round to either side of you, clawed, shedding sand as they go
    function arms(ctx, I, h, sh) {
      const st = I.st, t = I.t, { ax, ay, Ht, sway } = sh, N = 12;
      ctx.lineCap = 'round';
      for (const s of [-1, 1]) {
        const sx = ax + sway * 0.38 + s * (wAt(0.62) - 0.2), sy = ay - 0.6 * Ht;
        const ex = h.x + s * (1.35 + 0.8 * st.scr), ey = BY(h.y - 0.3, h.z + 2.2 + 1.6 * st.scr) + Math.sin(t * 1.3 + s) * 0.08;
        const cx = sx + s * 1.0, cy = sy + 0.7, P = [];
        for (let i = 0; i <= N; i++) { const u = i / N, m = 1 - u; P.push([m * m * sx + 2 * m * u * cx + u * u * ex, m * m * sy + 2 * m * u * cy + u * u * ey]); }
        const Lf = [], Rt = [];
        for (let i = 0; i <= N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = i / N, w = 0.44 * (1 - u) + 0.17 * u + 0.04 * Math.sin(u * 13 + t * 3 + s); Lf.push([P[i][0] - (dy / l) * w, P[i][1] + (dx / l) * w]); Rt.push([P[i][0] + (dy / l) * w, P[i][1] - (dx / l) * w]); }
        // sand pouring from under the arm
        const [mx, my] = P[5], gy = BY(h.y - 0.9, h.z);
        ctx.strokeStyle = 'rgba(200,138,64,0.6)'; ctx.lineWidth = 0.16; ctx.beginPath(); ctx.moveTo(mx, my); ctx.quadraticCurveTo(mx + 0.2, (my + gy) / 2, mx + 0.35, gy); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,226,170,0.8)'; ctx.lineWidth = 0.05; ctx.setLineDash([0.12, 0.22]); ctx.lineDashOffset = -t * 3; ctx.stroke(); ctx.setLineDash([]);
        const limb = new Path2D(); limb.moveTo(Lf[0][0], Lf[0][1]); for (const q of Lf) limb.lineTo(q[0], q[1]); for (let i = N; i >= 0; i--) limb.lineTo(Rt[i][0], Rt[i][1]); limb.closePath();
        ctx.fillStyle = '#c88a40'; ctx.fill(limb);
        ctx.strokeStyle = 'rgba(255,226,170,0.55)'; ctx.lineWidth = 0.05; ctx.setLineDash([0.08, 0.16]); ctx.lineDashOffset = t * 2; ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1] - 0.1); for (const q of P) ctx.lineTo(q[0], q[1] - 0.1); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = '#6a3a14'; ctx.lineWidth = 0.05; ctx.stroke(limb);
        // claws, curled in toward you
        const d = Math.atan2(ey - P[N - 2][1], ex - P[N - 2][0]);
        for (let k = -1; k <= 1; k++) {
          const a = d + k * 0.5 - s * 0.3 * (1 - st.scr), L = 0.55 - Math.abs(k) * 0.1, tx = ex + Math.cos(a) * L, ty = ey + Math.sin(a) * L, nx = -Math.sin(a) * 0.08, ny = Math.cos(a) * 0.08;
          ctx.fillStyle = '#8a5424'; ctx.strokeStyle = '#3a1e08'; ctx.lineWidth = 0.035;
          ctx.beginPath(); ctx.moveTo(ex + nx, ey + ny); ctx.quadraticCurveTo(ex + Math.cos(a) * L * 0.6 + nx * 2, ey + Math.sin(a) * L * 0.6 + ny * 2, tx, ty); ctx.lineTo(ex - nx, ey - ny); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
      ctx.lineCap = 'butt';
    }
    function grainDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(p.c, a); ctx.fillRect(bx - p.s / 2, by - p.s / 2, p.s, p.s); }
    function grainUp(p, dt, I, host) { p.age2 = (p.age2 || 0) + dt; const k = Math.min(1, dt * 2.5); p.x += (host.x + p.tx - p.x) * k; p.y += (host.y - BK - p.y) * k; p.z += dt * 1.6; }
    // ---- particle layers: sand pouring off the wraith's cloak and blowing away on the wind
    // (matter, outside the glow), grit streaking past, two small dust devils wandering round
    // you, and a warm amber light
    const devil = (ph) => (I, h) => { const a = I.t * 0.5 + ph; return [h.x + Math.cos(a) * 3.6, h.y + Math.sin(a) * 3.1, h.z]; };
    const DUN = ['#e2a656', '#c48038', '#d8b078', '#b8864a'];
    const swVfx = () => [
      { kind: 'glow', at: (I, h) => [h.x, h.y, h.z + 3], r: 4.6, sy: 1.1, color: '#ffb060', alpha: 0.08 },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 0.5], shape: { k: 'cyl', r: 1.3, r0: 0.6, h: 6 }, rate: 34, life: [1.2, 1.8], speed: [0.4, 0.9], dir: 'out', acc: [1.6, 0.4, 0.2], tex: 'dust', size: 0.07, sj: [0.6, 1.4], alpha: [0, 1, 0], pick: DUN },
      { local: 1, at: (I, h) => [h.x - 4, h.y, h.z + 0.3], shape: { k: 'cyl', r: 3, h: 4 }, rate: 14, life: [0.8, 1.2], speed: [6, 8], dir: [1, 0.15, 0], tex: 'streak', stretch: 0.12, maxLen: 1.2, size: [0.04, 0.03], alpha: [0, 0.7, 0], pick: ['#f0c890', '#d8a868'] },
      { add: 0, solid: 1, local: 1, at: devil(0), shape: { k: 'cyl', r: 0.5, h: 2.6 }, rate: 10, life: [0.8, 1.2], orbit: 5, speed: [0.6, 1], dir: 'up', tex: 'smoke', size: [0.3, 0.6, 0.8], alpha: [0, 0.32, 0], pick: DUN },
      { add: 0, solid: 1, local: 1, at: devil(Math.PI), shape: { k: 'cyl', r: 0.5, h: 2.2 }, rate: 8, life: [0.8, 1.2], orbit: -5, speed: [0.6, 1], dir: 'up', tex: 'smoke', size: [0.3, 0.55, 0.7], alpha: [0, 0.3, 0], pick: DUN },
    ];
    SIG.sandwraith = {
      vfx: swVfx,
      reach: { rx: 12, up: 16, dn: 8 },
      plateZ: 10.6,
      view: { k: 0.4, y: -3.8 },
      init(I, st) { st.ct = 0; st.scr = 0; st.form = 1; st.gs = 0; st.blast = -1; },
      tint() { return { c: [235, 200, 150], k: 0.28, e: 0.04 }; },
      light(I) { return { r: 9, c: '#ffb85a', f: 0.5 + 0.3 * I.st.scr }; },
      update(I, dt, h) {
        const st = I.st, was = st.ct;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.scr = st.ct < 0.3 ? K.ease(st.ct / 0.3) : st.ct < 1.3 ? 1 : st.ct < 1.7 ? 1 - (st.ct - 1.3) / 0.4 : 0;
        st.form = st.ct < 1.3 ? 1 : st.ct < 1.9 ? 1 - 0.3 * K.ease((st.ct - 1.3) / 0.6) : st.ct < 3.6 ? 0.7 + 0.3 * K.ease((st.ct - 1.9) / 1.7) : 1;
        if (was > st.ct) { st.blast = 0; for (let i = 0; i < 46; i++) { const a = Math.random() * TAU, v = A.rnd(3, 7); I.add({ x: h.x + Math.cos(a) * 0.6, y: h.y + Math.sin(a) * 0.6, z: h.z + A.rnd(0.2, 1.6), vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: A.rnd(0.5, 2.5), g: -5, drag: 1.4, s: A.rnd(0.07, 0.14), c: Math.random() < 0.6 ? '#c88a40' : '#ffe0a8', life: 1.6, draw: grainDraw }); } }
        if (st.blast >= 0) { st.blast += dt; if (st.blast > 1.4) st.blast = -1; }
        // crumbling off the edges, and drawn back up out of the dunes at its base
        st.gs += dt * (26 + (st.form < 1 ? 40 : 0)); while (st.gs > 1) {
          st.gs -= 1;
          if (Math.random() < 0.7) { const v = 0.25 + Math.random() * 0.7, s = Math.random() < 0.5 ? -1 : 1, lx = s * wAt(v) + 0.22 * Math.sin(I.t * 0.6) * v * v; I.add({ x: h.x + lx, y: h.y - BK, z: h.z + (v * HT * st.form) / C, vx: s * 0.3 + 0.7, vz: -0.4, g: -7, s: A.rnd(0.05, 0.1), c: Math.random() < 0.5 ? '#b8783a' : '#e8b468', life: 1.1, draw: grainDraw }); }
          else { const a = Math.random() * TAU, r = A.rnd(1.2, 2.4); I.add({ x: h.x + Math.cos(a) * r, y: h.y - BK + Math.sin(a) * r * 0.6, z: h.z + 0.05, tx: Math.cos(a) * 0.6, s: A.rnd(0.05, 0.09), c: '#d8a050', life: 1.2, upd: grainUp, draw: grainDraw }); }
        }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, -BK * 0.5, 0, 0, -BK * 0.5, 4.3); g.addColorStop(0, 'rgba(228,176,104,0.62)'); g.addColorStop(0.75, 'rgba(228,176,104,0.42)'); g.addColorStop(1, 'rgba(228,176,104,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -BK * 0.5, 4.3, 0, TAU); ctx.fill();
        // ripple marks, drifting slowly with the wind
        const dk = new Path2D(), lt = new Path2D();
        for (let i = 0; i < 7; i++) {
          const r0 = 1.1 + i * 0.45;
          for (let j = 0; j <= 48; j++) { const a = (j / 48) * TAU, r = r0 + 0.09 * Math.sin(a * 9 + i * 1.3 + t * 0.5), x = Math.cos(a) * r, y = Math.sin(a) * r - BK * 0.3; if (j) { dk.lineTo(x, y); lt.lineTo(x - 0.05, y - 0.06); } else { dk.moveTo(x, y); lt.moveTo(x - 0.05, y - 0.06); } }
        }
        ctx.strokeStyle = 'rgba(130,78,30,0.45)'; ctx.lineWidth = 0.06; ctx.stroke(dk); ctx.strokeStyle = 'rgba(255,236,190,0.55)'; ctx.lineWidth = 0.04; ctx.stroke(lt);
        // the swirl at its base
        ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) { const a = -t * 1.8 + i * 1.6, r = 1.3 + i * 0.25; ctx.strokeStyle = 'rgba(150,92,40,0.6)'; ctx.lineWidth = 0.1; ctx.beginPath(); ctx.ellipse(0, -BK, r, r * 0.6, 0, a, a + 1.6); ctx.stroke(); }
        if (st.blast >= 0) { const u = st.blast / 1.4, r = 0.8 + u * 4; ctx.strokeStyle = A.rgb('#b8783a', 0.7 * (1 - u)); ctx.lineWidth = 0.5 * (1 - u) + 0.1; ctx.beginPath(); for (let j = 0; j <= 40; j++) { const a = (j / 40) * TAU, rr = r + 0.15 * Math.sin(a * 11 + t * 6); j ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.stroke(); }
        ctx.lineCap = 'butt';
        ctx.restore();
      },
      back(ctx, I, h) { body(ctx, I, h); },
    };
  }

  // =====================================================================
  // HOLLOWED — there is a hole through your chest, and out of it run threads of colour, red,
  // gold, green, blue, drawn up and away into a great hand of void that has reached up out of
  // a pool of nothing behind you. It holds them between its long fingers, and the colour greys
  // as it reaches them. Every so often the hand clenches and pulls.
  // =====================================================================
  {
    const PER = 8, HX = 2.4, HY = -1.3, HS = 1.55;
    const COL = ['#ff4a5a', '#ffa23a', '#ffe04a', '#4ae07a', '#4aa8ff'];
    // fingers in the hand's own frame (palm centre at 0,0, fingers pointing up = -y)
    const FING = [[-0.36, -0.46, 1.55], [-0.12, -0.16, 1.8], [0.12, 0.14, 1.7], [0.34, 0.44, 1.4]];
    function handGeo(I, h) {
      const st = I.st, t = I.t, pull = st.pull, clench = 0.12 + 0.88 * pull;
      const px = h.x + 1.75 + Math.sin(t * 0.8) * 0.12 + pull * 0.4, py = BY(h.y - 1.2, h.z + 3.7) + Math.sin(t * 1.1) * 0.1 - pull * 0.35;
      const psi = -Math.PI / 2 - 1.0 + 0.08 * Math.sin(t * 0.7) + pull * 0.2, rot = psi + Math.PI / 2, cr = Math.cos(rot), sr = Math.sin(rot);
      const toS = (x, y) => [px + (x * cr - y * sr) * HS, py + (x * sr + y * cr) * HS];
      const segs = [];
      { let x = -0.42, y = 0.1; const pts = [[x, y]]; for (let k = 0; k < 2; k++) { const ang = -1.15 + k * 0.4 + clench * 0.7, L = 0.6; x += Math.sin(ang) * L; y += -Math.cos(ang) * L; pts.push([x, y]); } segs.push(pts); }
      for (const [bx, phi, len] of FING) {
        let x = bx, y = -0.42; const pts = [[x, y]];
        for (let k = 0; k < 3; k++) { const th = 0.12 + k * (0.2 + clench * 0.78), L = len * [0.42, 0.33, 0.25][k]; x += Math.sin(phi) * L * Math.cos(th); y += -Math.cos(phi) * L * Math.cos(th) + 0.5 * L * Math.sin(th); pts.push([x, y]); }
        segs.push(pts);
      }
      return { px, py, rot, segs, tips: segs.map((p) => toS(p[p.length - 1][0], p[p.length - 1][1])), wrist: toS(0, 0.75) };
    }
    function hand(ctx, I, h) {
      const st = I.st, t = I.t, G = handGeo(I, h), rim = A.rgb([170, 120, 255], 0.9);
      // forearm, up out of the pool to the wrist
      const bx = h.x + HX, by = BY(h.y + HY, h.z), [wx, wy] = G.wrist, cx = bx + 0.3, cy = (by + wy) / 2;
      const arm = new Path2D(), N = 10, side = (sgn) => { for (let j = 0; j <= N; j++) { const i = sgn > 0 ? j : N - j, u = i / N, m = 1 - u, x = m * m * bx + 2 * m * u * cx + u * u * wx, y = m * m * by + 2 * m * u * cy + u * u * wy, w = (0.5 - 0.2 * u + 0.05 * Math.sin(u * 9 + t * 2.4 + sgn)) * sgn; (j || sgn < 0) ? arm.lineTo(x - w, y) : arm.moveTo(x - w, y); } };
      side(1); side(-1); arm.closePath();
      K.add(ctx); K.glow(ctx, '#7a4aff', G.px, G.py, 3, 0.45 + 0.3 * st.pull); K.norm(ctx);
      ctx.fillStyle = '#0b0614'; ctx.fill(arm); ctx.strokeStyle = rim; ctx.lineWidth = 0.06; ctx.stroke(arm);
      ctx.save(); ctx.translate(G.px, G.py); ctx.rotate(G.rot); ctx.scale(HS, HS);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const pass of [0, 1]) for (let f = 0; f < G.segs.length; f++) {
        const pts = G.segs[f]; ctx.strokeStyle = pass ? '#170c2a' : rim; ctx.lineWidth = (pass ? 0.09 : 0.15) * (f === 0 ? 1.2 : 1);
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]); ctx.stroke();
      }
      const pg = ctx.createLinearGradient(0, -0.5, 0, 0.8); pg.addColorStop(0, '#24123e'); pg.addColorStop(1, '#0b0614');
      ctx.fillStyle = pg; ctx.strokeStyle = rim; ctx.lineWidth = 0.035;
      ctx.beginPath(); ctx.moveTo(-0.3, 0.8); ctx.lineTo(-0.46, 0.3); ctx.quadraticCurveTo(-0.5, -0.38, -0.36, -0.46); ctx.lineTo(0.36, -0.46); ctx.quadraticCurveTo(0.5, -0.3, 0.44, 0.3); ctx.lineTo(0.3, 0.8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#170c2a'; ctx.strokeStyle = rim; ctx.lineWidth = 0.025;
      for (const pts of G.segs) for (let k = 1; k < pts.length - 1; k++) { ctx.beginPath(); ctx.arc(pts[k][0], pts[k][1], 0.075, 0, TAU); ctx.fill(); ctx.stroke(); }
      // claws
      ctx.fillStyle = '#d8c8ff';
      for (const pts of G.segs) { const a = pts[pts.length - 2], b = pts[pts.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; ctx.beginPath(); ctx.moveTo(b[0] - uy * 0.05, b[1] + ux * 0.05); ctx.lineTo(b[0] + ux * 0.2, b[1] + uy * 0.2); ctx.lineTo(b[0] + uy * 0.05, b[1] - ux * 0.05); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = 'rgba(170,120,255,0.45)'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(-0.3, 0.3); ctx.quadraticCurveTo(0, 0.05, 0.3, 0.25); ctx.moveTo(-0.1, -0.3); ctx.lineTo(0.05, 0.1); ctx.stroke();
      ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
      ctx.restore();
            st.tips = G.tips;
    }
    const holePt = (h) => [h.x, BY(h.y + 0.42, h.z + 2.35)];
    function strands(ctx, I, h) {
      const st = I.st, t = I.t, tips = st.tips; if (!tips) return;
      const [hx, hy] = holePt(h), taut = st.pull;
      ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        const [tx, ty] = tips[i], sag = (1 - taut) * (0.6 + 0.2 * Math.sin(t * 1.3 + i));
        const c1x = hx + (i - 2) * 0.45 - 0.2, c1y = hy - 0.6 + 0.6 * sag, c2x = tx - 0.9 + (i - 2) * 0.15 + Math.sin(t * 1.7 + i * 1.3) * 0.3 * (1 - taut), c2y = ty + 0.9 * sag + 0.2;
        ctx.strokeStyle = 'rgba(14,6,24,0.55)'; ctx.lineWidth = 0.14; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.bezierCurveTo(c1x, c1y, c2x, c2y, tx, ty); ctx.stroke();
        const g = ctx.createLinearGradient(hx, hy, tx, ty); g.addColorStop(0, COL[i]); g.addColorStop(0.55, COL[i]); g.addColorStop(1, '#9a96a8');
        ctx.strokeStyle = g; ctx.lineWidth = 0.075 + 0.03 * taut; ctx.stroke();
        for (let k = 0; k < 3; k++) {
          const u = (t * (0.35 + taut * 0.6) + k / 3 + i * 0.13) % 1, m = 1 - u;
          const x = m * m * m * hx + 3 * m * m * u * c1x + 3 * m * u * u * c2x + u * u * u * tx, y = m * m * m * hy + 3 * m * m * u * c1y + 3 * m * u * u * c2y + u * u * u * ty;
          ctx.fillStyle = A.rgb(A.mix(A.hex(COL[i]), [154, 150, 168], u), 1); ctx.beginPath(); ctx.arc(x, y, 0.08, 0, TAU); ctx.fill();
        }
      }
      ctx.lineCap = 'butt';
    }
    function hole(ctx, I, h) {
      const st = I.st, t = I.t, [x, y] = holePt(h), R = 0.36 * (1 + 0.12 * st.pull);
      ctx.beginPath(); for (let j = 0; j <= 18; j++) { const a = (j / 18) * TAU, r = R * (1 + 0.14 * Math.sin(a * 5 + 1) + 0.06 * Math.sin(a * 11 + t)); j ? ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 1.15) : ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 1.15); } ctx.closePath();
      const g = ctx.createRadialGradient(x, y, 0, x, y, R * 1.2); g.addColorStop(0, '#000000'); g.addColorStop(0.7, '#0c0418'); g.addColorStop(1, '#2a1250');
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = A.rgb([180, 130, 255], 0.9); ctx.lineWidth = 0.05 + 0.03 * st.pull; ctx.stroke();
      ctx.fillStyle = 'rgba(200,170,255,0.8)'; for (let i = 0; i < 3; i++) { const a = t * 0.6 + i * 2.1; ctx.beginPath(); ctx.arc(x + Math.cos(a) * R * 0.45, y + Math.sin(a) * R * 0.45, 0.025, 0, TAU); ctx.fill(); }
    }
    function moteDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(A.mix(A.hex(p.c), [154, 150, 168], p.age / p.life), a); ctx.beginPath(); ctx.arc(bx, by, 0.08, 0, TAU); ctx.fill(); }
    function moteUpd(p, dt, I, host) { const st = I.st, tx = host.x + 1.4, ty = host.y - 1.2, tz = host.z + 6.6, k = Math.min(1, dt * (1.2 + st.pull * 3)); p.x += (tx - p.x) * k; p.y += (ty - p.y) * k; p.z += (tz - p.z) * k; }
    // ---- particle layers: thick drops running off the arm back into the pool, splashes out of
    // it, grey flakes of you lifting away, specks of colour being pulled into the hole in its
    // palm, and a dim violet light behind
    const HOLE = (I, h) => [h.x + 1.4, h.y - 1.2, h.z + 6.6];
    const hwVfx = () => [
      { kind: 'glow', side: -1, at: HOLE, r: 3, sy: 1, color: '#7a4aff', alpha: 0.12 },
      { add: 0, solid: 1, at: (I, h) => [h.x + HX, h.y + HY, h.z + 3.2], shape: { k: 'cyl', r: 0.5, h: 3 }, rate: 4, life: [0.6, 0.9], speed: [0.1, 0.3], dir: 'down', acc: [0, 0, -9], tex: 'inkdrop', size: 0.13, alpha: [1, 1, 0.6], pick: ['#1a0c2a', '#2a1240'] },
      { add: 0, solid: 1, at: (I, h) => [h.x + HX, h.y + HY, h.z + 0.1], shape: { k: 'ring', r: 1.4, r0: 0.6 }, rate: 3, life: [0.5, 0.8], speed: [2, 3.2], dir: 'up', spread: 0.5, acc: [0, 0, -10], tex: 'inkdrop', size: 0.11, alpha: [1, 1, 0], pick: ['#1a0c2a', '#3a1a5a'] },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 0.9, h: 4 }, rate: 6, life: [1.6, 2.4], speed: [0.4, 0.8], dir: 'up', spread: 0.6, tex: 'flake', size: 0.1, sj: [0.6, 1.3], alpha: [0, 1, 0], pick: ['#9a96a8', '#7a7688', '#b8b4c4'], rot: [0, TAU], spin: [-2, 2] },
      { at: HOLE, shape: { k: 'shell', r: 3.2 }, rate: 14, life: [0.6, 0.9], speed: [3.5, 4.5], dir: 'in', tex: 'spark', size: [0.08, 0.06, 0], alpha: [0, 1, 0.4], pick: ['#ff5a6a', '#ffd04a', '#5ae87a', '#5ab8ff', '#c87aff'] },
    ];
    SIG.hollowed = {
      vfx: hwVfx,
      reach: { rx: 11, up: 14, dn: 8 },
      plateZ: 9.4,
      view: { k: 0.44, y: -3.2 },
      init(I, st) { st.ct = 0; st.pull = 0; st.ms = 0; },
      tint() { return { c: [104, 100, 116], k: 0.78, e: 0, ol: 1.4 }; },
      light(I) { return { r: 8, c: '#7a4aff', f: 0.45 + 0.25 * I.st.pull }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.pull = st.ct < 0.35 ? K.ease(st.ct / 0.35) : st.ct < 1.6 ? 1 : st.ct < 2.4 ? 1 - K.ease((st.ct - 1.6) / 0.8) : 0;
        st.ms += dt * (3 + st.pull * 20); while (st.ms > 1) { st.ms -= 1; const a = Math.random() * TAU; I.add({ x: h.x + Math.cos(a) * 0.4, y: h.y + 0.45, z: h.z + A.rnd(1.2, 3.2), c: COL[(Math.random() * 5) | 0], life: 1.6, upd: moteUpd, draw: moteDraw }); }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.2); g.addColorStop(0, 'rgba(20,8,36,0.5)'); g.addColorStop(1, 'rgba(20,8,36,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, TAU); ctx.fill();
        // the pool it reached up out of, and its veins creeping toward you
        ctx.save(); ctx.translate(HX, HY);
        ctx.strokeStyle = 'rgba(60,24,110,0.55)'; ctx.lineCap = 'round'; ctx.lineWidth = 0.05; ctx.beginPath();
        for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.4, l = 1.4 + A.hash(i * 7) * 0.9 + 0.2 * Math.sin(t * 0.8 + i), bx = Math.cos(a + 0.25) * l * 0.6, by = Math.sin(a + 0.25) * l * 0.6; ctx.moveTo(Math.cos(a) * 0.9, Math.sin(a) * 0.9); ctx.quadraticCurveTo(bx, by, Math.cos(a) * l, Math.sin(a) * l); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a - 0.9) * 0.35, by + Math.sin(a - 0.9) * 0.35); }
        ctx.stroke(); ctx.lineCap = 'butt';
        ctx.fillStyle = '#05020a'; ctx.beginPath(); for (let j = 0; j <= 24; j++) { const a = (j / 24) * TAU, r = 1.0 * (1 + 0.12 * Math.sin(a * 6 + t * 1.5) + 0.05 * Math.sin(a * 13 - t)); j ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill();
        ctx.strokeStyle = A.rgb([150, 100, 255], 0.75 + 0.25 * st.pull); ctx.lineWidth = 0.06; ctx.stroke();
        ctx.restore();
        ctx.restore();
      },
      back(ctx, I, h) { hand(ctx, I, h); },
      front(ctx, I, h) { hole(ctx, I, h); strands(ctx, I, h); },
    };
  }

  // =====================================================================
  // LULLABY — a crib mobile turns slowly over your head: a sleepy moon, a star, a cloud and a
  // little balloon on strings. Round your feet a nightlight throws stars and moons across a
  // dimmed floor, turning with it, and sheep come one at a time to jump a little fence beside
  // you, each one counted. Every so often the mobile's key winds itself and it spins up.
  // =====================================================================
  {
    const PER = 9, HZ = 6.5, AR = 2.0;
    const ORN = [['moon', 1.25, '#fff0a8', '#b8902a'], ['star', 1.0, '#ffb8e6', '#c05a9a'], ['cloud', 1.35, '#eef6ff', '#6a98c8'], ['balloon', 1.1, '#c8e8ff', '#4a78b0']];
    const PROJ = [];
    for (let i = 0; i < 20; i++) PROJ.push([0.9 + A.hash(i * 3) * 2.9, A.hash(i * 5) * TAU, ['s', 's', 'm', 'h'][i % 4], 0.22 + A.hash(i * 7) * 0.16]);
    const FX = 2.5, FY = 1.4;
    function face(ctx, x, y, s) { ctx.strokeStyle = '#4a3a4a'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.arc(x - 0.08 * s, y, 0.05 * s, 0.2, Math.PI - 0.2); ctx.moveTo(x + 0.13 * s, y); ctx.arc(x + 0.08 * s, y, 0.05 * s, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.fillStyle = 'rgba(255,120,160,0.5)'; ctx.beginPath(); ctx.arc(x - 0.16 * s, y + 0.08 * s, 0.04 * s, 0, TAU); ctx.arc(x + 0.16 * s, y + 0.08 * s, 0.04 * s, 0, TAU); ctx.fill(); }
    function star5(ctx, x, y, R, r, rot) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = rot - Math.PI / 2 + (k / 10) * TAU, q = k % 2 ? r : R; k ? ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : ctx.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); }
    function ornament(ctx, kind, x0, y0, c, o) {
      ctx.save(); ctx.translate(x0, y0); ctx.scale(1.5, 1.5); const x = 0, y = 0;
      ctx.fillStyle = c; ctx.strokeStyle = o; ctx.lineWidth = 0.045;
      if (kind === 'moon') { ctx.beginPath(); ctx.arc(x, y, 0.42, -Math.PI * 0.55, Math.PI * 0.55, true); ctx.arc(x + 0.2, y - 0.04, 0.32, Math.PI * 0.62, -Math.PI * 0.62, false); ctx.closePath(); ctx.fill(); ctx.stroke(); face(ctx, x - 0.2, y + 0.02, 0.6); ctx.fillStyle = '#9a8af0'; ctx.beginPath(); ctx.moveTo(x - 0.35, y - 0.25); ctx.quadraticCurveTo(x - 0.05, y - 0.75, x + 0.25, y - 0.45); ctx.lineTo(x - 0.1, y - 0.25); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + 0.27, y - 0.45, 0.07, 0, TAU); ctx.fill(); }
      else if (kind === 'star') { star5(ctx, x, y, 0.42, 0.2, 0); ctx.fill(); ctx.stroke(); face(ctx, x, y + 0.02, 0.8); }
      else if (kind === 'cloud') { ctx.beginPath(); for (const [dx, dy, r] of [[-0.25, 0.05, 0.2], [0, -0.07, 0.27], [0.26, 0.04, 0.21], [0.05, 0.12, 0.2]]) { ctx.moveTo(x + dx + r, y + dy); ctx.arc(x + dx, y + dy, r, 0, TAU); } ctx.stroke(); ctx.fill(); face(ctx, x, y + 0.04, 0.8); }
      else { ctx.beginPath(); ctx.arc(x, y - 0.1, 0.34, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ff8ac8'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.ellipse(x, y - 0.1, 0.14, 0.33, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = o; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(x - 0.2, y + 0.16); ctx.lineTo(x - 0.1, y + 0.4); ctx.moveTo(x + 0.2, y + 0.16); ctx.lineTo(x + 0.1, y + 0.4); ctx.stroke(); ctx.fillStyle = '#c8905a'; ctx.fillRect(x - 0.12, y + 0.38, 0.24, 0.14); }
      ctx.restore();
    }
    function mobile(ctx, I, h, front) {
      const st = I.st, t = I.t, hub = [h.x, BY(h.y, h.z + HZ)];
      const items = ORN.map((o, i) => { const a = st.rot + (i / 4) * TAU, r = AR * (1 + 0.15 * st.wind), sw = 0.12 * Math.sin(t * 1.3 + i * 1.7) + 0.25 * st.wind; return { o, a, r, sw, d: Math.sin(a) }; }).filter((it) => (it.d > 0) === front).sort((p, q) => p.d - q.d);
      for (const it of items) {
        const ca = Math.cos(it.a), sa = Math.sin(it.a), tz = HZ - 0.15, tip = [h.x + ca * it.r, BY(h.y + sa * it.r, h.z + tz)];
        ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 0.08; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hub[0], hub[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
        ctx.strokeStyle = '#d8b088'; ctx.lineWidth = 0.03; ctx.stroke(); ctx.lineCap = 'butt';
        const L = it.o[1], ox = h.x + ca * (it.r + it.sw * L * 0.5), oy = BY(h.y + sa * (it.r + it.sw * L * 0.5), h.z + tz - L);
        ctx.strokeStyle = 'rgba(90,70,110,0.7)'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(ox, oy - 0.6); ctx.stroke();
        ornament(ctx, it.o[0], ox, oy, it.o[2], it.o[3]);
      }
    }
    function hubDraw(ctx, I, h) {
      const st = I.st, [x, y] = [h.x, BY(h.y, h.z + HZ)];
      ctx.fillStyle = '#f4e0c8'; ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.ellipse(x, y, 0.32, 0.2, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffb8e6'; ctx.beginPath(); ctx.arc(x, y - 0.12, 0.22, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      // the wind-up key, turning
      const ky = y - 0.55, kw = Math.abs(Math.cos(st.key));
      ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(x, y - 0.32); ctx.lineTo(x, ky); ctx.stroke();
      ctx.fillStyle = '#ffd27a'; ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 0.035;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 0.18 * kw, ky - 0.04, Math.max(0.02, 0.16 * kw), 0.12, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
    }
    function sheep(ctx, x0, y0, z, a, leg) {
      ctx.save(); ctx.translate(x0, y0); ctx.scale(1.5, 1.5); const x = 0, y = 0, gy = -z * C / 1.5;
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(40,30,70,0.25)'; ctx.beginPath(); ctx.ellipse(x, y + 0.05, 0.4, 0.1, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#2a2438'; ctx.lineWidth = 0.06; ctx.beginPath(); for (const dx of [-0.2, -0.08, 0.1, 0.22]) { ctx.moveTo(x + dx, gy - 0.15); ctx.lineTo(x + dx + leg * (dx > 0 ? 0.08 : -0.08), gy + 0.04 - Math.abs(leg) * 0.06); } ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#a8a0c0'; ctx.lineWidth = 0.035; ctx.beginPath();
      for (const [dx, dy, r] of [[-0.2, -0.3, 0.16], [0, -0.36, 0.18], [0.18, -0.3, 0.16], [-0.1, -0.2, 0.16], [0.1, -0.2, 0.16]]) { ctx.moveTo(x + dx + r, gy + dy); ctx.arc(x + dx, gy + dy, r, 0, TAU); }
      ctx.stroke(); ctx.fill();
      ctx.fillStyle = '#3a3448'; ctx.beginPath(); ctx.ellipse(x + 0.36, gy - 0.34, 0.12, 0.1, 0.3, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 0.3, gy - 0.44, 0.07, 0.035, -0.6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + 0.4, gy - 0.36, 0.025, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1; ctx.restore();
    }
    function fence(ctx, h) {
      // a little fence running away from the camera, across the sheep's path
      const P = (dy, z) => [h.x + FX, BY(h.y + FY + dy * 1.3, h.z + z)];
      ctx.lineCap = 'round';
      for (const z of [0.85, 0.45]) { const a = P(-0.45, z), b = P(0.45, z); ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 0.11; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = '#e8c090'; ctx.lineWidth = 0.05; ctx.stroke(); }
      for (const dy of [-0.45, 0.45]) { const a = P(dy, 0), b = P(dy, 1.1); ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 0.15; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = '#d8ac78'; ctx.lineWidth = 0.08; ctx.stroke(); }
      ctx.lineCap = 'butt';
    }
    function flock(ctx, I, h) {
      const st = I.st, list = [];
      for (const s of st.sheep) {
        const u = s.u, x = h.x + FX + (u - 0.5) * 4.4, y = BY(h.y + FY + (u - 0.5) * -0.3, h.z), j = Math.abs(u - 0.5) < 0.16 ? Math.cos(((u - 0.5) / 0.16) * Math.PI / 2) : 0, z = 1.5 * j;
        list.push([x, y, z, Math.min(1, u * 6, (1 - u) * 6), j > 0 ? 0.6 : Math.sin(u * 60)]);
      }
      for (const [x, y, z, a, leg] of list) if (x < h.x + FX) sheep(ctx, x, y, z, a, leg);
      fence(ctx, h);
      for (const [x, y, z, a, leg] of list) if (x >= h.x + FX) sheep(ctx, x, y, z, a, leg);
    }
    function numDraw(ctx, p, bx, by, a) { ctx.save(); ctx.translate(bx, by); ctx.scale(0.03, 0.03); ctx.globalAlpha = a; ctx.font = '700 22px Fredoka, Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#5a4a8a'; ctx.strokeText(p.txt, 0, 0); ctx.fillStyle = '#fff0b8'; ctx.fillText(p.txt, 0, 0); ctx.restore(); }
    function zUpd(p, dt) { p.x += dt * 0.35; p.z += dt * 0.6; p.sc = (p.sc || 0.7) + dt * 0.25; }
    function zDraw(ctx, p, bx, by, a) { ctx.save(); ctx.translate(bx, by + Math.sin(p.age * 3) * 0.1); ctx.scale(0.022 * p.sc, 0.022 * p.sc); ctx.globalAlpha = a; ctx.font = 'italic 700 26px Fredoka, Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#6a5aa8'; ctx.strokeText('z', 0, 0); ctx.fillStyle = '#e8f0ff'; ctx.fillText('z', 0, 0); ctx.restore(); }
    // ---- particle layers: notes floating up off the music box, dream bubbles drifting up round
    // you, stars twinkling round the mobile, small soft clouds low about your feet (matter,
    // outside the glow), and a warm pink light
    const lbVfx = () => [
      { kind: 'glow', at: (I, h) => [h.x, h.y, h.z + 4.5], r: 4.4, sy: 1.1, color: '#ffc8ec', alpha: 0.1 },
      { at: (I, h) => [h.x + FX, h.y + FY, h.z + 1], shape: { k: 'sphere', r: 0.3 }, rate: 2.5, life: [2, 2.8], speed: [0.6, 1], dir: 'up', spread: 0.5, orbit: 0.6, tex: 'note', size: [0.1, 0.26, 0.2], alpha: [0, 1, 0], pick: ['#ffb8e6', '#c8b8ff', '#fff0a8'], rot: [-0.3, 0.3] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 3, r0: 1, h: 3 }, rate: 3, life: [2.4, 3.4], speed: [0.3, 0.6], dir: 'up', spread: 0.4, tex: 'bubble', size: [0.1, 0.24, 0.28], alpha: [0, 0.8, 0], pick: ['#ffe0f4', '#e0e8ff', '#fff4d8'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + HZ - 1.2], shape: { k: 'ring', r: AR + 0.9, r0: AR - 0.4 }, rate: 10, life: [0.6, 1.2], tex: 'star', size: [0, 0.2, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#fff0a8', '#ffd0f0'] },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 0.25], shape: { k: 'ring', r: 3.2, r0: 1.6 }, rate: 3, prewarm: 4, life: [3.5, 4.5], orbit: 0.15, speed: [0.02, 0.06], dir: 'up', tex: 'puff', size: [0.45, 0.7, 0.75], sj: [0.7, 1.3], alpha: [0, 0.9, 0.9, 0], pick: ['#ffffff', '#f4ecff', '#ffeef8'] },
    ];
    SIG.lullaby = {
      vfx: lbVfx,
      reach: { rx: 11, up: 14, dn: 8 },
      plateZ: 10.9,
      view: { k: 0.44, y: -3.0 },
      init(I, st) { st.ct = 0; st.wind = 0; st.rot = 0; st.prot = 0; st.key = 0; st.sheep = [{ u: 0.3 }, { u: 0.92 }]; st.next = 1.4; st.count = 0; st.zs = 0; },
      tint() { return { c: [255, 220, 240], k: 0.2, e: 0.1 }; },
      light(I) { return { r: 9, c: '#ffc8ec', f: 0.5 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.wind = st.ct < 1.2 ? 0 : st.ct < 1.8 ? K.ease((st.ct - 1.2) / 0.6) : st.ct < 3.4 ? 1 : st.ct < 4.6 ? 1 - K.ease((st.ct - 3.4) / 1.2) : 0;
        const winding = st.ct < 1.2 ? 1 : 0;
        st.key += dt * (0.6 + winding * 9 + st.wind * 3);
        st.rot += dt * (0.42 + 2.4 * st.wind); st.prot += dt * (0.08 + 0.7 * st.wind);
        for (const s of st.sheep) { const was = s.u; s.u += dt / 3.4; if (was < 0.5 && s.u >= 0.5) { st.count++; I.add({ x: h.x + FX, y: h.y + FY, z: h.z + 2.9, vz: 0.6, txt: String(st.count), life: 1.3, draw: numDraw }); } }
        st.sheep = st.sheep.filter((s) => s.u < 1);
        st.next -= dt; if (st.next <= 0) { st.next = 1.9 + Math.random() * 0.6; st.sheep.push({ u: 0 }); }
        st.zs += dt; if (st.zs > 1.5) { st.zs = 0; I.add({ x: h.x + 0.3, y: h.y, z: h.z + 4.7, life: 2.6, upd: zUpd, draw: zDraw }); }
        if (st.wind > 0.5 && Math.random() < dt * 10) { const a = Math.random() * TAU; I.add({ x: h.x + Math.cos(a) * AR, y: h.y + Math.sin(a) * AR, z: h.z + HZ - 0.6, vx: Math.cos(a) * 0.8, vy: Math.sin(a) * 0.8, vz: -0.4, life: 1.2, add: 1, draw: (c, p, bx, by, al) => { c.fillStyle = A.rgb('#fff0b8', al); K.flare(c, bx, by, 0.22, 0.2, 0); c.fill(); } }); }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 4); g.addColorStop(0, 'rgba(58,48,130,0.42)'); g.addColorStop(0.8, 'rgba(58,48,130,0.34)'); g.addColorStop(1, 'rgba(58,48,130,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4, 0, TAU); ctx.fill();
        // the nightlight's pattern, turning
        for (let i = 0; i < PROJ.length; i++) {
          const [r, a0, k, s] = PROJ[i], a = a0 + st.prot, x = Math.cos(a) * r, y = Math.sin(a) * r, tw = 0.75 + 0.25 * Math.sin(t * 2 + i);
          ctx.fillStyle = A.rgb(i % 5 === 0 ? '#ffc8ec' : '#fff0b8', 0.85 * tw);
          if (k === 's') { star5(ctx, x, y, s, s * 0.45, a); ctx.fill(); }
          else if (k === 'm') { ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.arc(x + s * 0.45, y - s * 0.2, s * 0.8, 0, TAU, true); ctx.fill('evenodd'); }
          else { ctx.beginPath(); ctx.moveTo(x, y + s * 0.6); ctx.bezierCurveTo(x - s * 1.4, y - s * 0.3, x - s * 0.5, y - s * 1.2, x, y - s * 0.4); ctx.bezierCurveTo(x + s * 0.5, y - s * 1.2, x + s * 1.4, y - s * 0.3, x, y + s * 0.6); ctx.fill(); }
        }
        ctx.restore();
      },
      back(ctx, I, h) { mobile(ctx, I, h, false); },
      front(ctx, I, h) { hubDraw(ctx, I, h); mobile(ctx, I, h, true); flock(ctx, I, h); },
    };
  }
})();
