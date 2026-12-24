'use strict';
/* Aurafall — hand-built Mythic signatures, part three:
   Mirage, Daydream. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  // =====================================================================
  // MIRAGE — there is a palace over your head, and it is upside down. The heat hangs it there, dark and
  // solid with its lamps lit, and will not hold it still: it slips sideways in slices. A camel train
  // walks round you and never arrives. Two more of you stand a little way off, on water, and the water
  // is not there either; the sun behind it all has come apart into bars.
  // =====================================================================
  {
    const V = A.FX.V, F = K.surf, GOLD = '#ffc860', AQ = '#5ae8f0', PW = 6.4, PH = 4.1, NS = 26, NCAM = 7;
    const dkn = (h) => (h.preview ? 0.8 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0);
    // draw what you look like this frame into a canvas of its own, tinted like a heat mirage
    function grab(ctx, h, st) {
      const fz = h.faces; if (!fz || !fz.length) return;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const f of fz) { const q = f.pts; for (let i = 0; i < q.length; i += 2) { if (q[i] < x0) x0 = q[i]; if (q[i] > x1) x1 = q[i]; if (q[i + 1] < y0) y0 = q[i + 1]; if (q[i + 1] > y1) y1 = q[i + 1]; } }
      x0 -= 0.1; y0 -= 0.1; x1 += 0.1; y1 += 0.1;
      const k = Math.min(48, Math.abs(ctx.getTransform().a) || 22), w = Math.ceil((x1 - x0) * k), hh = Math.ceil((y1 - y0) * k);
      if (w < 3 || hh < 3) return;
      const cv = st.cv || (st.cv = document.createElement('canvas'));
      if (cv.width < w || cv.height < hh) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, hh); }
      const g = cv.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height);
      g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); g.lineJoin = 'round'; g.lineWidth = h.lw || 0.05;
      for (const f of fz) { const q = f.pts; g.beginPath(); g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); g.fillStyle = f.fill || '#888'; g.fill(); if (f.stroke) { g.strokeStyle = f.stroke; g.stroke(); } }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
      const gr = g.createLinearGradient(0, 0, 0, hh);
      gr.addColorStop(0, 'rgba(255,230,170,0.35)'); gr.addColorStop(0.6, 'rgba(255,200,140,0.3)'); gr.addColorStop(1, 'rgba(140,240,255,0.65)');
      g.fillStyle = gr; g.fillRect(0, 0, w, hh);
      g.globalCompositeOperation = 'source-over';
      st.gw = w; st.gh = hh; st.ox = x0 - h.x; st.oy = y0 - BY(h.y, h.z); st.ww = x1 - x0; st.wh = y1 - y0;
    }
    // a copy, drawn in wavering slices, standing on water with its reflection under it
    function ghost(ctx, I, h, g) {
      const st = I.st, t = I.t;
      if (!st.cv || !st.gw) return;
      const k = g.age < 0.6 ? g.age / 0.6 : 1, out = g.out > 0 ? 1 - g.out : 1, a = k * out;
      if (a <= 0.01) return;
      const gx = g.x, gy = BY(g.y, h.z), bx = gx + st.ox, by = gy + st.oy, N = 12;
      // the water it stands on
      ctx.save(); ctx.translate(gx, gy); ctx.scale(1, S);
      const W = 1.6 * (0.7 + 0.3 * k);
      const wg = ctx.createRadialGradient(0, 0, 0, 0, 0, W);
      wg.addColorStop(0, A.rgb('#a8f4ff', 0.75 * a)); wg.addColorStop(0.7, A.rgb('#6ad8f0', 0.5 * a)); wg.addColorStop(1, A.rgb('#6ad8f0', 0));
      ctx.fillStyle = wg; ctx.beginPath(); ctx.ellipse(0, 0, W, W * 0.62, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = A.rgb('#ffffff', 0.7 * a); ctx.lineWidth = 0.05;
      for (let i = 0; i < 3; i++) { const y = -0.4 + i * 0.4, ww = W * (0.75 - Math.abs(y) * 0.5); ctx.beginPath(); ctx.moveTo(-ww, y); for (let j = 1; j <= 8; j++) ctx.lineTo(-ww + j * (2 * ww / 8), y + Math.sin(t * 4 + j + i * 2 + g.ph) * 0.05); ctx.stroke(); }
      ctx.restore();
      // its reflection, upside down and broken up
      ctx.save(); ctx.beginPath(); ctx.ellipse(gx, gy, W, W * 0.62 * S, 0, 0, TAU); ctx.clip();
      ctx.globalAlpha = 0.5 * a;
      for (let i = 0; i < N; i++) {
        const sy = (i / N) * st.gh, sh = st.gh / N, dx = Math.sin(t * 6 + i * 1.3 + g.ph) * 0.12;
        // slice i of the copy goes, flipped, at depth (N - i)
        ctx.save(); ctx.translate(bx + dx, gy + (1 - (i + 1) / N) * st.wh * 0.55); ctx.scale(1, -0.55);
        ctx.drawImage(st.cv, 0, sy, st.gw, sh + 0.5, 0, -st.wh / N, st.ww, st.wh / N + 0.01);
        ctx.restore();
      }
      ctx.restore();
      // the copy itself
      ctx.save(); ctx.globalAlpha = 0.82 * a;
      for (let i = 0; i < N; i++) {
        const sy = (i / N) * st.gh, sh = st.gh / N, sp = g.out > 0 ? (i % 2 ? 1 : -1) * g.out * 1.2 : 0, dx = Math.sin(t * 7 + i * 0.9 + g.ph) * 0.06 * (0.4 + i / N) + sp;
        ctx.drawImage(st.cv, 0, sy, st.gw, sh + 0.5, bx + dx, by + (i / N) * st.wh, st.ww, st.wh / N + 0.01);
      }
      ctx.restore();
      K.add(ctx); K.glow(ctx, '#ffe2a0', gx, BY(g.y, h.z + 1.8), 1.8, 0.25 * a); K.norm(ctx);
    }
    // ---- the palace, painted the right way up: mode '' stone, 'l' its light, 'k' its shadow
    const PAL = (mode) => F.canvas('mgpal' + mode, 528, 344, (g, W, H) => {
      const k = mode === 'k', l = mode === 'l', base = 300; g.lineJoin = 'round';
      const cyl = (x, w, y0, y1, sh = 1) => { if (l) { g.strokeStyle = 'rgba(255,190,90,0.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - w, y1); g.lineTo(x - w, y0); g.stroke(); return; } if (k) g.fillStyle = '#000'; else { const q = g.createLinearGradient(x - w, 0, x + w, 0); for (const [p, c] of [[0, '#a8703c'], [0.22, '#7a4a28'], [0.6, '#3a2014'], [1, '#1c0e0a']]) q.addColorStop(p, A.toHex(A.mix('#0e0608', c, sh))); g.fillStyle = q; } g.fillRect(x - w, y0, w * 2, y1 - y0); };
      const dome = (x, y, r, sh = 1) => { const p = () => { g.beginPath(); g.moveTo(x - r * 0.8, y); g.bezierCurveTo(x - r * 1.45, y - r * 0.75, x - r * 0.55, y - r * 1.25, x, y - r * 2.05); g.bezierCurveTo(x + r * 0.55, y - r * 1.25, x + r * 1.45, y - r * 0.75, x + r * 0.8, y); g.closePath(); }; p(); if (l) { g.strokeStyle = 'rgba(255,210,120,0.95)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - r * 0.8, y); g.bezierCurveTo(x - r * 1.45, y - r * 0.75, x - r * 0.55, y - r * 1.25, x, y - r * 2.05); g.lineTo(x, y - r * 2.4); g.stroke(); g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(x, y - r * 2.45, 2.6, 0, TAU); g.fill(); g.strokeStyle = 'rgba(90,232,240,0.6)'; g.lineWidth = 1.4; g.beginPath(); for (const o of [-0.5, 0, 0.5]) { g.moveTo(x + o * r, y); g.quadraticCurveTo(x + o * r * 1.9, y - r, x, y - r * 1.95); } g.stroke(); return; } if (k) { g.fillStyle = '#000'; g.fill(); g.fillRect(x - 1.5, y - r * 2.5, 3, r * 0.6); return; } const q = g.createRadialGradient(x - r * 0.45, y - r * 0.9, r * 0.1, x, y - r * 0.6, r * 1.5); q.addColorStop(0, A.toHex(A.mix('#0a1418', '#3a9aa0', sh))); q.addColorStop(0.45, A.toHex(A.mix('#0a1014', '#14565e', sh))); q.addColorStop(1, '#06161c'); g.fillStyle = q; g.fill(); g.fillStyle = '#b07a34'; g.fillRect(x - 1.5, y - r * 2.45, 3, r * 0.5); g.fillRect(x - r * 0.9, y - 3, r * 1.8, 6); };
      const arch = (x, y, w, h0, lit) => { g.beginPath(); g.moveTo(x - w, y); g.lineTo(x - w, y - h0 * 0.55); g.quadraticCurveTo(x - w, y - h0 * 0.85, x, y - h0); g.quadraticCurveTo(x + w, y - h0 * 0.85, x + w, y - h0 * 0.55); g.lineTo(x + w, y); g.closePath(); if (l) { if (!lit) return; const q = g.createLinearGradient(0, y - h0, 0, y); q.addColorStop(0, 'rgba(255,180,70,0.7)'); q.addColorStop(1, 'rgba(255,236,170,1)'); g.fillStyle = q; g.fill(); } else if (!k) { g.fillStyle = lit ? '#c8782a' : '#0c0608'; g.fill(); g.strokeStyle = '#8a5a30'; g.lineWidth = 1.4; g.stroke(); } };
      const minaret = (x, y1, w, sh) => { cyl(x, w, y1, base, sh); cyl(x, w * 1.6, y1 + 26, y1 + 33, sh); cyl(x, w * 1.5, y1 + 74, y1 + 80, sh); dome(x, y1, w * 1.05, sh); arch(x, y1 + 22, w * 0.42, 15, 1); arch(x, y1 + 66, w * 0.36, 13, 1); };
      minaret(118, 104, 9, 0.62); minaret(410, 104, 9, 0.62); cyl(168, 40, 176, base, 0.75); cyl(360, 40, 176, base, 0.75); dome(168, 176, 38, 0.8); dome(360, 176, 38, 0.8); minaret(56, 70, 11, 1); minaret(472, 70, 11, 1);
      cyl(264, 74, 150, base, 0.92); dome(264, 150, 62, 1); if (!l) { cyl(264, 82, 146, 154, 1.1); }
      // the front wall and its gate
      if (l) { g.strokeStyle = 'rgba(255,200,110,0.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(30, 232); g.lineTo(498, 232); g.stroke(); } else { const q = g.createLinearGradient(0, 226, 0, base); q.addColorStop(0, k ? '#000' : '#8a5a32'); q.addColorStop(0.3, k ? '#000' : '#5a3620'); q.addColorStop(1, k ? '#000' : '#24120c'); g.fillStyle = q; g.fillRect(30, 232, 468, base - 232); for (let x = 30; x < 498; x += 13) g.fillRect(x, 225, 7.5, 8); }
      for (let i = 0; i < 13; i++) { const x = 62 + i * 33.7; if (i === 6) continue; arch(x, base - 6, 9, 38, (i * 5) % 3 !== 0); } arch(264, base, 22, 60, 1); for (const x of [222, 306]) arch(x, 214, 8, 34, 1); arch(264, 214, 11, 42, 1); for (const x of [152, 184, 344, 376]) arch(x, 216, 6, 26, 1);
      // the dune it stands on
      if (!l) { const q = g.createLinearGradient(0, base - 4, 0, H); q.addColorStop(0, k ? '#000' : '#b8844a'); q.addColorStop(0.4, k ? '#000' : '#6a4224'); q.addColorStop(1, k ? 'rgba(0,0,0,0.3)' : 'rgba(40,20,12,0.6)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, base + 16); g.quadraticCurveTo(70, base - 8, 200, base - 2); g.quadraticCurveTo(380, base + 4, W, base + 12); g.quadraticCurveTo(440, H - 4, 300, H - 8); g.quadraticCurveTo(110, H - 2, 0, base + 16); g.fill(); } else { g.strokeStyle = 'rgba(255,214,130,0.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, base + 16); g.quadraticCurveTo(70, base - 8, 200, base - 2); g.quadraticCurveTo(380, base + 4, W, base + 12); g.stroke(); }
    });
    // it hangs head down and slips in slices
    const slip = (t, i) => { const w = Math.sin(t * 1.7 + i * 0.55) * 0.05, j = Math.sin(t * 0.9 + Math.floor(i / 4) * 2.3); return w + (j > 0.72 ? (j - 0.72) * 1.9 * (Math.floor(i / 4) & 1 ? 1 : -1) : 0); };
    function palace(ctx, I, h, mode, al = 1) { const c = I.st.P; if (!c) return; const x = c[0], y = BY(c[1], c[2]), im = PAL(mode), u = I.st.up, w = PW * (0.6 + 0.4 * u), sh = PH / NS; ctx.globalAlpha = al * u; for (let i = 0; i < NS; i++) { const o = slip(I.st.t, i); ctx.save(); ctx.translate(x + o, y - PH / 2 + i * sh); ctx.scale(1, -1); ctx.drawImage(im, 0, (1 - (i + 1) / NS) * 344, 528, 344 / NS, -w / 2, -sh - 0.012, w, sh + 0.024); ctx.restore(); } ctx.globalAlpha = 1; }
    // ---- the camel train, one behind another on a rope
    const CAM = (n) => F.canvas('mgcam' + n, 120, 110, (g) => { const q = g.createLinearGradient(0, 10, 0, 100); q.addColorStop(0, '#8a5a30'); q.addColorStop(0.5, '#4a2a16'); q.addColorStop(1, '#1e0f0a'); g.fillStyle = g.strokeStyle = q; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(24, 58); g.quadraticCurveTo(28, 40, 42, 42); g.quadraticCurveTo(54, 16, 66, 42); g.quadraticCurveTo(78, 44, 82, 54); g.quadraticCurveTo(80, 70, 60, 70); g.quadraticCurveTo(34, 72, 24, 58); g.fill(); g.lineWidth = 9; g.beginPath(); g.moveTo(80, 56); g.quadraticCurveTo(94, 58, 95, 30); g.stroke(); g.beginPath(); g.ellipse(102, 26, 11, 6, 0.18, 0, TAU); g.fill(); g.lineWidth = 5.5; const s = n ? [[32, 24, 34], [38, 46, 42], [68, 60, 66], [74, 84, 78]] : [[32, 32, 32], [38, 34, 37], [68, 70, 70], [74, 74, 75]]; for (const [x, m, e] of s) { g.beginPath(); g.moveTo(x, 64); g.lineTo(m, 82); g.lineTo(e, 103); g.stroke(); } g.lineWidth = 3; g.beginPath(); g.moveTo(24, 56); g.quadraticCurveTo(16, 62, 18, 74); g.stroke(); g.fillStyle = '#a03a28'; g.beginPath(); g.moveTo(42, 38); g.quadraticCurveTo(54, 8, 66, 38); g.lineTo(70, 60); g.lineTo(39, 60); g.closePath(); g.fill(); g.strokeStyle = '#ffc860'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(39, 60); g.lineTo(70, 60); g.moveTo(40, 52); g.lineTo(68, 52); g.moveTo(42, 38); g.quadraticCurveTo(54, 8, 66, 38); g.stroke(); });
    const camAt = (I, h, i) => { const a = I.st.t * 0.24 - i * 0.44 + 1.6; return [h.x + Math.cos(a) * 4.8, h.y + Math.sin(a) * 4, h.z, a]; };
    function camels(ctx, I, h, front, cut) { for (let i = 0; i < NCAM; i++) { const p = camAt(I, h, i); if (front !== null && p[1] > h.y !== front) continue; const x = p[0], y = BY(p[1], p[2]), dir = Math.sin(p[3]) > 0 ? -1 : 1, n = ((I.st.t * 2.6 + i * 0.7) | 0) & 1, sq = 0.45 + 0.55 * Math.abs(Math.sin(p[3])); if (cut) { ctx.beginPath(); ctx.ellipse(x, y - 0.7, 0.5 * sq, 0.45, 0, 0, TAU); ctx.fill(); continue; } const q = camAt(I, h, i + 1); if (i < NCAM - 1) { ctx.strokeStyle = '#6a4424'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(x - dir * 0.5 * sq, y - 0.75); ctx.quadraticCurveTo((x + q[0]) / 2, (y + BY(q[1], q[2])) / 2 - 0.45, q[0] + dir * 0.5 * sq, BY(q[1], q[2]) - 1); ctx.stroke(); } ctx.save(); ctx.translate(x, y - (n ? 0.03 : 0)); ctx.scale(dir * sq, 1); ctx.drawImage(CAM(n), -0.92, -1.58, 1.84, 1.68); ctx.restore(); } }
    // ---- the pieces its effects are made of
    {
      // the sun, come apart into bars that do not line up
      V.def('barsun', (g, c, v, N) => { const m = N / 2, R = m * 0.94, H2 = A.hex('#ff5a7a'); for (let y = -R; y < R; y += 1) { const f = (y + R) / (2 * R), gap = 0.1 + 0.62 * f, band = (f * 13) % 1; if (band < gap * 0.8) continue; const w = Math.sqrt(R * R - y * y), o = Math.sin(Math.floor(f * 13) * 2.4) * m * 0.05; g.fillStyle = V.rgba(V.hot(A.mix(c, H2, f), 0.3 * (1 - f)), 0.95 - 0.35 * f); g.fillRect(m - w + o, m + y, w * 2, 1.4); } }, { size: 256 });
      V.band('hazeline', 9, (g, w, N, c, i) => { for (let k = 0; k < 7; k++) { const y0 = ((k + 0.5) / 7 - 0.5) * N * 0.78, f = (q) => y0 + Math.sin(((i + q) / 9) * TAU * (1 + (k % 3)) + k * 1.9) * N * 0.045, on = A.hash(k * 5.3 + Math.floor(i / 3) * 2.1); if (on < 0.25) continue; V.lit(g, c, N * (0.012 + 0.02 * A.hash(k * 3.1)), 0.35 + 0.65 * on, (p) => { p.moveTo(-w / 2, f(0)); p.lineTo(w / 2, f(1)); }); } }, { size: 126 });
      // one bright thing seen three times, one over another
      V.def('tripled', (g, c, v, N) => { const m = N / 2; for (const [y, w, a] of [[0, 0.46, 1], [-0.17, 0.3, 0.7], [0.17, 0.34, 0.6], [-0.3, 0.14, 0.4], [0.31, 0.16, 0.35]]) { const q = g.createLinearGradient(m - w * N, 0, m + w * N, 0); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.5, V.rgba(V.hot(c, 0.85), a)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.ellipse(m, m + y * N, w * N, N * 0.035, 0, 0, TAU); g.fill(); } });
      // dunes from above: lines of ripples that split and join
      V.def('sandrill', (g, c, v, N) => { const m = N / 2; for (let k = -15; k <= 15; k++) { const y0 = (k / 15) * m * 0.95; let on = 0; g.lineWidth = N * (0.006 + 0.005 * A.hash(k * 3.3 + 50)); for (let j = 0; j < 60; j++) { const f = (u) => { const x = (u / 60 - 0.5) * N; return [m + x, m + y0 + Math.sin(x * 0.045 + k * 0.4) * N * 0.018 + Math.sin(x * 0.1 + k * 1.7) * N * 0.007]; }, a = f(j), b = f(j + 1), r = Math.hypot(a[0] - m, a[1] - m) / m, al = cl((1 - r) * 5) * (0.35 + 0.65 * A.hash(Math.floor(j / 7) + k * 13.1)); if (al < 0.05) continue; g.strokeStyle = V.rgba(V.hot(c, 0.25 * A.hash(k + j)), al); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } } }, { size: 288 });
      // water that is not there: lies flat, and flashes in level streaks
      V.def('falsewater', (g, c, v, N) => { const m = N / 2, r = K.rng(6 + v * 11), q = g.createRadialGradient(m, m, 0, m, m, m); q.addColorStop(0, V.rgba(c, 0.55)); q.addColorStop(0.7, V.rgba(c, 0.3)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.ellipse(m, m, m, m * 0.72, 0, 0, TAU); g.fill(); for (let i = 0; i < 46; i++) { const y = (r() - 0.5) * 1.3, w = Math.sqrt(Math.max(0, 1 - (y / 0.72) * (y / 0.72))) * 0.9, x = (r() - 0.5) * 2 * w * 0.8, l = 0.05 + 0.2 * r() * w; g.fillStyle = V.rgba(V.hot(c, 0.4 + 0.6 * r()), 0.35 + 0.6 * r()); g.beginPath(); g.ellipse(m + x * m, m + y * m, l * m, m * 0.012, 0, 0, TAU); g.fill(); } }, { vars: 2, size: 192 });
      V.def('grainstreak', (g, c, v, N) => { const r = K.rng(2 + v * 5); for (let i = 0; i < 46; i++) { const u = r(), y = N / 2 + (r() - 0.5) * N * 0.5 * (0.25 + u); g.fillStyle = V.rgba(V.hot(c, 0.7 * r()), 0.4 + 0.6 * u); const s = N * (0.008 + 0.018 * r()); g.fillRect(u * N * 0.95, y, s * 2.4, s); } }, { vars: 3 });
      V.band('riseheat', 8, (g, w, N, c, i) => { for (let k = 0; k < 4; k++) { const y0 = (k - 1.5) * N * 0.17, f = (q) => y0 + Math.sin(((i + q) / 8) * TAU + k * 1.4) * N * 0.1, d = N * (0.045 + 0.02 * k); g.strokeStyle = V.rgba(c, 0.32); g.lineWidth = d * 2; g.beginPath(); g.moveTo(-w / 2 - 0.3, f(0)); g.lineTo(w / 2 + 0.3, f(1)); g.stroke(); g.strokeStyle = V.rgba(V.hot(c, 0.7), 0.85); g.lineWidth = d * 0.35; g.beginPath(); g.moveTo(-w / 2 - 0.3, f(0) - d); g.lineTo(w / 2 + 0.3, f(1) - d); g.stroke(); } }, { size: 128 });
      V.def('dustsheet', (g, c, v, N) => { const r = K.rng(14 + v * 3); for (let i = 0; i < 9; i++) { const x = N * (0.22 + 0.56 * r()), y = N * (0.36 + 0.28 * r()), s = N * (0.12 + 0.14 * r()), q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, V.rgba(c, 0.28)); q.addColorStop(1, V.rgba(c, 0)); g.save(); g.translate(x, y); g.scale(s * 1.7, s * 0.45); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); } g.fillStyle = V.rgba(V.hot(c, 0.5), 0.8); for (let i = 0; i < 60; i++) { const x = r(), y = 0.5 + (r() - 0.5) * 0.5 * Math.sin(Math.PI * x); g.fillRect(x * N, y * N, 1.5, 1); } }, { vars: 3 });
      V.def('goldgrain', (g, c, v, N) => { const m = N / 2; g.fillStyle = V.rgba(c, 0.4); g.save(); g.translate(m, m); g.rotate(0.78); g.fillRect(-N * 0.3, -N * 0.3, N * 0.6, N * 0.6); g.fillStyle = V.rgba(V.hot(c, 0.75), 1); g.fillRect(-N * 0.16, -N * 0.16, N * 0.32, N * 0.32); g.restore(); });
    }
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], SUN = ['#ffd070', '#ffa040', '#ffe8a8'], PC = (I, h) => I.st.P || [h.x, h.y - 1.4, h.z + 10.4], gho = (k) => (I, h) => [I.st.gx + (k ? 3.7 : -3.7), I.st.gy - 0.9 + (k ? 0.5 : 0), h.z];
    const mgVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const f = pass === 'solidFront'; if (!f) { palace(ctx, I, h, ''); if (I.q > 0.5) for (const k of [0, 1]) { const p = gho(k)(I, h); ctx.save(); ghost(ctx, I, h, { x: p[0], y: p[1], age: 9, out: 0.42 + 0.14 * Math.sin(I.st.t * 0.9 + k * 2), ph: k * 3 }); ctx.restore(); } } camels(ctx, I, h, f); } },
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { if (pass !== 'back') return; const dk = dkn(h); K.add(ctx); palace(ctx, I, h, 'l', 0.7 + 0.3 * dk); K.norm(ctx); } },
      { lo: 1, kind: 'glow', side: -1, at: B(7), r: 6.8, color: '#e07018', alpha: 0.36, pulse: [0.06, 1.1] },
      { lo: 2, kind: 'glow', side: -1, at: (I, h) => { const p = PC(I, h); return [p[0], p[1] - 0.4, p[2] - 1.9]; }, tex: 'barsun', r: 4.1, color: '#ffa838', alpha: 0.95, pulse: [0.04, 0.8] },
      // the heat, lying in level lines right round it
      ...[[1.2, 5.2, 0.3], [3.4, 4.6, 1.1], [6.2, 5, 2.3], [8.6, 4.4, 3.1], [11, 5.1, 4.4]].map(([z, w, p], i) => ({ side: -1, kind: 'beam', tex: 'hazeline', tile: 5.5, scroll: i & 1 ? 0.9 : -0.8, seg: 14, from: (I, h) => [h.x - w + 0.5 * Math.sin(I.st.t * 0.5 + p), h.y - 1.8, h.z + z + 0.25 * Math.sin(I.st.t * 0.7 + p)], to: (I, h) => [h.x + w + 0.5 * Math.sin(I.st.t * 0.5 + p), h.y - 1.8, h.z + z + 0.25 * Math.sin(I.st.t * 0.7 + p)], width: [0.5, 1.5, 1.5, 0.5], color: i & 1 ? ['#ffb858', '#fff0c8', '#ffb858'] : ['#5ad8e8', '#d8f8ff', '#5ad8e8'], alpha: [0, 0.45, 0.45, 0] })),
      { local: 1, at: B(1), shape: { k: 'cyl', r: 5.2, r0: 1.8, h: 11 }, rate: 17, prewarm: 2, life: [0.7, 1.5], speed: 0.05, dir: 'up', orbit: 0.2, tex: 'tripled', size: [0.1, 0.62, 0.1], sj: [0.5, 1.5], alpha: [0, 1, 0], pick: ['#ffe0a0', AQ, '#ffb050'] },
      // and coming up off the ground
      ...Array.from({ length: 8 }, (_, i) => ({ hq: i & 1, kind: 'beam', tex: 'riseheat', tile: 3.4, scroll: 2, seg: 8, from: (I, h) => { const a = (i / 8) * TAU + 0.2; return [h.x + Math.cos(a) * 4.3, h.y + Math.sin(a) * 3.5, h.z]; }, to: (I, h) => { const a = (i / 8) * TAU + 0.2; return [h.x + Math.cos(a) * 3.6 + 0.6 * Math.sin(I.st.t * 0.8 + i), h.y + Math.sin(a) * 2.8, h.z + 7.4]; }, width: [1.2, 1.4, 0.7], color: ['#ffcf80', '#ffa850', '#ff9040'], alpha: [0.1, 0.3, 0] })),
      // sand on the wind
      { local: 1, at: B(0.2), shape: { k: 'cyl', r: 5.2, r0: 2.4, h: 6 }, rate: 34, prewarm: 2, life: [0.9, 1.6], speed: [4, 6.5], dir: 'tan', orbit: 1.6, tex: 'grainstreak', stretch: 0.17, maxLen: 1.5, size: [0.1, 0.24, 0.14], sj: [0.6, 1.5], alpha: [0, 1, 0.8, 0], pick: SUN },
      { lo: 1, local: 1, at: B(0.2), shape: { k: 'ring', r: 5, r0: 2.6 }, rate: 8, prewarm: 3, life: [1.6, 2.6], speed: [0.1, 0.5], dir: 'up', orbit: 0.9, tex: 'dustsheet', size: [0.9, 1.7, 2], alpha: [0, 0.8, 0.55, 0], pick: ['#ffb860', '#e08a3a'] },
      { local: 1, at: B(0.4), shape: { k: 'cyl', r: 5, r0: 1.4, h: 9 }, rate: 26, prewarm: 3, life: [1.6, 2.8], speed: [0.4, 1.2], dir: 'up', orbit: 0.6, tex: 'goldgrain', size: [0.03, 0.09, 0.03], sj: [0.6, 1.6], alpha: [0, 1, 1, 0], pick: SUN, twinkle: 4, spin: [-2, 2] },
      // its sand runs out of it, upward to it and downward from it
      { at: PC, shape: { k: 'disk', r: 3 }, rate: 18, prewarm: 2, life: [1.4, 2.2], speed: [2.6, 4.4], dir: 'down', tex: 'grainstreak', stretch: 0.14, maxLen: 0.9, size: [0.05, 0.12, 0.04], sj: [0.6, 1.4], alpha: [0, 1, 0.7, 0], pick: SUN },
      // under you
      { lo: 2, local: 1, at: B(0.05), flat: [0, 0], rate: 0.35, prewarm: 6, life: [4, 4.6], tex: 'sandrill', size: [5, 5.1, 5.2], alpha: [0, 0.5, 0.5, 0], color: ['#ffb858'], rot: [0, 0] },
      { lo: 2, local: 1, at: (I, h) => [h.x, h.y + 0.6, h.z + 0.07], shape: { k: 'disk', r: 2.6 }, flat: [0, 0], rate: 2.6, prewarm: 4, life: [1.8, 2.8], tex: 'falsewater', size: [1.2, 1.9, 2.1], sj: [0.7, 1.3], alpha: [0, 0.75, 0], pick: [AQ, '#3ac0e0'], rot: [0, 0] },
      ...[0, 1].map((k) => ({ lo: 2, local: 1, side: -1, at: gho(k), flat: [0, 0], rate: 0.6, prewarm: 4, life: [2.6, 3.4], tex: 'falsewater', size: [1.7, 2, 2.1], alpha: [0, 0.6, 0.6, 0], pick: ['#3ac8d8'], rot: [0, 0] })),
      // coming off you as sand
      { at: B(3), shape: { k: 'body' }, rate: 24, life: [0.6, 1.1], speed: [1.4, 3], dir: (I, h) => [1, 0.1, 0.25], spread: 0.3, tex: 'grainstreak', stretch: 0.13, maxLen: 0.8, size: [0.06, 0.13, 0.04], alpha: [0, 1, 0], pick: SUN },
      ...[-1, 1].map((s) => ({ kind: 'trail', ribbon: 1, tex: 'hazeline', tile: 3, at: (I, h) => K.hand(h, s), time: 0.9, width: [0.25, 0.8, 0], color: ['#fff0c8', '#ffa040'], alpha: [1, 0.7, 0] })),
      { add: 0, solid: 1, at: B(0.1), shape: { k: 'disk', r: 1 }, rate: 34, life: [0.6, 1.2], speed: [0.8, 2.4], dir: 'up', spread: 0.8, acc: [0, 0, -4], tex: 'grainstreak', stretch: 0.1, maxLen: 0.7, size: [0.14, 0.24, 0.1], alpha: [0, 0.95, 0], pick: ['#d8a050', '#b87a38'], when: (I) => I.st.mv },
    ];
    SIG.mirage = {
      parts: { PAL, CAM },
      vfx: mgVfx,
      soft: 1,
      reach: { rx: 8, up: 19, dn: 6.5, mv: 5 },
      plateZ: 15.4,
      clearSolid: 0.85,
      occlude(ctx, I, h) { palace(ctx, I, h, 'k'); ctx.fillStyle = '#000'; camels(ctx, I, h, null, 1); },
      view: { k: 0.57, y: -3.2 },
      init(I, st) { st.t = 0; st.up = 0; st.mv = 0; st.P = null; st.gx = null; st.gy = 0; },
      tint() { return { c: [255, 206, 140], k: 0.32, e: 0.08, ol: 1.2 }; },
      light() { return { r: 11.5, c: '#ffb85a', f: 0.65, g: 0.42 }; },
      update(I, dt, h) { const st = I.st; st.t += dt; st.up = K.ease(Math.min(1, st.t / 0.9)); st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5); if (st.gx === null) { st.gx = h.x; st.gy = h.y; } const k = Math.min(1, dt * 3.2); st.gx += (h.x - st.gx) * k; st.gy += (h.y - st.gy) * k; st.P = [h.x, h.y - 1.4, h.bz + 9.2 + 0.12 * Math.sin(st.t * 0.7)]; },
      ground(ctx, I, h) { const dk = dkn(h); ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 5.7); g.addColorStop(0, `rgba(52,26,10,${0.5 + 0.15 * dk})`); g.addColorStop(0.75, `rgba(60,32,12,${0.38 + 0.15 * dk})`); g.addColorStop(1, 'rgba(60,32,12,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 5.7, 0, TAU); ctx.fill(); ctx.restore(); },
      back() {}, front() {}, post(ctx, I, h) { if (I.q > 0.5) grab(ctx, h, I.st); },
    };
  }

  // =====================================================================
  // DAYDREAM — asleep on a cloud, with a crib mobile turning over you. Its hoop is dark and gilded and
  // strung like a dream-catcher, and a whale, a moon, a ship and the rest go slowly round under it on
  // their threads. Sheep made of light hop round your bed to be counted and sew a line of stitches
  // after them; paper planes loop past; and the ground has turned into a quilt.
  // =====================================================================
  {
    const V = A.FX.V, F = K.surf, CR = 3.05, PINK = '#ffb0e8', BLUE = '#9ad8ff', CREAM = '#fff0b0', NP = 7;
    const dkn = (h) => (h.preview ? 0.8 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0), PJ = (p) => [p[0], BY(p[1], p[2])];
    // ---- the cloud: puffs, lavender underneath and pale on top, in your own frame (u along you)
    const PUFFS = []; for (let i = 0; i < 9; i++) { const u = -2.9 + i * 0.73; for (const s of [-1, 1]) PUFFS.push({ u: u + A.hash(i * 3.1 + s) * 0.25, v: s * (1 + A.hash(i * 5.3 + s) * 0.3), w: 1 + A.hash(i * 7.7 + s) * 0.2, r: 0.72 + A.hash(i * 2.2 + s) * 0.28, k: (i + (s > 0 ? 1 : 0)) % 3, ph: i * 1.3 + s }); PUFFS.push({ u, v: 0, w: 0.85, r: 0.95, k: i % 3, ph: i }); if (i % 2) PUFFS.push({ u, v: (A.hash(i * 4.1) - 0.5) * 0.9, w: 0.4, r: 0.8, k: (i + 2) % 3, ph: i * 2 }); }
    PUFFS.push({ u: -3.5, v: 0, w: 0.95, r: 0.85, k: 0, ph: 1 }, { u: 3.5, v: 0.1, w: 1.15, r: 0.95, k: 1, ph: 2 }, { u: 3.1, v: -0.9, w: 1.35, r: 0.75, k: 2, ph: 3 }, { u: 3.1, v: 0.9, w: 1.3, r: 0.75, k: 0, ph: 4 });
    const PUF = (k) => F.canvas('ddpuff' + k, 110, 110, (g) => { const T = [['#f8ecff', '#b8a0ea', '#6a56b4'], ['#ecf4ff', '#9ab0ea', '#54609e'], ['#fff0f8', '#d0a0dc', '#7a56a4']][k], q = g.createRadialGradient(40, 30, 4, 55, 55, 54); q.addColorStop(0, T[0]); q.addColorStop(0.4, T[0]); q.addColorStop(0.78, T[1]); q.addColorStop(1, T[2]); g.fillStyle = q; g.beginPath(); g.arc(55, 55, 53, 0, TAU); g.fill(); });
    const fr = (h) => { const d = K.dirs(h); return [d.rx, d.ry, d.fx, d.fy]; }, atC = (h, f, u, v, w) => [h.x + f[0] * u + f[2] * v, h.y + f[1] * u + f[3] * v, h.z + w];
    function cloud(ctx, I, h, cut) { const f = fr(h), t = I.st.t, L = PUFFS.map((p) => { const P = atC(h, f, p.u, p.v, p.w + 0.06 * Math.sin(t * 0.9 + p.ph)); return { P, r: p.r * (1 + 0.03 * Math.sin(t * 1.1 + p.ph)), k: p.k, d: P[1] * C + P[2] * S }; }).sort((a, b) => a.d - b.d); for (const q of L) { const p = PJ(q.P); if (cut) { ctx.beginPath(); ctx.arc(p[0], p[1], q.r, 0, TAU); ctx.fill(); } else ctx.drawImage(PUF(q.k), p[0] - q.r, p[1] - q.r, q.r * 2, q.r * 2); } }
    // ---- the mobile: dark lacquer pieces with gilt edges
    const GILT = '#ffd68a', TOY = (n, cut) => F.canvas('ddtoy' + n + (cut || ''), 160, 160, (g) => {
      const N = 160; g.translate(N / 2, N / 2); g.lineJoin = 'round'; const q = g.createLinearGradient(-50, -60, 40, 60); q.addColorStop(0, '#6a5cc0'); q.addColorStop(0.45, '#352c78'); q.addColorStop(1, '#161034');
      const sh = [() => { g.moveTo(10, -62); g.arc(0, 0, 62, -1.4, 1.4, true); g.bezierCurveTo(-24, 34, -24, -34, 10, -62); }, () => { g.moveTo(-60, 4); g.bezierCurveTo(-52, -40, 10, -46, 34, -12); g.bezierCurveTo(44, -4, 50, -10, 52, -28); g.bezierCurveTo(38, -44, 48, -52, 58, -40); g.bezierCurveTo(68, -54, 78, -46, 66, -26); g.bezierCurveTo(66, 24, 24, 42, -16, 38); g.bezierCurveTo(-46, 36, -62, 22, -60, 4); }, () => { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * TAU, r = i & 1 ? 32 : 66; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(0, -66); } }, () => { g.moveTo(-58, 22); g.lineTo(58, 22); g.quadraticCurveTo(44, 54, 26, 54); g.lineTo(-30, 54); g.quadraticCurveTo(-50, 52, -58, 22); g.moveTo(-3, 16); g.lineTo(-3, -62); g.quadraticCurveTo(46, -26, 46, 12); g.lineTo(-3, 16); g.moveTo(-10, 14); g.lineTo(-10, -46); g.quadraticCurveTo(-40, -20, -42, 10); g.closePath(); }, () => { g.arc(0, 0, 38, 0, TAU); }, () => { g.moveTo(-62, 16); g.bezierCurveTo(-34, -6, -10, 0, 4, 10); g.bezierCurveTo(6, -34, 34, -56, 60, -52); g.bezierCurveTo(48, -36, 46, -10, 34, 12); g.bezierCurveTo(50, 12, 60, 18, 66, 28); g.bezierCurveTo(40, 40, 6, 44, -18, 34); g.bezierCurveTo(-34, 30, -44, 24, -62, 16); }, () => { g.moveTo(-20, 40); g.arc(-34, 14, 26, 1.6, 4.6); g.arc(0, -10, 32, 3.6, 6); g.arc(34, 14, 26, 4.8, 7.9); g.closePath(); }][n % 7];
      g.beginPath(); sh(); if (cut) { g.fillStyle = '#000'; g.fill(); return; } g.fillStyle = q; g.fill(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 7; g.stroke(); g.strokeStyle = GILT; g.lineWidth = 3.4; g.stroke(); g.strokeStyle = GILT; g.fillStyle = GILT; g.lineWidth = 3;
      if (n === 0) { g.beginPath(); g.arc(-30, -4, 7, 0.2, 2.9); g.stroke(); } if (n === 1) { g.beginPath(); g.arc(-36, 0, 4, 0, TAU); g.fill(); g.beginPath(); for (let k = 0; k < 4; k++) { g.moveTo(-50 + k * 6, 18 + k * 4); g.quadraticCurveTo(-14, 28 + k * 2, 18 - k * 6, 14 + k * 5); } g.lineWidth = 2; g.stroke(); } if (n === 4) { g.save(); g.rotate(-0.35); g.lineWidth = 7; g.beginPath(); g.ellipse(0, 0, 68, 17, 0, 0.15, Math.PI - 0.15); g.stroke(); g.restore(); } if (n === 2) { g.beginPath(); g.arc(0, 2, 9, 0, TAU); g.fill(); } if (n === 5) { g.beginPath(); g.arc(-44, 14, 3, 0, TAU); g.fill(); } if (n === 6) { g.fillRect(-26, 48, 3, 14); g.fillRect(0, 50, 3, 18); g.fillRect(24, 48, 3, 14); }
    });
    const MC = (I, h) => I.st.M || [h.x, h.y - 0.6, h.z + 11.4], hoop = (I, h, a, r = CR) => { const c = MC(I, h), tl = 0.12 * Math.sin(I.st.t * 0.6), x = Math.cos(a) * r, y = Math.sin(a) * r * 0.9; return [c[0] + x, c[1] + y, c[2] + x * tl + y * 0.06 * Math.cos(I.st.t * 0.5)]; };
    const toyAt = (I, h, i) => { const a = (i / NP) * TAU + I.st.t * 0.28, p = hoop(I, h, a, CR * 0.96), l = 0.9 + 1.9 * ((i * 3) % NP) / NP; return { p, q: [p[0] + 0.12 * Math.sin(I.st.t * 1.1 + i), p[1], p[2] - l * I.st.up], w: Math.cos(I.st.t * 0.7 + i * 1.9), i }; };
    function mobile(ctx, I, h, mode) {
      const L = Array.from({ length: NP }, (_, i) => toyAt(I, h, i)).sort((a, b) => a.p[1] - b.p[1]), c = MC(I, h), top = PJ([c[0], c[1], c[2] + 1.9]); ctx.lineCap = 'round';
      const ring = (r, w, col, dy = 0) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const p = PJ(hoop(I, h, (k / 40) * TAU, r)); k ? ctx.lineTo(p[0], p[1] + dy) : ctx.moveTo(p[0], p[1] + dy); } ctx.stroke(); };
      if (mode === 'cut') { ring(CR, 0.3, '#000'); for (const o of L) { const q = PJ(o.q), s = 1.12, w = s * (0.45 + 0.55 * Math.abs(o.w)); ctx.drawImage(TOY(o.i, 'k'), q[0] - w, q[1] - s * 0.35, w * 2, s * 2); } return; }
      if (mode === 'light') { K.add(ctx); ctx.strokeStyle = A.rgb(CREAM, 0.6); ctx.lineWidth = 0.035; ctx.beginPath(); for (const o of L) { const a = PJ(o.p), b = PJ(o.q); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1] - 0.2); } for (let k = 0; k < 3; k++) { const a = PJ(hoop(I, h, (k / 3) * TAU + 0.5)); ctx.moveTo(a[0], a[1]); ctx.lineTo(top[0], top[1]); } ctx.stroke(); ring(CR, 0.24, A.rgb('#ffb050', 0.25)); ring(CR, 0.05, A.rgb('#fff0c0', 0.9), -0.09); for (const o of L) { const q = PJ(o.q); K.glow(ctx, o.i & 1 ? PINK : BLUE, q[0], q[1] + 0.45, 1.1, 0.16); } K.norm(ctx); return; }
      ring(CR, 0.34, '#120c2c', 0.05); ring(CR, 0.26, '#3a3080'); ring(CR, 0.07, '#ffd68a', -0.08); ctx.fillStyle = '#2a2260'; ctx.beginPath(); ctx.arc(top[0], top[1], 0.2, 0, TAU); ctx.fill(); ctx.strokeStyle = GILT; ctx.lineWidth = 0.05; ctx.stroke();
      for (const o of L) { const q = PJ(o.q), s = 1.12, w = s * (0.45 + 0.55 * Math.abs(o.w)) * (o.w < 0 ? -1 : 1); ctx.save(); ctx.translate(q[0], q[1] + s * 0.65); ctx.scale(w / s, 1); ctx.drawImage(TOY(o.i, 'k'), -s + 0.07, -s + 0.05, s * 2, s * 2); ctx.drawImage(TOY(o.i), -s, -s, s * 2, s * 2); ctx.restore(); }
    }
    // ---- the pieces its effects are made of
    // (other auras use this one)
    V.def('puff', (g, c, v, N) => {
      const r = K.rng(31 + v * 7), m = N / 2, B = [];
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + r() * 0.5, d = N * 0.16 * (0.6 + r() * 0.5); B.push([m + Math.cos(a) * d * 1.35, m + Math.sin(a) * d * 0.6 + N * 0.05, N * (0.13 + r() * 0.07)]); }
      B.push([m - N * 0.05, m - N * 0.05, N * 0.2]);
      g.fillStyle = V.rgba(c, 1); for (const [x, y, rr] of B) { g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill(); }
      g.globalCompositeOperation = 'source-atop';
      const lg = g.createLinearGradient(0, m - N * 0.3, 0, m + N * 0.3); lg.addColorStop(0, 'rgba(255,255,255,0.6)'); lg.addColorStop(0.55, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(150,120,190,0.2)');
      g.fillStyle = lg; g.fillRect(0, 0, N, N);
    }, { vars: 3 });
    // (other auras use this one)
    V.def('bubble', (g, c, v, N) => {
      const m = N / 2, R = N * 0.42, rg = g.createRadialGradient(m, m, R * 0.55, m, m, R);
      rg.addColorStop(0, 'rgba(255,255,255,0)'); rg.addColorStop(0.8, V.rgba(c, 0.3)); rg.addColorStop(1, V.rgba(V.hot(c, 0.5), 0.95));
      g.fillStyle = rg; g.beginPath(); g.arc(m, m, R, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(m - R * 0.42, m - R * 0.42, R * 0.2, R * 0.1, -0.75, 0, TAU); g.fill();
    });
    {
      // a sheep to count, in line
      V.def('lambkin', (g, c, v, N) => { g.translate(N / 2, N * 0.48); const P = []; for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; P.push([Math.cos(a) * N * 0.21, Math.sin(a) * N * 0.135]); } g.fillStyle = V.rgba(c, 0.3); g.beginPath(); for (const [x, y] of P) { g.moveTo(x + N * 0.1, y); g.arc(x, y, N * 0.1, 0, TAU); } g.fill(); g.fillStyle = V.rgba(c, 0.35); g.beginPath(); g.ellipse(0, 0, N * 0.24, N * 0.15, 0, 0, TAU); g.fill(); V.lit(g, c, N * 0.018, 1, (p) => { P.forEach(([x, y], i) => { const a = (i / 9) * TAU; p.moveTo(x + Math.cos(a - 1.25) * N * 0.1, y + Math.sin(a - 1.25) * N * 0.1); p.arc(x, y, N * 0.1, a - 1.25, a + 1.25); }); for (const [x, d] of [[-0.14, v ? -0.07 : 0], [-0.05, v ? 0.03 : 0], [0.08, v ? -0.02 : 0], [0.16, v ? 0.08 : 0]]) { p.moveTo(x * N, N * 0.2); p.lineTo((x + d) * N, N * (v ? 0.32 : 0.36)); } }); g.save(); g.translate(N * 0.32, -N * 0.07); g.rotate(0.35); g.fillStyle = V.rgba(V.hot(c, 0.75), 1); g.beginPath(); g.ellipse(0, 0, N * 0.095, N * 0.065, 0, 0, TAU); g.ellipse(-N * 0.08, -N * 0.035, N * 0.05, N * 0.02, -0.6, 0, TAU); g.fill(); g.restore(); }, { vars: 2, size: 128 });
      V.band('stitching', 6, (g, w, N, c, i) => { g.strokeStyle = V.rgba(c, 0.35); g.lineWidth = N * 0.16; g.beginPath(); g.moveTo(-w * 0.3, 0); g.lineTo(w * 0.3, 0); g.stroke(); g.strokeStyle = V.rgba(V.hot(c, 0.6), 1); g.lineWidth = N * 0.075; g.beginPath(); g.moveTo(-w * 0.28, 0); g.lineTo(w * 0.28, 0); g.stroke(); if (i % 3 === 0) { g.lineWidth = N * 0.045; g.beginPath(); for (const a of [0.6, 2.2, 3.7, 5.3]) { g.moveTo(w * 0.5, 0); g.lineTo(w * 0.5 + Math.cos(a) * N * 0.17, Math.sin(a) * N * 0.24); } g.stroke(); } }, { size: 128 });
      // silk in three colours, sliding over itself
      V.band('dreamsilk', 12, (g, w, N, c, i) => { const T = [A.hex(PINK), A.hex(BLUE), A.hex(CREAM)], f = (k, q) => Math.sin(((i + q) / 12) * TAU + k * 2.1) * N * 0.17; for (let k = 0; k < 3; k++) for (let j = 0; j < 9; j++) { const o = (j / 8 - 0.5) * N * 0.34, a = 0.5 * (1 - Math.abs(j / 8 - 0.5) * 1.6); g.strokeStyle = V.rgba(V.hot(T[k], j === 1 ? 0.7 : 0.1), a + (j === 1 ? 0.3 : 0)); g.lineWidth = N * 0.045; g.beginPath(); g.moveTo(-w / 2 - 0.3, f(k, 0) + o); g.lineTo(w / 2 + 0.3, f(k, 1) + o); g.stroke(); } }, { size: 132 });
      // a quilt: square patches, each its own, sewn together
      V.def('quilt', (g, c, v, N) => { const n = 7, s = (N * 0.98) / n, T = [PINK, BLUE, CREAM, '#ffb898', '#a8f0d0'].map((q) => A.hex(q)); g.translate(N * 0.01, N * 0.01); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - 3, y - 3) / 3.7, k = cl((1.04 - d) * 4); if (k <= 0) continue; const col = T[(x * 2 + y * 3) % 5], z = (x + y * 2) % 5; g.save(); g.globalAlpha = k; g.translate(x * s, y * s); g.fillStyle = V.rgba(col, 0.36); g.fillRect(2, 2, s - 4, s - 4); g.save(); g.beginPath(); g.rect(3, 3, s - 6, s - 6); g.clip(); g.strokeStyle = g.fillStyle = V.rgba(V.hot(col, 0.2), 0.75); g.lineWidth = N * 0.007; g.beginPath(); if (z === 0) for (let j = -4; j < 8; j++) { g.moveTo(j * s * 0.2, s); g.lineTo(j * s * 0.2 + s, 0); } else if (z === 1) for (let j = 0; j < 9; j++) { const px = ((j % 3) + 0.5) * s / 3, py = (((j / 3) | 0) + 0.5) * s / 3; g.moveTo(px + s * 0.07, py); g.arc(px, py, s * 0.07, 0, TAU); } else if (z === 2) for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + (j / 10) * TAU, r = s * (j & 1 ? 0.15 : 0.34); j ? g.lineTo(s / 2 + Math.cos(a) * r, s / 2 + Math.sin(a) * r) : g.moveTo(s / 2, s / 2 - r); } else if (z === 3) for (let j = 1; j < 5; j++) { g.moveTo(j * s * 0.2, 0); g.lineTo(j * s * 0.2, s); g.moveTo(0, j * s * 0.2); g.lineTo(s, j * s * 0.2); } else { g.moveTo(s * 0.5, s * 0.78); g.bezierCurveTo(-s * 0.05, s * 0.42, s * 0.3, s * 0.06, s * 0.5, s * 0.34); g.bezierCurveTo(s * 0.7, s * 0.06, s * 1.05, s * 0.42, s * 0.5, s * 0.78); } z === 2 || z === 4 ? (g.closePath(), g.fill()) : g.stroke(); g.restore(); g.setLineDash([N * 0.014, N * 0.011]); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = N * 0.0065; g.strokeRect(0, 0, s, s); g.restore(); } }, { size: 336 });
      // the web of a dream-catcher
      V.def('dreamweb', (g, c, v, N) => { const m = N / 2; g.translate(m, m); const n = 12; let r = 0.95, off = 0; for (let k = 0; k < 7; k++) { const r2 = r * 0.77; V.lit(g, c, N * 0.005, 0.95 - k * 0.05, (p) => { for (let i = 0; i < n; i++) { const a = ((i + off) / n) * TAU, b = ((i + off + 0.5) / n) * TAU, e = ((i + off + 1) / n) * TAU; p.moveTo(Math.cos(a) * r * m, Math.sin(a) * r * m); p.quadraticCurveTo(Math.cos((a + b) / 2) * r * 0.9 * m, Math.sin((a + b) / 2) * r * 0.9 * m, Math.cos(b) * r2 * m, Math.sin(b) * r2 * m); p.quadraticCurveTo(Math.cos((b + e) / 2) * r * 0.9 * m, Math.sin((b + e) / 2) * r * 0.9 * m, Math.cos(e) * r * m, Math.sin(e) * r * m); } }); for (let i = 0; i < n; i += 2) { const b = ((i + off + 0.5) / n) * TAU; g.fillStyle = V.rgba(V.hot(c, 0.8), 1); g.beginPath(); g.arc(Math.cos(b) * r2 * m, Math.sin(b) * r2 * m, N * 0.008, 0, TAU); g.fill(); } r = r2; off += 0.5; } }, { size: 256 });
      V.def('zed', (g, c, v, N) => { g.lineCap = g.lineJoin = 'round'; for (const [w, a, q] of [[0.22, 0.35, 0], [0.12, 1, 0.75]]) { g.strokeStyle = V.rgba(V.hot(c, q), a); g.lineWidth = N * w; g.beginPath(); g.moveTo(N * 0.26, N * 0.27); g.quadraticCurveTo(N * 0.5, N * 0.2, N * 0.74, N * 0.27); g.lineTo(N * 0.26, N * 0.73); g.quadraticCurveTo(N * 0.5, N * 0.8, N * 0.76, N * 0.72); g.stroke(); } });
      V.def('lullstar', (g, c, v, N) => { g.translate(N / 2, N / 2); g.lineJoin = 'round'; const P = (r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * TAU, d = r * (i & 1 ? 0.52 : 1); i ? g.lineTo(Math.cos(a) * d, Math.sin(a) * d) : g.moveTo(0, -d); } g.closePath(); }; P(N * 0.28); g.strokeStyle = V.rgba(c, 0.3); g.lineWidth = N * 0.3; g.stroke(); g.strokeStyle = g.fillStyle = V.rgba(V.hot(c, 0.55), 1); g.lineWidth = N * 0.12; g.stroke(); g.fill(); });
      V.def('soapdream', (g, c, v, N) => { const m = N / 2, R = N * 0.44, q = g.createRadialGradient(m, m, R * 0.5, m, m, R); q.addColorStop(0, V.rgba(c, 0.05)); q.addColorStop(0.75, V.rgba(c, 0.3)); q.addColorStop(1, V.rgba(V.hot(c, 0.6), 1)); g.fillStyle = q; g.beginPath(); g.arc(m, m, R, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(m - R * 0.45, m - R * 0.42, R * 0.2, R * 0.1, -0.75, 0, TAU); g.fill(); g.fillStyle = V.rgba(V.hot(c, 0.6), 0.95); g.beginPath(); if (v === 0) { g.arc(m, m + R * 0.1, R * 0.36, 0.5, 5.2); g.quadraticCurveTo(m - R * 0.05, m, m + R * 0.32, m + R * 0.28); } else if (v === 1) { g.moveTo(m, m + R * 0.5); g.bezierCurveTo(m - R * 0.7, m, m - R * 0.25, m - R * 0.4, m, m - R * 0.05); g.bezierCurveTo(m + R * 0.25, m - R * 0.4, m + R * 0.7, m, m, m + R * 0.5); } else { g.rect(m - R * 0.3, m - R * 0.02, R * 0.6, R * 0.38); g.moveTo(m - R * 0.42, m); g.lineTo(m, m - R * 0.38); g.lineTo(m + R * 0.42, m); } g.fill(); }, { vars: 3 });
      V.def('paperplane', (g, c, v, N) => { const m = N / 2; g.fillStyle = V.rgba(c, 1); g.beginPath(); g.moveTo(N * 0.97, m - N * 0.03); g.lineTo(N * 0.04, N * 0.12); g.lineTo(N * 0.26, m); g.closePath(); g.fill(); g.fillStyle = '#7a6ab8'; g.beginPath(); g.moveTo(N * 0.97, m - N * 0.03); g.lineTo(N * 0.26, m); g.lineTo(N * 0.22, N * 0.78); g.lineTo(N * 0.4, m + N * 0.07); g.closePath(); g.fill(); g.fillStyle = '#c8bcf0'; g.beginPath(); g.moveTo(N * 0.97, m - N * 0.03); g.lineTo(N * 0.4, m + N * 0.07); g.lineTo(N * 0.6, N * 0.82); g.closePath(); g.fill(); });
      V.def('fluffdown', (g, c, v, N) => { g.translate(N / 2, N * 0.62); const r = K.rng(5 + v * 3); g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.8, l = N * (0.24 + 0.3 * r()); g.strokeStyle = V.rgba(V.hot(c, r() * 0.7), 0.55); g.lineWidth = N * 0.014; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a) * l * 0.6, Math.sin(a) * l * 0.4, Math.cos(a) * l, Math.sin(a) * l); g.stroke(); } g.strokeStyle = V.rgba(V.hot(c, 0.8), 1); g.lineWidth = N * 0.025; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, N * 0.26); g.stroke(); }, { vars: 2 });
      V.def('drowse', (g, c, v, N) => { const r = K.rng(9 + v * 5), m = N / 2; for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * N * 0.2, s = N * (0.14 + 0.13 * r()), x = m + Math.cos(a) * d * 1.3, y = m + Math.sin(a) * d * 0.7, q = g.createRadialGradient(x, y - s * 0.2, 0, x, y, s); q.addColorStop(0, V.rgba(V.hot(c, 0.4), 0.34)); q.addColorStop(0.7, V.rgba(c, 0.2)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } }, { vars: 3 });
    }
    const B = (z) => (I, h) => [h.x, h.y, h.z + z], PAST = [PINK, BLUE, CREAM, '#d0b0ff'], hop = (q) => 1.7 * Math.pow(Math.abs(Math.sin(q * 1.5)), 0.8);
    const ddVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { if (pass !== 'solidBack') return; mobile(ctx, I, h, ''); cloud(ctx, I, h); } },
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { if (pass === 'back') mobile(ctx, I, h, 'light'); } },
      { lo: 1, kind: 'glow', side: -1, at: B(6.5), r: 6.4, color: '#e07ac0', alpha: 0.28, pulse: [0.08, 0.9] },
      { lo: 1, kind: 'glow', at: B(0.8), side: -1, r: 4.8, sy: 0.6, color: '#ffb0a0', alpha: 0.34 },
      { lo: 2, local: 1, side: -1, at: MC, flat: [0, 0], rate: 0.4, prewarm: 6, life: [4, 5], tex: 'dreamweb', size: [2.6, 2.62, 2.65], alpha: [0, 0.5, 0.5, 0], pick: [CREAM, PINK], rot: [0, TAU], spin: [0.2, 0.2] },
      // counting them
      { kind: 'orbit', n: 5, speeds: [1, 1, 1, 1, 1], speed: 0.62, path: (I, h, i, a) => [h.x + Math.cos(a) * 4.9, h.y + Math.sin(a) * 4, h.z + 0.9 + hop(a * 2 + i * 0.7)], trail: { ribbon: 1, tex: 'stitching', tile: 2.6, time: 1.5, width: [0.34, 0.34, 0.3, 0.2], color: ['#ffffff', PINK, '#b8a0ff'], alpha: [0.95, 0.9, 0.7, 0] }, draw: (ctx, p, i, I) => { const dir = p[1] > (I.st.hy || 0) ? -1 : 1; ctx.save(); ctx.translate(p[0], BY(p[1], p[2]) - 0.45); ctx.scale(dir, 1); ctx.globalAlpha = 1; ctx.drawImage(V.tex('lambkin', PAST[i % 4], ((I.st.t * 3 + i) | 0) % 2), -1.1, -1.1, 2.2, 2.2); ctx.restore(); } },
      // planes that loop the loop
      { kind: 'orbit', n: 2, speeds: [1, -0.8], speed: 1.25, path: (I, h, i, a) => { const r = 4.3 + 0.7 * Math.cos(a * 3), s = i ? -1 : 1; return [h.x + Math.cos(a) * r * s, h.y + Math.sin(a) * r * 0.8, h.z + 5.6 + i * 1.6 + 1.5 * Math.sin(a * 3)]; }, trail: { ribbon: 1, tex: 'dreamsilk', tile: 5, time: 2.1, width: [0.2, 0.9, 1.1, 0.7], color: ['#ffffff', '#ffffff'], alpha: [1, 0.85, 0.5, 0] } },
      { solid: 1, add: 0, local: 1, at: B(3), shape: { k: 'cyl', r: 5, r0: 3.4, h: 6, fy: 0.86 }, rate: 2.2, prewarm: 4, life: [3, 4.4], speed: [2.2, 3], dir: 'tan', orbit: 0.7, tex: 'paperplane', stretch: 0.02, maxLen: 0.1, size: [0.12, 0.38, 0.38, 0.12], sj: [0.7, 1.3], alpha: [0, 1, 1, 0], pick: ['#f4ecff', '#ffe0f4', '#dcecff'] },
      // the bed
      { lo: 2, local: 1, at: B(0.05), flat: [0, 0], rate: 0.32, prewarm: 6, life: [4, 4.6], tex: 'quilt', size: [4.9, 5, 5.1], alpha: [0, 1, 1, 0], color: ['#ffffff'], rot: [0.5, 0.5], spin: [0.03, 0.03] },
      { lo: 1, local: 1, side: -1, at: B(0.6), shape: { k: 'ring', r: 4.6, r0: 3 }, rate: 4, prewarm: 5, life: [3, 4.4], speed: [0.1, 0.4], dir: 'up', orbit: 0.15, tex: 'drowse', size: [1, 1.8, 2], alpha: [0, 0.75, 0.6, 0], pick: ['#ff9ad8', '#ffc890', '#8ad0ff'] },
      { lo: 1, local: 1, side: -1, at: B(4), shape: { k: 'cyl', r: 4.8, r0: 2.6, h: 7 }, rate: 2.2, prewarm: 6, life: [4, 5.5], speed: [0.1, 0.3], dir: 'up', orbit: 0.12, tex: 'drowse', size: [0.9, 1.6, 1.7], alpha: [0, 0.6, 0.5, 0], pick: ['#ffa0c0', '#ffd090', '#8ac8ff'] },
      // loose in the air
      { local: 1, at: B(0.8), shape: { k: 'cyl', r: 5, r0: 1.6, h: 5 }, rate: 6, prewarm: 5, life: [3, 4.6], speed: [0.5, 1.1], dir: 'up', orbit: 0.2, tex: 'soapdream', size: [0.1, 0.42, 0.46, 0.5], sj: [0.5, 1.5], alpha: [0, 1, 1, 0], pick: PAST },
      { local: 1, at: B(1), shape: { k: 'cyl', r: 5.2, r0: 1.8, h: 10 }, rate: 17, prewarm: 2, life: [1, 2], speed: [0.1, 0.4], dir: 'up', orbit: 0.2, tex: 'lullstar', size: [0.03, 0.25, 0.03], sj: [0.5, 1.6], alpha: [0, 1, 0], pick: PAST, rot: [-0.4, 0.4], spin: [-0.8, 0.8] },
      { at: (I, h) => MC(I, h), shape: { k: 'disk', r: CR }, rate: 13, prewarm: 3, life: [2.6, 3.8], speed: [1.6, 2.4], dir: 'down', spread: 0.3, orbit: 0.2, tex: 'lullstar', size: [0.05, 0.14, 0.03], sj: [0.6, 1.5], alpha: [0, 1, 0.9, 0], pick: [CREAM, '#ffffff', PINK], twinkle: 3 },
      { local: 1, at: B(3), shape: { k: 'cyl', r: 5, r0: 2, h: 7 }, rate: 4, prewarm: 5, life: [3.4, 5], speed: [0.5, 0.9], dir: 'down', spread: 0.6, orbit: 0.2, tex: 'fluffdown', size: [0.2, 0.42, 0.42, 0.3], sj: [0.7, 1.3], alpha: [0, 0.95, 0.95, 0], pick: ['#fff0fa', '#e0d4ff'], rot: [-0.8, 0.8], spin: [-0.6, 0.6] },
      { at: (I, h) => { const p = K.head(h, 0.4); return [p[0], p[1], p[2] + 0.4]; }, shape: { k: 'sphere', r: 0.15 }, rate: 1.5, prewarm: 3, life: [2, 2.6], speed: [1.1, 1.5], dir: (I, h) => [0.35, 0, 1], spread: 0.15, tex: 'zed', size: [0.14, 0.42, 0.62], alpha: [0, 1, 1, 0], pick: PAST, rot: [-0.3, 0.3] },
      ...[-1, 1].map((s) => ({ kind: 'trail', ribbon: 1, tex: 'dreamsilk', tile: 4, at: (I, h) => { const f = fr(h); return atC(h, f, s * 3.2, 0, 1.2); }, time: 1.3, width: [0.5, 1.3, 0.8, 0], color: ['#ffffff', '#ffffff'], alpha: [0.95, 0.7, 0.4, 0], when: (I) => I.st.mv })),
      { lo: 1, at: B(0.7), shape: { k: 'disk', r: 2.4 }, rate: 12, life: [1, 1.8], speed: [0.1, 0.5], dir: 'up', tex: 'drowse', size: [0.8, 1.4, 1.6], alpha: [0, 0.8, 0], pick: ['#b890ff', '#ff9ae0', '#8ac0ff'], when: (I) => I.st.mv },
    ];
    SIG.daydream = {
      parts: { PUF, TOY },
      vfx: ddVfx,
      soft: 1,
      reach: { rx: 8, up: 20, dn: 6.5, mv: 5 },
      plateZ: 15.5,
      clearSolid: 0.8,
      occlude(ctx, I, h) { ctx.fillStyle = '#000'; mobile(ctx, I, h, 'cut'); cloud(ctx, I, h, 1); },
      view: { k: 0.56, y: -3.2 },
      init(I, st) { st.t = 0; st.up = 0; st.mv = 0; st.M = null; st.hy = 0; },
      tint() { return { c: [214, 196, 250], k: 0.3, e: 0.1, ol: 1.2 }; },
      light() { return { r: 11.5, c: '#f0c8ff', f: 0.6, g: 0.4 }; },
      update(I, dt, h) { const st = I.st; st.t += dt; st.up = K.ease(Math.min(1, st.t / 0.9)); st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5); st.hy = h.y; st.M = [h.x, h.y - 0.6, h.z + 11.2 + 0.14 * Math.sin(st.t * 0.8)]; },
      ground(ctx, I, h) { const dk = dkn(h); ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 5.8); g.addColorStop(0, `rgba(44,24,54,${0.5 + 0.15 * dk})`); g.addColorStop(0.75, `rgba(50,30,60,${0.38 + 0.15 * dk})`); g.addColorStop(1, 'rgba(50,30,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 5.8, 0, TAU); ctx.fill(); ctx.restore(); },
      back() {}, front() {},
    };
  }
})();
