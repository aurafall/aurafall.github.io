'use strict';
/* Aurafall — hand-built Uncommon signatures: Cinder, Frostbite, Quartz. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const yawOf = (h) => (h.yaw === undefined ? Math.PI / 2 : h.yaw);
  const bodyPt = (h, f, r, z) => { const y = yawOf(h), fx = Math.cos(y), fy = Math.sin(y), rx = Math.sin(y), ry = -Math.cos(y); return [h.x + fx * f + rx * r, BY(h.y + fy * f + ry * r, h.z + z), h.y + fy * f + ry * r]; };
  const disc = (ctx, h, r, inner, outer, ox = 0, oy = 0) => { ctx.save(); K.ground(ctx, h.x + ox, h.y + oy, h.z); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, inner); g.addColorStop(1, outer); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore(); };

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

})();
