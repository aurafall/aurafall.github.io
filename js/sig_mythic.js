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
  // THOUSAND EYES — you covered your own, so they opened for you. Behind you hangs an eye as big as a
  // house, and out of the dark round it, on nerves, come the others: wet, shot with blood, no two the
  // same colour, turning together to look wherever you go. Behind those there are more, small, further
  // back than there ought to be room for. They blink out of time. Then all of them look at one thing: you.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V, FL = ['#160624', '#5a2478', '#a05ac8', '#f0ccff'], NE = 15, PER = 9;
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
      ctx.rotate(rot); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 1.04, 0, TAU); ctx.clip(); const lid = (s, k) => { const y0 = -r * 1.1 * s, yk = s * (-r * 1.05 + r * 2.1 * k); ctx.beginPath(); ctx.moveTo(-r * 1.2, y0); ctx.lineTo(r * 1.2, y0); ctx.lineTo(r * 1.2, s * r * 0.1); ctx.quadraticCurveTo(0, yk * 2 - s * r * 0.1, -r * 1.2, s * r * 0.1); ctx.closePath(); const q = ctx.createLinearGradient(0, y0, 0, yk); q.addColorStop(0, '#2c0e42'); q.addColorStop(0.7, '#7a3a9e'); q.addColorStop(1, '#c48ae0'); ctx.fillStyle = q; ctx.fill(); ctx.strokeStyle = '#1a0628'; ctx.lineWidth = r * 0.07; ctx.stroke(); }; lid(1, 0.13 + 0.44 * b); lid(-1, 0.07 + 0.42 * b); ctx.restore(); ctx.strokeStyle = '#1a0628'; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.arc(0, 0, r * 1.02, 0, TAU); ctx.stroke(); ctx.restore();
    }
    // the dark it all comes out of, and everything in there looking back
    const DEEP = () => F.canvas('tedeep', 380, 380, (g) => {
      g.drawImage(F.tex('tedeep0', 380, 380, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y), a = Math.atan2(y, x), ed = F.fbm(Math.cos(a) * 3 + 5, Math.sin(a) * 3 + 5, r * 2, 4), al = K.ease(cl((0.97 - r - (ed - 0.5) * 0.5) / 0.26)); if (al < 0.01) return null; const w = F.fbm(x * 2 + 4, y * 2, 3.4, 3) * 2, m = Math.pow(F.ridge(x * 2.4 + w, y * 2.4 - w, 5.4, 4), 3), k = cl(1.1 - r); return [16 + 96 * m * k + 18 * k, 4 + 22 * m * k, 30 + 124 * m * k + 26 * k, al * 0.97]; }), 0, 0);
      const r = K.rng(404), done = []; for (let i = 0; i < 900 && done.length < 120; i++) { const a = r() * TAU, d = 34 + Math.pow(r(), 0.8) * 132, s = 2.6 + Math.pow(r(), 2.4) * 11 * (1 - d / 240), x = 190 + Math.cos(a) * d, y = 190 + Math.sin(a) * d; if (done.some((q) => Math.hypot(q[0] - x, (q[1] - y) * 1.3) < (q[2] + s) * 1.15)) continue; done.push([x, y, s]); const c = IR[done.length % 5], al = 0.95 - (d / 190) * 0.5; g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.7); g.globalAlpha = al; g.beginPath(); g.moveTo(-s * 1.25, 0); g.quadraticCurveTo(0, -s * 1.15, s * 1.25, 0); g.quadraticCurveTo(0, s * 0.95, -s * 1.25, 0); g.fillStyle = '#e8d4ee'; g.fill(); g.save(); g.clip(); g.fillStyle = `rgb(${c[1]})`; g.beginPath(); g.arc(0, -s * 0.05, s * 0.56, 0, TAU); g.fill(); g.fillStyle = '#08010e'; g.beginPath(); g.arc(0, -s * 0.05, s * 0.27, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-s * 0.2, -s * 0.25, s * 0.12, 0, TAU); g.fill(); g.restore(); g.strokeStyle = '#7a3a9e'; g.lineWidth = Math.max(0.7, s * 0.16); g.stroke(); g.restore(); }
    });
    // ---- where each one hangs, and how it is made
    const EY = Array.from({ length: NE }, (_, i) => { const u = (i + 0.5) / NE, a = -0.5 + u * (Math.PI + 1.0), R = 6.7 + 2.7 * (i % 3 === 1 ? 1 : i % 3 === 2 ? 0.45 : 0); return { x: -Math.cos(a) * R * 1.06, z: 3.4 + Math.sin(a) * (R * 1.3 + 6.2 * Math.sin(Math.max(0, a) > 0 && a < Math.PI ? a : 0)), y: -1.4 + 1.5 * ((i * 7) % 5) / 4, r: 0.72 + 0.62 * A.hash(i * 5.7 + 1), n: i, ph: A.hash(i * 3.3) * TAU }; });
    const GE = (I) => { const o = I.st.O; return [o[0], BY(o[1] - 1.4, o[2] + 9.4) + 0.12 * Math.sin(I.t * 0.8)]; }, GRR = 3.3;
    function pos(I, e) { const o = I.st.O, t = I.t, k = I.st.up; return [o[0] + e.x * k - I.st.vx * 0.06 * (1 + e.r) + 0.22 * Math.sin(t * 0.8 + e.ph), BY(o[1] + e.y, o[2] + 3 + (e.z - 3) * k + 0.3 * Math.sin(t * 1.05 + e.ph * 2)) - I.st.vy * 0.05]; }
    function swarm(ctx, I, h, front) {
      const st = I.st, t = I.t, o = st.O; ctx.lineCap = 'round';
      if (!front) {
        const G = GE(I), [gx, gy] = G; { const r = 12.4; ctx.save(); ctx.translate(o[0], BY(o[1], o[2] + 7.4)); ctx.rotate(0.05 * Math.sin(t * 0.3)); ctx.globalAlpha = st.up; ctx.drawImage(DEEP(), -r, -r, r * 2, r * 2); ctx.restore(); }
        // the nerves
        for (const e of EY) { const p = pos(I, e), bx = o[0] + e.x * 0.1, by = BY(o[1] - 1, o[2] + 4.4), mx = o[0] + e.x * 0.62 + 0.5 * Math.sin(t * 0.9 + e.ph), my = by + (p[1] - by) * 0.3 + 1.1 + 0.3 * Math.sin(t * 1.2 + e.ph), w = 0.3 + e.r * 0.16; F.metal(ctx, (g) => { g.moveTo(bx, by); g.bezierCurveTo((bx + mx) / 2, by + 0.6, mx, my, p[0], p[1]); }, w, FL); }
        // the great one: flesh round it, lashes, and the eye itself
        ctx.save(); ctx.translate(gx, gy); const R = GRR, op = 1 - 0.9 * st.gb, W = R * 1.62; for (let i = 0; i < 17; i++) { const u = (i / 16) * 2 - 1, bx = u * W * 0.94, hy = -R * 1.02 * (1 - u * u) * (0.35 + 0.65 * op) - 0.25, a = -Math.PI / 2 + u * 1.05 + 0.05 * Math.sin(t * 1.3 + i), l = 1.5 + 0.7 * (1 - Math.abs(u)); ctx.fillStyle = '#1a0628'; ctx.beginPath(); ctx.moveTo(bx - 0.2, hy); ctx.quadraticCurveTo(bx + Math.cos(a) * l * 0.5 - 0.1, hy + Math.sin(a) * l * 0.6, bx + Math.cos(a) * l + u * 0.35, hy + Math.sin(a) * l); ctx.quadraticCurveTo(bx + Math.cos(a) * l * 0.5 + 0.18, hy + Math.sin(a) * l * 0.5, bx + 0.2, hy); ctx.fill(); ctx.strokeStyle = '#8a4ab0'; ctx.lineWidth = 0.05; ctx.stroke(); }
        const almond = (k, q) => { ctx.beginPath(); ctx.moveTo(-W * k, 0.1); ctx.quadraticCurveTo(0, -R * 2.02 * q * op - (k - 1) * 3.4, W * k, 0.1); ctx.quadraticCurveTo(0, R * 1.8 * q * op + (k - 1) * 3.2, -W * k, 0.1); ctx.closePath(); }; for (const [k, c] of [[1.2, '#1a0628'], [1.17, '#5a2478'], [1.1, '#9a52c0'], [1.045, '#e6b4f6'], [1.015, '#2a0a3c']]) { almond(k, 1); ctx.fillStyle = c; ctx.fill(); }
        almond(1, 1); ctx.save(); ctx.clip(); ctx.drawImage(BALL(0), -W, -W, W * 2, W * 2); const g = st.gg, d = Math.hypot(g[0], g[1]), f = Math.sqrt(Math.max(0.3, 1 - d * d)), ri = R * 0.8; ctx.save(); ctx.translate(g[0] * R * 0.8, g[1] * R * 0.6); ctx.rotate(Math.atan2(g[1], g[0])); ctx.scale(f, 1); ctx.fillStyle = 'rgba(30,4,50,0.5)'; ctx.beginPath(); ctx.arc(0, 0, ri * 1.08, 0, TAU); ctx.fill(); ctx.drawImage(IRIS(0), -ri, -ri, ri * 2, ri * 2); const ps = ri * 0.42 * (1.15 - 0.62 * st.wide); ctx.fillStyle = '#05010a'; ctx.beginPath(); ctx.ellipse(0, 0, ps * (0.62 + 0.1 * Math.sin(t)), ps * 1.35, -Math.atan2(g[1], g[0]), 0, TAU); ctx.fill(); ctx.restore(); const sh = ctx.createLinearGradient(0, -R, 0, R * 0.2); sh.addColorStop(0, 'rgba(20,2,36,0.75)'); sh.addColorStop(1, 'rgba(20,2,36,0)'); ctx.fillStyle = sh; ctx.fillRect(-W, -R * 1.1, W * 2, R * 1.4); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(-R * 0.34, -R * 0.36, R * 0.17, R * 0.1, -0.5, 0, TAU); ctx.fill(); ctx.restore(); ctx.restore();
      }
      EY.forEach((e, i) => { if ((e.y > 0.02 && Math.abs(e.x) > 4.6) !== front) return; const p = pos(I, e), q = st.E[i]; eye(ctx, p[0], p[1], e.r * st.up * (1 + 0.12 * st.wide), q.g, q.b, e.n, 1.15 - 0.6 * st.wide, 0.25 * Math.sin(e.ph)); });
    }
    const MID = (I) => { const o = I.st.O; return [o[0], o[1] - 0.5, o[2] + 7.4]; };
    V.def('eyelet', (g, c, v, N) => { const m = N / 2; g.fillStyle = V.rgba(V.hot(c, 0.75), 1); g.beginPath(); g.moveTo(N * 0.06, m); g.quadraticCurveTo(m, N * 0.08, N * 0.94, m); g.quadraticCurveTo(m, N * 0.92, N * 0.06, m); g.fill(); g.fillStyle = V.rgba(c, 1); g.beginPath(); g.arc(m, m, N * 0.19, 0, TAU); g.fill(); g.fillStyle = '#0a0212'; g.beginPath(); g.ellipse(m, m, N * 0.06, N * 0.15, 0, 0, TAU); g.fill(); });
    const teVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => swarm(ctx, I, h, pass === 'solidFront') },
      { kind: 'draw', draw: (ctx, I, h, pass) => { if (pass !== 'back') return; const st = I.st, G = GE(I), g = st.gg; K.add(ctx); K.glow(ctx, '#9a3aff', G[0], G[1], 9, 0.06 + 0.16 * st.wide); const R = GRR * 0.74, n = V.tex('ring', '#e0a0ff'); ctx.globalAlpha = (0.35 + 0.4 * st.wide) * (1 - st.gb); ctx.drawImage(n, G[0] + g[0] * 2.6 - R, G[1] + g[1] * 2 - R, R * 2, R * 2); ctx.globalAlpha = 1; K.norm(ctx); } },
      { local: 1, at: MID, shape: { k: 'shell', r: 10.5, r0: 6 }, rate: 7, life: [0.8, 1.6], tex: 'eyelet', size: [0, 0.42, 0.42, 0], sj: [0.6, 1.6], alpha: [0, 1, 1, 0], pick: ['#b05aff', '#ff5a9a', '#4ad8e0', '#ffc040'], rot: [-0.3, 0.3] },
      { at: (I, h) => [h.x, h.y, h.z + 0.1], shape: { k: 'disk', r: 6 }, rate: 26, life: [2, 3.4], speed: [0.8, 2], dir: 'up', tex: 'dust', size: [0.07, 0.13, 0.04], alpha: [0, 1, 0], pick: ['#d09aff', '#ffffff', '#8a3aff'] },
      { lo: 1, side: -1, local: 1, at: MID, shape: { k: 'ring', r: 9.5, r0: 6, axis: () => V.plane([0, C, S]) }, rate: 5, prewarm: 4, life: [3, 4.5], orbit: 0.12, tex: 'wisp', size: [1.4, 2.4, 2.8], alpha: [0, 0.32, 0], pick: ['#8a3aff', '#5a1a9a', '#c84aff'], rot: [0, TAU], spin: [-0.3, 0.3] },
      { kind: 'ring', local: 1, at: MID, axis: () => V.plane([0, C, S]), fire: (I) => I.st.now, life: 1.4, r: [4.5, 15], alpha: [0.6, 0.35, 0], width: [0.22, 0.12, 0.03], color: ['#ffffff', '#c87aff', '#5a1a9a'] },
    ];
    SIG.thousandeyes = {
      vfx: teVfx,
      soft: 1,
      reach: { rx: 14, up: 28, dn: 8 },
      plateZ: 27.2,
      view: { k: 0.42, y: -4.6 },
      init(I, st) { st.ct = 3; st.age = 0; st.up = 0; st.wide = 0; st.hand = 0; st.vx = 0; st.vy = 0; st.gb = 0; st.gbt = 3; st.gg = [0, 0]; st.look = [0, 0.1]; st.lt = 0; st.now = false; st.O = [0, 0, 0]; st.E = EY.map((e) => ({ g: [0, 0], b: 0, bt: 1 + 5 * A.hash(e.n * 9.1), d: [0, 0], dt: 0 })); },
      tint() { return { c: [216, 176, 255], k: 0.4, e: 0.04, ol: 1.4 }; },
      light(I) { return { r: 21, c: '#b48aff', f: 1, g: 0.4 + 0.3 * ((I.st && I.st.wide) || 0) }; },
      // the hand over your face drops for the stare, and you look out with them
      pose(I) { const b = I.st.hand || 0; if (b < 0.01) return null; const cur = (I.mant && I.mant.cur) || {}, m = (k, v) => (cur[k] || 0) * (1 - b) + v * b; return { armL: m('armL', 0.35), armLside: m('armLside', 0.55), look: m('look', 0.3), roll: m('roll', 0), lean: m('lean', -0.04) }; },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12, was = st.ct, k = Math.min(1, dt * 6); st.age += dt; st.up = K.ease(cl(st.age / 0.9)); st.O = [h.x, h.y, h.z]; if (st.lx !== undefined && dt > 0) { st.vx += (Math.max(-9, Math.min(9, (h.x - st.lx) / dt)) - st.vx) * k; st.vy += (Math.max(-9, Math.min(9, (h.y - st.ly) / dt)) - st.vy) * k; } st.lx = h.x; st.ly = h.y;
        st.ct = (st.ct + dt) % PER; const stare = st.ct > PER - 2.2; st.now = was <= PER - 2.2 && stare; st.wide += ((stare ? 1 : 0) - st.wide) * Math.min(1, dt * (stare ? 14 : 3)); st.hand += ((stare ? 1 : 0) - st.hand) * Math.min(1, dt * 7);
        // they look where you are going; standing, they look about, mostly at you; at the stare, straight out
        st.lt -= dt; if (st.lt <= 0) { st.lt = A.rnd(0.7, 2.2); st.look = Math.random() < 0.4 ? [0, 0.55] : [A.rnd(-0.55, 0.55), A.rnd(-0.3, 0.5)]; } const sp = Math.hypot(st.vx, st.vy) || 1, T = stare ? [0, 0] : mv ? [(st.vx / sp) * 0.6, (st.vy / sp) * 0.5] : st.look, kk = Math.min(1, dt * 13); st.gg = [st.gg[0] + (T[0] * 0.8 - st.gg[0]) * kk, st.gg[1] + (T[1] * 0.8 - st.gg[1]) * kk];
        const blink = (q, s) => { q.bt -= dt; if (q.bt < 0 && !stare) { const u = -q.bt / s; q.b = u < 1 ? Math.sin(Math.PI * u) : 0; if (u >= 1) q.bt = A.rnd(1.6, 6); } else q.b = 0; }; { const q = { bt: st.gbt, b: 0 }; blink(q, 0.34); st.gbt = q.bt; st.gb = q.b; }
        EY.forEach((e, i) => { const q = st.E[i], p = pos(I, e); blink(q, 0.24); q.dt -= dt; if (q.dt <= 0) { q.dt = A.rnd(0.4, 1.8); q.d = [A.rnd(-0.16, 0.16), A.rnd(-0.16, 0.16)]; } let G = T; if (!stare && !mv && T[1] === 0.55) { const dx = h.x - p[0], dy = BY(h.y, h.z + 3) - p[1], l = Math.hypot(dx, dy) || 1; G = [(dx / l) * 0.62, (dy / l) * 0.62]; } q.g = [q.g[0] + (G[0] + (stare ? 0 : q.d[0]) - q.g[0]) * kk, q.g[1] + (G[1] + (stare ? 0 : q.d[1]) - q.g[1]) * kk]; });
      },
      ground(ctx, I, h) { ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.fillStyle = 'rgba(20,4,36,0.35)'; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, TAU); ctx.fill(); K.add(ctx); K.glow(ctx, '#8a3aff', 0, 0, 8, 0.34 + 0.3 * I.st.wide); K.norm(ctx); ctx.restore(); },
      back() {}, front() {},
    };
  }

  // =====================================================================
  // HELIOS — you wear the sun: a ball of fire behind your head, boiling, spotted and turning,
  // with loops of flame rising off it and a corona of tongues and long rays. A small sundial
  // lies under your feet and you are its gnomon; sunflowers spring up round you and turn their
  // faces to follow you. You spread your arms to it. Every few seconds it flares: a loop erupts,
  // the corona leaps out, a shock ring flies off, and your arms fly open.
  // =====================================================================
  {
    const GOLD = '#ffd23a', ORG = '#ff8a1a', WHITE = '#fffbe0', PER = 9, CR = 1.9;
    const CAMV = [0, C, S];
    const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    const flareAt = (c) => (c < 0.22 ? K.ease(c / 0.22) : c < 1.9 ? 1 - K.ease((c - 0.22) / 1.68) : 0);
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    // the sun turns about a tipped axis, so what is on its face (cells, spots, loops) slides
    // across the ball and round its rim: it is a ball of fire, not a picture of one
    const pr = (c, v, R) => [c[0] + v[0] * R, BY(c[1] + v[1] * R, c[2] + v[2] * R)];
    const NG = 30, GRN = [];
    for (let i = 0; i < NG; i++) {
      const zz = 1 - (2 * (i + 0.5)) / NG, rr = Math.sqrt(1 - zz * zz), a = i * 2.39996;
      GRN.push({ d: [Math.cos(a) * rr, Math.sin(a) * rr, zz], r: 0.2 + A.hash(i * 7.7) * 0.16, k: A.hash(i * 2.9), i });
    }
    const SPOT = [{ d: nrm([0.9, 0.2, 0.32]), r: 0.12 }, { d: nrm([-0.62, -0.72, -0.22]), r: 0.1 }];
    // prominences: loops of fire rooted on the surface; the first one erupts in the flare
    const LOOP = [
      { a: nrm([0.15, -0.96, 0.2]), b: nrm([0.58, -0.8, 0.12]), h: 0.62 },
      { a: nrm([-0.92, 0.3, -0.12]), b: nrm([-0.74, 0.58, 0.2]), h: 0.46 },
      { a: nrm([0.42, 0.6, -0.68]), b: nrm([0.1, 0.86, -0.5]), h: 0.52 },
      { a: nrm([-0.3, -0.42, 0.86]), b: nrm([0.06, -0.58, 0.81]), h: 0.4 },
      { a: nrm([0.95, -0.1, -0.28]), b: nrm([0.8, 0.1, -0.58]), h: 0.36 },
    ];
    // high behind your head, and always behind you in depth whichever way you face
    function centre(h) { const d = K.dirs(h); return [h.x - d.fx * 1.3, h.y - 0.9 - 0.7 * Math.max(0, d.fy), h.bz + 7.2]; }
    function turn(v, a) {
      const ca = Math.cos(a), sa = Math.sin(a), x = v[0] * ca - v[1] * sa, y = v[0] * sa + v[1] * ca, z = v[2];
      const tc = Math.cos(0.38), ts = Math.sin(0.38);
      return [x, y * tc - z * ts, y * ts + z * tc];
    }
    // a loop's points, out from the surface and back
    function loopPts(L, j, R, rot, er) {
      const out = [], n = 14, hk = L.h * (j === 0 ? 1 + 2.2 * er : 1);
      for (let k = 0; k <= n; k++) {
        const u = k / n, v = nrm([L.a[0] + (L.b[0] - L.a[0]) * u, L.a[1] + (L.b[1] - L.a[1]) * u, L.a[2] + (L.b[2] - L.a[2]) * u]);
        const s = Math.sin(Math.PI * u), r = R * (0.98 + hk * s * (1 + 0.25 * s));
        out.push(turn([v[0] * r, v[1] * r, v[2] * r], rot));
      }
      return out;
    }
    // loops of fire standing off the rim (what is over the face of the ball is not drawn)
    function loops(ctx, c, x, y, R, rot, er, t) {
      ctx.save(); ctx.beginPath(); ctx.rect(x - 30, y - 30, 60, 60); ctx.arc(x, y, R * 0.985, 0, TAU, true); ctx.clip();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      LOOP.forEach((L, j) => {
        const P = loopPts(L, j, R, rot, er), w = j === 0 ? 1 + 1.2 * er : 1, fl = 0.85 + 0.15 * Math.sin(t * 5 + j * 2);
        ctx.beginPath();
        P.forEach((p, k) => { const px = c[0] + p[0], py = BY(c[1] + p[1], c[2] + p[2]); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
        K.norm(ctx); ctx.strokeStyle = 'rgba(236,72,12,' + (0.78 * fl).toFixed(3) + ')'; ctx.lineWidth = 0.3 * w; ctx.stroke();
        K.add(ctx); ctx.strokeStyle = A.rgb(ORG, 0.7 * fl); ctx.lineWidth = 0.15 * w; ctx.stroke();
        ctx.strokeStyle = A.rgb('#fff0b0', 0.8 * fl); ctx.lineWidth = 0.055 * w; ctx.stroke();
      });
      ctx.restore(); K.add(ctx);
    }
    // the ball itself: brightest in the middle, deeper and redder to the rim (no lit side: it
    // makes its own light), boiling cells and dark spots riding round on it
    function disc(ctx, I, h, front) {
      const st = I.st, t = I.t, f = st.f, c = st.c;
      if ((c[1] >= h.y) !== front) return;
      const x = c[0], y = BY(c[1], c[2]), R = st.R, rot = t * 0.33, er = st.er;
      const g = ctx.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, '#fff8d0'); g.addColorStop(0.42, '#ffe680'); g.addColorStop(0.74, '#ffc236'); g.addColorStop(0.92, '#ff9818'); g.addColorStop(1, '#ee6410');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.clip();
      // granules: flattened toward the rim as the ball turns them away
      K.add(ctx);
      for (const G of GRN) {
        if (I.q < 0.7 && G.i & 1) continue;
        const v = turn(G.d, rot), fc = v[1] * C + v[2] * S;
        if (fc < 0.1) continue;
        const ox = v[0] * R, oy = (v[1] * S - v[2] * C) * R, b = Math.sin(t * 1.4 + G.k * 20);
        ctx.save(); ctx.translate(x + ox, y + oy); ctx.rotate(Math.atan2(oy, ox)); ctx.scale(fc, 1);
        K.glow(ctx, G.k > 0.5 ? '#ffffff' : '#ffe890', 0, 0, G.r * R, (0.16 + 0.22 * b * b) * Math.min(1, fc * 2));
        ctx.restore();
      }
      K.norm(ctx);
      for (const P of SPOT) {
        const v = turn(P.d, rot), fc = v[1] * C + v[2] * S;
        if (fc < 0.06) continue;
        const ox = v[0] * R, oy = (v[1] * S - v[2] * C) * R;
        ctx.save(); ctx.translate(x + ox, y + oy); ctx.rotate(Math.atan2(oy, ox)); ctx.scale(fc, 1);
        ctx.globalAlpha = Math.min(1, fc * 3);
        ctx.fillStyle = 'rgba(200,90,10,0.55)'; ctx.beginPath(); ctx.arc(0, 0, P.r * R, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(90,26,0,0.8)'; ctx.beginPath(); ctx.arc(0.02, 0, P.r * R * 0.48, 0, TAU); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    // the corona: soft rays and flickering tongues of flame round the rim (light, so it blooms).
    // A ball looks round from every side, so this ring of fire is right from every side too.
    function tongues(ctx, x, y, R, t, f, k, col, ph, N) {
      ctx.fillStyle = col; ctx.beginPath();
      const hw = (TAU / N) * 0.78, r0 = R * 0.96;
      for (let i = 0; i < N; i++) {
        const a = ((i + ph * 0.37) / N) * TAU + t * 0.05, fl = 0.5 + 0.5 * Math.sin(t * 2.6 + i * 1.9 + ph * 3), fl2 = Math.sin(t * 4.7 + i * 2.7 + ph);
        const L = R * (0.2 + 0.36 * fl * fl + 0.08 * fl2) * k * (1 + 1.5 * f), bend = 0.2 * Math.sin(t * 1.7 + i * 0.9 + ph), r1 = R + L, m = R + L * 0.55;
        ctx.moveTo(x + Math.cos(a - hw) * r0, y + Math.sin(a - hw) * r0);
        ctx.quadraticCurveTo(x + Math.cos(a - hw * 0.5 + bend * 0.5) * m, y + Math.sin(a - hw * 0.5 + bend * 0.5) * m, x + Math.cos(a + bend) * r1, y + Math.sin(a + bend) * r1);
        ctx.quadraticCurveTo(x + Math.cos(a + hw * 0.5 + bend * 0.5) * m, y + Math.sin(a + hw * 0.5 + bend * 0.5) * m, x + Math.cos(a + hw) * r0, y + Math.sin(a + hw) * r0);
        ctx.closePath();
      }
      ctx.fill();
    }
    function corona(ctx, I, h, front) {
      const st = I.st, t = I.t, f = st.f, c = st.c;
      if ((c[1] >= h.y) !== front) return;
      const x = c[0], y = BY(c[1], c[2]), R = st.R, lo = I.q < 0.7, Rh = R + 0.9;
      K.add(ctx);
      // the halo: a ring of light outside the rim, never over the face
      const HR = Rh * (2.4 + 0.8 * f), hg = ctx.createRadialGradient(x, y, R * 0.97, x, y, HR);
      hg.addColorStop(0, A.rgb('#ffd860', 0.34 + 0.16 * f)); hg.addColorStop(0.16, A.rgb(GOLD, 0.22 + 0.12 * f)); hg.addColorStop(0.42, A.rgb(ORG, 0.12 + 0.1 * f)); hg.addColorStop(1, A.rgb(ORG, 0));
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(x, y, HR, 0, TAU); ctx.arc(x, y, R * 0.97, 0, TAU, true); ctx.fill();
      // long soft rays, turning slowly
      const RL = Rh * (2.3 + 0.9 * f), rg = ctx.createRadialGradient(x, y, R, x, y, RL);
      rg.addColorStop(0, A.rgb(WHITE, 0.26 + 0.18 * f)); rg.addColorStop(0.3, A.rgb(GOLD, 0.14 + 0.14 * f)); rg.addColorStop(1, A.rgb(GOLD, 0));
      ctx.fillStyle = rg; ctx.beginPath();
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU - t * 0.07, L = (i % 2 ? 0.62 : 1) * RL * (0.9 + 0.1 * Math.sin(t * 1.3 + i)), w = i % 2 ? 0.045 : 0.07;
        ctx.moveTo(x + Math.cos(a - w) * R, y + Math.sin(a - w) * R); ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); ctx.lineTo(x + Math.cos(a + w) * R, y + Math.sin(a + w) * R); ctx.closePath();
      }
      ctx.fill();
      loops(ctx, c, x, y, R, t * 0.33, st.er, t);
      tongues(ctx, x, y, R, t, f, 1, A.rgb('#ff6a14', 0.4 + 0.2 * f), 0, lo ? 18 : 26);
      tongues(ctx, x, y, R, t, f, 0.6, A.rgb('#ffd650', 0.5 + 0.25 * f), 1, lo ? 16 : 22);
      // the flare: a shock ring flies off the sun
      if (st.ct < 1.6) {
        const e = st.ct / 1.6, r = R * (1.1 + 2.4 * K.ease(e));
        ctx.strokeStyle = A.rgb('#fff2b0', 0.45 * (1 - e)); ctx.lineWidth = 0.35 * (1 - e) + 0.04; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
        ctx.strokeStyle = A.rgb(ORG, 0.4 * (1 - e)); ctx.lineWidth = 0.9 * (1 - e); ctx.stroke();
      }
      K.norm(ctx);
    }
    // the floor: a small sundial, and you are its gnomon
    const R0 = 2.15, R1 = 2.75;
    function dial(ctx, I) {
      const st = I.st, f = st.f, sa = st.sun;
      K.add(ctx);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R1 + 0.5);
      g.addColorStop(0, A.rgb(GOLD, 0.16 + 0.22 * f)); g.addColorStop(0.75, A.rgb(ORG, 0.08 + 0.1 * f)); g.addColorStop(1, A.rgb(ORG, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R1 + 0.5, 0, TAU); ctx.fill();
      K.norm(ctx);
      const sx = Math.cos(sa), sy = Math.sin(sa);
      ctx.fillStyle = 'rgba(70,34,0,0.32)';
      ctx.beginPath(); ctx.moveTo(-sy * 0.4, sx * 0.4); ctx.lineTo(sx * R0 - sy * 0.06, sy * R0 + sx * 0.06); ctx.lineTo(sx * R0 + sy * 0.06, sy * R0 - sx * 0.06); ctx.lineTo(sy * 0.4, -sx * 0.4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(150,90,10,0.6)'; ctx.lineWidth = 0.05;
      ctx.beginPath(); ctx.arc(0, 0, R0, 0, TAU); ctx.moveTo(R1, 0); ctx.arc(0, 0, R1, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(255,214,90,0.24)'; ctx.beginPath(); ctx.arc(0, 0, R1, 0, TAU); ctx.arc(0, 0, R0, 0, TAU, true); ctx.fill();
      const hr = ((Math.round(((sa + Math.PI / 2) / TAU) * 12) % 12) + 12) % 12;
      ctx.font = '600 0.26px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU - Math.PI / 2, r = (R0 + R1) / 2 + 0.03;
        ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = i === hr ? '#fff6c8' : 'rgba(130,70,0,0.8)'; ctx.fillText(ROMAN[i], 0, 0);
        ctx.restore();
      }
      K.add(ctx);
      { const a = (hr / 12) * TAU - Math.PI / 2, r = (R0 + R1) / 2; K.glow(ctx, GOLD, Math.cos(a) * r, Math.sin(a) * r, 0.6, 0.7); }
      if (st.ct < 1.8) {
        const e = st.ct / 1.8, r = 0.8 + K.ease(e) * 5;
        ctx.strokeStyle = A.rgb(GOLD, 0.65 * (1 - e)); ctx.lineWidth = 0.3 * (1 - e) + 0.05; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
      }
      K.norm(ctx);
    }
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
    function emberUpd(p, dt) { p.vz += dt * 0.6; p.x += Math.sin(p.ph + p.age * 3) * dt * 0.3; }
    // ---- particle layers: the sun's light filling the sky behind it, the solar wind streaming off
    // its rim, a burst of sparks and a ring flying out across the sky when it flares, golden pollen
    // hanging in the light round you, and petals shaken loose from the sunflowers
    const HV = A.FX.V, HPL = HV.plane([0, C, S]), SC = (I, h) => (I.st.c && I.st.c[2] ? I.st.c : centre(h));
    const heVfx = () => [
      { kind: 'glow', side: -1, at: SC, r: 8, sy: 1, color: '#ffb030', alpha: 0.12 },
      { side: -1, at: SC, shape: { k: 'ring', r: CR * 1.15, r0: CR * 0.95, axis: () => HPL }, rate: 34, life: [0.8, 1.4], speed: [2.5, 4], drag: 0.4, tex: 'streak', stretch: 0.25, maxLen: 1.4, size: [0.06, 0.05, 0], alpha: [0, 0.8, 0], pick: ['#fff0a0', '#ffc840', '#ff9a2a'] },
      { side: -1, at: SC, shape: { k: 'ring', r: CR * 1.1, r0: CR * 0.9, axis: () => HPL }, rate: 80, life: [0.6, 1.1], speed: [3.5, 6], drag: 1.2, tex: 'spark', size: [0.15, 0.1, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#fff0a0', '#ffb030'], when: (I) => (I.st.ct < 0.5 ? 1 : 0) },
      { kind: 'ring', side: -1, at: SC, axis: () => HPL, fire: (I) => { const f = I.st.ct < 0.3 && !I.st._fr; I.st._fr = I.st.ct < 0.3; return f; }, life: 1.4, r: [CR * 1.2, 7.5], alpha: [0.4, 0.15, 0], width: [0.14, 0.06, 0.02], color: ['#fff0b0', '#ffd23a', '#ff6a10'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 4.5, r0: 1, h: 5 }, rate: 12, life: [2, 3.5], speed: [0.1, 0.3], dir: 'up', spread: 0.8, tex: 'dust', size: 0.06, alpha: [0, 0.9, 0], pick: ['#fff0a0', '#ffd23a'] },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 2], shape: { k: 'cyl', r: 4.5, r0: 2, h: 2 }, rate: 3, life: [2.5, 3.5], orbit: 0.5, speed: [0.3, 0.6], dir: 'down', spread: 0.6, tex: 'petal', size: 0.16, sj: [0.7, 1.2], alpha: [0, 1, 1, 0], pick: ['#ffd23a', '#f0b020'], rot: [0, TAU], spin: [-4, 4] },
    ];
    SIG.helios = {
      vfx: heVfx,
      reach: { rx: 14, up: 20, dn: 10 },
      plateZ: 14.8,
      view: { k: 0.6, y: -3.4 },
      init(I, st) { st.ct = PER - 2.2; st.f = 0; st.fl = new Map(); st.sun = -2.2; st.em = 0; st.c = [0, 0, 0]; st.fa = 0; st.R = CR; st.er = 0; },
      tint(I) { const f = (I.st && I.st.f) || 0; return { c: [255, 214, 140], k: 0.3 + 0.1 * f, e: 0.12 + 0.2 * f, ol: 1.2 }; },
      light(I) { const f = I.st.f || 0; return { r: 11 + 5 * f, c: GOLD, f: 0.9 + 0.9 * f }; },
      // in the flare your arms fly open and your head goes back
      pose(I) {
        const b = I.st.fa || 0;
        if (b < 0.01) return {};
        const cur = (I.mant && I.mant.cur) || {}, m = (k, v) => (cur[k] || 0) * (1 - b) + v * b;
        return { armL: m('armL', 0.1), armR: m('armR', 0.1), armLside: m('armLside', 2.35), armRside: m('armRside', -2.35), look: m('look', 0.62), lean: m('lean', -0.18) };
      },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.f = flareAt(st.ct);
        st.R = CR * (1 + 0.08 * st.f);
        st.er = st.ct < 2.6 ? Math.sin(Math.PI * Math.min(1, st.ct / 2.6)) : 0;
        st.fa += ((st.ct < 1.5 ? 1 : 0) - st.fa) * Math.min(1, dt * (st.ct < 1.5 ? 12 : 3));
        st.sun += dt * 0.26;
        st.c = centre(h);
        flowers(st, h, dt);
        st.em += dt * (5 + 26 * st.f) * I.q;
        while (st.em > 1) {
          st.em -= 1;
          const a = Math.random() * TAU, b = Math.acos(A.rnd(-1, 1)), r = CR * A.rnd(1, 2.4), c = st.c;
          I.add({ x: c[0] + Math.cos(a) * Math.sin(b) * r, y: c[1] + Math.sin(a) * Math.sin(b) * r, z: c[2] + Math.cos(b) * r, vz: A.rnd(0.6, 1.6), life: A.rnd(1, 2), sz: A.rnd(0.07, 0.14), c: Math.random() < 0.5 ? GOLD : ORG, add: 1, ph: Math.random() * TAU, upd: emberUpd,
            draw(ctx, p, bx, by, al) { K.glow(ctx, p.c, bx, by, p.sz * 4, al); } });
        }
      },
      ground(ctx, I, h) { ctx.save(); K.ground(ctx, h.x, h.y, h.z); dial(ctx, I); ctx.restore(); },
      solidBack(ctx, I, h) { sideFlowers(ctx, I, h, false); disc(ctx, I, h, false); },
      solidFront(ctx, I, h) { sideFlowers(ctx, I, h, true); disc(ctx, I, h, true); },
      back(ctx, I, h) { corona(ctx, I, h, false); },
      front(ctx, I, h) { corona(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st, f = st.f, c = st.c;
        if (h.faces && h.faces.length) { K.add(ctx); facesPath(ctx, h.faces); ctx.fillStyle = A.rgb(GOLD, 0.08 + 0.26 * f); ctx.fill(); K.norm(ctx); }
        if (f > 0.02) { K.add(ctx); K.glow(ctx, '#fff4c0', c[0], BY(c[1], c[2]), st.R * 1.4, 0.22 * f); K.norm(ctx); }
      },
    };
  }
  // =====================================================================
  // MAELSTROM — you are the eye of it. A tornado of sea water stands up out of a small whirlpool at
  // your feet and turns round you, three times your height, flinging spray off its rim; the wreckage
  // it has swallowed (planks, barrels, a crate, a bottle) rides up inside it. You float in the calm
  // middle, arms raised, slowly turning. Every few seconds it surges: it pulls in tight and tall,
  // throws everything outward, and lets it fall back in.
  // =====================================================================
  {
    const TEAL = '#1ad8ff', FOAM = '#e8ffff', RW = 2.6, PER = 7.5, H = 10.5, R0 = 1.15, R1 = 3.8;
    // the surge: 0 calm → 1 at its tightest, then it lets go
    const surgeAt = (c) => (c < 5 ? 0 : c < 6.1 ? K.ease((c - 5) / 1.1) : c < 6.6 ? 1 - K.ease((c - 6.1) / 0.5) : 0);
    // the funnel's radius at height u (0 feet → 1 top); it pinches as it surges
    const rad = (st, u) => (R0 + (R1 - R0) * Math.pow(u, 1.4)) * (1 - 0.2 * st.sg) + 0.12 * Math.sin(u * 9 - st.rot * 1.3);
    const top = (st) => H * (1 + 0.12 * st.sg);
    // the column's middle line bends and wanders, more the higher up
    const bend = (st, u) => [Math.sin(st.t * 0.7 + u * 2.4) * 0.75 * u * u, Math.cos(st.t * 0.55 + u * 2.0) * 0.5 * u * u];
    // the whirlpool is a real funnel: the further in, the deeper
    const dep = (st, r) => (1.2 + 1.2 * st.sg) * Math.pow(1 - Math.min(1, r / RW), 1.7);
    const SEAC = ['#1aa8e0', '#1590d0', '#1078bc', '#0c64a8', '#0a5294', '#08427c', '#063466', '#052850', '#041e3e', '#03152e'];
    function sea(ctx, I, h) {
      const st = I.st, t = I.t, rot = st.rot, N = SEAC.length;
      const P = (r, a) => [h.x + Math.cos(a) * r, BY(h.y + Math.sin(a) * r, h.z - dep(st, r))];
      for (let i = 0; i < N; i++) {
        const r = RW * Math.pow(1 - i / N, 1.15), cy = BY(h.y, h.z - dep(st, r));
        ctx.fillStyle = SEAC[i]; ctx.globalAlpha = i === 0 ? 0.8 : 1;
        ctx.beginPath(); ctx.ellipse(h.x, cy, r, r * S, 0, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.lineCap = 'round';
      for (let arm = 0; arm < 5; arm++) {
        const Q = new Path2D();
        for (let i = 0; i <= 30; i++) {
          const r = RW - (i / 30) * (RW - 0.3), a = (arm / 5) * TAU + 1.1 * Math.log(RW / r) - rot, q = P(r, a);
          if (i === 0) Q.moveTo(q[0], q[1]); else Q.lineTo(q[0], q[1]);
        }
        ctx.strokeStyle = 'rgba(26,216,255,0.3)'; ctx.lineWidth = 0.3; ctx.stroke(Q);
        ctx.strokeStyle = 'rgba(232,255,255,0.75)'; ctx.lineWidth = 0.07; ctx.stroke(Q);
      }
      ctx.lineCap = 'butt';
      // the white lip where the sea meets the grass
      ctx.save(); K.ground(ctx, h.x, h.y, h.z);
      ctx.strokeStyle = 'rgba(232,255,255,0.8)'; ctx.lineWidth = 0.12; ctx.setLineDash([0.5, 0.3]); ctx.lineDashOffset = -t * 2;
      ctx.beginPath(); ctx.arc(0, 0, RW, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      // the ring of foam thrown out when it lets go
      if (st.ring >= 0) {
        const e = st.ring, r = RW + K.ease(e) * 5.5;
        ctx.strokeStyle = A.rgb('#ffffff', 0.8 * (1 - e)); ctx.lineWidth = 0.16 * (1 - e) + 0.03; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        ctx.fillStyle = A.rgb(FOAM, 0.25 * (1 - e)); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.arc(0, 0, Math.max(0, r - 1.2), 0, TAU, true); ctx.fill();
      }
      ctx.restore();
    }
    // the column of water itself: a sheet (darker where you look through both walls), then the
    // streaks of water racing up and round it, foam-white at the core
    function sheet(ctx, I, h, front) {
      const st = I.st, n = 18, Ht = top(st), L = [], Rr = [];
      for (let i = 0; i <= n; i++) { const u = i / n, r = rad(st, u), z = h.z + u * Ht, b = bend(st, u); L.push([h.x + b[0] - r, BY(h.y + b[1], z)]); Rr.push([h.x + b[0] + r, BY(h.y + b[1], z)]); }
      const rt = rad(st, 1), rb = rad(st, 0), zt = h.z + Ht, bt = bend(st, 1);
      ctx.beginPath();
      ctx.moveTo(L[0][0], L[0][1]);
      for (const q of L) ctx.lineTo(q[0], q[1]);
      ctx.ellipse(h.x + bt[0], BY(h.y + bt[1], zt), rt, rt * S, 0, Math.PI, front ? 0 : TAU, front);
      for (let i = n; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]);
      ctx.ellipse(h.x, BY(h.y, h.z), rb, rb * S, 0, 0, Math.PI, !front);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, BY(h.y, zt), 0, BY(h.y, h.z));
      if (front) { g.addColorStop(0, 'rgba(150,240,255,0.1)'); g.addColorStop(0.6, 'rgba(40,180,240,0.05)'); g.addColorStop(1, 'rgba(20,120,200,0.14)'); }
      else { g.addColorStop(0, 'rgba(90,215,250,0.3)'); g.addColorStop(0.3, 'rgba(30,160,230,0.38)'); g.addColorStop(0.7, 'rgba(10,100,180,0.5)'); g.addColorStop(1, 'rgba(6,60,130,0.62)'); }
      ctx.fillStyle = g; ctx.fill();
      // the rim at the top, all foam
      ctx.lineCap = 'round'; ctx.setLineDash([0.9, 0.5, 0.3, 0.6]); ctx.lineDashOffset = -st.rot * 3;
      ctx.beginPath(); ctx.ellipse(h.x + bt[0], BY(h.y + bt[1], zt), rt, rt * S, 0, front ? 0 : Math.PI, front ? Math.PI : TAU);
      ctx.strokeStyle = 'rgba(232,255,255,0.85)'; ctx.lineWidth = 0.24; ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'butt';
    }
    const NS = 16;
    function streaks(ctx, I, h, front) {
      const st = I.st, t = I.t, Ht = top(st), m = 26;
      ctx.lineCap = 'round';
      for (let k = 0; k < NS; k++) {
        const len = 0.35 + 0.25 * A.hash(k * 3.7), s0 = ((t * (0.22 + 0.1 * A.hash(k)) + A.hash(k * 1.9)) % 1) * (1 + len) - len;
        const a0 = A.hash(k * 5.3) * TAU, tw = 1.6 + 0.6 * A.hash(k * 2.1), w = 0.12 + 0.14 * A.hash(k * 8.1);
        const Pb = new Path2D(), Pc = new Path2D();
        let open = false, any = false;
        for (let i = 0; i <= m; i++) {
          const u = s0 + (i / m) * len;
          if (u < 0 || u > 1) { open = false; continue; }
          const a = a0 + st.rot + tw * u * TAU, r = rad(st, u) * (front ? 1.01 : 0.99);
          const fr = Math.sin(a) > 0;
          if (fr !== front) { open = false; continue; }
          const b = bend(st, u), x = h.x + b[0] + Math.cos(a) * r, y = BY(h.y + b[1] + Math.sin(a) * r, h.z + u * Ht);
          if (!open) { Pb.moveTo(x, y); Pc.moveTo(x, y); open = true; } else { Pb.lineTo(x, y); Pc.lineTo(x, y); any = true; }
        }
        if (!any) continue;
        ctx.strokeStyle = front ? 'rgba(60,200,255,0.22)' : 'rgba(40,190,255,0.5)'; ctx.lineWidth = w * 2.4; ctx.stroke(Pb);
        K.add(ctx);
        ctx.strokeStyle = front ? 'rgba(220,252,255,0.42)' : 'rgba(220,252,255,0.75)'; ctx.lineWidth = w * 0.55; ctx.stroke(Pc);
        K.norm(ctx);
      }
      ctx.lineCap = 'butt';
    }
    // wreckage, solid: drawn at a point, turned to its heading, faded in and out at the ends
    const KIND = ['plank', 'barrel', 'crate', 'plank', 'bottle', 'barrel', 'plank', 'crate'];
    function piece(ctx, kind, bx, by, dir, spin, al, sc) {
      ctx.save(); ctx.globalAlpha = al; ctx.translate(bx, by); ctx.scale(sc, sc);
      const tb = 0.35 + 0.65 * Math.abs(Math.cos(spin * 0.8));
      if (kind === 'plank') {
        ctx.rotate(dir + spin); ctx.scale(1, tb);
        ctx.fillStyle = '#7a4a22'; ctx.fillRect(-0.55, -0.12, 1.1, 0.24);
        ctx.strokeStyle = '#3a2010'; ctx.lineWidth = 0.04; ctx.strokeRect(-0.55, -0.12, 1.1, 0.24);
        ctx.beginPath(); ctx.moveTo(-0.5, 0); ctx.lineTo(0.5, 0); ctx.stroke();
        ctx.fillStyle = '#2a2a30'; ctx.fillRect(-0.4, -0.04, 0.06, 0.06); ctx.fillRect(0.34, -0.04, 0.06, 0.06);
      } else if (kind === 'barrel') {
        ctx.rotate(spin * 0.5);
        const r = 0.24, hg = 0.34;
        ctx.fillStyle = '#8a5428'; ctx.fillRect(-r, -hg, r * 2, hg * 2);
        ctx.fillStyle = '#4a4a52'; ctx.fillRect(-r, -hg * 0.6, r * 2, 0.05); ctx.fillRect(-r, hg * 0.5, r * 2, 0.05);
        ctx.fillStyle = '#a8703a'; ctx.beginPath(); ctx.ellipse(0, -hg, r, r * S, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#3a2010'; ctx.lineWidth = 0.03; ctx.stroke(); ctx.strokeRect(-r, -hg, r * 2, hg * 2);
      } else if (kind === 'crate') {
        ctx.rotate(spin * 0.7); ctx.scale(1, 0.6 + 0.4 * tb);
        const s = 0.26;
        ctx.fillStyle = '#9a6a30'; ctx.fillRect(-s, -s, s * 2, s * 2);
        ctx.strokeStyle = '#4a2a10'; ctx.lineWidth = 0.035; ctx.strokeRect(-s, -s, s * 2, s * 2);
        ctx.beginPath(); ctx.moveTo(-s, -s); ctx.lineTo(s, s); ctx.moveTo(-s, s * 0.3); ctx.lineTo(s, s * 0.3); ctx.stroke();
      } else {
        ctx.rotate(dir + spin * 1.5);
        ctx.fillStyle = 'rgba(80,200,120,0.9)'; ctx.fillRect(-0.22, -0.08, 0.36, 0.16); ctx.fillRect(0.14, -0.04, 0.12, 0.08);
        ctx.fillStyle = '#e8d8b0'; ctx.fillRect(-0.12, -0.05, 0.14, 0.1);
        ctx.fillStyle = '#c8a070'; ctx.fillRect(0.26, -0.04, 0.05, 0.08);
      }
      ctx.restore();
    }
    function junk(ctx, I, h, front) {
      const st = I.st, Ht = top(st);
      for (const d of st.junk) {
        const r = rad(st, d.u) * 0.82, b = bend(st, d.u), x = h.x + b[0] + Math.cos(d.a) * r, y = h.y + b[1] + Math.sin(d.a) * r;
        if ((Math.sin(d.a) > 0) !== front) continue;
        const al = Math.min(1, d.u * 6, (1 - d.u) * 5);
        if (al <= 0.02) continue;
        piece(ctx, d.kind, x, BY(y, h.z + d.u * Ht), d.a + Math.PI / 2, d.spin, al, 1.25 + 0.3 * d.u);
      }
      // what the surge threw out, falling back
      for (const d of st.fly) {
        if ((d.y >= h.y) !== front) continue;
        piece(ctx, d.kind, d.x, BY(d.y, d.z), d.dir, d.spin, Math.min(1, d.life * 2), 1.4);
      }
    }
    function dropUpd(p, dt) { p.vz -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z < p.gz) p.life = 0; }
    function dropDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(p.c, 0.9 * a); ctx.beginPath(); ctx.arc(bx, by, p.r, 0, TAU); ctx.fill(); }
    function fling(I, h, n, out) {
      const st = I.st, Ht = top(st);
      for (let i = 0; i < n; i++) {
        const u = 0.75 + Math.random() * 0.25, a = Math.random() * TAU, r = rad(st, u), sp = A.rnd(1.5, out);
        // thrown off along the way it is turning (anticlockwise seen from above), a little outward
        const tx = -Math.sin(a), ty = Math.cos(a);
        const b = bend(st, u);
        I.add({ x: h.x + b[0] + Math.cos(a) * r, y: h.y + b[1] + Math.sin(a) * r, z: h.z + u * Ht, gz: h.z, vx: (tx * 0.8 + Math.cos(a) * 0.6) * sp, vy: (ty * 0.8 + Math.sin(a) * 0.6) * sp, vz: A.rnd(0, 3), life: 3, r: A.rnd(0.07, 0.17), c: Math.random() < 0.6 ? FOAM : TEAL, upd: dropUpd, draw: dropDraw });
      }
    }
    // ---- particle layers: streaks of water racing up and round the funnel, mist torn off its rim,
    // foam churning round its foot, bubbles rising inside the water, light off the sea behind, and
    // a ring of spray flying off the top when it lets go
    const onFunnel = (u0, u1, k) => (I, h) => { const st = I.st, u = u0 + Math.random() * (u1 - u0), a = Math.random() * TAU, r = rad(st, u) * k, b = bend(st, u); return [[b[0] + Math.cos(a) * r, b[1] + Math.sin(a) * r, u * top(st)], [Math.cos(a), Math.sin(a), 0]]; };
    const FT = (I, h) => [h.x, h.y, h.z];
    const mlVfx = () => [
      { kind: 'glow', side: -1, at: (I, h) => [h.x, h.y - 1, h.z + 5], r: 7, sy: 1.3, color: '#1ab8ff', alpha: 0.1 },
      { local: 1, at: FT, shape: { k: 'fn', fn: onFunnel(0.05, 1, 1.02) }, rate: 70, life: [0.35, 0.6], speed: [4, 6.5], dir: 'tan', acc: [0, 0, 3], tex: 'streak', stretch: 0.14, maxLen: 1.3, size: [0.05, 0.04, 0.02], alpha: [0, 0.85, 0], pick: ['#e8ffff', '#8aeaff', '#4ad0ff'] },
      { add: 0, solid: 1, local: 1, at: FT, shape: { k: 'fn', fn: onFunnel(0.85, 1, 1) }, rate: 10, life: [1.2, 1.8], speed: [1, 2], dir: 'out', acc: [0, 0, -0.8], tex: 'smoke', size: [0.6, 1.5, 2], alpha: [0, 0.45, 0], pick: ['#e8f8ff', '#c8ecff'], orbit: 1.2 },
      { add: 0, solid: 1, local: 1, at: FT, shape: { k: 'ring', r: RW + 0.2, r0: RW - 0.3 }, rate: 14, prewarm: 2, life: [0.8, 1.3], orbit: 2, speed: [0.2, 0.5], dir: 'up', tex: 'puff', size: [0.3, 0.55, 0.2], alpha: [0, 0.9, 0], pick: ['#ffffff', '#e0f8ff'] },
      { add: 0, solid: 1, local: 1, at: FT, shape: { k: 'fn', fn: onFunnel(0.05, 0.7, 0.85) }, rate: 10, life: [1, 1.6], orbit: 2.4, speed: [1.2, 2], dir: 'up', tex: 'bubble', size: [0.08, 0.14], alpha: [0, 0.9, 0], pick: ['#c8f4ff', '#ffffff'] },
      { kind: 'ring', at: (I, h) => [h.x, h.y, h.z + top(I.st)], fire: (I) => { const f = I.st.thrown && !I.st._th; I.st._th = I.st.thrown; return f; }, life: 1.2, r: [R1, 9], alpha: [0.6, 0.25, 0], width: [0.16, 0.06, 0.02], color: ['#ffffff', '#8aeaff', '#1a78c0'] },
    ];
    SIG.maelstrom = {
      vfx: mlVfx,
      reach: { rx: 15, up: 22, dn: 10 },
      plateZ: 17.8,
      view: { k: 0.42, y: -4.6 },
      init(I, st) {
        st.t = 0; st.ct = 1; st.sg = 0; st.rot = 0; st.sp = 0; st.ring = -1; st.thrown = 0;
        st.junk = KIND.map((kind, i) => ({ kind, a: (i / KIND.length) * TAU, u: (i / KIND.length) * 0.9 + 0.05, spin: A.hash(i * 3.3) * TAU, vs: A.rnd(-3, 3) }));
        st.fly = [];
      },
      tint() { return { c: [90, 210, 255], k: 0.5 }; },
      light(I) { return { r: 10, c: TEAL, f: 0.6 + 0.3 * I.st.sg }; },
      update(I, dt, h) {
        const st = I.st;
        st.t += dt; st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.thrown = 0; }
        st.sg = surgeAt(st.ct);
        st.rot += dt * (2.2 + 3.5 * st.sg);
        for (const d of st.junk) {
          const r = rad(st, d.u);
          d.a += dt * (2.6 + 3 * st.sg) / Math.max(0.8, r * 0.7);
          d.u += dt * (0.05 + 0.12 * st.sg);
          d.spin += dt * d.vs;
          if (d.u > 1) { d.u = 0; d.a = Math.random() * TAU; }
        }
        // it lets go: the wreckage near the top is thrown out and falls back to the sea
        if (st.ct > 6.1 && !st.thrown) {
          st.thrown = 1; st.ring = 0; I.glitchAmt = Math.max(I.glitchAmt || 0, 0.12);
          const Ht = top(st);
          for (const d of st.junk) if (d.u > 0.45) {
            const r = rad(st, d.u), tx = -Math.sin(d.a), ty = Math.cos(d.a), sp = A.rnd(3, 5);
            st.fly.push({ kind: d.kind, x: h.x + Math.cos(d.a) * r, y: h.y + Math.sin(d.a) * r, z: h.z + d.u * Ht, vx: (tx + Math.cos(d.a) * 0.7) * sp, vy: (ty + Math.sin(d.a) * 0.7) * sp, vz: A.rnd(2, 5), dir: d.a, spin: d.spin, vs: A.rnd(-6, 6), life: 1.6 });
            d.u = Math.random() * 0.15; d.a = Math.random() * TAU;
          }
          fling(I, h, Math.round(60 * I.q), 7);
        }
        if (st.ring >= 0) { st.ring += dt / 1.4; if (st.ring >= 1) st.ring = -1; }
        for (const d of st.fly) { d.vz -= 14 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.spin += d.vs * dt; if (d.z < h.z) { d.z = h.z; d.vz = 0; d.vx *= 0.3; d.vy *= 0.3; } d.life -= dt; }
        st.fly = st.fly.filter((d) => d.life > 0);
        // spray is always coming off the rim
        st.sp += dt * (16 + 30 * st.sg) * I.q;
        while (st.sp > 1) { st.sp -= 1; fling(I, h, 1, 3.5); }
      },
      // the surge pulls your arms in to your chest, and you throw them wide when it lets go
      pose(I) {
        const c = I.st.ct || 0, cur = (I.mant && I.mant.cur) || {};
        const pull = c < 5 ? 0 : c < 6.0 ? K.ease((c - 5) / 0.9) : c < 6.25 ? 1 - K.ease((c - 6.0) / 0.25) : 0;
        const thr = c >= 6.0 && c < 7.2 ? Math.sin(Math.PI * (c - 6.0) / 1.2) : 0;
        if (!pull && !thr) return null;
        const mix = (k, v) => (cur[k] === undefined ? 0 : cur[k]) * (1 - pull) + v * pull;
        return { armLside: mix('armLside', 0.25) + 0.5 * thr, armRside: mix('armRside', -0.25) - 0.5 * thr, armL: mix('armL', 1.35), armR: mix('armR', 1.35), look: mix('look', -0.25) + 0.2 * thr, legL: mix('legL', 0.5), legR: mix('legR', 0.5), lean: mix('lean', 0.12) - 0.1 * thr };
      },
      ground(ctx, I, h) { sea(ctx, I, h); },
      back(ctx, I, h) { sheet(ctx, I, h, false); streaks(ctx, I, h, false); junk(ctx, I, h, false); },
      front(ctx, I, h) { junk(ctx, I, h, true); sheet(ctx, I, h, true); streaks(ctx, I, h, true); },
    };
  }
})();
