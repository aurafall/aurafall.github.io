'use strict';
/* Aurafall — PARADOX: MATRIX, the first mutation. Asked for by a player. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C, V = A.FX.V;
  const sn = Math.sin, cs = Math.cos, hs = A.hash, PI = Math.PI;
  const { add, sub, dot, nrm, lerp3, PJ, limb, shade, cl, ramp, wire, dkn, aim, CAMV, LT } = A.FX.SOLID;
  const tone = (c, a) => A.rgb(c, a);

  // =====================================================================
  // PARADOX: MATRIX — the thing Paradox is made of, with the outside taken off. You hang in the middle
  // cell of a cube of black glass blocks, wired to each other and to you. Whole layers of it turn and
  // lock, looking for the arrangement that makes sense. Every few turns it is sure it has it, the three
  // pieces of the old triangle come together, and it is wrong: it tears, and starts again.
  // =====================================================================
  const SP = 5, ICE = [196, 244, 255], CY = [70, 214, 255], RED = [255, 34, 68], W3 = [255, 255, 255];
  const CELL = []; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) CELL.push([x, y, z]);
  const big = (c) => [0, 0.66, 0.8, 1][Math.abs(c[0]) + Math.abs(c[1]) + Math.abs(c[2])];
  const spin = (c, ax, a) => { const i = (ax + 1) % 3, j = (ax + 2) % 3, r = c.slice(), ca = cs(a), sa = sn(a); r[i] = c[i] * ca - c[j] * sa; r[j] = c[i] * sa + c[j] * ca; return r; };
  // from a place in the cube to a place in the world, and the same for a direction
  const go = (G, c) => { const o = G.c.slice(), E = G.E, k = SP * G.k; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i] += E[j][i] * c[j] * k; return o; };
  const way = (G, c) => [0, 1, 2].map((i) => G.E[0][i] * c[0] + G.E[1][i] * c[1] + G.E[2][i] * c[2]);
  const inTurn = (st, c) => st.tw && Math.round(c[st.tw.ax]) === st.tw.ly;
  const at = (st, c) => go(st.G, inTurn(st, c) ? spin(c, st.tw.ax, st.tw.a) : c);
  // how much of a thing in front of you is left to be seen, so that it never hides you
  const clear = (st, p) => (st.low ? 0 : 0.1) + (st.low ? 1 : 0.9) * cl((Math.hypot(p[0] - st.me[0], (p[1] - st.me[1]) * 0.8) - (st.low ? 3 : 2.5)) / 2.2);

  // ---- textures ----
  const FB = (x, y, z, o) => K.surf.fbm(x, y, z, o), ICY = (c, l) => (l < 0.5 ? A.mix([c[0] * 0.35, c[1] * 0.6, c[2] * 0.85], c, l * 2) : A.mix(c, W3, Math.min(0.85, (l - 0.5) * 1.7)));
  // its letters: a few strokes each on a square of nine points, none of them from any alphabet
  V.def('mxglyph', (g, c, v, N) => { const r = K.rng(71 + v * 13), P = (i) => [N * (0.24 + 0.26 * (i % 3)), N * (0.24 + 0.26 * Math.floor(i / 3))]; g.lineCap = 'square'; g.lineJoin = 'miter'; for (const [w, a] of [[0.17, 0.25], [0.075, 1]]) { const q = K.rng(71 + v * 13); g.lineWidth = N * w; g.strokeStyle = V.rgba(w < 0.1 ? V.hot(c, 0.55) : c, a); g.beginPath(); let p = Math.floor(q() * 9); g.moveTo(...P(p)); for (let i = 0; i < 4; i++) { let n = Math.floor(q() * 9); if (n === p) n = (n + 4) % 9; if (i === 2) g.moveTo(...P(n)); else g.lineTo(...P(n)); p = n; } g.stroke(); } if (r() < 0.7) { g.fillStyle = V.rgba(V.hot(c, 0.6), 1); const p = P(Math.floor(r() * 9)); g.fillRect(p[0] - N * 0.07, p[1] - N * 0.07, N * 0.14, N * 0.14); } }, { vars: 14, size: 56 });
  // a square speck, some of them in pieces
  V.def('mxpix', (g, c, v, N) => { const r = K.rng(5 + v * 9), n = v ? 3 : 1; g.fillStyle = V.rgba(c, 0.22); g.fillRect(N * 0.1, N * 0.1, N * 0.8, N * 0.8); g.fillStyle = V.rgba(V.hot(c, 0.5), 1); if (n === 1) g.fillRect(N * 0.24, N * 0.24, N * 0.52, N * 0.52); else for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) if (r() < 0.55) g.fillRect(N * (0.16 + 0.23 * x), N * (0.16 + 0.23 * y), N * 0.21, N * 0.21); }, { vars: 4, size: 40 });
  // what runs in the wires: long threads with square packets in them
  V.flip('mxflow', 1, 128, (u, v, t, o) => { const y = Math.abs(v * 2 - 1), a = u * TAU, th = Math.pow(cl(1 - Math.abs(FB(cs(a) * 0.5 + 4, sn(a) * 0.5 + 4, v * 7, 2) * 2 - 1) * 5), 1.6), cell = Math.floor(u * 16), row = Math.floor(v * 9), pk = hs(cell * 3.7 + row * 11.3) > 0.8 && row > 1 && row < 7 ? 1 : 0, core = Math.exp(-Math.pow(y / 0.1, 2)); o[0] = cl(0.3 + 0.5 * th + 0.8 * core + 0.5 * pk); o[1] = cl(core * (0.5 + 0.5 * FB(cs(a) * 1.4 + 9, sn(a) * 1.4 + 9, 2, 2)) + (0.55 * th + 0.8 * pk) * Math.pow(1 - y, 0.8)); }, ICY, 1);
  // a layer turning: bright arcs torn into steps, brightest where the blocks go by
  const ARC = (r, a, z) => { const q = Math.floor(r * 26) / 26, w = a + r * 0.5; return FB(cs(w) * (0.7 + q) + 6, sn(w) * (0.7 + q) + 6, q * 19 + z, 3); };
  V.flip('mxturn', 1, 320, (u, v, t, o) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r > 0.99 || r < 0.12) return; const a = Math.atan2(y, x), n = ARC(r, a, 3), m = FB(cs(a) * 2.2 + 5, sn(a) * 2.2 + 5, r * 30, 2), path = Math.exp(-Math.pow((r - 0.82) / 0.1, 2)) + 0.8 * Math.exp(-Math.pow((r - 0.57) / 0.08, 2)), k = cl((n - 0.47) * 6) * (0.35 + 0.9 * path) + 0.5 * cl((m - 0.6) * 6) * path; o[0] = 0.25 + 0.6 * k; o[1] = cl(k) * cl((0.99 - r) * 12) * cl((r - 0.12) * 6); }, ICY, 1);
  // the turn and two fainter ones behind it, laid together once
  const SHEET = (col, dir) => K.surf.canvas('mxsheet' + col + dir, 320, 320, (g) => { K.add(g); g.translate(160, 160); for (const [r, a, z] of [[0, 1, 160], [-0.35 * dir, 0.7, 155], [-0.75 * dir, 0.45, 150]]) { g.save(); g.rotate(r); g.globalAlpha = a; g.drawImage(V.tex('mxturn', col), -z, -z, z * 2, z * 2); g.restore(); } });
  // a strip of it torn sideways
  V.flip('mxtear', 6, 96, (u, v, t, o, i) => { const row = Math.floor(v * 7), a0 = hs(row * 7.1 + i * 3.3), len = 0.25 + 0.75 * hs(row * 3.9 + i * 5.1), x = (u - a0 * (1 - len)) / len; if (x < 0 || x > 1) return; const b = hs(Math.floor(u * 22) * 1.7 + row * 9.1 + i * 2.3), k = b > 0.35 ? 1 : 0.25; o[0] = 0.4 + 0.5 * hs(row * 2.7 + i) * k; o[1] = k * (0.35 + 0.65 * hs(row * 5.3 + i * 1.9)) * cl(x * 8) * cl((1 - x) * 3); }, ICY, 1);
  // the light it stands in: fine upright lines, no two alike, thickest at the foot
  V.flip('mxspine', 1, 128, (u, v, t, o) => { const y = Math.abs(v * 2 - 1), k = Math.pow(cl((FB(v * 21, 3.3, 1.5, 2) - 0.42) * 4.2), 1.3), a = u * TAU, g = cl((FB(cs(a) * 0.9 + 3, sn(a) * 0.9 + 3, Math.floor(v * 24) * 0.7, 2) - 0.36) * 4); o[0] = 0.3 + 0.55 * k; o[1] = k * g * Math.pow(1 - y, 0.9); }, ICY, 1);
  // the floor of the cube: squares, some of them missing
  const FLOOR = () => K.surf.canvas('mxfloor', 640, 640, (g) => { const n = 12, w = 640 / n; g.lineJoin = 'miter'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x - 5.5, dy = y - 5.5, r = Math.max(Math.abs(dx), Math.abs(dy)) * 0.6 + Math.hypot(dx, dy) * 0.4, f = cl((6.1 - r) / 3.4), q = hs(x * 7.3 + y * 13.7); if (q < 0.2 + 0.08 * r) continue; const X = x * w + 5, Y = y * w + 5, s = w - 10; g.globalAlpha = f; if (q > 0.86) { g.fillStyle = 'rgba(90,220,255,0.55)'; g.fillRect(X, Y, s, s); } else { g.fillStyle = 'rgba(40,150,210,0.13)'; g.fillRect(X, Y, s, s); } g.lineWidth = 6; g.strokeStyle = 'rgba(70,200,255,0.25)'; g.strokeRect(X, Y, s, s); g.lineWidth = 2; g.strokeStyle = 'rgba(214,248,255,0.95)'; g.strokeRect(X, Y, s, s); } });

  // ---- one block: the three faces you can see, black, with lit edges and a letter in each ----
  function block(ctx, st, b, mode, dk) {
    const a = b.a, Q = b.p, hot = b.rd, ec = A.mix(A.mix(CY, W3, 0.55), RED, hot), al = b.g * st.up;
    for (let k = 0; k < 3; k++) {
      let n = b.ax[k]; const f0 = dot(n, CAMV); if (Math.abs(f0) < 0.03) continue; if (f0 < 0) n = [-n[0], -n[1], -n[2]];
      const u = b.ax[(k + 1) % 3], v = b.ax[(k + 2) % 3], m = [Q[0] + n[0] * a, BY(Q[1] + n[1] * a, Q[2] + n[2] * a)], ux = u[0] * a, uy = BY(u[1], u[2]) * a, vx = v[0] * a, vy = BY(v[1], v[2]) * a, l = Math.max(0, dot(n, LT)), q = (s) => { ctx.beginPath(); ctx.moveTo(m[0] - (ux + vx) * s, m[1] - (uy + vy) * s); ctx.lineTo(m[0] + (ux - vx) * s, m[1] + (uy - vy) * s); ctx.lineTo(m[0] + (ux + vx) * s, m[1] + (uy + vy) * s); ctx.lineTo(m[0] - (ux - vx) * s, m[1] - (uy - vy) * s); ctx.closePath(); };
      if (mode === 'solid') {
        ctx.globalAlpha = al; q(1); ctx.fillStyle = tone(A.mix([20, 44, 62], ec, 0.4 + 0.5 * l), 1); ctx.fill(); if (b.g < 0.5) continue;
        q(0.86); ctx.fillStyle = tone(A.mix(A.mix([4, 7, 14], [40, 62, 88], l * l), [96, 6, 22], hot * 0.8), 1); ctx.fill();
        // the shine across it
        if (l > 0.3) { ctx.beginPath(); const e = (x, y) => [m[0] + ux * x + vx * y, m[1] + uy * x + vy * y]; ctx.moveTo(...e(-0.86, 0.1)); ctx.lineTo(...e(0.1, -0.86)); ctx.lineTo(...e(0.5, -0.86)); ctx.lineTo(...e(-0.86, 0.5)); ctx.closePath(); ctx.fillStyle = `rgba(214,244,255,${0.2 * l})`; ctx.fill(); }
      } else {
        ctx.globalAlpha = al * (mode === 'dim' ? 0.75 : 1); if (dk > 0.05) { q(0.95); ctx.strokeStyle = tone(ec, 0.5 * dk); ctx.lineWidth = 0.1; ctx.stroke(); }
        if (b.g < 0.5) continue; ctx.save(); ctx.transform(ux, uy, vx, vy, m[0], m[1]); const i = (b.i * 5 + k * 3 + Math.floor(st.t * (0.6 + 0.7 * hs(b.i * 3.1 + k)) + b.i)) % 14; ctx.globalAlpha *= 0.55 + 0.45 * Math.abs(sn(st.t * 1.7 + b.i * 2 + k)); ctx.drawImage(V.tex('mxglyph', hot > 0.3 ? '#ff4060' : '#78e4ff', i), -0.7, -0.7, 1.4, 1.4); ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }
  // light running along a straight line
  function run(ctx, a, b, img, tile, off, w, al) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 0.05 || al < 0.02) return; const N = img.width; let f = (((off / tile) % 1) + 1) % 1;
    ctx.save(); ctx.transform(dx / l, dy / l, -dy / l, dx / l, a[0], a[1]); ctx.globalAlpha = Math.min(1, al); for (let x = 0; x < l - 1e-3; ) { const q = Math.min(1 - f, (l - x) / tile), d = q * tile; ctx.drawImage(img, f * N, 0, Math.max(0.5, q * N), N, x, -w / 2, d, w); x += d; f = 0; } ctx.restore();
  }

  // ---- the old triangle, in three: a corner each, two sides of a square bar meeting ----
  const BAR = [[ramp([24, 116, 190], [226, 251, 255], W3, 0.6, 0.6), ramp([34, 138, 212], [196, 243, 255], W3, 0.6, 0.6)], [ramp([4, 20, 48], [38, 122, 190], [120, 236, 255], 0.9, 0.4), ramp([8, 34, 70], [64, 160, 220], [120, 236, 255], 0.9, 0.4)]], NB = 6;
  function triangle(st, L) {
    const c = add(st.G.c, CAMV, -4.6), R = 10.8 * st.k, UP = [0, -S, C], pt = (x, y) => [c[0] + x, c[1] + UP[1] * y, c[2] + UP[2] * y]; st.ends = []; st.rail = [];
    for (let i = 0; i < 3; i++) {
      const a0 = -PI / 2 + (i * TAU) / 3, o = st.ap * (1 + 0.25 * sn(st.t * 0.9 + i * 2.1)), tl = st.ap * (0.2 * sn(st.t * 0.55 + i * 2.4) + [0.1, -0.13, 0.12][i]), vx = cs(a0) * (R + o * 1.1) + sn(a0) * o * 0.8, vy = -sn(a0) * (R + o * 1.1) + 0.3 * sn(st.t * 1.1 + i), z = st.ap * 1.6 * sn(st.t * 0.7 + i * 1.9), ends = [];
      for (const q of [-1, 1]) { const g = Math.atan2(sn(a0), cs(a0)) + PI + q * (PI / 6) + tl, len = R * (0.62 + 0.05 * q), on = (s, x = 0, d = 0) => add(pt(vx + cs(g) * s - sn(g) * x, vy - sn(g) * s - cs(g) * x), CAMV, z + q * 0.45 + st.ap * q * 0.05 * s + d), W = 0.98 * st.k;
        for (let j = 0; j < NB; j++) { const l = Math.max(0, j - 2.6) * st.ap, e = i * 7 + j * 3 + q, x = l * 0.3 * sn(st.t * 1.3 + e * 1.9), y = l * 0.34, s0 = (j / NB) * len + y + (j ? 0 : q > 0 ? -0.4 : 1.2), s1 = ((j + 0.84) / NB) * len + y, m = l * 0.12 * sn(st.t * 1.1 + e); limb(L, [on(s0, x - m, l * 0.4 * sn(e)), on(s1, x + m, l * 0.4 * sn(e))], [W, W], 4, BAR[q > 0 ? 0 : 1][j % 2], { cap: 1, ref: CAMV }); }
        ends.push(on(len + 0.5 + st.ap)); st.rail.push([on(0), on(len + st.ap)]); }
      st.ends.push(ends);
    }
  }

  function bars(ctx, st, front, y, lit) {
    const c = A.mix([112, 222, 255], RED, cl(st.gl * 1.2)); ctx.lineJoin = 'round';
    for (const g of st.L) {
      if (g.y >= y !== front) continue; const P = g.F.map(({ q }) => { const p = new Path2D(); p.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) p.lineTo(q[i], q[i + 1]); p.closePath(); return p; });
      if (lit) { ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = 1; P.forEach((p) => ctx.fill(p)); K.add(ctx); }
      P.forEach((p, i) => { ctx.globalAlpha = lit ? 0.8 * lit : 1; ctx.fillStyle = g.F[i].f; ctx.fill(p); }); ctx.globalAlpha = lit || 1;
      for (const [w, k] of [[0.2, 0.3], [0.07, 1]]) { ctx.lineWidth = w; ctx.strokeStyle = tone(w < 0.1 ? A.mix(c, W3, 0.35) : c, k); P.forEach((p) => ctx.stroke(p)); }
    }
    ctx.globalAlpha = 1;
  }

  const MID = (I, h) => (I.st.G ? I.st.G.c : [h.x, h.y, h.z + 4.4]);
  const cell = () => ({ k: 'fn', fn: (I) => { const st = I.st, B = st.B; if (!B) return [[0, 0, 0], null]; const b = B[Math.floor(Math.random() * B.length)], o = b.a * 1.1; return [add(sub(b.p, st.G.c), [A.rnd(-o, o), A.rnd(-o, o), A.rnd(-o, o)]), null]; } });
  const cube = () => ({ k: 'fn', fn: (I) => { const st = I.st; if (!st.G) return [[0, 0, 0], null]; return [sub(go(st.G, [A.rnd(-1.2, 1.2), A.rnd(-1.2, 1.2), A.rnd(-1.2, 1.2)]), st.G.c), null]; } });

  A.FX.SIG.paradoxmatrix = {
    plateZ: 28.2, soft: 1, view: { k: 0.29, y: -8.6 }, reach: { rx: 14.5, up: 22, dn: 10, mv: 3 }, clearSolid: 0.9, clearBody: 0.9,
    occlude(ctx, I) { const st = I.st; ctx.fillStyle = '#000'; if (st.cut) ctx.fill(st.cut); if (st.B) for (const b of st.B) if (b.g > 0.6) { const p = PJ(b.p), r = b.a * 0.98; ctx.beginPath(); ctx.rect(p[0] - r, p[1] - r, r * 2, r * 2); ctx.fill(); } const m = st.me, g = ctx.createRadialGradient(m[0], m[1], 0.8, m[0], m[1], 4.4); g.addColorStop(0, 'rgba(0,0,0,0.72)'); g.addColorStop(0.5, 'rgba(0,0,0,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(m[0] - 4.4, m[1] - 4.4, 8.8, 8.8); },
    init(I, st) {
      Object.assign(st, { t: 0, up: 0, k: 0.3, mv: 0, sp: 0, lx: null, G: null, B: null, L: null, cut: null, tw: null, wait: 0.7, n: 0, gl: 0, fl: 0, ap: 1, av: 0, me: [0, 0], ends: [], rail: [], sw: [] });
      st.nd = CELL.map((c, i) => ({ c: c.slice(), i, s: big(c) })); st.run = Array.from({ length: 7 }, (_, i) => ({ H: [CELL[(i * 7 + 2) % 26].slice()], u: hs(i), v: 3.2 + 2 * hs(i * 3.3) }));
    },
    tint: () => ({ c: [255, 255, 255], k: 0, e: 0, ol: 1 }),
    light: () => ({ r: 18, c: '#c8f4ff', f: 0.8, g: 0.34 }),
    // both hands out in front of you, holding it together; and thrown off it when it goes
    pose(I, h) {
      const st = I.st, t = st.t || 0, m = st.mv || 0, H = h || st.h, d = H ? K.dirs(H) : { fx: 0, fy: 1, rx: 1, ry: 0 }, g = cl(st.gl || 0), w = st.tw ? sn(PI * st.tw.u) : 0, s = st.tw && st.tw.dir < 0 ? -1 : 1, arm = (q) => aim(d.fx, d.fy, [d.fx * (0.7 - g) + d.rx * q * (0.72 + 0.3 * g), d.fy * (0.7 - g) + d.ry * q * (0.72 + 0.3 * g), 0.12 + 0.5 * w * q * s + 0.4 * g + 0.06 * sn(t * 1.4 + q)]), r = arm(1), l = arm(-1);
      return { dz: (st.dz = 1.5 + 0.18 * sn(t * 1.05) + 0.35 * g), bob: 0, lean: -0.1 - 0.22 * g + 0.34 * m, roll: 0.07 * w * s, look: 0.04 - 0.35 * g, headYaw: 0.16 * w * s, armR: r[0], armRside: r[1], armL: l[0], armLside: l[1], legR: -0.16 - 0.3 * m + 0.07 * sn(t * 1.1), legL: -0.42 - 0.2 * m + 0.07 * sn(t * 1.1 + 1.4), legLside: 0.08, legRside: -0.06 };
    },
    update(I, dt, h) {
      const st = I.st; st.h = h; st.low = I.q < 0.5; st.t += dt; st.up = K.ease(Math.min(1, st.t / 0.9)); st.k = 0.3 + 0.7 * st.up; st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5); st.sp += dt * 0.28;
      if (st.lx === null || Math.hypot(st.lx - h.x, st.ly - h.y) > 5) { st.lx = h.x; st.ly = h.y; } const e = Math.min(1, dt * 9); st.lx += (h.x - st.lx) * e; st.ly += (h.y - st.ly) * e;
      // ---- its turns: three that lock, and one that is wrong
      st.gl = Math.max(0, st.gl - dt / 0.95); st.fl = Math.max(0, st.fl - dt / 0.3); st.wait -= dt;
      if (!st.tw && st.wait <= 0) { const r = Math.random, ax = Math.floor(r() * 3); st.tw = { ax, ly: Math.floor(r() * 3) - 1, dir: r() < 0.5 ? -1 : 1, u: 0, a: 0, bad: st.n % 4 === 3 }; }
      const T = st.tw; if (T) {
        T.u = Math.min(1, T.u + dt / 0.55); const q = T.u, z = q < 0.8 ? K.ease(q / 0.8) * 1.07 : 1.07 - 0.07 * K.ease((q - 0.8) / 0.2); T.a = (T.dir * z * PI) / 2;
        if (T.u >= 1) { for (const n of st.nd) if (n.c[T.ax] === T.ly) n.c = spin(n.c, T.ax, (T.dir * PI) / 2).map(Math.round); st.sw.push({ ax: T.ax, ly: T.ly, a: T.a, dir: T.dir, bad: T.bad, g: 0 }); st.tw = null; st.n++; st.fl = 1; st.wait = T.bad ? 1.25 : 0.5; if (T.bad) { st.gl = 1; st.av = 9; st.bx = T.ax; st.bl = T.ly; } }
      }
      for (const w of st.sw) { w.g += dt / 0.8; w.a += dt * w.dir * 1.6 * (1 - w.g); } st.sw = st.sw.filter((w) => w.g < 1);
      // the triangle: together as it makes up its mind, and apart again
      const want = st.n % 4 === 3 ? 0.12 : 1; st.av += ((want - st.ap) * 26 - st.av * 6) * dt; st.ap = Math.max(0, st.ap + st.av * dt);
      // ---- where all of it is
      const Y = st.sp / (PI / 2), y0 = Y % 1, y4 = y0 ** 4, a = (st.yaw = PI / 4 + (PI / 2) * (Math.floor(Y) + 0.15 * y0 + (0.85 * y4) / (y4 + (1 - y0) ** 4))), x = 0.32 + 0.1 * sn(st.t * 0.5), y = 0.14 * sn(st.t * 0.37) + 0.12 * st.mv, tip = (v) => { const p = [v[0], v[1] * cs(x) - v[2] * sn(x), v[1] * sn(x) + v[2] * cs(x)]; return [p[0] * cs(y) + p[2] * sn(y), p[1], p[2] * cs(y) - p[0] * sn(y)]; };
      st.G = { c: [st.lx, st.ly, h.z + 3.1 + (st.dz || 1.5)], k: st.k * (1 + 0.012 * sn(st.t * 2.1) + 0.03 * st.fl), E: [tip([cs(a), sn(a), 0]), tip([-sn(a), cs(a), 0]), tip([0, 0, 1])] }; st.me = PJ([h.x, h.y, h.z + 2.7 + (st.dz || 1.5)]);
      const f = Math.floor(st.t * 14), E = [0, 1, 2].map((k) => way(st.G, [+(k === 0), +(k === 1), +(k === 2)]));
      st.B = st.nd.map((n) => {
        const tn = inTurn(st, n.c), v = tn ? spin(n.c, T.ax, T.a) : n.c, hit = st.gl > 0 && n.c[st.bx] === st.bl, j = st.gl * st.gl * (hit ? 1 : 0.3), o = 1 + 0.035 * sn(st.t * 1.6 + n.i * 1.9), p = go(st.G, [0, 1, 2].map((q) => v[q] * o + j * 0.62 * (hs(n.i * 3.1 + q * 7.7 + f * 1.3) - 0.5)));
        return { i: n.i, c: n.c, p, a: 1.02 * n.s * st.k, ax: tn ? [0, 1, 2].map((q) => way(st.G, spin([+(q === 0), +(q === 1), +(q === 2)], T.ax, T.a))) : E, rd: cl(st.gl * (hit ? 1.5 : 0.25) + (tn && T.bad ? T.u * 0.7 : 0)), g: p[1] >= h.y ? clear(st, PJ(p)) : 1, d: p[1] * C + p[2] * S };
      }).sort((p, q) => p.d - q.d);
      // the lights that run along its edges, turning only square corners
      for (const r of st.run) { r.u += dt * r.v; while (r.u >= 1) { r.u -= 1; const c = r.H[0], O = []; for (let q = 0; q < 3; q++) for (const s of [-1, 1]) { const n = c.slice(); n[q] += s; if (Math.abs(n[q]) > 1 || !(n[0] || n[1] || n[2]) || (r.H[1] && n.every((z, i) => z === r.H[1][i]))) continue; O.push(n); } r.H.unshift(O[Math.floor(Math.random() * O.length)] || c); if (r.H.length > 6) r.H.length = 6; } }
      const L = []; triangle(st, L); L.sort((p, q) => p.d - q.d); st.L = L; st.cut = shade(L);
    },
    ground(ctx, I, h) {
      const st = I.st, r = 8.4 * (0.5 + 0.5 * st.up), g0 = ctx.createRadialGradient(0, 0, 0.4, 0, 0, 7.6); ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.globalAlpha = st.up; g0.addColorStop(0, 'rgba(4,12,26,0.6)'); g0.addColorStop(0.65, 'rgba(4,12,26,0.3)'); g0.addColorStop(1, 'rgba(4,12,26,0)'); ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(0, 0, 7.6, 0, TAU); ctx.fill();
      K.add(ctx); ctx.rotate(st.yaw || st.sp); ctx.globalAlpha = st.up * (0.72 + 0.28 * st.fl); ctx.drawImage(FLOOR(), -r, -r, r * 2, r * 2);
      // a square of light goes out across it whenever something locks
      const w = r / 6; for (let i = 0; i < 26; i++) { const x = Math.floor(hs(i * 3.7) * 12) - 6, y = Math.floor(hs(i * 9.1) * 12) - 6, q = Math.max(Math.abs(x + 0.5), Math.abs(y + 0.5)), k = Math.max(0, sn(st.t * (1.2 + hs(i)) + i * 1.7)) ** 3 * 0.55 + (st.fl > 0 ? Math.max(0, 1 - Math.abs((1 - st.fl) * 7 - q)) : 0); if (k < 0.04 || q > 5.6) continue; ctx.globalAlpha = st.up * Math.min(1, k) * (1 - q / 7.5); ctx.fillStyle = st.gl > 0.2 && i % 2 ? '#ff2a4a' : '#8aeaff'; ctx.fillRect(x * w + 0.07, y * w + 0.07, w - 0.14, w - 0.14); }
      K.norm(ctx); ctx.restore();
    },
    solidBack(ctx, I, h) { this.all(ctx, I, h, false); }, solidFront(ctx, I, h) { this.all(ctx, I, h, true); },
    all(ctx, I, h, front) { const st = I.st; if (!st.B) return; bars(ctx, st, front, h.y); if (!st.low) for (const b of st.B) if (b.p[1] >= h.y === front) block(ctx, st, b, 'solid'); },
    // a dark line round you, so you are never lost in it; and when it tears it takes you with it, a limb at a time
    back(ctx, I, h) {
      const st = I.st, L = h.faces; if (!L || !L.length) return; const g = st.gl > 0.12 ? st.gl : 0, f = Math.floor(st.t * 14);
      if (g && !L.torn) { L.torn = 1; for (const q of L) if (q.part) { const n = q.part.length * 3.1 + q.part.charCodeAt(q.part.length - 1), d = hs(n + f * 1.9) > 0.45 ? (hs(n * 1.3 + f * 2.7) - 0.5) * 1.7 * g : 0; for (let i = 0; i < q.pts.length; i += 2) q.pts[i] += d; } }
      ctx.save(); ctx.lineJoin = 'round'; ctx.globalAlpha = st.up; for (const [w, c] of [[0.62, 'rgba(4,12,24,0.5)'], [0.34, 'rgba(4,12,24,1)'], [0.08, g ? 'rgba(255,90,112,1)' : 'rgba(130,226,255,1)']]) { ctx.beginPath(); for (const q of L) { const p = q.pts; ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); } ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); } ctx.restore();
    }, front() {},
    vfx: () => [
      // the light it stands in
      { side: -1, kind: 'beam', from: (I, h) => [h.x, h.y - 1.2, h.z], to: (I, h) => [h.x, h.y - 1.2, h.z + 15], width: [8, 6, 2], color: ['#46c8ff', '#3a9cff', '#3a6cff'], alpha: [1, 0.8, 0], tex: 'mxspine', tile: 7, scroll: 3.2, seg: 8 },
      { lo: 1, side: -1, kind: 'glow', at: (I, h) => K.chest(h, -0.6, 0.2), r: 6.4, color: '#1e78ff', alpha: 0.4, pulse: [0.1, 3.3] },
      { lo: 1, side: -1, local: 1, at: MID, shape: cube(), rate: 16, prewarm: 2, life: [0.9, 1.7], speed: [0.2, 0.6], dir: 'up', tex: 'vapor', size: [1.4, 2.8, 3.2], alpha: [0, 0.34, 0], pick: ['#1a7cff', '#28b4ff', '#3a5cff'], rot: [0, TAU] },
      // the wires, the lights running in them, and the layer that is turning
      { kind: 'draw', draw: (ctx, I, h, pass) => {
        const st = I.st; if (!st.B) return; const f = pass === 'front', t = st.t, T = st.tw, by = {}, IMG = V.tex('mxflow', '#5adcff'), IR = V.tex('mxflow', '#ff2a4a'); K.add(ctx); for (const b of st.B) by[b.c.join()] = b;
        const sheet = (w, k, z0, col) => { const n = [0, 0, 0]; n[w.ax] = w.ly; const c = go(st.G, n), i = (w.ax + 1) % 3, j = (w.ax + 2) % 3, e = (k) => { const v = [0, 0, 0]; v[k] = 1; return way(st.G, spin(v, w.ax, w.a)); }, u = e(i), v = e(j), R = SP * st.k * 1.72 * z0, p = PJ(c); if (c[1] > h.y + 1.5 !== f || k < 0.02) return; ctx.save(); ctx.transform(u[0] * R, BY(u[1], u[2]) * R, v[0] * R, BY(v[1], v[2]) * R, p[0], p[1]); ctx.globalAlpha = Math.min(1, k * st.up); ctx.drawImage(SHEET(col, w.dir), -1, -1, 2, 2); ctx.restore(); };
        sheet({ ax: 2, ly: 0, a: t * 1.5, dir: 1 }, 0.4, 1.12, '#2a90ff'); sheet({ ax: 1, ly: 0, a: -t * 1.1, dir: -1 }, 0.2, 0.9, '#2a90ff');
        for (const w of st.sw) sheet(w, 0.85 * (1 - w.g) ** 1.6, 1 + 0.35 * w.g, w.bad ? '#ff2a4a' : '#46c8ff'); if (T) sheet(T, sn(PI * Math.min(1, 0.1 + T.u * 0.55)), 1, T.bad ? '#ff2a4a' : '#46c8ff');
        if (!f && !st.low) for (const [i, [a, b]] of st.rail.entries()) run(ctx, PJ(a), PJ(b), st.gl > 0.15 ? IR : IMG, 5, -t * 7 + i * 1.7, 3.1, st.up);
        for (const b of st.B) for (let q = 0; q < 3; q++) {
          const n = b.c.slice(); n[q] += 1; if (n[q] > 1) continue; const core = !(n[0] || n[1] || n[2]), o = core ? null : by[n.join()], P2 = core ? K.chest(h, 0, 0.1) : o && o.p; if (!P2) continue; const split = T && (inTurn(st, b.c) !== (core ? T.ly === 0 : inTurn(st, n))), m = lerp3(b.p, P2, 0.5); if (m[1] >= h.y !== f) continue; if (split && hs(b.i + q * 5 + Math.floor(t * 20)) < 0.5) continue;
          const red = Math.max(b.rd, o ? o.rd : 0) > 0.4, A0 = PJ(lerp3(b.p, P2, 0.16)), B0 = PJ(lerp3(b.p, P2, 0.84)), al = (split ? 0.35 : 0.95) * st.up * (f ? clear(st, PJ(m)) : 1); run(ctx, A0, B0, red ? IR : IMG, 4.6, -t * (5 + 5 * hs(b.i * 3 + q)) * (hs(b.i * 7 + q) < 0.5 ? 1 : -1) + b.i, 1.15, al);
        }
        // and from the middles of its far faces straight into you
        for (const c of [[-1, 0, 0], [0, -1, 0], [0, 0, -1]]) { const b = by[c.join()], q = K.chest(h, 0, 0.1); if (!b || (b.p[1] + q[1]) / 2 >= h.y !== f) continue; run(ctx, PJ(lerp3(b.p, q, 0.2)), PJ(lerp3(b.p, q, 0.85)), IMG, 4.6, -t * 9 + b.i, 1, 0.8 * st.up); }
        ctx.lineCap = 'round'; st.run.forEach((r, i) => { const c = i % 3 === 2 && st.gl > 0 ? RED : i % 2 ? CY : ICE, H = r.H; if (H.length < 2) return; const hd = lerp3(at(st, H[1]), at(st, H[0]), r.u); let p = hd; for (let j = 1; j < H.length; j++) { const n = at(st, H[j]), m = lerp3(p, n, 0.5), k = 1 - (j - 1 + r.u * 0.9) / (H.length - 0.1); if (k > 0 && m[1] >= h.y === f) { const z = k * st.up * (f ? clear(st, PJ(m)) : 1); wire(ctx, [PJ(p), PJ(n)], [[0.62 * k + 0.1, 0.22 * z, c], [0.24 * k + 0.05, 0.7 * z, c], [0.09, z, W3]]); } p = n; } if (hd[1] >= h.y === f) { const q = PJ(hd), z = 0.34; ctx.globalAlpha = st.up; ctx.fillStyle = '#ffffff'; ctx.fillRect(q[0] - z, q[1] - z, z * 2, z * 2); ctx.globalAlpha = 0.35 * st.up; ctx.fillStyle = tone(c, 1); ctx.fillRect(q[0] - z * 2.1, q[1] - z * 2.1, z * 4.2, z * 4.2); ctx.globalAlpha = 1; } });
        ctx.lineCap = 'butt'; K.norm(ctx);
        // at low quality the light is not cut out round things, so the blocks go on after it
        if (st.low) for (const b of st.B) if (b.p[1] >= h.y === f) { block(ctx, st, b, 'solid'); block(ctx, st, b, 'dim', dkn(h)); } } },
      // its letters and its edges, in their own light
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => {
        const st = I.st; if (!st.B || I.q < 0.5) return; const f = pass === 'front', g = st.gl; K.add(ctx); if (dkn(h) > 0.1 && V.late !== false) bars(ctx, st, f, h.y, dkn(h) * 0.8); for (const b of st.B) if (b.p[1] >= h.y === f) block(ctx, st, b, 'light', 0.45 + 0.55 * dkn(h));
        // when it tears, its colours come apart
        if (g > 0.05) for (const [x, c] of [[-0.7, RED], [0.7, CY]]) { ctx.save(); ctx.translate(x * g * (0.5 + hs(Math.floor(st.t * 14) + x)), 0); ctx.strokeStyle = tone(c, 0.75 * g); ctx.lineWidth = 0.1; for (const b of st.B) if (b.p[1] >= h.y === f) { const p = PJ(b.p), r = b.a * 1.12; ctx.strokeRect(p[0] - r, p[1] - r, r * 2, r * 2); } ctx.restore(); }
        K.norm(ctx); } },
      // the light in the middle of you that all of it is wired to
      { on: 1, side: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st; if (pass !== 'front' || !st.up) return; const p = PJ(K.chest(h, 0.5, 0.15)), t = st.t, w = st.up * (0.9 + 0.1 * sn(t * 9)) * (1 + 0.6 * st.fl), c = st.gl > 0.15 ? RED : CY; K.add(ctx); ctx.save(); ctx.translate(p[0], p[1]); for (const [r, a, l] of [[1.15, 0.6, 0.07], [0.72, 1, 0.09]]) { ctx.save(); ctx.rotate(K.ease((t * (0.7 + 0.3 * r)) % 1) * (PI / 2) * (r > 1 ? 1 : -1) + PI / 4); ctx.strokeStyle = tone(A.mix(c, W3, 0.4), a); ctx.lineWidth = l; ctx.strokeRect(-r * w * 0.6, -r * w * 0.6, r * w * 1.2, r * w * 1.2); ctx.restore(); } ctx.fillStyle = '#ffffff'; for (const [x, y] of [[1.25, 0.05], [0.05, 1.25]]) ctx.fillRect(-x * w, -y * w, x * 2 * w, y * 2 * w); ctx.fillRect(-0.19 * w, -0.19 * w, 0.38 * w, 0.38 * w); ctx.restore(); K.norm(ctx); } },
      // the triangle's broken ends reach for each other, and never quite make it
      ...[0, 1, 2].map((i) => ({ kind: 'arc', n: 2, every: [0.1, 0.45], life: 0.26, jag: 1.3, seg: 10, ends: (I, h) => { const e = I.st.ends; if (!e || e.length < 3) { const c = MID(I, h); return [c, c]; } return [e[i][1], e[(i + 1) % 3][0]]; }, width: [0.24, 0.1], color: ['#ffffff', '#46d0ff'], alpha: 1 })),
      ...[0, 1, 2].flatMap((i) => [0, 1].map((j) => ({ on: 1, kind: 'glow', at: (I, h) => (I.st.ends[i] ? I.st.ends[i][j] : MID(I, h)), r: 1.5, color: '#58d8ff', alpha: 0.75, pulse: [0.25, 7 + i] }))),
      // it tears: strips of it pulled out sideways
      { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => { const st = I.st, g = st.gl; if (g < 0.08 || !st.G) return; const f = Math.floor(st.t * 14), b = pass === 'front', c = PJ(st.G.c); K.add(ctx); for (let i = 0; i < 12; i++) { if (i % 3 === 0 !== b) continue; const q = (n) => hs(f * 3.7 + i * 11.3 + n * 5.9), w = 5 + 15 * q(1), z = 0.35 + 1.1 * q(2), y = c[1] + (q(3) - 0.5) * 17; if (b && Math.abs(y - st.me[1]) < 2.6) continue; ctx.globalAlpha = Math.min(1, g * 1.5) * (0.6 + 0.4 * q(4)); ctx.drawImage(V.tex('mxtear', i % 4 === 1 ? '#46d0ff' : '#ff2a4a', Math.floor(q(5) * 6)), c[0] - w / 2 + (q(6) - 0.5) * 9, y, w, z); } ctx.globalAlpha = 1; K.norm(ctx); } },
      // what comes off it
      { at: MID, shape: cell(), rate: 34, prewarm: 2, life: [0.7, 1.5], speed: [0.5, 1.7], dir: 'up', tex: 'mxpix', size: [0.1, 0.34, 0.06], sj: [0.4, 1.8], alpha: [0, 1, 1, 0], pick: ['#6ae0ff', '#c8f6ff', '#3a9cff'] },
      // the loose ends of the triangle keep coming away in squares
      { at: MID, shape: { k: 'fn', fn: (I) => { const e = I.st.ends, q = e && e.length === 3 ? e[Math.floor(Math.random() * 3)][Math.random() < 0.5 ? 0 : 1] : null; return [q ? add(sub(q, I.st.G.c), [A.rnd(-1, 1), 0, A.rnd(-1, 1)]) : [0, 0, 0], null]; } }, rate: 26, prewarm: 1, life: [0.5, 1.2], speed: [0.6, 2.2], dir: 'out', drag: 1.2, tex: 'mxpix', size: [0.55, 0.4, 0.06], sj: [0.4, 1.4], alpha: [0.9, 1, 0], pick: ['#c8f6ff', '#5adcff', '#ffffff'] },
      { at: MID, shape: cube(), rate: 9, prewarm: 2, life: [1, 1.9], speed: [0.3, 0.9], dir: 'up', tex: 'mxglyph', size: [0.4, 0.75, 0.6], sj: [0.7, 1.3], alpha: [0, 0.95, 0.8, 0], pick: ['#78e4ff', '#d8faff'] },
      { at: MID, shape: cell(), when: (I) => I.st.fl > 0.35, rate: 150, life: [0.3, 0.7], speed: [3, 9], dir: 'out', drag: 2.4, tex: 'mxpix', size: [0.3, 0.24, 0.04], sj: [0.5, 1.6], alpha: [1, 1, 0], pick: ['#ffffff', '#8aeaff'] },
      { at: MID, shape: cell(), when: (I) => I.st.gl > 0.45, rate: 170, life: [0.4, 0.95], speed: [4, 13], dir: 'out', drag: 1.8, tex: 'mxpix', size: [0.5, 0.36, 0.05], sj: [0.5, 1.7], alpha: [1, 1, 0], pick: ['#ff2a4a', '#ff7a8c', '#ff2a4a', '#46d0ff'] },
      { ground: 1, kind: 'ring', at: (I, h) => [h.x, h.y, h.z], every: [2.2, 2.9], life: 1.1, r: [1.5, 9.4], width: [0.22, 0.03], color: ['#c8f6ff', '#2a9cff'], alpha: [0.7, 0] },
      // where you go, square-cut lines are left hanging behind you
      ...[0.4, 1.3, 2.2, 3.1, 4, 4.9].map((z, i) => ({ side: -1, kind: 'trail', at: (I, h) => { const d = K.dirs(h), q = i % 2 ? 1 : -1, j = Math.floor(I.st.t * 5 + i * 1.7); return [h.x + d.rx * q * 0.7 - d.fx * 0.3, h.y + d.ry * q * 0.7 - d.fy * 0.3, h.z + 1.2 + z + 0.5 * (hs(j + i * 9) - 0.5)]; }, time: 0.8 + 0.5 * hs(i * 3.3), width: [0.3, 0.22, 0], color: i === 3 ? ['#ffb0bc', '#ff2a4a', '#a00828'] : ['#e8fbff', '#5adcff', '#1a5cff'], alpha: [1, 0.8, 0], when: (I) => I.st.mv })),
      // and so do you
      { kind: 'draw', draw: (ctx, I, h, pass) => { if (!I.st.low || pass !== 'front' || !h.faces) return; ctx.lineJoin = 'round'; for (const q of h.faces) { const p = q.pts; ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); ctx.fillStyle = q.fill; ctx.fill(); if (q.stroke) { ctx.lineWidth = 0.05; ctx.strokeStyle = q.stroke; ctx.stroke(); } } } },
    ],
  };
})();
