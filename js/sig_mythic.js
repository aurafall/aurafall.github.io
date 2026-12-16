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
    SIG.singularity = {
      plateZ: 9.6,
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
  // THOUSAND EYES — a swarm of fleshy eyeballs on long nerves hangs round your back and sides,
  // drifting and looking about; a great eye with heavy lashed lids hangs over your head on a
  // nerve of its own. Small eyes open in a patch of veins at your feet. Every so often every eye
  // blinks at once, then they all turn and stare straight out of the screen — and then, every
  // one of them, smiles. You hold a hand over your face, and drop it for the stare.
  // =====================================================================
  {
    const VIO = '#b04aff', VIO2 = '#6a1aaa', FLESH = '#2a0c3a', LID = '#12041c', SCL = '#f4eaf4', PUP = '#08000c';
    const CELL = 1.15, ER = 3.7, PER = 9, GR = 1.18, GZ = 7.4, GY = -0.45;
    const CAMV = [0, C, S], LW = (() => { const v = [-0.45, 0.35, 0.82], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const lens = (ctx, w, hh) => { ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(0, -hh * 2, w, 0); ctx.quadraticCurveTo(0, hh * 2, -w, 0); ctx.closePath(); };
    // a small flat eye centred on 0,0 (the ones in the floor): open 0..1, (px,py) where it looks
    function eye(ctx, w, hh, open, px, py, wide, happy) {
      if (happy > 0.5) {
        lens(ctx, w * 1.15, hh * 0.85); ctx.fillStyle = FLESH; ctx.fill();
        ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-w * 0.78, hh * 0.4); ctx.quadraticCurveTo(0, -hh * 1.5, w * 0.78, hh * 0.4);
        ctx.strokeStyle = LID; ctx.lineWidth = hh * 0.62; ctx.stroke();
        ctx.strokeStyle = VIO; ctx.lineWidth = hh * 0.26; ctx.stroke(); ctx.lineCap = 'butt';
        return;
      }
      lens(ctx, w * 1.16, hh * 1.3); ctx.fillStyle = FLESH; ctx.fill();
      const o = hh * open * (1 + 0.2 * wide);
      if (o < hh * 0.07) { ctx.strokeStyle = LID; ctx.lineWidth = hh * 0.24; ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(0, hh * 0.55, w, 0); ctx.stroke(); return; }
      ctx.save(); lens(ctx, w, o); ctx.fillStyle = SCL; ctx.fill(); ctx.clip();
      const ir = hh * 0.92, ix = px * (w - ir) * 0.85, iy = py * hh * 0.35;
      ctx.fillStyle = VIO2; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, TAU); ctx.fill();
      ctx.fillStyle = VIO; ctx.beginPath(); ctx.arc(ix, iy, ir * 0.76, 0, TAU); ctx.fill();
      ctx.fillStyle = PUP; ctx.beginPath(); ctx.arc(ix, iy, ir * (0.44 - 0.22 * wide), 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ix - ir * 0.32, iy - ir * 0.34, ir * 0.17, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(42,12,58,0.4)'; ctx.fillRect(-w, -o, w * 2, o * 0.42);
      ctx.restore();
      lens(ctx, w, o); ctx.strokeStyle = LID; ctx.lineWidth = hh * 0.17; ctx.stroke();
    }
    // the gaze, as the cycle runs: lid (unison blink), wide (stare), hap (time into the smile)
    function gaze(st) {
      const c = st.ct, g = st.g;
      g.lid = c < 0.32 ? Math.abs(Math.cos(Math.PI * c / 0.32)) : 1;
      g.wide = c < 0.32 ? 0 : c < 2.5 ? cl((c - 0.32) / 0.15) * cl((2.5 - c) / 0.2) : 0;
      g.beam = c < 0.5 ? 0 : c < 2.4 ? cl((c - 0.5) / 0.2) * cl((2.4 - c) / 0.3) : 0;
      g.hap = c >= 2.45 && c < 4.2 ? c - 2.45 : -1;
    }
    const happyAt = (g, d) => (g.hap >= 0 && g.hap * 16 > d && g.hap < 1.3 + d * 0.03 ? 1 : 0);
    // ---------- a solid eyeball: a fleshy bulb with an almond opening, turned to look along v ----------
    // c = world centre, r = radius, v = where it looks, open 0..1. Lids, white and iris all sit on
    // the sphere, so the eye foreshortens properly as it turns.
    const AP = 18;
    function bulb(ctx, c, r, v, open, wide, hap, t, big) {
      const x = c[0], y = BY(c[1], c[2]);
      // the eye's own frame: forward v, right rt, up up
      let rt = [v[1], -v[0], 0]; if (Math.hypot(rt[0], rt[1]) < 0.15) rt = [1, 0, 0]; rt = nrm(rt);
      const up = [rt[1] * v[2] - rt[2] * v[1], rt[2] * v[0] - rt[0] * v[2], rt[0] * v[1] - rt[1] * v[0]];
      const f = dot(v, CAMV);
      // point on the sphere at angles (ax across, ay up) from the gaze → screen
      const sp = (ax, ay) => { const d = nrm([v[0] + rt[0] * ax + up[0] * ay, v[1] + rt[1] * ax + up[1] * ay, v[2] + rt[2] * ax + up[2] * ay]); return [x + d[0] * r, y + (d[1] * S - d[2] * C) * r, dot(d, CAMV)]; };
      // the bulb
      const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.08, x, y, r);
      g.addColorStop(0, '#7a3aa0'); g.addColorStop(0.45, '#3a1252'); g.addColorStop(1, '#10031a');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
      const W = big ? 1.05 : 1.05, Hh = (big ? 0.62 : 0.66) * open * (1 + 0.25 * wide);
      if (hap > 0.5 || open < 0.08) {
        // shut: a lid line, bowed up into a smile when happy
        const bow = hap > 0.5 ? 0.42 : -0.08;
        ctx.beginPath();
        for (let i = 0; i <= 12; i++) { const u = i / 6 - 1, q = sp(u * W, bow * (1 - u * u)); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }
        ctx.lineCap = 'round'; ctx.strokeStyle = LID; ctx.lineWidth = r * 0.22; ctx.stroke();
        if (hap > 0.5) { ctx.strokeStyle = VIO; ctx.lineWidth = r * 0.09; ctx.stroke(); }
        ctx.lineCap = 'butt';
      } else if (f > -0.35) {
        // the opening, as a polygon on the sphere
        const P = [];
        for (let i = 0; i <= AP; i++) { const u = i / (AP / 2) - 1; P.push(sp(u * W, Hh * (1 - u * u))); }
        for (let i = 1; i < AP; i++) { const u = 1 - i / (AP / 2); P.push(sp(u * W, -Hh * 0.8 * (1 - u * u))); }
        ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath();
        const sg = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r * 1.05);
        sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.55, SCL); sg.addColorStop(1, '#b49ab8');
        ctx.fillStyle = sg; ctx.fill();
        ctx.save(); ctx.clip();
        // veins in the white
        if (big) {
          ctx.strokeStyle = 'rgba(190,60,150,0.5)'; ctx.lineWidth = r * 0.025; ctx.beginPath();
          for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, yy = (i % 3 - 1) * 0.22, a = sp(s * W * 0.98, yy), b = sp(s * W * 0.55, yy * 0.4 + (i % 2 ? 0.08 : -0.08)); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
          ctx.stroke();
        }
        // the iris: a disc on the sphere along v, foreshortened as it turns away
        if (f > 0) {
          const ir = r * (big ? 0.5 : 0.52), d = r * 0.86, sx = v[0], sy = v[1] * S - v[2] * C;
          ctx.save(); ctx.translate(x + sx * d, y + sy * d); ctx.rotate(Math.atan2(sy, sx)); ctx.scale(Math.max(0.05, f), 1);
          const ig = ctx.createRadialGradient(0, 0, 0, 0, 0, ir);
          ig.addColorStop(0, '#f0c8ff'); ig.addColorStop(0.38, VIO); ig.addColorStop(0.85, VIO2); ig.addColorStop(1, '#2a0848');
          ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(0, 0, ir, 0, TAU); ctx.fill();
          if (big) {
            ctx.strokeStyle = 'rgba(255,230,255,0.35)'; ctx.lineWidth = r * 0.02; ctx.beginPath();
            for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; ctx.moveTo(Math.cos(a) * ir * 0.42, Math.sin(a) * ir * 0.42); ctx.lineTo(Math.cos(a + 0.12) * ir * 0.9, Math.sin(a + 0.12) * ir * 0.9); }
            ctx.stroke();
          }
          ctx.fillStyle = PUP; ctx.beginPath(); ctx.arc(0, 0, ir * (0.44 - 0.24 * wide + (big ? 0.04 * Math.sin(t * 2.3) : 0)), 0, TAU); ctx.fill();
          ctx.restore();
        }
        // the shadow of the upper lid on the white
        ctx.fillStyle = 'rgba(42,12,58,0.38)'; ctx.beginPath();
        for (let i = 0; i <= 10; i++) { const u = i / 5 - 1, q = sp(u * W, Hh * (1 - u * u)); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }
        for (let i = 10; i >= 0; i--) { const u = i / 5 - 1, q = sp(u * W, Hh * 0.55 * (1 - u * u)); ctx.lineTo(q[0], q[1]); }
        ctx.fill();
        ctx.restore();
        // a wet glint, fixed to the light
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.36, r * 0.12, r * 0.08, -0.6, 0, TAU); ctx.fill();
        // the rims of the lids
        ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath();
        ctx.lineJoin = 'round'; ctx.strokeStyle = LID; ctx.lineWidth = r * 0.1; ctx.stroke();
        // the crease above
        ctx.beginPath();
        for (let i = 0; i <= 10; i++) { const u = i / 5 - 1, q = sp(u * W * 1.02, (Hh + 0.2) * (1 - u * u) + 0.06); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }
        ctx.strokeStyle = 'rgba(12,2,20,0.7)'; ctx.lineWidth = r * 0.05; ctx.stroke();
        // lashes, standing off the sphere
        if (big && f > -0.1) {
          ctx.lineCap = 'round'; ctx.strokeStyle = LID; ctx.lineWidth = r * 0.06; ctx.beginPath();
          for (let i = 1; i < 12; i++) {
            const u = i / 6 - 1, q = sp(u * W, Hh * (1 - u * u)), n = sp(u * W * 1.3, Hh * (1 - u * u) + 0.55), L = 0.5 + 0.2 * A.hash(i * 3.7);
            ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[0] + (n[0] - q[0]) * 0.8, q[1] + (n[1] - q[1]) * 0.5, q[0] + (n[0] - q[0]) * L * 1.6, q[1] + (n[1] - q[1]) * L * 1.6);
          }
          ctx.stroke(); ctx.lineCap = 'butt';
        }
      }
      ctx.restore();
      // rim light, the colour of the aura
      ctx.strokeStyle = A.rgb(VIO, 0.55); ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.arc(x, y, r * 0.97, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke();
    }
    // ---------- the swarm ----------
    const NE = 9, SW = [];
    for (let i = 0; i < NE; i++) {
      const u = (i + 0.5) / NE;
      SW.push({ a: Math.PI / 2 + 1.0 + u * (TAU - 2.0), d: 2.6 + A.hash(i * 3.1) * 0.9, z: 1.5 + ((i * 4) % NE) / NE * 4.9, r: 0.44 + A.hash(i * 5.7) * 0.24, ph: A.hash(i * 9.3) * TAU, sp: 0.18 + A.hash(i * 2.9) * 0.14, i });
    }
    // where an eye's nerve leaves your back
    const root = (h) => { const d = K.dirs(h); const c = K.chest(h, 0, 0.9); return [c[0] - d.fx * 0.55, c[1] - d.fy * 0.55, c[2]]; };
    function place(E, I, h) {
      const t = I.t, a = E.a + 0.22 * Math.sin(t * E.sp + E.ph), d = E.d + 0.18 * Math.sin(t * 0.5 + E.ph * 2);
      return [h.x + Math.cos(a) * d, h.y + Math.sin(a) * d * 0.85, h.bz + E.z + 0.25 * Math.sin(t * 0.7 + E.ph)];
    }
    function aim(E, I, h, c, dt) {
      const st = I.st, g = st.g;
      E.dart -= dt;
      if (E.dart <= 0) { E.dart = A.rnd(0.6, 2.2); E.dx = A.rnd(-0.7, 0.7); E.dy = A.rnd(-0.4, 0.5); }
      let tg;
      if (g.wide > 0.02) tg = CAMV;
      else {
        // look out past you, toward whoever is watching, glancing about now and then
        tg = nrm([E.dx * 1.1 + (h.x - c[0]) * 0.12, C + E.dy * 0.6, S - 0.3 + E.dy * 0.5]);
      }
      const k = Math.min(1, dt * (g.wide > 0.02 ? 14 : 6));
      E.v = nrm([E.v[0] + (tg[0] - E.v[0]) * k, E.v[1] + (tg[1] - E.v[1]) * k, E.v[2] + (tg[2] - E.v[2]) * k]);
    }
    // a nerve from p0 (your back) to p1 (the back of the bulb), drawn only where it is on the
    // chosen side of you
    function nerve(ctx, h, p0, p1, bend, w0, w1, front) {
      const N = 12, P = [];
      const m = [(p0[0] + p1[0]) / 2 + bend[0], (p0[1] + p1[1]) / 2 + bend[1], (p0[2] + p1[2]) / 2 + bend[2]];
      for (let i = 0; i <= N; i++) { const u = i / N, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; P.push([a * p0[0] + b * m[0] + c * p1[0], a * p0[1] + b * m[1] + c * p1[1], a * p0[2] + b * m[2] + c * p1[2]]); }
      ctx.lineCap = 'round';
      for (let i = 0; i < N; i++) {
        const q0 = P[i], q1 = P[i + 1];
        if ((q0[1] + q1[1]) / 2 >= h.y !== front) continue;
        const u = i / N, w = w0 + (w1 - w0) * u, x0 = q0[0], y0 = BY(q0[1], q0[2]), x1 = q1[0], y1 = BY(q1[1], q1[2]);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
        ctx.strokeStyle = '#1c0629'; ctx.lineWidth = w; ctx.stroke();
        ctx.strokeStyle = 'rgba(140,60,190,0.55)'; ctx.lineWidth = w * 0.3; ctx.beginPath(); ctx.moveTo(x0 - w * 0.2, y0 - w * 0.2); ctx.lineTo(x1 - w * 0.2, y1 - w * 0.2); ctx.stroke();
      }
      ctx.lineCap = 'butt';
    }
    // what hangs from the great eye, swaying (it hangs straight down, so it is right from any side)
    const HANG = [];
    for (let i = 0; i < 6; i++) HANG.push({ u: -0.7 + (i / 5) * 1.4, l: 0.9 + A.hash(i * 6.1) * 1.1, ph: A.hash(i * 2.2) * TAU });
    function great(I, h) { return [h.x, h.y + GY, h.bz + GZ + Math.sin(I.t * 0.8) * 0.12]; }
    function solid(ctx, I, h, front) {
      const st = I.st, t = I.t, g = st.g, R = root(h), d = K.dirs(h), L = [];
      if (!st.E[0].c) return;
      for (let i = 0; i < st.n; i++) { const E = st.E[i]; if ((E.c[1] >= h.y) === front) L.push(E); }
      // the nerves first, then the eyes far to near
      for (let i = 0; i < st.n; i++) {
        const E = st.E[i], c = E.c, b = [c[0] - E.v[0] * E.D.r, c[1] - E.v[1] * E.D.r, c[2] - E.v[2] * E.D.r];
        nerve(ctx, h, R, b, [(c[0] - R[0]) * 0.15 - d.fx * 0.6, (c[1] - R[1]) * 0.15 - d.fy * 0.6, 0.9], 0.16, 0.08, front);
      }
      const G = st.G, gv = st.gv, gb = [G[0] - gv[0] * GR, G[1] - gv[1] * GR, G[2] - gv[2] * GR];
      nerve(ctx, h, K.chest(h, -0.3, 1.5), gb, [-d.fx * 1.4, -d.fy * 1.4, 0.4], 0.3, 0.2, front);
      const all = L.map((E) => ({ c: E.c, E }));
      if ((G[1] >= h.y) === front) all.push({ c: G, E: null });
      all.sort((p, q) => p.c[1] * C + p.c[2] * S - (q.c[1] * C + q.c[2] * S));
      const open = g.lid * cl(st.age * 2);
      for (const o of all) {
        if (o.E) {
          const E = o.E, D = E.D, bp = (t * 0.21 + D.ph) % 1, own = bp < 0.04 ? Math.abs(Math.cos(Math.PI * bp / 0.04)) : 1;
          K.add(ctx); K.glow(ctx, VIO, o.c[0], BY(o.c[1], o.c[2]), D.r * (2.6 + 1.5 * g.wide), 0.32 + 0.4 * g.wide); K.norm(ctx);
          bulb(ctx, o.c, D.r, E.v, open * own, g.wide, happyAt(g, 2 + D.i), t, false);
        } else {
          // the great eye: what hangs off it, then the eye
          const x = G[0], y = BY(G[1], G[2]);
          K.add(ctx); K.glow(ctx, VIO, x, y, GR * (3.2 + 1.2 * g.wide), 0.45 + 0.35 * g.wide); K.norm(ctx);
          ctx.lineCap = 'round';
          for (const Hg of HANG) {
            const bx = x + Hg.u * GR * 0.8, by = y + GR * Math.sqrt(1 - Hg.u * Hg.u * 0.64) * 0.85, sw = Math.sin(t * 1.3 + Hg.ph) * 0.3;
            ctx.beginPath(); ctx.moveTo(bx, by - 0.2); ctx.quadraticCurveTo(bx + sw, by + Hg.l * 0.5, bx - sw * 0.6 + Hg.u * 0.3, by + Hg.l);
            ctx.strokeStyle = LID; ctx.lineWidth = 0.13; ctx.stroke();
            ctx.strokeStyle = A.rgb(VIO2, 0.7); ctx.lineWidth = 0.045; ctx.stroke();
          }
          ctx.lineCap = 'butt';
          const bp = t % 4.3, own = bp < 0.22 ? Math.abs(Math.cos(Math.PI * bp / 0.22)) : 1;
          bulb(ctx, G, GR, gv, open * own, g.wide, happyAt(g, 0), t, true);
          st.px = x + (gv[0]) * GR * 0.86; st.py = y + (gv[1] * S - gv[2] * C) * GR * 0.86;
        }
      }
    }
    // ---------- the floor: a small patch of veins with eyes opening in it ----------
    const VEIN = (() => {
      const P = new Path2D(), seg = [];
      for (let i = 0; i < 14; i++) {
        let a = (i / 14) * TAU + A.hash(i * 2.7) * 0.3, r = 0.45, x = Math.cos(a) * r, y = Math.sin(a) * r;
        for (let j = 0; j < 8; j++) {
          a += (A.hash(i * 9.1 + j * 1.7) - 0.5) * 0.6; r += 0.3 + A.hash(i * 3.3 + j) * 0.16;
          const nx = Math.cos(a) * r, ny = Math.sin(a) * r;
          P.moveTo(x, y); P.lineTo(nx, ny); seg.push([x, y, nx, ny, r]);
          if (A.hash(i * 7.7 + j * 2.9) < 0.3) { const b = a + (A.hash(i + j * 5.5) < 0.5 ? -1 : 1) * (0.5 + A.hash(j * 1.3) * 0.4), bx = nx + Math.cos(b) * 0.5, by = ny + Math.sin(b) * 0.5; P.moveTo(nx, ny); P.lineTo(bx, by); seg.push([nx, ny, bx, by, r + 0.3]); }
          x = nx; y = ny;
        }
      }
      return { P, seg };
    })();
    function pool(ctx, I) {
      const t = I.t;
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 3.9);
      g.addColorStop(0, 'rgba(16,4,26,0.8)'); g.addColorStop(0.6, 'rgba(34,8,54,0.45)'); g.addColorStop(1, 'rgba(34,8,54,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 3.9, 0, TAU); ctx.fill();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(74,20,120,0.7)'; ctx.lineWidth = 0.07; ctx.stroke(VEIN.P);
      // a heartbeat runs out along the veins
      const pr = ((t / 1.2) % 1) * 4.2;
      const near = new Path2D(), mid = new Path2D();
      for (const s of VEIN.seg) { const d = Math.abs(s[4] - pr); if (d < 0.8) { const P = d < 0.35 ? near : mid; P.moveTo(s[0], s[1]); P.lineTo(s[2], s[3]); } }
      K.add(ctx);
      ctx.strokeStyle = A.rgb(VIO, 0.22); ctx.lineWidth = 0.09; ctx.stroke(mid);
      ctx.strokeStyle = A.rgb('#c890ff', 0.38); ctx.lineWidth = 0.06; ctx.stroke(near);
      K.norm(ctx); ctx.lineCap = 'butt';
    }
    // eyes in the floor: fixed to the world, so they open ahead of you and watch you go
    function field(ctx, I, h) {
      const st = I.st, t = I.t, g = st.g;
      const x0 = Math.floor((h.x - ER) / CELL), x1 = Math.floor((h.x + ER) / CELL), y0 = Math.floor((h.y - ER) / CELL), y1 = Math.floor((h.y + ER) / CELL);
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
        const hs = A.hash(gx * 12.9898 + gy * 78.233);
        if (hs > 0.5) continue;
        const ex = (gx + 0.15 + 0.7 * A.hash(gx * 3.1 + gy * 7.7)) * CELL, ey = (gy + 0.15 + 0.7 * A.hash(gx * 9.3 + gy * 1.9)) * CELL;
        const dx = h.x - ex, dy = h.y - ey, d = Math.hypot(dx, dy);
        if (d > ER || d < 0.9) continue;
        let open = cl((ER - d) / 1.3 - hs * 0.4) * cl((st.age * 8 - d) / 1.5);
        const bp = (t * (0.16 + hs * 0.3) + hs * 7) % 1;
        if (bp < 0.05) open *= Math.abs(Math.cos(Math.PI * bp / 0.05));
        open *= g.lid;
        const w = 0.2 + hs * 0.5, hh = w * 0.46;
        const rot = (A.hash(gx * 5.1 + gy * 2.3) - 0.5) * 0.7, cr = Math.cos(rot), sr = Math.sin(rot);
        const ux = dx / d, uy = dy / d, lx = g.wide > 0.02 ? 0 : ux * cr + uy * sr, ly = g.wide > 0.02 ? 0 : -ux * sr + uy * cr;
        ctx.save(); ctx.globalAlpha = cl((ER - d) / 0.8);
        ctx.translate(ex - h.x, ey - h.y); ctx.rotate(rot);
        eye(ctx, w, hh, open, lx, ly, g.wide, happyAt(g, d));
        ctx.restore();
      }
    }
    // the great eye weeps; where a tear lands, another eye opens
    function tearUpd(p, dt) {
      if (p.st === 0) { p.vz -= 16 * dt; p.z += p.vz * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.z <= p.gz) { p.z = p.gz; p.st = 1; p.la = 0; } }
      else p.la += dt;
      if (p.st === 1 && p.la > 3.2) p.life = 0;
    }
    function tearDraw(ctx, p) {
      if (p.st === 0) {
        const x = p.x, y = BY(p.y, p.z);
        ctx.fillStyle = VIO; ctx.beginPath(); ctx.moveTo(x, y - 0.3); ctx.quadraticCurveTo(x + 0.12, y - 0.02, x, y + 0.07); ctx.quadraticCurveTo(x - 0.12, y - 0.02, x, y - 0.3); ctx.fill();
        K.add(ctx); K.glow(ctx, VIO, x, y, 0.45, 0.6); K.norm(ctx);
        return;
      }
      const a = p.la, op = a < 0.6 ? K.ease(a / 0.4) : a < 2.6 ? 1 : 1 - K.ease((a - 2.6) / 0.6);
      ctx.save(); K.ground(ctx, p.x, p.y, p.gz);
      if (a < 0.7) { ctx.strokeStyle = A.rgb(VIO, 0.8 * (1 - a / 0.7)); ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(0, 0, 0.15 + a * 1.2, 0, TAU); ctx.stroke(); }
      ctx.globalAlpha = op;
      eye(ctx, 0.36, 0.17, a < 0.25 ? 0 : op, Math.sin(a * 2), 0.3, 0, 0);
      ctx.restore();
    }
    function sparkUpd(p, dt) { p.z += dt * 0.6; }
    function sparkDraw(ctx, p, bx, by, a) {
      const k = p.age / p.life, r = p.r * Math.sin(Math.PI * Math.min(1, k * 1.4));
      ctx.fillStyle = A.rgb(k < 0.3 ? '#ffffff' : '#e0a8ff', 0.95 * a); K.flare(ctx, bx, by, r, 0.14, 0); ctx.fill();
    }
    SIG.thousandeyes = {
      plateZ: 11.2,
      view: { k: 0.5, y: -3.6 },
      init(I, st) { st.ct = PER - 2.6; st.age = 0; st.g = {}; st.tears = 0.6; st.n = NE; st.G = [0, 0, 0]; st.gv = [0, C, S]; st.gd = 0; st.gx = 0; st.gy = 0; st.hand = 0; st.E = SW.map((D) => ({ D, c: null, v: [0, C, S], dart: 0, dx: 0, dy: 0 })); gaze(st); },
      tint() { return { c: [190, 120, 255], k: 0.34, e: 0.05, ol: 1.5 }; },
      light(I) { const g = I.st.g || {}; return { r: 8 + 4 * (g.wide || 0), c: VIO, f: 0.55 + 0.7 * (g.wide || 0) }; },
      // the hand over your face drops for the stare, and you look out with them
      pose(I) {
        const b = I.st.hand || 0;
        if (b < 0.01) return {};
        const cur = (I.mant && I.mant.cur) || {}, m = (k, v) => (cur[k] || 0) * (1 - b) + v * b;
        return { armL: m('armL', 0.35), armLside: m('armLside', 0.55), look: m('look', 0.3), roll: m('roll', 0), lean: m('lean', -0.04) };
      },
      update(I, dt, h) {
        const st = I.st, g = st.g;
        st.age += dt; st.ct += dt;
        if (st.ct >= PER) st.ct -= PER;
        st.n = I.q < 0.6 ? 7 : NE;
        const was = g.hap;
        gaze(st);
        st.hand += ((g.wide > 0.02 || (g.hap >= 0 && g.hap < 1.2) ? 1 : 0) - st.hand) * Math.min(1, dt * 7);
        for (let i = 0; i < NE; i++) { const E = st.E[i]; E.c = place(E.D, I, h); aim(E, I, h, E.c, dt); }
        // the great eye looks about, and at whoever is watching
        st.G = great(I, h);
        st.gd -= dt;
        if (st.gd <= 0) { st.gd = A.rnd(0.8, 2.4); st.gx = A.rnd(-0.6, 0.6); st.gy = A.rnd(-0.25, 0.3); }
        const tg = g.wide > 0.02 ? CAMV : nrm([st.gx, C + st.gy, S - 0.35]), k = Math.min(1, dt * (g.wide > 0.02 ? 14 : 5)), gv = st.gv;
        st.gv = nrm([gv[0] + (tg[0] - gv[0]) * k, gv[1] + (tg[1] - gv[1]) * k, gv[2] + (tg[2] - gv[2]) * k]);
        if (was < 0 && g.hap >= 0) {
          for (let i = 0; i < 22 * I.q; i++) { const a = Math.random() * TAU, r = A.rnd(1.2, 4); I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.8, z: h.bz + A.rnd(0.5, 7), life: A.rnd(0.7, 1.3), r: A.rnd(0.22, 0.5), add: 1, upd: sparkUpd, draw: sparkDraw }); }
        }
        st.tears -= dt;
        if (st.tears <= 0 && !h.preview && g.wide < 0.02) {
          st.tears = A.rnd(1.1, 2.2);
          const G = st.G;
          I.add({ x: G[0] + A.rnd(-0.4, 0.4), y: G[1] + 0.3, z: G[2] - GR * 0.8, gz: h.z + 0.02, vx: A.rnd(-1.2, 1.2), vy: A.rnd(-0.4, 0.9), vz: 0, st: 0, life: 99, upd: tearUpd, draw: tearDraw });
        }
      },
      ground(ctx, I, h) {
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        pool(ctx, I);
        field(ctx, I, h);
        ctx.restore();
      },
      solidBack(ctx, I, h) { solid(ctx, I, h, false); },
      solidFront(ctx, I, h) { solid(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st, g = st.g;
        if (g.beam <= 0) return;
        // the stare: every eye lights up at once
        K.add(ctx);
        if (st.E[0].c) for (let i = 0; i < st.n; i++) { const E = st.E[i]; K.glow(ctx, '#e8c8ff', E.c[0], BY(E.c[1], E.c[2]), E.D.r * 1.6, 0.35 * g.beam); }
        K.glow(ctx, '#ffffff', st.px, st.py, GR * 1.4, 0.45 * g.beam);
        if (h.faces && h.faces.length) { facesPath(ctx, h.faces); ctx.fillStyle = A.rgb(VIO, 0.18 * g.beam); ctx.fill(); }
        K.norm(ctx);
      },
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
    const GOLD = '#ffd23a', ORG = '#ff8a1a', WHITE = '#fffbe0', PER = 9, CR = 1.15;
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
    function centre(h) { const d = K.dirs(h); return [h.x - d.fx * 1.15, h.y - d.fy * 1.15, h.bz + 6.0]; }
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
      g.addColorStop(0, '#fffef4'); g.addColorStop(0.42, '#fff2a8'); g.addColorStop(0.74, '#ffcc40'); g.addColorStop(0.92, '#ff9818'); g.addColorStop(1, '#ee6410');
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
      const x = c[0], y = BY(c[1], c[2]), R = st.R, lo = I.q < 0.7;
      K.add(ctx);
      // the halo: a ring of light outside the rim, never over the face
      const HR = R * (4.2 + 1.6 * f), hg = ctx.createRadialGradient(x, y, R * 0.97, x, y, HR);
      hg.addColorStop(0, A.rgb('#ffd860', 0.4 + 0.25 * f)); hg.addColorStop(0.16, A.rgb(GOLD, 0.26 + 0.2 * f)); hg.addColorStop(0.42, A.rgb(ORG, 0.12 + 0.1 * f)); hg.addColorStop(1, A.rgb(ORG, 0));
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(x, y, HR, 0, TAU); ctx.arc(x, y, R * 0.97, 0, TAU, true); ctx.fill();
      // long soft rays, turning slowly
      const RL = R * (3.6 + 1.8 * f), rg = ctx.createRadialGradient(x, y, R, x, y, RL);
      rg.addColorStop(0, A.rgb(WHITE, 0.3 + 0.3 * f)); rg.addColorStop(0.3, A.rgb(GOLD, 0.14 + 0.14 * f)); rg.addColorStop(1, A.rgb(GOLD, 0));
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
        const e = st.ct / 1.6, r = R * (1.1 + 4.5 * K.ease(e));
        ctx.strokeStyle = A.rgb('#fff2b0', 0.55 * (1 - e)); ctx.lineWidth = 0.35 * (1 - e) + 0.04; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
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
    const FC = 1.25, FR = 4.4;
    function flowers(st, h, dt) {
      const M = st.fl, x0 = Math.floor((h.x - FR) / FC), x1 = Math.floor((h.x + FR) / FC), y0 = Math.floor((h.y - FR) / FC), y1 = Math.floor((h.y + FR) / FC);
      for (const v of M.values()) v.seen = 0;
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
        const hs = A.hash(gx * 41.3 + gy * 17.9);
        if (hs > 0.42) continue;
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
    SIG.helios = {
      plateZ: 11.3,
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
        if (f > 0.02) { K.add(ctx); K.glow(ctx, '#ffffff', c[0], BY(c[1], c[2]), st.R * 1.6, 0.42 * f); K.norm(ctx); }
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
    const TEAL = '#1ad8ff', FOAM = '#e8ffff', RW = 2.6, PER = 7.5, H = 11.5, R0 = 1.15, R1 = 3.8;
    // the surge: 0 calm → 1 at its tightest, then it lets go
    const surgeAt = (c) => (c < 5 ? 0 : c < 6.1 ? K.ease((c - 5) / 1.1) : c < 6.6 ? 1 - K.ease((c - 6.1) / 0.5) : 0);
    // the funnel's radius at height u (0 feet → 1 top); it pinches as it surges
    const rad = (st, u) => (R0 + (R1 - R0) * Math.pow(u, 1.4)) * (1 - 0.2 * st.sg) + 0.12 * Math.sin(u * 9 - st.rot * 1.3);
    const top = (st) => H * (1 + 0.16 * st.sg);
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
      if (kind === 'plank') {
        ctx.rotate(dir + spin);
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
        ctx.rotate(spin * 0.7);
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
    SIG.maelstrom = {
      plateZ: 17.5,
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
  // =====================================================================
  // BOREALIS — a cape of northern light hangs from your shoulders and streams out behind you;
  // curtains of it fold round you and trail after you as you walk; the ground freezes into
  // ice that mirrors them. Now and then the sky gathers into a corona straight overhead.
  // =====================================================================
  {
    const GRN = '#3affb8', VIO = '#b07bff', CYN = '#5ad8ff', PER = 9, CRN = 4.2;
    const BAND = [[0, 0.08, '#9affdc', 0.5], [0.08, 0.26, GRN, 0.38], [0.26, 0.48, GRN, 0.28], [0.48, 0.7, CYN, 0.26], [0.7, 0.95, VIO, 0.26], [0.95, 1.12, VIO, 0.14], [1.12, 1.3, VIO, 0.06]];
    const ICE = (() => { const P = new Path2D(); for (let i = 0; i < 9; i++) { let a = A.hash(i * 4.1) * TAU, r = 0.8 + A.hash(i * 2.3) * 1.5, x = Math.cos(a) * r, y = Math.sin(a) * r; P.moveTo(x, y); for (let j = 0; j < 5; j++) { a += (A.hash(i * 7 + j) - 0.5) * 1.1; r += 0.6 + A.hash(i + j * 3.3) * 0.6; x = Math.cos(a) * r; y = Math.sin(a) * r; P.lineTo(x, y); } } return P; })();
    const corAt = (c) => (c < 0.5 ? K.ease(c / 0.5) : c < 2.6 ? 1 - K.ease((c - 0.5) / 2.1) : 0);
    // the curtains: an arc of folded light standing behind you, columns drawn as bands of colour.
    // Each band is laid down twice: a solid tint (so it shows on a bright day) and then light.
    const SOLID = { '#9affdc': '#14d8a0', [GRN]: '#10c890', [CYN]: '#1aa8d8', [VIO]: '#7a48e0' };
    function curtains(ctx, I, h, mirror) {
      const st = I.st, t = I.t, cr = st.cor, N = mirror ? 48 : 86, cx = st.cx, cy = st.cy, A0 = Math.PI - 0.3, A1 = TAU + 0.3;
      const cols = [];
      for (let i = 0; i < N; i++) {
        const a0 = A0 + (i / N) * (A1 - A0), a1 = A0 + ((i + 1) / N) * (A1 - A0), am = (a0 + a1) / 2;
        const R = (a) => 5.3 + 0.8 * Math.sin(3 * a + t * 0.35) + 0.4 * Math.sin(7 * a - t * 0.8);
        const Z = (a) => 1.3 + 0.5 * Math.sin(2 * a - t * 0.5);
        // tall at the back, lower toward the wings
        const H = (a) => (8 + 2.6 * Math.sin(2 * a + t * 0.27) + 0.8 * Math.sin(5 * a - t * 0.6)) * (0.45 + 0.55 * Math.min(1, Math.max(0, -Math.sin(a)) * 1.6));
        const sw = 0.6 + 0.4 * Math.sin(am * 3 - t * 1.6) + cr * 0.9 * Math.max(0, Math.cos(am - t * 2.4));
        const hs = A.hash(i * 3.7 + Math.floor(t * 2.2 + i * 0.13)), gb = hs < 0.3 ? 1.35 : hs < 0.7 ? 0.85 : 0.45;
        const edge = Math.min(1, (i + 1) / 10, (N - i) / 10);
        cols.push({ x0: cx + Math.cos(a0) * R(a0), y0: cy + Math.sin(a0) * R(a0) * 0.92, x1: cx + Math.cos(a1) * R(a1), y1: cy + Math.sin(a1) * R(a1) * 0.92, z0: Z(a0), z1: Z(a1), h0: H(a0), h1: H(a1), b: sw * gb * edge, am });
      }
      const base = st.hz, sgn = mirror ? -1 : 1, fa = mirror ? 0.3 : 1;
      const paths = (f0, f1, lvl) => {
        const P = new Path2D();
        for (const c of cols) {
          if (lvl >= 0 && (c.b > 0.9 ? 2 : c.b > 0.5 ? 1 : 0) !== lvl) continue;
          P.moveTo(c.x0, BY(c.y0, base + sgn * (c.z0 + c.h0 * f0))); P.lineTo(c.x1, BY(c.y1, base + sgn * (c.z1 + c.h1 * f0)));
          P.lineTo(c.x1, BY(c.y1, base + sgn * (c.z1 + c.h1 * f1))); P.lineTo(c.x0, BY(c.y0, base + sgn * (c.z0 + c.h0 * f1))); P.closePath();
        }
        return P;
      };
      const LV = [0.35, 0.75, 1.3];
      if (mirror) {
        K.add(ctx);
        for (const [f0, f1, col, al] of BAND) { ctx.fillStyle = A.rgb(col, al * fa * 0.8); ctx.fill(paths(f0, f1, -1)); }
        K.norm(ctx);
        return;
      }
      const built = BAND.map(([f0, f1, col, al]) => [col, al, [0, 1, 2].map((l) => paths(f0, f1, l)), paths(f0, f1, -1)]);
      for (const [col, al, , all] of built) { ctx.fillStyle = A.rgb(SOLID[col], al * (col === GRN || col === '#9affdc' ? 0.45 : 0.65)); ctx.fill(all); }
      K.add(ctx);
      for (const [col, al, ps] of built) for (let l = 1; l < 3; l++) { ctx.fillStyle = A.rgb(col, al * fa * LV[l] * (1 + 0.5 * cr)); ctx.fill(ps[l]); }
      if (!mirror) {
        // the hard bright hem, and rays shooting up through the folds
        const E = new Path2D(), Rr = new Path2D();
        for (const c of cols) { E.moveTo(c.x0, BY(c.y0, base + c.z0)); E.lineTo(c.x1, BY(c.y1, base + c.z1)); }
        for (let k = 0; k < cols.length; k += 2) { const c = cols[k], u = (t * 0.7 + k * 0.31) % 1; if (u > 0.5) continue; Rr.moveTo(c.x0, BY(c.y0, base + c.z0)); Rr.lineTo(c.x0, BY(c.y0, base + c.z0 + c.h0 * (0.45 + u))); }
        ctx.lineCap = 'round';
        ctx.strokeStyle = A.rgb('#d8fff0', 0.6); ctx.lineWidth = 0.08; ctx.stroke(E);
        ctx.strokeStyle = A.rgb(GRN, 0.45); ctx.lineWidth = 0.05; ctx.stroke(Rr);
        ctx.lineCap = 'butt';
        // the corona: every fold leans in to one point overhead
        if (cr > 0.02) {
          const zx = cx, zy = BY(cy, base + 13.5), Q = new Path2D();
          for (let k = 0; k < cols.length; k += 3) { const c = cols[k], ty = BY(c.y0, base + c.z0 + c.h0); Q.moveTo(c.x0, ty); Q.lineTo(zx + (c.x0 - zx) * 0.06, zy + (ty - zy) * 0.06); }
          ctx.strokeStyle = A.rgb(VIO, 0.3 * cr); ctx.lineWidth = 0.32; ctx.stroke(Q);
          ctx.strokeStyle = A.rgb(GRN, 0.45 * cr); ctx.lineWidth = 0.09; ctx.stroke(Q);
          K.glow(ctx, '#c8fff0', zx, zy, 2.6, 0.8 * cr);
          K.glow(ctx, VIO, zx, zy, 5.5, 0.45 * cr);
        }
        // a few stars in among it
        for (let i = 0; i < 16; i++) {
          const k = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.8 + A.hash(i) * 1.5) + i)), a = A0 + A.hash(i * 5.1) * (A1 - A0), r = 5.6 + A.hash(i * 2.2) * 1.5;
          ctx.fillStyle = A.rgb('#ffffff', 0.8 * k); K.flare(ctx, cx + Math.cos(a) * r, BY(cy + Math.sin(a) * r, base + 3 + A.hash(i * 8.8) * 7), 0.22 * k, 0.15, 0); ctx.fill();
        }
      }
      K.norm(ctx);
    }
    // the cape of light, hung from your shoulders
    function cape(ctx, I, h) {
      const st = I.st, t = I.t, mv = st.mv, yaw = h.yaw === undefined ? Math.PI / 2 : h.yaw;
      const fx = Math.cos(yaw), fy = Math.sin(yaw), rx = Math.sin(yaw), ry = -Math.cos(yaw);
      const NU = 12, NV = 9, trail = 0.9 + 2.6 * mv, drop = 2.85 - 0.9 * mv, z0 = h.z + 2.95;
      const pt = (u, v) => {
        const w = 0.74 + 1.45 * v, ripple = Math.sin(u * 3 + t * 3.2 - v * 4) * 0.18 * v, flut = Math.sin(u * 2.3 - t * 5 + v * 5) * 0.2 * v * (0.3 + mv);
        const bx = h.x - fx * (0.32 + trail * v * v) + rx * u * w + fx * ripple, by = h.y - fy * (0.32 + trail * v * v) + ry * u * w + fy * ripple;
        return [bx, BY(by, Math.max(h.z + 0.05, z0 - drop * v + flut))];
      };
      const G = [];
      for (let j = 0; j <= NV; j++) { const row = []; for (let i = 0; i <= NU; i++) row.push(pt(-1 + (2 * i) / NU, j / NV)); G.push(row); }
      const rows = [];
      for (let j = 0; j < NV; j++) {
        const v = j / NV, col = v < 0.35 ? GRN : v < 0.7 ? CYN : VIO;
        for (const lvl of [0, 1]) {
          const P = new Path2D();
          for (let i = 0; i < NU; i++) {
            if ((A.hash(i * 5.3 + Math.floor(t * 3 + i * 0.4)) < 0.4) !== !!lvl) continue;
            const a = G[j][i], b = G[j][i + 1], c = G[j + 1][i + 1], d = G[j + 1][i];
            P.moveTo(a[0], a[1]); P.lineTo(b[0], b[1]); P.lineTo(c[0], c[1]); P.lineTo(d[0], d[1]); P.closePath();
          }
          rows.push([P, col, (lvl ? 1 : 0.6) * (1 - v * 0.5)]);
        }
      }
      for (const [P, col, k] of rows) { ctx.fillStyle = A.rgb(SOLID[col], 0.42 * k); ctx.fill(P); }
      K.add(ctx);
      for (const [P, col, k] of rows) { ctx.fillStyle = A.rgb(col, 0.4 * k * (1 + 0.4 * st.cor)); ctx.fill(P); }
      // the hem, bright
      ctx.beginPath(); const hem = G[NV]; ctx.moveTo(hem[0][0], hem[0][1]); for (const q of hem) ctx.lineTo(q[0], q[1]);
      ctx.strokeStyle = A.rgb('#e8d8ff', 0.6); ctx.lineWidth = 0.06; ctx.stroke();
      // the clasp line across the shoulders
      ctx.beginPath(); const top = G[0]; ctx.moveTo(top[0][0], top[0][1]); for (const q of top) ctx.lineTo(q[0], q[1]);
      ctx.strokeStyle = A.rgb('#d8fff0', 0.8); ctx.lineWidth = 0.08; ctx.stroke();
      K.norm(ctx);
      return fy;
    }
    function ice(ctx, I, h) {
      const st = I.st, t = I.t;
      ctx.save(); K.ground(ctx, h.x, h.y, h.z);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 6.6);
      g.addColorStop(0, 'rgba(210,245,255,0.42)'); g.addColorStop(0.7, 'rgba(160,220,250,0.3)'); g.addColorStop(1, 'rgba(160,220,250,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 6.6, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 0.04; ctx.stroke(ICE);
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(0, 0, 5.9, 0, TAU); ctx.stroke();
      ctx.restore();
      // the curtains, mirrored in it
      ctx.save(); ctx.beginPath(); ctx.ellipse(h.x, BY(h.y, h.z), 6.2, 6.2 * S, 0, 0, TAU); ctx.clip();
      curtains(ctx, I, h, true);
      ctx.restore();
      // glints
      K.add(ctx);
      for (let i = 0; i < 12; i++) {
        const k = K.pulse(t + A.hash(i * 9.1) * 5, 2.2 + A.hash(i) * 2, 0.5); if (k <= 0) continue;
        const a = A.hash(i * 3.3) * TAU, r = 1.4 + A.hash(i * 6.6) * 4.4, x = h.x + Math.cos(a) * r, y = BY(h.y + Math.sin(a) * r, h.z);
        ctx.fillStyle = A.rgb('#ffffff', k); K.flare(ctx, x, y, 0.35 * k, 0.12, 0); ctx.fill();
      }
      K.norm(ctx);
    }
    SIG.borealis = {
      plateZ: 10,
      view: { k: 0.55, y: -3.2 },
      init(I, st) { st.ct = PER - 2.5; st.cor = 0; st.cx = null; st.cy = 0; st.hz = 0; st.mv = 0; },
      tint() { return { c: [205, 255, 240], k: 0.3, e: 0.18, ol: 1.2 }; },
      light(I) { const st = I.st, t = I.t; return { r: 10 + 3 * (st.cor || 0), c: Math.sin(t * 0.5) > 0 ? GRN : CYN, f: 0.55 + 0.5 * (st.cor || 0) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.cor = corAt(st.ct);
        st.mv += (cl((h.moving || 0) * 1.4) - st.mv) * Math.min(1, dt * 3);
        // the curtains trail after you, like a cloak
        if (st.cx === null) { st.cx = h.x; st.cy = h.y; }
        const k = Math.min(1, dt * 1.6);
        st.cx += (h.x - st.cx) * k; st.cy += (h.y - st.cy) * k; st.hz = h.z;
        const dx = st.cx - h.x, dy = st.cy - h.y, dl = Math.hypot(dx, dy);
        if (dl > 3.2) { st.cx = h.x + dx / dl * 3.2; st.cy = h.y + dy / dl * 3.2; }
      },
      ground(ctx, I, h) { ice(ctx, I, h); },
      back(ctx, I, h) {
        curtains(ctx, I, h, false);
        const yaw = h.yaw === undefined ? Math.PI / 2 : h.yaw;
        if (Math.sin(yaw) > -0.2) cape(ctx, I, h);
      },
      front(ctx, I, h) {
        const yaw = h.yaw === undefined ? Math.PI / 2 : h.yaw;
        if (Math.sin(yaw) <= -0.2) cape(ctx, I, h);
      },
    };
  }
})();
