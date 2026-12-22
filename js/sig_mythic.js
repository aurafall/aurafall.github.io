'use strict';
/* Aurafall — hand-built Mythic signatures, part one:
   Singularity, Thousand Eyes, Helios, Maelstrom, Borealis. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const lerp = A.lerp;
  const facesPath = (ctx, faces) => { ctx.beginPath(); for (const f of faces) { const q = f.pts; ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); } };

  // =====================================================================
  // SINGULARITY — you are the hole. You hang curled up tight in the air and the world falls into
  // you: solid chunks of ground, grass still on top, tear up round you, tumble, and fall in,
  // stretching out long as they get close. Light bends in toward you and photons circle you.
  // Every few seconds you crush in tighter and everything falls faster — then you rebound: a
  // flash and a shell of light, you fling yourself open, and what was falling is thrown back out.
  // =====================================================================
  {
    const PER = 8, CR = 1.0, BOUNCE = 1.25;
    const VIO = '#b48cff', VIO2 = '#7a4aff';
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const PJ = (p) => [p[0], BY(p[1], p[2])];
    const CAMV = [0, C, S], LT = nrm([-0.45, 0.4, 0.8]);
    const GRASS = ['#5fae3c', '#6cbb44', '#58a236'], DIRT = ['#7a5434', '#6e4a2c', '#86603c'];
    const ORB = [];
    for (let i = 0; i < 9; i++) ORB.push({ inc: 0.35 + (i % 3) * 0.55, node: i * 0.7, r: 1.45 + (i % 4) * 0.14, sp: 2.6 + (i % 5) * 0.4, ph: A.hash(i * 3.3) * TAU });
    const crushAt = (ct) => (ct < PER - CR ? 0.22 + 0.06 * Math.sin(ct * 2) : ct < PER ? 0.22 + 0.78 * K.ease((ct - (PER - CR)) / CR) : 0);
    function pinch(ctx, I, h, k) {
      // rings of the world drawn back in, each scaled down toward you
      const c = I.st.cc, cx = c[0], cy = BY(c[1], c[2]), R1 = 4.6, sn = K.snap(ctx, cx - R1 * 1.6, cy - R1 * 1.25, cx + R1 * 1.6, cy + R1 * 1.25);
      if (!sn) return;
      const m = sn.m, scx = m.a * cx + m.c * cy + m.e, scy = m.b * cx + m.d * cy + m.f, N = 5;
      for (let i = 0; i < N; i++) {
        const r0 = 0.9 + (i / N) * (R1 - 0.9), r1 = 0.9 + ((i + 1) / N) * (R1 - 0.9) + 0.03, q = Math.pow(1 - i / N, 1.6), sc = 1 - (0.18 + 0.4 * k) * q;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(cx, cy, r1, r1 * 0.85, 0, 0, TAU); ctx.ellipse(cx, cy, r0, r0 * 0.85, 0, 0, TAU, true); ctx.clip();
        ctx.setTransform(sc, 0, 0, sc, scx * (1 - sc), scy * (1 - sc));
        ctx.drawImage(sn.cv, 0, 0, sn.w, sn.h, sn.x, sn.y, sn.w, sn.h);
        ctx.restore();
      }
      const g = ctx.createRadialGradient(cx, cy, 0.6, cx, cy, R1);
      g.addColorStop(0, 'rgba(8,4,16,' + (0.6 + 0.25 * k) + ')'); g.addColorStop(0.4, 'rgba(20,8,40,' + (0.25 + 0.25 * k) + ')'); g.addColorStop(1, 'rgba(20,8,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, R1, R1 * 0.85, 0, 0, TAU); ctx.fill();
    }
    // a chunk of the ground: a box, grass on top, torn edges of earth round the sides
    function spawnChunk(st, h) {
      const a = Math.random() * TAU, r = A.rnd(4.6, 6.4), s = A.rnd(0.55, 0.95), x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r;
      st.ch.push({ x, y, z: h.z - s * 0.3, s, sx: s * A.rnd(0.8, 1.3), d: s * A.rnd(0.6, 1), age: 0, rise: A.rnd(0.45, 0.7), lift: A.rnd(0.6, 1.5), ax: nrm([A.rnd(-1, 1), A.rnd(-1, 1), A.rnd(-0.4, 0.4)]), ang: 0, w: A.rnd(0.6, 1.4), g: (Math.random() * 3) | 0, fly: 0, r: r, z0: h.z });
      st.holes.push({ x, y, s: s * 1.1, sx: s * 1.3, age: 0, rot: Math.random() * TAU, sd: Math.random() * 100 });
    }
    // turn a vector about an axis (Rodrigues)
    function rot(v, k, a) {
      const c = Math.cos(a), s = Math.sin(a), d = dot(k, v);
      return [v[0] * c + (k[1] * v[2] - k[2] * v[1]) * s + k[0] * d * (1 - c), v[1] * c + (k[2] * v[0] - k[0] * v[2]) * s + k[1] * d * (1 - c), v[2] * c + (k[0] * v[1] - k[1] * v[0]) * s + k[2] * d * (1 - c)];
    }
    const FACES = [[2, 1], [2, -1], [0, 1], [0, -1], [1, 1], [1, -1]];
    function chunk(ctx, q, cc) {
      const E = [rot([1, 0, 0], q.ax, q.ang), rot([0, 1, 0], q.ax, q.ang), rot([0, 0, 1], q.ax, q.ang)], hx = [q.sx / 2, q.s / 2, q.d / 2];
      // stretched long toward the middle as it gets close, thin across
      const k = q.fly ? 0 : Math.max(0, 1 - q.r / 3.2), sv = 1 + 2.8 * k * k, pq = 1 / Math.sqrt(sv), U = nrm([cc[0] - q.x, cc[1] - q.y, cc[2] - q.z]);
      const def = (v) => { const d = dot(v, U) * (sv - pq); return [v[0] * pq + U[0] * d, v[1] * pq + U[1] * d, v[2] * pq + U[2] * d]; };
      const nT = (n) => { const d = dot(n, U) * (1 / sv - 1 / pq); return [n[0] / pq + U[0] * d, n[1] / pq + U[1] * d, n[2] / pq + U[2] * d]; };
      const corner = (s) => { const o = def([E[0][0] * hx[0] * s[0] + E[1][0] * hx[1] * s[1] + E[2][0] * hx[2] * s[2], E[0][1] * hx[0] * s[0] + E[1][1] * hx[1] * s[1] + E[2][1] * hx[2] * s[2], E[0][2] * hx[0] * s[0] + E[1][2] * hx[1] * s[1] + E[2][2] * hx[2] * s[2]]); return [q.x + o[0], q.y + o[1], q.z + o[2]]; };
      const dk = Math.min(1, k * 0.8), dark = '#160c24';
      ctx.globalAlpha = q.fly ? Math.max(0, q.fly / 0.9) : Math.min(1, q.age * 6);
      ctx.lineJoin = 'round';
      for (const [ax, sg] of FACES) {
        const n0 = [E[ax][0] * sg, E[ax][1] * sg, E[ax][2] * sg], n = nrm(nT(n0));
        if (dot(n, CAMV) <= 0) continue;
        const b = (ax + 1) % 3, c = (ax + 2) % 3, S4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([pb, pc]) => { const s = [0, 0, 0]; s[ax] = sg; s[b] = pb; s[c] = pc; return s; });
        const P = S4.map((s) => PJ(corner(s))), lit = 0.35 + 0.65 * Math.max(0, dot(n, LT));
        const base = ax === 2 ? (sg > 0 ? GRASS[q.g] : '#4a3220') : DIRT[q.g];
        ctx.fillStyle = A.rgb(A.mix(A.mix('#1a1008', base, 0.45 + 0.55 * lit), dark, dk));
        ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); ctx.fill();
        // the turf: a strip of grass along the top of each side
        if (ax !== 2) {
          const top = S4.map((s) => s.slice()), T = [];
          for (const s of top) if (s[2] > 0) T.push(PJ(corner(s)));
          if (T.length === 2) {
            const lo = top.filter((s) => s[2] > 0).map((s) => { const s2 = s.slice(); s2[2] = 0.45; return PJ(corner(s2)); });
            ctx.fillStyle = A.rgb(A.mix(A.mix('#2a4a14', GRASS[q.g], 0.6 + 0.4 * lit), dark, dk));
            ctx.beginPath(); ctx.moveTo(T[0][0], T[0][1]); ctx.lineTo(T[1][0], T[1][1]); ctx.lineTo(lo[1][0], lo[1][1]); ctx.lineTo(lo[0][0], lo[0][1]); ctx.closePath(); ctx.fill();
          }
        }
        ctx.strokeStyle = 'rgba(20,12,6,0.4)'; ctx.lineWidth = 0.02;
        ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); ctx.stroke();
      }
      // a violet edge of light on it as it nears you
      if (k > 0.05) { const p = PJ([q.x, q.y, q.z]); K.add(ctx); K.glow(ctx, VIO, p[0], p[1], q.s * 1.6, 0.5 * k); K.norm(ctx); }
      ctx.globalAlpha = 1;
    }
    function chunks(ctx, I, h, front) {
      const st = I.st, cc = st.cc, bd = cc[1] * C + cc[2] * S;
      const L = st.ch.filter((q) => (q.y * C + q.z * S > bd) === front).sort((a, b) => a.y * C + a.z * S - (b.y * C + b.z * S));
      for (const q of L) chunk(ctx, q, cc);
    }
    // light from round about, bent on its way in, pouring into you
    const RAYS = [];
    for (let i = 0; i < 12; i++) RAYS.push({ a: (i / 12) * TAU + A.hash(i * 1.9) * 0.2, z: 0.6 + A.hash(i * 4.4) * 5.5, r: 6.5 + A.hash(i * 2.2) * 2.5, bend: (A.hash(i * 6.1) - 0.5) * 1.4 + 0.5, sp: 0.5 + A.hash(i * 8.3) * 0.5, col: i % 4 === 0 ? '#ffffff' : i % 2 ? '#c8a8ff' : '#8ad0ff' });
    function rays(ctx, I, h) {
      const t = I.t, st = I.st, k = st.k, rot0 = t * 0.05, c = st.cc, ex = c[0], ey = BY(c[1], c[2]);
      K.add(ctx); ctx.lineCap = 'round';
      for (const r of RAYS) {
        const a = r.a + rot0, sx = h.x + Math.cos(a) * r.r, sy = BY(h.y + Math.sin(a) * r.r * 0.8, h.z + r.z);
        const ma = a + r.bend, mr = r.r * 0.45, mx = h.x + Math.cos(ma) * mr, my = BY(h.y + Math.sin(ma) * mr * 0.8, (h.z + r.z + c[2]) * 0.5);
        const P = (u) => { const v = 1 - u; return [v * v * sx + 2 * v * u * mx + u * u * ex, v * v * sy + 2 * v * u * my + u * u * ey]; };
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, ex, ey);
        ctx.strokeStyle = A.rgb(r.col, 0.05 + 0.08 * k); ctx.lineWidth = 0.35; ctx.stroke();
        for (let j = 0; j < 1; j++) {
          const u0 = (t * r.sp * (1 + 2.5 * k) + j / 2 + r.a) % 1, u = u0 * u0, p = P(u), q = P(Math.max(0, u - 0.06 - 0.05 * u));
          ctx.strokeStyle = A.rgb(r.col, (0.3 + 0.4 * k) * (1 - u * 0.3)); ctx.lineWidth = 0.07 + 0.04 * u;
          ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
        }
      }
      ctx.lineCap = 'butt'; K.norm(ctx);
    }
    function orbit(ctx, I, h, front) {
      const t = I.t, c = I.st.cc, k = I.st.k || 0;
      K.add(ctx); ctx.lineCap = 'round';
      for (const o of ORB) {
        const sp = o.sp * (1 + k * 1.5);
        const P = (u) => { const x = Math.cos(u) * o.r, y0 = Math.sin(u) * o.r, z = y0 * Math.sin(o.inc), y = y0 * Math.cos(o.inc); const cn = Math.cos(o.node), sn = Math.sin(o.node); return [x * cn - y * sn, x * sn + y * cn, z]; };
        const u = t * sp + o.ph, p = P(u);
        if ((p[1] >= 0) !== front) continue;
        ctx.beginPath();
        for (let j = 0; j <= 8; j++) { const q = P(u - j * 0.09), sx = c[0] + q[0], sy = BY(c[1] + q[1], c[2] + q[2]); j ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); }
        ctx.strokeStyle = A.rgb(VIO, 0.5); ctx.lineWidth = 0.09; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 0.03; ctx.stroke();
        K.glow(ctx, '#e8dcff', c[0] + p[0], BY(c[1] + p[1], c[2] + p[2]), 0.35, 0.9);
      }
      ctx.lineCap = 'butt'; K.norm(ctx);
    }
    function crumbUpd(p, dt, I) { const c = I.st.cc, dx = c[0] - p.x, dy = c[1] - p.y, dz = c[2] - p.z, r = Math.hypot(dx, dy, dz) || 0.01, sp = 2 + 6 / (r + 0.3); p.x += (dx / r) * sp * dt; p.y += (dy / r) * sp * dt; p.z += (dz / r) * sp * dt; if (r < 0.4) p.age = p.life; }
    function crumbDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(p.c, a); ctx.fillRect(bx - p.sz, by - p.sz, p.sz * 2, p.sz * 2); }
    // ---- what fills the space round you, as particle layers: violet gas and bent light drawn in on
    // a spiral from all round, far stars torn loose and falling in, a ring of lensed light that
    // always faces you, rings of spacetime closing on you, photons on long trails, grit sucked in,
    // and at each rebound a burst of sparks and a shell of light thrown out
    const SV = A.FX.V, SCC = (I) => I.st.cc, SCR = SV.plane([0.12, C, S]), SCR2 = SV.plane([-0.2, C, S]), SHZ = SV.plane([0, 0, 1]);
    const sgVfx = () => [
      { kind: 'glow', side: -1, at: SCC, r: 7.5, sy: 0.9, color: '#4a1e9a', alpha: 0.16 },
      { lo: 1, at: SCC, shape: { k: 'shell', r: 9.5, r0: 6, fz: 0.55 }, rate: 6, prewarm: 3, life: [2.4, 3.2], speed: 0.5, dir: 'tan', attract: { to: SCC, k: 2.2, swirl: 2.8, kill: 1.2 }, tex: 'nebula', size: [2.2, 1.6, 0.4], alpha: [0, 0.32, 0.2], pick: ['#6a2ad0', '#3a1890', '#a060ff'] },
      { at: SCC, shape: { k: 'shell', r: 11, r0: 7, fz: 0.7 }, rate: 26, life: [1.2, 1.8], attract: { to: SCC, k: 4, swirl: 3.2, kill: 0.7 }, tex: 'streak', stretch: 0.14, maxLen: 1.8, size: [0.03, 0.06, 0.08], alpha: [0, 0.6, 1], color: ['#c8b0ff', '#ffffff'] },
      { at: SCC, shape: { k: 'shell', r: 15, r0: 11, fz: 0.6 }, rate: 10, prewarm: 3, life: [3, 4], attract: { to: SCC, k: 1.6, swirl: 1.2, kill: 1 }, tex: 'star', size: [0.14, 0.22, 0.05], alpha: [0, 1, 0.6], color: ['#ffffff', '#c8b0ff'] },
      { kind: 'band', at: SCC, axis: () => SCR, r: 2.9, width: 0.05, glow: 5, color: '#d8c8ff', alpha: 0.5 },
      { kind: 'band', at: SCC, axis: () => SCR2, r: 3.7, width: 0.03, glow: 4, color: '#8a5aff', alpha: 0.32 },
      { kind: 'ring', at: SCC, every: [0.9, 1.3], life: 1.6, axis: () => SHZ, r: [9, 1.2], alpha: [0, 0.35, 0.6], width: [0.04, 0.09], color: ['#6a3ad0', '#e8dcff'] },
      { kind: 'orbit', at: SCC, n: 3, r: [4.4, 5.2, 6], tilts: [0.4, -0.6, 1.1], yaws: [0, 2, 4], speed: 1.3, speeds: [1, -0.8, 1.15], body: { tex: 'glow', size: 0.45, color: '#ffffff' }, trail: { time: 0.9, width: [0.12, 0], color: ['#ffffff', '#b48cff', '#4a1e9a'], alpha: [0.9, 0] } },
      { at: SCC, shape: { k: 'shell', r: 8, r0: 3 }, rate: 22, life: [1, 1.6], attract: { to: SCC, k: 5, swirl: 2, kill: 0.5 }, tex: 'dust', size: [0.05, 0.04], alpha: [0, 1, 0.8], color: ['#e8dcff', '#8a6ab0'] },
      { at: SCC, shape: { k: 'sphere', r: 0.8 }, when: (I) => (I.st.reb > 0.9 ? 1 : 0), rate: 300, life: [0.6, 1.1], speed: [7, 12], drag: 2.5, tex: 'spark', stretch: 0.1, maxLen: 1.6, size: [0.12, 0.08, 0], alpha: [1, 1, 0], color: ['#ffffff', '#b48cff'] },
      { kind: 'ring', at: SCC, fire: (I) => { const s = I.st, f = s.reb > 0.9 && !s.rf1; s.rf1 = s.reb > 0.9; return f; }, life: 1.1, axis: () => SCR, r: [1, 11], alpha: [0.9, 0], width: [0.3, 0.05], color: ['#ffffff', '#8a5aff'] },
    ];
    SIG.singularity = {
      plateZ: 9.6,
      vfx: sgVfx,
      reach: { rx: 16, up: 18, dn: 10 },
      view: { k: 0.6, y: -3.2 },
      init(I, st) { st.ct = 0; st.k = 0.22; st.reb = 0; st.eat = 0; st.ch = []; st.holes = []; st.sp = 0; st.cc = [0, 0, 0]; },
      tint() { return { c: [44, 24, 76], k: 0.56, e: 0.04, ol: 2.0 }; },
      light(I) { return { r: 9 + 4 * (I.st.reb || 0), c: VIO, f: 0.6 + 0.8 * (I.st.reb || 0) }; },
      // the crush pulls you tighter; the rebound throws you wide open for a moment
      pose(I) {
        const st = I.st, cur = (I.mant && I.mant.cur) || {}, tg = Math.max(0, (st.k - 0.3) / 0.7), ro = st.reb > 0 ? Math.pow(st.reb, 0.6) : 0;
        if (tg < 0.01 && ro < 0.01) return {};
        const P = {};
        const keys = { lean: [0.95, -0.3], look: [-0.85, 0.5], legL: [1.75, -0.1], legR: [1.7, -0.1], legLside: [0.03, 0.6], legRside: [-0.03, -0.6], armL: [0.75, 0.25], armR: [0.75, 0.25], armLside: [-1.35, 1.55], armRside: [1.35, -1.55] };
        for (const k in keys) { const c = cur[k] || 0, a = c + (keys[k][0] - c) * tg; P[k] = a + (keys[k][1] - a) * ro; }
        return P;
      },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt;
        st.cc = K.chest(h, 0.35, -0.35);
        if (st.ct >= PER) {
          st.ct -= PER; st.reb = 1; I.glitchAmt = Math.max(I.glitchAmt, 0.3);
          // the rebound throws everything falling back out
          for (const q of st.ch) { const dx = q.x - st.cc[0], dy = q.y - st.cc[1], r = Math.hypot(dx, dy) || 0.01; q.fly = 0.9; q.vx = (dx / r) * 9; q.vy = (dy / r) * 9; q.vz = 3; }
        }
        st.reb = Math.max(0, st.reb - dt / BOUNCE);
        st.k = crushAt(st.ct);
        st.eat = Math.max(0, st.eat - dt * 2);
        // tear up more of the ground
        st.sp -= dt * (1 + 2.2 * st.k) * (st.reb > 0.5 ? 0 : 1);
        if (st.sp <= 0 && st.ch.length < 14 * I.q) { st.sp = 0.45; spawnChunk(st, h); }
        const cc = st.cc;
        for (const q of st.ch) {
          q.age += dt;
          if (q.fly) { q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= 7 * dt; q.ang += dt * q.w * 6; q.fly -= dt; if (q.fly <= 0) q.dead = 1; continue; }
          const dx = cc[0] - q.x, dy = cc[1] - q.y, dz = cc[2] - q.z, r = Math.hypot(dx, dy, dz) || 0.01;
          q.r = r;
          if (q.age < q.rise) { q.z = q.z0 - q.s * 0.3 + K.ease(q.age / q.rise) * q.lift; q.ang += dt * q.w * 0.8; continue; }
          const sp = (1.1 + 7.5 / (r + 0.35)) * (1 + 1.6 * st.k);
          q.x += (dx / r) * sp * dt; q.y += (dy / r) * sp * dt; q.z += (dz / r) * sp * dt;
          q.ang += dt * q.w * (1 + 5 / (r + 0.4));
          if (r < 0.5) { q.dead = 1; st.eat = Math.min(1, st.eat + 0.2); }
          else if (Math.random() < dt * 3 * I.q && !h.preview) I.add({ x: q.x, y: q.y, z: q.z, life: 1.5, sz: A.rnd(0.04, 0.08), c: Math.random() < 0.5 ? DIRT[q.g] : GRASS[q.g], upd: crumbUpd, draw: crumbDraw });
        }
        st.ch = st.ch.filter((q) => !q.dead);
        for (const o of st.holes) o.age += dt;
        st.holes = st.holes.filter((o) => o.age < 3);
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, k = st.k;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // where the ground was torn out
        for (const o of st.holes) {
          const f = o.age < 0.2 ? o.age / 0.2 : 1 - Math.max(0, (o.age - 1.8) / 1.2), rng = K.rng(o.sd + 1);
          ctx.save(); ctx.translate(o.x - h.x, o.y - h.y); ctx.rotate(o.rot);
          ctx.beginPath();
          for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = 0.75 + rng() * 0.3, x = Math.cos(a) * o.sx * 0.5 * r, y = Math.sin(a) * o.s * 0.5 * r; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
          ctx.closePath();
          ctx.fillStyle = A.rgb('#3a2414', 0.7 * f); ctx.fill();
          ctx.strokeStyle = A.rgb('#7a5434', 0.7 * f); ctx.lineWidth = 0.06; ctx.stroke();
          ctx.restore();
        }
        // rings falling inward along the floor
        for (let i = 0; i < 4; i++) {
          const u = 1 - ((t * (0.3 + 0.5 * k) + i / 4) % 1), r = 0.8 + u * 2.6;
          ctx.strokeStyle = A.rgb(i % 2 ? VIO : '#e8dcff', 0.4 * (1 - u) + 0.05); ctx.lineWidth = 0.05 + 0.08 * (1 - u);
          ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        }
        if (st.reb > 0) {
          const e = 1 - st.reb, r = 1 + K.ease(e) * 9;
          K.add(ctx);
          for (const [w, col, al] of [[1.2, VIO2, 0.35], [0.45, VIO, 0.6], [0.1, '#ffffff', 0.9]]) { ctx.strokeStyle = A.rgb(col, al * st.reb); ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
          K.norm(ctx);
        }
        ctx.restore();
      },
      solidBack(ctx, I, h) { chunks(ctx, I, h, false); },
      solidFront(ctx, I, h) { chunks(ctx, I, h, true); },
      back(ctx, I, h) {
        const st = I.st;
        if (!h.preview && I.q >= 0.7) pinch(ctx, I, h, st.k);
        rays(ctx, I, h);
        orbit(ctx, I, h, false);
      },
      front(ctx, I, h) { orbit(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st, t = I.t, k = st.k, c = st.cc, cx = c[0], cy = BY(c[1], c[2]);
        // the rim of light round the dark that is you
        if (h.faces && h.faces.length) { K.add(ctx); facesPath(ctx, h.faces); ctx.fillStyle = A.rgb(VIO2, 0.06 + 0.12 * k + st.eat * 0.2); ctx.fill(); K.norm(ctx); }
        K.add(ctx);
        K.glow(ctx, VIO, cx, cy, 2.2 + k * 1.4, 0.22 + 0.28 * k + st.eat * 0.4);
        if (k > 0.3) {
          ctx.lineCap = 'round';
          for (let i = 0; i < 24; i++) {
            const a = (i / 24) * TAU + t * 0.3, ph = (t * 2.4 + A.hash(i * 7.7)) % 1, r0 = 6 * (1 - ph) + 0.8, r1 = r0 + 1.3 * (k - 0.3);
            ctx.strokeStyle = A.rgb(i % 3 ? VIO : '#ffffff', (k - 0.3) * 0.85 * ph); ctx.lineWidth = 0.07;
            ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.8); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.8); ctx.stroke();
          }
          ctx.lineCap = 'butt';
        }
        if (st.reb > 0) {
          const e = 1 - st.reb, r = 0.8 + K.ease(e) * 8;
          for (const [w, col, al] of [[0.8, VIO2, 0.3], [0.22, VIO, 0.6], [0.06, '#ffffff', 0.9]]) { ctx.strokeStyle = A.rgb(col, al * st.reb); ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.9, 0, 0, TAU); ctx.stroke(); }
          K.glow(ctx, '#ffffff', cx, cy, 2 + e * 6, st.reb * st.reb * 0.85);
          ctx.fillStyle = A.rgb('#ffffff', st.reb); K.flare(ctx, cx, cy, 2.4 + e * 4, 0.05, 0.4); ctx.fill();
        }
        K.norm(ctx);
      },
    };
  }

  // =====================================================================
  // THOUSAND EYES — you covered your own, so they opened for you. Nine of them fly round you on
  // three crossing tracks, wet and shot with blood, trailing light, and they look wherever you go.
  // The rest have no bodies: slits of light that open on the empty air, find you, and shut. What
  // lets them in comes off you like smoke.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V, NE = 9;
    const IR = [[[60, 10, 110], [170, 70, 255], [240, 190, 255]], [[120, 20, 60], [255, 70, 130], [255, 210, 190]], [[10, 70, 90], [40, 210, 220], [210, 255, 230]], [[130, 70, 0], [255, 180, 40], [255, 246, 170]], [[30, 30, 130], [90, 130, 255], [210, 230, 255]]];
    // an iris: fibres running in to the pupil, a dark rim, a ring of another colour close in
    const IRIS = (n) => F.tex('teiris' + n, 150, 150, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return null; const a = Math.atan2(y, x), cx = Math.cos(a), cy = Math.sin(a), f = F.ridge(cx * 7 + 9, cy * 7 + 9, r * 1.6 + n * 3, 3), c = F.fbm(cx * 2.4 + 5, cy * 2.4 + 5, r * 3 + n, 3), pr = 0.36 + 0.03 * F.noise(cx * 5 + 4, cy * 5, 2), P = IR[n], q = cl((r - pr) / (1 - pr)), k = cl(0.2 + 1.1 * f * (0.6 + 0.6 * c) + 0.35 * cl(1 - q * 3.2)), m = k < 0.5 ? [P[0], P[1], k * 2] : [P[1], P[2], k * 2 - 1], l = cl((r - pr) * 26) * (1 - 0.82 * cl((r - 0.8) / 0.2)); return [0, 1, 2].map((j) => (m[0][j] + (m[1][j] - m[0][j]) * m[2]) * l + 3).concat(cl((1 - r) * 34)); });
    // the white of it: wet, veined from the back, in shadow underneath
    const BALL = (n) => F.canvas('teball' + n, 170, 170, (g) => {
      const r = K.rng(30 + n), q = g.createRadialGradient(70, 60, 6, 85, 85, 82); q.addColorStop(0, '#ffffff'); q.addColorStop(0.45, '#f4e8f4'); q.addColorStop(0.75, '#c8a0cc'); q.addColorStop(0.93, '#6a3a82'); q.addColorStop(1, '#2a0e40'); g.fillStyle = q; g.beginPath(); g.arc(85, 85, 82, 0, TAU); g.fill(); g.save(); g.clip(); g.lineCap = 'round';
      const vein = (x, y, a, l, w) => { for (let k = 0; k < l; k++) { const nx = x + Math.cos(a) * 5, ny = y + Math.sin(a) * 5; g.strokeStyle = `rgba(${200 - 40 * r() | 0},24,${70 + 40 * r() | 0},${0.35 + 0.35 * r()})`; g.lineWidth = w * (1 - k / l) + 0.3; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny; a += (r() - 0.5) * 0.9; if (w > 0.8 && r() < 0.22) vein(x, y, a + (r() - 0.5) * 1.8, l * 0.5, w * 0.55); } }; for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU + r() * 0.4; vein(85 + Math.cos(a) * 82, 85 + Math.sin(a) * 82, a + Math.PI + (r() - 0.5) * 0.7, 6 + r() * 6, 1.8); } g.restore();
    });
    // one eye. g: where it looks (screen x, y, and how much toward you); b: how far shut
    function eye(ctx, x, y, r, g, b, n, pup, rot = 0) {
      ctx.save(); ctx.translate(x, y); if (b < 0.98) { ctx.drawImage(BALL(n % 3), -r, -r, r * 2, r * 2); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 0.97, 0, TAU); ctx.clip(); const d = Math.hypot(g[0], g[1]), f = Math.sqrt(Math.max(0.12, 1 - d * d)), R = r * 0.6; ctx.translate(g[0] * r * 0.8, g[1] * r * 0.8); ctx.rotate(Math.atan2(g[1], g[0])); ctx.scale(f, 1); ctx.fillStyle = 'rgba(30,4,50,0.4)'; ctx.beginPath(); ctx.arc(0, 0, R * 1.09, 0, TAU); ctx.fill(); ctx.drawImage(IRIS(n % 5), -R, -R, R * 2, R * 2); ctx.fillStyle = '#05010a'; ctx.beginPath(); ctx.arc(0, 0, R * 0.4 * pup, 0, TAU); ctx.fill(); ctx.restore(); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.ellipse(-r * 0.3 + g[0] * r * 0.25, -r * 0.36 + g[1] * r * 0.25, r * 0.17, r * 0.11, -0.6, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(r * 0.3, r * 0.34, r * 0.06, 0, TAU); ctx.fill(); }
      // the lids
      ctx.rotate(rot); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 1.04, 0, TAU); ctx.clip(); const lid = (s, k) => { const y0 = -r * 1.1 * s, yk = s * (-r * 1.05 + r * 2.1 * k); ctx.beginPath(); ctx.moveTo(-r * 1.2, y0); ctx.lineTo(r * 1.2, y0); ctx.lineTo(r * 1.2, s * r * 0.1); ctx.quadraticCurveTo(0, yk * 2 - s * r * 0.1, -r * 1.2, s * r * 0.1); ctx.closePath(); const q = ctx.createLinearGradient(0, y0, 0, yk); q.addColorStop(0, '#2c0e42'); q.addColorStop(0.7, '#7a3a9e'); q.addColorStop(1, '#c48ae0'); ctx.fillStyle = q; ctx.fill(); ctx.strokeStyle = 'rgba(40,8,60,0.7)'; ctx.lineWidth = r * 0.04; ctx.stroke(); }; lid(1, 0.13 + 0.44 * b); lid(-1, 0.07 + 0.42 * b); ctx.restore(); ctx.strokeStyle = 'rgba(40,8,60,0.6)'; ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.arc(0, 0, r * 1.0, 0, TAU); ctx.stroke(); ctx.restore();
    }
    V.def('eyelet', (g, c, v, N) => { const m = N / 2; g.fillStyle = V.rgba(V.hot(c, 0.75), 1); g.beginPath(); g.moveTo(N * 0.06, m); g.quadraticCurveTo(m, N * 0.08, N * 0.94, m); g.quadraticCurveTo(m, N * 0.92, N * 0.06, m); g.fill(); g.fillStyle = V.rgba(c, 1); g.beginPath(); g.arc(m, m, N * 0.19, 0, TAU); g.fill(); g.fillStyle = '#0a0212'; g.beginPath(); g.ellipse(m, m, N * 0.06, N * 0.15, 0, 0, TAU); g.fill(); });
    // three tracks, three eyes on each
    const TRK = [{ r: 6.6, tl: 0.3, yw: 0.4, z: 3.4, w: 0.9 }, { r: 5.7, tl: 0.95, yw: 1.5, z: 5.6, w: -1.05 }, { r: 6.1, tl: -0.85, yw: -0.5, z: 6.2, w: 1.0 }];
    const EY = Array.from({ length: NE }, (_, i) => ({ k: TRK[i % 3], a: ((i / 3) | 0) * (TAU / 3) + (i % 3) * 0.7, r: 0.46 + 0.3 * A.hash(i * 5.7 + 1), n: i, bt: 1 + 5 * A.hash(i * 9.1) }));
    const place = (I, h, e) => { const k = e.k, a = e.a + I.t * k.w, R = k.r * (0.35 + 0.65 * I.st.up), x = Math.cos(a) * R, y = Math.sin(a) * R * Math.cos(k.tl) * 0.86, z = Math.sin(a) * R * Math.sin(k.tl), c = Math.cos(k.yw + I.t * 0.12), s = Math.sin(k.yw + I.t * 0.12); return [h.x + x * c - y * s, h.y + (x * s + y * c) * 0.86, Math.max(h.z + e.r, h.z + k.z + z + 0.25 * Math.sin(I.t * 1.3 + e.n))]; };
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], EP = (i) => (I) => I.st.P[i], EV = Math.PI, PUR = ['#ffd0ff', '#c860ff', '#7a24ff', '#3410a8'];
    // ---- the pieces its effects are made of
    {
      const V = A.FX.V;
      V.def('weep', (g, c, v, N) => { const m = N / 2, q = g.createLinearGradient(0, 0, N, 0); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(1, V.rgba(V.hot(c, 0.2), 0.95)); g.fillStyle = q; g.beginPath(); g.moveTo(0, m); g.quadraticCurveTo(N * 0.6, m - N * 0.04, N * 0.74, m - N * 0.15); g.arc(N * 0.82, m, N * 0.17, -2.1, 2.1); g.quadraticCurveTo(N * 0.6, m + N * 0.04, 0, m); g.fill(); g.fillStyle = V.rgba([20, 4, 30], 0.9); g.beginPath(); g.ellipse(N * 0.83, m, N * 0.03, N * 0.1, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(N * 0.88, m - N * 0.06, N * 0.03, 0, TAU); g.fill(); });
      const lash = (g, s, k, c, w = 0.13) => { for (const [q, al, h] of [[1.9, 0.28, 0], [1, 1, 0.45]]) { g.fillStyle = V.rgba(V.hot(c, h), al * k); g.beginPath(); g.moveTo(-s, -s * w * q); g.quadraticCurveTo(s * 0.3, -s * w * q, s, s * 0.62); g.quadraticCurveTo(s * 0.1, s * w * q, -s, s * w * q); g.closePath(); g.fill(); } };
      // a lid, all lashes
      V.lay('lashes', (g, s, k, c, i) => lash(g, s * (i & 1 ? 0.7 : 1), k, c, 0.09), { n: 40, r0: 0.72, s0: 0.24, sj: 0.3, out: 1, size: 288 });
      V.def('iris', (g, c, v, N) => { const m = N / 2, r = K.rng(6 + v * 8); g.translate(m, m); for (let i = 0; i < 150; i++) { const a = (i / 150) * TAU + (r() - 0.5) * 0.05, r0 = m * (0.36 + 0.05 * r()), r1 = m * (0.6 + 0.34 * r()); const q = g.createLinearGradient(Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * r1, Math.sin(a) * r1); q.addColorStop(0, V.rgba(V.hot(c, 0.75), 0.95)); q.addColorStop(0.5, V.rgba(i % 3 ? c : [255, 110, 200], 0.75)); q.addColorStop(1, V.rgba(c, 0)); g.strokeStyle = q; g.lineWidth = 0.8 + 1.7 * r(); g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.quadraticCurveTo(Math.cos(a + 0.05) * (r0 + r1) / 2, Math.sin(a + 0.05) * (r0 + r1) / 2, Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); } V.lit(g, c, 1.6, 1, (q) => q.arc(0, 0, m * 0.36, 0, TAU)); V.lit(g, c, 2.2, 0.8, (q) => q.arc(0, 0, m * 0.94, 0, TAU)); }, { vars: 2, size: 300 });
      V.def('vein', (g, c, v, N) => { const r = K.rng(12 + v * 7); g.lineCap = 'round'; const go = (x, y, a, w, n) => { const P = [[x, y]]; for (let i = 0; i < n; i++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * N * 0.055; y += Math.sin(a) * N * 0.055; P.push([x, y]); if (w > 0.8 && r() < 0.42) go(x, y, a + (r() < 0.5 ? -0.8 : 0.8), w * 0.55, n - i - 1); } V.lit(g, c, w, 0.4 + 0.3 * w, (q) => P.forEach((p) => q.lineTo(...p))); }; for (let k = 0; k < 3; k++) go(N / 2, N / 2, k * 2.1 + r(), 2, 8); }, { vars: 3, size: 128 });
      V.def('lashlet', (g, c, v, N) => { g.translate(N / 2, N * 0.5); g.rotate(-Math.PI / 2 + (v ? 0.25 : -0.25)); if (v) g.scale(1, -1); lash(g, N * 0.46, 1, c, 0.13); }, { vars: 2 });
      V.band('veins', 12, (g, w, N, c, i) => { const f = (k) => Math.sin(((i + k) / 12) * TAU) * N * 0.12 + Math.sin(((i + k) / 12) * TAU * 3) * N * 0.045; V.lit(g, c, N * (0.055 + 0.02 * Math.sin((i / 12) * TAU * 2)), 1, (q) => { q.moveTo(-w / 2, f(0)); q.lineTo(w / 2, f(1)); }); if (i % 3 === 1) { const d = i % 2 ? 1 : -1; V.lit(g, c, N * 0.022, 0.85, (q) => { q.moveTo(0, f(0.5)); q.quadraticCurveTo(w * 1.1, f(0.5) + d * N * 0.1, w * 1.7, f(0.5) + d * N * 0.3); }); } }, { size: 160 });
    }
    const teVfx = () => [
      // what comes off you
      { solid: 1, add: 0, side: -1, at: B(2.4), shape: { k: 'body', parts: ['torso', 'armL', 'armR', 'legL', 'legR'] }, rate: 9, prewarm: 2, life: [1.7, 2.6], speed: [0.5, 1.2], dir: 'up', spread: 0.8, orbit: 0.5, tex: 'billow', size: [0.7, 1.6, 2.2], sj: [0.7, 1.25], alpha: [0, 0.8, 0.6, 0], color: ['#5a1e9a', '#43147c', '#260a52'], rot: [0, TAU], spin: [-0.7, 0.7] },
      { lo: 1, kind: 'glow', side: -1, at: B(4), r: 6.4, color: '#7a1aff', alpha: 0.26, pulse: [0.06, 2.1] },
      // the tracks of the nine
      ...EY.map((e, i) => ({ kind: 'trail', ribbon: 1, tex: 'veins', tile: 3, at: EP(i), time: 1.0, width: [e.r * 0.7, e.r * 0.85, e.r * 0.45, 0], color: [PUR[1], '#b044ff', i % 3 === 1 ? '#ff3a9a' : PUR[2], PUR[3]], alpha: [0.75, 0.6, 0.3, 0] })),
      // cords of light that hold three of them to your back
      ...[0, 4, 8].map((n, i) => ({ kind: 'beam', tex: 'veins', tile: 2.6, scroll: 3.4, seg: 12, from: (I, h) => K.chest(h, -0.5, 0.4), to: EP(n), mid: (I, h, a, b) => [(a[0] + b[0]) / 2 + 1.5 * Math.sin(I.t * 1.7 + i * 2), (a[1] + b[1]) / 2 - 0.8, (a[2] + b[2]) / 2 + 1.8 + 0.9 * Math.sin(I.t * 2.1 + i)], width: [1.1, 0.8, 0.45], color: ['#d050ff', '#8a24ff'], alpha: [0.8, 0.75, 0.6] })),
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const st = I.st; if (!st.P) return; for (let i = 0; i < NE; i++) { const p = st.P[i]; if (p[1] >= h.y !== (pass === 'solidFront')) continue; eye(ctx, p[0], BY(p[1], p[2]), EY[i].r * st.up, st.E[i].g, st.E[i].b, EY[i].n, 1.05, 0.2 * Math.sin(i * 2.3)); } } },
      ...EY.map((e, i) => ({ kind: 'glow', at: EP(i), r: e.r * 2.3, color: i % 3 === 1 ? '#ff5ab0' : '#a850ff', alpha: 0.24 })),
      // the ones with no bodies
      { local: 1, at: B(5), shape: { k: 'shell', r: 7, r0: 3.4, fz: 0.9 }, rate: 12, prewarm: 2, life: [1.3, 2.3], speed: [0.1, 0.5], dir: 'up', tex: 'slit', size: [0.62, 0.7, 0.62], sj: [0.55, 1.7], alpha: [1, 1, 1], pick: ['#b05aff', '#ff4a9a', '#7a7aff', '#ffa040', '#d07aff'], rot: [-0.25, 0.25] },
      // electricity: over your skin, and jumping from eye to eye
      { kind: 'arc', n: 1, every: [0.25, 0.8], life: 0.24, jag: 0.55, seg: 9, ends: (I) => { const a = Math.floor(Math.random() * NE); return [I.st.P[a], I.st.P[(a + 1 + Math.floor(Math.random() * 3)) % NE]]; }, width: [0.12, 0.05], color: ['#ffffff', '#c070ff'], alpha: 1 },
      // they weep
      { at: (I) => I.st.P[(Math.random() * NE) | 0], shape: { k: 'point' }, rate: 7, life: [0.8, 1.2], speed: [0, 0.3], dir: 'down', acc: [0, 0, -8], tex: 'weep', stretch: 0.14, maxLen: 0.9, size: [0.08, 0.1, 0.06], alpha: [0, 1, 1, 0], pick: ['#ff70c0', '#c080ff'] },
      // where you walk, they open under you
      { at: B(0.06), shape: { k: 'disk', r: 2.2 }, flat: [0, 0.01], yaw: 0, rate: 6, life: [1.4, 2.2], tex: 'slit', size: [0.8, 0.95, 0.8], sj: [0.6, 1.3], alpha: [1, 1, 1], pick: ['#b05aff', '#ff4a9a'], when: (I) => I.st.mv },
      // one great eye keeps trying to open round you: its lashes, and on the ground its iris
      { lo: 2, local: 1, at: B(3), flat: [0.05, 0.62], rate: 0.6, prewarm: 4, life: [2.6, 3.6], tex: 'lashes', size: [1.6, 5, 5.8, 6], alpha: [0, 0.95, 0.7, 0], spin: [-0.35, 0.35], rot: [0, TAU], pick: ['#c060ff', '#ff5ac0', '#8a4aff'] },
      { lo: 2, local: 1, at: B(0.08), flat: [0, 0], rate: 0.55, prewarm: 3, life: [2.6, 3.2], tex: 'iris', size: [0.6, 4.8, 6, 6.2], alpha: [0, 0.9, 0.7, 0], spin: [0.15, 0.35], rot: [0, TAU], pick: ['#a040ff', '#7a3aff'] },
      // veins come up in the air, and on you; lashes fall upward
      { local: 1, at: B(4.6), shape: { k: 'shell', r: 5.8, r0: 3 }, rate: 4.4, prewarm: 1, life: [0.7, 1.3], tex: 'vein', size: [0.7, 1.5, 1.6], sj: [0.6, 1.3], alpha: [0, 0.95, 0.7, 0], pick: ['#ff5ac0', '#c060ff'], rot: [0, TAU] },
      { at: B(3), shape: { k: 'body' }, rate: 7, life: [0.35, 0.7], tex: 'vein', size: [0.6, 1.1, 1.15], sj: [0.7, 1.3], alpha: [0, 1, 0.8, 0], pick: ['#ff5ac0', '#d890ff'], rot: [0, TAU] },
      { at: B(3), shape: { k: 'body' }, rate: 17, life: [0.7, 1.3], speed: [0.8, 2.2], dir: 'up', spread: 0.4, tex: 'lashlet', size: [0.1, 0.42, 0.3], sj: [0.6, 1.4], alpha: [0, 1, 0.7, 0], pick: ['#d070ff', '#9a34ff', '#ff70d0'], rot: [-0.5, 0.5], spin: [-0.8, 0.8] },
      { at: B(0.2), shape: { k: 'cyl', r: 5.6, r0: 1, h: 3 }, rate: 24, prewarm: 2, life: [1.4, 2.6], speed: [0.8, 2.4], dir: 'up', orbit: 0.4, tex: 'lashlet', size: [0.08, 0.34, 0.2], sj: [0.6, 1.5], alpha: [0, 0.95, 0], pick: ['#d890ff', '#8a4aff', '#ff90d8'], rot: [-0.7, 0.7], spin: [-1, 1] },
    ];
    SIG.thousandeyes = {
      vfx: teVfx,
      soft: 1,
      reach: { rx: 8.5, up: 20, dn: 6.5, mv: 5 },
      plateZ: 17,
      view: { k: 0.62, y: -3.2 },
      init(I, st) { st.up = 0; st.age = 0; st.mv = 0; st.vx = 0; st.vy = 0; st.look = [0, 0.3]; st.lt = 0; st.P = EY.map(() => [0, 0, 0]); st.E = EY.map((e) => ({ g: [0, 0], b: 0, bt: e.bt })); },
      tint() { return { c: [150, 96, 220], k: 0.55, e: 0.05, ol: 1.5 }; },
      light() { return { r: 13, c: '#a860ff', f: 0.8, g: 0.55 }; },
      update(I, dt, h) {
        const st = I.st, k = Math.min(1, dt * 6), mv = (h.moving || 0) > 0.12; st.age += dt; st.up = K.ease(Math.min(1, st.age / 0.9)); st.mv += ((mv ? 1 : 0) - st.mv) * k;
        if (st.lx !== undefined && dt > 0) { st.vx += (Math.max(-9, Math.min(9, (h.x - st.lx) / dt)) - st.vx) * k; st.vy += (Math.max(-9, Math.min(9, (h.y - st.ly) / dt)) - st.vy) * k; } st.lx = h.x; st.ly = h.y;
        // they look where you are going; standing, about them, and often at you
        st.lt -= dt; if (st.lt <= 0) { st.lt = A.rnd(0.7, 2); st.look = Math.random() < 0.5 ? null : [A.rnd(-0.55, 0.55), A.rnd(-0.35, 0.5)]; } const sp = Math.hypot(st.vx, st.vy) || 1, T = mv ? [(st.vx / sp) * 0.6, (st.vy / sp) * 0.5] : st.look, kk = Math.min(1, dt * 13);
        EY.forEach((e, i) => { const p = (st.P[i] = place(I, h, e)), q = st.E[i]; q.bt -= dt; if (q.bt < 0) { const u = -q.bt / 0.24; q.b = u < 1 ? Math.sin(EV * u) : 0; if (u >= 1) q.bt = A.rnd(1.6, 5); } else q.b = 0; let G = T; if (!G) { const dx = h.x - p[0], dy = BY(h.y, h.z + 3) - BY(p[1], p[2]), l = Math.hypot(dx, dy) || 1; G = [(dx / l) * 0.6, (dy / l) * 0.6]; } q.g = [q.g[0] + (G[0] - q.g[0]) * kk, q.g[1] + (G[1] - q.g[1]) * kk]; });
      },
      ground(ctx, I, h) { ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx); K.glow(ctx, '#8a2aff', 0, 0, 5.6, 0.55); K.norm(ctx); ctx.restore(); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // HELIOS — you wear the sun. It burns behind your head in a wheel of dark bronze rays, straight ones
  // and wavy ones, the way it was always drawn; loops of fire stand up off it, and its light comes down
  // past you in shafts. Everything else is a sunflower: they spring up round you and turn their faces
  // to follow you, the seeds of one are laid out in light under your feet, its petals blow round you
  // in a belt, and two small suns climb and fall on the figure of eight the real one makes in a year.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V, SR = 1.78, PER = 9, NB = 16, CAM = [0, C, S], HPL = V.plane(CAM);
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const GOLD = '#ffd23a';
    // high behind your head, and always behind you in depth whichever way you face
    const centre = (h) => { const d = K.dirs(h); return [h.x - d.fx * 1.2, h.y - 1 - 0.6 * Math.max(0, d.fy), h.bz + 8.3]; };
    // sunflowers, fixed to the ground where they sprang up
    const FC = 1.2, FR = 5;
    function flowers(st, h, dt) {
      const M = st.fl, x0 = Math.floor((h.x - FR) / FC), x1 = Math.floor((h.x + FR) / FC), y0 = Math.floor((h.y - FR) / FC), y1 = Math.floor((h.y + FR) / FC);
      for (const v of M.values()) v.seen = 0;
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
        const hs = A.hash(gx * 41.3 + gy * 17.9);
        if (hs > 0.55) continue;
        const fx = (gx + 0.2 + 0.6 * A.hash(gx * 2.3 + gy * 5.1)) * FC, fy = (gy + 0.2 + 0.6 * A.hash(gx * 8.9 + gy * 3.7)) * FC;
        const d = Math.hypot(fx - h.x, fy - h.y);
        if (d > FR || d < 1.7 || fy - h.y > 0.9 + Math.abs(fx - h.x) * 0.3) continue;
        const key = gx * 100003 + gy;
        let v = M.get(key);
        if (!v) { v = { x: fx, y: fy, g: 0, w: 0, hs, del: hs * 0.9 + d * 0.05 }; M.set(key, v); }
        v.seen = 1;
      }
      for (const [key, v] of M) {
        if (v.seen) { if (v.del > 0) v.del -= dt; else v.g = Math.min(1, v.g + dt * 1.8); v.w = Math.max(0, v.w - dt * 2); }
        else { v.w = Math.min(1, v.w + dt * 0.9); if (v.w >= 1) v.g -= dt * 0.8; if (v.g <= 0) M.delete(key); }
      }
    }
    // a sunflower: a real stem, and a head with thickness that turns to face you
    function flower(ctx, I, h, v) {
      const st = I.st, t = I.t, gk = K.ease(v.g), bloom = 1 + 0.25 * st.f;
      if (gk < 0.02) return;
      const z0 = h.z, hgt = (1.5 + v.hs * 2.4) * gk * (1 - 0.3 * v.w);
      let dx = h.x - v.x, dy = h.y - v.y; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
      const sway = Math.sin(t * 1.6 + v.hs * 20) * 0.06;
      const hx = v.x + dx * 0.25 * gk + sway, hy = v.y + dy * 0.25 * gk, hz = z0 + hgt - v.w * 0.35;
      const bx = v.x, by = BY(v.y, z0), tx = hx, ty = BY(hy, hz);
      ctx.strokeStyle = v.w > 0.5 ? '#5a6a22' : '#2f7a24'; ctx.lineWidth = 0.13; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx - sway * 2, (by + ty) / 2, tx, ty); ctx.stroke();
      ctx.strokeStyle = 'rgba(140,210,90,0.5)'; ctx.lineWidth = 0.04; ctx.stroke(); ctx.lineCap = 'butt';
      // leaves, each a little plane off the stem
      for (const s of [-1, 1]) {
        const u = s < 0 ? 0.38 : 0.58, lx = bx + (tx - bx) * u, ly = by + (ty - by) * u, ex = -dy * s, ey = dx * s;
        const tipx = lx + ex * 0.55 * gk, tipy = ly + ey * 0.55 * gk * S - 0.12 * gk;
        ctx.fillStyle = v.w > 0.5 ? '#6a7a2a' : s < 0 ? '#3f9a32' : '#358a2c';
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.quadraticCurveTo((lx + tipx) / 2 - ey * 0.12, (ly + tipy) / 2 - 0.16 * gk, tipx, tipy); ctx.quadraticCurveTo((lx + tipx) / 2 + ey * 0.1, (ly + tipy) / 2 + 0.08 * gk, lx, ly); ctx.fill();
      }
      // the head turns to you and looks up at you; droops once you have gone
      const tl = 0.45 - v.w * 1.4, ct = Math.cos(tl), sn = Math.sin(tl);
      const e1x = -dy, e1y = dx * S, e2x = -dx * sn, e2y = -dy * sn * S - ct * C;
      const nx = dx * ct, ny = dy * ct, nz = sn, fc = ny * C + nz * S, face = fc > 0;
      const r = (0.34 + 0.36 * v.hs) * gk * bloom * (1 - 0.25 * v.w);
      // thickness: the green back sits a little behind the face
      const ox = -nx * 0.16, oy = -(ny * S - nz * C) * 0.16;
      const petals = (col, k, rr) => {
        ctx.fillStyle = col; ctx.beginPath();
        for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + v.hs * 3 + k, ca = Math.cos(a), sa = Math.sin(a); ctx.moveTo(-sa * r * rr + ca * r * 0.23, ca * r * rr + sa * r * 0.23); ctx.ellipse(-sa * r * rr, ca * r * rr, r * 0.23, r * 0.6 * (1 - 0.4 * v.w), a, 0, TAU); }
        ctx.fill();
      };
      const pc = v.w > 0.6 ? '#b8782a' : v.w > 0.2 ? '#e8a828' : GOLD;
      ctx.save(); ctx.transform(e1x, e1y, e2x, e2y, tx + (face ? ox : 0), ty + (face ? oy : 0));
      // whichever side is turned away is drawn first
      if (face) { ctx.fillStyle = '#2f6a1e'; ctx.beginPath(); ctx.arc(0, 0, r * 1.05, 0, TAU); ctx.fill(); }
      else {
        petals('#c8921a', 0.2, 1.38);
        ctx.fillStyle = '#3a7a22'; ctx.beginPath(); ctx.arc(0, 0, r * 1.05, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#2a5a18'; ctx.lineWidth = 0.03; ctx.beginPath();
        for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        ctx.stroke();
      }
      ctx.restore();
      if (face) {
        ctx.save(); ctx.transform(e1x, e1y, e2x, e2y, tx, ty);
        petals('#e89a10', 0.2, 1.3); petals(pc, 0, 1.45);
        const sg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r);
        sg.addColorStop(0, '#9a5a1a'); sg.addColorStop(0.7, '#5a2e0a'); sg.addColorStop(1, '#3a1a04');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,200,80,0.55)';
        for (let i = 0; i < 11; i++) { const a = i * 2.4, rr = r * 0.85 * Math.sqrt((i + 0.5) / 11); ctx.fillRect(Math.cos(a) * rr - 0.025, Math.sin(a) * rr - 0.025, 0.05, 0.05); }
        ctx.restore();
      }
    }
    function sideFlowers(ctx, I, h, front) {
      const L = [];
      for (const v of I.st.fl.values()) if ((v.y > h.y) === front) L.push(v);
      L.sort((a, b) => a.y - b.y);
      for (const v of L) flower(ctx, I, h, v);
    }
    // the wheel: rays of bronze standing round the sun, each with a ridge down it and a back to it
    function wheel(I, h) {
      const st = I.st; if (st.wf === I.t && st.W) return st.W; st.wf = I.t;
      const d = K.dirs(h), n = nrm([d.fx * 0.42, C + d.fy * 0.2, S]), U = nrm([n[1], -n[0], 0]), W = [n[1] * U[2] - n[2] * U[1], n[2] * U[0] - n[0] * U[2], n[0] * U[1] - n[1] * U[0]], c = st.c, up = st.up, L = [];
      const pt = (ca, sa, r, s, dd) => { const a = r * ca - s * sa, b = r * sa + s * ca; return [c[0] + U[0] * a + W[0] * b + n[0] * dd, BY(c[1] + U[1] * a + W[1] * b + n[1] * dd, c[2] + U[2] * a + W[2] * b + n[2] * dd)]; };
      for (let i = 0; i < NB; i++) {
        const an = (i / NB) * TAU + I.t * 0.11, ca = Math.cos(an), sa = Math.sin(an), wavy = i & 1, r0 = SR * 1.16, r1 = r0 + SR * (wavy ? 0.78 : 1.12 + 0.1 * Math.sin(I.t * 1.1 + i)) * up, w = SR * (wavy ? 0.15 : 0.19), Lf = [], Md = [], Rt = [], Bk = [], n2 = 7;
        for (let k = 0; k <= n2; k++) { const f = k / n2, r = r0 + (r1 - r0) * f, hw = w * (wavy ? Math.pow(1 - f, 0.6) : f < 0.2 ? 0.55 + f * 2.25 : (1 - f) / 0.8), off = wavy ? Math.sin(f * 7 + I.t * 0.8) * 0.17 * f * SR : 0; Lf.push(pt(ca, sa, r, off - hw, 0)); Md.push(pt(ca, sa, r, off, 0.2 * (1 - f))); Rt.push(pt(ca, sa, r, off + hw, 0)); Bk.push(pt(ca, sa, r, off, -0.3 * (1 - f * 0.7))); }
        const tx = -sa, ty = ca, li = cl(0.5 - 0.5 * (tx * -0.6 + ty * -0.8)); L.push({ Lf, Md, Rt, Bk, li, i });
      }
      return (st.W = L);
    }
    const run = (ctx, P, Q) => { ctx.moveTo(P[0][0], P[0][1]); for (const q of P) ctx.lineTo(q[0], q[1]); for (let i = Q.length - 1; i >= 0; i--) ctx.lineTo(Q[i][0], Q[i][1]); ctx.closePath(); };
    // the face of it: grains of fire, darker and redder to the rim
    const FACE = () => F.tex('heface', 200, 200, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return null; const z = Math.sqrt(1 - r * r), k = 1 / (0.5 + z), n = 1 - Math.abs(F.noise(x * k * 4 + 7, y * k * 4 + 7, 2) * 2 - 1), m = 1 - Math.abs(F.noise(x * k * 9 + 3, y * k * 9 + 5, 5) * 2 - 1), q = cl(0.25 + z * 0.62 + (n * 0.6 + m * 0.4 - 0.6) * 0.75), P = [[150, 40, 0], [255, 138, 14], [255, 214, 70], [255, 248, 200]], j = Math.min(2, Math.floor(q * 3)), f = q * 3 - j; return [0, 1, 2].map((e) => P[j][e] + (P[j + 1][e] - P[j][e]) * f).concat(cl((1 - r) * 30)); });
    const face = (ctx, I, al) => { const c = I.st.c, r = SR * (0.5 + 0.5 * I.st.up) * (1 + 0.05 * I.st.f); ctx.save(); ctx.translate(c[0], BY(c[1], c[2])); ctx.rotate(I.t * 0.07); ctx.globalAlpha = al; ctx.drawImage(FACE(), -r, -r, r * 2, r * 2); ctx.restore(); };
    function hero(ctx, I, h) {
      const c = I.st.c, x = c[0], y = BY(c[1], c[2]), L = wheel(I, h);
      for (const b of L) { ctx.fillStyle = '#1a0c04'; ctx.beginPath(); run(ctx, b.Lf, b.Bk); run(ctx, b.Bk, b.Rt); ctx.fill(); }
      for (const b of L) { ctx.fillStyle = A.toHex(A.mix('#2a1406', '#c88a2c', b.li)); ctx.beginPath(); run(ctx, b.Lf, b.Md); ctx.fill(); ctx.fillStyle = A.toHex(A.mix('#2a1406', '#c88a2c', 1 - b.li)); ctx.beginPath(); run(ctx, b.Md, b.Rt); ctx.fill(); }
      // the rim they are set in
      for (const [w, q] of [[0.36, '#1a0c04'], [0.26, '#6e4312'], [0.09, '#d8a040']]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, SR * 1.13, 0, TAU); ctx.stroke(); }
      face(ctx, I, 1);
    }
    const dkn = (h) => (h.preview ? 0.8 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0);
    function heroLight(ctx, I, h, pass) {
      if (pass !== 'back') return; const dk = dkn(h), c = I.st.c; K.add(ctx); face(ctx, I, 0.25 + 0.6 * dk);
      ctx.lineJoin = 'round'; ctx.beginPath(); for (const b of wheel(I, h)) { for (const P of [b.Lf, b.Rt]) { ctx.moveTo(P[0][0], P[0][1]); for (const q of P) ctx.lineTo(q[0], q[1]); } } ctx.strokeStyle = A.rgb('#ff9a1c', 0.2 + 0.2 * dk); ctx.lineWidth = 0.2; ctx.stroke(); ctx.strokeStyle = A.rgb('#ffe28a', 0.55 + 0.3 * dk); ctx.lineWidth = 0.055; ctx.stroke();
      ctx.beginPath(); for (const b of wheel(I, h)) { ctx.moveTo(b.Md[0][0], b.Md[0][1]); for (const q of b.Md) ctx.lineTo(q[0], q[1]); } ctx.strokeStyle = A.rgb('#ffb84a', 0.3 + 0.2 * dk); ctx.lineWidth = 0.04; ctx.stroke(); ctx.strokeStyle = A.rgb('#ffe9a0', 0.4 + 0.3 * dk); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(c[0], BY(c[1], c[2]), SR * 1.05, 0, TAU); ctx.stroke(); K.norm(ctx);
    }
    // ---- the pieces its effects are made of
    {
      const petal = (g, l, w, c, k) => { const q = g.createLinearGradient(-l, 0, l, 0); q.addColorStop(0, V.rgba(V.hot(c, 0.5), 0.95 * k)); q.addColorStop(0.65, V.rgba(c, 0.8 * k)); q.addColorStop(1, V.rgba(c, 0.1 * k)); g.fillStyle = q; g.beginPath(); g.moveTo(-l, 0); g.bezierCurveTo(-l * 0.4, -w, l * 0.4, -w, l, 0); g.bezierCurveTo(l * 0.4, w, -l * 0.4, w, -l, 0); g.fill(); g.strokeStyle = V.rgba(V.hot(c, 0.75), 0.6 * k); g.lineWidth = Math.max(0.6, w * 0.09); g.beginPath(); for (const d of [-0.3, 0, 0.3]) { g.moveTo(-l * 0.8, d * w * 0.5); g.quadraticCurveTo(0, d * w * 1.6, l * 0.6, d * w * 0.5); } g.stroke(); };
      V.lay('sunpetals', (g, s, k, c, i) => petal(g, s * (i & 1 ? 1 : 0.74), s * 0.34, c, k * (i & 1 ? 0.75 : 1)), { n: 38, r0: 0.7, s0: 0.27, sj: 0.25, out: 1, size: 300 });
      // the seeds of a sunflower, each one a golden turn on from the last
      V.def('seedhead', (g, c, v, N) => { const m = N / 2, NN = 460; g.translate(m, m); for (let i = 5; i < NN; i++) { const f = i / NN, r = Math.sqrt(f) * m * 0.96, a = i * 2.399963 * (v ? -1 : 1), hot = i % 21 < 5, s = N * (0.004 + 0.0085 * Math.sqrt(f)) * (hot ? 1.25 : 0.8), k = cl(f * 9) * cl((1 - f) * 7); g.save(); g.rotate(a); g.translate(r, 0); g.fillStyle = V.rgba(V.hot(c, hot ? 0.3 : 0), (hot ? 1 : 0.62) * k); g.beginPath(); g.moveTo(-s * 1.5, 0); g.lineTo(0, -s); g.lineTo(s * 1.7, 0); g.lineTo(0, s); g.closePath(); g.fill(); g.restore(); } }, { vars: 2, size: 320 });
      V.def('sunpetal', (g, c, v, N) => { g.translate(N / 2, N / 2); const d = A.mix(c, '#8a3a00', 0.6); const q = g.createLinearGradient(-N * 0.45, 0, N * 0.45, 0); q.addColorStop(0, A.toHex(d)); q.addColorStop(0.35, V.rgba(c, 1)); q.addColorStop(1, V.rgba(V.hot(c, 0.35), 1)); g.fillStyle = q; g.beginPath(); g.moveTo(-N * 0.46, 0); g.bezierCurveTo(-N * 0.2, -N * (v ? 0.3 : 0.24), N * 0.25, -N * 0.24, N * 0.47, v ? N * 0.06 : 0); g.bezierCurveTo(N * 0.2, N * 0.22, -N * 0.2, N * 0.24, -N * 0.46, 0); g.fill(); g.strokeStyle = A.rgb(d, 0.6); g.lineWidth = N * 0.025; g.beginPath(); for (const k of [-0.09, 0, 0.09]) { g.moveTo(-N * 0.4, 0); g.quadraticCurveTo(0, N * k * 1.6, N * 0.36, N * k); } g.stroke(); }, { vars: 2 });
      // light with its edges: a long ray, split at the tail
      V.def('sunray', (g, c, v, N) => { const m = N / 2; for (const [w, x0, al, h] of [[0.2, 0.25, 0.3, 0], [0.09, 0, 1, 0.55]]) { const q = g.createLinearGradient(x0 * N, 0, N, 0); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.75, V.rgba(V.hot(c, h), al)); q.addColorStop(1, V.rgba(V.hot(c, h), al * 0.2)); g.fillStyle = q; g.beginPath(); g.moveTo(x0 * N, m); g.lineTo(N * 0.78, m - N * w); g.lineTo(N, m); g.lineTo(N * 0.78, m + N * w); g.closePath(); g.fill(); } });
      V.def('sunface', (g, c, v, N) => { const m = N / 2; g.translate(m, m); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, r = m * (i & 1 ? 0.62 : 0.95); g.fillStyle = V.rgba(V.hot(c, i & 1 ? 0.2 : 0.5), 1); g.beginPath(); g.moveTo(Math.cos(a - 0.16) * m * 0.34, Math.sin(a - 0.16) * m * 0.34); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a + 0.16) * m * 0.34, Math.sin(a + 0.16) * m * 0.34); g.closePath(); g.fill(); } g.fillStyle = V.rgba(V.hot(c, 0.85), 1); g.beginPath(); g.arc(0, 0, m * 0.26, 0, TAU); g.fill(); });
      V.def('pollen', (g, c, v, N) => { const m = N / 2; g.translate(m, m); g.strokeStyle = V.rgba(V.hot(c, 0.3), 0.8); g.lineWidth = N * 0.03; g.beginPath(); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; g.moveTo(Math.cos(a) * m * 0.4, Math.sin(a) * m * 0.4); g.lineTo(Math.cos(a) * m * 0.66, Math.sin(a) * m * 0.66); } g.stroke(); const q = g.createRadialGradient(-m * 0.1, -m * 0.1, 0, 0, 0, m * 0.46); q.addColorStop(0, V.rgba(V.hot(c, 0.9), 1)); q.addColorStop(1, V.rgba(c, 0.9)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, m * 0.46, 0, TAU); g.fill(); });
      // the same sun, over and over, along the way it went
      V.band('suntrack', 5, (g, w, N, c, i) => { const r = N * 0.115; g.strokeStyle = V.rgba(c, 0.5); g.lineWidth = N * 0.02; g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.stroke(); const q = g.createRadialGradient(0, 0, 0, 0, 0, r * 2.4); q.addColorStop(0, V.rgba(c, 0.5)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.fillRect(-r * 2.4, -r * 2.4, r * 4.8, r * 4.8); g.fillStyle = V.rgba(V.hot(c, 0.7), 1); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.strokeStyle = V.rgba(V.hot(c, 0.2), 0.9); g.lineWidth = N * 0.025; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + i; g.moveTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3); g.lineTo(Math.cos(a) * r * 1.85, Math.sin(a) * r * 1.85); } g.stroke(); }, { size: 160 });
      // a shaft of daylight: many thin ones side by side, and the dust in them
      V.band('dayshaft', 8, (g, w, N, c, i) => { for (let k = 0; k < 13; k++) { const y = ((k + 0.5) / 13 - 0.5) * N * 0.86, a = (0.12 + 0.5 * A.hash(k * 3.7)) * Math.pow(1 - Math.pow(Math.abs(y) / (N * 0.45), 2), 1.4); g.fillStyle = V.rgba(V.hot(c, 0.25), a); g.fillRect(-w / 2, y, w + 0.5, N * (0.015 + 0.05 * A.hash(k * 7.1))); } for (let k = 0; k < 3; k++) { g.fillStyle = V.rgba(V.hot(c, 0.9), 0.9); g.beginPath(); g.arc((A.hash(i * 5 + k) - 0.5) * w, (A.hash(i * 9 + k * 3) - 0.5) * N * 0.7, N * 0.009, 0, TAU); g.fill(); } }, { size: 128 });
      // three strands of fire plaited
      V.band('plait', 16, (g, w, N, c, i) => { for (let k = 0; k < 3; k++) { const f = (q) => Math.sin(((i + q) / 16) * TAU * 2 + (k / 3) * TAU) * N * 0.17; V.lit(g, c, N * 0.045, 0.9, (p) => { p.moveTo(-w / 2, f(0)); p.lineTo(w / 2, f(1)); }); } }, { size: 128 });
    }
    const SC = (I, h) => I.st.c || centre(h), B = (z) => (I, h) => [h.x, h.y, h.z + z], AMB = ['#ffe45a', '#ffc01e', '#ff9a12'];
    const edge = (I, h, a, k) => { const c = SC(I, h), r = SR * k; return [c[0] + (HPL[0][0] * Math.cos(a) + HPL[1][0] * Math.sin(a)) * r, c[1] + (HPL[0][1] * Math.cos(a) + HPL[1][1] * Math.sin(a)) * r, c[2] + (HPL[0][2] * Math.cos(a) + HPL[1][2] * Math.sin(a)) * r]; };
    const land = (i) => (I, h) => { const a = -0.55 + (i / 6) * (Math.PI + 1.1) + 0.1 * Math.sin(I.t * 0.5 + i * 2), s = Math.sin(a) > 0.86 ? 0.75 : 1; return [h.x + Math.cos(a) * 5.8, h.y + Math.sin(a) * 4.4 * s, h.z]; };
    const heVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const f = pass === 'solidFront'; if (!f) hero(ctx, I, h); sideFlowers(ctx, I, h, f); } },
      { on: 1, kind: 'draw', draw: heroLight },
      { lo: 1, kind: 'glow', side: -1, at: SC, r: 7.6, color: '#ff9a10', alpha: 0.4, pulse: [0.05, 1.3] },
      // its corona is petals
      { lo: 2, local: 1, side: -1, at: SC, rate: 0.75, prewarm: 5, life: [3.4, 4.4], tex: 'sunpetals', size: [3, 4.3, 5.1, 5.5], alpha: [0, 0.7, 0.5, 0], color: ['#ffd84a', '#ffb01e', '#ff7a10'], rot: [0, TAU], spin: [-0.16, 0.16] },
      { side: -1, at: SC, shape: { k: 'ring', r: SR * 1.5, r0: SR * 1.1, axis: () => HPL }, rate: 26, prewarm: 1, life: [0.8, 1.4], speed: [2.4, 5], dir: 'out', drag: 0.5, tex: 'sunray', stretch: 0.35, maxLen: 2, size: [0.1, 0.16, 0.05], sj: [0.6, 1.5], alpha: [0, 1, 0], pick: AMB },
      // loops of fire on its rim, and the one that breaks
      ...[0.5, 1.75, 2.7, 3.95, 5.4].map((a0, i) => ({ side: -1, kind: 'beam', tex: 'plait', tile: 1.6, scroll: 2.6, seg: 12, from: (I, h) => edge(I, h, a0 + I.t * 0.05 - 0.24, 1.04), to: (I, h) => edge(I, h, a0 + I.t * 0.05 + 0.24, 1.04), mid: (I, h) => edge(I, h, a0 + I.t * 0.05, 2.1 + 0.5 * Math.sin(I.t * 0.8 + i * 2) + (i === 0 ? 2.6 * I.st.f : 0)), width: [0.5, 0.62, 0.5], color: ['#ffd04a', '#ff6a10', '#ffd04a'], alpha: [0.9, 0.9, 0.9] })),
      { side: -1, at: (I, h) => edge(I, h, 0.5 + I.t * 0.05, 1.5), shape: { k: 'sphere', r: 0.5 }, rate: 90, life: [0.8, 1.5], speed: [2, 7], drag: 1.2, tex: 'sunray', stretch: 0.2, maxLen: 1.4, size: [0.16, 0.16, 0.03], alpha: [1, 0.9, 0], color: ['#fff0b0', '#ffb020', '#ff5a10'], when: (I) => (I.st.ct < 0.5 ? 1 : 0) },
      // daylight, past you to the ground
      ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ hq: i & 1, kind: 'beam', tex: 'dayshaft', tile: 7, scroll: 1.4, seg: 8, from: SC, to: land(i), width: [0.5, 1.3, 2.1], color: ['#ffe07a', '#ffc83a', '#ffb020'], alpha: [0, 0.62 + 0.1 * (i % 3), 0.5, 0] })),
      { at: (I, h) => land((Math.random() * 7) | 0)(I, h), shape: { k: 'disk', r: 1 }, flat: [0, 0], rate: 9, prewarm: 2, life: [0.9, 1.6], tex: 'sunface', size: [0.1, 0.42, 0.5], sj: [0.6, 1.4], alpha: [0, 0.9, 0], pick: AMB, spin: [-0.8, 0.8] },
      // under you, the seeds of one
      { lo: 2, local: 1, at: B(0.06), flat: [0, 0], rate: 0.42, prewarm: 6, life: [4.4, 5.4], tex: 'seedhead', size: [5.1, 5.5, 5.7, 5.8], alpha: [0, 0.85, 0.85, 0], color: ['#ffb81a', '#ff9a0c', '#a8c81a'], spin: [0.1, 0.2], rot: [0, TAU] },
      // the year's figure of eight, twice
      { kind: 'orbit', n: 2, speeds: [1, 1], speed: 0.85, path: (I, h, i, a) => { const q = a + i * Math.PI, s = i ? -1 : 1, y = 0.45 * s, w = 6.2 * Math.sin(2 * q) * (1 - 0.25 * Math.sin(q)); return [h.x + w * Math.cos(y), h.y + 0.4 + w * Math.sin(y) + 1.7 * Math.cos(q), h.z + 6 + 5.4 * Math.sin(q)]; }, trail: { ribbon: 1, tex: 'suntrack', tile: 5.2, time: 2.4, width: [1.7, 1.5, 1.2, 0.6], color: ['#ffd25a', '#ffa81e', '#ff7a10'], alpha: [1, 0.8, 0.45, 0] }, draw: (ctx, p) => { const x = p[0], y = BY(p[1], p[2]); ctx.globalAlpha = 1; ctx.drawImage(V.tex('sunface', '#ffd84a', 0), x - 0.62, y - 0.62, 1.24, 1.24); } },
      // petals in a belt, real ones; and what shakes loose of them
      { solid: 1, add: 0, local: 1, at: B(1.4), shape: { k: 'cyl', r: 5.9, r0: 3.7, h: 4.6, fy: 0.86 }, rate: 24, prewarm: 3, life: [2.4, 3.6], orbit: 1.1, speed: [0.1, 0.7], dir: 'up', spread: 0.5, tex: 'sunpetal', size: [0.12, 0.36, 0.34, 0.2], sj: [0.6, 1.35], alpha: [0, 1, 1, 0], pick: ['#ffd23a', '#ffb41e', '#f09010'], rot: [0, TAU], spin: [-3.4, 3.4] },
      { local: 1, at: B(0.2), shape: { k: 'cyl', r: 5.7, r0: 1.4, h: 10 }, rate: 28, prewarm: 3, life: [2, 3.4], speed: [0.2, 0.8], dir: 'up', spread: 0.6, orbit: 0.25, tex: 'pollen', size: [0.05, 0.13, 0.05], sj: [0.6, 1.6], alpha: [0, 1, 0.9, 0], pick: ['#fff08a', '#ffd23a', '#d8f06a'], twinkle: 3 },
      // off you
      { at: B(3), shape: { k: 'body' }, rate: 16, life: [0.5, 0.9], speed: [1, 2.6], dir: 'up', spread: 0.35, tex: 'sunray', stretch: 0.3, maxLen: 0.9, size: [0.06, 0.1, 0.02], alpha: [0, 1, 0], pick: AMB },
      ...[-1, 1].map((s) => ({ kind: 'trail', ribbon: 1, tex: 'suntrack', tile: 2.4, at: (I, h) => K.hand(h, s), time: 0.7, width: [0.5, 0.4, 0], color: ['#ffe07a', '#ffb020'], alpha: [0.95, 0.6, 0], when: (I) => I.st.mv })),
      { solid: 1, add: 0, at: B(0.4), shape: { k: 'disk', r: 1.4 }, rate: 16, life: [1, 1.7], speed: [0.6, 2], dir: 'up', spread: 0.8, acc: [0, 0, -2.4], tex: 'sunpetal', size: [0.2, 0.34, 0.22], sj: [0.7, 1.3], alpha: [0, 1, 1, 0], pick: ['#ffd23a', '#ffb41e'], rot: [0, TAU], spin: [-5, 5], when: (I) => I.st.mv },
    ];
    const flareAt = (c) => (c < 0.22 ? K.ease(c / 0.22) : c < 1.9 ? 1 - K.ease((c - 0.22) / 1.68) : 0);
    SIG.helios = {
      vfx: heVfx,
      soft: 1,
      reach: { rx: 8.5, up: 25, dn: 6.5, mv: 5 },
      plateZ: 17.4,
      view: { k: 0.58, y: -3.6 },
      clearSolid: 0.75,
      occlude(ctx, I, h) { const c = I.st.c; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(c[0], BY(c[1], c[2]), SR * 1.2, 0, TAU); ctx.fill(); for (const b of wheel(I, h)) { ctx.beginPath(); run(ctx, b.Lf, b.Rt); ctx.fill(); } },
      init(I, st) { st.ct = PER - 2.2; st.f = 0; st.fl = new Map(); st.c = [0, 0, 0]; st.fa = 0; st.up = 0; st.age = 0; st.mv = 0; },
      tint(I) { const f = (I.st && I.st.f) || 0; return { c: [255, 214, 140], k: 0.34 + 0.1 * f, e: 0.05 + 0.12 * f, ol: 1.3 }; },
      light(I) { return { r: 14 + 3 * (I.st.f || 0), c: GOLD, f: 0.95, g: 0.5 }; },
      // when it flares your arms fly open and your head goes back
      pose(I) { const b = I.st.fa || 0; if (b < 0.01) return {}; const cur = (I.mant && I.mant.cur) || {}, m = (k, v) => (cur[k] || 0) * (1 - b) + v * b; return { armL: m('armL', 0.1), armR: m('armR', 0.1), armLside: m('armLside', 2.35), armRside: m('armRside', -2.35), look: m('look', 0.62), lean: m('lean', -0.18) }; },
      update(I, dt, h) {
        const st = I.st; st.age += dt; st.up = K.ease(Math.min(1, st.age / 0.9)); st.ct += dt; if (st.ct >= PER) st.ct -= PER; st.f = flareAt(st.ct);
        st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5); st.fa += ((st.ct < 1.5 ? 1 : 0) - st.fa) * Math.min(1, dt * (st.ct < 1.5 ? 12 : 3)); st.c = centre(h); flowers(st, h, dt);
      },
      ground(ctx, I, h) { const dk = dkn(h); ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 6.4); g.addColorStop(0, `rgba(40,22,4,${0.26 + 0.3 * dk})`); g.addColorStop(0.7, `rgba(40,24,6,${0.16 + 0.2 * dk})`); g.addColorStop(1, 'rgba(40,24,6,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 6.4, 0, TAU); ctx.fill(); K.add(ctx); K.glow(ctx, '#ff9a10', 0, 0, 5.4, 0.3); K.norm(ctx); ctx.restore(); },
      back() {}, front() {},
    };
  }
  // =====================================================================
  // MAELSTROM — you are the eye of it. The sea stands up round you in a funnel three times your height,
  // its waves with claws of foam on them, running round and round and up; fish go by in the wall of it.
  // What it has swallowed is still on its chain: an iron anchor, black, swung round over your head on a
  // length of links that winds down the inside of the water to the hole in the floor.
  // =====================================================================
  {
    const V = A.FX.V, F = K.surf, H = 8.8, R0 = 2.1, R1 = 4.6, SEA = ['#0a4ab0', '#1a86d8', '#3ab8f0'], FOAM = '#dff4ff';
    // how far out the water stands at height u (0 feet, 1 top), and how the whole column leans
    const rad = (st, u) => (R0 + (R1 - R0) * Math.pow(u, 1.35)) * (0.4 + 0.6 * st.up) + 0.14 * Math.sin(u * 9 - st.rot * 1.3);
    const bend = (st, u) => [Math.sin(st.t * 0.7 + u * 2.4) * 0.7 * u * u - st.vx * 0.09 * u, Math.cos(st.t * 0.55 + u * 2) * 0.45 * u * u - st.vy * 0.09 * u];
    const at = (I, h, u, a, k = 1) => { const st = I.st, r = rad(st, u) * k, b = bend(st, u); return [h.x + b[0] + Math.cos(a) * r, h.y + b[1] + Math.sin(a) * r * 0.92, h.z + u * H * st.up]; };
    // ---- the chain and what is on it
    const LINK = (n) => F.canvas('mslink' + n, 64, 40, (g) => { g.lineCap = 'round'; const lay = (c, w, o) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); if (n) { g.moveTo(9, 20 + o); g.lineTo(55, 20 + o); } else { g.roundRect(9, 9 + o, 46, 22, 11); } g.stroke(); }; lay('#04080e', 11, 0); lay('#1c2a38', 7.5, 0); lay('#5c7a92', 1.8, -2.4); });
    const NL = 46, AU = 0.92;
    const link = (I, h, i) => { const f = i / (NL - 1), u = 0.05 + (AU - 0.05) * Math.pow(f, 0.8); return at(I, h, u, I.st.ca - (1 - f) * 8.6, 0.86); };
    function chain(ctx, I, h, front) {
      const L = I.st.L; if (!L) return;
      for (let i = 0; i < NL - 1; i++) { const p = L[i], q = L[i + 1], y = (p[1] + q[1]) / 2; if ((y >= h.y) !== front) continue; const x0 = p[0], y0 = BY(p[1], p[2]), x1 = q[0], y1 = BY(q[1], q[2]), l = Math.hypot(x1 - x0, y1 - y0) || 0.01; ctx.save(); ctx.translate((x0 + x1) / 2, (y0 + y1) / 2); ctx.rotate(Math.atan2(y1 - y0, x1 - x0)); ctx.drawImage(LINK(i & 1), -l * 0.8, -0.3, l * 1.6, 0.6); ctx.restore(); }
    }
    function anchorPts(I) {
      const st = I.st, L = st.L, p = L[NL - 1], a = st.ca + 0.3, e = [-Math.sin(a), Math.cos(a), 0], o = [Math.cos(a), Math.sin(a), 0], sw = 0.16 * Math.sin(st.t * 1.9), U = [e[0] * Math.cos(sw), e[1] * Math.cos(sw), Math.sin(sw)], Z = [-e[0] * Math.sin(sw) - o[0] * 0.22, -e[1] * Math.sin(sw) - o[1] * 0.22, Math.cos(sw)];
      const P = (x, z, y = 0) => [p[0] + U[0] * x + Z[0] * z + o[0] * y, p[1] + U[1] * x + Z[1] * z + o[1] * y, p[2] + U[2] * x + Z[2] * z];
      const arm = []; for (let k = 0; k <= 14; k++) { const q = Math.PI * (0.06 + 0.88 * (k / 14)); arm.push(P(-Math.cos(q) * 1.5, -3.1 + 1.35 - Math.sin(q) * 1.35)); }
      return { p, shank: [P(0, -0.35), P(0, -3.1)], stock: [P(0, -0.75, -1.05), P(0, -0.75, 1.05)], arm, fl: [-1, 1].map((s) => [P(s * 1.86, -1.35), P(s * 1.05, -1.75), P(s * 1.62, -2.35)]), ring: Array.from({ length: 13 }, (_, k) => P(Math.sin((k / 12) * TAU) * 0.34, -0.06 + Math.cos((k / 12) * TAU) * 0.34)), at: P(0, -1.7) };
    }
    const path = (ctx, P) => { ctx.beginPath(); P.forEach((q, i) => (i ? ctx.lineTo(q[0], BY(q[1], q[2])) : ctx.moveTo(q[0], BY(q[1], q[2])))); };
    function anchor(ctx, I, h, front, mode) {
      const Q = I.st.A; if (!Q || (Q.at[1] >= h.y) !== front) return; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const all = (c, w, dx = 0) => { ctx.save(); ctx.translate(dx, dx); ctx.strokeStyle = c; for (const [P, k] of [[Q.ring, 0.55], [Q.stock, 0.9], [Q.shank, 1.15], [Q.arm, 1.15]]) { ctx.lineWidth = w * k; path(ctx, P); ctx.stroke(); } ctx.fillStyle = c; ctx.lineWidth = w * 0.3; for (const f of Q.fl) { path(ctx, f); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore(); };
      if (mode === 'cut') { all('#000', 0.42); return; }
      if (mode === 'light') { K.add(ctx); ctx.globalAlpha = 0.9; all('#5ac8ff', 0.05, -0.17); ctx.globalAlpha = 1; K.norm(ctx); return; }
      all('#03070c', 0.46, 0.05); all('#182430', 0.36); all('#3e566a', 0.13, -0.06); all('#a8c4d8', 0.035, -0.11);
    }
    // ---- the pieces its effects are made of
    {
      // a wave that has seen you: the back of it, the lip curling over, and claws of foam
      const wave = (g, s, k, c, i) => {
        const q = g.createLinearGradient(0, -s * 0.8, 0, s * 0.5); q.addColorStop(0, V.rgba(V.hot(c, 0.35), 0.85 * k)); q.addColorStop(0.5, V.rgba(c, 0.6 * k)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.moveTo(-s * 1.3, s * 0.42); g.bezierCurveTo(-s * 0.7, s * 0.25, -s * 0.45, -s * 0.72, s * 0.28, -s * 0.76); g.bezierCurveTo(s * 0.78, -s * 0.76, s * 1.02, -s * 0.36, s * 0.86, -s * 0.06); g.bezierCurveTo(s * 0.7, -s * 0.4, s * 0.3, -s * 0.44, s * 0.16, -s * 0.12); g.bezierCurveTo(s * 0.06, s * 0.2, s * 0.5, s * 0.42, s * 1.1, s * 0.42); g.closePath(); g.fill();
        g.strokeStyle = V.rgba(V.hot(c, 0.6), 0.55 * k); g.lineWidth = s * 0.045; g.beginPath(); for (const d of [0.16, 0.32, 0.48]) { g.moveTo(-s * (1 - d), s * 0.36); g.bezierCurveTo(-s * (0.55 - d * 0.7), s * 0.2, -s * (0.4 - d * 0.6), -s * (0.68 - d), s * (0.2 + d * 0.1), -s * (0.7 - d * 0.7)); } g.stroke();
        g.strokeStyle = V.rgba([236, 248, 255], 0.95 * k); g.lineWidth = s * 0.1; g.beginPath(); g.moveTo(-s * 0.5, -s * 0.36); g.bezierCurveTo(-s * 0.2, -s * 0.74, s * 0.05, -s * 0.8, s * 0.32, -s * 0.78); g.bezierCurveTo(s * 0.8, -s * 0.74, s, -s * 0.4, s * 0.88, -s * 0.06); g.stroke(); g.lineWidth = s * 0.055; const r = K.rng(i * 5 + 3);
        for (const [x, y, a] of [[0.36, -0.7, 1.9], [0.58, -0.62, 1.7], [0.76, -0.48, 1.55], [0.88, -0.3, 1.45], [0.9, -0.12, 1.5]]) { const l = s * (0.16 + 0.12 * r()); g.beginPath(); g.moveTo(x * s, y * s); g.quadraticCurveTo(x * s + Math.cos(a) * l, y * s + Math.sin(a) * l * 0.4, x * s + Math.cos(a + 0.5) * l * 1.2, y * s + Math.sin(a + 0.5) * l * 1.2); g.stroke(); }
        g.fillStyle = V.rgba([240, 250, 255], 0.9 * k); for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(s * (0.5 + 0.8 * r()), -s * (0.55 + 0.5 * r()), s * (0.02 + 0.035 * r()), 0, TAU); g.fill(); }
      };
      V.lay('waves', wave, { n: 11, r0: 0.76, s0: 0.2, sj: 0.4, size: 300 });
      V.lay('whirlpool', wave, { arms: 4, n: 9, turn: 3.6, r0: 0.16, r1: 0.86, s0: 0.05, s1: 0.17, size: 300 });
      // running water, seen from the side: long lines of it and a ragged white edge
      V.band('millrace', 9, (g, w, N, c, i) => { for (let k = 0; k < 9; k++) { const y0 = ((k + 0.5) / 9 - 0.5) * N * 0.62, f = (q) => y0 + Math.sin(((i + q) / 9) * TAU + k * 1.7) * N * 0.035, a = 0.25 + 0.6 * A.hash(k * 3.3 + 1); g.strokeStyle = V.rgba(V.hot(c, k % 3 ? 0.05 : 0.5), a); g.lineWidth = N * (0.02 + 0.05 * A.hash(k * 5.9)); g.beginPath(); g.moveTo(-w / 2, f(0)); g.lineTo(w / 2, f(1)); g.stroke(); } g.fillStyle = V.rgba([206, 234, 255], 0.75); for (let k = 0; k < 6; k++) { const r = N * (0.012 + 0.032 * A.hash(i * 7 + k)); g.beginPath(); g.arc((A.hash(i * 3 + k * 1.7) - 0.5) * w, -N * (0.3 + 0.11 * A.hash(i * 11 + k)), r, 0, TAU); g.fill(); } }, { size: 160 });
      V.def('droplet', (g, c, v, N) => { const m = N / 2; g.fillStyle = V.rgba(c, 0.85); g.beginPath(); g.moveTo(0, m); g.bezierCurveTo(N * 0.45, m - N * 0.03, N * 0.55, m - N * 0.24, N * 0.76, m - N * 0.24); g.arc(N * 0.76, m, N * 0.24, -Math.PI / 2, Math.PI / 2); g.bezierCurveTo(N * 0.55, m + N * 0.24, N * 0.45, m + N * 0.03, 0, m); g.fill(); g.fillStyle = V.rgba([255, 255, 255], 0.95); g.beginPath(); g.ellipse(N * 0.8, m - N * 0.09, N * 0.09, N * 0.05, 0.5, 0, TAU); g.fill(); });
      V.def('froth', (g, c, v, N) => { const r = K.rng(7 + v * 13), m = N / 2; for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()) * m * 0.72, s = m * (0.05 + 0.17 * r()) * (1 - d / m * 0.5), x = m + Math.cos(a) * d, y = m + Math.sin(a) * d; g.fillStyle = V.rgba(c, 0.3); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); g.strokeStyle = V.rgba(V.hot(c, 0.7), 0.85); g.lineWidth = N * 0.013; g.stroke(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(x - s * 0.5, y - s * 0.5, s * 0.3, s * 0.3); } }, { vars: 3 });
      V.def('fish', (g, c, v, N) => { const m = N / 2; g.fillStyle = V.rgba(c, 1); g.beginPath(); g.moveTo(N * 0.96, m); g.quadraticCurveTo(N * 0.66, m - N * 0.2, N * 0.26, m - N * 0.03); g.lineTo(N * 0.04, m - N * 0.19); g.lineTo(N * 0.13, m); g.lineTo(N * 0.04, m + N * 0.19); g.lineTo(N * 0.26, m + N * 0.03); g.quadraticCurveTo(N * 0.66, m + N * 0.2, N * 0.96, m); g.fill(); g.strokeStyle = 'rgba(150,220,255,0.75)'; g.lineWidth = N * 0.022; g.beginPath(); g.moveTo(N * 0.86, m - N * 0.055); g.quadraticCurveTo(N * 0.6, m - N * 0.14, N * 0.3, m - N * 0.03); g.stroke(); g.fillStyle = '#e8f8ff'; g.beginPath(); g.arc(N * 0.82, m - N * 0.02, N * 0.02, 0, TAU); g.fill(); });
      V.def('spume', (g, c, v, N) => { const r = K.rng(3 + v * 11), m = N / 2; for (let i = 0; i < 12; i++) { const a = r() * TAU, d = r() * m * 0.45, s = m * (0.3 + 0.25 * r()), x = m + Math.cos(a) * d, y = m + Math.sin(a) * d, q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, V.rgba(c, 0.2)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.fillRect(x - s, y - s, s * 2, s * 2); } g.fillStyle = V.rgba(V.hot(c, 0.8), 0.6); for (let i = 0; i < 50; i++) { const a = r() * TAU, d = Math.sqrt(r()) * m * 0.85; g.fillRect(m + Math.cos(a) * d, m + Math.sin(a) * d, 1.4, 1.4); } }, { vars: 3 });
    }
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], onWall = (u0, u1, k) => (I) => { const st = I.st, u = u0 + Math.random() * (u1 - u0), a = Math.random() * TAU, r = rad(st, u) * k, b = bend(st, u); return [[b[0] + Math.cos(a) * r, b[1] + Math.sin(a) * r * 0.92, u * H * st.up], [Math.cos(a), Math.sin(a), 0]]; };
    const mlVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const f = pass === 'solidFront'; chain(ctx, I, h, f); anchor(ctx, I, h, f, ''); } },
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => anchor(ctx, I, h, pass === 'front', 'light') },
      { lo: 1, kind: 'glow', side: -1, at: B(7), r: 7.4, sy: 1.15, color: '#0a5ac8', alpha: 0.42 },
      // the wall: water wound up round you
      { kind: 'orbit', n: 9, speed: 2.3, path: (I, h, i, a) => at(I, h, 0.5 + 0.47 * Math.sin(a * 0.21 + i * 2.1), a + i * 0.9, 1), trail: { ribbon: 1, tex: 'millrace', tile: 5, time: 1.05, width: [0.5, 1.7, 1.5, 0.5], color: ['#5ac0f8', '#1a80d8', '#0a50b8', '#083a90'], alpha: [0.8, 0.66, 0.5, 0] } },
      // its waves, a ring of them at every height
      ...[0.1, 0.27, 0.44, 0.62, 0.8, 0.98].map((u, i) => ({ lo: 2, local: 1, at: (I, h) => { const b = bend(I.st, u); return [h.x + b[0], h.y + b[1], h.z + u * H * I.st.up]; }, flat: [0.02, 0.14], rate: 0.95, prewarm: 3, life: [1.9, 2.5], tex: 'waves', size: [1, 1.04, 1.08].map((k) => k * 1.24 * (R0 + (R1 - R0) * Math.pow(u, 1.35))), alpha: [0, 0.4 + 0.12 * i, 0.4 + 0.12 * i, 0], pick: [SEA[i % 3], SEA[(i + 1) % 3]], spin: [1.5 + 0.2 * (6 - i), 2 + 0.25 * (6 - i)], rot: [0, TAU] })),
      // the hole in the floor
      { lo: 2, local: 1, at: B(0.05), flat: [0, 0], rate: 0.9, prewarm: 3, life: [2.2, 2.8], tex: 'whirlpool', size: [5.2, 4.9, 4.4], alpha: [0, 0.95, 0.95, 0], pick: ['#1a7ad8', '#0a56b8'], spin: [1.4, 1.9], rot: [0, TAU] },
      { local: 1, at: B(0.1), shape: { k: 'ring', r: 5, r0: 2.2 }, rate: 22, prewarm: 2, life: [1, 1.7], speed: [0.1, 0.5], dir: 'up', orbit: 1.6, tex: 'froth', size: [0.3, 0.62, 0.3], sj: [0.6, 1.5], alpha: [0, 0.95, 0.8, 0], pick: [FOAM, '#9adcff'], rot: [0, TAU], spin: [-1, 1] },
      // spray off the wall, and flung from the lip
      { local: 1, at: B(0), shape: { k: 'fn', fn: onWall(0.05, 1, 1.02) }, rate: 60, life: [0.35, 0.7], speed: [5, 9], dir: 'tan', acc: [0, 0, 5], tex: 'droplet', stretch: 0.1, maxLen: 1, size: [0.05, 0.1, 0.03], sj: [0.6, 1.6], alpha: [0, 1, 0], pick: [FOAM, '#8adcff', '#4ab8f8'] },
      { at: B(0), shape: { k: 'fn', fn: onWall(0.9, 1, 1.05) }, rate: 46, life: [0.8, 1.4], speed: [2, 5.4], dir: 'tan', spread: 0.6, acc: [0, 0, -9], tex: 'droplet', stretch: 0.12, maxLen: 0.9, size: [0.08, 0.14, 0.05], sj: [0.5, 1.6], alpha: [0, 1, 1, 0], pick: [FOAM, '#9ae2ff'] },
      { lo: 1, local: 1, at: B(0), shape: { k: 'fn', fn: onWall(0.75, 1, 1.05) }, rate: 9, prewarm: 2, life: [1.3, 2.1], speed: [0.4, 1.2], dir: 'out', orbit: 1.2, tex: 'spume', size: [1, 1.9, 2.4], alpha: [0, 0.6, 0.4, 0], pick: ['#bfe8ff', '#5ab8f0'], rot: [0, TAU], spin: [-0.6, 0.6] },
      { local: 1, at: B(0), shape: { k: 'fn', fn: onWall(0.94, 1, 1) }, rate: 20, prewarm: 1, life: [0.7, 1.2], speed: [0.2, 0.8], dir: 'up', orbit: 2, tex: 'froth', size: [0.3, 0.7, 0.4], sj: [0.6, 1.5], alpha: [0, 1, 0.8, 0], pick: [FOAM, '#c8ecff'], rot: [0, TAU] },
      // the shoal
      { solid: 1, add: 0, local: 1, at: B(0), shape: { k: 'fn', fn: onWall(0.15, 0.85, 1.04) }, rate: 6.5, prewarm: 3, life: [2.2, 3.4], speed: [2.6, 3.4], dir: 'tan', orbit: 1.5, tex: 'fish', stretch: 0.02, maxLen: 0.1, size: [0.2, 0.36, 0.36, 0.2], sj: [0.6, 1.5], alpha: [0, 1, 1, 0], pick: ['#0a2440', '#123a5c', '#08182c'] },
      // in the calm with you
      { at: B(0.3), shape: { k: 'cyl', r: 1.8, r0: 0.7, h: 1 }, rate: 15, prewarm: 1, life: [1.2, 2.2], speed: [1.4, 3], dir: 'up', orbit: 0.9, tex: 'froth', size: [0.06, 0.2, 0.12], sj: [0.6, 1.6], alpha: [0, 1, 0], pick: [FOAM, '#7ad0ff'] },
      { at: B(3), shape: { k: 'body' }, rate: 12, life: [0.5, 0.9], speed: [0.2, 1], dir: 'out', acc: [0, 0, -8], tex: 'droplet', stretch: 0.08, maxLen: 0.4, size: [0.05, 0.09, 0.04], alpha: [0, 1, 1, 0], pick: [FOAM, '#5ac8ff'] },
      ...[-1, 1].map((s) => ({ kind: 'trail', ribbon: 1, tex: 'millrace', tile: 3, at: (I, h) => K.hand(h, s), time: 0.8, width: [0.35, 0.8, 0], color: ['#aee6ff', '#1a86d8'], alpha: [0.9, 0.7, 0] })),
      // where you walk it leaves a wake
      ...[-1, 1].map((s) => ({ kind: 'trail', ribbon: 1, tex: 'millrace', tile: 4, at: (I, h) => { const v = Math.hypot(I.st.vx, I.st.vy) || 1; return [h.x - (I.st.vy / v) * s * 2.6, h.y + (I.st.vx / v) * s * 2.2, h.z + 0.1]; }, time: 1.1, width: [0.6, 1.3, 0], color: ['#e8f8ff', '#2a9ae8'], alpha: [0.8, 0.6, 0], when: (I) => I.st.mv })),
      { at: B(0.1), shape: { k: 'disk', r: 2.6 }, rate: 24, life: [0.8, 1.5], speed: [0.2, 1], dir: 'up', tex: 'froth', size: [0.3, 0.7, 0.4], sj: [0.6, 1.4], alpha: [0, 1, 0], pick: [FOAM, '#8ad4ff'], rot: [0, TAU], when: (I) => I.st.mv },
    ];
    SIG.maelstrom = {
      vfx: mlVfx,
      soft: 1,
      reach: { rx: 8.5, up: 20, dn: 6.5, mv: 5 },
      plateZ: 16.3,
      clearSolid: 0.6, clearBody: 0.82,
      occlude(ctx, I, h) { for (const f of [false, true]) anchor(ctx, I, h, f, 'cut'); const L = I.st.L; if (L) { ctx.strokeStyle = '#000'; ctx.lineWidth = 0.36; path(ctx, L); ctx.stroke(); } },
      view: { k: 0.55, y: -3.4 },
      init(I, st) { st.t = 0; st.rot = 0; st.up = 0; st.vx = st.vy = 0; st.mv = 0; st.L = null; st.A = null; },
      tint() { return { c: [90, 180, 240], k: 0.42, e: 0.03, ol: 1.4 }; },
      light() { return { r: 13, c: '#2a9aff', f: 0.75, g: 0.45 }; },
      update(I, dt, h) {
        const st = I.st, k = Math.min(1, dt * 5); st.t += dt; st.rot += dt * 2.2; st.up = K.ease(Math.min(1, st.t / 1.1)); st.ca = -Math.PI / 2 + 1.25 * Math.sin(st.t * 0.42 + 0.9); st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * k;
        if (st.lx !== undefined && dt > 0) { st.vx += (Math.max(-9, Math.min(9, (h.x - st.lx) / dt)) - st.vx) * k; st.vy += (Math.max(-9, Math.min(9, (h.y - st.ly) / dt)) - st.vy) * k; } st.lx = h.x; st.ly = h.y;
        st.L = []; for (let i = 0; i < NL; i++) st.L.push(link(I, h, i)); st.A = anchorPts(I);
      },
      ground(ctx, I, h) { const dk = h.preview ? 0.8 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0; ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(0, 0, 0.3, 0, 0, 6); g.addColorStop(0, 'rgba(1,6,18,0.95)'); g.addColorStop(0.35, `rgba(3,22,54,${0.8 + 0.1 * dk})`); g.addColorStop(0.75, 'rgba(6,50,104,0.5)'); g.addColorStop(1, 'rgba(6,50,104,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fill(); ctx.restore(); },
      back() {}, front() {},
    };
  }
})();
