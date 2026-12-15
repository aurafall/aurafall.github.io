'use strict';
/* Aurafall — hand-built Rare signatures, part two:
   Cryolith, Pyroclast, Stormcaller, Seraph, Nocturne, Comet. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const yawOf = (h) => (h.yaw === undefined ? Math.PI / 2 : h.yaw);
  const backIsBehind = (h) => Math.sin(yawOf(h)) > -0.15;

  // =====================================================================
  // CRYOLITH — columns of old blue ice stand round you like basalt, six-sided and glassy,
  // shorter in front so you can be seen. One of them still holds a fern frozen in it from
  // the first winter. Cold mist pools at their feet. Every so often a wave runs round the
  // ring and each column lifts and flashes as it passes.
  // =====================================================================
  {
    const PER = 8, WAVE = 1.6;
    const COL = [];
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * TAU + (A.hash(i * 3) - 0.5) * 0.3, front = Math.max(0, Math.sin(a));
      COL.push({ a, r: 2.8 + A.hash(i * 5) * 0.7, w: 0.42 + A.hash(i * 7) * 0.22, H: (1.6 + A.hash(i * 9) * 2.2) * (1 - 0.6 * front), rot: A.hash(i * 11) * 1.05 });
    }
    let tall = 0; COL.forEach((c, i) => { if (Math.sin(c.a) < 0 && c.H > COL[tall].H) tall = i; });
    const LIT = -2.3;
    function column(ctx, cx, cy, gz, c, lift, flash, fern) {
      const H = c.H * (1 + 0.35 * lift), V = [];
      for (let k = 0; k < 6; k++) { const a = c.rot + (k * TAU) / 6; V.push([cx + Math.cos(a) * c.w, cy + Math.sin(a) * c.w]); }
      const B = V.map((v) => [v[0], BY(v[1], gz)]), T = V.map((v) => [v[0], BY(v[1], gz + H)]);
      for (let k = 0; k < 6; k++) {
        const n = c.rot + (k * TAU) / 6 + TAU / 12; if (Math.sin(n) <= 0) continue;
        const k2 = (k + 1) % 6, l = 0.5 + 0.5 * Math.cos(n - LIT);
        K.poly(ctx, [T[k], T[k2], B[k2], B[k]]);
        ctx.fillStyle = A.rgb(A.mix([30, 110, 210], [190, 240, 255], l), 0.9); ctx.fill();
        ctx.strokeStyle = 'rgba(235,252,255,0.75)'; ctx.lineWidth = 0.035; ctx.stroke();
      }
      // a paler core seen through the glass
      const mx = cx, my = BY(cy, gz + H * 0.5);
      ctx.fillStyle = 'rgba(220,248,255,0.28)'; ctx.fillRect(mx - c.w * 0.25, BY(cy, gz + H * 0.92), c.w * 0.3, H * C * 0.84);
      if (fern) {
        ctx.strokeStyle = 'rgba(20,70,140,0.6)'; ctx.lineWidth = 0.04; ctx.beginPath();
        const y0 = BY(cy, gz + H * 0.18), y1 = BY(cy, gz + H * 0.88);
        ctx.moveTo(mx, y0); ctx.quadraticCurveTo(mx + 0.12, (y0 + y1) / 2, mx - 0.05, y1);
        for (let j = 1; j < 9; j++) { const u = j / 9, y = y0 + (y1 - y0) * u, x = mx + Math.sin(u * 2) * 0.06, L = 0.32 * (1 - u * 0.7); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - L * 0.5, y - 0.04, x - L, y - 0.14); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + L * 0.5, y - 0.04, x + L, y - 0.14); }
        ctx.stroke();
      }
      K.poly(ctx, T); ctx.fillStyle = flash > 0.01 ? A.rgb(A.mix([232, 250, 255], [255, 255, 255], flash), 1) : '#e8faff'; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.04; ctx.stroke();
      if (flash > 0.01) { K.add(ctx); K.glow(ctx, '#9ae8ff', cx, BY(cy, gz + H), 1.6, 0.9 * flash); K.norm(ctx); }
      K.add(ctx); K.glow(ctx, '#7ad8ff', mx, my, c.w * 2.6, 0.22); K.norm(ctx);
    }
    function cols(ctx, I, h, front) {
      const st = I.st, list = [];
      for (let i = 0; i < COL.length; i++) { const c = COL[i]; if ((Math.sin(c.a) > 0) !== front) continue; list.push(i); }
      list.sort((p, q) => Math.sin(COL[p].a) * COL[p].r - Math.sin(COL[q].a) * COL[q].r);
      for (const i of list) {
        const c = COL[i];
        let lift = 0, flash = 0;
        if (st.wave >= 0) { const at = (((c.a + Math.PI / 2) % TAU) + TAU) % TAU / TAU, d = st.wave - at; if (d > 0 && d < 0.5) { lift = Math.sin((d / 0.5) * Math.PI); flash = d < 0.15 ? 1 - d / 0.15 : 0; } }
        column(ctx, h.x + Math.cos(c.a) * c.r, h.y + Math.sin(c.a) * c.r * 0.88, h.z, c, lift, flash, i === tall);
      }
    }
    function snowDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb('#ffffff', a); ctx.beginPath(); ctx.arc(bx, by, p.r, 0, TAU); ctx.fill(); }
    SIG.cryolith = {
      plateZ: 7.6,
      view: { k: 0.5, y: -2.8 },
      init(I, st) { st.ct = 0; st.wave = -1; st.sn = 0; },
      tint() { return { c: [150, 215, 255], k: 0.3, e: 0.12 }; },
      light() { return { r: 8, c: '#7ad8ff', f: 0.55 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.wave = 0; }
        if (st.wave >= 0) { st.wave += dt / WAVE; if (st.wave > 1.5) st.wave = -1; }
        st.sn += dt * 9; while (st.sn > 1) { st.sn -= 1; const a = Math.random() * TAU, r = Math.random() * 4; I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, z: h.z + 6, vx: A.rnd(-0.3, 0.3), vz: -A.rnd(0.8, 1.4), r: A.rnd(0.04, 0.08), life: 5, draw: snowDraw }); }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 4.4);
        g.addColorStop(0, 'rgba(150,210,245,0.5)'); g.addColorStop(0.7, 'rgba(120,190,240,0.35)'); g.addColorStop(1, 'rgba(120,190,240,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4.4, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(235,250,255,0.7)'; ctx.lineWidth = 0.04; ctx.beginPath();
        for (let i = 0; i < 9; i++) { let a = (i / 9) * TAU + 0.2, r = 0.6; ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); for (let j = 0; j < 4; j++) { a += (A.hash(i * 13 + j) - 0.5) * 0.6; r += 0.55; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } }
        ctx.stroke();
        if (st.wave >= 0 && st.wave < 1) { ctx.strokeStyle = A.rgb('#ffffff', 0.8 * (1 - st.wave)); ctx.lineWidth = 0.1; ctx.beginPath(); ctx.arc(0, 0, 0.5 + st.wave * 4, 0, TAU); ctx.stroke(); }
        for (const c of COL) { const x = Math.cos(c.a) * c.r, y = Math.sin(c.a) * c.r * 0.88, m = ctx.createRadialGradient(x, y, 0, x, y, 1.1); m.addColorStop(0, 'rgba(240,252,255,0.55)'); m.addColorStop(1, 'rgba(240,252,255,0)'); ctx.fillStyle = m; ctx.beginPath(); ctx.arc(x + Math.sin(t * 0.5 + c.a) * 0.15, y, 1.1, 0, TAU); ctx.fill(); }
        ctx.restore();
      },
      back(ctx, I, h) { cols(ctx, I, h, false); },
      front(ctx, I, h) { cols(ctx, I, h, true); },
    };
  }

  // =====================================================================
  // PYROCLAST — the ground under you has set into dark plates with molten seams between
  // them, and it keeps spitting: glowing lava bombs arc out of the seams trailing smoke and
  // splash down nearby. Every step you take splits the ground with a fresh glowing crack
  // that cools behind you. Every so often the seams flare and it all erupts at once.
  // =====================================================================
  {
    const PER = 7, GR = 3.7;
    // a jittered hex grid; seams run between neighbouring points
    // plates are the cells round a jittered triangular lattice: each seam joins the centres of
    // the two lattice triangles that share an edge
    const SP = 1.2, LAT = new Map(), ED = [];
    for (let q = -7; q <= 7; q++) for (let r = -7; r <= 7; r++) LAT.set(q + ',' + r, [(q + r * 0.5) * SP + (A.hash(q * 31 + r * 7) - 0.5) * 0.45, r * SP * 0.866 + (A.hash(q * 17 + r * 13) - 0.5) * 0.4]);
    const D = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
    for (let q = -7; q <= 7; q++) for (let r = -7; r <= 7; r++) for (let k = 0; k < 3; k++) {
      const a = LAT.get(q + ',' + r), b = LAT.get(q + D[k][0] + ',' + (r + D[k][1])), c1 = LAT.get(q + D[(k + 5) % 6][0] + ',' + (r + D[(k + 5) % 6][1])), c2 = LAT.get(q + D[(k + 1) % 6][0] + ',' + (r + D[(k + 1) % 6][1]));
      if (!a || !b || !c1 || !c2) continue;
      const x0 = (a[0] + b[0] + c1[0]) / 3, y0 = (a[1] + b[1] + c1[1]) / 3, x1 = (a[0] + b[0] + c2[0]) / 3, y1 = (a[1] + b[1] + c2[1]) / 3;
      if (Math.hypot(x0, y0) > GR || Math.hypot(x1, y1) > GR) continue;
      ED.push([x0, y0, x1, y1]);
    }
    const SEAM = new Path2D();
    for (const e of ED) { SEAM.moveTo(e[0], e[1]); SEAM.lineTo(e[2], e[3]); }
    function bombUpd(p, dt, I) {
      p.vz -= 16 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      p.sm = (p.sm || 0) + dt * 18; while (p.sm > 1) { p.sm -= 1; I.add({ x: p.x, y: p.y, z: p.z, vz: 0.4, r: 0.14, life: 1.1, draw: smokeDraw }); }
      if (p.z <= p.gz) { p.life = 0; I.st.splat.push({ x: p.x, y: p.y, age: 0, r: 0.35 + p.r }); for (let i = 0; i < 6; i++) I.add({ x: p.x, y: p.y, z: p.gz + 0.05, vx: A.rnd(-2, 2), vy: A.rnd(-2, 2), vz: A.rnd(2, 4), g: -14, life: 0.7, add: 1, draw: emberDraw }); }
    }
    function bombDraw(ctx, p, bx, by) {
      K.add(ctx); K.glow(ctx, '#ff6a1a', bx, by, 0.9 + p.r * 2, 0.8); K.norm(ctx);
      ctx.fillStyle = '#3a1a10'; ctx.beginPath(); ctx.arc(bx, by, p.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#ffb02a'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(bx - p.r * 0.7, by - p.r * 0.1); ctx.lineTo(bx, by + p.r * 0.2); ctx.lineTo(bx + p.r * 0.5, by - p.r * 0.5); ctx.moveTo(bx, by + p.r * 0.2); ctx.lineTo(bx + p.r * 0.2, by + p.r * 0.8); ctx.stroke();
    }
    function smokeDraw(ctx, p, bx, by, a, k) { ctx.fillStyle = A.rgb('#5a5050', 0.35 * a); ctx.beginPath(); ctx.arc(bx, by, p.r * (1 + k * 2.2), 0, TAU); ctx.fill(); }
    function emberDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb('#ffc04a', a); ctx.fillRect(bx - 0.04, by - 0.04, 0.08, 0.08); }
    function launch(I, h, big) {
      const e = ED[(Math.random() * ED.length) | 0], u = Math.random(), x = e[0] + (e[2] - e[0]) * u, y = e[1] + (e[3] - e[1]) * u;
      const a = Math.atan2(y, x) + A.rnd(-0.6, 0.6), sp = A.rnd(1.2, big ? 3.4 : 2.4);
      I.add({ x: h.x + x, y: h.y + y, z: h.z + 0.1, gz: h.z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: A.rnd(big ? 9 : 6.5, big ? 12 : 8.5), r: A.rnd(0.2, big ? 0.36 : 0.28), life: 4, upd: bombUpd, draw: bombDraw });
    }
    SIG.pyroclast = {
      plateZ: 6.6,
      view: { k: 0.5, y: -2.6 },
      init(I, st) { st.ct = 0; st.bs = 0.3; st.splat = []; st.cracks = []; st.dist = 0; st.lx = null; st.erupt = 0; },
      tint() { return { c: [60, 42, 36], k: 0.45, e: 0.08 }; },
      light(I) { return { r: 9, c: '#ff5a1a', f: 0.6 + 0.25 * I.st.erupt }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; for (let i = 0; i < 7; i++) launch(I, h, true); }
        st.erupt = K.pulse(st.ct, PER, 1.4);
        st.bs -= dt; if (st.bs <= 0) { st.bs = A.rnd(0.35, 0.7); launch(I, h, false); }
        for (const s of st.splat) s.age += dt; st.splat = st.splat.filter((s) => s.age < 2.5);
        if (st.lx === null) { st.lx = h.x; st.ly = h.y; }
        const d = Math.hypot(h.x - st.lx, h.y - st.ly); st.lx = h.x; st.ly = h.y;
        if (h.moving > 0.12 && d < 2) { st.dist += d; if (st.dist > 1.1) { st.dist = 0; const P = []; const n = 4 + ((Math.random() * 2) | 0); for (let i = 0; i < n; i++) { let a = (i / n) * TAU + Math.random(), r = 0; const seg = [[0, 0]]; for (let j = 0; j < 3; j++) { a += A.rnd(-0.5, 0.5); r += A.rnd(0.25, 0.45); seg.push([Math.cos(a) * r, Math.sin(a) * r]); } P.push(seg); } st.cracks.push({ x: h.x, y: h.y, P, age: 0 }); } }
        for (const c of st.cracks) c.age += dt; st.cracks = st.cracks.filter((c) => c.age < 3.5);
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, er = st.erupt;
        // fresh cracks from your footsteps, cooling yellow → red → dark
        for (const c of st.cracks) {
          const k = c.age / 3.5, col = k < 0.3 ? A.mix([255, 230, 120], [255, 90, 30], k / 0.3) : A.mix([255, 90, 30], [70, 30, 20], (k - 0.3) / 0.7);
          ctx.save(); K.ground(ctx, c.x, c.y, h.z); ctx.strokeStyle = A.rgb(col, 1 - k * k); ctx.lineWidth = 0.1; ctx.lineCap = 'round'; ctx.beginPath();
          for (const seg of c.P) { ctx.moveTo(seg[0][0], seg[0][1]); for (let j = 1; j < seg.length; j++) ctx.lineTo(seg[j][0], seg[j][1]); }
          ctx.stroke(); ctx.restore();
        }
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, GR + 0.5);
        g.addColorStop(0, 'rgba(46,30,26,0.95)'); g.addColorStop(0.82, 'rgba(40,26,22,0.9)'); g.addColorStop(1, 'rgba(40,26,22,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, GR + 0.5, 0, TAU); ctx.fill();
        // plate bevels, then the molten seams
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.translate(0, -0.05); ctx.strokeStyle = 'rgba(110,80,66,0.6)'; ctx.lineWidth = 0.2; ctx.stroke(SEAM); ctx.translate(0, 0.05);
        ctx.strokeStyle = A.rgb(A.mix([200, 50, 10], [255, 120, 30], er), 1); ctx.lineWidth = 0.15 + er * 0.06; ctx.stroke(SEAM);
        ctx.strokeStyle = A.rgb('#ffd04a', 0.55 + 0.25 * Math.sin(t * 3) + er * 0.3); ctx.lineWidth = 0.05; ctx.stroke(SEAM);
        K.add(ctx); K.glow(ctx, '#ff6a1a', 0, 0, GR + 1, 0.25 + 0.35 * er); K.norm(ctx);
        ctx.restore();
        for (const s of st.splat) { const k = s.age / 2.5; ctx.save(); K.ground(ctx, s.x, s.y, h.z); ctx.fillStyle = A.rgb(A.mix([255, 200, 80], [90, 30, 20], k), 1 - k); ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, r = s.r * (0.7 + 0.5 * A.hash(i * 3 + s.x * 10)); i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.restore(); }
      },
      back(ctx, I, h) {
        // smoke curling off the seams behind you
        const t = I.t;
        for (let i = 0; i < 5; i++) { const u = (t * 0.25 + i / 5) % 1, a = A.hash(i * 7) * Math.PI + Math.PI, r = 1.5 + A.hash(i * 3) * 1.8, x = h.x + Math.cos(a) * r + Math.sin(u * 5 + i) * 0.3, y = BY(h.y + Math.sin(a) * r, h.z + u * 3.5); ctx.fillStyle = A.rgb('#4a4040', 0.32 * Math.sin(u * Math.PI)); ctx.beginPath(); ctx.arc(x, y, 0.3 + u * 0.7, 0, TAU); ctx.fill(); }
      },
    };
  }

  // =====================================================================
  // STORMCALLER — a little weather station floats over your head: a copper rod with coils
  // and spinning wind cups. Three small storm clouds circle you, each raining on its own
  // patch of ground, and every so often one of them strikes the rod, which crackles and
  // glows. Now and then the rod overcharges and lightning chains through every cloud.
  // =====================================================================
  {
    const PER = 8, RZ = 4.6, CZ = 6.8, CRAD = 2.9;
    const PUFF = [[0, 0, 0.62], [-0.55, 0.12, 0.46], [0.58, 0.1, 0.48], [-0.25, -0.3, 0.42], [0.3, -0.28, 0.45], [-0.95, 0.2, 0.32], [0.98, 0.22, 0.32]].map((q) => q.map((v) => v * 1.5));
    const cloudAt = (I, h, i) => { const a = I.t * 0.45 + (i / 3) * TAU; return { a, x: h.x + Math.cos(a) * CRAD, y: h.y + Math.sin(a) * CRAD * 0.85, z: h.z + CZ + Math.sin(I.t * 1.3 + i * 2) * 0.2 }; };
    function cloud(ctx, x, y, flash) {
      ctx.fillStyle = A.rgb(A.mix([52, 62, 90], [200, 215, 255], flash), 1); ctx.beginPath(); for (const [dx, dy, r] of PUFF) { ctx.moveTo(x + dx + r, y + dy + 0.08); ctx.arc(x + dx, y + dy + 0.08, r, 0, TAU); } ctx.fill();
      ctx.fillStyle = A.rgb(A.mix([96, 110, 150], [235, 240, 255], flash), 1); ctx.beginPath(); for (const [dx, dy, r] of PUFF) { ctx.moveTo(x + dx + r * 0.8, y + dy - 0.05); ctx.arc(x + dx, y + dy - 0.05, r * 0.8, 0, TAU); } ctx.fill();
      ctx.fillStyle = A.rgb(A.mix([150, 165, 200], [255, 255, 255], flash), 1); ctx.beginPath(); for (const [dx, dy, r] of PUFF) { if (dy > 0) continue; ctx.moveTo(x + dx + r * 0.45, y + dy - 0.2); ctx.arc(x + dx - 0.05, y + dy - 0.2, r * 0.45, 0, TAU); } ctx.fill();
    }
    function rain(ctx, I, h, c, i) {
      const t = I.t, top = BY(c.y, c.z - 0.3), gy = BY(c.y, h.z);
      ctx.strokeStyle = 'rgba(80,120,210,0.75)'; ctx.lineWidth = 0.045; ctx.beginPath();
      for (let j = 0; j < 16; j++) { const u = (t * 1.8 + A.hash(j * 7 + i * 31)) % 1, x = c.x + (A.hash(j * 3 + i * 17) - 0.5) * 2.4, y = top + (gy - top) * u; ctx.moveTo(x, y); ctx.lineTo(x - 0.05, y + 0.5); }
      ctx.stroke();
    }
    function bolt(ctx, x0, y0, x1, y1, seed, w) {
      const n = 7, P = [[x0, y0]];
      for (let k = 1; k < n; k++) { const u = k / n; P.push([x0 + (x1 - x0) * u + (A.hash(seed + k * 3) - 0.5) * 0.7, y0 + (y1 - y0) * u + (A.hash(seed + k * 5) - 0.5) * 0.2]); }
      P.push([x1, y1]);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(140,180,255,0.6)'; ctx.lineWidth = w * 3; ctx.beginPath(); P.forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = w; ctx.stroke();
    }
    function rod(ctx, I, h) {
      const st = I.st, t = I.t, x = h.x, y0 = BY(h.y, h.z + RZ), y1 = BY(h.y, h.z + RZ + 2.8), ch = st.charge;
      K.add(ctx); K.glow(ctx, '#8fb8ff', x, y1, 1.2 + ch * 1.4, 0.35 + 0.55 * ch); K.norm(ctx);
      ctx.fillStyle = '#6a3a1a'; ctx.fillRect(x - 0.1, y1, 0.2, y0 - y1);
      ctx.fillStyle = '#e09a5a'; ctx.fillRect(x - 0.1, y1, 0.07, y0 - y1);
      // coils
      for (let i = 0; i < 4; i++) { const yy = y0 - 0.3 - i * 0.26; ctx.strokeStyle = ch > 0.2 ? A.rgb(A.mix([216, 138, 74], [200, 230, 255], ch), 1) : '#c87a3a'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.ellipse(x, yy, 0.3, 0.1, 0, 0, TAU); ctx.stroke(); }
      // wind cups on a hub, spinning
      const hy = BY(h.y, h.z + RZ + 2.0), sp = t * (4 + ch * 10);
      for (let k = 0; k < 3; k++) {
        const a = sp + (k * TAU) / 3, cx = x + Math.cos(a) * 0.8, cy = hy + Math.sin(a) * 0.8 * 0.35;
        ctx.strokeStyle = '#6a6a78'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(x, hy); ctx.lineTo(cx, cy); ctx.stroke();
        ctx.fillStyle = Math.sin(a) > 0 ? '#e8e8f0' : '#8a8a9a'; ctx.beginPath(); ctx.ellipse(cx, cy, 0.19 * Math.abs(Math.cos(a + 1.2)) + 0.07, 0.15, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#5a5a68'; ctx.lineWidth = 0.03; ctx.stroke();
      }
      ctx.fillStyle = '#e8eef8'; ctx.beginPath(); ctx.arc(x, y1, 0.19, 0, TAU); ctx.fill(); ctx.strokeStyle = '#6a3a1a'; ctx.lineWidth = 0.035; ctx.stroke();
      // crawling sparks down the rod
      if (ch > 0.05) { ctx.strokeStyle = A.rgb('#dfe8ff', ch); ctx.lineWidth = 0.03; ctx.beginPath(); for (let k = 0; k < 2; k++) { let yy = y1; ctx.moveTo(x, yy); while (yy < y0) { yy += 0.2; ctx.lineTo(x + (A.hash(Math.floor(t * 20) * 7 + yy * 13 + k) - 0.5) * 0.35, yy); } } ctx.stroke(); }
    }
    function clouds(ctx, I, h, front) {
      const st = I.st;
      for (let i = 0; i < 3; i++) {
        const c = cloudAt(I, h, i); if ((Math.sin(c.a) > 0) !== front) continue;
        rain(ctx, I, h, c, i);
        cloud(ctx, c.x, BY(c.y, c.z), st.cf[i]);
      }
    }
    function strikes(ctx, I, h) {
      const st = I.st, tip = [h.x, BY(h.y, h.z + RZ + 2.8)];
      K.add(ctx);
      for (const s of st.zap) { const c = cloudAt(I, h, s.i); bolt(ctx, c.x, BY(c.y, c.z - 0.3), tip[0], tip[1], s.seed, 0.06 * (1 - s.age / 0.3)); }
      if (st.chain > 0) {
        const P = [0, 1, 2].map((i) => { const c = cloudAt(I, h, i); return [c.x, BY(c.y, c.z - 0.2)]; });
        for (let i = 0; i < 3; i++) bolt(ctx, P[i][0], P[i][1], P[(i + 1) % 3][0], P[(i + 1) % 3][1], Math.floor(I.t * 14) + i * 9, 0.07 * st.chain);
        for (let i = 0; i < 3; i++) { const c = cloudAt(I, h, i); bolt(ctx, P[i][0], P[i][1], c.x, BY(c.y, h.z), Math.floor(I.t * 12) + i * 21, 0.06 * st.chain); }
      }
      K.norm(ctx);
    }
    SIG.stormcaller = {
      plateZ: 9.6,
      view: { k: 0.48, y: -3.4 },
      init(I, st) { st.ct = 0; st.zt = 0.6; st.zap = []; st.cf = [0, 0, 0]; st.charge = 0; st.chain = 0; },
      tint() { return { c: [150, 175, 220], k: 0.22, e: 0.08 }; },
      light(I) { return { r: 9, c: '#8fb8ff', f: 0.45 + 0.4 * Math.max(I.st.charge, I.st.chain) }; },
      update(I, dt) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.chain = st.ct > PER - 1 ? Math.sin(((st.ct - (PER - 1)) / 1) * Math.PI) : 0;
        st.zt -= dt; if (st.zt <= 0) { st.zt = A.rnd(0.9, 1.6); const i = (Math.random() * 3) | 0; st.zap.push({ i, age: 0, seed: (Math.random() * 999) | 0 }); st.cf[i] = 1; st.charge = 1; }
        for (const z of st.zap) z.age += dt; st.zap = st.zap.filter((z) => z.age < 0.3);
        for (let i = 0; i < 3; i++) st.cf[i] = Math.max(st.chain * 0.8, st.cf[i] - dt * 4);
        st.charge = Math.max(st.chain, st.charge - dt * 1.4);
      },
      ground(ctx, I, h) {
        const t = I.t;
        for (let i = 0; i < 3; i++) {
          const c = cloudAt(I, h, i);
          ctx.save(); K.ground(ctx, c.x, c.y, h.z);
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.7); g.addColorStop(0, 'rgba(50,70,130,0.5)'); g.addColorStop(1, 'rgba(50,70,130,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1.7, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(200,220,255,0.7)'; ctx.lineWidth = 0.035;
          for (let j = 0; j < 4; j++) { const u = (t * 1.4 + j / 4 + i * 0.3) % 1, x = (A.hash(j * 5 + i * 9 + Math.floor(t * 1.4 + j / 4 + i * 0.3) * 3) - 0.5) * 1.5, y = (A.hash(j * 7 + i * 3 + Math.floor(t * 1.4 + j / 4 + i * 0.3)) - 0.5) * 1.2; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(x, y, 0.05 + u * 0.3, 0, TAU); ctx.stroke(); }
          ctx.globalAlpha = 1; ctx.restore();
        }
      },
      back(ctx, I, h) { clouds(ctx, I, h, false); },
      front(ctx, I, h) { clouds(ctx, I, h, true); rod(ctx, I, h); strikes(ctx, I, h); },
    };
  }

  // =====================================================================
  // SERAPH — six small wings instead of two: a pair at your head, a pair at your shoulders
  // and a pair at your hips, beating one after another in a ripple. Above you burns a ring
  // of little flames instead of a halo. Every so often all six spread and sweep down
  // together with a gust of feathers.
  // =====================================================================
  {
    const PER = 8;
    const PAIRS = [
      { z: 3.95, f: -0.3, r: 0.28, a: -1.0, L: 2.3, n: 6, ph: 0 },
      { z: 2.85, f: -0.35, r: 0.42, a: -0.18, L: 3.1, n: 7, ph: 0.8 },
      { z: 1.45, f: -0.3, r: 0.38, a: 0.62, L: 2.0, n: 6, ph: 1.6 },
    ];
    // each wing lies in its own plane on your back (K.wingPlane), so the six turn with you
    function wing(ctx, x, y, s, ang, L, n, open) {
      // ang is the arm direction for the right-hand wing; s = ±1 mirrors it
      const dir = (a) => [Math.cos(a) * s, Math.sin(a)];
      // flight feathers fanning down from the arm
      for (let k = n - 1; k >= 0; k--) {
        const a = ang + k * (0.2 + 0.08 * (1 - open)), len = L * (1 - k * 0.09) * (0.75 + 0.25 * open), [dx, dy] = dir(a), tx = x + dx * len, ty = y + dy * len, w = 0.3 + 0.1 * (1 - k / n);
        const nx = -dy, ny = dx;
        ctx.fillStyle = k % 2 ? '#ffe7b0' : '#fff6dc'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + dx * len * 0.55 + nx * w, y + dy * len * 0.55 + ny * w, tx, ty); ctx.quadraticCurveTo(x + dx * len * 0.55 - nx * w * 0.6, y + dy * len * 0.55 - ny * w * 0.6, x, y); ctx.fill();
        ctx.strokeStyle = '#c8861a'; ctx.lineWidth = 0.045; ctx.stroke();
        ctx.strokeStyle = 'rgba(200,134,26,0.7)'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * len * 0.85, y + dy * len * 0.85); ctx.stroke();
      }
      // coverts over the arm
      const [ax, ay] = dir(ang + 0.1);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + ax * L * 0.3 - ay * 0.25 * s, y + ay * L * 0.3 + ax * 0.25 * s, x + ax * L * 0.55, y + ay * L * 0.55); ctx.quadraticCurveTo(x + ax * L * 0.3 + ay * 0.2 * s, y + ay * L * 0.3 - ax * 0.2 * s, x, y); ctx.fill();
      ctx.strokeStyle = '#c8861a'; ctx.lineWidth = 0.04; ctx.stroke();
    }
    function wings(ctx, I, h, front) {
      const st = I.st, t = I.t, sp = st.spread;
      for (let pi = 0; pi < PAIRS.length; pi++) {
        const p = PAIRS[pi], beat = Math.sin(t * 5.5 - p.ph * 2.2) * 0.28 * (1 - sp), ang = p.a + beat - sp * 0.35 + st.sweep * 0.9;
        for (const s of [-1, 1]) {
          const W = K.wingPlane(h, s, h.z + p.z, { sweep: 0.42 - 0.3 * sp, v: 1.3, back: -p.f, spread: p.r });
          if (W.front !== front) continue;
          // in the wing's plane, drawn the way it always was: x out from the spine, y down
          ctx.save(); ctx.transform(...W.m); ctx.scale(1, -1);
          K.add(ctx); K.glow(ctx, '#fff2c8', p.L * 0.45, Math.sin(ang) * p.L * 0.4, p.L * 0.9, 0.3 + 0.3 * sp); K.norm(ctx);
          wing(ctx, 0, 0, 1, ang, p.L * (1 + 0.2 * sp), p.n, 0.6 + 0.4 * sp + Math.max(0, -beat));
          ctx.restore();
        }
      }
    }
    function crown(ctx, I, h) {
      const t = I.t, st = I.st, cy = h.z + 5.0, R = 0.78;
      for (const front of [false, true]) {
        for (let i = 0; i < 8; i++) {
          const a = t * 0.8 + (i / 8) * TAU; if ((Math.sin(a) > 0) !== front) continue;
          const x = h.x + Math.cos(a) * R, y = BY(h.y + Math.sin(a) * R, cy), f = 1 + Math.sin(t * 10 + i * 2) * 0.15 + st.spread * 0.5, s = 0.85 + 0.15 * Math.sin(a);
          K.add(ctx); K.glow(ctx, '#ffd27a', x, y - 0.15, 0.7 * s, 0.7); K.norm(ctx);
          ctx.fillStyle = '#ffb03a'; ctx.beginPath(); ctx.moveTo(x, y - 0.45 * f * s); ctx.quadraticCurveTo(x + 0.15 * s, y - 0.08, x, y); ctx.quadraticCurveTo(x - 0.15 * s, y - 0.08, x, y - 0.45 * f * s); ctx.fill();
          ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.ellipse(x, y - 0.1 * s, 0.05 * s, 0.12 * s, 0, 0, TAU); ctx.fill();
        }
        if (!front) { ctx.strokeStyle = 'rgba(255,220,140,0.7)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.ellipse(h.x, BY(h.y, cy), R, R * S, 0, 0, TAU); ctx.stroke(); }
      }
    }
    function featherUpd(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt; p.vy *= 1 - dt; p.vz += (-0.5 - p.vz) * dt * 1.5; p.rot = Math.sin(p.age * 3 + p.sw) * 0.8; }
    function featherDraw(ctx, p, bx, by, a) { ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.fillStyle = A.rgb('#fffaf0', a); ctx.strokeStyle = A.rgb('#e0a83a', a); ctx.lineWidth = 0.025; ctx.beginPath(); ctx.ellipse(0, 0, 0.07, 0.24, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -0.22); ctx.lineTo(0, 0.3); ctx.stroke(); ctx.restore(); }
    SIG.seraph = {
      plateZ: 7.4,
      view: { k: 0.44, y: -2.8 },
      init(I, st) { st.ct = 0; st.spread = 0; st.sweep = 0; st.fs = 0; },
      tint() { return { c: [255, 236, 190], k: 0.25, e: 0.2 }; },
      light(I) { return { r: 9, c: '#ffd27a', f: 0.55 + 0.25 * I.st.spread }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        const c = st.ct, was = st.sweep;
        st.spread = c < 0.6 ? K.ease(c / 0.6) : c < 1.4 ? 1 : c < 2 ? 1 - K.ease((c - 1.4) / 0.6) : 0;
        st.sweep = c > 1.0 && c < 1.6 ? Math.sin(((c - 1.0) / 0.6) * Math.PI) : 0;
        if (was < 0.5 && st.sweep >= 0.5) { for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; I.add({ x: h.x, y: h.y, z: h.z + 2.5, vx: Math.cos(a) * 3, vy: Math.sin(a) * 2.5, vz: A.rnd(0, 1.5), life: 2.6, upd: featherUpd, draw: featherDraw }); } }
        st.fs += dt * 0.8; while (st.fs > 1) { st.fs -= 1; I.add({ x: h.x + A.rnd(-1.5, 1.5), y: h.y + A.rnd(-0.6, 0.4), z: h.z + A.rnd(2, 4), vx: A.rnd(-0.3, 0.3), life: 3.2, upd: featherUpd, draw: featherDraw }); }
      },
      ground(ctx, I, h) {
        const st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 3.2); g.addColorStop(0, 'rgba(255,236,180,0.45)'); g.addColorStop(1, 'rgba(255,220,150,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, TAU); ctx.fill();
        if (st.sweep > 0) { ctx.strokeStyle = A.rgb('#ffe8a8', st.sweep * 0.8); ctx.lineWidth = 0.12; ctx.beginPath(); ctx.arc(0, 0, 1.5 + (st.ct - 1) * 4, 0, TAU); ctx.stroke(); }
        ctx.restore();
      },
      back(ctx, I, h) { wings(ctx, I, h, false); crown(ctx, I, h); },
      front(ctx, I, h) { wings(ctx, I, h, true); },
    };
  }

  // =====================================================================
  // NOCTURNE — a ribbon of music staff loops round you, five lines wide, with notes riding
  // along it. On the ground a ring of piano keys plays the tune: each note lights its key as
  // it passes. Every so often the piece swells into a chord and the notes lift off the staff.
  // =====================================================================
  {
    const PER = 8, SR = 2.6, NK = 28, KR0 = 2.9, KR1 = 3.9;
    const NOTE = [];
    for (let i = 0; i < 7; i++) NOTE.push({ u: i / 7, line: (i * 3) % 9, kind: i % 3 });
    const staffZ = (a, t) => 2.6 + Math.sin(a * 2 + t * 0.6) * 0.55;
    const isBlack = (k) => [1, 3, 6, 8, 10].indexOf(k % 12) >= 0;
    function staff(ctx, I, h, front) {
      const t = I.t, rot = t * 0.35;
      ctx.strokeStyle = 'rgba(70,84,210,0.9)'; ctx.lineWidth = 0.045;
      for (let l = 0; l < 5; l++) {
        ctx.beginPath(); let on = false;
        for (let j = 0; j <= 72; j++) {
          const a = rot + (j / 72) * TAU, f = Math.sin(a) > 0;
          const x = h.x + Math.cos(a) * SR, y = BY(h.y + Math.sin(a) * SR * 0.85, h.z + staffZ(a, t) + l * 0.17);
          if (f === front) { on ? ctx.lineTo(x, y) : ctx.moveTo(x, y); on = true; } else on = false;
        }
        ctx.stroke();
      }
      // treble clef riding at the start of the loop
      const a0 = rot; if ((Math.sin(a0) > 0) === front) {
        const x = h.x + Math.cos(a0) * SR, y = BY(h.y + Math.sin(a0) * SR * 0.85, h.z + staffZ(a0, t) + 0.34);
        ctx.strokeStyle = '#2a2a7a'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.moveTo(x + 0.05, y + 0.55); ctx.quadraticCurveTo(x - 0.15, y + 0.6, x - 0.1, y + 0.4); ctx.lineTo(x + 0.1, y - 0.6); ctx.quadraticCurveTo(x + 0.2, y - 0.85, x, y - 0.8); ctx.quadraticCurveTo(x - 0.2, y - 0.5, x + 0.12, y); ctx.quadraticCurveTo(x + 0.3, y + 0.25, x, y + 0.25); ctx.quadraticCurveTo(x - 0.25, y + 0.2, x - 0.15, y - 0.05); ctx.stroke();
      }
      // the notes
      for (const n of NOTE) {
        const a = rot + n.u * TAU + 0.5; if ((Math.sin(a) > 0) !== front) continue;
        const x = h.x + Math.cos(a) * SR, y = BY(h.y + Math.sin(a) * SR * 0.85, h.z + staffZ(a, t) + n.line * 0.085), lift = I.st.swell * 0.6;
        note(ctx, x, y - lift, n.kind, 1);
      }
    }
    function note(ctx, x, y, kind, a) {
      K.add(ctx); K.glow(ctx, '#6a7aff', x, y, 0.8, 0.7 * a); K.norm(ctx);
      ctx.save(); ctx.translate(x, y); ctx.scale(1.35, 1.35); ctx.translate(-x, -y);
      ctx.fillStyle = A.rgb('#2a2a8a', a); ctx.strokeStyle = A.rgb('#2a2a8a', a); ctx.lineWidth = 0.06;
      ctx.beginPath(); ctx.ellipse(x, y, 0.13, 0.09, -0.4, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 0.12, y - 0.02); ctx.lineTo(x + 0.12, y - 0.62);
      if (kind === 1) ctx.quadraticCurveTo(x + 0.35, y - 0.45, x + 0.3, y - 0.25);
      ctx.stroke();
      if (kind === 2) { ctx.beginPath(); ctx.ellipse(x + 0.42, y + 0.05, 0.13, 0.09, -0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + 0.54, y + 0.03); ctx.lineTo(x + 0.54, y - 0.57); ctx.stroke(); ctx.lineWidth = 0.09; ctx.beginPath(); ctx.moveTo(x + 0.12, y - 0.6); ctx.lineTo(x + 0.54, y - 0.55); ctx.stroke(); }
      ctx.fillStyle = A.rgb('#c8d0ff', a); ctx.beginPath(); ctx.ellipse(x - 0.03, y - 0.02, 0.05, 0.03, -0.4, 0, TAU); ctx.fill();
      ctx.restore();
    }
    function noteUpd(p, dt) { p.z += p.vz * dt; p.x += Math.sin(p.age * 3 + p.sw) * 0.3 * dt; }
    function noteDraw(ctx, p, bx, by, a) { note(ctx, bx, by, p.kind, a); }
    SIG.nocturne = {
      plateZ: 6.4,
      view: { k: 0.5, y: -2.6 },
      init(I, st) { st.ct = 0; st.keys = new Float32Array(NK); st.kt = 0; st.ki = 0; st.swell = 0; },
      tint() { return { c: [140, 150, 255], k: 0.22, e: 0.1 }; },
      light(I) { return { r: 8, c: '#6a7aff', f: 0.5 + 0.25 * I.st.swell }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        const was = st.swell; st.swell = K.pulse(st.ct, PER, 1.6);
        for (let i = 0; i < NK; i++) st.keys[i] = Math.max(0, st.keys[i] - dt * 2.5);
        st.kt -= dt;
        if (st.kt <= 0) { st.kt = 0.28; const mel = [0, 4, 7, 12, 9, 7, 4, 2, 5, 9, 12, 16, 14, 11, 7, 4]; st.keys[(mel[st.ki % mel.length] + 6) % NK] = 1; st.ki++; }
        if (was < 0.2 && st.swell >= 0.2) { for (const k of [0, 4, 7, 12, 16, 19]) st.keys[(k + 4) % NK] = 1.4; for (let i = 0; i < 8; i++) { const a = Math.random() * TAU; I.add({ x: h.x + Math.cos(a) * SR, y: h.y + Math.sin(a) * SR * 0.85, z: h.z + 2.8, vz: A.rnd(1.2, 2.2), kind: i % 3, life: 2.4, upd: noteUpd, draw: noteDraw }); } }
      },
      ground(ctx, I, h) {
        const st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.fillStyle = 'rgba(26,26,74,0.35)'; ctx.beginPath(); ctx.arc(0, 0, KR1 + 0.25, 0, TAU); ctx.arc(0, 0, KR0 - 0.25, 0, TAU, true); ctx.fill();
        const da = TAU / NK;
        for (let k = 0; k < NK; k++) {
          const a0 = k * da + 0.01, a1 = (k + 1) * da - 0.01, lit = Math.min(1, st.keys[k]);
          ctx.beginPath(); ctx.arc(0, 0, KR1, a0, a1); ctx.arc(0, 0, KR0, a1, a0, true); ctx.closePath();
          ctx.fillStyle = A.rgb(A.mix([226, 230, 255], [140, 160, 255], lit), 0.95); ctx.fill();
          ctx.strokeStyle = 'rgba(26,26,74,0.85)'; ctx.lineWidth = 0.035; ctx.stroke();
        }
        for (let k = 0; k < NK; k++) {
          if (!isBlack(k)) continue;
          const am = (k + 1) * da, w = da * 0.32, lit = Math.min(1, st.keys[k]);
          ctx.beginPath(); ctx.arc(0, 0, KR1, am - w, am + w); ctx.arc(0, 0, KR0 + 0.4, am + w, am - w, true); ctx.closePath();
          ctx.fillStyle = A.rgb(A.mix([26, 26, 74], [106, 122, 255], lit), 1); ctx.fill();
        }
        K.add(ctx);
        for (let k = 0; k < NK; k++) if (st.keys[k] > 0.05) { const a = (k + 0.5) * da; K.glow(ctx, '#8a9aff', Math.cos(a) * (KR0 + KR1) / 2, Math.sin(a) * (KR0 + KR1) / 2, 0.9, st.keys[k] * 0.8); }
        K.norm(ctx);
        ctx.restore();
      },
      back(ctx, I, h) { staff(ctx, I, h, false); },
      front(ctx, I, h) { staff(ctx, I, h, true); },
    };
  }

  // =====================================================================
  // COMET — a small comet is in orbit round you on a long, tilted ellipse, its path traced
  // faintly in the air and on the ground. It crawls far out and whips past you close in,
  // and its two tails always point away from you, the way a comet's point away from its
  // sun: a straight blue one and a curved pale one that grow longest as it swings by.
  // =====================================================================
  {
    const SA = 4.4, EC = 0.5, PERIOD = 7, INC = 0.3, Z0 = 2.9;
    const SB = SA * Math.sqrt(1 - EC * EC);
    function orbit(I, M) {
      let E = M; for (let k = 0; k < 6; k++) E -= (E - EC * Math.sin(E) - M) / (1 - EC * Math.cos(E));
      const ox = SA * (Math.cos(E) - EC), oy = SB * Math.sin(E), w = I.st.w;
      const dx = ox * Math.cos(w) - oy * Math.sin(w), dyp = ox * Math.sin(w) + oy * Math.cos(w);
      return { dx, dy: dyp * Math.cos(INC), dz: dyp * Math.sin(INC) + Z0, r: Math.hypot(ox, oy) };
    }
    function path(ctx, I, h, front) {
      ctx.strokeStyle = 'rgba(90,138,255,0.65)'; ctx.lineWidth = 0.05; ctx.setLineDash([0.18, 0.16]);
      ctx.beginPath(); let on = false;
      for (let j = 0; j <= 80; j++) { const o = orbit(I, (j / 80) * TAU), f = o.dy > 0; if (f === front) { const x = h.x + o.dx, y = BY(h.y + o.dy, h.z + o.dz); on ? ctx.lineTo(x, y) : ctx.moveTo(x, y); on = true; } else on = false; }
      ctx.stroke(); ctx.setLineDash([]);
    }
    function comet(ctx, I, h) {
      const st = I.st, o = st.o, near = st.near;
      const cx = h.x + o.dx, cy = BY(h.y + o.dy, h.z + o.dz);
      // away-from-you direction in the world, projected
      const ax = o.dx, ay = o.dy, az = o.dz - Z0 * 0.6, L = Math.hypot(ax, ay, az) || 1;
      const tl = 3.0 + near * 3.4;
      const ex = h.x + o.dx + (ax / L) * tl, ey = BY(h.y + o.dy + (ay / L) * tl, h.z + o.dz + (az / L) * tl);
      // dust tail lags behind along the orbit
      const o2 = orbit(I, st.M - 0.35), bx = h.x + o2.dx + (o2.dx / (o2.r || 1)) * tl * 0.8, by = BY(h.y + o2.dy + (o2.dy / (o2.r || 1)) * tl * 0.8, h.z + o2.dz);
      const tdx = ex - cx, tdy = ey - cy, tL = Math.hypot(tdx, tdy) || 1, nx = -tdy / tL, ny = tdx / tL;
      let g = ctx.createLinearGradient(cx, cy, bx, by); g.addColorStop(0, 'rgba(255,214,150,0.95)'); g.addColorStop(0.5, 'rgba(255,190,120,0.55)'); g.addColorStop(1, 'rgba(255,190,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx + nx * 0.32, cy + ny * 0.32); ctx.quadraticCurveTo((cx + bx) / 2 + nx * 1.4, (cy + by) / 2 + ny * 1.4, bx, by); ctx.quadraticCurveTo((cx + bx) / 2 - nx * 0.3, (cy + by) / 2 - ny * 0.3, cx - nx * 0.32, cy - ny * 0.32); ctx.closePath(); ctx.fill();
      g = ctx.createLinearGradient(cx, cy, ex, ey); g.addColorStop(0, 'rgba(70,130,255,0.95)'); g.addColorStop(0.6, 'rgba(90,150,255,0.45)'); g.addColorStop(1, 'rgba(90,138,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx + nx * 0.2, cy + ny * 0.2); ctx.lineTo(ex + nx * 0.6, ey + ny * 0.6); ctx.lineTo(ex - nx * 0.6, ey - ny * 0.6); ctx.lineTo(cx - nx * 0.2, cy - ny * 0.2); ctx.closePath(); ctx.fill();
      K.add(ctx);
      ctx.strokeStyle = 'rgba(200,230,255,0.7)'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + tdx * 0.9, cy + tdy * 0.9); ctx.stroke();
      K.glow(ctx, '#a8d8ff', cx, cy, 1.8 + near * 0.9, 1); K.glow(ctx, '#ffffff', cx, cy, 0.7, 1);
      ctx.fillStyle = '#ffffff'; K.flare(ctx, cx, cy, 1.0 + near * 0.7, 0.12, I.t * 0.5); ctx.fill();
      K.norm(ctx);
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#5a8aff'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(cx, cy, 0.2, 0, TAU); ctx.fill(); ctx.stroke();
    }
    function dustDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(p.c, a); ctx.fillRect(bx - 0.04, by - 0.04, 0.08, 0.08); }
    SIG.comet = {
      plateZ: 6.8,
      view: { k: 0.46, y: -2.6 },
      init(I, st) { st.M = 2.4; st.w = 0.8; st.near = 0; st.o = { dx: 0, dy: 0, dz: Z0, r: 1 }; st.ds = 0; },
      tint() { return { c: [180, 215, 255], k: 0.22, e: 0.12 }; },
      light(I) { return { r: 8, c: '#a8d8ff', f: 0.45 + 0.3 * I.st.near }; },
      update(I, dt, h) {
        const st = I.st;
        st.M = (st.M + (dt * TAU) / PERIOD) % TAU; st.w += dt * 0.12;
        st.o = orbit(I, st.M);
        st.near = cl((SA * (1 + EC) - st.o.r) / (SA * 2 * EC)) ** 2;
        st.ds += dt * (6 + st.near * 20);
        while (st.ds > 1) { st.ds -= 1; I.add({ x: h.x + st.o.dx + A.rnd(-0.1, 0.1), y: h.y + st.o.dy, z: h.z + st.o.dz + A.rnd(-0.1, 0.1), vx: A.rnd(-0.2, 0.2), vz: -0.15, c: Math.random() < 0.5 ? '#a8d8ff' : '#fff6d8', life: 1.6, add: 1, draw: dustDraw }); }
      },
      ground(ctx, I, h) {
        const st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.6); g.addColorStop(0, 'rgba(120,170,255,0.4)'); g.addColorStop(1, 'rgba(120,170,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, TAU); ctx.fill();
        ctx.restore();
        // the orbit's shadow on the ground
        ctx.strokeStyle = 'rgba(90,138,255,0.45)'; ctx.lineWidth = 0.05; ctx.beginPath();
        for (let j = 0; j <= 64; j++) { const o = orbit(I, (j / 64) * TAU), x = h.x + o.dx, y = BY(h.y + o.dy, h.z); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
        const o = st.o; ctx.save(); K.ground(ctx, h.x + o.dx, h.y + o.dy, h.z); ctx.fillStyle = 'rgba(40,60,120,0.35)'; ctx.beginPath(); ctx.arc(0, 0, 0.35, 0, TAU); ctx.fill(); ctx.restore();
      },
      back(ctx, I, h) { path(ctx, I, h, false); if (I.st.o.dy <= 0) comet(ctx, I, h); },
      front(ctx, I, h) { path(ctx, I, h, true); if (I.st.o.dy > 0) comet(ctx, I, h); },
    };
  }
})();
