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
  // CHRONOS — a clockwork of brass gears turns behind you, every tooth meshed, moving one tick
  // a second; a pendulum swings under it and an hourglass runs over your head. The ground is an
  // astrolabe of rings that click round at their own rates. Walk and your past selves follow a
  // step behind in sepia. On the hour the hourglass flips and the whole works runs backward.
  // =====================================================================
  {
    const PER = 8;
    const GEARS = [[0, 0, 1.6, 1], [2.35, -0.6, 0.95, -1], [-2.5, 0.5, 1.1, -1], [2.87, -1.93, 0.6, 1], [-3.19, -1.02, 0.7, 1]];
    function gear(ctx, x, y, R, rot, hi) {
      const n = Math.round(R * 10), P = new Path2D();
      for (let k = 0; k < n; k++) {
        const a = rot + (k / n) * TAU, w = (TAU / n) * 0.25;
        const pts = [[a - w * 1.4, R - 0.17], [a - w, R + 0.04], [a + w, R + 0.04], [a + w * 1.4, R - 0.17]];
        for (let q = 0; q < 4; q++) { const px = x + Math.cos(pts[q][0]) * pts[q][1], py = y + Math.sin(pts[q][0]) * pts[q][1]; (k === 0 && q === 0) ? P.moveTo(px, py) : P.lineTo(px, py); }
      }
      P.closePath();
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
    function works(ctx, I, h) {
      const st = I.st, gx = h.x + 0.3, gy = BY(h.y - 1.6, h.z + 4.8), th = st.th;
      // the pendulum, from the big gear's hub
      const sw = Math.sin(st.pt * Math.PI) * 0.32, L = 4.6, bx = gx + Math.sin(sw) * L, by = gy + Math.cos(sw) * L;
      ctx.strokeStyle = '#a8843a'; ctx.lineWidth = 0.1; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(bx, by); ctx.stroke();
      const bg = ctx.createRadialGradient(bx - 0.15, by - 0.15, 0, bx, by, 0.6); bg.addColorStop(0, '#fff0b0'); bg.addColorStop(1, '#a8843a');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, 0.55, 0, TAU); ctx.fill(); ctx.strokeStyle = '#6a5020'; ctx.lineWidth = 0.04; ctx.stroke();
      for (let i = 0; i < GEARS.length; i++) { const [dx, dy, R, dir] = GEARS[i]; gear(ctx, gx + dx, gy + dy, R, (dir * th * 1.6) / R + i * 0.3, i === 0); }
      K.add(ctx); K.glow(ctx, '#ffe8a0', gx, gy, 2.4, 0.25); K.norm(ctx);
    }
    function hourglass(ctx, I, h) {
      const st = I.st, t = I.t, x = h.x, y = BY(h.y + 0.2, h.z + 5.5), fl = st.flip, sand = st.sand;
      ctx.save(); ctx.translate(x, y); ctx.rotate(fl * Math.PI); ctx.scale(1.3, 1.3);
      const W = 0.42, H = 0.62;
      // glass
      ctx.fillStyle = 'rgba(220,240,255,0.35)'; ctx.beginPath(); ctx.moveTo(-W, -H); ctx.quadraticCurveTo(-W, -0.1, -0.05, 0); ctx.quadraticCurveTo(-W, 0.1, -W, H); ctx.lineTo(W, H); ctx.quadraticCurveTo(W, 0.1, 0.05, 0); ctx.quadraticCurveTo(W, -0.1, W, -H); ctx.closePath(); ctx.fill();
      // sand: the bulb that ends up on top after this hour's flip runs out into the other one
      const uTop = (st.fl0 + 1) % 2 === 0, f = uTop ? 1 : -1, top = 1 - sand, bot = sand;
      ctx.fillStyle = '#ffd890';
      if (top > 0.02) { const yy = -H * top * 0.9 * f; ctx.beginPath(); ctx.moveTo(-W * 0.9 * (0.3 + 0.7 * top), yy); ctx.quadraticCurveTo(-W * 0.5, -0.08 * f, -0.04, -0.02 * f); ctx.lineTo(0.04, -0.02 * f); ctx.quadraticCurveTo(W * 0.5, -0.08 * f, W * 0.9 * (0.3 + 0.7 * top), yy); ctx.closePath(); ctx.fill(); }
      if (bot > 0.02) { ctx.beginPath(); ctx.moveTo(-W * 0.95, H * f); ctx.quadraticCurveTo(0, (H - bot * H * 1.4) * f, W * 0.95, H * f); ctx.closePath(); ctx.fill(); }
      if (top > 0.02 && bot > 0.001 && st.ct > 0.7) { const l = H - bot * H * 0.7; ctx.fillRect(-0.015, f > 0 ? 0 : -l, 0.03, l); }
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(-W * 0.7, -H * 0.8); ctx.quadraticCurveTo(-W * 0.6, -0.2, -0.1, -0.05); ctx.stroke();
      // frame
      ctx.fillStyle = '#a8843a'; ctx.fillRect(-W - 0.12, -H - 0.12, (W + 0.12) * 2, 0.12); ctx.fillRect(-W - 0.12, H, (W + 0.12) * 2, 0.12);
      ctx.fillStyle = '#e8c870'; ctx.fillRect(-W - 0.08, -H - 0.1, 0.06, H * 2 + 0.2); ctx.fillRect(W + 0.02, -H - 0.1, 0.06, H * 2 + 0.2);
      ctx.restore();
      K.add(ctx); K.glow(ctx, '#ffe8a0', x, y, 1.1, 0.35); K.norm(ctx);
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
    SIG.chronos = {
      plateZ: 11.4,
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
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.fillStyle = 'rgba(60,44,20,0.35)'; ctx.beginPath(); ctx.arc(0, 0, 4.4, 0, TAU); ctx.fill();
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
      back(ctx, I, h) { works(ctx, I, h); echoes(ctx, I, h); },
      front(ctx, I, h) { hourglass(ctx, I, h); },
    };
  }

  // =====================================================================
  // VERDANT MONARCH — antlers of living branch grow from your head, in leaf and pink blossom,
  // and a cape of leaves hangs from your shoulders. Ferns stand round you on a ring of moss,
  // mushrooms between them, and butterflies keep you company. Every so often the forest
  // blooms: every branch flowers at once and petals go up round you.
  // =====================================================================
  {
    const PER = 9, LEAF = '#5aff7a', PINK = '#ff7ab8';
    // the antlers, worked out once
    const SEG = [], LV = [], BL = [];
    function grow(x, y, a, len, d) {
      const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
      SEG.push([x, y, x1, y1, d]);
      if (d === 0) { BL.push([x1, y1]); return; }
      LV.push([x + (x1 - x) * 0.6, y + (y1 - y) * 0.6, a + (d % 2 ? 0.9 : -0.9)]);
      grow(x1, y1, a - 0.42, len * 0.74, d - 1);
      grow(x1, y1, a + 0.36, len * 0.7, d - 1);
    }
    for (const sd of [-1, 1]) grow(sd * 0.22, 0, -Math.PI / 2 + sd * 0.55, 0.95, 4);
    for (const s of SEG) if (s[4] === 1) LV.push([s[2], s[3], Math.atan2(s[3] - s[1], s[2] - s[0]) + 1]);
    const FERN = [];
    for (let i = 0; i < 10; i++) FERN.push({ a: (i / 10) * TAU + 0.3, r: 3.4 + A.hash(i * 3) * 0.5, h: 2.0 + A.hash(i * 7) * 0.8 });
    const MUSH = [];
    for (let i = 0; i < 7; i++) MUSH.push({ a: (i / 7) * TAU + 0.7, r: 2.4 + A.hash(i * 5) * 1.6, s: 0.6 + A.hash(i * 9) * 0.5 });
    function antlers(ctx, I, h) {
      const st = I.st, t = I.t, b = st.bloom, sw = Math.sin(t * 0.9) * 0.04;
      const [hx, hy] = bodyPt(h, 0, 0, 4.25);
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(sw); ctx.scale(1.65, 1.65);
      ctx.lineCap = 'round';
      for (let d = 4; d >= 0; d--) {
        ctx.strokeStyle = d > 2 ? '#6a4a2a' : '#8a6a3a'; ctx.lineWidth = 0.05 + d * 0.035;
        ctx.beginPath(); for (const s of SEG) if (s[4] === d) { ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); } ctx.stroke();
      }
      ctx.lineCap = 'butt';
      const LP = new Path2D(), LP2 = new Path2D();
      LV.forEach((l, i) => { const P = i % 2 ? LP : LP2, a = l[2] + Math.sin(t * 2 + i) * 0.12; P.moveTo(l[0] + Math.cos(a) * 0.22, l[1] + Math.sin(a) * 0.22); P.ellipse(l[0], l[1], 0.22, 0.09, a, 0, TAU); });
      ctx.fillStyle = '#3ac85a'; ctx.fill(LP); ctx.fillStyle = '#7aff8a'; ctx.fill(LP2);
      const PP = new Path2D(), CP = new Path2D(), sz = 0.1 + 0.07 * b;
      BL.forEach((q, i) => { if (i % 2 && b < 0.3) return; for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + t * 0.3 + i; PP.moveTo(q[0] + Math.cos(a) * sz + sz * 0.8, q[1] + Math.sin(a) * sz); PP.arc(q[0] + Math.cos(a) * sz, q[1] + Math.sin(a) * sz, sz * 0.8, 0, TAU); } CP.moveTo(q[0] + sz * 0.5, q[1]); CP.arc(q[0], q[1], sz * 0.5, 0, TAU); });
      ctx.fillStyle = '#ffa8d0'; ctx.fill(PP); ctx.fillStyle = '#fff07a'; ctx.fill(CP);
      ctx.restore();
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
    SIG.verdantmonarch = {
      plateZ: 9.6,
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
          st.burst = 1;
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
        antlers(ctx, I, h);
      },
      front(ctx, I, h) {
        if (!backIsBehind(h)) cape(ctx, I, h);
        ferns(ctx, I, h, true); butterflies(ctx, I, h, true);
      },
    };
  }

  // =====================================================================
  // HOLLOW KING — a great dark crown floats over your head with violet fire in its sockets, a
  // ragged royal cloak hangs off you and a scepter keeps slow orbit at your side. A royal carpet
  // runs out behind you wherever you have walked. And there is nobody inside: the body is dark
  // as a shadow, with two violet points where the eyes would be. Every so often the crown
  // lifts, and a column of violet fire burns up out of the empty place it sat.
  // =====================================================================
  {
    const PUR = '#7a3aff', PER = 9;
    function crown(ctx, I, h, front) {
      const st = I.st, t = I.t, lift = st.lift, z = h.z + 4.7 + lift * 1.1 + Math.sin(t * 1.4) * 0.08, R = 0.95, N = 7, rot = t * 0.2;
      const cy = BY(h.y, z);
      // band and points, the far half first
      const pts = [];
      for (let i = 0; i < N; i++) { const a = rot + (i / N) * TAU; pts.push({ a, s: Math.sin(a) }); }
      ctx.fillStyle = front ? '#2a1640' : '#160a24';
      for (const p of pts) {
        if ((p.s > 0) !== front) continue;
        const x = h.x + Math.cos(p.a) * R, y = BY(h.y + p.s * R, z), w = 0.26;
        ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x - w * 0.5, y - 0.6); ctx.lineTo(x, y - 1.15); ctx.lineTo(x + w * 0.5, y - 0.6); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#d8b060'; ctx.lineWidth = 0.035; ctx.stroke();
        // the jewel, burning
        const jy = y - 1.2 - 0.12;
        K.add(ctx); K.glow(ctx, PUR, x, jy, 0.6, 0.9); K.norm(ctx);
        ctx.fillStyle = '#d8b8ff'; ctx.beginPath(); ctx.arc(x, jy, 0.1, 0, TAU); ctx.fill();
        ctx.fillStyle = A.rgb('#b07aff', 0.85); ctx.beginPath(); ctx.moveTo(x - 0.08, jy - 0.05); ctx.quadraticCurveTo(x, jy - 0.5 - 0.1 * Math.sin(t * 9 + p.a * 3), x + 0.08, jy - 0.05); ctx.fill();
      }
      ctx.strokeStyle = '#d8b060'; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.ellipse(h.x, cy, R, R * S, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke();
      ctx.strokeStyle = front ? '#2a1640' : '#160a24'; ctx.lineWidth = 0.22; ctx.beginPath(); ctx.ellipse(h.x, cy - 0.12, R, R * S, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke();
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
    function scepter(ctx, I, h, front) {
      const t = I.t, a = t * 0.5;
      if ((Math.sin(a) > 0) !== front) return;
      const x = h.x + Math.cos(a) * 1.9, y = h.y + Math.sin(a) * 1.7, z = 2.2 + Math.sin(t * 1.2) * 0.2;
      const b = [x, BY(y, h.z + z - 1.3)], tp = [x + 0.25, BY(y, h.z + z + 1.2)];
      ctx.strokeStyle = '#d8b060'; ctx.lineWidth = 0.1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(tp[0], tp[1]); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.strokeStyle = '#2a1640'; ctx.lineWidth = 0.05; for (let k = 1; k < 4; k++) { const u = k / 4; ctx.beginPath(); ctx.moveTo(b[0] + (tp[0] - b[0]) * u - 0.07, b[1] + (tp[1] - b[1]) * u); ctx.lineTo(b[0] + (tp[0] - b[0]) * u + 0.07, b[1] + (tp[1] - b[1]) * u); ctx.stroke(); }
      K.add(ctx); K.glow(ctx, PUR, tp[0], tp[1] - 0.2, 0.9, 0.8); K.norm(ctx);
      ctx.fillStyle = '#b07aff'; ctx.beginPath(); ctx.arc(tp[0], tp[1] - 0.2, 0.22, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(tp[0] - 0.07, tp[1] - 0.28, 0.06, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#d8b060'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(tp[0], tp[1] - 0.2, 0.26, 0.3, Math.PI - 0.3); ctx.stroke();
    }
    function wispUpd(p, dt) { p.z += dt * 0.7; p.x += Math.sin(p.age * 2 + p.ph) * dt * 0.3; }
    function wispDraw(ctx, p, bx, by, a) { K.glow(ctx, '#7a3aff', bx, by, 0.4, 0.8 * a * Math.sin(Math.PI * p.age / p.life)); }
    SIG.hollowking = {
      plateZ: 8.4,
      view: { k: 0.6, y: -2.6 },
      init(I, st) { st.ct = PER - 2; st.lift = 0; st.mv = 0; st.path = []; st.ws = 0; },
      tint() { return { c: [14, 8, 22], k: 0.88, e: 0, ol: 1.6 }; },
      light(I) { return { r: 9, c: '#9a6aff', f: 0.45 + 0.35 * (I.st.lift || 0) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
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
        g.addColorStop(0, 'rgba(18,6,30,0.7)'); g.addColorStop(0.7, 'rgba(24,8,40,0.45)'); g.addColorStop(1, 'rgba(24,8,40,0)');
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
        crown(ctx, I, h, false); scepter(ctx, I, h, false);
        if (backIsBehind(h)) cloak(ctx, I, h);
      },
      front(ctx, I, h) {
        if (!backIsBehind(h)) cloak(ctx, I, h);
        const st = I.st, t = I.t;
        // the empty place: violet fire burning up out of it when the crown lifts
        if (st.lift > 0.02) {
          const x = h.x, y0 = BY(h.y, h.z + 4.3), y1 = BY(h.y, h.z + 4.6 + st.lift * 1.6);
          K.add(ctx);
          for (let k = 0; k < 5; k++) { const ph = (t * 2 + k * 0.2) % 1, yy = y0 + (y1 - y0) * ph; K.glow(ctx, k % 2 ? '#7a3aff' : '#d8b8ff', x + Math.sin(t * 7 + k) * 0.15, yy, 0.6 * (1 - ph) + 0.2, 0.7 * st.lift); }
          K.norm(ctx);
        }
        crown(ctx, I, h, true); scepter(ctx, I, h, true);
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

  // =====================================================================
  // CELESTINE — wings of crystal, every feather a long cut shard coloured like the sky at dawn,
  // blue at the root, pink, then gold at the tip. They beat slowly and catch the light. You
  // stand on the sky's reflection, with the morning star over your head. Every so often the
  // wings open all the way and shed shards that ring as they fall.
  // =====================================================================
  {
    const PER = 8;
    // the wing: an arm running up and out from the shoulder, and shards hanging off it, short at
    // the root and long at the tip, like the flight feathers of a real wing
    const NFE = 12;
    function wings(ctx, I, h, front) {
      // each wing runs out from your back in 3D, swept back a little, so the pair turns with you
      const st = I.st, t = I.t, op = st.open, beat = Math.sin(t * 1.7) * 0.14 * (1 - op * 0.5);
      const d = K.dirs(h), fx = d.fx, fy = d.fy, sw = 0.38 - op * 0.22;
      for (const sd of [-1, 1]) {
        const ox = sd * d.rx * Math.cos(sw) - fx * Math.sin(sw), oy = sd * d.ry * Math.cos(sw) - fy * Math.sin(sw);
        const R0 = [h.x - fx * 0.3 + d.rx * sd * 0.28, h.y - fy * 0.3 + d.ry * sd * 0.28], z0 = h.z + 2.6;
        if ((R0[1] + oy * 1.5 > h.y) !== front) continue;
        const W = (o, u2, b2) => [o[0] + ox * u2 - fx * b2, o[1] + oy * u2 - fy * b2];
        // the arm, as (out, up) in the wing's plane; it lifts with the beat and when the wings open
        const lift = beat + op * 0.35, arm = [];
        for (let k = 0; k <= NFE; k++) {
          const u = k / NFE, ang = 1.3 + lift - u * (0.95 + 0.25 * op), len = u * (3.6 + op * 0.8);
          const out = Math.cos(ang) * len * (u < 0.5 ? 1 : 1) , up = Math.sin(ang) * len * (1 - u * 0.25);
          arm.push([out, up]);
        }
        const pt = (out, up, bk) => { const w = W(R0, out, bk); return [w[0], BY(w[1], z0 + up * 1.55)]; };
        // the flight shards, outermost first so the inner ones lie over them
        for (let k = NFE; k >= 1; k--) {
          const u = k / NFE, [ox, oy] = arm[k], dir = -1.45 + u * 1.15 + lift * 0.4, L = (1.1 + 2.6 * u * u) * (1 + op * 0.15);
          const tip = [ox + Math.cos(dir) * L * 0.85, oy + Math.sin(dir) * L], bk = 0.15 + 0.25 * (1 - u);
          const r = pt(ox, oy, bk * 0.5), tp = pt(tip[0], tip[1], bk);
          const dx = tp[0] - r[0], dy = tp[1] - r[1], dl = Math.hypot(dx, dy) || 1, wd = 0.26 + 0.12 * u, nx = -dy / dl * wd, ny = dx / dl * wd;
          const mx = r[0] + dx * 0.3, my = r[1] + dy * 0.3;
          const g = ctx.createLinearGradient(r[0], r[1], tp[0], tp[1]);
          g.addColorStop(0, '#e0f2ff'); g.addColorStop(0.45, u > 0.5 ? '#ffc8f0' : '#c8e8ff'); g.addColorStop(1, u > 0.4 ? '#ffe0a0' : '#ffc8f0');
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(r[0], r[1]); ctx.lineTo(mx + nx, my + ny); ctx.lineTo(tp[0], tp[1]); ctx.lineTo(mx - nx, my - ny); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(110,130,210,0.3)'; ctx.beginPath(); ctx.moveTo(r[0], r[1]); ctx.lineTo(tp[0], tp[1]); ctx.lineTo(mx - nx, my - ny); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(120,140,210,0.55)'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(r[0], r[1]); ctx.lineTo(mx + nx, my + ny); ctx.lineTo(tp[0], tp[1]); ctx.lineTo(mx - nx, my - ny); ctx.closePath(); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(r[0], r[1]); ctx.lineTo(tp[0], tp[1]); ctx.stroke();
          const gk = (t * 0.45 + k * 0.11 + (sd > 0 ? 0.6 : 0)) % 1.8;
          if (gk < 1) { K.add(ctx); ctx.fillStyle = A.rgb('#ffffff', Math.sin(Math.PI * gk) * 0.9); K.flare(ctx, r[0] + dx * gk, r[1] + dy * gk, 0.3, 0.08, 0); ctx.fill(); K.norm(ctx); }
        }
        // short covert shards along the arm, and the arm itself
        for (let k = NFE - 1; k >= 0; k--) {
          const u = k / NFE, [ox, oy] = arm[k], [ox2, oy2] = arm[k + 1];
          const a0 = pt(ox, oy, 0.1), a1 = pt(ox2, oy2, 0.1), c = pt((ox + ox2) / 2 + 0.1, (oy + oy2) / 2 - 0.55 - 0.2 * u, 0.15);
          ctx.fillStyle = k % 2 ? '#f4faff' : '#d8ecff'; ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(130,150,220,0.5)'; ctx.lineWidth = 0.02; ctx.stroke();
        }
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.09; ctx.lineCap = 'round'; ctx.beginPath();
        arm.forEach((q, k) => { const p2 = pt(q[0], q[1], 0.1); k ? ctx.lineTo(p2[0], p2[1]) : ctx.moveTo(p2[0], p2[1]); }); ctx.stroke(); ctx.lineCap = 'butt';
      }
    }
    function star(ctx, I, h) {
      const t = I.t, x = h.x, y = BY(h.y - 0.4, h.z + 6.6) + Math.sin(t * 1.1) * 0.1, k = 0.85 + 0.15 * Math.sin(t * 3), op = I.st.open;
      K.add(ctx);
      K.glow(ctx, '#ffc8f0', x, y, 1.7 + op, 0.45);
      ctx.fillStyle = A.rgb('#ffffff', k); K.flare(ctx, x, y, 1.1 + op * 0.6, 0.16, 0); ctx.fill();
      ctx.fillStyle = A.rgb('#ffe8a8', 0.7 * k); K.flare(ctx, x, y, 0.6, 0.14, Math.PI / 4); ctx.fill();
      K.norm(ctx);
    }
    function shardUpd(p, dt) { p.vz -= 4 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vr * dt; if (p.z < p.gz) { p.life = 0; } }
    function shardDraw(ctx, p, bx, by, a) { ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.fillStyle = A.rgb(p.c, 0.9 * a); ctx.beginPath(); ctx.moveTo(0, -p.r); ctx.lineTo(p.r * 0.35, 0); ctx.lineTo(0, p.r); ctx.lineTo(-p.r * 0.35, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
    function glintDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb('#ffffff', a * Math.sin(Math.PI * p.age / p.life)); K.flare(ctx, bx, by, 0.3, 0.1, 0); ctx.fill(); }
    SIG.celestine = {
      plateZ: 9.8,
      view: { k: 0.48, y: -3 },
      init(I, st) { st.ct = PER - 1.6; st.open = 0; st.shed = 0; st.gs = 0; },
      tint() { return { c: [235, 240, 255], k: 0.2, e: 0.2, ol: 1.1 }; },
      light(I) { return { r: 10, c: '#ffd8f0', f: 0.55 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.shed = 0; }
        st.open = st.ct < 0.6 ? K.ease(st.ct / 0.6) : st.ct < 2 ? 1 : st.ct < 3 ? 1 - K.ease(st.ct - 2) : 0;
        if (!st.shed && st.ct > 0.5) {
          st.shed = 1;
          if (!h.preview) for (let i = 0; i < 22 * I.q; i++) { const sd = i % 2 ? 1 : -1; I.add({ x: h.x + sd * A.rnd(1, 4), y: h.y - A.rnd(0, 1), z: h.z + A.rnd(2.5, 6), gz: h.z, vx: sd * A.rnd(0.5, 2), vy: A.rnd(-0.5, 0.8), vz: A.rnd(0, 2), vr: A.rnd(-6, 6), rot: Math.random() * TAU, r: A.rnd(0.15, 0.3), life: 2.5, c: ['#c8e8ff', '#ffc8f0', '#ffe8a8'][i % 3], upd: shardUpd, draw: shardDraw }); }
        }
        st.gs += dt * 4 * I.q;
        while (st.gs > 1) { st.gs -= 1; const a = Math.random() * TAU, r = A.rnd(0.5, 4.8); I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.9, z: h.z + 0.05, life: A.rnd(0.5, 1), add: 1, draw: glintDraw }); }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // the dawn sky, mirrored under you
        const g = ctx.createRadialGradient(0, -0.6, 0, 0, 0, 5.4);
        g.addColorStop(0, 'rgba(255,244,214,0.7)'); g.addColorStop(0.35, 'rgba(255,200,240,0.55)'); g.addColorStop(0.75, 'rgba(180,215,255,0.45)'); g.addColorStop(1, 'rgba(180,215,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 5.4, 0, TAU); ctx.fill();
        // thin clouds drifting across the reflection
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        for (let i = 0; i < 6; i++) { const x = ((t * 0.25 + i * 1.7) % 9) - 4.5, y = -3 + i * 1.15; if (Math.hypot(x, y) > 4.6) continue; ctx.beginPath(); ctx.ellipse(x, y, 1.1, 0.16, 0, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, TAU); ctx.stroke();
        if (st.open > 0.02) { K.add(ctx); ctx.strokeStyle = A.rgb('#ffe8a8', 0.6 * st.open); ctx.lineWidth = 0.12; ctx.beginPath(); ctx.arc(0, 0, 2 + st.open * 3, 0, TAU); ctx.stroke(); K.norm(ctx); }
        ctx.restore();
      },
      back(ctx, I, h) { star(ctx, I, h); wings(ctx, I, h, false); },
      front(ctx, I, h) { wings(ctx, I, h, true); },
    };
  }

  // =====================================================================
  // THUNDERHEAD — your own storm cloud hangs over you, dark and lit from inside. Rain falls on
  // you and splashes round your feet, and it keeps striking the ground beside you, leaving
  // scorch marks. Sparks crawl over your body. Every so often it hits you, full force, and the
  // shock runs out over the wet ground.
  // =====================================================================
  {
    const PER = 8, CZ = 7.2;
    const PUF = [];
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, r = 1.2 + A.hash(i * 3.3) * 1.3; PUF.push([Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.45 + A.hash(i * 7) * 0.2, 0.75 + A.hash(i * 5) * 0.45]); }
    PUF.push([0, -0.2, 1.3], [-0.9, -0.3, 1.05], [0.9, -0.25, 1.1]);
    function bolt(x0, y0, x1, y1, seed) {
      const P = [[x0, y0]], n = 9;
      for (let i = 1; i < n; i++) { const u = i / n; P.push([x0 + (x1 - x0) * u + (A.hash(seed * 13 + i) - 0.5) * 0.9, y0 + (y1 - y0) * u]); }
      P.push([x1, y1]);
      return P;
    }
    function drawBolt(ctx, P, a, w) {
      K.add(ctx);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = A.rgb('#8a9aff', 0.55 * a); ctx.lineWidth = w * 3.5; ctx.beginPath(); P.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke();
      ctx.strokeStyle = A.rgb('#ffffff', a); ctx.lineWidth = w; ctx.stroke();
      K.norm(ctx);
    }
    function cloud(ctx, I, h) {
      const st = I.st, t = I.t, cx = h.x + Math.sin(t * 0.4) * 0.2, cy = BY(h.y - 0.4, h.z + CZ), fl = st.flash;
      const D = new Path2D(), M = new Path2D(), L = new Path2D();
      for (const [dx, dy, r] of PUF) {
        const x = cx + dx, y = cy + dy + Math.sin(t * 0.8 + dx) * 0.06;
        D.moveTo(x + r, y + 0.3); D.arc(x, y + 0.3, r, 0, TAU);
        M.moveTo(x + r * 0.85, y); M.arc(x, y, r * 0.85, 0, TAU);
        L.moveTo(x - 0.15 + r * 0.42, y - r * 0.4); L.arc(x - 0.15, y - r * 0.4, r * 0.42, 0, TAU);
      }
      ctx.fillStyle = '#1a2236'; ctx.fill(D);
      ctx.fillStyle = A.mix ? '#343e58' : '#343e58'; ctx.fill(M);
      ctx.fillStyle = 'rgba(110,122,150,0.8)'; ctx.fill(L);
      if (fl > 0.02) {
        // lit from inside
        ctx.save(); ctx.clip(M);
        K.add(ctx); K.glow(ctx, '#c8d8ff', st.fx, cy + 0.2, 2.6, 0.9 * fl); K.norm(ctx);
        ctx.restore();
      }
      // the rain falling on you
      ctx.strokeStyle = 'rgba(190,205,240,0.6)'; ctx.lineWidth = 0.035; ctx.beginPath();
      for (let i = 0; i < 36; i++) {
        const a = A.hash(i * 3.1) * TAU, r = Math.sqrt(A.hash(i * 7.3)) * 2.6, ph = (t * 1.3 + A.hash(i * 5.7)) % 1;
        const wx = h.x + Math.cos(a) * r, wy = h.y + Math.sin(a) * r * 0.8, z = (CZ - 0.6) * (1 - ph);
        const y = BY(wy, h.z + z);
        ctx.moveTo(wx, y); ctx.lineTo(wx - 0.05, y + 0.5);
      }
      ctx.stroke();
    }
    SIG.thunderhead = {
      plateZ: 9.6,
      view: { k: 0.52, y: -3.6 },
      init(I, st) { st.ct = PER - 1.4; st.bt = 0.3; st.flash = 0; st.fx = 0; st.marks = []; st.bolts = []; st.seed = 1; st.big = 0; },
      tint(I) { return { c: [200, 215, 255], k: 0.22, e: 0.25 + 0.4 * (I.st.big || 0), ol: 1.15 }; },
      light(I) { return { r: 10, c: '#a8b8ff', f: 0.5 + 0.5 * (I.st.flash || 0) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.flash = Math.max(0, st.flash - dt * 4); st.big = Math.max(0, st.big - dt * 1.4);
        for (const b of st.bolts) b.age += dt;
        st.bolts = st.bolts.filter((b) => b.age < 0.28);
        for (const m of st.marks) m.age += dt;
        st.marks = st.marks.filter((m) => m.age < 2.5);
        const cx = h.x, cy = BY(h.y - 0.4, h.z + CZ - 0.6);
        // the big one, on you
        if (st.ct < 0.05 && !st.hit) {
          st.hit = 1; st.big = 1; st.flash = 1; st.fx = cx; st.seed++;
          st.bolts.push({ P: bolt(cx, cy, h.x, BY(h.y, h.z + 2.5), st.seed), age: -0.1, w: 0.22 });
          I.glitchAmt = Math.max(I.glitchAmt, 0.25);
        }
        if (st.ct > 0.5) st.hit = 0;
        st.bt -= dt;
        if (st.bt <= 0) {
          st.bt = A.rnd(0.55, 1.3); st.seed++;
          const a = Math.random() * TAU, r = A.rnd(2, 4.2), gx = h.x + Math.cos(a) * r, gy = h.y + Math.sin(a) * r * 0.85;
          const sx = cx + A.rnd(-1.6, 1.6);
          st.bolts.push({ P: bolt(sx, cy, gx, BY(gy, h.z), st.seed), age: 0, w: 0.09 });
          st.marks.push({ x: gx, y: gy, age: 0 });
          st.flash = Math.max(st.flash, 0.8); st.fx = sx;
        }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.fillStyle = 'rgba(30,40,70,0.45)'; ctx.beginPath(); ctx.arc(0, 0, 4.8, 0, TAU); ctx.fill();
        // splashes on the wet ground
        ctx.strokeStyle = 'rgba(200,215,255,0.6)'; ctx.lineWidth = 0.04;
        for (let i = 0; i < 16; i++) { const ph = (t * 1.3 + A.hash(i * 5.7)) % 1, a = A.hash(i * 3.1 + Math.floor(t * 1.3 + A.hash(i * 5.7))) * TAU, r = Math.sqrt(A.hash(i * 7.3)) * 3; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, 0.1 + ph * 0.35, 0.08 + ph * 0.25, 0, 0, TAU); ctx.globalAlpha = 1 - ph; ctx.stroke(); }
        ctx.globalAlpha = 1;
        if (st.big > 0) { const e = 1 - st.big; K.add(ctx); ctx.strokeStyle = A.rgb('#c8d8ff', st.big); ctx.lineWidth = 0.15; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const a = (k / 40) * TAU, r = 1 + e * 6.5 + (k % 2 ? 0.25 : -0.25); k ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.stroke(); K.norm(ctx); }
        ctx.restore();
        // where it struck
        for (const m of st.marks) {
          const a = 1 - m.age / 2.5;
          ctx.save(); K.ground(ctx, m.x, m.y, h.z);
          ctx.fillStyle = A.rgb('#0a0c18', 0.5 * a); ctx.beginPath(); ctx.arc(0, 0, 0.55, 0, TAU); ctx.fill();
          ctx.strokeStyle = A.rgb('#8a9aff', 0.8 * a); ctx.lineWidth = 0.04; ctx.beginPath(); for (let k = 0; k < 6; k++) { const an = k * 1.05 + m.x; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * 0.8, Math.sin(an) * 0.8); } ctx.stroke();
          if (m.age < 0.3) { K.add(ctx); K.glow(ctx, '#c8d8ff', 0, 0, 1.6, 1 - m.age / 0.3); K.norm(ctx); }
          ctx.restore();
        }
      },
      back(ctx, I, h) {
        const st = I.st;
        for (const b of st.bolts) if (b.w < 0.2 && b.P[b.P.length - 1][1] < BY(h.y, h.z)) drawBolt(ctx, b.P, 1 - Math.max(0, b.age) / 0.28, b.w);
      },
      front(ctx, I, h) {
        const st = I.st;
        cloud(ctx, I, h);
        for (const b of st.bolts) if (b.w >= 0.2 || b.P[b.P.length - 1][1] >= BY(h.y, h.z)) drawBolt(ctx, b.P, 1 - Math.max(0, b.age) / 0.28, b.w);
      },
      post(ctx, I, h) {
        // sparks crawling over you
        const st = I.st, fz = h.faces; if (!fz || !fz.length) return;
        K.add(ctx); ctx.strokeStyle = A.rgb('#c8d8ff', 0.7 + 0.3 * st.big); ctx.lineWidth = 0.035; ctx.beginPath();
        const n = 3 + Math.round(st.big * 6);
        for (let k = 0; k < n; k++) {
          const f = fz[(Math.random() * fz.length) | 0].pts, g = fz[(Math.random() * fz.length) | 0].pts;
          const x0 = f[0], y0 = f[1], x1 = g[2] !== undefined ? g[2] : g[0], y1 = g[3] !== undefined ? g[3] : g[1];
          if (Math.hypot(x1 - x0, y1 - y0) > 1.6) continue;
          ctx.moveTo(x0, y0); for (let i = 1; i < 4; i++) { const u = i / 4; ctx.lineTo(x0 + (x1 - x0) * u + (Math.random() - 0.5) * 0.25, y0 + (y1 - y0) * u + (Math.random() - 0.5) * 0.25); } ctx.lineTo(x1, y1);
        }
        ctx.stroke();
        if (st.big > 0) K.glow(ctx, '#c8d8ff', h.x, BY(h.y, h.z + 2), 3 * st.big + 1, 0.7 * st.big);
        K.norm(ctx);
      },
    };
  }
})();
