'use strict';
/* Aurafall — hand-built signatures for the Paradox and Celestial auras. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C, R = A.R;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

  // =====================================================================
  // THE LAST LIGHT — every other light has gone out. You are the one that stayed.
  // The world falls dark round you. You hang in the air, arms open, the last star burning
  // in your chest; wings of light open from your back and a halo turns behind your head;
  // a shaft of light finds you from far above. Dead stars fall through the dark and catch
  // fire again when they reach you, and some stay, riding a ring round you. Where you pass
  // stays lit a while. Stand still and the lamps of the world relight.
  // =====================================================================
  {
    const DKC = document.createElement('canvas'), DKX = DKC.getContext('2d');
    const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
    // cut a soft hole into the dark, lying on the ground
    const hole = (d, x, y, z, r, a) => {
      if (r <= 0.05 || a <= 0.01) return;
      d.save(); K.ground(d, x, y, z);
      const g = d.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(0.55, 'rgba(0,0,0,' + a * 0.8 + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = g; d.beginPath(); d.arc(0, 0, r, 0, TAU); d.fill();
      d.restore();
    };
    const airHole = (d, x, y, r, a) => {
      const g = d.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = g; d.beginPath(); d.arc(x, y, r, 0, TAU); d.fill();
    };
    const SHROUD = 20;
    // stars in the dome of night you carry
    const DOME = [];
    { const r = K.rng(4141); for (let i = 0; i < 46; i++) { const a = r() * TAU, d = 4 + Math.sqrt(r()) * (SHROUD * 0.8 - 4); DOME.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, z: 1 + r() * 9, s: 0.5 + r(), ph: r() * TAU, gold: r() < 0.3 }); } }
    function dustDraw(ctx, p, bx, by, a) {
      const tw = 0.55 + 0.45 * Math.sin(p.age * 5 + p.sw * 7);
      K.glow(ctx, '#ffd890', bx, by, p.sz * 3.2, a * 0.55 * tw);
      ctx.fillStyle = A.rgb('#fff6dc', a * tw); ctx.fillRect(bx - p.sz * 0.35, by - p.sz * 0.35, p.sz * 0.7, p.sz * 0.7);
    }
    // the body's own points this frame: hips, chest, head, leaning as you glide
    const bodyAt = (I, h) => {
      const lf = I.lift || 0, cur = I.mant && I.mant.cur, lean = cur && cur.lean ? cur.lean : 0;
      const d = K.dirs(h), hz = h.z + lf + 1.64, sl = Math.sin(lean), cl = Math.cos(lean);
      const at = (r) => [h.x + d.fx * sl * r, h.y + d.fy * sl * r, hz + cl * r];
      return { d, lean, bz: h.z + lf, chest: at(1.2), head: at(2.2), back: at(1.5) };
    };
    // ---- the wings: drawn in each wing's own plane (u runs out from the shoulder, v runs up), so
    // they stay wings from every side. A leading edge rises to a high wrist and runs out to the tip;
    // long flight feathers hang from it, and a row of short ones lies over their roots.
    const WS = 1.3;
    const ARM = [[0.1, 0.2], [1.0, 2.3], [3.0, 3.3], [5.2, 2.0]];
    const armAt = (s) => {
      const a = 1 - s, b0 = a * a * a, b1 = 3 * a * a * s, b2 = 3 * a * s * s, b3 = s * s * s;
      return [b0 * ARM[0][0] + b1 * ARM[1][0] + b2 * ARM[2][0] + b3 * ARM[3][0], b0 * ARM[0][1] + b1 * ARM[1][1] + b2 * ARM[2][1] + b3 * ARM[3][1]];
    };
    const FLIGHT = [], COVERT = [];
    for (let i = 0; i < 13; i++) { const s = 0.05 + 0.95 * (i / 12); FLIGHT.push({ s, p: armAt(s), a: -1.72 + 1.42 * Math.pow(s, 1.25), len: 2.0 + 1.3 * Math.sin(s * 2.4), w: 0.5 + 0.12 * s, i }); }
    for (let i = 0; i < 10; i++) { const s = 0.03 + 0.83 * (i / 9); COVERT.push({ s, p: armAt(s), a: -1.62 + 1.3 * Math.pow(s, 1.2), len: 0.95 + 0.55 * s, w: 0.46, i }); }
    // the outline of one wing (arm out to the tip, back along the feather ends), for the light it casts
    const HULL = [];
    for (let i = 0; i <= 10; i++) HULL.push(armAt(i / 10));
    for (let i = FLIGHT.length - 1; i >= 0; i--) { const f = FLIGHT[i]; HULL.push([f.p[0] + Math.cos(f.a) * f.len, f.p[1] + Math.sin(f.a) * f.len]); }
    // one feather, drawn once: cream at the root, gold toward a rounded tip, a bright shaft down the middle
    let FEATHER = null;
    const featherSprite = () => {
      if (FEATHER) return FEATHER;
      const c = document.createElement('canvas'); c.width = 192; c.height = 48;
      const g = c.getContext('2d'), W = 192, H = 48, m = H / 2;
      const gr = g.createLinearGradient(0, 0, W, 0);
      gr.addColorStop(0, 'rgba(255,252,244,1)'); gr.addColorStop(0.4, 'rgba(255,240,206,1)'); gr.addColorStop(0.78, 'rgba(255,212,140,0.92)'); gr.addColorStop(1, 'rgba(246,176,92,0.55)');
      g.fillStyle = gr;
      const path = () => { g.beginPath(); g.moveTo(0, m - 7); g.bezierCurveTo(W * 0.3, 2, W * 0.8, 2, W - 2, m - 2); g.quadraticCurveTo(W, m, W - 2, m + 2); g.bezierCurveTo(W * 0.8, H - 2, W * 0.3, H - 2, 0, m + 7); g.closePath(); };
      path(); g.fill();
      g.strokeStyle = 'rgba(214,150,70,0.9)'; g.lineWidth = 2.5; path(); g.stroke();
      // vanes: faint barbs, so it reads as a feather and not a petal
      g.globalCompositeOperation = 'destination-out'; g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 1.2;
      for (let x = 30; x < W - 12; x += 11) { g.beginPath(); g.moveTo(x, m); g.lineTo(x + 14, 4); g.moveTo(x, m); g.lineTo(x + 14, H - 4); g.stroke(); }
      g.globalCompositeOperation = 'source-over';
      const sg = g.createLinearGradient(0, 0, W, 0); sg.addColorStop(0, 'rgba(255,255,255,1)'); sg.addColorStop(1, 'rgba(255,255,255,0.1)');
      g.strokeStyle = sg; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, m); g.lineTo(W - 6, m); g.stroke();
      return (FEATHER = c);
    };
    const wingOpen = (st) => st.open + st.beat * 0.5;
    // the plane of one wing this frame, already scaled to the wing's design units
    const wingFrame = (I, h, side) => {
      const st = I.st, B = bodyAt(I, h), open = wingOpen(st);
      const W = K.wingPlane({ x: B.back[0], y: B.back[1], yaw: h.yaw }, side, B.back[2] - 0.15, { sweep: 0.55 - open * 0.35, v: 1.2, back: 0.3, spread: 0.32 });
      return { W, sc: WS * (0.84 + 0.2 * open), lift: 0.08 + 0.28 * st.beat - 0.12 * (1 - Math.min(1, open)) };
    };
    function wings(ctx, I, h, front) {
      const st = I.st, t = I.t, FS = featherSprite();
      K.add(ctx);
      for (const side of [-1, 1]) {
        const F = wingFrame(I, h, side);
        if (F.W.front !== front) continue;
        ctx.save(); ctx.transform(...F.W.m); ctx.scale(F.sc, F.sc); ctx.rotate(F.lift);
        // the light the wing sits in
        ctx.globalAlpha = 0.16 + 0.12 * st.beat;
        ctx.drawImage(A.glowSprite('#ffd28a'), -1.4, -3.2, 10, 7);
        K.norm(ctx);
        // flight feathers, inner first; each sways a little behind the one before it
        const fl = (set, al) => {
          for (const f of set) {
            const sw = Math.sin(t * 1.6 - f.i * 0.45) * 0.035 + st.beat * 0.12 * f.s;
            ctx.save(); ctx.translate(f.p[0], f.p[1]); ctx.rotate(f.a + sw);
            ctx.globalAlpha = al; ctx.drawImage(FS, 0, -f.w / 2, f.len, f.w);
            ctx.restore();
          }
        };
        fl(FLIGHT, 0.95);
        fl(COVERT, 1);
        ctx.globalAlpha = 1;
        K.add(ctx);
        // the leading edge: a line of white-gold fire
        ctx.lineCap = 'round';
        for (const [lw, c, al] of [[0.55, '#ffbe60', 0.22], [0.2, '#ffe6b0', 0.75], [0.07, '#ffffff', 1]]) {
          ctx.strokeStyle = A.rgb(c, al); ctx.lineWidth = lw;
          ctx.beginPath(); ctx.moveTo(ARM[0][0], ARM[0][1]); ctx.bezierCurveTo(ARM[1][0], ARM[1][1], ARM[2][0], ARM[2][1], ARM[3][0], ARM[3][1]); ctx.stroke();
        }
        ctx.restore();
      }
      K.norm(ctx);
    }
    function halo(ctx, I, h, front) {
      const B = bodyAt(I, h), d = B.d, t = I.t;
      const tl = 0.32 + B.lean;
      const cx = B.head[0] - d.fx * 0.62 * Math.cos(B.lean), cy = B.head[1] - d.fy * 0.62 * Math.cos(B.lean), cz = B.head[2] + 0.25;
      const isFront = cy >= h.y;
      if (isFront !== front) return;
      const a = [d.rx, d.ry, 0], b = [-d.fx * Math.sin(tl), -d.fy * Math.sin(tl), Math.cos(tl)];
      K.add(ctx);
      if (!front) K.glow(ctx, '#ffd890', cx, BY(cy, cz), 1.6, 0.25);
      for (const [r, lw, c, al] of [[1.02, 0.3, '#ffb850', 0.22], [1.02, 0.1, '#ffe2a0', 0.85], [1.02, 0.035, '#ffffff', 1], [1.32, 0.03, '#ffd890', 0.45 + 0.2 * Math.sin(t * 2)]]) {
        ctx.strokeStyle = A.rgb(c, al); ctx.lineWidth = lw;
        ctx.beginPath(); K.ring3(ctx, cx, cy, cz, r, a, b, true, -1e9, 56); ctx.stroke();
      }
      // small rays round the rim
      ctx.strokeStyle = A.rgb('#fff0c8', 0.6); ctx.lineWidth = 0.03;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const u = (i / 16) * TAU + t * 0.2, ln = i % 2 ? 0.22 : 0.42, cu = Math.cos(u), su = Math.sin(u);
        for (const r of [1.12, 1.12 + ln]) {
          const x = cx + (a[0] * cu + b[0] * su) * r, y = BY(cy + (a[1] * cu + b[1] * su) * r, cz + (a[2] * cu + b[2] * su) * r);
          r === 1.12 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      K.norm(ctx);
    }
    // what is behind you, drawn after the dark (so it burns in it) but still hidden by your body:
    // painted into a layer of its own, your silhouette cut out of it, then laid on the screen
    const BKC = document.createElement('canvas'), BKX = BKC.getContext('2d');
    function behind(ctx, h, B, draw) {
      const m = ctx.getTransform(), cv = ctx.canvas;
      const top = BY(h.y - 5, B.bz + 10), bot = BY(h.y + 5, B.bz - 1);
      const px0 = Math.max(0, Math.floor(m.a * (h.x - 10) + m.e)), px1 = Math.min(cv.width, Math.ceil(m.a * (h.x + 10) + m.e));
      const py0 = Math.max(0, Math.floor(m.d * top + m.f)), py1 = Math.min(cv.height, Math.ceil(m.d * bot + m.f));
      const w = px1 - px0, hh = py1 - py0;
      if (w <= 0 || hh <= 0) return;
      if (BKC.width < w || BKC.height < hh) { BKC.width = Math.max(BKC.width, w); BKC.height = Math.max(BKC.height, hh); }
      const b = BKX;
      b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; b.clearRect(0, 0, w, hh);
      b.setTransform(m.a, m.b, m.c, m.d, m.e - px0, m.f - py0);
      draw(b);
      b.globalCompositeOperation = 'destination-out'; b.globalAlpha = 1;
      if (h.faces && h.faces.length) R.drawSilhouette(b, h.faces, '#000');
      b.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      ctx.drawImage(BKC, 0, 0, w, hh, px0, py0, w, hh);
      ctx.restore();
    }
    // the stars you have relit, riding a tilted ring round you
    function crownRing(I, h) {
      const st = I.st, B = bodyAt(I, h), p = I.t * 0.12, tilt = 0.4;
      const a = [Math.cos(p), Math.sin(p), 0], b = [-Math.sin(p) * Math.cos(tilt), Math.cos(p) * Math.cos(tilt), Math.sin(tilt)];
      return { c: B.chest, r: 2.9 + 0.7 * st.calm, a, b };
    }
    function crown(ctx, I, h, front) {
      const st = I.st, t = I.t, Rg = crownRing(I, h), [x, y, z] = Rg.c;
      K.add(ctx);
      ctx.strokeStyle = A.rgb('#ffd890', 0.3); ctx.lineWidth = 0.04;
      ctx.beginPath(); K.ring3(ctx, x, y, z, Rg.r, Rg.a, Rg.b, front, y, 64); ctx.stroke();
      ctx.strokeStyle = A.rgb('#ffb850', 0.12); ctx.lineWidth = 0.22;
      ctx.beginPath(); K.ring3(ctx, x, y, z, Rg.r, Rg.a, Rg.b, front, y, 64); ctx.stroke();
      const n = st.crown.length;
      st.crown.forEach((c, i) => {
        const u = st.crot + (i / Math.max(1, n)) * TAU, cu = Math.cos(u) * Rg.r, su = Math.sin(u) * Rg.r;
        const wy = y + Rg.a[1] * cu + Rg.b[1] * su;
        c.wx = x + Rg.a[0] * cu + Rg.b[0] * su; c.wy = wy; c.wz = z + Rg.a[2] * cu + Rg.b[2] * su + 0.18 * Math.sin(t * 1.7 + c.ph);
        if ((wy >= y) !== front) return;
        const sx = c.wx, sy = BY(c.wy, c.wz), tw = 0.75 + 0.25 * Math.sin(t * 3 + c.ph * 5), fresh = Math.max(0, 1 - (t - c.born) / 0.6);
        K.glow(ctx, '#ffc860', sx, sy, 1.0 + fresh, 0.55 * c.k * tw);
        ctx.fillStyle = A.rgb('#ffffff', 0.95 * c.k);
        K.flare(ctx, sx, sy, (0.55 + 0.15 * tw + fresh * 0.6) * c.k, 0.12, 0); ctx.fill();
        ctx.fillStyle = A.rgb('#ffe6a8', 0.5 * c.k);
        K.flare(ctx, sx, sy, 0.3 * c.k, 0.2, Math.PI / 4); ctx.fill();
      });
      K.norm(ctx);
    }
    // ---- the light round you, built from particle layers: an aureole of rays standing out behind
    // you, a mandorla of soft light, the shaft from far above, feathers drifting down through it,
    // gold wound up off the floor into your halo, the last of the other stars going out far off,
    // two great rings on their own tilts, two comets of light, and ripples running over the floor
    const LV = A.FX.V;
    LV.def('feather', (g, c, v, N) => {
      const m = N / 2, k = v ? 1 : -1;
      g.save(); g.translate(m, m); g.rotate(-0.5);
      const lg = g.createLinearGradient(-m, 0, m, 0);
      lg.addColorStop(0, LV.rgba(LV.hot(c, 0.6), 0.2)); lg.addColorStop(0.3, LV.rgba(LV.hot(c, 0.4), 0.95)); lg.addColorStop(1, LV.rgba(c, 0.85));
      g.fillStyle = lg;
      g.beginPath(); g.moveTo(-m * 0.85, 0); g.bezierCurveTo(-m * 0.3, -m * 0.3 * k, m * 0.5, -m * 0.32 * k, m * 0.9, -m * 0.04 * k);
      g.bezierCurveTo(m * 0.5, m * 0.2 * k, -m * 0.2, m * 0.22 * k, -m * 0.85, 0); g.closePath(); g.fill();
      g.strokeStyle = LV.rgba([255, 255, 255], 0.9); g.lineWidth = N * 0.025; g.beginPath(); g.moveTo(-m * 0.9, 0); g.quadraticCurveTo(0, -m * 0.06 * k, m * 0.88, -m * 0.04 * k); g.stroke();
      g.restore();
    }, { vars: 2 });
    // a ray of the aureole: soft across, strongest a little way out from you, fading to a fine tip
    LV.def('aray', (g, c, v, N) => {
      const lg = g.createLinearGradient(0, 0, N, 0); lg.addColorStop(0, LV.rgba(c, 0)); lg.addColorStop(0.5, LV.rgba(LV.hot(c, 0.35), 1)); lg.addColorStop(1, LV.rgba(c, 0));
      g.fillStyle = lg; g.fillRect(0, 0, N, N);
      g.globalCompositeOperation = 'destination-in'; const vg = g.createLinearGradient(0, 0, 0, N);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.35, 'rgba(0,0,0,0.65)'); vg.addColorStop(0.7, 'rgba(0,0,0,1)'); vg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = vg; g.fillRect(0, 0, N, N);
    });
    const RAYS = [];
    { const r = K.rng(808); for (let i = 0; i < 32; i++) RAYS.push({ a: (i / 32) * TAU + (r() - 0.5) * 0.1, L: i % 2 ? 3.5 + r() * 2 : 6 + r() * 3, w: i % 2 ? 0.55 : 0.28 + r() * 0.18, ph: r() * TAU, c: r() < 0.55 ? '#ffc068' : '#ffe2a8' }); }
    // the aureole: long soft rays standing out behind you, turning very slowly, breathing with your wings
    function aureole(ctx, I, h, pass) {
      if (pass !== 'back') return;
      const st = I.st, t = I.t, c = K.chest(h, -0.5, 0.4), cx = c[0], cy = BY(c[1], c[2]), br = (0.88 + 0.12 * Math.sin(t * 1.3) + 0.25 * (st.beat || 0)) * (0.75 + 0.25 * (st.calm || 1));
      ctx.globalCompositeOperation = 'lighter';
      for (const r of RAYS) {
        const L = r.L * (0.88 + 0.12 * Math.sin(t * 0.8 + r.ph)) * br;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(r.a + t * 0.035);
        ctx.globalAlpha = 0.5 + 0.2 * Math.sin(t * 1.7 + r.ph);
        ctx.drawImage(LV.tex('aray', r.c), -r.w / 2, -L - 3, r.w, L);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    const LB1 = LV.plane([0.3, -0.45, 1]), LB2 = LV.plane([-0.35, 0.25, 1]);
    const CHL = (I, h) => K.chest(h, 0, 0), HALO = (I, h) => K.head(h, 0.9);
    const llVfx = () => [
      { kind: 'draw', draw: aureole },
      { kind: 'glow', side: -1, at: (I, h) => K.chest(h, -0.6, 0.8), r: 6.5, sy: 1.45, color: '#ffb85a', alpha: 0.06 },
      // the shaft from far above, wider and softer, light running down it
      { kind: 'beam', side: -1, from: (I, h) => [h.x, h.y - 0.6, h.z + 36], to: (I, h) => K.head(h, 0.6), width: [2.8, 1.3], color: ['#fff4dc', '#ffd890'], alpha: [0, 0.22], glow: 2.2, core: 0, flow: { n: 5, speed: 0.45, size: 0.5 }, seg: 6 },
      // feathers of light drifting down through it
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 11], shape: { k: 'cyl', r: 6.5, h: 3 }, rate: 2.6, prewarm: 9, life: [7.5, 9.5], speed: [0.8, 1.2], dir: 'down', spread: 0.3, tex: 'feather', size: [0.55, 0.66, 0.58], sj: [0.7, 1.3], alpha: [0, 0.9, 0.85, 0], pick: ['#fff6e0', '#ffe2a8', '#ffd08a'], rot: [0, TAU], spin: [-0.8, 0.8] },
      // gold drawn up off the floor round you and wound into your halo
      { at: (I, h) => [h.x, h.y, h.z + 0.1], shape: { k: 'ring', r: 5.5, r0: 2.2 }, rate: 16, life: [2.6, 3.6], speed: [1.2, 2.2], dir: 'up', orbit: 0.9, attract: { to: HALO, k: 3.5, swirl: 3, kill: 0.7 }, tex: 'ember', stretch: 0.1, maxLen: 1.2, size: [0.05, 0.08, 0.04], alpha: [0, 1, 0.9, 0], color: ['#fff0c8', '#ffc060'] },
      // far off, the last of the other stars going out: white, then grey, then gone
      { local: 1, at: CHL, shape: { k: 'shell', r: 12, r0: 8, fz: 0.8 }, rate: 10, prewarm: 3, life: [2.2, 3.6], tex: 'star', size: [0.36, 0.26, 0.08], sj: [0.6, 1.3], alpha: [0, 1, 0.5, 0], color: ['#ffffff', '#dfe4f0', '#8a90a8', '#4a4e60'] },
      // close to you, the ones you have relit, glinting
      { local: 1, at: CHL, shape: { k: 'shell', r: 6, r0: 3.5 }, rate: 12, life: [0.6, 1.2], tex: 'glint', size: [0, 0.32, 0], alpha: [0, 1, 0], color: ['#fff4dc'] },
      // two great rings of light round you, each on its own tilt, motes riding the outer one
      { kind: 'band', at: CHL, axis: () => LB1, r: 5.2, width: 0.045, glow: 5, color: '#ffe2a0', alpha: 0.42 },
      { kind: 'band', at: CHL, axis: () => LB2, r: 7.4, width: 0.035, glow: 6, color: '#fff0d0', alpha: 0.3 },
      { local: 1, at: CHL, shape: { k: 'ring', r: 7.8, r0: 7, axis: () => LB2 }, rate: 26, prewarm: 4, life: [2.5, 4], spinAxis: LB2[2], orbit: 0.4, tex: 'dust', size: [0.05, 0.08, 0.05], sj: [0.6, 1.5], alpha: [0, 1, 0], color: ['#ffe8b8'] },
      // two comets of light sweeping round you on long tails
      { kind: 'orbit', at: CHL, n: 2, r: [6.2, 8.2], tilts: [0.55, -0.4], yaws: [0.6, 3.6], speed: 0.8, speeds: [1, 0.75], body: { tex: 'glow', size: 0.7, color: '#fff4dc' }, trail: { time: 1.6, width: [0.22, 0], color: ['#ffffff', '#ffd890', '#c07a2a'], alpha: [0.9, 0] } },
      // ripples of light running out over the floor
      { kind: 'ring', ground: 1, every: [2, 2.6], life: 3, r: [1.5, 10], alpha: [0.5, 0.2, 0], width: [0.18, 0.08, 0.03], color: ['#fff4dc', '#ffd890', '#c07a2a'] },
    ];
    SIG.lastlight = {
      plateZ: 16,
      view: { k: 0.5, y: -4.2 },
      vfx: llVfx,
      reach: { rx: 14, up: 22, dn: 10 },
      // your wings hide the light behind them
      occlude(ctx, I, h) {
        ctx.fillStyle = '#000';
        for (const side of [-1, 1]) {
          const F = wingFrame(I, h, side);
          ctx.save(); ctx.transform(...F.W.m); ctx.scale(F.sc, F.sc); ctx.rotate(F.lift);
          ctx.beginPath(); HULL.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
      },
      init(I, st) {
        st.age = 0; st.still = 0; st.calm = 1; st.R = 6.5;
        st.trail = []; st.stepT = 0; st.stars = []; st.puffs = []; st.spawn = 0; st.lamps = new Map();
        st.moths = [0, 1, 2].map((i) => ({ a: i * 2.1, r: 0.7 + i * 0.16, ph: Math.random() * 10, sp: 2.2 + i * 0.5 }));
        st.crown = []; st.crot = 0; st.dust = 0; st.open = 0.5; st.beat = 0; st.beatT = 4;
        // you arrive already wearing your stars: they don't have to be earned by waiting
        for (let i = 0; i < 8; i++) st.crown.push({ k: 1, ph: Math.random() * TAU, born: -9 });
      },
      tint() { return { c: [255, 240, 210], k: 0.6, e: 0.5 }; },
      light(I) { return { r: (I.st.R || 6) * 1.6, c: '#ffc070', f: 0.7 }; },
      update(I, dt, h) {
        const st = I.st, t = I.t;
        st.age += dt;
        const mv = (h.moving || 0) > 0.12;
        st.still = mv ? 0 : st.still + dt;
        const target = st.still > 0.12 ? 1 : 0.65;
        st.calm += (target - st.calm) * Math.min(1, dt * (target === 1 ? 3 : 1.5));
        st.R = (6 + st.calm * 3.4) * (1 + 0.025 * Math.sin(t * 7.1) + 0.02 * Math.sin(t * 12.7));
        // the wings breathe; stand still and every few seconds they beat once
        st.open += ((mv ? 0.15 : 0.55 + 0.35 * Math.sin(t * 0.9)) - st.open) * Math.min(1, dt * 3);
        st.beatT -= dt;
        if (st.beatT <= 0 && !mv) { st.beatT = 5 + Math.random() * 2; st.beat = 1; }
        st.beat = Math.max(0, st.beat - dt * 1.4);
        // where you have been stays lit a while: a wake of light on the ground
        if (mv) {
          st.stepT -= dt;
          if (st.stepT <= 0) { st.stepT = 0.18; st.trail.push({ x: h.x, y: h.y, t: 0 }); if (st.trail.length > 46) st.trail.shift(); }
        }
        for (const f of st.trail) f.t += dt;
        while (st.trail.length && st.trail[0].t > 8) st.trail.shift();
        // dead stars fall out of the dark; your light catches them
        st.spawn += dt * (h.preview ? 3 : 3.4) * I.q;
        while (st.spawn > 1) {
          st.spawn -= 1;
          const a = Math.random() * TAU, r = h.preview ? 1 + Math.random() * 5 : 3 + Math.random() * 15;
          st.stars.push({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.9, z: h.z + (h.preview ? 10 : 14) + Math.random() * 6, vz: -(3.2 + Math.random() * 2), lit: 0, age: 0, ph: Math.random() * TAU });
        }
        for (const p of st.stars) {
          if (!p.lit) {
            p.z += p.vz * dt;
            if (Math.hypot(p.x - h.x, p.y - h.y) < st.R * 0.85 && p.z < h.z + 10) { p.lit = 1; p.age = 0; p.vz = 0.6; }
            else if (p.z <= h.z) { p.dead = 1; st.puffs.push({ x: p.x, y: p.y, z: h.z, t: 0 }); }
          } else {
            p.age += dt; p.vz += dt * 2.2; p.z += p.vz * dt;
            p.x += Math.cos(p.age * 3 + p.ph) * dt * 0.7; p.y += Math.sin(p.age * 3 + p.ph) * dt * 0.5;
            // some of them stay: they join the ring round you
            const cap = Math.round(7 + 6 * st.calm);
            if (!p.go && p.age > 0.5 && st.crown.length < cap) { p.go = 1; p.dead = 1; st.crown.push({ k: 0, ph: Math.random() * TAU, born: t }); }
            if (p.age > 3.4) p.dead = 1;
          }
        }
        st.stars = st.stars.filter((p) => !p.dead);
        const cap = Math.round(7 + 6 * st.calm);
        while (st.crown.length > cap) st.crown.shift();
        for (const c of st.crown) c.k = Math.min(1, c.k + dt * 1.5);
        st.crot += dt * (0.32 - 0.12 * st.calm);
        // gold dust turning over in the light
        st.dust += dt * (h.preview ? 10 : 16) * I.q;
        while (st.dust > 1) {
          st.dust -= 1;
          const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * st.R * 0.9;
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, z: h.z + Math.random() * 3.5, vx: A.rnd(-0.15, 0.15), vy: A.rnd(-0.15, 0.15), vz: A.rnd(0.25, 0.7), life: A.rnd(2.2, 3.8), sz: A.rnd(0.05, 0.11), post: 1, add: 1, fin: 0.8, draw: dustDraw });
        }
        for (const p of st.puffs) p.t += dt;
        st.puffs = st.puffs.filter((p) => p.t < 0.7);
        // stand still long enough and the lamps of the world come back, nearest first
        if (!h.preview && A.World && A.World.lights) {
          for (const lt of A.World.lights) {
            if (lt.kind !== 'lamp') continue;
            const d = Math.hypot(lt.x - h.x, lt.y - h.y);
            let lv = st.lamps.get(lt) || 0;
            const on = d < 42 && st.still > 1.4 + d * 0.075;
            lv = on ? Math.min(1, lv + dt * 1.6) : Math.max(0, lv - dt * 2.4);
            if (lv > 0) st.lamps.set(lt, lv); else st.lamps.delete(lt);
          }
        }
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        // the light you throw down, and one thin ring where it is brightest
        ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx);
        K.glow(ctx, '#fff0d8', 0, 0, 3.4, 0.2);
        ctx.strokeStyle = A.rgb('#ffe2a0', 0.35 + 0.2 * st.calm); ctx.lineWidth = 0.05;
        ctx.beginPath(); ctx.arc(0, 0, 2.6 + 0.3 * Math.sin(t * 0.8), 0, TAU); ctx.stroke();
        ctx.restore(); K.norm(ctx);
      },
      // wings, halo and crown are drawn in post, after the dark: see 'you' below
      post(ctx, I, h) {
        const st = I.st, t = I.t, B = bodyAt(I, h);
        const fade = K.ease(st.age / 1.6);
        const chX = B.chest[0] + B.d.fx * 0.35, chY = BY(B.chest[1] + B.d.fy * 0.35, B.chest[2]);
        // ---------- the dark ----------
        const cv = ctx.canvas, sc = 0.5, w = Math.ceil(cv.width * sc), hh = Math.ceil(cv.height * sc);
        if (DKC.width !== w || DKC.height !== hh) { DKC.width = w; DKC.height = hh; }
        const d = DKX;
        d.setTransform(1, 0, 0, 1, 0, 0);
        d.globalCompositeOperation = 'source-over';
        d.clearRect(0, 0, w, hh);
        const m = ctx.getTransform();
        d.setTransform(m.a * sc, m.b * sc, m.c * sc, m.d * sc, m.e * sc, m.f * sc);
        // the night you carry with you: a shroud round you, not the whole screen
        d.save(); d.translate(h.x, BY(h.y, h.z)); d.scale(1, S);
        const sg = d.createRadialGradient(0, 0, 0, 0, 0, SHROUD);
        sg.addColorStop(0, 'rgba(5,8,22,' + (0.9 * fade) + ')'); sg.addColorStop(0.82, 'rgba(6,10,28,' + (0.86 * fade) + ')'); sg.addColorStop(1, 'rgba(8,12,34,0)');
        d.fillStyle = sg; d.beginPath(); d.arc(0, 0, SHROUD, 0, TAU); d.fill();
        d.restore();
        d.globalCompositeOperation = 'destination-out';
        hole(d, h.x, h.y, h.z, st.R, 0.55);
        airHole(d, chX, chY - 0.6, 3.4, 0.5);
        // you are the light: your body is never in the dark
        if (h.faces && h.faces.length) R.drawSilhouette(d, h.faces, '#000');
        for (const f of st.trail) hole(d, f.x, f.y, h.z, 2.2 * (1 - f.t / 8), 0.85 * (1 - f.t / 8));
        for (const [lt, lv] of st.lamps) { hole(d, lt.x, lt.y, 0, 6.5 * lv, 0.8 * lv); airHole(d, lt.x, BY(lt.y, lt.z), 2.2 * lv, 0.9 * lv); }
        for (const p of st.stars) if (p.lit) airHole(d, p.x, BY(p.y, p.z), 1.3 * (1 - p.age / 3.4), 0.6);
        for (const c of st.crown) if (c.wx !== undefined) airHole(d, c.wx, BY(c.wy, c.wz), 1.5 * c.k, 0.5 * c.k);
        const kx = cv.width / w, ky = cv.height / hh, ccx = (m.a * h.x + m.e) * sc, ccy = (m.d * BY(h.y, h.z) + m.f) * sc;
        const rx = SHROUD * Math.abs(m.a) * sc + 3, ry = SHROUD * S * Math.abs(m.d) * sc + 3;
        const qx0 = Math.max(0, Math.floor(ccx - rx)), qy0 = Math.max(0, Math.floor(ccy - ry));
        const qx1 = Math.min(w, Math.ceil(ccx + rx)), qy1 = Math.min(hh, Math.ceil(ccy + ry));
        // every other light has gone out: round you the world loses its colour, so the only colour left is yours
        ctx.save(); ctx.translate(h.x, BY(h.y, h.z)); ctx.scale(1, S);
        ctx.globalCompositeOperation = 'saturation';
        const gg = ctx.createRadialGradient(0, 0, 0, 0, 0, SHROUD);
        gg.addColorStop(0, 'rgba(128,128,128,' + 0.92 * fade + ')'); gg.addColorStop(0.8, 'rgba(128,128,128,' + 0.85 * fade + ')'); gg.addColorStop(1, 'rgba(128,128,128,0)');
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, SHROUD, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (qx1 > qx0 && qy1 > qy0) ctx.drawImage(DKC, qx0, qy0, qx1 - qx0, qy1 - qy0, qx0 * kx, qy0 * ky, (qx1 - qx0) * kx, (qy1 - qy0) * ky);
        ctx.restore();
        // the dome's edge on the ground, and its stars overhead
        K.add(ctx);
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.strokeStyle = A.rgb('#ffc870', 0.32 * fade); ctx.lineWidth = 0.09; ctx.setLineDash([0.9, 0.5]); ctx.lineDashOffset = -t * 0.6;
        ctx.beginPath(); ctx.arc(0, 0, SHROUD * 0.84, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = A.rgb('#8aa8ff', 0.16 * fade); ctx.lineWidth = 0.35;
        ctx.beginPath(); ctx.arc(0, 0, SHROUD * 0.86, 0, TAU); ctx.stroke();
        ctx.restore();
        for (const d0 of DOME) {
          const tw = 0.5 + 0.5 * Math.sin(t * (1.3 + d0.s) + d0.ph), x = h.x + d0.x, y = BY(h.y + d0.y, h.z + d0.z);
          K.glow(ctx, d0.gold ? '#ffd890' : '#b8c8ff', x, y, 0.35 * d0.s, 0.35 * tw * fade);
          ctx.fillStyle = A.rgb('#ffffff', (0.4 + 0.6 * tw) * fade); ctx.fillRect(x - 0.04 * d0.s, y - 0.04 * d0.s, 0.08 * d0.s, 0.08 * d0.s);
        }
        K.norm(ctx);
        // ---------- what light there is: lamplight, not daylight ----------
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.globalCompositeOperation = 'multiply';
        const wg = ctx.createRadialGradient(0, 0, 0, 0, 0, st.R * 1.15);
        wg.addColorStop(0, 'rgba(255,236,205,0.45)'); wg.addColorStop(1, 'rgba(255,236,205,0)');
        ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(0, 0, st.R * 1.15, 0, TAU); ctx.fill();
        ctx.restore();
        for (const [lt, lv] of st.lamps) {
          ctx.save(); K.ground(ctx, lt.x, lt.y, 0); ctx.globalCompositeOperation = 'multiply';
          const lg = ctx.createRadialGradient(0, 0, 0, 0, 0, 6.5 * lv);
          lg.addColorStop(0, 'rgba(255,200,130,' + 0.7 * lv + ')'); lg.addColorStop(1, 'rgba(255,200,130,0)');
          ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, 0, 6.5 * lv, 0, TAU); ctx.fill();
          ctx.restore();
        }
        const nd = A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0, nk = 1 - 0.45 * nd;
        K.add(ctx);
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        K.glow(ctx, '#ffe6c4', 0, 0, st.R * 1.1, 0.13 * nk);
        ctx.restore();
        // ---------- you: wings, halo and crown burn in the dark; your body hides what is behind it ----------
        behind(ctx, h, B, (b) => { wings(b, I, h, false); halo(b, I, h, false); crown(b, I, h, false); });
        wings(ctx, I, h, true); halo(ctx, I, h, true); crown(ctx, I, h, true);
        K.add(ctx);
        // the shaft of light that finds you from far above
        {
          const top = BY(B.chest[1], B.bz + 34), bot = BY(h.y, h.z), x = h.x;
          for (const [wd, al] of [[3.2, 0.06], [1.5, 0.1], [0.45, 0.22]]) {
            const g = ctx.createLinearGradient(0, top, 0, bot);
            g.addColorStop(0, 'rgba(255,230,170,0)'); g.addColorStop(0.55, A.rgb('#ffe6b0', al * nk * (0.8 + 0.2 * st.calm))); g.addColorStop(1, A.rgb('#fff2d0', al * 0.6 * nk));
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(x - wd * 1.4, top); ctx.lineTo(x + wd * 1.4, top); ctx.lineTo(x + wd * 0.5, bot); ctx.lineTo(x - wd * 0.5, bot); ctx.closePath(); ctx.fill();
          }
          // motes drifting down it
          for (let i = 0; i < 14; i++) {
            const u = (t * (0.05 + (i % 5) * 0.012) + i * 0.137) % 1, xx = x + Math.sin(i * 7.3 + t * 0.7) * 0.9 * (1 - u * 0.4);
            const yy = top + (bot - top) * u;
            K.glow(ctx, '#ffe6b0', xx, yy, 0.22, 0.6 * Math.sin(Math.PI * u) * nk);
          }
        }
        // the wake, still warm
        for (const f of st.trail) {
          const k = 1 - f.t / 8;
          ctx.save(); K.ground(ctx, f.x, f.y, h.z); K.glow(ctx, '#ffe2b8', 0, 0, 1.3, 0.24 * k * k); ctx.restore();
        }
        // lamps relit
        for (const [lt, lv] of st.lamps) {
          const y = BY(lt.y, lt.z);
          K.glow(ctx, '#ffcf7a', lt.x, y, 3 * lv, 0.6 * lv);
          ctx.save(); K.ground(ctx, lt.x, lt.y, 0); K.glow(ctx, '#ff9a40', 0, 0, 6.5 * lv, 0.2 * lv); ctx.restore();
          if (lv < 1) { ctx.fillStyle = A.rgb('#ffffff', (1 - lv) * lv * 3); K.flare(ctx, lt.x, y, 2.2 * lv, 0.08, 0); ctx.fill(); }
        }
        // ---------- the last star, burning in your chest ----------
        {
          const br = 0.92 + 0.08 * Math.sin(t * 1.7) + 0.05 * Math.sin(t * 9.3) + st.beat * 0.35;
          K.glow(ctx, '#ff9a30', chX, chY, 5, 0.08 * nk);
          K.glow(ctx, '#ffb850', chX, chY, 1.3, 0.3 * br);
          K.glow(ctx, '#fff0c8', chX, chY, 0.6, 0.85);
          K.glow(ctx, '#ffffff', chX, chY, 0.25, 1);
          // a long flare across, and up
          const sg = ctx.createLinearGradient(chX - 9, 0, chX + 9, 0);
          sg.addColorStop(0, 'rgba(255,190,90,0)'); sg.addColorStop(0.5, A.rgb('#fff0c8', 0.8 * br)); sg.addColorStop(1, 'rgba(255,190,90,0)');
          ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(chX, chY, 9 * br, 0.045, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          K.flare(ctx, chX, chY, 3.0 * br, 0.025, 0); ctx.fill();
          ctx.fillStyle = 'rgba(255,236,190,0.45)';
          K.flare(ctx, chX, chY, 1.5 * br, 0.07, Math.PI / 4 + t * 0.15); ctx.fill();
          // moths that will not leave it alone
          K.norm(ctx);
          for (const mo of st.moths) {
            const a = t * mo.sp + mo.a;
            const x = chX + Math.cos(a) * mo.r * 1.4 + Math.sin(t * 3.1 + mo.ph) * 0.12, y = chY + Math.sin(a * 1.3) * mo.r + Math.cos(t * 2.3 + mo.ph) * 0.1;
            const f = Math.abs(Math.sin(t * 28 + mo.ph));
            ctx.save(); ctx.translate(x, y); ctx.rotate(Math.cos(a) * 0.4);
            ctx.fillStyle = 'rgba(250,240,220,0.95)';
            for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sd * 0.13 * f, -0.1, sd * 0.12 * f, 0.025); ctx.quadraticCurveTo(sd * 0.06 * f, 0.06, 0, 0.012); ctx.fill(); }
            ctx.restore();
          }
          K.add(ctx);
        }
        // stars: grey and falling, or caught and burning again
        for (const p of st.stars) {
          if (!p.lit) continue;
          const x = p.x, y = BY(p.y, p.z), k = 1 - p.age / 3.4, burst = Math.max(0, 1 - p.age / 0.3);
          K.glow(ctx, '#ffcf6a', x, y, 0.8 + burst * 1.4, 0.75 * k + burst * 0.4);
          ctx.fillStyle = A.rgb('#ffffff', 0.9 * k);
          K.flare(ctx, x, y, 0.45 + burst * 0.8, 0.14, p.age * 2); ctx.fill();
        }
        K.norm(ctx);
        for (const p of st.stars) {
          if (p.lit) continue;
          const x = p.x, y = BY(p.y, p.z), y2 = BY(p.y, p.z + 1.6);
          const g = ctx.createLinearGradient(x, y, x, y2);
          g.addColorStop(0, 'rgba(170,180,210,0.7)'); g.addColorStop(1, 'rgba(170,180,210,0)');
          ctx.strokeStyle = g; ctx.lineWidth = 0.08;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y2); ctx.stroke();
          ctx.fillStyle = 'rgba(210,216,236,0.9)'; ctx.fillRect(x - 0.08, y - 0.08, 0.16, 0.16);
        }
        for (const p of st.puffs) {
          ctx.save(); K.ground(ctx, p.x, p.y, p.z);
          ctx.strokeStyle = A.rgb('#8a90a8', 0.5 * (1 - p.t / 0.7)); ctx.lineWidth = 0.05;
          ctx.beginPath(); ctx.arc(0, 0, 0.2 + p.t * 1.2, 0, TAU); ctx.stroke();
          ctx.restore();
        }
      },
    };
  }

  // =====================================================================
  // PARADOX — an impossible triangle, an inverted floor, a self upside down
  // =====================================================================
  {
    // Penrose triangle: three L-shaped faces, one colour each. Each L is one bar's outer face running round
    // a corner onto the next bar's inner face. Worked out from three real bars seen down the cube diagonal,
    // with the third bar's end passing in front of the first bar's start: every corner is a true corner,
    // and the impossibility lives only in the whole.
    const F = [
      { kind: 'x', bar: 1, pts: [[0, 6], [5.1961, 3], [5.1961, 1.75], [1.0825, 4.125], [1.0825, 1.875], [0, 1.25]] },
      { kind: 'y', bar: 2, pts: [[-1.0825, 5.375], [-0, 6], [0, 1.25], [1.9486, 2.375], [3.0311, 1.75], [-1.0825, -0.625]] },
      { kind: 'z', bar: 3, pts: [[-1.0825, -0.625], [3.0311, 1.75], [1.0825, 2.875], [1.0825, 4.125], [5.1961, 1.75], [0, -1.25]] },
    ];
    let cx = 0, cy = 0, n = 0;
    for (const f of F) for (const p of f.pts) { cx += p[0]; cy += p[1]; n++; }
    cx /= n; cy /= n;
    for (const f of F) for (const p of f.pts) { p[0] -= cx; p[1] -= cy; }
    const FC = { x: '#80808c', y: '#ffffff', z: '#101014' };
    K.TRIBAR = { F, FC };
    // ---- the floor: a giant impossible triangle lies on the ground, turning slowly, and you stand in
    // its hollow. The hollow is a field of cubes that can be read three ways: waves leave you and every
    // cube they pass turns to its next reading, so the ground keeps changing its mind about which way is up.
    const GF = { x: [[0, 6], [5.1961, 3], [5.1961, 2.2], [0.6928, 4.8], [0.6928, 1.2], [0, 0.8]], y: [[-0.6928, 5.6], [-0, 6], [0, 0.8], [3.1177, 2.6], [3.8105, 2.2], [-0.6928, -0.4]], z: [[-0.6928, -0.4], [3.8105, 2.2], [0.6928, 4], [0.6928, 4.8], [5.1961, 2.2], [-0, -0.8]] };
    const GH = [[0.6928, 4], [0.6928, 1.2], [3.1177, 2.6]], GC = [1.5071, 2.5896], GS = 3.4, GR = 5.8;
    // which way each floor piece flies when it breaks
    const GSPL = {};
    for (const k in GF) { let x = 0, y = 0; for (const p of GF[k]) { x += p[0] - GC[0]; y += p[1] - GC[1]; } const l = Math.hypot(x, y) || 1; GSPL[k] = [x / l, y / l]; }
    const CA = 0.7, WSP = 5, WBAND = 1.2, HX = CA * Math.sqrt(3), HY = CA * 1.5;
    const SH = ['#f4f4f8', '#8a8a96', '#121216'];
    const SHR = SH.map((c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
    const VX = [0, 0.866, 0.866, 0, -0.866, -0.866], VY = [-1, -0.5, 0.5, 1, 0.5, -0.5];
    const FACES = [[5, 0, 1], [1, 2, 3], [3, 4, 5]];
    const polyPath = (ctx, pts) => { ctx.beginPath(); pts.forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); };
    // the cubes, in ground space centred on you (world-anchored, so they stay put as you walk)
    function cubes(ctx, st, h) {
      const paths = new Map();
      const j0 = Math.floor((h.y - GR) / HY) - 1, j1 = Math.ceil((h.y + GR) / HY) + 1;
      for (let j = j0; j <= j1; j++) {
        const ox0 = (j & 1) * HX * 0.5;
        const i0 = Math.floor((h.x - GR - ox0) / HX) - 1, i1 = Math.ceil((h.x + GR - ox0) / HX) + 1;
        for (let i = i0; i <= i1; i++) {
          const wx = i * HX + ox0, wy = j * HY;
          if (Math.hypot(wx - h.x, wy - h.y) > GR + CA) continue;
          let ph = st.base;
          for (const w of st.waves) ph += K.ease(((st.wt - w.t) * WSP - Math.hypot(wx - w.x, wy - w.y)) / WBAND + 0.5);
          const pf = Math.floor(ph), fr = Math.round((ph - pf) * 4) / 4, lx = wx - h.x, ly = wy - h.y;
          for (let k = 0; k < 3; k++) {
            const c0 = SHR[(k + pf) % 3], c1 = SHR[(k + pf + 1) % 3];
            const key = 'rgb(' + Math.round(c0[0] + (c1[0] - c0[0]) * fr) + ',' + Math.round(c0[1] + (c1[1] - c0[1]) * fr) + ',' + Math.round(c0[2] + (c1[2] - c0[2]) * fr) + ')';
            let pa = paths.get(key);
            if (!pa) paths.set(key, (pa = new Path2D()));
            pa.moveTo(lx, ly);
            for (const v of FACES[k]) pa.lineTo(lx + VX[v] * CA, ly + VY[v] * CA);
            pa.closePath();
          }
        }
      }
      for (const [col, pa] of paths) { ctx.fillStyle = col; ctx.fill(pa); }
      K.add(ctx);
      for (const w of st.waves) {
        const r = (st.wt - w.t) * WSP, fa = Math.max(0, 1 - r / (GR * 2.4));
        if (fa <= 0 || r < 0.1) continue;
        ctx.strokeStyle = 'rgba(255,58,106,' + 0.55 * fa + ')'; ctx.lineWidth = 0.14;
        ctx.beginPath(); ctx.arc(w.x - h.x, w.y - h.y, r, 0, TAU); ctx.stroke();
      }
      K.norm(ctx);
    }
    // shards of the world, broken off and turned negative, orbiting you; they run backwards with time
    function shards(ctx, I, h, front) {
      const st = I.st;
      for (const s of st.shards) {
        const a = s.a0 + st.tt * s.sp, sa = Math.sin(a);
        if ((sa >= 0) !== front) continue;
        const x = h.x + Math.cos(a) * s.r, y = BY(h.y + sa * s.r * 0.8, h.z + s.z + 0.3 * Math.sin(st.tt * 1.3 + s.a0));
        const ro = s.r0 + st.tt * s.spin, c = Math.cos(ro), n = Math.sin(ro);
        const pts = s.pts.map(([px, py]) => [x + px * c - py * n, y + px * n + py * c]);
        ctx.save();
        polyPath(ctx, pts);
        ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        ctx.lineJoin = 'round'; ctx.strokeStyle = s.red ? '#ff3a6a' : '#ffffff'; ctx.lineWidth = 0.06; ctx.stroke();
        ctx.restore();
        K.add(ctx); K.glow(ctx, s.red ? '#ff3a6a' : '#ffffff', x, y, s.sz * 2.2, 0.22); K.norm(ctx);
      }
    }
    function cubeDraw(ctx, p, bx, by, a) {
      const s = p.sz;
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = A.rgb(SH[(k + p.k) % 3], a);
        ctx.beginPath(); ctx.moveTo(bx, by);
        for (const v of FACES[k]) ctx.lineTo(bx + VX[v] * s, by + VY[v] * s);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = A.rgb('#ff3a6a', a * 0.8); ctx.lineWidth = 0.025;
      ctx.beginPath(); for (let v = 0; v < 6; v++) v ? ctx.lineTo(bx + VX[v] * s, by + VY[v] * s) : ctx.moveTo(bx + VX[v] * s, by + VY[v] * s); ctx.closePath(); ctx.stroke();
    }

    // Necker cubes: line drawings that can be either of two cubes; they keep changing their minds
    function necker(ctx, I, h, front) {
      const st = I.st;
      for (const n of st.nk) {
        const a = n.a0 + st.tt * 0.11, sa = Math.sin(a);
        if ((sa >= 0) !== front) continue;
        const x = h.x + Math.cos(a) * 8.2, y = BY(h.y + sa * 5.5, h.z + n.z + 0.4 * Math.sin(st.tt * 0.8 + n.a0)), q = n.s, o = q * 0.55;
        // the two squares, and which corner is hidden in each reading
        const S0 = [[x - q, y - q + o], [x + q - o, y - q + o], [x + q - o, y + q], [x - q, y + q]];
        const S1 = S0.map(([px, py]) => [px + o, py - o]);
        const E = [[S0, 0, 1], [S0, 1, 2], [S0, 2, 3], [S0, 3, 0], [S1, 0, 1], [S1, 1, 2], [S1, 2, 3], [S1, 3, 0]];
        const flip = K.ease((Math.sin(st.tt * 1.3 + n.a0 * 3) + 1) / 2 * 1.6 - 0.3);
        const hidA = (sq, i, j) => sq === S1 && (i === 3 || j === 3), hidB = (sq, i, j) => sq === S0 && (i === 1 || j === 1);
        const seg = (p0, p1, hidden) => {
          if (hidden > 0.5) { ctx.strokeStyle = 'rgba(255,58,106,' + (0.55 + 0.4 * (1 - hidden)) + ')'; ctx.lineWidth = 0.08; ctx.setLineDash([0.2, 0.14]); }
          else { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.11; ctx.setLineDash([]); }
          ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
        };
        K.add(ctx); K.glow(ctx, '#ff3a6a', x + o / 2, y - o / 2, q * 2.6, 0.3); K.norm(ctx);
        // a smoked-glass body and a black outline, so it reads on bright ground as well as dark
        const hull = [S0[3], S0[0], S1[0], S1[1], S1[2], S0[2]];
        ctx.fillStyle = 'rgba(8,8,12,0.62)'; polyPath(ctx, hull); ctx.fill();
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(6,6,10,0.85)'; ctx.lineWidth = 0.3;
        ctx.beginPath();
        for (const [sq, i, j] of E) if (!(hidA(sq, i, j) * (1 - flip) + hidB(sq, i, j) * flip > 0.5)) { ctx.moveTo(sq[i][0], sq[i][1]); ctx.lineTo(sq[j][0], sq[j][1]); }
        for (let k = 0; k < 4; k++) if (!((k === 3 ? 1 - flip : 0) + (k === 1 ? flip : 0) > 0.5)) { ctx.moveTo(S0[k][0], S0[k][1]); ctx.lineTo(S1[k][0], S1[k][1]); }
        ctx.stroke();
        for (const [sq, i, j] of E) seg(sq[i], sq[j], hidA(sq, i, j) * (1 - flip) + hidB(sq, i, j) * flip);
        for (let k = 0; k < 4; k++) seg(S0[k], S1[k], (k === 3 ? 1 - flip : 0) + (k === 1 ? flip : 0));
        ctx.setLineDash([]);
      }
    }
    // the same field of cubes, upright, filling the hollow of the standing triangle (local units)
    function cubesUp(ctx, st, R) {
      const paths = new Map(), hx = HX * 0.8, hy = HY * 0.8, ca = CA * 0.8;
      for (let j = -Math.ceil(R / hy) - 1; j <= Math.ceil(R / hy) + 1; j++) {
        const ox0 = (j & 1) * hx * 0.5;
        for (let i = -Math.ceil(R / hx) - 1; i <= Math.ceil(R / hx) + 1; i++) {
          const lx = i * hx + ox0, ly = j * hy, d = Math.hypot(lx, ly);
          if (d > R + ca) continue;
          let ph = st.ubase;
          for (const w of st.uw) ph += K.ease(((st.wt - w) * WSP * 0.7 - d) / WBAND + 0.5);
          const pf = Math.floor(ph), fr = Math.round((ph - pf) * 4) / 4;
          for (let k = 0; k < 3; k++) {
            const c0 = SHR[(k + pf) % 3], c1 = SHR[(k + pf + 1) % 3];
            const key = 'rgb(' + Math.round(c0[0] + (c1[0] - c0[0]) * fr) + ',' + Math.round(c0[1] + (c1[1] - c0[1]) * fr) + ',' + Math.round(c0[2] + (c1[2] - c0[2]) * fr) + ')';
            let pa = paths.get(key);
            if (!pa) paths.set(key, (pa = new Path2D()));
            pa.moveTo(lx, ly);
            for (const v of FACES[k]) pa.lineTo(lx + VX[v] * ca, ly + VY[v] * ca);
            pa.closePath();
          }
        }
      }
      for (const [col, pa] of paths) { ctx.fillStyle = col; ctx.fill(pa); }
      K.add(ctx);
      for (const w of st.uw) {
        const r = (st.wt - w) * WSP * 0.7, fa = Math.max(0, 1 - r / (R * 1.6));
        if (fa <= 0 || r < 0.1) continue;
        ctx.strokeStyle = 'rgba(255,58,106,' + 0.55 * fa + ')'; ctx.lineWidth = 0.12;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
      }
      K.norm(ctx);
    }
    // ---- the standing triangle: it faces you whichever way you turn (it is a picture of something
    // that cannot exist, and it only works from where you look), and you hang upside down in its hollow
    const TS = 2.15;
    function triO(I, h) { const st = I.st, c = K.chest(h, 0, 0); return [st.ox === undefined ? c[0] : st.ox, BY(st.oy === undefined ? c[1] : st.oy, st.oz === undefined ? c[2] : st.oz) - 1.1]; }
    function standing(ctx, I, h) {
      const st = I.st, sp = st.sp, [ox, oy] = triO(I, h), rot = -Math.PI / 2 + st.grot;
      const frame = () => { ctx.translate(ox, oy); ctx.rotate(rot); ctx.scale(TS, TS); ctx.translate(-GC[0], -GC[1]); };
      // a red bloom behind it when it comes apart
      if (sp > 0) { K.add(ctx); K.glow(ctx, '#ff3a6a', ox, oy, 9, 0.35 * sp); K.norm(ctx); }
      // the hollow: cubes that keep changing their minds
      ctx.save(); frame(); polyPath(ctx, GH); ctx.clip();
      ctx.translate(GC[0], GC[1]); ctx.scale(1 / TS, 1 / TS); ctx.rotate(-rot);
      ctx.globalAlpha = 0.55; cubesUp(ctx, st, 4.2); ctx.globalAlpha = 1;
      ctx.restore();
      // the three faces, pulled apart along their own lines when it breaks
      for (const k of ['x', 'y', 'z']) {
        ctx.save(); frame();
        if (sp > 0) ctx.translate(GSPL[k][0] * sp * 0.9, GSPL[k][1] * sp * 0.9);
        ctx.lineJoin = 'round'; polyPath(ctx, GF[k]);
        ctx.fillStyle = FC[k]; ctx.fill();
        K.add(ctx); ctx.strokeStyle = 'rgba(255,58,106,' + (0.3 + 0.45 * sp) + ')'; ctx.lineWidth = 0.14; ctx.stroke(); K.norm(ctx);
        ctx.strokeStyle = '#ff3a6a'; ctx.lineWidth = 0.03; ctx.stroke();
        ctx.restore();
      }
      if (st.flash > 0) { K.add(ctx); ctx.strokeStyle = 'rgba(255,255,255,' + st.flash + ')'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.arc(ox, oy, 4 + (1 - st.flash) * 12, 0, TAU); ctx.stroke(); K.norm(ctx); }
    }
    // the thread you hang from: the world turned negative, from your feet up into the sky
    function thread(ctx, I, h) {
      const st = I.st, f = K.joint(h, 'base', [0, 0, 0.2]) || [h.x, h.y, h.z + 6.5];
      const fx = f[0], fy = BY(f[1], f[2]), top = BY(f[1], f[2] + 34), cw = 0.5 * (1 + 0.6 * st.sp) + 0.05 * Math.sin(st.tt * 3);
      const g = ctx.createLinearGradient(0, fy, 0, top);
      g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.5, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save(); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(fx - cw * 0.5, fy); ctx.lineTo(fx - cw, top); ctx.lineTo(fx + cw, top); ctx.lineTo(fx + cw * 0.5, fy); ctx.closePath(); ctx.fill();
      ctx.restore();
      const eg = ctx.createLinearGradient(0, fy, 0, top);
      eg.addColorStop(0, 'rgba(255,58,106,0.9)'); eg.addColorStop(0.6, 'rgba(255,58,106,0.5)'); eg.addColorStop(1, 'rgba(255,58,106,0)');
      K.add(ctx); ctx.strokeStyle = eg; ctx.lineWidth = 0.07;
      ctx.beginPath(); ctx.moveTo(fx - cw * 0.5, fy); ctx.lineTo(fx - cw, top); ctx.moveTo(fx + cw * 0.5, fy); ctx.lineTo(fx + cw, top); ctx.stroke();
      K.norm(ctx);
    }
    // a clock for a halo round your head, which now points at the ground; it runs backwards
    function clock(ctx, I, h) {
      const st = I.st, hp = K.head(h, 1.0), R = 1.15;
      ctx.save(); K.ground(ctx, hp[0], hp[1], hp[2]);
      K.add(ctx);
      ctx.strokeStyle = 'rgba(255,58,106,' + (0.3 + 0.4 * st.flash) + ')'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
      K.norm(ctx);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
      ctx.lineWidth = 0.035; ctx.beginPath(); ctx.arc(0, 0, R * 0.83, 0, TAU); ctx.stroke();
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * TAU, r0 = k % 3 ? R * 0.86 : R * 0.76;
        ctx.strokeStyle = k % 3 ? '#ffffff' : '#ff3a6a'; ctx.lineWidth = k % 3 ? 0.04 : 0.07;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * R * 0.97, Math.sin(a) * R * 0.97); ctx.stroke();
      }
      const am = -st.tt * 1.1, ah = -st.tt * 0.09;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ah) * R * 0.5, Math.sin(ah) * R * 0.5); ctx.stroke();
      ctx.strokeStyle = '#ff3a6a'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(am) * R * 0.75, Math.sin(am) * R * 0.75); ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.restore();
      K.add(ctx); K.glow(ctx, '#ffffff', hp[0], BY(hp[1], hp[2]), 1.8, 0.2 + 0.5 * st.flash); K.norm(ctx);
    }
    // ---- what fills the space round it, as particle layers: a hypercube turning through a direction
    // that isn't there (it rewinds when time does), two rings turning on axes that won't hold still,
    // everything flying back into you as if time ran the wrong way, tiles of the floor drifting up,
    // impossible cubes in orbit, a pale mist so it all hangs at depth, and ripples that close in
    const XV = A.FX.V, PRED = '#ff3a6a';
    XV.def('checker', (g, c, v, N) => {
      const n = 4, q = N / n, inv = v ? 1 : 0;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j + inv) % 2 ? '#0a0a0e' : '#f4f4f6'; g.fillRect(i * q, j * q, q, q); }
      g.strokeStyle = XV.rgba(c, 1); g.lineWidth = N * 0.06; g.strokeRect(N * 0.03, N * 0.03, N * 0.94, N * 0.94);
    }, { vars: 2 });
    XV.def('pixel', (g, c, v, N) => { g.fillStyle = XV.rgba(c, 0.35); g.fillRect(N * 0.1, N * 0.1, N * 0.8, N * 0.8); g.fillStyle = XV.rgba(XV.hot(c, 0.5), 1); g.fillRect(N * 0.3, N * 0.3, N * 0.4, N * 0.4); });
    const TV = [], TE = [];
    for (let i = 0; i < 16; i++) TV.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
    for (let i = 0; i < 16; i++) for (let b = 0; b < 4; b++) { const j = i ^ (1 << b); if (j > i) TE.push([i, j, b === 3]); }
    function tesseract(ctx, I, h, pass) {
      if (pass !== 'back' && pass !== 'front') return;
      const front = pass === 'front', t = I.st.tt === undefined ? I.t : I.st.tt, c0 = K.chest(h, 0, 0), c = [c0[0], c0[1], c0[2] + 5.5], sz = 1.1;
      const a1 = t * 0.42, a2 = t * 0.27, yw = t * 0.11, c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(a2), s2 = Math.sin(a2), cy = Math.cos(yw), sy = Math.sin(yw);
      const P = TV.map(([x, y, z, w]) => {
        const X0 = x * c1 - w * s1, W0 = x * s1 + w * c1, Z0 = z * c2 - W0 * s2, W = z * s2 + W0 * c2, k = 1.9 / (2.9 - W);
        const X = X0 * k, Y = y * k, Z = Z0 * k, wx = c[0] + (X * cy - Y * sy) * sz, wy = c[1] + (X * sy + Y * cy) * sz, wz = c[2] + Z * sz;
        return [wx, BY(wy, wz), wy];
      });
      ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (const red of [false, true]) {
        for (const [lw, al] of [[0.22, 0.2], [0.055, 0.95]]) {
          ctx.strokeStyle = A.rgb(red ? PRED : '#ffffff', al); ctx.lineWidth = lw; ctx.beginPath();
          for (const [i, j, r] of TE) { if (r !== red) continue; const p = P[i], q = P[j]; if ((p[2] + q[2]) / 2 >= h.y !== front) continue; ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
          ctx.stroke();
        }
      }
      for (const p of P) if (p[2] >= h.y === front) K.glow(ctx, '#ffffff', p[0], p[1], 0.18, 0.7);
    }
    // a small cube, turning on its own, drawn as edges
    const CV = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], CE = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    function smallCube(ctx, p, i, I) {
      const t = I.t * (0.7 + i * 0.13) + i * 2, ca = Math.cos(t), sa = Math.sin(t), cb = Math.cos(t * 0.7), sb = Math.sin(t * 0.7), s = 0.55;
      const Q = CV.map(([x, y, z]) => { const X = x * ca - y * sa, Y = x * sa + y * ca, Z = z * cb - Y * sb, Y2 = z * sb + Y * cb; return [p[0] + X * s, BY(p[1] + Y2 * s, p[2] + Z * s)]; });
      ctx.globalCompositeOperation = 'lighter';
      for (const [lw, col, al] of [[0.22, i % 2 ? PRED : '#ffffff', 0.18], [0.05, '#ffffff', 0.95]]) {
        ctx.strokeStyle = A.rgb(col, al); ctx.lineWidth = lw; ctx.beginPath();
        for (const [a, b] of CE) { ctx.moveTo(Q[a][0], Q[a][1]); ctx.lineTo(Q[b][0], Q[b][1]); }
        ctx.stroke();
      }
    }
    const PXC = (I, h) => K.chest(h, 0, 0.6);
    const gyro = (k) => (I) => { const t = I.t * 0.35 * k; return XV.plane([Math.sin(t) * 0.8, Math.cos(t) * 0.55, 1]); };
    const pxVfx = () => [
      { kind: 'draw', draw: tesseract },
      // two rings turning on axes that won't hold still
      { kind: 'band', at: PXC, axis: gyro(1), r: 6.2, width: 0.05, glow: 4, color: '#ffffff', alpha: 0.32 },
      { kind: 'band', at: PXC, axis: gyro(-1.3), r: 6.9, width: 0.04, glow: 5, color: PRED, alpha: 0.38 },
      // everything flying back into you, brightening as it comes, as if time ran the wrong way
      { local: 1, at: PXC, shape: { k: 'shell', r: 10, r0: 7, fz: 0.8 }, rate: 12, life: [1.2, 1.8], speed: [4, 7], dir: 'in', attract: { to: PXC, k: 5, kill: 3 }, tex: 'streak', stretch: 0.12, maxLen: 2, size: [0.04, 0.06, 0.07], alpha: [0, 0.25, 0.5], color: ['#ffffff', '#ffd0dc', PRED] },
      // tiles of the floor coming loose and drifting up, turning over
      { local: 1, add: 0, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 10, r0: 7.5, h: 1 }, rate: 0.9, prewarm: 6, life: [5, 8], speed: [0.4, 0.8], dir: 'up', orbit: 0.12, tex: 'checker', size: [0.3, 0.38, 0.32], sj: [0.8, 1.2], alpha: [0, 0.8, 0.8, 0], pick: [PRED, '#ffffff'], rot: [0, TAU], spin: [-0.7, 0.7] },
      // impossible cubes in orbit
      { kind: 'orbit', at: PXC, n: 2, r: [6.4, 7.2], tilts: [0.5, -0.4], yaws: [0, 3.2], speed: 0.45, speeds: [1, -0.85], bob: 0.4, draw: smallCube, trail: { time: 0.6, width: [0.07, 0], color: ['#ffffff', PRED], alpha: [0.45, 0] } },
      // stray pixels of the world that won't stay put
      { local: 1, at: PXC, shape: { k: 'sphere', r: 7 }, rate: 7, life: [0.12, 0.3], tex: 'pixel', size: 0.1, alpha: [1, 1], pick: ['#ffffff', PRED, '#ffffff'] },
      // a faint mist behind you, so all of it hangs at a depth
      { local: 1, lo: 1, side: -1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', even: 1, r: 8, r0: 4, h: 9, fy: 0.6 }, rate: 1.6, prewarm: 8, life: [6, 8], orbit: 0.08, tex: 'nebula', size: [2.4, 3.4, 3.8], alpha: [0, 0.1, 0.07, 0], pick: ['#ffc8d8', '#d8c8ff'] },
      // on the floor: ripples that close in instead of spreading
      { kind: 'ring', ground: 1, every: [1.6, 2.2], life: 2.2, r: [9, 1.6], alpha: [0, 0.45, 0.7], width: [0.06, 0.1, 0.16], color: [PRED, '#ffffff'] },
    ];
    SIG.paradox = {
      plateZ: 23,
      view: { k: 0.4, y: -8.4 },
      vfx: pxVfx,
      reach: { rx: 12, up: 16, dn: 9 },
      init(I, st) {
        st.tt = 0; st.rew = 0; st.next = 5; st.rain = 0; st.cub = 0; st.rot = 0; st.grot = 0;
        st.wt = 0; st.waves = []; st.base = 0; st.wnext = 0.6; st.uw = []; st.ubase = 0;
        st.sp = 0; st.spT = 6; st.spPh = 'idle'; st.flash = 0;
        st.shards = []; st.rip = []; st.ripT = 0;
        st.nk = [0, 1, 2].map((i) => ({ a0: (i / 3) * TAU + 0.4, z: 5 + i * 2.2, s: 1.3 }));
        for (let i = 0; i < 9; i++) {
          const n = 3 + (Math.random() < 0.5 ? 1 : 0), sz = A.rnd(0.45, 0.95), pts = [];
          for (let k = 0; k < n; k++) { const a = (k / n) * TAU + A.rnd(-0.4, 0.4), r = sz * A.rnd(0.55, 1); pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
          st.shards.push({ a0: (i / 9) * TAU + A.rnd(-0.2, 0.2), r: A.rnd(2.6, 4.6), z: A.rnd(1.0, 8.0), sp: (i % 2 ? 1 : -1) * A.rnd(0.2, 0.4), spin: A.rnd(-0.9, 0.9), r0: Math.random() * TAU, pts, sz, red: i % 3 === 0 });
        }
      },
      tint() { return { c: [18, 18, 22], k: 0.92, e: 0 }; },
      light() { return { r: 12, c: '#ffffff', f: 0.8 }; },
      update(I, dt, h) {
        const st = I.st;
        // the triangle keeps up with you, a beat late
        const c = K.chest(h, 0, 0);
        if (st.ox === undefined) { st.ox = c[0]; st.oy = c[1]; st.oz = c[2]; }
        const e = Math.min(1, dt * 5); st.ox += (c[0] - st.ox) * e; st.oy += (c[1] - st.oy) * e; st.oz += (c[2] - st.oz) * e;
        // time runs, then stutters backwards (and you spin back with it)
        st.next -= dt;
        if (st.next <= 0 && st.rew <= 0) { st.rew = 0.7; st.next = 5 + Math.random() * 3; I.glitchAmt = 0.6; }
        if (st.rew > 0) { st.rew -= dt; st.tt -= dt * 2.2; I.glitchAmt = Math.max(I.glitchAmt, 0.25); }
        else st.tt += dt;
        st.rot = st.tt * 0.16; st.grot = Math.sin(st.tt * 0.13) * 0.18;
        // waves through the hollow behind you, and through the patch at your feet
        st.wt += dt; st.wnext -= dt;
        if (st.wnext <= 0) { st.waves.push({ x: h.x, y: h.y, t: st.wt }); st.uw.push(st.wt); st.wnext = 2.6; }
        while (st.waves.length && (st.wt - st.waves[0].t) * WSP > GR * 2.6) { st.waves.shift(); st.base++; }
        while (st.uw.length && (st.wt - st.uw[0]) * WSP * 0.7 > 4.2 * 2.4) { st.uw.shift(); st.ubase++; }
        // the triangle comes apart, hangs there, impossible, then snaps back together
        st.spT -= dt;
        if (st.spPh === 'idle' && st.spT <= 0) { st.spPh = 'open'; st.spT = 0.9; }
        else if (st.spPh === 'open') { st.sp = K.ease(1 - st.spT / 0.9); if (st.spT <= 0) { st.spPh = 'hold'; st.spT = 1.3; } }
        else if (st.spPh === 'hold') { st.sp = 1; if (st.spT <= 0) { st.spPh = 'snap'; st.spT = 0.18; } }
        else if (st.spPh === 'snap') { st.sp = Math.max(0, st.spT / 0.18); if (st.spT <= 0) { st.sp = 0; st.spPh = 'idle'; st.spT = 8 + Math.random() * 3; st.flash = 1; I.glitchAmt = Math.max(I.glitchAmt, 0.8); } }
        st.flash = Math.max(0, st.flash - dt * 2.2);
        // rain that falls up round you, and impossible cubes rising
        st.rain += dt * 22 * I.q;
        while (st.rain > 1) {
          st.rain -= 1;
          const a = Math.random() * TAU, r = 0.8 + Math.sqrt(Math.random()) * 4.5;
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, z: h.z + 0.05, vz: A.rnd(5, 9), life: 1.6, sz: 0.05, draw: upRainDraw, col: (() => { const r = Math.random(); return r < 0.2 ? '#ff3a6a' : r < 0.6 ? '#0a0a0e' : '#ffffff'; })() });
        }
        st.ripT += dt * 5 * I.q;
        while (st.ripT > 1) { st.ripT -= 1; const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 5; st.rip.push({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, age: 0, red: Math.random() < 0.2 }); }
        for (const r of st.rip) r.age += dt;
        st.rip = st.rip.filter((r) => r.age < 1.1);
        st.cub += dt * 3.5 * I.q;
        while (st.cub > 1) {
          st.cub -= 1;
          const a = Math.random() * TAU, r = 1.2 + Math.random() * 3.5;
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, z: h.z + 0.3, vz: A.rnd(1.2, 2.4), life: A.rnd(2.4, 3.6), sz: A.rnd(0.16, 0.3), k: (Math.random() * 3) | 0, draw: cubeDraw });
        }
      },
      // when time stutters back you spin back with it; when the triangle breaks you throw your arms out
      pose(I) {
        const st = I.st, cur = (I.mant && I.mant.cur) || {};
        const rw = st.rew > 0 ? 1 - st.rew / 0.7 : 0, br = st.sp;
        if (!rw && !br) return null;
        return { spin: (cur.spin || 0) - K.ease(rw) * TAU, armLside: (cur.armLside || 0.35) + 0.9 * br, armRside: (cur.armRside || -0.35) - 0.9 * br, legLside: (cur.legLside || 0.05) + 0.25 * br, legRside: (cur.legRside || -0.05) - 0.25 * br };
      },
      ground(ctx, I, h) {
        // a small patch of the same cubes under you: all that is left on the floor
        const st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.beginPath(); ctx.arc(0, 0, 2.3, 0, TAU); ctx.clip();
        cubes(ctx, st, h);
        ctx.restore();
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        K.add(ctx); ctx.strokeStyle = 'rgba(255,58,106,0.6)'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.arc(0, 0, 2.3, 0, TAU); ctx.stroke(); K.norm(ctx);
        ctx.restore();
      },
      back(ctx, I, h) {
        standing(ctx, I, h);
        thread(ctx, I, h);
        // you, inverted: a black figure with a white edge, like a photograph's negative
        if (h.faces) { K.add(ctx); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; ctx.save(); ctx.translate(Math.cos(a) * 0.1, Math.sin(a) * 0.1); ctx.globalAlpha = 0.55; A.R.drawSilhouette(ctx, h.faces, '#ffffff'); ctx.restore(); } ctx.globalAlpha = 1; K.norm(ctx); }
        necker(ctx, I, h, false);
        shards(ctx, I, h, false);
      },
      front(ctx, I, h) {
        necker(ctx, I, h, true);
        shards(ctx, I, h, true);
        clock(ctx, I, h);
      },
    };
    function upRainDraw(ctx, p, bx, by, a) {
      const dark = p.col === '#0a0a0e';
      ctx.strokeStyle = dark ? 'rgba(255,255,255,' + a * 0.35 + ')' : 'rgba(6,6,10,' + a * 0.45 + ')'; ctx.lineWidth = 0.17;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + 1); ctx.stroke();
      ctx.strokeStyle = A.rgb(p.col, a); ctx.lineWidth = 0.085;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + 1); ctx.stroke();
    }
  }

  // =====================================================================
  // ETERNITY — you stand inside an hourglass of light. When its sand runs out, time
  // stops: the world goes grey and every grain hangs where it was. Then you raise your hands and
  // time runs back: the sand rises up into the glass again, and colour returns in a wave. Walk, and the sand runs faster.
  // =====================================================================
  {
    const ZN = 7.2, HZ = 7.2, NV = ZN * C, CAP = 2.9; // neck height and half height of the glass (world units)
    const rho = (s) => 0.24 + 2.35 * (1 - Math.pow(1 - Math.min(1, s), 2.3)) * (1 - 0.16 * Math.pow(Math.min(1, s), 6));
    const RUN = 14, FREEZE = 1.6, FLIP = 1.4, WAVE = 30, GREY_R = 17;
    const IRI = ['#d8fcff', '#3ae8ff', '#ff7ae0', '#9a7aff'];
    const iri = (u) => { const k = (((u % 1) + 1) % 1) * 4, i = Math.floor(k); return A.mix(IRI[i], IRI[(i + 1) % 4], k - i); };
    const iriN = (u) => IRI[Math.floor((((u % 1) + 1) % 1) * 4)];
    const feet = (h) => BY(h.y, h.z);
    // ---- particle layers, all in opal pastels: sand pouring down inside the upper bulb, grains
    // bouncing off the heap at your feet, opal dust drifting round the glass, glints running over
    // the glass and the gold, thin ribbons of light circling the neck, and when time runs back the
    // sand rising through the air into the glass and a ring of colour going out across the sky.
    // While time is stopped nothing new is born, so the air goes still.
    const OPAL = ['#ffe8f4', '#d8f4ff', '#fff4d8', '#e8dcff', '#d8fff0', '#ffffff'];
    const NECK = (I, h) => [h.x, h.y, h.z + ZN];
    const running = (I) => (I.st.ph === 'run' ? 1 : 0), flowing = (I) => (I.st.flowing ? 1 : 0);
    const inTop = () => { const v = Math.random() * HZ * 0.9 + 0.3, a = Math.random() * TAU, r = Math.sqrt(Math.random()) * RAD(v) * 0.85; return [[Math.cos(a) * r, Math.sin(a) * r, ZN + v], null]; };
    const onGlass = () => { const v = (Math.random() * 2 - 1) * HZ * 0.95, a = Math.random() * TAU, r = RAD(v); return [[Math.cos(a) * r, Math.sin(a) * r, ZN + v], [Math.cos(a), Math.sin(a), 0]]; };
    const etVfx = () => [
      { kind: 'glow', side: -1, at: NECK, r: 7, sy: 1.25, color: '#c8b8ff', alpha: 0.09 },
      { at: (I, h) => [h.x, h.y, h.z], shape: { k: 'fn', fn: inTop }, rate: 40, life: [0.5, 0.9], speed: [1, 2], dir: 'in', acc: [0, 0, -6], tex: 'dust', size: 0.07, alpha: [0, 1, 0.6], pick: OPAL, when: flowing },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.25 + (I.st.pile || 0) * 0.8], shape: { k: 'disk', r: 0.8 }, rate: 18, life: [0.4, 0.7], speed: [1.5, 3], dir: 'up', spread: 0.8, acc: [0, 0, -9], tex: 'dust', size: 0.07, alpha: [0, 1, 0], pick: OPAL, when: flowing },
      { local: 1, at: NECK, shape: { k: 'cyl', r: 5.5, r0: 2.4, h: 12 }, rate: 16, life: [2, 3.5], speed: [0.1, 0.3], dir: 'up', spread: 1, tex: 'spark', size: [0, 0.12, 0], alpha: [0, 1, 0], pick: OPAL, when: running },
      { at: (I, h) => [h.x, h.y, h.z], shape: { k: 'fn', fn: onGlass }, rate: 14, life: [0.3, 0.6], tex: 'glint', size: [0, 0.3, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#ffe8f8', '#d8f8ff'] },
      { at: NECK, shape: { k: 'ring', r: 4.4, r0: 4 }, rate: 22, life: [1, 1.6], speed: [2.4, 3], dir: 'tan', tex: 'streak', stretch: 0.25, maxLen: 1.4, size: [0.06, 0.05, 0], alpha: [0, 0.8, 0], pick: ['#ffd8f4', '#d8f4ff', '#e8dcff'], when: running },
      { at: (I, h) => [h.x, h.y, h.z + 0.6], shape: { k: 'disk', r: 2.2 }, rate: 70, life: [0.6, 1], speed: [5, 7], dir: (I, h, off) => { const x = -off[0] * 0.18, y = -off[1] * 0.18, l = Math.hypot(x, y, 1); return [x / l, y / l, 1 / l]; }, tex: 'dust', size: 0.08, alpha: [0, 1, 0.4], pick: OPAL, when: (I) => (I.st.ph === 'flip' ? 1 : 0) },
      { kind: 'ring', at: NECK, axis: () => A.FX.V.plane([0, C, S]), fire: (I) => { const b = I.st.ph === 'flip' ? 1 : 0, f = b && !I.st._wv; I.st._wv = b; return f; }, life: 2, r: [1, 16], alpha: [0.6, 0.25, 0], width: [0.3, 0.1, 0.02], color: ['#ffe8f8', '#c8f0ff', '#c8b0ff'] },
    ];
    SIG.eternity = {
      vfx: etVfx,
      reach: { rx: 16, up: 24, dn: 10 },
      plateZ: 16.6,
      view: { k: 0.52, y: -4.6 },
      init(I, st) {
        st.ph = 'run'; st.pt = 0; st.sand = 0.85; st.gray = 0; st.wave = -1; st.flip = 0; st.flips = 0; st.lt = 0;
        st.heads = [0, 1, 2].map((i) => ({ u: (i / 3) * TAU, sp: 0.9 + i * 0.12 }));
        st.gr = []; st.mo = []; st.sp = 0; st.ms = 0; st.ticks = []; st.tk = 0;
      },
      tint() { return { c: [230, 250, 255], k: 0.25, e: 0.12 }; },
      light(I) { return { r: 11, c: I.st.gray > 0.5 ? '#ffffff' : '#9af8ff', f: 0.9 }; },
      // you reach up and turn the glass over yourself
      pose(I) {
        const st = I.st, cur = (I.mant && I.mant.cur) || {};
        const k = st.ph === 'flip' ? Math.sin(Math.PI * Math.min(1, st.pt / FLIP)) : st.ph === 'freeze' ? K.ease((st.pt - FREEZE + 0.5) / 0.5) * 0.6 : 0;
        if (k <= 0) return null;
        const mix = (n, v) => (cur[n] === undefined ? 0 : cur[n]) * (1 - k) + v * k;
        return { armL: mix('armL', 2.75), armR: mix('armR', 2.75), armLside: mix('armLside', 0.28), armRside: mix('armRside', -0.28), look: mix('look', 0.55) };
      },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12;
        st.pt += dt;
        const frozen = st.ph === 'freeze';
        const tdt = frozen ? 0 : dt * (mv ? 1.6 : 1); // the hourglass's own time
        st.lt += tdt;
        if (st.ph === 'run') {
          st.sand -= tdt / RUN;
          st.gray = Math.max(0, st.gray - dt * 2);
          if (st.sand <= 0) { st.sand = 0; st.ph = 'freeze'; st.pt = 0; }
        } else if (st.ph === 'freeze') {
          st.gray = Math.min(1, st.gray + dt * 2.4);
          if (st.pt > FREEZE) { st.ph = 'flip'; st.pt = 0; st.wave = 0; st.flips++; }
        } else if (st.ph === 'flip') {
          st.rw = (st.rw || 0) - dt * 4;
          st.flip = K.ease(st.pt / FLIP);
          if (st.pt > FLIP) { st.ph = 'run'; st.pt = 0; st.flip = 0; st.sand = 1; }
        }
        if (st.wave >= 0) { st.wave += dt; if (st.wave * WAVE > 60) { st.wave = -1; st.gray = 0; } }
        st.top = st.ph === 'flip' ? st.flip : st.sand;
        st.pile = st.ph === 'flip' ? 1 - st.flip : 1 - st.sand;
        st.flowing = st.ph === 'run' && st.sand > 0.005;
        // the figure-eight of sand around the neck
        for (const hd of st.heads) hd.u += tdt * 0.55 * hd.sp;
        // every second that runs out ripples away across the ground
        if (st.ph === 'run') { st.tk += tdt; if (st.tk >= 1) { st.tk -= 1; st.ticks.push({ t: 0, u: st.lt * 0.1 }); } }
        for (const k of st.ticks) k.t += tdt;
        st.ticks = st.ticks.filter((k) => k.t < 2.2);
        // grains bouncing off the wearer's shoulders while the sand runs
        st.sp += tdt * (st.flowing ? (mv ? 26 : 16) : 0) * I.q;
        while (st.sp > 1) {
          st.sp -= 1;
          const s = Math.random() < 0.5 ? -1 : 1;
          st.gr.push({ x: h.x + s * A.rnd(0.15, 0.7), y: h.y + A.rnd(-0.3, 0.3), z: h.z + A.rnd(3.2, 4.3), vx: s * A.rnd(0.4, 1.4), vy: A.rnd(-0.5, 0.7), vz: A.rnd(-0.2, 1.1), age: 0, life: A.rnd(0.9, 1.5), u: Math.random() });
        }
        // and the light dust of it, always rising around you
        st.ms += dt * (h.preview ? 10 : 14) * I.q * (frozen ? 0 : 1);
        while (st.ms > 1) {
          st.ms -= 1;
          const a = Math.random() * TAU, r = 1.2 + Math.random() * 4.6;
          st.mo.push({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.8, z: h.z + Math.random() * 1.5, vz: A.rnd(0.5, 1.4), age: 0, life: A.rnd(2.5, 4), u: Math.random(), w: Math.random() * TAU });
        }
        for (const g of st.gr) {
          if (!tdt) continue;
          g.age += tdt; g.vz -= 9 * tdt; g.x += g.vx * tdt; g.y += g.vy * tdt; g.z += g.vz * tdt;
          if (g.z < h.z + 0.1) { g.z = h.z + 0.1; g.vz *= -0.25; g.vx *= 0.5; g.vy *= 0.5; }
        }
        for (const m of st.mo) { if (!tdt) continue; m.age += dt; m.z += m.vz * dt; m.x += Math.sin(m.age * 1.7 + m.w) * dt * 0.3; }
        st.gr = st.gr.filter((g) => g.age < g.life); st.mo = st.mo.filter((m) => m.age < m.life);
        if (st.gr.length > 220) st.gr.splice(0, st.gr.length - 220);
      },
      ground(ctx, I, h) {
        const st = I.st, t = st.lt;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        K.add(ctx);
        K.glow(ctx, '#7af8ff', 0, 0, 6.5, 0.26);
        for (const k of st.ticks) {
          const f = k.t / 2.2;
          ctx.strokeStyle = A.rgb(iri(k.u), 0.5 * (1 - f) * (1 - f)); ctx.lineWidth = 0.14 * (1 - f) + 0.03;
          ctx.beginPath(); ctx.arc(0, 0, 3 + f * 6.5, 0, TAU); ctx.stroke();
        }
        // the sand of every hour that has run, rippled across the ground
        for (let i = 0; i < 6; i++) {
          const r0 = 3.2 + i * 0.72, a = 0.34 * (1 - i / 7) * (0.6 + 0.4 * st.pile);
          ctx.strokeStyle = A.rgb(iri(i * 0.17 + t * 0.05), a); ctx.lineWidth = 0.09 - i * 0.008;
          ctx.beginPath();
          for (let k = 0; k <= 96; k++) { const th = (k / 96) * TAU, r = r0 + 0.14 * Math.sin(th * 7 + i * 1.3 + t * 0.4) + 0.08 * Math.sin(th * 13 - t * 0.3); k ? ctx.lineTo(Math.cos(th) * r, Math.sin(th) * r) : ctx.moveTo(Math.cos(th) * r, Math.sin(th) * r); }
          ctx.closePath(); ctx.stroke();
        }
        K.norm(ctx);
        ctx.restore();
        drawFrame(ctx, I, h, 'solid');
        clocks(ctx, I, h, false);
      },
      back(ctx, I, h) {
        const ny = feet(h) - NV, t = I.st.lt;
        K.add(ctx);
        K.glow(ctx, '#3ae8ff', h.x, ny, 6.2, 0.13);
        K.glow(ctx, '#ff7ae0', h.x + Math.sin(t * 0.7) * 0.8, ny - 2.2, 4, 0.1);
        K.glow(ctx, '#9a7aff', h.x - Math.sin(t * 0.7) * 0.8, ny + 2.2, 4, 0.1);
        K.norm(ctx);
        drawFrame(ctx, I, h, 'back'); drawLem(ctx, I, h, false);
      },
      front(ctx, I, h) { drawFrame(ctx, I, h, 'front'); clocks(ctx, I, h, true); drawLem(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st, t = st.lt, ny = feet(h) - NV;
        // ---------- time stops: the world goes grey, except where colour has come back ----------
        if (st.gray > 0.01) {
          const m = ctx.getTransform(), k = m.a, cv = ctx.canvas;
          const cx = m.a * h.x + m.c * feet(h) + m.e, cy = m.b * h.x + m.d * feet(h) + m.f;
          // stopped time is a field round you (soft-edged), not a filter over the screen
          const rG = GREY_R * k, soft = (c) => { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rG); g.addColorStop(0, A.rgb(c, 1)); g.addColorStop(0.68, A.rgb(c, 1)); g.addColorStop(1, A.rgb(c, 0)); return g; };
          ctx.save(); ctx.setTransform(1, 0, 0, 1, cx, cy); ctx.scale(1, S);
          ctx.beginPath(); ctx.arc(0, 0, rG, 0, TAU);
          if (st.wave >= 0) ctx.arc(0, 0, Math.min(rG, st.wave * WAVE * k), 0, TAU);
          ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = st.gray; ctx.fillStyle = soft('#808080');
          ctx.fill('evenodd');
          ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = st.gray * 0.35; ctx.fillStyle = soft('#c8d8e8');
          ctx.fill('evenodd');
          ctx.restore();
          // the edge of stopped time, on the ground
          ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx);
          for (let i = 0; i < 3; i++) { ctx.strokeStyle = A.rgb(IRI[i + 1], 0.3 * st.gray); ctx.lineWidth = 0.22 - i * 0.05; ctx.beginPath(); ctx.arc(0, 0, GREY_R * 0.78 + i * 0.35, 0, TAU); ctx.stroke(); }
          K.norm(ctx); ctx.restore();
        }
        K.add(ctx);
        // the wave of colour coming back
        if (st.wave >= 0) {
          const rw = st.wave * WAVE, fa = Math.max(0, 1 - st.wave * WAVE / 60);
          ctx.save(); K.ground(ctx, h.x, h.y, h.z);
          for (let i = 0; i < 4; i++) {
            ctx.strokeStyle = A.rgb(IRI[i], 0.55 * fa); ctx.lineWidth = 0.5 - i * 0.08;
            ctx.beginPath(); ctx.arc(0, 0, Math.max(0.1, rw - i * 0.45), 0, TAU); ctx.stroke();
          }
          ctx.restore();
          if (st.wave < 0.5) K.glow(ctx, '#ffe8f8', h.x, ny, 5 * (1 - st.wave * 2), 0.4 * (1 - st.wave * 2));
        }
        // light at the neck, and the thread of sand falling onto the wearer's head
        K.glow(ctx, '#cafcff', h.x, ny, 1.3, 0.3 + 0.1 * Math.sin(I.t * 3));
        const hy = BY(h.y, h.z + 4.35);
        if (st.flowing || st.ph === 'freeze') {
          const fz = st.ph === 'freeze';
          if (!fz) {
            const g = ctx.createLinearGradient(0, ny, 0, hy);
            g.addColorStop(0, 'rgba(240,255,255,0.95)'); g.addColorStop(1, 'rgba(255,208,248,0.85)');
            ctx.strokeStyle = g; ctx.lineWidth = 0.1;
            ctx.beginPath(); ctx.moveTo(h.x, ny); ctx.lineTo(h.x, hy); ctx.stroke();
            ctx.strokeStyle = 'rgba(154,248,255,0.25)'; ctx.lineWidth = 0.35;
            ctx.beginPath(); ctx.moveTo(h.x, ny); ctx.lineTo(h.x, hy); ctx.stroke();
            K.glow(ctx, '#9af8ff', h.x, hy, 0.5, 0.45);
          }
          // grains along the thread: moving, or held still in the air
          for (let i = 0; i < 16; i++) {
            const f = ((i / 16 + (fz ? 0 : t * 1.4)) % 1), y = A.lerp(ny, hy, f);
            ctx.fillStyle = A.rgb(iri(i * 0.13), fz ? 1 : 0.8);
            ctx.fillRect(h.x - 0.05 + Math.sin(i * 7.1) * 0.04, y - 0.05, 0.1, 0.1);
            if (fz) K.glow(ctx, iriN(i * 0.13), h.x, y, 0.3, 0.6);
          }
        }
        if (st.ph === 'flip') {
          // time running back: a stream of sand rising off you, up through the neck
          const g = ctx.createLinearGradient(0, hy, 0, ny);
          g.addColorStop(0, 'rgba(255,208,248,0.4)'); g.addColorStop(1, 'rgba(240,255,255,0.95)');
          ctx.strokeStyle = g; ctx.lineWidth = 0.14; ctx.beginPath(); ctx.moveTo(h.x, hy); ctx.lineTo(h.x, ny); ctx.stroke();
          for (let i = 0; i < 22; i++) {
            const f = (i / 22 + t * 1.8) % 1, y = A.lerp(hy, ny, f), sw = Math.sin(i * 2.7 + t * 3) * 0.5 * (1 - f);
            ctx.fillStyle = A.rgb(iri(i * 0.13), 0.9); ctx.fillRect(h.x + sw - 0.05, y - 0.05, 0.1, 0.1);
          }
          K.glow(ctx, '#cafcff', h.x, ny, 1.2, 0.6);
        }
        // grains spilled off the shoulders, and the dust rising
        for (const g of st.gr) {
          const a = Math.min(1, (g.life - g.age) * 3), x = g.x, y = BY(g.y, g.z);
          ctx.fillStyle = A.rgb(iri(g.u), a);
          ctx.fillRect(x - 0.045, y - 0.045, 0.09, 0.09);
          if (st.ph === 'freeze') K.glow(ctx, iriN(g.u), x, y, 0.28, 0.5 * a);
        }
        for (const mo of st.mo) {
          const k = mo.age / mo.life, a = Math.sin(k * Math.PI) * (0.6 + 0.4 * Math.sin(I.t * 4 + mo.w * 5));
          const x = mo.x, y = BY(mo.y, mo.z);
          K.glow(ctx, iriN(mo.u), x, y, 0.3, 0.55 * a);
          ctx.fillStyle = A.rgb('#ffffff', 0.9 * a); ctx.fillRect(x - 0.035, y - 0.035, 0.07, 0.07);
        }
        // while time is stopped, the figure-eight hangs in colour over the grey world
        if (st.gray > 0.05) { drawLem(ctx, I, h, false, st.gray); drawLem(ctx, I, h, true, st.gray); }
        K.norm(ctx);
      },
    };
    // ---- the hourglass is a real thing in 3D: glass rings, sand with a surface, a gold frame,
    // and when it turns over it really turns, tipping over your head, not flipping like a card ----
    const RAD = (v) => rho(Math.abs(v) / HZ) * 0.9;
    function basis(I, h) { const N = [h.x, h.y, h.z + ZN]; return (x, y, v) => [N[0] + x, N[1] + y, N[2] + v]; }
    const ring = (W, r, v, n = 32) => { const o = []; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU; o.push(W(Math.cos(a) * r, Math.sin(a) * r, v)); } return o; };
    const poly = (ctx, P) => { ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], BY(p[1], p[2])) : ctx.moveTo(p[0], BY(p[1], p[2])))); ctx.closePath(); };
    function cap(ctx, W, v0, v1, t) {
      const r0 = ring(W, CAP, v0, 28), r1 = ring(W, CAP, v1, 28);
      const ax = [W(0, 0, v1), W(0, 0, v0)], up = (ax[0][1] - ax[1][1]) * C + (ax[0][2] - ax[1][2]) * S;
      const [hid, vis] = up > 0 ? [r0, r1] : [r1, r0];
      ctx.fillStyle = '#6a5636'; poly(ctx, hid); ctx.fill();
      const cc = W(0, 0, (v0 + v1) / 2);
      for (let i = 0; i < 28; i++) {
        const a = r0[i], b = r0[i + 1], c2 = r1[i + 1], e = r1[i];
        const nx = (a[0] + b[0]) / 2 - cc[0], ny = (a[1] + b[1]) / 2 - cc[1], nz = (a[2] + b[2]) / 2 - cc[2];
        if (ny * C + nz * S <= 0) continue;
        const L = 0.55 + 0.45 * Math.max(0, (nx * -0.5 + ny * 0.4 + nz * 0.6) / CAP);
        ctx.fillStyle = 'rgb(' + ((232 * L) | 0) + ',' + ((204 * L) | 0) + ',' + ((150 * L) | 0) + ')';
        ctx.beginPath(); for (const p of [a, b, c2, e]) ctx.lineTo(p[0], BY(p[1], p[2])); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.02; ctx.stroke();
      }
      ctx.fillStyle = '#f0e6d0'; poly(ctx, vis); ctx.fill();
      ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 0.06; poly(ctx, ring(W, CAP * 0.78, vis === r1 ? v1 : v0, 28)); ctx.stroke();
      K.add(ctx); ctx.strokeStyle = A.rgb(iri(t * 0.12), 0.75); ctx.lineWidth = 0.08; poly(ctx, vis); ctx.stroke(); K.norm(ctx);
    }
    const RINGS = [0.35, 1.0, 1.9, 2.9, 3.9, 4.9, 5.8, 6.6].flatMap((v) => [v, -v]);
    // three gold clock rings turn round you at different angles, like a gyroscope; each has its
    // twelve hours marked and a bright hand running round it. When time stops, they stop too.
    const CLK = [{ r: 5.0, b: 0.32, w: 0.16, h: 0.9 }, { r: 5.9, b: 1.05, w: -0.11, h: -0.6 }];
    // the solid gold of the hourglass (pillars and clock rings), cut into small pieces and sorted by
    // how near each piece is, so wherever a ring crosses a ring or a pillar the nearer one is on top
    const ringBasis = (h, st, i) => {
      const R = CLK[i], t = st.lt, al = t * R.w + i * 2.1 + (st.rw || 0) * (i ? -0.5 : 0.5), be = R.b + 0.15 * Math.sin(t * 0.3 + i);
      const e1 = [Math.cos(al), Math.sin(al), 0], e2 = [-Math.sin(al) * Math.cos(be), Math.cos(al) * Math.cos(be), Math.sin(be)], c0 = [h.x, h.y, h.z + 5.6];
      return { e1, e2, P: (th, r) => { const c = Math.cos(th) * r, s2 = Math.sin(th) * r; return [c0[0] + c * e1[0] + s2 * e2[0], c0[1] + c * e1[1] + s2 * e2[1], c0[2] + c * e1[2] + s2 * e2[2]]; } };
    };
    const BW = 0.8;
    function solidItems(I, h) {
      const st = I.st, t = st.lt, out = [], rot = t * 0.12, zb = h.z + ZN - HZ;
      for (let i = 0; i < 3; i++) {
        const a = rot + (i / 3) * TAU, x = h.x + Math.cos(a) * CAP * 0.84, y = h.y + Math.sin(a) * CAP * 0.84;
        for (let k = 0; k < 10; k++) { const z0 = zb + (k / 10) * 2 * HZ, z1 = zb + ((k + 1) / 10) * 2 * HZ; out.push({ k: 0, x, y, z0, z1, d: y * C + ((z0 + z1) / 2) * S, f: y >= h.y, i, bead: k > 0 }); }
      }
      for (let i = 0; i < CLK.length; i++) {
        const R = CLK[i], B = ringBasis(h, st, i), e1 = B.e1, e2 = B.e2;
        const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
        const L = 0.8 + 0.2 * Math.abs(n[1] * C + n[2] * S), fill = 'rgb(' + ((255 * L) | 0) + ',' + ((222 * L) | 0) + ',' + ((140 * L) | 0) + ')';
        for (let q = 0; q < 48; q++) {
          const t0 = (q / 48) * TAU, t1 = ((q + 1) / 48) * TAU, a = B.P(t0, R.r), b = B.P(t1, R.r), c = B.P(t1, R.r - BW), d = B.P(t0, R.r - BW);
          const my = (a[1] + b[1] + c[1] + d[1]) / 4, mz = (a[2] + b[2] + c[2] + d[2]) / 4;
          out.push({ k: 1, p: [a, b, c, d], fill, d: my * C + mz * S, f: my >= h.y, hr: q % 4 === 0 ? q / 4 : -1, th: t0, B, R });
        }
      }
      return out.sort((p, q) => p.d - q.d);
    }
    function solids(ctx, I, h, front) {
      const st = I.st, t = st.lt;
      if (!front || st.soT !== I.t) { st.so = solidItems(I, h); st.soT = I.t; }
      const sp = (q) => [q[0], BY(q[1], q[2])];
      for (const o of st.so) {
        if (o.f !== front) continue;
        if (o.k === 0) {
          const y0 = BY(o.y, o.z0), y1 = BY(o.y, o.z1);
          ctx.strokeStyle = '#6a5636'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(o.x, y0); ctx.lineTo(o.x, y1 - 0.02); ctx.stroke();
          ctx.strokeStyle = '#e8d4a4'; ctx.lineWidth = 0.18; ctx.beginPath(); ctx.moveTo(o.x, y0); ctx.lineTo(o.x, y1 - 0.02); ctx.stroke();
          if (o.bead) { ctx.fillStyle = '#f4e6c4'; ctx.beginPath(); ctx.ellipse(o.x, y0, 0.2, 0.1, 0, 0, TAU); ctx.fill(); }
          K.add(ctx); ctx.strokeStyle = A.rgb(iri(t * 0.1 + o.i * 0.3), 0.8); ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(o.x, y0); ctx.lineTo(o.x, y1); ctx.stroke(); K.norm(ctx);
        } else {
          const [a, b, c, d] = o.p.map(sp);
          ctx.fillStyle = o.fill; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = o.fill; ctx.lineWidth = 0.02; ctx.stroke();
          ctx.lineWidth = 0.07; ctx.strokeStyle = '#fff8e0'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          ctx.lineWidth = 0.05; ctx.strokeStyle = '#9a7438'; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke();
          if (o.hr >= 0) {
            // an hour, cut into the gold
            const p0 = sp(o.B.P(o.th, o.R.r - 0.08)), p1 = sp(o.B.P(o.th, o.R.r - (o.hr % 3 ? 0.3 : 0.47)));
            ctx.strokeStyle = '#5a4018'; ctx.lineWidth = o.hr % 3 ? 0.06 : 0.12; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); ctx.lineCap = 'butt';
          }
        }
      }
    }
    // light on the rings: a shine along their edges and the bright hands running round them
    function clocks(ctx, I, h, front) {
      const st = I.st, t = st.lt;
      K.add(ctx);
      for (let i = 0; i < CLK.length; i++) {
        const R = CLK[i], B = ringBasis(h, st, i);
        if (front) {
          ctx.strokeStyle = A.rgb(iri(t * 0.1 + i * 0.4), 0.45); ctx.lineWidth = 0.3; ctx.beginPath(); let pen = false;
          for (let k = 0; k <= 64; k++) { const p = B.P((k / 64) * TAU, R.r); if (p[1] < h.y) { pen = false; continue; } const y = BY(p[1], p[2]); pen ? ctx.lineTo(p[0], y) : ctx.moveTo(p[0], y); pen = true; }
          ctx.stroke();
        }
        const hth = t * R.h * 2.2 + i + (st.rw || 0) * 1.6;
        for (let k = 0; k < 10; k++) {
          const p = B.P(hth - k * 0.07, R.r);
          if ((p[1] >= h.y) !== front) continue;
          K.glow(ctx, iriN(hth * 0.1 + i * 0.3), p[0], BY(p[1], p[2]), 0.55 - k * 0.04, (1 - k / 10) * 0.8);
        }
      }
      K.norm(ctx);
    }
    function drawFrame(ctx, I, h, pass) {
      const st = I.st, t = st.lt, W = basis(I, h), front = pass === 'front', solid = pass === 'solid' || front, fy = BY(h.y, h.z);
      // the caps, whichever side of you they are on now
      if (pass === 'solid') cap(ctx, W, -HZ, -HZ - 0.4, t);
      if (pass === 'solid') solids(ctx, I, h, false);
      if (pass === 'solid') {
        // sand left in the upper bulb, resting on the neck, with a lit surface on top
        if (st.top > 0.01) {
          const lv = st.top * 0.72 * HZ, N = W(0, 0, 0), rt = RAD(lv), top = BY(N[1], N[2] + lv);
          ctx.beginPath(); ctx.moveTo(N[0], BY(N[1], N[2]));
          for (let k = 0; k <= 16; k++) { const v = (k / 16) * lv; ctx.lineTo(N[0] + RAD(v), BY(N[1], N[2] + v)); }
          ctx.ellipse(N[0], top, rt, rt * S, 0, 0, Math.PI);
          for (let k = 16; k >= 0; k--) { const v = (k / 16) * lv; ctx.lineTo(N[0] - RAD(v), BY(N[1], N[2] + v)); }
          ctx.closePath();
          const g = ctx.createLinearGradient(0, BY(N[1], N[2]), 0, top);
          g.addColorStop(0, '#7ae0f0'); g.addColorStop(1, '#f0a0e8');
          ctx.fillStyle = g; ctx.fill();
          ctx.fillStyle = '#a8e8f4'; ctx.beginPath(); ctx.ellipse(N[0], top, rt, rt * S, 0, 0, TAU); ctx.fill();
          K.add(ctx); K.glow(ctx, '#9af8ff', N[0], top, rt * 1.1, 0.22); K.norm(ctx);
        }
      }
      if (pass === 'solid' && st.pile > 0.01) {
        // the sand that has run, heaped round your feet
        const pr = 0.8 + st.pile * 1.5, ph = 0.25 + st.pile * 0.8, top = fy - ph * C;
        const g = ctx.createLinearGradient(0, top, 0, fy + pr * S);
        g.addColorStop(0, '#f0fcff'); g.addColorStop(0.5, '#b8e4f0'); g.addColorStop(1, '#d8b0e0');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(h.x - pr, fy); ctx.quadraticCurveTo(h.x - pr * 0.4, top, h.x, top); ctx.quadraticCurveTo(h.x + pr * 0.4, top, h.x + pr, fy);
        ctx.ellipse(h.x, fy, pr, pr * S, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
        K.add(ctx); K.glow(ctx, '#ffd0f8', h.x, top, pr, 0.12); K.norm(ctx);
      }
      if (pass === 'solid') { cap(ctx, W, HZ, HZ + 0.4, t); return; }
      // the top cap was drawn with the ground (out of the bloom); keep the glass and the near
      // pillars from showing through it
      const c0 = ring(W, CAP, HZ, 28), c1 = ring(W, CAP, HZ + 0.4, 28), sil = c1.slice(14).concat(c0.slice(0, 15));
      ctx.save(); ctx.beginPath(); ctx.rect(h.x - 80, fy - 90, 160, 160);
      sil.forEach((p, i) => (i ? ctx.lineTo(p[0], BY(p[1], p[2])) : ctx.moveTo(p[0], BY(p[1], p[2])))); ctx.closePath(); ctx.clip('evenodd');
      // the glass: rings round it at every height, the far half behind you and the near half in front
      K.add(ctx);
      ctx.lineWidth = front ? 0.05 : 0.04;
      for (const v of RINGS) {
        const R = ring(W, RAD(v), v, 28);
        ctx.strokeStyle = A.rgb(iri(v * 0.05 + t * 0.08), front ? 0.4 : 0.26);
        ctx.beginPath(); let pen = false;
        for (const p of R) { if ((p[1] >= h.y) !== front) { pen = false; continue; } const y = BY(p[1], p[2]); pen ? ctx.lineTo(p[0], y) : ctx.moveTo(p[0], y); pen = true; }
        ctx.stroke();
      }
      if (front) {
        // its outline: the widest points of every ring, so it is right from any side and mid-turn
        const L = [], Rr = [];
        for (let k = -40; k <= 40; k++) {
          const v = (k / 40) * HZ, R = ring(W, RAD(v), v, 24);
          let lo = R[0], hi = R[0];
          for (const p of R) { if (p[0] < lo[0]) lo = p; if (p[0] > hi[0]) hi = p; }
          L.push([lo[0], BY(lo[1], lo[2])]); Rr.push([hi[0], BY(hi[1], hi[2])]);
        }
        const path = (P) => { ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); };
        ctx.strokeStyle = A.rgb(iri(t * 0.08), 0.4); ctx.lineWidth = 0.6; path(L); ctx.stroke(); path(Rr); ctx.stroke();
        ctx.strokeStyle = A.rgb(iri(t * 0.08 + 0.4), 0.5); ctx.lineWidth = 0.16; path(L); ctx.stroke(); path(Rr); ctx.stroke();
        // the glass itself: a faint body of light between its edges
        ctx.beginPath(); L.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); for (let i = Rr.length - 1; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]); ctx.closePath();
        ctx.fillStyle = A.rgb(iri(t * 0.05), 0.11); ctx.fill();
        K.norm(ctx);
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.035; path(L); ctx.stroke(); path(Rr); ctx.stroke();
        // neck collar
        const nk = ring(W, 0.42, 0, 20); ctx.fillStyle = '#c8a050'; poly(ctx, nk); ctx.fill();
        // the near pillars stand in front of the glass, and the top cap sits over all of them
        solids(ctx, I, h, true);
      }
      K.norm(ctx);
      ctx.restore();
    }
    function drawLem(ctx, I, h, front, over = 0) {
      // a figure-eight of sand flying round the neck: three bright heads, long tails
      const st = I.st, t = st.lt, ny = feet(h) - NV, R0 = 5.2, rr = t * 0.2;
      const pt = (u) => {
        const d = 1 + Math.sin(u) ** 2, lx = (R0 * Math.cos(u)) / d, ly = (R0 * Math.sin(u) * Math.cos(u)) / d;
        const rx = lx * Math.cos(rr) - ly * Math.sin(rr), ry = lx * Math.sin(rr) + ly * Math.cos(rr);
        return [h.x + rx, ny + ry * 0.45 + Math.sin(u * 2) * 0.35, ry];
      };
      K.add(ctx);
      // the path itself, faint
      ctx.lineWidth = 0.05;
      ctx.strokeStyle = A.rgb('#cafcff', over ? 0.25 * over : 0.12);
      ctx.beginPath(); let pen = false;
      for (let k = 0; k <= 120; k++) { const p = pt((k / 120) * TAU); if ((p[2] >= 0) !== front) { pen = false; continue; } pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true; }
      ctx.stroke();
      ctx.lineCap = 'round';
      for (const hd of st.heads) {
        const N = 44;
        let q = pt(hd.u);
        for (let j = 1; j <= N; j++) {
          const u = hd.u - j * 0.04, p = pt(u);
          const k = 1 - j / N;
          if ((p[2] >= 0) === front) {
            const c = iri(hd.u * 0.25 + j * 0.018);
            ctx.strokeStyle = A.rgb(c, (over || 0.75) * k * 0.35); ctx.lineWidth = 0.1 + 0.4 * k;
            ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
            ctx.strokeStyle = A.rgb(c, (over || 0.9) * k); ctx.lineWidth = 0.03 + 0.1 * k;
            ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
            if (j % 4 === 0) { ctx.fillStyle = A.rgb('#ffffff', 0.7 * k); ctx.fillRect(p[0] - 0.035 + Math.sin(j * 3.1) * 0.12, p[1] - 0.035 + Math.cos(j * 2.3) * 0.1, 0.07, 0.07); }
          }
          q = p;
        }
        const p = pt(hd.u);
        if ((p[2] >= 0) === front) {
          K.glow(ctx, iriN(hd.u * 0.25), p[0], p[1], 0.9, over || 0.7);
          ctx.fillStyle = A.rgb('#ffffff', over || 0.95); K.flare(ctx, p[0], p[1], 0.5, 0.14, t); ctx.fill();
        }
      }
      ctx.lineCap = 'butt';
      K.norm(ctx);
    }
  }
  // =====================================================================
  // EVENT HORIZON — a black hole hung behind its wearer like a gate
  // =====================================================================
  {
    const HZ = 7.4, HY = -3.6, RS = 2.7;
    const DISK = ['#fffbe8', '#fff0b0', '#ffd27a', '#ffb84a', '#ff8a2a', '#e8581a', '#b8360e', '#7a1e08'];
    // light from behind the hole is bent round it: rings of the world, twisted and magnified
    function lens(ctx, I, cx, cy) {
      const t = I.t, R1 = RS * 3.9, sn = K.snap(ctx, cx - R1, cy - R1, cx + R1, cy + R1);
      if (!sn) return;
      const m = sn.m, scx = m.a * cx + m.c * cy + m.e, scy = m.b * cx + m.d * cy + m.f, N = 6;
      for (let i = 0; i < N; i++) {
        const r0 = RS * (1 + (i / N) * 2.9), r1 = RS * (1 + ((i + 1) / N) * 2.9) + 0.02, q = (RS / ((r0 + r1) / 2)) ** 2;
        const tw = q * (1.25 + 0.3 * Math.sin(t * 0.5)), sc = 1 + 0.7 * q;
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, r1, 0, TAU); ctx.arc(cx, cy, r0, 0, TAU, true); ctx.clip();
        ctx.setTransform(1, 0, 0, 1, scx, scy); ctx.rotate(tw); ctx.scale(sc, sc);
        ctx.drawImage(sn.cv, 0, 0, sn.w, sn.h, sn.x - scx, sn.y - scy, sn.w, sn.h);
        ctx.restore();
      }
      // a thin bright Einstein ring where the bending is strongest
      K.add(ctx);
      ctx.strokeStyle = 'rgba(255,236,200,0.28)'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.arc(cx, cy, RS * 1.5, 0, TAU); ctx.stroke();
      K.norm(ctx);
    }
    // the layers that fill the space round it: a corona of plasma licking off the rim, a jet of
    // light thrown out of its pole, a thread of you drawn up into it, matter spiralling in from all
    // round you, starlight dragged into arcs, ripples falling inward, and a swirl on the floor
    const SU = [0, -S, C], DEPTH = [0, C, S], SCR = () => [[1, 0, 0], SU];
    const JD = [Math.sin(-0.1), -S * Math.cos(-0.1), C * Math.cos(-0.1)];
    const HW = (I, h) => [h.x, h.y + HY, h.z + HZ];
    const along = (P, d, k) => [P[0] + d[0] * k, P[1] + d[1] * k, P[2] + d[2] * k];
    const ehVfx = () => [
      // a warm field behind the whole thing, so it reads as one body of light
      { kind: 'glow', under: 1, side: -1, at: HW, r: 13, color: '#ff7a2a', alpha: 0.17 },
      // corona: hot tongues licking off the rim, deep red ones further out, smoke of plasma
      { at: HW, side: -1, shape: { k: 'ring', r: RS * 1.12, r0: RS * 1.02, axis: SCR }, rate: 50, life: [0.35, 0.7], speed: [1.3, 2.8], drag: 1.4, tex: 'tongue', stretch: 0.6, maxLen: 2.6, size: [0.2, 0.36, 0.14], sj: [0.7, 1.3], alpha: [0, 0.55, 0.3, 0], color: ['#ffd890', '#ff9a3a', '#d8501a'] },
      { at: HW, side: -1, shape: { k: 'ring', r: RS * 1.3, r0: RS * 1.05, axis: SCR }, rate: 36, life: [0.6, 1.2], speed: [1.6, 3.2], drag: 0.5, tex: 'tongue', stretch: 1.4, maxLen: 5, size: [0.34, 0.6, 0.24], sj: [0.7, 1.3], alpha: [0, 0.6, 0.35, 0], color: ['#ff9a3a', '#e0481a', '#801808'] },
      { local: 1, at: HW, side: -1, shape: { k: 'ring', r: RS * 1.7, r0: RS * 1.1, axis: SCR }, rate: 16, life: [1.4, 2.4], speed: [0.3, 0.8], spinAxis: DEPTH, orbit: 0.35, tex: 'wisp', size: [0.8, 1.5, 2.1], alpha: [0, 0.42, 0.24, 0], color: ['#ff9a40', '#c0401a', '#5a1008'], rot: [0, TAU], spin: [-0.4, 0.4] },
      // flashes on the photon ring
      { at: HW, side: -1, shape: { k: 'ring', r: RS * 1.05, r0: RS, axis: SCR }, burst: { n: 2, every: [0.15, 0.45] }, life: [0.18, 0.32], tex: 'star', size: [0.2, 0.85, 0], alpha: [1, 1, 0], color: ['#ffffff'] },
      // the jet: a narrow beam out of the pole, sparks racing up it, a soft sheath, a bloom at its tip
      { kind: 'beam', side: -1, from: (I, h) => along(HW(I, h), JD, RS * 1.02), to: (I, h) => along(HW(I, h), JD, RS + 10), width: [0.2, 0.16, 0.04], color: ['#dff2ff', '#9ad0ff', '#6a9aff'], alpha: [0.8, 0.55, 0], glow: 3, flow: { n: 5, speed: 1.4, size: 0.75 }, seg: 10 },
      { at: (I, h) => along(HW(I, h), JD, RS), side: -1, shape: { k: 'sphere', r: 0.25 }, rate: 45, life: [0.5, 0.8], speed: [11, 15], dir: JD, spread: 0.035, tex: 'streak', stretch: 0.06, maxLen: 2.4, size: [0.12, 0.16, 0.06], alpha: [0, 1, 0.7, 0], color: ['#ffffff', '#a8d8ff', '#5a8cff'] },
      { at: (I, h) => along(HW(I, h), JD, RS), side: -1, shape: { k: 'sphere', r: 0.3 }, rate: 10, life: [0.9, 1.4], speed: [5, 8], dir: JD, spread: 0.06, tex: 'soft', size: [0.5, 1.0, 1.5], alpha: [0, 0.24, 0], color: ['#9ac8ff', '#4a6aff'] },
      // a thread of you, drawn up into it: a beam from your back to the shadow, motes riding it
      { kind: 'beam', side: -1, from: (I, h) => K.chest(h, 0, 0.7), to: (I, h) => along(HW(I, h), JD, -RS * 1.02), mid: (I, h, a, b) => [(a[0] + b[0]) / 2 + 0.5 * Math.sin(I.t * 1.3), (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], width: [0.1, 0.16, 0.2], color: ['#ffd28a', '#ffb050', '#ffd8a0'], alpha: [0.45, 0.7, 0.6], glow: 3, flow: { n: 4, speed: 0.9, size: 0.4 }, seg: 12 },
      { at: (I, h) => K.chest(h, 0, 0.2), shape: { k: 'sphere', r: 0.75 }, rate: 26, life: [1.6, 2.8], speed: [0.3, 0.8], dir: 'up', attract: { to: HW, k: 9, swirl: 5, axis: JD, kill: RS * 0.97, skill: RS * 1.02 }, tex: 'ember', stretch: 0.09, maxLen: 1.2, size: [0.08, 0.13, 0.06], alpha: [0, 1, 1, 0], color: ['#fff0c8', '#ffb050'] },
      // matter from all round you, spiralling up and in: long streaks through the space you stand in
      { shape: { k: 'cyl', r: 7.5, r0: 2.2, h: 4.5 }, rate: 64, life: [2.6, 4], speed: [0.2, 0.6], dir: 'up', attract: { to: HW, k: 6, swirl: 7, axis: JD, kill: RS * 1.05, skill: RS * 1.04 }, tex: 'streak', stretch: 0.16, maxLen: 3, size: [0.06, 0.11, 0.07], sj: [0.7, 1.4], alpha: [0, 0.9, 0.9, 0], color: ['#ffe2a8', '#ff9a40', '#ff6a20'] },
      // four long streams of it, swept up out of the floor round you and into the far tips of the
      // disk, swaying: a funnel of matter feeding it
      ...[0, 1, 2, 3].map((i) => {
        const sd = i < 2 ? -1 : 1, ph = i * 1.7;
        const ang = (I) => (sd < 0 ? Math.PI : 0) + (i % 2 ? 0.9 : -0.9) * sd + 0.5 * Math.sin(I.t * 0.4 + ph);
        return { kind: 'beam', from: (I, h) => { const a = ang(I); return [h.x + Math.cos(a) * 3.6, h.y + Math.sin(a) * 3, h.z + 0.1]; },
          mid: (I, h) => { const a = ang(I); return [h.x + Math.cos(a) * 1.5 + sd * 5.5, h.y + Math.sin(a) * 1.5 - 2.6, h.z + 3.4]; },
          to: (I, h) => { const H = HW(I, h), th = (i % 2 ? 0.25 : -0.3) + 0.15 * Math.sin(I.t * 0.5 + ph), r = RS * 3.6; return [H[0] + sd * r * Math.cos(th), H[1] - r * Math.sin(th) * FL * S, H[2] + r * Math.sin(th) * FL * C]; },
          width: [0.04, 0.1, 0.14], color: ['#c0501a', '#ff9a40', '#ffd8a0'], alpha: [0, 0.16, 0.26], glow: 3, core: 0, flow: { n: 9, speed: 0.4 + i * 0.06, size: 0.3 }, seg: 18 };
      }),
      // a warm haze of dust over the floor, dragged round you
      { local: 1, ground: 1, at: (I, h) => [h.x, h.y + HY * 0.3, h.z + 0.05], shape: { k: 'ring', r: 7, r0: 2.5 }, rate: 6, life: [3, 5], orbit: -0.7, pull: 0.6, tex: 'nebula', size: [1, 1.8, 2.2], alpha: [0, 0.3, 0], color: ['#ff9a40', '#c04a1a'], rot: [0, TAU], spin: [-0.3, 0.3] },
      // rocks torn off the ground, tumbling in (solid, not light)
      { shape: { k: 'disk', r: 6 }, rate: 3, life: [3, 4.5], speed: [0.6, 1.2], dir: 'up', attract: { to: HW, k: 4, swirl: 4, axis: JD, kill: RS * 1.05, skill: RS * 1.04 }, tex: 'shard', add: 0, size: [0.14, 0.2, 0.1], sj: [0.7, 1.4], alpha: [0, 1, 1, 0], color: ['#6a4a3a'], rot: [0, TAU], spin: [-5, 5] },
      // starlight dragged round into arcs, and ripples falling inward
      { local: 1, at: HW, side: -1, shape: { k: 'ring', r: 13, r0: RS * 1.7, axis: SCR }, rate: 22, life: [1.6, 2.6], spinAxis: DEPTH, orbit: 0.5, tex: 'streak', stretch: 0.55, maxLen: 2.6, size: [0.04, 0.07, 0.04], alpha: [0, 0.85, 0], color: ['#e8f0ff'] },
      { local: 1, at: HW, side: -1, shape: { k: 'sphere', r: 12 }, rate: 14, life: [0.6, 1.3], tex: 'glint', size: [0, 0.36, 0], alpha: [0, 1, 0], color: ['#fff4e0'] },
      { kind: 'ring', side: -1, at: HW, axis: SCR, every: [1, 1.4], life: 2.4, r: [12, RS * 1.08], alpha: [0, 0.1, 0.3], width: [0.35, 0.25, 0.14], color: ['#ff9a40', '#ffd8a0'] },
      // three burning fragments caught in orbit round you, with long trails
      { kind: 'orbit', at: (I, h) => [h.x, h.y, h.z + 2.6], n: 3, r: [3.2, 3.9, 4.6], tilts: [0.5, -0.45, 0.95], yaws: [0, 2.1, 4.2], speed: 1.1, speeds: [1.25, 1, 0.8], bob: 0.3, body: { tex: 'glow', size: 0.42, color: '#ffe8c0' }, trail: { time: 0.9, width: [0.16, 0], color: ['#fff0d0', '#ff9a40', '#a8300a'], alpha: [0.9, 0] } },
      // on the floor: the well's swirl, dust drawn round and in
      { kind: 'sigil', ground: 1, at: (I, h) => [h.x, h.y + HY * 0.6, h.z], style: 'swirl', r: 6.5, spin: -0.6, color: '#ff9a40', alpha: 0.32 },
      { local: 1, ground: 1, at: (I, h) => [h.x, h.y + HY * 0.6, h.z + 0.05], shape: { k: 'ring', r: 7, r0: 2.5 }, rate: 30, life: [2.5, 3.5], orbit: -0.9, pull: 1.3, tex: 'dust', size: [0.06, 0.1, 0.04], alpha: [0, 0.8, 0], color: ['#ffd28a', '#ff8a2a'] },
    ];
    SIG.eventhorizon = {
      plateZ: 21.5,
      view: { k: 0.44, y: -6 },
      vfx: ehVfx,
      reach: { rx: 14, up: 30, dn: 6 },
      // nothing shines through the shadow
      occlude(ctx, I) { const c = I.st.c; if (!c) return; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(c[0], c[1], RS * 0.99, 0, TAU); ctx.fill(); },
      init(I, st) { st.deb = 0; st.hist = []; st.ht = 0; st.spots = [0, 1, 2, 3, 4].map((i) => ({ a: i * 1.3, r: 1.5 + i * 0.32, w: 1.6 / (1 + i * 0.4) })); },
      tint() { return { c: [28, 20, 14], k: 0.78, e: 0 }; },
      light() { return { r: 11, c: '#ffb84a', f: 0.85 }; },
      // the hole pulls on you: you lean toward it, and every few seconds an arm is dragged up into it
      pose(I) {
        const st = I.st, cur = (I.mant && I.mant.cur) || {}, k = st.pull || 0, rel = st.rel || 0;
        const o = { lean: (cur.lean || 0) + 0.18 * Math.cos(rel), roll: (cur.roll || 0) - 0.16 * Math.sin(rel) };
        if (k > 0) {
          const arm = st.pside > 0 ? 'armR' : 'armL', side = arm + 'side';
          o[arm] = (cur[arm] || 0) * (1 - k) + 2.6 * k; o[side] = (cur[side] || 0) * (1 - k) + (st.pside > 0 ? -0.35 : 0.35) * k;
          o.look = (cur.look || 0) * (1 - k) + 0.5 * k;
        }
        return o;
      },
      update(I, dt, h) {
        const st = I.st;
        st.c = [h.x, BY(h.y + HY, h.z + HZ)];
        // which way the hole is from where you face (it hangs behind you on the screen, up the world)
        const d = K.dirs(h); st.rel = Math.atan2(-d.ry, -d.fy);
        st.pt = (st.pt || 0) + dt;
        if (st.pt > 6.5) { st.pt = 0; st.pside = Math.sin(st.rel) > 0 ? 1 : -1; }
        st.pull = st.pt < 1.8 && st.pside ? Math.sin(Math.PI * st.pt / 1.8) : 0;
        if (st.pull > 0.6 && Math.random() < dt * 30 * I.q) { const hp = K.hand(h, st.pside); I.add({ x: hp[0], y: hp[1], z: hp[2], life: 6, sz: A.rnd(0.06, 0.1), add: 1, fin: 0.3, upd: debUpd, draw: debDraw, px: null, py: null, tx: h.x, ty: h.y + HY, tz: h.z + HZ, vx: 0, vy: 0, vz: 0, col: '#ffd27a' }); }
        for (const s of st.spots) s.a += dt * s.w;
        // matter torn off the ground, stretched thin on the way in
        st.deb += dt * 7 * I.q;
        while (st.deb > 1) {
          st.deb -= 1;
          const a = Math.random() * TAU, r = A.rnd(1.6, 6);
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.8, z: h.z + 0.1, life: 6, sz: A.rnd(0.06, 0.12), add: 1, fin: 0.3, upd: debUpd, draw: debDraw, px: null, py: null, tx: h.x, ty: h.y + HY, tz: h.z + HZ, col: Math.random() < 0.5 ? '#ffd27a' : '#ff8a2a' });
        }
        // afterimages when moving: dragged toward the horizon
        st.ht -= dt;
        if (h.faces && h.faces.length && h.moving > 0.2 && st.ht <= 0) { st.ht = 0.07; st.hist.push({ f: h.faces.map((f) => f.pts.slice()), age: 0 }); }
        for (const q of st.hist) q.age += dt;
        while (st.hist.length && st.hist[0].age > 0.6) st.hist.shift();
      },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y + HY * 0.6, h.z);
        K.add(ctx);
        K.glow(ctx, '#ff8a2a', 0, 0, 5, 0.32);
        K.glow(ctx, '#ffd27a', 0, -0.6, 2.6, 0.22);
        K.norm(ctx);
        ctx.restore();
        // spacetime, sagging under the weight: a grid on the floor pulled down into a well beneath the hole
        const ox = h.x, oy = h.y + HY, G = 5.5, STEP = 0.75;
        const P = (x, y) => {
          const r = Math.hypot(x, y) || 0.001, pull = Math.min(r * 0.85, 2.6 / (r * 0.55 + 0.7)), d = 3.4 / (r * 0.7 + 1) * cl(1 - r / G);
          const k = (r - pull) / r;
          return [ox + x * k, BY(oy + y * k, h.z - d)];
        };
        K.add(ctx);
        ctx.lineWidth = 0.035;
        for (let pass = 0; pass < 2; pass++) for (let i = -G; i <= G; i += STEP) {
          ctx.beginPath();
          let pen = false;
          for (let j = -G; j <= G; j += 0.5) {
            const x = pass ? j : i, y = pass ? i : j, r = Math.hypot(x, y);
            if (r > G) { pen = false; continue; }
            const p = P(x, y);
            pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true;
          }
          ctx.strokeStyle = A.rgb('#ffb060', 0.3); ctx.stroke();
        }
        // rings sliding down into the well
        for (let k = 0; k < 4; k++) {
          const u = 1 - ((t * 0.18 + k / 4) % 1), r = 0.6 + u * (G - 1);
          ctx.strokeStyle = A.rgb('#ffd27a', 0.35 * (1 - u) + 0.05); ctx.lineWidth = 0.06;
          ctx.beginPath();
          for (let q = 0; q <= 48; q++) { const an = (q / 48) * TAU, p = P(Math.cos(an) * r, Math.sin(an) * r); q ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
          ctx.closePath(); ctx.stroke();
        }
        K.norm(ctx);
      },
      back(ctx, I, h) {
        const st = I.st, t = I.t, [cx, cy] = st.c;
        if (!h.preview) lens(ctx, I, cx, cy);
        // deep dark round it, so the light of the disk stands out like it would in space
        const g = ctx.createRadialGradient(cx, cy, RS, cx, cy, RS * 5.2);
        g.addColorStop(0, 'rgba(4,2,6,0.9)'); g.addColorStop(0.4, 'rgba(4,2,6,0.55)'); g.addColorStop(1, 'rgba(4,2,6,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, RS * 5.2, 0, TAU); ctx.fill();
        // far half of the disk, behind the hole
        disk(ctx, cx, cy, t, st, false);
        // the far side of the disk, bent by gravity up over the top of the hole and under the
        // bottom: a thick smooth arch of light, brighter on the side coming toward you
        halo(ctx, cx, cy, t);
        // the shadow, and the thin ring of light that has gone round it
        ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.arc(cx, cy, RS, 0, TAU); ctx.fill();
        K.add(ctx);
        ctx.strokeStyle = 'rgba(255,250,236,0.95)'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(cx, cy, RS * 1.025, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,214,160,0.35)'; ctx.lineWidth = 0.22; ctx.beginPath(); ctx.arc(cx, cy, RS * 1.05, 0, TAU); ctx.stroke();
        K.norm(ctx);
        // near half of the disk, crossing in front of the shadow
        disk(ctx, cx, cy, t, st, true);
        // you, spaghettified
        if (st.hist.length) {
          K.add(ctx);
          for (const q of st.hist) {
            const k = q.age / 0.6;
            ctx.save();
            ctx.translate(cx, cy); ctx.scale(1 - k * 0.55, 1 - k * 0.2); ctx.translate(-cx, -cy);
            ctx.translate(0, -k * 1.2);
            ctx.fillStyle = A.rgb('#ffb84a', 0.32 * (1 - k));
            ctx.beginPath();
            for (const pts of q.f) { ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); }
            ctx.fill();
            ctx.restore();
          }
          K.norm(ctx);
        }
      },
      post(ctx, I) {
        const [cx, cy] = I.st.c;
        K.add(ctx);
        // the light of the disk smeared along its plane, like a camera sees it
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.1); ctx.scale(4.2, 0.32);
        K.glow(ctx, '#ffe2b8', 0, 0, RS * 1.4, 0.32); K.glow(ctx, '#ffffff', -RS * 0.35, 0, RS * 0.6, 0.35);
        ctx.restore();
        K.norm(ctx);
      },
    };
    // the disk is a thick ring of hot matter: streaks at real depths and heights, faster further in,
    // the far half behind the shadow and the near half crossing in front of it
    const DP = [];
    // hot white inside, through peach and orange, to a dull red at the edge
    const HOT = ['#fffaf0', '#fff0d8', '#ffe0b8', '#ffc890', '#ffa868', '#f08848', '#d0642c', '#9a401c'];
    { const rr = K.rng(41), gs = () => (rr() + rr() + rr() - 1.5) / 1.5;
      for (let i = 0; i < 300; i++) { const u = Math.pow(rr(), 1.1), r = RS * (1.2 + u * 3.0); DP.push({ r, th: rr() * TAU, w: 1.5 * Math.pow(RS / r, 1.5), z: gs() * (0.04 + 0.14 * u), col: HOT[Math.min(7, Math.floor(u * 8))], s: 0.03 + rr() * 0.06, len: 0.35 + rr() * 0.5 }); } }
    const FL = 0.15, TILT = -0.1;
    function disk(ctx, cx, cy, t, st, near) {
      const ct = Math.cos(TILT), sn = Math.sin(TILT);
      const P = (r, th, z) => { const x = r * Math.cos(th), y = r * Math.sin(th) * FL - z; return [cx + x * ct - y * sn, cy + x * sn + y * ct]; };
      K.add(ctx);
      // smooth body of the disk: soft bands, brightest toward the middle
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(TILT);
      for (let k = 0; k < 9; k++) {
        const r = RS * (1.3 + k * 0.33), a = 0.22 * (1 - k / 10);
        for (let q = 0; q < 6; q++) {
          const a0 = (near ? 0 : Math.PI) + (q / 6) * Math.PI, a1 = a0 + Math.PI / 6 + 0.02, beam = 0.55 - 0.45 * Math.cos((a0 + a1) / 2);
          ctx.strokeStyle = A.rgb(HOT[Math.min(7, k)], a * beam); ctx.lineWidth = 0.42;
          ctx.beginPath(); ctx.ellipse(0, 0, r, r * FL, 0, a0, a1); ctx.stroke();
        }
      }
      ctx.restore();
      // and the fine streaks of matter in it: long, thin, at their own heights
      for (const d of DP) {
        const th = d.th + t * d.w, s = Math.sin(th);
        if ((s > 0) !== near) continue;
        const beam = 0.5 - 0.45 * Math.cos(th);
        ctx.strokeStyle = A.rgb(d.col, Math.min(1, 0.75 * beam + 0.08)); ctx.lineWidth = d.s * (0.7 + 0.6 * beam);
        ctx.beginPath();
        for (let k = 0; k <= 4; k++) { const q = P(d.r, th - d.len * (k / 4), d.z); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
        ctx.stroke();
      }
      // hot spots riding the disk
      for (const sp of st.spots) {
        const a = ((sp.a % TAU) + TAU) % TAU, front = a < Math.PI;
        if (front !== near) continue;
        const q = P(RS * sp.r, a, 0);
        K.glow(ctx, '#fff4d0', q[0], q[1], 0.45, 0.6);
      }
      K.norm(ctx);
    }
    // the bent image of the far disk: fine arcs over the top (thick) and under the bottom (thin)
    const HALO = [];
    { const rr = K.rng(57); for (let i = 0; i < 26; i++) { const u = i / 25; HALO.push({ u, a: (0.35 + 0.65 * Math.pow(1 - u, 1.6)) * (0.7 + 0.3 * rr()), col: HOT[Math.min(7, Math.floor(u * 7))], w: 0.05 + rr() * 0.06, ph: rr() * TAU }); } }
    function halo(ctx, cx, cy, t) {
      K.add(ctx);
      for (const [top, r0, r1, k] of [[1, 1.06, 1.9, 1.15], [0, 1.05, 1.34, 0.6]]) {
        for (const H of HALO) {
          const r = RS * A.lerp(r0, r1, H.u), al = Math.min(1, H.a * k * (0.85 + 0.15 * Math.sin(t * 1.3 + H.ph)));
          // one smooth arc each, brighter on the side the disk comes toward you
          const g = ctx.createLinearGradient(cx - r, 0, cx + r, 0);
          g.addColorStop(0, A.rgb(H.col, al)); g.addColorStop(0.5, A.rgb(H.col, al * 0.55)); g.addColorStop(1, A.rgb(H.col, al * 0.22));
          ctx.strokeStyle = g; ctx.lineWidth = (H.w + 0.05) * (top ? 1.3 : 0.7);
          ctx.beginPath(); ctx.arc(cx, cy, r, top ? Math.PI - 0.02 : -0.02, top ? TAU + 0.02 : Math.PI + 0.02); ctx.stroke();
        }
      }
      K.glow(ctx, '#ffd8a8', cx - RS * 0.4, cy - RS * 1.3, RS * 1.3, 0.14);
      K.norm(ctx);
    }
    function debUpd(p, dt, I) {
      const dx = p.tx - p.x, dy = p.ty - p.y, dz = p.tz - p.z, d = Math.hypot(dx, dy, dz);
      if (d < 0.9) { p.age = p.life; return; }
      const acc = 26 / Math.max(1.5, d);
      p.vx += (dx / d) * acc * dt + (-dy / d) * acc * 0.25 * dt; p.vy += (dy / d) * acc * dt + (dx / d) * acc * 0.25 * dt; p.vz += (dz / d) * acc * dt;
      p.px = p.x; p.py = BY(p.y, p.z);
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    }
    function debDraw(ctx, p, bx, by, a) {
      const sp = Math.hypot(p.vx, p.vy, p.vz);
      const len = Math.min(2.4, 0.04 + sp * 0.09);
      const dx = p.vx, dy = p.vy * S - p.vz * C, l = Math.hypot(dx, dy) || 1;
      ctx.strokeStyle = A.rgb(p.col, a * 0.9); ctx.lineWidth = p.sz * Math.max(0.25, 1 - sp * 0.05); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx - (dx / l) * len, by - (dy / l) * len); ctx.lineTo(bx, by); ctx.stroke();
      ctx.lineCap = 'butt';
    }
  }

  // =====================================================================
  // PRIMORDIAL — you have not been born yet. A cosmic egg is round you: two solid halves of
  // dark, oil-slick shell, cracked open at the front, with the first light of everything pouring
  // out of the split. Walk and it closes round you and you curl up; stand still and the halves
  // swing open like doors and you unfurl. Whatever is inside has a heartbeat, and the small first
  // sea under you ripples with it. The shell is a real 3D shell, thick at its broken edges.
  // =====================================================================
  {
    const RH = 3.5, RV = 5.1, NT = 10, NP = 14;
    const HUES = ['#ff7af0', '#7af8ff', '#fff0a8', '#b48cff'];
    const conic = (ctx, a, cols) => {
      if (!ctx.createConicGradient) return cols[0];
      const g = ctx.createConicGradient(a, 0, 0);
      cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c));
      return g;
    };
    // the broken edges: the back seam is a hairline crack, the front a big jagged hole
    const ZB = [], ZF = [];
    for (let j = 0; j <= NP; j++) { ZB.push((A.hash(j * 3.7) - 0.5) * 0.22); ZF.push(0.42 + A.hash(j * 5.3) * 0.38 + (j % 2) * 0.16); }
    // stars and first light inside the egg, at real depths round you
    const INSIDE = [];
    for (let k = 0; k < 48; k++) INSIDE.push({ a: A.hash(k * 1.7) * TAU, r: 0.8 + A.hash(k * 2.3) * 2.3, z: (A.hash(k * 3.1) * 2 - 1) * 3.8, s: 0.03 + A.hash(k * 4.9) * 0.04, c: HUES[k % 4], ph: A.hash(k) * TAU });
    // one half of the shell (side -1 left, 1 right) as quads in the world, with which way each faces
    function shell(I, h, side, out) {
      const st = I.st, d = K.dirs(h), E = st.E, t = I.t;
      const psi = st.open, gap = 0.15 + 0.5 * st.calm, sc = 1 + st.beat * 0.025;
      const cps = Math.cos(psi), sps = Math.sin(psi);
      const P = (th, ph, k) => {
        const sp = Math.sin(ph), rh = RH * (1 - 0.12 * Math.cos(ph)) * k * sc;
        let x = side * sp * Math.cos(th) * rh, y = sp * Math.sin(th) * rh;
        const z = Math.cos(ph) * RV * k * sc;
        // swing open about the hinge at the back
        const yr = y + RH;
        const x2 = x * cps + side * yr * sps, y2 = -side * x * sps + yr * cps - RH;
        x = x2 + side * gap; y = y2;
        return [E[0] + d.rx * x + d.fx * y, E[1] + d.ry * x + d.fy * y, E[2] + z];
      };
      const th0 = (j) => -Math.PI / 2 + ZB[j], th1 = (j) => Math.PI / 2 - ZF[j] * (0.55 + 0.45 * st.calm);
      const V = [], VI = [];
      for (let j = 0; j <= NP; j++) {
        const ph = 0.06 + (j / NP) * (Math.PI - 0.12), row = [], rowi = [];
        for (let i = 0; i <= NT; i++) { const th = A.lerp(th0(j), th1(j), i / NT); row.push(P(th, ph, 1)); if (i === NT || i === 0) rowi.push(P(th, ph, 0.9)); }
        V.push(row); VI.push(rowi);
      }
      const cx = E[0], cy = E[1], cz = E[2];
      const face = (a, b, c, e, kind, hue) => {
        const mx = (a[0] + b[0] + c[0] + e[0]) / 4, my = (a[1] + b[1] + c[1] + e[1]) / 4, mz = (a[2] + b[2] + c[2] + e[2]) / 4;
        // the normal, turned to point out of the egg
        const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = e[0] - b[0], vy = e[1] - b[1], vz = e[2] - b[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        if (nx * (mx - cx) + ny * (my - cy) + nz * (mz - cz) < 0) { nx = -nx; ny = -ny; nz = -nz; }
        out.push({ p: [a, b, c, e], d: my * C + mz * S, f: my >= h.y, vis: ny * C + nz * S, n: [nx, ny, nz], kind, hue });
      };
      for (let j = 0; j < NP; j++) for (let i = 0; i < NT; i++) face(V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i], 0, i * 22 + j * 14 + t * 40 + side * 60);
      // thickness along both broken edges
      for (let j = 0; j < NP; j++) for (const e of [0, 1]) { const i = e ? NT : 0; face(V[j][i], VI[j][e], VI[j + 1][e], V[j + 1][i], 1, 0); }
    }
    function drawShell(ctx, I, h, front) {
      const st = I.st, t = I.t;
      if (!front || st.shT !== I.t) { st.sh = []; shell(I, h, -1, st.sh); shell(I, h, 1, st.sh); st.sh.sort((p, q) => p.d - q.d); st.shT = I.t; }
      const ga = front ? 0.84 : 1;
      ctx.lineJoin = 'round';
      for (const F of st.sh) {
        if (F.f !== front) continue;
        const q = F.p; let col;
        if (F.kind === 1) col = [255, 226, 255];
        else if (F.vis > 0) {
          // outside: dark shell with a slow oil-slick sheen, lit from above
          const L = 0.45 + 0.55 * Math.max(0, F.n[2] * 0.75 - F.n[0] * 0.3 + F.n[1] * 0.2);
          const hs = A.hslRgb(F.hue, 80, 62), sh = 0.12 + 0.18 * Math.max(0, Math.sin(F.hue * 0.05 - t * 0.7));
          col = [(34 + hs[0] * sh) * L, (22 + hs[1] * sh) * L, (70 + hs[2] * sh) * L];
        } else {
          // inside: lit by what is in there, every colour at once
          const hs = A.hslRgb(F.hue * 1.5, 75, 50 + 16 * st.beat), pe = 0.25 + 0.35 * Math.max(0, -F.n[2]);
          col = [hs[0] * 0.6 + 70 * pe + 26, hs[1] * 0.6 + 60 * pe + 14, hs[2] * 0.6 + 90 * pe + 60];
        }
        ctx.fillStyle = 'rgba(' + (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0) + ',' + ga + ')';
        ctx.beginPath();
        for (let k = 0; k < 4; k++) { const x = q[k][0], y = BY(q[k][1], q[k][2]); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.closePath(); ctx.fill();
        if (!front) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.03; ctx.stroke(); }
      }
      // the broken front edges burn with the light behind them
      K.add(ctx);
      for (const F of st.sh) {
        if (F.f !== front || F.kind !== 1) continue;
        const a = F.p[0], b = F.p[3];
        ctx.strokeStyle = A.rgb(HUES[Math.floor(t * 2) % 4], 0.35 + 0.4 * st.calm + 0.3 * st.beat); ctx.lineWidth = 0.14;
        ctx.beginPath(); ctx.moveTo(a[0], BY(a[1], a[2])); ctx.lineTo(b[0], BY(b[1], b[2])); ctx.stroke();
      }
      K.norm(ctx);
    }
    // the light inside: soft colour round you, at real depths, and a heart
    function inner(ctx, I, h, front) {
      const st = I.st, t = I.t, E = st.E, a0 = t * 0.25, op = 0.45 + 0.55 * st.calm;
      K.add(ctx);
      for (let k = 0; k < 5; k++) {
        const a = a0 + k * 1.26, x = E[0] + Math.cos(a) * 1.9, y = E[1] + Math.sin(a) * 1.6 - 0.6, z = E[2] + Math.sin(t * 0.6 + k * 2) * 2.4;
        if ((y >= h.y) !== front) continue;
        K.glow(ctx, HUES[k % 4], x, BY(y, z), 3.2 + st.beat * 1.2, (front ? 0.16 : 0.32) * op);
      }
      for (const s of INSIDE) {
        const a = s.a + t * 0.15, x = E[0] + Math.cos(a) * s.r, y = E[1] + Math.sin(a) * s.r * 0.8 - 0.3, z = E[2] + s.z;
        if ((y >= h.y) !== front) continue;
        ctx.fillStyle = A.rgb(s.c, (0.5 + 0.5 * Math.sin(t * 3 + s.ph)) * op); const sz = s.s * (1 + st.beat * 0.6);
        ctx.fillRect(x - sz, BY(y, z) - sz, sz * 2, sz * 2);
      }
      if (!front) { const hc = K.chest(h, -0.6, 0.2); K.glow(ctx, '#ffe8ff', hc[0], BY(hc[1], hc[2]), 1.6 + st.beat * 2.2, 0.28 + 0.35 * st.beat); }
      K.norm(ctx);
    }
    // when it opens, light pours out of the crack: long beams fanning out through the opening
    const RAYS = [];
    for (let k = 0; k < 11; k++) RAYS.push({ yaw: (A.hash(k * 6.1) - 0.5) * 2.1, pit: (A.hash(k * 2.9) - 0.4) * 1.1, L: 8 + A.hash(k * 3.3) * 7, w: 0.5 + A.hash(k * 8.7) * 0.9, c: HUES[k % 4], ph: A.hash(k) * TAU });
    function rays(ctx, I, h, front) {
      const st = I.st, t = I.t, E = st.E, d = K.dirs(h), op = K.ease((st.calm - 0.35) / 0.65) * (0.8 + 0.4 * st.beat);
      if (op <= 0.01) return;
      K.add(ctx);
      for (const r of RAYS) {
        const cy = Math.cos(r.yaw), sy = Math.sin(r.yaw), cp = Math.cos(r.pit), L = r.L * (0.9 + 0.1 * Math.sin(t * 0.8 + r.ph));
        const dx = (d.fx * cy + d.rx * sy) * cp, dy = (d.fy * cy + d.ry * sy) * cp, dz = Math.sin(r.pit);
        const x0 = E[0] + dx * RH * 0.7, y0 = E[1] + dy * RH * 0.7, z0 = E[2] + dz * RV * 0.5, x1 = x0 + dx * L, y1 = y0 + dy * L, z1 = z0 + dz * L;
        if (((y0 + y1) / 2 >= h.y) !== front) continue;
        const s0 = [x0, BY(y0, z0)], s1 = [x1, BY(y1, z1)], nx = -(s1[1] - s0[1]), ny = s1[0] - s0[0], nl = Math.hypot(nx, ny) || 1;
        const w0 = 0.15, w1 = r.w * 1.6, ux = nx / nl, uy = ny / nl;
        const g = ctx.createLinearGradient(s0[0], s0[1], s1[0], s1[1]);
        g.addColorStop(0, A.rgb('#ffffff', 0.38 * op)); g.addColorStop(0.25, A.rgb(r.c, 0.22 * op)); g.addColorStop(1, A.rgb(r.c, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(s0[0] + ux * w0, s0[1] + uy * w0); ctx.lineTo(s1[0] + ux * w1, s1[1] + uy * w1); ctx.lineTo(s1[0] - ux * w1, s1[1] - uy * w1); ctx.lineTo(s0[0] - ux * w0, s0[1] - uy * w0); ctx.closePath(); ctx.fill();
      }
      K.norm(ctx);
    }
    // the egg hangs in the first night: clouds of every colour drifting round it, stars lighting
    // and being born, four young worlds circling on their own tilts, two belts of dust, a pillar of
    // light out of its crown, a ring of creation thrown off at every heartbeat, comets falling in,
    // the oldest runes turning round it, and a great sigil on the floor
    const PV = A.FX.V, HX = HUES.map(A.hex);
    const PE = (I) => I.st.E, PF = (I, h) => [I.st.E[0], I.st.E[1], h.z];
    const RB1 = PV.plane([0.22, -0.5, 1]), RB2 = PV.plane([-0.4, 0.28, 1]), RBH = PV.plane([0, -0.32, 1]);
    const CON = [[-3.2, 0.4, 14.2], [-1.6, -0.6, 15.6], [0.2, 0.2, 16.4], [1.9, -0.4, 15.1], [3.4, 0.6, 13.8], [0.9, 1.0, 13.2], [-0.8, 0.9, 12.8]];
    const CONL = [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [6, 1]];
    function planet(c) {
      return (ctx, p, i, I, h) => {
        const x = p[0], y = BY(p[1], p[2]), r = 0.34;
        const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, c); g.addColorStop(1, '#1a1030');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      };
    }
    const primVfx = () => [
      // a patch of the first night cut out of the world behind it (so the colour reads by day too),
      // and a field of colour in it, so the whole thing reads as one sky
      { kind: 'glow', under: 1, side: -1, add: 0, at: (I) => { const E = PE(I); return [E[0], E[1], E[2] + 2.5]; }, r: 12.5, color: '#0a0620', alpha: 0.55 },
      { kind: 'glow', under: 1, side: -1, at: (I) => { const E = PE(I); return [E[0], E[1], E[2] + 2]; }, r: 13, color: '#7a4aff', alpha: 0.18 },
      // nebula: big soft clouds of every colour, drifting round, and dark lanes of dust between them
      { local: 1, at: PF, shape: { k: 'cyl', even: 1, r: 11, r0: 6, h: 11, fy: 0.45 }, rate: 3.5, lo: 1, prewarm: 9, life: [7, 10], orbit: 0.1, tex: 'nebula', size: [2.8, 3.8, 4.2], alpha: [0, 0.45, 0.32, 0], pick: ['#b0189a', '#1a62d0', '#6a28d0', '#b8701a', '#10a088'] },
      // long threads of gas drawn up through it
      { local: 1, at: PF, shape: { k: 'cyl', even: 1, r: 10, r0: 5.5, h: 8, fy: 0.5 }, rate: 2.5, lo: 1, prewarm: 6, life: [4, 6], speed: [0.6, 1.1], dir: 'up', orbit: 0.16, tex: 'wisp', size: [1.6, 2.6, 3], alpha: [0, 0.34, 0], pick: ['#e050d0', '#40b8e0', '#9060e0'], rot: [-0.3, 0.3] },
      { local: 1, at: PF, shape: { k: 'cyl', even: 1, r: 10, r0: 5, h: 11, fy: 0.7 }, rate: 0.45, prewarm: 8, life: [7, 10], orbit: 0.1, tex: 'nebula', add: 0, size: [2, 3, 3.4], alpha: [0, 0.22, 0.16, 0], color: ['#1a0c2a'], rot: [0, TAU], spin: [-0.1, 0.1] },
      // stars lighting all through it, and now and then one being born
      { local: 1, at: (I) => { const E = PE(I); return [E[0], E[1], E[2] + 3]; }, shape: { k: 'shell', r: 13, r0: 5.5 }, rate: 60, prewarm: 2, life: [1, 2.6], tex: 'glint', size: [0, 0.42, 0], sj: [0.6, 1.4], alpha: [0, 1, 0], pick: ['#ffffff', '#ffd8f8', '#d8f8ff', '#fff4c8', '#e0d0ff'] },
      { at: (I) => { const E = PE(I); return [E[0], E[1], E[2] + 3]; }, shape: { k: 'shell', r: 11, r0: 6 }, burst: { n: 1, every: [0.35, 0.9] }, life: [0.7, 1.1], tex: 'star', size: [0, 1.5, 0.4, 0], alpha: [0, 1, 0.6, 0], pick: HUES },
      // far-off galaxies, newly made, turning slowly as they drift
      { local: 1, at: (I) => { const E = PE(I); return [E[0], E[1], E[2] + 3]; }, shape: { k: 'shell', r: 13, r0: 7 }, rate: 1.3, prewarm: 6, life: [4, 6], tex: 'galaxy', size: [0, 0.75, 0.75, 0], sj: [0.6, 1.3], alpha: [0, 0.9, 0.9, 0], pick: HUES, rot: [0, TAU], spin: [-0.3, 0.3] },
      // four young worlds on their own tilted orbits, each with a long tail
      // (the same orbit twice: once as light, the glow and the tail, once as matter, the world itself)
      ...[0, 1, 2, 3].map((i) => ({ kind: 'orbit', at: PE, n: 1, phase: i * 0.27, r: [6.2, 7.4, 8.6, 9.8][i], tilt: [0.38, -0.3, 0.62, -0.55][i], yaw: [0.3, 1.9, 3.4, 5][i], speed: [0.78, 0.62, 0.5, 0.42][i], body: { tex: 'glow', size: 1.1, color: HUES[i] }, trail: { time: 1.5, width: [0.26, 0], color: [HUES[i], '#4a2a8a'], alpha: [0.85, 0] } })),
      ...[0, 1, 2, 3].map((i) => ({ kind: 'orbit', add: 0, at: PE, n: 1, phase: i * 0.27, r: [6.2, 7.4, 8.6, 9.8][i], tilt: [0.38, -0.3, 0.62, -0.55][i], yaw: [0.3, 1.9, 3.4, 5][i], speed: [0.78, 0.62, 0.5, 0.42][i], draw: planet(HUES[i]) })),
      // two belts of dust round it on their own tilts: a fine line of light, and motes riding it
      { kind: 'band', at: PE, axis: () => RB1, r: 7.2, width: 0.05, glow: 5, color: '#ffe8a8', alpha: 0.5 },
      { local: 1, at: PE, shape: { k: 'ring', r: 7.6, r0: 6.8, axis: () => RB1 }, rate: 34, prewarm: 4, life: [2.5, 4], spinAxis: RB1[2], orbit: 0.45, tex: 'dust', size: [0.05, 0.09, 0.05], sj: [0.6, 1.5], alpha: [0, 1, 0], pick: ['#fff0b0', '#ffd0f0', '#ffffff'] },
      { kind: 'band', at: PE, axis: () => RB2, r: 9, width: 0.04, glow: 6, color: '#a8f0ff', alpha: 0.4 },
      { local: 1, at: PE, shape: { k: 'ring', r: 9.4, r0: 8.6, axis: () => RB2 }, rate: 30, prewarm: 4, life: [2.5, 4], spinAxis: RB2[2], orbit: -0.35, tex: 'dust', size: [0.05, 0.09, 0.05], sj: [0.6, 1.5], alpha: [0, 1, 0], pick: ['#a8f8ff', '#d8c8ff', '#ffffff'] },
      // a pillar of light out of its crown, beating with the heart
      { kind: 'beam', side: -1, when: (I) => 0.55 + 0.45 * (I.st.beat || 0), from: (I) => { const E = PE(I); return [E[0], E[1] - 0.3, E[2] + RV * 0.92]; }, to: (I) => { const E = PE(I); return [E[0], E[1] - 0.3, E[2] + RV + 17]; }, width: [1, 0.6, 0.15], color: ['#ffffff', '#f0d8ff', '#a87aff'], alpha: [0.85, 0.5, 0], glow: 4, flow: { n: 4, speed: 0.8, size: 0.9 }, seg: 8 },
      { at: (I) => { const E = PE(I); return [E[0], E[1] - 0.3, E[2] + RV]; }, side: -1, shape: { k: 'disk', r: 0.5 }, rate: 22, life: [1.2, 1.8], speed: [6, 9], dir: 'up', spread: 0.03, tex: 'streak', stretch: 0.07, maxLen: 2.4, size: [0.1, 0.14, 0.05], alpha: [0, 1, 0], pick: HUES },
      // at every heartbeat a ring of creation thrown out round it
      { kind: 'ring', at: PE, axis: () => RBH, fire: (I) => I.st.bnow, life: 2, r: [3.6, 14], alpha: [0.75, 0.3, 0], width: [0.34, 0.12, 0.04], color: ['#ffffff', '#ffb8f4', '#8a6aff'] },
      { kind: 'ring', at: (I) => { const E = PE(I); return [E[0], E[1], 0.1]; }, ground: 1, fire: (I) => I.st.bnow, life: 2.4, r: [2, 12], alpha: [0.6, 0.25, 0], width: [0.3, 0.1, 0.04], color: ['#ffffff', '#a8f8ff', '#8a6aff'] },
      // matter of every colour rising off the floor and wound in toward it
      { at: PF, shape: { k: 'ring', r: 9, r0: 4 }, rate: 30, life: [2.5, 3.8], speed: [1, 2], dir: 'up', attract: { to: PE, k: 7, swirl: 8, kill: RH * 0.95 }, tex: 'streak', stretch: 0.12, maxLen: 2.2, size: [0.06, 0.1, 0.06], alpha: [0, 1, 0.8, 0], pick: HUES },
      // comets falling in from far off
      { at: PE, shape: { k: 'shell', r: 16, r0: 15, fz: 0.6 }, rate: 0.9, life: [2.2, 3], speed: [2, 3], dir: 'tan', attract: { to: PE, k: 16, kill: RH * 1.05 }, tex: 'streak', stretch: 0.3, maxLen: 6, size: [0.16, 0.2, 0.1], alpha: [0, 1, 1, 0], color: ['#ffffff', '#b8f4ff'] },
      // the oldest runes, turning round the shell
      { kind: 'orbit', at: (I) => { const E = PE(I); return [E[0], E[1], E[2] - 0.6]; }, n: 7, r: 4.7, tilt: 0.12, speed: 0.22, bob: 0.25, body: { tex: 'rune', size: 0.36, color: '#ffe8b0' } },
      // pieces of shell, older than anything, drifting round it (solid, not light)
      { local: 1, at: PF, shape: { k: 'cyl', r: 6.2, r0: 4.2, h: 10 }, rate: 1.6, prewarm: 5, life: [5, 7], orbit: 0.2, speed: [0.05, 0.2], tex: 'shard', add: 0, size: [0.2, 0.32, 0.26], sj: [0.6, 1.4], alpha: [0, 1, 1, 0], color: ['#4a3a8a'], rot: [0, TAU], spin: [-1.2, 1.2] },
      // a constellation drawn over its crown
      { kind: 'draw', draw: (ctx, I, h, pass) => {
        if (pass !== 'back') return;
        const E = PE(I), t = I.t, a = t * 0.05, ca = Math.cos(a), sa = Math.sin(a);
        const P = CON.map(([x, y, z]) => { const X = x * ca - y * sa, Y = x * sa + y * ca; return [E[0] + X, BY(E[1] + Y - 0.8, h.z + z)]; });
        K.add(ctx);
        ctx.lineWidth = 0.035; ctx.strokeStyle = 'rgba(220,210,255,0.3)';
        ctx.beginPath(); for (const [i, j] of CONL) { ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); } ctx.stroke();
        P.forEach((q, i) => K.glow(ctx, HUES[i % 4], q[0], q[1], 0.5 + 0.15 * Math.sin(t * 2 + i), 0.7));
        K.norm(ctx);
      } },
      // a sparkle of first light round the crack
      { at: PE, shape: { k: 'sphere', r: 2.6, fz: 1.5 }, rate: 18, life: [0.5, 1], tex: 'glint', size: [0, 0.2, 0], alpha: [0, 1, 0], pick: HUES, when: (I) => 0.3 + 0.7 * I.st.calm },
      // on the floor: a great sigil, a second turning the other way, and low clouds of colour
      { kind: 'sigil', ground: 1, at: PF, r: 8.2, spin: 0.06, color: '#e8d8ff', alpha: 0.34, seed: 1 },
      { kind: 'sigil', ground: 1, at: PF, r: 5.2, spin: -0.14, color: '#a8f8ff', alpha: 0.26, seed: 4 },
      { local: 1, ground: 1, at: PF, shape: { k: 'ring', r: 8, r0: 3 }, rate: 3, prewarm: 4, life: [4, 6], orbit: 0.15, tex: 'nebula', size: [1.2, 2, 2.4], alpha: [0, 0.26, 0], pick: ['#a02aa0', '#1a6ab0', '#5a2ac0'] },
    ];
    SIG.primordial = {
      plateZ: 15.5,
      view: { k: 0.3, y: -8 },
      vfx: primVfx,
      reach: { rx: 16, up: 25, dn: 10.5 },
      // the front of the shell hides the light behind it
      occlude(ctx, I) {
        const sh = I.st.sh;
        if (!sh) return;
        ctx.fillStyle = '#000'; ctx.beginPath();
        for (const F of sh) { if (!F.f || F.kind) continue; const q = F.p; for (let k = 0; k < 4; k++) { const x = q[k][0], y = BY(q[k][1], q[k][2]); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); }
        ctx.fill();
      },
      init(I, st) { st.mote = 0; st.still = 0; st.calm = 1; st.open = 1; st.bt = 0; st.beat = 0; st.rip = []; st.ch = 0; st.E = [0, 0, 3]; },
      tint() { return { c: [255, 236, 250], k: 0.3, e: 0.22 }; },
      light(I) { return { r: 12, c: HUES[Math.floor(I.t / 2) % 4], f: 0.9 }; },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12;
        st.still = mv ? 0 : st.still + dt;
        st.calm += ((st.still > 0.35 ? 1 : 0) - st.calm) * Math.min(1, dt * (mv ? 2.2 : 1.6));
        st.open = 0.08 + 0.55 * K.ease(st.calm);
        const ch = K.chest(h, -0.2, -0.2); st.E = [ch[0], ch[1], Math.max(ch[2], h.z + RV * 0.98)];
        // a heartbeat: lub, dub
        st.bt += dt;
        if (st.bt > 2.6) { st.bt -= 2.6; }
        st.beat = K.pulse(st.bt, 2.6, 0.22) + 0.7 * K.pulse(st.bt - 0.32, 2.6, 0.22);
        st.bnow = st.lastB !== undefined && st.bt < st.lastB;
        if (st.bnow) st.rip.push({ age: 0 });
        st.lastB = st.bt;
        for (const r of st.rip) r.age += dt;
        st.rip = st.rip.filter((r) => r.age < 2.4);
        st.sea = 1.7 + 1.1 * st.calm;
        // walking, the closing shell sheds chips behind you
        if (mv) {
          st.ch += dt * 5 * I.q;
          while (st.ch > 1) { st.ch -= 1; const d = K.dirs(h), sd = Math.random() < 0.5 ? -1 : 1; I.add({ x: st.E[0] + d.rx * sd * 2.2 - d.fx * 1.2, y: st.E[1] + d.ry * sd * 2.2 - d.fy * 1.2, z: st.E[2] + A.rnd(-2.5, 2.5), vx: A.rnd(-0.6, 0.6), vy: A.rnd(-0.4, 0.4), vz: A.rnd(-0.5, 0.5), g: -3, life: A.rnd(1.2, 2), sz: A.rnd(0.12, 0.22), rot: Math.random() * TAU, vr: A.rnd(-4, 4), draw: chipDraw }); }
        }
        st.mote += dt * 8 * I.q;
        while (st.mote > 1) {
          st.mote -= 1;
          const a = Math.random() * TAU, r2 = A.rnd(0.6, Math.max(1.2, st.sea * 0.9));
          I.add({ x: h.x + Math.cos(a) * r2, y: h.y + Math.sin(a) * r2 * 0.8, z: h.z + 0.1, vz: A.rnd(0.6, 1.4), life: A.rnd(2, 3.5), sz: A.rnd(0.07, 0.13), add: 1, hue: Math.random() * 360, draw: moteDraw, upd: moteUpd });
        }
      },
      ground(ctx, I, h) {
        const t = I.t, st = I.st, R = st.sea || 1.7;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // the first sea: a small pool under you, every colour at once
        const cols = ['#ff2ad8', '#2ae8ff', '#ffe02a', '#3aff9a', '#8a4aff', '#ff2ad8'];
        ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = 0.6;
        ctx.fillStyle = conic(ctx, t * 0.2, cols);
        ctx.beginPath(); for (let k = 0; k <= 40; k++) { const a = (k / 40) * TAU, rr = R + Math.sin(a * 5 + t) * 0.12; k ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 3; i++) {
          const r = R * (0.9 - i * 0.25);
          ctx.strokeStyle = conic(ctx, t * 0.2 + i * 0.6, cols); ctx.globalAlpha = 0.24; ctx.lineWidth = 0.16;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        for (const rp of st.rip) {
          const k = rp.age / 2.4, r = 0.6 + k * (R + 1.6);
          ctx.strokeStyle = A.rgb('#ffffff', (1 - k) * 0.6); ctx.lineWidth = 0.14 * (1 - k) + 0.03;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        }
        ctx.restore();
      },
      back(ctx, I, h) { inner(ctx, I, h, false); drawShell(ctx, I, h, false); rays(ctx, I, h, false); },
      front(ctx, I, h) { inner(ctx, I, h, true); drawShell(ctx, I, h, true); rays(ctx, I, h, true); },
    };
    function moteUpd(p, dt) { p.z += p.vz * dt; p.x += Math.sin(p.age * 2 + p.sw) * 0.3 * dt; p.hue += dt * 60; }
    const MOTE_C = []; for (let i = 0; i < 12; i++) MOTE_C.push(A.toHex(A.hslRgb(i * 30, 90, 72)));
    function moteDraw(ctx, p, bx, by, a) { K.glow(ctx, MOTE_C[Math.floor(((p.hue % 360) + 360) % 360 / 30) % 12], bx, by, p.sz * 4, a * 0.8); }
    function chipDraw(ctx, p, bx, by, a) {
      ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.scale(p.sz * 2, p.sz * 2 * Math.cos(p.age * 5 + p.sw));
      ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(-0.6, -0.3); ctx.lineTo(0.5, -0.45); ctx.lineTo(0.7, 0.2); ctx.lineTo(-0.2, 0.5); ctx.closePath();
      ctx.fillStyle = Math.sin(p.age * 5 + p.sw) > 0 ? '#22164a' : '#ffd0f8'; ctx.fill(); ctx.strokeStyle = '#fff0ff'; ctx.lineWidth = 0.08; ctx.stroke();
      ctx.restore(); ctx.globalAlpha = 1;
    }
  }

  // =====================================================================
  // COSMOGENESIS — a universe is born at your back. A galaxy hangs behind you like a halo, three
  // times your height, turning, with deep space round it; small planets circle you, and a newborn
  // one floats over your raised hand. Every twenty seconds it all falls back into you: the galaxy
  // winds into your cupped hands, there is a single point of light, and it bangs back out.
  // =====================================================================
  {
    const RP = 6.9, PER = 20, CB = 14.5, TB = 17.2, NS = 380, TILT = 0.12;
    // The galaxy is a cloud of things at real depths, not a picture: stars (thicker toward the middle,
    // where the bulge is, and a round halo of old stars), coloured nebulae along the arms, dark dust in
    // the arms, and soft dark clouds of deep space through the whole disc. Each one is drawn where it is
    // in 3D, so as you turn, near and far layers slide past each other; edge-on it is a real side-on
    // galaxy, a bright band with a bulge, never a sheet of paper.
    const STARS = [], NEB = [], DUST = [], SKY = [];
    {
      const rr = K.rng(77), gs = () => (rr() + rr() + rr() - 1.5) / 1.5;
      for (let i = 0; i < NS; i++) {
        const halo = i % 7 === 0, arm = i % 2;
        if (halo) {
          // a round halo: a point on a sphere round the core
          const rh = 0.6 + Math.pow(rr(), 0.7) * RP * 0.7, ph = Math.acos(2 * rr() - 1), th = rr() * TAU;
          STARS.push({ halo: 1, r: rh * Math.sin(ph), th, th0: th, zn: rh * Math.cos(ph) * 0.75, col: rr() < 0.5 ? '#ffe6c0' : '#c8d8ff', s: 0.03 + rr() * 0.04, big: rr() < 0.06, ph: rr() * TAU });
          continue;
        }
        const r = 0.25 + (RP * 0.86 - 0.25) * Math.pow(rr(), 0.9);
        const sc = (rr() - 0.5) * (1.05 / (1 + r * 0.16));
        const th = arm * Math.PI + Math.log(r / 0.22) * 1.25 + sc;
        const col = r < 1.2 ? (rr() < 0.6 ? '#fff4d8' : '#ffe0a8') : r < 3 ? (rr() < 0.5 ? '#ffffff' : '#d8e8ff') : ['#b48cff', '#5ad8ff', '#ff5ab8', '#c8e0ff', '#ffffff'][Math.floor(rr() * 5)];
        STARS.push({ r, th, th0: rr() * TAU, zn: gs() * (0.12 + 0.75 * Math.exp(-r / 1.1)), col, s: 0.025 + rr() * 0.05, big: rr() < 0.09, ph: rr() * TAU });
      }
      // far stars all through the deep space round the galaxy, at every depth: they slide past as you turn
      for (let i = 0; i < 150; i++) { const r = Math.sqrt(rr()) * RP * 0.9, th = rr() * TAU; STARS.push({ field: 1, r, th, th0: th, zn: gs() * 1.1, col: ['#ffffff', '#c8d8ff', '#e0c8ff', '#9ad8ff'][Math.floor(rr() * 4)], s: 0.018 + rr() * 0.03, big: rr() < 0.05, ph: rr() * TAU }); }
      for (let arm = 0; arm < 2; arm++) for (let k = 0; k < 13; k++) {
        const r = 0.9 + k * 0.42 + rr() * 0.3;
        NEB.push({ r, th: arm * Math.PI + Math.log(r / 0.22) * 1.25 + 0.2 + (rr() - 0.5) * 0.4, zn: gs() * 0.3, c: ['#ff5ab8', '#5ad8ff', '#b48cff', '#7a5aff'][(k + arm) % 4], s: 0.8 + rr() * 0.9 });
      }
      // a faint violet haze through the deep space, as the old window had
      for (let i = 0; i < 9; i++) { const r = Math.sqrt(rr()) * RP * 0.65; NEB.push({ haze: 1, r, th: rr() * TAU, zn: gs() * 0.8, c: ['#3a1a8a', '#1a2a7a', '#5a1a6a'][i % 3], s: 2.2 + rr() * 1.4 }); }
      // dust in the arms: small and close to the disc; it hides the stars behind it as you turn
      for (let arm = 0; arm < 2; arm++) for (let k = 0; k < 9; k++) { const r = 1.0 + k * 0.55; DUST.push({ r, th: arm * Math.PI + Math.log(r / 0.22) * 1.25 - 0.38, zn: gs() * 0.1, s: 0.45 + rr() * 0.35, a: 0.55 }); }
      // deep space: a thick lens of soft dark cloud round the whole galaxy, so it hangs in the night
      for (let i = 0; i < 48; i++) { const r = Math.pow(rr(), 0.7) * RP * 0.8; SKY.push({ r, th: rr() * TAU, zn: gs() * 0.95, s: 1.6 + rr() * 1.4, a: 0.72 + rr() * 0.2, col: rr() < 0.7 ? '#04020c' : '#0c0624' }); }
    }
    const PLANETS = [
      { r: 2.4, s: 0.34, sp: 1.0, inc: 0.45, c: ['#e8d8ff', '#8a5aff', '#2a1458'] },
      { r: 3.3, s: 0.5, sp: 0.62, inc: -0.3, c: ['#d8fbff', '#3ab8e8', '#0a3a5a'], ring: 1 },
      { r: 4.2, s: 0.42, sp: 0.42, inc: 0.2, c: ['#ffe0f0', '#ff5ab8', '#5a0a3a'], moon: 1 },
    ];
    const rotAt = (r, life) => life * (0.1 + 0.42 / (1 + r));
    // the plane of the window: behind your shoulders, leaning back a little, turning as you turn;
    // as it collapses it slides down into your cupped hands
    function plane(I, h) {
      const st = I.st, d = K.dirs(h), sb = Math.sin(TILT), cb = Math.cos(TILT);
      const back = K.chest(h, -1.5, 2.4), hand = st.cup || back;
      const k = st.fall * st.fall;
      // it turns with you, but only part of the way, so it opens toward the eye and is never seen edge-on
      const sg = d.rx >= 0 ? 1 : -1;
      let ux = d.rx + sg * 0.9, uy = d.ry; const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
      const nx = uy * sg, ny = -ux * sg, bk = (d.fx * nx + d.fy * ny) > 0 ? -1 : 1;
      return { c: [A.lerp(back[0], hand[0], k), A.lerp(back[1], hand[1], k), A.lerp(back[2], hand[2], k)], u: [ux, uy, 0], v: [nx * bk * sb, ny * bk * sb, cb], s: Math.max(0.001, 1 - st.fall) };
    }
    // every piece of the galaxy, placed in the world this frame (once, for both passes)
    function place(I, h) {
      const st = I.st, t = I.t, life = st.life, pl = plane(I, h), u = pl.u, v = pl.v;
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const k = pl.s * st.open, c = pl.c, out = { sky: [], items: [], c };
      const at = (X, Y, Z) => { const x = c[0] + k * (u[0] * X + v[0] * Y + n[0] * Z), y = c[1] + k * (u[1] * X + v[1] * Y + n[1] * Z), z = c[2] + k * (u[2] * X + v[2] * Y + n[2] * Z); return [x, BY(y, z), y >= h.y, y * C + z * S]; };
      if (k <= 0.01) return out;
      const lv = life >= 0 ? life : 0, form = K.ease((lv - 0.2) / 3.6), ex = 1 - Math.exp(-lv * 2.4), sz = Math.max(0.35, k), it = out.items;
      for (const d of SKY) { const th = d.th + rotAt(d.r, lv) * 0.25, q = at(Math.cos(th) * d.r, Math.sin(th) * d.r, d.zn); out.sky.push({ x: q[0], y: q[1], f: q[2], s: d.s * sz, a: d.a * Math.min(1, k * 1.5), col: d.col }); }
      for (const d of DUST) { const th = d.th + rotAt(d.r, lv), q = at(Math.cos(th) * d.r, Math.sin(th) * d.r, d.zn); it.push({ x: q[0], y: q[1], f: q[2], d: q[3], lane: 1, s: d.s * sz, a: d.a * form }); }
      if (life >= 0) {
        const q = at(0, 0, 0);
        it.push({ x: q[0], y: q[1], f: q[2], d: q[3], core: 1, s: sz * (0.4 + 0.6 * form) });
        for (const nb of NEB) { const th = nb.th + rotAt(nb.r, lv) * (nb.haze ? 0.25 : 1), p = at(Math.cos(th) * nb.r, Math.sin(th) * nb.r, nb.zn); it.push({ x: p[0], y: p[1], f: p[2], d: p[3], neb: nb, s: nb.s * sz, a: (nb.haze ? 0.2 : 0.2 * form) * Math.min(1, lv) }); }
        const step = I.q < 0.6 ? 2 : 1;
        for (let i = 0; i < STARS.length; i += step) {
          const s = STARS[i];
          let p;
          if (s.field) { const th = s.th + lv * 0.03; p = at(Math.cos(th) * s.r, Math.sin(th) * s.r, s.zn); }
          else if (s.halo) { const th = s.th + lv * 0.05; p = at(Math.cos(th) * s.r * ex, Math.sin(th) * s.r * ex, s.zn * ex); }
          else { const r = s.r * ex * (1 + 0.5 * (1 - form)), th = A.lerp(s.th0, s.th, form) + rotAt(s.r, lv); p = at(Math.cos(th) * r, Math.sin(th) * r, s.zn * (0.3 + 0.7 * form)); }
          it.push({ x: p[0], y: p[1], f: p[2], d: p[3], star: s, s: s.s * (1 + 0.4 * form) * Math.max(0.6, sz), a: Math.min(1, lv * 2) * (s.field ? 0.45 + 0.4 * Math.sin(t * 2 + s.ph) : 0.5 + 0.3 * Math.sin(t * 3 + s.ph)) });
        }
      }
      it.sort((p, q) => p.d - q.d);
      return out;
    }
    // deep space first; then everything else far to near, so dust in the arms hides what is behind it.
    // The half in front of you is thinner, so you are never lost behind it.
    function galaxy(ctx, I, h, front) {
      const st = I.st;
      if (!front || !st.gal || st.galT !== I.t) { st.gal = place(I, h); st.galT = I.t; }
      const G = st.gal, fa = front ? 0.38 : 1, la = front ? 0.75 : 1;
      for (const d of G.sky) if (d.f === front) K.glow(ctx, d.col, d.x, d.y, d.s, d.a * fa);
      let add = false;
      for (const l of G.items) {
        if (l.f !== front) continue;
        if (l.lane) { if (add) { K.norm(ctx); add = false; } K.glow(ctx, '#05030c', l.x, l.y, l.s, l.a * fa); continue; }
        if (!add) { K.add(ctx); add = true; }
        if (l.core) { const ca = front ? 0.55 : 1; K.glow(ctx, '#ffd8a8', l.x, l.y, 1.7 * l.s, 0.75 * ca); K.glow(ctx, '#ffffff', l.x, l.y, 0.6 * l.s, 0.85 * ca); K.glow(ctx, '#8a5aff', l.x, l.y, 4 * l.s, 0.18 * ca); }
        else if (l.neb) K.glow(ctx, l.neb.c, l.x, l.y, l.s * 1.3, l.a * la);
        else {
          const s = l.star, a = l.a * la;
          if (s.big) K.glow(ctx, s.col, l.x, l.y, 0.25 + l.s * 2, a * 0.6);
          ctx.fillStyle = A.rgb(s.col, a); ctx.fillRect(l.x - l.s, l.y - l.s, l.s * 2, l.s * 2);
        }
      }
      K.norm(ctx);
    }
    function planet(ctx, t, p, sx, sy, s) {
      K.add(ctx); K.glow(ctx, p.c[1], sx, sy, s * 3, 0.45); K.norm(ctx);
      if (p.ring) { ctx.strokeStyle = A.rgb(p.c[0], 0.55); ctx.lineWidth = 0.05; ctx.beginPath(); ctx.ellipse(sx, sy, s * 1.9, s * 0.55, -0.25, Math.PI, TAU); ctx.stroke(); }
      const g = ctx.createRadialGradient(sx - s * 0.35, sy - s * 0.4, s * 0.1, sx, sy, s);
      g.addColorStop(0, p.c[0]); g.addColorStop(0.55, p.c[1]); g.addColorStop(1, p.c[2]);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, s, 0, TAU); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(sx, sy, s, 0, TAU); ctx.clip();
      ctx.strokeStyle = A.rgb(p.c[2], 0.3); ctx.lineWidth = s * 0.12;
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(sx, sy + i * s * 0.4 + Math.sin(t + i) * s * 0.05, s * 1.1, s * 0.18, 0, 0, TAU); ctx.stroke(); }
      ctx.restore();
      if (p.ring) { ctx.strokeStyle = A.rgb(p.c[0], 0.85); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.ellipse(sx, sy, s * 1.9, s * 0.55, -0.25, 0, Math.PI); ctx.stroke(); }
      if (p.moon) { const ma = t * 2.2; ctx.fillStyle = '#f0e8ff'; ctx.beginPath(); ctx.arc(sx + Math.cos(ma) * s * 1.8, sy + Math.sin(ma) * s * 0.6, s * 0.22, 0, TAU); ctx.fill(); }
    }
    const NEWB = { c: ['#fff4e0', '#ffb070', '#8a2a5a'] };
    function planets(ctx, I, h, front) {
      const st = I.st, t = I.t, life = st.life, ch = K.chest(h, 0, 0.3), k = 1 - st.fall;
      if (life > 0.8 || life < 0) for (const p of PLANETS) {
        const a = t * p.sp * 0.7 + p.r, r = p.r * k * (life >= 0 ? Math.min(1, (life - 0.8) * 1.2) : 1);
        if (r < 0.05) continue;
        const x = ch[0] + Math.cos(a) * r, y = ch[1] + Math.sin(a) * r * Math.cos(p.inc), z = ch[2] + Math.sin(a) * r * Math.sin(p.inc);
        if ((y >= h.y) !== front) continue;
        planet(ctx, t, p, x, BY(y, z), p.s * Math.max(0.2, k));
      }
      // the newborn over your raised hand, turning
      const nb = st.nb;
      if (nb > 0.02) {
        const hp = K.hand(h, 1), x = hp[0], y = hp[1], z = hp[2] + 0.7 + 0.08 * Math.sin(t * 2);
        if ((y >= h.y - 0.3) === front) {
          const s = 0.26 * nb, sx = x, sy = BY(y, z);
          planet(ctx, t * 2, NEWB, sx, sy, s);
          K.add(ctx); ctx.strokeStyle = A.rgb('#ffe0b0', 0.5 * nb); ctx.lineWidth = 0.03; ctx.beginPath(); ctx.ellipse(sx, sy, s * 2.6, s * 0.7, 0.2, 0, TAU); ctx.stroke();
          const ma = t * 3; K.glow(ctx, '#ffffff', sx + Math.cos(ma) * s * 2.6, sy + Math.sin(ma) * s * 0.7, 0.12, 0.9 * nb); K.norm(ctx);
        }
      }
    }
    function moteDraw(ctx, p, bx, by, a) { K.glow(ctx, p.col, bx, by, p.sz * 4, a * 0.7); ctx.fillStyle = A.rgb('#ffffff', a); ctx.fillRect(bx - p.sz * 0.4, by - p.sz * 0.4, p.sz * 0.8, p.sz * 0.8); }
    // ---- particle layers: stars twinkling on across the disc, nebula haze drifting through the
    // arms, a soft glow round the core (never a white blot), comets crossing round you, matter
    // streaming into your hands as it falls, and when it bangs, a burst of stars and rings flying
    // out through the sky and over the ground
    const GPL = (I, h) => { const pl = plane(I, h); return [pl.u, pl.v]; }, GC = (I, h) => plane(I, h).c;
    const opened = (I) => (I.st.open || 0) * (I.st.fall > 0 ? 0 : 1);
    const banging = (I) => (I.st.ct >= TB && I.st.ct < TB + 0.3 ? 1 : 0);
    const cgVfx = () => [
      { kind: 'glow', side: -1, at: GC, r: 3.2, sy: 1, color: '#d8a0ff', alpha: 0.16, when: opened },
      { side: -1, at: GC, shape: { k: 'disk', r: RP * 0.95, axis: GPL }, rate: 34, life: [0.6, 1.4], tex: 'star', size: [0, 0.24, 0], sj: [0.5, 1.5], alpha: [0, 1, 0], pick: ['#ffffff', '#c8b0ff', '#8ad0ff', '#ffc8e8'], when: opened },
      { lo: 1, side: -1, at: GC, shape: { k: 'ring', r: RP * 0.85, r0: RP * 0.25, axis: GPL }, rate: 6, prewarm: 3, life: [3, 4], speed: [0.05, 0.2], tex: 'nebula', size: [1.6, 2.6, 3], alpha: [0, 0.3, 0], pick: ['#b04aff', '#ff5ab8', '#4a8aff'], when: opened },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 3.5], shape: { k: 'ring', r: 7.5, r0: 6 }, rate: 0.9, life: [1.2, 1.6], speed: [7, 9], dir: 'tan', tex: 'streak', stretch: 0.2, maxLen: 3.2, size: [0.1, 0.08, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#c8e0ff'] },
      { at: (I, h) => I.st.cup || [h.x, h.y, h.z + 3], shape: { k: 'shell', r: 6 }, rate: 90, life: [0.5, 0.8], speed: [8, 12], dir: 'in', tex: 'streak', stretch: 0.12, maxLen: 1.6, size: [0.05, 0.04], alpha: [0, 1, 0.5], pick: ['#ffffff', '#c8b0ff', '#ff8ad8'], when: (I) => (I.st.fall > 0 && I.st.fall < 1 ? 1 : 0) },
      { at: (I, h) => I.st.cup || [h.x, h.y, h.z + 3], shape: { k: 'sphere', r: 0.2 }, rate: 900, life: [0.7, 1.4], speed: [6, 16], drag: 1.2, tex: 'star', size: [0.3, 0.2, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#c8b0ff', '#8ad0ff', '#ffb0e0', '#ffe8a0'], when: banging },
      { kind: 'ring', at: (I, h) => I.st.cup || [h.x, h.y, h.z + 3], axis: () => A.FX.V.plane([0, C, S]), fire: (I) => { const b = banging(I), f = b && !I.st._bb; I.st._bb = b; return f; }, life: 1.8, r: [0.5, 14], alpha: [0.8, 0.3, 0], width: [0.3, 0.1, 0.02], color: ['#ffffff', '#d8a0ff', '#4a2aff'] },
      { kind: 'ring', ground: 1, fire: (I) => { const b = banging(I), f = b && !I.st._bg; I.st._bg = b; return f; }, life: 2.2, r: [1, 12], alpha: [0.6, 0.25, 0], width: [0.2, 0.08, 0.02], color: ['#ffffff', '#b48cff', '#2a1a6a'] },
    ];
    SIG.cosmogenesis = {
      vfx: cgVfx,
      reach: { rx: 16, up: 24, dn: 12 },
      plateZ: 15.5,
      view: { k: 0.36, y: -5.5 },
      init(I, st) { st.ct = TB + 6; st.fall = 0; st.open = 1; st.life = 6; st.nb = 1; st.cup = null; },
      tint(I) { const f = I.st.flash || 0; return { c: f > 0.3 ? [255, 255, 255] : [150, 120, 255], k: 0.75 + f }; },
      light(I) { const st = I.st; return { r: 11 + (st.flash || 0) * 18, c: st.flash > 0.2 ? '#ffffff' : '#b48cff', f: 0.9 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct = (st.ct + dt) % PER;
        const ct = st.ct;
        // the fall: from CB the galaxy winds into your hands; at TB the bang
        st.fall = ct > CB && ct < TB ? K.ease((ct - CB) / (TB - CB - 0.5)) : 0;
        st.life = ct >= TB ? ct - TB : ct + (PER - TB);
        st.open = ct >= TB ? Math.min(1, 1 - Math.exp(-(ct - TB) * 3.5)) : st.fall >= 1 ? 0 : 1;
        st.flash = ct > TB && ct < TB + 1.2 ? Math.pow(1 - (ct - TB) / 1.2, 2) : 0;
        st.nb = ct >= TB ? K.ease((ct - TB - 2.5) / 1.5) : ct < CB ? 1 : 1 - K.ease((ct - CB) / 1.2);
        // where your cupped hands are
        const hl = K.hand(h, -1), hr = K.hand(h, 1);
        st.cup = [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2, (hl[2] + hr[2]) / 2 + 0.25];
        // star-dust rising off you while it all turns
        if (st.fall === 0 && st.life > 2) {
          st.ms = (st.ms || 0) + dt * 6 * I.q;
          while (st.ms > 1) { st.ms -= 1; const p = K.chest(h, A.rnd(-1, 0.3), A.rnd(-2, 1.5)); I.add({ x: p[0] + A.rnd(-1.4, 1.4), y: p[1], z: p[2], vz: A.rnd(0.4, 1.0), life: A.rnd(1.6, 2.6), sz: A.rnd(0.05, 0.09), add: 1, col: ['#b48cff', '#5ad8ff', '#ff5ab8', '#ffffff'][Math.floor(Math.random() * 4)], draw: moteDraw }); }
        }
      },
      // the fall: your hands come together in front of you; the bang throws them wide
      pose(I) {
        const st = I.st, ct = st.ct, cur = (I.mant && I.mant.cur) || {};
        const cup = ct > CB - 0.4 && ct < TB ? K.ease((ct - CB + 0.4) / 0.9) : 0;
        const fl = ct >= TB && ct < TB + 1.8 ? Math.sin(Math.PI * Math.min(1, (ct - TB) / 1.8)) : 0;
        if (!cup && !fl) return null;
        const mix = (k, v) => (cur[k] === undefined ? 0 : cur[k]) * (1 - cup) + v * cup;
        return { armL: mix('armL', 1.25) + 0.5 * fl, armR: mix('armR', 1.25) + 0.3 * fl, armLside: mix('armLside', 0.16) + 1.2 * fl, armRside: mix('armRside', -0.16) - 1.2 * fl, look: mix('look', -0.35) + 0.6 * fl, headYaw: mix('headYaw', 0), lean: mix('lean', 0.08) - 0.18 * fl };
      },
      ground(ctx, I, h) {
        const st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx);
        K.glow(ctx, '#7a4aff', 0, 0, 3.2, 0.35 * st.open);
        K.norm(ctx); ctx.restore();
      },
      back(ctx, I, h) { galaxy(ctx, I, h, false); planets(ctx, I, h, false); },
      front(ctx, I, h) { galaxy(ctx, I, h, true); planets(ctx, I, h, true); },
      post(ctx, I, h) {
        const st = I.st, ct = st.ct, t = I.t, cp = st.cup || [h.x, h.y, h.z + 3];
        const cx = cp[0], cy = BY(cp[1], cp[2]);
        if (ct > CB && ct < TB) {
          // one point of light in your hands, and everything leaning towards it
          const k = K.ease((ct - CB) / (TB - CB));
          K.add(ctx);
          ctx.strokeStyle = A.rgb('#dcd2ff', 0.45 * k); ctx.lineWidth = 0.035;
          for (let i = 0; i < 18; i++) {
            const a = A.hash(i * 3 + Math.floor(ct * 5)) * TAU, r0 = 2 + ((ct * 5 + i * 0.3) % 1) * 7;
            ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r0 * 0.6, cy + Math.sin(a) * r0 * 0.6); ctx.stroke();
          }
          K.glow(ctx, '#ffffff', cx, cy, 0.4 + k * 0.9, (0.5 + 0.5 * Math.sin(t * (10 + k * 30))) * k);
          ctx.fillStyle = A.rgb('#ffffff', k); K.flare(ctx, cx, cy, 0.3 + k * 1.3, 0.07, 0); ctx.fill();
          K.norm(ctx);
        }
        if (st.flash > 0) {
          // the bang: light, and rings running out in the plane of the new galaxy
          const k = 1 - st.flash, pl = plane(I, h);
          K.add(ctx);
          K.glow(ctx, '#ffffff', cx, cy, 2.5 + k * 14, st.flash);
          K.glow(ctx, '#e0d0ff', cx, cy, 7 + k * 20, st.flash * 0.55);
          ctx.save();
          ctx.transform(pl.u[0], pl.u[1] * S - pl.u[2] * C, pl.v[0], pl.v[1] * S - pl.v[2] * C, pl.c[0], BY(pl.c[1], pl.c[2]));
          for (let i = 0; i < 3; i++) { ctx.strokeStyle = A.rgb(['#ffffff', '#b48cff', '#5ad8ff'][i], st.flash * 0.8); ctx.lineWidth = 0.35 - i * 0.08; ctx.beginPath(); ctx.arc(0, 0, Math.max(0.05, 1 + k * 16 - i * 0.6), 0, TAU); ctx.stroke(); }
          ctx.restore();
          K.norm(ctx);
        }
      },
    };
  }
  // =====================================================================
  // EMPYREAN — a rose window of the highest heaven, and a floor of cloud
  // =====================================================================
  {
    const WZ = 6.8, WY = -2.8, WR = 4.3, WS = 0.62, LB = [2.0, 1.4, 0.95];
    const GLASS = ['#ffc040', '#fff0b8', '#ff9a86', '#ffc040', '#96c0ff', '#fff0b8'];
    // the colours the window throws on the cloud: deeper than the glass looks
    const JEWEL = ['#ff5a6e', '#ffc848', '#5a86ff', '#ffc848', '#ff8a4a', '#7a6aff'];
    // a nave of light round you: pillars, and pointed arches between them
    const NP = 8, PR = 7.4, PH = 6.6, AH = 1.9;
    const PIL = [];
    for (let k = 0; k < NP; k++) { const a = Math.PI / NP + (k / NP) * TAU; PIL.push({ x: Math.cos(a) * PR, y: Math.sin(a) * PR * 0.82 }); }
    const PUFFS = [];
    { const rr = K.rng(91); for (let i = 0; i < 30; i++) PUFFS.push({ a: (i / 30) * TAU + rr() * 0.2, r: 2.0 + rr() * 2.8, s: 0.55 + rr() * 0.6, z: rr() * 0.3 }); }
    // ---- particle layers: a floor of real cloud drifting slowly round you (matter, outside the
    // glow), light catching the cloud tops, feathers drifting down, gold dust hanging in the air,
    // and flecks of coloured light falling from the glass
    const ON = (I, h) => [h.x, h.y, h.z];
    const WIN = (I, h) => { const st = I.st, l = st.L && st.L.find((q) => q.part === 0); if (!l) return [h.x, h.y - 2, h.z + 5]; const hd = K.head(h, 0.15); return [l.x, l.y, hd[2]]; };
    const emVfx = () => [
      { kind: 'glow', side: -1, at: WIN, r: 6.5, sy: 1, color: '#ffe6a0', alpha: 0.12 },
      { add: 0, solid: 1, local: 1, at: ON, shape: { k: 'ring', r: 5.4, r0: 2.4 }, rate: 8, prewarm: 6, life: [4, 5.5], orbit: 0.12, speed: [0.02, 0.08], dir: 'up', tex: 'puff', size: [0.6, 0.95, 1.05], sj: [0.7, 1.3], alpha: [0, 0.85, 0.8, 0], pick: ['#f4f6ff', '#e8ecfa', '#fff4e8'] },
      { add: 0, solid: 1, local: 1, at: ON, shape: { k: 'ring', r: 6, r0: 2.6 }, rate: 5, prewarm: 6, life: [4, 5.5], orbit: 0.1, speed: [0.02, 0.06], dir: 'up', tex: 'smoke', size: [1.4, 2.2, 2.4], alpha: [0, 0.5, 0.42, 0], pick: ['#e4e8f8', '#f4eee4'] },
      { local: 1, at: ON, shape: { k: 'ring', r: 5, r0: 1.8 }, rate: 8, life: [0.6, 1.2], tex: 'glint', size: [0, 0.26, 0], alpha: [0, 0.9, 0], color: ['#fff0c0'] },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 8], shape: { k: 'cyl', r: 5, h: 2 }, rate: 2.5, life: [4, 5.5], speed: [0.3, 0.5], dir: 'down', spread: 0.6, tex: 'feather', size: 0.3, sj: [0.7, 1.2], alpha: [0, 1, 1, 0], pick: ['#ffffff', '#fff4dc', '#ffe8b8'], rot: [0, TAU], spin: [-1.5, 1.5] },
      { local: 1, at: ON, shape: { k: 'cyl', r: 5, r0: 1, h: 8 }, rate: 14, life: [2, 3.5], speed: [0.05, 0.2], dir: 'up', spread: 1, tex: 'dust', size: 0.06, alpha: [0, 1, 0], pick: ['#fff0a0', '#ffe6a0', '#ffffff'] },
      { side: -1, at: WIN, shape: { k: 'disk', r: WR * WS * 0.9, axis: () => A.FX.V.plane([0, C, S]) }, rate: 10, life: [1.6, 2.4], speed: [0.4, 0.8], dir: 'down', tex: 'spark', size: [0.1, 0.08, 0], alpha: [0, 1, 0], pick: JEWEL },
    ];
    SIG.empyrean = {
      vfx: emVfx,
      reach: { rx: 16, up: 22, dn: 10 },
      plateZ: 16.6,
      view: { k: 0.48, y: -5.4 },
      init(I, st) { st.m = 0; st.calm = 0; st.still = 0; st.toll = 2.5; st.rings = []; st.fl = 0; st.L = []; st.c = [0, 0]; },
      tint() { return { c: [255, 246, 224], k: 0.5, e: 0.42 }; },
      light() { return { r: 14, c: '#ffe6a0', f: 1 }; },
      update(I, dt, h) {
        const st = I.st;
        // the window's three layers, behind your head, at three depths
        const hd = K.head(h, 0.15), d = K.dirs(h);
        st.L = LB.map((b, part) => { const x = hd[0] - d.fx * b, y = hd[1] - d.fy * b; return { part, x, y, sy: BY(y, hd[2]), f: y >= h.y }; }).sort((p, q) => p.y - q.y);
        st.c = [st.L.find((l) => l.part === 0).x, st.L.find((l) => l.part === 0).sy];
        st.still = h.moving > 0.12 ? 0 : st.still + dt;
        st.calm = st.still > 0.1 || st.calm < 0.82 ? Math.min(1, st.calm + dt * 1.6) : Math.max(0.82, st.calm - dt * 1.2);
        // the bell: a ring of gold across the ground, and the window flares
        st.toll -= dt; st.fl = Math.max(0, st.fl - dt * 1.4);
        if (st.toll <= 0) { st.toll = 6.5; st.rings.push({ age: 0 }); st.fl = 1; }
        for (const r of st.rings) r.age += dt;
        st.rings = st.rings.filter((r) => r.age < 2.2);
        st.m += dt * 10 * I.q;
        while (st.m > 1) {
          st.m -= 1;
          const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 5;
          I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.7, z: h.z + A.rnd(0.2, 1), vz: A.rnd(0.5, 1.1), life: A.rnd(2.5, 4), sz: A.rnd(0.04, 0.08), add: 1, post: 1, fin: 0.6, draw: moteDraw });
        }
      },
      ground(ctx, I, h) {
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 4.6);
        g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(0.7, 'rgba(244,246,255,0.34)'); g.addColorStop(1, 'rgba(240,244,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, TAU); ctx.fill();
        K.add(ctx); K.glow(ctx, '#ffe6a0', 0, -0.8, 3.4, 0.3); K.norm(ctx);
        ctx.restore();
        // the rose window, thrown down on the cloud in coloured light
        const t = I.t, st = I.st, vis = 0.45 + 0.55 * st.calm;
        ctx.save(); K.ground(ctx, h.x, h.y + 0.3, h.z); ctx.scale(1.1, 1.1); ctx.rotate(t * 0.03);
        ctx.globalCompositeOperation = 'multiply';
        for (let k = 0; k < 12; k++) {
          ctx.save(); ctx.rotate((k / 12) * TAU); lancet(ctx);
          ctx.globalAlpha = 0.62 * vis; ctx.fillStyle = JEWEL[k % JEWEL.length]; ctx.fill();
          ctx.restore();
        }
        ctx.rotate(-t * 0.08);
        for (let k = 0; k < 6; k++) {
          ctx.save(); ctx.rotate((k / 6) * TAU);
          ctx.beginPath(); ctx.moveTo(0.98, 0); ctx.bezierCurveTo(1.2, -0.95, 2.05, -0.75, 2.08, 0); ctx.bezierCurveTo(2.05, 0.75, 1.2, 0.95, 0.98, 0); ctx.closePath();
          ctx.globalAlpha = 0.42 * vis; ctx.fillStyle = k % 2 ? '#ffb030' : '#6a9aff'; ctx.fill();
          ctx.restore();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'lighter';
        K.glow(ctx, '#fff0c0', 0, 0, 1.6, 0.4 * vis);
        ctx.restore();
        // the bell's rings
        ctx.save(); K.ground(ctx, h.x, h.y, h.z); K.add(ctx);
        for (const r of st.rings) {
          const k = r.age / 2.2, rr = 1 + K.ease(k) * 15;
          ctx.strokeStyle = A.rgb('#ffd890', (1 - k) * 0.6); ctx.lineWidth = 0.5 * (1 - k) + 0.05;
          ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke();
          ctx.strokeStyle = A.rgb('#ffffff', (1 - k) * 0.7); ctx.lineWidth = 0.08;
          ctx.beginPath(); ctx.arc(0, 0, rr - 0.3, 0, TAU); ctx.stroke();
        }
        K.norm(ctx); ctx.restore();
        nave(ctx, I, h, false);
      },
      back(ctx, I, h) {
        for (const l of I.st.L) if (!l.f) drawWindow(ctx, I, [l.x, l.sy], l.part, 1);
        if (I.st.fl > 0) { K.add(ctx); K.glow(ctx, '#fff4d0', I.st.c[0], I.st.c[1], WR * WS * 2.2, 0.45 * I.st.fl); K.norm(ctx); }
      },
      front(ctx, I, h) { for (const l of I.st.L) if (l.f) drawWindow(ctx, I, [l.x, l.sy], l.part, 0.5); nave(ctx, I, h, true); },
      post(ctx, I, h) {
        // light falling from the window, through the air, to the cloud floor
        const [cx, cy] = I.st.c, t = I.t, fy = BY(h.y, h.z);
        K.add(ctx);
        for (let k = 0; k < 7; k++) {
          const a = Math.PI * (0.22 + k * 0.093), ox = Math.cos(a) * WR * WS * 0.55, oy = Math.sin(a) * WR * WS * 0.55;
          const x0 = cx + ox, y0 = cy + oy, x1 = h.x + (k - 3) * 1.5, y1 = fy + 2.2 + Math.abs(k - 3) * 0.3;
          const al = 0.1 + 0.06 * Math.sin(t * 0.9 + k * 1.7);
          const g = ctx.createLinearGradient(x0, y0, x1, y1);
          g.addColorStop(0, A.rgb('#fff0c0', al * 1.6)); g.addColorStop(1, A.rgb('#fff0c0', 0));
          ctx.fillStyle = g;
          const w0 = 0.22, w1 = 0.8;
          ctx.beginPath(); ctx.moveTo(x0 - w0, y0); ctx.lineTo(x1 - w1, y1); ctx.lineTo(x1 + w1, y1); ctx.lineTo(x0 + w0, y0); ctx.closePath(); ctx.fill();
        }
        K.glow(ctx, '#fff6d8', cx, cy, WR * WS * 0.5, 0.3);
        K.norm(ctx);
      },
    };
    // pillars rise out of the cloud while you stand still; arches spring between them once they're up
    function nave(ctx, I, h, front) {
      const st = I.st, t = I.t, z0 = h.z;
      const hgt = (k) => PH * K.ease(cl(st.calm * 1.6 - (k % 4) * 0.12)) , up = (k) => hgt(k) / PH;
      for (let k = 0; k < NP; k++) {
        const p = PIL[k];
        if ((p.y >= 0) !== front) continue;
        const u = up(k);
        if (u < 0.02) continue;
        const x = h.x + p.x, yb = BY(h.y + p.y, z0), yt = BY(h.y + p.y, z0 + hgt(k)), w = 0.5;
        const al = front ? 0.42 : 0.82;
        const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
        g.addColorStop(0, A.rgb('#c8b088', al)); g.addColorStop(0.4, A.rgb('#fff8e8', al)); g.addColorStop(1, A.rgb('#b89c70', al));
        ctx.fillStyle = g; ctx.fillRect(x - w, yt, w * 2, yb - yt);
        ctx.strokeStyle = A.rgb('#8a7040', al * 0.6); ctx.lineWidth = 0.025;
        for (const fx of [-0.24, -0.08, 0.08, 0.24]) { ctx.beginPath(); ctx.moveTo(x + fx, yt + 0.3); ctx.lineTo(x + fx, yb - 0.25); ctx.stroke(); }
        ctx.fillStyle = A.rgb('#fff8e8', al); ctx.beginPath(); ctx.ellipse(x, yb, w, w * S, 0, 0, Math.PI); ctx.fill();
        for (const [yy, ww, hh, top] of [[yb, w + 0.14, 0.26, 0], [yt, w + 0.2, 0.32, 1]]) {
          const gg = ctx.createLinearGradient(x - ww, 0, x + ww, 0); gg.addColorStop(0, A.rgb('#a87a2a', al + 0.15)); gg.addColorStop(0.4, A.rgb('#ffe9a8', al + 0.15)); gg.addColorStop(1, A.rgb('#8a6420', al + 0.15));
          ctx.fillStyle = gg; const y0 = top ? yy - hh : yy - hh * 0.6; ctx.fillRect(x - ww, y0, ww * 2, hh);
          ctx.beginPath(); ctx.ellipse(x, y0 + hh, ww, ww * S * 0.5, 0, 0, Math.PI); ctx.fill();
          ctx.fillStyle = A.rgb('#fff2c8', al + 0.15); ctx.beginPath(); ctx.ellipse(x, y0, ww, ww * S * 0.5, 0, 0, TAU); ctx.fill();
        }
        K.add(ctx); ctx.fillStyle = A.rgb('#ffe6a0', 0.25 * u); ctx.fillRect(x - 0.05, yt, 0.1, yb - yt); K.glow(ctx, '#ffe6a0', x, yt, 0.9, 0.4 * u); K.norm(ctx);
      }
      // arches between neighbours, once both are standing
      ctx.lineCap = 'round';
      for (let k = 0; k < NP; k++) {
        const a = PIL[k], b = PIL[(k + 1) % NP], u = Math.min(up(k), up(k + 1));
        if (u < 0.9 || ((a.y + b.y) / 2 >= 0) !== front) continue;
        const ka = cl((u - 0.9) / 0.1), za = z0 + PH;
        const pts = [];
        for (let i = 0; i <= 16; i++) { const s = i / 16, e = Math.pow(1 - Math.abs(2 * s - 1), 0.55); pts.push([h.x + A.lerp(a.x, b.x, s), BY(h.y + A.lerp(a.y, b.y, s), za + AH * e)]); }
        const line = () => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); };
        line(); ctx.strokeStyle = A.rgb('#efe2c2', (front ? 0.45 : 0.85) * ka); ctx.lineWidth = 0.42; ctx.stroke();
        line(); ctx.strokeStyle = A.rgb('#a08850', (front ? 0.3 : 0.6) * ka); ctx.lineWidth = 0.05; ctx.stroke();
        K.add(ctx); line(); ctx.strokeStyle = A.rgb('#ffd890', 0.6 * ka); ctx.lineWidth = 0.12; ctx.stroke(); K.norm(ctx);
        // a little light at the keystone
        const top = pts[8]; K.add(ctx); K.glow(ctx, '#fff0c0', top[0], top[1], 0.6, 0.5 * ka * (0.7 + 0.3 * Math.sin(t * 2 + k))); K.norm(ctx);
      }
      ctx.lineCap = 'butt';
    }
    function lancet(ctx) {
      ctx.beginPath(); ctx.moveTo(2.38, -0.5); ctx.lineTo(3.35, -0.74); ctx.quadraticCurveTo(3.72, -0.66, 3.9, 0); ctx.quadraticCurveTo(3.72, 0.66, 3.35, 0.74); ctx.lineTo(2.38, 0.5); ctx.quadraticCurveTo(2.3, 0, 2.38, -0.5); ctx.closePath();
    }
    // the window is three layers at different depths behind you: the outer ring of lancets, the
    // inner rose, the sun at the centre. They slide against each other as you turn.
    function drawWindow(ctx, I, c, part, al) {
      const t = I.t, [cx, cy] = c;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(WS, WS);
      if (part === 0) { K.add(ctx); K.glow(ctx, '#ffe6a0', 0, 0, WR * 1.5, 0.4 * al); K.norm(ctx); }
      ctx.globalAlpha = al;
      if (part === 0) {
      // stone tracery ring
      ctx.fillStyle = '#efe2c2'; ctx.strokeStyle = '#8a7040'; ctx.lineWidth = 0.05;
      ctx.beginPath(); ctx.arc(0, 0, WR, 0, TAU); ctx.arc(0, 0, WR - 0.36, 0, TAU, true); ctx.fill('evenodd'); ctx.stroke();
      for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * (WR - 0.18), Math.sin(a) * (WR - 0.18), 0.09, 0, TAU); ctx.fillStyle = '#c8a860'; ctx.fill(); }
      // backing so the glass reads against bright ground
      ctx.fillStyle = '#3a2a14'; ctx.beginPath(); ctx.arc(0, 0, WR - 0.36, 0, TAU); ctx.fill();
      // outer lancets
      const ro = t * 0.03;
      for (let k = 0; k < 12; k++) {
        const a = ro + (k / 12) * TAU;
        ctx.save(); ctx.rotate(a);
        lancet(ctx);
        const g = ctx.createLinearGradient(2.3, 0, 3.9, 0);
        const gc = GLASS[k % GLASS.length];
        g.addColorStop(0, A.rgb(A.mul(A.hex(gc), 0.75))); g.addColorStop(0.6, gc); g.addColorStop(1, '#fffaf0');
        ctx.fillStyle = g; ctx.fill();
        // light wave running outward through the glass
        const wave = Math.pow(Math.max(0, Math.sin(t * 1.1 - k * 0.52)), 3);
        if (wave > 0.02) { K.add(ctx); ctx.fillStyle = A.rgb('#ffffff', wave * 0.45); ctx.fill(); K.norm(ctx); }
        ctx.strokeStyle = '#5a4018'; ctx.lineWidth = 0.07; ctx.stroke();
        ctx.lineWidth = 0.04;
        ctx.beginPath(); ctx.moveTo(2.36, 0); ctx.lineTo(3.3, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(2.85, -0.62); ctx.lineTo(2.85, 0.62); ctx.stroke();
        ctx.beginPath(); ctx.arc(3.52, 0, 0.17, 0, TAU); ctx.fillStyle = '#fff6d8'; ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      }
      if (part === 1) {
      // inner stone band
      ctx.fillStyle = '#efe2c2'; ctx.strokeStyle = '#8a7040'; ctx.lineWidth = 0.04;
      ctx.beginPath(); ctx.arc(0, 0, 2.32, 0, TAU); ctx.arc(0, 0, 2.12, 0, TAU, true); ctx.fill('evenodd'); ctx.stroke();
      // inner rose of six petals, turning the other way
      const ri = -t * 0.05;
      for (let k = 0; k < 6; k++) {
        ctx.save(); ctx.rotate(ri + (k / 6) * TAU);
        ctx.beginPath(); ctx.moveTo(0.98, 0); ctx.bezierCurveTo(1.2, -0.95, 2.05, -0.75, 2.08, 0); ctx.bezierCurveTo(2.05, 0.75, 1.2, 0.95, 0.98, 0); ctx.closePath();
        const g = ctx.createRadialGradient(1.6, 0, 0.1, 1.6, 0, 0.9);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, k % 2 ? '#ffe08a' : '#c8e0ff'); g.addColorStop(1, '#c89030');
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = '#5a4018'; ctx.lineWidth = 0.06; ctx.stroke();
        ctx.restore();
      }
      }
      if (part === 2) {
      // the centre: a sun of eight points
      ctx.fillStyle = '#efe2c2'; ctx.beginPath(); ctx.arc(0, 0, 0.95, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8a7040'; ctx.stroke();
      const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.8);
      cg.addColorStop(0, '#ffffff'); cg.addColorStop(1, '#ffd06a');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, 0.8, 0, TAU); ctx.fill();
      ctx.fillStyle = '#c88a20';
      ctx.beginPath();
      for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU + t * 0.1, r = k % 2 ? 0.3 : 0.74; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 0.22, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
    function clouds(ctx, I, h, front) {
      const t = I.t;
      for (const p of PUFFS) {
        const a = p.a + t * 0.04, pr = p.r * 0.9, y = Math.sin(a) * pr * 0.8;
        if ((y >= 0) !== front) continue;
        const x = h.x + Math.cos(a) * pr, by = BY(h.y + y, h.z + p.z + 0.25);
        const s = p.s * 0.62;
        ctx.fillStyle = 'rgba(200,208,232,0.9)';
        ctx.beginPath(); ctx.ellipse(x, by + s * 0.25, s * 1.25, s * 0.35, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.96)';
        ctx.beginPath(); ctx.arc(x - s * 0.55, by, s * 0.55, 0, TAU); ctx.arc(x + s * 0.5, by + s * 0.05, s * 0.5, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(x, by - s * 0.25, s * 0.68, 0, TAU); ctx.fill();
        K.add(ctx); K.glow(ctx, '#ffe6a0', x, by - s * 0.3, s * 1.1, 0.18); K.norm(ctx);
      }
    }
    function moteDraw(ctx, p, bx, by, a) { K.glow(ctx, '#ffe6a0', bx, by, p.sz * 6, a * 0.7); ctx.fillStyle = A.rgb('#ffffff', a); ctx.fillRect(bx - p.sz * 0.5, by - p.sz * 0.5, p.sz, p.sz); }
  }
})();
