'use strict';
/* Aurafall — hand-built signatures for the Paradox and Celestial auras. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C, R = A.R;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

  // =====================================================================
  // THE LAST LIGHT — every other light has gone out. You carry the one that stayed.
  // The world falls dark; your lantern is held up in your hand; its beam goes where you
  // face; your footsteps stay lit behind you; dead stars fall through the dark and catch
  // fire again when they reach your light. Stand still and the lamps of the world relight.
  // =====================================================================
  {
    const LS = 0.4, RIBS = 8;
    const ARM = 2.25; // raised forward and up
    const brass = (ctx, y0, y1, a = 1) => {
      const g = ctx.createLinearGradient(-1.2, y0, 1.2, y1);
      g.addColorStop(0, A.rgb('#6a4a1a', a)); g.addColorStop(0.35, A.rgb('#e8c070', a)); g.addColorStop(0.55, A.rgb('#fff0c0', a)); g.addColorStop(0.8, A.rgb('#a8782a', a)); g.addColorStop(1, A.rgb('#4a3010', a));
      return g;
    };
    const bulge = (y) => 1 + 0.13 * Math.cos(((y + 0.2) / 1.25) * (Math.PI / 2));
    function ribs(ctx, rot, front) {
      ctx.lineCap = 'round';
      for (let i = 0; i < RIBS; i++) {
        const a = rot + (i / RIBS) * TAU, s = Math.sin(a), c = Math.cos(a);
        if ((c > 0) !== front) continue;
        const k = 0.55 + 0.45 * c;
        ctx.strokeStyle = front ? A.rgb(A.mix('#7a5418', '#ffe6a0', k)) : A.rgb('#3a2808', 0.85);
        ctx.lineWidth = front ? 0.1 : 0.07;
        ctx.beginPath();
        for (let y = -1.4; y <= 1.0001; y += 0.12) { const x = s * bulge(y); y === -1.4 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        ctx.stroke();
      }
    }
    // the lantern, drawn whole around its own centre in local units (ring at y = -2.72)
    function lanternBody(ctx, t, rot, br) {
      ctx.strokeStyle = '#4a3410'; ctx.lineWidth = 0.1;
      ctx.beginPath(); ctx.ellipse(0, -1.4, 1.02, 0.24, 0, Math.PI, TAU); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 1.0, 1.02, 0.24, 0, Math.PI, TAU); ctx.stroke();
      ribs(ctx, rot, false);
      const gg = ctx.createRadialGradient(0, -0.1, 0.1, 0, -0.1, 1.4);
      gg.addColorStop(0, 'rgba(255,236,180,0.55)'); gg.addColorStop(1, 'rgba(160,100,30,0.3)');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.moveTo(-bulge(-1.4), -1.4);
      for (let y = -1.4; y <= 1.0001; y += 0.1) ctx.lineTo(-bulge(y), y);
      for (let y = 1.0; y >= -1.4001; y -= 0.1) ctx.lineTo(bulge(y), y);
      ctx.closePath(); ctx.fill();
      // the flame: the last star, burning
      K.add(ctx);
      K.glow(ctx, '#ffcf6a', 0, -0.15, 1.7 * br, 0.7);
      const fl = Math.sin(t * 6) * 0.05;
      const g = ctx.createRadialGradient(0, -0.05, 0, 0, -0.2, 0.8);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,236,170,0.95)'); g.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(fl, -1.0 * br); ctx.bezierCurveTo(0.34, -0.45, 0.44, 0.1, 0, 0.34); ctx.bezierCurveTo(-0.44, 0.1, -0.34, -0.45, fl, -1.0 * br); ctx.fill();
      ctx.fillStyle = '#ffffff';
      K.flare(ctx, 0, -0.12, 0.7 * br, 0.1, 0); ctx.fill();
      K.norm(ctx);
      lanternFront(ctx, rot);
    }
    function lanternFront(ctx, rot) {
      ribs(ctx, rot, true);
      ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 0.04;
      ctx.fillStyle = brass(ctx, -1.6, -1.2);
      ctx.beginPath(); ctx.ellipse(0, -1.4, 1.14, 0.27, 0, 0, Math.PI); ctx.lineTo(-1.14, -1.52); ctx.ellipse(0, -1.52, 1.14, 0.27, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = brass(ctx, -2.3, -1.5);
      ctx.beginPath(); ctx.moveTo(-1.08, -1.55); ctx.bezierCurveTo(-0.95, -2.05, -0.4, -2.2, 0, -2.3); ctx.bezierCurveTo(0.4, -2.2, 0.95, -2.05, 1.08, -1.55); ctx.closePath(); ctx.fill(); ctx.stroke();
      K.add(ctx);
      for (let i = 0; i < 5; i++) { const x = -0.6 + i * 0.3; K.glow(ctx, '#ffd88a', x, -1.82 + Math.abs(x) * 0.12, 0.18, 0.9); }
      K.norm(ctx);
      ctx.fillStyle = brass(ctx, -2.7, -2.3);
      ctx.beginPath(); ctx.moveTo(-0.18, -2.27); ctx.lineTo(0, -2.62); ctx.lineTo(0.18, -2.27); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 0.1; ctx.beginPath(); ctx.arc(0, -2.72, 0.16, 0, TAU); ctx.stroke();
      ctx.fillStyle = brass(ctx, 0.9, 1.3); ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 0.04;
      ctx.beginPath(); ctx.ellipse(0, 1.0, 1.14, 0.27, 0, 0, Math.PI); ctx.lineTo(-1.14, 0.9); ctx.ellipse(0, 0.9, 1.14, 0.27, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = brass(ctx, 1.2, 2.0);
      ctx.beginPath(); ctx.moveTo(-1.1, 1.18); ctx.bezierCurveTo(-0.9, 1.65, -0.35, 1.72, -0.16, 1.82); ctx.lineTo(0, 2.3); ctx.lineTo(0.16, 1.82); ctx.bezierCurveTo(0.35, 1.72, 0.9, 1.65, 1.1, 1.18); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    function drawLantern(ctx, I, L) {
      // a short chain from the fist to the ring
      ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 0.05;
      for (let k = 0; k < 3; k++) {
        const u = (k + 0.5) / 3, x = A.lerp(L.hx, L.rx, u), y = A.lerp(L.hy, L.ry, u);
        ctx.beginPath(); ctx.ellipse(x, y, k % 2 ? 0.025 : 0.06, 0.08, L.sway, 0, TAU); ctx.stroke();
      }
      ctx.save(); ctx.translate(L.x, L.y); ctx.rotate(L.sway); ctx.scale(LS, LS);
      lanternBody(ctx, I.t, L.rot, L.br);
      ctx.restore();
    }
    const DKC = document.createElement('canvas'), DKX = DKC.getContext('2d');
    const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
    // cut a soft hole into the dark, lying on the ground
    const hole = (d, x, y, z, r, a) => {
      if (r <= 0.05 || a <= 0.01) return;
      d.save(); K.ground(d, x, y, z);
      const g = d.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(0.55, 'rgba(0,0,0,' + a * 0.8 + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = g; d.beginPath(); d.arc(0, 0, r, 0, TAU); d.fill();
      d.restore();
    };
    const airHole = (d, x, y, r, a) => {
      const g = d.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = g; d.beginPath(); d.arc(x, y, r, 0, TAU); d.fill();
    };
    const BEAM = 15, BW = 0.21, SHROUD = 20;
    // stars in the dome of night you carry
    const DOME = [];
    { const r = K.rng(4141); for (let i = 0; i < 46; i++) { const a = r() * TAU, d = 4 + Math.sqrt(r()) * (SHROUD * 0.8 - 4); DOME.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, z: 1 + r() * 9, s: 0.5 + r(), ph: r() * TAU, gold: r() < 0.3 }); } }
    function dustDraw(ctx, p, bx, by, a) {
      const tw = 0.55 + 0.45 * Math.sin(p.age * 5 + p.sw * 7);
      K.glow(ctx, '#ffd890', bx, by, p.sz * 3.2, a * 0.55 * tw);
      ctx.fillStyle = A.rgb('#fff6dc', a * tw); ctx.fillRect(bx - p.sz * 0.35, by - p.sz * 0.35, p.sz * 0.7, p.sz * 0.7);
    }
    SIG.lastlight = {
      plateZ: 8.6,
      view: { k: 0.62, y: -2.6 },
      init(I, st) {
        st.age = 0; st.still = 0; st.calm = 1; st.R = 5.4; st.ba = null; st.sw = 0; st.swv = 0; st.lvx = 0;
        st.trail = []; st.stepT = 0; st.side = 1; st.stars = []; st.puffs = []; st.spawn = 0; st.lamps = new Map();
        st.moths = [0, 1, 2].map((i) => ({ a: i * 2.1, r: 0.55 + i * 0.14, ph: Math.random() * 10, sp: 2.2 + i * 0.5 }));
        st.crown = []; st.cx = null; st.cy = null; st.crot = 0; st.dust = 0;
      },
      tint() { return { c: [255, 226, 176], k: 0.24, e: 0.2 }; },
      light(I) { return { r: (I.st.R || 5) * 1.5, c: '#ffb060', f: 0.62 }; },
      pose(I) { const st = I.st; return { armR: ARM + (st.sw || 0) * 0.15, armRside: -0.1 }; },
      update(I, dt, h) {
        const st = I.st, t = I.t;
        st.age += dt;
        // standing still lets the light settle and grow
        const mv = (h.moving || 0) > 0.12;
        st.still = mv ? 0 : st.still + dt;
        // (full by default: walking only dims it a little, stopping brings it straight back)
        const target = st.still > 0.12 ? 1 : 0.62;
        st.calm += (target - st.calm) * Math.min(1, dt * (target === 1 ? 4 : 1.5));
        st.R = (5.2 + st.calm * 4) * (1 + 0.025 * Math.sin(t * 7.1) + 0.02 * Math.sin(t * 12.7));
        // the hand holding it up, and the lantern swinging below
        const s = 0.82, yaw = h.yaw === undefined ? Math.PI / 2 : h.yaw;
        const fx = Math.cos(yaw), fy = Math.sin(yaw), rx = Math.sin(yaw), ry = -Math.cos(yaw);
        const fwd = 1.42 * Math.sin(ARM), up = 3.75 - 1.42 * Math.cos(ARM);
        const wx = h.x + (rx * 1.6 + fx * fwd) * s, wy = h.y + (ry * 1.6 + fy * fwd) * s, wz = h.z + up * s;
        const vx = st.hwx === undefined ? 0 : (wx - st.hwx) / Math.max(dt, 1e-3);
        const ax = (vx - st.lvx) / Math.max(dt, 1e-3);
        st.hwx = wx; st.lvx = vx;
        st.swv += (-14 * Math.sin(st.sw) - 2.2 * st.swv - A.clamp(ax, -60, 60) * 0.05) * dt;
        st.sw += st.swv * dt;
        const hx = wx, hy = BY(wy, wz), dist = (2.72 + 0.7) * LS;
        const L = (st.L = { hx, hy, sway: st.sw, rot: t * 0.25, br: 0.92 + 0.08 * Math.sin(t * 1.7) + 0.05 * Math.sin(t * 9.3) });
        L.x = hx - Math.sin(st.sw) * dist; L.y = hy + Math.cos(st.sw) * dist;
        L.rx = L.x - Math.sin(st.sw) * -2.72 * LS; L.ry = L.y - Math.cos(st.sw) * 2.72 * LS;
        L.gx = wx; L.gy = wy; L.wz = wz - dist; L.front = wy > h.y;
        // the beam goes where you look; left alone, it searches like a lighthouse
        const face = yaw;
        if (st.ba === null) st.ba = face;
        const goal = st.calm > 0.5 ? st.ba + dt * 0.55 : face;
        st.ba += angDiff(goal, st.ba) * Math.min(1, dt * (st.calm > 0.5 ? 60 : 4));
        st.bk = 1 - 0.25 * st.calm;
        // footprints that stay lit
        if (mv) {
          st.stepT -= dt;
          if (st.stepT <= 0) {
            st.stepT = 0.3; st.side = -st.side;
            st.trail.push({ x: h.x + rx * 0.32 * st.side, y: h.y + ry * 0.32 * st.side, a: yaw, t: 0 });
            if (st.trail.length > 40) st.trail.shift();
          }
        }
        for (const f of st.trail) f.t += dt;
        while (st.trail.length && st.trail[0].t > 8) st.trail.shift();
        // dead stars fall out of the dark; light catches them
        st.spawn += dt * (h.preview ? 3 : 3.2) * I.q;
        while (st.spawn > 1) {
          st.spawn -= 1;
          const a = Math.random() * TAU, r = h.preview ? 1 + Math.random() * 5 : 3 + Math.random() * 15;
          st.stars.push({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.9, z: h.z + (h.preview ? 9 : 13) + Math.random() * 6, vz: -(3.2 + Math.random() * 2), lit: 0, age: 0, ph: Math.random() * TAU });
        }
        for (const p of st.stars) {
          if (!p.lit) {
            p.z += p.vz * dt;
            const dx = p.x - L.gx, dy = p.y - L.gy, dd = Math.hypot(dx, dy);
            const inBeam = dd < BEAM * st.bk && Math.abs(angDiff(Math.atan2(dy, dx), st.ba)) < BW && p.z < h.z + 7;
            if ((dd < st.R * 0.85 && p.z < h.z + 9) || inBeam) { p.lit = 1; p.age = 0; p.vz = 0.6; }
            else if (p.z <= h.z) { p.dead = 1; st.puffs.push({ x: p.x, y: p.y, z: h.z, t: 0 }); }
          } else {
            p.age += dt; p.vz += dt * 2.2; p.z += p.vz * dt;
            p.x += Math.cos(p.age * 3 + p.ph) * dt * 0.7; p.y += Math.sin(p.age * 3 + p.ph) * dt * 0.5;
            if (p.age > 3.4) p.dead = 1;
          }
        }
        st.stars = st.stars.filter((p) => !p.dead);
        // the stars you have relit gather around you: a small crown while you walk, a wide one when you stop
        if (st.cx === null) {
          st.cx = h.x; st.cy = h.y;
          // you arrive already wearing a crown: it doesn't have to be earned by waiting
          for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; st.crown.push({ x: h.x + Math.cos(a) * 3, y: h.y + Math.sin(a) * 2.4, z: h.z + 6, k: 0, ph: Math.random() * TAU, born: t }); }
        }
        st.cx += (h.x - st.cx) * Math.min(1, dt * 2.6); st.cy += (h.y - st.cy) * Math.min(1, dt * 2.6);
        st.crot += dt * (0.35 - 0.15 * st.calm);
        const cap = Math.round(6 + 6 * st.calm), cr = 2.5 + 1.3 * st.calm;
        for (const p of st.stars) {
          if (p.lit && !p.go && p.age > 0.55 && st.crown.filter((c) => !c.leave).length < cap) { p.go = 1; p.dead = 1; st.crown.push({ x: p.x, y: p.y, z: p.z, k: 0, ph: Math.random() * TAU, born: t }); }
        }
        st.stars = st.stars.filter((p) => !p.dead);
        const keep = st.crown.filter((c) => !c.leave);
        while (keep.length > cap) { const c = keep.shift(); c.leave = 1; c.vz = 1; }
        keep.forEach((c, i) => {
          const a = st.crot + (i / keep.length) * TAU;
          const tx = st.cx + Math.cos(a) * cr, ty = st.cy + Math.sin(a) * cr * 0.92, tz = h.z + 5.1 + 0.35 * Math.sin(t * 1.3 + c.ph) + 0.5 * st.calm;
          const e = Math.min(1, dt * 3.2);
          c.x += (tx - c.x) * e; c.y += (ty - c.y) * e; c.z += (tz - c.z) * e;
          c.k = Math.min(1, c.k + dt * 2);
        });
        for (const c of st.crown) if (c.leave) { c.vz += dt * 3; c.z += c.vz * dt; c.k -= dt * 0.5; }
        st.crown = st.crown.filter((c) => !c.leave || c.k > 0);
        // gold dust turning over in the light
        st.dust += dt * (h.preview ? 10 : 16) * I.q;
        while (st.dust > 1) {
          st.dust -= 1;
          const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * st.R * 0.95;
          I.add({ x: L.gx + Math.cos(a) * r, y: L.gy + Math.sin(a) * r, z: h.z + Math.random() * 3, vx: A.rnd(-0.15, 0.15), vy: A.rnd(-0.15, 0.15), vz: A.rnd(0.25, 0.7), life: A.rnd(2.2, 3.8), sz: A.rnd(0.05, 0.11), post: 1, add: 1, fin: 0.8, draw: dustDraw });
        }
        for (const p of st.puffs) p.t += dt;
        st.puffs = st.puffs.filter((p) => p.t < 0.7);
        // stand still long enough and the lamps of the world come back, nearest first
        if (!h.preview && A.World && A.World.lights) {
          for (const lt of A.World.lights) {
            if (lt.kind !== 'lamp') continue;
            const d = Math.hypot(lt.x - h.x, lt.y - h.y);
            let lv = st.lamps.get(lt) || 0;
            const on = d < 42 && st.still > 1.4 + d * 0.075;
            lv = on ? Math.min(1, lv + dt * 1.6) : Math.max(0, lv - dt * 2.4);
            if (lv > 0) st.lamps.set(lt, lv); else st.lamps.delete(lt);
          }
        }
      },
      ground(ctx, I, h) {
        const st = I.st, L = st.L, t = I.t;
        if (!L) return;
        ctx.save(); K.ground(ctx, L.gx, L.gy, h.z);
        // the cage throws its ribs across the ground
        for (let i = 0; i < RIBS; i++) {
          const a = L.rot + (i / RIBS) * TAU, r1 = st.R * 1.05;
          const g = ctx.createRadialGradient(0, 0, 0.3, 0, 0, r1);
          g.addColorStop(0, 'rgba(20,10,2,0.4)'); g.addColorStop(1, 'rgba(20,10,2,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.05) * 0.3, Math.sin(a - 0.05) * 0.3); ctx.lineTo(Math.cos(a - 0.045) * r1, Math.sin(a - 0.045) * r1); ctx.lineTo(Math.cos(a + 0.045) * r1, Math.sin(a + 0.045) * r1); ctx.lineTo(Math.cos(a + 0.05) * 0.3, Math.sin(a + 0.05) * 0.3); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        // a compass rose burned into the ground under you, clearer the longer you stand
        {
          const ca = 0.32 + 0.45 * st.calm, rr = 3.1 + 0.9 * st.calm, rot = -t * 0.06;
          ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.rotate(rot); K.add(ctx);
          ctx.strokeStyle = A.rgb('#ffcf7a', ca); ctx.lineWidth = 0.06;
          ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke();
          ctx.lineWidth = 0.03; ctx.beginPath(); ctx.arc(0, 0, rr * 0.9, 0, TAU); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, rr * 0.42, 0, TAU); ctx.stroke();
          for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, r0 = rr * (i % 6 ? 0.94 : 0.9); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); ctx.stroke(); }
          ctx.fillStyle = A.rgb('#ffd890', ca * 0.55);
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * TAU, l = rr * (i % 2 ? 0.62 : 1.12), w = i % 2 ? 0.16 : 0.26;
            ctx.beginPath(); ctx.moveTo(Math.cos(a) * l, Math.sin(a) * l); ctx.lineTo(Math.cos(a + 1.57) * w, Math.sin(a + 1.57) * w); ctx.lineTo(Math.cos(a) * rr * 0.42, Math.sin(a) * rr * 0.42); ctx.lineTo(Math.cos(a - 1.57) * w, Math.sin(a - 1.57) * w); ctx.closePath(); ctx.fill();
          }
          ctx.restore();
        }
      },
      back(ctx, I) { const L = I.st.L; if (L && !L.front) drawLantern(ctx, I, L); },
      front(ctx, I) { const L = I.st.L; if (L && L.front) drawLantern(ctx, I, L); },
      post(ctx, I, h) {
        const st = I.st, L = st.L, t = I.t;
        if (!L) return;
        const fade = K.ease(st.age / 1.6);
        // ---------- the dark ----------
        const cv = ctx.canvas, sc = 0.5, w = Math.ceil(cv.width * sc), hh = Math.ceil(cv.height * sc);
        if (DKC.width !== w || DKC.height !== hh) { DKC.width = w; DKC.height = hh; }
        const d = DKX;
        d.setTransform(1, 0, 0, 1, 0, 0);
        d.globalCompositeOperation = 'source-over';
        d.clearRect(0, 0, w, hh);
        const m = ctx.getTransform();
        d.setTransform(m.a * sc, m.b * sc, m.c * sc, m.d * sc, m.e * sc, m.f * sc);
        // the night you carry with you: a shroud round you, not the whole screen
        d.save(); d.translate(h.x, BY(h.y, h.z)); d.scale(1, S);
        const sg = d.createRadialGradient(0, 0, 0, 0, 0, SHROUD);
        sg.addColorStop(0, 'rgba(5,8,22,' + (0.9 * fade) + ')'); sg.addColorStop(0.82, 'rgba(6,10,28,' + (0.86 * fade) + ')'); sg.addColorStop(1, 'rgba(8,12,34,0)');
        d.fillStyle = sg; d.beginPath(); d.arc(0, 0, SHROUD, 0, TAU); d.fill();
        d.restore();
        d.globalCompositeOperation = 'destination-out';
        hole(d, L.gx, L.gy, h.z, st.R, 1);
        hole(d, h.x, h.y, h.z, 2.4, 0.9);
        airHole(d, L.x, L.y, 2.2, 0.9);
        airHole(d, h.x, BY(h.y, h.z + 2.6), 2.6, 0.7);
        // the beam on the ground
        d.save(); K.ground(d, L.gx, L.gy, h.z);
        for (const f of [1, 0.7, 0.42]) {
          const len = BEAM * st.bk;
          const g = d.createRadialGradient(0, 0, 0, 0, 0, len);
          g.addColorStop(0, 'rgba(0,0,0,0.45)'); g.addColorStop(0.6, 'rgba(0,0,0,0.38)'); g.addColorStop(1, 'rgba(0,0,0,0)');
          d.fillStyle = g;
          d.beginPath(); d.moveTo(0, 0); d.arc(0, 0, len, st.ba - BW * f, st.ba + BW * f); d.closePath(); d.fill();
        }
        d.restore();
        for (const f of st.trail) hole(d, f.x, f.y, h.z, 1.7 * (1 - f.t / 8), 0.8 * (1 - f.t / 8));
        for (const [lt, lv] of st.lamps) { hole(d, lt.x, lt.y, 0, 6.5 * lv, 0.8 * lv); airHole(d, lt.x, BY(lt.y, lt.z), 2.2 * lv, 0.9 * lv); }
        for (const p of st.stars) if (p.lit) airHole(d, p.x, BY(p.y, p.z), 1.3 * (1 - p.age / 3.4), 0.6);
        for (const c of st.crown) { airHole(d, c.x, BY(c.y, c.z), 1.4 * c.k, 0.55 * c.k); hole(d, c.x, c.y, h.z, 1.6 * c.k, 0.35 * c.k); }
        // only the shroud's box holds anything (outside it the layer is empty), so only that box is scaled up
        const kx = cv.width / w, ky = cv.height / hh, ccx = (m.a * h.x + m.e) * sc, ccy = (m.d * BY(h.y, h.z) + m.f) * sc;
        const rx = SHROUD * Math.abs(m.a) * sc + 3, ry = SHROUD * S * Math.abs(m.d) * sc + 3;
        const qx0 = Math.max(0, Math.floor(ccx - rx)), qy0 = Math.max(0, Math.floor(ccy - ry));
        const qx1 = Math.min(w, Math.ceil(ccx + rx)), qy1 = Math.min(hh, Math.ceil(ccy + ry));
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (qx1 > qx0 && qy1 > qy0) ctx.drawImage(DKC, qx0, qy0, qx1 - qx0, qy1 - qy0, qx0 * kx, qy0 * ky, (qx1 - qx0) * kx, (qy1 - qy0) * ky);
        ctx.restore();
        // the dome's edge on the ground, and its stars overhead
        K.add(ctx);
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.strokeStyle = A.rgb('#ffc870', 0.32 * fade); ctx.lineWidth = 0.09; ctx.setLineDash([0.9, 0.5]); ctx.lineDashOffset = -t * 0.6;
        ctx.beginPath(); ctx.arc(0, 0, SHROUD * 0.84, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = A.rgb('#8aa8ff', 0.16 * fade); ctx.lineWidth = 0.35;
        ctx.beginPath(); ctx.arc(0, 0, SHROUD * 0.86, 0, TAU); ctx.stroke();
        ctx.restore();
        for (const d0 of DOME) {
          const tw = 0.5 + 0.5 * Math.sin(t * (1.3 + d0.s) + d0.ph), x = h.x + d0.x, y = BY(h.y + d0.y, h.z + d0.z);
          K.glow(ctx, d0.gold ? '#ffd890' : '#b8c8ff', x, y, 0.35 * d0.s, 0.35 * tw * fade);
          ctx.fillStyle = A.rgb('#ffffff', (0.4 + 0.6 * tw) * fade); ctx.fillRect(x - 0.04 * d0.s, y - 0.04 * d0.s, 0.08 * d0.s, 0.08 * d0.s);
        }
        K.norm(ctx);
        // ---------- what light there is: lamplight, not daylight ----------
        const len = BEAM * st.bk;
        ctx.save(); K.ground(ctx, L.gx, L.gy, h.z);
        ctx.globalCompositeOperation = 'multiply';
        const wg = ctx.createRadialGradient(0, 0, 0, 0, 0, st.R * 1.15);
        wg.addColorStop(0, 'rgba(255,214,150,0.55)'); wg.addColorStop(1, 'rgba(255,214,150,0)');
        ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(0, 0, st.R * 1.15, 0, TAU); ctx.fill();
        const wb = ctx.createRadialGradient(0, 0, 0, 0, 0, len);
        wb.addColorStop(0, 'rgba(255,196,120,0.6)'); wb.addColorStop(1, 'rgba(255,196,120,0.15)');
        ctx.fillStyle = wb; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, len, st.ba - BW, st.ba + BW); ctx.closePath(); ctx.fill();
        ctx.restore();
        for (const [lt, lv] of st.lamps) {
          ctx.save(); K.ground(ctx, lt.x, lt.y, 0); ctx.globalCompositeOperation = 'multiply';
          const lg = ctx.createRadialGradient(0, 0, 0, 0, 0, 6.5 * lv);
          lg.addColorStop(0, 'rgba(255,200,130,' + 0.7 * lv + ')'); lg.addColorStop(1, 'rgba(255,200,130,0)');
          ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, 0, 6.5 * lv, 0, TAU); ctx.fill();
          ctx.restore();
        }
        const nd = A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0, nk = 1 - 0.45 * nd;
        K.add(ctx);
        ctx.save(); K.ground(ctx, L.gx, L.gy, h.z);
        K.glow(ctx, '#ffb850', 0, 0, st.R * 1.1, 0.2 * nk);
        K.glow(ctx, '#fff0c8', 0, 0, 1.8, 0.12);
        const bg = ctx.createRadialGradient(0, 0, 0, 0, 0, len);
        bg.addColorStop(0, 'rgba(255,200,110,0.22)'); bg.addColorStop(0.5, 'rgba(255,190,100,0.1)'); bg.addColorStop(1, 'rgba(255,190,100,0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, len, st.ba - BW, st.ba + BW); ctx.closePath(); ctx.fill();
        ctx.restore();
        // the beam in the air: from the lantern down to the ground ahead
        {
          const e0 = [L.gx + Math.cos(st.ba - BW) * len, BY(L.gy + Math.sin(st.ba - BW) * len, h.z)];
          const e1 = [L.gx + Math.cos(st.ba + BW) * len, BY(L.gy + Math.sin(st.ba + BW) * len, h.z)];
          const em = [(e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2];
          const ag = ctx.createLinearGradient(L.x, L.y, em[0], em[1]);
          ag.addColorStop(0, 'rgba(255,230,170,0.3)'); ag.addColorStop(1, 'rgba(255,230,170,0)');
          ctx.fillStyle = ag;
          ctx.beginPath(); ctx.moveTo(L.x - 0.15, L.y); ctx.lineTo(e0[0], e0[1]); ctx.lineTo(e1[0], e1[1]); ctx.lineTo(L.x + 0.15, L.y); ctx.closePath(); ctx.fill();
        }
        // light breaking out between the bars of the cage, out across the dark
        {
          const sa = (0.11 + 0.09 * st.calm) * nk, sl = 6.5 + 3 * st.calm;
          for (let i = 0; i < RIBS; i++) {
            const a = L.rot + ((i + 0.5) / RIBS) * TAU;
            const dx = Math.cos(a), dy = Math.sin(a) * S * 0.75 + 0.18;
            const n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
            const ex = L.x + ux * sl, ey = L.y + uy * sl, w = 0.08 + 0.5 * Math.abs(Math.sin(a));
            const g = ctx.createLinearGradient(L.x, L.y, ex, ey);
            g.addColorStop(0, 'rgba(255,224,160,0)'); g.addColorStop(0.18, A.rgb('#ffe0a0', sa * L.br)); g.addColorStop(1, 'rgba(255,200,110,0)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(L.x - uy * 0.05, L.y + ux * 0.05); ctx.lineTo(ex - uy * w * 1.6, ey + ux * w * 1.6); ctx.lineTo(ex + uy * w * 1.6, ey - ux * w * 1.6); ctx.lineTo(L.x + uy * 0.05, L.y - ux * 0.05); ctx.closePath(); ctx.fill();
          }
        }
        // footprints, still warm
        for (const f of st.trail) {
          const k = 1 - f.t / 8;
          ctx.save(); K.ground(ctx, f.x, f.y, h.z); ctx.rotate(f.a);
          ctx.fillStyle = A.rgb('#ffd890', 0.55 * k * k);
          ctx.beginPath(); ctx.ellipse(0.04, 0, 0.3, 0.15, 0, 0, TAU); ctx.fill();
          K.glow(ctx, '#ffb84a', 0, 0, 0.9, 0.35 * k);
          ctx.restore();
        }
        // lamps relit
        for (const [lt, lv] of st.lamps) {
          const y = BY(lt.y, lt.z);
          K.glow(ctx, '#ffcf7a', lt.x, y, 3 * lv, 0.6 * lv);
          ctx.save(); K.ground(ctx, lt.x, lt.y, 0); K.glow(ctx, '#ff9a40', 0, 0, 6.5 * lv, 0.2 * lv); ctx.restore();
          if (lv < 1) { ctx.fillStyle = A.rgb('#ffffff', (1 - lv) * lv * 3); K.flare(ctx, lt.x, y, 2.2 * lv, 0.08, 0); ctx.fill(); }
        }
        // the flame itself, brighter than anything left
        K.glow(ctx, '#ff9a30', L.x, L.y, 4.2, 0.12 * nk);
        K.glow(ctx, '#ffb850', L.x, L.y, 1.5, 0.32);
        K.glow(ctx, '#ffffff', L.x, L.y, 0.32, 0.55);
        {
          const sg = ctx.createLinearGradient(L.x - 5, 0, L.x + 5, 0);
          sg.addColorStop(0, 'rgba(255,190,90,0)'); sg.addColorStop(0.5, A.rgb('#fff0c8', 0.7 * L.br)); sg.addColorStop(1, 'rgba(255,190,90,0)');
          ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(L.x, L.y, 5, 0.06, 0, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        K.flare(ctx, L.x, L.y, 1.3 * L.br, 0.05, 0); ctx.fill();
        ctx.fillStyle = 'rgba(255,236,190,0.35)';
        K.flare(ctx, L.x, L.y, 0.8 * L.br, 0.07, Math.PI / 4); ctx.fill();
        K.norm(ctx);
        if (L.front) { ctx.save(); ctx.translate(L.x, L.y); ctx.rotate(L.sway); ctx.scale(LS, LS); ctx.globalAlpha = 0.92; lanternFront(ctx, L.rot); ctx.restore(); ctx.globalAlpha = 1; }
        K.add(ctx);
        // stars: grey and falling, or caught and burning again
        for (const p of st.stars) {
          const x = p.x, y = BY(p.y, p.z);
          if (p.lit) {
            const k = 1 - p.age / 3.4, burst = Math.max(0, 1 - p.age / 0.3);
            K.glow(ctx, '#ffcf6a', x, y, 0.8 + burst * 1.4, 0.75 * k + burst * 0.4);
            ctx.fillStyle = A.rgb('#ffffff', 0.9 * k);
            K.flare(ctx, x, y, 0.45 + burst * 0.8, 0.14, p.age * 2); ctx.fill();
          }
        }
        // the crown of stars you have relit, strung together like a constellation
        {
          const cs = st.crown.filter((c) => !c.leave);
          if (cs.length > 1) {
            ctx.strokeStyle = A.rgb('#ffd890', 0.28); ctx.lineWidth = 0.035;
            ctx.beginPath();
            cs.forEach((c, i) => { const y = BY(c.y, c.z); i ? ctx.lineTo(c.x, y) : ctx.moveTo(c.x, y); });
            if (cs.length > 2) ctx.closePath();
            ctx.stroke();
          }
          for (const c of st.crown) {
            const x = c.x, y = BY(c.y, c.z), tw = 0.75 + 0.25 * Math.sin(t * 3 + c.ph * 5), fresh = Math.max(0, 1 - (t - c.born) / 0.6);
            K.glow(ctx, '#ffc860', x, y, 1.1 + fresh, 0.5 * c.k * tw);
            ctx.fillStyle = A.rgb('#ffffff', 0.95 * c.k);
            K.flare(ctx, x, y, (0.55 + 0.15 * tw + fresh * 0.6) * c.k, 0.12, 0); ctx.fill();
            ctx.fillStyle = A.rgb('#ffe6a8', 0.5 * c.k);
            K.flare(ctx, x, y, 0.3 * c.k, 0.2, Math.PI / 4); ctx.fill();
            // and its light on the ground below
            ctx.save(); K.ground(ctx, x, c.y, h.z); K.glow(ctx, '#ffb850', 0, 0, 1.2, 0.12 * c.k); ctx.restore();
          }
        }
        K.norm(ctx);
        for (const p of st.stars) {
          if (p.lit) continue;
          const x = p.x, y = BY(p.y, p.z), y2 = BY(p.y, p.z + 1.6);
          const g = ctx.createLinearGradient(x, y, x, y2);
          g.addColorStop(0, 'rgba(170,180,210,0.7)'); g.addColorStop(1, 'rgba(170,180,210,0)');
          ctx.strokeStyle = g; ctx.lineWidth = 0.08;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y2); ctx.stroke();
          ctx.fillStyle = 'rgba(210,216,236,0.9)'; ctx.fillRect(x - 0.08, y - 0.08, 0.16, 0.16);
        }
        for (const p of st.puffs) {
          ctx.save(); K.ground(ctx, p.x, p.y, p.z);
          ctx.strokeStyle = A.rgb('#8a90a8', 0.5 * (1 - p.t / 0.7)); ctx.lineWidth = 0.05;
          ctx.beginPath(); ctx.arc(0, 0, 0.2 + p.t * 1.2, 0, TAU); ctx.stroke();
          ctx.restore();
        }
        // moths that will not leave it alone
        for (const mo of st.moths) {
          const a = t * mo.sp + mo.a;
          const x = L.x + Math.cos(a) * mo.r * 1.4 + Math.sin(t * 3.1 + mo.ph) * 0.12, y = L.y + Math.sin(a * 1.3) * mo.r + Math.cos(t * 2.3 + mo.ph) * 0.1;
          const f = Math.abs(Math.sin(t * 28 + mo.ph));
          ctx.save(); ctx.translate(x, y); ctx.rotate(Math.cos(a) * 0.4);
          ctx.fillStyle = 'rgba(250,240,220,0.95)';
          for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sd * 0.13 * f, -0.1, sd * 0.12 * f, 0.025); ctx.quadraticCurveTo(sd * 0.06 * f, 0.06, 0, 0.012); ctx.fill(); }
          ctx.restore();
        }
      },
    };
  }

  // =====================================================================
  // PARADOX — an impossible triangle, an inverted floor, a self upside down
  // =====================================================================
  {
    // Penrose triangle: three L-shaped faces, one colour each. Each L is one bar's outer face running round
    // a corner onto the next bar's inner face. Worked out from three real bars seen down the cube diagonal,
    // with the third bar's end passing in front of the first bar's start: every corner is a true corner,
    // and the impossibility lives only in the whole.
    const F = [
      { kind: 'x', bar: 1, pts: [[0, 6], [5.1961, 3], [5.1961, 1.75], [1.0825, 4.125], [1.0825, 1.875], [0, 1.25]] },
      { kind: 'y', bar: 2, pts: [[-1.0825, 5.375], [-0, 6], [0, 1.25], [1.9486, 2.375], [3.0311, 1.75], [-1.0825, -0.625]] },
      { kind: 'z', bar: 3, pts: [[-1.0825, -0.625], [3.0311, 1.75], [1.0825, 2.875], [1.0825, 4.125], [5.1961, 1.75], [0, -1.25]] },
    ];
    let cx = 0, cy = 0, n = 0;
    for (const f of F) for (const p of f.pts) { cx += p[0]; cy += p[1]; n++; }
    cx /= n; cy /= n;
    for (const f of F) for (const p of f.pts) { p[0] -= cx; p[1] -= cy; }
    const FC = { x: '#80808c', y: '#ffffff', z: '#101014' };
    K.TRIBAR = { F, FC };
    // ---- the floor: a giant impossible triangle lies on the ground, turning slowly, and you stand in
    // its hollow. The hollow is a field of cubes that can be read three ways: waves leave you and every
    // cube they pass turns to its next reading, so the ground keeps changing its mind about which way is up.
    const GF = { x: [[0, 6], [5.1961, 3], [5.1961, 2.2], [0.6928, 4.8], [0.6928, 1.2], [0, 0.8]], y: [[-0.6928, 5.6], [-0, 6], [0, 0.8], [3.1177, 2.6], [3.8105, 2.2], [-0.6928, -0.4]], z: [[-0.6928, -0.4], [3.8105, 2.2], [0.6928, 4], [0.6928, 4.8], [5.1961, 2.2], [-0, -0.8]] };
    const GH = [[0.6928, 4], [0.6928, 1.2], [3.1177, 2.6]], GC = [1.5071, 2.5896], GS = 3.4, GR = 5.8;
    // which way each floor piece flies when it breaks
    const GSPL = {};
    for (const k in GF) { let x = 0, y = 0; for (const p of GF[k]) { x += p[0] - GC[0]; y += p[1] - GC[1]; } const l = Math.hypot(x, y) || 1; GSPL[k] = [x / l, y / l]; }
    const CA = 0.7, WSP = 5, WBAND = 1.2, HX = CA * Math.sqrt(3), HY = CA * 1.5;
    const SH = ['#f4f4f8', '#8a8a96', '#121216'];
    const SHR = SH.map((c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
    const VX = [0, 0.866, 0.866, 0, -0.866, -0.866], VY = [-1, -0.5, 0.5, 1, 0.5, -0.5];
    const FACES = [[5, 0, 1], [1, 2, 3], [3, 4, 5]];
    const polyPath = (ctx, pts) => { ctx.beginPath(); pts.forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); };
    // the cubes, in ground space centred on you (world-anchored, so they stay put as you walk)
    function cubes(ctx, st, h) {
      const paths = new Map();
      const j0 = Math.floor((h.y - GR) / HY) - 1, j1 = Math.ceil((h.y + GR) / HY) + 1;
      for (let j = j0; j <= j1; j++) {
        const ox0 = (j & 1) * HX * 0.5;
        const i0 = Math.floor((h.x - GR - ox0) / HX) - 1, i1 = Math.ceil((h.x + GR - ox0) / HX) + 1;
        for (let i = i0; i <= i1; i++) {
          const wx = i * HX + ox0, wy = j * HY;
          if (Math.hypot(wx - h.x, wy - h.y) > GR + CA) continue;
          let ph = st.base;
          for (const w of st.waves) ph += K.ease(((st.wt - w.t) * WSP - Math.hypot(wx - w.x, wy - w.y)) / WBAND + 0.5);
          const pf = Math.floor(ph), fr = Math.round((ph - pf) * 4) / 4, lx = wx - h.x, ly = wy - h.y;
          for (let k = 0; k < 3; k++) {
            const c0 = SHR[(k + pf) % 3], c1 = SHR[(k + pf + 1) % 3];
            const key = 'rgb(' + Math.round(c0[0] + (c1[0] - c0[0]) * fr) + ',' + Math.round(c0[1] + (c1[1] - c0[1]) * fr) + ',' + Math.round(c0[2] + (c1[2] - c0[2]) * fr) + ')';
            let pa = paths.get(key);
            if (!pa) paths.set(key, (pa = new Path2D()));
            pa.moveTo(lx, ly);
            for (const v of FACES[k]) pa.lineTo(lx + VX[v] * CA, ly + VY[v] * CA);
            pa.closePath();
          }
        }
      }
      for (const [col, pa] of paths) { ctx.fillStyle = col; ctx.fill(pa); }
      K.add(ctx);
      for (const w of st.waves) {
        const r = (st.wt - w.t) * WSP, fa = Math.max(0, 1 - r / (GR * 2.4));
        if (fa <= 0 || r < 0.1) continue;
        ctx.strokeStyle = 'rgba(255,58,106,' + 0.55 * fa + ')'; ctx.lineWidth = 0.14;
        ctx.beginPath(); ctx.arc(w.x - h.x, w.y - h.y, r, 0, TAU); ctx.stroke();
      }
      K.norm(ctx);
    }
    // shards of the world, broken off and turned negative, orbiting you; they run backwards with time
    function shards(ctx, I, h, front) {
      const st = I.st;
      for (const s of st.shards) {
        const a = s.a0 + st.tt * s.sp, sa = Math.sin(a);
        if ((sa >= 0) !== front) continue;
        const x = h.x + Math.cos(a) * s.r, y = BY(h.y + sa * s.r * 0.8, h.z + s.z + 0.3 * Math.sin(st.tt * 1.3 + s.a0));
        const ro = s.r0 + st.tt * s.spin, c = Math.cos(ro), n = Math.sin(ro);
        const pts = s.pts.map(([px, py]) => [x + px * c - py * n, y + px * n + py * c]);
        ctx.save();
        polyPath(ctx, pts);
        ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        ctx.lineJoin = 'round'; ctx.strokeStyle = s.red ? '#ff3a6a' : '#ffffff'; ctx.lineWidth = 0.06; ctx.stroke();
        ctx.restore();
        K.add(ctx); K.glow(ctx, s.red ? '#ff3a6a' : '#ffffff', x, y, s.sz * 2.2, 0.22); K.norm(ctx);
      }
    }
    function cubeDraw(ctx, p, bx, by, a) {
      const s = p.sz;
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = A.rgb(SH[(k + p.k) % 3], a);
        ctx.beginPath(); ctx.moveTo(bx, by);
        for (const v of FACES[k]) ctx.lineTo(bx + VX[v] * s, by + VY[v] * s);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = A.rgb('#ff3a6a', a * 0.8); ctx.lineWidth = 0.025;
      ctx.beginPath(); for (let v = 0; v < 6; v++) v ? ctx.lineTo(bx + VX[v] * s, by + VY[v] * s) : ctx.moveTo(bx + VX[v] * s, by + VY[v] * s); ctx.closePath(); ctx.stroke();
    }

    // Necker cubes: line drawings that can be either of two cubes; they keep changing their minds
    function necker(ctx, I, h, front) {
      const st = I.st;
      for (const n of st.nk) {
        const a = n.a0 + st.tt * 0.11, sa = Math.sin(a);
        if ((sa >= 0) !== front) continue;
        const x = h.x + Math.cos(a) * 8, y = BY(h.y + sa * 6.2, h.z + n.z + 0.4 * Math.sin(st.tt * 0.8 + n.a0)), q = n.s, o = q * 0.55;
        // the two squares, and which corner is hidden in each reading
        const S0 = [[x - q, y - q + o], [x + q - o, y - q + o], [x + q - o, y + q], [x - q, y + q]];
        const S1 = S0.map(([px, py]) => [px + o, py - o]);
        const E = [[S0, 0, 1], [S0, 1, 2], [S0, 2, 3], [S0, 3, 0], [S1, 0, 1], [S1, 1, 2], [S1, 2, 3], [S1, 3, 0]];
        const flip = K.ease((Math.sin(st.tt * 1.3 + n.a0 * 3) + 1) / 2 * 1.6 - 0.3);
        const hidA = (sq, i, j) => sq === S1 && (i === 3 || j === 3), hidB = (sq, i, j) => sq === S0 && (i === 1 || j === 1);
        const seg = (p0, p1, hidden) => {
          if (hidden > 0.5) { ctx.strokeStyle = 'rgba(255,58,106,' + (0.55 + 0.4 * (1 - hidden)) + ')'; ctx.lineWidth = 0.08; ctx.setLineDash([0.2, 0.14]); }
          else { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.11; ctx.setLineDash([]); }
          ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
        };
        K.add(ctx); K.glow(ctx, '#ff3a6a', x + o / 2, y - o / 2, q * 2.6, 0.3); K.norm(ctx);
        // a smoked-glass body and a black outline, so it reads on bright ground as well as dark
        const hull = [S0[3], S0[0], S1[0], S1[1], S1[2], S0[2]];
        ctx.fillStyle = 'rgba(8,8,12,0.62)'; polyPath(ctx, hull); ctx.fill();
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(6,6,10,0.85)'; ctx.lineWidth = 0.3;
        ctx.beginPath();
        for (const [sq, i, j] of E) if (!(hidA(sq, i, j) * (1 - flip) + hidB(sq, i, j) * flip > 0.5)) { ctx.moveTo(sq[i][0], sq[i][1]); ctx.lineTo(sq[j][0], sq[j][1]); }
        for (let k = 0; k < 4; k++) if (!((k === 3 ? 1 - flip : 0) + (k === 1 ? flip : 0) > 0.5)) { ctx.moveTo(S0[k][0], S0[k][1]); ctx.lineTo(S1[k][0], S1[k][1]); }
        ctx.stroke();
        for (const [sq, i, j] of E) seg(sq[i], sq[j], hidA(sq, i, j) * (1 - flip) + hidB(sq, i, j) * flip);
        for (let k = 0; k < 4; k++) seg(S0[k], S1[k], (k === 3 ? 1 - flip : 0) + (k === 1 ? flip : 0));
        ctx.setLineDash([]);
      }
    }
    SIG.paradox = {
      plateZ: 14,
      view: { k: 0.5, y: -5.4 },
      init(I, st) {
        st.tt = 0; st.rew = 0; st.next = 5; st.rain = 0; st.cub = 0; st.rot = 0; st.grot = 0;
        st.wt = 0; st.waves = []; st.base = 0; st.wnext = 0.6;
        st.sp = 0; st.spT = 6; st.spPh = 'idle'; st.flash = 0;
        st.shards = []; st.rip = []; st.ripT = 0;
        st.nk = [0, 1, 2].map((i) => ({ a0: (i / 3) * TAU + 0.4, z: 3.6 + i * 0.9, s: 1.6 }));
        for (let i = 0; i < 10; i++) {
          const n = 3 + (Math.random() < 0.5 ? 1 : 0), sz = A.rnd(0.55, 1.15), pts = [];
          for (let k = 0; k < n; k++) { const a = (k / n) * TAU + A.rnd(-0.4, 0.4), r = sz * A.rnd(0.55, 1); pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
          st.shards.push({ a0: (i / 10) * TAU + A.rnd(-0.2, 0.2), r: A.rnd(3.6, 7.2), z: A.rnd(1.2, 7.5), sp: (i % 2 ? 1 : -1) * A.rnd(0.16, 0.34), spin: A.rnd(-0.9, 0.9), r0: Math.random() * TAU, pts, sz, red: i % 3 === 0 });
        }
      },
      tint() { return { c: [18, 18, 22], k: 0.92, e: 0 }; },
      light() { return { r: 12, c: '#ffffff', f: 0.8 }; },
      update(I, dt, h) {
        const st = I.st;
        // time runs, then stutters backwards (the shards and the floor triangle run back with it)
        st.next -= dt;
        if (st.next <= 0 && st.rew <= 0) { st.rew = 0.7; st.next = 5 + Math.random() * 3; I.glitchAmt = 0.6; }
        if (st.rew > 0) { st.rew -= dt; st.tt -= dt * 2.2; I.glitchAmt = Math.max(I.glitchAmt, 0.25); }
        else st.tt += dt;
        st.rot = st.tt * 0.16; st.grot = -st.tt * 0.06;
        // waves through the hollow, left where you stood
        st.wt += dt; st.wnext -= dt;
        if (st.wnext <= 0) { st.waves.push({ x: h.x, y: h.y, t: st.wt }); st.wnext = 2.6; }
        while (st.waves.length && (st.wt - st.waves[0].t) * WSP > GR * 2.6) { st.waves.shift(); st.base++; }
        // the triangle overhead comes apart, hangs there, impossible, then snaps back together
        st.spT -= dt;
        if (st.spPh === 'idle' && st.spT <= 0) { st.spPh = 'open'; st.spT = 0.9; }
        else if (st.spPh === 'open') { st.sp = K.ease(1 - st.spT / 0.9); if (st.spT <= 0) { st.spPh = 'hold'; st.spT = 1.3; } }
        else if (st.spPh === 'hold') { st.sp = 1; if (st.spT <= 0) { st.spPh = 'snap'; st.spT = 0.18; } }
        else if (st.spPh === 'snap') { st.sp = Math.max(0, st.spT / 0.18); if (st.spT <= 0) { st.sp = 0; st.spPh = 'idle'; st.spT = 8 + Math.random() * 3; st.flash = 1; I.glitchAmt = Math.max(I.glitchAmt, 0.8); } }
        st.flash = Math.max(0, st.flash - dt * 2.2);
        // rain that falls up, and impossible cubes rising, all across the triangle
        st.rain += dt * 40 * I.q;
        while (st.rain > 1) {
          st.rain -= 1;
          const a = Math.random() * TAU, r = 0.8 + Math.sqrt(Math.random()) * 10;
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, z: h.z + 0.05, vz: A.rnd(5, 9), life: 1.4, sz: 0.05, draw: upRainDraw, col: (() => { const r = Math.random(); return r < 0.2 ? '#ff3a6a' : r < 0.6 ? '#0a0a0e' : '#ffffff'; })() });
        }
        // the rain splashes on the sky
        st.ripT += dt * 9 * I.q;
        while (st.ripT > 1) { st.ripT -= 1; const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 10.5; st.rip.push({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, age: 0, red: Math.random() < 0.2 }); }
        for (const r of st.rip) r.age += dt;
        st.rip = st.rip.filter((r) => r.age < 1.1);
        st.cub += dt * 6 * I.q;
        while (st.cub > 1) {
          st.cub -= 1;
          const a = Math.random() * TAU, r = 1.5 + Math.random() * 8.5;
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, z: h.z + 0.3, vz: A.rnd(1.2, 2.4), life: A.rnd(2.4, 3.6), sz: A.rnd(0.16, 0.3), k: (Math.random() * 3) | 0, draw: cubeDraw });
        }
      },
      ground(ctx, I, h) {
        const st = I.st;
        // when it breaks, each piece lifts off the floor and drifts out along its own line
        const sp = st.sp, piece = (k, f) => {
          ctx.save(); K.ground(ctx, h.x, h.y, h.z);
          if (sp > 0) ctx.translate(0, (-sp * 2.2) / S);
          ctx.rotate(st.grot); ctx.scale(GS, GS); ctx.translate(-GC[0], -GC[1]);
          if (sp > 0) { ctx.translate(GSPL[k][0] * sp * 0.9, GSPL[k][1] * sp * 0.9); }
          ctx.lineJoin = 'round'; polyPath(ctx, GF[k]); f(); ctx.restore();
        };
        if (sp > 0) {
          K.add(ctx);
          for (const k of ['x', 'y', 'z']) { const c = GSPL[k]; K.glow(ctx, '#ff3a6a', h.x + c[0] * sp * 3, BY(h.y + c[1] * sp * 3, h.z), 5, 0.35 * sp); }
          K.norm(ctx);
        }
        for (const k of ['x', 'y', 'z']) piece(k, () => {
          ctx.fillStyle = FC[k]; ctx.fill();
          K.add(ctx); ctx.strokeStyle = 'rgba(255,58,106,' + (0.32 + 0.4 * sp) + ')'; ctx.lineWidth = 0.16; ctx.stroke(); K.norm(ctx);
          ctx.strokeStyle = '#ff3a6a'; ctx.lineWidth = 0.035; ctx.stroke();
        });
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.save();
        ctx.rotate(st.grot); ctx.scale(GS, GS); ctx.translate(-GC[0], -GC[1]);
        // the hollow you stand in
        polyPath(ctx, GH); ctx.clip();
        ctx.translate(GC[0], GC[1]); ctx.scale(1 / GS, 1 / GS); ctx.rotate(-st.grot);
        cubes(ctx, st, h);
        ctx.restore();
        if (st.flash > 0) {
          K.add(ctx); ctx.strokeStyle = 'rgba(255,255,255,' + st.flash + ')'; ctx.lineWidth = 0.3;
          ctx.beginPath(); ctx.arc(0, 0, 4 + (1 - st.flash) * 14, 0, TAU); ctx.stroke(); K.norm(ctx);
        }
        ctx.restore();
      },
      back(ctx, I, h) {
        const st = I.st;
        // a column of the world turned negative, rising from where you stand into the sky
        const fy = BY(h.y, h.z), top = BY(h.y, h.z + 34), cw = 1.25 * (1 + 0.6 * st.sp) + 0.08 * Math.sin(st.tt * 3);
        const g = ctx.createLinearGradient(0, fy, 0, top);
        g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.55, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.save();
        ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(h.x, fy, cw, cw * S, 0, 0, Math.PI); ctx.lineTo(h.x - cw, top); ctx.lineTo(h.x + cw, top); ctx.closePath(); ctx.fill();
        ctx.restore();
        const eg = ctx.createLinearGradient(0, fy, 0, top);
        eg.addColorStop(0, 'rgba(255,58,106,0.9)'); eg.addColorStop(0.6, 'rgba(255,58,106,0.5)'); eg.addColorStop(1, 'rgba(255,58,106,0)');
        K.add(ctx);
        ctx.strokeStyle = eg; ctx.lineWidth = 0.09;
        ctx.beginPath(); ctx.moveTo(h.x - cw, fy); ctx.lineTo(h.x - cw, top); ctx.moveTo(h.x + cw, fy); ctx.lineTo(h.x + cw, top); ctx.stroke();
        ctx.lineWidth = 0.45; ctx.globalAlpha = 0.35; ctx.stroke(); ctx.globalAlpha = 1;
        K.norm(ctx);
        necker(ctx, I, h, false);
        shards(ctx, I, h, false);
      },
      front(ctx, I, h) {
        necker(ctx, I, h, true);
        shards(ctx, I, h, true);
        // ripples where the rain hits the sky
        for (const r of I.st.rip) {
          const f = r.age / 1.1;
          ctx.save(); K.ground(ctx, r.x, r.y, h.z + 13);
          ctx.beginPath(); ctx.arc(0, 0, 0.2 + f * 2.2, 0, TAU);
          if (f > 0.25) { ctx.moveTo((f - 0.25) * 1.6, 0); ctx.arc(0, 0, (f - 0.25) * 1.6, 0, TAU); }
          ctx.strokeStyle = 'rgba(6,6,10,' + 0.55 * (1 - f) + ')'; ctx.lineWidth = 0.28; ctx.stroke();
          ctx.strokeStyle = r.red ? 'rgba(255,58,106,' + (1 - f) + ')' : 'rgba(255,255,255,' + (1 - f) + ')'; ctx.lineWidth = 0.12; ctx.stroke();
          ctx.restore();
        }
        // a clock for a halo, running backwards; when time stutters its hands whip round the wrong way
        const st = I.st, hz = h.z + 6.1;
        ctx.save(); K.ground(ctx, h.x, h.y, hz);
        K.add(ctx);
        ctx.strokeStyle = 'rgba(255,58,106,' + (0.3 + 0.4 * st.flash) + ')'; ctx.lineWidth = 0.4;
        ctx.beginPath(); ctx.arc(0, 0, 1.75, 0, TAU); ctx.stroke();
        K.norm(ctx);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.07;
        ctx.beginPath(); ctx.arc(0, 0, 1.75, 0, TAU); ctx.stroke();
        ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(0, 0, 1.45, 0, TAU); ctx.stroke();
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * TAU, r0 = k % 3 ? 1.5 : 1.35;
          ctx.strokeStyle = k % 3 ? '#ffffff' : '#ff3a6a'; ctx.lineWidth = k % 3 ? 0.05 : 0.09;
          ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * 1.7, Math.sin(a) * 1.7); ctx.stroke();
        }
        const am = -st.tt * 1.1, ah = -st.tt * 0.09;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.09;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ah) * 0.85, Math.sin(ah) * 0.85); ctx.stroke();
        ctx.strokeStyle = '#ff3a6a'; ctx.lineWidth = 0.06;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(am) * 1.3, Math.sin(am) * 1.3); ctx.stroke();
        ctx.lineCap = 'butt';
        ctx.restore();
        K.add(ctx); K.glow(ctx, '#ffffff', h.x, BY(h.y, hz), 2.4, 0.25 + 0.5 * st.flash); K.norm(ctx);
      },
    };
    function upRainDraw(ctx, p, bx, by, a) {
      const dark = p.col === '#0a0a0e';
      ctx.strokeStyle = dark ? 'rgba(255,255,255,' + a * 0.35 + ')' : 'rgba(6,6,10,' + a * 0.45 + ')'; ctx.lineWidth = 0.17;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + 1); ctx.stroke();
      ctx.strokeStyle = A.rgb(p.col, a); ctx.lineWidth = 0.085;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + 1); ctx.stroke();
    }
  }

  // =====================================================================
  // ETERNITY — you stand inside an hourglass of light. When its sand runs out, time
  // stops: the world goes grey and every grain hangs where it was. Then the glass turns
  // over and colour comes back across the world in a wave. Walk, and the sand runs faster.
  // =====================================================================
  {
    const NV = 5.2, HV = 5.2, CAP = 2.9; // neck height and half height in screen units (unsquashed, like a portrait)
    const rho = (s) => 0.24 + 2.35 * (1 - Math.pow(1 - Math.min(1, s), 2.3)) * (1 - 0.16 * Math.pow(Math.min(1, s), 6));
    const RUN = 14, FREEZE = 1.6, FLIP = 1.4, WAVE = 30, GREY_R = 17;
    const IRI = ['#d8fcff', '#3ae8ff', '#ff7ae0', '#9a7aff'];
    const iri = (u) => { const k = (((u % 1) + 1) % 1) * 4, i = Math.floor(k); return A.mix(IRI[i], IRI[(i + 1) % 4], k - i); };
    const iriN = (u) => IRI[Math.floor((((u % 1) + 1) % 1) * 4)];
    const feet = (h) => BY(h.y, h.z);
    SIG.eternity = {
      plateZ: 21.6,
      view: { k: 0.52, y: -4.6 },
      init(I, st) {
        st.ph = 'run'; st.pt = 0; st.sand = 0.85; st.gray = 0; st.wave = -1; st.flip = 0; st.flips = 0; st.lt = 0;
        st.heads = [0, 1, 2].map((i) => ({ u: (i / 3) * TAU, sp: 0.9 + i * 0.12 }));
        st.gr = []; st.mo = []; st.sp = 0; st.ms = 0; st.ticks = []; st.tk = 0;
      },
      tint() { return { c: [230, 250, 255], k: 0.25, e: 0.22 }; },
      light(I) { return { r: 11, c: I.st.gray > 0.5 ? '#ffffff' : '#9af8ff', f: 0.9 }; },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12;
        st.pt += dt;
        const frozen = st.ph === 'freeze';
        const tdt = frozen ? 0 : dt * (mv ? 1.6 : 1); // the hourglass's own time
        st.lt += tdt;
        if (st.ph === 'run') {
          st.sand -= tdt / RUN;
          st.gray = Math.max(0, st.gray - dt * 2);
          if (st.sand <= 0) { st.sand = 0; st.ph = 'freeze'; st.pt = 0; }
        } else if (st.ph === 'freeze') {
          st.gray = Math.min(1, st.gray + dt * 2.4);
          if (st.pt > FREEZE) { st.ph = 'flip'; st.pt = 0; st.wave = 0; st.flips++; }
        } else if (st.ph === 'flip') {
          st.flip = K.ease(st.pt / FLIP);
          if (st.pt > FLIP) { st.ph = 'run'; st.pt = 0; st.flip = 0; st.sand = 1; }
        }
        if (st.wave >= 0) { st.wave += dt; if (st.wave * WAVE > 60) { st.wave = -1; st.gray = 0; } }
        st.top = st.ph === 'flip' ? st.flip : st.sand;
        st.pile = st.ph === 'flip' ? 1 - st.flip : 1 - st.sand;
        st.flowing = st.ph === 'run' && st.sand > 0.005;
        // the figure-eight of sand around the neck
        for (const hd of st.heads) hd.u += tdt * 0.55 * hd.sp;
        // every second that runs out ripples away across the ground
        if (st.ph === 'run') { st.tk += tdt; if (st.tk >= 1) { st.tk -= 1; st.ticks.push({ t: 0, u: st.lt * 0.1 }); } }
        for (const k of st.ticks) k.t += tdt;
        st.ticks = st.ticks.filter((k) => k.t < 2.2);
        // grains bouncing off the wearer's shoulders while the sand runs
        st.sp += tdt * (st.flowing ? (mv ? 26 : 16) : 0) * I.q;
        while (st.sp > 1) {
          st.sp -= 1;
          const s = Math.random() < 0.5 ? -1 : 1;
          st.gr.push({ x: h.x + s * A.rnd(0.15, 0.7), y: h.y + A.rnd(-0.3, 0.3), z: h.z + A.rnd(3.2, 4.3), vx: s * A.rnd(0.4, 1.4), vy: A.rnd(-0.5, 0.7), vz: A.rnd(-0.2, 1.1), age: 0, life: A.rnd(0.9, 1.5), u: Math.random() });
        }
        // and the light dust of it, always rising around you
        st.ms += dt * (h.preview ? 10 : 14) * I.q * (frozen ? 0 : 1);
        while (st.ms > 1) {
          st.ms -= 1;
          const a = Math.random() * TAU, r = 1.2 + Math.random() * 4.6;
          st.mo.push({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.8, z: h.z + Math.random() * 1.5, vz: A.rnd(0.5, 1.4), age: 0, life: A.rnd(2.5, 4), u: Math.random(), w: Math.random() * TAU });
        }
        for (const g of st.gr) {
          if (!tdt) continue;
          g.age += tdt; g.vz -= 9 * tdt; g.x += g.vx * tdt; g.y += g.vy * tdt; g.z += g.vz * tdt;
          if (g.z < h.z + 0.1) { g.z = h.z + 0.1; g.vz *= -0.25; g.vx *= 0.5; g.vy *= 0.5; }
        }
        for (const m of st.mo) { if (!tdt) continue; m.age += dt; m.z += m.vz * dt; m.x += Math.sin(m.age * 1.7 + m.w) * dt * 0.3; }
        st.gr = st.gr.filter((g) => g.age < g.life); st.mo = st.mo.filter((m) => m.age < m.life);
        if (st.gr.length > 220) st.gr.splice(0, st.gr.length - 220);
      },
      ground(ctx, I, h) {
        const st = I.st, t = st.lt;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        K.add(ctx);
        K.glow(ctx, '#7af8ff', 0, 0, 6.5, 0.26);
        for (const k of st.ticks) {
          const f = k.t / 2.2;
          ctx.strokeStyle = A.rgb(iri(k.u), 0.5 * (1 - f) * (1 - f)); ctx.lineWidth = 0.14 * (1 - f) + 0.03;
          ctx.beginPath(); ctx.arc(0, 0, 3 + f * 6.5, 0, TAU); ctx.stroke();
        }
        // the sand of every hour that has run, rippled across the ground
        for (let i = 0; i < 6; i++) {
          const r0 = 3.2 + i * 0.72, a = 0.34 * (1 - i / 7) * (0.6 + 0.4 * st.pile);
          ctx.strokeStyle = A.rgb(iri(i * 0.17 + t * 0.05), a); ctx.lineWidth = 0.09 - i * 0.008;
          ctx.beginPath();
          for (let k = 0; k <= 96; k++) { const th = (k / 96) * TAU, r = r0 + 0.14 * Math.sin(th * 7 + i * 1.3 + t * 0.4) + 0.08 * Math.sin(th * 13 - t * 0.3); k ? ctx.lineTo(Math.cos(th) * r, Math.sin(th) * r) : ctx.moveTo(Math.cos(th) * r, Math.sin(th) * r); }
          ctx.closePath(); ctx.stroke();
        }
        K.norm(ctx);
        ctx.restore();
      },
      back(ctx, I, h) {
        const ny = feet(h) - NV, t = I.st.lt;
        K.add(ctx);
        K.glow(ctx, '#3ae8ff', h.x, ny, 6.2, 0.2);
        K.glow(ctx, '#ff7ae0', h.x + Math.sin(t * 0.7) * 0.8, ny - 2.2, 4, 0.12);
        K.glow(ctx, '#9a7aff', h.x - Math.sin(t * 0.7) * 0.8, ny + 2.2, 4, 0.12);
        K.norm(ctx);
        drawFrame(ctx, I, h, 'back'); drawLem(ctx, I, h, false);
      },
      front(ctx, I, h) { drawFrame(ctx, I, h, 'front'); drawLem(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st, t = st.lt, ny = feet(h) - NV;
        // ---------- time stops: the world goes grey, except where colour has come back ----------
        if (st.gray > 0.01) {
          const m = ctx.getTransform(), k = m.a, cv = ctx.canvas;
          const cx = m.a * h.x + m.c * feet(h) + m.e, cy = m.b * h.x + m.d * feet(h) + m.f;
          // stopped time is a field round you (soft-edged), not a filter over the screen
          const rG = GREY_R * k, soft = (c) => { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rG); g.addColorStop(0, A.rgb(c, 1)); g.addColorStop(0.68, A.rgb(c, 1)); g.addColorStop(1, A.rgb(c, 0)); return g; };
          ctx.save(); ctx.setTransform(1, 0, 0, 1, cx, cy); ctx.scale(1, S);
          ctx.beginPath(); ctx.arc(0, 0, rG, 0, TAU);
          if (st.wave >= 0) ctx.arc(0, 0, Math.min(rG, st.wave * WAVE * k), 0, TAU);
          ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = st.gray; ctx.fillStyle = soft('#808080');
          ctx.fill('evenodd');
          ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = st.gray * 0.35; ctx.fillStyle = soft('#c8d8e8');
          ctx.fill('evenodd');
          ctx.restore();
          // the edge of stopped time, on the ground
          ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx);
          for (let i = 0; i < 3; i++) { ctx.strokeStyle = A.rgb(IRI[i + 1], 0.3 * st.gray); ctx.lineWidth = 0.22 - i * 0.05; ctx.beginPath(); ctx.arc(0, 0, GREY_R * 0.78 + i * 0.35, 0, TAU); ctx.stroke(); }
          K.norm(ctx); ctx.restore();
        }
        K.add(ctx);
        // the wave of colour coming back
        if (st.wave >= 0) {
          const rw = st.wave * WAVE, fa = Math.max(0, 1 - st.wave * WAVE / 60);
          ctx.save(); K.ground(ctx, h.x, h.y, h.z);
          for (let i = 0; i < 4; i++) {
            ctx.strokeStyle = A.rgb(IRI[i], 0.55 * fa); ctx.lineWidth = 0.5 - i * 0.08;
            ctx.beginPath(); ctx.arc(0, 0, Math.max(0.1, rw - i * 0.45), 0, TAU); ctx.stroke();
          }
          ctx.restore();
          if (st.wave < 0.5) K.glow(ctx, '#ffffff', h.x, ny, 6 * (1 - st.wave * 2), 0.8 * (1 - st.wave * 2));
        }
        // light at the neck, and the thread of sand falling onto the wearer's head
        K.glow(ctx, '#cafcff', h.x, ny, 1.6, 0.5 + 0.2 * Math.sin(I.t * 3));
        const hy = BY(h.y, h.z + 4.35);
        if (st.flowing || st.ph === 'freeze') {
          const fz = st.ph === 'freeze';
          if (!fz) {
            const g = ctx.createLinearGradient(0, ny, 0, hy);
            g.addColorStop(0, 'rgba(240,255,255,0.95)'); g.addColorStop(1, 'rgba(255,208,248,0.85)');
            ctx.strokeStyle = g; ctx.lineWidth = 0.1;
            ctx.beginPath(); ctx.moveTo(h.x, ny); ctx.lineTo(h.x, hy); ctx.stroke();
            ctx.strokeStyle = 'rgba(154,248,255,0.25)'; ctx.lineWidth = 0.35;
            ctx.beginPath(); ctx.moveTo(h.x, ny); ctx.lineTo(h.x, hy); ctx.stroke();
            K.glow(ctx, '#9af8ff', h.x, hy, 0.6, 0.8);
          }
          // grains along the thread: moving, or held still in the air
          for (let i = 0; i < 16; i++) {
            const f = ((i / 16 + (fz ? 0 : t * 1.4)) % 1), y = A.lerp(ny, hy, f);
            ctx.fillStyle = A.rgb(iri(i * 0.13), fz ? 1 : 0.8);
            ctx.fillRect(h.x - 0.05 + Math.sin(i * 7.1) * 0.04, y - 0.05, 0.1, 0.1);
            if (fz) K.glow(ctx, iriN(i * 0.13), h.x, y, 0.3, 0.6);
          }
        }
        // grains spilled off the shoulders, and the dust rising
        for (const g of st.gr) {
          const a = Math.min(1, (g.life - g.age) * 3), x = g.x, y = BY(g.y, g.z);
          ctx.fillStyle = A.rgb(iri(g.u), a);
          ctx.fillRect(x - 0.045, y - 0.045, 0.09, 0.09);
          if (st.ph === 'freeze') K.glow(ctx, iriN(g.u), x, y, 0.28, 0.5 * a);
        }
        for (const mo of st.mo) {
          const k = mo.age / mo.life, a = Math.sin(k * Math.PI) * (0.6 + 0.4 * Math.sin(I.t * 4 + mo.w * 5));
          const x = mo.x, y = BY(mo.y, mo.z);
          K.glow(ctx, iriN(mo.u), x, y, 0.3, 0.55 * a);
          ctx.fillStyle = A.rgb('#ffffff', 0.9 * a); ctx.fillRect(x - 0.035, y - 0.035, 0.07, 0.07);
        }
        // while time is stopped, the figure-eight hangs in colour over the grey world
        if (st.gray > 0.05) { drawLem(ctx, I, h, false, st.gray); drawLem(ctx, I, h, true, st.gray); }
        K.norm(ctx);
      },
    };
    function drawCap(ctx, x, y, top, front, t) {
      // a round turned plinth: thickness 0.36, seen from above
      const ry = CAP * 0.3, th = 0.36;
      const y0 = top ? y - th : y; // upper face
      ctx.strokeStyle = '#6a5636'; ctx.lineWidth = 0.05;
      if (front) {
        const g = ctx.createLinearGradient(x - CAP, 0, x + CAP, 0);
        g.addColorStop(0, '#8a7656'); g.addColorStop(0.4, '#f4ead4'); g.addColorStop(1, '#8a7656');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(x, y0 + th, CAP, ry, 0, 0, Math.PI); ctx.lineTo(x - CAP, y0); ctx.ellipse(x, y0, CAP, ry, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill(); ctx.stroke();
        // a band of light running round the rim
        K.add(ctx);
        ctx.lineWidth = 0.09;
        for (let i = 0; i < 24; i++) {
          const a0 = (i / 24) * Math.PI, a1 = ((i + 1) / 24) * Math.PI;
          ctx.strokeStyle = A.rgb(iri(i / 24 + t * 0.12), 0.85);
          ctx.beginPath(); ctx.ellipse(x, y0 + th * 0.5, CAP, ry, 0, a0, a1 + 0.01); ctx.stroke();
        }
        K.norm(ctx);
      } else {
        ctx.fillStyle = '#f0e6d0';
        ctx.beginPath(); ctx.ellipse(x, y0, CAP, ry, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 0.06;
        ctx.beginPath(); ctx.ellipse(x, y0, CAP * 0.78, ry * 0.78, 0, 0, TAU); ctx.stroke();
        // an infinity sign inlaid in the top, lit from inside
        K.add(ctx);
        for (const [w, a] of [[0.22, 0.25], [0.06, 0.95]]) {
          ctx.strokeStyle = A.rgb(iri(t * 0.1), a); ctx.lineWidth = w;
          ctx.beginPath();
          for (let k = 0; k <= 40; k++) { const u = (k / 40) * TAU, d = 1 + Math.sin(u) ** 2; const lx = (1.1 * Math.cos(u)) / d, ly = (1.1 * Math.sin(u) * Math.cos(u)) / d; k ? ctx.lineTo(x + lx, y0 + ly * 0.6) : ctx.moveTo(x + lx, y0 + ly * 0.6); }
          ctx.stroke();
        }
        K.norm(ctx);
      }
    }
    function drawFrame(ctx, I, h, pass) {
      const st = I.st, t = st.lt, phi = st.flip;
      const cp = Math.cos(phi * Math.PI);
      const fy = feet(h), ny = fy - NV;
      const Y = (v) => ny - v * cp; // v up from the neck
      const yTop = Y(HV), yBot = Y(-HV);
      const upperY = Math.min(yTop, yBot), lowerY = Math.max(yTop, yBot);
      if (pass === 'back') {
        drawCap(ctx, h.x, lowerY, false, false, t);
        drawCap(ctx, h.x, lowerY, false, true, t);
      }
      const rot = t * 0.12;
      for (let i = 0; i < 3; i++) {
        const a = rot + (i / 3) * TAU, px = Math.cos(a) * CAP * 0.84, front = Math.sin(a) > 0;
        if ((pass === 'front') !== front) continue;
        const x = h.x + px, dz = Math.sin(a) * CAP * 0.3 * 0.84;
        const top = upperY + dz - 0.36, bot = lowerY + dz;
        const g = ctx.createLinearGradient(x - 0.2, 0, x + 0.2, 0);
        g.addColorStop(0, '#7a6440'); g.addColorStop(0.45, '#f4e6c4'); g.addColorStop(1, '#7a6440');
        ctx.fillStyle = g;
        ctx.fillRect(x - 0.1, top, 0.2, bot - top);
        for (let k = 1; k < 5; k++) { const yy = top + (bot - top) * k / 5; ctx.beginPath(); ctx.ellipse(x, yy, 0.19, 0.08, 0, 0, TAU); ctx.fill(); }
        // a seam of light up the inside of each pillar
        K.add(ctx);
        const sg = ctx.createLinearGradient(0, top, 0, bot);
        sg.addColorStop(0, A.rgb(iri(t * 0.1 + i * 0.3), 0.9)); sg.addColorStop(0.5, A.rgb(iri(t * 0.1 + i * 0.3 + 0.35), 0.5)); sg.addColorStop(1, A.rgb(iri(t * 0.1 + i * 0.3 + 0.7), 0.9));
        ctx.fillStyle = sg; ctx.fillRect(x - 0.025, top, 0.05, bot - top);
        K.norm(ctx);
      }
      if (pass === 'back') {
        // sand left in the upper bulb, resting on the neck
        if (st.top > 0.01) {
          const lvl = st.top * 0.72, sgn = cp >= 0 ? 1 : -1, ac = Math.abs(cp);
          const yAt = (s) => ny - sgn * s * HV * ac;
          ctx.beginPath();
          ctx.moveTo(h.x, ny);
          for (let k = 0; k <= 20; k++) { const s = (k / 20) * lvl; ctx.lineTo(h.x + rho(s) * 0.9, yAt(s)); }
          const rt = rho(lvl) * 0.9, yt = yAt(lvl);
          ctx.quadraticCurveTo(h.x, yt + sgn * 0.45 * ac, h.x - rt, yt);
          for (let k = 20; k >= 0; k--) { const s = (k / 20) * lvl; ctx.lineTo(h.x - rho(s) * 0.9, yAt(s)); }
          ctx.closePath();
          const g = ctx.createLinearGradient(0, ny, 0, yt);
          g.addColorStop(0, '#f4ffff'); g.addColorStop(0.5, '#8aeef8'); g.addColorStop(1, '#ffc8f4');
          ctx.fillStyle = g; ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 0.04; ctx.stroke();
          K.add(ctx); K.glow(ctx, '#9af8ff', h.x, A.lerp(ny, yt, 0.5), rt * 1.4, 0.35); K.norm(ctx);
        }
        // sand heaped around the wearer's feet
        if (st.pile > 0.01) {
          const pr = 0.7 + st.pile * 1.6, ph = 0.25 + st.pile * 0.7;
          const g = ctx.createLinearGradient(0, lowerY - ph, 0, lowerY + 0.2);
          g.addColorStop(0, '#f4ffff'); g.addColorStop(0.6, '#8aeef8'); g.addColorStop(1, '#ffc8f4');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(h.x - pr, lowerY + 0.05); ctx.quadraticCurveTo(h.x - pr * 0.45, lowerY - ph, h.x, lowerY - ph); ctx.quadraticCurveTo(h.x + pr * 0.45, lowerY - ph, h.x + pr, lowerY + 0.05); ctx.ellipse(h.x, lowerY + 0.05, pr, pr * 0.3, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
          K.add(ctx); K.glow(ctx, '#ffd0f8', h.x, lowerY - ph * 0.4, pr * 1.3, 0.3); K.norm(ctx);
        }
      }
      if (pass === 'front') {
        // glass: faint body, edges that glow through every colour, a sheen sliding down
        const side = (sg) => { const pts = []; for (let k = -40; k <= 40; k++) { const v = (k / 40) * HV; pts.push([h.x + sg * rho(Math.abs(v) / HV), Y(v)]); } return pts; };
        const L = side(-1), Rr = side(1);
        const path = (P) => { ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); };
        const body = () => { ctx.beginPath(); L.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); for (let i = Rr.length - 1; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]); ctx.closePath(); };
        body(); ctx.fillStyle = 'rgba(190,245,255,0.07)'; ctx.fill();
        ctx.save(); body(); ctx.clip();
        K.add(ctx);
        const sy = ny - HV - 2 + (((t * 0.22) % 1) * (HV * 2 + 4));
        const sh = ctx.createLinearGradient(0, sy - 1.6, 0, sy + 1.6);
        sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.3, 'rgba(154,248,255,0.16)'); sh.addColorStop(0.5, 'rgba(255,255,255,0.26)'); sh.addColorStop(0.7, 'rgba(255,208,248,0.16)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sh; ctx.fillRect(h.x - CAP, sy - 1.6, CAP * 2, 3.2);
        ctx.restore();
        K.add(ctx);
        const eg = ctx.createLinearGradient(0, ny - HV, 0, ny + HV);
        for (let i = 0; i <= 4; i++) eg.addColorStop(i / 4, A.rgb(iri(i * 0.25 + t * 0.08), 0.3));
        ctx.strokeStyle = eg; ctx.lineWidth = 0.5;
        path(L); ctx.stroke(); path(Rr); ctx.stroke();
        ctx.lineWidth = 0.18; path(L); ctx.stroke(); path(Rr); ctx.stroke();
        K.norm(ctx);
        ctx.strokeStyle = 'rgba(70,150,170,0.7)'; ctx.lineWidth = 0.07;
        path(L); ctx.stroke(); path(Rr); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 0.035;
        path(L); ctx.stroke(); path(Rr); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.12; ctx.lineCap = 'round';
        for (const [a, b] of [[5, 33], [47, 75]]) { ctx.beginPath(); for (let k = a; k < b; k++) { const p = L[k]; const x = A.lerp(p[0], h.x, 0.22); k === a ? ctx.moveTo(x, p[1]) : ctx.lineTo(x, p[1]); } ctx.stroke(); }
        ctx.lineCap = 'butt';
        // neck collar
        ctx.fillStyle = '#c8a050'; ctx.beginPath(); ctx.ellipse(h.x, ny, 0.42, 0.14, 0, 0, TAU); ctx.fill();
        drawCap(ctx, h.x, upperY, true, false, t);
        drawCap(ctx, h.x, upperY, true, true, t);
      }
    }
    function drawLem(ctx, I, h, front, over = 0) {
      // a figure-eight of sand flying round the neck: three bright heads, long tails
      const st = I.st, t = st.lt, ny = feet(h) - NV, R0 = 5.2, rr = t * 0.2;
      const pt = (u) => {
        const d = 1 + Math.sin(u) ** 2, lx = (R0 * Math.cos(u)) / d, ly = (R0 * Math.sin(u) * Math.cos(u)) / d;
        const rx = lx * Math.cos(rr) - ly * Math.sin(rr), ry = lx * Math.sin(rr) + ly * Math.cos(rr);
        return [h.x + rx, ny + ry * 0.45 + Math.sin(u * 2) * 0.35, ry];
      };
      K.add(ctx);
      // the path itself, faint
      ctx.lineWidth = 0.05;
      ctx.strokeStyle = A.rgb('#cafcff', over ? 0.25 * over : 0.12);
      ctx.beginPath(); let pen = false;
      for (let k = 0; k <= 120; k++) { const p = pt((k / 120) * TAU); if ((p[2] >= 0) !== front) { pen = false; continue; } pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true; }
      ctx.stroke();
      ctx.lineCap = 'round';
      for (const hd of st.heads) {
        const N = 44;
        let q = pt(hd.u);
        for (let j = 1; j <= N; j++) {
          const u = hd.u - j * 0.04, p = pt(u);
          const k = 1 - j / N;
          if ((p[2] >= 0) === front) {
            const c = iri(hd.u * 0.25 + j * 0.018);
            ctx.strokeStyle = A.rgb(c, (over || 0.75) * k * 0.35); ctx.lineWidth = 0.1 + 0.4 * k;
            ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
            ctx.strokeStyle = A.rgb(c, (over || 0.9) * k); ctx.lineWidth = 0.03 + 0.1 * k;
            ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
            if (j % 4 === 0) { ctx.fillStyle = A.rgb('#ffffff', 0.7 * k); ctx.fillRect(p[0] - 0.035 + Math.sin(j * 3.1) * 0.12, p[1] - 0.035 + Math.cos(j * 2.3) * 0.1, 0.07, 0.07); }
          }
          q = p;
        }
        const p = pt(hd.u);
        if ((p[2] >= 0) === front) {
          K.glow(ctx, iriN(hd.u * 0.25), p[0], p[1], 0.9, over || 0.7);
          ctx.fillStyle = A.rgb('#ffffff', over || 0.95); K.flare(ctx, p[0], p[1], 0.5, 0.14, t); ctx.fill();
        }
      }
      ctx.lineCap = 'butt';
      K.norm(ctx);
    }
  }
  // =====================================================================
  // EVENT HORIZON — a black hole hung behind its wearer like a gate
  // =====================================================================
  {
    const HZ = 7.4, HY = -3.6, RS = 2.7;
    const DISK = ['#fffbe8', '#fff0b0', '#ffd27a', '#ffb84a', '#ff8a2a', '#e8581a', '#b8360e', '#7a1e08'];
    // light from behind the hole is bent round it: rings of the world, twisted and magnified
    function lens(ctx, I, cx, cy) {
      const t = I.t, R1 = RS * 3.9, sn = K.snap(ctx, cx - R1, cy - R1, cx + R1, cy + R1);
      if (!sn) return;
      const m = sn.m, scx = m.a * cx + m.c * cy + m.e, scy = m.b * cx + m.d * cy + m.f, N = 6;
      for (let i = 0; i < N; i++) {
        const r0 = RS * (1 + (i / N) * 2.9), r1 = RS * (1 + ((i + 1) / N) * 2.9) + 0.02, q = (RS / ((r0 + r1) / 2)) ** 2;
        const tw = q * (1.25 + 0.3 * Math.sin(t * 0.5)), sc = 1 + 0.7 * q;
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, r1, 0, TAU); ctx.arc(cx, cy, r0, 0, TAU, true); ctx.clip();
        ctx.setTransform(1, 0, 0, 1, scx, scy); ctx.rotate(tw); ctx.scale(sc, sc);
        ctx.drawImage(sn.cv, 0, 0, sn.w, sn.h, sn.x - scx, sn.y - scy, sn.w, sn.h);
        ctx.restore();
      }
      // a thin bright Einstein ring where the bending is strongest
      K.add(ctx);
      ctx.strokeStyle = 'rgba(255,236,200,0.28)'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.arc(cx, cy, RS * 1.5, 0, TAU); ctx.stroke();
      K.norm(ctx);
    }
    // jets of plasma from the poles: one into the sky, one down into the ground behind you
    function jets(ctx, I, h, cx, cy) {
      const t = I.t, gy = BY(h.y + HY, h.z), wob = Math.sin(t * 0.4) * 0.07;
      K.add(ctx);
      for (const dir of [-1, 1]) {
        const L = dir < 0 ? 13 : gy - cy - RS * 0.4, a = -Math.PI / 2 * dir * -1 + wob * dir;
        const ux = Math.sin(wob * dir), uy = dir, x0 = cx + ux * RS * 0.35, y0 = cy + uy * RS * 0.35;
        const ex = x0 + ux * L, ey = y0 + uy * L, nx = uy, ny = -ux;
        K.glow(ctx, '#9fd8ff', x0 + ux * 1.2, y0 + uy * 1.2, 2.2, 0.35);
        for (const [w0, w1, col, al] of [[0.7, 2.2, '#5a90ff', 0.16], [0.26, 0.65, '#cfeeff', 0.45], [0.08, 0.18, '#ffffff', 0.8]]) {
          const g = ctx.createLinearGradient(x0, y0, ex, ey);
          g.addColorStop(0, A.rgb(col, al)); g.addColorStop(0.7, A.rgb(col, al * 0.6)); g.addColorStop(1, A.rgb(col, 0));
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(x0 + nx * w0, y0 + ny * w0); ctx.lineTo(ex + nx * w1, ey + ny * w1); ctx.lineTo(ex - nx * w1, ey - ny * w1); ctx.lineTo(x0 - nx * w0, y0 - ny * w0); ctx.closePath(); ctx.fill();
        }
        // knots of plasma riding out along it
        for (let i = 0; i < 6; i++) {
          const u = (t * 0.55 + i / 6) % 1, x = x0 + ux * L * u, y = y0 + uy * L * u;
          K.glow(ctx, '#bfe8ff', x, y, 0.6 + u * 1.2, 0.6 * (1 - u));
        }
        void a;
      }
      K.norm(ctx);
    }
    SIG.eventhorizon = {
      plateZ: 21.5,
      view: { k: 0.44, y: -6 },
      init(I, st) { st.deb = 0; st.hist = []; st.ht = 0; st.spots = [0, 1, 2, 3, 4].map((i) => ({ a: i * 1.3, r: 1.5 + i * 0.32, w: 1.6 / (1 + i * 0.4) })); },
      tint() { return { c: [28, 20, 14], k: 0.78, e: 0 }; },
      light() { return { r: 11, c: '#ffb84a', f: 0.85 }; },
      update(I, dt, h) {
        const st = I.st;
        st.c = [h.x, BY(h.y + HY, h.z + HZ)];
        for (const s of st.spots) s.a += dt * s.w;
        // matter torn off the ground, stretched thin on the way in
        st.deb += dt * 7 * I.q;
        while (st.deb > 1) {
          st.deb -= 1;
          const a = Math.random() * TAU, r = A.rnd(1.6, 6);
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.8, z: h.z + 0.1, life: 6, sz: A.rnd(0.06, 0.12), add: 1, fin: 0.3, upd: debUpd, draw: debDraw, px: null, py: null, tx: h.x, ty: h.y + HY, tz: h.z + HZ, col: Math.random() < 0.5 ? '#ffd27a' : '#ff8a2a' });
        }
        // afterimages when moving: dragged toward the horizon
        st.ht -= dt;
        if (h.faces && h.faces.length && h.moving > 0.2 && st.ht <= 0) { st.ht = 0.07; st.hist.push({ f: h.faces.map((f) => f.pts.slice()), age: 0 }); }
        for (const q of st.hist) q.age += dt;
        while (st.hist.length && st.hist[0].age > 0.6) st.hist.shift();
      },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y + HY * 0.6, h.z);
        K.add(ctx);
        K.glow(ctx, '#ff8a2a', 0, 0, 7.5, 0.35);
        K.glow(ctx, '#ffd27a', 0, -0.6, 3.2, 0.25);
        K.norm(ctx);
        ctx.restore();
        // spacetime, sagging under the weight: a grid on the floor pulled down into a well beneath the hole
        const ox = h.x, oy = h.y + HY, G = 9, STEP = 1;
        const P = (x, y) => {
          const r = Math.hypot(x, y) || 0.001, pull = Math.min(r * 0.85, 2.6 / (r * 0.55 + 0.7)), d = 3.4 / (r * 0.7 + 1) * cl(1 - r / G);
          const k = (r - pull) / r;
          return [ox + x * k, BY(oy + y * k, h.z - d)];
        };
        K.add(ctx);
        ctx.lineWidth = 0.035;
        for (let pass = 0; pass < 2; pass++) for (let i = -G; i <= G; i += STEP) {
          ctx.beginPath();
          let pen = false;
          for (let j = -G; j <= G; j += 0.5) {
            const x = pass ? j : i, y = pass ? i : j, r = Math.hypot(x, y);
            if (r > G) { pen = false; continue; }
            const p = P(x, y);
            pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true;
          }
          ctx.strokeStyle = A.rgb('#ffb060', 0.3); ctx.stroke();
        }
        // rings sliding down into the well
        for (let k = 0; k < 4; k++) {
          const u = 1 - ((t * 0.18 + k / 4) % 1), r = 0.6 + u * (G - 1);
          ctx.strokeStyle = A.rgb('#ffd27a', 0.35 * (1 - u) + 0.05); ctx.lineWidth = 0.06;
          ctx.beginPath();
          for (let q = 0; q <= 48; q++) { const an = (q / 48) * TAU, p = P(Math.cos(an) * r, Math.sin(an) * r); q ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
          ctx.closePath(); ctx.stroke();
        }
        // where the lower jet strikes the ground
        const sx = ox, sy = BY(oy, h.z);
        K.glow(ctx, '#9fd8ff', sx, sy, 2.4, 0.35 + 0.1 * Math.sin(t * 7));
        ctx.save(); K.ground(ctx, ox, oy, h.z);
        for (let k = 0; k < 3; k++) { const u = (t * 0.9 + k / 3) % 1; ctx.strokeStyle = A.rgb('#bfe8ff', 0.5 * (1 - u)); ctx.lineWidth = 0.08; ctx.beginPath(); ctx.arc(0, 0, 0.4 + u * 3.2, 0, TAU); ctx.stroke(); }
        ctx.restore();
        K.norm(ctx);
      },
      back(ctx, I, h) {
        const st = I.st, t = I.t, [cx, cy] = st.c;
        if (!h.preview) lens(ctx, I, cx, cy);
        // the well: everything near it dims
        const g = ctx.createRadialGradient(cx, cy, RS, cx, cy, RS * 4.6);
        g.addColorStop(0, 'rgba(6,3,10,0.72)'); g.addColorStop(0.45, 'rgba(6,3,10,0.32)'); g.addColorStop(1, 'rgba(6,3,10,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, RS * 4.6, 0, TAU); ctx.fill();
        // far half of the disk
        disk(ctx, cx, cy, t, st, false);
        // the far disk, bent up over the top and under the bottom
        K.add(ctx);
        for (let k = 0; k < 7; k++) {
          const r = RS * (1.1 + k * 0.085), col = DISK[Math.min(7, k + 1)];
          ctx.strokeStyle = A.rgb(col, 0.55 - k * 0.06); ctx.lineWidth = 0.12;
          ctx.setLineDash([0.5 + k * 0.1, 0.18]); ctx.lineDashOffset = t * (2.4 - k * 0.22);
          ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI + 0.12, TAU - 0.12); ctx.stroke();
          ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.arc(cx, cy, r * 0.96, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.globalAlpha = 1;
        }
        ctx.setLineDash([]);
        // photon ring, then the shadow
        ctx.strokeStyle = 'rgba(255,246,220,0.95)'; ctx.lineWidth = 0.07;
        ctx.beginPath(); ctx.arc(cx, cy, RS * 1.03, 0, TAU); ctx.stroke();
        K.glow(ctx, '#ffe6b0', cx, cy, RS * 1.5, 0.2);
        K.norm(ctx);
        ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.arc(cx, cy, RS, 0, TAU); ctx.fill();
        jets(ctx, I, h, cx, cy);
        // near half of the disk, crossing in front of the shadow
        disk(ctx, cx, cy, t, st, true);
        // you, spaghettified
        if (st.hist.length) {
          K.add(ctx);
          for (const q of st.hist) {
            const k = q.age / 0.6;
            ctx.save();
            ctx.translate(cx, cy); ctx.scale(1 - k * 0.55, 1 - k * 0.2); ctx.translate(-cx, -cy);
            ctx.translate(0, -k * 1.2);
            ctx.fillStyle = A.rgb('#ffb84a', 0.32 * (1 - k));
            ctx.beginPath();
            for (const pts of q.f) { ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); }
            ctx.fill();
            ctx.restore();
          }
          K.norm(ctx);
        }
      },
      post(ctx, I) {
        const [cx, cy] = I.st.c;
        K.add(ctx);
        K.glow(ctx, '#ffb84a', cx, cy + 0.1, RS * 3.4, 0.22);
        K.glow(ctx, '#fff0c0', cx - RS * 1.6, cy + 0.15, 1.3, 0.35);
        K.norm(ctx);
      },
    };
    function disk(ctx, cx, cy, t, st, near) {
      K.add(ctx);
      const tilt = -0.1;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt);
      for (let k = 0; k < 14; k++) {
        const r = RS * (1.3 + k * 0.13), ry = r * 0.17, col = DISK[Math.min(7, Math.floor(k / 1.8))];
        const sp = 3.2 / Math.sqrt(1 + k * 0.6);
        ctx.lineWidth = 0.21;
        ctx.setLineDash([1.6 + k * 0.2, 0.16 + (k % 3) * 0.08]); ctx.lineDashOffset = (near ? 1 : -1) * t * sp;
        // split into arcs so the approaching side burns brighter
        for (let s = 0; s < 6; s++) {
          const a0 = (near ? 0 : Math.PI) + (s / 6) * Math.PI, a1 = a0 + Math.PI / 6 + 0.01;
          const mid = (a0 + a1) / 2, beam = 0.55 - 0.45 * Math.cos(mid);
          ctx.strokeStyle = A.rgb(col, (0.75 - k * 0.04) * beam);
          ctx.beginPath(); ctx.ellipse(0, 0, r, ry, 0, a0, a1); ctx.stroke();
        }
      }
      ctx.setLineDash([]);
      // hot spots riding the disk
      for (const s of st.spots) {
        const a = ((s.a % TAU) + TAU) % TAU, front = a < Math.PI;
        if (front !== near) continue;
        const r = RS * s.r;
        K.glow(ctx, '#fff4d0', Math.cos(a) * r, Math.sin(a) * r * 0.17, 0.5, 0.75);
      }
      ctx.restore();
      ctx.setLineDash([]);
      K.norm(ctx);
    }
    function debUpd(p, dt, I) {
      const dx = p.tx - p.x, dy = p.ty - p.y, dz = p.tz - p.z, d = Math.hypot(dx, dy, dz);
      if (d < 0.9) { p.age = p.life; return; }
      const acc = 26 / Math.max(1.5, d);
      p.vx += (dx / d) * acc * dt + (-dy / d) * acc * 0.25 * dt; p.vy += (dy / d) * acc * dt + (dx / d) * acc * 0.25 * dt; p.vz += (dz / d) * acc * dt;
      p.px = p.x; p.py = BY(p.y, p.z);
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    }
    function debDraw(ctx, p, bx, by, a) {
      const sp = Math.hypot(p.vx, p.vy, p.vz);
      const len = Math.min(2.4, 0.04 + sp * 0.09);
      const dx = p.vx, dy = p.vy * S - p.vz * C, l = Math.hypot(dx, dy) || 1;
      ctx.strokeStyle = A.rgb(p.col, a * 0.9); ctx.lineWidth = p.sz * Math.max(0.25, 1 - sp * 0.05); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx - (dx / l) * len, by - (dy / l) * len); ctx.lineTo(bx, by); ctx.stroke();
      ctx.lineCap = 'butt';
    }
  }

  // =====================================================================
  // PRIMORDIAL — the cosmic egg behind you, alive. Stand still and it opens, and the ground
  // around you turns to the first sea, every colour at once; walk and it closes, shedding
  // shell. Whatever is inside has a heartbeat, and the sea ripples with it.
  // =====================================================================
  {
    const EZ = 6.6, EY = -2.8, RX = 2.7, RYE = 3.9;
    const HUES = ['#ff7af0', '#7af8ff', '#fff0a8', '#b48cff'];
    const conic = (ctx, a, cols) => {
      if (!ctx.createConicGradient) return cols[0];
      const g = ctx.createConicGradient(a, 0, 0);
      cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c));
      return g;
    };
    const eggPt = (u) => [RX * Math.sin(u) * (1 - 0.15 * Math.cos(u)), -RYE * Math.cos(u)];
    const CRACK = [];
    for (let k = 0; k <= 12; k++) CRACK.push([k === 0 || k === 12 ? 0 : (k % 2 ? 1 : -1) * (0.18 + A.hash(k * 2.3) * 0.3), -RYE + (k / 12) * RYE * 2]);
    const SPECK = [];
    for (let k = 0; k < 46; k++) SPECK.push([A.hash(k * 1.3) * 2 - 1, A.hash(k * 2.9) * 2 - 1, 0.02 + A.hash(k * 5.1) * 0.04]);
    function half(ctx, side) {
      ctx.beginPath();
      if (side > 0) { for (let k = 0; k <= 30; k++) { const p = eggPt((k / 30) * Math.PI); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } }
      else { for (let k = 0; k <= 30; k++) { const p = eggPt(TAU - (k / 30) * Math.PI); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } }
      for (let k = CRACK.length - 1; k >= 0; k--) ctx.lineTo(CRACK[k][0], CRACK[k][1]);
      ctx.closePath();
    }
    SIG.primordial = {
      plateZ: 23.5,
      view: { k: 0.44, y: -5.8 },
      init(I, st) {
        st.mote = 0; st.still = 0; st.calm = 1; st.bt = 0; st.beat = 0; st.rip = []; st.ch = 0;
        st.chips = [];
        for (let i = 0; i < 7; i++) st.chips.push({ y: -2.6 + i * 0.85, s: 0.25 + A.hash(i * 4) * 0.3, ph: A.hash(i) * TAU, side: i % 2 ? 1 : -1, sp: 0.5 + A.hash(i * 7) * 0.6 });
      },
      tint() { return { c: [255, 236, 250], k: 0.3, e: 0.22 }; },
      light(I) { return { r: 12, c: HUES[Math.floor(I.t / 2) % 4], f: 0.9 }; },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12;
        st.c = [h.x, BY(h.y + EY, h.z + EZ)];
        st.still = mv ? 0 : st.still + dt;
        st.calm += ((st.still > 0.12 ? 1 : 0.6) - st.calm) * Math.min(1, dt * (mv ? 1.5 : 3.5));
        // a heartbeat: lub, dub
        st.bt += dt;
        if (st.bt > 2.6) { st.bt -= 2.6; }
        st.beat = K.pulse(st.bt, 2.6, 0.22) + 0.7 * K.pulse(st.bt - 0.32, 2.6, 0.22);
        if (st.lastB !== undefined && st.bt < st.lastB) st.rip.push({ age: 0 });
        st.lastB = st.bt;
        for (const r of st.rip) r.age += dt;
        st.rip = st.rip.filter((r) => r.age < 2.4);
        st.gap = 0.22 + 1.05 * st.calm + 0.12 * Math.sin(I.t * 0.5) * st.calm + st.beat * 0.12;
        st.sea = 2.4 + 8.6 * st.calm;
        // walking, the closing shell sheds chips behind you
        if (mv) {
          st.ch += dt * 6 * I.q;
          while (st.ch > 1) { st.ch -= 1; I.add({ x: h.x + A.rnd(-1.6, 1.6), y: h.y + EY, z: h.z + EZ + A.rnd(-2.5, 2.5), vx: A.rnd(-0.6, 0.6), vy: A.rnd(-0.4, 0.4), vz: A.rnd(-0.5, 0.5), g: -3, life: A.rnd(1.2, 2), sz: A.rnd(0.12, 0.22), rot: Math.random() * TAU, vr: A.rnd(-4, 4), draw: chipDraw }); }
        }
        st.mote += dt * 12 * I.q;
        while (st.mote > 1) {
          st.mote -= 1;
          const a = Math.random() * TAU, r = A.rnd(1.2, 5);
          const r2 = A.rnd(1.2, Math.max(2, st.sea * 0.9));
          I.add({ x: h.x + Math.cos(a) * r2, y: h.y + Math.sin(a) * r2 * 0.8, z: h.z + 0.1, vz: A.rnd(0.6, 1.4), life: A.rnd(2, 3.5), sz: A.rnd(0.07, 0.13), add: 1, hue: Math.random() * 360, draw: moteDraw, upd: moteUpd });
        }
      },
      ground(ctx, I, h) {
        const t = I.t, st = I.st, R = st.sea || 2.4;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // the first sea: the floor itself takes on every colour at once
        const cols = ['#ff2ad8', '#2ae8ff', '#ffe02a', '#3aff9a', '#8a4aff', '#ff2ad8'];
        // (two 'color' passes only: that blend is costly, so the banding comes from cheap additive rings below)
        ctx.globalCompositeOperation = 'color';
        for (let i = 0; i < 2; i++) {
          const r = R * (1 - i * 0.42), w = 0.07 * R + 0.3;
          ctx.globalAlpha = i ? 0.55 : 0.5;
          ctx.fillStyle = conic(ctx, t * 0.2 + i * 1.7 + Math.sin(t * 0.3 + i) * 0.3, cols);
          ctx.beginPath(); for (let k = 0; k <= 40; k++) { const a = (k / 40) * TAU, rr = r + Math.sin(a * 5 + t + i) * w * 0.4; k ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'lighter';
        // wobbling bands of colour across the sea
        for (let i = 0; i < 5; i++) {
          const r = R * (0.92 - i * 0.17), w = 0.07 * R + 0.3;
          ctx.strokeStyle = conic(ctx, t * 0.2 + i * 0.6, cols); ctx.globalAlpha = 0.22; ctx.lineWidth = 0.18 + R * 0.025;
          ctx.beginPath(); for (let k = 0; k <= 40; k++) { const a = (k / 40) * TAU, rr = r + Math.sin(a * 5 + t + i) * w * 0.4; k ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        // an oily sheen moving over it
        for (const [r, a] of [[R, 0.06], [R * 0.7, 0.08], [R * 0.4, 0.1]]) {
          ctx.globalAlpha = a; ctx.fillStyle = conic(ctx, -t * 0.35 + r, ['rgba(255,122,240,0.9)', 'rgba(122,248,255,0.9)', 'rgba(255,240,168,0.9)', 'rgba(180,140,255,0.9)', 'rgba(255,122,240,0.9)']);
          ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;
        // ripples: slow ones always, and one with every heartbeat
        for (let k = 0; k < 3; k++) {
          const ph = (t * 0.25 + k / 3) % 1, r = 1.2 + ph * (R - 1.2);
          ctx.strokeStyle = A.hsl(t * 40 + k * 120, 90, 82, (1 - ph) * 0.6); ctx.lineWidth = 0.07;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        }
        for (const rp of st.rip) {
          const k = rp.age / 2.4, r = 0.8 + k * (R + 3);
          ctx.strokeStyle = A.rgb('#ffffff', (1 - k) * 0.7); ctx.lineWidth = 0.18 * (1 - k) + 0.03;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
          ctx.strokeStyle = A.hsl(t * 60, 95, 75, (1 - k) * 0.5); ctx.lineWidth = 0.5 * (1 - k);
          ctx.beginPath(); ctx.arc(0, 0, r - 0.25, 0, TAU); ctx.stroke();
        }
        ctx.restore();
      },
      back(ctx, I) {
        const st = I.st, t = I.t, [cx, cy] = st.c, g = st.gap;
        ctx.save(); ctx.translate(cx, cy);
        // what is inside: a sky not made yet, and the first light
        ctx.save();
        ctx.beginPath(); ctx.ellipse(0, 0, RX * 0.9 + g, RYE * 0.97, 0, 0, TAU); ctx.clip();
        const sky = ctx.createRadialGradient(0, -0.3, 0.2, 0, 0, RYE);
        sky.addColorStop(0, '#2a1458'); sky.addColorStop(0.5, '#120a30'); sky.addColorStop(1, '#05030e');
        ctx.fillStyle = sky; ctx.fillRect(-RX - g, -RYE, (RX + g) * 2, RYE * 2);
        for (let k = 0; k < 40; k++) {
          const x = (A.hash(k * 9.1) * 2 - 1) * (g + 0.6), y = (A.hash(k * 4.7) * 2 - 1) * RYE * 0.9, s = 0.025 + A.hash(k) * 0.04;
          ctx.fillStyle = A.rgb(HUES[k % 4], 0.5 + 0.5 * Math.sin(t * 3 + k)); ctx.fillRect(x - s, y - s, s * 2, s * 2);
        }
        ctx.restore();
        K.add(ctx);
        const ig = ctx.createLinearGradient(-g - 0.6, 0, g + 0.6, 0);
        ig.addColorStop(0, 'rgba(122,248,255,0)'); ig.addColorStop(0.3, 'rgba(255,122,240,0.8)'); ig.addColorStop(0.5, 'rgba(255,255,255,1)'); ig.addColorStop(0.7, 'rgba(122,248,255,0.8)'); ig.addColorStop(1, 'rgba(255,122,240,0)');
        ctx.fillStyle = ig;
        ctx.beginPath(); ctx.ellipse(0, 0, g * 0.55 + 0.2, RYE * 0.92, 0, 0, TAU); ctx.fill();
        K.glow(ctx, '#ffffff', 0, -0.4, 1.4 + g * 0.6 + st.beat * 1.5, 0.9);
        if (st.beat > 0.05) K.glow(ctx, HUES[Math.floor(I.t) % 4], 0, -0.4, 4 + st.beat * 3, 0.35 * st.beat);
        for (let k = 0; k < 4; k++) K.glow(ctx, HUES[k], Math.sin(t * 0.7 + k * 1.6) * 0.3, -2.4 + k * 1.5, 1.2, 0.55);
        K.norm(ctx);
        // the two halves of the shell, parting
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(side * g, 0); ctx.rotate(side * g * 0.05);
          half(ctx, side);
          const sg = ctx.createRadialGradient(-side * 0.8, -1.6, 0.3, 0, 0, RYE * 1.2);
          sg.addColorStop(0, '#4a3a8a'); sg.addColorStop(0.5, '#22164a'); sg.addColorStop(1, '#0c0820');
          ctx.fillStyle = sg; ctx.fill();
          ctx.save(); ctx.clip();
          // oil-slick sheen
          K.add(ctx);
          const sx = Math.sin(t * 0.45 + side) * 2.2;
          const sh = ctx.createLinearGradient(sx - 1.2, -RYE, sx + 1.2, RYE);
          sh.addColorStop(0, 'rgba(255,122,240,0)'); sh.addColorStop(0.4, 'rgba(255,122,240,0.28)'); sh.addColorStop(0.6, 'rgba(122,248,255,0.28)'); sh.addColorStop(1, 'rgba(122,248,255,0)');
          ctx.fillStyle = sh; ctx.fillRect(-RX - 1, -RYE - 1, RX * 2 + 2, RYE * 2 + 2);
          // the shell is full of stars
          for (const [px, py, s] of SPECK) { const x = px * RX, y = py * RYE; ctx.fillStyle = A.rgb('#ffffff', 0.35 + 0.4 * Math.sin(t * 2 + px * 9)); ctx.fillRect(x - s, y - s, s * 2, s * 2); }
          // light seeping through the fault lines near the split
          const inner = ctx.createLinearGradient(0, 0, side * 1.6, 0);
          inner.addColorStop(0, 'rgba(255,200,250,0.55)'); inner.addColorStop(1, 'rgba(255,200,250,0)');
          ctx.fillStyle = inner; ctx.fillRect(side > 0 ? 0 : -1.6, -RYE, 1.6, RYE * 2);
          K.norm(ctx);
          ctx.restore();
          ctx.strokeStyle = '#120a28'; ctx.lineWidth = 0.06; ctx.stroke();
          // bright broken edge
          ctx.strokeStyle = '#fff0ff'; ctx.lineWidth = 0.08; ctx.lineJoin = 'miter';
          ctx.beginPath(); CRACK.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
          ctx.restore();
        }
        // chips of shell drifting out of the split
        for (const c of st.chips) {
          const u = ((t * 0.12 * c.sp + c.ph) % 1);
          const x = c.side * (g + 0.3 + u * 3.2), y = c.y - u * 1.2;
          ctx.save(); ctx.translate(x, y); ctx.rotate(t * c.sp + c.ph); ctx.scale(c.s * Math.cos(t * c.sp * 1.3 + c.ph), c.s);
          ctx.globalAlpha = Math.min(1, (1 - u) * 2);
          ctx.beginPath(); ctx.moveTo(-0.6, -0.3); ctx.lineTo(0.5, -0.45); ctx.lineTo(0.7, 0.2); ctx.lineTo(-0.2, 0.5); ctx.closePath();
          ctx.fillStyle = Math.cos(t * c.sp * 1.3 + c.ph) > 0 ? '#22164a' : '#ffd0f8'; ctx.fill();
          ctx.strokeStyle = '#fff0ff'; ctx.lineWidth = 0.08; ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      },
      post(ctx, I) {
        const st = I.st, t = I.t, [cx, cy] = st.c, op = 0.3 + 0.7 * st.calm + st.beat * 0.5;
        // rays spilling out of the split
        K.add(ctx);
        ctx.globalAlpha = Math.min(1, op);
        for (let k = 0; k < 10; k++) {
          const side = k % 2 ? 1 : -1, y0 = cy - RYE * 0.8 + (k / 9) * RYE * 1.6;
          const a = side * (0.15 + A.hash(k * 3) * 0.5) + Math.sin(t * 0.6 + k) * 0.05;
          const len = 5 + A.hash(k * 7) * 4;
          const x1 = cx + side * Math.cos(a * side) * len, y1 = y0 + Math.sin(a * side) * len * 0.5;
          const g = ctx.createLinearGradient(cx, y0, x1, y1);
          const col = HUES[k % 4];
          g.addColorStop(0, A.rgb(col, 0.35 + 0.1 * Math.sin(t * 2 + k))); g.addColorStop(1, A.rgb(col, 0));
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(cx, y0 - 0.06); ctx.lineTo(x1, y1 - 0.6); ctx.lineTo(x1, y1 + 0.6); ctx.lineTo(cx, y0 + 0.06); ctx.closePath(); ctx.fill();
        }
        ctx.globalAlpha = 1;
        K.glow(ctx, '#ffffff', cx, cy - 0.4, 1.2, 0.5);
        K.norm(ctx);
      },
    };
    function moteUpd(p, dt) { p.z += p.vz * dt; p.x += Math.sin(p.age * 2 + p.sw) * 0.3 * dt; p.hue += dt * 60; }
    const MOTE_C = []; for (let i = 0; i < 12; i++) MOTE_C.push(A.toHex(A.hslRgb(i * 30, 90, 72)));
    function moteDraw(ctx, p, bx, by, a) { K.glow(ctx, MOTE_C[Math.floor(((p.hue % 360) + 360) % 360 / 30) % 12], bx, by, p.sz * 4, a * 0.8); }
    function chipDraw(ctx, p, bx, by, a) {
      ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.scale(p.sz * 2, p.sz * 2 * Math.cos(p.age * 5 + p.sw));
      ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(-0.6, -0.3); ctx.lineTo(0.5, -0.45); ctx.lineTo(0.7, 0.2); ctx.lineTo(-0.2, 0.5); ctx.closePath();
      ctx.fillStyle = Math.sin(p.age * 5 + p.sw) > 0 ? '#22164a' : '#ffd0f8'; ctx.fill(); ctx.strokeStyle = '#fff0ff'; ctx.lineWidth = 0.08; ctx.stroke();
      ctx.restore(); ctx.globalAlpha = 1;
    }
  }

  // =====================================================================
  // COSMOGENESIS — the floor tears open into deep space and a universe is born under your
  // feet: a point, a bang, a galaxy that turns beneath you (its arms trailing behind as you
  // walk), planets that form and circle you, and at the end it all falls back into you.
  // =====================================================================
  {
    const RG = 9.6, PER = 24, TB = 1.5, COL = 3.6, NS = 460;
    const STARS = [], BGS = [], NEB = [];
    {
      const rr = K.rng(77);
      for (let i = 0; i < NS; i++) {
        const halo = i % 7 === 0, arm = i % 2;
        const r = halo ? 0.4 + rr() * RG * 0.95 : 0.3 + (RG * 0.92 - 0.3) * Math.pow(rr(), 0.9);
        const sc = halo ? rr() * TAU : (rr() - 0.5) * (0.75 / (1 + r * 0.12));
        const th = halo ? sc : arm * Math.PI + Math.log(r / 0.3) * 1.15 + sc;
        const col = r < 1.6 ? (rr() < 0.6 ? '#fff4d8' : '#ffe0a8') : r < 4 ? (rr() < 0.5 ? '#ffffff' : '#d8e8ff') : ['#b48cff', '#5ad8ff', '#ff5ab8', '#c8e0ff', '#ffffff'][Math.floor(rr() * 5)];
        STARS.push({ r, th, th0: rr() * TAU, col, s: 0.035 + rr() * 0.075, big: rr() < 0.13, ph: rr() * TAU });
      }
      for (let i = 0; i < 70; i++) BGS.push({ a: rr() * TAU, r: Math.sqrt(rr()), s: 0.03 + rr() * 0.05, ph: rr() * TAU });
      for (let i = 0; i < 9; i++) { const r = 1.8 + i * 0.85; NEB.push({ r, th: (i % 2) * Math.PI + Math.log(r / 0.3) * 1.15 + 0.3, c: ['#ff5ab8', '#5ad8ff', '#b48cff'][i % 3], s: 1.4 + (i % 3) * 0.4 }); }
    }
    const PLANETS = [
      { r: 3.3, z: 2.6, s: 0.55, sp: 0.9, c: ['#e8d8ff', '#8a5aff', '#2a1458'], born: 4.5 },
      { r: 4.7, z: 3.4, s: 0.82, sp: 0.55, c: ['#d8fbff', '#3ab8e8', '#0a3a5a'], born: 6.5, ring: 1 },
      { r: 6.2, z: 2.2, s: 0.66, sp: 0.38, c: ['#ffe0f0', '#ff5ab8', '#5a0a3a'], born: 8.5, moon: 1 },
    ];
    const SPC = document.createElement('canvas'), SPX = SPC.getContext('2d');
    function moteDraw(ctx, p, bx, by, a) { K.glow(ctx, p.col, bx, by, p.sz * 4, a * 0.7); ctx.fillStyle = A.rgb('#ffffff', a); ctx.fillRect(bx - p.sz * 0.4, by - p.sz * 0.4, p.sz * 0.8, p.sz * 0.8); }
    const rotAt = (r, life) => life * (0.12 + 0.35 / (1 + r));
    const edge = (th, t) => 1 + 0.035 * Math.sin(5 * th + 1.3) + 0.025 * Math.sin(11 * th - t * 0.2) + 0.015 * Math.sin(23 * th + 2);
    SIG.cosmogenesis = {
      plateZ: 9.5,
      view: { k: 0.4, y: -1.2 },
      init(I, st) { st.ct = 0.3; st.lx = null; st.ly = null; st.frag = []; st.fs = 0; st.com = null; },
      tint() { return { c: [44, 34, 92], k: 0.45, e: 0.25 }; },
      light(I) { const st = I.st; return { r: 10 + (st.flash || 0) * 18, c: st.flash > 0.2 ? '#ffffff' : '#b48cff', f: 0.9 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct = (st.ct + dt) % PER;
        const ct = st.ct;
        if (st.lx === null) { st.lx = h.x; st.ly = h.y; }
        st.lx += (h.x - st.lx) * Math.min(1, dt * 1.3); st.ly += (h.y - st.ly) * Math.min(1, dt * 1.3);
        st.flash = ct > TB && ct < TB + 1.3 ? Math.pow(1 - (ct - TB) / 1.3, 2) : 0;
        const life = ct - TB;
        st.life = life;
        st.collapse = ct > PER - COL ? K.ease((ct - (PER - COL)) / COL) : 0;
        st.open = ct < TB ? 0 : Math.min(1, 1 - Math.exp(-life * 3.2)) * (1 - K.ease((st.collapse - 0.55) / 0.45));
        st.rad = RG * 1.06 * st.open;
        // the edge of the world crumbling into it
        if (st.open > 0.3) {
          st.fs += dt * 7 * I.q;
          while (st.fs > 1) {
            st.fs -= 1;
            const a = Math.random() * TAU, r = st.rad * edge(a, I.t) * A.rnd(0.94, 1.02);
            st.frag.push({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, z: h.z, vz: A.rnd(0.5, 1.3), age: 0, life: A.rnd(1.6, 2.8), s: A.rnd(0.18, 0.42), rot: Math.random() * TAU, vr: A.rnd(-2, 2), in: Math.random() < 0.5 });
          }
        }
        for (const f of st.frag) { f.age += dt; f.z += f.vz * dt; f.rot += f.vr * dt; if (f.in) { f.x += (h.x - f.x) * dt * 0.25; f.y += (h.y - f.y) * dt * 0.25; } }
        st.frag = st.frag.filter((f) => f.age < f.life);
        // now and then a comet across the disc
        if (!st.com && life > 3 && st.collapse === 0 && Math.random() < dt * 0.25) { const a = Math.random() * TAU; st.com = { a, t: 0 }; }
        if (st.com) { st.com.t += dt / 1.6; if (st.com.t > 1) st.com = null; }
        if (st.open > 0.5 && st.collapse < 0.5) {
          st.ms = (st.ms || 0) + dt * 12 * I.q;
          while (st.ms > 1) {
            st.ms -= 1;
            const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * st.rad * 0.9;
            I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, z: h.z, vz: A.rnd(0.6, 1.6), life: A.rnd(1.6, 2.6), sz: A.rnd(0.05, 0.1), add: 1, col: ['#b48cff', '#5ad8ff', '#ff5ab8', '#ffffff'][Math.floor(Math.random() * 4)], draw: moteDraw });
          }
        }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, life = st.life, col = st.collapse;
        if (st.open <= 0.01) return;
        // ---------- the hole into space (drawn once to an offscreen, so the trailing arms merge) ----------
        const cv = ctx.canvas, sc = 0.5, w = Math.ceil(cv.width * sc), hh = Math.ceil(cv.height * sc);
        if (SPC.width !== w || SPC.height !== hh) { SPC.width = w; SPC.height = hh; }
        const d = SPX, m = ctx.getTransform();
        d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, w, hh);
        d.setTransform(m.a * sc, m.b * sc, m.c * sc, m.d * sc, m.e * sc, m.f * sc);
        d.fillStyle = '#07051a';
        const steps = 5;
        for (let k = 0; k <= steps; k++) {
          const f = k / steps, cx = A.lerp(h.x, st.lx, f * 0.85), cy = A.lerp(h.y, st.ly, f * 0.85), rr = st.rad * (1 - f * 0.18);
          d.save(); K.ground(d, cx, cy, h.z);
          d.beginPath();
          for (let i = 0; i <= 72; i++) { const th = (i / 72) * TAU, r = rr * edge(th, t); i ? d.lineTo(Math.cos(th) * r, Math.sin(th) * r) : d.moveTo(Math.cos(th) * r, Math.sin(th) * r); }
          d.closePath(); d.fill(); d.restore();
        }
        // nebula colour and distant stars, only inside the hole
        d.globalCompositeOperation = 'source-atop';
        d.save(); K.ground(d, h.x, h.y, h.z);
        for (let i = 0; i < 6; i++) {
          const a = i * 1.05 + t * 0.03, r = RG * (0.25 + 0.12 * (i % 3)), x = Math.cos(a) * r, y = Math.sin(a) * r;
          const g = d.createRadialGradient(x, y, 0, x, y, RG * 0.55);
          g.addColorStop(0, A.rgb(['#4a1a8a', '#0a3a6a', '#6a1a5a'][i % 3], 0.55)); g.addColorStop(1, 'rgba(10,6,30,0)');
          d.fillStyle = g; d.fillRect(-RG * 1.4, -RG * 1.4, RG * 2.8, RG * 2.8);
        }
        for (const b of BGS) {
          const a = b.a + t * 0.01, r = b.r * RG;
          d.fillStyle = A.rgb('#ffffff', 0.35 + 0.35 * Math.sin(t * 2 + b.ph));
          d.fillRect(Math.cos(a) * r - b.s, Math.sin(a) * r - b.s, b.s * 2, b.s * 2);
        }
        d.restore();
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.97;
        ctx.drawImage(SPC, 0, 0, w, hh, 0, 0, cv.width, cv.height);
        ctx.restore();
        // the torn rim, glowing
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const rim = () => { ctx.beginPath(); for (let i = 0; i <= 96; i++) { const th = (i / 96) * TAU, r = st.rad * edge(th, t); i ? ctx.lineTo(Math.cos(th) * r, Math.sin(th) * r) : ctx.moveTo(Math.cos(th) * r, Math.sin(th) * r); } ctx.closePath(); };
        K.add(ctx);
        ctx.strokeStyle = 'rgba(180,140,255,0.35)'; ctx.lineWidth = 0.7; rim(); ctx.stroke();
        ctx.strokeStyle = 'rgba(120,220,255,0.5)'; ctx.lineWidth = 0.18; rim(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.04; rim(); ctx.stroke();
        ctx.restore();
        // pieces of the floor breaking off the edge and drifting up into it
        for (const f of st.frag) {
          const k = f.age / f.life, a = Math.min(1, f.age * 4) * (1 - k);
          const x = f.x, y = BY(f.y, f.z), sz = f.s * (1 - k * 0.5);
          ctx.save(); ctx.translate(x, y); ctx.rotate(f.rot); ctx.scale(1, 0.7);
          ctx.fillStyle = A.rgb('#2a2240', a); ctx.fillRect(-sz, -sz, sz * 2, sz * 2);
          ctx.strokeStyle = A.rgb('#c8b0ff', a); ctx.lineWidth = 0.04; ctx.strokeRect(-sz, -sz, sz * 2, sz * 2);
          ctx.restore();
          K.add(ctx); K.glow(ctx, '#b48cff', x, y, sz * 2.5, 0.35 * a); K.norm(ctx);
        }
        if (life < 0) { K.norm(ctx); return; }
        // ---------- the galaxy, lying under your feet ----------
        const form = K.ease((life - 0.2) / 4.2), ex = 1 - Math.exp(-life * 2.4);
        const ctr = (r) => { const f = Math.pow(Math.min(1, r / RG), 0.8) * 0.85; return [A.lerp(h.x, st.lx, f), A.lerp(h.y, st.ly, f)]; };
        const P = (r, th) => { const [cx, cy] = ctr(r); return [cx + Math.cos(th) * r, BY(cy + Math.sin(th) * r, h.z)]; };
        const sA = form * (1 - col);
        // core and arms of light
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        K.glow(ctx, '#ffe6c0', 0, 0, 3.6 * (0.4 + 0.6 * sA) * (1 - col * 0.7), 1);
        K.glow(ctx, '#ffffff', 0, 0, 1.4 * (0.4 + 0.6 * sA) * (1 - col * 0.7), 0.8);
        K.glow(ctx, '#b48cff', 0, 0, RG * 0.9 * sA + 0.5, 0.35 * sA);
        ctx.restore();
        for (const n of NEB) {
          const r = n.r * (1 - col), th = n.th + rotAt(n.r, life) + col * 4, [x, y] = P(r, th);
          ctx.save(); ctx.translate(x, y); ctx.scale(1, S); K.glow(ctx, n.c, 0, 0, n.s * 1.6, 0.5 * sA); ctx.restore();
        }
        // stars: flung out by the bang, gathered into arms, wound in at the end
        for (const s of STARS) {
          const r = s.r * ex * (1 + 0.5 * (1 - form)) * (1 - col * 0.98);
          const th = A.lerp(s.th0, s.th, form) + rotAt(s.r, life) + col * col * 5;
          const [x, y] = P(r, th);
          const c = col > 0 ? A.mix(s.col, '#ff5a3a', col) : s.col;
          const al = Math.min(1, life * 2) * (0.65 + 0.35 * Math.sin(t * 3 + s.ph));
          if (s.big) { K.glow(ctx, s.col, x, y, 0.42 + s.s * 2, al * 0.85); }
          ctx.fillStyle = A.rgb(c, al);
          const ss = s.s * (1 + 0.5 * form);
          ctx.fillRect(x - ss, y - ss * 0.8, ss * 2, ss * 1.6);
        }
        // a comet across it
        if (st.com) {
          const c = st.com, k = c.t, a = c.a;
          const ax = Math.cos(a) * RG, ay = Math.sin(a) * RG;
          const x0 = h.x - ax, y0 = h.y - ay;
          const px = A.lerp(x0, h.x + ax * 0.6 + ay * 0.5, k), py = A.lerp(y0, h.y + ay * 0.6 - ax * 0.5, k);
          const tx = px - (ax * 1.6 + ay * 0.5) * 0.18, ty = py - (ay * 1.6 - ax * 0.5) * 0.18;
          const g = ctx.createLinearGradient(px, BY(py, h.z), tx, BY(ty, h.z));
          g.addColorStop(0, 'rgba(220,250,255,0.9)'); g.addColorStop(1, 'rgba(90,216,255,0)');
          ctx.strokeStyle = g; ctx.lineWidth = 0.12;
          ctx.beginPath(); ctx.moveTo(px, BY(py, h.z)); ctx.lineTo(tx, BY(ty, h.z)); ctx.stroke();
          K.glow(ctx, '#5ad8ff', px, BY(py, h.z), 0.5, 0.9);
        }
        K.norm(ctx);
        // dust lanes along the arms
        ctx.strokeStyle = A.rgb('#07051a', 0.45 * sA); ctx.lineWidth = 0.28; ctx.lineCap = 'round';
        for (let arm = 0; arm < 2; arm++) {
          ctx.beginPath();
          for (let k = 0; k <= 36; k++) {
            const r0 = 0.6 + k * 0.22, r = r0 * (1 - col), th = arm * Math.PI + Math.log(r0 / 0.3) * 1.15 - 0.32 + rotAt(r0, life) + col * col * 5;
            const [x, y] = P(r, th); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          }
          ctx.stroke();
        }
        ctx.lineCap = 'butt';
      },
      back(ctx, I, h) { drawSky(ctx, I, h, false); },
      front(ctx, I, h) { drawSky(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st, ct = st.ct, t = I.t, cx = h.x, cy = BY(h.y, h.z + 2.2);
        if (ct < TB) {
          // before time: one point at your heart, and everything leaning towards it
          const k = ct / TB;
          const g = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, 14 - k * 6);
          g.addColorStop(0, 'rgba(6,4,16,0)'); g.addColorStop(0.3, 'rgba(6,4,16,' + 0.5 * k + ')'); g.addColorStop(1, 'rgba(6,4,16,0)');
          ctx.fillStyle = g; ctx.fillRect(cx - 15, cy - 15, 30, 30);
          K.add(ctx);
          ctx.strokeStyle = 'rgba(220,210,255,0.4)'; ctx.lineWidth = 0.035;
          for (let i = 0; i < 16; i++) {
            const a = A.hash(i * 3 + Math.floor(ct * 5)) * TAU, r0 = 3 + ((ct * 5 + i * 0.3) % 1) * 7;
            ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r0 * 0.6, cy + Math.sin(a) * r0 * 0.6); ctx.stroke();
          }
          K.glow(ctx, '#ffffff', cx, cy, 0.5 + k * 0.6, 0.6 + 0.4 * Math.sin(t * (10 + k * 30)));
          ctx.fillStyle = '#ffffff'; K.flare(ctx, cx, cy, 0.4 + k * 1.2, 0.07, 0); ctx.fill();
          K.norm(ctx);
        }
        if (st.flash > 0) {
          // the bang
          const k = 1 - st.flash;
          K.add(ctx);
          K.glow(ctx, '#ffffff', cx, cy, 3 + k * 18, st.flash);
          K.glow(ctx, '#e0d0ff', cx, cy, 8 + k * 26, st.flash * 0.55);
          ctx.save(); K.ground(ctx, h.x, h.y, h.z);
          for (let i = 0; i < 3; i++) { ctx.strokeStyle = A.rgb(['#ffffff', '#b48cff', '#5ad8ff'][i], st.flash * 0.8); ctx.lineWidth = 0.4 - i * 0.1; ctx.beginPath(); ctx.arc(0, 0, Math.max(0.05, 1 + k * 30 - i * 0.6), 0, TAU); ctx.stroke(); }
          ctx.restore();
          K.norm(ctx);
        }
        if (st.collapse > 0) {
          // everything falls back in
          const c = st.collapse;
          K.add(ctx);
          ctx.lineWidth = 0.04;
          for (let i = 0; i < 26; i++) {
            const a = (i / 26) * TAU + A.hash(i) * 0.3, f = (t * (0.8 + c * 2) + A.hash(i * 7)) % 1, r0 = 16 * (1 - f) + 1;
            ctx.strokeStyle = A.rgb(i % 2 ? '#ff8a5a' : '#b48cff', 0.5 * c * f);
            ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.6); ctx.lineTo(cx + Math.cos(a) * r0 * 0.8, cy + Math.sin(a) * r0 * 0.8 * 0.6); ctx.stroke();
          }
          K.glow(ctx, '#ffd0c0', cx, cy, 0.6 + c * 1.6, c * 0.9);
          K.norm(ctx);
        }
      },
    };
    // planets forming and circling you at chest height
    function drawSky(ctx, I, h, front) {
      const st = I.st, life = st.life, col = st.collapse, t = I.t;
      if (life < 0) return;
      for (const p of PLANETS) {
        const age = life - p.born;
        if (age < -1.5) continue;
        const a = t * p.sp * 0.6 + p.born, r = p.r * (1 - col);
        const x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r, z = h.z + p.z * (1 - col * 0.5);
        if ((y >= h.y) !== front) continue;
        const sx = x, sy = BY(y, z);
        if (age < 0) {
          // dust gathering into a ball
          const k = 1 + age / 1.5;
          K.add(ctx);
          for (let i = 0; i < 14; i++) { const aa = i * 2.4 + t * 3, rr = (1 - k) * 1.4 + 0.15; ctx.fillStyle = A.rgb(p.c[0], 0.8 * k); ctx.fillRect(sx + Math.cos(aa) * rr - 0.03, sy + Math.sin(aa) * rr * 0.6 - 0.03, 0.06, 0.06); }
          K.glow(ctx, p.c[1], sx, sy, 0.6 * k, 0.6 * k);
          K.norm(ctx);
          continue;
        }
        const s = p.s * Math.min(1, 0.4 + age * 1.5) * (1 - col * 0.7);
        ctx.save(); ctx.translate(0, 0);
        K.add(ctx); K.glow(ctx, p.c[1], sx, sy, s * 3, 0.45); K.norm(ctx);
        if (p.ring) { ctx.strokeStyle = A.rgb(p.c[0], 0.55); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.ellipse(sx, sy, s * 1.9, s * 0.55, -0.25, Math.PI, TAU); ctx.stroke(); }
        const g = ctx.createRadialGradient(sx - s * 0.35, sy - s * 0.4, s * 0.1, sx, sy, s);
        g.addColorStop(0, p.c[0]); g.addColorStop(0.55, p.c[1]); g.addColorStop(1, p.c[2]);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, s, 0, TAU); ctx.fill();
        // bands
        ctx.save(); ctx.beginPath(); ctx.arc(sx, sy, s, 0, TAU); ctx.clip();
        ctx.strokeStyle = A.rgb(p.c[2], 0.3); ctx.lineWidth = s * 0.12;
        for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(sx, sy + i * s * 0.4 + Math.sin(t + i) * s * 0.05, s * 1.1, s * 0.18, 0, 0, TAU); ctx.stroke(); }
        ctx.restore();
        if (p.ring) { ctx.strokeStyle = A.rgb(p.c[0], 0.85); ctx.lineWidth = 0.07; ctx.beginPath(); ctx.ellipse(sx, sy, s * 1.9, s * 0.55, -0.25, 0, Math.PI); ctx.stroke(); }
        if (p.moon) { const ma = t * 2.2; ctx.fillStyle = '#f0e8ff'; ctx.beginPath(); ctx.arc(sx + Math.cos(ma) * s * 1.8, sy + Math.sin(ma) * s * 0.6, s * 0.22, 0, TAU); ctx.fill(); }
        if (age < 0.4) { K.add(ctx); K.glow(ctx, '#ffffff', sx, sy, s * 4, (0.4 - age) * 2); K.norm(ctx); }
        ctx.restore();
      }
      // a thin orbit line for each, in the plane of your chest
      if (!front) return;
    }
  }
  // =====================================================================
  // EMPYREAN — a rose window of the highest heaven, and a floor of cloud
  // =====================================================================
  {
    const WZ = 6.8, WY = -2.8, WR = 4.3;
    const GLASS = ['#ffc040', '#fff0b8', '#ff9a86', '#ffc040', '#96c0ff', '#fff0b8'];
    // the colours the window throws on the cloud: deeper than the glass looks
    const JEWEL = ['#ff5a6e', '#ffc848', '#5a86ff', '#ffc848', '#ff8a4a', '#7a6aff'];
    // a nave of light round you: pillars, and pointed arches between them
    const NP = 8, PR = 7.4, PH = 8.2, AH = 2.4;
    const PIL = [];
    for (let k = 0; k < NP; k++) { const a = Math.PI / NP + (k / NP) * TAU; PIL.push({ x: Math.cos(a) * PR, y: Math.sin(a) * PR * 0.82 }); }
    const PUFFS = [];
    { const rr = K.rng(91); for (let i = 0; i < 30; i++) PUFFS.push({ a: (i / 30) * TAU + rr() * 0.2, r: 2.0 + rr() * 2.8, s: 0.55 + rr() * 0.6, z: rr() * 0.3 }); }
    SIG.empyrean = {
      plateZ: 21.4,
      view: { k: 0.48, y: -5.4 },
      init(I, st) { st.m = 0; st.calm = 0; st.still = 0; st.toll = 2.5; st.rings = []; st.fl = 0; },
      tint() { return { c: [255, 246, 224], k: 0.5, e: 0.42 }; },
      light() { return { r: 14, c: '#ffe6a0', f: 1 }; },
      update(I, dt, h) {
        const st = I.st;
        st.c = [h.x, BY(h.y + WY, h.z + WZ)];
        st.still = h.moving > 0.12 ? 0 : st.still + dt;
        st.calm = st.still > 0.1 || st.calm < 0.82 ? Math.min(1, st.calm + dt * 1.6) : Math.max(0.82, st.calm - dt * 1.2);
        // the bell: a ring of gold across the ground, and the window flares
        st.toll -= dt; st.fl = Math.max(0, st.fl - dt * 1.4);
        if (st.toll <= 0) { st.toll = 6.5; st.rings.push({ age: 0 }); st.fl = 1; }
        for (const r of st.rings) r.age += dt;
        st.rings = st.rings.filter((r) => r.age < 2.2);
        st.m += dt * 10 * I.q;
        while (st.m > 1) {
          st.m -= 1;
          const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 5;
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.7, z: h.z + A.rnd(0.2, 1), vz: A.rnd(0.5, 1.1), life: A.rnd(2.5, 4), sz: A.rnd(0.04, 0.08), add: 1, post: 1, fin: 0.6, draw: moteDraw });
        }
      },
      ground(ctx, I, h) {
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 8.6);
        g.addColorStop(0, 'rgba(255,255,255,0.8)'); g.addColorStop(0.75, 'rgba(244,246,255,0.62)'); g.addColorStop(1, 'rgba(240,244,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 8.6, 0, TAU); ctx.fill();
        K.add(ctx); K.glow(ctx, '#ffe6a0', 0, -1.5, 6, 0.3); K.norm(ctx);
        ctx.restore();
        // the rose window, thrown down on the cloud in coloured light
        const t = I.t, st = I.st, vis = 0.45 + 0.55 * st.calm;
        ctx.save(); K.ground(ctx, h.x, h.y + 0.3, h.z); ctx.scale(1.95, 1.95); ctx.rotate(t * 0.03);
        ctx.globalCompositeOperation = 'multiply';
        for (let k = 0; k < 12; k++) {
          ctx.save(); ctx.rotate((k / 12) * TAU); lancet(ctx);
          ctx.globalAlpha = 0.62 * vis; ctx.fillStyle = JEWEL[k % JEWEL.length]; ctx.fill();
          ctx.restore();
        }
        ctx.rotate(-t * 0.08);
        for (let k = 0; k < 6; k++) {
          ctx.save(); ctx.rotate((k / 6) * TAU);
          ctx.beginPath(); ctx.moveTo(0.98, 0); ctx.bezierCurveTo(1.2, -0.95, 2.05, -0.75, 2.08, 0); ctx.bezierCurveTo(2.05, 0.75, 1.2, 0.95, 0.98, 0); ctx.closePath();
          ctx.globalAlpha = 0.42 * vis; ctx.fillStyle = k % 2 ? '#ffb030' : '#6a9aff'; ctx.fill();
          ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'lighter';
        K.glow(ctx, '#fff0c0', 0, 0, 1.6, 0.4 * vis);
        ctx.restore();
        // the bell's rings
        ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx);
        for (const r of st.rings) {
          const k = r.age / 2.2, rr = 1 + K.ease(k) * 15;
          ctx.strokeStyle = A.rgb('#ffd890', (1 - k) * 0.6); ctx.lineWidth = 0.5 * (1 - k) + 0.05;
          ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke();
          ctx.strokeStyle = A.rgb('#ffffff', (1 - k) * 0.7); ctx.lineWidth = 0.08;
          ctx.beginPath(); ctx.arc(0, 0, rr - 0.3, 0, TAU); ctx.stroke();
        }
        K.norm(ctx); ctx.restore();
      },
      back(ctx, I, h) {
        nave(ctx, I, h, false);
        drawWindow(ctx, I, I.st.c);
        if (I.st.fl > 0) { K.add(ctx); K.glow(ctx, '#fff4d0', I.st.c[0], I.st.c[1], WR * 2.4, 0.5 * I.st.fl); K.norm(ctx); }
        clouds(ctx, I, h, false);
      },
      front(ctx, I, h) { clouds(ctx, I, h, true); nave(ctx, I, h, true); },
      post(ctx, I, h) {
        // light falling from the window, through the air, to the cloud floor
        const [cx, cy] = I.st.c, t = I.t, fy = BY(h.y, h.z);
        K.add(ctx);
        for (let k = 0; k < 7; k++) {
          const a = Math.PI * (0.22 + k * 0.093), ox = Math.cos(a) * WR * 0.55, oy = Math.sin(a) * WR * 0.55;
          const x0 = cx + ox, y0 = cy + oy, x1 = h.x + (k - 3) * 2.6, y1 = fy + 3.2 + Math.abs(k - 3) * 0.4;
          const al = 0.1 + 0.06 * Math.sin(t * 0.9 + k * 1.7);
          const g = ctx.createLinearGradient(x0, y0, x1, y1);
          g.addColorStop(0, A.rgb('#fff0c0', al * 1.6)); g.addColorStop(1, A.rgb('#fff0c0', 0));
          ctx.fillStyle = g;
          const w0 = 0.32, w1 = 1.3;
          ctx.beginPath(); ctx.moveTo(x0 - w0, y0); ctx.lineTo(x1 - w1, y1); ctx.lineTo(x1 + w1, y1); ctx.lineTo(x0 + w0, y0); ctx.closePath(); ctx.fill();
        }
        K.glow(ctx, '#fff6d8', cx, cy, WR * 0.5, 0.35);
        K.norm(ctx);
      },
    };
    // pillars rise out of the cloud while you stand still; arches spring between them once they're up
    function nave(ctx, I, h, front) {
      const st = I.st, t = I.t, z0 = h.z;
      const hgt = (k) => PH * K.ease(cl(st.calm * 1.6 - (k % 4) * 0.12)) , up = (k) => hgt(k) / PH;
      for (let k = 0; k < NP; k++) {
        const p = PIL[k];
        if ((p.y >= 0) !== front) continue;
        const u = up(k);
        if (u < 0.02) continue;
        const x = h.x + p.x, yb = BY(h.y + p.y, z0), yt = BY(h.y + p.y, z0 + hgt(k)), w = 0.5;
        const al = front ? 0.42 : 0.82;
        const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
        g.addColorStop(0, A.rgb('#c8b088', al)); g.addColorStop(0.4, A.rgb('#fff8e8', al)); g.addColorStop(1, A.rgb('#b89c70', al));
        ctx.fillStyle = g; ctx.fillRect(x - w, yt, w * 2, yb - yt);
        ctx.strokeStyle = A.rgb('#8a7040', al * 0.6); ctx.lineWidth = 0.025;
        for (const fx of [-0.24, -0.08, 0.08, 0.24]) { ctx.beginPath(); ctx.moveTo(x + fx, yt + 0.3); ctx.lineTo(x + fx, yb - 0.25); ctx.stroke(); }
        ctx.fillStyle = A.rgb('#e8cf8a', al + 0.2); ctx.fillRect(x - w - 0.1, yt - 0.14, w * 2 + 0.2, 0.22); ctx.fillRect(x - w - 0.08, yb - 0.2, w * 2 + 0.16, 0.2);
        K.add(ctx); ctx.fillStyle = A.rgb('#ffe6a0', 0.25 * u); ctx.fillRect(x - 0.05, yt, 0.1, yb - yt); K.glow(ctx, '#ffe6a0', x, yt, 0.9, 0.4 * u); K.norm(ctx);
      }
      // arches between neighbours, once both are standing
      ctx.lineCap = 'round';
      for (let k = 0; k < NP; k++) {
        const a = PIL[k], b = PIL[(k + 1) % NP], u = Math.min(up(k), up(k + 1));
        if (u < 0.9 || ((a.y + b.y) / 2 >= 0) !== front) continue;
        const ka = cl((u - 0.9) / 0.1), za = z0 + PH;
        const pts = [];
        for (let i = 0; i <= 16; i++) { const s = i / 16, e = Math.pow(1 - Math.abs(2 * s - 1), 0.55); pts.push([h.x + A.lerp(a.x, b.x, s), BY(h.y + A.lerp(a.y, b.y, s), za + AH * e)]); }
        const line = () => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); };
        line(); ctx.strokeStyle = A.rgb('#efe2c2', (front ? 0.45 : 0.85) * ka); ctx.lineWidth = 0.42; ctx.stroke();
        line(); ctx.strokeStyle = A.rgb('#a08850', (front ? 0.3 : 0.6) * ka); ctx.lineWidth = 0.05; ctx.stroke();
        K.add(ctx); line(); ctx.strokeStyle = A.rgb('#ffd890', 0.6 * ka); ctx.lineWidth = 0.12; ctx.stroke(); K.norm(ctx);
        // a little light at the keystone
        const top = pts[8]; K.add(ctx); K.glow(ctx, '#fff0c0', top[0], top[1], 0.6, 0.5 * ka * (0.7 + 0.3 * Math.sin(t * 2 + k))); K.norm(ctx);
      }
      ctx.lineCap = 'butt';
    }
    function lancet(ctx) {
      ctx.beginPath(); ctx.moveTo(2.38, -0.5); ctx.lineTo(3.35, -0.74); ctx.quadraticCurveTo(3.72, -0.66, 3.9, 0); ctx.quadraticCurveTo(3.72, 0.66, 3.35, 0.74); ctx.lineTo(2.38, 0.5); ctx.quadraticCurveTo(2.3, 0, 2.38, -0.5); ctx.closePath();
    }
    function drawWindow(ctx, I, c) {
      const t = I.t, [cx, cy] = c;
      ctx.save(); ctx.translate(cx, cy);
      K.add(ctx); K.glow(ctx, '#ffe6a0', 0, 0, WR * 1.7, 0.45); K.norm(ctx);
      // stone tracery ring
      ctx.fillStyle = '#efe2c2'; ctx.strokeStyle = '#8a7040'; ctx.lineWidth = 0.05;
      ctx.beginPath(); ctx.arc(0, 0, WR, 0, TAU); ctx.arc(0, 0, WR - 0.36, 0, TAU, true); ctx.fill('evenodd'); ctx.stroke();
      for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * (WR - 0.18), Math.sin(a) * (WR - 0.18), 0.09, 0, TAU); ctx.fillStyle = '#c8a860'; ctx.fill(); }
      // backing so the glass reads against bright ground
      ctx.fillStyle = '#3a2a14'; ctx.beginPath(); ctx.arc(0, 0, WR - 0.36, 0, TAU); ctx.fill();
      // outer lancets
      const ro = t * 0.03;
      for (let k = 0; k < 12; k++) {
        const a = ro + (k / 12) * TAU;
        ctx.save(); ctx.rotate(a);
        lancet(ctx);
        const g = ctx.createLinearGradient(2.3, 0, 3.9, 0);
        const gc = GLASS[k % GLASS.length];
        g.addColorStop(0, A.rgb(A.mul(A.hex(gc), 0.75))); g.addColorStop(0.6, gc); g.addColorStop(1, '#fffaf0');
        ctx.fillStyle = g; ctx.fill();
        // light wave running outward through the glass
        const wave = Math.pow(Math.max(0, Math.sin(t * 1.1 - k * 0.52)), 3);
        if (wave > 0.02) { K.add(ctx); ctx.fillStyle = A.rgb('#ffffff', wave * 0.45); ctx.fill(); K.norm(ctx); }
        ctx.strokeStyle = '#5a4018'; ctx.lineWidth = 0.07; ctx.stroke();
        ctx.lineWidth = 0.04;
        ctx.beginPath(); ctx.moveTo(2.36, 0); ctx.lineTo(3.3, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(2.85, -0.62); ctx.lineTo(2.85, 0.62); ctx.stroke();
        ctx.beginPath(); ctx.arc(3.52, 0, 0.17, 0, TAU); ctx.fillStyle = '#fff6d8'; ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      // inner stone band
      ctx.fillStyle = '#efe2c2'; ctx.strokeStyle = '#8a7040'; ctx.lineWidth = 0.04;
      ctx.beginPath(); ctx.arc(0, 0, 2.32, 0, TAU); ctx.arc(0, 0, 2.12, 0, TAU, true); ctx.fill('evenodd'); ctx.stroke();
      // inner rose of six petals, turning the other way
      const ri = -t * 0.05;
      for (let k = 0; k < 6; k++) {
        ctx.save(); ctx.rotate(ri + (k / 6) * TAU);
        ctx.beginPath(); ctx.moveTo(0.98, 0); ctx.bezierCurveTo(1.2, -0.95, 2.05, -0.75, 2.08, 0); ctx.bezierCurveTo(2.05, 0.75, 1.2, 0.95, 0.98, 0); ctx.closePath();
        const g = ctx.createRadialGradient(1.6, 0, 0.1, 1.6, 0, 0.9);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, k % 2 ? '#ffe08a' : '#c8e0ff'); g.addColorStop(1, '#c89030');
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = '#5a4018'; ctx.lineWidth = 0.06; ctx.stroke();
        ctx.restore();
      }
      // the centre: a sun of eight points
      ctx.fillStyle = '#efe2c2'; ctx.beginPath(); ctx.arc(0, 0, 0.95, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8a7040'; ctx.stroke();
      const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.8);
      cg.addColorStop(0, '#ffffff'); cg.addColorStop(1, '#ffd06a');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, 0.8, 0, TAU); ctx.fill();
      ctx.fillStyle = '#c88a20';
      ctx.beginPath();
      for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU + t * 0.1, r = k % 2 ? 0.3 : 0.74; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 0.22, 0, TAU); ctx.fill();
      ctx.restore();
    }
    function clouds(ctx, I, h, front) {
      const t = I.t;
      for (const p of PUFFS) {
        const a = p.a + t * 0.04, y = Math.sin(a) * p.r * 0.8;
        if ((y >= 0) !== front) continue;
        const x = h.x + Math.cos(a) * p.r, by = BY(h.y + y, h.z + p.z + 0.25);
        const s = p.s;
        ctx.fillStyle = 'rgba(200,208,232,0.9)';
        ctx.beginPath(); ctx.ellipse(x, by + s * 0.25, s * 1.25, s * 0.35, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.96)';
        ctx.beginPath(); ctx.arc(x - s * 0.55, by, s * 0.55, 0, TAU); ctx.arc(x + s * 0.5, by + s * 0.05, s * 0.5, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(x, by - s * 0.25, s * 0.68, 0, TAU); ctx.fill();
        K.add(ctx); K.glow(ctx, '#ffe6a0', x, by - s * 0.3, s * 1.1, 0.18); K.norm(ctx);
      }
    }
    function moteDraw(ctx, p, bx, by, a) { K.glow(ctx, '#ffe6a0', bx, by, p.sz * 6, a * 0.7); ctx.fillStyle = A.rgb('#ffffff', a); ctx.fillRect(bx - p.sz * 0.5, by - p.sz * 0.5, p.sz, p.sz); }
  }
})();
