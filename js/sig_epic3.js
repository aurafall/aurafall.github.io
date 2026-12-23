'use strict';
/* Aurafall — hand-built Epic signatures, part three:
   Lullaby. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;

  // =====================================================================
  // LULLABY — a crib mobile turns slowly over your head: a sleepy moon, a star, a cloud and a
  // little balloon on strings. Round your feet a nightlight throws stars and moons across a
  // dimmed floor, turning with it, and sheep come one at a time to jump a little fence beside
  // you, each one counted. Every so often the mobile's key winds itself and it spins up.
  // =====================================================================
  {
    const PER = 9, HZ = 6.5, AR = 2.0;
    const ORN = [['moon', 1.25, '#fff0a8', '#b8902a'], ['star', 1.0, '#ffb8e6', '#c05a9a'], ['cloud', 1.35, '#eef6ff', '#6a98c8'], ['balloon', 1.1, '#c8e8ff', '#4a78b0']];
    const PROJ = [];
    for (let i = 0; i < 20; i++) PROJ.push([0.9 + A.hash(i * 3) * 2.9, A.hash(i * 5) * TAU, ['s', 's', 'm', 'h'][i % 4], 0.22 + A.hash(i * 7) * 0.16]);
    const FX = 2.5, FY = 1.4;
    function face(ctx, x, y, s) { ctx.strokeStyle = '#4a3a4a'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.arc(x - 0.08 * s, y, 0.05 * s, 0.2, Math.PI - 0.2); ctx.moveTo(x + 0.13 * s, y); ctx.arc(x + 0.08 * s, y, 0.05 * s, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.fillStyle = 'rgba(255,120,160,0.5)'; ctx.beginPath(); ctx.arc(x - 0.16 * s, y + 0.08 * s, 0.04 * s, 0, TAU); ctx.arc(x + 0.16 * s, y + 0.08 * s, 0.04 * s, 0, TAU); ctx.fill(); }
    function star5(ctx, x, y, R, r, rot) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = rot - Math.PI / 2 + (k / 10) * TAU, q = k % 2 ? r : R; k ? ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : ctx.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); }
    function ornament(ctx, kind, x0, y0, c, o) {
      ctx.save(); ctx.translate(x0, y0); ctx.scale(1.5, 1.5); const x = 0, y = 0;
      ctx.fillStyle = c; ctx.strokeStyle = o; ctx.lineWidth = 0.045;
      if (kind === 'moon') { ctx.beginPath(); ctx.arc(x, y, 0.42, -Math.PI * 0.55, Math.PI * 0.55, true); ctx.arc(x + 0.2, y - 0.04, 0.32, Math.PI * 0.62, -Math.PI * 0.62, false); ctx.closePath(); ctx.fill(); ctx.stroke(); face(ctx, x - 0.2, y + 0.02, 0.6); ctx.fillStyle = '#9a8af0'; ctx.beginPath(); ctx.moveTo(x - 0.35, y - 0.25); ctx.quadraticCurveTo(x - 0.05, y - 0.75, x + 0.25, y - 0.45); ctx.lineTo(x - 0.1, y - 0.25); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + 0.27, y - 0.45, 0.07, 0, TAU); ctx.fill(); }
      else if (kind === 'star') { star5(ctx, x, y, 0.42, 0.2, 0); ctx.fill(); ctx.stroke(); face(ctx, x, y + 0.02, 0.8); }
      else if (kind === 'cloud') { ctx.beginPath(); for (const [dx, dy, r] of [[-0.25, 0.05, 0.2], [0, -0.07, 0.27], [0.26, 0.04, 0.21], [0.05, 0.12, 0.2]]) { ctx.moveTo(x + dx + r, y + dy); ctx.arc(x + dx, y + dy, r, 0, TAU); } ctx.stroke(); ctx.fill(); face(ctx, x, y + 0.04, 0.8); }
      else { ctx.beginPath(); ctx.arc(x, y - 0.1, 0.34, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ff8ac8'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.ellipse(x, y - 0.1, 0.14, 0.33, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = o; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(x - 0.2, y + 0.16); ctx.lineTo(x - 0.1, y + 0.4); ctx.moveTo(x + 0.2, y + 0.16); ctx.lineTo(x + 0.1, y + 0.4); ctx.stroke(); ctx.fillStyle = '#c8905a'; ctx.fillRect(x - 0.12, y + 0.38, 0.24, 0.14); }
      ctx.restore();
    }
    function mobile(ctx, I, h, front) {
      const st = I.st, t = I.t, hub = [h.x, BY(h.y, h.z + HZ)];
      const items = ORN.map((o, i) => { const a = st.rot + (i / 4) * TAU, r = AR * (1 + 0.15 * st.wind), sw = 0.12 * Math.sin(t * 1.3 + i * 1.7) + 0.25 * st.wind; return { o, a, r, sw, d: Math.sin(a) }; }).filter((it) => (it.d > 0) === front).sort((p, q) => p.d - q.d);
      for (const it of items) {
        const ca = Math.cos(it.a), sa = Math.sin(it.a), tz = HZ - 0.15, tip = [h.x + ca * it.r, BY(h.y + sa * it.r, h.z + tz)];
        ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 0.08; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hub[0], hub[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
        ctx.strokeStyle = '#d8b088'; ctx.lineWidth = 0.03; ctx.stroke(); ctx.lineCap = 'butt';
        const L = it.o[1], ox = h.x + ca * (it.r + it.sw * L * 0.5), oy = BY(h.y + sa * (it.r + it.sw * L * 0.5), h.z + tz - L);
        ctx.strokeStyle = 'rgba(90,70,110,0.7)'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(ox, oy - 0.6); ctx.stroke();
        ornament(ctx, it.o[0], ox, oy, it.o[2], it.o[3]);
      }
    }
    function hubDraw(ctx, I, h) {
      const st = I.st, [x, y] = [h.x, BY(h.y, h.z + HZ)];
      ctx.fillStyle = '#f4e0c8'; ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.ellipse(x, y, 0.32, 0.2, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffb8e6'; ctx.beginPath(); ctx.arc(x, y - 0.12, 0.22, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      // the wind-up key, turning
      const ky = y - 0.55, kw = Math.abs(Math.cos(st.key));
      ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(x, y - 0.32); ctx.lineTo(x, ky); ctx.stroke();
      ctx.fillStyle = '#ffd27a'; ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 0.035;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 0.18 * kw, ky - 0.04, Math.max(0.02, 0.16 * kw), 0.12, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
    }
    function sheep(ctx, x0, y0, z, a, leg) {
      ctx.save(); ctx.translate(x0, y0); ctx.scale(1.5, 1.5); const x = 0, y = 0, gy = -z * C / 1.5;
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(40,30,70,0.25)'; ctx.beginPath(); ctx.ellipse(x, y + 0.05, 0.4, 0.1, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#2a2438'; ctx.lineWidth = 0.06; ctx.beginPath(); for (const dx of [-0.2, -0.08, 0.1, 0.22]) { ctx.moveTo(x + dx, gy - 0.15); ctx.lineTo(x + dx + leg * (dx > 0 ? 0.08 : -0.08), gy + 0.04 - Math.abs(leg) * 0.06); } ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#a8a0c0'; ctx.lineWidth = 0.035; ctx.beginPath();
      for (const [dx, dy, r] of [[-0.2, -0.3, 0.16], [0, -0.36, 0.18], [0.18, -0.3, 0.16], [-0.1, -0.2, 0.16], [0.1, -0.2, 0.16]]) { ctx.moveTo(x + dx + r, gy + dy); ctx.arc(x + dx, gy + dy, r, 0, TAU); }
      ctx.stroke(); ctx.fill();
      ctx.fillStyle = '#3a3448'; ctx.beginPath(); ctx.ellipse(x + 0.36, gy - 0.34, 0.12, 0.1, 0.3, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 0.3, gy - 0.44, 0.07, 0.035, -0.6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + 0.4, gy - 0.36, 0.025, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1; ctx.restore();
    }
    function fence(ctx, h) {
      // a little fence running away from the camera, across the sheep's path
      const P = (dy, z) => [h.x + FX, BY(h.y + FY + dy * 1.3, h.z + z)];
      ctx.lineCap = 'round';
      for (const z of [0.85, 0.45]) { const a = P(-0.45, z), b = P(0.45, z); ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 0.11; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = '#e8c090'; ctx.lineWidth = 0.05; ctx.stroke(); }
      for (const dy of [-0.45, 0.45]) { const a = P(dy, 0), b = P(dy, 1.1); ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 0.15; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = '#d8ac78'; ctx.lineWidth = 0.08; ctx.stroke(); }
      ctx.lineCap = 'butt';
    }
    function flock(ctx, I, h) {
      const st = I.st, list = [];
      for (const s of st.sheep) {
        const u = s.u, x = h.x + FX + (u - 0.5) * 4.4, y = BY(h.y + FY + (u - 0.5) * -0.3, h.z), j = Math.abs(u - 0.5) < 0.16 ? Math.cos(((u - 0.5) / 0.16) * Math.PI / 2) : 0, z = 1.5 * j;
        list.push([x, y, z, Math.min(1, u * 6, (1 - u) * 6), j > 0 ? 0.6 : Math.sin(u * 60)]);
      }
      for (const [x, y, z, a, leg] of list) if (x < h.x + FX) sheep(ctx, x, y, z, a, leg);
      fence(ctx, h);
      for (const [x, y, z, a, leg] of list) if (x >= h.x + FX) sheep(ctx, x, y, z, a, leg);
    }
    function numDraw(ctx, p, bx, by, a) { ctx.save(); ctx.translate(bx, by); ctx.scale(0.03, 0.03); ctx.globalAlpha = a; ctx.font = '700 22px Fredoka, Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#5a4a8a'; ctx.strokeText(p.txt, 0, 0); ctx.fillStyle = '#fff0b8'; ctx.fillText(p.txt, 0, 0); ctx.restore(); }
    function zUpd(p, dt) { p.x += dt * 0.35; p.z += dt * 0.6; p.sc = (p.sc || 0.7) + dt * 0.25; }
    function zDraw(ctx, p, bx, by, a) { ctx.save(); ctx.translate(bx, by + Math.sin(p.age * 3) * 0.1); ctx.scale(0.022 * p.sc, 0.022 * p.sc); ctx.globalAlpha = a; ctx.font = 'italic 700 26px Fredoka, Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#6a5aa8'; ctx.strokeText('z', 0, 0); ctx.fillStyle = '#e8f0ff'; ctx.fillText('z', 0, 0); ctx.restore(); }
    // ---- particle layers: notes floating up off the music box, dream bubbles drifting up round
    // you, stars twinkling round the mobile, small soft clouds low about your feet (matter,
    // outside the glow), and a warm pink light
    const lbVfx = () => [
      { kind: 'glow', at: (I, h) => [h.x, h.y, h.z + 4.5], r: 4.4, sy: 1.1, color: '#ffc8ec', alpha: 0.1 },
      { at: (I, h) => [h.x + FX, h.y + FY, h.z + 1], shape: { k: 'sphere', r: 0.3 }, rate: 2.5, life: [2, 2.8], speed: [0.6, 1], dir: 'up', spread: 0.5, orbit: 0.6, tex: 'note', size: [0.1, 0.26, 0.2], alpha: [0, 1, 0], pick: ['#ffb8e6', '#c8b8ff', '#fff0a8'], rot: [-0.3, 0.3] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 3, r0: 1, h: 3 }, rate: 3, life: [2.4, 3.4], speed: [0.3, 0.6], dir: 'up', spread: 0.4, tex: 'bubble', size: [0.1, 0.24, 0.28], alpha: [0, 0.8, 0], pick: ['#ffe0f4', '#e0e8ff', '#fff4d8'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + HZ - 1.2], shape: { k: 'ring', r: AR + 0.9, r0: AR - 0.4 }, rate: 10, life: [0.6, 1.2], tex: 'star', size: [0, 0.2, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#fff0a8', '#ffd0f0'] },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 0.25], shape: { k: 'ring', r: 3.2, r0: 1.6 }, rate: 3, prewarm: 4, life: [3.5, 4.5], orbit: 0.15, speed: [0.02, 0.06], dir: 'up', tex: 'puff', size: [0.45, 0.7, 0.75], sj: [0.7, 1.3], alpha: [0, 0.9, 0.9, 0], pick: ['#ffffff', '#f4ecff', '#ffeef8'] },
    ];
    SIG.lullaby = {
      vfx: lbVfx,
      reach: { rx: 11, up: 14, dn: 8 },
      plateZ: 10.9,
      view: { k: 0.44, y: -3.0 },
      init(I, st) { st.ct = 0; st.wind = 0; st.rot = 0; st.prot = 0; st.key = 0; st.sheep = [{ u: 0.3 }, { u: 0.92 }]; st.next = 1.4; st.count = 0; st.zs = 0; },
      tint() { return { c: [255, 220, 240], k: 0.2, e: 0.1 }; },
      light(I) { return { r: 9, c: '#ffc8ec', f: 0.5 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.wind = st.ct < 1.2 ? 0 : st.ct < 1.8 ? K.ease((st.ct - 1.2) / 0.6) : st.ct < 3.4 ? 1 : st.ct < 4.6 ? 1 - K.ease((st.ct - 3.4) / 1.2) : 0;
        const winding = st.ct < 1.2 ? 1 : 0;
        st.key += dt * (0.6 + winding * 9 + st.wind * 3);
        st.rot += dt * (0.42 + 2.4 * st.wind); st.prot += dt * (0.08 + 0.7 * st.wind);
        for (const s of st.sheep) { const was = s.u; s.u += dt / 3.4; if (was < 0.5 && s.u >= 0.5) { st.count++; I.add({ x: h.x + FX, y: h.y + FY, z: h.z + 2.9, vz: 0.6, txt: String(st.count), life: 1.3, draw: numDraw }); } }
        st.sheep = st.sheep.filter((s) => s.u < 1);
        st.next -= dt; if (st.next <= 0) { st.next = 1.9 + Math.random() * 0.6; st.sheep.push({ u: 0 }); }
        st.zs += dt; if (st.zs > 1.5) { st.zs = 0; I.add({ x: h.x + 0.3, y: h.y, z: h.z + 4.7, life: 2.6, upd: zUpd, draw: zDraw }); }
        if (st.wind > 0.5 && Math.random() < dt * 10) { const a = Math.random() * TAU; I.add({ x: h.x + Math.cos(a) * AR, y: h.y + Math.sin(a) * AR, z: h.z + HZ - 0.6, vx: Math.cos(a) * 0.8, vy: Math.sin(a) * 0.8, vz: -0.4, life: 1.2, add: 1, draw: (c, p, bx, by, al) => { c.fillStyle = A.rgb('#fff0b8', al); K.flare(c, bx, by, 0.22, 0.2, 0); c.fill(); } }); }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 4); g.addColorStop(0, 'rgba(58,48,130,0.42)'); g.addColorStop(0.8, 'rgba(58,48,130,0.34)'); g.addColorStop(1, 'rgba(58,48,130,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4, 0, TAU); ctx.fill();
        // the nightlight's pattern, turning
        for (let i = 0; i < PROJ.length; i++) {
          const [r, a0, k, s] = PROJ[i], a = a0 + st.prot, x = Math.cos(a) * r, y = Math.sin(a) * r, tw = 0.75 + 0.25 * Math.sin(t * 2 + i);
          ctx.fillStyle = A.rgb(i % 5 === 0 ? '#ffc8ec' : '#fff0b8', 0.85 * tw);
          if (k === 's') { star5(ctx, x, y, s, s * 0.45, a); ctx.fill(); }
          else if (k === 'm') { ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.arc(x + s * 0.45, y - s * 0.2, s * 0.8, 0, TAU, true); ctx.fill('evenodd'); }
          else { ctx.beginPath(); ctx.moveTo(x, y + s * 0.6); ctx.bezierCurveTo(x - s * 1.4, y - s * 0.3, x - s * 0.5, y - s * 1.2, x, y - s * 0.4); ctx.bezierCurveTo(x + s * 0.5, y - s * 1.2, x + s * 1.4, y - s * 0.3, x, y + s * 0.6); ctx.fill(); }
        }
        ctx.restore();
      },
      back(ctx, I, h) { mobile(ctx, I, h, false); },
      front(ctx, I, h) { hubDraw(ctx, I, h); mobile(ctx, I, h, true); flock(ctx, I, h); },
    };
  }
})();
