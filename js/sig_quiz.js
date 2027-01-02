'use strict';
/* Aurafall — POP QUIZ, asked for by a player: one question, one ruler, and you actually know this one.
   A folding chalkboard follows you about on its own little wheels, setting sums and marking them, a big
   wooden ruler goes round you looking for anyone talking, and you have gone the green of the board,
   outlined in chalk, with your hand up. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C, V = A.FX.V, SF = K.surf;
  const sn = Math.sin, cs = Math.cos, hs = A.hash, PI = Math.PI, lerp = A.lerp;
  const { add, sub, dot, cross, nrm, lerp3, PJ, limb, paint, shade, face, slab, pic, ramp, cl, dkn, lump, halo, CAMV } = A.FX.SOLID;
  const WHITE = '#f6fbf2', YEL = '#ffe27a', PNK = '#ff9ec4', MNT = '#9ef0c0', SLATE = '#1f5140';

  // ---------------- handwriting ----------------
  // every letter as the strokes a hand makes, in a box 1 wide and 1.5 tall: [smooth, x, y, x, y, ...]
  const O_ = [1, 0.52, 0, 0.12, 0.28, 0.03, 0.8, 0.2, 1.32, 0.52, 1.5, 0.86, 1.3, 1, 0.78, 0.9, 0.24, 0.5, 0.02];
  const GL = {
    0: [0.82, [1, 0.42, 0, 0.1, 0.3, 0.05, 0.8, 0.2, 1.35, 0.45, 1.5, 0.72, 1.3, 0.8, 0.75, 0.68, 0.2, 0.4, 0.02]], 1: [0.5, [0, 0.06, 0.36, 0.34, 0.02, 0.34, 1.5]],
    2: [0.88, [1, 0.06, 0.4, 0.2, 0.08, 0.5, 0, 0.76, 0.2, 0.72, 0.58, 0.4, 1, 0.05, 1.46], [0, 0.05, 1.46, 0.86, 1.43]], 3: [0.84, [1, 0.08, 0.2, 0.4, 0, 0.74, 0.22, 0.64, 0.58, 0.3, 0.7], [1, 0.3, 0.7, 0.72, 0.8, 0.8, 1.16, 0.5, 1.48, 0.05, 1.34]],
    4: [0.9, [0, 0.6, 0, 0.05, 0.98, 0.88, 0.96], [0, 0.62, 0.55, 0.6, 1.5]], 5: [0.84, [0, 0.78, 0.03, 0.2, 0.05, 0.14, 0.66], [1, 0.14, 0.66, 0.5, 0.56, 0.8, 0.86, 0.7, 1.3, 0.4, 1.5, 0.05, 1.36]],
    6: [0.82, [1, 0.7, 0.05, 0.3, 0.4, 0.08, 0.95, 0.2, 1.42, 0.55, 1.46, 0.78, 1.12, 0.56, 0.8, 0.24, 0.86, 0.1, 1.1]], 7: [0.84, [0, 0.06, 0.04, 0.82, 0.04, 0.36, 1.5], [0, 0.24, 0.78, 0.74, 0.74]],
    8: [0.82, [1, 0.62, 0.2, 0.36, 0, 0.14, 0.26, 0.36, 0.62, 0.72, 0.94, 0.7, 1.36, 0.4, 1.5, 0.1, 1.32, 0.16, 0.92, 0.52, 0.6, 0.68, 0.3, 0.62, 0.2]], 9: [0.82, [1, 0.74, 0.4, 0.5, 0.74, 0.2, 0.66, 0.1, 0.34, 0.3, 0.04, 0.62, 0.08, 0.75, 0.4, 0.7, 0.95, 0.55, 1.5]],
    '+': [0.9, [0, 0.08, 0.82, 0.82, 0.8], [0, 0.45, 0.42, 0.45, 1.2]], '-': [0.9, [0, 0.1, 0.82, 0.8, 0.79]], x: [0.84, [0, 0.1, 0.5, 0.72, 1.12], [0, 0.72, 0.48, 0.1, 1.14]], '=': [0.9, [0, 0.06, 0.64, 0.82, 0.61], [0, 0.08, 1, 0.84, 0.97]],
    '?': [0.82, [1, 0.08, 0.34, 0.24, 0.04, 0.56, 0.04, 0.74, 0.34, 0.6, 0.62, 0.42, 0.8, 0.4, 1.06], [0, 0.39, 1.4, 0.42, 1.47]], '!': [0.36, [0, 0.2, 0, 0.17, 1.04], [0, 0.17, 1.4, 0.19, 1.47]],
    Y: [0.95, [0, 0.02, 0, 0.46, 0.7], [0, 0.94, 0, 0.46, 0.7, 0.44, 1.5]], O: [1.04, O_], Q: [1.08, O_, [0, 0.6, 1.1, 1.04, 1.58]], U: [1, [1, 0.08, 0, 0.07, 0.9, 0.24, 1.4, 0.52, 1.5, 0.8, 1.38, 0.93, 0.9, 0.92, 0]], W: [1.3, [0, 0.02, 0, 0.34, 1.5, 0.64, 0.45, 0.94, 1.5, 1.28, 0]], I: [0.4, [0, 0.2, 0, 0.2, 1.5]], N: [1, [0, 0.08, 1.5, 0.08, 0, 0.88, 1.5, 0.88, 0]],
    E: [0.88, [0, 0.82, 0.02, 0.1, 0.03, 0.1, 1.48, 0.84, 1.46], [0, 0.1, 0.74, 0.68, 0.73]], S: [0.9, [1, 0.82, 0.2, 0.5, 0, 0.14, 0.2, 0.24, 0.6, 0.7, 0.86, 0.82, 1.24, 0.46, 1.5, 0.06, 1.3]], T: [0.94, [0, 0, 0.04, 0.94, 0.02], [0, 0.47, 0.03, 0.46, 1.5]], A: [0.98, [0, 0.02, 1.5, 0.48, 0, 0.96, 1.5], [0, 0.2, 0.98, 0.78, 0.97]], ' ': [0.34],
  };
  const smooth = (P) => { const O = [], n = P.length; for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)]; for (let j = 0; j < 5; j++) { const t = j / 5, t2 = t * t, t3 = t2 * t; O.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } } O.push(P[n - 1]); return O; };
  const PEN = {}; for (const k in GL) PEN[k] = GL[k].slice(1).map((s) => { const P = []; for (let i = 1; i < s.length; i += 2) P.push([s[i], s[i + 1]]); return s[0] ? smooth(P) : P; });
  const wide = (T) => { let w = 0; for (const c of T) w += GL[c][0] + 0.2; return w - 0.2; };
  // a line of writing as strokes: its middle at (x, y), s tall per unit. Each letter sits a little differently
  function write(T, x, y, s, seed = 1) { const L = []; let u = x - (wide(T) * s) / 2; [...T].forEach((c, i) => { const dy = (hs(i * 3.7 + seed) - 0.5) * 0.14, r = (hs(i * 7.1 + seed) - 0.5) * 0.12; for (const P of PEN[c]) L.push(P.map(([a, b]) => { const q = a - 0.45, v = b - 0.75 + dy; return [u + (0.45 + q * cs(r) - v * sn(r)) * s, y + (v * cs(r) + q * sn(r)) * s]; })); u += (GL[c][0] + 0.2) * s; }); return L; }
  const ring = (x, y, rx, ry, a0 = -2, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (i / n) * TAU * 1.08, k = 1 + 0.06 * (i / n); return [x + cs(a) * rx * k, y + sn(a) * ry * k]; });
  const TICK = (x, y, s) => [[x - 0.5 * s, y + 0.02 * s], [x - 0.16 * s, y + 0.44 * s], [x + 0.62 * s, y - 0.62 * s]];
  const long = (P) => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; };
  // chalk on a board: a stroke and its dusty edges, with the grain of the slate showing through
  function chalk(g, a, b, w, c) {
    g.lineCap = 'round'; g.strokeStyle = c; for (const [k, al] of [[1.5, 0.16], [1, 0.82]]) { g.globalAlpha = al; g.lineWidth = w * k; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / (w * 0.42)); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 0.6; for (let i = 0; i < n; i++) { const u = Math.random(), r = w * (0.05 + 0.1 * Math.random()); g.beginPath(); g.arc(a[0] + (b[0] - a[0]) * u + (Math.random() - 0.5) * w, a[1] + (b[1] - a[1]) * u + (Math.random() - 0.5) * w, r, 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  // draw strokes from `from` to `to` along their whole length; gives back where the chalk is now
  function ink(g, L, from, to, w, c) { let d = 0, tip = null; for (const P of L) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d + l > from && d < to && l > 0) { const u0 = cl((from - d) / l), u1 = cl((to - d) / l), p = [a[0] + (b[0] - a[0]) * u0, a[1] + (b[1] - a[1]) * u0], q = [a[0] + (b[0] - a[0]) * u1, a[1] + (b[1] - a[1]) * u1]; if (g) chalk(g, p, q, w, c); tip = q; } d += l; } return tip; }

  // ---------------- the sums ----------------
  const BW = 560, BH = 364, PW = 8.4, PH = 5.45; // the middle board: pixels, and size in the world
  const QS = ['7x8|56', '12+30|42', '100-1|99', '9x9|81', '1+1|2', '64-22|42', '6x7|42', '25+75|100'].map((q, i) => { const [a, b] = q.split('|'), s = Math.min(108, (0.8 * BW) / wide(a + '=' + b)), W = wide(a + '=' + b) * s, x0 = BW / 2 - W / 2, wa = (wide(a + '=') + 0.2) * s, y = BH * 0.47, ask = write(a + '=', x0 + wide(a + '=') * s / 2, y, s, i), x1 = x0 + wa + (wide(b) * s) / 2, ans = write(b, x1, y, s, i + 9), rx = (wide(b) * s) / 2 + 30;
    return { ask, ans, mark: [ring(x1, y, rx, s * 1.02)], tick: [TICK(BW * 0.84, BH * 0.8, 62)], la: ask.reduce((n, P) => n + long(P), 0), lb: ans.reduce((n, P) => n + long(P), 0), lc: long(ring(x1, y, rx, s * 1.02)), ld: long(TICK(0, 0, 62)) }; });
  const T0 = 0.25, T1 = 1.45, T2 = 2.25, T3 = 2.8, T4 = 3.12, T5 = 3.3, T6 = 4.7, T7 = 5.35, LOOP = 5.6; // ask, think, answer, ring, tick, admire, wipe

  // ---------------- what else is on the boards ----------------
  const slate = (g, w, h, s) => { const l = g.createLinearGradient(0, 0, w, h); l.addColorStop(0, '#28634c'); l.addColorStop(0.5, '#1f5140'); l.addColorStop(1, '#173f33'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.globalAlpha = 0.07; g.fillStyle = '#e8fff0'; for (let i = 0; i < 16; i++) { g.save(); g.translate(hs(i * 3.3 + s) * w, hs(i * 5.9 + s) * h); g.rotate((hs(i + s) - 0.5) * 0.9); g.beginPath(); g.ellipse(0, 0, w * (0.1 + 0.24 * hs(i * 9.1 + s)), h * 0.045, 0, 0, TAU); g.fill(); g.restore(); } g.globalAlpha = 1; };
  const SLATE0 = () => SF.canvas('pqslate', 280, 182, (g, w, h) => slate(g, w, h, 1));
  // the two side boards, drawn twice by a hand that is never quite still
  const SIDE = (k, v) => SF.canvas('pqside' + k + v, 240, 340, (g, w, h) => {
    slate(g, w, h, 5 + k); const j = (n) => (hs(n * 13.7 + v * 5.3) - 0.5) * 4, line = (P, c = WHITE, q = 5) => { const L = P.map(([x, y], i) => [x + j(i + x), y + j(i * 2 + y)]); for (let i = 1; i < L.length; i++) chalk(g, L[i - 1], L[i], q, c); }, say = (T, x, y, s, c, q = 5) => write(T, x, y, s, 3).forEach((P) => line(P, c, q));
    if (k === 0) { // a right-angled triangle, and a ball
      line([[40, 150], [200, 150], [200, 34], [40, 150]]); line([[178, 150], [178, 128], [200, 128]], YEL, 4); say('3', 222, 96, 22, MNT, 4); say('4', 124, 176, 22, MNT, 4); say('5', 104, 70, 22, PNK, 4);
      line(ring(112, 258, 56, 56, 0, 30)); line(ring(112, 258, 56, 17, 0, 24), '#bfe6cc', 3); line([[112, 258], [168, 258]], YEL, 4);
    } else { // a graph, and how many you have got right
      line([[38, 26], [38, 168], [212, 168]]); line([[28, 40], [38, 24], [48, 40]]); line([[198, 158], [214, 168], [198, 178]]); line(Array.from({ length: 27 }, (_, i) => [42 + i * 6, 100 - sn(i * 0.5) * 46]), PNK, 5);
      for (let q = 0; q < 2; q++) { const x = 46 + q * 92; for (let i = 0; i < 4; i++) line([[x + i * 15, 226], [x + i * 15 - 3, 292]]); line([[x - 12, 286], [x + 58, 232]], YEL); } line(TICK(120, 322, 0.1), MNT);
    }
  });

  // ---------------- wood, chalk and paper ----------------
  const WOOD = ramp([104, 58, 26], [226, 160, 92], [255, 232, 190], 0.3, 0.2), WOOD2 = ramp([84, 46, 22], [190, 126, 70], [255, 226, 180], 0.25, 0.1), GREEN = ramp([14, 40, 32], [34, 92, 70], [150, 220, 180], 0.3), IRON = ramp([40, 44, 52], [150, 156, 168], [255, 255, 255], 0.6, 0.3), RULE = ramp([176, 112, 30], [255, 214, 104], [255, 248, 210], 0.4, 0.2), CHK = ramp([176, 190, 182], [255, 255, 250], [255, 255, 255], 0.3), FELT = ramp([52, 62, 92], [126, 146, 196], [220, 230, 255], 0.3), SHEET = ramp([150, 172, 178], [255, 255, 250], [255, 255, 255], 0.35);
  const RULER = () => SF.canvas('pqruler', 600, 92, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#ffe490'); l.addColorStop(0.55, '#ffcf5c'); l.addColorStop(1, '#e8a838'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.globalAlpha = 0.16; g.strokeStyle = '#9a5a14'; g.lineWidth = 1.5; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, 6 + i * 10); g.bezierCurveTo(w * 0.3, i * 10 + 10 * hs(i), w * 0.6, 4 + i * 11, w, 6 + i * 10); g.stroke(); } g.globalAlpha = 1; g.strokeStyle = g.fillStyle = '#3a200a'; g.lineCap = 'butt'; for (let i = 0; i <= 60; i++) { const x = 15 + i * 9.5; g.lineWidth = i % 5 ? 2 : 3.4; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, i % 5 ? 15 : i % 10 ? 22 : 30); g.stroke(); } g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 4.6; for (let i = 1; i < 6; i++) for (const P of write(String(i), 15 + i * 95, 56, 21, i)) { g.beginPath(); P.forEach((p) => g.lineTo(p[0], p[1])); g.stroke(); } g.beginPath(); g.arc(575, 62, 10, 0, TAU); g.fillStyle = '#2c6a50'; g.fill(); g.lineWidth = 3; g.stroke(); });

  V.def('pqdood', (g, c, v, N) => { const m = N / 2, w = N * 0.085, D = [PEN['+'], PEN.x, PEN['='], PEN['?'], [TICK(0.45, 0.8, 0.75)], PEN[7], PEN[2], [[[0.1, 0.2], [0.8, 0.2], [0.45, 1], [0.1, 0.2]]], PEN[5], [ring(0.45, 0.75, 0.42, 0.42, 0, 16)]][v], col = V.rgba(c, 1); g.lineCap = 'round'; for (const P of D) for (let i = 1; i < P.length; i++) { const q = (p) => [m + (p[0] - 0.45) * N * 0.56, m + (p[1] - 0.75) * N * 0.56]; chalk(g, q(P[i - 1]), q(P[i]), w, col); } }, { vars: 10, size: 72 });
  // the gold stars they stick in your book
  V.def('pqstar', (g, c, v, N) => { g.translate(N / 2, N / 2); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i / 10) * TAU, r = N * (i % 2 ? 0.2 : 0.43); g.lineTo(cs(a) * r, sn(a) * r); } g.closePath(); const l = g.createLinearGradient(-N / 3, -N / 3, N / 3, N / 3); l.addColorStop(0, '#fff6c0'); l.addColorStop(0.45, V.rgba(c, 1)); l.addColorStop(1, V.rgba([c[0] * 0.72, c[1] * 0.62, c[2] * 0.4], 1)); g.fillStyle = l; g.fill(); g.lineJoin = 'round'; g.lineWidth = N * 0.045; g.strokeStyle = 'rgba(110,62,6,0.85)'; g.stroke(); }, { size: 64 });
  lump('pqdust', { n: 7, N: 84, fade: 4, s: 1.9, seed: 31, rag: 1.5, hard: 1.5, al: 0.8, base: 0.62, con: 0.8, top: 0.3 });
  // the side of a stick of chalk dragged along
  V.band('pqsmear', 2, (g, w, N, c, i) => { const r = K.rng(21 + i * 13); for (let k = 0; k < 34; k++) { const y = (r() - 0.5) * N * 0.84, l = w * (0.25 + 0.75 * r()), x = (r() - 0.5) * w, e = 1 - Math.pow(Math.abs(y) / (N * 0.44), 3); g.strokeStyle = V.rgba(c, (0.35 + 0.6 * r()) * e); g.lineWidth = N * (0.012 + 0.03 * r()); g.beginPath(); g.moveTo(x - l / 2, y); g.lineTo(x + l / 2, y + (r() - 0.5) * 3); g.stroke(); } }, { size: 96 });

  // ---------------- building it, every frame ----------------
  const TH = 0.6; // how far the boards lean back
  function build(I, h) {
    const st = I.st, L = [], k = st.up, a = st.ry, r = [sn(a), -cs(a), 0], f = [cs(a), sn(a), 0], sz = 0.3 + 0.7 * k, th = TH + 0.05 * sn(st.t * 1.3) + 0.14 * st.mv;
    const U = [-f[0] * sn(th), -f[1] * sn(th), cs(th)], N = [f[0] * cs(th), f[1] * cs(th), sn(th)], rat = 0.07 * st.mv * Math.abs(sn((h.walk || 0) * 2)) + 0.16 * Math.exp(-7 * st.slam) * Math.abs(sn(st.slam * 30));
    const foot = [st.lx - f[0] * 2.55, st.ly - f[1] * 2.55, h.z + 3.75 + rat], o = add(foot, U, (PH / 2) * sz), at = (x, y, z) => add(add(add(o, r, x * sz), U, y * sz), N, z * sz); st.at = at; st.brd = { r, U, N, o, sz };
    const beam = (c, X, Y, Z, col) => slab(L, c, X, Y, Z, col), v = (d, m) => d.map((e) => e * m * sz);
    // the stand: two legs, a bar between them, and wheels
    for (const s of [-1, 1]) { const top = at(s * 3.1, -PH / 2 + 0.2, -0.3), ft = [o[0] + r[0] * s * 3.75 * sz - f[0] * 0.6, o[1] + r[1] * s * 3.75 * sz - f[1] * 0.6, h.z + 0.36]; limb(L, [top, lerp3(top, ft, 0.5), ft], [0.2 * sz, 0.18 * sz, 0.17 * sz], 4, WOOD2, { off: 0.5 }); limb(L, [add(ft, r, -0.13), add(ft, r, 0.13)], [0.34, 0.34], 10, IRON, { cap: 1 }); }
    // one board: slate, what is written on it, four pieces of frame
    const board = (c, X, n, w, hh, im) => { beam(c, X.map((e) => e * (w / 2) * sz), v(U, hh / 2), n.map((e) => e * 0.07 * sz), GREEN); const m = add(c, n, 0.08 * sz); L.push({ d: 0, y: c[1], F: [], im: [m, add(m, X, (w / 2) * sz), add(m, U, -(hh / 2) * sz)], of: im }); const q = (x, y, hx, hy) => beam(add(add(add(c, X, x * sz), U, y * sz), n, 0.06 * sz), X.map((e) => e * hx * sz), v(U, hy), n.map((e) => e * 0.15 * sz), WOOD); q(0, hh / 2 + 0.06, w / 2 + 0.2, 0.15); q(0, -hh / 2 - 0.06, w / 2 + 0.2, 0.15); q(-w / 2 - 0.05, 0, 0.15, hh / 2); q(w / 2 + 0.05, 0, 0.15, hh / 2); };
    board(o, r, N, PW, PH, 'mid');
    const WW = 3.55; for (const s of [-1, 1]) { const fo = (0.62 + 0.07 * sn(st.t * 1.1 + s) + 0.3 * st.mv + 1.1 * (1 - k)) * s, X = add(r.map((e) => e * cs(fo)), N, sn(Math.abs(fo)) * s), n = add(N.map((e) => e * cs(fo)), r, -sn(fo)), hg = add(o, r, s * (PW / 2 + 0.3) * sz), c = add(hg, X, s * (WW / 2 + 0.14) * sz); board(c, X, n, WW, PH * 0.94, s < 0 ? 0 : 1); }
    // the ledge along the bottom, with some chalk on it
    beam(at(0, -PH / 2 - 0.16, 0.34), v(r, 2.95), v(U, 0.07), v(N, 0.24), WOOD2); [[-1.9, WHITE], [-1.5, PNK], [1.75, YEL]].forEach(([x, c], i) => { const q = A.hex(c), p = at(x, -PH / 2 - 0.02, 0.36); limb(L, [add(p, r, -0.24 * sz), add(p, r, 0.24 * sz)], [0.09 * sz, 0.09 * sz], 5, ramp(q.map((e) => e * 0.66), q, WHITE === c ? [255, 255, 255] : q, 0.3), { cap: 1 }); void i; });
    // the chalk while it writes, the duster while it wipes
    const B = (p, z) => at((p[0] / BW - 0.5) * PW, (0.5 - p[1] / BH) * PH, z); st.tip = null; st.wipe = null;
    if (st.pen) { const p = B(st.pen, 0.1), e = add(add(add(p, r, 0.34 * sz), N, 0.62 * sz), U, 0.3 * sz); st.tip = p; limb(L, [p, e], [0.1 * sz, 0.13 * sz], 6, CHK, { cap: 1 }); }
    if (st.dust) { const p = B(st.dust, 0.3); st.wipe = p; slab(L, add(p, N, 0.16 * sz), v(r, 0.3), v(U, 0.62), v(N, 0.1), WOOD); slab(L, p, v(r, 0.3), v(U, 0.62), v(N, 0.12), FELT); }
    st.L = L; const M = L.filter((g) => g.F.length); st.cut = shade(M);
    // the ruler, always with its numbers where you can read them
    const q = st.ra, R = 4.45 * (0.5 + 0.5 * k), tl = -0.13, c = [h.x + cs(q) * R, h.y + sn(q) * R * 0.96, h.z + 1.75 - sn(q) * R * tl + 0.18 * sn(st.t * 2)], T = nrm([-sn(q), cs(q) * 0.96, -cs(q) * tl + 0.14 * sn(st.t * 1.7)]); let n = nrm(add(CAMV, T, -dot(CAMV, T))); const W0 = cross(n, T), wb = 0.42 * sn(st.t * 2.3), W = add(W0.map((e) => e * cs(wb)), n, sn(wb)); n = cross(T, W); const sg = T[0] < 0 ? -1 : 1, H = 3.15 * sz, wd = 0.53 * sz, RL = [];
    slab(RL, c, T.map((e) => e * H), W.map((e) => e * wd), n.map((e) => e * 0.08), RULE); const top = add(c, n, 0.085 * (dot(n, CAMV) > 0 ? 1 : -1)); st.rul = { L: RL, y: c[1], c, T, im: [top, add(top, T, H * sg), add(top, W, wd * (BY(W[1], W[2]) > 0 ? 1 : -1))] }; st.cut2 = shade(RL);
  }
  // paper planes, folded in the back row
  function planes(st, h, dt) { for (let i = 0; i < 2; i++) { const p = st.P[i], a = (p.a += dt * (0.95 + 0.25 * i) * (i ? -1 : 1)), R = 7.3 - i * 0.7, to = [st.lx + cs(a) * R, st.ly - 0.6 + sn(a) * R * 0.62, h.z + 6.6 + 3 * sn(a * 2 + i * 2.1) + i]; if (p.p) { const v = sub(to, p.p); if (Math.hypot(...v) > 1e-4) p.v = nrm(lerp3(p.v, nrm(v), Math.min(1, dt * 9))); } p.p = to; p.n += dt; if (p.n > 0.045) { p.n = 0; p.H.unshift(to); if (p.H.length > 30) p.H.pop(); } } }
  function plane(ctx, p, up) { const c = p.p, D = p.v, s = 1 * up, R0 = nrm(cross(D, [0, 0, 1])), bank = 0.5, Rt = nrm(add(R0, [0, 0, 1], bank)), Up = cross(Rt, D), q = (d, r, u) => add(add(add(c, D, d * s), Rt, r * s), Up, u * s), F = [], tri = (...P) => face(F, P, sub(lerp3(P[0], P[1], 0.5), CAMV), SHEET), nose = q(1.15, 0, 0), t = q(-0.85, 0, 0.02); tri(nose, t, q(-0.85, 0, -0.5)); tri(nose, q(-0.85, -0.82, 0.24), t); tri(nose, q(-0.85, 0.82, 0.24), t); paint(ctx, [{ F, y: c[1] }], null, 0, 'rgba(70,92,100,0.9)'); }
  function trailOf(ctx, p, up) { const H = p.H; ctx.lineCap = 'round'; ctx.strokeStyle = WHITE; for (let i = 3; i < H.length - 1; i += 3) { const a = PJ(H[i]), b = PJ(H[i + 1]); ctx.globalAlpha = 0.95 * up * (1 - i / H.length); ctx.lineWidth = 0.13; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } ctx.globalAlpha = 1; }

  // what is happening on the board at this moment
  function lesson(st, dt) {
    const g = st.g, t0 = st.q; st.q += dt; if (st.q >= LOOP) { st.q -= LOOP; st.n++; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, BW, BH); } const t = st.q, Q = QS[st.n % QS.length], run = (a, b, L, l, w, c) => { if (t < a || t0 >= b || t < t0) return; const u0 = cl((t0 - a) / (b - a)) * l, u1 = cl((t - a) / (b - a)) * l; if (u1 > u0) st.pen = ink(g, L, u0, u1, w, c) || st.pen; }; st.pen = null; st.dust = null;
    run(T0, T1, Q.ask, Q.la, 13, WHITE); run(T2, T3, Q.ans, Q.lb, 14, YEL); run(T3, T4, Q.mark, Q.lc, 8, PNK); run(T4, T5, Q.tick, Q.ld, 17, MNT);
    if (t > T6 && t < T7) { const u = (t - T6) / (T7 - T6), x = BW * (0.05 + 0.9 * u), y = BH * (0.5 + 0.34 * sn(u * 25)); st.dust = [x, y]; g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 0.55; g.fillRect(x - 46, 0, 50, BH); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    st.win = t >= T4 && t < T6 ? t - T4 : -1; if (t0 < T4 && t >= T4) { st.slam = 0; st.lap = 1; } st.ask = t > T0 && t < T3 ? 1 : 0;
  }

  // ---------------- you ----------------
  const BOIL = (st) => Math.floor(st.t * 5);
  function skin(h) { const L = h.faces; if (!L || L.pq) return; L.pq = 1; for (const f of L) { if (!f.part) continue; if (f.glove && f.rgb) { f.stroke = A.rgb(A.mix(f.rgb, [14, 50, 36], 0.6), 1); continue; } const k = cl(A.R.shadeK(f.n)); f.fill = A.rgb(A.mix([24, 84, 54], [112, 206, 132], Math.pow(k, 1.15)), 1); f.stroke = f.fill; } }
  // you again, far side first, every block gone over in chalk, with a few quick lines where the shade falls
  function outline(ctx, I, h, al = 1) {
    const st = I.st, L = h.faces; if (!L) return; const b = BOIL(st), j = (i, s) => (hs(i * 7.3 + s * 3.1 + b * 11.7) - 0.5) * 0.08; ctx.lineCap = ctx.lineJoin = 'round';
    L.forEach((f, n) => { const p = f.pts; if (!f.part || !p || p.length < 8) return; ctx.beginPath(); for (let i = 0; i < p.length; i += 2) i ? ctx.lineTo(p[i], p[i + 1]) : ctx.moveTo(p[0], p[1]); ctx.closePath(); ctx.fillStyle = f.fill; ctx.fill(); ctx.strokeStyle = WHITE;
      if (!f.glove) { const k = cl(A.R.shadeK(f.n)); if (k < 0.62) { ctx.globalAlpha = 0.4 * al; ctx.lineWidth = 0.05; ctx.beginPath(); for (let i = 1; i < 5; i++) { const u = i / 5 + j(n, i); ctx.moveTo(lerp(p[0], p[2], u), lerp(p[1], p[3], u)); ctx.lineTo(lerp(p[6], p[4], cl(u + 0.12)), lerp(p[7], p[5], cl(u + 0.12))); } ctx.stroke(); } }
      ctx.globalAlpha = al; ctx.lineWidth = f.glove ? 0.05 : 0.09; ctx.beginPath(); for (let i = 0; i <= p.length; i += 2) { const q = i % p.length, x = p[q] + j(n, q), y = p[q + 1] + j(n, q + 5); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }); ctx.globalAlpha = 1;
  }
  function pose(I, h) {
    const st = I.st, t = st.t, w = st.win, u = w >= 0 ? cl(w / 0.62) : 1, jump = w >= 0 && w < 1.3 ? 1 : 0, hop = jump ? Math.abs(sn(PI * w / 0.62)) * (w < 0.62 ? 1 : w < 1.24 ? 0.55 : 0) : 0, e = cl((w < 0 ? 0 : Math.min(w * 7, (1.45 - w) * 5))), me = 1 - e, fast = st.ask, wv = sn(t * (fast ? 13 : 5)) * (fast ? 0.2 : 0.09), bo = fast ? Math.abs(sn(t * 6.5)) : 0.3 + 0.2 * sn(t * 2); void u; void h;
    return { dz: 0.16 * bo * (1 - st.mv) + 1.15 * hop, roll: (0.11 + 0.05 * sn(t * 3.2)) * me * (1 - 0.5 * st.mv), armR: 3.06 - 0.2 * e, armRside: lerp(0.06 + wv, 0.42 + 0.14 * sn(t * 15), e), armL: lerp(0.5 + 0.25 * bo, 2.9, e), stepAL: me, armLside: lerp(0.24, -0.42 - 0.14 * sn(t * 15), e), legL: -0.06 * bo * me, legR: -0.42 * me * (1 - st.mv), legLside: 0.05 + 0.32 * e, legRside: -0.05 - 0.32 * e, stepLL: 1, stepLR: 1, look: 0.2 + 0.12 * e, headYaw: 0.1 * sn(t * 2.1) * me };
  }

  // ---------------- drawing ----------------
  function boards(ctx, I, lit) {
    const st = I.st, n = Math.floor(st.t * 3) % 2; for (const g of st.L) { if (!g.im) { if (!lit) paint(ctx, [g], null, 0); continue; } const [c, x, y] = g.im; if (g.of === 'mid') { if (!lit) pic(ctx, SLATE0(), c, x, y); pic(ctx, st.cv, c, x, y, lit || 1); } else if (!lit) pic(ctx, SIDE(g.of, n), c, x, y); }
  }
  const ruler = (ctx, st) => { paint(ctx, st.rul.L, null, 0, 'rgba(96,52,10,0.9)'); pic(ctx, RULER(), ...st.rul.im); };
  const here = (I, h) => [I.st.lx === null ? h.x : I.st.lx, I.st.ly === null ? h.y : I.st.ly, h.z], won = (a, b) => (I) => (I.st.win >= a && I.st.win < b ? 1 : 0);
  A.FX.SIG.popquiz = {
    parts: { write, wide, ink, chalk, long, ring, TICK, PEN, slate, RULER, WOOD, WOOD2, GREEN, IRON, RULE, CHK, FELT, SLATE0, SIDE, WHITE, YEL, PNK, MNT, T4, skin, outline }, // for its cutscene (js/film_quiz.js)
    plateZ: 18.5, soft: 1, view: { k: 0.45, y: -6.4 }, reach: { rx: 10.4, up: 18.6, dn: 6, mv: 4 }, clearSolid: 1, clearBody: 0.8,
    occlude(ctx, I, h) { const st = I.st; ctx.fillStyle = '#000'; if (st.cut && !st.away) ctx.fill(st.cut); if (st.cut2 && st.rul.y < h.y) ctx.fill(st.cut2); },
    init(I, st) { st.t = st.up = st.mv = st.ra = st.lap = 0; st.q = 0.1; st.n = Math.floor(Math.random() * QS.length); st.slam = 9; st.win = -1; st.ask = 0; st.lx = st.ly = null; st.ry = PI / 2; st.L = st.cut = st.cut2 = st.rul = st.pen = st.dust = st.tip = st.wipe = st.away = null; st.cv = document.createElement('canvas'); st.cv.width = BW; st.cv.height = BH; st.g = st.cv.getContext('2d'); st.P = [0, 1].map((i) => ({ a: i * 2.4 + 0.6, p: null, v: [1, 0, 0], n: 0, H: [] })); },
    tint: () => ({ c: [96, 190, 120], k: 1, e: 0.02, ol: 1, lk: 0, lc: [200, 255, 220] }),
    light: (I) => ({ r: 14, c: '#b8ffd0', f: 0.8 + 0.2 * (I.st.win >= 0 ? Math.exp(-2 * I.st.win) : 0), g: 0.25 }),
    pose,
    update(I, dt, h) {
      const st = I.st; st.t += dt; st.slam += dt; st.up = K.ease(Math.min(1, st.t / 0.7)); st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 6); st.lap = Math.max(0, st.lap - dt * 0.9); st.ra += dt * (1.25 + 5.2 * st.lap * st.lap * (3 - 2 * st.lap));
      if (st.lx === null || Math.hypot(st.lx - h.x, st.ly - h.y) > 5) { st.lx = h.x; st.ly = h.y; } const k = Math.min(1, dt * 8); st.lx += (h.x - st.lx) * k; st.ly += (h.y - st.ly) * k; const y = h.yaw === undefined ? PI / 2 : h.yaw; st.ry += (PI / 2 + 0.42 * sn(y - PI / 2) - st.ry) * Math.min(1, dt * 4);
      lesson(st, dt); build(I, h); planes(st, h, dt);
    },
    ground(ctx, I, h) {
      // a compass has been round you, more than once
      const st = I.st, r = 5.9 * (0.5 + 0.5 * st.up), x = st.lx === null ? h.x : st.lx, y = st.ly === null ? h.y : st.ly; ctx.save(); K.ground(ctx, x, y, h.z); const g = ctx.createRadialGradient(0, 0, 0.4, 0, 0, r * 1.15); g.addColorStop(0, 'rgba(10,46,34,0.55)'); g.addColorStop(0.75, 'rgba(14,58,42,0.3)'); g.addColorStop(1, 'rgba(14,58,42,0)'); ctx.globalAlpha = st.up; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.15, 0, TAU); ctx.fill();
      ctx.strokeStyle = WHITE; ctx.lineCap = 'round'; const b = BOIL(st) % 3; ctx.globalAlpha = 0.72 * st.up; for (const [q, w, o] of [[1, 0.1, 0], [0.74, 0.06, 1]]) { ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU * 1.04 + o + 0.2, e = r * q + (hs(i * 3.1 + b) - 0.5) * 0.07 + i * 0.003; ctx.lineTo(cs(a) * e, sn(a) * e); } ctx.stroke(); } ctx.lineWidth = 0.07; ctx.beginPath(); for (let i = 0; i < 36; i++) { const a = (i / 36) * TAU + st.t * 0.07, e = i % 3 ? 0.94 : 0.86; ctx.moveTo(cs(a) * r * 0.99, sn(a) * r * 0.99); ctx.lineTo(cs(a) * r * e, sn(a) * r * e); } ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1;
    },
    solidBack(ctx, I, h) { const st = I.st; if (!st.L) return; for (const p of st.P) if (p.p && p.p[1] < st.ly - 2.7) { trailOf(ctx, p, st.up); plane(ctx, p, st.up); } if (st.away) st.away(ctx); else boards(ctx, I); for (const p of st.P) if (p.p && p.p[1] >= st.ly - 2.7 && p.p[1] < h.y) { trailOf(ctx, p, st.up); plane(ctx, p, st.up); } if (st.rul.y < h.y) ruler(ctx, st); },
    solidFront(ctx, I, h) { const st = I.st; if (!st.L) return; outline(ctx, I, h); if (st.rul.y >= h.y) ruler(ctx, st); for (const p of st.P) if (p.p && p.p[1] >= h.y) { trailOf(ctx, p, st.up); plane(ctx, p, st.up); } },
    back(ctx, I, h) { skin(h); }, front() {},
    vfx: () => [
      // chalk dust: it hangs about the boards, and it comes off you
      { solid: 1, add: 0, side: -1, at: (I, h) => (I.st.at ? I.st.at(0, -1.2, -0.6) : [h.x, h.y - 3, h.z + 5]), shape: { k: 'fn', fn: () => { const a = A.rnd(0, TAU); return [[cs(a) * 7.8, -0.6, sn(a) * 2.9], [cs(a), 0, sn(a) * 0.6]]; } }, rate: 15, prewarm: 2, life: [1.1, 2], speed: [0.5, 1.7], dir: 'out', drag: 0.8, tex: 'pqdust', size: [0.9, 2.1, 2.7], sj: [0.6, 1.3], alpha: [0, 0.62, 0.4, 0], pick: ['#e6f4e8', '#bcdcc6', '#93c4a6'], rot: [0, TAU], spin: [-0.4, 0.4] },
      { solid: 1, add: 0, local: 1, at: here, shape: { k: 'ring', r: 5.3, r0: 2.9 }, rate: 11, prewarm: 2, life: [1, 1.8], speed: [0.3, 1], dir: 'up', drag: 0.5, orbit: 0.9, tex: 'pqdust', size: [0.6, 1.5, 2], sj: [0.6, 1.4], alpha: [0, 0.5, 0], pick: ['#dff2e4', '#a9d4b8'], rot: [0, TAU] },
      // the ruler leaves a smear of it behind
      { solid: 1, add: 0, kind: 'trail', ribbon: 1, tex: 'pqsmear', tile: 2.6, at: (I, h) => (I.st.rul ? add(I.st.rul.c, I.st.rul.T, -2.65) : [h.x, h.y, h.z + 2]), time: 0.85, width: [0.98, 1, 0.4], color: [WHITE, '#d2f2dc', '#8fd0a8'], alpha: [0.95, 0.7, 0] },
      // things that have come off the board
      { solid: 1, add: 0, local: 1, at: here, shape: { k: 'ring', r: 6.2, r0: 3.3 }, rate: 8.5, prewarm: 3, life: [1.6, 2.8], speed: [0.9, 1.9], dir: 'up', orbit: 0.7, tex: 'pqdood', size: [0.1, 0.72, 0.7, 0.1], sj: [0.75, 1.4], alpha: [0, 1, 1, 0], pick: [WHITE, WHITE, YEL, PNK, MNT], rot: [-0.5, 0.5], spin: [-0.8, 0.8] },
      // where it is being written, and where it is being wiped
      { solid: 1, add: 0, at: (I, h) => I.st.tip || [h.x, h.y, h.z], rate: 46, when: (I) => (I.st.tip ? 1 : 0), life: [0.3, 0.7], speed: [0.3, 1.4], dir: 'down', spread: 1, acc: [0, 0, -3], tex: 'pqdust', size: [0.1, 0.3, 0.2], sj: [0.5, 1.5], alpha: [0.9, 0.7, 0], pick: [WHITE, '#d8efe0'] },
      { solid: 1, add: 0, at: (I, h) => I.st.wipe || [h.x, h.y, h.z], rate: 46, when: (I) => (I.st.wipe ? 1 : 0), life: [0.5, 1.1], speed: [0.6, 2.4], dir: 'down', spread: 0.9, drag: 1.2, tex: 'pqdust', size: [0.4, 1.3, 1.7], sj: [0.6, 1.3], alpha: [0.8, 0.6, 0], pick: [WHITE, '#cfe8d8'], rot: [0, TAU] },
      // correct!
      { solid: 1, add: 0, at: (I, h) => [h.x, h.y, h.z + 4.4], shape: { k: 'sphere', r: 0.8 }, rate: 120, when: won(0, 0.16), life: [0.9, 1.5], speed: [4, 9], dir: 'up', spread: 1.05, drag: 1.3, acc: [0, 0, -9], tex: 'pqstar', size: [0.2, 0.62, 0.5, 0.2], sj: [0.7, 1.35], alpha: [1, 1, 1, 0], pick: ['#ffcf3a', '#ffcf3a', '#ff9ec4', '#8ae6b4'], rot: [0, TAU], spin: [-6, 6] },
      // after dark the chalk still shows
      { on: 1, side: -1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st, d = dkn(h); if (pass === 'front' || d < 0.15 || !st.L || st.away) return; K.add(ctx); boards(ctx, I, 0.5 * d); K.norm(ctx); } },
      halo((I, h) => [h.x, h.y - 3, h.z + 6.4], 8, '#3fae78', 0.3),
      { at: here, shape: { k: 'ring', r: 5.5, r0: 1.5 }, rate: 12, prewarm: 2, life: [1, 2], speed: [0.5, 1.3], dir: 'up', tex: 'glint', size: [0.04, 0.2, 0.04], sj: [0.5, 1.5], alpha: [0, 0.9, 0], twinkle: 5, pick: ['#ffffff', '#c8ffdc', '#fff0b8'] },
    ],
  };
  void limb; void S; void C; void SLATE;
})();
