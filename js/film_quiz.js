'use strict';
/* Aurafall — the filmed cutscene of Pop Quiz. The engine is js/film.js, the handwriting is the aura's own. */
(function () {
  const A = window.A, R = A.R, CS = A.Cutscene, SIG = A.FX.SIG, TAU = A.TAU, E = A.ease, S = R.S, C = R.C, BY = R.by;
  const { cl, seg, lerp, sm, mixCam, mix3, WHITE: W3, SOUTH, add, norm, on, hump } = CS.K, sn = Math.sin, cs = Math.cos, turn = A.angLerp, PI = Math.PI;
  const { limb, paint, slab, brick, pic } = A.FX.SOLID, Q = SIG.popquiz.parts, { write, wide, ink, chalk, long, ring, TICK, PEN, slate, RULER, WOOD, WOOD2, GREEN, IRON, WHITE, YEL, PNK, MNT } = Q;
  const mixPose = (a, b, k) => { const o = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) o[q] = lerp(a[q] || 0, b[q] || 0, k); return o; };

  // =====================================================================
  // POP QUIZ — somebody turns out the sun. A desk lands on you, a board rolls in, and question one goes on
  // and on until it runs off the sides. Then it is all rubbed out but for the end of it. You look at that
  // for a long time. You put your hand up.
  // =====================================================================
  const OFF = 0.55, IN0 = 0.9, IN1 = 1.75, DESK = 1.98, W0 = 2.3, W1 = 4.85, SLAP = [3.15, 4.05, 4.78], WIPE = [5.0, 5.42], ASK = [5.6, 6.15], HAND = 6.5, ANS = [6.95, 7.35], CX = 8.2;
  const DARK = [24, 38, 36], BX = 1240, BY_ = 580, BW = 17.4, BH = 8.14, LEAN = 0.5, AX = 1200, AY = 880, AW = 34, AH = 24.9;
  const home = (p) => [p.x, p.y - 4.6, p.z + 7.8];
  const LINES = [['9x-7=2x+42', 330, 82, 64], ['64-3x=7', 930, 96, 60], ['Y=6x+25', 250, 194, 58], ['8x7x6x5x4', 810, 212, 66], ['3+9-2x=?', 320, 310, 62], ['x=?', 1100, 316, 84], ['99-1+7x8', 380, 428, 72], ['WAIT', 900, 424, 70], ['6x6x6', 220, 522, 46], ['-4x+5=Y-9', 820, 528, 50]].flatMap(([T, x, y, s], i) => write(T, x, y, s, i)).concat([ring(700, 316, 62, 54), [[640, 350], [770, 350], [770, 260], [640, 350]], ring(1100, 316, 128, 62)]);
  const AIR = [['7x-3=?', 120, 200, 58], ['5x5', 1080, 150, 66], ['2x+2=?', 1090, 330, 52], ['99', 110, 380, 70], ['x=8-Y', 150, 560, 50], ['36-x', 1070, 520, 60], ['NO', 1090, 690, 62], ['4+4+4', 130, 730, 46], ['1x2x3x4x5x6', 600, 74, 54]].flatMap(([T, x, y, s], i) => write(T, x, y, s, i + 30));
  const sum = (L) => L.reduce((n, P) => n + long(P), 0), LB = sum(LINES), LA = sum(AIR), QT = 150, XQ = BX / 2 - (wide('1+1=2') * QT) / 2, ONE = write('1+1=', XQ + (wide('1+1=') * QT) / 2, BY_ * 0.5, QT, 4), TX = XQ + (wide('1+1=') + 0.2) * QT + (wide('2') * QT) / 2, TWO = write('2', TX, BY_ * 0.5, QT, 7), LO = sum(ONE), LT = sum(TWO);
  const WIN = (() => { const T = 'YOU WIN!', O = []; let u = -wide(T) / 2; [...T].forEach((c, i) => { if (c !== ' ') O.push({ P: PEN[c], x: u, w: wide(c), c: [YEL, PNK, MNT, 0, YEL, MNT, PNK, WHITE][i], i }); u += wide(c) + 0.2; }); return O; })();

  // the board. o: { x: how far to the side it still is, l: how lit }
  function board(f, ctx, o) {
    const s = f.st, p = f.p, c = home(p), sh = 0.14 * Math.exp(-6 * s.hit) * sn(s.hit * 46), O = [c[0] + o.x, c[1], c[2] + sh + 0.1 * Math.abs(sn(o.x * 1.7)) * (o.x ? 1 : 0)], U = [0, -sn(LEAN), cs(LEAN)], N = [0, cs(LEAN), sn(LEAN)], X = [1, 0, 0], L = [], at = (x, y, z) => [O[0] + x, O[1] + U[1] * y + N[1] * z, O[2] + U[2] * y + N[2] * z], v = (d, m) => d.map((e) => e * m);
    s.at = (x, y, z = 0.1) => at((x / BX - 0.5) * BW, (0.5 - y / BY_) * BH, z);
    for (const q of [-1, 1]) { const a = at(q * 6.4, -BH / 2, -0.4), b = [O[0] + q * 7.4, O[1] - 0.3, p.z + 0.6]; limb(L, [a, b], [0.34, 0.3], 4, WOOD2, { off: 0.5 }); limb(L, [[b[0] - 0.2, b[1], b[2]], [b[0] + 0.2, b[1], b[2]]], [0.6, 0.6], 12, IRON, { cap: 1 }); }
    slab(L, O, v(X, BW / 2), v(U, BH / 2), v(N, 0.14), GREEN); paint(ctx, L, null, 0);
    const m = at(0, 0, 0.16), a = at(BW / 2, 0, 0.16), b = at(0, -BH / 2, 0.16); pic(ctx, A.FX.K.surf.canvas('pqbig', 620, 290, (g, w, h) => slate(g, w, h, 3)), m, a, b); pic(ctx, s.cv, m, a, b);
    const F = [], q = (x, y, hx, hy) => slab(F, at(x, y, 0.12), v(X, hx), v(U, hy), v(N, 0.32), WOOD); q(0, BH / 2 + 0.16, BW / 2 + 0.5, 0.3); q(0, -BH / 2 - 0.16, BW / 2 + 0.5, 0.3); q(-BW / 2 - 0.2, 0, 0.3, BH / 2); q(BW / 2 + 0.2, 0, 0.3, BH / 2); slab(F, at(0, -BH / 2 - 0.4, 0.7), v(X, 6), v(U, 0.14), v(N, 0.5), WOOD2); paint(ctx, F, null, 0);
    const k = (1 - o.l) * 0.74; if (k > 0.01) { const e = BW / 2 + 0.55, y0 = at(0, BH / 2 + 0.5, 0.2), y1 = at(0, -BH / 2 - 0.6, 0.6); ctx.fillStyle = `rgba(6,14,14,${k})`; ctx.fillRect(O[0] - e, BY(y0[1], y0[2]), e * 2, BY(y1[1], y1[2]) - BY(y0[1], y0[2])); }
    // the chalk
    if (s.pen) { const T = [], w = s.at(s.pen[0], s.pen[1], 0.2), j = 0.1 * sn(f.t * 70) * o.sh; limb(T, [[w[0] + j, w[1], w[2]], [w[0] + 0.7 + j, w[1] + 1.1, w[2] + 1.15]], [0.2, 0.26], 7, Q.CHK, { cap: 1 }); paint(ctx, T, null, 0); s.tip = w; } else s.tip = null;
    if (s.dust) { const T = [], w = s.at(s.dust[0], s.dust[1], 0.6); slab(T, [w[0], w[1] + 0.25, w[2] + 0.2], [0.9, 0, 0], v(U, 2.1), v(N, 0.24), WOOD); slab(T, w, [0.9, 0, 0], v(U, 2.1), v(N, 0.3), Q.FELT); paint(ctx, T, null, 0); s.rub = w; } else s.rub = null;
  }
  // somewhere to sit, and somewhere to put your elbows. dz: how far off the ground it still is
  function furniture(ctx, p, dz, which, o = {}) {
    const L = [], x = p.x + (o.x || 0), y = p.y + (o.y || 0), z = p.z + dz; if (which === 'stool') { for (const a of [-1, 1]) for (const b of [-1, 1]) brick(L, x + a * 0.5 - 0.08, x + a * 0.5 + 0.08, y + b * 0.45 - 0.08, y + b * 0.45 + 0.08, z, z + 0.85, IRON); brick(L, x - 0.75, x + 0.75, y - 0.68, y + 0.68, z + 0.82, z + 1.04, WOOD); } else { y; for (const a of [-1, 1]) for (const b of [-1, 1]) brick(L, x + a * 1.7 - 0.09, x + a * 1.7 + 0.09, y - 2.35 + b * 0.75 - 0.09, y - 2.35 + b * 0.75 + 0.09, z, z + 1.75, IRON); brick(L, x - 1.95, x + 1.95, y - 3.35, y - 1.3, z + 1.72, z + 2.02, WOOD); brick(L, x - 0.9, x + 0.55, y - 2.9, y - 1.75, z + 2.02, z + 2.06, () => '#f4f8f0'); }
    L.sort((a, b) => a.d - b.d); paint(ctx, L, null, 0, 'rgba(30,16,8,0.55)');
  }
  // the big ruler, from the top corner of the room
  function strict(f, ctx, t) {
    let a = 0.95 * sm(seg(t, W0 + 0.15, W0 + 0.55)); for (const T of SLAP) { const u = t < T ? 1 - seg(t, T - 0.1, T) : seg(t, T + 0.12, T + 0.5); a = Math.min(a, t < T ? (t > T - 0.1 ? 0.95 * u : 9) : 0.95 * sm(u)); } const late = seg(t, HAND, HAND + 0.5); a += 0.35 * late + 0.02 * late * sn(t * 40); const inn = sm(seg(t, W0, W0 + 0.35)) * (1 - 0.0 * late); if (inn <= 0) return;
    const p = f.p, P = [p.x + 11.2 + 9 * (1 - inn), BY(p.y, p.z) - 9.4], T = [p.x + 2.1, BY(p.y - 2.3, p.z + 2.05)], an = Math.atan2(T[1] - P[1], p.x + 2.1 - (p.x + 11.2)) + a, len = 11.6, wd = 1.75; ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(an); ctx.fillStyle = 'rgba(4,10,10,0.4)'; ctx.fillRect(0.3, -wd / 2 + 0.5, len, wd); ctx.fillStyle = '#9a6216'; ctx.fillRect(0, -wd / 2 - 0.16, len, wd + 0.16); ctx.scale(-1, -1); ctx.drawImage(RULER(), -len, -wd / 2, len, wd); ctx.strokeStyle = 'rgba(70,38,8,0.9)'; ctx.lineWidth = 0.07; ctx.strokeRect(-len, -wd / 2, len, wd); ctx.restore();
  }

  CS.FILMS.popquiz = {
    dur: 12.9, climax: CX, warm: 2.05, feet: 0.845, grow: 1.22, hush: ASK[1],
    cues: [[0.3, 'perfect', 3], [0.42, 'perfect', 0], [OFF, 'snuff'], [IN0, 'whoosh', 0.9], [IN1, 'slam'], [DESK, 'slam'], ...SLAP.map((t) => [t, 'slam']), ...SLAP.map((t) => [t, 'snap']), [WIPE[0], 'whoosh', 0.5], [WIPE[1] + 0.05, 'snuff'], [6.3, 'tick', 2], [6.62, 'tick', 1], [7.6, 'heartbeat'], [CX, 'slam'], [CX + 0.02, 'perfect', 6], [CX + 0.12, 'quest'], [CX + 0.25, 'jackpot'], [CX + 0.1, 'whoosh', 0.7]],
    start(f) {
      const s = f.st, p = f.p, slim = f.H > f.W; s.z = Math.min(f.W / (slim ? 21.4 : 27.5), f.H / 19.4); s.full = on(p.x, p.y, p.z + 9.4, s.z); s.near = on(p.x, p.y - 2.6, p.z + 5.9, s.z * (slim ? 1.34 : 1.33)); f.grab('far', Object.assign({}, s.full, { zoom: s.z * 0.88 })); f.grab('map', f.wide);
      s.cv = CS.K.canvas(BX, BY_); s.g = s.cv.getContext('2d'); s.ca = CS.K.canvas(AX, AY); s.ga = s.ca.getContext('2d'); s.hit = 9; s.tk = 0; s.last = 0; s.pen = s.dust = s.tip = s.rub = null; s.at = (x, y) => [p.x, p.y - 4, p.z + 8];
      const few = f.q < 0.9 ? 0.45 : 1, M = home(p), D = ['#e6f4e8', '#bcdcc6', '#9ccab0'];
      s.fx = f.fx([
        { solid: 1, add: 0, at: () => s.tip || M, rate: 55 * few, when: () => (s.tip ? 1 : 0), life: [0.25, 0.6], speed: [1.5, 4], dir: 'down', spread: 1, acc: [0, 0, -5], tex: 'pqdust', size: [0.1, 0.26, 0.14], sj: [0.5, 1.5], alpha: [0.9, 0.6, 0], pick: D },
        { solid: 1, add: 0, at: () => s.rub || M, shape: { k: 'fn', fn: () => [[0, 0, A.rnd(-2.6, 2.6)], null] }, rate: 190 * few, when: () => (s.rub ? 1 : 0), life: [0.6, 1.3], speed: [1, 5], dir: 'down', spread: 1, drag: 1.2, tex: 'pqdust', size: [0.8, 2.8, 3.6], sj: [0.6, 1.3], alpha: [0.8, 0.6, 0], pick: D, rot: [0, TAU] },
        // dust off the floor when something lands on it
        ...[[IN1, M, 7], [DESK, [p.x, p.y - 1.4, 0], 2]].map(([T, c, r]) => ({ solid: 1, add: 0, at: () => [c[0], c[1], p.z + 0.3], shape: { k: 'ring', r, r0: r * 0.6 }, rate: 110 * few, life: [0.7, 1.3], speed: [2, 6], dir: 'out', drag: 2.4, acc: [0, 0, 0.8], tex: 'pqdust', size: [0.8, 2.2, 3], sj: [0.6, 1.4], alpha: [0, 0.5, 0], pick: ['#9aa89c', '#7c8a80'], rot: [0, TAU], when: () => (f.t > T && f.t < T + 0.13 ? 1 : 0) })),
        ...SLAP.map((T) => ({ solid: 1, add: 0, at: () => [p.x + 1.6, p.y - 2.2, p.z + 2.2], rate: 190 * few, life: [0.4, 0.9], speed: [3, 9], dir: 'out', drag: 3, tex: 'pqdust', size: [0.3, 0.95, 1.1], sj: [0.6, 1.4], alpha: [0.85, 0.5, 0], pick: D, rot: [0, TAU], when: () => (f.t > T && f.t < T + 0.09 ? 1 : 0) })),
      ]);
      s.fx2 = f.fx([
        { solid: 1, add: 0, at: () => [p.x, p.y - 3, p.z + 5], shape: { k: 'fn', fn: () => { const a = A.rnd(0, TAU); return [[cs(a) * 5, 0, sn(a) * 3], [cs(a), 0.1, sn(a)]]; } }, rate: 300 * few, life: [0.7, 1.5], speed: [6, 17], dir: 'out', drag: 2.2, tex: 'pqdust', size: [1.6, 4, 5], sj: [0.6, 1.3], alpha: [0.9, 0.6, 0], pick: D, rot: [0, TAU], when: () => (f.t > CX && f.t < CX + 0.2 ? 1 : 0) },
        { solid: 1, add: 0, at: () => [p.x, p.y, p.z + 5], shape: { k: 'sphere', r: 2 }, rate: 330 * few, life: [1.3, 2.5], speed: [9, 21], dir: 'up', spread: 1.25, drag: 1.2, acc: [0, 0, -13], tex: 'pqstar', size: [0.4, 1, 0.9, 0.3], sj: [0.6, 1.4], alpha: [1, 1, 1, 0], pick: ['#ffcf3a', '#ffcf3a', PNK, '#8ae6b4', '#ffffff'], rot: [0, TAU], spin: [-7, 7], when: () => (f.t > CX && f.t < CX + 0.3 ? 1 : 0) },
        { solid: 1, add: 0, at: () => [p.x, p.y - 2, p.z + 6], shape: { k: 'sphere', r: 3 }, rate: 130 * few, life: [1.2, 2.2], speed: [5, 14], dir: 'out', drag: 1.6, acc: [0, 0, 1], tex: 'pqdood', size: [0.5, 1.3, 1.2, 0.3], sj: [0.7, 1.4], alpha: [1, 1, 1, 0], pick: [WHITE, YEL, PNK, MNT], rot: [-0.6, 0.6], spin: [-2, 2], when: () => (f.t > CX && f.t < CX + 0.25 ? 1 : 0) },
      ]);
    },
    step(f, dt, t) {
      const s = f.st, p = f.p, t0 = s.last; s.last = t; s.hit += dt; s.pen = s.dust = null; f.yaw = turn(f.yaw, t < CX - 0.02 && t > IN0 + 0.15 ? -PI / 2 + 0.001 : SOUTH, Math.min(1, dt * 9)); if (t > CX - 0.02) f.yaw = SOUTH;
      const run = (a, b, g, L, l, w, c, e = 1) => { if (t < a || t0 >= b) return null; const u0 = Math.pow(cl((t0 - a) / (b - a)), e) * l, u1 = Math.pow(cl((t - a) / (b - a)), e) * l; return u1 > u0 ? ink(g, L, u0, u1, w, c) : null; };
      if (t < CX) { s.pen = run(W0, W1, s.g, LINES, LB, 8.5, WHITE, 1.9) || run(ASK[0], ASK[1], s.g, ONE, LO, 19, WHITE) || run(ANS[0], ANS[1], s.g, TWO, LT, 21, YEL) || (t > HAND + 0.1 && t < ANS[0] ? [TX - 30, BY_ * 0.36] : null); run(W0 + 0.9, W1, s.ga, AIR, LA, 6, WHITE, 1.6); }
      if (t > WIPE[0] && t < WIPE[1]) { const u = (t - WIPE[0]) / (WIPE[1] - WIPE[0]), x = BX * u; s.dust = [x, BY_ * (0.5 + 0.1 * sn(u * 20))]; for (const [g, w, h, k] of [[s.g, BX, BY_, 0.96], [s.ga, AX, AY, 1]]) { g.globalCompositeOperation = 'destination-out'; g.globalAlpha = k; g.fillRect(0, 0, w * u, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }
      if (t >= WIPE[1] && t0 < WIPE[1]) { s.g.clearRect(0, 0, BX, BY_); s.ga.clearRect(0, 0, AX, AY); }
      if (t > W0 && t < W1) { s.tk -= dt; if (s.tk <= 0) { s.tk = lerp(0.16, 0.06, seg(t, W0, W1)); if (A.Audio) A.Audio.sfx('tick', Math.floor(Math.random() * 5)); } } else if (t > ASK[0] && t < ANS[1] && s.pen && (t < ASK[1] || t > ANS[0])) { s.tk -= dt; if (s.tk <= 0) { s.tk = 0.13; if (A.Audio) A.Audio.sfx('tick', 0); } }
      for (const T of [IN1, DESK]) if (t >= T && t - dt < T) f.shake = 0.7; for (const T of SLAP) if (t >= T && t - dt < T) { f.shake = 1.1; s.hit = 0; }
      if (t >= CX && !f.worn) { f.wear(); f.shake = 2.2; const q = f.inst.st; q.t = 0.12; q.q = Q.T4; q.n = 4; q.win = 0; q.g.clearRect(0, 0, 600, 400); const k = 104, a = 560 / 2 - (wide('1+1=2') * k) / 2; ink(q.g, write('1+1=', a + (wide('1+1=') * k) / 2, 171, k, 4), 0, 1e9, 13, WHITE); ink(q.g, write('2', a + (wide('1+1=') + 0.2) * k + (wide('2') * k) / 2, 171, k, 13), 0, 1e9, 14, YEL); }
      if (f.worn) { const q = f.inst.st; if (q.q > Q.T4 + 1.1) q.q = Q.T4 + 1.1; if (t < CX + 2.1 && q.win > 1.1) { q.win -= 1.24; } } void chalk; void TICK;
    },
    cam(f, t) {
      const s = f.st, p = f.p, e = f.end0; if (t < CX) { const a = mixCam(f.from, s.full, sm(seg(t, 0.6, 1.7))), b = mixCam(a, s.near, 0.3 * sm(seg(t, W0, W1)) + 0.7 * sm(seg(t, WIPE[1], ASK[1]))); return Object.assign({}, b, { zoom: b.zoom * (1 + 0.1 * seg(t, ASK[1], CX)) }); }
      const c = Object.assign({}, s.full, { zoom: s.z * 1.02 }); return mixCam(mixCam(mixCam(Object.assign({}, s.near, { zoom: s.near.zoom * 1.1 }), c, E.outCubic(seg(t, CX, CX + 0.3))), e, sm(seg(t, CX + 1.75, CX + 2.6))), f.home, f.going());
    },
    pose(t) {
      const sit = sm(seg(t, DESK - 0.1, DESK + 0.08)), pan = sm(seg(t, W0 + 0.5, W0 + 0.95)) * (1 - sm(seg(t, WIPE[1] - 0.1, WIPE[1] + 0.3))), up = sm(seg(t, HAND, HAND + 0.3)), j = 0.05 * sn(t * 33), flinch = SLAP.reduce((m, T) => m + hump(t, T + 0.08, 0.09), 0);
      let P = { look: 0.3 * seg(t, IN0, IN0 + 0.3), armRside: -0.06, armLside: 0.06 }; P = mixPose(P, { dz: -0.62, legL: 1.5, legR: 1.5, armL: 0.95, armR: 0.95, armLside: 0.16, armRside: -0.16, look: 0.3, lean: 0.04 }, sit);
      P = mixPose(P, { dz: -0.62, legL: 1.5, legR: 1.5, armL: 2.5 + j, armR: 2.5 - j, armLside: -0.34, armRside: 0.34, look: 0.12 + j, lean: 0.14 }, pan); P = mixPose(P, { dz: -0.56, legL: 1.5, legR: 1.5, armL: 0.95, armR: 3.08, armLside: 0.16, armRside: 0.06 + 0.5 * j, look: 0.34, lean: -0.02, roll: -0.05 }, up); P.dz += 0.5 * flinch + 0.25 * hump(t, DESK + 0.05, 0.07); return P;
    },
    draw(f, ctx, t) {
      const s = f.st, p = f.p, late = t >= CX, going = f.going(), nt = t < 0.62 ? 0.7 * seg(t, OFF, OFF + 0.05) : 0.7 + 0.3 * seg(t, 0.7, 0.8), calm = sm(seg(t, WIPE[1] - 0.1, WIPE[1] + 0.3));
      f.say(ctx, 'question one', W0 - 0.1, W0 + 0.95); f.say(ctx, 'show your working', W0 + 1.1, W1); f.say(ctx, 'one mark', ASK[1] - 0.3, HAND + 0.35);
      f.map(ctx, 'first', 1); if (f.pl.map && t > 0.2) f.map(ctx, 'map', seg(t, 0.2, 0.5)); if (f.pl.far && t > 0.9 && t < CX + 2.2) f.map(ctx, 'far', 1 - seg(t, CX + 1.7, CX + 2.2));
      f.grade(ctx, late ? mix3(DARK, W3, going) : mix3(W3, DARK, nt), late ? [{ x: p.x, y: p.y, z: p.z + 4, r: 26, c: '#8affc0', f: (0.7 + 0.9 * (1 - seg(t, CX, CX + 0.9))) * (1 - going) }] : [{ x: p.x, y: p.y - 0.6, z: p.z, r: 8.6, c: '#fff2cc', f: 0.95 * nt * seg(t, 0.8, 1), flat: 1 }, { x: p.x, y: p.y - 4, z: p.z, r: 15, c: '#4a8a70', f: 0.5 * seg(t, IN0, IN1) }]);
      f.world(ctx);
      if (!late) {
        // what would not fit on the board
        if (t > W0 + 0.8 && t < WIPE[1]) { ctx.globalAlpha = 0.6; ctx.drawImage(s.ca, p.x - AW / 2, BY(p.y - 7, p.z + 8.6) - AH / 2, AW, AH); ctx.globalAlpha = 1; }
        const x = 27 * (1 - E.outCubic(seg(t, IN0, IN1 - 0.05))) ; if (t > IN0) board(f, ctx, { x: x < 0.01 ? 0 : x, l: 0.72 + 0.28 * calm, sh: t > HAND && t < ANS[0] ? 1 : 0 });
        f.drawFx(ctx, s.fx); f.world(ctx);
        const fall = (T) => { const a = t - T; return a < 0 ? 15 * (1 - Math.pow(seg(t, T - 0.3, T), 2)) : 0.5 * Math.abs(sn(a * 13)) * Math.exp(-8 * a); }, dz = fall(DESK); if (t > DESK - 0.3) { furniture(ctx, p, dz, 'desk'); furniture(ctx, p, dz, 'stool'); }
        f.you(ctx, { pose: this.pose(t), amb: mix3([1, 1, 1], [0.34, 0.44, 0.44], nt), lights: [{ p: [p.x - 2, p.y + 4, p.z + 12], c: [255, 242, 208], f: 1.05 * nt, r: 12 }] });
        f.world(ctx); strict(f, ctx, t);
        // the light over your desk
        const g = ctx.createLinearGradient(0, BY(p.y, p.z + 20), 0, BY(p.y, p.z)); g.addColorStop(0, 'rgba(255,244,210,0)'); g.addColorStop(1, `rgba(255,244,210,${0.1 * nt * seg(t, 0.8, 1)})`); add(ctx); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(p.x - 1.2, BY(p.y, p.z + 20)); ctx.lineTo(p.x + 1.2, BY(p.y, p.z + 20)); ctx.lineTo(p.x + 5.4, BY(p.y, p.z)); ctx.lineTo(p.x - 5.4, BY(p.y, p.z)); ctx.fill(); norm(ctx); return;
      }
      f.drawFx(ctx, s.fx2); f.worn1(ctx); f.world(ctx);
      const a = t - CX; if (a < 1) { const o = { y: 4 * a, x: -5 * a }, z = 9 * a - 11 * a * a; ctx.globalAlpha = 1 - seg(a, 0.7, 1); ctx.save(); const q = BY(p.y - 2.3 + o.y, p.z + z); ctx.translate(p.x + o.x, q); ctx.rotate(-5 * a); ctx.translate(-p.x - o.x, -q); furniture(ctx, p, z, 'desk', { x: o.x, y: 2.3 + o.y }); ctx.restore(); ctx.globalAlpha = 1; }
      // YOU WIN!
      const out = sm(seg(t, CX + 1.75, CX + 2.15)); if (out < 1) { const k = Math.min(2.25, (f.W * 0.9) / s.z / wide('YOU WIN!')), y0 = BY(p.y, p.z + 19.6) - 5 * out; ctx.lineCap = ctx.lineJoin = 'round'; for (const l of WIN) { const u = a - 0.05 - 0.07 * l.i; if (u <= 0) continue; const z = k * (1 + 0.45 * Math.exp(-10 * u) * cs(u * 17)) * (1 - 0.3 * out), hop = -0.55 * Math.pow(Math.max(0, sn(t * 6 - l.i * 0.6)), 2), cx = p.x + (l.x + l.w / 2) * k; ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(cx, y0 + hop); ctx.rotate(0.07 * sn(t * 5 + l.i * 2)); ctx.scale(z, z); ctx.beginPath(); for (const P of l.P) P.forEach((q, i) => (i ? ctx.lineTo(q[0] - l.w / 2, q[1] - 0.75) : ctx.moveTo(q[0] - l.w / 2, q[1] - 0.75))); for (const [w, c] of [[0.5, '#0f3526'], [0.3, l.c], [0.1, 'rgba(255,255,255,0.75)']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); } ctx.restore(); } ctx.globalAlpha = 1; }
      f.fill(ctx, '#f0fff4', 0.85 * Math.pow(1 - seg(t, CX, CX + 0.3), 2)); f.title(ctx, CX + 2.35);
    },
  };
  void S; void C;
})();
