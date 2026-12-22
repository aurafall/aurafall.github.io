'use strict';
/* Aurafall — hand-built Epic signatures, part two:
   Phantasm, Sakura Drift, Obsidian, Aether, Lunar Veil, Gale Dancer. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const yawOf = (h) => (h.yaw === undefined ? Math.PI / 2 : h.yaw);
  const backIsBehind = (h) => Math.sin(yawOf(h)) > -0.15;
  const bodyPt = (h, f, r, z) => { const y = yawOf(h), fx = Math.cos(y), fy = Math.sin(y), rx = Math.sin(y), ry = -Math.cos(y); return [h.x + fx * f + rx * r, BY(h.y + fy * f + ry * r, h.z + z), h.y + fy * f + ry * r]; };
  // track how the wearer is moving, for things that trail behind
  function motion(st, h, dt) {
    if (st.lx === undefined) { st.lx = h.x; st.ly = h.y; st.mx = 0; st.my = 0; }
    const dx = h.x - st.lx, dy = h.y - st.ly, d = Math.hypot(dx, dy); st.lx = h.x; st.ly = h.y;
    if (d > 0.0001 && d < 2 && dt > 0) { const k = Math.min(1, dt * 6); st.mx += (dx / d - st.mx) * k; st.my += (dy / d - st.my) * k; }
    st.mv = (st.mv || 0) + (((h.moving || 0) > 0.12 ? 1 : 0) - (st.mv || 0)) * Math.min(1, dt * 4);
  }

  // =====================================================================
  // PHANTASM — a big friendly ghost floats at your side, chained to your wrist and delighted
  // about it: round eyes, a wide grin, little arms waving. When you walk it trails behind on
  // its chain. Every so often it can't contain itself and loops right round you, leaving
  // hearts in the air.
  // =====================================================================
  {
    const PER = 8, GS = 1.15;
    function ghost(ctx, x, y, s, t, look, blink, joy) {
      const R = 0.95 * s, top = y - 0.5 * s, hem = y + 0.95 * s;
      K.add(ctx); K.glow(ctx, '#b8a8ff', x, y, 2.4 * s, 0.55); K.norm(ctx);
      // arms
      ctx.fillStyle = '#efeaff'; ctx.strokeStyle = '#6a5ab8'; ctx.lineWidth = 0.05;
      for (const sd of [-1, 1]) { const wv = Math.sin(t * 6 + sd) * 0.25 * (0.5 + joy); ctx.beginPath(); ctx.ellipse(x + sd * (R + 0.12 * s), y + 0.05 * s - wv * s * sd * 0.3, 0.26 * s, 0.14 * s, sd * (0.5 + wv), 0, TAU); ctx.fill(); ctx.stroke(); }
      // body: a dome, straight sides, scalloped hem that ripples
      const g = ctx.createLinearGradient(0, top - R, 0, hem + 0.2 * s); g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#ece6ff'); g.addColorStop(1, 'rgba(200,190,255,0.8)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - R, hem); ctx.lineTo(x - R, top); ctx.arc(x, top, R, Math.PI, 0); ctx.lineTo(x + R, hem);
      const n = 4, w = (2 * R) / n;
      for (let i = 0; i < n; i++) { const x0 = x + R - i * w, x1 = x0 - w, dip = 0.28 * s * (1 + 0.35 * Math.sin(t * 4 + i * 1.7)); ctx.quadraticCurveTo((x0 + x1) / 2, hem + dip, x1, hem - (i % 2 ? 0 : 0.05 * s)); }
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#6a5ab8'; ctx.lineWidth = 0.06; ctx.stroke();
      // face
      const fx = x + look * 0.16 * s, ey = top + 0.05 * s;
      ctx.fillStyle = '#1a1430';
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx + sd * 0.33 * s, ey, 0.14 * s, 0.2 * s * (blink ? 0.12 : 1), 0, 0, TAU); ctx.fill(); }
      if (!blink) { ctx.fillStyle = '#ffffff'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(fx + sd * 0.33 * s + 0.05 * s, ey - 0.08 * s, 0.05 * s, 0, TAU); ctx.fill(); } }
      const my = ey + 0.3 * s, mw = 0.2 * s * (1 + 0.25 * joy);
      ctx.fillStyle = '#3a1a4a'; ctx.beginPath(); ctx.moveTo(fx - mw, my); ctx.quadraticCurveTo(fx, my - 0.04 * s, fx + mw, my); ctx.quadraticCurveTo(fx + mw * 0.8, my + mw * 1.3, fx, my + mw * 1.35); ctx.quadraticCurveTo(fx - mw * 0.8, my + mw * 1.3, fx - mw, my); ctx.fill();
      ctx.fillStyle = '#ff7aa8'; ctx.beginPath(); ctx.ellipse(fx, my + mw * 1.0, mw * 0.55, mw * 0.32, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,140,190,0.55)'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx + sd * 0.6 * s, ey + 0.22 * s, 0.15 * s, 0.08 * s, 0, 0, TAU); ctx.fill(); }
    }
    function chain(ctx, x0, y0, x1, y1, t) {
      const mx = (x0 + x1) / 2, my = Math.max(y0, y1) + 0.6 + Math.sin(t * 1.5) * 0.1, L = Math.hypot(x1 - x0, y1 - y0) + 0.6, n = Math.max(6, Math.round(L / 0.2));
      const at = (u) => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1];
      K.add(ctx); ctx.strokeStyle = 'rgba(184,168,255,0.35)'; ctx.lineWidth = 0.25; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke(); K.norm(ctx);
      for (let i = 0; i <= n; i++) {
        const u = i / n, [x, y] = at(u), [xa, ya] = at(Math.min(1, u + 0.01)), [xb, yb] = at(Math.max(0, u - 0.01)), ang = Math.atan2(ya - yb, xa - xb);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        ctx.strokeStyle = '#3a2a78'; ctx.lineWidth = 0.1; ctx.beginPath(); ctx.ellipse(0, 0, 0.15, i % 2 ? 0.035 : 0.085, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = '#e4dcff'; ctx.lineWidth = 0.045; ctx.stroke();
        ctx.restore();
      }
    }
    function scene(ctx, I, h) {
      const st = I.st, t = I.t, g = st.g; if (!g) return;
      const gx = g.x, gy = BY(g.y, g.z), s = GS;
      // the wrist nearest the ghost
      const hr = bodyPt(h, 0.15, 0.8, 1.75), hl = bodyPt(h, 0.15, -0.8, 1.75), hand = Math.abs(hr[0] - gx) < Math.abs(hl[0] - gx) ? hr : hl;
      chain(ctx, hand[0], hand[1], gx, gy + 0.95 * s, t);
      ctx.strokeStyle = '#4a3a8a'; ctx.lineWidth = 0.09; ctx.beginPath(); ctx.ellipse(gx, gy + 0.98 * s, 0.24, 0.09, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#ddd4ff'; ctx.lineWidth = 0.04; ctx.stroke();
      ctx.strokeStyle = '#4a3a8a'; ctx.lineWidth = 0.09; ctx.beginPath(); ctx.ellipse(hand[0], hand[1], 0.2, 0.08, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#ddd4ff'; ctx.lineWidth = 0.04; ctx.stroke();
      ghost(ctx, gx, gy, s, t, gx < h.x ? 1 : -1, (t % 3.7) < 0.12, st.joy);
    }
    function heartDraw(ctx, p, bx, by, a) { const s = p.s; ctx.fillStyle = A.rgb('#ff8ac8', a); ctx.beginPath(); ctx.moveTo(bx, by + s * 0.35); ctx.bezierCurveTo(bx - s * 0.9, by - s * 0.2, bx - s * 0.35, by - s * 0.8, bx, by - s * 0.3); ctx.bezierCurveTo(bx + s * 0.35, by - s * 0.8, bx + s * 0.9, by - s * 0.2, bx, by + s * 0.35); ctx.fill(); }
    // ---- particle layers: three small ghosts of its own circling you at different depths (it
    // brought friends), wisps trailing off the big one, will-o'-wisp flames bobbing round you,
    // and a low lavender mist (matter, outside the glow)
    const KID = [{ r: 3, sp: 0.55, z: 3.4, s: 0.66, ph: 0 }, { r: 3.5, sp: -0.4, z: 4.6, s: 0.56, ph: 2.1 }, { r: 2.6, sp: 0.75, z: 2.6, s: 0.5, ph: 4.2 }];
    const kidAt = (I, h, k) => { const a = I.t * k.sp + k.ph; return [h.x + Math.cos(a) * k.r, h.y + Math.sin(a) * k.r * 0.85, h.z + k.z + Math.sin(I.t * 1.7 + k.ph) * 0.25]; };
    const phVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => {
        const front = pass === 'solidFront';
        for (const k of KID) { const p = kidAt(I, h, k); if ((p[1] >= h.y) !== front) continue; ghost(ctx, p[0], BY(p[1], p[2]), k.s, I.t + k.ph, p[0] < h.x ? 1 : -1, ((I.t + k.ph) % 4.1) < 0.12, 0.4); }
      } },
      { at: (I, h) => (I.st.g ? [I.st.g.x, I.st.g.y, I.st.g.z] : [h.x, h.y, h.z + 3]), shape: { k: 'sphere', r: 0.6 }, rate: 6, life: [1, 1.6], speed: [0.2, 0.5], dir: 'down', tex: 'wisp', size: [0.3, 0.6, 0.2], alpha: [0, 0.6, 0], pick: ['#d8ccff', '#b8a8ff'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.6], shape: { k: 'ring', r: 3.6, r0: 3 }, rate: 10, life: [0.6, 1], speed: [0.4, 0.9], dir: 'up', tex: 'flame', size: [0.16, 0.26, 0.06], alpha: [0, 0.9, 0], color: ['#e8f0ff', '#8ab0ff', '#5a5aff'], rot: [0, TAU] },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 0.15], shape: { k: 'ring', r: 3, r0: 0.8 }, rate: 4, prewarm: 4, life: [3, 4], orbit: 0.2, speed: [0.05, 0.12], dir: 'up', tex: 'smoke', size: [1, 1.5, 1.8], alpha: [0, 0.26, 0], pick: ['#e8e0ff', '#d8d0f4'] },
    ];
    SIG.phantasm = {
      vfx: phVfx,
      reach: { rx: 11, up: 14, dn: 8 },
      plateZ: 7.4,
      view: { k: 0.46, y: -2.4 },
      init(I, st) { st.ct = 0; st.loop = -1; st.joy = 0; st.hs = 0; },
      tint() { return { c: [140, 120, 220], k: 0.3, e: 0.12 }; },
      light() { return { r: 9, c: '#b8a8ff', f: 0.55 }; },
      update(I, dt, h) {
        const st = I.st, t = I.t;
        motion(st, h, dt);
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.loop = 0; st.la = st.g ? Math.atan2(st.g.y - h.y, st.g.x - h.x) : 0; }
        let tx = h.x + 2.4 - st.mx * 2.2 * st.mv - 2.4 * st.mv * 0.6, ty = h.y - 0.5 - st.my * 2.2 * st.mv, tz = h.z + 3.0 + Math.sin(t * 1.8) * 0.3;
        if (st.loop >= 0) { st.loop += dt / 1.8; const a = st.la + K.ease(cl(st.loop)) * TAU; tx = h.x + Math.cos(a) * 2.5; ty = h.y + Math.sin(a) * 2.2; tz += Math.sin(cl(st.loop) * TAU) * 1.0; st.hs += dt * 9; while (st.hs > 1) { st.hs -= 1; if (st.g) I.add({ x: st.g.x, y: st.g.y, z: st.g.z + 0.6, vz: 1, vx: A.rnd(-0.4, 0.4), s: A.rnd(0.18, 0.3), life: 1.6, draw: heartDraw }); } if (st.loop >= 1) st.loop = -1; }
        if (!st.g) st.g = { x: tx, y: ty, z: tz };
        const k = Math.min(1, dt * (st.loop >= 0 ? 8 : 2.6)); st.g.x += (tx - st.g.x) * k; st.g.y += (ty - st.g.y) * k; st.g.z += (tz - st.g.z) * Math.min(1, dt * 5);
        st.joy += ((st.loop >= 0 ? 1 : 0.2) - st.joy) * Math.min(1, dt * 3);
      },
      ground(ctx, I, h) {
        const st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 3.4); g.addColorStop(0, 'rgba(184,168,255,0.4)'); g.addColorStop(1, 'rgba(184,168,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, TAU); ctx.fill(); ctx.restore();
        if (st.g) { ctx.save(); K.ground(ctx, st.g.x, st.g.y, h.z); ctx.fillStyle = 'rgba(60,40,120,0.28)'; ctx.beginPath(); ctx.arc(0, 0, 0.8, 0, TAU); ctx.fill(); ctx.restore(); }
      },
      back(ctx, I, h) { if (I.st.g && I.st.g.y < h.y) scene(ctx, I, h); },
      front(ctx, I, h) { if (I.st.g && I.st.g.y >= h.y) scene(ctx, I, h); },
    };
  }

  // =====================================================================
  // SAKURA DRIFT — a small cherry tree grows up behind you and arches its branch right over
  // your head, thick with blossom. Petals let go in a steady drift, settle on the ground and
  // build a pink carpet round your feet. Every so often a breath of wind shakes the branch
  // and sends a stream of petals swirling round you.
  // =====================================================================
  {
    const PER = 8;
    const BR = [
      [[-1.6, -1.9, 0, 0.5], [-1.85, -1.9, 1.5, 0.42], [-1.45, -1.8, 3.2, 0.34], [-0.6, -1.6, 4.8, 0.27], [0.6, -1.3, 5.6, 0.2], [1.8, -1.0, 5.65, 0.15], [2.7, -0.8, 5.1, 0.11], [3.2, -0.6, 4.3, 0.07]],
      [[-0.6, -1.6, 4.8, 0.2], [-1.6, -1.8, 6.0, 0.13], [-2.5, -1.9, 6.4, 0.07]],
      [[0.6, -1.3, 5.6, 0.15], [0.9, -1.6, 6.8, 0.1], [1.5, -1.8, 7.4, 0.06]],
      [[-1.45, -1.8, 3.2, 0.16], [-2.5, -1.9, 3.9, 0.09], [-3.1, -2.0, 3.7, 0.05]],
    ];
    const CLU = [[3.2, -0.6, 4.2, 0.7], [2.6, -0.8, 5.2, 0.85], [1.7, -1.0, 5.85, 0.8], [0.7, -1.3, 5.9, 0.75], [1.5, -1.8, 7.4, 0.75], [0.95, -1.6, 6.9, 0.6], [-0.4, -1.6, 5.2, 0.6], [-1.7, -1.8, 6.1, 0.7], [-2.5, -1.9, 6.5, 0.7], [-3.1, -2.0, 3.8, 0.65], [-2.4, -1.9, 4.0, 0.55], [2.1, -0.9, 4.6, 0.5], [-0.9, -1.7, 6.4, 0.5], [0.2, -1.5, 6.6, 0.55]];
    const PINK = ['#ff9ac0', '#ffb0d0', '#ffc8dc', '#ff8ab0'];
    const CARPET = [];
    for (let i = 0; i < 44; i++) { const a = A.hash(i * 3) * TAU, r = 0.7 + Math.sqrt(A.hash(i * 5)) * 3.1; CARPET.push([Math.cos(a) * r, Math.sin(a) * r, A.hash(i * 7) * 3, PINK[i % 4]]); }
    function petal(ctx, x, y, rot, col, s = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-0.12 * s, 0); ctx.quadraticCurveTo(-0.02 * s, -0.11 * s, 0.13 * s, -0.03 * s); ctx.lineTo(0.09 * s, 0); ctx.lineTo(0.13 * s, 0.03 * s); ctx.quadraticCurveTo(-0.02 * s, 0.11 * s, -0.12 * s, 0); ctx.fill(); ctx.restore(); }
    function tree(ctx, I, h) {
      const st = I.st, t = I.t, sh = st.gust;
      const P = (q) => [h.x + q[0] + Math.sin(t * 0.8 + q[2]) * 0.04 * q[2] * 0.2 + Math.sin(t * 9) * 0.04 * sh * q[2] * 0.2, BY(h.y + q[1], h.z + q[2])];
      ctx.lineCap = 'round';
      for (const br of BR) for (let i = 0; i < br.length - 1; i++) { const a = P(br[i]), b = P(br[i + 1]); ctx.strokeStyle = '#3a2224'; ctx.lineWidth = br[i][3]; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = '#6a4440'; ctx.lineWidth = br[i][3] * 0.35; ctx.beginPath(); ctx.moveTo(a[0] - br[i][3] * 0.2, a[1]); ctx.lineTo(b[0] - br[i][3] * 0.2, b[1]); ctx.stroke(); }
      ctx.lineCap = 'butt';
      // blossom clusters: a shaded mass, then lighter blooms, then a few open flowers
      for (let i = 0; i < CLU.length; i++) {
        const c = CLU[i], [x, y] = P(c), R = c[3];
        ctx.fillStyle = '#e8709a'; ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + i, r = R * 0.55; ctx.moveTo(x + Math.cos(a) * r + R * 0.5, y + Math.sin(a) * r * 0.7 + 0.08); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7 + 0.08, R * 0.5, 0, TAU); } ctx.fill();
        ctx.fillStyle = '#ffb0cc'; ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + i + 0.4, r = R * 0.45; ctx.moveTo(x + Math.cos(a) * r - 0.05 + R * 0.42, y + Math.sin(a) * r * 0.7 - 0.08); ctx.arc(x + Math.cos(a) * r - 0.05, y + Math.sin(a) * r * 0.7 - 0.08, R * 0.42, 0, TAU); } ctx.fill();
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * TAU + i * 2, fx = x + Math.cos(a) * R * 0.6, fy = y + Math.sin(a) * R * 0.4 - 0.1, fr = 0.16;
          ctx.fillStyle = '#fff0f6'; ctx.beginPath(); for (let p = 0; p < 5; p++) { const b = (p / 5) * TAU + k; ctx.moveTo(fx + Math.cos(b) * fr + 0.09, fy + Math.sin(b) * fr); ctx.arc(fx + Math.cos(b) * fr, fy + Math.sin(b) * fr, 0.09, 0, TAU); } ctx.fill();
          ctx.fillStyle = '#d84a7a'; ctx.beginPath(); ctx.arc(fx, fy, 0.05, 0, TAU); ctx.fill();
        }
      }
    }
    function fallUpd(p, dt, I, host) {
      const st = I.st, g = st.gust;
      if (g > 0.05) { const dx = p.x - host.x, dy = p.y - host.y, d = Math.hypot(dx, dy) || 1; p.vx += (-dy / d * 4 - dx / d * 0.5) * g * dt * 3; p.vy += (dx / d * 4 - dy / d * 0.5) * g * dt * 3; }
      p.vx *= 1 - dt * 0.8; p.vy *= 1 - dt * 0.8;
      p.x += (p.vx + Math.sin(p.age * 2.5 + p.sw) * 0.5) * dt; p.y += p.vy * dt; p.z += (p.vz + g * 0.8) * dt; p.rot += dt * p.sp;
      if (p.z <= host.z + 0.02) { p.life = 0; st.carpet.push({ x: p.x, y: p.y, rot: p.rot, c: p.c, age: 0 }); if (st.carpet.length > 70) st.carpet.shift(); }
    }
    function fallDraw(ctx, p, bx, by, a) { ctx.globalAlpha = a; petal(ctx, bx, by, p.rot, p.c, 1.3); ctx.globalAlpha = 1; }
    function drop(I, h) { const c = CLU[(Math.random() * CLU.length) | 0]; return I.add({ x: h.x + c[0] + A.rnd(-0.5, 0.5), y: h.y + c[1] + A.rnd(-0.3, 0.3), z: h.z + c[2] - 0.2, vx: A.rnd(0.1, 0.5), vy: A.rnd(-0.1, 0.4), vz: -A.rnd(0.6, 1.0), sp: A.rnd(-3, 3), rot: Math.random() * TAU, c: PINK[(Math.random() * 4) | 0], life: 12, upd: fallUpd, draw: fallDraw }); }
    // ---- particle layers: petals in two sizes letting go of the blossom and riding the breeze
    // (more when the wind shakes the branch), pollen drifting round it, light catching the
    // flowers, and a soft pink glow behind
    const fromBloom = () => { const c = CLU[(Math.random() * CLU.length) | 0]; return [[c[0] + (Math.random() - 0.5) * 1.2, c[1] + (Math.random() - 0.5) * 0.6, c[2] + (Math.random() - 0.5) * 0.6], null]; };
    const gusty = (I) => 1 + 3 * (I.st.gust || 0);
    const sdVfx = () => [
      { kind: 'glow', side: -1, at: (I, h) => [h.x + 1.8, h.y - 1, h.z + 5], r: 4.2, sy: 1, color: '#ffb0d0', alpha: 0.12 },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'fn', fn: fromBloom }, rate: 5, life: [2.6, 3.6], speed: [0.3, 0.6], dir: 'down', spread: 0.7, acc: [0.7, 0.2, -0.15], tex: 'petal', size: 0.22, sj: [0.8, 1.3], alpha: [0, 1, 1, 0], pick: ['#ffc8dc', '#ffb0cc', '#ffe0ec', '#f898b8'], rot: [0, TAU], spin: [-3, 3], when: gusty },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'fn', fn: fromBloom }, rate: 7, life: [2, 3], speed: [0.4, 0.8], dir: 'down', spread: 0.9, acc: [0.9, 0.3, -0.1], tex: 'petal', size: 0.12, sj: [0.7, 1.2], alpha: [0, 1, 1, 0], pick: ['#ffd8e8', '#ffc0d8', '#ffffff'], rot: [0, TAU], spin: [-4, 4], when: gusty },
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'fn', fn: fromBloom }, rate: 6, life: [1.6, 2.6], speed: [0.1, 0.3], spread: 1, tex: 'dust', size: 0.06, alpha: [0, 1, 0], pick: ['#fff4c0', '#ffe8f0'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'fn', fn: fromBloom }, rate: 6, life: [0.3, 0.6], tex: 'glint', size: [0, 0.22, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#ffe0ee'] },
    ];
    SIG.sakuradrift = {
      vfx: sdVfx,
      reach: { rx: 12, up: 14, dn: 8 },
      plateZ: 10.8,
      view: { k: 0.4, y: -4 },
      init(I, st) { st.ct = 0; st.gust = 0; st.ps = 0; st.carpet = []; },
      tint() { return { c: [255, 190, 215], k: 0.2, e: 0.1 }; },
      light(I) { return { r: 9, c: '#ffb0d0', f: 0.5 }; },
      update(I, dt, h) {
        const st = I.st;
        if (!st.seeded) { st.seeded = 1; for (let i = 0; i < 14; i++) { const p = drop(I, h); if (p) { p.z = Math.max(h.z + 0.2, p.z - Math.random() * 5); p.age = 0.5; } } }
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.gust = K.pulse(st.ct, PER, 2.2);
        st.ps += dt * (5 + st.gust * 22); while (st.ps > 1) { st.ps -= 1; drop(I, h); }
        for (const c of st.carpet) c.age += dt; st.carpet = st.carpet.filter((c) => c.age < 8);
      },
      ground(ctx, I, h) {
        const st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 4); g.addColorStop(0, 'rgba(255,190,215,0.45)'); g.addColorStop(1, 'rgba(255,190,215,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4, 0, TAU); ctx.fill();
        for (const [x, y, r, c] of CARPET) petal(ctx, x, y, r, c, 1.3);
        ctx.restore();
        for (const c of st.carpet) { ctx.save(); K.ground(ctx, c.x, c.y, h.z); ctx.globalAlpha = 1 - cl((c.age - 6) / 2); petal(ctx, 0, 0, c.rot, c.c, 1.3); ctx.restore(); }
      },
      back(ctx, I, h) { tree(ctx, I, h); },
    };
  }

  // =====================================================================
  // OBSIDIAN — you stand on a disc of polished volcanic glass, black as a mirror, and your
  // reflection stands upside down in it, dark and violet. Blades of obsidian break out of
  // the ground round its rim, catching sharp highlights, and flakes of black glass orbit you.
  // Molten violet still glows in the cracks. Every so often the old violence flares up.
  // =====================================================================
  {
    const PER = 8, FR = 3.5;
    const BL = [];
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + (A.hash(i * 3) - 0.5) * 0.3, fr = Math.max(0, Math.sin(a)); BL.push({ a, r: FR - 0.1 + A.hash(i * 5) * 0.5, H: (1.4 + A.hash(i * 7) * 1.6) * (1 - 0.6 * fr), w: 0.32 + A.hash(i * 9) * 0.2, lean: (A.hash(i * 11) - 0.3) * 0.5 }); }
    const FL = [];
    for (let i = 0; i < 9; i++) FL.push({ a: (i / 9) * TAU, r: 1.9 + A.hash(i * 13) * 0.6, z: 1.3 + A.hash(i * 17) * 2.6, s: 0.22 + A.hash(i * 19) * 0.14, sp: 0.5 + A.hash(i * 23) * 0.3 });
    const CR = [];
    for (let i = 0; i < 8; i++) { let a = (i / 8) * TAU + 0.2, r = FR - 0.2; const P = [[Math.cos(a) * r, Math.sin(a) * r]]; for (let j = 0; j < 4; j++) { a += (A.hash(i * 7 + j) - 0.5) * 0.4; r += 0.35; P.push([Math.cos(a) * r, Math.sin(a) * r]); } CR.push(P); }
    const CRACK = new Path2D(); for (const P of CR) { CRACK.moveTo(P[0][0], P[0][1]); for (let j = 1; j < P.length; j++) CRACK.lineTo(P[j][0], P[j][1]); }
    const wash = (g, w, hh) => { const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, 'rgba(150,110,225,0.7)'); gr.addColorStop(1, 'rgba(70,40,120,0.8)'); return gr; };
    function blade(ctx, x, gy, b, glint) {
      const dir = Math.cos(b.a) >= 0 ? 1 : -1, tx = x + b.lean * dir + dir * 0.15, ty = gy - b.H, mx = x - b.w * 0.55 + (tx - x) * 0.45, my = gy - b.H * 0.5;
      ctx.fillStyle = '#100a18'; ctx.beginPath(); ctx.moveTo(x - b.w, gy); ctx.lineTo(mx, my); ctx.lineTo(tx, ty); ctx.lineTo(x + b.w * 0.7, gy + 0.04); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2a1c3a'; ctx.beginPath(); ctx.moveTo(x + b.w * 0.05, gy + 0.03); ctx.lineTo(tx, ty); ctx.lineTo(x + b.w * 0.7, gy + 0.04); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(192,138,255,0.75)'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(x - b.w, gy); ctx.lineTo(mx, my); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.strokeStyle = 'rgba(60,40,80,0.9)'; ctx.lineWidth = 0.03; ctx.beginPath(); for (let k = 1; k < 3; k++) { const u = k / 3; ctx.moveTo(x - b.w * (1 - u) * 0.8, gy - b.H * u * 0.6); ctx.quadraticCurveTo(x + b.w * 0.2, gy - b.H * u * 0.6 - 0.15, x + b.w * 0.5 * (1 - u), gy - b.H * u * 0.5); } ctx.stroke();
      const sp = 0.5 + 0.5 * glint;
      ctx.strokeStyle = A.rgb('#ffffff', 0.55 + 0.45 * glint); ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(mx + (tx - mx) * 0.3, my + (ty - my) * 0.3); ctx.lineTo(mx + (tx - mx) * (0.6 + 0.3 * sp), my + (ty - my) * (0.6 + 0.3 * sp)); ctx.stroke();
      if (glint > 0.6) { K.add(ctx); ctx.fillStyle = '#ffffff'; K.flare(ctx, tx, ty + 0.1, 0.5 * glint, 0.12, 0); ctx.fill(); K.norm(ctx); }
    }
    function blades(ctx, I, h, front) {
      const st = I.st, t = I.t, list = BL.map((b, i) => [b, i]).filter(([b]) => (Math.sin(b.a) > 0) === front).sort((p, q) => Math.sin(p[0].a) - Math.sin(q[0].a));
      for (const [b, i] of list) { const gl = st.fl > 0 ? Math.max(0, 1 - Math.abs(st.ct * 6 - i)) : Math.max(0, Math.sin(t * 0.9 + i * 2.1)) ** 8; blade(ctx, h.x + Math.cos(b.a) * b.r, BY(h.y + Math.sin(b.a) * b.r * 0.88, h.z), b, gl); }
    }
    function flakes(ctx, I, h, front) {
      const st = I.st, t = I.t, out = 1 + st.burst * 0.8;
      for (let i = 0; i < FL.length; i++) {
        const f = FL[i], a = f.a + t * f.sp; if ((Math.sin(a) > 0) !== front) continue;
        const x = h.x + Math.cos(a) * f.r * out, y = BY(h.y + Math.sin(a) * f.r * out * 0.85, h.z + f.z + Math.sin(t * 1.5 + i) * 0.2), r = t * 1.2 + i, s = f.s;
        ctx.fillStyle = '#140c1e'; ctx.beginPath(); ctx.moveTo(x + Math.cos(r) * s * 1.4, y + Math.sin(r) * s); ctx.lineTo(x + Math.cos(r + 1.9) * s, y + Math.sin(r + 1.9) * s * 0.8); ctx.lineTo(x + Math.cos(r + 3.3) * s * 1.1, y + Math.sin(r + 3.3) * s); ctx.lineTo(x + Math.cos(r + 4.6) * s * 0.8, y + Math.sin(r + 4.6) * s * 0.9); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(192,138,255,0.8)'; ctx.lineWidth = 0.03; ctx.stroke();
        const gl = Math.max(0, Math.sin(t * 2 + i * 1.7)); if (gl > 0.9) { K.add(ctx); ctx.fillStyle = '#ffffff'; K.flare(ctx, x, y, 0.4 * (gl - 0.9) * 10, 0.14, 0); ctx.fill(); K.norm(ctx); }
      }
    }
    // ---- particle layers: shards of black glass floating round you at every depth, sharp glints
    // off their edges, embers rising off the rim, faint violet heat climbing the air, and a dim
    // violet glow
    const obVfx = () => [
      { kind: 'glow', side: -1, at: (I, h) => [h.x, h.y, h.z + 2], r: 4.6, sy: 1, color: '#8a5aff', alpha: 0.1 },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 2.6], shape: { k: 'shell', r: 3 }, rate: 5, prewarm: 4, life: [3, 4.5], orbit: 0.4, speed: [0.02, 0.08], tex: 'shard', size: [0, 0.36, 0.36, 0], sj: [0.6, 1.5], alpha: [0, 1, 1, 0], pick: ['#14101c', '#221a30', '#2e2440'], rot: [0, TAU], spin: [-1.2, 1.2] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 2.6], shape: { k: 'shell', r: 3.1 }, rate: 12, life: [0.25, 0.5], tex: 'glint', size: [0, 0.26, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#d8c8ff'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.1], shape: { k: 'ring', r: FR, r0: FR - 0.6 }, rate: 9, life: [1.2, 2], speed: [0.6, 1.2], dir: 'up', spread: 0.4, tex: 'ember', size: [0.08, 0.06, 0], alpha: [0, 1, 0], pick: ['#ff8a3a', '#c87aff', '#ffb05a'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.4], shape: { k: 'ring', r: FR, r0: 1.4 }, rate: 3, life: [1.6, 2.4], speed: [0.5, 0.9], dir: 'up', tex: 'wisp', size: [0.4, 0.8, 1], alpha: [0, 0.22, 0], pick: ['#a87aff', '#7a5ad8'] },
    ];
    SIG.obsidian = {
      vfx: obVfx,
      reach: { rx: 11, up: 14, dn: 8 },
      plateZ: 8.2,
      view: { k: 0.48, y: -2.4 },
      init(I, st) { st.ct = 0; st.fl = 0; st.burst = 0; },
      tint() { return { c: [22, 18, 28], k: 0.92, e: 0, ol: 1.9 }; },
      light(I) { return { r: 8, c: '#c08aff', f: 0.45 + 0.35 * I.st.fl }; },
      update(I, dt) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.fl = st.ct < 1.6 ? 1 - st.ct / 1.6 : 0;
        st.burst = st.ct < 2.2 ? Math.sin((st.ct / 2.2) * Math.PI) : 0;
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, fy = BY(h.y, h.z);
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // molten cracks running out from under the rim
        ctx.lineCap = 'round'; ctx.strokeStyle = A.rgb('#5a1a8a', 0.9); ctx.lineWidth = 0.18; ctx.stroke(CRACK);
        ctx.strokeStyle = A.rgb(A.mix([192, 110, 255], [255, 230, 255], st.fl), 0.9); ctx.lineWidth = 0.06 + st.fl * 0.05; ctx.stroke(CRACK);
        const g = ctx.createRadialGradient(0, 0, FR * 0.6, 0, 0, FR + 0.2); g.addColorStop(0, '#0a0610'); g.addColorStop(0.85, '#140c1e'); g.addColorStop(1, 'rgba(40,20,60,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, FR + 0.2, 0, TAU); ctx.fill();
        ctx.strokeStyle = A.rgb('#c08aff', 0.45 + 0.4 * st.fl); ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(0, 0, FR - 0.1, 0, TAU); ctx.stroke();
        ctx.restore();
        // your reflection, upside down in the glass, and the blades' reflections with it
        const fc = K.faces(ctx, h, st, wash, 'refl');
        ctx.save(); ctx.beginPath(); ctx.ellipse(h.x, fy, FR - 0.15, (FR - 0.15) * S, 0, 0, TAU); ctx.clip();
        const sh = ctx.createRadialGradient(h.x - 0.8, fy - 0.5, 0.2, h.x, fy, FR); sh.addColorStop(0, 'rgba(120,80,190,0.35)'); sh.addColorStop(1, 'rgba(120,80,190,0)');
        ctx.fillStyle = sh; ctx.fillRect(h.x - FR, fy - FR, FR * 2, FR * 2);
        ctx.globalAlpha = 0.45;
        for (let i = 0; i < BL.length; i++) { const b = BL[i]; if (Math.sin(b.a) > 0.2) continue; const bx = h.x + Math.cos(b.a) * b.r, gy = BY(h.y + Math.sin(b.a) * b.r * 0.88, h.z); ctx.save(); ctx.translate(0, 2 * gy); ctx.scale(1, -1); blade(ctx, bx, gy, b, 0); ctx.restore(); }
        if (fc) { ctx.globalAlpha = 0.6; ctx.save(); ctx.translate(0, 2 * fy); ctx.scale(1, -1); ctx.drawImage(fc.cv, 0, 0, fc.w, fc.h, h.x + fc.ox, fy + fc.oy, fc.ww, fc.wh); ctx.restore(); }
        ctx.globalAlpha = 1; ctx.restore();
        // bevelled rim: lit on the far side, violet on the near
        ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.lineWidth = 0.09;
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(0, 0, FR - 0.12, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
        ctx.strokeStyle = A.rgb('#b070ff', 0.7); ctx.beginPath(); ctx.arc(0, 0, FR - 0.12, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
        ctx.restore();
        // gloss streaks across the glass
        ctx.save(); ctx.beginPath(); ctx.ellipse(h.x, fy, FR - 0.15, (FR - 0.15) * S, 0, 0, TAU); ctx.clip();
        ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 0.34; ctx.beginPath(); for (let i = 0; i < 3; i++) { const o = ((t * 0.15 + i * 0.33) % 1) * 8 - 4; ctx.moveTo(h.x + o - 2, fy + 2); ctx.lineTo(h.x + o + 2, fy - 2); } ctx.stroke();
        ctx.strokeStyle = 'rgba(192,138,255,0.18)'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.moveTo(h.x - 2.4, fy + 0.9); ctx.lineTo(h.x - 0.6, fy - 0.9); ctx.stroke();
        ctx.restore();
      },
      back(ctx, I, h) { blades(ctx, I, h, false); flakes(ctx, I, h, false); },
      front(ctx, I, h) { blades(ctx, I, h, true); flakes(ctx, I, h, true); },
    };
  }

  // =====================================================================
  // AETHER — you stand inside a bubble of the stuff between the stars: a sphere of thin film
  // whose surface swirls with oil-on-water colour, with small stars drifting inside it. It
  // rests on the ground and throws a ring of colour there. Every so often the film ripples
  // and buds off little bubbles that float away.
  // =====================================================================
  {
    const PER = 8, R = 3.1;
    const STAR = [];
    for (let i = 0; i < 16; i++) { const u = A.hash(i * 3) * 2 - 1, a = A.hash(i * 5) * TAU, r = Math.cbrt(A.hash(i * 7)) * 0.8; const q = Math.sqrt(1 - u * u); STAR.push([Math.cos(a) * q * r, Math.sin(a) * q * r, u * r, A.hash(i * 11) * 6]); }
    const centre = (h) => [h.x, BY(h.y, h.z + R)];
    function rim(I, k) { const t = I.t, w = I.st.wob; return (a) => R * (1 + 0.04 * w * Math.sin(a * 3 + t * 7) + 0.015 * Math.sin(a * 5 - t * 2)) * k; }
    function outline(ctx, cx, cy, rf) { ctx.beginPath(); for (let j = 0; j <= 48; j++) { const a = (j / 48) * TAU, r = rf(a); j ? ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.closePath(); }
    function film(ctx, I, h, a) {
      const t = I.t, [cx, cy] = centre(h);
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const hue = (t * 25 + i * 60) % 360;
        ctx.strokeStyle = A.toHex(A.hslRgb(hue, 90, 65)); ctx.globalAlpha = a; ctx.lineWidth = 0.55;
        ctx.beginPath();
        for (let j = 0; j <= 20; j++) { const u = j / 20, x = cx - R + u * 2 * R, y = cy - R + ((i + 0.5) / 6) * 2 * R + Math.sin(u * 5 + t * 0.8 + i * 1.3) * 0.5; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.lineCap = 'butt';
    }
    function stars(ctx, I, h, front) {
      const t = I.t, rot = t * 0.25;
      for (const [x, y, z, ph] of STAR) {
        const c = Math.cos(rot), s = Math.sin(rot), xx = x * c - y * s, yy = x * s + y * c; if ((yy > 0) !== front) continue;
        const sx = h.x + xx * R, sy = BY(h.y + yy * R, h.z + R + z * R), k = 0.5 + 0.5 * Math.sin(t * 2.5 + ph);
        K.add(ctx); K.glow(ctx, '#c8fff8', sx, sy, 0.5, 0.5 * k); K.norm(ctx);
        ctx.fillStyle = A.rgb('#ffffff', 0.6 + 0.4 * k); K.flare(ctx, sx, sy, 0.22 + 0.18 * k, 0.16, 0); ctx.fill();
      }
    }
    function budUpd(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 0.5; p.vy *= 1 - dt * 0.5; }
    function budDraw(ctx, p, bx, by, a, k, I) { const hue = (I.t * 60 + p.sw * 50) % 360; ctx.strokeStyle = A.rgb(A.hslRgb(hue, 90, 70), 0.8 * a); ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(bx, by, p.r, 0, TAU); ctx.stroke(); ctx.fillStyle = A.rgb('#ffffff', 0.7 * a); ctx.beginPath(); ctx.arc(bx - p.r * 0.4, by - p.r * 0.4, p.r * 0.18, 0, TAU); ctx.fill(); }
    // ---- particle layers: small bubbles budding off the big one and drifting away, colour
    // sliding across its film, glints of light on it, motes of starlight inside, and a pale glow
    const AC = (I, h) => [h.x, h.y, h.z + R * 0.92];
    const IRID = ['#ffb0e8', '#b0e8ff', '#c8ffb0', '#ffe8a0', '#d0b8ff'];
    const aeVfx = () => [
      { kind: 'glow', side: -1, at: AC, r: 4.4, sy: 1, color: '#c8d8ff', alpha: 0.1 },
      { local: 1, at: AC, shape: { k: 'shell', r: R }, rate: 3, life: [2.4, 3.4], speed: [0.3, 0.6], dir: 'out', acc: [0, 0, 0.4], tex: 'bubble', size: [0.1, 0.26, 0.3], sj: [0.6, 1.4], alpha: [0, 0.85, 0], pick: IRID },
      { local: 1, at: AC, shape: { k: 'shell', r: R * 0.99 }, rate: 12, life: [0.6, 1], speed: [1.2, 1.8], dir: 'tan', tex: 'streak', stretch: 0.2, maxLen: 1, size: [0.05, 0.04, 0], alpha: [0, 0.55, 0], pick: IRID },
      { local: 1, at: AC, shape: { k: 'shell', r: R }, rate: 9, life: [0.3, 0.6], tex: 'glint', size: [0, 0.26, 0], alpha: [0, 1, 0], pick: ['#ffffff'] },
      { local: 1, at: AC, shape: { k: 'sphere', r: R * 0.85 }, rate: 10, life: [0.8, 1.6], speed: [0.05, 0.2], tex: 'star', size: [0, 0.18, 0], alpha: [0, 1, 0], pick: IRID },
    ];
    SIG.aether = {
      vfx: aeVfx,
      reach: { rx: 11, up: 14, dn: 8 },
      plateZ: 8.8,
      view: { k: 0.44, y: -3.4 },
      init(I, st) { st.ct = 0; st.wob = 0; },
      tint() { return { c: [200, 255, 248], k: 0.18, e: 0.16 }; },
      light(I) { return { r: 10, c: '#5ad8ff', f: 0.55 }; },
      update(I, dt, h) {
        const st = I.st, was = st.wob;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.wob = K.pulse(st.ct, PER, 2);
        if (was < 0.5 && st.wob >= 0.5) for (let i = 0; i < 7; i++) { const a = Math.random() * TAU, e = A.rnd(-0.6, 0.9); I.add({ x: h.x + Math.cos(a) * R * Math.cos(e), y: h.y + Math.sin(a) * R * Math.cos(e), z: h.z + R + Math.sin(e) * R, vx: Math.cos(a) * 1.2, vy: Math.sin(a) * 1.2, vz: A.rnd(0.6, 1.4), r: A.rnd(0.18, 0.4), life: 3, upd: budUpd, draw: budDraw }); }
      },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.fillStyle = 'rgba(30,60,80,0.25)'; ctx.beginPath(); ctx.arc(0, 0, R * 0.75, 0, TAU); ctx.fill();
        for (let i = 0; i < 5; i++) { ctx.strokeStyle = A.rgb(A.hslRgb((t * 40 + i * 70) % 360, 90, 62), 0.45); ctx.lineWidth = 0.12; ctx.beginPath(); ctx.arc(0, 0, R * 0.8 + i * 0.13, 0, TAU); ctx.stroke(); }
        ctx.restore();
      },
      back(ctx, I, h) {
        const [cx, cy] = centre(h), rf = rim(I, 1);
        ctx.save(); outline(ctx, cx, cy, rf); ctx.clip();
        ctx.fillStyle = 'rgba(150,230,240,0.1)'; ctx.fillRect(cx - R * 1.2, cy - R * 1.2, R * 2.4, R * 2.4);
        film(ctx, I, h, 0.26);
        ctx.restore();
        stars(ctx, I, h, false);
      },
      front(ctx, I, h) {
        const t = I.t, [cx, cy] = centre(h), rf = rim(I, 1);
        stars(ctx, I, h, true);
        ctx.save(); outline(ctx, cx, cy, rf); ctx.clip(); film(ctx, I, h, 0.1);
        const g = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R * 1.04); g.addColorStop(0, 'rgba(200,255,250,0)'); g.addColorStop(0.75, A.rgb(A.hslRgb((t * 40) % 360, 90, 72), 0.3)); g.addColorStop(1, 'rgba(240,255,255,0.6)');
        ctx.fillStyle = g; ctx.fillRect(cx - R * 1.2, cy - R * 1.2, R * 2.4, R * 2.4);
        ctx.restore();
        ctx.strokeStyle = 'rgba(235,255,255,0.75)'; ctx.lineWidth = 0.05; outline(ctx, cx, cy, rf); ctx.stroke();
        ctx.strokeStyle = A.rgb(A.hslRgb((t * 40 + 180) % 360, 90, 70), 0.6); ctx.lineWidth = 0.04; outline(ctx, cx, cy, rim(I, 0.97)); ctx.stroke();
        // window highlight
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.84, Math.PI * 1.1, Math.PI * 1.38); ctx.stroke();
        ctx.lineWidth = 0.1; ctx.beginPath(); ctx.arc(cx, cy, R * 0.84, Math.PI * 1.43, Math.PI * 1.5); ctx.stroke(); ctx.lineCap = 'butt';
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(cx + R * 0.45, cy + R * 0.5, 0.25, 0.12, -0.6, 0, TAU); ctx.fill();
      },
    };
  }

  // =====================================================================
  // LUNAR VEIL — a silver crescent sits on your head and from it falls a veil of moonlight,
  // sheer and pale blue, embroidered with stars, down your back and out across the ground
  // behind you in a long train that streams out further when you walk. Every so often a
  // night wind lifts it and the stars on it flare.
  // =====================================================================
  {
    const PER = 9, NU = 12;
    const EMB = [];
    for (let i = 0; i < 16; i++) EMB.push([0.12 + A.hash(i * 3) * 0.85, A.hash(i * 5) * 1.8 - 0.9, A.hash(i * 7) * 6, 0.14 + A.hash(i * 9) * 0.12]);
    function vp(h, I, u, v) {
      const st = I.st, t = I.t, y = yawOf(h), fx = Math.cos(y), fy = Math.sin(y), rx = Math.sin(y), ry = -Math.cos(y), lift = st.lift;
      const d = 0.38 + 0.7 * u + (2.6 + st.tr * 2.2) * u * u * u + lift * u * 1.2;
      const s = v * (0.75 + u * 1.9) + Math.sin(t * 1.8 + u * 5 + v) * 0.14 * u;
      let z = 4.35 * (1 - u) + Math.sin(t * 2.1 + u * 6 + v * 3) * 0.14 * u + lift * Math.sin(u * Math.PI) * 1.8;
      if (z < 0.03) z = 0.03;
      return [h.x - fx * d + rx * s, BY(h.y - fy * d + ry * s, h.z + z)];
    }
    function veil(ctx, I, h) {
      const t = I.t, st = I.st, L = [], Rr = [], B = [];
      for (let i = 0; i <= NU; i++) { const u = i / NU; L.push(vp(h, I, u, -1)); Rr.push(vp(h, I, u, 1)); }
      for (let j = 0; j <= 8; j++) B.push(vp(h, I, 1, -1 + (j / 8) * 2));
      const top = Math.min(L[0][1], Rr[0][1]), bot = Math.max(B[4][1], L[NU][1], Rr[NU][1]);
      const g = ctx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, 'rgba(205,215,255,0.66)'); g.addColorStop(0.5, 'rgba(140,158,240,0.5)'); g.addColorStop(1, 'rgba(96,112,220,0.36)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (const p of L) ctx.lineTo(p[0], p[1]); for (const p of B) ctx.lineTo(p[0], p[1]); for (let i = NU; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]); ctx.closePath(); ctx.fill();
      // folds
      ctx.lineWidth = 0.05;
      for (const v of [-0.6, -0.2, 0.2, 0.6]) {
        ctx.strokeStyle = 'rgba(90,106,168,0.3)'; ctx.beginPath(); for (let i = 0; i <= NU; i++) { const p = vp(h, I, i / NU, v + 0.06); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); for (let i = 0; i <= NU; i++) { const p = vp(h, I, i / NU, v); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
      }
      // silver hem over a dark seam
      ctx.strokeStyle = 'rgba(58,70,150,0.6)'; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (const p of L) ctx.lineTo(p[0], p[1]); for (const p of B) ctx.lineTo(p[0], p[1]); for (let i = NU; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (const p of L) ctx.lineTo(p[0], p[1]); for (const p of B) ctx.lineTo(p[0], p[1]); for (let i = NU; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]); ctx.stroke();
      // embroidered stars
      for (const [u, v, ph, s] of EMB) { const p = vp(h, I, u, v), k = 0.55 + 0.45 * Math.sin(t * 2 + ph) + st.lift * 0.6; ctx.fillStyle = A.rgb('#ffffff', Math.min(1, 0.6 + 0.4 * k)); K.flare(ctx, p[0], p[1], s * (0.8 + 0.5 * k), 0.16, 0); ctx.fill(); if (k > 0.9) { K.add(ctx); K.glow(ctx, '#d8e0ff', p[0], p[1], 0.5, 0.5); K.norm(ctx); } }
    }
    function tiara(ctx, I, h) {
      const [x, y] = bodyPt(h, 0.05, 0, 4.6), t = I.t;
      K.add(ctx); K.glow(ctx, '#d8e0ff', x, y, 1.4, 0.7 + 0.3 * I.st.lift); K.norm(ctx);
      const cg = ctx.createLinearGradient(x - 0.7, 0, x + 0.7, 0); cg.addColorStop(0, '#c8d0f0'); cg.addColorStop(0.5, '#ffffff'); cg.addColorStop(1, '#a8b4e8');
      const cy = y - 0.3;
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, cy, 0.62, -Math.PI * 0.08, Math.PI * 1.08, false); ctx.arc(x, cy - 0.26, 0.52, Math.PI * 1.1, -Math.PI * 0.1, true); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#3e4c9a'; ctx.lineWidth = 0.05; ctx.stroke();
      ctx.fillStyle = '#7a8ef0'; ctx.strokeStyle = '#2e3a80'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(x, cy - 0.3); ctx.lineTo(x + 0.14, cy - 0.1); ctx.lineTo(x, cy + 0.1); ctx.lineTo(x - 0.14, cy - 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; K.flare(ctx, x + 0.03, cy - 0.12, 0.32 + Math.sin(t * 3) * 0.06, 0.15, 0); ctx.fill();
    }
    function moteDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb('#eef2ff', a); ctx.fillRect(bx - 0.04, by - 0.04, 0.08, 0.08); }
    // ---- particle layers: a soft moonbeam falling on you, embroidered stars glinting all over
    // the veil, motes of moonlight drifting off its edges, silver sparkle rising round you,
    // and a pale light behind the crescent
    const vw = (h, I, u, v) => { const st = I.st, y = yawOf(h), fx = Math.cos(y), fy = Math.sin(y), rx = Math.sin(y), ry = -Math.cos(y); const d = 0.38 + 0.7 * u + (2.6 + st.tr * 2.2) * u * u * u + st.lift * u * 1.2, s = v * (0.75 + u * 1.9), z = Math.max(0.05, 4.35 * (1 - u) + st.lift * Math.sin(u * Math.PI) * 1.8); return [h.x - fx * d + rx * s, h.y - fy * d + ry * s, h.z + z]; };
    const onVeil = (edge) => (I, h) => { const p = vw(h, I, Math.random(), edge ? (Math.random() < 0.5 ? -1 : 1) : Math.random() * 2 - 1); return [[p[0] - h.x, p[1] - h.y, p[2] - h.z], null]; };
    const lvVfx = () => [
      { kind: 'glow', side: -1, at: (I, h) => K.head(h, 0.5), r: 3.4, sy: 1, color: '#d8e0ff', alpha: 0.14 },
      { kind: 'beam', side: -1, from: (I, h) => [h.x - 0.8, h.y - 1, h.z + 14], to: (I, h) => [h.x, h.y, h.z + 0.2], width: [0.9, 1.8], color: ['#e8eeff', '#c8d4ff'], alpha: [0.02, 0.1], glow: 1.3, core: 0, seg: 4 },
      { at: (I, h) => [h.x, h.y, h.z], shape: { k: 'fn', fn: onVeil(0) }, rate: 16, life: [0.5, 1], tex: 'star', size: [0, 0.2, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#e0e8ff', '#c8d4ff'] },
      { at: (I, h) => [h.x, h.y, h.z], shape: { k: 'fn', fn: onVeil(1) }, rate: 8, life: [1.6, 2.4], speed: [0.1, 0.3], dir: 'down', spread: 0.8, tex: 'dust', size: 0.07, alpha: [0, 1, 0], pick: ['#eef2ff', '#c8d4ff'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 2.2, r0: 0.6, h: 3 }, rate: 7, life: [1.4, 2.2], speed: [0.3, 0.6], dir: 'up', tex: 'spark', size: [0, 0.1, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#d8e0ff'] },
    ];
    SIG.lunarveil = {
      vfx: lvVfx,
      reach: { rx: 10, up: 16, dn: 8 },
      plateZ: 7.2,
      view: { k: 0.46, y: -2.6 },
      init(I, st) { st.ct = 0; st.lift = 0; st.tr = 0; st.ms = 0; },
      tint() { return { c: [216, 224, 255], k: 0.3, e: 0.16 }; },
      light(I) { return { r: 9, c: '#d8e0ff', f: 0.5 + 0.2 * I.st.lift }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.lift = K.pulse(st.ct, PER, 2.4);
        st.tr += (((h.moving || 0) > 0.12 ? 1 : 0) - st.tr) * Math.min(1, dt * 2.5);
        st.ms += dt * 6; while (st.ms > 1) { st.ms -= 1; I.add({ x: h.x + A.rnd(-2.5, 2.5), y: h.y + A.rnd(-2.5, 1.5), z: h.z + A.rnd(4, 6), vz: -A.rnd(0.5, 0.9), vx: A.rnd(-0.2, 0.2), life: 4, add: 1, draw: moteDraw }); }
      },
      ground(ctx, I, h) {
        const st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 3.6); g.addColorStop(0, 'rgba(170,185,250,0.45)'); g.addColorStop(1, 'rgba(170,185,250,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, TAU); ctx.fill();
        if (st.lift > 0.02) { ctx.strokeStyle = A.rgb('#eef2ff', st.lift * 0.6); ctx.lineWidth = 0.08; ctx.beginPath(); ctx.arc(0, 0, 1.5 + (st.ct / 2.4) * 3, 0, TAU); ctx.stroke(); }
        ctx.restore();
      },
      back(ctx, I, h) { if (backIsBehind(h)) veil(ctx, I, h); },
      front(ctx, I, h) { if (!backIsBehind(h)) veil(ctx, I, h); tiara(ctx, I, h); },
    };
  }

  // =====================================================================
  // GALE DANCER — two long dancer's ribbons whirl round you on the wind, each led by a bright
  // little gust, looping and twisting so you see both faces of the silk. Wind lines sweep the
  // ground and leaves ride the draught. Every so often the gust takes both ribbons up into a
  // spiral round you like a small whirlwind.
  // =====================================================================
  {
    const PER = 8, N = 76, DT = 1 / 30;
    // each ribbon's leading end follows a looping path (a big circle with a smaller, faster
    // counter-loop on it); its recent positions, kept relative to you, are the ribbon
    function sample(st, r) {
      const g = st.gust, o = r * Math.PI, R1 = 2.7 * (1 - 0.38 * g), R2 = 0.95 * (1 - 0.85 * g);
      const a1 = st.p1 + o, a2 = st.p2 + o * 1.3;
      const zn = 2.6 + 1.3 * Math.sin(st.pz + r * 1.5), zg = 0.9 + 4.2 * (0.5 + 0.5 * Math.sin(st.pz * 0.55 + o));
      return [Math.cos(a1) * R1 + Math.cos(a2) * R2, (Math.sin(a1) * R1 + Math.sin(a2) * R2) * 0.85, zn + (zg - zn) * g, st.pt + r * 2];
    }
    function step(st, dt) {
      st.p1 += dt * (1.35 + 2.6 * st.gust); st.p2 -= dt * 2.7 * (1 - 0.6 * st.gust); st.pz += dt * 1.7; st.pt += dt * 3.2;
      for (let r = 0; r < 2; r++) { st.hist[r].unshift(sample(st, r)); if (st.hist[r].length > N + 1) st.hist[r].pop(); }
    }
    function ribbon(ctx, I, h, r, front) {
      const t = I.t, H = I.st.hist[r]; if (!H || H.length < 3) return;
      const P = H.map((q, k) => [h.x + q[0], BY(h.y + q[1], h.z + q[2]), h.y + q[1], Math.sin(q[3] + k * 0.12)]);
      const n = P.length - 1, edge = new Path2D();
      for (let k = 0; k < n; k++) {
        const a = P[k], b = P[k + 1]; if (((a[2] + b[2]) / 2 >= h.y) !== front) continue;
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, fa = 1 - k / n, fb = 1 - (k + 1) / n;
        const wa = 0.06 + 0.55 * Math.abs(a[3]) * (0.35 + 0.65 * fa), wb = 0.06 + 0.55 * Math.abs(b[3]) * (0.35 + 0.65 * fb);
        ctx.fillStyle = A.rgb(a[3] > 0 ? [150, 245, 205] : [30, 160, 118], 0.45 + 0.5 * fa);
        ctx.beginPath(); ctx.moveTo(a[0] + nx * wa, a[1] + ny * wa); ctx.lineTo(b[0] + nx * wb, b[1] + ny * wb); ctx.lineTo(b[0] - nx * wb, b[1] - ny * wb); ctx.lineTo(a[0] - nx * wa, a[1] - ny * wa); ctx.closePath(); ctx.fill();
        edge.moveTo(a[0] + nx * wa, a[1] + ny * wa); edge.lineTo(b[0] + nx * wb, b[1] + ny * wb); edge.moveTo(a[0] - nx * wa, a[1] - ny * wa); edge.lineTo(b[0] - nx * wb, b[1] - ny * wb);
      }
      ctx.strokeStyle = 'rgba(12,92,68,0.75)'; ctx.lineWidth = 0.035; ctx.stroke(edge);
      const hd = P[0]; if ((hd[2] >= h.y) === front) { K.add(ctx); K.glow(ctx, '#c8ffe8', hd[0], hd[1], 1.0, 0.9); ctx.fillStyle = '#ffffff'; K.flare(ctx, hd[0], hd[1], 0.55, 0.15, t * 2); ctx.fill(); K.norm(ctx); }
    }
    function leafUpd(p, dt, I, host) { p.ang += p.w * dt * (1 + I.st.gust * 2); p.r += (p.r0 * (1 - I.st.gust * 0.4) - p.r) * dt; p.z += (p.vz + I.st.gust * 1.5) * dt; p.x = host.x + Math.cos(p.ang) * p.r; p.y = host.y + Math.sin(p.ang) * p.r * 0.85; p.rot += dt * 4; }
    function leafDraw(ctx, p, bx, by, a) { ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.fillStyle = A.rgb(p.c, a); ctx.beginPath(); ctx.moveTo(-0.16, 0); ctx.quadraticCurveTo(0, -0.12, 0.16, 0); ctx.quadraticCurveTo(0, 0.12, -0.16, 0); ctx.fill(); ctx.strokeStyle = A.rgb('#1a6a4a', a); ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(-0.14, 0); ctx.lineTo(0.14, 0); ctx.stroke(); ctx.restore(); }
    // ---- particle layers: wind streaking round you, leaves tumbling on the draught, dust kicked
    // up at your feet as you move, and a soft green light
    const gdVfx = () => [
      { kind: 'glow', at: (I, h) => [h.x, h.y, h.z + 2.5], r: 4, sy: 1, color: '#78e8b8', alpha: 0.09 },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.4], shape: { k: 'cyl', r: 3.6, r0: 2, h: 4.5 }, rate: 22, life: [0.5, 0.9], speed: [5, 7], dir: 'tan', tex: 'streak', stretch: 0.16, maxLen: 1.8, size: [0.06, 0.05, 0], alpha: [0, 0.8, 0], pick: ['#ffffff', '#c8ffe8', '#9af0d0'] },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 0.5], shape: { k: 'cyl', r: 3, r0: 1.4, h: 4 }, rate: 4, prewarm: 2, life: [2, 3], orbit: 1.8, speed: [0.2, 0.6], dir: 'up', tex: 'leaf', size: 0.2, sj: [0.7, 1.3], alpha: [0, 1, 1, 0], pick: ['#5ab86a', '#8ad05a', '#d8c04a', '#3a9a5a'], rot: [0, TAU], spin: [-4, 4] },
      { add: 0, solid: 1, at: (I, h) => [h.x, h.y, h.z + 0.1], shape: { k: 'disk', r: 0.8 }, rate: 18, life: [0.5, 0.9], speed: [0.8, 1.8], dir: 'out', spread: 0.6, acc: [0, 0, 0.5], tex: 'smoke', size: [0.2, 0.5, 0.7], alpha: [0, 0.35, 0], pick: ['#d8ccb0', '#c8bca0'], when: (I, h) => ((h.moving || 0) > 0.12 ? 1 : 0) },
    ];
    SIG.galedancer = {
      vfx: gdVfx,
      reach: { rx: 11, up: 14, dn: 8 },
      plateZ: 7.8,
      view: { k: 0.46, y: -2.8 },
      init(I, st) { st.ct = 0; st.gust = 0; st.ls = 0; st.p1 = 0; st.p2 = 0; st.pz = 0; st.pt = 0; st.acc = 0; st.hist = [[], []]; for (let i = 0; i <= N; i++) step(st, DT); },
      tint() { return { c: [190, 255, 225], k: 0.2, e: 0.1 }; },
      light() { return { r: 9, c: '#a8ffd8', f: 0.5 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.gust = st.ct < 0.6 ? K.ease(st.ct / 0.6) : st.ct < 2.2 ? 1 : st.ct < 3.0 ? 1 - K.ease((st.ct - 2.2) / 0.8) : 0;
        st.acc += Math.min(dt, 0.25); while (st.acc >= DT) { st.acc -= DT; step(st, DT); }
        st.ls += dt * 4; while (st.ls > 1) { st.ls -= 1; const r0 = A.rnd(1.6, 3.4); I.add({ x: h.x, y: h.y, z: h.z + A.rnd(0.3, 2), ang: Math.random() * TAU, r: r0, r0, w: A.rnd(1.5, 2.6), vz: A.rnd(0.1, 0.5), c: Math.random() < 0.5 ? '#7ad8a8' : '#c8f0a0', life: 3.5, upd: leafUpd, draw: leafDraw }); }
      },
      ground(ctx, I, h) {
        const t = I.t, st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 3.6); g.addColorStop(0, 'rgba(120,220,180,0.35)'); g.addColorStop(1, 'rgba(120,220,180,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, TAU); ctx.fill();
        ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) { const a = t * (1.8 + st.gust * 2) + (i / 6) * TAU, r = 1.6 + (i % 3) * 0.75; ctx.strokeStyle = A.rgb(i % 2 ? '#ffffff' : '#3ab88a', 0.6); ctx.lineWidth = 0.07; ctx.beginPath(); ctx.arc(0, 0, r, a, a + 0.9); ctx.stroke(); }
        ctx.lineCap = 'butt';
        ctx.restore();
      },
      back(ctx, I, h) { ribbon(ctx, I, h, 0, false); ribbon(ctx, I, h, 1, false); },
      front(ctx, I, h) { ribbon(ctx, I, h, 0, true); ribbon(ctx, I, h, 1, true); },
    };
  }
})();
