'use strict';
/* Aurafall — SUPER HERO, asked for in the comments. Everything about it is printed: flat colour, dots for the
   shade, black ink round the edges, cyan and magenta and yellow. You hang in the air with your chest out and
   a cape you could camp under, and when you go anywhere, you go fist first. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C, V = A.FX.V, SF = K.surf;
  const sn = Math.sin, cs = Math.cos, hs = A.hash, PI = Math.PI, lerp = A.lerp;
  const { add, sub, dot, cross, nrm, lerp3, PJ, dep, pic, cl, dkn, halo, CAMV } = A.FX.SOLID;
  const INK = '#14101c', CY = ['#0c4f9c', '#12a0dd', '#62dcff'], MG = ['#9a0a50', '#e81c76', '#ff6aa6'], YL = ['#e88a10', '#ffc81e', '#fff07a'], NV = ['#1a1f66', '#2c44b4', '#5f84f0'], LT = nrm([-0.5, 0.35, 0.8]);

  // ---------------- printing ----------------
  // dots for the shade, in the world's own units so they stay one size on the page
  let DOTS = null; A.onWipe(() => (DOTS = null));
  function dots(ctx, c, gap = 0.3) { if (!DOTS) DOTS = {}; const k = c + gap; if (!DOTS[k]) { const t = document.createElement('canvas'); t.width = t.height = 24; const g = t.getContext('2d'); g.fillStyle = c; for (const [x, y] of [[6, 6], [18, 18]]) { g.beginPath(); g.arc(x, y, 4.4, 0, TAU); g.fill(); } const p = ctx.createPattern(t, 'repeat'); p.setTransform(new DOMMatrix([gap / 12, 0, 0, gap / 12, 0, 0])); DOTS[k] = p; } return DOTS[k]; }
  const path = (ctx, P) => { ctx.beginPath(); for (let i = 0; i < P.length; i++) i ? ctx.lineTo(P[i][0], P[i][1]) : ctx.moveTo(P[i][0], P[i][1]); ctx.closePath(); };
  // a spiky shout: n points, seeded, r across
  const shout = (x, y, r, n, seed, inn = 0.62) => Array.from({ length: n * 2 }, (_, i) => { const a = ((i + 0.3 * (hs(i * 3.1 + seed) - 0.5)) / (n * 2)) * TAU, q = r * (i % 2 ? inn * (0.9 + 0.2 * hs(i * 7.7 + seed)) : 0.78 + 0.32 * hs(i * 5.3 + seed)); return [x + cs(a) * q, y + sn(a) * q * 0.9]; });
  const BADGE = () => SF.canvas('shbadge', 96, 96, (g) => { g.translate(48, 50); g.beginPath(); [[-36, -30], [0, -40], [36, -30], [30, 14], [0, 42], [-30, 14]].forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); g.fillStyle = YL[1]; g.fill(); g.save(); g.clip(); g.fillStyle = YL[2]; g.fillRect(-40, -44, 80, 26); g.restore(); g.fillStyle = INK; g.beginPath(); [[-9, -28], [9, -28], [5, 8], [-5, 8]].forEach((p) => g.lineTo(p[0], p[1])); g.fill(); g.beginPath(); g.arc(0, 19, 7, 0, TAU); g.fill(); });
  const MASK = () => SF.canvas('shmask', 96, 96, (g) => { g.fillStyle = INK; g.beginPath(); g.moveTo(0, 30); g.quadraticCurveTo(48, 40, 96, 30); g.lineTo(96, 58); g.quadraticCurveTo(70, 74, 48, 58); g.quadraticCurveTo(26, 74, 0, 58); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(48 + s * 9, 52); g.lineTo(48 + s * 37, 40); g.quadraticCurveTo(48 + s * 34, 60, 48 + s * 15, 58); g.closePath(); g.fill(); } });

  // cartoon smoke: round lumps, one line round the lot, dots underneath
  V.def('shpuff', (g, c, v, N) => { const m = N / 2, L = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * TAU + v, q = N * (0.16 + 0.07 * hs(i * 3.3 + v * 7)); return [m + cs(a) * N * 0.19, m + sn(a) * N * 0.15, q]; }).concat([[m, m, N * 0.2]]), all = (e) => { g.beginPath(); for (const [x, y, q] of L) { g.moveTo(x + q + e, y); g.arc(x, y, q + e, 0, TAU); } g.fill(); }; g.fillStyle = INK; all(N * 0.035); g.fillStyle = V.rgba(c, 1); all(0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(20,90,170,0.55)'; for (let y = 0; y < 9; y++) for (let x = 0; x < 13; x++) { const X = ((x + (y % 2) / 2) / 12) * N, Y = N * (0.5 + y * 0.052), q = N * 0.019 * (0.5 + y * 0.12); g.beginPath(); g.arc(X, Y, q, 0, TAU); g.fill(); } }, { vars: 3, size: 112 });
  // a hit
  V.def('shhit', (g, c, v, N) => { const m = N / 2, P = shout(m, m, N * 0.43, 9 + v, v * 3.7 + 1, 0.5); g.lineJoin = 'round'; path(g, P); g.lineWidth = N * 0.07; g.strokeStyle = INK; g.stroke(); g.fillStyle = V.rgba(c, 1); g.fill(); path(g, P.map(([x, y]) => [m + (x - m) * 0.55, m + (y - m) * 0.55])); g.fillStyle = '#ffffff'; g.fill(); }, { vars: 3, size: 96 });
  V.def('shstar', (g, c, v, N) => { const m = N / 2; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = N * (i % 2 ? 0.1 : i % 4 ? 0.3 : 0.44); g.lineTo(m + sn(a) * q, m - cs(a) * q); } g.closePath(); g.lineWidth = N * 0.08; g.strokeStyle = INK; g.stroke(); g.fillStyle = V.rgba(c, 1); g.fill(); }, { size: 64 });
  V.def('shdot', (g, c, v, N) => { g.beginPath(); g.arc(N / 2, N / 2, N * 0.36, 0, TAU); g.fillStyle = V.rgba(c, 1); g.fill(); if (v) { g.lineWidth = N * 0.1; g.strokeStyle = INK; g.stroke(); } }, { vars: 2, size: 40 });
  // a brush dragged fast: solid at the front, splitting into bristles
  V.band('shbrush', 1, (g, w, N, c) => { for (let k = 0; k < 15; k++) { const y = ((k - 7) / 7) * N * 0.42; g.strokeStyle = V.rgba(c, 1); g.lineWidth = N * (0.03 + 0.05 * hs(k * 3.7)); g.beginPath(); g.moveTo(-w / 2, y); g.lineTo(w / 2, y); g.stroke(); } }, { size: 64 });

  // ---------------- the cape ----------------
  const CO = 8, RO = 10, LEN = 9.2;
  function cape(I, h, dt) {
    const st = I.st, y = h.yaw === undefined ? PI / 2 : h.yaw, t = st.t, m = st.mv, P = [], a = K.joint(h, 'torso', [-0.96, -0.56, 0.92]) || [h.x - 0.8, h.y - 0.4, h.z + 4.6], b = K.joint(h, 'torso', [0.96, -0.56, 0.92]) || [h.x + 0.8, h.y - 0.4, h.z + 4.6];
    for (let r = 0; r <= RO; r++) { const to = r ? st.ang[r - 1] : y; st.ang[r] += Math.atan2(sn(to - st.ang[r]), cs(to - st.ang[r])) * Math.min(1, dt * (26 - r * 1.3)); }
    const bkd = cl(-sn(y) * 1.4) * (1 - m); let cen = lerp3(a, b, 0.5); const L = (LEN * (0.25 + 0.75 * st.up)) / RO, hw0 = Math.hypot(...sub(b, a)) / 2;
    for (let r = 0; r <= RO; r++) {
      const v = r / RO, q = st.ang[r], f = [cs(q), sn(q)], R = [sn(q), -cs(q)], gust = 0.5 + 0.5 * sn(t * 0.9 - v), dip = lerp(lerp(-0.62 + 1.5 * v + 0.35 * gust * v, -0.82 + 0.5 * v * (0.6 + gust), bkd), -0.1 + 0.16 * sn(v * 5 - t * 9), m), bk = Math.sqrt(Math.max(0.15, 1 - Math.min(0.9, dip * dip)));
      if (r) { cen = [cen[0] - f[0] * L * bk, cen[1] - f[1] * L * bk, cen[2] + dip * L]; }
      const w = lerp(hw0 * (1 + 0.1 * r) + 4.1 * Math.pow(v, 0.9) * st.up, hw0 + 2.3 * v, m), row = []; for (let c = 0; c <= CO; c++) { const u = (c / CO) * 2 - 1, wv = (sn(v * 6.2 - t * 5.4 + u * 1.9) * (0.1 + 0.5 * v) + sn(v * 10 - t * 8.1 - u * 3.1) * 0.24 * v) * Math.min(1, r / 2), fo = 0.42 * v * sn(u * 7.5 + v * 3 - t * 2.2), sw = 0.5 * v * v * sn(t * 2.3 + u), e = r ? [cen[0] + R[0] * (u * w + sw * 0.5) - f[0] * (-0.9 * u * u * v), cen[1] + R[1] * (u * w + sw * 0.5) - f[1] * (-0.9 * u * u * v), cen[2] + wv + fo + 0.25 * v * u * u] : lerp3(a, b, c / CO); if (e[2] < h.z + 0.2) e[2] = h.z + 0.2; row.push(e); } P.push(row);
    }
    const Q = []; for (let r = 0; r < RO; r++) for (let c = 0; c < CO; c++) { const p = [P[r][c], P[r][c + 1], P[r + 1][c + 1], P[r + 1][c]]; let n = cross(sub(p[2], p[0]), sub(p[3], p[1])); const out = dot(n, CAMV) < 0; if (out) n = n.map((e) => -e); n = nrm(n); const l = dot(n, LT); Q.push({ d: dep(lerp3(p[0], p[2], 0.5)), p: p.map(PJ), t: l > 0.72 ? 2 : l > 0.36 ? 1 : 0, out }); }
    Q.sort((p, q) => p.d - q.d); st.cp = { P: P.map((r) => r.map(PJ)), Q }; const pp = new Path2D(); for (const { p } of Q) { pp.moveTo(p[0][0], p[0][1]); for (let i = 1; i < 4; i++) pp.lineTo(p[i][0], p[i][1]); pp.closePath(); } st.cut = pp; st.cf = Math.sin(y) < -0.2; // in front of you when your back is to the camera
  }
  function drawCape(ctx, st) {
    const { P, Q } = st.cp; ctx.lineJoin = ctx.lineCap = 'round'; const E = [...P[0], ...P.slice(1).map((r) => r[CO]), ...P[RO].slice(0, CO).reverse(), ...P.slice(1, RO).map((r) => r[0]).reverse()]; path(ctx, E); ctx.strokeStyle = INK; ctx.lineWidth = 0.36; ctx.stroke(); for (const q of Q) { path(ctx, q.p); ctx.stroke(); }
    let D = []; const flush = (c) => { if (!D.length) return; ctx.fillStyle = dots(ctx, c); ctx.beginPath(); for (const p of D) { ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.closePath(); } ctx.fill(); D = []; };
    for (const q of Q) { const c = q.out ? MG : YL, f = c[q.t ? q.t : 1]; path(ctx, q.p); ctx.fillStyle = f; ctx.fill(); ctx.strokeStyle = f; ctx.lineWidth = 0.03; ctx.stroke(); if (!q.t) { ctx.fillStyle = dots(ctx, c[0], 0.24); ctx.fill(); } } flush(MG[0]);
    // the folds, thick at the bottom
    ctx.fillStyle = INK; for (const c of [1.6, 3.1, 4.9, 6.4]) { const a = Math.floor(c), k = c - a, L = []; for (let r = 3; r <= RO; r++) { const p = P[r][a], q = P[r][a + 1]; L.push([lerp(p[0], q[0], k), lerp(p[1], q[1], k), 0.1 * Math.pow((r - 3) / (RO - 3), 0.8)]); } ctx.beginPath(); L.forEach((p, i) => (i ? ctx.lineTo(p[0] - p[2], p[1]) : ctx.moveTo(p[0], p[1]))); for (let i = L.length - 1; i >= 0; i--) ctx.lineTo(L[i][0] + L[i][2], L[i][1]); ctx.fill(); }
  }

  // ---------------- you, in ink ----------------
  const SUIT = { torso: CY, armL: CY, armR: CY, head: CY, legL: NV, legR: NV };
  const GREY = [['#7f8296', '#b4b8c8', '#e4e7f0']];
  function suit(ctx, I, h, bare) {
    const L = h.faces; if (!L) return; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 0.34; for (const f of L) { const p = f.pts; if (!f.part || !p) continue; ctx.beginPath(); for (let i = 0; i < p.length; i += 2) i ? ctx.lineTo(p[i], p[i + 1]) : ctx.moveTo(p[0], p[1]); ctx.closePath(); ctx.stroke(); }
    for (const f of L) { const p = f.pts; if (!f.part || !p) continue; const c = bare ? GREY[0] : SUIT[f.part] || CY, l = dot(f.n, LT), t = l > 0.62 ? 2 : l > 0.1 ? 1 : 0; ctx.beginPath(); for (let i = 0; i < p.length; i += 2) i ? ctx.lineTo(p[i], p[i + 1]) : ctx.moveTo(p[0], p[1]); ctx.closePath(); ctx.fillStyle = f.glove ? f.fill : c[t || 1]; ctx.fill(); if (!t) { ctx.fillStyle = dots(ctx, c[0], 0.2); ctx.fill(); } ctx.strokeStyle = INK; ctx.lineWidth = f.glove ? 0.06 : 0.1; ctx.stroke(); } if (bare) return;
    const J = (part, x, z, y) => K.joint(h, part, [x, y, z]), on = (part, y) => { const a = J(part, 0, 0, y), b = J(part, 0, 0, 0); return a && dot(nrm(sub(a, b)), CAMV) > 0.12; };
    if (on('torso', 0.52)) pic(ctx, BADGE(), J('torso', 0, 0.28, 0.53), J('torso', 0.66, 0.28, 0.53), J('torso', 0, -0.4, 0.53)); if (on('head', 0.62)) pic(ctx, MASK(), J('head', 0, 0, 0.625), J('head', 0.61, 0, 0.625), J('head', 0, -0.61, 0.625));
  }
  function pose(I, h) {
    const st = I.st, t = st.t, m = K.ease(st.mv), b = sn(t * 1.7), P = st.pop; void h;
    const q = { bob: 0, dz: lerp(1.35 + 0.28 * b, 1.7 + 0.12 * sn(t * 7), m), fwd: 0.3 * m, lean: lerp(-0.13 - 0.03 * b, 1.12, m), look: lerp(0.16, 0.72, m), armR: lerp(-0.18, 3.02, m), armRside: lerp(-0.5 - 0.05 * b, 0.05, m), armL: lerp(-0.18, -0.12, m), armLside: lerp(0.5 + 0.05 * b, 0.22, m), legL: lerp(-0.12 + 0.05 * b, -0.04 + 0.05 * sn(t * 8), m), legR: lerp(0.66 - 0.06 * b, -0.04 - 0.05 * sn(t * 8), m), stepLL: 0, stepLR: 0, legLside: 0.1 * (1 - m), legRside: -0.04, headYaw: 0.14 * sn(t * 0.7) * (1 - m), roll: 0.05 * sn(t * 1.1) * (1 - m) }; void P;
    // coming down on one knee and one fist (the end of the cutscene)
    const w = { dz: -0.72, lean: 0.62, look: 0.35, legL: 1.5, legR: -0.35, legLside: 0.2, legRside: -0.2, armR: 0.25, armRside: -0.2, armL: -1.25, armLside: 0.7 }; if (st.land > 0) for (const k in q) q[k] = lerp(q[k], w[k] || 0, st.land); return q;
  }

  // ---------------- lines of force ----------------
  // wedges shooting out from behind you, redrawn ten times a second the way a hand would
  const NL = 40;
  function force(ctx, st, h) {
    const x = h.x, y = BY(h.y - 1, h.z + 6), f = Math.floor(st.t * 11), L = [], up = st.up, po = st.pop, mv = st.mv; for (let i = 0; i < NL; i++) { const e = Math.floor((f + i * 0.37 * 3) / 3) * 7.1 + i * 13.3, a = ((i + 0.8 * hs(e)) / NL) * TAU, r0 = (4.2 + 1.9 * hs(e + 1)) * (1 + 0.14 * po), r1 = r0 + (2 + 4.4 * Math.pow(hs(e + 2), 1.4)) * (0.8 + 0.6 * po) * up, w = (0.2 + 0.42 * hs(e + 3)) * (1 - 0.3 * mv), c = hs(i * 9.7 + 2); if (hs(e + 5) < 0.16) continue; L.push([cs(a), sn(a) * 0.94, r0, r1, w, c < 0.46 ? YL[1] : c < 0.62 ? '#ffffff' : c < 0.76 ? CY[1] : INK]); }
    const wedge = (q, g) => { const [cx, sy, r0, r1, w] = q, nx = -sy, ny = cx; ctx.moveTo(x + cx * (r0 - g * 1.5) , y + sy * (r0 - g * 1.5)); ctx.lineTo(x + cx * r1 * 0.985 + nx * (w + g), y + sy * r1 * 0.985 + ny * (w + g)); ctx.lineTo(x + cx * (r1 + g), y + sy * (r1 + g)); ctx.lineTo(x + cx * r1 * 0.985 - nx * (w + g), y + sy * r1 * 0.985 - ny * (w + g)); ctx.closePath(); };
    ctx.fillStyle = INK; ctx.beginPath(); for (const q of L) wedge(q, 0.1); ctx.fill(); for (const c of [YL[1], '#ffffff', CY[1]]) { ctx.fillStyle = c; ctx.beginPath(); for (const q of L) if (q[5] === c) wedge(q, 0); ctx.fill(); }
  }
  // on the beat, for three frames, the whole thing shouts
  function bang(ctx, st, h) { const a = st.beat; if (a > 0.3) return; const f = Math.floor(a * 14), x = h.x, y = BY(h.y - 1, h.z + 5), r = [6.8, 9.2, 8.2, 6.2, 3.6][f] * st.up, s = st.n * 3 + f; path(ctx, shout(x, y, r + 0.45, 13, s)); ctx.fillStyle = INK; ctx.fill(); path(ctx, shout(x - 0.22, y + 0.1, r, 13, s)); ctx.fillStyle = CY[1]; ctx.fill(); path(ctx, shout(x + 0.12, y, r, 13, s)); ctx.fillStyle = YL[1]; ctx.fill(); ctx.fillStyle = dots(ctx, YL[0], 0.34); ctx.fill(); path(ctx, shout(x, y, r * 0.66, 13, s + 1)); ctx.fillStyle = '#ffffff'; ctx.fill(); }
  // ---------------- what's left of the meteor ----------------
  // the pieces he made of it in the cutscene, still burning, going round him in formation
  const ROCK = ['#3d1f66', '#6c3fa6', '#a274dc'], CORN = Array.from({ length: 11 }, (_, i) => [(i / 11) * TAU, 0.82 + 0.26 * hs(i * 4.7 + 2)]), NB = 6, BITS = Array.from({ length: NB }, (_, i) => ({ a: (i / NB) * TAU + 0.3 * (hs(i * 3.3) - 0.5), r: [1.75, 0.95, 1.1, 1.5, 0.8, 1.3][i], q: [7.4, 8.9][i % 2], z: i % 2 ? 4.1 : -3.4, w: 0.9 + 0.8 * hs(i * 2.9) }));
  const fillp = (ctx, P, c, lw) => { path(ctx, P); if (lw) { ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); } ctx.fillStyle = c; ctx.fill(); };
  function rock(ctx, x, y, r, rot, lw) {
    const Q = CORN.map(([a, k]) => [x + cs(a + rot) * r * k, y + sn(a + rot) * r * k]), c = [x - r * 0.16, y - r * 0.2]; fillp(ctx, Q, ROCK[1], lw * 2.2);
    Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], l = (-((p[0] + q[0]) / 2 - x) * 0.6 - ((p[1] + q[1]) / 2 - y) * 0.8) / r; if (l > 0.35) fillp(ctx, [c, p, q], ROCK[2]); else if (l < -0.25) fillp(ctx, [c, p, q], ROCK[0]); else if (l < 0.1) fillp(ctx, [c, p, q], dots(ctx, ROCK[0], 0.24)); });
    for (const [u, v, k] of [[0.35, 0.1, 0.2], [-0.35, 0.3, 0.15], [-0.05, -0.55, 0.12]]) { ctx.beginPath(); ctx.ellipse(x + (u * cs(rot) - v * sn(rot)) * r, y + (u * sn(rot) + v * cs(rot)) * r, k * r, k * r * 0.8, rot, 0, TAU); ctx.fillStyle = ROCK[0]; ctx.fill(); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = INK; ctx.stroke(); }
  }
  function bits(I, h) {
    const st = I.st, k = st.up, at = (b, a) => PJ([h.x + cs(a) * b.q * k * (1 + 0.07 * st.pop), h.y + sn(a) * b.q * 0.92 * k * (1 + 0.07 * st.pop), h.z + 5.4 + b.z * cs(a) - 1.2 * sn(a) + 0.25 * sn(st.t * 1.3 + b.a * 3)]), e = Math.floor(st.t * 12);
    st.bits = BITS.map((b, i) => { const a = b.a + st.sp, p = at(b, a), r = b.r * k, T = []; for (let j = 0; j <= 9; j++) { const q = at(b, a - j * (0.045 + 0.034 * b.r)), o = at(b, a - j * (0.045 + 0.034 * b.r) + 0.03), n = Math.hypot(o[0] - q[0], o[1] - q[1]) || 1; T.push([q, [-(o[1] - q[1]) / n, (o[0] - q[0]) / n], 1 - j / 9]); } return { p, r, y: h.y + sn(a), rot: b.a + st.t * b.w, T, e: e + i * 5 }; });
  }
  // the fire streams back along the way it came, in three flat colours with ragged edges
  function tail(ctx, b) { const F = (c, w, l, lw) => { const n = Math.max(3, Math.round(9 * l)), A0 = [], B0 = []; for (let j = 0; j <= n; j++) { const [q, m, f] = b.T[j], g = Math.max(0, 1 - j / n), rag = j % 2 ? 0.74 : 1.1 + 0.36 * hs(j * 3.1 + b.e), W = b.r * w * Math.pow(g, 1.15) * (j && j < n ? rag : 1); void f; A0.push([q[0] + m[0] * W, q[1] + m[1] * W]); B0.unshift([q[0] - m[0] * W, q[1] - m[1] * W]); } fillp(ctx, [...A0, ...B0], c, lw); }; F(MG[1], 1.12, 1, 0.34); F(MG[1], 1.12, 1); F(YL[0], 0.9, 0.78); F(YL[2], 0.58, 0.56); }
  const drawBits = (ctx, st, h, front) => { for (const b of st.bits) if (b.y >= h.y === front) tail(ctx, b); for (const b of st.bits) if (b.y >= h.y === front) rock(ctx, b.p[0], b.p[1], b.r, b.rot, 0.11); };
  const FLOOR = () => SF.canvas('shfloor', 320, 320, (g, N) => { g.fillStyle = INK; for (let j = -24; j <= 24; j++) for (let i = -24; i <= 24; i++) { const x = (i + (j & 1) / 2) * 7, y = j * 6.2, r = Math.hypot(x, y) / (N / 2); if (r < 0.98) { g.beginPath(); g.arc(N / 2 + x, N / 2 + y, 3.9 * Math.pow(1 - r, 0.7), 0, TAU); g.fill(); } } });

  const feet = (I, h) => lerp3(K.joint(h, 'legL', [0, 0, -1]) || [h.x, h.y, h.z + 1], K.joint(h, 'legR', [0, 0, -1]) || [h.x, h.y, h.z + 1], Math.random()), move = (I) => I.st.mv, set = (I) => (I.st.go > 0 ? 1 : 0);
  A.FX.SIG.superhero = {
    parts: { INK, CY, MG, YL, NV, suit, dots, shout, path, LT, BADGE, ROCK, CORN }, // for its cutscene (js/film_hero.js)
    plateZ: 24.6, soft: 1, view: { k: 0.37, y: -7.6 }, reach: { rx: 13.5, up: 25, dn: 9.5, mv: 7 }, clearSolid: 1, clearBody: 1,
    occlude(ctx, I) { if (I.st.cut) { ctx.fillStyle = '#000'; ctx.fill(I.st.cut); } },
    init(I, st) { st.t = st.up = st.mv = st.pop = st.go = st.n = 0; st.sp = Math.random() * TAU; st.bits = []; st.beat = 0.6; st.ang = Array(RO + 1).fill(PI / 2); st.cp = st.cut = null; st.cf = false; st.first = 1; st.land = 0; },
    tint: () => ({ c: [18, 160, 221], k: 1, e: 0.05, ol: 1, lk: 0, lc: [255, 240, 160] }),
    light: (I) => ({ r: 14, c: '#fff0a0', f: 0.85 + 0.25 * I.st.pop, g: 0.25 }),
    pose,
    update(I, dt, h) {
      const st = I.st; st.t += dt; st.up = K.ease(Math.min(1, st.t / 0.55)); const was = st.mv; st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 7); st.go = Math.max(0, st.go - dt); if (was < 0.1 && st.mv >= 0.1) { st.go = 0.09; st.beat = 0; st.n++; }
      if (st.first) { st.first = 0; st.ang.fill(h.yaw === undefined ? PI / 2 : h.yaw); } st.beat += dt; if (st.beat > 2.6) { st.beat = 0; st.n++; } st.pop = Math.exp(-4.5 * st.beat); st.sp += dt * (0.72 + 0.5 * st.mv + 0.9 * st.pop); cape(I, h, dt); bits(I, h);
    },
    ground(ctx, I, h) { const st = I.st, r = 6.6 * (0.5 + 0.5 * st.up) * (1 + 0.14 * st.pop); ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.globalAlpha = 0.5; ctx.drawImage(FLOOR(), -r, -r, r * 2, r * 2); ctx.restore(); ctx.globalAlpha = 1; },
    solidBack(ctx, I, h) { const st = I.st; if (!st.cp) return; force(ctx, st, h); bang(ctx, st, h); drawBits(ctx, st, h, false); if (!st.cf) drawCape(ctx, st); },
    solidFront(ctx, I, h) { const st = I.st; if (!st.cp) return; suit(ctx, I, h); if (st.cf) drawCape(ctx, st); drawBits(ctx, st, h, true); },
    back() {}, front() {},
    vfx: () => [
      // what holds you up
      { solid: 1, add: 0, at: (I, h) => { const p = feet(I, h); return [p[0], p[1] - 0.3, p[2] - 0.7]; }, side: -1, rate: 15, prewarm: 1, life: [0.5, 0.9], speed: [2, 3.8], dir: 'down', spread: 0.8, drag: 1.2, tex: 'shpuff', size: [0.15, 0.8, 0.65, 0], sj: [0.6, 1.3], alpha: [1, 1, 1], color: ['#ffffff'], rot: [-0.4, 0.4], when: (I) => 1 - I.st.mv },
      // and what you leave where you were
      { solid: 1, add: 0, at: feet, rate: 34, life: [0.35, 0.75], speed: [0.4, 1.6], dir: 'out', tex: 'shpuff', size: [0.5, 1.5, 1, 0], sj: [0.6, 1.3], alpha: [1, 1, 1], color: ['#ffffff'], rot: [-0.5, 0.5], when: move },
      { solid: 1, add: 0, at: (I, h) => [h.x, h.y, h.z + 1.6], shape: { k: 'sphere', r: 1.6 }, rate: 11, life: [0.16, 0.26], speed: 0.2, tex: 'shhit', size: [0.8, 1.9, 1.5, 0.3], sj: [0.6, 1.25], alpha: [1, 1, 1], pick: [YL[1], YL[1], '#62dcff', '#ff6aa6'], rot: [0, TAU], when: move },
      { solid: 1, add: 0, at: (I, h) => [h.x, h.y, h.z + 1], rate: 60, life: [0.25, 0.34], speed: [3, 9], dir: 'out', drag: 3, tex: 'shhit', size: [1, 2.9, 2.2, 0.3], sj: [0.5, 1.2], alpha: [1, 1, 1], pick: [YL[1], '#ffffff', '#62dcff', '#ff6aa6'], rot: [0, TAU], when: set },
      ...[[-1, INK, 0.5], [1, INK, 0.5], [0, YL[1], 0.9]].map(([s, c, w], i) => ({ solid: 1, add: 0, kind: 'trail', ribbon: 1, tex: 'shbrush', tile: 9, at: (I, h) => (s ? K.joint(h, s < 0 ? 'legL' : 'legR', [0, 0, -1]) || [h.x, h.y, h.z + 1] : [h.x, h.y, h.z + 2.6]), time: 0.34 + 0.1 * i, width: [w, w * 0.8, 0], color: [c], alpha: [1, 1, 0.9], when: move })),
      // loose dots off the plates
      { solid: 1, add: 0, local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'ring', r: 6, r0: 2.4 }, rate: 15, prewarm: 2, life: [1.1, 2], speed: [0.9, 2], dir: 'up', orbit: 0.5, tex: 'shdot', size: [0, 0.34, 0.3, 0], sj: [0.5, 1.7], alpha: [1, 1, 1], pick: [CY[1], MG[1], YL[1], '#ffffff'] },
      { solid: 1, add: 0, local: 1, at: (I, h) => [h.x, h.y, h.z + 4.6], shape: { k: 'sphere', r: 3.6 }, rate: 5, prewarm: 1, life: [0.4, 0.7], speed: 0, tex: 'shstar', size: [0, 0.85, 0], sj: [0.6, 1.4], alpha: [1, 1, 1], pick: ['#ffffff', YL[2]] },
      // light, for after dark
      halo((I, h) => [h.x, h.y - 2, h.z + 6], 11.5, '#ffd24a', 0.3), halo((I, h) => [h.x, h.y - 1, h.z + 4], 6, '#3ac8ff', 0.22),
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st, d = dkn(h); if (d < 0.15 || !st.cp) return; K.add(ctx); ctx.globalAlpha = 0.3 * d; for (const b of st.bits) if (b.y >= h.y === (pass === 'front')) { fillp(ctx, b.T.slice(1, 7).map(([q, m, f]) => [q[0] + m[0] * b.r * 0.7 * f * f, q[1] + m[1] * b.r * 0.7 * f * f]).concat(b.T.slice(1, 7).reverse().map(([q, m, f]) => [q[0] - m[0] * b.r * 0.7 * f * f, q[1] - m[1] * b.r * 0.7 * f * f])), '#ff9a30'); } if (pass === 'front') { ctx.globalAlpha = 1; K.norm(ctx); return; } ctx.globalAlpha = 0.34 * d; if (!st.cf) for (const q of st.cp.Q) { path(ctx, q.p); ctx.fillStyle = (q.out ? MG : YL)[q.t]; ctx.fill(); } ctx.globalAlpha = 1; K.norm(ctx); } },
      { at: (I, h) => [h.x, h.y, h.z + 4], shape: { k: 'ring', r: 5, r0: 2 }, rate: 9, prewarm: 1, life: [0.6, 1.2], speed: [0.4, 1], dir: 'up', tex: 'glint', size: [0.05, 0.26, 0.05], alpha: [0, 0.9, 0], twinkle: 6, pick: ['#ffffff', '#fff0b0', '#b8f0ff'] },
    ],
  };
  void S; void C; void add;
})();
