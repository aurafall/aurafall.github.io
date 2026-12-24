'use strict';
/* Aurafall — JACKPOT. You hit it, and your legs found out before you did.
   Everything here runs on one clock of beats: the dance, the three reels behind your head, the
   steel balls riding round you and the energy that jumps every time your weight lands. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C, V = A.FX.V;
  const sn = Math.sin, cs = Math.cos, hs = A.hash, PI = Math.PI, lerp = A.lerp;
  const { PJ, limb, paint, shade, cl, ramp, dkn } = A.FX.SOLID;
  const BEAT = 0.42, LOOP = 16, STOP = [6, 8, 10], SC = 0.82;
  const MINT = '#2fd3a2', PALE = '#eafff6', DEEP = '#0a4a3c', PINK = '#ff3f92', GOLDC = '#ffc93a';

  // ---- the dance ----
  // Free blocks, not a skeleton: feet stay planted wide, the hips swing over them, and each arm stands in for a whole bent
  // one, elbow out and hand up, so the two make a roof over your head. Lean, and the arm you lean on stands up beside your
  // head while the other slides over the top of it. Nothing arrives at once: hips first, then chest, head, arms.
  const M = A.R.M, over = (p) => Math.tanh(0.75 * cs(p)) / Math.tanh(0.75);
  // a block whose long side runs along (x, y, z), turned about it by k
  const along = (x, y, z, k = 0) => { const l = Math.hypot(x, y, z); return M.chain(M.ry(Math.atan2(x, z)), M.rx(-Math.asin(y / l)), M.rz(k)); };
  // a value for leaning on it, for the middle and for leaning away from it, joined smoothly
  const via = (u, on, mid, off) => mid + ((on - off) / 2) * u + ((on + off) / 2 - mid) * u * u;
  function pose(I, h) {
    const st = I.st, p = PI * (st.b || 0), m = st.mv || 0, k = (st.up === undefined ? 1 : st.up) * (1 + 0.1 * (st.jp || 0)), y0 = h && h.yaw !== undefined ? h.yaw : PI / 2;
    const s = over(p) * k, sh = over(p + 0.42) * k, sn1 = over(p - 0.3) * k, sa = over(p - 0.38) * k, up = cs(2 * p + 0.4);
    const ro = 0.37 * s * (1 - 0.4 * m), hx = -0.62 * sh * (1 - 0.55 * m), hz = lerp(1.68 + 0.15 * up, 1.94 + 0.08 * up, m), hy = 0.1 * sn(2 * p) * (1 - m);
    // chest, over the hips
    const hip = M.chain(M.t(hx, hy, hz), M.ry(ro), M.rz(0.17 * sn(p - 0.2) * k), M.rx(0.05 - 0.05 * up)), at = (x, y, z) => M.ap(hip, [x, y, z]), P = { torso: M.mul(hip, M.t(0, 0, 1)) };
    P.head = M.chain(hip, M.t(0.1 * sn1, 0, 2.02 + 0.05 * up), M.ry(0.24 * sn1), M.rz(-0.22 * sn1), M.rx(0.1), M.t(0, 0, 0.63));
    for (const q of [1, -1]) {
      const n = q > 0 ? 'R' : 'L', u = cl(0.5 + 0.5 * q * sa) * 2 - 1, f = via(u, 0.04, 0.8, 0.98), c = [q * via(u, 1.74, 1.56, 0.84), -0.12, via(u, 3.1, 3.06, 3.92) + 0.12 * cs(2 * p - 0.5)];
      P['arm' + n] = M.chain(hip, M.t(c[0], c[1], c[2]), along(q * sn(f), 0.1, -cs(f)), M.t(0, 0, 0.75));
      // legs run from where the foot is up to the side of the body, as in a crouch, wherever that has got to. Walking, they go back to being legs
      const a = (h && h.walk ? sn(h.walk) : 0) * 0.8 * m * -q, T = at(q * lerp(0.93, 0.5, m), lerp(0.1, 0, m), lerp(0.22, 0, m)), W = 1.89, ft = [lerp(q * W, T[0], m), lerp(0.22, T[1] + 2 * sn(a), m), lerp(0, T[2] - 2 * cs(a), m)], d = [T[0] - ft[0], T[1] - ft[1], T[2] - ft[2]], l = Math.hypot(d[0], d[1], d[2]), g = 1 + 0.6 * Math.max(0, l - 2), v = d.map((e) => e / l);
      P['leg' + n] = M.chain(M.t(ft[0] + v[0] * g, ft[1] + v[1] * g, ft[2] + v[2] * g + 0.42 * Math.abs(v[0]) * (1 - m)), along(v[0], v[1], v[2], -q * 0.3 * (1 - m)));
    }
    st.dz = 0.2 * up; return { bob: 0, dz: 0, parts: P, tip: 0.2 - 0.06 * m, spin: -lerp(0.95, 0.6, m) * sn(y0 - PI / 2) };
  }

  // ---- what is on the reels ----
  const FW = 1.9, RR = 1.92, NF = 8, ST = TAU / NF, FH = 2 * RR * sn(ST / 2), WIN = 0.9;
  const star = (g, n, r, r2, a0 = -PI / 2) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = a0 + (i / n) * PI, q = i % 2 ? r2 : r; g.lineTo(cs(a) * q, sn(a) * q); } g.closePath(); };
  const inked = (g, fill, w = 4) => { g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = '#2a1420'; g.stroke(); g.fillStyle = fill; g.fill(); };
  const SYM = [
    (g) => { g.beginPath(); [[-27, -29], [28, -29], [28, -13], [4, 31], [-16, 31], [6, -11], [-13, -11], [-13, -5], [-27, -5]].forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 13; g.strokeStyle = '#2a1420'; g.stroke(); g.lineWidth = 7; g.strokeStyle = GOLDC; g.stroke(); const l = g.createLinearGradient(0, -30, 0, 32); l.addColorStop(0, '#ff6aa8'); l.addColorStop(0.5, '#ff2474'); l.addColorStop(1, '#c4004e'); g.fillStyle = l; g.fill(); g.fillStyle = 'rgba(255,255,255,0.65)'; g.fillRect(-22, -25, 44, 4); },
    (g) => { star(g, 5, 30, 13); inked(g, GOLDC, 6); star(g, 5, 15, 6.5); g.fillStyle = '#fff3c0'; g.fill(); },
    (g) => { g.beginPath(); [[-16, -24], [16, -24], [30, -7], [0, 29], [-30, -7]].forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); inked(g, '#34d6b0', 6); g.beginPath(); [[-11, -7], [11, -7], [0, 24]].forEach((p) => g.lineTo(p[0], p[1])); g.fillStyle = '#c8fff0'; g.fill(); },
    (g) => { for (const w of [1, 0]) for (let i = 0; i < 4; i++) { g.save(); g.rotate(PI / 4 + (i * PI) / 2); g.beginPath(); g.ellipse(0, -15, 11, 14, 0, 0, TAU); if (w) { g.lineWidth = 6; g.strokeStyle = '#2a1420'; g.stroke(); } else { g.fillStyle = '#3cb84e'; g.fill(); } g.restore(); } g.beginPath(); g.arc(0, 0, 6, 0, TAU); g.fillStyle = '#b8f08a'; g.fill(); },
    null,
    (g) => { const l = g.createRadialGradient(-9, -10, 2, 0, 0, 27); l.addColorStop(0, '#ffffff'); l.addColorStop(0.5, '#aebccb'); l.addColorStop(1, '#5a6a80'); g.beginPath(); g.arc(0, 0, 25, 0, TAU); inked(g, l, 6); },
    (g) => { g.beginPath(); g.moveTo(-25, 17); g.quadraticCurveTo(-15, 10, -15, -6); g.quadraticCurveTo(-14, -27, 0, -28); g.quadraticCurveTo(14, -27, 15, -6); g.quadraticCurveTo(15, 10, 25, 17); g.closePath(); inked(g, '#ffb52e', 6); g.beginPath(); g.arc(0, 22, 6, 0, TAU); inked(g, '#ff7a3a', 3); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(-9, -18, 5, 20); },
    (g) => { g.beginPath(); [[-28, 20], [-30, -16], [-14, 0], [0, -26], [14, 0], [30, -16], [28, 20]].forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); inked(g, '#b46aff', 6); g.fillStyle = '#ffe07a'; g.fillRect(-26, 12, 52, 7); },
  ]; SYM[4] = SYM[0];
  const STRIP = [[0, 1, 2, 3, 0, 5, 6, 7], [0, 6, 3, 5, 0, 2, 7, 1], [0, 2, 5, 7, 0, 1, 3, 6]];
  const cream = (g) => { const l = g.createLinearGradient(0, 0, 0, 96); l.addColorStop(0, '#e9dcc4'); l.addColorStop(0.5, '#fffaf0'); l.addColorStop(1, '#e9dcc4'); g.fillStyle = l; g.fillRect(0, 0, 124, 96); };
  const face = (g, j) => { cream(g); g.fillStyle = 'rgba(90,60,40,0.35)'; g.fillRect(0, 0, 124, 2); g.fillRect(0, 94, 124, 2); g.translate(62, 48); g.scale(1.22, 1.22); SYM[j](g); };
  const FACE = (j) => K.surf.canvas('jpface' + j, 124, 96, (g) => face(g, j));
  // the same going past too fast to read
  const BLUR = (j) => K.surf.canvas('jpblur' + j, 124, 96, (g) => { cream(g); g.globalAlpha = 0.2; const a = FACE(j), b = FACE((j + 3) % NF); for (let i = -4; i <= 4; i++) { g.drawImage(a, 0, i * 11); g.drawImage(b, 0, i * 11 - 96); g.drawImage(b, 0, i * 11 + 96); } });

  // how far reel i has turned at beat b of the round, and whether it is too fast to read
  function reel(i, b) {
    const s = 0.2 * i, e = STOP[i]; if (b < s) return [0, 0];
    if (b >= e) { const t = (b - e) * BEAT; return [0.24 * Math.exp(-8 * t) * sn(21 * t), 0]; }
    const u = (b - s) / (e - s), v = 1 / 0.925, f = u < 0.15 ? (v * u * u) / 0.3 : v * (u - 0.075); return [TAU * (4 + i * 2) * f, u > 0.07 ? 1 : 0];
  }
  const GOLD = ramp([134, 78, 20], [255, 206, 92], [255, 247, 210], 0.6, 0.5), STEEL = ramp([40, 48, 66], [168, 184, 204], [255, 255, 255], 0.8, 0.5);
  function build(I, h) {
    const st = I.st, k = st.up, L = [], a = st.ry, r = [sn(a), -cs(a), 0], f = [cs(a), sn(a), 0], lift = st.dz || 0, bz = 8.8 + 0.6 * lift, c0 = [st.lx - f[0] * 1.5, st.ly - 1.5, h.z + bz], sz = 0.3 + 0.7 * k;
    st.row = { r, f, c: c0, k: sz }; const at = (x, y, z) => [c0[0] + (r[0] * x + f[0] * y) * sz, c0[1] + (r[1] * x + f[1] * y) * sz, c0[2] + z * sz]; st.at = at;
    const X = [-1, 0, 1].map((i) => i * (FW + 0.3));
    // the hoops between them, a bar through the lot, and a knob at each end
    [-1.5, -0.5, 0.5, 1.5].forEach((i) => { const x = i * (FW + 0.3); limb(L, [at(x - 0.15, 0, 0), at(x + 0.15, 0, 0)], [(RR + 0.2) * sz, (RR + 0.2) * sz], 16, GOLD, { cap: 1, off: 0.5 }); L[L.length - 1].hoop = L[L.length - 2].hoop = x; });
    for (const q of [-1, 1]) { const x = q * 3.45; limb(L, [at(x, 0, 0), at(x + q * 0.55, 0, 0)], [0.62 * sz, 0.5 * sz], 8, STEEL, { cap: 1 }); limb(L, [at(x + q * 0.55, 0, 0), at(x + q * 1.0, 0, 0), at(x + q * 1.3, 0, 0)], [0.3 * sz, 0.36 * sz, 0.05 * sz], 8, GOLD); }
    const lb = st.b % LOOP; X.forEach((x, i) => { const [p, bl] = reel(i, lb), m = at(x, 0, 0), F = []; for (let j = 0; j < NF; j++) { const g = WIN + j * ST - p, u = cs(g) * f[1] * C + sn(g) * S; if (u <= 0.02) continue; const e = [g - ST / 2, g + ST / 2].map((v) => [cs(v) * RR, sn(v) * RR]), P = [at(x - FW / 2, e[1][0], e[1][1]), at(x + FW / 2, e[1][0], e[1][1]), at(x + FW / 2, e[0][0], e[0][1]), at(x - FW / 2, e[0][0], e[0][1])], q = []; for (const v of P) q.push(v[0], BY(v[1], v[2])); F.push({ q, f: '#fff4dc', j: STRIP[i][j], u, bl, win: !bl && lb >= STOP[i] && j === 0 }); } L.push({ d: m[1] * C + m[2] * S, y: m[1], F, reel: i }); });
    L.sort((p, q) => p.d - q.d); st.L = L; st.cut = shade(L);
  }
  function reels(ctx, I) {
    const st = I.st, L = st.L; if (st.away) { st.away(ctx); return; } if (!L) return; const lb = st.b % LOOP, won = lb >= STOP[2];
    for (const g of L) {
      if (g.reel === undefined) { paint(ctx, [g], null, 0); if (g.hoop !== undefined && g.F.length > 2) bulbs(ctx, st, g.hoop); continue; }
      for (const f of g.F) {
        const q = f.q, im = f.bl ? BLUR(f.j) : FACE(f.j); ctx.save(); ctx.transform((q[2] - q[0]) / 124, (q[3] - q[1]) / 124, (q[6] - q[0]) / 96, (q[7] - q[1]) / 96, q[0], q[1]); ctx.drawImage(im, 0, 0, 124, 96.8);
        const dk = cl(0.62 - 0.72 * f.u); if (dk > 0.01) { ctx.fillStyle = `rgba(30,14,30,${dk})`; ctx.fillRect(0, 0, 124, 97); }
        if (f.win) { const hit = Math.exp(-3.2 * (lb - STOP[g.reel]) * BEAT), fl = won ? 0.34 * (Math.floor(lb * 2) % 2) : 0; ctx.lineWidth = 6; ctx.strokeStyle = GOLDC; ctx.strokeRect(4, 4, 116, 88); const a = Math.max(hit * 0.8, fl); if (a > 0.02) { ctx.fillStyle = `rgba(255,${hit > fl ? 255 : 236},${hit > fl ? 255 : 150},${a})`; ctx.fillRect(0, 0, 124, 97); if (fl && fl >= hit) { ctx.translate(62, 48); ctx.scale(1.36, 1.36); SYM[0](ctx); } } }
        ctx.restore();
      }
    }
  }
  // little lamps round each hoop, every other one lit, changing places on the beat
  function bulbs(ctx, st, x) {
    const n = 14, on = Math.floor(st.b * 2), all = st.b % LOOP >= STOP[2]; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, u = cs(a) * st.row.f[1] * C + sn(a) * S; if (u < 0.12) continue; const p = PJ(st.at(x, cs(a) * (RR + 0.24), sn(a) * (RR + 0.24))), lit = all || (i + on) % 2 === 0; ctx.beginPath(); ctx.arc(p[0], p[1], 0.135 * st.row.k, 0, TAU); ctx.fillStyle = lit ? '#fffbe0' : '#8a4a12'; ctx.fill(); ctx.lineWidth = 0.045; ctx.strokeStyle = lit ? '#ff8a2a' : '#5a2c0a'; ctx.stroke(); }
  }

  // ---- the energy: licks of it with pale patches running up inside, and a dark edge so it holds against grass ----
  const FB = (x, y, z, o) => K.surf.fbm(x, y, z, o), TINT = (c, l) => (l < 0.8 ? A.mix(A.mix(c, [10, 140, 96], 0.42), A.mix(c, [130, 255, 196], 0.34), l / 0.8) : A.mix(c, [240, 255, 249], cl(0.35 + (l - 0.8) * 3.4)));
  const TONG = (u, v, t) => { const x = u * 2 - 1, y = 1 - v, n = FB(x * 1.7 + 8, y * 1.5 - t * 1.9 + 4, 6.1, 3) - 0.5, wd = 0.8 * Math.pow(cl(Math.min(y * 3.4, (1 - y) * 1.5)), 0.5) + 0.03; return (1 - Math.abs(x + n * (0.2 + 0.7 * y)) / wd + n * 1.7 - y * 0.1 - Math.max(0, t - 0.4) * 1.5 - Math.max(0, t * 1.15 - 0.4 - y) * 2.6) * cl((1 - Math.abs(x)) * 6) * cl(y * 9) * cl((1 - y) * 9); };
  V.flip('jpflame', 10, 112, (u, v, t, o) => { const d = TONG(u, v, t); if (d <= 0) return; const x = u * 2 - 1, y = 1 - v, p = FB(x * 2.7 + 21, y * 1.7 - t * 1.5 + 13, 2.7, 3), q = FB(x * 1.9 + 3, y * 1.3 - t * 1.1 + 31, 9.4, 2); o[1] = cl(d * 2.6); o[0] = Math.max(cl((q - 0.3) * 2.3) * 0.78, p > 0.55 && d > 0.2 ? 0.8 + cl((p - 0.55) * 6) * 0.2 : 0); }, TINT);
  // the shape of it, for the dark that stands behind
  V.flip('jpshade', 10, 84, (u, v, t, o) => { const d = TONG(u, v, t); o[0] = 0.5; o[1] = cl(d * 6); }, (c) => c);
  // a patch of the pale on its own
  V.flip('jpfleck', 4, 72, (u, v, t, o, i) => { const x = u * 2 - 1, y = v * 2 - 1, n = FB(x * 1.9 + i * 7.3 + 4, y * 1.3 + 9, 3.3 + i * 5, 3), r = Math.hypot(x * 1.15, y); o[0] = 1; o[1] = cl((n - 0.43 - r * r * 0.3) * 9) * cl((1 - r) * 5); }, (c) => c, 1);
  V.def('jpbit', (g, c, v, N) => { g.fillStyle = V.rgba(c, 1); g.fillRect(N * 0.12, N * (0.3 - 0.06 * v), N * 0.76, N * (0.4 + 0.12 * v)); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(N * 0.12, N * (0.3 - 0.06 * v), N * 0.76, N * 0.12); }, { vars: 2 });
  const BALL = () => K.surf.canvas('jpball', 64, 64, (g) => { const l = g.createRadialGradient(24, 20, 2, 32, 32, 29); l.addColorStop(0, '#ffffff'); l.addColorStop(0.28, '#dfe9f2'); l.addColorStop(0.62, '#8fa2b8'); l.addColorStop(0.86, '#4a5a72'); l.addColorStop(1, '#7fe8c8'); g.beginPath(); g.arc(32, 32, 28, 0, TAU); g.fillStyle = l; g.fill(); g.lineWidth = 3; g.strokeStyle = '#18242e'; g.stroke(); g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(23, 19, 7, 4.4, -0.6, 0, TAU); g.fill(); });

  // ---- the whirl: strokes of it running round you, low at your feet and climbing as they go out ----
  const NW = 26, W = Array.from({ length: NW }, (_, i) => { const u = (i + 0.5) / NW, r = 2.5 + 5.3 * Math.pow(u, 0.9); return { r, z: 0.18 + 2.5 * Math.pow(u, 1.7) + 0.5 * (hs(i * 3.1) - 0.5) * u, a: hs(i * 7.7) * TAU, v: 4.6 / Math.pow(r / 2.5, 0.75) * (0.85 + 0.3 * hs(i * 1.9)), l: 0.9 + 1.3 * hs(i * 5.3), w: 0.16 + 0.34 * hs(i * 2.3), c: i % 13 === 4 ? '#b85ae0' : i % 4 === 1 ? PALE : i % 3 === 0 ? '#12a57e' : MINT, d: (hs(i * 8.9) - 0.5) * 0.24 }; });
  function whirl(ctx, st, h, front, al = 0.92) {
    const t = st.t, pu = 1 + 0.5 * st.pop, N = 13; ctx.globalAlpha = al * st.up;
    for (const s of W) {
      const a1 = s.a + st.sw * s.v, r = s.r * (0.5 + 0.5 * st.up) * (1 + 0.05 * st.jp), P = []; for (let i = 0; i <= N; i++) { const u = i / N, a = a1 - s.l * u, q = r * (1 + s.d * u + 0.02 * sn(t * 3 + s.a + u * 5)), z = s.z * (1 - 0.16 * u) + h.z, y = st.ly + sn(a) * q; P.push([st.lx + cs(a) * q, y, z, s.w * pu * Math.pow(sn(PI * Math.pow(Math.min(1, u * 0.96 + 0.04), 0.62)), 0.8)]); }
      for (let i = 0; i < N; ) {
        if (P[i][1] >= h.y !== front) { i++; continue; } const i0 = i; while (i < N && P[i][1] >= h.y === front) i++;
        const up = [], dn = []; for (let j = i0; j <= i; j++) { const p = P[Math.max(0, j - 1)], q = P[Math.min(N, j + 1)], dx = q[0] - p[0], dy = BY(q[1] - p[1], q[2] - p[2]), l = Math.hypot(dx, dy) || 1, w = P[j][3] / 2, x = P[j][0], y = BY(P[j][1], P[j][2]); up.push([x - (dy / l) * w, y + (dx / l) * w]); dn.push([x + (dy / l) * w, y - (dx / l) * w]); }
        ctx.beginPath(); up.forEach((p) => ctx.lineTo(p[0], p[1])); for (let j = dn.length - 1; j >= 0; j--) ctx.lineTo(dn[j][0], dn[j][1]); ctx.closePath(); ctx.fillStyle = s.c; ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
  // ---- steel balls: some ride the whirl and knock into each other; the rest come down when the sevens do ----
  const NB = 16;
  function balls(st, h, dt, q) {
    const n = q < 0.5 ? 9 : NB; st.kn = st.kn.filter((k) => (k.t += dt) < 0.22);
    for (let i = 0; i < n; i++) {
      const b = st.B[i]; b.a += dt * b.v * (1 + 0.5 * st.jp); b.r += (b.r1 - b.r) * Math.min(1, dt * 2.4); b.z += b.vz * dt; b.vz -= 15 * dt; const f = 0.5 + 0.34 * Math.pow(b.r / 4, 1.6); if (b.z < f) { b.z = f; b.vz = b.vz < -2.4 ? -b.vz * 0.45 : 0; }
      b.x = st.lx + cs(b.a) * b.r; b.y = st.ly + sn(b.a) * b.r * 0.94; b.cd -= dt;
      for (let j = 0; j < i; j++) { const o = st.B[j]; if (b.cd > 0 || o.cd > 0) continue; const d = Math.hypot(b.x - o.x, b.y - o.y, b.z - o.z); if (d < 0.75) { b.cd = o.cd = 0.45; b.vz = 4.5 + 4 * Math.random(); o.vz = 1.5 + 2 * Math.random(); b.r1 = 3 + 4.4 * Math.random(); o.r1 = 3 + 4.4 * Math.random(); const v = b.v; b.v = o.v; o.v = v; st.kn.push({ x: (b.x + o.x) / 2, y: (b.y + o.y) / 2, z: (b.z + o.z) / 2 + h.z, t: 0, a: Math.random() * TAU }); } }
    }
    // out of the bottom of the reels, over the floor, and gone
    const lb = st.b % LOOP; if (lb >= STOP[2] && lb < STOP[2] + 3.4 && st.at) { st.pr = (st.pr || 0) + dt * (q < 0.5 ? 14 : 30); while (st.pr >= 1) { st.pr--; const e = Math.random() < 0.5 ? -1 : 1, p = st.at(e * A.rnd(2.2, 3.4), 0.9, -1.5); st.F.push({ x: p[0], y: p[1], z: p[2], vx: e * A.rnd(1, 5.5), vy: A.rnd(0.5, 6), vz: A.rnd(0, 4.5), t: 0, n: 0 }); } }
    for (const p of st.F) { p.t += dt; p.vz -= 26 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z < 0.24) { p.z = 0.24; p.vz = p.n++ < 3 ? -p.vz * 0.48 : 0; p.vx *= 0.78; p.vy *= 0.78; } } st.F = st.F.filter((p) => p.t < 2.1);
  }
  function drawBalls(ctx, I, h, front) {
    const st = I.st, im = BALL(), n = I.q < 0.5 ? 9 : NB, L = []; for (let i = 0; i < n; i++) { const b = st.B[i]; if (b.y >= h.y === front) L.push([b.x, b.y, b.z + h.z, 0.36 * st.up, b]); } for (const p of st.F) if (p.y >= h.y === front) L.push([p.x, p.y, p.z, 0.3 * Math.min(1, (2.1 - p.t) * 4), null]);
    L.sort((a, b) => a[1] - b[1]); for (const [x, y, z, r, b] of L) { const sy = BY(y, z); if (b) { const a2 = b.a - 0.34, x2 = st.lx + cs(a2) * b.r, y2 = BY(st.ly + sn(a2) * b.r * 0.94, z), dx = x - x2, dy = sy - y2, l = Math.hypot(dx, dy) || 1; ctx.fillStyle = 'rgba(214,255,240,0.55)'; ctx.beginPath(); ctx.moveTo(x - (dy / l) * r * 0.8, sy + (dx / l) * r * 0.8); ctx.lineTo(x2, y2); ctx.lineTo(x + (dy / l) * r * 0.8, sy - (dx / l) * r * 0.8); ctx.closePath(); ctx.fill(); } ctx.drawImage(im, x - r, sy - r, r * 2, r * 2); }
  }

  // what your hands leave in the air: gold off one, pink off the other
  function swipes(ctx, st) {
    for (const [H, c, e] of [[st.hl, GOLDC, '#fff1b8'], [st.hr, PINK, '#ffc4de']]) {
      const n = H.length; if (n < 3) continue; for (const [w0, col] of [[0.86, c], [0.32, e]]) {
        const up = [], dn = []; for (let i = 0; i < n; i++) { const p = H[Math.max(0, i - 1)], q = H[Math.min(n - 1, i + 1)], dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy) || 1, w = (w0 / 2) * Math.pow(1 - i / (n - 1), 0.8) * cl(i * 0.8 + 0.3) * st.up; up.push([H[i][0] - (dy / l) * w, H[i][1] + (dx / l) * w]); dn.push([H[i][0] + (dy / l) * w, H[i][1] - (dx / l) * w]); }
        ctx.beginPath(); up.forEach((p) => ctx.lineTo(p[0], p[1])); for (let j = n - 1; j >= 0; j--) ctx.lineTo(dn[j][0], dn[j][1]); ctx.closePath(); ctx.fillStyle = col; ctx.globalAlpha = 0.92; ctx.fill(); ctx.globalAlpha = 1;
      }
    }
  }
  // you, lit from behind: pale where it catches you, sea-dark where it does not, every block with its own line
  const LIT = { torso: 0.8, legL: 0.56, legR: 0.56, armL: 0.98, armR: 0.98 };
  function skin(h) {
    const L = h.faces; if (!L || L.jp) return; L.jp = 1; for (const f of L) { if (!f.part) continue; const k = cl(A.R.shadeK(f.n)); if (f.glove && f.rgb) { f.stroke = A.rgb(A.mix(f.rgb, [10, 30, 30], 0.7), 1); continue; } f.fill = A.rgb(A.mix([44, 92, 88], [232, 242, 238], Math.pow(k, 1.2) * (LIT[f.part] || 1)), 1); f.stroke = 'rgba(16,62,56,1)'; }
  }
  // a dark line, then a bright one, round the outside of you
  function edge(ctx, h, a) {
    if (!h.faces || !h.faces.length) return; ctx.save(); ctx.lineJoin = 'round'; ctx.globalAlpha = a; ctx.beginPath(); for (const f of h.faces) { const p = f.pts; if (!f.part || !p) continue; ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); }
    for (const [w, c] of [[0.42, 'rgba(6,58,48,0.95)'], [0.23, PALE]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); } ctx.restore();
  }

  const here = (I, h) => [I.st.lx === null ? h.x : I.st.lx, I.st.ly === null ? h.y : I.st.ly, h.z], beat = (lo, hi) => (I) => lo + (hi - lo) * I.st.pop + 0.35 * I.st.jp;
  const round = (r0, r1, a0, a1, z0, z1) => ({ k: 'fn', fn: () => { const a = A.rnd(a0, a1), r = A.rnd(r0, r1); return [[cs(a) * r, sn(a) * r * 0.8, A.rnd(z0, z1)], [cs(a), sn(a), 0.2]]; } });
  // right across the back of you, highest in the middle
  const WALL = { k: 'fn', fn: () => { const x = A.rnd(-1, 1), u = 1 - x * x; return [[x * 5.4, -0.5 - 1.9 * u * Math.random(), 0.9 + 4.6 * u * Math.random()], null]; } };

  A.FX.SIG.jackpot = {
    parts: { FW, RR, NF, ST, WIN, STRIP, SYM, face, BLUR, BALL, GOLDC, PINK, MINT, PALE, STOP, BEAT }, // for its cutscene (js/film_jackpot.js)
    plateZ: 15.9, soft: 1, view: { k: 0.5, y: -4 }, reach: { rx: 9.6, up: 20, dn: 7.5, mv: 4 }, clearSolid: 1, clearBody: 0.9,
    occlude(ctx, I) { if (I.st.cut && !I.st.away) { ctx.fillStyle = '#000'; ctx.fill(I.st.cut); } },
    init(I, st) {
      st.b = 3.5; st.t = st.up = st.mv = st.jp = st.pop = st.sw = st.pr = st.dz = 0; st.lx = st.ly = null; st.ry = PI / 2; st.L = st.cut = st.row = st.at = null; st.F = []; st.kn = []; st.hl = []; st.hr = [];
      st.B = Array.from({ length: NB }, (_, i) => ({ a: (i / NB) * TAU + hs(i) * 0.3, r: 3 + 4.4 * hs(i * 3.7), r1: 3 + 4.4 * hs(i * 3.7), v: 1.9 + 1.7 * hs(i * 5.1), z: 0.8 + hs(i * 2.9), vz: 0, x: 0, y: 0, cd: hs(i * 9.1) }));
    },
    tint: () => ({ c: [255, 255, 255], k: 0, e: 0, ol: 1, lk: 0.3, lc: [120, 255, 208] }),
    light: (I) => ({ r: 17, c: '#7dffd6', f: 0.86 + 0.14 * (I.st.pop || 0), g: 0.3 }),
    pose,
    update(I, dt, h) {
      const st = I.st; st.t += dt; st.up = K.ease(Math.min(1, st.t / 0.7)); st.b += dt / BEAT; st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 6);
      const lb = st.b % LOOP, j = lb - STOP[2]; st.jp = j < 0 ? 0 : cl(j * 4) * cl((LOOP - STOP[2] - j) * 1.2); st.pop = Math.exp(-5.5 * (st.b % 1) * BEAT); st.sw += dt * (0.62 + 0.5 * st.pop + 0.45 * st.jp);
      if (st.lx === null || Math.hypot(st.lx - h.x, st.ly - h.y) > 5) { st.lx = h.x; st.ly = h.y; } const k = Math.min(1, dt * 11); st.lx += (h.x - st.lx) * k; st.ly += (h.y - st.ly) * k;
      // the reels swing round after you, but never so far that you can't read them
      const y = h.yaw === undefined ? PI / 2 : h.yaw; for (const [H, q] of [[st.hl, -1], [st.hr, 1]]) { const p = K.hand(h, q); H.unshift([p[0], BY(p[1], p[2]), 0]); for (const v of H) v[2] += dt; while (H.length && H[H.length - 1][2] > 0.4) H.pop(); } st.ry += (PI / 2 + 0.8 * sn(y - PI / 2) - st.ry) * Math.min(1, dt * 5); build(I, h); balls(st, h, dt, I.q);
    },
    ground(ctx, I, h) {
      const st = I.st, r = 7.4 * (0.5 + 0.5 * st.up), g = ctx.createRadialGradient(0, 0, 0.6, 0, 0, r); ctx.save(); K.ground(ctx, st.lx === null ? h.x : st.lx, st.ly === null ? h.y : st.ly, h.z); ctx.globalAlpha = st.up; g.addColorStop(0, 'rgba(6,44,38,0.62)'); g.addColorStop(0.6, 'rgba(8,70,56,0.36)'); g.addColorStop(1, 'rgba(8,70,56,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore();
    },
    solidBack(ctx, I, h) { const st = I.st; whirl(ctx, st, h, false); drawBalls(ctx, I, h, false); reels(ctx, I); swipes(ctx, st); },
    solidFront(ctx, I, h) { const st = I.st; whirl(ctx, st, h, true); drawBalls(ctx, I, h, true); },
    back(ctx, I, h) { skin(h); edge(ctx, h, I.st.up); }, front() {},
    vfx: () => [
      // the wall of it behind you, jumping on the beat
      { solid: 1, add: 0, local: 1, at: here, zb: -9, shape: WALL, rate: 24, prewarm: 1.4, when: beat(0.7, 1.4), life: [0.7, 1.1], speed: [2.8, 5.4], dir: 'up', spread: 0.08, tex: 'jpshade', size: [1.6, 3.05, 2.3], sj: [0.85, 1.2], aspect: 1.32, alpha: [0, 0.9, 0.9, 0], pick: ['#07604c', '#0a6e50'] },
      { solid: 1, add: 0, local: 1, at: here, zb: -9, shape: WALL, rate: 42, prewarm: 1.4, when: beat(0.6, 1.45), life: [0.7, 1.15], speed: [2.8, 5.4], dir: 'up', spread: 0.08, tex: 'jpflame', size: [1.3, 2.7, 2], sj: [0.8, 1.2], aspect: 1.3, alpha: [0, 0.95, 0.95, 0], pick: [MINT, '#2ad98a', '#34d8b4', '#3be08c'] },
      // pale patches coming loose
      { solid: 1, add: 0, local: 1, at: here, zb: -9, shape: WALL, rate: 24, prewarm: 1.5, life: [0.35, 0.75], speed: [2, 4.4], dir: 'up', tex: 'jpfleck', size: [0.45, 1.05, 0.7], sj: [0.55, 1.35], aspect: 1.35, alpha: [0, 0.92, 0.8, 0], pick: [PALE, '#d6ffee', '#c2ffe2'] },
      // light in it
      { lo: 1, local: 1, at: here, shape: round(0.4, 3.6, PI, TAU, 1, 5), rate: 9, prewarm: 1.5, life: [0.8, 1.4], speed: [1, 2.4], dir: 'up', tex: 'vapor', size: [1.4, 2.8, 3], alpha: [0, 0.3, 0], pick: ['#1fc898', '#2fe0b0'], rot: [0, TAU] },
      { at: here, shape: round(1, 6, 0, TAU, 0.4, 7), rate: 15, prewarm: 2, life: [0.7, 1.5], speed: [0.4, 1.6], dir: 'up', tex: 'glint', size: [0.05, 0.24, 0.04], sj: [0.5, 1.6], alpha: [0, 1, 0.8, 0], twinkle: 7, pick: ['#ffffff', '#c8ffe8'] },
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const d = dkn(h); if (d < 0.15 || !I.st.L) return; K.add(ctx); whirl(ctx, I.st, h, pass === 'front', 0.62 * d); K.norm(ctx); } },
      // steel on steel
      { on: 1, side: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st; if (!st.kn.length) return; const f = pass === 'front'; K.add(ctx); ctx.lineCap = 'round'; for (const k of st.kn) { if (k.y >= h.y !== f) continue; const u = k.t / 0.22, p = PJ([k.x, k.y, k.z]); ctx.strokeStyle = `rgba(255,248,214,${1 - u})`; ctx.lineWidth = 0.1 * (1 - u) + 0.02; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = k.a + (i / 6) * TAU, r0 = 0.25 + u * 0.7, r1 = r0 + 0.55 * (1 - u); ctx.moveTo(p[0] + cs(a) * r0, p[1] + sn(a) * r0); ctx.lineTo(p[0] + cs(a) * r1, p[1] + sn(a) * r1); } ctx.stroke(); } ctx.lineCap = 'butt'; K.norm(ctx); } },
      // the lamps on the hoops, after dark
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st, d = dkn(h); if (pass !== 'back' || !st.row || d < 0.2) return; const p = PJ(st.row.c); K.glow(ctx, '#ffd070', p[0], p[1], 5.4, 0.2 * d * (0.8 + 0.4 * st.pop)); } },
      // the third seven
      { solid: 1, add: 0, at: (I, h) => (I.st.row ? I.st.row.c : [h.x, h.y, h.z + 8]), shape: { k: 'fn', fn: (I) => { const x = A.rnd(-3.2, 3.2), r = I.st.row ? I.st.row.r : [1, 0, 0]; return [[r[0] * x, r[1] * x, 1.4], null]; } }, rate: 330, when: (I) => { const j = (I.st.b % LOOP) - STOP[2]; return j >= 0 && j < 0.5 ? 1 : 0; }, life: [0.7, 1.4], speed: [5, 11], dir: 'up', spread: 0.8, drag: 1.4, acc: [0, 0, -13], tex: 'jpbit', size: [0.2, 0.26, 0.2], sj: [0.6, 1.4], alpha: [1, 1, 1, 0], pick: [GOLDC, PINK, '#ffffff', MINT], rot: [0, TAU], spin: [-9, 9] },
    ],
  };
})();
