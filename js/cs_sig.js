'use strict';
/* Aurafall — bespoke cutscenes for the hand-built auras.
   Each scene plays from suspense to climax and echoes its own aura; the reveal follows. */
(function () {
  const A = window.A, TAU = A.TAU, R = A.R, CS = A.Cutscene, SC = CS.SC, E = A.ease, K = A.FX.K;
  const { fillBG, starfield, vignette, rays, ring, blob } = CS.H;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const seg = (p, a, b) => cl((p - a) / (b - a));
  const add = (ctx) => (ctx.globalCompositeOperation = 'lighter');
  const norm = (ctx) => (ctx.globalCompositeOperation = 'source-over');
  const lerp = A.lerp;
  // a still of the world at the moment the cutscene began
  const snap = (st, world) => {
    if (st.snap || !world) return;
    st.snap = document.createElement('canvas');
    st.snap.width = world.width; st.snap.height = world.height;
    st.snap.getContext('2d').drawImage(world, 0, 0);
  };
  const poly = (ctx, P) => { ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };

  // ---------------------------------------------------------------------
  // DRAGONSOUL — an eye opens in the dark; a coil passes; then the breath
  // ---------------------------------------------------------------------
  SC.x_dragonsoul = (ctx, W, H, p, t) => {
    const U = Math.min(W, H), cx = W / 2, cy = H * 0.46;
    fillBG(ctx, W, H, [[0, '#0a0202'], [0.6, '#1c0604'], [1, '#2e0c04']]);
    add(ctx);
    for (let i = 0; i < 60; i++) {
      const x = A.hash(i * 3.1) * W + Math.sin(t + i) * 20, y = H + 20 - ((t * (40 + A.hash(i) * 70) + A.hash(i * 7) * H) % (H + 40));
      blob(ctx, x, y, 3 + A.hash(i * 5) * 6, '#ff6a1a', 0.6);
    }
    norm(ctx);
    const open = E.outCubic(seg(p, 0.04, 0.26)) * (1 - seg(p, 0.36, 0.44));
    if (open > 0.01) {
      const ew = U * 0.42, eh = U * 0.17 * open;
      ctx.save(); ctx.translate(cx, cy);
      // scaled brow and cheek around the eye
      ctx.fillStyle = '#240a06'; ctx.strokeStyle = '#0a0302'; ctx.lineWidth = 2;
      for (let row = 0; row < 2; row++) for (let i = -7; i <= 7; i++) {
        const x = (i / 7) * ew * 1.12, y = (row ? 1 : -1) * (Math.cos((i / 7) * 1.3) * eh * 1.15 + U * 0.035 + row * U * 0.01);
        ctx.beginPath(); ctx.ellipse(x, y, U * 0.04, U * 0.026, (i / 7) * 0.4 * (row ? -1 : 1), 0, TAU); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(-ew, 0); ctx.quadraticCurveTo(0, -eh * 2, ew, 0); ctx.quadraticCurveTo(0, eh * 2, -ew, 0); ctx.closePath();
      ctx.save(); ctx.clip();
      const ir = ctx.createRadialGradient(0, 0, 0, 0, 0, ew * 0.62);
      ir.addColorStop(0, '#fff1a0'); ir.addColorStop(0.35, '#ffb020'); ir.addColorStop(0.75, '#c8400a'); ir.addColorStop(1, '#3a0a02');
      ctx.fillStyle = ir; ctx.fillRect(-ew, -eh * 2, ew * 2, eh * 4);
      ctx.strokeStyle = 'rgba(90,24,0,0.35)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 56; i++) { const a = (i / 56) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * ew * 0.1, Math.sin(a) * ew * 0.1); ctx.lineTo(Math.cos(a) * ew * 0.6, Math.sin(a) * ew * 0.6); ctx.stroke(); }
      const pw = ew * (0.1 - 0.065 * seg(p, 0.18, 0.34));
      ctx.fillStyle = '#050000'; ctx.beginPath(); ctx.ellipse(0, 0, pw, eh * 1.95, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-ew * 0.22, -eh * 0.55, ew * 0.06, eh * 0.25, -0.4, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#000'; ctx.lineWidth = U * 0.014; ctx.stroke();
      ctx.restore();
    }
    // a wing passes over the fire, close enough to touch: bone, claw and lit membrane
    const k2 = seg(p, 0.4, 0.8);
    if (k2 > 0 && k2 < 1) {
      add(ctx); blob(ctx, cx, H * 0.62, U * 0.9, '#ff5a14', 0.55 * Math.sin(k2 * Math.PI)); norm(ctx);
      const flap = Math.sin(k2 * TAU * 1.1) * 0.22;
      const wx = W * (1.2 - 1.45 * k2) + U * 0.1, wy = H * (0.48 + 0.06 * Math.sin(k2 * TAU * 1.1 + 1));
      const sh = [wx + U * 0.42, wy + U * 0.4], el = [wx + U * 0.26, wy + U * 0.04];
      const FA = [-1.75, -2.2, -2.65, 3.1], FL = [0.4, 0.52, 0.55, 0.42];
      const tips = FA.map((a, i) => { const an = a + flap * (1 + i * 0.25); return [wx + Math.cos(an) * U * FL[i], wy + Math.sin(an) * U * FL[i]]; });
      const knuck = FA.map((a, i) => { const an = a + flap * (0.6 + i * 0.12); return [wx + Math.cos(an) * U * FL[i] * 0.45, wy + Math.sin(an) * U * FL[i] * 0.45 - U * 0.02]; });
      const body = [sh[0] - U * 0.12, sh[1] + U * 0.12];
      const mem = () => {
        ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(el[0], el[1]); ctx.lineTo(wx, wy); ctx.lineTo(tips[0][0], tips[0][1]);
        for (let i = 1; i < tips.length; i++) {
          const m = [(tips[i - 1][0] + tips[i][0]) / 2, (tips[i - 1][1] + tips[i][1]) / 2], q = [lerp(m[0], wx, 0.38), lerp(m[1], wy, 0.38)];
          ctx.quadraticCurveTo(q[0], q[1], tips[i][0], tips[i][1]);
        }
        const last = tips[tips.length - 1], qm = [lerp((last[0] + body[0]) / 2, wx, 0.25), lerp((last[1] + body[1]) / 2, wy, 0.25) + U * 0.12];
        ctx.quadraticCurveTo(qm[0], qm[1], body[0], body[1]);
        ctx.closePath();
      };
      mem();
      const mg = ctx.createRadialGradient(wx, wy, U * 0.05, wx, wy, U * 0.9);
      mg.addColorStop(0, 'rgba(70,12,6,0.96)'); mg.addColorStop(0.6, 'rgba(48,8,4,0.93)'); mg.addColorStop(1, 'rgba(26,4,2,0.9)');
      ctx.fillStyle = mg; ctx.fill();
      ctx.save(); mem(); ctx.clip();
      add(ctx);
      // fire seen through the skin
      blob(ctx, lerp(wx, cx, 0.5), H * 0.6, U * 0.7, '#ff4a10', 0.42);
      ctx.strokeStyle = 'rgba(255,110,40,0.35)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < tips.length - 1; i++) for (let j = 1; j <= 3; j++) {
        const u = j / 4, tx = lerp(tips[i][0], tips[i + 1][0], u), ty = lerp(tips[i][1], tips[i + 1][1], u);
        ctx.beginPath(); ctx.moveTo(lerp(wx, knuck[i][0], 0.5 + 0.5 * u), lerp(wy, knuck[i][1], 0.5 + 0.5 * u)); ctx.quadraticCurveTo(lerp(wx, tx, 0.6) + 10, lerp(wy, ty, 0.6), lerp(wx, tx, 0.93), lerp(wy, ty, 0.93)); ctx.stroke();
      }
      norm(ctx);
      ctx.restore();
      // bones: arm, then fingers, thick at the knuckle
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const bone = (pts, w0) => {
        for (const [lw, col] of [[w0, '#120302'], [w0 * 0.42, '#5a1a0c']]) {
          ctx.strokeStyle = col; ctx.lineWidth = lw;
          ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke();
        }
      };
      bone([sh, el, [wx, wy]], U * 0.034);
      tips.forEach((tp, i) => bone([[wx, wy], knuck[i], tp], U * (0.02 - i * 0.0025)));
      ctx.fillStyle = '#120302';
      ctx.beginPath(); ctx.arc(wx, wy, U * 0.024, 0, TAU); ctx.fill();
      // thumb claw and finger claws
      const claw = (x, y, an, L) => { ctx.beginPath(); ctx.moveTo(x + Math.cos(an + 1.5) * L * 0.25, y + Math.sin(an + 1.5) * L * 0.25); ctx.quadraticCurveTo(x + Math.cos(an) * L * 0.9, y + Math.sin(an) * L * 0.9, x + Math.cos(an - 0.5) * L, y + Math.sin(an - 0.5) * L); ctx.lineTo(x + Math.cos(an - 1.5) * L * 0.25, y + Math.sin(an - 1.5) * L * 0.25); ctx.closePath(); ctx.fill(); };
      ctx.fillStyle = '#e8d8b0'; claw(wx, wy, -1.2 + flap, U * 0.07);
      tips.forEach((tp, i) => { ctx.fillStyle = '#d8c8a0'; claw(tp[0], tp[1], FA[i] + flap, U * 0.028); });
      // a line of fire along the trailing edge
      add(ctx);
      for (let i = 0; i < tips.length; i++) blob(ctx, tips[i][0], tips[i][1], U * 0.05, '#ff8a3a', 0.4);
      norm(ctx);
    }
    // the head turns into view, and breathes
    const k3 = seg(p, 0.74, 1);
    if (k3 > 0) {
      const hs = U * 0.3, hx = lerp(-hs * 1.2, W * 0.02, E.outCubic(seg(p, 0.74, 0.84))), hy = H * 0.52;
      const gape = E.outCubic(seg(p, 0.8, 0.86)) * 0.22;
      const mx = hx + hs * 0.92, my = hy + hs * 0.04;
      const fl = seg(p, 0.83, 1);
      if (fl > 0) {
        add(ctx);
        const front = E.outCubic(fl) * (W * 1.2);
        for (let i = 0; i < 120; i++) {
          const u = A.hash(i * 2.3), d = u * front, x = mx + d, y = my + (A.hash(i * 5.7) - 0.5) * (40 + d * 0.75) + Math.sin(t * 9 + i) * 10;
          blob(ctx, x, y, U * 0.03 + d * 0.16, u < 0.15 ? '#fffbe0' : u < 0.45 ? '#ffc040' : u < 0.8 ? '#ff7a1a' : '#e0300a', 0.5);
        }
        ctx.fillStyle = A.rgb('#ff9a30', 0.3 * fl); ctx.fillRect(0, 0, W, H);
        norm(ctx);
      }
      // silhouette: horns, brow, snout, jaw
      const P2 = (x, y) => [hx + x * hs, hy + y * hs];
      ctx.fillStyle = '#0e0302';
      ctx.beginPath();
      [[-0.9, -0.45], [-0.3, -0.42], [0.05, -0.34], [0.5, -0.24], [0.88, -0.12], [1.02, -0.06], [1.0, 0.02 - gape * 0.2], [0.3, 0.06], [0.95, 0.12 + gape], [0.92, 0.2 + gape], [0.4, 0.28 + gape * 0.5], [0.05, 0.38], [-0.4, 0.75], [-1.2, 1.2], [-1.2, -0.45]]
        .forEach(([x, y], i) => { const q = P2(x, y); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
      ctx.closePath(); ctx.fill();
      for (const [x0, y0, x1, y1, w] of [[-0.25, -0.38, -0.85, -0.95, 0.12], [-0.05, -0.36, -0.45, -0.82, 0.09], [0.35, -0.26, 0.2, -0.45, 0.05]]) {
        const a = P2(x0 - w, y0), b = P2(x0 + w, y0), c2 = P2(x1, y1);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(lerp(a[0], c2[0], 0.5) + hs * 0.08, lerp(a[1], c2[1], 0.6), c2[0], c2[1]); ctx.lineTo(b[0], b[1]); ctx.closePath(); ctx.fill();
      }
      for (let i = 0; i < 5; i++) { const q = P2(0.4 + i * 0.12, 0.06 + i * 0.01); ctx.fillStyle = '#e8d8b0'; ctx.beginPath(); ctx.moveTo(q[0] - 4, q[1]); ctx.lineTo(q[0], q[1] + hs * 0.06); ctx.lineTo(q[0] + 4, q[1]); ctx.fill(); }
      const ey = P2(0.18, -0.2);
      add(ctx); blob(ctx, ey[0], ey[1], hs * 0.12, '#ffb020', 0.9); norm(ctx);
      ctx.fillStyle = '#fff1a0'; ctx.beginPath(); ctx.ellipse(ey[0], ey[1], hs * 0.05, hs * 0.02, -0.15, 0, TAU); ctx.fill();
      // rim light from the fire on the jaw
      add(ctx); ctx.strokeStyle = A.rgb('#ff8a3a', 0.6 * fl); ctx.lineWidth = 2;
      ctx.beginPath(); const j0 = P2(0.3, 0.06), j1 = P2(0.95, 0.12 + gape); ctx.moveTo(j0[0], j0[1]); ctx.lineTo(j1[0], j1[1]); ctx.stroke(); norm(ctx);
    }
  };

  // ---------------------------------------------------------------------
  // THE LAST LIGHT — everything goes out; one lantern comes down to you
  // ---------------------------------------------------------------------
  SC.x_lastlight = (ctx, W, H, p, t) => {
    const U = Math.min(W, H), cx = W / 2;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const flame = seg(p, 0.02, 0.1), desc = E.inOutCubic(seg(p, 0.1, 0.5)), turn = seg(p, 0.84, 1);
    const ly = -U * 0.25 + desc * (H * 0.44 + U * 0.25), s = U * 0.12;
    // the beam, sweeping like a lighthouse, then turning to you
    if (desc > 0.7) {
      add(ctx);
      const len = Math.max(W, H) * 1.2, ang = t * 1.25, dir = Math.sin(ang) > 0 ? 1 : -1, wid = 0.12 + Math.abs(Math.cos(ang)) * 0.5;
      const g = ctx.createRadialGradient(cx, ly, 0, cx, ly, len);
      g.addColorStop(0, A.rgb('#fff0c0', 0.5 * (1 - turn))); g.addColorStop(1, 'rgba(255,240,192,0)');
      ctx.fillStyle = g;
      for (let f = 1; f > 0.15; f -= 0.08) {
        ctx.globalAlpha = 0.12;
        ctx.beginPath(); ctx.moveTo(cx, ly - U * 0.01); ctx.lineTo(cx + dir * len, ly - len * wid * 0.5 * f); ctx.lineTo(cx + dir * len, ly + len * wid * 0.5 * f); ctx.lineTo(cx, ly + U * 0.01); ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // dust caught in it
      for (let i = 0; i < 40; i++) {
        const u = A.hash(i * 3.7), x = cx + dir * u * len * 0.8, y = ly + (A.hash(i * 9.1) - 0.5) * len * wid * u * 0.9 + Math.sin(t + i) * 4;
        ctx.fillStyle = A.rgb('#fff6d8', 0.5 * (1 - u)); ctx.fillRect(x, y, 2, 2);
      }
      norm(ctx);
    }
    add(ctx);
    blob(ctx, cx, ly, U * (0.3 + 0.04 * Math.sin(t * 3)) * flame + turn * turn * U * 3, '#ffd890', 0.75 * flame);
    norm(ctx);
    // chain, out of the dark above
    ctx.strokeStyle = '#4a3410'; ctx.lineWidth = U * 0.007;
    for (let y = ly - s * 1.6; y > -30; y -= U * 0.028) { ctx.beginPath(); ctx.ellipse(cx, y, U * 0.007, U * 0.014, 0, 0, TAU); ctx.stroke(); }
    ctx.save(); ctx.translate(cx, ly);
    const brass = ctx.createLinearGradient(-s, 0, s, 0);
    brass.addColorStop(0, '#4a3010'); brass.addColorStop(0.4, '#e8c070'); brass.addColorStop(0.6, '#fff0c0'); brass.addColorStop(1, '#5a3a10');
    // back ribs
    ctx.strokeStyle = '#3a2808'; ctx.lineWidth = s * 0.05;
    for (let i = 0; i < 8; i++) { const a = t * 0.35 + (i / 8) * TAU; if (Math.cos(a) > 0) continue; const x = Math.sin(a) * s * 0.72; ctx.beginPath(); ctx.moveTo(x * 0.85, -s * 0.9); ctx.quadraticCurveTo(x * 1.15, 0, x * 0.85, s * 0.9); ctx.stroke(); }
    add(ctx);
    blob(ctx, 0, 0, s * 1.3, '#ffcf6a', 0.95 * flame);
    ctx.fillStyle = A.rgb('#fffbe8', flame);
    ctx.beginPath(); ctx.moveTo(0, -s * 0.5 * flame); ctx.quadraticCurveTo(s * 0.24, -s * 0.05, 0, s * 0.28); ctx.quadraticCurveTo(-s * 0.24, -s * 0.05, 0, -s * 0.5 * flame); ctx.fill();
    norm(ctx);
    ctx.strokeStyle = brass; ctx.lineWidth = s * 0.07;
    for (let i = 0; i < 8; i++) { const a = t * 0.35 + (i / 8) * TAU; if (Math.cos(a) <= 0) continue; const x = Math.sin(a) * s * 0.72; ctx.beginPath(); ctx.moveTo(x * 0.85, -s * 0.9); ctx.quadraticCurveTo(x * 1.15, 0, x * 0.85, s * 0.9); ctx.stroke(); }
    ctx.fillStyle = brass;
    ctx.beginPath(); ctx.moveTo(-s * 0.78, -s * 0.92); ctx.quadraticCurveTo(0, -s * 1.75, s * 0.78, -s * 0.92); ctx.closePath(); ctx.fill();
    ctx.fillRect(-s * 0.88, -s * 1.0, s * 1.76, s * 0.13);
    ctx.beginPath(); ctx.moveTo(-s * 0.82, s * 0.88); ctx.quadraticCurveTo(0, s * 1.55, s * 0.82, s * 0.88); ctx.closePath(); ctx.fill();
    ctx.fillRect(-s * 0.9, s * 0.84, s * 1.8, s * 0.12);
    ctx.strokeStyle = '#e8c070'; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.arc(0, -s * 1.62, s * 0.16, 0, TAU); ctx.stroke();
    ctx.restore();
    // moths that found it
    for (let i = 0; i < 4; i++) {
      const a = t * (1.5 + i * 0.3) + i * 1.7, r = s * (1.7 + i * 0.4), mx = cx + Math.cos(a) * r, my = ly + Math.sin(a * 1.3) * r * 0.6;
      const fl = Math.abs(Math.sin(t * 30 + i)) * 7 + 2;
      ctx.fillStyle = A.rgb('#2a2014', flame);
      ctx.beginPath(); ctx.ellipse(mx - fl / 2, my, fl, 4, -0.5, 0, TAU); ctx.ellipse(mx + fl / 2, my, fl, 4, 0.5, 0, TAU); ctx.fill();
    }
    if (turn > 0) { ctx.fillStyle = A.rgb('#fff6e0', turn * turn * turn); ctx.fillRect(0, 0, W, H); }
  };

  // ---------------------------------------------------------------------
  // PARADOX — the world inverts; three bars arrive and close a shape
  // that cannot close; time runs backwards; the picture tears
  // ---------------------------------------------------------------------
  SC.x_paradox = (ctx, W, H, p, t, c, st, lite, world) => {
    snap(st, world);
    const U = Math.min(W, H), cx = W / 2, cy = H * 0.44, dpr = R.dpr || 1;
    if (st.snap) ctx.drawImage(st.snap, 0, 0, W, H); else { ctx.fillStyle = '#888'; ctx.fillRect(0, 0, W, H); }
    ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H);
    const inv = p > 0.22 || A.hash(Math.floor(t * 9)) > 0.5;
    if (inv) { ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); }
    norm(ctx);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(0, 0, W, H);
    // the tribar, bar by bar
    const T = K.TRIBAR;
    if (T) {
      const sc = U * 0.05, rot = t * 0.12 - seg(p, 0.55, 0.8) * 1.4;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc);
      ctx.lineJoin = 'round';
      for (const f of T.F) {
        const k = E.outCubic(seg(p, 0.12 + f.bar * 0.09, 0.32 + f.bar * 0.09));
        if (k <= 0) continue;
        const a = f.bar * 2.1 + 0.4, off = (1 - k) * 14;
        ctx.save(); ctx.translate(Math.cos(a) * off, Math.sin(a) * off);
        poly(ctx, f.pts);
        ctx.fillStyle = T.FC[f.kind]; ctx.globalAlpha = k; ctx.fill();
        ctx.strokeStyle = '#ff3a6a'; ctx.lineWidth = 2.4 / sc; ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }
    // time runs backwards: bands of the picture slip
    const rw = seg(p, 0.55, 0.85);
    if (rw > 0 && rw < 1) {
      for (let i = 0; i < 8; i++) {
        const y = A.hash(i * 3.3 + Math.floor(t * 7)) * H, hh = 8 + A.hash(i * 7.1) * 46;
        ctx.drawImage(ctx.canvas, 0, y * dpr, ctx.canvas.width, hh * dpr, -40 * rw - A.hash(i) * 60, y, W, hh);
      }
      add(ctx);
      ctx.fillStyle = 'rgba(255,58,106,0.25)'; ctx.fillRect(0, 0, W * 0.5, H);
      ctx.fillStyle = 'rgba(58,220,255,0.18)'; ctx.fillRect(W * 0.5, 0, W * 0.5, H);
      norm(ctx);
      // rewind marks, drawn rather than written
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (const dx of [0, U * 0.05]) { const x = W * 0.08 + dx, y = H * 0.16; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + U * 0.05, y - U * 0.03); ctx.lineTo(x + U * 0.05, y + U * 0.03); ctx.closePath(); ctx.fill(); }
    }
    // a red fault line splits it
    const fk = seg(p, 0.84, 1);
    if (fk > 0) {
      const shift = fk * 26;
      ctx.drawImage(ctx.canvas, (cx) * dpr, 0, (W - cx) * dpr, H * dpr, cx + shift, -shift * 0.4, W - cx, H);
      ctx.strokeStyle = '#ff3a6a'; ctx.lineWidth = 3; ctx.lineJoin = 'miter';
      ctx.beginPath();
      for (let k = 0; k <= 14; k++) { const y = (k / 14) * H * fk, x = cx + (k % 2 ? 1 : -1) * (6 + A.hash(k) * 14); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
      add(ctx); blob(ctx, cx, H * 0.5, U * 0.3 * fk, '#ff3a6a', 0.4); norm(ctx);
    }
  };

  // ---------------------------------------------------------------------
  // ETERNITY — an hourglass empties, turns over by itself, and keeps going
  // ---------------------------------------------------------------------
  const glassW = (y) => 0.07 + 0.62 * Math.pow(Math.sin(Math.PI * Math.min(0.97, Math.abs(y))), 0.85) * (Math.abs(y) < 0.97 ? 1 : 0.3);
  SC.x_eternity = (ctx, W, H, p, t) => {
    const U = Math.min(W, H), cx = W / 2, cy = H * 0.45, hh = U * 0.235, ww = U * 0.16;
    fillBG(ctx, W, H, [[0, '#06070e'], [0.5, '#141024'], [1, '#2a1c10']], 'r');
    // a clock face as large as the sky behind it
    ctx.save(); ctx.translate(cx, cy);
    const spin = t * 0.08 + E.inCubic(seg(p, 0.8, 1)) * 30;
    ctx.strokeStyle = 'rgba(232,200,130,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, U * 0.46, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, U * 0.42, 0, TAU); ctx.stroke();
    for (let k = 0; k < 60; k++) { const a = (k / 60) * TAU + spin * 0.2, l = k % 5 ? U * 0.012 : U * 0.035; ctx.lineWidth = k % 5 ? 1 : 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * U * 0.42, Math.sin(a) * U * 0.42); ctx.lineTo(Math.cos(a) * (U * 0.42 - l), Math.sin(a) * (U * 0.42 - l)); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(232,200,130,0.5)'; ctx.lineCap = 'round';
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(spin) * U * 0.3, Math.sin(spin) * U * 0.3); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(spin * 12) * U * 0.38, Math.sin(spin * 12) * U * 0.38); ctx.stroke();
    ctx.restore();
    // the hourglass: drains (0–0.55), turns over (0.55–0.72), drains again
    const flip = E.inOutCubic(seg(p, 0.55, 0.72));
    const drain1 = seg(p, 0.02, 0.55), drain2 = seg(p, 0.72, 1);
    // sand in the bulb that starts on top (Up) and the one that starts below (Lo)
    const Up = flip === 0 ? 1 - drain1 : flip < 1 ? 0 : drain2, Lo = 1 - Up;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(flip * Math.PI);
    const path = () => {
      ctx.beginPath();
      for (let k = 0; k <= 40; k++) { const y = -1 + (k / 40) * 2; ctx.lineTo(glassW(y) * ww, y * hh); }
      for (let k = 40; k >= 0; k--) { const y = -1 + (k / 40) * 2; ctx.lineTo(-glassW(y) * ww, y * hh); }
      ctx.closePath();
    };
    path(); ctx.fillStyle = 'rgba(180,200,230,0.08)'; ctx.fill();
    ctx.save(); path(); ctx.clip();
    const sand = ctx.createLinearGradient(0, -hh, 0, hh);
    sand.addColorStop(0, '#f0d090'); sand.addColorStop(1, '#c89040');
    ctx.fillStyle = sand;
    // sand always settles toward the screen's floor
    const heap = (y0, y1, mound) => { ctx.beginPath(); ctx.moveTo(-ww, y0); ctx.lineTo(ww, y0); ctx.lineTo(ww, y1); ctx.quadraticCurveTo(0, y1 + mound, -ww, y1); ctx.closePath(); ctx.fill(); };
    if (flip < 0.5) {
      if (Up > 0.005) ctx.fillRect(-ww, -hh * 0.82 * Up, ww * 2, hh * 0.82 * Up + 2);
      if (Lo > 0.005) heap(hh, hh * (1 - 0.8 * Lo), -hh * 0.25 * Lo * (flip === 0 ? 1 : 0.3));
    } else {
      if (Lo > 0.005) ctx.fillRect(-ww, -2, ww * 2, hh * 0.82 * Lo + 2);
      if (Up > 0.005) heap(-hh, -hh * (1 - 0.8 * Up), hh * 0.25 * Up);
    }
    ctx.restore();
    // the falling thread
    if (flip === 0 || flip === 1) {
      const pour = flip === 0 ? drain1 < 1 : drain2 < 1;
      if (pour) {
        ctx.save(); ctx.rotate(-flip * Math.PI);
        ctx.strokeStyle = '#f6dca0'; ctx.lineWidth = Math.max(1.5, U * 0.004);
        ctx.setLineDash([U * 0.012, U * 0.008]); ctx.lineDashOffset = -t * 300;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, hh * 0.92); ctx.stroke(); ctx.setLineDash([]);
        ctx.restore();
      }
    }
    path(); ctx.strokeStyle = 'rgba(230,240,255,0.85)'; ctx.lineWidth = 3; ctx.stroke();
    // caps and pillars
    const cap = ctx.createLinearGradient(-ww * 1.3, 0, ww * 1.3, 0);
    cap.addColorStop(0, '#5a3a14'); cap.addColorStop(0.5, '#f0c870'); cap.addColorStop(1, '#5a3a14');
    ctx.fillStyle = cap;
    for (const sy of [-1, 1]) ctx.fillRect(-ww * 1.3, sy * hh - (sy > 0 ? 0 : U * 0.04), ww * 2.6, U * 0.04);
    for (const sx of [-1, 1]) ctx.fillRect(sx * ww * 1.12 - U * 0.008, -hh, U * 0.016, hh * 2);
    ctx.restore();
    // the sand will not stop: it draws the sign for forever around the glass
    const inf = seg(p, 0.76, 1);
    if (inf > 0) {
      add(ctx);
      const n = Math.floor(160 * inf);
      for (let i = 0; i < n; i++) {
        const u = (i / 160) * TAU + t * 1.5, d = 1 + Math.sin(u) ** 2;
        const x = cx + (U * 0.42 * Math.cos(u)) / d, y = cy + (U * 0.42 * Math.sin(u) * Math.cos(u)) / d;
        ctx.fillStyle = 'rgba(246,220,160,0.8)'; ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      }
      norm(ctx);
    }
  };

  // ---------------------------------------------------------------------
  // EVENT HORIZON — the stars bend toward a black point, and you go in
  // ---------------------------------------------------------------------
  SC.x_eventhorizon = (ctx, W, H, p, t) => {
    const U = Math.min(W, H), cx = W / 2, cy = H * 0.46, D = Math.max(W, H);
    ctx.fillStyle = '#020104'; ctx.fillRect(0, 0, W, H);
    const pull = Math.pow(seg(p, 0, 0.85), 1.6), cross = E.inCubic(seg(p, 0.8, 1));
    let Rb = U * (0.07 + 0.05 * seg(p, 0, 0.6));
    Rb = lerp(Rb, D * 1.1, cross);
    // stars wind inward, stretching into arcs
    ctx.lineCap = 'round';
    for (let i = 0; i < 260; i++) {
      const r0 = (0.15 + A.hash(i * 1.7) * 0.85) * D * 0.7, a0 = A.hash(i * 3.9) * TAU;
      const r = Math.max(Rb * 1.02, r0 * (1 - pull * (0.6 + 0.4 * A.hash(i)))), a = a0 + pull * (D * 0.35 / (r + 40)) * 3;
      const sw = Math.min(1.2, 0.02 + pull * 40 / (r + 20));
      ctx.strokeStyle = A.rgb(i % 6 ? '#ffffff' : '#ffd8a8', 0.5 + 0.5 * A.hash(i * 7));
      ctx.lineWidth = 1 + A.hash(i * 2) * 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, r, a, a + sw); ctx.stroke();
    }
    // the disc: far half, lensed arc, shadow, near half
    const disc = (front) => {
      for (let k = 0; k < 10; k++) {
        const rx = Rb * (1.6 + k * 0.17), ry = rx * 0.2;
        const g = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
        g.addColorStop(0, A.rgb('#fff0c0', 0.9)); g.addColorStop(0.5, A.rgb('#ff9a3a', 0.7)); g.addColorStop(1, A.rgb('#8a2a10', 0.5));
        ctx.strokeStyle = g; ctx.lineWidth = Math.max(1, Rb * 0.05);
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, -0.12, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke();
      }
    };
    add(ctx);
    blob(ctx, cx, cy, Rb * 4, '#ff7a2a', 0.35 * (1 - cross));
    disc(false);
    ctx.strokeStyle = A.rgb('#ffd8a0', 0.85); ctx.lineWidth = Math.max(1.5, Rb * 0.09);
    ctx.beginPath(); ctx.ellipse(cx, cy, Rb * 1.42, Rb * 1.32, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.lineWidth = Math.max(1, Rb * 0.04); ctx.strokeStyle = A.rgb('#ffe0b0', 0.6);
    ctx.beginPath(); ctx.ellipse(cx, cy, Rb * 1.25, Rb * 1.12, 0, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
    norm(ctx);
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, cy, Rb, 0, TAU); ctx.fill();
    add(ctx); ctx.strokeStyle = A.rgb('#ffffff', 0.9); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, Rb * 1.03, 0, TAU); ctx.stroke();
    disc(true); norm(ctx);
    // crossing: the light outside smears into long threads
    if (cross > 0) {
      add(ctx);
      for (let i = 0; i < 60; i++) {
        const a = A.hash(i * 6.1) * TAU, r1 = Rb * (1 + A.hash(i) * 0.1), r2 = r1 + D * 0.4 * cross;
        ctx.strokeStyle = A.rgb(i % 3 ? '#ffb070' : '#ffffff', 0.4 * (1 - cross * 0.5)); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.lineTo(cx + Math.cos(a + 0.05) * r2, cy + Math.sin(a + 0.05) * r2); ctx.stroke();
      }
      norm(ctx);
    }
  };

  // ---------------------------------------------------------------------
  // PRIMORDIAL — a dark egg; light finds the cracks; it opens
  // ---------------------------------------------------------------------
  SC.x_primordial = (ctx, W, H, p, t) => {
    const U = Math.min(W, H), cx = W / 2, cy = H * 0.46, RX = U * 0.2, RY = U * 0.29;
    fillBG(ctx, W, H, [[0, '#08040e'], [1, '#020104']], 'r');
    add(ctx);
    for (let i = 0; i < 6; i++) blob(ctx, cx + Math.cos(t * 0.3 + i) * U * 0.4, cy + Math.sin(t * 0.25 + i * 2) * U * 0.25, U * 0.35, A.toHex(A.hslRgb(t * 30 + i * 60, 80, 55)), 0.12);
    norm(ctx);
    const gap = E.inCubic(seg(p, 0.8, 1)) * U * 0.35, crk = seg(p, 0.15, 0.75);
    const egg = (side) => {
      ctx.beginPath();
      for (let k = 0; k <= 30; k++) { const u = (k / 30) * Math.PI, x = side * RX * Math.sin(u) * (1 - 0.15 * Math.cos(u)), y = -RY * Math.cos(u); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      for (let k = 12; k >= 0; k--) ctx.lineTo((k === 0 || k === 12 ? 0 : (k % 2 ? 1 : -1) * RX * 0.1), -RY + (k / 12) * RY * 2);
      ctx.closePath();
    };
    // the light inside, once it opens
    if (gap > 0) { add(ctx); rays(ctx, cx, cy, 26, D(W, H), t * 0.2, '#ffffff', 0.6 * (gap / (U * 0.35)), 0.04); blob(ctx, cx, cy, U * 0.4 + gap, '#ffffff', 0.9); norm(ctx); }
    for (const side of [-1, 1]) {
      ctx.save(); ctx.translate(cx + side * gap * 0.5, cy); ctx.rotate(side * gap / U * 0.3);
      egg(side);
      const g = ctx.createRadialGradient(-RX * 0.3, -RY * 0.4, RX * 0.1, 0, 0, RY * 1.2);
      g.addColorStop(0, '#4a3a8a'); g.addColorStop(0.5, '#1e1446'); g.addColorStop(1, '#08061a');
      ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.clip();
      add(ctx);
      const sx = Math.sin(t * 0.7) * RX * 1.5;
      const sh = ctx.createLinearGradient(sx - RX, -RY, sx + RX, RY);
      sh.addColorStop(0, 'rgba(255,122,240,0)'); sh.addColorStop(0.4, 'rgba(255,122,240,0.3)'); sh.addColorStop(0.6, 'rgba(122,248,255,0.3)'); sh.addColorStop(1, 'rgba(122,248,255,0)');
      ctx.fillStyle = sh; ctx.fillRect(-RX * 1.2, -RY, RX * 2.4, RY * 2);
      norm(ctx);
      ctx.restore();
      ctx.strokeStyle = '#05030c'; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();
    }
    // the cracks: a zigzag down the middle, branching, light in them
    if (crk > 0) {
      add(ctx);
      const n = Math.floor(crk * 12);
      const col = A.toHex(A.hslRgb(t * 60, 90, 78));
      for (const side of [-1, 1]) {
        ctx.save(); ctx.translate(cx + side * gap * 0.5, cy);
        ctx.strokeStyle = col; ctx.lineWidth = 2 + crk * 3; ctx.lineJoin = 'miter';
        ctx.beginPath();
        for (let k = 0; k <= n; k++) { const x = k === 0 ? 0 : (k % 2 ? 1 : -1) * RX * 0.1, y = -RY + (k / 12) * RY * 2; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
        for (let k = 2; k < n; k += 3) { const y = -RY + (k / 12) * RY * 2, x = (k % 2 ? 1 : -1) * RX * 0.1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + side * RX * 0.4 * crk, y + RY * 0.08); ctx.lineTo(x + side * RX * 0.6 * crk, y - RY * 0.05); ctx.stroke(); }
        ctx.restore();
      }
      blob(ctx, cx, cy - RY + crk * RY * 2, U * 0.12, '#ffffff', 0.7);
      norm(ctx);
    }
  };
  const D = (W, H) => Math.max(W, H);

  // ---------------------------------------------------------------------
  // COSMOGENESIS — a point; everything leaves it; it becomes a galaxy
  // ---------------------------------------------------------------------
  SC.x_cosmogenesis = (ctx, W, H, p, t, c, st) => {
    const U = Math.min(W, H), cx = W / 2, cy = H * 0.46;
    if (!st.stars) {
      st.stars = [];
      for (let i = 0; i < 1300; i++) {
        const arm = i % 2, disc = Math.random() < 0.3, r = 0.04 + Math.pow(Math.random(), disc ? 0.6 : 0.9);
        const th = disc ? Math.random() * TAU : arm * Math.PI + Math.log(r / 0.04) * 1.75 + (Math.random() - 0.5) * (0.3 + 0.45 * Math.random()) / (0.6 + r * 1.2);
        const a = Math.random() * TAU;
        st.stars.push({ r, th, dx: Math.cos(a), dy: Math.sin(a), sp: Math.pow(Math.random(), 0.5) * 1.2, col: r < 0.22 ? '#fff4d8' : disc ? '#8a8ab8' : ['#b48cff', '#5ad8ff', '#ff5ab8', '#ffffff', '#ffd8a8', '#ffffff'][Math.floor(Math.random() * 6)], s: disc ? 1 + Math.random() : 1 + Math.random() * 2.2 });
      }
    }
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const bang = 0.26, life = p - bang;
    if (p < bang) {
      const k = p / bang;
      add(ctx);
      for (let i = 0; i < 40; i++) { const a = A.hash(i * 3.3) * TAU, ph = (t * 1.5 + A.hash(i)) % 1, r0 = U * 0.6 * (1 - ph); ctx.strokeStyle = A.rgb('#d8d0ff', 0.5 * k); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * (r0 + 30), cy + Math.sin(a) * (r0 + 30)); ctx.stroke(); }
      blob(ctx, cx, cy, 6 + k * 30 + Math.sin(t * 40) * 3, '#ffffff', 0.9);
      norm(ctx);
      return;
    }
    add(ctx);
    if (life < 0.18) { const f = 1 - life / 0.18; blob(ctx, cx, cy, U * (0.3 + life * 6), '#ffffff', f); ring(ctx, cx, cy, (life / 0.18) * U * 1.1, 8, '#e8e0ff', f); }
    const ex = 1 - Math.exp(-life * 9), settle = E.inOutCubic(seg(p, 0.42, 0.78)), rush = E.inCubic(seg(p, 0.86, 1));
    const rot = life * 1.6, tilt = 0.5, scale = U * 0.56 * (1 + rush * 2.5);
    for (const s of st.stars) {
      const bx = s.dx * s.sp * ex * U * 0.55, by = s.dy * s.sp * ex * U * 0.55;
      const th = s.th + rot * (0.6 + 0.4 / (0.4 + s.r));
      const gx = Math.cos(th) * s.r * scale, gy = Math.sin(th) * s.r * scale * tilt;
      const x = cx + lerp(bx, gx, settle), y = cy + lerp(by, gy, settle);
      ctx.fillStyle = s.col; ctx.fillRect(x, y, s.s, s.s);
    }
    if (settle > 0.3) {
      blob(ctx, cx, cy, U * 0.12 * (1 + rush * 2), '#fff0d0', 0.8 * settle);
      for (let k = 0; k < 28; k++) { const r = 0.1 + (k >> 1) * 0.065, th = (k % 2) * Math.PI + Math.log(r / 0.04) * 1.75 + rot * (0.6 + 0.4 / (0.4 + r)); blob(ctx, cx + Math.cos(th) * r * scale, cy + Math.sin(th) * r * scale * tilt, U * (0.07 + r * 0.05), ['#ff5ab8', '#5ad8ff', '#b48cff', '#8a6aff'][k % 4], 0.22 * settle); }
    }
    norm(ctx);
  };

  // ---------------------------------------------------------------------
  // EMPYREAN — the clouds part and a rose window lights from the centre out
  // ---------------------------------------------------------------------
  const GLASS = ['#3a6ad8', '#d83a5a', '#e8b83a', '#3ab88a', '#8a4ad8', '#3ac8e8'];
  SC.x_empyrean = (ctx, W, H, p, t) => {
    const U = Math.min(W, H), cx = W / 2, cy = H * 0.42;
    fillBG(ctx, W, H, [[0, '#f6f2ff'], [0.5, '#e6eefc'], [1, '#ffe8c0']]);
    // god rays falling from the window
    const lit = seg(p, 0.55, 1);
    add(ctx); rays(ctx, cx, cy, 18, D(W, H) * 0.9, Math.PI / 2 - 0.9 + t * 0.02, '#fff0c0', 0.1 + lit * 0.18, 0.05); norm(ctx);
    add(ctx); blob(ctx, cx, cy, U * (0.5 + lit * 0.3), '#fff4d0', 0.35 + lit * 0.3); norm(ctx);
    ctx.save(); ctx.translate(cx, cy);
    const R0 = U * 0.36, on = (a, b) => E.outCubic(seg(p, a, b));
    // stone ring
    const sr = on(0.05, 0.25);
    ctx.globalAlpha = sr;
    ctx.fillStyle = '#d8d0c0'; ctx.beginPath(); ctx.arc(0, 0, R0 * 1.1, 0, TAU); ctx.arc(0, 0, R0 * 0.96, 0, TAU, true); ctx.fill();
    ctx.fillStyle = 'rgba(42,32,24,0.85)'; ctx.beginPath(); ctx.arc(0, 0, R0 * 0.96, 0, TAU); ctx.arc(0, 0, R0 * 0.5, 0, TAU, true); ctx.fill();
    ctx.strokeStyle = '#8a7a60'; ctx.lineWidth = 2;
    for (const r of [R0 * 1.1, R0 * 0.96]) { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
    for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * R0 * 1.03, Math.sin(a) * R0 * 1.03, R0 * 0.03, 0, TAU); ctx.stroke(); }
    // twelve lancets, lit in a turning wave
    for (let k = 0; k < 12; k++) {
      const a0 = (k / 12) * TAU, a1 = a0 + TAU / 12, am = (a0 + a1) / 2, l = on(0.45 + k * 0.012, 0.62 + k * 0.012);
      ctx.globalAlpha = sr;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a0 + 0.04) * R0 * 0.52, Math.sin(a0 + 0.04) * R0 * 0.52);
      ctx.lineTo(Math.cos(a0 + 0.04) * R0 * 0.82, Math.sin(a0 + 0.04) * R0 * 0.82);
      ctx.quadraticCurveTo(Math.cos(am) * R0 * 0.88, Math.sin(am) * R0 * 0.88, Math.cos(am) * R0 * 0.96, Math.sin(am) * R0 * 0.96);
      ctx.quadraticCurveTo(Math.cos(am) * R0 * 0.88, Math.sin(am) * R0 * 0.88, Math.cos(a1 - 0.04) * R0 * 0.82, Math.sin(a1 - 0.04) * R0 * 0.82);
      ctx.lineTo(Math.cos(a1 - 0.04) * R0 * 0.52, Math.sin(a1 - 0.04) * R0 * 0.52);
      ctx.closePath();
      const wave = 0.75 + 0.25 * Math.sin(t * 3 - k * 0.5);
      ctx.fillStyle = A.toHex(A.mul(A.hex(GLASS[k % 6]), lerp(0.28, wave + lit * 0.3, l))); ctx.fill();
      ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 3; ctx.stroke();
    }
    // inner band and six petals
    const ib = on(0.32, 0.45);
    ctx.globalAlpha = ib;
    ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, R0 * 0.5, 0, TAU); ctx.stroke();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU - t * 0.1, pk = on(0.2 + k * 0.02, 0.34 + k * 0.02);
      if (pk <= 0) continue;
      ctx.globalAlpha = pk;
      ctx.save(); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(R0 * 0.28, 0, R0 * 0.17, R0 * 0.085, 0, 0, TAU);
      ctx.fillStyle = GLASS[(k + 2) % 6]; ctx.fill(); ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();
    }
    // the sun at the centre
    const sun = on(0.08, 0.22);
    ctx.globalAlpha = sun;
    const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, R0 * 0.12);
    sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#ffc850');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, R0 * 0.12, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 3; ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.restore();
    add(ctx); blob(ctx, cx, cy, U * 0.14, '#fff4d0', 0.5 + lit * 0.3); norm(ctx);
    // the cloud floor, rising
    const cr = E.outCubic(seg(p, 0, 0.35));
    for (let i = 0; i < 26; i++) {
      const x = (i / 25) * W * 1.1 - W * 0.05 + Math.sin(t * 0.3 + i) * 20, y = H * (1.05 - 0.22 * cr) + A.hash(i * 3.3) * H * 0.12, r = U * (0.1 + A.hash(i * 7.7) * 0.08);
      ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(220,210,240,0.5)'; ctx.beginPath(); ctx.arc(x + r * 0.2, y + r * 0.35, r * 0.8, 0, TAU); ctx.fill();
    }
  };

  // ---------------------------------------------------------------------
  // GENESIS — a seed of light falls; roots; a trunk; branches; worlds
  // ---------------------------------------------------------------------
  SC.x_genesis = (ctx, W, H, p, t) => {
    const U = Math.min(W, H), cx = W / 2, gy = H * 0.8, G = K.GENESIS;
    const dawn = seg(p, 0.3, 1);
    fillBG(ctx, W, H, [[0, A.toHex(A.mix('#020204', '#2a1c3a', dawn))], [0.7, A.toHex(A.mix('#040302', '#8a5a2a', dawn))], [1, A.toHex(A.mix('#020100', '#ffd080', dawn))]]);
    // the seed falls
    const fall = seg(p, 0, 0.14);
    if (fall < 1) { add(ctx); blob(ctx, cx, lerp(-20, gy, E.inCubic(fall)), U * 0.05, '#fff4c8', 1); norm(ctx); }
    // ground line
    ctx.fillStyle = 'rgba(10,8,4,0.8)'; ctx.fillRect(0, gy, W, H - gy);
    // roots running out along the ground
    const rt = E.outCubic(seg(p, 0.12, 0.38));
    if (rt > 0) {
      add(ctx);
      for (let i = 0; i < 9; i++) {
        const dir = i % 2 ? 1 : -1, len = U * (0.25 + A.hash(i * 3.1) * 0.35) * rt;
        ctx.strokeStyle = A.rgb('#ffd890', 0.7); ctx.lineWidth = 3 - i * 0.2;
        ctx.beginPath(); ctx.moveTo(cx, gy);
        for (let k = 1; k <= 10; k++) { const u = k / 10; ctx.lineTo(cx + dir * len * u, gy + 4 + u * U * 0.08 * A.hash(i * 7) + Math.sin(u * 8 + i) * 5); }
        ctx.stroke();
      }
      norm(ctx);
    }
    if (!G) return;
    const g = seg(p, 0.2, 0.78), sc = U * 0.056;
    const P = (x, z) => [cx + x * sc + Math.sin(t * 0.8 + z * 0.35) * z * z * 0.2, gy - z * sc * 1.05];
    ctx.lineCap = 'round';
    for (let pass = 0; pass < 3; pass++) {
      if (pass === 2) add(ctx);
      ctx.strokeStyle = ['#2a1a0c', '#8a6034', 'rgba(255,230,150,0.75)'][pass];
      for (const s of G.SEG) {
        const f = cl((g - s.t0) / (s.t1 - s.t0 + 1e-6));
        if (f <= 0) continue;
        const a = P(s.x0, s.z0), b = P(lerp(s.x0, s.x1, f), lerp(s.z0, s.z1, f));
        const w = ((s.w0 + s.w1) / 2) * sc * 1.5;
        ctx.lineWidth = pass === 0 ? w + 3 : pass === 1 ? w * 0.7 : Math.max(1, w * 0.16);
        const o = pass === 1 ? -w * 0.12 : 0;
        ctx.beginPath(); ctx.moveTo(a[0] + o, a[1]); ctx.lineTo(b[0] + o, b[1]); ctx.stroke();
      }
    }
    norm(ctx);
    add(ctx);
    for (const l of G.LEAF) {
      const k = cl((g - l.t) * 6);
      if (k <= 0) continue;
      const q = P(l.x, l.z);
      blob(ctx, q[0], q[1], sc * 0.9 * k, l.col, 0.55);
    }
    norm(ctx);
    for (const l of G.LEAF) {
      const k = cl((g - l.t) * 6);
      if (k <= 0) continue;
      const q = P(l.x, l.z), s = l.s * sc * k;
      ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(l.rot + Math.sin(t * 2 + l.ph) * 0.2);
      ctx.fillStyle = l.col; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s * 0.6, s, 0); ctx.quadraticCurveTo(0, s * 0.6, -s, 0); ctx.fill();
      ctx.restore();
    }
    // the worlds it bears
    const fr = seg(p, 0.8, 1);
    if (fr > 0) for (let i = 0; i < 6; i++) {
      const tip = G.TIPS[Math.floor(((i * 3 + 1) / 18) * G.TIPS.length)];
      if (!tip) continue;
      const q = P(tip.x, tip.z - 0.6), wr = sc * 0.4 * E.outBack(cl(fr * 1.6 - i * 0.1));
      if (wr > 0.5) G.world(ctx, q[0], q[1], wr, G.WORLDS[i % G.WORLDS.length], t);
    }
  };

  // ---------------------------------------------------------------------
  // NULLBORN — ink falls into the picture and the colour goes out of it
  // ---------------------------------------------------------------------
  SC.x_nullborn = (ctx, W, H, p, t, c, st, lite, world) => {
    snap(st, world);
    const U = Math.min(W, H), [px, py] = CS.H.playerScreen(), Dm = D(W, H);
    if (st.snap) ctx.drawImage(st.snap, 0, 0, W, H); else { ctx.fillStyle = '#556'; ctx.fillRect(0, 0, W, H); }
    const rr = E.inOutCubic(seg(p, 0, 0.45)) * Dm * 1.1;
    const blot = (r) => { ctx.beginPath(); for (let k = 0; k <= 64; k++) { const a = (k / 64) * TAU, q = r * (1 + 0.05 * Math.sin(a * 5 + t * 2) + 0.03 * Math.sin(a * 11 - t)); k ? ctx.lineTo(px + Math.cos(a) * q, py + Math.sin(a) * q) : ctx.moveTo(px + Math.cos(a) * q, py + Math.sin(a) * q); } ctx.closePath(); };
    if (rr > 1) {
      blot(rr); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fill(); norm(ctx);
      blot(rr); ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.stroke();
    }
    // drops of ink fall and spread
    for (let i = 0; i < 8; i++) {
      const t0 = 0.15 + A.hash(i * 3.7) * 0.5, k = seg(p, t0, t0 + 0.12), x = A.hash(i * 9.1) * W, y = H * (0.2 + A.hash(i * 5.3) * 0.65);
      if (k <= 0) continue;
      if (k < 0.5) { ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, lerp(-20, y, k * 2), 6, 12, 0, 0, TAU); ctx.fill(); continue; }
      const s = E.outCubic((k - 0.5) * 2) * U * (0.04 + A.hash(i) * 0.04) * (1 + seg(p, t0 + 0.12, 1) * 1.2);
      ctx.fillStyle = '#000';
      const pts = [];
      for (let q = 0; q < 14; q++) { const a = (q / 14) * TAU, r = s * (0.75 + 0.45 * A.hash(i * 13 + q)); pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
      ctx.beginPath();
      for (let q = 0; q <= 14; q++) { const a0 = pts[q % 14], a1 = pts[(q + 1) % 14], m = [(a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2]; q ? ctx.quadraticCurveTo(a0[0], a0[1], m[0], m[1]) : ctx.moveTo(m[0], m[1]); }
      ctx.closePath(); ctx.fill();
      for (let q = 0; q < 5; q++) { const a = A.hash(i * 7 + q) * TAU, r = s * (1.25 + A.hash(i + q * 3) * 0.6); ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, s * (0.06 + A.hash(q + i) * 0.1), 0, TAU); ctx.fill(); }
    }
    // then the dark closes in, and only your outline is left
    const dk = E.inOutCubic(seg(p, 0.62, 0.92));
    if (dk > 0) {
      ctx.fillStyle = A.rgb('#000000', dk); ctx.fillRect(0, 0, W, H);
      const s = U * 0.042, x0 = W / 2, y0 = H * 0.42;
      ctx.strokeStyle = A.rgb('#ffffff', dk); ctx.lineWidth = 3; ctx.lineJoin = 'miter';
      ctx.strokeRect(x0 - s, y0 - s * 4.4, s * 2, s * 2);      // head
      ctx.strokeRect(x0 - s * 2, y0 - s * 2.3, s * 4, s * 4);  // torso
      ctx.strokeRect(x0 - s * 3.05, y0 - s * 2.3, s * 0.95, s * 4); ctx.strokeRect(x0 + s * 2.1, y0 - s * 2.3, s * 0.95, s * 4);
      ctx.strokeRect(x0 - s * 2, y0 + s * 1.8, s * 1.9, s * 4); ctx.strokeRect(x0 + s * 0.1, y0 + s * 1.8, s * 1.9, s * 4);
    }
  };

  // ---------------------------------------------------------------------
  // ASTRAL THRONE — the stars of the sky come down and assemble a seat
  // ---------------------------------------------------------------------
  SC.x_astralthrone = (ctx, W, H, p, t) => {
    const U = Math.min(W, H), cx = W / 2, by = H * 0.74, T = K.THRONE;
    fillBG(ctx, W, H, [[0, '#02040e'], [0.6, '#0a1236'], [1, '#141c4a']]);
    starfield(ctx, W, H, t, 260, 0.8, 11);
    // the star chart turning under it
    const ch = E.outCubic(seg(p, 0.25, 0.55));
    if (ch > 0) {
      ctx.save(); ctx.translate(cx, by); ctx.scale(1, 0.3); ctx.rotate(t * 0.1);
      ctx.strokeStyle = A.rgb('#ffd86a', 0.8 * ch); ctx.lineWidth = 2;
      for (const r of [U * 0.42, U * 0.39, U * 0.27]) { ctx.beginPath(); ctx.arc(0, 0, r * ch, 0, TAU); ctx.stroke(); }
      for (let k = 0; k < 72; k++) { const a = (k / 72) * TAU, l = k % 6 ? U * 0.012 : U * 0.03; ctx.beginPath(); ctx.moveTo(Math.cos(a) * U * 0.42 * ch, Math.sin(a) * U * 0.42 * ch); ctx.lineTo(Math.cos(a) * (U * 0.42 - l) * ch, Math.sin(a) * (U * 0.42 - l) * ch); ctx.stroke(); }
      ctx.restore();
    }
    if (!T) return;
    const sc = U * 0.052, P = (n) => [cx + n[0] * sc * 1.15 + n[1] * sc * 0.18, by - n[2] * sc * 1.05 + n[1] * sc * 0.35];
    const pos = T.N.map((n, i) => {
      const k = E.inOutCubic(seg(p, 0.05 + (i / T.N.length) * 0.45, 0.25 + (i / T.N.length) * 0.45));
      const sx = A.hash(i * 5.1) * W, sy = A.hash(i * 2.7) * H * 0.6;
      const q = P(n);
      return [lerp(sx, q[0], k), lerp(sy, q[1], k), k];
    });
    // the figure's lines
    ctx.lineCap = 'round';
    for (const [a, b] of T.E) {
      const k = Math.min(pos[a][2], pos[b][2]);
      if (k < 0.98) continue;
      ctx.strokeStyle = A.rgb('#dfe8ff', 0.85); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(pos[a][0], pos[a][1]); ctx.lineTo(pos[b][0], pos[b][1]); ctx.stroke();
    }
    add(ctx);
    pos.forEach((q, i) => {
      const big = T.BIG[i] ? 1 : 0;
      blob(ctx, q[0], q[1], U * (big ? 0.06 : 0.025), big ? '#ffd86a' : '#9ab4ff', 0.8);
      ctx.fillStyle = '#ffffff'; K.flare(ctx, q[0], q[1], U * (big ? 0.03 : 0.012) * (0.8 + 0.2 * Math.sin(t * 3 + i)), 0.16, 0); ctx.fill();
    });
    // the crown star flares
    const cr = seg(p, 0.7, 1);
    if (cr > 0) {
      const q = pos[18];
      rays(ctx, q[0], q[1], 16, U * 0.6 * cr, t * 0.3, '#ffe9a0', 0.4 * cr, 0.05);
      ctx.fillStyle = A.rgb('#ffffff', cr); K.flare(ctx, q[0], q[1], U * 0.12 * cr, 0.08, t * 0.4); ctx.fill();
    }
    norm(ctx);
  };

  // ---------------------------------------------------------------------
  // PARADISE LOST — the gates close; you fall; the wings catch fire
  // ---------------------------------------------------------------------
  SC.x_paradiselost = (ctx, W, H, p, t) => {
    const U = Math.min(W, H), cx = W / 2, cy = H * 0.46;
    const heaven = 1 - seg(p, 0.3, 0.45);
    fillBG(ctx, W, H, [[0, A.toHex(A.mix('#2a0604', '#fffaf0', heaven))], [0.6, A.toHex(A.mix('#6a1a08', '#ffe8b0', heaven))], [1, A.toHex(A.mix('#1a0402', '#ffd070', heaven))]]);
    // the gates of heaven swing shut
    if (heaven > 0) {
      const shut = E.inOutCubic(seg(p, 0.04, 0.3));
      add(ctx); blob(ctx, cx, cy, U * 0.6 * (1 - shut) + 10, '#ffffff', 0.9 * heaven); norm(ctx);
      for (const sd of [-1, 1]) {
        const gx = cx + sd * (W * 0.5 - shut * (W * 0.5 - U * 0.005));
        ctx.save(); ctx.globalAlpha = heaven;
        ctx.fillStyle = '#c89a3a'; ctx.strokeStyle = '#6a4a14'; ctx.lineWidth = 2;
        for (let k = 0; k < 7; k++) { const x = gx + sd * k * U * 0.06; ctx.fillRect(x - U * 0.008, H * 0.08, U * 0.016, H * 0.84); }
        ctx.fillRect(Math.min(gx, gx + sd * U * 0.36), H * 0.3, U * 0.37, U * 0.018);
        ctx.fillRect(Math.min(gx, gx + sd * U * 0.36), H * 0.7, U * 0.37, U * 0.018);
        ctx.restore();
      }
    }
    // falling: light streaks rush up past you
    const fallK = seg(p, 0.35, 1);
    if (fallK > 0) {
      add(ctx);
      for (let i = 0; i < 50; i++) {
        const x = A.hash(i * 4.1) * W, y = H - ((t * (900 + A.hash(i) * 900) + A.hash(i * 3) * H) % (H + 200)), L = 60 + A.hash(i * 9) * 140;
        ctx.strokeStyle = A.rgb(i % 3 ? '#ff8a3a' : '#ffe0a0', 0.35 * fallK); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + L); ctx.stroke();
      }
      norm(ctx);
    }
    // feathers come loose and rise past, burning
    for (let i = 0; i < 16; i++) {
      const k = seg(p, 0.2 + A.hash(i) * 0.5, 0.5 + A.hash(i) * 0.5);
      if (k <= 0 || k >= 1) continue;
      const x = A.hash(i * 7.7) * W + Math.sin(t * 2 + i) * 30, y = H * (1.1 - k * 1.3), r = U * 0.045, burn = k;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2.5 + i) * 0.8);
      ctx.fillStyle = A.toHex(A.mix('#fffaf0', '#2a1810', burn));
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * 0.45, 0, 0, r); ctx.quadraticCurveTo(-r * 0.3, 0, 0, -r); ctx.fill();
      add(ctx); blob(ctx, 0, -r, r * 0.8 * burn, '#ff6a1a', 0.8); norm(ctx);
      ctx.restore();
    }
    // the wings open, and their edges are on fire
    const wk = E.outCubic(seg(p, 0.55, 0.85));
    if (wk > 0) {
      const BONE = [[0, 0], [1.1, -1.5], [2.3, -2.6], [3.7, -2.9]], ws = U * 0.105;
      const fire = seg(p, 0.68, 1);
      for (const sd of [-1, 1]) {
        const lift = lerp(0.9, 0, wk);
        const bp = (u) => { // point along the bone, 0..1, folded in when closed
          const f = u * 3, i = Math.min(2, Math.floor(f)), r = f - i, A0 = BONE[i], B0 = BONE[i + 1];
          let x = lerp(A0[0], B0[0], r), y = lerp(A0[1], B0[1], r);
          const c = Math.cos(lift * u), s2 = Math.sin(lift * u);
          [x, y] = [x * c - y * s2 * 0.3, y * c + x * s2];
          return [cx + sd * (U * 0.03 + x * ws), cy + y * ws];
        };
        // rows: coverts (short), secondaries, primaries (long at the tip)
        for (const [row, n, L0, L1, w0] of [[0, 16, 1.5, 4.4, 0.36], [1, 13, 1.0, 2.6, 0.32], [2, 11, 0.55, 1.0, 0.28]]) {
          for (let k = n - 1; k >= 0; k--) {
            const u = 0.06 + (k / (n - 1)) * 0.94, [x, y] = bp(u);
            const L = lerp(L0, L1, Math.pow(u, 1.6)) * ws * (row === 0 ? wk : 1);
            const ang = Math.PI / 2 - sd * lerp(0.05, 1.25, Math.pow(u, 1.3)) * (row === 0 ? 1 : 0.92);
            const wd = w0 * ws * (row === 0 ? 0.9 : 1);
            ctx.save(); ctx.translate(x, y); ctx.rotate(ang - Math.PI / 2 + Math.sin(t * 2 + k) * 0.02);
            const g = ctx.createLinearGradient(0, 0, 0, L);
            const char = row === 0 ? 0.55 + 0.3 * u : 0.8;
            g.addColorStop(0, '#fffaf0'); g.addColorStop(char * (1 - fire * 0.35), '#f0d8a8'); g.addColorStop(Math.min(0.98, char + 0.12), A.toHex(A.mix('#c8905a', '#3a1a0a', fire))); g.addColorStop(1, A.toHex(A.mix('#8a4a2a', '#120806', fire)));
            ctx.fillStyle = g; ctx.strokeStyle = 'rgba(80,40,20,0.55)'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(-wd * 0.5, 0); ctx.quadraticCurveTo(-wd * 0.62, L * 0.6, 0, L); ctx.quadraticCurveTo(wd * 0.62, L * 0.6, wd * 0.5, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = 'rgba(120,80,50,0.5)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, L * 0.92); ctx.stroke();
            if (row === 0 && fire > 0) {
              add(ctx);
              const fl = (0.6 + 0.4 * A.noise1(t * 6 + k * 1.3 + sd * 9)) * ws * 0.55 * fire;
              blob(ctx, 0, L, fl * 1.7, '#ff5a14', 0.75); blob(ctx, 0, L + fl * 0.2, fl, '#ffd36a', 0.8);
              norm(ctx);
            }
            ctx.restore();
          }
        }
        // the arm itself, a soft white ridge
        ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = ws * 0.18; ctx.lineCap = 'round';
        ctx.beginPath(); for (let k = 0; k <= 12; k++) { const q = bp(k / 12); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke();
      }
      // embers lifting off the burning edges
      add(ctx);
      for (let i = 0; i < 40 * fire; i++) {
        const ph = (t * 0.6 + A.hash(i * 3.3)) % 1, x = cx + (A.hash(i * 1.7) - 0.5) * U * 0.9, y = cy + U * 0.35 - ph * U * 0.8;
        blob(ctx, x + Math.sin(t * 3 + i) * 10, y, 4 + A.hash(i) * 4, '#ff8a3a', (1 - ph) * 0.9);
      }
      norm(ctx);
      // the halo, cracked; a piece of it falls away
      const hy = cy - U * 0.2, hk = seg(p, 0.78, 0.95);
      ctx.save(); ctx.translate(cx, hy); ctx.rotate(-0.2);
      ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = U * 0.012;
      ctx.beginPath(); ctx.ellipse(0, 0, U * 0.09, U * 0.028, 0, 1.1, TAU + 0.3); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(U * 0.02, hk * U * 0.12, U * 0.09, U * 0.028, hk * 0.8, 0.35, 0.95); ctx.stroke();
      ctx.restore();
    }
  };

  // ---------------------------------------------------------------------
  // SHATTERPOINT — a hairline crack becomes a web, the pieces drift, then break
  // ---------------------------------------------------------------------
  SC.x_shatterpoint = (ctx, W, H, p, t, c, st, lite, world) => {
    snap(st, world);
    const U = Math.min(W, H), [px, py] = CS.H.playerScreen(), Dm = D(W, H);
    if (!st.web) {
      const NA = 14, RR = [0.05, 0.14, 0.27, 0.45, 0.7, 1.1];
      const ang = [], V = [];
      for (let j = 0; j < NA; j++) ang.push((j / NA) * TAU + (Math.random() - 0.5) * 0.3);
      for (let i = 0; i < RR.length; i++) { V.push([]); for (let j = 0; j < NA; j++) { const r = RR[i] * Dm * (1 + (Math.random() - 0.5) * 0.25); V[i].push([px + Math.cos(ang[j]) * r, py + Math.sin(ang[j]) * r]); } }
      const cells = [];
      for (let i = 0; i < RR.length - 1; i++) for (let j = 0; j < NA; j++) {
        const P = [V[i][j], V[i][(j + 1) % NA], V[i + 1][(j + 1) % NA], V[i + 1][j]];
        const mx = (P[0][0] + P[2][0]) / 2, my = (P[0][1] + P[2][1]) / 2, a = Math.atan2(my - py, mx - px);
        cells.push({ P, mx, my, dx: Math.cos(a + (Math.random() - 0.5)) , dy: Math.sin(a + (Math.random() - 0.5)), tint: Math.random(), vr: (Math.random() - 0.5) * 2, i });
      }
      st.web = { V, cells, NA, RR };
    }
    const wb = st.web;
    // what is behind the world
    fillBG(ctx, W, H, [[0, '#ffffff'], [0.5, '#bff8ff'], [1, '#ff9af0']], 'r');
    const drift = seg(p, 0.25, 0.85), brk = E.inCubic(seg(p, 0.86, 1));
    for (const cl2 of wb.cells) {
      if (cl2.i * 0.15 > p * 1.4 && drift <= 0) { ctx.save(); poly(ctx, cl2.P); ctx.clip(); if (st.snap) ctx.drawImage(st.snap, 0, 0, W, H); ctx.restore(); continue; }
      const m = (U * 0.015 * (1 + cl2.i)) * drift + brk * Dm * 0.6 * (0.5 + cl2.i * 0.2);
      ctx.save(); ctx.translate(cl2.mx + cl2.dx * m, cl2.my + cl2.dy * m); ctx.rotate(cl2.vr * (drift * 0.05 + brk * 1.5)); ctx.translate(-cl2.mx, -cl2.my);
      poly(ctx, cl2.P); ctx.save(); ctx.clip();
      if (st.snap) ctx.drawImage(st.snap, 0, 0, W, H);
      if (cl2.tint < 0.35) { add(ctx); ctx.fillStyle = cl2.tint < 0.17 ? 'rgba(90,255,255,0.22)' : 'rgba(255,90,240,0.22)'; ctx.fillRect(0, 0, W, H); norm(ctx); }
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
    // the crack spreading out from you
    const grow = seg(p, 0, 0.3);
    if (grow < 1 || drift === 0) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let j = 0; j < wb.NA; j++) { ctx.moveTo(px, py); const n = Math.min(wb.RR.length - 1, Math.floor(grow * wb.RR.length) + 1); for (let i = 0; i < n; i++) ctx.lineTo(wb.V[i][j][0], wb.V[i][j][1]); }
      ctx.stroke();
    }
    add(ctx); blob(ctx, px, py, U * 0.08 + brk * Dm, '#ffffff', 0.7); norm(ctx);
  };

  // ---------------------------------------------------------------------
  // UNGODLY — the dark comes apart down the middle, with you on the join; the two sides start to turn
  // ---------------------------------------------------------------------
  SC.x_ungodly = (ctx, W, H, p, t) => {
    const U = Math.min(W, H), cx = W / 2, cy = H * 0.47, Dm = D(W, H), h = A.hash, io = (x) => K.ease(x);
    const part = E.outCubic(seg(p, 0.13, 0.24)), bend = io(seg(p, 0.42, 0.66)), k = io(seg(p, 0.42, 0.7)), fall = E.inCubic(seg(p, 0.87, 1)), r = lerp(Dm * 1.3, U * 0.4, k) * (1 - 0.96 * fall), rot = E.inCubic(seg(p, 0.42, 1)) * TAU * 3.2;
    fillBG(ctx, W, H, [[0, '#1c0f38'], [0.55, '#0b0716'], [1, '#040208']], 'r');
    // everything outside is dragged in toward it
    if (k > 0.4) { add(ctx); ctx.lineCap = 'round'; for (let i = 0; i < 90; i++) { const u = (h(i * 3.3) + t * (0.3 + 0.5 * h(i * 7.1)) * (1 + 2 * fall)) % 1, a = h(i * 5.7) * TAU + rot * 0.25 + u * 0.7, q = lerp(Dm * 0.72, r * 1.05, u), l = U * (0.03 + 0.09 * h(i)); ctx.strokeStyle = i % 2 ? `rgba(168,116,255,${0.75 * u * k})` : `rgba(255,206,110,${0.75 * u * k})`; ctx.lineWidth = 1 + 2.4 * h(i * 2.3); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); ctx.lineTo(cx + Math.cos(a - 0.06) * (q + l), cy + Math.sin(a - 0.06) * (q + l)); ctx.stroke(); } norm(ctx); }
    if (part > 0) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      const side = (q) => { ctx.beginPath(); ctx.moveTo(0, -r); ctx.ellipse(0, -r / 2, Math.max(0.01, (bend * r) / 2), r / 2, 0, -Math.PI / 2, Math.PI / 2); ctx.ellipse(0, r / 2, Math.max(0.01, (bend * r) / 2), r / 2, 0, -Math.PI / 2, Math.PI / 2, true); ctx.arc(0, 0, r, Math.PI / 2, -Math.PI / 2, q > 0); ctx.closePath(); };
      for (const q of [-1, 1]) {
        ctx.save(); side(q); ctx.clip(); ctx.globalAlpha = part;
        const g = ctx.createLinearGradient(0, 0, q * Math.min(r, W * 0.6), 0); if (q < 0) { g.addColorStop(0, '#2a1160'); g.addColorStop(0.4, '#120a26'); g.addColorStop(1, '#08050f'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#fff4d8'); g.addColorStop(1, '#ffd58a'); }
        ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2);
        // one side rises, the other comes down
        const X = Math.min(r, W * 0.55), Y = Math.min(r, H * 0.75); for (let i = 0; i < 46; i++) { const x = q * X * h(i * 3.9 + q), u = (h(i * 8.3) + t * (0.12 + 0.35 * h(i * 1.7))) % 1, y = lerp(-Y, Y, q < 0 ? 1 - u : u), l = U * (0.05 + 0.2 * h(i * 6.1)), z = 1 + 3.4 * h(i * 2.9); ctx.fillStyle = q < 0 ? (i % 3 ? 'rgba(138,76,255,0.6)' : 'rgba(224,204,255,0.75)') : i % 3 ? 'rgba(255,176,60,0.55)' : 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.moveTo(x - z, y); ctx.lineTo(x, y - l * (q < 0 ? 0.3 : 0.7)); ctx.lineTo(x + z, y); ctx.lineTo(x, y + l * (q < 0 ? 0.7 : 0.3)); ctx.closePath(); ctx.fill(); }
        ctx.restore();
      }
      // the heart each keeps of the other
      const come = E.outCubic(seg(p, 0.26, 0.42)), or = lerp(U * 0.11, r * 0.17, k) * come;
      if (or > 0.5) for (const q of [-1, 1]) { const x = lerp(q * W * 0.26, 0, k), y = lerp(0, (q * r) / 2, k), g = ctx.createRadialGradient(x - or * 0.3, y - or * 0.35, or * 0.05, x, y, or); blob(ctx, x, y, or * 2.3, q < 0 ? '#ffe2a0' : '#8a4cff', 0.75); if (q < 0) { g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#fff4d8'); g.addColorStop(1, '#ffcf7a'); } else { g.addColorStop(0, '#5a4488'); g.addColorStop(0.3, '#160d28'); g.addColorStop(1, '#06030c'); } ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, or, 0, TAU); ctx.fill(); ctx.lineWidth = Math.max(1.5, or * 0.06); ctx.strokeStyle = q < 0 ? '#ffffff' : '#c8a0ff'; ctx.stroke(); }
      if (k > 0.3) { ctx.lineWidth = U * 0.012; ctx.strokeStyle = `rgba(255,236,196,${k})`; ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); ctx.stroke(); ctx.strokeStyle = `rgba(178,124,255,${k})`; ctx.beginPath(); ctx.arc(0, 0, r, Math.PI / 2, -Math.PI / 2); ctx.stroke(); }
      ctx.restore();
    }
    // you, on the join: light where it is dark, dark where it is light
    const you = seg(p, 0.2, 0.27) * (1 - seg(p, 0.42, 0.5));
    if (you > 0) {
      const u = U * 0.062, body = () => { ctx.beginPath(); ctx.rect(-u * 0.55, -u * 3.15, u * 1.1, u * 1.1); ctx.rect(-u, -u * 2, u * 2, u * 2); ctx.rect(-u, 0, u * 0.97, u * 2.05); ctx.rect(u * 0.03, 0, u * 0.97, u * 2.05); }, arm = (q, a) => { ctx.save(); ctx.translate(q * u * 1.04, -u * 1.75); ctx.rotate(-q * a); ctx.beginPath(); ctx.rect(q > 0 ? 0 : -u, -u * 0.25, u, u * 2.05); ctx.fill(); ctx.restore(); };
      ctx.save(); ctx.globalAlpha = you; ctx.translate(cx, cy + u * 0.5 + Math.sin(t * 1.6) * u * 0.12);
      for (const q of [-1, 1]) { ctx.save(); ctx.beginPath(); ctx.rect(q < 0 ? -U : 0, -U, U, U * 2); ctx.clip(); ctx.fillStyle = q < 0 ? '#fffaf0' : '#0d0818'; body(); ctx.fill(); arm(q, q < 0 ? 0.5 : 2.2); ctx.restore(); }
      ctx.restore();
    }
    // the join itself
    const line = E.outCubic(seg(p, 0.03, 0.16)) * (1 - seg(p, 0.44, 0.52));
    if (line > 0) { const L = H * 0.62 * E.outCubic(seg(p, 0.03, 0.16)), f = Math.floor(t * 16), P = []; for (let i = 0; i <= 16; i++) P.push([cx + (i % 16 ? (h(i * 7.7 + f * 3.1) - 0.5) * U * 0.022 : 0), cy + lerp(-L, L, i / 16)]); add(ctx); ctx.lineJoin = 'round'; for (const [w, c] of [[U * 0.03, `rgba(150,92,255,${0.35 * line})`], [U * 0.014, `rgba(255,200,110,${0.5 * line})`], [U * 0.005, `rgba(255,255,255,${line})`]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); P.forEach((q) => ctx.lineTo(q[0], q[1])); ctx.stroke(); } norm(ctx); }
    if (fall > 0) { add(ctx); blob(ctx, cx, cy, U * 0.1 + fall * Dm * 0.9, '#ffffff', fall); norm(ctx); }
    // somewhere dark for the words
    const g = ctx.createLinearGradient(0, H * 0.64, 0, H * 0.8); g.addColorStop(0, 'rgba(8,5,16,0)'); g.addColorStop(1, 'rgba(8,5,16,0.86)'); ctx.fillStyle = g; ctx.fillRect(0, H * 0.64, W, H * 0.36);
  };

  // ---------------------------------------------------------------------
  // PARADOX: MATRIX — the old triangle is cut into squares, and slid about until it nearly fits
  // ---------------------------------------------------------------------
  SC.x_paradoxmatrix = (ctx, W, H, p, t) => {
    const U = Math.min(W, H), cx = W / 2, cy = H * 0.425, Dm = D(W, H), h = A.hash, io = (x) => K.ease(x), w = Math.min(H * 0.146, W * 0.225), Q = w * 4, NX = Math.max(4, 2 * Math.floor((W * 0.47) / w)), NY = Math.max(4, 2 * Math.floor((H * 0.31) / w)), f = Math.floor(t * 15);
    const born = E.outCubic(seg(p, 0.03, 0.2)), cut = io(seg(p, 0.2, 0.28)), bad = seg(p, 0.67, 0.71) * (1 - seg(p, 0.9, 0.97)), fall = E.inCubic(seg(p, 0.88, 1)), run = seg(p, 0.28, 0.67) * 9, done = Math.min(9, Math.floor(run)), now = io(Math.min(1, (run - done) * 1.35)), GL = ['#78e4ff', '#ff4060'].map((c) => (i) => A.FX.V.tex('mxglyph', c, i));
    fillBG(ctx, W, H, [[0, bad > 0.3 ? '#3a0716' : '#0b2b44'], [0.55, '#040c18'], [1, '#010307']], 'r');
    // the corridor of it, square inside square, coming at you and turning a quarter at a time
    add(ctx); ctx.save(); ctx.translate(cx, cy);
    for (let i = 0; i < 12; i++) {
      const u = (i / 12 + t * 0.09) % 1, r = Dm * 0.05 + Dm * 0.95 * u * u, al = Math.sin(Math.PI * u) * (0.25 + 0.5 * born), c = bad > 0.3 ? '255,40,76' : '80,210,255'; ctx.save(); ctx.rotate((1 - u) * 0.9 + (io((t * 0.5 + i * 0.12) % 1) * Math.PI) / 2); ctx.lineWidth = 1 + U * 0.006 * u; ctx.strokeStyle = `rgba(${c},${0.55 * al})`; ctx.strokeRect(-r / 2, -r / 2, r, r);
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const s = r * 0.055; ctx.fillStyle = `rgba(${c},${al})`; ctx.fillRect((x * r) / 2 - s / 2, (y * r) / 2 - s / 2, s, s); } ctx.restore();
    }
    ctx.restore(); norm(ctx);
    // the triangle whole: eighteen blocks, each with a light side and a dark side
    const tri = () => {
      const R = Q * 0.47, L = R * Math.sqrt(3), b = L / 6.6;
      for (let i = 0; i < 18; i++) {
        const s = Math.floor(i / 6), j = i % 6, a0 = -Math.PI / 2 + (s * TAU) / 3, a1 = a0 + TAU / 3, k = E.outBack(cl(born * 2.2 - i * 0.066)), u = (j + 0.5) / 6.4, x = lerp(Math.cos(a0), Math.cos(a1), u) * R, y = lerp(Math.sin(a0), Math.sin(a1), u) * R + R * 0.2; if (k <= 0) continue;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a0 + (TAU * 5) / 12); ctx.scale(k, k); for (const [v, c] of [[-1, ['#f2fbff', '#a9cbe0', '#58809c'][s]], [1, ['#a9cbe0', '#58809c', '#f2fbff'][s]]]) { ctx.fillStyle = c; ctx.fillRect(-b * 0.44, v < 0 ? -b * 0.46 : 0, b * 0.88, b * 0.46); }
        ctx.lineWidth = b * 0.05; ctx.strokeStyle = bad > 0.3 ? '#ff4a66' : '#7fe2ff'; ctx.strokeRect(-b * 0.44, -b * 0.46, b * 0.88, b * 0.92); ctx.restore();
      }
    };
    if (cut < 0.01) { ctx.save(); ctx.translate(cx, cy); tri(); ctx.restore(); }
    else {
      // which square is where after the turns so far; and the row or the column that is sliding now
      const M = Array.from({ length: NX * NY }, (_, i) => ({ x: i % NX, y: Math.floor(i / NX) })), mv = (s) => { const col = s % 2 === 1; return { col, at: (col ? NX : NY) / 2 - 2 + Math.floor(h(s * 5.1 + 2) * 4), by: h(s * 7.9) > 0.5 ? 1 : -1 }; }, pos = M.map((m) => ({ x: m.x, y: m.y, r: 0, dx: 0, dy: 0 }));
      for (let s = 0; s < Math.min(9, done + 1); s++) {
        const v = mv(s), live = s === done;
        for (const m of pos) {
          if ((v.col ? m.x : m.y) !== v.at) continue;
          if (live) { m.on = 1; if (v.col) m.dy = v.by * now; else m.dx = v.by * now; continue; }
          if (v.col) m.y = (m.y + v.by + NY) % NY; else m.x = (m.x + v.by + NX) % NX;
          if (h(s * 2.3 + m.x + m.y * 5) > 0.62) m.r += 1;
        }
      }
      const gap = w * (0.05 * cut + 0.02 * bad), z = 1 - 0.97 * fall; ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.rotate(fall * 2.4);
      M.forEach((m, i) => {
        const q = pos[i];
        for (const o of q.dx || q.dy ? [0, -1] : [0]) {
          let X = q.x + q.dx, Y = q.y + q.dy; if (o) { if (q.dx) X -= Math.sign(q.dx) * NX; else Y -= Math.sign(q.dy) * NY; } if (X < -1 || X > NX || Y < -1 || Y > NY) continue; const far = Math.max(0, Math.abs(m.x - NX / 2 + 0.5) - 1.5, Math.abs(m.y - NY / 2 + 0.5) - 1.5), open = cl(cut * (1 + far * 0.35) * 1.6 - far * 0.35), edge = cl(Math.min(X + 1, NX - X, Y + 1, NY - Y)) * (far ? open * cl(1.15 - far * 0.13) : 1); if (edge <= 0) continue;
          const j = bad * w * 0.5, jx = bad > 0 && h(i + f * 1.7) > 0.5 ? (h(i * 3.3 + f * 2.1) - 0.5) * j * 2 : 0, jy = bad > 0 && h(i * 1.9 + f) > 0.6 ? (h(i * 5.3 + f * 1.3) - 0.5) * j : 0, s = w - gap;
          ctx.save(); ctx.globalAlpha = edge; ctx.translate((X - NX / 2 + 0.5) * w + jx, (Y - NY / 2 + 0.5) * w + jy); ctx.rotate((q.r * Math.PI) / 2); ctx.beginPath(); ctx.rect(-s / 2, -s / 2, s, s); ctx.clip();
          ctx.fillStyle = `rgba(5,12,24,${0.72 * cut})`; ctx.fillRect(-s / 2, -s / 2, s, s); if (far) { ctx.save(); ctx.globalAlpha = edge * (0.35 + 0.65 * Math.abs(Math.sin(t * 2.2 + i * 1.7))); ctx.drawImage(GL[bad > 0.3 ? 1 : 0]((i * 5 + Math.floor(t * 3 + i * 0.37)) % 14), -s * 0.3, -s * 0.3, s * 0.6, s * 0.6); ctx.restore(); } else { ctx.save(); ctx.translate(-(m.x - NX / 2 + 0.5) * w, -(m.y - NY / 2 + 0.5) * w); tri(); ctx.restore(); }
          if (bad > 0.2 && h(i * 2.7 + Math.floor(t * 6)) > 0.55) { ctx.fillStyle = `rgba(255,24,64,${0.5 * bad})`; ctx.fillRect(-s / 2, -s / 2, s, s); }
          ctx.lineWidth = s * (q.on ? 0.05 : 0.028); ctx.strokeStyle = bad > 0.2 ? `rgba(255,96,120,${cut})` : q.on ? `rgba(230,250,255,${cut})` : `rgba(100,214,255,${0.8 * cut})`; ctx.strokeRect(-s / 2, -s / 2, s, s); ctx.restore();
        }
      });
      ctx.restore();
      // a square of light each time something locks
      const lk = run > 0 && run < 9 ? 1 - Math.min(1, (run - done) * 1.6) : 0;
      if (done > 0 && lk > 0) { add(ctx); const r = Q * (1.02 + 0.35 * (1 - lk)); ctx.lineWidth = U * 0.012 * lk; ctx.strokeStyle = `rgba(160,236,255,${0.8 * lk})`; ctx.strokeRect(cx - r / 2, cy - r / 2, r, r); norm(ctx); }
    }
    // it is wrong: the whole of the screen is pulled out sideways
    if (bad > 0) { add(ctx); for (let i = 0; i < 26; i++) { const y = H * h(i * 3.1 + f * 1.9), l = W * (0.15 + 0.7 * h(i * 7.3 + f)), x = W * (h(i * 5.9 + f * 0.7) * 1.2 - 0.3), z = U * (0.003 + 0.022 * h(i * 2.3 + f)); ctx.fillStyle = i % 4 ? `rgba(255,30,70,${0.6 * bad * h(i + f)})` : `rgba(70,214,255,${0.6 * bad * h(i + f)})`; ctx.fillRect(x, y, l, z); } norm(ctx); }
    if (fall > 0) { add(ctx); blob(ctx, cx, cy, U * 0.08 + fall * Dm * 0.9, '#d8f8ff', fall); norm(ctx); const s = U * 0.1 * fall; ctx.save(); ctx.translate(cx, cy); ctx.rotate(fall * 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(-s, -s, s * 2, s * 2); ctx.restore(); }
    // somewhere dark for the words
    const g = ctx.createLinearGradient(0, H * 0.7, 0, H * 0.84); g.addColorStop(0, 'rgba(1,5,12,0)'); g.addColorStop(1, 'rgba(1,5,12,0.88)'); ctx.fillStyle = g; ctx.fillRect(0, H * 0.7, W, H * 0.3);
  };

  // ---------------------------------------------------------------------
  // SUPERNOVA — a red giant boils, shudders, and falls into a point
  // ---------------------------------------------------------------------
  SC.x_supernova = (ctx, W, H, p, t, c, st) => {
    const U = Math.min(W, H), cx = W / 2, cy = H * 0.46;
    ctx.fillStyle = '#030206'; ctx.fillRect(0, 0, W, H);
    starfield(ctx, W, H, t, 200, 0.7, 5);
    const col = seg(p, 0.55, 0.8), wob = seg(p, 0.35, 0.55);
    const Rs = U * (0.3 + 0.02 * Math.sin(t * 2) + wob * 0.03 * Math.sin(t * 40)) * (1 - E.inCubic(col) * 0.98);
    add(ctx);
    blob(ctx, cx, cy, Rs * 2.6 + 4, col > 0.5 ? '#a8d8ff' : '#ff5a1a', 0.6);
    // matter falling in during the collapse
    if (col > 0) for (let i = 0; i < 50; i++) {
      const a = A.hash(i * 2.9) * TAU, ph = (t * 2 + A.hash(i)) % 1, r = U * 0.6 * (1 - ph) + Rs;
      ctx.strokeStyle = A.rgb('#ffd8a0', 0.6 * col); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.lineTo(cx + Math.cos(a) * (r + 40), cy + Math.sin(a) * (r + 40)); ctx.stroke();
    }
    norm(ctx);
    if (Rs > 1) {
      const hot = col;
      const g = ctx.createRadialGradient(cx - Rs * 0.2, cy - Rs * 0.2, Rs * 0.1, cx, cy, Rs);
      g.addColorStop(0, A.toHex(A.mix('#fff0c0', '#ffffff', hot))); g.addColorStop(0.45, A.toHex(A.mix('#ffb050', '#c8e8ff', hot)));
      g.addColorStop(0.82, A.toHex(A.mix('#e0501c', '#5a9aff', hot))); g.addColorStop(1, A.toHex(A.mix('#6a1406', '#2a2a80', hot)));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, Rs, 0, TAU); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, Rs, 0, TAU); ctx.clip();
      for (let i = 0; i < 70; i++) {
        const lon = A.hash(i * 1.7) * TAU + t * 0.15, lat = (A.hash(i * 2.9) - 0.5) * 2.8, cz = Math.cos(lon) * Math.cos(lat * 0.5);
        if (cz <= 0) continue;
        const x = cx + Math.sin(lon) * Math.cos(lat * 0.5) * Rs, y = cy + Math.sin(lat * 0.5) * Rs, s = Rs * (0.06 + A.hash(i * 4.3) * 0.06) * (0.4 + cz * 0.6);
        if (i % 2) { add(ctx); blob(ctx, x, y, s * 1.6, '#ffe0a0', 0.35 * (1 - hot)); norm(ctx); }
        else blob(ctx, x, y, s * 1.8, '#5a1004', 0.45 * (1 - hot));
      }
      ctx.restore();
      // loops of plasma off the limb
      add(ctx);
      ctx.lineCap = 'round';
      for (let k = 0; k < 5; k++) {
        const a0 = k * 1.3 + t * 0.1, a1 = a0 + 0.22 + 0.08 * Math.sin(k), hgt = 0.1 + 0.06 * Math.sin(t * 0.7 + k);
        for (const [lw, al] of [[0.12, 0.1], [0.06, 0.22], [0.025, 0.35]]) {
          ctx.strokeStyle = A.rgb('#ff6a1a', al * (1 - hot)); ctx.lineWidth = Rs * lw;
          ctx.beginPath(); ctx.moveTo(cx + Math.cos(a0) * Rs * 0.97, cy + Math.sin(a0) * Rs * 0.97); ctx.bezierCurveTo(cx + Math.cos(a0 - 0.1) * Rs * (1 + hgt * 1.3), cy + Math.sin(a0 - 0.1) * Rs * (1 + hgt * 1.3), cx + Math.cos(a1 + 0.1) * Rs * (1 + hgt * 1.3), cy + Math.sin(a1 + 0.1) * Rs * (1 + hgt * 1.3), cx + Math.cos(a1) * Rs * 0.97, cy + Math.sin(a1) * Rs * 0.97); ctx.stroke();
        }
      }
      norm(ctx);
    }
    // the last instant: a point brighter than everything
    const pt = seg(p, 0.8, 1);
    if (pt > 0) {
      add(ctx); blob(ctx, cx, cy, 6 + pt * pt * U * 0.5, '#ffffff', 1);
      ctx.fillStyle = '#ffffff'; K.flare(ctx, cx, cy, 10 + pt * U * 0.5, 0.04, t * 0.5); ctx.fill(); norm(ctx);
    }
  };

  // ---------------------------------------------------------------------
  // FRAGMENTED — the world arrives in strips; a log scrolls; 99%
  // ---------------------------------------------------------------------
  const checker = (ctx, x, y, s) => {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? '#ff00dc' : '#100010'; ctx.fillRect(x + (i * s) / 2, y + (j * s) / 2, s / 2, s / 2); }
  };
  SC.x_fragmented = (ctx, W, H, p, t, c, st, lite, world) => {
    snap(st, world);
    const U = Math.min(W, H), cx = W / 2;
    ctx.fillStyle = '#030807'; ctx.fillRect(0, 0, W, H);
    if (st.snap) {
      const n = 16, hh = H / n, sy = st.snap.height / H;
      for (let i = 0; i < n; i++) {
        const arrive = A.hash(i * 4.1) * 0.6;
        if (p < arrive) { if (A.hash(i * 2 + Math.floor(t * 6)) > 0.6) { ctx.fillStyle = 'rgba(25,227,160,0.08)'; ctx.fillRect(0, i * hh, W, hh); } continue; }
        const jit = A.hash(i * 9 + Math.floor(t * 8)) > 0.72 ? (A.hash(i + Math.floor(t * 8)) - 0.5) * W * 0.14 : 0;
        ctx.drawImage(st.snap, 0, i * hh * sy, st.snap.width, hh * sy, jit, i * hh, W, hh);
        if (jit) { add(ctx); ctx.fillStyle = jit > 0 ? 'rgba(25,227,160,0.25)' : 'rgba(255,61,139,0.25)'; ctx.fillRect(0, i * hh, W, hh); norm(ctx); }
      }
    }
    for (let i = 0; i < 20; i++) {
      if (A.hash(i * 2.2 + Math.floor(t * 3)) > p * 1.3) continue;
      checker(ctx, A.hash(i * 5.5 + Math.floor(t * 2)) * W, A.hash(i * 7.7) * H, U * (0.04 + A.hash(i) * 0.05));
    }
    // the log
    const lines = ['> load aura://fragmented', '  shader.compile ........ ok', '  texture[3] .......... MISSING', '  player.pieces ........ 3/7', '  player.pieces ........ 5/7', '  WARN you arrived before yourself', '  player.pieces ........ 7/7', '  sync .................. 99%'];
    const fs = Math.round(A.clamp(U * 0.022, 11, 20));
    ctx.font = '600 ' + fs + 'px "Space Mono", "Courier New", monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    const nL = Math.min(lines.length, Math.floor(p * lines.length * 1.15) + 1);
    let lw = 0; for (let i = 0; i < nL; i++) lw = Math.max(lw, ctx.measureText(lines[i]).width);
    ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(W * 0.04, H * 0.13, lw + fs * 1.2, nL * fs * 1.45 + fs);
    for (let i = 0; i < nL; i++) { ctx.fillStyle = /MISSING|WARN/.test(lines[i]) ? '#ff3d8b' : '#19e3a0'; ctx.fillText(lines[i], W * 0.04 + fs * 0.6, H * 0.13 + fs * 0.5 + i * fs * 1.45); }
    // the bar that stops at 99
    const pr = Math.min(0.99, E.outCubic(seg(p, 0, 0.6)) * 0.99), done = p > 0.95;
    const bw = U * 0.7, bx = cx - bw / 2, bY = H * 0.66, bh = U * 0.032;
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(bx - 6, bY - 6, bw + 12, bh + 12 + fs * 2.4);
    ctx.strokeStyle = '#19e3a0'; ctx.lineWidth = 2; ctx.strokeRect(bx, bY, bw, bh);
    ctx.fillStyle = '#19e3a0'; ctx.fillRect(bx + 3, bY + 3, (bw - 6) * (done ? 1 : pr), bh - 6);
    ctx.font = '700 ' + Math.round(fs * 1.4) + 'px "Space Mono", "Courier New", monospace'; ctx.textAlign = 'center';
    ctx.fillStyle = done ? '#ffffff' : p > 0.62 && Math.floor(t * 4) % 2 ? '#ff3d8b' : '#19e3a0';
    ctx.fillText(done ? '100%' : Math.round(pr * 100) + '%', cx, bY + bh + 6);
  };

  void vignette;
})();
