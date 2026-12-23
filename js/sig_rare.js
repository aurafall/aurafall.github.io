'use strict';
/* Aurafall — hand-built Rare signatures, part one: Prismatic. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;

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

})();
