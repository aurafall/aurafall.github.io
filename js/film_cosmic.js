'use strict';
/* Aurafall — filmed cutscenes: Paradox, Primordial, Eternity, Empyrean, Cosmogenesis. The engine is js/film.js. */
(function () {
  const A = window.A, R = A.R, CS = A.Cutscene, FILMS = CS.FILMS, V = A.FX.V, SIG = A.FX.SIG, SF = A.FX.K.surf, TAU = A.TAU, E = A.ease, S = R.S, C = R.C, BY = R.by, hs = A.hash;
  const { cl, seg, lerp, sm, mixCam, canvas, mix3, WHITE, SOUTH, add, norm, on, feet, spot, hump } = CS.K, sn = Math.sin, cs = Math.cos, turn = A.angLerp, PI = Math.PI;

  // =====================================================================
  // PARADOX — you look up, and the far end of the town comes up off the ground, over, and down again
  // over your head, with somebody standing on it. From behind, it's you. They raise a hand; then you
  // do. The place shuts up into three walls with no floor, and turns; you walk on all three. Down the
  // middle of it comes the thing it was all folded from, and through the hole in it is where you are.
  // =====================================================================
  const PX = SIG.paradox.parts;
  FILMS.paradox = {
    dur: 13.2, climax: 9.4, warm: 0.75, feet: 0.835,
    cues: [[0.9, 'swell'], [1.9, 'rip'], [2.9, 'rip'], [3.55, 'slam'], [4.75, 'glitch'], [5.0, 'snap'], [5.75, 'snap'], [6.5, 'snap'], [6.9, 'whoosh', 1.3], [8.62, 'snap'], [8.98, 'snap'], [9.4, 'slam'], [9.45, 'glitch']],
    start(f) { const s = f.st, p = f.p; f.grab('town', feet(f, 0.62, f.base * 1.05)); f.grab('map', f.wide); s.J = { q: f.q, t: 0, st: { p: 0, la: 0.6, n0: 0 } }; s.go = 0; },
    // the town over and over, each one the mirror of the last, so there's no end to it either way
    tile(f) {
      const s = f.st, m = f.pl.town || f.pl.first, w = Math.min(m.c.width, f.q < 0.5 ? 700 : 1500), h = Math.round((w * m.c.height) / m.c.width), c = canvas(w * 2, h * 2), g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.setTransform(i ? -1 : 1, 0, 0, j ? -1 : 1, i * 2 * w, j * 2 * h); g.drawImage(m.c, 0, 0, w, h); }
      s.T = { c, u: (w / m.W) * m.zoom, x: w / 2 + (f.p.x - m.x) * (w / m.W) * m.zoom, y: h / 2 + (BY(f.p.y, f.p.z) - m.y * S) * (w / m.W) * m.zoom };
    },
    step(f, dt, t) {
      const s = f.st, J = s.J; if (t > 0.35 && !s.T && f.pl.town) this.tile(f);
      f.yaw = t < 8.2 ? turn(f.yaw, -SOUTH, Math.min(1, dt * 5)) : -SOUTH + PI * sm(seg(t, 8.95, 9.4));
      J.t += dt; const k = J.t / 0.5, n = Math.floor(k); J.st.n0 = -n; J.st.p = E.inOutCubic(cl((k - n) / 0.6)); J.st.la = 0.6 + 0.5 * sn(t * 0.8);
      s.go += dt * 9 * seg(t, 5.2, 6.4) * (1 + 2.2 * seg(t, 6.6, 7.8)); if (t > 1.5 && t < 3.6) f.shake = Math.max(f.shake, 0.22 * seg(t, 1.5, 2.6));
      if (t >= 3.55 && !s.shut) { s.shut = 1; f.shake = 1.1; } if (t >= 9.4 && !f.worn) { f.wear(); f.shake = 1.7; }
    },
    cam(f, t) {
      const s = f.st, a = feet(f, 0.5 + this.half(f), f.base * 2.05), e = Object.assign({}, f.end0, { zoom: f.end0.zoom * (1 + 0.05 * seg(t, 9.6, 12.6)) });
      if (t < 6.9) { const c = mixCam(f.from, a, sm(seg(t, 0, 1.7))); s.v = [f.W / 2, f.H / 2 + (BY(f.p.y, f.p.z) - c.y * S) * c.zoom, c.zoom]; return c; }
      const b = on(f.p.x, f.p.y, f.p.z + 2.6, f.base * 1.25), c = on(f.p.x, f.p.y, f.p.z + 2.9, f.base * 1.9); return mixCam(mixCam(mixCam(b, c, sm(seg(t, 7.4, 8.9))), e, E.inOutCubic(seg(t, 9.0, 9.7))), f.home, f.going());
    },
    // how far off the crease is, how many walls there are, and how far round they've gone
    half: (f) => Math.min(0.36, (0.44 * f.W) / f.H),
    r0(f, t) { return f.H * Math.exp(lerp(Math.log(6.5), Math.log(this.half(f)), sm(seg(t, 0.95, 3.6)))); },
    roll: (t) => (TAU / 3) * [5.0, 5.75, 6.5].reduce((a, x) => a + E.outBack(seg(t, x, x + 0.6)), 0) + 0.7 * Math.pow(seg(t, 6.6, 8.4), 2),
    draw(f, ctx, t) {
      const s = f.st, p = f.p, W = f.W, H = f.H, home = f.going(), I = s.J, dusk = [122, 98, 176];
      if (t < 0.95 || !s.T) { const k = sm(seg(t, 0.2, 0.95)); f.map(ctx, 'first', 1); f.map(ctx, 'map', f.pl.map ? seg(t, 0, 0.5) : 0); f.grade(ctx, mix3(WHITE, dusk, k), [{ x: p.x, y: p.y, z: p.z, r: 9, c: '#ff7ad0', f: 0.3 * k }]); if (f.n > 2) f.you(ctx, { pose: this.me(t), amb: mix3([1, 1, 1], [0.6, 0.5, 0.82], k), lights: [this.lit(f, k)] }); return; }
      const tri = seg(t, 6.6, 8.05), D = Math.hypot(W, H) / 2, sc = t < 6.6 ? 0 : 0.02 * D * Math.pow(210, Math.pow(tri, 1.35)), open = sc * (PX.hole / PX.half) > D * 2.05;
      if (!open) this.folded(f, ctx, t, dusk);
      if (t >= 6.6) {
        // through the hole: the place itself, flat, and you in it, by yourself
        const mid = [W / 2, H / 2], a0 = (TAU / 3) * (1 - E.outCubic(tri)) + 0.25 * (1 - tri), h = sc * (PX.hole / PX.half);
        ctx.save(); f.px(ctx); if (!open) { ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = -PI / 2 + a0 + (i * TAU) / 3; ctx.lineTo(mid[0] + cs(a) * h * 1.05, mid[1] + sn(a) * h * 1.05); } ctx.closePath(); ctx.clip(); }
        const on1 = t >= 9.4, w = seg(t, 9.42, 10.7), dim = mix3(on1 ? mix3([150, 96, 176], [120, 92, 158], seg(t, 9.4, 10.5)) : [132, 104, 176], WHITE, home), O = [p.x, p.y - 0.4, p.z + 5];
        f.map(ctx, 'map', 1); f.grade(ctx, dim, on1 ? [{ x: O[0], y: O[1], z: O[2], r: 22, c: '#e45ac8', f: 0.75 * (1 - home) }] : [{ x: p.x, y: p.y, z: p.z, r: 10, c: '#ff8ad8', f: 0.45 }]);
        if (!on1) { const back = seg(t, 8.45, 9.4) > 0; if (back) this.back(f, ctx, t); f.you(ctx, { pose: this.me(t), amb: [0.66, 0.54, 0.86], lights: [this.lit(f, 1), { p: [p.x, p.y - 2, p.z + 6], c: [255, 70, 190], f: 1.5 * seg(t, 8.6, 9.3), r: 7 }] }); }
        else {
          // it goes out over the ground in corners, not circles
          f.world(ctx); if (w < 1) { add(ctx); ctx.save(); ctx.translate(p.x, BY(p.y, p.z)); ctx.scale(1, S); ctx.lineJoin = 'miter'; for (let j = 0; j < 4; j++) { const q = cl(w * 1.25 - j * 0.09); if (q <= 0 || q >= 1) continue; const r = 32 * E.outCubic(q), a = j * 0.35 + 0.5 * q; for (const [lw, al, c] of [[2.4, 0.2, '#ff2f9c'], [0.8, 0.5, '#d22bff'], [0.22, 0.95, '#ffe0f4']]) { ctx.strokeStyle = A.rgb(c, al * (1 - q)); ctx.lineWidth = lw * (1 - 0.5 * q); ctx.beginPath(); for (let i = 0; i < 3; i++) ctx.lineTo(cs(-PI / 2 + a + (i * TAU) / 3) * r, sn(-PI / 2 + a + (i * TAU) / 3) * r); ctx.closePath(); ctx.stroke(); } } ctx.restore(); norm(ctx); }
          f.worn1(ctx); const b = 1 - seg(t, 9.4, 9.75); if (b > 0) { f.world(ctx); f.glow(ctx, O[0], O[1], O[2], 17, '#ff3ab0', 0.85 * b * b); f.glow(ctx, O[0], O[1], O[2], 7, '#ffc8ec', 0.35 * b * b); }
          f.title(ctx, 10.1);
        }
        ctx.restore();
        if (!open) { f.px(ctx); this.stair(f, ctx, mid[0], mid[1], sc, a0, 1); }
      }
      f.say(ctx, 'this cannot happen', 1.3, 3.5); f.say(ctx, 'it is happening', 4.7, 6.9); f.say(ctx, 'it already happened', 7.6, 9.3);
    },
    // the endless stair, with its shadow on whatever's behind
    stair(f, ctx, x, y, sc, a, al) { const im = PX.triangle(f.st.J, f.q < 0.5 ? 440 : 760); ctx.save(); ctx.translate(x, y); ctx.rotate(TAU / 12 + a); ctx.globalAlpha = al; ctx.drawImage(im, -sc, -sc, sc * 2, sc * 2); ctx.restore(); ctx.globalAlpha = 1; },
    // it comes back in over your shoulders in three moves, and shuts behind you
    back(f, ctx, t) { const p = f.p, k = [8.62, 8.98, 9.28].reduce((a, x) => a + E.outCubic(seg(t, x - 0.1, x + 0.12)) / 3, 0), z = lerp(5.2, 1, k) * PX.half; f.world(ctx); const x = p.x, y = BY(p.y - 0.9, p.z + 5.2); for (const [d, a] of [[0.16, 0.22], [0.08, 0.35]]) this.stair(f, ctx, x, y, z * (1 + d * (1 - k) * 2), (1 - k) * TAU / 1 + d, a * (1 - k)); this.stair(f, ctx, x, y, z, (1 - k) * TAU, seg(t, 8.45, 8.6)); },
    lit: (f, k) => ({ p: [f.p.x - 3, f.p.y - 7, f.p.z + 9], c: [255, 130, 215], f: 1.1 * k, r: 14 }),
    // look up; a hand goes up
    me(t) { const up = sm(seg(t, 1.0, 2.3)) * (1 - sm(seg(t, 5.1, 5.7))), w = sm(seg(t, 4.1, 4.45)) * (1 - sm(seg(t, 4.95, 5.2))), again = sm(seg(t, 7.6, 8.1)) * (1 - seg(t, 8.8, 9.2)), br = seg(t, 9.1, 9.4); return { look: 0.72 * Math.max(up, again), lean: -0.14 * Math.max(up, again) - 0.14 * br, armR: 0.05 + 2.75 * w, armRside: -0.05 - (0.24 + 0.2 * sn(t * 11)) * w - 0.5 * br, armL: 0.05, armLside: 0.05 + 0.5 * br, dz: 0.4 * br }; },
    // the place, folded. Every wall is the same town, seen from the crease outward: small and slow
    // far off, full size under your feet
    folded(f, ctx, t, dusk) {
      const s = f.st, p = f.p, W = f.W, H = f.H, T = s.T, r0 = this.r0(f, t), vy = s.v[1] - r0, Z = s.v[2], three = sm(seg(t, 4.9, 5.7)), roll = this.roll(t), D0 = Math.hypot(W / 2, H / 2) + 40, near = r0 < H, down = H - s.v[1] + 14, rA = Math.max(0.018 * H, near ? 0 : r0 - s.v[1] - 14), rB = Math.max(near && t >= 4.9 ? D0 : 0, r0 + down), hw = near && t >= 4.9 ? D0 : W / 2 + 30;
      const q = f.q, K = (q < 0.5 ? 0.42 : q < 0.75 ? 0.6 : 0.8), cw = Math.ceil(hw * 2 * K), ch = Math.ceil((rB - rA) * K), c = s.w || (s.w = canvas(8, 8)); if (c.width < cw || c.height < ch) { c.width = Math.max(cw, c.width); c.height = Math.max(ch, c.height); s.pt = null; }
      const g = c.getContext('2d'), pt = s.pt || (s.pt = g.createPattern(T.c, 'repeat')); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.imageSmoothingQuality = 'low'; g.fillStyle = '#0c0420'; g.fillRect(0, 0, cw, ch);
      const N = near ? Math.ceil(ch / 2) : 24, rad = (j) => lerp(rA, rB, j / N), sx = (r) => (r < r0 ? Math.pow(r / r0, 0.86) : 1 + 0.4 * (r / r0 - 1)), sy = (r) => (r < r0 ? Math.pow(r / r0, 1.5) : 1 + 0.4 * (r / r0 - 1));
      // add up how much ground there is between the crease and your feet
      let Y = [0], tot = 0, y0 = 0; for (let j = 0; j < N; j++) { const a = rad(j), b = rad(j + 1); if (a < r0 && b >= r0) y0 = tot + (r0 - a) / sy((a + r0) / 2); tot += (b - a) / sy((a + b) / 2); Y.push(tot); }
      const u = T.u / Z, scroll = s.go * T.u; g.fillStyle = pt;
      for (let j = 0; j < N; j++) { const a = (rad(j) - rA) * K, b = (rad(j + 1) - rA) * K, v1 = T.y - scroll + (Y[j] - y0) * u, v2 = T.y - scroll + (Y[j + 1] - y0) * u, kx = (sx((rad(j) + rad(j + 1)) / 2) * K) / u, ky = (b - a) / (v2 - v1); g.setTransform(kx, 0, 0, ky, hw * K - T.x * kx, a - v1 * ky); g.fillRect(T.x - (hw * K) / kx, v1, (hw * K * 2) / kx, v2 - v1 + 0.8 / ky); }
      // far off it goes into the dark
      g.setTransform(1, 0, 0, 1, 0, 0); const fr = near ? cl(1.4 - r0 / H) : 0; if (fr > 0) { const e = g.createLinearGradient(0, 0, 0, (r0 - rA) * K * 0.95); e.addColorStop(0, `rgba(20,4,44,${fr})`); e.addColorStop(0.22, `rgba(34,8,70,${0.8 * fr})`); e.addColorStop(1, 'rgba(40,10,80,0)'); g.fillStyle = e; g.fillRect(0, 0, cw, ch); }
      // the walls: two, then three
      const b0 = lerp(-PI / 2, -PI / 3, three), b1 = lerp(PI / 2, PI / 3, three), b2 = lerp((3 * PI) / 2, PI, three), walls = near ? [[b0, b1], [b1, b2]] : [[b0, b1]]; if (three > 0.001) walls.push([b2, TAU + b0]);
      const L = Math.max(D0 * 4, rB * 1.2), dir = (a) => [-sn(a) * L, cs(a) * L], ang = ([a, b]) => (a + b) / 2;
      f.px(ctx); ctx.fillStyle = '#0c0420'; ctx.fillRect(0, 0, W, H);
      const place = (w, fn) => { ctx.save(); f.px(ctx); ctx.translate(W / 2, vy); ctx.rotate(roll + ang(w)); fn(); ctx.restore(); };
      for (const w of walls) { const h = (w[1] - w[0]) / 2; if (h < 0.01) continue; place(w, () => { ctx.beginPath(); ctx.moveTo(0, -0.6); if (h > 1.5) { ctx.moveTo(-L, -0.6); ctx.lineTo(L, -0.6); ctx.lineTo(L, L); ctx.lineTo(-L, L); } else { ctx.lineTo(...dir(-h - 0.002)); ctx.lineTo(...dir(h + 0.002)); } ctx.closePath(); ctx.clip(); ctx.drawImage(c, 0, 0, cw, ch, -hw, rA, hw * 2, rB - rA); }); }
      const tu = seg(t, 1, 2.4), at = (w, r) => { const a = roll + ang(w); return [W / 2 - sn(a) * r, vy + cs(a) * r]; };
      f.grade(ctx, mix3(dusk, [104, 78, 158], tu), walls.map((w) => { const q = at(w, r0), z = spot(q[0], q[1]); return { x: z.x, y: z.y, z: 0, r: 9, c: '#ff7ad0', f: 0.42 }; }));
      // the creases: light, and blocks of it climbing toward you with no end
      const ce = near ? cl(1.5 - (r0 / H) * 1.9) : 0;
      if (ce > 0) {
        f.px(ctx); ctx.save(); ctx.translate(W / 2, vy); ctx.rotate(roll); add(ctx); const edges = three > 0.001 ? [b0, b1, b2] : [b0, b1], COL = ['#ff2f9c', '#6a4aff', '#1fb8ff'];
        edges.forEach((a, i) => {
          ctx.save(); ctx.rotate(a + PI / 2); const lg = ctx.createLinearGradient(0, 0, D0, 0); lg.addColorStop(0, A.rgb('#ffffff', 0.9 * ce)); lg.addColorStop(0.2, A.rgb(COL[i], 0.75 * ce)); lg.addColorStop(1, A.rgb(COL[i], 0.12 * ce)); ctx.fillStyle = lg; for (const [w0, al] of [[0.05, 0.28], [0.016, 0.6], [0.004, 1]]) { ctx.globalAlpha = al; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(D0 * 1.2, -D0 * w0); ctx.lineTo(D0 * 1.2, D0 * w0); ctx.closePath(); ctx.fill(); }
          const n = q < 0.5 ? 12 : 20; for (let j = 0; j < n; j++) { const u0 = (((j / n + t * 0.22 * (0.4 + three)) % 1) + 1) % 1, r = 0.02 * H * Math.exp(u0 * Math.log((D0 * 1.15) / (0.02 * H))), z = r * 0.075; ctx.globalAlpha = ce * cl(u0 * 6); ctx.save(); ctx.translate(r, 0); ctx.rotate(PI / 2); ctx.drawImage(V.tex('cubelet', COL[(i + (j % 2)) % 3]), -z, -z, z * 2, z * 2); ctx.restore(); }
          ctx.restore();
        });
        const gl = H * 0.2 * ce; ctx.globalAlpha = 0.9 * ce; ctx.drawImage(A.glowSprite('#d23aff'), -gl, -gl, gl * 2, gl * 2); ctx.globalAlpha = 0.8 * ce; ctx.drawImage(A.glowSprite('#ffd0f4', 1), -gl * 0.3, -gl * 0.3, gl * 0.6, gl * 0.6); ctx.restore(); norm(ctx);
      }
      // you, on every one of them. The one overhead is a little ahead
      const wk = seg(t, 5.3, 5.8); walls.forEach((w, i) => { if (w[1] - w[0] < 0.6) return; place(w, () => {
        ctx.translate(0, r0); ctx.scale(Z, Z); ctx.translate(-p.x, -BY(p.y, p.z)); const T0 = t + (i === 1 ? 0.75 : i === 2 ? 1.4 : 0); A.Char.shadow(ctx, p.x, p.y - (p.z * C) / S, 1.5, 0.4);
        R.drawList(ctx, f.faces({ yaw: i ? -SOUTH : f.yaw, pose: this.me(t < 5.2 ? T0 : t), walk: (t - 5.3) * 10 + i * 2, walkAmt: 0.85 * wk, amb: [0.56, 0.46, 0.8], lights: [this.lit(f, 1), { p: [p.x, p.y - 9, p.z + 3], c: [190, 90, 255], f: 0.9 * ce, r: 12 }] }), 1 / Z);
      }); });
    },
  };

  // =====================================================================
  // PRIMORDIAL — before the first light you are curled up in the dark, inside of something. Your heart
  // beats, and by the light of it you can see the wall: it goes all the way round. The first star
  // comes out of your chest and goes up; what lives, wakes; and there isn't room any more. You put out
  // your hands. The wall cracks, and lets in the morning, and the pieces of it go past you.
  // =====================================================================
  const PH = ['#ff3a8a', '#ff8a2a', '#ffd04a', '#4ad0ff', '#7a5aff', '#e04aff'], BEATS = [1.55, 2.6, 3.6, 4.5, 5.3, 6.05, 6.75, 7.35, 7.85, 8.25, 8.55];
  const beat = (t) => { let v = 0; for (const b of BEATS) v += hump(t, b + 0.07, 0.1) + 0.7 * hump(t, b + 0.3, 0.12); return v; };
  FILMS.primordial = {
    dur: 13.4, climax: 9.0, warm: 1.05, feet: 0.835,
    cues: BEATS.map((b) => [b, 'heartbeat']).concat([[4.25, 'shimmer'], [6.05, 'spike'], [6.75, 'spike'], [7.35, 'spike'], [7.85, 'rip'], [8.3, 'swell'], [9.0, 'slam'], [9.1, 'bless']]),
    start(f) { f.grab('map', f.wide); const s = f.st; s.J = { q: f.q, t: 0, st: { E: [0, 0, 0], calm: 1, beat: 0 } }; s.star = [f.p.x, f.p.y + 0.6, f.p.z + 3.2]; s.on = 0; s.pour = 0; },
    step(f, dt, t) {
      const s = f.st, p = f.p; if (t > 0.6 && !s.wall) this.wall(f); f.yaw = turn(f.yaw, SOUTH, Math.min(1, dt * 5)); s.J.t += dt; s.b = beat(t);
      if (t > 5.9 && t < 9) f.shake = Math.max(f.shake, 0.1 * seg(t, 5.9, 8.4) + 0.5 * s.b * seg(t, 5.8, 7)); const u = sm(seg(t, 4.25, 5.5)); s.star = [p.x + 0.9 * sn(PI * u) * 1.4, p.y + 0.6 - 0.2 * u, p.z + 3 + 5.6 * u]; s.on = seg(t, 4.2, 4.5); s.pour = t > 5.4 && t < 9 ? 1 : 0; if (!s.fx) this.life(f);
      if (t >= 9 && !f.worn) { f.wear(); f.shake = 1.9; }
    },
    cam(f, t) {
      const p = f.p, b = f.base, near = on(p.x, p.y, p.z + 3, b * 3.1), mid = on(p.x, p.y, p.z + 4.6, b * 1.9), e = Object.assign({}, f.end0, { zoom: f.end0.zoom * (1 + 0.05 * seg(t, 10, 12.8)) });
      let c = mixCam(f.from, near, sm(seg(t, 0, 1.5))); c = mixCam(c, mid, sm(seg(t, 3.9, 5.7))); c.zoom *= 1 - 0.07 * seg(t, 6, 9); return mixCam(mixCam(c, e, E.outQuart(seg(t, 9, 10.1))), f.home, f.going());
    },
    // the inside of the shell, painted once: facets with a sky on them, warm to one side, cold to the other
    wall(f) {
      const s = f.st, W = f.W, H = f.H, K = f.q < 0.5 ? 0.6 : Math.min(1.25, R.dpr), D = Math.hypot(W, H) / 2, c = canvas(W * 1.12 * K, H * 1.12 * K), g = c.getContext('2d'), cx = c.width / 2, cy = c.height * 0.46, NR = 8, NS = 26;
      const rr = [0.05, 0.13, 0.23, 0.36, 0.52, 0.72, 0.95, 1.2, 1.5], P = []; for (let i = 0; i <= NR; i++) { P.push([]); for (let j = 0; j < NS; j++) { const a = ((j + (i % 2) * 0.5 + (hs(i * 7.1 + j * 3.7) - 0.5) * 0.5) / NS) * TAU, r = rr[i] * (1 + (hs(i * 3.3 + j * 5.9) - 0.5) * 0.2) * D * 1.02; P[i].push([cs(a) * r * 1.06, sn(a) * r * 0.94]); } }
      const WARM = [[0, '#0d0628'], [0.3, '#34106e'], [0.52, '#a01c8c'], [0.7, '#ff4f7a'], [0.86, '#ffb45c'], [1, '#fff3d0']], COLD = [[0, '#070b2e'], [0.35, '#123a96'], [0.6, '#1c8ed8'], [0.82, '#5cf0e0'], [1, '#f0fffa']];
      const ramp = (L, u) => { let i = 0; while (i < L.length - 2 && u > L[i + 1][0]) i++; return A.mix(L[i][1], L[i + 1][1], cl((u - L[i][0]) / (L[i + 1][0] - L[i][0]))); };
      g.translate(cx, cy); g.scale(K, K); g.fillStyle = '#0a0420'; g.fillRect(-W, -H, W * 2, H * 2); g.lineJoin = 'round'; const T = [];
      for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const a = P[i][j], b = P[i][(j + 1) % NS], d = P[i + 1][j], e = P[i + 1][(j + 1) % NS]; T.push(i % 2 ? [a, b, e, i, j] : [a, b, d, i, j], i % 2 ? [a, e, d, i, j] : [b, e, d, i, j]); }
      for (const q of T) {
        const x = (q[0][0] + q[1][0] + q[2][0]) / 3, y = (q[0][1] + q[1][1] + q[2][1]) / 3, r = Math.hypot(x, y) / D, w = SF.fbm(x / D * 2.2 + 5, y / D * 2.2 + 2, 3, 2) * 1.6, v = cl((SF.fbm(x / D * 2.1 + w, y / D * 2.1 - w, 7, 4) - 0.27) * 2.5), m = cl((SF.fbm(x / D * 1.6 + 9, y / D * 1.6, 2, 2) - 0.5) * 5 + (x / D) * 0.9 + 0.16), li = 0.62 + 0.5 * hs(q[0][0] * 1.3 + q[2][1] * 0.7) + 0.22 * (y / D) - 0.12 * r, col = A.mix(ramp(WARM, v * 0.86), ramp(COLD, v * 0.86), m);
        g.beginPath(); g.moveTo(...q[0]); g.lineTo(...q[1]); g.lineTo(...q[2]); g.closePath(); g.fillStyle = A.rgb(col.map((z) => Math.min(255, z * li))); g.fill(); g.strokeStyle = A.rgb(col.map((z) => Math.min(255, z * li * 0.55))); g.lineWidth = 1.2; g.stroke();
      }
      // clouds over it, and stars in it
      g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = (0.3 + 0.7 * hs(i * 4.1)) * D, z = D * (0.4 + 0.35 * hs(i * 2.2)); g.globalAlpha = 0.34; g.drawImage(V.tex('nebula', cs(a) > 0 ? ['#2a7ae0', '#28c0d0'][i % 2] : ['#d02a7a', '#ff7a3a'][i % 2], i % 3), cs(a) * r - z, sn(a) * r - z, z * 2, z * 2); }
      for (let i = 0; i < 260; i++) { const a = hs(i * 1.1) * TAU, r = Math.sqrt(hs(i * 2.3)) * D * 1.1, z = i % 13 ? 1 + 1.4 * hs(i * 5.7) : 7 + 9 * hs(i * 3.1); g.globalAlpha = 0.9; if (i % 13) { g.fillStyle = i % 3 ? '#ffffff' : '#ffd8c0'; g.fillRect(cs(a) * r, sn(a) * r, z, z); } else g.drawImage(V.tex('star8', i % 2 ? '#ffffff' : '#ffd0e8'), cs(a) * r - z, sn(a) * r - z, z * 2, z * 2); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      s.wall = { c, K, cx, cy, P, NR, NS, D };
      // cracks go from corner to corner of it, and start where you'll put your hands
      const L = (s.cr = []); const walk = (i, j, di, n, at) => { const q = [P[i][j]]; for (let k = 0; k < n; k++) { const h = hs(i * 5.3 + j * 9.1 + k * 3.3); if (h < 0.62) i += di; else j = (j + (h < 0.81 ? 1 : NS - 1)) % NS; if (i < 0 || i > NR) break; const o = q[q.length - 1], e = P[i][j]; q.push([(o[0] + e[0]) / 2 + (hs(o[0] + k) - 0.5) * D * 0.03, (o[1] + e[1]) / 2 + (hs(e[1] + k) - 0.5) * D * 0.03], e); } if (q.length > 2) L.push({ q, at, w: 0.6 + 0.7 * hs(at * 7 + j) }); };
      BEATS.slice(5).forEach((b, k) => { for (let i = 0; i < 3 + k * 2; i++) { const side = i % 2 ? 0 : NS / 2, j = Math.round(side + (hs(k * 4.1 + i * 2.7) - 0.5) * (6 + k * 3) + NS) % NS; walk(2 + ((k + i) % 3), j, 1, 6 + 2 * k, b); if (k > 1) walk(2, j, -1, 2, b + 0.1); } });
      // the pieces it comes apart into, cut out ready: outlines between the same corners
      s.bits = []; for (let i = 0; i < NR; i += 2) for (let j = 0; j < NS; j += i < 2 ? 4 : i < 4 ? 3 : 2) {
        const st = i < 2 ? 4 : i < 4 ? 3 : 2, J = (k) => (k + NS) % NS, top = Math.min(NR, i + 2), Q = []; for (let k = 0; k <= st; k++) Q.push(P[i][J(j + k)]); Q.push(P[i + 1][J(j + st)]); for (let k = st; k >= 0; k--) Q.push(P[top][J(j + k)]); Q.push(P[i + 1][J(j)]);
        const x0 = Math.min(...Q.map((v) => v[0])), y0 = Math.min(...Q.map((v) => v[1])), x1 = Math.max(...Q.map((v) => v[0])), y1 = Math.max(...Q.map((v) => v[1])); if (x0 > W * 0.56 || x1 < -W * 0.56 || y0 > H * 0.62 || y1 < -H * 0.62) continue; const X0 = Math.max(x0, -W * 0.56), Y0 = Math.max(y0, -H * 0.515), X1 = Math.min(x1, W * 0.56), Y1 = Math.min(y1, H * 0.6), im = canvas((X1 - X0) * K, (Y1 - Y0) * K), h = im.getContext('2d');
        h.setTransform(K, 0, 0, K, -X0 * K, -Y0 * K); h.beginPath(); Q.forEach((v) => h.lineTo(v[0], v[1])); h.closePath(); h.clip(); h.setTransform(1, 0, 0, 1, 0, 0); h.drawImage(c, -(X0 * K + cx), -(Y0 * K + cy)); const mx = (X0 + X1) / 2, my = (Y0 + Y1) / 2;
        s.bits.push({ im, Q: Q.map((v) => [v[0] - mx, v[1] - my]), x: X0 - mx, y: Y0 - my, w: X1 - X0, h: Y1 - Y0, mx, my, d: Math.hypot(mx, my) / D, n: hs(i * 9.1 + j * 2.3) });
      }
    },
    // what there will be
    life(f) {
      const s = f.st, at = () => s.star, on1 = () => s.on * (f.t < 9 ? 1 : 0), pour = () => s.pour, TX = ['swimmer', 'cell', 'star8', 'filmbubble'];
      const orbit = (i) => (I, h) => { const w = f.t * (0.9 + 0.1 * i) + (i / 5) * TAU, r = 2.6 + 0.9 * i; return [h.x + cs(w) * r, h.y + sn(w) * r * 0.8, h.z + 3.6 + 2.6 * sn(w * 0.7 + i * 2)]; };
      s.fx = f.fx([
        { kind: 'glow', at, tex: 'soft', r: 5, color: '#ff8a5a', alpha: 0.42, when: on1 },
        ...[0, 1, 2, 3, 4].map((i) => ({ kind: 'trail', ribbon: 1, at: orbit(i), time: 0.95, width: [0.34, 0.26, 0.08, 0], color: [A.toHex(A.mix(PH[i], '#ffffff', 0.5)), PH[i], PH[(i + 4) % 6]], alpha: [0.95, 0.6, 0], when: pour })),
        { at, shape: { k: 'sphere', r: 0.6 }, rate: 46, life: [1.1, 1.9], speed: [4, 8.5], dir: 'up', spread: 0.75, acc: [0, 0, -9], tex: 'spark', size: [0.16, 0.34, 0.05], sj: [0.5, 1.6], alpha: [0, 1, 0.9, 0], pick: PH, when: pour },
        ...TX.map((tex, i) => ({ at, shape: { k: 'sphere', r: 0.5 }, rate: [13, 6, 9, 4][i], life: [1.4, 2.4], speed: [3, 6.5], dir: 'up', spread: 0.9, acc: [0, 0, -5.5], tex, size: [0.2, [0.5, 0.42, 0.4, 0.5][i], 0.3], sj: [0.6, 1.5], alpha: [0, 1, 1, 0], pick: PH, when: pour, rot: i ? [0, TAU] : undefined })),
      ]);
      s.chips = f.fx([{ at: () => [f.p.x, f.p.y, f.p.z + 4], shape: { k: 'sphere', r: 3 }, rate: 220, life: [0.9, 1.9], speed: [9, 24], dir: 'out', spread: 0.3, acc: [0, 0, -16], add: 0, tex: 'pane', size: [0.5, 0.42, 0.3], sj: [0.4, 1.7], alpha: [1, 1, 0], pick: ['#2a1460', '#5a1a7a', '#15347e', '#8a2a78'], rot: [0, TAU], spin: [-7, 7], when: () => (f.t > 9 && f.t < 9.16 ? 1 : 0) }]);
    },
    draw(f, ctx, t) {
      const s = f.st, p = f.p, W = f.W, H = f.H, home = f.going(), w = s.wall, b = s.b || 0, dark = sm(seg(t, 0.15, 1.1)), heart = R.toScreen(p.x, p.y, p.z + 2.9), after = t >= 9;
      const bust = seg(t, 8.3, 9), fly = t - 9; // it strains, then goes
      if (t < 1.15 || !w || t > 7.8) {
        f.map(ctx, 'first', t < 1.15 ? 1 : 0); f.map(ctx, 'map', f.pl.map ? (t < 0.5 ? seg(t, 0, 0.5) : 1) : 0);
        if (t < 1.2) f.grade(ctx, mix3(WHITE, [5, 3, 14], dark), []);
        else {
          // morning: it comes up in one colour after another, wherever something lands
          const G = [{ x: p.x, y: p.y, z: p.z + 3, r: 24, c: '#ffb48a', f: (after ? 0.75 : 0.9) * (1 - home) }], base = after ? mix3(mix3([255, 226, 214], [86, 70, 128], sm(seg(t, 9.05, 9.8))), WHITE, home) : [255, 222, 206];
          if (after) for (let i = 0; i < 16; i++) { const q = this.drop(f, i), k = seg(t, q[2], q[2] + 0.25) * (1 - 0.35 * seg(t, q[2] + 0.4, q[2] + 1.6)); if (k > 0) G.push({ x: q[0], y: q[1], z: 0, flat: 1, r: 7 + 5 * E.outCubic(seg(t, q[2], q[2] + 0.9)), c: PH[i % 6], f: 0.85 * k * (1 - home) }); }
          f.grade(ctx, base, G);
        }
      }
      if (after) return this.born(f, ctx, t, home);
      if (t >= 1.05 && w) {
        // inside. You can see as far as your heart lights it
        f.px(ctx); const br = 1.02 + 0.05 * seg(t, 1, 9) + 0.015 * b, cx = W / 2 + sn(t * 0.35) * W * 0.012, cy = H * 0.5 - H * 1.12 * 0.04, lit = t < 4.2 ? 0 : 1;
        if (bust <= 0) { ctx.save(); ctx.translate(cx, cy); ctx.scale(br, br); ctx.drawImage(w.c, -w.cx / w.K, -w.cy / w.K, w.c.width / w.K, w.c.height / w.K); ctx.restore(); }
        else {
          // light behind it, then the pieces of it standing apart
          const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, w.D); g.addColorStop(0, 'rgba(255,236,206,0.95)'); g.addColorStop(1, 'rgba(255,170,120,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(cx, cy); ctx.scale(br, br); for (const q of s.bits) this.bit(ctx, q, E.inQuad(bust) * 0.1 + 0.012 * b, bust * 0.05 * (q.n - 0.5) * 2, 0.4); ctx.restore();
        }
        const pt = spot(heart[0], heart[1]), star = s.star, sk = s.on; f.world(ctx);
        f.grade(ctx, mix3([4, 2, 12], [118, 92, 158], sm(seg(t, 4.3, 6.4))).map((v) => v + 60 * bust), [{ x: pt.x, y: pt.y, z: 0, r: (H * 0.62) / R.cam.zoom, c: '#ff8a6a', f: (1 - seg(t, 4.6, 5.4)) * (0.1 + 0.95 * Math.min(1, b)) * seg(t, 1.2, 1.6) }, { x: star[0], y: star[1], z: star[2], r: (H * (0.55 + 0.5 * sm(seg(t, 4.4, 6)))) / R.cam.zoom, c: '#ffc49a', f: sk * (0.95 + 0.35 * b) }]);
        this.cracks(f, ctx, t, cx, cy, br, bust, b);
        // small lives, some of them very close
        this.drift(f, ctx, t, false);
        const J = s.J; J.st.beat = Math.min(1, b); J.st.calm = 1; if (sk > 0) { const k = 0.45 + 0.95 * sm(seg(t, 4.3, 5.8)); J.st.E = [star[0], star[1] + 0.2, star[2] - 2.9]; f.world(ctx); ctx.save(); const y = BY(star[1], star[2]); ctx.translate(star[0], y); ctx.scale(k, k); ctx.translate(-star[0], -y); ctx.globalAlpha = sk; PX0.star(ctx, J, f.host, 'back'); ctx.restore(); norm(ctx); }
        f.drawFx(ctx, s.fx);
        this.me(f, ctx, t, b, star, sk, bust);
        this.drift(f, ctx, t, true);
        if (t < 1.4) f.fill(ctx, '#05030e', 1 - seg(t, 1.05, 1.4));
      } else if (f.n > 2 && t < 1.15) f.you(ctx, { pose: { look: -0.2 * dark, lean: 0.2 * dark }, amb: mix3([1, 1, 1], [0.03, 0.02, 0.06], dark) });
      f.say(ctx, 'before the first light', 1.3, 3.7); f.say(ctx, 'the void dreams', 4.3, 6.3); f.say(ctx, 'of you', 6.8, 8.7);
    },
    // one piece of the wall: k how far it has gone out toward you, turned, and how much of its edge shows
    bit(ctx, q, k, rot, edge) { const z = 1 / Math.max(0.12, 1 - k), x = q.mx * (1 + k * 0.9), y = q.my * (1 + k * 0.9); ctx.save(); ctx.translate(x * (0.4 + 0.6 * z), y * (0.4 + 0.6 * z)); ctx.scale(z, z * (1 - 0.35 * Math.min(1, k) * Math.abs(sn(q.n * 9)))); ctx.rotate(rot); const path = (d) => { ctx.beginPath(); for (const v of q.Q) ctx.lineTo(v[0] + d * q.mx * 0.05, v[1] + d * q.my * 0.05 + d * 5); ctx.closePath(); }; if (edge > 0) { path(1); ctx.fillStyle = '#ffc890'; ctx.fill(); path(0.75); ctx.fillStyle = '#7a2a4a'; ctx.fill(); path(0.45); ctx.fillStyle = '#1c0b34'; ctx.fill(); } ctx.drawImage(q.im, q.x, q.y, q.w, q.h); ctx.restore(); },
    cracks(f, ctx, t, cx, cy, br, bust, b) {
      const s = f.st, w = s.wall; if (t < BEATS[5]) return; f.px(ctx); ctx.save(); ctx.translate(cx, cy); ctx.scale(br, br); add(ctx); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // the morning, through the gaps
      if (f.q > 0.4) for (const [i, q] of s.cr.entries()) { const k = E.outCubic(seg(t, q.at + 0.1, q.at + 0.6)) * (1 - bust); if (k <= 0 || i % 2) continue; const m = q.q[q.q.length >> 1], e = q.q[Math.min(q.q.length - 1, (q.q.length >> 1) + 2)], a = 0.2 * k * (0.7 + 0.3 * sn(t * 3 + i)), h = 0.34; const g = ctx.createLinearGradient(m[0], m[1], m[0] * h, m[1] * h); g.addColorStop(0, `rgba(255,222,170,${a})`); g.addColorStop(1, 'rgba(255,170,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(...m); ctx.lineTo(...e); ctx.lineTo(e[0] * h * 1.4, e[1] * h * 1.4); ctx.lineTo(m[0] * h * 0.7, m[1] * h * 0.7); ctx.closePath(); ctx.fill(); }
      for (const [lw, a, c] of [[13, 0.16, '#ff7a5a'], [5, 0.4, '#ffb070'], [1.8, 1, '#fff4dc']]) { ctx.strokeStyle = A.rgb(c, a * (0.75 + 0.35 * b) * (1 - bust * 0.6)); ctx.beginPath(); for (const q of s.cr) { const k = E.outCubic(seg(t, q.at, q.at + 0.45)), n = (q.q.length - 1) * k; if (k <= 0) continue; ctx.moveTo(...q.q[0]); for (let i = 1; i <= Math.ceil(n); i++) { const u = Math.min(1, n - i + 1), o = q.q[i - 1], e = q.q[i]; ctx.lineTo(lerp(o[0], e[0], u), lerp(o[1], e[1], u)); } } ctx.lineWidth = lw * (f.H / 720) * (0.5 + 0.7 * seg(t, 6, 8.4)); ctx.stroke(); }
      ctx.restore(); norm(ctx);
    },
    // things that float by, near and far
    drift(f, ctx, t, near) {
      const W = f.W, H = f.H, al = sm(seg(t, 1.5, 3)) * (1 - seg(t, 8.4, 9)), wake = 0.25 + 0.75 * seg(t, 4.3, 5.6), n = near ? 6 : f.q < 0.5 ? 14 : 30; f.px(ctx); add(ctx);
      for (let i = 0; i < n; i++) { const sd = i * 3.7 + (near ? 90 : 0), z = near ? 0.24 + 0.2 * hs(sd) : 0.7 + 1.6 * hs(sd), u = (hs(sd * 1.3) + (t * (0.012 + 0.02 * hs(sd * 2.1))) / z) % 1, x = W * (-0.15 + 1.3 * u), y = H * (hs(sd * 1.7) + 0.05 * sn(t * 0.7 + sd)), r = (H * (0.026 + 0.03 * hs(sd * 2.9))) / z, tx = ['cell', 'filmbubble', 'marble', 'swimmer', 'cell'][i % 5]; if (near && Math.abs(x - W / 2) < W * 0.16) continue; ctx.globalAlpha = al * wake * (near ? 0.2 : 0.75 / Math.max(1, z * 0.9)); ctx.save(); ctx.translate(x, y); ctx.rotate(tx === 'swimmer' ? sn(t * 0.8 + sd) * 0.5 : t * 0.15 + sd); const im = V.tex(tx, PH[i % 6], i % 3); ctx.drawImage(im, -r, -r, r * 2, r * 2); ctx.restore(); } norm(ctx);
    },
    // curled up; then not
    me(f, ctx, t, b, star, sk, bust) {
      const p = f.p, op = sm(seg(t, 4.4, 5.9)), push = sm(seg(t, 5.9, 6.7)), curl = 1 - op, sh = 0.05 * push * sn(t * 37) * seg(t, 6.6, 8), fl = 0.9 + 0.22 * sn(t * 1.3);
      const pose = { dz: fl + 0.7 * push * 0.4, look: -0.75 * curl + 0.55 * op, lean: 0.55 * curl - 0.18 * op, legL: 1.45 * curl + 0.2 * op, legR: 1.35 * curl - 0.15 * op, armL: 1.15 * curl + 0.5 * op * (1 - push) + 0.25 * push, armR: 1.15 * curl + 0.5 * op * (1 - push) + 0.25 * push, armLside: -0.34 * curl + 0.5 * op * (1 - push) + (1.5 + sh) * push, armRside: 0.34 * curl - 0.5 * op * (1 - push) - (1.5 - sh) * push, roll: 0.06 * sn(t * 0.9) * curl, legLside: 0.22 * push, legRside: -0.22 * push };
      const dawn = seg(t, 6, 8.6), am = mix3([0.1, 0.07, 0.17], [0.34, 0.26, 0.44], op).map((v) => v + 0.35 * dawn * dawn);
      f.you(ctx, { yaw: f.yaw, shadow: 0, pose, amb: am, lights: [{ p: [p.x, p.y + 1.7, p.z + 2.4 + fl], c: [255, 130, 100], f: (1 - sk) * (0.25 + 1.9 * b), r: 3.6 }, { p: [star[0], star[1] + 0.5, star[2] + 0.4], c: [255, 206, 160], f: 1.8 * sk * (1 + 0.25 * b), r: 7 }, { p: [p.x - 9, p.y + 3, p.z + 4], c: [255, 110, 160], f: 0.36 + 0.3 * op, r: 12 }, { p: [p.x + 9, p.y + 3, p.z + 4], c: [90, 190, 255], f: 0.36 + 0.3 * op, r: 12 }] });
      if (sk < 1) { f.world(ctx); const y = p.y + 0.6, z = p.z + 2.3 + fl; f.glow(ctx, p.x, y, z, 1.2 + 1.6 * b, '#ff6a4a', (0.22 + 0.75 * b) * (1 - sk) * seg(t, 1.2, 1.7)); f.glow(ctx, p.x, y, z, 0.55 + 0.5 * b, '#ffd8b0', (0.2 + 0.7 * b) * (1 - sk) * seg(t, 1.2, 1.7)); }
    },
    // where each thing comes down, and when
    drop: (f, i) => { const a = (i / 16) * TAU * 2.4 + hs(i * 3.1), r = 8 + 17 * hs(i * 5.7 + 1); return [f.p.x + cs(a) * r * 1.15, f.p.y + sn(a) * r, 9.45 + 0.055 * i + 0.4 * hs(i * 1.9)]; },
    // out: you're wearing it, the pieces go by, and the first of everything lands
    born(f, ctx, t, home) {
      const s = f.st, p = f.p, W = f.W, H = f.H, w = s.wall, fly = t - 9; f.world(ctx); add(ctx); ctx.lineCap = 'round';
      const top = [p.x, p.y, p.z + 11];
      for (let i = 0; i < 16; i++) {
        const q = this.drop(f, i), t0 = 9.02 + 0.02 * i, u = cl((t - t0) / (q[2] - t0)), at = (v) => [lerp(top[0], q[0], v), BY(lerp(top[1], q[1], v), top[2] * (1 - v * v) + 9 * sn(PI * Math.min(1, v * 1.1)) * (1 - v))], tail = cl((t - q[2]) / 0.5);
        if (tail < 1) { const a0 = Math.max(tail, u - 0.5); let o = at(a0); for (let k = 1; k <= 9; k++) { const e = at(lerp(a0, u, k / 9)); ctx.strokeStyle = A.rgb(PH[i % 6], 0.5 * (k / 9)); ctx.lineWidth = 0.75 * (k / 9); ctx.beginPath(); ctx.moveTo(...o); ctx.lineTo(...e); ctx.stroke(); ctx.strokeStyle = `rgba(255,250,240,${0.9 * (k / 9)})`; ctx.lineWidth = 0.2 * (k / 9); ctx.stroke(); o = e; } if (u < 1) { ctx.globalAlpha = 1; ctx.drawImage(V.tex('star8', PH[i % 6]), o[0] - 1.1, o[1] - 1.1, 2.2, 2.2); } }
        const g = cl((t - q[2]) / 0.9); if (g > 0 && g < 1) { ctx.save(); ctx.translate(q[0], BY(q[1], 0)); ctx.scale(1, S); ctx.globalAlpha = (1 - g) * 0.9; const r = 0.8 + 4.4 * E.outCubic(g); ctx.drawImage(V.tex('ripple', PH[i % 6], i % 2), -r, -r, r * 2, r * 2); ctx.restore(); }
      }
      norm(ctx); f.worn1(ctx); f.drawFx(ctx, s.chips);
      if (fly < 1.1 && w) { f.px(ctx); ctx.save(); ctx.translate(W / 2, H * 0.455); for (const q of s.bits) { const k = 0.1 + 0.9 * Math.pow(cl((fly - 0.02 * q.n) / (0.62 + 0.3 * q.n)), 1.35) * 1.5; ctx.globalAlpha = cl((1.12 - k) * 6); if (ctx.globalAlpha > 0) this.bit(ctx, q, k, (q.n - 0.5) * (0.1 + 2.6 * k), 1); } ctx.restore(); ctx.globalAlpha = 1; }
      const b = 1 - seg(t, 9, 9.4); if (b > 0) { f.world(ctx); f.glow(ctx, p.x, p.y, p.z + 5, 20, '#ffb890', 0.7 * b * b); } f.title(ctx, 10.15);
    },
  };
  const PX0 = SIG.primordial.parts;

  // =====================================================================
  // ETERNITY — days go over faster and faster, and the ground under you runs out like sand. You go
  // with it: down through a great glass, out of all the nights still to come, past the numbers, to
  // the narrow place in the middle. There, once, everything stops. Then you're through, and it's gold,
  // and you come down on the heap of every day there has been.
  // =====================================================================
  const ET = SIG.eternity.parts;
  const DAY = [[0, [58, 62, 128]], [0.17, [66, 66, 140]], [0.27, [255, 176, 150]], [0.36, [255, 242, 220]], [0.5, [255, 255, 250]], [0.64, [255, 236, 206]], [0.74, [255, 150, 92]], [0.84, [96, 76, 150]], [1, [58, 62, 128]]];
  const dayAt = (d) => { const u = ((d % 1) + 1) % 1; let i = 0; while (u > DAY[i + 1][0]) i++; return mix3(DAY[i][1], DAY[i + 1][1], (u - DAY[i][0]) / (DAY[i + 1][0] - DAY[i][0])); };
  FILMS.eternity = {
    dur: 13.4, climax: 9.3, warm: 0.75, feet: 0.75,
    cues: [[0.5, 'tick', 0], [1.0, 'tick', 2], [1.45, 'tick', 0], [1.85, 'tick', 2], [2.2, 'tick', 0], [2.5, 'tick', 3], [2.75, 'tick', 0], [2.95, 'tick', 3], [3.1, 'whoosh', 1], [3.6, 'swell'], [4.6, 'whoosh', 1.2], [6.05, 'snuff', 0], [6.35, 'heartbeat'], [6.9, 'slam'], [7.1, 'whoosh', 0.9], [8.35, 'boom'], [8.8, 'swell'], [9.35, 'bless']].concat([...Array(12)].map((_, i) => [10.15 + i * 0.1, 'tick', i])),
    start(f) { f.grab('map', f.wide); const s = f.st, w = f.wide, hw = f.W / 2 / w.zoom, hh = f.H / 2 / w.zoom / S; s.d = 0.5; s.L = (A.Rifts && A.Rifts.inside ? [] : A.World.lights).filter((l) => Math.abs(l.x - w.x) < hw + 3 && Math.abs(l.y - w.y) < hh + 3).slice(0, 26); s.y = 0; s.v = 0; s.run = 1; },
    step(f, dt, t) {
      const s = f.st; if (t < 9.6) f.yaw = turn(f.yaw, SOUTH, Math.min(1, dt * 5));
      // the clock: it runs away, stands still, and is let go again
      s.run = t < 6 ? 1 : t < 6.9 ? 1 - E.outExpo(seg(t, 5.9, 6.12)) : 1;
      s.d += dt * s.run * (t < 3.7 ? 0.42 + 2.2 * Math.pow(seg(t, 0.4, 3.6), 1.6) : t < 6 ? 2 : t < 9.3 ? 1.3 : 0);
      s.g = (s.g || 0) + dt * s.run; const y = t < 6.9 ? (this.NK - 0.2) * (1 - Math.pow(1 - seg(t, 3.6, 5.98), 1.6)) + 0.2 * seg(t, 6, 6.9) : this.NK + 14.2 * Math.pow(seg(t, 6.9, 8.35), 1.25); s.v = (y - s.y) / dt; s.y = y;
      if (t > 1.9 && t < 3.6) f.shake = Math.max(f.shake, 0.18 * seg(t, 1.9, 3.2)); if (t >= 8.35 && !s.hit) { s.hit = 1; f.shake = 1.3; }
      if (t >= 9.3 && !f.worn) { f.wear(); f.inst.st.lt = 0.2; f.shake = 0.8; }
    },
    cam(f, t) { const p = f.p, b = f.base, a = on(p.x, p.y, p.z + 1.6, b * 1.35), c = on(p.x, p.y, p.z + 0.6, b * 2.4), e = Object.assign({}, f.end0, { zoom: f.end0.zoom * (1 + 0.05 * seg(t, 10, 13)) }); if (t < 9.3) return mixCam(mixCam(f.from, a, sm(seg(t, 0, 1.6))), c, E.inCubic(seg(t, 2.6, 3.7))); return mixCam(mixCam(a, e, E.outCubic(seg(t, 9.3, 10.5))), f.home, f.going()); },
    draw(f, ctx, t) {
      const s = f.st; if (t < 3.72 || t >= 9.3) this.town(f, ctx, t); else this.glass(f, ctx, t);
      // from one into the other: a wall of sand goes across
      const u = seg(t, 8.85, 9.75); if (u > 0 && u < 1) this.wipe(f, ctx, t, u); if (t >= 9.3) f.title(ctx, 10.35);
      if (t > 3.4 && t < 4) f.fill(ctx, '#1b1a4a', t < 3.72 ? seg(t, 3.5, 3.72) : 1 - seg(t, 3.72, 4));
      f.say(ctx, 'tick', 0.6, 2); f.say(ctx, 'tock', 2.15, 3.5); f.say(ctx, 'forever', 6.15, 8);
    },
    town(f, ctx, t) {
      const s = f.st, p = f.p, home = f.going(), after = t >= 9.3, d = s.d, night = after ? 0 : cl(1.3 - dayAt(d)[1] / 130), sink = after ? 0 : sm(seg(t, 1.8, 3.7)), k0 = sm(seg(t, 0.1, 0.7));
      f.map(ctx, 'first', after ? 0 : 1); f.map(ctx, 'map', f.pl.map ? (after ? 1 : seg(t, 0, 0.5)) : 0); f.world(ctx);
      if (sink > 0) this.drain(f, ctx, t, sink, 0);
      // one last sweep of a day after the climax, and it stops at evening
      const col = after ? mix3(mix3([255, 190, 150], [96, 78, 116], sm(seg(t, 9.8, 10.7))), WHITE, home) : mix3(WHITE, dayAt(d), k0), G = after ? [{ x: p.x, y: p.y, z: p.z + 3, r: 23, c: '#ffb060', f: 0.8 * seg(t, 9.7, 10.4) * (1 - home) }, { x: p.x, y: p.y, z: p.z + 9, r: 14, c: '#5ac8ff', f: 0.3 * (1 - home) }] : s.L.map((l) => ({ x: l.x, y: l.y, z: (l.z || 0) * 0.4, r: Math.min(10, l.r), c: l.c, f: 0.95 * night * k0 }));
      if (sink > 0) G.push({ x: p.x, y: p.y, z: p.z, flat: 1, r: 8, c: '#ffb040', f: 0.9 * sink });
      f.grade(ctx, col, G); if (sink > 0) this.drain(f, ctx, t, sink, 1); f.world(ctx); if (!after) for (const l of s.L) f.glow(ctx, l.x, l.y, l.z || 0, 1.5, l.c, 0.7 * night * k0);
      if (after) {
        this.hours(f, ctx, t, home); f.worn1(ctx); return;
      }
      // the sun goes round you: your shadow is the hand of the clock
      const a = d * TAU + PI / 2, up = Math.max(0, -cs(d * TAU)), len = 2.4 + 5.5 * Math.pow(1 - up, 1.5), sx = cs(a), sy = -Math.abs(sn(a)) * 0.35 + 0.5; f.world(ctx);
      if (sink < 0.6) { ctx.save(); ctx.translate(p.x, BY(p.y, p.z)); ctx.scale(1, S); ctx.rotate(Math.atan2(sy, sx)); const g = ctx.createLinearGradient(0, 0, len, 0), al = (up > 0 ? 0.5 : 0.34) * k0 * (1 - sink * 1.6); g.addColorStop(0, `rgba(12,8,36,${al})`); g.addColorStop(1, 'rgba(12,8,36,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -0.95); ctx.lineTo(len, -1.3); ctx.lineTo(len, 1.3); ctx.lineTo(0, 0.95); ctx.closePath(); ctx.fill(); ctx.restore(); }
      const c = col.map((v) => 0.16 + (0.84 * v) / 255), low = 4.7 * E.inQuad(seg(t, 2.05, 3.7)), w = sm(seg(t, 2.1, 2.8)), pose = { look: 0.45 * seg(t, 0.4, 1) * (1 - w) - 0.35 * w, armL: 0.1 + 0.7 * w, armR: 0.1 + 0.6 * w, armLside: 0.06 + (1.25 + 0.2 * sn(t * 9)) * w, armRside: -0.06 - (1.25 + 0.2 * sn(t * 9 + 2)) * w, lean: -0.1 * w, roll: 0.06 * w * sn(t * 5), headYaw: 0.5 * sn(t * 1.6) * (1 - w) };
      ctx.save(); f.world(ctx); ctx.beginPath(); ctx.rect(p.x - 30, BY(p.y, p.z) - 40, 60, 40 + 0.35 * sink); ctx.clip(); f.you(ctx, { yaw: f.yaw, z: p.z - low, pose, shadow: sink > 0.05 ? 0 : 1, amb: mix3(c, [0.75, 0.6, 0.4], sink * 0.5), lights: [{ p: [p.x + 9 * sx, p.y - 6, p.z + 8], c: [255, 220, 160], f: 0.4 * up, r: 14 }] }); ctx.restore();
      if (sink > 0) { f.world(ctx); this.rim(f, ctx, t, sink); }
    },
    // the ground round you going round and in, and turning into sand as it does
    drain(f, ctx, t, k, sand) {
      const p = f.p, s = f.st, R0 = 1.5 + 9.5 * k, n = f.q < 0.5 ? 5 : 9, y = BY(p.y, p.z);
      if (!sand) for (let i = 0; i < n; i++) { const r = R0 * (1 - i / n), u = 1 - r / R0, a = (2.4 * u * u + 0.5 * u) * k * 2; f.world(ctx); ctx.save(); ctx.translate(p.x, y); ctx.scale(1, S); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); ctx.rotate(a); const z = 1 + 0.5 * u * k; ctx.scale(z, z / S); const m = f.pl.map || f.pl.first; ctx.drawImage(m.c, m.x - p.x - m.W / 2 / m.zoom, m.y * S - y - m.H / 2 / m.zoom, m.W / m.zoom, m.H / m.zoom); ctx.restore(); }
      if (!sand) return; f.world(ctx); ctx.save(); ctx.translate(p.x, y); ctx.scale(1, S); const rs = R0 * 0.98; ctx.beginPath(); ctx.arc(0, 0, rs, 0, TAU); ctx.clip(); ctx.globalAlpha = cl(k * 1.5); ctx.save(); ctx.rotate(1.3 * Math.pow(seg(t, 1.8, 3.8), 2) * 4); const im = this.pit(); ctx.drawImage(im, -rs, -rs, rs * 2, rs * 2); ctx.restore(); ctx.restore(); ctx.globalAlpha = 1;
    },
    // a whirl of sand, seen from above: golden at the lip, and dark in the middle
    pit: () => SF.tex('etpit', 300, 300, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r >= 1) return null; const a = Math.atan2(y, x), sw = a * 1 - Math.log(r + 0.04) * 2.6, q = 0.5 + 0.5 * cs(sw * 5 + SF.noise(x * 5 + 5, y * 5, 2) * 4), n = SF.noise(u * 120, v * 120, 1), g = (0.52 + 0.5 * Math.pow(r, 0.7)) * (0.86 + 0.13 * q + 0.22 * (n - 0.5)) * (0.86 - 0.2 * y), sp = n > 0.92 ? 40 : 0; return [255 * g + sp, 196 * g * (0.86 + 0.14 * r) + sp, 112 * g * (0.7 + 0.3 * r) + sp, cl((1 - r) * 3.4)]; }),
    // sand between you and the camera
    rim(f, ctx, t, k) { const p = f.p, y = BY(p.y, p.z), n = f.q < 0.5 ? 26 : 60; ctx.save(); ctx.translate(p.x, y + 0.2 * k); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.6); g.addColorStop(0, '#d99a3c'); g.addColorStop(0.6, 'rgba(190,120,40,0.9)'); g.addColorStop(1, 'rgba(160,96,30,0)'); ctx.globalAlpha = k; ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0.25, 2.6, 0.95, 0, 0, TAU); ctx.fill(); for (let i = 0; i < n; i++) { const u = (hs(i * 1.7) + t * (0.7 + 0.5 * hs(i))) % 1, r = (1 - u) * (3 + 6 * k), a = hs(i * 5.3) * TAU + u * 3.4, z = 0.07 + 0.09 * hs(i * 2.9); ctx.fillStyle = i % 3 ? '#ffdc8a' : '#fff6d0'; ctx.globalAlpha = cl(u * 5) * k; ctx.fillRect(cs(a) * r, sn(a) * r * S - 0.5 * sn(PI * u), z, z); } ctx.restore(); ctx.globalAlpha = 1; },

    // ---- inside the glass. Lengths are shares of the picture's height; y goes down. The narrow place is at NK
    NK: 27, wide(y) { const d = Math.abs(y - this.NK); return 0.105 + 0.75 * Math.pow(cl((d - 0.4) / 7), 1.25); },
    glass(f, ctx, t) {
      const s = f.st, W = f.W, H = f.H, D = s.d, low = f.q < 0.5, y0 = s.y, cx = W / 2 + sn(t * 0.7) * W * 0.012, blue = 1 - sm(seg(y0, this.NK - 0.8, this.NK + 1)), stop = 1 - s.run, U = H * 0.5, sy = (y) => H * 0.48 + (y - y0) * U * 0.42, wx = (y) => this.wide(y) * H * 1.02;
      f.px(ctx);
      // outside: the sky, day after day
      const c1 = dayAt(D).map((v) => v * 0.78), sky = ctx.createLinearGradient(0, 0, 0, H), nt = cl(1.25 - c1[1] / 110), top = mix3([20, 26, 84], c1.map((v, i) => v * [0.42, 0.6, 0.9][i]), 1 - nt), bot = mix3([52, 40, 116], c1.map((v, i) => v * [0.95, 0.78, 0.66][i]), 1 - nt); sky.addColorStop(0, A.rgb(top)); sky.addColorStop(1, A.rgb(bot)); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      add(ctx); for (let i = 0; i < (low ? 40 : 110); i++) { const z = 1 + 1.6 * hs(i * 3.3); ctx.globalAlpha = nt * (0.4 + 0.6 * hs(i * 7.7)); ctx.fillStyle = '#ffffff'; ctx.fillRect(hs(i * 1.3) * W, (((hs(i * 2.9) * H - y0 * 6) % H) + H) % H, z, z); }
      // a sun and a moon, chasing one another over
      for (const [o, c, r] of [[0, '#ffd070', 0.17], [0.5, '#bcd4ff', 0.1]]) for (let k = 0; k < (stop > 0.5 ? 1 : 5); k++) { const u = (((D - 0.25 + o - k * 0.02) % 1) + 1) % 1; if (u > 0.5) continue; const a = u * 2 * PI, x = W / 2 - cs(a) * W * 0.56, y = H * 0.86 - sn(a) * H * 0.72, z = H * r; ctx.globalAlpha = (k ? 0.1 : 0.45) * cl(sn(a) * 4); ctx.drawImage(A.glowSprite(c), x - z * 1.9, y - z * 1.9, z * 3.8, z * 3.8); ctx.globalAlpha = (k ? 0.14 : 0.95) * cl(sn(a) * 4); ctx.drawImage(V.tex(o ? 'firstlight' : 'flare', c), x - z, y - z, z * 2, z * 2); }
      // clock faces, far bigger than you, going past at their own speeds
      for (let i = 0; i < 5; i++) { const z = [2.6, 1.9, 3.2, 2.2, 2.8][i], y = H * 0.5 + (((i * 6.3 + 2 - y0) * U * 0.42) / z), r = (H * [0.66, 0.42, 0.9, 0.5, 0.72][i]); if (y < -r || y > H + r) continue; ctx.save(); ctx.translate(W * [0.24, 0.8, 0.3, 0.72, 0.5][i], y); ctx.rotate(D * (i % 2 ? -0.35 : 0.3)); ctx.globalAlpha = 0.42; ctx.drawImage(V.tex('dial', blue > 0.5 ? '#8ac8ff' : '#ffce70'), -r, -r, r * 2, r * 2); ctx.restore(); }
      norm(ctx);
      const P = (L) => { for (const [x, y] of L) ctx.lineTo(x, y); }, n = low ? 22 : 44, ys = [...Array(n + 1)].map((_, i) => y0 - 2.6 + (5.4 * i) / n), side = (d, off, a = 0) => ys.map((y) => [cx + d * (wx(y) + off + a * sn(y * 3)), sy(y)]);
      // the glass: dim outside it, clear inside
      ctx.fillStyle = 'rgba(8,8,34,0.5)'; for (const d of [-1, 1]) { ctx.beginPath(); P(side(d, 0)); ctx.lineTo(cx + d * W, H + 20); ctx.lineTo(cx + d * W, -20); ctx.closePath(); ctx.fill(); }
      // what's banked up against it: nights above, all blue, and days below, all gold
      const pat = s.pat || (s.pat = [ctx.createPattern(ET.SEA(), 'repeat'), ctx.createPattern(ET.SAND(), 'repeat')]), bank = (up) => { for (const d of [-1, 1]) { ctx.save(); ctx.beginPath(); const I2 = [], O = []; for (const y of ys) { if (up ? y > this.NK : y < this.NK) continue; const w = wx(y), dn = up ? cl((this.NK - y) / 9) : 0; O.push([cx + d * w, sy(y)]); I2.push([cx + d * (w - (up ? (w - H * 0.1) * (0.62 - 0.42 * dn) + H * 0.012 * sn(y * 5) : H * 0.012)), sy(y)]); } if (O.length > 1) { P(O); P(I2.reverse()); ctx.closePath(); ctx.clip(); ctx.translate(cx, sy(0) + s.g * 40); ctx.scale(Math.min(H, W) / 620, Math.min(H, W) / 620); ctx.fillStyle = pat[up ? 0 : 1]; ctx.fillRect(-W * 2, -9000, W * 4, 18000); ctx.setTransform(R.dpr, 0, 0, R.dpr, 0, 0); const g = ctx.createLinearGradient(cx, 0, cx + d * W * 0.5, 0); g.addColorStop(0, up ? 'rgba(170,235,255,0.35)' : 'rgba(255,240,190,0.3)'); g.addColorStop(0.35, 'rgba(6,8,40,0.1)'); g.addColorStop(1, 'rgba(6,8,40,0.62)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } ctx.restore(); } };
      if (y0 < this.NK + 1.5) bank(true);
      // the heap at the bottom, coming up
      const heap = sy(this.NK + 14.7); if (heap < H * 1.4) { ctx.save(); ctx.beginPath(); ctx.moveTo(-20, H + 40); for (let i = 0; i <= 40; i++) { const x = i / 20 - 1; ctx.lineTo(cx + x * W * 0.62, heap + H * (0.02 + 0.3 * Math.pow(Math.abs(x), 1.2)) - H * 0.012 * sn(i * 1.7)); } ctx.lineTo(W + 20, H + 40); ctx.closePath(); ctx.clip(); ctx.translate(cx, heap); ctx.scale(Math.min(H, W) / 420, Math.min(H, W) / 420); ctx.fillStyle = pat[1]; ctx.fillRect(-W * 3, -200, W * 6, 4000); ctx.setTransform(R.dpr, 0, 0, R.dpr, 0, 0); const g = ctx.createRadialGradient(cx, heap, 0, cx, heap, W * 0.6); g.addColorStop(0, 'rgba(255,246,206,0.55)'); g.addColorStop(0.3, 'rgba(255,200,100,0.12)'); g.addColorStop(1, 'rgba(70,20,40,0.75)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      // numbers, drifting up past you on the inside
      add(ctx); for (let i = 0; i < 16; i++) { const y = i * 2.7 + 2, z = 0.8 + 0.7 * hs(i * 3.9), Y = H * 0.5 + ((y - y0) * U * 0.42) / z, w = wx(y) * 0.62, x = cx + (hs(i * 6.1) < 0.5 ? -1 : 1) * w * (0.5 + 0.5 * hs(i * 2.3)), r = (H * 0.085) / z; if (Y < -r || Y > H + r || Math.abs(y - this.NK) < 2.4) continue; ctx.save(); ctx.translate(x, Y); ctx.rotate(0.4 * sn(t * 0.6 * s.run + i)); ctx.globalAlpha = 0.85 / z; ctx.drawImage(V.tex(i % 4 === 3 ? 'gear' : 'eonnumeral', y < this.NK ? '#9adcff' : '#ffd070', i % 12), -r, -r, r * 2, r * 2); ctx.restore(); }
      // the sand that's falling with you
      const N = low ? 90 : 230; for (const [q, col, col2] of [[0, '#8ae4ff', '#ffc64a'], [1, '#ffffff', '#fff4c8'], [2, '#3a8aff', '#ff8a1c']]) { ctx.fillStyle = A.rgb(A.mix(col2, col, blue), 0.85); ctx.beginPath(); for (let i = q; i < N; i += 3) { const z = 0.45 + 1.3 * hs(i * 1.9), v = 0.55 + 0.35 * hs(i * 2.7), yy = (((hs(i * 5.1) + s.g * v * 0.9 - (s.y * 0.17) / z) % 1) + 1) % 1, Y = H * (yy * 1.3 - 0.15), yw = y0 + (Y - H * 0.48) / (U * 0.42), w = Math.min(wx(yw), wx(yw - 0.4), wx(yw + 0.4)) * 0.92, x = cx + (hs(i * 7.9) * 2 - 1) * w * (0.35 + 0.65 * hs(i * 3.3)), l = (H * (0.004 + 0.0045 * Math.max(0, 8 - s.v * 0.2) * 0 + 0.0022 * s.v * s.run)) / z, r = (H * 0.0036) / z; ctx.rect(x - r / 2, Y - l, r, l * 2 + r); } ctx.fill(); }
      // the thin stream down the middle
      const lg = ctx.createLinearGradient(cx - H * 0.05, 0, cx + H * 0.05, 0), sc = A.mix('#ffb84a', '#7adcff', blue); lg.addColorStop(0, A.rgb(sc, 0)); lg.addColorStop(0.5, A.rgb(sc, 0.32)); lg.addColorStop(1, A.rgb(sc, 0)); ctx.fillStyle = lg; ctx.fillRect(cx - H * 0.05, 0, H * 0.1, Math.min(H, heap)); norm(ctx);
      this.fall(f, ctx, t, cx, blue, stop, heap);
      if (y0 > this.NK - 1.5) bank(false);
      // its edge: thick, bright, and a window shining in it
      add(ctx); ctx.lineJoin = 'round'; for (const d of [-1, 1]) for (const [off, lw, a, c] of [[0.004, 0.05, 0.14, '#7ad8ff'], [0, 0.02, 0.3, '#a8ecff'], [-0.012, 0.005, 0.95, '#ffffff'], [-0.055, 0.012, 0.22, '#e0f8ff'], [-0.085, 0.004, 0.3, '#ffffff']]) { ctx.strokeStyle = A.rgb(blue > 0.5 ? c : A.mix(c, '#ffe0a0', 0.55), a); ctx.lineWidth = lw * H; ctx.beginPath(); P(side(d, off * H)); ctx.stroke(); }
      // two collars of gold at the narrow place
      norm(ctx); for (const q of [-0.62, 0.62]) { const y = sy(this.NK + q), w = wx(this.NK + q) * 1.12, h = H * 0.05; if (y < -h * 3 || y > H + h * 3) continue; for (const [k, c] of [[1, '#4a2808'], [0.84, '#b8781f'], [0.55, '#f2c560'], [0.18, '#fff6d8']]) { ctx.strokeStyle = c; ctx.lineWidth = h * k; ctx.beginPath(); ctx.ellipse(cx, y, w, w * 0.2, 0, 0, PI); ctx.stroke(); } }
      // stopped: the light of it hangs
      if (stop > 0.02) { f.fill(ctx, '#0a1040', 0.24 * stop); f.px(ctx); add(ctx); for (let i = 0; i < 26; i++) { const x = cx + (hs(i * 3.1) - 0.5) * H * 0.62, y = H * hs(i * 4.7), r = H * (0.012 + 0.022 * hs(i * 8.3)) * (0.7 + 0.3 * sn(t * 5 + i)); ctx.globalAlpha = stop * 0.9; ctx.drawImage(V.tex('star8', i % 3 ? '#ffffff' : '#ffd890'), x - r, y - r, r * 2, r * 2); } norm(ctx); }
      const go = 1 - seg(t, 6.9, 7.25); if (t >= 6.9 && go > 0) { f.px(ctx); add(ctx); const r = H * (1.1 - 0.3 * go); ctx.globalAlpha = 0.6 * go * go; ctx.drawImage(A.glowSprite('#ffc050'), cx - r, H / 2 - r, r * 2, r * 2); norm(ctx); }
    },
    // you, over and over, and then on your feet
    fall(f, ctx, t, cx, blue, stop, heap) {
      const s = f.st, p = f.p, H = f.H, land = seg(t, 8.35, 8.5), up = sm(seg(t, 8.75, 9.25)), a = t < 6 ? 1 + (t - 3.7) * 2.3 : t < 6.9 ? 1 + 2.3 * 2.3 + 0.12 * (t - 6) : 6.41 + (t - 6.9) * 3.6, roll = land > 0 ? 0 : a, flail = 1 - stop, z = H * 0.043, y = land > 0 || heap - H * 0.02 < H * 0.56 ? Math.min(H * 0.56, heap + H * 0.012) : H * 0.48;
      const air = { roll, lean: 0.4 * sn(a * 0.7), armL: 1.2 + 0.5 * sn(s.g * 6), armR: 1.2 + 0.5 * sn(s.g * 6 + 2), armLside: 1 + 0.3 * sn(s.g * 5), armRside: -1 - 0.3 * sn(s.g * 5 + 1), legL: 0.6 + 0.4 * sn(s.g * 5), legR: -0.3 + 0.4 * sn(s.g * 5), look: 0.3 };
      const kn = 1 - up, ground = { dz: -1.15 * kn, legL: 1.45 * kn, legR: -0.5 * kn, lean: 0.42 * kn, look: -0.4 * kn + 0.5 * up, armL: 0.7 * kn, armR: 0.3 * kn, armLside: 0.4 * kn + 0.1, armRside: -0.7 * kn - 0.1 };
      const L = f.faces({ yaw: land > 0 ? SOUTH : SOUTH + a * 0.6, pose: land > 0 ? ground : air, amb: mix3([0.5, 0.36, 0.22], [0.16, 0.24, 0.46], blue), lights: [{ p: [p.x - 7, p.y - 2, p.z + 8], c: blue > 0.5 ? [120, 210, 255] : [255, 214, 130], f: 1.7, r: 11 }, { p: [p.x + 8, p.y + 2, p.z - 1], c: blue > 0.5 ? [80, 90, 255] : [255, 130, 50], f: 1.1, r: 11 }] });
      f.px(ctx); if (land > 0) { ctx.fillStyle = 'rgba(80,36,10,0.4)'; ctx.beginPath(); ctx.ellipse(cx, y, z * 1.6, z * 0.6, 0, 0, TAU); ctx.fill(); }
      const mid = land > 0 ? 0 : 2.4; ctx.save(); ctx.translate(cx, y); ctx.scale(z, z); ctx.translate(-p.x, -BY(p.y, p.z + mid)); R.drawList(ctx, L, 1 / z); ctx.restore();
      const sp = seg(t, 8.35, 9.1); if (sp > 0 && sp < 1) { f.px(ctx); for (let i = 0; i < 70; i++) { const an = hs(i * 1.9) * PI, v = 0.35 + 0.65 * hs(i * 3.7), x = cx - cs(an) * H * 0.42 * v * E.outQuad(sp), yy = y - sn(an) * H * 0.34 * v * sp + H * 0.5 * sp * sp, r = H * (0.003 + 0.006 * hs(i * 5.9)); ctx.globalAlpha = 1 - sp * sp; ctx.fillStyle = i % 3 ? '#ffce6a' : '#fff0c0'; ctx.fillRect(x, yy, r, r); } ctx.globalAlpha = 1; }
    },
    wipe(f, ctx, t, u) {
      const W = f.W, H = f.H, s = f.st, e = u * u * (3 - 2 * u), x0 = lerp(-2.1, 1.15, e) * W, w = W * 1.95; f.px(ctx); const edge = (k, d) => [...Array(49)].map((_, i) => { const y = (i / 48) * (H + 40) - 20; return [x0 + k * w + (d ? d : 1) * (H * 0.09 * sn(y / H * 7 + t * 9 + k * 4) + H * 0.035 * sn(y / H * 17 - t * 13) + H * 0.016 * sn(y / H * 41 + t * 21)) - (y / H - 0.5) * H * 0.3, y]; });
      ctx.save(); ctx.beginPath(); for (const v of edge(0)) ctx.lineTo(...v); for (const v of edge(1).reverse()) ctx.lineTo(...v); ctx.closePath(); ctx.clip(); ctx.translate(x0, 0); ctx.scale(Math.min(H, W) / 420, Math.min(H, W) / 420); ctx.fillStyle = ctx.createPattern(ET.SAND(), 'repeat'); ctx.fillRect(-60, -60, 6000, 4000); ctx.setTransform(R.dpr, 0, 0, R.dpr, 0, 0); const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, 'rgba(120,50,20,0.55)'); g.addColorStop(0.45, 'rgba(255,220,140,0.1)'); g.addColorStop(1, 'rgba(255,246,206,0.5)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
      for (let i = 0; i < 240; i++) { const k = hs(i * 2.1) < 0.5 ? 0 : 1, v = hs(i * 3.3), y = H * hs(i * 4.9), x = x0 + k * w + (k ? 1 : -1) * H * 0.4 * v * v, r = H * (0.003 + 0.007 * hs(i * 6.1)); ctx.globalAlpha = 1 - v; ctx.fillStyle = i % 4 ? '#ffc65a' : '#fff0c0'; ctx.fillRect(x + H * 0.06 * sn(y / H * 7 + t * 9), y, r * 2.4, r); } ctx.globalAlpha = 1;
    },
    // the hours come up in the ground round you, one to each tick, as a hand goes by
    hours(f, ctx, t, home) {
      const p = f.p, al = (1 - home) * (1 - seg(t, 12, 12.9)), u = seg(t, 10.1, 11.35); if (al <= 0 || t < 9.9) return; f.world(ctx); add(ctx); ctx.save(); ctx.translate(p.x, BY(p.y, p.z)); ctx.scale(1, S); const R1 = 13.2, a0 = -PI / 2;
      ctx.globalAlpha = al * seg(t, 9.9, 10.2) * 0.8; ctx.drawImage(V.tex('beads', '#ffc860'), -R1 * 1.13, -R1 * 1.13, R1 * 2.26, R1 * 2.26); for (const [lw, a, c] of [[0.5, 0.2, '#ff9a30'], [0.1, 0.9, '#ffe8b0']]) { ctx.globalAlpha = al; ctx.strokeStyle = A.rgb(c, a); ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0, 0, R1 * 0.86, a0, a0 + TAU * u); ctx.stroke(); }
      for (let i = 0; i < 12; i++) { const k = (t - 10.15 - i * 0.1) / 0.25; if (k <= 0) continue; const a = a0 + ((i + 1) / 12) * TAU, r = 1.75 * (1 + 0.8 * Math.max(0, 1 - k)); ctx.save(); ctx.translate(cs(a) * R1, sn(a) * R1); ctx.scale(1, 1 / S * 0.94); ctx.globalAlpha = al * Math.min(1, 0.72 + Math.max(0, 1 - k * 0.6)); ctx.drawImage(V.tex('eonnumeral', '#ffc850', (i + 1) % 12), -r, -r, r * 2, r * 2); ctx.restore(); }
      if (u < 1) { ctx.rotate(a0 + TAU * u); ctx.globalAlpha = al * (1 - seg(u, 0.85, 1)); const L = R1 * 0.86; ctx.save(); ctx.rotate(-0.0); ctx.drawImage(V.tex('sweep', '#ffb040'), -L, -L, L * 2, L * 2); ctx.restore(); ctx.drawImage(V.tex('clockhand', '#ffd890'), 0, -L * 0.16, L, L * 0.32); }
      ctx.restore(); norm(ctx);
    },
  };

  // =====================================================================
  // EMPYREAN — light comes down on you and takes your weight away. The town goes small, and under the
  // cloud, and you come out on top of it, where it's evening for ever. Three bells: a golden wheel
  // comes in past the camera and shuts round you, and another inside it, and a window opens overhead.
  // Then all of it is let go. You land where you left from, and the window lies on the whole town.
  // =====================================================================
  const EM = SIG.empyrean.parts, GEM = ['#ff2a4a', '#ffa81c', '#2a6aff', '#12c88a', '#ff6a1c', '#8a3cff', '#18b4f8', '#ff3c9c'];
  // a heap of cloud, lit from over your left shoulder: lilac underneath, cream on top
  const cloud = (v, warm) => SF.canvas('emcloud' + v + warm, 440, 280, (g) => {
    const r = A.FX.K.rng(17 + v * 31), P = []; for (let i = 0; i < 34; i++) { const u = r() * 2 - 1, e = 1 - u * u; P.push([220 + u * 150, 178 - r() * 92 * e * (0.7 + 0.3 * sn(v + u * 4)), 26 + 44 * r() * (0.45 + 0.55 * e)]); } P.sort((a, b) => a[1] - b[1]);
    const puff = (x, y, q, c, a) => { const h = g.createRadialGradient(x, y, 0, x, y, q); h.addColorStop(0, A.rgb(c, a)); h.addColorStop(0.55, A.rgb(c, a * 0.8)); h.addColorStop(1, A.rgb(c, 0)); g.fillStyle = h; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); }, col = warm ? ['#b06a8a', '#ffb88a', '#fff0c8'] : ['#8a86c4', '#dcd6f0', '#fffaf0'];
    for (const p of P) puff(p[0], p[1] + 16, p[2] * 1.25, col[0], 0.75); for (const p of P) { puff(p[0], p[1], p[2], col[1], 0.8); puff(p[0] - p[2] * 0.2, p[1] - p[2] * 0.3, p[2] * 0.62, col[2], 0.85); }
  });
  CS.K.cloud = cloud;
  FILMS.empyrean = {
    dur: 13.2, climax: 9.2, warm: 0.6, feet: 0.82,
    cues: [[0.7, 'shimmer'], [1.3, 'swell'], [2.8, 'whoosh', 1.8], [5.0, 'whoosh', 1], [5.95, 'bless'], [6.0, 'slam'], [6.2, 'whoosh', 0.7], [6.85, 'bless'], [6.9, 'slam'], [7.45, 'bless'], [8.25, 'whoosh', 1], [9.2, 'thunder'], [9.25, 'bless']],
    start(f) {
      const s = f.st, p = f.p; s.up = on(p.x, p.y, p.z + 4.7, f.base * 1.55); f.grab('map', f.wide); f.grab('high', this.below(f, s.up, 0.27));
      s.w = [0, 1].map((i) => ({ q: f.q, t: 3 + i, st: { only: i, jw: [], fl: 0, calm: 1 } })); s.r = { q: f.q, t: 0, st: { calm: 0, fl: 0 } };
      s.fx = f.fx([
        { at: () => [p.x, p.y, p.z + 13], shape: { k: 'disk', r: 9 }, rate: 13, life: [2.4, 3.6], speed: [2.4, 4], dir: 'down', spread: 0.3, add: 0, tex: 'feather', size: [0.5, 0.62, 0.5], sj: [0.6, 1.5], alpha: [0, 1, 1, 0], color: ['#fffaf0'], rot: [0, TAU], spin: [-1.4, 1.4], when: () => (f.t > 0.8 && f.t < 8.2 ? 1 : 0) },
        { at: () => [p.x, p.y, p.z + 3], shape: { k: 'cyl', r: 5, h: 9 }, rate: 34, life: [0.8, 1.6], speed: [1.5, 4], dir: 'up', tex: 'goldleaf', size: [0.1, 0.2, 0.08], sj: [0.5, 1.6], alpha: [0, 1, 0], pick: ['#ffd060', '#fff0c0', '#ffa830'], rot: [0, TAU], spin: [-4, 4], when: () => (f.t > 1 && f.t < 9 ? 1 : 0) },
      ]);
      s.burst = f.fx([
        { at: () => [p.x, p.y, p.z + 1], shape: { k: 'ring', r: 2.2, r0: 1 }, rate: 260, life: [1.4, 2.6], speed: [6, 17], dir: 'out', spread: 0.5, acc: [0, 0, 2], drag: 1.6, add: 0, tex: 'feather', size: [0.5, 0.75, 0.5], sj: [0.6, 1.7], alpha: [1, 1, 0], color: ['#fffaf0'], rot: [0, TAU], spin: [-4, 4], when: () => (f.t > 9.2 && f.t < 9.38 ? 1 : 0) },
        { at: () => [p.x, p.y, p.z + 0.4], shape: { k: 'ring', r: 3, r0: 1 }, rate: 170, life: [0.8, 1.5], speed: [9, 19], dir: 'out', drag: 2.4, add: 0, tex: 'hushcloud', size: [1.2, 2.6, 3.4], alpha: [0.85, 0.5, 0], color: ['#fff2dc', '#d8b8d0'], rot: [0, TAU], when: () => (f.t > 9.2 && f.t < 9.34 ? 1 : 0) },
      ]);
    },
    // how high up you are
    alt: (t) => (t < 7 ? 62 * Math.pow(seg(t, 1.35, 4.7), 1.9) : 62 * (1 - E.inQuad(seg(t, 8.45, 9.2)))),
    // the ground as seen from up there: k is how much smaller it's become
    below(f, c, k) { const y0 = BY(f.p.y, f.p.z), sy = f.H / 2 + (y0 - c.y * S) * c.zoom + f.H * 0.24 * (1 - k), z = c.zoom * k; return { x: c.x, y: (y0 - (sy - f.H / 2) / z) / S, zoom: z, sx: 0, sy: 0 }; },
    step(f, dt, t) {
      const s = f.st; f.yaw = turn(f.yaw, SOUTH, Math.min(1, dt * 4)); const lock = [5.98, 6.88];
      s.w.forEach((I, i) => { const k = seg(t, lock[i] - 0.95, lock[i]); I.t += dt * (1 + 5 * (1 - k) + 5 * seg(t, 8, 8.8)); I.st.fl = Math.max(0, 0.5 * Math.exp(-(t - lock[i]) * 3.2) * (t > lock[i] ? 1 : 0), 0.3 * hump(t, 7.55, 0.3)); I.k = k; if (t > lock[i] && !I.hit) { I.hit = 1; f.shake = 0.9; } });
      s.r.t += dt; s.r.st.calm = seg(t, 7.2, 7.9); s.r.st.fl = hump(t, 7.7, 0.35); if (t > 8.4 && t < 9.2) f.shake = Math.max(f.shake, 0.35 * seg(t, 8.4, 9.1));
      if (t >= 9.2 && !f.worn) { f.wear(); f.shake = 2; }
    },
    cam(f, t) { const s = f.st, e = Object.assign({}, f.end0, { zoom: f.end0.zoom * (1 + 0.05 * seg(t, 10, 12.8)) }), c = mixCam(f.from, s.up, sm(seg(t, 0.2, 2.6))); c.zoom *= 1 - 0.1 * seg(t, 5, 7.9); return mixCam(mixCam(c, e, E.outCubic(seg(t, 9.05, 9.9))), f.home, f.going()); },
    draw(f, ctx, t) {
      const s = f.st, p = f.p, W = f.W, H = f.H, home = f.going(), alt = this.alt(t), after = t >= 9.2, k = 1 / (1 + alt / 24), sky = t > 4.55 && t < 8.72, c = R.cam, rise = seg(t, 1.35, 4.7);
      if (!sky) {
        // the town, getting smaller
        const day = seg(t, 0.2, 1.4), base = after ? mix3([116, 98, 150], WHITE, home) : t > 7 ? [150, 128, 176] : mix3(WHITE, [140, 122, 176], day), m = k < 0.999 ? this.below(f, c, k) : c; R.cam = Object.assign(m === c ? {} : m, m === c ? c : { sx: c.sx, sy: c.sy });
        if (t < 0.6) f.map(ctx, 'first', 1); f.map(ctx, 'map', f.pl.map ? (t < 0.5 ? seg(t, 0, 0.5) : 1) : 0); const hi = f.pl.high; if (hi && R.cam.zoom < f.pl.map.zoom * 1.08) f.map(ctx, 'high', cl((f.pl.map.zoom * 1.08 / R.cam.zoom - 1) * 9));
        f.grade(ctx, base, after ? [{ x: p.x, y: p.y, z: p.z + 6, r: 25, c: '#ffc070', f: 0.85 * (1 - home) }] : [{ x: p.x, y: p.y, z: 0, flat: 1, r: 7 + 5 * day, c: '#ffd890', f: 1.15 * day }]); R.cam = c;
        if (alt > 0) f.fill(ctx, '#b8b4e0', 0.62 * (1 - k)); if (!after && alt < 40) { f.world(ctx); ctx.save(); const q = this.below(f, c, k); ctx.globalAlpha = 0.34 * k; ctx.fillStyle = '#1a1030'; ctx.beginPath(); ctx.ellipse(p.x, BY(p.y, p.z) + (H * 0.24 * (1 - k)) / c.zoom, 1.6 * k, 1.6 * k * S, 0, 0, TAU); ctx.fill(); ctx.restore(); void q; }
      } else this.heaven(f, ctx, t);
      if (after) {
        // the window, lying across the town
        f.world(ctx); const a = seg(t, 9.2, 9.5) * (1 - 0.62 * seg(t, 9.7, 11.2)) * (1 - home); if (a > 0) { add(ctx); ctx.save(); ctx.translate(p.x, BY(p.y, p.z)); ctx.scale(1, S); ctx.rotate(t * 0.12); const r = 27 * E.outQuart(seg(t, 9.2, 10)); ctx.globalAlpha = a; ctx.drawImage(V.tex('rose', '#ffffff'), -r, -r, r * 2, r * 2); ctx.globalAlpha = a * 0.6; const r2 = r * 0.6; ctx.drawImage(A.glowSprite('#ffb040'), -r2, -r2, r2 * 2, r2 * 2); ctx.restore(); norm(ctx); }
        f.worn1(ctx); f.drawFx(ctx, s.burst); const b = 1 - seg(t, 9.2, 9.6); if (b > 0) { f.world(ctx); f.glow(ctx, p.x, p.y, p.z + 4, 22, '#ffa030', 0.7 * b * b); } f.title(ctx, 10.1); return;
      }
      // light, straight down on you
      const ray = seg(t, 0.55, 1.3) * (1 - 0.72 * seg(t, 4.3, 4.8)) * (1 - seg(t, 7, 7.5)); f.px(ctx);
      if (ray > 0) { const x = W / 2 + (p.x - c.x) * c.zoom, y1 = lerp(H / 2 + (BY(p.y, p.z) - c.y * S) * c.zoom, H * 1.1, rise * (1 - seg(t, 4.3, 4.7)) + 0.0001); add(ctx); for (const [w0, w1, a] of [[0.05, 0.2, 0.2], [0.03, 0.12, 0.26], [0.012, 0.055, 0.32]]) { const g = ctx.createLinearGradient(0, 0, 0, y1); g.addColorStop(0, `rgba(255,232,180,${a * ray})`); g.addColorStop(0.8, `rgba(255,214,140,${a * 0.55 * ray})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - H * w0, 0); ctx.lineTo(x + H * w0, 0); ctx.lineTo(x + H * w1 * 1.5, y1); ctx.lineTo(x - H * w1 * 1.5, y1); ctx.closePath(); ctx.fill(); } norm(ctx); }
      const climb = t < 7 ? rise * rise * 9 : 9 * (1 - E.inQuad(seg(t, 8.25, 9.15)));
      if (t < 5.4 || t > 8.2) this.clouds(f, ctx, t, climb, false);
      this.wheel(f, ctx, false); if (s.r.st.calm > 0) this.window(f, ctx, t);
      if (f.n > 2) this.me(f, ctx, t, rise);
      this.wheel(f, ctx, true); f.drawFx(ctx, s.fx);
      if (t < 5.4 || t > 8.2) this.clouds(f, ctx, t, climb, true);
      // through the thick of it
      f.fill(ctx, '#fff0e2', 0.92 * hump(t, 4.55, 0.3) + 0.92 * hump(t, 8.72, 0.13));
      if (t > 8.3) { f.px(ctx); add(ctx); ctx.strokeStyle = 'rgba(255,240,200,0.5)'; ctx.lineWidth = H * 0.003; ctx.beginPath(); for (let i = 0; i < 60; i++) { const x = W * hs(i * 2.1), y = H * (1.3 - 1.6 * ((hs(i * 3.7) + t * 2.6) % 1)), l = H * (0.1 + 0.2 * hs(i * 5.1)) * seg(t, 8.3, 8.7); ctx.moveTo(x, y); ctx.lineTo(x, y + l); } ctx.stroke(); norm(ctx); }
      f.say(ctx, 'the clouds part', 2.7, 4.7); f.say(ctx, 'holy, holy, holy', 5.9, 8.2);
    },
    // clouds going down past you as you go up. Some are a long way off, and some are in your face
    clouds(f, ctx, t, climb, near) {
      const W = f.W, H = f.H, n = f.q < 0.5 ? 14 : 26; f.px(ctx); const L = []; for (let i = 0; i < n; i++) { const z = 0.42 + 1.9 * hs(i * 3.7); if ((z < 0.95) === near) L.push([i, z]); } L.sort((a, b) => b[1] - a[1]);
      for (const [i, z] of L) { const h = 1.6 + 6.8 * hs(i * 1.9), y = H * 0.5 - ((h - climb) * H * 0.62) / z, r = (H * (0.5 + 0.3 * hs(i * 5.3))) / z, sd = hs(i * 7.1) - 0.5, x = W / 2 + ((sd + (near ? Math.sign(sd) * 0.24 : 0)) * W * 1.25) / Math.max(0.8, z) + W * 0.02 * sn(t * 0.3 + i); if (y < -r * 0.7 || y > H + r * 0.7) continue; ctx.globalAlpha = near ? 0.82 : 0.95; ctx.drawImage(cloud(i % 4, 0), x - r, y - r * 0.64, r * 2, r * 1.28); } ctx.globalAlpha = 1;
    },
    // on top of it
    heaven(f, ctx, t) {
      const W = f.W, H = f.H, hz = H * (0.62 - 0.05 * seg(t, 4.6, 8)), fall = E.inQuad(seg(t, 8.25, 8.72)), Y = -H * 1.1 * fall; f.px(ctx); const g = ctx.createLinearGradient(0, 0, 0, hz + H * 0.1); for (const [k, c] of [[0, '#171a58'], [0.34, '#4a3a96'], [0.62, '#b8609c'], [0.82, '#ff9a6a'], [1, '#ffe2a0']]) g.addColorStop(k, c); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      add(ctx); for (let i = 0; i < (f.q < 0.5 ? 50 : 120); i++) { const y = H * 0.5 * Math.pow(hs(i * 2.3), 1.3), z = 0.8 + 1.8 * hs(i * 4.4); ctx.globalAlpha = (1 - y / (H * 0.5)) * (0.5 + 0.5 * sn(t * 2 + i)); ctx.fillStyle = '#fff6e0'; ctx.fillRect(W * hs(i * 1.7), y, z, z); }
      const r = H * 0.62; ctx.globalAlpha = 0.75; ctx.drawImage(A.glowSprite('#ffb860'), W / 2 - r * 1.8, hz + Y * 0.3 - r * 0.8, r * 3.6, r * 1.6);
      for (let i = 0; i < 9; i++) { const a = -PI / 2 + (i - 4) * 0.29 + 0.05 * sn(t * 0.4 + i), l = H * 1.25, w = 0.045 + 0.03 * hs(i * 3); const q = ctx.createRadialGradient(W / 2, hz, 0, W / 2, hz, l); q.addColorStop(0, 'rgba(255,214,140,0.34)'); q.addColorStop(1, 'rgba(255,200,160,0)'); ctx.globalAlpha = 0.5 + 0.3 * sn(t * 0.9 + i * 1.7); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(W / 2, hz); ctx.lineTo(W / 2 + cs(a - w) * l, hz + sn(a - w) * l); ctx.lineTo(W / 2 + cs(a + w) * l, hz + sn(a + w) * l); ctx.closePath(); ctx.fill(); } norm(ctx);
      // the sea of cloud, row behind row
      const up = seg(t, 4.6, 7.6), rows = f.q < 0.5 ? 5 : 7; for (let j = 0; j < rows; j++) { const d = j / (rows - 1), y = hz + H * (0.015 + 0.5 * Math.pow(d, 1.5)) + H * d * d * (0.55 * up - 0.24) + Y * (0.3 + 0.7 * d), z = H * (0.13 + 0.44 * d), n = Math.ceil(W / (z * 0.95)) + 2, o = (t * z * 0.05 + z * hs(j * 3.1)) % (z * 0.95); ctx.fillStyle = A.rgb(A.mix('#ffd8a8', '#a888c8', d)); ctx.fillRect(0, y + z * 0.18, W, H * 1.6); for (let i = -1; i < n; i++) { const w = z * (1.9 + 0.5 * hs(i * 2.7 + j * 9)), x = i * z * 0.95 + o, q = cloud(Math.abs(i * 3 + j) % 4, d < 0.45 ? 1 : 0); ctx.drawImage(q, x - w / 2, y - w * 0.4 + z * 0.12 * sn(i * 2.1 + j), w, w * 0.64); } }
    },
    // the wheels come in from outside the picture, and stop where the aura keeps them
    wheel(f, ctx, front) { const s = f.st, h = f.host; for (const I of s.w) { if (!(I.k > 0) || f.t >= 9.2) continue; const e = 1 - E.outCubic(I.k), z = 1 + 6.5 * e * e, x = h.x, y = BY(h.y, h.z + EM.HZ); f.world(ctx); ctx.save(); ctx.globalAlpha = cl(I.k * 5); ctx.translate(x, y); ctx.scale(z, z); ctx.rotate(e * 1.2); ctx.translate(-x, -y); EM.wheels(ctx, I, h, front); if (I.k > 0.5 && (front || f.t < 7.4)) { ctx.globalAlpha = 0.6; EM.shine(ctx, I, h, front ? 'front' : 'back'); } ctx.restore(); norm(ctx); } },
    window(f, ctx, t) {
      const s = f.st, h = f.host, k = s.r.st.calm, x = h.x, y = BY(h.y - 0.4, h.z + EM.ROSEZ); f.world(ctx); add(ctx); f.glow(ctx, h.x, h.y - 0.4, h.z + EM.ROSEZ, 9 * k, '#e08020', 0.22 * k); add(ctx);
      for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU + s.r.t * 0.16, X = x + cs(a) * 4.2, Y = y + sn(a) * 4.2 * S, X2 = x + cs(a) * 9, Y2 = BY(h.y + sn(a) * 7, h.z - 4), e = E.outCubic(seg(t, 7.45, 8.1)), g = ctx.createLinearGradient(X, Y, X2, Y2); g.addColorStop(0, A.rgb(GEM[i], 0.34 * k)); g.addColorStop(1, A.rgb(GEM[i], 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X - 1, Y); ctx.lineTo(X + 1, Y); ctx.lineTo(lerp(X, X2, e) + 1.7, lerp(Y, Y2, e)); ctx.lineTo(lerp(X, X2, e) - 1.7, lerp(Y, Y2, e)); ctx.closePath(); ctx.fill(); } norm(ctx);
      EM.rose(ctx, s.r, h, 'back');
    },
    me(f, ctx, t, rise) {
      const p = f.p, fl = seg(t, 1.35, 2.2) * (1 - seg(t, 8.3, 8.6)), look = sm(seg(t, 0.7, 1.4)) * (1 - seg(t, 8.25, 8.6)), dive = sm(seg(t, 8.25, 8.65)), sk = seg(t, 4.3, 5), w = 0.08 * sn(t * 1.5), gl = Math.max(...f.st.w.map((I) => I.st.fl), 0.6 * f.st.r.st.calm);
      const pose = { look: 0.7 * look - 0.3 * dive, lean: -0.16 * look, armL: 0.18 * fl + 0.2 * dive, armR: 0.18 * fl + 0.2 * dive, armLside: 0.06 + (0.62 + w) * fl + 1.9 * dive, armRside: -0.06 - (0.62 + w) * fl - 1.9 * dive, legL: 0.2 * fl + 0.1 * w, legR: -0.14 * fl + 0.6 * dive, dz: 0.25 * sn(t * 1.5) * fl };
      const amb = mix3(mix3([1, 1, 1], [0.6, 0.52, 0.76], seg(t, 0.2, 1.4)), [0.44, 0.34, 0.56], sk); f.you(ctx, { yaw: f.yaw, pose, shadow: rise > 0 ? 0 : 1, amb, lights: [{ p: [p.x, p.y + 1.5, p.z + 14], c: [255, 226, 160], f: 1.5 * seg(t, 0.6, 1.3) + gl, r: 13 }, { p: [p.x + 7, p.y - 7, p.z + 3], c: [255, 150, 90], f: 0.9 * sk, r: 12 }, { p: [p.x - 7, p.y + 5, p.z + 5], c: [255, 210, 140], f: 0.8 * sk + 0.7 * gl, r: 10 }] });
    },
  };

  // =====================================================================
  // COSMOGENESIS — the town goes round, and winds up, with you in it, down to one point of light, and
  // there's nothing else. Then it goes off. Everything there is comes out past you, and slows, and
  // cools, and starts to turn; and you fly in over the arms of what it makes, down to one star of it.
  // That's where you're standing. The whole galaxy is lying across the town, and it closes round you.
  // =====================================================================
  const CG = SIG.cosmogenesis.parts, CB = 2.95, GR = 10;
  // a camera with a lens: where a point of the galaxy is on the screen, and how big things are there
  const lens = (P, T, W, H) => {
    const u3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, F = u3([T[0] - P[0], T[1] - P[1], T[2] - P[2]]), X = u3([F[1], -F[0], 0]), U = [X[1] * F[2] - X[2] * F[1], X[2] * F[0] - X[0] * F[2], X[0] * F[1] - X[1] * F[0]], fo = Math.max(H * 0.85, W * 0.5);
    return (x, y, z) => { const a = x - P[0], b = y - P[1], c = z - P[2], d = a * F[0] + b * F[1] + c * F[2]; if (d < 0.25) return null; const k = fo / d; return [W / 2 + (a * X[0] + b * X[1] + c * X[2]) * k, H / 2 - (a * U[0] + b * U[1] + c * U[2]) * k, k, d]; };
  };
  FILMS.cosmogenesis = {
    dur: 13.4, climax: 8.9, warm: 2.15, feet: 0.8,
    cues: [[0.5, 'swell'], [0.9, 'whoosh', 0.7], [2.05, 'snuff'], [2.3, 'heartbeat'], [2.7, 'heartbeat'], [2.95, 'boom'], [3.0, 'thunder'], [4.6, 'shimmer'], [6.9, 'whoosh', 1.4], [8.3, 'whoosh', 1], [8.9, 'slam'], [9.0, 'swell'], [9.95, 'bless']],
    start(f) {
      const s = f.st; f.grab('map', f.wide); s.cv = canvas(R.W * R.dpr * 0.7, R.H * R.dpr * 0.7); s.I = { q: f.q, t: 0, st: { open: 3.7, fall: 0, rot: 0 } };
      // everything there is: where it's thrown to, and where it ends up
      const mk = (n, o, fn) => { const L = []; for (let i = 0; i < n; i++) { const a = hs(i * 1.31 + o) * TAU, z = hs(i * 2.17 + o) * 2 - 1, q = Math.sqrt(1 - z * z); L.push(Object.assign({ d: [cs(a) * q, sn(a) * q, z], v: 0.35 + 1.1 * hs(i * 3.7 + o) }, fn(i))); } return L; };
      s.stars = mk(Math.round(lerp(420, 1500, cl((f.q - 0.4) / 0.6))), 5, (i) => { const g = CG.STAR[(i * 7) % CG.STAR.length], j = 0.14 * (hs(i * 5.9) - 0.5); return { x: g.x * GR + j * GR * 0.5, y: g.y * GR + (hs(i * 7.7) - 0.5) * 0.7, z: g.z * GR * 0.8, c: g.c, s: g.s }; });
      s.gas = mk(f.q < 0.6 ? 34 : 64, 91, (i) => { const k = 0.1 + 0.86 * Math.pow(hs(i * 2.9), 0.8), a = (i % 2) * PI + Math.log(k + 0.02) * 2.6 + 0.5 * (hs(i * 6.1) - 0.5); return { x: cs(a) * k * GR, y: sn(a) * k * GR, z: (hs(i * 8.3) - 0.5) * 0.7, c: k < 0.24 ? '#ffa050' : ['#ff4aa8', '#7a5aff', '#3a9aff', '#b04aff'][i % 4], n: i % 3, r: 1.2 + 1.5 * hs(i * 4.4), sp: hs(i * 9.1) * TAU }; });
      const sa = 2.62, sk = 0.62; s.sun = [cs(sa) * sk * GR, sn(sa) * sk * GR, 0.1];
    },
    // where a thing of the galaxy is, u seconds after it began
    at(q, u) { const g = sm(seg(u, 0.75, 3.3)), r = 15 * q.v * (1 - Math.exp(-u * 1.9)), w = 2.4 * (1 - g) / (0.35 + Math.hypot(q.x, q.y) / GR) + 0.09 * u, x = lerp(q.d[0] * r, q.x, g), y = lerp(q.d[1] * r, q.y, g), z = lerp(q.d[2] * r, q.z, g), c = cs(w), s = sn(w); return [x * c - y * s, x * s + y * c, z]; },
    step(f, dt, t) {
      const s = f.st; f.yaw = turn(f.yaw, SOUTH, Math.min(1, dt * 4)); if (t > CB && t < CB + 0.2) f.shake = 2; if (t > 0.6 && t < 2) f.shake = Math.max(f.shake, 0.3 * seg(t, 0.6, 1.8));
      // the big one winds down to the size you can wear, and then it's the one you wear
      if (t >= 8.9) { const k = E.inOutCubic(seg(t, 8.95, 10.05)); s.I.t += dt; s.I.st.rot += dt * (0.24 + 5 * hump(t, 9.5, 0.36)); s.I.st.open = lerp(3.7, 1, k); s.I.st.dim = lerp(0.8, 1, k); if (!s.hit) { s.hit = 1; f.shake = 1.3; } }
      if (t >= 10.05 && !f.worn) { f.wear(); const I = f.inst; I.t = s.I.t; I.st.rot = s.I.st.rot; I.st.pl = null; I.st.plt = -1; f.shake = 0.7; }
    },
    cam(f, t) { const c = mixCam(f.from, on(f.p.x, f.p.y, f.p.z + 2.2, f.base * 1.15), sm(seg(t, 0, 1.2))), e = Object.assign({}, f.end0), k = 0.62 + 0.38 * E.outCubic(seg(t, 8.75, 10)); e.zoom *= k; e.y += (BY(f.p.y, f.p.z) / S - e.y) * (1 - k); return t < 5 ? c : mixCam(e, f.home, f.going()); },
    draw(f, ctx, t) {
      const s = f.st, p = f.p, W = f.W, H = f.H; if (t < 2.02) { this.wind(f, ctx, t); f.say(ctx, 'before time', 0.5, 2.0); return; }
      if (t < 8.9) {
        const u = t - CB; if (u < 0) { f.fill(ctx, '#000'); f.px(ctx); const b = 0.6 + 0.4 * Math.max(hump(t, 2.36, 0.09), hump(t, 2.76, 0.09)), r = H * 0.09 * b; add(ctx); ctx.globalAlpha = 0.55 * b; ctx.drawImage(A.glowSprite('#a08aff'), W / 2 - r, H / 2 - r, r * 2, r * 2); norm(ctx); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(W / 2, H / 2, Math.max(1.3, H * 0.0032 * b), 0, TAU); ctx.fill(); f.say(ctx, 'a single point', 2.0, 2.95); return; }
        this.space(f, ctx, u, t); f.say(ctx, 'it unfolds', 4.5, 7); return;
      }
      // home, and what you came from is lying across all of it
      const home = f.going(), I = s.I, k = seg(t, 8.95, 10.05); f.map(ctx, 'map'); const L = [{ x: p.x, y: p.y, z: p.z + 5, r: 24, c: '#8a6aff', f: 0.75 * (1 - home) }], pal = ['#ff4aa8', '#4a8aff', '#8a5aff'];
      if (k < 1) for (let i = 0; i < 6; i++) { const a = i * PI + I.st.rot + Math.log(0.25 + (i >> 1) * 0.25) * 2.6, r = (0.3 + (i >> 1) * 0.27) * 9.6 * I.st.open; L.push({ x: p.x + cs(a) * r, y: p.y + sn(a) * r, z: 0, flat: 1, r: 11, c: pal[i >> 1], f: 0.75 * (1 - k) }); }
      f.grade(ctx, mix3([92, 80, 148], WHITE, home), L);
      if (!f.worn) { f.world(ctx); const h = f.host, hh = Object.assign({}, h, { rig: null, faces: [] }), e = E.inOutCubic(seg(t, 9.3, 10.05)), KA = A.FX.K.ADD; A.FX.K.ADD = 'screen'; for (const ps of ['back', 'front']) { ctx.save(); CG.arms(ctx, I, hh, ps); CG.stars(ctx, I, hh, ps); ctx.restore(); if (ps === 'back') f.you(ctx, { yaw: f.yaw, pose: { look: 0.5 * (1 - e), armL: 1.1 * e, armR: 1.1 * e, armLside: 0.75 * (1 - e), armRside: -0.75 * (1 - e), dz: 0.5 * e, lean: -0.1 * (1 - e) }, shadow: 1, amb: [0.42, 0.38, 0.7], lights: [{ p: [p.x, p.y + 3, p.z + 5], c: [210, 180, 255], f: 0.8 + 0.7 * e, r: 9 }] }); f.world(ctx); } A.FX.K.ADD = KA; norm(ctx); } else f.worn1(ctx);
      if (t > 10) { f.world(ctx); const b = 1 - seg(t, 10.02, 10.5); f.glow(ctx, p.x, p.y, p.z + 3.4, 13, '#8a5aff', 0.75 * b * b); }
      f.fill(ctx, '#cfe0ff', 1 - seg(t, 8.9, 9.25)); f.title(ctx, 10.3);
    },
    // the picture goes down the drain: rings of it, the inner ones ahead of the outer
    wind(f, ctx, t) {
      const s = f.st, p = f.p, W = f.W, H = f.H, k = seg(t, 0.55, 2.02), z = 1 - E.inCubic(k), day = seg(t, 0.1, 1);
      f.map(ctx, 'first', 1); if (f.pl.map) f.map(ctx, 'map', seg(t, 0, 0.4)); f.grade(ctx, mix3(WHITE, [112, 96, 176], day), [{ x: p.x, y: p.y, z: p.z + 3, r: 12, c: '#b090ff', f: 0.7 * day }]);
      f.you(ctx, { yaw: f.yaw, pose: { look: 0.3 * day, armLside: 0.05 + 0.9 * k, armRside: -0.05 - 0.9 * k, dz: 1.3 * sm(k) }, amb: mix3([1, 1, 1], [0.62, 0.56, 0.86], day), lights: [{ p: [p.x, p.y + 4, p.z + 5], c: [190, 160, 255], f: 0.6 * day, r: 9 }] }); if (k <= 0) return;
      const g = s.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ctx.canvas, 0, 0, s.cv.width, s.cv.height); f.fill(ctx, '#05030e');
      const D = lerp(Math.hypot(W, H) / 2, Math.min(W, H) * 0.5, sm(seg(k, 0, 0.35))), n = f.q < 0.6 ? 30 : 64, tw = 7.5 * k * k; f.px(ctx);
      for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, q = Math.pow(1 - a, 1.5); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.beginPath(); ctx.arc(0, 0, D * b + 0.7 / Math.max(z, 0.05), 0, TAU); if (i) ctx.arc(0, 0, D * a, 0, TAU, true); ctx.clip(); ctx.rotate(tw * q); ctx.drawImage(s.cv, -W / 2, -H / 2, W, H); ctx.restore(); }
      // and what light there is goes with it
      add(ctx); ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const o = hs(i * 3.3) * TAU, r0 = (0.25 + 0.95 * hs(i * 1.7)) * D * z; ctx.beginPath(); for (let j = 0; j <= 10; j++) { const c = j / 10, r = r0 * (1 - 0.5 * c), a = o + tw * 0.9 + c * 1.5; j ? ctx.lineTo(W / 2 + cs(a) * r, H / 2 + sn(a) * r) : ctx.moveTo(W / 2 + cs(a) * r, H / 2 + sn(a) * r); } ctx.strokeStyle = A.rgb(['#b48cff', '#5ad8ff', '#ff5ab8', '#ffffff'][i % 4], 0.5 * seg(k, 0.1, 0.5)); ctx.lineWidth = H * (0.0015 + 0.004 * hs(i * 5)) * (0.3 + 0.7 * z); ctx.stroke(); }
      const r = H * 0.3 * k; ctx.globalAlpha = 0.8 * k; ctx.drawImage(A.glowSprite('#9a7aff'), W / 2 - r, H / 2 - r, r * 2, r * 2); ctx.globalAlpha = k * k; ctx.drawImage(A.glowSprite('#ffffff', 1), W / 2 - r * 0.2, H / 2 - r * 0.2, r * 0.4, r * 0.4); norm(ctx);
    },
    space(f, ctx, u, t) {
      const s = f.st, W = f.W, H = f.H, su = s.sun, wn = 0.09 * u, S1 = [su[0] * cs(wn) - su[1] * sn(wn), su[0] * sn(wn) + su[1] * cs(wn), su[2]];
      // it's all one colour of hot to begin with, and it cools
      const CO = [[255, 244, 224], [255, 160, 60], [190, 34, 96], [48, 16, 96], [12, 8, 34], [7, 6, 24]], cu = cl(u / 2.1) * 5, ci = Math.min(4, Math.floor(cu)), bg = mix3(CO[ci], CO[ci + 1], cu - ci); f.px(ctx); const gr = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) / 2); gr.addColorStop(0, A.rgb(bg.map((v) => Math.min(255, v * 1.25 + 8)))); gr.addColorStop(1, A.rgb([bg[0] * 0.8, bg[1] * 0.5, bg[2] * 0.55])); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      const go = sm(seg(u, 3.5, 5.75)), P0 = CS.K.path([[0, -15, 1.5], [2, -17, 5], [7, -20, 13], [10, -15, 12], [6, -13, 6]], seg(u, 0, 4.7)), e2 = sm(seg(u, 4.2, 5.95)), away = [S1[0] * 0.5 + 6, S1[1] - 9, 2], P = [0, 1, 2].map((j) => lerp(P0[j], lerp(away[j], S1[j], E.inQuad(seg(u, 4.6, 5.95))), e2)), T = [0, 1, 2].map((j) => lerp(0, S1[j] + (j === 1 ? 0.6 : 0), go)), pr = lens(P, T, W, H); add(ctx);
      // others, a long way off
      const far = seg(u, 1.5, 3); if (far > 0) for (let i = 0; i < 20; i++) { const a = hs(i * 2.7) * TAU, z = hs(i * 5.3) * 1.1 - 0.35, q = pr(P[0] + cs(a) * 90, P[1] + sn(a) * 90, P[2] + z * 60); if (!q) continue; const r = H * (0.008 + 0.028 * Math.pow(hs(i * 8.8), 3)); ctx.globalAlpha = far * 0.8; ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(hs(i) * 6); ctx.scale(1, 0.35 + 0.5 * hs(i * 3)); ctx.drawImage(CG.SMALL(i % 5), -r, -r, r * 2, r * 2); ctx.restore(); }
      // the glow of its arms, once there are arms
      const gl = seg(u, 2.2, 3.4) * (1 - seg(u, 4.4, 5.3)), one = seg(u, 4.6, 5.7); if (gl > 0) { const o = pr(0, 0, 0), a = pr(1, 0, 0), b = pr(0, 1, 0); if (o && a && b) { ctx.save(); ctx.transform((a[0] - o[0]), (a[1] - o[1]), (b[0] - o[0]), (b[1] - o[1]), o[0], o[1]); ctx.rotate(wn); ctx.globalAlpha = 0.42 * gl; ctx.drawImage(CG.GAL(0), -GR * 1.05, -GR * 1.05, GR * 2.1, GR * 2.1); ctx.restore(); const r = o[2] * 2.6; ctx.globalAlpha = 0.34 * gl; ctx.drawImage(A.glowSprite('#ffa050'), o[0] - r, o[1] - r, r * 2, r * 2); } }
      const cool = sm(seg(u, 0.25, 1.7)); for (const q of s.gas) { const w = this.at(q, u), o = pr(w[0], w[1], w[2]); if (!o) continue; const r = q.r * o[2] * (1.5 - 0.45 * cool); if (r > H * 1.5 || o[0] < -r || o[0] > W + r || o[1] < -r || o[1] > H + r) continue; ctx.globalAlpha = lerp(0.2, 0.42, cool) * (1 - 0.55 * one) * (1 - 0.6 * seg(u, 2.4, 3.4) * cl(1.35 - Math.hypot(q.x, q.y) / (GR * 0.45))) * cl((H * 1.5 - r) / (H * 0.7)) * cl(o[3] * 0.7); ctx.save(); ctx.translate(o[0], o[1]); ctx.rotate(q.sp + u * 0.1); ctx.drawImage(V.tex('nebula', cool < 0.5 ? (q.n ? '#ff8a3a' : '#ffd070') : q.c, q.n), -r, -r, r * 2, r * 2); ctx.restore(); }
      const sp = Math.exp(-u * 1.5); if (sp > 0.03) { ctx.lineCap = 'round'; for (let i = 0; i < 90; i++) { const a = hs(i * 1.9) * TAU, d0 = (hs(i * 3.1) + u * (0.7 + hs(i * 7))) % 1.2, r0 = Math.hypot(W, H) * 0.55 * d0, r1 = r0 * (1 + 0.45 * sp); ctx.strokeStyle = A.rgb(['#fff4d8', '#ffb45a', '#ff6ab0', '#a8b8ff'][i % 4], 0.7 * sp); ctx.lineWidth = H * 0.004 * (0.3 + d0); ctx.beginPath(); ctx.moveTo(W / 2 + cs(a) * r0, H / 2 + sn(a) * r0); ctx.lineTo(W / 2 + cs(a) * r1, H / 2 + sn(a) * r1); ctx.stroke(); } }
      for (const q of s.stars) { const w = this.at(q, u), o = pr(w[0], w[1], w[2]); if (!o || o[0] < -20 || o[0] > W + 20 || o[1] < -20 || o[1] > H + 20) continue; const r = Math.min(H * 0.026, q.s * o[2] * 0.5); ctx.globalAlpha = cl(o[3] * 0.9) * (0.75 + 0.25 * sn(t * 3 + q.v * 40)) * (1 - 0.72 * one); if (r < 1.1) { ctx.fillStyle = q.c; ctx.fillRect(o[0] - 0.8, o[1] - 0.8, 1.7, 1.7); } else if (q.s > 0.3) ctx.drawImage(V.tex('glint', q.c), o[0] - r, o[1] - r, r * 2, r * 2); else { const e = r * 1.5; ctx.drawImage(A.glowSprite(q.c, 1), o[0] - e, o[1] - e, e * 2, e * 2); } }
      // the first of all shells of light, and the one star
      const sh = 1 - seg(u, 0, 0.9); if (sh > 0) { const r = Math.hypot(W, H) * 0.75 * E.outCubic(seg(u, 0, 0.9)); ctx.globalAlpha = 0.7 * sh; ctx.strokeStyle = '#fff0d0'; ctx.lineWidth = H * 0.05 * sh; ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, TAU); ctx.stroke(); }
      const o = pr(S1[0], S1[1], S1[2]), b = seg(u, 3.6, 4.6); if (b > 0) { const x = o ? o[0] : W / 2, y = o ? o[1] : H / 2, r = Math.min(H * 2.4, (o ? o[2] : H * 9) * 0.55) * b; ctx.globalAlpha = 0.85; ctx.drawImage(A.glowSprite('#4a8aff'), x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4); ctx.drawImage(A.glowSprite('#ffffff', 1), x - r * 0.36, y - r * 0.36, r * 0.72, r * 0.72); ctx.globalAlpha = 1; ctx.drawImage(V.tex('star8', '#e8f2ff'), x - r, y - r, r * 2, r * 2); }
      norm(ctx); f.fill(ctx, '#fff6e6', 1 - seg(u, 0, 0.35)); f.fill(ctx, '#cfe0ff', E.inCubic(seg(u, 5.45, 5.95)));
    },
  };
})();
