'use strict';
/* Aurafall — cutscenes. Rare+ rolls get a reveal; Legendary gets a themed scene; Mythic and above get
   bespoke multi-phase sequences (suspense → scene → climax → title). Drawn on the overlay canvas. */
(function () {
  const A = window.A, R = A.R, TAU = A.TAU;
  const CS = (A.Cutscene = { cur: null, biomeCard: null });
  const glow = A.glowSprite;
  const E = A.ease;
  const rnd = A.rnd;

  // ---------- shared helpers ----------
  const fillBG = (ctx, W, H, stops, angle = 'v') => {
    const g = angle === 'v' ? ctx.createLinearGradient(0, 0, 0, H) : ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.75);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };
  const starfield = (ctx, W, H, t, n = 220, a = 1, seed = 1) => {
    for (let i = 0; i < n; i++) {
      const x = A.hash(i * 3.17 + seed) * W, y = A.hash(i * 7.31 + seed) * H, s = 0.5 + A.hash(i * 1.7 + seed) * 1.8;
      ctx.globalAlpha = a * (0.4 + 0.6 * Math.abs(Math.sin(t * (0.6 + A.hash(i)) + i)));
      ctx.fillStyle = i % 7 === 0 ? '#ffe9c4' : i % 5 === 0 ? '#cfe0ff' : '#ffffff';
      ctx.fillRect(x, y, s, s);
    }
    ctx.globalAlpha = 1;
  };
  const vignette = (ctx, W, H, a, col = '0,0,0') => {
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.72);
    g.addColorStop(0, 'rgba(' + col + ',0)');
    g.addColorStop(1, 'rgba(' + col + ',' + a + ')');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };
  const rays = (ctx, cx, cy, n, len, rot, col, a, wid = 0.06) => {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, len);
    g.addColorStop(0, A.rgb(col, a)); g.addColorStop(1, A.rgb(col, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const ang = rot + (i / n) * TAU;
      const w = wid * (0.7 + 0.6 * A.hash(i * 9.1));
      const L = len * (0.6 + 0.4 * A.hash(i * 3.3));
      ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang - w) * L, cy + Math.sin(ang - w) * L); ctx.lineTo(cx + Math.cos(ang + w) * L, cy + Math.sin(ang + w) * L); ctx.closePath();
    }
    ctx.fill();
  };
  const ring = (ctx, cx, cy, r, w, col, a) => {
    ctx.strokeStyle = A.rgb(col, a); ctx.lineWidth = w;
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(0.1, r), 0, TAU); ctx.stroke();
  };
  const blob = (ctx, x, y, r, col, a) => { ctx.globalAlpha = a; ctx.drawImage(glow(col), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; };
  const bolt = (ctx, x0, y0, x1, y1, col, w, depth = 0) => {
    const pts = [[x0, y0]];
    const n = 12;
    for (let i = 1; i < n; i++) {
      const u = i / n;
      pts.push([x0 + (x1 - x0) * u + rnd(-1, 1) * Math.hypot(x1 - x0, y1 - y0) * 0.05, y0 + (y1 - y0) * u + rnd(-1, 1) * 12]);
    }
    pts.push([x1, y1]);
    for (const [lw, al, c] of [[w * 6, 0.18, col], [w * 2.2, 0.5, col], [w, 1, '#ffffff']]) {
      ctx.strokeStyle = A.rgb(c, al); ctx.lineWidth = lw; ctx.lineJoin = 'round';
      ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    }
    if (depth < 2) for (let k = 0; k < 2; k++) { const p = pts[2 + Math.floor(Math.random() * 8)]; bolt(ctx, p[0], p[1], p[0] + rnd(-120, 120), p[1] + rnd(40, 160), col, w * 0.5, depth + 1); }
  };
  const playerScreen = () => {
    const p = A.Game && A.Game.player;
    if (!p) return [R.W / 2, R.H / 2];
    return R.toScreen(p.x, p.y, (p.z || 0) + 2.5);
  };
  const spaced = (ctx, text, x, y, spacing) => {
    if ('letterSpacing' in ctx) { ctx.letterSpacing = spacing + 'px'; ctx.fillText(text, x, y); ctx.letterSpacing = '0px'; return; }
    ctx.fillText(text.split('').join(String.fromCharCode(8202)), x, y);
  };
  const omen = (ctx, W, H, lines, p, col) => {
    if (!lines || !lines.length) return;
    const n = lines.length;
    const idx = Math.min(n - 1, Math.floor(p * n));
    const lp = p * n - idx;
    const a = Math.min(1, lp * 4) * Math.min(1, (1 - lp) * 5);
    const line = lines[idx];
    if (!line) return;
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const fs = A.clamp(W * 0.022, 15, 28);
    ctx.font = 'italic 500 ' + fs + 'px Cinzel, serif';
    ctx.globalAlpha = a;
    // soft dark band so the line reads on any background
    const bw = Math.min(W * 0.9, line.length * fs * 0.95 + 120);
    const bg = ctx.createRadialGradient(W / 2, H * 0.78, 0, W / 2, H * 0.78, bw / 2);
    bg.addColorStop(0, 'rgba(4,5,10,0.55)'); bg.addColorStop(0.6, 'rgba(4,5,10,0.3)'); bg.addColorStop(1, 'rgba(4,5,10,0)');
    ctx.save(); ctx.translate(W / 2, H * 0.78); ctx.scale(1, (fs * 3.2) / bw); ctx.translate(-W / 2, -H * 0.78);
    ctx.fillStyle = bg; ctx.fillRect(W / 2 - bw / 2, H * 0.78 - bw / 2, bw, bw);
    ctx.restore();
    ctx.shadowColor = col; ctx.shadowBlur = 16;
    ctx.fillStyle = '#f4efe2';
    spaced(ctx, line, W / 2, H * 0.78 + (1 - a) * 6, fs * 0.25);
    ctx.restore();
  };
  const letterbox = (ctx, W, H, k) => {
    const h = H * 0.11 * E.outCubic(A.clamp(k, 0, 1));
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, h);
    ctx.fillRect(0, H - h, W, h);
    return h;
  };

  // ---------- scenes ----------
  const SC = {};
  const sparks = (st, key, n, init) => { if (!st[key]) { st[key] = []; for (let i = 0; i < n; i++) { const p = {}; init(p, true); st[key].push(p); } } return st[key]; };

  SC.aurora = (ctx, W, H, p, t, c, st) => {
    fillBG(ctx, W, H, [[0, '#01060f'], [0.6, '#03161c'], [1, '#062824']]);
    starfield(ctx, W, H, t, 260, 0.9, 3);
    ctx.globalCompositeOperation = 'lighter';
    const bands = [[c[0], 0], [c[1], 2.1], [c[2], 4.2]];
    const inten = 0.25 + p * 0.85;
    for (const [col, off] of bands) {
      const hem = [];
      for (let x = -20; x < W + 20; x += 4) {
        const base = H * 0.32 + Math.sin(x * 0.004 + t * 0.5 + off) * H * 0.12 + Math.sin(x * 0.011 - t * 0.9 + off) * H * 0.05;
        const hh = H * (0.25 + 0.16 * Math.sin(x * 0.007 + t * 1.2 + off));
        const a = (0.1 + 0.1 * Math.sin(x * 0.02 + t * 2 + off) + 0.06 * Math.sin(x * 0.13 - t * 4 + off)) * inten;
        const g = ctx.createLinearGradient(0, base - hh, 0, base + hh * 0.25);
        g.addColorStop(0, A.rgb(col, 0)); g.addColorStop(0.55, A.rgb(col, a * 0.6)); g.addColorStop(0.8, A.rgb(col, a * 1.5)); g.addColorStop(1, A.rgb(col, 0));
        ctx.fillStyle = g; ctx.fillRect(x, base - hh, 4, hh * 1.25);
        hem.push([x, base]);
      }
      ctx.strokeStyle = A.rgb(A.mix(A.hex(col), [255, 255, 255], 0.5), 0.22 * inten);
      ctx.lineWidth = 2;
      ctx.beginPath(); hem.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke();
    }
    // reflected glow on the horizon
    blob(ctx, W / 2, H * 0.8, W * 0.45, c[0], 0.18 * inten);
    // converge to a pillar at the end
    if (p > 0.6) { const k = (p - 0.6) / 0.4; blob(ctx, W / 2, H * 0.55, H * 0.5 * k, c[0], 0.5 * k); }
    ctx.globalCompositeOperation = 'source-over';
    // mountains
    ctx.fillStyle = '#01040a';
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 40) ctx.lineTo(x, H * 0.8 - Math.abs(Math.sin(x * 0.013) * H * 0.1) - A.hash(Math.floor(x / 40)) * H * 0.05);
    ctx.lineTo(W, H); ctx.fill();
  };

  SC.inferno = (ctx, W, H, p, t, c, st, lite) => {
    fillBG(ctx, W, H, [[0, '#0a0202'], [0.6, '#2a0603'], [1, '#5a1405']]);
    ctx.globalCompositeOperation = 'lighter';
    const fl = sparks(st, 'fl', 140, (q) => { q.x = Math.random() * W; q.y = H + Math.random() * H * 0.4; q.v = 120 + Math.random() * 260; q.s = 30 + Math.random() * 90; q.c = Math.random(); });
    for (const q of fl) {
      q.y -= q.v * (1 / 60) * (0.6 + p);
      q.x += Math.sin(t * 2 + q.c * 9) * 0.8;
      if (q.y < H * (0.35 - p * 0.3)) { q.y = H + 20; q.x = Math.random() * W; }
      const k = A.clamp((H - q.y) / H, 0, 1);
      blob(ctx, q.x, q.y, q.s * (1 - k * 0.6), q.c < 0.5 ? c[0] : c[1], 0.35 * (1 - k));
    }
    blob(ctx, W / 2, H * 1.05, W * 0.7, c[0], 0.6 + p * 0.3);
    if (!lite) {
      // a dragon of light sweeping across
      const segs = 34;
      for (let j = segs - 1; j >= 0; j--) {
        const u = t * 1.4 - j * 0.09;
        const px = W / 2 + Math.cos(u) * W * 0.32 * (0.6 + p * 0.4);
        const py = H * 0.45 + Math.sin(u * 2) * H * 0.18;
        const s = (1 - j / segs) * 34 + 6;
        blob(ctx, px, py, s * 2.6, c[0], 0.6);
        blob(ctx, px, py, s * 1.1, c[1], 0.9);
        if (j === 0) { blob(ctx, px, py, 60, '#ffffff', 0.9); }
      }
    }
    const em = sparks(st, 'em', 90, (q) => { q.x = Math.random() * W; q.y = Math.random() * H; q.v = 60 + Math.random() * 120; });
    ctx.fillStyle = A.rgb(c[1], 0.9);
    for (const q of em) { q.y -= q.v / 60; q.x += Math.sin(t * 3 + q.v) * 0.6; if (q.y < 0) { q.y = H; q.x = Math.random() * W; } ctx.fillRect(q.x, q.y, 2, 2); }
    ctx.globalCompositeOperation = 'source-over';
  };

  SC.blackhole = (ctx, W, H, p, t, c, st) => {
    fillBG(ctx, W, H, [[0, '#000000'], [1, '#05030c']]);
    const cx = W / 2, cy = H / 2;
    const st2 = sparks(st, 'stars', 420, (q) => { q.a = Math.random() * TAU; q.r = Math.random() * Math.max(W, H) * 0.8 + 40; q.s = Math.random() * 1.8 + 0.4; });
    ctx.fillStyle = '#ffffff';
    for (const q of st2) {
      q.a += (30 / (q.r + 20)) * (0.3 + p * 1.6) * 0.05;
      q.r -= (0.5 + p * 4) * (200 / (q.r + 50));
      if (q.r < 20) { q.r = Math.max(W, H) * 0.8; q.a = Math.random() * TAU; }
      ctx.globalAlpha = Math.min(1, q.r / 200);
      ctx.fillRect(cx + Math.cos(q.a) * q.r, cy + Math.sin(q.a) * q.r * 0.55, q.s, q.s);
    }
    ctx.globalAlpha = 1;
    const R0 = Math.min(W, H) * (0.12 + p * 0.1);
    ctx.globalCompositeOperation = 'lighter';
    blob(ctx, cx, cy, R0 * 4, c[0], 0.5);
    for (let k = 0; k < 9; k++) {
      ctx.strokeStyle = A.rgb(k < 3 ? '#ffffff' : k % 2 ? c[0] : '#ffb84a', 0.55 - k * 0.05);
      ctx.lineWidth = 6 - k * 0.5;
      ctx.setLineDash([30 + k * 12, 14]); ctx.lineDashOffset = -t * (300 - k * 20);
      ctx.beginPath(); ctx.ellipse(cx, cy, R0 * (1.8 + k * 0.22), R0 * (0.42 + k * 0.05), -0.15, 0, TAU); ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.arc(cx, cy, R0, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    ring(ctx, cx, cy, R0 * 1.03, 3, '#ffffff', 0.9);
    ring(ctx, cx, cy, R0 * 1.12, 10, c[0], 0.35);
    // front half of disk
    for (let k = 0; k < 5; k++) {
      ctx.strokeStyle = A.rgb(k < 2 ? '#ffffff' : '#ffb84a', 0.5 - k * 0.07);
      ctx.lineWidth = 6 - k;
      ctx.beginPath(); ctx.ellipse(cx, cy, R0 * (1.8 + k * 0.22), R0 * (0.42 + k * 0.05), -0.15, 0.05, Math.PI - 0.05); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    if (p > 0.85) { ctx.fillStyle = 'rgba(0,0,0,' + (p - 0.85) / 0.15 + ')'; ctx.beginPath(); ctx.arc(cx, cy, Math.max(W, H) * ((p - 0.85) / 0.15), 0, TAU); ctx.fill(); }
  };

  SC.requiem = (ctx, W, H, p, t, c, st) => {
    fillBG(ctx, W, H, [[0, '#2a2632'], [0.5, '#141018'], [1, '#050407']]);
    // rose window
    ctx.save(); ctx.translate(W / 2, H * 0.36); ctx.rotate(t * 0.03);
    ctx.strokeStyle = 'rgba(232,224,240,' + (0.12 + p * 0.18) + ')'; ctx.lineWidth = 1.5;
    const RR = Math.min(W, H) * 0.3;
    for (let k = 1; k <= 4; k++) { ctx.beginPath(); ctx.arc(0, 0, RR * k / 4, 0, TAU); ctx.stroke(); }
    for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * RR * 0.25, Math.sin(a) * RR * 0.25); ctx.lineTo(Math.cos(a) * RR, Math.sin(a) * RR); ctx.stroke(); }
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * RR * 0.62, Math.sin(a) * RR * 0.62, RR * 0.2, 0, TAU); ctx.stroke(); }
    ctx.restore();
    // beam
    ctx.globalCompositeOperation = 'lighter';
    const bw = W * (0.05 + p * 0.12);
    const g = ctx.createLinearGradient(W / 2 - bw, 0, W / 2 + bw, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,250,240,' + (0.25 + p * 0.4) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(W / 2 - bw, 0, bw * 2, H);
    // halos appearing
    for (let k = 0; k < 3; k++) {
      const kp = A.clamp((p - k * 0.2) * 3, 0, 1);
      if (kp <= 0) continue;
      ctx.strokeStyle = 'rgba(255,248,230,' + 0.8 * kp + ')'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(W / 2, H * (0.22 + k * 0.05), W * (0.06 + k * 0.035) * E.outBack(kp), H * 0.018 * (1 + k * 0.4), 0, 0, TAU); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    // falling black feathers
    const fe = sparks(st, 'fe', 60, (q) => { q.x = Math.random() * W; q.y = Math.random() * H - H; q.v = 40 + Math.random() * 80; q.r = Math.random() * 6; q.s = 14 + Math.random() * 22; });
    for (const q of fe) {
      q.y += q.v / 60; q.x += Math.sin(t + q.r) * 1.2; q.r += 0.02;
      if (q.y > H + 40) { q.y = -40; q.x = Math.random() * W; }
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.sin(t * 1.5 + q.r) * 0.8);
      ctx.fillStyle = '#0c0a10'; ctx.strokeStyle = 'rgba(200,190,220,0.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(q.s * 0.35, q.s * 0.3, q.s * 0.15, q.s); ctx.quadraticCurveTo(0, q.s * 1.05, -q.s * 0.15, q.s); ctx.quadraticCurveTo(-q.s * 0.35, q.s * 0.3, 0, 0); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  };

  SC.prism = (ctx, W, H, p, t, c, st) => {
    fillBG(ctx, W, H, [[0, '#f6f4fb'], [1, '#d9d6e6']]);
    const cx = W / 2, cy = H * 0.5, s = Math.min(W, H) * 0.12;
    // incoming beam
    ctx.strokeStyle = 'rgba(255,255,255,1)'; ctx.lineWidth = 8;
    ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.moveTo(0, cy + s * 0.2); ctx.lineTo(cx - s * 0.3, cy); ctx.stroke();
    ctx.shadowBlur = 0;
    // rainbow fan
    ctx.globalCompositeOperation = 'multiply';
    const spread = 0.15 + p * 0.9;
    const nb = 7 + Math.floor(p * 30);
    for (let i = 0; i < nb; i++) {
      const u = i / (nb - 1) - 0.5;
      const ang = u * spread + Math.sin(t + i) * 0.01 * p + (p > 0.6 ? t * (p - 0.6) * 2 * (i % 2 ? 1 : -1) * 0.2 : 0);
      const col = A.hslRgb((i / nb) * 300, 95, 60);
      ctx.fillStyle = A.rgb(col, 0.55);
      ctx.beginPath(); ctx.moveTo(cx + s * 0.3, cy);
      ctx.lineTo(cx + Math.cos(ang - 0.02) * W, cy + Math.sin(ang - 0.02) * W);
      ctx.lineTo(cx + Math.cos(ang + 0.02) * W, cy + Math.sin(ang + 0.02) * W);
      ctx.fill();
      if (p > 0.5) {
        ctx.beginPath(); ctx.moveTo(cx - s * 0.3, cy);
        ctx.lineTo(cx + Math.cos(Math.PI + ang - 0.015) * W, cy + Math.sin(Math.PI + ang - 0.015) * W);
        ctx.lineTo(cx + Math.cos(Math.PI + ang + 0.015) * W, cy + Math.sin(Math.PI + ang + 0.015) * W);
        ctx.globalAlpha = (p - 0.5) * 2; ctx.fill(); ctx.globalAlpha = 1;
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    // prism
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.sin(t * 0.5) * 0.1);
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.9, s * 0.6); ctx.lineTo(-s * 0.9, s * 0.6); ctx.closePath();
    const pg = ctx.createLinearGradient(-s, -s, s, s);
    pg.addColorStop(0, 'rgba(255,255,255,0.95)'); pg.addColorStop(1, 'rgba(200,210,240,0.85)');
    ctx.fillStyle = pg; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  };

  SC.abyss = (ctx, W, H, p, t, c, st) => {
    fillBG(ctx, W, H, [[0, '#0a3a6a'], [0.5, '#041a3a'], [1, '#000208']]);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const x = W * (0.1 + i * 0.14) + Math.sin(t * 0.3 + i) * 40;
      ctx.save(); ctx.translate(x, -20); ctx.rotate(0.25 + Math.sin(t * 0.2 + i) * 0.05);
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgba(160,230,255,0.18)'); g.addColorStop(1, 'rgba(160,230,255,0)');
      ctx.fillStyle = g; ctx.fillRect(-30 - i * 4, 0, 60 + i * 8, H * 1.2);
      ctx.restore();
    }
    const cx = W / 2, cy = H * 0.58;
    // whirlpool
    for (let arm = 0; arm < 5; arm++) {
      ctx.strokeStyle = A.rgb(c[arm % 2 ? 1 : 0], 0.35);
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let k = 0; k <= 60; k++) {
        const u = k / 60, th = u * 7 + (arm / 5) * TAU - t * (1 + p * 4), rr = Math.min(W, H) * 0.55 * u;
        const X = cx + Math.cos(th) * rr, Y = cy + Math.sin(th) * rr * 0.45;
        if (k === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
      }
      ctx.stroke();
    }
    const bb = sparks(st, 'bub', 120, (q) => { q.x = Math.random() * W; q.y = Math.random() * H; q.s = 2 + Math.random() * 7; q.v = 30 + Math.random() * 80; });
    ctx.strokeStyle = 'rgba(200,240,255,0.7)'; ctx.lineWidth = 1.2;
    for (const q of bb) {
      q.y -= q.v / 60; const dx = cx - q.x; q.x += dx * 0.004 * p * 3;
      if (q.y < -10) { q.y = H + 10; q.x = Math.random() * W; }
      ctx.beginPath(); ctx.arc(q.x, q.y, q.s, 0, TAU); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    const dk = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * (0.1 + p * 0.5));
    dk.addColorStop(0, 'rgba(0,0,0,' + (0.6 + p * 0.4) + ')'); dk.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = dk; ctx.fillRect(0, 0, W, H);
  };

  SC.solar = (ctx, W, H, p, t, c) => {
    fillBG(ctx, W, H, [[0, '#2a0a02'], [0.55, '#a8380a'], [1, '#ffb347']]);
    const cx = W / 2, cy = H * (1.05 - E.outCubic(p) * 0.6), r = Math.min(W, H) * (0.18 + p * 0.25);
    ctx.globalCompositeOperation = 'lighter';
    blob(ctx, cx, cy, r * 4, c[2] || c[0], 0.7);
    rays(ctx, cx, cy, 28, Math.max(W, H), t * 0.1, '#fff0a0', 0.25 + p * 0.2, 0.04);
    for (let i = 0; i < 6; i++) {
      const a = t * 0.3 + i;
      ctx.strokeStyle = A.rgb(c[0], 0.5); ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 1.05, cy + Math.sin(a) * r * 1.05, r * (0.25 + 0.1 * Math.sin(t * 2 + i)), a + 0.6, a + 3.6); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#fff3a0'); g.addColorStop(1, c[0]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    // heat shimmer lines
    ctx.strokeStyle = 'rgba(255,240,200,0.12)'; ctx.lineWidth = 2;
    for (let y = H * 0.6; y < H; y += 14) { ctx.beginPath(); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y + Math.sin(x * 0.03 + t * 6 + y) * 3); ctx.stroke(); }
  };

  SC.eyes = (ctx, W, H, p, t, c, st) => {
    fillBG(ctx, W, H, [[0, '#07020c'], [1, '#000000']], 'r');
    const ey = sparks(st, 'eyes', 40, (q) => { q.x = Math.random() * W; q.y = Math.random() * H; q.s = 14 + Math.random() * 30; q.t0 = Math.random() * 0.9; });
    const [px, py] = [W / 2, H / 2];
    const drawEye = (x, y, s, open, col) => {
      ctx.globalCompositeOperation = 'lighter'; blob(ctx, x, y, s * 3, col, 0.35 * open); ctx.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.translate(x, y); ctx.scale(1, Math.max(0.02, open));
      ctx.fillStyle = '#f6eeff';
      ctx.beginPath(); ctx.moveTo(-s * 1.4, 0); ctx.quadraticCurveTo(0, -s * 1.2, s * 1.4, 0); ctx.quadraticCurveTo(0, s * 1.2, -s * 1.4, 0); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = s * 0.08; ctx.stroke();
      const dx = (px - x) * 0.02, dy = (py - y) * 0.02;
      const ix = A.clamp(dx, -s * 0.5, s * 0.5), iy = A.clamp(dy, -s * 0.3, s * 0.3);
      const g = ctx.createRadialGradient(ix, iy, 0, ix, iy, s * 0.6);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, col); g.addColorStop(1, '#1a0630');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ix, iy, s * 0.58, 0, TAU); ctx.fill();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(ix, iy, s * 0.12, s * 0.42, 0, 0, TAU); ctx.fill();
      ctx.restore();
    };
    for (const q of ey) {
      const k = A.clamp((p - q.t0 * 0.7) * 6, 0, 1);
      if (k <= 0) continue;
      const blink = Math.sin(t * 0.9 + q.x) > 0.97 ? 0.1 : 1;
      drawEye(q.x, q.y, q.s, E.outBack(k) * blink, c[0]);
    }
    if (p > 0.7) drawEye(W / 2, H / 2, Math.min(W, H) * 0.16, E.outCubic((p - 0.7) / 0.3), c[0]);
  };

  SC.genesis = (ctx, W, H, p, t, c, st) => {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.6 + 0.4 * Math.sin(t * 8);
    if (p < 0.35) {
      blob(ctx, cx, cy, 30 + p * 200 * pulse, '#ffffff', 0.9);
      blob(ctx, cx, cy, 120 + p * 400, c[2], 0.3);
    } else {
      const k = (p - 0.35) / 0.65;
      ring(ctx, cx, cy, Math.max(W, H) * E.outCubic(k), 8 * (1 - k) + 1, c[2], 1 - k);
      const ps = sparks(st, 'gen', 500, (q) => { q.a = Math.random() * TAU; q.r = 0; q.v = 40 + Math.random() * 420; q.s = 1 + Math.random() * 2.5; q.c = Math.floor(Math.random() * 3); });
      for (const q of ps) {
        q.r += q.v / 60 * (1 - k * 0.7); q.a += (0.5 / (q.r * 0.02 + 1)) * 0.02;
        const x = cx + Math.cos(q.a) * q.r, y = cy + Math.sin(q.a) * q.r * 0.6;
        ctx.fillStyle = A.rgb(c[q.c]); ctx.globalAlpha = 0.9; ctx.fillRect(x, y, q.s, q.s);
      }
      ctx.globalAlpha = 1;
      blob(ctx, cx, cy, 160 + k * 120, c[2], 0.8);
      blob(ctx, cx, cy, 50, '#ffffff', 1);
      // planets forming
      for (let i = 0; i < 4; i++) {
        const pk = A.clamp((k - i * 0.15) * 3, 0, 1);
        if (pk <= 0) continue;
        const a = t * 0.4 + i * 1.6, rr = Math.min(W, H) * (0.18 + i * 0.07);
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.45;
        ctx.globalCompositeOperation = 'source-over';
        const g = ctx.createRadialGradient(x - 6, y - 6, 2, x, y, 16 + i * 4);
        g.addColorStop(0, '#ffffff'); g.addColorStop(1, A.rgb(c[i % 3]));
        ctx.globalAlpha = pk; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, (16 + i * 4) * pk, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'lighter';
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  };

  SC.null = (ctx, W, H, p, t, c, st, lite, world) => {
    if (world) ctx.drawImage(world, 0, 0, W, H);
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = '#808080'; ctx.globalAlpha = Math.min(1, p * 3); ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    if (p > 0.35) { ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); }
    ctx.globalCompositeOperation = 'source-over';
    if (p > 0.55) {
      const k = (p - 0.55) / 0.45;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(W / 2, H / 2, Math.max(W, H) * E.inCubic(k), 0, TAU); ctx.fill();
      ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU + A.hash(i) * 0.4;
        ctx.beginPath(); let x = W / 2, y = H / 2; ctx.moveTo(x, y);
        for (let j = 0; j < 8; j++) { x += Math.cos(a + (A.hash(i * 9 + j) - 0.5)) * k * 90; y += Math.sin(a + (A.hash(i * 5 + j) - 0.5)) * k * 90; ctx.lineTo(x, y); }
        ctx.stroke();
      }
    }
    // scan glitch slices
    if (world && Math.random() < 0.3) { const y = Math.random() * H; ctx.drawImage(ctx.canvas, 0, y * R.dpr, ctx.canvas.width, 20 * R.dpr, rnd(-30, 30), y, W, 20); }
  };

  SC.galaxy = (ctx, W, H, p, t, c, st) => {
    fillBG(ctx, W, H, [[0, '#04040e'], [1, '#0a0a1e']], 'r');
    starfield(ctx, W, H, t, 300, 0.8, 11);
    const cx = W / 2, cy = H / 2;
    ctx.globalCompositeOperation = 'lighter';
    blob(ctx, cx, cy, Math.min(W, H) * 0.3, c[0], 0.6 * p + 0.2);
    const n = Math.floor(300 + p * 600);
    for (let i = 0; i < n; i++) {
      const u = A.hash(i * 1.37), arm = i % 3;
      const th = u * 7 + (arm / 3) * TAU + t * 0.25;
      const rr = Math.min(W, H) * 0.45 * u * E.outCubic(Math.min(1, p * 1.5));
      const x = cx + Math.cos(th) * rr + (A.hash(i * 7.1) - 0.5) * 30 * u, y = cy + Math.sin(th) * rr * 0.5 + (A.hash(i * 3.3) - 0.5) * 18 * u;
      ctx.fillStyle = A.rgb(arm === 2 ? c[2] : arm ? c[1] : c[0]);
      ctx.globalAlpha = 0.85 * (1 - u * 0.6);
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
    // constellation throne
    const pts = [[-0.18, 0.2], [-0.18, -0.05], [-0.1, -0.22], [0, -0.3], [0.1, -0.22], [0.18, -0.05], [0.18, 0.2], [0.1, 0.05], [-0.1, 0.05]];
    const sc = Math.min(W, H);
    const k = A.clamp((p - 0.3) / 0.6, 0, 1);
    ctx.strokeStyle = A.rgb(c[2], 0.8); ctx.lineWidth = 2;
    ctx.beginPath();
    const nl = Math.floor(k * pts.length);
    for (let i = 0; i < nl; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; ctx.moveTo(cx + a[0] * sc, cy + a[1] * sc); ctx.lineTo(cx + b[0] * sc, cy + b[1] * sc); }
    ctx.stroke();
    for (let i = 0; i < nl + 1 && i < pts.length; i++) { blob(ctx, cx + pts[i][0] * sc, cy + pts[i][1] * sc, 22, c[2], 1); }
    ctx.globalCompositeOperation = 'source-over';
  };

  SC.fall = (ctx, W, H, p, t, c, st) => {
    fillBG(ctx, W, H, [[0, '#fff3c8'], [0.4, '#ffbf6a'], [0.75, '#a8240a'], [1, '#2a0402']]);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) blob(ctx, (A.hash(i) * W + t * 20 * (i % 2 ? 1 : -1)) % W, H * 0.08 + A.hash(i * 3) * H * 0.15, 140, '#ffffff', 0.4);
    ctx.globalCompositeOperation = 'source-over';
    // falling halo
    const hy = H * (0.1 + E.inCubic(p) * 0.8);
    ctx.save(); ctx.translate(W / 2, hy); ctx.rotate(Math.sin(t * 3) * 0.2 + p * 2);
    ctx.strokeStyle = '#fff6d0'; ctx.lineWidth = 5; ctx.shadowColor = c[0]; ctx.shadowBlur = 30;
    ctx.beginPath(); ctx.ellipse(0, 0, 70, 18, 0, 0.3, TAU - 0.6); ctx.stroke();
    ctx.restore();
    const fe = sparks(st, 'fe', 70, (q) => { q.x = Math.random() * W; q.y = Math.random() * H - H; q.v = 60 + Math.random() * 120; q.r = Math.random() * 6; q.s = 16 + Math.random() * 20; });
    for (const q of fe) {
      q.y += q.v / 60; q.x += Math.sin(t + q.r) * 1.5;
      if (q.y > H + 40) { q.y = -40; q.x = Math.random() * W; }
      const burn = A.clamp(q.y / H, 0, 1);
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.sin(t * 2 + q.r) * 0.9);
      const g = ctx.createLinearGradient(0, 0, 0, q.s);
      g.addColorStop(0, '#fffaf0'); g.addColorStop(1 - burn * 0.7, '#ffd890'); g.addColorStop(1, '#ff4a1a');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(q.s * 0.35, q.s * 0.3, q.s * 0.15, q.s); ctx.quadraticCurveTo(0, q.s * 1.05, -q.s * 0.15, q.s); ctx.quadraticCurveTo(-q.s * 0.35, q.s * 0.3, 0, 0); ctx.fill();
      ctx.restore();
      if (burn > 0.5) { ctx.globalCompositeOperation = 'lighter'; blob(ctx, q.x, q.y + q.s, 10, '#ff6a1a', burn - 0.3); ctx.globalCompositeOperation = 'source-over'; }
    }
    // cracks
    if (p > 0.5) {
      ctx.strokeStyle = 'rgba(40,0,0,0.8)'; ctx.lineWidth = 2;
      const k = (p - 0.5) / 0.5;
      for (let i = 0; i < 10; i++) { ctx.beginPath(); let x = A.hash(i) * W, y = H; ctx.moveTo(x, y); for (let j = 0; j < 7 * k; j++) { x += (A.hash(i * 3 + j) - 0.5) * 80; y -= 50; ctx.lineTo(x, y); } ctx.stroke(); }
    }
  };

  SC.shatter = (ctx, W, H, p, t, c, st, lite, world) => {
    if (!st.snap && world) {
      st.snap = document.createElement('canvas');
      st.snap.width = world.width; st.snap.height = world.height;
      st.snap.getContext('2d').drawImage(world, 0, 0);
      // build shards from a jittered grid
      st.shards = [];
      const cols = 9, rows = 6;
      const P = [];
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
        const ed = i === 0 || j === 0 || i === cols || j === rows;
        P.push([(i / cols) * W + (ed ? 0 : rnd(-0.3, 0.3) * W / cols), (j / rows) * H + (ed ? 0 : rnd(-0.3, 0.3) * H / rows)]);
      }
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const a = P[j * (cols + 1) + i], b = P[j * (cols + 1) + i + 1], cc = P[(j + 1) * (cols + 1) + i + 1], d = P[(j + 1) * (cols + 1) + i];
        for (const tri of [[a, b, cc], [a, cc, d]]) {
          const mx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, my = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
          const ang = Math.atan2(my - H / 2, mx - W / 2);
          st.shards.push({ tri, mx, my, vx: Math.cos(ang) * rnd(200, 700), vy: Math.sin(ang) * rnd(200, 700) - 100, vr: rnd(-4, 4), delay: Math.hypot(mx - W / 2, my - H / 2) / Math.max(W, H) * 0.25 });
        }
      }
    }
    // prismatic void behind
    fillBG(ctx, W, H, [[0, '#ffffff'], [0.5, A.toHex(A.mix(c[1], '#ffffff', 0.4))], [1, c[2]]], 'r');
    ctx.globalCompositeOperation = 'lighter';
    rays(ctx, W / 2, H / 2, 30, Math.max(W, H), t * 0.2, c[1], 0.5, 0.05);
    ctx.globalCompositeOperation = 'source-over';
    if (!st.snap) return;
    const k = A.clamp((p - 0.45) / 0.55, 0, 1);
    for (const s of st.shards) {
      const kk = A.clamp(k - s.delay, 0, 1);
      const tt = kk * 1.4;
      ctx.save();
      ctx.translate(s.mx + s.vx * tt, s.my + s.vy * tt + 300 * tt * tt);
      ctx.rotate(s.vr * tt);
      ctx.translate(-s.mx, -s.my);
      ctx.beginPath(); ctx.moveTo(s.tri[0][0], s.tri[0][1]); ctx.lineTo(s.tri[1][0], s.tri[1][1]); ctx.lineTo(s.tri[2][0], s.tri[2][1]); ctx.closePath();
      ctx.save(); ctx.clip();
      ctx.globalAlpha = 1 - kk * 0.5;
      ctx.drawImage(st.snap, 0, 0, W, H);
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.3 + (p < 0.45 ? p : 0.5)) + ')'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }
    // spreading cracks before the break
    if (p < 0.5) {
      const cp = p / 0.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2;
      ctx.shadowColor = c[1]; ctx.shadowBlur = 12;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        ctx.beginPath(); let x = W / 2, y = H / 2; ctx.moveTo(x, y);
        for (let j = 0; j < 12 * cp; j++) { x += Math.cos(a + (A.hash(i * 9 + j) - 0.5) * 0.9) * 40; y += Math.sin(a + (A.hash(i * 5 + j) - 0.5) * 0.9) * 40; ctx.lineTo(x, y); }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    }
  };

  SC.cosmos = (ctx, W, H, p, t, c, st) => {
    ctx.fillStyle = '#020108'; ctx.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    ctx.globalCompositeOperation = 'lighter';
    if (p < 0.15) { blob(ctx, cx, cy, 20 + p * 200, '#ffffff', 1); }
    else {
      const k = (p - 0.15) / 0.85;
      const neb = sparks(st, 'neb', 26, (q) => { q.a = Math.random() * TAU; q.v = 0.3 + Math.random(); q.s = 0.15 + Math.random() * 0.3; q.c = Math.floor(Math.random() * 3); });
      for (const q of neb) {
        const rr = Math.max(W, H) * 0.55 * E.outCubic(k) * q.v;
        blob(ctx, cx + Math.cos(q.a + t * 0.05) * rr, cy + Math.sin(q.a + t * 0.05) * rr * 0.7, Math.max(W, H) * q.s, c[q.c], 0.28);
      }
      starfield(ctx, W, H, t, Math.floor(400 * k), 1, 21);
      for (let g = 0; g < 6; g++) {
        const gk = A.clamp((k - g * 0.1) * 3, 0, 1);
        const gx = cx + Math.cos(g * 1.7) * W * 0.33, gy = cy + Math.sin(g * 2.3) * H * 0.3;
        for (let i = 0; i < 70; i++) {
          const u = i / 70, th = u * 6 + (i % 2) * Math.PI + t * 0.5;
          ctx.fillStyle = A.rgb(c[g % 3]); ctx.globalAlpha = gk * (1 - u);
          ctx.fillRect(gx + Math.cos(th) * u * 50 * gk, gy + Math.sin(th) * u * 22 * gk, 2, 2);
        }
      }
      ctx.globalAlpha = 1;
      blob(ctx, cx, cy, 200 * (1 - k) + 60, '#ffffff', 0.9);
    }
    ctx.globalCompositeOperation = 'source-over';
  };

  SC.heaven = (ctx, W, H, p, t, c, st) => {
    fillBG(ctx, W, H, [[0, '#fff9ea'], [0.5, '#ffe7b0'], [1, '#bfd8ff']]);
    // parting clouds
    ctx.globalCompositeOperation = 'source-over';
    const part = E.inOutCubic(Math.min(1, p * 1.5));
    for (let i = 0; i < 18; i++) {
      const side = i % 2 ? 1 : -1;
      const bx = W / 2 + side * (W * 0.12 + part * W * 0.5) + side * A.hash(i) * W * 0.3;
      const by = A.hash(i * 3.3) * H;
      ctx.globalAlpha = 0.85;
      ctx.drawImage(glow('#ffffff'), bx - 220, by - 140, 440, 280);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter';
    rays(ctx, W / 2, H * 0.3, 40, Math.max(W, H), t * 0.05, '#fff2c0', 0.3 + p * 0.3, 0.03);
    // halos
    for (let k = 0; k < 4; k++) {
      const kp = A.clamp((p - k * 0.12) * 2.5, 0, 1);
      ctx.strokeStyle = A.rgb(c[2], 0.8 * kp); ctx.lineWidth = 4 - k * 0.6;
      ctx.beginPath(); ctx.ellipse(W / 2, H * 0.3, W * (0.08 + k * 0.06) * E.outBack(kp), H * (0.03 + k * 0.012), Math.sin(t * 0.5 + k) * 0.1, 0, TAU); ctx.stroke();
    }
    // six wings silhouette
    const wk = A.clamp((p - 0.35) / 0.5, 0, 1);
    if (wk > 0) {
      ctx.globalCompositeOperation = 'lighter';
      for (const [rot, s] of [[-0.6, 0.8], [0, 1], [0.6, 0.85]]) {
        for (const side of [-1, 1]) {
          ctx.save(); ctx.translate(W / 2, H * 0.5); ctx.scale(side, 1); ctx.rotate(-rot - Math.sin(t * 2) * 0.05);
          for (let f = 0; f < 9; f++) {
            const u = f / 9;
            ctx.save(); ctx.translate(u * W * 0.22 * s * wk, -Math.sin(u * 1.9) * H * 0.12 * s * wk); ctx.rotate(-0.2 - u * 0.7);
            const L = H * (0.08 + u * 0.12) * s * wk;
            const g = ctx.createLinearGradient(0, 0, 0, L);
            g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(1, A.rgb(c[2], 0.2));
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.25, L * 0.3, L * 0.1, L); ctx.quadraticCurveTo(0, L * 1.05, -L * 0.1, L); ctx.quadraticCurveTo(-L * 0.25, L * 0.3, 0, 0); ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        }
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  };

  SC.clock = (ctx, W, H, p, t, c, st) => {
    fillBG(ctx, W, H, [[0, '#1a1408'], [1, '#050402']], 'r');
    const cx = W / 2, cy = H / 2, r = Math.min(W, H) * 0.36;
    const col = c[0] === '#ffffff' ? '#e8d08a' : c[0];
    const gearDraw = (x, y, gr, teeth, rot, a) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.strokeStyle = A.rgb(col, a); ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) ctx.arc(0, 0, i % 2 ? gr * 0.86 : gr, (i / (teeth * 2)) * TAU, ((i + 1) / (teeth * 2)) * TAU);
      ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, gr * 0.3, 0, TAU); ctx.stroke();
      ctx.restore();
    };
    const speed = p < 0.7 ? Math.pow(p / 0.7, 3) * 60 : 0;
    st.ang = (st.ang || 0) + speed / 60;
    gearDraw(cx - r * 1.1, cy - r * 0.6, r * 0.5, 16, st.ang * 0.1, 0.3);
    gearDraw(cx + r * 1.15, cy + r * 0.5, r * 0.6, 20, -st.ang * 0.08, 0.3);
    gearDraw(cx + r * 0.9, cy - r * 0.9, r * 0.3, 10, st.ang * 0.2, 0.25);
    ctx.globalCompositeOperation = 'lighter';
    blob(ctx, cx, cy, r * 1.4, col, 0.25);
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = A.rgb(col, 0.95); ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
    ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r * 0.9, 0, TAU); ctx.stroke();
    const NUM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    ctx.fillStyle = A.rgb(col, 0.95);
    ctx.font = '700 ' + Math.round(r * 0.12) + 'px Cinzel, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU - Math.PI / 2; ctx.fillText(NUM[i], cx + Math.cos(a) * r * 0.75, cy + Math.sin(a) * r * 0.75); }
    const hand = (a, len, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len); ctx.stroke(); };
    ctx.strokeStyle = '#fff6e0';
    hand(st.ang * 0.08 - Math.PI / 2, r * 0.45, 8);
    hand(st.ang - Math.PI / 2, r * 0.7, 5);
    if (p >= 0.7) {
      // time stops: crack + infinity
      const k = (p - 0.7) / 0.3;
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - r * 0.2, cy - r); for (let i = 0; i < 8; i++) ctx.lineTo(cx + (A.hash(i) - 0.5) * r * 0.4, cy - r + (i + 1) * r * 0.25 * k); ctx.stroke();
      ctx.strokeStyle = A.rgb(c[1] || col, k); ctx.lineWidth = 6; ctx.shadowColor = c[1] || col; ctx.shadowBlur = 20;
      ctx.beginPath();
      for (let q = 0; q <= 80; q++) { const s = (q / 80) * TAU, d = 1 + Math.sin(s) * Math.sin(s); const X = cx + (Math.cos(s) / d) * r * 0.5, Y = cy + ((Math.sin(s) * Math.cos(s)) / d) * r * 0.5; if (q === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); }
      ctx.stroke(); ctx.shadowBlur = 0;
    }
  };

  SC.paradox = (ctx, W, H, p, t, c, st, lite, world) => {
    const beat = Math.floor(t * 3) % 2;
    ctx.fillStyle = beat ? '#ffffff' : '#000000'; ctx.fillRect(0, 0, W, H);
    // warped checker
    const cs = 60;
    ctx.fillStyle = beat ? '#000' : '#fff';
    for (let y = 0; y < H + cs; y += cs) for (let x = 0; x < W + cs; x += cs) {
      if (((x / cs + y / cs) | 0) % 2) continue;
      const dx = x - W / 2, dy = y - H / 2, d = Math.hypot(dx, dy);
      const tw = Math.sin(d * 0.01 - t * 3) * 0.3 * p;
      ctx.save(); ctx.translate(x, y); ctx.rotate(tw); ctx.globalAlpha = 0.25; ctx.fillRect(-cs / 2, -cs / 2, cs, cs); ctx.restore();
    }
    ctx.globalAlpha = 1;
    // penrose triangle
    const cx = W / 2, cy = H / 2, s = Math.min(W, H) * 0.22;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.4);
    const cols2 = beat ? ['#111', '#555', '#999'] : ['#eee', '#aaa', '#666'];
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.rotate((i / 3) * TAU);
      ctx.fillStyle = cols2[i];
      ctx.beginPath(); ctx.moveTo(-s, s * 0.58); ctx.lineTo(s * 0.0, -s * 1.15); ctx.lineTo(s * 0.25, -s * 0.72); ctx.lineTo(-s * 0.5, s * 0.58); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    // accent red tear
    ctx.fillStyle = c[2];
    ctx.globalAlpha = 0.85;
    ctx.fillRect(0, H * (0.5 + Math.sin(t * 7) * 0.3), W, 3 + p * 6);
    ctx.globalAlpha = 1;
    if (world && Math.random() < 0.25) { ctx.globalCompositeOperation = 'difference'; ctx.drawImage(world, rnd(-40, 40), 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  };

  SC.lastlight = (ctx, W, H, p, t, c) => {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    if (p < 0.3) return;
    const k = (p - 0.3) / 0.7;
    ctx.globalCompositeOperation = 'lighter';
    const beat = 0.85 + 0.15 * Math.max(0, Math.sin(t * 5));
    blob(ctx, W / 2, H / 2, (6 + k * k * Math.max(W, H) * 0.6) * beat, c[2], 0.9);
    blob(ctx, W / 2, H / 2, (3 + k * 120) * beat, '#ffffff', 1);
    if (k > 0.4) rays(ctx, W / 2, H / 2, 60, Math.max(W, H) * (k - 0.3) * 1.5, t * 0.03, '#fffbe8', (k - 0.4) * 0.7, 0.02);
    ctx.globalCompositeOperation = 'source-over';
  };

  SC.moon = (ctx, W, H, p, t, c) => {
    fillBG(ctx, W, H, [[0, '#02030f'], [1, '#0a1030']]);
    starfield(ctx, W, H, t, 300, 1, 5);
    const r = Math.min(W, H) * (0.15 + p * 0.2), cx = W / 2, cy = H * (0.95 - E.outCubic(p) * 0.45);
    ctx.globalCompositeOperation = 'lighter';
    blob(ctx, cx, cy, r * 3.5, c[0], 0.6);
    ctx.globalCompositeOperation = 'source-over';
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#a8b0d8');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(90,100,150,0.35)';
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(cx + (A.hash(i) - 0.5) * r * 1.2, cy + (A.hash(i * 3) - 0.5) * r * 1.2, r * (0.05 + A.hash(i * 7) * 0.12), 0, TAU); ctx.fill(); }
    // crown above
    if (p > 0.5) {
      const k = (p - 0.5) / 0.5;
      ctx.fillStyle = A.rgb(c[1], k);
      ctx.beginPath(); const y0 = cy - r * 1.1;
      ctx.moveTo(cx - r * 0.5, y0);
      for (let i = 0; i <= 6; i++) ctx.lineTo(cx - r * 0.5 + (i / 6) * r, y0 - (i % 2 ? r * 0.15 : r * 0.38) * k);
      ctx.lineTo(cx + r * 0.5, y0 + r * 0.06); ctx.lineTo(cx - r * 0.5, y0 + r * 0.06); ctx.fill();
    }
  };

  SC.storm = (ctx, W, H, p, t, c, st) => {
    fillBG(ctx, W, H, [[0, '#05070e'], [1, '#1a2236']]);
    for (let l = 0; l < 3; l++) {
      for (let i = 0; i < 12; i++) {
        const x = ((A.hash(i + l * 20) * W * 1.4 + t * (20 + l * 15)) % (W * 1.4)) - W * 0.2;
        ctx.globalAlpha = 0.35;
        ctx.drawImage(glow(l === 2 ? '#3a4660' : '#222a3c'), x - 260, H * (0.05 + l * 0.12) - 120 + A.hash(i * 3) * 80, 520, 240);
      }
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(180,200,255,0.35)'; ctx.lineWidth = 1;
    for (let i = 0; i < 160; i++) { const x = (A.hash(i) * W + t * 600) % W, y = (A.hash(i * 3) * H + t * 900) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 22); ctx.stroke(); }
    st.next = (st.next || 0) - 1 / 60;
    if (st.next <= 0) { st.next = 0.25 + Math.random() * (0.8 - p * 0.6); st.flash = 1; st.bx = rnd(0.15, 0.85) * W; }
    if (st.flash > 0) {
      ctx.globalCompositeOperation = 'lighter';
      bolt(ctx, st.bx, 0, st.bx + rnd(-100, 100), H * rnd(0.6, 1), c[0], 3);
      ctx.fillStyle = 'rgba(200,215,255,' + st.flash * 0.35 + ')'; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      st.flash -= 0.2;
    }
  };

  SC.frost = (ctx, W, H, p, t, c, st) => {
    fillBG(ctx, W, H, [[0, '#0a1a2e'], [1, '#2a5a8a']], 'r');
    if (!st.br) {
      st.br = [];
      const grow = (x, y, a, len, d) => {
        if (d > 5 || len < 6) return;
        const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
        st.br.push([x, y, x2, y2, d]);
        grow(x2, y2, a + rnd(-0.2, 0.2), len * 0.8, d + 1);
        grow(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5, a + 0.9, len * 0.5, d + 1);
        grow(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5, a - 0.9, len * 0.5, d + 1);
      };
      for (let i = 0; i < 18; i++) {
        const side = i % 4;
        let x, y, a;
        if (side === 0) { x = A.hash(i) * W; y = 0; a = Math.PI / 2; } else if (side === 1) { x = A.hash(i) * W; y = H; a = -Math.PI / 2; } else if (side === 2) { x = 0; y = A.hash(i) * H; a = 0; } else { x = W; y = A.hash(i) * H; a = Math.PI; }
        grow(x, y, a + rnd(-0.4, 0.4), Math.min(W, H) * 0.12, 0);
      }
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (const [x0, y0, x1, y1, d] of st.br) {
      const k = A.clamp(p * 6 - d, 0, 1);
      if (k <= 0) continue;
      ctx.strokeStyle = A.rgb(c[0], 0.8); ctx.lineWidth = 3.5 - d * 0.5;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    const sf = sparks(st, 'sf', 120, (q) => { q.x = Math.random() * W; q.y = Math.random() * H; q.v = 20 + Math.random() * 50; q.s = 1 + Math.random() * 3; });
    ctx.fillStyle = '#ffffff';
    for (const q of sf) { q.y += q.v / 60; q.x += Math.sin(t + q.v) * 0.5; if (q.y > H) q.y = 0; ctx.beginPath(); ctx.arc(q.x, q.y, q.s, 0, TAU); ctx.fill(); }
    vignette(ctx, W, H, 0.6 * p, '230,245,255');
  };

  SC.mirage = (ctx, W, H, p, t, c) => {
    fillBG(ctx, W, H, [[0, '#ff9a4a'], [0.45, '#ffd890'], [0.55, '#e8b870'], [1, '#a8703a']]);
    ctx.globalCompositeOperation = 'lighter';
    blob(ctx, W / 2, H * 0.4, H * 0.5, '#fff6c0', 0.8);
    ctx.globalCompositeOperation = 'source-over';
    for (let l = 0; l < 4; l++) {
      ctx.fillStyle = A.rgb(A.mix('#c8884a', '#6a3a1a', l / 3));
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 20) ctx.lineTo(x, H * (0.55 + l * 0.11) + Math.sin(x * 0.004 + l * 2 + t * 0.2) * 30 + Math.sin(x * 0.03 + t * 4) * 2 * (1 - l / 4));
      ctx.lineTo(W, H); ctx.fill();
    }
    // ghost figures
    for (let i = 0; i < 5; i++) {
      const a = Math.max(0, Math.sin(t * 1.3 + i * 1.7)) * p;
      const x = W * (0.15 + i * 0.18), y = H * 0.56;
      ctx.globalAlpha = a * 0.6;
      ctx.fillStyle = c[1];
      ctx.fillRect(x - 8, y - 50, 16, 20); ctx.fillRect(x - 6, y - 64, 12, 12); ctx.fillRect(x - 14, y - 50, 5, 18); ctx.fillRect(x + 9, y - 50, 5, 18); ctx.fillRect(x - 8, y - 30, 7, 20); ctx.fillRect(x + 1, y - 30, 7, 20);
    }
    ctx.globalAlpha = 1;
  };

  SC.eclipse = (ctx, W, H, p, t, c) => {
    fillBG(ctx, W, H, [[0, '#1a0204'], [1, '#050001']], 'r');
    starfield(ctx, W, H, t, 140, 0.6, 9);
    const cx = W / 2, cy = H * 0.45, r = Math.min(W, H) * 0.18;
    const mx = cx + (1 - E.inOutCubic(Math.min(1, p * 1.2))) * r * 2.4;
    ctx.globalCompositeOperation = 'lighter';
    const tot = Math.max(0, 1 - Math.abs(mx - cx) / (r * 0.5));
    blob(ctx, cx, cy, r * (3 + tot * 2), c[0], 0.6 + tot * 0.3);
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU + t * 0.05, len = r * (1.1 + 0.6 * A.noise1(i * 2.1 + t * 1.5) * (0.3 + tot));
      ctx.strokeStyle = A.rgb(c[0], 0.6); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#ffe0c0'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#050001'; ctx.beginPath(); ctx.arc(mx, cy, r * 1.01, 0, TAU); ctx.fill();
    if (tot > 0.9) { ctx.globalCompositeOperation = 'lighter'; blob(ctx, cx + r * 0.7, cy - r * 0.7, r * 0.8, '#ffffff', (tot - 0.9) * 10); ctx.globalCompositeOperation = 'source-over'; }
  };

  SC.supernova = (ctx, W, H, p, t, c, st) => {
    ctx.fillStyle = '#01010a'; ctx.fillRect(0, 0, W, H);
    starfield(ctx, W, H, t, 260, 0.9, 13);
    const cx = W / 2, cy = H / 2;
    ctx.globalCompositeOperation = 'lighter';
    if (p < 0.55) {
      const k = p / 0.55;
      const r = 40 + Math.sin(t * (6 + k * 20)) * 6 + k * 90;
      blob(ctx, cx, cy, r * 3, A.toHex(A.mix(c[1], '#ff3a1a', k)), 0.7);
      blob(ctx, cx, cy, r, '#ffffff', 0.9);
    } else if (p < 0.65) {
      const k = (p - 0.55) / 0.1;
      blob(ctx, cx, cy, 140 * (1 - k) + 10, '#ffffff', 1);
    } else {
      const k = (p - 0.65) / 0.35;
      ring(ctx, cx, cy, Math.max(W, H) * E.outCubic(k), 16 * (1 - k) + 2, c[1], 1 - k * 0.7);
      ring(ctx, cx, cy, Math.max(W, H) * 0.7 * E.outCubic(k), 6, c[2], 1 - k);
      const d = sparks(st, 'deb', 300, (q) => { q.a = Math.random() * TAU; q.v = 200 + Math.random() * 900; q.c = Math.floor(Math.random() * 3); });
      for (const q of d) { const rr = q.v * k; ctx.fillStyle = A.rgb(c[q.c]); ctx.fillRect(cx + Math.cos(q.a) * rr, cy + Math.sin(q.a) * rr, 3, 3); }
      for (let i = 0; i < 8; i++) blob(ctx, cx + Math.cos(i) * k * 300, cy + Math.sin(i * 1.3) * k * 200, 260 * k, c[i % 3], 0.25);
      blob(ctx, cx, cy, 120, '#ffffff', 1 - k);
    }
    ctx.globalCompositeOperation = 'source-over';
  };

  SC.dream = (ctx, W, H, p, t, c, st) => {
    fillBG(ctx, W, H, [[0, '#ffd6f2'], [0.5, '#d8e8ff'], [1, '#fff4d6']]);
    for (let i = 0; i < 14; i++) {
      ctx.globalAlpha = 0.7;
      ctx.drawImage(glow('#ffffff'), ((A.hash(i) * W + t * 15 * (i % 2 ? 1 : -1)) % (W + 400)) - 200, A.hash(i * 5) * H - 100, 400, 220);
    }
    ctx.globalAlpha = 1;
    const bf = sparks(st, 'bf', 18, (q) => { q.x = Math.random() * W; q.y = Math.random() * H; q.vx = rnd(-40, 40); q.vy = rnd(-30, 10); q.c = Math.floor(Math.random() * 3); q.ph = Math.random() * 6; });
    for (const q of bf) {
      q.x += q.vx / 60; q.y += q.vy / 60 + Math.sin(t * 2 + q.ph) * 0.5;
      if (q.x < -20) q.x = W + 20; if (q.x > W + 20) q.x = -20; if (q.y < -20) q.y = H + 20; if (q.y > H + 20) q.y = -20;
      const f = Math.abs(Math.sin(t * 10 + q.ph));
      ctx.fillStyle = A.rgb(c[q.c], 0.9);
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(q.x + sd * 7 * f, q.y - 3, 8 * f, 10, sd * 0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(q.x + sd * 5 * f, q.y + 6, 5 * f, 6, sd * 0.4, 0, TAU); ctx.fill(); }
    }
    const bb = sparks(st, 'bb', 50, (q) => { q.x = Math.random() * W; q.y = Math.random() * H; q.s = 6 + Math.random() * 26; q.v = 20 + Math.random() * 40; });
    for (const q of bb) {
      q.y -= q.v / 60; if (q.y < -40) { q.y = H + 40; q.x = Math.random() * W; }
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(q.x, q.y, q.s, 0, TAU); ctx.stroke();
      ctx.fillStyle = A.hsl(t * 40 + q.s * 10, 90, 85, 0.25); ctx.fill();
    }
    ctx.globalCompositeOperation = 'lighter';
    blob(ctx, W / 2, H / 2, Math.min(W, H) * (0.2 + p * 0.4), c[0], 0.5);
    ctx.globalCompositeOperation = 'source-over';
  };

  SC.glitch = (ctx, W, H, p, t, c, st, lite, world) => {
    if (world) ctx.drawImage(world, 0, 0, W, H);
    ctx.fillStyle = 'rgba(0,0,0,' + (0.3 + p * 0.5) + ')'; ctx.fillRect(0, 0, W, H);
    // rgb split slices
    if (world) {
      for (let i = 0; i < 8 + p * 20; i++) {
        const y = Math.random() * H, h = 4 + Math.random() * 40;
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.5;
        ctx.drawImage(world, 0, y * R.dpr, world.width, h * R.dpr, rnd(-60, 60) * p, y, W, h);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    // falling code
    ctx.font = '16px monospace';
    for (let i = 0; i < 60; i++) {
      const x = (i * 37) % W, y = ((t * (120 + (i % 7) * 40)) + i * 97) % H;
      ctx.fillStyle = A.rgb(c[i % 2 ? 0 : 1], 0.8);
      ctx.fillText(String.fromCharCode(0x30a0 + ((i * 13 + Math.floor(t * 10)) % 96)), x, y);
    }
    // error windows
    const nw = Math.floor(p * 8);
    for (let i = 0; i < nw; i++) {
      const x = A.hash(i * 3.1) * (W - 300) + 20, y = A.hash(i * 7.7) * (H - 140) + 20;
      ctx.fillStyle = '#0c0c10'; ctx.fillRect(x, y, 280, 110);
      ctx.fillStyle = c[i % 2 ? 0 : 1]; ctx.fillRect(x, y, 280, 22);
      ctx.fillStyle = '#000'; ctx.font = '700 13px "Chakra Petch", monospace'; ctx.fillText('aura.sys', x + 8, y + 15);
      ctx.fillStyle = '#e8e8e8'; ctx.font = '13px "Chakra Petch", monospace';
      ctx.fillText(['FATAL: reality.dll not found', 'segfault at 0x00AURA', 'luck overflow: value > MAX', 'rendering you failed (successfully)'][i % 4], x + 10, y + 56);
      ctx.strokeStyle = c[0]; ctx.strokeRect(x + 0.5, y + 0.5, 279, 109);
    }
    // noise blocks
    for (let i = 0; i < 30 * p; i++) { ctx.fillStyle = A.pick([c[0], c[1], '#ffffff', '#000000']); ctx.fillRect(Math.random() * W, Math.random() * H, Math.random() * 80, Math.random() * 12); }
  };

  // lighter scenes for Legendary themes
  SC.wind = (ctx, W, H, p, t, c, st) => {
    fillBG(ctx, W, H, [[0, '#0a1a24'], [1, '#1a3a4a']]);
    ctx.strokeStyle = A.rgb(c[0], 0.5); ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const y = A.hash(i) * H, off = (t * (400 + A.hash(i * 3) * 500) + A.hash(i * 7) * W) % (W + 400) - 200;
      ctx.beginPath();
      for (let k = 0; k < 12; k++) ctx.lineTo(off + k * 20, y + Math.sin(k * 0.5 + t * 5 + i) * 8);
      ctx.stroke();
    }
    const lf = sparks(st, 'lf', 60, (q) => { q.a = Math.random() * TAU; q.r = Math.random() * Math.min(W, H) * 0.45; q.s = 4 + Math.random() * 6; });
    for (const q of lf) {
      q.a += (2 + p * 6) / 60 * (1 + 60 / (q.r + 20));
      const x = W / 2 + Math.cos(q.a) * q.r, y = H / 2 + Math.sin(q.a) * q.r * 0.5;
      ctx.save(); ctx.translate(x, y); ctx.rotate(q.a * 3); ctx.fillStyle = A.rgb(c[2] || c[0]); ctx.fillRect(-q.s, -q.s / 2, q.s * 2, q.s); ctx.restore();
    }
  };
  SC.bloom = (ctx, W, H, p, t, c, st) => {
    fillBG(ctx, W, H, [[0, '#06140a'], [1, '#143a1a']], 'r');
    const cx = W / 2, cy = H / 2;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      ctx.strokeStyle = A.rgb(c[0], 0.8); ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      const k = E.outCubic(Math.min(1, p * 1.3));
      for (let s = 0; s <= 20; s++) { const u = s / 20 * k; const rr = u * Math.max(W, H) * 0.6; ctx.lineTo(cx + Math.cos(a + Math.sin(u * 6) * 0.3) * rr, cy + Math.sin(a + Math.sin(u * 6) * 0.3) * rr); }
      ctx.stroke();
    }
    const pk = A.clamp((p - 0.4) / 0.6, 0, 1);
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate((i / 8) * TAU + t * 0.2);
      ctx.fillStyle = A.rgb(c[2] || c[0], 0.8);
      ctx.beginPath(); ctx.ellipse(0, -Math.min(W, H) * 0.12 * pk, Math.min(W, H) * 0.05 * pk, Math.min(W, H) * 0.12 * pk, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
  };
  SC.voidlite = (ctx, W, H, p, t, c) => {
    fillBG(ctx, W, H, [[0, '#0a0412'], [1, '#000000']], 'r');
    ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      ctx.strokeStyle = A.rgb(c[0], 0.6); ctx.lineWidth = 6;
      ctx.beginPath();
      for (let k = 0; k <= 20; k++) {
        const u = k / 20, rr = Math.max(W, H) * (0.75 - u * 0.6 * E.outCubic(p));
        ctx.lineTo(W / 2 + Math.cos(a + Math.sin(u * 5 + t * 2 + i) * 0.2) * rr, H / 2 + Math.sin(a + Math.sin(u * 5 + t * 2 + i) * 0.2) * rr);
      }
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'lighter';
    blob(ctx, W / 2, H / 2, Math.min(W, H) * 0.3 * p, c[0], 0.6);
    ctx.globalCompositeOperation = 'source-over';
  };

  // ---------- the Legendary cutscene: one ritual for every Legendary, painted in that aura's colours ----------
  const hexRGB = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const lum = (h) => { const [r, g, b] = hexRGB(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const legPal = (c) => {
    const byL = c.slice().sort((a, b) => lum(a) - lum(b));
    const main = lum(c[0]) > 60 ? c[0] : byL[2];
    const rest = c.filter((x) => x !== main);
    const accent = rest.length ? rest.slice().sort((a, b) => lum(b) - lum(a))[0] : '#ffffff';
    const dk = lum(byL[0]) < 50 ? hexRGB(byL[0]) : [0, 0, 0], d = hexRGB(main).map((v, i) => Math.round(v * (dk === undefined ? 0.15 : lum(byL[0]) < 50 ? 0.06 : 0.15) + dk[i] * 0.6));
    return { main, accent: lum(accent) > 40 ? accent : '#ffffff', deep: d.join(',') };
  };
  SC.legend = (ctx, W, H, p, t, c, st) => {
    const P = st.pal || (st.pal = legPal(c));
    const [px, py] = playerScreen();
    const M = Math.min(W, H), Rg = M * 0.3, sq = 0.42;
    // the world sinks into the aura's own dusk
    const bg = ctx.createRadialGradient(px, py, M * 0.05, px, py, Math.max(W, H) * 0.8);
    bg.addColorStop(0, A.rgb(P.main, 0.16 + 0.14 * p));
    bg.addColorStop(0.45, 'rgba(' + P.deep + ',' + (0.55 + 0.2 * p) + ')');
    bg.addColorStop(1, 'rgba(' + P.deep + ',0.92)');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    // light rays turning slowly behind everything
    rays(ctx, px, py, 16, Math.max(W, H) * (0.45 + 0.4 * p), t * 0.12, P.main, 0.08 + 0.16 * p, 0.035);
    // a sigil draws itself on the ground: two rings writing in opposite directions, then its runes
    const draw = E.outCubic(A.clamp(p / 0.55, 0, 1));
    ctx.save(); ctx.translate(px, py + M * 0.035); ctx.scale(1, sq);
    for (const [r, dir, col, w] of [[Rg, 1, P.main, 3], [Rg * 0.78, -1, P.accent, 2], [Rg * 1.12, 1, P.accent, 1.2]]) {
      const a0 = t * 0.35 * dir;
      for (const [lw, al] of [[w * 5, 0.18], [w, 0.95]]) {
        ctx.strokeStyle = A.rgb(lw > w ? col : '#ffffff', al * (lw > w ? 1 : 0.55 + 0.45 * p)); ctx.lineWidth = lw;
        ctx.beginPath(); ctx.arc(0, 0, r, a0, a0 + dir * TAU * draw, dir < 0); ctx.stroke();
      }
    }
    const runes = 12;
    for (let i = 0; i < runes; i++) {
      const on = A.clamp((p - 0.18 - i * 0.03) / 0.12, 0, 1);
      if (on <= 0) continue;
      const a = (i / runes) * TAU - t * 0.35, r = Rg * 0.89;
      const x = Math.cos(a) * r, y = Math.sin(a) * r, s = 7 + 5 * on;
      ctx.fillStyle = A.rgb(i % 3 ? P.accent : P.main, 0.9 * on);
      ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.45, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.45, y); ctx.closePath(); ctx.fill();
    }
    // pulses rolling outward from the centre, like a heartbeat in the floor
    for (let k = 0; k < 3; k++) {
      const f = (t * 0.9 + k / 3) % 1;
      ctx.strokeStyle = A.rgb(P.main, 0.5 * (1 - f) * (0.3 + 0.7 * p)); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, Rg * (0.15 + f * 1.1), 0, TAU); ctx.stroke();
    }
    ctx.restore();
    // motes spiral in from all around and feed the centre
    for (let i = 0; i < 70; i++) {
      const h0 = A.hash(i * 4.7), f = (t * (0.35 + 0.35 * A.hash(i * 1.3)) + h0) % 1;
      const r = Math.max(W, H) * 0.62 * (1 - E.inCubic(f)), a = h0 * TAU + f * 2.4 * (i % 2 ? 1 : -1);
      const x = px + Math.cos(a) * r, y = py + Math.sin(a) * r * 0.7;
      const a2 = a - 0.08 * (i % 2 ? 1 : -1), r2 = r * 1.06 + 10;
      ctx.strokeStyle = A.rgb(i % 3 ? P.accent : P.main, (0.25 + 0.6 * p) * Math.min(1, f * 4)); ctx.lineWidth = 1.5 + (i % 4 === 0 ? 1.5 : 0);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(px + Math.cos(a2) * r2, py + Math.sin(a2) * r2 * 0.7); ctx.stroke();
    }
    // a pillar of the aura's light grows from you into the sky
    const pw = 10 + M * 0.09 * E.inOutCubic(p) * (1 + 0.06 * Math.sin(t * 23));
    const pg = ctx.createLinearGradient(px - pw, 0, px + pw, 0);
    pg.addColorStop(0, A.rgb(P.main, 0)); pg.addColorStop(0.3, A.rgb(P.main, 0.35 + 0.3 * p));
    pg.addColorStop(0.5, A.rgb('#ffffff', 0.5 + 0.5 * p)); pg.addColorStop(0.7, A.rgb(P.main, 0.35 + 0.3 * p)); pg.addColorStop(1, A.rgb(P.main, 0));
    ctx.fillStyle = pg; ctx.fillRect(px - pw, 0, pw * 2, py);
    blob(ctx, px, py, M * (0.12 + 0.2 * p), P.main, 0.5 + 0.4 * p);
    // sparks riding up the pillar
    for (let i = 0; i < 26; i++) {
      const f = (t * (0.5 + A.hash(i * 2.9)) + A.hash(i * 6.1)) % 1;
      const x = px + (A.hash(i * 8.3) - 0.5) * pw * 1.4, y = py - f * py;
      ctx.fillStyle = A.rgb(i % 2 ? '#ffffff' : P.accent, (1 - f) * (0.3 + 0.7 * p));
      ctx.fillRect(x - 1.5, y - 6, 3, 12);
    }
    // at the end a four-point star opens on you, and the reveal takes it from there
    const fk = A.clamp((p - 0.62) / 0.38, 0, 1);
    if (fk > 0) {
      const L = M * (0.06 + 0.42 * E.inCubic(fk)), Wd = L * 0.13, rot = t * 0.4;
      for (const [sc, col, al] of [[1.6, P.main, 0.45], [1, '#ffffff', 0.95]]) {
        ctx.fillStyle = A.rgb(col, al * fk);
        for (let k = 0; k < 4; k++) {
          const a = rot + (k * Math.PI) / 2, ca = Math.cos(a), sa = Math.sin(a);
          ctx.beginPath(); ctx.moveTo(px + ca * L * sc, py + sa * L * sc);
          ctx.lineTo(px - sa * Wd * sc, py + ca * Wd * sc); ctx.lineTo(px - ca * Wd * 0.2, py - sa * Wd * 0.2); ctx.lineTo(px + sa * Wd * sc, py - ca * Wd * sc); ctx.closePath(); ctx.fill();
        }
      }
      blob(ctx, px, py, M * 0.25 * fk, '#ffffff', 0.6 * fk);
    }
    ctx.globalCompositeOperation = 'source-over';
  };


  // ---------- title card ----------
  // pos: { cy, band, px } puts it somewhere else on the screen at another size, with a lighter band behind it
  function drawTitle(ctx, W, H, k, aura, big, extra, pos) {
    const tier = A.TIERS[aura.tier];
    const fadeIn = A.clamp(k / 0.12, 0, 1), fadeOut = A.clamp((1 - k) / 0.14, 0, 1);
    const alpha = Math.min(fadeIn, fadeOut);
    if (alpha <= 0) return;
    const cx = W / 2, cy = pos ? pos.cy : H * (big ? 0.46 : 0.3);
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // backing glow band
    ctx.globalAlpha = alpha * (pos ? pos.band : big ? 0.55 : 0.4);
    const bg = ctx.createLinearGradient(0, cy - 90, 0, cy + 90);
    bg.addColorStop(0, 'rgba(0,0,0,0)'); bg.addColorStop(0.5, 'rgba(4,4,10,0.85)'); bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg; ctx.fillRect(0, cy - 110, W, 220);
    ctx.globalAlpha = alpha;
    // the aura's own title style, letter by letter (plate.js); the old card is the fallback
    const plate = !!A.Plate;
    const ppx = (pos && pos.px) || A.clamp(W * (big ? 0.045 : 0.033), 24, big ? 64 : 44) * (0.86 + aura.tier * 0.04);
    const tfs = A.clamp(W * 0.014, 11, 17);
    const ext = plate ? A.Plate.extent(aura, ppx) : null;
    const ly = plate ? cy + ext[0] - tfs * 0.9 : cy - (big ? 74 : 54);
    // tier label with rules
    ctx.font = '600 ' + tfs + 'px "Chakra Petch", sans-serif';
    ctx.fillStyle = tier.col;
    const label = tier.name.toUpperCase() + (aura.of ? ' MUTATION' : '') + (aura.s ? '  ·  ' + A.SEASONS[aura.s].name.toUpperCase() : '') + (aura.b ? '  ·  ' + A.Biomes.defs[aura.b].name.toUpperCase() : '');
    spaced(ctx, label, cx, ly, tfs * 0.45);
    const lw = Math.min(W * 0.18, 220) * E.outCubic(fadeIn);
    ctx.strokeStyle = A.rgb(tier.col, 0.8); ctx.lineWidth = 1;
    const tw = Math.max(ctx.measureText(label).width / 2 + tfs * 4, (ctx.measureText(label).width + label.length * tfs * 0.45) / 2 + tfs * 1.4);
    ctx.beginPath(); ctx.moveTo(cx - tw, ly); ctx.lineTo(cx - tw - lw, ly); ctx.moveTo(cx + tw, ly); ctx.lineTo(cx + tw + lw, ly); ctx.stroke();
    if (plate) {
      A.Plate.draw(ctx, aura, cx, cy, ppx, performance.now() / 1000, alpha, { reveal: A.clamp(k / 0.3, 0, 1) });
      if (extra) {
        const efs = A.clamp(W * 0.0136, 11, 18);
        ctx.globalAlpha = alpha * A.clamp((k - 0.25) / 0.15, 0, 1);
        ctx.font = '400 ' + efs + 'px "Chakra Petch", sans-serif';
        ctx.fillStyle = 'rgba(236,228,208,0.7)';
        ctx.fillText(extra, cx, cy + ext[1] + efs * 0.4);
      }
      ctx.restore();
      return;
    }
    // name, letter by letter
    const name = aura.n;
    let fs = A.clamp(W * (big ? 0.072 : 0.05), 30, big ? 104 : 64);
    if (name.length > 12) fs *= 12 / name.length * 1.05;
    ctx.font = '900 ' + fs + 'px Cinzel, serif';
    const sp = fs * 0.12;
    const widths = name.split('').map((ch) => ctx.measureText(ch).width + sp);
    const total = widths.reduce((a, b) => a + b, 0) - sp;
    let x = cx - total / 2;
    const reveal = k / 0.35;
    for (let i = 0; i < name.length; i++) {
      const ch = name[i];
      const lk = A.clamp(reveal * name.length * 0.9 - i, 0, 1);
      const w = widths[i];
      if (lk > 0) {
        ctx.save();
        ctx.translate(x + w / 2 - sp / 2, cy + (1 - E.outCubic(lk)) * 18);
        const s = 1 + (1 - E.outBack(lk)) * 0.4;
        ctx.scale(s, s);
        ctx.globalAlpha = alpha * lk;
        let fill;
        if (aura.tier >= 7 || aura.rainbow) {
          const hue = (i * 30 + performance.now() * 0.08) % 360;
          fill = aura.tier === 8 ? (Math.floor(performance.now() / 120) % 2 ? '#ffffff' : '#ff3a6a') : A.hsl(hue, 90, 78);
        } else {
          const g = ctx.createLinearGradient(0, -fs / 2, 0, fs / 2);
          g.addColorStop(0, '#ffffff'); g.addColorStop(1, A.rgb(A.mix(aura.c[0], '#ffffff', 0.25)));
          fill = g;
        }
        if (aura.tier >= 5) {
          // chromatic ghosting
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = 'rgba(255,40,90,0.45)'; ctx.fillText(ch, -2.5, 0);
          ctx.fillStyle = 'rgba(40,220,255,0.45)'; ctx.fillText(ch, 2.5, 0);
          ctx.globalCompositeOperation = 'source-over';
        }
        ctx.shadowColor = aura.c[0] === '#000000' ? '#ffffff' : aura.c[0];
        ctx.shadowBlur = fs * 0.45;
        ctx.fillStyle = fill;
        ctx.fillText(ch, 0, 0);
        ctx.shadowBlur = 0;
        ctx.lineWidth = Math.max(1, fs * 0.02);
        ctx.strokeStyle = 'rgba(0,0,0,0.35)';
        ctx.strokeText(ch, 0, 0);
        ctx.restore();
      }
      x += w;
    }
    // shine sweep
    if (k > 0.35 && k < 0.6) {
      const sx = cx - total / 2 + ((k - 0.35) / 0.25) * (total + 200) - 100;
      ctx.globalCompositeOperation = 'lighter';
      const sg = ctx.createLinearGradient(sx - 60, 0, sx + 60, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.35)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg; ctx.fillRect(sx - 60, cy - fs * 0.7, 120, fs * 1.4);
      ctx.globalCompositeOperation = 'source-over';
    }
    // odds
    const ofs = A.clamp(W * 0.017, 13, 22);
    ctx.globalAlpha = alpha * A.clamp((k - 0.25) / 0.15, 0, 1);
    ctx.font = '500 ' + ofs + 'px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#ece4d0';
    spaced(ctx, '1 in ' + A.fmt(aura.r), cx, cy + fs * 0.62 + 14, ofs * 0.2);
    if (extra) {
      ctx.font = '400 ' + (ofs * 0.8) + 'px "Chakra Petch", sans-serif';
      ctx.fillStyle = 'rgba(236,228,208,0.6)';
      ctx.fillText(extra, cx, cy + fs * 0.62 + 14 + ofs * 1.5);
    }
    // diamonds
    ctx.fillStyle = tier.col;
    for (const s of [-1, 1]) { ctx.save(); ctx.translate(cx + s * (total / 2 + fs * 0.5), cy); ctx.rotate(Math.PI / 4); ctx.fillRect(-4, -4, 8, 8); ctx.restore(); }
    ctx.restore();
  }
  CS.drawTitle = drawTitle;

  // ---------- play ----------
  CS.play = (aura, opt = {}) => {
    const tier = aura.tier;
    let kind = 'spark', dur = 2.4;
    if (opt.quick) dur = 1.8; // skipped by the player's setting: a short reveal the game doesn't wait for
    else if (tier >= 5) { kind = 'mythic'; dur = [0, 0, 0, 0, 0, 9, 10.5, 12, 13.5][tier]; }
    else if (tier === 4) { kind = 'ascend'; dur = 6; }
    else if (tier === 3) { kind = 'burst'; dur = 3.8; }
    const cs = {
      aura, kind, dur, free: !!opt.quick, t: 0, st: {}, applied: false, onApply: opt.onApply, onDone: opt.onDone, extra: opt.extra,
      sceneName: kind === 'mythic' ? (SC['x_' + aura.id] ? 'x_' + aura.id : aura.cs || 'genesis') : kind === 'ascend' ? 'legend' : null,
      sound: kind === 'mythic' ? aura.cs : null,
      beats: 0, shake: 0, sounds: {},
    };
    if (kind === 'mythic') { cs.sus = 1.7; cs.climax = dur - 3.5; }
    else if (kind === 'ascend') { cs.sus = 1.2; cs.climax = 3.2; }
    else if (kind === 'burst') { cs.sus = 0.7; cs.climax = 0.7; }
    else { cs.sus = 0; cs.climax = 0.12; }
    // the rarest are filmed (js/film.js): the map, the camera and you, wearing the real thing
    CS.film = null;
    const film = kind === 'mythic' && CS.FILMS && CS.FILMS[aura.id];
    if (film) { cs.dur = film.dur; cs.climax = film.climax; cs.sus = 0; cs.film = CS.film = new CS.Film(cs, film); }
    CS.cur = cs;
    A.Audio && A.Audio.cutscene(cs);
    return cs;
  };
  CS.active = () => !!CS.cur && !CS.cur.free; // is something playing that the game waits for
  CS.stop = () => { if (!CS.cur) return; CS.cur = CS.film = null; A.Audio && A.Audio.stopDrone && A.Audio.stopDrone(); };
  // one press and it's over. A press in the first moment is most likely meant for the roll button: it only brings up the hint
  CS.skip = (now) => {
    const cs = CS.cur;
    if (!cs) return;
    if (cs.t < 0.6 && !now) { cs.nudge = true; return; }
    if (!cs.applied) { cs.applied = true; cs.onApply && cs.onApply(); if (cs.kind !== 'spark' && A.Audio) A.Audio.reveal(cs.aura.tier); }
    A.Audio && A.Audio.stopDrone && A.Audio.stopDrone();
    cs.t = cs.dur;
  };
  CS.hint = (cs) => (matchMedia('(pointer: coarse)').matches ? (cs.nudge ? 'tap again to skip' : 'tap to skip') : cs.nudge ? 'press again to skip' : 'click or space to skip');
  CS.camZoom = () => {
    const cs = CS.cur;
    if (!cs) return 1;
    const t = cs.t;
    if (cs.kind === 'spark') return 1 + 0.08 * Math.sin(Math.min(1, t / 0.6) * Math.PI);
    const zin = E.inOutCubic(A.clamp(t / Math.max(0.3, cs.sus), 0, 1));
    const zout = 1 - E.inOutCubic(A.clamp((t - (cs.dur - 0.9)) / 0.9, 0, 1));
    return 1 + (cs.kind === 'burst' ? 0.25 : 0.55) * zin * zout;
  };
  CS.timeScale = () => {
    const cs = CS.cur;
    if (!cs || cs.kind === 'spark') return 1;
    if (cs.film) return 0.35;
    if (cs.t < cs.climax) return 0.35;
    return 1;
  };
  CS.shake = () => (CS.cur ? CS.cur.shake : 0);

  CS.update = (dt) => {
    const cs = CS.cur;
    if (cs) {
      cs.t += dt;
      if (cs.film) cs.film.step(dt);
      cs.shake = Math.max(0, cs.shake - dt * 3);
      if (!cs.applied && cs.t >= cs.climax) {
        cs.applied = true;
        cs.shake = cs.kind === 'spark' ? 0.3 : cs.kind === 'burst' ? 0.6 : 1.2;
        cs.onApply && cs.onApply();
        A.emit('csClimax', cs);
      }
      // heartbeats during suspense
      if (cs.kind !== 'spark' && cs.t < cs.sus) {
        const beat = Math.floor(cs.t / 0.55);
        if (beat > cs.beats) { cs.beats = beat; A.Audio && A.Audio.sfx('heartbeat'); }
      }
      if (cs.t >= cs.dur) {
        if (cs.film) cs.film.end();
        CS.cur = CS.film = null;
        cs.onDone && cs.onDone();
      }
    }
    if (CS.biomeCard) {
      CS.biomeCard.t += dt;
      if (CS.biomeCard.t > CS.biomeCard.dur) CS.biomeCard = null;
    }
  };

  CS.biome = (id) => {
    const d = A.Biomes.defs[id];
    CS.biomeCard = { id, d, t: 0, dur: d.rare ? 4.2 : 2.8 };
  };

  CS.draw = (ctx, W, H, worldCanvas) => {
    const cs = CS.cur;
    ctx.save();
    if (cs) drawCut(ctx, W, H, cs, worldCanvas);
    if (CS.biomeCard && !cs) drawBiomeCard(ctx, W, H, CS.biomeCard);
    ctx.restore();
  };

  function drawCut(ctx, W, H, cs, world) {
    if (cs.film) { cs.film.draw(ctx, W, H, world); return; }
    const t = cs.t, a = cs.aura, c = a.c, tier = A.TIERS[a.tier];
    const [px, py] = playerScreen();
    if (cs.kind === 'spark') {
      const k = t / cs.dur;
      if (t < 0.4) { ctx.fillStyle = A.rgb(tier.col, 0.35 * (1 - t / 0.4)); ctx.fillRect(0, 0, W, H); }
      ctx.globalCompositeOperation = 'lighter';
      ring(ctx, px, py, E.outCubic(Math.min(1, t / 0.8)) * Math.min(W, H) * 0.35, 6 * (1 - Math.min(1, t / 0.8)) + 0.5, c[0], 1 - Math.min(1, t / 0.8));
      rays(ctx, px, py, 14, 220 * Math.min(1, t * 3), t * 0.5, c[0], 0.35 * (1 - k), 0.05);
      ctx.globalCompositeOperation = 'source-over';
      if (!cs.free) drawTitle(ctx, W, H, k, a, false, cs.extra); // the roll bar names a skipped one already
      return;
    }
    // darken + letterbox
    const out = A.clamp((cs.dur - t) / 0.8, 0, 1);
    const dark = Math.min(1, t / Math.max(0.3, cs.sus)) * out;
    ctx.fillStyle = 'rgba(2,2,8,' + (0.55 * dark) + ')';
    ctx.fillRect(0, 0, W, H);
    // suspense: streaks converging on the player
    if (t < cs.climax) {
      const sk = A.clamp(t / cs.climax, 0, 1);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) {
        const ang = A.hash(i * 3.3) * TAU;
        const ph = (t * (0.7 + A.hash(i) * 0.8) + A.hash(i * 9)) % 1;
        const r0 = Math.max(W, H) * 0.7 * (1 - ph), r1 = r0 + 60 + 80 * sk;
        const g = ctx.createLinearGradient(px + Math.cos(ang) * r0, py + Math.sin(ang) * r0, px + Math.cos(ang) * r1, py + Math.sin(ang) * r1);
        g.addColorStop(0, A.rgb(c[i % 3], 0.8 * sk)); g.addColorStop(1, A.rgb(c[i % 3], 0));
        ctx.strokeStyle = g; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px + Math.cos(ang) * r0, py + Math.sin(ang) * r0); ctx.lineTo(px + Math.cos(ang) * r1, py + Math.sin(ang) * r1); ctx.stroke();
      }
      blob(ctx, px, py, 60 + sk * 140, c[0], 0.5 * sk);
      ctx.globalCompositeOperation = 'source-over';
      // heartbeat pulse vignette
      if (t < cs.sus) {
        const bp = (t % 0.55) / 0.55;
        vignette(ctx, W, H, 0.45 * Math.max(0, 1 - bp * 3), '0,0,0');
      }
    }
    // the scene itself
    if (cs.sceneName && t >= cs.sus && t < cs.climax + 0.08) {
      const span = cs.climax - cs.sus;
      const p = A.clamp((t - cs.sus) / span, 0, 1);
      const fin = A.clamp((t - cs.sus) / 0.35, 0, 1);
      const scene = SC[cs.sceneName] || SC.genesis;
      ctx.save();
      ctx.globalAlpha = cs.kind === 'ascend' ? 0.9 * fin : fin;
      scene(ctx, W, H, p, t, c, cs.st, cs.kind === 'ascend', world);
      ctx.restore();
      ctx.globalAlpha = 1;
      omen(ctx, W, H, a.omen || (cs.kind === 'ascend' ? [a.d] : []), p, c[0]);
    }
    // epic: rays behind the title
    if (cs.kind === 'burst' && t >= cs.climax) {
      const k = (t - cs.climax) / (cs.dur - cs.climax);
      ctx.globalCompositeOperation = 'lighter';
      rays(ctx, W / 2, H * 0.46, 22, Math.max(W, H) * 0.7, t * 0.25, c[0], 0.35 * (1 - k), 0.04);
      ctx.globalCompositeOperation = 'source-over';
    }
    // climax flash + shockwave
    const ct = t - cs.climax;
    if (ct >= 0 && ct < 1.2) {
      const fl = Math.max(0, 1 - ct / (cs.kind === 'burst' ? 0.35 : 0.7));
      ctx.fillStyle = a.tier === 8 ? 'rgba(0,0,0,' + fl + ')' : 'rgba(255,255,255,' + fl + ')';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) {
        const kk = A.clamp((ct - k * 0.12) / 1, 0, 1);
        ring(ctx, px, py, E.outCubic(kk) * Math.max(W, H) * 0.8, 14 * (1 - kk) + 1, c[k % 3], 1 - kk);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    // title
    if (t >= cs.climax + 0.1) {
      const k = (t - cs.climax - 0.1) / (cs.dur - cs.climax - 0.1);
      drawTitle(ctx, W, H, k, a, cs.kind !== 'burst' || true, cs.extra);
    }
    letterbox(ctx, W, H, Math.min(t / 0.5, 1) * out);
    // skip hint
    if ((t > 0.8 || cs.nudge) && t < cs.dur - 0.5) {
      ctx.font = '500 12px "Chakra Petch", sans-serif';
      ctx.textAlign = 'right'; ctx.fillStyle = `rgba(236,228,208,${cs.nudge && t < 2.5 ? 0.95 : 0.5})`;
      ctx.fillText(CS.hint(cs), W - 18, H - 14);
    }
  }

  function drawBiomeCard(ctx, W, H, bc) {
    const d = bc.d, t = bc.t, k = t / bc.dur;
    const a = Math.min(A.clamp(t / 0.5, 0, 1), A.clamp((bc.dur - t) / 0.6, 0, 1));
    ctx.save();
    if (d.rare) {
      letterbox(ctx, W, H, a);
      ctx.globalAlpha = a * 0.5;
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    }
    ctx.globalAlpha = a;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const fs = A.clamp(W * (d.rare ? 0.06 : 0.04), 26, d.rare ? 84 : 52);
    const cy = H * (d.rare ? 0.42 : 0.24);
    ctx.font = '600 ' + A.clamp(W * 0.012, 11, 15) + 'px "Chakra Petch", sans-serif';
    ctx.fillStyle = d.col;
    spaced(ctx, d.rare ? 'A RARE BIOME HAS APPEARED' : 'THE SKY CHANGES', W / 2, cy - fs * 0.85, 4);
    ctx.font = '700 ' + fs + 'px Cinzel, serif';
    ctx.shadowColor = d.col; ctx.shadowBlur = fs * 0.5;
    ctx.fillStyle = '#fbf6ea';
    spaced(ctx, d.name, W / 2, cy + (1 - E.outCubic(Math.min(1, t * 2))) * 12, fs * 0.08);
    ctx.shadowBlur = 0;
    ctx.font = 'italic 500 ' + A.clamp(W * 0.014, 13, 18) + 'px Cinzel, serif';
    ctx.fillStyle = 'rgba(251,246,234,0.75)';
    ctx.fillText(d.sub + '  ·  luck ×' + d.luck, W / 2, cy + fs * 0.8);
    ctx.restore();
    void k;
  }
  CS.SC = SC;
  CS.H = { fillBG, starfield, vignette, rays, ring, blob, bolt, spaced, playerScreen, letterbox };
})();
