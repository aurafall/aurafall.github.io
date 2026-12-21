'use strict';
/* Aurafall — hand-built Legendary signatures, part two:
   Chronos, Verdant Monarch, Hollow King, Celestine, Thunderhead. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const yawOf = (h) => (h.yaw === undefined ? Math.PI / 2 : h.yaw);
  // a point on the body: forward f, right r, up z from the feet
  const bodyPt = (h, f, r, z) => { const y = yawOf(h), fx = Math.cos(y), fy = Math.sin(y), rx = Math.sin(y), ry = -Math.cos(y); return [h.x + fx * f + rx * r, BY(h.y + fy * f + ry * r, h.z + z)]; };
  // things worn on the back go behind the body unless you face away
  const backIsBehind = (h) => Math.sin(yawOf(h)) > -0.15;

  // =====================================================================
  // CHRONOS — a great clock stands behind you, leant back and rocking on its stand, gold numerals
  // on blue enamel, its hands moving one tick a second and its gears turning behind the rim.
  // Sand falls round you all the while. The ground is an astrolabe of rings that click round at
  // their own rates. Walk and your past selves follow a step behind in sepia. On the hour the
  // whole works runs backward: the hands sweep back and the sand and light run the wrong way.
  // =====================================================================
  {
    const PER = 8;
    const GEARS = [[0, 0, 1.6, 1], [2.35, -0.6, 0.95, -1], [-2.5, 0.5, 1.1, -1], [2.87, -1.93, 0.6, 1], [-3.19, -1.02, 0.7, 1]];
    function gear(ctx, x, y, R, rot, hi, dark) {
      const n = Math.round(R * 10), P = new Path2D();
      for (let k = 0; k < n; k++) {
        const a = rot + (k / n) * TAU, w = (TAU / n) * 0.25;
        const pts = [[a - w * 1.4, R - 0.17], [a - w, R + 0.04], [a + w, R + 0.04], [a + w * 1.4, R - 0.17]];
        for (let q = 0; q < 4; q++) { const px = x + Math.cos(pts[q][0]) * pts[q][1], py = y + Math.sin(pts[q][0]) * pts[q][1]; (k === 0 && q === 0) ? P.moveTo(px, py) : P.lineTo(px, py); }
      }
      P.closePath();
      if (dark) { P.moveTo(x + R * 0.72, y); P.arc(x, y, R * 0.72, 0, TAU); ctx.fillStyle = dark; ctx.fill(P); return; }
      ctx.fillStyle = hi ? '#e8c870' : '#c8a050'; ctx.fill(P);
      ctx.strokeStyle = '#6a5020'; ctx.lineWidth = 0.04; ctx.stroke(P);
      ctx.fillStyle = '#8a6a30'; ctx.beginPath(); ctx.arc(x, y, R * 0.72, 0, TAU); ctx.fill();
      // spokes
      ctx.strokeStyle = '#e0c068'; ctx.lineWidth = R * 0.16;
      ctx.beginPath(); for (let k = 0; k < 5; k++) { const a = rot + (k / 5) * TAU; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * R * 0.7, y + Math.sin(a) * R * 0.7); } ctx.stroke();
      ctx.strokeStyle = '#d8b860'; ctx.lineWidth = R * 0.1; ctx.beginPath(); ctx.arc(x, y, R * 0.68, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.arc(x, y, R * 0.16, 0, TAU); ctx.fill();
      ctx.fillStyle = '#6a5020'; ctx.beginPath(); ctx.arc(x, y, R * 0.06, 0, TAU); ctx.fill();
    }
    // the clock: a great face standing behind you, leant back so it looks up at you and rocking
    // slowly on its stand so you see its depth, its gears turning behind the rim. Drawn in the
    // face's own plane (the view is parallel, so a plane maps to the screen by one transform).
    const NUM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    const CG = [[2.55, -2.0, 1.0, 1], [3.45, -0.55, 0.7, -1], [-2.7, -1.8, 1.1, -1], [-3.3, -0.1, 0.6, 1], [0.2, -3.05, 0.55, -1]];
    const CLKO = (h) => [h.x, h.y - 1.4, h.z + 5.9], CLR = 3;
    function clockFace(ctx, I, h) {
      const st = I.st, t = I.t, O = CLKO(h), r = 0.32 * Math.sin(t * 0.35), b = 0.42, cr = Math.cos(r), sr = Math.sin(r), cb = Math.cos(b), sb = Math.sin(b);
      const U = [cr, sr, 0], W = [sr * sb, -cr * sb, cb], N = [sr * cb, -cr * cb, -sb];
      const ox = O[0], oy = BY(O[1], O[2]), nx = N[0], ny = N[1] * S - N[2] * C;
      const at = (d) => ctx.setTransform(M.a, M.b, M.c, M.d, M.e, M.f) || ctx.transform(U[0], U[1] * S - U[2] * C, -W[0], -(W[1] * S - W[2] * C), ox + nx * d, oy + ny * d);
      const M = ctx.getTransform(), th = st.th;
      // gears behind the rim, each with its thickness
      for (const d of [0.5, 0.4]) { at(d); for (let i = 0; i < CG.length; i++) { const [x, y, R, dir] = CG[i]; gear(ctx, x, y, R, (dir * th * 1.6) / R + i * 0.3, 0, '#5a4018'); } }
      at(0.3); for (let i = 0; i < CG.length; i++) { const [x, y, R, dir] = CG[i]; gear(ctx, x, y, R, (dir * th * 1.6) / R + i * 0.3, i % 2 === 0); }
      // the case, back to front
      ctx.fillStyle = '#4a3410'; for (const d of [0.26, 0.2, 0.14, 0.08]) { at(d); ctx.beginPath(); ctx.arc(0, 0, CLR + 0.08, 0, TAU); ctx.fill(); }
      at(0);
      const rg = ctx.createRadialGradient(-0.8, -1, 0, 0, 0, CLR + 0.1); rg.addColorStop(0, '#fff0b0'); rg.addColorStop(0.55, '#d8b058'); rg.addColorStop(1, '#8a6424');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, CLR + 0.08, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#5a4018'; ctx.lineWidth = 0.05; ctx.stroke();
      // the enamel, deep blue with gold stars on it
      const eg = ctx.createRadialGradient(0, 0, 0, 0, 0, CLR - 0.6); eg.addColorStop(0, '#2a3a78'); eg.addColorStop(1, '#141c44');
      ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(0, 0, CLR - 0.62, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#6a4a18'; ctx.lineWidth = 0.06; ctx.stroke();
      // the minute track
      ctx.strokeStyle = '#fff0c8'; ctx.beginPath();
      for (let k = 0; k < 60; k++) { const a = (k / 60) * TAU, l = k % 5 ? 0.12 : 0.26; ctx.moveTo(Math.sin(a) * (CLR - 0.72), -Math.cos(a) * (CLR - 0.72)); ctx.lineTo(Math.sin(a) * (CLR - 0.72 - l), -Math.cos(a) * (CLR - 0.72 - l)); }
      ctx.lineWidth = 0.035; ctx.stroke();
      // a slow inner ring of stars, turning against the hands
      const ir = -st.pt * 0.02;
      ctx.strokeStyle = 'rgba(232,200,112,0.8)'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(0, 0, 1.45, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#f0d488';
      for (let k = 0; k < 8; k++) { const a = ir + (k / 8) * TAU, x = Math.cos(a) * 1.45, y = Math.sin(a) * 1.45, q = k % 2 ? 0.08 : 0.15; ctx.beginPath(); ctx.moveTo(x, y - q * 1.6); ctx.lineTo(x + q * 0.45, y); ctx.lineTo(x, y + q * 1.6); ctx.lineTo(x - q * 0.45, y); ctx.closePath(); ctx.fill(); }
      // numerals on the gold ring
      ctx.fillStyle = '#3a2408'; ctx.font = '700 0.36px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; ctx.save(); ctx.translate(Math.sin(a) * (CLR - 0.3), -Math.cos(a) * (CLR - 0.3)); ctx.rotate(a); ctx.fillText(NUM[k], 0, 0); ctx.restore(); }
      // the hands: hour, minute, and the second hand that ticks
      const hand = (a, L, w, tail, col) => { ctx.save(); ctx.rotate(a); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-w, tail); ctx.lineTo(-w * 0.6, -L * 0.8); ctx.lineTo(0, -L); ctx.lineTo(w * 0.6, -L * 0.8); ctx.lineTo(w, tail); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 0.03; ctx.stroke(); ctx.restore(); };
      hand(th / 144 + 2.1, 1.35, 0.12, 0.25, '#e8c870');
      hand(th / 12 + 0.4, 2.05, 0.09, 0.3, '#f0d488');
      hand(th, 2.45, 0.035, 0.7, '#fff4d0');
      ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.arc(0, 0, 0.2, 0, TAU); ctx.fill(); ctx.fillStyle = '#6a4a18'; ctx.beginPath(); ctx.arc(0, 0, 0.08, 0, TAU); ctx.fill();
      // the glass catching the light
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.arc(0, 0, CLR - 0.9, -2.6, -1.7); ctx.stroke();
      ctx.setTransform(M.a, M.b, M.c, M.d, M.e, M.f);
    }
    function echoes(ctx, I, h) {
      const st = I.st;
      for (const e of st.ec) {
        const a = 0.28 * (1 - e.age / 0.6);
        if (a <= 0) continue;
        ctx.beginPath();
        for (const q of e.f) { ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); }
        ctx.fillStyle = A.rgb('#c8a060', a); ctx.fill();
      }
    }
    // ---- what fills the space round you, as particle layers: the clock's warm light behind it, fine
    // gold sand forever falling round you (rising, when time runs back), numerals drifting on a
    // slow wheel, a thin ring going out from you on every tick, motes off the clock, and when it
    // rewinds, everything streaks round you the wrong way
    const CV = A.FX.V;
    CV.def('numeral', (g, c, v, N) => { g.fillStyle = CV.rgba(CV.hot(c, 0.25), 1); g.font = '700 ' + Math.round(N * 0.42) + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(NUM[v], N / 2, N / 2); }, { vars: 12 });
    const CLK = (I, h) => CLKO(h), CCH = (I, h) => [h.x, h.y, h.z + 2.4], REW = (I) => (I.st.ct < 1.2 ? 1 : 0), GOLD = ['#ffe0a0', '#f0c060', '#fff4d0'];
    const chVfx = () => [
      { kind: 'glow', side: -1, at: CLK, r: 6.5, sy: 0.9, color: '#ffd890', alpha: 0.12 },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 10], shape: { k: 'cyl', r: 7, r0: 1.5, h: 1.5 }, rate: 45, prewarm: 6, life: [4, 5.5], speed: [1.8, 2.4], dir: 'down', spread: 0.05, tex: 'dust', size: [0.05, 0.07, 0.05], alpha: [0, 0.9, 0.9, 0], pick: GOLD, when: (I) => 1 - REW(I) },
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 7, r0: 1.5, h: 2 }, rate: 160, life: [0.8, 1.2], speed: [6, 9], dir: 'up', tex: 'streak', stretch: 0.1, maxLen: 1.2, size: [0.03, 0.05, 0.02], alpha: [0, 0.8, 0], pick: GOLD, when: REW },
      { local: 1, at: CCH, shape: { k: 'cyl', r: 6, r0: 3, h: 5 }, rate: 60, life: [0.4, 0.7], dir: (I, h, off) => { const l = Math.hypot(off[0], off[1]) || 1; return [off[1] / l, -off[0] / l, 0]; }, speed: [7, 10], tex: 'streak', stretch: 0.1, maxLen: 2, size: [0.03, 0.05, 0.02], alpha: [0, 0.7, 0], color: ['#fff0c0'], when: REW },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 2.6], shape: { k: 'ring', r: 5.2, r0: 4.4 }, rate: 3, prewarm: 6, life: [3, 4.5], orbit: 0.3, speed: [0.1, 0.3], dir: 'up', tex: 'numeral', size: [0.35, 0.42, 0.35], alpha: [0, 0.85, 0], color: ['#ffe8a8'] },
      { kind: 'ring', fire: (I) => { if (I.st.tick) { I.st.tick = 0; return 1; } return 0; }, at: CCH, axis: () => [[1, 0, 0], [0, 1, 0]], life: 0.9, r: [2.2, 6.5], alpha: [0.35, 0.15, 0], width: [0.06, 0.03], color: ['#fff0c0', '#e8c060'] },
      { local: 1, side: -1, at: CLK, shape: { k: 'shell', r: 4.2, r0: 3, fz: 0.9 }, rate: 10, life: [0.5, 1], tex: 'glint', size: [0, 0.26, 0], alpha: [0, 1, 0], color: ['#fff4d0'] },
      { local: 1, at: CCH, shape: { k: 'sphere', r: 4.5 }, rate: 6, life: [1, 2], speed: [0.2, 0.4], dir: 'up', tex: 'glint', size: [0, 0.2, 0], alpha: [0, 1, 0], color: ['#ffe8a8'] },
    ];
    SIG.chronos = {
      vfx: chVfx,
      reach: { rx: 14, up: 22, dn: 10 },
      plateZ: 12.8,
      view: { k: 0.52, y: -3.4 },
      init(I, st) { st.ct = PER - 1.6; st.th = 0; st.pt = 0; st.fl0 = 0; st.flip = 1; st.sand = 0; st.ec = []; st.es = 0; },
      tint() { return { c: [232, 208, 150], k: 0.22, e: 0.12, ol: 1.1 }; },
      light(I) { return { r: 9, c: '#ffe0a0', f: 0.5 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.fl0 = (st.fl0 + 1) % 2; }
        const rew = st.ct < 1.2;
        st.pt += dt * (rew ? -2.5 : 1);
        // one tick a second: a quick step, then still
        const sec = Math.floor(st.pt), f = st.pt - sec;
        if (sec !== st.lsec) { st.lsec = sec; st.tick = 1; }
        st.th = (sec + K.ease(cl(f / 0.18))) * (TAU / 60) * 3;
        st.flip = st.fl0 + (st.ct < 0.7 ? K.ease(st.ct / 0.7) : 1);
        st.sand = cl((st.ct - 0.7) / (PER - 0.9));
        // where you were a moment ago
        st.es -= dt;
        if (st.es <= 0 && h.moving > 0.12 && h.faces && h.faces.length) { st.es = 0.12; st.ec.push({ f: h.faces.map((q) => q.pts.slice()), age: 0 }); }
        for (const e of st.ec) e.age += dt;
        st.ec = st.ec.filter((e) => e.age < 0.6);
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.scale(0.75, 0.75);
        ctx.fillStyle = 'rgba(60,44,20,0.3)'; ctx.beginPath(); ctx.arc(0, 0, 4.4, 0, TAU); ctx.fill();
        const rings = [[1.7, 12, 1], [2.75, 24, -0.5], [3.9, 60, 0.25]];
        rings.forEach(([R, n, sp], ri) => {
          const rot = Math.floor(st.pt * sp * (ri + 1)) * (TAU / n) + K.ease(cl(((st.pt * sp * (ri + 1)) % 1 + 1) % 1 / 0.2)) * (TAU / n);
          ctx.strokeStyle = 'rgba(232,200,112,0.85)'; ctx.lineWidth = 0.09; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
          ctx.lineWidth = 0.05; ctx.beginPath();
          for (let k = 0; k < n; k++) { const a = rot + (k / n) * TAU, l = k % 5 === 0 ? 0.35 : 0.18; ctx.moveTo(Math.cos(a) * R, Math.sin(a) * R); ctx.lineTo(Math.cos(a) * (R - l), Math.sin(a) * (R - l)); }
          ctx.stroke();
          ctx.fillStyle = '#ffe8a0'; ctx.beginPath(); ctx.arc(Math.cos(rot) * (R + 0.2), Math.sin(rot) * (R + 0.2), 0.12, 0, TAU); ctx.fill();
        });
        // the second hand
        const sa = st.th * (60 / (TAU * 3)) * (TAU / 60) - Math.PI / 2;
        ctx.strokeStyle = 'rgba(255,240,190,0.9)'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(-Math.cos(sa) * 0.6, -Math.sin(sa) * 0.6); ctx.lineTo(Math.cos(sa) * 3.8, Math.sin(sa) * 3.8); ctx.stroke();
        // the chime
        if (st.ct < 1.6) { const e = st.ct / 1.6; K.add(ctx); ctx.strokeStyle = A.rgb('#ffe8a0', 0.8 * (1 - e)); ctx.lineWidth = 0.2 * (1 - e) + 0.04; ctx.beginPath(); ctx.arc(0, 0, 1 + K.ease(e) * 7, 0, TAU); ctx.stroke(); K.norm(ctx); }
        ctx.restore();
      },
      back(ctx, I, h) { clockFace(ctx, I, h); echoes(ctx, I, h); },
    };
  }

  // =====================================================================
  // VERDANT MONARCH — a crown of living branch grows up out of your head into a dome of leaves
  // and pink blossom, and a cape of leaves hangs from your shoulders. Ferns stand round you on a ring of moss,
  // mushrooms between them, and butterflies keep you company. Every so often the forest
  // blooms: every branch flowers at once and petals go up round you.
  // =====================================================================
  {
    const PER = 9, LEAF = '#5aff7a', PINK = '#ff7ab8';
    const FERN = [];
    for (let i = 0; i < 6; i++) FERN.push({ a: (i / 6) * TAU + 0.3, r: 3.6 + A.hash(i * 3) * 0.5, h: 2.0 + A.hash(i * 7) * 0.8 });
    const MUSH = [];
    for (let i = 0; i < 4; i++) MUSH.push({ a: (i / 4) * TAU + 0.7, r: 2.6 + A.hash(i * 5) * 1.4, s: 0.6 + A.hash(i * 9) * 0.5 });
    // the crown of the forest: branches grow up and out from your head in every direction into a
    // dome of leaf clumps, a third of them in blossom, turning with you. Built in 3D once, so it
    // stays full from every side; each clump is drawn behind or in front of you by where it is.
    const VV = A.FX.V;
    const lcg = (v) => { let q = (v + 1) * 9301 + 49297; return () => ((q = (q * 9301 + 49297) % 233280) / 233280); };
    VV.def('clump', (g, c, v, N) => {
      const r = lcg(v * 7 + 3), dk = [c[0] * 0.35, c[1] * 0.45, c[2] * 0.35], L = [];
      for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()); L.push([N / 2 + Math.cos(a) * d * N * 0.36, N * 0.54 + Math.sin(a) * d * N * 0.28, r() * TAU]); }
      L.sort((p, q) => q[1] - p[1]);
      for (const [x, y, a] of L) {
        const u = Math.min(1, Math.max(0, (N * 0.85 - y) / (N * 0.6))), col = [dk[0] + (c[0] - dk[0]) * u, dk[1] + (c[1] - dk[1]) * u, dk[2] + (c[2] - dk[2]) * u];
        g.fillStyle = VV.rgba(u > 0.8 ? VV.hot(col, 0.25) : col, 1); g.beginPath(); g.ellipse(x, y, N * 0.09, N * 0.042, a, 0, TAU); g.fill();
        g.strokeStyle = VV.rgba(dk, 0.6); g.lineWidth = N * 0.008; g.beginPath(); g.moveTo(x - Math.cos(a) * N * 0.08, y - Math.sin(a) * N * 0.08); g.lineTo(x + Math.cos(a) * N * 0.08, y + Math.sin(a) * N * 0.08); g.stroke();
      }
    }, { vars: 4, size: 128 });
    VV.def('blooms', (g, c, v, N) => {
      const r = lcg(v * 5 + 11);
      for (let i = 0; i < 7; i++) {
        const a = r() * TAU, d = Math.sqrt(r()) * N * 0.3, x = N / 2 + Math.cos(a) * d, y = N / 2 + Math.sin(a) * d * 0.8, q = N * (0.05 + r() * 0.025), ro = r() * TAU;
        for (let k = 0; k < 5; k++) { const b = ro + (k / 5) * TAU; g.fillStyle = VV.rgba(k % 2 ? c : VV.hot(c, 0.35), 1); g.beginPath(); g.ellipse(x + Math.cos(b) * q, y + Math.sin(b) * q, q, q * 0.7, b, 0, TAU); g.fill(); }
        g.fillStyle = '#fff07a'; g.beginPath(); g.arc(x, y, q * 0.55, 0, TAU); g.fill();
      }
    }, { vars: 3, size: 96 });
    VV.def('petal', (g, c, v, N) => { g.fillStyle = VV.rgba(VV.hot(c, 0.2), 1); g.beginPath(); g.moveTo(N * 0.5, N * 0.9); g.bezierCurveTo(N * 0.05, N * 0.6, N * 0.2, N * 0.1, N * 0.42, N * 0.16); g.lineTo(N * 0.5, N * 0.24); g.lineTo(N * 0.58, N * 0.16); g.bezierCurveTo(N * 0.8, N * 0.1, N * 0.95, N * 0.6, N * 0.5, N * 0.9); g.fill(); g.fillStyle = VV.rgba(VV.hot(c, 0.6), 0.6); g.beginPath(); g.ellipse(N * 0.5, N * 0.45, N * 0.1, N * 0.22, 0, 0, TAU); g.fill(); });
    VV.def('leaf', (g, c, v, N) => { g.fillStyle = VV.rgba(c, 1); g.beginPath(); g.moveTo(N * 0.5, N * 0.05); g.quadraticCurveTo(N * 0.95, N * 0.5, N * 0.5, N * 0.95); g.quadraticCurveTo(N * 0.05, N * 0.5, N * 0.5, N * 0.05); g.fill(); g.strokeStyle = VV.rgba([c[0] * 0.5, c[1] * 0.55, c[2] * 0.5], 1); g.lineWidth = N * 0.04; g.beginPath(); g.moveTo(N * 0.5, N * 0.1); g.lineTo(N * 0.5, N * 0.92); g.stroke(); });
    const TB = [], TL = [];
    {
      let sd = 1; const rh = () => A.hash(sd++ * 1.37);
      const grow3 = (p, yaw, pit, len, d) => {
        const q = [p[0] + Math.cos(yaw) * Math.sin(pit) * len, p[1] + Math.sin(yaw) * Math.sin(pit) * len, p[2] + Math.cos(pit) * len];
        TB.push([p, q, d]);
        if (d === 0) { TL.push({ p: q, b: rh() < 0.34, s: 1.15 + rh() * 0.35, v: TL.length % 4, k: TL.length }); return; }
        if (d === 1) TL.push({ p: q, b: rh() < 0.2, s: 1 + rh() * 0.3, v: TL.length % 4, k: TL.length });
        for (const sg of [-1, 1]) grow3(q, yaw + sg * (0.45 + rh() * 0.25), Math.min(1.45, pit + 0.22 + rh() * 0.15), len * 0.74, d - 1);
      };
      for (let k = 0; k < 5; k++) grow3([0, 0, 0], (k / 5) * TAU + 0.3, 0.3, 1.35, 3);
      TL.push({ p: [0, 0, 3.1], b: 1, s: 1.3, v: 1, k: TL.length });
    }
    // the crown sits a little behind you and is less deep than wide, so the leaves in front ride
    // over your head instead of across your face
    const CSC = 1.5;
    function canopy(ctx, I, h, front) {
      const t = I.t, b = I.st.bloom, R = K.head(h, 0.7), ya = Math.sin(t * 0.7) * 0.06, ca = Math.cos(ya), sa = Math.sin(ya);
      const W = (v) => [R[0] + (v[0] * ca - v[1] * sa) * CSC, R[1] - 0.8 + (v[0] * sa + v[1] * ca) * CSC * 0.72, R[2] + v[2] * CSC];
      ctx.lineCap = 'round';
      for (let d = 3; d >= 0; d--) {
        ctx.beginPath();
        for (const [p, q, dd] of TB) { if (dd !== d) continue; const a = W(p), c = W(q); if ((a[1] + c[1] >= 2 * h.y) !== front) continue; ctx.moveTo(a[0], BY(a[1], a[2])); ctx.lineTo(c[0], BY(c[1], c[2])); }
        ctx.strokeStyle = d > 1 ? '#5a3a1e' : '#7a5a30'; ctx.lineWidth = 0.1 + d * 0.08; ctx.stroke();
      }
      ctx.lineCap = 'butt';
      const L = [];
      for (const c of TL) { const p = W(c.p); if ((p[1] >= h.y) === front) L.push([p, c]); }
      L.sort((u, w) => u[0][1] - w[0][1] || u[0][2] - w[0][2]);
      for (const [p, c] of L) {
        const x = p[0] + Math.sin(t * 1.3 + c.k) * 0.05, y = BY(p[1], p[2]), s = c.s;
        ctx.drawImage(VV.tex('clump', c.k % 3 ? '#4ad06a' : '#62e07e', c.v), x - s, y - s, s * 2, s * 2);
        if (c.b) { const q = s * (0.55 + 0.25 * b); ctx.drawImage(VV.tex('blooms', '#ff8ac0', c.k % 3), x - q, y - q - 0.15, q * 2, q * 2); }
      }
    }
    function cape(ctx, I, h) {
      const st = I.st, t = I.t, mv = st.mv, rows = 6, cols = 7;
      // leaves in rows, from the shoulders down, swept back when you move
      for (let r = rows - 1; r >= 0; r--) {
        const v = r / (rows - 1), z = 2.85 - v * 2.5, back = -0.3 - v * (0.3 + 1.6 * mv), wd = 0.62 + v * 0.55;
        for (let c = 0; c < cols; c++) {
          const u = c / (cols - 1) - 0.5, wv = Math.sin(t * 2.4 + c * 0.9 + r * 0.7) * 0.06 * (0.3 + v);
          const [x, y] = bodyPt(h, back, u * wd * 2 + wv, z);
          const a = Math.PI / 2 + u * 0.8 + wv * 3;
          ctx.fillStyle = (r + c) % 3 === 0 ? '#2a9a4a' : (r + c) % 3 === 1 ? '#3ac85a' : '#5ae07a';
          ctx.beginPath(); ctx.ellipse(x, y + 0.12, 0.17, 0.32, a - Math.PI / 2, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(20,80,30,0.5)'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(x, y - 0.15); ctx.lineTo(x, y + 0.4); ctx.stroke();
          if ((r * 7 + c) % 6 === 0) { ctx.fillStyle = '#ff9ac8'; ctx.beginPath(); ctx.arc(x + 0.08, y + 0.1, 0.08, 0, TAU); ctx.fill(); }
        }
      }
    }
    function ferns(ctx, I, h, front) {
      const t = I.t, st = I.st, P = new Path2D();
      for (let i = 0; i < FERN.length; i++) {
        const f = FERN[i]; if ((Math.sin(f.a) > 0) !== front) continue;
        const sway = Math.sin(t * 1.3 + i) * 0.15 + st.bloom * 0.3;
        const base = [h.x + Math.cos(f.a) * f.r, h.y + Math.sin(f.a) * f.r * 0.9];
        for (const side of [-0.5, 0, 0.5]) {
          const a = f.a + side * 0.4, out = 0.9 + sway + Math.abs(side) * 0.6, H = f.h * (1 - Math.abs(side) * 0.3);
          let px = base[0], py = BY(base[1], h.z);
          P.moveTo(px, py);
          for (let k = 1; k <= 8; k++) {
            const u = k / 8, x = base[0] + Math.cos(a) * out * u * u, y = BY(base[1] + Math.sin(a) * out * u * u * 0.9, h.z + H * Math.sin(u * Math.PI * 0.6) / Math.sin(Math.PI * 0.6));
            P.lineTo(x, y);
            if (k < 8) { const l = 0.32 * (1 - u * 0.6); P.moveTo(x, y); P.lineTo(x - l, y - l * 0.3); P.moveTo(x, y); P.lineTo(x + l, y - l * 0.3); P.moveTo(x, y); }
            px = x; py = y;
          }
          P.moveTo(px + 0.08, py); P.arc(px, py, 0.08, 0, TAU * 0.8);
        }
      }
      ctx.strokeStyle = '#1a7a3a'; ctx.lineWidth = 0.1; ctx.lineCap = 'round'; ctx.stroke(P); ctx.strokeStyle = '#4ad86a'; ctx.lineWidth = 0.05; ctx.stroke(P); ctx.lineCap = 'butt';
      for (const m of MUSH) {
        if ((Math.sin(m.a) > 0) !== front) continue;
        const x = h.x + Math.cos(m.a) * m.r, y = BY(h.y + Math.sin(m.a) * m.r * 0.9, h.z), s = m.s * 0.75;
        ctx.fillStyle = '#f0e8d0'; ctx.fillRect(x - s * 0.18, y - s * 0.6, s * 0.36, s * 0.6);
        ctx.fillStyle = '#e83a4a'; ctx.beginPath(); ctx.ellipse(x, y - s * 0.6, s * 0.55, s * 0.4, 0, Math.PI, TAU); ctx.fill();
        ctx.fillStyle = '#ffffff'; for (const [dx, dy] of [[-0.25, -0.15], [0.15, -0.25], [0.3, -0.08]]) { ctx.beginPath(); ctx.arc(x + dx * s, y - s * 0.6 + dy * s, s * 0.07, 0, TAU); ctx.fill(); }
      }
    }
    function butterflies(ctx, I, h, front) {
      const t = I.t;
      for (let i = 0; i < 4; i++) {
        const x = h.x + Math.cos(t * 0.6 + i * 1.6) * 2.8, wy = h.y + Math.sin(t * 0.8 + i * 2.1) * 2.3, z = 2.4 + Math.sin(t * 1.3 + i) * 1;
        if ((wy > h.y) !== front) continue;
        const y = BY(wy, h.z + z), f = 1.5 * Math.abs(Math.sin(t * 11 + i * 2));
        ctx.fillStyle = i % 2 ? '#ff7ab8' : '#ffb0e0';
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sd * 0.16 * f, y - 0.06, 0.17 * f + 0.03, 0.2, sd * 0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + sd * 0.11 * f, y + 0.13, 0.1 * f + 0.03, 0.12, -sd * 0.3, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(x, y - 0.12); ctx.lineTo(x, y + 0.14); ctx.stroke();
      }
    }
    function petalUpd(p, dt) { p.a += dt * 1.6; p.r += dt * 0.5; p.z += dt * 1.1; p.x = p.cx + Math.cos(p.a) * p.r; p.y = p.cy + Math.sin(p.a) * p.r * 0.9; p.rot += dt * 4; }
    function petalDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(p.c, a); ctx.beginPath(); ctx.ellipse(bx, by, 0.14, 0.07, p.rot, 0, TAU); ctx.fill(); }
    // ---- what fills the space round you, as particle layers: green light behind the crown, shafts
    // of sun slanting down through it, petals falling out of it (a flurry when it blooms), leaves
    // carried round you on the wind, pollen hanging in the light by day and fireflies by night,
    // a glint here and there in the leaves, and a ring of colour going out when it flowers
    const VCAN = (I, h) => { const p = K.head(h, 0); return [p[0], p[1], p[2] + 3]; };
    const VNI = () => { const B = A.Biomes, d = B && B.darkness ? B.darkness() : 0; return cl((d - 0.15) / 0.3); };
    const VSH = [[-2.8, -1, -1], [1.6, 1.4, 1], [3.6, -2.2, 0]];
    const vmVfx = () => [
      { kind: 'glow', side: -1, at: VCAN, r: 6, sy: 0.85, color: '#a8ffb0', alpha: 0.1 },
      ...VSH.map(([dx, dy, k]) => ({ kind: 'beam', side: -1, from: (I, h) => [h.x + dx - 3.2, h.y + dy - 1.5, h.z + 14], to: (I, h) => [h.x + dx, h.y + dy, h.z], width: [0.7, 1.4], color: ['#fff8d0', '#e8ffc0'], alpha: [0, 0.1 + 0.03 * k], glow: 1.3, core: 0, flow: { n: 3, speed: 0.35, size: 0.3 }, seg: 4 })),
      { add: 0, local: 1, at: VCAN, shape: { k: 'cyl', r: 4.6, r0: 1, h: 1.5 }, rate: 9, life: [3, 4.5], speed: [0.6, 1], dir: 'down', spread: 0.4, orbit: 0.5, drag: 0.2, tex: 'petal', size: 0.2, sj: [0.7, 1.2], alpha: [0, 1, 1, 0], pick: ['#ffa8d0', '#ff7ab8', '#ffd0e8'], rot: [0, TAU], spin: [-3, 3], when: (I) => 0.6 + 1.8 * I.st.bloom },
      { add: 0, local: 1, at: (I, h) => [h.x, h.y, h.z + 1.5], shape: { k: 'ring', r: 4.6, r0: 3.2 }, rate: 5, prewarm: 3, life: [2.5, 3.5], orbit: 0.9, speed: [0.3, 0.6], dir: 'up', tex: 'leaf', size: 0.24, sj: [0.7, 1.2], alpha: [0, 1, 1, 0], pick: ['#3ac85a', '#7aff8a', '#2a9a4a'], rot: [0, TAU], spin: [-2, 2] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 3], shape: { k: 'sphere', r: 6 }, rate: 14, prewarm: 3, life: [2, 3], speed: [0.1, 0.25], dir: 'up', tex: 'dust', size: [0.05, 0.07, 0.04], alpha: [0, 0.8, 0], pick: ['#fff8c0', '#e8ffb0'], when: () => 1 - VNI() },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 2.5], shape: { k: 'sphere', r: 6.5, r0: 2 }, rate: 6, prewarm: 4, life: [2, 3.5], speed: [0.2, 0.4], spread: 1, drag: 0.3, tex: 'glow', size: [0, 0.24, 0.2, 0], alpha: [0, 0.9, 0.6, 0], color: ['#d8ff6a'], when: VNI },
      { local: 1, at: VCAN, shape: { k: 'shell', r: 4.4, r0: 2, fz: 0.6 }, rate: 6, life: [0.5, 1], tex: 'glint', size: [0, 0.24, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#ffd0e8'] },
      { kind: 'ring', ground: 1, fire: (I) => { if (I.st.bring) { I.st.bring = 0; return 1; } return 0; }, life: 2.2, r: [1.5, 8], alpha: [0.5, 0.2, 0], width: [0.14, 0.06, 0.03], color: ['#ffffff', '#ff9ac8', '#5aff7a'] },
    ];
    SIG.verdantmonarch = {
      vfx: vmVfx,
      reach: { rx: 15, up: 22, dn: 10 },
      plateZ: 13.2,
      view: { k: 0.6, y: -2.6 },
      init(I, st) { st.ct = PER - 2; st.bloom = 0; st.mv = 0; st.burst = 0; },
      tint() { return { c: [130, 200, 120], k: 0.2, e: 0.1, ol: 1.1 }; },
      light(I) { return { r: 9, c: '#a8ffb0', f: 0.45 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.burst = 0; }
        st.bloom = st.ct < 0.6 ? K.ease(st.ct / 0.6) : st.ct < 2.6 ? 1 : st.ct < 3.6 ? 1 - K.ease(st.ct - 2.6) : 0;
        st.mv += ((h.moving > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 4);
        if (!st.burst && st.ct < 0.3) {
          st.burst = 1; st.bring = 1;
          if (!h.preview) for (let i = 0; i < 40 * I.q; i++) I.add({ cx: h.x, cy: h.y, x: h.x, y: h.y, z: h.z + A.rnd(0.3, 4.5), a: Math.random() * TAU, r: A.rnd(1.2, 3.6), life: A.rnd(1.6, 2.6), rot: Math.random() * TAU, c: Math.random() < 0.6 ? '#ffa8d0' : '#7aff8a', upd: petalUpd, draw: petalDraw });
        }
      },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 5);
        g.addColorStop(0, 'rgba(40,110,40,0.55)'); g.addColorStop(0.75, 'rgba(50,130,50,0.45)'); g.addColorStop(1, 'rgba(50,130,50,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill();
        // moss clumps and clover
        for (let i = 0; i < 26; i++) { const a = A.hash(i * 3.7) * TAU, r = 1 + A.hash(i * 1.3) * 3.8; ctx.fillStyle = i % 3 ? 'rgba(90,190,80,0.7)' : 'rgba(60,150,60,0.7)'; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, 0.4 + A.hash(i) * 0.3, 0.3, a, 0, TAU); ctx.fill(); }
        for (let i = 0; i < 9; i++) { const a = A.hash(i * 8.1) * TAU, r = 1.2 + A.hash(i * 2.6) * 3; ctx.fillStyle = i % 2 ? '#ffffff' : '#ffb0d8'; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 0.11, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff07a'; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 0.04, 0, TAU); ctx.fill(); }
        ctx.restore();
      },
      back(ctx, I, h) {
        ferns(ctx, I, h, false); butterflies(ctx, I, h, false);
        if (backIsBehind(h)) cape(ctx, I, h);
        canopy(ctx, I, h, false);
      },
      front(ctx, I, h) {
        if (!backIsBehind(h)) cape(ctx, I, h);
        canopy(ctx, I, h, true);
        ferns(ctx, I, h, true); butterflies(ctx, I, h, true);
      },
    };
  }

  // =====================================================================
  // HOLLOW KING — a crown far too big for anyone floats over your head, torn banners hanging from
  // it, a ragged royal cloak hangs off you and a ring of ghost blades keeps watch round you. A royal carpet
  // runs out behind you wherever you have walked. And there is nobody inside: the body is dark
  // as a shadow, with two violet points where the eyes would be. Every so often the crown
  // lifts, and a column of violet fire burns up out of the empty place it sat.
  // =====================================================================
  {
    const PUR = '#7a3aff', PER = 9;
    // the crown: far too big for anyone, floating over you with nobody under it. A band with a
    // depth to it, nine faceted points, the inside of the far half seen through the hollow.
    const HKR = 2.3, HKN = 9, HKB = 0.55;
    const HKZ = (I, h) => h.z + 6.5 + I.st.lift * 1.2 + Math.sin(I.t * 1.1) * 0.12;
    function crown(ctx, I, h, front) {
      const t = I.t, z0 = HKZ(I, h), z1 = z0 + HKB, rot = t * 0.15, SEG = 36;
      const P = (a, z, r = HKR) => [h.x + Math.cos(a) * r, BY(h.y + Math.sin(a) * r, z)];
      // the band: outside of the near half, inside of the far half
      ctx.lineJoin = 'round';
      for (let i = 0; i < SEG; i++) {
        const a = rot + (i / SEG) * TAU, b2 = rot + ((i + 1) / SEG) * TAU, m = Math.sin((a + b2) / 2);
        if ((m > 0) !== front) continue;
        const p0 = P(a, z0), p1 = P(b2, z0), p2 = P(b2, z1), p3 = P(a, z1), lit = 0.5 + 0.5 * Math.cos((a + b2) / 2 + 0.8);
        ctx.fillStyle = front ? A.rgb(A.mix('#24103e', '#5a2c94', lit), 0.92) : A.rgb(A.mix('#0e0618', '#2a1448', lit), 0.9);
        ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = '#d8b060'; ctx.lineWidth = 0.07;
      for (const z of [z0 + 0.04, z1 - 0.04]) { ctx.beginPath(); K.ring3(ctx, h.x, h.y, z, HKR, [1, 0, 0], [0, 1, 0], front, h.y, 48); ctx.stroke(); }
      // the points, each two facets catching the light differently
      for (let i = 0; i < HKN; i++) {
        const a = rot + (i / HKN) * TAU, sa = Math.sin(a);
        if ((sa > 0) !== front) continue;
        const w = 0.2, Hs = i % 2 ? 1.1 : 1.75, bl = P(a - w, z1), bm = P(a, z1), br = P(a + w, z1), tp = P(a, z1 + Hs, HKR * 1.06);
        const lit = 0.5 + 0.5 * Math.cos(a + 0.8);
        ctx.fillStyle = A.rgb(front ? A.mix('#3a1c64', '#7a4ac0', lit) : A.mix('#120822', '#2a1448', lit), 1); ctx.beginPath(); ctx.moveTo(bl[0], bl[1]); ctx.lineTo(bm[0], bm[1]); ctx.lineTo(tp[0], tp[1]); ctx.closePath(); ctx.fill();
        ctx.fillStyle = front ? A.rgb(A.mix('#24103e', '#5a2c94', lit * 0.6), 1) : '#0e0618'; ctx.beginPath(); ctx.moveTo(bm[0], bm[1]); ctx.lineTo(br[0], br[1]); ctx.lineTo(tp[0], tp[1]); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(216,176,96,0.9)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(bl[0], bl[1]); ctx.lineTo(tp[0], tp[1]); ctx.lineTo(br[0], br[1]); ctx.stroke();
        if (front) { const j = P(a, (z0 + z1) / 2, HKR + 0.02); ctx.fillStyle = '#d8b8ff'; ctx.beginPath(); ctx.arc(j[0], j[1], 0.11, 0, TAU); ctx.fill(); }
      }
    }
    // banners, torn, hanging from the back of the crown and moving in a wind that is not there
    function banners(ctx, I, h) {
      const st = I.st, t = I.t, z0 = HKZ(I, h), mv = st.mv;
      for (const [k, a] of [[0, -0.3], [1, Math.PI + 0.3]]) {
        const ax = h.x + Math.cos(a) * HKR * 1.02, ay = h.y + Math.sin(a) * HKR * 1.02, wd = 0.95, L = 6.2, n = 10;
        const tx = -Math.sin(a), ty = Math.cos(a), Lft = [], Rt = [];
        for (let j = 0; j <= n; j++) {
          const u = j / n, wv = Math.sin(t * 1.7 - u * 4 + k * 2) * 0.35 * u, bk = -(0.4 + mv * 1.6) * u * u;
          const cx = ax + wv * tx + Math.cos(a) * bk * 0.5, cy = ay + wv * ty + Math.sin(a) * bk, cz = z0 + 0.2 - u * L;
          const ww = wd * (1 - u * 0.25);
          Lft.push([cx - tx * ww / 2, BY(cy - ty * ww / 2, cz)]); Rt.push([cx + tx * ww / 2, BY(cy + ty * ww / 2, cz)]);
        }
        // a ragged foot
        const tail = [];
        for (let q = 0; q <= 6; q++) { const u = q / 6, x = Rt[n][0] + (Lft[n][0] - Rt[n][0]) * u, y = Rt[n][1] + (Lft[n][1] - Rt[n][1]) * u; tail.push([x, y + (q % 2 ? -0.35 : 0.15) * (0.6 + A.hash(q + k * 7) * 0.8)]); }
        ctx.beginPath(); ctx.moveTo(Lft[0][0], Lft[0][1]);
        for (const p of Lft) ctx.lineTo(p[0], p[1]);
        for (let q = tail.length - 1; q >= 0; q--) ctx.lineTo(tail[q][0], tail[q][1]);
        for (let j = n; j >= 0; j--) ctx.lineTo(Rt[j][0], Rt[j][1]);
        ctx.closePath();
        const g = ctx.createLinearGradient(0, Lft[0][1], 0, Lft[n][1]); g.addColorStop(0, '#4a2290'); g.addColorStop(0.6, '#2a1050'); g.addColorStop(1, 'rgba(26,8,48,0.75)');
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(216,176,96,0.85)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(Lft[0][0], Lft[0][1]); for (const p of Lft) ctx.lineTo(p[0], p[1]); ctx.moveTo(Rt[0][0], Rt[0][1]); for (const p of Rt) ctx.lineTo(p[0], p[1]); ctx.stroke();
        // a crown worked on it, and a rent through it
        const m = 3, ex = (Lft[m][0] + Rt[m][0]) / 2, ey = (Lft[m][1] + Rt[m][1]) / 2, sc = wd * 0.4;
        ctx.fillStyle = 'rgba(216,176,96,0.8)'; ctx.beginPath(); ctx.moveTo(ex - sc, ey + sc * 0.4); ctx.lineTo(ex - sc, ey - sc * 0.3); ctx.lineTo(ex - sc * 0.5, ey + sc * 0.05); ctx.lineTo(ex, ey - sc * 0.5); ctx.lineTo(ex + sc * 0.5, ey + sc * 0.05); ctx.lineTo(ex + sc, ey - sc * 0.3); ctx.lineTo(ex + sc, ey + sc * 0.4); ctx.closePath(); ctx.fill();
        const r0 = 6 + k, rx0 = (Lft[r0][0] * 0.6 + Rt[r0][0] * 0.4), ry0 = (Lft[r0][1] * 0.6 + Rt[r0][1] * 0.4);
        ctx.strokeStyle = 'rgba(8,2,16,0.85)'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.moveTo(rx0, ry0); ctx.lineTo(rx0 + 0.1, ry0 + 0.6); ctx.lineTo(rx0 - 0.05, ry0 + 1.1); ctx.stroke();
      }
    }
    // the blades that keep the king's court: ghost swords hanging point down, flat to the circle
    function blade(ctx, p, i, I, h) {
      const a = Math.atan2(p[1] - h.y, p[0] - h.x), wx = -Math.sin(a), wy = Math.cos(a) * S, px = p[0];
      const G = BY(p[1], p[2] + 1.3), T = BY(p[1], p[2] - 1.8), Hh = BY(p[1], p[2] + 2.05), M = BY(p[1], p[2] - 0.95);
      ctx.globalCompositeOperation = 'source-over';
      // two halves of the blade, the edge either side of the fuller catching the light differently
      ctx.fillStyle = 'rgba(176,150,232,0.78)'; ctx.beginPath(); ctx.moveTo(px, G); ctx.lineTo(px + wx * 0.22, G + wy * 0.22); ctx.lineTo(px + wx * 0.17, M + wy * 0.17); ctx.lineTo(px, T); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(110,84,176,0.78)'; ctx.beginPath(); ctx.moveTo(px, G); ctx.lineTo(px - wx * 0.22, G - wy * 0.22); ctx.lineTo(px - wx * 0.17, M - wy * 0.17); ctx.lineTo(px, T); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(240,228,255,0.85)'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(px, G); ctx.lineTo(px, T); ctx.stroke();
      ctx.strokeStyle = '#d8b060'; ctx.lineWidth = 0.12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px + wx * 0.6, G + wy * 0.6); ctx.lineTo(px - wx * 0.6, G - wy * 0.6); ctx.stroke();
      ctx.strokeStyle = '#2a1448'; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.moveTo(px, G); ctx.lineTo(px, Hh); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = '#d8b8ff'; ctx.beginPath(); ctx.arc(px, Hh, 0.12, 0, TAU); ctx.fill();
    }
    function cloak(ctx, I, h) {
      const st = I.st, t = I.t, mv = st.mv, N = 9;
      const topL = [], bot = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N - 0.5, wv = Math.sin(t * 2 + i * 0.8) * 0.08;
        topL.push(bodyPt(h, -0.32, u * 1.25, 2.95));
        const fr = (i % 2 ? 0.35 : 0) + A.hash(i * 3.3) * 0.25;
        bot.push(bodyPt(h, -0.5 - mv * 1.5 + wv, u * 2.0 + wv, 0.25 + fr + mv * 0.6));
      }
      ctx.beginPath(); ctx.moveTo(topL[0][0], topL[0][1]); for (const q of topL) ctx.lineTo(q[0], q[1]); for (let i = N; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]); ctx.closePath();
      const g = ctx.createLinearGradient(0, topL[0][1], 0, bot[0][1]);
      g.addColorStop(0, '#3a1a5a'); g.addColorStop(1, '#120620');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = '#d8b060'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(topL[0][0], topL[0][1]); for (const q of topL) ctx.lineTo(q[0], q[1]); ctx.stroke();
      // the rips
      ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 0.04; ctx.beginPath();
      for (let i = 1; i < N; i += 2) { const a = bot[i], b = topL[i]; ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + (b[0] - a[0]) * 0.3, a[1] + (b[1] - a[1]) * 0.3); }
      ctx.stroke();
    }
    function wispUpd(p, dt) { p.z += dt * 0.7; p.x += Math.sin(p.age * 2 + p.ph) * dt * 0.3; }
    function wispDraw(ctx, p, bx, by, a) { K.glow(ctx, '#7a3aff', bx, by, 0.4, 0.8 * a * Math.sin(Math.PI * p.age / p.life)); }
    // ---- what fills the space round you, as particle layers: violet haze in place of a shadow,
    // embers drifting down off the crown, a ring of ghost blades turning round you, rifts that
    // tear open in the air and close again, glints off the crown, and when it lifts, a ring of
    // light going out from it
    const HV = A.FX.V;
    HV.def('rift', (g, c, v, N) => {
      const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push([N / 2 + (k % 2 ? 1 : -1) * N * 0.05 * Math.sin(u * Math.PI) * (1 + v * 0.4), N * 0.08 + u * N * 0.84]); }
      const w = (k) => N * 0.1 * Math.sin((k / 8) * Math.PI);
      g.fillStyle = HV.rgba(c, 0.35); g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(p[0] - w(k) * 1.8, p[1]) : g.moveTo(p[0], p[1]))); for (let k = 8; k >= 0; k--) g.lineTo(pts[k][0] + w(k) * 1.8, pts[k][1]); g.fill();
      g.fillStyle = HV.rgba(HV.hot(c, 0.7), 1); g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(p[0] - w(k) * 0.5, p[1]) : g.moveTo(p[0], p[1]))); for (let k = 8; k >= 0; k--) g.lineTo(pts[k][0] + w(k) * 0.5, pts[k][1]); g.fill();
    }, { vars: 2 });
    const HKC = (I, h) => [h.x, h.y, HKZ(I, h) + 0.3];
    const hkVfx = () => [
      { kind: 'glow', side: -1, at: HKC, r: 5, sy: 0.8, color: '#7a3aff', alpha: 0.1 },
      { local: 1, lo: 1, side: -1, at: (I, h) => [h.x, h.y, h.z + 1], shape: { k: 'cyl', even: 1, r: 7.5, r0: 2.5, h: 6, fy: 0.5 }, rate: 2.2, prewarm: 8, life: [5, 7], orbit: 0.05, tex: 'nebula', size: [2.4, 3.2, 3.6], alpha: [0, 0.2, 0.14, 0], pick: ['#6a3ad0', '#9a5aff', '#4a2aa0'] },
      { local: 1, at: HKC, shape: { k: 'ring', r: HKR + 0.2, r0: HKR - 0.3 }, rate: 14, life: [2.4, 3.6], speed: [0.5, 0.9], dir: 'down', spread: 0.3, drag: 0.3, tex: 'ember', size: [0.1, 0.08, 0], alpha: [0, 1, 0], pick: ['#b07aff', '#d8b8ff', '#7a3aff'] },
      { kind: 'orbit', at: (I, h) => [h.x, h.y, h.z + 2.3], n: 6, r: [4.4, 4.4, 4.4, 4.4, 4.4, 4.4], tilts: [0, 0, 0, 0, 0, 0], yaws: [0, 1.047, 2.094, 3.142, 4.189, 5.236], speed: 0.35, bob: 0.25, add: 0, solid: 1, draw: blade, trail: { time: 0.5, width: [0.12, 0], color: ['#d8b8ff', '#7a3aff'], alpha: [0.45, 0] } },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 3], shape: { k: 'shell', r: 7.5, r0: 4.5, fz: 0.8 }, rate: 1.4, life: [0.7, 1.2], tex: 'rift', size: [0, 0.75, 0.75, 0], alpha: [0, 1, 1, 0], color: ['#b07aff'] },
      { local: 1, at: HKC, shape: { k: 'ring', r: HKR + 0.1, r0: HKR - 0.1 }, rate: 10, life: [0.5, 1], tex: 'glint', size: [0, 0.26, 0], alpha: [0, 1, 0], color: ['#e8d8ff'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.2], shape: { k: 'ring', r: 5, r0: 1.5 }, rate: 10, life: [1.6, 2.6], speed: [0.8, 1.4], dir: 'up', tex: 'glint', size: [0, 0.18, 0], alpha: [0, 0.9, 0], color: ['#b07aff'] },
      { kind: 'ring', fire: (I) => { if (I.st.lring) { I.st.lring = 0; return 1; } return 0; }, at: HKC, axis: () => [[1, 0, 0], [0, 1, 0]], life: 1.4, r: [HKR, 7], alpha: [0.35, 0.12, 0], width: [0.08, 0.04], color: ['#d8b8ff', '#9a6aff', '#4a2aa0'] },
      { kind: 'ring', ground: 1, fire: (I) => { if (I.st.gring) { I.st.gring = 0; return 1; } return 0; }, life: 2.2, r: [1.5, 8], alpha: [0.4, 0.15, 0], width: [0.12, 0.05, 0.03], color: ['#d8b8ff', '#9a6aff', '#4a2aa0'] },
    ];
    SIG.hollowking = {
      vfx: hkVfx,
      reach: { rx: 15, up: 22, dn: 10 },
      plateZ: 12.6,
      view: { k: 0.6, y: -2.6 },
      init(I, st) { st.ct = PER - 2; st.lift = 0; st.mv = 0; st.path = []; st.ws = 0; },
      tint() { return { c: [14, 8, 22], k: 0.88, e: 0, ol: 1.6 }; },
      light(I) { return { r: 9, c: '#9a6aff', f: 0.45 + 0.35 * (I.st.lift || 0) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.lring = st.gring = 1; }
        st.lift = st.ct < 0.7 ? K.ease(st.ct / 0.7) : st.ct < 2.8 ? 1 : st.ct < 3.6 ? 1 - K.ease((st.ct - 2.8) / 0.8) : 0;
        st.mv += ((h.moving > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 4);
        // the carpet follows where you have walked; at first it runs straight back from you
        const P = st.path;
        if (!P.length) { const y = yawOf(h); for (let i = 8; i >= 0; i--) P.push([h.x - Math.cos(y) * i * 0.9, h.y - Math.sin(y) * i * 0.9]); }
        const last = P[P.length - 1];
        if (Math.hypot(h.x - last[0], h.y - last[1]) > 0.45) P.push([h.x, h.y]); else { last[0] = h.x; last[1] = h.y; }
        let len = 0; for (let i = P.length - 1; i > 0; i--) { len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (len > 9) { P.splice(0, i - 1); break; } }
        st.ws += dt * 8 * I.q;
        while (st.ws > 1) { st.ws -= 1; const a = Math.random() * TAU, r = A.rnd(0.4, 3.5); I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.9, z: h.z + A.rnd(0, 0.6), life: A.rnd(1.2, 2.2), ph: Math.random() * TAU, add: 1, upd: wispUpd, draw: wispDraw }); }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, P = st.path;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 4.6);
        g.addColorStop(0, 'rgba(110,60,210,0.26)'); g.addColorStop(0.7, 'rgba(90,44,180,0.14)'); g.addColorStop(1, 'rgba(90,44,180,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, TAU); ctx.fill();
        ctx.restore();
        // the carpet, as a ribbon along the path, fading off at the far end
        if (P.length > 1) {
          const W = 0.85, L = [], R = [];
          for (let i = 0; i < P.length; i++) {
            const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl;
            L.push([P[i][0] + nx * W, P[i][1] + ny * W]); R.push([P[i][0] - nx * W, P[i][1] - ny * W]);
          }
          const strip = (Lp, Rp, col) => { ctx.beginPath(); ctx.moveTo(Lp[0][0], BY(Lp[0][1], h.z)); for (const q of Lp) ctx.lineTo(q[0], BY(q[1], h.z)); for (let i = Rp.length - 1; i >= 0; i--) ctx.lineTo(Rp[i][0], BY(Rp[i][1], h.z)); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
          const g2 = ctx.createLinearGradient(P[0][0], BY(P[0][1], h.z), h.x, BY(h.y, h.z));
          g2.addColorStop(0, 'rgba(90,20,60,0)'); g2.addColorStop(0.35, 'rgba(90,20,60,0.85)'); g2.addColorStop(1, 'rgba(110,26,70,0.95)');
          strip(L, R, g2);
          // gold borders
          const inset = (k) => P.map((p, i) => [p[0] + (L[i][0] - p[0]) * k, p[1] + (L[i][1] - p[1]) * k]);
          const insetR = (k) => P.map((p, i) => [p[0] + (R[i][0] - p[0]) * k, p[1] + (R[i][1] - p[1]) * k]);
          ctx.strokeStyle = 'rgba(216,176,96,0.85)'; ctx.lineWidth = 0.07;
          for (const side of [inset(0.82), insetR(0.82)]) { ctx.beginPath(); side.forEach((q, i) => (i ? ctx.lineTo(q[0], BY(q[1], h.z)) : ctx.moveTo(q[0], BY(q[1], h.z)))); ctx.stroke(); }
          // a crown pattern down the middle
          ctx.fillStyle = 'rgba(216,176,96,0.6)';
          let acc = 0;
          for (let i = 1; i < P.length; i++) { acc += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (acc > 1.3) { acc = 0; const x = P[i][0], y = BY(P[i][1], h.z); ctx.beginPath(); ctx.moveTo(x - 0.22, y + 0.08); ctx.lineTo(x - 0.22, y - 0.08); ctx.lineTo(x - 0.11, y); ctx.lineTo(x, y - 0.12); ctx.lineTo(x + 0.11, y); ctx.lineTo(x + 0.22, y - 0.08); ctx.lineTo(x + 0.22, y + 0.08); ctx.closePath(); ctx.fill(); } }
        }
        // the violet fire, when the crown lifts
        if (st.lift > 0.02) { K.add(ctx); ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.strokeStyle = A.rgb('#b07aff', 0.6 * st.lift); ctx.lineWidth = 0.1; ctx.beginPath(); ctx.arc(0, 0, 1.2 + (1 - st.lift) * 2, 0, TAU); ctx.stroke(); ctx.restore(); K.norm(ctx); }
      },
      back(ctx, I, h) {
        banners(ctx, I, h); crown(ctx, I, h, false);
        if (backIsBehind(h)) cloak(ctx, I, h);
      },
      front(ctx, I, h) {
        if (!backIsBehind(h)) cloak(ctx, I, h);
        const st = I.st, t = I.t;
        // the empty place: violet fire burning up out of it when the crown lifts
        if (st.lift > 0.02) {
          const x = h.x, y0 = BY(h.y, h.z + 4.3), y1 = BY(h.y, HKZ(I, h));
          K.add(ctx);
          for (let k = 0; k < 5; k++) { const ph = (t * 2 + k * 0.2) % 1, yy = y0 + (y1 - y0) * ph; K.glow(ctx, k % 2 ? '#7a3aff' : '#d8b8ff', x + Math.sin(t * 7 + k) * 0.15, yy, 0.6 * (1 - ph) + 0.2, 0.7 * st.lift); }
          K.norm(ctx);
        }
        crown(ctx, I, h, true);
      },
      post(ctx, I, h) {
        // two violet points where the eyes would be, if you are facing this way
        const st = I.st, y = yawOf(h);
        if (Math.sin(y) < -0.1) return;
        K.add(ctx);
        for (const sd of [-1, 1]) { const [x, yy] = bodyPt(h, 0.45, sd * 0.17, 3.72); K.glow(ctx, '#b07aff', x, yy, 0.35 + 0.25 * st.lift, 0.9); K.glow(ctx, '#ffffff', x, yy, 0.12, 0.9); }
        K.norm(ctx);
      },
    };
  }
})();
