'use strict';
/* Aurafall — Dragonsoul. A fire dragon coiled round you, solid and cut in facets like the world it
   lives in. Its tail lies on the ground, its body winds up round your legs and behind your back, its
   wings open over your shoulders and its horned head rests on your right shoulder, smoke curling
   from its nose. You hold a fist up. Now and then it rears up over you and breathes fire into the sky. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const VW = [0, C, S];
  const LIT = (() => { const l = [-0.45, 0.42, 0.79], n = Math.hypot(l[0], l[1], l[2]); return [l[0] / n, l[1] / n, l[2] / n]; })();
  const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const rot = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), d = dot(k, v), x = crs(k, v); return [v[0] * c + x[0] * s + k[0] * d * (1 - c), v[1] * c + x[1] * s + k[1] * d * (1 - c), v[2] * c + x[2] * s + k[2] * d * (1 - c)]; };
  const dep = (p) => p[1] * C + p[2] * S;
  const scr = (p) => [p[0], BY(p[1], p[2])];

  // colours, and their shaded tones cached by how much light a face gets
  const PAL = {
    top: [58, 12, 12], flank: [124, 25, 18], belly: [186, 104, 46], spine: [46, 10, 10], horn: [146, 116, 84], hide: [168, 40, 26], crown: [98, 20, 17], bone: [40, 10, 8],
    memA: [158, 32, 18], memB: [92, 18, 14], mane: [214, 128, 40], mouth: [120, 16, 8], fire: [255, 150, 50], tooth: [250, 240, 214], eye: [255, 214, 70],
  };
  const CACHE = {};
  function tone(name, lam) {
    const c = CACHE[name] || (CACHE[name] = []), k = Math.max(0, Math.min(15, Math.round(lam * 15)));
    return c[k] || (c[k] = A.rgb(A.mul(PAL[name], 0.34 + 0.86 * (k / 15))));
  }
  const GAP = '#2c0604', GAPC = A.hex(GAP), HOT = [214, 64, 14];
  // a face of the dragon: corner points in the world, a colour, and whether it shows from behind
  function face(out, pts, col, two, d0, inset, stroke) {
    const c = [0, 0, 0];
    for (const p of pts) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; }
    c[0] /= pts.length; c[1] /= pts.length; c[2] /= pts.length;
    let n = nrm(crs(sub(pts[1], pts[0]), sub(pts[pts.length - 1], pts[0])));
    let vd = dot(n, VW);
    if (vd <= 0.005) { if (!two) return; n = [-n[0], -n[1], -n[2]]; vd = -vd; }
    const lam = Math.max(0, dot(n, LIT)), q = [];
    for (const p of pts) { const r = inset ? add(c, sub(p, c), inset) : p; q.push(r[0], BY(r[1], r[2])); }
    out.push({ d: d0 === undefined ? dep(c) : d0, q, f: tone(col, lam + (1 - vd) * 0.12), st: stroke });
  }
  function drawFaces(ctx, L) {
    for (const it of L) {
      const q = it.q;
      ctx.beginPath(); ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath();
      ctx.fillStyle = it.f; ctx.fill();
      if (it.st) { ctx.strokeStyle = it.f; ctx.lineWidth = 0.025; ctx.stroke(); }
    }
  }

  // ---------------- where everything is this frame ----------------
  // It sits behind you, whichever way you turn, and looks where you look. One line runs through it from the
  // tip of the tail, round your feet, up its back and along its neck: (across, toward you, up, how thick).
  // Where a number is marked by `s` it swaps sides when it turns its head.
  const SPINE = [
    [-3.5, 2.1, 1.5, 0.05], [-2.5, 3.5, 0.55, 0.17], [0, 4.2, 0.34, 0.27], [2.8, 3.4, 0.38, 0.37], [4.35, 1.2, 0.48, 0.47], [4.0, -1.5, 0.64, 0.6],
    [2.5, -3.4, 1.1, 0.86], [0.7, -3.9, 1.9, 1.15], [0, -3.4, 3.1, 1.36], [0, -2.9, 4.5, 1.3], [-0.55, -3.1, 5.8, 0.92], [-1.15, -3.0, 7.0, 0.72], [-1.15, -2.5, 8.2, 0.62],
  ], NECK = 10;
  const HS = 2.15, SC = 0.92; // SC: all of it, a step smaller than the next rarest
  // a limb or the whole back, as rings along a smooth line; `ref` says which way its spines point
  function rings(P, R, n, ref) {
    const Q = K.cr(P, n), sp = [], m = P.length - 1;
    for (let i = 0; i < n; i++) {
      const p = Q[i], T = nrm(sub(Q[Math.min(n - 1, i + 1)], Q[Math.max(0, i - 1)])), u = i / (n - 1), x = u * m, j = Math.min(m - 1, Math.floor(x)), f = x - j, k = f * f * (3 - 2 * f), v = ref(u, p);
      const D = nrm(sub(v, [T[0] * dot(v, T), T[1] * dot(v, T), T[2] * dot(v, T)]));
      sp.push({ p, T, D, B: crs(T, D), r: A.lerp(R[j], R[j + 1], k) * SC, u });
    }
    return sp;
  }
  function build(I, h) {
    const st = I.st, t = I.t, q = I.q < 0.7, rear = st.rear, sx = st.sx, mv = st.mv;
    const W = (x, y, z) => [h.x + x * SC, h.y + y * SC, h.z + z * SC], br = Math.sin(t * 1.5);
    const G = W(6.6 * (st.side || 1), 2.4, 0); st.G = G;
    // the head: out over your shoulder and turned the way you face; it draws back before it breathes
    const Hp = W(sx * (0.75 - 0.4 * rear) + 0.12 * Math.sin(t * 0.7), -1.3 - 0.7 * rear, 9.1 + 0.14 * Math.sin(t * 1.1) + 0.5 * rear);
    const look = sx * (1.12 + 0.16 * Math.sin(t * 0.5) + 0.07 * Math.sin(t * 1.3)), aim = nrm(sub(G, Hp));
    let hf = nrm([Math.sin(look), Math.cos(look), -0.1 + 0.06 * Math.sin(t * 0.9)]); hf = nrm([0, 1, 2].map((k) => A.lerp(hf[k], aim[k], rear)));
    const hl = nrm(crs([0, 0, 1], hf)), hu = crs(hf, hl);
    const P = SPINE.map(([x, y, z], i) => {
      if (i >= NECK) { const k = (i - NECK + 1) / 3; return W(x * sx * (1 + 0.5 * rear) + 0.1 * k * Math.sin(t * 0.9 + i), y - 0.6 * rear * k, z + 0.06 * br + 0.35 * rear * k); }
      const w = Math.max(0, 1 - i / 6); return W(x + 0.35 * w * w * Math.sin(t * 1.7), y + (0.22 + 0.3 * mv) * w * Math.sin(t * (1.3 + mv * 3) - i * 0.8), z + w * w * 0.35 * Math.sin(t * 1.9 + 1));
    });
    P.push(add(Hp, hf, -0.5 * HS));
    const R = SPINE.map((v, i) => v[3] * (i > 7 && i < 11 ? 1 + 0.025 * br + 0.05 * rear : 1)); R.push(0.58);
    const N = q ? 44 : 66;
    st.sp = rings(P, R, N, (u, p) => { const k = K.ease((u - 0.46) / 0.16), e = K.ease((u - 0.93) / 0.07), o = nrm([p[0] - h.x, p[1] - h.y, 0]); return nrm([0, 1, 2].map((z) => A.lerp(A.lerp([o[0] * 0.35, o[1] * 0.35, 1][z], [-0.25 * sx, -1, 0.35][z], k), hu[z], e))); });
    st.H = { Hp, hf, hl, hu };
    // four legs: the front two planted either side of you, the back two folded under it
    const sh = 0.05 * br; st.legs = [];
    for (const s of [-1, 1]) {
      st.legs.push({ s, back: 1, sp: rings([W(s * 0.9, -3.9, 2.5), W(s * 2.2, -3.7, 2.2), W(s * 3.0, -2.7, 1.7), W(s * 3.0, -2.6, 0.8), W(s * 3.1, -2.0, 0.3)], [1.0, 1.02, 0.62, 0.36, 0.34], q ? 8 : 13, () => [s * 0.4, -0.5, 1]) });
      st.legs.push({ s, back: 0, sp: rings([W(s * 1.15, -2.9, 5.1 + sh), W(s * 1.95, -2.8, 4.2 + sh), W(s * 2.75, -2.5, 2.7), W(s * 2.35, -1.5, 1.35), W(s * 2.5, -0.75, 0.3)], [0.2, 0.86, 0.5, 0.33, 0.34], q ? 9 : 15, () => [s, -0.6, 0.4]) });
    }
  }
  // a tube of scales: hot dark underneath, and over it staggered plates that do not quite meet. Along its
  // belly the plates are broad and go right across.
  const pt = (s, a, k = 1) => add(add(s.p, s.D, Math.cos(a) * s.r * k), s.B, Math.sin(a) * s.r * k);
  function tube(L, sp, M, lay, o, test) {
    const n = sp.length, wv = o.t * 2.4, st2 = Math.PI / M, DS = [];
    for (let i = 0; i < n - 1; i++) {
      const a = sp[i], b = sp[i + 1]; if (test && !test((a.p[1] + b.p[1]) / 2)) continue;
      const F = [], d = lay + (dep(a.p) + dep(b.p)) / 2, c = sp[Math.min(n - 1, i + 2)];
      for (let k = 0; k < M; k++) {
        const am = ((k + (i & 1) * 0.5) / M) * TAU, ca = Math.cos(am); if (o.belly && ca < -0.52) continue;
        face(F, [pt(a, am), pt(b, am + st2, 1.03), pt(c, am), pt(b, am - st2, 1.03)], ca > 0.6 ? 'top' : (k * 7 + i * 3) % 5 === 0 ? 'top' : 'flank', false, d, 0.86);
      }
      if (o.belly && i % 2 === 0) { const e = 1.02, w = 1.05, m = c; for (const [x, y] of [[-w, 0], [0, w]]) face(F, [pt(a, Math.PI + x, e), pt(a, Math.PI + y, e), pt(m, Math.PI + y, e), pt(m, Math.PI + x, e)], 'belly', false, d, 0.93); }
      if (o.spines && (i % 2 === 1) && a.u > 0.06 && a.u < 0.94) {
        const r = a.r, g = o.spines(a.u), b0 = add(add(a.p, a.D, r * 0.85), a.T, -0.2), b1 = add(add(a.p, a.D, r * 0.85), a.T, 0.2), tip = add(add(a.p, a.D, r + g), a.T, -0.34);
        face(F, [b0, b1, tip], 'horn', true, d);
      }
      const sa = scr(a.p), sb = scr(b.p); let tx = sb[0] - sa[0], ty = sb[1] - sa[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      const ra = a.r * 0.97, rb = b.r * 0.97, hk = A.clamp(0.3 + 0.42 * Math.sin(wv - i * (o.wave || 0.22)) + o.fire * 0.4, 0, 1);
      L.push({ d: d - 0.0005, q: [sa[0] - ty * ra - tx * 0.05, sa[1] + tx * ra - ty * 0.05, sb[0] - ty * rb + tx * 0.05, sb[1] + tx * rb + ty * 0.05, sb[0] + ty * rb + tx * 0.05, sb[1] - tx * rb + ty * 0.05, sa[0] + ty * ra - tx * 0.05, sa[1] - tx * ra - ty * 0.05], f: A.rgb(A.mix(GAPC, HOT, hk)), grp: F, flat: 1 });
      if (a.r > 0.4 && o.belly) DS.push([sa[0], sa[1], a.r * 0.95]);
    }
    if (DS.length) L.push({ d: lay - 50, discs: DS });
  }
  // a spike: three sides and a point
  function spike(F, c, tip, r, col, d) { const T = nrm(sub(tip, c)), a = nrm(crs(T, Math.abs(T[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), b = crs(a, T), R = [0, 1, 2].map((k) => add(add(c, a, Math.cos(k * 2.094) * r), b, Math.sin(k * 2.094) * r)); for (let k = 0; k < 3; k++) face(F, [R[k], R[(k + 1) % 3], tip], col, true, d, 0, true); }
  function bodyItems(I, h, front, L) {
    const st = I.st, M = I.q < 0.7 ? 7 : 11, o = { t: I.t, fire: st.fire };
    tube(L, st.sp, M, 200, { ...o, belly: 1, spines: (u) => (u < 0.45 ? 0.24 + u * 0.8 : 0.62) }, (y) => (y > h.y) === front);
    // the blade at the end of its tail
    const e = st.sp[0]; if ((e.p[1] > h.y) === front) { const F = [], T = e.T.map((v) => -v), c = add(e.p, T, -0.25), b = add(e.p, T, 0.5), z = add(e.p, T, 1.35), w = nrm(crs(T, VW)); face(F, [c, add(b, w, 0.42), z], 'horn', true, 199); face(F, [c, add(b, w, -0.42), z], 'spine', true, 199); L.push({ d: 199, q: [0, 0, 0, 0, 0, 0], f: '#000', grp: F, blade: 1 }); }
    if (front) return;
    for (const g of st.legs) {
      const lay = g.back ? 100 : 300; tube(L, g.sp, I.q < 0.7 ? 6 : 8, lay, { ...o, wave: 0.4 });
      // the foot: four toes and a claw on each
      const f = g.sp[g.sp.length - 1], F = [], z0 = h.z + 0.04; for (let k = 0; k < 4; k++) { const a = Math.PI / 2 - g.s * (k - 1.1) * 0.42, dx = Math.cos(a), dy = Math.sin(a), c = [f.p[0] + dx * 0.16, f.p[1] + dy * 0.16, z0 + 0.3], kn = [f.p[0] + dx * 0.62, f.p[1] + dy * 0.62, z0 + 0.3], tp = [f.p[0] + dx * 1.16, f.p[1] + dy * 1.16, z0]; spike(F, c, add(kn, sub(kn, c), 0.35), 0.27, 'flank', k); spike(F, kn, tp, 0.14, 'horn', k + 0.5); } F.sort((a, b) => a.d - b.d); L.push({ d: lay + 90, grp: F, head: 1 });
      if (!g.back) { const e2 = g.sp[Math.floor(g.sp.length * 0.52)], F2 = []; spike(F2, add(e2.p, e2.D, e2.r * 0.6), add(add(e2.p, e2.D, e2.r + 0.55), [0, 0, 1], 0.3), 0.18, 'horn', 1); L.push({ d: lay - 5, grp: F2, head: 1 }); }
    }
  }

  // ---------------- wings ----------------
  // Raised and half folded behind it: the arm climbs to a high wrist, the leading finger curls over at the
  // top like a hook, and the skin hangs down between curved fingers to scalloped edges. Each finger is a
  // curve (wrist, bend, tip) given as (out, up, back) from the shoulder.
  const WS = 1.42 * 0.92;
  const WE = [0.75, 1.15, 0.35], WW = [1.15, 2.95, 0.5], WT0 = [0.35, -1.4, 0.3];
  const FING = [
    [[2.0, 3.95, 0.4], [2.75, 2.75, 0.2]], // the hook along the top
    [[2.75, 2.5, 0.5], [3.3, 1.0, 0.4]],
    [[2.5, 1.2, 0.6], [3.0, -0.7, 0.5]],
    [[1.7, 0.4, 0.6], [2.0, -1.9, 0.4]],
  ];
  const NSEG = 5;
  function wingItems(I, h, front, L) {
    if (front) return;
    const st = I.st, t = I.t, up = [0, 0, 1], bk = [0, -1, 0], rear = st.rear;
    // they breathe a little; when it is about to breathe fire they swing open and beat
    const op = 0.1 + 0.06 * Math.sin(t * 1.9) + st.mv * 0.1 * Math.sin(t * 4) + rear * (0.3 + 0.14 * Math.sin(t * 5.2)), co = Math.cos(op), so = Math.sin(op);
    st.wing = {};
    for (const s of [-1, 1]) {
      const root = [h.x + s * 0.88, h.y - 3.05, h.z + 4.6 + 0.05 * Math.sin(t * 1.5)], O2 = [s * co, 0, -so], U2 = [s * so, 0, co];
      const at = (q) => add(add(add(root, O2, q[0] * WS), U2, q[1] * WS), bk, q[2] * WS), E = at(WE), Wr = at(WW), T0 = at(WT0);
      const F = FING.map(([c, tp]) => { const c1 = at(c), T = at(tp), out = [Wr]; for (let k = 1; k <= NSEG; k++) { const u = k / NSEG, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u; out.push([0, 1, 2].map((z) => Wr[z] * a + c1[z] * b + T[z] * d)); } return out; });
      st.wing[s] = F;
      // the skin: darker near the arm, redder to the edge, every other fold a shade lighter
      const skin = (pts, sag, f, k) => L.push({ d: 10 + f * 0.1 + k * 0.01, mem: pts.map(scr), sag, wr: scr(Wr), f: A.rgb(A.mul(A.mix(PAL.memB, PAL.memA, k / NSEG), (f & 1 ? 1.12 : 0.86) + 0.1 * Math.sin(t * 1.9 + f)), 1) });
      const F4 = F[F.length - 1]; skin([root, E, Wr, ...F4.slice(1), T0], false, 0, 0.4);
      for (let f = F.length - 2; f >= 0; f--) { const a = F[f], b = F[f + 1]; skin([Wr, a[1], b[1]], false, f + 1, 0); for (let k = 1; k < NSEG; k++) skin([a[k], a[k + 1], b[k + 1], b[k]], k === NSEG - 1, f + 1, k); }
      const bone = (a, b, wd) => L.push({ d: 12, ln: [scr(a), scr(b)], wd }); for (const f of F) L.push({ d: 11, pl: f.map(scr), wd: f === F[0] ? 0.17 : 0.12 }); bone(root, E, 0.42); bone(E, Wr, 0.32);
      L.push({ d: 13, rim: F.map((f) => f.map(scr)) });
      L.push({ d: 14, claw: scr(Wr), cl2: scr(add(Wr, up, 0.62)) });
    }
  }

  // ---------------- the head ----------------
  // cross-sections of the skull and snout (x forward, half width, top, bottom) and of the jaw
  const SKULL = [[-0.52, 0.27, 0.2, -0.18], [-0.24, 0.41, 0.35, -0.2], [0.06, 0.42, 0.36, -0.19], [0.36, 0.29, 0.22, -0.14], [0.72, 0.21, 0.13, -0.11], [1.02, 0.225, 0.155, -0.1], [1.26, 0.14, 0.05, -0.08]];
  const JAW = [[-0.3, 0.33, -0.18, -0.38], [0.2, 0.26, -0.14, -0.32], [0.75, 0.18, -0.11, -0.24], [1.14, 0.12, -0.09, -0.16]];
  const HORN = [[-0.3, 0.22, 0.28, 0.125], [-0.6, 0.38, 0.42, 0.105], [-0.92, 0.52, 0.42, 0.08], [-1.2, 0.58, 0.5, 0.05], [-1.36, 0.52, 0.7, 0]];
  const FRILL = [[-0.62, 0.62, 0.22], [-0.8, 0.74, -0.02], [-0.78, 0.7, -0.28], [-0.6, 0.55, -0.46]];
  function headItems(I, h, L) {
    const st = I.st, H = st.H, ja = st.jaw, F = [];
    const Wp = (x, y, z) => add(add(add(H.Hp, H.hf, x * HS), H.hl, y * HS), H.hu, z * HS);
    // the frill behind the jaw, spines with skin between
    for (const s of [-1, 1]) { const b0 = Wp(-0.3, s * 0.36, 0.08), b1 = Wp(-0.3, s * 0.34, -0.26), T = FRILL.map(([x, y, z]) => Wp(x, s * y, z)); for (let i = 0; i < T.length; i++) { const c = add(b0, sub(b1, b0), i / 3); if (i < T.length - 1) { const c2 = add(b0, sub(b1, b0), (i + 1) / 3), md = [0, 1, 2].map((k) => (T[i][k] + T[i + 1][k]) * 0.36 + (c[k] + c2[k]) * 0.14); face(F, [c, T[i], md, T[i + 1], c2], 'memA', true, undefined, 0, true); } spike(F, c, T[i], 0.075 * HS, 'horn'); } }
    const sec = (x, w, tp, bt) => { const md = (tp + bt) / 2 + 0.05; return [[0, tp], [0.62, tp * 0.93], [1, md], [0.84, bt * 0.8], [0, bt], [-0.84, bt * 0.8], [-1, md], [-0.62, tp * 0.93]].map(([y, z]) => Wp(x, y * w, z)); };
    const SK = SKULL.map((s) => sec(s[0], s[1], s[2], s[3]));
    for (let i = 0; i < SK.length - 1; i++) for (let k = 0; k < 8; k++) { const k2 = (k + 1) % 8; face(F, [SK[i][k], SK[i][k2], SK[i + 1][k2], SK[i + 1][k]], k === 3 || k === 4 ? 'mouth' : k === 0 || k === 7 ? 'crown' : 'hide', true, undefined, 0, true); }
    face(F, SK[SK.length - 1], 'hide', true, undefined, 0, true);
    // the jaw swings down from a hinge under the ear
    const hx = -0.25, hz = -0.17, cj = Math.cos(ja), sj = Math.sin(ja), Jp = (x, y, z) => Wp(hx + (x - hx) * cj + (z - hz) * sj, y, hz + (z - hz) * cj - (x - hx) * sj);
    const JS = JAW.map(([x, w, tp, bt]) => [Jp(x, w, tp), Jp(x, -w, tp), Jp(x, -w * 0.8, bt), Jp(x, w * 0.8, bt)]);
    for (let i = 0; i < JS.length - 1; i++) for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; face(F, [JS[i][k], JS[i + 1][k], JS[i + 1][k2], JS[i][k2]], k === 0 ? 'mouth' : k === 2 ? 'belly' : 'hide', true, undefined, 0, true); }
    face(F, JS[JS.length - 1], 'hide', true, undefined, 0, true);
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const x = 0.32 + k * 0.155, u = (x - 0.3) / 0.9, big = k === 4 ? 1.7 : 1; spike(F, Wp(x, s * A.lerp(0.27, 0.17, u), A.lerp(-0.13, -0.08, u)), Wp(x + 0.02, s * A.lerp(0.25, 0.16, u), A.lerp(-0.24, -0.18, u) - 0.05 * big), 0.04 * HS, 'tooth'); if (ja > 0.12 && k < 5) spike(F, Jp(x - 0.08, s * A.lerp(0.22, 0.13, u), -0.11), Jp(x - 0.07, s * A.lerp(0.21, 0.13, u), 0.03), 0.035 * HS, 'tooth'); }
    for (const s of [-1, 1]) {
      // the great horns, out and back and up, and a small pair under them
      const R = HORN.map(([x, y, z, r]) => ({ c: Wp(x, s * y, z), r: r * HS }));
      for (let i = 0; i < R.length - 1; i++) { const T = nrm(sub(R[i + 1].c, R[i].c)), rg = (c, r) => { const a = nrm(crs(T, H.hu)), b = crs(a, T); return [0, 1, 2, 3, 4].map((k) => add(add(c, a, Math.cos(k * 1.2566) * r), b, Math.sin(k * 1.2566) * r)); }, ra = rg(R[i].c, R[i].r), rb = rg(R[i + 1].c, Math.max(0.01, R[i + 1].r)); for (let k = 0; k < 5; k++) { const k2 = (k + 1) % 5; face(F, [ra[k], ra[k2], rb[k2], rb[k]], 'horn', true, undefined, 0, true); } }
      spike(F, Wp(-0.42, s * 0.34, 0.14), Wp(-0.98, s * 0.52, 0.16), 0.085 * HS, 'horn');
      // the brow, hanging over the eye; the eye; a spur on the nose
      const b0 = Wp(-0.12, s * 0.3, 0.36), b1 = Wp(-0.05, s * 0.47, 0.27), b2 = Wp(0.44, s * 0.31, 0.2), b3 = Wp(0.34, s * 0.16, 0.27); face(F, [b0, b1, b2, b3], 'crown', true, undefined, 0, true); face(F, [b1, Wp(0, s * 0.42, 0.16), Wp(0.42, s * 0.28, 0.13), b2], 'spine', true, undefined, 0, true);
      face(F, [Wp(0.1, s * 0.425, 0.13), Wp(0.36, s * 0.315, 0.13), Wp(0.24, s * 0.38, 0.04)], 'eye', true);
      spike(F, Wp(1.02, s * 0.12, 0.13), Wp(0.92, s * 0.15, 0.3), 0.05 * HS, 'horn');
    }
    F.sort((a, b) => a.d - b.d);
    L.push({ d: 500, grp: F, head: 1 });
  }

  function pieces(I, h, front) {
    const st = I.st, L = [];
    if (!st.sp) return L;
    bodyItems(I, h, front, L);
    wingItems(I, h, front, L);
    if (!front) headItems(I, h, L);
    return L.sort((a, b) => a.d - b.d);
  }
  // the plates of one ring lie side by side, so all of one shade go down in one stroke of the brush
  function plates(ctx, F) {
    const G = new Map(); for (const it of F) { const g = G.get(it.f); if (g) g.push(it.q); else G.set(it.f, [it.q]); }
    for (const [f, Q] of G) { ctx.fillStyle = f; ctx.beginPath(); for (const q of Q) { ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); } ctx.fill(); }
  }
  // nothing but its outline, as one shape a frame, so that light behind it stays behind it
  function shadow(LL) {
    const P = new Path2D(), N = new Path2D(), poly = (q) => { let a = 0; const n = q.length; for (let i = 0; i < n; i += 2) { const j = (i + 2) % n; a += q[i] * q[j + 1] - q[j] * q[i + 1]; } if (a >= 0) { P.moveTo(q[0], q[1]); for (let i = 2; i < n; i += 2) P.lineTo(q[i], q[i + 1]); } else { P.moveTo(q[n - 2], q[n - 1]); for (let i = n - 4; i >= 0; i -= 2) P.lineTo(q[i], q[i + 1]); } P.closePath(); };
    for (const L of LL) for (const it of L) {
      if (it.discs) for (const c of it.discs) { P.moveTo(c[0] + c[2], c[1]); P.arc(c[0], c[1], c[2], 0, TAU); }
      else if (it.grp) { if (it.head || it.blade) for (const f of it.grp) poly(f.q); else poly(it.q); }
      else if (it.mem) poly(it.mem.flat());
      else if (it.ln || it.pl) (it.ln || it.pl).forEach((q, i) => (i ? N.lineTo(q[0], q[1]) : N.moveTo(q[0], q[1])));
    }
    return [P, N];
  }
  function outline(ctx, st) { if (!st.cut) return; ctx.fillStyle = ctx.strokeStyle = '#000'; ctx.lineCap = 'round'; ctx.lineWidth = 0.2; ctx.fill(st.cut[0]); ctx.stroke(st.cut[1]); ctx.lineCap = 'butt'; }
  function solid(ctx, I, h, front) {
    const L = I.st.L && I.st.L[front ? 1 : 0];
    if (!L) return;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const it of L) {
      if (it.discs) { ctx.fillStyle = GAP; ctx.beginPath(); for (const c of it.discs) { ctx.moveTo(c[0] + c[2], c[1]); ctx.arc(c[0], c[1], c[2], 0, TAU); } ctx.fill(); }
      else if (it.grp) {
        if (!it.head && !it.blade) { const q = it.q; ctx.beginPath(); ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); ctx.fillStyle = it.f; ctx.fill(); }
        if (it.flat) plates(ctx, it.grp); else drawFaces(ctx, it.grp);
      } else if (it.mem) {
        const p = it.mem; ctx.fillStyle = it.f; ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
        if (it.sag) { ctx.lineTo(p[1][0], p[1][1]); const mx = (p[1][0] + p[2][0]) / 2, my = (p[1][1] + p[2][1]) / 2; ctx.quadraticCurveTo(A.lerp(mx, it.wr[0], 0.22), A.lerp(my, it.wr[1], 0.22), p[2][0], p[2][1]); for (let i = 3; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); }
        else for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
        ctx.closePath(); ctx.fill();
        // a hairline in the same colour closes the seams between neighbouring strips
        ctx.strokeStyle = it.f; ctx.lineWidth = 0.03; ctx.stroke();
      } else if (it.ln) {
        const [a, b] = it.ln;
        ctx.strokeStyle = '#3a0806'; ctx.lineWidth = it.wd; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        ctx.strokeStyle = 'rgba(190,70,36,0.55)'; ctx.lineWidth = it.wd * 0.3; ctx.beginPath(); ctx.moveTo(a[0], a[1] - it.wd * 0.2); ctx.lineTo(b[0], b[1] - it.wd * 0.2); ctx.stroke();
      } else if (it.pl) {
        const q = it.pl, path = () => { ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i][0], q[i][1]); };
        ctx.strokeStyle = '#3a0806'; ctx.lineWidth = it.wd; path(); ctx.stroke();
        ctx.strokeStyle = 'rgba(190,70,36,0.55)'; ctx.lineWidth = it.wd * 0.3; ctx.save(); ctx.translate(0, -it.wd * 0.2); path(); ctx.stroke(); ctx.restore();
      } else if (it.rim) {
        const r = it.rim;
        ctx.strokeStyle = 'rgba(255,170,70,0.75)'; ctx.lineWidth = 0.05;
        ctx.beginPath(); for (const f of r) { ctx.moveTo(f[0][0], f[0][1]); for (let i = 1; i < f.length; i++) ctx.lineTo(f[i][0], f[i][1]); } ctx.stroke();
        ctx.fillStyle = '#ffd890';
        for (const f of r) { const e = f[f.length - 1]; ctx.beginPath(); ctx.arc(e[0], e[1], 0.07, 0, TAU); ctx.fill(); }
      } else if (it.claw) {
        const [a, b] = [it.claw, it.cl2]; ctx.fillStyle = '#f0dcb4'; ctx.beginPath(); ctx.moveTo(a[0] - 0.13, a[1]); ctx.quadraticCurveTo(b[0] + 0.12, (a[1] + b[1]) / 2, b[0] - 0.1, b[1]); ctx.lineTo(a[0] + 0.13, a[1]); ctx.closePath(); ctx.fill();
      } else {
        const q = it.q; ctx.beginPath(); ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); ctx.fillStyle = it.f; ctx.fill();
      }
    }
    ctx.lineCap = 'butt';
  }

  // ---------------- the light on it, and the fire ----------------
  const V = A.FX.V, hp = (H, x, y, z) => add(add(add(H.Hp, H.hf, x * HS), H.hl, y * HS), H.hu, z * HS);
  const dkn = (h) => (h.preview ? 0.8 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0);
  // heat between its scales, running up it from the tail; and the skin of its wings with fire behind it
  function glowPass(ctx, I, h, front) {
    const st = I.st, sp = st.sp, t = I.t; if (!sp) return;
    const q = I.q < 0.7; K.add(ctx); ctx.lineCap = ctx.lineJoin = 'round';
    for (let i = 2; i < sp.length - 2; i += 2) {
      const s = sp[i]; if ((s.p[1] > h.y) !== front) continue;
      const w = Math.pow(0.5 + 0.5 * Math.sin(t * 2.2 - i * 0.2), 2) * 0.8 + 0.2 + (st.fire + st.rear) * 0.5; ctx.beginPath(); let on = 0;
      for (let k = 0; k <= 8; k++) { const a = Math.PI + (k / 8 - 0.5) * 2.1, n = add(s.D.map((v) => v * Math.cos(a)), s.B, Math.sin(a)); if (dot(n, VW) < 0.05) { on = 0; continue; } const p = scr(add(s.p, n, s.r * 1.02)); on ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); on = 1; }
      ctx.strokeStyle = A.rgb('#ff4a10', 0.45 * w); ctx.lineWidth = 0.22; ctx.stroke(); ctx.strokeStyle = A.rgb('#ffc060', 0.8 * w); ctx.lineWidth = 0.055; ctx.stroke();
    }
    if (!front) { const c = sp[Math.round(sp.length * 0.7)], p = scr(c.p); K.glow(ctx, '#ff5a14', p[0], p[1], 2.2, 0.16 + 0.1 * Math.sin(t * 1.5) + st.rear * 0.4); }
    if (st.wing) for (const s of [-1, 1]) {
      const F = st.wing[s]; if (!F || front) continue;
      const P = F.map((f) => f.map(scr)), n = P.length - 1, e = P[0].length - 1, b = 0.5 + 0.5 * Math.sin(t * 1.9 + s);
      const c = P[0][0], g = ctx.createRadialGradient(c[0], c[1], 0.3, c[0], c[1], 5); g.addColorStop(0, A.rgb('#ff5a14', 0.05)); g.addColorStop(1, A.rgb('#ff7a20', 0.34 + 0.12 * b + st.fire * 0.2)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(c[0], c[1]); for (let k = 1; k <= e; k++) ctx.lineTo(P[0][k][0], P[0][k][1]); for (let f = 1; f <= n; f++) { const a0 = P[f - 1][e], b0 = P[f][e]; ctx.quadraticCurveTo(A.lerp((a0[0] + b0[0]) / 2, c[0], 0.22), A.lerp((a0[1] + b0[1]) / 2, c[1], 0.22), b0[0], b0[1]); } ctx.closePath(); ctx.fill();
      const edge = () => { ctx.beginPath(); for (let f = 1; f <= n; f++) { const a0 = P[f - 1][e], b0 = P[f][e]; ctx.moveTo(a0[0], a0[1]); ctx.quadraticCurveTo(A.lerp((a0[0] + b0[0]) / 2, c[0], 0.22), A.lerp((a0[1] + b0[1]) / 2, c[1], 0.22), b0[0], b0[1]); } ctx.stroke(); };
      ctx.strokeStyle = A.rgb('#ff5a14', 0.45); ctx.lineWidth = 0.26; edge(); ctx.strokeStyle = A.rgb('#ffd890', 0.85); ctx.lineWidth = 0.055; edge();
    }
    ctx.lineCap = 'butt'; K.norm(ctx);
  }
  // ---- the pieces its effects are made of
  {
    const YEL = A.hex('#ffd24a');
    // one lick of dragon fire, hooked over at the tip
    V.def('manefire', (g, c, v, N) => { const m = N / 2, d = v % 2 ? -1 : 1; g.translate(m, 0); g.scale(d, 1); for (const [k, a, q] of [[1, 0.55, 0], [0.7, 0.75, 0.15], [0.36, 0.9, 0.38]]) { const w = N * 0.25 * k, y0 = N * (0.96 - 0.9 * (0.55 + 0.45 * k)), gr = g.createLinearGradient(0, y0, 0, N * 0.96); gr.addColorStop(0, V.rgba(A.mix(c, YEL, q * 1.6), 0)); gr.addColorStop(0.3, V.rgba(A.mix(c, YEL, q * 1.6), a)); gr.addColorStop(0.8, V.rgba(A.mix(c, YEL, q * 1.6), a)); gr.addColorStop(1, V.rgba(A.mix(c, YEL, q * 1.6), 0)); g.fillStyle = gr; g.beginPath(); g.moveTo(w * (v > 1 ? 1.1 : 0.7), y0); g.bezierCurveTo(-w * 0.6, N * 0.3, w * 1.9, N * 0.55, w * 0.9, N * 0.84); g.quadraticCurveTo(0, N * 1.02, -w * 0.9, N * 0.84); g.bezierCurveTo(-w * 1.7, N * 0.5, -w * 0.5, N * 0.24, w * (v > 1 ? 1.1 : 0.7), y0); g.fill(); } }, { vars: 4, size: 128 });
    V.band('breathfire', 10, (g, w, N, c, i) => { const cs = [[0.38, 0.35, 0], [0.26, 0.6, 0.12], [0.12, 0.95, 0.42]]; for (const [k, a, q] of cs) { const f = (u, s) => s * N * k * (1 + 0.22 * Math.sin(((i + u) / 10) * TAU * 2 + s) + 0.12 * Math.sin(((i + u) / 10) * TAU * 5 + s * 2)); g.fillStyle = V.rgba(V.hot(c, q), a); g.beginPath(); g.moveTo(-w / 2 - 0.3, f(0, -1)); g.lineTo(w / 2 + 0.3, f(1, -1)); g.lineTo(w / 2 + 0.3, f(1, 1)); g.lineTo(-w / 2 - 0.3, f(0, 1)); g.fill(); } if (i % 2) { V.lit(g, c, N * 0.018, 0.9, (p) => { p.moveTo(-w / 2, -N * 0.3); p.quadraticCurveTo(0, -N * 0.46, w / 2, -N * 0.34); }); } }, { size: 140 });
    // fire dragged through the air: ragged along one side
    V.band('tailfire', 8, (g, w, N, c, i) => { const f = (u, k, s) => N * k * (0.1 + 0.09 * Math.sin(((i + u) / 8) * TAU + s) + 0.05 * Math.sin(((i + u) / 8) * TAU * 3 + s * 2)); for (const [k, a, q] of [[1, 0.35, 0], [0.66, 0.55, 0.1], [0.3, 0.9, 0.5]]) { g.fillStyle = V.rgba(V.hot(c, q), a); g.beginPath(); g.moveTo(-w / 2 - 0.3, N * 0.02 + f(0, k, 1)); for (let u = 1; u <= 6; u++) g.lineTo(-w / 2 + (u / 6) * w + 0.3, N * 0.02 + f(u / 6, k, 1)); for (let u = 6; u >= 0; u--) g.lineTo(-w / 2 + (u / 6) * w + (u === 6 ? 0.3 : -0.3), N * 0.02 - f(u / 6, k, 2.6) * 1.7); g.fill(); } for (let k = 0; k < 2; k++) if (A.hash(i * 3.1 + k * 7) > 0.35) V.lit(g, c, N * 0.016, 0.7, (p) => { const y = -N * (0.16 + 0.12 * k); p.moveTo(-w * 0.45, y); p.quadraticCurveTo(0, y - N * 0.07, w * 0.5, y - N * 0.02); }); }, { size: 128 });
    // a scale it has shed: hard, dark, hot along the edge
    V.def('shedscale', (g, c, v, N) => { g.translate(N / 2, N / 2); const p = (k) => { g.beginPath(); g.moveTo(0, -N * 0.42 * k); g.bezierCurveTo(N * 0.42 * k, -N * 0.32 * k, N * 0.38 * k, N * 0.14 * k, 0, N * 0.45 * k); g.bezierCurveTo(-N * 0.38 * k, N * 0.14 * k, -N * 0.42 * k, -N * 0.32 * k, 0, -N * 0.42 * k); }; const q = g.createLinearGradient(-N * 0.35, -N * 0.3, N * 0.35, N * 0.3); q.addColorStop(0, '#a83a22'); q.addColorStop(0.5, '#5a1410'); q.addColorStop(1, '#260808'); g.fillStyle = q; p(1); g.fill(); g.strokeStyle = '#ffb050'; g.lineWidth = N * 0.05; g.stroke(); g.strokeStyle = 'rgba(255,190,110,0.5)'; g.lineWidth = N * 0.02; for (const k of [0.68, 0.38]) { p(k); g.stroke(); } g.beginPath(); g.moveTo(0, -N * 0.36); g.lineTo(0, N * 0.38); g.stroke(); });
    // and the scales lighting up on it
    V.def('scaleglint', (g, c, v, N) => { const m = N / 2, s = N * 0.2; V.lit(g, c, N * 0.022, 1, (p) => { for (const [x, y] of [[0, 0], [-1, -0.55], [1, -0.55], [0, -1.1], [-1, 0.55], [1, 0.55]]) { p.moveTo(m + (x - 0.9) * s * 0.95, m + (y - 0.3) * s); p.quadraticCurveTo(m + (x - 0.8) * s * 0.95, m + (y + 0.5) * s, m + x * s * 0.95, m + (y + 0.8) * s); p.quadraticCurveTo(m + (x + 0.8) * s * 0.95, m + (y + 0.5) * s, m + (x + 0.9) * s * 0.95, m + (y - 0.3) * s); } }); });
    V.def('emberhook', (g, c, v, N) => { g.lineCap = 'round'; for (let k = 0; k < 9; k++) { const a = -2.4 + k * 0.33, b = a + 0.4; g.strokeStyle = V.rgba(V.hot(c, k / 9), 0.25 + 0.75 * (k / 8)); g.lineWidth = N * (0.03 + 0.17 * (k / 8)); g.beginPath(); g.arc(N * 0.5, N * 0.56, N * 0.27, a, b); g.stroke(); } });
    V.def('sootflake', (g, c, v, N) => { const r = K.rng(40 + v * 9), m = N / 2, P = []; for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, d = N * (0.2 + 0.22 * r()); P.push([m + Math.cos(a) * d, m + Math.sin(a) * d]); } g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = V.rgba(c, 1); g.fill(); g.strokeStyle = '#ff7a28'; g.lineWidth = N * 0.05; g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < 4; i++) g.lineTo(P[i][0], P[i][1]); g.stroke(); }, { vars: 3 });
    // the ground, split open by it
    V.def('lavacrack', (g, c, v, N) => { const m = N / 2, r = K.rng(23 + v * 17); g.translate(m, m); const S0 = []; const run = (x, y, a, w, l) => { for (let k = 0; k < l; k++) { const d = m * (0.05 + 0.06 * r()), a2 = a + (r() - 0.5) * 1.1, x2 = x + Math.cos(a2) * d, y2 = y + Math.sin(a2) * d; if (Math.hypot(x2, y2) > m * 0.96) return; S0.push([x, y, x2, y2, w * (1 - (k / l) * 0.8)]); if (w > 0.4 && r() < 0.42) run(x2, y2, a2 + (r() < 0.5 ? -0.8 : 0.8), w * 0.55, 2 + ((r() * 4) | 0)); x = x2; y = y2; } }; for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + r() * 0.5; run(Math.cos(a) * m * 0.2, Math.sin(a) * m * 0.2, a, 0.7 + 0.5 * r(), 8 + ((r() * 7) | 0)); } g.lineCap = 'round'; for (const [k, a, q] of [[0.055, 0.14, 0], [0.026, 0.5, 0], [0.01, 0.95, 0.38]]) { g.strokeStyle = V.rgba(V.hot(c, q), a); for (const [x, y, x2, y2, w] of S0) { g.lineWidth = N * k * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); } } }, { vars: 2, size: 320 });
    V.def('gouge', (g, c, v, N) => { const m = N / 2; for (const [o, l] of [[-0.24, 0.72], [0, 0.95], [0.24, 0.72]]) { const p = (w) => { g.beginPath(); g.moveTo(m + o * N, m - (l * N) / 2); g.quadraticCurveTo(m + o * N + w, m, m + o * N * 0.6, m + (l * N) / 2); g.quadraticCurveTo(m + o * N - w, m, m + o * N, m - (l * N) / 2); g.fill(); }; g.fillStyle = V.rgba(c, 0.5); p(N * 0.13); g.fillStyle = V.rgba(V.hot(c, 0.7), 1); p(N * 0.05); } });
    // air knocked out of the way by a wing
    V.def('wingbeat', (g, c, v, N) => { const m = N / 2; for (let k = 0; k < 6; k++) { const r = m * (0.92 - k * 0.075), a = 0.25 + k * 0.07 * (k & 1 ? -1 : 1); for (let j = 0; j < 18; j++) { const u = j / 17, f = Math.sin(Math.PI * u); g.strokeStyle = V.rgba(V.hot(c, 0.5), f * (0.85 - k * 0.11)); g.lineWidth = N * 0.014 * (0.3 + f); g.beginPath(); g.arc(m, m, r, a + u * 1.7, a + u * 1.7 + 0.12); g.stroke(); } } });
    V.def('nosesmoke', (g, c, v, N) => { const r = K.rng(3 + v * 7), m = N / 2; for (let i = 0; i < 8; i++) { const a = r() * TAU, d = r() * N * 0.2, s = N * (0.12 + 0.12 * r()), x = m + Math.cos(a) * d, y = m + Math.sin(a) * d, q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, V.rgba(c, 0.4)); q.addColorStop(1, V.rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } }, { vars: 3 });
    V.def('roarline', (g, c, v, N) => { const m = N / 2; for (let k = 0; k < 4; k++) for (let j = 0; j < 30; j++) { if (A.hash(j * 2.7 + k * 9.1) < 0.3) continue; const a = (j / 30) * TAU, r = m * (0.95 - k * 0.09 - 0.05 * A.hash(j + k)); g.strokeStyle = V.rgba(V.hot(c, 0.5), 0.9 - k * 0.2); g.lineWidth = N * (0.016 - 0.003 * k); g.beginPath(); g.moveTo(m + Math.cos(a) * r, m + Math.sin(a) * r); g.lineTo(m + Math.cos(a) * (r - m * 0.1), m + Math.sin(a) * (r - m * 0.1)); g.stroke(); } }, { size: 192 });
  }
  const MOUTH = (I, h) => I.st.mouth || [h.x, h.y, h.z + 5], GT = (I, h) => I.st.G || [h.x + 6, h.y + 2, h.z], TAIL = (I, h) => (I.st.sp ? I.st.sp[0].p : [h.x - 2, h.y, h.z]);
  const B = (z) => (I, h) => [h.x, h.y, h.z + z], FIRE = ['#fff0a0', '#ffb030', '#ff5a10', '#a0200a'], EMB = ['#ffd070', '#ff9a30', '#ff5a18'];
  const breathDir = (I, h) => nrm(sub(GT(I, h), MOUTH(I, h)));
  // somewhere along its back; somewhere along the edge of a wing
  const back = (lo, hi) => (I, h) => { const sp = I.st.sp; if (!sp) return [h.x, h.y, h.z + 2]; const s = sp[Math.floor((lo + Math.random() * (hi - lo)) * (sp.length - 1))]; return add(s.p, s.D, s.r * 0.9); };
  const wing = (I, h) => { const W = I.st.wing; if (!W) return [h.x, h.y - 2, h.z + 7]; const F = W[Math.random() < 0.5 ? -1 : 1], f = Math.floor(Math.random() * F.length); return F[f][Math.random() < 0.6 ? NSEG : 1 + Math.floor(Math.random() * NSEG)]; }, tipOf = (s, f) => (I, h) => (I.st.wing && I.st.wing[s] ? I.st.wing[s][f][NSEG] : [h.x + s * 4, h.y - 2, h.z + 8]);
  const dsVfx = () => [
    { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => solid(ctx, I, h, pass === 'solidFront') },
    { on: 1, kind: 'draw', draw: (ctx, I, h, pass) => glowPass(ctx, I, h, pass === 'front') },
    { lo: 1, kind: 'glow', side: -1, at: B(5.5), r: 6.2, color: '#d02a08', alpha: 0.36, pulse: [0.1, 2.1] },
    // it is on fire: all along its back, off the edges of its wings, and at the end of its tail
    { on: 1, at: back(0.05, 0.5), rate: 20, prewarm: 1, life: [0.45, 0.8], speed: [1.2, 2.4], dir: 'up', spread: 0.22, tex: 'manefire', size: [0.42, 0.88, 0.48], sj: [0.6, 1.35], alpha: [0, 0.95, 0], pick: ['#ff7a18', '#ff4a0c', '#e03008'], rot: [-0.25, 0.25] },
    { on: 1, at: back(0.72, 0.95), rate: 19, prewarm: 1, life: [0.45, 0.8], speed: [1.6, 2.8], dir: 'up', spread: 0.25, tex: 'manefire', size: [0.5, 1.02, 0.5], sj: [0.7, 1.35], alpha: [0, 1, 0], pick: ['#ff9a28', '#ff6a14', '#ff4a0c'], rot: [-0.3, 0.3] },
    { on: 1, at: wing, rate: 30, prewarm: 1, life: [0.5, 0.9], speed: [1.2, 2.6], dir: 'up', spread: 0.25, tex: 'manefire', size: [0.36, 0.84, 0.36], sj: [0.6, 1.45], alpha: [0, 0.95, 0], pick: ['#ff7a18', '#ff4a0c', '#d82808'], rot: [-0.3, 0.3] },
    { on: 1, at: TAIL, shape: { k: 'sphere', r: 0.3 }, rate: 12, life: [0.4, 0.7], speed: [1.4, 2.6], dir: 'up', spread: 0.3, tex: 'manefire', size: [0.35, 0.8, 0.35], alpha: [0, 0.85, 0], pick: ['#ff8a20', '#ff5a10'], rot: [-0.3, 0.3] },
    { kind: 'trail', ribbon: 1, tex: 'tailfire', tile: 7, at: TAIL, time: 1.1, width: [0.6, 1.5, 0.7], color: ['#ff9a30', '#ff5a10', '#a01c08'], alpha: [1, 0.8, 0], when: (I) => I.st.mv },
    ...[-1, 1].map((s) => ({ kind: 'trail', ribbon: 1, tex: 'tailfire', tile: 8, at: tipOf(s, 2), time: 1, width: [0.4, 1.4, 1], color: ['#ff9030', '#ff500e', '#80140a'], alpha: [1, 0.75, 0], when: (I) => Math.max(I.st.mv, I.st.rear) })),
    // scales: lighting up on it, and coming off it
    { on: 1, at: back(0.1, 0.8), rate: 13, prewarm: 1, life: [0.5, 0.9], speed: 0.1, dir: 'up', tex: 'scaleglint', size: [0.55, 0.75, 0.8], alpha: [0, 0.95, 0], pick: EMB },
    { solid: 1, add: 0, local: 1, at: B(1), shape: { k: 'cyl', r: 5, r0: 2.6, h: 7, fy: 0.86 }, rate: 8, prewarm: 4, life: [2.6, 3.8], speed: [0.3, 0.9], dir: 'up', orbit: 0.65, tex: 'shedscale', size: [0.12, 0.36, 0.36, 0.12], sj: [0.6, 1.4], alpha: [0, 1, 1, 0], color: ['#ffffff'], rot: [0, TAU], spin: [-2, 2] },
    { solid: 1, add: 0, at: wing, rate: 4, prewarm: 2, life: [1.6, 2.2], speed: [0.2, 0.6], dir: 'down', spread: 0.6, acc: [0, 0, -1.6], tex: 'shedscale', size: [0.14, 0.26, 0.24], sj: [0.7, 1.3], alpha: [0, 1, 1, 0], color: ['#ffffff'], rot: [0, TAU], spin: [-4, 4] },
    // what burns off
    { local: 1, at: B(0.3), shape: { k: 'cyl', r: 5, r0: 1.2, h: 6 }, rate: 34, prewarm: 3, life: [1.3, 2.4], speed: [0.8, 2.2], dir: 'up', spread: 0.2, orbit: 0.8, tex: 'emberhook', size: [0.05, 0.16, 0.05], sj: [0.6, 1.6], alpha: [0, 1, 1, 0], pick: EMB, rot: [0, TAU], spin: [-4, 4], twinkle: 5 },
    { solid: 1, add: 0, local: 1, at: B(7.5), shape: { k: 'cyl', r: 5, r0: 1, h: 3 }, rate: 8, prewarm: 4, life: [3, 4], speed: [0.9, 1.6], dir: 'down', spread: 0.5, orbit: 0.2, tex: 'sootflake', size: [0.05, 0.13, 0.13, 0.06], sj: [0.6, 1.5], alpha: [0, 1, 1, 0], pick: ['#241614', '#382420'], rot: [0, TAU], spin: [-2, 2] },
    { lo: 1, at: MOUTH, shape: { k: 'sphere', r: 0.1 }, rate: 5, prewarm: 1, life: [1.2, 1.9], speed: [0.6, 1.1], dir: 'up', spread: 0.3, tex: 'nosesmoke', size: [0.2, 0.7, 1.1], alpha: [0, 0.5, 0], pick: ['#d06a38', '#a04a28'] },
    // its wings beat, and the air goes
    ...[-1, 1].map((s) => ({ lo: 2, local: 1, side: -1, at: (I, h) => [h.x + s * 2.4, h.y - 1.6, h.z + 7.5], rate: 0.9, prewarm: 1, life: [0.9, 1.2], tex: 'wingbeat', size: [1.2, 3, 4], alpha: [0, 0.6, 0], pick: ['#ffb870', '#ff8a40'], rot: s > 0 ? [-1.2, -0.7] : [1.9, 2.4] })),
    // the breath
    { on: 1, side: 1, kind: 'beam', tex: 'breathfire', tile: 5, scroll: 9, seg: 12, from: MOUTH, to: GT, width: [0.4, 2, 3.8], color: ['#ff9a30', '#ff5a10', '#b0200a'], alpha: [0.95, 0.75, 0.15], when: (I) => I.st.fire },
    { on: 1, side: 1, at: MOUTH, shape: { k: 'sphere', r: 0.15 }, rate: 44, life: [0.45, 0.75], speed: [8, 12], dir: breathDir, spread: 0.16, drag: 0.4, tex: 'manefire', size: [0.3, 1, 1.7], alpha: [0, 0.8, 0.5, 0], color: ['#ff9a30', '#ff5a10', '#c0280a'], rot: [0, TAU], spin: [-3, 3], when: (I) => I.st.fire },
    { at: GT, shape: { k: 'disk', r: 2 }, rate: 26, life: [0.5, 1], speed: [2, 4.5], dir: 'up', spread: 0.4, tex: 'manefire', size: [0.6, 1.5, 0.5], alpha: [0, 0.75, 0], pick: ['#ff7a18', '#ff4a0c', '#d02a08'], rot: [-0.4, 0.4], when: (I) => I.st.fire },
    { lo: 2, at: MOUTH, rate: 5, life: [0.6, 0.8], tex: 'roarline', size: [0.5, 2.6, 4.2], alpha: [0.9, 0.7, 0], pick: ['#ffd890', '#ffa040'], rot: [0, TAU], when: (I) => (I.st.ph === 'rise' ? 1 : 0) },
    { at: GT, flat: [0, 0], rate: 3, life: [0.9, 1.2], tex: 'roarline', size: [0.6, 3, 4], alpha: [0.8, 0.5, 0], pick: ['#ffd070', '#ff6a1a'], rot: [0, TAU], when: (I) => I.st.fire },
    // the ground under it
    { lo: 2, local: 1, at: B(0.05), flat: [0, 0], rate: 0.34, prewarm: 6, life: [3.8, 4.6], tex: 'lavacrack', size: [4.6, 4.7, 4.75], alpha: [0, 0.8, 0.8, 0], pick: ['#ff4a0a', '#f03806'], rot: [0, TAU] },
    { local: 1, at: B(0.05), shape: { k: 'ring', r: 4.2, r0: 2.4 }, rate: 18, prewarm: 1, life: [0.5, 0.9], speed: [0.8, 1.8], dir: 'up', tex: 'manefire', size: [0.2, 0.5, 0.2], sj: [0.6, 1.4], alpha: [0, 0.85, 0], pick: ['#ff6a14', '#f03c08'], rot: [-0.25, 0.25] },
    // you: the fist it has given you, and where you have trodden
    { at: (I, h) => K.hand(h, -1), shape: { k: 'sphere', r: 0.16 }, rate: 16, life: [0.35, 0.6], speed: [1.2, 2.2], dir: 'up', spread: 0.25, tex: 'manefire', size: [0.3, 0.62, 0.2], alpha: [0, 1, 0], pick: ['#ff9a2a', '#ff6a14', '#ff4a0c'], rot: [-0.3, 0.3] },
    { at: B(3), shape: { k: 'body' }, rate: 12, life: [0.7, 1.2], speed: [0.8, 1.8], dir: 'up', spread: 0.3, tex: 'emberhook', size: [0.05, 0.15, 0.03], alpha: [0, 1, 0], pick: EMB, rot: [0, TAU], spin: [-3, 3] },
    { at: B(0.05), flat: [0, 0], shape: { k: 'disk', r: 0.9 }, rate: 7, life: [1.6, 2.2], tex: 'gouge', size: [0.55, 0.7, 0.72], alpha: [0, 1, 0.7, 0], pick: ['#ff7a20', '#ff5010'], rot: [1.2, 1.9], when: (I) => I.st.mv },
  ];
  const sig = {
    vfx: dsVfx,
    soft: 1,
    reach: (I) => ({ rx: I.st.rear > 0.02 ? 11 : 8, up: 19, dn: 6.5, mv: 5 }),
    plateZ: 15.4,
    clearSolid: 0.85,
    occlude(ctx, I) { outline(ctx, I.st); },
    view: { k: 0.52, y: -4.6 },
    init(I, st) { st.ph = 'idle'; st.pt = 0; st.next = 3.2; st.jaw = 0.05; st.fire = 0; st.rear = 0; st.mv = 0; st.sx = st.side = 1; st.sp = st.wing = st.L = st.cut = null; },
    tint() { return { c: [70, 30, 24], k: 0.45, e: 0.06 }; },
    light(I) { return { r: 11 + I.st.fire * 7, c: '#ff7a34', f: 0.7 + I.st.fire * 0.2, g: 0.42 }; },
    // as it rears you thrust the fist up with it and look up at the fire
    pose(I) {
      const b = I.st.rear || 0;
      if (b < 0.01) return {};
      const cur = (I.mant && I.mant.cur) || {}, m = (k, v) => (cur[k] || 0) * (1 - b) + v * b;
      return { armL: m('armL', 3.08), armLside: m('armLside', -0.05), look: m('look', 0.6), lean: m('lean', -0.14) };
    },
    update(I, dt, h) {
      const st = I.st, t = I.t;
      // it turns its head to the side you are facing; straight on or straight off, it stays as it was
      const cx = Math.cos(h.yaw === undefined ? Math.PI / 2 : h.yaw); if (Math.abs(cx) > 0.35 && st.rear < 0.05) st.side = cx > 0 ? 1 : -1;
      st.sx += (st.side - st.sx) * Math.min(1, dt * 4);
      st.mv += (((h.moving || 0) > 0.12 ? 1 : 0) - st.mv) * Math.min(1, dt * 5);
      // rest → rear up → breathe → settle
      st.pt += dt;
      if (st.ph === 'idle' && st.pt > st.next) { st.ph = 'rise'; st.pt = 0; }
      else if (st.ph === 'rise' && st.pt > 0.9) { st.ph = 'breathe'; st.pt = 0; }
      else if (st.ph === 'breathe' && st.pt > 2.1) { st.ph = 'settle'; st.pt = 0; }
      else if (st.ph === 'settle' && st.pt > 0.9) { st.ph = 'idle'; st.pt = 0; st.next = 7 + Math.random() * 3; }
      const rT = st.ph === 'rise' ? K.ease(st.pt / 0.9) : st.ph === 'breathe' ? 1 : st.ph === 'settle' ? 1 - K.ease(st.pt / 0.9) : 0;
      st.rear = rT;
      const jT = st.ph === 'rise' ? 0.15 * rT : st.ph === 'breathe' ? 0.62 : st.ph === 'settle' ? 0.6 * (1 - K.ease(st.pt / 0.5)) : 0.04 + 0.04 * Math.sin(t * 0.9);
      st.jaw += (jT - st.jaw) * Math.min(1, dt * 12);
      st.fire += ((st.ph === 'breathe' ? 1 : 0) - st.fire) * Math.min(1, dt * 6);
      build(I, h);
      const H = st.H, mouth = hp(H, 1.2, 0, -0.14);
      st.mouth = mouth;
      st.scorch = st.ph === 'breathe' ? Math.min(1, (st.scorch || 0) + dt * 1.4) : Math.max(0, (st.scorch || 0) - dt * 0.35);
      st.L = [pieces(I, h, false), pieces(I, h, true)]; st.cut = shadow(st.L);
    },
    ground(ctx, I, h) {
      const st = I.st, dk = dkn(h);
      ctx.save(); K.ground(ctx, h.x, h.y, h.z);
      const g = ctx.createRadialGradient(0, 0, 0.4, 0, 0, 4.8);
      g.addColorStop(0, `rgba(24,6,4,${0.5 + 0.12 * dk})`); g.addColorStop(0.6, `rgba(24,6,4,${0.32 + 0.12 * dk})`); g.addColorStop(1, 'rgba(24,6,4,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4.8, 0, TAU); ctx.fill();
      ctx.restore();
      if (st.scorch > 0.01 && st.G) {
        const G = st.G, sc = st.scorch, gy = BY(G[1], G[2]);
        ctx.save();
        ctx.fillStyle = A.rgb('#140402', 0.4 * sc);
        ctx.beginPath(); ctx.ellipse(G[0], gy, 1.9, 1.9 * S, 0, 0, TAU); ctx.fill();
        K.add(ctx);
        K.glow(ctx, '#ff5a14', G[0], gy, 2.6, 0.35 * sc + st.fire * 0.25);
        
        K.norm(ctx);
        ctx.restore();
      }
    },
    back() {}, front() {},
    post(ctx, I, h) {
      const st = I.st, H = st.H;
      if (!H) return;
      K.add(ctx);
      for (const s of [-1, 1]) {
        const side = dot(s > 0 ? H.hl : [-H.hl[0], -H.hl[1], -H.hl[2]], VW);
        if (side < 0.05) continue;
        const e = scr(hp(H, 0.24, s * 0.37, 0.1));
        K.glow(ctx, '#ffc030', e[0], e[1], 0.5, 0.8 * Math.min(1, side * 2));
      }
      const m = scr(st.mouth);
      K.glow(ctx, '#ff7a1a', m[0], m[1], 0.8 + st.fire * 1.1, 0.22 + st.jaw * 0.8 + st.rear * 0.2);
      K.norm(ctx);
    },
  };
  A.FX.SIG.dragonsoul = sig;
})();
