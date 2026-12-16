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
  // CRIMSON ECLIPSE — a sun hangs over you and a red moon, a real ball nearer to you than the
  // sun, slides across in front of it. You shade your eyes and look up. At totality the corona
  // streams out in every direction round the black-red moon, beads of light break along the
  // rim, you drop your hand to stare — then the diamond ring flashes and you flinch from it.
  // Under you, every gap in the light on the ground is a little crescent.
  // =====================================================================
  {
    const RED = '#ff2a3a', SUN = '#fff0d8', PER = 12, SR = 1.42, MR = 1.5, CAMV = [0, C, S];
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const off = (c) => (c < 4 ? -4.2 * Math.pow(1 - c / 4, 1.5) : c < 7 ? 0.06 * ((c - 4) / 3 - 0.5) : c < 11 ? 0.03 + 4.2 * Math.pow((c - 7) / 4, 1.5) : 4.23 + (c - 11));
    // streamers: mostly across your view, some leaning toward you or away
    const U = [0, -S, C], STRM = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU + A.hash(i * 3.1) * 0.3, k = (A.hash(i * 7.7) - 0.5) * 1.1;
      STRM.push({ d: nrm([Math.cos(a), Math.sin(a) * U[1] + k * C, Math.sin(a) * U[2] + k * S]), len: 1.1 + A.hash(i * 5.3) * 2.2, w: 0.2 + A.hash(i * 2.2) * 0.22, bend: (A.hash(i * 9.9) - 0.5) * 0.9, i });
    }
    // marks on the moon, on its surface, turning slowly with it
    const MAR = [];
    for (let i = 0; i < 7; i++) { const a = A.hash(i * 4.4) * TAU, z = A.hash(i * 2.6) * 1.6 - 0.8, r = Math.sqrt(1 - z * z); MAR.push({ v: [Math.cos(a) * r, Math.sin(a) * r, z], s: 0.16 + A.hash(i * 6.2) * 0.22 }); }
    const DAP = [];
    for (let i = 0; i < 22; i++) { const a = A.hash(i * 4.7) * TAU, r = 0.9 + Math.sqrt(A.hash(i * 1.9)) * 1.45; DAP.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, s: 0.1 + A.hash(i * 7.3) * 0.09 }); }
    const sunAt = (I, h) => [h.x, h.y - 1.0, h.bz + 8.5 + Math.sin(I.t * 0.6) * 0.08];
    // the sun and the moon: solid, unbloomed, drawn behind you
    function bodies(ctx, I, h) {
      const st = I.st, t = I.t, o = st.o, cor = st.cor, c = st.S, x = c[0], y = BY(c[1], c[2]);
      const mx = x + o, my = y, ma = cl((4.0 - Math.abs(o)) / 0.8), bare = cl(Math.abs(o) / 1.8);
      K.add(ctx);
      K.glow(ctx, '#ffd8a0', x, y, 4.2 + 2.4 * bare, 0.25 + 0.45 * bare);
      if (cor > 0.02) { K.glow(ctx, RED, x, y, 6, 0.5 * cor); K.glow(ctx, '#ffc8d0', x, y, SR * 2.1, 0.4 * cor); }
      K.norm(ctx);
      const sg = ctx.createRadialGradient(x, y, 0, x, y, SR);
      sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.65, SUN); sg.addColorStop(1, '#ffb070');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, SR, 0, TAU); ctx.fill();
      if (ma <= 0.01) return;
      ctx.globalAlpha = ma;
      // the moon: lit from behind, so its face is dark, burning red at the edge
      ctx.fillStyle = '#17030a'; ctx.beginPath(); ctx.arc(mx, my, MR, 0, TAU); ctx.fill();
      ctx.save(); ctx.clip();
      const rot = t * 0.08, cr = Math.cos(rot), sr = Math.sin(rot);
      for (const M of MAR) {
        const vx = M.v[0] * cr - M.v[1] * sr, vy = M.v[0] * sr + M.v[1] * cr, vz = M.v[2], f = vy * C + vz * S;
        if (f <= 0.05) continue;
        const px = vx, py = vy * S - vz * C;
        ctx.save(); ctx.translate(mx + px * MR * 0.95, my + py * MR * 0.95); ctx.rotate(Math.atan2(py, px)); ctx.scale(f, 1);
        ctx.fillStyle = 'rgba(70,6,16,0.55)'; ctx.beginPath(); ctx.arc(0, 0, M.s * MR * 0.6, 0, TAU); ctx.fill();
        ctx.restore();
      }
      const rg = ctx.createRadialGradient(mx, my, MR * 0.45, mx, my, MR);
      rg.addColorStop(0, 'rgba(120,0,16,0)'); rg.addColorStop(0.8, 'rgba(150,10,28,' + (0.2 + 0.3 * cor) + ')'); rg.addColorStop(1, 'rgba(230,30,50,' + (0.45 + 0.4 * cor) + ')');
      ctx.fillStyle = rg; ctx.fillRect(mx - MR, my - MR, MR * 2, MR * 2);
      // the side toward the sun catches a thin crescent of fire
      if (Math.abs(o) > 0.05) {
        const s = -Math.sign(o), k = cl(Math.abs(o) / 1.2);
        const lg = ctx.createLinearGradient(mx + s * MR, my, mx + s * MR * 0.55, my);
        lg.addColorStop(0, 'rgba(255,90,60,' + 0.55 * k + ')'); lg.addColorStop(1, 'rgba(255,90,60,0)');
        ctx.fillStyle = lg; ctx.fillRect(mx - MR, my - MR, MR * 2, MR * 2);
      }
      ctx.restore();
      ctx.strokeStyle = A.rgb(RED, 0.55 + 0.4 * cor); ctx.lineWidth = 0.07; ctx.beginPath(); ctx.arc(mx, my, MR, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // the corona, the beads and the diamond ring: light, so they bloom
    function corona(ctx, I, h) {
      const st = I.st, t = I.t, o = st.o, cor = st.cor, c = st.S, x = c[0], y = BY(c[1], c[2]), mx = x + o;
      ctx.save();
      // nothing of the light shows through the moon
      ctx.beginPath(); ctx.rect(x - 30, y - 30, 60, 60); ctx.arc(mx, y, MR * 0.99, 0, TAU, true); ctx.clip();
      K.add(ctx);
      if (cor > 0.02) {
        const rot = t * 0.06, cr = Math.cos(rot), sr = Math.sin(rot);
        const SP = new Path2D(), LP = new Path2D();
        for (const s of STRM) {
          const d = [s.d[0] * cr - s.d[1] * sr, s.d[0] * sr + s.d[1] * cr, s.d[2]];
          const side = nrm([d[1] * CAMV[2] - d[2] * CAMV[1], d[2] * CAMV[0] - d[0] * CAMV[2], d[0] * CAMV[1] - d[1] * CAMV[0]]);
          const L = SR + s.len * (0.55 + 0.45 * cor) * (1 + 0.08 * Math.sin(t * 1.3 + s.i)), Lm = SR + (L - SR) * 0.5;
          const b = [d[0] * SR, d[1] * SR * S - d[2] * SR * C];
          const m = [d[0] * Lm + side[0] * s.bend, (d[1] * Lm + side[1] * s.bend) * S - (d[2] * Lm + side[2] * s.bend) * C];
          const e = [d[0] * L + side[0] * s.bend * 1.6, (d[1] * L + side[1] * s.bend * 1.6) * S - (d[2] * L + side[2] * s.bend * 1.6) * C];
          let px = -b[1], py = b[0]; const pl = Math.hypot(px, py) || 1; px /= pl; py /= pl;
          const w = s.w * (0.5 + 0.5 * Math.hypot(b[0], b[1]) / SR);
          SP.moveTo(x + b[0] + px * w, y + b[1] + py * w); SP.quadraticCurveTo(x + m[0] + px * w * 0.6, y + m[1] + py * w * 0.6, x + e[0], y + e[1]);
          SP.quadraticCurveTo(x + m[0] - px * w * 0.6, y + m[1] - py * w * 0.6, x + b[0] - px * w, y + b[1] - py * w); SP.closePath();
          LP.moveTo(x + b[0], y + b[1]); LP.quadraticCurveTo(x + m[0], y + m[1], x + e[0], y + e[1]);
        }
        ctx.fillStyle = A.rgb('#ff2a40', 0.34 * cor); ctx.fill(SP);
        ctx.fillStyle = A.rgb('#ff7088', 0.1 * cor); ctx.fill(SP);
        ctx.strokeStyle = A.rgb('#ffd0d8', 0.32 * cor); ctx.lineWidth = 0.045; ctx.stroke(LP);
        // prominences peeking round the rim
        ctx.fillStyle = A.rgb('#ff4a5a', 0.85 * cor);
        for (let i = 0; i < 5; i++) {
          const a = i * 1.37 + 0.4, hg = 0.16 + 0.1 * Math.sin(t * 1.5 + i), ca = Math.cos(a), sa = Math.sin(a);
          ctx.beginPath(); ctx.moveTo(mx + Math.cos(a - 0.1) * MR, y + Math.sin(a - 0.1) * MR); ctx.quadraticCurveTo(mx + ca * (MR + hg * 2), y + sa * (MR + hg * 2), mx + Math.cos(a + 0.12) * MR, y + Math.sin(a + 0.12) * MR); ctx.closePath(); ctx.fill();
        }
        // stars come out
        for (let i = 0; i < 12; i++) {
          const a = A.hash(i * 3.9) * TAU, r = 3.6 + A.hash(i * 7.7) * 3, k = (0.5 + 0.5 * Math.sin(t * 2 + i)) * cor;
          ctx.fillStyle = A.rgb('#ffffff', k); K.flare(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7, 0.22, 0.15, 0); ctx.fill();
        }
      }
      // beads of light, and the diamond ring, on the side the moon is leaving uncovered
      const ao = Math.abs(o), ea = o > 0 ? Math.PI : 0;
      if (ao > 0.005 && ao < 0.2) {
        for (let i = 0; i < 6; i++) { const a = ea + (i - 2.5) * 0.15, k = 0.5 + 0.5 * Math.sin(t * 9 + i * 2); K.glow(ctx, '#ffffff', x + Math.cos(a) * SR, y + Math.sin(a) * SR, 0.28 + 0.18 * k, 0.9); }
      }
      if (st.dr > 0.01) {
        const k = st.dr, px = x + Math.cos(ea) * SR, py = y + Math.sin(ea) * SR;
        K.glow(ctx, '#ffffff', px, py, 1.4 + 2.4 * k, k);
        ctx.fillStyle = A.rgb('#ffffff', k); K.flare(ctx, px, py, 1.1 + 3.2 * k, 0.05, 0.2); ctx.fill();
        ctx.strokeStyle = A.rgb('#fff0f0', 0.7 * k); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(mx, y, MR * 1.03, 0, TAU); ctx.stroke();
      }
      K.norm(ctx);
      ctx.restore();
    }
    function emberUpd(p, dt) { p.vz += dt * 0.4; p.x += Math.sin(p.age * 2 + p.ph) * dt * 0.4; }
    SIG.crimsoneclipse = {
      plateZ: 13.9,
      view: { k: 0.5, y: -4 },
      init(I, st) { st.ct = 2.4; st.o = off(st.ct); st.cor = 0; st.em = 0; st.dr = 0; st.S = [0, 0, 0]; st.awe = 0; st.fl = 0; },
      tint(I) { const c = (I.st && I.st.cor) || 0; return { c: [255 - 195 * c, 214 - 208 * c, 196 - 182 * c], k: 0.2 + 0.58 * c, e: 0.02, ol: 1.5 }; },
      light(I) { const st = I.st; return st.cor > 0.3 ? { r: 9, c: RED, f: 0.6 } : { r: 11, c: '#ffd8b0', f: 0.5 + 0.4 * cl(Math.abs(st.o) / 1.5) }; },
      // at totality you lower your hand and stare; the diamond ring makes you flinch
      pose(I) {
        const st = I.st, a = st.awe || 0, f = st.fl || 0;
        if (a < 0.01 && f < 0.01) return {};
        const cur = (I.mant && I.mant.cur) || {}, m = (k, v, w) => (cur[k] || 0) * (1 - w) + v * w;
        const o = { armR: m('armR', 0.3, a), armRside: m('armRside', -0.28, a), armL: m('armL', 0.3, a), armLside: m('armLside', 0.34, a), look: m('look', 0.66, a), lean: m('lean', -0.04, a) };
        if (f > 0.01) { o.armR = o.armR * (1 - f) + 2.7 * f; o.armRside = o.armRside * (1 - f) - 0.8 * f; o.look = o.look * (1 - f) + 0.28 * f; o.lean = o.lean * (1 - f) - 0.16 * f; }
        return o;
      },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.o = off(st.ct);
        st.cor = Math.pow(cl(1 - Math.abs(st.o) / 0.5), 1.5);
        st.dr = st.o > 0.02 && st.o < 0.5 ? Math.sin(Math.PI * (st.o - 0.02) / 0.48) : 0;
        st.S = sunAt(I, h);
        st.awe += ((st.cor > 0.6 ? 1 : 0) - st.awe) * Math.min(1, dt * 3);
        st.fl += ((st.dr > 0.15 ? 1 : 0) - st.fl) * Math.min(1, dt * (st.dr > 0.15 ? 14 : 2.5));
        st.em += dt * (4 + 12 * st.cor) * I.q;
        while (st.em > 1) {
          st.em -= 1;
          const a = Math.random() * TAU, r = A.rnd(0.5, 2.6);
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.9, z: h.z + A.rnd(0, 1), vz: A.rnd(0.6, 1.4), life: A.rnd(1.5, 2.5), sz: A.rnd(0.06, 0.12), add: 1, ph: Math.random() * TAU, upd: emberUpd,
            draw(ctx, p, bx, by, al) { K.glow(ctx, RED, bx, by, p.sz * 5, al); ctx.fillStyle = A.rgb('#ffd0d0', al); ctx.fillRect(bx - p.sz * 0.4, by - p.sz * 0.4, p.sz * 0.8, p.sz * 0.8); } });
        }
      },
      ground(ctx, I, h) {
        const st = I.st, o = st.o, cor = st.cor;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const ug = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.7);
        ug.addColorStop(0, 'rgba(14,2,12,' + (0.4 + 0.4 * cor) + ')'); ug.addColorStop(0.7, 'rgba(26,2,14,' + (0.25 + 0.35 * cor) + ')'); ug.addColorStop(1, 'rgba(26,2,14,0)');
        ctx.fillStyle = ug; ctx.beginPath(); ctx.arc(0, 0, 2.7, 0, TAU); ctx.fill();
        K.add(ctx);
        if (cor > 0.02) { ctx.strokeStyle = A.rgb(RED, 0.55 * cor); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(0, 0, 2.45, 0, TAU); ctx.stroke(); }
        // pinhole crescents: the eclipse, upside down on the ground
        const ao = Math.abs(o), lit = cl((ao - 0.06) / 0.4) * cl((3 - ao) / 0.5);
        if (lit > 0.01) {
          const th = o > 0 ? Math.PI : 0, sh = Math.min(ao / SR, 2.2), al = sh >= 2 ? 0 : Math.acos(sh / 2);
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
      solidBack(ctx, I, h) { bodies(ctx, I, h); },
      back(ctx, I, h) { corona(ctx, I, h); },
      post(ctx, I, h) {
        const st = I.st;
        if (st.dr > 0.05 && h.faces && h.faces.length) { K.add(ctx); facesPath(ctx, h.faces); ctx.fillStyle = A.rgb('#fff0e0', 0.25 * st.dr); ctx.fill(); K.norm(ctx); }
      },
    };
  }

  // =====================================================================
  // UMBRAL CHOIR — seven robed singers stand round your back and sides, solid, hooded, faces
  // nothing but dark with two lit eyes and a singing mouth. They hold glowing hymnals, sway, and
  // sing; rings of sound roll off them toward you. You conduct them. Every so often they lift
  // their heads together for the crescendo, your arms go up, and light pours down on you.
  // =====================================================================
  {
    const VIO = '#9a6aff', PER = 10, CAMV = [0, C, S];
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const P2 = (p) => [p[0], BY(p[1], p[2])];
    const LW = nrm([-0.5, 0.45, 0.75]);
    const SING = [];
    for (let i = 0; i < 7; i++) {
      const u = i / 6, mid = 1 - Math.abs(u - 0.5) * 2;
      SING.push({ a: Math.PI / 2 + 1.3 + u * (TAU - 2.6), r: 3.5 + (i % 2) * 0.5, H: 3.6 + A.hash(i * 2.7) * 0.6 + mid * 0.7, w: 0.84 + A.hash(i * 5.1) * 0.16, sp: 1.1 + A.hash(i * 3.3) * 1.0, ph: A.hash(i * 8.1) * TAU, i });
    }
    const NS = SING.length, NF = 10;
    const crAt = (c) => (c < 0.6 ? K.ease(c / 0.6) : c < 2.6 ? 1 - K.ease((c - 0.6) / 2.0) : 0);
    // a singer's frame this frame: where it stands, which way it faces, how it sways
    function frame(I, h, s) {
      const st = I.st, t = I.t, cr = st.cr;
      const B = [st.cx + Math.cos(s.a) * s.r, st.cy + Math.sin(s.a) * s.r, h.z];
      let nx = h.x - B[0], ny = h.y - B[1]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const ex = -ny, ey = nx, sway = Math.sin(t * 0.5 + s.ph) * 0.18;
      const H = s.H * (0.85 + 0.15 * cl(st.age * 2)), hs = H * 0.66, w = s.w;
      const T = [B[0] + nx * 0.12 + ex * sway, B[1] + ny * 0.12 + ey * sway, B[2] + hs];
      const lift = -0.12 + 1.0 * cr, cl1 = Math.cos(lift), sl1 = Math.sin(lift);
      const nf = [nx * cl1, ny * cl1, sl1], hr = 0.46 * w;
      const Hc = [T[0] + ex * sway * 0.3 - nx * 0.05, T[1] + ey * sway * 0.3 - ny * 0.05, T[2] + hr * 0.78 + 0.1 * cr];
      return { B, T, H, hs, w, nx, ny, ex, ey, nf, hr, Hc, d: B[1] * C };
    }
    function robe(ctx, F) {
      const { B, T, hs, w } = F, rb = 0.95 * w, rt = 0.42 * w, base = Math.atan2(F.ny, F.nx);
      const slope = (rb - rt) / hs, vis = [];
      for (let k = 0; k < NF; k++) {
        const a0 = base + (k / NF) * TAU, a1 = base + ((k + 1) / NF) * TAU, am = (a0 + a1) / 2;
        const n = nrm([Math.cos(am), Math.sin(am), slope]);
        if (dot(n, CAMV) <= 0) continue;
        const lit = Math.max(0, dot(n, LW));
        const q = [P2([B[0] + Math.cos(a0) * rb, B[1] + Math.sin(a0) * rb, B[2]]), P2([B[0] + Math.cos(a1) * rb, B[1] + Math.sin(a1) * rb, B[2]]), P2([T[0] + Math.cos(a1) * rt, T[1] + Math.sin(a1) * rt, T[2]]), P2([T[0] + Math.cos(a0) * rt, T[1] + Math.sin(a0) * rt, T[2]])];
        const col = A.rgb(A.mix('#0c0516', '#3c2268', lit * 0.9 + 0.1));
        ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 0.025;
        ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo(q[1][0], q[1][1]); ctx.lineTo(q[2][0], q[2][1]); ctx.lineTo(q[3][0], q[3][1]); ctx.closePath(); ctx.fill(); ctx.stroke();
        vis.push(q);
      }
      // a ragged hem and a violet rim where the robe turns away from you
      if (vis.length) {
        ctx.strokeStyle = A.rgb(VIO, 0.4); ctx.lineWidth = 0.05; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(vis[0][3][0], vis[0][3][1]); ctx.lineTo(vis[0][0][0], vis[0][0][1]);
        const l = vis[vis.length - 1]; ctx.moveTo(l[2][0], l[2][1]); ctx.lineTo(l[1][0], l[1][1]); ctx.stroke();
        ctx.fillStyle = '#0a0412';
        for (const q of vis) { ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo((q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2 + 0.2); ctx.lineTo(q[1][0], q[1][1]); ctx.closePath(); ctx.fill(); }
      }
    }
    // the hood: a rounded head with a point falling back, and the face, which is nothing
    function hood(ctx, I, F, s, m) {
      const { Hc, hr, nf } = F, t = I.t, cr = I.st.cr;
      const tip = [Hc[0] - nf[0] * 0.5, Hc[1] - nf[1] * 0.5, Hc[2] + 0.42 - nf[2] * 0.3];
      const c2 = P2(Hc), tp = P2(tip), tipBehind = tip[1] * C + tip[2] * S < Hc[1] * C + Hc[2] * S;
      const drawTip = () => {
        let ax = tp[0] - c2[0], ay = tp[1] - c2[1]; const al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al;
        ctx.fillStyle = '#160a26'; ctx.beginPath(); ctx.moveTo(c2[0] - ay * hr * 0.92, c2[1] + ax * hr * 0.92); ctx.quadraticCurveTo(c2[0] + ax * al * 0.6 - ay * hr * 0.3, c2[1] + ay * al * 0.6 + ax * hr * 0.3, tp[0], tp[1]); ctx.quadraticCurveTo(c2[0] + ax * al * 0.6 + ay * hr * 0.3, c2[1] + ay * al * 0.6 - ax * hr * 0.3, c2[0] + ay * hr * 0.92, c2[1] - ax * hr * 0.92); ctx.fill();
      };
      if (tipBehind) drawTip();
      const g = ctx.createRadialGradient(c2[0] - hr * 0.35, c2[1] - hr * 0.4, hr * 0.05, c2[0], c2[1], hr);
      g.addColorStop(0, '#6a4aa8'); g.addColorStop(0.55, '#33205a'); g.addColorStop(1, '#120a22');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c2[0], c2[1], hr, 0, TAU); ctx.fill();
      // the face: an opening on the front of the hood, foreshortened as it turns
      const f = dot(nf, CAMV);
      if (f > 0.02) {
        const e1 = nrm([-F.ny, F.nx, 0]), e2 = cross(nf, e1), O = P2([Hc[0] + nf[0] * hr * 0.72, Hc[1] + nf[1] * hr * 0.72, Hc[2] + nf[2] * hr * 0.72]);
        const p1 = [e1[0], e1[1] * S - e1[2] * C], p2 = [e2[0], e2[1] * S - e2[2] * C];
        ctx.save(); ctx.beginPath(); ctx.arc(c2[0], c2[1], hr, 0, TAU); ctx.clip();
        ctx.transform(p1[0], p1[1], p2[0], p2[1], O[0], O[1]);
        ctx.globalAlpha = cl(f * 5);
        ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.ellipse(0, 0, hr * 0.6, hr * 0.74, 0, 0, TAU); ctx.fill();
        K.add(ctx);
        const eg = 0.75 + 0.25 * cr;
        for (const sx of [-1, 1]) { ctx.fillStyle = A.rgb('#e8dcff', eg); ctx.beginPath(); ctx.ellipse(sx * hr * 0.23, hr * 0.2, hr * 0.12, hr * 0.075, 0, 0, TAU); ctx.fill(); K.glow(ctx, VIO, sx * hr * 0.23, hr * 0.2, hr * 0.4, 0.6); }
        ctx.fillStyle = A.rgb(VIO, 0.6 + 0.4 * cr); ctx.beginPath(); ctx.ellipse(0, -hr * 0.24, hr * (0.08 + 0.06 * m), hr * (0.05 + 0.24 * m), 0, 0, TAU); ctx.fill();
        K.norm(ctx);
        ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.ellipse(0, -hr * 0.24, hr * (0.045 + 0.035 * m), hr * (0.02 + 0.16 * m), 0, 0, TAU); ctx.fill();
        ctx.restore();
        F.O = O; F.f = f;
      } else F.O = null;
      ctx.strokeStyle = A.rgb(VIO, 0.35 + 0.3 * cr); ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(c2[0], c2[1], hr * 0.98, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
      if (!tipBehind) drawTip();
    }
    // sleeves held together in front, and an open hymnal glowing up into the hood
    function book(ctx, I, F) {
      const { B, T, hs, w, nx, ny, ex, ey } = F, cr = I.st.cr;
      const bk = [B[0] + nx * w * 0.72, B[1] + ny * w * 0.72, B[2] + hs * 0.74];
      const pn = nrm([-nx * 0.55, -ny * 0.55, 0.85]), up = cross([ex, ey, 0], pn);
      ctx.lineCap = 'round';
      for (const sd of [-1, 1]) {
        const sh = P2([T[0] + ex * sd * w * 0.4, T[1] + ey * sd * w * 0.4, T[2] - 0.1]), hd = P2([bk[0] + ex * sd * 0.24 - nx * 0.1, bk[1] + ey * sd * 0.24 - ny * 0.1, bk[2] - 0.12]);
        ctx.strokeStyle = '#120820'; ctx.lineWidth = 0.32; ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(hd[0], hd[1]); ctx.stroke();
        ctx.strokeStyle = 'rgba(80,50,140,0.5)'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(sh[0] - 0.08, sh[1] - 0.06); ctx.lineTo(hd[0] - 0.08, hd[1] - 0.06); ctx.stroke();
      }
      ctx.lineCap = 'butt';
      // two pages in a shallow V
      const sp = (a, b) => P2([bk[0] + ex * a + up[0] * b + pn[0] * Math.abs(a) * 0.35, bk[1] + ey * a + up[1] * b + pn[1] * Math.abs(a) * 0.35, bk[2] + up[2] * b + pn[2] * Math.abs(a) * 0.35]);
      const pf = dot(pn, CAMV) > 0;
      for (const sd of [-1, 1]) {
        const q = [sp(0, -0.2), sp(sd * 0.34, -0.2), sp(sd * 0.34, 0.2), sp(0, 0.2)];
        ctx.fillStyle = pf ? A.rgb(A.mix('#c8b8f0', '#ffffff', cr)) : '#2a1440';
        ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(q[i][0], q[i][1]); ctx.closePath(); ctx.fill();
        if (pf) {
          ctx.strokeStyle = 'rgba(90,60,160,0.55)'; ctx.lineWidth = 0.02; ctx.beginPath();
          for (let j = 1; j < 5; j++) { const v = -0.2 + j * 0.08, a = sp(sd * 0.06, v), b = sp(sd * 0.29, v); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
          ctx.stroke();
        }
      }
      const bc = P2(bk);
      K.add(ctx); K.glow(ctx, VIO, bc[0], bc[1], 0.75 + 0.5 * cr, 0.35 + 0.4 * cr); K.norm(ctx);
    }
    function singer(ctx, I, h, s) {
      const st = I.st, t = I.t, cr = st.cr, F = s.F;
      const m = cr > 0.05 ? 0.6 + 0.4 * cr : 0.2 + 0.8 * Math.abs(Math.sin(t * s.sp + s.ph));
      robe(ctx, F);
      // the hymnal is in front of the robe when it faces you, behind the hood
      book(ctx, I, F);
      hood(ctx, I, F, s, m);
      s.m = m;
    }
    function solid(ctx, I, h, front) {
      const L = [];
      for (const s of SING) if (s.F && (s.F.B[1] >= h.y) === front) L.push(s);
      L.sort((a, b) => a.F.d - b.F.d);
      for (const s of L) singer(ctx, I, h, s);
    }
    // the song: rings that roll off each mouth toward you
    function rings(ctx, I, h, front) {
      const t = I.t, cr = I.st.cr, hd = K.head(h, 0.2);
      K.add(ctx); ctx.lineWidth = 0.05;
      for (const s of SING) {
        const F = s.F;
        if (!F || !F.O) continue;
        const o = [F.Hc[0] + F.nf[0] * F.hr, F.Hc[1] + F.nf[1] * F.hr, F.Hc[2] + F.nf[2] * F.hr];
        const dd = nrm([hd[0] - o[0], hd[1] - o[1], hd[2] - o[2]]), dl = Math.hypot(hd[0] - o[0], hd[1] - o[1], hd[2] - o[2]);
        const e1 = nrm([-dd[1], dd[0], 0]), e2 = cross(dd, e1), p1 = [e1[0], e1[1] * S - e1[2] * C], p2 = [e2[0], e2[1] * S - e2[2] * C];
        for (let j = 0; j < 3; j++) {
          const u = (t * 0.55 * s.sp + j / 3 + s.ph) % 1, c = [o[0] + dd[0] * dl * u * 0.7, o[1] + dd[1] * dl * u * 0.7, o[2] + dd[2] * dl * u * 0.7];
          if ((c[1] >= h.y) !== front) continue;
          const r = 0.18 + u * 0.75, al = 0.55 * (1 - u) * cl(u * 6) * (0.4 + 0.6 * (s.m || 0.5)) * (1 + cr);
          if (al < 0.02) continue;
          const q = P2(c);
          ctx.save(); ctx.transform(p1[0], p1[1], p2[0], p2[1], q[0], q[1]);
          ctx.strokeStyle = A.rgb(VIO, Math.min(1, al)); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
          ctx.restore();
        }
      }
      K.norm(ctx);
    }
    function wispUpd(p, dt) { p.z += dt * 0.5; p.x += p.vx * dt; }
    function wispDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb('#140a24', 0.5 * a * (1 - p.age / p.life)); ctx.beginPath(); ctx.arc(bx, by, 0.1 + p.age * 0.16, 0, TAU); ctx.fill(); }
    SIG.umbralchoir = {
      plateZ: 8.7,
      view: { k: 0.55, y: -2.6 },
      init(I, st) { st.ct = PER - 2; st.cr = 0; st.cx = null; st.cy = 0; st.age = 0; st.ws = 0; st.boom = 0; st.up = 0; },
      tint(I) { const c = (I.st && I.st.cr) || 0; return { c: [170, 130, 255], k: 0.3 + 0.12 * c, e: 0.03 + 0.12 * c, ol: 1.6 }; },
      light(I) { return { r: 8 + 3 * (I.st.cr || 0), c: VIO, f: 0.5 + 0.7 * (I.st.cr || 0) }; },
      // the crescendo: both arms go up and you look up into the light
      pose(I) {
        const b = I.st.up || 0;
        if (b < 0.01) return {};
        const cur = (I.mant && I.mant.cur) || {}, m = (k, v) => (cur[k] || 0) * (1 - b) + v * b;
        return { armL: m('armL', 2.75), armR: m('armR', 2.75), armLside: m('armLside', 0.5), armRside: m('armRside', -0.5), look: m('look', 0.5), lean: m('lean', -0.1) };
      },
      update(I, dt, h) {
        const st = I.st;
        st.age += dt; st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.boom = 0; }
        st.cr = crAt(st.ct);
        st.up += ((st.ct < 2.2 ? 1 : 0) - st.up) * Math.min(1, dt * (st.ct < 2.2 ? 9 : 3));
        if (st.cr > 0.8 && !st.boom) { st.boom = 1; I.glitchAmt = Math.max(I.glitchAmt, 0.2); }
        if (st.cx === null) { st.cx = h.x; st.cy = h.y; }
        const k = Math.min(1, dt * 1.6);
        st.cx += (h.x - st.cx) * k; st.cy += (h.y - st.cy) * k;
        const dx = st.cx - h.x, dy = st.cy - h.y, dl = Math.hypot(dx, dy);
        if (dl > 1.3) { st.cx = h.x + dx / dl * 1.3; st.cy = h.y + dy / dl * 1.3; }
        for (const s of SING) s.F = frame(I, h, s);
        st.ws += dt * 7 * I.q;
        while (st.ws > 1) {
          st.ws -= 1;
          const s = SING[(Math.random() * NS) | 0], a = Math.random() * TAU;
          I.add({ x: s.F.B[0] + Math.cos(a) * 0.8, y: s.F.B[1] + Math.sin(a) * 0.8, z: h.z + 0.1, vx: A.rnd(-0.3, 0.3), life: A.rnd(1.2, 2), upd: wispUpd, draw: wispDraw });
        }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, cr = st.cr;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.7);
        g.addColorStop(0, 'rgba(10,4,18,' + (0.55 + 0.2 * cr) + ')'); g.addColorStop(0.7, 'rgba(14,6,26,' + (0.32 + 0.2 * cr) + ')'); g.addColorStop(1, 'rgba(14,6,26,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 2.7, 0, TAU); ctx.fill();
        K.add(ctx);
        for (let i = 0; i < 3; i++) {
          const u = 1 - ((t * 0.4 + i / 3) % 1), r = 0.5 + u * 2;
          ctx.strokeStyle = A.rgb(VIO, 0.3 * Math.sin(Math.PI * u)); ctx.lineWidth = 0.05;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        }
        if (cr > 0.02) { ctx.fillStyle = A.rgb('#d8c8ff', 0.3 * cr); ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, TAU); ctx.fill(); }
        K.norm(ctx);
        ctx.restore();
      },
      solidBack(ctx, I, h) { solid(ctx, I, h, false); },
      solidFront(ctx, I, h) { solid(ctx, I, h, true); },
      back(ctx, I, h) { rings(ctx, I, h, false); },
      front(ctx, I, h) { rings(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st, cr = st.cr;
        if (cr < 0.03) return;
        // the crescendo comes down on you as light
        const x = h.x, top = BY(h.y, h.bz + 15), hy = BY(h.y, h.bz + 5.5), fy = BY(h.y, h.z);
        K.add(ctx);
        const lg = ctx.createLinearGradient(0, top, 0, fy);
        lg.addColorStop(0, A.rgb('#e8dcff', 0)); lg.addColorStop(0.55, A.rgb('#e8dcff', 0.32 * cr)); lg.addColorStop(1, A.rgb(VIO, 0.18 * cr));
        ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(x - 0.9, top); ctx.lineTo(x + 0.9, top); ctx.lineTo(x + 1.9, fy); ctx.lineTo(x - 1.9, fy); ctx.closePath(); ctx.fill();
        if (h.faces && h.faces.length) { facesPath(ctx, h.faces); ctx.fillStyle = A.rgb(VIO, 0.22 * cr); ctx.fill(); }
        K.glow(ctx, '#f0e8ff', x, hy, 2.2, 0.5 * cr);
        K.norm(ctx);
      },
    };
  }
})();
