'use strict';
/* Aurafall — hand-built signatures, ranks 71 to 75: Prismatic, Nocturne, Volt, Zephyr, Verdant.
   Each has one solid thing of its own and a shape of its own, and everything else about it is moving
   light. The small tools at the top are shared with the files after this one. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, V = A.FX.V;
  const SIG = A.FX.SIG, sn = Math.sin, cs = Math.cos;
  const { add, sub, nrm, lerp3, PJ, dep, face, limb, paint, shade, curve, cl, box, B, tick, swap, floor } = A.FX.SOLID;

  // ---- tools ----
  // the colours of a lit face: dark side, lit side, what its edges catch and how much, and its shine
  const ramp = (lo, hi, rim = [255, 255, 255], r = 0.25, sp = 0) => (l, f) => A.rgb(A.mix(A.mix(lo, hi, l), rim, Math.min(1, r * Math.pow(1 - f, 2.4) + sp * Math.pow(l, 5))));
  // a block, from its middle and three half-edges; and a straight one between two corners
  const slab = (L, O, X, Y, Z, col, d) => { const F = [], q = (a, b, c) => add(add(add(O, X, a), Y, b), Z, c); for (const s of [-1, 1]) { face(F, [q(s, -1, -1), q(s, 1, -1), q(s, 1, 1), q(s, -1, 1)], O, col); face(F, [q(-1, s, -1), q(1, s, -1), q(1, s, 1), q(-1, s, 1)], O, col); face(F, [q(-1, -1, s), q(1, -1, s), q(1, 1, s), q(-1, 1, s)], O, col); } L.push({ d: d === undefined ? dep(O) : d, y: O[1], F }); };
  const brick = (L, x0, x1, y0, y1, z0, z1, col, d) => slab(L, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [(x1 - x0) / 2, 0, 0], [0, (y1 - y0) / 2, 0], [0, 0, (z1 - z0) / 2], col, d);
  // something that never changes shape is worked out once, round nothing, and set down where you are
  const once = (make) => { let R = null; return () => { if (!R) { const L = []; make(L); L.sort((p, q) => p.d - q.d); R = { L, cut: shade(L) }; } return R; }; };
  const still = (ctx, h, m, k, fn) => { ctx.save(); ctx.translate(h.x, BY(h.y, h.z)); ctx.scale((Math.abs(m) < 0.02 ? 0.02 : m) * k, k); fn(ctx); ctx.restore(); };
  // a picture on a flat face: its middle, and the middles of its right and bottom edges
  const pic = (ctx, img, c, x, y, al = 1) => { const p = PJ(c), a = PJ(x), b = PJ(y); ctx.save(); ctx.transform(a[0] - p[0], a[1] - p[1], b[0] - p[0], b[1] - p[1], p[0], p[1]); ctx.globalAlpha = al; ctx.drawImage(img, -1, -1, 2, 2); ctx.restore(); ctx.globalAlpha = 1; };
  const wire = (ctx, P, W, shut) => { ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (shut) ctx.closePath(); for (const [w, a, c] of W) { ctx.lineWidth = w; ctx.strokeStyle = A.rgb(c, Math.min(1, a)); ctx.stroke(); } };
  // turn to face a way of the world, and stand a little off the middle, whichever way you came
  const turn = (h, wx, wy, k = 1, ox = 0, oy = 0) => { const d = K.dirs(h), s = Math.atan2(wy, wx) - Math.atan2(d.fy, d.fx); return { spin: Math.atan2(sn(s), cs(s)) * k, fwd: (ox * d.fx + oy * d.fy) * k, side: (oy * d.fx - ox * d.fy) * k }; };
  // how to hold an arm so it points along v, facing (fx, fy); and both arms, one each way along the screen
  const aim = (fx, fy, v) => { const n = nrm(v), r = n[0] * fy - n[1] * fx; return [Math.asin(Math.max(-1, Math.min(1, n[0] * fx + n[1] * fy))), Math.atan2(-r, -n[2]) || 0.001]; };
  const wide = (I, h, x, y, z, k = 1) => { const st = I.st, d = K.dirs(h); if (Math.abs(d.fy) > 0.3) st.as = d.fy > 0 ? 1 : -1; const s = st.as || 1, r = aim(d.fx, d.fy, [x * s, y, z]), l = aim(d.fx, d.fy, [-x * s * k, y, z]); return { armR: r[0], armRside: r[1], armL: l[0], armLside: l[1] }; };
  // light that is thickest in the middle, stop by stop
  const rad = (g, x, y, r, P) => { const q = g.createRadialGradient(x, y, 0, x, y, r); for (const [p, c] of P) q.addColorStop(p, c); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const mote = (name, a, b, size = 34) => V.def(name, (g, c, v, N) => rad(g, N / 2, N / 2, N / 2, [[0, V.rgba(V.hot(c, 0.85), 1)], [a, V.rgba(V.hot(c, 0.4), 0.95)], [b, V.rgba(c, 0.25)], [1, V.rgba(c, 0)]]), { size });
  // a strip that is soft at both edges, and whatever is drawn on it
  const silk = (name, n, al, fn, size = 66) => V.band(name, n, (g, w, N, c, i) => { const q = g.createLinearGradient(0, -N / 2, 0, N / 2); for (const [p, k] of [[0, 0], [0.25, 0.7], [0.5, 1], [0.75, 0.7], [1, 0]]) q.addColorStop(p, V.rgba(c, al * k)); g.fillStyle = q; g.fillRect(-w / 2, -N / 2, w, N); fn(g, w, N, c, i); }, { size });
  // a rolling lump of something: how big its lumps are, how flat, how ragged, how thick
  const lump = (name, o = {}) => V.flip(name, o.n || 7, o.N || 88, (u, v, t, q, i) => { const x = u * 2 - 1, y = v * 2 - 1, s = o.s || 1.8, e = o.seed || 5, n = K.surf.fbm(x * s + e, y * s * (o.sq || 1) + i * (o.up || 0.08), e * 2 + i * (o.go || 0.1), o.oc || 4); q[1] = cl((1 - Math.hypot(x, y * (o.sq || 1)) + (n - 0.5) * (o.rag || 1.2)) * (o.hard || 1.7)) * (o.al || 0.85) * (o.fade ? cl((1 - Math.max(Math.abs(x), Math.abs(y))) * o.fade) : 1); q[0] = (o.base || 0.45) + (n - 0.45) * (o.con || 1.1) - y * (o.top || 0.24); }, o.tint);
  // layers most of them have: something in the air, a pair of ribbons behind you, a soft light
  const air = (tex, pick, o = {}) => Object.assign({ local: 1, at: B(0), shape: box(-3.2, 3.2, -1.8, 1.8, 0.3, 6.4), rate: 16, prewarm: 3, life: [1.6, 3], speed: [0.2, 0.6], dir: 'up', tex, size: [0.03, 0.17, 0.03], sj: [0.5, 1.6], alpha: [0, 1, 0], pick, twinkle: 1 }, o);
  const wake = (tex, c1, c2, o = {}) => [0.6, 2.7].map((z, i) => Object.assign({ side: -1, kind: 'trail', ribbon: 1, tex, tile: 3, at: (I, h) => [h.x, h.y - 0.6 + 0.8 * i, h.z + z + 0.12 * sn(I.st.t * 2 + i * 2)], time: 1.3, width: [0.8, 1.6, 1.3], color: i ? c1 : c2, alpha: [0.95, 0.7, 0], when: (I) => I.st.mv }, o));
  const halo = (at, r, color, alpha, o = {}) => Object.assign({ lo: 1, kind: 'glow', side: -1, at, r, color, alpha }, o);
  // everything a signature needs that is the same for all of them
  const sig = (id, o) => { SIG[id] = Object.assign({
    soft: 1, clearSolid: 0, reach: { rx: 6.1, up: 12.6, dn: 5, mv: 5 }, view: { k: 0.76, y: -2.2 },
    occlude(ctx, I, h) { const st = I.st; ctx.fillStyle = '#000'; if (st.cut) ctx.fill(st.cut); if (st.S) still(ctx, h, st.m, st.k, (c) => c.fill(st.S.cut)); },
    init(I, st) { st.t = st.up = st.mv = st.yw = 0; st.m = st.fc = st.hs = st.hw = st.as = 1; st.k = 0.01; st.L = st.S = st.cut = null; if (o.start) o.start(st); },
    update(I, dt, h) { const st = I.st, d = tick(I, dt, h, 0.8); if (st.mv > 0.2 && Math.abs(d.fx) > 0.35) st.fc = d.fx < 0 ? -1 : 1; st.m += (st.fc - st.m) * Math.min(1, dt * 9); st.k = (0.3 + 0.7 * st.up) * (o.size || 1); st.w = (x, y, z) => [h.x + x * st.m * st.k, h.y + y * st.k, h.z + z * st.k]; o.build(I, h, dt); st.cut = st.L ? shade(st.L) : null; },
    ground(ctx, I, h) { const s = o.shade || ['20,20,40', 3]; ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(0, 0, 0.3, 0, 0, s[1]); g.addColorStop(0, `rgba(${s[0]},0.42)`); g.addColorStop(1, `rgba(${s[0]},0)`); ctx.fillStyle = g; ctx.globalAlpha = I.st.up; ctx.beginPath(); ctx.arc(0, 0, s[1], 0, TAU); ctx.fill(); ctx.restore(); if (o.under) o.under(ctx, I, h); },
    back() {}, front() {},
  }, o); };
  // the solid pieces, the ones that move and the ones that do not, and anything painted on them
  const solids = (more) => ({ kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { const st = I.st, f = pass === 'solidFront'; if (st.S) still(ctx, h, st.m, st.k, (c) => paint(c, st.S.L, f, 0)); if (st.L) paint(ctx, st.L, f, h.y); if (more) more(ctx, I, h, f); } });
  const shine = (fn) => ({ on: 1, side: -1, kind: 'draw', draw: (ctx, I, h, pass) => { if (pass === 'front' || !I.st.up) return; K.add(ctx); fn(ctx, I, h); K.norm(ctx); ctx.globalAlpha = 1; } });
  Object.assign(A.FX.SOLID, { ramp, slab, brick, once, still, pic, wire, turn, aim, wide, rad, mote, silk, lump, air, wake, halo, sig, solids, shine });

  // =====================================================================
  // PRISMATIC — two sticks, a loop of string and a bucket of soapy water. Every colour there is turns up
  // on the skin of a bubble if you make it big enough, and yours are getting out of hand. You are not
  // allowed to do this indoors any more.
  // =====================================================================
  {
    const HUE = ['#ff6b6b', '#ffb84a', '#f8f06a', '#6bffb8', '#6ab8ff', '#b48aff', '#ff8ae0'], PER = 5.2;
    const WD = ramp([92, 58, 40], [236, 190, 132], [255, 246, 220], 0.3), CP = ramp([120, 40, 70], [255, 120, 150], [255, 230, 240], 0.3);
    function build(I, h) {
      const st = I.st, L = [], t = st.t, s = st.as, H = [K.hand(h, -s), K.hand(h, s)], T = [];
      H.forEach((p, i) => { const q = i ? 1 : -1, v = nrm([q * (0.5 + 0.05 * sn(t * 1.7)), -0.12, 0.86]), a = add(p, v, -0.45), b = add(p, v, 1.75 * st.k); limb(L, [a, p, b], [0.085, 0.08, 0.06], 5, WD); limb(L, [add(b, v, -0.16), add(b, v, 0.06)], [0.13, 0.13], 6, CP); T.push(b); });
      // the loop, and what is coming out of it
      const m = lerp3(T[0], T[1], 0.5), gust = 0.3 + 0.25 * sn(t * 1.3), low = [m[0], m[1] - 0.5 - gust * 0.5, m[2] - 1.25]; st.T = T; st.top = curve([T[0], [m[0], m[1] - 0.15, m[2] - 0.12], T[1]], 5); st.low = curve([T[0], lerp3(T[0], low, 0.62), low, lerp3(T[1], low, 0.62), T[1]], 4);
      st.bub = [0, 1].map((i) => { const u = (t / PER + i * 0.5) % 1, g = K.ease(cl(u / 0.42)), f = cl((u - 0.42) / 0.5), sd = i ? 1 : -1, r = (0.22 + (i ? 0.9 : 1.12) * g) * st.k; return { u, r, i, on: u < 0.92, c: [m[0] + sd * (0.55 + 1.05 * f) + 0.15 * sn(t * 1.1 + i), m[1] - 0.6, m[2] - 0.8 + 1.15 * g + 0.4 * f], wb: 0.07 * (1 - f * 0.6) }; });
      for (const b of st.bub) if (st.was[b.i] && !b.on) { st.pop = 0; st.pp = b.c; st.was[b.i] = 0; } else if (b.on) st.was[b.i] = 1; st.pop += 1 / 60;
      L.sort((a, b) => a.d - b.d); st.L = L;
    }
    // the skin of a soap bubble: thin, and every colour at once
    V.flip('soapskin', 2, 150, (u, v, t, o, i) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r > 0.985) return; const a = K.surf.fbm(x * 1.3 + 3 + i * 7, y * 1.3 + 2, 9, 3), b = K.surf.fbm(x * 2 + a * 3, y * 2 + a * 2 + i * 5, 4, 3), e = Math.pow(r, 3.2); o[0] = ((r * r * 1.5 + b * 2.3 + a) % 1 + 1) % 1; o[1] = (0.13 + 0.26 * cl((b - 0.42) * 3) + 0.62 * e) * cl((0.985 - r) * 26); }, (c, l, a) => { const q = A.hslRgb(l * 360, 88, 72); return a > 0.7 ? A.mix(q, [255, 255, 255], (a - 0.7) * 1.4) : q; }, 1);
    V.def('bubblet', (g, c, v, N) => { const m = N / 2, R = m * 0.9; rad(g, m, m, R, [[0, V.rgba(c, 0.05)], [0.7, V.rgba(c, 0.16)], [0.92, V.rgba(V.hot(c, 0.2), 0.75)], [1, V.rgba(c, 0)]]); g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.strokeStyle = A.rgb(A.hslRgb(v * 110 + k * 75, 95, 74), 0.9); g.lineWidth = N * 0.045; g.beginPath(); g.arc(m, m, R * (0.88 - k * 0.07), 0.5 + v + k * 0.5, 2.2 + v + k * 0.4); g.stroke(); } g.strokeStyle = '#fff'; g.lineWidth = N * 0.075; g.beginPath(); g.arc(m, m, R * 0.66, 3.6, 4.5); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(m + R * 0.4, m + R * 0.44, N * 0.04, 0, TAU); g.fill(); }, { vars: 3, size: 64 });
    silk('filmband', 3, 0, (g, w, N, c, i) => { for (let k = 0; k < 9; k++) { const y = (k / 9 - 0.5) * N * 0.86, a = 0.62 - 0.09 * Math.abs(k - 4); g.fillStyle = A.rgb(A.hslRgb(k * 40, 92, 70), a); g.fillRect(-w / 2, y, w, N * 0.86 / 9 + 0.6); } g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = N * 0.05; g.beginPath(); for (let j = 0; j <= 10; j++) g.lineTo((j / 10 - 0.5) * w, N * 0.13 * sn(((i + j / 10) / 3) * TAU)); g.stroke(); });
    V.def('suds', (g, c, v, N) => { const r = K.rng(3 + v * 11), m = N / 2; for (let k = 0; k < 16; k++) { const a = r() * TAU, q = m * 0.62 * Math.sqrt(r()), s = m * (0.16 + 0.2 * r()), x = m + cs(a) * q, y = m + sn(a) * q * 0.8; rad(g, x, y, s, [[0, 'rgba(255,255,255,0.5)'], [0.7, V.rgba(V.hot(c, 0.6), 0.75)], [0.94, V.rgba(A.mix(c, [150, 150, 210], 0.35), 0.8)], [1, 'rgba(255,255,255,0)']]); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - s * 0.35, y - s * 0.4, s * 0.2, 0, TAU); g.fill(); } }, { vars: 3, size: 72 });
    V.def('bowburst', (g, c, v, N) => { const m = N / 2; for (let k = 0; k < 7; k++) { g.strokeStyle = A.rgb(A.hslRgb(k * 48, 95, 68), 0.75); g.lineWidth = N * 0.026; g.beginPath(); g.arc(m, m, m * (0.93 - k * 0.052), 0, TAU); g.stroke(); } }, { size: 150 });
    V.def('soapdrop', (g, c, v, N) => { const m = N / 2; g.fillStyle = V.rgba(c, 0.95); g.beginPath(); g.moveTo(m, 0); g.quadraticCurveTo(N * 0.9, N * 0.6, m, N * 0.96); g.quadraticCurveTo(N * 0.1, N * 0.6, m, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(m * 0.84, N * 0.62, N * 0.09, N * 0.16, 0, 0, TAU); g.fill(); }, { size: 28 });
    lump('huemist', { seed: 31, s: 1.5, rag: 1, hard: 1.1, al: 0.5, base: 0.6 });
    V.def('winkle', (g, c, v, N) => { const m = N / 2; rad(g, m, m, m * 0.5, [[0, '#fff'], [0.3, V.rgba(V.hot(c, 0.4), 0.7)], [1, V.rgba(c, 0)]]); g.fillStyle = V.rgba(V.hot(c, 0.6), 0.95); for (let k = 0; k < 4; k++) { g.save(); g.translate(m, m); g.rotate((k / 4) * TAU + 0.2); g.beginPath(); g.moveTo(0, -N * 0.035); g.lineTo(m * (k % 2 ? 0.6 : 0.98), 0); g.lineTo(0, N * 0.035); g.fill(); g.restore(); } }, { size: 40 });
    const skin = (ctx, I, al) => { const t = I.st.t; for (const b of I.st.bub) { if (!b.on) continue; const p = PJ(b.c), rx = b.r * (1 + b.wb * sn(t * 4 + b.i)), ry = b.r * (1 - b.wb * sn(t * 4 + b.i)); for (const q of [0, 1]) { ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(rx, ry); ctx.rotate((q ? -0.22 : 0.3) * t + b.i * 2); ctx.globalAlpha = al * (q ? 0.65 : 0.9); ctx.drawImage(V.tex('soapskin', '#ffffff', q), -1, -1, 2, 2); ctx.restore(); } ctx.globalAlpha = 1; ctx.lineCap = 'round'; for (const [r0, a, e, w, o] of [[0.78, 3.55, 4.45, 0.13, 0.9], [0.8, 0.55, 0.95, 0.07, 0.6]]) { ctx.strokeStyle = A.rgb('#ffffff', o * al); ctx.lineWidth = w * b.r; ctx.beginPath(); ctx.ellipse(p[0], p[1], rx * r0, ry * r0, 0, a, e); ctx.stroke(); } } };
    const film = (ctx, I, al) => { const st = I.st; if (!st.T) return; const P = st.top.map(PJ), Q = st.low.map(PJ), a = P[0], b = P[P.length - 1], g = ctx.createLinearGradient(a[0], a[1], b[0], b[1] + 0.6); for (let k = 0; k <= 6; k++) g.addColorStop(k / 6, A.rgb(A.hslRgb(k * 60 + st.t * 60, 92, 74), al)); ctx.fillStyle = g; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); for (let i = Q.length - 1; i >= 0; i--) ctx.lineTo(Q[i][0], Q[i][1]); ctx.fill(); wire(ctx, P, [[0.07, al * 2.2, '#fff4e0']]); wire(ctx, Q, [[0.07, al * 2.2, '#ffe0f0']]); };
    const big = (I, h) => { const b = I.st.bub && I.st.bub[Math.random() < 0.5 ? 0 : 1]; return b ? b.c : B(6)(I, h); }, tip = (i) => (I, h) => (I.st.T ? I.st.T[i] : B(6)(I, h)), low = (I, h) => (I.st.low ? I.st.low[(Math.random() * I.st.low.length) | 0] : B(5)(I, h)), popped = (a) => (I) => (I.st.pop < a ? 1 : 0);
    sig('prismatic', {
      plateZ: 10, build, shade: ['60,50,90', 3.1],
      start(st) { st.pop = 9; st.pp = [0, 0, 6]; st.was = [0, 0]; st.bub = []; st.T = null; },
      pose: (I, h) => wide(I, h, 0.52, 0.12, 0.8),
      tint: () => ({ c: [255, 236, 250], k: 0.2, e: 0.05, ol: 1.4 }), light: (I) => ({ r: 7.6, c: A.rgb(A.hslRgb((I && I.st ? I.st.t : 0) * 40, 70, 78)), f: 0.42, g: 0.3 }),
      under(ctx, I, h) { floor(ctx, h, V.tex('soapskin', '#ffffff', 0), 2.9 * I.st.up, 0.55, I.st.t * 0.08); },
      vfx: () => [
        solids((ctx, I, h, f) => { if (!f) { film(ctx, I, 0.4); skin(ctx, I, 0.95); } }),
        shine((ctx, I) => { film(ctx, I, 0.22); skin(ctx, I, 0.5); }),
        halo(big, 2.9, '#b48aff', 0.3), halo(B(1), 3.4, '#6ad0ff', 0.26),
        { side: -1, at: (I) => I.st.pp, rate: 15, life: 0.75, tex: 'bowburst', size: [1.1, 2, 2.5], alpha: [0.95, 0.5, 0], when: popped(0.09) },
        { solid: 1, add: 0, at: (I) => I.st.pp, shape: { k: 'shell', r: 1.3 }, rate: 340, life: [0.8, 1.5], speed: [0.6, 2.4], dir: 'out', drag: 1, acc: [0, 0, -5], tex: 'soapdrop', size: [0.13, 0.1, 0.05], sj: [0.6, 1.5], alpha: [1, 1, 0], pick: HUE, when: popped(0.09) },
        { solid: 1, add: 0, side: -1, at: (I, h) => low(I, h), rate: 7, prewarm: 3, life: [2.2, 3.6], speed: [0.4, 1.1], dir: [0.4, -0.3, 0.7], spread: 0.9, drag: 0.4, tex: 'bubblet', size: [0.08, 0.3, 0.32], sj: [0.5, 1.6], alpha: [0.6, 1, 1, 0], pick: HUE, rot: [0, 6], spin: [-0.6, 0.6] },
        { solid: 1, add: 0, local: 1, at: B(0), shape: box(-3.3, 3.3, -1.8, 1.9, 0.2, 4.4), rate: 7, prewarm: 5, life: [3, 5], speed: [0.25, 0.7], dir: 'up', orbit: 0.16, tex: 'bubblet', size: [0.05, 0.26, 0.3], sj: [0.5, 1.9], alpha: [0, 1, 1, 0], pick: HUE, rot: [0, 6], spin: [-0.5, 0.5] },
        { solid: 1, add: 0, local: 1, at: B(0.12), shape: { k: 'ring', r: 1.7, r0: 0.7 }, rate: 22, prewarm: 4, life: [2.4, 3.6], speed: [0.02, 0.14], dir: 'out', tex: 'suds', size: [0.2, 0.52, 0.44], sj: [0.6, 1.35], alpha: [0, 1, 1, 0], pick: ['#ffffff', '#ffe6f6', '#e2f2ff'] },
        ...[0, 1].map((k) => ({ kind: 'trail', ribbon: 1, tex: 'filmband', tile: 2.2, at: (I, h) => { const a = I.st.t * 1.15 + k * Math.PI, r = 2.35 + 0.5 * sn(I.st.t * 0.8 + k); return [h.x + r * cs(a) * 1.2, h.y + r * sn(a) * 0.75, h.z + 2.5 + 1.5 * sn(a * 0.5 + k * 1.7)]; }, time: 1.7, width: [0.1, 0.62, 0.5, 0.2], color: ['#ffffff'], alpha: [0.95, 0.8, 0] })),
        ...[0, 1].map((k) => ({ side: -1, at: tip(k), rate: 9, life: [0.6, 1.1], speed: [0.1, 0.5], dir: 'down', tex: 'soapdrop', solid: 1, add: 0, acc: [0, 0, -3], size: [0.06, 0.09, 0.05], alpha: [1, 1, 0], pick: HUE })),
        { side: -1, at: big, shape: { k: 'shell', r: 1.35 }, rate: 13, prewarm: 1, life: [0.5, 1.1], tex: 'winkle', size: [0.02, 0.32, 0.02], sj: [0.6, 1.4], alpha: [0, 1, 0], pick: HUE },
        { side: -1, local: 1, at: B(0.8), shape: { k: 'disk', r: 2.6 }, rate: 6, prewarm: 4, life: [2.6, 4], speed: [0.1, 0.4], dir: 'up', orbit: 0.2, tex: 'huemist', fps: 3, size: [0.8, 1.4, 1.5], alpha: [0, 0.5, 0], pick: HUE },
        air('winkle', HUE, { rate: 17, size: [0.02, 0.19, 0.02], twinkle: 3 }),
        { at: B(2.6), shape: { k: 'body' }, rate: 6, life: [0.6, 1.2], speed: [0.2, 0.5], dir: 'up', tex: 'bubblet', solid: 1, add: 0, size: [0.03, 0.12, 0.13], alpha: [0, 1, 0], pick: HUE },
        ...wake('filmband', ['#ffffff'], ['#ffffff'], { width: [0.6, 1.3, 1] }),
        { side: -1, solid: 1, add: 0, at: B(0.2), shape: { k: 'disk', r: 1 }, rate: 16, life: [1, 2], speed: [0.2, 0.8], dir: 'up', tex: 'bubblet', size: [0.08, 0.22, 0.24], sj: [0.6, 1.8], alpha: [1, 1, 0], pick: HUE, when: (I) => I.st.mv },
      ],
    });
  }

  // =====================================================================
  // NOCTURNE — a concert grand, for the hours when nobody is awake to complain. You never learned to
  // play. It has not noticed, and it only knows the one song, and it will not play it before dark.
  // =====================================================================
  {
    const BL = '#6a7aff', PX = -1.75;
    const LQ = ramp([9, 10, 26], [62, 66, 118], [176, 192, 255], 0.42, 0.3), LD = ramp([12, 13, 34], [42, 46, 96], [176, 192, 255], 0.3), GO = ramp([98, 66, 30], [255, 214, 124], [255, 250, 220], 0.4, 0.4), IV = ramp([150, 150, 180], [250, 248, 240], [255, 255, 255], 0.1), EB = ramp([8, 8, 18], [46, 46, 66], [150, 160, 220], 0.3), VEL = ramp([44, 20, 70], [122, 66, 170], [220, 180, 255], 0.25);
    // the outline from above: straight at the back, and that curve at the front
    const OUT = curve([[-0.4, 1.25], [0.5, 1.22], [1.15, 0.8], [1.75, 0.2], [2.5, -0.05], [3.15, -0.28], [3.3, -0.75], [3.05, -1.2], [2.5, -1.35]], 3).concat([[-0.4, -1.35]]), Z0 = 2, Z1 = 2.92;
    const body = once((L) => {
      const n = OUT.length, md = [1.2, -0.3, 2.4];
      // the lid, thrown right open
      const ld = OUT.map(([x, y]) => { const v = (y + 1.35) * 1.16, a = 1.76; return [x, -1.42 + v * cs(a), Z1 + 0.1 + v * sn(a)]; }), F = [], bk = [1.2, -40, 4]; face(F, ld, bk, LD); L.push({ d: -5, y: -2, F }); { const E = []; for (let i = 0; i < n - 1; i++) limb(E, [ld[i], ld[i + 1]], [0.05, 0.05], 4, GO); E.forEach((g) => { L.push({ d: -4.9, y: -2, F: g.F }); }); }
      limb(L, [[1.5, -0.1, Z1 - 0.1], [1.5, -1.72, 4.75]], [0.045, 0.045], 4, GO); L[L.length - 1].d = -4; L[L.length - 1].y = -2;
      // three legs and a lyre
      for (const [x, y, d, f] of [[0, -1.1, -6, -2], [2.75, -0.75, -3, -2], [0.12, 1, 6, 1]]) { const P = []; limb(P, [[x, y, 0.18], [x, y, 0.4], [x, y, 0.9], [x, y, Z0]], [0.1, 0.17, 0.12, 0.24], 6, LQ); limb(P, [[x, y, 0], [x, y, 0.2]], [0.13, 0.1], 6, GO); for (const g of P) L.push({ d, y: f, F: g.F }); }
      // strings in there, on gold
      { const G = [], q = OUT.map(([x, y]) => [x * 0.985, y * 0.96, Z1 - 0.12]); face(G, q, [1, 0, -9], (l) => A.rgb(A.mix([120, 70, 40], [214, 148, 74], l))); L.push({ d: -3, y: -1, F: G }); }
      // the side of it
      for (let i = 0; i < n; i++) { const a = OUT[i], b = OUT[(i + 1) % n], G = []; if ((a[1] + b[1]) / 2 < -1.3) continue; face(G, [[a[0], a[1], Z0], [b[0], b[1], Z0], [b[0], b[1], Z1], [a[0], a[1], Z1]], md, LQ); face(G, [[a[0], a[1], Z0], [b[0], b[1], Z0], [b[0], b[1], Z0 + 0.09], [a[0], a[1], Z0 + 0.09]], md, GO); L.push({ d: 5, y: (a[1] + b[1]) / 2 > 0.6 ? 1 : -1, F: G }); face(G, [[a[0], a[1], Z1], [b[0], b[1], Z1], [b[0] * 0.95, b[1] * 0.92, Z1], [a[0] * 0.95, a[1] * 0.92, Z1]], [1, 0, -9], LQ); }
      // the end you sit at
      brick(L, -0.95, -0.35, -1.3, 1.2, 2.12, 2.36, LQ, -2); L[L.length - 1].y = -1; brick(L, -0.4, -0.28, -1.3, 1.2, 2.36, 2.95, LQ, -2.5); L[L.length - 1].y = -1; for (const y of [-1.32, 1.14]) { brick(L, -0.97, -0.3, y, y + 0.2, 2.1, 2.72, LQ, y > 0 ? 7 : -3); L[L.length - 1].y = y > 0 ? 1 : -1; }
      // a stool, with a button in it
      const S1 = [PX - 0.1, 0]; limb(L, [[S1[0], 0, 0.1], [S1[0], 0, 0.95]], [0.12, 0.1], 6, GO); limb(L, [[S1[0], 0, 0], [S1[0], 0, 0.16]], [0.62, 0.3], 8, LQ); limb(L, [[S1[0], 0, 0.92], [S1[0], 0, 1.05], [S1[0], 0, 1.3], [S1[0], 0, 1.42]], [0.6, 0.78, 0.8, 0.55], 10, VEL, { cap: 1 }); for (const g of L.slice(-6)) { g.d = -1 + g.d * 0.01; g.y = -0.5; }
    });
    const KEYN = 15;
    function build(I, h) {
      const st = I.st, L = [], t = st.t, b = Math.floor(t * 4.6); st.S = body(); if (b !== st.beat) { st.beat = b; const r = Math.random(); st.kd[(r * KEYN) | 0] = 1; if (Math.random() < 0.55) st.kd[(Math.random() * KEYN) | 0] = 1; st.hit = 1; }
      for (let i = 0; i < KEYN; i++) { st.kd[i] *= 0.86; const y = -1.1 + (i / KEYN) * 2.22, z = 2.5 - 0.09 * st.kd[i], w = st.w, F = [], md = w(-0.66, y, 2.3), W = 2.22 / KEYN - 0.02, q = (a, c, e) => w(a, y + c, e); face(F, [q(-0.94, 0, z), q(-0.36, 0, z), q(-0.36, W, z), q(-0.94, W, z)], md, IV); face(F, [q(-0.94, 0, z), q(-0.94, W, z), q(-0.94, W, z - 0.12), q(-0.94, 0, z - 0.12)], md, IV); if ([1, 1, 0, 1, 1, 1, 0][i % 7]) { face(F, [q(-0.76, W * 0.72, z + 0.07), q(-0.36, W * 0.72, z + 0.07), q(-0.36, W * 1.28, z + 0.07), q(-0.76, W * 1.28, z + 0.07)], md, EB); face(F, [q(-0.76, W * 0.72, z + 0.07), q(-0.36, W * 0.72, z + 0.07), q(-0.36, W * 0.72, z), q(-0.76, W * 0.72, z)], md, EB); } L.push({ d: y, y: h.y - 1, F }); }
      st.hit *= 0.9; st.L = L;
    }
    V.def('nightnote', (g, c, v, N) => { const e = (x, y, s) => { g.save(); g.translate(x * N, y * N); g.rotate(-0.4); g.beginPath(); g.ellipse(0, 0, N * 0.13 * s, N * 0.095 * s, 0, 0, TAU); g.fill(); g.restore(); }; g.lineCap = 'round'; for (const [col, w] of [['rgba(20,20,70,0.9)', 0.17], [V.rgba(V.hot(c, 0.55), 1), 0.07]]) { g.strokeStyle = g.fillStyle = col; g.lineWidth = N * w; g.beginPath(); if (v === 0) { g.moveTo(N * 0.5, N * 0.76); g.lineTo(N * 0.5, N * 0.2); g.quadraticCurveTo(N * 0.6, N * 0.36, N * 0.76, N * 0.4); g.stroke(); e(0.39, 0.77, w > 0.1 ? 1.4 : 1); } else if (v === 1) { g.moveTo(N * 0.36, N * 0.76); g.lineTo(N * 0.36, N * 0.26); g.lineTo(N * 0.8, N * 0.18); g.lineTo(N * 0.8, N * 0.68); g.moveTo(N * 0.36, N * 0.38); g.lineTo(N * 0.8, N * 0.3); g.stroke(); e(0.25, 0.77, w > 0.1 ? 1.4 : 1); e(0.69, 0.69, w > 0.1 ? 1.4 : 1); } else { g.moveTo(N * 0.6, N * 0.74); g.lineTo(N * 0.6, N * 0.18); g.stroke(); e(0.49, 0.75, w > 0.1 ? 1.4 : 1); } } }, { vars: 3, size: 60 });
    silk('staveline', 3, 0.3, (g, w, N, c, i) => { g.strokeStyle = V.rgba(V.hot(c, 0.65), 0.95); g.lineWidth = N * 0.035; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(-w / 2, k * N * 0.13); g.lineTo(w / 2, k * N * 0.13); g.stroke(); } g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = N * 0.045; for (const [x, y] of [[-0.25, [0.13, -0.07, 0.2][i]], [0.2, [-0.13, 0.06, 0][i]]]) { g.beginPath(); g.ellipse(x * w, y * N, N * 0.085, N * 0.062, -0.4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x * w + N * 0.075, y * N); g.lineTo(x * w + N * 0.075, y * N - N * 0.26); g.stroke(); } }, 84);
    lump('hushsmoke', { seed: 44, s: 1.4, sq: 1.5, rag: 1.1, hard: 1.3, al: 0.75, base: 0.32, con: 1.3 });
    V.def('nightpage', (g, c, v, N) => { g.fillStyle = '#e4e2f4'; g.beginPath(); g.moveTo(N * 0.2, N * 0.08); g.quadraticCurveTo(N * 0.5, N * 0.14, N * 0.8, N * 0.06); g.lineTo(N * 0.84, N * 0.92); g.quadraticCurveTo(N * 0.5, N * 0.86, N * 0.18, N * 0.94); g.fill(); g.strokeStyle = '#6a6aa0'; g.lineWidth = N * 0.02; for (let k = 0; k < 9; k++) { const y = N * (0.22 + k * 0.075); g.beginPath(); g.moveTo(N * 0.27, y); g.quadraticCurveTo(N * 0.5, y + N * 0.03, N * 0.74, y - N * 0.01); g.stroke(); } g.fillStyle = '#26264e'; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(N * (0.32 + ((k * 0.37 + v * 0.2) % 0.4)), N * (0.26 + k * 0.088), N * 0.035, 0, TAU); g.fill(); } }, { vars: 2, size: 48 });
    V.def('lateststar', (g, c, v, N) => { const m = N / 2; rad(g, m, m, m * 0.7, [[0, '#fff'], [0.18, V.rgba(V.hot(c, 0.6), 0.9)], [0.4, V.rgba(c, 0.25)], [1, V.rgba(c, 0)]]); g.fillStyle = V.rgba(V.hot(c, 0.7), 0.9); for (let k = 0; k < 6; k++) { g.save(); g.translate(m, m); g.rotate((k / 6) * TAU); g.beginPath(); g.moveTo(-N * 0.02, 0); g.lineTo(0, -m * (k % 3 ? 0.5 : 0.98)); g.lineTo(N * 0.02, 0); g.fill(); g.restore(); } }, { size: 40 });
    V.def('chordring', (g, c, v, N) => { const m = N / 2; g.strokeStyle = V.rgba(V.hot(c, 0.5), 0.95); for (const [r, w] of [[0.92, 0.014], [0.86, 0.007], [0.8, 0.007], [0.74, 0.007], [0.68, 0.014]]) { g.lineWidth = N * w; g.beginPath(); g.arc(m, m, m * r, 0, TAU); g.stroke(); } g.fillStyle = V.rgba(V.hot(c, 0.7), 1); for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU, r = m * (0.7 + 0.2 * ((k * 5) % 7) / 7); g.beginPath(); g.arc(m + cs(a) * r, m + sn(a) * r, N * 0.018, 0, TAU); g.fill(); } }, { size: 200 });
    mote('hammerglow', 0.16, 0.44, 36);
    // what a black lid gives back: the strings, and the sky
    const lid = (ctx, I, h, al) => still(ctx, h, I.st.m, I.st.k, (c) => { const f = body().L.find((g) => g.d === -5); if (!f || !f.F[0]) return; const q = f.F[0].q, t = I.st.t; c.save(); c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.clip(); const g = c.createLinearGradient(0, -1.2, 0, -4.4); g.addColorStop(0, A.rgb('#ffb86a', (0.42 + 0.3 * I.st.hit) * al)); g.addColorStop(0.35, A.rgb('#6a5ad0', 0.3 * al)); g.addColorStop(1, A.rgb('#3040a0', 0.05 * al)); c.fillStyle = g; c.fillRect(-1, -5.4, 5, 5); for (let i = 0; i < 34; i++) { const x = -0.4 + 3.7 * A.hash(i * 3.1), y = -1.4 - 3.2 * A.hash(i * 7.7), k = 0.4 + 0.6 * Math.abs(sn(t * (0.6 + A.hash(i)) + i)), s = 0.09 + 0.16 * A.hash(i * 1.7); c.globalAlpha = al * k; c.drawImage(V.tex('lateststar', i % 3 ? '#c8d0ff' : '#ffe0b0'), x - s, y - s, s * 2, s * 2); } c.globalAlpha = 1; c.strokeStyle = A.rgb('#ffd8a0', 0.35 * al); c.lineWidth = 0.02; for (let i = 0; i < 11; i++) { c.beginPath(); c.moveTo(-0.3 + i * 0.06, -1.25); c.lineTo(0.2 + i * 0.31, -1.25 - 1.5 + i * 0.05); c.stroke(); } c.restore(); });
    const inside = (I, h) => (I.st.w ? I.st.w(A.rnd(0, 2.6), A.rnd(-1.1, 0.1), 3) : B(3)(I, h)), P0 = (x, y, z) => (I, h) => (I.st.w ? I.st.w(x, y, z) : B(z)(I, h)), CC = ['#c8d0ff', '#8a9aff', '#ffd8a0'];
    sig('nocturne', {
      plateZ: 9.9, build, shade: ['10,10,40', 3.4], reach: { rx: 6.3, up: 12.4, dn: 5, mv: 5 },
      start(st) { st.kd = new Array(KEYN).fill(0); st.beat = 0; st.hit = 0; },
      pose(I, h) { const st = I.st, t = st.t; return Object.assign(turn(h, st.fc, 0.02, 1, PX * st.fc, 0), { armL: 1.2 + 0.14 * sn(t * 9), armR: 1.2 + 0.14 * sn(t * 7 + 1), headYaw: 0.22 * sn(t * 0.8), look: -0.08 + 0.16 * sn(t * 1.15), lean: 0.08 * sn(t * 1.15) }); },
      tint: () => ({ c: [196, 206, 255], k: 0.26, e: 0.05, ol: 1.4 }), light: (I) => ({ r: 7.8, c: '#8a9aff', f: 0.4 + 0.1 * (I && I.st ? I.st.hit || 0 : 0), g: 0.3 }),
      vfx: () => [
        solids((ctx, I, h, f) => { if (!f) lid(ctx, I, h, 0.9); }),
        shine((ctx, I, h) => { const st = I.st; lid(ctx, I, h, 0.55); still(ctx, h, st.m, st.k, (c) => { c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const y = -1.2 + i * 0.16, x1 = 3 - 0.05 * i * i * 0.6, w = 0.02 * sn(st.t * 50 + i) * st.hit; c.strokeStyle = A.rgb(i % 3 ? '#ffc880' : '#fff0d0', 0.45 + 0.4 * st.hit); c.lineWidth = 0.028; c.beginPath(); c.moveTo(0, BY(y, 2.84)); c.quadraticCurveTo(x1 / 2, BY(y, 2.84) + w * 3, Math.max(0.4, x1), BY(y - 0.1, 2.84)); c.stroke(); } }); }),
        halo(P0(1.3, -0.5, 3), 3, '#ff9a4a', 0.4, { when: (I) => 0.7 + 0.6 * I.st.hit }), halo(P0(0.8, -1, 5), 4, BL, 0.34),
        { side: -1, solid: 1, add: 0, at: inside, rate: 5.5, prewarm: 3, life: [2.4, 3.6], speed: [0.8, 1.5], dir: [-0.12, 0, 1], spread: 0.4, drag: 0.3, tex: 'nightnote', size: [0.14, 0.36, 0.34], sj: [0.75, 1.3], alpha: [0, 1, 1, 0], pick: CC },
        { side: 1, solid: 1, add: 0, local: 1, at: B(0), shape: box(-3.2, 3.2, 0.6, 1.8, 1, 5), rate: 2, prewarm: 4, life: [2.4, 3.6], speed: [0.3, 0.8], dir: 'up', tex: 'nightnote', size: [0.1, 0.27, 0.25], sj: [0.75, 1.3], alpha: [0, 1, 1, 0], pick: CC },
        ...[0, 1].map((k) => ({ kind: 'trail', ribbon: 1, tex: 'staveline', tile: 2.4, at: (I, h) => { const a = I.st.t * 0.8 + k * Math.PI; return [h.x + 3.2 * cs(a), h.y + 2.2 * sn(a), h.z + 4.1 + 1.5 * sn(a * 0.5 + k * 2) + k * 0.4]; }, time: 2.6, width: [0.3, 0.95, 0.8, 0.3], color: k ? ['#ffe8c8', '#d0b0ff', '#6a5ae0'] : ['#ffffff', '#a8b4ff', '#4a5ae0'], alpha: [1, 0.85, 0] })),
        { side: -1, at: P0(1, -0.4, 2.95), rate: 4, life: [1.3, 1.6], flat: 0, tex: 'chordring', size: [0.6, 2.4, 3], alpha: [0.8, 0.4, 0], pick: CC, spin: [0.2, 0.4], when: (I) => (I.st.hit > 0.7 ? 1 : 0) },
        { side: -1, solid: 1, add: 0, local: 1, at: B(0.15), shape: { k: 'disk', r: 3.1 }, rate: 8, prewarm: 4, life: [3, 4.6], speed: [0.05, 0.3], dir: 'tan', tex: 'hushsmoke', fps: 2.4, size: [0.7, 1.15, 1.2], sj: [0.7, 1.2], alpha: [0, 0.7, 0], pick: ['#3a4296', '#50509a', '#2a3070'] },
        { side: 1, solid: 1, add: 0, local: 1, at: B(0.1), shape: box(-3, 3, 1.2, 2.2, 0, 0.1), rate: 3, prewarm: 4, life: [3, 4.4], speed: [0.05, 0.3], dir: [1, 0, 0], tex: 'hushsmoke', fps: 2.4, size: [0.5, 0.8, 0.85], alpha: [0, 0.62, 0], pick: ['#3a4296', '#50509a'] },
        { solid: 1, add: 0, local: 1, at: B(1), shape: { k: 'ring', r: 2.7 }, rate: 1.6, prewarm: 5, life: [3, 4.4], speed: [0.5, 1], dir: 'up', orbit: 0.7, tex: 'nightpage', size: [0.24, 0.34, 0.3], alpha: [0, 1, 1, 0], pick: ['#ffffff'], rot: [-0.6, 0.6], spin: [-1.2, 1.2] },
        { side: -1, at: inside, rate: 16, prewarm: 2, life: [0.8, 1.8], speed: [0.6, 1.6], dir: 'up', spread: 0.3, tex: 'hammerglow', size: [0.05, 0.22, 0.03], sj: [0.5, 1.5], alpha: [0, 1, 0], pick: ['#ffd090', '#ffb060', '#d8c0ff'] },
        { at: P0(-0.7, 0, 2.6), shape: box(-0.2, 0.2, -1, 1, 0, 0.1), rate: 10, life: [0.4, 0.9], speed: [0.4, 1.1], dir: 'up', tex: 'hammerglow', size: [0.18, 0.05], alpha: [1, 0], pick: CC, when: (I) => I.st.hit },
        air('lateststar', CC, { rate: 18, size: [0.03, 0.24, 0.03], twinkle: 2.2 }),
        { at: B(2.6), shape: { k: 'body' }, rate: 6, life: [0.6, 1.1], speed: [0.1, 0.5], dir: 'up', tex: 'hammerglow', size: [0.03, 0.18, 0.03], alpha: [0, 1, 0], pick: CC },
        ...wake('staveline', ['#ffe8c8', '#c0a0ff', '#4a40c0'], ['#ffffff', '#90a0ff', '#3040b0']),
      ],
    });
  }

  // =====================================================================
  // VOLT — a plug and a socket that want nothing in the world except each other. You are the only thing
  // keeping them apart. There was a sign about this. You are holding on with both hands, and it is
  // getting harder.
  // =====================================================================
  {
    const BL = '#7fd8ff', DB = '#3a6dff', YL = '#ffe04a';
    const RB = ramp([14, 18, 34], [66, 84, 128], [150, 220, 255], 0.4, 0.2), PB = ramp([26, 34, 62], [104, 132, 190], [210, 240, 255], 0.4, 0.3), YE = ramp([140, 96, 10], [255, 214, 52], [255, 255, 220], 0.3, 0.2), BR = ramp([112, 82, 40], [255, 226, 150], [255, 255, 240], 0.5, 0.5);
    function build(I, h) {
      const st = I.st, L = [], t = st.t, s = st.mv > 0.5 ? st.as : 1, k = st.k, tug = 0.5 + 0.5 * sn(t * 1.9), jt = 0.035 * (0.4 + tug); st.tug = tug; st.ax = []; st.tip = []; st.pts = [];
      [-1, 1].forEach((q, i) => {
        const j = () => A.rnd(-jt, jt), p = add(K.hand(h, q * s), [j(), 0, j()]), v = nrm([-q * (0.5 + 0.16 * tug), 0.1, 0.84 - 0.1 * tug]), at = (e) => add(p, v, e * k), G = [];
        // the lead: up off the floor, over your shoulder height, and into the back of it
        const e = at(-0.75), C = curve([[h.x + q * 1.1, h.y + 1.7, h.z + 0.14], [h.x + q * 2.2, h.y + 1.5, h.z + 0.14], [h.x + q * 3.15, h.y + 0.75, h.z + 0.3], [h.x + q * (3.5 + 0.1 * sn(t * 2 + i)), h.y + 0.2, h.z + 2.1], [e[0] + q * 0.62, e[1], e[2] - 0.45], e], 5); limb(G, C, C.map(() => 0.17), 7, RB); st.pts[i] = C; for (let u = 3; u < C.length - 2; u += 5) limb(G, [C[u], C[u + 1]], [0.185, 0.185], 7, YE);
        limb(G, [at(-0.8), at(-0.6), at(-0.45), at(-0.3), at(-0.15), at(0)], [0.2, 0.27, 0.21, 0.29, 0.23, 0.33], 8, RB);
        if (q < 0) { limb(G, [at(0), at(0.18), at(0.95), at(1.1)], [0.36, 0.56, 0.6, 0.52], 8, PB, { cap: 1 }); limb(G, [at(0.42), at(0.6)], [0.6, 0.62], 8, YE); for (const o of [-1, 1]) { const w = nrm([-v[2], 0, v[0]]), c = add(at(1.5), w, o * 0.26 * k); slab(G, c, v.map((x) => x * 0.44 * k), w.map((x) => x * 0.045 * k), [0, 0.13 * k, 0], BR); st.tip.push(add(c, v, 0.44 * k)); } }
        else { limb(G, [at(0), at(0.18), at(0.85), at(1.05)], [0.4, 0.62, 0.68, 0.64], 8, PB, { cap: 1 }); limb(G, [at(0.42), at(0.58)], [0.67, 0.68], 8, YE); st.sock = at(1.06); st.sv = v; }
        G.sort((a, b) => a.d - b.d); G.forEach((g, n) => L.push({ d: n, y: h.y + (g.y > h.y + 0.4 ? 1 : i || q > 0 ? 0.5 : 0.5), F: g.F }));
      });
      st.mid = lerp3(lerp3(st.tip[0], st.tip[1], 0.5), st.sock, 0.5); st.L = L;
    }
    V.def('sockface', (g, c, v, N) => { const m = N / 2; g.fillStyle = '#1a2036'; g.beginPath(); g.arc(m, m, m * 0.96, 0, TAU); g.fill(); g.strokeStyle = '#7f9cd0'; g.lineWidth = N * 0.05; g.beginPath(); g.arc(m, m, m * 0.84, 0, TAU); g.stroke(); g.fillStyle = V.rgba(V.hot(c, 0.5), 1); for (const x of [0.3, 0.7]) { g.beginPath(); g.roundRect(N * x - N * 0.045, N * 0.3, N * 0.09, N * 0.28, N * 0.03); g.fill(); } g.beginPath(); g.arc(m, N * 0.73, N * 0.075, 0, TAU); g.fill(); }, { size: 72 });
    V.def('hazardtri', (g, c, v, N) => { const m = N / 2; g.lineJoin = 'round'; const tri = (k) => { g.beginPath(); g.moveTo(m, N * (0.12 + 0.1 * k)); g.lineTo(N * (0.92 - 0.1 * k), N * (0.86 - 0.05 * k)); g.lineTo(N * (0.08 + 0.1 * k), N * (0.86 - 0.05 * k)); g.closePath(); }; g.strokeStyle = g.fillStyle = '#141824'; g.lineWidth = N * 0.1; tri(0); g.fill(); g.stroke(); g.fillStyle = '#ffd834'; tri(0.35); g.fill(); g.fillStyle = '#141824'; g.beginPath(); for (const [x, y] of [[0.56, 0.3], [0.38, 0.6], [0.48, 0.6], [0.43, 0.8], [0.63, 0.52], [0.52, 0.52]]) g.lineTo(x * N, y * N); g.fill(); }, { size: 56 });
    V.flip('plasmaknot', 6, 100, (u, v, t, o, i) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y), a = Math.atan2(y, x); if (r > 1) return; let k = 0; for (let j = 0; j < 7; j++) { const b = (j / 7) * TAU + A.hash(i * 9 + j) * 1.2, w = 0.5 * (K.surf.noise(r * 5 + j * 3, i * 2.3 + j, 1) - 0.5) * r * 2, d = Math.atan2(sn(a - b - w), cs(a - b - w)) * r; k += Math.exp(-Math.abs(d) * 34) * cl((0.7 + 0.3 * A.hash(j + i * 3) - r) * 5); } const q = Math.exp(-r * r * 26); o[1] = cl(k + q * 1.3 + 0.2 * Math.exp(-r * r * 5)); o[0] = 0.45 + 0.5 * cl(q * 1.5 + k * 0.4); });
    silk('acwave', 2, 0.26, (g, w, N, c, i) => { for (const [k, l, a] of [[0, 0.09, 0.4], [0.75, 0.04, 1]]) { g.strokeStyle = V.rgba(V.hot(c, k), a); g.lineWidth = N * l; g.beginPath(); for (let j = 0; j <= 14; j++) { const q = ((i + j / 14) / 2) * TAU * 2; g.lineTo((j / 14 - 0.5) * w, N * 0.27 * Math.max(-0.85, Math.min(0.85, 1.4 * sn(q)))); } g.stroke(); } });
    V.def('fizzspark', (g, c, v, N) => { const m = N / 2; rad(g, m, m, m * 0.8, [[0, V.rgba(V.hot(c, 0.6), 0.7)], [0.4, V.rgba(c, 0.2)], [1, V.rgba(c, 0)]]); g.strokeStyle = '#fff'; g.lineWidth = N * 0.075; g.lineJoin = 'miter'; g.beginPath(); const P = [[[0.14, 0.62], [0.42, 0.36], [0.54, 0.6], [0.88, 0.32]], [[0.16, 0.34], [0.5, 0.58], [0.46, 0.34], [0.86, 0.66]]][v]; for (const [x, y] of P) g.lineTo(x * N, y * N); g.stroke(); }, { vars: 2, size: 38 });
    V.def('earthweb', (g, c, v, N) => { const m = N / 2, r = K.rng(8 + v * 5); g.lineCap = 'round'; const go = (x, y, a, l, w) => { if (l < N * 0.03) return; let X = x, Y = y; V.lit(g, c, w, 0.95, (p) => { p.moveTo(x, y); X = x; Y = y; const q = K.rng((a * 1000) | 0); let b = a; for (let k = 0; k < 4; k++) { b += (q() - 0.5) * 1.1; X += cs(b) * l * 0.25; Y += sn(b) * l * 0.25; p.lineTo(X, Y); } }); if (w > N * 0.0035) { go(X, Y, a + 0.3 + r() * 0.4, l * 0.62, w * 0.7); go(X, Y, a - 0.3 - r() * 0.4, l * 0.55, w * 0.7); } }; for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU + r() * 0.5; go(m + cs(a) * m * 0.2, m + sn(a) * m * 0.2, a, m * 0.4, N * 0.009); } }, { vars: 3, size: 210 });
    lump('ozone', { seed: 61, s: 2.1, rag: 1.4, hard: 1.4, al: 0.55, base: 0.5, con: 1.6 });
    V.def('ampring', (g, c, v, N) => { const m = N / 2; V.lit(g, c, N * 0.014, 1, (p) => { for (let k = 0; k <= 72; k++) { const a = (k / 72) * TAU, r = m * (0.8 + 0.055 * (k % 2 ? 1 : -1) * (k % 5 ? 1 : 2.2)); p[k ? 'lineTo' : 'moveTo'](m + cs(a) * r, m + sn(a) * r); } }); }, { size: 140 });
    mote('hotmetal', 0.2, 0.42, 30);
    const sock = (ctx, I, al) => { const st = I.st; if (!st.sock) return; const w = nrm([-st.sv[2], 0, st.sv[0]]), c = st.sock; pic(ctx, V.tex('sockface', BL), c, add(c, w, 0.6 * st.k), add(c, [0, 0.6, 0], st.k), al); };
    const mid = (I, h) => I.st.mid || B(6)(I, h), prong = (I, h) => (I.st.tip && I.st.tip.length ? I.st.tip[(Math.random() * 2) | 0] : B(6)(I, h)), so = (I, h) => I.st.sock || B(6)(I, h), lead = (I, h) => { const P = I.st.pts && I.st.pts[(Math.random() * 2) | 0]; return P ? P[(Math.random() * P.length) | 0] : B(1)(I, h); }, near = (I) => 0.35 + 0.9 * (I.st.tug || 0), CC = ['#ffffff', BL, DB];
    // facing you while you stand; the way you are going while you walk
    const arms = (I, h, x, y, z) => { const a = wide(I, h, x, y, z), k = I.st.mv, r = aim(0, 1, [x, y, z]), l = aim(0, 1, [-x, y, z]); return k > 0.5 ? a : { armR: r[0], armRside: r[1], armL: l[0], armLside: l[1] }; };
    sig('volt', {
      plateZ: 9.8, build, shade: ['10,20,60', 3.2],
      start(st) { st.tug = 0; st.pts = []; st.tip = []; st.sock = st.sv = st.mid = null; },
      pose(I, h) { const st = I.st, j = 0.05 * (0.4 + st.tug) * (1 - st.mv * 0.5); return Object.assign(turn(h, 0, 1, 1 - st.mv), arms(I, h, 0.8, 0.12, 0.74 - 0.12 * st.tug + A.rnd(-j, j)), { roll: A.rnd(-j, j) * 0.5, look: 0.2, headYaw: 0.35 * sn(st.t * 2.3) }); },
      tint: () => ({ c: [206, 236, 255], k: 0.26, e: 0.06, ol: 1.4 }), light: (I) => ({ r: 7.8, c: '#8adcff', f: 0.36 + 0.24 * (I && I.st ? (I.st.tug || 0) * (0.6 + 0.4 * Math.random()) : 0), g: 0.32 }),
      vfx: () => [
        solids((ctx, I, h, f) => { if (f) sock(ctx, I, 1); }),
        shine((ctx, I) => { const st = I.st, u = (st.t * 1.4) % 1; if (!st.sock) return; sock(ctx, I, 0.5); for (const P of st.pts) { const q = P.map(PJ), n = q.length - 1, i = Math.min(n - 1, Math.floor(u * n)), p = [q[i][0] + (q[i + 1][0] - q[i][0]) * (u * n - i), q[i][1] + (q[i + 1][1] - q[i][1]) * (u * n - i)]; wire(ctx, q, [[0.34, 0.1, DB], [0.05, 0.35, BL]]); K.glow(ctx, BL, p[0], p[1], 0.75, 0.8); K.glow(ctx, '#ffffff', p[0], p[1], 0.25, 0.9); } for (const p of st.tip) { const q = PJ(p); K.glow(ctx, BL, q[0], q[1], 0.6, 0.8); } }),
        halo(mid, 3.6, DB, 0.5, { when: near }), halo(B(1), 3.6, DB, 0.26),
        // they can nearly reach
        { kind: 'arc', side: -1, every: [0.05, 0.11], life: 0.18, n: 2, jag: 0.34, seg: 9, ends: (I, h) => [prong(I, h), so(I, h)], width: [0.13, 0.09], color: ['#ffffff', BL], alpha: [1, 0.9] },
        { kind: 'arc', side: -1, every: [0.12, 0.3], life: 0.22, n: 1, jag: 0.6, seg: 12, ends: (I, h) => { const a = prong(I, h), b = so(I, h); return [a, [b[0], b[1] - 0.5, b[2] + A.rnd(0.4, 1.3)]]; }, width: [0.09, 0.04], color: ['#e8f8ff', DB], alpha: [1, 0.6] },
        { kind: 'arc', every: [0.16, 0.4], life: 0.2, n: 1, jag: 0.3, seg: 8, ends: (I, h) => { const p = lead(I, h); return [p, [p[0] + A.rnd(-1, 1), p[1] + A.rnd(-0.4, 0.4), h.z + 0.05]]; }, width: [0.08, 0.04], color: ['#ffffff', BL], alpha: [1, 0.6] },
        // and it climbs, and lets go, and starts again
        ...[0, 0.5].map((o) => ({ kind: 'beam', side: -1, jag: 0.24, flick: 0.05, seg: 13, from: (I, h) => (I.st.tip[0] ? lerp3(I.st.tip[0], I.st.tip[1], 0.5) : B(5)(I, h)), to: so, mid: (I, h) => { const u = (I.st.t * 0.9 + o) % 1, p = mid(I, h); return [p[0], p[1] - 0.3, p[2] + 0.4 + 6.6 * u]; }, width: [0.12, 0.16, 0.12], color: ['#ffffff', BL, '#ffffff'], alpha: [1, 1, 1], when: (I) => { const u = (I.st.t * 0.9 + o) % 1; return cl(u * 8) * cl((1 - u) * 5); } })),
        { side: -1, at: mid, rate: 15, life: [0.12, 0.26], tex: 'plasmaknot', size: [0.8, 1.25], sj: [0.7, 1.25], alpha: [1, 0.7, 0], pick: [BL, '#b0e8ff', DB], rot: [0, TAU], when: near },
        { side: -1, at: mid, rate: 3.2, life: [0.7, 1], tex: 'ampring', size: [0.3, 1.5, 2.1], alpha: [0.9, 0.45, 0], pick: [BL, DB], rot: [0, TAU], spin: [-1, 1], when: near },
        { at: prong, rate: 46, life: [0.5, 1.1], speed: [1.2, 4], dir: 'up', spread: 1.1, drag: 0.4, acc: [0, 0, -9], tex: 'hotmetal', size: [0.13, 0.08, 0.02], sj: [0.5, 1.4], stretch: 0.045, maxLen: 0.5, alpha: [1, 1, 0], pick: ['#ffffff', YL, BL], when: near },
        { ground: 1, at: B(0.03), burst: { every: [0.16, 0.34], n: 1 }, life: [0.16, 0.34], flat: 0, tex: 'earthweb', size: [2.3, 2.9], sj: [0.75, 1.1], alpha: [1, 0.7, 0], pick: [BL, DB, '#c8ecff'], rot: [0, TAU] },
        { solid: 1, add: 0, local: 1, at: B(3), shape: { k: 'ring', r: 3.1, r0: 2.7 }, rate: 1.7, prewarm: 5, life: [3.4, 4.6], speed: [0.1, 0.35], dir: 'up', orbit: 0.42, tex: 'hazardtri', size: [0.06, 0.29, 0.29, 0.06], sj: [0.8, 1.15], alpha: [0, 1, 1, 0], pick: ['#ffffff'], rot: [-0.3, 0.3], spin: [-0.4, 0.4] },
        ...[0, 1].map((k) => ({ kind: 'trail', ribbon: 1, tex: 'acwave', tile: 1.5, at: (I, h) => { const a = -I.st.t * 1.7 + k * Math.PI; return [h.x + 2.75 * cs(a), h.y + 1.9 * sn(a), h.z + 1.5 + k * 1.1 + 0.35 * sn(a * 2)]; }, time: 1.25, width: [0.2, 0.6, 0.45], color: k ? ['#ffffff', '#a8c4ff', DB] : ['#ffffff', BL, '#2a7ae0'], alpha: [1, 0.85, 0] })),
        { side: -1, local: 1, at: mid, shape: { k: 'sphere', r: 0.9 }, rate: 9, prewarm: 2, life: [1, 1.8], speed: [0.4, 1], dir: 'up', tex: 'ozone', fps: 7, size: [0.5, 0.95, 1.1], alpha: [0, 0.6, 0], pick: [DB, '#4a9aff', '#7a5aff'] },
        { side: -1, local: 1, at: B(0.3), shape: { k: 'disk', r: 2.8 }, rate: 6, prewarm: 3, life: [2, 3.2], speed: [0.1, 0.4], dir: 'tan', tex: 'ozone', fps: 5, size: [0.6, 1.1, 1.2], alpha: [0, 0.5, 0], pick: [DB, '#4a9aff'] },
        { local: 1, at: B(0), shape: box(-3.3, 3.3, -1.8, 1.8, 0.3, 6.6), rate: 26, prewarm: 2, life: [0.25, 0.6], speed: [0, 0.6], tex: 'fizzspark', size: [0.06, 0.2, 0.05], sj: [0.6, 1.5], alpha: [1, 0.8, 0], pick: CC, rot: [0, TAU] },
        { at: B(2.6), shape: { k: 'body' }, rate: 14, life: [0.12, 0.3], tex: 'fizzspark', size: [0.12, 0.24, 0.1], sj: [0.6, 1.4], alpha: [1, 0.8, 0], pick: CC, rot: [0, TAU] },
        ...wake('acwave', ['#ffffff', BL, DB], ['#ffffff', '#a8c4ff', DB], { time: 0.9, tile: 2 }),
        { at: B(0.1), shape: { k: 'disk', r: 0.8 }, rate: 40, life: [0.3, 0.7], speed: [1, 3], dir: 'up', spread: 1, acc: [0, 0, -8], tex: 'hotmetal', size: [0.1, 0.02], stretch: 0.04, maxLen: 0.4, alpha: [1, 0], pick: ['#ffffff', YL, BL], when: (I) => I.st.mv },
      ],
    });
  }

  // =====================================================================
  // ZEPHYR — a page out of somebody's exercise book, folded properly, with the wind behind it. It was
  // supposed to go as far as the teacher's desk. It is on its fourth country now, it still has the sums
  // on it, and it would like you to keep your arms in.
  // =====================================================================
  {
    const MT = '#c8ffe8', TL = '#7ad8b8';
    const PA = ramp([168, 196, 206], [255, 255, 252], [255, 255, 255], 0.2), PU = ramp([86, 124, 140], [182, 212, 214], [240, 255, 250], 0.2);
    // a dart: which way it points, which way is its right, its up, and how big
    function dart(L, O, f, r, u, s, y, rows) {
      const p = (a, b, c) => [O[0] + (f[0] * a + r[0] * b + u[0] * c) * s, O[1] + (f[1] * a + r[1] * b + u[1] * c) * s, O[2] + (f[2] * a + r[2] * b + u[2] * c) * s], N = p(2.95, 0, 0), KB = p(-1.7, 0, -0.95), KF = p(1.5, 0, -0.34), F = [];
      for (const q of [-1, 1]) { const T = p(-1.95, 0.14 * q, 0), W = p(-2.05, 2.62 * q, 0.5), Q = p(-1.95, 1.25 * q, 0.1), far = add(lerp3(T, W, 0.5), u, -5), near = p(0, -5 * q, 0); for (const [a, b, c] of [[N, KF, T], [KF, KB, T]]) { face(F, [a, b, c], near, PU); face(F, [a, b, c], p(0, 5 * q, 0), PU); } const top = [], bot = [], up = add(lerp3(T, W, 0.5), u, 5); face(top, [N, T, Q], far, PA); face(top, [N, Q, W], far, (l, g) => PA(l * 0.74, g)); face(bot, [N, T, W], up, PU); F.push(...bot, ...top); if (rows && top.length) rows.push({ N, T, W, q }); }
      L.push({ d: dep(O), y, F }); return { N, p };
    }
    function build(I, h) {
      const st = I.st, L = [], t = st.t, d = K.dirs(h), bk = 0.13 * sn(t * 0.9), pt = 0.07 + 0.06 * sn(t * 1.25), f = nrm([d.fx, d.fy, pt]), r0 = [d.rx, d.ry, 0], r = nrm([r0[0] * cs(bk), r0[1] * cs(bk), sn(bk)]), u = nrm([r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]), z = 1.75 + 0.14 * sn(t * 1.25); st.z = z - 1.75; st.bk = bk; st.rows = []; if (u[2] < 0) for (let i = 0; i < 3; i++) u[i] *= -1;
      const D = dart(L, [h.x, h.y, h.z + z], f, r, u, 1.14 * st.k, h.y - 1, st.rows); st.p = D.p; st.f = f; L[0].d = -9;
      // and three more, that came along
      st.kid = [0, 1, 2].map((i) => { const a = t * (0.95 + 0.1 * i) + i * 2.1, R = 2.75 + 0.2 * i, zz = 3.4 + i * 1.15, at = (e) => [h.x + R * cs(e) * 1.1, h.y + R * sn(e) * 0.62, h.z + zz + 0.75 * sn(e * 2 + i)], o = at(a), q = nrm(sub(at(a + 0.06), o)), rr = nrm([q[1], -q[0], 0.5 * sn(a)]), uu = [rr[1] * q[2] - rr[2] * q[1], rr[2] * q[0] - rr[0] * q[2], rr[0] * q[1] - rr[1] * q[0]]; if (uu[2] < 0) for (let j = 0; j < 3; j++) uu[j] *= -1; dart(L, o, q, rr, uu, 0.36 * st.k, o[1]); return o; });
      L.sort((a, b) => a.d - b.d); st.L = L;
    }
    silk('dashpath', 2, 0, (g, w, N, c) => { g.lineCap = 'round'; for (const [col, l] of [[V.rgba(A.mix(c, [40, 110, 110], 0.55), 0.85), 0.3], [V.rgba(V.hot(c, 0.7), 1), 0.17]]) { g.strokeStyle = col; g.lineWidth = N * l; g.beginPath(); g.moveTo(-w * 0.2, 0); g.lineTo(w * 0.2, 0); g.stroke(); } }, 48);
    silk('mintgust', 2, 0.42, (g, w, N, c, i) => { for (const [y, l, k] of [[-0.24, 0.05, 0.4], [0, 0.07, 0.9], [0.22, 0.045, 0.5]]) { g.strokeStyle = V.rgba(V.hot(c, k), 0.95); g.lineWidth = N * l; g.beginPath(); for (let j = 0; j <= 10; j++) g.lineTo((j / 10 - 0.5) * w, N * (y + 0.05 * sn(((i + j / 10) / 2) * TAU + y * 9))); g.stroke(); } });
    V.def('papercurl', (g, c, v, N) => { g.lineCap = 'round'; const go = (w, col) => { g.strokeStyle = col; g.lineWidth = N * w; g.beginPath(); g.moveTo(N * 0.04, N * 0.72); g.quadraticCurveTo(N * 0.4, N * 0.76, N * 0.66, N * 0.66); for (let k = 0; k <= 22; k++) { const a = 1.15 - k * 0.26, r = N * 0.2 * (1 - k / 27); g.lineTo(N * 0.66 + cs(a) * r * 1.02, N * 0.47 + sn(a) * r); } g.stroke(); if (v) { g.beginPath(); g.moveTo(N * 0.12, N * 0.88); g.quadraticCurveTo(N * 0.45, N * 0.92, N * 0.74, N * 0.82); g.stroke(); } }; go(0.15, V.rgba(A.mix(c, [60, 140, 140], 0.5), 0.35)); go(0.06, V.rgba(V.hot(c, 0.65), 1)); }, { vars: 2, size: 72 });
    V.def('thistleseed', (g, c, v, N) => { const m = N / 2; g.lineCap = 'round'; for (let k = 0; k < 13; k++) { const a = -Math.PI / 2 + (k - 6) * 0.23, r = N * 0.42; g.strokeStyle = V.rgba(V.hot(c, 0.7), 0.95); g.lineWidth = N * 0.022; g.beginPath(); g.moveTo(m, N * 0.52); g.lineTo(m + cs(a) * r, N * 0.52 + sn(a) * r); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(m + cs(a) * r, N * 0.52 + sn(a) * r, N * 0.03, 0, TAU); g.fill(); } g.strokeStyle = '#8a7a5a'; g.lineWidth = N * 0.035; g.beginPath(); g.moveTo(m, N * 0.52); g.lineTo(m + N * 0.02, N * 0.8); g.stroke(); g.fillStyle = '#6e5a3e'; g.beginPath(); g.ellipse(m + N * 0.02, N * 0.86, N * 0.04, N * 0.1, 0.1, 0, TAU); g.fill(); }, { size: 54 });
    lump('skycloud', { seed: 72, s: 1.7, sq: 1.45, rag: 1, hard: 2.2, al: 0.9, base: 0.62, con: 0.7, top: 0.3 });
    V.def('mintleaf', (g, c, v, N) => { g.fillStyle = V.rgba(c, 1); g.beginPath(); g.moveTo(N * 0.06, N * 0.5); g.quadraticCurveTo(N * 0.4, N * (0.1 + 0.12 * v), N * 0.94, N * 0.5); g.quadraticCurveTo(N * 0.45, N * (0.86 - 0.1 * v), N * 0.06, N * 0.5); g.fill(); g.strokeStyle = V.rgba(V.hot(c, 0.7), 0.9); g.lineWidth = N * 0.05; g.beginPath(); g.moveTo(N * 0.1, N * 0.5); g.lineTo(N * 0.86, N * 0.5); g.stroke(); }, { vars: 2, size: 34 });
    V.def('slipline', (g, c, v, N) => { const q = g.createLinearGradient(0, 0, N, 0); q.addColorStop(0, V.rgba(c, 0)); q.addColorStop(0.7, V.rgba(V.hot(c, 0.5), 0.9)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.ellipse(N / 2, N / 2, N / 2, N * 0.07, 0, 0, TAU); g.fill(); }, { size: 64 });
    V.def('sumscrap', (g, c, v, N) => { g.font = `bold ${N * 0.42}px "Comic Sans MS", cursive, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const s = ['2+2', '7×6', '=5?', 'A+'][v]; g.lineJoin = 'round'; g.strokeStyle = 'rgba(30,80,90,0.8)'; g.lineWidth = N * 0.1; g.strokeText(s, N / 2, N / 2); g.fillStyle = v === 3 ? '#ff9a8a' : V.rgba(V.hot(c, 0.6), 1); g.fillText(s, N / 2, N / 2); }, { vars: 4, size: 64 });
    mote('airmote', 0.12, 0.4, 30);
    // the lines are still on it
    const ruled = (ctx, I) => { for (const { N, T, W, q } of I.st.rows || []) { const n = 9, ln = (a, b, c, w) => { const p = PJ(a), e = PJ(b); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(e[0], e[1]); ctx.stroke(); }; for (let i = 1; i < n; i++) { const k = i / n; ln(lerp3(N, T, k), lerp3(N, W, k), 'rgba(90,160,200,0.5)', 0.028); } ln(lerp3(T, N, 0.02), lerp3(W, N, 0.02), 'rgba(90,160,200,0.5)', 0.028); if (q > 0) ln(lerp3(T, W, 0.72), lerp3(N, T, 0.35), 'rgba(240,110,120,0.75)', 0.04); ln(N, lerp3(T, W, 0.47), 'rgba(110,160,170,0.7)', 0.03); } };
    const wt = (q) => (I, h) => (I.st.p ? I.st.p(-2, 2.55 * q, 0.5) : B(2)(I, h)), back = (I) => (I.st.f ? [-I.st.f[0], -I.st.f[1], 0.05] : [-1, 0, 0]), CC = ['#ffffff', MT, TL], round = (I, h) => { const d = K.dirs(h), a = A.rnd(-3, 3), b = A.rnd(-1.6, 1.6) * 1.5; return [h.x + d.fx * 2.2 + d.rx * a * 0.8, h.y + d.fy * 1.6 + d.ry * a * 0.8, h.z + 2.6 + b]; };
    sig('zephyr', {
      plateZ: 9.7, build, shade: ['40,80,80', 2.7],
      start(st) { st.rows = []; st.kid = []; st.p = st.f = null; st.z = st.bk = 0; },
      pose(I) { const st = I.st; return { dz: 0.18 + (st.z || 0), roll: -0.8 * st.bk, fwd: -0.85 }; },
      tint: () => ({ c: [224, 255, 244], k: 0.2, e: 0.04, ol: 1.4 }), light: () => ({ r: 7.2, c: '#c0ffe8', f: 0.36, g: 0.26 }),
      vfx: () => [
        solids((ctx, I, h, f) => { if (!f) ruled(ctx, I); }),
        shine((ctx, I) => { for (const { N, T, W } of I.st.rows || []) { wire(ctx, [N, W, T].map(PJ), [[0.5, 0.05, TL], [0.16, 0.16, TL], [0.035, 0.55, '#f0fffa']]); ctx.fillStyle = A.rgb('#d8fff4', 0.2); ctx.fill(); } }),
        halo(B(2.4), 4.2, TL, 0.34), halo(B(6), 3, '#a8f0ff', 0.2),
        // where they have been
        ...[0, 1, 2].map((k) => ({ solid: 1, kind: 'trail', ribbon: 1, add: 0, tex: 'dashpath', tile: 0.7, at: (I, h) => (I.st.kid[k] ? I.st.kid[k] : B(4)(I, h)), time: 2.1, width: [0.17, 0.17], color: [['#ffffff'], ['#d8fff0'], ['#c8f4ff']][k], alpha: [0.95, 0.85, 0] })),
        ...[-1, 1].map((q) => ({ kind: 'beam', tex: 'mintgust', tile: 2, scroll: -2.4, seg: 18, from: wt(q), mid: (I, h) => { const p = wt(q)(I, h), b = back(I); return [p[0] + b[0] * 1 + 0.25 * sn(I.st.t * 2 + q), p[1] + b[1], p[2] + 0.3 * sn(I.st.t * 1.7 + q)]; }, to: (I, h) => { const p = wt(q)(I, h), b = back(I); return [p[0] + b[0] * 1.9, p[1] + b[1] * 1.9, p[2] + 0.3 + 0.5 * sn(I.st.t * 1.3 + q * 2)]; }, width: [0.1, 0.5, 0.7], color: ['#ffffff', MT, TL], alpha: [0.95, 0.75, 0] })),
        ...[0, 1].map((k) => ({ kind: 'trail', ribbon: 1, tex: 'mintgust', tile: 2.4, at: (I, h) => { const a = I.st.t * 1.05 + k * Math.PI; return [h.x + 3 * cs(a), h.y + 2.1 * sn(a), h.z + 2.4 + 2.2 * k + 1.1 * sn(a * 1.5 + k)]; }, time: 1.7, width: [0.1, 0.78, 0.6, 0.2], color: k ? ['#ffffff', '#b8f0ff', '#5ac0d8'] : ['#ffffff', MT, TL], alpha: [0.95, 0.75, 0] })),
        { solid: 1, add: 0, at: round, rate: 4.4, prewarm: 2, life: [1.1, 1.8], speed: [1.4, 2.4], dir: back, tex: 'papercurl', size: [0.2, 0.48, 0.52], sj: [0.7, 1.3], alpha: [0, 1, 0], pick: ['#ffffff', MT, '#c8f4ff'] },
        { at: round, rate: 17, prewarm: 1, life: [0.6, 1.1], speed: [3.4, 5.4], dir: back, tex: 'slipline', size: [0.14, 0.22], stretch: 0.3, maxLen: 1.6, alpha: [0, 0.75, 0], pick: CC },
        { solid: 1, add: 0, local: 1, at: B(2.2), shape: box(-3.2, 3.2, -1.7, 1.7, -1, 4.2), rate: 6, prewarm: 5, life: [3, 4.6], speed: [0.4, 0.9], dir: [0.6, 0, 0.35], spread: 0.4, orbit: 0.22, tex: 'thistleseed', size: [0.1, 0.27, 0.25], sj: [0.7, 1.35], alpha: [0, 1, 1, 0], pick: ['#ffffff'], rot: [-0.5, 0.5], spin: [-0.5, 0.5] },
        { side: -1, solid: 1, add: 0, local: 1, at: B(0.25), shape: { k: 'ring', r: 2.9, r0: 1.2 }, rate: 6, prewarm: 6, life: [3.4, 5], speed: [0.1, 0.3], dir: 'tan', tex: 'skycloud', fps: 2, size: [0.55, 0.95, 0.95], sj: [0.7, 1.25], alpha: [0, 0.85, 0], pick: ['#ffffff', '#e4fff6', '#d8f4ff'] },
        { side: 1, solid: 1, add: 0, local: 1, at: B(0.1), shape: box(-2.8, 2.8, 1.1, 1.9, 0, 0.1), rate: 2, prewarm: 6, life: [3.4, 5], speed: [0.1, 0.3], dir: [1, 0, 0], tex: 'skycloud', fps: 2, size: [0.4, 0.65, 0.65], sj: [0.7, 1.2], alpha: [0, 0.8, 0], pick: ['#ffffff', '#e4fff6'] },
        { solid: 1, add: 0, local: 1, at: B(1.4), shape: { k: 'cyl', r0: 2, r: 3, h: 4 }, rate: 6, prewarm: 4, life: [2.2, 3.6], speed: [0.2, 0.6], dir: 'up', orbit: 0.95, tex: 'mintleaf', size: [0.08, 0.16, 0.14], sj: [0.6, 1.4], alpha: [0, 1, 1, 0], pick: [TL, '#a8e8b8', '#5ac8a0'], rot: [0, TAU], spin: [-2.4, 2.4] },
        { solid: 1, add: 0, side: -1, local: 1, at: B(3.8), shape: box(-2.9, 2.9, -1.4, 0, 0, 2.6), rate: 1.1, prewarm: 4, life: [2.6, 3.6], speed: [0.2, 0.5], dir: 'up', tex: 'sumscrap', size: [0.1, 0.33, 0.33], alpha: [0, 0.95, 0], pick: ['#ffffff', MT], rot: [-0.3, 0.3], spin: [-0.2, 0.2] },
        air('airmote', CC, { rate: 18 }),
        ...wake('mintgust', ['#ffffff', '#b8f0ff', '#5ac0d8'], ['#ffffff', MT, TL]),
      ],
    });
  }

  // =====================================================================
  // VERDANT — somebody left you in a nest. It has eggs in it, and one of them has already gone off. The
  // tree was not here this morning. Spring usually takes about three months, and this is what it looks
  // like if you boil that down until there is only a cupful left.
  // =====================================================================
  {
    const GR = '#4ae07a', LG = '#c8ffd8', EG = [[-1.12, 0.72, 2.75, 0.44], [1.02, 0.92, 2.72, 0.42]];
    const BK = ramp([52, 34, 26], [150, 106, 72], [214, 200, 150], 0.25), TW = [ramp([66, 44, 26], [186, 142, 88], [240, 224, 170], 0.25), ramp([52, 36, 30], [146, 108, 78], [220, 196, 150], 0.25), ramp([78, 58, 30], [214, 178, 112], [250, 240, 190], 0.25), ramp([40, 62, 32], [122, 168, 84], [214, 240, 170], 0.25)], DK = ramp([34, 22, 18], [88, 60, 42]), ZB = 1.15, ZT = 2.6;
    const BR = [[[0, 0, 0.9], [-1.5, -0.5, 1.35], [-2.65, -0.7, 3], [-3, -0.8, 4.8], [-2.35, -0.9, 6.3], [-1.2, -0.9, 7]], [[0, 0, 0.9], [1.5, -0.45, 1.3], [2.75, -0.6, 2.8], [2.95, -0.8, 4.3], [2.4, -0.9, 5.4]], [[0, 0, 0.9], [0.4, -1.6, 1.8], [0.9, -2, 3.6], [1.3, -1.8, 5.2], [0.85, -1.5, 6.2]]].map((P) => curve(P, 4));
    const SH = []; BR.forEach((P, b) => { for (let i = 9; i < P.length; i += 2) { const q = A.hash(b * 31 + i), a = q * TAU, p = P[i], e = add(p, [cs(a) * 0.75, sn(a) * 0.3, 0.1 + 0.5 * A.hash(i * 7 + b)]); SH.push([p, e, b]); } });
    const nest = once((L) => {
      { const P = []; limb(P, [[0.1, 0, 0], [0, 0, 0.35], [0, 0, 1.1]], [0.75, 0.42, 0.36], 8, BK); for (const g of P) L.push({ d: -8, y: -0.5, F: g.F }); for (const a of [0.4, 1.7, 2.9, 4.2, 5.4]) { const R = []; limb(R, [[0, 0, 0.35], [cs(a) * 0.8, sn(a) * 0.7, 0.14], [cs(a) * 1.6, sn(a) * 1.3, 0.02]], [0.26, 0.16, 0.03], 5, BK); for (const g of R) L.push({ d: -7 + sn(a), y: sn(a) > 0.2 ? 1 : -0.5, F: g.F }); } }
      BR.forEach((P, b) => { const G = []; limb(G, P, P.map((_, i) => 0.24 * Math.pow(1 - i / P.length, 0.8) + 0.035), 6, BK); G.forEach((g) => L.push({ d: -6 + g.d * 0.01, y: -1, F: g.F })); });
      for (const [p, e] of SH) { const G = []; limb(G, [p, lerp3(p, e, 0.5), e], [0.055, 0.045, 0.025], 4, TW[3]); for (const g of G) L.push({ d: -5, y: -1, F: g.F }); }
      // the bowl, and all the sticks in it
      const rr = (z) => 1.3 + 0.95 * Math.sqrt(cl((z - ZB) / (ZT - ZB))); { const F = []; face(F, Array.from({ length: 20 }, (_, i) => [cs((i / 20) * TAU) * 2.1, sn((i / 20) * TAU) * 1.75, ZT - 0.2]), [0, 0, -9], () => '#2c1c16'); L.push({ d: -4, y: -0.5, F }); }
      for (let k = 0; k < 4; k++) for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, b = ((i + 1) / 18) * TAU, z0 = ZB + (k / 4) * (ZT - ZB), z1 = ZB + ((k + 1) / 4) * (ZT - ZB), q = (e, z) => [cs(e) * rr(z) * 0.97, sn(e) * rr(z) * 0.83, z], F = []; face(F, [q(a, z0), q(b, z0), q(b, z1), q(a, z1)], [0, 0, (z0 + z1) / 2 + 0.3], DK); const f = sn((a + b) / 2) > 0; L.push({ d: f ? 5 : -9, y: f ? 1 : -1, F }); }
      const R = K.rng(77); for (let i = 0; i < 78; i++) { const z = i < 34 ? ZT - 0.16 + 0.34 * R() : ZB + 0.12 + (ZT - ZB - 0.2) * R(), a = R() * TAU, l = 0.35 + 0.5 * R(), r = rr(Math.min(ZT, z)) * (1 + 0.05 * R()), tz = (R() - 0.5) * 0.42, P = [0, 1, 2, 3].map((j) => { const e = a + (j / 3) * l, o = j === 0 || j === 3 ? 1.03 + 0.1 * R() : 1; return [cs(e) * r * o, sn(e) * r * 0.86 * o, z + tz * (j / 3 - 0.5)]; }), G = []; limb(G, P, [0.045, 0.075, 0.07, 0.03], 4, TW[(R() * 3.3) | 0]); const f = sn(a + l / 2) > -0.05; for (const g of G) L.push({ d: (f ? 6 : -3) + z * 0.1 + R() * 0.2, y: f ? 1 : -1, F: g.F }); }
    });
    function build(I, h) { const st = I.st, t = st.t, u = (t % 6.5) / 6.5; st.S = nest(); st.peep = u < 0.12 ? K.ease(u / 0.12) : u < 0.62 ? 1 : u < 0.74 ? 1 - K.ease((u - 0.62) / 0.12) : 0; const a = t * 0.85; st.bird = [h.x + 2.7 * cs(a), h.y + 1.7 * sn(a), h.z + 5 + 0.7 * sn(a * 2)]; st.bd = -sn(a) > 0 ? 1 : -1; st.leaf = SH; }
    V.def('speckegg', (g, c, v, N) => { const m = N / 2; g.save(); g.beginPath(); g.moveTo(m, N * 0.05); g.bezierCurveTo(N * 0.86, N * 0.1, N * 0.98, N * 0.94, m, N * 0.95); g.bezierCurveTo(N * 0.02, N * 0.94, N * 0.14, N * 0.1, m, N * 0.05); g.clip(); rad(g, N * 0.4, N * 0.34, N, [[0, '#f4fff4'], [0.4, V.rgba(c, 1)], [1, V.rgba(A.mix(c, [40, 80, 100], 0.7), 1)]]); const r = K.rng(9 + v); for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(80,70,60,${0.35 + 0.5 * r()})`; g.beginPath(); g.ellipse(r() * N, r() * N, N * (0.012 + 0.026 * r()), N * (0.01 + 0.02 * r()), r() * 3, 0, TAU); g.fill(); } g.restore(); if (v) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, 0); g.lineTo(N, 0); g.lineTo(N, N * 0.4); for (const [x, y] of [[0.84, 0.34], [0.74, 0.46], [0.6, 0.35], [0.48, 0.47], [0.34, 0.36], [0.2, 0.46], [0, 0.38]]) g.lineTo(x * N, y * N); g.fill(); } }, { vars: 2, size: 80 });
    V.def('cheeper', (g, c, v, N) => { const m = N / 2; rad(g, m, N * 0.62, N * 0.4, [[0, V.rgba(V.hot(c, 0.4), 1)], [0.85, V.rgba(c, 1)], [1, V.rgba(c, 0)]]); g.strokeStyle = V.rgba(c, 1); g.lineWidth = N * 0.035; for (const a of [-0.35, 0, 0.35]) { g.beginPath(); g.moveTo(m, N * 0.26); g.lineTo(m + N * 0.16 * a * 2, N * 0.08); g.stroke(); } g.fillStyle = '#26201c'; for (const x of [0.34, 0.66]) { g.beginPath(); g.arc(N * x, N * 0.52, N * 0.05, 0, TAU); g.fill(); } g.fillStyle = '#ff9a3a'; g.beginPath(); if (v) { g.moveTo(N * 0.37, N * 0.62); g.lineTo(m, N * 0.46); g.lineTo(N * 0.63, N * 0.62); g.lineTo(m, N * 0.82); g.fill(); g.fillStyle = '#c23a3a'; g.beginPath(); g.moveTo(N * 0.43, N * 0.63); g.lineTo(m, N * 0.55); g.lineTo(N * 0.57, N * 0.63); g.lineTo(m, N * 0.74); g.fill(); } else { g.moveTo(N * 0.41, N * 0.6); g.lineTo(m, N * 0.55); g.lineTo(N * 0.59, N * 0.6); g.lineTo(m, N * 0.7); g.fill(); } }, { vars: 2, size: 64 });
    V.def('youngleaf', (g, c, v, N) => { const q = g.createLinearGradient(0, 0, N, N); q.addColorStop(0, V.rgba(V.hot(c, 0.35), 1)); q.addColorStop(1, V.rgba(A.mix(c, [10, 70, 40], 0.45), 1)); g.fillStyle = q; g.beginPath(); g.moveTo(N * 0.04, N * 0.5); g.bezierCurveTo(N * 0.25, N * (0.02 + 0.08 * v), N * 0.7, N * 0.12, N * 0.97, N * 0.5); g.bezierCurveTo(N * 0.7, N * 0.86, N * 0.25, N * (0.96 - 0.08 * v), N * 0.04, N * 0.5); g.fill(); g.strokeStyle = V.rgba(V.hot(c, 0.75), 0.9); g.lineWidth = N * 0.035; g.beginPath(); g.moveTo(N * 0.06, N * 0.5); g.lineTo(N * 0.9, N * 0.5); for (const x of [0.28, 0.46, 0.64]) for (const s of [-1, 1]) { g.moveTo(N * x, N * 0.5); g.lineTo(N * (x + 0.13), N * (0.5 + 0.2 * s)); } g.stroke(); }, { vars: 2, size: 52 });
    V.def('primrose', (g, c, v, N) => { const m = N / 2; for (let k = 0; k < 5; k++) { g.save(); g.translate(m, m); g.rotate((k / 5) * TAU + v); g.fillStyle = V.rgba(k % 2 ? c : V.hot(c, 0.3), 1); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-N * 0.28, -N * 0.2, -N * 0.2, -N * 0.5, 0, -N * 0.4); g.bezierCurveTo(N * 0.2, -N * 0.5, N * 0.28, -N * 0.2, 0, 0); g.fill(); g.restore(); } rad(g, m, m, N * 0.14, [[0, '#ffd84a'], [0.8, '#f0a83a'], [1, 'rgba(240,168,58,0)']]); }, { vars: 2, size: 44 });
    V.flip('springwing', 6, 60, (u, v, t, o, i) => { const x = u * 2 - 1, y = v * 2 - 1, w = sn((i / 6) * TAU), bd = 0.17 * Math.pow(cl(1 - Math.pow((x - 0.05) / 0.5, 2)), 0.6) - Math.abs(y - 0.14), hd = 0.16 - Math.hypot(x - 0.46, y - 0.02), tl = x < -0.36 && x > -0.95 ? 0.04 + 0.22 * (-0.36 - x) - Math.abs(y - 0.12) : -1, wx = x + 0.02, yy = 0.12 - y, L0 = 0.95 * w, wg = Math.abs(wx + yy * 0.25) < 0.3 && (L0 > 0 ? yy > 0 && yy < L0 * (1 - Math.abs(wx) * 1.5) : yy < 0 && yy > L0 * (1 - Math.abs(wx) * 1.5)), bk = x > 0.58 && x < 0.84 ? (0.84 - x) * 0.25 - Math.abs(y - 0.02) : -1, ey = Math.hypot(x - 0.52, y + 0.03) < 0.045, d = Math.max(bd, hd, tl, bk); o[1] = Math.max(cl(d * 22), wg ? 1 : 0); o[0] = ey ? 0.02 : wg ? 0.3 + 0.24 * Math.abs(yy) : y > 0.17 ? 0.85 : 0.52; });
    silk('tendril', 2, 0.2, (g, w, N, c, i) => { g.strokeStyle = V.rgba(V.hot(c, 0.3), 1); g.lineWidth = N * 0.065; g.beginPath(); for (let j = 0; j <= 10; j++) g.lineTo((j / 10 - 0.5) * w, N * 0.09 * sn((i + j / 10) * Math.PI)); g.stroke(); for (const s of [-1, 1]) { g.save(); g.translate(s * w * 0.12, 0); g.rotate(s * 0.75 + 0.1); g.fillStyle = V.rgba(V.hot(c, s > 0 ? 0.25 : 0.05), 1); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(N * 0.16, -N * 0.2 * s - N * 0.06, N * 0.36, 0); g.quadraticCurveTo(N * 0.16, N * 0.1, 0, 0); g.fill(); g.restore(); } }, 80);
    V.def('springdrop', (g, c, v, N) => { const m = N / 2; rad(g, m, N * 0.62, m * 0.9, [[0, V.rgba(c, 0.5)], [1, V.rgba(c, 0)]]); g.fillStyle = V.rgba(V.hot(c, 0.35), 1); g.beginPath(); g.moveTo(m, N * 0.06); g.quadraticCurveTo(N * 0.82, N * 0.55, m, N * 0.86); g.quadraticCurveTo(N * 0.18, N * 0.55, m, N * 0.06); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(N * 0.43, N * 0.58, N * 0.05, N * 0.1, 0.2, 0, TAU); g.fill(); }, { size: 34 });
    V.def('newgrass', (g, c, v, N) => { const r = K.rng(4 + v * 7); g.lineCap = 'round'; for (let k = 0; k < 11; k++) { const x = N * (0.2 + 0.6 * r()), b = (x / N - 0.5) * 1.1 + (r() - 0.5) * 0.4, H = N * (0.4 + 0.5 * r()); g.strokeStyle = V.rgba(k % 3 ? A.mix(c, [20, 90, 50], 0.35 * r()) : V.hot(c, 0.35), 1); g.lineWidth = N * 0.045; g.beginPath(); g.moveTo(N * 0.5 + (x - N * 0.5) * 0.5, N * 0.98); g.quadraticCurveTo(x, N - H * 0.6, x + b * N * 0.3, N - H); g.stroke(); } }, { vars: 3, size: 56 });
    lump('mornmist', { seed: 83, s: 1.5, sq: 1.6, rag: 0.9, hard: 1.2, al: 0.5, base: 0.6 });
    mote('greenpollen', 0.18, 0.46, 32);
    const leaves = (ctx, I, h, al) => still(ctx, h, I.st.m, I.st.k, (c) => { const t = I.st.t; SH.forEach(([p, e, b], i) => { const q = [e, lerp3(p, e, 0.45), p]; q.forEach((o, j) => { const w = sn(t * 1.6 + i * 1.3 + j) * 0.16, a = (A.hash(i * 5 + j) - 0.5) * 2.4 + (j === 0 ? 0.6 : -0.7) + w, s = (0.34 - 0.05 * j) * (0.85 + 0.35 * A.hash(i + j * 9)); c.save(); c.translate(o[0], BY(o[1], o[2])); c.rotate(a); c.globalAlpha = al; if (j === 1 && i % 3 === 0) c.drawImage(V.tex('primrose', i % 2 ? '#ffd0e4' : '#fff6d8', i % 2), -s * 0.8, -s * 0.8, s * 1.6, s * 1.6); else c.drawImage(V.tex('youngleaf', ['#5ae07a', '#8af08a', '#3ac86a'][(i + j) % 3], j & 1), 0, -s * 0.75, s * 2, s * 1.5); c.restore(); }); }); c.globalAlpha = 1; });
    const eggs = (ctx, I, h, al, f) => still(ctx, h, 1, I.st.k, (c) => { const t = I.st.t, m = I.st.m, dr = (n, col, v, x, y, z, s) => { const p = [x * m, BY(y, z)]; c.globalAlpha = al; c.drawImage(V.tex(n, col, v), p[0] - s, p[1] - s * 1.16, s * 2, s * 2.32); }; EG.forEach(([x, y, z, s], i) => { if (i) { const k = I.st.peep; if (k > 0.02) { const p = [x * m, BY(y, z)]; c.globalAlpha = al; c.drawImage(V.tex('cheeper', '#ffe27a', k > 0.9 && sn(t * 16) > 0 ? 1 : 0), p[0] - 0.42, p[1] - 0.52 - 0.42 * k, 0.84, 0.84); } } dr('speckegg', i ? '#b8f0dc' : '#a8e8ff', i, x + (i ? 0.02 * sn(t * 21) * (I.st.peep > 0 && I.st.peep < 1 ? 1 : 0) : 0), y, z, s); }); c.globalAlpha = 1; });
    const birdie = (ctx, I, al) => { const st = I.st; if (!st.bird) return; const p = PJ(st.bird), r = 0.62 * st.k; ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(st.bd, 1); ctx.globalAlpha = al; ctx.drawImage(V.tex('springwing', '#3aa8d8', Math.floor(st.t * 13) % 6), -r, -r, r * 2, r * 2); ctx.restore(); ctx.globalAlpha = 1; };
    const twig = (I, h) => { const q = SH[(Math.random() * SH.length) | 0][1]; return I.st.w ? I.st.w(q[0], q[1], q[2]) : B(6)(I, h); }, CC = ['#ffffff', LG, GR];
    sig('verdant', {
      plateZ: 9.6, build, shade: ['20,60,30', 3],
      start(st) { st.peep = 0; st.bird = null; st.bd = 1; },
      pose: (I) => ({ dz: 0.32, bob: 0, look: 0.12 + 0.12 * sn(I.st.t * 0.7) }),
      tint: () => ({ c: [226, 255, 226], k: 0.2, e: 0.04, ol: 1.4 }), light: () => ({ r: 7.2, c: '#b0ffb8', f: 0.36, g: 0.28 }),
      vfx: () => [
        solids((ctx, I, h, f) => { const fr = I.st.bird && I.st.bird[1] >= h.y; if (!f) leaves(ctx, I, h, 1); else eggs(ctx, I, h, 1); if (fr === f) birdie(ctx, I, 1); }),
        shine((ctx, I, h) => { leaves(ctx, I, h, 0.32); eggs(ctx, I, h, 0.12); birdie(ctx, I, 0.25); }),
        halo(B(6), 3.8, '#6ae06a', 0.32), halo(B(1), 3.4, GR, 0.3),
        { solid: 1, kind: 'trail', ribbon: 1, add: 0, tex: 'tendril', tile: 1.5, at: (I, h) => { const p = I.st.bird; return p ? [p[0] - 0.4 * I.st.bd, p[1], p[2] - 0.1] : B(5)(I, h); }, time: 1.8, width: [0.4, 0.62, 0.4], color: ['#7af08a', '#4ad87a', '#2ab86a'], alpha: [1, 0.95, 0] },
        { solid: 1, add: 0, kind: 'trail', ribbon: 1, tex: 'tendril', tile: 1.5, at: (I, h) => { const a = -I.st.t * 1.05; return [h.x + 2.6 * cs(a), h.y + 1.9 * sn(a), h.z + 1.2 + 0.6 * sn(a * 2.5)]; }, time: 2.3, width: [0.16, 0.62, 0.6, 0.2], color: ['#c8ffb0', '#6ae07a', '#2aa85a'], alpha: [1, 0.95, 0] },
        // a drop at a time
        { side: -1, solid: 1, add: 0, at: twig, rate: 5, prewarm: 1, life: [1.2, 1.7], speed: [0, 0.1], dir: 'down', acc: [0, 0, -3.6], tex: 'springdrop', size: [0.04, 0.17, 0.15], sj: [0.7, 1.3], alpha: [1, 1, 1, 0], pick: ['#7aff9a', '#c8ffb0', '#5af0c0'] },
        { ground: 1, local: 1, at: B(0.03), shape: { k: 'disk', r: 2.8 }, rate: 4, life: [1, 1.4], flat: 0, tex: 'dewring', size: [0.1, 0.6, 0.8], alpha: [0.9, 0.5, 0], pick: [LG, GR] },
        { solid: 1, add: 0, local: 1, at: B(0.3), shape: { k: 'ring', r: 2.7, r0: 1.7, fy: 0.85 }, rate: 7, prewarm: 6, life: [3, 4.4], tex: 'newgrass', size: [0.05, 0.38, 0.42, 0.3], sj: [0.7, 1.3], alpha: [0, 1, 1, 0], pick: ['#6ae06a', '#8af08a', '#4ac86a'] },
        { solid: 1, add: 0, local: 1, at: B(0.35), shape: { k: 'ring', r: 2.8, r0: 1.8, fy: 0.85 }, rate: 2, prewarm: 6, life: [3, 4.6], tex: 'primrose', size: [0.02, 0.22, 0.24, 0.1], sj: [0.7, 1.25], alpha: [0, 1, 1, 0], pick: ['#fff2a8', '#ffc8e4', '#ffffff'], spin: [-0.2, 0.2] },
        { solid: 1, add: 0, at: twig, rate: 3.6, prewarm: 3, life: [2.2, 3.4], speed: [0.4, 0.9], dir: 'down', spread: 0.5, orbit: 0.4, tex: 'youngleaf', size: [0.12, 0.18, 0.15], sj: [0.7, 1.3], alpha: [0, 1, 1, 0], pick: ['#7af08a', '#b8f078', '#4ad87a'], rot: [0, TAU], spin: [-2.4, 2.4] },
        { side: -1, local: 1, at: B(0.4), shape: { k: 'disk', r: 2.7 }, rate: 6, prewarm: 4, life: [2.8, 4.2], speed: [0.1, 0.35], dir: 'up', tex: 'mornmist', fps: 2.4, size: [0.8, 1.3, 1.4], alpha: [0, 0.5, 0], pick: ['#6ae08a', '#a8f0a0', '#4ac8a0'] },
        { at: (I, h) => (I.st.w ? I.st.w(1.02, 0.95, 3) : B(3)(I, h)), rate: 7, life: [0.6, 1], speed: [0.8, 1.6], dir: 'up', spread: 0.9, tex: 'cheepmark', solid: 1, add: 0, size: [0.08, 0.17, 0.12], alpha: [0, 1, 0], pick: ['#fff6c0', '#ffe27a'], rot: [-0.5, 0.5], when: (I) => (I.st.peep > 0.9 ? 1 : 0) },
        air('greenpollen', CC, { rate: 22, shape: box(-3.1, 3.1, -1.8, 1.8, 0.3, 7.6) }),
        { side: -1, at: twig, rate: 9, prewarm: 2, life: [0.8, 1.5], speed: [0.1, 0.5], dir: 'up', tex: 'greenpollen', size: [0.04, 0.26, 0.04], sj: [0.6, 1.5], alpha: [0, 1, 0], pick: CC },
        { at: B(3.4), shape: { k: 'body' }, rate: 6, life: [0.6, 1.1], speed: [0.1, 0.5], dir: 'up', tex: 'greenpollen', size: [0.03, 0.18, 0.03], alpha: [0, 1, 0], pick: CC },
        ...wake('tendril', ['#c8ffb0', '#6ae07a', '#2aa85a'], ['#a8ffc8', '#4ad88a', '#1a9a5a'], { tile: 2.4, solid: 1, add: 0 }),
      ],
    });
    V.def('dewring', (g, c, v, N) => { const m = N / 2; for (const [r, w, a] of [[0.9, 0.03, 1], [0.66, 0.02, 0.6], [0.42, 0.014, 0.4]]) { g.strokeStyle = V.rgba(V.hot(c, 0.4), a); g.lineWidth = N * w; g.beginPath(); g.arc(m, m, m * r, 0, TAU); g.stroke(); } }, { size: 72 });
    V.def('cheepmark', (g, c, v, N) => { g.lineCap = 'round'; g.strokeStyle = V.rgba(V.hot(c, 0.4), 1); g.lineWidth = N * 0.16; g.beginPath(); g.moveTo(N * 0.5, N * 0.86); g.lineTo(N * (0.4 + 0.2 * v), N * 0.16); g.stroke(); }, { vars: 2, size: 26 });
  }
})();
