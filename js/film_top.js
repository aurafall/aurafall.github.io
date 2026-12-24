'use strict';
/* Aurafall — the filmed cutscenes of the rarest auras, one after another. The engine is js/film.js. */
(function () {
  const A = window.A, R = A.R, CS = A.Cutscene, FILMS = CS.FILMS, V = A.FX.V, SIG = A.FX.SIG, TAU = A.TAU, E = A.ease, S = R.S, C = R.C, BY = R.by, hs = A.hash;
  const { cl, seg, lerp, sm, path, mixCam, canvas } = CS.K, sn = Math.sin, cs = Math.cos;
  const mix3 = (a, b, k) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k), WHITE = [255, 255, 255];
  const add = (ctx) => (ctx.globalCompositeOperation = 'lighter'), norm = (ctx) => { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; };
  const turn = (a, b, k) => A.angLerp(a, b, k), SOUTH = Math.PI / 2;
  // a camera on a point in the world
  const on = (x, y, z, zoom) => ({ x, y: y - (z * C) / S, zoom });

  // =====================================================================
  // THE LAST LIGHT — one by one, every lamp in the town goes out, the far ones first. The last of
  // them gutters, and doesn't. It comes down off its post and finds you in the dark, and goes in;
  // and all the light there ever was comes out again as wings.
  // =====================================================================
  FILMS.lastlight = {
    dur: 13.5, climax: 9.4, warm: 4.55,
    cues: [[4.35, 'heartbeat'], [4.95, 'shimmer'], [5.1, 'whoosh', 1.6], [6.5, 'whoosh', 1.1], [7.6, 'bless'], [8.55, 'heartbeat'], [9.05, 'heartbeat'], [9.4, 'thunder']],
    start(f) {
      const s = f.st, p = f.p, w = f.wide, hw = f.W / 2 / w.zoom, hh = f.H / 2 / w.zoom / S;
      f.grab('map', w); f.grab('near', on(p.x, p.y, p.z + 2.9, f.base * 2));
      let L = A.Rifts && A.Rifts.inside ? [] : A.World.lights.filter((l) => Math.abs(l.x - w.x) < hw + 3 && Math.abs(l.y - w.y) < hh + 3).map((l) => ({ x: l.x, y: l.y, z: l.z || 0, r: Math.min(11, l.r), c: l.c }));
      // out in the wild there may be hardly any: then it's the fireflies that go
      for (let i = 0; L.length < 12; i++) { const a = i * 2.4, r = 6 + i * 1.4; L.push({ x: p.x + cs(a) * r * 1.2, y: p.y + sn(a) * r, z: p.z + 1.4, r: 6, c: '#ffd890' }); }
      const far = (l) => Math.hypot(l.x - p.x, l.y - p.y), good = (l) => Math.abs(l.x - p.x) * 0.7 + Math.abs(l.y - (p.y - 11));
      s.one = L.filter((l) => l.y < p.y - 5 && l.y > p.y - 17 && Math.abs(l.x - p.x) < hw * 0.6).sort((a, b) => good(a) - good(b))[0] || { x: p.x + 4, y: p.y - 11, z: p.z + 3, r: 9, c: '#ffd890' };
      L = L.filter((l) => l !== s.one && far(l) > 0.5).sort((a, b) => far(b) - far(a) + (hs(a.x) - 0.5) * 5);
      L.forEach((l, i) => { l.off = 1.3 + 2.75 * Math.pow(i / Math.max(1, L.length - 1), 0.82) + 0.12 * hs(i); l.d = far(l); });
      s.L = L; s.one.d = far(s.one); s.fl = [s.one.x, s.one.y, s.one.z]; s.dead = null; s.fk = 1; s.near = 1;
      const o = s.one; s.path = [[o.x, o.y, o.z], [lerp(o.x, p.x - 9, 0.5), o.y + 3, p.z + 6.5], [p.x - 8, p.y + 1.5, p.z + 5.5], [p.x + 1.5, p.y + 7, p.z + 7], [p.x + 6.5, p.y - 0.5, p.z + 5.6], [p.x + 1.4, p.y - 2.6, p.z + 6.4], [p.x, p.y + 2.2, p.z + 2.6]];
      const at = () => s.fl, HOT = ['#fff4cc', '#ffbe50', '#ff7412'];
      s.flame = f.fx([
        { kind: 'glow', at, tex: 'soft', r: 3.4, color: '#ff9a30', alpha: 0.5, when: () => s.fk },
        { kind: 'trail', ribbon: 1, at, time: 0.8, width: [0.5, 0.42, 0.2, 0], color: ['#ffd070', '#ff8a1c', '#c02c06'], alpha: [0.8, 0.5, 0], when: () => s.fly },
        { at, shape: { k: 'sphere', r: 0.3 }, rate: 70, life: [0.8, 1.7], speed: [0.2, 1], dir: 'down', spread: 0.8, tex: 'ember', size: [0.14, 0.17, 0.04], sj: [0.6, 1.7], alpha: [1, 0.9, 0], color: ['#fff0b0', '#ffb030', '#e04a10'], when: () => s.fly },
        { at, local: 1, shape: { k: 'sphere', r: 0.16 }, rate: 34, life: [0.35, 0.6], speed: [0.7, 1.6], dir: 'up', spread: 0.18, tex: 'lick', size: [0.55, 0.9, 0.4], sj: [0.7, 1.3], alpha: [0, 1, 0.8, 0], color: HOT, rot: [-0.3, 0.3], when: () => s.fk },
        { kind: 'glow', at, tex: 'flare', r: 1.9, spin: 0.5, color: '#ffc060', alpha: 0.8, pulse: [0.12, 7], when: () => s.fk },
      ]);
      // what's left of a lamp
      s.smoke = f.fx([
        { at: () => s.dead || [0, 0, -99], shape: { k: 'sphere', r: 0.25 }, rate: 34, life: [0.9, 1.7], speed: [0.9, 1.9], dir: 'up', spread: 0.25, add: 0, tex: 'vapor', size: [0.35, 0.9, 1.3], alpha: [0, 0.5, 0.3, 0], color: ['#b8b4c8', '#5a586e'], rot: [0, TAU], when: () => s.deadK },
        { at: () => s.dead || [0, 0, -99], shape: { k: 'sphere', r: 0.2 }, rate: 60, life: [0.4, 0.9], speed: [1, 3], acc: [0, 0, -6], tex: 'ember', size: [0.12, 0.1, 0.02], alpha: [1, 1, 0], color: ['#ffd070', '#ff6a10'], when: () => s.deadK },
      ]);
    },
    step(f, dt, t) {
      const s = f.st, p = f.p; s.deadK = 0;
      for (const l of s.L) if (t >= l.off && t < l.off + 0.3) { if (!l.done) { l.done = 1; s.dead = [l.x, l.y, l.z]; if (A.Audio) A.Audio.sfx('snuff', l.d); } s.deadK = 1; }
      const u = seg(t, 5, 7.65), gut = seg(t, 4.1, 4.6) * (1 - seg(t, 4.85, 5.05));
      s.fly = t > 5 && t < 8.6 ? 1 : 0; s.fk = (1 - 0.78 * gut * (0.7 + 0.3 * sn(t * 31))) * (1 - seg(t, 8.35, 8.75)); if (t < 1) s.fk *= seg(t, 0.3, 1);
      s.fl = u <= 0 ? s.path[0] : path(s.path, 0.55 * u + 0.45 * E.inOutSine(u));
      const into = sm(seg(t, 8.1, 8.7)); if (into > 0) s.fl = mix3(s.fl, [p.x, p.y + 0.5, p.z + 2.6], into);
      s.near = 1 + 1.35 * Math.exp(-Math.pow((u - 0.5) / 0.15, 2));
      f.yaw = turn(f.yaw, SOUTH, Math.min(1, dt * 4));
      if (t >= 9.4 && !f.worn) { f.wear(); f.shake = 1.5; f.inst.st.unfold = (q) => { const a = 9.42 + (0.3 - q.lag) * 2; return 0.04 + 0.96 * E.outBack(seg(f.t, a, a + 0.75)); }; }
      if (f.worn && t > 11.2) f.inst.st.unfold = null;
    },
    cam(f, t) {
      const p = f.p, s = f.st, b = f.base, one = on(p.x, p.y - 3, p.z, b * 0.88), two = on(p.x + (s.fl[0] - p.x) * 0.1, p.y - 2.2, p.z + 1, b * 1.02), close = on(p.x, p.y, p.z + 2.9, b * (2.7 + 0.16 * seg(t, 8.4, 9.4)));
      let c = mixCam(f.from, one, sm(seg(t, 0, 2.2))); c = mixCam(c, two, sm(seg(t, 4.4, 6))); c = mixCam(c, close, sm(seg(t, 6.9, 8.4)));
      if (t > 9.4) { c = mixCam(close, Object.assign({}, f.end0, { zoom: f.end0.zoom * 0.94 }), E.outQuart(seg(t, 9.4, 10.2))); c.zoom *= 1 + 0.06 * seg(t, 10, 13); }
      return mixCam(c, f.home, f.going());
    },
    draw(f, ctx, t) {
      const s = f.st, p = f.p, H = f.H, W = f.W, after = t >= 9.4, wave = after ? 80 * E.outCubic(seg(t, 9.42, 11.3)) : 0, home = f.going();
      let base = mix3(WHITE, [58, 60, 104], sm(seg(t, 0.15, 1.15))); base = mix3(base, [7, 7, 16], seg(t, 2.6, 4.25)); if (after) base = mix3(mix3([10, 8, 14], [84, 66, 78], seg(t, 9.45, 10.6)), WHITE, home);
      const fz = s.fl[2] - p.z, G = [], lampK = (l) => { if (after) return wave > l.d ? 0.85 + 1.5 * (1 - cl((wave - l.d) / 26)) : 0; const a = seg(t, 0.3, 1); return t > l.off ? 1.6 * Math.max(0, 1 - (t - l.off) / 0.1) : a * (t > l.off - 0.22 ? 0.4 + hs(Math.floor(t * 26) + l.x) : 1); };
      const LK = s.L.map(lampK); s.L.forEach((l, i) => G.push({ x: l.x, y: l.y, z: l.z * 0.4, r: l.r, c: l.c, f: LK[i] * 0.95 * (1 - home) }));
      if (!after) G.push({ x: s.fl[0], y: s.fl[1], z: p.z, flat: 1, r: 9 + fz * 0.7, c: '#ffc070', f: 1.15 * s.fk / (1 + fz * 0.04) });
      else { G.push({ x: s.one.x, y: s.one.y, z: 0, r: 9, c: '#ffd890', f: lampK(s.one) * 0.95 * (1 - home) }, { x: p.x, y: p.y, z: p.z, flat: 1, r: Math.min(wave, 46) * 1.1 + 2, c: '#ffb060', f: 1.5 * (1 - seg(t, 9.6, 11.2)) }, { x: p.x, y: p.y, z: p.z + 1, r: 21, c: '#ff9a40', f: 0.75 * seg(t, 9.4, 9.9) * (1 - home) }); }
      f.map(ctx, 'first', 1 - seg(t, 0, 0.5)); f.map(ctx, 'map', f.pl.map ? (t < 0.5 ? seg(t, 0, 0.5) : 1) : 0); if (f.pl.near && !after && R.cam.zoom > f.base * 2) f.map(ctx, 'near', seg(R.cam.zoom / f.base, 2, 2.25)); f.grade(ctx, base, G);
      f.world(ctx); s.L.forEach((l, i) => { const k = LK[i] * (1 - home) * (after ? 0.8 : 1); if (k > 0.01) { f.glow(ctx, l.x, l.y, l.z, 1.7 + 0.8 * Math.max(0, k - 1), l.c, 0.75 * k); f.glow(ctx, l.x, l.y, l.z, 0.6, '#fff6dc', 0.8 * k); } });
      if (!after) {
        f.drawFx(ctx, s.smoke);
        // you, in what light there is
        const a = Math.atan2(s.fl[1] - p.y, s.fl[0] - p.x), hd = A.clamp(Math.atan2(sn(a - f.yaw), cs(a - f.yaw)), -1.15, 1.15), see = seg(t, 4.7, 5.4) * (1 - seg(t, 7.9, 8.4)), cold = seg(t, 3.3, 4.4) * (1 - seg(t, 6.5, 7.2)), cup = sm(seg(t, 6.8, 7.6)), hold = sm(seg(t, 8.1, 8.75)), sh = cold * 0.03 * sn(t * 40), beat = Math.exp(-Math.pow((t - 8.66) / 0.09, 2)) + Math.exp(-Math.pow((t - 9.16) / 0.09, 2)), swell = seg(t, 9.15, 9.4);
        const arm = 0.95 * cold + (1.02 - 0.1 * hold) * cup, pose = { armL: arm + sh, armR: arm - sh, armLside: 0.04 - 0.62 * cold - 0.46 * cup - 0.1 * hold, armRside: -0.04 + 0.62 * cold + 0.46 * cup + 0.1 * hold, lean: 0.1 * cold + 0.14 * hold - 0.3 * swell, look: 0.35 * see * cl(fz / 6) - 0.25 * cold * (1 - see) - 0.2 * hold + 0.8 * swell + 0.12 * cup * (1 - hold), headYaw: hd * see + 0.5 * sn(t * 1.3) * (1 - see) * (1 - seg(t, 4, 4.6)), dz: 0.35 * swell };
        const inner = 0.55 * into(t) + beat * 1.3 + swell * 3, amb = mix3(base.map((v) => Math.max(0.05, v / 255)), [1, 1, 1], 1 - seg(t, 0, 0.6));
        const Ls = [{ p: s.fl, c: [255, 186, 96], f: 2.3 * s.fk, r: 6.5 }, { p: [p.x + 1, p.y + 6, p.z + 6], c: [255, 170, 90], f: 0.55 * cup * s.fk, r: 7 }]; if (inner > 0.02) Ls.push({ p: [p.x, p.y + 1.7, p.z + 2.6], c: [255, 170, 70], f: inner, r: 2.6 });
        s.L.forEach((l, i) => { if (l.d < 12 && LK[i] > 0.05) Ls.push({ p: [l.x, l.y, l.z], c: [255, 210, 140], f: LK[i] * 1.2, r: 6 }); });
        const fire = () => { f.world(ctx); ctx.save(); if (s.near > 1.02) { const bx = s.fl[0], by = BY(s.fl[1], s.fl[2]); ctx.translate(bx, by); ctx.scale(s.near, s.near); ctx.translate(-bx, -by); } f.drawFx(ctx, s.flame); ctx.restore(); };
        if (s.fl[1] < p.y) fire(); if (f.n > 2) f.you(ctx, { pose, amb, lights: Ls }); if (s.fl[1] >= p.y) fire();
        // it goes in
        if (inner > 0.02) { const k = Math.min(1.6, inner), y = p.y + 0.55, z = p.z + 2.55; f.world(ctx); f.glow(ctx, p.x, y, z, 0.8 + 1.1 * k, '#ff8a1a', 0.6 * k); add(ctx); const im = V.tex('flare', '#ffa83a', 1), r = 0.7 + 1.7 * k; ctx.globalAlpha = Math.min(1, k * 0.85); ctx.save(); ctx.translate(p.x, BY(y, z)); ctx.rotate(t * 0.8); ctx.drawImage(im, -r, -r, r * 2, r * 2); ctx.restore(); norm(ctx); }
      } else {
        // the light goes out along the ground, and what it touches lights again
        f.world(ctx); const q = seg(t, 9.42, 10.7); if (q < 1) { add(ctx); ctx.save(); ctx.translate(p.x, BY(p.y, p.z)); ctx.scale(1, S); for (const [w, a, c] of [[4.4, 0.14, '#ff8a20'], [1.7, 0.4, '#ffb850'], [0.4, 0.9, '#fff0c8']]) { ctx.strokeStyle = A.rgb(c, a * (1 - q)); ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, wave * 0.72, 0, TAU); ctx.stroke(); } ctx.restore(); norm(ctx); }
        f.worn1(ctx);
        // bright, but only for a moment, and only where you are
        const b = 1 - seg(t, 9.4, 9.95); if (b > 0) { f.px(ctx); const c = R.toScreen(p.x, p.y, p.z + 3), r = Math.max(W, H) * (0.35 + 0.9 * (1 - b)), g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], r); g.addColorStop(0, `rgba(255,226,160,${0.8 * b * b})`); g.addColorStop(0.35, `rgba(255,176,70,${0.55 * b * b})`); g.addColorStop(1, 'rgba(255,120,20,0)'); add(ctx); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); norm(ctx); }
        f.title(ctx, 10.3);
      }
      f.say(ctx, 'every light went out', 1.5, 4.2); f.say(ctx, 'except one', 4.75, 7); f.say(ctx, 'except you', 7.8, 9.3);
      function into(x) { return seg(x, 8.4, 8.75); }
    },
  };

  // =====================================================================
  // EVENT HORIZON — a black point over your head, and the whole town goes to it: paving, grass and
  // rooftops lift off in slabs, wheel round, and are drawn out into the disk. Then you. You go
  // through; and come out where you started, with everything put back, more or less, and it has
  // hold of your hand.
  // =====================================================================
  const HZ = SIG.eventhorizon;
  const NIGHT = 0.58; // how dark it gets under the hole
  // the place, cut up into slabs, with crooked edges
  function slabs(f) {
    const m = f.pl.map || f.pl.first, c = f.st.c0, s = f.st, u = f.q < 0.5 ? 6.4 : f.q < 0.75 ? 5.2 : 4.3, x0 = c.x - f.W / 2 / c.zoom - 1.5, y0 = c.y * S - f.H / 2 / c.zoom - 1.5, w = f.W / c.zoom + 3, h = f.H / c.zoom + 3, nx = Math.max(3, Math.round(w / u)), ny = Math.max(3, Math.round(h / (u * 0.8)));
    const P = (i, j) => [x0 + (w * (i + (hs(i * 7.3 + j * 3.1) - 0.5) * 0.66 * (i && i < nx ? 1 : 0))) / nx, y0 + (h * (j + (hs(i * 2.9 + j * 9.7) - 0.5) * 0.66 * (j && j < ny ? 1 : 0))) / ny], k = (m.c.width / m.W) * m.zoom, ft = [f.p.x, BY(f.p.y, f.p.z)], L = [];
    const E2 = (a, b) => { const n = hs((a[0] + b[0]) * 1.3) - 0.5, o = hs((a[1] + b[1]) * 2.1) - 0.5, d = [b[0] - a[0], b[1] - a[1]], sg = Math.abs(d[0]) > Math.abs(d[1]) ? Math.sign(d[0]) : Math.sign(d[1]), F = (g, v) => [a[0] + d[0] * g - d[1] * v * sg, a[1] + d[1] * g + d[0] * v * sg]; return sg > 0 ? [a, F(0.34, n * 0.3), F(0.68, o * 0.3)] : [a, F(0.32, o * 0.3), F(0.66, n * 0.3)]; };
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const K = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], q = [0, 1].map((a) => (K[0][a] + K[1][a] + K[2][a] + K[3][a]) / 4), Q = [].concat(E2(K[0], K[1]), E2(K[1], K[2]), E2(K[2], K[3]), E2(K[3], K[0])), G = Q.map((v) => { const d = Math.hypot(v[0] - q[0], v[1] - q[1]); return [0, 1].map((a) => (v[a] - q[a]) * (1 + 0.05 / d)); });
      const bx = Math.min(...G.map((v) => v[0])) - 0.1, by = Math.min(...G.map((v) => v[1])) - 0.1, bw = Math.max(...G.map((v) => v[0])) + 0.1 - bx, bh = Math.max(...G.map((v) => v[1])) + 0.1 - by, im = canvas(bw * k, bh * k), g = im.getContext('2d');
      g.setTransform(k, 0, 0, k, -bx * k, -by * k); g.beginPath(); G.forEach((v) => g.lineTo(v[0], v[1])); g.closePath(); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(m.c, -((q[0] + bx - m.x) * k + m.c.width / 2), -((q[1] + by - m.y * S) * k + m.c.height / 2));
      const dim = canvas(im.width, im.height), gd = dim.getContext('2d'); gd.drawImage(im, 0, 0); gd.globalCompositeOperation = 'source-atop'; gd.fillStyle = `rgba(8,9,30,${NIGHT})`; gd.fillRect(0, 0, dim.width, dim.height);
      const d = Math.hypot(q[0] - ft[0], (q[1] - ft[1]) / S), n = hs(i * 5.1 + j * 1.7); L.push({ q, G, im, dim, bx, by, w: im.width / k, h: im.height / k, d, n, spin: (n - 0.5) * 4, crumbs: [0, 1, 2].map((e) => ({ a: hs(n * 31 + e) * TAU, r: 1 + 1.6 * hs(n * 17 + e * 3), s: 0.16 + 0.34 * hs(n * 53 + e * 7), v: 3 + 6 * hs(n * 71 + e) })) });
    }
    const far = Math.max(...L.map((o) => o.d)); for (const o of L) { o.T = o.d < 3.6 ? 5.35 + 0.35 * o.n : 1.95 + 3 * Math.pow(1 - o.d / far, 1.15) + 0.8 * o.n; o.D = 1.7 + 0.6 * hs(o.n * 9); }
    s.L = L; s.far = far;
  }
  // round and in, faster and faster, and flat into the disk at the end
  const slabPath = (o, h, Rr, u) => { const e = Math.pow(u, 1.8), dx = o.q[0] - h[0], dy = o.q[1] - h[1], r0 = Math.hypot(dx, dy) + 0.01, r = r0 + (Math.min(r0, Rr * 1.9) - r0) * e, a = Math.atan2(dy, dx) + (1.75 + 0.5 * o.n) * Math.log(r0 / r) + 0.5 * u * u, fl = sm(cl(1.25 - (r - Rr * 1.9) / (Rr * 3 + 1.5))) * seg(u, 0.05, 0.4), x = cs(a) * r, y = sn(a) * r * lerp(1, 0.24, fl), tl = -0.3 * fl; return [h[0] + x * cs(tl) - y * sn(tl), h[1] + x * sn(tl) + y * cs(tl), a, r, fl]; };
  function putSlab(ctx, o, x, y, ang, st, sq, sc, rot, hot, dk, up) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(st * sc, sq * sc); ctx.rotate(rot - ang); const al = ctx.globalAlpha, nk = cl(dk / NIGHT);
    const pl = () => { ctx.beginPath(); for (const v of o.G) ctx.lineTo(v[0], v[1]); ctx.closePath(); };
    // the side of it, once it's off the ground
    if (up > 0.01) for (const [d, c] of [[0.95, '#1a1418'], [0.55, '#3a2a26'], [0.22, '#5e4436']]) { ctx.save(); ctx.translate(0, d * up); pl(); ctx.fillStyle = hot > 0.02 ? A.rgb(A.mix(c, '#ff6a14', hot * 0.9)) : c; ctx.fill(); ctx.restore(); }
    if (nk < 0.97) ctx.drawImage(o.im, o.bx, o.by, o.w, o.h); if (nk > 0.03) { ctx.globalAlpha = al * (nk < 0.97 ? nk : 1); ctx.drawImage(o.dim, o.bx, o.by, o.w, o.h); ctx.globalAlpha = al; }
    if (hot > 0.02) { pl(); ctx.fillStyle = A.rgb([206, 62, 8], 0.62 * hot); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = A.rgb([255, 190, 96], hot); ctx.lineWidth = 0.16; ctx.stroke(); }
    ctx.restore();
  }
  // what's left of a slab when it's been drawn out: a thread of light, thick where it's newest
  function thread(ctx, o, h, Rr, u, f_n) {
    const n = f_n, a = Math.max(0.3, u - 0.3 - 0.1 * o.n), b = Math.min(1, u), k = seg(u, 0.4, 0.68) * cl((1.25 - u) * 4); if (k <= 0 || a >= b) return; let q = slabPath(o, h, Rr, a);
    for (const [w, al, c] of [[1, 0.2, [255, 96, 20]], [0.34, 0.9, [255, 206, 130]]]) { q = slabPath(o, h, Rr, a); const L = [], M = []; for (let i = 1; i <= n; i++) { const v = lerp(a, b, i / n), z = slabPath(o, h, Rr, v), dx = z[0] - q[0], dy = z[1] - q[1], l = Math.hypot(dx, dy) || 1, r = w * (0.2 + 0.36 * o.n) * Math.sin(Math.PI * Math.pow(i / (n + 0.6), 1.7)); L.push([z[0] - (dy / l) * r, z[1] + (dx / l) * r]); M.push([z[0] + (dy / l) * r, z[1] - (dx / l) * r]); q = z; } ctx.fillStyle = A.rgb(c, al * k); ctx.beginPath(); for (const v of L) ctx.lineTo(v[0], v[1]); for (const v of M.reverse()) ctx.lineTo(v[0], v[1]); ctx.closePath(); ctx.fill(); }
  }
  // what's under the town: stars, on their way in
  function deep(f, ctx, t, hx, hy, k, pull) {
    const W = f.W, H = f.H, D = Math.hypot(W, H) * 0.62; const n = f.q < 0.5 ? 130 : 280, Q = 0.2, sk = f.sky || (f.sky = canvas(W * Q, H * Q)), g = sk.getContext('2d'); g.setTransform(Q, 0, 0, Q, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#03030a'; g.fillRect(0, 0, W + 5, H + 5); g.globalCompositeOperation = 'lighter';
    for (const [c, r, w, a] of [['#2a3a9a', 0.95, 0.05, 0.5], ['#5a2a8a', 0.7, -0.07, 0.34]]) { g.save(); g.translate(hx, hy); g.rotate(t * w + r * 4); g.globalAlpha = a * k; g.drawImage(V.tex('nebula', c), -D * r, -D * r, D * 2 * r, D * 2 * r); g.restore(); }
    f.px(ctx); ctx.globalAlpha = 1; ctx.drawImage(sk, 0, 0, sk.width / Q, sk.height / Q); add(ctx); const B = [['#ffffff', 1.3, []], ['#a8c8ff', 1, []], ['#ffd8a0', 1.6, []]], pos = (i, u) => { const r = D * (1.15 * (1 - Math.pow(u, 1.5)) + 0.02), a = hs(i * 3.9) * TAU + 1.3 * Math.log((D * 1.2) / r) + t * 0.05; return [hx + cs(a) * r, hy + sn(a) * r]; };
    for (let i = 0; i < n; i++) { const u = (hs(i * 1.7) + t * (0.02 + 0.1 * pull) * (0.5 + hs(i * 5.3))) % 1; B[i % 7 === 0 ? 2 : i % 3 ? 0 : 1][2].push(pos(i, u), pos(i, Math.max(0, u - 0.004 - 0.05 * pull))); }
    ctx.lineCap = 'round'; for (const [c, w, L] of B) { ctx.strokeStyle = A.rgb(c, 0.85 * k); ctx.lineWidth = w * (f.H / 800 + 0.6); ctx.beginPath(); for (let i = 0; i < L.length; i += 2) { ctx.moveTo(...L[i]); ctx.lineTo(L[i + 1][0] + 0.01, L[i + 1][1]); } ctx.stroke(); } norm(ctx);
  }
  const theHole = (f, ctx, t, h, r, tl, part) => { f.world(ctx); ctx.save(); ctx.translate(h[0], h[1]); ctx.scale(r / HZ.RS, r / HZ.RS); HZ.hole(ctx, f.st.J, t, tl, { part, up: 1, sky: part === 'far' && r > 1 }); ctx.restore(); norm(ctx); ctx.lineCap = 'butt'; };
  FILMS.eventhorizon = {
    dur: 12.4, climax: 8.5, warm: 0.75, feet: 0.835,
    cues: [[1, 'riftopen'], [2.05, 'rip'], [2.8, 'rip'], [3.5, 'rip'], [4.1, 'thunder'], [4.5, 'rip'], [5.4, 'rip'], [6, 'whoosh', 1.3], [7.2, 'swell'], [8.5, 'slam']],
    start(f) { const s = f.st, c = (s.c0 = f.end0); f.grab('map', f.wide); s.J = { q: f.q, st: {} }; s.h = [f.p.x, c.y * S + (-0.13 * f.H) / c.zoom]; s.uy = 0; },
    step(f, dt, t) {
      const s = f.st; if (t > 0.95 && !s.L && f.pl.map) slabs(f); f.yaw = turn(f.yaw, SOUTH, Math.min(1, dt * 4)); s.uy = seg(t, 5.55, 6.95);
      if (t > 1.9 && t < 5.6) f.shake = Math.max(f.shake, 0.12 + 0.22 * seg(t, 2, 5)); if (t >= 8.5 && !f.worn) { f.wear(); f.shake = 1.8; }
    },
    cam(f, t) { const s = f.st, c = s.c0; if (t > 7.2 && t < 8.5) return on(f.p.x, f.p.y, f.p.z + 2.5, f.base * 1.15); const k = Object.assign({}, c, { zoom: c.zoom * (t < 8.5 ? 1 : 1 + 0.05 * seg(t, 9, 12)) }); return mixCam(mixCam(f.from, k, sm(seg(t, 0, 1))), f.home, f.going()); },
    draw(f, ctx, t) {
      const s = f.st, p = f.p, W = f.W, H = f.H;
      if (t >= 7.2 && t < 8.5) return this.inside(f, ctx, t);
      const h = s.h, home = f.going();
      if (t < 8.5) {
        const Rr = t < 1 ? 0 : 0.16 + 0.5 * E.outBack(seg(t, 1, 1.5)) + 0.5 * seg(t, 1.6, 2.6) + 2.5 * sm(seg(t, 2.4, 5.6)), tl = -0.2 + 0.24 * sn(t * 0.5) - 0.2, pull = seg(t, 1, 2.2), dk = NIGHT * sm(seg(t, 0.8, 3.2)), dive = E.inCubic(seg(t, 5.7, 7.2));
        // the whole picture falls in after you
        const c = R.cam, Z = Math.exp(3.5 * dive), hp = [W / 2 + (h[0] - c.x) * c.zoom, H / 2 + (h[1] - c.y * S) * c.zoom], to = [lerp(hp[0], W / 2, dive), lerp(hp[1], H / 2, dive)], z2 = c.zoom * Z; R.cam = { x: h[0] - (to[0] - W / 2) / z2, y: (h[1] - (to[1] - H / 2) / z2) / S, zoom: z2, sx: c.sx, sy: c.sy };
        if (s.L) deep(f, ctx, t, to[0], to[1], 1, seg(t, 2, 6)); else { f.map(ctx, 'first', 1); f.map(ctx, 'map', f.pl.map ? seg(t, 0, 0.5) : 0); f.grade(ctx, mix3(WHITE, [130, 130, 160], seg(t, 0.4, 1)), []); }
        const on1 = [], front = [];
        if (s.L) {
          f.world(ctx);
          for (const o of s.L) {
            const u = (t - o.T) / o.D; if (u >= 1.25) continue;
            if (u <= 0) { const dx = h[0] - o.q[0], dy = h[1] - o.q[1], r = Math.hypot(dx, dy), g = (pull * 5.5) / (r + 5), near = cl(1 + (t - o.T) * 1.4), j = near * 0.1; putSlab(ctx, o, o.q[0] + (dx / r) * g * 0.42 + sn(t * 47 + o.n * 40) * j, o.q[1] + (dy / r) * g * 0.42 + cs(t * 41 + o.n * 70) * j, near > 0 ? Math.atan2(dy, dx) : 0, 1 + 0.07 * g * near, 1, 1, near * 0.05 * sn(t * 33 + o.n * 9), 0, dk, 0.25 * near); }
            else { const P = slabPath(o, h, Rr, Math.min(1, u)), N = slabPath(o, h, Rr, Math.min(1, u) + 0.02); (P[1] > h[1] - 0.3 * (P[0] - h[0]) && P[4] > 0.3 ? front : on1).push([o, u, P, Math.atan2(N[1] - P[1], N[0] - P[0])]); }
          }
        }
        const seen = (x, y) => Math.abs(x - R.cam.x) < W / 2 / R.cam.zoom + 5 && Math.abs(y - R.cam.y * S) < H / 2 / R.cam.zoom + 5;
        const fly = (L) => {
          f.world(ctx); L.sort((a, b) => a[1] - b[1]);
          for (const [o, u, P, an] of L) {
            if (u > 1 || !seen(P[0], P[1])) continue; const e = Math.pow(u, 1.7), hot = cl(1.25 - (P[3] - Rr * 1.9) / (Rr * 2.4 + 1.2)) * seg(u, 0.2, 0.5), sc = (1 + 0.2 * sn(Math.PI * Math.min(1, u * 1.6))) * (1 - 0.92 * e); ctx.globalAlpha = cl((0.9 - u) * 5);
            if (u < 0.9) { putSlab(ctx, o, P[0], P[1], an, 1 + 1.5 * e, 1 / (1 + 0.9 * e), sc, o.spin * u, hot, dk * (1 - hot), Math.min(1, u * 7)); for (const q of o.crumbs) { const r = q.r * (0.7 + 2.4 * u) * (1 - 0.7 * e), a = q.a + u * 3, x = P[0] + cs(a) * r, y = P[1] + sn(a) * r, z = q.s * (1 - 0.6 * e); ctx.fillStyle = A.rgb(A.mix([64, 50, 48], [255, 150, 60], hot)); ctx.beginPath(); for (let i = 0; i < 5; i++) ctx.lineTo(x + cs(i * 1.256 + u * q.v) * z, y + sn(i * 1.256 + u * q.v) * z); ctx.closePath(); ctx.fill(); } }
          }
          ctx.globalAlpha = 1; add(ctx); for (const [o, u] of L) thread(ctx, o, h, Rr, u, f.q < 0.5 ? 11 : 20); norm(ctx);
        };
        fly(on1);
        if (Rr > 0) { theHole(f, ctx, t, h, Rr, tl, 'far'); f.world(ctx); if (Rr < 1.2) { f.glow(ctx, h[0], h[1] / S, 0, Rr * 6, '#ff9a3a', 0.6 * (1 - seg(Rr, 0.6, 1.2))); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(h[0], h[1], Rr, 0, TAU); ctx.fill(); } theHole(f, ctx, t, h, Rr, tl, 'near'); }
        fly(front);
        // you: held down, held by one arm, and gone
        if (f.n > 2) this.you(f, ctx, t, dk);
        R.cam = c; f.fill(ctx, '#000', seg(t, 7.02, 7.2));
      } else {
        // out the other side: it all comes back
        const back = seg(t, 9.6, 9.7), h2 = [p.x, BY(p.y + HZ.HY, p.z + HZ.HZ)];
        if (back < 1 && s.L) { deep(f, ctx, t, W / 2 + (h[0] - R.cam.x) * R.cam.zoom, H / 2 + (h[1] - R.cam.y * S) * R.cam.zoom, 1, 0.2); f.world(ctx); for (const o of s.L) { const a = 8.5 + 0.4 * (o.d / s.far) + 0.12 * o.n, k = seg(t, a, a + 0.55), u = E.outCubic(k); if (u <= 0) continue; const e = 1 - u, sp = (0.9 + 1.4 * o.n) * e, x = o.q[0] - h2[0], y = o.q[1] - h2[1]; putSlab(ctx, o, h2[0] + (x * cs(sp) - y * sn(sp)) * u, h2[1] + (x * sn(sp) + y * cs(sp)) * u - 1.6 * sn(Math.PI * u), Math.atan2(y, x) + sp, 1 + 0.9 * e, 1 - 0.3 * e, 0.15 + 0.85 * u, o.spin * e, cl(e * 2.2 - 0.5), 0.35 * e, Math.min(1, e * 6)); } }
        if (back > 0 || !s.L) f.map(ctx, 'map', s.L ? back : 1);
        const dim = mix3(mix3(WHITE, [92, 84, 116], seg(t, 8.6, 9.5)), WHITE, home); f.grade(ctx, dim, [{ x: p.x, y: p.y + HZ.HY, z: p.z + HZ.HZ, r: 20, c: '#ffb060', f: 0.7 * (1 - home) }]);
        // the joins are still hot
        const hot = (1 - E.inQuad(seg(t, 9.3, 10.6))) * seg(t, 8.95, 9.3); if (hot > 0.01 && s.L) { f.world(ctx); add(ctx); const by = BY(p.y, p.z), G = (c, a) => { const g = ctx.createRadialGradient(p.x, by, 0, p.x, by, 17); g.addColorStop(0, A.rgb(c, a * hot)); g.addColorStop(0.45, A.rgb(c, a * 0.6 * hot)); g.addColorStop(1, A.rgb(c, 0)); return g; }; ctx.beginPath(); for (const o of s.L) if (o.d < (f.q < 0.75 ? 15 : 22)) o.G.forEach((v, i) => (i ? ctx.lineTo(o.q[0] + v[0], o.q[1] + v[1]) : ctx.moveTo(o.q[0] + v[0], o.q[1] + v[1])), ctx.closePath()); for (const [w, a, c] of f.q < 0.75 ? [[0.12, 0.8, [255, 150, 60]]] : [[0.42, 0.16, [255, 90, 16]], [0.09, 0.8, [255, 170, 70]]]) { ctx.strokeStyle = G(c, a); ctx.lineWidth = w; ctx.stroke(); } norm(ctx); }
        const q = seg(t, 8.52, 9.4); f.world(ctx); if (q > 0 && q < 1) { add(ctx); ctx.save(); ctx.translate(p.x, BY(p.y, p.z)); ctx.scale(1, S); const r = 34 * E.outCubic(q); for (const [w, a, c] of [[3, 0.25, '#ff7a1c'], [0.7, 0.7, '#ffe0a8']]) { ctx.strokeStyle = A.rgb(c, a * (1 - q)); ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); } ctx.restore(); norm(ctx); }
        f.worn1(ctx);
        const b = 1 - seg(t, 8.5, 8.85); if (b > 0) { f.px(ctx); const c = R.toScreen(p.x, p.y + HZ.HY, p.z + HZ.HZ), r = Math.hypot(W, H) * (0.75 + 0.5 * (1 - b)); add(ctx); ctx.globalAlpha = 0.8 * b * b * b; ctx.drawImage(A.glowSprite('#ff9a40', 1), c[0] - r, c[1] - r, r * 2, r * 2); norm(ctx); }
        f.title(ctx, 9.4);
      }
      f.say(ctx, 'gravity, screaming', 1.2, 3.3); f.say(ctx, 'the horizon swallows the light', 3.4, 5.6);
    },
    you(f, ctx, t, dk) {
      const s = f.st, p = f.p, h = s.h, uy = s.uy, grip = sm(seg(t, 3.2, 4.6)), lift = seg(t, 5.2, 5.6), w = 0.05 * grip * sn(t * 23), day = 1 - dk * 1.05, hot = 0.4 + 1.5 * seg(t, 3, 5.6);
      const pose = { armR: 0.1 + 2.85 * grip + w, armRside: -0.06 - 0.12 * grip, armL: -0.5 * grip + 2 * w, armLside: 0.1 + 0.5 * grip, look: 0.15 + 0.6 * seg(t, 1.2, 2), lean: -0.12 * grip + 0.25 * lift, roll: 0.16 * grip * sn(t * 1.9) + 0.3 * lift, legL: 0.25 * grip - 0.6 * lift, legR: -0.2 * grip + 0.4 * lift, dz: 0.5 * lift };
      const L = f.faces({ pose, amb: [day, day, day + 0.06], lights: [{ p: [p.x, p.y - 1, p.z + 11], c: [255, 170, 84], f: hot, r: 9 }] }), mid = [p.x, BY(p.y, p.z + 2.5)], put = (u, al, blue) => {
        const e = E.inQuad(u), x = lerp(mid[0], h[0], e) + 3.4 * sn(Math.PI * u) * (1 - u * 0.4), y = lerp(mid[1], h[1], e), v = Math.min(1, u + 0.03), e2 = E.inQuad(v), an = Math.atan2(lerp(mid[1], h[1], e2) - y || -0.01, lerp(mid[0], h[0], e2) + 3.4 * sn(Math.PI * v) * (1 - v * 0.4) - x), k = 1 - 0.86 * e, st = 1 + 1.7 * e;
        f.world(ctx); ctx.save(); ctx.globalAlpha = al * cl((1 - u) * 6); ctx.translate(x, y); if (u > 0) { ctx.rotate(an); ctx.scale(k * st, k / Math.sqrt(st)); ctx.rotate(-an + u * 2.4); } ctx.translate(-mid[0], -mid[1]); if (blue) { ctx.lineWidth = 1 / R.cam.zoom; for (const q of L) { ctx.beginPath(); for (let i = 0; i < q.pts.length; i += 2) ctx.lineTo(q.pts[i], q.pts[i + 1]); ctx.closePath(); ctx.fillStyle = A.rgb([110, 170, 255], 0.22); ctx.fill(); ctx.strokeStyle = A.rgb([190, 220, 255], 0.6); ctx.stroke(); } } else R.drawList(ctx, L, 1 / R.cam.zoom); ctx.restore(); };
      if (uy <= 0) { f.world(ctx); A.Char.shadow(ctx, p.x, p.y - (p.z * C) / S, 1.5, 0.3); }
      if (uy < 1) { put(uy, 1); if (uy > 0) for (let i = 5; i >= 1; i--) { const u = uy + i * 0.085; if (u < 1) put(u, 0.75 - i * 0.1, 1); } }
    },
    // inside: light that has been going round since before there was anyone to see it
    inside(f, ctx, t) {
      const W = f.W, H = f.H, D = Math.hypot(W, H) / 2, v = t - 7.2, out = seg(t, 8.1, 8.5), lo = f.q < 0.5, K = lo ? 0.3 : 0.45, c = f.lo || (f.lo = canvas(W * K, H * K)), g = c.getContext('2d'), at = (z) => [W / 2 + (0.13 * W * sn(z * 3.2 + t * 1.1) * z), H / 2 + 0.16 * H * cs(z * 2.7 + t * 0.9) * z], run = v * (0.5 + 0.4 * v);
      const rad = (z) => (D * 0.075) / (z * 0.93 + 0.045), col = (z) => (z > 0.6 ? A.mix([255, 196, 120], [70, 120, 255], (z - 0.6) / 0.4) : A.mix([214, 60, 16], [255, 196, 120], z / 0.6)), hx = (q) => '#' + q.map((x) => Math.round(x / 32) * 32).map((x) => Math.min(255, x).toString(16).padStart(2, '0')).join('');
      g.setTransform(K, 0, 0, K, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#020208'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
      // walls of torn gas, and arcs of light caught in them
      const n = lo ? 9 : 15; for (let i = 0; i < n; i++) { const z = (((i / n - run * 0.8) % 1) + 1) % 1, r = rad(z) * 1.5, q = at(z), al = cl((1 - z) * 4) * cl(z * 7); if (r > D * 3.2) continue; g.save(); g.translate(q[0], q[1]); g.rotate(i * 2.4 + t * (0.8 + 0.5 * hs(i))); g.globalAlpha = (0.72 - 0.42 * z) * al; g.drawImage(V.tex('swirl', hx(col(z)), i % 3), -r, -r, r * 2, r * 2); g.restore(); if (i % 2) { g.save(); g.translate(q[0], q[1]); g.rotate(i * 4.1 + t * 2.2); g.globalAlpha = (0.8 - 0.55 * z) * al; const R2 = r * 1.12; g.drawImage(V.tex('slash', hx(col(z)), (i >> 1) % 3), -R2, -R2, R2 * 2, R2 * 2); g.restore(); } }
      f.px(ctx); ctx.globalAlpha = 1; ctx.drawImage(c, 0, 0, W, H); add(ctx);
      // fine rings, and what is falling with you
      const m = lo ? 40 : 90; for (let i = 0; i < m; i++) { const z = (((i / m + 0.4 * hs(i * 5.1) - run) % 1) + 1) % 1, r = rad(z) * (0.98 + 0.3 * hs(i * 2.2)), q = at(z), al = cl((1 - z) * 3) * cl(z * 9), a = hs(i * 7.7) * TAU + t * (1.2 + hs(i)), l = 0.3 + 1.5 * hs(i * 1.9); if (r > D * 1.4) continue; for (const [x, y, k] of [[0, 1, 0.35], [0.55, 1, 0.5], [0.85, 1, 0.9]]) { ctx.strokeStyle = A.rgb(col(z), al * k); ctx.lineWidth = Math.max(0.6, r * 0.006); ctx.beginPath(); ctx.arc(q[0], q[1], r, a + l * x, a + l * y); ctx.stroke(); } }
      for (const [k, w, o] of [[[220, 232, 255], 1.2, 0], [[255, 206, 150], 1.8, 1]]) { ctx.strokeStyle = A.rgb(k, 0.8); ctx.lineWidth = w * (H / 900 + 0.4); ctx.beginPath(); for (let i = o; i < 130; i += 2) { const z = (((hs(i * 2.3) - run * 1.7) % 1) + 1) % 1, z2 = Math.min(1, z + 0.035 + 0.05 * v), a = hs(i * 6.1) * TAU + t * 0.5, r = rad(z) * 0.9, r2 = rad(z2) * 0.9, q = at(z), q2 = at(z2); if (r > D * 1.6) continue; ctx.moveTo(q[0] + cs(a) * r, q[1] + sn(a) * r); ctx.lineTo(q2[0] + cs(a - 0.04) * r2, q2[1] + sn(a - 0.04) * r2); } ctx.stroke(); }
      const e = at(1), gr = D * (0.13 + 0.08 * v); ctx.globalAlpha = 0.6; ctx.drawImage(A.glowSprite('#a8c4ff'), e[0] - gr, e[1] - gr, gr * 2, gr * 2); norm(ctx);
      // you, turning over and over
      const p = f.p, k = 1.5 - 0.5 * E.outCubic(seg(t, 7.2, 8.4)), m2 = [p.x, BY(p.y, p.z + 2.5)], L = f.faces({ yaw: SOUTH + t * 1.7, pose: { lean: 0.9 + 0.5 * sn(t * 2), roll: t * 1.3, armL: 1.9 + 0.3 * sn(t * 5), armR: 2.3, armLside: 0.7, armRside: -0.8, legL: 0.7, legR: -0.5, look: 0.3, bob: 0 }, amb: [0.12, 0.14, 0.26], lights: [{ p: [p.x - 6, p.y - 5, p.z + 7], c: [150, 190, 255], f: 2, r: 10 }, { p: [p.x + 7, p.y + 5, p.z - 2], c: [255, 150, 60], f: 1.8, r: 10 }] });
      f.world(ctx); ctx.save(); ctx.translate(m2[0] + 1.1 * sn(t * 2.6), m2[1] + 0.8 * cs(t * 2.1)); ctx.scale(k, k); ctx.translate(-m2[0], -m2[1]); R.drawList(ctx, L, 1 / R.cam.zoom); ctx.restore();
      if (out > 0) { f.px(ctx); add(ctx); const r = D * (0.1 + 2.3 * Math.pow(out, 4)); ctx.globalAlpha = Math.min(1, out * 2); ctx.drawImage(A.glowSprite('#ffc880', 1), W / 2 - r, H / 2 - r, r * 2, r * 2); norm(ctx); }
      f.fill(ctx, '#000', 1 - seg(t, 7.2, 7.4)); f.say(ctx, 'you step through', 7.2, 8.5);
    },
  };

  // =====================================================================
  // ASTRAL THRONE — night comes down, the sky turns, and stars leave it one at a time. They stand in
  // the air in the shape of a seat; lines run between them; it fills with night and turns solid. Then
  // it falls. It lands behind you, facing the same way you are. There is only one thing to do.
  // =====================================================================
  const AT = SIG.astralthrone.parts, AG = ['#ffe0a0', '#c8d4ff'];
  // the seat as points and lines: each piece's outline, points that meet being one star
  const NET = (() => { const P = [], L = []; AT.PCS.forEach((q, i) => { const n = q.dais ? 10 : q.v.length / 2, ids = []; for (let k = 0; k < n; k++) { const v = q.v[k]; let j = P.findIndex((w) => Math.hypot(w[0] - v[0], w[1] - v[1], w[2] - v[2]) < 0.45); if (j < 0) { j = P.length; P.push([v[0], v[1], v[2], i]); } ids.push(j); } ids.forEach((a, k) => { const b = ids[(k + 1) % n]; if (a !== b && !L.some((l) => (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a))) L.push([a, b, i]); }); }); return { P, L }; })();
  FILMS.astralthrone = {
    dur: 11.2, climax: 7.2, warm: 0.55, feet: 0.8, grow: 1.06,
    cues: [[0.9, 'whoosh', 1.4], [2.2, 'shard', 0], [2.45, 'shard', 1], [2.7, 'shard', 2], [2.95, 'shard', 3], [3.2, 'shard', 4], [3.6, 'spike'], [4, 'spike'], [4.4, 'spike'], [4.9, 'bless'], [5.35, 'whoosh', 0.6], [6, 'slam'], [7.2, 'shimmer']],
    start(f) { const s = f.st, p = f.p; f.grab('map', f.wide); s.O = [p.x, p.y - 2.3, p.z + 0.25]; s.sky = on(p.x, s.O[1], p.z + 7.4, Math.min(f.base * 1.55, (f.W * 0.9) / 17)); s.x = 0; },
    step(f, dt, t) {
      const s = f.st, I = f.make(), st = I.st;
      if (!f.worn) {
        I.t += dt; st.ty = SOUTH + 3.9 * (1 - E.outCubic(seg(t, 1.9, 5.6))); const fall = E.inQuad(seg(t, 5.55, 6)), up = sm(seg(t, 4.95, 5.55)); st.O = [s.O[0], s.O[1], s.O[2] + 6.5 * (up - fall)];
        st.build = t < 5 ? (P) => { const j = AT.PCS.indexOf(P), k = seg(t, 3.45 + j * 0.075, 3.85 + j * 0.075), e = 1 - E.outCubic(k); return [P.c[0] * e * 0.9, 0, (P.c[2] - 6) * e * 0.7, E.outBack(k)]; } : null;
      }
      if (t >= 6 && !s.hit) { s.hit = 1; f.shake = 1.6; }
      f.yaw = t < 4.9 ? turn(f.yaw, SOUTH, Math.min(1, dt * 4)) : t < 6.15 ? -SOUTH : -SOUTH + Math.PI * sm(seg(t, 6.3, 6.95));
      if (t >= 7.2 && !f.worn) { st.build = null; st.gap = 1; st.still = 0.4; f.wear(); f.shake = 0.7; }
    },
    cam(f, t) { const s = f.st, e = Object.assign({}, f.end0, { zoom: f.end0.zoom * (1 + 0.06 * seg(t, 7, 11)) }); if (t < 1.9) return mixCam(f.from, on(f.p.x, f.p.y, f.p.z, f.base), sm(seg(t, 0, 1.2))); const n = on(f.p.x, s.O[1], f.p.z + 5.6, Math.min(f.base * 1.6, (f.W * 0.9) / 17)); return mixCam(mixCam(mixCam(s.sky, n, sm(seg(t, 4.95, 5.7))), e, E.inOutCubic(seg(t, 7.15, 7.95))), f.home, f.going()); },
    draw(f, ctx, t) {
      const s = f.st, p = f.p, W = f.W, H = f.H, I = f.inst, h = f.host, tilt = E.inCubic(seg(t, 0.75, 1.85)), sky = t < 6, home = f.going(), land = seg(t, 5.05, 5.6);
      if (sky) this.sky(f, ctx, t, tilt);
      if (t < 1.9) {
        // the ground swings down out of sight
        f.px(ctx); const y = H * 1.35 * tilt, k = 1 - 0.5 * tilt, top = 0, m = f.night || (f.night = canvas(W * R.dpr, H * R.dpr)), g = m.getContext('2d');
        f.map(g, 'first', 1 - seg(t, 0, 0.5)); f.map(g, 'map', f.pl.map ? (t < 0.5 ? seg(t, 0, 0.5) : 1) : 0); const c = R.cam; f.grade(g, mix3(WHITE, [44, 50, 112], sm(seg(t, 0.1, 1))), [{ x: p.x, y: p.y, z: p.z, r: 9, c: '#6a7ad0', f: 0.35 }]); R.cam = c;
        if (f.n > 2) f.you(g, { pose: { look: 0.75 * sm(seg(t, 0.4, 1)), lean: -0.08 * seg(t, 0.4, 1) }, amb: mix3([1, 1, 1], [0.24, 0.27, 0.5], sm(seg(t, 0.1, 1))), lights: [{ p: [p.x - 4, p.y - 6, p.z + 14], c: [150, 175, 255], f: 1.1 * seg(t, 0.3, 1), r: 16 }] });
        if (tilt > 0) this.roofs(f, ctx, y + top, k);
        f.px(ctx); ctx.drawImage(m, 0, y + top, W, H * (1 + 0.2 * tilt) * k + 2); if (tilt > 0) { const d = H * 0.3 * Math.min(1, tilt * 4), g2 = ctx.createLinearGradient(0, y - d * 0.35, 0, y + d); g2.addColorStop(0, 'rgba(12,17,58,0)'); g2.addColorStop(0.26, 'rgba(12,17,58,1)'); g2.addColorStop(1, 'rgba(12,17,58,0)'); ctx.fillStyle = g2; ctx.fillRect(0, y - d * 0.35, W, d * 1.35); } return this.words(f, ctx);
      }
      if (t >= 5.05) {
        // the ground again, coming up fast
        const c = R.cam, a = 0.8 + 0.2 * sm(land), z = c.zoom * a, gx = s.O[0], gy = s.O[1]; R.cam = { x: gx - (gx - c.x) / a, y: gy - (gy - c.y) / a, zoom: z, sx: c.sx, sy: c.sy }; const lay = land < 1 ? f.night : ctx.canvas, g = land < 1 ? lay.getContext('2d') : ctx;
        f.map(g, 'map', 1); const hit = t >= 6 ? Math.exp(-(t - 6) * 4) : 0, on1 = t >= 7.2; f.grade(g, mix3([50, 56, 116], WHITE, home), [{ x: p.x, y: p.y - 1, z: p.z + 1, r: on1 ? 20 : 11, c: '#8a94ff', f: (on1 ? 0.95 : 0.3 + 1.2 * hit) * (1 - home) }, { x: p.x, y: p.y, z: p.z, flat: 1, r: 13, c: '#ffc880', f: (on1 ? 0.35 : 0) * (1 - home) }]);
        R.cam = c; if (land < 1) { f.px(ctx); ctx.globalAlpha = sm(land); ctx.drawImage(lay, 0, 0, W, H); norm(ctx); }
      }
      if (t < 7.2) {
        const O = I.st.O, hang = O[2] - s.O[2], amb = [0.2, 0.23, 0.42], L = [{ p: [O[0], O[1] + 0.5, O[2] + 8], c: [150, 170, 255], f: 1.5, r: 9 }, { p: [O[0], O[1] + 1, O[2] + 3], c: [255, 200, 120], f: 0.9, r: 5 }];
        if (t >= 5.05) { f.world(ctx); ctx.save(); ctx.globalAlpha = land * 0.55; ctx.translate(s.O[0], BY(s.O[1], p.z)); ctx.scale(1, S); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 8); g.addColorStop(0, `rgba(2,2,16,${1 - hang * 0.08})`); g.addColorStop(0.75, `rgba(2,2,16,${0.7 - hang * 0.06})`); g.addColorStop(1, 'rgba(2,2,16,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill(); ctx.restore(); }
        this.net(f, ctx, t);
        const solid = t > 3.45, me = t >= 5.05 && land > 0.3; if (solid) { f.world(ctx); AT.throne(ctx, I, h, false); CS.K.inDark(0.9, () => AT.edges(ctx, I, h, 'back')); norm(ctx); }
        if (me) { const st = seg(t, 6, 6.15) * (1 - seg(t, 6.3, 6.8)); ctx.globalAlpha = 1; f.you(ctx, { yaw: f.yaw, pose: { look: 0.7 * (1 - seg(t, 5.9, 6.1)), lean: -0.32 * st, armL: 1.1 * st, armR: 1.3 * st, armLside: 0.04 + 0.5 * st, armRside: -0.04 - 0.5 * st, dz: 0.3 * sn(Math.PI * seg(t, 6, 6.25)) }, walk: (t - 6.3) * 11, walkAmt: 0.6 * seg(t, 6.3, 6.4) * (1 - seg(t, 6.85, 6.95)), amb, lights: L }); }
        if (solid) { f.world(ctx); AT.throne(ctx, I, h, true); CS.K.inDark(0.9, () => AT.edges(ctx, I, h, 'front')); norm(ctx); this.sparks(f, ctx, t); }
      } else {
        f.worn1(ctx);
        // the moon on the top of it takes light, and it runs down
        const b = seg(t, 7.2, 8.1); if (b < 1) { const w = AT.TOP(I), r = 3 + 7 * E.outCubic(b), y = BY(w[1], w[2]); f.world(ctx); add(ctx); ctx.globalAlpha = 0.8 * (1 - b); ctx.save(); ctx.translate(w[0], y); ctx.rotate(0.3 * b); ctx.drawImage(V.tex('star8', '#ffc060'), -r, -r, r * 2, r * 2); ctx.restore(); norm(ctx); f.glow(ctx, w[0], w[1], w[2], r * 1.6, '#8a94ff', 0.7 * (1 - b)); }
        f.title(ctx, 8.1);
      }
      // what the landing throws up
      const q = seg(t, 6, 7); if (q > 0 && q < 1) { f.world(ctx); add(ctx); ctx.save(); ctx.translate(s.O[0], BY(s.O[1], p.z)); ctx.scale(1, S); const r = 6 + 26 * E.outCubic(q); for (const [w, a, c] of [[2.6, 0.2, '#5a6aff'], [0.6, 0.7, '#c8d4ff']]) { ctx.strokeStyle = A.rgb(c, a * (1 - q)); ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); } ctx.restore(); const G = V.tex('star8', '#ffe0a0'), G2 = V.tex('star8', '#a8b8ff'); for (let i = 0; i < 46; i++) { const a = hs(i * 3.1) * TAU, v = 5 + 13 * hs(i * 5.7), d = 5.5 + v * (1 - Math.pow(1 - q, 2.2)), z = (3 + 9 * hs(i * 1.3)) * q - 11 * q * q, k = (0.2 + 0.4 * hs(i * 8.1)) * (1 - q); if (z < -0.2) continue; ctx.globalAlpha = 1 - q; ctx.drawImage(i % 2 ? G : G2, s.O[0] + cs(a) * d - k * 2, BY(s.O[1] + sn(a) * d * 0.85, p.z + z) - k * 2, k * 4, k * 4); } norm(ctx); }
      this.words(f, ctx);
    },
    words(f, ctx) { f.say(ctx, 'the constellations shift', 1.1, 2.9); f.say(ctx, 'a throne of light', 3, 5); f.say(ctx, 'sit', 6.1, 7.3); },
    // the night sky, turning; and at the end, going past
    sky(f, ctx, t, k) {
      const W = f.W, H = f.H, D = Math.hypot(W, H), drop = E.inQuad(seg(t, 4.95, 5.6)); f.px(ctx); const g = ctx.createLinearGradient(0, -H * 0.2 + H * 0.9 * (1 - k), 0, H * (1.2 + (1 - k))); g.addColorStop(0, '#03040f'); g.addColorStop(0.5, '#0a1036'); g.addColorStop(1, '#22307c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); if (k <= 0) return; add(ctx);
      // the long cloud of it
      ctx.save(); ctx.translate(W * 0.5, H * 0.42); ctx.rotate(-0.55 + this.wheel(t) * 0.35); for (const [x, r, c, a] of [[-0.3, 0.42, '#3a4ad0', 0.5], [0.05, 0.5, '#6a3ac0', 0.42], [0.36, 0.4, '#2a6ac0', 0.4]]) { ctx.globalAlpha = a * k; ctx.drawImage(V.tex('nebula', c), (x - r * 0.9) * D, -r * D * 0.3, r * D * 1.8, r * D * 0.6); } ctx.restore();
      const cx = W * 0.5, cy = H * (0.3 - 1.2 * (1 - k)), a0 = this.wheel(t), w = (this.wheel(t + 0.02) - this.wheel(t - 0.02)) / 0.04, n = f.q < 0.5 ? 170 : 360, B = [['#ffffff', []], ['#b8ccff', []], ['#ffe0a8', []]];
      for (let i = 0; i < n; i++) B[i % 9 === 0 ? 2 : i % 3 ? 0 : 1][1].push([Math.sqrt(hs(i * 1.7)) * D * 1.05, hs(i * 3.9) * TAU, 0.6 + 1.5 * Math.pow(hs(i * 7.3), 3)]);
      const u = H / 800 + 0.5; ctx.lineCap = 'round'; for (const [c, L] of B) for (const big of [0, 1]) { ctx.strokeStyle = A.rgb(c, (big ? 1 : 0.7) * k); ctx.lineWidth = (big ? 2.4 : 1.2) * u; ctx.beginPath(); for (const [r, a, z] of L) { if ((z > 1.1 ? 1 : 0) !== big) continue; const b = a + a0, l = Math.min(1.2, Math.abs(w) * 0.2) + 0.0006; if (drop > 0) { const x = cx + cs(b) * r, y = (((cy + sn(b) * r - drop * H * (1 + z) * 1.4) % (H * 1.2)) + H * 1.2) % (H * 1.2); ctx.moveTo(x, y); ctx.lineTo(x, y + drop * H * 0.28 * z + 0.1); } else { const x = cx + cs(b - l) * r, y = cy + sn(b - l) * r; ctx.moveTo(x, y); if (l * r < 3) ctx.lineTo(x + 0.1, y); else ctx.arc(cx, cy, r, b - l, b); } } ctx.stroke(); }
      // a few of them properly
      for (let i = 0; i < 12; i++) { const r = (0.12 + 0.5 * hs(i * 4.4)) * D, a = hs(i * 9.2) * TAU + a0, s = (8 + 14 * hs(i * 2.2)) * u * (0.8 + 0.2 * sn(t * 3 + i)) * (1 - drop); ctx.globalAlpha = k; ctx.drawImage(V.tex('star8', i % 3 ? '#a8b8ff' : '#ffd890'), cx + cs(a) * r - s, cy + sn(a) * r - s, s * 2, s * 2); } norm(ctx);
    },
    wheel: (t) => 0.04 * t + 2.5 * sm(seg(t, 1.3, 2.9)),
    // rooftops along the edge of the town, going down out of the picture
    roofs(f, ctx, y, k) {
      const W = f.W, H = f.H; f.px(ctx); for (const [d, c, hh, n, sd] of [[0.5, '#101848', 0.2, 15, 3], [1, '#080c2a', 0.15, 11, 8]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, y + 4); let x = -20; const T = [], b = y - H * 0.05 * (1 - d); for (let i = 0; x < W + 20; i++) { const w = (W / n) * (0.6 + 0.8 * hs(i * 3.3 + sd)), q = H * hh * (0.35 + 0.65 * hs(i * 5.9 + sd)), top = b - q; ctx.lineTo(x, b - q * 0.55); if (i % 3 === 1) ctx.lineTo(x + w / 2, top); else { ctx.lineTo(x + w * 0.15, b - q * 0.75); ctx.lineTo(x + w * 0.85, b - q * 0.75); } ctx.lineTo(x + w, b - q * 0.55); if (hs(i * 7 + sd) > 0.3) T.push([x + w * 0.4, b - q * 0.36]); x += w; } ctx.lineTo(W + 20, y + H); ctx.lineTo(-20, y + H); ctx.closePath(); ctx.fill(); ctx.fillStyle = d < 1 ? '#c89a50' : '#ffcf78'; const e = H * 0.011; for (const v of T) ctx.fillRect(v[0], v[1], e, e * 1.3); }
    },
    // the stars that make it, and the lines between
    net(f, ctx, t) {
      const I = f.inst, out = 1 - seg(t, 4.4, 5.2); if (out <= 0 || t < 1.9) return; const D = Math.hypot(f.W, f.H), q0 = (i, x) => { const r = (0.16 + 0.44 * hs(i * 2.7)) * D, a = hs(i * 6.3) * TAU + this.wheel(x), X = f.W / 2 + cs(a) * r, Y = f.H * 0.3 + sn(a) * r; return [(X - f.W / 2) / R.cam.zoom + R.cam.x, (Y - f.H / 2) / R.cam.zoom + R.cam.y * S]; };
      const put = (i, x) => { const v = NET.P[i], w = AT.place(I, v), b = [w[0], BY(w[1], w[2])], a = 2 + 0.95 * (v[3] / AT.PCS.length) + 0.25 * hs(i * 3.7), k = sm(seg(x, a, a + 0.75)), q = q0(i, x), e = sn(Math.PI * k) * 1.6; return [lerp(q[0], b[0], k) + e * (hs(i * 8.8) - 0.5) * 3, lerp(q[1], b[1], k) - e, k]; };
      f.world(ctx); add(ctx); const P = NET.P.map((_, i) => put(i, t));
      ctx.lineCap = 'round'; for (const [c, w, al] of [['#5a7aff', 0.3, 0.22], ['#dfe8ff', 0.07, 0.95]]) { ctx.strokeStyle = A.rgb(c, al * out); ctx.lineWidth = w; ctx.beginPath(); for (const [a, b, i] of NET.L) { const k = E.outCubic(seg(t, 2.95 + (i / AT.PCS.length) * 0.85, 3.35 + (i / AT.PCS.length) * 0.85)) * (P[a][2] > 0.98 && P[b][2] > 0.98 ? 1 : 0); if (k <= 0) continue; ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(lerp(P[a][0], P[b][0], k), lerp(P[a][1], P[b][1], k)); } ctx.stroke(); }
      // trails behind the ones on their way
      ctx.lineWidth = 0.13; for (let i = 0; i < P.length; i++) { const k = P[i][2]; if (k <= 0.01 || k >= 0.99) continue; const o = put(i, t - 0.12), g = ctx.createLinearGradient(o[0], o[1], P[i][0], P[i][1]); g.addColorStop(0, 'rgba(120,150,255,0)'); g.addColorStop(1, `rgba(230,238,255,${0.9 * out})`); ctx.strokeStyle = g; ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(P[i][0], P[i][1]); ctx.stroke(); }
      P.forEach((q, i) => { const r = (0.4 + 0.5 * Math.pow(hs(i * 1.9), 2)) * (0.85 + 0.2 * sn(t * 4 + i)) * (1 + 0.8 * Math.exp(-Math.pow((q[2] - 0.97) / 0.05, 2))); ctx.globalAlpha = out; ctx.drawImage(V.tex('star8', i % 4 ? AG[1] : AG[0]), q[0] - r, q[1] - r, r * 2, r * 2); }); norm(ctx);
    },
    // a glint as each piece closes
    sparks(f, ctx, t) { const I = f.inst; f.world(ctx); add(ctx); AT.PCS.forEach((P, j) => { const u = (t - 3.72 - j * 0.075) / 0.45; if (u < 0 || u > 1) return; const w = AT.place(I, P.c), r = 3.6 * (1 - u) * (0.5 + u); ctx.globalAlpha = 1 - u; ctx.drawImage(V.tex('star8', j % 2 ? '#ffd890' : '#a8b8ff'), w[0] - r, BY(w[1], w[2]) - r, r * 2, r * 2); }); norm(ctx); },
  };
})();
