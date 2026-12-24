'use strict';
/* Aurafall — the filmed cutscene of Jackpot. The engine is js/film.js, the reels' faces are the aura's own. */
(function () {
  const A = window.A, R = A.R, CS = A.Cutscene, SIG = A.FX.SIG, SF = A.FX.K.surf, V = A.FX.V, TAU = A.TAU, E = A.ease, S = R.S, C = R.C, BY = R.by, hs = A.hash;
  const { cl, seg, lerp, sm, mixCam, mix3, WHITE, SOUTH, add, norm, on, hump, put } = CS.K, sn = Math.sin, cs = Math.cos, turn = A.angLerp, PI = Math.PI;
  const { limb, paint, ramp } = A.FX.SOLID, { FW, RR, NF, ST, WIN, STRIP, face, BLUR, BALL, GOLDC, PINK, MINT, STOP } = SIG.jackpot.parts;
  const mixPose = (a, b, k) => { const o = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) o[q] = lerp(a[q] || 0, b[q] || 0, k); return o; };

  // =====================================================================
  // JACKPOT — the lights go out and three great reels come down behind you. Seven. Seven. The third one
  // takes its time, and stops half a step short. You've seen enough: you turn your back on it. So you're
  // the last to know.
  // =====================================================================
  const DROP = [1.25, 1.52, 1.79], GO = 2.35, LAND = [3.55, 4.39], NEAR = 6.75, FALL = 7.72, CX = 7.88, BIG = 3, GAP = FW + 0.3;
  const NIGHT = [30, 36, 58], CREAM = '#ffe6b0', X = [-GAP, 0, GAP];
  // where the reels are: over and behind you, big
  const home = (p) => [p.x, p.y - 3.5, p.z + 7.9];
  // how far reel i has gone round by t, counted in faces, and how fast
  const D3 = 31.5 / 2.6095, V3 = (2.2 * D3) / (NEAR - LAND[1]);
  function at3(t) {
    const s = GO + 0.2, a = t - s; if (a <= 0) return 0; if (a < 0.3) return (V3 * a * a) / 0.6;
    if (t < LAND[1]) return V3 * (a - 0.15);
    if (t < NEAR) return 31.5 - D3 * Math.pow(1 - (t - LAND[1]) / (NEAR - LAND[1]), 2.2);
    return 31.5 + 0.5 * Math.pow(seg(t, FALL, CX), 2) + 0.012 * sn(t * 60) * seg(t, FALL - 0.4, FALL - 0.1) * (t < FALL ? 1 : 0);
  }
  function reel(i, t) {
    const e = i < 2 ? LAND[i] : CX, wob = t >= e ? 0.24 * Math.exp(-8 * (t - e)) * sn(21 * (t - e)) : 0;
    if (i === 2) return at3(t) + 8 + wob / ST;
    const s = GO + 0.1 * i, u = seg(t, s, e), v = 1 / 0.925, f = u < 0.15 ? (v * u * u) / 0.3 : v * (u - 0.075); return (i ? 5 + 27 * f : 1 + 15 * f) + wob / ST;
  }
  const speed = (i, t) => (reel(i, t) - reel(i, t - 0.02)) / 0.02;
  const FACE = (j) => SF.canvas('jpbig' + j, 372, 288, (g) => { g.scale(3, 3); face(g, j); });

  // the three of them. o: { c: centre, k: size, l: light on each, t }
  function machine(f, ctx, o) {
    const { c, k, t } = o, q = f.q, n = q < 0.5 ? 3 : 5, X0 = c[0], w = FW * k, r = RR * k, won = t >= CX;
    const dz = (i) => { const u = seg(t, DROP[i] - 0.34, DROP[i]), a = t - DROP[i]; return a < 0 ? 19 * (1 - u * u) : 0.7 * Math.abs(sn(a * 11)) * Math.exp(-6 * a); };
    const L = [];
    for (let i = 0; i < 3; i++) {
      if (t < DROP[i] - 0.34) continue; const x = X0 + X[i] * k, up = dz(i), y0 = BY(c[1], c[2] + up), p = reel(i, t), v = speed(i, t), bl = cl((v - 7.5) / 4), l = o.l[i], hit = t - (i < 2 ? LAND[i] : CX);
      ctx.fillStyle = '#241018'; ctx.fillRect(x - w / 2, y0 - r, w, r * 2);
      for (let m = 0; m < NF; m++) {
        const g = ((((m * ST - p * ST) % TAU) + TAU + PI) % TAU) - PI; if (Math.abs(g) > PI / 2 + ST / 2) continue; // 0 is on the line
        const j = STRIP[i][m], im = bl > 0.98 ? null : FACE(j), bm = bl > 0.02 ? BLUR(j) : null;
        for (let s = 0; s < n; s++) { const a = Math.min(PI / 2, g + ST / 2 - (s * ST) / n), b = Math.max(-PI / 2, g + ST / 2 - ((s + 1) * ST) / n); if (a <= b) continue; const y1 = y0 - sn(a) * r, h = (sn(a) - sn(b)) * r + 0.03; if (im) ctx.drawImage(im, 0, (s * 288) / n, 372, 288 / n, x - w / 2, y1, w, h); if (bm) { ctx.globalAlpha = im ? bl : 1; ctx.drawImage(bm, 0, (s * 96) / n, 124, 96 / n, x - w / 2, y1, w, h); ctx.globalAlpha = 1; } }
      }
      // round: dark over the top and under the bottom, and only as bright as its lamp
      const d = 1 - l, sh = ctx.createLinearGradient(0, y0 - r, 0, y0 + r); for (const [u, a] of [[0, 1], [0.12, 0.84], [0.3, 0.4], [0.42, 0.06], [0.58, 0.06], [0.72, 0.46], [0.88, 0.88], [1, 1]]) sh.addColorStop(u, `rgba(22,8,26,${(a + (1 - a) * d) * (o.sh === undefined ? 1 : o.sh)})`); ctx.fillStyle = sh; ctx.fillRect(x - w / 2 - 0.02, y0 - r - 0.05, w + 0.04, r * 2 + 0.1);
      // a seven that has landed keeps its gold frame
      if (hit >= 0) { const fh = sn(ST / 2) * r, y = y0 - sn((Math.round(p) - p) * ST) * r, F = Math.exp(-4.5 * hit), pu = 0.5 + 0.5 * sn(t * 9); ctx.globalAlpha = 0.55 + 0.45 * Math.max(F, won ? 1 : pu); ctx.strokeStyle = GOLDC; ctx.lineWidth = 0.13 * k; ctx.strokeRect(x - w / 2 + 0.1 * k, y - fh + 0.06 * k, w - 0.2 * k, fh * 2 - 0.12 * k); ctx.globalAlpha = 0.9 * F; ctx.fillStyle = i === 2 ? '#c8ffe8' : '#fff4c8'; ctx.fillRect(x - w / 2, y - fh, w, fh * 2); ctx.globalAlpha = 1; }
      const B = (u) => [c[0] + u * k, c[1], c[2] + up], ho = ramp([134 * l + 10, 78 * l + 6, 20 * l + 12], [255 * l, 206 * l, 92 * l + 8], [255, 247, 210], 0.6 * l, 0.5 * l), H = i ? [i + 0.5 - 1] : [-1.5, -0.5];
      for (const e of H) { const u = e * GAP; limb(L, [B(u - 0.15), B(u + 0.15)], [(RR + 0.2) * k, (RR + 0.2) * k], q < 0.5 ? 14 : 24, ho, { cap: 1, off: 0.5 }); }
      for (const e of [-1, 1]) if (e === i - 1) { const st = ramp([40 * l + 8, 48 * l + 8, 66 * l + 12], [168 * l, 184 * l, 204 * l], [255, 255, 255], 0.8 * l, 0.5 * l); limb(L, [B(e * 3.45), B(e * 4.0)], [0.62 * k, 0.5 * k], 10, st, { cap: 1 }); limb(L, [B(e * 4.0), B(e * 4.45), B(e * 4.75)], [0.3 * k, 0.36 * k, 0.05 * k], 10, ho); }
    }
    paint(ctx, L, null, 0);
    for (let e = 0; e < 4; e++) { const i = Math.max(0, e - 1); if (t < DROP[i] - 0.34) continue; const x = X0 + (e - 1.5) * GAP * k, y = BY(c[1], c[2] + dz(i)), rh = (RR + 0.2) * k, sh = ctx.createLinearGradient(0, y - rh, 0, y + rh); for (const [u, a] of [[0, 0.95], [0.1, 0.62], [0.27, 0.12], [0.36, 0], [0.55, 0.16], [0.78, 0.6], [0.93, 0.9], [1, 0.97]]) sh.addColorStop(u, `rgba(${Math.round(12 + 46 * o.l[i])},${Math.round(8 + 12 * o.l[i])},14,${a})`); ctx.fillStyle = sh; ctx.fillRect(x - 0.155 * k, y - rh, 0.31 * k, rh * 2); ctx.fillStyle = `rgba(255,250,220,${0.75 * o.l[i]})`; ctx.fillRect(x - 0.15 * k, y - rh * 0.36, 0.3 * k, rh * 0.05); }
    // the lamps round the hoops: a chase while they spin, all of them when they land
    const nb = 14, go = Math.floor(t * (t < GO ? 3 : t < LAND[1] ? 14 : 9)), dead = t > NEAR && t < CX; for (let e = 0; e < 4; e++) { const i = Math.max(0, e - 1); if (t < DROP[i] + 0.12) continue; const up = dz(i); for (let m = 0; m < nb; m++) { const a = (m / nb) * TAU + 0.11, u = cs(a) * C + sn(a) * S; if (u < 0.12) continue; const x = X0 + (e - 1.5) * GAP * k, y = BY(c[1] + cs(a) * (RR + 0.24) * k, c[2] + up + sn(a) * (RR + 0.24) * k), lit = won ? true : dead ? (hs(m * 3.1 + e * 7) > 0.86 && hs(Math.floor(t * 16) + m) > 0.4) : (((m - go + e) % 3) + 3) % 3 === 0; ctx.beginPath(); ctx.arc(x, y, 0.135 * k, 0, TAU); ctx.fillStyle = lit ? '#fffbe0' : '#5a2c10'; ctx.fill(); ctx.lineWidth = 0.045 * k; ctx.strokeStyle = lit ? '#ff8a2a' : '#2a1208'; ctx.stroke(); } }
    // the line it has to stop on
    const la = seg(t, GO - 0.3, GO) * (won ? 0 : 1); if (la > 0) { const y = BY(c[1], c[2]), hot = t > LAND[1] && t < NEAR ? 0.5 + 0.5 * sn(t * 14) : 0; ctx.globalAlpha = la; for (const e of [-1, 1]) { const x = X0 + e * (1.5 * GAP + 0.32) * k; ctx.beginPath(); ctx.moveTo(x - e * 0.62 * k, y); ctx.lineTo(x + e * 0.12 * k, y - 0.4 * k); ctx.lineTo(x + e * 0.12 * k, y + 0.4 * k); ctx.closePath(); ctx.fillStyle = PINK; ctx.fill(); ctx.lineWidth = 0.07 * k; ctx.strokeStyle = '#fff0f6'; ctx.stroke(); } ctx.globalAlpha = la * (0.5 + 0.4 * hot); ctx.fillStyle = PINK; ctx.fillRect(X0 - 1.5 * GAP * k, y - 0.03 * k, 3 * GAP * k, 0.06 * k); ctx.globalAlpha = 1; }
  }

  CS.FILMS.jackpot = {
    dur: 12.2, climax: CX, warm: 1.95, feet: 0.845, grow: 1.26, hush: NEAR + 0.05,
    cues: [[0.55, 'snuff'], [0.86, 'snuff'], ...DROP.map((t) => [t, 'slam']), [GO, 'whoosh', 0.9], [LAND[0], 'slam'], [LAND[0] + 0.02, 'perfect', 0], [LAND[1], 'slam'], [LAND[1] + 0.02, 'perfect', 2], [4.95, 'heartbeat'], [5.6, 'heartbeat'], [6.2, 'heartbeat'], [NEAR, 'slip'], [NEAR + 0.12, 'deny'], [FALL, 'slip'], [CX, 'slam'], [CX + 0.05, 'jackpot'], [CX + 0.1, 'whoosh', 0.7], [CX + 0.35, 'coin'], [CX + 0.6, 'coin'], [CX + 0.95, 'coin']],
    start(f) {
      const s = f.st, p = f.p, slim = f.H > f.W; s.z = Math.min(f.W / (slim ? 20.8 : 27.5), f.H / 19.4); s.full = on(p.x, p.y, p.z + 9.8, s.z); s.near = on(p.x + (slim ? 4.9 : 4.3), p.y - 3.5, p.z + 7.9, s.z * 1.42);
      f.grab('far', Object.assign({}, s.full, { zoom: s.z * 0.88 })); f.grab('map', f.wide); s.n = 0; s.tk = 0; s.F = []; s.pr = 0;
      const WIDE = () => { const x = A.rnd(-1, 1); return [[x * 11, 2.2 * Math.random() * (1 - x * x), A.rnd(0, 2)], null]; }, lo = f.q < 0.9, few = lo ? 0.34 : 1, wide = lo ? 1.45 : 1, big = (a) => a.map((v) => v * wide), M = home(p), T = [MINT, '#5ff0c0', '#1fbf92'];
      s.fx = f.fx([
        // dust knocked up as each comes to rest
        ...DROP.map((T0, i) => ({ solid: 1, add: 0, at: () => [p.x + X[i] * BIG, p.y - 2.5, 0.3], shape: { k: 'ring', r: 2.2, r0: 1 }, rate: 90, life: [0.7, 1.3], speed: [2, 6], dir: 'out', drag: 2.4, acc: [0, 0, 0.8], tex: 'billow', size: [0.8, 2.2, 3], sj: [0.6, 1.4], alpha: [0, 0.34, 0], pick: ['#8a7a68', '#6a5c58'], rot: [0, TAU], when: () => (f.t > T0 && f.t < T0 + 0.12 ? 1 : 0) })),
        // gold off each one as it lands on it
        ...[0, 1].map((i) => ({ at: () => [M[0] + X[i] * BIG, M[1] + 3, M[2] + 1], shape: { k: 'fn', fn: () => [[A.rnd(-2.8, 2.8), 0, A.rnd(-2, 2)], null] }, rate: 420, life: [0.4, 0.9], speed: [4, 13], dir: 'out', drag: 2.2, acc: [0, 0, -9], tex: 'glint', size: [0.2, 0.55, 0.05], sj: [0.5, 1.5], alpha: [1, 1, 0], pick: ['#fff3c0', GOLDC, '#ff9a3a'], when: () => (f.t > LAND[i] && f.t < LAND[i] + 0.1 ? 1 : 0) })),
      ]);
      // and then everything: the green comes up out of the floor behind you
      s.bk = f.fx([
        { solid: 1, add: 0, at: () => [p.x, p.y - 4, p.z], shape: { k: 'fn', fn: WIDE }, rate: 210 * few, life: [0.5, 0.95], speed: [9, 22], dir: 'up', spread: 0.25, drag: 0.8, tex: 'jpshade', size: big([2.0, 3.8, 2.6]), sj: [0.7, 1.35], aspect: 1.5, alpha: [0, 1, 1, 0], pick: ['#0a5a48', '#0c6e56'], rot: [-0.2, 0.2], when: () => (f.t > CX && f.t < CX + 0.42 ? 1 : 0) },
        { solid: 1, add: 0, at: () => [p.x, p.y - 4, p.z], shape: { k: 'fn', fn: WIDE }, rate: 340 * few, life: [0.5, 1], speed: [9, 24], dir: 'up', spread: 0.25, drag: 0.8, tex: 'jpflame', size: big([1.7, 3.4, 2.3]), sj: [0.6, 1.35], aspect: 1.5, alpha: [0, 1, 1, 0], pick: T, rot: [-0.2, 0.2], when: () => (f.t > CX && f.t < CX + 0.45 ? 1 : 0) },
      ]);
      s.fx2 = f.fx([
        { solid: 1, add: 0, at: () => [p.x, p.y, p.z + 2], shape: { k: 'ring', r: 6, r0: 4.6 }, rate: lo ? 70 : 150, life: [0.35, 0.7], speed: [14, 28], dir: 'out', drag: 1.8, tex: 'jpfleck', size: [0.6, 1.3, 0.5], sj: [0.5, 1.5], alpha: [1, 1, 0], pick: ['#dcfff2', '#8affd2', MINT], rot: [0, TAU], when: () => (f.t > CX && f.t < CX + 0.2 ? 1 : 0) },
        { solid: 1, add: 0, at: () => [p.x, p.y - 2, p.z + 9], shape: { k: 'fn', fn: () => [[(Math.random() < 0.5 ? -1 : 1) * A.rnd(4.2, 10), 0, A.rnd(-3, 2)], null] }, rate: lo ? 170 : 360, life: [1.4, 2.6], speed: [5, 15], dir: 'up', spread: 0.9, drag: 1.5, acc: [0, 0, -9], tex: 'jpbit', size: [0.34, 0.4, 0.34], sj: [0.6, 1.5], alpha: [1, 1, 1, 0], pick: [GOLDC, PINK, '#ffffff', MINT, '#7a5aff'], rot: [0, TAU], spin: [-10, 10], when: () => (f.t > CX && f.t < CX + 0.3 ? 1 : 0) },
      ]);
    },
    step(f, dt, t) {
      const s = f.st, p = f.p, lo = f.q < 0.9; f.yaw = turn(f.yaw, t < DROP[0] + 0.08 ? SOUTH : t < NEAR + 0.42 ? -PI / 2 + 0.001 : SOUTH, Math.min(1, dt * (t < NEAR ? 9 : 7))); if (t > CX - 0.02) f.yaw = SOUTH;
      // a click for every face that goes by
      if (t > GO && t < NEAR) { const n = Math.floor(reel(2, t) + 0.5); s.tk -= dt; if (n !== s.n && s.tk <= 0) { s.n = n; s.tk = 0.075; if (A.Audio) A.Audio.sfx('tick', n % 8); } }
      for (const T of DROP) if (t >= T && t - dt < T) f.shake = 0.75; for (const T of LAND) if (t >= T && t - dt < T) f.shake = 0.9; if (t > LAND[1] + 0.3 && t < NEAR) f.shake = Math.max(f.shake, 0.1 + 0.14 * seg(t, 5, NEAR));
      if (t >= CX && !f.worn) { f.wear(); f.shake = 2.4; const q = f.inst.st; q.b = STOP[2] + 0.02; q.t = 1; q.up = 1; q.away = (c) => this.come(f, c); }
      if (f.worn) { const q = f.inst.st; if (t >= CX + 0.5) q.away = null; if (q.b % 16 > 14.8) q.b -= 2; } // three sevens for as long as the film lasts
      // steel balls, out of all three of them
      if (t > CX && t < CX + 1.1) { s.pr += dt * (f.q < 0.5 ? 26 : lo ? 40 : 62); while (s.pr >= 1) { s.pr--; const a = A.rnd(0, TAU), v = A.rnd(5, 15); s.F.push({ x: p.x + A.rnd(-7, 7), y: p.y - 2 + A.rnd(-1, 1), z: p.z + A.rnd(6, 11), vx: cs(a) * v, vy: sn(a) * v * 0.8 + 3, vz: A.rnd(2, 13), t: 0, n: 0, r: A.rnd(0.3, 0.46) }); } }
      for (const b of s.F) { b.t += dt; b.vz -= 30 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.z < b.r * 0.7 + p.z) { b.z = b.r * 0.7 + p.z; b.vz = b.n++ < 4 ? -b.vz * 0.5 : 0; b.vx *= 0.8; b.vy *= 0.8; } } s.F = s.F.filter((b) => b.t < 2.6);
    },
    cam(f, t) {
      const s = f.st, p = f.p, e = f.end0; if (t < CX) return mixCam(mixCam(mixCam(f.from, s.full, sm(seg(t, 0.7, 1.75))), s.near, sm(seg(t, LAND[1] + 0.25, NEAR - 0.5))), s.full, sm(seg(t, NEAR + 0.12, NEAR + 0.6)));
      const c = Object.assign(on(p.x, p.y, p.z + 6.4, 1), { zoom: e.zoom * 1.12 }); return mixCam(mixCam(mixCam(s.full, c, E.outCubic(seg(t, CX, CX + 0.5))), e, sm(seg(t, CX + 0.95, CX + 1.9))), f.home, f.going());
    },
    pose(t) {
      const lk = sm(seg(t, DROP[0], DROP[0] + 0.3)), a = hump(t, LAND[0] + 0.14, 0.12), hold = sm(seg(t, LAND[1] + 0.05, LAND[1] + 0.3)), off = sm(seg(t, NEAR + 0.18, NEAR + 0.6)), j = (0.02 + 0.03 * seg(t, 5.2, NEAR)) * sn(t * 47);
      let P = { look: 0.42 * lk, dz: 0.28 * hump(t, DROP[0] + 0.1, 0.08) + 0.7 * a + 0.5 * hump(t, LAND[1] + 0.14, 0.12), armRside: 0.25 * lk + 0.9 * a, armLside: 0.25 * lk + 0.9 * a, legLside: 0.12 * lk, legRside: 0.12 * lk };
      P = mixPose(P, { look: 0.38, lean: -0.06 + j * 0.3, armR: 2.75 + j, armL: 2.75 - j, armRside: 0.42, armLside: 0.42, legLside: 0.2, legRside: 0.2 }, hold);
      return mixPose(P, { look: -0.55, lean: 0.2, armR: 0.16, armL: 0.16, armRside: 0.04, armLside: 0.04 }, off);
    },
    draw(f, ctx, t) {
      const s = f.st, p = f.p, late = t >= CX, going = f.going(), M = home(p);
      f.say(ctx, 'seven', LAND[0], LAND[0] + 0.8); f.say(ctx, 'seven', LAND[1], LAND[1] + 0.85); f.say(ctx, 'do not look away', LAND[1] + 1.0, NEAR);
      // the lights go: twice, and the second time they stay gone
      const nt = t < 0.86 ? 0.75 * (seg(t, 0.55, 0.58) - seg(t, 0.68, 0.74)) : seg(t, 0.86, 0.92), dead = late ? 0 : seg(t, NEAR, NEAR + 0.06) * (0.8 + 0.2 * Math.sign(sn(t * 41) + 0.5)), hot = seg(t, LAND[1] + 0.2, LAND[1] + 0.8) * (1 - seg(t, NEAR, NEAR + 0.05)), beat = hump(((t - 4.95) % 0.62 + 0.62) % 0.62, 0.05, 0.09);
      f.map(ctx, 'first', 1); if (f.pl.map && t > 0.2) f.map(ctx, 'map', seg(t, 0.2, 0.5)); if (f.pl.far && t > 0.92 && t < CX + 0.6) { f.map(ctx, 'far', 1 - seg(t, CX + 0.3, CX + 0.6)); }
      const lit = [0, 1, 2].map((i) => { if (late) return 1; const a = t - DROP[i] - 0.14, o = a < 0 ? 0.16 : a < 0.08 ? 1 : a < 0.14 ? 0.3 : 0.92; return lerp(o * (i < 2 ? 1 - 0.5 * hot : 1), i === 2 ? 0.5 : 0.24, dead); });
      const G = late ? [{ x: p.x, y: p.y, z: p.z + 4, r: 30, c: '#5affc8', f: (0.75 + 0.9 * (1 - seg(t, CX, CX + 0.9))) * (1 - going) }] : lit.map((l, i) => ({ x: p.x + X[i] * BIG, y: p.y + 0.5, z: p.z, r: 8.5, c: hot > 0.3 ? (i === 2 ? '#ff7ab0' : '#a83a6a') : CREAM, f: (t < DROP[i] + 0.14 ? 0 : l) * (0.62 + 0.6 * Math.exp(-5 * Math.max(0, t - (i < 2 ? LAND[i] : 99))) * (t > (LAND[i] || 99) ? 1 : 0)) }));
      f.grade(ctx, late ? mix3(NIGHT, WHITE, going) : mix3(WHITE, NIGHT, nt), G);
      // behind them: slow beams, gold and then not gold
      const bm = late ? 0.9 * (1 - seg(t, CX + 0.1, CX + 0.7)) : seg(t, GO, GO + 0.4) * (1 - dead); if (bm > 0.01) {
        const c = late ? [40, 220, 160] : mix3([120, 74, 16], [170, 18, 88], hot), al = bm * (late ? 0.8 : 0.36 + 0.14 * hot + 0.3 * hot * beat), y = BY(M[1], M[2]), rr = 24; f.world(ctx); ctx.save(); ctx.translate(p.x, y); ctx.rotate(t * 0.16); const g = ctx.createRadialGradient(0, 0, 3, 0, 0, rr); g.addColorStop(0, A.rgb(c, al)); g.addColorStop(0.55, A.rgb(c, al * 0.55)); g.addColorStop(1, A.rgb(c, 0)); ctx.fillStyle = g; ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ctx.moveTo(0, 0); ctx.lineTo(cs(a) * rr * 1.2, sn(a) * rr * 1.2); ctx.lineTo(cs(a + 0.26) * rr * 1.2, sn(a + 0.26) * rr * 1.2); } ctx.fill(); ctx.restore();
      }
      if (!late) {
        f.world(ctx); if (t > DROP[0] - 0.34) machine(f, ctx, { c: M, k: BIG, l: lit, t });
        const am = mix3([1, 1, 1], [0.26, 0.29, 0.42], nt), LC = hot > 0.3 ? [255, 120, 170] : [255, 226, 170]; f.world(ctx);
        f.you(ctx, { pose: this.pose(t), amb: am, lights: lit.map((l, i) => ({ p: [p.x + X[i] * BIG, p.y - 2.6, p.z + 8], c: LC, f: t < DROP[i] + 0.14 ? 0 : 1.25 * l, r: 8 })) });
        f.drawFx(ctx, s.fx); return;
      }
      f.drawFx(ctx, s.bk);
      this.balls(f, ctx, false); f.worn1(ctx); this.balls(f, ctx, true); f.drawFx(ctx, s.fx2); f.world(ctx);
      const w = seg(t, CX, CX + 0.8); if (w < 1) { add(ctx); ctx.save(); ctx.translate(p.x, BY(p.y, p.z)); ctx.scale(1, S); for (const [lw, a, c] of [[3.4, 0.25, '#12a880'], [0.7, 0.85, '#c8fff0']]) { ctx.strokeStyle = A.rgb(c, a * (1 - w)); ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0, 0, 2 + 30 * E.outCubic(w), 0, TAU); ctx.stroke(); } ctx.restore(); norm(ctx); }
      f.fill(ctx, '#b8ffe4', 0.72 * Math.pow(1 - seg(t, CX, CX + 0.3), 2)); f.title(ctx, CX + 1.35);
    },
    // the reels come down to size and sit over your head: drawn where the aura would draw its own
    come(f, ctx) { const p = f.p, t = f.t, k = E.inOutCubic(seg(t, CX + 0.04, CX + 0.5)), q = f.inst.st.row, to = q ? q.c : [p.x, p.y - 3, p.z + 8.8]; ctx.save(); ctx.globalAlpha = 1; machine(f, ctx, { c: home(p).map((v, i) => lerp(v, to[i], k)), k: Math.exp(lerp(Math.log(BIG), 0, k)), l: [1, 1, 1], sh: 1 - 0.75 * k, t }); ctx.restore(); },
    balls(f, ctx, front) { const im = BALL(), p = f.p; f.world(ctx); for (const b of f.st.F) { if (b.y >= p.y !== front) continue; ctx.globalAlpha = cl((2.6 - b.t) * 3); ctx.drawImage(im, b.x - b.r, BY(b.y, b.z) - b.r, b.r * 2, b.r * 2); } ctx.globalAlpha = 1; void put; void V; },
  };
})();
