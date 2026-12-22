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
    top: [58, 12, 12], flank: [112, 22, 16], belly: [186, 104, 46], spine: [46, 10, 10], horn: [206, 180, 140], bone: [40, 10, 8],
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
  // the coil, as (angle round you in degrees, distance out, height as a share of your shoulder height)
  const COIL = [
    [150, 2.75, 0.03], [196, 2.6, 0.04], [248, 2.4, 0.06], [298, 2.25, 0.09], [348, 2.2, 0.13], [398, 2.05, 0.2],
    [450, 1.8, 0.31], [502, 1.95, 0.44], [556, 2.3, 0.6], [612, 1.85, 0.78], [662, 1.55, 0.92], [688, 1.6, 1.02],
  ];
  const WING_CP = 10; // the wings sit on the coil where it passes behind your back
  const radAt = (u) => 1.25 * (u < 0.22 ? 0.05 + 0.3 * K.ease(u / 0.22) : u < 0.8 ? 0.35 + 0.07 * Math.sin((Math.PI * (u - 0.22)) / 0.58) : A.lerp(0.35, 0.26, (u - 0.8) / 0.2));
  const HS = 1.6;
  function build(I, h) {
    const st = I.st, t = I.t, q = I.q < 0.7, rear = st.rear;
    const yw = st.yw, fx = Math.cos(yw), fy = Math.sin(yw), rx = Math.sin(yw), ry = -Math.cos(yw);
    const ex = [rx, ry, 0], ef = [fx, fy, 0], up = [0, 0, 1];
    const shW = K.shoulder(h, 1), zs = Math.max(2, shW[2] - h.z), lift = (K.chest(h, 0, 0)[2] - h.z) - zs * 0.8;
    const W = (lr, lf, lz) => [h.x + rx * lr + fx * lf, h.y + ry * lr + fy * lf, h.z + lz];
    const P = [];
    for (let i = 0; i < COIL.length; i++) {
      const [ad, R, zf] = COIL[i], a = (ad * Math.PI) / 180, br = 1 + 0.03 * Math.sin(t * 1.3 + i * 0.8);
      P.push(W(Math.cos(a) * R * 1.08 * br, Math.sin(a) * R * 0.86 * br, zf * zs + Math.max(0, lift) * Math.min(1, zf * 1.5) + 0.04 * Math.sin(t * 1.7 + i)));
    }
    // the head: resting on your right shoulder, or reared up over you
    const sh = shW, look = 0.16 * Math.sin(t * 0.5) + 0.08 * Math.sin(t * 1.3);
    const rest = add(add(add(sh, ex, 0.1), ef, 0.6), up, 2.5 + 0.06 * Math.sin(t * 1.1));
    const high = add(add(add(sh, ex, 0.4), ef, 0.3), up, 3.3);
    const Hp = [A.lerp(rest[0], high[0], rear), A.lerp(rest[1], high[1], rear), A.lerp(rest[2], high[2], rear)];
    let hf = nrm(add(add(ef, ex, 2.2), up, -0.25));
    hf = nrm(rot(hf, up, look * (1 - rear)));
    // the fire lands on the ground well out to your right and ahead; reared up, the head aims at it
    const G = W(6.4, 2.6, 0);
    st.G = G;
    const aim = nrm(sub(G, Hp));
    hf = nrm([A.lerp(hf[0], aim[0], rear), A.lerp(hf[1], aim[1], rear), A.lerp(hf[2], aim[2] * 0.85, rear)]);
    const hl = nrm(crs(up, hf)), hu = crs(hf, hl);
    // the neck comes up behind your shoulder and over it
    const n1 = add(add(add(sh, ex, -0.05), ef, -0.8 + 0.3 * rear), up, 0.7 + 0.9 * rear);
    const n2 = add(add(add(sh, ex, 0.12), ef, -0.2), up, 1.7 + 1.1 * rear);
    P.push(n1, n2, add(Hp, hf, -0.62 * HS));
    const NS = q ? 40 : 64, Q = K.cr(P, NS), sp = [];
    for (let i = 0; i < NS; i++) {
      const p = Q[i], a = Q[Math.max(0, i - 1)], b = Q[Math.min(NS - 1, i + 1)], T = nrm(sub(b, a)), u = i / (NS - 1);
      // its back faces out, away from you; up the neck it turns to face the sky
      const out = nrm([p[0] - h.x, p[1] - h.y, 0]), k = K.ease((u - 0.82) / 0.14), ref = nrm([A.lerp(out[0], 0, k), A.lerp(out[1], 0, k), A.lerp(out[2], 1, k)]);
      const D = nrm(sub(ref, [T[0] * dot(ref, T), T[1] * dot(ref, T), T[2] * dot(ref, T)])), B = crs(T, D);
      sp.push({ p, T, D, B, r: radAt(u), u });
    }
    st.sp = sp; st.H = { Hp, hf, hl, hu }; st.ex = ex; st.ef = ef;
    st.wi = Math.round((WING_CP / (P.length - 1)) * (NS - 1));
  }

  // ---------------- the body: faceted rings, dorsal spines, a flame at the tail ----------------
  function bodyItems(I, h, front, L) {
    const st = I.st, sp = st.sp, M = I.q < 0.7 ? 6 : 8, n = sp.length;
    const ring = (s) => { const R = []; for (let k = 0; k < M; k++) { const a = (k / M) * TAU + Math.PI / M; R.push(add(add(s.p, s.D, Math.cos(a) * s.r * 0.92), s.B, Math.sin(a) * s.r)); } return R; };
    let prev = ring(sp[0]);
    for (let i = 0; i < n - 1; i++) {
      const a = sp[i], b = sp[i + 1], next = ring(b);
      if (((a.p[1] + b.p[1]) / 2 > h.y) === front) {
        const F = [], d = (dep(a.p) + dep(b.p)) / 2;
        for (let k = 0; k < M; k++) {
          const k2 = (k + 1) % M, am = ((k + 0.5) / M) * TAU + Math.PI / M, ca = Math.cos(am);
          const col = ca < -0.55 ? 'belly' : ca > 0.62 ? 'top' : 'flank';
          face(F, [prev[k], prev[k2], next[k2], next[k]], col, false, d, 0.84);
        }
        // a spine on its back, every few rings
        const mane = a.u > 0.74 && a.u < 0.97;
        if ((mane && i % 2 === 0) || (i % 3 === 1 && a.u > 0.1 && a.u <= 0.74)) {
          const r = a.r, hgt = mane ? 0.5 + r * 0.6 : 0.26 + r * 0.3;
          const base0 = add(add(a.p, a.D, r * 0.85), a.T, -0.14), base1 = add(add(a.p, a.D, r * 0.85), a.T, 0.14), tip = add(add(a.p, a.D, r + hgt), a.T, -0.22);
          face(F, [base0, base1, tip], mane ? 'mane' : 'spine', true, d + 0.001);
        }
        // the dark between the scales: a band under the faces, as wide as the body
        const sa = scr(a.p), sb = scr(b.p);
        let tx = sb[0] - sa[0], ty = sb[1] - sa[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        const ra = a.r * 0.97, rb = b.r * 0.97;
        const hk = A.clamp(0.45 + 0.4 * Math.sin(I.t * 2.4 - i * 0.22) + st.fire * 0.35, 0, 1);
        L.push({ d: d - 0.0005, q: [sa[0] - ty * ra - tx * 0.04, sa[1] + tx * ra - ty * 0.04, sb[0] - ty * rb + tx * 0.04, sb[1] + tx * rb + ty * 0.04, sb[0] + ty * rb + tx * 0.04, sb[1] - tx * rb + ty * 0.04, sa[0] + ty * ra - tx * 0.04, sa[1] - tx * ra - ty * 0.04], f: A.rgb(A.mix(GAPC, HOT, hk)), grp: F });
      }
      prev = next;
    }
  }

  // ---------------- wings ----------------
  // Raised and half folded behind the back: the arm climbs to a high wrist, the leading finger curls over
  // at the top like a hook, and the skin hangs down between curved fingers to scalloped edges. Each finger
  // is a curve (wrist, bend, tip) given as (out, up, back) from the shoulder.
  const WS = 1.45;
  const WE = [0.7, 1.2, 0.5], WW = [1.1, 3.0, 0.9], WT0 = [0.25, -1.3, 0.5];
  const FING = [
    [[2.0, 3.95, 1.0], [2.65, 2.75, 1.15]], // the hook along the top
    [[2.6, 2.4, 1.5], [3.3, 0.9, 2.0]],
    [[2.4, 1.1, 1.9], [2.9, -0.7, 2.3]],
    [[1.6, 0.3, 1.9], [1.9, -1.7, 2.0]],
  ];
  const NSEG = 4;
  function wingItems(I, h, front, L) {
    const st = I.st, t = I.t, w = st.sp[st.wi], ex = st.ex, ef = st.ef, up = [0, 0, 1], bk = [-ef[0], -ef[1], 0], rear = st.rear;
    // folded wings breathe a little; when it rears to breathe fire they swing open to the sides and beat
    const op = 0.18 + 0.06 * Math.sin(t * 1.9) + rear * (0.55 + 0.14 * Math.sin(t * 5.2));
    const sideK = Math.abs(ef[0]), bkK = 1 - 0.45 * rear * (1 - sideK), co = Math.cos(op), so = Math.sin(op);
    for (const s of [-1, 1]) {
      const oD = [ex[0] * s, ex[1] * s, 0], root = add(add(w.p, w.D, w.r * 0.5), ex, 0.32 * s);
      const O2 = add(oD.map((v) => v * co), up, -so), U2 = add(up.map((v) => v * co), oD, so);
      // side-on, the wings sweep further back toward the tail so you see them broad, the way a dragon in profile does
      const oK = WS * (1 - 0.25 * sideK), bK = WS * bkK * (1 + 0.9 * sideK);
      const raw = (q) => add(add(O2.map((v) => v * q[0] * oK), U2, q[1] * WS), bk, q[2] * bK);
      // a wing that would reach up past the title line (when it points away up the screen) folds narrower:
      // its sideways and backward reach shrink, its height stays
      const lim = 5.3 + (root[1] - h.y) * S;
      let fw = 1;
      for (const q of [WW, FING[0][0], FING[0][1], FING[1][0], FING[1][1]]) {
        const v = raw(q), hz = v[2] * C, hy = -v[1] * S;
        if (hz + hy > lim && hy > 0.01) fw = Math.min(fw, (lim - hz) / hy);
      }
      fw = A.clamp(fw, 0.3, 1);
      const at = (q) => { const v = raw(q); return [root[0] + v[0] * fw, root[1] + v[1] * fw, root[2] + v[2]]; };
      const E = at(WE), Wr = at(WW), T0 = at(WT0);
      // each finger sampled along its curve, wrist first
      const F = FING.map(([c, tp]) => {
        const C = at(c), T = at(tp), out = [Wr];
        for (let k = 1; k <= NSEG; k++) { const u = k / NSEG, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u; out.push([Wr[0] * a + C[0] * b + T[0] * d, Wr[1] * a + C[1] * b + T[1] * d, Wr[2] * a + C[2] * b + T[2] * d]); }
        return out;
      });
      if (!st.wing) st.wing = {}; st.wing[s] = F;
      const cy = (root[1] + Wr[1]) / 2;
      if ((cy > h.y) !== front) continue;
      const skin = (pts, sag) => {
        const n = nrm(crs(sub(pts[2], pts[0]), sub(pts[pts.length - 1], pts[1]))).map((v) => v * s), vd = dot(n, VW), lam = Math.max(0, dot(n, LIT) * (vd >= 0 ? 1 : -1));
        const col = A.mul(vd >= 0 ? PAL.memA : PAL.memB, 0.5 + 0.65 * lam);
        const c = [0, 0, 0]; for (const q of pts) { c[0] += q[0] / pts.length; c[1] += q[1] / pts.length; c[2] += q[2] / pts.length; }
        L.push({ d: dep(c), mem: pts.map(scr), sag, wr: scr(Wr), f: A.rgb(col, 0.95) });
      };
      // the skin between two fingers, in strips so the curl catches the light; the last strip's edge sags inward
      for (let f = 0; f < F.length - 1; f++) {
        const a = F[f], b = F[f + 1];
        skin([Wr, a[1], b[1]], false);
        for (let k = 1; k < NSEG; k++) skin([a[k], a[k + 1], b[k + 1], b[k]], k === NSEG - 1);
      }
      // the inner skin from the arm down to the back
      const F4 = F[F.length - 1];
      skin([root, E, Wr, F4[1], F4[2], F4[3], F4[4], T0], false);
      // the bones over the skin
      const bone = (a, b, wd) => L.push({ d: Math.max(dep(a), dep(b)) + 0.002, ln: [scr(a), scr(b)], wd });
      bone(root, E, 0.27); bone(E, Wr, 0.2);
      for (const f of F) { let dm = -1e9; for (const q of f) dm = Math.max(dm, dep(q)); L.push({ d: dm + 0.002, pl: f.map(scr), wd: f === F[0] ? 0.14 : 0.1 }); }
      // the hot rim along the hooked top and at the finger tips
      L.push({ d: dep(F[0][NSEG]) + 0.004, rim: F.map((f) => f.map(scr)) });
      L.push({ d: dep(Wr) + 0.003, claw: scr(Wr), cl2: scr(add(Wr, up, 0.36)) });
    }
  }

  // ---------------- the head ----------------
  // cross-sections of the skull and snout (x forward, half width, top, bottom) and of the jaw
  const SKULL = [[-0.5, 0.26, 0.22, -0.16], [-0.15, 0.36, 0.34, -0.18], [0.3, 0.29, 0.26, -0.15], [0.78, 0.22, 0.15, -0.11], [1.2, 0.16, 0.08, -0.08]];
  const JAW = [[-0.3, 0.3, -0.17, -0.34], [0.4, 0.22, -0.13, -0.27], [1.12, 0.14, -0.09, -0.16]];
  const HORN = [[-0.32, 0.2, 0.3, 0.11], [-0.72, 0.3, 0.53, 0.085], [-1.1, 0.34, 0.6, 0.055], [-1.42, 0.3, 0.82, 0]];
  const FRILL = [[-0.85, 0.56, 0.05], [-0.74, 0.5, -0.27], [-0.6, 0.42, 0.28]];
  function headItems(I, h, L) {
    const st = I.st, H = st.H, ja = st.jaw;
    const Wp = (x, y, z) => add(add(add(H.Hp, H.hf, x * HS), H.hl, y * HS), H.hu, z * HS);
    const F = [];
    const sec = (x, w, tp, bt) => { const md = (tp + bt) / 2 + 0.04; return [Wp(x, w * 0.55, tp), Wp(x, -w * 0.55, tp), Wp(x, -w, md), Wp(x, -w * 0.85, bt), Wp(x, w * 0.85, bt), Wp(x, w, md)]; };
    const SK = SKULL.map((s) => sec(s[0], s[1], s[2], s[3]));
    for (let i = 0; i < SK.length - 1; i++) {
      const a = SK[i], b = SK[i + 1];
      for (let k = 0; k < 6; k++) { const k2 = (k + 1) % 6; face(F, [a[k], b[k], b[k2], a[k2]], k === 3 ? 'mouth' : k === 0 ? 'top' : 'flank', false, undefined, 0, true); }
    }
    face(F, SK[0].slice().reverse(), 'top', false, undefined, 0, true); face(F, SK[SK.length - 1], 'flank', false, undefined, 0, true);
    // the jaw swings down from a hinge under the ear
    const hx = -0.25, hz = -0.17, cj = Math.cos(ja), sj = Math.sin(ja);
    const Jp = (x, y, z) => Wp(hx + (x - hx) * cj + (z - hz) * sj, y, hz + (z - hz) * cj - (x - hx) * sj);
    const JS = JAW.map(([x, w, tp, bt]) => [Jp(x, w, tp), Jp(x, -w, tp), Jp(x, -w * 0.8, bt), Jp(x, w * 0.8, bt)]);
    for (let i = 0; i < JS.length - 1; i++) {
      const a = JS[i], b = JS[i + 1];
      for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; face(F, [a[k], b[k], b[k2], a[k2]], k === 0 ? 'mouth' : k === 2 ? 'belly' : 'flank', false, undefined, 0, true); }
    }
    face(F, JS[0].slice().reverse(), 'flank', false, undefined, 0, true); face(F, JS[JS.length - 1], 'flank', false, undefined, 0, true);
    // teeth, when it opens up
    if (ja > 0.06) {
      for (let k = 0; k < 4; k++) {
        const x = 0.42 + k * 0.24, w = A.lerp(0.25, 0.14, (x - 0.3) / 0.9) * 0.85, bt = A.lerp(-0.15, -0.08, (x - 0.3) / 0.9);
        for (const s of [-1, 1]) {
          face(F, [Wp(x - 0.05, s * w, bt), Wp(x + 0.05, s * w, bt), Wp(x, s * w * 0.92, bt - 0.11)], 'tooth', true);
          const jx = x - 0.08, jw = A.lerp(0.22, 0.14, (jx + 0.3) / 1.4), jt = A.lerp(-0.13, -0.09, (jx + 0.3) / 1.4);
          face(F, [Jp(jx - 0.05, s * jw, jt), Jp(jx + 0.05, s * jw, jt), Jp(jx, s * jw * 0.92, jt + 0.1)], 'tooth', true);
        }
      }
    }
    // horns sweeping back, and frills of spikes behind the jaw
    for (const s of [-1, 1]) {
      const R = HORN.map(([x, y, z, r]) => ({ c: Wp(x, s * y, z), r: r * HS }));
      for (let i = 0; i < R.length - 1; i++) {
        const tri = (c, r, T) => { const a = nrm(crs(T, H.hu)), b = crs(a, T); return [0, 1, 2].map((k) => add(add(c, a, Math.cos(k * 2.094) * r), b, Math.sin(k * 2.094) * r)); };
        const T = nrm(sub(R[i + 1].c, R[i].c)), ra = tri(R[i].c, R[i].r, T), rb = tri(R[i + 1].c, Math.max(0.004, R[i + 1].r), T);
        for (let k = 0; k < 3; k++) { const k2 = (k + 1) % 3; face(F, [ra[k], rb[k], rb[k2], ra[k2]], 'horn', false, undefined, 0, true); }
      }
      const base = Wp(-0.3, s * 0.33, -0.06);
      for (const [x, y, z] of FRILL) face(F, [add(base, H.hu, 0.1 * HS), add(base, H.hu, -0.1 * HS), Wp(x, s * y, z)], 'spine', true);
      // the eye, a burning slit on the side of the head
      face(F, [Wp(0.18, s * 0.31, 0.1), Wp(0.4, s * 0.265, 0.15), Wp(0.3, s * 0.29, 0.2)], 'eye', false);
    }
    F.sort((a, b) => a.d - b.d);
    L.push({ d: dep(H.Hp), grp: F, head: 1 });
  }

  function pieces(I, h, front) {
    const st = I.st, L = [];
    if (!st.sp) return L;
    bodyItems(I, h, front, L);
    wingItems(I, h, front, L);
    if ((st.H.Hp[1] > h.y) === front) headItems(I, h, L);
    return L.sort((a, b) => a.d - b.d);
  }
  // nothing but its outline, so that light behind it stays behind it
  function outline(ctx, L) {
    const poly = (q) => { ctx.beginPath(); ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); ctx.fill(); };
    ctx.fillStyle = ctx.strokeStyle = '#000'; ctx.lineCap = 'round';
    for (const it of L) {
      if (it.grp) { if (it.head) for (const f of it.grp) poly(f.q); else poly(it.q); }
      else if (it.mem) { const p = it.mem; ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fill(); }
      else if (it.ln || it.pl) { const p = it.ln || it.pl; ctx.lineWidth = it.wd; ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke(); }
    }
    ctx.lineCap = 'butt';
  }
  function solid(ctx, I, h, front) {
    const L = I.st.L && I.st.L[front ? 1 : 0];
    if (!L) return;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const it of L) {
      if (it.grp) {
        if (!it.head) { const q = it.q; ctx.beginPath(); ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); ctx.fillStyle = it.f; ctx.fill(); }
        drawFaces(ctx, it.grp);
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
        const [a, b] = [it.claw, it.cl2]; ctx.fillStyle = '#f0dcb4'; ctx.beginPath(); ctx.moveTo(a[0] - 0.07, a[1]); ctx.quadraticCurveTo(b[0] + 0.12, (a[1] + b[1]) / 2, b[0] - 0.1, b[1]); ctx.lineTo(a[0] + 0.07, a[1]); ctx.closePath(); ctx.fill();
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
    for (let i = 5; i < sp.length - 3; i += q ? 4 : 2) {
      const s = sp[i]; if ((s.p[1] > h.y) !== front) continue;
      const w = Math.pow(0.5 + 0.5 * Math.sin(t * 2.2 - i * 0.2), 2) * 0.75 + 0.2 + st.fire * 0.3; ctx.beginPath(); let on = 0;
      for (let k = 0; k <= 10; k++) { const a = (k / 10) * TAU, n = add(s.D.map((v) => v * Math.cos(a)), s.B, Math.sin(a)); if (dot(n, VW) < 0.08) { on = 0; continue; } const p = scr(add(s.p, n, s.r * 0.95)); on ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); on = 1; }
      ctx.strokeStyle = A.rgb('#ff4a10', 0.4 * w); ctx.lineWidth = 0.16; ctx.stroke(); ctx.strokeStyle = A.rgb('#ffc060', 0.75 * w); ctx.lineWidth = 0.045; ctx.stroke();
    }
    if (st.wing) for (const s of [-1, 1]) {
      const F = st.wing[s]; if (!F || (F[0][0][1] > h.y) !== front) continue;
      const P = F.map((f) => f.map(scr)), n = P.length - 1, e = P[0].length - 1, b = 0.5 + 0.5 * Math.sin(t * 1.9 + s);
      const c = P[0][0], g = ctx.createRadialGradient(c[0], c[1], 0.3, c[0], c[1], 5); g.addColorStop(0, A.rgb('#ff5a14', 0.05)); g.addColorStop(1, A.rgb('#ff7a20', 0.34 + 0.12 * b + st.fire * 0.2)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(c[0], c[1]); for (let k = 1; k <= e; k++) ctx.lineTo(P[0][k][0], P[0][k][1]); for (let f = 1; f <= n; f++) { const a0 = P[f - 1][e], b0 = P[f][e]; ctx.quadraticCurveTo(A.lerp((a0[0] + b0[0]) / 2, c[0], 0.22), A.lerp((a0[1] + b0[1]) / 2, c[1], 0.22), b0[0], b0[1]); } ctx.closePath(); ctx.fill();
      const edge = () => { ctx.beginPath(); for (let f = 1; f <= n; f++) { const a0 = P[f - 1][e], b0 = P[f][e]; ctx.moveTo(a0[0], a0[1]); ctx.quadraticCurveTo(A.lerp((a0[0] + b0[0]) / 2, c[0], 0.22), A.lerp((a0[1] + b0[1]) / 2, c[1], 0.22), b0[0], b0[1]); } ctx.stroke(); };
      ctx.strokeStyle = A.rgb('#ff5a14', 0.45); ctx.lineWidth = 0.26; edge(); ctx.strokeStyle = A.rgb('#ffd890', 0.85); ctx.lineWidth = 0.055; edge();
    }
    ctx.lineCap = 'butt'; K.norm(ctx);
  }
  // ---- the pieces its effects are made of
  {
    // one lick of dragon fire, hooked over at the tip
    V.def('manefire', (g, c, v, N) => { const m = N / 2, d = v % 2 ? -1 : 1; g.translate(m, 0); g.scale(d, 1); for (const [k, a, q] of [[1, 0.55, 0], [0.7, 0.75, 0.15], [0.36, 0.95, 0.6]]) { const w = N * 0.25 * k, y0 = N * (0.96 - 0.9 * (0.55 + 0.45 * k)), gr = g.createLinearGradient(0, y0, 0, N * 0.96); gr.addColorStop(0, V.rgba(V.hot(c, q), 0)); gr.addColorStop(0.3, V.rgba(V.hot(c, q), a)); gr.addColorStop(0.8, V.rgba(V.hot(c, q), a)); gr.addColorStop(1, V.rgba(V.hot(c, q), 0)); g.fillStyle = gr; g.beginPath(); g.moveTo(w * (v > 1 ? 1.1 : 0.7), y0); g.bezierCurveTo(-w * 0.6, N * 0.3, w * 1.9, N * 0.55, w * 0.9, N * 0.84); g.quadraticCurveTo(0, N * 1.02, -w * 0.9, N * 0.84); g.bezierCurveTo(-w * 1.7, N * 0.5, -w * 0.5, N * 0.24, w * (v > 1 ? 1.1 : 0.7), y0); g.fill(); } }, { vars: 4, size: 128 });
    V.band('breathfire', 10, (g, w, N, c, i) => { const cs = [[0.38, 0.35, 0], [0.24, 0.6, 0.4], [0.1, 1, 0.95]]; for (const [k, a, q] of cs) { const f = (u, s) => s * N * k * (1 + 0.22 * Math.sin(((i + u) / 10) * TAU * 2 + s) + 0.12 * Math.sin(((i + u) / 10) * TAU * 5 + s * 2)); g.fillStyle = V.rgba(V.hot(c, q), a); g.beginPath(); g.moveTo(-w / 2 - 0.3, f(0, -1)); g.lineTo(w / 2 + 0.3, f(1, -1)); g.lineTo(w / 2 + 0.3, f(1, 1)); g.lineTo(-w / 2 - 0.3, f(0, 1)); g.fill(); } if (i % 2) { V.lit(g, c, N * 0.018, 0.9, (p) => { p.moveTo(-w / 2, -N * 0.3); p.quadraticCurveTo(0, -N * 0.46, w / 2, -N * 0.34); }); } }, { size: 140 });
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
    { on: 1, at: back(0.12, 0.72), rate: 40, prewarm: 1, life: [0.45, 0.8], speed: [1.2, 2.4], dir: 'up', spread: 0.22, tex: 'manefire', size: [0.35, 0.72, 0.4], sj: [0.6, 1.3], alpha: [0, 0.95, 0], pick: ['#ff7a18', '#ff4a0c', '#e03008'], rot: [-0.25, 0.25] },
    { on: 1, at: back(0.74, 0.96), rate: 26, prewarm: 1, life: [0.45, 0.8], speed: [1.6, 2.8], dir: 'up', spread: 0.25, tex: 'manefire', size: [0.4, 0.85, 0.4], sj: [0.7, 1.3], alpha: [0, 1, 0], pick: ['#ff9a28', '#ff6a14', '#ff4a0c'], rot: [-0.3, 0.3] },
    { on: 1, at: wing, rate: 48, prewarm: 1, life: [0.5, 0.9], speed: [1.2, 2.6], dir: 'up', spread: 0.25, tex: 'manefire', size: [0.3, 0.68, 0.3], sj: [0.6, 1.4], alpha: [0, 0.95, 0], pick: ['#ff7a18', '#ff4a0c', '#d82808'], rot: [-0.3, 0.3] },
    { on: 1, at: TAIL, shape: { k: 'sphere', r: 0.3 }, rate: 12, life: [0.4, 0.7], speed: [1.4, 2.6], dir: 'up', spread: 0.3, tex: 'manefire', size: [0.35, 0.8, 0.35], alpha: [0, 0.85, 0], pick: ['#ff8a20', '#ff5a10'], rot: [-0.3, 0.3] },
    { kind: 'trail', ribbon: 1, tex: 'tailfire', tile: 7, at: TAIL, time: 1.1, width: [0.6, 1.5, 0.7], color: ['#ff9a30', '#ff5a10', '#a01c08'], alpha: [1, 0.8, 0], when: (I) => I.st.mv },
    ...[-1, 1].map((s) => ({ kind: 'trail', ribbon: 1, tex: 'tailfire', tile: 8, at: tipOf(s, 1), time: 1, width: [0.4, 1.4, 1], color: ['#ff9030', '#ff500e', '#80140a'], alpha: [1, 0.75, 0], when: (I) => Math.max(I.st.mv, I.st.rear) })),
    // scales: lighting up on it, and coming off it
    { on: 1, at: back(0.15, 0.9), rate: 13, prewarm: 1, life: [0.5, 0.9], speed: 0.1, dir: 'up', tex: 'scaleglint', size: [0.55, 0.75, 0.8], alpha: [0, 0.95, 0], pick: EMB },
    { solid: 1, add: 0, local: 1, at: B(1), shape: { k: 'cyl', r: 5, r0: 2.6, h: 7, fy: 0.86 }, rate: 8, prewarm: 4, life: [2.6, 3.8], speed: [0.3, 0.9], dir: 'up', orbit: 0.65, tex: 'shedscale', size: [0.12, 0.36, 0.36, 0.12], sj: [0.6, 1.4], alpha: [0, 1, 1, 0], color: ['#ffffff'], rot: [0, TAU], spin: [-2, 2] },
    { solid: 1, add: 0, at: wing, rate: 4, prewarm: 2, life: [1.6, 2.2], speed: [0.2, 0.6], dir: 'down', spread: 0.6, acc: [0, 0, -1.6], tex: 'shedscale', size: [0.14, 0.26, 0.24], sj: [0.7, 1.3], alpha: [0, 1, 1, 0], color: ['#ffffff'], rot: [0, TAU], spin: [-4, 4] },
    // what burns off
    { local: 1, at: B(0.3), shape: { k: 'cyl', r: 5, r0: 1.2, h: 6 }, rate: 34, prewarm: 3, life: [1.3, 2.4], speed: [0.8, 2.2], dir: 'up', spread: 0.2, orbit: 0.8, tex: 'emberhook', size: [0.05, 0.16, 0.05], sj: [0.6, 1.6], alpha: [0, 1, 1, 0], pick: EMB, rot: [0, TAU], spin: [-4, 4], twinkle: 5 },
    { solid: 1, add: 0, local: 1, at: B(7.5), shape: { k: 'cyl', r: 5, r0: 1, h: 3 }, rate: 8, prewarm: 4, life: [3, 4], speed: [0.9, 1.6], dir: 'down', spread: 0.5, orbit: 0.2, tex: 'sootflake', size: [0.05, 0.13, 0.13, 0.06], sj: [0.6, 1.5], alpha: [0, 1, 1, 0], pick: ['#241614', '#382420'], rot: [0, TAU], spin: [-2, 2] },
    { lo: 1, at: MOUTH, shape: { k: 'sphere', r: 0.1 }, rate: 5, prewarm: 1, life: [1.2, 1.9], speed: [0.6, 1.1], dir: 'up', spread: 0.3, tex: 'nosesmoke', size: [0.2, 0.7, 1.1], alpha: [0, 0.5, 0], pick: ['#d06a38', '#a04a28'] },
    // its wings beat, and the air goes
    ...[-1, 1].map((s) => ({ lo: 2, local: 1, side: -1, at: (I, h) => [h.x + s * 2.4, h.y - 1.6, h.z + 7.5], rate: 0.9, prewarm: 1, life: [0.9, 1.2], tex: 'wingbeat', size: [1.2, 3, 4], alpha: [0, 0.6, 0], pick: ['#ffb870', '#ff8a40'], rot: s > 0 ? [-1.2, -0.7] : [1.9, 2.4] })),
    // the breath
    { kind: 'beam', tex: 'breathfire', tile: 5, scroll: 9, seg: 12, from: MOUTH, to: GT, width: [0.3, 1.5, 3.2], color: ['#ffe080', '#ff8a20', '#d0300a'], alpha: [1, 0.85, 0.2], when: (I) => I.st.fire },
    { at: MOUTH, shape: { k: 'sphere', r: 0.15 }, rate: 80, life: [0.45, 0.75], speed: [8, 12], dir: breathDir, spread: 0.16, drag: 0.4, tex: 'manefire', size: [0.3, 1, 1.7], alpha: [0, 1, 0.7, 0], color: FIRE, rot: [0, TAU], spin: [-3, 3], when: (I) => I.st.fire },
    { at: GT, shape: { k: 'disk', r: 1.5 }, rate: 55, life: [0.5, 1], speed: [2, 4.5], dir: 'up', spread: 0.4, tex: 'manefire', size: [0.5, 1.2, 0.4], alpha: [0, 1, 0], pick: ['#ffe080', '#ff8a20', '#e0400a'], rot: [-0.4, 0.4], when: (I) => I.st.fire },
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
    reach: { rx: 15, up: 20, dn: 10, mv: 5 },
    plateZ: 14,
    clearSolid: 0.85,
    occlude(ctx, I) { if (I.st.L) for (const L of I.st.L) outline(ctx, L); },
    view: { k: 0.52, y: -4.6 },
    init(I, st) { st.ph = 'idle'; st.pt = 0; st.next = 3.2; st.jaw = 0.05; st.fire = 0; st.rear = 0; st.mv = 0; st.yw = null; st.sp = st.wing = st.L = null; },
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
      const yw = h.yaw === undefined ? Math.PI / 2 : h.yaw;
      if (st.yw === null) st.yw = yw;
      let dy = yw - st.yw; while (dy > Math.PI) dy -= TAU; while (dy < -Math.PI) dy += TAU;
      st.yw += dy * Math.min(1, dt * 5);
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
      st.L = [pieces(I, h, false), pieces(I, h, true)];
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
        K.glow(ctx, '#ffd04a', G[0], gy, 1.0, 0.3 * st.fire);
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
        const e = scr(hp(H, 0.3, s * 0.3, 0.15));
        K.glow(ctx, '#ffb020', e[0], e[1], 0.42, 0.7 * Math.min(1, side * 2));
      }
      const m = scr(st.mouth);
      K.glow(ctx, '#ff7a1a', m[0], m[1], 0.8 + st.fire * 1.1, 0.22 + st.jaw * 0.8 + st.rear * 0.2);
      K.norm(ctx);
    },
  };
  A.FX.SIG.dragonsoul = sig;
})();
