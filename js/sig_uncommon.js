'use strict';
/* Aurafall — hand-built Uncommon signatures: Cinder, Frostbite, Quartz, Firefly, Gilded, Thornveil,
   Riptide, Drizzle. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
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

})();
