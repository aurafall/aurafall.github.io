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
  // SINGULARITY — you are the hole. Your body is the dark; the world around you is pulled
  // straight in toward it (no swirl, no disk: just the fall), the floor tears up in pieces and
  // goes in, and every few seconds it all crushes inward and rebounds in a flash of light.
  // =====================================================================
  {
    const CZ = 2.2, PER = 8, CR = 1.0, BOUNCE = 1.25;
    const VIO = '#b48cff', VIO2 = '#7a4aff';
    const ORB = [];
    for (let i = 0; i < 9; i++) ORB.push({ inc: 0.35 + (i % 3) * 0.55, node: i * 0.7, r: 1.35 + (i % 4) * 0.12, sp: 2.6 + (i % 5) * 0.4, ph: A.hash(i * 3.3) * TAU });
    const TILE = ['#2a2238', '#3a3050', '#c8c0d8', '#6a5a8a', '#1a1424', '#8a8a96'];
    // where you are crushing toward, through the cycle: 0 calm, up to 1 at the crush, then the rebound
    const crushAt = (ct) => (ct < PER - CR ? 0.22 + 0.06 * Math.sin(ct * 2) : ct < PER ? 0.22 + 0.78 * K.ease((ct - (PER - CR)) / CR) : 0);
    function pinch(ctx, I, h, k) {
      // rings of the world drawn back in, each scaled down toward you: you see the far world close up
      const cx = h.x, cy = BY(h.y, h.z + CZ * 0.35), R1 = 7.4, sn = K.snap(ctx, cx - R1 * 1.6, cy - R1 * 1.25, cx + R1 * 1.6, cy + R1 * 1.25);
      if (!sn) return;
      const m = sn.m, scx = m.a * cx + m.c * cy + m.e, scy = m.b * cx + m.d * cy + m.f, N = 6;
      for (let i = 0; i < N; i++) {
        const r0 = 1.1 + (i / N) * (R1 - 1.1), r1 = 1.1 + ((i + 1) / N) * (R1 - 1.1) + 0.03, q = Math.pow(1 - i / N, 1.6);
        const sc = 1 - (0.2 + 0.45 * k) * q;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(cx, cy, r1, r1 * 0.78, 0, 0, TAU); ctx.ellipse(cx, cy, r0, r0 * 0.78, 0, 0, TAU, true); ctx.clip();
        ctx.setTransform(sc, 0, 0, sc, scx * (1 - sc), scy * (1 - sc));
        ctx.drawImage(sn.cv, 0, 0, sn.w, sn.h, sn.x, sn.y, sn.w, sn.h);
        ctx.restore();
      }
      // the fall darkens toward the middle
      const g = ctx.createRadialGradient(cx, cy, 0.8, cx, cy, R1);
      g.addColorStop(0, 'rgba(8,4,16,' + (0.75 + 0.2 * k) + ')'); g.addColorStop(0.35, 'rgba(20,8,40,' + (0.35 + 0.3 * k) + ')'); g.addColorStop(1, 'rgba(20,8,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, R1, R1 * 0.78, 0, 0, TAU); ctx.fill();
    }
    function tileUpd(p, dt, I, h) {
      const st = I.st, k = st.k || 0, rx = p.x - h.x, ry = p.y - h.y, r = Math.hypot(rx, ry) || 0.01;
      if (st.reb > 0 && p.age > 0.05) { // flung back out by the rebound
        p.x += (rx / r) * dt * 9 * st.reb; p.y += (ry / r) * dt * 9 * st.reb; p.z += dt * 2 * st.reb; return;
      }
      const pull = (1.3 + 5.5 * k) / Math.max(0.6, r * 0.45), tw = 0.55 / Math.max(0.8, r);
      p.x += (-rx / r) * pull * dt + (-ry / r) * tw * dt; p.y += (-ry / r) * pull * dt + (rx / r) * tw * dt;
      p.z += ((h.z + CZ) - p.z) * Math.min(1, dt * (0.4 + 1.2 / r));
      p.rot += dt * (2 + 6 / r);
      p.r = r;
      if (r < 0.75) { p.age = p.life; st.eat = Math.min(1, (st.eat || 0) + 0.12); }
    }
    function tileDraw(ctx, p, bx, by, a) {
      const r = p.r || 6, sq = Math.min(1, r / 4), s = p.sz * (0.35 + 0.65 * sq);
      ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.atan2(p.y - p.hy, p.x - p.hx));
      ctx.scale(1 + (1 - sq) * 2.2, 0.35 + 0.65 * sq); // stretched along the fall
      ctx.rotate(p.rot * (sq * 0.6));
      ctx.fillStyle = A.rgb(p.c, a); ctx.fillRect(-s, -s, s * 2, s * 2);
      ctx.strokeStyle = A.rgb(VIO, a * (1 - sq * 0.6)); ctx.lineWidth = 0.04; ctx.strokeRect(-s, -s, s * 2, s * 2);
      ctx.restore();
    }
    // light from everywhere, bent on its way in, pouring into you
    const RAYS = [];
    for (let i = 0; i < 22; i++) RAYS.push({ a: (i / 22) * TAU + A.hash(i * 1.9) * 0.2, z: 0.6 + A.hash(i * 4.4) * 7.5, r: 12 + A.hash(i * 2.2) * 5, bend: (A.hash(i * 6.1) - 0.5) * 1.4 + 0.5, sp: 0.5 + A.hash(i * 8.3) * 0.5, col: i % 4 === 0 ? '#ffffff' : i % 2 ? '#c8a8ff' : '#8ad0ff' });
    function rays(ctx, I, h) {
      const t = I.t, st = I.st, k = st.k, rot = t * 0.05, ex = h.x, ey = BY(h.y, h.z + CZ);
      K.add(ctx); ctx.lineCap = 'round';
      for (const r of RAYS) {
        const a = r.a + rot, sx = h.x + Math.cos(a) * r.r, sy = BY(h.y + Math.sin(a) * r.r * 0.8, h.z + r.z);
        const ma = a + r.bend, mr = r.r * 0.45, mx = h.x + Math.cos(ma) * mr, my = BY(h.y + Math.sin(ma) * mr * 0.8, h.z + (r.z + CZ) * 0.5);
        const P = (u) => { const v = 1 - u; return [v * v * sx + 2 * v * u * mx + u * u * ex, v * v * sy + 2 * v * u * my + u * u * ey]; };
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, ex, ey);
        ctx.strokeStyle = A.rgb(r.col, 0.07 + 0.12 * k); ctx.lineWidth = 0.5; ctx.stroke();
        ctx.strokeStyle = A.rgb(r.col, 0.16 + 0.25 * k); ctx.lineWidth = 0.07; ctx.stroke();
        // pulses of light running in, faster as they fall
        for (let j = 0; j < 3; j++) {
          const u0 = (t * r.sp * (1 + 2.5 * k) + j / 3 + r.a) % 1, u = u0 * u0;
          const p = P(u), q = P(Math.max(0, u - 0.05 - 0.05 * u));
          ctx.strokeStyle = A.rgb(r.col, 0.85 * (1 - u * 0.3)); ctx.lineWidth = 0.09 + 0.06 * u;
          ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
          K.glow(ctx, r.col === '#ffffff' ? '#e8dcff' : r.col, p[0], p[1], 0.45, 0.6);
        }
      }
      ctx.lineCap = 'butt'; K.norm(ctx);
    }
    function orbit(ctx, I, h, front) {
      const t = I.t, cx = h.x, k = I.st.k || 0;
      K.add(ctx);
      ctx.lineCap = 'round';
      for (const o of ORB) {
        const sp = o.sp * (1 + k * 1.5);
        const P = (u) => { const x = Math.cos(u) * o.r, y0 = Math.sin(u) * o.r, z = y0 * Math.sin(o.inc), y = y0 * Math.cos(o.inc); const c = Math.cos(o.node), s = Math.sin(o.node); return [x * c - y * s, x * s + y * c, z]; };
        const u = t * sp + o.ph, p = P(u);
        if ((p[1] >= 0) !== front) continue;
        // a short arc of light trailing the photon
        ctx.beginPath();
        for (let j = 0; j <= 8; j++) { const q = P(u - j * 0.09); const sx = cx + q[0], sy = BY(h.y + q[1], h.z + CZ + q[2]); j ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); }
        ctx.strokeStyle = A.rgb(VIO, 0.5); ctx.lineWidth = 0.09; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 0.03; ctx.stroke();
        K.glow(ctx, '#e8dcff', cx + p[0], BY(h.y + p[1], h.z + CZ + p[2]), 0.35, 0.9);
      }
      ctx.lineCap = 'butt';
      K.norm(ctx);
    }
    SIG.singularity = {
      plateZ: 12,
      view: { k: 0.6, y: -3.2 },
      init(I, st) { st.ct = 0; st.k = 0.22; st.reb = 0; st.tile = 0; st.eat = 0; st.rings = 0; },
      tint() { return { c: [6, 4, 12], k: 0.97, e: 0, ol: 2.6 }; },
      light(I) { return { r: 9 + 4 * (I.st.reb || 0), c: VIO, f: 0.6 + 0.8 * (I.st.reb || 0) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt;
        if (st.ct >= PER) { st.ct -= PER; st.reb = 1; I.glitchAmt = Math.max(I.glitchAmt, 0.35); }
        st.reb = Math.max(0, st.reb - dt / BOUNCE);
        st.k = crushAt(st.ct);
        st.eat = Math.max(0, st.eat - dt * 2);
        // the floor torn up in pieces, falling in
        st.tile += dt * (14 + 30 * st.k) * I.q;
        while (st.tile > 1) {
          st.tile -= 1;
          const a = Math.random() * TAU, r = A.rnd(5.5, 9.5);
          const big = Math.random() < 0.12;
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.8, z: h.z + 0.05, hx: h.x, hy: h.y, life: 6, sz: big ? A.rnd(0.45, 0.75) : A.rnd(0.14, 0.32), c: TILE[(Math.random() * TILE.length) | 0], rot: Math.random() * TAU, fin: 0.3, upd: tileUpd, draw: tileDraw });
        }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, k = st.k;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // rings falling inward along the floor, not out
        for (let i = 0; i < 6; i++) {
          const u = 1 - ((t * (0.22 + 0.5 * k) + i / 6) % 1), r = 0.9 + u * 9;
          ctx.strokeStyle = A.rgb(i % 2 ? VIO : '#e8dcff', 0.4 * (1 - u) + 0.05); ctx.lineWidth = 0.05 + 0.1 * (1 - u);
          ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        }
        // streaks of the floor being dragged in
        ctx.lineCap = 'round';
        for (let i = 0; i < 40; i++) {
          const a = (i / 40) * TAU + A.hash(i) * 0.15, ph = (t * (0.6 + A.hash(i * 2.1) * 0.6) * (1 + 2 * k) + A.hash(i * 5.3)) % 1;
          const r0 = 9.5 - ph * 8.5, r1 = r0 + 0.9 + 1.4 * (1 - ph);
          ctx.strokeStyle = A.rgb(VIO, 0.32 * ph); ctx.lineWidth = 0.05;
          ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
        }
        ctx.lineCap = 'butt';
        // the rebound: light thrown out along the floor
        if (st.reb > 0) {
          const e = 1 - st.reb, r = 1 + K.ease(e) * 22;
          K.add(ctx);
          for (const [w, col, al] of [[1.4, VIO2, 0.35], [0.5, VIO, 0.6], [0.12, '#ffffff', 0.9]]) { ctx.strokeStyle = A.rgb(col, al * st.reb); ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
          K.norm(ctx);
        }
        ctx.restore();
      },
      back(ctx, I, h) {
        const st = I.st;
        if (!h.preview) pinch(ctx, I, h, st.k);
        else { ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 6); g.addColorStop(0, 'rgba(8,4,16,0.8)'); g.addColorStop(1, 'rgba(20,8,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fill(); ctx.restore(); }
        rays(ctx, I, h);
        orbit(ctx, I, h, false);
      },
      front(ctx, I, h) { orbit(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st, t = I.t, k = st.k, cx = h.x, cy = BY(h.y, h.z + CZ);
        // the rim of light round the dark that is you
        if (h.faces && h.faces.length) {
          K.add(ctx); ctx.lineJoin = 'round';
          facesPath(ctx, h.faces);
          ctx.strokeStyle = A.rgb(VIO2, 0.28 + 0.3 * k + st.eat * 0.3); ctx.lineWidth = 0.34; ctx.stroke();
          ctx.strokeStyle = A.rgb('#e8dcff', 0.35 + 0.4 * k); ctx.lineWidth = 0.07; ctx.stroke();
          K.norm(ctx);
          // and the dark itself, deeper than black
          facesPath(ctx, h.faces); ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fill();
        }
        K.add(ctx);
        K.glow(ctx, VIO, cx, cy, 2.4 + k * 1.5, 0.25 + 0.3 * k + st.eat * 0.4);
        // the crush: light from all round streaking in
        if (k > 0.3) {
          ctx.lineCap = 'round';
          for (let i = 0; i < 28; i++) {
            const a = (i / 28) * TAU + t * 0.3, ph = (t * 2.4 + A.hash(i * 7.7)) % 1, r0 = 9 * (1 - ph) + 1, r1 = r0 + 1.6 * (k - 0.3);
            ctx.strokeStyle = A.rgb(i % 3 ? VIO : '#ffffff', (k - 0.3) * 0.9 * ph); ctx.lineWidth = 0.07;
            ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.8); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.8); ctx.stroke();
          }
          ctx.lineCap = 'butt';
        }
        // the rebound: a shell of light, and a white flash at the heart
        if (st.reb > 0) {
          const e = 1 - st.reb, r = 0.8 + K.ease(e) * 12;
          for (const [w, col, al] of [[0.9, VIO2, 0.3], [0.25, VIO, 0.6], [0.07, '#ffffff', 0.9]]) {
            ctx.strokeStyle = A.rgb(col, al * st.reb); ctx.lineWidth = w;
            ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.9, 0, 0, TAU); ctx.stroke();
          }
          K.glow(ctx, '#ffffff', cx, cy, 2 + e * 7, st.reb * st.reb * 0.9);
          ctx.fillStyle = A.rgb('#ffffff', st.reb); K.flare(ctx, cx, cy, 2.5 + e * 4, 0.05, 0.4); ctx.fill();
        }
        K.norm(ctx);
      },
    };
  }
  // =====================================================================
  // THOUSAND EYES — the floor is full of sleeping eyes. They open as you come near and turn to
  // follow you as you pass. Tears in the air split to look; a great eye hangs over you and
  // weeps eyes onto the ground. Now and then they all blink at once, stare, light you up —
  // and then, every one of them, smile.
  // =====================================================================
  {
    const VIO = '#b04aff', VIO2 = '#6a1aaa', FLESH = '#2a0c3a', LID = '#12041c', SCL = '#f4eaf4', PUP = '#08000c';
    const CELL = 1.7, ER = 8.4, PER = 9, SZ = 10.6;
    const lens = (ctx, w, hh) => { ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(0, -hh * 2, w, 0); ctx.quadraticCurveTo(0, hh * 2, -w, 0); ctx.closePath(); };
    // one eye centred on 0,0: open 0..1, (px,py) where it looks, wide = staring, happy = the smile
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
    // the gaze, as the cycle runs: lid (unison blink), wide (stare), beam, hap (time into the smile)
    function gaze(st) {
      const c = st.ct, g = st.g;
      g.lid = c < 0.32 ? Math.abs(Math.cos(Math.PI * c / 0.32)) : 1;
      g.wide = c < 0.32 ? 0 : c < 2.5 ? cl((c - 0.32) / 0.15) * cl((2.5 - c) / 0.2) : 0;
      g.beam = c < 0.5 ? 0 : c < 2.4 ? cl((c - 0.5) / 0.2) * cl((2.4 - c) / 0.3) : 0;
      g.hap = c >= 2.45 && c < 4.2 ? c - 2.45 : -1;
      g.tear = c < 3.9 ? cl(c / 0.25) * cl((3.9 - c) / 0.35) : 0;
    }
    const happyAt = (g, d) => (g.hap >= 0 && g.hap * 16 > d && g.hap < 1.3 + d * 0.03 ? 1 : 0);
    // the veins under you, and their heartbeat
    const VEIN = (() => {
      const P = new Path2D(), seg = [];
      for (let i = 0; i < 16; i++) {
        let a = (i / 16) * TAU + A.hash(i * 2.7) * 0.3, r = 0.7, x = Math.cos(a) * r, y = Math.sin(a) * r;
        for (let j = 0; j < 10; j++) {
          a += (A.hash(i * 9.1 + j * 1.7) - 0.5) * 0.55; r += 0.5 + A.hash(i * 3.3 + j) * 0.3;
          const nx = Math.cos(a) * r, ny = Math.sin(a) * r;
          P.moveTo(x, y); P.lineTo(nx, ny); seg.push([x, y, nx, ny, r]);
          if (A.hash(i * 7.7 + j * 2.9) < 0.3) { const b = a + (A.hash(i + j * 5.5) < 0.5 ? -1 : 1) * (0.5 + A.hash(j * 1.3) * 0.4), bx = nx + Math.cos(b) * 0.9, by = ny + Math.sin(b) * 0.9; P.moveTo(nx, ny); P.lineTo(bx, by); seg.push([nx, ny, bx, by, r + 0.5]); }
          x = nx; y = ny;
        }
      }
      return { P, seg };
    })();
    function pool(ctx, I, h) {
      const t = I.t;
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 6.8);
      g.addColorStop(0, 'rgba(16,4,26,0.78)'); g.addColorStop(0.55, 'rgba(34,8,54,0.42)'); g.addColorStop(1, 'rgba(34,8,54,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 6.8, 0, TAU); ctx.fill();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(74,20,120,0.7)'; ctx.lineWidth = 0.09; ctx.stroke(VEIN.P);
      // a heartbeat runs out along the veins
      const pr = ((t / 1.2) % 1) * 8;
      const near = new Path2D(), mid = new Path2D();
      for (const s of VEIN.seg) { const d = Math.abs(s[4] - pr); if (d < 1.6) { const P = d < 0.7 ? near : mid; P.moveTo(s[0], s[1]); P.lineTo(s[2], s[3]); } }
      K.add(ctx);
      ctx.strokeStyle = A.rgb(VIO, 0.35); ctx.lineWidth = 0.12; ctx.stroke(mid);
      ctx.strokeStyle = A.rgb('#e0a8ff', 0.75); ctx.lineWidth = 0.1; ctx.stroke(near);
      K.norm(ctx); ctx.lineCap = 'butt';
    }
    // the eyes in the floor: fixed to the world, so they open ahead of you and watch you go
    function field(ctx, I, h) {
      const st = I.st, t = I.t, g = st.g;
      const x0 = Math.floor((h.x - ER) / CELL), x1 = Math.floor((h.x + ER) / CELL), y0 = Math.floor((h.y - ER) / CELL), y1 = Math.floor((h.y + ER) / CELL);
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
        const hs = A.hash(gx * 12.9898 + gy * 78.233);
        if (hs > 0.46) continue;
        const ex = (gx + 0.15 + 0.7 * A.hash(gx * 3.1 + gy * 7.7)) * CELL, ey = (gy + 0.15 + 0.7 * A.hash(gx * 9.3 + gy * 1.9)) * CELL;
        const dx = h.x - ex, dy = h.y - ey, d = Math.hypot(dx, dy);
        if (d > ER || d < 0.95) continue;
        let open = cl((ER - d) / 2.4 - hs * 0.5) * cl((st.age * 12 - d) / 2);
        const bp = (t * (0.16 + hs * 0.3) + hs * 7) % 1;
        if (bp < 0.05) open *= Math.abs(Math.cos(Math.PI * bp / 0.05));
        open *= g.lid;
        const big = A.hash(gx * 1.3 + gy * 4.1) < 0.1, w = big ? 0.95 + hs : 0.3 + hs * 0.85, hh = w * 0.46;
        const rot = (A.hash(gx * 5.1 + gy * 2.3) - 0.5) * 0.7, cr = Math.cos(rot), sr = Math.sin(rot);
        const ux = dx / d, uy = dy / d, lx = ux * cr + uy * sr, ly = -ux * sr + uy * cr;
        ctx.save(); ctx.globalAlpha = cl((ER - d) / 1.2);
        ctx.translate(ex - h.x, ey - h.y); ctx.rotate(rot);
        // little veins from the corners
        ctx.strokeStyle = 'rgba(90,26,140,0.55)'; ctx.lineWidth = 0.05; ctx.beginPath();
        ctx.moveTo(-w * 1.1, 0); ctx.quadraticCurveTo(-w * 1.5, -w * 0.3, -w * 1.9, -w * 0.1);
        ctx.moveTo(w * 1.1, 0); ctx.quadraticCurveTo(w * 1.5, w * 0.3, w * 1.85, w * 0.45);
        ctx.stroke();
        eye(ctx, w, hh, open, lx, ly, g.wide, happyAt(g, d));
        ctx.restore();
        if (g.wide > 0 && open > 0.3) { K.add(ctx); K.glow(ctx, VIO, ex - h.x + lx * w * 0.3, ey - h.y + ly * w * 0.3, w * 1.3, 0.5 * g.wide); K.norm(ctx); }
      }
    }
    // tears in the air that split open to look at you
    const RIFT = [];
    for (let i = 0; i < 6; i++) RIFT.push({ a: -Math.PI + 0.12 + (i / 5) * (Math.PI - 0.24), r: 4.3 + A.hash(i * 4.3) * 1.2, z: (i % 2 ? 0.9 : 2.1) + A.hash(i * 2.9) * 1.1, P: 5.5 + A.hash(i * 7.1) * 3, off: A.hash(i * 1.7) * 9, hg: 1.2 + A.hash(i * 5.9) * 0.7, wd: 0.5 + A.hash(i * 8.3) * 0.25, i });
    RIFT.push({ a: 0.35, r: 4.6, z: 1.3, P: 6.6, off: 2.2, hg: 1.2, wd: 0.55, i: 7 }, { a: Math.PI - 0.35, r: 4.6, z: 1.5, P: 7.3, off: 5.1, hg: 1.25, wd: 0.58, i: 8 });
    function rift(ctx, I, h, R) {
      const st = I.st, t = I.t, g = st.g, P = R.P, s = (t + R.off) % P, close = P * 0.72;
      let tear = s < 0.45 ? K.ease(s / 0.45) : s < close ? 1 : s < close + 0.45 ? 1 - K.ease((s - close) / 0.45) : 0;
      let open = cl((s - 0.35) / 0.3) * cl(1 - (s - close) / 0.25);
      tear = Math.max(tear, g.tear); open = Math.max(open, cl(g.tear * 1.6 - 0.4)) * g.lid;
      if (tear < 0.02) return;
      const rx = h.x + Math.cos(R.a) * R.r * 1.1, ry = BY(h.y + Math.sin(R.a) * R.r * 0.62, h.z + R.z + Math.sin(t * 0.9 + R.i) * 0.12);
      const hg = R.hg, wd = R.wd * tear;
      K.add(ctx); K.glow(ctx, VIO, rx, ry, (R.wd * 2 + 0.6) * tear, 0.5 * tear); K.norm(ctx);
      // the torn edge, jagged
      ctx.beginPath();
      for (let k = 0; k <= 8; k++) { const v = k / 8, hw = wd * Math.sin(Math.PI * v) * (1 + (A.hash(R.i * 13 + k) - 0.5) * 0.6); ctx.lineTo(rx + hw, ry - hg + 2 * hg * v); }
      for (let k = 8; k >= 0; k--) { const v = k / 8, hw = wd * Math.sin(Math.PI * v) * (1 + (A.hash(R.i * 17 + k) - 0.5) * 0.6); ctx.lineTo(rx - hw, ry - hg + 2 * hg * v); }
      ctx.closePath();
      ctx.fillStyle = '#06000c'; ctx.fill();
      ctx.save(); ctx.clip();
      // where it looks: around, at first; then at you
      let px, py;
      if (g.wide > 0 || s > 1.7) { const tx = h.x - rx, ty = BY(h.y, h.z + 2) - ry, tl = Math.hypot(tx, ty) || 1; px = tx / tl; py = ty / tl; }
      else { px = Math.sin(t * 1.7 + R.off); py = Math.cos(t * 1.3 + R.off * 2) * 0.6; }
      ctx.translate(rx, ry);
      eye(ctx, R.wd * 0.95, R.wd * 0.5, open, px, py, g.wide, happyAt(g, 3));
      ctx.restore();
      K.add(ctx); ctx.lineJoin = 'round';
      ctx.strokeStyle = A.rgb(VIO, 0.75 * tear); ctx.lineWidth = 0.14; ctx.stroke();
      ctx.strokeStyle = A.rgb('#f0d8ff', 0.8 * tear); ctx.lineWidth = 0.04; ctx.stroke();
      K.norm(ctx);
    }
    // the great eye over you
    const LASH = [];
    for (let i = 0; i < 11; i++) LASH.push({ u: -0.88 + (i / 10) * 1.76, l: 0.55 + A.hash(i * 3.7) * 0.45 });
    const HANG = [];
    for (let i = 0; i < 7; i++) HANG.push({ u: -0.75 + (i / 6) * 1.5, l: 1.2 + A.hash(i * 6.1) * 1.4, ph: A.hash(i * 2.2) * TAU });
    function sky(ctx, I, h) {
      const st = I.st, t = I.t, g = st.g, W = 2.9, HH = 1.24;
      const ex = h.x, ey = BY(h.y - 0.6, h.z + SZ) + Math.sin(t * 0.8) * 0.12;
      // the dark it hangs in
      ctx.save(); ctx.translate(ex, ey); ctx.scale(1, 0.62);
      const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 4.4);
      gr.addColorStop(0, 'rgba(10,2,18,0.85)'); gr.addColorStop(0.6, 'rgba(26,6,42,0.5)'); gr.addColorStop(1, 'rgba(26,6,42,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 4.4, 0, TAU); ctx.fill();
      ctx.restore();
      K.add(ctx); K.glow(ctx, VIO, ex, ey, 4.2 + 1.5 * g.beam, 0.35 + 0.4 * g.beam); K.norm(ctx);
      const bp = t % 4.3;
      let open = (bp < 0.22 ? Math.abs(Math.cos(Math.PI * bp / 0.22)) : 1) * g.lid * cl(st.age * 2);
      const o = HH * open * (1 + 0.2 * g.wide), hap = happyAt(g, 0);
      ctx.save(); ctx.translate(ex, ey);
      // what hangs from it, swaying
      ctx.lineCap = 'round';
      for (const L of HANG) {
        const bx = L.u * W, by = (hap ? HH * 0.4 : o) * (1 - L.u * L.u) + 0.05, sw = Math.sin(t * 1.3 + L.ph) * 0.35;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + sw, by + L.l * 0.5, bx - sw * 0.6 + L.u * 0.4, by + L.l);
        ctx.strokeStyle = LID; ctx.lineWidth = 0.16; ctx.stroke();
        ctx.strokeStyle = A.rgb(VIO2, 0.7); ctx.lineWidth = 0.05; ctx.stroke();
      }
      // lashes
      for (const L of LASH) {
        const bx = L.u * W, by = -(hap ? HH * 0.9 : Math.max(o, HH * 0.15)) * (1 - L.u * L.u) - 0.05, a = -Math.PI / 2 + L.u * 1.1;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + Math.cos(a) * L.l * 0.6, by + Math.sin(a) * L.l * 0.6 - 0.1, bx + Math.cos(a + 0.35 * Math.sign(L.u || 1)) * L.l, by + Math.sin(a + 0.35 * Math.sign(L.u || 1)) * L.l);
        ctx.strokeStyle = LID; ctx.lineWidth = 0.14; ctx.stroke();
      }
      ctx.lineCap = 'butt';
      if (hap) eye(ctx, W, HH, 1, 0, 0, 0, 1);
      else {
        lens(ctx, W * 1.12, HH * 1.3); ctx.fillStyle = FLESH; ctx.fill();
        if (o > HH * 0.07) {
          ctx.save(); lens(ctx, W, o); ctx.fillStyle = SCL; ctx.fill(); ctx.clip();
          // veins in the white
          ctx.strokeStyle = 'rgba(170,60,150,0.5)'; ctx.lineWidth = 0.035; ctx.beginPath();
          for (let i = 0; i < 6; i++) { const sx = (i < 3 ? -1 : 1) * W * 0.98, sy = (i % 3 - 1) * HH * 0.3; ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx * 0.8, sy + (i % 2 ? 0.2 : -0.2), sx * 0.62, sy * 0.4); }
          ctx.stroke();
          const ir = HH * 0.95, lx = cl(st.lx * 0.5 + 0.5) * 2 - 1, ix = lx * W * 0.35 * (1 - g.wide), iy = 0.28 * HH * (1 - g.wide * 0.6);
          const ig = ctx.createRadialGradient(ix, iy, 0, ix, iy, ir);
          ig.addColorStop(0, '#f0c8ff'); ig.addColorStop(0.35, VIO); ig.addColorStop(0.85, VIO2); ig.addColorStop(1, '#2a0848');
          ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(255,230,255,0.35)'; ctx.lineWidth = 0.03; ctx.beginPath();
          for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU + 0.1; ctx.moveTo(ix + Math.cos(a) * ir * 0.42, iy + Math.sin(a) * ir * 0.42); ctx.lineTo(ix + Math.cos(a + 0.12) * ir * 0.9, iy + Math.sin(a + 0.12) * ir * 0.9); }
          ctx.stroke();
          const pr = ir * (0.4 - 0.22 * g.wide + 0.04 * Math.sin(t * 2.3));
          ctx.fillStyle = PUP; ctx.beginPath(); ctx.arc(ix, iy, pr, 0, TAU); ctx.fill();
          ctx.strokeStyle = A.rgb('#ff8aff', 0.5); ctx.lineWidth = 0.05; ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ix - ir * 0.35, iy - ir * 0.38, ir * 0.16, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(ix + ir * 0.3, iy + ir * 0.3, ir * 0.06, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(42,12,58,0.45)'; ctx.fillRect(-W, -o, W * 2, o * 0.4);
          ctx.restore();
          st.px = ex + ix; st.py = ey + iy;
        } else { st.px = ex; st.py = ey; }
        lens(ctx, W, Math.max(o, HH * 0.06)); ctx.strokeStyle = LID; ctx.lineWidth = 0.15; ctx.stroke();
        ctx.strokeStyle = A.rgb(VIO, 0.6); ctx.lineWidth = 0.04; ctx.stroke();
      }
      ctx.restore();
    }
    // the great eye weeps; where a tear lands, another eye opens
    function tearUpd(p, dt) {
      if (p.st === 0) { p.vz -= 16 * dt; p.z += p.vz * dt; if (p.z <= p.gz) { p.z = p.gz; p.st = 1; p.la = 0; } }
      else p.la += dt;
      if (p.st === 1 && p.la > 3.2) p.life = 0;
    }
    function tearDraw(ctx, p) {
      if (p.st === 0) {
        const x = p.x, y = BY(p.y, p.z);
        ctx.fillStyle = VIO; ctx.beginPath(); ctx.moveTo(x, y - 0.32); ctx.quadraticCurveTo(x + 0.13, y - 0.02, x, y + 0.08); ctx.quadraticCurveTo(x - 0.13, y - 0.02, x, y - 0.32); ctx.fill();
        K.add(ctx); K.glow(ctx, VIO, x, y, 0.5, 0.6); K.norm(ctx);
        return;
      }
      const a = p.la, op = a < 0.6 ? K.ease(a / 0.4) : a < 2.6 ? 1 : 1 - K.ease((a - 2.6) / 0.6);
      ctx.save(); K.ground(ctx, p.x, p.y, p.gz);
      if (a < 0.7) { ctx.strokeStyle = A.rgb(VIO, 0.8 * (1 - a / 0.7)); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(0, 0, 0.2 + a * 1.8, 0, TAU); ctx.stroke(); }
      ctx.globalAlpha = op;
      eye(ctx, 0.42, 0.2, a < 0.25 ? 0 : op, Math.sin(a * 2), 0.3, 0, 0);
      ctx.restore();
    }
    function sparkUpd(p, dt) { p.z += dt * 0.6; }
    function sparkDraw(ctx, p, bx, by, a) {
      const k = p.age / p.life, r = p.r * Math.sin(Math.PI * Math.min(1, k * 1.4));
      ctx.fillStyle = A.rgb(k < 0.3 ? '#ffffff' : '#e0a8ff', 0.95 * a); K.flare(ctx, bx, by, r, 0.14, 0); ctx.fill();
    }
    SIG.thousandeyes = {
      plateZ: 17,
      view: { k: 0.5, y: -4.4 },
      init(I, st) { st.ct = PER - 2.6; st.age = 0; st.g = {}; st.lx = 0; st.ox = null; st.tears = 0.4; gaze(st); },
      tint() { return { c: [34, 12, 52], k: 0.72, e: 0.06, ol: 1.6 }; },
      light(I) { const g = I.st.g || {}; return { r: 8 + 4 * (g.beam || 0), c: VIO, f: 0.45 + 0.9 * (g.beam || 0) }; },
      update(I, dt, h) {
        const st = I.st;
        st.age += dt; st.ct += dt;
        if (st.ct >= PER) st.ct -= PER;
        const was = st.g.hap;
        gaze(st);
        // the great eye follows the way you go
        if (st.ox !== null) { const vx = (h.x - st.ox) / Math.max(dt, 1e-3); st.lx += (cl(vx / 6 * 0.5 + 0.5) * 2 - 1 + Math.sin(I.t * 0.7) * 0.25 - st.lx) * Math.min(1, dt * 4); }
        st.ox = h.x;
        if (was < 0 && st.g.hap >= 0) {
          for (let i = 0; i < 26 * I.q; i++) { const a = Math.random() * TAU, r = A.rnd(1.2, 7.5); I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.8, z: h.z + A.rnd(0.3, 5), life: A.rnd(0.7, 1.3), r: A.rnd(0.25, 0.55), add: 1, upd: sparkUpd, draw: sparkDraw }); }
        }
        st.tears -= dt;
        if (st.tears <= 0 && !h.preview) {
          st.tears = A.rnd(0.9, 1.8);
          const u = A.rnd(-0.6, 0.6), a = Math.random() * TAU, r = A.rnd(1.6, 4.5);
          I.add({ x: h.x + u * 2.8, y: h.y - 0.6, z: h.z + SZ - 0.4, gz: h.z + 0.02, vz: 0, st: 0, life: 99, upd: tearUpd, draw: tearDraw, tx: a, tr: r });
        }
      },
      ground(ctx, I, h) {
        const st = I.st, g = st.g;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        pool(ctx, I, h);
        field(ctx, I, h);
        if (g.beam > 0) { K.add(ctx); ctx.fillStyle = A.rgb(VIO, 0.35 * g.beam); ctx.beginPath(); ctx.ellipse(0, 0, 1.9, 1.9, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = A.rgb('#ffffff', 0.7 * g.beam); ctx.lineWidth = 0.06; ctx.stroke(); K.norm(ctx); }
        ctx.restore();
      },
      back(ctx, I, h) {
        sky(ctx, I, h);
        for (const R of RIFT) if (Math.sin(R.a) <= 0) rift(ctx, I, h, R);
      },
      front(ctx, I, h) { for (const R of RIFT) if (Math.sin(R.a) > 0) rift(ctx, I, h, R); },
      post(ctx, I, h) {
        const st = I.st, g = st.g;
        if (g.beam <= 0) return;
        // the stare, made of light: from the great pupil straight down onto you
        const x0 = st.px || h.x, y0 = st.py || BY(h.y, h.z + SZ), fy = BY(h.y, h.z), b = g.beam;
        K.add(ctx);
        const lg = ctx.createLinearGradient(0, y0, 0, fy);
        lg.addColorStop(0, A.rgb('#ffffff', 0.5 * b)); lg.addColorStop(0.3, A.rgb(VIO, 0.3 * b)); lg.addColorStop(1, A.rgb(VIO, 0.22 * b));
        ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(x0 - 0.25, y0); ctx.lineTo(x0 + 0.25, y0); ctx.lineTo(h.x + 1.8, fy); ctx.lineTo(h.x - 1.8, fy); ctx.closePath(); ctx.fill();
        ctx.fillStyle = A.rgb('#ffffff', 0.35 * b); ctx.beginPath(); ctx.moveTo(x0 - 0.06, y0); ctx.lineTo(x0 + 0.06, y0); ctx.lineTo(h.x + 0.5, fy); ctx.lineTo(h.x - 0.5, fy); ctx.closePath(); ctx.fill();
        if (h.faces && h.faces.length) { facesPath(ctx, h.faces); ctx.fillStyle = A.rgb(VIO, 0.35 * b); ctx.fill(); }
        K.glow(ctx, '#ffffff', x0, y0, 1.2, 0.8 * b);
        K.norm(ctx);
      },
    };
  }
  // =====================================================================
  // HELIOS — you wear the sun: a gold disk behind your head with deco rays and living
  // prominences. The ground round you is a sundial and you are its gnomon; sunflowers spring up
  // wherever you walk, turn their faces to follow you, and wilt once you have gone. Every few
  // seconds the sun flares: the rays reach out, the sundial flashes, and every flower blooms.
  // =====================================================================
  {
    const GOLD = '#ffd23a', ORG = '#ff8a1a', WHITE = '#fffbe0', PER = 9;
    const DZ = 5.0, DY = -0.4, DR = 1.2;
    const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    const flareAt = (c) => (c < 0.18 ? K.ease(c / 0.18) : c < 1.8 ? 1 - K.ease((c - 0.18) / 1.62) : 0);
    function disk(ctx, I, h) {
      const st = I.st, t = I.t, f = st.f, cx = h.x, cy = BY(h.y + DY, h.z + DZ), rot = t * 0.12;
      K.add(ctx);
      K.glow(ctx, ORG, cx, cy, 5.5 + 3 * f, 0.35 + 0.3 * f);
      K.glow(ctx, GOLD, cx, cy, 3 + 1.5 * f, 0.55 + 0.3 * f);
      K.norm(ctx);
      // the deco rays: long straight blades and short flames, turning
      const L = 1 + 0.55 * f;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      const PB = new Path2D(), PW = new Path2D(), PF = new Path2D();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU, ca = Math.cos(a), sa = Math.sin(a);
        // local (x, y) rotated by a: x' = x ca - y sa, y' = x sa + y ca
        const R = (x, y) => [x * ca - y * sa, x * sa + y * ca];
        const mv = (P, x, y) => { const q = R(x, y); P.moveTo(q[0], q[1]); }, ln = (P, x, y) => { const q = R(x, y); P.lineTo(q[0], q[1]); };
        if (i % 2 === 0) {
          const len = (i % 4 === 0 ? 3.7 : 2.9) * L;
          mv(PB, -0.17, -DR * 0.95); ln(PB, 0, -DR - len); ln(PB, 0.17, -DR * 0.95); PB.closePath();
          mv(PW, -0.05, -DR); ln(PW, 0, -DR - len * 0.94); ln(PW, 0.05, -DR); PW.closePath();
        } else {
          const len = 1.6 * L, w = Math.sin(t * 5 + i) * 0.12;
          mv(PF, -0.2, -DR * 0.95); ln(PF, -0.22 + w, -DR - len * 0.4); ln(PF, w * 2, -DR - len); ln(PF, 0.26 - w, -DR - len * 0.45); ln(PF, 0.2, -DR * 0.95); PF.closePath();
        }
      }
      ctx.fillStyle = ORG; ctx.fill(PF); ctx.fillStyle = GOLD; ctx.fill(PB); ctx.fillStyle = WHITE; ctx.fill(PW);
      // a ring of beads at the tips of the long rays
      ctx.fillStyle = WHITE;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU - Math.PI / 2, r = DR + 3.7 * L + 0.25; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 0.11, 0, TAU); ctx.fill(); }
      ctx.restore();
      // the disk itself, engraved
      const g = ctx.createRadialGradient(cx - 0.3, cy - 0.35, 0.1, cx, cy, DR);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#fff2a0'); g.addColorStop(0.85, GOLD); g.addColorStop(1, '#ff9a1a');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, DR, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(200,110,0,0.75)'; ctx.lineWidth = 0.06; ctx.stroke();
      ctx.strokeStyle = 'rgba(200,120,0,0.45)'; ctx.lineWidth = 0.035;
      for (const r of [0.92, 0.62]) { ctx.beginPath(); ctx.arc(cx, cy, DR * r, 0, TAU); ctx.stroke(); }
      ctx.beginPath();
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU - rot * 2; ctx.moveTo(cx + Math.cos(a) * DR * 0.64, cy + Math.sin(a) * DR * 0.64); ctx.lineTo(cx + Math.cos(a) * DR * 0.9, cy + Math.sin(a) * DR * 0.9); }
      ctx.stroke();
      // prominences: loops of fire that rise off the rim and let go
      K.add(ctx); ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const P = 3.2 + i * 0.45, u = ((t + i * 1.3) % P) / P, a = (i / 4) * TAU + 0.6 + Math.floor((t + i * 1.3) / P) * 2.1;
        const hgt = Math.sin(Math.PI * Math.min(1, u * 1.3)) * (1.1 + 0.6 * f), al = Math.sin(Math.PI * u);
        const a0 = a - 0.32, a1 = a + 0.32, ca = a + Math.sin(t * 2 + i) * 0.15;
        const x0 = cx + Math.cos(a0) * DR, y0 = cy + Math.sin(a0) * DR, x1 = cx + Math.cos(a1) * DR, y1 = cy + Math.sin(a1) * DR;
        const qx = cx + Math.cos(ca) * (DR + hgt * 2.2), qy = cy + Math.sin(ca) * (DR + hgt * 2.2);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(qx, qy, x1, y1);
        ctx.strokeStyle = A.rgb(ORG, 0.55 * al); ctx.lineWidth = 0.3; ctx.stroke();
        ctx.strokeStyle = A.rgb('#fff0a0', 0.8 * al); ctx.lineWidth = 0.08; ctx.stroke();
        for (let j = 0; j < 3; j++) {
          const v = (t * 0.7 + j / 3 + i * 0.2) % 1, w = 1 - v;
          K.glow(ctx, GOLD, w * w * x0 + 2 * w * v * qx + v * v * x1, w * w * y0 + 2 * w * v * qy + v * v * y1, 0.35, al);
        }
      }
      ctx.lineCap = 'butt';
      // try not to blink: the flare streaks across the disk
      if (f > 0.05) {
        ctx.fillStyle = A.rgb(WHITE, 0.85 * f); ctx.beginPath(); ctx.ellipse(cx, cy, 6 + 6 * f, 0.09 + 0.1 * f, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = A.rgb(GOLD, 0.4 * f); ctx.beginPath(); ctx.ellipse(cx, cy, 9 + 5 * f, 0.3, 0, 0, TAU); ctx.fill();
        K.glow(ctx, '#ffffff', cx, cy, DR * 2.2, 0.8 * f);
      }
      K.norm(ctx);
    }
    // the floor is a sundial and you are the gnomon
    function dial(ctx, I, h) {
      const st = I.st, t = I.t, f = st.f, R0 = 5.1, R1 = 6.0, sa = st.sun;
      // the sunlit floor, warm
      K.add(ctx);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R1 + 0.6);
      g.addColorStop(0, A.rgb(GOLD, 0.13 + 0.2 * f)); g.addColorStop(0.75, A.rgb(ORG, 0.07 + 0.1 * f)); g.addColorStop(1, A.rgb(ORG, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R1 + 0.6, 0, TAU); ctx.fill();
      K.norm(ctx);
      // your shadow, the hand of the dial, long and turning
      const sx = Math.cos(sa), sy = Math.sin(sa);
      ctx.fillStyle = 'rgba(70,34,0,0.32)';
      ctx.beginPath(); ctx.moveTo(-sy * 0.55, sx * 0.55); ctx.lineTo(sx * R0 - sy * 0.08, sy * R0 + sx * 0.08); ctx.lineTo(sx * R0 + sy * 0.08, sy * R0 - sx * 0.08); ctx.lineTo(sy * 0.55, -sx * 0.55); ctx.closePath(); ctx.fill();
      // the band of hours
      ctx.strokeStyle = 'rgba(150,90,10,0.55)'; ctx.lineWidth = 0.06;
      ctx.beginPath(); ctx.arc(0, 0, R0, 0, TAU); ctx.moveTo(R1, 0); ctx.arc(0, 0, R1, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(255,214,90,0.22)'; ctx.beginPath(); ctx.arc(0, 0, R1, 0, TAU); ctx.arc(0, 0, R0, 0, TAU, true); ctx.fill();
      ctx.beginPath();
      for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU - Math.PI / 2, r = i % 4 ? R0 + 0.12 : R0 + 0.02; ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(a) * (R0 + 0.28), Math.sin(a) * (R0 + 0.28)); }
      ctx.stroke();
      // the hour your shadow points at is lit
      const hr = ((Math.round(((sa + Math.PI / 2) / TAU) * 12) % 12) + 12) % 12;
      ctx.font = '600 0.5px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU - Math.PI / 2, r = (R0 + R1) / 2 + 0.07;
        ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = i === hr ? '#fff6c8' : 'rgba(130,70,0,0.75)'; ctx.fillText(ROMAN[i], 0, 0);
        ctx.restore();
      }
      K.add(ctx);
      { const a = (hr / 12) * TAU - Math.PI / 2, r = (R0 + R1) / 2; K.glow(ctx, GOLD, Math.cos(a) * r, Math.sin(a) * r, 1, 0.7); }
      // the flare runs out over the floor
      if (st.ct < 2.4) {
        const e = st.ct / 2.4, r = 1 + K.ease(e) * 15;
        ctx.strokeStyle = A.rgb(GOLD, 0.7 * (1 - e)); ctx.lineWidth = 0.5 * (1 - e) + 0.06; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        ctx.strokeStyle = A.rgb('#ffffff', 0.8 * (1 - e)); ctx.lineWidth = 0.06; ctx.stroke();
      }
      K.norm(ctx);
    }
    // sunflowers, fixed to the ground where they sprang up
    const FC = 1.35, FR = 6.9;
    function flowers(st, h, dt) {
      const M = st.fl, x0 = Math.floor((h.x - FR) / FC), x1 = Math.floor((h.x + FR) / FC), y0 = Math.floor((h.y - FR) / FC), y1 = Math.floor((h.y + FR) / FC);
      for (const v of M.values()) v.seen = 0;
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
        const hs = A.hash(gx * 41.3 + gy * 17.9);
        if (hs > 0.36) continue;
        const fx = (gx + 0.2 + 0.6 * A.hash(gx * 2.3 + gy * 5.1)) * FC, fy = (gy + 0.2 + 0.6 * A.hash(gx * 8.9 + gy * 3.7)) * FC;
        const d = Math.hypot(fx - h.x, fy - h.y);
        if (d > FR || d < 1.9 || fy - h.y > 1.2 + Math.abs(fx - h.x) * 0.3) continue;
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
    function flower(ctx, I, h, v) {
      const st = I.st, t = I.t, gk = K.ease(v.g), bloom = 1 + 0.3 * st.f;
      if (gk < 0.02) return;
      const z0 = h.z, hgt = (1.4 + v.hs * 3.4) * gk * (1 - 0.3 * v.w);
      let dx = h.x - v.x, dy = h.y - v.y; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
      const sway = Math.sin(t * 1.6 + v.hs * 20) * 0.06;
      const hx = v.x + dx * 0.25 * gk + sway, hy = v.y + dy * 0.25 * gk, hz = z0 + hgt - v.w * 0.35;
      const bx = v.x, by = BY(v.y, z0), tx = hx, ty = BY(hy, hz);
      // stem and two leaves
      ctx.strokeStyle = v.w > 0.5 ? '#6a7a2a' : '#3a8a2a'; ctx.lineWidth = 0.11; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx - sway * 2, (by + ty) / 2, tx, ty); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = v.w > 0.5 ? '#7a8a30' : '#4aa83a';
      for (const s of [-1, 1]) { const ly = by + (ty - by) * (s < 0 ? 0.35 : 0.55); ctx.beginPath(); ctx.ellipse(bx + s * 0.3 * gk, ly, 0.34 * gk, 0.11 * gk, s * 0.5, 0, TAU); ctx.fill(); }
      // the head turns to you; looks up at you; droops once you have gone
      const tl = 0.5 - v.w * 1.4, ct = Math.cos(tl), sn = Math.sin(tl);
      const e1x = -dy, e1y = dx * S, e2x = -dx * sn, e2y = -dy * sn * S - ct * C;
      const face = dy * ct * C + sn * S > 0;
      const r = (0.4 + 0.5 * v.hs) * gk * bloom * (1 - 0.25 * v.w);
      ctx.save(); ctx.transform(e1x, e1y, e2x, e2y, tx, ty);
      if (face) {
        ctx.fillStyle = v.w > 0.6 ? '#b8782a' : v.w > 0.2 ? '#e8a828' : GOLD;
        ctx.beginPath();
        for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU + v.hs * 3, ca = Math.cos(a), sa = Math.sin(a); ctx.moveTo(-sa * r * 1.45 + ca * r * 0.24, ca * r * 1.45 + sa * r * 0.24); ctx.ellipse(-sa * r * 1.45, ca * r * 1.45, r * 0.24, r * 0.62 * (1 - 0.4 * v.w), a, 0, TAU); }
        ctx.fill();
        ctx.fillStyle = '#5a2e0a'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
        ctx.fillStyle = '#8a4a12'; ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,200,80,0.5)';
        for (let i = 0; i < 9; i++) { const a = i * 2.4, rr = r * 0.85 * Math.sqrt((i + 0.5) / 9); ctx.fillRect(Math.cos(a) * rr - 0.025, Math.sin(a) * rr - 0.025, 0.05, 0.05); }
      } else {
        ctx.fillStyle = '#c89a1a';
        ctx.beginPath();
        for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, ca = Math.cos(a), sa = Math.sin(a); ctx.moveTo(-sa * r * 1.4 + ca * r * 0.22, ca * r * 1.4 + sa * r * 0.22); ctx.ellipse(-sa * r * 1.4, ca * r * 1.4, r * 0.22, r * 0.55, a, 0, TAU); }
        ctx.fill();
        ctx.fillStyle = '#3a7a22'; ctx.beginPath(); ctx.arc(0, 0, r * 1.02, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#2a5a18'; ctx.lineWidth = 0.03; ctx.beginPath();
        for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        ctx.stroke();
      }
      ctx.restore();
    }
    function emberUpd(p, dt) { p.vz += dt * 0.6; p.x += Math.sin(p.ph + p.age * 3) * dt * 0.3; }
    SIG.helios = {
      plateZ: 11.5,
      view: { k: 0.62, y: -3 },
      init(I, st) { st.ct = PER - 2.2; st.f = 0; st.fl = new Map(); st.sun = -2.2; st.em = 0; },
      tint() { return { c: [255, 226, 150], k: 0.32, e: 0.32, ol: 1.2 }; },
      light(I) { const f = I.st.f || 0; return { r: 11 + 5 * f, c: GOLD, f: 0.9 + 0.9 * f }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.f = flareAt(st.ct);
        st.sun += dt * 0.26;
        flowers(st, h, dt);
        st.em += dt * (6 + 30 * st.f) * I.q;
        while (st.em > 1) {
          st.em -= 1;
          const a = Math.random() * TAU, r = A.rnd(0.4, DR + 1.2);
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + DY, z: h.z + DZ + Math.sin(a) * r / C * 0.5, vz: A.rnd(0.6, 1.6), life: A.rnd(1, 2), sz: A.rnd(0.07, 0.15), c: Math.random() < 0.5 ? GOLD : ORG, add: 1, ph: Math.random() * TAU, upd: emberUpd,
            draw(ctx, p, bx, by, al) { K.glow(ctx, p.c, bx, by, p.sz * 4, al); } });
        }
      },
      ground(ctx, I, h) { ctx.save(); K.ground(ctx, h.x, h.y, h.z); dial(ctx, I, h); ctx.restore(); },
      back(ctx, I, h) {
        const st = I.st, L = [];
        for (const v of st.fl.values()) if (v.y <= h.y) L.push(v);
        L.sort((a, b) => a.y - b.y);
        for (const v of L) flower(ctx, I, h, v);
        disk(ctx, I, h);
      },
      front(ctx, I, h) {
        const st = I.st, L = [];
        for (const v of st.fl.values()) if (v.y > h.y) L.push(v);
        L.sort((a, b) => a.y - b.y);
        for (const v of L) flower(ctx, I, h, v);
      },
      post(ctx, I, h) {
        const st = I.st, f = st.f;
        // sunlight on you, from behind
        if (h.faces && h.faces.length) { K.add(ctx); facesPath(ctx, h.faces); ctx.fillStyle = A.rgb(GOLD, 0.12 + 0.3 * f); ctx.fill(); K.norm(ctx); }
      },
    };
  }
  // =====================================================================
  // MAELSTROM — the ground round you turns to sea and the sea turns round you: a whirlpool
  // with foam arms, a wall of water at its rim, wreckage circling in and going under, and
  // two ropes of water winding up your body. Every so often the middle opens into the deep,
  // a wave climbs up behind you, and it comes down all round you.
  // =====================================================================
  {
    const TEAL = '#1ad8ff', FOAM = '#e8ffff', DEEP = '#04306a', RW = 5.5, PER = 10;
    // the event: abyss opens, wave rises, wave crashes
    function phase(c) {
      const o = c < 1.6 ? K.ease(c / 0.9) : c < 3.4 ? 1 - K.ease((c - 2.6) / 0.8) : 0;      // the mouth
      const w = c < 0.8 ? 0 : c < 2.7 ? K.ease((c - 0.8) / 1.9) : c < 3.1 ? 1 - K.ease((c - 2.7) / 0.4) : 0;  // the wave
      const k = c >= 2.85 && c < 4.6 ? (c - 2.85) / 1.75 : -1;                                // the crash
      return { o, w, k };
    }
    // the whirlpool is a real funnel: the further in, the deeper, so the far wall shows
    const dep = (st, r) => (2.2 + 3.2 * st.ev.o) * Math.pow(1 - Math.min(1, r / RW), 1.7);
    const SEAC = ['#1aa8e0', '#1590d0', '#1078bc', '#0c64a8', '#0a5294', '#08427c', '#063466', '#052850', '#041e3e', '#03152e', '#020e20', '#010812'];
    function sea(ctx, I, h) {
      const st = I.st, t = I.t, ev = st.ev, rot = t * 0.9, N = SEAC.length;
      const P = (r, a) => [h.x + Math.cos(a) * r, BY(h.y + Math.sin(a) * r, h.z - dep(st, r))];
      // shelves of darker and darker water, each one deeper
      for (let i = 0; i < N; i++) {
        const r = RW * Math.pow(1 - i / N, 1.15), cy = BY(h.y, h.z - dep(st, r));
        ctx.fillStyle = SEAC[i]; ctx.globalAlpha = i === 0 ? 0.82 : 1;
        ctx.beginPath(); ctx.ellipse(h.x, cy, r, r * S, 0, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // light catching the far wall
      K.add(ctx);
      ctx.strokeStyle = 'rgba(120,230,255,0.22)'; ctx.lineWidth = 0.1;
      for (let i = 1; i < 7; i++) { const r = RW * (1 - i / 8), cy = BY(h.y, h.z - dep(st, r)); ctx.beginPath(); ctx.ellipse(h.x, cy, r, r * S, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); }
      K.norm(ctx);
      // the foam arms, wound in a spiral and running down it
      ctx.lineCap = 'round';
      for (let arm = 0; arm < 6; arm++) {
        const Q = new Path2D();
        for (let i = 0; i <= 44; i++) {
          const r = RW - (i / 44) * (RW - 0.5), a = (arm / 6) * TAU + 1.25 * Math.log(RW / r) - rot, q = P(r, a);
          if (i === 0) Q.moveTo(q[0], q[1]); else Q.lineTo(q[0], q[1]);
        }
        ctx.setLineDash([1.6, 0.9, 0.5, 0.7]); ctx.lineDashOffset = -t * 5 - arm;
        ctx.strokeStyle = 'rgba(26,216,255,0.3)'; ctx.lineWidth = 0.4; ctx.stroke(Q);
        ctx.strokeStyle = 'rgba(232,255,255,0.75)'; ctx.lineWidth = 0.09; ctx.stroke(Q);
      }
      ctx.setLineDash([]); ctx.lineCap = 'butt';
      // flecks of foam riding the current down
      ctx.fillStyle = 'rgba(232,255,255,0.8)';
      for (let i = 0; i < 46; i++) {
        const u = (t * (0.12 + A.hash(i) * 0.08) + A.hash(i * 3.1)) % 1, r = RW * (1 - u) + 0.3, a = A.hash(i * 7.3) * TAU + 1.25 * Math.log(RW / r) - rot * (1 + u), q = P(r, a);
        ctx.fillRect(q[0] - 0.05, q[1] - 0.03, 0.1, 0.06);
      }
      // the throat
      const q0 = P(0.01, 0);
      K.add(ctx); K.glow(ctx, '#0a5a9a', q0[0], q0[1], 1.6 + ev.o * 2, 0.5); K.norm(ctx);
      { const tr = 0.5 + ev.o * 1.1, tg = ctx.createRadialGradient(q0[0], q0[1], 0, q0[0], q0[1], tr);
        tg.addColorStop(0, 'rgba(0,0,4,1)'); tg.addColorStop(0.65, 'rgba(0,2,10,0.95)'); tg.addColorStop(1, 'rgba(1,8,18,0)');
        ctx.save(); ctx.translate(0, q0[1]); ctx.scale(1, S); ctx.translate(0, -q0[1]); ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(q0[0], q0[1], tr, 0, TAU); ctx.fill(); ctx.restore(); }
      // the crash, running out over the ground
      if (ev.k >= 0) {
        const e = ev.k, r = RW * 0.7 + K.ease(e) * 9;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.fillStyle = A.rgb(FOAM, 0.4 * (1 - e)); ctx.beginPath(); ctx.arc(0, 0, r + 0.7, 0, TAU); ctx.arc(0, 0, Math.max(0, r - 1.6), 0, TAU, true); ctx.fill();
        ctx.strokeStyle = A.rgb('#ffffff', 0.85 * (1 - e)); ctx.lineWidth = 0.14; ctx.beginPath(); ctx.arc(0, 0, r + 0.7, 0, TAU); ctx.stroke();
        ctx.restore();
      }
    }
    // the wall of water at the rim; it climbs and curls over during the event (only the back half)
    function wall(ctx, I, h, front) {
      const st = I.st, t = I.t, ev = st.ev, N = 56, rot = t * 0.9;
      const top = [], bot = [];
      for (let i = 0; i <= N; i++) {
        const a = front ? (i / N) * Math.PI : Math.PI + (i / N) * Math.PI;
        const back = Math.max(0, -Math.sin(a)), wv = front ? 0 : ev.w * Math.pow(back, 0.8);
        const hc = (front ? 0.35 : 0.85 * (0.4 + 0.6 * back)) + 0.22 * Math.sin(a * 5 - rot * 2.2) + 0.12 * Math.sin(a * 11 + t * 3) + wv * 9.5;
        const rt = RW - wv * 1.4;
        bot.push([h.x + Math.cos(a) * RW, BY(h.y + Math.sin(a) * RW, h.z)]);
        top.push([h.x + Math.cos(a) * rt, BY(h.y + Math.sin(a) * rt, h.z + hc), hc]);
      }
      ctx.beginPath(); ctx.moveTo(bot[0][0], bot[0][1]);
      for (const q of top) ctx.lineTo(q[0], q[1]);
      for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
      ctx.closePath();
      const y0 = front ? BY(h.y + RW, h.z + 1) : BY(h.y - RW + 1.4 * ev.w, h.z + 1.2 + ev.w * 9.5), y1 = front ? BY(h.y + RW, h.z) : BY(h.y - RW, h.z);
      const lg = ctx.createLinearGradient(0, y0, 0, y1);
      lg.addColorStop(0, 'rgba(190,250,255,0.92)'); lg.addColorStop(0.18, 'rgba(40,190,240,0.88)'); lg.addColorStop(0.6, 'rgba(10,100,180,0.86)'); lg.addColorStop(1, 'rgba(4,50,110,0.82)');
      ctx.fillStyle = lg; ctx.fill();
      // the crest, all foam
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]); for (const q of top) ctx.lineTo(q[0], q[1]);
      ctx.strokeStyle = 'rgba(232,255,255,0.95)'; ctx.lineWidth = 0.16 + ev.w * 0.2; ctx.stroke();
      // streaks running down the face
      ctx.strokeStyle = 'rgba(232,255,255,0.35)'; ctx.lineWidth = 0.05; ctx.beginPath();
      for (let i = 2; i < top.length - 1; i += 3) { const q = top[i], b = bot[i], u = (t * 0.8 + i * 0.37) % 1; ctx.moveTo(q[0], q[1] + (b[1] - q[1]) * u * 0.6); ctx.lineTo(q[0] + (b[0] - q[0]) * 0.2, q[1] + (b[1] - q[1]) * (u * 0.6 + 0.25)); }
      ctx.stroke();
      // the lip when it curls: a white overhang
      if (!front && ev.w > 0.25) {
        const k = (ev.w - 0.25) / 0.75;
        // the lip curls over toward you and hangs, foaming
        ctx.beginPath();
        for (let i = 4; i <= N - 4; i++) { const q = top[i], dr = Math.sin(Math.PI * (i / N)); ctx.lineTo(q[0], q[1] + 1.6 * k * dr * dr); }
        for (let i = N - 4; i >= 4; i--) { const q = top[i]; ctx.lineTo(q[0], q[1] - 0.05); }
        ctx.closePath(); ctx.fillStyle = 'rgba(160,240,255,0.85)'; ctx.fill();
        ctx.beginPath();
        for (let i = 4; i <= N - 4; i++) { const q = top[i], dr = Math.sin(Math.PI * (i / N)); ctx.lineTo(q[0], q[1] + 1.6 * k * dr * dr); }
        ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 0.3 * k + 0.05; ctx.stroke();
        // spray blown off the top
        ctx.fillStyle = 'rgba(240,255,255,0.8)';
        for (let i = 0; i < 40; i++) { const j = 4 + ((i * 7) % (N - 8)), q = top[j], u = (t * 1.3 + A.hash(i) ) % 1; ctx.beginPath(); ctx.arc(q[0] + (A.hash(i * 3) - 0.5) * 0.8, q[1] - u * 1.6 * k, 0.06 + 0.06 * (1 - u), 0, TAU); ctx.fill(); }
      }
      ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    }
    // wreckage going round and under
    const KIND = ['plank', 'barrel', 'crate', 'plank', 'bottle', 'barrel', 'plank', 'crate', 'plank', 'barrel'];
    function junk(ctx, I, h, d) {
      const t = I.t, x = h.x + Math.cos(d.a) * d.r, y = h.y + Math.sin(d.a) * d.r, sk = d.sink, sc = 1 - sk;
      if (sc <= 0.03) return;
      const z = h.z - dep(I.st, d.r) + 0.08 * Math.sin(t * 2.4 + d.ph) - sk * 0.8, bx = x, by = BY(y, z), dir = d.a + Math.PI / 2;
      ctx.save(); ctx.translate(bx, by); ctx.scale(1.45, 1.45); ctx.translate(-bx, -by);
      ctx.save(); ctx.globalAlpha = sc;
      if (d.kind === 'plank') {
        ctx.translate(bx, by); ctx.scale(1, S); ctx.rotate(dir + d.ph);
        ctx.fillStyle = '#7a4a22'; ctx.fillRect(-0.55 * sc, -0.14, 1.1 * sc, 0.28);
        ctx.strokeStyle = '#4a2a10'; ctx.lineWidth = 0.04; ctx.strokeRect(-0.55 * sc, -0.14, 1.1 * sc, 0.28);
        ctx.beginPath(); ctx.moveTo(-0.5 * sc, 0); ctx.lineTo(0.5 * sc, 0); ctx.stroke();
      } else if (d.kind === 'barrel') {
        const r = 0.24 * sc, hg = 0.5 * sc;
        ctx.fillStyle = '#8a5428'; ctx.fillRect(bx - r, by - hg * C, r * 2, hg * C);
        ctx.fillStyle = '#5a3416'; ctx.fillRect(bx - r, by - hg * C * 0.75, r * 2, 0.05); ctx.fillRect(bx - r, by - hg * C * 0.3, r * 2, 0.05);
        ctx.fillStyle = '#a8703a'; ctx.beginPath(); ctx.ellipse(bx, by - hg * C, r, r * S, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#4a2a10'; ctx.lineWidth = 0.03; ctx.stroke();
      } else if (d.kind === 'crate') {
        const s = 0.26 * sc, top = by - s * 1.4 * C;
        ctx.fillStyle = '#9a6a30'; ctx.fillRect(bx - s, top, s * 2, s * 1.4 * C + s * S * 0.0);
        ctx.fillStyle = '#c08a48'; ctx.fillRect(bx - s, top - s * S, s * 2, s * S * 2 * 0.5);
        ctx.strokeStyle = '#5a3a14'; ctx.lineWidth = 0.035; ctx.strokeRect(bx - s, top - s * S, s * 2, s * S + s * 1.4 * C);
        ctx.beginPath(); ctx.moveTo(bx - s, top); ctx.lineTo(bx + s, by); ctx.stroke();
      } else {
        ctx.translate(bx, by); ctx.rotate(dir);
        ctx.fillStyle = 'rgba(80,200,120,0.85)'; ctx.fillRect(-0.22 * sc, -0.08, 0.36 * sc, 0.16); ctx.fillRect(0.14 * sc, -0.04, 0.12 * sc, 0.08);
        ctx.fillStyle = '#c8a070'; ctx.fillRect(0.26 * sc, -0.04, 0.05, 0.08);
      }
      ctx.restore(); ctx.restore();
      // a little wake behind it
      ctx.save(); K.ground(ctx, x, y, z); ctx.rotate(dir);
      ctx.strokeStyle = A.rgb(FOAM, 0.45 * sc); ctx.lineWidth = 0.04;
      ctx.beginPath(); ctx.moveTo(-0.3, 0.2); ctx.quadraticCurveTo(-0.6, 0, -0.9, 0.35); ctx.moveTo(-0.3, -0.2); ctx.quadraticCurveTo(-0.6, 0, -0.9, -0.35); ctx.stroke();
      ctx.restore();
    }
    // two ropes of water winding up you
    function helix(ctx, I, h, front) {
      const t = I.t, N = 34;
      ctx.lineCap = 'round';
      for (let k = 0; k < 2; k++) {
        const P = new Path2D(), Q = new Path2D();
        for (let i = 0; i < N; i++) {
          const u0 = i / N, u1 = (i + 1) / N;
          const f0 = t * 3.2 + u0 * 4 * Math.PI + k * Math.PI, f1 = t * 3.2 + u1 * 4 * Math.PI + k * Math.PI;
          if ((Math.sin((f0 + f1) / 2) > 0) !== front) continue;
          const r0 = 1.0 + 0.35 * u0, r1 = 1.0 + 0.35 * u1;
          const x0 = h.x + Math.cos(f0) * r0, y0 = BY(h.y + Math.sin(f0) * r0 * 0.9, h.z - 1.4 + u0 * 6.2);
          const x1 = h.x + Math.cos(f1) * r1, y1 = BY(h.y + Math.sin(f1) * r1 * 0.9, h.z - 1.4 + u1 * 6.2);
          P.moveTo(x0, y0); P.lineTo(x1, y1);
          if (i % 3 !== 0) { Q.moveTo(x0, y0); Q.lineTo(x1, y1); }
        }
        ctx.strokeStyle = 'rgba(26,190,255,0.45)'; ctx.lineWidth = 0.32; ctx.stroke(P);
        ctx.strokeStyle = 'rgba(232,255,255,0.8)'; ctx.lineWidth = 0.07; ctx.stroke(Q);
      }
      ctx.lineCap = 'butt';
    }
    function dropUpd(p, dt) { p.vz -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z < p.gz) p.life = 0; }
    function dropDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(p.c, 0.9 * a); ctx.beginPath(); ctx.arc(bx, by, p.r, 0, TAU); ctx.fill(); }
    function spray(I, h, x, y, n, up, out) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU, sp = A.rnd(0.5, out);
        I.add({ x: x + A.rnd(-0.3, 0.3), y: y + A.rnd(-0.3, 0.3), z: h.z + A.rnd(0.2, 0.8), gz: h.z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: A.rnd(up * 0.5, up), life: 3, r: A.rnd(0.05, 0.13), c: Math.random() < 0.6 ? FOAM : TEAL, upd: dropUpd, draw: dropDraw });
      }
    }
    SIG.maelstrom = {
      plateZ: 10,
      view: { k: 0.56, y: -1.6 },
      init(I, st) {
        st.ct = PER - 3; st.ev = phase(0); st.sp = 0; st.crashed = 0;
        st.junk = [];
        for (let i = 0; i < KIND.length; i++) st.junk.push({ kind: KIND[i], a: (i / KIND.length) * TAU, r: 1.8 + (i % 5) * 0.78, ph: A.hash(i * 3.3) * TAU, sink: 0 });
      },
      tint() { return { c: [60, 170, 210], k: 0.42, e: 0.08, ol: 1.3 }; },
      light(I) { return { r: 10, c: TEAL, f: 0.6 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.crashed = 0; }
        st.ev = phase(st.ct);
        const pull = 1 + 2.5 * st.ev.o;
        for (const d of st.junk) {
          d.a += dt * 2.4 / Math.pow(d.r, 0.75) * pull;
          if (d.sink > 0) { d.sink += dt * 0.9; if (d.sink >= 1) { d.sink = 0; d.r = A.rnd(5.6, 6.6); d.a = Math.random() * TAU; } }
          else { d.r -= dt * 0.22 * pull; if (d.r < 1.3 + st.ev.o * 2) d.sink = 0.01; }
        }
        // spray off the rim
        st.sp += dt * 14 * I.q;
        while (st.sp > 1) { st.sp -= 1; const a = Math.random() * TAU; spray(I, h, h.x + Math.cos(a) * RW, h.y + Math.sin(a) * RW, 1, 4, 1.2); }
        if (st.ev.k >= 0 && !st.crashed) {
          st.crashed = 1; I.glitchAmt = Math.max(I.glitchAmt, 0.2);
          for (let i = 0; i < 40 * I.q; i++) { const a = Math.random() * TAU, r = A.rnd(2, RW); spray(I, h, h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, 1, 9, 4); }
          for (const d of st.junk) { d.r = Math.min(6.6, d.r + 3); d.sink = 0; }
        }
      },
      ground(ctx, I, h) {
        sea(ctx, I, h);
      },
      back(ctx, I, h) {
        const st = I.st;
        wall(ctx, I, h, false);
        for (const d of st.junk) if (Math.sin(d.a) <= 0) junk(ctx, I, h, d);
        helix(ctx, I, h, false);
      },
      front(ctx, I, h) {
        const st = I.st;
        for (const d of st.junk) if (Math.sin(d.a) > 0) junk(ctx, I, h, d);
        helix(ctx, I, h, true);
        wall(ctx, I, h, true);
      },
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
