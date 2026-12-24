'use strict';
/* Aurafall — the filmed cutscene of the Christmas mutation, The Last Light: Silent Night. The engine is js/film.js. */
(function () {
  const A = window.A, R = A.R, CS = A.Cutscene, FILMS = CS.FILMS, V = A.FX.V, SF = A.FX.K.surf, SIG = A.FX.SIG, TAU = A.TAU, E = A.ease, S = R.S, BY = R.by, hs = A.hash;
  const { cl, seg, lerp, sm, mixCam, mix3, WHITE, SOUTH, add, norm, on, flat, put, lift } = CS.K, sn = Math.sin, cs = Math.cos, turn = A.angLerp, PI = Math.PI;
  const dark = () => (A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0), { GLARE, DRIFT, TOP, star } = SIG.silentnight.parts;

  // the town from the side, asleep, with snow on it: roofs, chimneys, a steeple, and here and there a window
  const TOWN = () => SF.canvas('xmtown', 1600, 330, (g) => {
    const r = A.FX.K.rng(24), base = 330, house = (x, w, h, rf, far) => { const y = base - h, c = far ? '#16264e' : '#0a1430', sn1 = far ? '#6f8cc8' : '#c4d8f8'; g.fillStyle = c; g.fillRect(x, y, w, h); g.beginPath(); g.moveTo(x - w * 0.09, y); g.lineTo(x + w / 2, y - rf); g.lineTo(x + w * 1.09, y); g.closePath(); g.fill(); g.strokeStyle = sn1; g.lineWidth = far ? 5 : 8; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - w * 0.09, y - 2); g.lineTo(x + w / 2, y - rf - 2); g.lineTo(x + w * 1.09, y - 2); g.stroke(); if (r() < 0.6) { const cx = x + w * (r() < 0.5 ? 0.2 : 0.72); g.fillStyle = c; g.fillRect(cx, y - rf * 0.85, w * 0.1, rf * 0.6); g.fillStyle = sn1; g.fillRect(cx - 2, y - rf * 0.87, w * 0.1 + 4, 5); } if (!far) for (let i = 0; i < 2; i++) if (r() < 0.55) { const wx = x + w * (0.2 + 0.38 * i), wy = y + h * 0.22, q = g.createRadialGradient(wx + 7, wy + 9, 2, wx + 7, wy + 9, 46); q.addColorStop(0, 'rgba(255,190,90,0.5)'); q.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = q; g.fillRect(wx - 40, wy - 38, 94, 94); g.fillStyle = '#ffd489'; g.fillRect(wx, wy, 14, 18); g.fillStyle = '#7a4a1c'; g.fillRect(wx + 6, wy, 2, 18); g.fillRect(wx, wy + 8, 14, 2); } };
    const fir = (x, h, c, s) => { for (let k = 0; k < 4; k++) { const y = base - h + k * h * 0.22, w = h * (0.12 + 0.085 * k); g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + h * 0.34); g.lineTo(x - w, y + h * 0.34); g.closePath(); g.fill(); g.strokeStyle = s; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x - w * 0.55, y + h * 0.19); g.stroke(); } };
    for (let x = -20; x < 1600;) { const w = 60 + 50 * r(); house(x, w, 90 + 60 * r(), 34 + 26 * r(), 1); x += w * 1.08; } for (let i = 0; i < 13; i++) fir(60 + i * 128 + 50 * r(), 120 + 70 * r(), '#12224a', '#7f9cd6');
    // the steeple
    g.fillStyle = '#0c1836'; g.fillRect(1180, base - 210, 54, 210); g.beginPath(); g.moveTo(1172, base - 208); g.lineTo(1207, base - 326); g.lineTo(1242, base - 208); g.closePath(); g.fill(); g.strokeStyle = '#c4d8f8'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(1174, base - 210); g.lineTo(1207, base - 322); g.stroke(); g.fillStyle = '#ffd489'; g.beginPath(); g.arc(1207, base - 176, 9, PI, 0); g.fillRect(1198, base - 176, 18, 18); g.fill();
    for (let x = -30; x < 1600;) { const w = 96 + 74 * r(); house(x, w, 46 + 44 * r(), 46 + 30 * r(), 0); x += w * (1.2 + 0.5 * r()); } for (let i = 0; i < 9; i++) fir(110 + i * 180 + 70 * r(), 96 + 60 * r(), '#081128', '#b8cef4');
    g.fillStyle = '#dbe8fc'; g.beginPath(); g.moveTo(0, base); for (let x = 0; x <= 1600; x += 40) g.lineTo(x, base - 15 - 8 * sn(x * 0.011) - 5 * sn(x * 0.031 + 1)); g.lineTo(1600, base); g.closePath(); g.fill();
  });

  // =====================================================================
  // SILENT NIGHT — it begins to snow. You look up. One after another the stars go out, until there is
  // one; and that one looks back. It comes down over the roofs without a sound, and stops above you,
  // and lets down a thread of light, round and round, wider and wider, in the shape of a tree.
  // =====================================================================
  FILMS.silentnight = {
    dur: 14, climax: 9.15, warm: 3.05,
    cues: [[0.9, 'hover'], [3.35, 'snuff', 9], [3.6, 'snuff', 16], [3.85, 'snuff', 12], [4.1, 'snuff', 20], [4.35, 'snuff', 7], [4.95, 'shimmer'], [5.5, 'whoosh', 0.6], [6.95, 'bless'], [7.35, 'shimmer'], [8.2, 'shimmer'], [8.75, 'swell'], [9.15, 'perfect'], [9.17, 'boom'], [9.4, 'whoosh', 0.7], [10, 'bless']],
    start(f) {
      const s = f.st, p = f.p; f.grab('map', f.wide); s.D = dark(); s.ax = [p.x, p.y - 2.3, p.z + 0.4]; s.E = [p.x, p.y - 2.3, p.z + 0.4 + TOP]; s.hd = s.E.slice(); s.mk = { st: { E: s.E, sk: 0, t: 0, beat: 0 } };
      s.S = Array.from({ length: 130 }, (_, i) => { const x = hs(i * 3.3), y = hs(i * 5.1) * 0.74, d = Math.hypot((x - 0.5) * 1.6, y - 0.33); return { x, y, r: 0.5 + 1.5 * Math.pow(hs(i * 7.7), 3), ph: hs(i * 9.1) * 6, off: 3.3 + 1.35 * (1 - cl(d / 0.95)) + 0.2 * hs(i * 1.9), c: ['#ffffff', '#cfe0ff', '#ffe9c4'][i % 3] }; });
      s.F = Array.from({ length: 70 }, (_, i) => [hs(i * 2.3), hs(i * 4.7), 0.4 + hs(i * 6.1), hs(i * 8.9) * 6]);
      s.G = Array.from({ length: 15 }, (_, i) => { const a = i * 2.4, r = i ? 5 + 3.4 * Math.sqrt(i) * 1.5 : 0; return [p.x + cs(a) * r * 1.4, p.y + sn(a) * r, i ? 6 + 4 * hs(i * 3.1) : 9, a, 0.6 * hs(i * 5.3)]; });
      const HD = () => s.hd, GO = ['#fff0b8', '#ffc850', '#ff9a2a'];
      s.snow = f.fx([
        { solid: 1, add: 0, at: () => [p.x, p.y, p.z], shape: { k: 'fn', fn: () => [[A.rnd(-22, 22), A.rnd(-13, 13), A.rnd(8, 18)], null] }, rate: 60, life: [4.5, 6.5], speed: [1.8, 3], dir: [0.12, 0, -1], spread: 0.15, tex: 'xmsnow', size: [0.08, 0.18, 0.16], sj: [0.6, 1.8], alpha: [0, 1, 1, 0], pick: ['#ffffff', '#dcecff'], when: () => (f.t > 0.7 && f.t < 12 ? 1 : 0) },
        { solid: 1, add: 0, at: () => [p.x, p.y, p.z], shape: { k: 'fn', fn: () => [[A.rnd(-14, 14), A.rnd(-7, 8), A.rnd(6, 14)], null] }, rate: 7, life: [4, 5.6], speed: [1.4, 2.2], dir: [0.1, 0, -1], spread: 0.2, tex: 'xmflake', size: [0.12, 0.42, 0.4], sj: [0.6, 1.5], alpha: [0, 1, 1, 0], pick: ['#ffffff', '#dcecff'], rot: [0, TAU], spin: [-1, 1], when: () => (f.t > 0.7 && f.t < 12 ? 1 : 0) },
      ]);
      s.fx = f.fx([
        { at: HD, shape: { k: 'sphere', r: 0.25 }, rate: 150, life: [0.6, 1.5], speed: [0.4, 1.8], dir: 'out', acc: [0, 0, -2.4], drag: 0.8, tex: 'xmglint', size: [0.3, 0.3, 0.05], sj: [0.4, 1.5], alpha: [1, 0.9, 0], pick: GO, when: () => (f.t > 6.95 && f.t < 8.95 ? 1 : 0) },
        { solid: 1, add: 0, at: () => s.ax, shape: { k: 'cyl', r: 9, r0: 1, h: 12 }, rate: 520, life: [0.9, 1.7], speed: [3, 9], dir: 'out', drag: 1.8, acc: [0, 0, -4], tex: 'xmpowder', size: [0.6, 1.9, 2.8], sj: [0.5, 1.5], alpha: [0, 0.95, 0.6, 0], color: ['#ffffff', '#cfe2fa'], rot: [0, TAU], when: () => (f.t > 9.15 && f.t < 9.36 ? 1 : 0) },
        { at: () => s.ax, shape: { k: 'cyl', r: 7, r0: 1, h: 16 }, rate: 700, life: [0.8, 1.9], speed: [4, 13], dir: 'out', drag: 1.6, acc: [0, 0, -4], tex: 'xmglint', size: [0.4, 0.36, 0.04], sj: [0.4, 1.7], alpha: [1, 0.9, 0], pick: GO, when: () => (f.t > 9.15 && f.t < 9.32 ? 1 : 0) },
      ]);
    },
    // where along the thread u is
    thread(f, u) { const s = f.st, a = -1.2 + u * TAU * 3.6, r = 0.35 + 9.6 * Math.pow(u, 1.05); return [s.ax[0] + cs(a) * r, s.ax[1] + sn(a) * r * 0.96, s.ax[2] + lerp(TOP - 1.4, 1.6, u)]; },
    tilt: (t) => sm(seg(t, 2.25, 3.05)) * (1 - sm(seg(t, 5.45, 6.6))),
    step(f, dt, t) {
      const s = f.st; f.yaw = turn(f.yaw, t < 1.6 ? 2.3 : SOUTH, Math.min(1, dt * 5)); s.u = E.inOutSine(seg(t, 6.95, 8.95)); s.hd = this.thread(f, s.u); s.mk.st.t = t; s.mk.st.sk = sm(seg(t, 5.9, 7)); s.mk.st.E = s.E;
      if (t >= 9.15 && !f.worn) { f.wear(); f.shake = 1.1; const q = f.inst.st; q.t = 1.25; q.beatT = 4.2; q.grow = 1; q.unfold = (j) => E.outBack(seg(f.t, 9.17 + j * 0.13, 9.85 + j * 0.13)); } if (f.worn && t > 10.8) f.inst.st.unfold = null;
    },
    cam(f, t) {
      const p = f.p, a = on(p.x, p.y, p.z + 2.8, f.base * 1.45), e = f.end0, b = Object.assign({}, e, { zoom: e.zoom * 0.95, y: e.y + 1.6 }), nr = Object.assign({}, e, { zoom: e.zoom * 1.02, y: e.y + 1.3 }), k = this.tilt(t);
      if (t < 9.15) { const c = t < 4.2 ? mixCam(f.from, a, sm(seg(t, 0.1, 2.2))) : mixCam(b, nr, sm(seg(t, 6.8, 9.1))); return { x: c.x, y: c.y - (f.H * 1.04 * k) / (c.zoom * S), zoom: c.zoom }; }
      return mixCam(mixCam(nr, e, E.outCubic(seg(t, 9.15, 10.1))), f.home, f.going());
    },
    // the star, all the way from the sky to over your head
    at(f, t) { const s = f.st, k = sm(seg(t, 5.35, 7)), w = R.toScreen(...s.E), y0 = f.H * 0.33 - f.H * 1.04 * (1 - this.tilt(t)); return { x: lerp(f.W / 2, w[0], k) + f.W * 0.05 * sn(PI * k), y: lerp(y0, w[1], E.inOutSine(k)), k }; },
    draw(f, ctx, t) {
      const s = f.st, p = f.p, H = f.H, home = f.going(), k = this.tilt(t), late = t >= 9.15, nt = seg(t, 0.2, 1.9), sno = seg(t, 1, 2.6) * (1 - home); f.say(ctx, 'it begins to snow', 0.8, 2.5); f.say(ctx, 'every star went out', 3.3, 4.75); f.say(ctx, 'except one', 4.95, 6.3); f.say(ctx, 'it came down to find you', 6.75, 8.9);
      if (k < 0.999) {
        f.map(ctx, 'first', 1); if (f.pl.map) f.map(ctx, 'map', seg(t, 0, 0.4)); f.world(ctx); const D = DRIFT(); for (const g of s.G) flat(ctx, D, g[0], g[1], g[2], g[3], sno * (0.5 + 0.4 * g[4]), p.z * 0);
        const q = this.at(f, t), lit = seg(t, 6, 7), g0 = late ? mix3([82, 96, 156], WHITE, home) : mix3(WHITE, [62, 80, 148], nt);
        const Lm = []; if (lit > 0) Lm.push({ x: s.ax[0], y: s.ax[1], z: p.z, flat: 1, r: 15, c: '#ffc060', f: 0.75 * lit * (1 - home) }); if (s.u > 0 && !late) Lm.push({ x: s.hd[0], y: s.hd[1], z: p.z, r: 8, c: '#ffc060', f: 0.7 * (1 - s.u * 0.4) }); if (late) Lm.push({ x: p.x, y: p.y - 2, z: p.z + 4, r: 24, c: '#ffb850', f: (0.55 + 0.9 * (1 - seg(t, 9.15, 10.1))) * (1 - home) });
        f.grade(ctx, g0, Lm); f.fill(ctx, '#a8c6ff', 0.13 * nt * (1 - home));
        if (late) f.worn1(ctx);
        else {
          this.coil(f, ctx, t, false); const up = seg(t, 1.5, 2.4), am = mix3([1, 1, 1], [0.5, 0.6, 0.98], nt), hd = s.hd;
          f.you(ctx, { pose: this.pose(f, t), amb: am, lights: [{ p: [p.x, p.y + 1.6, p.z + 11], c: [255, 206, 120], f: 1.1 * lit, r: 9 }, { p: hd, c: [255, 206, 120], f: s.u > 0 ? 1.5 : 0, r: 6 }] }); this.coil(f, ctx, t, true); void up;
        }
        f.drawFx(ctx, s.snow); f.drawFx(ctx, s.fx); void q;
      }
      if (k > 0.001) this.sky(f, ctx, t, k); if (!late && t > 2.2) this.one(f, ctx, t);
      if (late) {
        const w = seg(t, 9.15, 10.4); if (w < 1) { f.world(ctx); add(ctx); ctx.save(); ctx.translate(p.x, BY(p.y, p.z)); ctx.scale(1, S); for (const [lw, a, c] of [[3.4, 0.14, '#7fb0ff'], [1.2, 0.4, '#d8e8ff'], [0.3, 0.9, '#ffffff']]) { ctx.strokeStyle = A.rgb(c, a * (1 - w)); ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0, 0, 2 + 34 * E.outCubic(w), 0, TAU); ctx.stroke(); } ctx.restore(); norm(ctx); }
        f.fill(ctx, '#ffe9b8', 0.42 * Math.pow(1 - seg(t, 9.15, 9.6), 2)); f.title(ctx, 10.15);
      }
      void H;
    },
    // the thread it lets down: what has been drawn of the tree so far, half of it behind you and half in front
    coil(f, ctx, t, front) {
      const s = f.st; if (s.u <= 0) return; const N = 170, n = Math.max(2, Math.round(N * s.u)), P = []; for (let i = 0; i <= n; i++) { const q = this.thread(f, Math.min(s.u, i / N)); P.push([q[0], BY(q[1], q[2]), q[1]]); } f.world(ctx); add(ctx); ctx.lineCap = ctx.lineJoin = 'round'; const on1 = (q) => q[2] >= f.p.y === front, fl = 1 + 0.6 * seg(t, 8.9, 9.15);
      for (const [w, a, c] of [[1.5, 0.13, '#ff8a1c'], [0.5, 0.42, '#ffb840'], [0.15, 1, '#fff4cc']]) { ctx.strokeStyle = c; ctx.globalAlpha = Math.min(1, a * fl); ctx.lineWidth = w * fl; ctx.beginPath(); let up = true; for (const q of P) { if (!on1(q)) { up = true; continue; } if (up) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]); up = false; } ctx.stroke(); }
      const im = V.tex('xmglint', '#ffc850'); for (let i = 4; i <= n; i += 5) { const q = P[i]; if (!q || !on1(q)) continue; const r = (0.42 + 0.3 * Math.abs(sn(t * 3 + i))) * fl; ctx.globalAlpha = 0.95; ctx.drawImage(im, q[0] - r, q[1] - r, r * 2, r * 2); }
      const h = P[P.length - 1]; if (on1(h) && s.u < 1) { const r = 2.6; ctx.globalAlpha = 1; ctx.drawImage(V.tex('xmglint', '#fff0c0'), h[0] - r, h[1] - r, r * 2, r * 2); } ctx.globalAlpha = 1; norm(ctx);
    },
    one(f, ctx, t) {
      const s = f.st, H = f.H, q = this.at(f, t), a = seg(t, 2.25, 2.9), big = E.outBack(seg(t, 4.75, 5.4)), ring = Math.exp(-Math.pow((t - 5.02) / 0.16, 2)), z = R.cam.zoom, r0 = H * (0.022 + 0.13 * big + 0.1 * ring), r = lerp(r0, 9.4 * z, q.k) * (1 + 0.05 * sn(t * 5)); f.px(ctx); add(ctx);
      // the line it leaves behind it on the way down
      if (t > 5.3 && q.k < 1) { const y0 = H * 0.33 - H * 1.04 * (1 - this.tilt(t)), g = ctx.createLinearGradient(0, Math.max(-H * 0.2, y0), 0, q.y); g.addColorStop(0, 'rgba(255,200,110,0)'); g.addColorStop(1, 'rgba(255,232,176,0.75)'); ctx.strokeStyle = g; ctx.lineCap = 'round'; for (const [w, al] of [[0.012, 0.3], [0.003, 1]]) { ctx.globalAlpha = al * (1 - seg(q.k, 0.8, 1)); ctx.lineWidth = H * w; ctx.beginPath(); ctx.moveTo(f.W / 2, Math.max(-H * 0.2, y0)); ctx.quadraticCurveTo((f.W / 2 + q.x) / 2 + f.W * 0.02, q.y * 0.5, q.x, q.y); ctx.stroke(); } }
      ctx.globalAlpha = a * (0.4 + 0.6 * big); ctx.drawImage(A.glowSprite('#ffb850'), q.x - r * 0.75, q.y - r * 0.75, r * 1.5, r * 1.5); ctx.globalAlpha = a; ctx.drawImage(GLARE(), q.x - r, q.y - r, r * 2, r * 2); const c = Math.max(H * 0.008, r * 0.12); ctx.globalAlpha = a * (1 - 0.8 * q.k); ctx.drawImage(V.tex('xmglint', '#fff0c8'), q.x - c * 2, q.y - c * 2, c * 4, c * 4); norm(ctx); ctx.globalAlpha = 1;
      if (s.mk.st.sk > 0.01) { f.world(ctx); const w = R.toScreen(...s.E); ctx.save(); ctx.translate((q.x - w[0]) / z, (q.y - w[1]) / z); star(ctx, s.mk); add(ctx); ctx.globalAlpha = 0.5; star(ctx, s.mk); norm(ctx); ctx.globalAlpha = 1; ctx.restore(); }
    },
    sky(f, ctx, t, k) {
      const s = f.st, W = f.W, H = f.H, H1 = H * 1.04, off = -H1 * (1 - k), empty = seg(t, 3.4, 4.7); f.px(ctx); ctx.save(); ctx.translate(0, off); const g = ctx.createLinearGradient(0, 0, 0, H1), c = (a, b) => A.rgb(mix3(a, b, empty)); g.addColorStop(0, c([10, 18, 52], [4, 8, 26])); g.addColorStop(0.62, c([32, 58, 128], [14, 28, 72])); g.addColorStop(1, c([96, 132, 204], [48, 74, 140])); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H1 + 1);
      add(ctx); for (const q of s.S) { const u = t - q.off, a = u < 0 ? 0.7 + 0.3 * sn(t * 2.4 + q.ph) : Math.max(0, 1 - u / 0.25) * 1.6; if (a <= 0.01) continue; const r = (H / 540) * q.r * (u > 0 ? 6 : 3.4); ctx.globalAlpha = Math.min(1, a); ctx.drawImage(A.glowSprite(q.c), q.x * W - r, q.y * H1 - r, r * 2, r * 2); ctx.fillStyle = '#ffffff'; const z = (H / 540) * q.r * 0.8; if (u < 0) ctx.fillRect(q.x * W - z / 2, q.y * H1 - z / 2, z, z); } norm(ctx); ctx.globalAlpha = 1;
      // the roofs, and the ground going down from them to where you are
      const im = TOWN(), w = Math.max(W, H * 1.25), h = (w * im.height) / im.width; ctx.imageSmoothingQuality = 'high'; ctx.fillStyle = '#dbe8fc'; ctx.fillRect(0, H1 - H * 0.15, W, H * 0.15 + 1); ctx.drawImage(im, (W - w) / 2, H1 - H * 0.15 - h + 2, w, h); ctx.imageSmoothingQuality = 'low'; const sk = ctx.createLinearGradient(0, H1, 0, H1 + H * 0.24); sk.addColorStop(0, 'rgba(219,232,252,1)'); sk.addColorStop(1, 'rgba(150,184,240,0)'); ctx.fillStyle = sk; ctx.fillRect(0, H1, W, H * 0.24);
      const lit = seg(t, 4.95, 5.5); if (lit > 0) { add(ctx); ctx.globalAlpha = 0.5 * lit; const r = H * 0.9; ctx.drawImage(A.glowSprite('#e8902a'), W / 2 - r, H * 0.33 - r, r * 2, r * 2); norm(ctx); ctx.globalAlpha = 1; }
      const fl = 1 - seg(t, 2.9, 3.4) + seg(t, 5.3, 5.8); ctx.fillStyle = '#ffffff'; if (fl > 0) for (const q of s.F) { const y = ((q[1] + t * 0.05 * (0.6 + q[2])) % 1) * H1, x = ((q[0] + 0.012 * sn(t * 0.8 + q[3])) % 1) * W, r = (H / 540) * (0.9 + 1.7 * q[2]); ctx.globalAlpha = (0.35 + 0.45 * q[2]) * fl; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; ctx.restore();
    },
    // you put a hand out for the first of it; you look up; and at the end you hold out both
    pose(f, t) { const a = sm(seg(t, 0.8, 1.4)) * (1 - sm(seg(t, 5.6, 6.4))), u = sm(seg(t, 1.7, 2.3)), b = sm(seg(t, 7.6, 8.9)), tr = f.st.u > 0 && f.st.u < 1 ? 0.35 * cs(-1.2 + f.st.u * TAU * 3.6) : 0; return { look: -0.25 * a * (1 - u) + 0.5 * u, headYaw: tr, lean: -0.1 * u - 0.06 * b, armR: 1.15 * a + 0.5 * b, armRside: -0.3 * a - 0.95 * b, armL: 0.1 * a + 0.5 * b, armLside: 0.15 * a + 0.95 * b, dz: 1.1 * sm(seg(t, 8.1, 9.15)) }; },
  };
})();
