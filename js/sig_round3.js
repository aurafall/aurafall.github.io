'use strict';
/* Aurafall — hand-built signatures, round three, part one:
   Winter's Crown, Borealis, Thunderhead, Celestine.
   Each one is a single idea built on the body in real depth. None of them stops for a set
   piece: they just keep living. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const sn = Math.sin, cs = Math.cos;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const PJ = (p) => [p[0], BY(p[1], p[2])];
  const dep = (p) => p[1] * C + p[2] * S;
  const CAMV = [0, C, S], LT = nrm([-0.4, 0.45, 0.8]), WHITE = [255, 255, 255];
  const facesPath = (ctx, faces) => { ctx.beginPath(); for (const f of faces) { const q = f.pts; ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); } };
  const bz = (h) => (h.bz === undefined ? h.z : h.bz);

  // a point in a body part's own space (x right, y forward, z up, from the part's middle) → world
  const Z0 = { head: 4.63, torso: 3 };
  function part(h, name, v) {
    const p = K.joint(h, name, v);
    if (p) return p;
    const d = K.dirs(h);
    return [h.x + d.rx * v[0] + d.fx * v[1], h.y + d.ry * v[0] + d.fy * v[1], bz(h) + Z0[name] + v[2]];
  }

  // ---- faceted solids: each solid keeps its own visible facets and sorts as one piece ----
  function solid(c) { return { c, d: dep(c), F: [] }; }
  // one flat facet: P its corners; the solid's middle tells outside from inside. Facets turned
  // from the camera are dropped. col(lit, facing) gives the fill.
  function facet(sd, P, col, edge) {
    let n = cross(sub(P[1], P[0]), sub(P[2], P[0]));
    let mx = 0, my = 0, mz = 0;
    for (const p of P) { mx += p[0]; my += p[1]; mz += p[2]; }
    const k = 1 / P.length, c = sd.c;
    mx *= k; my *= k; mz *= k;
    if (n[0] * (mx - c[0]) + n[1] * (my - c[1]) + n[2] * (mz - c[2]) < 0) n = [-n[0], -n[1], -n[2]];
    n = nrm(n);
    const fc = dot(n, CAMV);
    if (fc <= 0) return;
    const q = new Array(P.length * 2);
    for (let i = 0; i < P.length; i++) { q[i * 2] = P[i][0]; q[i * 2 + 1] = BY(P[i][1], P[i][2]); }
    sd.F.push({ q, f: col(Math.max(0, dot(n, LT)), fc), e: edge });
  }
  function drawSolids(ctx, L, lw = 0.02) {
    L.sort((a, b) => a.d - b.d);
    ctx.lineJoin = 'round';
    for (const sd of L) {
      for (const it of sd.F) {
        const q = it.q;
        ctx.beginPath(); ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath();
        ctx.fillStyle = it.f; ctx.fill();
        if (it.e) { ctx.strokeStyle = it.e; ctx.lineWidth = lw; ctx.stroke(); }
      }
    }
  }
  // crystal shading: dark facets keep the colour, lit ones go toward white, grazing ones glint
  const crystal = (base, a) => (lit, fc) => A.rgb(A.mix(A.mix(A.mul(base, 0.58), A.mix(base, WHITE, 0.62), 0.12 + 0.88 * lit), WHITE, 0.25 * (1 - fc) * (1 - fc)), a);

  // the frame of a wing on your back (as Dragonsoul's): out along the wing, up, and back. Seen
  // side-on the wing sweeps back toward your heels so it reads broad, and a wing that would
  // reach up past the title line folds narrower (its sideways and backward reach shrink, not its
  // height). Returns map(o, u, b) → world, and the wing's flat normal.
  function wingFrame(h, s, root, beat, WS, lim) {
    const d = K.dirs(h), ex = [d.rx, d.ry, 0], ef = [d.fx, d.fy, 0], up = [0, 0, 1], bk = [-ef[0], -ef[1], 0];
    const oD = [ex[0] * s, ex[1] * s, 0], cb = cs(beat), sb = sn(beat);
    const O2 = add(oD.map((v) => v * cb), up, sb), U2 = add(up.map((v) => v * cb), oD, -sb);
    const sideK = Math.abs(ef[0]), oK = WS * (1 - 0.25 * sideK), uK = WS, bK = WS * (1 + 0.9 * sideK);
    const raw = (q) => add(add(O2.map((v) => v * q[0] * oK), U2, q[1] * uK), bk, q[2] * bK);
    return {
      raw, root, fw: 1, O2, U2, bk,
      fold(keys) {
        const L = lim + (root[1] - h.y) * S;
        let fw = 1;
        for (const q of keys) {
          const v = raw(q), hz = v[2] * C, hy = -v[1] * S;
          if (hz + hy > L && hy > 0.01) fw = Math.min(fw, (L - hz) / hy);
        }
        this.fw = A.clamp(fw, 0.3, 1);
      },
      at(q) { const v = raw(q), f = this.fw; return [root[0] + v[0] * f, root[1] + v[1] * f, root[2] + v[2]]; },
    };
  }

  // =====================================================================
  // WINTER'S CROWN — the long winter crowned its heir. A crown of clear ice grows from your brow:
  // faceted spires, low over your face and rising to a tall back that fans out behind your
  // head, a pale gem set at the front. Icicles hang from your shoulders down your back, frost
  // has climbed your legs, and a slow ribbon of snow winds round you. You stand with your chin
  // up and your arms held a little out, and your breath smokes on the cold air.
  // =====================================================================
  {
    const IL = [236, 250, 255], IM = [150, 210, 255], ID = [52, 118, 210];
    // ice: deep blue in shade, pale where the light falls, white at the edges you see glancing
    const iceF = (k, a) => (lit, fc) => A.rgb(A.mix(A.mix(A.mix(ID, IM, 0.2 + 0.8 * lit), WHITE, 0.4 * lit * lit + 0.3 * (1 - fc) * (1 - fc)), WHITE, k), a);
    const ICE = iceF(0, 0.88), ICEL = iceF(0.22, 0.9), ICET = iceF(0.35, 0.92);
    // the spires, in your head's own space: angle round the brow (0 = over your face), how far
    // out, how high they start, how tall, how much they lean out, how thick
    const SPI = [];
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * TAU, b = (1 - cs(a)) / 2, alt = i % 2;
      SPI.push({ a, r: 0.9, z: 0.36, h: (0.6 + 2.6 * Math.pow(b, 1.5)) * (alt ? 0.62 : 1) + 0.14 * A.hash(i * 3.3), tilt: 0.18 + 0.36 * b, w: (0.13 + 0.09 * b) * (alt ? 0.8 : 1), lt: alt });
    }
    for (let j = 0; j < 7; j++) {
      const o = j - 3, a = Math.PI + o * 0.36;
      SPI.push({ a, r: 1.14, z: 0.0, h: 4.3 - Math.abs(o) * 0.55 + 0.12 * A.hash(j * 9.7), tilt: 0.2 + Math.abs(o) * 0.15, w: 0.22 - Math.abs(o) * 0.022, lt: 0 });
    }
    // the icicles down your back, in your torso's own space
    const ICI = [];
    for (let i = 0; i < 12; i++) {
      const a = Math.PI - 1.35 + (i / 11) * 2.7, b = 1 - Math.abs(i - 5.5) / 5.5;
      ICI.push({ x: sn(a) * 1.02, y: cs(a) * 0.62, len: (0.45 + 0.85 * b) * (i % 2 ? 0.7 : 1) + 0.1 * A.hash(i * 5.1), r: 0.08 + 0.05 * b });
    }
    function spireSolid(h, sp, L, q) {
      const ca = cs(sp.a), sa = sn(sp.a);
      const B = [sa * sp.r, ca * sp.r, sp.z], U = nrm([sa * sp.tilt, ca * sp.tilt, 1]), P1 = [ca, -sa, 0], P2 = cross(U, P1);
      const ring = (c, w) => { const R = []; for (let k = 0; k < 6; k++) { const q2 = (k / 6) * TAU + 0.26, cq = cs(q2) * w, sq = sn(q2) * w; R.push(part(h, 'head', [c[0] + P1[0] * cq + P2[0] * sq, c[1] + P1[1] * cq + P2[1] * sq, c[2] + P1[2] * cq + P2[2] * sq])); } return R; };
      const R0 = ring(B, sp.w), R1 = ring(add(B, U, sp.h * 0.7), sp.w * 0.9), T = part(h, 'head', add(B, U, sp.h));
      const sd = solid(part(h, 'head', add(B, U, sp.h * 0.4)));
      const side = sp.lt ? ICEL : ICE, tip = ICET, e = q ? 'rgba(255,255,255,0.6)' : null;
      for (let k = 0; k < 6; k++) { const k2 = (k + 1) % 6; facet(sd, [R0[k], R0[k2], R1[k2], R1[k]], side, e); facet(sd, [R1[k], R1[k2], T], tip, e); }
      sd.tip = T;
      L.push(sd);
    }
    // the band round your brow: a ring of ice, its inside showing at the back
    function band(h, L) {
      const n = 16, z0 = 0.3, z1 = 0.56, r = 0.8, O = part(h, 'head', [0, 0, 0.43]);
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * TAU, a1 = ((i + 1) / n) * TAU;
        const P = [part(h, 'head', [sn(a0) * r, cs(a0) * r, z0]), part(h, 'head', [sn(a1) * r, cs(a1) * r, z0]), part(h, 'head', [sn(a1) * r, cs(a1) * r, z1]), part(h, 'head', [sn(a0) * r, cs(a0) * r, z1])];
        const m = lerp3(P[0], P[2], 0.5), sd = solid(m);
        let nn = nrm(cross(sub(P[1], P[0]), sub(P[3], P[0])));
        if (dot(nn, sub(m, O)) < 0) nn = [-nn[0], -nn[1], -nn[2]];
        const fc = dot(nn, CAMV), lit = Math.max(0, dot(nn, LT));
        const f = fc > 0 ? A.rgb(A.mix(A.mul(IM, 0.75), IL, 0.3 + 0.7 * lit), 0.95) : A.rgb(A.mul(ID, 0.9), 0.85);
        const q = []; for (const p of P) q.push(p[0], BY(p[1], p[2]));
        sd.F.push({ q, f, e: 'rgba(255,255,255,0.35)' });
        L.push(sd);
      }
      // the gem at the front: a small octahedron of pale blue
      const G = part(h, 'head', [0, 0.86, 0.47]), g = 0.17, sd = solid(G), V = [part(h, 'head', [0, 0.86, 0.47 + g * 1.3]), part(h, 'head', [0, 0.86, 0.47 - g * 1.3]), part(h, 'head', [g, 0.86, 0.47]), part(h, 'head', [0, 0.86 + g, 0.47]), part(h, 'head', [-g, 0.86, 0.47]), part(h, 'head', [0, 0.86 - g, 0.47])];
      const gc = crystal([150, 210, 255], 1);
      for (let k = 0; k < 4; k++) { const a = V[2 + k], b = V[2 + ((k + 1) % 4)]; facet(sd, [V[0], a, b], gc, 'rgba(255,255,255,0.7)'); facet(sd, [V[1], b, a], gc, 'rgba(255,255,255,0.7)'); }
      sd.gem = G;
      L.push(sd);
    }
    function icicles(h, L, q) {
      const cone = ICE, e = q ? 'rgba(255,255,255,0.45)' : null;
      for (const ic of ICI) {
        const top = [ic.x, ic.y, 0.95], out = nrm([ic.x, ic.y, 0]), tg = [-out[1], out[0], 0], r = ic.r;
        const P = [add(add(top, tg, r), out, 0.02), add(top, out, r * 1.3), add(add(top, tg, -r), out, 0.02), add(top, out, -r * 0.4)].map((v) => part(h, 'torso', v));
        const T = part(h, 'torso', [ic.x + out[0] * 0.12, ic.y + out[1] * 0.12, 0.95 - ic.len]);
        const sd = solid(part(h, 'torso', [ic.x, ic.y, 0.95 - ic.len * 0.35]));
        for (let k = 0; k < 4; k++) facet(sd, [P[k], P[(k + 1) % 4], T], cone, e);
        sd.ice = 1;
        L.push(sd);
      }
    }
    // a slow ribbon of snow winding up round you
    function ribbon(ctx, I, h, front) {
      const t = I.t, P = new Path2D(), Q = new Path2D(), Ln = new Path2D(), n = I.q < 0.7 ? 30 : 48;
      let pen = false;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), a = t * 0.45 + u * 2 * TAU * 0.85, rad = 1.75 + 0.3 * sn(u * 5 + t * 0.6);
        const y = h.y + sn(a) * rad * 0.92;
        if ((y > h.y) !== front) { pen = false; continue; }
        const z = bz(h) + 0.25 + u * 6.1 + sn(t * 1.2 + u * 7) * 0.18;
        const x = h.x + cs(a) * rad, sy = BY(y, z), w = sn(Math.PI * u), sz = 0.05 + 0.1 * w * (0.6 + 0.4 * A.hash(i * 3.7));
        if (pen) Ln.lineTo(x, sy); else Ln.moveTo(x, sy);
        pen = true;
        const tg = i % 3 ? P : Q;
        tg.moveTo(x + sz, sy); tg.arc(x, sy, sz, 0, TAU);
        if (i % 2 === 0) { const ox = sn(i * 7.3) * 0.22, oy = cs(i * 4.1) * 0.18; tg.moveTo(x + ox + sz * 0.6, sy + oy); tg.arc(x + ox, sy + oy, sz * 0.6, 0, TAU); }
      }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(200,235,255,0.16)'; ctx.lineWidth = 0.42; ctx.stroke(Ln);
      ctx.strokeStyle = 'rgba(255,255,255,0.26)'; ctx.lineWidth = 0.1; ctx.stroke(Ln);
      ctx.lineCap = 'butt';
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill(P);
      ctx.fillStyle = 'rgba(180,225,255,0.9)'; ctx.fill(Q);
    }
    const BLOOM = (() => { const P = new Path2D(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, ca = cs(a), sa = sn(a); P.moveTo(0, 0); P.lineTo(ca, sa); for (const u of [0.35, 0.62]) { const bx = ca * u, by = sa * u, l = 0.3 * (1.05 - u); P.moveTo(bx, by); P.lineTo(bx + cs(a + 0.9) * l, by + sn(a + 0.9) * l); P.moveTo(bx, by); P.lineTo(bx + cs(a - 0.9) * l, by + sn(a - 0.9) * l); } } return P; })();
    const FLAKE = BLOOM;
    function flakeUpd(p, dt) { p.z -= p.vf * dt; p.x += sn(p.age * 0.9 + p.ph) * dt * 0.35; p.rot += p.vr * dt; if (p.z < p.gz) p.life = 0; }
    function flakeDraw(ctx, p, bx, by, a) {
      ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.scale(p.r, p.r);
      ctx.lineCap = 'round'; ctx.strokeStyle = A.rgb(ID, 0.3 * a); ctx.lineWidth = 0.24; ctx.stroke(FLAKE);
      ctx.strokeStyle = A.rgb(WHITE, 0.95 * a); ctx.lineWidth = 0.1; ctx.stroke(FLAKE);
      ctx.restore();
    }
    function breathUpd(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += dt * 0.25; }
    function breathDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(WHITE, 0.32 * a * (1 - p.age / p.life)); ctx.beginPath(); ctx.arc(bx, by, 0.12 + p.age * 0.5, 0, TAU); ctx.fill(); }
    function build(I, h) {
      const st = I.st, q = I.q >= 0.7, L = [];
      for (const sp of SPI) spireSolid(h, sp, L, q);
      band(h, L);
      icicles(h, L, q);
      // in front of your head or body, or behind it
      const hc = part(h, 'head', [0, 0, 0]), tc = part(h, 'torso', [0, 0, 0]);
      st.F = []; st.B = [];
      for (const s of L) (s.c[1] > (s.ice ? tc[1] : hc[1]) ? st.F : st.B).push(s);
      st.tips = L.filter((s) => s.tip);
      st.hc = hc;
    }
    // ---- what fills the space round you, as particle layers: a blizzard wound round you with wind
    // streaking through it, frost mist rolling over the floor, great ice shards turning round you,
    // a ring of frost glinting about your crown, snow sifting down, and frost spreading underfoot
    const WCV = A.FX.V, WHEAD = (I, h) => K.head(h, 0.6), WCH = (I, h) => K.chest(h, 0, 0), WCR = WCV.plane([0.1, -0.15, 1]);
    // a shard of clear ice, faceted, turning as it goes
    function iceShard(ctx, p, i, I) {
      const t = I.t * (0.6 + i * 0.1) + i * 1.7, tl = 0.45 * Math.sin(i * 2.1 + 0.4), L = 0.8, w = 0.24, ct = Math.cos(tl), st = Math.sin(tl);
      const V = [[0, 0, L], [0, 0, -L * 0.65]];
      for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2 + t; V.push([Math.cos(a) * w, Math.sin(a) * w, 0.12]); }
      const Q = V.map(([x, y, z]) => { const y2 = y * ct - z * st, z2 = y * st + z * ct; return [p[0] + x, BY(p[1] + y2, p[2] + z2), p[1] + y2]; });
      const F = [];
      for (let k = 0; k < 4; k++) { const a = 2 + k, b = 2 + ((k + 1) % 4); F.push([0, a, b, k, 1], [1, a, b, k, 0]); }
      F.sort((f, g) => (Q[g[0]][2] + Q[g[1]][2] + Q[g[2]][2]) - (Q[f[0]][2] + Q[f[1]][2] + Q[f[2]][2]));
      ctx.globalCompositeOperation = 'source-over'; ctx.lineJoin = 'round';
      for (const [a, b, c, k, up] of F) {
        ctx.fillStyle = up ? (k % 2 ? 'rgba(223,244,255,0.62)' : 'rgba(170,218,250,0.5)') : (k % 2 ? 'rgba(120,180,232,0.5)' : 'rgba(80,140,210,0.45)');
        ctx.beginPath(); ctx.moveTo(Q[a][0], Q[a][1]); ctx.lineTo(Q[b][0], Q[b][1]); ctx.lineTo(Q[c][0], Q[c][1]); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.025; ctx.beginPath();
      for (let k = 0; k < 4; k++) { const q = Q[2 + k]; ctx.moveTo(Q[0][0], Q[0][1]); ctx.lineTo(q[0], q[1]); }
      ctx.stroke();
      ctx.globalCompositeOperation = 'lighter'; K.glow(ctx, '#bfe8ff', Q[0][0], Q[0][1], 0.35, 0.7);
    }
    const wcVfx = () => [
      { kind: 'glow', side: -1, at: WCH, r: 7, sy: 1.1, color: '#9fd8ff', alpha: 0.09 },
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 8, r0: 2.6, h: 7 }, rate: 45, prewarm: 3, life: [1.6, 2.6], orbit: 1.4, speed: [0.3, 0.8], dir: 'up', tex: 'flake', size: [0.08, 0.13, 0.06], sj: [0.6, 1.4], alpha: [0, 1, 0], pick: ['#ffffff', '#dff4ff', '#bfe8ff'], rot: [0, TAU], spin: [-2, 2] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.5], shape: { k: 'cyl', r: 7, r0: 4, h: 5 }, rate: 10, life: [0.7, 1.1], dir: 'tan', speed: [6, 9], orbit: 1.2, tex: 'streak', stretch: 0.12, maxLen: 2.2, size: [0.03, 0.05, 0.02], alpha: [0, 0.5, 0], color: ['#e8f8ff'] },
      { local: 1, lo: 1, at: (I, h) => [h.x, h.y, h.z + 0.2], shape: { k: 'cyl', even: 1, r: 7, r0: 2, h: 0.8, fy: 0.75 }, rate: 3, prewarm: 6, life: [4, 6], orbit: 0.25, tex: 'smoke', size: [1.6, 2.6, 3], alpha: [0, 0.22, 0], pick: ['#cfeaff', '#a8d4ff'] },
      { kind: 'orbit', at: WCH, n: 5, r: [4.6, 5.4, 6.2, 5, 5.8], tilts: [0.25, -0.2, 0.35, -0.4, 0.1], yaws: [0, 1.25, 2.5, 3.75, 5], speed: 0.45, speeds: [1, 0.9, 1.1, 0.95, 1.05], bob: 0.5, draw: iceShard, trail: { time: 0.6, width: [0.08, 0], color: ['#ffffff', '#9fd8ff'], alpha: [0.5, 0] } },
      { kind: 'band', at: WHEAD, axis: () => WCR, r: 2.4, width: 0.04, glow: 4, color: '#dff4ff', alpha: 0.45 },
      { local: 1, at: WHEAD, shape: { k: 'ring', r: 2.5, r0: 2.3, axis: () => WCR }, rate: 14, life: [0.6, 1.2], tex: 'glint', size: [0, 0.26, 0], alpha: [0, 1, 0], color: ['#ffffff'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 9.5], shape: { k: 'cyl', r: 7.5, h: 2 }, rate: 14, prewarm: 6, life: [5, 7], speed: [0.9, 1.3], dir: 'down', spread: 0.25, tex: 'flake', size: [0.1, 0.14, 0.1], alpha: [0, 0.9, 0.8, 0], pick: ['#ffffff', '#dff4ff'], rot: [0, TAU], spin: [-1, 1] },
      { kind: 'ring', ground: 1, every: [2.6, 3.2], life: 2.6, r: [1.5, 8.5], alpha: [0.5, 0.25, 0], width: [0.14, 0.06, 0.03], color: ['#ffffff', '#9fd8ff', '#4a8ac0'] },
      { ground: 1, local: 1, add: 0, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'ring', r: 6.5, r0: 1.5 }, rate: 6, prewarm: 3, life: [2, 3], tex: 'flake', size: [0.25, 0.35, 0.3], alpha: [0, 0.7, 0], color: ['#f4fbff'], rot: [0, TAU] },
      { local: 1, at: WCH, shape: { k: 'sphere', r: 6 }, rate: 10, life: [0.5, 1], tex: 'star', size: [0, 0.22, 0], alpha: [0, 1, 0], color: ['#ffffff'] },
    ];
    SIG.wintercrown = {
      plateZ: 11.5,
      vfx: wcVfx,
      reach: { rx: 15, up: 20, dn: 10 },
      view: { k: 0.56, y: -3.3 },
      init(I, st) { st.fs = 0; st.br = 1; st.steps = []; st.lx = null; st.ly = 0; st.F = []; st.B = []; st.tips = []; },
      tint() { return { c: [214, 242, 255], k: 0.42, e: 0.22, ol: 1.2 }; },
      light() { return { r: 10, c: '#bfe8ff', f: 0.55 }; },
      update(I, dt, h) {
        const st = I.st;
        build(I, h);
        // flakes drifting down close round you
        st.fs += dt * 2.6 * I.q;
        while (st.fs > 1) { st.fs -= 1; const a = Math.random() * TAU, r = A.rnd(0.6, 3.6); I.add({ x: h.x + cs(a) * r, y: h.y + sn(a) * r * 0.9, z: h.z + A.rnd(6, 8), gz: h.z, vf: A.rnd(0.8, 1.4), life: 9, fin: 0.6, r: A.rnd(0.2, 0.42), rot: Math.random() * TAU, vr: A.rnd(-0.8, 0.8), ph: Math.random() * TAU, upd: flakeUpd, draw: flakeDraw }); }
        // frost where you step
        if (st.lx === null) { st.lx = h.x; st.ly = h.y; }
        if (Math.hypot(h.x - st.lx, h.y - st.ly) > 0.8) { st.lx = h.x; st.ly = h.y; st.steps.push({ x: h.x + A.rnd(-0.3, 0.3), y: h.y + A.rnd(-0.3, 0.3), age: 0, r: A.rnd(0.55, 0.9), rot: Math.random() * TAU }); }
        for (const s of st.steps) s.age += dt;
        st.steps = st.steps.filter((s) => s.age < 5);
        // breath smoking on the cold air
        st.br -= dt;
        if (st.br <= 0 && !h.preview) {
          st.br = A.rnd(1.8, 2.8);
          const d = K.dirs(h), m = part(h, 'head', [0, 0.7, -0.25]);
          for (let k = 0; k < 4; k++) I.add({ x: m[0], y: m[1], z: m[2], vx: d.fx * A.rnd(0.5, 0.9), vy: d.fy * A.rnd(0.5, 0.9), life: A.rnd(0.9, 1.3), upd: breathUpd, draw: breathDraw });
        }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.3);
        g.addColorStop(0, 'rgba(235,248,255,0.5)'); g.addColorStop(0.65, 'rgba(210,238,255,0.28)'); g.addColorStop(1, 'rgba(210,238,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 2.3, 0, TAU); ctx.fill();
        ctx.lineCap = 'round';
        ctx.save(); ctx.rotate(t * 0.03); ctx.scale(1.35, 1.35); ctx.strokeStyle = 'rgba(90,168,255,0.28)'; ctx.lineWidth = 0.06; ctx.stroke(BLOOM); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.025; ctx.stroke(BLOOM); ctx.restore();
        ctx.restore();
        for (const s of st.steps) {
          const a = s.age < 0.3 ? s.age / 0.3 : s.age > 3.8 ? 1 - (s.age - 3.8) / 1.2 : 1, k = s.r * Math.min(1, s.age * 4);
          ctx.save(); K.ground(ctx, s.x, s.y, h.z); ctx.rotate(s.rot); ctx.scale(k, k);
          ctx.strokeStyle = A.rgb(WHITE, 0.75 * a); ctx.lineWidth = 0.06; ctx.lineCap = 'round'; ctx.stroke(BLOOM);
          ctx.restore();
        }
      },
      solidBack(ctx, I) { drawSolids(ctx, I.st.B, 0.022); },
      solidFront(ctx, I) { drawSolids(ctx, I.st.F, 0.022); },
      back(ctx, I, h) {
        const st = I.st, t = I.t;
        // cold light caught inside the tall back of the crown
        if (st.hc) { K.add(ctx); const p = PJ(add(st.hc, [0, -0.5, 2.8])); K.glow(ctx, '#9fdcff', p[0], p[1], 3, 0.26 + 0.06 * sn(t * 1.1)); K.norm(ctx); }
        ribbon(ctx, I, h, false);
      },
      front(ctx, I, h) {
        const st = I.st, t = I.t;
        ribbon(ctx, I, h, true);
        // a glint runs from spire to spire
        K.add(ctx);
        for (let i = 0; i < st.tips.length; i++) {
          const tw = Math.pow(Math.max(0, sn(t * 1.3 + i * 2.17)), 26);
          if (tw < 0.05) continue;
          const p = PJ(st.tips[i].tip);
          ctx.fillStyle = A.rgb(WHITE, tw); K.flare(ctx, p[0], p[1], 0.55 * tw, 0.08, 0.2); ctx.fill();
        }
        K.norm(ctx);
      },
      post(ctx, I, h) {
        if (!h.faces || !h.faces.length) return;
        // frost climbing your legs
        const b = bz(h), g = ctx.createLinearGradient(0, BY(h.y, b), 0, BY(h.y, b + 2));
        g.addColorStop(0, 'rgba(235,248,255,0.5)'); g.addColorStop(0.55, 'rgba(210,238,255,0.22)'); g.addColorStop(1, 'rgba(210,238,255,0)');
        facesPath(ctx, h.faces); ctx.fillStyle = g; ctx.fill();
      },
    };
  }

  // =====================================================================
  // BOREALIS — the northern lights, wound round you. Three curtains of light hang in the air at
  // different distances, each a real sheet that folds as it goes round: bright green along its
  // lower hem, fading up through cyan into violet, rayed like the real thing. They turn slowly,
  // the outer ones lag behind when you move, and you float in the middle of them with your head
  // tipped back and your arms spread low, over a small patch of ice that holds their colours.
  // =====================================================================
  {
    const GR = [40, 255, 160], VI = [158, 96, 255], CY = [70, 210, 255], MG = [235, 90, 220];
    const CUR = [
      { r: 1.6, span: 3.7, z0: 0.7, rise: 1.5, H: 4.6, spd: 0.34, ph: 0.4, c0: GR, c1: VI, lag: 0.08 },
      { r: 2.8, span: 4.3, z0: 0.25, rise: 2, H: 6.2, spd: -0.24, ph: 2.6, c0: GR, c1: VI, lag: 0.17 },
      { r: 4.0, span: 4.7, z0: 0.0, rise: 2.2, H: 7.4, spd: 0.17, ph: 4.6, c0: GR, c1: MG, lag: 0.28 },
    ];
    function curtain(ctx, I, h, i, front) {
      const st = I.st, t = I.t, cu = CUR[i], cc = st.cc[i], n = I.q < 0.7 ? 14 : 26;
      const a0 = cu.ph + t * cu.spd, b0 = bz(h);
      const c0 = A.mix(cu.c0, CY, 0.15 + 0.15 * sn(t * 0.3 + i * 2)), c1 = A.mix(cu.c1, VI, 0.2 + 0.2 * sn(t * 0.23 + i));
      const hem0 = A.rgb(A.mix(c0, WHITE, 0.45), 1), c0s = A.rgb(c0, 1);
      const P = [];
      for (let j = 0; j <= n; j++) {
        const u = j / n, a = a0 + u * cu.span, r = cu.r + 0.24 * sn(a * 3 + t * 0.9 + i * 2) + 0.12 * sn(a * 7 - t * 1.3);
        const x = cc[0] + cs(a) * r, y = cc[1] + sn(a) * r, z = b0 + cu.z0 + cu.rise * u + 0.15 * sn(t * 0.7 + u * 4);
        const env = Math.pow(sn(Math.PI * u), 0.6), H = cu.H * (0.6 + 0.4 * Math.pow(sn(u * 5 + t * 0.5 + i), 2)) * env;
        const sw = 0.35 * sn(t * 0.6 + u * 3 + i);
        P.push({ x, y, z, by: BY(y, z), tx: x - sn(a) * sw, ty: BY(y + cs(a) * sw, z + H), env });
      }
      // a faint veil of night behind the sheet, so its light keeps its colour against daylight
      // grass instead of washing out to white; then the light itself, added on top
      const hem = new Path2D(), veil = new Path2D(), S2 = [];
      let pen = false, hy = 0, ty = 0, nv = 0;
      for (let j = 1; j <= n; j++) {
        const p = P[j - 1], q = P[j];
        if (((p.y + q.y) / 2 > h.y) !== front || p.env + q.env < 0.04) { pen = false; continue; }
        veil.moveTo(p.x, p.by); veil.lineTo(q.x, q.by); veil.lineTo(q.tx, q.ty); veil.lineTo(p.tx, p.ty); veil.closePath();
        hy += p.by; ty += p.ty; nv++;
        S2.push(j);
        if (!pen) { hem.moveTo(p.x, p.by); pen = true; }
        hem.lineTo(q.x, q.by);
      }
      if (!nv) return;
      hy /= nv; ty /= nv;
      const vg = ctx.createLinearGradient(0, hy, 0, ty);
      vg.addColorStop(0, 'rgba(14,16,46,0.34)'); vg.addColorStop(0.55, 'rgba(24,14,56,0.26)'); vg.addColorStop(1, 'rgba(24,14,56,0)');
      ctx.fillStyle = vg; ctx.fill(veil);
      K.add(ctx);
      for (const j of S2) {
        const p = P[j - 1], q = P[j];
        const ray = 0.55 + 0.45 * sn(j * 1.9 + t * 2.2 + i * 1.3), a = 0.95 * ((p.env + q.env) / 2) * ray;
        const mbx = (p.x + q.x) / 2, mby = (p.by + q.by) / 2, mtx = (p.tx + q.tx) / 2, mty = (p.ty + q.ty) / 2;
        const g = ctx.createLinearGradient(mbx, mby, mtx, mty);
        g.addColorStop(0, A.rgb(A.mix(c0, WHITE, 0.3), a * 0.85)); g.addColorStop(0.12, A.rgb(c0, a * 0.7)); g.addColorStop(0.5, A.rgb(A.mix(c0, c1, 0.65), a * 0.58)); g.addColorStop(0.8, A.rgb(c1, a * 0.4)); g.addColorStop(1, A.rgb(c1, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(p.x, p.by); ctx.lineTo(q.x, q.by); ctx.lineTo(q.tx, q.ty); ctx.lineTo(p.tx, p.ty); ctx.closePath(); ctx.fill();
      }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.globalAlpha = 0.3; ctx.strokeStyle = c0s; ctx.lineWidth = 0.16; ctx.stroke(hem);
      ctx.globalAlpha = 0.35; ctx.strokeStyle = hem0; ctx.lineWidth = 0.04; ctx.stroke(hem);
      ctx.globalAlpha = 1; ctx.lineCap = 'butt';
      K.norm(ctx);
    }
    function moteUpd(p, dt) { p.z += p.vz * dt; p.x += sn(p.age * 1.3 + p.ph) * dt * 0.2; }
    function moteDraw(ctx, p, bx, by, a) { K.glow(ctx, p.c, bx, by, 0.32, 0.6 * a); ctx.fillStyle = A.rgb(WHITE, 0.85 * a); ctx.fillRect(bx - 0.03, by - 0.03, 0.06, 0.06); }
    // round it all: a crown of aurora high overhead, its rays hanging down toward you; light running
    // up the curtains; frost glittering in the air and snow drifting down through the colour; a few
    // wisps of it circling you with tails, your hands trailing it; and ripples crossing the ice
    const V = A.FX.V, HGR = A.toHex(GR), HVI = A.toHex(VI), HCY = A.toHex(CY), HMG = A.toHex(MG);
    const SKY = V.plane([0, -0.22, 1]);
    const borVfx = () => [
      { kind: 'glow', under: 1, side: -1, at: (I, h) => [h.x, h.y - 1, h.z + 7.5], r: 8, color: '#40c8b0', alpha: 0.13 },
      // the crown overhead: rays along a great ring, green at the foot, violet up top
      { local: 1, at: (I, h) => [h.x, h.y - 0.5, h.z + 8.2], shape: { k: 'ring', r: 4.6, r0: 3.9, axis: () => SKY }, rate: 48, prewarm: 3, life: [1.6, 2.8], spinAxis: SKY[2], orbit: 0.18, tex: 'ray', aspect: 7, size: [0.1, 0.15, 0.12], sj: [0.7, 1.4], alpha: [0, 0.5, 0.4, 0], color: [HGR, '#2affd0', HVI] },
      { local: 1, at: (I, h) => [h.x, h.y - 0.5, h.z + 8.6], shape: { k: 'ring', r: 3.8, r0: 3.1, axis: () => SKY }, rate: 22, prewarm: 3, life: [1.6, 2.6], spinAxis: SKY[2], orbit: -0.12, tex: 'ray', aspect: 6, size: [0.09, 0.13, 0.1], alpha: [0, 0.4, 0], color: [HCY, HVI, HMG] },
      // light running up the curtains
      { local: 1, shape: { k: 'ring', r: 4.2, r0: 1.4 }, rate: 34, life: [1.4, 2.2], speed: [2.4, 3.6], dir: 'up', orbit: 0.25, tex: 'streak', stretch: 0.12, maxLen: 1.6, size: [0.06, 0.1, 0.04], alpha: [0, 0.9, 0], color: ['#c8fff0', HGR, HVI] },
      // frost glittering in the air, snow drifting down through the colour
      { shape: { k: 'cyl', r: 5, h: 8 }, rate: 22, life: [0.5, 1.1], tex: 'glint', size: [0, 0.26, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#c8fff0', '#e0d0ff'] },
      { local: 1, shape: { k: 'cyl', r: 5.5, h: 3 }, at: (I, h) => [h.x, h.y, h.z + 8], rate: 7, prewarm: 6, life: [5, 7], speed: [0.5, 0.8], dir: 'down', spread: 0.25, tex: 'flake', size: [0.12, 0.16, 0.12], sj: [0.7, 1.3], alpha: [0, 0.8, 0.8, 0], pick: ['#e8fffa', '#d8e8ff'], rot: [0, TAU], spin: [-1, 1] },
      // stars coming out over the crown
      { at: (I, h) => [h.x, h.y - 1, h.z + 12], shape: { k: 'shell', r: 7, r0: 3, fz: 0.5 }, rate: 10, life: [1.2, 2.4], tex: 'star', size: [0, 0.26, 0], alpha: [0, 0.9, 0], color: ['#f0fff8'] },
      // wisps of it circling you, and your hands trailing it
      { kind: 'orbit', at: (I, h) => [h.x, h.y, bz(h) + 2.4], n: 3, r: [2.3, 2.8, 3.3], tilts: [0.45, -0.35, 0.7], yaws: [0, 2.1, 4.2], speed: 0.9, speeds: [1.2, 1, 0.8], bob: 0.35, body: { tex: 'glow', size: 0.36, color: '#c8fff0' }, trail: { time: 1.1, width: [0.14, 0], color: [HGR, HCY, HVI], alpha: [0.8, 0] } },
      { kind: 'trail', at: (I, h) => K.hand(h, -1), time: 0.6, width: [0.12, 0], color: [HGR, HVI], alpha: [0.7, 0] },
      { kind: 'trail', at: (I, h) => K.hand(h, 1), time: 0.6, width: [0.12, 0], color: [HCY, HMG], alpha: [0.7, 0] },
      { at: (I, h) => K.hand(h, -1), shape: { k: 'sphere', r: 0.2 }, rate: 8, life: [0.6, 1], speed: [0.2, 0.5], tex: 'glint', size: [0, 0.18, 0], alpha: [0, 1, 0], color: ['#e0fff4'] },
      { at: (I, h) => K.hand(h, 1), shape: { k: 'sphere', r: 0.2 }, rate: 8, life: [0.6, 1], speed: [0.2, 0.5], tex: 'glint', size: [0, 0.18, 0], alpha: [0, 1, 0], color: ['#f0e0ff'] },
      // on the ice: ripples of the light crossing it, frost glinting, a low mist of colour
      { kind: 'ring', ground: 1, every: [1.4, 1.9], life: 2.6, r: [1.2, 6], alpha: [0.5, 0.2, 0], width: [0.12, 0.05, 0.02], color: ['#e0fff4', HCY, HVI] },
      { ground: 1, shape: { k: 'disk', r: 3.2 }, rate: 10, life: [0.5, 1.1], tex: 'glint', size: [0, 0.2, 0], alpha: [0, 1, 0], color: ['#e8fffa'] },
      { local: 1, ground: 1, shape: { k: 'ring', r: 5.5, r0: 1.5 }, rate: 2.5, prewarm: 4, life: [4, 6], orbit: 0.12, tex: 'nebula', size: [1, 1.6, 1.9], alpha: [0, 0.22, 0], pick: [HCY, HVI, '#2affb0'], rot: [0, TAU], spin: [-0.2, 0.2] },
    ];
    SIG.borealis = {
      plateZ: 14.6,
      view: { k: 0.42, y: -4.4 },
      vfx: borVfx,
      reach: { rx: 7.5, up: 17, dn: 3.5 },
      init(I, st) { st.cc = null; st.ms = 0; },
      tint(I) { return { c: A.mix(GR, VI, 0.5 + 0.5 * sn(I.t * 0.35)), k: 0.36, e: 0.16 }; },
      light(I) { return { r: 11, c: A.toHex(A.mix(GR, VI, 0.4 + 0.4 * sn(I.t * 0.35))), f: 0.6 }; },
      update(I, dt, h) {
        const st = I.st;
        if (!st.cc) st.cc = CUR.map(() => [h.x, h.y]);
        // the outer curtains are slow to follow you
        for (let i = 0; i < CUR.length; i++) { const k = Math.min(1, dt / CUR[i].lag); st.cc[i][0] += (h.x - st.cc[i][0]) * k; st.cc[i][1] += (h.y - st.cc[i][1]) * k; }
        st.ms += dt * 3 * I.q;
        while (st.ms > 1) { st.ms -= 1; const a = Math.random() * TAU, r = A.rnd(0.6, 3); I.add({ x: h.x + cs(a) * r, y: h.y + sn(a) * r, z: bz(h) + A.rnd(0.3, 3), vz: A.rnd(0.3, 0.7), life: A.rnd(2, 3.5), fin: 0.5, add: 1, ph: Math.random() * TAU, c: Math.random() < 0.6 ? '#3affb8' : '#b07bff', upd: moteUpd, draw: moteDraw }); }
      },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.scale(1.35, 1.35);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.3);
        g.addColorStop(0, 'rgba(30,60,90,0.4)'); g.addColorStop(0.75, 'rgba(40,80,110,0.25)'); g.addColorStop(1, 'rgba(40,80,110,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 2.3, 0, TAU); ctx.fill();
        // the lights held in the ice
        K.add(ctx);
        const cg = ctx.createConicGradient(t * 0.3, 0, 0);
        cg.addColorStop(0, 'rgba(58,255,184,0.3)'); cg.addColorStop(0.33, 'rgba(90,216,255,0.22)'); cg.addColorStop(0.66, 'rgba(176,123,255,0.3)'); cg.addColorStop(1, 'rgba(58,255,184,0.3)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, 2.05, 0, TAU); ctx.arc(0, 0, 1.1, 0, TAU, true); ctx.fill();
        ctx.strokeStyle = 'rgba(220,255,245,0.3)'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(0, 0, 2.1, 0, TAU); ctx.stroke();
        K.norm(ctx);
        ctx.restore();
      },
      back(ctx, I, h) { if (I.st.cc) for (let i = CUR.length - 1; i >= 0; i--) curtain(ctx, I, h, i, false); },
      front(ctx, I, h) { if (I.st.cc) for (let i = 0; i < CUR.length; i++) curtain(ctx, I, h, i, true); },
    };
  }

  // =====================================================================
  // THUNDERHEAD — the storm found its master. Your own thunderhead hangs over you, a solid,
  // dark anvil of cloud that boils and lights up from inside, and it rains only under it, on
  // you. You hold your right arm up into it like a lightning rod, the left braced across your
  // chest; every so often it strikes your hand and the cloud lights all at once, and once in a
  // while it hits the wet ground beside you instead.
  // =====================================================================
  {
    const ZC = 8.15, BASE = 7.05, BACK = -0.45;
    // a puff is a soft disc of nearly flat colour, so the puffs melt into one mass; what shapes
    // the cloud is that each one is a shade lighter on top (where it bulges into the light) and
    // the whole thing darkens toward its belly. Sprites are cached per shade.
    const SH = [[30, 35, 52], [52, 59, 82], [92, 101, 130], [140, 150, 182]], NSH = 10, SPR = [];
    function shadeCol(s) { const u = A.clamp(s, 0, 0.999) * (SH.length - 1), i = Math.floor(u), f = u - i; return SH[i].map((v, k) => v + (SH[i + 1][k] - v) * f); }
    function puffSpr(k) {
      if (SPR[k]) return SPR[k];
      const cv = document.createElement('canvas'); cv.width = cv.height = 96;
      const c = cv.getContext('2d');
      if (k < NSH) {
        const s = k / (NSH - 1), b = shadeCol(0.08 + 0.72 * s), tp = shadeCol(0.3 + 0.7 * s);
        let g = c.createRadialGradient(48, 48, 0, 48, 48, 47);
        g.addColorStop(0, A.rgb(b, 1)); g.addColorStop(0.68, A.rgb(b, 1)); g.addColorStop(0.86, A.rgb(b, 0.75)); g.addColorStop(1, A.rgb(b, 0));
        c.fillStyle = g; c.fillRect(0, 0, 96, 96);
        // the lit top of the bulge, inside the disc
        c.globalCompositeOperation = 'source-atop';
        g = c.createRadialGradient(42, 26, 2, 46, 34, 40);
        g.addColorStop(0, A.rgb(tp, 0.9)); g.addColorStop(0.55, A.rgb(tp, 0.35)); g.addColorStop(1, A.rgb(tp, 0));
        c.fillStyle = g; c.fillRect(0, 0, 96, 96);
      } else {
        const g = c.createRadialGradient(48, 48, 0, 48, 48, 47);
        g.addColorStop(0, 'rgba(236,242,255,1)'); g.addColorStop(0.5, 'rgba(200,214,255,0.85)'); g.addColorStop(0.8, 'rgba(150,170,240,0.45)'); g.addColorStop(1, 'rgba(130,150,230,0)');
        c.fillStyle = g; c.fillRect(0, 0, 96, 96);
      }
      return (SPR[k] = cv);
    }
    // the cloud, in its own space: a dark flat-bottomed belly, a narrower boiling tower, and the
    // anvil spreading wide on top. Shade s rises with height and drops on the belly's underside.
    const PF = [];
    for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU + 0.3; PF.push({ x: cs(a) * 1.45, y: sn(a) * 0.95, z: 0.1 * A.hash(i * 2.3), r: 0.95 + 0.3 * A.hash(i * 4.1), s: 0.05 + 0.12 * A.hash(i * 9.1), lo: 1 }); }
    PF.push({ x: 0.35, y: 0, z: -0.05, r: 1.2, s: 0.02, lo: 1 }, { x: -0.45, y: 0.15, z: 0, r: 1.15, s: 0.04, lo: 1 });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; PF.push({ x: cs(a) * 0.95, y: sn(a) * 0.7, z: 0.75 + 0.35 * A.hash(i * 5.7), r: 0.95 + 0.25 * A.hash(i * 8.3), s: 0.3 + 0.15 * A.hash(i * 3.3), lo: 0 }); }
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, rr = 0.85 + 0.2 * A.hash(i * 1.7); PF.push({ x: cs(a) * 2.3 * rr, y: sn(a) * 1.55 * rr, z: 1.7 + 0.25 * A.hash(i * 3.9), r: 0.75 + 0.3 * A.hash(i * 6.3), s: 0.55 + 0.2 * A.hash(i * 7.1), lo: 0 }); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.6; PF.push({ x: cs(a) * 1.15, y: sn(a) * 0.85, z: 2.0 + 0.15 * A.hash(i * 2.9), r: 0.95 + 0.2 * A.hash(i * 4.4), s: 0.78 + 0.15 * A.hash(i * 5.3), lo: 0 }); }
    PF.push({ x: 0.1, y: -0.1, z: 2.15, r: 1.15, s: 0.95, lo: 0 });
    PF.forEach((p, i) => (p.ph = A.hash(i * 7.7) * TAU));
    function cloud(ctx, I, h, front) {
      const st = I.st;
      if (!st.P) return;
      for (const q of st.P) {
        if ((q.y > h.y) !== front) continue;
        const p = PJ(q.w), r = q.r;
        ctx.drawImage(puffSpr(q.k), p[0] - r, p[1] - r, r * 2, r * 2);
        if (q.l > 0.02) { ctx.globalAlpha = Math.min(1, q.l); ctx.drawImage(puffSpr(NSH), p[0] - r, p[1] - r, r * 2, r * 2); ctx.globalAlpha = 1; }
      }
    }
    function bolt(a, b, n, jag) {
      const P = [a];
      for (let i = 1; i < n; i++) { const u = i / n, m = lerp3(a, b, u), k = jag * sn(Math.PI * u); P.push([m[0] + A.rnd(-k, k), m[1] + A.rnd(-k, k) * 0.7, m[2] + A.rnd(-0.1, 0.1)]); }
      P.push(b);
      const br = [];
      const at = 2 + Math.floor(Math.random() * (n - 4)), o = P[at], dir = [A.rnd(-1, 1), A.rnd(-0.6, 0.6), -0.9];
      let p = o; br.push(p);
      for (let k = 0; k < 3; k++) { p = [p[0] + dir[0] * 0.35 + A.rnd(-0.12, 0.12), p[1] + dir[1] * 0.3, p[2] + dir[2] * 0.3]; br.push(p); }
      return { P, br };
    }
    function strokeBolt(ctx, pts, w, a) {
      ctx.beginPath();
      pts.forEach((p, i) => { const q = PJ(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
      ctx.strokeStyle = A.rgb([140, 160, 255], 0.3 * a); ctx.lineWidth = 0.42 * w; ctx.stroke();
      ctx.strokeStyle = A.rgb([205, 218, 255], 0.85 * a); ctx.lineWidth = 0.13 * w; ctx.stroke();
      ctx.strokeStyle = A.rgb(WHITE, a); ctx.lineWidth = 0.045 * w; ctx.stroke();
    }
    function lightning(ctx, I, h, front) {
      const st = I.st, b = st.bolt, t = I.t;
      K.add(ctx);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (b && b.on && (b.end[1] > h.y) === front) {
        strokeBolt(ctx, b.P, 1, 1);
        strokeBolt(ctx, b.br, 0.6, 0.8);
        const e = PJ(b.end);
        K.glow(ctx, '#c8d4ff', e[0], e[1], 1.8, 0.7);
      }
      // the charge left crawling down your arm
      if (st.chg > 0.05 && st.hand && (st.hand[1] > h.y) === front) {
        const a = st.hand, s0 = st.sh;
        for (let k = 0; k < 3; k++) {
          const u0 = Math.random() * 0.6, P = [lerp3(a, s0, u0)];
          for (let j = 0; j < 3; j++) { const q = P[P.length - 1]; P.push([q[0] + A.rnd(-0.25, 0.25), q[1] + A.rnd(-0.2, 0.2), q[2] - A.rnd(0.1, 0.35)]); }
          strokeBolt(ctx, P, 0.4, st.chg);
        }
        const p = PJ(a);
        K.glow(ctx, '#b8c8ff', p[0], p[1], 0.9 + 0.4 * sn(t * 40), 0.5 * st.chg);
      }
      ctx.lineCap = 'butt';
      K.norm(ctx);
    }
    function rain(ctx, I, h, front) {
      const st = I.st, P = new Path2D();
      for (const r of st.rain) {
        if ((r.y > h.y) !== front) continue;
        P.moveTo(r.x, BY(r.y, r.z)); P.lineTo(r.x + 0.06, BY(r.y, r.z + 0.85));
      }
      ctx.strokeStyle = 'rgba(205,218,255,0.85)'; ctx.lineWidth = 0.075; ctx.stroke(P);
    }
    // ---- what fills the space round it, as particle layers: the storm spreading wide round your
    // thunderhead, light flickering inside it, lightning jumping to the ground all round you and
    // from cloud to cloud, the rain wide and slanting with splashes where it lands, static crawling
    // over you, and wet mist low over the floor
    const THV = A.FX.V, TCL = (I, h) => [I.st.cx === null ? h.x : I.st.cx, (I.st.cx === null ? h.y : I.st.cy) - 0.45, h.z + 8.1], TCH = (I, h) => K.chest(h, 0, 0);
    const thVfx = () => [
      { kind: 'glow', side: -1, at: TCL, r: 7, sy: 0.6, color: '#5a6aff', alpha: 0.1 },
      { local: 1, add: 0, at: TCL, shape: { k: 'cyl', even: 1, r: 6.5, r0: 2.5, h: 1.6, fy: 0.8 }, rate: 2.6, prewarm: 8, life: [5, 7], orbit: 0.12, speed: [0.1, 0.25], tex: 'smoke', size: [2.4, 3.4, 3.8], alpha: [0, 0.85, 0.7, 0], pick: ['#4a5070', '#5a6080', '#3e4462'], rot: [0, TAU], spin: [-0.2, 0.2] },
      { local: 1, at: TCL, shape: { k: 'cyl', r: 5.5, h: 1 }, rate: 7, life: [0.12, 0.25], tex: 'glow', size: [2.4, 3.4], alpha: [0.45, 0], color: ['#c8d4ff'] },
      { kind: 'arc', every: [0.35, 0.9], life: 0.35, ends: (I, h) => { const c = TCL(I, h), a = Math.random() * TAU, r = 2 + Math.random() * 4, b = Math.random() * TAU; return [[c[0] + Math.cos(b) * 3, c[1] + Math.sin(b) * 2, c[2] - 0.6], [h.x + Math.cos(a) * r * 1.3, h.y + Math.sin(a) * r, h.z]]; }, jag: 1.1, seg: 10, width: [0.12, 0.08], color: ['#ffffff', '#a8b8ff'], alpha: [1, 1], glow: 1.6, core: 1 },
      { kind: 'arc', every: [0.6, 1.4], life: 0.25, ends: (I, h) => { const c = TCL(I, h), a = Math.random() * TAU; return [[c[0] + Math.cos(a) * 5, c[1] + Math.sin(a) * 3.5, c[2]], [c[0] + Math.cos(a + 2) * 5, c[1] + Math.sin(a + 2) * 3.5, c[2] + 0.5]]; }, jag: 0.8, seg: 9, width: [0.08, 0.05], color: ['#ffffff', '#c8d4ff'], alpha: [0.9, 0.9], glow: 1.4, core: 1 },
      { local: 1, at: TCL, shape: { k: 'cyl', r: 6, h: 0.5 }, rate: 90, life: [0.5, 0.6], speed: [13, 16], dir: [0.15, 0, -1], tex: 'streak', stretch: 0.08, maxLen: 1.2, size: [0.04, 0.045], alpha: [0.75, 0.75], color: ['#d8e4ff'] },
      { kind: 'ring', ground: 1, every: [0.04, 0.08], life: 0.35, at: (I, h) => { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 6; return [h.x + Math.cos(a) * r, h.y + Math.sin(a) * r * 0.8, h.z]; }, r: [0.05, 0.45], alpha: [0.6, 0], width: [0.05, 0.02], color: ['#dfe8ff'] },
      { local: 1, at: TCH, shape: { k: 'shell', r: 2.4, r0: 1.4 }, rate: 14, life: [0.08, 0.16], tex: 'spark', size: [0.25, 0.1], alpha: [1, 0], color: ['#ffffff', '#a8b8ff'], rot: [0, TAU] },
      { local: 1, lo: 1, at: (I, h) => [h.x, h.y, h.z + 0.3], shape: { k: 'cyl', even: 1, r: 6.5, r0: 1.5, h: 0.8, fy: 0.8 }, rate: 2.5, prewarm: 6, life: [4, 6], orbit: 0.15, tex: 'smoke', size: [1.6, 2.4, 2.8], alpha: [0, 0.16, 0], pick: ['#9aa8d0', '#7a88b0'] },
    ];
    SIG.thunderhead = {
      plateZ: 12.1,
      vfx: thVfx,
      reach: { rx: 16, up: 22, dn: 10 },
      view: { k: 0.44, y: -4.6 },
      init(I, st) { st.cx = null; st.cy = 0; st.P = null; st.rain = []; st.spl = []; st.scorch = []; st.rs = 0; st.nb = 1.2; st.nf = 0.5; st.flash = 0; st.chg = 0; st.fl = null; st.bolt = null; },
      tint(I) { const f = I.st.flash || 0; return { c: [200, 214, 255], k: 0.34 + 0.45 * f, e: 0.12 + 0.5 * f }; },
      light(I) { const f = I.st.flash || 0; return { r: 9 + 7 * f, c: '#aab8ff', f: 0.5 + 0.5 * f }; },
      update(I, dt, h) {
        const st = I.st, t = I.t, q = I.q;
        if (st.cx === null) { st.cx = h.x; st.cy = h.y; }
        const k = Math.min(1, dt / 0.35);
        st.cx += (h.x - st.cx) * k; st.cy += (h.y - st.cy) * k;
        st.flash = Math.max(0, st.flash - dt * 3.5); st.chg = Math.max(0, st.chg - dt * 1.4);
        // a flicker somewhere inside
        st.nf -= dt;
        if (st.nf <= 0) { st.nf = A.rnd(0.25, 0.9); const p = PF[Math.floor(Math.random() * PF.length)]; st.fl = { x: p.x, y: p.y, z: p.z, k: 1 }; }
        if (st.fl) { st.fl.k -= dt * 6; if (st.fl.k <= 0) st.fl = null; }
        // the strikes
        st.nb -= dt;
        if (st.nb <= 0) {
          st.nb = A.rnd(1.3, 3.0);
          const hand = st.hand || K.hand(h, 1), toHand = Math.random() < 0.75;
          const top = [st.cx + A.rnd(-0.5, 0.5), st.cy + BACK + A.rnd(-0.3, 0.3), h.z + BASE + 0.2];
          let end;
          if (toHand) end = add(hand, [0, 0, 0.15]);
          else { const a = Math.random() * TAU, r = A.rnd(1.6, 2.5); end = [h.x + cs(a) * r, h.y + sn(a) * r * 0.85, h.z]; st.scorch.push({ x: end[0], y: end[1], age: 0 }); }
          st.bolt = Object.assign(bolt(top, end, 9, 0.45), { age: 0, end, top, toHand, on: true });
          st.flash = 1;
          if (toHand) st.chg = 1;
        }
        if (st.bolt) {
          const b = st.bolt, a0 = b.age;
          b.age += dt;
          // it flickers: on, off, on again, each time in a new path
          for (const c of [0.1, 0.17]) if (a0 < c && b.age >= c) Object.assign(b, bolt(b.top, b.end, 9, 0.45));
          b.on = b.age < 0.07 || (b.age > 0.1 && b.age < 0.15) || (b.age > 0.17 && b.age < 0.26);
          if (b.toHand && st.hand) b.end = add(st.hand, [0, 0, 0.15]);
          if (b.age > 0.3) st.bolt = null;
        }
        st.hand = K.hand(h, 1); st.sh = K.shoulder(h, 1);
        // the puffs this frame: boiling a little, lit by the flash and the flickers
        const Pz = h.z + ZC;
        st.P = PF.map((p, i) => {
          const bw = 0.05 * sn(t * 1.1 + p.ph), w = [st.cx + p.x + bw, st.cy + BACK + p.y + 0.04 * sn(t * 0.9 + p.ph), Pz + p.z + 0.05 * sn(t * 1.3 + p.ph * 2)];
          let l = st.flash * (0.55 + 0.45 * p.lo);
          if (st.fl) { const d = Math.hypot(p.x - st.fl.x, p.y - st.fl.y, p.z - st.fl.z); l += st.fl.k * Math.max(0, 1 - d / 1.4) * 0.8; }
          if (q < 0.7 && !p.lo && i % 2) return null;
          return { w, y: w[1], d: dep(w), r: p.r * (1 + 0.04 * sn(t * 1.3 + i)), l, k: Math.round(A.clamp(p.s + 0.06 * sn(t * 0.7 + p.ph), 0, 1) * (NSH - 1)) };
        }).filter(Boolean).sort((a, b) => a.d - b.d);
        // rain, only under the cloud
        st.rs += dt * 85 * q;
        while (st.rs > 1) { st.rs -= 1; const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 1.9; st.rain.push({ x: st.cx + cs(a) * r, y: st.cy + BACK * 0.6 + sn(a) * r * 0.8, z: h.z + BASE - A.rnd(0, 0.8) }); }
        for (const r of st.rain) { r.z -= dt * 15; if (r.z <= h.z) { r.dead = 1; if (Math.random() < 0.5) st.spl.push({ x: r.x, y: r.y, age: 0 }); } }
        st.rain = st.rain.filter((r) => !r.dead);
        for (const s of st.spl) s.age += dt;
        st.spl = st.spl.filter((s) => s.age < 0.45);
        for (const s of st.scorch) s.age += dt;
        st.scorch = st.scorch.filter((s) => s.age < 1.6);
      },
      ground(ctx, I, h) {
        const st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.4);
        g.addColorStop(0, 'rgba(26,34,54,0.42)'); g.addColorStop(0.7, 'rgba(30,40,62,0.26)'); g.addColorStop(1, 'rgba(30,40,62,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, TAU); ctx.fill();
        // the wet sheen catches the flash
        K.add(ctx);
        const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.1);
        sg.addColorStop(0, A.rgb([170, 190, 255], 0.08 + 0.35 * st.flash)); sg.addColorStop(1, 'rgba(170,190,255,0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, 2.1, 0, TAU); ctx.fill();
        K.norm(ctx);
        ctx.restore();
        ctx.strokeStyle = 'rgba(210,222,255,0.5)'; ctx.lineWidth = 0.03;
        for (const s of st.spl) { const r = 0.08 + s.age * 0.55; ctx.globalAlpha = 1 - s.age / 0.45; ctx.beginPath(); ctx.ellipse(s.x, BY(s.y, h.z), r, r * S, 0, 0, TAU); ctx.stroke(); }
        ctx.globalAlpha = 1;
        for (const s of st.scorch) {
          const a = 1 - s.age / 1.6, p = [s.x, BY(s.y, h.z)];
          ctx.fillStyle = A.rgb([20, 18, 26], 0.5 * a); ctx.beginPath(); ctx.ellipse(p[0], p[1], 0.55, 0.55 * S, 0, 0, TAU); ctx.fill();
          K.add(ctx); K.glow(ctx, '#aabaff', p[0], p[1], 1.2, 0.6 * a * a); K.norm(ctx);
        }
      },
      solidBack(ctx, I, h) { cloud(ctx, I, h, false); },
      solidFront(ctx, I, h) { cloud(ctx, I, h, true); },
      back(ctx, I, h) {
        const st = I.st;
        // light inside the cloud
        if (st.cx !== null) {
          K.add(ctx);
          const c = PJ([st.cx, st.cy + BACK, h.z + ZC + 0.6]);
          K.glow(ctx, '#9fb2ff', c[0], c[1], 3.2, 0.1 + 0.45 * st.flash);
          if (st.fl) { const f = PJ([st.cx + st.fl.x, st.cy + BACK + st.fl.y, h.z + ZC + st.fl.z]); K.glow(ctx, '#c8d4ff', f[0], f[1], 1.4, 0.45 * st.fl.k); }
          K.norm(ctx);
        }
        rain(ctx, I, h, false);
        lightning(ctx, I, h, false);
      },
      front(ctx, I, h) { rain(ctx, I, h, true); lightning(ctx, I, h, true); },
    };
  }

  // =====================================================================
  // CELESTINE — wings cut from the morning sky. Every feather is a long cut crystal, thick and
  // faceted, blue at the root, pink, then gold at the tip; they lie in rows that overlap, the
  // short ones over the long, and each catches the light on its own as the wings beat slowly.
  // You hang in the air with your chest lifted and your arms swept back like the wings, the
  // morning star turning over your head, and now and then a shard comes loose and falls.
  // =====================================================================
  {
    const BLUE = [120, 182, 255], PINK = [255, 150, 218], GOLD = [255, 204, 110];
    const gem = (base, a) => (lit, fc) => A.rgb(A.mix(A.mix(A.mul(base, 0.68), A.mix(base, WHITE, 0.4), 0.15 + 0.85 * lit), WHITE, 0.3 * (1 - fc) * (1 - fc)), a);
    const WS = 1.25;
    // the arm of the wing (out, up, back) and its feathers: where they sit along it, which way
    // they point, how long; row 0 is the long flight feathers, 3 the short ones laid over them
    const ARM = [[0, 0, 0], [0.95, 1.0, 0.3], [1.95, 2.0, 0.55], [3.35, 2.25, 0.9]];
    const armAt = (s) => { const f = s * 3, k = Math.min(2, Math.floor(f)), u = f - k; return lerp3(ARM[k], ARM[k + 1], u); };
    const FE = [];
    for (let j = 0; j < 7; j++) { const s = j / 6; FE.push({ b: lerp3(ARM[2], ARM[3], s), d: nrm(lerp3([0.2, -1, 0.3], [1, 0.2, 0.35], s)), len: [2.5, 2.7, 2.85, 2.9, 2.8, 2.55, 2.2][j], row: 0, uw: 0.62 + 0.38 * s }); }
    for (let j = 0; j < 7; j++) { const s = j / 6; FE.push({ b: lerp3(ARM[1], ARM[2], s), d: nrm([0.1 + 0.15 * s, -1, 0.4]), len: 2.2 + 0.3 * s, row: 1, uw: 0.32 + 0.3 * s }); }
    for (let j = 0; j < 4; j++) { const s = 0.25 + (j / 3) * 0.75; FE.push({ b: lerp3(ARM[0], ARM[1], s), d: nrm([0.04, -1, 0.55]), len: 1.6 + 0.15 * j, row: 2, uw: 0.1 + 0.22 * s }); }
    for (let j = 0; j < 7; j++) { const s = 0.12 + (j / 6) * 0.8, b = armAt(s); FE.push({ b: add(b, [0, 0.06, -0.14]), d: nrm([0.15 + 0.5 * s, -1, 0.3]), len: 1.0 + 0.3 * s, row: 3, uw: s }); }
    FE.sort((a, b) => a.row - b.row);
    const KEYS = [ARM[2], ARM[3], add(FE[3].b, FE[3].d, FE[3].len)];
    function feather(L, B, Tp, wn, col1, col2, q) {
      const dw = nrm(sub(Tp, B)), X = nrm(cross(dw, wn)), N = cross(X, dw), len = Math.hypot(Tp[0] - B[0], Tp[1] - B[1], Tp[2] - B[2]);
      const M = add(B, dw, len * 0.4), w = Math.min(0.42, len * 0.17), th = 0.09;
      const R = [add(M, X, w), add(M, N, th), add(M, X, -w), add(M, N, -th)];
      const sd = solid(add(B, dw, len * 0.45)), e = q ? 'rgba(255,255,255,0.5)' : null, f1 = gem(col1, 0.92), f2 = gem(col2, 0.94);
      for (let k = 0; k < 4; k++) { const a = R[k], b = R[(k + 1) % 4]; facet(sd, [B, a, b], f1, e); facet(sd, [Tp, a, b], f2, e); }
      sd.tp = Tp;
      L.push(sd);
    }
    function wings(I, h) {
      const st = I.st, t = I.t, q = I.q >= 0.7, L = [], tips = [];
      let top = 0;
      const beat = 0.08 + 0.17 * sn(t * 1.15);
      for (const s of [-1, 1]) {
        const root = part(h, 'torso', [s * 0.42, -0.55, 0.72]);
        const W = wingFrame(h, s, root, beat, WS, 5.6);
        W.fold(KEYS);
        const R0 = W.at([0, 0, 0]), wn = nrm(cross(sub(W.at([1, 0, 0]), R0), sub(W.at([0, 1, 0]), R0)));
        for (const f of FE) {
          if (!q && f.row === 3) continue;
          const B = W.at(f.b), Tp = W.at(add(f.b, f.d, f.len));
          const c1 = f.row === 3 ? A.mix(BLUE, WHITE, 0.2) : A.mix(BLUE, PINK, f.uw * 0.7), c2 = f.row === 3 ? A.mix(BLUE, PINK, 0.5) : A.mix(PINK, GOLD, 0.2 + 0.8 * f.uw);
          feather(L, B, Tp, wn, c1, c2, q);
          if (f.row === 0) tips.push(Tp);
          // how high the tip stands on screen, in feet above the ground, for the title
          const ht = (BY(h.y, h.z) - BY(Tp[1], Tp[2])) / C;
          if (ht > top) top = ht;
        }
        st['arm' + s] = [W.at(ARM[1]), W.at(ARM[2])];
      }
      st.F = L.filter((sd) => sd.c[1] > h.y); st.B = L.filter((sd) => sd.c[1] <= h.y); st.tips = tips; st.top = top;
      // the morning star over your head: a small octahedron of light, turning
      const O = part(h, 'head', [0, -0.15, 1.55 + 0.08 * sn(t * 1.4)]), r = 0.3, sp = t * 0.9, V = [add(O, [0, 0, r * 1.45]), add(O, [0, 0, -r * 1.45])];
      for (let k = 0; k < 4; k++) { const a = sp + (k / 4) * TAU; V.push(add(O, [cs(a) * r, sn(a) * r, 0])); }
      const sd = solid(O), sc = crystal([255, 240, 214], 1);
      for (let k = 0; k < 4; k++) { const a = V[2 + k], b = V[2 + ((k + 1) % 4)]; facet(sd, [V[0], a, b], sc, 'rgba(255,255,255,0.8)'); facet(sd, [V[1], b, a], sc, 'rgba(255,255,255,0.8)'); }
      (O[1] > h.y ? st.F : st.B).push(sd);
      st.star = O;
    }
    function shardUpd(p, dt) { p.z -= dt * p.vf; p.x += sn(p.age * 2 + p.ph) * dt * 0.3; p.rot += p.vr * dt; if (p.z < p.gz) p.life = 0; }
    function shardDraw(ctx, p, bx, by, a) {
      ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot);
      ctx.fillStyle = A.rgb(p.c, 0.9 * a); ctx.beginPath(); ctx.moveTo(0, -p.r); ctx.lineTo(p.r * 0.38, 0); ctx.lineTo(0, p.r); ctx.lineTo(-p.r * 0.38, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = A.rgb(WHITE, 0.7 * a); ctx.lineWidth = 0.02; ctx.stroke();
      const tw = Math.pow(Math.max(0, sn(p.age * 5 + p.ph)), 8);
      if (tw > 0.1) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = A.rgb(WHITE, tw * a); K.flare(ctx, 0, 0, p.r * 1.6, 0.1, 0); ctx.fill(); }
      ctx.restore();
    }
    // ---- what fills the space round you, as particle layers: a veil of pastel sky behind your
    // wings with stars in it, glitter shed off your wingtips, two halos of light on their own tilts
    // with motes riding the outer one, light rising off the floor, and a soft ring spreading under you
    const CLV = A.FX.V, CLC = (I, h) => K.chest(h, 0, 0), CLH1 = CLV.plane([0.2, -0.35, 1]), CLH2 = CLV.plane([-0.3, 0.15, 1]), PAST = ['#ffb8e0', '#b8e8ff', '#d8c0ff', '#fff0c0'];
    const CLTIP = (I, h) => { const T = I.st.tips; return T && T.length ? T[Math.floor(Math.random() * T.length)] : K.chest(h, 0, 0); };
    const clVfx = () => [
      { kind: 'glow', side: -1, at: CLC, r: 7.5, sy: 0.9, color: '#e0b8ff', alpha: 0.1 },
      { local: 1, lo: 1, side: -1, at: (I, h) => [h.x, h.y, h.z + 1], shape: { k: 'cyl', even: 1, r: 8, r0: 3, h: 7, fy: 0.45 }, rate: 2.2, prewarm: 8, life: [5, 7], orbit: 0.06, tex: 'nebula', size: [2.4, 3.2, 3.6], alpha: [0, 0.22, 0.16, 0], pick: ['#d070b0', '#5aa0e0', '#9a70e0'] },
      { local: 1, side: -1, at: CLC, shape: { k: 'shell', r: 9, r0: 5, fz: 0.8 }, rate: 14, life: [0.8, 1.6], tex: 'star', size: [0, 0.3, 0], alpha: [0, 1, 0], pick: PAST },
      { at: CLTIP, shape: { k: 'sphere', r: 0.3 }, rate: 30, life: [1.6, 2.6], speed: [0.2, 0.5], dir: 'down', spread: 0.6, drag: 0.4, tex: 'glint', size: [0.22, 0.16, 0], alpha: [1, 0.9, 0], pick: PAST },
      { kind: 'band', at: CLC, axis: () => CLH1, r: 4.8, width: 0.035, glow: 5, color: '#ffd8f0', alpha: 0.35 },
      { kind: 'band', at: CLC, axis: () => CLH2, r: 6.2, width: 0.03, glow: 5, color: '#c8ecff', alpha: 0.28 },
      { local: 1, at: CLC, shape: { k: 'ring', r: 6.5, r0: 5.9, axis: () => CLH2 }, rate: 18, prewarm: 4, life: [2.5, 4], spinAxis: CLH2[2], orbit: 0.4, tex: 'dust', size: [0.05, 0.08, 0.05], alpha: [0, 1, 0], pick: PAST },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.2], shape: { k: 'ring', r: 4.5, r0: 1.5 }, rate: 14, life: [1.8, 2.8], speed: [1, 1.8], dir: 'up', tex: 'glint', size: [0, 0.2, 0], alpha: [0, 1, 0], pick: PAST },
      { local: 1, at: CLC, shape: { k: 'sphere', r: 5 }, rate: 12, life: [0.5, 1], tex: 'glint', size: [0, 0.3, 0], alpha: [0, 1, 0], pick: PAST },
      { kind: 'ring', ground: 1, every: [2.4, 3], life: 2.8, r: [1.5, 8], alpha: [0.4, 0.18, 0], width: [0.14, 0.06, 0.03], color: ['#ffffff', '#ffc8ec', '#9ad0ff'] },
    ];
    SIG.celestine = {
      vfx: clVfx,
      reach: { rx: 16, up: 20, dn: 10 },
      // the title rides just over the wings: they stand taller on screen seen from the side
      plateZ: (I) => I.st.pz || 9.6,
      view: { k: 0.48, y: -3.1 },
      init(I, st) { st.F = []; st.B = []; st.tips = []; st.ns = 0.6; },
      tint() { return { c: [255, 226, 246], k: 0.36, e: 0.2 }; },
      light() { return { r: 10, c: '#ffe0f4', f: 0.58 }; },
      update(I, dt, h) {
        const st = I.st;
        wings(I, h);
        const tz = Math.max(9.4, st.top + 0.6);
        st.pz = st.pz ? st.pz + (tz - st.pz) * Math.min(1, dt * (tz > st.pz ? 12 : 2.5)) : tz;
        // now and then a shard comes loose
        st.ns -= dt * I.q;
        if (st.ns <= 0 && st.tips.length && !h.preview) {
          st.ns = A.rnd(0.35, 0.8);
          const p = st.tips[Math.floor(Math.random() * st.tips.length)];
          I.add({ x: p[0], y: p[1], z: p[2], gz: h.z, vf: A.rnd(0.7, 1.2), life: A.rnd(1.8, 2.6), fin: 0.2, r: A.rnd(0.12, 0.2), rot: Math.random() * TAU, vr: A.rnd(-2, 2), ph: Math.random() * TAU, c: [BLUE, PINK, GOLD][Math.floor(Math.random() * 3)], upd: shardUpd, draw: shardDraw });
        }
      },
      ground(ctx, I, h) {
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.3);
        g.addColorStop(0, 'rgba(255,244,252,0.36)'); g.addColorStop(0.45, 'rgba(200,226,255,0.22)'); g.addColorStop(0.8, 'rgba(255,214,170,0.12)'); g.addColorStop(1, 'rgba(255,214,170,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 2.3, 0, TAU); ctx.fill();
        ctx.restore();
      },
      solidBack(ctx, I) { drawSolids(ctx, I.st.B, 0.016); },
      solidFront(ctx, I) { drawSolids(ctx, I.st.F, 0.016); },
      back(ctx, I, h) {
        const st = I.st, t = I.t;
        K.add(ctx);
        // a soft light along the arms of the wings, and the star's
        for (const s of [-1, 1]) { const a = st['arm' + s]; if (!a) continue; for (const p of a) { const q = PJ(p); K.glow(ctx, '#ffd8f0', q[0], q[1], 1.6, 0.16); } }
        if (st.star) { const p = PJ(st.star); K.glow(ctx, '#fff0d8', p[0], p[1], 1.4, 0.45 + 0.1 * sn(t * 2)); }
        K.norm(ctx);
      },
      front(ctx, I) {
        const st = I.st, t = I.t;
        K.add(ctx);
        for (let i = 0; i < st.tips.length; i++) {
          const tw = Math.pow(Math.max(0, sn(t * 1.7 + i * 2.31)), 20);
          if (tw < 0.06) continue;
          const p = PJ(st.tips[i]);
          ctx.fillStyle = A.rgb(WHITE, tw); K.flare(ctx, p[0], p[1], 0.5 * tw, 0.08, 0.3); ctx.fill();
        }
        if (st.star) { const p = PJ(st.star), tw = 0.5 + 0.5 * sn(t * 2.6); ctx.fillStyle = A.rgb(WHITE, 0.35 + 0.4 * tw); K.flare(ctx, p[0], p[1], 0.9 + 0.3 * tw, 0.06, 0); ctx.fill(); }
        K.norm(ctx);
      },
    };
  }
})();
