'use strict';
/* Aurafall — hand-built Uncommon signatures: Cinder, Frostbite, Quartz, Firefly, Gilded, Thornveil,
   Riptide, Copperwire, Ashfall, Lumen, Verdant, Volt, Zephyr, Drizzle, Snowglobe, Dune. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const yawOf = (h) => (h.yaw === undefined ? Math.PI / 2 : h.yaw);
  const bodyPt = (h, f, r, z) => { const y = yawOf(h), fx = Math.cos(y), fy = Math.sin(y), rx = Math.sin(y), ry = -Math.cos(y); return [h.x + fx * f + rx * r, BY(h.y + fy * f + ry * r, h.z + z), h.y + fy * f + ry * r]; };
  const facing = (h) => Math.sin(yawOf(h)) >= 0;
  const flare4 = (ctx, x, y, r, col) => { ctx.fillStyle = col; K.flare(ctx, x, y, r, 0.18, 0); ctx.fill(); };
  const disc = (ctx, h, r, inner, outer, ox = 0, oy = 0) => { ctx.save(); K.ground(ctx, h.x + ox, h.y + oy, h.z); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, inner); g.addColorStop(1, outer); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore(); };
  const leafShape = (ctx, x, y, r, s, fill, line) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s * 0.7, s, 0); ctx.quadraticCurveTo(0, s * 0.7, -s, 0); ctx.fill(); if (line) { ctx.strokeStyle = line; ctx.lineWidth = 0.02; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-s * 0.9, 0); ctx.lineTo(s * 0.9, 0); ctx.stroke(); } ctx.restore(); };

  // CINDER — seven hot coals roll round you in a slow lazy circle, cracked and glowing, heat wobbling
  // the air above them and leaving a scorched track on the ground.
  {
    const N = 7, R = 2.0;
    const coal = (I, i) => I.t * 0.35 + (i / N) * TAU;
    function coals(ctx, I, h, front) {
      const t = I.t;
      for (let i = 0; i < N; i++) {
        const a = coal(I, i); if ((Math.sin(a) > 0) !== front) continue;
        const x = h.x + Math.cos(a) * R, y = BY(h.y + Math.sin(a) * R, h.z) - 0.15, s = 0.24 + 0.05 * (i % 3), k = 0.6 + 0.4 * Math.sin(t * 3 + i * 1.9);
        K.add(ctx); K.glow(ctx, '#ff6a2a', x, y, 0.8, 0.5 * k); K.norm(ctx);
        ctx.fillStyle = '#2a1a16'; ctx.strokeStyle = '#120a08'; ctx.lineWidth = 0.03; ctx.beginPath();
        for (let j = 0; j < 6; j++) { const b = (j / 6) * TAU + i + t * 0.6, r = s * (0.8 + 0.3 * A.hash(i * 7 + j)); j ? ctx.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r * 0.75) : ctx.moveTo(x + Math.cos(b) * r, y + Math.sin(b) * r * 0.75); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = A.rgb(A.mix([200, 50, 10], [255, 200, 90], k), 1); ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(x - s * 0.5, y - s * 0.1); ctx.lineTo(x, y + s * 0.15); ctx.lineTo(x + s * 0.45, y - s * 0.2); ctx.moveTo(x, y + s * 0.15); ctx.lineTo(x + s * 0.05, y + s * 0.5); ctx.stroke();
        ctx.strokeStyle = A.rgb('#c2401c', 0.35); ctx.lineWidth = 0.03; ctx.beginPath(); for (let w = 0; w < 2; w++) { const wx = x + (w - 0.5) * 0.18; ctx.moveTo(wx, y - 0.3); for (let q = 1; q <= 4; q++) ctx.lineTo(wx + Math.sin(t * 6 + q + w + i) * 0.05, y - 0.3 - q * 0.15); } ctx.stroke();
      }
    }
    SIG.cinder = {
      tint() { return { c: [255, 205, 170], k: 0.18, e: 0.08 }; },
      light(I) { return { r: 7, c: '#ff6a2a', f: 0.45 + 0.08 * Math.sin(I.t * 3) }; },
      update(I, dt, h) { const st = I.st; st.es = (st.es || 0) + dt * 8; while (st.es > 1) { st.es -= 1; const a = coal(I, (Math.random() * N) | 0); I.add({ x: h.x + Math.cos(a) * R, y: h.y + Math.sin(a) * R, z: h.z + 0.3, vz: A.rnd(0.8, 1.5), vx: A.rnd(-0.3, 0.3), life: 1.6, add: 1, draw: (c, p, bx, by, al) => { c.fillStyle = A.rgb(al > 0.5 ? '#ffc06a' : '#ff6a2a', al); c.fillRect(bx - 0.05, by - 0.05, 0.1, 0.1); } }); } },
      ground(ctx, I, h) {
        const t = I.t;
        disc(ctx, h, 2.8, 'rgba(255,120,60,0.3)', 'rgba(255,120,60,0)');
        ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.lineCap = 'round';
        for (let i = 0; i < N; i++) { const a = coal(I, i); ctx.strokeStyle = 'rgba(40,24,20,0.45)'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.arc(0, 0, R, a - 0.55, a); ctx.stroke(); ctx.strokeStyle = 'rgba(255,106,42,0.5)'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(0, 0, R, a - 0.2, a); ctx.stroke(); }
        ctx.lineCap = 'butt'; ctx.restore();
      },
      back(ctx, I, h) { coals(ctx, I, h, false); },
      front(ctx, I, h) { coals(ctx, I, h, true); },
    };
  }

  // FROSTBITE — icicles have grown off your shoulders and arms, dripping, your breath comes out in
  // white puffs, and snowflakes settle round you on a frosty patch.
  {
    const ICE = [[0, 0.78, 2.95, 0.5], [0, 0.95, 2.3, 0.38], [0, 0.92, 1.7, 0.3], [0, -0.78, 2.95, 0.46], [0, -0.95, 2.4, 0.34], [0, -0.92, 1.8, 0.28], [0.1, 0.3, 4.3, 0.26], [0.1, -0.3, 4.3, 0.3]];
    function icicles(ctx, I, h) {
      const t = I.t;
      for (let i = 0; i < ICE.length; i++) {
        const [f, r, z, L] = ICE[i], [x, y] = bodyPt(h, f, r, z);
        for (let k = 0; k < 3; k++) { const ox = (k - 1) * 0.11, l = L * [0.7, 1, 0.55][k]; ctx.fillStyle = 'rgba(210,240,255,0.95)'; ctx.strokeStyle = '#3a88c8'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(x + ox - 0.06, y); ctx.lineTo(x + ox, y + l); ctx.lineTo(x + ox + 0.06, y); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(x - 0.02, y + 0.03); ctx.lineTo(x - 0.01, y + L * 0.6); ctx.stroke();
        const u = (t * 0.6 + i * 0.37) % 1; if (u < 0.35) { ctx.fillStyle = '#bfe8ff'; ctx.beginPath(); ctx.arc(x, y + L + u * 1.2, 0.04, 0, TAU); ctx.fill(); }
      }
    }
    function flake(ctx, p, bx, by, a) { ctx.strokeStyle = A.rgb('#ffffff', a); ctx.lineWidth = 0.03; ctx.beginPath(); for (let k = 0; k < 3; k++) { const b = p.rot + (k / 3) * Math.PI; ctx.moveTo(bx - Math.cos(b) * 0.12, by - Math.sin(b) * 0.12); ctx.lineTo(bx + Math.cos(b) * 0.12, by + Math.sin(b) * 0.12); } ctx.stroke(); ctx.strokeStyle = A.rgb('#5ab8ff', a * 0.6); ctx.lineWidth = 0.012; ctx.stroke(); }
    SIG.frostbite = {
      init(I, st) { st.br = 0; },
      tint() { return { c: [215, 238, 255], k: 0.3, e: 0.08 }; },
      light() { return { r: 7, c: '#a8e6ff', f: 0.45 }; },
      update(I, dt, h) {
        const st = I.st; st.fs = (st.fs || 0) + dt * 6; while (st.fs > 1) { st.fs -= 1; I.add({ x: h.x + A.rnd(-2.6, 2.6), y: h.y + A.rnd(-2.4, 2), z: h.z + A.rnd(3.5, 5.5), vz: -A.rnd(0.5, 0.8), vx: A.rnd(-0.2, 0.2), vr: A.rnd(-1, 1), life: 5, draw: flake }); }
        st.br += dt; if (st.br > 1.7) { st.br = 0; const y = yawOf(h), fx = Math.cos(y), fy = Math.sin(y); for (let k = 0; k < 3; k++) I.add({ x: h.x + fx * 0.6, y: h.y + fy * 0.6, z: h.z + 3.6, vx: fx * (0.7 + k * 0.2), vy: fy * (0.7 + k * 0.2), vz: 0.15, drag: 1.2, life: 1.6, k, draw: (c, p, bx, by, al) => { c.fillStyle = A.rgb('#ffffff', al * 0.7); c.strokeStyle = A.rgb('#8ab8e0', al * 0.6); c.lineWidth = 0.02; c.beginPath(); c.arc(bx, by, 0.12 + p.age * 0.25, 0, TAU); c.fill(); c.stroke(); } }); }
      },
      ground(ctx, I, h) {
        disc(ctx, h, 2.4, 'rgba(200,236,255,0.55)', 'rgba(200,236,255,0)');
        ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.strokeStyle = 'rgba(90,160,220,0.6)'; ctx.lineWidth = 0.03; ctx.beginPath();
        for (let i = 0; i < 7; i++) { const a = A.hash(i * 3) * TAU, r = 0.9 + A.hash(i * 5) * 1.3, x = Math.cos(a) * r, y = Math.sin(a) * r; for (let k = 0; k < 3; k++) { const b = (k / 3) * Math.PI + i; ctx.moveTo(x - Math.cos(b) * 0.2, y - Math.sin(b) * 0.2); ctx.lineTo(x + Math.cos(b) * 0.2, y + Math.sin(b) * 0.2); } }
        ctx.stroke(); ctx.restore();
      },
      front(ctx, I, h) { icicles(ctx, I, h); },
    };
  }

  // QUARTZ — four clear crystal points turn round you, and they hum: each in turn sends out rings of
  // sound, one after another, like a chord being played up and down.
  {
    function shard(ctx, x, y, s, rot, lit) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      const pts = [[0, -1.0], [0.28, -0.6], [0.28, 0.55], [0, 0.75], [-0.28, 0.55], [-0.28, -0.6]];
      ctx.fillStyle = 'rgba(236,214,255,0.8)'; ctx.strokeStyle = '#7a5ac8'; ctx.lineWidth = 0.035 / s;
      ctx.scale(s, s); ctx.beginPath(); pts.forEach(([px, py], k) => (k ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(196,154,255,0.5)'; ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0.28, -0.6); ctx.lineTo(0.28, 0.55); ctx.lineTo(0, 0.75); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(122,90,200,0.6)'; ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0, 0.75); ctx.moveTo(-0.28, -0.6); ctx.lineTo(0.28, -0.6); ctx.stroke();
      ctx.strokeStyle = A.rgb('#ffffff', 0.6 + 0.4 * lit); ctx.lineWidth = 0.05 / s; ctx.beginPath(); ctx.moveTo(-0.16, -0.5); ctx.lineTo(-0.16, 0.4); ctx.stroke();
      ctx.restore();
    }
    function ring(I, i) { const u = ((I.t / 0.55) - i) % 4; return u < 0 ? u + 4 : u; }
    function draw(ctx, I, h, front) {
      const t = I.t;
      for (let i = 0; i < 4; i++) {
        const a = t * 0.7 + (i / 4) * TAU; if ((Math.sin(a) > 0) !== front) continue;
        const x = h.x + Math.cos(a) * 2.0, y = BY(h.y + Math.sin(a) * 1.8, h.z + 2.8 + Math.sin(t * 2 + i) * 0.2), u = ring(I, i), lit = u < 1 ? 1 - u : 0;
        if (u < 1.4) { ctx.lineWidth = 0.04; for (let k = 0; k < 2; k++) { const v = u - k * 0.3; if (v < 0 || v > 1.1) continue; ctx.strokeStyle = A.rgb('#9a6af0', 0.8 * (1 - v / 1.1)); ctx.beginPath(); ctx.ellipse(x, y, 0.4 + v * 1.0, (0.4 + v * 1.0) * 0.7, 0, 0, TAU); ctx.stroke(); } }
        if (lit > 0) { K.add(ctx); K.glow(ctx, '#c49aff', x, y, 1, 0.6 * lit); K.norm(ctx); }
        shard(ctx, x, y, 0.62, Math.sin(t * 1.3 + i) * 0.25 + (lit ? Math.sin(t * 60) * 0.05 * lit : 0), lit);
      }
    }
    SIG.quartz = {
      tint() { return { c: [240, 225, 255], k: 0.18, e: 0.08 }; },
      light() { return { r: 7, c: '#c49aff', f: 0.45 }; },
      ground(ctx, I, h) { const t = I.t; disc(ctx, h, 2.5, 'rgba(196,154,255,0.35)', 'rgba(196,154,255,0)'); ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.strokeStyle = 'rgba(122,90,200,0.5)'; ctx.lineWidth = 0.04; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(0, 0, 1.2 + k * 0.35 + 0.05 * Math.sin(t * 8 + k), 0, TAU); ctx.stroke(); } ctx.restore(); },
      back(ctx, I, h) { draw(ctx, I, h, false); },
      front(ctx, I, h) { draw(ctx, I, h, true); },
    };
  }

  // FIREFLY — a jar of fireflies floats at your side, glowing as they blink inside it, and more of them
  // wander round you in lazy loops: real little bugs, lamps in their tails.
  {
    const FF = []; for (let i = 0; i < 8; i++) FF.push([A.hash(i * 3) * TAU, 1.4 + A.hash(i * 5) * 1.4, 0.6 + A.hash(i * 7) * 2.6, 0.3 + A.hash(i * 9) * 0.4, A.hash(i * 11) * 9]);
    function bug(ctx, x, y, t, ph, dir) {
      const on = Math.max(0, Math.sin(t * 2.2 + ph)) ** 2;
      if (on > 0.05) { K.add(ctx); K.glow(ctx, '#d8ff6a', x - dir * 0.08, y + 0.03, 0.7, 0.8 * on); K.norm(ctx); }
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; const w = Math.abs(Math.sin(t * 30 + ph)) * 0.1; ctx.beginPath(); ctx.ellipse(x + dir * 0.02, y - 0.06, 0.06, w + 0.02, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2a2418'; ctx.beginPath(); ctx.ellipse(x + dir * 0.05, y, 0.07, 0.05, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = A.rgb(A.mix([120, 130, 60], [230, 255, 120], on), 1); ctx.beginPath(); ctx.ellipse(x - dir * 0.07, y + 0.01, 0.07, 0.055, 0, 0, TAU); ctx.fill();
    }
    function jar(ctx, I, h) {
      const t = I.t, [x0, y0] = bodyPt(h, 0.3, -1.1, 1.9), x = x0, y = y0 + Math.sin(t * 1.5) * 0.08, W = 0.42, H = 0.7;
      K.add(ctx); K.glow(ctx, '#d8ff6a', x, y, 1.2, 0.35 + 0.15 * Math.sin(t * 2)); K.norm(ctx);
      ctx.fillStyle = 'rgba(220,245,255,0.35)'; ctx.strokeStyle = '#5a7a8a'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(x - W, y - H * 0.4); ctx.quadraticCurveTo(x - W, y + H * 0.5, x - W * 0.8, y + H * 0.5); ctx.lineTo(x + W * 0.8, y + H * 0.5); ctx.quadraticCurveTo(x + W, y + H * 0.5, x + W, y - H * 0.4); ctx.quadraticCurveTo(x + W, y - H * 0.55, x + W * 0.75, y - H * 0.55); ctx.lineTo(x - W * 0.75, y - H * 0.55); ctx.quadraticCurveTo(x - W, y - H * 0.55, x - W, y - H * 0.4); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 4; i++) bug(ctx, x + Math.sin(t * 0.9 + i * 1.7) * W * 0.55, y + Math.cos(t * 0.7 + i * 2.3) * H * 0.3, t, i * 1.9, i % 2 ? 1 : -1);
      ctx.fillStyle = '#b88a4a'; ctx.strokeStyle = '#5a3a1a'; ctx.fillRect(x - W * 0.8, y - H * 0.72, W * 1.6, 0.18); ctx.strokeRect(x - W * 0.8, y - H * 0.72, W * 1.6, 0.18);
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(x - W * 0.65, y - H * 0.3); ctx.lineTo(x - W * 0.65, y + H * 0.3); ctx.stroke();
    }
    function swarm(ctx, I, h, front) { const t = I.t; for (const [a0, r, z, w, ph] of FF) { const a = a0 + t * w, y = Math.sin(a) * r * 0.8; if ((y > 0) !== front) continue; bug(ctx, h.x + Math.cos(a) * r + Math.sin(t * 1.7 + ph) * 0.3, BY(h.y + y, h.z + z + Math.sin(t * 1.3 + ph) * 0.4), t, ph, -Math.sin(a) > 0 ? 1 : -1); } }
    SIG.firefly = {
      tint() { return { c: [235, 255, 200], k: 0.15, e: 0.06 }; },
      light() { return { r: 7, c: '#d8ff6a', f: 0.45 }; },
      ground(ctx, I, h) { disc(ctx, h, 2.8, 'rgba(154,223,42,0.3)', 'rgba(154,223,42,0)'); },
      back(ctx, I, h) { swarm(ctx, I, h, false); if (!facing(h)) jar(ctx, I, h); },
      front(ctx, I, h) { swarm(ctx, I, h, true); if (facing(h)) jar(ctx, I, h); },
    };
  }

  // GILDED — you've been gold-leafed head to toe, and flakes of the leaf keep peeling off you and
  // fluttering away, flashing as they flip. You stand in an ornate gold frame.
  {
    function leaf(ctx, p, bx, by, a) { const f = Math.cos(p.age * p.fs + p.sw); ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.scale(Math.max(0.12, Math.abs(f)), 1); ctx.fillStyle = A.rgb(f > 0 ? '#ffd04a' : '#c88f12', a); ctx.strokeStyle = A.rgb('#7a5408', a); ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(-0.12, -0.1); ctx.lineTo(0.13, -0.08); ctx.lineTo(0.1, 0.12); ctx.lineTo(-0.11, 0.1); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); if (f > 0.95) flare4(ctx, bx, by, 0.2, A.rgb('#ffffff', a)); }
    SIG.gilded = {
      tint() { return { c: [232, 184, 48], k: 0.85, e: 0.2 }; },
      light() { return { r: 7, c: '#ffd04a', f: 0.5 }; },
      update(I, dt, h) { const st = I.st; st.ls = (st.ls || 0) + dt * 7; while (st.ls > 1) { st.ls -= 1; const a = Math.random() * TAU; I.add({ x: h.x + Math.cos(a) * 0.5, y: h.y + Math.sin(a) * 0.4, z: h.z + A.rnd(0.6, 4), vx: Math.cos(a) * 0.4 + 0.2, vy: Math.sin(a) * 0.3, vz: A.rnd(0.1, 0.5), vr: A.rnd(-2, 2), fs: A.rnd(5, 9), life: 2.4, upd: (p, d) => { p.x += (p.vx + Math.sin(p.age * 3 + p.sw) * 0.3) * d; p.y += p.vy * d; p.z += (p.vz - p.age * 0.35) * d; }, draw: leaf }); } },
      ground(ctx, I, h) {
        const t = I.t;
        disc(ctx, h, 2.6, 'rgba(255,208,74,0.35)', 'rgba(255,208,74,0)');
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.strokeStyle = '#a8740e'; ctx.lineWidth = 0.14; ctx.beginPath(); ctx.arc(0, 0, 2.1, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 0.07; ctx.stroke();
        ctx.strokeStyle = '#c88f12'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(0, 0, 1.8, 0, TAU); ctx.stroke();
        for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, x = Math.cos(a) * 1.95, y = Math.sin(a) * 1.95; ctx.fillStyle = '#ffd04a'; ctx.strokeStyle = '#a8740e'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.arc(x, y, 0.1, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x + Math.cos(a + 1.57) * 0.2, y + Math.sin(a + 1.57) * 0.2, 0.08, a, a + Math.PI * 1.4); ctx.stroke(); }
        const sw = (t * 0.5) % 1; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.arc(0, 0, 2.1, sw * TAU, sw * TAU + 0.5); ctx.stroke();
        ctx.restore();
      },
    };
  }

  // THORNVEIL — brambles have grown up round you in a ring of arches, thorny and leafy with a few
  // red berries. They sway, and sometimes a thorn catches the light.
  {
    const ARC = [[0.2, 1.5, 2.3], [1.75, 1.45, 2.0], [3.3, 1.5, 2.4], [4.8, 1.4, 2.1]];
    function bramble(ctx, I, h, front) {
      const t = I.t;
      for (let j = 0; j < ARC.length; j++) {
        const [a0, span, H] = ARC[j], am = a0 + span / 2; if ((Math.sin(am) > 0) !== front) continue;
        const R = 2.4, P = [];
        for (let k = 0; k <= 16; k++) { const u = k / 16, a = a0 + span * u, z = H * Math.sin(u * Math.PI) + Math.sin(t * 1.2 + j + u * 4) * 0.06; P.push([h.x + Math.cos(a) * R, BY(h.y + Math.sin(a) * R, h.z + z)]); }
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = '#1e4a14'; ctx.lineWidth = 0.16; ctx.beginPath(); P.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
        ctx.strokeStyle = '#5a9a3a'; ctx.lineWidth = 0.07; ctx.stroke();
        for (let k = 1; k < 16; k++) {
          const [x, y] = P[k], [x2, y2] = P[k + 1], dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, s = k % 2 ? 1 : -1;
          ctx.fillStyle = '#c8d8a0'; ctx.strokeStyle = '#2a4a14'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(x - dx * 0.15, y - dy * 0.15); ctx.lineTo(x + nx * 0.2 * s, y + ny * 0.2 * s); ctx.lineTo(x + dx * 0.15, y + dy * 0.15); ctx.closePath(); ctx.fill(); ctx.stroke();
          if (k % 4 === 2) leafShape(ctx, x - nx * 0.2 * s, y - ny * 0.2 * s, Math.atan2(dy, dx) + s * 0.6, 0.2, '#4aa83a', '#1e4a14');
          if (k % 6 === 3) { ctx.fillStyle = '#c8203a'; ctx.strokeStyle = '#5a0a14'; ctx.beginPath(); ctx.arc(x + nx * 0.12, y + ny * 0.12 + 0.1, 0.07, 0, TAU); ctx.arc(x + nx * 0.12 + 0.1, y + ny * 0.12 + 0.12, 0.06, 0, TAU); ctx.fill(); ctx.stroke(); }
          if (Math.max(0, Math.sin(t * 1.5 + k * 1.7 + j * 2)) ** 20 > 0.5) flare4(ctx, x + nx * 0.2 * s, y + ny * 0.2 * s, 0.18, '#ffffff');
        }
        ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
      }
    }
    SIG.thornveil = {
      tint() { return { c: [210, 240, 190], k: 0.15, e: 0.04 }; },
      light() { return { r: 7, c: '#5abf4a', f: 0.4 }; },
      ground(ctx, I, h) { disc(ctx, h, 2.9, 'rgba(90,191,74,0.3)', 'rgba(90,191,74,0)'); ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.strokeStyle = 'rgba(30,74,20,0.5)'; ctx.lineWidth = 0.08; ctx.beginPath(); for (let j = 0; j <= 60; j++) { const a = (j / 60) * TAU, r = 2.4 + 0.12 * Math.sin(a * 9); j ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.stroke(); ctx.restore(); },
      back(ctx, I, h) { bramble(ctx, I, h, false); },
      front(ctx, I, h) { bramble(ctx, I, h, true); },
    };
  }

  // RIPTIDE — two currents of water wrap round you going opposite ways, and where they meet they
  // smash into each other in bursts of foam.
  {
    const CUR = [[1, 1.7, 1.3, '#0d5ab0', '#5ac0ff'], [-1, 2.15, 2.1, '#22a8ff', '#c8f4ff']];
    function stream(ctx, I, h, front) {
      const t = I.t;
      for (const [dir, R, z0, dark, light] of CUR) {
        const a0 = t * 1.6 * dir, segs = [];
        for (let k = 0; k <= 40; k++) { const a = a0 + (k / 40) * TAU * 0.8 * dir, z = z0 + Math.sin(a * 2 + t) * 0.25; segs.push([h.x + Math.cos(a) * R, BY(h.y + Math.sin(a) * R, h.z + z), Math.sin(a), k / 40]); }
        ctx.lineCap = 'round';
        for (let k = 0; k < 40; k++) { const p = segs[k], q = segs[k + 1]; if (((p[2] + q[2]) > 0) !== front) continue; const w = 0.32 * (1 - p[3] * 0.7); ctx.strokeStyle = dark; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.strokeStyle = light; ctx.lineWidth = w * 0.4; ctx.beginPath(); ctx.moveTo(p[0], p[1] - w * 0.25); ctx.lineTo(q[0], q[1] - w * 0.25); ctx.stroke(); }
        const hd = segs[0]; if ((hd[2] > 0) === front) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); for (let i = 0; i < 4; i++) { const ox = Math.cos(i * 1.6) * 0.15, oy = Math.sin(i * 1.6) * 0.1; ctx.moveTo(hd[0] + ox + 0.09, hd[1] + oy); ctx.arc(hd[0] + ox, hd[1] + oy, 0.09, 0, TAU); } ctx.fill(); }
        ctx.lineCap = 'butt';
      }
    }
    SIG.riptide = {
      init(I, st) { st.lastA = 0; },
      tint() { return { c: [200, 232, 255], k: 0.2, e: 0.06 }; },
      light() { return { r: 7, c: '#22a8ff', f: 0.45 }; },
      update(I, dt, h) {
        const st = I.st, t = I.t, d = ((t * 3.2) % TAU);
        if (d < st.lastA) { const a = t * 1.6; for (let i = 0; i < 12; i++) I.add({ x: h.x + Math.cos(a) * 1.9, y: h.y + Math.sin(a) * 1.9, z: h.z + 1.7, vx: A.rnd(-1.5, 1.5), vy: A.rnd(-1.5, 1.5), vz: A.rnd(1, 3), g: -8, life: 0.9, draw: (c, p, bx, by, al) => { c.fillStyle = A.rgb('#ffffff', al); c.strokeStyle = A.rgb('#22a8ff', al); c.lineWidth = 0.02; c.beginPath(); c.arc(bx, by, 0.08, 0, TAU); c.fill(); c.stroke(); } }); }
        st.lastA = d;
      },
      ground(ctx, I, h) { const t = I.t; disc(ctx, h, 2.8, 'rgba(34,168,255,0.35)', 'rgba(34,168,255,0)'); ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.strokeStyle = 'rgba(13,90,176,0.45)'; ctx.lineWidth = 0.06; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(0, 0, 1.2 + k * 0.5, t * (k % 2 ? -1 : 1) + k, t * (k % 2 ? -1 : 1) + k + 2.2); ctx.stroke(); } ctx.restore(); },
      back(ctx, I, h) { stream(ctx, I, h, false); },
      front(ctx, I, h) { stream(ctx, I, h, true); },
    };
  }

  // COPPERWIRE — a copper coil winds round you from your feet to your chest, its two ends wired into
  // terminals on the ground, and a pulse of current runs up it over and over.
  {
    const R = 1.15, Z0 = 0.25, Z1 = 3.6, TURNS = 5, N = 120;
    const pt = (h, u) => { const a = u * TURNS * TAU, z = Z0 + (Z1 - Z0) * u; return [h.x + Math.cos(a) * R, BY(h.y + Math.sin(a) * R, h.z + z), Math.sin(a)]; };
    function coil(ctx, I, h, front) {
      const t = I.t, pu = (t * 0.45) % 1;
      ctx.lineCap = 'round';
      const dk = new Path2D(), lt = new Path2D();
      for (let k = 0; k < N; k++) { const a = pt(h, k / N), b = pt(h, (k + 1) / N); if (((a[2] + b[2]) > 0) !== front) continue; dk.moveTo(a[0], a[1]); dk.lineTo(b[0], b[1]); lt.moveTo(a[0], a[1] - 0.03); lt.lineTo(b[0], b[1] - 0.03); }
      ctx.strokeStyle = '#7a3a14'; ctx.lineWidth = 0.13; ctx.stroke(dk); ctx.strokeStyle = '#e08a4a'; ctx.lineWidth = 0.07; ctx.stroke(dk); ctx.strokeStyle = '#ffd0a8'; ctx.lineWidth = 0.025; ctx.stroke(lt);
      for (let k = 0; k < 3; k++) { const u = (pu + k * 0.012) % 1, p = pt(h, u); if ((p[2] > 0) !== front) continue; K.add(ctx); K.glow(ctx, '#ffd0a8', p[0], p[1], 0.7 - k * 0.15, 0.8); K.norm(ctx); if (!k) flare4(ctx, p[0], p[1], 0.3, '#ffffff'); }
      ctx.lineCap = 'butt';
    }
    function terminal(ctx, x, y, t) { ctx.fillStyle = '#4a4a52'; ctx.strokeStyle = '#1a1a20'; ctx.lineWidth = 0.03; ctx.fillRect(x - 0.15, y - 0.3, 0.3, 0.3); ctx.strokeRect(x - 0.15, y - 0.3, 0.3, 0.3); ctx.fillStyle = '#e08a4a'; ctx.beginPath(); ctx.arc(x, y - 0.36, 0.09, 0, TAU); ctx.fill(); ctx.stroke(); if ((Math.floor(t * 8) % 6) === 0) flare4(ctx, x, y - 0.45, 0.25, '#ffd0a8'); }
    SIG.copperwire = {
      tint() { return { c: [255, 220, 195], k: 0.18, e: 0.06 }; },
      light() { return { r: 7, c: '#ff9a5a', f: 0.45 }; },
      ground(ctx, I, h) {
        const t = I.t, p0 = pt(h, 0), [ax, ay] = [h.x + R + 0.6, BY(h.y + 0.3, h.z)];
        disc(ctx, h, 2.2, 'rgba(255,154,90,0.3)', 'rgba(255,154,90,0)');
        ctx.strokeStyle = '#7a3a14'; ctx.lineWidth = 0.09; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(p0[0] + 0.3, p0[1] + 0.25, ax, ay - 0.36); ctx.stroke(); ctx.strokeStyle = '#e08a4a'; ctx.lineWidth = 0.045; ctx.stroke();
        terminal(ctx, ax, ay, t); terminal(ctx, h.x - R - 0.5, BY(h.y + 0.5, h.z), t + 0.4);
      },
      back(ctx, I, h) { coil(ctx, I, h, false); },
      front(ctx, I, h) {
        coil(ctx, I, h, true);
        const p1 = pt(h, 1), bx = h.x - R - 0.5, by = BY(h.y + 0.5, h.z) - 0.36;
        ctx.strokeStyle = '#7a3a14'; ctx.lineWidth = 0.09; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.quadraticCurveTo(bx - 0.6, (p1[1] + by) / 2, bx, by); ctx.stroke(); ctx.strokeStyle = '#e08a4a'; ctx.lineWidth = 0.045; ctx.stroke();
      },
    };
  }

  // ASHFALL — you stand grey in a burnt patch of ground, charred stubble round your feet and a few
  // embers still alive in it, while ash comes down round you, some flakes still glowing at the edges.
  {
    const STUB = []; for (let i = 0; i < 22; i++) { const a = A.hash(i * 3) * TAU, r = 0.8 + A.hash(i * 5) * 1.8; STUB.push([Math.cos(a) * r, Math.sin(a) * r, 0.12 + A.hash(i * 7) * 0.18]); }
    function ash(ctx, p, bx, by, a) { ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.fillStyle = A.rgb(p.c, a); ctx.beginPath(); ctx.moveTo(-0.1, -0.06); ctx.lineTo(0.09, -0.08); ctx.lineTo(0.11, 0.05); ctx.lineTo(-0.06, 0.08); ctx.closePath(); ctx.fill(); if (p.hot) { ctx.strokeStyle = A.rgb('#ff6a3a', a); ctx.lineWidth = 0.025; ctx.stroke(); } ctx.restore(); }
    SIG.ashfall = {
      tint() { return { c: [84, 80, 92], k: 0.62, e: 0 }; },
      light() { return { r: 6, c: '#ff6a3a', f: 0.3 }; },
      update(I, dt, h) {
        const st = I.st; st.as = (st.as || 0) + dt * 12; while (st.as > 1) { st.as -= 1; I.add({ x: h.x + A.rnd(-2.8, 2.8), y: h.y + A.rnd(-2.6, 2.2), z: h.z + A.rnd(4, 6), vz: -A.rnd(0.5, 0.9), vr: A.rnd(-2, 2), c: Math.random() < 0.5 ? '#5a5560' : '#9a94a0', hot: Math.random() < 0.2, life: 6, upd: (p, d) => { p.x += Math.sin(p.age * 2 + p.sw) * 0.3 * d; p.z += p.vz * d; if (p.z < 0) p.life = 0; }, draw: ash }); }
        st.sm = (st.sm || 0) + dt * 1.5; while (st.sm > 1) { st.sm -= 1; const a = Math.random() * TAU; I.add({ x: h.x + Math.cos(a) * 1.4, y: h.y - 1 + Math.sin(a) * 0.5, z: h.z + 0.3, vz: 0.6, life: 3.5, draw: (c, p, bx, by, al) => { c.fillStyle = A.rgb('#4a4650', al * 0.22); c.beginPath(); c.arc(bx + Math.sin(p.age + p.sw) * 0.2, by, 0.2 + p.age * 0.15, 0, TAU); c.fill(); } }); }
      },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.8); g.addColorStop(0, 'rgba(36,32,38,0.75)'); g.addColorStop(0.75, 'rgba(60,56,62,0.55)'); g.addColorStop(1, 'rgba(60,56,62,0)'); ctx.fillStyle = g; ctx.beginPath(); for (let j = 0; j <= 30; j++) { const a = (j / 30) * TAU, r = 2.8 * (0.9 + 0.1 * Math.sin(a * 7)); j ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#1a181c'; ctx.lineWidth = 0.04; ctx.beginPath(); for (const [x, y, l] of STUB) { const bx = h.x + x, by = BY(h.y + y, h.z); ctx.moveTo(bx, by); ctx.lineTo(bx - 0.04, by - l); ctx.moveTo(bx + 0.06, by); ctx.lineTo(bx + 0.09, by - l * 0.7); } ctx.stroke();
        for (let i = 0; i < 6; i++) { const [x, y] = STUB[i * 3], k = 0.5 + 0.5 * Math.sin(t * 2.5 + i * 1.9); ctx.fillStyle = A.rgb(A.mix([120, 30, 10], [255, 140, 60], k), 1); ctx.beginPath(); ctx.arc(h.x + x + 0.15, BY(h.y + y, h.z), 0.06, 0, TAU); ctx.fill(); }
      },
    };
  }

  // LUMEN — a shepherd's crook floats beside you with a glass globe lamp hanging from its hook, its
  // little filament glowing, throwing a warm pool of light on the ground at your side.
  {
    function lamp(ctx, I, h) {
      const t = I.t, [bx, by] = bodyPt(h, -0.2, -1.25, 0), x = bx, y0 = by - 0.15 + Math.sin(t * 1.2) * 0.06, top = y0 - 3.4;
      ctx.lineCap = 'round'; ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 0.13; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, top + 0.3); ctx.arc(x + 0.35, top + 0.3, 0.35, Math.PI, -0.1); ctx.stroke(); ctx.strokeStyle = '#a8784a'; ctx.lineWidth = 0.05; ctx.stroke(); ctx.lineCap = 'butt';
      const sw = Math.sin(t * 1.4) * 0.12, hx = x + 0.68, hy = top + 0.3, lx = hx + sw * 0.5, ly = hy + 0.65;
      ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(lx, ly - 0.38); ctx.stroke();
      K.add(ctx); K.glow(ctx, '#ffd98a', lx, ly, 2.2, 0.75); K.norm(ctx);
      ctx.fillStyle = '#5a4a3a'; ctx.fillRect(lx - 0.12, ly - 0.42, 0.24, 0.1);
      const g = ctx.createRadialGradient(lx - 0.08, ly - 0.06, 0.02, lx, ly, 0.34); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#fff0c0'); g.addColorStop(1, 'rgba(255,217,138,0.75)');
      ctx.fillStyle = g; ctx.strokeStyle = '#a8843a'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.arc(lx, ly, 0.32, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#e8901a'; ctx.lineWidth = 0.025; ctx.beginPath(); for (let k = 0; k <= 12; k++) { const u = k / 12, px = lx - 0.12 + u * 0.24, py = ly - 0.02 + Math.sin(u * TAU * 2) * 0.05 * (0.8 + 0.2 * Math.sin(t * 9)); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    }
    SIG.lumen = {
      plateZ: 7.0,
      tint() { return { c: [255, 246, 216], k: 0.18, e: 0.12 }; },
      light() { return { r: 14, c: '#ffd98a', f: 0.55 }; },
      update(I, dt, h) { const st = I.st; st.ms = (st.ms || 0) + dt * 3; while (st.ms > 1) { st.ms -= 1; const [, , wy] = bodyPt(h, -0.2, -1.25, 0); const x = bodyPt(h, -0.2, -1.25, 0)[0] + 0.68; I.add({ x: x + A.rnd(-0.4, 0.4), y: wy, z: h.z + A.rnd(1.8, 2.4), vz: A.rnd(0.2, 0.5), vx: A.rnd(-0.3, 0.3), life: 2.2, add: 1, draw: (c, p, bx, by, al) => flare4(c, bx, by, 0.14, A.rgb('#ffd98a', al)) }); } },
      ground(ctx, I, h) { const [x, , wy] = bodyPt(h, -0.2, -1.25, 0); ctx.save(); K.ground(ctx, x + 0.6, wy, h.z); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.6); g.addColorStop(0, 'rgba(255,228,150,0.6)'); g.addColorStop(0.6, 'rgba(255,228,150,0.3)'); g.addColorStop(1, 'rgba(255,228,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, TAU); ctx.fill(); ctx.restore(); },
      back(ctx, I, h) { if (!facing(h)) lamp(ctx, I, h); },
      front(ctx, I, h) { if (facing(h)) lamp(ctx, I, h); },
    };
  }

  // VERDANT — a ring of seedlings keeps pushing up round you, each unfurling its first leaves and
  // opening a flower before it settles back into the ground, and a pair of butterflies visit them.
  {
    const SD = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + A.hash(i) * 0.3, r = 1.7 + A.hash(i * 3) * 0.8; SD.push([Math.cos(a) * r, Math.sin(a) * r, A.hash(i * 5) * 5, ['#ffe25a', '#ff8fb8', '#ffffff', '#c89aff'][i % 4]]); }
    function sprout(ctx, x, y, u, col) {
      const g = cl(u * 2.2), H = 0.85 * K.ease(g), lv = cl((u - 0.3) * 3), fl = cl((u - 0.55) * 4), fade = 1 - cl((u - 0.88) * 8);
      if (H < 0.02) return; ctx.globalAlpha = fade;
      ctx.strokeStyle = '#2a7a3a'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 0.08, y - H * 0.5, x, y - H); ctx.stroke();
      if (lv > 0) { leafShape(ctx, x - 0.15 * lv, y - H * 0.55, -0.5, 0.18 * lv, '#4ae07a', '#1a7a3a'); leafShape(ctx, x + 0.15 * lv, y - H * 0.6, 0.5 + Math.PI, 0.18 * lv, '#4ae07a', '#1a7a3a'); }
      if (fl > 0) { ctx.fillStyle = col; ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 0.02; ctx.beginPath(); for (let k = 0; k < 5; k++) { const b = (k / 5) * TAU, px = x + Math.cos(b) * 0.09 * fl, py = y - H + Math.sin(b) * 0.09 * fl; ctx.moveTo(px + 0.07 * fl, py); ctx.arc(px, py, 0.07 * fl, 0, TAU); } ctx.stroke(); ctx.fill(); ctx.fillStyle = '#e8a83a'; ctx.beginPath(); ctx.arc(x, y - H, 0.04, 0, TAU); ctx.fill(); }
      else { ctx.fillStyle = '#3aa84a'; ctx.beginPath(); ctx.ellipse(x, y - H, 0.04, 0.07, 0, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    function fly(ctx, x, y, t, col) { const w = Math.abs(Math.sin(t * 14)); ctx.fillStyle = col; ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 0.02; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + d * 0.11 * w, y - 0.04, 0.12 * w + 0.02, 0.1, d * 0.4, 0, TAU); ctx.fill(); ctx.stroke(); } ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(x, y - 0.1); ctx.lineTo(x, y + 0.08); ctx.stroke(); }
    function draw(ctx, I, h, front) {
      const t = I.t;
      for (const [x, y, ph, col] of SD) { if ((y > 0) !== front) continue; sprout(ctx, h.x + x, BY(h.y + y, h.z), ((t + ph) / 5) % 1, col); }
      for (let i = 0; i < 2; i++) { const a = t * 0.6 + i * Math.PI, yy = Math.sin(a) * 1.8; if ((yy > 0) !== front) continue; fly(ctx, h.x + Math.cos(a) * 2.1 + Math.sin(t * 2.3 + i) * 0.3, BY(h.y + yy, h.z + 1.4 + Math.sin(t * 3 + i) * 0.4), t + i, i ? '#ffe25a' : '#8ad8ff'); }
    }
    SIG.verdant = {
      tint() { return { c: [215, 255, 225], k: 0.15, e: 0.06 }; },
      light() { return { r: 7, c: '#4ae07a', f: 0.45 }; },
      ground(ctx, I, h) { disc(ctx, h, 3, 'rgba(74,224,122,0.35)', 'rgba(74,224,122,0)'); },
      back(ctx, I, h) { draw(ctx, I, h, false); },
      front(ctx, I, h) { draw(ctx, I, h, true); },
    };
  }

  // VOLT — you are live. Two little copper coils circle your shoulders, humming, and every so often
  // the charge jumps from a coil down to your hand in a crack of blue. Static keeps twitching your arms
  // when you stand about, and you leave a fizz of sparks on the ground where you walk.
  {
    const COP = '#d98a3a', COPD = '#7a3e14', ARC = '#58a8ff';
    // a coil: a little spring of copper wire, its axis along its path round the shoulder
    function coilPts(I, h, side) {
      const t = I.t, sh = K.shoulder(h, side), d = K.dirs(h);
      const a = t * 2.1 + (side > 0 ? Math.PI : 0);
      // orbit: a tilted circle round the shoulder, a little above it
      const R = 1.0, ox = Math.cos(a) * R, oy = Math.sin(a) * R;
      const cx = sh[0] + d.rx * side * 0.25 + (d.fx * ox + d.rx * oy * 0.6), cy = sh[1] + d.ry * side * 0.25 + (d.fy * ox + d.ry * oy * 0.6), cz = sh[2] + 0.9 + Math.sin(a) * 0.35 * side;
      // tangent of the orbit: the coil's axis
      let ax = d.fx * -Math.sin(a) + d.rx * Math.cos(a) * 0.6, ay = d.fy * -Math.sin(a) + d.ry * Math.cos(a) * 0.6, az = Math.cos(a) * 0.3 * side;
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      // two directions across the axis
      let bx = -ay, by = ax, bz = 0; const bl = Math.hypot(bx, by) || 1; bx /= bl; by /= bl;
      const qx = ay * bz - az * by, qy = az * bx - ax * bz, qz = ax * by - ay * bx;
      const P = [], n = 56, len = 1.05, r = 0.3, turns = 7, spin = t * 9;
      for (let i = 0; i <= n; i++) {
        const u = i / n, w = u * turns * TAU + spin, c = Math.cos(w) * r, sN = Math.sin(w) * r, l = (u - 0.5) * len;
        P.push([cx + ax * l + bx * c + qx * sN, cy + ay * l + by * c + qy * sN, cz + az * l + bz * c + qz * sN]);
      }
      return { P, c: [cx, cy, cz], e0: [cx - ax * len * 0.55, cy - ay * len * 0.55, cz - az * len * 0.55], e1: [cx + ax * len * 0.55, cy + ay * len * 0.55, cz + az * len * 0.55] };
    }
    function coil(ctx, I, k) {
      const P = k.P, t = I.t;
      // the charge in it: a soft blue glow along the core
      K.add(ctx);
      const [sx, sy] = K.S2(k.c);
      K.glow(ctx, ARC, sx, sy, 1.3, 0.6 + 0.25 * Math.sin(t * 23)); K.glow(ctx, '#d8f0ff', sx, sy, 0.45, 0.7);
      K.norm(ctx);
      // the wire, darker where it turns away
      ctx.lineCap = 'round';
      for (let i = 0; i < P.length - 1; i++) {
        const p0 = P[i], p1 = P[i + 1], away = (p0[1] < k.c[1]);
        ctx.strokeStyle = away ? COPD : COP; ctx.lineWidth = 0.1;
        ctx.beginPath(); ctx.moveTo(p0[0], BY(p0[1], p0[2])); ctx.lineTo(p1[0], BY(p1[1], p1[2])); ctx.stroke();
        if (!away && i % 2 === 0) { ctx.strokeStyle = '#ffe2b8'; ctx.lineWidth = 0.035; ctx.stroke(); }
      }
      ctx.lineCap = 'butt';
      // sparks at the ends
      K.add(ctx);
      for (const e of [k.e0, k.e1]) { const [ex, ey] = K.S2(e); if (Math.sin(t * 31 + e[0] * 9) > 0.2) flare4(ctx, ex + A.rnd(-0.04, 0.04), ey + A.rnd(-0.04, 0.04), 0.4, '#d8f0ff'); }
      K.norm(ctx);
    }
    // a jagged crack of light between two world points
    function arc(ctx, p0, p1, seed, al) {
      const n = 8, P = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n, j = i && i < n ? 0.28 : 0;
        P.push([p0[0] + (p1[0] - p0[0]) * u + (A.hash(seed + i * 3) - 0.5) * j, BY(p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u + (A.hash(seed + i * 7) - 0.5) * j)]);
      }
      K.add(ctx); ctx.lineJoin = 'round';
      for (const [c, w, a] of [[ARC, 0.2, 0.35], [ARC, 0.09, 0.85], ['#ffffff', 0.035, 1]]) {
        ctx.globalAlpha = a * al; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.lineJoin = 'miter';
      const [ex, ey] = P[n]; flare4(ctx, ex, ey, 0.4 * al, '#ffffff'); K.glow(ctx, ARC, ex, ey, 0.7, 0.6 * al);
      K.norm(ctx);
    }
    function draw(ctx, I, h, front) {
      const st = I.st;
      for (const side of [-1, 1]) {
        const k = coilPts(I, h, side);
        if ((k.c[1] >= h.y) === front) coil(ctx, I, k);
      }
      // the jump: coil → hand on the same side (drawn in front if the hand is)
      if (st.arc > 0) {
        const k = coilPts(I, h, st.as), hd = K.hand(h, st.as);
        if ((hd[1] >= h.y - 0.2) === front) arc(ctx, k.e1, hd, st.seed + Math.floor(I.t * 30) * 13, Math.min(1, st.arc / 0.06));
      }
      // the two coils talk to each other over your head, flickering
      if (!front && A.hash(Math.floor(I.t * 12)) > 0.35) { const a = coilPts(I, h, -1), b = coilPts(I, h, 1); arc(ctx, a.e1, b.e0, Math.floor(I.t * 24) * 7, 0.55); }
      // fingertips crackle
      if (front) {
        K.add(ctx);
        for (const side of [-1, 1]) { const hd = K.hand(h, side), [x, y] = K.S2(hd); if (A.hash(Math.floor(I.t * 14) * 3 + side) > 0.55) { flare4(ctx, x + A.rnd(-0.12, 0.12), y + A.rnd(-0.1, 0.1), 0.18, '#cfe8ff'); K.glow(ctx, ARC, x, y, 0.45, 0.35); } }
        K.norm(ctx);
      }
    }
    SIG.volt = {
      tint(I) { return { c: [150, 200, 255], k: 0.3 + 0.4 * Math.max(0, I.st.arc || 0) / 0.18, e: 0 }; },
      light(I) { const st = I.st; return { r: 6.5, c: '#7fc8ff', f: 0.4 + 0.35 * Math.max(0, st.arc || 0) / 0.18 + 0.25 * (st.jolt || 0) }; },
      update(I, dt, h) {
        const st = I.st, mv = Math.min(1, h.moving || 0);
        // the jump
        st.arc = (st.arc || 0) - dt;
        st.at = (st.at === undefined ? 0.6 : st.at) - dt;
        if (st.at <= 0) { st.at = 0.3 + Math.random() * 0.6; st.arc = 0.22; st.as = Math.random() < 0.5 ? -1 : 1; st.seed = Math.floor(Math.random() * 1000); }
        // static: every few seconds stood still, your arms jerk with it
        st.jt = (st.jt === undefined ? 2.5 : st.jt) - dt * (mv > 0.2 ? 0 : 1);
        if (st.jt <= 0) { st.jt = 3 + Math.random() * 2.5; st.jolt = 1; st.arc = 0.25; st.as = Math.random() < 0.5 ? -1 : 1; st.seed = Math.floor(Math.random() * 1000);
          for (let i = 0; i < 10; i++) { const p = K.chest(h, 0, A.rnd(-1, 1)); I.add({ x: p[0], y: p[1], z: p[2], vx: A.rnd(-3, 3), vy: A.rnd(-2, 2), vz: A.rnd(1, 4), g: -12, floor: 0.4, life: 0.45, add: 1, draw: (c, q, bx, by, al) => flare4(c, bx, by, 0.16, A.rgb('#d8f0ff', al)) }); } }
        st.jolt = Math.max(0, (st.jolt || 0) - dt * 3.2);
        // walking leaves a fizz of sparks that skitter on the ground
        st.ft = (st.ft || 0) + dt * 14 * mv;
        while (st.ft > 1) { st.ft -= 1; I.add({ x: h.x + A.rnd(-0.5, 0.5), y: h.y + A.rnd(-0.3, 0.3), z: h.z + 0.05, vx: A.rnd(-1.5, 1.5), vy: A.rnd(-1, 1), vz: A.rnd(0.5, 2.5), g: -14, floor: 0.45, life: 0.5 + Math.random() * 0.4, add: 1, draw: (c, q, bx, by, al) => { c.strokeStyle = A.rgb('#bfe2ff', al); c.lineWidth = 0.035; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx - q.vx * 0.04, by + q.vz * 0.04); c.stroke(); flare4(c, bx, by, 0.1, A.rgb('#ffffff', al)); } }); }
      },
      pose(I) {
        const j = I.st.jolt || 0; if (j <= 0) return null;
        const c = (I.mant && I.mant.cur) || {}, e = Math.sin(j * Math.PI) * (j > 0.5 ? 1 : 0.6), z = Math.sin(I.t * 70) * 0.12 * j;
        return { armLside: (c.armLside || 0.2) + 0.55 * e + z, armRside: (c.armRside || -0.2) - 0.55 * e - z, armL: (c.armL || 0) + 0.35 * e, armR: (c.armR || 0) + 0.25 * e, look: (c.look || 0) - 0.2 * e, headYaw: z * 1.5, dz: (c.dz || 0) + 0.12 * e };
      },
      back(ctx, I, h) { draw(ctx, I, h, false); },
      front(ctx, I, h) { draw(ctx, I, h, true); },
    };
  }

  // ZEPHYR — a paper pinwheel stands over your shoulder, whirring in the wind, and autumn leaves ride
  // the same gentle wind round and round you.
  {
    const COLS = ['#ff8a5a', '#ffd04a', '#5ad8a8', '#5aa8ff'];
    function pinwheel(ctx, I, h) {
      const t = I.t, [x, y0] = bodyPt(h, -0.3, 0.85, 2.2), y = y0, top = y - 2.0, sp = t * 7;
      ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, top); ctx.stroke();
      for (let i = 0; i < 4; i++) { const a = sp + (i / 4) * TAU, b = a + 0.9, R = 0.55; ctx.fillStyle = COLS[i]; ctx.strokeStyle = '#3a3a4a'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + Math.cos(a) * R, top + Math.sin(a) * R); ctx.quadraticCurveTo(x + Math.cos(a + 0.5) * R * 1.05, top + Math.sin(a + 0.5) * R * 1.05, x + Math.cos(b) * R * 0.45, top + Math.sin(b) * R * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#3a3a4a'; ctx.beginPath(); ctx.arc(x, top, 0.06, 0, TAU); ctx.fill(); ctx.stroke();
    }
    function lf(ctx, p, bx, by, a) { leafShape(ctx, bx, by, p.rot, 0.17, A.rgb(p.c, a), A.rgb('#7a3a10', a * 0.8)); }
    SIG.zephyr = {
      plateZ: 7.0,
      tint() { return { c: [225, 255, 240], k: 0.15, e: 0.06 }; },
      light() { return { r: 7, c: '#c8ffe8', f: 0.4 }; },
      update(I, dt, h) { const st = I.st; st.ls = (st.ls || 0) + dt * 5; while (st.ls > 1) { st.ls -= 1; const r0 = A.rnd(1.4, 2.8); I.add({ x: h.x, y: h.y, z: h.z + A.rnd(0.3, 2.5), ang: Math.random() * TAU, r: r0, w: A.rnd(1.2, 2), vz: A.rnd(0.05, 0.3), vr: A.rnd(2, 5), c: ['#e3a83c', '#d8642a', '#c8b040'][(Math.random() * 3) | 0], life: 3.5, upd: (p, d, I2, host) => { p.ang += p.w * d; p.z += p.vz * d; p.x = host.x + Math.cos(p.ang) * p.r; p.y = host.y + Math.sin(p.ang) * p.r * 0.85; }, draw: lf }); } },
      ground(ctx, I, h) { const t = I.t; disc(ctx, h, 2.6, 'rgba(200,255,232,0.35)', 'rgba(200,255,232,0)'); ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(58,138,118,0.5)'; ctx.lineWidth = 0.06; for (let k = 0; k < 4; k++) { const a = t * 2 + k * 1.57; ctx.beginPath(); ctx.arc(0, 0, 1.5 + (k % 2) * 0.6, a, a + 0.8); ctx.stroke(); } ctx.restore(); },
      back(ctx, I, h) { if (!facing(h)) pinwheel(ctx, I, h); },
      front(ctx, I, h) { if (facing(h)) pinwheel(ctx, I, h); },
    };
  }

  // DRIZZLE — your own small raincloud hovers over your head, eyes shut, trying its best. It drizzles
  // on you into a little puddle at your feet, and now and then it manages a tiny rainbow.
  {
    const CZ = 5.6;
    function cloud(ctx, I, h) {
      const t = I.t, x = h.x + Math.sin(t * 0.7) * 0.15, y = BY(h.y, h.z + CZ) + Math.sin(t * 1.3) * 0.06, rb = I.st.rb;
      if (rb > 0) { ctx.lineCap = 'round'; ['#ff5a5a', '#ffb13b', '#ffe25a', '#5ad87a', '#5aa8ff', '#9a6aff'].forEach((c, k) => { ctx.strokeStyle = A.rgb(c, 0.85 * rb); ctx.lineWidth = 0.07; ctx.beginPath(); ctx.arc(x + 0.9, y + 0.1, 0.9 - k * 0.07, Math.PI, Math.PI + Math.PI * rb, false); ctx.stroke(); }); ctx.lineCap = 'butt'; }
      ctx.fillStyle = '#b8c4d4'; ctx.strokeStyle = '#4a5a70'; ctx.lineWidth = 0.04; ctx.beginPath();
      for (const [dx, dy, r] of [[-0.6, 0.1, 0.42], [-0.15, -0.2, 0.55], [0.45, -0.05, 0.46], [0.8, 0.15, 0.32], [0.1, 0.2, 0.45]]) { ctx.moveTo(x + dx + r, y + dy); ctx.arc(x + dx, y + dy, r, 0, TAU); }
      ctx.stroke(); ctx.fill();
      ctx.fillStyle = '#d8e2ee'; ctx.beginPath(); ctx.ellipse(x - 0.25, y - 0.35, 0.35, 0.15, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#2a3446'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.arc(x - 0.22, y + 0.05, 0.08, 0.2, Math.PI - 0.2); ctx.moveTo(x + 0.3, y + 0.05); ctx.arc(x + 0.22, y + 0.05, 0.08, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y + 0.2, 0.07, 0.3, Math.PI - 0.3); ctx.stroke();
      ctx.fillStyle = 'rgba(255,140,170,0.5)'; ctx.beginPath(); ctx.arc(x - 0.4, y + 0.18, 0.07, 0, TAU); ctx.arc(x + 0.4, y + 0.18, 0.07, 0, TAU); ctx.fill();
    }
    function rain(ctx, I, h, front) { const t = I.t, p = new Path2D(); for (let i = 0; i < 14; i++) { const dx = (A.hash(i * 3) - 0.5) * 1.6, dy = (A.hash(i * 5) - 0.5) * 0.8; if ((dy > 0) !== front) continue; const u = (t * 1.6 + A.hash(i * 7)) % 1, z = (CZ - 0.4) * (1 - u), X = h.x + dx, Y = BY(h.y + dy, h.z + z); p.moveTo(X, Y); p.lineTo(X, Y - 0.22); } ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(58,122,208,0.75)'; ctx.lineWidth = 0.045; ctx.stroke(p); ctx.lineCap = 'butt'; }
    SIG.drizzle = {
      plateZ: 7.0,
      init(I, st) { st.rb = 0; st.ct = 0; },
      tint() { return { c: [205, 225, 245], k: 0.2, e: 0.04 }; },
      light() { return { r: 7, c: '#8ac8ff', f: 0.4 }; },
      update(I, dt) { const st = I.st; st.ct += dt; if (st.ct > 7) st.ct -= 7; st.rb = K.pulse(st.ct, 7, 2.5); },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.fillStyle = 'rgba(90,150,220,0.45)'; ctx.strokeStyle = 'rgba(40,90,160,0.6)'; ctx.lineWidth = 0.04; ctx.beginPath(); for (let j = 0; j <= 24; j++) { const a = (j / 24) * TAU, r = 1.3 * (1 + 0.1 * Math.sin(a * 3) + 0.06 * Math.sin(a * 7)); j ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(235,245,255,0.8)'; ctx.lineWidth = 0.03; for (let i = 0; i < 5; i++) { const u = (t * 0.9 + i * 0.21) % 1, a = i * 2.4, r0 = 0.5 + (i % 3) * 0.25; ctx.beginPath(); ctx.arc(Math.cos(a) * r0, Math.sin(a) * r0, 0.05 + u * 0.35, 0, TAU); ctx.stroke(); }
        ctx.restore();
      },
      back(ctx, I, h) { rain(ctx, I, h, false); },
      front(ctx, I, h) { rain(ctx, I, h, true); cloud(ctx, I, h); },
    };
  }

  // SNOWGLOBE — you're inside a snowglobe: a glass dome on a wooden base with a brass plate, snow
  // swirling inside as if someone just gave it a shake, and a drift settled round the bottom.
  {
    const R = 2.5, CZ0 = 1.7;
    const FL = []; for (let i = 0; i < 40; i++) FL.push([A.hash(i * 3) * TAU, Math.sqrt(A.hash(i * 5)) * 2.1, A.hash(i * 7), 0.3 + A.hash(i * 9) * 0.5]);
    function snow(ctx, I, h, front) { const t = I.t, sh = I.st.shake; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(120,150,190,0.7)'; ctx.lineWidth = 0.015; ctx.beginPath(); for (const [a0, r, ph, v] of FL) { const a = a0 + t * (0.3 + sh * 2) * v, y = Math.sin(a) * r * 0.85; if ((y > 0) !== front) continue; const z = 0.2 + ((ph + t * 0.08 * (1 - sh) + sh * Math.sin(t * 3 + ph * 9) * 0.3) % 1) * 3.6, x = h.x + Math.cos(a) * r, Y = BY(h.y + y, h.z + z); ctx.moveTo(x + 0.06, Y); ctx.arc(x, Y, 0.06, 0, TAU); } ctx.fill(); ctx.stroke(); }
    SIG.snowglobe = {
      init(I, st) { st.ct = 0; st.shake = 0; },
      tint() { return { c: [235, 245, 255], k: 0.15, e: 0.06 }; },
      light() { return { r: 7, c: '#c8e8ff', f: 0.4 }; },
      update(I, dt) { const st = I.st; st.ct += dt; if (st.ct > 8) st.ct -= 8; st.shake = K.pulse(st.ct, 8, 2.4); },
      ground(ctx, I, h) {
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.fillStyle = '#f4faff'; ctx.strokeStyle = 'rgba(138,184,224,0.8)'; ctx.lineWidth = 0.04; ctx.beginPath(); for (let j = 0; j <= 30; j++) { const a = (j / 30) * TAU, r = R - 0.15 - (0.5 + 0.25 * Math.sin(a * 4)) * 0.6; j ? ctx.lineTo(Math.cos(a) * (R - 0.1), Math.sin(a) * (R - 0.1)) : ctx.moveTo(Math.cos(a) * (R - 0.1), Math.sin(a) * (R - 0.1)); } for (let j = 30; j >= 0; j--) { const a = (j / 30) * TAU, r = R - 0.6 - 0.25 * Math.sin(a * 4); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      },
      back(ctx, I, h) {
        const cx = h.x, cy = BY(h.y, h.z + CZ0);
        ctx.fillStyle = 'rgba(220,238,255,0.18)'; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, 0); ctx.ellipse(cx, BY(h.y, h.z), R, R * S, 0, 0, Math.PI, true); ctx.fill();
        snow(ctx, I, h, false);
      },
      front(ctx, I, h) {
        const t = I.t, cx = h.x, cy = BY(h.y, h.z + CZ0), gy = BY(h.y, h.z);
        snow(ctx, I, h, true);
        // the glass: outline, a rim of reflection, highlights
        ctx.strokeStyle = 'rgba(138,184,224,0.9)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI * 0.98, Math.PI * 2.02); ctx.lineTo(cx + R, gy); ctx.moveTo(cx - R, gy); ctx.lineTo(cx - R * 1.0, cy + 0.05); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.86, Math.PI * 1.15, Math.PI * 1.4); ctx.stroke(); ctx.lineWidth = 0.08; ctx.beginPath(); ctx.arc(cx, cy, R * 0.86, Math.PI * 1.46, Math.PI * 1.53); ctx.stroke(); ctx.lineCap = 'butt';
        // wooden base with a brass plate, round the front
        ctx.fillStyle = '#7a4a2a'; ctx.strokeStyle = '#3a2010'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.ellipse(cx, gy, R + 0.15, (R + 0.15) * S, 0, 0, Math.PI); ctx.lineTo(cx - R - 0.15, gy + 0.45); ctx.ellipse(cx, gy + 0.45, R + 0.15, (R + 0.15) * S, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#b8784a'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.ellipse(cx, gy + 0.08, R + 0.15, (R + 0.15) * S, 0, 0.2, Math.PI - 0.2); ctx.stroke();
        ctx.fillStyle = '#e8c060'; ctx.strokeStyle = '#7a5a1a'; ctx.beginPath(); ctx.rect(cx - 0.45, gy + R * S + 0.05, 0.9, 0.28); ctx.fill(); ctx.stroke();
      },
    };
  }

  // DUNE — a little desert of your own: soft dunes rippled by wind round your feet, a small cactus,
  // and a tumbleweed rolling round and round you.
  {
    const DN = [[-1.6, -0.9, 1.1, 0.45], [1.5, -1.3, 1.3, 0.55], [1.8, 1.0, 0.9, 0.35], [-1.8, 1.2, 1.0, 0.4]];
    function dune(ctx, h, x, y, r, H) { const bx = h.x + x, by = BY(h.y + y, h.z); ctx.fillStyle = '#ecc27a'; ctx.strokeStyle = '#b8843a'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(bx - r, by); ctx.quadraticCurveTo(bx - r * 0.2, by - H * 1.6, bx + r * 0.25, by - H); ctx.quadraticCurveTo(bx + r * 0.6, by - H * 0.5, bx + r, by); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c8964a'; ctx.beginPath(); ctx.moveTo(bx + r * 0.25, by - H); ctx.quadraticCurveTo(bx + r * 0.6, by - H * 0.5, bx + r, by); ctx.lineTo(bx + r * 0.2, by); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(184,132,58,0.6)'; ctx.lineWidth = 0.025; ctx.beginPath(); for (let k = 1; k < 3; k++) { ctx.moveTo(bx - r * 0.8 + k * 0.1, by - k * 0.08); ctx.quadraticCurveTo(bx - r * 0.3, by - H * 0.6 - k * 0.05, bx + r * 0.1, by - H * 0.5 + k * 0.1); } ctx.stroke(); }
    function cactus(ctx, x, y) { ctx.fillStyle = '#4a9a4a'; ctx.strokeStyle = '#1e5a22'; ctx.lineWidth = 0.035; const arm = (x0, y0, w, hh) => { ctx.beginPath(); ctx.moveTo(x0 - w, y0); ctx.lineTo(x0 - w, y0 - hh + w); ctx.arc(x0, y0 - hh + w, w, Math.PI, 0); ctx.lineTo(x0 + w, y0); ctx.closePath(); ctx.fill(); ctx.stroke(); }; arm(x, y, 0.13, 1.1); ctx.beginPath(); ctx.moveTo(x + 0.13, y - 0.45); ctx.lineTo(x + 0.3, y - 0.45); ctx.stroke(); arm(x + 0.34, y - 0.38, 0.08, 0.45); arm(x - 0.3, y - 0.3, 0.07, 0.35); ctx.strokeStyle = 'rgba(30,90,34,0.6)'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(x, y - 0.05); ctx.lineTo(x, y - 1.0); ctx.stroke(); ctx.fillStyle = '#ff8ab8'; ctx.beginPath(); ctx.arc(x, y - 1.12, 0.06, 0, TAU); ctx.fill(); }
    function weed(ctx, I, h, front) { const t = I.t, a = t * 0.8, y = Math.sin(a) * 2.6 * 0.85; if ((y > 0) !== front) return; const x = h.x + Math.cos(a) * 2.6, gy = BY(h.y + y, h.z), b = Math.abs(Math.sin(t * 3)) * 0.25, cy = gy - 0.35 - b, rot = -t * 4; ctx.fillStyle = 'rgba(90,60,30,0.25)'; ctx.beginPath(); ctx.ellipse(x, gy, 0.35, 0.1, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 0.035; ctx.beginPath(); for (let k = 0; k < 9; k++) { const q = rot + k * 0.7; ctx.moveTo(x + Math.cos(q) * 0.33, cy + Math.sin(q) * 0.33); ctx.quadraticCurveTo(x + Math.cos(q + 1.4) * 0.1, cy + Math.sin(q + 1.4) * 0.1, x + Math.cos(q + 2.6) * 0.33, cy + Math.sin(q + 2.6) * 0.33); } ctx.stroke(); ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.arc(x, cy, 0.33, 0, TAU); ctx.stroke(); }
    SIG.dune = {
      tint() { return { c: [255, 235, 200], k: 0.18, e: 0.05 }; },
      light() { return { r: 7, c: '#ffd08a', f: 0.45 }; },
      update(I, dt, h) { const st = I.st; st.ds = (st.ds || 0) + dt * 8; while (st.ds > 1) { st.ds -= 1; I.add({ x: h.x - 2.8, y: h.y + A.rnd(-2, 2), z: h.z + A.rnd(0.1, 1), vx: A.rnd(2, 3), life: 2, draw: (c, p, bx, by, al) => { c.fillStyle = A.rgb('#c88a3a', al * 0.8); c.fillRect(bx - 0.04, by - 0.04, 0.08, 0.08); } }); } },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 3.2); g.addColorStop(0, 'rgba(240,200,130,0.7)'); g.addColorStop(0.8, 'rgba(240,200,130,0.5)'); g.addColorStop(1, 'rgba(240,200,130,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(184,132,58,0.45)'; ctx.lineWidth = 0.035; ctx.beginPath(); for (let k = 0; k < 6; k++) { const y = -2 + k * 0.75; for (let j = 0; j <= 16; j++) { const x = -2.6 + j * 0.33, yy = y + 0.1 * Math.sin(x * 3 + k + t * 0.3); j ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } } ctx.stroke();
        ctx.restore();
      },
      back(ctx, I, h) { for (const d of DN) if (d[1] < 0) dune(ctx, h, ...d); cactus(ctx, h.x - 1.1, BY(h.y - 1.6, h.z)); weed(ctx, I, h, false); },
      front(ctx, I, h) { for (const d of DN) if (d[1] >= 0) dune(ctx, h, ...d); weed(ctx, I, h, true); },
    };
  }
})();
