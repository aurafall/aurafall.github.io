'use strict';
/* Aurafall — hand-built Mythic signatures, part two:
   Requiem, Prism Sovereign, Crimson Eclipse, Umbral Choir. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const facesPath = (ctx, faces) => { ctx.beginPath(); for (const f of faces) { const q = f.pts; ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); } };
  // angular distance between two angles, 0..PI
  const adist = (a, b) => { const d = (((a - b) % TAU) + TAU) % TAU; return d > Math.PI ? TAU - d : d; };

  // =====================================================================
  // REQUIEM — a vigil. A double ring of candles burns round you, a hymn is written in the air
  // on a staff that winds about you, and black feathers fall upward. Now and then a wind goes
  // round the ring and puts every candle out; for a moment there is only smoke and dark —
  // then they light again, one by one, from the front.
  // =====================================================================
  {
    const WAX = '#efe8dc', WAX2 = '#cbbfae', FLM = '#ffd27a', PER = 11, NC = 60;
    const CAND = [];
    for (let i = 0; i < NC; i++) { const row = i % 2, a = (i / NC) * TAU, tall = row && i % 6 === 1; CAND.push({ a, r: row ? 5.05 : 4.35, h: tall ? 1.3 + A.hash(i * 3.7) * 0.9 : 0.35 + A.hash(i * 3.7) * 0.65, w: tall ? 0.17 : 0.1 + A.hash(i * 1.3) * 0.05, ph: A.hash(i * 7.1) * TAU, drip: A.hash(i * 5.5), i }); }
    const PET = [];
    for (let i = 0; i < 16; i++) PET.push({ a: A.hash(i * 2.9) * TAU, r: 2.4 + A.hash(i * 6.1) * 1.4, rot: A.hash(i * 9.3) * TAU, s: 0.7 + A.hash(i * 4.4) * 0.5 });
    // when each candle goes out (wind from the back, both ways round) and lights again (from the front)
    const outT = (c) => (adist(c.a, -Math.PI / 2) / Math.PI) * 0.9;
    const relT = (c) => 3 + (adist(c.a, Math.PI / 2) / Math.PI) * 1.5;
    const flameAt = (ct, c) => { const o = outT(c), r = relT(c); return ct < o ? 1 : ct < o + 0.14 ? 1 - (ct - o) / 0.14 : ct < r ? 0 : ct < r + 0.25 ? (ct - r) / 0.25 : 1; };
    // all the candles on one side, batched: wax, shade, drips, tops, wicks, then the flames and their light
    function candles(ctx, I, h, front) {
      const st = I.st, t = I.t;
      const L = CAND.filter((c) => (Math.sin(c.a) > 0) === front).sort((a, b) => Math.sin(a.a) * a.r - Math.sin(b.a) * b.r);
      const wax = new Path2D(), shade = new Path2D(), drip = new Path2D(), top = new Path2D(), wick = new Path2D(), fl = new Path2D(), core = new Path2D(), G = [];
      for (const c of L) {
        const l = st.lit[c.i], wy = h.y + Math.sin(c.a) * c.r * 0.92, bx = h.x + Math.cos(c.a) * c.r, by = BY(wy, h.z), ty = BY(wy, h.z + c.h), w = c.w;
        wax.rect(bx - w, ty, w * 2, by - ty);
        shade.rect(bx + w * 0.35, ty, w * 0.65, by - ty);
        if (c.drip > 0.4) drip.rect(bx - w * 0.7, ty, w * 0.32, (by - ty) * (0.25 + c.drip * 0.4));
        top.moveTo(bx + w, ty); top.ellipse(bx, ty, w, w * S, 0, 0, TAU);
        wick.moveTo(bx, ty); wick.lineTo(bx, ty - 0.09);
        if (l > 0.02) {
          const f = 1 + 0.12 * Math.sin(t * 11 + c.ph) + 0.08 * Math.sin(t * 17.3 + c.ph * 2), fh = 0.3 * l * f, fw = 0.075 * l, fy = ty - 0.08, sw = Math.sin(t * 3 + c.ph) * 0.03;
          fl.moveTo(bx + sw, fy - fh); fl.quadraticCurveTo(bx + fw * 1.4, fy - fh * 0.3, bx, fy); fl.quadraticCurveTo(bx - fw * 1.4, fy - fh * 0.3, bx + sw, fy - fh);
          core.moveTo(bx + fw * 0.45, fy - fh * 0.3); core.ellipse(bx, fy - fh * 0.3, fw * 0.45, fh * 0.25, 0, 0, TAU);
          G.push(bx, fy - fh * 0.4, l);
        }
      }
      ctx.fillStyle = WAX; ctx.fill(wax); ctx.fillStyle = WAX2; ctx.fill(shade); ctx.fillStyle = '#f8f2e6'; ctx.fill(drip); ctx.fillStyle = '#faf5ec'; ctx.fill(top);
      ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 0.025; ctx.stroke(wick);
      ctx.fillStyle = FLM; ctx.fill(fl); ctx.fillStyle = '#fffbe8'; ctx.fill(core);
      K.add(ctx);
      for (let i = 0; i < G.length; i += 3) K.glow(ctx, '#ffb050', G[i], G[i + 1], 0.75 * G[i + 2], 0.55 * G[i + 2]);
      K.norm(ctx);
    }
    // the hymn: a five-line staff wound about you, notes travelling along it
    function staff(ctx, I, h, front) {
      const st = I.st, t = I.t, va = st.hymn;
      if (va < 0.02) return;
      const N = 64, ang = (u) => u * TAU * 1.25 + t * 0.32, pos = (u, k) => { const a = ang(u); return [h.x + Math.cos(a) * 2.6, BY(h.y + Math.sin(a) * 2.6 * 0.9, h.z + 0.9 + u * 4.2 + (k - 2) * 0.17)]; };
      ctx.lineWidth = 0.045;
      for (let k = 0; k < 5; k++) {
        ctx.beginPath(); let on = false;
        for (let i = 0; i <= N; i++) {
          const u = i / N, s = Math.sin(ang(u)) > 0;
          if (s !== front) { on = false; continue; }
          const q = pos(u, k);
          if (!on) { ctx.moveTo(q[0], q[1]); on = true; } else ctx.lineTo(q[0], q[1]);
        }
        ctx.strokeStyle = A.rgb('#f0e8ff', 0.78 * va * (front ? 1 : 0.6)); ctx.stroke();
      }
      // the notes
      for (let n = 0; n < 11; n++) {
        const u = (t * 0.035 + n / 11) % 1;
        if (u < 0.04 || u > 0.96 || (Math.sin(ang(u)) > 0) !== front) continue;
        const k = Math.floor(A.hash(n * 5.7 + Math.floor(t * 0.035 + n / 11)) * 9) / 2, q = pos(u, k), fade = Math.min(1, u * 8, (1 - u) * 8) * va;
        ctx.fillStyle = A.rgb('#ffffff', 0.95 * fade); ctx.strokeStyle = A.rgb('#ffffff', 0.95 * fade); ctx.lineWidth = 0.05;
        ctx.beginPath(); ctx.ellipse(q[0], q[1], 0.16, 0.11, -0.4, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.moveTo(q[0] + 0.145, q[1] - 0.03); ctx.lineTo(q[0] + 0.145, q[1] - 0.7); ctx.stroke();
        if (n % 3 === 0) { ctx.beginPath(); ctx.moveTo(q[0] + 0.145, q[1] - 0.7); ctx.quadraticCurveTo(q[0] + 0.4, q[1] - 0.52, q[0] + 0.34, q[1] - 0.3); ctx.stroke(); }
        K.add(ctx); K.glow(ctx, '#e8e0ff', q[0], q[1], 0.35, 0.4 * fade); K.norm(ctx);
      }
    }
    function featherUpd(p, dt) { p.z += p.vz * dt; p.x += Math.sin(p.age * 2.2 + p.ph) * dt * 0.5; }
    function featherDraw(ctx, p, bx, by, a) {
      const rk = Math.sin(p.age * 2.2 + p.ph) * 0.6 + p.rot;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(rk); ctx.globalAlpha = a;
      ctx.fillStyle = '#16121c'; ctx.beginPath(); ctx.moveTo(0, -p.len); ctx.quadraticCurveTo(p.len * 0.32, -p.len * 0.3, 0.02, p.len * 0.45); ctx.quadraticCurveTo(-p.len * 0.3, -p.len * 0.2, 0, -p.len); ctx.fill();
      ctx.strokeStyle = 'rgba(220,210,240,0.8)'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(0, -p.len * 0.9); ctx.lineTo(0.02, p.len * 0.62); ctx.stroke();
      ctx.restore();
    }
    function smokeUpd(p, dt) { p.z += dt * 0.8; p.x += Math.sin(p.age * 3 + p.ph) * dt * 0.25; }
    function smokeDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb('#b8b0c0', 0.4 * a * (1 - p.age / p.life)); ctx.beginPath(); ctx.arc(bx, by, 0.08 + p.age * 0.22, 0, TAU); ctx.fill(); }
    SIG.requiem = {
      plateZ: 7.8,
      view: { k: 0.64, y: -1.8 },
      init(I, st) { st.ct = PER - 1.5; st.lit = new Float32Array(NC).fill(1); st.fe = 0; st.hymn = 1; st.dark = 0; },
      tint() { return { c: [40, 36, 48], k: 0.62, e: 0.02, ol: 1.4 }; },
      light(I) { const st = I.st; return { r: 9, c: '#ffc070', f: 0.15 + 0.55 * (1 - st.dark) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        let sum = 0;
        for (const c of CAND) {
          const l = flameAt(st.ct, c), was = st.lit[c.i];
          if (was > 0.5 && l <= 0.5 && !h.preview) {
            const wx = h.x + Math.cos(c.a) * c.r, wy = h.y + Math.sin(c.a) * c.r * 0.92;
            for (let k = 0; k < 3; k++) I.add({ x: wx, y: wy, z: h.z + c.h + 0.1 + k * 0.15, life: A.rnd(1.6, 2.4), ph: Math.random() * TAU, upd: smokeUpd, draw: smokeDraw });
          }
          st.lit[c.i] = l; sum += l;
        }
        st.dark = 1 - sum / NC;
        st.hymn += ((st.dark > 0.5 ? 0.12 : 1) - st.hymn) * Math.min(1, dt * 3);
        st.fe += dt * 3.2 * I.q;
        while (st.fe > 1) {
          st.fe -= 1;
          const a = Math.random() * TAU, r = A.rnd(0.6, 4);
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.9, z: h.z + A.rnd(0, 1.5), vz: A.rnd(0.45, 0.9), life: A.rnd(5, 7), fin: 0.8, len: A.rnd(0.42, 0.68), rot: A.rnd(-0.6, 0.6), ph: Math.random() * TAU, upd: featherUpd, draw: featherDraw });
        }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, lit = 1 - st.dark;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 6.6);
        g.addColorStop(0, 'rgba(18,14,26,' + (0.45 + 0.3 * st.dark) + ')'); g.addColorStop(0.75, 'rgba(18,14,26,' + (0.3 + 0.25 * st.dark) + ')'); g.addColorStop(1, 'rgba(18,14,26,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 6.6, 0, TAU); ctx.fill();
        // candlelight pooled on the floor
        K.add(ctx);
        const w = ctx.createRadialGradient(0, 0, 3.4, 0, 0, 6.2);
        w.addColorStop(0, 'rgba(255,170,80,0)'); w.addColorStop(0.45, 'rgba(255,170,80,' + 0.28 * lit + ')'); w.addColorStop(1, 'rgba(255,170,80,0)');
        ctx.fillStyle = w; ctx.beginPath(); ctx.arc(0, 0, 6.2, 0, TAU); ctx.fill();
        K.norm(ctx);
        // a string of beads, and white petals laid down
        ctx.fillStyle = 'rgba(220,214,232,0.7)';
        for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * 3.3, Math.sin(a) * 3.3, i % 10 === 0 ? 0.11 : 0.06, 0, TAU); ctx.fill(); }
        for (const p of PET) {
          ctx.save(); ctx.translate(Math.cos(p.a) * p.r, Math.sin(p.a) * p.r); ctx.rotate(p.rot);
          ctx.fillStyle = '#f4f0f8'; ctx.beginPath(); ctx.ellipse(0, 0, 0.32 * p.s, 0.1 * p.s, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(200,190,210,0.8)'; ctx.beginPath(); ctx.ellipse(0.08 * p.s, 0, 0.16 * p.s, 0.035 * p.s, 0, 0, TAU); ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      },
      back(ctx, I, h) {
        candles(ctx, I, h, false);
        staff(ctx, I, h, false);
      },
      front(ctx, I, h) {
        staff(ctx, I, h, true);
        candles(ctx, I, h, true);
      },
    };
  }

  // =====================================================================
  // PRISM SOVEREIGN — a great glass prism turns over your head. Light falls into it from the
  // sky and comes out the bottom as a fan of colour that sweeps round the ground; where the
  // colours land, crystals push up out of the earth and shatter. Every so often the prism
  // spins, the fan opens all the way round, and a whole ring of crystal erupts.
  // =====================================================================
  {
    const HUE = ['#ff3b3b', '#ff8a1a', '#ffe23a', '#3aff6a', '#3ad8ff', '#3a6aff', '#a84aff'];
    const PZ = 8.6, PL = 2.0, PRR = 1.02, RF = 5.3, PER = 9;
    const evAt = (c) => (c < 0.4 ? K.ease(c / 0.4) : c < 2.4 ? 1 - K.ease((c - 0.4) / 2) : 0);
    function prism(ctx, I, h) {
      const st = I.st, t = I.t, ox = h.x, oy = h.y - 0.9, oz = h.z + PZ + Math.sin(t * 0.9) * 0.15;
      const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), V = [];
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
        const ph = st.spin + (k / 3) * TAU, lx = s * PL, ly = Math.cos(ph) * PRR, lz = Math.sin(ph) * PRR;
        const wx = ox + lx * cy - ly * sy, wy = oy + lx * sy + ly * cy, wz = oz + lz;
        V.push([wx, BY(wy, wz)]);
      }
      const F = [];
      for (let k = 0; k < 3; k++) {
        const k2 = (k + 1) % 3, ph = st.spin + ((k + 0.5) / 3) * TAU, ny = Math.cos(ph), nz = Math.sin(ph);
        const wy = ny * cy, d = wy * C + nz * S;
        F.push({ p: [V[k], V[k2], V[3 + k2], V[3 + k]], d, k });
      }
      for (const s of [0, 1]) { const nx = s ? 1 : -1, d = nx * sy * C; F.push({ p: s ? [V[3], V[4], V[5]] : [V[0], V[1], V[2]], d, k: -1 }); }
      F.sort((a, b) => a.d - b.d);
      K.add(ctx); K.glow(ctx, '#ffffff', ox, BY(oy, oz), 3.2 + 2 * st.ev, 0.35 + 0.4 * st.ev); K.norm(ctx);
      ctx.lineJoin = 'round';
      for (const f of F) {
        ctx.beginPath(); ctx.moveTo(f.p[0][0], f.p[0][1]); for (let i = 1; i < f.p.length; i++) ctx.lineTo(f.p[i][0], f.p[i][1]); ctx.closePath();
        const vis = f.d > 0;
        ctx.fillStyle = vis ? 'rgba(235,245,255,0.34)' : 'rgba(180,210,255,0.16)'; ctx.fill();
        if (vis && f.k >= 0) {
          const a = f.p[0], b = f.p[2], g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
          const o = (t * 0.2 + f.k / 3) % 1;
          for (let i = 0; i < 4; i++) g.addColorStop(i / 3, HUE[Math.floor(o * 7 + i * 2) % 7]);
          K.add(ctx); ctx.globalAlpha = 0.3; ctx.fillStyle = g; ctx.fill(); ctx.globalAlpha = 1; K.norm(ctx);
        }
        ctx.strokeStyle = vis ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.35)'; ctx.lineWidth = vis ? 0.05 : 0.03; ctx.stroke();
      }
      st.px = ox; st.py = BY(oy, oz - PRR * 0.6); st.pz = oz - PRR * 0.6;
      // the light falling into it
      const top = BY(oy, oz + 11), mid = BY(oy, oz);
      K.add(ctx);
      const lg = ctx.createLinearGradient(0, top, 0, mid);
      lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(255,255,255,0.55)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(ox - 0.5, top); ctx.lineTo(ox + 0.5, top); ctx.lineTo(ox + 0.14, mid); ctx.lineTo(ox - 0.14, mid); ctx.closePath(); ctx.fill();
      K.norm(ctx);
    }
    // the fan of colours from the bottom of the prism to the ground
    function fan(ctx, I, h, front) {
      const st = I.st, n = st.ev > 0.05 ? 21 : 7, spread = 0.17 + st.ev * (TAU / 21 - 0.17);
      K.add(ctx); ctx.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const th = st.dir + (i - (n - 1) / 2) * spread;
        if ((Math.sin(th) > 0) !== front) continue;
        const gx = h.x + Math.cos(th) * RF, gy = BY(h.y + Math.sin(th) * RF * 0.92, h.z), col = HUE[i % 7];
        const dx = gx - st.px, dy = gy - st.py, dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl;
        ctx.fillStyle = A.rgb(col, 0.42 + 0.2 * st.ev);
        ctx.beginPath(); ctx.moveTo(st.px + nx * 0.04, st.py + ny * 0.04); ctx.lineTo(gx + nx * 0.3, gy + ny * 0.3); ctx.lineTo(gx - nx * 0.3, gy - ny * 0.3); ctx.lineTo(st.px - nx * 0.04, st.py - ny * 0.04); ctx.closePath(); ctx.fill();
        K.glow(ctx, col, gx, gy, 1.1, 0.7);
      }
      ctx.lineCap = 'butt'; K.norm(ctx);
    }
    function crystal(ctx, I, h, c) {
      const g = c.age < 0.3 ? K.ease(c.age / 0.3) : 1, f = c.age > c.life - 0.3 ? cl((c.life - c.age) / 0.3) : 1;
      ctx.globalAlpha = f;
      for (const s of c.sh) {
        const bx = c.x + s.dx, by = BY(c.y + s.dy, h.z), tx = bx + s.lean * g, ty = BY(c.y + s.dy, h.z + s.h * g), w = s.w;
        ctx.fillStyle = c.light; ctx.beginPath(); ctx.moveTo(bx - w, by); ctx.lineTo(tx, ty); ctx.lineTo(bx, by + w * 0.35); ctx.closePath(); ctx.fill();
        ctx.fillStyle = c.dark; ctx.beginPath(); ctx.moveTo(bx + w, by); ctx.lineTo(tx, ty); ctx.lineTo(bx, by + w * 0.35); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(bx - w, by); ctx.lineTo(tx, ty); ctx.lineTo(bx + w, by); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      K.add(ctx); K.glow(ctx, c.hue, c.x, BY(c.y, h.z + 0.6), 1.2, 0.45 * f); K.norm(ctx);
    }
    function spawnCrystal(st, x, y, i) {
      const hue = HUE[i % 7], sh = [];
      const n = 2 + ((Math.random() * 3) | 0);
      for (let k = 0; k < n; k++) sh.push({ dx: A.rnd(-0.35, 0.35), dy: A.rnd(-0.25, 0.25), h: A.rnd(1.1, 2.6) * (k === 0 ? 1.35 : 1), w: A.rnd(0.17, 0.3), lean: A.rnd(-0.35, 0.35) });
      sh.sort((a, b) => a.dy - b.dy);
      st.cry.push({ x, y, age: 0, life: A.rnd(2.2, 3.2), hue, light: A.toHex(A.mix(hue, '#ffffff', 0.55)), dark: A.toHex(A.mix(hue, '#000000', 0.25)), sh });
    }
    function shardUpd(p, dt) { p.vz -= 12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += dt * 8; if (p.z < p.gz) { p.z = p.gz; p.vz *= -0.3; p.vx *= 0.6; p.vy *= 0.6; } }
    function shardDraw(ctx, p, bx, by, a) { ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.fillStyle = A.rgb(p.c, 0.9 * a); ctx.beginPath(); ctx.moveTo(0, -p.r); ctx.lineTo(p.r * 0.6, p.r * 0.5); ctx.lineTo(-p.r * 0.6, p.r * 0.5); ctx.closePath(); ctx.fill(); ctx.restore(); }
    SIG.prismsovereign = {
      plateZ: 15.5,
      view: { k: 0.52, y: -3.6 },
      init(I, st) { st.ct = PER - 2; st.ev = 0; st.spin = 0; st.yaw = 0.3; st.dir = -1.2; st.cry = []; st.cs = 0; st.px = 0; st.py = 0; st.boom = 0; },
      tint() { return { c: [232, 238, 255], k: 0.34, e: 0.3, ol: 1.3 }; },
      light(I) { return { r: 10 + 3 * (I.st.ev || 0), c: '#ffffff', f: 0.6 + 0.6 * (I.st.ev || 0) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.boom = 0; }
        st.ev = evAt(st.ct);
        st.spin += dt * (0.7 + 9 * st.ev); st.yaw += dt * 0.15; st.dir += dt * (0.55 + 1.5 * st.ev);
        for (const c of st.cry) c.age += dt;
        for (const c of st.cry) if (c.age >= c.life && !c.dead) {
          c.dead = 1;
          if (!h.preview) for (let k = 0; k < 6 * I.q; k++) I.add({ x: c.x, y: c.y, z: h.z + A.rnd(0.3, 1.6), gz: h.z, vx: A.rnd(-2, 2), vy: A.rnd(-2, 2), vz: A.rnd(2, 5), life: A.rnd(0.8, 1.4), r: A.rnd(0.07, 0.16), rot: Math.random() * TAU, c: k % 2 ? c.hue : '#ffffff', upd: shardUpd, draw: shardDraw });
        }
        st.cry = st.cry.filter((c) => !c.dead);
        st.cs -= dt;
        if (st.cs <= 0) {
          st.cs = 0.32;
          const i = (Math.random() * 7) | 0, th = st.dir + (i - 3) * 0.17;
          spawnCrystal(st, h.x + Math.cos(th) * RF, h.y + Math.sin(th) * RF * 0.92, i);
        }
        if (st.ev > 0.6 && !st.boom) {
          st.boom = 1; I.glitchAmt = Math.max(I.glitchAmt, 0.2);
          for (let i = 0; i < 14; i++) { const th = (i / 14) * TAU; spawnCrystal(st, h.x + Math.cos(th) * (RF + 0.6), h.y + Math.sin(th) * (RF + 0.6) * 0.92, i); }
        }
        if (st.cry.length > 40) st.cry.splice(0, st.cry.length - 40);
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const pg = ctx.createRadialGradient(0, 0, 0, 0, 0, 6.5);
        pg.addColorStop(0, 'rgba(230,240,255,0.32)'); pg.addColorStop(1, 'rgba(230,240,255,0)');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, TAU); ctx.fill();
        // a band of every colour, turning
        K.add(ctx);
        const cg = ctx.createConicGradient(st.dir * 0.5, 0, 0);
        for (let i = 0; i <= 7; i++) cg.addColorStop(i / 7, HUE[i % 7]);
        ctx.globalAlpha = 0.32 + 0.3 * st.ev; ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(0, 0, RF + 0.55, 0, TAU); ctx.arc(0, 0, RF - 0.45, 0, TAU, true); ctx.fill();
        ctx.globalAlpha = 1;
        // caustics: light netted on the floor through the glass
        ctx.lineWidth = 0.05;
        for (let i = 0; i < 6; i++) {
          ctx.strokeStyle = A.rgb(HUE[(i + Math.floor(t)) % 7], 0.35);
          ctx.beginPath();
          for (let j = 0; j <= 40; j++) { const a = (j / 40) * TAU, r = 2.2 + i * 0.45 + 0.35 * Math.sin(a * (3 + i) + t * (0.8 + i * 0.2)); j ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
          ctx.stroke();
        }
        if (st.ev > 0) { const r = 1 + (1 - st.ev) * 12; ctx.strokeStyle = A.rgb('#ffffff', 0.7 * st.ev); ctx.lineWidth = 0.18; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
        K.norm(ctx);
        ctx.restore();
      },
      back(ctx, I, h) {
        const st = I.st;
        for (const c of st.cry) if (c.y <= h.y) crystal(ctx, I, h, c);
        prism(ctx, I, h);
        fan(ctx, I, h, false);
      },
      front(ctx, I, h) {
        const st = I.st;
        for (const c of st.cry) if (c.y > h.y) crystal(ctx, I, h, c);
        fan(ctx, I, h, true);
      },
      post(ctx, I, h) {
        if (!h.faces || !h.faces.length) return;
        // light split across you
        const st = I.st, t = I.t;
        K.add(ctx); facesPath(ctx, h.faces);
        const g = ctx.createLinearGradient(h.x - 1.2, 0, h.x + 1.2, 0), o = Math.floor(t * 3);
        for (let i = 0; i < 4; i++) g.addColorStop(i / 3, HUE[(o + i * 2) % 7]);
        ctx.globalAlpha = 0.16 + 0.2 * st.ev; ctx.fillStyle = g; ctx.fill(); ctx.globalAlpha = 1;
        K.norm(ctx);
      },
    };
  }

  // =====================================================================
  // CRIMSON ECLIPSE — a red moon crosses the sun over your head. While it crosses, every gap
  // between the leaves of light on the ground is a little crescent; at totality the corona
  // streams out, beads of light break along the rim, the ground goes dark with a red sunset all
  // the way round the horizon — and the moon keeps burning red. Then the diamond ring.
  // =====================================================================
  {
    const RED = '#ff2a3a', SUN = '#fff0d8', PER = 12, SR = 1.95, EZ = 8.7, TILT = -0.42;
    const off = (c) => (c < 3.6 ? -2.2 * (1 - c / 3.6) : c < 7 ? 0 : c < 10.4 ? 2.2 * ((c - 7) / 3.4) : 2.2 + (c - 10.4) * 0.6);
    const STRM = [];
    for (let i = 0; i < 18; i++) STRM.push({ a: (i / 18) * TAU + A.hash(i * 3.1) * 0.3, len: 1.8 + A.hash(i * 5.3) * 3.6, w: 0.22 + A.hash(i * 2.2) * 0.3, bend: (A.hash(i * 9.9) - 0.5) * 0.8 });
    const DAP = [];
    for (let i = 0; i < 34; i++) { const a = A.hash(i * 4.7) * TAU, r = 1.6 + Math.sqrt(A.hash(i * 1.9)) * 5; DAP.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, s: 0.16 + A.hash(i * 7.3) * 0.16 }); }
    function sky(ctx, I, h) {
      const st = I.st, t = I.t, o = st.o, cor = st.cor, cx = h.x, cy = BY(h.y - 1, h.z + EZ) + Math.sin(t * 0.7) * 0.1;
      const dx = Math.cos(TILT), dy = Math.sin(TILT), mx = cx + o * SR * dx, my = cy + o * SR * dy;
      const bare = cl(Math.abs(o) / 1.6);
      K.add(ctx);
      K.glow(ctx, '#ffd8a0', cx, cy, 5 + 3 * bare, 0.2 + 0.45 * bare);
      // the corona: streamers flowing out from behind the moon
      if (cor > 0.02) {
        K.glow(ctx, RED, cx, cy, 7.5, 0.55 * cor);
        K.glow(ctx, '#ffe0e0', cx, cy, SR * 2.1, 0.75 * cor);
        const SP = new Path2D(), LP = new Path2D();
        for (const s of STRM) {
          const a = s.a + t * 0.04, L = SR + s.len * (0.55 + 0.45 * cor) * (1 + 0.08 * Math.sin(t * 1.3 + s.a * 3)), ca = Math.cos(a), sa = Math.sin(a), b = a + s.bend;
          const tx = cx + Math.cos(b) * L, ty = cy + Math.sin(b) * L, qx = cx + ca * (SR + (L - SR) * 0.5), qy = cy + sa * (SR + (L - SR) * 0.5);
          SP.moveTo(cx + Math.cos(a - s.w) * SR, cy + Math.sin(a - s.w) * SR); SP.quadraticCurveTo(qx - sa * s.w * 0.7, qy + ca * s.w * 0.7, tx, ty); SP.quadraticCurveTo(qx + sa * s.w * 0.7, qy - ca * s.w * 0.7, cx + Math.cos(a + s.w) * SR, cy + Math.sin(a + s.w) * SR); SP.closePath();
          LP.moveTo(cx + ca * SR, cy + sa * SR); LP.quadraticCurveTo(qx, qy, tx, ty);
        }
        K.norm(ctx);
        ctx.fillStyle = A.rgb('#ff3a52', 0.42 * cor); ctx.fill(SP);
        K.add(ctx);
        ctx.fillStyle = A.rgb('#ff8090', 0.35 * cor); ctx.fill(SP);
        ctx.strokeStyle = A.rgb('#fff0f0', 0.6 * cor); ctx.lineWidth = 0.05; ctx.stroke(LP);
      }
      K.norm(ctx);
      // the sun
      const sg = ctx.createRadialGradient(cx, cy, 0, cx, cy, SR);
      sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.7, SUN); sg.addColorStop(1, '#ffc890');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, cy, SR, 0, TAU); ctx.fill();
      // the moon, burning at the edge
      ctx.fillStyle = '#140205'; ctx.beginPath(); ctx.arc(mx, my, SR * 1.005, 0, TAU); ctx.fill();
      const rg = ctx.createRadialGradient(mx, my, SR * 0.5, mx, my, SR);
      rg.addColorStop(0, 'rgba(120,0,16,0)'); rg.addColorStop(1, 'rgba(200,20,40,' + (0.35 + 0.4 * cor) + ')');
      ctx.fillStyle = rg; ctx.fill();
      K.add(ctx);
      ctx.strokeStyle = A.rgb(RED, 0.5 + 0.4 * cor); ctx.lineWidth = 0.08; ctx.beginPath(); ctx.arc(mx, my, SR, 0, TAU); ctx.stroke();
      // prominences peeking round the rim
      if (cor > 0.1) {
        ctx.fillStyle = A.rgb('#ff4a5a', 0.85 * cor);
        for (let i = 0; i < 5; i++) {
          const a = i * 1.37 + 0.4, hgt = 0.18 + 0.12 * Math.sin(t * 1.5 + i), ca = Math.cos(a), sa = Math.sin(a);
          ctx.beginPath(); ctx.moveTo(cx + Math.cos(a - 0.1) * SR, cy + Math.sin(a - 0.1) * SR); ctx.quadraticCurveTo(cx + ca * (SR + hgt * 2), cy + sa * (SR + hgt * 2), cx + Math.cos(a + 0.12) * SR, cy + Math.sin(a + 0.12) * SR); ctx.closePath(); ctx.fill();
        }
      }
      // beads of light and the diamond ring, on the side the moon is leaving uncovered
      const ao = Math.abs(o), ea = Math.atan2(dy, dx) + (o > 0 ? Math.PI : 0);
      if (ao > 0.005 && ao < 0.18) {
        for (let i = 0; i < 6; i++) { const a = ea + (i - 2.5) * 0.14, k = 0.5 + 0.5 * Math.sin(t * 9 + i * 2); K.glow(ctx, '#ffffff', cx + Math.cos(a) * SR, cy + Math.sin(a) * SR, 0.3 + 0.2 * k, 0.9); }
      }
      if (o > 0.02 && o < 0.45) {
        const k = Math.sin(Math.PI * (o - 0.02) / 0.43), px = cx + Math.cos(ea) * SR, py = cy + Math.sin(ea) * SR;
        K.glow(ctx, '#ffffff', px, py, 1.6 + 2.6 * k, k);
        ctx.fillStyle = A.rgb('#ffffff', k); K.flare(ctx, px, py, 1.2 + 3.5 * k, 0.05, 0.2); ctx.fill();
        ctx.strokeStyle = A.rgb('#fff0f0', 0.7 * k); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(cx, cy, SR * 1.04, 0, TAU); ctx.stroke();
      }
      // the stars that come out
      if (cor > 0.2) for (let i = 0; i < 14; i++) {
        const a = A.hash(i * 3.9) * TAU, r = 4 + A.hash(i * 7.7) * 4, k = (0.5 + 0.5 * Math.sin(t * 2 + i)) * cor;
        ctx.fillStyle = A.rgb('#ffffff', k); K.flare(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.6, 0.25, 0.15, 0); ctx.fill();
      }
      K.norm(ctx);
    }
    function emberUpd(p, dt) { p.vz += dt * 0.4; p.x += Math.sin(p.age * 2 + p.ph) * dt * 0.4; }
    SIG.crimsoneclipse = {
      plateZ: 16.5,
      view: { k: 0.5, y: -4 },
      init(I, st) { st.ct = 2.6; st.o = off(st.ct); st.cor = 0; st.em = 0; },
      tint(I) { const c = (I.st && I.st.cor) || 0; return { c: [60 - 30 * c, 8, 14], k: 0.6 + 0.3 * c, e: 0.04, ol: 1.6 }; },
      light(I) { const st = I.st; return st.cor > 0.3 ? { r: 9, c: RED, f: 0.55 } : { r: 11, c: '#ffd8b0', f: 0.5 + 0.4 * cl(Math.abs(st.o) / 1.5) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.o = off(st.ct);
        st.cor = Math.pow(cl(1 - Math.abs(st.o) / 0.4), 1.5);
        st.em += dt * (6 + 14 * st.cor) * I.q;
        while (st.em > 1) {
          st.em -= 1;
          const a = Math.random() * TAU, r = A.rnd(0.5, 5);
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.9, z: h.z + A.rnd(0, 1), vz: A.rnd(0.6, 1.4), life: A.rnd(1.5, 2.5), sz: A.rnd(0.06, 0.13), add: 1, ph: Math.random() * TAU, upd: emberUpd,
            draw(ctx, p, bx, by, al) { K.glow(ctx, RED, bx, by, p.sz * 5, al); ctx.fillStyle = A.rgb('#ffd0d0', al); ctx.fillRect(bx - p.sz * 0.4, by - p.sz * 0.4, p.sz * 0.8, p.sz * 0.8); } });
        }
      },
      ground(ctx, I, h) {
        const st = I.st, o = st.o, cor = st.cor;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // the shadow of the moon, and the sunset all round the horizon
        const ug = ctx.createRadialGradient(0, 0, 0, 0, 0, 9.5);
        ug.addColorStop(0, 'rgba(14,2,12,' + (0.22 + 0.55 * cor) + ')'); ug.addColorStop(0.68, 'rgba(20,2,14,' + (0.14 + 0.45 * cor) + ')'); ug.addColorStop(1, 'rgba(20,2,14,0)');
        ctx.fillStyle = ug; ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, TAU); ctx.fill();
        if (cor > 0.02) {
          const sg = ctx.createRadialGradient(0, 0, 6, 0, 0, 10.5);
          sg.addColorStop(0, 'rgba(255,80,40,0)'); sg.addColorStop(0.42, 'rgba(255,110,50,' + 0.5 * cor + ')'); sg.addColorStop(0.7, 'rgba(230,30,70,' + 0.35 * cor + ')'); sg.addColorStop(1, 'rgba(230,30,70,0)');
          ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, 10.5, 0, TAU); ctx.fill();
        }
        K.add(ctx);
        // pinhole crescents, the eclipse turned upside down on the ground
        const ao = Math.abs(o), lit = cl((ao - 0.06) / 0.4) * cl((2.6 - ao) / 0.5);
        if (lit > 0.01) {
          // a crescent: the sun's rim the long way round, then back along the moon's edge
          const th = TILT + (o > 0 ? Math.PI : 0), sh = Math.min(ao, 2.2), al = sh >= 2 ? 0 : Math.acos(sh / 2);
          ctx.beginPath();
          for (const d of DAP) {
            if (sh >= 2) { ctx.moveTo(d.x + d.s, d.y); ctx.arc(d.x, d.y, d.s, 0, TAU); continue; }
            const mx = d.x + Math.cos(th) * d.s * sh, my = d.y + Math.sin(th) * d.s * sh;
            ctx.moveTo(d.x + Math.cos(th + al) * d.s, d.y + Math.sin(th + al) * d.s);
            ctx.arc(d.x, d.y, d.s, th + al, th + TAU - al);
            ctx.arc(mx, my, d.s, th + Math.PI + al, th + Math.PI - al, true);
            ctx.closePath();
          }
          ctx.fillStyle = A.rgb('#ffe0b0', 0.6 * lit); ctx.fill();
        }
        K.norm(ctx);
        ctx.restore();
      },
      back(ctx, I, h) { sky(ctx, I, h); },
      post(ctx, I, h) {
        const st = I.st;
        if (st.cor > 0.05 && h.faces && h.faces.length) { K.add(ctx); ctx.lineJoin = 'round'; facesPath(ctx, h.faces); ctx.strokeStyle = A.rgb(RED, 0.55 * st.cor); ctx.lineWidth = 0.16; ctx.stroke(); K.norm(ctx); }
      },
    };
  }

  // =====================================================================
  // UMBRAL CHOIR — tall hooded shapes stand in a half-ring behind you, and they sing: hollow
  // mouths opening and closing, each in its own part, rings of sound rolling off them and
  // across the floor toward you. They follow you where you go. Every so often they lift their
  // heads together for the crescendo and the sound comes down on you as light.
  // =====================================================================
  {
    const VIO = '#9a6aff', INK = '#0a0412', PER = 10;
    const SING = [];
    // two rows in a half ring behind you: the back row taller
    for (let i = 0; i < 9; i++) {
      const back = i % 2 === 0, k = i / 8, mid = 1 - Math.abs(k - 0.5) * 2;
      SING.push({ a: Math.PI - 0.12 + k * (Math.PI + 0.24), r: back ? 6.1 : 5.1, H: (back ? 6.4 : 5.2) + A.hash(i * 2.7) * 1.2 + mid * 1.2, w: 0.85 + A.hash(i * 5.1) * 0.3, sp: 1.1 + A.hash(i * 3.3) * 1.0, ph: A.hash(i * 8.1) * TAU, i });
    }
    const NS = SING.length;
    const crAt = (c) => (c < 0.5 ? K.ease(c / 0.5) : c < 2.4 ? 1 - K.ease((c - 0.5) / 1.9) : 0);
    function singer(ctx, I, h, s) {
      const st = I.st, t = I.t, cr = st.cr;
      const wx = st.cx + Math.cos(s.a) * s.r, wy = st.cy + Math.sin(s.a) * s.r * 0.9;
      const bx = wx, by = BY(wy, h.z), Hs = s.H * C * (1 + 0.1 * cr) * (0.85 + 0.15 * cl(st.age * 2)), w = s.w;
      const sway = Math.sin(t * 0.5 + s.ph) * 0.16, lean = sway + (h.x - bx) * 0.025, lift = cr * 0.15;
      const sh = by - Hs * 0.66, hx = bx + lean, hy = by - Hs * 0.81 - lift;
      // robe, the hem fraying into smoke
      const P = new Path2D();
      P.moveTo(bx - w * 1.25, by);
      for (let k = 0; k <= 10; k++) { const u = k / 10; P.lineTo(bx - w * 1.25 + u * w * 2.5, by + 0.1 * Math.sin(u * 11 + t * 2 + s.ph) + (k % 2 ? 0.22 : 0)); }
      P.quadraticCurveTo(bx + w * 0.95, by - Hs * 0.35, bx + w * 0.82 + lean * 0.6, sh);
      // the hood, tall and drooping to a point
      P.quadraticCurveTo(bx + w * 0.6 + lean, hy + Hs * 0.02, bx + w * 0.42 + lean, hy - Hs * 0.08);
      P.quadraticCurveTo(hx + w * 0.25, hy - Hs * 0.2, hx + sway * 1.5 - w * 0.1, hy - Hs * 0.24);
      P.quadraticCurveTo(hx - w * 0.35, hy - Hs * 0.17, bx - w * 0.42 + lean, hy - Hs * 0.06);
      P.quadraticCurveTo(bx - w * 0.6 + lean, hy + Hs * 0.02, bx - w * 0.82 + lean * 0.6, sh);
      P.quadraticCurveTo(bx - w * 0.95, by - Hs * 0.35, bx - w * 1.25, by);
      P.closePath();
      // bell sleeves, hands hidden, held together
      const sl = new Path2D();
      for (const sd of [-1, 1]) {
        sl.moveTo(bx + sd * w * 0.8 + lean * 0.6, sh + Hs * 0.02);
        sl.quadraticCurveTo(bx + sd * w * 1.3, sh + Hs * 0.18, bx + sd * w * 1.15, sh + Hs * 0.33);
        sl.lineTo(bx + sd * w * 0.15 + lean * 0.3, sh + Hs * 0.3);
        sl.quadraticCurveTo(bx + sd * w * 0.5, sh + Hs * 0.15, bx + sd * w * 0.8 + lean * 0.6, sh + Hs * 0.02);
      }
      ctx.fillStyle = 'rgba(10,4,18,0.95)'; ctx.fill(P); ctx.fillStyle = 'rgba(18,8,30,0.97)'; ctx.fill(sl);
      K.add(ctx); ctx.lineJoin = 'round'; ctx.strokeStyle = A.rgb(VIO, 0.3 + 0.35 * cr); ctx.lineWidth = 0.05; ctx.stroke(P); ctx.strokeStyle = A.rgb(VIO, 0.18); ctx.stroke(sl); K.norm(ctx);
      // the opening of the hood: nothing inside but the mouth
      ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.ellipse(hx, hy, w * 0.33, Hs * 0.075, 0, 0, TAU); ctx.fill();
      const m = cr > 0.05 ? 0.6 + 0.9 * cr : 0.2 + 0.8 * Math.abs(Math.sin(t * s.sp + s.ph)), my = hy + Hs * 0.012;
      K.add(ctx);
      K.glow(ctx, VIO, hx, my, 0.45 + 0.5 * m, 0.5 + 0.35 * cr);
      ctx.fillStyle = A.rgb('#e8dcff', 0.9); ctx.beginPath(); ctx.ellipse(hx, my, 0.06 + 0.03 * m, 0.05 + 0.17 * m, 0, 0, TAU); ctx.fill();
      K.norm(ctx);
      ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.ellipse(hx, my + 0.01, 0.035 + 0.02 * m, 0.03 + 0.12 * m, 0, 0, TAU); ctx.fill();
      // the sound, rolling forward off it toward you
      const da = Math.atan2(BY(h.y, h.z + 2) - my, h.x - hx);
      K.add(ctx); ctx.lineWidth = 0.05; ctx.lineCap = 'round';
      for (let j = 0; j < 3; j++) {
        const u = (t * 0.6 * s.sp + j / 3 + s.ph) % 1, r = 0.35 + u * 2.4;
        ctx.strokeStyle = A.rgb(VIO, 0.5 * (1 - u) * (0.4 + 0.6 * m)); ctx.beginPath(); ctx.arc(hx, my, r, da - 0.55, da + 0.55); ctx.stroke();
      }
      ctx.lineCap = 'butt'; K.norm(ctx);
      s.mx = hx; s.my = my;
    }
    function wispUpd(p, dt) { p.z += dt * 0.5; p.x += p.vx * dt; }
    function wispDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb('#140a24', 0.55 * a * (1 - p.age / p.life)); ctx.beginPath(); ctx.arc(bx, by, 0.12 + p.age * 0.18, 0, TAU); ctx.fill(); }
    SIG.umbralchoir = {
      plateZ: 13,
      view: { k: 0.5, y: -3 },
      init(I, st) { st.ct = PER - 2; st.cr = 0; st.cx = null; st.cy = 0; st.age = 0; st.ws = 0; st.boom = 0; },
      tint() { return { c: [18, 10, 30], k: 0.82, e: 0.03, ol: 1.8 }; },
      light(I) { return { r: 8 + 3 * (I.st.cr || 0), c: VIO, f: 0.4 + 0.7 * (I.st.cr || 0) }; },
      update(I, dt, h) {
        const st = I.st;
        st.age += dt; st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.boom = 0; }
        st.cr = crAt(st.ct);
        if (st.cr > 0.8 && !st.boom) { st.boom = 1; I.glitchAmt = Math.max(I.glitchAmt, 0.25); }
        if (st.cx === null) { st.cx = h.x; st.cy = h.y; }
        const k = Math.min(1, dt * 1.4);
        st.cx += (h.x - st.cx) * k; st.cy += (h.y - st.cy) * k;
        const dx = st.cx - h.x, dy = st.cy - h.y, dl = Math.hypot(dx, dy);
        if (dl > 2.6) { st.cx = h.x + dx / dl * 2.6; st.cy = h.y + dy / dl * 2.6; }
        st.ws += dt * 9 * I.q;
        while (st.ws > 1) {
          st.ws -= 1;
          const s = SING[(Math.random() * NS) | 0];
          I.add({ x: st.cx + Math.cos(s.a) * s.r + A.rnd(-0.8, 0.8), y: st.cy + Math.sin(s.a) * s.r * 0.9, z: h.z + 0.1, vx: A.rnd(-0.3, 0.3), life: A.rnd(1.4, 2.2), upd: wispUpd, draw: wispDraw });
        }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, cr = st.cr;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 7);
        g.addColorStop(0, 'rgba(10,4,18,' + (0.55 + 0.25 * cr) + ')'); g.addColorStop(0.7, 'rgba(14,6,26,' + (0.35 + 0.2 * cr) + ')'); g.addColorStop(1, 'rgba(14,6,26,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fill();
        // the song rolling in across the floor, toward you
        K.add(ctx);
        for (let i = 0; i < 6; i++) {
          const u = 1 - ((t * 0.32 + i / 6) % 1), r = 0.6 + u * 5.6;
          ctx.strokeStyle = A.rgb(VIO, 0.32 * Math.sin(Math.PI * u)); ctx.lineWidth = 0.06 + 0.08 * (1 - u);
          ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 0.95, Math.PI * 2.05); ctx.stroke();
        }
        if (st.ct < 2.4) { const e = st.ct / 2.4, r = 0.8 + K.ease(e) * 13; ctx.strokeStyle = A.rgb('#e8dcff', 0.8 * (1 - e)); ctx.lineWidth = 0.1 + 0.4 * (1 - e); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
        K.norm(ctx);
        ctx.restore();
      },
      back(ctx, I, h) {
        const L = SING.slice().sort((a, b) => Math.sin(a.a) * a.r - Math.sin(b.a) * b.r);
        for (const s of L) if (Math.sin(s.a) <= 0.05) singer(ctx, I, h, s);
      },
      front(ctx, I, h) { for (const s of SING) if (Math.sin(s.a) > 0.05) singer(ctx, I, h, s); },
      post(ctx, I, h) {
        const st = I.st, cr = st.cr;
        if (cr < 0.03) return;
        // the crescendo comes down on you as light
        const tx = h.x, ty = BY(h.y, h.z + 2.6);
        K.add(ctx); ctx.lineCap = 'round';
        for (const s of SING) {
          if (s.mx === undefined) continue;
          ctx.strokeStyle = A.rgb(VIO, 0.35 * cr); ctx.lineWidth = 0.28; ctx.beginPath(); ctx.moveTo(s.mx, s.my); ctx.lineTo(tx, ty); ctx.stroke();
          ctx.strokeStyle = A.rgb('#f0e8ff', 0.6 * cr); ctx.lineWidth = 0.06; ctx.stroke();
        }
        if (h.faces && h.faces.length) { facesPath(ctx, h.faces); ctx.fillStyle = A.rgb(VIO, 0.4 * cr); ctx.fill(); }
        K.glow(ctx, '#e8dcff', tx, ty, 2.5, 0.6 * cr);
        ctx.lineCap = 'butt'; K.norm(ctx);
      },
    };
  }
})();
