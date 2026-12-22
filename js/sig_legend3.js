'use strict';
/* Aurafall — hand-built Legendary signatures, part three:
   Polaris, Stardust. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const yawOf = (h) => (h.yaw === undefined ? Math.PI / 2 : h.yaw);

  // =====================================================================
  // POLARIS — the north star burns over your head, and every compass in the world points at
  // you. A great compass rose lies under your feet, and compasses hang in the air all round,
  // each one's needle swinging to follow you as you walk. Every so often they all spin wild,
  // the star flares, and every needle snaps back to you at once.
  // =====================================================================
  {
    const PER = 9, CELL = 2.7, CRAD = 5.4, TEAL = '#5affc8';
    function rose(ctx, I, h) {
      const st = I.st, t = I.t, R = 3.3;
      ctx.save(); K.ground(ctx, h.x, h.y, h.z);
      ctx.fillStyle = 'rgba(10,30,40,0.45)'; ctx.beginPath(); ctx.arc(0, 0, R + 0.9, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(200,255,240,0.7)'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(0, 0, R + 0.55, 0, TAU); ctx.stroke();
      ctx.lineWidth = 0.03; ctx.beginPath(); for (let i = 0; i < 32; i++) { const a = (i / 32) * TAU, l = i % 4 ? 0.15 : 0.32; ctx.moveTo(Math.cos(a) * (R + 0.55), Math.sin(a) * (R + 0.55)); ctx.lineTo(Math.cos(a) * (R + 0.55 - l), Math.sin(a) * (R + 0.55 - l)); } ctx.stroke();
      // the eight points: long ones on the four winds
      for (let i = 7; i >= 0; i--) {
        const a = (i / 8) * TAU - Math.PI / 2, L = i % 2 ? R * 0.55 : R, w = i % 2 ? 0.3 : 0.45;
        const tx = Math.cos(a) * L, ty = Math.sin(a) * L, nx = Math.cos(a + Math.PI / 2) * w, ny = Math.sin(a + Math.PI / 2) * w;
        ctx.fillStyle = i % 2 ? '#7a8aff' : '#dffff4'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(nx, ny); ctx.lineTo(tx, ty); ctx.closePath(); ctx.fill();
        ctx.fillStyle = i % 2 ? '#4a5ad8' : '#3ad8a8'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-nx, -ny); ctx.lineTo(tx, ty); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 0.22, 0, TAU); ctx.fill();
      ctx.font = '700 0.6px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(230,255,248,0.9)';
      ['N', 'E', 'S', 'W'].forEach((c, i) => { const a = (i / 4) * TAU - Math.PI / 2; ctx.fillText(c, Math.cos(a) * (R + 1.05), Math.sin(a) * (R + 1.05)); });
      if (st.fl > 0) { K.add(ctx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.4); g.addColorStop(0, A.rgb('#e0fff6', 0.7 * st.fl)); g.addColorStop(1, 'rgba(90,255,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, TAU); ctx.fill(); K.norm(ctx); }
      ctx.restore();
    }
    function compass(ctx, I, h, c) {
      const t = I.t, k = c.k, z = h.z + 1.6 + Math.sin(t * 1.4 + c.ph) * 0.15, x = c.x, y = BY(c.y, z), R = 0.55 * k;
      if (k <= 0.12) return;
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(x, BY(c.y, h.z), R, R * S, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#8a6a30'; ctx.beginPath(); ctx.ellipse(x, y + 0.1, R + 0.06, (R + 0.06) * S, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#d8b060'; ctx.beginPath(); ctx.ellipse(x, y, R + 0.06, (R + 0.06) * S, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f4f0e0'; ctx.beginPath(); ctx.ellipse(x, y, R - 0.04, (R - 0.04) * S, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(60,50,30,0.6)'; ctx.lineWidth = 0.025; ctx.beginPath();
      for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; ctx.moveTo(x + Math.cos(a) * R * 0.7, y + Math.sin(a) * R * 0.7 * S); ctx.lineTo(x + Math.cos(a) * R * 0.88, y + Math.sin(a) * R * 0.88 * S); } ctx.stroke();
      // the needle: red end toward you
      const a = c.ang, ex = Math.cos(a) * R * 0.78, ey = Math.sin(a) * R * 0.78 * S, nx = -Math.sin(a) * 0.07, ny = Math.cos(a) * 0.07 * S;
      ctx.fillStyle = '#e83a4a'; ctx.beginPath(); ctx.moveTo(x + ex, y + ey); ctx.lineTo(x + nx, y + ny); ctx.lineTo(x - nx, y - ny); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3a4a5a'; ctx.beginPath(); ctx.moveTo(x - ex, y - ey); ctx.lineTo(x + nx, y + ny); ctx.lineTo(x - nx, y - ny); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d8b060'; ctx.beginPath(); ctx.arc(x, y, 0.05, 0, TAU); ctx.fill();
      // glass glint
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.ellipse(x, y, R * 0.75, R * 0.75 * S, 0, 3.6, 4.4); ctx.stroke();
    }
    function northStar(ctx, I, h) {
      const st = I.st, t = I.t, x = h.x, y = BY(h.y - 0.3, h.z + 7.4) + Math.sin(t * 1.2) * 0.1, f = st.fl;
      K.add(ctx);
      K.glow(ctx, '#7a8aff', x, y, 3 + f * 2, 0.5);
      K.glow(ctx, TEAL, x, y, 1.6 + f, 0.6);
      ctx.fillStyle = A.rgb('#ffffff', 0.95); K.flare(ctx, x, y, 0.75, 0.2, 0); ctx.fill();
      // the long rays: longest down, pointing at you
      ctx.fillStyle = A.rgb('#e0fff6', 0.7);
      for (const [dx, dy, L] of [[0, 1, 3.4 + f * 2], [0, -1, 1.8], [1, 0, 1.6], [-1, 0, 1.6]]) { ctx.beginPath(); ctx.moveTo(x - dy * 0.12, y + dx * 0.12); ctx.lineTo(x + dx * L, y + dy * L); ctx.lineTo(x + dy * 0.12, y - dx * 0.12); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = A.rgb('#ffffff', 0.5); K.flare(ctx, x, y, 0.9, 0.1, Math.PI / 4 + t * 0.3); ctx.fill();
      K.norm(ctx);
      // and when it flares, a beam down onto you
      if (f > 0.02) { K.add(ctx); const g = ctx.createLinearGradient(0, y, 0, BY(h.y, h.z)); g.addColorStop(0, A.rgb('#e0fff6', 0.6 * f)); g.addColorStop(1, A.rgb('#5affc8', 0.15 * f)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 0.15, y); ctx.lineTo(x + 0.15, y); ctx.lineTo(x + 0.9, BY(h.y, h.z)); ctx.lineTo(x - 0.9, BY(h.y, h.z)); ctx.closePath(); ctx.fill(); K.norm(ctx); }
    }
    // ---- particle layers: a beam of starlight falling from the north star onto you, a soft teal
    // aurora haze drifting over your head, stars twinkling round you, and glints on the
    // compasses' glass
    const NS = (I, h) => [h.x, h.y - 0.3, h.z + 7.4];
    const poVfx = () => [
      { kind: 'beam', side: -1, from: NS, to: (I, h) => [h.x, h.y, h.z + 0.3], width: [0.4, 1.1], color: ['#e8fff8', '#a8ffe0'], alpha: [0.18, 0.06], glow: 1.4, core: 0, seg: 4 },
      { lo: 1, side: -1, local: 1, at: (I, h) => [h.x, h.y - 1.5, h.z + 8], shape: { k: 'cyl', r: 4.5, r0: 1, h: 1.5 }, rate: 4, prewarm: 3, life: [3, 4], speed: [0.1, 0.3], dir: 'tan', tex: 'wisp', size: [1.2, 2, 2.4], alpha: [0, 0.13, 0], pick: [TEAL, '#78c8ff', '#a8ffd8'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 1], shape: { k: 'cyl', r: 4.5, r0: 1, h: 8 }, rate: 12, life: [0.6, 1.2], tex: 'star', size: [0, 0.2, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#c8fff0', '#c8e0ff'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 1.6], shape: { k: 'ring', r: CRAD, r0: 2.6 }, rate: 8, life: [0.3, 0.6], tex: 'glint', size: [0, 0.22, 0], alpha: [0, 1, 0], pick: ['#ffffff'] },
    ];
    SIG.polaris = {
      vfx: poVfx,
      reach: { rx: 12, up: 16, dn: 8 },
      plateZ: 9.6,
      view: { k: 0.52, y: -3.4 },
      init(I, st) { st.ct = PER - 1.5; st.fl = 0; st.cm = new Map(); },
      tint() { return { c: [200, 255, 240], k: 0.18, e: 0.15, ol: 1.1 }; },
      light(I) { return { r: 10, c: '#a8ffe0', f: 0.5 + 0.4 * (I.st.fl || 0) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.fl = st.ct < 1.4 ? Math.sin(Math.PI * st.ct / 1.4) : 0;
        const spin = st.ct < 1.1;
        // compasses on a grid round you: come in when you are near, go when you leave
        const cx0 = Math.floor((h.x - CRAD) / CELL), cx1 = Math.floor((h.x + CRAD) / CELL), cy0 = Math.floor((h.y - CRAD) / CELL), cy1 = Math.floor((h.y + CRAD) / CELL);
        for (let gx = cx0; gx <= cx1; gx++) for (let gy = cy0; gy <= cy1; gy++) {
          const key = gx + ',' + gy; if (st.cm.has(key)) continue;
          const x = (gx + 0.2 + A.hash(gx * 13.1 + gy * 7.7) * 0.6) * CELL, y = (gy + 0.2 + A.hash(gx * 3.3 + gy * 17.9) * 0.6) * CELL, d = Math.hypot(x - h.x, y - h.y);
          if (d > CRAD || d < 2.8) continue;
          st.cm.set(key, { x, y, k: h.preview ? 1 : 0, ang: Math.atan2(h.y - y, h.x - x) + A.rnd(-1, 1), av: 0, ph: A.hash(gx + gy * 3) * TAU });
        }
        for (const [key, c] of st.cm) {
          const d = Math.hypot(c.x - h.x, c.y - h.y), want = d < CRAD + 0.5 && d > 2.4;
          c.k += ((want ? 1 : 0) - c.k) * Math.min(1, dt * 4);
          if (!want && c.k < 0.02) { st.cm.delete(key); continue; }
          if (spin) c.av += dt * 40;
          else { const tgt = Math.atan2(h.y - c.y, h.x - c.x); let da = tgt - c.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); c.av += da * dt * 60; }
          c.av *= Math.exp(-dt * 6); c.ang += c.av * dt;
        }
      },
      ground(ctx, I, h) { rose(ctx, I, h); },
      back(ctx, I, h) {
        northStar(ctx, I, h);
        const L = [...I.st.cm.values()].filter((c) => c.y <= h.y).sort((a, b) => a.y - b.y);
        for (const c of L) compass(ctx, I, h, c);
      },
      front(ctx, I, h) {
        const L = [...I.st.cm.values()].filter((c) => c.y > h.y).sort((a, b) => a.y - b.y);
        for (const c of L) compass(ctx, I, h, c);
      },
    };
  }

  // =====================================================================
  // STARDUST — you come apart into it. Sparkles flash all over your body and dust streams off
  // you; a little spiral galaxy turns round your waist, and two strands of dust wind up round
  // you into a nebula over your head. Every so often you go almost all the way: the sparkle
  // floods over you and the dust blows out, then comes back.
  // =====================================================================
  {
    const PER = 9, COLS = ['#c8b0ff', '#ffffff', '#5ad8ff', '#ffb0e8'];
    function galaxy(ctx, I, h, front) {
      const st = I.st, t = I.t, P = [new Path2D(), new Path2D(), new Path2D()], ex = st.ex;
      for (let arm = 0; arm < 2; arm++) for (let k = 0; k < 46; k++) {
        const u = k / 45, a = t * 0.55 + arm * Math.PI + u * 3.6, r = (0.9 + u * 2.4) * (1 + ex * 0.6) + Math.sin(k * 7.1) * 0.15;
        const sa = Math.sin(a); if ((sa > 0) !== front) continue;
        const z = 1.6 + Math.cos(a) * 0.35 + Math.sin(k * 3.3) * 0.08, x = h.x + Math.cos(a) * r, y = BY(h.y + sa * r * 0.9, h.z + z), sz = 0.07 + 0.1 * (1 - u) + (k % 5 ? 0 : 0.06);
        const Pp = P[k % 3]; Pp.moveTo(x + sz, y); Pp.arc(x, y, sz, 0, TAU);
      }
      ctx.fillStyle = '#9a7aff'; ctx.fill(P[0]); ctx.fillStyle = '#ffffff'; ctx.fill(P[1]); ctx.fillStyle = '#3ac0f0'; ctx.fill(P[2]);
    }
    function strands(ctx, I, h, front) {
      const st = I.st, t = I.t, P = new Path2D(), Q = new Path2D();
      for (let s = 0; s < 2; s++) for (let k = 0; k < 40; k++) {
        const u = k / 39, a = t * 1.3 + s * Math.PI + u * TAU * 1.6, r = 1.05 + 0.2 * Math.sin(u * 6 + t) + st.ex * 1.5 * u, sa = Math.sin(a);
        if ((sa > 0) !== front) continue;
        const x = h.x + Math.cos(a) * r, y = BY(h.y + sa * r * 0.9, h.z + 0.2 + u * 5.6), sz = 0.05 + 0.08 * Math.sin(Math.PI * u);
        const T = k % 2 ? P : Q; T.moveTo(x + sz, y); T.arc(x, y, sz, 0, TAU);
      }
      ctx.fillStyle = '#fff0ff'; ctx.fill(P); ctx.fillStyle = '#8a6aff'; ctx.fill(Q);
    }
    function nebula(ctx, I, h) {
      const t = I.t, x = h.x, y = BY(h.y - 0.2, h.z + 6.4);
      for (let i = 0; i < 5; i++) { const a = t * 0.15 + i * 1.26; ctx.fillStyle = ['rgba(60,30,120,0.35)', 'rgba(40,80,160,0.3)', 'rgba(120,50,140,0.3)'][i % 3]; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 1.1, y + Math.sin(a) * 0.4, 1.5, 0.75, a * 0.3, 0, TAU); ctx.fill(); }
      K.add(ctx);
      for (let i = 0; i < 6; i++) { const a = t * 0.2 + i * 1.05, r = 0.9 + 0.3 * Math.sin(t * 0.5 + i); K.glow(ctx, COLS[i % 4] === '#ffffff' ? '#e8d8ff' : COLS[i % 4], x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 0.6, 1.1, 0.2); }
      for (let i = 0; i < 7; i++) { const a = A.hash(i * 4.1) * TAU, r = A.hash(i * 2.3) * 1.8, k = 0.5 + 0.5 * Math.sin(t * 2.5 + i * 1.9); ctx.fillStyle = A.rgb('#ffffff', k); K.flare(ctx, x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 0.6, 0.2 + 0.15 * k, 0.12, 0); ctx.fill(); }
      K.norm(ctx);
    }
    function dustUpd(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 0.6; p.vy *= 1 - dt * 0.6; }
    function dustDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(p.c, a); ctx.fillRect(bx - p.r, by - p.r, p.r * 2, p.r * 2); }
    function dustDrawN(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(p.c === '#ffffff' ? '#ffffff' : p.c, a); ctx.fillRect(bx - p.r, by - p.r, p.r * 2, p.r * 2); }
    // ---- particle layers: dust in three colours streaming off you, sparkles flashing over your
    // body, a trail of sparkle left behind when you walk, and a slow nebula haze over your head
    const sdtVfx = () => [
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 0.9, r0: 0.4, h: 4.4 }, rate: 18, life: [1.2, 2], speed: [0.4, 1], dir: 'out', acc: [0, 0, 0.5], tex: 'dust', size: 0.07, sj: [0.6, 1.4], alpha: [0, 1, 0], pick: COLS },
      { at: (I, h) => [h.x, h.y, h.z + 0.6], shape: { k: 'sphere', r: 0.7 }, rate: 30, life: [0.8, 1.4], speed: [0.1, 0.3], tex: 'spark', size: [0.12, 0.08, 0], alpha: [0, 1, 0], pick: COLS, when: (I, h) => ((h.moving || 0) > 0.12 ? 1 : 0) },
      { lo: 1, side: -1, local: 1, at: (I, h) => [h.x, h.y, h.z + 6.4], shape: { k: 'sphere', r: 1.4 }, rate: 4, prewarm: 3, life: [2.5, 3.5], speed: [0.05, 0.2], tex: 'nebula', size: [1.2, 1.9, 2.2], alpha: [0, 0.16, 0], pick: ['#b04aff', '#5ad8ff', '#ff8ad8'] },
    ];
    SIG.stardust = {
      vfx: sdtVfx,
      reach: { rx: 11, up: 14, dn: 8 },
      plateZ: 8.8,
      view: { k: 0.58, y: -3 },
      init(I, st) { st.ct = PER - 1.5; st.ex = 0; st.ds = 0; st.burst = 0; },
      tint() { return { c: [190, 170, 255], k: 0.45, e: 0.06, ol: 1.1 }; },
      light(I) { return { r: 9, c: '#c8b0ff', f: 0.5 + 0.3 * (I.st.ex || 0) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.burst = 0; }
        st.ex = st.ct < 0.5 ? K.ease(st.ct / 0.5) : st.ct < 1.8 ? 1 : st.ct < 3 ? 1 - K.ease((st.ct - 1.8) / 1.2) : 0;
        // dust coming off you, more when you move
        const fz = h.faces;
        st.ds += dt * (10 + 14 * (h.moving > 0.12 ? 1 : 0)) * I.q;
        while (st.ds > 1 && fz && fz.length) {
          st.ds -= 1;
          const yw = yawOf(h), z = A.rnd(0.3, 4.2), ang = Math.random() * TAU;
          I.add({ x: h.x + Math.cos(ang) * 0.45, y: h.y + Math.sin(ang) * 0.3, z: h.z + z, vx: Math.cos(ang) * A.rnd(0.3, 0.9) - Math.cos(yw) * h.moving * 1.5, vy: Math.sin(ang) * A.rnd(0.3, 0.9) - Math.sin(yw) * h.moving * 1.5, vz: A.rnd(0.2, 0.8), life: A.rnd(0.8, 1.6), r: A.rnd(0.03, 0.06), c: COLS[(Math.random() * 4) | 0], upd: dustUpd, draw: dustDrawN });
        }
        if (!st.burst && st.ct < 0.2) {
          st.burst = 1;
          if (!h.preview) for (let i = 0; i < 50 * I.q; i++) { const a = Math.random() * TAU, v = A.rnd(2, 5); I.add({ x: h.x, y: h.y, z: h.z + A.rnd(0.5, 4), vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.85, vz: A.rnd(-0.5, 1.5), life: A.rnd(1, 1.8), r: A.rnd(0.03, 0.07), c: COLS[i % 4], add: 1, upd: dustUpd, draw: dustDraw }); }
        }
      },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 4.6);
        g.addColorStop(0, 'rgba(30,16,70,0.8)'); g.addColorStop(0.7, 'rgba(26,14,64,0.6)'); g.addColorStop(1, 'rgba(26,14,64,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, TAU); ctx.fill();
        K.add(ctx);
        for (let i = 0; i < 24; i++) { const a = A.hash(i * 2.9) * TAU, r = 0.8 + A.hash(i * 5.3) * 3.6, k = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.3); ctx.fillStyle = A.rgb(COLS[i % 4], 0.7 * k); ctx.fillRect(Math.cos(a) * r - 0.05, Math.sin(a) * r - 0.05, 0.1, 0.1); }
        K.norm(ctx);
        ctx.restore();
      },
      back(ctx, I, h) { nebula(ctx, I, h); galaxy(ctx, I, h, false); strands(ctx, I, h, false); },
      front(ctx, I, h) { galaxy(ctx, I, h, true); strands(ctx, I, h, true); },
      post(ctx, I, h) {
        // sparkles all over you
        const st = I.st, t = I.t, fz = h.faces; if (!fz || !fz.length) return;
        K.add(ctx);
        const n = 9 + Math.round(st.ex * 16);
        for (let k = 0; k < n; k++) {
          const f = fz[Math.floor(A.hash(k * 7.7 + Math.floor(t * 3 + k * 0.37)) * fz.length)], q = f.pts;
          let cx = 0, cy = 0; for (let i = 0; i < q.length; i += 2) { cx += q[i]; cy += q[i + 1]; } cx /= q.length / 2; cy /= q.length / 2;
          const ph = (t * 3 + k * 0.37) % 1, a = Math.sin(Math.PI * ph);
          ctx.fillStyle = A.rgb(COLS[k % 4], a); K.flare(ctx, cx + (A.hash(k * 3.1) - 0.5) * 0.3, cy + (A.hash(k * 5.9) - 0.5) * 0.3, 0.22 + 0.12 * a, 0.12, 0); ctx.fill();
        }
        if (st.ex > 0.02) { ctx.lineJoin = 'round'; ctx.beginPath(); for (const f of fz) { const q = f.pts; ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); } ctx.fillStyle = A.rgb('#c8b0ff', 0.35 * st.ex); ctx.fill(); }
        K.norm(ctx);
      },
    };
  }
})();
