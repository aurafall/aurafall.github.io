'use strict';
/* Aurafall — hand-built Epic signatures, part two:
   Lunar Veil, Gale Dancer. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const yawOf = (h) => (h.yaw === undefined ? Math.PI / 2 : h.yaw);
  const backIsBehind = (h) => Math.sin(yawOf(h)) > -0.15;
  const bodyPt = (h, f, r, z) => { const y = yawOf(h), fx = Math.cos(y), fy = Math.sin(y), rx = Math.sin(y), ry = -Math.cos(y); return [h.x + fx * f + rx * r, BY(h.y + fy * f + ry * r, h.z + z), h.y + fy * f + ry * r]; };
  // track how the wearer is moving, for things that trail behind
  function motion(st, h, dt) {
    if (st.lx === undefined) { st.lx = h.x; st.ly = h.y; st.mx = 0; st.my = 0; }
    const dx = h.x - st.lx, dy = h.y - st.ly, d = Math.hypot(dx, dy); st.lx = h.x; st.ly = h.y;
    if (d > 0.0001 && d < 2 && dt > 0) { const k = Math.min(1, dt * 6); st.mx += (dx / d - st.mx) * k; st.my += (dy / d - st.my) * k; }
    st.mv = (st.mv || 0) + (((h.moving || 0) > 0.12 ? 1 : 0) - (st.mv || 0)) * Math.min(1, dt * 4);
  }

  // =====================================================================
  // LUNAR VEIL — a silver crescent sits on your head and from it falls a veil of moonlight,
  // sheer and pale blue, embroidered with stars, down your back and out across the ground
  // behind you in a long train that streams out further when you walk. Every so often a
  // night wind lifts it and the stars on it flare.
  // =====================================================================
  {
    const PER = 9, NU = 12;
    const EMB = [];
    for (let i = 0; i < 16; i++) EMB.push([0.12 + A.hash(i * 3) * 0.85, A.hash(i * 5) * 1.8 - 0.9, A.hash(i * 7) * 6, 0.14 + A.hash(i * 9) * 0.12]);
    function vp(h, I, u, v) {
      const st = I.st, t = I.t, y = yawOf(h), fx = Math.cos(y), fy = Math.sin(y), rx = Math.sin(y), ry = -Math.cos(y), lift = st.lift;
      const d = 0.38 + 0.7 * u + (2.6 + st.tr * 2.2) * u * u * u + lift * u * 1.2;
      const s = v * (0.75 + u * 1.9) + Math.sin(t * 1.8 + u * 5 + v) * 0.14 * u;
      let z = 4.35 * (1 - u) + Math.sin(t * 2.1 + u * 6 + v * 3) * 0.14 * u + lift * Math.sin(u * Math.PI) * 1.8;
      if (z < 0.03) z = 0.03;
      return [h.x - fx * d + rx * s, BY(h.y - fy * d + ry * s, h.z + z)];
    }
    function veil(ctx, I, h) {
      const t = I.t, st = I.st, L = [], Rr = [], B = [];
      for (let i = 0; i <= NU; i++) { const u = i / NU; L.push(vp(h, I, u, -1)); Rr.push(vp(h, I, u, 1)); }
      for (let j = 0; j <= 8; j++) B.push(vp(h, I, 1, -1 + (j / 8) * 2));
      const top = Math.min(L[0][1], Rr[0][1]), bot = Math.max(B[4][1], L[NU][1], Rr[NU][1]);
      const g = ctx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, 'rgba(205,215,255,0.66)'); g.addColorStop(0.5, 'rgba(140,158,240,0.5)'); g.addColorStop(1, 'rgba(96,112,220,0.36)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (const p of L) ctx.lineTo(p[0], p[1]); for (const p of B) ctx.lineTo(p[0], p[1]); for (let i = NU; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]); ctx.closePath(); ctx.fill();
      // folds
      ctx.lineWidth = 0.05;
      for (const v of [-0.6, -0.2, 0.2, 0.6]) {
        ctx.strokeStyle = 'rgba(90,106,168,0.3)'; ctx.beginPath(); for (let i = 0; i <= NU; i++) { const p = vp(h, I, i / NU, v + 0.06); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); for (let i = 0; i <= NU; i++) { const p = vp(h, I, i / NU, v); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
      }
      // silver hem over a dark seam
      ctx.strokeStyle = 'rgba(58,70,150,0.6)'; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (const p of L) ctx.lineTo(p[0], p[1]); for (const p of B) ctx.lineTo(p[0], p[1]); for (let i = NU; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (const p of L) ctx.lineTo(p[0], p[1]); for (const p of B) ctx.lineTo(p[0], p[1]); for (let i = NU; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]); ctx.stroke();
      // embroidered stars
      for (const [u, v, ph, s] of EMB) { const p = vp(h, I, u, v), k = 0.55 + 0.45 * Math.sin(t * 2 + ph) + st.lift * 0.6; ctx.fillStyle = A.rgb('#ffffff', Math.min(1, 0.6 + 0.4 * k)); K.flare(ctx, p[0], p[1], s * (0.8 + 0.5 * k), 0.16, 0); ctx.fill(); if (k > 0.9) { K.add(ctx); K.glow(ctx, '#d8e0ff', p[0], p[1], 0.5, 0.5); K.norm(ctx); } }
    }
    function tiara(ctx, I, h) {
      const [x, y] = bodyPt(h, 0.05, 0, 4.6), t = I.t;
      K.add(ctx); K.glow(ctx, '#d8e0ff', x, y, 1.4, 0.7 + 0.3 * I.st.lift); K.norm(ctx);
      const cg = ctx.createLinearGradient(x - 0.7, 0, x + 0.7, 0); cg.addColorStop(0, '#c8d0f0'); cg.addColorStop(0.5, '#ffffff'); cg.addColorStop(1, '#a8b4e8');
      const cy = y - 0.3;
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, cy, 0.62, -Math.PI * 0.08, Math.PI * 1.08, false); ctx.arc(x, cy - 0.26, 0.52, Math.PI * 1.1, -Math.PI * 0.1, true); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#3e4c9a'; ctx.lineWidth = 0.05; ctx.stroke();
      ctx.fillStyle = '#7a8ef0'; ctx.strokeStyle = '#2e3a80'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(x, cy - 0.3); ctx.lineTo(x + 0.14, cy - 0.1); ctx.lineTo(x, cy + 0.1); ctx.lineTo(x - 0.14, cy - 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; K.flare(ctx, x + 0.03, cy - 0.12, 0.32 + Math.sin(t * 3) * 0.06, 0.15, 0); ctx.fill();
    }
    function moteDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb('#eef2ff', a); ctx.fillRect(bx - 0.04, by - 0.04, 0.08, 0.08); }
    // ---- particle layers: a soft moonbeam falling on you, embroidered stars glinting all over
    // the veil, motes of moonlight drifting off its edges, silver sparkle rising round you,
    // and a pale light behind the crescent
    const vw = (h, I, u, v) => { const st = I.st, y = yawOf(h), fx = Math.cos(y), fy = Math.sin(y), rx = Math.sin(y), ry = -Math.cos(y); const d = 0.38 + 0.7 * u + (2.6 + st.tr * 2.2) * u * u * u + st.lift * u * 1.2, s = v * (0.75 + u * 1.9), z = Math.max(0.05, 4.35 * (1 - u) + st.lift * Math.sin(u * Math.PI) * 1.8); return [h.x - fx * d + rx * s, h.y - fy * d + ry * s, h.z + z]; };
    const onVeil = (edge) => (I, h) => { const p = vw(h, I, Math.random(), edge ? (Math.random() < 0.5 ? -1 : 1) : Math.random() * 2 - 1); return [[p[0] - h.x, p[1] - h.y, p[2] - h.z], null]; };
    const lvVfx = () => [
      { kind: 'glow', side: -1, at: (I, h) => K.head(h, 0.5), r: 3.4, sy: 1, color: '#d8e0ff', alpha: 0.14 },
      { kind: 'beam', side: -1, from: (I, h) => [h.x - 0.8, h.y - 1, h.z + 14], to: (I, h) => [h.x, h.y, h.z + 0.2], width: [0.9, 1.8], color: ['#e8eeff', '#c8d4ff'], alpha: [0.02, 0.1], glow: 1.3, core: 0, seg: 4 },
      { at: (I, h) => [h.x, h.y, h.z], shape: { k: 'fn', fn: onVeil(0) }, rate: 16, life: [0.5, 1], tex: 'star', size: [0, 0.2, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#e0e8ff', '#c8d4ff'] },
      { at: (I, h) => [h.x, h.y, h.z], shape: { k: 'fn', fn: onVeil(1) }, rate: 8, life: [1.6, 2.4], speed: [0.1, 0.3], dir: 'down', spread: 0.8, tex: 'dust', size: 0.07, alpha: [0, 1, 0], pick: ['#eef2ff', '#c8d4ff'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 2.2, r0: 0.6, h: 3 }, rate: 7, life: [1.4, 2.2], speed: [0.3, 0.6], dir: 'up', tex: 'spark', size: [0, 0.1, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#d8e0ff'] },
    ];
    SIG.lunarveil = {
      vfx: lvVfx,
      reach: { rx: 10, up: 16, dn: 8 },
      plateZ: 7.2,
      view: { k: 0.46, y: -2.6 },
      init(I, st) { st.ct = 0; st.lift = 0; st.tr = 0; st.ms = 0; },
      tint() { return { c: [216, 224, 255], k: 0.3, e: 0.16 }; },
      light(I) { return { r: 9, c: '#d8e0ff', f: 0.5 + 0.2 * I.st.lift }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.lift = K.pulse(st.ct, PER, 2.4);
        st.tr += (((h.moving || 0) > 0.12 ? 1 : 0) - st.tr) * Math.min(1, dt * 2.5);
        st.ms += dt * 6; while (st.ms > 1) { st.ms -= 1; I.add({ x: h.x + A.rnd(-2.5, 2.5), y: h.y + A.rnd(-2.5, 1.5), z: h.z + A.rnd(4, 6), vz: -A.rnd(0.5, 0.9), vx: A.rnd(-0.2, 0.2), life: 4, add: 1, draw: moteDraw }); }
      },
      ground(ctx, I, h) {
        const st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 3.6); g.addColorStop(0, 'rgba(170,185,250,0.45)'); g.addColorStop(1, 'rgba(170,185,250,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, TAU); ctx.fill();
        if (st.lift > 0.02) { ctx.strokeStyle = A.rgb('#eef2ff', st.lift * 0.6); ctx.lineWidth = 0.08; ctx.beginPath(); ctx.arc(0, 0, 1.5 + (st.ct / 2.4) * 3, 0, TAU); ctx.stroke(); }
        ctx.restore();
      },
      back(ctx, I, h) { if (backIsBehind(h)) veil(ctx, I, h); },
      front(ctx, I, h) { if (!backIsBehind(h)) veil(ctx, I, h); tiara(ctx, I, h); },
    };
  }

  // =====================================================================
  // GALE DANCER — two long dancer's ribbons whirl round you on the wind, each led by a bright
  // little gust, looping and twisting so you see both faces of the silk. Wind lines sweep the
  // ground and leaves ride the draught. Every so often the gust takes both ribbons up into a
  // spiral round you like a small whirlwind.
  // =====================================================================
  {
    const PER = 8, N = 76, DT = 1 / 30;
    // each ribbon's leading end follows a looping path (a big circle with a smaller, faster
    // counter-loop on it); its recent positions, kept relative to you, are the ribbon
    function sample(st, r) {
      const g = st.gust, o = r * Math.PI, R1 = 2.7 * (1 - 0.38 * g), R2 = 0.95 * (1 - 0.85 * g);
      const a1 = st.p1 + o, a2 = st.p2 + o * 1.3;
      const zn = 2.6 + 1.3 * Math.sin(st.pz + r * 1.5), zg = 0.9 + 4.2 * (0.5 + 0.5 * Math.sin(st.pz * 0.55 + o));
      return [Math.cos(a1) * R1 + Math.cos(a2) * R2, (Math.sin(a1) * R1 + Math.sin(a2) * R2) * 0.85, zn + (zg - zn) * g, st.pt + r * 2];
    }
    function step(st, dt) {
      st.p1 += dt * (1.35 + 2.6 * st.gust); st.p2 -= dt * 2.7 * (1 - 0.6 * st.gust); st.pz += dt * 1.7; st.pt += dt * 3.2;
      for (let r = 0; r < 2; r++) { st.hist[r].unshift(sample(st, r)); if (st.hist[r].length > N + 1) st.hist[r].pop(); }
    }
    function ribbon(ctx, I, h, r, front) {
      const t = I.t, H = I.st.hist[r]; if (!H || H.length < 3) return;
      const P = H.map((q, k) => [h.x + q[0], BY(h.y + q[1], h.z + q[2]), h.y + q[1], Math.sin(q[3] + k * 0.12)]);
      const n = P.length - 1, edge = new Path2D();
      for (let k = 0; k < n; k++) {
        const a = P[k], b = P[k + 1]; if (((a[2] + b[2]) / 2 >= h.y) !== front) continue;
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, fa = 1 - k / n, fb = 1 - (k + 1) / n;
        const wa = 0.06 + 0.55 * Math.abs(a[3]) * (0.35 + 0.65 * fa), wb = 0.06 + 0.55 * Math.abs(b[3]) * (0.35 + 0.65 * fb);
        ctx.fillStyle = A.rgb(a[3] > 0 ? [150, 245, 205] : [30, 160, 118], 0.45 + 0.5 * fa);
        ctx.beginPath(); ctx.moveTo(a[0] + nx * wa, a[1] + ny * wa); ctx.lineTo(b[0] + nx * wb, b[1] + ny * wb); ctx.lineTo(b[0] - nx * wb, b[1] - ny * wb); ctx.lineTo(a[0] - nx * wa, a[1] - ny * wa); ctx.closePath(); ctx.fill();
        edge.moveTo(a[0] + nx * wa, a[1] + ny * wa); edge.lineTo(b[0] + nx * wb, b[1] + ny * wb); edge.moveTo(a[0] - nx * wa, a[1] - ny * wa); edge.lineTo(b[0] - nx * wb, b[1] - ny * wb);
      }
      ctx.strokeStyle = 'rgba(12,92,68,0.75)'; ctx.lineWidth = 0.035; ctx.stroke(edge);
      const hd = P[0]; if ((hd[2] >= h.y) === front) { K.add(ctx); K.glow(ctx, '#c8ffe8', hd[0], hd[1], 1.0, 0.9); ctx.fillStyle = '#ffffff'; K.flare(ctx, hd[0], hd[1], 0.55, 0.15, t * 2); ctx.fill(); K.norm(ctx); }
    }
    function leafUpd(p, dt, I, host) { p.ang += p.w * dt * (1 + I.st.gust * 2); p.r += (p.r0 * (1 - I.st.gust * 0.4) - p.r) * dt; p.z += (p.vz + I.st.gust * 1.5) * dt; p.x = host.x + Math.cos(p.ang) * p.r; p.y = host.y + Math.sin(p.ang) * p.r * 0.85; p.rot += dt * 4; }
    function leafDraw(ctx, p, bx, by, a) { ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.fillStyle = A.rgb(p.c, a); ctx.beginPath(); ctx.moveTo(-0.16, 0); ctx.quadraticCurveTo(0, -0.12, 0.16, 0); ctx.quadraticCurveTo(0, 0.12, -0.16, 0); ctx.fill(); ctx.strokeStyle = A.rgb('#1a6a4a', a); ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(-0.14, 0); ctx.lineTo(0.14, 0); ctx.stroke(); ctx.restore(); }
    // ---- particle layers: wind streaking round you, leaves tumbling on the draught, dust kicked
    // up at your feet as you move, and a soft green light
    const gdVfx = () => [
      { kind: 'glow', at: (I, h) => [h.x, h.y, h.z + 2.5], r: 4, sy: 1, color: '#78e8b8', alpha: 0.09 },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.4], shape: { k: 'cyl', r: 3.6, r0: 2, h: 4.5 }, rate: 22, life: [0.5, 0.9], speed: [5, 7], dir: 'tan', tex: 'streak', stretch: 0.16, maxLen: 1.8, size: [0.06, 0.05, 0], alpha: [0, 0.8, 0], pick: ['#ffffff', '#c8ffe8', '#9af0d0'] },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 0.5], shape: { k: 'cyl', r: 3, r0: 1.4, h: 4 }, rate: 4, prewarm: 2, life: [2, 3], orbit: 1.8, speed: [0.2, 0.6], dir: 'up', tex: 'leaf', size: 0.2, sj: [0.7, 1.3], alpha: [0, 1, 1, 0], pick: ['#5ab86a', '#8ad05a', '#d8c04a', '#3a9a5a'], rot: [0, TAU], spin: [-4, 4] },
      { add: 0, solid: 1, at: (I, h) => [h.x, h.y, h.z + 0.1], shape: { k: 'disk', r: 0.8 }, rate: 18, life: [0.5, 0.9], speed: [0.8, 1.8], dir: 'out', spread: 0.6, acc: [0, 0, 0.5], tex: 'smoke', size: [0.2, 0.5, 0.7], alpha: [0, 0.35, 0], pick: ['#d8ccb0', '#c8bca0'], when: (I, h) => ((h.moving || 0) > 0.12 ? 1 : 0) },
    ];
    SIG.galedancer = {
      vfx: gdVfx,
      reach: { rx: 11, up: 14, dn: 8 },
      plateZ: 7.8,
      view: { k: 0.46, y: -2.8 },
      init(I, st) { st.ct = 0; st.gust = 0; st.ls = 0; st.p1 = 0; st.p2 = 0; st.pz = 0; st.pt = 0; st.acc = 0; st.hist = [[], []]; for (let i = 0; i <= N; i++) step(st, DT); },
      tint() { return { c: [190, 255, 225], k: 0.2, e: 0.1 }; },
      light() { return { r: 9, c: '#a8ffd8', f: 0.5 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.gust = st.ct < 0.6 ? K.ease(st.ct / 0.6) : st.ct < 2.2 ? 1 : st.ct < 3.0 ? 1 - K.ease((st.ct - 2.2) / 0.8) : 0;
        st.acc += Math.min(dt, 0.25); while (st.acc >= DT) { st.acc -= DT; step(st, DT); }
        st.ls += dt * 4; while (st.ls > 1) { st.ls -= 1; const r0 = A.rnd(1.6, 3.4); I.add({ x: h.x, y: h.y, z: h.z + A.rnd(0.3, 2), ang: Math.random() * TAU, r: r0, r0, w: A.rnd(1.5, 2.6), vz: A.rnd(0.1, 0.5), c: Math.random() < 0.5 ? '#7ad8a8' : '#c8f0a0', life: 3.5, upd: leafUpd, draw: leafDraw }); }
      },
      ground(ctx, I, h) {
        const t = I.t, st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 3.6); g.addColorStop(0, 'rgba(120,220,180,0.35)'); g.addColorStop(1, 'rgba(120,220,180,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, TAU); ctx.fill();
        ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) { const a = t * (1.8 + st.gust * 2) + (i / 6) * TAU, r = 1.6 + (i % 3) * 0.75; ctx.strokeStyle = A.rgb(i % 2 ? '#ffffff' : '#3ab88a', 0.6); ctx.lineWidth = 0.07; ctx.beginPath(); ctx.arc(0, 0, r, a, a + 0.9); ctx.stroke(); }
        ctx.lineCap = 'butt';
        ctx.restore();
      },
      back(ctx, I, h) { ribbon(ctx, I, h, 0, false); ribbon(ctx, I, h, 1, false); },
      front(ctx, I, h) { ribbon(ctx, I, h, 0, true); ribbon(ctx, I, h, 1, true); },
    };
  }
})();
