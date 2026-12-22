'use strict';
/* Aurafall — hand-built signatures for the Ascendant auras:
   Genesis, Nullborn, Astral Throne and Paradise Lost. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const lerp = A.lerp;
  const facesPath = (ctx, faces) => {
    ctx.beginPath();
    for (const f of faces) { const p = f.pts; ctx.moveTo(p[0], p[1]); for (let q = 2; q < p.length; q += 2) ctx.lineTo(p[q], p[q + 1]); ctx.closePath(); }
  };

  // =====================================================================
  // GENESIS — the first tree rises behind you: a golden trunk and limbs that really reach out
  // in depth, crowns of leaves you can see round, small worlds ripening under them. Flowers have
  // opened on your shoulders, butterflies of light drift at every depth, and a small garden
  // springs up round your feet and wherever you step.
  // =====================================================================
  {
    const TX = -2.3, TY = -2.1;
    const SEG = [], CLUMP = [], ROOTS = [], WILD = [], LEAVES = [];
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    {
      const rr = K.rng(1203);
      const grow = (p, dir, len, w, d, t0) => {
        const q = [p[0] + dir[0] * len, p[1] + dir[1] * len, p[2] + dir[2] * len];
        if (q[1] > -0.9) q[1] = -0.9 - rr() * 0.4; // the crown stays behind you
        SEG.push({ a: p, b: q, w0: w, w1: w * 0.7, t0, t1: t0 + len });
        if (d >= 2) {
          CLUMP.push({ c: [q[0] + dir[0] * 0.35, Math.min(-1.1, q[1] + dir[1] * 0.35), q[2] + 0.45], r: 1.05 + rr() * 0.5, t: t0 + len, ph: rr() * TAU });
          return;
        }
        const n = rr() < 0.4 ? 3 : 2;
        for (let k = 0; k < n; k++) {
          const az = (k / n) * TAU + rr() * 1.2 + d * 0.8, sp = 0.5 + rr() * 0.3;
          grow(q, nrm([dir[0] + Math.cos(az) * sp, dir[1] + Math.sin(az) * sp * 0.8, dir[2] + 0.25]), len * (0.7 + rr() * 0.12), w * 0.66, d + 1, t0 + len);
        }
        if (d === 1) CLUMP.push({ c: [q[0], Math.min(-1.1, q[1]), q[2] + 0.3], r: 0.95 + rr() * 0.3, t: t0 + len, ph: rr() * TAU });
      };
      const top = [TX + 0.1, TY, 3.9];
      SEG.push({ a: [TX, TY, -0.2], b: [TX + 0.25, TY - 0.1, 2.0], w0: 1.15, w1: 0.9, t0: 0, t1: 2.0 });
      SEG.push({ a: [TX + 0.25, TY - 0.1, 2.0], b: top, w0: 0.9, w1: 0.72, t0: 2.0, t1: 3.9 });
      grow(top, nrm([0.85, 0.22, 0.62]), 2.5, 0.5, 0, 3.9); // the great limb, reaching over you
      grow(top, nrm([-0.62, -0.3, 0.75]), 2.1, 0.46, 0, 3.9);
      grow(top, nrm([0.12, -0.75, 0.68]), 2.0, 0.42, 0, 3.9);
      grow(top, nrm([0.2, 0.05, 1]), 2.2, 0.44, 0, 3.9);
      const T = Math.max(...CLUMP.map((c) => c.t)) + 0.6;
      for (const s of SEG) { s.t0 /= T; s.t1 /= T; }
      for (const c of CLUMP) c.t /= T;
      // leaves round each crown: fixed points on a sphere, a few of them blossoms
      for (const c of CLUMP) {
        c.L = [];
        for (let i = 0; i < 14; i++) {
          const yv = 1 - (2 * (i + 0.5)) / 14, r0 = Math.sqrt(1 - yv * yv), th = i * 2.39996 + c.ph;
          c.L.push({ v: [Math.cos(th) * r0, yv, Math.sin(th) * r0 * 0.9 + 0.1], bl: i % 5 === 2, s: 0.27 + rr() * 0.12 });
        }
        LEAVES.push(c);
      }
      for (let i = 0; i < 8; i++) {
        const a0 = (i / 8) * TAU + rr() * 0.4, L = 1.6 + rr() * 1.4, pts = [];
        let a = a0, x = TX, y = TY;
        for (let j = 0; j <= 7; j++) { pts.push([x, y]); a += (rr() - 0.5) * 0.55; x += (Math.cos(a) * L) / 7; y += (Math.sin(a) * L) / 7; }
        ROOTS.push(pts);
      }
      for (let i = 0; i < 12; i++) { const a = rr() * TAU, r = 1.4 + rr() * 1.8; WILD.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, s: 0.1 + rr() * 0.07, c: rr() < 0.5 ? '#ffffff' : '#ffe08a', t: 0.35 + rr() * 0.6 }); }
    }
    // the old flat tree, still drawn by the cutscene when Genesis is rolled
    const TY2 = -1.5;
    const SEG2 = [], LEAF = [], TIPS = [], ROOTS2 = [], WILD2 = [];
    {
      const rr = K.rng(1203);
      const grow = (x, z, ang, len, w, d, t0) => {
        const x1 = x + Math.sin(ang) * len, z1 = z + Math.cos(ang) * len, t1 = t0 + len;
        SEG2.push({ x0: x, z0: z, x1, z1, w0: w, w1: w * 0.7, d, t0, t1 });
        if (d >= 4) {
          TIPS.push({ x: x1, z: z1, t: t1 });
          for (let k = 0; k < 5; k++) LEAF.push({ x: x1 + (rr() - 0.5) * 1.3, z: z1 + (rr() - 0.35) * 1.0, rot: rr() * TAU, s: 0.26 + rr() * 0.2, col: ['#ffd36a', '#f2b23a', '#a8d870', '#7cc85a', '#fff0b0', '#c8e888', '#ffe08a'][Math.floor(rr() * 7)], ph: rr() * TAU, t: t1 + rr() * 0.8, glow: rr() < 0.35 });
          return;
        }
        const n = rr() < 0.25 ? 3 : 2;
        for (let k = 0; k < n; k++) {
          const sp = n === 3 ? (k - 1) * 0.5 : (k ? 1 : -1) * (0.3 + rr() * 0.25);
          grow(x1, z1, ang * 0.6 + sp + (rr() - 0.5) * 0.15, len * (0.72 + rr() * 0.1), w * 0.7, d + 1, t1);
        }
      };
      SEG2.push({ x0: 0, z0: 0, x1: 0.2, z1: 1.9, w0: 0.9, w1: 0.66, d: -1, t0: 0, t1: 1.9 });
      SEG2.push({ x0: 0.2, z0: 1.9, x1: -0.05, z1: 3.7, w0: 0.66, w1: 0.5, d: -1, t0: 1.9, t1: 3.7 });
      grow(-0.05, 3.7, -0.62, 2.1, 0.44, 0, 3.7);
      grow(-0.05, 3.7, 0.58, 2.2, 0.44, 0, 3.7);
      grow(-0.05, 3.7, 0.04, 2.0, 0.36, 1, 3.7);
      const T = Math.max(...LEAF.map((l) => l.t));
      for (const s of SEG2) { s.t0 /= T; s.t1 /= T; }
      for (const l of LEAF) l.t /= T;
      for (const p of TIPS) p.t /= T;
      TIPS.sort((a, b) => a.x - b.x);
      for (let i = 0; i < 10; i++) {
        const a0 = (i / 10) * TAU + rr() * 0.4, L = 3 + rr() * 2.6, pts = [];
        let a = a0, x = 0, y = TY2;
        for (let j = 0; j <= 9; j++) { pts.push([x, y]); a += (rr() - 0.5) * 0.55; x += (Math.cos(a) * L) / 9; y += (Math.sin(a) * L) / 9; }
        ROOTS2.push(pts);
      }
      for (let i = 0; i < 16; i++) { const a = rr() * TAU, r = 2 + rr() * 3; WILD2.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, s: 0.1 + rr() * 0.07, c: rr() < 0.5 ? '#ffffff' : '#ffe08a', t: 0.35 + rr() * 0.6 }); }
    }
    const WORLDS = [
      ['#c8f0ff', '#3a8ad8', '#0e2a5a', 'rgba(90,200,110,0.85)'],
      ['#fff0c8', '#e0a050', '#6a3a14', 'rgba(150,80,30,0.6)'],
      ['#ffe0f0', '#e070a8', '#5a1a3a', 'rgba(255,210,235,0.55)'],
      ['#ffffff', '#a8d8f0', '#3a5a8a', 'rgba(255,255,255,0.75)'],
      ['#e8ffd0', '#58b048', '#1a4a1a', 'rgba(30,90,60,0.6)'],
      ['#ffffff', '#ffd36a', '#c86a10', 'rgba(255,240,180,0.6)'],
    ];
    const world = (ctx, x, y, r, W, t) => {
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
      g.addColorStop(0, W[0]); g.addColorStop(0.6, W[1]); g.addColorStop(1, W[2]);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = W[3];
      for (let i = 0; i < 3; i++) { const a = t * 0.5 + i * 2.1; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * 0.55, y + (i - 1) * r * 0.5, r * 0.42, r * 0.16, 0, 0, TAU); ctx.fill(); }
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = r * 0.14;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    };
    const flower = (ctx, x, y, s, c, a) => {
      if (s <= 0.005 || a <= 0) return;
      ctx.globalAlpha = a; ctx.fillStyle = c;
      for (let k = 0; k < 5; k++) { const an = (k / 5) * TAU; ctx.beginPath(); ctx.ellipse(x + Math.cos(an) * s, y + Math.sin(an) * s, s * 0.75, s * 0.42, an, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#ffb030'; ctx.beginPath(); ctx.arc(x, y, s * 0.45, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
    };
    const BLOOM_C = ['#ffffff', '#fff0b0', '#ffd36a', '#ffe0f0', '#ffffff', '#e8ffd0'];
    function drawBloom(ctx, b, z0, t) {
      const life = b.life, k = b.age < 0.5 ? K.ease(b.age / 0.5) : b.age > life - 1.2 ? K.ease((life - b.age) / 1.2) : 1;
      if (k <= 0.01) return;
      const x = b.x, y = BY(b.y, z0), sw = Math.sin(t * 1.8 + b.ph) * 0.06;
      if (b.type === 0) {
        ctx.strokeStyle = A.rgb(b.c2, 0.95 * k); ctx.lineWidth = 0.05; ctx.lineCap = 'round';
        for (let i = -1; i <= 1; i++) { const hh = (0.32 + Math.abs(i) * -0.08) * k * b.s; ctx.beginPath(); ctx.moveTo(x + i * 0.07, y); ctx.quadraticCurveTo(x + i * 0.1, y - hh * 0.6, x + i * 0.16 + sw, y - hh); ctx.stroke(); }
      } else if (b.type === 1) {
        const hh = 0.32 * b.s * k, fx = x + sw, fy = y - hh, s = 0.13 * b.s * k;
        ctx.strokeStyle = A.rgb('#6aa848', 0.9 * k); ctx.lineWidth = 0.035;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.fillStyle = A.rgb(b.c, k);
        for (let i = 0; i < 5; i++) { const an = (i / 5) * TAU + b.ph; ctx.beginPath(); ctx.ellipse(fx + Math.cos(an) * s, fy + Math.sin(an) * s * 0.6, s * 0.7, s * 0.42, an, 0, TAU); ctx.fill(); }
        ctx.fillStyle = A.rgb('#ffb030', k); ctx.beginPath(); ctx.arc(fx, fy, s * 0.42, 0, TAU); ctx.fill();
      } else {
        const hh = 0.42 * b.s * k, fx = x + sw;
        ctx.strokeStyle = A.rgb('#8ad060', k); ctx.lineWidth = 0.05; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 0.12, y - hh * 0.5, fx, y - hh); ctx.stroke();
        ctx.fillStyle = A.rgb('#b8f080', k);
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx + sd * 0.11 * k, y - hh - 0.03, 0.12 * k * b.s, 0.055 * k * b.s, sd * 0.5, 0, TAU); ctx.fill(); }
      }
    }
    // a flower in 3D: centre c, facing n, petal length s
    function flower3(ctx, c, n, s, col, k) {
      if (k <= 0.02) return;
      s *= k;
      const e1 = nrm(cross(n, [0.3, 1, 0.1])), e2 = cross(n, e1), P = (v) => [v[0], BY(v[1], v[2])];
      ctx.fillStyle = col; ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU, dv = [e1[0] * Math.cos(a) + e2[0] * Math.sin(a), e1[1] * Math.cos(a) + e2[1] * Math.sin(a), e1[2] * Math.cos(a) + e2[2] * Math.sin(a)], pv = cross(n, dv);
        const tip = P([c[0] + dv[0] * s, c[1] + dv[1] * s, c[2] + dv[2] * s]);
        const l = P([c[0] + dv[0] * s * 0.5 + pv[0] * s * 0.4, c[1] + dv[1] * s * 0.5 + pv[1] * s * 0.4, c[2] + dv[2] * s * 0.5 + pv[2] * s * 0.4]);
        const r = P([c[0] + dv[0] * s * 0.5 - pv[0] * s * 0.4, c[1] + dv[1] * s * 0.5 - pv[1] * s * 0.4, c[2] + dv[2] * s * 0.5 - pv[2] * s * 0.4]);
        const o = P(c);
        ctx.moveTo(o[0], o[1]); ctx.quadraticCurveTo(l[0], l[1], tip[0], tip[1]); ctx.quadraticCurveTo(r[0], r[1], o[0], o[1]);
      }
      ctx.fill();
      ctx.strokeStyle = 'rgba(200,140,60,0.55)'; ctx.lineWidth = 0.02; ctx.stroke();
      const o = P(c); ctx.fillStyle = '#ffb030'; ctx.beginPath(); ctx.arc(o[0], o[1], s * 0.28, 0, TAU); ctx.fill();
    }
    // butterflies of light, each on its own loop at its own depth
    const BF = [];
    for (let i = 0; i < 7; i++) BF.push({ ph: A.hash(i * 3.7) * TAU, rad: 2.4 + A.hash(i * 5.1) * 2.6, zb: 1.6 + A.hash(i * 6.3) * 5.2, w: (0.32 + A.hash(i * 7.9) * 0.25) * (i % 2 ? 1 : -1), col: ['#fff4c8', '#ffe08a', '#e8fff0', '#ffd0e8'][i % 4], s: 0.78 + A.hash(i * 9.3) * 0.3, tree: i >= 5 });
    const UPW = [[0, 0.05], [0.55, 0.38], [0.66, 0.06], [0.36, -0.06]], LOW = [[0, -0.02], [0.4, -0.12], [0.33, -0.44], [0.08, -0.3]];
    function bfPos(b, t, h) {
      const a = b.ph + t * b.w, cx = b.tree ? h.x + TX + 0.6 : h.x, cy = b.tree ? h.y + TY + 0.2 : h.y, r = b.tree ? 2.4 : b.rad;
      return [cx + Math.cos(a) * r + Math.sin(t * 0.9 + b.ph) * 0.6, cy + Math.sin(a) * r * 0.8, h.z + (b.tree ? 7.5 : b.zb) + Math.sin(t * 1.3 + b.ph) * 0.7];
    }
    function butterfly(ctx, b, p, hd, t) {
      const up = [0, 0, 1], sv = nrm(cross(hd, up)), fl = 0.2 + 1.05 * Math.abs(Math.sin(t * 9 + b.ph * 3)), s = b.s;
      for (const sd of [-1, 1]) {
        const R = [sv[0] * sd * Math.cos(fl), sv[1] * sd * Math.cos(fl), Math.sin(fl)];
        for (const [W, col] of [[LOW, A.toHex(A.mix(b.col, '#ffb030', 0.35))], [UPW, b.col]]) {
          ctx.beginPath();
          for (let i = 0; i < W.length; i++) {
            const q = [p[0] + (R[0] * W[i][0] + hd[0] * W[i][1]) * s, p[1] + (R[1] * W[i][0] + hd[1] * W[i][1]) * s, p[2] + (R[2] * W[i][0] + hd[2] * W[i][1]) * s];
            const x = q[0], y = BY(q[1], q[2]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          }
          ctx.closePath(); ctx.fillStyle = col; ctx.fill();
          ctx.strokeStyle = 'rgba(190,120,40,0.75)'; ctx.lineWidth = 0.025; ctx.stroke();
        }
      }
      ctx.strokeStyle = '#7a5a2a'; ctx.lineWidth = 0.05; ctx.beginPath();
      ctx.moveTo(p[0] - hd[0] * s * 0.3, BY(p[1] - hd[1] * s * 0.3, p[2])); ctx.lineTo(p[0] + hd[0] * s * 0.25, BY(p[1] + hd[1] * s * 0.25, p[2])); ctx.stroke();
    }
    function fruitUpd(p, dt, I, h) {
      p.vz -= 16 * dt; p.z += p.vz * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.z <= h.z + 0.26) { I.st.blooms.push({ x: p.x, y: p.y, age: 0 }); p.age = p.life; }
    }
    function fruitDraw(ctx, p, bx, by, a, k, I) { world(ctx, bx, by, p.sz, p.W, I.t); }
    function seedUpd(p, dt) { p.z -= 0.55 * dt; p.x += Math.sin(p.age * 2 + p.sw) * 0.35 * dt; }
    function seedDraw(ctx, p, bx, by, a) { K.glow(ctx, '#fff0b0', bx, by, p.sz * 4, a * 0.9); ctx.fillStyle = A.rgb('#ffffff', a); ctx.fillRect(bx - p.sz * 0.4, by - p.sz * 0.4, p.sz * 0.8, p.sz * 0.8); }
    function glintUpd(p, dt) { p.z += 0.3 * dt; }
    function glintDraw(ctx, p, bx, by, a) { K.glow(ctx, p.c, bx, by, 0.35, a * 0.8); }
    const LD = nrm([-0.55, 0.35, 0.75]);
    // the tree: every limb and crown sorted far to near, so it stays a tree from every side
    function tree(ctx, I, h, frozen) {
      const st = I.st, t = frozen ? 0 : I.t, g = st.g, sw = frozen ? 0 : st.sw || 0;
      const W = frozen ? (p) => [h.x + p[0], h.y + p[1], h.z + p[2]] : (p) => { const z = p[2], k = z * z * 0.0032; return [h.x + p[0] + Math.sin(t * 0.8 + z * 0.35) * k + sw * k * 6, h.y + p[1] + Math.cos(t * 0.6 + z * 0.3) * k * 0.6, h.z + p[2]]; };
      const items = [];
      for (const s of SEG) {
        const f = cl((g - s.t0) / (s.t1 - s.t0 + 1e-6));
        if (f <= 0) continue;
        const a = W(s.a), b = W([lerp(s.a[0], s.b[0], f), lerp(s.a[1], s.b[1], f), lerp(s.a[2], s.b[2], f)]);
        items.push({ d: (a[1] + b[1]) * 0.5 * C + (a[2] + b[2]) * 0.5 * S - 0.4, s, a, b, f });
      }
      for (const c of CLUMP) {
        const k = K.ease(cl((g - c.t) * 6));
        if (k <= 0.02) continue;
        const p = W(c.c);
        items.push({ d: p[1] * C + p[2] * S, c, p, k });
      }
      for (const f of frozen ? [] : st.fruits) {
        if (f.gone) continue;
        const k = K.ease(cl((g - f.c.t) * 5)) * K.ease(f.grow);
        if (k <= 0.02) continue;
        const p = W([f.c.c[0] + f.o[0], f.c.c[1] + f.o[1], f.c.c[2] - f.c.r * 0.85]);
        items.push({ d: p[1] * C + p[2] * S + 0.6, fr: f, p, k });
      }
      items.sort((u, v) => u.d - v.d);
      const nl = I.q < 0.7 ? 8 : 14;
      for (const it of items) {
        if (it.s) {
          // a limb: a tapered cylinder, lit from the upper left
          const A0 = [it.a[0], BY(it.a[1], it.a[2])], B0 = [it.b[0], BY(it.b[1], it.b[2])];
          let dx = B0[0] - A0[0], dy = B0[1] - A0[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
          let nx = -dy, ny = dx; if (nx + ny > 0) { nx = -nx; ny = -ny; }
          const w0 = it.s.w0 * 0.5, w1 = lerp(it.s.w0, it.s.w1, it.f) * 0.5;
          const gr = ctx.createLinearGradient(A0[0] + nx * w0, A0[1] + ny * w0, A0[0] - nx * w0, A0[1] - ny * w0);
          gr.addColorStop(0, '#f2d79a'); gr.addColorStop(0.3, '#c8984e'); gr.addColorStop(0.72, '#7a4e22'); gr.addColorStop(1, '#3e2610');
          ctx.fillStyle = gr;
          ctx.beginPath(); ctx.moveTo(A0[0] + nx * w0, A0[1] + ny * w0); ctx.lineTo(B0[0] + nx * w1, B0[1] + ny * w1); ctx.lineTo(B0[0] - nx * w1, B0[1] - ny * w1); ctx.lineTo(A0[0] - nx * w0, A0[1] - ny * w0); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.arc(B0[0], B0[1], w1, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(60,36,12,0.55)'; ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.moveTo(A0[0] - nx * w0, A0[1] - ny * w0); ctx.lineTo(B0[0] - nx * w1, B0[1] - ny * w1); ctx.stroke();
        } else if (it.c) {
          // a crown: a shaded ball of leaf, then the leaves on its near side, then blossoms
          const c = it.c, r = c.r * it.k, x = it.p[0], y = BY(it.p[1], it.p[2]);
          const gr = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r * 1.08);
          gr.addColorStop(0, '#e8f6a0'); gr.addColorStop(0.45, '#8cc456'); gr.addColorStop(1, '#2e6428');
          ctx.fillStyle = gr; ctx.beginPath();
          ctx.arc(x, y, r * 0.86, 0, TAU);
          for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + c.ph, bx = x + Math.cos(a) * r * 0.62, by = y + Math.sin(a) * r * 0.58; ctx.moveTo(bx + r * 0.4, by); ctx.arc(bx, by, r * 0.4, 0, TAU); }
          ctx.fill();
          const lv = [[], [], [], []], bl = [];
          for (let i = 0; i < nl; i++) {
            const L = c.L[i], wob = Math.sin(t * 2 + c.ph + i) * 0.08, v = nrm([L.v[0] + wob, L.v[1], L.v[2]]);
            const dv = v[1] * C + v[2] * S;
            if (dv < 0.1) continue;
            const px = x + v[0] * r * 0.92, py = y + (v[1] * S - v[2] * C) * r * 0.92;
            if (L.bl) { bl.push([px, py, L.s * 0.75 * it.k]); continue; }
            const li = v[0] * LD[0] + v[1] * LD[1] + v[2] * LD[2], q = Math.max(0, Math.min(3, Math.floor((li + 0.4) * 2.6)));
            lv[q].push([px, py, Math.atan2(py - y, px - x) + wob * 3, L.s * it.k * (0.6 + 0.4 * dv)]);
          }
          const LC = ['#3e7a30', '#6aa840', '#a8d460', '#e6f49a'];
          for (let q = 0; q < 4; q++) {
            if (!lv[q].length) continue;
            ctx.fillStyle = LC[q]; ctx.beginPath();
            for (const [px, py, an, s] of lv[q]) { ctx.moveTo(px + Math.cos(an) * s, py + Math.sin(an) * s); ctx.ellipse(px, py, s, s * 0.42, an, 0, TAU); }
            ctx.fill();
          }
          if (bl.length) {
            ctx.fillStyle = '#fffaf0'; ctx.beginPath();
            for (const [px, py, s] of bl) for (let k = 0; k < 5; k++) { const an = (k / 5) * TAU + c.ph, ex = px + Math.cos(an) * s * 0.55, ey = py + Math.sin(an) * s * 0.5; ctx.moveTo(ex + s * 0.42, ey); ctx.ellipse(ex, ey, s * 0.42, s * 0.3, an, 0, TAU); }
            ctx.fill();
            ctx.fillStyle = '#ffb830'; ctx.beginPath(); for (const [px, py, s] of bl) { ctx.moveTo(px + s * 0.22, py); ctx.arc(px, py, s * 0.22, 0, TAU); } ctx.fill();
          }
        } else if (it.fr) {
          const f = it.fr, top = [it.p[0], BY(it.p[1], it.p[2] + 0.55)], x = it.p[0], y = BY(it.p[1], it.p[2]);
          ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(x, y); ctx.stroke();
          world(ctx, x, y, 0.32 * it.k, f.W, t);
        }
      }
      if (!frozen) st.FP = items.filter((it) => it.fr).map((it) => [it.p[0], BY(it.p[1], it.p[2]), it.fr.W[1], it.k]);
    }
    // The tree barely changes once grown, so it is drawn once into its own canvas at the screen's
    // scale and laid down each frame, swaying as a whole about its foot. The worlds hanging from
    // it turn, so they are drawn live on top.
    const X0 = -10, X1 = 7, Y0 = -13, Y1 = 1.5;
    function treeDraw(ctx, I, h) {
      const st = I.st, m = ctx.getTransform(), sc = Math.min(110, Math.hypot(m.a, m.b) || 1);
      const key = Math.round(st.g * 120) + '|' + Math.round(sc * 4) + '|' + (I.q < 0.7 ? 0 : 1);
      if (!st.tc) st.tc = { cv: document.createElement('canvas'), key: '' };
      const tc = st.tc;
      if (tc.key !== key) {
        const w = Math.ceil((X1 - X0) * sc), hh = Math.ceil((Y1 - Y0) * sc);
        if (tc.cv.width !== w || tc.cv.height !== hh) { tc.cv.width = w; tc.cv.height = hh; }
        const c2 = tc.cv.getContext('2d');
        c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, w, hh);
        c2.setTransform(sc, 0, 0, sc, -X0 * sc, -Y0 * sc);
        tree(c2, I, { x: 0, y: 0, z: 0 }, true);
        tc.key = key;
      }
      const by = BY(TY, 0), sh = 0.028 * Math.sin(I.t * 0.8) - (st.sw || 0) * 0.07;
      st.shear = sh;
      ctx.save(); ctx.translate(h.x, BY(h.y, h.z)); ctx.transform(1, 0, sh, 1, -sh * by, 0);
      ctx.drawImage(tc.cv, X0, Y0, X1 - X0, Y1 - Y0);
      ctx.restore();
      // the worlds, live
      const g = st.g, t = I.t, F = [];
      for (const f of st.fruits) {
        if (f.gone) continue;
        const k = K.ease(cl((g - f.c.t) * 5)) * K.ease(f.grow);
        if (k <= 0.02) continue;
        const wx = f.c.c[0] + f.o[0], wy = f.c.c[1] + f.o[1], wz = f.c.c[2] - f.c.r * 0.85;
        const ly = BY(wy, wz), x = h.x + wx + sh * (ly - by), y = BY(h.y + wy, h.z + wz), ty = y - 0.55 * C;
        ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(x, ty); ctx.lineTo(x, y); ctx.stroke();
        world(ctx, x, y, 0.32 * k, f.W, t);
        F.push([x, y, f.W[1], k]);
      }
      st.FP = F;
    }
    function shoulders(ctx, I, h, front) {
      const k = I.st.fk;
      if (k <= 0.02 || !h.rig) return;
      const ch = K.chest(h, 0, 0);
      for (const sd of [-1, 1]) {
        const arm = sd < 0 ? 'armL' : 'armR';
        const F = [[0, 0, 0.42, '#fffaf0', 0.36], [sd * 0.3, 0.32, 0.22, '#ffe6f2', 0.28], [-sd * 0.15, -0.34, 0.3, '#fff0b8', 0.3]];
        for (const [x, y, z, col, s] of F) {
          const c = K.joint(h, arm, [x, y, z]);
          if (!c || (c[1] >= h.y - 0.25) !== front) continue;
          const n = nrm([c[0] - ch[0], c[1] - ch[1], (c[2] - ch[2]) + 1.6]);
          flower3(ctx, c, n, s, col, k);
        }
        // a leaf or two tucked under them
        const lp = K.joint(h, arm, [0, 0, 0.1]);
        if (lp && (lp[1] >= h.y - 0.25) === front) {
          const x = lp[0], y = BY(lp[1], lp[2]);
          ctx.fillStyle = '#7cc04a'; ctx.beginPath(); ctx.ellipse(x + sd * 0.3 * k, y + 0.05, 0.3 * k, 0.12 * k, sd * 0.5, 0, TAU); ctx.fill();
        }
      }
    }
    function flies(ctx, I, h, front) {
      const st = I.st;
      if (!st.BP) return;
      for (const [b, p, hd] of st.BP) if ((p[1] >= h.y) === front) butterfly(ctx, b, p, hd, I.t);
    }
    // ---- particle layers: the tree's warm light behind it, shafts of sun falling through the
    // crown, golden leaves letting go and drifting down, pollen hanging in the light, glints along
    // the roots, petals bursting up round your feet when you lift your arms, and a ring of growth
    const CAN = (I, h) => [h.x + TX + 1.2, h.y + TY, h.z + 7];
    const gnVfx = () => [
      { kind: 'glow', side: -1, at: CAN, r: 6.5, sy: 0.9, color: '#ffd870', alpha: 0.07 },
      ...[[-0.6, 0.07], [1.6, 0.06], [3.2, 0.05]].map(([dx, al]) => ({ kind: 'beam', side: -1, from: (I, h) => [h.x + TX + dx, h.y + TY + 0.2, h.z + 10.5], to: (I, h) => [h.x + TX * 0.3 + dx * 0.8, h.y + 0.3, h.z], width: [0.6, 1.2], color: ['#fff4c8', '#ffe090'], alpha: [0, al], glow: 1.3, core: 0, flow: { n: 2, speed: 0.3, size: 0.4 }, seg: 4 })),
      { add: 0, solid: 1, at: CAN, shape: { k: 'cyl', r: 3, h: 2.5 }, rate: 5, prewarm: 3, life: [3, 4.5], speed: [0.4, 0.8], dir: 'down', spread: 0.6, acc: [0.3, 0.2, 0], tex: 'leaf', size: 0.22, sj: [0.7, 1.3], alpha: [0, 1, 1, 0], pick: ['#ffd23a', '#f0b020', '#e8c050', '#a8c84a'], rot: [0, TAU], spin: [-4, 4] },
      { local: 1, at: (I, h) => [h.x, h.y - 0.5, h.z], shape: { k: 'cyl', r: 4.5, h: 7 }, rate: 14, life: [2.5, 4], speed: [0.05, 0.2], dir: 'up', spread: 1, tex: 'dust', size: 0.06, alpha: [0, 0.9, 0], pick: ['#fff0a0', '#ffe070', '#ffffff'] },
      { local: 1, at: (I, h) => [h.x + TX * 0.6, h.y + TY * 0.6, h.z], shape: { k: 'disk', r: 3.2 }, rate: 7, life: [0.5, 1], tex: 'glint', size: [0, 0.22, 0], alpha: [0, 1, 0], color: ['#fff0b0'] },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 0.1], shape: { k: 'ring', r: 2.6, r0: 0.8 }, rate: 40, life: [1.2, 2], speed: [1.5, 2.5], dir: 'up', spread: 0.5, acc: [0, 0, -1.5], tex: 'petal', size: 0.15, sj: [0.7, 1.3], alpha: [0, 1, 1, 0], pick: ['#ffffff', '#ffc8e0', '#ffe070', '#c8a0ff'], rot: [0, TAU], spin: [-6, 6], when: (I) => { const bt = I.st.bc % 10; return bt > 1.8 && bt < 2.4 ? 1 : 0; } },
      { kind: 'ring', ground: 1, fire: (I) => { const b = I.st.bc % 10 > 1.8, f = b && !I.st._gb; I.st._gb = b; return f; }, life: 1.8, r: [0.8, 6.5], alpha: [0.5, 0.2, 0], width: [0.12, 0.05, 0.02], color: ['#fff8d0', '#ffd870', '#6aa83a'] },
    ];
    SIG.genesis = {
      vfx: gnVfx,
      reach: { rx: 15, up: 22, dn: 10 },
      plateZ: 16.2,
      view: { k: 0.5, y: -5.2 },
      init(I, st) {
        st.age = 0; st.g = 0; st.drop = 3.5; st.blooms = []; st.seed = 0; st.still = 0; st.calm = 0; st.bl = []; st.bs = 0; st.ray = []; st.fk = 0; st.sw = 0; st.gl = 0; st.bc = 0;
        const pick = CLUMP.filter((c) => c.c[2] > 6).sort((a, b) => a.c[0] - b.c[0]);
        const ix = [0, 0.2, 0.42, 0.62, 0.82, 1].map((u) => pick[Math.round(u * (pick.length - 1))]);
        st.fruits = ix.filter((c, i) => ix.indexOf(c) === i).map((c, i) => ({ c, o: [(A.hash(i * 4.1) - 0.5) * 0.8, 0.2, 0], W: WORLDS[i % WORLDS.length], gone: false, grow: 1, back: 0 }));
      },
      tint() { return { c: [255, 236, 196], k: 0.4, e: 0.06 }; },
      light() { return { r: 11, c: '#ffe2a0', f: 0.9 }; },
      pose(I) {
        const b = I.st.bk || 0;
        if (b < 0.01) return {};
        const cur = (I.mant && I.mant.cur) || {}, m = (k, v) => (cur[k] || 0) * (1 - b) + v * b;
        return { armL: m('armL', 2.3), armR: m('armR', 2.3), armLside: m('armLside', 0.55), armRside: m('armRside', -0.55), look: m('look', 0.6), lean: m('lean', -0.12) };
      },
      update(I, dt, h) {
        const st = I.st, t = I.t, mv = (h.moving || 0) > 0.12;
        st.age += dt;
        st.still = mv ? 0 : st.still + dt;
        st.calm += ((st.still > 0.12 ? 1 : 0.7) - st.calm) * Math.min(1, dt * 4);
        // the tree springs up as soon as you wear it and stays full size; walking only sways it
        st.g = Math.min(1, st.g + dt / 1.6);
        st.fk = Math.min(1, st.fk + dt / 1.2);
        const d = K.dirs(h);
        st.sw += ((mv ? -d.fx * 0.6 : 0) - st.sw) * Math.min(1, dt * 2);
        // every so often you lift your arms, and the garden answers
        st.bc += dt;
        const bt = st.bc % 10;
        st.bk = mv ? Math.max(0, (st.bk || 0) - dt * 3) : bt < 1.6 ? 0 : bt < 3 ? K.ease((bt - 1.6) / 1.4) : bt < 4 ? 1 : bt < 5.6 ? 1 - K.ease((bt - 4) / 1.6) : 0;
        if (!mv && st.bc - dt < Math.floor(st.bc / 10) * 10 + 3.2 && bt >= 3.2) {
          st.blooms.push({ x: h.x, y: h.y, age: 0, big: 1 });
          for (let i = 0; i < 14; i++) { const l = A.pick(CLUMP); I.add({ x: h.x + l.c[0] + A.rnd(-1, 1), y: h.y + l.c[1], z: h.z + l.c[2] + A.rnd(-0.5, 0.5), life: A.rnd(2.5, 4), sz: A.rnd(0.07, 0.12), add: 1, post: 1, sw: Math.random() * 6, upd: seedUpd, draw: seedDraw }); }
        }
        // the garden at your feet, and in your steps
        st.bs += dt * (mv ? 13 : 9) * I.q;
        const yaw = h.yaw === undefined ? Math.PI / 2 : h.yaw;
        while (st.bs > 1) {
          st.bs -= 1;
          let x, y;
          if (mv) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 1.5; x = h.x + Math.cos(a) * r - Math.cos(yaw) * 0.6; y = h.y + Math.sin(a) * r - Math.sin(yaw) * 0.6; }
          else { const ring = Math.min(3.6, 2.2 + st.still * 2.5), a = Math.random() * TAU, r = ring - Math.random() * 1.6; x = h.x + Math.cos(a) * r; y = h.y + Math.sin(a) * r; }
          const u = Math.random(), type = u < 0.42 ? 0 : u < 0.85 ? 1 : 2;
          st.bl.push({ x, y, age: 0, life: A.rnd(7, 10), type, s: A.rnd(1.3, 2.0), c: BLOOM_C[Math.floor(Math.random() * BLOOM_C.length)], c2: Math.random() < 0.5 ? '#a8e070' : '#d8f0a0', ph: Math.random() * TAU });
        }
        for (const b of st.bl) b.age += dt;
        st.bl = st.bl.filter((b) => b.age < b.life);
        if (st.bl.length > 120) st.bl.splice(0, st.bl.length - 120);
        st.bl.sort((a, b) => a.y - b.y);
        st.rs = (st.rs || 0) + dt * 5 * I.q;
        while (st.rs > 1) { st.rs -= 1; st.ray.push({ x: A.rnd(-1.1, 1.1), z: A.rnd(7, 12), v: A.rnd(1.5, 3), age: 0 }); }
        for (const r of st.ray) { r.age += dt; r.z -= r.v * dt; }
        st.ray = st.ray.filter((r) => r.z > 0.3);
        if (st.g >= 1) st.drop -= dt;
        for (const f of st.fruits) {
          if (f.gone) { f.back -= dt; if (f.back <= 0) { f.gone = false; f.grow = 0; } }
          else f.grow = Math.min(1, f.grow + dt * 0.45);
        }
        if (st.drop <= 0) {
          st.drop = 5 + Math.random() * 3;
          const c = st.fruits.filter((f) => !f.gone && f.grow >= 1);
          if (c.length) {
            const f = A.pick(c); f.gone = true; f.back = 3.5;
            I.add({ x: h.x + f.c.c[0] + f.o[0], y: h.y + f.c.c[1] + f.o[1], z: h.z + f.c.c[2] - f.c.r * 0.85, vx: A.rnd(0.4, 1.6), vy: A.rnd(0.8, 1.6), life: 6, sz: 0.32, W: f.W, upd: fruitUpd, draw: fruitDraw });
          }
        }
        st.seed += dt * 3 * I.q * st.g;
        while (st.seed > 1) {
          st.seed -= 1;
          const l = A.pick(CLUMP);
          I.add({ x: h.x + l.c[0] + A.rnd(-0.8, 0.8), y: h.y + l.c[1] + A.rnd(-0.3, 0.3), z: h.z + l.c[2] - 0.4, life: A.rnd(2.5, 4), sz: A.rnd(0.06, 0.11), add: 1, post: 1, sw: Math.random() * 6, upd: seedUpd, draw: seedDraw });
        }
        for (const b of st.blooms) b.age += dt;
        if (st.blooms.length && st.blooms[0].age > 5) st.blooms.shift();
        // butterflies: where each is, which way it flies; a little light shed behind
        st.BP = BF.map((b) => { const p = bfPos(b, t, h), q = bfPos(b, t + 0.06, h), hd = nrm([q[0] - p[0], q[1] - p[1], 0]); return [b, p, hd]; });
        st.gl += dt * 10 * I.q;
        while (st.gl > 1) { st.gl -= 1; const [b, p] = A.pick(st.BP); I.add({ x: p[0], y: p[1], z: p[2], life: A.rnd(0.6, 1.1), sz: 0.1, add: 1, post: 1, c: b.col, upd: glintUpd, draw: glintDraw }); }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, g = st.g;
        {
          const ring = st.calm > 0.05 ? Math.min(3.6, 2.2 + st.still * 2.5) : 0;
          ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx);
          K.glow(ctx, '#ffe6a0', 0, 0, 2.6 + ring * 0.6, 0.26 + 0.1 * st.calm);
          if (ring > 0 && ring < 3.55) { ctx.strokeStyle = A.rgb('#fff0b0', 0.3 * st.calm); ctx.lineWidth = 0.1; ctx.beginPath(); ctx.arc(0, 0, ring, 0, TAU); ctx.stroke(); }
          K.norm(ctx); ctx.restore();
          K.add(ctx);
          for (const b of st.bl) if (b.type === 1 && (b.ph * 10) % 3 < 1) { const k = Math.min(1, b.age * 2) * Math.min(1, (b.life - b.age) / 1.2); K.glow(ctx, '#fff0b0', b.x, BY(b.y, h.z) - 0.3 * b.s, 0.45, 0.4 * k); }
          K.norm(ctx);
          for (const b of st.bl) drawBloom(ctx, b, h.z, t);
          ctx.lineCap = 'butt';
        }
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        K.add(ctx);
        const pg = ctx.createRadialGradient(TX, TY, 0, TX, TY, 3.2);
        pg.addColorStop(0, A.rgb('#ffe6a0', 0.3 * g)); pg.addColorStop(1, 'rgba(255,230,160,0)');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(TX, TY, 3.2, 0, TAU); ctx.fill();
        K.norm(ctx);
        // roots spreading over the ground, with light running out along them
        const rg = cl(g * 1.6);
        ctx.lineCap = 'round';
        for (let i = 0; i < ROOTS.length; i++) {
          const pts = ROOTS[i], n = Math.max(1, Math.floor(rg * (pts.length - 1)));
          for (let j = 0; j < n; j++) {
            ctx.strokeStyle = 'rgba(110,78,36,0.8)'; ctx.lineWidth = 0.28 * (1 - j / 8) + 0.03;
            ctx.beginPath(); ctx.moveTo(pts[j][0], pts[j][1]); ctx.lineTo(pts[j + 1][0], pts[j + 1][1]); ctx.stroke();
          }
          K.add(ctx);
          const f = ((t * 0.35 + i * 0.137) % 1) * n, j = Math.floor(f), u = f - j;
          if (j < n) K.glow(ctx, '#fff0b0', lerp(pts[j][0], pts[j + 1][0], u), lerp(pts[j][1], pts[j + 1][1], u), 0.45, 0.75);
          K.norm(ctx);
        }
        for (const w of WILD) flower(ctx, w.x, w.y, w.s * K.ease(cl((g - w.t) * 4)), w.c, 0.95);
        ctx.restore();
        for (const b of st.blooms) {
          const k = b.age, big = b.big ? 1.6 : 1;
          ctx.save(); ctx.translate(b.x, BY(b.y, h.z)); ctx.scale(1, S);
          if (k < 1.6) {
            const r = (0.3 + K.ease(k / 1.6) * 2.6) * big;
            K.add(ctx); ctx.strokeStyle = A.rgb('#ffe6a0', (1 - k / 1.6) * 0.9); ctx.lineWidth = 0.09; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); K.norm(ctx);
          }
          const fa = cl((5 - k) / 1.2);
          for (let i = 0; i < 9; i++) {
            const an = i * 2.4 + b.x, rr = (0.45 + (i % 3) * 0.5) * big;
            flower(ctx, Math.cos(an) * rr, Math.sin(an) * rr, 0.15 * K.ease(cl(k * 2.5 - i * 0.12)), i % 2 ? '#ffffff' : '#ffe08a', fa);
          }
          ctx.restore();
        }
      },
      solidBack(ctx, I, h) { treeDraw(ctx, I, h); flies(ctx, I, h, false); shoulders(ctx, I, h, false); },
      back(ctx, I, h) {
        const st = I.st, t = I.t, g = st.g;
        K.add(ctx);
        // sap: light climbing the limbs
        for (let i = 0; i < SEG.length; i += 2) {
          const s = SEG[i];
          if (g < s.t1) continue;
          const u = (((t * 0.5 - s.t0 * 3) % 1) + 1) % 1, z = lerp(s.a[2], s.b[2], u);
          const ly = lerp(s.a[1], s.b[1], u), sy = BY(ly, z) - BY(TY, 0);
          K.glow(ctx, '#fff4c8', h.x + lerp(s.a[0], s.b[0], u) + (st.shear || 0) * sy, BY(h.y + ly, h.z + z), 0.25 + s.w0 * 0.45, 0.32);
        }
        // the worlds glow where they hang
        if (st.FP) for (const [x, y, c, k] of st.FP) K.glow(ctx, c, x, y, 1.0 * k, 0.45);
        K.norm(ctx);
      },
      solidFront(ctx, I, h) { flies(ctx, I, h, true); shoulders(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st, t = I.t, g = st.g;
        if (g <= 0) return;
        K.add(ctx);
        {
          const fy = BY(h.y, h.z), top = fy - 30, a = 0.016 + 0.012 * st.calm + 0.035 * (st.bk || 0);
          const gg = ctx.createLinearGradient(0, top, 0, fy);
          gg.addColorStop(0, 'rgba(255,240,190,0)'); gg.addColorStop(0.6, A.rgb('#fff0c0', a * 0.7)); gg.addColorStop(1, A.rgb('#fff4d0', a));
          ctx.fillStyle = gg;
          for (let i = 1; i <= 5; i++) {
            const wt = 0.55 * i, wb = 0.3 * i;
            ctx.beginPath(); ctx.moveTo(h.x - wt, top); ctx.lineTo(h.x + wt, top); ctx.lineTo(h.x + wb, fy); ctx.lineTo(h.x - wb, fy); ctx.closePath(); ctx.fill();
          }
          for (const r of st.ray) { const y = BY(h.y, h.z + r.z), k = Math.min(1, r.age * 2) * Math.min(1, r.z); K.glow(ctx, '#fff0b0', h.x + r.x, y, 0.25, 0.7 * k); }
        }
        // the butterflies are made of light
        if (st.BP) for (const [b, p] of st.BP) K.glow(ctx, b.col, p[0], BY(p[1], p[2]), 1.1, 0.4);
        K.norm(ctx);
      },
    };
    K.GENESIS = { SEG: SEG2, LEAF, TIPS, WORLDS, world };
  }

  // =====================================================================
  // NULLBORN — colour is not allowed near you. You stand risen out of a pool of ink, head bowed,
  // hands open. Ink climbs out of the pool in thick living strands that coil round you in depth
  // and open over your head; it beads on your fingertips and drips back down; and now and then
  // the whole world flashes to its negative and the strands lash out.
  // =====================================================================
  {
    const blot = (t, a, R) => R * (1 + 0.045 * Math.sin(a * 5 + t * 1.3) + 0.03 * Math.sin(a * 9 - t * 2.1) + 0.02 * Math.sin(a * 14 + t * 0.7));
    const NT = 7, NP = 18, POOL = 2.2;
    const TEN = [];
    for (let i = 0; i < NT; i++) {
      const hh = (k) => A.hash(i * 7.31 + k * 1.73);
      // round the sides and back: the gap at the front (+y, toward the camera) keeps you in view
      TEN.push({ a: Math.PI / 2 + 0.75 + ((i + 0.5) / NT) * (TAU - 1.5) + (hh(1) - 0.5) * 0.3, rb: 1.6 + hh(2) * 0.4, rm: 2.3 + hh(3) * 0.4, rt: 2.8 + hh(4) * 1.0, H: 6 + hh(5) * 3.5, tw: (i % 2 ? 1 : -1) * (0.3 + hh(6) * 0.35), w: 0.62 + hh(7) * 0.2, ph: hh(8) * TAU, curl: 0.8 + hh(9) * 0.6, sp: 1 });
    }
    // one strand as a tube on screen, cut into runs behind and in front of you
    function tubeRun(ctx, Q, i0, i1) {
      if (i1 - i0 < 1) return;
      const L = [], R = [], G = [];
      for (let k = i0; k <= i1; k++) {
        const a = Q[Math.max(0, k - 1)], b = Q[Math.min(Q.length - 1, k + 1)];
        let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
        let nx = -ty, ny = tx; if (nx + ny > 0) { nx = -nx; ny = -ny; } // n points up-left, toward the light
        const p = Q[k], w = p[2] * 0.5;
        L.push([p[0] + nx * w, p[1] + ny * w]); R.push([p[0] - nx * w, p[1] - ny * w]); G.push([p[0] + nx * w * 0.45, p[1] + ny * w * 0.45, p[3]]);
      }
      ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
      for (let k = 1; k < L.length; k++) ctx.lineTo(L[k][0], L[k][1]);
      for (let k = R.length - 1; k >= 0; k--) ctx.lineTo(R[k][0], R[k][1]);
      ctx.closePath(); ctx.fillStyle = '#040404'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 0.045; ctx.lineJoin = 'round';
      for (const E of [L, R]) { ctx.beginPath(); ctx.moveTo(E[0][0], E[0][1]); for (let k = 1; k < E.length; k++) ctx.lineTo(E[k][0], E[k][1]); ctx.stroke(); }
      // the wet shine down the lit side
      ctx.lineCap = 'round';
      for (const [lw, al] of [[0.13, 0.1], [0.04, 0.42]]) {
        ctx.strokeStyle = A.rgb('#ffffff', al); ctx.lineWidth = lw; ctx.beginPath(); let on = false;
        for (const g of G) { if (g[2] > 0.06 && g[2] < 0.8) { on ? ctx.lineTo(g[0], g[1]) : ctx.moveTo(g[0], g[1]); on = true; } }
        ctx.stroke();
      }
    }
    function strands(ctx, I, h, front) {
      const st = I.st;
      if (!st.TP) return;
      for (const Q of st.TP) {
        let i0 = -1;
        for (let k = 0; k < Q.length; k++) {
          const f = Q[k][4] >= h.y;
          if (f === front && i0 < 0) i0 = Math.max(0, k - 1);
          if ((f !== front || k === Q.length - 1) && i0 >= 0) { tubeRun(ctx, Q, i0, f !== front ? k : k); i0 = -1; }
        }
      }
      // beads of ink climbing out of the pool, and drops falling from your fingers
      for (const b of st.beads) {
        if ((b.y >= h.y) !== front) continue;
        const x = b.x, y = BY(b.y, b.z), r = b.r * (1 - b.age / b.life);
        if (r < 0.02) continue;
        ctx.fillStyle = '#040404'; ctx.beginPath(); ctx.ellipse(x, y, r, r * (1 + b.st), 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 0.03; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.22, 0, TAU); ctx.fill();
      }
      for (const sd of [-1, 1]) {
        const hp = st.hand && st.hand[sd < 0 ? 0 : 1];
        if (!hp || (hp[1] >= h.y) !== front) continue;
        const r = 0.05 + 0.09 * st.bead[sd < 0 ? 0 : 1], x = hp[0], y = BY(hp[1], hp[2]) + r * 0.6;
        ctx.fillStyle = '#040404'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.25, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 0.03; ctx.stroke();
      }
    }
    function zone(ctx, I, h, R) {
      const t = I.t, cx = h.x, cy = BY(h.y, h.z + 1.4);
      ctx.beginPath();
      for (let k = 0; k <= 80; k++) { const a = (k / 80) * TAU, r = blot(t, a, R); const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.78; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.closePath();
    }
    function ashUpd(p, dt, I, h) { p.z += p.vz * dt; p.x += Math.sin(p.age * 1.5 + p.sw) * 0.25 * dt; if (p.z < h.z) p.age = p.life; }
    function ashDraw(ctx, p, bx, by, a) {
      ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot);
      ctx.fillStyle = p.sw > Math.PI ? A.rgb('#000000', a * 0.9) : A.rgb('#ffffff', a * 0.9);
      ctx.fillRect(-p.sz, -p.sz * 0.6, p.sz * 2, p.sz * 1.2);
      ctx.restore();
    }
    // ---- particle layers, all without colour: glossy ink beading off the strands over your head
    // and dripping down, blobs of ink floating up round you, white static where colour should be,
    // white streaks thrown out when the strands lash, and a white ring over the pool as they do
    const NV = A.FX.V;
    NV.def('inkdrop', (g, c, v, N) => {
      const m = N / 2;
      g.fillStyle = '#060608'; g.beginPath();
      if (v === 0) { g.moveTo(m, N * 0.1); g.bezierCurveTo(m + N * 0.05, N * 0.4, m + N * 0.3, N * 0.55, m + N * 0.3, N * 0.68); g.arc(m, N * 0.68, N * 0.3, 0, Math.PI); g.bezierCurveTo(m - N * 0.3, N * 0.55, m - N * 0.05, N * 0.4, m, N * 0.1); }
      else { g.ellipse(m, m, N * 0.38, N * (0.3 + 0.06 * v), 0, 0, TAU); }
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = N * 0.05; g.lineCap = 'round';
      g.beginPath(); g.arc(m - N * 0.06, v === 0 ? N * 0.66 : m, N * 0.2, Math.PI * 1.05, Math.PI * 1.45); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(m - N * 0.12, (v === 0 ? N * 0.6 : m) - N * 0.1, N * 0.04, 0, TAU); g.fill();
    }, { vars: 3, size: 48 });
    const lashing = (I) => (I.st.lash > 0.5 && I.st.lashV ? 1 : I.st.pulse > 0 ? 1 : 0);
    const nbVfx = () => [
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 5.4], shape: { k: 'ring', r: 3, r0: 1.4 }, rate: 6, life: [0.8, 1.1], speed: [0, 0.3], dir: 'down', acc: [0, 0, -7], tex: 'inkdrop', size: 0.22, alpha: [1, 1, 1, 0], color: ['#ffffff'] },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 4, r0: 1.8, h: 4 }, rate: 3.5, prewarm: 4, life: [3, 4.5], orbit: 0.3, speed: [0.2, 0.45], dir: 'up', tex: 'inkdrop', size: [0, 0.28, 0.3, 0], sj: [0.6, 1.4], alpha: [0, 1, 1, 0], color: ['#ffffff'], rot: [0, TAU], spin: [-0.6, 0.6] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 4.5, r0: 1.2, h: 6.5 }, rate: 16, life: [0.15, 0.4], tex: 'pixel', size: [0.12, 0.12], sj: [0.5, 1.5], alpha: [0, 0.9, 0], pick: ['#ffffff', '#bfbfbf', '#8a8a8a'] },
      { at: (I, h) => [h.x, h.y, h.z + 2.5], shape: { k: 'cyl', r: 1.2, h: 3 }, rate: 220, life: [0.3, 0.55], speed: [7, 11], dir: 'out', tex: 'streak', stretch: 0.12, maxLen: 1.8, size: [0.06, 0.04, 0], alpha: [0, 1, 0], color: ['#ffffff'], when: lashing },
      { kind: 'ring', ground: 1, fire: (I) => { const l = lashing(I), f = l && !I.st._nl; I.st._nl = l; return f; }, life: 1.4, r: [POOL * 0.6, POOL + 4], alpha: [0.7, 0.25, 0], width: [0.12, 0.05, 0.02], color: ['#ffffff', '#c0c0c0', '#404040'] },
    ];
    SIG.nullborn = {
      vfx: nbVfx,
      reach: { rx: 14, up: 20, dn: 10 },
      plateZ: 12,
      view: { k: 0.5, y: -3.2 },
      init(I, st) { st.age = 0; st.pulse = 0; st.next = 4.5; st.ash = 0; st.R = 0; st.trail = []; st.tt = 0; st.still = 0; st.grow = 1; st.mv = 0; st.lash = 0; st.beads = []; st.bt = 0; st.drops = []; st.spl = []; st.bead = [0, 0.5]; st.TP = null; },
      tint() { return { c: [30, 30, 34], k: 1, e: 0, ol: 2.2 }; },
      light() { return { r: 7, c: '#ffffff', f: 0.35 }; },
      pose(I) {
        const L = I.st.lash;
        if (L < 0.01) return {};
        const cur = (I.mant && I.mant.cur) || {};
        return { look: (cur.look || 0) + 0.95 * L, armLside: (cur.armLside || 0) + 0.4 * L, armRside: (cur.armRside || 0) - 0.4 * L, lean: (cur.lean || 0) - 0.15 * L };
      },
      update(I, dt, h) {
        const st = I.st, t = I.t, mvb = (h.moving || 0) > 0.12;
        st.still = mvb ? 0 : st.still + dt;
        st.mv += ((mvb ? 1 : 0) - st.mv) * Math.min(1, dt * 4);
        st.grow += ((mvb ? 0.7 : 1) - st.grow) * Math.min(1, dt * (mvb ? 1.2 : 3));
        st.age += dt; st.R = (6.4 + 3.4 * st.grow) * K.ease(st.age / 1.4);
        if (mvb) { st.tt -= dt; if (st.tt <= 0) { st.tt = 0.22; st.trail.push({ x: h.x, y: h.y, age: 0, ph: Math.random() * 10 }); } }
        for (const p of st.trail) p.age += dt;
        st.trail = st.trail.filter((p) => p.age < 7);
        st.next -= dt;
        if (st.next <= 0) { st.next = 6 + Math.random() * 4; st.pulse = 0.2; st.lashV = 1; }
        st.pulse = Math.max(0, st.pulse - dt);
        // the lash: out fast, back slowly
        if (st.lashV) { st.lash = Math.min(1, st.lash + dt * 7); if (st.lash >= 1) st.lashV = 0; } else st.lash = Math.max(0, st.lash - dt * 0.9);
        // the strands, in the world: up out of the pool, round you, open over your head
        const gr = K.ease(st.age / 1.6), d = K.dirs(h), mv = st.mv, L = K.ease(st.lash);
        st.TP = [];
        for (const T of TEN) {
          const Q = [], H = T.H * (1 - 0.3 * mv) * (1 + 0.15 * L);
          for (let k = 0; k < NP; k++) {
            const s = (k / (NP - 1)) * gr;
            const ang = T.a + 0.12 * Math.sin(t * 0.25 + T.ph) + T.tw * s + 0.2 * Math.sin(t * 0.9 + T.ph + s * 3.5) * s;
            let r = s < 0.4 ? lerp(T.rb, T.rm, K.ease(s / 0.4)) : lerp(T.rm, T.rt, K.ease((s - 0.4) / 0.6));
            let z;
            if (s <= 0.75) z = H * (s / 0.75) * 0.85;
            else { const q = (s - 0.75) / 0.25; z = H * (0.85 + 0.15 * Math.sin(q * Math.PI * 0.5) - T.curl * 0.22 * q * q); r += T.curl * 0.9 * q; }
            r += L * s * 2.2;
            const tr = mv * 1.9 * s * s;
            const wx = h.x + Math.cos(ang) * r - d.fx * tr, wy = h.y + Math.sin(ang) * r * 0.9 - d.fy * tr, wz = h.z + z;
            const w = T.w * Math.pow(Math.max(0, 1 - s / Math.max(0.05, gr)), 0.55) * (1 + 0.22 * Math.sin(s * 9 + t * 2 + T.ph)) * (1 + 0.6 * Math.max(0, 1 - s * 8));
            Q.push([wx, BY(wy, wz), w, s, wy]);
          }
          st.TP.push(Q);
        }
        // beads rising out of the pool
        st.bt += dt * 4 * I.q;
        while (st.bt > 1 && st.beads.length < 16) {
          st.bt -= 1;
          const a = Math.random() * TAU, r = Math.random() * POOL * 0.85;
          st.beads.push({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, z: h.z, vz: A.rnd(1.2, 2.2), r: A.rnd(0.07, 0.15), age: 0, life: A.rnd(1.6, 2.6), ph: Math.random() * TAU, st: 0 });
        }
        if (st.bt > 1) st.bt = 1;
        for (const b of st.beads) { b.age += dt; b.z += b.vz * dt; b.x += Math.sin(b.age * 3 + b.ph) * 0.3 * dt; b.st = Math.min(0.5, b.vz * 0.12); }
        st.beads = st.beads.filter((b) => b.age < b.life);
        // ink beads on your fingertips, swell, and fall
        st.hand = [K.hand(h, -1), K.hand(h, 1)];
        for (let i = 0; i < 2; i++) {
          st.bead[i] += dt * (0.6 + 0.25 * i) * (1 - mv * 0.5);
          if (st.bead[i] >= 1) { st.bead[i] = 0; const p = st.hand[i]; st.drops.push({ x: p[0], y: p[1], z: p[2] - 0.12, vz: 0, age: 0 }); }
        }
        for (const p of st.drops) { p.vz -= 16 * dt; p.z += p.vz * dt; p.age += dt; if (p.z <= h.z) { p.dead = 1; st.spl.push({ x: p.x, y: p.y, age: 0 }); } }
        st.drops = st.drops.filter((p) => !p.dead && p.age < 3);
        for (const s of st.spl) s.age += dt;
        st.spl = st.spl.filter((s) => s.age < 0.8);
        st.ash += dt * 6 * I.q;
        while (st.ash > 1) {
          st.ash -= 1;
          const a = Math.random() * TAU, r = Math.random() * 5.5;
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.8, z: h.z + A.rnd(3, 9), vz: -A.rnd(0.4, 0.8), life: A.rnd(3, 5), sz: A.rnd(0.05, 0.1), post: 1, rot: Math.random() * TAU, sw: Math.random() * TAU, upd: ashUpd, draw: ashDraw });
        }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // ripples of absence
        for (let k = 0; k < 2; k++) {
          const ph = (t * 0.3 + k / 2) % 1, r = POOL + 0.3 + ph * 3.6;
          ctx.strokeStyle = A.rgb('#ffffff', (1 - ph) * 0.5); ctx.lineWidth = 0.04;
          ctx.setLineDash([0.5, 0.25]); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.restore();
        // ink left where you walked, drying out
        for (const p of st.trail) {
          const k = p.age / 7, R0 = 0.9 + 0.5 * Math.sin(p.ph);
          ctx.save(); K.ground(ctx, p.x, p.y, h.z);
          ctx.beginPath();
          for (let q = 0; q <= 24; q++) { const a = (q / 24) * TAU, r = blot(p.ph, a, R0 * (1 - k * 0.4)); q ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
          ctx.closePath(); ctx.fillStyle = A.rgb('#000000', 0.75 * (1 - k)); ctx.fill();
          ctx.restore();
        }
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // the pool the ink climbs out of: deep black, a white lip, a wet shine
        const R = POOL * K.ease(st.age / 0.8);
        ctx.beginPath();
        for (let k = 0; k <= 56; k++) { const a = (k / 56) * TAU, r = blot(t * 1.4, a, R) + (k % 7 === 0 ? 0.32 * Math.max(0, Math.sin(t + k)) : 0); const x = Math.cos(a) * r, y = Math.sin(a) * r; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.closePath();
        const pg = ctx.createRadialGradient(-R * 0.25, -R * 0.3, 0, 0, 0, R);
        pg.addColorStop(0, 'rgba(14,14,16,0.95)'); pg.addColorStop(1, 'rgba(1,1,1,0.96)');
        ctx.fillStyle = pg; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.05; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 0.14; ctx.beginPath(); ctx.arc(0, 0, R * 0.78, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
        // rings where the strands go in, and where drops land
        for (let i = 0; i < NT; i++) {
          const T = TEN[i], a = T.a + 0.12 * Math.sin(t * 0.25 + T.ph), ph = (t * 0.7 + i * 0.37) % 1;
          ctx.strokeStyle = A.rgb('#ffffff', (1 - ph) * 0.45); ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.arc(Math.cos(a) * T.rb, Math.sin(a) * T.rb * 0.9, 0.25 + ph * 0.6, 0, TAU); ctx.stroke();
        }
        ctx.restore();
        for (const s of st.spl) {
          ctx.save(); K.ground(ctx, s.x, s.y, h.z);
          ctx.strokeStyle = A.rgb('#ffffff', (1 - s.age / 0.8) * 0.8); ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.arc(0, 0, 0.1 + s.age * 0.9, 0, TAU); ctx.stroke();
          ctx.restore();
        }
      },
      solidBack(ctx, I, h) {
        // a white rim round a black body: the only outline left in the world
        if (h.faces && h.faces.length) {
          ctx.beginPath();
          for (const f of h.faces) { const p = f.pts; ctx.moveTo(p[0], p[1]); for (let q = 2; q < p.length; q += 2) ctx.lineTo(p[q], p[q + 1]); ctx.closePath(); }
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.22; ctx.lineJoin = 'round'; ctx.stroke();
        }
        strands(ctx, I, h, false);
        for (const p of I.st.drops) if (p.y < h.y) { const v = Math.min(0.25, -p.vz * 0.02); ctx.fillStyle = '#040404'; ctx.beginPath(); ctx.ellipse(p.x, BY(p.y, p.z), 0.07, 0.07 + v, 0, 0, TAU); ctx.fill(); }
      },
      solidFront(ctx, I, h) {
        strands(ctx, I, h, true);
        for (const p of I.st.drops) if (p.y >= h.y) {
          const v = Math.min(0.25, -p.vz * 0.02), x = p.x, y = BY(p.y, p.z);
          ctx.fillStyle = '#040404'; ctx.beginPath(); ctx.ellipse(x, y, 0.07, 0.07 + v, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.025; ctx.stroke();
        }
      },
      post(ctx, I, h) {
        const st = I.st, R = st.R;
        if (R < 0.1) return;
        ctx.save();
        if (!h.preview) {
          // the colour stays gone along your path for a while
          ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080';
          for (const p of st.trail) {
            const k = p.age / 7;
            ctx.globalAlpha = Math.min(1, (1 - k) * 1.4);
            ctx.beginPath(); ctx.ellipse(p.x, BY(p.y, h.z + 1.2), 4.2 * (1 - k * 0.5), 4.2 * (1 - k * 0.5) * 0.8, 0, 0, TAU); ctx.fill();
          }
          ctx.globalAlpha = 1;
          zone(ctx, I, h, R);
          ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
        }
        const cx = h.x, cy = BY(h.y, h.z + 1.4);
        ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.78);
        const g = ctx.createRadialGradient(0, 0, R * 0.5, 0, 0, R);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, h.preview ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.28)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
        ctx.restore();
        if (st.pulse > 0) { zone(ctx, I, h, R); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
        zone(ctx, I, h, R);
        ctx.strokeStyle = '#000000'; ctx.lineWidth = 0.16; ctx.stroke();
        zone(ctx, I, h, R + 0.13);
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.03; ctx.stroke();
        ctx.restore();
      },
    };
  }

  // =====================================================================
  // ASTRAL THRONE — the stars follow you while you walk;
  // stand still, and they assemble a throne, and you sit
  // =====================================================================
  {
    // throne space: x right, y forward, z up
    const N = [
      [-1.9, -0.8, 0], [1.9, -0.8, 0], [-1.7, 1.0, 0], [1.7, 1.0, 0],
      [-1.8, -0.8, 1.55], [1.8, -0.8, 1.55], [1.8, 1.0, 1.55], [-1.8, 1.0, 1.55],
      [-1.9, 1.0, 3.0], [1.9, 1.0, 3.0], [-1.9, -0.7, 3.0], [1.9, -0.7, 3.0],
      [-2.15, -0.85, 4.6], [2.15, -0.85, 4.6],
      [-1.75, -0.85, 7.0], [1.75, -0.85, 7.0],
      [-0.95, -0.85, 8.7], [0.95, -0.85, 8.7], [0, -0.85, 10.0],
      [0, -0.85, 6.3], [-1.05, -0.85, 5.1], [1.05, -0.85, 5.1], [0, -0.85, 3.4],
    ];
    const E = [[0, 4], [1, 5], [2, 7], [3, 6], [4, 5], [5, 6], [6, 7], [7, 4], [7, 8], [6, 9], [8, 10], [9, 11], [4, 12], [5, 13], [12, 14], [13, 15], [14, 16], [15, 17], [16, 18], [17, 18], [19, 20], [19, 21], [20, 22], [21, 22], [19, 18], [22, 4], [22, 5], [10, 12], [11, 13]];
    const BACK = [4, 12, 14, 16, 18, 17, 15, 13, 5], SEAT = [4, 5, 6, 7];
    const BIG = { 18: 2.3, 19: 1.9 };
    K.THRONE = { N, E, BIG };
    const BE = new Set(BACK.map((a, k) => { const b = BACK[(k + 1) % BACK.length]; return Math.min(a, b) + '-' + Math.max(a, b); }));
    // the court: constellations hanging in the air behind and beside the throne (throne space)
    const AIRC = [];
    {
      const rr = K.rng(7474), C0 = [[-4.4, -2.4, 4.4], [4.5, -2.1, 5.4], [-3.4, -3.6, 7.6], [3.2, -3.5, 8.4], [0.2, -4.6, 6.2]];
      for (const c of C0) {
        const n = 4 + ((rr() * 3) | 0), pts = [];
        let x = c[0], y = c[1], z = c[2];
        for (let j = 0; j < n; j++) { pts.push([x, y, z, rr()]); const b = rr() * TAU; x += Math.cos(b) * (0.55 + rr() * 0.4); z += Math.sin(b) * (0.5 + rr() * 0.4); y += (rr() - 0.5) * 0.7; }
        const ed = []; for (let j = 1; j < n; j++) ed.push([rr() < 0.3 && j > 1 ? j - 2 : j - 1, j]);
        AIRC.push({ pts, ed });
      }
    }
    const NEB = [[-0.6, -1.05, 6.4, '#8a5aff', 1.7], [0.7, -1.05, 8.6, '#5a8aff', 1.5], [0, -1.05, 4.2, '#ff7ad8', 1.3]];
    // the orrery turning above the throne: two gold rings, each carrying planets
    const ORB = { c: [0, -1.0, 8.2], R: [2.9, 2.4], tilt: [1.15, -0.95], sp: [0.3, -0.22], pl: [[0, '#ffd86a', 0.32], [Math.PI, '#9ab4ff', 0.26], [1.7, '#ff9ab4', 0.28]] };
    // stars inside the back, at depths through its thickness
    const INSIDE = [];
    {
      const inPoly = (x, z) => { let c = false; for (let a = 0, b = BACK.length - 1; a < BACK.length; b = a++) { const p = N[BACK[a]], q = N[BACK[b]]; if ((p[2] > z) !== (q[2] > z) && x < ((q[0] - p[0]) * (z - p[2])) / (q[2] - p[2]) + p[0]) c = !c; } return c; };
      const rr = K.rng(7373);
      while (INSIDE.length < 54) { const x = (rr() - 0.5) * 4.2, z = 1.6 + rr() * 8.4; if (inPoly(x, z)) INSIDE.push([x, -0.88 - rr() * 0.4, z, 0.025 + rr() * 0.035, rr() < 0.2 ? 1 : 0, rr() * TAU]); }
    }
    const GROUND = [[[1.1, 0.4], [1.6, 1.1], [2.2, 0.9], [2.4, 1.6]], [[-1.3, -0.2], [-2.0, 0.5], [-1.6, 1.3], [-2.3, 1.9], [-1.9, 2.3]], [[0.2, -1.4], [0.9, -2.0], [0.4, -2.5], [-0.5, -2.2]]];
    // the court's star chart, unrolled on the ground once you sit: constellations round the throne
    const CR = 7.4, CONS = [];
    {
      const rr = K.rng(7171);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU + rr() * 0.3, r = 5.0 + rr() * 1.4, n = 4 + ((rr() * 3) | 0), pts = [];
        let x = Math.cos(a) * r, y = Math.sin(a) * r;
        for (let j = 0; j < n; j++) { pts.push([x, y, 0.05 + rr() * 0.07]); const b = rr() * TAU; x += Math.cos(b) * (0.45 + rr() * 0.45); y += Math.sin(b) * (0.45 + rr() * 0.45); }
        const ed = []; for (let j = 1; j < n; j++) ed.push([rr() < 0.25 && j > 1 ? j - 2 : j - 1, j]);
        CONS.push({ pts, ed, ph: rr() * TAU });
      }
    }
    const FIELD = [];
    { const rr = K.rng(7272); for (let i = 0; i < 120; i++) { const a = rr() * TAU, r = 4.9 + Math.sqrt(rr()) * (CR - 5.4); FIELD.push([Math.cos(a) * r, Math.sin(a) * r, 0.02 + rr() * 0.04, rr() * TAU]); } }
    function fallDraw(ctx, p, bx, by, a, k) {
      const e = k * k, x = lerp(p.sx, p.tx, e), y = BY(lerp(p.sy, p.ty, e), lerp(p.sz0, p.tz, e));
      const pe = Math.max(0, e - 0.08), x0 = lerp(p.sx, p.tx, pe), y0 = BY(lerp(p.sy, p.ty, pe), lerp(p.sz0, p.tz, pe));
      ctx.lineCap = 'round';
      ctx.strokeStyle = A.rgb('#9ab4ff', 0.35); ctx.lineWidth = 0.22; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
      ctx.strokeStyle = A.rgb('#ffffff', 0.9); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
      ctx.lineCap = 'butt';
      K.glow(ctx, '#e6edff', x, y, 0.7, 0.8);
    }
    function glyph(ctx, k, x, y, s, rot) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
      switch (k % 6) {
        case 0: ctx.arc(0, 0, s, 0, TAU); ctx.moveTo(s * 0.18, 0); ctx.arc(0, 0, s * 0.18, 0, TAU); break;
        case 1: ctx.moveTo(0, -s); ctx.lineTo(s * 0.87, s * 0.5); ctx.lineTo(-s * 0.87, s * 0.5); ctx.closePath(); break;
        case 2: ctx.arc(-s * 0.4, 0, s * 0.6, -1.2, 1.2); ctx.moveTo(s * 0.9, -s * 0.55); ctx.arc(s * 0.4, 0, s * 0.6, -1.2 + Math.PI, 1.2 + Math.PI); break;
        case 3: ctx.arc(0, 0, s * 0.8, 0, TAU); ctx.moveTo(-s, 0); ctx.lineTo(s, 0); ctx.moveTo(0, -s); ctx.lineTo(0, s); break;
        case 4: ctx.moveTo(-s, s * 0.6); ctx.lineTo(0, -s * 0.6); ctx.lineTo(s, s * 0.6); ctx.moveTo(-s * 0.5, s * 0.6); ctx.lineTo(s * 0.5, s * 0.6); break;
        default: ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s * 1.3, s, 0); ctx.quadraticCurveTo(0, s * 1.3, -s, 0); ctx.moveTo(0, -s * 0.3); ctx.lineTo(0, s * 0.3);
      }
      ctx.stroke(); ctx.restore();
    }
    function orrery(ctx, I, h, front, near) {
      const st = I.st;
      if (!st.OR || st.oe < 0.05) return;
      const db = h.y * C + (h.z + 3) * S, dc = st.oc[1] * C + st.oc[2] * S, side = (p) => (p[1] * C + p[2] * S > db) === front && (p[1] * C + p[2] * S > dc) === near;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const R of st.OR) {
        let run = [];
        const flush = () => {
          if (run.length > 1) {
            ctx.beginPath(); run.forEach((p, i) => (i ? ctx.lineTo(p[0], BY(p[1], p[2])) : ctx.moveTo(p[0], BY(p[1], p[2]))));
            ctx.strokeStyle = A.rgb('#4a3410', 0.85 * st.oe); ctx.lineWidth = 0.12; ctx.stroke();
            ctx.strokeStyle = A.rgb('#ffd86a', 0.95 * st.oe); ctx.lineWidth = 0.06; ctx.stroke();
            ctx.strokeStyle = A.rgb('#fff6d8', 0.8 * st.oe); ctx.lineWidth = 0.02; ctx.stroke();
          }
          run = [];
        };
        let prev = null;
        for (const p of R.pts) { if (side(p)) { if (!run.length && prev) run.push(prev); run.push(p); } else if (run.length) { run.push(p); flush(); } prev = p; }
        flush();
        for (const q of R.pl) {
          if (!side(q.p)) continue;
          const x = q.p[0], y = BY(q.p[1], q.p[2]), g = ctx.createRadialGradient(x - q.r * 0.35, y - q.r * 0.35, q.r * 0.1, x, y, q.r);
          g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, q.c); g.addColorStop(1, A.toHex(A.mul(A.hex(q.c), 0.35)));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, q.r, 0, TAU); ctx.fill();
        }
      }
    }
    // the court's constellations light one at a time once you are seated
    function court(ctx, I, h, front) {
      const st = I.st, t = I.t, db = h.y * C + (h.z + 3) * S;
      if (!st.AC || st.chart <= 0.01) return;
      ctx.lineCap = 'round';
      st.AC.forEach((pts, i) => {
        const on = cl((st.chart - 0.1 - i * 0.12) / 0.2);
        if (on <= 0) return;
        const c = AIRC[i];
        ctx.lineWidth = 0.045;
        for (const [a, b] of c.ed) {
          const pa = pts[a], pb = pts[b];
          if (((pa[1] + pb[1]) / 2 * C + (pa[2] + pb[2]) / 2 * S > db) !== front) continue;
          ctx.strokeStyle = A.rgb('#d8e2ff', 0.75 * on);
          ctx.beginPath(); ctx.moveTo(pa[0], BY(pa[1], pa[2])); ctx.lineTo(pb[0], BY(pb[1], pb[2])); ctx.stroke();
        }
        for (const p of pts) {
          if ((p[1] * C + p[2] * S > db) !== front) continue;
          const tw = 0.75 + 0.25 * Math.sin(t * 3 + p[3] * 20);
          ctx.fillStyle = A.rgb(p[3] < 0.2 ? '#ffe9a0' : '#ffffff', on);
          K.flare(ctx, p[0], BY(p[1], p[2]), (0.32 + p[3] * 0.22) * tw, 0.16, 0); ctx.fill();
        }
      });
    }
    function throne(ctx, I, h, front) {
      const st = I.st, P = st.P, t = I.t;
      if (!P) return;
      const fr = (ly) => (ly > 0.55) === front;
      orrery(ctx, I, h, front, false);
      court(ctx, I, h, front);
      // the back and the seat are slabs of night with a real thickness, stars hanging inside them
      // at different depths; whichever face is nearer you is laid on last
      for (const F of [BACK, SEAT]) {
        let e = 1, ly = 0;
        for (const i of F) { e = Math.min(e, P[i].e); ly += P[i].ly; }
        ly /= F.length;
        if (e < 0.6 || !fr(ly)) continue;
        const a = (e - 0.6) / 0.4, seat = F === SEAT, Q = seat ? st.SQ : st.BQ;
        const A0 = F.map((i) => [P[i].x, P[i].y]), B0 = Q.map((q) => [q[0], BY(q[1], q[2])]);
        const poly = (L) => { ctx.beginPath(); L.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };
        // seat: you look down on its top; back: the face toward the camera
        const nearA = seat ? true : st.fy > 0;
        const far = nearA ? B0 : A0, near = nearA ? A0 : B0;
        poly(far); ctx.fillStyle = A.rgb('#0a1240', (nearA ? 0.72 : 0.5) * a); ctx.fill();
        for (let k = 0; k < A0.length; k++) {
          const j = (k + 1) % A0.length;
          ctx.beginPath(); ctx.moveTo(A0[k][0], A0[k][1]); ctx.lineTo(A0[j][0], A0[j][1]); ctx.lineTo(B0[j][0], B0[j][1]); ctx.lineTo(B0[k][0], B0[k][1]); ctx.closePath();
          ctx.fillStyle = A.rgb('#222c80', 0.6 * a); ctx.fill();
        }
        if (!seat) {
          // a nebula glowing inside the slab
          ctx.save(); poly(near); ctx.clip(); K.add(ctx);
          for (const q of st.NB) K.glow(ctx, q[3], q[0], BY(q[1], q[2]), q[4], 0.32 * a);
          K.norm(ctx); ctx.restore();
        }
        if (!seat) for (const q of st.IN) {
          const s = q[3];
          ctx.fillStyle = A.rgb(q[4] ? '#ffd86a' : '#ffffff', a * (0.45 + 0.45 * Math.sin(t * 2 + q[5])));
          ctx.fillRect(q[0] - s, BY(q[1], q[2]) - s, s * 2, s * 2);
        }
        poly(near);
        const top = P[18].y, bot = P[4].y, g = ctx.createLinearGradient(0, top, 0, bot);
        g.addColorStop(0, A.rgb('#6a7cf0', 0.4 * a)); g.addColorStop(1, A.rgb('#1c2670', 0.55 * a));
        ctx.fillStyle = seat ? A.rgb('#1c2670', 0.62 * a) : g; ctx.fill();
        ctx.strokeStyle = A.rgb('#c8d6ff', 0.35 * a); ctx.lineWidth = 0.03; ctx.stroke();
      }
      // the lines of the figure
      ctx.lineCap = 'round';
      for (const [a, b] of E) {
        const pa = P[a], pb = P[b], e = Math.min(pa.e, pb.e);
        if (e < 0.05 || !fr((pa.ly + pb.ly) / 2)) continue;
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y);
        if (BE.has(Math.min(a, b) + '-' + Math.max(a, b))) {
          ctx.strokeStyle = A.rgb('#5a4010', 0.8 * e); ctx.lineWidth = 0.16; ctx.stroke();
          ctx.strokeStyle = A.rgb('#ffd86a', 0.95 * e); ctx.lineWidth = 0.08; ctx.stroke();
          ctx.strokeStyle = A.rgb('#fff6d8', 0.9 * e); ctx.lineWidth = 0.025; ctx.stroke();
        } else {
          ctx.strokeStyle = A.rgb('#1a2470', 0.55 * e); ctx.lineWidth = 0.15; ctx.stroke();
          ctx.strokeStyle = A.rgb('#e6edff', 0.95 * e); ctx.lineWidth = 0.05; ctx.stroke();
        }
      }
      // loose constellations, while the stars are following you
      if (!front) {
        ctx.lineWidth = 0.03;
        for (let i = 0; i < N.length - 1; i++) {
          if (i % 3 === 2) continue;
          const pa = P[i], pb = P[i + 1], e = 1 - Math.max(pa.e, pb.e);
          if (e < 0.05) continue;
          ctx.strokeStyle = A.rgb('#c8d6ff', 0.4 * e);
          ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
        }
      }
      for (let i = 0; i < N.length; i++) {
        const p = P[i];
        if (!fr(p.ly)) continue;
        const big = BIG[i] || (i >= 12 ? 1.2 : 1), tw = 0.8 + 0.2 * Math.sin(t * 3 + i * 1.7);
        ctx.fillStyle = BIG[i] ? '#ffe9a0' : '#ffffff';
        K.flare(ctx, p.x, p.y, 0.3 * big * tw, 0.16, BIG[i] ? t * 0.3 : 0); ctx.fill();
        ctx.beginPath(); ctx.arc(p.x, p.y, 0.07 * big, 0, TAU); ctx.fill();
      }
      orrery(ctx, I, h, front, true);
    }
    // ---- particle layers: deep-space nebula glowing behind the throne once you sit, stars
    // twinkling in the air all round, a crown of stars turning over your head, shooting stars
    // streaking down out of the sky, a stream of stars left behind you as you walk, and a ring
    // over the chart when the throne is complete
    const seated = (I) => K.ease(I.st.sit || 0);
    const atVfx = () => [
      { kind: 'glow', side: -1, at: (I, h) => [h.x, h.y - 1, h.z + 5.5], r: 7.5, sy: 1.2, color: '#6a7aff', alpha: 0.12 },
      { lo: 1, side: -1, local: 1, at: (I, h) => [h.x, h.y - 1.4, h.z + 3], shape: { k: 'cyl', r: 3, h: 7 }, rate: 6, prewarm: 4, life: [3, 4.5], speed: [0.05, 0.2], dir: 'up', tex: 'nebula', size: [1.5, 2.6, 3], alpha: [0, 0.35, 0], pick: ['#8a5aff', '#5a8aff', '#ff7ad8'], when: (I) => 0.25 + 0.75 * seated(I) },
      { local: 1, at: (I, h) => [h.x, h.y - 0.5, h.z], shape: { k: 'cyl', r: 5.5, r0: 1.5, h: 10 }, rate: 16, life: [0.8, 1.6], tex: 'star', size: [0, 0.22, 0], sj: [0.5, 1.4], alpha: [0, 1, 0], pick: ['#ffffff', '#c8d8ff', '#ffe8a0'] },
      { local: 1, at: (I, h) => { const p = K.head(h, 0.3); return [p[0], p[1], p[2] + 0.9]; }, shape: { k: 'ring', r: 0.75, r0: 0.7 }, orbit: 1.2, rate: 22, life: [0.5, 0.9], tex: 'star', size: [0, 0.2, 0], alpha: [0, 1, 0], pick: ['#ffe8a0', '#ffffff'] },
      { at: (I, h) => [h.x - 3, h.y - 3, h.z + 15], shape: { k: 'cyl', r: 6, h: 1 }, rate: 1.6, life: [0.5, 0.8], speed: [14, 18], dir: [0.45, 0.35, -1], tex: 'streak', stretch: 0.09, maxLen: 3.5, size: [0.08, 0.06, 0], alpha: [0, 1, 0], color: ['#ffffff', '#9ab4ff'] },
      { at: (I, h) => [h.x, h.y, h.z + 0.5], shape: { k: 'cyl', r: 0.8, h: 4 }, rate: 30, life: [1, 1.8], speed: [0.1, 0.4], tex: 'star', size: [0.18, 0.12, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#c8d8ff', '#ffd86a'], when: (I, h) => Math.min(1, (h.moving || 0) * 3) },
      { kind: 'ring', ground: 1, fire: (I) => { const d = (I.st.sit || 0) >= 0.99, f = d && !I.st._sd; I.st._sd = d; return f; }, life: 2, r: [1, CR + 1], alpha: [0.6, 0.25, 0], width: [0.12, 0.05, 0.02], color: ['#ffffff', '#ffd86a', '#3a4aaa'] },
    ];
    SIG.astralthrone = {
      vfx: atVfx,
      reach: { rx: 15, up: 22, dn: 10 },
      plateZ: 16,
      view: { k: 0.54, y: -4.8 },
      init(I, st) { st.sit = 0; st.still = 0; st.ty = Math.PI / 2; st.dust = 0; st.chart = 0; st.fall = 0; st.lands = []; },
      tint() { return { c: [180, 196, 255], k: 0.35, e: 0.25 }; },
      light() { return { r: 10, c: '#9ab4ff', f: 0.85 }; },
      pose(I) {
        // seated: one leg crossed over the other, an arm along the rest, chin on the other hand,
        // looking slowly round the court
        const s = K.ease(I.st.sit || 0), t = I.t;
        if (s < 0.02) return null;
        const cur = (I.mant && I.mant.cur) || {}, o = {}, mix = (k, v) => { o[k] = (cur[k] || 0) * (1 - s) + v * s; };
        mix('legL', 1.5); mix('legR', 1.25); mix('legLside', 0.1); mix('legRside', -0.28); mix('legRturn', 0.3);
        mix('armL', 0.55); mix('armLside', 0.12); mix('armR', 1.35 + Math.sin(t * 0.9) * 0.04); mix('armRside', 0.42);
        mix('dz', 0.42 + Math.sin(t * 1.3) * 0.04); mix('lean', -0.06); mix('roll', 0.05); mix('look', 0.08 + Math.sin(t * 0.5) * 0.05); mix('bob', 0);
        o.headYaw = Math.sin(t * 0.37) * 0.45 * s;
        return o;
      },
      update(I, dt, h) {
        const st = I.st, t = I.t;
        st.still = h.moving > 0.12 ? 0 : st.still + dt;
        const target = st.still > 0.45 ? 1 : 0;
        st.sit = target ? Math.min(1, st.sit + dt * 0.75) : Math.max(0, st.sit - dt * 3.5);
        st.ty = h.yaw === undefined ? Math.PI / 2 : h.yaw;
        const yw = st.ty, rx = Math.sin(yw), ry = -Math.cos(yw), fx = Math.cos(yw), fy = Math.sin(yw);
        st.fy = fy;
        // where you have been: the stars follow your path, a stream of them behind you
        st.path = st.path || [];
        st.path.push([t, h.x, h.y]);
        while (st.path.length > 2 && st.path[1][0] < t - 1.8) st.path.shift();
        const at = (d) => { const w = t - d; let q = st.path[0]; for (const p of st.path) { if (p[0] <= w) q = p; else break; } return q; };
        const toW = (x, y, z) => [h.x + x * 1.1 * rx + y * fx, h.y + x * 1.1 * ry + y * fy, h.z + z * (z > 2 ? 1.32 : 1)];
        st.P = N.map((n, i) => {
          const T = toW(n[0], n[1], n[2]), tx = T[0] - h.x, ty = T[1] - h.y, tz = T[2] - h.z;
          const q = at(0.08 + i * 0.04), oa = i * 2.39996 + t * (0.5 + (i % 3) * 0.15), orr = 1.7 + A.hash(i * 3.3) * 1.7;
          const x = q[1] - h.x + Math.cos(oa) * orr, y = q[2] - h.y + Math.sin(oa) * orr * 0.8, z = 1 + A.hash(i * 5.7) * 6 + Math.sin(t + i) * 0.3;
          const e = K.ease(cl(st.sit * 1.7 - (i / N.length) * 0.7));
          const X = lerp(x, tx, e), Y = lerp(y, ty, e), Z = lerp(z, tz, e);
          return { x: h.x + X, y: BY(h.y + Y, h.z + Z), ly: Y, e, w: [h.x + X, h.y + Y, h.z + Z] };
        });
        // the slabs' far faces (back: further back; seat: underneath), and the stars inside the back
        st.BQ = BACK.map((i) => { const p = st.P[i].w; return [p[0] - fx * 0.45, p[1] - fy * 0.45, p[2]]; });
        st.SQ = SEAT.map((i) => { const p = st.P[i].w; return [p[0], p[1], p[2] - 0.32]; });
        st.IN = INSIDE.map((q) => { const W = toW(q[0], q[1], q[2]); return [W[0], W[1], W[2], q[3], q[4], q[5]]; });
        st.NB = NEB.map((q) => toW(q[0], q[1], q[2]).concat([q[3], q[4]]));
        st.AC = AIRC.map((c) => c.pts.map((q) => toW(q[0], q[1], q[2]).concat([q[3]])));
        const oc = toW(ORB.c[0], ORB.c[1], ORB.c[2]), ea = st.P[18].e;
        st.OR = ORB.R.map((R, k) => {
          const ph = t * ORB.sp[k] + k * 1.3, tl = ORB.tilt[k], a = [Math.cos(ph), Math.sin(ph), 0], b = [-Math.sin(ph) * Math.cos(tl), Math.cos(ph) * Math.cos(tl), Math.sin(tl)];
          const at3 = (u) => [oc[0] + (a[0] * Math.cos(u) + b[0] * Math.sin(u)) * R * ea, oc[1] + (a[1] * Math.cos(u) + b[1] * Math.sin(u)) * R * ea, oc[2] + (a[2] * Math.cos(u) + b[2] * Math.sin(u)) * R * ea];
          const pts = []; for (let i = 0; i <= 48; i++) pts.push(at3((i / 48) * TAU));
          const pl = ORB.pl.filter((_, j) => j % 2 === k || (k === 0 && j === 2)).map((p) => ({ p: at3(t * (0.7 - k * 0.25) + p[0]), c: p[1], r: p[2] * ea }));
          return { pts, pl };
        });
        st.oc = oc; st.oe = ea;
        // the chart unrolls once you are seated, and the sky sends stars down to it
        st.chart = st.sit > 0.9 ? Math.min(1, st.chart + dt * 0.4) : Math.max(0, st.chart - dt * 1.6);
        for (const l of st.lands) l.age += dt;
        st.lands = st.lands.filter((l) => l.age < 1.2);
        if (st.chart > 0.2) {
          st.fall += dt * 2.2;
          while (st.fall > 1) {
            st.fall -= 1;
            const c = CONS[(Math.random() * CONS.length) | 0], pt = c.pts[(Math.random() * c.pts.length) | 0], dx = Math.random() < 0.5 ? -1 : 1;
            const ra = -t * 0.025, gk = (A.FX.GS && A.FX.GS.astralthrone) || 1, ox = (pt[0] * Math.cos(ra) - pt[1] * Math.sin(ra)) * gk, oy = (pt[0] * Math.sin(ra) + pt[1] * Math.cos(ra)) * gk, tx = h.x + ox, ty = h.y + oy;
            I.add({ x: tx, y: ty, z: h.z, sx: tx - dx * A.rnd(3, 6), sy: ty - A.rnd(1, 3), sz0: h.z + A.rnd(12, 17), tx, ty, tz: h.z, life: 0.75, post: 1, add: 1, fin: 0.01, draw: fallDraw, onEnd: 1 });
            st.lands.push({ x: pt[0], y: pt[1], age: -0.75 });
          }
        }
        // stardust trailing from stars in flight
        st.dust += dt * 16 * I.q * (st.sit > 0.02 && st.sit < 0.98 ? 1 : 0.25);
        while (st.dust > 1) {
          st.dust -= 1;
          const i = (Math.random() * N.length) | 0, p = st.P[i];
          I.add({ x: p.x, y: h.y + p.ly, z: (h.y + p.ly) * S / C - p.y / C, life: A.rnd(0.6, 1.2), sz: A.rnd(0.05, 0.09), add: 1, post: 1, draw: dustDraw });
        }
      },
      ground(ctx, I, h) {
        const t = I.t, st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 4.7);
        g.addColorStop(0, 'rgba(24,32,90,0.3)'); g.addColorStop(0.8, 'rgba(24,32,90,0.2)'); g.addColorStop(1, 'rgba(24,32,90,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4.7, 0, TAU); ctx.fill();
        ctx.rotate(t * 0.04);
        ctx.strokeStyle = 'rgba(255,216,106,0.85)'; ctx.lineWidth = 0.05;
        ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, TAU); ctx.stroke();
        ctx.lineWidth = 0.025;
        ctx.beginPath(); ctx.arc(0, 0, 3.95, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 2.7, 0, TAU); ctx.stroke();
        for (let k = 0; k < 72; k++) { const a = (k / 72) * TAU, l = k % 6 ? 0.1 : 0.24; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 4.2, Math.sin(a) * 4.2); ctx.lineTo(Math.cos(a) * (4.2 - l), Math.sin(a) * (4.2 - l)); ctx.stroke(); }
        ctx.lineWidth = 0.035;
        for (let k = 0; k < 12; k++) { const a = ((k + 0.5) / 12) * TAU; glyph(ctx, k, Math.cos(a) * 3.32, Math.sin(a) * 3.32, 0.24, a + Math.PI / 2); }
        for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 2.7, Math.sin(a) * 2.7); ctx.lineTo(Math.cos(a) * 3.95, Math.sin(a) * 3.95); ctx.stroke(); }
        ctx.rotate(-t * 0.1);
        ctx.strokeStyle = 'rgba(200,214,255,0.7)'; ctx.lineWidth = 0.03; ctx.fillStyle = '#ffffff';
        for (const c of GROUND) {
          ctx.beginPath(); c.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
          for (const p of c) { ctx.beginPath(); ctx.arc(p[0], p[1], 0.07, 0, TAU); ctx.fill(); }
        }
        ctx.restore();
        // the court's chart: the night sky laid out round the throne
        const ch = K.ease(st.chart);
        if (ch > 0.01) {
          const R = 4.7 + (CR - 4.7) * ch;
          ctx.save(); K.ground(ctx, h.x, h.y, h.z);
          const ng = ctx.createRadialGradient(0, 0, 3.5, 0, 0, R);
          ng.addColorStop(0, 'rgba(10,16,52,0.55)'); ng.addColorStop(0.85, 'rgba(12,18,60,0.5)'); ng.addColorStop(1, 'rgba(12,18,60,0)');
          ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
          ctx.rotate(-t * 0.025);
          ctx.strokeStyle = A.rgb('#ffd86a', 0.75 * ch); ctx.lineWidth = 0.06;
          ctx.beginPath(); ctx.arc(0, 0, R - 0.5, 0, TAU); ctx.stroke();
          ctx.lineWidth = 0.025; ctx.beginPath(); ctx.arc(0, 0, R - 0.8, 0, TAU); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, 4.75, 0, TAU); ctx.stroke();
          for (let k = 0; k < 120; k++) { const a = (k / 120) * TAU, l = k % 10 ? 0.12 : 0.3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (R - 0.5), Math.sin(a) * (R - 0.5)); ctx.lineTo(Math.cos(a) * (R - 0.5 + l), Math.sin(a) * (R - 0.5 + l)); ctx.stroke(); }
          // right ascension lines, faint
          ctx.strokeStyle = A.rgb('#c8d6ff', 0.14 * ch);
          for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 4.75, Math.sin(a) * 4.75); ctx.lineTo(Math.cos(a) * (R - 0.8), Math.sin(a) * (R - 0.8)); ctx.stroke(); }
          for (const f of FIELD) { if (Math.hypot(f[0], f[1]) > R - 0.9) continue; ctx.fillStyle = A.rgb('#ffffff', (0.35 + 0.35 * Math.sin(t * 2 + f[3])) * ch); ctx.fillRect(f[0] - f[2], f[1] - f[2], f[2] * 2, f[2] * 2); }
          // constellations light one at a time
          ctx.lineCap = 'round';
          CONS.forEach((c, i) => {
            const on = cl((st.chart - 0.15 - i * 0.07) / 0.15);
            if (on <= 0) return;
            ctx.strokeStyle = A.rgb('#c8d6ff', 0.55 * on); ctx.lineWidth = 0.035;
            for (const [a, b] of c.ed) { ctx.beginPath(); ctx.moveTo(c.pts[a][0], c.pts[a][1]); ctx.lineTo(c.pts[b][0], c.pts[b][1]); ctx.stroke(); }
            for (const p of c.pts) { const tw = 0.75 + 0.25 * Math.sin(t * 3 + p[2] * 90 + c.ph); ctx.fillStyle = A.rgb('#ffffff', on); ctx.beginPath(); ctx.arc(p[0], p[1], (p[2] + 0.03) * tw, 0, TAU); ctx.fill(); }
          });
          ctx.lineCap = 'butt';
          ctx.restore();
          // where the stars came down
          ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.rotate(-t * 0.025); K.add(ctx);
          for (const l of st.lands) {
            if (l.age < 0) continue;
            const k = l.age / 1.2;
            K.glow(ctx, '#c8d6ff', l.x, l.y, 0.8 + k, (1 - k) * 0.8);
            ctx.strokeStyle = A.rgb('#e6edff', (1 - k) * 0.7); ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(l.x, l.y, 0.2 + k * 1.4, 0, TAU); ctx.stroke();
          }
          K.norm(ctx); ctx.restore();
        }
        // the seat's light pooling under it
        if (st.sit > 0.1) { ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx); K.glow(ctx, '#9ab4ff', 0, 0, 3, 0.35 * st.sit); K.norm(ctx); ctx.restore(); }
      },
      back(ctx, I, h) { throne(ctx, I, h, false); },
      front(ctx, I, h) { throne(ctx, I, h, true); },
      post(ctx, I) {
        const P = I.st.P;
        if (!P) return;
        K.add(ctx);
        for (let i = 0; i < P.length; i++) {
          const p = P[i], big = BIG[i];
          K.glow(ctx, big ? '#ffc84a' : '#9ab4ff', p.x, p.y, big ? 0.6 * big : 0.55, big ? 0.38 : 0.32);
        }
        K.norm(ctx);
      },
    };
    function dustDraw(ctx, p, bx, by, a) { K.glow(ctx, '#c8d6ff', bx, by, p.sz * 4, a * 0.8); }
  }

  // =====================================================================
  // PARADISE LOST — fell from heaven, kept the wings. You kneel where you landed, head bowed,
  // under a halo that broke and no longer closes; the wings burn from the tips inward, every
  // feather turned a little on its own so they stay wings from every side. Heaven's light keeps
  // reaching down for you until you rise and beat it back in a ring of fire.
  // =====================================================================
  {
    const WS = 0.92, WV = 1.45, PER = 9, PUSH = 5, BEAT = 6.2, RH = 1.15, G0 = 0.3, G1 = 1.15;
    const FEA = [];
    {
      const bone = [[0, 0], [1.2, 1.9], [2.3, 3.3], [3.8, 3.7]];
      const on = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
      const along = (k) => (k < 0.4 ? on(bone[0], bone[1], k / 0.4) : k < 0.75 ? on(bone[1], bone[2], (k - 0.4) / 0.35) : on(bone[2], bone[3], (k - 0.75) / 0.25));
      for (let i = 0; i < 6; i++) { const k = i / 5; FEA.push({ b: on(bone[0], bone[1], 0.25 + k * 0.75), a: lerp(-1.92, -1.75, k), L: lerp(1.9, 2.6, k), W: 0.34, ch: 0.25, i }); }
      for (let i = 0; i < 10; i++) { const k = i / 9; FEA.push({ b: on(bone[1], bone[2], k), a: lerp(-1.75, -1.5, k), L: lerp(2.9, 3.2, k), W: 0.36, ch: lerp(0.3, 0.55, k), i: i + 6 }); }
      for (let i = 9; i >= 0; i--) { const k = i / 9; FEA.push({ b: on(bone[2], bone[3], k), a: lerp(-1.45, -0.5, k), L: lerp(3.2, 4.2, k), W: 0.34, ch: lerp(0.6, 1, k), i: i + 16, prim: 1 }); }
      for (let i = 0; i < 16; i++) { const k = i / 15; FEA.push({ b: along(k), a: lerp(-1.8, -0.8, k), L: lerp(1.1, 1.6, k), W: 0.3, ch: 0.1 + k * 0.3, i: i + 26, cov: 1 }); }
      for (let i = 0; i < 14; i++) { const k = i / 13, b = along(k); FEA.push({ b: [b[0], b[1] + 0.05], a: lerp(-1.7, -0.6, k), L: 0.7, W: 0.28, ch: 0.04, i: i + 42, cov: 2 }); }
      for (const f of FEA) {
        f.tip = [f.b[0] + Math.cos(f.a) * f.L * 0.95, f.b[1] + Math.sin(f.a) * f.L * 0.95];
        // each feather turns a little out of the wing, the long ones at the tip the most
        f.tw = 0.2 + 0.5 * cl(f.tip[0] / 7) + (f.i & 1 ? 0.12 : -0.12) * (f.cov ? 0.4 : 1);
        f.g = (f.cov ? 0.35 : 0) + (f.cov === 2 ? 0.25 : 0); // how far the layer sits off the wing
      }
    }
    const BURN = FEA.filter((f) => f.ch > 0.5), EDGE = BURN.slice().sort((a, b) => a.tip[0] - b.tip[0]), TIP = EDGE[EDGE.length - 1];
    const CRACKS = [];
    {
      const rr = K.rng(4242);
      const crack = (a, r, L, w) => {
        const pts = [[Math.cos(a) * r, Math.sin(a) * r, r]];
        while (r < L) {
          r += 0.3 + rr() * 0.25; a += (rr() - 0.5) * 0.3 / (1 + r * 0.1); pts.push([Math.cos(a) * r, Math.sin(a) * r, r]);
          if (w > 0.07 && rr() < 0.1) crack(a + (rr() < 0.5 ? -1 : 1) * (0.25 + rr() * 0.3), r, r + 1 + rr() * 1.4, w * 0.6);
        }
        pts.ph = rr() * TAU; pts.w = w;
        CRACKS.push(pts);
      };
      for (let i = 0; i < 12; i++) crack((i / 12) * TAU + rr() * 0.3, 0.7, 2.6 + rr() * 2.4, 0.13);
    }
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const rotv = (v, k, a) => {
      const c = Math.cos(a), s = Math.sin(a), d = (k[0] * v[0] + k[1] * v[1] + k[2] * v[2]) * (1 - c);
      const x = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
      return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d];
    };
    const scr = (v) => [v[0], v[1] * S - v[2] * C];
    // wings: a slow breath, folding in as the light presses, then one great beat
    const flapAt = (t, ct) => Math.sin(t * 1.2) * 0.05 - 0.16 * K.ease((ct - PUSH) / (BEAT - PUSH)) * (ct < BEAT ? 1 : 0) + (ct >= BEAT ? Math.sin(Math.min(1, (ct - BEAT) / 0.8) * Math.PI) * 0.55 : 0);
    // one wing this frame: rooted on your back (it follows you down when you kneel), u out, v up,
    // n back; the wing cups backward toward its tip
    function basis(I, h, sd) {
      const B = K.chest(h, -0.42, 0.55), d = K.dirs(h);
      const W = K.wingPlane({ x: B[0], y: B[1], yaw: h.yaw }, sd, B[2], { sweep: 0.24 + 0.42 * (I.st.mv || 0), v: 1, back: 0, spread: 0.32 });
      const ul = Math.hypot(W.ox, W.oy) || 1, U = [W.ox / ul, W.oy / ul, 0];
      let n = [U[1], -U[0], 0];
      if (n[0] * -d.fx + n[1] * -d.fy < 0) n = [-n[0], -n[1], 0];
      return { O: [W.x0, W.y0, B[2]], U, n, fl: I.st.fl || 0, front: W.y0 + U[1] * 2.5 > h.y };
    }
    const wp = (Wb, u, v, off = 0) => {
      const c = Math.cos(Wb.fl), s = Math.sin(Wb.fl), uu = (u * c - v * s) * WS, vv = (u * s + v * c) * WS;
      const cb = 0.04 * uu * uu + off;
      return [Wb.O[0] + Wb.U[0] * uu + Wb.n[0] * cb, Wb.O[1] + Wb.U[1] * uu + Wb.n[1] * cb, Wb.O[2] + WV * vv];
    };
    // a feather, drawn in its own frame: x along it (0..L), y across it
    function featherPath(ctx, L, W) {
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(L * 0.3, -W * 0.55, L * 0.85, -W * 0.5, L, 0);
      ctx.bezierCurveTo(L * 0.85, W * 0.75, L * 0.3, W * 0.8, 0, 0);
    }
    function featherFill(ctx, L, ch, lit) {
      const a1 = 1 - 0.5 * ch, a2 = Math.min(0.995, a1 + 0.2);
      const g = ctx.createLinearGradient(0, 0, L, 0);
      g.addColorStop(0, lit ? '#fffaf0' : '#ece2cc'); g.addColorStop(a1 * 0.72, lit ? '#f8e8c0' : '#e0cca0'); g.addColorStop(Math.max(0, a1 - 0.08), '#ffd36a'); g.addColorStop(a1, '#ff5a14'); g.addColorStop(a2, '#2a1008'); g.addColorStop(1, '#0e0604');
      return g;
    }
    function feather3(ctx, Wb, f, t, lit) {
      const a = f.a + Math.sin(t * 1.7 + f.i) * 0.015, off = f.g * (Wb.dors ? 1 : -1) * 0.25;
      const r = wp(Wb, f.b[0], f.b[1], off), tp = wp(Wb, f.b[0] + Math.cos(a) * f.L, f.b[1] + Math.sin(a) * f.L, off), q = wp(Wb, f.b[0] - Math.sin(a) * 0.3, f.b[1] + Math.cos(a) * 0.3, off);
      const w0 = nrm([q[0] - r[0], q[1] - r[1], q[2] - r[2]]), ct = Math.cos(f.tw), st = Math.sin(f.tw);
      const w = [w0[0] * ct + Wb.n[0] * st, w0[1] * ct + Wb.n[1] * st, w0[2] * ct + Wb.n[2] * st];
      const ax = scr([(tp[0] - r[0]) / f.L, (tp[1] - r[1]) / f.L, (tp[2] - r[2]) / f.L]), bw = scr(w);
      ctx.save(); ctx.transform(ax[0], ax[1], bw[0], bw[1], r[0], BY(r[1], r[2]));
      featherPath(ctx, f.L, f.W);
      ctx.fillStyle = featherFill(ctx, f.L, f.ch, lit); ctx.fill();
      ctx.strokeStyle = 'rgba(60,36,22,0.85)'; ctx.lineWidth = 0.035; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,250,235,0.7)'; ctx.lineWidth = 0.025;
      ctx.beginPath(); ctx.moveTo(0.05, 0); ctx.lineTo(f.L * 0.9, 0); ctx.stroke();
      ctx.restore();
    }
    function wing(ctx, I, h, sd, front) {
      const t = I.t, Wb = I.st.W && I.st.W[sd > 0 ? 1 : 0];
      if (!Wb || Wb.front !== front) return;
      // which face of the wing you see: from behind, the coverts lie over the long feathers
      Wb.dors = Wb.n[1] * C > 0;
      const lit = Wb.dors;
      if (Wb.dors) for (let i = 0; i < FEA.length; i++) feather3(ctx, Wb, FEA[i], t, lit);
      else for (let i = FEA.length - 1; i >= 0; i--) feather3(ctx, Wb, FEA[i], t, lit);
      // embers smouldering in the charred tips
      K.add(ctx);
      for (const f of BURN) { const p = wp(Wb, f.tip[0], f.tip[1]); K.glow(ctx, '#ff6a1a', p[0], BY(p[1], p[2]), 0.5, 0.42 + 0.33 * Math.sin(t * 5 + f.i * 1.3)); }
      K.norm(ctx);
    }
    function flameShape(ctx, x, y, w, hg, sw) {
      ctx.beginPath(); ctx.moveTo(x - w, y);
      ctx.quadraticCurveTo(x - w * 1.1, y - hg * 0.55, x + sw, y - hg);
      ctx.quadraticCurveTo(x + w * 1.1, y - hg * 0.55, x + w, y);
      ctx.quadraticCurveTo(x, y + w * 0.8, x - w, y);
      ctx.closePath();
    }
    // ---- the halo: a real ring of gold over your head, tipped back, with a piece broken out
    // of it that hangs below the gap and turns ----
    function haloPts(I, h) {
      // above your head in the world, not tipped with it: when you bow, it stays where it was
      const st = I.st, t = I.t, d = K.dirs(h), hd = K.head(h, 0.3), Hc = [hd[0], hd[1], hd[2] + 1.3 + Math.sin(t * 1.1) * 0.06];
      const tl = 0.24, a = [d.rx, d.ry, 0], b = [d.fx * Math.cos(tl), d.fy * Math.cos(tl), -Math.sin(tl)];
      const at = (u) => [Hc[0] + (a[0] * Math.cos(u) + b[0] * Math.sin(u)) * RH, Hc[1] + (a[1] * Math.cos(u) + b[1] * Math.sin(u)) * RH, Hc[2] + (a[2] * Math.cos(u) + b[2] * Math.sin(u)) * RH];
      const ring = [];
      for (let i = 0; i <= 44; i++) ring.push(at(lerp(G1, G0 + TAU, i / 44)));
      // the broken piece
      const um = (G0 + G1) / 2, pv = at(um), rad = nrm([pv[0] - Hc[0], pv[1] - Hc[1], pv[2] - Hc[2]]), sw = 0.85 + 0.25 * Math.sin(t * 0.7);
      const drop = [rad[0] * 0.35, rad[1] * 0.35, -0.95 + Math.sin(t * 0.9) * 0.08], piece = [];
      for (let i = 0; i <= 8; i++) {
        const p = at(lerp(G0 + 0.07, G1 - 0.07, i / 8)), v = rotv([p[0] - pv[0], p[1] - pv[1], p[2] - pv[2]], rad, sw);
        piece.push([pv[0] + v[0] + drop[0], pv[1] + v[1] + drop[1], pv[2] + v[2] + drop[2]]);
      }
      st.H = { c: Hc, ring, piece, dc: Hc[1] * C + Hc[2] * S };
    }
    function tube(ctx, P, hf, w) {
      if (P.length < 2) return;
      const path = () => { ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], BY(p[1], p[2])) : ctx.moveTo(p[0], BY(p[1], p[2])))); };
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      path(); ctx.strokeStyle = '#3a2808'; ctx.lineWidth = 0.27 * w; ctx.stroke();
      ctx.strokeStyle = A.rgb('#f0b840', 0.95); ctx.lineWidth = 0.18 * w; ctx.stroke();
      ctx.strokeStyle = A.rgb('#ffe08a', 0.45 + 0.5 * hf); ctx.lineWidth = 0.08 * w; ctx.stroke();
      ctx.save(); ctx.translate(0, -0.045); path(); ctx.strokeStyle = A.rgb('#fff6d0', 0.35 + 0.5 * hf); ctx.lineWidth = 0.03; ctx.stroke(); ctx.restore();
    }
    function halo(ctx, I, h, front) {
      const H = I.st.H, hf = I.st.hf;
      if (!H) return;
      // the ring, near half or far half; cut where it passes your depth
      let run = [], prev = null;
      for (const p of H.ring) {
        if ((p[1] * C + p[2] * S > H.dc) === front) { if (!run.length && prev) run.push(prev); run.push(p); }
        else if (run.length) { run.push(p); tube(ctx, run, hf, 1); run = []; }
        prev = p;
      }
      tube(ctx, run, hf, 1);
      const pc = H.piece[4];
      if ((pc[1] * C + pc[2] * S > H.dc) === front) tube(ctx, H.piece, hf * 0.7, 0.92);
      // light leaking from the broken ends
      K.add(ctx);
      for (const p of [H.ring[0], H.ring[H.ring.length - 1]]) if ((p[1] * C + p[2] * S > H.dc) === front) K.glow(ctx, '#ffd56a', p[0], BY(p[1], p[2]), 0.45, 0.5 * hf + 0.2);
      K.norm(ctx);
    }
    // ---- falling feathers: solid, turning over as they fall, burning down from the tip ----
    function featherUpd(p, dt, I, h) {
      p.z -= 0.85 * dt; p.x += Math.sin(p.age * 2 + p.sw) * 0.7 * dt;
      p.spin += dt * 3.2; p.yaw += dt * 0.7 * (p.sw > 3 ? 1 : -1); p.pitch = Math.sin(p.age * 2.2 + p.sw) * 0.45;
      if (p.z < h.z) { p.age = p.life; I.st.burns.push({ x: p.x, y: p.y, age: 0, rot: p.yaw, s: p.sz }); }
    }
    function featherDraw(ctx, p, bx, by, a, k) {
      const cp = Math.cos(p.pitch), dv = [Math.cos(p.yaw) * cp, Math.sin(p.yaw) * cp, Math.sin(p.pitch)];
      const e1 = nrm([-dv[1], dv[0], 0]), e2 = [dv[1] * e1[2] - dv[2] * e1[1], dv[2] * e1[0] - dv[0] * e1[2], dv[0] * e1[1] - dv[1] * e1[0]];
      const w = [e1[0] * Math.cos(p.spin) + e2[0] * Math.sin(p.spin), e1[1] * Math.cos(p.spin) + e2[1] * Math.sin(p.spin), e1[2] * Math.cos(p.spin) + e2[2] * Math.sin(p.spin)];
      const ax = scr(dv), bw = scr(w), L = p.sz * (1 - k * 0.6), W = p.sz * 0.3;
      ctx.save(); ctx.transform(ax[0], ax[1], bw[0], bw[1], bx, by); ctx.translate(-L / 2, 0);
      ctx.globalAlpha = a;
      featherPath(ctx, L, W * 1.6);
      ctx.fillStyle = featherFill(ctx, L, Math.min(1, 0.55 + k * 0.9), true); ctx.fill();
      ctx.strokeStyle = 'rgba(58,36,24,0.8)'; ctx.lineWidth = 0.02; ctx.stroke();
      ctx.restore();
      // the burning end
      const tx = bx + ax[0] * L / 2, ty = by + ax[1] * L / 2, n = A.noise1(p.age * 6 + p.sw);
      K.add(ctx);
      ctx.fillStyle = A.rgb('#ff6a1a', a * 0.6); flameShape(ctx, tx, ty, 0.08, 0.18 + 0.16 * n, 0); ctx.fill();
      K.glow(ctx, '#ff7a1a', tx, ty, 0.28, a * 0.85);
      K.norm(ctx);
    }
    function goldDraw(ctx, p, bx, by, a) { K.glow(ctx, '#ffe08a', bx, by, p.sz * 3, a); ctx.fillStyle = A.rgb('#ffffff', a); ctx.fillRect(bx - p.sz * 0.3, by - p.sz * 0.3, p.sz * 0.6, p.sz * 0.6); }
    function blastUpd(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; }
    function dustUpd(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
    function emberFly(p, dt) { p.z += p.vz * dt; p.x += p.vx * dt; p.y += (p.vy || 0) * dt; p.vx *= 1 - dt * 1.5; p.vy = (p.vy || 0) * (1 - dt * 1.5); }
    function emberUpd(p, dt) { p.z += p.vz * dt; p.x += p.vx * dt + Math.sin(p.age * 6 + p.sw) * 0.4 * dt; }
    function emberDraw(ctx, p, bx, by, a, k) { K.glow(ctx, k < 0.4 ? '#ffd36a' : '#ff5a14', bx, by, p.sz * 3, a); }
    function smokeUpd(p, dt) { p.z += 0.9 * dt; p.x += Math.sin(p.age + p.sw) * 0.3 * dt; }
    function smokeDraw(ctx, p, bx, by, a, k) { ctx.fillStyle = A.rgb('#3a2e2a', a * 0.28 * (1 - k)); ctx.beginPath(); ctx.arc(bx, by, p.sz * (0.6 + k * 1.6), 0, TAU); ctx.fill(); }
    // ---- heaven's chains: gold chains staked into the ground hold you down by the wrists and
    // shoulders, pulled tight as the light presses; when you rise they snap ----
    const CH = [{ at: 'hand', sd: -1, ang: 2.0 }, { at: 'hand', sd: 1, ang: -2.0 }, { at: 'sh', sd: -1, ang: 2.65 }, { at: 'sh', sd: 1, ang: -2.65 }];
    const CR3 = 3.4, LL = 0.36;
    function chainLinks(I, h) {
      const st = I.st, d = K.dirs(h), out = [], g = st.cg;
      st.anc = [];
      if (g <= 0.01) { st.L = out; return; }
      const press = st.ct >= PUSH && st.ct < BEAT ? K.ease((st.ct - PUSH) / (BEAT - PUSH)) : 0, sag = 0.9 * (1 - press) + 0.1;
      for (const c of CH) {
        const a = Math.atan2(d.fy, d.fx) + c.ang, an = [h.x + Math.cos(a) * CR3, h.y + Math.sin(a) * CR3, h.z + 0.05];
        const tp = c.at === 'hand' ? K.hand(h, c.sd) : K.shoulder(h, c.sd);
        st.anc.push(an);
        const len = Math.hypot(tp[0] - an[0], tp[1] - an[1], tp[2] - an[2]), n = Math.min(20, Math.max(4, Math.round(len / LL)));
        const pt = (s) => [lerp(an[0], tp[0], s), lerp(an[1], tp[1], s), Math.max(h.z + 0.06, lerp(an[2], tp[2], s) - sag * 4 * s * (1 - s))];
        for (let i = 0; i < n; i++) {
          const s0 = i / n, s1 = (i + 1) / n;
          if (s1 > g) break;
          const p0 = pt(s0), p1 = pt(s1), c3 = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
          const tv = nrm([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]), p1v = nrm([-tv[1], tv[0], 0]);
          const p2v = [tv[1] * p1v[2] - tv[2] * p1v[1], tv[2] * p1v[0] - tv[0] * p1v[2], tv[0] * p1v[1] - tv[1] * p1v[0]];
          out.push({ c: c3, t: tv, w: i % 2 ? p1v : p2v, d: c3[1] * C + c3[2] * S, k: c });
        }
      }
      st.L = out;
    }
    function linkPath(ctx, c, t, w) {
      ctx.beginPath();
      for (let k = 0; k <= 8; k++) {
        const u = (k / 8) * TAU, ca = Math.cos(u) * 0.22, sa = Math.sin(u) * 0.12;
        const x = c[0] + t[0] * ca + w[0] * sa, y = c[1] + t[1] * ca + w[1] * sa, z = c[2] + t[2] * ca + w[2] * sa;
        k ? ctx.lineTo(x, BY(y, z)) : ctx.moveTo(x, BY(y, z));
      }
    }
    function linkInk(ctx) {
      ctx.strokeStyle = '#3a2406'; ctx.lineWidth = 0.09; ctx.stroke();
      ctx.strokeStyle = '#e8b040'; ctx.lineWidth = 0.055; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,244,200,0.85)'; ctx.lineWidth = 0.018; ctx.stroke();
    }
    function chains(ctx, I, h, front) {
      const st = I.st, db = h.y * C + (h.z + 2) * S;
      if (!st.L || !st.L.length) return;
      ctx.lineJoin = 'round';
      for (const l of st.L) { if ((l.d > db) !== front) continue; linkPath(ctx, l.c, l.t, l.w); linkInk(ctx); }
      // the stakes
      if (!front) for (const a of st.anc || []) {
        const x = a[0], y = BY(a[1], h.z), y1 = BY(a[1], h.z + 0.7);
        ctx.strokeStyle = '#3a2406'; ctx.lineWidth = 0.16; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y1); ctx.stroke();
        ctx.strokeStyle = '#f0c050'; ctx.lineWidth = 0.08; ctx.stroke();
      }
    }
    function linkUpd(p, dt, I, h) { p.vz -= 13 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vr * dt; p.sp += p.vs * dt; if (p.z < h.z + 0.05) { p.z = h.z + 0.05; p.vz *= -0.35; p.vx *= 0.6; p.vy *= 0.6; p.vr *= 0.5; } }
    function linkDraw(ctx, p, bx, by, a) {
      ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.scale(1, Math.max(0.2, Math.abs(Math.cos(p.sp))));
      ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(0, 0, 0.2, 0.11, 0, 0, TAU); linkInk(ctx);
      ctx.restore();
    }
    function dropUpd(p, dt) { p.vz -= 9 * dt; p.z += p.vz * dt; p.x += (p.vx || 0) * dt; }
    // ---- particle layers: fire and ash streaming off the charred wingtips, light grey smoke curling
    // off them, burnt feathers letting go and falling, glints along the broken halo, heaven's light
    // falling on you in a shaft with dust turning in it, and a ring of fire when you rise
    const wingTip = (I, h) => { const W = I.st.W; if (!W) return [[0, 0, 4], null]; const Wb = W[Math.random() < 0.5 ? 0 : 1], f = BURN[(Math.random() * BURN.length) | 0], p = wp(Wb, f.tip[0], f.tip[1]); return [[p[0] - h.x, p[1] - h.y, p[2] - h.z], null]; };
    const ON = (I, h) => [h.x, h.y, h.z];
    const rising = (I) => { const ct = I.st.ct || 0; return ct >= BEAT && ct < BEAT + 0.35 ? 1 : 0; };
    const plVfx = () => [
      { kind: 'beam', side: -1, from: (I, h) => [h.x - 0.6, h.y - 1, h.z + 16], to: (I, h) => [h.x, h.y, h.z + 0.2], width: [1.8, 3.2], color: ['#fff6e0', '#ffe8b8'], alpha: [0.04, 0.16], glow: 1.4, core: 0, flow: { n: 4, speed: 0.4, size: 0.6 }, seg: 5 },
      { local: 1, at: ON, shape: { k: 'cyl', r: 1.3, h: 9 }, rate: 6, life: [2, 3], speed: [0.1, 0.3], dir: 'down', tex: 'dust', size: 0.06, alpha: [0, 0.9, 0], color: ['#fff4d8'] },
      { at: ON, shape: { k: 'fn', fn: wingTip }, rate: 44, life: [0.5, 0.9], speed: [0.8, 1.8], dir: 'up', spread: 0.4, tex: 'flame', size: [0.3, 0.55, 0.12], alpha: [0, 1, 0], color: ['#fff0a0', '#ff9a2a', '#c8380a'], rot: [0, TAU] },
      { add: 0, solid: 1, at: ON, shape: { k: 'fn', fn: wingTip }, rate: 16, life: [1.4, 2.4], speed: [0.5, 1.2], dir: 'up', spread: 0.7, tex: 'dust', size: 0.08, alpha: [0, 0.9, 0], pick: ['#5a4a44', '#7a6a60', '#3a302c'] },
      { add: 0, solid: 1, at: ON, shape: { k: 'fn', fn: wingTip }, rate: 6, life: [1.8, 2.8], speed: [0.5, 1], dir: 'up', tex: 'smoke', size: [0.5, 1.3, 1.8], alpha: [0, 0.42, 0], pick: ['#b0a8a0', '#c8c0b8', '#a09890'] },
      { add: 0, solid: 1, at: ON, shape: { k: 'fn', fn: wingTip }, rate: 3, life: [2.5, 3.5], speed: [0.2, 0.5], dir: 'down', spread: 0.8, acc: [0, 0, -0.3], tex: 'feather', size: 0.42, sj: [0.7, 1.2], alpha: [0, 1, 1, 0], pick: ['#4a3a30', '#6a5040', '#2a201a'], rot: [0, TAU], spin: [-2, 2] },
      { at: ON, shape: { k: 'fn', fn: wingTip }, rate: 18, life: [0.8, 1.4], speed: [1, 2.2], dir: 'up', spread: 0.7, tex: 'ember', size: [0.1, 0.07, 0], alpha: [0, 1, 0], pick: ['#ffd36a', '#ff8a2a', '#ff5a14'] },
      { at: (I, h) => (I.st.H && I.st.H.c ? I.st.H.c : [h.x, h.y, h.z + 5.6]), shape: { k: 'ring', r: RH + 0.1, r0: RH - 0.1 }, rate: 6, life: [0.4, 0.8], tex: 'glint', size: [0, 0.2, 0], alpha: [0, 1, 0], color: ['#fff0b0'] },
      { local: 1, at: ON, shape: { k: 'ring', r: 2.6, r0: 1.4 }, rate: 260, life: [0.5, 0.9], speed: [1.5, 3], dir: 'up', spread: 0.3, tex: 'flame', size: [0.4, 0.8, 0.2], alpha: [0, 1, 0], color: ['#fff0a0', '#ff8a20', '#b0300a'], rot: [0, TAU], when: rising },
      { kind: 'ring', ground: 1, fire: (I) => { const r = rising(I), f = r && !I.st._pr; I.st._pr = r; return f; }, life: 1.4, r: [1.2, 7], alpha: [0.6, 0.25, 0], width: [0.16, 0.06, 0.02], color: ['#ffe080', '#ff6a1a', '#5a1a0a'] },
    ];
    SIG.paradiselost = {
      vfx: plVfx,
      reach: { rx: 15, up: 20, dn: 10 },
      plateZ: 13.5,
      view: { k: 0.52, y: -4.0 },
      init(I, st) { st.ember = 0; st.fall = 0.4; st.smoke = 0; st.hf = 1; st.ct = 1.5; st.fl = 0; st.craters = []; st.burns = []; st.blasts = []; st.still = 0; st.spk = 0; st.mv = 0; st.cg = 0; st.broke = 0; st.drip = 0; st.L = []; st.tips = [[], []]; st.path = []; st.pT = 0; },
      tint() { return { c: [96, 70, 54], k: 0.3, e: 0.12 }; },
      light() { return { r: 11, c: '#ff8a3a', f: 0.95 }; },
      // knelt where you fell, head bowed; at the beat you rise, arms flung back, then sink again
      pose(I) {
        const st = I.st, cur = (I.mant && I.mant.cur) || {}, ct = st.ct || 0;
        const k = (ct >= BEAT ? K.ease(cl((ct - BEAT + 0.15) / 0.35)) * (1 - K.ease(cl((ct - BEAT - 1.0) / 1.3))) : ct >= PUSH ? -0.6 * K.ease((ct - PUSH) / (BEAT - PUSH)) : 0) * (1 - st.mv);
        if (!k) return {};
        const o = {}, mix = (key, v, w) => { o[key] = (o[key] !== undefined ? o[key] : cur[key] || 0) * (1 - w) + v * w; };
        if (k < 0) { const w = -k; mix('look', -0.9, w); mix('lean', 0.5, w); mix('legL', -0.75, w); mix('legR', -0.75, w); mix('dz', -1.35, w); return o; } // the light presses you down
        mix('dz', 0.9, k); mix('legL', -0.15, k); mix('legR', 0.1, k); mix('lean', -0.16, k); mix('look', 0.4, k);
        mix('armL', -0.55, k); mix('armR', -0.55, k); mix('armLside', 1.0, k); mix('armRside', -1.0, k);
        return o;
      },
      update(I, dt, h) {
        const st = I.st, t = I.t, mv = (h.moving || 0) > 0.12;
        st.mv += ((mv ? 1 : 0) - st.mv) * Math.min(1, dt * 5);
        st.hf = A.noise1(t * 6) > 0.28 ? 1 : 0.45;
        const prev = st.ct;
        st.ct = (st.ct + dt) % PER;
        const ct = st.ct;
        // in flight the wings really beat, and sweep back
        st.fl = flapAt(t, ct) * (1 - st.mv) + st.mv * (Math.sin(t * 5.2) * 0.32 + 0.06);
        st.W = [basis(I, h, -1), basis(I, h, 1)];
        haloPts(I, h);
        const hz = st.H.c[2];
        // the chains find you again while you kneel; walking pulls the stakes
        if (ct < prev) st.broke = 0;
        if (mv || st.broke) st.cg = Math.max(0, st.cg - dt * (mv ? 3 : 9));
        else if (st.still > 0.6) st.cg = Math.min(1, st.cg + dt * 0.55);
        if (prev < BEAT && ct >= BEAT && st.cg > 0.4) {
          // they snap: every link flies
          for (const l of st.L) { const o = nrm([l.c[0] - h.x, l.c[1] - h.y, 0]), sp = A.rnd(1.5, 5); I.add({ x: l.c[0], y: l.c[1], z: l.c[2], vx: o[0] * sp, vy: o[1] * sp, vz: A.rnd(2, 6), rot: Math.random() * TAU, vr: A.rnd(-9, 9), sp: Math.random() * TAU, vs: A.rnd(-10, 10), life: A.rnd(1.1, 1.8), upd: linkUpd, draw: linkDraw }); }
          st.broke = 1; st.cg = 0; st.snapT = 0.5;
        }
        st.snapT = Math.max(0, (st.snapT || 0) - dt);
        chainLinks(I, h);
        // the tips of the wings leave fire in the air behind you, and the ground you pass over burns
        for (let k = 0; k < 2; k++) {
          const q = st.tips[k], p = wp(st.W[k], TIP.tip[0], TIP.tip[1]);
          q.push([p[0], p[1], p[2], t]);
          while (q.length && q[0][3] < t - 0.42) q.shift();
        }
        for (const p of st.path) p[2] += dt;
        st.path = st.path.filter((p) => p[2] < 1.5);
        st.pT -= dt;
        if (mv && st.pT <= 0) {
          st.pT = 0.07; st.path.push([h.x + A.rnd(-0.3, 0.3), h.y + A.rnd(-0.2, 0.2), 0, Math.random()]);
          if (Math.random() < 0.5) I.add({ x: h.x, y: h.y, z: h.z + 0.2, vz: A.rnd(1, 2.5), vx: A.rnd(-0.4, 0.4), life: A.rnd(0.7, 1.3), sz: A.rnd(0.05, 0.1), add: 1, post: 1, upd: emberUpd, draw: emberDraw });
        }
        // molten gold dripping from the broken ends of the halo
        st.drip -= dt;
        if (st.drip <= 0) { st.drip = A.rnd(0.18, 0.4); const e = Math.random() < 0.5 ? st.H.ring[0] : st.H.ring[st.H.ring.length - 1]; I.add({ x: e[0], y: e[1], z: e[2] - 0.08, vz: -0.3, vx: A.rnd(-0.1, 0.1), life: A.rnd(0.7, 1.1), sz: A.rnd(0.06, 0.1), add: 1, post: 1, upd: dropUpd, draw: goldDraw }); }
        // heaven's light: creeping back, pressing down, then thrown off by the beat
        st.beam = ct < BEAT ? Math.min(1, 0.15 + 0.85 * Math.pow(ct / PUSH, 2)) : Math.max(0, 1 - (ct - BEAT) * 3);
        if (prev < BEAT && ct >= BEAT) {
          st.blasts.push({ x: h.x, y: h.y, age: 0 });
          for (let i = 0; i < 40; i++) { const a = Math.random() * TAU; I.add({ x: h.x + Math.cos(a) * 0.4, y: h.y + Math.sin(a) * 0.3, z: hz, vz: A.rnd(2, 6), vx: Math.cos(a) * A.rnd(1, 3.5), life: A.rnd(0.6, 1.2), sz: A.rnd(0.06, 0.12), add: 1, post: 1, upd: emberUpd, draw: goldDraw }); }
          for (let i = 0; i < 30; i++) { const a = Math.random() * TAU, sp = A.rnd(4, 8); I.add({ x: h.x, y: h.y, z: h.z + 0.4, vx: Math.cos(a) * sp, vz: A.rnd(0.5, 2), life: A.rnd(0.6, 1.1), sz: A.rnd(0.07, 0.13), add: 1, post: 1, vy: Math.sin(a) * sp, upd: blastUpd, draw: emberDraw }); }
          // the beat shakes feathers loose
          for (let i = 0; i < 5; i++) { const W = st.W[i & 1], f = FEA[(Math.random() * 42) | 0], p = wp(W, f.tip[0], f.tip[1]); I.add({ x: p[0], y: p[1], z: p[2], life: A.rnd(2.8, 4), sz: A.rnd(0.5, 0.75), sw: Math.random() * 6, spin: Math.random() * TAU, yaw: Math.random() * TAU, pitch: 0, upd: featherUpd, draw: featherDraw }); }
        }
        for (const b of st.blasts) b.age += dt;
        st.blasts = st.blasts.filter((b) => b.age < 1.4);
        // sparks where the light meets the halo and cannot pass
        if (st.beam > 0.25 && ct < BEAT) {
          st.spk += dt * 22 * st.beam * I.q;
          while (st.spk > 1) { st.spk -= 1; const a = Math.random() * TAU; I.add({ x: h.x + Math.cos(a) * 0.6, y: h.y + Math.sin(a) * 0.2, z: hz + 0.2, vz: A.rnd(-0.5, 1.5), vx: Math.cos(a) * A.rnd(0.8, 2.2), life: A.rnd(0.3, 0.6), sz: A.rnd(0.04, 0.08), add: 1, post: 1, upd: emberUpd, draw: goldDraw }); }
        }
        // stop, and you land: a crater where you kneel, cracks spreading the longer you stay
        st.still = mv ? 0 : st.still + dt;
        let cur = st.craters.find((c) => !c.left);
        if (cur && mv && Math.hypot(cur.x - h.x, cur.y - h.y) > 1.5) { cur.left = true; cur = null; }
        if (!cur && st.still > 0.25) {
          cur = { x: h.x, y: h.y, grow: 0, cool: 0, left: false };
          st.craters.push(cur);
          for (let i = 0; i < 16; i++) { const a = Math.random() * TAU, sp = A.rnd(1.5, 3.5); I.add({ x: h.x, y: h.y, z: h.z + 0.2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: A.rnd(0.5, 1.5), life: A.rnd(0.6, 1), sz: A.rnd(0.35, 0.6), upd: dustUpd, draw: smokeDraw }); }
        }
        for (const c of st.craters) { if (c.left) c.cool += dt; else c.grow += dt; }
        st.craters = st.craters.filter((c) => c.cool < 7);
        for (const c of st.craters) {
          if (c.cool > 3 || Math.random() > dt * 8 * I.q) continue;
          const cr = CRACKS[(Math.random() * CRACKS.length) | 0], reach = Math.min(5.5, 2.5 + c.grow * 3), pt = cr[(Math.random() * cr.length) | 0];
          if (pt[2] > reach) continue;
          I.add({ x: c.x + pt[0], y: c.y + pt[1], z: h.z, vz: A.rnd(0.8, 2), vx: A.rnd(-0.2, 0.2), life: A.rnd(0.8, 1.6), sz: A.rnd(0.05, 0.09), add: 1, post: 1, upd: emberUpd, draw: emberDraw });
        }
        for (const b of st.burns) b.age += dt;
        st.burns = st.burns.filter((b) => b.age < 7);
        st.ember += dt * (30 + 40 * st.mv) * I.q;
        while (st.ember > 1) {
          st.ember -= 1;
          const f = BURN[(Math.random() * BURN.length) | 0], p = wp(st.W[Math.random() < 0.5 ? 0 : 1], f.tip[0], f.tip[1]);
          const dd = K.dirs(h), bk = st.mv * A.rnd(2, 4.5);
          I.add({ x: p[0], y: p[1], z: p[2], vz: A.rnd(1, 2.4), vx: A.rnd(-0.3, 0.3) - dd.fx * bk, vy: -dd.fy * bk, life: A.rnd(0.8, 1.6), sz: A.rnd(0.05, 0.1), add: 1, post: 1, upd: emberFly, draw: emberDraw });
        }
        st.smoke += dt * 6 * I.q;
        while (st.smoke > 1) {
          st.smoke -= 1;
          const f = BURN[(Math.random() * BURN.length) | 0], p = wp(st.W[Math.random() < 0.5 ? 0 : 1], f.tip[0], f.tip[1]);
          I.add({ x: p[0], y: p[1] - 0.05, z: p[2], life: A.rnd(1.6, 2.6), sz: A.rnd(0.3, 0.5), upd: smokeUpd, draw: smokeDraw });
        }
        st.fall -= dt;
        if (st.fall <= 0) {
          st.fall = (mv ? 0.35 : 0.7) + Math.random() * 0.5;
          const f = FEA[(Math.random() * 42) | 0], p = wp(st.W[Math.random() < 0.5 ? 0 : 1], f.tip[0], f.tip[1]);
          I.add({ x: p[0], y: p[1] + 0.02, z: p[2], life: A.rnd(2.8, 4), sz: A.rnd(0.5, 0.75), sw: Math.random() * 6, spin: Math.random() * TAU, yaw: Math.random() * TAU, pitch: 0, upd: featherUpd, draw: featherDraw });
        }
      },
      ground(ctx, I, h) {
        const t = I.t, st = I.st;
        // the path you flew over, scorched and burning out
        if (st.path.length) {
          for (const p of st.path) {
            const k = p[2] / 1.5, x = p[0], y = BY(p[1], h.z);
            ctx.fillStyle = A.rgb('#1a0c06', 0.35 * (1 - k)); ctx.beginPath(); ctx.ellipse(x, y, 0.55, 0.55 * S, 0, 0, TAU); ctx.fill();
          }
          K.add(ctx);
          for (const p of st.path) {
            const k = p[2] / 1.5, x = p[0], y = BY(p[1], h.z), n = A.noise1(t * 7 + p[3] * 30), hg = (0.5 + 0.6 * n) * (1 - k);
            if (hg < 0.05) continue;
            ctx.fillStyle = A.rgb('#ff5a14', 0.6 * (1 - k)); flameShape(ctx, x, y, 0.2, hg, Math.sin(t * 9 + p[3] * 9) * 0.08); ctx.fill();
            ctx.fillStyle = A.rgb('#ffd36a', 0.7 * (1 - k)); flameShape(ctx, x, y, 0.09, hg * 0.55, 0); ctx.fill();
          }
          K.norm(ctx);
        }
        // the crater where you came down: the base, glowing, cooling once you leave
        for (const c of st.craters) {
          const land = K.ease(c.grow / 0.35 + (c.left ? 1 : 0)), heat = c.left ? Math.max(0, 1 - c.cool / 4) : 1, fade = c.cool > 5 ? 1 - (c.cool - 5) / 2 : 1;
          const reach = Math.min(5.5, 2.5 + c.grow * 3), R0 = 2.1 + Math.min(0.8, c.grow * 0.2);
          ctx.save(); K.ground(ctx, c.x, c.y, h.z);
          const g = ctx.createRadialGradient(0, 0, 0.4, 0, 0, R0 * 1.4);
          g.addColorStop(0, A.rgb('#140a06', 0.8 * fade)); g.addColorStop(0.5, A.rgb('#28160c', 0.5 * fade)); g.addColorStop(0.8, A.rgb('#463228', 0.25 * fade)); g.addColorStop(1, 'rgba(70,50,40,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R0 * 1.4 * land, 0, TAU); ctx.fill();
          ctx.strokeStyle = A.rgb('#5a504a', 0.35 * fade); ctx.lineWidth = 0.35;
          ctx.beginPath(); ctx.arc(0, 0, R0 * land, 0, TAU); ctx.stroke();
          for (const cr of CRACKS) {
            ctx.beginPath(); let n = 0;
            for (let i = 0; i < cr.length; i++) { if (cr[i][2] > reach * land) break; i ? ctx.lineTo(cr[i][0], cr[i][1]) : ctx.moveTo(cr[i][0], cr[i][1]); n++; }
            if (n < 2) continue;
            ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
            ctx.strokeStyle = A.rgb('#140a06', 0.9 * fade); ctx.lineWidth = cr.w * 0.9 + 0.05; ctx.stroke();
            if (heat > 0) {
              K.add(ctx);
              ctx.strokeStyle = A.rgb('#ff4a10', (0.22 + 0.12 * Math.sin(t * 2 + cr.ph)) * heat); ctx.lineWidth = cr.w * 1.6; ctx.stroke();
              ctx.strokeStyle = A.rgb('#ffc050', (0.75 + 0.25 * Math.sin(t * 2 + cr.ph)) * heat); ctx.lineWidth = cr.w * 0.3; ctx.stroke();
              K.norm(ctx);
            }
          }
          if (heat > 0) { K.add(ctx); K.glow(ctx, '#ff6a1a', 0, 0, R0 * 1.1, 0.3 * heat); K.norm(ctx); }
          ctx.restore();
        }
        // feathers that fell and are burning where they lie
        for (const b of st.burns) {
          const burn = b.age / 2.4, x = b.x, y = BY(b.y, h.z), a = b.age > 5 ? 1 - (b.age - 5) / 2 : 1;
          ctx.save(); ctx.translate(x, y); ctx.scale(1, S); ctx.rotate(b.rot);
          const L = b.s * Math.max(0.2, 1 - burn * 0.7), W = b.s * 0.28;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(L * 0.3, -W, L * 0.8, -W, L, 0); ctx.bezierCurveTo(L * 0.8, W * 1.2, L * 0.3, W * 1.2, 0, 0);
          ctx.fillStyle = A.rgb(A.mix('#f6e8c8', '#1a100a', Math.min(1, burn)), 0.95 * a); ctx.fill();
          ctx.restore();
          if (burn < 1) {
            K.add(ctx);
            const n = A.noise1(t * 6 + b.x * 3);
            ctx.fillStyle = A.rgb('#ff6a1a', 0.65 * (1 - burn)); flameShape(ctx, x, y, 0.13, 0.35 + 0.3 * n, Math.sin(t * 8 + b.x) * 0.06); ctx.fill();
            ctx.fillStyle = A.rgb('#ffd36a', 0.75 * (1 - burn)); flameShape(ctx, x, y, 0.06, 0.2 + 0.15 * n, 0); ctx.fill();
            K.norm(ctx);
          }
        }
        // the ring of fire thrown out by the wingbeat
        for (const b of st.blasts) {
          const k = b.age / 1.4, r = 1 + (1 - Math.pow(1 - Math.min(1, b.age / 0.9), 2)) * 6, a = (1 - k) * (1 - k);
          ctx.save(); K.ground(ctx, b.x, b.y, h.z); K.add(ctx);
          ctx.strokeStyle = A.rgb('#ff5a14', 0.6 * a); ctx.lineWidth = 0.7 * (1 - k) + 0.1; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
          ctx.strokeStyle = A.rgb('#ffd36a', 0.8 * a); ctx.lineWidth = 0.13; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
          ctx.restore();
          K.add(ctx);
          for (let i = 0; i < 40; i++) {
            const an = (i / 40) * TAU, x = b.x + Math.cos(an) * r, y = BY(b.y + Math.sin(an) * r, h.z), n = A.noise1(i * 1.7 + b.age * 9);
            ctx.fillStyle = A.rgb('#ff6a1a', 0.55 * a); flameShape(ctx, x, y, 0.2, (0.55 + 0.6 * n) * (1 - k * 0.5), Math.sin(i + b.age * 10) * 0.1); ctx.fill();
            ctx.fillStyle = A.rgb('#ffe08a', 0.6 * a); flameShape(ctx, x, y, 0.09, (0.28 + 0.3 * n) * (1 - k * 0.5), 0); ctx.fill();
          }
          K.norm(ctx);
        }
        // the wings behind you are solid feathers: drawn here, under you, so they do not bloom
        wing(ctx, I, h, -1, false); wing(ctx, I, h, 1, false);
        chains(ctx, I, h, false);
      },
      back(ctx, I, h) { halo(ctx, I, h, false); },
      front(ctx, I, h) { halo(ctx, I, h, true); },
      // the wing in front of you is solid too: laid on after the bloom has been measured
      solidFront(ctx, I, h) { wing(ctx, I, h, -1, true); wing(ctx, I, h, 1, true); chains(ctx, I, h, true); },
      post(ctx, I, h) {
        const t = I.t, st = I.st;
        if (!st.W || !st.H) return;
        // heaven's light, reaching down for you and stopped at your halo
        const op = st.beam || 0, bw = 0.7 + 0.5 * op;
        const top = BY(h.y, h.z + 40), bot = BY(st.H.c[1], st.H.c[2] + 0.2);
        K.add(ctx);
        if (op > 0.01) {
          for (let i = 1; i <= 4; i++) {
            const bg = ctx.createLinearGradient(0, top, 0, bot);
            bg.addColorStop(0, 'rgba(255,248,225,0)'); bg.addColorStop(0.7, A.rgb('#fff4d0', 0.03 * op)); bg.addColorStop(1, A.rgb('#fff8e1', 0.075 * op));
            ctx.fillStyle = bg;
            const w = bw * i * 0.5, cx = st.H.c[0];
            ctx.beginPath(); ctx.moveTo(cx - w * 1.8, top); ctx.lineTo(cx + w * 1.8, top); ctx.lineTo(cx + w, bot); ctx.lineTo(cx - w, bot); ctx.closePath(); ctx.fill();
          }
          ctx.save(); ctx.translate(st.H.c[0], bot); ctx.scale(1, 0.32);
          K.glow(ctx, '#fff0c0', 0, 0, 1.8 + op * 1, 0.3 * op);
          ctx.restore();
        }
        // the beat: a flash of fire off the wings
        if (st.ct >= BEAT && st.ct < BEAT + 0.6) { const k = (st.ct - BEAT) / 0.6, c = K.chest(h); K.glow(ctx, '#ff8a3a', c[0], BY(c[1], c[2]), 4 + k * 7, 0.45 * (1 - k)); }
        // fire along the burning edges
        for (const Wb of st.W) {
          for (const f of BURN) {
            const p = wp(Wb, f.tip[0], f.tip[1]), sy = BY(p[1], p[2]);
            const n = A.noise1(t * 5 + f.i * 3.1 + Wb.U[0] * 7), hg = (0.35 + 0.5 * n) * (0.6 + f.ch * 0.6), sw = Math.sin(t * 7 + f.i) * 0.12;
            ctx.fillStyle = 'rgba(255,90,20,0.55)'; flameShape(ctx, p[0], sy + 0.05, 0.16, hg, sw); ctx.fill();
            ctx.fillStyle = 'rgba(255,211,106,0.7)'; flameShape(ctx, p[0], sy + 0.03, 0.08, hg * 0.55, sw * 0.6); ctx.fill();
          }
        }
        // ribbons of fire off the wingtips while you fly
        if (st.mv > 0.05) for (const q of st.tips) {
          K.add(ctx); ctx.lineCap = 'round';
          for (let i = 1; i < q.length; i++) {
            const k = i / q.length, a0 = q[i - 1], a1 = q[i];
            ctx.beginPath(); ctx.moveTo(a0[0], BY(a0[1], a0[2])); ctx.lineTo(a1[0], BY(a1[1], a1[2]));
            ctx.strokeStyle = A.rgb('#ff4a10', 0.4 * k * st.mv); ctx.lineWidth = 0.15 + 0.55 * k; ctx.stroke();
            ctx.strokeStyle = A.rgb('#ffe08a', 0.7 * k * st.mv); ctx.lineWidth = 0.05 + 0.12 * k; ctx.stroke();
          }
        }
        // the whole trailing edge of each wing is on fire
        for (const Wb of st.W) {
          ctx.beginPath();
          EDGE.forEach((f, i) => { const p = wp(Wb, f.tip[0], f.tip[1]); i ? ctx.lineTo(p[0], BY(p[1], p[2])) : ctx.moveTo(p[0], BY(p[1], p[2])); });
          ctx.lineJoin = 'round'; ctx.lineCap = 'round';
          ctx.strokeStyle = A.rgb('#ff4a10', 0.22 + 0.08 * Math.sin(t * 6)); ctx.lineWidth = 0.75; ctx.stroke();
          ctx.strokeStyle = A.rgb('#ffb040', 0.4); ctx.lineWidth = 0.22; ctx.stroke();
        }
        // heaven's light runs along the chains
        if (st.L && st.L.length) {
          ctx.lineWidth = 0.3; ctx.strokeStyle = A.rgb('#ffe9a0', 0.1 + 0.12 * (st.beam || 0));
          ctx.beginPath(); let k0 = null;
          for (const l of st.L) { const x = l.c[0], y = BY(l.c[1], l.c[2]); if (l.k !== k0) { ctx.moveTo(x, y); k0 = l.k; } else ctx.lineTo(x, y); }
          ctx.stroke();
        }
        if (st.snapT > 0) for (const a of st.anc || []) K.glow(ctx, '#ffe08a', a[0], BY(a[1], a[2]), 1.4, st.snapT * 1.4);
        K.glow(ctx, '#ffd56a', st.H.c[0], BY(st.H.c[1], st.H.c[2]), 1.4, 0.35 * st.hf);
        K.norm(ctx);
      },
    };
  }
})();
