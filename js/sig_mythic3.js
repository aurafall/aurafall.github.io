'use strict';
/* Aurafall — hand-built Mythic signatures, part three:
   Midnight Sovereign, Winter's Crown, Mirage, Daydream. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const facesPath = (ctx, faces) => { ctx.beginPath(); for (const f of faces) { const q = f.pts; ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); } };
  const yawOf = (h) => (h.yaw === undefined ? Math.PI / 2 : h.yaw);
  // ---- solid tubes: a tube through 3D points, cut into quads that sort with other solid pieces ----
  // S3[i] = { p: [x, y, z], r } for a round tube, or { p, a, b, ra, rb } for an oval one (a, b unit
  // vectors across it). Neighbouring quads share their edges, so the tube has no cracks at bends.
  // lit(A, B, qx, qy) returns -1..1: which edge of the quad faces the light (+1 the +q edge).
  const prj = (v, qx, qy) => v[0] * qx + (v[1] * S - v[2] * C) * qy;
  const halfW = (s, qx, qy) => (s.a ? Math.hypot(s.ra * prj(s.a, qx, qy), s.rb * prj(s.b, qx, qy)) : s.r);
  function tubeQ(S3, out, pal, lit, tag) {
    const n = S3.length, X = [], Y = [], QX = [], QY = [], E = [];
    for (let i = 0; i < n; i++) { X.push(S3[i].p[0]); Y.push(BY(S3[i].p[1], S3[i].p[2])); }
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
      let tx = X[b] - X[a], ty = Y[b] - Y[a]; const tl = Math.hypot(tx, ty);
      if (tl < 1e-6) { tx = 1; ty = 0; } else { tx /= tl; ty /= tl; }
      QX.push(-ty); QY.push(tx); E.push(halfW(S3[i], -ty, tx));
    }
    for (let i = 0; i < n - 1; i++) {
      const A0 = S3[i], B0 = S3[i + 1], j = i + 1, qx = (QX[i] + QX[j]) / 2, qy = (QY[i] + QY[j]) / 2, e = (E[i] + E[j]) / 2;
      const mx = (X[i] + X[j]) / 2, my = (Y[i] + Y[j]) / 2;
      out.push({
        d: ((A0.p[1] + B0.p[1]) * C + (A0.p[2] + B0.p[2]) * S) / 2, pal, i, tag,
        L: lit ? A.clamp(lit(A0, B0, qx, qy), -1, 1) : 0,
        q: [X[i] + QX[i] * E[i], Y[i] + QY[i] * E[i], X[j] + QX[j] * E[j], Y[j] + QY[j] * E[j], X[j] - QX[j] * E[j], Y[j] - QY[j] * E[j], X[i] - QX[i] * E[i], Y[i] - QY[i] * E[i]],
        g: [mx + qx * e, my + qy * e, mx - qx * e, my - qy * e],
      });
    }
  }
  // fill one quad with a shaded band across it: the lit edge stays light, the far one goes dark
  function tubeDraw(ctx, it) {
    const p = it.pal, L = it.L, q = it.q, g = it.g;
    const gr = ctx.createLinearGradient(g[0], g[1], g[2], g[3]);
    gr.addColorStop(0, A.rgb(A.mix(p.lo, p.mid, 0.5 + 0.5 * L)));
    gr.addColorStop(0.5 - 0.3 * L, A.rgb(p.hi));
    gr.addColorStop(1, A.rgb(A.mix(p.lo, p.mid, 0.5 - 0.5 * L)));
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[2], q[3]); ctx.lineTo(q[4], q[5]); ctx.lineTo(q[6], q[7]); ctx.closePath(); ctx.fill();
  }

  // =====================================================================
  // MIDNIGHT SOVEREIGN — a solid crescent moon sleeps over your shoulder, its face in profile on
  // the inside of the curve, turned toward you. A crown of little moons, tips up, circles your head
  // and blue wisps keep you company. You hold a hand up to it. Now and then the moon opens its eye
  // and looks at you, and the night kneels: the wisps bow to the ground and stars fall.
  // =====================================================================
  {
    const SIL = '#c8d0ff', BLU = '#3a4aff', PER = 10, RC = 1.6, TM = 2.12, W0 = 0.56, FA = 0.95;
    const MPAL = { hi: [255, 255, 255], mid: [210, 218, 255], lo: [104, 116, 206] };
    const CPAL = { hi: [255, 255, 255], mid: [196, 206, 252], lo: [92, 104, 196] };
    const eyeAt = (c) => (c < 0.5 ? K.ease(c / 0.5) : c < 3.2 ? 1 : c < 3.7 ? 1 - K.ease((c - 3.2) / 0.5) : 0);
    // how far the face juts out from the inside of the curve, v from chin (0) to brow (1)
    const gs = (v, m, w) => Math.exp(-((v - m) * (v - m)) / (w * w));
    const prof = (v) => 0.16 * gs(v, 0.2, 0.07) + 0.03 * gs(v, 0.28, 0.025) + 0.09 * gs(v, 0.33, 0.035) + 0.08 * gs(v, 0.4, 0.035) + 0.24 * gs(v, 0.5, 0.075) + 0.11 * gs(v, 0.7, 0.1) - 0.05 * gs(v, 0.6, 0.04);
    const add3 = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
    const sc = (p) => [p[0], BY(p[1], p[2])];
    // the moon's own frame: it hangs up and to your left, a little behind, leaning back
    function frame(I, h) {
      const st = I.st, t = I.t, hd = K.head(h, 0.75), my = st.my;
      const fx = Math.cos(my), fy = Math.sin(my), rx = Math.sin(my), ry = -Math.cos(my), tl = 0.3, ct = Math.cos(tl), sl = Math.sin(tl);
      return {
        O: [hd[0] - rx * 0.95 - fx * 0.55, hd[1] - ry * 0.95 - fy * 0.55, hd[2] + 2.15 + Math.sin(t * 0.6) * 0.12],
        e1: [rx, ry, 0], e2: [-fx * sl, -fy * sl, ct], nr: [fx * ct, fy * ct, sl],
        a0: 2.3 + Math.sin(t * 0.45) * 0.07 - 0.18 * st.eye, hd,
      };
    }
    // points along a crescent: an arc round O, thick in the middle and thin at the tips
    function arc(F, R, W, n, face) {
      const P = [];
      for (let i = 0; i <= n; i++) {
        const th = -TM + (2 * TM * i) / n, an = F.a0 + th, ca = Math.cos(an), sa = Math.sin(an);
        const u = [F.e1[0] * ca + F.e2[0] * sa, F.e1[1] * ca + F.e2[1] * sa, F.e1[2] * ca + F.e2[2] * sa];
        const w = W * Math.pow(Math.cos((th / TM) * Math.PI * 0.5), 0.7) + W * 0.07;
        let bump = 0;
        if (face) { const fv = (FA - th) / (2 * FA); if (fv > 0 && fv < 1) bump = prof(fv) * R * 0.95; }
        const rr = R - bump / 2;
        P.push({ p: [F.O[0] + u[0] * rr, F.O[1] + u[1] * rr, F.O[2] + u[2] * rr], a: u, b: F.nr, ra: w + bump / 2, rb: w * 0.8, u, th, w, rr });
      }
      return P;
    }
    // the outside of the curve is the lit side
    const litU = (a, b, qx, qy) => 1.3 * prj([(a.u[0] + b.u[0]) / 2, (a.u[1] + b.u[1]) / 2, (a.u[2] + b.u[2]) / 2], qx, qy);
    // a point on the face side of the moon at arc angle th: `inw` across toward the inside, on the
    // side that faces you
    function onFace(F, th, inw, sv) {
      const an = F.a0 + th, ca = Math.cos(an), sa = Math.sin(an);
      const u = [F.e1[0] * ca + F.e2[0] * sa, F.e1[1] * ca + F.e2[1] * sa, F.e1[2] * ca + F.e2[2] * sa];
      const w = W0 * Math.pow(Math.cos((th / TM) * Math.PI * 0.5), 0.7) + W0 * 0.07, fv = (FA - th) / (2 * FA), bump = fv > 0 && fv < 1 ? prof(fv) * RC * 0.95 : 0;
      const p = add3(add3(F.O, u, RC - bump / 2), u, -inw * (w + bump / 2));
      return { p: add3(p, F.nr, sv * w * 0.8 * Math.sqrt(Math.max(0, 1 - inw * inw)) * 0.92), u, up: [F.e1[0] * sa - F.e2[0] * ca, F.e1[1] * sa - F.e2[1] * ca, F.e1[2] * sa - F.e2[2] * ca] };
    }
    function moon(ctx, I, h, F) {
      const st = I.st, t = I.t, e = st.eye, P = arc(F, RC, W0, I.q < 0.7 ? 22 : 34, true), Q = [];
      tubeQ(P, Q, MPAL, litU);
      Q.sort((a, b) => a.d - b.d);
      for (const it of Q) tubeDraw(ctx, it);
      const vis = F.nr[1] * C + F.nr[2] * S, sv = vis >= 0 ? 1 : -1, av = Math.min(1, Math.abs(vis) * 1.8);
      if (av < 0.05) return;
      // craters on the outer part, away from the face
      for (const [th, inw, r] of [[1.45, -0.3, 0.13], [1.75, 0.1, 0.09], [-1.4, -0.2, 0.12], [-1.72, 0.15, 0.08], [1.15, 0.35, 0.07], [-1.15, 0.3, 0.07]]) {
        const c = sc(onFace(F, th, inw, sv).p);
        ctx.fillStyle = A.rgb('#7884d0', 0.28 * av); ctx.beginPath(); ctx.ellipse(c[0], c[1], r, r * (0.5 + 0.5 * av), 0, 0, TAU); ctx.fill();
      }
      // the eye, just under the brow, a little in from the edge of the face
      const ev = (FA - 0.62 * 2 * FA), E = onFace(F, ev, 0.42, sv), ec = sc(E.p);
      const fw = sc(add3(E.p, E.u, -0.22)), uw = sc(add3(E.p, E.up, -0.15));
      const fx = fw[0] - ec[0], fy = fw[1] - ec[1], ux = uw[0] - ec[0], uy = uw[1] - ec[1];
      ctx.lineCap = 'round';
      if (e < 0.08) {
        // asleep: a lid curved toward the chin, and lashes
        ctx.strokeStyle = A.rgb('#2a3290', av); ctx.lineWidth = 0.075;
        ctx.beginPath(); ctx.moveTo(ec[0] - fx * 0.8, ec[1] - fy * 0.8); ctx.quadraticCurveTo(ec[0] - ux * 0.75, ec[1] - uy * 0.75, ec[0] + fx * 0.8, ec[1] + fy * 0.8); ctx.stroke();
        ctx.lineWidth = 0.045;
        for (let i = 0; i < 3; i++) { const k = -0.35 + i * 0.35, bx = ec[0] + fx * k - ux * 0.38, by = ec[1] + fy * k - uy * 0.38; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - ux * 0.55 - fx * 0.15, by - uy * 0.55 - fy * 0.15); ctx.stroke(); }
      } else {
        const o = e;
        ctx.fillStyle = A.rgb('#ffffff', av);
        ctx.beginPath(); ctx.moveTo(ec[0] - fx, ec[1] - fy); ctx.quadraticCurveTo(ec[0] + ux * 1.3 * o, ec[1] + uy * 1.3 * o, ec[0] + fx, ec[1] + fy); ctx.quadraticCurveTo(ec[0] - ux * 0.9 * o, ec[1] - uy * 0.9 * o, ec[0] - fx, ec[1] - fy); ctx.fill();
        ctx.save(); ctx.clip();
        const ix = ec[0] + fx * 0.3, iy = ec[1] + fy * 0.3, ir = Math.hypot(fx, fy) * 0.55;
        ctx.fillStyle = BLU; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, TAU); ctx.fill();
        ctx.fillStyle = '#05051a'; ctx.beginPath(); ctx.arc(ix, iy, ir * 0.48, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ix - ir * 0.3, iy - ir * 0.35, ir * 0.22, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = A.rgb('#2a3290', av); ctx.lineWidth = 0.06;
        ctx.beginPath(); ctx.moveTo(ec[0] - fx, ec[1] - fy); ctx.quadraticCurveTo(ec[0] + ux * 1.3 * o, ec[1] + uy * 1.3 * o, ec[0] + fx, ec[1] + fy); ctx.stroke();
      }
      // a brow, and a small smile between the lips
      ctx.strokeStyle = A.rgb('#4450a8', 0.8 * av); ctx.lineWidth = 0.05;
      const b0 = sc(add3(E.p, E.up, 0.24 + 0.05 * e));
      ctx.beginPath(); ctx.moveTo(b0[0] - fx * 0.9, b0[1] - fy * 0.9); ctx.quadraticCurveTo(b0[0] + ux * 0.4, b0[1] + uy * 0.4, b0[0] + fx * 0.9, b0[1] + fy * 0.9); ctx.stroke();
      const M = onFace(F, FA - 0.355 * 2 * FA, 0.55, sv), mc = sc(M.p), mf = sc(add3(M.p, M.u, -0.17)), mu = sc(add3(M.p, M.up, -0.07));
      ctx.beginPath(); ctx.moveTo(mc[0], mc[1]); ctx.quadraticCurveTo(mu[0], mu[1], mf[0], mf[1]); ctx.stroke();
      ctx.lineCap = 'butt';
      // a soft cheek
      const ck = sc(onFace(F, FA - 0.45 * 2 * FA, 0.15, sv).p);
      K.add(ctx); K.glow(ctx, '#ff9ad8', ck[0], ck[1], 0.5, 0.5 * av); K.norm(ctx);
    }
    // a crown of little moons, tips up, turning over your head
    function crown(I, h, F, front, out) {
      const t = I.t, hd = F.hd, cz = hd[2] + 0.3;
      for (let k = 0; k < 5; k++) {
        const a = t * 0.5 + (k / 5) * TAU, ca = Math.cos(a), sa = Math.sin(a), cx = hd[0] + ca * 1.0, cy = hd[1] + sa * 0.95;
        if ((cy > hd[1]) !== front) continue;
        const Fm = { O: [cx, cy, cz + 0.32 + Math.sin(t * 1.6 + k * 1.3) * 0.05], e1: [-sa, ca, 0], e2: [0, 0, 1], nr: [ca, sa, 0], a0: -Math.PI / 2 };
        tubeQ(arc(Fm, 0.3, 0.13, 12, false), out, CPAL, litU, k);
      }
    }
    function solid(ctx, I, h, front) {
      const st = I.st, F = st.F;
      if (!F) return;
      const Q = [];
      crown(I, h, F, front, Q);
      // the circlet the little moons sit on
      ctx.strokeStyle = A.rgb(SIL, front ? 0.85 : 0.55); ctx.lineWidth = 0.07; ctx.lineCap = 'round';
      ctx.beginPath(); K.ring3(ctx, F.hd[0], F.hd[1], F.hd[2] + 0.3, 1.0, [1, 0, 0], [0, 0.95, 0], front, F.hd[1]); ctx.stroke(); ctx.lineCap = 'butt';
      Q.sort((a, b) => a.d - b.d);
      for (const it of Q) tubeDraw(ctx, it);
      if ((F.O[1] > h.y + 0.1) === front) {
        // the moon's own light, behind it
        const e = st.eye, an = F.a0, c = sc(add3(F.O, [Math.cos(an) * F.e1[0] + Math.sin(an) * F.e2[0], Math.cos(an) * F.e1[1] + Math.sin(an) * F.e2[1], Math.cos(an) * F.e1[2] + Math.sin(an) * F.e2[2]], RC * 0.45));
        K.add(ctx); K.glow(ctx, '#5a70ff', c[0], c[1], 3.4 + e * 1.0, 0.2 + 0.12 * e); K.norm(ctx);
        moon(ctx, I, h, F);
      }
    }
    const WISP = [];
    for (let i = 0; i < 7; i++) WISP.push({ a: (i / 7) * TAU, r: 2.3 + A.hash(i * 3.1) * 0.8, z: 1.2 + A.hash(i * 5.7) * 1.8, sp: 0.35 + A.hash(i * 2.2) * 0.2, ph: A.hash(i * 9.4) * TAU });
    function wispPos(I, h, w) {
      const st = I.st, t = I.t, k = st.kneel, aa = w.a + st.wph * w.sp;
      const r = w.r + k * (2.9 - w.r), z = (w.z + Math.sin(t * 1.3 + w.ph) * 0.3) * (1 - k) + 0.3 * k;
      return [h.x + Math.cos(aa) * r, h.y + Math.sin(aa) * r * 0.9, h.z + z, aa];
    }
    function wisps(ctx, I, h, front) {
      const st = I.st;
      K.add(ctx);
      for (const w of WISP) {
        const p = wispPos(I, h, w);
        if ((Math.sin(p[3]) > 0) !== front) continue;
        const x = p[0], y = BY(p[1], p[2]);
        // a tail drawn back along where it has been; it lifts behind it when it bows
        ctx.strokeStyle = A.rgb('#6a7aff', 0.35); ctx.lineWidth = 0.16; ctx.lineCap = 'round';
        const ta = p[3] - 0.35, tr = Math.hypot(p[0] - h.x, (p[1] - h.y) / 0.9), lift = 0.2 + st.kneel * 0.7;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(h.x + Math.cos(ta + 0.17) * tr, BY(h.y + Math.sin(ta + 0.17) * tr * 0.9, p[2] + lift * 0.5), h.x + Math.cos(ta) * tr, BY(h.y + Math.sin(ta) * tr * 0.9, p[2] + lift)); ctx.stroke();
        ctx.lineCap = 'butt';
        K.glow(ctx, BLU, x, y, 0.8, 0.7);
        K.glow(ctx, '#e0e6ff', x, y, 0.28, 1);
      }
      K.norm(ctx);
    }
    // light around the moon: its halo, the stars it keeps and the light it lets down on you
    function shine(ctx, I, h) {
      const st = I.st, F = st.F, t = I.t, e = st.eye;
      if (!F) return;
      const mid = add3(F.O, [Math.cos(F.a0) * F.e1[0] + Math.sin(F.a0) * F.e2[0], Math.cos(F.a0) * F.e1[1] + Math.sin(F.a0) * F.e2[1], Math.cos(F.a0) * F.e1[2] + Math.sin(F.a0) * F.e2[2]], RC * 0.45), c = sc(mid);
      K.add(ctx);
      for (let i = 0; i < 9; i++) {
        const a = A.hash(i * 4.7) * TAU, r = 2.0 + A.hash(i * 1.9) * 1.1, x = c[0] + Math.cos(a) * r, y = c[1] + Math.sin(a) * r * 0.8, k = 0.5 + 0.5 * Math.sin(t * (1.2 + A.hash(i) * 2) + i * 2.1);
        ctx.fillStyle = A.rgb(i % 3 ? '#c8d4ff' : '#ffffff', 0.3 + 0.55 * k); K.flare(ctx, x, y, 0.18 + 0.16 * k, 0.16, 0); ctx.fill();
      }
      K.norm(ctx);
    }
    function starUpd(p, dt) { p.x += p.vx * dt; p.z += p.vz * dt; }
    function starDraw(ctx, p, bx, by, a) {
      const tx = bx - p.vx * 0.12, ty = by + p.vz * 0.12 * C;
      ctx.strokeStyle = A.rgb('#e0e6ff', a); ctx.lineWidth = 0.06; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke(); ctx.lineCap = 'butt';
      K.glow(ctx, '#aab8ff', bx, by, 0.4, a);
    }
    SIG.midnightsovereign = {
      plateZ: 12.4,
      view: { k: 0.5, y: -4.6 },
      init(I, st) { st.ct = PER - 2.4; st.eye = 0; st.kneel = 0; st.fell = 0; st.wph = 0; st.my = null; st.F = null; },
      tint() { return { c: [52, 62, 170], k: 0.5, e: 0.12, ol: 1.4 }; },
      light(I) { return { r: 9, c: '#8aa0ff', f: 0.55 + 0.35 * (I.st.eye || 0) }; },
      pose(I) {
        const e = I.st.eye || 0;
        if (e < 0.01) return {};
        const cur = (I.mant && I.mant.cur) || {}, m = (k, v) => (cur[k] || 0) * (1 - e) + v * e;
        return { look: m('look', 0.62), armL: m('armL', 2.7), lean: m('lean', -0.16) };
      },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.fell = 0; }
        st.eye = eyeAt(st.ct);
        st.kneel += ((st.ct > 0.4 && st.ct < 3.4 ? 1 : 0) - st.kneel) * Math.min(1, dt * 3);
        st.wph += dt * (1 - st.kneel);
        // the moon turns after you, unhurried
        const yw = yawOf(h);
        if (st.my === null) st.my = yw;
        let dy = yw - st.my; while (dy > Math.PI) dy -= TAU; while (dy < -Math.PI) dy += TAU;
        st.my += dy * Math.min(1, dt * 2.2);
        st.F = frame(I, h);
        if (st.ct > 0.5 && !st.fell) {
          st.fell = 1;
          const O = st.F.O;
          if (!h.preview) for (let i = 0; i < 8; i++) I.add({ x: O[0] + A.rnd(-5, 1), y: O[1] - A.rnd(0, 3), z: O[2] + A.rnd(1, 3), vx: A.rnd(5, 8), vz: -A.rnd(3, 5), life: A.rnd(0.8, 1.3), add: 1, upd: starUpd, draw: starDraw });
        }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, F = st.F;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.7);
        g.addColorStop(0, 'rgba(8,10,40,0.55)'); g.addColorStop(0.7, 'rgba(14,16,60,0.3)'); g.addColorStop(1, 'rgba(14,16,60,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 2.7, 0, TAU); ctx.fill();
        K.add(ctx);
        // moonlight glittering on the ground under the moon
        if (F) {
          const mx = F.O[0] - h.x, my = F.O[1] - h.y;
          K.glow(ctx, '#8a9cff', mx, my, 1.7, 0.2 + 0.15 * st.eye);
          for (let i = 0; i < 6; i++) {
            const a = A.hash(i * 2.3) * TAU, r = Math.sqrt(A.hash(i * 5.9)) * 1.1, k = 0.5 + 0.5 * Math.sin(t * (2 + A.hash(i) * 3) + i);
            ctx.fillStyle = A.rgb(i % 3 ? SIL : '#ffffff', 0.3 + 0.6 * k); K.flare(ctx, mx + Math.cos(a) * r, my + Math.sin(a) * r, 0.16 + 0.12 * k, 0.16, 0); ctx.fill();
          }
        }
        for (let i = 0; i < 8; i++) { const a = A.hash(i * 5.1) * TAU, r = 0.9 + A.hash(i * 2.9) * 1.5, k = 0.5 + 0.5 * Math.sin(t * 1.7 + i * 2); ctx.fillStyle = A.rgb('#ffffff', 0.55 * k); K.flare(ctx, Math.cos(a) * r, Math.sin(a) * r, 0.2, 0.15, 0); ctx.fill(); }
        // when it looks at you
        if (st.eye > 0) { const r = 0.8 + st.eye * 1.5; ctx.strokeStyle = A.rgb(SIL, 0.55 * st.eye * (1 - st.kneel * 0.4)); ctx.lineWidth = 0.07; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
        K.norm(ctx);
        ctx.restore();
      },
      solidBack(ctx, I, h) { solid(ctx, I, h, false); },
      solidFront(ctx, I, h) { solid(ctx, I, h, true); },
      back(ctx, I, h) { shine(ctx, I, h); wisps(ctx, I, h, false); },
      front(ctx, I, h) { wisps(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st, F = st.F;
        if (!F || st.eye < 0.05) return;
        const vis = F.nr[1] * C + F.nr[2] * S, sv = vis >= 0 ? 1 : -1, c = sc(onFace(F, FA - 0.62 * 2 * FA, 0.42, sv).p);
        K.add(ctx); K.glow(ctx, '#aab8ff', c[0], c[1], 1.1, 0.5 * st.eye); K.norm(ctx);
      },
    };
  }

  // =====================================================================
  // WINTER'S CROWN — a crown of icicles sits on your head. Frost spreads out over the ground in
  // feathered branches, every step you take blooms another one, and great snowflakes drift
  // down around you, turning. Every so often there is a cold snap: a ring of ice spears bursts
  // out of the ground and runs outward, then shatters.
  // =====================================================================
  {
    const ICE = '#c8f0ff', DEEP = '#5aa8ff', PER = 9;
    // a frost branch: a main stroke with feathered side strokes, recursively
    function branch(P, x, y, a, len, depth) {
      const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
      P.moveTo(x, y); P.lineTo(x1, y1);
      if (depth <= 0) return;
      const n = 4 + depth;
      for (let i = 1; i < n; i++) {
        const u = i / n, bx = x + (x1 - x) * u, by = y + (y1 - y) * u, l = len * (1 - u) * 0.45;
        branch(P, bx, by, a + 1.05, l, depth - 1); branch(P, bx, by, a - 1.05, l, depth - 1);
      }
    }
    const FROST = (() => { const P = new Path2D(); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + A.hash(i * 2.2) * 0.3; branch(P, Math.cos(a) * 0.9, Math.sin(a) * 0.9, a, 3.6 + A.hash(i * 4.4) * 2.2, 2); } return P; })();
    const BLOOM = (() => { const P = new Path2D(); for (let i = 0; i < 6; i++) branch(P, 0, 0, (i / 6) * TAU, 1, 1); return P; })();
    const FLAKE = (() => { const P = new Path2D(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, ca = Math.cos(a), sa = Math.sin(a); P.moveTo(0, 0); P.lineTo(ca, sa); for (const u of [0.4, 0.68]) { const bx = ca * u, by = sa * u, l = 0.32 * (1.1 - u); P.moveTo(bx, by); P.lineTo(bx + Math.cos(a + 0.8) * l, by + Math.sin(a + 0.8) * l); P.moveTo(bx, by); P.lineTo(bx + Math.cos(a - 0.8) * l, by + Math.sin(a - 0.8) * l); } } return P; })();
    const ICL = [];
    for (let i = 0; i < 12; i++) ICL.push({ a: (i / 12) * TAU, h: i % 3 === 0 ? 1.15 + A.hash(i) * 0.2 : i % 3 === 1 ? 0.5 + A.hash(i * 3) * 0.15 : 0.72 + A.hash(i * 7) * 0.18, w: i % 3 === 0 ? 0.15 : 0.1 + A.hash(i * 5) * 0.03 });
    // the crown of icicles, on your head
    function crown(ctx, I, h, front) {
      const t = I.t, z = h.z + 4.15, R = 0.74;
      const L = ICL.filter((c) => (Math.sin(c.a + 0.3) > 0) === front).sort((a, b) => Math.sin(a.a + 0.3) - Math.sin(b.a + 0.3));
      if (!front) { ctx.strokeStyle = 'rgba(220,245,255,0.8)'; ctx.lineWidth = 0.14; ctx.beginPath(); ctx.ellipse(h.x, BY(h.y, z), R, R * S, 0, Math.PI, TAU); ctx.stroke(); }
      for (const c of L) {
        const a = c.a + 0.3, x = h.x + Math.cos(a) * R, by = BY(h.y + Math.sin(a) * R, z), ty = BY(h.y + Math.sin(a) * R, z + c.h);
        ctx.fillStyle = 'rgba(200,240,255,0.85)'; ctx.beginPath(); ctx.moveTo(x - c.w, by); ctx.lineTo(x, ty); ctx.lineTo(x + c.w, by); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.moveTo(x - c.w * 0.5, by); ctx.lineTo(x, ty); ctx.lineTo(x - c.w * 0.1, by); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(90,168,255,0.7)'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(x - c.w, by); ctx.lineTo(x, ty); ctx.lineTo(x + c.w, by); ctx.stroke();
        const k = 0.5 + 0.5 * Math.sin(t * 2.5 + c.a * 3);
        if (k > 0.85) { K.add(ctx); ctx.fillStyle = A.rgb('#ffffff', (k - 0.85) * 6); K.flare(ctx, x, ty + 0.05, 0.3, 0.12, 0); ctx.fill(); K.norm(ctx); }
      }
      if (front) { K.add(ctx); K.glow(ctx, '#bfe8ff', h.x, BY(h.y, z + 0.6), 1.5, 0.25); K.norm(ctx); ctx.strokeStyle = 'rgba(235,250,255,0.95)'; ctx.lineWidth = 0.15; ctx.beginPath(); ctx.ellipse(h.x, BY(h.y, z), R, R * S, 0, 0, Math.PI); ctx.stroke(); ctx.strokeStyle = 'rgba(90,168,255,0.6)'; ctx.lineWidth = 0.03; ctx.stroke(); }
    }
    // two long streams of snow winding round you
    function ribbons(ctx, I, h, front) {
      const t = I.t, P = new Path2D(), Q = new Path2D(), L = new Path2D();
      for (let r = 0; r < 2; r++) {
        let pen = false;
        const sp = r ? -0.55 : 0.7, base = t * sp + r * Math.PI;
        for (let i = 0; i < 46; i++) {
          const u = i / 45, a = base - u * (r ? -2.6 : 2.6), rad = 2.5 + 0.5 * Math.sin(u * 3 + t * 0.6 + r) + r * 0.5;
          if ((Math.sin(a) > 0) !== front) { pen = false; continue; }
          const z = 0.5 + (r ? 4.2 - u * 3.2 : 0.8 + u * 3.6) + Math.sin(t * 1.4 + u * 5) * 0.25;
          const x = h.x + Math.cos(a) * rad, y = BY(h.y + Math.sin(a) * rad * 0.9, h.z + z), w = Math.sin(Math.PI * u), sz = 0.07 + 0.13 * w * (0.6 + 0.4 * A.hash(i * 3 + r));
          if (pen) L.lineTo(x, y); else L.moveTo(x, y); pen = true;
          const tgt = i % 3 ? P : Q;
          tgt.moveTo(x + sz, y); tgt.arc(x, y, sz, 0, TAU);
          if (i % 2 === 0) { const ox = Math.sin(i * 7.3 + r) * 0.25, oy = Math.cos(i * 4.1) * 0.2; tgt.moveTo(x + ox + sz * 0.6, y + oy); tgt.arc(x + ox, y + oy, sz * 0.6, 0, TAU); }
        }
      }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(200,235,255,0.3)'; ctx.lineWidth = 0.5; ctx.stroke(L);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 0.14; ctx.stroke(L);
      ctx.lineCap = 'butt';
      ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill(P);
      ctx.fillStyle = 'rgba(170,220,255,0.95)'; ctx.fill(Q);
    }
    function flakeUpd(p, dt) { p.z -= p.vf * dt; p.x += Math.sin(p.age * 0.9 + p.ph) * dt * 0.35; p.rot += p.vr * dt; if (p.z < p.gz) p.life = 0; }
    function flakeDraw(ctx, p, bx, by, a) {
      ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.scale(p.r, p.r);
      ctx.lineCap = 'round'; ctx.strokeStyle = A.rgb(DEEP, 0.35 * a); ctx.lineWidth = 0.22; ctx.stroke(FLAKE);
      ctx.strokeStyle = A.rgb('#ffffff', 0.95 * a); ctx.lineWidth = 0.09; ctx.stroke(FLAKE);
      ctx.restore();
    }
    function spearDraw(ctx, I, h, s, front) {
      const st = I.st, g = s.g;
      if (g <= 0.01 || (s.y > h.y) !== front) return;
      const bx = s.x, by = BY(s.y, h.z), tx = bx + s.lean * g, ty = BY(s.y, h.z + s.h * g), w = s.w;
      ctx.fillStyle = 'rgba(190,235,255,0.88)'; ctx.beginPath(); ctx.moveTo(bx - w, by); ctx.lineTo(tx, ty); ctx.lineTo(bx, by + w * 0.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(110,180,240,0.88)'; ctx.beginPath(); ctx.moveTo(bx + w, by); ctx.lineTo(tx, ty); ctx.lineTo(bx, by + w * 0.3); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(bx - w, by); ctx.lineTo(tx, ty); ctx.stroke();
    }
    function shardUpd(p, dt) { p.vz -= 12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += dt * 7; if (p.z < p.gz) { p.z = p.gz; p.vz *= -0.25; p.vx *= 0.5; p.vy *= 0.5; } }
    function shardDraw(ctx, p, bx, by, a) { ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.fillStyle = A.rgb(p.c, 0.9 * a); ctx.beginPath(); ctx.moveTo(0, -p.r); ctx.lineTo(p.r * 0.5, p.r * 0.6); ctx.lineTo(-p.r * 0.5, p.r * 0.6); ctx.closePath(); ctx.fill(); ctx.restore(); }
    function breathUpd(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += dt * 0.2; }
    function breathDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb('#ffffff', 0.35 * a * (1 - p.age / p.life)); ctx.beginPath(); ctx.arc(bx, by, 0.12 + p.age * 0.5, 0, TAU); ctx.fill(); }
    SIG.wintercrown = {
      plateZ: 8.2,
      view: { k: 0.62, y: -1.8 },
      init(I, st) { st.ct = PER - 2.2; st.fs = 0; st.steps = []; st.lx = null; st.ly = 0; st.sp = []; st.snap = 0; st.br = 0; },
      tint() { return { c: [214, 242, 255], k: 0.4, e: 0.2, ol: 1.2 }; },
      light(I) { return { r: 10, c: '#bfe8ff', f: 0.55 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.snap = 0; }
        // great flakes drifting down
        st.fs += dt * 4.5 * I.q;
        while (st.fs > 1) { st.fs -= 1; const a = Math.random() * TAU, r = A.rnd(0.5, 6); I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.9, z: h.z + A.rnd(6, 9), gz: h.z, vf: A.rnd(0.9, 1.6), life: 9, fin: 0.6, r: A.rnd(0.3, 0.68), rot: Math.random() * TAU, vr: A.rnd(-0.8, 0.8), ph: Math.random() * TAU, upd: flakeUpd, draw: flakeDraw }); }
        // frost blooms where you step
        if (st.lx === null) { st.lx = h.x; st.ly = h.y; }
        if (Math.hypot(h.x - st.lx, h.y - st.ly) > 0.75) { st.lx = h.x; st.ly = h.y; st.steps.push({ x: h.x + A.rnd(-0.3, 0.3), y: h.y + A.rnd(-0.3, 0.3), age: 0, r: A.rnd(0.7, 1.2), rot: Math.random() * TAU }); }
        for (const s of st.steps) s.age += dt;
        st.steps = st.steps.filter((s) => s.age < 7);
        // the cold snap: a ring of spears running outward
        if (st.ct < 0.05 && !st.snap) {
          st.snap = 1; st.sp = [];
          for (let ring = 0; ring < 3; ring++) { const R = 2.2 + ring * 2, n = 10 + ring * 6; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + ring * 0.3 + A.rnd(-0.08, 0.08); st.sp.push({ x: h.x + Math.cos(a) * R, y: h.y + Math.sin(a) * R * 0.92, d: R, h: A.rnd(1.6, 3.2) * (1 - ring * 0.15), w: A.rnd(0.2, 0.32), lean: Math.cos(a) * A.rnd(0.2, 0.5), g: 0, gone: 0 }); } }
          st.sp.sort((a, b) => a.y - b.y);
          I.glitchAmt = Math.max(I.glitchAmt, 0.15);
        }
        for (const s of st.sp) {
          const on = st.ct * 9 - s.d;
          s.g = on <= 0 ? 0 : Math.min(1, on / 0.8);
          if (st.ct > 2.3 + s.d * 0.06 && !s.gone) {
            s.gone = 1;
            if (!h.preview) for (let k = 0; k < 3 * I.q; k++) I.add({ x: s.x, y: s.y, z: h.z + A.rnd(0.2, s.h), gz: h.z, vx: A.rnd(-1.5, 1.5), vy: A.rnd(-1.5, 1.5), vz: A.rnd(1, 4), life: A.rnd(0.7, 1.2), r: A.rnd(0.08, 0.16), rot: Math.random() * TAU, c: k % 2 ? '#ffffff' : ICE, upd: shardUpd, draw: shardDraw });
          }
        }
        st.sp = st.sp.filter((s) => !s.gone);
        // breath on the cold air
        st.br -= dt;
        if (st.br <= 0 && !h.preview) {
          st.br = A.rnd(1.6, 2.6);
          const yw = yawOf(h), fx = Math.cos(yw), fy = Math.sin(yw);
          for (let k = 0; k < 4; k++) I.add({ x: h.x + fx * 0.6, y: h.y + fy * 0.6, z: h.z + 3.3, vx: fx * A.rnd(0.6, 1.1), vy: fy * A.rnd(0.6, 1.1), life: A.rnd(0.8, 1.2), upd: breathUpd, draw: breathDraw });
        }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 7);
        g.addColorStop(0, 'rgba(235,248,255,0.55)'); g.addColorStop(0.6, 'rgba(215,240,255,0.35)'); g.addColorStop(1, 'rgba(215,240,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fill();
        ctx.lineCap = 'round';
        ctx.save(); ctx.rotate(Math.sin(t * 0.1) * 0.05);
        ctx.strokeStyle = 'rgba(90,168,255,0.3)'; ctx.lineWidth = 0.09; ctx.stroke(FROST);
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 0.035; ctx.stroke(FROST);
        ctx.restore();
        // a six-fold star under you
        ctx.save(); ctx.scale(1.6, 1.6); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.03; ctx.stroke(BLOOM); ctx.restore();
        ctx.restore();
        // where you have stepped
        for (const s of st.steps) {
          const a = s.age < 0.3 ? s.age / 0.3 : s.age > 5.5 ? 1 - (s.age - 5.5) / 1.5 : 1;
          ctx.save(); K.ground(ctx, s.x, s.y, h.z); ctx.rotate(s.rot); ctx.scale(s.r * Math.min(1, s.age * 4), s.r * Math.min(1, s.age * 4));
          ctx.strokeStyle = A.rgb('#ffffff', 0.8 * a); ctx.lineWidth = 0.05; ctx.lineCap = 'round'; ctx.stroke(BLOOM);
          ctx.restore();
        }
        if (st.ct < 1.6) { ctx.save(); K.ground(ctx, h.x, h.y, h.z); const e = st.ct / 1.6, r = 1 + K.ease(e) * 9; K.add(ctx); ctx.strokeStyle = A.rgb('#ffffff', 0.8 * (1 - e)); ctx.lineWidth = 0.25 * (1 - e) + 0.05; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); K.norm(ctx); ctx.restore(); }
      },
      back(ctx, I, h) {
        const st = I.st;
        for (const s of st.sp) spearDraw(ctx, I, h, s, false);
        ribbons(ctx, I, h, false);
        crown(ctx, I, h, false);
      },
      front(ctx, I, h) {
        const st = I.st;
        crown(ctx, I, h, true);
        ribbons(ctx, I, h, true);
        for (const s of st.sp) spearDraw(ctx, I, h, s, true);
      },
    };
  }

  // =====================================================================
  // MIRAGE — copies of you stand about in the heat, each on a patch of water that isn't there,
  // upside down in it, wavering. They move as you move; walk up to one and it blows away as sand.
  // Ahead of you, always just out of reach, lies an oasis under two real palms. The air around you
  // wavers. You shade your eyes and look for it. Every so often the heat breaks: every copy pours
  // into sand and runs back into you.
  // =====================================================================
  {
    const SAND = '#ffd88a', SKY = '#8af0ff', PER = 9;
    // draw what you look like this frame into a canvas of its own, tinted like a heat mirage
    function grab(ctx, h, st) {
      const fz = h.faces; if (!fz || !fz.length) return;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const f of fz) { const q = f.pts; for (let i = 0; i < q.length; i += 2) { if (q[i] < x0) x0 = q[i]; if (q[i] > x1) x1 = q[i]; if (q[i + 1] < y0) y0 = q[i + 1]; if (q[i + 1] > y1) y1 = q[i + 1]; } }
      x0 -= 0.1; y0 -= 0.1; x1 += 0.1; y1 += 0.1;
      const k = Math.min(48, Math.abs(ctx.getTransform().a) || 22), w = Math.ceil((x1 - x0) * k), hh = Math.ceil((y1 - y0) * k);
      if (w < 3 || hh < 3) return;
      const cv = st.cv || (st.cv = document.createElement('canvas'));
      if (cv.width < w || cv.height < hh) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, hh); }
      const g = cv.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height);
      g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); g.lineJoin = 'round'; g.lineWidth = h.lw || 0.05;
      for (const f of fz) { const q = f.pts; g.beginPath(); g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); g.fillStyle = f.fill || '#888'; g.fill(); if (f.stroke) { g.strokeStyle = f.stroke; g.stroke(); } }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
      const gr = g.createLinearGradient(0, 0, 0, hh);
      gr.addColorStop(0, 'rgba(255,230,170,0.35)'); gr.addColorStop(0.6, 'rgba(255,200,140,0.3)'); gr.addColorStop(1, 'rgba(140,240,255,0.65)');
      g.fillStyle = gr; g.fillRect(0, 0, w, hh);
      g.globalCompositeOperation = 'source-over';
      st.gw = w; st.gh = hh; st.ox = x0 - h.x; st.oy = y0 - BY(h.y, h.z); st.ww = x1 - x0; st.wh = y1 - y0;
    }
    // a copy, drawn in wavering slices, standing on water with its reflection under it
    function ghost(ctx, I, h, g) {
      const st = I.st, t = I.t;
      if (!st.cv || !st.gw) return;
      const k = g.age < 0.6 ? g.age / 0.6 : 1, out = g.out > 0 ? 1 - g.out : 1, a = k * out;
      if (a <= 0.01) return;
      const gx = g.x, gy = BY(g.y, h.z), bx = gx + st.ox, by = gy + st.oy, N = 12;
      // the water it stands on
      ctx.save(); ctx.translate(gx, gy); ctx.scale(1, S);
      const W = 1.6 * (0.7 + 0.3 * k);
      const wg = ctx.createRadialGradient(0, 0, 0, 0, 0, W);
      wg.addColorStop(0, A.rgb('#a8f4ff', 0.75 * a)); wg.addColorStop(0.7, A.rgb('#6ad8f0', 0.5 * a)); wg.addColorStop(1, A.rgb('#6ad8f0', 0));
      ctx.fillStyle = wg; ctx.beginPath(); ctx.ellipse(0, 0, W, W * 0.62, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = A.rgb('#ffffff', 0.7 * a); ctx.lineWidth = 0.05;
      for (let i = 0; i < 3; i++) { const y = -0.4 + i * 0.4, ww = W * (0.75 - Math.abs(y) * 0.5); ctx.beginPath(); ctx.moveTo(-ww, y); for (let j = 1; j <= 8; j++) ctx.lineTo(-ww + j * (2 * ww / 8), y + Math.sin(t * 4 + j + i * 2 + g.ph) * 0.05); ctx.stroke(); }
      ctx.restore();
      // its reflection, upside down and broken up
      ctx.save(); ctx.beginPath(); ctx.ellipse(gx, gy, W, W * 0.62 * S, 0, 0, TAU); ctx.clip();
      ctx.globalAlpha = 0.5 * a;
      for (let i = 0; i < N; i++) {
        const sy = (i / N) * st.gh, sh = st.gh / N, dx = Math.sin(t * 6 + i * 1.3 + g.ph) * 0.12;
        // slice i of the copy goes, flipped, at depth (N - i)
        ctx.save(); ctx.translate(bx + dx, gy + (1 - (i + 1) / N) * st.wh * 0.55); ctx.scale(1, -0.55);
        ctx.drawImage(st.cv, 0, sy, st.gw, sh + 0.5, 0, -st.wh / N, st.ww, st.wh / N + 0.01);
        ctx.restore();
      }
      ctx.restore();
      // the copy itself
      ctx.save(); ctx.globalAlpha = 0.82 * a;
      for (let i = 0; i < N; i++) {
        const sy = (i / N) * st.gh, sh = st.gh / N, sp = g.out > 0 ? (i % 2 ? 1 : -1) * g.out * 1.2 : 0, dx = Math.sin(t * 7 + i * 0.9 + g.ph) * 0.06 * (0.4 + i / N) + sp;
        ctx.drawImage(st.cv, 0, sy, st.gw, sh + 0.5, bx + dx, by + (i / N) * st.wh, st.ww, st.wh / N + 0.01);
      }
      ctx.restore();
      K.add(ctx); K.glow(ctx, '#ffe2a0', gx, BY(g.y, h.z + 1.8), 1.8, 0.25 * a); K.norm(ctx);
    }
    function sandUpd(p, dt) {
      if (p.home) { const f = Math.min(1, dt * 3.5); p.x += (p.tx - p.x) * f; p.y += (p.ty - p.y) * f; p.z += (p.tz - p.z) * f; }
      else { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= 1.5 * dt; if (p.z < p.gz) { p.z = p.gz; p.vz = 0; } }
    }
    function sandDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(p.c, 0.9 * a); ctx.fillRect(bx - p.r, by - p.r, p.r * 2, p.r * 2); }
    function blow(I, h, g, home) {
      for (let i = 0; i < 40 * I.q; i++) {
        I.add({ x: g.x + A.rnd(-0.5, 0.5), y: g.y + A.rnd(-0.3, 0.3), z: h.z + A.rnd(0.2, 4.2), gz: h.z, vx: A.rnd(1.2, 3.4), vy: A.rnd(-0.8, 0.8), vz: A.rnd(-0.3, 0.8), home, tx: h.x + A.rnd(-0.3, 0.3), ty: h.y, tz: h.z + A.rnd(0.5, 3.5), life: A.rnd(0.8, 1.4), r: A.rnd(0.035, 0.075), c: Math.random() < 0.7 ? SAND : '#ffb070', upd: sandUpd, draw: sandDraw });
      }
    }
    // a palm tree, solid: a ringed trunk that bends and sways, a crown of folded fronds, coconuts
    const LW = [-0.5, 0.36, 0.79];
    const litW = (a, b, qx, qy) => 1.4 * prj(LW, qx, qy);
    const TPAL = [{ hi: [222, 178, 120], mid: [164, 122, 74], lo: [84, 56, 30] }, { hi: [204, 158, 102], mid: [144, 104, 60], lo: [72, 48, 24] }];
    const LEAF = [[92, 196, 112], [40, 116, 70]];
    function palm(I, h, bx, by, H, lx, ph, out) {
      const t = I.t, n = 9, P = [], sw = Math.sin(t * 1.3 + ph) * 0.1 + Math.sin(t * 3.1 + ph) * 0.03;
      for (let i = 0; i <= n; i++) { const u = i / n, k = u * u; P.push({ p: [bx + (lx + sw) * k * H * 0.3, by - 0.1 * k * H * 0.3, h.z + H * u], r: 0.21 - 0.08 * u }); }
      const Q = [];
      tubeQ(P, Q, null, litW);
      for (const it of Q) { it.pal = TPAL[it.i % 2]; out.push(it); }
      const T = P[n].p, nf = I.q < 0.7 ? 6 : 7, m = I.q < 0.7 ? 5 : 7;
      for (let k = 0; k < nf; k++) {
        const az = (k / nf) * TAU + ph + Math.sin(t * 1.5 + k) * 0.05, dx = Math.cos(az), dy = Math.sin(az), len = 1.55 + (k % 2) * 0.35;
        const sx = -dy, sy = dx;
        let prev = null;
        for (let j = 0; j <= m; j++) {
          const s = j / m, w = 0.34 * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.08)), 0.7) * (j % 2 ? 1 : 0.62);
          const c = [T[0] + dx * len * s, T[1] + dy * len * s, T[2] + len * (0.5 * s - 1.05 * s * s) + Math.sin(t * 2.2 + k + s * 3) * 0.04 * s];
          const L = [c[0] + sx * w, c[1] + sy * w, c[2] - w * 0.4], R = [c[0] - sx * w, c[1] - sy * w, c[2] - w * 0.4];
          if (prev) {
            for (const [e0, e1] of [[prev.L, L], [prev.R, R]]) {
              // one half of the folded leaf: its normal decides its shade and which side you see
              const ux = c[0] - prev.c[0], uy = c[1] - prev.c[1], uz = c[2] - prev.c[2], vx = e0[0] - prev.c[0], vy = e0[1] - prev.c[1], vz = e0[2] - prev.c[2];
              let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
              const vd = ny * C + nz * S, top = (vd >= 0) === (nz >= 0), sg = vd >= 0 ? 1 : -1, lam = Math.max(0, (nx * LW[0] + ny * LW[1] + nz * LW[2]) * sg);
              const col = A.mul(LEAF[top ? 0 : 1], 0.6 + 0.55 * lam);
              out.push({ d: ((prev.c[1] + c[1]) * C + (prev.c[2] + c[2]) * S) / 2 + 0.001, fill: A.rgb(col), poly: [prev.c[0], BY(prev.c[1], prev.c[2]), c[0], BY(c[1], c[2]), e1[0], BY(e1[1], e1[2]), e0[0], BY(e0[1], e0[2])] });
            }
          }
          prev = { c, L, R };
        }
      }
      for (let k = 0; k < 3; k++) { const a = ph * 2 + k * 2.1, c = [T[0] + Math.cos(a) * 0.2, T[1] + Math.sin(a) * 0.2, T[2] - 0.2]; out.push({ d: c[1] * C + c[2] * S, ball: [c[0], BY(c[1], c[2]), 0.16] }); }
    }
    function solidDraw(ctx, Q) {
      Q.sort((a, b) => a.d - b.d);
      ctx.lineJoin = 'round';
      for (const it of Q) {
        if (it.pal) tubeDraw(ctx, it);
        else if (it.ball) { const [x, y, r] = it.ball, g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, 0, x, y, r); g.addColorStop(0, '#b07a3e'); g.addColorStop(1, '#3e240c'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
        else { const q = it.poly; ctx.fillStyle = it.fill; ctx.strokeStyle = it.fill; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[2], q[3]); ctx.lineTo(q[4], q[5]); ctx.lineTo(q[6], q[7]); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      }
    }
    function palms(ctx, I, h, front) {
      const st = I.st;
      if ((st.py > h.y) !== front || st.oa < 0.03) return;
      const Q = [];
      palm(I, h, st.px - 2.3, st.py - 0.45, 3.4, -0.55, 0, Q);
      palm(I, h, st.px + 2.4, st.py - 0.2, 2.8, 0.6, 2, Q);
      ctx.globalAlpha = Math.min(1, st.oa * 1.05);
      solidDraw(ctx, Q);
      ctx.globalAlpha = 1;
    }
    function oasis(ctx, I, h, a) {
      const st = I.st, t = I.t, cx = st.px, cy = st.py, k = (0.8 + 0.2 * Math.sin(t * 2.3)) * a, W = 2.5, H = 1.3;
      ctx.save(); K.ground(ctx, cx, cy, h.z);
      ctx.fillStyle = A.rgb('#e8c890', 0.5 * k); ctx.beginPath(); ctx.ellipse(0, 0.12, W + 0.35, H + 0.25, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 0, W, H, 0, 0, TAU);
      const g = ctx.createLinearGradient(0, -H, 0, H);
      g.addColorStop(0, A.rgb('#b8f6ff', 0.85 * k)); g.addColorStop(1, A.rgb('#3aa8d8', 0.8 * k));
      ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.strokeStyle = A.rgb('#ffffff', 0.7 * k); ctx.lineWidth = 0.05;
      for (let i = 0; i < 5; i++) { const y = -H + (i + 0.5) * (2 * H / 5), ph = t * 3 + i; ctx.beginPath(); ctx.moveTo(-W, y); for (let j = 1; j <= 10; j++) ctx.lineTo(-W + j * (2 * W / 10), y + Math.sin(ph + j) * 0.07); ctx.stroke(); }
      ctx.restore();
      ctx.strokeStyle = A.rgb('#fff0c8', 0.6 * k); ctx.lineWidth = 0.07; ctx.beginPath(); ctx.ellipse(0, 0, W, H, 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    // the air over the hot sand really does waver: everything behind you, around your feet, is
    // redrawn in thin rows pushed side to side, fading out at the edges
    function shimmer(ctx, I, h) {
      const st = I.st, t = I.t;
      if (I.q < 0.7 || h.preview) return;
      const sn = K.snap(ctx, h.x - 4.4, BY(h.y - 2.6, h.z + 1.5), h.x + 4.4, BY(h.y + 2.8, h.z));
      if (!sn) return;
      const cv = st.hc || (st.hc = document.createElement('canvas'));
      if (cv.width < sn.w || cv.height < sn.h) { cv.width = Math.max(cv.width, sn.w); cv.height = Math.max(cv.height, sn.h); }
      const g = cv.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height);
      const n = 28, sh = sn.h / n, amp = 0.075 * sn.k;
      for (let i = 0; i < n; i++) {
        const y = i * sh, dx = Math.sin(t * 6.5 + i * 1.15) * amp * (0.55 + 0.45 * Math.sin(t * 1.7 + i * 0.45));
        g.drawImage(sn.cv, 0, y, sn.w, sh + 1, dx, y + Math.sin(t * 4 + i * 0.7) * 0.35, sn.w, sh + 1);
      }
      g.globalCompositeOperation = 'destination-in';
      const sy = sn.h / sn.w;
      g.translate(sn.w / 2, sn.h * 0.55); g.scale(1, sy);
      const rg = g.createRadialGradient(0, 0, 0, 0, 0, sn.w / 2);
      rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(0.55, 'rgba(0,0,0,0.9)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.fillRect(-sn.w / 2, -sn.h * 0.55 / sy, sn.w, sn.h / sy);
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(cv, 0, 0, sn.w, sn.h, sn.x, sn.y, sn.w, sn.h); ctx.restore();
    }
    // heat rising off the ground in ribbons, close about you
    function heat(ctx, I, h, front) {
      const t = I.t;
      ctx.lineCap = 'round';
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU + 0.3, r = 1.7 + A.hash(i * 3.1) * 1.1;
        if ((Math.sin(a) > 0) !== front) continue;
        const x = h.x + Math.cos(a) * r, y0 = BY(h.y + Math.sin(a) * r * 0.8, h.z), ph = (t * 0.35 + A.hash(i * 5.3)) % 1, L = 2.6;
        ctx.strokeStyle = A.rgb(i % 2 ? '#ffffff' : '#ffe0a0', 0.32 * Math.sin(Math.PI * ph)); ctx.lineWidth = 0.08;
        ctx.beginPath();
        for (let j = 0; j <= 12; j++) { const u = j / 12, z = (ph * 2 + u) * L * 0.6, xx = x + Math.sin(t * 3 + u * 7 + i) * 0.16 * u; j ? ctx.lineTo(xx, y0 - z * C) : ctx.moveTo(xx, y0 - z * C); }
        ctx.stroke();
      }
      ctx.lineCap = 'butt';
    }
    SIG.mirage = {
      plateZ: 8,
      view: { k: 0.6, y: -2 },
      init(I, st) { st.ct = PER - 2.5; st.gh0 = []; st.spawn = 0; st.broke = 0; st.px = null; st.py = 0; st.oa = 1; st.home = 0; st.quiet = 0; },
      tint() { return { c: [255, 226, 172], k: 0.32, e: 0.16, ol: 1.2 }; },
      light(I) { return { r: 9, c: '#ffd88a', f: 0.6 }; },
      // when the heat breaks you open your arms and the sand runs back into you
      pose(I) {
        const b = I.st.home || 0;
        if (b < 0.01) return {};
        const cur = (I.mant && I.mant.cur) || {}, m = (k, v) => (cur[k] || 0) * (1 - b) + v * b;
        return { armL: m('armL', 1.25), armLside: m('armLside', 0.95), armR: m('armR', 1.25), armRside: m('armRside', -0.95), look: m('look', 0.32), lean: m('lean', -0.1) };
      },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.broke = 0; }
        st.home = st.ct < 1.4 ? Math.sin(Math.PI * st.ct / 1.4) : 0;
        // the oasis, always ahead of you and out of reach; it fades when you rush at it
        const yw = yawOf(h), tx = h.x + Math.cos(yw) * 5.0, ty = h.y + Math.sin(yw) * 4.6;
        if (st.px === null) { st.px = tx; st.py = ty; }
        const f = Math.min(1, dt * 1.2); st.px += (tx - st.px) * f; st.py += (ty - st.py) * f;
        const near = Math.hypot(st.px - h.x, st.py - h.y);
        st.oa += ((near < 3.0 ? 0.25 : 1) - st.oa) * Math.min(1, dt * 3);
        // copies of you, standing about in the heat
        for (const g of st.gh0) { g.age += dt; if (g.out > 0) g.out += dt * 1.4; }
        for (const g of st.gh0) if (!g.out && (Math.hypot(g.x - h.x, g.y - h.y) < 1.8 || g.age > g.life)) { g.out = 0.01; if (!h.preview) blow(I, h, g, false); }
        st.gh0 = st.gh0.filter((g) => g.out < 1);
        st.spawn -= dt; st.quiet -= dt;
        const live = st.gh0.filter((g) => !g.out).length;
        if (st.quiet <= 0 && ((st.spawn <= 0 && live < 3) || live < 2)) {
          st.spawn = A.rnd(0.9, 1.8);
          let best = null;
          for (let tries = 0; tries < 6; tries++) {
            const a = Math.random() * TAU, r = A.rnd(3.2, 4.4), x = h.x + Math.cos(a) * r, y = h.y + Math.max(-1.2, Math.sin(a) * r * 0.8);
            const d = Math.min(...st.gh0.map((g) => Math.hypot(g.x - x, g.y - y)), Math.hypot(st.px - x, st.py - y), 99);
            if (!best || d > best.d) best = { x, y, d };
          }
          st.gh0.push({ x: best.x, y: best.y, age: h.preview || st.gh0.length < 2 ? 0.6 : 0, life: A.rnd(5, 8), out: 0, ph: Math.random() * TAU });
        }
        // the heat breaks
        if (st.ct < 0.1 && !st.broke) {
          st.broke = 1; st.quiet = 2.2;
          for (const g of st.gh0) if (!g.out) { g.out = 0.01; if (!h.preview) blow(I, h, g, true); }
        }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 3.2);
        g.addColorStop(0, 'rgba(255,214,140,0.55)'); g.addColorStop(0.7, 'rgba(255,190,110,0.32)'); g.addColorStop(1, 'rgba(255,190,110,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, TAU); ctx.fill();
        // ripples in the sand
        ctx.strokeStyle = 'rgba(190,130,60,0.38)'; ctx.lineWidth = 0.06;
        for (let i = 0; i < 5; i++) { const y = -2.2 + i * 1.1; ctx.beginPath(); let on = false; for (let j = 0; j <= 12; j++) { const x = -3 + j * 0.5, yy = y + Math.sin(j * 0.9 + i * 1.7) * 0.15; if (Math.hypot(x, yy) > 2.7) { on = false; continue; } on ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); on = true; } ctx.stroke(); }
        // sand running over the ground in the wind
        ctx.strokeStyle = 'rgba(255,240,200,0.6)'; ctx.lineWidth = 0.05; ctx.lineCap = 'round';
        for (let i = 0; i < 7; i++) { const y = -2.2 + (i / 7) * 4.6 + Math.sin(i * 2.3) * 0.2, ph = (t * (0.5 + A.hash(i) * 0.4) + A.hash(i * 3.3)) % 1, x = -3 + ph * 6, len = 0.8 + A.hash(i * 7) * 0.8; if (Math.hypot(x, y) > 2.8) continue; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len * 0.5, y - 0.12, x + len, y); ctx.stroke(); }
        ctx.lineCap = 'butt';
        if (st.ct < 1.4) { const e = st.ct / 1.4; K.add(ctx); ctx.strokeStyle = A.rgb('#ffe8b0', 0.7 * (1 - e)); ctx.lineWidth = 0.25 * (1 - e) + 0.05; ctx.beginPath(); ctx.arc(0, 0, 1 + K.ease(e) * 4, 0, TAU); ctx.stroke(); K.norm(ctx); }
        ctx.restore();
        oasis(ctx, I, h, st.oa);
      },
      solidBack(ctx, I, h) {
        const st = I.st;
        shimmer(ctx, I, h);
        palms(ctx, I, h, false);
        for (const g of st.gh0) if (g.y <= h.y) ghost(ctx, I, h, g);
      },
      solidFront(ctx, I, h) {
        const st = I.st;
        for (const g of st.gh0) if (g.y > h.y) ghost(ctx, I, h, g);
        palms(ctx, I, h, true);
      },
      back(ctx, I, h) { heat(ctx, I, h, false); },
      front(ctx, I, h) { heat(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st;
        grab(ctx, h, st);
        if (st.ct < 1) { K.add(ctx); K.glow(ctx, '#ffe8b0', h.x, BY(h.y, h.z + 2), 2.4 + st.ct * 3, 0.4 * (1 - st.ct)); K.norm(ctx); }
      },
    };
  }

  // =====================================================================
  // DAYDREAM — you are asleep on a cloud. One big, solid, puffy cloud carries you at waist height,
  // a rainbow stands over it like a toy, a real arch with thickness, and paper planes loop the
  // loop about you. At the foot of the cloud a little fence stands, and sheep hop over it and are
  // counted. Bubbles drift up and so do your z's. Every so often you roll over in your sleep, and
  // the cloud gives under you.
  // =====================================================================
  {
    const PER = 10;
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const PJ = (p) => [p[0], BY(p[1], p[2])];
    const LT = nrm([-0.4, 0.45, 0.8]);
    // shaded puffs, drawn once and stamped
    const TINT = ['#f6dcef', '#dcebf8', '#f8f0d6', '#dcd6e6'], SPR = [];
    function sprite(k) {
      if (SPR[k]) return SPR[k];
      const cv = document.createElement('canvas'); cv.width = cv.height = 96;
      const c = cv.getContext('2d'), g = c.createRadialGradient(36, 30, 3, 48, 48, 47);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#fefcff'); g.addColorStop(0.84, TINT[k]); g.addColorStop(0.95, A.rgb(TINT[k], 0.85)); g.addColorStop(1, A.rgb(TINT[k], 0));
      c.fillStyle = g; c.beginPath(); c.arc(48, 48, 47.5, 0, TAU); c.fill();
      return (SPR[k] = cv);
    }
    // the cloud, in its own frame: u along you (head at +u), v across, w up from the ground
    const PUFF = [];
    for (let i = 0; i < 11; i++) {
      const u = -2.8 + i * 0.58;
      for (const s of [-1, 1]) PUFF.push({ u: u + A.hash(i * 3.1 + s) * 0.2, v: s * (0.95 + A.hash(i * 5.3 + s) * 0.2), w: 1.15 + A.hash(i * 7.7 + s) * 0.18, r: 0.58 + A.hash(i * 2.2 + s) * 0.22, k: (i + (s > 0 ? 1 : 0)) % 3, ph: A.hash(i * 4.9 + s) * TAU });
      PUFF.push({ u, v: (A.hash(i * 9.1) - 0.5) * 0.3, w: 1.05, r: 0.72, k: i % 3, ph: i });
      if (i % 2 === 0) PUFF.push({ u: u + 0.2, v: (A.hash(i * 4.1) - 0.5) * 0.8, w: 0.62, r: 0.62, k: (i + 2) % 3, ph: i * 2 });
    }
    for (let i = 0; i < 9; i++) PUFF.push({ u: -2.6 + i * 0.68, v: (i % 2 ? 0.55 : -0.55) + (A.hash(i * 6.3) - 0.5) * 0.2, w: 1.32, r: 0.7 + A.hash(i * 8.1) * 0.15, k: (i + 1) % 3, ph: i * 3 });
    PUFF.push({ u: -3.35, v: 0, w: 1.05, r: 0.75, k: 0, ph: 1 }, { u: 3.45, v: 0.1, w: 1.1, r: 0.8, k: 1, ph: 2 }, { u: 3.0, v: -0.7, w: 1.4, r: 0.6, k: 2, ph: 3 }, { u: 3.0, v: 0.75, w: 1.35, r: 0.6, k: 0, ph: 4 });
    const frame = (h) => { const d = K.dirs(h); return { R: [d.rx, d.ry], F: [d.fx, d.fy] }; };
    const at = (h, fr, u, v, w) => [h.x + fr.R[0] * u + fr.F[0] * v, h.y + fr.R[1] * u + fr.F[1] * v, h.z + w];
    function cloud(ctx, I, h) {
      const st = I.st, t = I.t, fr = frame(h), L = [];
      for (const p of PUFF) {
        if (I.q < 0.7 && p.w < 0.8) continue;
        const sq = 1 + 0.07 * st.rw * Math.sin(t * 9 + p.ph), P = at(h, fr, p.u, p.v, p.w + 0.05 * Math.sin(t * 0.9 + p.ph) - 0.08 * st.rw);
        L.push({ P, r: p.r * sq, k: p.k, d: P[1] * C + P[2] * S });
      }
      L.sort((a, b) => a.d - b.d);
      // a soft belly of shade under it, then the puffs, far to near
      const c0 = at(h, fr, 0.1, 0, 0.75), ang = Math.atan2(fr.R[1] * S, fr.R[0]);
      ctx.fillStyle = 'rgba(170,140,200,0.3)'; ctx.beginPath(); ctx.ellipse(c0[0], BY(c0[1], c0[2]), 3.5 * Math.hypot(fr.R[0], fr.R[1] * S), 1.2, ang, 0, TAU); ctx.fill();
      for (const q of L) { const p = PJ(q.P); ctx.drawImage(sprite(q.k), p[0] - q.r, p[1] - q.r, q.r * 2, q.r * 2); }
    }
    // the rainbow: seven bands of a toy arch standing behind you, with a top and a face
    const RB = ['#ffb8c8', '#ffd4a8', '#fff2a8', '#c8f5c0', '#b8e8ff', '#c4c4ff', '#e4c0ff'];
    const AR0 = 3.35, AW = 0.14, AT = 0.21, AV = -1.3, AU = 0.2, AZ = 1.75, AN = 28;
    function arch(ctx, I, h, front) {
      const fr = frame(h), cY = h.y + fr.F[1] * AV + fr.R[1] * AU;
      if ((cY > h.y) !== front) return;
      const R3 = [fr.R[0], fr.R[1], 0], F3 = [fr.F[0], fr.F[1], 0];
      const pt = (th, r, s) => { const c = Math.cos(th) * r, z = Math.sin(th) * r; return PJ(at(h, fr, AU + c, AV + s * AT, AZ + z)); };
      const vis = (th) => R3[1] * Math.cos(th) * C + Math.sin(th) * S;
      const sd = F3[1] >= 0 ? 1 : -1; // the face turned to us
      const rIn = AR0 - AW * 7;
      // the underside, where it shows
      ctx.fillStyle = A.rgb(A.mix(RB[6], '#7a6a9a', 0.3));
      ctx.beginPath();
      for (let i = 0; i < AN; i++) {
        const a = (i / AN) * Math.PI, b = ((i + 1) / AN) * Math.PI;
        if (-vis((a + b) / 2) <= 0) continue;
        const p0 = pt(a, rIn, -1), p1 = pt(b, rIn, -1), p2 = pt(b, rIn, 1), p3 = pt(a, rIn, 1);
        ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.closePath();
      }
      ctx.fill();
      // the top of the arch
      ctx.fillStyle = A.rgb(A.mix(RB[0], '#ffffff', 0.3));
      ctx.beginPath();
      for (let i = 0; i < AN; i++) {
        const a = (i / AN) * Math.PI - 0.002, b = ((i + 1) / AN) * Math.PI + 0.002;
        if (vis((a + b) / 2) <= 0) continue;
        const p0 = pt(a, AR0, -1), p1 = pt(b, AR0, -1), p2 = pt(b, AR0, 1), p3 = pt(a, AR0, 1);
        ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.closePath();
      }
      ctx.fill();
      // the face: one band of colour after another
      for (let k = 0; k < 7; k++) {
        const r0 = AR0 - k * AW, r1 = r0 - AW - 0.01;
        ctx.fillStyle = RB[k]; ctx.beginPath();
        for (let i = 0; i <= AN; i++) { const p = pt((i / AN) * Math.PI, r0, sd); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
        for (let i = AN; i >= 0; i--) { const p = pt((i / AN) * Math.PI, r1, sd); ctx.lineTo(p[0], p[1]); }
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.035; ctx.beginPath();
      for (let i = 0; i <= AN; i++) { const p = pt((i / AN) * Math.PI, AR0, sd); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
      ctx.stroke();
      // little clouds where its feet stand
      for (const s of [-1, 1]) for (const [du, dv, dz, r, k] of [[0, -0.25, 0.1, 0.5, 1], [0.35 * s, 0.25, 0, 0.45, 0], [-0.3 * s, 0.2, 0.05, 0.42, 2]]) {
        const P = at(h, fr, AU + s * (AR0 - AW * 3.5) + du, AV + dv, AZ + dz), p = PJ(P);
        ctx.drawImage(sprite(k), p[0] - r, p[1] - r, r * 2, r * 2);
      }
    }
    // the fence at the foot of the cloud, and the sheep that hop it
    const FU = -2.75, FZ = 1.86, SC = 0.55;
    function fence(ctx, h, fr) {
      ctx.lineCap = 'round';
      const post = (u) => { const b = PJ(at(h, fr, u, 0, FZ)), tp = PJ(at(h, fr, u, 0, FZ + 0.62)); ctx.strokeStyle = '#a07858'; ctx.lineWidth = 0.13; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(tp[0], tp[1]); ctx.stroke(); ctx.strokeStyle = '#ecc8a0'; ctx.lineWidth = 0.08; ctx.stroke(); };
      for (const u of [FU - 0.45, FU, FU + 0.45]) post(u);
      for (const z of [0.25, 0.48]) {
        const a = PJ(at(h, fr, FU - 0.5, 0, FZ + z)), b = PJ(at(h, fr, FU + 0.5, 0, FZ + z));
        ctx.strokeStyle = '#a07858'; ctx.lineWidth = 0.11; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        ctx.strokeStyle = '#f2d0aa'; ctx.lineWidth = 0.06; ctx.stroke();
      }
      ctx.lineCap = 'butt';
    }
    const WOOL = [[-0.25, 0, 0.4, 0.22], [0, 0, 0.44, 0.24], [0.22, 0, 0.4, 0.2], [-0.1, -0.13, 0.32, 0.2], [-0.1, 0.13, 0.32, 0.2], [0.12, -0.12, 0.32, 0.19], [0.12, 0.12, 0.32, 0.19]];
    function sheep(ctx, I, h, fr, s) {
      const u = s.u, v = 1.6 - u * 3.2, j = v < 0.5 && v > -0.5 ? Math.sin(Math.PI * (0.5 - v)) : 0, fade = Math.min(1, u * 6, (1 - u) * 6);
      if (fade <= 0) return;
      const base = at(h, fr, FU + 0.05, v, FZ + 0.06 + j * 0.75), fw = [-fr.F[0], -fr.F[1], 0], sd = [fr.R[0], fr.R[1], 0];
      const P = (a, b, c) => [base[0] + (fw[0] * a + sd[0] * b) * SC, base[1] + (fw[1] * a + sd[1] * b) * SC, base[2] + c * SC];
      ctx.globalAlpha = fade;
      ctx.strokeStyle = '#2a2430'; ctx.lineWidth = 0.07; ctx.lineCap = 'round'; ctx.beginPath();
      const kick = j > 0 ? 0.12 : 0.04 * Math.sin(I.t * 14 + s.n);
      for (const [a, b] of [[-0.18, -0.1], [-0.18, 0.1], [0.16, -0.1], [0.16, 0.1]]) { const p = PJ(P(a, b, 0.25)), q = PJ(P(a + (a > 0 ? kick : -kick), b, j > 0 ? 0.08 : 0)); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
      ctx.stroke(); ctx.lineCap = 'butt';
      const parts = WOOL.map(([a, b, c, r]) => ({ P: P(a, b, c), r: r * SC, k: 3 })).concat([{ P: P(0.42, 0, 0.44), r: 0.14 * SC, k: -1 }]);
      parts.sort((a, b) => a.P[1] * C + a.P[2] * S - (b.P[1] * C + b.P[2] * S));
      for (const q of parts) {
        const p = PJ(q.P);
        if (q.k < 0) { ctx.fillStyle = '#3a3240'; ctx.beginPath(); ctx.arc(p[0], p[1], q.r * 1.15, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(p[0] - q.r * 0.3, p[1] - q.r * 0.35, q.r * 0.35, 0, TAU); ctx.fill(); }
        else ctx.drawImage(sprite(3), p[0] - q.r, p[1] - q.r, q.r * 2, q.r * 2);
      }
      ctx.globalAlpha = 1;
      // counted as it goes over
      if (u > 0.5 && u < 0.88) {
        const k = Math.min(1, (u - 0.5) * 8) * Math.min(1, (0.88 - u) * 8), p = PJ(at(h, fr, FU, 0, FZ + 1.4 + (u - 0.5) * 1.6));
        ctx.font = '700 0.5px Fredoka, Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = A.rgb('#ffffff', k); ctx.strokeStyle = A.rgb('#b070d0', k); ctx.lineWidth = 0.09;
        ctx.strokeText(String(s.n), p[0], p[1]); ctx.fillText(String(s.n), p[0], p[1]);
      }
    }
    function flock(ctx, I, h, front) {
      const st = I.st, fr = frame(h), fy = h.y + fr.R[1] * FU;
      if ((fy > h.y + 0.2) === front) fence(ctx, h, fr);
      for (const s of st.sh) { const v = 1.6 - s.u * 3.2, y = fy + fr.F[1] * v; if ((y > h.y + 0.2) === front) sheep(ctx, I, h, fr, s); }
    }
    // paper planes, real folded ones, flying round you and now and then looping the loop
    const PLANE = [{ R: 3.1, z: 3.2, w: 0.5, ph: 0, col: '#ffd0ec', lp: 0 }, { R: 3.7, z: 4.1, w: -0.42, ph: 2.6, col: '#cfeaff', lp: 3.4 }];
    function planeAt(h, p, t) {
      const phi = t * p.w + p.ph, cp = Math.cos(phi), sp = Math.sin(phi), dir = Math.sign(p.w);
      const T = [-sp * dir, cp * dir, 0], lc = ((t + p.lp) % 7) / 1.7, psi = lc < 1 ? TAU * K.ease(lc) : 0, Lr = 0.9;
      return { pos: [h.x + cp * p.R + T[0] * Math.sin(psi) * Lr, h.y + sp * p.R + T[1] * Math.sin(psi) * Lr, h.z + p.z + (1 - Math.cos(psi)) * Lr + 0.25 * Math.sin(t * 1.3 + p.ph)], psi, T, cp, sp };
    }
    function planes(ctx, I, h, front) {
      const t = I.t;
      for (const p of PLANE) {
        const a = planeAt(h, p, t), b = planeAt(h, p, t + 0.03), pos = a.pos;
        if ((pos[1] > h.y) !== front) continue;
        const fwd = nrm(sub(b.pos, pos));
        let up = a.psi > 0 ? nrm([-a.T[0] * Math.sin(a.psi), -a.T[1] * Math.sin(a.psi), Math.cos(a.psi)]) : nrm([-a.cp * 0.35, -a.sp * 0.35, 1]);
        const sd = nrm(cross(fwd, up)); up = cross(sd, fwd);
        const add = (o, v, k) => [o[0] + v[0] * k, o[1] + v[1] * k, o[2] + v[2] * k];
        const N = add(pos, fwd, 0.42), Tc = add(pos, fwd, -0.32), WL = add(add(Tc, sd, -0.3), up, 0.05), WR = add(add(Tc, sd, 0.3), up, 0.05), Kp = add(add(pos, fwd, -0.18), up, -0.14);
        // the dotted line it leaves
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        for (let k = 1; k < 8; k += I.q < 0.7 ? 2 : 1) { const q = PJ(planeAt(h, p, t - k * 0.09).pos); ctx.globalAlpha = 1 - k / 8; ctx.beginPath(); ctx.arc(q[0], q[1], 0.045, 0, TAU); ctx.fill(); }
        ctx.globalAlpha = 1;
        const F = [[N, Tc, WL, 1], [N, WR, Tc, 1], [N, Kp, Tc, 0.8]].map((f) => ({ f, d: (f[0][1] + f[1][1] + f[2][1]) * C + (f[0][2] + f[1][2] + f[2][2]) * S }));
        F.sort((x, y) => x.d - y.d);
        for (const { f } of F) {
          const n = nrm(cross(sub(f[1], f[0]), sub(f[2], f[0]))), lit = Math.abs(dot(n, LT)), q0 = PJ(f[0]), q1 = PJ(f[1]), q2 = PJ(f[2]);
          ctx.fillStyle = A.rgb(A.mix(A.mix(p.col, '#8a7aa0', 0.35), '#ffffff', (0.25 + 0.75 * lit) * f[3]));
          ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(150,120,180,0.5)'; ctx.lineWidth = 0.018; ctx.stroke();
        }
      }
    }
    function bubUpd(p, dt) { p.z += p.vz * dt; p.x += Math.sin(p.age * 1.6 + p.ph) * dt * 0.3; }
    function bubDraw(ctx, p, bx, by, a) {
      const k = p.age / p.life;
      if (k > 0.93) { const e = (k - 0.93) / 0.07; ctx.strokeStyle = A.rgb('#ffffff', 0.8 * (1 - e)); ctx.lineWidth = 0.03; ctx.beginPath(); ctx.arc(bx, by, p.r * (1 + e), 0, TAU); ctx.stroke(); return; }
      ctx.fillStyle = A.rgb('#ffffff', 0.12 * a); ctx.beginPath(); ctx.arc(bx, by, p.r, 0, TAU); ctx.fill();
      ctx.lineWidth = 0.035;
      ctx.strokeStyle = A.rgb('#ffb8f0', 0.8 * a); ctx.beginPath(); ctx.arc(bx, by, p.r, 0.2 + p.ph, 2.4 + p.ph); ctx.stroke();
      ctx.strokeStyle = A.rgb('#b8f0ff', 0.8 * a); ctx.beginPath(); ctx.arc(bx, by, p.r, 2.4 + p.ph, 4.4 + p.ph); ctx.stroke();
      ctx.strokeStyle = A.rgb('#fff8b8', 0.8 * a); ctx.beginPath(); ctx.arc(bx, by, p.r, 4.4 + p.ph, 6.5 + p.ph); ctx.stroke();
      ctx.fillStyle = A.rgb('#ffffff', 0.9 * a); ctx.beginPath(); ctx.ellipse(bx - p.r * 0.35, by - p.r * 0.4, p.r * 0.22, p.r * 0.13, -0.6, 0, TAU); ctx.fill();
    }
    function zUpd(p, dt) { p.z += dt * 0.7; p.x += dt * 0.3; }
    function zDraw(ctx, p, bx, by, a) {
      const s = (0.3 + p.age * 0.25) * p.big;
      ctx.font = '700 ' + s.toFixed(2) + 'px Fredoka, Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = A.rgb('#ffffff', a); ctx.strokeStyle = A.rgb('#b070d0', 0.7 * a); ctx.lineWidth = 0.05; ctx.strokeText('z', bx, by); ctx.fillText('z', bx, by);
    }
    const roAt = (c) => (c < 0.9 ? K.ease(c / 0.9) : c < 3.2 ? 1 : c < 4.1 ? 1 - K.ease((c - 3.2) / 0.9) : 0);
    SIG.daydream = {
      plateZ: 7.2,
      view: { k: 0.6, y: -2.2 },
      init(I, st) { st.ct = PER - 1.5; st.ro = 0; st.rw = 0; st.sh = []; st.n = 0; st.sp = 0; st.bs = 0; st.zs = 0; },
      tint() { return { c: [255, 238, 250], k: 0.3, e: 0.22, ol: 1.2 }; },
      light() { return { r: 10, c: '#ffd8f4', f: 0.55 }; },
      // rolling over onto your side, curling up, and back again
      pose(I) {
        const b = I.st.ro || 0;
        if (b < 0.01) return {};
        const cur = (I.mant && I.mant.cur) || {}, m = (k, v) => (cur[k] || 0) * (1 - b) + v * b;
        return { lean: m('lean', -0.2), dz: m('dz', 0.85), armL: m('armL', 1.25), armLside: m('armLside', -0.2), armR: m('armR', 1.1), armRside: m('armRside', 0.25), legL: m('legL', 0.75), legR: m('legR', 0.45), look: m('look', -0.15) };
      },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        const r0 = st.ro; st.ro = roAt(st.ct);
        st.rw += (Math.min(1, Math.abs(st.ro - r0) / dt * 0.8) - st.rw) * Math.min(1, dt * 6);
        st.sp -= dt;
        if (st.sp <= 0) { st.sp = 1.9; st.sh.push({ u: 0, n: ++st.n }); }
        for (const s of st.sh) s.u += dt * 0.3;
        st.sh = st.sh.filter((s) => s.u < 1);
        st.bs += dt * 3 * I.q;
        while (st.bs > 1) { st.bs -= 1; const a = Math.random() * TAU, r = A.rnd(1, 4); I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.9, z: h.z + A.rnd(1.5, 2.5), vz: A.rnd(0.5, 1.1), life: A.rnd(3, 5), r: A.rnd(0.14, 0.3), ph: Math.random() * TAU, upd: bubUpd, draw: bubDraw }); }
        st.zs -= dt;
        if (st.zs <= 0 && !h.preview) { st.zs = 1.1; const p = K.head(h, 0.4); I.add({ x: p[0], y: p[1], z: p[2] + 0.5, life: 2.2, fin: 0.3, big: st.ro > 0.5 ? 1.5 : 1, upd: zUpd, draw: zDraw }); }
      },
      ground(ctx, I, h) {
        const fr = frame(h);
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 3.4);
        g.addColorStop(0, 'rgba(255,220,250,0.34)'); g.addColorStop(0.6, 'rgba(210,240,255,0.26)'); g.addColorStop(1, 'rgba(255,250,220,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, TAU); ctx.fill();
        // the cloud's shadow
        ctx.fillStyle = 'rgba(150,110,190,0.22)'; ctx.beginPath(); ctx.ellipse(fr.R[0] * 0.1, fr.R[1] * 0.1, 3.6, 1.45, Math.atan2(fr.R[1], fr.R[0]), 0, TAU); ctx.fill();
        ctx.restore();
      },
      solidBack(ctx, I, h) { arch(ctx, I, h, false); cloud(ctx, I, h); flock(ctx, I, h, false); planes(ctx, I, h, false); },
      solidFront(ctx, I, h) { arch(ctx, I, h, true); flock(ctx, I, h, true); planes(ctx, I, h, true); },
    };
  }
})();
