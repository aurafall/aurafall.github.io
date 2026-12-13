'use strict';
/* Aurafall — hand-built signatures for Shatterpoint, Supernova and Fragmented. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const lerp = A.lerp;

  // =====================================================================
  // SHATTERPOINT — reality is a pane of glass, and you are the impact.
  // Every shard shows the world a little out of place.
  // =====================================================================
  {
    const PY = -0.4, PZ = 3.0, NA = 12, RR = [0.5, 1.45, 2.6, 4.0, 5.7];
    const ANG = [], JIT = [];
    for (let j = 0; j < NA; j++) ANG.push((j / NA) * TAU + (A.hash(j * 5.1) - 0.5) * 0.35);
    for (let i = 0; i < RR.length; i++) { JIT.push([]); for (let j = 0; j < NA; j++) JIT[i].push(1 + (A.hash(i * 31 + j * 7.7) - 0.5) * 0.26); }
    const CELLS = [];
    for (let i = 0; i < RR.length - 1; i++) for (let j = 0; j < NA; j++) {
      const a = A.hash(i * 13 + j * 3.3) * TAU, m = [0.1, 0.2, 0.27, 0.14][i];
      CELLS.push({ i, j, dx: Math.cos(a) * m, dy: Math.sin(a) * m, ph: A.hash(i * 7 + j) * TAU, tint: A.hash(i * 3 + j * 11), paste: i < 3, k: 0 });
    }
    const vtx = (c, i, j) => { const jj = j % NA, r = RR[i] * JIT[i][jj]; return [c[0] + Math.cos(ANG[jj]) * r, c[1] + Math.sin(ANG[jj]) * r * 0.92]; };
    const cellPts = (c, cell) => [vtx(c, cell.i, cell.j), vtx(c, cell.i, cell.j + 1), vtx(c, cell.i + 1, cell.j + 1), vtx(c, cell.i + 1, cell.j)];
    const GCR = [];
    {
      const rr = K.rng(909);
      for (let k = 0; k < 14; k++) {
        let a = (k / 14) * TAU + rr() * 0.3, r = 0.5;
        const pts = [[Math.cos(a) * r, Math.sin(a) * r]], L = 2.5 + rr() * 2.8;
        while (r < L) { r += 0.4 + rr() * 0.4; a += (rr() - 0.5) * 0.25; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
        GCR.push(pts);
      }
    }
    const SH = [];
    for (let k = 0; k < 9; k++) SH.push({ a: (k / 9) * TAU, r: 4.2 + A.hash(k * 2.2) * 1.6, z: 1 + A.hash(k * 4.4) * 5, s: 0.25 + A.hash(k * 6.6) * 0.3, sp: 0.15 + A.hash(k) * 0.2, ph: A.hash(k * 8.8) * TAU });
    function floater(ctx, I, h, sh, front) {
      const t = I.t, a = sh.a + t * sh.sp, x = Math.cos(a) * sh.r, y = Math.sin(a) * sh.r * 0.8;
      if ((y > 0) !== front) return;
      const z = sh.z + Math.sin(t * 0.9 + sh.ph) * 0.4, px = h.x + x, py = BY(h.y + y, h.z + z);
      const face = Math.sin(t * 1.3 + sh.ph);
      ctx.save(); ctx.translate(px, py); ctx.rotate(t * 0.4 + sh.ph); ctx.scale(Math.max(0.15, Math.abs(face)), 1);
      ctx.beginPath(); ctx.moveTo(0, -sh.s * 1.4); ctx.lineTo(sh.s * 0.8, sh.s * 0.3); ctx.lineTo(-sh.s * 0.5, sh.s * 0.9); ctx.closePath();
      const g = ctx.createLinearGradient(-sh.s, -sh.s, sh.s, sh.s);
      g.addColorStop(0, 'rgba(232,248,255,0.85)'); g.addColorStop(0.5, 'rgba(90,255,255,0.45)'); g.addColorStop(1, 'rgba(255,90,240,0.55)');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 0.035; ctx.stroke();
      ctx.restore();
      if (face > 0.93) { K.add(ctx); ctx.fillStyle = '#ffffff'; K.flare(ctx, px, py, 0.55, 0.1, 0); ctx.fill(); K.norm(ctx); }
    }
    function bitUpd(p, dt, I, h) { p.vz -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z < h.z) { p.z = h.z; p.vz *= -0.3; p.vx *= 0.5; p.vy *= 0.5; } }
    function bitDraw(ctx, p, bx, by, a) {
      ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot);
      ctx.fillStyle = A.rgb(p.c, a * 0.8); ctx.beginPath(); ctx.moveTo(0, -p.sz); ctx.lineTo(p.sz * 0.7, p.sz * 0.5); ctx.lineTo(-p.sz * 0.6, p.sz * 0.4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = A.rgb('#ffffff', a); ctx.lineWidth = 0.02; ctx.stroke();
      ctx.restore();
    }
    // every so often the whole pane goes: shards carrying their piece of the world tumble out,
    // lie glittering on the ground round you, then fly back into place
    const BURST = 10, LIE = 2.5, BACK = 3.5;
    function burstStart(I, h) {
      const st = I.st, c = st.c;
      st.bk = 0; st.sh = [];
      for (const cell of CELLS) {
        const P = cellPts(c, cell), mx = (P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, my = (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4;
        const wy = h.y + PY, wz = (wy * S - my) / C, dx = mx - c[0], dy = my - c[1], dl = Math.hypot(dx, dy) || 1, sp = A.rnd(4, 8.5);
        st.sh.push({ rel: P.map((p) => [p[0] - mx, p[1] - my]), ox: mx, oy: my, wx: mx, wy, wz, vx: (dx / dl) * sp + A.rnd(-1.5, 1.5), vy: A.rnd(-3, 8), vz: (-dy / dl) * sp * 0.6 + A.rnd(2, 5), rot: 0, vr: A.rnd(-7, 7), land: 0, lx: 0, ly: 0, lr: 0, k: cell });
      }
      I.glitchAmt = Math.max(I.glitchAmt, 0.6);
    }
    function burstUpd(I, dt, h) {
      const st = I.st;
      for (const s of st.sh) {
        if (s.land) continue;
        s.vz -= 16 * dt; s.wx += s.vx * dt; s.wy += s.vy * dt; s.wz += s.vz * dt; s.rot += s.vr * dt;
        if (s.wz <= h.z) {
          s.wz = h.z; s.land = 1; s.lx = s.wx; s.ly = BY(s.wy, h.z); s.lr = s.rot;
          for (let q = 0; q < 3; q++) I.add({ x: s.wx, y: s.wy, z: h.z + 0.1, vx: A.rnd(-1.5, 1.5), vy: A.rnd(-1, 1), vz: A.rnd(1.5, 3.5), life: A.rnd(0.6, 1.1), sz: A.rnd(0.06, 0.13), rot: Math.random() * TAU, vr: A.rnd(-8, 8), c: Math.random() < 0.5 ? '#bff8ff' : '#ffb8f8', upd: bitUpd, draw: bitDraw });
        }
      }
    }
    function burstDraw(ctx, I, h) {
      const st = I.st, t = I.t, c = st.c, bk = st.bk;
      const sn = K.snap(ctx, c[0] - 4.6, c[1] - 4.3, c[0] + 4.6, c[1] + 4.3);
      // behind the pane: what is behind the world
      const va = cl(bk / 0.15) * cl((BACK - bk) / 0.5);
      if (va > 0) {
        ctx.save();
        ctx.beginPath(); for (let j = 0; j <= NA; j++) { const a = vtx(c, RR.length - 1, j); j ? ctx.lineTo(a[0], a[1]) : ctx.moveTo(a[0], a[1]); } ctx.closePath();
        ctx.fillStyle = A.rgb('#05010c', 0.86 * va); ctx.fill(); ctx.clip();
        K.add(ctx);
        K.glow(ctx, '#ff5af0', c[0] - 1.5, c[1] + 0.5, 4, 0.25 * va); K.glow(ctx, '#5affff', c[0] + 1.8, c[1] - 0.8, 4, 0.22 * va);
        for (let k = 0; k < 40; k++) { const x = c[0] + (A.hash(k * 3.1) - 0.5) * 11, y = c[1] + (A.hash(k * 7.3) - 0.5) * 10; ctx.fillStyle = A.rgb('#ffffff', va * (0.4 + 0.6 * Math.sin(t * 3 + k))); ctx.fillRect(x - 0.04, y - 0.04, 0.08, 0.08); }
        K.norm(ctx);
        ctx.restore();
        ctx.strokeStyle = A.rgb('#ffffff', 0.6 * va); ctx.lineWidth = 0.05;
        ctx.beginPath(); for (let j = 0; j <= NA; j++) { const a = vtx(c, RR.length - 1, j); j ? ctx.lineTo(a[0], a[1]) : ctx.moveTo(a[0], a[1]); } ctx.closePath(); ctx.stroke();
        // you stand in front of the pane, so put you back over the void
        if (sn && h.faces && h.faces.length) {
          ctx.save(); ctx.beginPath();
          for (const f of h.faces) { const q = f.pts; ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); }
          ctx.clip('nonzero'); K.paste(ctx, sn, 0, 0); ctx.restore();
        }
      }
      // the shards, in flight, on the ground, or flying home
      const back = bk > LIE ? K.ease(cl((bk - LIE) / (BACK - LIE))) : 0;
      for (const s of st.sh) {
        const P0 = cellPts(c, s.k), hx = (P0[0][0] + P0[1][0] + P0[2][0] + P0[3][0]) / 4, hy = (P0[0][1] + P0[1][1] + P0[2][1] + P0[3][1]) / 4;
        let x = s.wx, y = BY(s.wy, s.wz), r = s.rot, fl = s.land ? 0.42 : 1;
        if (back > 0) { const sx = s.land ? s.lx : x, sy = s.land ? s.ly : y, sr = s.land ? s.lr : r; x = lerp(sx, hx, back); y = lerp(sy, hy, back); r = lerp(sr, 0, back); fl = lerp(fl, 1, back); }
        const cs = Math.cos(r), sn2 = Math.sin(r);
        const P = s.rel.map((p) => [x + (p[0] * cs - p[1] * sn2), y + (p[0] * sn2 + p[1] * cs) * fl]);
        ctx.save(); K.poly(ctx, P); ctx.clip();
        if (sn) K.paste(ctx, sn, x - s.ox, y - s.oy);
        const g = ctx.createLinearGradient(x - 1, y - 1, x + 1, y + 1);
        g.addColorStop(0, 'rgba(232,248,255,0.35)'); g.addColorStop(0.5, 'rgba(90,255,255,0.08)'); g.addColorStop(1, 'rgba(255,90,240,0.25)');
        ctx.fillStyle = g; ctx.fillRect(x - 3, y - 3, 6, 6);
        ctx.restore();
        K.poly(ctx, P); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.045; ctx.stroke();
        const gl = Math.pow(Math.max(0, Math.sin(r * 2 + t * 3 + s.ox)), 8);
        if (gl > 0.05) { K.add(ctx); ctx.fillStyle = A.rgb('#ffffff', gl); K.flare(ctx, P[0][0], P[0][1], 0.6, 0.1, 0); ctx.fill(); K.norm(ctx); }
      }
      // the moment it goes
      if (bk < 0.4) { K.add(ctx); K.glow(ctx, '#ffffff', c[0], c[1], 3 + bk * 14, (1 - bk / 0.4) * 0.9); K.glow(ctx, '#5affff', c[0], c[1], 6 + bk * 20, (1 - bk / 0.4) * 0.4); K.norm(ctx); }
      // and the moment it closes
      if (bk > BACK - 0.25) { const k = (bk - (BACK - 0.25)) / 0.25; K.add(ctx); K.glow(ctx, '#ffffff', c[0], c[1], 2 + k * 4, (1 - k) * 0.7); K.norm(ctx); }
    }
    SIG.shatterpoint = {
      plateZ: 14,
      view: { k: 0.56, y: -3.6 },
      init(I, st) { st.next = 2.5; st.hole = -1; st.holeT = 0; st.fall = null; st.bt = 6; st.bk = -1; st.sh = []; },
      tint() { return { c: [232, 248, 255], k: 0.25, e: 0.2 }; },
      light() { return { r: 9, c: '#bff8ff', f: 0.75 }; },
      update(I, dt, h) {
        const st = I.st;
        st.c = [h.x, BY(h.y + PY, h.z + PZ)];
        st.bt -= dt;
        if (st.bt <= 0 && st.bk < 0 && st.hole < 0 && !st.fall) { st.bt = BURST; burstStart(I, h); }
        if (st.bk >= 0) { st.bk += dt; burstUpd(I, dt, h); st.next = Math.max(st.next, 1.5); if (st.bk > BACK) { st.bk = -1; st.sh = []; } return; }
        st.next -= dt;
        if (st.next <= 0 && st.hole < 0) {
          st.next = 3.5 + Math.random() * 2;
          const pool = CELLS.map((c, k) => k).filter((k) => CELLS[k].i === 1 || CELLS[k].i === 2);
          st.hole = pool[(Math.random() * pool.length) | 0]; st.holeT = 0;
          const P = cellPts(st.c, CELLS[st.hole]);
          st.fall = { P: P.map((p) => [p[0], p[1]]), cx: (P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, cy: (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4, vy: 0, r: 0, vr: A.rnd(-3, 3), y: 0, floor: BY(h.y + PY, h.z) };
          I.glitchAmt = Math.max(I.glitchAmt, 0.3);
        }
        if (st.hole >= 0) { st.holeT += dt; if (st.holeT > 2.2) st.hole = -1; }
        if (st.fall) {
          const f = st.fall;
          f.vy += 18 * dt; f.y += f.vy * dt; f.r += f.vr * dt;
          if (f.cy + f.y > f.floor) {
            for (let k = 0; k < 14; k++) I.add({ x: f.cx, y: h.y + PY + 0.2, z: h.z + 0.2, vx: A.rnd(-3, 3), vy: A.rnd(-1, 2), vz: A.rnd(2, 5), life: A.rnd(0.8, 1.6), sz: A.rnd(0.08, 0.18), rot: Math.random() * TAU, vr: A.rnd(-8, 8), c: A.pick(['#e8f8ff', '#5affff', '#ff5af0']), upd: bitUpd, draw: bitDraw });
            st.fall = null;
          }
        }
      },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        K.add(ctx); K.glow(ctx, '#5affff', 0, 0, 4.5, 0.18); K.glow(ctx, '#ff5af0', 0.8, 0.4, 3, 0.12); K.norm(ctx);
        ctx.lineJoin = 'miter';
        for (const cr of GCR) {
          ctx.beginPath(); cr.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
          ctx.strokeStyle = 'rgba(20,30,40,0.45)'; ctx.lineWidth = 0.09; ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.03; ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.025;
        for (const r of [1.3, 2.4, 3.6]) {
          ctx.beginPath();
          for (let k = 0; k < 14; k++) { if (A.hash(k * 3 + r * 10) < 0.35) continue; const a0 = (k / 14) * TAU, a1 = a0 + TAU / 14; ctx.moveTo(Math.cos(a0) * r, Math.sin(a0) * r); ctx.lineTo(Math.cos(a1) * r * 1.03, Math.sin(a1) * r * 1.03); }
          ctx.stroke();
        }
        // glass lying on the ground, catching the light
        for (let k = 0; k < 10; k++) {
          const a = A.hash(k * 9.3) * TAU, r = 1 + A.hash(k * 4.1) * 3.6, x = Math.cos(a) * r, y = Math.sin(a) * r, gl = Math.max(0, Math.sin(t * 1.6 + k * 2));
          ctx.fillStyle = A.rgb(k % 3 ? '#e8f8ff' : '#5affff', 0.5 + gl * 0.5);
          ctx.beginPath(); ctx.moveTo(x, y - 0.18); ctx.lineTo(x + 0.15, y + 0.1); ctx.lineTo(x - 0.12, y + 0.08); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      },
      back(ctx, I, h) { for (const sh of SH) floater(ctx, I, h, sh, false); },
      front(ctx, I, h) { for (const sh of SH) floater(ctx, I, h, sh, true); },
      post(ctx, I, h) {
        const st = I.st, t = I.t, c = st.c;
        if (!c) return;
        if (st.bk >= 0) { burstDraw(ctx, I, h); return; }
        const sn = K.snap(ctx, c[0] - 4.6, c[1] - 4.3, c[0] + 4.6, c[1] + 4.3);
        // every shard shows the world displaced
        for (let k = 0; k < CELLS.length; k++) {
          const cell = CELLS[k];
          if (k === st.hole) continue;
          const P = cellPts(c, cell), br = 0.75 + 0.25 * Math.sin(t * 0.8 + cell.ph);
          ctx.save(); K.poly(ctx, P); ctx.clip();
          if (sn && cell.paste) K.paste(ctx, sn, cell.dx * br, cell.dy * br);
          if (cell.tint < 0.42) { K.add(ctx); ctx.fillStyle = cell.tint < 0.21 ? 'rgba(90,255,255,0.2)' : 'rgba(255,90,240,0.2)'; ctx.fillRect(c[0] - 7, c[1] - 7, 14, 14); K.norm(ctx); }
          const sx = P[0][0], sy = P[0][1];
          const g = ctx.createLinearGradient(sx, sy, P[2][0], P[2][1]);
          g.addColorStop(0, 'rgba(255,255,255,0.14)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.06)');
          ctx.fillStyle = g; ctx.fillRect(c[0] - 7, c[1] - 7, 14, 14);
          ctx.restore();
        }
        // the hole a shard left: what is behind the world
        if (st.hole >= 0) {
          const P = cellPts(c, CELLS[st.hole]), back = cl((st.holeT - 1.6) / 0.6);
          ctx.save(); K.poly(ctx, P); ctx.clip();
          ctx.fillStyle = A.rgb('#05010c', 1 - back); ctx.fillRect(c[0] - 7, c[1] - 7, 14, 14);
          K.add(ctx);
          K.glow(ctx, '#ff5af0', P[0][0], P[0][1], 1.2, 0.5 * (1 - back));
          for (let k = 0; k < 10; k++) { ctx.fillStyle = A.rgb('#ffffff', (1 - back) * (0.5 + 0.5 * Math.sin(t * 4 + k))); ctx.fillRect(lerp(P[0][0], P[2][0], A.hash(k * 3.1)) - 0.03, lerp(P[0][1], P[2][1], A.hash(k * 5.3)) - 0.03, 0.06, 0.06); }
          K.norm(ctx);
          ctx.restore();
        }
        // the cracks
        ctx.lineJoin = 'miter'; ctx.lineCap = 'round';
        for (let pass = 0; pass < 2; pass++) {
          ctx.strokeStyle = pass ? 'rgba(255,255,255,0.95)' : 'rgba(10,20,30,0.5)';
          ctx.lineWidth = pass ? 0.05 : 0.11;
          ctx.beginPath();
          for (let j = 0; j < NA; j++) { const a = vtx(c, 0, j); ctx.moveTo(a[0], a[1]); for (let i = 1; i < RR.length; i++) { const b = vtx(c, i, j); ctx.lineTo(b[0], b[1]); } }
          for (let i = 0; i < RR.length - 1; i++) { for (let j = 0; j <= NA; j++) { const a = vtx(c, i, j); j ? ctx.lineTo(a[0], a[1]) : ctx.moveTo(a[0], a[1]); } }
          ctx.stroke();
        }
        // spider-web hairlines fading out from the outer ring
        ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 0.02;
        ctx.beginPath();
        for (let j = 0; j < NA; j++) { const a = vtx(c, RR.length - 1, j), an = ANG[j] + (A.hash(j * 2.7) - 0.5) * 0.3; ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + Math.cos(an) * 1.8, a[1] + Math.sin(an) * 1.6); }
        ctx.stroke();
        // the point of impact
        K.add(ctx);
        K.glow(ctx, '#ffffff', c[0], c[1], 0.9, 0.45);
        K.glow(ctx, '#5affff', c[0] - 0.12, c[1], 0.6, 0.35); K.glow(ctx, '#ff5af0', c[0] + 0.12, c[1], 0.6, 0.35);
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; K.flare(ctx, c[0], c[1], 1.1 + 0.15 * Math.sin(t * 5), 0.05, 0.3); ctx.fill();
        K.norm(ctx);
        // the falling shard
        const f = st.fall;
        if (f) {
          ctx.save(); ctx.translate(f.cx, f.cy + f.y); ctx.rotate(f.r);
          ctx.beginPath(); f.P.forEach((p, i) => (i ? ctx.lineTo(p[0] - f.cx, p[1] - f.cy) : ctx.moveTo(p[0] - f.cx, p[1] - f.cy))); ctx.closePath();
          const g = ctx.createLinearGradient(-1, -1, 1, 1);
          g.addColorStop(0, 'rgba(232,248,255,0.9)'); g.addColorStop(0.5, 'rgba(90,255,255,0.5)'); g.addColorStop(1, 'rgba(255,90,240,0.6)');
          ctx.fillStyle = g; ctx.fill();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.04; ctx.stroke();
          ctx.restore();
        }
      },
    };
  }

  // =====================================================================
  // SUPERNOVA — you are the star: a dark figure inside a burning sphere, the air shimmering
  // with its heat, plasma streaming behind you as you walk. It swells, turns white, falls in
  // on itself, drawing the light of the world inward — and goes off. The shock runs across
  // the whole world; a nebula rings you, a pulsar sweeps the ground, and a new star gathers.
  // =====================================================================
  {
    const PER = 18, UNST = 9.5, COLL = 12.2, TB = 12.9, REB = 16.2, CZ = 1.55;
    const GRAN = [], FIL = [];
    for (let k = 0; k < 52; k++) GRAN.push({ lon: A.hash(k * 1.7) * TAU, lat: (A.hash(k * 2.9) - 0.5) * 2.8, s: 0.22 + A.hash(k * 4.3) * 0.22, hot: k % 2 });
    for (let k = 0; k < 34; k++) FIL.push({ a: (k / 34) * TAU + A.hash(k * 3.3) * 0.2, r: 0.8 + A.hash(k * 5.1) * 0.35, c: ['#ff5ab8', '#5ad8ff', '#ffb84a', '#b48cff'][k % 4], len: 0.25 + A.hash(k * 6.6) * 0.3, z: A.hash(k * 8.1) * 2.5 });
    const PROM = [{ a: -0.9, w: 0.55, ph: 0 }, { a: 1.2, w: 0.45, ph: 2 }, { a: 2.4, w: 0.4, ph: 2.6 }, { a: 3.9, w: 0.6, ph: 4 }, { a: 5.0, w: 0.35, ph: 5.1 }];
    // the star's radius and heat through the cycle
    const phase = (ct) => {
      if (ct < UNST) { const born = ct < 1.5 ? K.ease(ct / 1.5) : 1; return { R: lerp(0.5, 2.9, born) + Math.sin(ct * 1.7) * 0.08, hot: 0, un: 0 }; }
      if (ct < COLL) { const k = (ct - UNST) / (COLL - UNST); return { R: 2.9 + k * 0.9 + Math.sin(ct * (14 + k * 30)) * 0.12 * k, hot: k, un: k }; }
      if (ct < TB) { const k = (ct - COLL) / (TB - COLL); return { R: lerp(3.8, 0.1, k * k), hot: 1, un: 1, col: k }; }
      if (ct < REB) return { R: 0, hot: 1, rem: 1 };
      { const k = (ct - REB) / (PER - REB); return { R: K.ease(k) * 0.6, hot: 0, born: k }; }
    };
    function streakUpd(p, dt) { const k = Math.max(0, 1 - 1.4 * dt); p.vx *= k; p.vy *= k; p.vz *= k; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
    function streakDraw(ctx, p, bx, by, a, k) {
      const ex = bx - p.vx * 0.07, ey = BY(p.y - p.vy * 0.07, p.z - p.vz * 0.07);
      ctx.strokeStyle = A.rgb(k < 0.3 ? '#ffffff' : p.c || '#ffb84a', a); ctx.lineWidth = p.sz; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(bx, by); ctx.stroke();
    }
    function plasmaDraw(ctx, p, bx, by, a, k) { K.glow(ctx, k < 0.35 ? '#ffd080' : '#ff5a1a', bx, by, p.sz * (1 + k * 1.5), a * 0.55); }
    function plasmaUpd(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
    SIG.supernova = {
      plateZ: 9.5,
      view: { k: 0.5, y: -1.4 },
      init(I, st) { st.ct = 0.3; st.boom = false; st.pl = 0; },
      tint(I) { const ph = phase(I.st.ct); return ph.rem ? { c: [200, 225, 255], k: 0.35, e: 0.35 } : { c: [150, 60, 24], k: 0.6, e: 0.22 }; },
      light(I) {
        const ct = I.st.ct, fl = ct > TB ? Math.max(0, 1 - (ct - TB) / 1.4) : 0;
        if (fl > 0) return { r: 12 + fl * 30, c: '#ffffff', f: 1 };
        const ph = phase(ct);
        if (ph.rem) return { r: 9, c: '#9ab8ff', f: 0.8 };
        return { r: 8 + ph.R * 2.4, c: ph.hot > 0.5 ? '#ffe0b0' : '#ff7a3a', f: 0.95 };
      },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12;
        st.ct += dt;
        if (st.ct >= PER) { st.ct -= PER; st.boom = false; }
        const ct = st.ct, ph = phase(ct);
        st.ph = ph;
        st.cx = h.x; st.cy = BY(h.y, h.z + CZ);
        if (ct >= TB && !st.boom) {
          st.boom = true;
          I.glitchAmt = Math.max(I.glitchAmt, 0.4);
          const n = Math.round(110 * I.q);
          for (let k = 0; k < n; k++) {
            const a = Math.random() * TAU, e = (Math.random() - 0.3) * 1.4, sp = A.rnd(8, 20), q = Math.sqrt(Math.max(0, 1 - e * e));
            I.add({ x: h.x, y: h.y, z: h.z + CZ, vx: Math.cos(a) * q * sp, vy: Math.sin(a) * q * sp * 0.85, vz: e * sp * 0.6, life: A.rnd(1, 2), sz: A.rnd(0.06, 0.14), add: 1, post: 1, c: ['#ffb84a', '#5ab8ff', '#ffffff'][k % 3], upd: streakUpd, draw: streakDraw });
          }
        }
        // the collapse: matter from everywhere falling in
        if (ct > COLL - 0.6 && ct < TB && Math.random() < dt * 60 * I.q) {
          const a = Math.random() * TAU, r = A.rnd(8, 16);
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, z: h.z + CZ + A.rnd(-1, 3), life: 0.55, sz: 0.09, add: 1, post: 1, ox: h.x, oy: h.y, oz: h.z + CZ, sx: Math.cos(a) * r, sy: Math.sin(a) * r, s0z: 0,
            upd(p, dt2) { const k = cl(p.age / p.life), f = 1 - k * k; p.x = p.ox + p.sx * f; p.y = p.oy + p.sy * f; },
            draw(ctx, p, bx, by, a) { K.glow(ctx, '#ffd8a0', bx, by, 0.4, a); } });
        }
        // plasma shed behind you as you go
        if (mv && ph.R > 1) {
          st.pl += dt * 22 * I.q;
          while (st.pl > 1) { st.pl -= 1; const a = Math.random() * TAU, r = ph.R * A.rnd(0.5, 0.95); I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.5, z: h.z + CZ + Math.sin(a) * r * 0.6, vx: A.rnd(-0.3, 0.3), vy: A.rnd(-0.3, 0.3), vz: A.rnd(0, 0.6), life: A.rnd(0.6, 1.1), sz: A.rnd(0.5, 0.9), add: 1, upd: plasmaUpd, draw: plasmaDraw }); }
        }
      },
      ground(ctx, I, h) {
        const st = I.st, ct = st.ct, ph = st.ph || phase(ct), t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        K.add(ctx);
        if (ph.R > 0.2) {
          K.glow(ctx, ph.hot > 0.5 ? '#ffd0a0' : '#ff6a2a', 0, 0, 5 + ph.R * 2.2, 0.38 + ph.hot * 0.2);
          K.glow(ctx, '#ffe0a0', 0, 0, ph.R * 1.4, 0.4);
        }
        if (ct > TB) {
          const k = ct - TB;
          K.glow(ctx, '#e0f0ff', 0, 0, 10, Math.max(0, 0.8 - k * 0.6));
          // the shock front, across the whole world
          if (k < 3.2) {
            const r = 1 + K.ease(Math.min(1, k / 3.2)) * 42, a = 1 - k / 3.2;
            ctx.strokeStyle = A.rgb('#5ab8ff', 0.35 * a); ctx.lineWidth = 2.2 * a + 0.2; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
            ctx.strokeStyle = A.rgb('#ffe8c8', 0.6 * a); ctx.lineWidth = 0.6 * a + 0.1; ctx.beginPath(); ctx.arc(0, 0, r - 0.6, 0, TAU); ctx.stroke();
            ctx.strokeStyle = A.rgb('#ffffff', 0.9 * a); ctx.lineWidth = 0.1; ctx.beginPath(); ctx.arc(0, 0, r + 0.4, 0, TAU); ctx.stroke();
          }
          // the pulsar's beams sweeping the ground
          const pa = cl((k - 0.5) / 0.8) * cl((REB + 0.6 - ct) / 1.2);
          if (pa > 0) {
            const an = t * 4.2;
            for (const sg of [0, Math.PI]) {
              const a0 = an + sg, L = 20;
              const g = ctx.createRadialGradient(0, 0, 0, 0, 0, L);
              g.addColorStop(0, A.rgb('#c8e8ff', 0.5 * pa)); g.addColorStop(0.4, A.rgb('#7ab8ff', 0.22 * pa)); g.addColorStop(1, 'rgba(120,180,255,0)');
              ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, L, a0 - 0.09, a0 + 0.09); ctx.closePath(); ctx.fill();
            }
          }
        }
        K.norm(ctx);
        if (ct > TB && ct - TB < 4) {
          const k = ct - TB, r = 1 + K.ease(Math.min(1, k / 3.2)) * 42, a = cl(1 - k / 4);
          ctx.strokeStyle = A.rgb('#8a7a6a', 0.3 * a); ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.stroke();
        }
        ctx.restore();
        // the remnant: a ring of glowing filaments and soot around you
        if (ph.rem || (ct > TB)) {
          const k = ct - TB, R = 2.4 + k * 1.3, a = cl((k - 0.3) / 1) * cl((PER - 0.3 - ct) / 2.4);
          if (a > 0) {
            ctx.save(); K.ground(ctx, h.x, h.y, h.z);
            const cg = ctx.createRadialGradient(0, 0, R * 0.4, 0, 0, R * 1.4);
            cg.addColorStop(0, 'rgba(10,6,24,0)'); cg.addColorStop(0.6, A.rgb('#120a26', 0.5 * a)); cg.addColorStop(1, 'rgba(18,10,38,0)');
            ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, R * 1.4, 0, TAU); ctx.fill();
            ctx.restore();
          }
        }
      },
      back(ctx, I, h) { star(ctx, I, h, false); },
      front(ctx, I, h) { star(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st, ct = st.ct, t = I.t, ph = st.ph || phase(ct), cx = h.x, cy = BY(h.y, h.z + CZ);
        // heat haze: the world shimmers around the star
        if (ph.R > 1 && !h.preview) {
          const Rh = ph.R * 2.4;
          const sn = K.snap(ctx, cx - Rh, cy - Rh, cx + Rh, cy + Rh);
          if (sn) {
            ctx.save();
            ctx.beginPath(); ctx.ellipse(cx, cy, Rh, Rh, 0, 0, TAU); ctx.ellipse(cx, cy, ph.R * 1.05, ph.R * 1.05, 0, 0, TAU); ctx.clip('evenodd');
            const sh = 0.32;
            for (let y = cy - Rh; y < cy + Rh; y += sh) {
              const dx = Math.sin(y * 2.6 + t * 7) * (0.07 + 0.08 * ph.hot);
              ctx.save(); ctx.beginPath(); ctx.rect(cx - Rh, y, Rh * 2, sh + 0.02); ctx.clip(); K.paste(ctx, sn, dx, 0); ctx.restore();
            }
            ctx.restore();
          }
        }
        K.add(ctx);
        if (ct > COLL - 0.4 && ct < TB) {
          // everything darkens as the light falls in
          const k = cl((ct - (COLL - 0.4)) / (TB - COLL + 0.4));
          K.norm(ctx);
          // (round the star only, not the screen)
          ctx.save(); ctx.translate(cx, cy); ctx.scale(1, S);
          const dg = ctx.createRadialGradient(0, 0, 0, 0, 0, 18);
          dg.addColorStop(0, A.rgb('#05040c', 0.6 * k)); dg.addColorStop(0.55, A.rgb('#05040c', 0.5 * k)); dg.addColorStop(1, 'rgba(5,4,12,0)');
          ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(0, 0, 18, 0, TAU); ctx.fill();
          ctx.restore();
          K.add(ctx);
          K.glow(ctx, '#ffffff', cx, cy, 0.6 + k, 0.9);
        }
        if (ct > TB) {
          const k = ct - TB;
          if (k < 1.4) {
            K.glow(ctx, '#ffffff', cx, cy, 4 + k * 30, Math.max(0, 1 - k / 1.4));
            K.glow(ctx, '#ffffff', cx, cy, 9 + k * 8, Math.max(0, 1 - k / 0.7));
          }
          // the shock shell in the air
          if (k < 2.4) {
            const r = 0.5 + K.ease(Math.min(1, k / 2.4)) * 11, a = 1 - k / 2.4;
            for (const [w, col, al] of [[1.1, '#5ab8ff', 0.25], [0.45, '#a8d8ff', 0.45], [0.14, '#ffffff', 0.9]]) {
              ctx.strokeStyle = A.rgb(col, al * a); ctx.lineWidth = w;
              ctx.beginPath();
              for (let q = 0; q <= 64; q++) { const an = (q / 64) * TAU, rr = r * (1 + 0.05 * Math.sin(an * 7 + k * 3) + 0.03 * Math.sin(an * 13)); const x = cx + Math.cos(an) * rr, y = cy + Math.sin(an) * rr * 0.9; q ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
              ctx.closePath(); ctx.stroke();
            }
          }
          // nebula filaments, ringed round you
          const R = 2.4 + k * 1.3, na = cl((k - 0.3) / 1) * cl((PER - 0.3 - ct) / 2.4);
          if (na > 0) {
            for (const f of FIL) for (let s = 0; s < 3; s++) {
              const rr = R * (f.r + s * f.len * 0.4), an = f.a + s * 0.05;
              K.glow(ctx, f.c, h.x + Math.cos(an) * rr, BY(h.y + Math.sin(an) * rr, h.z + f.z * (0.5 + s * 0.2)), 0.9 + s * 0.25, 0.42 * na);
            }
          }
          // the pulsar at your heart
          const pa = cl((k - 0.5) / 0.8) * cl((REB + 0.6 - ct) / 1.2);
          if (pa > 0) {
            const an = t * 4.2;
            for (const sg of [0, Math.PI]) {
              const a0 = an + sg, L = 7;
              const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(a0) * L, cy + Math.sin(a0) * L * S);
              g.addColorStop(0, A.rgb('#c8e8ff', 0.55 * pa)); g.addColorStop(1, 'rgba(200,232,255,0)');
              ctx.fillStyle = g;
              ctx.beginPath(); ctx.moveTo(cx, cy);
              ctx.lineTo(cx + Math.cos(a0 - 0.08) * L, cy + Math.sin(a0 - 0.08) * L * S);
              ctx.lineTo(cx + Math.cos(a0 + 0.08) * L, cy + Math.sin(a0 + 0.08) * L * S);
              ctx.closePath(); ctx.fill();
            }
            K.glow(ctx, '#e8f4ff', cx, cy, 1, pa * 0.8);
            ctx.fillStyle = A.rgb('#ffffff', pa); K.flare(ctx, cx, cy, 0.9 + 0.3 * Math.sin(t * 24), 0.08, an); ctx.fill();
          }
        }
        K.norm(ctx);
      },
    };
    // the star around you: the far half and disc behind, the near limb and loops in front
    function star(ctx, I, h, front) {
      const st = I.st, ct = st.ct, t = I.t, ph = st.ph || phase(ct), R = ph.R, cx = h.x, cy = BY(h.y, h.z + CZ);
      if (R <= 0.05) return;
      const hot = ph.hot, cc = ph.col || 0;
      const sh = ph.un ? Math.sin(t * 50) * 0.06 * ph.un : 0;
      if (!front) {
        K.add(ctx);
        K.glow(ctx, cc ? '#ffffff' : hot > 0.5 ? '#ffd8a0' : '#ff6a2a', cx + sh, cy, R * 2.8, 0.55 + hot * 0.2);
        K.norm(ctx);
        const g = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.2, R * 0.1, cx, cy, R);
        g.addColorStop(0, A.toHex(A.mix(A.mix('#fff0c0', '#ffffff', hot), '#e0f0ff', cc)));
        g.addColorStop(0.45, A.toHex(A.mix(A.mix('#ffb050', '#ffe8b0', hot), '#a0d0ff', cc)));
        g.addColorStop(0.82, A.toHex(A.mix(A.mix('#e0501c', '#ffa050', hot), '#5a9aff', cc)));
        g.addColorStop(1, A.toHex(A.mix('#7a1606', '#3a3aa0', cc)));
        // a corona of flame licking off the limb
        K.add(ctx);
        for (let i = 0; i < 30; i++) {
          const a = (i / 30) * TAU + t * 0.08, n = A.noise1(t * 3 + i * 1.9), L = R * (0.2 + 0.45 * n) * (1 + ph.un * 0.8), w = R * 0.11;
          const bx = cx + sh + Math.cos(a) * R * 0.92, by = cy + Math.sin(a) * R * 0.92, ex = cx + sh + Math.cos(a) * (R + L), ey = cy + Math.sin(a) * (R + L);
          const nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
          ctx.fillStyle = A.rgb(cc ? '#c8e0ff' : hot > 0.5 ? '#ffe0a0' : '#ff7a2a', 0.45);
          ctx.beginPath(); ctx.moveTo(bx - nx, by - ny); ctx.quadraticCurveTo(bx + (ex - bx) * 0.5 - nx * 0.8, by + (ey - by) * 0.5 - ny * 0.8, ex + Math.sin(t * 5 + i) * w * 0.6, ey); ctx.quadraticCurveTo(bx + (ex - bx) * 0.5 + nx * 0.8, by + (ey - by) * 0.5 + ny * 0.8, bx + nx, by + ny); ctx.closePath(); ctx.fill();
        }
        K.norm(ctx);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx + sh, cy, R, 0, TAU); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(cx + sh, cy, R, 0, TAU); ctx.clip();
        for (const gr of GRAN) {
          const lon = gr.lon + t * 0.09, cz = Math.cos(lon) * Math.cos(gr.lat * 0.5);
          if (cz <= 0) continue;
          const x = cx + sh + Math.sin(lon) * Math.cos(gr.lat * 0.5) * R, y = cy + Math.sin(gr.lat * 0.5) * R, s = gr.s * R * 0.45 * (0.4 + cz * 0.6);
          const bg = ctx.createRadialGradient(x, y, 0, x, y, s);
          bg.addColorStop(0, gr.hot ? A.rgb('#fff0c0', 0.4 * (1 - cc)) : A.rgb('#a02a08', 0.35 * (1 - cc))); bg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
        }
        ctx.restore();
      } else {
        // the near side: a hot limb, a veil of light over the figure, and loops of plasma
        K.add(ctx);
        const lg = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.08);
        lg.addColorStop(0, 'rgba(255,200,120,0)'); lg.addColorStop(0.8, A.rgb(hot > 0.5 ? '#fff0d0' : '#ffb050', 0.35)); lg.addColorStop(1, 'rgba(255,160,60,0)');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(cx + sh, cy, R * 1.08, 0, TAU); ctx.fill();
        K.glow(ctx, '#ffb060', cx, cy, R * 1.0, 0.3 + hot * 0.2);
        ctx.lineCap = 'round';
        for (const p of PROM) {
          const a0 = p.a + t * 0.05, a1 = a0 + p.w, hgt = (0.45 + 0.35 * Math.sin(t * 0.9 + p.ph)) * (1 + ph.un * 0.8 * Math.abs(Math.sin(t * 3 + p.ph)));
          const x0 = cx + Math.cos(a0) * R, y0 = cy + Math.sin(a0) * R, x1 = cx + Math.cos(a1) * R, y1 = cy + Math.sin(a1) * R;
          const am = (a0 + a1) / 2, mx = cx + Math.cos(am) * R * (1 + hgt), my = cy + Math.sin(am) * R * (1 + hgt);
          for (const [w, c] of [[0.5, 'rgba(255,90,30,0.18)'], [0.2, 'rgba(255,140,60,0.5)'], [0.07, 'rgba(255,230,170,0.8)']]) {
            ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
          }
        }
        K.norm(ctx);
      }
    }
  }
  // =====================================================================
  // FRAGMENTED — you have not finished loading. Pieces of you arrive late,
  // the world forgot some of its textures, and the debug view is still on.
  // The terrain under you never finished generating, vertices tear loose,
  // and sometimes the walk animation just doesn't load.
  // =====================================================================
  {
    const GREEN = '#19e3a0', PINK = '#ff3d8b', MAG = '#ff00dc';
    const CUBES = [];
    for (let k = 0; k < 7; k++) CUBES.push({ a: (k / 7) * TAU, r: 2.7 + A.hash(k * 3.1) * 1.1, z: 1.4 + A.hash(k * 5.3) * 3.6, s: 0.42 + A.hash(k * 7.7) * 0.2, sp: 0.25 + A.hash(k) * 0.25, ph: A.hash(k * 9.9) * TAU });
    const TXT = ['LOADING', 'LOADING.', 'LOADING..', 'LOADING...'];
    const quad = (ctx, a, b, c, d) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); };
    const bl = (a, b, c, d, u, v) => [lerp(lerp(a[0], b[0], u), lerp(d[0], c[0], u), v), lerp(lerp(a[1], b[1], u), lerp(d[1], c[1], u), v)];
    function checkerFace(ctx, a, b, c, d, shade, wire) {
      if (wire) { quad(ctx, a, b, c, d); ctx.strokeStyle = GREEN; ctx.lineWidth = 0.03; ctx.stroke(); return; }
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        quad(ctx, bl(a, b, c, d, i / 2, j / 2), bl(a, b, c, d, (i + 1) / 2, j / 2), bl(a, b, c, d, (i + 1) / 2, (j + 1) / 2), bl(a, b, c, d, i / 2, (j + 1) / 2));
        ctx.fillStyle = (i + j) % 2 ? A.toHex(A.mul(A.hex(MAG), shade)) : A.toHex(A.mul([16, 0, 16], shade)); ctx.fill();
      }
      quad(ctx, a, b, c, d); ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 0.025; ctx.stroke();
    }
    function cube(ctx, I, h, cb, k, front) {
      const st = I.st, t = I.t, cs = st.cs[k];
      if (cs.gone > 0) return;
      const a = cb.a + t * cb.sp + cs.jump, lx = Math.cos(a) * cb.r, ly = Math.sin(a) * cb.r * 0.8;
      if ((ly > 0) !== front) return;
      const z = cb.z + Math.sin(t * 1.1 + cb.ph) * 0.3, s = cb.s, ry = t * 0.7 + cb.ph;
      const P = (x, y, zz) => { const c = Math.cos(ry), sn = Math.sin(ry); return [h.x + lx + x * c - y * sn, BY(h.y + ly + x * sn + y * c, h.z + z + zz)]; };
      const v = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([x, y]) => [P(x, y, -s), P(x, y, s)]);
      // sides facing the camera: those whose outward normal points toward +y
      for (let e = 0; e < 4; e++) {
        const n = (e + 1) % 4;
        const ny = Math.sin(ry) * [0, 1, 0, -1][e] + Math.cos(ry) * [-1, 0, 1, 0][e];
        if (ny <= 0) continue;
        checkerFace(ctx, v[e][1], v[n][1], v[n][0], v[e][0], 0.55 + 0.25 * ny, cs.wire > 0);
      }
      checkerFace(ctx, v[0][1], v[1][1], v[2][1], v[3][1], 1, cs.wire > 0);
    }
    function boxEdges(ctx, h, x0, x1, y0, y1, z0, z1, dx = 0) {
      const P = (x, y, z) => [h.x + x + dx, BY(h.y + y, h.z + z)];
      const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = c[i], b = c[(i + 1) % 4];
        for (const z of [z0, z1]) { const p = P(a[0], a[1], z), q = P(b[0], b[1], z); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
        const p = P(a[0], a[1], z0), q = P(a[0], a[1], z1); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
      }
      ctx.stroke();
    }
    const label = (ctx, txt, x, y, sz, col, bg) => {
      ctx.save(); ctx.translate(x, y); ctx.scale(sz / 20, sz / 20);
      ctx.font = '700 20px "Space Mono", "Courier New", monospace'; ctx.textBaseline = 'middle';
      if (bg) { const w = ctx.measureText(txt).width; ctx.fillStyle = bg; ctx.fillRect(-4, -13, w + 8, 26); }
      ctx.fillStyle = col; ctx.fillText(txt, 0, 0);
      ctx.restore();
    };
    function rainUpd(p, dt) { p.z -= p.vz0 * dt; }
    function rainDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(p.c, a * 0.85); ctx.fillRect(bx - p.sz / 2, by - p.sz / 2, p.sz, p.sz * (p.tall ? 3 : 1)); }
    // the terrain under you never finished generating: world-aligned columns glitch up out of the floor,
    // and a regeneration wave rolls out through them every few seconds
    const RI = 2.3, RO = 6.8;
    function terrain(ctx, I, h, front) {
      const st = I.st, t = I.t, calm = st.calm || 0, z0 = h.z;
      const gx0 = Math.floor(h.x - RO), gx1 = Math.ceil(h.x + RO);
      const gyA = front ? Math.floor(h.y - 0.5) : Math.floor(h.y - RO), gyB = front ? Math.ceil(h.y + RO) : Math.ceil(h.y);
      for (let gy = gyA; gy <= gyB; gy++) {
        const cy = gy + 0.5;
        if ((cy >= h.y) !== front) continue;
        for (let gx = gx0; gx <= gx1; gx++) {
          const cx = gx + 0.5, d = Math.hypot(cx - h.x, cy - h.y);
          if (d < RI || d > RO) continue;
          const hs = A.hash(gx * 12.9898 + gy * 78.233);
          const ts = Math.floor(t * 1.4 + hs * 6), hn = A.hash(gx * 3.71 + gy * 9.13 + ts * 1.37);
          const w = Math.exp(-((d - st.wr) ** 2) / 0.6);
          // only some tiles are mid-generation at any moment; the scan wave pops every tile it passes
          const on = hn < 0.2 + 0.16 * calm;
          if (!on && w < 0.25) continue;
          const f = cl((d - RI) / 0.9) * cl((RO - d) / 1.4);
          const q = on ? 0.18 + Math.round(Math.pow(hn / 0.36, 2) * 4) / 4 * (front ? 0.5 : 1.7) : 0;
          let hg = (q * (0.45 + 0.55 * calm) + w * (0.55 + 0.6 * hs)) * f;
          hg = Math.min(hg, front ? 0.85 : 2.2);
          if (hg < 0.07) continue;
          const x0 = gx + 0.06, wd = 0.88, y0 = gy + 0.06, y1 = gy + 0.94, zt = z0 + hg;
          const tA = BY(y0, zt), tB = BY(y1, zt), fB = BY(y1, z0);
          const kind = A.hash(gx * 5.17 + gy * 2.31 + Math.floor(t * 0.5 + hs * 3));
          ctx.lineWidth = 0.03;
          if (kind < 0.07) {
            // a missing texture, solid
            ctx.fillStyle = '#2c0028'; ctx.fillRect(x0, tB, wd, fB - tB);
            for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? MAG : '#140014'; ctx.fillRect(x0 + i * wd / 2, tA + j * (tB - tA) / 2, wd / 2, (tB - tA) / 2); }
            ctx.strokeStyle = A.rgb(PINK, 0.7); ctx.strokeRect(x0, tA, wd, tB - tA);
          } else if (kind < 0.13) {
            // a hole where the block should be
            ctx.fillStyle = '#020604'; ctx.fillRect(x0, tB, wd, fB - tB); ctx.fillStyle = '#071a12'; ctx.fillRect(x0, tA, wd, tB - tA);
            ctx.strokeStyle = A.rgb(GREEN, 0.7); ctx.strokeRect(x0, tA, wd, tB - tA);
          } else {
            // most are still a hologram of the block they will become
            ctx.fillStyle = A.rgb(GREEN, 0.1 + w * 0.12); ctx.fillRect(x0, tB, wd, fB - tB);
            ctx.fillStyle = A.rgb(GREEN, 0.2 + w * 0.2); ctx.fillRect(x0, tA, wd, tB - tA);
            ctx.strokeStyle = A.rgb(GREEN, 0.4); ctx.strokeRect(x0, tB, wd, fB - tB);
            ctx.strokeStyle = w > 0.3 ? A.rgb('#d8fff4', 0.55 + w * 0.45) : A.rgb(GREEN, 0.85); ctx.strokeRect(x0, tA, wd, tB - tA);
          }
        }
      }
    }
    // a vertex that lost its place: a long stretched triangle torn out of your mesh
    function spike(st, h) {
      const fs = h.faces;
      if (!fs || !fs.length) return;
      const f = fs[(Math.random() * fs.length) | 0].pts, n = f.length >> 1;
      if (n < 3) return;
      const i = (Math.random() * n) | 0, a = Math.random() * TAU, L = A.rnd(6, 15), wb = A.rnd(0.45, 1.0);
      const x = f[i * 2], y = f[i * 2 + 1], px = -Math.sin(a) * wb, py = Math.cos(a) * wb * 0.6;
      st.spk.push({ p0: [x - px / 2, y - py / 2], p1: [x + px / 2, y + py / 2], tip: [x + Math.cos(a) * L, y + Math.sin(a) * L * 0.6], age: 0, life: A.rnd(0.25, 0.5), miss: Math.random() < 0.55 });
    }
    function spikes(ctx, I) {
      const st = I.st, t = I.t;
      for (const sp of st.spk) {
        const k = sp.age / sp.life;
        if (k > 0.5 && ((t * 40) | 0) % 4 === 0) continue;
        const tx = sp.tip[0] + (Math.random() - 0.5) * 0.3, ty = sp.tip[1] + (Math.random() - 0.5) * 0.3;
        const g = ctx.createLinearGradient(sp.p0[0], sp.p0[1], tx, ty);
        if (sp.miss) {
          for (let b = 0; b < 7; b++) { const c = b % 2 ? '#140014' : MAG; g.addColorStop(b / 7, c); g.addColorStop((b + 1) / 7 - 0.001, c); }
        } else { g.addColorStop(0, '#2a302d'); g.addColorStop(0.35, '#7a8a84'); g.addColorStop(0.7, GREEN); g.addColorStop(1, '#ffffff'); }
        ctx.globalAlpha = 1 - k * k;
        // a colour-split echo, then the torn polygon itself
        ctx.fillStyle = A.rgb(sp.miss ? GREEN : PINK, 0.45);
        ctx.beginPath(); ctx.moveTo(sp.p0[0] + 0.12, sp.p0[1]); ctx.lineTo(sp.p1[0] + 0.12, sp.p1[1]); ctx.lineTo(tx + 0.5, ty + 0.15); ctx.closePath(); ctx.fill();
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(sp.p0[0], sp.p0[1]); ctx.lineTo(sp.p1[0], sp.p1[1]); ctx.lineTo(tx, ty); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = sp.miss ? GREEN : PINK; ctx.lineWidth = 0.03; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // packets of you, streaming in from all round to rebuild the model (or blown out and pulled back)
    function pkUpd(p, dt, I, host) {
      const k = Math.min(1, p.age / p.life), e = p.out ? Math.sin(k * Math.PI) : 1 - K.ease(k);
      const an = p.a + (p.out ? k : 1 - k) * 1.5 * p.spin, r = p.r * e;
      p.x = host.x + p.tx + Math.cos(an) * r;
      p.y = host.y + p.ty + Math.sin(an) * r * 0.8;
      p.z = host.z + p.tz + (p.oz - p.tz) * e;
    }
    function pkDraw(ctx, p, bx, by, a, k) {
      const s = p.sz, hot = !p.out && k > 0.85;
      ctx.fillStyle = A.rgb(hot ? '#ffffff' : p.c, a); ctx.fillRect(bx - s, by - s * S - s * C, 2 * s, 2 * s * S);
      ctx.fillStyle = A.rgb(hot ? '#c8fff0' : p.c2, a); ctx.fillRect(bx - s, by + s * S - s * C, 2 * s, 2 * s * C);
    }
    const PKC = [[GREEN, '#0a7a55'], [PINK, '#8a1a48'], ['#e8f0ec', '#7a8a84'], ['#2a302d', '#141816'], [MAG, '#5a0050']];
    function packet(I, h, out) {
      const c = PKC[(Math.random() * PKC.length) | 0], tz = A.rnd(0.4, 4.0);
      I.add({ x: h.x, y: h.y, z: h.z + tz, out, a: Math.random() * TAU, spin: Math.random() < 0.5 ? -1 : 1, r: out ? A.rnd(2.5, 6) : A.rnd(6, 10.5), tx: A.rnd(-0.8, 0.8), ty: A.rnd(-0.3, 0.3), tz, oz: out ? tz + A.rnd(-1, 3) : A.rnd(0.5, 6.5), sz: A.rnd(0.09, 0.2), c: c[0], c2: c[1], life: out ? A.rnd(1.0, 1.5) : A.rnd(0.9, 1.7), fin: 0.15, upd: pkUpd, draw: pkDraw });
    }
    SIG.fragmented = {
      plateZ: 14.6,
      view: { k: 0.6, y: -4.0 },
      init(I, st) {
        st.off = new Array(10).fill(0); st.tick = 0; st.pct = 99; st.pctT = 0; st.ghost = null; st.ghostT = 0; st.rain = 0; st.gl = 2;
        st.cs = CUBES.map(() => ({ wire: 0, gone: 0, jump: 0 }));
        st.spk = []; st.tp = 0; st.tpT = A.rnd(4, 7); st.spT = 1.5; st.wr = RI - 1.2; st.wT = 0.6; st.calm = 1; st.still = 0;
        st.trail = []; st.trT = 0; st.pk = 0;
      },
      // the walk animation fails to load now and then, and you snap into the default pose
      pose(I) {
        const st = I.st;
        if (!(st.tp > 0)) return null;
        return { armL: 0, armR: 0, armLside: Math.PI / 2, armRside: -Math.PI / 2, legL: 0, legR: 0, dz: 0.35 + (((I.t * 14) | 0) % 2) * 0.06 };
      },
      tint(I) {
        const st = I.st;
        // in the default pose you have no texture either: missing-texture pink, flickering
        if (st.tp > 0) return ((I.t * 9) | 0) % 4 === 0 ? { c: [20, 20, 20], k: 0.9, e: 0.1, ol: 1.4 } : { c: [255, 0, 220], k: 0.92, e: 0.4, ol: 1.4 };
        return st.flash > 0 ? { c: [255, 0, 220], k: 0.85, e: 0.3 } : { c: [26, 30, 28], k: 0.85, e: 0.04, ol: 1.4 };
      },
      light() { return { r: 8, c: GREEN, f: 0.7 }; },
      update(I, dt, h) {
        const st = I.st;
        st.flash = Math.max(0, (st.flash || 0) - dt);
        st.tick -= dt;
        if (st.tick <= 0) {
          st.tick = A.rnd(0.06, 0.22);
          for (let i = 0; i < st.off.length; i++) {
            if (Math.random() < 0.18) st.off[i] = (Math.random() - 0.5) * 1.3 * (Math.random() < 0.3 ? 2 : 1);
            else st.off[i] *= 0.35;
          }
          if (Math.random() < 0.05) st.flash = 0.12;
        }
        for (const cs of st.cs) {
          cs.wire = Math.max(0, cs.wire - dt); cs.gone = Math.max(0, cs.gone - dt);
          if (Math.random() < dt * 0.25) cs.wire = 0.35;
          if (Math.random() < dt * 0.12) { cs.gone = 0.5; cs.jump = Math.random() * TAU; }
        }
        // the loading bar that never finishes
        st.pctT -= dt;
        if (st.pctT <= 0) { st.pct = st.pct === 99 ? (Math.random() < 0.3 ? 100 : 99) : st.pct === 100 ? -1 : 99; st.pctT = st.pct === 99 ? A.rnd(1.2, 3) : 0.25; }
        // you arrive late: an echo of where you were a moment ago
        st.ghostT -= dt;
        if (st.ghostT <= 0 && h.faces && h.faces.length) {
          st.ghostT = A.rnd(0.9, 1.6);
          st.ghost = { faces: h.faces.map((f) => f.pts.slice()), age: 0, dx: (Math.random() - 0.5) * 1.2, dy: (Math.random() - 0.5) * 0.4 };
        }
        if (st.ghost) st.ghost.age += dt;
        // standing still lets the terrain finish (badly) generating
        const mv = h.moving > 0.12;
        st.still = mv ? 0 : st.still + dt;
        st.calm = st.still > 0.1 ? Math.min(1, st.calm + dt * 3) : Math.max(0.72, st.calm - dt * 1.2);
        st.wr += dt * 5.5;
        if (st.wr > RO + 2) { st.wT -= dt; if (st.wT <= 0) { st.wr = RI - 1.2; st.wT = A.rnd(1.2, 2.6); } }
        // torn vertices
        for (const sp of st.spk) sp.age += dt;
        st.spk = st.spk.filter((sp) => sp.age < sp.life);
        st.spT -= dt * (mv ? 1.6 : 1);
        if (st.spT <= 0) { st.spT = A.rnd(1.8, 3.8); const n = 3 + ((Math.random() * 3) | 0); for (let i = 0; i < n; i++) spike(st, h); }
        // the animation that didn't load
        st.tp = Math.max(0, st.tp - dt);
        st.tpT -= dt;
        if (st.tpT <= 0) {
          st.tpT = A.rnd(8, 13); st.tp = 1.15; st.flash = 0.1; I.glitchAmt = Math.max(I.glitchAmt, 0.5);
          st.wr = RI - 1.2; st.wT = A.rnd(1.2, 2.6);
          for (let i = 0; i < 6; i++) spike(st, h);
          for (let i = 0; i < 30 * I.q; i++) packet(I, h, 1);
        }
        // packets streaming in to rebuild you
        st.pk += dt * 15 * I.q;
        while (st.pk > 1) { st.pk -= 1; packet(I, h, 0); }
        // dropped frames left behind you as you walk
        for (const g of st.trail) g.age += dt;
        st.trail = st.trail.filter((g) => g.age < 0.6);
        st.trT -= dt;
        if (mv && st.trT <= 0 && h.faces && h.faces.length) { st.trT = 0.13; st.trail.push({ faces: h.faces.map((f) => f.pts.slice()), age: 0, j: (Math.random() - 0.5) * 0.25 }); }
        st.gl -= dt;
        if (st.gl <= 0) { st.gl = A.rnd(1.6, 3.2); I.glitchAmt = Math.max(I.glitchAmt, 0.28); }
        st.rain += dt * 22 * I.q;
        while (st.rain > 1) {
          st.rain -= 1;
          const a = Math.random() * TAU, r = Math.random() * 5;
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.8, z: h.z + A.rnd(4, 9), vz0: A.rnd(2, 4), life: A.rnd(1, 2), sz: A.rnd(0.07, 0.13), c: Math.random() < 0.65 ? GREEN : PINK, tall: Math.random() < 0.3, post: 1, upd: rainUpd, draw: rainDraw });
        }
      },
      ground(ctx, I, h) {
        const t = I.t;
        // the floor's debug mesh, world-aligned, with tiles that failed to load
        const R = RO, gx0 = Math.floor(h.x - R), gy0 = Math.floor(h.y - R);
        ctx.save();
        ctx.translate(0, BY(0, h.z)); ctx.scale(1, S);
        ctx.beginPath(); ctx.arc(h.x, h.y, R, 0, TAU); ctx.clip();
        for (let gx = gx0; gx <= gx0 + 2 * R + 1; gx++) for (let gy = gy0; gy <= gy0 + 2 * R + 1; gy++) {
          const hsh = A.hash(gx * 12.9898 + gy * 78.233);
          if (hsh < 0.07) { ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(gx, gy, 1, 1); }
          else if (hsh < 0.13) { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? MAG : '#100010'; ctx.fillRect(gx + i / 2, gy + j / 2, 0.5, 0.5); } }
          else if (hsh > 0.97 && Math.sin(t * 9 + hsh * 50) > 0) { ctx.fillStyle = 'rgba(25,227,160,0.35)'; ctx.fillRect(gx, gy, 1, 1); }
        }
        ctx.strokeStyle = 'rgba(25,227,160,0.45)'; ctx.lineWidth = 0.025;
        ctx.beginPath();
        for (let gx = gx0; gx <= gx0 + 2 * R + 1; gx++) { ctx.moveTo(gx, gy0); ctx.lineTo(gx, gy0 + 2 * R + 1); }
        for (let gy = gy0; gy <= gy0 + 2 * R + 1; gy++) { ctx.moveTo(gx0, gy); ctx.lineTo(gx0 + 2 * R + 1, gy); }
        ctx.stroke();
        ctx.restore();
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.strokeStyle = GREEN; ctx.lineWidth = 0.05; ctx.setLineDash([0.3, 0.2]); ctx.lineDashOffset = -t;
        ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.restore();
      },
      back(ctx, I, h) {
        const st = I.st, g = st.ghost;
        terrain(ctx, I, h, false);
        for (const tg of st.trail) {
          const a = 1 - tg.age / 0.6;
          ctx.save(); ctx.translate(tg.j, 0);
          ctx.beginPath();
          for (const p of tg.faces) { ctx.moveTo(p[0], p[1]); for (let q = 2; q < p.length; q += 2) ctx.lineTo(p[q], p[q + 1]); ctx.closePath(); }
          ctx.fillStyle = A.rgb(((tg.age * 20) | 0) % 2 ? PINK : '#0a1a14', 0.16 * a); ctx.fill();
          ctx.strokeStyle = A.rgb(GREEN, 0.55 * a); ctx.lineWidth = 0.025; ctx.stroke();
          ctx.restore();
        }
        if (g && g.age < 0.7) {
          const a = 1 - g.age / 0.7;
          ctx.save(); ctx.translate(g.dx, g.dy);
          ctx.beginPath();
          for (const p of g.faces) { ctx.moveTo(p[0], p[1]); for (let q = 2; q < p.length; q += 2) ctx.lineTo(p[q], p[q + 1]); ctx.closePath(); }
          ctx.fillStyle = A.rgb(PINK, 0.25 * a); ctx.fill();
          ctx.strokeStyle = A.rgb(GREEN, 0.8 * a); ctx.lineWidth = 0.03; ctx.stroke();
          ctx.restore();
        }
        CUBES.forEach((cb, k) => cube(ctx, I, h, cb, k, false));
      },
      front(ctx, I, h) { terrain(ctx, I, h, true); CUBES.forEach((cb, k) => cube(ctx, I, h, cb, k, true)); },
      post(ctx, I, h) {
        const st = I.st, t = I.t;
        // you, in slices that arrived out of order
        const x0 = h.x - 2.3, x1 = h.x + 2.3, y0 = BY(h.y, h.z + 5.0), y1 = BY(h.y, h.z) + 0.45;
        const sn = K.snap(ctx, x0 - 1.4, y0, x1 + 1.4, y1);
        if (sn) {
          const n = st.off.length, hh = (y1 - y0) / n;
          for (let i = 0; i < n; i++) {
            const d = st.off[i];
            if (Math.abs(d) < 0.02) continue;
            ctx.save(); ctx.beginPath(); ctx.rect(x0 - 1.4, y0 + i * hh, x1 - x0 + 2.8, hh); ctx.clip();
            K.paste(ctx, sn, d, 0);
            if (Math.abs(d) > 0.4) { K.add(ctx); ctx.fillStyle = d > 0 ? 'rgba(25,227,160,0.22)' : 'rgba(255,61,139,0.22)'; ctx.fillRect(x0 + d, y0 + i * hh, x1 - x0, hh); K.norm(ctx); }
            ctx.restore();
          }
        }
        spikes(ctx, I);
        // the debug view nobody turned off
        const tp = st.tp > 0, bw = tp ? 2.4 : 1.3;
        ctx.lineWidth = 0.03; ctx.strokeStyle = tp ? PINK : GREEN;
        boxEdges(ctx, h, -bw, bw, -0.7, 0.7, 0, 4.7);
        if (I.glitchAmt > 0.1) { ctx.strokeStyle = tp ? GREEN : PINK; boxEdges(ctx, h, -bw, bw, -0.7, 0.7, 0, 4.7, 0.35); }
        const tl = [h.x - bw, BY(h.y - 0.7, h.z + 4.7)];
        if (tp) label(ctx, 'plr_0  anim: <missing>  T-POSE', tl[0], tl[1] - 0.42, 0.44, '#1a0010', PINK);
        else label(ctx, 'plr_0  LOD' + (Math.floor(t * 3) % 4) + '  [' + (st.pct < 0 ? 'ERR' : 'SYNC') + ']', tl[0], tl[1] - 0.42, 0.44, '#04140e', GREEN);
        // axis gizmo at your feet
        const o = [h.x, BY(h.y, h.z)];
        ctx.lineWidth = 0.06; ctx.lineCap = 'butt';
        for (const [dx, dy, dz, col] of [[1.2, 0, 0, '#ff3a3a'], [0, 1.2, 0, '#3aff6a'], [0, 0, 1.2, '#3a8aff']]) {
          const e = [h.x + dx, BY(h.y + dy, h.z + dz)];
          ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(e[0], e[1]); ctx.stroke();
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(e[0], e[1], 0.08, 0, TAU); ctx.fill();
        }
        // a spinner that never quite finishes
        const c = [h.x, BY(h.y, h.z + 8.4)], spin = Math.floor(t * 12);
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * TAU - Math.PI / 2, d = (k - spin + 120) % 12, al = 0.2 + 0.8 * Math.pow(1 - d / 12, 2);
          ctx.fillStyle = A.rgb(GREEN, al);
          ctx.fillRect(c[0] + Math.cos(a) * 0.95 - 0.09, c[1] + Math.sin(a) * 0.95 - 0.09, 0.18, 0.18);
        }
        const pct = st.pct < 0 ? 'ERR' : st.pct + '%';
        label(ctx, pct, c[0] - (pct.length * 0.42 * 0.6) / 2, c[1], 0.42, st.pct < 0 ? PINK : '#ffffff');
        label(ctx, TXT[Math.floor(t * 2) % 4], c[0] - 1.3, c[1] - 1.45, 0.42, GREEN);
      },
    };
  }
})();
