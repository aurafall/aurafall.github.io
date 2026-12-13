'use strict';
/* Aurafall — hand-built Legendary signatures, part one:
   Starweaver, Inferno Regent, Leviathan, Tempest, Eclipse Warden. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const yawOf = (h) => (h.yaw === undefined ? Math.PI / 2 : h.yaw);

  // =====================================================================
  // STARWEAVER — stars hang round you in a figure, and a needle of light flies from one to the
  // next, stitching them together with golden thread run down from a spindle over your head.
  // When the figure is done it glows, comes unpicked and is woven again in a new shape. The
  // ground under you is a loom; walk and every step is pinned with a star and stitched.
  // =====================================================================
  {
    const GOLD = '#fff1a8', BLU = '#7a8aff', PER = 7, NS = 9;
    function figure(seed) {
      const P = [];
      for (let i = 0; i < NS; i++) {
        const a = Math.PI - 0.35 + (i / (NS - 1)) * (Math.PI + 0.7) + (A.hash(seed * 7 + i) - 0.5) * 0.25;
        P.push({ a, r: 2.9 + A.hash(seed * 3 + i * 5) * 1.5, z: 1.2 + A.hash(seed * 11 + i * 3) * 4 });
      }
      const E = [];
      for (let i = 0; i < NS - 1; i++) E.push([i, i + 1]);
      E.push([1, 4 + (seed % 2)], [5, 8 - (seed % 2)]);
      return { P, E };
    }
    const sp = (h, p) => [h.x + Math.cos(p.a) * p.r, BY(h.y + Math.sin(p.a) * p.r * 0.85, h.z + p.z)];
    const ESEG = 0.42;
    function stitchState(st) {
      // how far along the stitching we are: edges done, and the fraction of the current one
      const c = st.ct, n = st.fig.E.length, tStitch = n * ESEG;
      if (c < tStitch) return { done: Math.floor(c / ESEG), f: (c % ESEG) / ESEG, glow: 0, un: 0 };
      if (c < PER - 0.9) return { done: n, f: 0, glow: cl((c - tStitch) / 0.4), un: 0 };
      return { done: n, f: 0, glow: 1, un: cl((c - (PER - 0.9)) / 0.9) };
    }
    function thread(ctx, x0, y0, x1, y1, a, w) {
      ctx.strokeStyle = A.rgb('#ffd860', 0.35 * a); ctx.lineWidth = 0.24 * w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = A.rgb('#ffffff', 0.95 * a); ctx.lineWidth = 0.06 * w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }
    function weave(ctx, I, h, front) {
      const st = I.st, t = I.t, F = st.fig, ss = stitchState(st), mix = st.mix;
      // star positions, drifting from the last figure into this one
      const pos = F.P.map((p, i) => { const q = st.prev.P[i], m = K.ease(mix); return sp(h, { a: q.a + (p.a - q.a) * m, r: q.r + (p.r - q.r) * m, z: q.z + (p.z - q.z) * m + Math.sin(t * 0.9 + i) * 0.12 }); });
      const ang = F.P.map((p) => p.a);
      K.add(ctx); ctx.lineCap = 'round';
      const ta = (1 - ss.un) * (0.75 + 0.25 * ss.glow);
      for (let e = 0; e < F.E.length; e++) {
        if (e > ss.done) break;
        const [i, j] = F.E[e], mid = (ang[i] + ang[j]) / 2;
        if ((Math.sin(mid) > 0) !== front) continue;
        const f = e < ss.done ? 1 : ss.f, A0 = pos[i], B0 = pos[j];
        thread(ctx, A0[0], A0[1], A0[0] + (B0[0] - A0[0]) * f, A0[1] + (B0[1] - A0[1]) * f, ta, 1 + ss.glow * 0.6);
      }
      for (let i = 0; i < NS; i++) {
        if ((Math.sin(ang[i]) > 0) !== front) continue;
        const q = pos[i], k = 0.6 + 0.4 * Math.sin(t * 2.3 + i * 1.7) + ss.glow * 0.5;
        K.glow(ctx, '#ffe890', q[0], q[1], 1.3 + 0.5 * ss.glow, 0.55 * k);
        ctx.fillStyle = A.rgb('#ffffff', Math.min(1, 0.8 * k)); K.flare(ctx, q[0], q[1], 0.5 + 0.18 * k, 0.12, 0); ctx.fill();
        ctx.fillStyle = A.rgb('#ffffff', 0.6 * k); K.flare(ctx, q[0], q[1], 0.28, 0.12, Math.PI / 4); ctx.fill();
      }
      // the needle, and the thread run down to it from the spindle
      if (ss.done < F.E.length) {
        const [i, j] = F.E[ss.done], A0 = pos[i], B0 = pos[j], f = K.ease(ss.f), nx = A0[0] + (B0[0] - A0[0]) * f, ny = A0[1] + (B0[1] - A0[1]) * f;
        if ((Math.sin((ang[i] + ang[j]) / 2) > 0) === front) {
          const dx = B0[0] - A0[0], dy = B0[1] - A0[1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(nx + ux * 0.45, ny + uy * 0.45); ctx.lineTo(nx - uy * 0.05, ny + ux * 0.05); ctx.lineTo(nx - ux * 0.35, ny - uy * 0.35); ctx.lineTo(nx + uy * 0.05, ny - ux * 0.05); ctx.closePath(); ctx.fill();
          K.glow(ctx, '#fff1a8', nx, ny, 0.9, 0.9);
        }
        if (front) { const sx = h.x, sy = BY(h.y, h.z + 5.4); ctx.strokeStyle = A.rgb('#ffe890', 0.45); ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + nx) / 2, Math.max(sy, ny) + 0.6, nx, ny); ctx.stroke(); }
      }
      ctx.lineCap = 'butt'; K.norm(ctx);
    }
    function spindle(ctx, I, h) {
      const t = I.t, x = h.x, y = BY(h.y, h.z + 5.4), sp = t * 6;
      ctx.strokeStyle = '#c8a860'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(x, y - 0.6); ctx.lineTo(x, y + 0.6); ctx.stroke();
      // the wound thread, a gold cocoon
      const g = ctx.createLinearGradient(x - 0.3, 0, x + 0.3, 0);
      g.addColorStop(0, '#c89a30'); g.addColorStop(0.5 + 0.3 * Math.sin(sp), '#fff1a8'); g.addColorStop(1, '#c89a30');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y - 0.1, 0.26, 0.38, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(160,110,30,0.7)'; ctx.lineWidth = 0.02;
      for (let i = 0; i < 4; i++) { const yy = y - 0.38 + i * 0.2 + ((sp * 0.05) % 0.2); ctx.beginPath(); ctx.ellipse(x, yy, 0.25 * Math.sqrt(Math.max(0, 1 - ((yy - y + 0.1) / 0.38) ** 2)), 0.04, 0.15, 0, TAU); ctx.stroke(); }
      // the whorl
      ctx.fillStyle = '#8a6a3a'; ctx.beginPath(); ctx.ellipse(x, y + 0.45, 0.34, 0.1, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#c8a060'; ctx.beginPath(); ctx.ellipse(x, y + 0.42, 0.34, 0.1, 0, 0, TAU); ctx.fill();
      K.add(ctx); K.glow(ctx, '#fff1a8', x, y, 0.9, 0.45); K.norm(ctx);
    }
    SIG.starweaver = {
      plateZ: 8,
      view: { k: 0.6, y: -2.6 },
      init(I, st) { st.seed = 1; st.fig = figure(1); st.prev = st.fig; st.mix = 1; st.ct = 2.4; st.pins = []; st.lx = null; st.ly = 0; },
      tint() { return { c: [210, 214, 255], k: 0.2, e: 0.15, ol: 1.1 }; },
      light(I) { return { r: 9, c: '#ffe890', f: 0.5 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt;
        if (st.ct >= PER) { st.ct -= PER; st.prev = st.fig; st.seed++; st.fig = figure(st.seed); st.mix = 0; }
        st.mix = Math.min(1, st.mix + dt * 2.5);
        if (st.lx === null) { st.lx = h.x; st.ly = h.y; }
        if (Math.hypot(h.x - st.lx, h.y - st.ly) > 0.9) { st.pins.push({ x: h.x, y: h.y, px: st.lx, py: st.ly, age: 0 }); st.lx = h.x; st.ly = h.y; }
        for (const p of st.pins) p.age += dt;
        st.pins = st.pins.filter((p) => p.age < 5);
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.fillStyle = 'rgba(30,30,80,0.28)'; ctx.beginPath(); ctx.arc(0, 0, 4.8, 0, TAU); ctx.fill();
        // the loom: warp running out from you, weft running round
        ctx.rotate(t * 0.06);
        ctx.strokeStyle = 'rgba(255,225,140,0.45)'; ctx.lineWidth = 0.035; ctx.beginPath();
        for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; ctx.moveTo(Math.cos(a) * 1.1, Math.sin(a) * 1.1); ctx.lineTo(Math.cos(a) * 4.6, Math.sin(a) * 4.6); }
        ctx.stroke();
        ctx.setLineDash([0.32, 0.22]);
        for (let i = 0; i < 6; i++) { const r = 1.4 + i * 0.6; ctx.lineDashOffset = (i % 2 ? 1 : -1) * t * 0.3; ctx.strokeStyle = A.rgb(i % 2 ? '#ffe890' : '#b8c0ff', 0.55); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
        ctx.setLineDash([]);
        ctx.restore();
        // every step pinned and stitched
        K.add(ctx);
        for (const p of st.pins) {
          const a = p.age < 0.2 ? p.age / 0.2 : 1 - cl((p.age - 3.5) / 1.5);
          const x0 = p.px, y0 = BY(p.py, h.z), x1 = p.x, y1 = BY(p.y, h.z);
          ctx.setLineDash([0.2, 0.14]); ctx.strokeStyle = A.rgb('#ffe890', 0.8 * a); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = A.rgb('#ffffff', 0.9 * a); K.flare(ctx, x1, y1, 0.3, 0.12, 0); ctx.fill();
          K.glow(ctx, '#ffe890', x1, y1, 0.6, 0.5 * a);
        }
        K.norm(ctx);
      },
      back(ctx, I, h) { weave(ctx, I, h, false); },
      front(ctx, I, h) { spindle(ctx, I, h); weave(ctx, I, h, true); },
    };
  }

  // =====================================================================
  // INFERNO REGENT — your court is fire. A ring of tall flames stands round you, and every one
  // of them bows toward you, in a slow wave. The ground under you is cracked to the magma and
  // a crown of fire burns on your head. Every so often they straighten up, lean away, and the
  // fire runs outward over the ground in a spreading ring. You leave burning footprints.
  // =====================================================================
  {
    const PER = 8, NF = 14, FR = 3.5;
    const CRACK = (() => { const P = new Path2D(); for (let i = 0; i < 11; i++) { let a = (i / 11) * TAU + A.hash(i) * 0.3, r = 0.7, x = Math.cos(a) * r, y = Math.sin(a) * r; P.moveTo(x, y); for (let k = 0; k < 6; k++) { a += (A.hash(i * 9 + k) - 0.5) * 0.7; r += 0.5 + A.hash(i * 5 + k) * 0.35; x = Math.cos(a) * r; y = Math.sin(a) * r; P.lineTo(x, y); if (k === 2) { const b = a + (A.hash(i * 3 + k) > 0.5 ? 0.6 : -0.6); P.moveTo(x, y); P.lineTo(x + Math.cos(b) * 0.9, y + Math.sin(b) * 0.9); P.moveTo(x, y); } } } return P; })();
    // a flame from (bx, by) to (tx, ty), added to three layered paths
    function flame(L, bx, by, tx, ty, w) {
      const lay = [[1, 1], [0.66, 0.74], [0.36, 0.5]];
      for (let i = 0; i < 3; i++) {
        const P = L[i], ww = w * lay[i][0], k = lay[i][1], ex = bx + (tx - bx) * k, ey = by + (ty - by) * k;
        P.moveTo(bx - ww, by);
        P.bezierCurveTo(bx - ww * 1.25, by + (ey - by) * 0.45, ex - ww * 0.4 + (ex - bx) * 0.1, ey - (ey - by) * 0.25, ex, ey);
        P.bezierCurveTo(ex + ww * 0.4 + (ex - bx) * 0.1, ey - (ey - by) * 0.25, bx + ww * 1.25, by + (ey - by) * 0.45, bx + ww, by);
        P.quadraticCurveTo(bx, by + ww * 0.45, bx - ww, by);
      }
    }
    const fillFlames = (ctx, L) => { ctx.fillStyle = '#e8300a'; ctx.fill(L[0]); ctx.fillStyle = '#ff8a1a'; ctx.fill(L[1]); ctx.fillStyle = '#ffe070'; ctx.fill(L[2]); };
    function court(ctx, I, h, front) {
      const st = I.st, t = I.t, ev = st.ev, L = [new Path2D(), new Path2D(), new Path2D()];
      const G = [];
      for (let i = 0; i < NF; i++) {
        const a = (i / NF) * TAU + 0.11;
        if ((Math.sin(a) > 0) !== front) continue;
        const wx = h.x + Math.cos(a) * FR, wy = h.y + Math.sin(a) * FR * 0.9;
        // the bow: a wave running round the ring, toward you; in the event, away from you
        const bow = (0.45 + 0.4 * Math.sin(t * 1.6 - i * 0.9)) * (1 - ev) - 0.55 * ev;
        const hh = (1.9 + 0.3 * A.hash(i * 3)) * (1 + 0.1 * Math.sin(t * 11 + i * 2.3)) * (1 + 0.7 * ev);
        const lx = -Math.cos(a) * bow * hh * 0.7 + Math.sin(t * 8 + i) * 0.08, ly = -Math.sin(a) * bow * hh * 0.6, lz = hh * (1 - Math.abs(bow) * 0.35);
        const bx = wx, by = BY(wy, h.z), tx = wx + lx, ty = BY(wy + ly, h.z + lz);
        flame(L, bx, by, tx, ty, 0.36 + 0.08 * A.hash(i));
        G.push([bx, by - 0.6]);
      }
      fillFlames(ctx, L);
      K.add(ctx); for (const g of G) K.glow(ctx, '#ff7a1a', g[0], g[1], 1.4, 0.45); K.norm(ctx);
    }
    function crown(ctx, I, h, front) {
      const t = I.t, L = [new Path2D(), new Path2D(), new Path2D()], z = h.z + 4.2;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + Math.PI / 2;
        if ((Math.sin(a) > 0) !== front) continue;
        const x = h.x + Math.cos(a) * 0.55, y = h.y + Math.sin(a) * 0.55, hh = (i === 0 ? 1.1 : 0.75) * (1 + 0.12 * Math.sin(t * 12 + i * 2));
        flame(L, x, BY(y, z), x + Math.sin(t * 7 + i) * 0.06, BY(y, z + hh), 0.16);
      }
      fillFlames(ctx, L);
      if (front) {
        ctx.strokeStyle = '#ffb030'; ctx.lineWidth = 0.1; ctx.beginPath(); ctx.ellipse(h.x, BY(h.y, z), 0.6, 0.6 * S, 0, 0, Math.PI); ctx.stroke();
        K.add(ctx); K.glow(ctx, '#ff9a2a', h.x, BY(h.y, z + 0.5), 1.4, 0.5); K.norm(ctx);
      }
    }
    function emberUpd(p, dt) { p.z += p.vz * dt; p.x += Math.sin(p.age * 3 + p.ph) * dt * 0.5; }
    function emberDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(p.age < 0.4 ? '#ffe070' : '#ff7a1a', a); ctx.fillRect(bx - 0.05, by - 0.05, 0.1, 0.1); }
    SIG.infernoregent = {
      plateZ: 7.4,
      view: { k: 0.62, y: -2 },
      init(I, st) { st.ct = PER - 2; st.ev = 0; st.steps = []; st.lx = null; st.ly = 0; st.em = 0; st.ring = -1; },
      tint() { return { c: [60, 22, 12], k: 0.5, e: 0.22, ol: 1.3 }; },
      light(I) { return { r: 11, c: '#ff7a2a', f: 0.75 + 0.15 * Math.sin(I.t * 9) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.ring = 0; st.rx = h.x; st.ry = h.y; }
        st.ev = st.ct < 0.5 ? K.ease(st.ct / 0.5) : st.ct < 1.5 ? 1 : st.ct < 2.4 ? 1 - K.ease((st.ct - 1.5) / 0.9) : 0;
        if (st.ring >= 0) { st.ring += dt; if (st.ring > 2.2) st.ring = -1; }
        if (st.lx === null) { st.lx = h.x; st.ly = h.y; }
        if (Math.hypot(h.x - st.lx, h.y - st.ly) > 0.85) { st.lx = h.x; st.ly = h.y; st.steps.push({ x: h.x + A.rnd(-0.2, 0.2), y: h.y + A.rnd(-0.2, 0.2), age: 0 }); }
        for (const s of st.steps) s.age += dt;
        st.steps = st.steps.filter((s) => s.age < 1.8);
        st.em += dt * 14 * I.q;
        while (st.em > 1) { st.em -= 1; const a = Math.random() * TAU, r = A.rnd(0.3, FR + 0.4); I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.9, z: h.z + A.rnd(0.2, 2), vz: A.rnd(1.2, 2.6), life: A.rnd(0.8, 1.6), ph: Math.random() * TAU, add: 1, upd: emberUpd, draw: emberDraw }); }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 5.4);
        g.addColorStop(0, 'rgba(40,12,6,0.75)'); g.addColorStop(0.75, 'rgba(50,16,8,0.5)'); g.addColorStop(1, 'rgba(50,16,8,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 5.4, 0, TAU); ctx.fill();
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        const k = 0.75 + 0.25 * Math.sin(t * 2.2);
        ctx.strokeStyle = 'rgba(255,90,20,' + (0.55 * k) + ')'; ctx.lineWidth = 0.22; ctx.stroke(CRACK);
        K.add(ctx); ctx.strokeStyle = 'rgba(255,220,120,' + (0.8 * k) + ')'; ctx.lineWidth = 0.07; ctx.stroke(CRACK);
        ctx.strokeStyle = 'rgba(255,120,30,0.5)'; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.arc(0, 0, FR, 0, TAU); ctx.stroke();
        K.norm(ctx); ctx.lineCap = 'butt';
        ctx.restore();
        // the fire running outward
        if (st.ring >= 0) {
          const e = st.ring / 2.2, R = FR + K.ease(e) * 7, a = 1 - e, L = [new Path2D(), new Path2D(), new Path2D()];
          ctx.save(); K.ground(ctx, st.rx, st.ry, h.z); ctx.fillStyle = A.rgb('#2a0a04', 0.35 * a); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.arc(0, 0, Math.max(0, R - 1.2), 0, TAU, true); ctx.fill(); ctx.restore();
          const n = Math.round(R * 4);
          for (let i = 0; i < n; i++) { const an = (i / n) * TAU, x = st.rx + Math.cos(an) * R, y = st.ry + Math.sin(an) * R * 0.92, hh = (0.6 + 0.4 * A.hash(i)) * a * (1 + 0.2 * Math.sin(t * 14 + i)); flame(L, x, BY(y, h.z), x + Math.cos(an) * 0.2, BY(y, h.z + hh), 0.18); }
          ctx.globalAlpha = Math.min(1, a * 1.5); fillFlames(ctx, L); ctx.globalAlpha = 1;
        }
        // footprints, burning
        const L = [new Path2D(), new Path2D(), new Path2D()];
        for (const s of st.steps) { const a = 1 - s.age / 1.8, hh = 0.7 * a * (1 + 0.15 * Math.sin(t * 13 + s.x * 5)); flame(L, s.x, BY(s.y, h.z), s.x + Math.sin(t * 9 + s.y) * 0.05, BY(s.y, h.z + hh), 0.14 * (0.5 + a * 0.5)); }
        fillFlames(ctx, L);
      },
      back(ctx, I, h) { court(ctx, I, h, false); crown(ctx, I, h, false); },
      front(ctx, I, h) { crown(ctx, I, h, true); court(ctx, I, h, true); },
    };
  }

  // =====================================================================
  // LEVIATHAN — you stand in deep water, and something enormous is circling under it. Its back
  // breaks the surface in great finned arches that roll round you, throwing up foam. Every so
  // often its head comes up out of the water behind you, looks down at you, and goes back under.
  // =====================================================================
  {
    const PER = 10, RR = 4.4, NH = 3;
    const pathR = (a, t) => RR + 0.35 * Math.sin(a * 3 + t * 0.4);
    const headAt = (c) => (c < 1.1 ? K.ease(c / 1.1) : c < 3.4 ? 1 : c < 4.4 ? 1 - K.ease((c - 3.4) / 1) : 0);
    function hump(ctx, I, h, ac) {
      const t = I.t, N = 18, da = 1.4, top = [], bot = [], fins = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N, a = ac - da / 2 + u * da, r = pathR(a, t), z = Math.sin(Math.PI * u) * 2.6 - 0.5, th = 1.0 * (0.5 + 0.5 * Math.sin(Math.PI * u));
        const wx = h.x + Math.cos(a) * r, wy = h.y + Math.sin(a) * r * 0.9;
        top.push([wx, BY(wy, h.z + z + th)]); bot.push([wx, BY(wy, h.z + Math.max(0, z - th))]);
        if (i > 2 && i < N - 2 && i % 2 === 0) fins.push([wx, BY(wy, h.z + z + th), BY(wy, h.z + z + th + 0.7 * Math.sin(Math.PI * u))]);
      }
      // the fins along its back
      ctx.fillStyle = '#2a9ab0';
      for (let i = 0; i < fins.length; i++) { const f = fins[i], nx = fins[i + 1] ? fins[i + 1][0] : f[0] + 0.3; ctx.beginPath(); ctx.moveTo(f[0] - 0.12, f[1] + 0.05); ctx.lineTo(f[0] + (nx - f[0]) * 0.3, f[2]); ctx.lineTo(f[0] + (nx - f[0]) * 0.7, f[1] + 0.02); ctx.closePath(); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]); for (const q of top) ctx.lineTo(q[0], q[1]); for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]); ctx.closePath();
      const yMin = Math.min(...top.map((q) => q[1])), yMax = Math.max(...bot.map((q) => q[1]));
      const g = ctx.createLinearGradient(0, yMin, 0, yMax);
      g.addColorStop(0, '#1a6a9a'); g.addColorStop(0.5, '#0a3a6a'); g.addColorStop(1, '#5ac8d8');
      ctx.fillStyle = g; ctx.fill();
      // scales
      ctx.save(); ctx.clip();
      ctx.strokeStyle = 'rgba(140,230,255,0.35)'; ctx.lineWidth = 0.035;
      for (let i = 1; i < N; i++) { const a = top[i], b = bot[i]; for (let k = 1; k < 4; k++) { const y = a[1] + (b[1] - a[1]) * (k / 4); ctx.beginPath(); ctx.arc(a[0] + (k % 2) * 0.15, y, 0.22, 0.2, Math.PI - 0.2); ctx.stroke(); } }
      ctx.restore();
      ctx.strokeStyle = 'rgba(200,250,255,0.75)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(top[1][0], top[1][1]); for (let i = 1; i < N; i++) ctx.lineTo(top[i][0], top[i][1]); ctx.stroke();
      // foam where it goes in and comes out
      for (const q of [bot[0], bot[N]]) {
        ctx.fillStyle = 'rgba(235,252,255,0.85)';
        for (let k = 0; k < 6; k++) { const ox = Math.cos(k * 1.1 + t * 3) * 0.45, oy = Math.sin(k * 1.7 + t * 2) * 0.12; ctx.beginPath(); ctx.arc(q[0] + ox, q[1] + oy, 0.1 + 0.07 * Math.sin(t * 6 + k), 0, TAU); ctx.fill(); }
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.ellipse(q[0], q[1], 0.75, 0.24, 0, 0, TAU); ctx.stroke();
      }
    }
    function head(ctx, I, h, e) {
      const t = I.t, hx0 = h.x + 0.4, hy = h.y - 4.9, wy0 = BY(hy, h.z), HS = 1.45;
      ctx.save(); ctx.translate(hx0, wy0); ctx.scale(HS, HS); ctx.translate(-hx0, -wy0);
      const hx = hx0, z = -1 + e * 5.2, bx = hx + Math.sin(t * 0.8) * 0.15, by = BY(hy, h.z + z);
      const wy = wy0;
      // the neck, from the water
      ctx.fillStyle = '#0a3a6a'; ctx.beginPath(); ctx.moveTo(hx - 0.85, wy); ctx.quadraticCurveTo(hx - 0.8, (wy + by) / 2, bx - 0.55, by + 0.6); ctx.lineTo(bx + 0.55, by + 0.6); ctx.quadraticCurveTo(hx + 0.8, (wy + by) / 2, hx + 0.85, wy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5ac8d8'; ctx.beginPath(); ctx.moveTo(hx - 0.35, wy); ctx.quadraticCurveTo(hx - 0.3, (wy + by) / 2, bx - 0.25, by + 0.7); ctx.lineTo(bx + 0.25, by + 0.7); ctx.quadraticCurveTo(hx + 0.3, (wy + by) / 2, hx + 0.35, wy); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(10,40,70,0.5)'; ctx.lineWidth = 0.04; for (let k = 1; k < 7; k++) { const y = by + 0.7 + (wy - by - 0.7) * (k / 7); ctx.beginPath(); ctx.moveTo(hx - 0.3, y); ctx.lineTo(hx + 0.3, y); ctx.stroke(); }
      // frills, fanned out on both sides
      for (const sd of [-1, 1]) {
        ctx.fillStyle = 'rgba(42,154,176,0.85)'; ctx.beginPath(); ctx.moveTo(bx + sd * 0.5, by - 0.3);
        for (let k = 0; k <= 4; k++) { const an = -0.9 + k * 0.45, r = 1.5 + (k % 2) * 0.25 + 0.1 * Math.sin(t * 3 + k); ctx.lineTo(bx + sd * (0.5 + Math.cos(an) * r), by - 0.3 + Math.sin(an) * r * 0.8); }
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(200,250,255,0.6)'; ctx.lineWidth = 0.03; for (let k = 0; k <= 4; k++) { const an = -0.9 + k * 0.45, r = 1.45; ctx.beginPath(); ctx.moveTo(bx + sd * 0.5, by - 0.3); ctx.lineTo(bx + sd * (0.5 + Math.cos(an) * r), by - 0.3 + Math.sin(an) * r * 0.8); ctx.stroke(); }
      }
      // the head, looking down at you: brow, long snout, jaw
      ctx.fillStyle = '#1a6a9a'; ctx.beginPath(); ctx.moveTo(bx - 0.75, by - 0.9); ctx.lineTo(bx + 0.75, by - 0.9); ctx.lineTo(bx + 0.62, by + 0.1); ctx.lineTo(bx + 0.32, by + 1.05); ctx.lineTo(bx - 0.32, by + 1.05); ctx.lineTo(bx - 0.62, by + 0.1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0a3a6a'; ctx.beginPath(); ctx.moveTo(bx - 0.75, by - 0.9); ctx.lineTo(bx - 0.5, by - 1.35); ctx.lineTo(bx - 0.2, by - 0.9); ctx.moveTo(bx + 0.75, by - 0.9); ctx.lineTo(bx + 0.5, by - 1.35); ctx.lineTo(bx + 0.2, by - 0.9); ctx.fill();
      ctx.strokeStyle = 'rgba(200,250,255,0.5)'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(bx, by - 0.85); ctx.lineTo(bx, by + 0.95); ctx.stroke();
      ctx.fillStyle = '#04182a'; ctx.beginPath(); ctx.moveTo(bx - 0.3, by + 0.75); ctx.lineTo(bx + 0.3, by + 0.75); ctx.lineTo(bx + 0.24, by + 0.98); ctx.lineTo(bx - 0.24, by + 0.98); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx + sd * 0.22, by + 0.75); ctx.lineTo(bx + sd * 0.17, by + 0.88); ctx.lineTo(bx + sd * 0.12, by + 0.75); ctx.fill(); }
      for (const sd of [-1, 1]) {
        ctx.fillStyle = '#a8f0ff'; ctx.beginPath(); ctx.moveTo(bx + sd * 0.15, by - 0.45); ctx.lineTo(bx + sd * 0.55, by - 0.55); ctx.lineTo(bx + sd * 0.45, by - 0.32); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#04182a'; ctx.beginPath(); ctx.ellipse(bx + sd * 0.38, by - 0.45, 0.03, 0.08, 0, 0, TAU); ctx.fill();
        K.add(ctx); K.glow(ctx, '#5af0ff', bx + sd * 0.38, by - 0.45, 0.7, 0.8); K.norm(ctx);
      }
      // water pouring off, and the ring where it broke the surface
      ctx.strokeStyle = 'rgba(220,250,255,0.6)'; ctx.lineWidth = 0.05;
      for (let k = 0; k < 6; k++) { const x = bx + (k - 2.5) * 0.25, ph = (t * 1.4 + k * 0.37) % 1; ctx.beginPath(); ctx.moveTo(x, by + 0.6 + ph * (wy - by)); ctx.lineTo(x, by + 0.9 + ph * (wy - by)); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.ellipse(hx, wy, 1.4, 0.4, 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    function bubUpd(p, dt) { p.z += p.vz * dt; }
    function bubDraw(ctx, p, bx, by, a) { ctx.strokeStyle = A.rgb('#e0faff', 0.8 * a); ctx.lineWidth = 0.03; ctx.beginPath(); ctx.arc(bx, by, p.r, 0, TAU); ctx.stroke(); }
    SIG.leviathan = {
      plateZ: 6.6,
      view: { k: 0.55, y: -2.8 },
      init(I, st) { st.ct = 0.3; st.hd = 0; st.bs = 0; st.ph = 0; },
      tint() { return { c: [40, 110, 160], k: 0.28, e: 0.1, ol: 1.15 }; },
      light(I) { return { r: 10, c: '#5ac8ff', f: 0.55 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.hd = headAt(st.ct); st.ph += dt * 0.55;
        st.bs += dt * 6 * I.q;
        while (st.bs > 1) { st.bs -= 1; const a = Math.random() * TAU, r = A.rnd(0.5, 5.5); I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.9, z: h.z, vz: A.rnd(0.8, 1.6), life: A.rnd(0.6, 1.2), r: A.rnd(0.06, 0.14), upd: bubUpd, draw: bubDraw }); }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 6.8);
        g.addColorStop(0, 'rgba(10,60,110,0.75)'); g.addColorStop(0.75, 'rgba(14,90,150,0.6)'); g.addColorStop(1, 'rgba(14,90,150,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 6.8, 0, TAU); ctx.fill();
        // the shape of it under the water, all the way round
        ctx.strokeStyle = 'rgba(2,16,40,0.45)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; ctx.beginPath();
        for (let i = 0; i <= 60; i++) { const a = st.ph + (i / 60) * TAU * 0.92, r = pathR(a, t); i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
        ctx.stroke(); ctx.lineCap = 'butt';
        // light moving on the water
        K.add(ctx); ctx.strokeStyle = 'rgba(120,220,255,0.35)'; ctx.lineWidth = 0.06;
        for (let i = 0; i < 7; i++) { const cx = Math.cos(i * 2.4 + t * 0.2) * 3, cy = Math.sin(i * 1.7 + t * 0.15) * 3; ctx.beginPath(); for (let k = 0; k <= 10; k++) { const a = (k / 10) * TAU, r = 0.6 + 0.2 * Math.sin(a * 3 + t * 2 + i); k ? ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.stroke(); }
        K.norm(ctx);
        // rings spreading from you
        for (let i = 0; i < 3; i++) { const e = ((t * 0.4 + i / 3) % 1), r = 0.8 + e * 5.5; ctx.strokeStyle = A.rgb('#ffffff', 0.45 * (1 - e)); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
        ctx.restore();
      },
      back(ctx, I, h) {
        const st = I.st;
        if (st.hd > 0.01) head(ctx, I, h, st.hd);
        for (let i = 0; i < NH; i++) { const ac = st.ph + 0.6 + i * (TAU / NH); if (Math.sin(ac) <= 0) hump(ctx, I, h, ac); }
      },
      front(ctx, I, h) {
        const st = I.st;
        for (let i = 0; i < NH; i++) { const ac = st.ph + 0.6 + i * (TAU / NH); if (Math.sin(ac) > 0) hump(ctx, I, h, ac); }
      },
    };
  }

  // =====================================================================
  // TEMPEST — you stand in the eye. A wall of storm cloud turns round you, tall behind and low
  // in front so you can still be seen, with rain driving through it, lightning flickering inside
  // it and leaves and planks whirling round in it. Where you stand the air is calm and lit. Now
  // and then a gust hits and the whole wall spins up.
  // =====================================================================
  {
    const PER = 8, WR = 5.2;
    function wall(ctx, I, h, front) {
      const st = I.st, t = I.t, rot = st.rot, N = 44;
      const a0 = front ? 0.12 : Math.PI - 0.12, a1 = front ? Math.PI - 0.12 : TAU + 0.12;
      const top = [], bot = [];
      for (let i = 0; i <= N; i++) {
        const a = a0 + (i / N) * (a1 - a0), sa = Math.sin(a), r = WR + 0.25 * Math.sin(a * 5 + rot * 3);
        const Hh = front ? 0.9 + 0.25 * Math.sin(a * 6 - rot * 4) : (6.6 + 0.7 * Math.sin(a * 4 - rot * 3)) * (0.5 + 0.5 * Math.max(0, -sa));
        const x = h.x + Math.cos(a) * r, y = h.y + sa * r * 0.9;
        top.push([x, BY(y, h.z + Hh), a]); bot.push([x, BY(y, h.z)]);
      }
      // the body of the wall, darker low down
      ctx.beginPath(); ctx.moveTo(bot[0][0], bot[0][1]); for (const q of top) ctx.lineTo(q[0], q[1]); for (let i = N; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]); ctx.closePath();
      const yT = Math.min(...top.map((q) => q[1])), yB = Math.max(...bot.map((q) => q[1]));
      const g = ctx.createLinearGradient(0, yT, 0, yB);
      g.addColorStop(0, front ? '#6a7488' : '#8a94a8'); g.addColorStop(0.55, '#5a6478'); g.addColorStop(1, '#343c4e');
      ctx.fillStyle = g; ctx.globalAlpha = front ? 0.9 : 0.94; ctx.fill(); ctx.globalAlpha = 1;
      // bands of cloud dragged round it
      if (!front) {
        ctx.save(); ctx.clip(); ctx.lineCap = 'round';
        for (let b = 0; b < 9; b++) {
          const z = 0.5 + b * 0.75, ph = rot * (2.2 - b * 0.12) + b * 1.3;
          ctx.strokeStyle = b % 2 ? 'rgba(150,160,180,0.45)' : 'rgba(40,46,62,0.4)'; ctx.lineWidth = 0.35 + (b % 3) * 0.12;
          for (let s2 = 0; s2 < 3; s2++) {
            const c0 = ph + s2 * 2.1, len = 0.9;
            ctx.beginPath(); for (let k = 0; k <= 10; k++) { const a = c0 + (k / 10) * len, r = WR - 0.05; const x = h.x + Math.cos(a) * r, y = BY(h.y + Math.sin(a) * r * 0.9, h.z + z + Math.sin(a * 3) * 0.2); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
          }
        }
        ctx.lineCap = 'butt';
        // lightning inside it
        if (st.bolt > 0) {
          const bb = st.bolt, a = st.ba, x0 = h.x + Math.cos(a) * WR, y0 = h.y + Math.sin(a) * WR * 0.9;
          K.add(ctx); K.glow(ctx, '#c8d8ff', x0, BY(y0, h.z + 4), 3.8, 0.75 * bb); K.norm(ctx);
          ctx.strokeStyle = A.rgb('#ffffff', bb); ctx.lineWidth = 0.09; ctx.beginPath(); let x = x0 - 0.6, z = 6; ctx.moveTo(x, BY(y0, h.z + z));
          for (let k = 0; k < 8; k++) { x += (A.hash(k * 7 + st.bs) - 0.45) * 0.9; z -= 0.6; ctx.lineTo(x, BY(y0, h.z + z)); } ctx.stroke();
        }
        ctx.restore();
      }
      // a billowing crest along the top
      const D = new Path2D(), M = new Path2D(), L = new Path2D();
      for (let i = 0; i <= N; i += 2) {
        const q = top[i], rr = (front ? 0.55 : 0.8) + 0.3 * A.hash(i * 3 + (front ? 1 : 0)) + 0.1 * Math.sin(t * 1.3 + i);
        D.moveTo(q[0] + rr, q[1] + 0.15); D.arc(q[0], q[1] + 0.15, rr, 0, TAU);
        M.moveTo(q[0] + rr * 0.82, q[1]); M.arc(q[0], q[1], rr * 0.82, 0, TAU);
        L.moveTo(q[0] - rr * 0.2 + rr * 0.4, q[1] - rr * 0.3); L.arc(q[0] - rr * 0.2, q[1] - rr * 0.3, rr * 0.4, 0, TAU);
      }
      ctx.fillStyle = front ? '#56607a' : '#6a7488'; ctx.fill(D);
      ctx.fillStyle = front ? '#8a94a8' : '#a4aec0'; ctx.fill(M);
      ctx.fillStyle = 'rgba(225,232,242,0.75)'; ctx.fill(L);
      // wind streaks driven round it
      ctx.strokeStyle = 'rgba(235,242,255,0.6)'; ctx.lineWidth = 0.06; ctx.lineCap = 'round';
      for (let i = 0; i < (front ? 4 : 8); i++) {
        const c0 = rot * 1.8 + i * 1.57, z = front ? 0.4 + (i % 2) * 0.4 : 0.8 + (i % 6) * 0.9, r = WR - 0.35;
        if ((Math.sin(c0 + 0.4) > 0) !== front) continue;
        ctx.beginPath(); for (let k = 0; k <= 8; k++) { const a = c0 + (k / 8) * 0.8; const x = h.x + Math.cos(a) * r, y = BY(h.y + Math.sin(a) * r * 0.9, h.z + z); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      }
      ctx.lineCap = 'butt';
    }
    function debris(ctx, I, h, front) {
      const st = I.st, t = I.t;
      for (let i = 0; i < 12; i++) {
        const a = st.rot * (1.9 + (i % 3) * 0.2) + i * 0.52, r = 3.7 + (i % 4) * 0.3, z = 0.7 + ((i * 0.83) % 4.3) + Math.sin(t * 2 + i) * 0.3;
        if ((Math.sin(a) > 0) !== front) continue;
        const x = h.x + Math.cos(a) * r, y = BY(h.y + Math.sin(a) * r * 0.9, h.z + z), rot = t * (3 + i % 3) + i;
        if (i % 3 === 0) { ctx.fillStyle = '#a87a4a'; ctx.beginPath(); ctx.ellipse(x, y, 0.42, 0.09, rot, 0, TAU); ctx.fill(); }
        else { ctx.fillStyle = i % 3 === 1 ? '#8ab05a' : '#c8a04a'; ctx.beginPath(); ctx.ellipse(x, y, 0.2, 0.1, rot, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,60,20,0.5)'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(x - Math.cos(rot) * 0.18, y - Math.sin(rot) * 0.18); ctx.lineTo(x + Math.cos(rot) * 0.18, y + Math.sin(rot) * 0.18); ctx.stroke(); }
      }
    }
    function rain(ctx, I, h, front) {
      const st = I.st, t = I.t;
      ctx.strokeStyle = 'rgba(200,215,240,0.5)'; ctx.lineWidth = 0.035; ctx.beginPath();
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * TAU + st.rot * 0.5, sa = Math.sin(a); if ((sa > 0) !== front) continue;
        const r = WR - 0.6 + A.hash(i) * 0.9, ph = (t * 1.6 + A.hash(i * 3)) % 1, z = (front ? 1.8 : 6.5) * (1 - ph);
        const x = h.x + Math.cos(a) * r, y = BY(h.y + sa * r * 0.9, h.z + z);
        ctx.moveTo(x, y); ctx.lineTo(x - 0.35, y + 0.55);
      }
      ctx.stroke();
    }
    SIG.tempest = {
      plateZ: 8.4,
      view: { k: 0.48, y: -3 },
      init(I, st) { st.ct = PER - 1.8; st.rot = 0; st.bolt = 0; st.ba = 0; st.bt = 1; },
      tint() { return { c: [190, 200, 215], k: 0.18, e: 0.12, ol: 1.1 }; },
      light(I) { return { r: 8, c: '#fff4d8', f: 0.5 + 0.4 * (I.st.bolt || 0) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        const gust = st.ct < 1.8 ? Math.sin(Math.PI * st.ct / 1.8) : 0;
        st.gust = gust; st.rot += dt * (0.55 + 1.8 * gust);
        st.bt -= dt; st.bolt = Math.max(0, st.bolt - dt * 5);
        if (st.bt <= 0) { st.bt = A.rnd(0.7, 2.2); st.bolt = 1; st.bs = (st.bs || 0) + 1; st.ba = Math.PI + A.rnd(0.5, Math.PI - 0.5); }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // the shadow of the wall, and the calm lit eye
        ctx.fillStyle = 'rgba(30,36,52,0.45)'; ctx.beginPath(); ctx.arc(0, 0, WR + 1.3, 0, TAU); ctx.arc(0, 0, 3.2, 0, TAU, true); ctx.fill();
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 3.4);
        g.addColorStop(0, 'rgba(255,248,215,0.55)'); g.addColorStop(0.8, 'rgba(255,248,215,0.28)'); g.addColorStop(1, 'rgba(255,248,215,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, TAU); ctx.fill();
        // swept spiral lines in the dust
        ctx.strokeStyle = 'rgba(80,90,110,0.45)'; ctx.lineWidth = 0.06;
        for (let i = 0; i < 6; i++) { ctx.beginPath(); for (let k = 0; k <= 14; k++) { const u = k / 14, a = st.rot * 1.2 + i * (TAU / 6) + u * 1.6, r = 3.3 + u * 2.6; k ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.stroke(); }
        if (st.gust > 0) { ctx.strokeStyle = A.rgb('#ffffff', 0.5 * st.gust); ctx.lineWidth = 0.1; ctx.beginPath(); ctx.arc(0, 0, 3.2 + (1 - st.gust) * 0.5, 0, TAU); ctx.stroke(); }
        ctx.restore();
      },
      back(ctx, I, h) { wall(ctx, I, h, false); rain(ctx, I, h, false); debris(ctx, I, h, false); },
      front(ctx, I, h) { debris(ctx, I, h, true); wall(ctx, I, h, true); rain(ctx, I, h, true); },
    };
  }

  // =====================================================================
  // ECLIPSE WARDEN — a henge of black stones stands round you, gold runes cut into them, and
  // each throws a long shadow that wheels round like the hand of a sundial. Behind your head
  // hangs a small dark sun with a gold ring of fire. Every so often the stones align: light
  // pours in through every gap at once and meets on you, the runes catch, and the ring flares.
  // =====================================================================
  {
    const GOLD = '#ffb84a', PER = 9, NM = 6, MR = 4.3;
    const MON = [];
    for (let i = 0; i < NM; i++) MON.push({ a: (i / NM) * TAU + Math.PI / 6, h: 2.7 + A.hash(i * 3.3) * 0.8, w: 0.42 + A.hash(i * 1.7) * 0.1 });
    const RUNE = [[[-0.5, -0.4], [0.5, -0.4], [0, 0.5]], [[-0.5, 0.4], [0, -0.5], [0.5, 0.4]], [[0, -0.5], [0, 0.5], [-0.4, 0], [0.4, 0]], [[-0.45, -0.45], [0.45, 0.45], [0.45, -0.45], [-0.45, 0.45]]];
    function monolith(ctx, I, h, m, i) {
      const st = I.st, t = I.t, x = h.x + Math.cos(m.a) * MR, y = h.y + Math.sin(m.a) * MR * 0.9, w = m.w, d = 0.32, H = m.h;
      // front face, top, and the pyramid cap
      const fl = BY(y + d, h.z), ft = BY(y + d, h.z + H), bt = BY(y - d, h.z + H), ap = BY(y, h.z + H + 0.55);
      ctx.fillStyle = '#1a1420'; ctx.fillRect(x - w, ft, w * 2, fl - ft);
      ctx.fillStyle = '#2a2230'; ctx.beginPath(); ctx.moveTo(x - w, ft); ctx.lineTo(x + w, ft); ctx.lineTo(x, ap); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3a3044'; ctx.beginPath(); ctx.moveTo(x - w, ft); ctx.lineTo(x - w, bt); ctx.lineTo(x, ap); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#120c18'; ctx.beginPath(); ctx.moveTo(x + w, ft); ctx.lineTo(x + w, bt); ctx.lineTo(x, ap); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,184,74,0.35)'; ctx.lineWidth = 0.03; ctx.strokeRect(x - w, ft, w * 2, fl - ft);
      // the runes, lit when the stones align
      const k = 0.35 + 0.25 * Math.sin(t * 1.5 + i) + 0.6 * st.al;
      K.add(ctx); ctx.strokeStyle = A.rgb(GOLD, Math.min(1, k)); ctx.lineWidth = 0.06; ctx.lineCap = 'round';
      for (let r = 0; r < 3; r++) {
        const R = RUNE[(i + r) % RUNE.length], cy = ft + (fl - ft) * (0.22 + r * 0.26), s = w * 0.55;
        ctx.beginPath(); ctx.moveTo(x + R[0][0] * s, cy + R[0][1] * s); for (let q = 1; q < R.length; q++) { if (R.length === 4 && q === 2) ctx.moveTo(x + R[q][0] * s, cy + R[q][1] * s); else ctx.lineTo(x + R[q][0] * s, cy + R[q][1] * s); } ctx.stroke();
      }
      if (st.al > 0.05) K.glow(ctx, GOLD, x, (ft + fl) / 2, 1.4, 0.4 * st.al);
      ctx.lineCap = 'butt'; K.norm(ctx);
    }
    function sun(ctx, I, h) {
      const st = I.st, t = I.t, x = h.x, y = BY(h.y - 0.5, h.z + 5.6), R = 1.05, al = st.al;
      K.add(ctx);
      K.glow(ctx, '#ff9a2a', x, y, 2.6 + al * 1.6, 0.5 + 0.4 * al);
      // short flames on the ring
      ctx.fillStyle = A.rgb('#ffd890', 0.7);
      for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU + t * 0.25, l = 0.22 + 0.16 * Math.sin(t * 3 + i * 1.9) + al * 0.4; ctx.beginPath(); ctx.moveTo(x + Math.cos(a - 0.08) * R, y + Math.sin(a - 0.08) * R); ctx.lineTo(x + Math.cos(a) * (R + l), y + Math.sin(a) * (R + l)); ctx.lineTo(x + Math.cos(a + 0.08) * R, y + Math.sin(a + 0.08) * R); ctx.fill(); }
      ctx.strokeStyle = '#ffe8b0'; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke();
      // the diamond: one bright bead going round
      const ba = t * 0.8; ctx.fillStyle = '#ffffff'; K.flare(ctx, x + Math.cos(ba) * R, y + Math.sin(ba) * R, 0.45 + al * 0.9, 0.12, 0); ctx.fill();
      K.norm(ctx);
      ctx.fillStyle = '#0c0812'; ctx.beginPath(); ctx.arc(x, y, R - 0.05, 0, TAU); ctx.fill();
    }
    function moteUpd(p, dt) { p.z += dt * 0.5; p.x += Math.sin(p.age + p.ph) * dt * 0.2; }
    function moteDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(GOLD, 0.9 * a * Math.sin(Math.PI * p.age / p.life)); ctx.fillRect(bx - 0.04, by - 0.04, 0.08, 0.08); }
    SIG.eclipsewarden = {
      plateZ: 7.8,
      view: { k: 0.58, y: -2.2 },
      init(I, st) { st.ct = PER - 2; st.al = 0; st.ms = 0; },
      tint() { return { c: [30, 22, 38], k: 0.55, e: 0.08, ol: 1.4 }; },
      light(I) { return { r: 9, c: '#ffb84a', f: 0.4 + 0.5 * (I.st.al || 0) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.al = st.ct < 0.6 ? K.ease(st.ct / 0.6) : st.ct < 2.2 ? 1 : st.ct < 3.2 ? 1 - K.ease(st.ct - 2.2) : 0;
        st.ms += dt * 6 * I.q;
        while (st.ms > 1) { st.ms -= 1; const a = Math.random() * TAU, r = A.rnd(0.5, MR); I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.9, z: h.z + A.rnd(0.1, 1.5), life: A.rnd(1.6, 3), ph: Math.random() * TAU, add: 1, upd: moteUpd, draw: moteDraw }); }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, la = t * 0.18;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.fillStyle = 'rgba(16,10,22,0.55)'; ctx.beginPath(); ctx.arc(0, 0, MR + 1.4, 0, TAU); ctx.fill();
        // shadows of the stones, wheeling round like a sundial's
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        for (const m of MON) { const x = Math.cos(m.a) * MR, y = Math.sin(m.a) * MR, L = m.h * 1.3, dx = Math.cos(la), dy = Math.sin(la), nx = -dy * m.w, ny = dx * m.w; ctx.beginPath(); ctx.moveTo(x + nx, y + ny); ctx.lineTo(x + nx + dx * L, y + ny + dy * L); ctx.lineTo(x + dx * (L + 0.5), y + dy * (L + 0.5)); ctx.lineTo(x - nx + dx * L, y - ny + dy * L); ctx.lineTo(x - nx, y - ny); ctx.closePath(); ctx.fill(); }
        // gold inlay: two rings and the star between the stones
        ctx.strokeStyle = 'rgba(255,184,74,0.7)'; ctx.lineWidth = 0.07;
        ctx.beginPath(); ctx.arc(0, 0, MR, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, TAU); ctx.stroke();
        ctx.lineWidth = 0.04; ctx.beginPath();
        for (let i = 0; i < NM; i++) { const a = MON[i].a, b = MON[(i + 2) % NM].a; ctx.moveTo(Math.cos(a) * MR, Math.sin(a) * MR); ctx.lineTo(Math.cos(b) * MR, Math.sin(b) * MR); }
        ctx.stroke();
        // the alignment: light through every gap, meeting on you
        if (st.al > 0.01) {
          K.add(ctx);
          for (let i = 0; i < NM; i++) {
            const a = MON[i].a + Math.PI / NM, w = 0.55;
            const g = ctx.createLinearGradient(Math.cos(a) * 9, Math.sin(a) * 9, 0, 0);
            g.addColorStop(0, 'rgba(255,184,74,0)'); g.addColorStop(0.6, A.rgb('#ffb84a', 0.5 * st.al)); g.addColorStop(1, A.rgb('#fff0c0', 0.8 * st.al));
            ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.1) * 9, Math.sin(a - 0.1) * 9); ctx.lineTo(Math.cos(a + Math.PI / 2) * w * 0.3, Math.sin(a + Math.PI / 2) * w * 0.3); ctx.lineTo(Math.cos(a - Math.PI / 2) * w * 0.3, Math.sin(a - Math.PI / 2) * w * 0.3); ctx.lineTo(Math.cos(a + 0.1) * 9, Math.sin(a + 0.1) * 9); ctx.closePath(); ctx.fill();
          }
          const g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.8); g2.addColorStop(0, A.rgb('#fff0c0', 0.8 * st.al)); g2.addColorStop(1, 'rgba(255,184,74,0)');
          ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, 0, 1.8, 0, TAU); ctx.fill();
          K.norm(ctx);
        }
        ctx.restore();
      },
      back(ctx, I, h) {
        sun(ctx, I, h);
        MON.forEach((m, i) => { if (Math.sin(m.a) <= 0) monolith(ctx, I, h, m, i); });
      },
      front(ctx, I, h) { MON.forEach((m, i) => { if (Math.sin(m.a) > 0) monolith(ctx, I, h, m, i); }); },
    };
  }
})();
