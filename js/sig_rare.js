'use strict';
/* Aurafall — hand-built Rare signatures, part one:
   Prismatic, Moonlit, Solaris, Abyssal Tide, Wraith, Hexbloom. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

  // Render the wearer's faces into an offscreen canvas kept in st[key] and wash it with a
  // colour (a fill style, or a function (g, w, h) returning one). Returns
  // { cv, w, h, ox, oy, ww, wh }: draw it at a foot point (fx, fy) with
  // drawImage(cv, 0, 0, w, h, fx + ox, fy + oy, ww, wh). Later signature files reuse it.
  K.faces = (ctx, h, st, wash, key = 'fc') => {
    const fz = h.faces; if (!fz || !fz.length) return st[key] && st[key].w ? st[key] : null;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const f of fz) { const q = f.pts; for (let i = 0; i < q.length; i += 2) { if (q[i] < x0) x0 = q[i]; if (q[i] > x1) x1 = q[i]; if (q[i + 1] < y0) y0 = q[i + 1]; if (q[i + 1] > y1) y1 = q[i + 1]; } }
    x0 -= 0.1; y0 -= 0.1; x1 += 0.1; y1 += 0.1;
    const k = Math.min(40, Math.abs(ctx.getTransform().a) || 22), w = Math.ceil((x1 - x0) * k), hh = Math.ceil((y1 - y0) * k);
    if (w < 3 || hh < 3 || w > 2000 || hh > 2000) return null;
    const o = st[key] || (st[key] = { cv: document.createElement('canvas') });
    const cv = o.cv;
    if (cv.width < w || cv.height < hh) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, hh); }
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, cv.width, cv.height);
    g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); g.lineJoin = 'round'; g.lineWidth = h.lw || 0.05;
    for (const f of fz) { const q = f.pts; g.beginPath(); g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); g.fillStyle = f.fill || '#888'; g.fill(); if (f.stroke) { g.strokeStyle = f.stroke; g.stroke(); } }
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (wash) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = typeof wash === 'function' ? wash(g, w, hh) : wash; g.fillRect(0, 0, w, hh); g.globalCompositeOperation = 'source-over'; }
    o.w = w; o.h = hh; o.ox = x0 - h.x; o.oy = y0 - BY(h.y, h.z); o.ww = x1 - x0; o.wh = y1 - y0;
    return o;
  };

  // =====================================================================
  // PRISMATIC — a glass prism turns slowly above your head. A white beam falls into it from
  // the sky and comes out the other side split into a fan of colour that lands on the ground
  // as a strip of rainbow, sweeping round you as the prism turns. Little glass chips orbit
  // you, each one a single colour. Every so often the prism spins up and throws three fans.
  // =====================================================================
  {
    const PER = 7, PZ = 5.9, PR = 0.85, PH = 1.55, RG = 3.9, DISP = 0.085;
    const SPEC = ['#ff3d4f', '#ff9a2e', '#ffe14a', '#4ee87a', '#3ac8ff', '#4a5cff', '#a84aff'];
    const CHIP = [];
    for (let i = 0; i < 9; i++) CHIP.push({ a: (i / 9) * TAU, r: 2.0 + A.hash(i * 3) * 0.6, z: 1.1 + A.hash(i * 5) * 2.6, c: SPEC[i % 7], sp: 0.35 + A.hash(i * 7) * 0.2, s: 0.16 + A.hash(i * 9) * 0.08 });
    const prismC = (I, h) => [h.x, BY(h.y, h.z + PZ + Math.sin(I.t * 1.3) * 0.12)];
    function fans(I) { const st = I.st, out = [{ a: st.th * 0.9 + 0.6, k: 1 }]; if (st.split > 0.01) for (let j = 1; j < 3; j++) out.push({ a: st.th * 0.9 + 0.6 + (j * TAU) / 3, k: st.split }); return out; }
    function prism(ctx, I, h) {
      const st = I.st, th = st.th, cz = h.z + PZ + Math.sin(I.t * 1.3) * 0.12;
      const V = [];
      for (let k = 0; k < 3; k++) { const a = th + (k * TAU) / 3; V.push([h.x + Math.cos(a) * PR, h.y + Math.sin(a) * PR, a]); }
      const top = V.map((v) => [v[0], BY(v[1], cz + PH / 2)]), bot = V.map((v) => [v[0], BY(v[1], cz - PH / 2)]);
      const [px, py] = [h.x, BY(h.y, cz)];
      K.add(ctx); K.glow(ctx, '#ffffff', px, py, 2.2 + st.split, 0.35 + 0.35 * st.split); K.norm(ctx);
      const sides = [];
      for (let k = 0; k < 3; k++) { const k2 = (k + 1) % 3, n = V[k][2] + TAU / 6; sides.push({ k, k2, vis: Math.sin(n) > 0, n }); }
      // back walls, seen through the glass
      for (const s of sides) if (!s.vis) { K.poly(ctx, [top[s.k], top[s.k2], bot[s.k2], bot[s.k]]); ctx.fillStyle = 'rgba(210,235,255,0.16)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 0.035; ctx.stroke(); }
      for (const s of sides) if (s.vis) {
        const a = top[s.k], b = top[s.k2];
        const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
        for (let i = 0; i < 7; i++) g.addColorStop(i / 6, A.rgb(SPEC[(i + s.k * 2) % 7], 0.5));
        K.poly(ctx, [top[s.k], top[s.k2], bot[s.k2], bot[s.k]]); ctx.fillStyle = g; ctx.fill();
        ctx.fillStyle = A.rgb('#ffffff', 0.12 + 0.2 * Math.max(0, Math.cos(s.n - 0.6))); ctx.fill();
        ctx.strokeStyle = 'rgba(90,100,200,0.7)'; ctx.lineWidth = 0.11; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 0.045; ctx.stroke();
      }
      K.poly(ctx, top); ctx.fillStyle = 'rgba(225,235,255,0.55)'; ctx.fill(); ctx.strokeStyle = 'rgba(90,100,200,0.7)'; ctx.lineWidth = 0.11; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.045; ctx.stroke();
      // a glint that runs down the nearest edge
      let best = 0; for (let k = 1; k < 3; k++) if (Math.sin(V[k][2]) > Math.sin(V[best][2])) best = k;
      const u = (I.t * 0.7) % 1, gx = top[best][0], gy = top[best][1] + (bot[best][1] - top[best][1]) * u;
      K.add(ctx); ctx.fillStyle = '#ffffff'; K.flare(ctx, gx, gy, 0.45, 0.14, 0); ctx.fill(); K.glow(ctx, '#ffffff', gx, gy, 0.5, 0.8); K.norm(ctx);
    }
    function beamIn(ctx, I, h) {
      const [px, py] = prismC(I, h), sx = px - 6.5, sy = py - 7;
      const g = ctx.createLinearGradient(sx, sy, px, py); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.85)');
      ctx.strokeStyle = g; ctx.lineCap = 'round'; ctx.lineWidth = 0.16; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(px, py); ctx.stroke();
      K.add(ctx); ctx.lineWidth = 0.5; ctx.globalAlpha = 0.3; ctx.stroke(); ctx.globalAlpha = 1; K.norm(ctx); ctx.lineCap = 'butt';
    }
    function fanDraw(ctx, I, h, front) {
      const [px, py] = prismC(I, h);
      for (const f of fans(I)) {
        if ((Math.sin(f.a) > 0) !== front) continue;
        for (let i = 0; i < 7; i++) {
          const a = f.a + (i - 3) * DISP, gx = h.x + Math.cos(a) * RG, gy = BY(h.y + Math.sin(a) * RG, h.z);
          const dx = gx - px, dy = gy - py, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = 0.15;
          ctx.fillStyle = A.rgb(SPEC[i], 0.42 * f.k);
          ctx.beginPath(); ctx.moveTo(px + nx * 0.02, py + ny * 0.02); ctx.lineTo(gx + nx * w, gy + ny * w); ctx.lineTo(gx - nx * w, gy - ny * w); ctx.lineTo(px - nx * 0.02, py - ny * 0.02); ctx.fill();
        }
      }
    }
    function chips(ctx, I, h, front) {
      const t = I.t;
      for (let i = 0; i < CHIP.length; i++) {
        const c = CHIP[i], a = c.a + t * c.sp; if ((Math.sin(a) > 0) !== front) continue;
        const x = h.x + Math.cos(a) * c.r, y = BY(h.y + Math.sin(a) * c.r * 0.9, h.z + c.z + Math.sin(t * 1.7 + i) * 0.2), s = c.s * 1.6, r = t * 1.5 + i;
        ctx.beginPath(); for (let k = 0; k < 3; k++) { const q = r + (k * TAU) / 3; k ? ctx.lineTo(x + Math.cos(q) * s, y + Math.sin(q) * s * 0.8) : ctx.moveTo(x + Math.cos(q) * s, y + Math.sin(q) * s * 0.8); } ctx.closePath();
        ctx.fillStyle = A.rgb(c.c, 0.75); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.03; ctx.stroke();
        const gl = Math.max(0, Math.sin(t * 2.3 + i * 1.9)); if (gl > 0.85) { K.add(ctx); ctx.fillStyle = '#ffffff'; K.flare(ctx, x, y, 0.45 * (gl - 0.85) / 0.15, 0.15, 0); ctx.fill(); K.norm(ctx); }
      }
    }
    SIG.prismatic = {
      plateZ: 8.1,
      view: { k: 0.5, y: -3.2 },
      init(I, st) { st.th = 0; st.ct = 0; st.split = 0; st.spin = 0; },
      tint() { return { c: [235, 240, 255], k: 0.15, e: 0.12 }; },
      light(I) { return { r: 8, c: A.toHex(A.hslRgb((I.t * 50) % 360, 85, 68)), f: 0.5 + 0.2 * I.st.split }; },
      update(I, dt) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        const on = st.ct > PER - 1.6 ? 1 : 0;
        st.split += (on - st.split) * Math.min(1, dt * 5);
        st.spin += (on * 3 - st.spin) * Math.min(1, dt * 3);
        st.th += dt * (0.45 + st.spin);
      },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // a faint full rainbow ring under everything, then the bright landing strips
        const r0 = RG - 0.49, r1 = RG + 0.42, rg = ctx.createRadialGradient(0, 0, r0, 0, 0, r1);
        for (let i = 0; i < 7; i++) { rg.addColorStop(i / 7, A.rgb(SPEC[i], 0.24)); rg.addColorStop((i + 1) / 7 - 0.001, A.rgb(SPEC[i], 0.24)); }
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, r1, 0, TAU); ctx.arc(0, 0, r0, 0, TAU, true); ctx.fill();
        for (const f of fans(I)) {
          for (let i = 0; i < 7; i++) {
            const a = f.a + (i - 3) * DISP;
            ctx.fillStyle = A.rgb(SPEC[i], 0.6 * f.k); ctx.beginPath(); ctx.arc(0, 0, RG + 0.75, a - DISP / 2, a + DISP / 2); ctx.arc(0, 0, RG - 0.75, a + DISP / 2, a - DISP / 2, true); ctx.closePath(); ctx.fill();
          }
          K.add(ctx); K.glow(ctx, '#ffffff', Math.cos(f.a) * RG, Math.sin(f.a) * RG, 1.4, 0.5 * f.k); K.norm(ctx);
          for (let j = 0; j < 4; j++) { const a = f.a + (A.hash(j * 3 + Math.floor(t * 3)) - 0.5) * 0.6, r = RG + (A.hash(j * 7 + Math.floor(t * 3)) - 0.5) * 1.2; ctx.fillStyle = '#ffffff'; ctx.globalAlpha = f.k * (0.5 + 0.5 * Math.sin(t * 9 + j)); K.flare(ctx, Math.cos(a) * r, Math.sin(a) * r, 0.35, 0.16, 0); ctx.fill(); }
          ctx.globalAlpha = 1;
        }
        ctx.restore();
      },
      back(ctx, I, h) { beamIn(ctx, I, h); fanDraw(ctx, I, h, false); chips(ctx, I, h, false); },
      front(ctx, I, h) { fanDraw(ctx, I, h, true); chips(ctx, I, h, true); prism(ctx, I, h); },
    };
  }

  // =====================================================================
  // MOONLIT — a small moon hangs over your shoulder, slowly waxing to full and waning back.
  // Its light falls on you as a pale beam and pools on the ground, where moonflowers open
  // wider the fuller it gets. Pale moths flutter in the beam; at full moon they gather close.
  // =====================================================================
  {
    const CYC = 16, MX = 2.3, MY = -1.2, MZ = 9.4, MR = 1.3;
    const FLW = [];
    for (let i = 0; i < 10; i++) FLW.push({ a: (i / 10) * TAU + A.hash(i) * 0.4, r: 2.3 + A.hash(i * 3) * 0.7, h: 0.45 + A.hash(i * 5) * 0.25, s: 0.3 + A.hash(i * 7) * 0.1 });
    const MOTH = [];
    for (let i = 0; i < 6; i++) MOTH.push({ ph: i * 1.7, sp: 0.5 + A.hash(i * 11) * 0.4, r: 1.4 + A.hash(i * 13) * 0.8, z: 2.6 + A.hash(i * 17) * 2.6 });
    const moonXY = (h) => [h.x + MX, BY(h.y + MY, h.z + MZ)];
    function moon(ctx, I, h) {
      const st = I.st, [x, y] = moonXY(h), ph = st.ph;
      K.add(ctx); K.glow(ctx, '#c8d4ff', x, y, 3.4 + st.full, 0.32 + 0.3 * ph); K.norm(ctx);
      const g = ctx.createRadialGradient(x - 0.3, y - 0.3, 0.1, x, y, MR);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#e4eaff'); g.addColorStop(1, '#b8c4ee');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, MR, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(150,165,215,0.45)';
      for (const [dx, dy, r] of [[-0.3, -0.2, 0.26], [0.25, 0.15, 0.2], [0.05, -0.5, 0.13], [-0.15, 0.45, 0.16]]) { ctx.beginPath(); ctx.ellipse(x + dx, y + dy, r, r * 0.8, 0.3, 0, TAU); ctx.fill(); }
      // the shadow that sets its phase
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, MR + 0.01, 0, TAU); ctx.clip();
      ctx.fillStyle = 'rgba(22,28,70,0.9)'; ctx.beginPath(); ctx.arc(x + ph * 2.15 * MR, y, MR * 1.04, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(235,240,255,0.55)'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(x, y, MR, 0, TAU); ctx.stroke();
    }
    function beam(ctx, I, h) {
      const st = I.st, [x, y] = moonXY(h), gy = BY(h.y, h.z), L = 0.5 + 0.5 * st.ph;
      const g = ctx.createLinearGradient(x, y, h.x, gy);
      g.addColorStop(0, A.rgb('#aebcff', 0.42 * L)); g.addColorStop(1, A.rgb('#aebcff', 0.16 * L));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 1.0, y); ctx.lineTo(x + 1.0, y); ctx.lineTo(h.x + 2.4, gy); ctx.lineTo(h.x - 2.4, gy); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = A.rgb('#e8eeff', 0.35 * L); ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(x - 1.0, y); ctx.lineTo(h.x - 2.4, gy); ctx.moveTo(x + 1.0, y); ctx.lineTo(h.x + 2.4, gy); ctx.stroke();
      // dust turning in it
      ctx.fillStyle = A.rgb('#ffffff', 0.75 * L);
      for (let i = 0; i < 14; i++) { const u = (I.t * 0.06 + A.hash(i * 5)) % 1, s = A.hash(i * 9) - 0.5; const px = x + (h.x - x) * u + s * (1.5 + u * 3.6), py = y + (gy - y) * u; ctx.globalAlpha = Math.sin(u * Math.PI); ctx.fillRect(px - 0.03, py - 0.03, 0.06, 0.06); }
      ctx.globalAlpha = 1;
    }
    function flower(ctx, x, gy, f, open, t, i) {
      const top = gy - f.h, sw = Math.sin(t * 1.1 + i) * 0.05;
      ctx.strokeStyle = '#3a6a4a'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(x, gy); ctx.quadraticCurveTo(x + 0.08, gy - f.h * 0.5, x + sw, top); ctx.stroke();
      ctx.fillStyle = '#3a6a4a'; ctx.beginPath(); ctx.ellipse(x + 0.1, gy - f.h * 0.35, 0.12, 0.05, -0.5, 0, TAU); ctx.fill();
      const R = f.s * (0.45 + 0.55 * open);
      K.add(ctx); K.glow(ctx, '#e6ecff', x + sw, top, R * 3.2, 0.25 + 0.45 * open); K.norm(ctx);
      ctx.fillStyle = '#f4f6ff'; ctx.strokeStyle = '#8a9ad8'; ctx.lineWidth = 0.035; ctx.beginPath();
      for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU - Math.PI / 2, ex = x + sw + Math.cos(a) * R, ey = top + Math.sin(a) * R * 0.75; ctx.moveTo(x + sw, top); ctx.quadraticCurveTo(x + sw + Math.cos(a - 0.5) * R * 1.1, top + Math.sin(a - 0.5) * R * 0.8, ex, ey); ctx.quadraticCurveTo(x + sw + Math.cos(a + 0.5) * R * 1.1, top + Math.sin(a + 0.5) * R * 0.8, x + sw, top); }
      ctx.stroke(); ctx.fill();
      ctx.fillStyle = '#d8f0a8'; ctx.beginPath(); ctx.arc(x + sw, top, R * 0.22, 0, TAU); ctx.fill();
    }
    function moth(ctx, x, y, t, i, s) {
      const fl = Math.abs(Math.sin(t * 13 + i * 2)), w = 0.32 * s * (0.25 + 0.75 * fl);
      K.add(ctx); K.glow(ctx, '#e8ffd8', x, y, 0.75 * s, 0.4); K.norm(ctx);
      ctx.fillStyle = '#e8f4d8';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - w * 1.1, y - 0.3 * s, x - w, y - 0.05 * s); ctx.quadraticCurveTo(x - w * 0.8, y + 0.08 * s, x, y); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w * 1.1, y - 0.3 * s, x + w, y - 0.05 * s); ctx.quadraticCurveTo(x + w * 0.8, y + 0.08 * s, x, y); ctx.fill();
      ctx.fillStyle = '#c8e0b0';
      ctx.beginPath(); ctx.moveTo(x, y + 0.02); ctx.quadraticCurveTo(x - w * 0.7, y + 0.28 * s, x - w * 0.3, y + 0.3 * s); ctx.lineTo(x, y + 0.08); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, y + 0.02); ctx.quadraticCurveTo(x + w * 0.7, y + 0.28 * s, x + w * 0.3, y + 0.3 * s); ctx.lineTo(x, y + 0.08); ctx.fill();
      ctx.fillStyle = '#8a9aff'; ctx.beginPath(); ctx.arc(x - w * 0.55, y - 0.08 * s, 0.035 * s, 0, TAU); ctx.arc(x + w * 0.55, y - 0.08 * s, 0.035 * s, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f8fff0'; ctx.fillRect(x - 0.025, y - 0.08 * s, 0.05, 0.2 * s);
    }
    function moths(ctx, I, h, front) {
      const t = I.t, g = I.st.full;
      for (let i = 0; i < MOTH.length; i++) {
        const m = MOTH[i], a = t * m.sp + m.ph, r = m.r * (1 - 0.45 * g) + Math.sin(t * 0.7 + m.ph) * 0.3;
        if ((Math.sin(a) > 0) !== front) continue;
        const z = m.z + g * 1.4 + Math.sin(t * 1.9 + m.ph) * 0.35;
        moth(ctx, h.x + Math.cos(a) * r + MX * g * 0.25, BY(h.y + Math.sin(a) * r * 0.8, h.z + z), t, i, 2.1);
      }
    }
    function flowers(ctx, I, h, front) {
      for (let i = 0; i < FLW.length; i++) { const f = FLW[i]; if ((Math.sin(f.a) > 0) !== front) continue; flower(ctx, h.x + Math.cos(f.a) * f.r, BY(h.y + Math.sin(f.a) * f.r * 0.85, h.z), f, I.st.ph, I.t, i); }
    }
    SIG.moonlit = {
      plateZ: 6.6,
      view: { k: 0.46, y: -4 },
      init(I, st) { st.c = 6.2; st.ph = 1; st.full = 0; },
      tint() { return { c: [205, 215, 255], k: 0.25, e: 0.12 }; },
      light(I) { return { r: 9, c: '#c8d4ff', f: 0.4 + 0.25 * I.st.ph }; },
      update(I, dt) {
        const st = I.st;
        st.c = (st.c + dt) % CYC;
        // wax 0-6, full 6-10, wane 10-16 (never thinner than a fat crescent)
        const c = st.c, lo = 0.42;
        st.ph = c < 6 ? lo + (1 - lo) * K.ease(c / 6) : c < 10 ? 1 : 1 - (1 - lo) * K.ease((c - 10) / 6);
        st.full += ((c > 6 && c < 10 ? 1 : 0) - st.full) * Math.min(1, dt * 2);
      },
      ground(ctx, I, h) {
        const st = I.st, L = 0.5 + 0.5 * st.ph;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 3.4);
        g.addColorStop(0, A.rgb('#b8c6ff', 0.55 * L)); g.addColorStop(0.75, A.rgb('#9aaaf0', 0.32 * L)); g.addColorStop(1, 'rgba(150,165,240,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, TAU); ctx.fill();
        ctx.strokeStyle = A.rgb('#6a7ad8', 0.45 * L); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(0, 0, 2.35, 0, TAU); ctx.stroke();
        ctx.restore();
      },
      back(ctx, I, h) { beam(ctx, I, h); moon(ctx, I, h); flowers(ctx, I, h, false); moths(ctx, I, h, false); },
      front(ctx, I, h) { flowers(ctx, I, h, true); moths(ctx, I, h, true); },
    };
  }

  // =====================================================================
  // SOLARIS — the sun is always just coming up behind you. It sits on a hazy horizon with low
  // hills in front of it, throwing long rays into the sky, and your shadow stretches out
  // long in front of you the way it only does at dawn. Birds cross it; dew glitters on the
  // ground. Every so often it crests properly and the first light sweeps out past you.
  // =====================================================================
  {
    const PER = 9, SY = -3.1, SR = 2.6;
    const DEW = [];
    for (let i = 0; i < 16; i++) DEW.push({ a: A.hash(i * 3) * TAU, r: 1.4 + A.hash(i * 5) * 2.9, ph: A.hash(i * 7) * 6 });
    function sky(ctx, I, h) {
      const st = I.st, t = I.t, cx = h.x, Hy = BY(h.y + SY, h.z), sy = Hy + SR * 0.3 - st.rise * SR, cr = st.crest;
      // warm sky behind
      const sg = ctx.createRadialGradient(cx, Hy, 0, cx, Hy, 7.5);
      sg.addColorStop(0, A.rgb('#ffd88a', 0.55 + 0.2 * cr)); sg.addColorStop(0.5, 'rgba(255,150,90,0.25)'); sg.addColorStop(1, 'rgba(255,120,80,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, Hy, 7.5, Math.PI, TAU); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.rect(cx - 12, Hy - 14, 24, 14); ctx.clip();
      // rays
      const N = 13, len = 6.4 + cr * 2.4;
      for (let i = 0; i < N; i++) {
        const a = -Math.PI + ((i + 0.5) / N) * Math.PI + Math.sin(t * 0.3 + i) * 0.03, w = 0.085, L = len * (0.8 + 0.25 * Math.sin(t * 0.8 + i * 1.7));
        const g = ctx.createLinearGradient(cx, sy, cx + Math.cos(a) * L, sy + Math.sin(a) * L);
        g.addColorStop(0, A.rgb('#ffe890', 0.7 + 0.2 * cr)); g.addColorStop(0.6, 'rgba(255,200,110,0.3)'); g.addColorStop(1, 'rgba(255,200,110,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx, sy); ctx.lineTo(cx + Math.cos(a - w) * L, sy + Math.sin(a - w) * L); ctx.lineTo(cx + Math.cos(a + w) * L, sy + Math.sin(a + w) * L); ctx.closePath(); ctx.fill();
      }
      // the sun itself
      K.add(ctx); K.glow(ctx, '#ffcf4a', cx, sy, SR * 2.4, 0.5 + 0.3 * cr); K.norm(ctx);
      const g = ctx.createRadialGradient(cx, sy - SR * 0.2, SR * 0.1, cx, sy, SR);
      g.addColorStop(0, '#fffbe6'); g.addColorStop(0.55, '#ffd858'); g.addColorStop(1, '#ff9a2a');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, sy, SR, 0, TAU); ctx.fill();
      ctx.restore();
      // low hills across its foot, fading out at the sides
      const hg = ctx.createLinearGradient(cx - 6, 0, cx + 6, 0);
      hg.addColorStop(0, 'rgba(120,60,80,0)'); hg.addColorStop(0.2, 'rgba(120,60,80,0.72)'); hg.addColorStop(0.8, 'rgba(120,60,80,0.72)'); hg.addColorStop(1, 'rgba(120,60,80,0)');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.moveTo(cx - 6, Hy + 0.2);
      for (let i = 0; i <= 24; i++) { const x = cx - 6 + i * 0.5; ctx.lineTo(x, Hy - 0.25 - 0.22 * Math.sin(i * 0.7 + 1) - 0.12 * Math.sin(i * 1.9)); }
      ctx.lineTo(cx + 6, Hy + 0.2); ctx.closePath(); ctx.fill();
      // haze along the horizon
      ctx.save(); ctx.translate(cx, Hy); ctx.scale(1, 0.14);
      const mg = ctx.createRadialGradient(0, 0, 0, 0, 0, 6.2);
      mg.addColorStop(0, 'rgba(255,226,170,0.85)'); mg.addColorStop(1, 'rgba(255,190,130,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(0, 0, 6.2, 0, TAU); ctx.fill(); ctx.restore();
      // birds
      ctx.strokeStyle = '#5a2a3a'; ctx.lineWidth = 0.06; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const u = ((t / 9 + i * 0.33) % 1), bx = cx - 6 + u * 12, by = Hy - 2.6 - i * 0.75 + Math.sin(t * 1.3 + i * 2) * 0.2, f = Math.sin(t * 7 + i * 2) * 0.16, s = 0.3 - i * 0.04;
        ctx.globalAlpha = Math.sin(u * Math.PI); ctx.beginPath(); ctx.moveTo(bx - s, by - f); ctx.quadraticCurveTo(bx - s * 0.4, by - s * 0.3, bx, by); ctx.quadraticCurveTo(bx + s * 0.4, by - s * 0.3, bx + s, by - f); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.lineCap = 'butt';
    }
    SIG.solaris = {
      plateZ: 10.6,
      view: { k: 0.46, y: -4.2 },
      init(I, st) { st.ct = 0; st.rise = 0.55; st.crest = 0; st.sweep = -1; },
      tint() { return { c: [255, 196, 120], k: 0.2, e: 0.12 }; },
      light(I) { return { r: 10, c: '#ffcf4a', f: 0.55 + 0.2 * I.st.crest }; },
      update(I, dt) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.sweep = 0; }
        st.crest = K.pulse(st.ct, PER, 2.6);
        st.rise = 0.55 + 0.06 * Math.sin(I.t * 0.5) + 0.35 * st.crest;
        if (st.sweep >= 0) { st.sweep += dt; if (st.sweep > 2.2) st.sweep = -1; }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, Lk = 1.55 - st.rise * 0.55;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, -1, 0, 0, -1, 5.2);
        g.addColorStop(0, 'rgba(255,214,140,0.42)'); g.addColorStop(1, 'rgba(255,190,120,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -1, 5.2, 0, TAU); ctx.fill();
        // the long dawn shadow, thrown toward you
        const sh = ctx.createLinearGradient(0, 0, 0, 4.8 * Lk);
        sh.addColorStop(0, 'rgba(70,30,50,0.42)'); sh.addColorStop(1, 'rgba(70,30,50,0.12)');
        ctx.fillStyle = sh; ctx.beginPath();
        ctx.rect(-0.45, 0, 0.4, 2.2 * Lk); ctx.rect(0.05, 0, 0.4, 2.2 * Lk);
        ctx.rect(-0.8, 2.1 * Lk, 1.6, 1.7 * Lk); ctx.rect(-1.2, 2.2 * Lk, 0.38, 1.6 * Lk); ctx.rect(0.82, 2.2 * Lk, 0.38, 1.6 * Lk);
        ctx.ellipse(0, 4.25 * Lk, 0.5, 0.5 * Lk, 0, 0, TAU);
        ctx.fill();
        // first light sweeping out
        if (st.sweep >= 0) { const e = st.sweep / 2.2; ctx.strokeStyle = A.rgb('#fff0b0', 0.7 * (1 - e)); ctx.lineWidth = 0.4 * (1 - e) + 0.05; ctx.beginPath(); ctx.arc(0, SY, 1 + e * 9, 0.15, Math.PI - 0.15); ctx.stroke(); }
        // dew
        for (let i = 0; i < DEW.length; i++) {
          const d = DEW[i], k = Math.max(0, Math.sin(t * 1.6 + d.ph)); if (k < 0.55) continue;
          ctx.fillStyle = A.rgb('#fff6d0', (k - 0.55) * 2.2); K.flare(ctx, Math.cos(d.a) * d.r, Math.sin(d.a) * d.r, 0.4, 0.14, 0); ctx.fill();
        }
        ctx.restore();
      },
      back(ctx, I, h) { sky(ctx, I, h); },
    };
  }

  // =====================================================================
  // ABYSSAL TIDE — you stand in a column of deep water that holds its shape around you, dark
  // at the bottom and lit from the surface above your head. Kelp sways inside it, bubbles
  // climb to the top, rings of pressure slide down it, and an anglerfish circles outside
  // with its lure lit. Every so often the pressure squeezes in and lets go in a rush of bubbles.
  // =====================================================================
  {
    const PER = 8, CR = 2.3, CH = 5.8;
    const KELP = [];
    for (let i = 0; i < 6; i++) KELP.push({ a: (i / 6) * TAU + 0.4, r: 1.55 + A.hash(i * 3) * 0.35, h: 2.4 + A.hash(i * 5) * 1.8, ph: A.hash(i * 7) * 6 });
    const rad = (I) => CR * (1 - 0.16 * I.st.pr);
    function silhouette(ctx, h, R) {
      const yb = BY(h.y, h.z), yt = BY(h.y, h.z + CH), ry = R * S;
      ctx.beginPath(); ctx.moveTo(h.x - R, yt); ctx.ellipse(h.x, yt, R, ry, 0, Math.PI, TAU); ctx.lineTo(h.x + R, yb); ctx.ellipse(h.x, yb, R, ry, 0, 0, Math.PI); ctx.closePath();
    }
    function kelp(ctx, I, h, front) {
      const t = I.t, R = rad(I) / CR;
      for (let i = 0; i < KELP.length; i++) {
        const k = KELP[i]; if ((Math.sin(k.a) > 0) !== front) continue;
        const x0 = h.x + Math.cos(k.a) * k.r * R, y0 = h.y + Math.sin(k.a) * k.r * R * 0.9;
        ctx.strokeStyle = '#1a6a52'; ctx.lineWidth = 0.14; ctx.lineCap = 'round'; ctx.beginPath();
        for (let j = 0; j <= 10; j++) { const u = j / 10, x = x0 + Math.sin(t * 1.2 + k.ph + u * 3) * 0.25 * u; j ? ctx.lineTo(x, BY(y0, h.z + u * k.h)) : ctx.moveTo(x, BY(y0, h.z)); }
        ctx.stroke(); ctx.strokeStyle = '#2a9a72'; ctx.lineWidth = 0.05; ctx.stroke(); ctx.lineCap = 'butt';
        ctx.fillStyle = '#2a8a66';
        for (let j = 2; j <= 9; j += 2) { const u = j / 10, x = x0 + Math.sin(t * 1.2 + k.ph + u * 3) * 0.25 * u, y = BY(y0, h.z + u * k.h), s = j % 4 ? 1 : -1; ctx.beginPath(); ctx.ellipse(x + s * 0.16, y, 0.2, 0.07, s * -0.5, 0, TAU); ctx.fill(); }
      }
    }
    function angler(ctx, x, y, dir, t) {
      ctx.save(); ctx.translate(x, y); ctx.scale(dir * 1.6, 1.6);
      // lure first so the stalk sits over it
      const lx = 0.62 + Math.sin(t * 2) * 0.05, ly = -0.95 + Math.cos(t * 2.3) * 0.06;
      K.add(ctx); K.glow(ctx, '#7ff0ff', lx, ly, 1.1, 0.85); K.norm(ctx);
      ctx.strokeStyle = '#0e2440'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(0.05, -0.42); ctx.quadraticCurveTo(0.25, -1.15, lx, ly); ctx.stroke();
      ctx.fillStyle = '#e8ffff'; ctx.beginPath(); ctx.arc(lx, ly, 0.08, 0, TAU); ctx.fill();
      // tail
      ctx.fillStyle = '#0c1c34'; ctx.beginPath(); ctx.moveTo(-0.6, 0); ctx.lineTo(-1.05, -0.32 + Math.sin(t * 6) * 0.06); ctx.lineTo(-1.0, 0.34 + Math.sin(t * 6) * 0.06); ctx.closePath(); ctx.fill();
      // body
      const g = ctx.createLinearGradient(0, -0.5, 0, 0.5); g.addColorStop(0, '#20385a'); g.addColorStop(1, '#08142a');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-0.7, 0); ctx.quadraticCurveTo(-0.5, -0.55, 0.15, -0.5); ctx.quadraticCurveTo(0.6, -0.45, 0.72, -0.1); ctx.lineTo(0.3, 0.05); ctx.lineTo(0.72, 0.18); ctx.quadraticCurveTo(0.5, 0.52, 0.05, 0.48); ctx.quadraticCurveTo(-0.5, 0.42, -0.7, 0); ctx.fill();
      // teeth in the open jaw
      ctx.fillStyle = '#eaf6ff'; ctx.beginPath();
      for (let i = 0; i < 4; i++) { const u = 0.36 + i * 0.1; ctx.moveTo(u, -0.08 + i * -0.02); ctx.lineTo(u + 0.04, 0.06); ctx.lineTo(u + 0.08, -0.1 + i * -0.02); ctx.moveTo(u, 0.14 + i * 0.01); ctx.lineTo(u + 0.04, 0.04); ctx.lineTo(u + 0.08, 0.16 + i * 0.01); }
      ctx.fill();
      // fin, eye
      ctx.fillStyle = '#16304e'; ctx.beginPath(); ctx.moveTo(-0.15, 0.1); ctx.lineTo(-0.45, 0.42); ctx.lineTo(-0.05, 0.3); ctx.fill();
      ctx.fillStyle = '#bff8ff'; ctx.beginPath(); ctx.arc(0.28, -0.22, 0.07, 0, TAU); ctx.fill();
      ctx.restore();
    }
    function fish(ctx, I, h, front) {
      const a = I.st.fa; if ((Math.sin(a) > 0) !== front) return;
      const r = 3.5, x = h.x + Math.cos(a) * r, y = BY(h.y + Math.sin(a) * r * 0.85, h.z + 2.4 + Math.sin(I.t * 0.9) * 0.4);
      angler(ctx, x, y, -Math.sin(a) >= 0 ? 1 : -1, I.t);
    }
    function bubUpd(p, dt, I, host) { p.oz += p.vz * dt; p.x = host.x + p.ox + Math.sin(p.age * 5 + p.sw) * 0.08; p.y = host.y + p.oy; p.z = host.z + p.oz; if (p.oz > CH - 0.1) p.life = 0; }
    function bubDraw(ctx, p, bx, by, a) { ctx.strokeStyle = A.rgb('#c8f8ff', 0.8 * a); ctx.lineWidth = 0.035; ctx.beginPath(); ctx.arc(bx, by, p.r, 0, TAU); ctx.stroke(); ctx.fillStyle = A.rgb('#ffffff', 0.8 * a); ctx.fillRect(bx - p.r * 0.45, by - p.r * 0.55, p.r * 0.3, p.r * 0.3); }
    function bubble(I, h, fast) {
      const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * rad(I) * 0.9;
      I.add({ x: h.x, y: h.y, z: h.z, ox: Math.cos(a) * r, oy: Math.sin(a) * r * 0.9, oz: fast ? Math.random() * 2 : 0.1, vz: fast ? A.rnd(4, 7) : A.rnd(1, 2), r: A.rnd(0.06, fast ? 0.2 : 0.14), life: 6, upd: bubUpd, draw: bubDraw });
    }
    SIG.abyssaltide = {
      plateZ: 9.4,
      view: { k: 0.46, y: -3.6 },
      init(I, st) { st.ct = 0; st.pr = 0; st.fa = 0.4; st.bs = 0; st.rel = 0; },
      tint() { return { c: [40, 110, 200], k: 0.35, e: 0.06 }; },
      light() { return { r: 9, c: '#1a8aff', f: 0.6 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        const c = st.ct, was = st.pr;
        st.pr = c < 0.7 ? K.ease(c / 0.7) : c < 1.6 ? 1 : c < 2 ? 1 - K.ease((c - 1.6) / 0.4) : 0;
        if (was > 0.9 && st.pr < 0.9) { for (let i = 0; i < 22; i++) bubble(I, h, true); st.rel = 1; }
        st.rel = Math.max(0, st.rel - dt * 1.2);
        st.fa += dt * 0.5;
        st.bs += dt * 7; while (st.bs > 1) { st.bs -= 1; bubble(I, h, false); }
      },
      ground(ctx, I, h) {
        const t = I.t, R = rad(I);
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R + 0.6);
        g.addColorStop(0, 'rgba(4,16,60,0.8)'); g.addColorStop(0.8, 'rgba(10,40,120,0.6)'); g.addColorStop(1, 'rgba(10,40,120,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R + 0.6, 0, TAU); ctx.fill();
        // caustics on the floor
        ctx.strokeStyle = 'rgba(140,230,255,0.4)'; ctx.lineWidth = 0.05;
        for (let i = 0; i < 4; i++) { ctx.beginPath(); for (let j = 0; j <= 20; j++) { const a = (j / 20) * TAU, r = (0.5 + i * 0.45) + Math.sin(a * 3 + t * 1.3 + i * 2) * 0.18 + Math.sin(a * 5 - t + i) * 0.1; j ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.stroke(); }
        ctx.restore();
      },
      back(ctx, I, h) {
        const t = I.t, R = rad(I), st = I.st, yt = BY(h.y, h.z + CH), yb = BY(h.y, h.z);
        fish(ctx, I, h, false);
        silhouette(ctx, h, R);
        const g = ctx.createLinearGradient(0, yt - R * S, 0, yb + R * S);
        g.addColorStop(0, 'rgba(70,180,255,0.42)'); g.addColorStop(0.5, 'rgba(20,80,200,0.45)'); g.addColorStop(1, 'rgba(5,20,90,0.62)');
        ctx.fillStyle = g; ctx.fill();
        // light shafts from the surface
        ctx.save(); silhouette(ctx, h, R); ctx.clip(); K.add(ctx);
        for (let i = 0; i < 4; i++) { const x = h.x - R + ((i * 0.31 + t * 0.05) % 1) * 2 * R; ctx.fillStyle = 'rgba(140,220,255,0.12)'; ctx.beginPath(); ctx.moveTo(x - 0.2, yt); ctx.lineTo(x + 0.25, yt); ctx.lineTo(x + 1.2, yb); ctx.lineTo(x + 0.4, yb); ctx.fill(); }
        K.norm(ctx); ctx.restore();
        ctx.strokeStyle = 'rgba(140,230,255,0.35)'; ctx.lineWidth = 0.05;
        for (let i = 0; i < 4; i++) { const z = CH * (1 - ((t * 0.22 + i / 4) % 1)); ctx.beginPath(); ctx.ellipse(h.x, BY(h.y, h.z + z), R, R * S, 0, Math.PI, TAU); ctx.stroke(); }
        kelp(ctx, I, h, false);
        if (st.rel > 0) { ctx.strokeStyle = A.rgb('#e8ffff', st.rel); ctx.lineWidth = 0.08; ctx.beginPath(); ctx.ellipse(h.x, yt, R + (1 - st.rel) * 2.5, (R + (1 - st.rel) * 2.5) * S, 0, 0, TAU); ctx.stroke(); }
      },
      front(ctx, I, h) {
        const t = I.t, R = rad(I), yt = BY(h.y, h.z + CH), yb = BY(h.y, h.z);
        kelp(ctx, I, h, true);
        silhouette(ctx, h, R); ctx.fillStyle = 'rgba(30,110,220,0.12)'; ctx.fill();
        ctx.strokeStyle = 'rgba(170,240,255,0.55)'; ctx.lineWidth = 0.05;
        for (let i = 0; i < 4; i++) { const z = CH * (1 - ((t * 0.22 + i / 4) % 1)); ctx.globalAlpha = Math.sin((z / CH) * Math.PI); ctx.beginPath(); ctx.ellipse(h.x, BY(h.y, h.z + z), R, R * S, 0, 0, Math.PI); ctx.stroke(); }
        ctx.globalAlpha = 1;
        const eg = ctx.createLinearGradient(0, yt, 0, yb); eg.addColorStop(0, 'rgba(200,250,255,0.85)'); eg.addColorStop(1, 'rgba(120,200,255,0.25)');
        ctx.strokeStyle = eg; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(h.x - R, yt); ctx.lineTo(h.x - R, yb); ctx.moveTo(h.x + R, yt); ctx.lineTo(h.x + R, yb); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(h.x, yb, R, R * S, 0, 0, Math.PI); ctx.strokeStyle = 'rgba(120,200,255,0.4)'; ctx.stroke();
        // the surface over your head
        ctx.fillStyle = 'rgba(130,225,255,0.32)'; ctx.beginPath(); ctx.ellipse(h.x, yt, R, R * S, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(230,252,255,0.9)'; ctx.lineWidth = 0.06; ctx.stroke();
        ctx.strokeStyle = 'rgba(230,252,255,0.5)'; ctx.lineWidth = 0.04;
        for (let i = 0; i < 2; i++) { const e = (t * 0.5 + i / 2) % 1; ctx.globalAlpha = 1 - e; ctx.beginPath(); ctx.ellipse(h.x + 0.3, yt, 0.2 + e * (R - 0.4), (0.2 + e * (R - 0.4)) * S, 0, 0, TAU); ctx.stroke(); }
        ctx.globalAlpha = 1;
        fish(ctx, I, h, true);
      },
    };
  }

  // =====================================================================
  // WRAITH — pale copies of you keep lifting out of your body and drifting up and back,
  // thinning and coming apart as they go, so there is always a soul or two leaving.
  // Cold mist curls round your feet, and when you walk your footprints stay behind, each
  // with a small cold flame. Every so often a bigger one tears free and scatters.
  // =====================================================================
  {
    const PER = 8, CYC = 2.7, NS = 3, NSL = 10;
    const wash = (g, w, hh) => { const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, 'rgba(225,244,255,0.96)'); gr.addColorStop(0.5, 'rgba(150,195,235,0.94)'); gr.addColorStop(1, 'rgba(90,130,185,0.9)'); return gr; };
    function soul(ctx, I, h, fc, u, i, big) {
      const t = I.t, side = big ? 0 : [1, -1, 0.35][i % 3], fx = h.x + side * u * 2.1 + Math.sin(u * 4 + i * 2) * 0.3, fy = BY(h.y - u * 1.6, h.z + u * (big ? 6 : 4.2)), sc = 1 + u * (big ? 0.45 : 0.3);
      const a = (u < 0.12 ? u / 0.12 : 1) * Math.pow(1 - u, 1.1) * (big ? 0.95 : 0.85);
      if (a < 0.01) return;
      K.add(ctx); K.glow(ctx, '#9ad8ff', fx, fy - 2.2 * sc, 2.6 * sc, 0.35 * a); K.norm(ctx);
      const sh = fc.h / NSL, dh = (fc.wh * sc) / NSL;
      for (let j = 0; j < NSL; j++) {
        const v = j / NSL, sa = a * (1 - v * u * 1.3); if (sa <= 0.01) continue;
        const dx = Math.sin(t * 3 + j * 0.9 + i) * 0.28 * u * (0.4 + v);
        ctx.globalAlpha = sa;
        ctx.drawImage(fc.cv, 0, j * sh, fc.w, sh, fx + fc.ox * sc + dx, fy + fc.oy * sc + j * dh, fc.ww * sc, dh + 0.01);
      }
      ctx.globalAlpha = 1;
    }
    function wispUpd(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt; p.vy *= 1 - dt; p.vz += (0.4 - p.vz) * dt; }
    function wispDraw(ctx, p, bx, by, a) {
      K.add(ctx); K.glow(ctx, '#bfe6ff', bx, by, 0.6, a * 0.6); K.norm(ctx);
      ctx.fillStyle = A.rgb('#eaf8ff', 0.8 * a); ctx.beginPath(); ctx.moveTo(bx, by - 0.22); ctx.quadraticCurveTo(bx + 0.1, by, bx, by + 0.08); ctx.quadraticCurveTo(bx - 0.1, by, bx, by - 0.22); ctx.fill();
    }
    function flame(ctx, x, y, s, a, t, i) {
      const f = 1 + Math.sin(t * 9 + i * 3) * 0.12;
      K.add(ctx); K.glow(ctx, '#9ad8ff', x, y - 0.15 * s, 0.7 * s, 0.5 * a); K.norm(ctx);
      ctx.fillStyle = A.rgb('#bfe8ff', 0.85 * a); ctx.beginPath(); ctx.moveTo(x, y - 0.5 * s * f); ctx.quadraticCurveTo(x + 0.17 * s, y - 0.12 * s, x, y); ctx.quadraticCurveTo(x - 0.17 * s, y - 0.12 * s, x, y - 0.5 * s * f); ctx.fill();
      ctx.fillStyle = A.rgb('#ffffff', 0.9 * a); ctx.beginPath(); ctx.ellipse(x, y - 0.1 * s, 0.05 * s, 0.1 * s, 0, 0, TAU); ctx.fill();
    }
    SIG.wraith = {
      plateZ: 8.4,
      view: { k: 0.5, y: -3.2 },
      init(I, st) { st.ct = 0; st.big = -1; st.prints = []; st.dist = 0; st.lx = null; st.side = 1; },
      tint() { return { c: [172, 205, 222], k: 0.5, e: 0.18, ol: 1.1 }; },
      light() { return { r: 7, c: '#bfe6ff', f: 0.45 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.big = 0; }
        if (st.big >= 0) {
          st.big += dt / 1.8;
          if (st.big >= 1) {
            st.big = -1;
            for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; I.add({ x: h.x, y: h.y - 1.4, z: h.z + 6.2, vx: Math.cos(a) * 3, vy: Math.sin(a) * 2.4, vz: A.rnd(-0.5, 0.8), life: 2.2, upd: wispUpd, draw: wispDraw, add: 0 }); }
          }
        }
        if (st.lx === null) { st.lx = h.x; st.ly = h.y; }
        const d = Math.hypot(h.x - st.lx, h.y - st.ly); st.lx = h.x; st.ly = h.y;
        if (h.moving > 0.12 && d < 2) {
          st.dist += d;
          if (st.dist > 0.95) { st.dist = 0; st.side = -st.side; const y = h.yaw === undefined ? Math.PI / 2 : h.yaw; st.prints.push({ x: h.x + Math.sin(y) * 0.32 * st.side, y: h.y - Math.cos(y) * 0.32 * st.side, yaw: y, age: 0 }); }
        }
        for (const p of st.prints) p.age += dt;
        st.prints = st.prints.filter((p) => p.age < 4);
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        for (let i = 0; i < 7; i++) {
          const a = t * 0.3 + (i / 7) * TAU, r = 1.2 + Math.sin(t * 0.7 + i * 2) * 0.4, x = Math.cos(a) * r, y = Math.sin(a) * r;
          const g = ctx.createRadialGradient(x, y, 0, x, y, 1.5); g.addColorStop(0, 'rgba(90,120,160,0.32)'); g.addColorStop(0.6, 'rgba(170,205,235,0.25)'); g.addColorStop(1, 'rgba(215,236,250,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 1.4, 0, TAU); ctx.fill();
        }
        ctx.restore();
        for (const p of st.prints) {
          const a = 1 - cl((p.age - 2.6) / 1.4);
          ctx.save(); K.ground(ctx, p.x, p.y, h.z); ctx.rotate(p.yaw - Math.PI / 2);
          K.add(ctx); K.glow(ctx, '#9ad8ff', 0, 0, 0.7, 0.5 * a); K.norm(ctx);
          ctx.fillStyle = A.rgb('#d8f2ff', 0.7 * a); ctx.beginPath(); ctx.ellipse(0, 0.08, 0.15, 0.26, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -0.28, 0.12, 0.1, 0, 0, TAU); ctx.fill();
          ctx.restore();
        }
      },
      back(ctx, I, h) {
        const st = I.st, t = I.t;
        for (const p of st.prints) if (p.y < h.y && p.age < 3) flame(ctx, p.x, BY(p.y, h.z), 0.9, 1 - cl((p.age - 2.2) / 0.8), t, p.x * 7);
        const fc = K.faces(ctx, h, st, wash, 'soul'); if (!fc) return;
        for (let i = 0; i < NS; i++) soul(ctx, I, h, fc, ((t / CYC) + i / NS) % 1, i, false);
        if (st.big >= 0) soul(ctx, I, h, fc, st.big, 7, true);
      },
      front(ctx, I, h) {
        const st = I.st, t = I.t;
        for (const p of st.prints) if (p.y >= h.y && p.age < 3) flame(ctx, p.x, BY(p.y, h.z), 0.9, 1 - cl((p.age - 2.2) / 0.8), t, p.x * 7);
      },
    };
  }

  // =====================================================================
  // HEXBLOOM — a hexagram is drawn on the ground round you in violet, and flowers have grown
  // all along its lines, bigger lilies at its six points. Lit candles with violet flames
  // float slowly round you. Every so often the hex lights up along its lines and every
  // flower opens wide, throwing petals into the air.
  // =====================================================================
  {
    const PER = 7, HR = 3.3;
    const FL = [];
    // six star points, then three flowers along each edge of the two triangles
    for (let k = 0; k < 6; k++) FL.push({ p: k, u: 0, big: 1 });
    for (const tri of [[0, 2, 4], [1, 3, 5]]) for (let e = 0; e < 3; e++) for (const u of [0.25, 0.5, 0.75]) FL.push({ p: tri[e], q: tri[(e + 1) % 3], u, big: 0 });
    FL.forEach((f, i) => { f.ph = A.hash(i * 3) * 6; f.h = f.big ? 0.7 : 0.36 + A.hash(i * 5) * 0.2; f.s = f.big ? 0.44 : 0.23 + A.hash(i * 7) * 0.06; f.c = A.hash(i * 9) > 0.5 ? '#d27aff' : '#b04aff'; });
    const ptAt = (rot, k) => { const a = rot + (k * TAU) / 6 - Math.PI / 2; return [Math.cos(a) * HR, Math.sin(a) * HR]; };
    function flPos(rot, f) { const a = ptAt(rot, f.p); if (f.big) return a; const b = ptAt(rot, f.q); return [a[0] + (b[0] - a[0]) * f.u, a[1] + (b[1] - a[1]) * f.u]; }
    function flower(ctx, x, gy, f, open, t, i) {
      const sw = Math.sin(t * 1.3 + f.ph) * 0.05, top = gy - f.h;
      ctx.strokeStyle = '#3a5a3a'; ctx.lineWidth = 0.045; ctx.beginPath(); ctx.moveTo(x, gy); ctx.quadraticCurveTo(x - 0.06, gy - f.h * 0.5, x + sw, top); ctx.stroke();
      const R = f.s * (0.5 + 0.5 * open), n = f.big ? 6 : 5;
      ctx.fillStyle = f.c; ctx.beginPath();
      for (let k = 0; k < n; k++) { const a = (k / n) * TAU + f.ph, ex = x + sw + Math.cos(a) * R, ey = top + Math.sin(a) * R * 0.7; ctx.moveTo(x + sw, top); ctx.quadraticCurveTo(x + sw + Math.cos(a - 0.6) * R, top + Math.sin(a - 0.6) * R * 0.7, ex, ey); ctx.quadraticCurveTo(x + sw + Math.cos(a + 0.6) * R, top + Math.sin(a + 0.6) * R * 0.7, x + sw, top); }
      ctx.fill();
      ctx.fillStyle = 'rgba(255,220,255,0.55)'; ctx.beginPath();
      for (let k = 0; k < n; k++) { const a = (k / n) * TAU + f.ph; ctx.moveTo(x + sw, top); ctx.lineTo(x + sw + Math.cos(a) * R * 0.75, top + Math.sin(a) * R * 0.52); ctx.lineTo(x + sw + Math.cos(a + 0.25) * R * 0.4, top + Math.sin(a + 0.25) * R * 0.28); }
      ctx.fill();
      ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.arc(x + sw, top, R * 0.2, 0, TAU); ctx.fill();
      if (f.big) { K.add(ctx); K.glow(ctx, '#c45aff', x + sw, top, R * 3, 0.35 + 0.4 * open); K.norm(ctx); }
    }
    function flowers(ctx, I, h, front) {
      const st = I.st, t = I.t;
      for (let i = 0; i < FL.length; i++) {
        const f = FL[i], [lx, ly] = flPos(st.rot, f); if ((ly > 0) !== front) continue;
        flower(ctx, h.x + lx, BY(h.y + ly, h.z), f, 0.7 + 0.3 * st.bl, t, i);
      }
    }
    function candle(ctx, x, y, t, i) {
      const w = 0.13, hh = 0.55 + (i % 2) * 0.15;
      ctx.fillStyle = '#c8b4e8'; ctx.fillRect(x - w, y - hh, w * 2, hh);
      ctx.fillStyle = '#efe4ff'; ctx.fillRect(x - w, y - hh, w * 1.2, hh);
      ctx.beginPath(); ctx.ellipse(x, y - hh, w, w * 0.45, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f6efff'; ctx.beginPath(); ctx.moveTo(x - w, y - hh); ctx.quadraticCurveTo(x - w * 0.9, y - hh + 0.25, x - w * 0.6, y - hh + 0.22); ctx.lineTo(x - w * 0.4, y - hh); ctx.fill();
      ctx.strokeStyle = '#3a2a4a'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(x, y - hh); ctx.lineTo(x, y - hh - 0.08); ctx.stroke();
      const f = 1 + Math.sin(t * 11 + i * 2) * 0.12 + Math.sin(t * 17 + i) * 0.06, fy = y - hh - 0.06;
      K.add(ctx); K.glow(ctx, '#c45aff', x, fy - 0.15, 1.0, 0.75); K.norm(ctx);
      ctx.fillStyle = '#b04aff'; ctx.beginPath(); ctx.moveTo(x, fy - 0.42 * f); ctx.quadraticCurveTo(x + 0.13, fy - 0.08, x, fy); ctx.quadraticCurveTo(x - 0.13, fy - 0.08, x, fy - 0.42 * f); ctx.fill();
      ctx.fillStyle = '#f8e8ff'; ctx.beginPath(); ctx.ellipse(x, fy - 0.1, 0.045, 0.1, 0, 0, TAU); ctx.fill();
    }
    function candles(ctx, I, h, front) {
      const t = I.t;
      for (let i = 0; i < 4; i++) { const a = t * 0.32 + (i / 4) * TAU; if ((Math.sin(a) > 0) !== front) continue; candle(ctx, h.x + Math.cos(a) * 2.25, BY(h.y + Math.sin(a) * 2.0, h.z + 2.4 + Math.sin(t * 1.2 + i * 1.7) * 0.3), t, i); }
    }
    function petUpd(p, dt) { p.vz += (0.5 - p.vz) * dt * 0.8; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 0.6; p.vy *= 1 - dt * 0.6; p.rot += dt * p.sp; }
    function petDraw(ctx, p, bx, by, a) { ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.fillStyle = A.rgb(p.c, a); ctx.beginPath(); ctx.ellipse(0, 0, 0.13, 0.06 * Math.abs(Math.cos(p.rot * 1.7)) + 0.02, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    SIG.hexbloom = {
      plateZ: 7.2,
      view: { k: 0.5, y: -2.8 },
      init(I, st) { st.ct = 0; st.rot = 0; st.bl = 0; st.run = -1; st.ms = 0; },
      tint() { return { c: [196, 120, 255], k: 0.18, e: 0.08 }; },
      light(I) { return { r: 8, c: '#c45aff', f: 0.5 + 0.25 * I.st.bl }; },
      update(I, dt, h) {
        const st = I.st;
        st.rot += dt * 0.07;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.run = 0; }
        if (st.run >= 0) { st.run += dt / 1.2; if (st.run >= 1) { st.run = -1; for (const f of FL) { if (!f.big && A.hash(f.ph * 10) > 0.5) continue; const [lx, ly] = flPos(st.rot, f); for (let j = 0; j < (f.big ? 4 : 1); j++) I.add({ x: h.x + lx, y: h.y + ly, z: h.z + f.h + 0.1, vx: A.rnd(-1, 1), vy: A.rnd(-1, 1), vz: A.rnd(1.5, 3), life: 2.4, sp: A.rnd(-5, 5), c: f.c, upd: petUpd, draw: petDraw }); } } }
        st.bl += ((st.run >= 0 || st.ct < 1.6 ? 1 : 0) - st.bl) * Math.min(1, dt * 3);
        st.ms += dt * 5; while (st.ms > 1) { st.ms -= 1; const f = FL[(Math.random() * FL.length) | 0], [lx, ly] = flPos(st.rot, f); I.add({ x: h.x + lx, y: h.y + ly, z: h.z + f.h, vz: A.rnd(0.6, 1.2), life: 2, add: 1, draw: (c, p, bx, by, a) => { c.fillStyle = A.rgb('#e8b0ff', a); K.flare(c, bx, by, 0.16, 0.2, 0); c.fill(); } }); }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, rot = st.rot;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.fillStyle = 'rgba(40,10,60,0.3)'; ctx.beginPath(); ctx.arc(0, 0, HR + 0.7, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(196,90,255,0.75)'; ctx.lineWidth = 0.07;
        ctx.beginPath(); ctx.arc(0, 0, HR + 0.3, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, HR + 0.62, 0, TAU); ctx.stroke();
        // tick runes between the circles
        ctx.lineWidth = 0.045; ctx.strokeStyle = 'rgba(226,170,255,0.8)'; ctx.beginPath();
        for (let i = 0; i < 30; i++) { const a = -rot * 1.5 + (i / 30) * TAU, c = Math.cos(a), s = Math.sin(a), r0 = HR + 0.36, r1 = HR + 0.56, m = i % 3; ctx.moveTo(c * r0, s * r0); ctx.lineTo(c * r1, s * r1); if (m === 0) { ctx.moveTo(c * (r0 + 0.1) - s * 0.08, s * (r0 + 0.1) + c * 0.08); ctx.lineTo(c * (r0 + 0.1) + s * 0.08, s * (r0 + 0.1) - c * 0.08); } else if (m === 1) { ctx.moveTo(c * r1, s * r1); ctx.lineTo(c * r1 + s * 0.09, s * r1 - c * 0.09); } }
        ctx.stroke();
        const P = []; for (let k = 0; k < 6; k++) P.push(ptAt(rot, k));
        ctx.fillStyle = 'rgba(106,26,154,0.26)'; K.poly(ctx, P); ctx.fill();
        ctx.lineWidth = 0.1; ctx.strokeStyle = '#9a3ae0'; ctx.lineJoin = 'round';
        for (const tri of [[0, 2, 4], [1, 3, 5]]) { K.poly(ctx, tri.map((k) => P[k])); ctx.stroke(); }
        ctx.lineWidth = 0.035; ctx.strokeStyle = 'rgba(250,225,255,0.9)';
        for (const tri of [[0, 2, 4], [1, 3, 5]]) { K.poly(ctx, tri.map((k) => P[k])); ctx.stroke(); }
        // light running along the lines when the hex wakes
        if (st.run >= 0) {
          K.add(ctx); const u = st.run;
          for (const tri of [[0, 2, 4], [1, 3, 5]]) for (let e = 0; e < 3; e++) { const a = P[tri[e]], b = P[tri[(e + 1) % 3]], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; K.glow(ctx, '#e8a8ff', x, y, 1.1, 0.9); }
          ctx.strokeStyle = A.rgb('#f0c8ff', 0.6 * Math.sin(u * Math.PI)); ctx.lineWidth = 0.2;
          for (const tri of [[0, 2, 4], [1, 3, 5]]) { K.poly(ctx, tri.map((k) => P[k])); ctx.stroke(); }
          K.norm(ctx);
        }
        ctx.restore();
      },
      back(ctx, I, h) { flowers(ctx, I, h, false); candles(ctx, I, h, false); },
      front(ctx, I, h) { flowers(ctx, I, h, true); candles(ctx, I, h, true); },
    };
  }
})();
