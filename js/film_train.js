'use strict';
/* Aurafall — the filmed cutscene of Ghost Train. The engine is js/film.js; the rolling stock is the aura's own. */
(function () {
  const A = window.A, R = A.R, CS = A.Cutscene, SIG = A.FX.SIG, TAU = A.TAU, E = A.ease, S = R.S, C = R.C, BY = R.by;
  const { cl, seg, lerp, sm, mixCam, mix3, WHITE: W3, SOUTH, add, norm, on, hump } = CS.K, sn = Math.sin, cs = Math.cos, turn = A.angLerp, PI = Math.PI, hs = A.hash;
  const { paint } = A.FX.SOLID, { engine, coach, bx, LN, GAP, BONE, CASE, STRAP, BRASS } = SIG.ghosttrain.parts, V = A.FX.V;
  const mixPose = (a, b, k) => { const o = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) o[q] = lerp(a[q] || 0, b[q] || 0, k); return o; };

  // =====================================================================
  // GHOST TRAIN — the last one has gone, and then the line starts putting itself down, out of the fog, up to
  // your feet. There is a light a long way off. It does not stop here. It goes in, every carriage of it, and
  // you stand there and wait for it to come out of the other side.
  // =====================================================================
  const DIM = 0.5, CASEIN = 0.95, LAY = [1.15, 2.7], LAMP = 2.9, CALL = 3.35, STOPT = 4.55, HIT = 5.7, SZ = 2.55, V0 = 39, NC = 9, CAR = (LN[1] + GAP) * SZ, END = HIT + (LN[0] * SZ + NC * CAR) / V0, HIC = END + 0.85, CX = END + 1.95;
  const DARK = [26, 22, 52], SP = 1.55, N = 24, FAR = -N * SP;
  const nose = (t) => (t - HIT) * V0; // how far past you its front would be
  const chest = (p) => [p.x, p.y, p.z + 2.5];
  // everything that gets to you goes in
  const into = (p) => { const c = chest(p); return (x, y, z) => { const w = cl((y - (c[1] - 6.5)) / 6.2), k = w * w * (3 - 2 * w); return [lerp(x, c[0], k), y > c[1] ? c[1] : y, lerp(z, c[2], k)]; }; };
  function train(f, ctx, t) {
    const p = f.p, g = into(p), y0 = p.y + nose(t), G = [], o = { q: f.q, g: 1, t, w: -nose(t) / (0.44 * SZ) };
    for (let i = 0; i <= NC; i++) { const l = i ? LN[1] : LN[0], c = y0 - (i ? LN[0] * SZ + GAP * SZ + (i - 0.5) * CAR - (GAP * SZ) / 2 : (l * SZ) / 2); if (c - l * SZ > p.y || c + l * SZ < p.y - 30) continue; const L = [], m = (a, r, u) => g(p.x + r * SZ, c + a * SZ, p.z + 0.15 + u * SZ + 0.05 * sn(t * 40 + i)); if (i) coach(L, m, Object.assign({ i, last: i === NC }, o)); else engine(L, m, o); L.sort((a, b) => a.d - b.d); G.push([c, L]); }
    G.sort((a, b) => a[0] - b[0]); for (const [, L] of G) paint(ctx, L, null, 0);
  }
  // the line: k counts back from your feet
  function line(f, ctx, t) {
    const p = f.p, L = [], rl = []; for (let k = N; k >= 0; k--) { const T = lerp(LAY[0], LAY[1], Math.pow(1 - k / N, 0.8)), a = t - T; if (a < -0.16) { rl.push(null); continue; } const off = t - (END + 0.25 + 0.035 * k), dz = a < 0 ? 6 * (-a / 0.16) : 0.22 * Math.abs(sn(a * 16)) * Math.exp(-9 * a), dn = off > 0 ? -9 * off * off : 0; if (off > 0.6) { rl.push(null); continue; } const y = p.y - 0.5 - k * SP, al = off > 0 ? 1 - off / 0.6 : 1, tw = off > 0 ? off * 2.4 * (hs(k) > 0.5 ? 1 : -1) : 0, w = al; bx(L, (a1, r, u) => [p.x + (r * cs(tw) - u * sn(tw)) * w, y + a1, p.z + 0.1 + dz + dn + (r * sn(tw) + u * cs(tw)) * w], -0.34, 0.34, -2.3, 2.3, -0.12, 0.12, BONE); rl.push(a > 0 ? [y, p.z + 0.26 + dz + dn, off > 0 ? Math.max(0, 1 - off / 0.22) : 1] : null); }
    paint(ctx, L, null, 0, 'rgba(40,30,80,0.5)'); ctx.lineCap = 'round'; const hot = seg(t, 4.6, HIT) * (1 - seg(t, END, END + 0.3)); for (let i = 0; i < rl.length - 1; i++) { const a = rl[i], b = rl[i + 1]; if (!a || !b) continue; for (const s of [-1, 1]) for (const [w, c] of [[0.5, '#3a2c70'], [0.32, hot > 0.5 ? '#ffd9a0' : '#b79cff'], [0.13, '#ffffff']]) { ctx.globalAlpha = Math.min(a[2], b[2]); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(p.x + s * 1.35, BY(a[0], a[1])); ctx.lineTo(p.x + s * 1.35, BY(b[0], b[1])); ctx.stroke(); } } ctx.globalAlpha = 1;
  }
  function bag(f, ctx, t) { const p = f.p, a = t - CASEIN, L = [], go = seg(t, HIT + 0.25, HIT + 0.7), c = chest(p), x = lerp(p.x + 2.3, c[0], go * go), y = lerp(p.y + 0.5, c[1], go), z = p.z + (a < 0 ? 12 * seg(t, CASEIN, CASEIN - 0.3) : 0.35 * Math.abs(sn(a * 14)) * Math.exp(-9 * a)) + (go ? 3.4 * sn(go * PI * 0.8) : 0), k = 1 - 0.95 * go, r = go * 7, m = (q, w, u) => { const X = q * cs(r) - u * sn(r), U = q * sn(r) + u * cs(r); return [x + X * k, y + w * k, z + 0.5 + U * k]; }; if (go >= 1) return; bx(L, m, -0.78, 0.78, -0.27, 0.27, -0.44, 0.44, CASE); for (const q of [-0.42, 0.42]) bx(L, m, q - 0.07, q + 0.07, -0.29, 0.29, -0.46, 0.46, STRAP, { d: 0.05 }); for (const q of [-0.74, 0.74]) for (const u of [-0.4, 0.4]) bx(L, m, q - 0.07, q + 0.07, -0.29, 0.29, u - 0.07, u + 0.07, BRASS, { d: 0.08 }); bx(L, m, -0.2, 0.2, -0.05, 0.05, 0.44, 0.54, STRAP); L.sort((u, v) => u.d - v.d); paint(ctx, L, null, 0); }

  CS.FILMS.ghosttrain = {
    dur: CX + 4.9, climax: CX, warm: 2.3, feet: 0.775, grow: 1.03, hush: END + 0.1,
    cues: [[DIM, 'snuff'], [CASEIN, 'slam'], [LAMP, 'swell'], [CALL, 'whistle'], [STOPT + 0.1, 'whistle'], [HIT - 1.15, 'swell'], [HIT, 'slam'], [HIT + 0.02, 'boom'], [HIT + 0.1, 'thunder'], ...Array.from({ length: NC }, (_, i) => [HIT + (LN[0] * SZ + i * CAR) / V0, 'chuff', 1]), [END, 'snuff'], [END + 0.3, 'tick', 0], [HIC, 'plop'], [CX - 0.75, 'heartbeat'], [CX - 0.32, 'heartbeat'], [CX, 'slam'], [CX + 0.05, 'whistle'], [CX + 0.1, 'whoosh', 0.8], [CX + 0.4, 'chuff'], [CX + 0.7, 'chuff'], [CX + 1.0, 'chuff'], [CX + 1.3, 'chuff', 0.7], [CX + 1.6, 'chuff', 0.5]],
    start(f) {
      const s = f.st, p = f.p, slim = f.H > f.W; s.z = Math.min(f.W / (slim ? 17 : 27.5), f.H / 19.4); s.full = on(p.x, p.y - 2.2, p.z + 5.4, s.z); s.near = on(p.x, p.y, p.z + 3.4, s.z * (slim ? 1.3 : 1.7)); f.grab('far', Object.assign({}, s.full, { zoom: s.z * 0.86 })); f.grab('map', f.wide); s.k = -1; s.ch = 0;
      const few = f.q < 0.9 ? 0.45 : 1, FOG = ['#b9a8ec', '#8f7ccc', '#cfc2f6'], c = chest(p);
      s.fog = f.fx([
        { solid: 1, add: 0, at: () => [p.x, p.y - 15, p.z], shape: { k: 'fn', fn: () => [[A.rnd(-16, 16), A.rnd(-7, 5), A.rnd(0, 3)], null] }, rate: 24 * few, life: [1.8, 3], speed: [0.4, 1.6], dir: [0.3, 1, 0], tex: 'gtsmoke', size: [3, 6, 7], sj: [0.7, 1.3], aspect: 0.7, alpha: [0, 0.36, 0], pick: FOG, rot: [-0.4, 0.4], when: () => (f.t > 0.6 && f.t < END ? 1 : 0) },
      ]);
      s.mist = f.fx([
        { solid: 1, add: 0, at: () => [p.x, p.y, p.z], shape: { k: 'fn', fn: () => [[A.rnd(-14, 14), A.rnd(-8, 6), 0.3], null] }, rate: 12 * few, life: [1.8, 2.8], speed: [0.2, 0.9], dir: [0.8, 0.2, 0.1], tex: 'gtsmoke', size: [1.6, 3.4, 4], sj: [0.7, 1.3], aspect: 0.5, alpha: [0, 0.2, 0], pick: FOG, when: () => (f.t > 0.6 && f.t < CX ? 1 : 0) },
        // the engine's own, thrown back over the carriages
        { solid: 1, add: 0, at: () => [p.x, Math.min(p.y - 3, p.y + nose(f.t) - 1.5), p.z + 7.2], rate: 60 * few, life: [0.6, 1.2], speed: [3, 7], dir: 'up', spread: 0.5, drag: 1, tex: 'gtsmoke', size: [1, 3, 4.2], sj: [0.7, 1.3], alpha: [0.95, 0.7, 0], pick: ['#efe8ff', '#cdbef4', '#a590dc'], rot: [0, TAU], when: () => (nose(f.t) > -26 && f.t < HIT + 0.35 ? 1 : 0) },
      ]);
      s.fx = f.fx([
        { at: () => [p.x + (Math.random() < 0.5 ? -1.35 : 1.35), p.y - A.rnd(1, 14), p.z + 0.3], rate: 190 * few, life: [0.25, 0.6], speed: [3, 9], dir: 'up', spread: 1.1, acc: [0, 0, -16], tex: 'streak', stretch: 0.05, maxLen: 1.4, size: [0.16, 0.2, 0.04], alpha: [1, 1, 0], pick: ['#fff2c8', '#ffc766', '#ff8a4a'], when: () => (f.t > HIT - 0.25 && f.t < END ? 1 : 0) },
        // all of it going in
        { at: () => [c[0], c[1] - 0.2, c[2]], shape: { k: 'fn', fn: () => { const a = A.rnd(0, TAU), r = A.rnd(3, 6.5); return [[cs(a) * r, sn(a) * r * 0.5, sn(a) * r * 0.9], [-cs(a), -sn(a) * 0.5, -sn(a) * 0.9]]; } }, rate: 150 * few, life: [0.22, 0.38], speed: [12, 18], dir: 'out', tex: 'streak', stretch: 0.07, maxLen: 2.2, size: [0.1, 0.2, 0.05], alpha: [0, 1, 0.4], pick: ['#ffffff', '#d8c4ff', '#ffe2a8'], when: () => (f.t > HIT && f.t < END ? 1 : 0) },
        // excuse me
        { solid: 1, add: 0, at: () => [p.x, p.y + 0.6, p.z + 4.3], rate: 16, life: [1, 1.1], speed: [1.8, 2.2], dir: 'up', tex: 'gtghost', size: [0.2, 1.1, 1.2, 0.9], alpha: [0.4, 1, 0.9, 0], pick: ['#efe6ff'], fps: 9, when: () => (f.t > HIC && f.t < HIC + 0.075 ? 1 : 0) },
        { solid: 1, add: 0, at: () => [p.x, p.y + 0.6, p.z + 4.1], rate: 60, life: [0.5, 0.9], speed: [1, 3], dir: 'up', spread: 0.7, drag: 1.5, tex: 'gtsmoke', size: [0.3, 0.9, 1.2], alpha: [0.9, 0.7, 0], pick: ['#efe8ff', '#cdbef4'], rot: [0, TAU], when: () => (f.t > HIC && f.t < HIC + 0.1 ? 1 : 0) },
      ]);
      s.fx2 = f.fx([
        { solid: 1, add: 0, at: () => c, shape: { k: 'fn', fn: () => { const a = A.rnd(0, TAU); return [[cs(a), sn(a), 0], [cs(a), sn(a) * 0.9, A.rnd(0, 0.9)]]; } }, rate: 300 * few, life: [0.6, 1.4], speed: [6, 19], dir: 'out', drag: 2.2, tex: 'gtsmoke', size: [1, 3, 4], sj: [0.6, 1.3], alpha: [0.95, 0.6, 0], pick: ['#efe8ff', '#cdbef4', '#a590dc'], rot: [0, TAU], when: () => (f.t > CX && f.t < CX + 0.2 ? 1 : 0) },
        { solid: 1, add: 0, at: () => c, shape: { k: 'fn', fn: () => { const a = A.rnd(0, TAU); return [[cs(a) * 2, sn(a), 0], [cs(a), sn(a) * 0.5, A.rnd(0.2, 1)]]; } }, rate: 60, life: [1.4, 2.4], speed: [4, 9], dir: 'out', drag: 1.3, acc: [0, 0, 1], tex: 'gtghost', size: [0.5, 1.7, 1.7, 1.1], sj: [0.7, 1.3], alpha: [0.6, 1, 0.9, 0], pick: ['#efe6ff', '#c8b6ff', '#ffe2c0'], fps: 9, when: () => (f.t > CX && f.t < CX + 0.25 ? 1 : 0) },
        { at: () => c, rate: 420 * few, life: [0.4, 1], speed: [9, 24], dir: 'up', spread: 1.5, drag: 1.4, acc: [0, 0, -12], tex: 'streak', stretch: 0.05, maxLen: 1.8, size: [0.16, 0.24, 0.05], alpha: [1, 1, 0], pick: ['#ffffff', '#ffd68a', '#c8a8ff'], when: () => (f.t > CX && f.t < CX + 0.16 ? 1 : 0) },
      ]);
    },
    step(f, dt, t) {
      const s = f.st; f.yaw = turn(f.yaw, t > LAY[0] + 0.5 && t < END + 0.55 ? -PI / 2 + 0.001 : SOUTH, Math.min(1, dt * 7)); if (t > CX - 0.02) f.yaw = SOUTH;
      if (t > LAY[0] && t < LAY[1] + 0.05) { const k = Math.floor(Math.pow(seg(t, LAY[0], LAY[1]), 1.25) * N); if (k !== s.k) { s.k = k; if (A.Audio && k % 2 === 0) A.Audio.sfx('tick', k % 5); } }
      if (t > LAMP + 0.6 && t < HIT) { s.ch -= dt; if (s.ch <= 0) { s.ch = lerp(0.34, 0.1, seg(t, LAMP, HIT)); if (A.Audio) A.Audio.sfx('chuff', lerp(0.15, 0.9, seg(t, LAMP, HIT))); } }
      if (t >= CASEIN && t - dt < CASEIN) f.shake = 0.4; f.shake = Math.max(f.shake, 0.5 * Math.pow(seg(t, HIT - 1.6, HIT), 2) * (t < HIT ? 1 : 0), t > HIT && t < END ? 1.1 : 0); if (t >= HIT && t - dt < HIT) f.shake = 2;
      if (t >= CX && !f.worn) { f.wear(); f.shake = 2.2; const q = f.inst.st; q.t = 0.02; q.s = 4; } if (f.worn) { const q = f.inst.st; if (t < CX + 1.15) q.sit = 0; q.s += dt * 15 * (1 - sm(seg(t, CX + 0.3, CX + 1.2))); }
    },
    cam(f, t) {
      const s = f.st, p = f.p, e = f.end0; if (t < CX) return mixCam(mixCam(f.from, s.full, sm(seg(t, 0.55, 1.5))), s.near, sm(seg(t, END + 0.1, END + 0.8))); const c = Object.assign(on(p.x, p.y, p.z + 6, 1), { zoom: e.zoom * 1.06 }); return mixCam(mixCam(mixCam(s.near, c, E.outCubic(seg(t, CX, CX + 0.5))), e, sm(seg(t, CX + 1, CX + 1.9))), f.home, f.going());
    },
    pose(t) {
      const j = sn(t * 51), halt = sm(seg(t, STOPT, STOPT + 0.22)), hit = seg(t, HIT - 0.02, HIT + 0.06), rel = sm(seg(t, END, END + 0.25)), hic = hump(t, HIC + 0.03, 0.07), full = sm(seg(t, CX - 0.8, CX - 0.05));
      let P = { look: 0.1, armRside: -0.06, armLside: 0.06 }; P = mixPose(P, { look: 0.16, armR: 1.55, armRside: 0.05, armLside: 0.2, legL: 0.2, legR: -0.25, lean: -0.05 }, halt);
      P = mixPose(P, { look: 0.75, lean: -0.5 + 0.03 * j, armR: -0.9 + 0.1 * j, armL: -0.9 - 0.1 * j, armRside: -0.75, armLside: 0.75, legL: 0.5 + 0.06 * j, legR: 0.35 - 0.06 * j, legLside: 0.25, legRside: -0.25, dz: 0.75, fwd: -0.3 }, hit);
      P = mixPose(P, { look: -0.3, lean: 0.06, armR: 0.35, armL: 0.35, armRside: -0.3, armLside: 0.3, legLside: 0.16, legRside: -0.16 }, rel); P.look += 0.9 * hic; P.dz = (P.dz || 0) + 0.45 * hic;
      return mixPose(P, { look: 0.7, lean: -0.3, armR: -0.35, armL: -0.35, armRside: -1.15 + 0.05 * j, armLside: 1.15 + 0.05 * j, legLside: 0.22, legRside: -0.22, dz: 0.9 }, full);
    },
    draw(f, ctx, t) {
      const s = f.st, p = f.p, late = t >= CX, going = f.going(), nt = t < 0.6 ? 0.7 * seg(t, DIM, DIM + 0.06) : 0.7 + 0.3 * seg(t, 0.72, 0.9), near = Math.pow(seg(t, LAMP, HIT), 2.2), run = t > HIT && t < END ? 1 : 0, flick = run ? 0.55 + 0.45 * sn((nose(t) / CAR) * TAU * 2) : 0, c = chest(p), swell = seg(t, CX - 0.85, CX);
      f.say(ctx, 'the last train has gone', 1.0, LAMP - 0.1); f.say(ctx, 'it does not stop here', CALL + 0.1, HIT - 0.5); f.say(ctx, 'it has not come out', END + 0.35, CX - 0.35);
      f.map(ctx, 'first', 1); if (f.pl.map && t > 0.2) f.map(ctx, 'map', seg(t, 0.2, 0.5)); if (f.pl.far && t > 0.9 && t < CX + 0.6) f.map(ctx, 'far', 1 - seg(t, CX + 0.3, CX + 0.6));
      f.grade(ctx, late ? mix3(DARK, W3, going) : mix3(W3, DARK, nt), late ? [{ x: p.x, y: p.y, z: p.z + 4, r: 28, c: '#c8a0ff', f: (0.7 + 1 * (1 - seg(t, CX, CX + 0.9))) * (1 - going) }] : [{ x: p.x, y: p.y, z: p.z, r: 7.5, c: '#cdbcff', f: 0.5 * nt, flat: 1 }, { x: p.x, y: p.y - 4 + 2 * near, z: p.z + 2, r: 7 + 13 * near, c: '#ffd690', f: t < HIT ? 1.1 * near : 0 }, { x: p.x, y: p.y - 7, z: p.z + 3, r: 13, c: '#ffb870', f: flick * 0.8 }, { x: p.x, y: p.y, z: p.z + 2, r: 9, c: '#ffd690', f: 0.9 * swell }]);
      f.world(ctx);
      if (!late) {
        f.drawFx(ctx, s.fog); f.world(ctx); line(f, ctx, t);
        // it, and its lamp before there is anything else to see
        if (nose(t) > -34 && t < END) train(f, ctx, t); f.drawFx(ctx, s.mist); f.world(ctx); const far = Math.min(-2, nose(t)), ly = t < HIT - 0.7 ? lerp(-25, -19, seg(t, LAMP, HIT - 0.7)) : far, la = seg(t, LAMP, LAMP + 0.5) * (t < HIT ? 1 : 1 - seg(t, HIT, HIT + 0.1)); if (la > 0) { const z = p.z + 1.86 * SZ + 0.3, r = 2.2 + 4.6 * near; f.glow(ctx, p.x, p.y + ly, z, r, '#ffc470', (0.85 - 0.4 * near) * la); f.glow(ctx, p.x, p.y + ly, z, 0.9 + 0.5 * near, '#fff0c0', 0.9 * la); add(ctx); const q = BY(p.y + ly, z), b = BY(p.y + Math.min(3, ly + 24), p.z), g = ctx.createLinearGradient(0, q, 0, b); g.addColorStop(0, `rgba(255,222,150,${0.2 * la * (0.4 + 0.6 * near)})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; for (const k of [1, 0.7, 0.42]) { ctx.beginPath(); ctx.moveTo(p.x - 0.5, q); ctx.lineTo(p.x + 0.5, q); ctx.lineTo(p.x + 7.5 * k, b); ctx.lineTo(p.x - 7.5 * k, b); ctx.fill(); } norm(ctx); }
        const dim = mix3([1, 1, 1], [0.42, 0.38, 0.62], nt), yo = { pose: this.pose(t), amb: dim, lights: [{ p: [p.x, p.y + Math.max(-16, Math.min(-3, ly)), p.z + 5], c: [255, 214, 146], f: t < HIT ? 1.9 * near : 1.5 * flick, r: 10 }, { p: [p.x - 3, p.y + 4, p.z + 9], c: [200, 180, 255], f: 0.4 * nt, r: 9 }, { p: [c[0], c[1] + 1.6, c[2]], c: [255, 214, 140], f: 0.85 * swell, r: 4 }] };
        f.world(ctx); if (t > CASEIN - 0.3) bag(f, ctx, t); f.you(ctx, yo); f.drawFx(ctx, s.fx); f.world(ctx);
        if (run || swell > 0) { const a = run ? 0.75 + 0.25 * sn(t * 60) : swell * (0.6 + 0.4 * Math.abs(sn(t * 9))); f.glow(ctx, c[0], c[1] + 0.5, c[2] + 0.3, run ? 3 : 1 + 3.2 * swell, '#ffb860', 0.7 * a); f.glow(ctx, c[0], c[1] + 0.5, c[2] + 0.3, run ? 0.9 : 0.4 + 0.9 * swell, '#fff0c8', 0.85 * a); norm(ctx); }
        return;
      }
      f.drawFx(ctx, s.fx2); f.worn1(ctx); f.world(ctx); const w = seg(t, CX, CX + 0.8); if (w < 1) { add(ctx); ctx.save(); ctx.translate(p.x, BY(p.y, p.z)); ctx.scale(1, S); for (const [lw, a, k] of [[3, 0.25, '#7a4ae0'], [0.6, 0.85, '#efe2ff']]) { ctx.strokeStyle = A.rgb(k, a * (1 - w)); ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0, 0, 2 + 28 * E.outCubic(w), 0, TAU); ctx.stroke(); } ctx.restore(); norm(ctx); }
      f.fill(ctx, '#f2e6ff', 0.85 * Math.pow(1 - seg(t, CX, CX + 0.32), 2)); f.title(ctx, CX + 1.4);
    },
  };
  void C; void V;
})();
