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
    top: [96, 14, 8], flank: [170, 32, 14], belly: [238, 150, 58], spine: [70, 10, 6], horn: [238, 216, 176], bone: [60, 10, 6],
    memA: [236, 74, 26], memB: [156, 36, 14], mane: [255, 196, 70], mouth: [120, 16, 8], fire: [255, 150, 50], tooth: [250, 240, 214], eye: [255, 214, 70],
  };
  const CACHE = {};
  function tone(name, lam) {
    const c = CACHE[name] || (CACHE[name] = []), k = Math.max(0, Math.min(15, Math.round(lam * 15)));
    return c[k] || (c[k] = A.rgb(A.mul(PAL[name], 0.42 + 0.72 * (k / 15))));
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

  function solid(ctx, I, h, front) {
    const st = I.st;
    if (!st.sp) return;
    const L = [];
    bodyItems(I, h, front, L);
    wingItems(I, h, front, L);
    if ((st.H.Hp[1] > h.y) === front) headItems(I, h, L);
    L.sort((a, b) => a.d - b.d);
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
        ctx.strokeStyle = 'rgba(200,80,40,0.55)'; ctx.lineWidth = it.wd * 0.3; ctx.beginPath(); ctx.moveTo(a[0], a[1] - it.wd * 0.2); ctx.lineTo(b[0], b[1] - it.wd * 0.2); ctx.stroke();
      } else if (it.pl) {
        const q = it.pl, path = () => { ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i][0], q[i][1]); };
        ctx.strokeStyle = '#3a0806'; ctx.lineWidth = it.wd; path(); ctx.stroke();
        ctx.strokeStyle = 'rgba(200,80,40,0.55)'; ctx.lineWidth = it.wd * 0.3; ctx.save(); ctx.translate(0, -it.wd * 0.2); path(); ctx.stroke(); ctx.restore();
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

  // ---------------- fire, embers, smoke ----------------
  function fireUpd(p, dt) {
    if (p.hit) { const k = Math.max(0, 1 - dt * 2.2); p.vx *= k; p.vy *= k; p.vz = 1.6; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    // it splashes out along the ground where it lands, then rises as flame
    if (!p.hit && p.z <= p.gz + 0.15) { p.hit = 1; p.z = p.gz + 0.15; const a = Math.random() * TAU, sp = 2.2 + Math.random() * 2.6; p.vx = p.vx * 0.25 + Math.cos(a) * sp; p.vy = p.vy * 0.25 + Math.sin(a) * sp; }
  }
  const FIRE = ['#fff2c0', '#ffd060', '#ff9a2a', '#ff5a14', '#b01c06'];
  function fireDraw(ctx, p, bx, by, a, k) {
    const i = Math.min(FIRE.length - 1, Math.floor(k * 5.2)), r = 0.26 + k * 1.05;
    const vx = p.vx, vy = p.vy * S - p.vz * C, ang = Math.atan2(vy, vx);
    K.norm(ctx);
    ctx.fillStyle = A.rgb(FIRE[i], a * (0.58 - k * 0.34));
    ctx.beginPath(); ctx.ellipse(bx, by, r * 1.5, r * 0.62, ang, 0, TAU); ctx.fill();
    K.add(ctx);
    K.glow(ctx, FIRE[Math.max(0, i - 1)], bx, by, r * 1.6, a * (0.2 - k * 0.12));
    if (k < 0.25) K.glow(ctx, '#fff0c8', bx, by, r * 0.45, a * (0.22 - k * 0.6));
  }
  function emberUpd(p, dt) { p.x += (p.vx + Math.sin(p.age * 5 + p.sw) * 0.5) * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
  function emberDraw(ctx, p, bx, by, a) {
    const fl = 0.6 + 0.4 * Math.sin(p.age * 20 + p.sw);
    ctx.fillStyle = A.rgb('#ffb43a', a * fl);
    ctx.beginPath(); ctx.ellipse(bx, by, p.sz * 0.6, p.sz * 1.4, Math.sin(p.age * 5 + p.sw) * 0.4, 0, TAU); ctx.fill();
    K.glow(ctx, '#ff6a1a', bx, by, p.sz * 5, a * 0.35 * fl);
  }
  function smokeDraw(ctx, p, bx, by, a, k) { ctx.fillStyle = A.rgb('#3a3230', a * 0.3 * (1 - k)); ctx.beginPath(); ctx.arc(bx, by, p.sz * (1 + k * 3), 0, TAU); ctx.fill(); }
  const hp = (H, x, y, z) => add(add(add(H.Hp, H.hf, x * HS), H.hl, y * HS), H.hu, z * HS);

  // warmth along its belly and a flame at the tip of its tail
  function glowPass(ctx, I, h, front) {
    const st = I.st, sp = st.sp, t = I.t;
    if (!sp) return;
    K.add(ctx);
    for (let i = 4; i < sp.length; i += 6) {
      const s = sp[i];
      if ((s.p[1] > h.y) !== front) continue;
      const b = scr(add(s.p, s.D, -s.r * 0.7)), k = 0.5 + 0.5 * Math.sin(t * 2.4 - i * 0.3);
      K.glow(ctx, '#ff6a1a', b[0], b[1], 0.9, 0.14 + 0.1 * k + st.fire * 0.12);
    }
    for (let i = 0; i < sp.length; i += 3) {
      const s = sp[i];
      if (s.u < 0.74 || s.u > 0.97 || (s.p[1] > h.y) !== front) continue;
      const m = scr(add(s.p, s.D, s.r + 0.35));
      K.glow(ctx, '#ffb43a', m[0], m[1], 0.7, 0.22 + 0.1 * Math.sin(t * 3 + i) + st.fire * 0.15);
    }
    const a = sp[0], b = sp[3];
    if ((a.p[1] > h.y) === front) {
      const pa = scr(a.p), pb = scr(b.p), dx = pa[0] - pb[0], dy = pa[1] - pb[1], l = Math.hypot(dx, dy) || 1;
      for (let k = 0; k < 4; k++) {
        const fl = 0.5 + 0.5 * Math.sin(t * 9 + k * 2), len = 0.55 + k * 0.1 + fl * 0.25, tx = pa[0] + (dx / l) * len * 0.6 + Math.sin(t * 6 + k) * 0.1, ty = pa[1] + (dy / l) * len * 0.6 - len;
        const g = ctx.createLinearGradient(pa[0], pa[1], tx, ty);
        g.addColorStop(0, A.rgb('#ffd04a', 0.85)); g.addColorStop(1, A.rgb('#ff3a0a', 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(pa[0] - 0.12, pa[1]); ctx.quadraticCurveTo(pa[0] + 0.1, (pa[1] + ty) / 2, tx, ty); ctx.quadraticCurveTo(pa[0] + 0.25, (pa[1] + ty) / 2, pa[0] + 0.12, pa[1]); ctx.fill();
      }
    }
    K.norm(ctx);
  }

  // ---- particle layers: the breath as real flame pouring from its jaws to the ground ahead and
  // bursting up where it lands, embers swirling round the coils, ash drifting down, a flame
  // licking at the tail tip, heat behind it all, and a ring of fire when it starts to breathe
  const MOUTH = (I, h) => I.st.mouth || [h.x, h.y, h.z + 5];
  const GT = (I, h) => I.st.G || [h.x + 6, h.y + 2, h.z];
  const TAIL = (I, h) => (I.st.sp ? I.st.sp[0].p : [h.x - 2, h.y, h.z]);
  const breathDir = (I, h) => { const m = MOUTH(I, h), g = GT(I, h), d = [g[0] - m[0], g[1] - m[1], g[2] - m[2]], l = Math.hypot(d[0], d[1], d[2]) || 1; return [d[0] / l, d[1] / l, d[2] / l]; };
  const dsVfx = () => [
    { kind: 'glow', side: -1, at: (I, h) => [h.x, h.y - 0.5, h.z + 3], r: 6.5, sy: 1, color: '#ff6a1a', alpha: 0.1 },
    { at: MOUTH, shape: { k: 'sphere', r: 0.15 }, rate: 90, life: [0.45, 0.7], speed: [8, 11], dir: (I, h) => breathDir(I, h), spread: 0.14, drag: 0.4, tex: 'flame', size: [0.25, 0.8, 1.4], alpha: [0, 1, 0.7, 0], color: ['#fff0a0', '#ffb030', '#ff5a10', '#a0200a'], rot: [0, TAU], spin: [-3, 3], when: (I) => I.st.fire },
    { at: GT, shape: { k: 'disk', r: 1.3 }, rate: 45, life: [0.5, 0.9], speed: [2, 4], dir: 'up', spread: 0.4, tex: 'flame', size: [0.4, 0.9, 0.3], alpha: [0, 1, 0], color: ['#ffe080', '#ff8a20', '#c0300a'], when: (I) => I.st.fire },
    { add: 0, solid: 1, at: GT, shape: { k: 'disk', r: 1.4 }, rate: 8, life: [1.5, 2.2], speed: [0.8, 1.4], dir: 'up', tex: 'smoke', size: [0.6, 1.4, 2], alpha: [0, 0.35, 0], pick: ['#8a7a70', '#a09088'], when: (I) => I.st.fire },
    { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 3.6, r0: 1, h: 4 }, rate: 14, life: [1.5, 2.5], orbit: 0.9, speed: [0.4, 0.9], dir: 'up', tex: 'ember', size: [0.1, 0.07, 0], alpha: [0, 1, 0], pick: ['#ffb040', '#ff7a1a', '#ffd070'] },
    { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 6.5], shape: { k: 'cyl', r: 5, h: 2 }, rate: 7, life: [3, 4], speed: [0.3, 0.6], dir: 'down', spread: 0.5, tex: 'dust', size: 0.07, alpha: [0, 0.8, 0.8, 0], pick: ['#4a3e3a', '#6a5a52', '#2e2624'] },
    { at: TAIL, shape: { k: 'sphere', r: 0.1 }, rate: 22, life: [0.35, 0.6], speed: [0.8, 1.6], dir: 'up', spread: 0.3, tex: 'flame', size: [0.3, 0.45, 0.1], alpha: [0, 1, 0], color: ['#fff0a0', '#ff9a2a', '#d0400a'], rot: [0, TAU] },
    { kind: 'ring', ground: 1, fire: (I) => { const b = I.st.ph === 'breathe'; const f = b && !I.st._rb; I.st._rb = b; return f; }, at: GT, life: 1.2, r: [0.8, 4.5], alpha: [0.6, 0.25, 0], width: [0.14, 0.06, 0.03], color: ['#ffe080', '#ff6a1a', '#6a1a0a'] },
  ];
  const sig = {
    vfx: dsVfx,
    reach: { rx: 15, up: 20, dn: 10 },
    plateZ: 14,
    view: { k: 0.52, y: -4.6 },
    init(I, st) { st.ph = 'idle'; st.pt = 0; st.next = 3.2; st.jaw = 0.05; st.fire = 0; st.rear = 0; st.emb = 0; st.smoke = 0; st.yw = null; st.sp = null; },
    tint() { return { c: [64, 26, 20], k: 0.45, e: 0.06 }; },
    light(I) { return { r: 11 + I.st.fire * 7, c: '#ff6a2a', f: 0.85 + I.st.fire * 0.15 }; },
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
      if (st.ph === 'breathe' && st.pt > 0.1) {
        const n = Math.round(dt * 95 * Math.max(0.45, I.q));
        // aimed at the landing spot, swaying a little, so the stream sweeps the ground
        const G = st.G, sw = [Math.sin(t * 2.2) * 0.9, Math.cos(t * 1.7) * 0.6];
        for (let k = 0; k < n; k++) {
          const fl = A.lerp(0.5, 0.72, Math.random());
          const dx = G[0] + sw[0] - mouth[0], dy = G[1] + sw[1] - mouth[1], dz = G[2] - mouth[2];
          I.add({ x: mouth[0], y: mouth[1], z: mouth[2], vx: dx / fl + A.rnd(-0.9, 0.9), vy: dy / fl + A.rnd(-0.8, 0.8), vz: dz / fl + A.rnd(-0.5, 0.5), gz: h.z, life: 1.0 + Math.random() * 0.4, post: 1, add: 1, upd: fireUpd, draw: fireDraw });
        }
        st.scorch = Math.min(1, (st.scorch || 0) + dt * 1.4);
      } else st.scorch = Math.max(0, (st.scorch || 0) - dt * 0.35);
      // embers off the body
      st.emb += dt * 17 * I.q;
      while (st.emb > 1) {
        st.emb -= 1;
        const s = st.sp[Math.floor(Math.random() * st.sp.length)];
        I.add({ x: s.p[0], y: s.p[1], z: s.p[2] + s.r * 0.6, vx: A.rnd(-0.3, 0.3), vy: A.rnd(-0.3, 0.3), vz: A.rnd(0.9, 1.8), life: A.rnd(0.9, 1.6), add: 1, sz: A.rnd(0.05, 0.1), draw: emberDraw, sw: Math.random() * TAU, upd: emberUpd });
      }
      // smoke from its nose
      st.smoke += dt * (st.ph === 'rise' ? 12 : 2);
      while (st.smoke > 1) {
        st.smoke -= 1;
        const s = Math.random() < 0.5 ? -1 : 1, p = hp(H, 1.16, s * 0.08, 0.08);
        I.add({ x: p[0], y: p[1], z: p[2], vx: H.hf[0] * 0.4 + A.rnd(-0.15, 0.15), vy: H.hf[1] * 0.4 + A.rnd(-0.1, 0.1), vz: A.rnd(0.5, 0.9), life: A.rnd(1.3, 2), sz: A.rnd(0.1, 0.17), draw: smokeDraw, drag: 0.6, fin: 0.3 });
      }
    },
    ground(ctx, I, h) {
      const st = I.st, t = I.t;
      ctx.save(); K.ground(ctx, h.x, h.y, h.z);
      const g = ctx.createRadialGradient(0, 0, 0.4, 0, 0, 3.2);
      g.addColorStop(0, 'rgba(24,6,3,0.5)'); g.addColorStop(0.7, 'rgba(24,6,3,0.32)'); g.addColorStop(1, 'rgba(24,6,3,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, TAU); ctx.fill();
      K.add(ctx);
      const hb = Math.pow(Math.max(0, Math.sin(t * 2.1)), 10);
      K.glow(ctx, '#ff4a12', 0, 0, 3.4, 0.14 + hb * 0.08 + st.fire * 0.16);
      ctx.strokeStyle = A.rgb('#e8561c', 0.24 + hb * 0.22 + st.fire * 0.25); ctx.lineWidth = 0.055;
      const rr = K.rng(7);
      for (let i = 0; i < 8; i++) {
        let a = (i / 8) * TAU + rr() * 0.4, r = 0.8;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        while (r < 2.6) { r += 0.3 + rr() * 0.4; a += (rr() - 0.5) * 0.5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        ctx.stroke();
      }
      K.norm(ctx);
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
    solidBack(ctx, I, h) { solid(ctx, I, h, false); },
    solidFront(ctx, I, h) { solid(ctx, I, h, true); },
    back(ctx, I, h) { glowPass(ctx, I, h, false); },
    front(ctx, I, h) { glowPass(ctx, I, h, true); },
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
      if (st.fire > 0.05) {
        // the column of the breath, under the flame tongues
        const tip = scr(st.G || add(st.mouth, H.hf, 6.5)), dx = tip[0] - m[0], dy = tip[1] - m[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
        const g = ctx.createLinearGradient(m[0], m[1], tip[0], tip[1]);
        g.addColorStop(0, A.rgb('#ffe08a', 0.55 * st.fire)); g.addColorStop(0.5, A.rgb('#ff7a1a', 0.32 * st.fire)); g.addColorStop(1, A.rgb('#ff3a0a', 0.05 * st.fire));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(m[0] + nx * 0.12, m[1] + ny * 0.12);
        ctx.quadraticCurveTo(m[0] + dx * 0.5 + nx * 0.9, m[1] + dy * 0.5 + ny * 0.9, tip[0] + nx * 1.4, tip[1] + ny * 1.4);
        ctx.lineTo(tip[0] - nx * 1.4, tip[1] - ny * 1.4);
        ctx.quadraticCurveTo(m[0] + dx * 0.5 - nx * 0.9, m[1] + dy * 0.5 - ny * 0.9, m[0] - nx * 0.12, m[1] - ny * 0.12);
        ctx.closePath(); ctx.fill();
      }
      K.norm(ctx);
    },
  };
  A.FX.SIG.dragonsoul = sig;
})();
