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
  // GENESIS — life starts wherever you go. Flowers and grass spring up in your steps; stand
  // still and the garden spreads out from you in rings, the first tree rises behind you and
  // bears worlds, light falls on you from above and doves of light circle its crown.
  // =====================================================================
  {
    const TY = -1.5;
    const SEG = [], LEAF = [], TIPS = [], ROOTS = [], WILD = [];
    {
      const rr = K.rng(1203);
      const grow = (x, z, ang, len, w, d, t0) => {
        const x1 = x + Math.sin(ang) * len, z1 = z + Math.cos(ang) * len, t1 = t0 + len;
        SEG.push({ x0: x, z0: z, x1, z1, w0: w, w1: w * 0.7, d, t0, t1 });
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
      SEG.push({ x0: 0, z0: 0, x1: 0.2, z1: 1.9, w0: 0.9, w1: 0.66, d: -1, t0: 0, t1: 1.9 });
      SEG.push({ x0: 0.2, z0: 1.9, x1: -0.05, z1: 3.7, w0: 0.66, w1: 0.5, d: -1, t0: 1.9, t1: 3.7 });
      grow(-0.05, 3.7, -0.62, 2.1, 0.44, 0, 3.7);
      grow(-0.05, 3.7, 0.58, 2.2, 0.44, 0, 3.7);
      grow(-0.05, 3.7, 0.04, 2.0, 0.36, 1, 3.7);
      const T = Math.max(...LEAF.map((l) => l.t));
      for (const s of SEG) { s.t0 /= T; s.t1 /= T; }
      for (const l of LEAF) l.t /= T;
      for (const p of TIPS) p.t /= T;
      TIPS.sort((a, b) => a.x - b.x);
      for (let i = 0; i < 10; i++) {
        const a0 = (i / 10) * TAU + rr() * 0.4, L = 3 + rr() * 2.6, pts = [];
        let a = a0, x = 0, y = TY;
        for (let j = 0; j <= 9; j++) { pts.push([x, y]); a += (rr() - 0.5) * 0.55; x += (Math.cos(a) * L) / 9; y += (Math.sin(a) * L) / 9; }
        ROOTS.push(pts);
      }
      for (let i = 0; i < 16; i++) { const a = rr() * TAU, r = 2 + rr() * 3; WILD.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, s: 0.1 + rr() * 0.07, c: rr() < 0.5 ? '#ffffff' : '#ffe08a', t: 0.35 + rr() * 0.6 }); }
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
        // grass: a few blades
        ctx.strokeStyle = A.rgb(b.c2, 0.95 * k); ctx.lineWidth = 0.05; ctx.lineCap = 'round';
        for (let i = -1; i <= 1; i++) { const h = (0.32 + Math.abs(i) * -0.08) * k * b.s; ctx.beginPath(); ctx.moveTo(x + i * 0.07, y); ctx.quadraticCurveTo(x + i * 0.1, y - h * 0.6, x + i * 0.16 + sw, y - h); ctx.stroke(); }
      } else if (b.type === 1) {
        // a flower on a short stem
        const hh = 0.32 * b.s * k, fx = x + sw, fy = y - hh, s = 0.13 * b.s * k;
        ctx.strokeStyle = A.rgb('#6aa848', 0.9 * k); ctx.lineWidth = 0.035;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.fillStyle = A.rgb(b.c, k);
        for (let i = 0; i < 5; i++) { const an = (i / 5) * TAU + b.ph; ctx.beginPath(); ctx.ellipse(fx + Math.cos(an) * s, fy + Math.sin(an) * s * 0.6, s * 0.7, s * 0.42, an, 0, TAU); ctx.fill(); }
        ctx.fillStyle = A.rgb('#ffb030', k); ctx.beginPath(); ctx.arc(fx, fy, s * 0.42, 0, TAU); ctx.fill();
      } else {
        // a sprout: two leaves on a curl
        const hh = 0.42 * b.s * k, fx = x + sw;
        ctx.strokeStyle = A.rgb('#8ad060', k); ctx.lineWidth = 0.05; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 0.12, y - hh * 0.5, fx, y - hh); ctx.stroke();
        ctx.fillStyle = A.rgb('#b8f080', k);
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx + sd * 0.11 * k, y - hh - 0.03, 0.12 * k * b.s, 0.055 * k * b.s, sd * 0.5, 0, TAU); ctx.fill(); }
      }
    }
    function dove(ctx, x, y, s, flap, dir, a) {
      ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
      ctx.fillStyle = A.rgb('#ffffff', a);
      const w = Math.sin(flap);
      ctx.beginPath(); ctx.ellipse(0, 0, 0.32, 0.11, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(0.3, -0.06, 0.09, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-0.3, 0); ctx.lineTo(-0.5, -0.08); ctx.lineTo(-0.48, 0.08); ctx.closePath(); ctx.fill();
      for (const sd of [1, 0.6]) { ctx.beginPath(); ctx.moveTo(-0.08, -0.02); ctx.quadraticCurveTo(-0.2, -0.4 * w * sd - 0.1, -0.45, -0.55 * w * sd); ctx.quadraticCurveTo(-0.05, -0.2 * w * sd, 0.1, -0.02); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
    const ZV = 1.35; // drawn a little taller than true height so the crown rises clear of you
    K.GENESIS = { SEG, LEAF, TIPS, WORLDS, world };
    const swayP = (h, t) => (x, z) => [h.x + x + Math.sin(t * 0.8 + z * 0.35) * 0.0035 * z * z, BY(h.y + TY, h.z + z * ZV)];
    function fruitUpd(p, dt, I, h) {
      p.vz -= 16 * dt; p.z += p.vz * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.z <= h.z + 0.26) { I.st.blooms.push({ x: p.x, y: p.y, age: 0 }); p.age = p.life; }
    }
    function fruitDraw(ctx, p, bx, by, a, k, I) { world(ctx, bx, by, p.sz, p.W, I.t); }
    function seedUpd(p, dt) { p.z -= 0.55 * dt; p.x += Math.sin(p.age * 2 + p.sw) * 0.35 * dt; }
    function seedDraw(ctx, p, bx, by, a) { K.glow(ctx, '#fff0b0', bx, by, p.sz * 4, a * 0.9); ctx.fillStyle = A.rgb('#ffffff', a); ctx.fillRect(bx - p.sz * 0.4, by - p.sz * 0.4, p.sz * 0.8, p.sz * 0.8); }

    SIG.genesis = {
      plateZ: 18.5,
      view: { k: 0.5, y: -5.2 },
      init(I, st) {
        st.age = 0; st.g = 0; st.drop = 3.5; st.blooms = []; st.seed = 0; st.still = 0; st.calm = 0; st.bl = []; st.bs = 0; st.ray = [];
        const pick = [1, 4, 7, 10, 13, 16].map((i) => TIPS[Math.min(TIPS.length - 1, Math.floor((i / 18) * TIPS.length))]);
        st.fruits = pick.map((f, i) => ({ x: f.x, z: f.z, t: f.t, W: WORLDS[i % WORLDS.length], gone: false, grow: 1, back: 0 }));
      },
      tint() { return { c: [255, 236, 196], k: 0.4, e: 0.18 }; },
      light() { return { r: 11, c: '#ffe2a0', f: 0.9 }; },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12;
        st.age += dt;
        st.still = mv ? 0 : st.still + dt;
        st.calm += ((st.still > 0.12 ? 1 : 0.7) - st.calm) * Math.min(1, dt * 4);
        // the tree springs up as soon as you wear it, and only bows a little while you walk
        st.g = mv ? Math.max(0.82, st.g - dt / 1.4) : Math.min(1, st.g + dt / 0.9);
        // life where you walk, and in widening rings where you stand
        st.bs += dt * (mv ? 14 : 20) * I.q;
        const yaw = h.yaw === undefined ? Math.PI / 2 : h.yaw;
        while (st.bs > 1) {
          st.bs -= 1;
          let x, y;
          if (mv) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 1.7; x = h.x + Math.cos(a) * r - Math.cos(yaw) * 0.6; y = h.y + Math.sin(a) * r - Math.sin(yaw) * 0.6; }
          else { const ring = Math.min(9.5, 5.5 + st.still * 8), a = Math.random() * TAU, r = ring - Math.random() * 1.4; x = h.x + Math.cos(a) * r; y = h.y + Math.sin(a) * r; }
          const u = Math.random(), type = u < 0.42 ? 0 : u < 0.85 ? 1 : 2;
          st.bl.push({ x, y, age: 0, life: A.rnd(9, 14), type, s: A.rnd(1.3, 2.1), c: BLOOM_C[Math.floor(Math.random() * BLOOM_C.length)], c2: Math.random() < 0.5 ? '#a8e070' : '#d8f0a0', ph: Math.random() * TAU });
        }
        for (const b of st.bl) b.age += dt;
        st.bl = st.bl.filter((b) => b.age < b.life);
        if (st.bl.length > 320) st.bl.splice(0, st.bl.length - 320);
        st.bl.sort((a, b) => a.y - b.y);
        // light falling on you from above
        st.rs = (st.rs || 0) + dt * 6 * I.q;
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
            I.add({ x: h.x + f.x, y: h.y + TY, z: h.z + f.z - 0.55, vx: A.rnd(-1.2, 1.2), vy: A.rnd(0.6, 1.4), life: 6, sz: 0.27, W: f.W, upd: fruitUpd, draw: fruitDraw });
          }
        }
        st.seed += dt * 7 * I.q * st.g;
        while (st.seed > 1) {
          st.seed -= 1;
          const l = LEAF[(Math.random() * LEAF.length) | 0];
          I.add({ x: h.x + l.x, y: h.y + TY + A.rnd(-0.3, 0.3), z: h.z + l.z, life: A.rnd(2.5, 4), sz: A.rnd(0.06, 0.11), add: 1, post: 1, upd: seedUpd, draw: seedDraw });
        }
        for (const b of st.blooms) b.age += dt;
        if (st.blooms.length && st.blooms[0].age > 5) st.blooms.shift();
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, g = st.g;
        // the garden: a warm light lies over it, then every stem and petal
        {
          const ring = st.calm > 0.05 ? Math.min(9.5, 5.5 + st.still * 8) : 0;
          ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx);
          K.glow(ctx, '#ffe6a0', 0, 0, 3.5 + ring * 0.9, 0.3 + 0.12 * st.calm);
          if (ring > 0 && ring < 9.4) { ctx.strokeStyle = A.rgb('#fff0b0', 0.35 * st.calm); ctx.lineWidth = 0.12; ctx.beginPath(); ctx.arc(0, 0, ring, 0, TAU); ctx.stroke(); }
          K.norm(ctx); ctx.restore();
          K.add(ctx);
          for (const b of st.bl) if (b.type === 1 && (b.ph * 10) % 3 < 1) { const k = Math.min(1, b.age * 2) * Math.min(1, (b.life - b.age) / 1.2); K.glow(ctx, '#fff0b0', b.x, BY(b.y, h.z) - 0.3 * b.s, 0.45, 0.4 * k); }
          K.norm(ctx);
          for (const b of st.bl) drawBloom(ctx, b, h.z, t);
          ctx.lineCap = 'butt';
        }
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        K.add(ctx);
        const pg = ctx.createRadialGradient(0, TY, 0, 0, TY, 6);
        pg.addColorStop(0, A.rgb('#ffe6a0', 0.3 * g)); pg.addColorStop(1, 'rgba(255,230,160,0)');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, TY, 6, 0, TAU); ctx.fill();
        K.norm(ctx);
        // roots spreading over the ground, with light running out along them
        const rg = cl(g * 1.6);
        ctx.lineCap = 'round';
        for (let i = 0; i < ROOTS.length; i++) {
          const pts = ROOTS[i], n = Math.max(1, Math.floor(rg * (pts.length - 1)));
          for (let j = 0; j < n; j++) {
            ctx.strokeStyle = 'rgba(110,78,36,0.75)'; ctx.lineWidth = 0.24 * (1 - j / 10) + 0.03;
            ctx.beginPath(); ctx.moveTo(pts[j][0], pts[j][1]); ctx.lineTo(pts[j + 1][0], pts[j + 1][1]); ctx.stroke();
          }
          K.add(ctx);
          ctx.strokeStyle = 'rgba(255,230,160,0.55)'; ctx.lineWidth = 0.05;
          ctx.beginPath(); for (let j = 0; j <= n; j++) j ? ctx.lineTo(pts[j][0], pts[j][1]) : ctx.moveTo(pts[j][0], pts[j][1]); ctx.stroke();
          const f = ((t * 0.35 + i * 0.137) % 1) * n, j = Math.floor(f), u = f - j;
          if (j < n) K.glow(ctx, '#fff0b0', lerp(pts[j][0], pts[j + 1][0], u), lerp(pts[j][1], pts[j + 1][1], u), 0.5, 0.8);
          K.norm(ctx);
        }
        // life spreads: flowers open where the roots reach
        for (const w of WILD) flower(ctx, w.x, w.y, w.s * K.ease(cl((g - w.t) * 4)), w.c, 0.95);
        ctx.restore();
        // where a fallen world lands, a ring and a meadow
        for (const b of st.blooms) {
          const k = b.age;
          ctx.save(); ctx.translate(b.x, BY(b.y, h.z)); ctx.scale(1, S);
          if (k < 1.6) {
            const r = 0.3 + K.ease(k / 1.6) * 2.6;
            K.add(ctx); ctx.strokeStyle = A.rgb('#ffe6a0', (1 - k / 1.6) * 0.9); ctx.lineWidth = 0.09; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); K.norm(ctx);
          }
          const fa = cl((5 - k) / 1.2);
          for (let i = 0; i < 9; i++) {
            const an = i * 2.4 + b.x, rr = 0.45 + (i % 3) * 0.5;
            flower(ctx, Math.cos(an) * rr, Math.sin(an) * rr, 0.15 * K.ease(cl(k * 2.5 - i * 0.12)), i % 2 ? '#ffffff' : '#ffe08a', fa);
          }
          ctx.restore();
        }
      },
      back(ctx, I, h) {
        const st = I.st, t = I.t, g = st.g, P = swayP(h, t);
        K.add(ctx);
        const cc = P(0, 7.6);
        K.glow(ctx, '#ffe6a0', cc[0], cc[1], 6.5 * g, 0.14 * g);
        K.norm(ctx);
        // wood: a dark rim, a pale body, a lit core
        ctx.lineCap = 'round';
        for (let pass = 0; pass < 3; pass++) {
          if (pass === 0) ctx.strokeStyle = '#5a3c1a';
          else if (pass === 1) ctx.strokeStyle = '#ecd096';
          else ctx.strokeStyle = 'rgba(255,250,225,0.9)';
          for (const s of SEG) {
            const f = cl((g - s.t0) / (s.t1 - s.t0 + 1e-6));
            if (f <= 0) continue;
            const a = P(s.x0, s.z0), b = P(lerp(s.x0, s.x1, f), lerp(s.z0, s.z1, f));
            const w = (s.w0 + s.w1) * 0.5;
            ctx.lineWidth = pass === 0 ? w + 0.1 : pass === 1 ? w : w * 0.32;
            ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          }
        }
        // sap: light climbing the branches
        K.add(ctx);
        for (let i = 0; i < SEG.length; i += 3) {
          const s = SEG[i];
          if (g < s.t1) continue;
          const u = (((t * 0.6 - s.t0 * 3) % 1) + 1) % 1, a = P(lerp(s.x0, s.x1, u), lerp(s.z0, s.z1, u));
          K.glow(ctx, '#fff4c8', a[0], a[1], 0.3 + s.w0 * 0.5, 0.55);
        }
        K.norm(ctx);
        // leaves
        ctx.lineWidth = 0.035; ctx.strokeStyle = 'rgba(70,60,20,0.75)';
        for (const l of LEAF) {
          const k = cl((g - l.t) * 8);
          if (k <= 0) continue;
          const p = P(l.x, l.z), s = l.s * k;
          ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(l.rot + Math.sin(t * 2 + l.ph) * 0.25);
          ctx.fillStyle = l.col;
          ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s * 0.62, s, 0); ctx.quadraticCurveTo(0, s * 0.62, -s, 0); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        // the worlds it bears
        for (const f of st.fruits) {
          if (f.gone) continue;
          const k = K.ease(cl((g - f.t) * 5)) * K.ease(f.grow);
          if (k <= 0.02) continue;
          const tp = P(f.x, f.z), p = P(f.x, f.z - 0.55);
          ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 0.035;
          ctx.beginPath(); ctx.moveTo(tp[0], tp[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
          world(ctx, p[0], p[1], 0.27 * k, f.W, t);
        }
      },
      post(ctx, I, h) {
        const st = I.st, t = I.t, g = st.g, P = swayP(h, t);
        if (g <= 0) return;
        K.add(ctx);
        // a shaft of light from above, falling on you
        {
          const fy = BY(h.y, h.z), top = fy - 30, a = 0.035 + 0.02 * st.calm;
          const gg = ctx.createLinearGradient(0, top, 0, fy);
          gg.addColorStop(0, 'rgba(255,240,190,0)'); gg.addColorStop(0.6, A.rgb('#fff0c0', a * 0.7)); gg.addColorStop(1, A.rgb('#fff4d0', a));
          ctx.fillStyle = gg;
          for (let i = 1; i <= 6; i++) {
            const wt = 0.55 * i, wb = 0.3 * i;
            ctx.beginPath(); ctx.moveTo(h.x - wt, top); ctx.lineTo(h.x + wt, top); ctx.lineTo(h.x + wb, fy); ctx.lineTo(h.x - wb, fy); ctx.closePath(); ctx.fill();
          }
          for (const r of st.ray) { const y = BY(h.y, h.z + r.z), k = Math.min(1, r.age * 2) * Math.min(1, r.z); K.glow(ctx, '#fff0b0', h.x + r.x, y, 0.25, 0.7 * k); }
          ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.glow(ctx, '#fff4d0', 0, 0, 2.2, 0.12); ctx.restore();
        }
        // doves of light, round the crown when the tree is up, round you when it is not
        {
          const cc = P(0, 7 * g + 1.5);
          for (let i = 0; i < 3; i++) {
            const a = t * (0.7 + i * 0.12) + i * 2.1, r = 1.8 + g * 2.4 + i * 0.4;
            const x = cc[0] + Math.cos(a) * r, y = cc[1] + Math.sin(a) * r * 0.35 + Math.sin(t * 1.3 + i) * 0.3;
            K.glow(ctx, '#ffd36a', x, y, 1.3, 0.5);
            K.norm(ctx); dove(ctx, x, y, 1.15, t * 9 + i * 2, -Math.sin(a) > 0 ? 1 : -1, 0.97); K.add(ctx);
          }
        }
        for (const l of LEAF) {
          if (!l.glow || g < l.t) continue;
          const p = P(l.x, l.z);
          K.glow(ctx, l.col, p[0], p[1], 0.6, 0.2 * (0.6 + 0.4 * Math.sin(t * 2.4 + l.ph)));
        }
        for (const f of st.fruits) { if (f.gone || g < f.t) continue; const p = P(f.x, f.z - 0.55); K.glow(ctx, f.W[1], p[0], p[1], 0.9 * f.grow, 0.45); }
        K.norm(ctx);
      },
    };
  }

  // =====================================================================
  // NULLBORN — colour is not allowed near you; ink rises where you stand
  // =====================================================================
  {
    const blot = (t, a, R) => R * (1 + 0.045 * Math.sin(a * 5 + t * 1.3) + 0.03 * Math.sin(a * 9 - t * 2.1) + 0.02 * Math.sin(a * 14 + t * 0.7));
    const TEN = [];
    for (let i = 0; i < 7; i++) TEN.push({ a: (i / 7) * TAU + A.hash(i) * 0.5, r: 1.7 + A.hash(i * 3) * 0.9, h: 2.4 + A.hash(i * 5) * 2.6, ph: A.hash(i * 7) * TAU, w: 0.14 + A.hash(i * 9) * 0.1 });
    function zone(ctx, I, h, R) {
      const t = I.t, cx = h.x, cy = BY(h.y, h.z + 1.4);
      ctx.beginPath();
      for (let k = 0; k <= 80; k++) { const a = (k / 80) * TAU, r = blot(t, a, R); const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.78; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.closePath();
    }
    function tendril(ctx, I, h, T, front) {
      const t = I.t, a0 = T.a + t * 0.06;
      const bx = Math.cos(a0) * T.r, by = Math.sin(a0) * T.r;
      if ((by > 0) !== front) return;
      const grow = cl(I.st.age * 0.8 - 0.2);
      const pts = [];
      for (let k = 0; k <= 16; k++) {
        const u = k / 16, z = u * T.h * grow;
        const curl = Math.sin(t * 1.2 + T.ph + u * 4) * u * 0.9;
        pts.push([h.x + bx * (1 + u * 0.3) + curl * -Math.sin(a0), BY(h.y + by * (1 + u * 0.3) + curl * Math.cos(a0) * 0.5, h.z + z), T.w * (1 - u * 0.92)]);
      }
      ctx.beginPath();
      for (let k = 0; k < pts.length; k++) ctx.lineTo(pts[k][0] - pts[k][2], pts[k][1]);
      for (let k = pts.length - 1; k >= 0; k--) ctx.lineTo(pts[k][0] + pts[k][2], pts[k][1]);
      ctx.closePath();
      ctx.fillStyle = '#050505'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 0.03; ctx.stroke();
    }
    function ashUpd(p, dt, I, h) { p.z += p.vz * dt; p.x += Math.sin(p.age * 1.5 + p.sw) * 0.25 * dt; if (p.z < h.z) p.age = p.life; }
    function ashDraw(ctx, p, bx, by, a) {
      ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot);
      ctx.fillStyle = p.sw > Math.PI ? A.rgb('#000000', a * 0.9) : A.rgb('#ffffff', a * 0.9);
      ctx.fillRect(-p.sz, -p.sz * 0.6, p.sz * 2, p.sz * 1.2);
      ctx.restore();
    }
    SIG.nullborn = {
      init(I, st) { st.age = 0; st.pulse = 0; st.next = 4.5; st.ash = 0; st.R = 0; st.trail = []; st.tt = 0; st.still = 0; st.grow = 1; },
      tint() { return { c: [6, 6, 6], k: 1, e: 0, ol: 2.2 }; },
      light() { return { r: 7, c: '#ffffff', f: 0.35 }; },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12;
        st.still = mv ? 0 : st.still + dt;
        // standing still, the colour retreats further; walking, it stays gone behind you
        st.grow += ((mv ? 0.7 : 1) - st.grow) * Math.min(1, dt * (mv ? 1.2 : 3));
        st.age += dt; st.R = (6.4 + 3.4 * st.grow) * K.ease(st.age / 1.4);
        if (mv) { st.tt -= dt; if (st.tt <= 0) { st.tt = 0.22; st.trail.push({ x: h.x, y: h.y, age: 0, ph: Math.random() * 10 }); } }
        for (const p of st.trail) p.age += dt;
        st.trail = st.trail.filter((p) => p.age < 7);
        st.next -= dt;
        if (st.next <= 0) { st.next = 6 + Math.random() * 4; st.pulse = 0.2; }
        st.pulse = Math.max(0, st.pulse - dt);
        st.ash += dt * 10 * I.q;
        while (st.ash > 1) {
          st.ash -= 1;
          const a = Math.random() * TAU, r = Math.random() * 5.5;
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.8, z: h.z + A.rnd(3, 8), vz: -A.rnd(0.4, 0.8), life: A.rnd(3, 5), sz: A.rnd(0.05, 0.1), post: 1, vr: A.rnd(-2, 2), upd: ashUpd, draw: ashDraw });
        }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // ripples of absence
        for (let k = 0; k < 3; k++) {
          const ph = (t * 0.32 + k / 3) % 1, r = 1.6 + ph * 4.4;
          ctx.strokeStyle = A.rgb('#ffffff', (1 - ph) * 0.55); ctx.lineWidth = 0.04;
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
        // the ink pool you stand in
        const R = 1.55 * K.ease(st.age / 0.8);
        ctx.beginPath();
        for (let k = 0; k <= 48; k++) { const a = (k / 48) * TAU, r = blot(t * 1.4, a, R) + (k % 6 === 0 ? 0.3 * Math.max(0, Math.sin(t + k)) : 0); const x = Math.cos(a) * r, y = Math.sin(a) * r; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.closePath();
        ctx.fillStyle = 'rgba(0,0,0,0.88)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.035; ctx.stroke();
        ctx.restore();
      },
      back(ctx, I, h) {
        for (const T of TEN) tendril(ctx, I, h, T, false);
        // a white rim around a black body: the only outline left in the world
        if (h.faces && h.faces.length) {
          facesPath(ctx, h.faces);
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.22; ctx.lineJoin = 'round'; ctx.stroke();
        }
      },
      front(ctx, I, h) { for (const T of TEN) tendril(ctx, I, h, T, true); },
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
    const GROUND = [[[1.1, 0.4], [1.6, 1.1], [2.2, 0.9], [2.4, 1.6]], [[-1.3, -0.2], [-2.0, 0.5], [-1.6, 1.3], [-2.3, 1.9], [-1.9, 2.3]], [[0.2, -1.4], [0.9, -2.0], [0.4, -2.5], [-0.5, -2.2]]];
    // the court's star chart, unrolled on the ground once you sit: constellations round the throne
    const CR = 10.2, CONS = [];
    {
      const rr = K.rng(7171);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU + rr() * 0.3, r = 5.6 + rr() * 2.6, n = 4 + ((rr() * 3) | 0), pts = [];
        let x = Math.cos(a) * r, y = Math.sin(a) * r;
        for (let j = 0; j < n; j++) { pts.push([x, y, 0.05 + rr() * 0.07]); const b = rr() * TAU; x += Math.cos(b) * (0.6 + rr() * 0.7); y += Math.sin(b) * (0.6 + rr() * 0.7); }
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
    function throne(ctx, I, h, front) {
      const st = I.st, P = st.P, t = I.t;
      if (!P) return;
      const fr = (ly) => (ly > 0.55) === front;
      // star-glass panes
      for (const F of [BACK, SEAT]) {
        let e = 1, ly = 0;
        for (const i of F) { e = Math.min(e, P[i].e); ly += P[i].ly; }
        ly /= F.length;
        if (e < 0.6 || !fr(ly)) continue;
        const a = (e - 0.6) / 0.4;
        ctx.beginPath(); F.forEach((i, k) => (k ? ctx.lineTo(P[i].x, P[i].y) : ctx.moveTo(P[i].x, P[i].y))); ctx.closePath();
        const top = P[18].y, bot = P[4].y;
        const g = ctx.createLinearGradient(0, top, 0, bot);
        g.addColorStop(0, A.rgb('#4a5ac8', 0.5 * a)); g.addColorStop(1, A.rgb('#0c1440', 0.78 * a));
        ctx.fillStyle = F === BACK ? g : A.rgb('#141c58', 0.6 * a); ctx.fill();
        if (F === BACK) {
          ctx.save(); ctx.clip();
          const x0 = Math.min(P[12].x, P[13].x), x1 = Math.max(P[12].x, P[13].x);
          for (let k = 0; k < 46; k++) {
            const x = x0 + (x1 - x0) * A.hash(k * 1.9), y = top + (bot - top) * A.hash(k * 3.7), s = 0.025 + A.hash(k * 7.3) * 0.03;
            ctx.fillStyle = A.rgb(k % 5 ? '#ffffff' : '#ffd86a', a * (0.45 + 0.45 * Math.sin(t * 2 + k)));
            ctx.fillRect(x - s, y - s, s * 2, s * 2);
          }
          ctx.restore();
        }
      }
      // the lines of the figure
      ctx.lineCap = 'round';
      for (const [a, b] of E) {
        const pa = P[a], pb = P[b], e = Math.min(pa.e, pb.e);
        if (e < 0.05 || !fr((pa.ly + pb.ly) / 2)) continue;
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y);
        ctx.strokeStyle = A.rgb('#1a2470', 0.55 * e); ctx.lineWidth = 0.15; ctx.stroke();
        ctx.strokeStyle = A.rgb('#e6edff', 0.95 * e); ctx.lineWidth = 0.05; ctx.stroke();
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
    }
    SIG.astralthrone = {
      plateZ: 17.6,
      view: { k: 0.54, y: -4.8 },
      init(I, st) { st.sit = 0; st.still = 0; st.ty = Math.PI / 2; st.dust = 0; st.chart = 0; st.fall = 0; st.lands = []; },
      tint() { return { c: [180, 196, 255], k: 0.35, e: 0.25 }; },
      light() { return { r: 10, c: '#9ab4ff', f: 0.85 }; },
      pose(I) {
        const s = K.ease(I.st.sit || 0);
        if (s < 0.02) return null;
        return { legL: 1.45 * s, legR: 1.45 * s, armL: 0.5 * s, armR: 0.5 * s, dz: (0.42 + Math.sin(I.t * 1.3) * 0.04) * s };
      },
      update(I, dt, h) {
        const st = I.st, t = I.t;
        st.still = h.moving > 0.12 ? 0 : st.still + dt;
        const target = st.still > 0.45 ? 1 : 0;
        st.sit = target ? Math.min(1, st.sit + dt * 0.75) : Math.max(0, st.sit - dt * 3.5);
        st.ty = h.yaw === undefined ? Math.PI / 2 : h.yaw;
        const yw = st.ty, rx = Math.sin(yw), ry = -Math.cos(yw), fx = Math.cos(yw), fy = Math.sin(yw);
        st.P = N.map((n, i) => {
          const tx = n[0] * 1.1 * rx + n[1] * fx, ty = n[0] * 1.1 * ry + n[1] * fy, tz = n[2] * (n[2] > 2 ? 1.32 : 1);
          const a = i * 2.39996 + t * (0.5 + (i % 3) * 0.15), r = 2.4 + A.hash(i * 3.3) * 1.8, z = 1 + A.hash(i * 5.7) * 6.5;
          const e = K.ease(cl(st.sit * 1.7 - (i / N.length) * 0.7));
          const x = lerp(Math.cos(a) * r, tx, e), y = lerp(Math.sin(a) * r * 0.8, ty, e), zz = lerp(z, tz, e);
          return { x: h.x + x, y: BY(h.y + y, h.z + zz), ly: y, e };
        });
        // the chart unrolls once you are seated, and the sky sends stars down to it
        st.chart = st.sit > 0.9 ? Math.min(1, st.chart + dt * 0.4) : Math.max(0, st.chart - dt * 1.6);
        for (const l of st.lands) l.age += dt;
        st.lands = st.lands.filter((l) => l.age < 1.2);
        if (st.chart > 0.2) {
          st.fall += dt * 2.2;
          while (st.fall > 1) {
            st.fall -= 1;
            const c = CONS[(Math.random() * CONS.length) | 0], pt = c.pts[(Math.random() * c.pts.length) | 0], dx = Math.random() < 0.5 ? -1 : 1;
            const ra = -t * 0.025, ox = pt[0] * Math.cos(ra) - pt[1] * Math.sin(ra), oy = pt[0] * Math.sin(ra) + pt[1] * Math.cos(ra), tx = h.x + ox, ty = h.y + oy;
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
        g.addColorStop(0, 'rgba(14,20,58,0.6)'); g.addColorStop(0.8, 'rgba(14,20,58,0.42)'); g.addColorStop(1, 'rgba(14,20,58,0)');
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
          K.glow(ctx, big ? '#ffd86a' : '#9ab4ff', p.x, p.y, big ? 1.5 * big * 0.6 : 0.6, big ? 0.65 : 0.4);
        }
        K.norm(ctx);
      },
    };
    function dustDraw(ctx, p, bx, by, a) { K.glow(ctx, '#c8d6ff', bx, by, p.sz * 4, a * 0.8); }
  }

  // =====================================================================
  // PARADISE LOST — feathered wings burning from the tips inward, a halo that no longer
  // closes. Heaven's light keeps reaching down for you; your wings beat it back in a ring of
  // fire. Wherever you stop, you land: a crater, and cracks of fire spreading out from it.
  // =====================================================================
  {
    const WS = 1.0, WV = 1.6, PER = 9, PUSH = 5, BEAT = 6.2; // wing scale; extra height so the wings read from above
    const FEA = [];
    {
      const bone = [[0, 0], [1.2, 1.9], [2.3, 3.3], [3.8, 3.7]];
      const on = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
      const along = (k) => (k < 0.4 ? on(bone[0], bone[1], k / 0.4) : k < 0.75 ? on(bone[1], bone[2], (k - 0.4) / 0.35) : on(bone[2], bone[3], (k - 0.75) / 0.25));
      for (let i = 0; i < 6; i++) { const k = i / 5; FEA.push({ b: on(bone[0], bone[1], 0.25 + k * 0.75), a: lerp(-1.92, -1.75, k), L: lerp(1.9, 2.6, k), W: 0.34, ch: 0.25, i }); }
      for (let i = 0; i < 10; i++) { const k = i / 9; FEA.push({ b: on(bone[1], bone[2], k), a: lerp(-1.75, -1.5, k), L: lerp(2.9, 3.2, k), W: 0.36, ch: lerp(0.3, 0.55, k), i: i + 6 }); }
      for (let i = 9; i >= 0; i--) { const k = i / 9; FEA.push({ b: on(bone[2], bone[3], k), a: lerp(-1.45, -0.5, k), L: lerp(3.2, 4.2, k), W: 0.34, ch: lerp(0.6, 1, k), i: i + 16, prim: 1 }); }
      for (let i = 0; i < 16; i++) { const k = i / 15; FEA.push({ b: along(k), a: lerp(-1.8, -0.8, k), L: lerp(1.1, 1.6, k), W: 0.3, ch: 0.1 + k * 0.3, i: i + 26 }); }
      for (let i = 0; i < 14; i++) { const k = i / 13, b = along(k); FEA.push({ b: [b[0], b[1] + 0.05], a: lerp(-1.7, -0.6, k), L: 0.7, W: 0.28, ch: 0.04, i: i + 42 }); }
      for (const f of FEA) f.tip = [f.b[0] + Math.cos(f.a) * f.L * 0.95, f.b[1] + Math.sin(f.a) * f.L * 0.95];
    }
    const BURN = FEA.filter((f) => f.ch > 0.5);
    const CRACKS = [];
    {
      const rr = K.rng(4242);
      const crack = (a, r, L, w) => {
        const pts = [[Math.cos(a) * r, Math.sin(a) * r, r]];
        while (r < L) {
          r += 0.35 + rr() * 0.3; a += (rr() - 0.5) * 0.3 / (1 + r * 0.1); pts.push([Math.cos(a) * r, Math.sin(a) * r, r]);
          if (w > 0.07 && rr() < 0.09) crack(a + (rr() < 0.5 ? -1 : 1) * (0.25 + rr() * 0.3), r, r + 1.5 + rr() * 2.5, w * 0.6);
        }
        pts.ph = rr() * TAU; pts.w = w;
        CRACKS.push(pts);
      };
      for (let i = 0; i < 14; i++) crack((i / 14) * TAU + rr() * 0.3, 0.9, 4.5 + rr() * 5, 0.15);
    }
    // wings: a slow breath, folding in as the light presses, then one great beat
    const flapAt = (t, ct) => Math.sin(t * 1.2) * 0.05 - 0.14 * K.ease((ct - PUSH) / (BEAT - PUSH)) * (ct < BEAT ? 1 : 0) + (ct >= BEAT ? Math.sin(Math.min(1, (ct - BEAT) / 0.8) * Math.PI) * 0.5 : 0);
    // wing space (u outward, v up) → the wing's plane on your back, which turns with you
    const wplane = (h, sd) => K.wingPlane(h, sd, h.z + 3.45, { sweep: 0.22, v: WV, back: 0.45, spread: 0.45 });
    const wingM = (ctx, h, sd, fl) => {
      const W = wplane(h, sd);
      ctx.transform(...W.m); ctx.scale(WS, WS); ctx.rotate(fl);
      return W;
    };
    const wpt = (h, sd, fl, u, v) => {
      const W = wplane(h, sd), c = Math.cos(fl), s = Math.sin(fl), uu = (u * c - v * s) * WS, vv = (u * s + v * c) * WS;
      const y = W.y0 + W.oy * uu, z = h.z + 3.45 + WV * vv;
      return { x: W.x0 + W.ox * uu, sy: BY(y, z), y, z };
    };
    function feather(ctx, f, t) {
      const L = f.L, W = f.W, ch = f.ch;
      ctx.save(); ctx.translate(f.b[0], f.b[1]); ctx.rotate(f.a + Math.sin(t * 1.7 + f.i) * 0.015);
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(L * 0.3, -W * 0.55, L * 0.85, -W * 0.5, L, 0);
      ctx.bezierCurveTo(L * 0.85, W * 0.75, L * 0.3, W * 0.8, 0, 0);
      const a1 = 1 - 0.5 * ch, a2 = Math.min(0.995, a1 + 0.2);
      const g = ctx.createLinearGradient(0, 0, L, 0);
      g.addColorStop(0, '#fffaf0'); g.addColorStop(a1 * 0.7, '#f6e2b4'); g.addColorStop(a1, '#b27446'); g.addColorStop(a2, '#2a1810'); g.addColorStop(1, '#120a06');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(60,36,22,0.85)'; ctx.lineWidth = 0.035; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,250,235,0.7)'; ctx.lineWidth = 0.025;
      ctx.beginPath(); ctx.moveTo(0.05, 0); ctx.lineTo(L * 0.9, 0); ctx.stroke();
      ctx.restore();
    }
    function wing(ctx, I, h, sd, front) {
      const t = I.t, fl = I.st.fl || 0;
      if (wplane(h, sd).front !== front) return;
      ctx.save(); wingM(ctx, h, sd, fl);
      for (const f of FEA) feather(ctx, f, t);
      // embers smouldering in the charred tips
      K.add(ctx);
      for (const f of BURN) K.glow(ctx, '#ff6a1a', f.tip[0], f.tip[1], 0.55, 0.45 + 0.35 * Math.sin(t * 5 + f.i * 1.3));
      K.norm(ctx);
      ctx.restore();
    }
    function flameShape(ctx, x, y, w, hg, sw) {
      ctx.beginPath(); ctx.moveTo(x - w, y);
      ctx.quadraticCurveTo(x - w * 1.1, y - hg * 0.55, x + sw, y - hg);
      ctx.quadraticCurveTo(x + w * 1.1, y - hg * 0.55, x + w, y);
      ctx.quadraticCurveTo(x, y + w * 0.8, x - w, y);
      ctx.closePath();
    }
    function halo(ctx, I, h, front) {
      const t = I.t, st = I.st;
      const cx = h.x + 0.1, cy = BY(h.y, h.z + 5.05 + Math.sin(t * 1.1) * 0.06);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.22);
      const segs = front ? [[1.05, Math.PI]] : [[Math.PI, TAU + 0.28]];
      ctx.lineCap = 'butt';
      for (const [a0, a1] of segs) {
        ctx.strokeStyle = '#4a3410'; ctx.lineWidth = 0.18; ctx.beginPath(); ctx.ellipse(0, 0, 0.95, 0.32, 0, a0, a1); ctx.stroke();
        ctx.strokeStyle = A.rgb('#ffd56a', 0.5 + 0.5 * st.hf); ctx.lineWidth = 0.1; ctx.beginPath(); ctx.ellipse(0, 0, 0.95, 0.32, 0, a0, a1); ctx.stroke();
      }
      if (front) {
        // the piece that broke off, hanging below
        ctx.save(); ctx.translate(0.72, 0.95 + Math.sin(t * 0.9) * 0.08); ctx.rotate(0.5 + Math.sin(t * 0.7) * 0.35);
        ctx.strokeStyle = '#4a3410'; ctx.lineWidth = 0.17; ctx.beginPath(); ctx.ellipse(-0.6, -0.2, 0.95, 0.32, 0, 0.35, 0.95); ctx.stroke();
        ctx.strokeStyle = A.rgb('#ffd56a', 0.35 + 0.4 * st.hf); ctx.lineWidth = 0.09; ctx.beginPath(); ctx.ellipse(-0.6, -0.2, 0.95, 0.32, 0, 0.35, 0.95); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
    function featherUpd(p, dt, I, h) { p.z -= 0.9 * dt; p.x += Math.sin(p.age * 2 + p.sw) * 0.7 * dt; p.rot = Math.sin(p.age * 2.2 + p.sw) * 0.9 + p.r0; if (p.z < h.z) { p.age = p.life; I.st.burns.push({ x: p.x, y: p.y, age: 0, rot: p.rot, s: p.sz }); } }
    function goldDraw(ctx, p, bx, by, a) { K.glow(ctx, '#ffe08a', bx, by, p.sz * 3, a); ctx.fillStyle = A.rgb('#ffffff', a); ctx.fillRect(bx - p.sz * 0.3, by - p.sz * 0.3, p.sz * 0.6, p.sz * 0.6); }
    function blastUpd(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; }
    function dustUpd(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
    function featherDraw(ctx, p, bx, by, a, k) {
      const L = p.sz * (1 - k * 0.85), W = p.sz * 0.28;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot);
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(L * 0.3, -W, L * 0.8, -W, L, 0); ctx.bezierCurveTo(L * 0.8, W * 1.2, L * 0.3, W * 1.2, 0, 0);
      ctx.fillStyle = A.rgb(A.mix('#f6e8c8', '#2a1810', k), a); ctx.fill();
      ctx.strokeStyle = A.rgb('#3a2418', a * 0.8); ctx.lineWidth = 0.02; ctx.stroke();
      K.add(ctx); K.glow(ctx, '#ff7a1a', L, 0, 0.28, a * 0.9); K.norm(ctx);
      ctx.restore();
    }
    function emberUpd(p, dt) { p.z += p.vz * dt; p.x += p.vx * dt + Math.sin(p.age * 6 + p.sw) * 0.4 * dt; }
    function emberDraw(ctx, p, bx, by, a, k) { K.glow(ctx, k < 0.4 ? '#ffd36a' : '#ff5a14', bx, by, p.sz * 3, a); }
    function smokeUpd(p, dt) { p.z += 0.9 * dt; p.x += Math.sin(p.age + p.sw) * 0.3 * dt; }
    function smokeDraw(ctx, p, bx, by, a, k) { ctx.fillStyle = A.rgb('#3a2e2a', a * 0.28 * (1 - k)); ctx.beginPath(); ctx.arc(bx, by, p.sz * (0.6 + k * 1.6), 0, TAU); ctx.fill(); }

    SIG.paradiselost = {
      plateZ: 14.5,
      view: { k: 0.52, y: -4.4 },
      init(I, st) { st.ember = 0; st.fall = 0.4; st.smoke = 0; st.hf = 1; st.ct = 1.5; st.fl = 0; st.craters = []; st.burns = []; st.blasts = []; st.still = 0; st.spk = 0; },
      tint() { return { c: [74, 54, 44], k: 0.5, e: 0.12 }; },
      light() { return { r: 11, c: '#ff8a3a', f: 0.95 }; },
      update(I, dt, h) {
        const st = I.st, t = I.t, mv = (h.moving || 0) > 0.12;
        st.hf = A.noise1(t * 6) > 0.28 ? 1 : 0.15;
        const prev = st.ct;
        st.ct = (st.ct + dt) % PER;
        const ct = st.ct;
        st.fl = flapAt(t, ct);
        const fl = st.fl;
        // heaven's light: creeping back, pressing down, then thrown off by the beat
        st.beam = ct < BEAT ? Math.min(1, 0.15 + 0.85 * Math.pow(ct / PUSH, 2)) : Math.max(0, 1 - (ct - BEAT) * 3);
        if (prev < BEAT && ct >= BEAT) {
          st.blasts.push({ x: h.x, y: h.y, age: 0 });
          for (let i = 0; i < 40; i++) { const a = Math.random() * TAU; I.add({ x: h.x + Math.cos(a) * 0.4, y: h.y + Math.sin(a) * 0.3, z: h.z + 5.6, vz: A.rnd(2, 6), vx: Math.cos(a) * A.rnd(1, 3.5), life: A.rnd(0.6, 1.2), sz: A.rnd(0.06, 0.12), add: 1, post: 1, upd: emberUpd, draw: goldDraw }); }
          for (let i = 0; i < 30; i++) { const a = Math.random() * TAU, sp = A.rnd(4, 9); I.add({ x: h.x, y: h.y, z: h.z + 0.4, vx: Math.cos(a) * sp, vz: A.rnd(0.5, 2), life: A.rnd(0.6, 1.1), sz: A.rnd(0.07, 0.13), add: 1, post: 1, vy: Math.sin(a) * sp, upd: blastUpd, draw: emberDraw }); }
        }
        for (const b of st.blasts) b.age += dt;
        st.blasts = st.blasts.filter((b) => b.age < 1.4);
        // sparks where the light meets the halo and cannot pass
        if (st.beam > 0.25 && ct < BEAT) {
          st.spk += dt * 22 * st.beam * I.q;
          while (st.spk > 1) { st.spk -= 1; const a = Math.random() * TAU; I.add({ x: h.x + Math.cos(a) * 0.6, y: h.y + Math.sin(a) * 0.2, z: h.z + 5.4, vz: A.rnd(-0.5, 1.5), vx: Math.cos(a) * A.rnd(0.8, 2.2), life: A.rnd(0.3, 0.6), sz: A.rnd(0.04, 0.08), add: 1, post: 1, upd: emberUpd, draw: goldDraw }); }
        }
        // stop, and you land: a crater where you stand, cracks spreading the longer you stay
        st.still = mv ? 0 : st.still + dt;
        let cur = st.craters.find((c) => !c.left);
        if (cur && mv && Math.hypot(cur.x - h.x, cur.y - h.y) > 1.5) { cur.left = true; cur = null; }
        if (!cur && st.still > 0.1) {
          cur = { x: h.x, y: h.y, grow: 0, cool: 0, left: false };
          st.craters.push(cur);
          for (let i = 0; i < 16; i++) { const a = Math.random() * TAU, sp = A.rnd(1.5, 4); I.add({ x: h.x, y: h.y, z: h.z + 0.2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: A.rnd(0.5, 1.5), life: A.rnd(0.6, 1), sz: A.rnd(0.35, 0.6), upd: dustUpd, draw: smokeDraw }); }
        }
        for (const c of st.craters) { if (c.left) c.cool += dt; else c.grow += dt; }
        st.craters = st.craters.filter((c) => c.cool < 7);
        // the ground where the cracks run breathes out embers
        for (const c of st.craters) {
          if (c.cool > 3 || Math.random() > dt * 10 * I.q) continue;
          const cr = CRACKS[(Math.random() * CRACKS.length) | 0], reach = Math.min(10, 4.5 + c.grow * 7), pt = cr[(Math.random() * cr.length) | 0];
          if (pt[2] > reach) continue;
          I.add({ x: c.x + pt[0], y: c.y + pt[1], z: h.z, vz: A.rnd(0.8, 2), vx: A.rnd(-0.2, 0.2), life: A.rnd(0.8, 1.6), sz: A.rnd(0.05, 0.09), add: 1, post: 1, upd: emberUpd, draw: emberDraw });
        }
        for (const b of st.burns) b.age += dt;
        st.burns = st.burns.filter((b) => b.age < 7);
        st.ember += dt * 34 * I.q;
        while (st.ember > 1) {
          st.ember -= 1;
          const f = BURN[(Math.random() * BURN.length) | 0], sd = Math.random() < 0.5 ? -1 : 1, p = wpt(h, sd, fl, f.tip[0], f.tip[1]);
          I.add({ x: p.x, y: p.y, z: p.z, vz: A.rnd(1, 2.4), vx: A.rnd(-0.3, 0.3), life: A.rnd(0.8, 1.6), sz: A.rnd(0.05, 0.1), add: 1, post: 1, upd: emberUpd, draw: emberDraw });
        }
        st.smoke += dt * 7 * I.q;
        while (st.smoke > 1) {
          st.smoke -= 1;
          const f = BURN[(Math.random() * BURN.length) | 0], sd = Math.random() < 0.5 ? -1 : 1, p = wpt(h, sd, fl, f.tip[0], f.tip[1]);
          I.add({ x: p.x, y: p.y - 0.05, z: p.z, life: A.rnd(1.6, 2.6), sz: A.rnd(0.3, 0.5), upd: smokeUpd, draw: smokeDraw });
        }
        st.fall -= dt;
        if (st.fall <= 0) {
          st.fall = (mv ? 0.25 : 0.5) + Math.random() * 0.4;
          const f = FEA[(Math.random() * 42) | 0], sd = Math.random() < 0.5 ? -1 : 1, p = wpt(h, sd, fl, f.tip[0], f.tip[1]);
          I.add({ x: p.x, y: p.y + 0.02, z: p.z, life: A.rnd(2.8, 4), sz: A.rnd(0.45, 0.7), r0: Math.random() * TAU, upd: featherUpd, draw: featherDraw });
        }
      },
      ground(ctx, I, h) {
        const t = I.t, st = I.st;
        // craters where you came down, glowing, then cooling once you leave
        for (const c of st.craters) {
          const land = K.ease(c.grow / 0.35 + (c.left ? 1 : 0)), heat = c.left ? Math.max(0, 1 - c.cool / 4) : 1, fade = c.cool > 5 ? 1 - (c.cool - 5) / 2 : 1;
          const reach = Math.min(10, 4.5 + c.grow * 7), R0 = 3.4 + Math.min(1.5, c.grow * 0.3);
          ctx.save(); K.ground(ctx, c.x, c.y, h.z);
          const g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, R0 * 1.4);
          g.addColorStop(0, A.rgb('#140a06', 0.8 * fade)); g.addColorStop(0.5, A.rgb('#28160c', 0.5 * fade)); g.addColorStop(0.8, A.rgb('#463228', 0.25 * fade)); g.addColorStop(1, 'rgba(70,50,40,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R0 * 1.4 * land, 0, TAU); ctx.fill();
          ctx.strokeStyle = A.rgb('#5a504a', 0.35 * fade); ctx.lineWidth = 0.45;
          ctx.beginPath(); ctx.arc(0, 0, R0 * land, 0, TAU); ctx.stroke();
          ctx.lineJoin = 'round'; ctx.lineCap = 'round';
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
          if (heat > 0) { K.add(ctx); K.glow(ctx, '#ff6a1a', 0, 0, R0 * 1.1, 0.35 * heat); K.norm(ctx); }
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
          const k = b.age / 1.4, r = 1 + (1 - Math.pow(1 - Math.min(1, b.age / 0.9), 2)) * 9.5, a = (1 - k) * (1 - k);
          ctx.save(); K.ground(ctx, b.x, b.y, h.z); K.add(ctx);
          ctx.strokeStyle = A.rgb('#ff5a14', 0.6 * a); ctx.lineWidth = 0.9 * (1 - k) + 0.1; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
          ctx.strokeStyle = A.rgb('#ffd36a', 0.8 * a); ctx.lineWidth = 0.15; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
          ctx.restore();
          K.add(ctx);
          for (let i = 0; i < 48; i++) {
            const an = (i / 48) * TAU, x = b.x + Math.cos(an) * r, y = BY(b.y + Math.sin(an) * r, h.z), n = A.noise1(i * 1.7 + b.age * 9);
            ctx.fillStyle = A.rgb('#ff6a1a', 0.55 * a); flameShape(ctx, x, y, 0.22, (0.6 + 0.7 * n) * (1 - k * 0.5), Math.sin(i + b.age * 10) * 0.1); ctx.fill();
            ctx.fillStyle = A.rgb('#ffe08a', 0.6 * a); flameShape(ctx, x, y, 0.1, (0.3 + 0.35 * n) * (1 - k * 0.5), 0); ctx.fill();
          }
          K.norm(ctx);
        }
      },
      back(ctx, I, h) {
        wing(ctx, I, h, -1, false); wing(ctx, I, h, 1, false);
        halo(ctx, I, h, false);
      },
      front(ctx, I, h) { wing(ctx, I, h, -1, true); wing(ctx, I, h, 1, true); halo(ctx, I, h, true); },
      post(ctx, I, h) {
        const t = I.t, st = I.st, fl = st.fl || 0;
        // heaven's light, reaching down for you and stopped at your halo
        const op = st.beam || 0, bw = 0.7 + 0.5 * op;
        const top = BY(h.y, h.z + 40), bot = BY(h.y, h.z + 5.6);
        K.add(ctx);
        if (op > 0.01) {
          for (let i = 1; i <= 4; i++) {
            const bg = ctx.createLinearGradient(0, top, 0, bot);
            bg.addColorStop(0, 'rgba(255,248,225,0)'); bg.addColorStop(0.7, A.rgb('#fff4d0', 0.05 * op)); bg.addColorStop(1, A.rgb('#fff8e1', 0.12 * op));
            ctx.fillStyle = bg;
            const w = bw * i * 0.5;
            ctx.beginPath(); ctx.moveTo(h.x - w * 1.8, top); ctx.lineTo(h.x + w * 1.8, top); ctx.lineTo(h.x + w, bot); ctx.lineTo(h.x - w, bot); ctx.closePath(); ctx.fill();
          }
          // where it meets you it spreads like light on glass
          ctx.save(); ctx.translate(h.x, bot); ctx.scale(1, 0.32);
          K.glow(ctx, '#fff0c0', 0, 0, 2.2 + op * 1.4, 0.55 * op);
          ctx.restore();
          ctx.fillStyle = A.rgb('#ffffff', 0.5 * op); ctx.fillRect(h.x - (1.4 + op), bot - 0.03, (1.4 + op) * 2, 0.06);
        }
        // the beat: a flash of fire off the wings
        if (st.ct >= BEAT && st.ct < BEAT + 0.6) { const k = (st.ct - BEAT) / 0.6; K.glow(ctx, '#ff8a3a', h.x, BY(h.y, h.z + 3.4), 4 + k * 8, 0.5 * (1 - k)); }
        // fire along the burning edges
        for (const sd of [-1, 1]) {
          for (const f of BURN) {
            const p = wpt(h, sd, fl, f.tip[0], f.tip[1]);
            const n = A.noise1(t * 5 + f.i * 3.1 + sd * 7), hg = (0.35 + 0.5 * n) * (0.6 + f.ch * 0.6), sw = Math.sin(t * 7 + f.i) * 0.12;
            ctx.fillStyle = 'rgba(255,90,20,0.55)'; flameShape(ctx, p.x, p.sy + 0.05, 0.16, hg, sw); ctx.fill();
            ctx.fillStyle = 'rgba(255,211,106,0.7)'; flameShape(ctx, p.x, p.sy + 0.03, 0.08, hg * 0.55, sw * 0.6); ctx.fill();
          }
        }
        K.glow(ctx, '#ffd56a', h.x + 0.1, BY(h.y, h.z + 5.05), 1.3, 0.35 * st.hf);
        K.norm(ctx);
      },
    };
  }
})();
