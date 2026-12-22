'use strict';
/* Aurafall — hand-built signatures for Shatterpoint, Supernova and Fragmented. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const lerp = A.lerp;

  // =====================================================================
  // SHATTERPOINT — the exact place reality cracked, and you are the impact.
  // A dome of glass round you, already broken: its pieces hang in the air at every depth, each
  // a real slab with an edge you can see, bending the world seen through it. Every few seconds
  // they fly home, the cracks close, and you punch it apart again.
  // =====================================================================
  {
    const RS = 3.3, CZ = 3.3, TH = 0.13;
    const TE = [0, 0.5, 1.0, 1.5, 2.0, 2.55], NS = [4, 8, 10, 10, 9], KN = 18;
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const HV = nrm([-0.4 + 0, 0.25 + C, 0.85 + S]); // half way between the light (up, left) and the camera
    // the crack lines round the dome: jagged rings, shared by the pieces above and below them
    const EJ = TE.map((_, e) => { const a = []; for (let k = 0; k < KN; k++) a.push((A.hash(e * 17.3 + k * 3.7) - 0.5) * 2); return a; });
    const edgeT = (e, ph) => {
      if (!e) return 0;
      const u = ((((ph / TAU) % 1) + 1) % 1) * KN, k = Math.floor(u), f = u - k;
      return TE[e] + (EJ[e][k] * (1 - f) + EJ[e][(k + 1) % KN] * f) * (e === TE.length - 1 ? 0.17 : 0.09);
    };
    const dir = (th, ph) => [Math.sin(th) * Math.cos(ph) * RS, Math.sin(th) * Math.sin(ph) * RS, Math.cos(th) * RS];
    // rotation of v about unit axis k by angle a
    const rot = (v, k, a) => {
      const c = Math.cos(a), s = Math.sin(a), d = dot(k, v) * (1 - c), x = crs(k, v);
      return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d];
    };
    const rz = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; };
    const SHD = [];
    for (let b = 0; b < NS.length; b++) {
      const n = NS[b], w = TAU / n, at = [], ab = [];
      for (let j = 0; j <= n; j++) {
        const jj = j % n, base = jj * w + b * 0.37, wrap = j === n ? TAU : 0;
        at.push(base + (A.hash(b * 7.1 + jj * 2.3) - 0.5) * w * 0.35 + wrap);
        ab.push(base + (A.hash(b * 5.3 + jj * 4.9) - 0.5) * w * 0.35 + wrap);
      }
      for (let j = 0; j < n; j++) {
        const pts = [];
        if (!b) pts.push(dir(0, 0));
        else for (let k = 0; k <= 2; k++) { const ph = lerp(at[j], at[j + 1], k / 2); pts.push(dir(edgeT(b, ph), ph)); }
        for (let k = 0; k <= 2; k++) { const ph = lerp(ab[j + 1], ab[j], k / 2); pts.push(dir(edgeT(b + 1, ph), ph)); }
        const ctr = [0, 0, 0];
        for (const p of pts) { ctr[0] += p[0] / pts.length; ctr[1] += p[1] / pts.length; ctr[2] += p[2] / pts.length; }
        const nn = nrm(ctr), t1 = nrm(crs([0, 0, 1], nn)), t2 = crs(nn, t1);
        const i = SHD.length, hs = (q) => A.hash(i * 13.7 + q * 5.1);
        SHD.push({
          ctr, L: pts.map((p) => { const d = [p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]]; return [dot(d, t1), dot(d, t2), dot(d, nn)]; }),
          F: [t1, t2, nn], ph: Math.atan2(ctr[1], ctr[0]),
          ro: 1.25 + hs(1) * 0.36, zo: (hs(2) - 0.5) * 0.8, w: 0.14 + hs(3) * 0.12,
          ax: nrm([hs(4) - 0.5, hs(5) - 0.5, hs(6) - 0.5]), sp: (0.35 + hs(7) * 0.55) * (hs(8) < 0.5 ? -1 : 1), a0: hs(9) * 2.4,
          bob: hs(10) * TAU, lag: 0.35 + hs(11) * 0.65,
        });
      }
    }
    // the cycle, in seconds from the moment the dome bursts
    const BU = 1.3, G0 = 6.2, GU = 1.0, HIT = 7.75, CYC = 7.9;
    const wrapA = (a) => a - Math.round(a / TAU) * TAU;
    const eOut = (x) => 1 - Math.pow(1 - x, 3);
    function bitUpd(p, dt, I, h) { p.vz -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += (p.vr || 0) * dt; if (p.z < h.z) { p.z = h.z; p.vz *= -0.3; p.vx *= 0.5; p.vy *= 0.5; } }
    function bitDraw(ctx, p, bx, by, a) {
      ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot);
      ctx.fillStyle = A.rgb(p.c, a * 0.75); ctx.beginPath(); ctx.moveTo(0, -p.sz); ctx.lineTo(p.sz * 0.7, p.sz * 0.5); ctx.lineTo(-p.sz * 0.6, p.sz * 0.4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = A.rgb('#ffffff', a); ctx.lineWidth = 0.02; ctx.stroke();
      ctx.restore();
    }
    // the outline of a few points (the slab's silhouette: both faces and the edge between)
    function hull(P) {
      P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lo = [], up = [];
      for (const p of P) { while (lo.length > 1 && x(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length > 1 && x(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
      lo.pop(); up.pop();
      return lo.concat(up);
    }
    // where every piece is this frame: out in the air (m = 1), or home in the dome (m = 0)
    function place(I, h) {
      const st = I.st, u = st.u, t = I.t;
      let m, gath = false;
      if (u < BU) m = eOut(u / BU);
      else if (u < G0) m = 1;
      else if (u < G0 + GU) { m = 1 - K.ease((u - G0) / GU); gath = true; }
      else m = 0;
      st.m = m;
      const oc = st.oc, cz = h.z + CZ, out = [];
      for (let i = 0; i < SHD.length; i++) {
        const s = SHD[i];
        // turned about its own axis and carried round; on the way home it unwinds the short way
        const ta = gath ? st.fa[i] * m : (oc * s.sp + s.a0) * m, oa = gath ? st.fd[i] * m : oc * s.w * m;
        const cx = lerp(h.x, st.lx, m * s.lag), cy = lerp(h.y, st.ly, m * s.lag);
        const a = s.ph + oa, hx = s.ctr[0], hy = s.ctr[1], hz = s.ctr[2];
        // out in the air the dome is still there, only blown wider, every piece turning on its own
        // pieces right in front of you hang further out, so you can be seen through the gap
        const fr0 = Math.max(0, Math.sin(a)), hr = Math.hypot(hx, hy) * s.ro * (1 + 0.5 * fr0 * fr0 * (1 - 0.6 * Math.abs(Math.cos(a)))), oz = Math.max(0.7 - CZ, hz * s.ro * 0.9 + s.zo);
        const px = lerp(hx, Math.cos(a) * hr, m), py = lerp(hy, Math.sin(a) * hr, m), pz = lerp(hz, oz + Math.sin(t * 0.8 + s.bob) * 0.3, m);
        const f = s.F.map((v) => rz(rot(v, s.ax, ta), oa));
        const c = [cx + px, cy + py, cz + pz];
        const w = s.L.map((l) => [c[0] + f[0][0] * l[0] + f[1][0] * l[1] + f[2][0] * l[2], c[1] + f[0][1] * l[0] + f[1][1] * l[1] + f[2][1] * l[2], c[2] + f[0][2] * l[0] + f[1][2] * l[1] + f[2][2] * l[2]]);
        out.push({ i, c, w, n: f[2], d: c[1] * C + c[2] * S });
      }
      out.sort((a, b) => a.d - b.d);
      st.P = out;
    }
    function drawShard(ctx, I, s, sn) {
      const st = I.st, n = s.n, f = n[1] * C + n[2] * S, sg = f < 0 ? -1 : 1, af = Math.abs(f);
      const ox = n[0] * TH * 0.5 * sg, oy = n[1] * TH * 0.5 * sg, oz = n[2] * TH * 0.5 * sg;
      const F = [], B = [];
      for (const p of s.w) { F.push([p[0] + ox, BY(p[1] + oy, p[2] + oz)]); B.push([p[0] - ox, BY(p[1] - oy, p[2] - oz)]); }
      const fl = st.fl ? st.fl[s.i] : 0, m = st.m;
      // the edge: the slab seen through its thickness, green-white like real glass
      const HU = hull(F.concat(B));
      K.poly(ctx, HU);
      ctx.fillStyle = `rgba(150,232,222,${0.42 + (1 - af) * 0.3})`; ctx.fill();
      // light split into colours along the cut edge, shifting as it turns
      ctx.strokeStyle = `hsla(${((s.i * 47 + I.t * 50 + af * 160) % 360) | 0},100%,78%,${0.35 + 0.3 * (1 - af)})`; ctx.lineWidth = 0.035; ctx.stroke();
      // the face: the world behind it, bent
      const nx = n[0] * sg, ny = (n[1] * S - n[2] * C) * sg;
      ctx.save(); K.poly(ctx, F); ctx.clip();
      if (sn) K.paste(ctx, sn, nx * 0.55, ny * 0.55);
      else { ctx.fillStyle = 'rgba(40,70,90,0.28)'; ctx.fill(); }
      const cx = (F[0][0] + F[F.length >> 1][0]) / 2, cy = (F[0][1] + F[F.length >> 1][1]) / 2, gx = 0.5 + nx * 1.3, gy = -0.5 + ny * 1.3;
      const g = ctx.createLinearGradient(cx - gx, cy - gy, cx + gx, cy + gy);
      g.addColorStop(0, 'rgba(232,248,255,0.24)'); g.addColorStop(0.45, 'rgba(232,248,255,0)'); g.addColorStop(0.75, 'rgba(255,90,240,0.07)'); g.addColorStop(1, 'rgba(90,255,255,0.16)');
      ctx.fillStyle = g; ctx.fill();
      const sp = Math.pow(Math.max(0, n[0] * sg * HV[0] + n[1] * sg * HV[1] + n[2] * sg * HV[2]), 22);
      const fr = Math.pow(1 - af, 3) * 0.3;
      if (sp + fr > 0.02) { ctx.fillStyle = `rgba(255,255,255,${Math.min(0.6, sp * 0.6 + fr)})`; ctx.fill(); }
      ctx.restore();
      // the cut edge round the face, split into colour like light through a prism
      ctx.lineJoin = 'round';
      K.poly(ctx, F);
      if (I.q >= 0.7) {
        ctx.save(); ctx.translate(0.035, 0); ctx.strokeStyle = 'rgba(255,90,240,0.32)'; ctx.lineWidth = 0.04; ctx.stroke(); ctx.translate(-0.07, 0); ctx.strokeStyle = 'rgba(90,255,255,0.32)'; ctx.stroke(); ctx.restore();
      }
      const ea = m < 0.02 && st.u > G0 + GU ? 0.25 : 0.6;
      ctx.strokeStyle = `rgba(255,255,255,${Math.min(1, ea + sp * 0.4 + fl)})`; ctx.lineWidth = 0.032 + fl * 0.05; ctx.stroke();
      if (fl > 0.05) { K.add(ctx); ctx.strokeStyle = A.rgb('#5affff', fl * 0.55); ctx.lineWidth = 0.16; ctx.stroke(); K.norm(ctx); }
      if (sp > 0.5) {
        let top = F[0]; for (const p of F) if (p[1] < top[1]) top = p;
        K.add(ctx); ctx.fillStyle = A.rgb('#ffffff', (sp - 0.5) * 2); K.flare(ctx, top[0], top[1], 0.35 + sp * 0.5, 0.08, 0.4); ctx.fill(); K.norm(ctx);
      }
    }
    function shards(ctx, I, h, front) {
      const st = I.st;
      if (!st.P) return;
      const db = h.y * C + (h.z + 3) * S, list = st.P.filter((s) => (s.d > db) === front);
      if (!list.length) return;
      let sn = null;
      if (I.q >= 0.7) {
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (const s of list) for (const p of s.w) { const y = BY(p[1], p[2]); if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        sn = K.snap(ctx, x0 - 0.8, y0 - 0.8, x1 + 0.8, y1 + 0.8);
      }
      // the pieces in front of you are a little thinner, so you still read through them
      if (front) ctx.globalAlpha = 0.85;
      for (const s of list) drawShard(ctx, I, s, sn);
      ctx.globalAlpha = 1;
    }
    // ---- particle layers: cracks of light running through the air round the dome, loose glass
    // dust glittering, small splinters turning slowly further out, glints off the slabs, the
    // flash where your fist lands with a spray of sparks, and the shock going out through the air
    // and over the ground
    const DC = (I, h) => [h.x, h.y, h.z + CZ];
    const crackEnds = (I, h) => { let a = Math.random() * TAU; if (Math.sin(a) > 0.4) a += Math.PI; const z = (Math.random() - 0.3) * 2.6, r = RS * (1.05 + Math.random() * 0.5), b = a + (Math.random() - 0.5) * 0.9; return [[h.x + Math.cos(a) * r, h.y + Math.sin(a) * r * 0.9, h.z + CZ + z], [h.x + Math.cos(b) * r * 1.1, h.y + Math.sin(b) * r, h.z + CZ + z + (Math.random() - 0.5) * 2]]; };
    const HITP = (I, h) => (I.st.hit ? I.st.hit.p : DC(I, h));
    const struck = (I) => (I.st.hit && I.st.hit.t < 0.15 ? 1 : 0);
    const spVfx = () => [
      { kind: 'glow', side: -1, at: DC, r: 6.5, sy: 1, color: '#8af0ff', alpha: 0.08 },
      { kind: 'arc', every: [0.25, 0.6], life: 0.5, ends: crackEnds, jag: 0.45, seg: 8, width: [0.05, 0.03], color: ['#ffffff', '#9aeaff'], alpha: [0.85, 0.85], glow: 1.6, core: 1 },
      { local: 1, at: DC, shape: { k: 'shell', r: RS * 1.3 }, rate: 16, life: [0.8, 1.6], speed: [0.05, 0.2], tex: 'dust', size: 0.06, alpha: [0, 1, 0], pick: ['#ffffff', '#c8f8ff', '#ffd0f8'] },
      { local: 1, at: DC, shape: { k: 'shell', r: RS * 1.05 }, rate: 10, life: [0.3, 0.6], tex: 'glint', size: [0, 0.26, 0], alpha: [0, 1, 0], color: ['#ffffff'] },
      { add: 0, solid: 1, local: 1, at: DC, shape: { k: 'shell', r: RS * 1.75 }, rate: 4, prewarm: 4, life: [3, 4.5], orbit: 0.2, speed: [0.05, 0.15], tex: 'shard', size: [0, 0.34, 0.34, 0], sj: [0.6, 1.6], alpha: [0, 0.9, 0.9, 0], pick: ['#c8f4ff', '#a8e8f0', '#e8fcff'], rot: [0, TAU], spin: [-1.5, 1.5] },
      { kind: 'glow', at: HITP, r: 3, sy: 1, color: '#e8fcff', alpha: 0.7, when: (I) => I.st.fx || 0 },
      { at: HITP, shape: { k: 'sphere', r: 0.2 }, rate: 500, life: [0.4, 0.8], speed: [4, 10], drag: 1.5, tex: 'spark', size: [0.16, 0.1, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#9aeaff', '#ffb0f0'], when: struck },
      { kind: 'ring', at: DC, fire: (I) => { const b = struck(I), f = b && !I.st._sh; I.st._sh = b; return f; }, life: 1.1, r: [RS, 11], alpha: [0.6, 0.2, 0], width: [0.16, 0.06, 0.02], color: ['#ffffff', '#9aeaff', '#3a8aaa'] },
      { kind: 'ring', ground: 1, fire: (I) => { const b = struck(I), f = b && !I.st._sg; I.st._sg = b; return f; }, life: 1.6, r: [1.5, 10], alpha: [0.5, 0.2, 0], width: [0.14, 0.05, 0.02], color: ['#ffffff', '#9aeaff', '#2a5a7a'] },
    ];
    SIG.shatterpoint = {
      vfx: spVfx,
      reach: { rx: 15, up: 20, dn: 10 },
      plateZ: 13.5,
      view: { k: 0.5, y: -3.8 },
      init(I, st) { st.u = BU; st.oc = BU; st.fa = []; st.fd = []; st.fl = SHD.map(() => 0); st.m = 1; st.fx = 0; st.hit = null; },
      tint() { return { c: [232, 248, 255], k: 0.22, e: 0.2 }; },
      light(I) { return { r: 9, c: '#bff8ff', f: 0.7 + (I && I.st ? I.st.fx * 0.6 : 0) }; },
      pose(I) {
        const st = I.st, cur = (I.mant && I.mant.cur) || {}, u = st.u;
        // wind up as the pieces come home, hold, punch, then let it go
        const w = u >= G0 ? K.ease(cl((u - G0) / GU)) * (1 - cl((u - (HIT - 0.12)) / 0.1)) : 0;
        const p = u >= HIT - 0.14 ? K.ease(cl((u - (HIT - 0.14)) / 0.12)) : u < 1.1 ? 1 - K.ease(cl((u - 0.45) / 0.65)) : 0;
        if (w <= 0 && p <= 0) return {};
        const o = {}, mix = (key, v, k) => { o[key] = (o[key] !== undefined ? o[key] : cur[key] || 0) * (1 - k) + v * k; };
        mix('armR', -0.9, w); mix('armRside', -0.4, w); mix('armL', 0.75, w); mix('armLside', 0.2, w); mix('lean', -0.14, w); mix('roll', -0.08, w); mix('look', 0.12, w);
        mix('armR', 1.55, p); mix('armRside', 0.08, p); mix('armL', -0.55, p); mix('armLside', 0.35, p); mix('lean', 0.3, p); mix('roll', 0.06, p); mix('look', -0.05, p);
        return o;
      },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12;
        if (st.lx === undefined) { st.lx = h.x; st.ly = h.y; }
        const lk = 1 - Math.exp(-3.5 * dt);
        st.lx += (h.x - st.lx) * lk; st.ly += (h.y - st.ly) * lk;
        const was = st.u;
        // walking keeps the pieces out; the dome only closes while you stand
        if (!(mv && st.u >= G0 - 0.5 && st.u < G0)) st.u += dt;
        st.oc += dt;
        if (was < G0 && st.u >= G0) for (let i = 0; i < SHD.length; i++) { st.fa[i] = wrapA(st.oc * SHD[i].sp + SHD[i].a0); st.fd[i] = wrapA(st.oc * SHD[i].w); }
        // the cracks close as it locks together
        if (was < G0 + GU && st.u >= G0 + GU) for (let i = 0; i < SHD.length; i++) st.fl[i] = 0.7;
        // the punch lands: the crack runs out from your fist through every piece
        if (was < HIT && st.u >= HIT) {
          const d = K.dirs(h), hp = [h.x + d.fx * RS * 0.98, h.y + d.fy * RS * 0.98, h.z + CZ + 0.3];
          st.hit = { p: hp, t: 0 }; st.fx = 1;
          I.glitchAmt = Math.max(I.glitchAmt || 0, 0.18);
          for (let k = 0; k < 22; k++) I.add({ x: hp[0], y: hp[1], z: hp[2], vx: d.fx * A.rnd(2, 7) + A.rnd(-3, 3), vy: d.fy * A.rnd(2, 7) + A.rnd(-3, 3), vz: A.rnd(0, 5), life: A.rnd(0.7, 1.4), sz: A.rnd(0.07, 0.16), rot: Math.random() * TAU, vr: A.rnd(-9, 9), c: A.pick(['#e8f8ff', '#5affff', '#ff5af0']), upd: bitUpd, draw: bitDraw });
        }
        if (st.hit) {
          const H = st.hit; H.t += dt;
          for (let i = 0; i < SHD.length; i++) {
            const s = SHD[i], q = [h.x + s.ctr[0] - H.p[0], h.y + s.ctr[1] - H.p[1], h.z + CZ + s.ctr[2] - H.p[2]], dd = Math.hypot(q[0], q[1], q[2]);
            const wv = Math.exp(-Math.pow(dd - H.t * 32, 2) / 1.2);
            st.fl[i] = Math.max(st.fl[i], wv);
          }
          if (H.t > 1.2) st.hit = null;
        }
        if (st.u >= CYC) { st.u = 0; st.oc = 0; }
        for (let i = 0; i < SHD.length; i++) st.fl[i] = Math.max(0, st.fl[i] - dt * 2.2);
        st.fx = Math.max(0, st.fx - dt * 2.5);
        // a little glass dust falls off the pieces as you go
        if (mv && Math.random() < dt * 7 && st.P && st.P.length) {
          const s = st.P[(Math.random() * st.P.length) | 0];
          I.add({ x: s.c[0], y: s.c[1], z: s.c[2], vx: A.rnd(-0.5, 0.5), vy: A.rnd(-0.5, 0.5), vz: A.rnd(-1, 0.5), life: A.rnd(0.6, 1), sz: A.rnd(0.05, 0.1), rot: Math.random() * TAU, vr: A.rnd(-6, 6), c: A.pick(['#e8f8ff', '#5affff']), upd: bitUpd, draw: bitDraw });
        }
        place(I, h);
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        // the pieces' shadows, so you can tell how high each one hangs
        if (st.P) for (const s of st.P) {
          const hgt = s.c[2] - h.z, a = 0.16 * (1 - cl(hgt / 10));
          ctx.fillStyle = `rgba(10,20,40,${a})`; ctx.beginPath(); ctx.ellipse(s.c[0], BY(s.c[1], h.z), 0.55, 0.55 * S, 0, 0, TAU); ctx.fill();
        }
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        K.add(ctx); K.glow(ctx, '#5affff', 0, 0, 2.6, 0.16 + st.fx * 0.3); K.glow(ctx, '#ff5af0', 0.5, 0.3, 1.8, 0.1); K.norm(ctx);
        // the crack under your feet: the base, kept small
        ctx.lineJoin = 'miter';
        const rr = K.rng(909);
        for (let k = 0; k < 9; k++) {
          let a = (k / 9) * TAU + rr() * 0.4, r = 0.35;
          ctx.beginPath(); ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          const L = 1.4 + rr() * 1.3;
          while (r < L) { r += 0.3 + rr() * 0.3; a += (rr() - 0.5) * 0.3; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
          ctx.strokeStyle = 'rgba(20,30,40,0.4)'; ctx.lineWidth = 0.08; ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 0.028; ctx.stroke();
        }
        // the shock of the punch, running out along the ground
        if (st.hit && st.hit.t < 0.6) {
          const k = st.hit.t / 0.6;
          ctx.strokeStyle = A.rgb('#bff8ff', (1 - k) * 0.7); ctx.lineWidth = 0.08 * (1 - k) + 0.02;
          ctx.beginPath(); ctx.arc(0, 0, 0.8 + k * 6, 0, TAU); ctx.stroke();
        }
        ctx.restore();
      },
      back(ctx, I, h) { shards(ctx, I, h, false); },
      front(ctx, I, h) { shards(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st;
        // the moment it goes: light from the point of impact
        if (st.hit && st.hit.t < 0.5) {
          const k = st.hit.t / 0.5, p = st.hit.p, x = p[0], y = BY(p[1], p[2]);
          K.add(ctx);
          K.glow(ctx, '#ffffff', x, y, 1.2 + k * 3, (1 - k) * 0.85);
          K.glow(ctx, '#5affff', x - 0.2, y, 2 + k * 5, (1 - k) * 0.4); K.glow(ctx, '#ff5af0', x + 0.2, y, 2 + k * 5, (1 - k) * 0.35);
          ctx.fillStyle = A.rgb('#ffffff', 1 - k); K.flare(ctx, x, y, 2.2 + k * 2, 0.06, 0.3); ctx.fill();
          ctx.strokeStyle = A.rgb('#e8f8ff', (1 - k) * 0.8); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(x, y, 0.4 + k * 3.2, 0, TAU); ctx.stroke();
          K.norm(ctx);
        }
      },
    };
  }

  // =====================================================================
  // SUPERNOVA — you are the core of a star. A real burning ball holds you: you see its far wall
  // boiling behind you and, over you, only the hottest threads of its near side, turning the other
  // way. Its corona streams off it, loops of fire arch over the edge, broken crust circles it with
  // its hot side to the light, and one skin of itself after another is thrown off, gold, then rose,
  // then blue as it cools. It swells, turns white, falls in on itself as you curl up — and goes off,
  // flinging you open. The shock runs across the world, a nebula rings you, a pulsar sweeps the ground,
  // and a new star gathers.
  // =====================================================================
  {
    const PER = 18, UNST = 9.5, COLL = 12.2, TB = 12.9, REB = 16.2;
    const CAM = [0, C, S];
    const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    // turn a direction about the star's tilted axis
    const TL = 0.42, cT = Math.cos(TL), sT = Math.sin(TL);
    const spin = (v, a) => { const ca = Math.cos(a), sa = Math.sin(a), x = v[0] * ca - v[1] * sa, y = v[0] * sa + v[1] * ca, z = v[2]; return [x, y * cT - z * sT, y * sT + z * cT]; };
    // two shells of cells: [share of the radius, turn speed, colours hot/cool, strength]
    const SHELL = [
      { k: 1, w: 0.12, n: 40, hot: '#ffe0a0', cool: '#5a0e00', al: 0.55, s: 0.42 },
      { k: 0.74, w: -0.2, n: 24, hot: '#ffffff', cool: '#ff9a3a', al: 0.36, s: 0.36 },
    ];
    for (const sh of SHELL) {
      sh.c = [];
      for (let i = 0; i < sh.n; i++) { const z = 1 - (2 * (i + 0.5)) / sh.n, r = Math.sqrt(1 - z * z), th = i * 2.39996 + sh.k * 5; sh.c.push({ v: [Math.cos(th) * r, Math.sin(th) * r, z], s: 0.7 + A.hash(i * 3.1 + sh.k) * 0.6, hot: i % 3 !== 0 }); }
    }
    // loops of fire: two feet on the surface and an arch between them
    const LOOP = [];
    for (let i = 0; i < 7; i++) {
      const c = nrm([A.hash(i * 2.3) - 0.5, A.hash(i * 4.7) - 0.5, (A.hash(i * 6.1) - 0.5) * 1.4]);
      const tg = nrm([-c[1], c[0], 0.3 * (A.hash(i * 8.9) - 0.5)]), sp = 0.24 + A.hash(i * 9.7) * 0.18;
      LOOP.push({ f0: nrm([c[0] + tg[0] * sp, c[1] + tg[1] * sp, c[2] + tg[2] * sp]), f1: nrm([c[0] - tg[0] * sp, c[1] - tg[1] * sp, c[2] - tg[2] * sp]), h: 0.2 + A.hash(i * 11.3) * 0.26, ph: A.hash(i * 12.7) * TAU });
    }
    // the star's radius and heat through the cycle
    const RS = 1.45;
    const phase = (ct) => {
      if (ct < UNST) { const born = ct < 1.5 ? K.ease(ct / 1.5) : 1; return { R: RS * (lerp(0.5, 2.9, born) + Math.sin(ct * 1.7) * 0.08), hot: 0, un: 0 }; }
      if (ct < COLL) { const k = (ct - UNST) / (COLL - UNST); return { R: RS * (2.9 + k * 0.9 + Math.sin(ct * (14 + k * 30)) * 0.12 * k), hot: k, un: k }; }
      if (ct < TB) { const k = (ct - COLL) / (TB - COLL); return { R: RS * lerp(3.8, 0.1, k * k), hot: 1, un: 1, col: k }; }
      if (ct < REB) return { R: 0, hot: 1, rem: 1 };
      { const k = (ct - REB) / (PER - REB); return { R: RS * K.ease(k) * 0.6, hot: 0, born: k }; }
    };
    function streakUpd(p, dt) { const k = Math.max(0, 1 - 1.4 * dt); p.vx *= k; p.vy *= k; p.vz *= k; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
    function streakDraw(ctx, p, bx, by, a, k) {
      const ex = bx - p.vx * 0.07, ey = BY(p.y - p.vy * 0.07, p.z - p.vz * 0.07);
      ctx.strokeStyle = A.rgb(k < 0.3 ? '#ffffff' : p.c || '#ffb84a', a); ctx.lineWidth = p.sz; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(bx, by); ctx.stroke();
    }
    function plasmaDraw(ctx, p, bx, by, a, k) { K.glow(ctx, k < 0.35 ? '#ffd080' : '#ff5a1a', bx, by, p.sz * (1 + k * 1.5), a * 0.55); }
    function plasmaUpd(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
    // the loops: points in the world, each marked as on the near or far side of the star
    function loopPts(I, L, i) {
      const st = I.st, R = st.ph.R, c = st.C, rot = I.t * SHELL[0].w;
      const f0 = spin(L.f0, rot), f1 = spin(L.f1, rot), er = st.ei === i ? 1 + 3.2 * K.ease(st.ek) : 1, un = st.ph.un || 0;
      const hgt = L.h * (0.75 + 0.25 * Math.sin(I.t * 0.9 + L.ph)) * (1 + un * 0.7) * er, out = [];
      for (let k = 0; k <= 16; k++) {
        const u = k / 16, v = nrm([lerp(f0[0], f1[0], u), lerp(f0[1], f1[1], u), lerp(f0[2], f1[2], u)]), r = R * (1 + hgt * Math.sin(u * Math.PI));
        const p = [v[0] * r, v[1] * r, v[2] * r];
        out.push([c[0] + p[0], BY(c[1] + p[1], c[2] + p[2]), p[1] * C + p[2] * S]);
      }
      return out;
    }
    function loops(ctx, I, front) {
      const st = I.st, hot = st.ph.hot, t = I.t;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let i = 0; i < LOOP.length; i++) {
        const la = st.la[i];
        if (la <= 0.02) continue;
        const P = loopPts(I, LOOP[i], i), ea = st.ei === i ? 1 - cl((st.ek - 0.7) / 0.3) : 1;
        for (const [w, c, al] of [[0.55, hot > 0.5 ? '#ffd8a0' : '#ff3a10', 0.16], [0.24, hot > 0.5 ? '#fff0d0' : '#ff7a20', 0.4], [0.07, hot > 0.5 ? '#ffffff' : '#ffe0a0', 0.85]]) {
          ctx.strokeStyle = A.rgb(c, al * la * ea); ctx.lineWidth = w; ctx.beginPath();
          let on = false;
          for (let k = 0; k < P.length; k++) { const f = P[k][2] >= 0; if (f === front) { on ? ctx.lineTo(P[k][0], P[k][1]) : ctx.moveTo(P[k][0], P[k][1]); on = true; } else on = false; }
          ctx.stroke();
        }
        // plasma running along it
        const u = (t * 0.45 + LOOP[i].ph) % 1, q = P[Math.round(u * 16)];
        if ((q[2] >= 0) === front) K.glow(ctx, '#fff0c8', q[0], q[1], 0.55, 0.8 * la * ea);
      }
    }
    // ---- the ball itself: shaded pixel by pixel in a small picture, then drawn large
    const F = K.surf;
    const WALL = [F.ramp([[0, '#1c0204'], [0.22, '#5e0c04'], [0.45, '#c23608'], [0.64, '#ff7a14'], [0.82, '#ffc04a'], [1, '#fff2c4']]), F.ramp([[0, '#8a1a04'], [0.3, '#f07018'], [0.6, '#ffc860'], [1, '#ffffff']]), F.ramp([[0, '#141a5a'], [0.4, '#3a7ae0'], [0.75, '#b0e0ff'], [1, '#ffffff']])];
    const SKIN = [F.ramp([[0, '#d02a04'], [0.5, '#ff6a10'], [0.78, '#ffb038'], [1, '#fff0b8']]), F.ramp([[0, '#ff7a20'], [0.6, '#ffd070'], [1, '#ffffff']]), F.ramp([[0, '#2a50d0'], [0.6, '#90d0ff'], [1, '#ffffff']])];
    const wallL = F.curve((z) => 0.42 + 0.72 * z), skinV = F.curve((v) => (v - 0.42) * 3), skinA = F.curve((z) => 0.98 - 0.76 * z), skinU = F.curve((z) => 0.62 * Math.pow(1 - z, 3.2));
    // the skins it throws off cool as they go: gold, rose, violet, blue
    const COOL = []; for (let i = 0; i <= 10; i++) { const k = i / 10, at = (L) => { const f = k * (L.length - 1), j = Math.min(L.length - 2, Math.floor(f)); return A.toHex(A.mix(L[j], L[j + 1], f - j)); }; COOL.push(F.ramp([[0, at(['#b03008', '#a01850', '#4a20a0', '#103a90'])], [0.6, at(['#ff9a30', '#ff5a90', '#a070ff', '#3aa0ff'])], [1, at(['#fff0c0', '#ffd0e0', '#e8d8ff', '#d0f4ff'])]])); }
    const sheV = F.curve((v) => (v - 0.3) * 3.4), sheA = F.curve((z) => 0.14 + 0.86 * Math.pow(1 - z, 1.25));
    const COR = F.ramp([[0, '#6a0c02'], [0.3, '#e04008'], [0.6, '#ffa030'], [1, '#fff0c0']]), CORB = F.ramp([[0, '#0c1a6a'], [0.4, '#3a80f0'], [1, '#e8f8ff']]);
    const SPER = 6.4, NSH = 2;
    const skinOf = (I, i) => { const k = ((I.t / SPER + i / NSH) % 1 + 1) % 1; return { k, r: I.st.ph.R * (1.1 + 0.85 * Math.pow(k, 0.8)), a: Math.min(1, k * 6) * Math.pow(1 - k, 0.8) }; };
    function orbs(I) { const st = I.st; if (!st.orb) { const n = I.q < 0.6 ? 72 : 112, m = I.q < 0.6 ? 56 : 104; st.orb = { w: F.orb(n), s: F.orb(n), f: [F.orb(m), F.orb(m)], n: [F.orb(m), F.orb(m)] }; } return st.orb; }
    // the star round you
    function star(ctx, I, h, front) {
      const st = I.st, t = I.t, ph = st.ph, R = ph.R;
      if (R <= 0.05) return;
      const c = st.C, sh = ph.un ? Math.sin(t * 50) * 0.06 * ph.un : 0, cx = c[0] + sh, cy = BY(c[1], c[2]), hot = ph.hot, cc = ph.col || 0, O = orbs(I);
      const pick = (L) => (cc > 0.3 ? L[2] : hot > 0.5 ? L[1] : L[0]);
      if (!front) {
        K.add(ctx);
        K.glow(ctx, cc ? '#a0c8ff' : hot > 0.5 ? '#ffb060' : '#e03a10', cx, cy, R * 2.5, 0.34 + hot * 0.2);
        // the corona: threads of light streaming off it, two sheets turning against each other
        for (const [w, k, a] of [[0.05, 1, 0.9], [-0.035, 1.16, 0.55]]) {
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * w + (w < 0 ? 2 : 0)); if (w < 0) ctx.scale(-1, 1);
          const q = (R / 0.4) * k * (1 + 0.03 * Math.sin(t * 1.3 + k * 4)) * (1 + (ph.un || 0) * 0.25);
          ctx.globalAlpha = a; ctx.drawImage(F.corona(cc > 0.3 ? 'b' : 'a', 0.4, cc > 0.3 ? CORB : COR), -q, -q, q * 2, q * 2); ctx.restore();
        }
        loops(ctx, I, false);
        K.norm(ctx);
        // the far wall, boiling, seen from inside
        F.paint(O.w, { t, far: 1, a: F.map('gran'), b: F.map('veins'), ra: -t * 0.11, rb: t * 0.09, ramp: pick(WALL), lz: wallL });
        F.put(ctx, O.w, cx, cy, R);
        K.add(ctx); K.glow(ctx, '#ffd890', cx, cy - 0.3, R * 0.75, 0.2 + 0.45 * hot); K.norm(ctx);
      } else {
        // the near side: only its hottest threads, and all of it where it curves away at the edge
        K.add(ctx);
        F.paint(O.s, { t, a: F.map('veins'), b: F.map('gran'), ra: t * 0.16, rb: t * 0.1, ramp: pick(SKIN), av: skinV, az: skinA, up: skinU });
        F.put(ctx, O.s, cx, cy, R * 1.025, cc ? 1 : 0.95);
        loops(ctx, I, true);
        K.norm(ctx);
      }
    }
    // the skins thrown off it, far halves behind you and near halves in front
    function skins(ctx, I, h, front) {
      const st = I.st, ph = st.ph, c = st.C, ct = st.ct; if (!ph) return;
      const O = orbs(I), cx = c[0], cy = BY(c[1], c[2]), gone = ct >= TB ? ct - TB : -1;
      if (gone < 0 && (ph.R < 1 || ph.col)) return;
      K.add(ctx);
      for (let i = 0; i < NSH; i++) {
        // after it goes, the whole of it is these: two great torn shells of cooling gas rushing out
        const s = gone >= 0 ? { k: cl(0.18 + gone * 0.17 + i * 0.22), r: 0.6 + (8.6 - i * 2.6) * (1 - Math.exp(-gone * 1.5)) + gone * 0.25, a: cl(gone * 8) * (1 - K.ease(cl((ct - REB + 0.5) / 1.6))) } : skinOf(I, i), o = (front ? O.n : O.f)[i];
        if (s.a < 0.02) continue;
        F.paint(o, { t: I.t, far: front ? 0 : 1, a: F.map('veins'), b: F.map('cloud'), ra: I.t * 0.05 + i * 2, rb: -I.t * 0.04 + i, ramp: COOL[Math.min(10, Math.round(s.k * 10))], av: sheV, az: sheA });
        F.put(ctx, o, cx, cy, s.r, s.a * (front ? 0.75 : 0.95));
      }
      K.norm(ctx);
    }
    // ---- broken crust: rock with fire in its cracks, its hot side always to the star
    const ROCK = (n) => F.canvas('snrock' + n, 72, 72, (g) => {
      const rr = K.rng(31 + n * 17), P = []; for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + rr() * 0.4, r = 22 + rr() * 12; P.push([36 + Math.cos(a) * r, 36 + Math.sin(a) * r]); }
      const path = () => { g.beginPath(); P.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
      const M = [36 + (rr() - 0.5) * 12, 36 + (rr() - 0.5) * 12];
      P.forEach((q, i) => { const w = P[(i + 1) % 9], l = cl(1 - (q[0] + w[0]) / 2 / 72), c = A.mix('#170b10', '#ff8a3a', Math.pow(l, 1.7) * 0.95 + rr() * 0.08); g.fillStyle = A.rgb(c); g.strokeStyle = g.fillStyle; g.lineWidth = 1; g.beginPath(); g.moveTo(M[0], M[1]); g.lineTo(q[0], q[1]); g.lineTo(w[0], w[1]); g.closePath(); g.fill(); g.stroke(); });
      g.save(); path(); g.clip(); g.lineJoin = 'round'; g.beginPath(); for (let k = 0; k < 3; k++) { let x = 8 + rr() * 10, y = 14 + k * 20 + rr() * 6; g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += 8 + rr() * 6; y += (rr() - 0.5) * 16; g.lineTo(x, y); } }
      g.strokeStyle = 'rgba(255,90,20,0.55)'; g.lineWidth = 4.5; g.stroke(); g.strokeStyle = '#ffd070'; g.lineWidth = 1.5; g.stroke(); g.restore();
    });
    const CRUST = []; for (let i = 0; i < 20; i++) CRUST.push({ a: (i / 20) * TAU + A.hash(i * 3.3) * 0.5, r: 1.38 + A.hash(i * 7.1) * 0.62, z: (A.hash(i * 5.7) - 0.5) * 0.5, s: 0.14 + Math.pow(A.hash(i * 9.1), 2) * 0.42, w: 0.2 + A.hash(i * 2.7) * 0.12, n: i % 4, ph: A.hash(i * 4.4) * TAU });
    function crust(ctx, I, h, front) {
      const st = I.st, ph = st.ph, c = st.C, t = I.t, ct = st.ct;
      // it falls in with the star, and is blown clean away; the new star gathers more
      const R = ph.rem ? 3.6 * (1 + (ct - TB) * 3) : Math.max(ph.R, 0.3), a = ph.rem ? cl(1 - (ct - TB) / 1.1) : ph.born !== undefined ? ph.born : ct < 1 ? cl(ct) : 1;
      if (a < 0.02) return;
      for (const q of CRUST) {
        const an = q.a + t * q.w, r = q.r * R, y0 = Math.sin(an) * r, x = Math.cos(an) * r, z = q.z * R - x * 0.22 + Math.sin(t * 0.7 + q.ph) * 0.15, y = y0;
        if ((y >= 0) !== front) continue;
        const sx = c[0] + x, sy = BY(c[1] + y, c[2] + z), dir = Math.atan2(BY(c[1], c[2]) - sy, c[0] - sx);
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(dir + Math.PI + 0.25 * Math.sin(t * 0.9 + q.ph)); ctx.scale(1, 0.82 + 0.18 * Math.sin(t * 1.1 + q.ph)); ctx.globalAlpha = a;
        ctx.drawImage(ROCK(q.n), -q.s * 1.1, -q.s * 1.1, q.s * 2.2, q.s * 2.2); ctx.restore();
      }
    }
    // ---- particle layers, one set for each part of its life: while it burns, a wind of fire
    // streaming off the surface and embers circling it; when it goes, a blinding burst of sparks,
    // a ring tearing out across the sky and another over the ground; afterwards, clouds of nebula
    // drifting round you; and as the new star forms, matter streaming in to it
    const SV = A.FX.V, SPL = SV.plane([0, C, S]), CORE = (I, h) => (I.st.C || K.chest(h, 0, 0.3));
    const onStar = (k) => (I) => { const R = (I.st.ph && I.st.ph.R) || 0.1, z = Math.random() * 2 - 1, a = Math.random() * TAU, q = Math.sqrt(1 - z * z), d = [Math.cos(a) * q, Math.sin(a) * q, z]; return [[d[0] * R * k, d[1] * R * k, d[2] * R * k], d]; };
    const burning = (I) => { const ct = I.st.ct; return ct < COLL ? 1 : 0; };
    const blast = (I) => { const ct = I.st.ct; return ct >= TB && ct < TB + 0.35 ? 1 : 0; };
    const snVfx = () => [
      { kind: 'draw', draw: (ctx, I, h, pass) => skins(ctx, I, h, pass === 'front') },
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => crust(ctx, I, h, pass === 'solidFront') },
      { at: CORE, shape: { k: 'fn', fn: onStar(1.02) }, rate: 50, life: [0.5, 0.9], speed: [2, 3.5], dir: 'out', drag: 0.3, tex: 'streak', stretch: 0.22, maxLen: 1.1, size: [0.06, 0.05, 0], alpha: [0, 0.8, 0], pick: ['#ffe0a0', '#ffb04a', '#ff7a2a'], when: burning },
      { at: CORE, shape: { k: 'fn', fn: onStar(1.25) }, rate: 14, life: [1.2, 2], orbit: 0.7, speed: [0.1, 0.3], tex: 'ember', size: [0.1, 0.08, 0], alpha: [0, 1, 0], pick: ['#ffd070', '#ff8a3a'], when: burning },
      { at: CORE, shape: { k: 'sphere', r: 0.3 }, rate: 700, life: [0.6, 1.3], speed: [8, 16], drag: 1.4, tex: 'star', size: [0.3, 0.2, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#ffd090', '#8ad0ff', '#ff8ac8'], when: blast },
      { kind: 'ring', at: CORE, axis: () => SPL, fire: (I) => { const b = blast(I), f = b && !I.st._bl; I.st._bl = b; return f; }, life: 1.8, r: [1, 14], alpha: [0.8, 0.3, 0], width: [0.3, 0.1, 0.02], color: ['#ffffff', '#ffd090', '#5ab8ff'] },
      { kind: 'ring', ground: 1, fire: (I) => { const b = blast(I), f = b && !I.st._bg; I.st._bg = b; return f; }, life: 2.2, r: [1, 13], alpha: [0.6, 0.25, 0], width: [0.2, 0.08, 0.02], color: ['#ffffff', '#ffb04a', '#3a6aff'] },
      { at: CORE, shape: { k: 'shell', r: 5 }, rate: 40, life: [0.8, 1.2], speed: [4, 6], dir: 'in', tex: 'spark', size: [0.05, 0.12], alpha: [0, 1, 0], pick: ['#ffffff', '#ffe0a0'], when: (I) => (I.st.ph && I.st.ph.born !== undefined ? 1 : 0) },
    ];
    SIG.supernova = {
      vfx: snVfx,
      soft: 1,
      reach: { rx: 16, up: 22, dn: 12 },
      plateZ: 16.6,
      view: { k: 0.5, y: -3.4 },
      init(I, st) { st.ct = 0.3; st.boom = false; st.pl = 0; st.ph = phase(0.3); st.C = [0, 0, 4]; st.la = LOOP.map(() => 1); st.ei = -1; st.ek = 0; st.et = 3; },
      tint(I) { const ph = phase(I.st.ct); return ph.rem ? { c: [200, 225, 255], k: 0.35, e: 0.35 } : { c: [58, 18, 14], k: 0.86, e: 0 }; },
      light(I) {
        const ct = I.st.ct, fl = ct > TB ? Math.max(0, 1 - (ct - TB) / 1.4) : 0;
        if (fl > 0) return { r: 12 + fl * 30, c: '#ffffff', f: 1 };
        const ph = phase(ct);
        if (ph.rem) return { r: 9, c: '#9ab8ff', f: 0.8 };
        return { r: 8 + ph.R * 2.2, c: ph.hot > 0.5 ? '#ffe0b0' : '#ff7a3a', f: 0.95 };
      },
      // you curl up as the star falls in, and are flung open when it goes
      pose(I) {
        const ct = I.st.ct, cur = (I.mant && I.mant.cur) || {}, mv = I.st.mv || 0;
        let cu = 0, op = 0;
        if (ct >= UNST && ct < TB) cu = K.ease((ct - UNST) / (TB - UNST - 0.2));
        if (ct >= TB) op = K.ease(cl((ct - TB) / 0.25)) * (1 - K.ease(cl((ct - TB - 1.4) / 1.6)));
        cu *= 1 - mv; op *= 1 - mv;
        if (cu < 0.01 && op < 0.01) return {};
        const o = {}, mix = (k, v, w) => { o[k] = (o[k] !== undefined ? o[k] : cur[k] || 0) * (1 - w) + v * w; };
        if (cu > 0) { mix('look', -0.85, cu); mix('lean', 0.45, cu); mix('legL', 1.3, cu); mix('legR', 1.2, cu); mix('armL', 1.05, cu); mix('armR', 1.05, cu); mix('armLside', -0.3, cu); mix('armRside', 0.3, cu); mix('dz', 1.7, cu); }
        if (op > 0) { mix('look', 0.5, op); mix('lean', -0.15, op); mix('legL', 0, op); mix('legR', 0, op); mix('legLside', 0.42, op); mix('legRside', -0.42, op); mix('armL', 0.15, op); mix('armR', 0.15, op); mix('armLside', 1.5, op); mix('armRside', -1.5, op); }
        return o;
      },
      update(I, dt, h) {
        const st = I.st, mvb = (h.moving || 0) > 0.12;
        st.mv = (st.mv || 0) + ((mvb ? 1 : 0) - (st.mv || 0)) * Math.min(1, dt * 4);
        st.ct += dt;
        if (st.ct >= PER) { st.ct -= PER; st.boom = false; }
        const ct = st.ct, ph = phase(ct);
        st.ph = ph;
        st.C = K.chest(h, 0, 0.3);
        const c = st.C;
        // a loop now and then tears loose and is thrown off
        for (let i = 0; i < LOOP.length; i++) if (i !== st.ei) st.la[i] = Math.min(1, st.la[i] + dt * 0.8);
        if (st.ei < 0) { st.et -= dt; if (st.et <= 0 && ct < COLL && ph.R > 2) { st.et = A.rnd(2.5, 4.5); st.ei = (Math.random() * LOOP.length) | 0; st.ek = 0; } }
        else {
          st.ek += dt / 0.9;
          if (st.ek >= 1) {
            const P = loopPts(I, LOOP[st.ei], st.ei), m = P[8], L = LOOP[st.ei], v = spin(nrm([L.f0[0] + L.f1[0], L.f0[1] + L.f1[1], L.f0[2] + L.f1[2]]), I.t * SHELL[0].w);
            const r = ph.R * 1.6;
            for (let k = 0; k < 7; k++) {
              const sp = A.rnd(6, 11), j = [v[0] + A.rnd(-0.25, 0.25), v[1] + A.rnd(-0.25, 0.25), v[2] + A.rnd(-0.25, 0.25)];
              I.add({ x: c[0] + v[0] * r, y: c[1] + v[1] * r, z: c[2] + v[2] * r, vx: j[0] * sp, vy: j[1] * sp, vz: j[2] * sp, life: A.rnd(0.7, 1.2), sz: A.rnd(0.1, 0.18), add: 1, post: 1, c: '#ffb84a', upd: streakUpd, draw: streakDraw });
            }
            st.la[st.ei] = 0; st.ei = -1; void m;
          }
        }
        if (ct >= TB && !st.boom) {
          st.boom = true;
          I.glitchAmt = Math.max(I.glitchAmt, 0.4);
          const n = Math.round(120 * I.q);
          for (let k = 0; k < n; k++) {
            const a = Math.random() * TAU, e = (Math.random() - 0.3) * 1.4, sp = A.rnd(8, 20), q = Math.sqrt(Math.max(0, 1 - e * e));
            I.add({ x: c[0], y: c[1], z: c[2], vx: Math.cos(a) * q * sp, vy: Math.sin(a) * q * sp * 0.85, vz: e * sp * 0.6, life: A.rnd(1, 2), sz: A.rnd(0.06, 0.14), add: 1, post: 1, c: ['#ffb84a', '#5ab8ff', '#ffffff'][k % 3], upd: streakUpd, draw: streakDraw });
          }
        }
        // the collapse: matter from everywhere falling in
        if (ct > COLL - 0.6 && ct < TB && Math.random() < dt * 60 * I.q) {
          const a = Math.random() * TAU, r = A.rnd(8, 16);
          I.add({ x: c[0] + Math.cos(a) * r, y: c[1] + Math.sin(a) * r, z: c[2] + A.rnd(-2, 3), life: 0.55, sz: 0.09, add: 1, post: 1, ox: c[0], oy: c[1], sx: Math.cos(a) * r, sy: Math.sin(a) * r,
            upd(p) { const k = cl(p.age / p.life), f = 1 - k * k; p.x = p.ox + p.sx * f; p.y = p.oy + p.sy * f; },
            draw(ctx, p, bx, by, a) { K.glow(ctx, '#ffd8a0', bx, by, 0.4, a); } });
        }
        // plasma shed behind you as you go
        if (mvb && ph.R > 1) {
          st.pl += dt * 22 * I.q;
          while (st.pl > 1) { st.pl -= 1; const a = Math.random() * TAU, e = A.rnd(-1, 1), r = ph.R * A.rnd(0.7, 1), q = Math.sqrt(1 - e * e); I.add({ x: c[0] + Math.cos(a) * q * r, y: c[1] + Math.sin(a) * q * r, z: c[2] + e * r, vx: A.rnd(-0.3, 0.3), vy: A.rnd(-0.3, 0.3), vz: A.rnd(0, 0.6), life: A.rnd(0.6, 1.1), sz: A.rnd(0.5, 0.9), add: 1, upd: plasmaUpd, draw: plasmaDraw }); }
        }
      },
      ground(ctx, I, h) {
        const st = I.st, ct = st.ct, ph = st.ph || phase(ct), t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        K.add(ctx);
        if (ph.R > 0.2) {
          K.glow(ctx, ph.hot > 0.5 ? '#ffb070' : '#e04a14', 0, 0, 4 + ph.R * 2, 0.34 + ph.hot * 0.2);
        }
        if (ct > TB) {
          const k = ct - TB;
          K.glow(ctx, '#e0f0ff', 0, 0, 10, Math.max(0, 0.8 - k * 0.6));
          if (k < 3.2) {
            const r = 1 + K.ease(Math.min(1, k / 3.2)) * 42, a = 1 - k / 3.2;
            ctx.strokeStyle = A.rgb('#5ab8ff', 0.35 * a); ctx.lineWidth = 2.2 * a + 0.2; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
            ctx.strokeStyle = A.rgb('#ffe8c8', 0.6 * a); ctx.lineWidth = 0.6 * a + 0.1; ctx.beginPath(); ctx.arc(0, 0, r - 0.6, 0, TAU); ctx.stroke();
            ctx.strokeStyle = A.rgb('#ffffff', 0.9 * a); ctx.lineWidth = 0.1; ctx.beginPath(); ctx.arc(0, 0, r + 0.4, 0, TAU); ctx.stroke();
          }
          const pa = cl((k - 0.5) / 0.8) * cl((REB + 0.6 - ct) / 1.2);
          if (pa > 0) {
            const an = t * 4.2;
            for (const sg of [0, Math.PI]) {
              const a0 = an + sg, L = 20;
              const g = ctx.createRadialGradient(0, 0, 0, 0, 0, L);
              g.addColorStop(0, A.rgb('#c8e8ff', 0.5 * pa)); g.addColorStop(0.4, A.rgb('#7ab8ff', 0.22 * pa)); g.addColorStop(1, 'rgba(120,180,255,0)');
              ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, L, a0 - 0.09, a0 + 0.09); ctx.closePath(); ctx.fill();
            }
          }
        }
        K.norm(ctx);
        if (ct > TB && ct - TB < 4) {
          const k = ct - TB, r = 1 + K.ease(Math.min(1, k / 3.2)) * 42, a = cl(1 - k / 4);
          ctx.strokeStyle = A.rgb('#8a7a6a', 0.3 * a); ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.stroke();
        }
        ctx.restore();
      },
      back(ctx, I, h) { star(ctx, I, h, false); },
      front(ctx, I, h) { star(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st, ct = st.ct, t = I.t, ph = st.ph || phase(ct), c = st.C, cx = c[0], cy = BY(c[1], c[2]);
        // heat haze: the world shimmers round the star
        if (ph.R > 1 && !h.preview && I.q >= 0.9) {
          const Rh = ph.R * 1.9;
          const sn = K.snap(ctx, cx - Rh, cy - Rh, cx + Rh, cy + Rh);
          if (sn) {
            ctx.save();
            ctx.beginPath(); ctx.ellipse(cx, cy, Rh, Rh, 0, 0, TAU); ctx.ellipse(cx, cy, ph.R * 1.08, ph.R * 1.08, 0, 0, TAU); ctx.clip('evenodd');
            const shh = 0.75;
            for (let y = cy - Rh; y < cy + Rh; y += shh) {
              const dx = Math.sin(y * 2.6 + t * 7) * (0.07 + 0.08 * ph.hot);
              ctx.save(); ctx.beginPath(); ctx.rect(cx - Rh, y, Rh * 2, shh + 0.02); ctx.clip(); K.paste(ctx, sn, dx, 0); ctx.restore();
            }
            ctx.restore();
          }
        }
        K.add(ctx);
        if (ct > COLL - 0.4 && ct < TB) {
          const k = cl((ct - (COLL - 0.4)) / (TB - COLL + 0.4));
          K.norm(ctx);
          ctx.save(); ctx.translate(cx, cy); ctx.scale(1, S);
          const dg = ctx.createRadialGradient(0, 0, 0, 0, 0, 18);
          dg.addColorStop(0, A.rgb('#05040c', 0.6 * k)); dg.addColorStop(0.55, A.rgb('#05040c', 0.5 * k)); dg.addColorStop(1, 'rgba(5,4,12,0)');
          ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(0, 0, 18, 0, TAU); ctx.fill();
          ctx.restore();
          K.add(ctx);
          K.glow(ctx, '#ffffff', cx, cy, 0.6 + k, 0.9);
        }
        if (ct > TB) {
          const k = ct - TB;
          if (k < 1.4) {
            K.glow(ctx, '#ffffff', cx, cy, 4 + k * 30, Math.max(0, 1 - k / 1.4));
            K.glow(ctx, '#ffffff', cx, cy, 9 + k * 8, Math.max(0, 1 - k / 0.7));
          }
          // the shock shell in the air: a real sphere of light, its rim brightest
          if (k < 2.4) {
            const r = 0.5 + K.ease(Math.min(1, k / 2.4)) * 11, a = 1 - k / 2.4;
            for (const [w, col, al] of [[0.9, '#5ab8ff', 0.18], [0.3, '#a8d8ff', 0.35], [0.08, '#ffffff', 0.8]]) {
              ctx.strokeStyle = A.rgb(col, al * a); ctx.lineWidth = w;
              ctx.beginPath();
              for (let q = 0; q <= 64; q++) { const an = (q / 64) * TAU, rr = r * (1 + 0.012 * Math.sin(an * 5 + k * 3)); const x = cx + Math.cos(an) * rr, y = cy + Math.sin(an) * rr; q ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
              ctx.closePath(); ctx.stroke();
            }
            for (const tl of [0.5, -0.5]) {
              ctx.strokeStyle = A.rgb('#a8d8ff', 0.3 * a); ctx.lineWidth = 0.18; ctx.beginPath();
              K.ring3(ctx, c[0], c[1], c[2], r, [1, 0, 0], [0, Math.cos(tl), Math.sin(tl)], true, c[1], 48); ctx.stroke();
            }
          }
          const pa = cl((k - 0.5) / 0.8) * cl((REB + 0.6 - ct) / 1.2);
          if (pa > 0) {
            const an = t * 4.2;
            for (const sg of [0, Math.PI]) {
              const a0 = an + sg, L = 7;
              const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(a0) * L, cy + Math.sin(a0) * L * S);
              g.addColorStop(0, A.rgb('#c8e8ff', 0.55 * pa)); g.addColorStop(1, 'rgba(200,232,255,0)');
              ctx.fillStyle = g;
              ctx.beginPath(); ctx.moveTo(cx, cy);
              ctx.lineTo(cx + Math.cos(a0 - 0.08) * L, cy + Math.sin(a0 - 0.08) * L * S);
              ctx.lineTo(cx + Math.cos(a0 + 0.08) * L, cy + Math.sin(a0 + 0.08) * L * S);
              ctx.closePath(); ctx.fill();
            }
            K.glow(ctx, '#e8f4ff', cx, cy, 1, pa * 0.8);
            ctx.fillStyle = A.rgb('#ffffff', pa); K.flare(ctx, cx, cy, 0.9 + 0.3 * Math.sin(t * 24), 0.08, an); ctx.fill();
          }
        }
        K.norm(ctx);
      },
    };
  }
  // =====================================================================
  // FRAGMENTED — you have not finished loading. Pieces of you arrive late,
  // the world forgot some of its textures, and the debug view is still on.
  // The terrain under you never finished generating, vertices tear loose,
  // and sometimes the walk animation just doesn't load.
  // =====================================================================
  {
    const GREEN = '#19e3a0', PINK = '#ff3d8b', MAG = '#ff00dc';
    const CUBES = [], WIRES = [];
    for (let k = 0; k < 5; k++) CUBES.push({ a: (k / 5) * TAU, r: 3.0 + A.hash(k * 3.1) * 1.2, z: 1.2 + A.hash(k * 5.3) * 4.6, s: 0.3 + A.hash(k * 7.7) * 0.14, sp: 0.25 + A.hash(k) * 0.25, ph: A.hash(k * 9.1) * TAU, ax: [A.hash(k * 2.1) - 0.5, A.hash(k * 4.3) - 0.5, A.hash(k * 6.5) - 0.5], ts: 0.5 + A.hash(k * 8.7) });
    for (let k = 0; k < 4; k++) WIRES.push({ a: (k / 4) * TAU + 0.6, r: 3.4 + A.hash(k * 13.1) * 1.0, z: 2 + A.hash(k * 15.3) * 4.5, s: 0.45 + A.hash(k * 17.7) * 0.35, sp: -(0.18 + A.hash(k * 19) * 0.2), ph: A.hash(k * 21.1) * TAU, ax: [A.hash(k * 23.1) - 0.5, A.hash(k * 25.3) - 0.5, A.hash(k * 27.5) - 0.5], ts: 0.4 + A.hash(k * 29.7) * 0.6, col: k % 2 ? '#ff3d8b' : '#19e3a0' });
    const TXT = ['LOADING', 'LOADING.', 'LOADING..', 'LOADING...'];
    const quad = (ctx, a, b, c, d) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); };
    const bl = (a, b, c, d, u, v) => [lerp(lerp(a[0], b[0], u), lerp(d[0], c[0], u), v), lerp(lerp(a[1], b[1], u), lerp(d[1], c[1], u), v)];
    function checkerFace(ctx, a, b, c, d, shade, wire) {
      if (wire) { quad(ctx, a, b, c, d); ctx.strokeStyle = GREEN; ctx.lineWidth = 0.03; ctx.stroke(); return; }
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        quad(ctx, bl(a, b, c, d, i / 2, j / 2), bl(a, b, c, d, (i + 1) / 2, j / 2), bl(a, b, c, d, (i + 1) / 2, (j + 1) / 2), bl(a, b, c, d, i / 2, (j + 1) / 2));
        ctx.fillStyle = (i + j) % 2 ? A.toHex(A.mul(A.hex(MAG), shade)) : A.toHex(A.mul([16, 0, 16], shade)); ctx.fill();
      }
      quad(ctx, a, b, c, d); ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 0.025; ctx.stroke();
    }
    // ---- solid boxes in real 3D: a missing-texture cube, an outline box, or a late copy of a limb.
    // V: the 8 corners in the world; faces facing the camera are filled, far to near ----
    const BF = [[4, 5, 6, 7], [0, 1, 2, 3], [0, 1, 5, 4], [2, 3, 7, 6], [3, 0, 4, 7], [1, 2, 6, 5]];
    const BE = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
    const nrm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const rot3 = (v, k, a) => {
      const c = Math.cos(a), s = Math.sin(a), d = (k[0] * v[0] + k[1] * v[1] + k[2] * v[2]) * (1 - c);
      return [v[0] * c + (k[1] * v[2] - k[2] * v[1]) * s + k[0] * d, v[1] * c + (k[2] * v[0] - k[0] * v[2]) * s + k[1] * d, v[2] * c + (k[0] * v[1] - k[1] * v[0]) * s + k[2] * d];
    };
    function solidBox(ctx, V, style, al = 1) {
      const cx = (V[0][0] + V[6][0]) / 2, cy = (V[0][1] + V[6][1]) / 2, cz = (V[0][2] + V[6][2]) / 2;
      const P = V.map((v) => [v[0], BY(v[1], v[2])]), vis = [];
      for (const f of BF) {
        const a = V[f[0]], b = V[f[1]], c = V[f[2]];
        let n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])];
        const fc = [(a[0] + c[0]) / 2 - cx, (a[1] + c[1]) / 2 - cy, (a[2] + c[2]) / 2 - cz];
        if (n[0] * fc[0] + n[1] * fc[1] + n[2] * fc[2] < 0) n = [-n[0], -n[1], -n[2]];
        const nn = nrm3(n), f2 = nn[1] * C + nn[2] * S;
        if (f2 > 0) vis.push([f, f2, nn[2]]);
      }
      ctx.globalAlpha = al;
      for (const [f, f2, up] of vis) {
        const q = f.map((i) => P[i]), sh = 0.55 + 0.25 * f2 + 0.2 * Math.max(0, up);
        if (style === 'tex') checkerFace(ctx, q[0], q[1], q[2], q[3], sh, false);
        else {
          quad(ctx, q[0], q[1], q[2], q[3]);
          ctx.fillStyle = style === 'pink' ? A.toHex(A.mul(A.hex(PINK), sh)) : style === 'dark' ? A.toHex(A.mul([40, 46, 44], sh)) : A.rgb(GREEN, 0.12 + 0.1 * sh);
          ctx.fill();
          ctx.strokeStyle = style === 'holo' ? A.rgb(GREEN, 0.9) : 'rgba(0,0,0,0.55)'; ctx.lineWidth = 0.03; ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }
    function wireBox(ctx, V, col, al) {
      const P = V.map((v) => [v[0], BY(v[1], v[2])]), dep = V.map((v) => v[1] * C + v[2] * S);
      const dm = dep.reduce((a, b) => a + b, 0) / 8;
      ctx.lineWidth = 0.035; ctx.lineCap = 'round';
      for (const [i, j] of BE) {
        const near = (dep[i] + dep[j]) / 2 > dm;
        ctx.strokeStyle = A.rgb(col, al * (near ? 1 : 0.4));
        ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); ctx.stroke();
      }
    }
    // an orbiting box this frame: its corners, tumbling about its own axis
    function orbitBox(h, cb, t, jump) {
      const a = cb.a + t * cb.sp + jump, x = h.x + Math.cos(a) * cb.r, y = h.y + Math.sin(a) * cb.r, z = h.z + cb.z + Math.sin(t * 1.1 + cb.ph) * 0.3;
      const ax = nrm3(cb.ax), ang = t * cb.ts + cb.ph, s = cb.s;
      return corners(-s, s, -s, s, -s, s).map((v) => { const r = rot3(v, ax, ang); return [x + r[0], y + r[1], z + r[2]]; });
    }
    function cubes(ctx, I, h, front) {
      const st = I.st, t = I.t, db = h.y * C + (h.z + 3) * S, L = [];
      CUBES.forEach((cb, k) => { const cs = st.cs[k]; if (cs.gone > 0) return; const V = orbitBox(h, cb, t, cs.jump); L.push({ V, d: (V[0][1] + V[6][1]) / 2 * C + (V[0][2] + V[6][2]) / 2 * S, wire: cs.wire > 0 }); });
      WIRES.forEach((cb) => { const V = orbitBox(h, cb, t, 0); L.push({ V, d: (V[0][1] + V[6][1]) / 2 * C + (V[0][2] + V[6][2]) / 2 * S, col: cb.col }); });
      L.sort((a, b) => a.d - b.d);
      for (const b of L) {
        if ((b.d > db) !== front) continue;
        if (b.col) wireBox(ctx, b.V, b.col, 0.85);
        else if (b.wire) wireBox(ctx, b.V, GREEN, 1);
        else solidBox(ctx, b.V, 'tex');
      }
    }
    // ---- pieces of you arriving late: copies of an arm, a leg or your head, a moment behind ----
    const LIMB = { armL: [-0.5, 0.5, -0.5, 0.5, -1.75, 0.25], armR: [-0.5, 0.5, -0.5, 0.5, -1.75, 0.25], legL: [-0.5, 0.5, -0.5, 0.5, -2, 0], legR: [-0.5, 0.5, -0.5, 0.5, -2, 0], head: [-0.61, 0.61, -0.61, 0.61, -0.61, 0.61] };
    const PARTS = ['armL', 'armR', 'legL', 'legR', 'armR', 'head'], STY = ['holo', 'pink', 'holo', 'dark', 'holo'];
    function rigNow(I, h) {
      const r = h.rig;
      if (!r || !r.base) return null;
      const M = A.R.M, cur = (I.mant && I.mant.cur) || {}, sw = Math.sin(h.walk || 0) * 0.8 * (h.moving || 0);
      const leg = (sd, a, side) => M.chain(r.base, M.t(sd * 0.5, 0, 2), M.ry(side || 0), M.rx(a));
      return { armL: r.armL, armR: r.armR, head: r.head, legL: leg(-1, cur.legL !== undefined ? cur.legL : sw, cur.legLside), legR: leg(1, cur.legR !== undefined ? cur.legR : -sw, cur.legRside) };
    }
    function lateLimbs(ctx, I, h, front) {
      const st = I.st, t = I.t, db = h.y * C + (h.z + 3) * S;
      if (!st.hist || !st.hist.length) return;
      for (const g of st.late) {
        // the copy from a moment ago
        const want = t - g.d;
        let e = st.hist[0];
        for (const q of st.hist) { if (q.t <= want) e = q; else break; }
        const m = e.r[g.part];
        if (!m) continue;
        const M = A.R.M, b = LIMB[g.part];
        const V = corners(b[0], b[1], b[2], b[3], b[4], b[5]).map((v) => { const p = M.ap(m, v); return [p[0] + g.ox, p[1] + g.oy, p[2] + g.oz]; });
        const c = V.reduce((a, v) => [a[0] + v[0] / 8, a[1] + v[1] / 8, a[2] + v[2] / 8], [0, 0, 0]);
        if ((c[1] * C + c[2] * S > db) !== front) continue;
        // a copy flickers in and out, the way a late packet does
        const fl = ((t * 14 + g.ph) | 0) % 5 === 0 ? 0 : 1, al = Math.min(1, g.age / 0.15, (g.life - g.age) / 0.25) * fl;
        if (al <= 0.02) continue;
        if (g.sty === 'holo') { solidBox(ctx, V, 'holo', al); wireBox(ctx, V, GREEN, al); }
        else solidBox(ctx, V, g.sty, al * 0.92);
      }
    }
    function boxEdges(ctx, h, x0, x1, y0, y1, z0, z1, dx = 0) {
      const P = (x, y, z) => [h.x + x + dx, BY(h.y + y, h.z + z)];
      const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = c[i], b = c[(i + 1) % 4];
        for (const z of [z0, z1]) { const p = P(a[0], a[1], z), q = P(b[0], b[1], z); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
        const p = P(a[0], a[1], z0), q = P(a[0], a[1], z1); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
      }
      ctx.stroke();
    }
    const label = (ctx, txt, x, y, sz, col, bg) => {
      ctx.save(); ctx.translate(x, y); ctx.scale(sz / 20, sz / 20);
      ctx.font = '700 20px "Space Mono", "Courier New", monospace'; ctx.textBaseline = 'middle';
      if (bg) { const w = ctx.measureText(txt).width; ctx.fillStyle = bg; ctx.fillRect(-4, -13, w + 8, 26); }
      ctx.fillStyle = col; ctx.fillText(txt, 0, 0);
      ctx.restore();
    };
    function rainUpd(p, dt) { p.z -= p.vz0 * dt; }
    function rainDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(p.c, a * 0.85); ctx.fillRect(bx - p.sz / 2, by - p.sz / 2, p.sz, p.sz * (p.tall ? 3 : 1)); }
    // the terrain under you never finished generating: world-aligned columns glitch up out of the floor,
    // and a regeneration wave rolls out through them every few seconds
    const RI = 1.6, RO = 3.8;
    function terrain(ctx, I, h, front) {
      const st = I.st, t = I.t, calm = st.calm || 0, z0 = h.z;
      const gx0 = Math.floor(h.x - RO), gx1 = Math.ceil(h.x + RO);
      const gyA = front ? Math.floor(h.y - 0.5) : Math.floor(h.y - RO), gyB = front ? Math.ceil(h.y + RO) : Math.ceil(h.y);
      for (let gy = gyA; gy <= gyB; gy++) {
        const cy = gy + 0.5;
        if ((cy >= h.y) !== front) continue;
        for (let gx = gx0; gx <= gx1; gx++) {
          const cx = gx + 0.5, d = Math.hypot(cx - h.x, cy - h.y);
          if (d < RI || d > RO) continue;
          const hs = A.hash(gx * 12.9898 + gy * 78.233);
          const ts = Math.floor(t * 1.4 + hs * 6), hn = A.hash(gx * 3.71 + gy * 9.13 + ts * 1.37);
          const w = Math.exp(-((d - st.wr) ** 2) / 0.6);
          // only some tiles are mid-generation at any moment; the scan wave pops every tile it passes
          const on = hn < 0.1 + 0.1 * calm;
          if (!on && w < 0.25) continue;
          const f = cl((d - RI) / 0.9) * cl((RO - d) / 1.4);
          const q = on ? 0.18 + Math.round(Math.pow(hn / 0.36, 2) * 4) / 4 * (front ? 0.5 : 1.7) : 0;
          let hg = (q * (0.45 + 0.55 * calm) + w * (0.55 + 0.6 * hs)) * f;
          hg = Math.min(hg, front ? 0.85 : 2.2);
          if (hg < 0.07) continue;
          const x0 = gx + 0.06, wd = 0.88, y0 = gy + 0.06, y1 = gy + 0.94, zt = z0 + hg;
          const tA = BY(y0, zt), tB = BY(y1, zt), fB = BY(y1, z0);
          const kind = A.hash(gx * 5.17 + gy * 2.31 + Math.floor(t * 0.5 + hs * 3));
          ctx.lineWidth = 0.03;
          if (kind < 0.07) {
            // a missing texture, solid
            ctx.fillStyle = '#2c0028'; ctx.fillRect(x0, tB, wd, fB - tB);
            for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? MAG : '#140014'; ctx.fillRect(x0 + i * wd / 2, tA + j * (tB - tA) / 2, wd / 2, (tB - tA) / 2); }
            ctx.strokeStyle = A.rgb(PINK, 0.7); ctx.strokeRect(x0, tA, wd, tB - tA);
          } else if (kind < 0.13) {
            // a hole where the block should be
            ctx.fillStyle = '#020604'; ctx.fillRect(x0, tB, wd, fB - tB); ctx.fillStyle = '#071a12'; ctx.fillRect(x0, tA, wd, tB - tA);
            ctx.strokeStyle = A.rgb(GREEN, 0.7); ctx.strokeRect(x0, tA, wd, tB - tA);
          } else {
            // most are still a hologram of the block they will become
            ctx.fillStyle = A.rgb(GREEN, 0.1 + w * 0.12); ctx.fillRect(x0, tB, wd, fB - tB);
            ctx.fillStyle = A.rgb(GREEN, 0.2 + w * 0.2); ctx.fillRect(x0, tA, wd, tB - tA);
            ctx.strokeStyle = A.rgb(GREEN, 0.4); ctx.strokeRect(x0, tB, wd, fB - tB);
            ctx.strokeStyle = w > 0.3 ? A.rgb('#d8fff4', 0.55 + w * 0.45) : A.rgb(GREEN, 0.85); ctx.strokeRect(x0, tA, wd, tB - tA);
          }
        }
      }
    }
    // a vertex that lost its place: a long stretched triangle torn out of your mesh
    function spike(st, h) {
      const fs = h.faces;
      if (!fs || !fs.length) return;
      const f = fs[(Math.random() * fs.length) | 0].pts, n = f.length >> 1;
      if (n < 3) return;
      const i = (Math.random() * n) | 0, a = Math.random() * TAU, L = A.rnd(2.5, 6), wb = A.rnd(0.35, 0.8);
      const x = f[i * 2], y = f[i * 2 + 1], px = -Math.sin(a) * wb, py = Math.cos(a) * wb * 0.6;
      st.spk.push({ p0: [x - px / 2, y - py / 2], p1: [x + px / 2, y + py / 2], tip: [x + Math.cos(a) * L, y + Math.sin(a) * L * 0.6], age: 0, life: A.rnd(0.25, 0.5), miss: Math.random() < 0.55 });
    }
    function spikes(ctx, I) {
      const st = I.st, t = I.t;
      for (const sp of st.spk) {
        const k = sp.age / sp.life;
        if (k > 0.5 && ((t * 40) | 0) % 4 === 0) continue;
        const tx = sp.tip[0] + (Math.random() - 0.5) * 0.3, ty = sp.tip[1] + (Math.random() - 0.5) * 0.3;
        const g = ctx.createLinearGradient(sp.p0[0], sp.p0[1], tx, ty);
        if (sp.miss) {
          for (let b = 0; b < 7; b++) { const c = b % 2 ? '#140014' : MAG; g.addColorStop(b / 7, c); g.addColorStop((b + 1) / 7 - 0.001, c); }
        } else { g.addColorStop(0, '#2a302d'); g.addColorStop(0.35, '#7a8a84'); g.addColorStop(0.7, GREEN); g.addColorStop(1, '#ffffff'); }
        ctx.globalAlpha = 1 - k * k;
        // a colour-split echo, then the torn polygon itself
        ctx.fillStyle = A.rgb(sp.miss ? GREEN : PINK, 0.45);
        ctx.beginPath(); ctx.moveTo(sp.p0[0] + 0.12, sp.p0[1]); ctx.lineTo(sp.p1[0] + 0.12, sp.p1[1]); ctx.lineTo(tx + 0.5, ty + 0.15); ctx.closePath(); ctx.fill();
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(sp.p0[0], sp.p0[1]); ctx.lineTo(sp.p1[0], sp.p1[1]); ctx.lineTo(tx, ty); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = sp.miss ? GREEN : PINK; ctx.lineWidth = 0.03; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // packets of you, streaming in from all round to rebuild the model (or blown out and pulled back)
    function pkUpd(p, dt, I, host) {
      const k = Math.min(1, p.age / p.life), e = p.out ? Math.sin(k * Math.PI) : 1 - K.ease(k);
      const an = p.a + (p.out ? k : 1 - k) * 1.5 * p.spin, r = p.r * e;
      p.x = host.x + p.tx + Math.cos(an) * r;
      p.y = host.y + p.ty + Math.sin(an) * r * 0.8;
      p.z = host.z + p.tz + (p.oz - p.tz) * e;
    }
    function pkDraw(ctx, p, bx, by, a, k) {
      const s = p.sz, hot = !p.out && k > 0.85;
      ctx.fillStyle = A.rgb(hot ? '#ffffff' : p.c, a); ctx.fillRect(bx - s, by - s * S - s * C, 2 * s, 2 * s * S);
      ctx.fillStyle = A.rgb(hot ? '#c8fff0' : p.c2, a); ctx.fillRect(bx - s, by + s * S - s * C, 2 * s, 2 * s * C);
    }
    const PKC = [[GREEN, '#0a7a55'], [PINK, '#8a1a48'], ['#e8f0ec', '#7a8a84'], ['#2a302d', '#141816'], [MAG, '#5a0050']];
    function packet(I, h, out) {
      const c = PKC[(Math.random() * PKC.length) | 0], tz = A.rnd(0.4, 4.0);
      I.add({ x: h.x, y: h.y, z: h.z + tz, out, a: Math.random() * TAU, spin: Math.random() < 0.5 ? -1 : 1, r: out ? A.rnd(2.5, 6) : A.rnd(6, 10.5), tx: A.rnd(-0.8, 0.8), ty: A.rnd(-0.3, 0.3), tz, oz: out ? tz + A.rnd(-1, 3) : A.rnd(0.5, 6.5), sz: A.rnd(0.09, 0.2), c: c[0], c2: c[1], life: out ? A.rnd(1.0, 1.5) : A.rnd(0.9, 1.7), fin: 0.15, upd: pkUpd, draw: pkDraw });
    }
    // ---- what fills the space round you, as particle layers: a wireframe dome of the world's
    // bounds turning over you, the world's code pouring down round you, glyphs climbing round you
    // in a helix, glitch blocks blinking in and out, tears flashing across, and pixels coming loose
    const FGV = A.FX.V, FGC = (I, h) => K.chest(h, 0, 0);
    FGV.def('glyph', (g, c, v, N) => { g.fillStyle = FGV.rgba(FGV.hot(c, 0.3), 1); g.font = 'bold ' + Math.round(N * 0.8) + 'px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('01#/<>{}$%&*'[v % 12], N / 2, N / 2 + N * 0.04); }, { vars: 12 });
    function wireDome(ctx, I, h, pass) {
      if (pass !== 'back' && pass !== 'front') return;
      const front = pass === 'front', t = I.t, R = 7, yw = t * 0.22, fl = Math.sin(t * 23) > 0.9 ? 0.35 : 1;
      const P = (la, lo) => { const a = lo + yw, cl = Math.cos(la); return [h.x + Math.cos(a) * cl * R, h.y + Math.sin(a) * cl * R, h.z + Math.sin(la) * R * 0.85]; };
      const seg = (p, q) => { if (((p[1] + q[1]) / 2 < h.y) !== front) return; ctx.moveTo(p[0], BY(p[1], p[2])); ctx.lineTo(q[0], BY(q[1], q[2])); };
      ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 0.03; ctx.strokeStyle = 'rgba(58,255,192,' + (0.24 * fl).toFixed(3) + ')'; ctx.beginPath();
      for (let m = 0; m < 12; m++) { const lo = (m / 12) * TAU; let pr = P(0, lo); for (let k = 1; k <= 6; k++) { const p = P((k / 6) * (Math.PI / 2) * 0.96, lo); seg(pr, p); pr = p; } }
      for (let k = 0; k < 5; k++) { const la = (k / 5) * (Math.PI / 2); let pr = P(la, 0); for (let m = 1; m <= 28; m++) { const p = P(la, (m / 28) * TAU); seg(pr, p); pr = p; } }
      ctx.stroke();
    }
    const fgVfx = () => [
      { kind: 'glow', side: -1, at: FGC, r: 7.5, sy: 0.9, color: '#1aa880', alpha: 0.1 },
      { kind: 'draw', draw: wireDome },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 10], shape: { k: 'cyl', r: 9, r0: 3, h: 1 }, rate: 26, life: [1.2, 1.6], speed: [6, 8], dir: 'down', tex: 'glyph', size: [0.3, 0.3], alpha: [0, 0.7, 0.7, 0], pick: ['#3affc0', '#3affc0', '#3affc0', '#ff2ad0'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.2], shape: { k: 'ring', r: 4.8, r0: 4.6 }, rate: 9, life: [2.2, 2.8], speed: [1.6, 2], dir: 'up', orbit: 1.1, tex: 'glyph', size: [0.24, 0.24], alpha: [0, 0.85, 0], pick: ['#3affc0', '#b8ffe8'] },
      { local: 1, at: FGC, shape: { k: 'shell', r: 9, r0: 4, fz: 0.8 }, rate: 16, life: [0.08, 0.3], tex: 'pixel', size: [0.18, 0.36], sj: [0.6, 1.6], alpha: [0.8, 0.8], pick: ['#3affc0', '#ff2ad0', '#3affc0'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.5], shape: { k: 'cyl', r: 6, h: 6 }, rate: 6, life: [0.06, 0.14], speed: 30, dir: [1, 0, 0], tex: 'streak', stretch: 0.05, maxLen: 3, size: [0.06, 0.06], alpha: [1, 1], pick: ['#3affc0', '#ff2ad0'] },
      { local: 1, at: FGC, shape: { k: 'sphere', r: 1.6 }, rate: 16, life: [1.5, 2.5], speed: [0.6, 1.2], dir: 'up', spread: 0.5, tex: 'pixel', size: [0.12, 0.1, 0.04], alpha: [1, 1, 0], pick: ['#3affc0', '#ff2ad0', '#ffffff'] },
    ];
    SIG.fragmented = {
      plateZ: 11.6,
      vfx: fgVfx,
      reach: { rx: 16, up: 22, dn: 10 },
      view: { k: 0.6, y: -4.0 },
      init(I, st) {
        st.off = new Array(10).fill(0); st.tick = 0; st.pct = 99; st.pctT = 0; st.ghost = null; st.ghostT = 0; st.rain = 0; st.gl = 2;
        st.cs = CUBES.map(() => ({ wire: 0, gone: 0, jump: 0 }));
        st.spk = []; st.tp = 0; st.tpT = A.rnd(4, 7); st.spT = 1.5; st.wr = RI - 1.2; st.wT = 0.6; st.calm = 1; st.still = 0;
        st.trail = []; st.trT = 0; st.pk = 0;
        st.hist = []; st.late = [0, 1, 2].map((k) => ({ age: 9, life: 0, d: 0.2, part: 'armL', sty: 'holo', ox: 0, oy: 0, oz: 0, ph: k * 1.7 }));
        st.tw = 0; st.twT = 2; st.twS = 0; st.twv = null;
      },
      // the walk animation fails to load now and then, and you snap into the default pose
      pose(I) {
        const st = I.st;
        if (st.tp > 0) return { armL: 0, armR: 0, armLside: Math.PI / 2, armRside: -Math.PI / 2, legL: 0, legR: 0, dz: 0.35 + (((I.t * 14) | 0) % 2) * 0.06 };
        // standing, you twitch: a few frames from somewhere else, then back
        const v = st.tw > 0 && st.twv;
        if (!v) return null;
        const cur = (I.mant && I.mant.cur) || {}, o = { headYaw: v.hy, look: (cur.look || 0) + v.lk, roll: (cur.roll || 0) + v.rl, dz: (cur.dz || 0) + v.dz };
        o[v.arm] = v.av; o[v.arm + 'side'] = v.as;
        return o;
      },
      tint(I) {
        const st = I.st;
        // in the default pose you have no texture either: missing-texture pink, flickering
        if (st.tp > 0) return ((I.t * 9) | 0) % 4 === 0 ? { c: [20, 20, 20], k: 0.9, e: 0.1, ol: 1.4 } : { c: [255, 0, 220], k: 0.92, e: 0.4, ol: 1.4 };
        return st.flash > 0 ? { c: [255, 0, 220], k: 0.85, e: 0.3 } : { c: [26, 30, 28], k: 0.85, e: 0.04, ol: 1.4 };
      },
      light() { return { r: 8, c: GREEN, f: 0.7 }; },
      update(I, dt, h) {
        const st = I.st;
        st.flash = Math.max(0, (st.flash || 0) - dt);
        st.tick -= dt;
        if (st.tick <= 0) {
          st.tick = A.rnd(0.06, 0.22);
          for (let i = 0; i < st.off.length; i++) {
            if (Math.random() < 0.18) st.off[i] = (Math.random() - 0.5) * 1.3 * (Math.random() < 0.3 ? 2 : 1);
            else st.off[i] *= 0.35;
          }
          if (Math.random() < 0.05) st.flash = 0.12;
        }
        for (const cs of st.cs) {
          cs.wire = Math.max(0, cs.wire - dt); cs.gone = Math.max(0, cs.gone - dt);
          if (Math.random() < dt * 0.25) cs.wire = 0.35;
          if (Math.random() < dt * 0.12) { cs.gone = 0.5; cs.jump = Math.random() * TAU; }
        }
        // the loading bar that never finishes
        st.pctT -= dt;
        if (st.pctT <= 0) { st.pct = st.pct === 99 ? (Math.random() < 0.3 ? 100 : 99) : st.pct === 100 ? -1 : 99; st.pctT = st.pct === 99 ? A.rnd(1.2, 3) : 0.25; }
        // you arrive late: an echo of where you were a moment ago
        st.ghostT -= dt;
        if (st.ghostT <= 0 && h.faces && h.faces.length) {
          st.ghostT = A.rnd(0.9, 1.6);
          st.ghost = { faces: h.faces.map((f) => f.pts.slice()), age: 0, dx: (Math.random() - 0.5) * 1.2, dy: (Math.random() - 0.5) * 0.4 };
        }
        if (st.ghost) st.ghost.age += dt;
        // standing still lets the terrain finish (badly) generating
        const mv = h.moving > 0.12;
        st.still = mv ? 0 : st.still + dt;
        st.calm = st.still > 0.1 ? Math.min(1, st.calm + dt * 3) : Math.max(0.72, st.calm - dt * 1.2);
        st.wr += dt * 5.5;
        if (st.wr > RO + 2) { st.wT -= dt; if (st.wT <= 0) { st.wr = RI - 1.2; st.wT = A.rnd(1.2, 2.6); } }
        // torn vertices
        for (const sp of st.spk) sp.age += dt;
        st.spk = st.spk.filter((sp) => sp.age < sp.life);
        st.spT -= dt * (mv ? 1.6 : 1);
        if (st.spT <= 0) { st.spT = A.rnd(1.8, 3.8); const n = 3 + ((Math.random() * 3) | 0); for (let i = 0; i < n; i++) spike(st, h); }
        // the animation that didn't load
        st.tp = Math.max(0, st.tp - dt);
        st.tpT -= dt;
        if (st.tpT <= 0) {
          st.tpT = A.rnd(8, 13); st.tp = 1.15; st.flash = 0.1; I.glitchAmt = Math.max(I.glitchAmt, 0.5);
          st.wr = RI - 1.2; st.wT = A.rnd(1.2, 2.6);
          for (let i = 0; i < 6; i++) spike(st, h);
          for (let i = 0; i < 30 * I.q; i++) packet(I, h, 1);
        }
        // packets streaming in to rebuild you
        st.pk += dt * 15 * I.q;
        while (st.pk > 1) { st.pk -= 1; packet(I, h, 0); }
        // where every limb was, a moment ago, so copies of them can arrive late
        const rn = rigNow(I, h);
        if (rn) { st.hist.push({ t: I.t, r: rn }); while (st.hist.length > 2 && st.hist[1].t < I.t - 0.6) st.hist.shift(); }
        for (const g of st.late) {
          g.age += dt;
          if (g.age < g.life) continue;
          const a = Math.random() * TAU, far = mv ? A.rnd(0, 0.2) : A.rnd(0.45, 0.9);
          Object.assign(g, { age: 0, life: A.rnd(0.9, 1.8), d: A.rnd(0.12, 0.45), part: A.pick(PARTS), sty: A.pick(STY), ox: Math.cos(a) * far, oy: Math.sin(a) * far * 0.7, oz: A.rnd(-0.15, 0.35) });
        }
        // the twitch: a third of a second of wrong frames, every few seconds you stand still
        st.tw = Math.max(0, st.tw - dt);
        st.twT -= dt;
        if (st.twT <= 0) { st.twT = A.rnd(1.8, 3.6); if (!mv && !(st.tp > 0)) { st.tw = 0.34; st.twS = 0; } }
        if (st.tw > 0) {
          st.twS -= dt;
          if (st.twS <= 0) { st.twS = 0.085; const sd = Math.random() < 0.5 ? 'armL' : 'armR'; st.twv = { hy: A.rnd(-0.7, 0.7), lk: A.rnd(-0.4, 0.3), rl: A.rnd(-0.15, 0.15), dz: A.rnd(0, 0.25), arm: sd, av: A.rnd(-0.8, 1.8), as: (sd === 'armL' ? 1 : -1) * A.rnd(0, 0.9) }; }
        }
        // dropped frames left behind you as you walk
        for (const g of st.trail) g.age += dt;
        st.trail = st.trail.filter((g) => g.age < 0.6);
        st.trT -= dt;
        if (mv && st.trT <= 0 && h.faces && h.faces.length) { st.trT = 0.24; st.trail.push({ faces: h.faces.map((f) => f.pts.slice()), age: 0, j: (Math.random() - 0.5) * 0.25 }); }
        st.gl -= dt;
        if (st.gl <= 0) { st.gl = A.rnd(1.6, 3.2); I.glitchAmt = Math.max(I.glitchAmt, 0.28); }
        st.rain += dt * 22 * I.q;
        while (st.rain > 1) {
          st.rain -= 1;
          const a = Math.random() * TAU, r = Math.random() * 5;
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.8, z: h.z + A.rnd(4, 9), vz0: A.rnd(2, 4), life: A.rnd(1, 2), sz: A.rnd(0.07, 0.13), c: Math.random() < 0.65 ? GREEN : PINK, tall: Math.random() < 0.3, post: 1, upd: rainUpd, draw: rainDraw });
        }
      },
      ground(ctx, I, h) {
        const t = I.t;
        // the floor's debug mesh, world-aligned, with tiles that failed to load
        const R = RO, gx0 = Math.floor(h.x - R), gy0 = Math.floor(h.y - R);
        ctx.save();
        ctx.translate(0, BY(0, h.z)); ctx.scale(1, S);
        ctx.beginPath(); ctx.arc(h.x, h.y, R, 0, TAU); ctx.clip();
        for (let gx = gx0; gx <= gx0 + 2 * R + 1; gx++) for (let gy = gy0; gy <= gy0 + 2 * R + 1; gy++) {
          const hsh = A.hash(gx * 12.9898 + gy * 78.233);
          if (hsh < 0.07) { ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(gx, gy, 1, 1); }
          else if (hsh < 0.13) { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? MAG : '#100010'; ctx.fillRect(gx + i / 2, gy + j / 2, 0.5, 0.5); } }
          else if (hsh > 0.97 && Math.sin(t * 9 + hsh * 50) > 0) { ctx.fillStyle = 'rgba(25,227,160,0.35)'; ctx.fillRect(gx, gy, 1, 1); }
        }
        ctx.strokeStyle = 'rgba(25,227,160,0.45)'; ctx.lineWidth = 0.025;
        ctx.beginPath();
        for (let gx = gx0; gx <= gx0 + 2 * R + 1; gx++) { ctx.moveTo(gx, gy0); ctx.lineTo(gx, gy0 + 2 * R + 1); }
        for (let gy = gy0; gy <= gy0 + 2 * R + 1; gy++) { ctx.moveTo(gx0, gy); ctx.lineTo(gx0 + 2 * R + 1, gy); }
        ctx.stroke();
        ctx.restore();
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.strokeStyle = GREEN; ctx.lineWidth = 0.05; ctx.setLineDash([0.3, 0.2]); ctx.lineDashOffset = -t;
        ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.restore();
      },
      back(ctx, I, h) {
        const st = I.st, g = st.ghost;
        terrain(ctx, I, h, false);
        for (const tg of st.trail) {
          const a = 1 - tg.age / 0.6;
          ctx.save(); ctx.translate(tg.j, 0);
          ctx.beginPath();
          for (const p of tg.faces) { ctx.moveTo(p[0], p[1]); for (let q = 2; q < p.length; q += 2) ctx.lineTo(p[q], p[q + 1]); ctx.closePath(); }
          ctx.fillStyle = A.rgb(((tg.age * 20) | 0) % 2 ? PINK : '#0a1a14', 0.16 * a); ctx.fill();
          ctx.strokeStyle = A.rgb(GREEN, 0.55 * a); ctx.lineWidth = 0.025; ctx.stroke();
          ctx.restore();
        }
        if (g && g.age < 0.7) {
          const a = 1 - g.age / 0.7;
          ctx.save(); ctx.translate(g.dx, g.dy);
          ctx.beginPath();
          for (const p of g.faces) { ctx.moveTo(p[0], p[1]); for (let q = 2; q < p.length; q += 2) ctx.lineTo(p[q], p[q + 1]); ctx.closePath(); }
          ctx.fillStyle = A.rgb(PINK, 0.25 * a); ctx.fill();
          ctx.strokeStyle = A.rgb(GREEN, 0.8 * a); ctx.lineWidth = 0.03; ctx.stroke();
          ctx.restore();
        }
        cubes(ctx, I, h, false); lateLimbs(ctx, I, h, false);
      },
      front(ctx, I, h) { cubes(ctx, I, h, true); lateLimbs(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st, t = I.t;
        // you, in slices that arrived out of order
        const x0 = h.x - 2.3, x1 = h.x + 2.3, y0 = BY(h.y, h.z + 5.0), y1 = BY(h.y, h.z) + 0.45;
        const sn = K.snap(ctx, x0 - 1.4, y0, x1 + 1.4, y1);
        if (sn) {
          const n = st.off.length, hh = (y1 - y0) / n;
          for (let i = 0; i < n; i++) {
            const d = st.off[i];
            if (Math.abs(d) < 0.02) continue;
            ctx.save(); ctx.beginPath(); ctx.rect(x0 - 1.4, y0 + i * hh, x1 - x0 + 2.8, hh); ctx.clip();
            K.paste(ctx, sn, d, 0);
            if (Math.abs(d) > 0.4) { K.add(ctx); ctx.fillStyle = d > 0 ? 'rgba(25,227,160,0.22)' : 'rgba(255,61,139,0.22)'; ctx.fillRect(x0 + d, y0 + i * hh, x1 - x0, hh); K.norm(ctx); }
            ctx.restore();
          }
        }
        spikes(ctx, I);
        // the debug view nobody turned off
        const tp = st.tp > 0, bw = tp ? 2.4 : 1.3;
        ctx.lineWidth = 0.03; ctx.strokeStyle = tp ? PINK : GREEN;
        boxEdges(ctx, h, -bw, bw, -0.7, 0.7, 0, 4.7);
        if (I.glitchAmt > 0.1) { ctx.strokeStyle = tp ? GREEN : PINK; boxEdges(ctx, h, -bw, bw, -0.7, 0.7, 0, 4.7, 0.35); }
        const tl = [h.x - bw, BY(h.y - 0.7, h.z + 4.7)];
        if (tp) label(ctx, 'plr_0  anim: <missing>  T-POSE', tl[0], tl[1] - 0.42, 0.44, '#1a0010', PINK);
        else label(ctx, 'plr_0  LOD' + (Math.floor(t * 3) % 4) + '  [' + (st.pct < 0 ? 'ERR' : 'SYNC') + ']', tl[0], tl[1] - 0.42, 0.44, '#04140e', GREEN);
        // axis gizmo at your feet
        const o = [h.x, BY(h.y, h.z)];
        ctx.lineWidth = 0.06; ctx.lineCap = 'butt';
        for (const [dx, dy, dz, col] of [[1.2, 0, 0, '#ff3a3a'], [0, 1.2, 0, '#3aff6a'], [0, 0, 1.2, '#3a8aff']]) {
          const e = [h.x + dx, BY(h.y + dy, h.z + dz)];
          ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(e[0], e[1]); ctx.stroke();
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(e[0], e[1], 0.08, 0, TAU); ctx.fill();
        }
        // a spinner that never quite finishes
        const c = [h.x, BY(h.y, h.z + 8.4)], spin = Math.floor(t * 12);
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * TAU - Math.PI / 2, d = (k - spin + 120) % 12, al = 0.2 + 0.8 * Math.pow(1 - d / 12, 2);
          ctx.fillStyle = A.rgb(GREEN, al);
          ctx.fillRect(c[0] + Math.cos(a) * 0.95 - 0.09, c[1] + Math.sin(a) * 0.95 - 0.09, 0.18, 0.18);
        }
        const pct = st.pct < 0 ? 'ERR' : st.pct + '%';
        label(ctx, pct, c[0] - (pct.length * 0.42 * 0.6) / 2, c[1], 0.42, st.pct < 0 ? PINK : '#ffffff');
        label(ctx, TXT[Math.floor(t * 2) % 4], c[0] - 1.3, c[1] - 1.45, 0.42, GREEN);
      },
    };
  }
})();
