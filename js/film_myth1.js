'use strict';
/* Aurafall — filmed cutscenes for the Mythics: Thousand Eyes, Helios, Umbral Choir, Maelstrom,
   Crimson Eclipse. The engine is js/film.js. */
(function () {
  const A = window.A, R = A.R, CS = A.Cutscene, FILMS = CS.FILMS, V = A.FX.V, FK = A.FX.K, SF = FK.surf, SIG = A.FX.SIG, W0 = A.World, TAU = A.TAU, E = A.ease, S = R.S, C = R.C, BY = R.by, hs = A.hash;
  const { cl, seg, lerp, sm, mixCam, canvas, mix3, WHITE, SOUTH, add, norm, on, hump } = CS.K, sn = Math.sin, cs = Math.cos, turn = A.angLerp, PI = Math.PI;
  const K = CS.K, dark = () => (A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0);
  // a picture lying on the ground, and one facing you (ctx in world units)
  K.flat = (ctx, img, x, y, r, a = 0, k = 1, z = 0) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, k); ctx.translate(x, BY(y, z)); ctx.scale(1, S); ctx.rotate(a); ctx.drawImage(img, -r, -r, r * 2, r * 2); ctx.restore(); };
  K.put = (ctx, img, x, y, r, a = 0, k = 1, sy = 1) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, k); ctx.translate(x, y); if (a) ctx.rotate(a); ctx.drawImage(img, -r, -r * sy, r * 2, r * 2 * sy); ctx.restore(); };
  // the same still again on top of itself: how a town at night is given daylight
  K.lift = (f, ctx, name, k) => { if (k <= 0) return; ctx.globalCompositeOperation = 'lighter'; f.map(ctx, name, k); ctx.globalCompositeOperation = 'source-over'; };
  const { flat, put, lift } = K;

  // =====================================================================
  // THOUSAND EYES — the picture blinks. Every time it opens again there are more of them in the dark
  // over the town, and all of them have found you. You cover your face. It shuts, and what opens is an
  // eye the size of the sky, and you are what's in the middle of it.
  // =====================================================================
  const EYE = SIG.thousandeyes.parts.eye, BLINK = [[0.95, 0.15], [2.3, 0.16], [3.2, 0.13], [4.15, 0.17]];
  FILMS.thousandeyes = {
    dur: 10.5, climax: 6.3, warm: 2.65, feet: 0.845,
    cues: [[0.3, 'swell'], [0.85, 'snuff'], [1.2, 'slip'], [2.2, 'snuff'], [2.4, 'slip'], [2.7, 'slip'], [3.1, 'snuff'], [3.3, 'slip'], [3.5, 'slip'], [3.7, 'slip'], [4.05, 'snuff'], [4.35, 'heartbeat'], [4.95, 'heartbeat'], [5.45, 'heartbeat'], [5.5, 'drink'], [5.85, 'heartbeat'], [6.3, 'boom'], [6.33, 'slam'], [6.45, 'shimmer'], [8.1, 'slip']],
    start(f) {
      const s = f.st, p = f.p; f.grab('map', f.wide); s.cam = on(p.x, p.y, p.z + 2.6, f.base * 1.05);
      // where they are: nowhere near each other, small far off and big close to
      const w = f.W / s.cam.zoom, h = f.H / s.cam.zoom, n = f.q < 0.75 ? 34 : 46, P = [[-0.27, -0.2, 0.062]]; for (let i = 1, k = 0; i < n && k < 900; k++) { const u = hs(k * 1.71 + 2) - 0.5, v = (hs(k * 3.13 + 7) - 0.5) * 0.76, d = Math.hypot(u * w, v * h * 1.1) / h, r = (0.016 + 0.05 * Math.pow(hs(k * 5.3), 2.2)) * (0.6 + 1.1 * Math.min(1, d)); if (d < 0.25 || P.some((q) => Math.hypot((q[0] - u) * w, (q[1] - v) * h) < (q[2] + r) * h * 1.35)) continue; P.push([u, v, r]); i++; }
      const c0 = BY(s.cam.y, 0); s.E = P.map(([u, v, r], i) => ({ x: s.cam.x + u * w, y: c0 + v * h, r: r * h, n: i, t: i === 0 ? 1.12 : i < 3 ? 2.38 + i * 0.17 : i < 11 ? 3.28 + (i - 3) * 0.075 : 4.24 + ((i - 11) / n) * 1.0, b: 1.5 + 3 * hs(i * 7.7), rot: 0.5 * (hs(i * 2.9) - 0.5), off: 6.9 + 1.4 * hs(i * 4.1) }));
      s.fx = f.fx([
        { solid: 1, add: 0, at: () => [p.x, p.y, 0.5], shape: { k: 'disk', r: 15 }, rate: 16, life: [1.6, 2.6], speed: [0.4, 1.4], dir: 'up', tex: 'billow', size: [1.4, 3, 4], sj: [0.6, 1.4], alpha: [0, 0.4, 0.25, 0], color: ['#4a1a86', '#2a0c56', '#14062e'], rot: [0, TAU], when: () => (f.t > 1 && f.t < 5.6 ? 1 : 0) },
        { at: () => [p.x, p.y, p.z + 3], shape: { k: 'sphere', r: 1 }, rate: 260, life: [0.6, 1.3], speed: [8, 24], dir: 'out', drag: 1.6, tex: 'lashlet', size: [0.3, 0.8, 0.3], sj: [0.5, 1.6], alpha: [1, 0.9, 0], pick: ['#e8b0ff', '#b04aff', '#ff70d0'], rot: [0, TAU], when: () => (f.t > 6.3 && f.t < 6.48 ? 1 : 0) },
      ]);
    },
    step(f, dt, t) {
      const s = f.st, want = t < 1.2 ? f.yaw : t < 2.45 ? -2.5 : t < 3.35 ? -0.35 : t < 3.9 ? 2.5 : SOUTH; f.yaw = turn(f.yaw, want, Math.min(1, dt * 7)); void s;
      if (t >= 6.3 && !f.worn) { f.wear(); f.shake = 1.8; f.inst.st.age = 0.5; }
    },
    cam(f, t) { const p = f.p, e = f.end0, a = f.st.cam, b = on(p.x, p.y, p.z + 2.9, f.base * 1.45), c = on(p.x, p.y, p.z + 3.2, f.base * 2.9); if (t < 6.3) return mixCam(mixCam(mixCam(f.from, a, sm(seg(t, 0.1, 1.2))), b, sm(seg(t, 2.3, 5))), c, E.inCubic(seg(t, 4.9, 6.25))); const w = Object.assign({}, e, { zoom: e.zoom * 1.3 }); return mixCam(mixCam(w, e, E.outCubic(seg(t, 6.3, 7.5))), f.home, f.going()); },
    // how open the picture itself is
    open(t) { let k = 1; for (const [a, d] of BLINK) k = Math.min(k, Math.pow(cl(Math.abs(t - a) / d), 1.4)); if (t > 5.5 && t < 6.3) k = Math.min(k, 1 - sm(seg(t, 5.55, 6.12)) * (1 - 0.0)); if (t > 5.75 && t < 6.0) k += 0.06 * sn((t - 5.75) * 25) * k; if (t >= 6.3) k = 0.62 * E.outBack(seg(t, 6.3, 6.75)) + 0.38 * sm(seg(t, 7, 7.9)); return k; },
    draw(f, ctx, t) {
      const s = f.st, p = f.p, late = t >= 6.3, home = f.going(), dk = sm(seg(t, 0.2, 1.1)), L = [{ x: p.x, y: p.y, z: p.z + 2, r: 8, c: '#c8a0ff', f: 0.75 * dk * (1 - home) }]; f.map(ctx, 'first', 1); if (f.pl.map) f.map(ctx, 'map', seg(t, 0, 0.4));
      for (const e of s.E) { const k = this.wide(e, t); if (k > 0) L.push({ x: e.x, y: (e.y + 1.5) / S, z: 0, r: e.r * 4.5 + 1.5, c: '#8a3aff', f: 0.42 * k * (1 - home) }); }
      f.grade(ctx, mix3(mix3(WHITE, [40, 26, 74], dk), WHITE, home), L);
      if (!late) { f.drawFx(ctx, s.fx); this.eyes(f, ctx, t, 0); f.you(ctx, { pose: this.pose(f, t), amb: mix3([1, 1, 1], [0.42, 0.34, 0.62], dk), lights: [{ p: [p.x - 4, p.y + 6, p.z + 7], c: [190, 120, 255], f: 0.75 * dk, r: 12 }] }); this.eyes(f, ctx, t, 1); f.fill(ctx, '#0a0214', 0.5 * seg(t, 5.3, 6.1)); } else {
        this.eyes(f, ctx, t, 0); f.world(ctx); add(ctx); const u = t - 6.3, k = E.outCubic(cl(u / 0.8)); flat(ctx, V.tex('iris', '#a040ff', 0), p.x, p.y, 5 + 15 * k, u * 0.3, 0.75 * (1 - seg(u, 0.5, 2))); flat(ctx, V.tex('lashes', '#ff5ac0', 0), p.x, p.y, 6 + 19 * k, -u * 0.2, 0.7 * (1 - seg(u, 0.3, 1.5))); norm(ctx);
        f.worn1(ctx); this.eyes(f, ctx, t, 1); f.drawFx(ctx, s.fx); f.fill(ctx, '#f0d8ff', 0.5 * (1 - seg(u, 0, 0.2)));
      }
      this.lids(f, ctx, t); f.say(ctx, 'something blinks', 0.95, 2.3); f.say(ctx, 'then another', 2.4, 4.0); f.say(ctx, 'they are all looking at you', 4.25, 6.1); f.title(ctx, 7.35);
    },
    wide(e, t) { if (t < e.t) return 0; if (t > e.off) return 1 - seg(t, e.off, e.off + 0.25); const b = (t - e.t) % (e.b + 1.4), bl = e.t + b > 6.6 ? 0 : hump(b, e.b, 0.075); return E.outBack(seg(t, e.t, e.t + 0.28)) * (1 - bl); },
    eyes(f, ctx, t, front) {
      const s = f.st, p = f.p, hx = p.x, hy = BY(p.y, p.z + 3); f.world(ctx); const mad = seg(t, 4.6, 5.8);
      for (const e of s.E) { if ((e.y > hy + 2) !== !!front) continue; const g = seg(t, e.t - 0.22, e.t + 0.05) * (1 - seg(t, e.off + 0.2, e.off + 0.42)); if (g <= 0) continue; const w = cl(this.wide(e, t)), dx = hx - e.x, dy = hy - e.y, l = Math.hypot(dx, dy) || 1, x = e.x + 0.12 * sn(t * 1.1 + e.n), y = e.y + 0.18 * sn(t * 0.9 + e.n * 2), r = e.r * (0.35 + 0.65 * E.outBack(g)) * (1 + 0.1 * mad);
        add(ctx); ctx.globalAlpha = 0.5 * w; ctx.drawImage(A.glowSprite('#8a30ff'), x - r * 2.7, y - r * 2.7, r * 5.4, r * 5.4); norm(ctx);
        // what it sees by
        if (mad > 0 && w > 0.4 && t < 6.4) { add(ctx); const nx = -dy / l, ny = dx / l, q = ctx.createLinearGradient(x, y, hx, hy); q.addColorStop(0, A.rgb('#c060ff', 0.26 * mad)); q.addColorStop(0.9, A.rgb('#7a20ff', 0.03)); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x + nx * r * 0.5, y + ny * r * 0.5); ctx.lineTo(hx + nx * 1.1, hy + ny * 1.1); ctx.lineTo(hx - nx * 1.1, hy - ny * 1.1); ctx.lineTo(x - nx * r * 0.5, y - ny * r * 0.5); ctx.fill(); norm(ctx); }
        ctx.save(); ctx.globalAlpha = cl(g * 2); const j = 0.02 * mad; EYE(ctx, x, y, r, [(dx / l) * 0.62 + j * sn(t * 40 + e.n), (dy / l) * 0.62 + j * cs(t * 37 + e.n * 3)], 1 - w, e.n, 1.1 - 0.6 * mad, e.rot); ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
    pose(f, t) { const a = sm(seg(t, 1.25, 1.6)) * (1 - seg(t, 3.9, 4.3)), b = sm(seg(t, 4.35, 4.75)), sh = 0.03 * sn(t * 34) * b; return { look: 0.35 * a - 0.45 * b, armL: 0.25 * a + 2.3 * b + sh, armR: 0.2 * a + 2.38 * b - sh, armLside: 0.3 * a - 0.5 * b, armRside: -0.3 * a + 0.5 * b, lean: -0.12 * a + 0.3 * b, dz: -0.12 * b, legL: -0.12 * a - 0.2 * b, legR: 0.12 * a + 0.3 * b }; },
    // two lids over the whole picture, with lashes on them
    lids(f, ctx, t) {
      const k = this.open(t); if (k >= 0.995) return; const W = f.W, H = f.H, y = H / 2; f.px(ctx);
      for (const q of [-1, 1]) { const hh = H * 0.98 * Math.max(0.004, k), at = (u) => [lerp(-0.25 * W, 1.25 * W, u), y + q * 4 * u * (1 - u) * hh * (q < 0 ? 1.06 : 0.92)]; ctx.beginPath(); ctx.moveTo(-0.25 * W, y + q * H); ctx.lineTo(-0.25 * W, y); for (let i = 1; i <= 30; i++) { const P = at(i / 30); ctx.lineTo(P[0], P[1]); } ctx.lineTo(1.25 * W, y + q * H); ctx.closePath(); ctx.fillStyle = '#0a0312'; ctx.fill(); ctx.save(); ctx.clip(); for (const [w, c] of [[0.2, 'rgba(58,18,88,0.35)'], [0.12, 'rgba(74,26,108,0.45)'], [0.06, 'rgba(106,44,146,0.6)'], [0.025, 'rgba(160,90,206,0.7)']]) { ctx.strokeStyle = c; ctx.lineWidth = H * w; ctx.stroke(); } ctx.restore(); ctx.strokeStyle = 'rgba(224,160,255,0.75)'; ctx.lineWidth = Math.max(1.5, H * 0.004); ctx.stroke();
        ctx.fillStyle = '#08020f'; for (let i = 0; i < 33; i++) { const u = 0.17 + (i / 32) * 0.66, P = at(u), a = (u - 0.5) * 1.5, l = H * (q < 0 ? 0.1 : 0.055) * (0.8 + 0.4 * hs(i * 3.1)), wd = H * 0.0065, tx = P[0] + sn(a) * l * 1.5, ty = P[1] - q * l * (0.35 + 0.65 * (1 - k)) * cs(a); ctx.beginPath(); ctx.moveTo(P[0] - wd, P[1] + q * 2); ctx.quadraticCurveTo(P[0] - wd * 0.4, (P[1] + ty) / 2, tx, ty); ctx.quadraticCurveTo(P[0] + wd, (P[1] + ty) / 2, P[0] + wd, P[1] + q * 2); ctx.fill(); } }
    },
  };

  // =====================================================================
  // HELIOS — it's night, and then it isn't: the light comes down the town like a wave and everything it
  // touches flowers. All of them are looking at something behind you. You look up, under your hand. The
  // sun comes in over the top of the picture, far too big, and settles behind your head as if it had
  // always been there, and grows its rays one at a time.
  // =====================================================================
  const HE = SIG.helios.parts, NRAY = 16;
  FILMS.helios = {
    dur: 10.4, climax: 6.0, warm: 1.9, feet: 0.85,
    cues: [[0.4, 'hover'], [1.0, 'swell'], [1.15, 'whoosh', 0.7], [1.6, 'nibble'], [1.9, 'nibble'], [2.2, 'nibble'], [2.5, 'nibble'], [3.1, 'swell'], [3.9, 'biome'], [5.05, 'close'], ...Array.from({ length: 8 }, (_, i) => [5.16 + i * 0.1, 'tick', i]), [6.0, 'boom'], [6.02, 'bless'], [6.1, 'shimmer']],
    start(f) {
      const s = f.st, p = f.p; f.grab('map', f.wide); s.D = dark(); MOON(360); s.v = [];
      for (let i = 0, n = f.q < 0.75 ? 46 : 74; i < 500 && s.v.length < n; i++) { const a = hs(i * 1.9) * TAU, r = 3 + 14.5 * Math.sqrt(hs(i * 3.7)), x = p.x + cs(a) * r * 1.12, y = p.y + sn(a) * r * 0.86; if (s.v.some((q) => Math.hypot(q.x - x, q.y - y) < 1.25) || (y > p.y + 1 && Math.abs(x - p.x) < 1.1 * (y - p.y)) || (W0.free && !W0.free(x, y, 0.6))) continue; s.v.push({ x, y, r, g: 0, w: 0, hs: hs(i * 5.3), k: 1.25 + 0.5 * hs(i * 8.1), del: 0.35 * hs(i * 6.3) }); } s.v.sort((a, b) => a.y - b.y);
      s.fx = f.fx([
        { solid: 1, add: 0, at: () => [p.x, p.y, 0.5], shape: { k: 'disk', r: 14 }, rate: 34, life: [2, 3.4], speed: [0.8, 2.4], dir: 'up', spread: 0.8, orbit: 0.3, tex: 'sunpetal', size: [0.2, 0.42, 0.4, 0.2], sj: [0.6, 1.4], alpha: [0, 1, 1, 0], pick: ['#ffd23a', '#ffb41e', '#f09010'], rot: [0, TAU], spin: [-3, 3], when: () => (f.t > 2 && f.t < 8.6 ? 1 : 0) },
        { at: () => HE.centre(f.host), shape: { k: 'sphere', r: 1.6 }, rate: 330, life: [0.6, 1.3], speed: [9, 26], dir: 'out', drag: 1.1, tex: 'sunray', stretch: 0.16, maxLen: 2.6, size: [0.12, 0.2, 0.04], alpha: [1, 1, 0], pick: ['#fff0b0', '#ffc83a', '#ff9a12'], when: () => (f.t > 6 && f.t < 6.16 ? 1 : 0) },
      ]);
    },
    step(f, dt, t) {
      const s = f.st; f.yaw = turn(f.yaw, t < 1.2 ? f.yaw : t < 4.95 ? -SOUTH : SOUTH, Math.min(1, dt * (t < 4 ? 6 : 8))); const fy = this.front(t) * f.H;
      for (const v of s.v) { const q = R.toScreen(v.x, v.y, 0); if (q[1] < fy && t < 5.9) { v.del -= dt; if (v.del < 0) v.g = Math.min(1, v.g + dt * 1.7); } if (t > 5.9 && (v.r < 6.4 || q[1] < f.H * 0.42)) v.g = Math.max(0, v.g - dt * 5); if (t > f.cs.dur - 1.7) v.g = Math.max(0, v.g - dt * 1.9); }
      if (t >= 6 && !f.worn) { f.wear(); f.shake = 1.7; const q = f.inst.st; q.age = 0.9; q.ct = 0.05; }
    },
    front: (t) => lerp(-0.35, 1.5, E.inOutSine(seg(t, 0.95, 2.35))),
    cam(f, t) { const p = f.p, a = on(p.x, p.y, p.z + 3.4, f.base * 1.12), b = on(p.x, p.y, p.z + 5, f.base * 0.98), e = f.end0; if (t < 6) return mixCam(mixCam(mixCam(f.from, a, sm(seg(t, 0.1, 1.5))), b, sm(seg(t, 2.6, 4.4))), e, sm(seg(t, 4.5, 5.4))); const w = Object.assign({}, e, { zoom: e.zoom * 1.1 }); return mixCam(mixCam(w, e, E.outCubic(seg(t, 6, 6.7))), f.home, f.going()); },
    draw(f, ctx, t) {
      const s = f.st, p = f.p, W = f.W, H = f.H, home = f.going(), D = s.D; f.map(ctx, 'first', 1); if (f.pl.map) f.map(ctx, 'map', seg(t, 0, 0.4)); const day = seg(t, 0.9, 2.2), on1 = (1 - home);
      lift(f, ctx, 'map', Math.min(1, D * 1.15) * day * on1); if (D > 0.4) lift(f, ctx, 'map', (D - 0.4) * day * on1);
      const sun = this.sun(f, t), I = { t, st: { c: HE.centre(f.host), up: 1, f: 0.3 + 0.7 * hump(t, 6.1, 0.4) } }, hot = seg(t, 3, 4.6);
      f.world(ctx); if (day > 0) this.shade(f, ctx, t, day * on1);
      const fl = (front) => { f.world(ctx); for (const v of s.v) if (v.g > 0.02 && (v.y > p.y) === front) { const g = { x: p.x, y: p.y - 1.5, z: 0 }; ctx.save(); const ox = v.x, oy = BY(v.y, 0); ctx.globalAlpha = 0.28; ctx.fillStyle = '#1a1404'; ctx.beginPath(); ctx.ellipse(ox, oy + 0.35, 0.36 * v.k * v.g, 0.6 * v.k * v.g, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.translate(ox, oy); ctx.scale(v.k, v.k); ctx.translate(-ox, -oy); HE.flower(ctx, I, g, v); ctx.restore(); } };
      fl(false); if (t < 6) { if (t > 5.02) { f.world(ctx); add(ctx); put(ctx, A.glowSprite('#ff9a10'), I.st.c[0], BY(I.st.c[1], I.st.c[2]), 8, 0, 0.8); norm(ctx); HE.hero(ctx, I, f.host, Math.floor(seg(t, 5.12, 5.95) * NRAY + 0.01)); }
        f.you(ctx, { pose: this.pose(f, t), shadow: 1 - day, lights: [{ p: [p.x, p.y - 14, p.z + 16], c: [255, 210, 120], f: 0.9 * day, r: 22 }, { p: [p.x, p.y + 7, p.z + 8], c: [255, 220, 160], f: 0.5 * day, r: 14 }], amb: mix3([1, 1, 1], [0.92, 0.84, 0.72], day) }); } else { f.worn1(ctx); }
      fl(true); f.drawFx(ctx, s.fx);
      // the light: a wave of it, coming down the picture
      const nt = mix3(mix3(WHITE, mix3([58, 72, 128], [176, 188, 230], D), seg(t, 0.1, 0.8)), WHITE, 0), dy = mix3(mix3([255, 238, 206], [255, 222, 160], hot), WHITE, home), y = this.front(t); f.px(ctx); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createLinearGradient(0, (y - 0.34) * H, 0, (y + 0.3) * H); g.addColorStop(0, A.rgb(dy)); g.addColorStop(0.45, 'rgb(255,214,150)'); g.addColorStop(0.72, A.rgb(mix3(nt, [255, 120, 50], 0.55))); g.addColorStop(1, A.rgb(nt)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
      if (day > 0 && day < 1) { add(ctx); const q = ctx.createLinearGradient(0, (y - 0.16) * H, 0, (y + 0.14) * H); q.addColorStop(0, 'rgba(255,170,60,0)'); q.addColorStop(0.55, 'rgba(255,170,70,0.42)'); q.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = q; ctx.fillRect(0, 0, W, H); norm(ctx); }
      if (sun.a > 0) this.disc(f, ctx, t, sun);
      if (t >= 6) { f.fill(ctx, '#ffe9a0', 0.5 * (1 - seg(t, 6, 6.22))); f.title(ctx, 7.0); }
      f.say(ctx, 'dawn, all at once', 0.75, 2.4); f.say(ctx, 'the heat of a thousand summers', 2.55, 4.05); f.say(ctx, 'look up', 4.2, 5.5);
    },
    // where the sun is on the picture and how big
    sun(f, t) { const c = HE.centre(f.host), q = R.toScreen(c[0], c[1], c[2]), k = sm(seg(t, 3.0, 5.05)), z = R.cam.zoom, r1 = HE.SR * z, y0 = -0.62 * f.H; return { a: t > 2.6 && t < 5.05 ? 1 : 0, x: q[0], y: lerp(y0, q[1], Math.pow(k, 1.25)), r: lerp(f.H * 0.5, r1, Math.pow(k, 1.5)), k }; },
    disc(f, ctx, t, o) {
      const { x, y, r } = o; f.px(ctx); add(ctx); const b = 1 - 0.45 * o.k; ctx.globalAlpha = 0.5 * b; ctx.drawImage(A.glowSprite('#ff8a10'), x - r * 3, y - r * 3, r * 6, r * 6); norm(ctx); put(ctx, V.tex('sunpetals', '#ff8a10', 0), x, y, r * 2.05, -t * 0.09, 0.85); put(ctx, V.tex('sunpetals', '#ffb81e', 0), x, y, r * 1.62, t * 0.12, 0.95); put(ctx, HE.FACE(380), x, y, r, t * 0.07, 1); add(ctx); put(ctx, HE.FACE(380), x, y, r, t * 0.07, 0.2); norm(ctx);
    },
    // what you throw on the ground: long and pointing away from it, shorter as it climbs
    shade(f, ctx, t, k) { const p = f.p, u = seg(t, 1.2, 4.6), L = lerp(4.2, 0.7, E.outCubic(u)), a = SOUTH + lerp(0.55, 0, u), dx = cs(a) * L, dy = sn(a) * L, q = this.pose(f, Math.min(t, 5.99)), w = Math.abs(q.armLside || 0) > 0.7 ? 1 : 0, B = [[-0.82, 0.82, 0, 3.3], [-0.5, 0.5, 3.2, 4.2], ...(w ? [[-2.3, 2.3, 2.4, 3.2]] : [[-1.6, -0.82, 1.6, 3.2], [0.82, 1.6, 1.6, 3.2]])]; ctx.save(); ctx.globalAlpha = 0.34 * k; ctx.fillStyle = '#0c0a1c'; ctx.beginPath(); for (const [x0, x1, v0, v1] of B) { const pt = (x, v) => [p.x + x + dx * v, BY(p.y + dy * v, 0)]; const P = [pt(x0, v0), pt(x1, v0), pt(x1, v1), pt(x0, v1)]; ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); } ctx.fill('nonzero'); ctx.restore(); },
    pose(f, t) { const a = sm(seg(t, 1.35, 1.75)) * (1 - sm(seg(t, 4.75, 5.1))), b = sm(seg(t, 5.1, 5.75)); return { armR: 2.45 * a, armRside: 0.42 * a - 1.5 * b, armL: 0.15 * a, armLside: 0.2 * a + 1.5 * b, look: 0.2 * a + 0.45 * seg(t, 2.7, 3.6) * a + 0.4 * b, lean: -0.1 * a - 0.1 * b, dz: 0.5 * b }; },
  };

  // =====================================================================
  // UMBRAL CHOIR — the lamps go out. Out of the ground, one after another, come seven people with their
  // heads down. They look up. You raise your hands, since somebody has to; one side, the other, the
  // middle, and it goes on getting louder until you shut your fist. Nothing at all. Then the last chord.
  // =====================================================================
  const UC = SIG.umbralchoir.parts, VIO = ['#e4d8ff', '#b490ff', '#7a4aff'], BEAT = [3.95, 4.5, 5.05];
  FILMS.umbralchoir = {
    dur: 10.9, climax: 6.75, warm: 2.75, feet: 0.85,
    cues: [[0.4, 'close'], [0.7, 'snuff'], [1.0, 'snuff'], [1.3, 'snuff'], [1.6, 'drink'], [2.9, 'slip'], [3.05, 'shimmer'], [3.95, 'bless'], [4.5, 'bless'], [5.05, 'bless'], [5.2, 'swell'], [6.1, 'snap'], [6.75, 'biome'], [6.76, 'boom'], [6.8, 'bless'], [6.9, 'shimmer']],
    start(f) {
      const s = f.st, p = f.p; f.grab('map', f.wide); s.S = UC.SING.map((q, i) => Object.assign({}, q, { r: q.r * 1.5, H: q.H * 1.42, w: q.w * 1.35, up: 1.5 + (Math.abs(i - 3) * 0.22 + 0.1 * (i & 1)), g: i < 3 ? 0 : i > 3 ? 1 : 2, I: { t: 0, st: { cr: -1, cx: p.x, cy: p.y, in: 1 } } })); s.O = { t: 0, st: { cr: 0, cx: p.x, cy: p.y, in: 1 } }; s.lv = [0, 0, 0];
      const mouth = (q) => (q.F ? [q.F.Hc[0] + q.F.nf[0] * q.F.hr, q.F.Hc[1] + q.F.nf[1] * q.F.hr, q.F.Hc[2] + q.F.nf[2] * q.F.hr - 0.1] : [p.x, p.y, 0]);
      s.fx = f.fx([
        ...s.S.map((q) => ({ at: () => mouth(q), shape: { k: 'point' }, rate: 4, life: [0.8, 1.05], speed: 4.6, dir: () => { const m = mouth(q), d = [p.x - m[0], p.y - m[1], p.z + 3 - m[2]], l = Math.hypot(...d) || 1; return d.map((v) => v / l); }, tex: 'voice', stretch: 0.001, size: [0.2, 1, 1.7], alpha: [0, 0.95, 0.5, 0], pick: VIO, when: () => s.lv[q.g] })),
        { at: () => [p.x, p.y, 0.05], shape: { k: 'point' }, flat: [0, 0], rate: 2.2, life: [1.4, 1.8], tex: 'cymatic', size: [1, 9, 15], alpha: [0, 0.8, 0], pick: ['#8a5aff', '#a888ff', '#6a3af0'], rot: [0, TAU], spin: [-0.1, 0.1], when: () => (f.t > 3.95 && f.t < 6.0 ? s.lv[0] : 0) },
        { at: () => [p.x, p.y, 0.3], shape: { k: 'disk', r: 9 }, rate: 30, life: [1.2, 2.2], speed: [1, 3.4], dir: 'up', tex: 'neume', size: [0.1, 0.42, 0.3], sj: [0.6, 1.5], alpha: [0, 1, 0], pick: VIO, when: () => (f.t < 6.05 ? s.lv[2] : 0) },
        { at: () => [p.x, p.y, 0.06], shape: { k: 'point' }, flat: [0, 0], rate: 30, life: [1.5, 2.2], tex: 'cymatic', size: [2, 17, 26], alpha: [1, 0.6, 0], pick: ['#c8b0ff', '#8a5aff'], rot: [0, TAU], when: () => (f.t > 6.75 && f.t < 6.9 ? 1 : 0) },
        { at: () => [p.x, p.y, p.z + 3], shape: { k: 'sphere', r: 2 }, rate: 170, life: [0.8, 1.6], speed: [6, 17], dir: 'out', drag: 1.4, tex: 'neume', size: [0.3, 0.7, 0.3], sj: [0.6, 1.5], alpha: [1, 1, 0], pick: VIO, when: () => (f.t > 6.75 && f.t < 6.93 ? 1 : 0) },
      ]);
    },
    step(f, dt, t) {
      const s = f.st; f.yaw = turn(f.yaw, t < 1.6 ? f.yaw : t < 6.1 ? -SOUTH : SOUTH, Math.min(1, dt * (t < 6 ? 5 : 30)));
      BEAT.forEach((b, i) => { const k = t < b || t > 6.1 ? 0 : 1; s.lv[i] += (k - s.lv[i]) * Math.min(1, dt * (k ? 5 : 40)); }); s.O.t += dt; s.O.st.cr = 0.25 + 0.6 * seg(t, 5.2, 6);
      for (const q of s.S) { q.I.t += dt; const e = q.I.st; e.cr = -1.05 + 1.05 * sm(seg(t, 2.85 + 0.06 * q.i, 3.3 + 0.06 * q.i)) + 0.95 * s.lv[q.g] * (0.55 + 0.45 * seg(t, 5, 6)); if (t < 6.75) q.F = UC.frame(q.I, f.host, q); }
      if (t > 3.95 && t < 6.05) f.shake = Math.max(f.shake, 0.18 * (s.lv[0] + s.lv[1] + s.lv[2]) * seg(t, 5, 6)); if (t >= 6.75 && !f.worn) { f.wear(); f.shake = 1.9; const q = f.inst.st; q.age = 1.1; q.in = 1; q.ct = 0.35; }
    },
    cam(f, t) { const p = f.p, a = on(p.x, p.y - 1.4, p.z + 3, f.base * 1.85), b = on(p.x, p.y - 2, p.z + 4.6, f.base * 1.42), e = f.end0; if (t < 6.12) return mixCam(mixCam(f.from, a, sm(seg(t, 0.1, 1.9))), b, sm(seg(t, 3.4, 5.6))); if (t < 6.75) return on(p.x, p.y, p.z + 2.7, f.base * lerp(2.5, 2.6, seg(t, 6.12, 6.75))); const w = Object.assign({}, e, { zoom: e.zoom * 1.16 }); return mixCam(mixCam(w, e, E.outCubic(seg(t, 6.75, 7.6))), f.home, f.going()); },
    draw(f, ctx, t) {
      const s = f.st, p = f.p, home = f.going(), dk = sm(seg(t, 0.3, 1.5)), all = (s.lv[0] + s.lv[1] + s.lv[2]) / 3;
      if (t > 6.1 && t < 6.75) { f.fill(ctx, '#020106'); f.world(ctx); f.glow(ctx, p.x, p.y, p.z + 3, 5, '#3a1f7a', 0.35); f.you(ctx, { pose: this.pose(f, t), shadow: 0, amb: [0.1, 0.08, 0.17], lights: [{ p: [p.x - 4, p.y - 3, p.z + 8], c: [150, 110, 255], f: 0.5, r: 8 }] }); return; }
      f.map(ctx, 'first', 1); if (f.pl.map) f.map(ctx, 'map', seg(t, 0, 0.4)); const late = t >= 6.75, L = [{ x: p.x, y: p.y, z: p.z + 2, r: 10 + 12 * all, c: '#9a78ff', f: (0.5 * dk + 0.6 * all + (late ? 1.1 : 0)) * (1 - home) }]; if (!late) for (const q of s.S) if (q.F) L.push({ x: q.F.B[0], y: q.F.B[1], z: 5, r: 5, c: '#8a5aff', f: (0.1 + 0.9 * s.lv[q.g]) * cl(1 + q.I.st.cr) * dk }); f.grade(ctx, mix3(mix3(WHITE, late ? [70, 54, 112] : [26, 18, 50], dk), WHITE, home), L);
      if (!late) {
        f.world(ctx); ctx.save(); const ox = p.x, oy = BY(p.y - 1.4, 0); ctx.translate(ox, oy); ctx.scale(1.5, 1.5); ctx.translate(-ox, -oy); const gr = (i) => { const g = i < 4 ? 0 : i > 8 ? 1 : 2, j = Math.abs(i - (g === 0 ? 3 : g === 1 ? 9 : 6)); return E.outBack(seg(t, BEAT[g] + j * 0.06, BEAT[g] + 0.42 + j * 0.06)); }; UC.organ(ctx, s.O, f.host, '', gr); UC.organ(ctx, s.O, f.host, 'light', gr); ctx.restore(); f.world(ctx);
        for (const q of s.S.slice().sort((a, b) => a.F.d - b.F.d)) { const k = sm(seg(t, q.up, q.up + 1.1)); if (k <= 0) continue; const x = q.F.B[0], y = BY(q.F.B[1], 0); ctx.globalAlpha = cl(k * 3); ctx.fillStyle = 'rgba(2,0,8,0.8)'; ctx.beginPath(); ctx.ellipse(x, y, 1.8, 1.8 * S, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.save(); ctx.beginPath(); ctx.rect(x - 4, y - 14, 8, 14); ctx.ellipse(x, y, 1.7, 1.7 * S, 0, 0, PI); ctx.clip(); ctx.translate(0, (1 - k) * 6.4 * C * 1.42); UC.singer(ctx, q.I, f.host, q); ctx.restore(); }
        f.you(ctx, { pose: this.pose(f, t), amb: mix3([1, 1, 1], [0.4, 0.34, 0.6], dk), lights: [{ p: [p.x, p.y - 7, p.z + 7], c: [170, 130, 255], f: 0.5 * dk + 0.9 * all, r: 12 }, { p: [p.x - 3, p.y + 5, p.z + 8], c: [190, 170, 255], f: 0.4 * dk, r: 9 }] }); f.drawFx(ctx, s.fx);
      } else { f.drawFx(ctx, s.fx); f.worn1(ctx); f.fill(ctx, '#d8c4ff', 0.6 * (1 - seg(t, 6.75, 6.98))); }
      f.say(ctx, 'silence, singing', 0.7, 2.4); f.say(ctx, 'shadows open their eyes', 2.75, 4.2); f.say(ctx, 'join us', 4.5, 6.0); f.title(ctx, 7.75);
    },
    pose(f, t) {
      const r = sm(seg(t, 3.3, 3.75)), o = (b) => sm(seg(t, b - 0.12, b + 0.08)) * (1 - sm(seg(t, b + 0.2, b + 0.5))), l = o(BEAT[0]), q = o(BEAT[1]), c = o(BEAT[2]), g = sm(seg(t, 5.3, 6.0)); if (t > 6.1) return { armL: 1.7, armR: 1.7, armLside: -0.3, armRside: 0.3, look: -0.55 };
      return { armL: 1.9 * r - 0.5 * l - 0.7 * c + 0.9 * g, armLside: 0.35 * r + 0.95 * l + 0.25 * g, armR: 1.9 * r - 0.5 * q - 0.7 * c + 0.9 * g, armRside: -0.35 * r - 0.95 * q - 0.25 * g, look: 0.12 * r + 0.3 * g, roll: 0.09 * (q - l), lean: 0.1 * c - 0.12 * g };
    },
  };

  // =====================================================================
  // MAELSTROM — the sea comes in from every side and shuts over the town, and then it starts to turn:
  // the streets go round, faster toward the middle, and the middle is where you are. Down it. At the
  // bottom it's quiet, with the town standing on the sea floor. You put your arms out, and it stands up
  // round you, all of it, and leaves you a dry place to stand.
  // =====================================================================
  const FOAM = '#dff4ff', CAUST = () => SF.tex('mlcaust', 256, 256, (u, v) => { const n = (a, b, z) => { const f = (x0, y0) => { const x = x0 * 0.82 - y0 * 0.57, y = x0 * 0.57 + y0 * 0.82; return SF.noise(x * 6 + 1.6 * SF.noise(x * 4 + 9, y * 4, z + 5) + 20, y * 6 + 1.6 * SF.noise(x * 4, y * 4 + 7, z + 9) + 20, z); }; const wu = cl((a - 0.8) / 0.2), wv = cl((b - 0.8) / 0.2); return lerp(lerp(f(a, b), f(a - 1, b), wu), lerp(f(a, b - 1), f(a - 1, b - 1), wu), wv); }, x = 1 - Math.abs(n(u, v, 3.3) * 2 - 1), y = 1 - Math.abs(n(v, u, 8.1) * 2 - 1); return [190, 240, 255, cl(Math.pow(x, 9) + Math.pow(y, 11)) * 0.9]; });
  FILMS.maelstrom = {
    dur: 10.8, climax: 6.5, warm: 2.5, feet: 0.85,
    cues: [[0.3, 'whoosh', 0.6], [0.6, 'splash'], [1.2, 'splash'], [1.7, 'splash'], [1.9, 'swell'], [2.6, 'drink'], [3.4, 'drink'], [3.95, 'whoosh', 0.7], [4.3, 'swell'], [4.8, 'whoosh', 0.9], [5.4, 'plop'], [5.5, 'thunder'], [6.35, 'whoosh', 1.4], [6.5, 'boom'], [6.52, 'splash'], [6.7, 'splash'], [7.0, 'shimmer']],
    start(f) {
      const s = f.st, p = f.p; f.grab('map', f.wide); s.cv = canvas((f.W * R.dpr) / 2, (f.H * R.dpr) / 2); s.sh = Array.from({ length: 26 }, (_, i) => ({ a: hs(i * 1.7) * TAU, r: 7 + 11 * hs(i * 2.9), z: 1.5 + 6 * hs(i * 4.3), v: 0.25 + 0.3 * hs(i * 5.9), k: 0.4 + 0.5 * hs(i * 7.1) }));
      s.rim = (t) => (t < 6.5 ? lerp(34, 1.7, sm(seg(t, 0.25, 2.0))) : lerp(2, 11.5, E.outCubic(seg(t, 6.5, 7.1))) + 26 * E.inQuad(seg(t, f.cs.dur - 2.3, f.cs.dur - 0.6)));
      s.fx = f.fx([
        { at: () => [p.x, p.y, 0.1], shape: { k: 'fn', fn: () => { const a = Math.random() * TAU, r = s.rim(f.t); return [[cs(a) * r, sn(a) * r, 0], [cs(a), sn(a), 0]]; } }, rate: 90, life: [0.5, 1], speed: [0.4, 1.8], dir: 'up', tex: 'froth', size: [0.5, 1.2, 0.7], sj: [0.5, 1.6], alpha: [0, 0.95, 0.7, 0], pick: [FOAM, '#9adcff'], rot: [0, TAU], spin: [-1, 1], when: () => (f.t < 2.3 || (f.t > 6.5 && f.t < f.cs.dur - 0.9) ? 1 : 0) },
        { at: () => [p.x, p.y, 0.4], shape: { k: 'ring', r: 2.6, r0: 1.4 }, rate: 420, life: [0.7, 1.4], speed: [7, 19], dir: 'up', spread: 0.7, acc: [0, 0, -17], tex: 'droplet', stretch: 0.09, maxLen: 1.6, size: [0.12, 0.22, 0.08], sj: [0.5, 1.8], alpha: [1, 1, 0.8, 0], pick: [FOAM, '#8adcff', '#4ab8f8'], when: () => (f.t > 6.5 && f.t < 6.75 ? 1 : 0) },
        { at: () => [p.x, p.y, 0.4], shape: { k: 'disk', r: 13 }, rate: 40, life: [1, 2], speed: [1.6, 4], dir: 'up', tex: 'froth', size: [0.06, 0.26, 0.16], sj: [0.6, 1.6], alpha: [0, 0.9, 0], pick: [FOAM, '#7ad0ff'], when: () => (f.t > 5.4 && f.t < 6.45 ? 1 : 0) },
      ]);
    },
    step(f, dt, t) { f.yaw = turn(f.yaw, SOUTH, Math.min(1, dt * 4)); if (t > 3.9 && t < 5.4) f.shake = Math.max(f.shake, 0.3); if (t >= 6.5 && !f.worn) { f.wear(); f.shake = 2; f.inst.st.t = 0.55; } },
    cam(f, t) { const p = f.p, a = on(p.x, p.y, p.z + 2, f.base * 1.02), b = on(p.x, p.y, p.z + 0.5, f.base * 4.2), d = on(p.x, p.y, p.z + 2.5, f.base * 1.5), g = on(p.x, p.y, p.z + 3.2, f.base * 1.22), e = f.end0; if (t < 4.1) return mixCam(mixCam(f.from, a, sm(seg(t, 0.1, 1.9))), b, E.inExpo(seg(t, 2.7, 4.1))); if (t < 5.4) return d; if (t < 6.5) return mixCam(mixCam(g, on(p.x, p.y, p.z + 3, f.base * 1.42), 1), g, E.outCubic(seg(t, 5.4, 6.4))); const w = Object.assign({}, e, { zoom: e.zoom * 1.14 }); return mixCam(mixCam(w, e, E.outCubic(seg(t, 6.5, 7.3))), f.home, f.going()); },
    draw(f, ctx, t) {
      const s = f.st, p = f.p, W = f.W, H = f.H, home = f.going(); f.say(ctx, 'the water pulls', 0.7, 2.5); f.say(ctx, 'down', 2.9, 4.0); f.say(ctx, 'and down', 4.2, 5.6);
      if (t >= 4.1 && t < 5.4) { this.fall(f, ctx, t); f.fill(ctx, '#02101f', Math.max(1 - seg(t, 4.1, 4.3), seg(t, 5.15, 5.4))); return; }
      const deep = t > 5; f.map(ctx, 'first', 1); if (f.pl.map) f.map(ctx, 'map', seg(t, 0, 0.4)); if (t > 1.7 && t < 4.1) this.twist(f, ctx, t);
      const rim = s.rim(t), cx = p.x, cy = BY(p.y, 0), wall = () => { ctx.beginPath(); ctx.rect(cx - 90, cy - 90, 180, 180); for (let i = 0; i <= 72; i++) { const a = -(i / 72) * TAU, r = rim * (1 + 0.035 * sn(a * 5 + t * 2.2) + 0.03 * sn(a * 9 - t * 3.1)) + 0.12 * sn(a * 14 + t * 5), x = cx + cs(a) * r, y = cy + sn(a) * r * S; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); };
      if (deep && t < 6.5) { f.grade(ctx, [34, 92, 128], [{ x: p.x, y: p.y, z: 0, r: 15, c: '#5ac8f0', f: 0.8 }, { x: p.x - 7, y: p.y - 5, z: 0, r: 7, c: '#3aa0d8', f: 0.4 }]); this.caustic(f, ctx, t, 0.13); this.shoal(f, ctx, t, 0); } else {
        // everything outside the edge is under it
        if (t >= 6.5) f.grade(ctx, mix3([104, 140, 172], WHITE, home), [{ x: p.x, y: p.y, z: 0, r: 13, c: '#5ac8ff', f: 0.5 * (1 - home) }]); f.world(ctx); ctx.save(); wall(); ctx.clip('evenodd'); f.fill(ctx, '#052c62', 0.68 * (t < 6.5 ? seg(t, 0.2, 0.6) : 1)); this.caustic(f, ctx, t, 0.2); ctx.restore(); f.world(ctx); ctx.lineJoin = 'round'; for (const [w, c, a] of [[1.5, '#5ab8f0', 0.35], [0.75, FOAM, 0.6], [0.25, '#ffffff', 0.95]]) { ctx.strokeStyle = A.rgb(c, a); ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 72; i++) { const a = -(i / 72) * TAU, r = rim * (1 + 0.035 * sn(a * 5 + t * 2.2) + 0.03 * sn(a * 9 - t * 3.1)) + 0.12 * sn(a * 14 + t * 5), x = cx + cs(a) * r, y = cy + sn(a) * r * S; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
        if (t < 4.1 && t > 1.6) { const k = seg(t, 1.7, 3.2), h = 1 + 5.4 * E.inQuad(seg(t, 2.2, 4.0)); f.world(ctx); add(ctx); const q = t - 1.7; for (const [r, c, v, a] of [[15, '#1a7ad8', 0.9, 0.75], [9.5, '#2a9ae8', 1.6, 0.85], [5.6, '#8ad4ff', 2.6, 0.9]]) flat(ctx, V.tex('whirlpool', c, 0), p.x, p.y, r, q * q * 0.5 * v + q * v * 0.5, a * k); norm(ctx); const g = ctx.createRadialGradient(cx, 0, 0, cx, 0, h); g.addColorStop(0, 'rgba(1,8,22,0.98)'); g.addColorStop(0.6, 'rgba(2,20,48,0.85)'); g.addColorStop(1, 'rgba(3,40,90,0)'); ctx.save(); ctx.globalAlpha = k; ctx.translate(0, cy); ctx.scale(1, S); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, 0, h, 0, TAU); ctx.fill(); ctx.restore(); }
        if (t >= 6.5) { const k = (1 - seg(t, f.cs.dur - 1.6, f.cs.dur - 0.8)); f.world(ctx); add(ctx); for (const [m, c, v, a] of [[1.32, '#2a9ae8', 0.5, 0.8], [1.62, '#1a7ad8', 0.38, 0.75], [2.1, '#1266c0', 0.28, 0.65]]) flat(ctx, V.tex('waves', c, 0), p.x, p.y, rim * m, t * v, a * k); norm(ctx); }
      }
      f.drawFx(ctx, s.fx); if (t < 6.5) { const sink = t < 4.1 ? E.inQuad(seg(t, 3.1, 4.1)) : 0; if (sink < 0.95) f.you(ctx, { z: p.z - 2.4 * sink, yaw: f.yaw + 9 * sink * sink + (t < 4.2 ? 2.4 * E.inQuad(seg(t, 2.3, 3.4)) : 0), pose: this.pose(f, t), shadow: deep ? 1 : 1 - seg(t, 1.6, 2), amb: mix3([1, 1, 1], [0.4, 0.62, 0.8], deep ? 1 : seg(t, 0.8, 2)), lights: [{ p: [p.x - 3, p.y + 3, p.z + 10], c: [140, 220, 255], f: deep ? 0.8 : 0.3 * seg(t, 1, 2), r: 12 }] }); if (deep) { this.shafts(f, ctx, t); this.shoal(f, ctx, t, 1); f.fill(ctx, '#02101f', 1 - seg(t, 5.4, 5.7)); } } else { f.worn1(ctx); f.fill(ctx, '#bfe8ff', 0.5 * (1 - seg(t, 6.5, 6.74))); f.title(ctx, 7.55); }
    },
    // the town, turned round in rings, faster toward the middle
    twist(f, ctx, t) {
      const s = f.st, m = f.pl.map; if (!m) return; const d = R.dpr, g = s.cv.getContext('2d'), k = d / 2, q = t - 1.7, n = f.q < 0.75 ? 13 : 22, z = R.cam.zoom, o = R.toScreen(f.p.x, f.p.y, 0), D = Math.hypot(f.W, f.H / S) * 0.62, e = z / m.zoom, x = R.W / 2 + (m.x - R.cam.x) * z, y = R.H / 2 + (m.y - R.cam.y) * S * z; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ctx.canvas, 0, 0, s.cv.width, s.cv.height);
      for (let i = 0; i < n; i++) { const r = D * Math.pow(1 - i / n, 1.25), a = (0.13 * q + 0.5 * Math.pow(q, 2.3)) * Math.pow((i + 0.5) / n, 2.1) * 1.9; if (a < 0.002) continue; g.setTransform(k, 0, 0, k * S, k * o[0], k * o[1]); g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); g.rotate(a); g.scale(1, 1 / S); g.translate(-o[0], -o[1]); g.drawImage(m.c, x - (m.W * e) / 2, y - (m.H * e) / 2, m.W * e, m.H * e); g.restore(); }
      f.px(ctx); ctx.drawImage(s.cv, 0, 0, f.W, f.H);
    },
    caustic(f, ctx, t, a) { f.world(ctx); add(ctx); const c = CAUST(), sz = 11, z = R.cam.zoom, w = f.W / z, h = f.H / z, x0 = R.cam.x - w / 2, y0 = BY(R.cam.y, 0) - h / 2; for (const [q, dx, dy, al] of [[1, 0.55, 0.3, 1], [1.45, -0.4, 0.42, 0.7]]) { const T = sz * q, ox = (((dx * t) % T) + T) % T, oy = (((dy * t) % (T * S)) + T * S) % (T * S); ctx.globalAlpha = a * al; for (let y = Math.floor((y0 - oy) / (T * S)) * T * S + oy; y < y0 + h; y += T * S) for (let x = Math.floor((x0 - ox) / T) * T + ox; x < x0 + w; x += T) ctx.drawImage(c, x, y, T + 0.02, T * S + 0.02); } norm(ctx); },
    shafts(f, ctx, t) { f.px(ctx); add(ctx); const W = f.W, H = f.H; for (let i = 0; i < 7; i++) { const x = W * (0.08 + 0.14 * i) + W * 0.02 * sn(t * 0.6 + i * 2), w = W * (0.03 + 0.04 * hs(i * 3.1)), g = ctx.createLinearGradient(0, 0, 0, H * 0.95); g.addColorStop(0, `rgba(120,220,255,${0.16 + 0.06 * sn(t * 1.3 + i)})`); g.addColorStop(1, 'rgba(60,160,230,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w * 0.5, 0); ctx.lineTo(x + w * 0.5, 0); ctx.lineTo(x + w * 2 - W * 0.06, H); ctx.lineTo(x - w * 1.4 - W * 0.06, H); ctx.fill(); } norm(ctx); },
    shoal(f, ctx, t, front) { const s = f.st, p = f.p; f.world(ctx); for (const q of s.sh) { const a = q.a + t * q.v, x = p.x + cs(a) * q.r * 1.2, y = p.y + sn(a) * q.r; if ((y > p.y) !== !!front) continue; ctx.save(); ctx.globalAlpha = 0.85; ctx.translate(x, BY(y, q.z)); const d = -sn(a) * 1.2, e = cs(a) * S; ctx.rotate(Math.atan2(e, d)); if (d < 0) ctx.scale(1, -1); ctx.scale(1, 1 + 0.15 * sn(t * 9 + q.a * 5)); ctx.drawImage(V.tex('fish', '#0a2440', 0), -q.k * 1.5, -q.k * 1.5, q.k * 3, q.k * 3); ctx.restore(); } ctx.globalAlpha = 1; },
    // straight down the throat of it
    fall(f, ctx, t) {
      const W = f.W, H = f.H, D = Math.hypot(W, H), cx = W / 2, cy = H * 0.5, n = f.q < 0.75 ? 9 : 14, u = t - 4.1; f.px(ctx); const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, D * 0.6); g.addColorStop(0, '#010610'); g.addColorStop(0.22, '#042048'); g.addColorStop(0.6, '#0b58a4'); g.addColorStop(1, '#2a9adc'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); add(ctx);
      for (let i = 0; i < n; i++) { const d = (i / n + u * 0.62) % 1, r = D * 0.045 * Math.exp(d * 3.3), a = Math.min(1, d * 3) * (1 - 0.35 * d); put(ctx, V.tex(i % 3 ? 'waves' : 'whirlpool', ['#1a7ad8', '#2a9ae8', '#5ac0f8'][i % 3], 0), cx + sn(d * 5 + u) * D * 0.02 * d, cy + cs(d * 4 + u) * D * 0.02 * d, r, i * 1.3 + u * (4.2 - 2.6 * d), 0.8 * a); } norm(ctx);
      for (let i = 0; i < 40; i++) { const d = (hs(i * 2.3) + u * (0.7 + 0.5 * hs(i * 3.9))) % 1, a = hs(i * 5.7) * TAU + u * 2.2, r = D * 0.07 * Math.exp(d * 2.9), z = H * 0.006 * Math.exp(d * 2.2); ctx.save(); ctx.globalAlpha = cl(d * 5); ctx.translate(cx + cs(a) * r, cy + sn(a) * r); ctx.rotate(a + 1.7); if (i % 5 === 0) ctx.drawImage(V.tex('fish', '#08182c', 0), -z * 2.6, -z * 2.6, z * 5.2, z * 5.2); else ctx.drawImage(V.tex('froth', FOAM, i % 3), -z, -z, z * 2, z * 2); ctx.restore(); } ctx.globalAlpha = 1;
      const p = f.p, k = 0.35 * sn(u * 3); f.you(ctx, { yaw: SOUTH + u * 3.4, shadow: 0, pose: { roll: 0.7 * sn(u * 2.6), lean: 0.5 * cs(u * 2.1), armL: 0.6, armR: 0.8, armLside: 1.35 + k, armRside: -1.5 + k, legL: 0.5 + k, legR: -0.5 + k, legLside: 0.25, legRside: -0.25 }, amb: [0.5, 0.68, 0.9], lights: [{ p: [p.x + 2, p.y + 4, p.z + 9], c: [160, 225, 255], f: 0.8, r: 10 }] });
    },
    pose(f, t) { if (t > 5) { const k = sm(seg(t, 5.95, 6.4)), c = 1 - sm(seg(t, 5.75, 6.2)); return { lean: 0.4 * c - 0.12 * k, look: -0.5 * c + 0.4 * k, dz: -0.4 * c + 0.3 * k, legL: 0.5 * c, legR: -0.6 * c, armL: 0.3 * c + 0.5 * k, armR: 0.3 * c + 0.5 * k, armLside: 0.3 + 1.2 * k, armRside: -0.3 - 1.2 * k }; } const a = sm(seg(t, 0.9, 1.6)), b = sm(seg(t, 2.6, 3.3)), w = sn(t * 6) * 0.15 * a; return { look: -0.25 * a, armLside: 0.3 * a + 1.5 * b + w, armRside: -0.3 * a - 1.5 * b + w, armL: 0.2 * a, armR: 0.2 * a, roll: 0.12 * sn(t * 3.1) * a, lean: 0.1 * a, legL: 0.15 * a, legR: -0.15 * a }; },
  };

  // =====================================================================
  // CRIMSON ECLIPSE — the light goes odd: every patch of sun on the ground is a crescent, and getting
  // thinner. Then the shadow gets here, at a thousand miles an hour. You look up. The moon goes in front
  // of the sun and stays there; the last bead of it hangs on the edge, turns red, and falls, and you put
  // up your hand and catch it.
  // =====================================================================
  const MOON = SIG.crimsoneclipse.parts.MOON, RED = '#ff2238';
  FILMS.crimsoneclipse = {
    dur: 10.7, climax: 6.4, warm: 1.6, feet: 0.85,
    cues: [[0.4, 'hover'], [1.1, 'swell'], [1.65, 'whoosh', 0.5], [1.95, 'snuff'], [2.35, 'whoosh', 0.9], [2.8, 'drink'], [3.9, 'swell'], [4.32, 'snap'], [4.36, 'boom'], [4.95, 'heartbeat'], [5.3, 'slip'], [5.45, 'whoosh', 1.5], [6.4, 'boom'], [6.42, 'slam'], [6.5, 'thunder']],
    start(f) {
      const s = f.st, p = f.p; f.grab('map', f.wide); s.D = dark(); MOON(360); s.c = Array.from({ length: 54 }, (_, i) => { const a = hs(i * 1.3) * TAU, r = 1.5 + 14 * Math.sqrt(hs(i * 2.7)); return { x: p.x + cs(a) * r * 1.2, y: p.y + sn(a) * r * 0.85, r: 0.8 + 0.9 * hs(i * 4.9), a: -0.5 + 0.12 * (hs(i * 6.1) - 0.5), k: 0.5 + 0.5 * hs(i * 8.3) }; }); s.star = Array.from({ length: 90 }, (_, i) => [hs(i * 3.3), hs(i * 5.1), 0.4 + 1.2 * Math.pow(hs(i * 7.9), 3), hs(i * 9.7) * TAU]);
      s.fx = f.fx([
        { at: () => [p.x, p.y, 0.1], shape: { k: 'ring', r: 2.2, r0: 1.4 }, flat: [0, 0], rate: 130, life: [0.7, 1.3], speed: [9, 20], dir: 'out', drag: 1, tex: 'scythe', size: [0.6, 1.8, 2.4], sj: [0.6, 1.4], alpha: [1, 0.8, 0], pick: ['#ff2238', '#ff5a4a', '#d0102c'], rot: [0, TAU], spin: [-5, 5], when: () => (f.t > 6.4 && f.t < 6.62 ? 1 : 0) },
        { at: () => [p.x, p.y, 0.2], shape: { k: 'disk', r: 11 }, rate: 30, life: [1.4, 2.6], speed: [0.8, 2.6], dir: 'up', tex: 'crescent', size: [0.06, 0.3, 0.2], sj: [0.6, 1.5], alpha: [0, 0.95, 0], pick: ['#ff2238', '#ff5a4a'], rot: [0, TAU], spin: [-1, 1], when: () => (f.t > 5.4 && f.t < 8.8 ? 1 : 0) },
      ]);
    },
    step(f, dt, t) { f.yaw = turn(f.yaw, t < 1.5 ? f.yaw : t < 2.4 ? 2.75 : SOUTH, Math.min(1, dt * 6)); if (t >= 6.4 && !f.worn) { f.wear(); f.shake = 1.9; f.inst.st.age = 0.5; } },
    // how far up you're looking: 0 the town, 1 the sky
    tilt: (t) => sm(seg(t, 2.15, 2.75)) * (1 - sm(seg(t, 5.25, 6.05))),
    cam(f, t) { const p = f.p, a = on(p.x, p.y, p.z + 2.4, f.base * 1.18), b = on(p.x, p.y, p.z + 4.6, f.base * 1.3), e = f.end0; if (t < 6.4) { const c = t < 4 ? mixCam(f.from, a, sm(seg(t, 0.1, 1.6))) : b, k = this.tilt(t); return { x: c.x, y: c.y - (f.H * 1.04 * k) / (c.zoom * S), zoom: c.zoom }; } const w = Object.assign({}, e, { zoom: e.zoom * 1.14 }); return mixCam(mixCam(w, e, E.outCubic(seg(t, 6.4, 7.2))), f.home, f.going()); },
    draw(f, ctx, t) {
      const s = f.st, p = f.p, W = f.W, H = f.H, home = f.going(), D = s.D, k = this.tilt(t), late = t >= 6.4; f.say(ctx, 'the moon turns red', 0.7, 2.3); f.say(ctx, 'it covers the sun', 2.7, 4.5); f.say(ctx, 'darkness, burning', 4.75, 6.3);
      if (k < 0.999) {
        f.map(ctx, 'first', 1); if (f.pl.map) f.map(ctx, 'map', seg(t, 0, 0.4)); const odd = seg(t, 0.2, 1.5), sh = seg(t, 1.6, 2.15); lift(f, ctx, 'map', D * 1.1 * seg(t, 0.1, 0.9) * (1 - sh)); f.world(ctx);
        if (t < 2.8) { add(ctx); for (const q of s.c) { ctx.save(); ctx.globalAlpha = 0.95 * q.k * odd; ctx.translate(q.x + 0.06 * sn(t * 1.4 + q.y), BY(q.y, 0)); ctx.scale(1, S); ctx.rotate(q.a); ctx.scale(1 - 0.35 * seg(t, 0.8, 2.1), 1); ctx.drawImage(V.tex('crescent', '#ffc078', 0), -q.r, -q.r, q.r * 2, q.r * 2); ctx.restore(); } norm(ctx); }
        const drop = this.drop(f, t), g0 = late ? mix3([128, 44, 52], WHITE, home) : t > 4 ? [66, 10, 20] : mix3(WHITE, [255, 206, 170], odd); f.grade(ctx, g0, t > 4 ? [{ x: p.x, y: p.y, z: late ? p.z + 3 : 0, r: late ? 14 : 9, c: late ? '#ff4a4a' : '#ff5060', f: late ? 0.75 * (1 - home) : 0.9 * drop.lit }] : []);
        if (t < 4 && sh > 0) this.shadow(f, ctx, sh);
        if (!late) { const g = t > 4 || sh > 0.45 ? 1 : 0; f.you(ctx, { pose: this.pose(f, t), amb: mix3(mix3([1, 1, 1], [1, 0.86, 0.76], odd), [0.42, 0.13, 0.17], g), lights: t > 4 ? [{ p: [p.x + 0.6, p.y + 2, p.z + 7], c: [255, 90, 90], f: 1.3 * drop.lit, r: 6 }] : [] }); } else { f.worn1(ctx); }
        f.drawFx(ctx, s.fx);
      }
      if (k > 0.001) this.sky(f, ctx, t, k); if (t > 4.3 && !late) this.bead(f, ctx, t);
      if (late) { f.fill(ctx, '#ff3a4a', 0.55 * (1 - seg(t, 6.4, 6.65))); f.title(ctx, 7.45); }
    },
    // the edge of it, coming in off the horizon
    shadow(f, ctx, k) { const W = f.W, H = f.H, r = W * 2.4, x = lerp(-r - W * 0.06, W * 1.2 - r, E.inQuad(k)), y = H * 0.35; f.px(ctx); ctx.globalCompositeOperation = 'multiply'; for (const [d, c] of [[0.05, 'rgb(240,150,120)'], [0.022, 'rgb(190,90,84)'], [0, 'rgb(126,58,82)']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + W * d, y, r, 0, TAU); ctx.fill(); } norm(ctx); },
    // the bead: where it is on the picture, and how much of the town it lights
    drop(f, t) { const p = f.p, h = R.toScreen(p.x + 0.72, p.y, p.z + 6.1), k = E.inQuad(seg(t, 5.2, 6.4)), y0 = f.H * (0.44 + 0.2) - f.H * 1.04 * (1 - this.tilt(t)); return { x: lerp(f.W / 2, h[0], k), y: lerp(y0, h[1], k), k, lit: Math.pow(seg(t, 5.3, 6.4), 1.5) }; },
    bead(f, ctx, t) {
      const q = this.drop(f, t), H = f.H, r = H * (0.017 + 0.006 * sn(t * 9)) * (1 + 0.5 * hump(t, 5.2, 0.2)), a = seg(t, 4.3, 4.4), red = seg(t, 4.55, 5.1), c = A.toHex(mix3([255, 246, 236], [255, 40, 60], red)), y0 = f.H * 0.64 - f.H * 1.04 * (1 - this.tilt(t)); f.px(ctx); add(ctx);
      if (t > 5.2) { const g = ctx.createLinearGradient(0, y0, 0, q.y); g.addColorStop(0, A.rgb(RED, 0.15)); g.addColorStop(1, A.rgb('#ff6a70', 0.8)); ctx.strokeStyle = g; ctx.lineCap = 'round'; for (const [w, al] of [[0.7, 0.4], [0.2, 1]]) { ctx.globalAlpha = al; ctx.lineWidth = r * w; ctx.beginPath(); ctx.moveTo(f.W / 2, y0); ctx.lineTo(q.x, q.y); ctx.stroke(); } }
      ctx.globalAlpha = a; ctx.drawImage(A.glowSprite(c), q.x - r * 8, q.y - r * 8, r * 16, r * 16); const st = hump(t, 4.36, 0.16); ctx.globalAlpha = a * (0.55 + 0.45 * st); const l = H * (0.1 + 0.38 * st); for (const [x, y] of [[l, r * 0.35], [r * 0.35, l * 0.7]]) ctx.drawImage(A.glowSprite(c), q.x - x, q.y - y, x * 2, y * 2); norm(ctx); ctx.fillStyle = A.toHex(mix3([255, 255, 255], [255, 170, 170], red)); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(q.x, q.y, r * 0.8, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    },
    sky(f, ctx, t, k) {
      const s = f.st, W = f.W, H = f.H, off = -H * 1.04 * (1 - k), cx = W / 2, cy = H * 0.44, Rs = H * 0.2, d = 1 - E.inOutSine(seg(t, 2.35, 4.32)), my = cy - d * Rs * 2.15, mx = cx + d * Rs * 0.7, tot = seg(t, 4.3, 4.5); f.px(ctx); ctx.save(); ctx.translate(0, off); const H1 = H * 1.04, lay = ctx.createLinearGradient(0, 0, 0, H1); const c = (a, b) => A.rgb(mix3(a, b, seg(t, 3.2, 4.32))); lay.addColorStop(0, c([58, 16, 34], [10, 2, 10])); lay.addColorStop(0.6, c([122, 30, 36], [34, 4, 14])); lay.addColorStop(1, c([196, 74, 50], [96, 12, 22])); ctx.fillStyle = lay; ctx.fillRect(0, 0, W, H1);
      const sk = ctx.createLinearGradient(0, H1, 0, H1 + H * 0.22); sk.addColorStop(0, c([196, 74, 50], [96, 12, 22])); sk.addColorStop(1, 'rgba(90,10,20,0)'); ctx.fillStyle = sk; ctx.fillRect(0, H1 - 1, W, H * 0.22);
      add(ctx); for (const q of s.star) { ctx.globalAlpha = 0.75 * seg(t, 3.7, 4.5) * (0.6 + 0.4 * sn(t * 3 + q[3])); ctx.drawImage(A.glowSprite('#ffd0d0'), q[0] * W - q[2] * 4, q[1] * H * 0.95 - q[2] * 4, q[2] * 8, q[2] * 8); } ctx.globalAlpha = 1;
      // what's left of the day round it
      const left = d > 0.93 ? 1 : cl(d / 0.93); ctx.globalAlpha = 0.9 * Math.pow(left, 0.6); ctx.drawImage(A.glowSprite('#ff7a30'), cx - Rs * 5, cy - Rs * 5, Rs * 10, Rs * 10); ctx.drawImage(A.glowSprite('#ffc890'), cx - Rs * 2.2, cy - Rs * 2.2, Rs * 4.4, Rs * 4.4);
      if (tot > 0) { const e = E.outBack(tot); for (const [m, col, a, v] of [[2.75, '#ff2238', 0.95, 0], [3.5, '#a00a24', 0.8, 1], [2.1, '#ff9a80', 0.55, 0]]) put(ctx, V.tex('coronal', col, v), cx, cy, Rs * m * (0.55 + 0.45 * e), t * 0.05 * (v ? -1 : 1), a * tot); } norm(ctx);
      if (tot < 1) { const sg = ctx.createRadialGradient(cx, cy, Rs * 0.2, cx, cy, Rs); sg.addColorStop(0, '#fff6e0'); sg.addColorStop(0.75, '#ffe2a8'); sg.addColorStop(1, '#ffb060'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, cy, Rs * 0.985, 0, TAU); ctx.fill(); } put(ctx, MOON(360), mx, my, Rs * 1.012, 0.4, 1);
      if (tot > 0) { add(ctx); ctx.lineCap = 'round'; for (const [w, q, al] of [[0.09, RED, 0.5], [0.03, '#ff9a9a', 0.9]]) { ctx.strokeStyle = A.rgb(q, al * tot); ctx.lineWidth = Rs * w; ctx.beginPath(); ctx.arc(cx, cy, Rs * 1.01, 0, TAU); ctx.stroke(); } norm(ctx); }
      else if (d < 0.12) { add(ctx); for (let i = 0; i < 7; i++) { const a = PI / 2 + (i - 3) * 0.12 * (0.4 + d * 7), r = Rs * 0.05; ctx.drawImage(A.glowSprite('#fff0d8'), cx + cs(a) * Rs - r, cy + sn(a) * Rs - r, r * 2, r * 2); } norm(ctx); } ctx.restore();
    },
    pose(f, t) { const a = sm(seg(t, 1.55, 1.9)) * (1 - seg(t, 3, 3.2)), b = sm(seg(t, 5.2, 5.9)); return { look: 0.55 * seg(t, 2.1, 2.5) * (1 - seg(t, 6.2, 6.4)) + 0.2 * b, armL: 0.5 * a, armLside: 0.4 * a + 0.25 * b, armR: 0.3 * a + 2.95 * b, armRside: -0.2 * a - 0.05 * b, lean: -0.12 * a - 0.08 * b, legL: -0.12 * a, legR: 0.18 * a }; },
  };
})();
