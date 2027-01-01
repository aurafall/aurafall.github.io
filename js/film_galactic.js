'use strict';
/* Aurafall — the filmed cutscene of Galactic. The engine is js/film.js; the world, and what you were, are the aura's own. */
(function () {
  const A = window.A, R = A.R, CS = A.Cutscene, SIG = A.FX.SIG, K = A.FX.K, SF = K.surf, V = A.FX.V, TAU = A.TAU, E = A.ease, S = R.S, C = R.C, BY = R.by, hs = A.hash;
  const { cl, seg, lerp, sm, mixCam, mix3, WHITE, SOUTH, add, norm, on, hump, canvas } = CS.K, sn = Math.sin, cs = Math.cos, PI = Math.PI;
  const { maps, globe, spin, air, giant, starry, SKY, TILT, MOON } = SIG.galactic.parts;
  const mixPose = (a, b, k) => { const o = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) o[q] = lerp(a[q] || 0, b[q] || 0, k); return o; };

  // =====================================================================
  // GALACTIC — pull back from where you're standing, and keep going: past the clouds, past the sky, until
  // the whole world is a small bright thing in somebody's hands. They're yours. You look closer, and there
  // is a little figure down there, looking up. IMPOSSIBLE. HOW? WHAT? WHAT? And then you are the little one.
  // =====================================================================
  const OUT0 = 0.4, OUT1 = 2.75, LOOK = 3.75, HIT = [4.95, 5.6, 6.0, 6.4], DROP = 6.8, CX = 8.7;
  const WORLD = 330, DIM = [64, 74, 118]; // how many steps from the middle of it to its edge
  const SHOT = [['IMPOSSIBLE', '#16308a', '#5a8cff'], ['HOW?', '#7a3a08', '#ffb347'], ['WHAT?', '#06565a', '#3ae0c8'], ['WHAT?!', '#7a0f3c', '#ff5a8a']];
  const SUN = [-0.6, 0.42, 0.68].map((v) => v / Math.hypot(0.6, 0.42, 0.68));

  // which way round the world has to be for there to be land where you live
  let TURN = null, WIND = 0; function home() {
    if (TURN !== null) return TURN; const M = maps()[0], W = M.w, H = M.h, X = -S * sn(TILT), Z = S * cs(TILT), r = Math.floor((Math.asin(Z) / PI + 0.5) * H), c = Math.floor((((Math.atan2(C, X) / TAU) + 1) % 1) * W); let best = -1e9, at = 0;
    for (let a = 0; a < W; a += 4) { let v = 0; for (let j = -14; j <= 14; j += 3) for (let i = -26; i <= 26; i += 3) { const p = (r + j) * W + ((c + a + i) & (W - 1)), q = p * 3, near = Math.abs(i) < 9 && Math.abs(j) < 7 ? 3 : 0.5; v += near * (M.sea[p] > 100 ? -1 : M.col[q + 1] > M.col[q] ? 1 : 0.3); } if (v > best) { best = v; at = a; } } TURN = (at / W) * TAU; best = 1e9; at = 0; for (let a = 0; a < W; a += 4) { let v = 0; for (let j = -24; j <= 24; j += 4) for (let i = -40; i <= 40; i += 4) v += M.cloud[(r + j) * W + ((c + a + i) & (W - 1))] * (Math.abs(i) < 16 && Math.abs(j) < 12 ? 3 : 1); if (v < best) { best = v; at = a; } } WIND = ((at - 40) / W) * TAU; return TURN;
  }
  // all there is to see from out there: a dark blue nothing with the Milky Way across it
  const DEEP = () => SF.canvas('gxdeep', 960, 600, (g) => {
    const n = 192, m = 120, c = canvas(n, m), x0 = c.getContext('2d'), im = x0.createImageData(n, m), d = im.data, F = SF.fbm;
    for (let j = 0, i = 0; j < m; j++) for (let k = 0; k < n; k++, i += 4) { const u = k / n, v = j / m, b = (v - 0.46 + 0.36 * (u - 0.5)) * 3.5, a = F(u * 5 + 3, v * 3.4, 1, 4), e = F(u * 9 + 20, v * 6, 5, 4), w = Math.exp(-b * b * 2.6), q = Math.pow(cl((a - 0.24) * 1.9) * w, 1.3), ln = 1 - 0.8 * cl((e - 0.5) * 7) * Math.exp(-b * b * 9), h = Math.pow(cl((a - 0.3) * 1.6), 2); d[i] = (5 + 30 * h * (1 - w) + 196 * q) * ln; d[i + 1] = (7 + 34 * h + 158 * q) * ln; d[i + 2] = (24 + 92 * h + 132 * q) * ln; d[i + 3] = 255; }
    x0.putImageData(im, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, 960, 600); const r = K.rng(5), P = ['#ffffff', '#cfe0ff', '#ffe9c8', '#a8c4ff'];
    for (let i = 0; i < 900; i++) { const x = r() * 960, y = r() * 600, s = 0.35 + 1.1 * Math.pow(r(), 5); g.globalAlpha = 0.3 + 0.7 * r(); g.fillStyle = P[(r() * 4) | 0]; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } g.globalAlpha = 1;
  });
  // a still of the place with no edges to it
  const soft = (m) => { const k = Math.min(1, 1400 / m.c.width), c = canvas(m.c.width * k, m.c.height * k), g = c.getContext('2d'), w = c.width, h = c.height; g.drawImage(m.c, 0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.translate(w / 2, h / 2); g.scale(w / 2, h / 2); const q = g.createRadialGradient(0, 0, 0.3, 0, 0, 1); q.addColorStop(0, '#000'); q.addColorStop(0.5, 'rgba(0,0,0,0.75)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); return { c, x: m.x, y: m.y, zoom: m.zoom, W: m.W, H: m.H }; };
  const HOLD = { dz: 0, lean: 0.06, look: -0.16, armL: 0.68, armR: 0.68, armLside: 0.46, armRside: -0.46, legL: 0.16, legR: -0.2, legLside: 0.06, legRside: -0.06 };

  CS.FILMS.galactic = {
    dur: 13.1, climax: CX, warm: 2.95, feet: 0.875, grow: 1.2, hush: HIT[0],
    cues: [[OUT0, 'whoosh', 0.9], [1.5, 'whoosh', 0.5], [2.5, 'shimmer'], [LOOK, 'blip'], [LOOK + 0.42, 'blip'], [HIT[0], 'slam'], [HIT[0] + 0.01, 'boom'], [HIT[1], 'slam'], [HIT[2], 'slam'], [HIT[3], 'slam'], [DROP, 'rip'], [DROP + 0.1, 'whoosh', 1.2], [DROP + 0.95, 'whoosh', 0.8], [CX, 'slam'], [CX + 0.02, 'boom'], [CX + 0.5, 'shimmer']],
    start(f) {
      const s = f.st, p = f.p, W = f.W, H = f.H; home(); DEEP(); SKY(); s.gl = globe(f.q >= 0.9 ? 340 : f.q >= 0.6 ? 236 : 150); s.z1 = Math.min(H * 0.158, W * 0.2); s.R1 = 1.28; s.r1 = s.R1 * s.z1;
      s.orb = [SF.orb(72), SF.orb(40)]; s.rp = [SF.ramp([[0, '#3a1c2a'], [0.35, '#a4593e'], [0.6, '#e8a66a'], [0.8, '#ffe0b0'], [1, '#fff6e0']]), SF.ramp(MOON.c)];
      f.grab('map', f.wide); f.grab('isle', { x: p.x, y: p.y, zoom: f.base * 0.34 }); if (document.fonts && document.fonts.load) document.fonts.load('400 40px Audiowide');
      const e = f.end0, D = ['#e8f2ff', '#9fc0ff', '#ffe2b0'];
      s.fx = f.fx([
        { solid: 1, add: 0, at: () => [p.x, p.y, p.z + 0.4], shape: { k: 'ring', r: 2.6, r0: 1 }, rate: f.q < 0.9 ? 140 : 300, life: [0.7, 1.4], speed: [7, 20], dir: 'out', drag: 2.2, acc: [0, 0, 1], tex: 'gxcloud', size: [1, 2.6, 3.2], sj: [0.6, 1.4], alpha: [0, 0.7, 0], pick: ['#8d93b8', '#5a6090', '#c9b7a8'], rot: [0, TAU], when: () => (f.t > CX && f.t < CX + 0.14 ? 1 : 0) },
        { at: () => [p.x, p.y, p.z + 1], shape: { k: 'ring', r: 2, r0: 0.4 }, rate: f.q < 0.9 ? 420 : 900, life: [0.7, 1.7], speed: [8, 30], dir: 'out', spread: 0.8, drag: 2, acc: [0, 0, 3], tex: 'gxstar', size: [0.3, 0.55, 0.05], sj: [0.4, 1.7], alpha: [1, 1, 0], twinkle: 4, pick: D, when: () => (f.t > CX && f.t < CX + 0.12 ? 1 : 0) },
      ]); s.ze = e.zoom * 1.12;
    },
    step(f, dt, t) { const s = f.st; f.yaw = SOUTH; for (const T of HIT) if (t >= T && t - dt < T) f.shake = T === HIT[0] ? 1.8 : 1.1; if (t > DROP && t < CX) f.shake = Math.max(f.shake, 0.15 + 0.5 * seg(t, DROP, CX)); if (t >= CX && !f.worn) { f.wear(); f.shake = 2.6; } void s; },
    // how close we are: steps of the map, in dots
    zoom(f, t) { const s = f.st, far = s.r1 / WORLD; if (t < DROP) return Math.exp(lerp(Math.log(f.from.zoom), Math.log(far), E.inOutCubic(seg(t, OUT0, OUT1)))); return Math.exp(lerp(Math.log(far), Math.log(s.ze), Math.pow(seg(t, DROP + 0.12, CX), 1.25))); },
    cam(f, t) {
      const s = f.st, p = f.p, e = f.end0, a = f.from; if (t < DROP) { const k = sm(seg(t, 0.1, 1.5)); return { x: lerp(a.x, p.x, k), y: lerp(a.y, p.y, k), zoom: this.zoom(f, t) }; }
      if (t < CX) return Object.assign(on(p.x, p.y, p.z + 6.4, 1), { zoom: this.zoom(f, t) }); const c = Object.assign(on(p.x, p.y, p.z + 6.4, 1), { zoom: s.ze }); return mixCam(mixCam(c, e, sm(seg(t, CX + 0.35, CX + 1.5))), f.home, f.going());
    },

    // ---- pictures of it, in dots
    deep(f, ctx, t, k = 1) { const W = R.W, H = R.H, z = Math.max(W / 960, H / 600) * (1.16 + 0.1 * k), w = 960 * z, h = 600 * z; f.px(ctx); ctx.globalAlpha = 1; ctx.drawImage(DEEP(), (W - w) / 2 - t * 3, (H - h) / 2, w, h); },
    sun(f, ctx, t, x, y, r) { f.px(ctx); add(ctx); const n = Math.floor(t * 9); ctx.globalAlpha = 0.5; ctx.drawImage(A.glowSprite('#ff9a4a'), x - r * 4.6, y - r * 4.6, r * 9.2, r * 9.2); for (const [q, w, a] of [[2.5, 0.15, 0.85], [2.1, -0.22, 0.7]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * w); ctx.globalAlpha = a; ctx.drawImage(V.tex('gxflare', '#ff9a34', (n + (w < 0 ? 5 : 0)) % 10), -r * q, -r * q, r * q * 2, r * q * 2); ctx.restore(); } ctx.globalAlpha = 1; ctx.drawImage(V.tex('gxsun', '#ffffff'), x - r * 2.3, y - r * 2.3, r * 4.6, r * 4.6); norm(ctx); },
    ball(f, ctx, x, y, r, t) { if (r > 8 * Math.max(R.W, R.H)) return; const s = f.st, T = home() - 0.45 * (1 - E.outCubic(seg(t, 1.9, 4.2))); spin(s.gl, T, SUN, t, 1.1, WIND + (T - TURN) + (t - 5) * 0.03); f.px(ctx); ctx.globalAlpha = 1; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(s.gl.cv, x - r, y - r, r * 2, r * 2); ctx.imageSmoothingQuality = 'low'; if (r < 3 * R.H) { add(ctx); air(ctx, x, y, r, SUN, 0.95); norm(ctx); } },
    // other worlds, a long way behind
    others(f, ctx, t, k) { const s = f.st, W = R.W, H = R.H, [a, b] = s.orb, u = Math.min(W, H); f.px(ctx); ctx.globalAlpha = cl(k); const x = W * 0.84 + t * 2, y = H * 0.27, r = u * 0.075, d = Math.atan2(-1, -2); SF.paint(a, { t, a: SF.map('cloud'), b: SF.map('gran'), ra: t * 0.1, rb: t * 0.07, ramp: s.rp[0] }); const ring = (from) => { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.42); ctx.scale(1, 0.3); for (const [q, w, c] of [[1.5, 0.16, 'rgba(255,214,160,0.75)'], [1.76, 0.22, 'rgba(214,160,130,0.6)'], [2.08, 0.1, 'rgba(255,236,206,0.55)']]) { ctx.strokeStyle = c; ctx.lineWidth = r * w; ctx.beginPath(); ctx.arc(0, 0, r * q, from, from + PI); ctx.stroke(); } ctx.restore(); }; ring(PI); SF.put(ctx, a, x, y, r); SF.shade(ctx, x, y, r, d, 0.9); ring(0);
      SF.paint(b, { t, a: SF.map('gran'), b: SF.map('cloud'), ra: t * 0.1, rb: t * 0.1, ramp: s.rp[1] }); const q = -0.6 + t * 0.05, mx = W * 0.5 + cs(q) * u * 0.62, my = H * 0.7 + sn(q) * u * 0.2, mr = u * 0.03; SF.put(ctx, b, mx, my, mr); SF.shade(ctx, mx, my, mr, d, 0.95); ctx.globalAlpha = 1; },
    // a picture with the point `at` of the world at (X, Y) on the screen
    view(f, ctx, at, X, Y, zoom, fn) { A.UI.withView({ x: at[0], y: at[1] - (at[2] * C) / S, zoom, sx: X - R.W / 2, sy: Y - R.H / 2 }, R.W, R.H, R.dpr, () => { f.world(ctx); fn(); }); },
    // you, the size of everything, with the world in your hands at (X, Y) on the screen, and everything k times as big
    big(f, ctx, t, X, Y, k, o = {}) {
      const s = f.st, p = f.p, z = s.z1 * k, pose = Object.assign({}, HOLD, { dz: 0.1 * sn(t * 0.9), look: HOLD.look + 0.04 * sn(t * 0.7) }, o.pose), c = [p.x, p.y + 2.1, p.z + 2.15 + 0.1 * sn(t * 0.9)];
      this.view(f, ctx, c, X, Y, z, () => { f.you(ctx, { pose, shadow: 0, amb: o.amb || [0.2, 0.24, 0.42], lights: [{ p: [p.x - 9, p.y + 6, p.z + 10], c: [255, 224, 176], f: 1.9, r: 14 }, { p: [c[0], c[1], c[2] + 0.4], c: [96, 176, 255], f: 1.5, r: 1.7 }] }); }); this.ball(f, ctx, X, Y, s.r1 * k, t);
    },
    // the one down there, with its feet at (X, Y)
    small(f, ctx, t, X, Y, z, pose, lit = 1) { const p = f.p; this.soften(f); if (f.pl.isles) this.view(f, ctx, [p.x, p.y, p.z], X, Y, z * 0.062, () => f.map(ctx, 'isles', lit)); f.px(ctx); add(ctx); ctx.globalAlpha = 0.2 * lit; ctx.drawImage(A.glowSprite('#ffe2a0'), X - z * 5, Y - z * 6, z * 10, z * 9); norm(ctx); this.view(f, ctx, [p.x, p.y, p.z], X, Y, z, () => f.you(ctx, { pose, amb: [1.02, 1, 0.98], shadow: 1.2 })); },
    // clouds we go through, each at its own height
    clouds(f, ctx, z, x, y) { const n = f.q < 0.6 ? 20 : 34, u = Math.max(R.W, R.H), a = Math.log(Math.max(f.st.ze * 0.045, (0.9 * R.H) / WORLD)), b = Math.log(f.st.ze * 0.62); f.px(ctx); for (let i = 0; i < n; i++) { const h = lerp(a, b, (i + hs(i * 3.3)) / n), g = Math.log(z) - h; if (g < -1.5 || g > 1.15) continue; const q = Math.exp(g), al = cl((g + 1.5) * 1.3) * cl((1.15 - g) * 1.5), w = i * 2.39996, d = u * (0.2 + 0.34 * hs(i * 7.1)) * q, r = u * (0.16 + 0.13 * hs(i * 5.3)) * q; ctx.globalAlpha = 0.92 * al; ctx.save(); ctx.translate(x + cs(w) * d, y + sn(w) * d * 0.8); ctx.rotate(hs(i) * 0.5 - 0.25); ctx.drawImage(V.tex('gxcloud', i % 3 ? '#f3f7ff' : '#cfdcf6', i % 5), -r, -r * 0.72, r * 2, r * 1.44); ctx.restore(); } ctx.globalAlpha = 1; },
    soften(f) { for (const k of ['isle', 'map']) if (f.pl[k] && !f.pl[k + 's']) f.pl[k + 's'] = soft(f.pl[k]); },
    isle(f, ctx, a) { if (a <= 0) return; this.soften(f); for (const k of ['isles', 'maps']) if (f.pl[k]) f.map(ctx, k, a); },
    // a word, all the way across
    word(f, ctx, str, a, c, y = 0.5, w = 0.9, turn = -0.045) {
      const W = R.W, H = R.H, u = cl(a / 0.1), k = (1 + 1.5 * Math.pow(1 - u, 2)) * (1 + 0.05 * a); f.px(ctx); ctx.save(); ctx.font = '400 100px Audiowide, "Chakra Petch", sans-serif'; const px = Math.min((W * w) / ctx.measureText(str).width, (H * 0.34) / 100) * 100; ctx.font = `400 ${px}px Audiowide, "Chakra Petch", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.translate(W / 2 + (Math.random() - 0.5) * 9 * Math.exp(-5 * a), H * y + (Math.random() - 0.5) * 9 * Math.exp(-5 * a)); ctx.rotate(turn); ctx.scale(k, k); ctx.globalAlpha = u;
      const d = px * 0.055; ctx.strokeStyle = '#04061a'; ctx.lineWidth = px * 0.2; ctx.strokeText(str, 0, 0); ctx.fillStyle = A.rgb(c); for (let i = 5; i > 0; i--) ctx.fillText(str, (d * i) / 5, (d * i) / 5); ctx.strokeStyle = '#04061a'; ctx.lineWidth = px * 0.055; ctx.strokeText(str, 0, 0); const g = ctx.createLinearGradient(0, -px * 0.4, 0, px * 0.4); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#ffffff'); g.addColorStop(0.56, A.rgb(A.mix(A.hex(c), WHITE, 0.72))); g.addColorStop(1, A.rgb(A.mix(A.hex(c), WHITE, 0.45))); ctx.fillStyle = g; ctx.fillText(str, 0, 0); ctx.restore(); ctx.globalAlpha = 1;
    },
    // what is behind you while it sinks in
    burst(f, ctx, c0, c1, x, y, t) { const W = R.W, H = R.H, r = Math.hypot(W, H), g = ctx.createRadialGradient(x, y, 0, x, y, r * 0.75); f.px(ctx); g.addColorStop(0, c1); g.addColorStop(0.4, c0); g.addColorStop(1, '#05040f'); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); const k = Math.floor(t * 14); ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); for (let i = 0; i < 46; i++) { const a = (i / 46) * TAU + hs(i + k * 7) * 0.12, q = r * (0.24 + 0.2 * hs(i * 3.1 + k)), w = 0.005 + 0.016 * hs(i * 5.7 + k); ctx.moveTo(x + cs(a) * q, y + sn(a) * q); ctx.lineTo(x + cs(a - w) * r, y + sn(a - w) * r); ctx.lineTo(x + cs(a + w) * r, y + sn(a + w) * r); } ctx.fill(); },

    draw(f, ctx, t) {
      const s = f.st, p = f.p, W = R.W, H = R.H, z = R.cam.zoom, k = (z * WORLD) / s.r1, Q = R.toScreen(p.x, p.y, 0), wob = [W / 2, H * 0.675];
      if (t >= CX) return this.after(f, ctx, t);
      if (t < HIT[0]) {
        // out, and out, until it's in your hands; then in again, for a closer look
        const c = sm(seg(t, 1.5, OUT1)), i = E.inOutCubic(seg(t, LOOK, LOOK + 0.75)), kk = k * lerp(1, 2.7, i) * (1 + 0.03 * seg(t, OUT1, HIT[0])), X = lerp(Q[0], wob[0], c), Y = lerp(lerp(Q[1], wob[1], c), H * 0.52, i);
        this.deep(f, ctx, t, i); const out = sm(seg(t, 1.9, 2.9)); if (out > 0) { this.sun(f, ctx, t, W * lerp(0.13, 0.02, i), H * lerp(0.26, 0.1, i), Math.min(W, H) * 0.062 * out); this.others(f, ctx, t, out * (1 - i)); }
        if (kk < 7) this.big(f, ctx, t, X, Y, kk, { pose: { look: HOLD.look - 0.2 * i, lean: 0.06 + 0.1 * i } }); else this.ball(f, ctx, X, Y, s.r1 * kk, t);
        const near = seg(Math.log(z / f.from.zoom), -4.1, -2.3); f.fill(ctx, '#a8cdf2', 0.5 * hump(Math.log(z / f.from.zoom), -2.1, 1)); if (near > 0) { this.isle(f, ctx, near); if (z > f.from.zoom * 0.6) f.map(ctx, 'first', cl((z / f.from.zoom - 0.6) * 3.4)); }
        if (t < 2) f.you(ctx, { pose: { look: 0.5 * sm(seg(t, 0.05, 0.4)) } }); if (t > OUT0) this.clouds(f, ctx, z, Q[0], Q[1]);
        // and there you are
        if (i > 0.02) { const on1 = seg(t, LOOK + 0.1, LOOK + 0.5), zt = H * 0.03 * lerp(0.12, 1, i); this.small(f, ctx, t, X, Y, zt, { look: 0.62, headYaw: 0.25 * sn(t * 3) }, on1); for (const T of [LOOK + 0.35, LOOK + 0.85]) { const u = seg(t, T, T + 0.7); if (u > 0 && u < 1) { f.px(ctx); ctx.strokeStyle = `rgba(255,236,190,${1 - u})`; ctx.lineWidth = 3 * (1 - u) + 1; ctx.beginPath(); ctx.ellipse(X, Y - zt * 1.2, H * 0.19 * E.outCubic(u), H * 0.17 * E.outCubic(u), 0, 0, TAU); ctx.stroke(); } } }
        f.say(ctx, 'the world looks small from here', OUT1 - 0.1, LOOK + 0.05); f.say(ctx, 'that is your town', LOOK + 0.2, HIT[0]); return;
      }
      if (t < DROP) {
        const n = t < HIT[1] ? 0 : t < HIT[2] ? 1 : t < HIT[3] ? 2 : 3, a = t - HIT[n], [str, c0, c1] = SHOT[n], j = (v) => v * sn(t * 61), slim = H > W;
        if (n === 0) { const u = 1 + 0.06 * a; this.burst(f, ctx, c0, c1, W / 2, H * 0.44, t); this.big(f, ctx, t, W / 2, wob[1] + H * 0.02, 1.08 * u, { amb: [0.34, 0.4, 0.66], pose: { look: 0.34, lean: -0.1, armLside: 0.5 + j(0.03), armRside: -0.5 + j(0.03) } }); this.word(f, ctx, str, a, c1, slim ? 0.47 : 0.48, 0.94); }
        if (n === 1) { const u = 2.5 + 0.5 * a; this.burst(f, ctx, c0, c1, W / 2, H * 0.4, t); this.big(f, ctx, t, W / 2, H * 0.4 + s.z1 * u * 2.75, u, { amb: [0.62, 0.52, 0.42], pose: { look: -0.1, roll: 0.14, headYaw: 0.5, lean: 0.16 } }); this.word(f, ctx, str, a, c1, slim ? 0.72 : 0.75, 0.52, 0.05); }
        if (n === 2) { const r = H * 0.66 * (1 + 0.2 * a); this.burst(f, ctx, c0, c1, W / 2, H * 0.5, t); this.ball(f, ctx, W / 2, H * 0.98, r * 1.2, t); this.small(f, ctx, t, W / 2, H * 0.6, H * 0.085 * (1 + 0.2 * a), { look: 0.7, dz: 0.5 * Math.abs(sn(t * 13)), armL: 2.9 + 0.3 * sn(t * 26), armR: 2.9 - 0.3 * sn(t * 26), armLside: 0.5, armRside: 0.5, legLside: 0.16, legRside: 0.16 }, 0.6); this.word(f, ctx, str, a, c1, slim ? 0.76 : 0.76, 0.56, -0.05); }
        if (n === 3) { const u = 1.9 + 0.5 * a; this.burst(f, ctx, c0, c1, W / 2, H * 0.5, t); this.big(f, ctx, t, W / 2 + j(3), H * 0.66, u, { amb: [0.56, 0.36, 0.5], pose: { look: -0.3, lean: 0.2 + j(0.02), armLside: 0.5 + j(0.04), armRside: -0.5 + j(0.04) } }); this.word(f, ctx, str, a, c1, slim ? 0.25 : 0.29, 0.6, 0.045); }
        f.fill(ctx, '#ffffff', 0.85 * Math.pow(1 - seg(a, 0, n ? 0.09 : 0.14), 2)); return;
      }
      // what you were stays where it was, holding the world, and you drop out of it
      const a = t - DROP, u = seg(t, DROP, CX), c = sm(seg(t, DROP, DROP + 0.8)), X = lerp(wob[0], Q[0], c), Y = lerp(wob[1], Q[1], c), e = z / s.ze;
      this.deep(f, ctx, t, 1 + 3 * u); if (k < 9) { this.sun(f, ctx, t, W / 2 - W * 0.37 * k, Y - H * 0.4 * k, Math.min(W, H) * 0.062 * k); this.self(f, ctx, t, X, Y, k, cl((9 - k) / 5)); } else this.ball(f, ctx, X, Y, s.r1 * k, t);
      f.fill(ctx, '#a8cdf2', 0.55 * hump(Math.log(e), -2.3, 1)); this.isle(f, ctx, seg(Math.log(e), -4.3, -2.3)); if (f.pl.map && e > 0.72) f.map(ctx, 'map', cl((e - 0.72) * 5)); this.clouds(f, ctx, z, X, Y);
      // you, on fire a little
      const v = E.inOutCubic(seg(t, DROP + 0.02, CX)), yz = Math.exp(lerp(Math.log(s.z1 * 0.5), Math.log(s.ze), Math.pow(u, 0.8))), x0 = lerp(W / 2, Q[0], c) + Math.min(W, H) * 0.05 * sn(t * 5) * (1 - u), y0 = (wob[1] - s.z1 * 1.9) * (1 - v) + (Q[1] - yz * 0.5) * v, hot = hump(u, 0.62, 0.24) + 0.5 * seg(u, 0.8, 1), L = Math.min(W, H) * (0.35 + 0.75 * u);
      f.px(ctx); add(ctx); for (let i = 0; i < 22; i++) { const o = (hs(i * 3.7) + t * (2.2 + hs(i) * 2)) % 1, sx = x0 + (hs(i * 9.1) - 0.5) * yz * 4.4, w = yz * (0.14 + 0.3 * hs(i * 2.7)), y1 = y0 + yz * 0.6 - L * (0.15 + 0.85 * o), g = ctx.createLinearGradient(0, y0 + yz, 0, y1); const col = A.mix([150, 196, 255], [255, 150, 60], cl(hot)); g.addColorStop(0, A.rgb(col, 0.55 * (1 - o) * cl(a * 5))); g.addColorStop(1, A.rgb(col, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx - w, y0); ctx.quadraticCurveTo(sx, y0 + yz, sx + w, y0); ctx.lineTo(lerp(sx, x0, 0.5), y1); ctx.fill(); }
      const gr = yz * (3.4 + 2.6 * hot); ctx.globalAlpha = 0.35 + 0.5 * hot; ctx.drawImage(A.glowSprite(hot > 0.5 ? '#ffb060' : '#a8ccff'), x0 - gr, y0 - gr, gr * 2, gr * 2); norm(ctx);
      const fl = (q) => 0.35 * sn(t * 21 + q), fall = { look: -0.5, lean: 0.5 * (1 - 0.6 * u), roll: 0.35 * sn(t * 4) * (1 - u), spin: 0, armL: 2.5 + fl(0), armR: 2.5 + fl(2), armLside: 0.7 + fl(1) * 0.5, armRside: 0.7 + fl(4) * 0.5, legL: 0.3 + fl(3), legR: -0.3 + fl(5), legLside: 0.24, legRside: 0.24 };
      this.view(f, ctx, [p.x, p.y, p.z + 2.4], x0, y0, yz, () => f.you(ctx, { pose: mixPose(HOLD, fall, sm(seg(t, DROP, DROP + 0.25))), shadow: 0, amb: [0.7, 0.72, 0.86], lights: [{ p: [p.x, p.y + 1, p.z - 3], c: [255, 160, 80], f: 1.6 * hot, r: 5 }] }));
      if (u < 0.86) { const n = 1 + Math.min(9, Math.floor(a * 6)), sh = Math.min(W, H) * 0.012; f.px(ctx); ctx.save(); ctx.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh); ctx.globalAlpha = 1; this.cry(f, ctx, 'A'.repeat(n), 1 - seg(u, 0.72, 0.86), a); ctx.restore(); }
      f.fill(ctx, '#ffffff', 0.95 * Math.pow(1 - seg(a, 0, 0.3), 2)); f.fill(ctx, '#fff2d8', 0.9 * Math.pow(seg(t, CX - 0.14, CX), 2));
    },
    cry(f, ctx, str, al, a) { const W = R.W, H = R.H, px = Math.min(W * 0.085, H * 0.13); f.px(ctx); ctx.save(); ctx.globalAlpha = al; ctx.font = `400 ${px}px Audiowide, "Chakra Petch", sans-serif`; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; const w = ctx.measureText('A').width * 1.02, n = str.length; for (let i = 0; i < n; i++) { const x = W / 2 + (i - (n - 1) / 2) * w, y = H * 0.235 + sn(a * 17 + i * 0.9) * px * 0.13, k = 1 + 0.9 * Math.exp(-9 * Math.max(0, a - i / 6)); ctx.save(); ctx.translate(x, y); ctx.rotate(0.09 * sn(a * 23 + i * 1.7)); ctx.scale(k, k); ctx.strokeStyle = '#04061a'; ctx.lineWidth = px * 0.2; ctx.strokeText('A', 0, 0); ctx.fillStyle = '#ffffff'; ctx.fillText('A', 0, 0); ctx.restore(); } ctx.restore(); },
    // what you were, made of the night
    self(f, ctx, t, X, Y, k, al) {
      const s = f.st, z = (s.z1 * 0.82 * k) / 3.3, P = [0, -3.9, 7.35], h = [[-3.7, -0.1, 1.05], [3.7, -0.1, 1.05]], at = [0, 0.75, 2.5], g = giant(P, { h, lean: 0.07, nod: -0.12, cup: 0.8 - 0.7 * seg(t, DROP + 0.1, DROP + 0.7) }), o = { sun: [-9, 4, 13], x: t * 0.3, y: 0, inner: true }; ctx.save(); ctx.globalAlpha = al;
      this.view(f, ctx, at, X, Y, z, () => { starry(ctx, g.B, o); }); ctx.globalAlpha = 1; this.ball(f, ctx, X, Y, s.r1 * k, t); ctx.globalAlpha = al; this.view(f, ctx, at, X, Y, z, () => { starry(ctx, g.H, o); add(ctx); const e = g.head; for (const q of [-1, 1]) { const x = e[0] + q * 0.86, y = BY(e[1], e[2] - 0.05); ctx.drawImage(V.tex('gxstar', '#ffe6b8', 1), x - 1.5, y - 1.5, 3, 3); } const c = g.heart, y = BY(c[1], c[2]); ctx.save(); ctx.translate(c[0], y); ctx.scale(1, 0.74); ctx.rotate(-t * 0.4); ctx.drawImage(V.tex('gxspiral', '#ffffff'), -2.7, -2.7, 5.4, 5.4); ctx.restore(); norm(ctx); }); ctx.restore();
    },
    after(f, ctx, t) {
      const s = f.st, p = f.p, going = f.going(), w = seg(t, CX, CX + 0.9); f.map(ctx, 'first', 1); f.map(ctx, 'map', 1);
      f.grade(ctx, mix3(DIM, WHITE, going), [{ x: p.x, y: p.y, z: p.z + 3, r: 30, c: '#8ab4ff', f: (0.5 + 1.1 * (1 - w)) * (1 - going) }, { x: p.x, y: p.y, z: 0, r: 11, c: '#ffd9a0', f: 0.5 * (1 - going), flat: 1 }]);
      f.worn1(ctx); f.drawFx(ctx, s.fx); f.world(ctx);
      if (w < 1) { add(ctx); ctx.save(); ctx.translate(p.x, BY(p.y, p.z)); ctx.scale(1, S); for (const [lw, a, c, q] of [[3.6, 0.3, '#3a6aff', 30], [0.8, 0.9, '#e8f2ff', 30], [0.4, 0.7, '#ffd9a0', 19]]) { ctx.strokeStyle = A.rgb(c, a * (1 - w)); ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0, 0, 2 + q * E.outCubic(w), 0, TAU); ctx.stroke(); } ctx.restore(); norm(ctx); }
      f.fill(ctx, '#fff2d8', 0.95 * Math.pow(1 - seg(t, CX, CX + 0.4), 2)); f.title(ctx, CX + 1.45);
    },
  };
})();
