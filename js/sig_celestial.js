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
  // PRIMORDIAL — you have not been born yet. A cosmic egg is round you: two solid halves of black
  // shell, thick and gold at the break, and the whole inside of it is sky — clouds of the first
  // nebula moving over the wall, and the first star burning at the top of it over your head. Gold
  // runs in the cracks and brightens with a heartbeat. Four new worlds circle it on one tilted
  // plane, each turning, each lit on the side that faces the egg. Walk and the halves draw in round
  // you and you curl up; stand still and they swing open like doors and you unfurl.
  // =====================================================================
  {
    const F = K.surf, RH = 3.8, RV = 5.6, NT = 11, NP = 16;
    // the broken edges: the back seam is a hairline crack, the front a big jagged hole
    const ZB = [], ZF = [];
    for (let j = 0; j <= NP; j++) { ZB.push((A.hash(j * 3.7) - 0.5) * 0.22); ZF.push(0.42 + A.hash(j * 5.3) * 0.38 + (j % 2) * 0.16); }
    // stars hung inside the egg, at real depths round you
    const INSIDE = [];
    for (let k = 0; k < 40; k++) INSIDE.push({ a: A.hash(k * 1.7) * TAU, r: 1.4 + A.hash(k * 2.3) * 1.9, z: (A.hash(k * 3.1) * 2 - 1) * 4, s: 0.03 + A.hash(k * 4.9) * 0.05, c: ['#ffffff', '#ffe0b0', '#d0e8ff', '#ffc8f0'][k % 4], ph: A.hash(k) * TAU });
    // cracks run in from the broken edge, from corner to corner of the shell's own facets
    const CRACK = [];
    { const rr = K.rng(63); for (let n = 0; n < 6; n++) { let j = 1 + Math.floor((n + rr()) * (NP - 2) / 6), i = NT; const P = [[j, i]], len = 4 + Math.floor(rr() * 7); for (let q = 0; q < len && i > 1; q++) { if (rr() < 0.75) i--; j = Math.max(1, Math.min(NP - 1, j + Math.floor(rr() * 3) - 1)); P.push([j, i]); if (q === 2 && rr() < 0.7) { const B = [[j, i]]; let bj = j, bi = i; for (let w = 0; w < 3 && bi > 1; w++) { bi--; bj = Math.max(1, Math.min(NP - 1, bj + (rr() < 0.5 ? 1 : -1))); B.push([bj, bi]); } CRACK.push(B); } } CRACK.push(P); } }
    // the sky on the inside wall: a warm nebula and a cold one, mixed by a third cloud
    const WARM = F.ramp([[0, '#0b0524'], [0.3, '#34106e'], [0.52, '#a01c8c'], [0.7, '#ff4f7a'], [0.86, '#ffb45c'], [1, '#fff3d0']]), COLD = F.ramp([[0, '#060a2a'], [0.35, '#123a96'], [0.6, '#1c8ed8'], [0.82, '#5cf0e0'], [1, '#f0fffa']]);
    const smp = (m, la, lo) => { const x = ((lo % 1) + 1) % 1 * 256, i = x | 0, f = x - i, r = Math.max(0, Math.min(127, (la * 128) | 0)) * 256; return m[r + i] * (1 - f) + m[r + ((i + 1) & 255)] * f; };
    // one half of the shell (side -1 left, 1 right) as quads in the world, with which way each faces
    function shell(I, h, side, out) {
      const st = I.st, d = K.dirs(h), E = st.E, t = I.t;
      const psi = st.open, gap = 0.2 + 0.55 * st.calm, sc = 1 + st.beat * 0.02;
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
        for (let i = 0; i <= NT; i++) { const th = A.lerp(th0(j), th1(j), i / NT); row.push(P(th, ph, 1)); if (i === NT || i === 0) rowi.push(P(th, ph, 0.86)); }
        V.push(row); VI.push(rowi);
      }
      st.V[side < 0 ? 0 : 1] = V;
      const cx = E[0], cy = E[1], cz = E[2];
      const face = (a, b, c, e, kind, la, lo) => {
        const mx = (a[0] + b[0] + c[0] + e[0]) / 4, my = (a[1] + b[1] + c[1] + e[1]) / 4, mz = (a[2] + b[2] + c[2] + e[2]) / 4;
        // the normal, turned to point out of the egg
        const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = e[0] - b[0], vy = e[1] - b[1], vz = e[2] - b[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        if (nx * (mx - cx) + ny * (my - cy) + nz * (mz - cz) < 0) { nx = -nx; ny = -ny; nz = -nz; }
        out.push({ p: [a, b, c, e], d: my * C + mz * S, f: my >= h.y, vis: ny * C + nz * S, n: [nx, ny, nz], kind, la, lo });
      };
      for (let j = 0; j < NP; j++) for (let i = 0; i < NT; i++) face(V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i], 0, 0.06 + 0.88 * (j + 0.5) / NP, (side > 0 ? 0.5 : 0) + (i + 0.5) / NT * 0.42);
      // thickness along both broken edges
      for (let j = 0; j < NP; j++) for (const e of [0, 1]) { const i = e ? NT : 0; face(V[j][i], VI[j][e], VI[j + 1][e], V[j + 1][i], 1, j / NP, e); }
    }
    function drawShell(ctx, I, h, front) {
      const st = I.st, t = I.t;
      if (!front || st.shT !== I.t) { st.sh = []; shell(I, h, -1, st.sh); shell(I, h, 1, st.sh); st.sh.sort((p, q) => p.d - q.d); st.shT = I.t; }
      // (what is in front of you goes thin while it is shut, so you can still be seen in there)
      const ga = front ? 0.5 + 0.42 * st.calm : 1, W1 = F.soft('cloud', 4), W2 = F.soft('gran', 6), star = [st.E[0], st.E[1] - 0.2, st.E[2] + 2.9];
      ctx.lineJoin = 'round';
      if (!front) { ctx.fillStyle = '#1c0f3c'; ctx.beginPath(); for (const f of st.sh) { if (f.f) continue; const q = f.p; for (let k = 0; k < 4; k++) { const x = q[k][0], y = BY(q[k][1], q[k][2]); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); } ctx.fill('nonzero'); }
      for (const f of st.sh) {
        if (f.f !== front) continue;
        const q = f.p, m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2, (q[0][2] + q[2][2]) / 2]; let col;
        // how near it is to the first star, and so how brightly lit
        const ds = Math.hypot(m[0] - star[0], m[1] - star[1], m[2] - star[2]), lit = 1 / (1 + ds * ds * 0.045);
        if (f.kind === 1) { const l = 0.62 + 0.5 * lit + 0.25 * st.beat + 0.2 * Math.sin(f.la * 40); const m = Math.min(1, l), w = Math.max(0, l - 1) * 0.8; col = [255 * m, 160 * m + 70 * w, 84 * m + 130 * w]; }
        else if (f.vis > 0) {
          // outside: black shell, a cold sheen where it turns away and a little light from above
          const L = Math.max(0, f.n[2] * 0.8 - f.n[0] * 0.35 + f.n[1] * 0.15), e = Math.pow(1 - Math.min(1, f.vis), 2), v = smp(W2, f.la, f.lo + 0.02 * t) / 255;
          col = [22 + 44 * L + 92 * e + 26 * v, 15 + 36 * L + 62 * e + 14 * v, 44 + 70 * L + 150 * e + 40 * v];
        } else {
          // inside: sky
          const v = Math.min(255, smp(W1, f.la, f.lo + t * 0.012) * (0.62 + 0.75 * lit) + 34 * st.beat), k = cl((smp(W2, f.la, f.lo * 0.7 - t * 0.008) / 255 - 0.38) * 3.4), a = F.at(WARM, v), b = F.at(COLD, v);
          col = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        }
        ctx.fillStyle = 'rgba(' + Math.min(255, col[0] | 0) + ',' + Math.min(255, col[1] | 0) + ',' + Math.min(255, col[2] | 0) + ',' + ga + ')';
        ctx.beginPath();
        for (let k = 0; k < 4; k++) { const x = q[k][0], y = BY(q[k][1], q[k][2]); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.closePath(); ctx.fill();
      }
      // gold in the cracks, and along the lip of the break
      K.add(ctx); ctx.lineCap = 'round';
      const path = new Path2D();
      for (const V of st.V) if (V) for (const P of CRACK) { let on = false; for (let k = 1; k < P.length; k++) { const a = V[P[k - 1][0]][P[k - 1][1]], b = V[P[k][0]][P[k][1]]; if (((a[1] + b[1]) / 2 >= h.y) !== front) { on = false; continue; } if (!on) path.moveTo(a[0], BY(a[1], a[2])); path.lineTo(b[0], BY(b[1], b[2])); on = true; } }
      const g = 0.45 + 0.55 * st.beat;
      ctx.strokeStyle = A.rgb('#ff9a3c', (0.3 * g + 0.08) * ga); ctx.lineWidth = 0.3; ctx.stroke(path); ctx.strokeStyle = A.rgb('#ffd98a', (0.5 + 0.4 * g) * ga); ctx.lineWidth = 0.06; ctx.stroke(path);
      ctx.beginPath(); for (const f of st.sh) { if (f.f !== front || f.kind !== 1 || !f.lo) continue; const a = f.p[0], b = f.p[3]; ctx.moveTo(a[0], BY(a[1], a[2])); ctx.lineTo(b[0], BY(b[1], b[2])); }
      ctx.strokeStyle = A.rgb('#ffe9b8', 0.6 + 0.4 * st.beat); ctx.lineWidth = 0.07; ctx.stroke();
      ctx.lineCap = 'butt'; K.norm(ctx);
    }
    // the stars hung inside it
    function inner(ctx, I, h, front) {
      const st = I.st, t = I.t, E = st.E, op = 0.5 + 0.5 * st.calm;
      K.add(ctx);
      for (const s of INSIDE) {
        const a = s.a + t * 0.08, x = E[0] + Math.cos(a) * s.r, y = E[1] + Math.sin(a) * s.r * 0.8 - 0.3, z = E[2] + s.z;
        if ((y >= h.y) !== front) continue;
        const k = 0.55 + 0.45 * Math.sin(t * 2.4 + s.ph); ctx.fillStyle = A.rgb(s.c, k * op); K.flare(ctx, x, BY(y, z), s.s * (2.2 + 2 * k), 0.2, 0); ctx.fill();
      }
      K.norm(ctx);
    }
    // the first star, burning at the top of the egg, and the few long rays that leave it
    const FSTAR = F.ramp([[0, '#c8307a'], [0.35, '#ff8a5a'], [0.6, '#ffd890'], [0.82, '#fffbe8'], [1, '#e8ffff']]), FA = F.curve((z) => 1), FU = F.curve((z) => 0.02 + 0.2 * z);
    const RAYS = [[-1.25, 10, 1.5, '#ff6ab0'], [-0.72, 13, 1.1, '#ffc46a'], [-0.24, 11.5, 0.9, '#7ae8ff'], [0.3, 13.5, 1.2, '#ffd890'], [0.8, 11, 1.4, '#9a7aff'], [1.32, 10, 1.3, '#5ad8ff']];
    const shaft = () => F.tex('pshaft', 48, 128, (u, v) => { const x = Math.abs(u * 2 - 1) / (0.16 + 0.84 * v); if (x >= 1) return null; return [255, 255, 255, Math.pow(1 - x, 1.4) * Math.min(1, v * 9) * Math.pow(1 - v, 1.3)]; });
    const TINT = {}; const tinted = (c) => TINT[c] || (TINT[c] = (() => { const cv = document.createElement('canvas'); cv.width = 48; cv.height = 128; const g = cv.getContext('2d'); g.drawImage(shaft(), 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, 48, 128); return cv; })());
    function firstStar(ctx, I, h, pass) {
      if (pass !== 'back') return;
      const st = I.st, t = I.t, E = st.E, x = E[0], y = BY(E[1] - 0.2, E[2] + 2.9), op = 0.35 + 0.65 * st.calm, R = 0.98 * (1 + 0.07 * st.beat);
      K.add(ctx);
      K.glow(ctx, '#ff9a6a', x, y, R * 4.4, (0.42 + 0.25 * st.beat) * op); K.glow(ctx, '#ffe0a0', x, y, R * 2.1, 0.5 * op);
      K.norm(ctx);
      const o = st.so || (st.so = F.orb(I.q < 0.6 ? 48 : 72));
      F.paint(o, { t, a: F.map('gran'), b: F.map('veins'), ra: t * 0.5, rb: -t * 0.35, ramp: FSTAR, az: FA, up: FU }); F.put(ctx, o, x, y, R);
      K.add(ctx); ctx.fillStyle = A.rgb('#fff6e0', 0.75 * op); K.flare(ctx, x, y, R * (2.5 + 0.5 * st.beat), 0.045, 0); ctx.fill(); K.norm(ctx);
    }
    // the four worlds: small shaded balls, turning, with their night side away from the egg
    const WORLD = [
      { r: 6.4, w: 0.36, s: 0.62, m: 'veins', n: 'gran', c: [[0, '#1a0806'], [0.45, '#5a1408'], [0.66, '#ff5a14'], [1, '#ffe890']] },
      { r: 7.9, w: 0.27, s: 1.08, m: 'bands', n: 'bands', ring: 1, c: [[0, '#7a4a8a'], [0.4, '#e0a0b0'], [0.7, '#ffe0b8'], [1, '#fff8ea']] },
      { r: 9.4, w: 0.21, s: 0.8, m: 'cloud', n: 'gran', c: [[0, '#04184a'], [0.48, '#0c5cb8'], [0.56, '#2aa86a'], [0.7, '#8ad070'], [0.85, '#ffffff'], [1, '#ffffff']] },
      { r: 10.9, w: 0.16, s: 0.7, m: 'gran', n: 'veins', c: [[0, '#1a5a7a'], [0.5, '#7ad8e8'], [0.8, '#e0fbff'], [1, '#ffffff']] },
    ];
    const WAZ = F.curve((z) => 1), WLZ = F.curve((z) => 0.55 + 0.45 * z), TLT = [0.2, -0.26];
    const wpos = (I, i) => { const q = WORLD[i], a = I.t * q.w + i * 1.72 + 0.4, x = Math.cos(a) * q.r, y = Math.sin(a) * q.r; return [I.st.E[0] + x, I.st.E[1] + y * 0.93, I.st.E[2] + x * TLT[0] - y * TLT[1] - 0.4]; };
    const night = () => F.tex('nightside', 64, 64, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r > 1) return null; const z = Math.sqrt(1 - r * r), l = -x * 0.86 + z * 0.5; return [6, 3, 26, cl(0.62 - l * 0.95) * 0.94 * cl((1 - r) * 32)]; });
    function worlds(ctx, I, h, front) {
      const st = I.st, t = I.t, O = st.wo || (st.wo = WORLD.map(() => F.orb(I.q < 0.6 ? 32 : 48))), L = WORLD.map((q, i) => [i, wpos(I, i)]).sort((a, b) => a[1][1] - b[1][1]), sx = st.E[0], sy = BY(st.E[1], st.E[2]);
      for (const [i, p] of L) {
        if ((p[1] >= h.y) !== front) continue;
        const q = WORLD[i], x = p[0], y = BY(p[1], p[2]), dir = Math.atan2(sy - y, sx - x);
        const ring = (near) => { if (!q.ring) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.36); ctx.scale(1, 0.34); for (const [r, w, c] of [[1.95, 0.34, 'rgba(255,214,170,0.85)'], [1.58, 0.2, 'rgba(190,130,170,0.8)']]) { ctx.strokeStyle = c; ctx.lineWidth = w * q.s; ctx.beginPath(); ctx.arc(0, 0, r * q.s, near ? 0 : Math.PI, near ? Math.PI : TAU); ctx.stroke(); } ctx.restore(); };
        ring(false);
        q.rp = q.rp || F.ramp(q.c);
        F.paint(O[i], { t, a: F.map(q.m), b: F.map(q.n), ra: t * (0.5 - i * 0.06), rb: t * (0.5 - i * 0.06), ramp: q.rp, az: WAZ, lz: WLZ }); F.put(ctx, O[i], x, y, q.s);
        ctx.save(); ctx.translate(x, y); ctx.rotate(dir + Math.PI); ctx.drawImage(night(), -q.s * 1.02, -q.s * 1.02, q.s * 2.04, q.s * 2.04); ctx.restore();
        ring(true);
      }
    }
    // the light of the clouds behind it all, and the star's long rays: laid together small, about 25
    // times a second, then drawn once. The egg and the worlds are cut out of the clouds' light, so it
    // never veils them; by day the clouds need none.
    function skyLight(ctx, I, h, pass) {
      if (pass !== 'back') return;
      const st = I.st, t = I.t, E = st.E, x = E[0], r = 13.2, yy = BY(E[1] - 1, E[2] + 1.4), N = 200, k = N / (2 * r), dk = h.preview ? 0.7 : A.Biomes && A.Biomes.darkness ? A.Biomes.darkness() : 0;
      if (!st.skc || !st.sh) return;
      const lc = st.skl || (st.skl = document.createElement('canvas')); if (lc.width !== N) lc.width = lc.height = N;
      if (Math.abs(t - (st.sklt || -9)) > 0.036) {
        st.sklt = t; const g = lc.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, N, N);
        if (dk > 0.05) { g.globalAlpha = Math.min(1, dk * 1.4) * (0.55 + 0.12 * st.beat); g.drawImage(st.skc, 0, 0, N, N); g.globalAlpha = 1; }
        g.setTransform(k, 0, 0, k, (r - x) * k, (r - yy) * k);
        if (dk > 0.05) {
          g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath();
          for (const f of st.sh) { const q = f.p, s1 = (q[1][0] - q[0][0]) * (BY(q[2][1], q[2][2]) - BY(q[0][1], q[0][2])) - (q[2][0] - q[0][0]) * (BY(q[1][1], q[1][2]) - BY(q[0][1], q[0][2])); for (let n = 0; n < 4; n++) { const v = q[s1 < 0 ? 3 - n : n], X = v[0], Y = BY(v[1], v[2]); n ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); }
          for (let i = 0; i < WORLD.length; i++) { const p = wpos(I, i), X = p[0], Y = BY(p[1], p[2]); g.moveTo(X + WORLD[i].s, Y); g.arc(X, Y, WORLD[i].s, 0, TAU); }
          g.fill();
        }
        g.globalCompositeOperation = 'lighter'; const sy = BY(E[1] - 0.2, E[2] + 2.9), op = 0.35 + 0.65 * st.calm;
        for (const [a, L, w, c] of RAYS) { g.save(); g.translate(x, sy); g.rotate(a + Math.PI + 0.06 * Math.sin(t * 0.4 + a * 5)); g.globalAlpha = op * (0.42 + 0.14 * Math.sin(t * 0.7 + a * 9) + 0.25 * st.beat); g.drawImage(tinted(c), -w, 0, w * 2, L); g.restore(); }
      }
      K.add(ctx); ctx.drawImage(lc, x - r, yy - r, r * 2, r * 2); K.norm(ctx);
    }
    // a round piece of the first night behind it all: clouds and stars, painted once, two sheets of it
    // turning slowly against each other so it has depth
    const SKY = (n) => F.tex('psky' + n, 320, 320, (u, v) => {
      const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y), ed = F.fbm(x * 2.6 + 9, y * 2.6 + n * 5, 3, 3), al = K.ease(cl((0.98 - r - (ed - 0.5) * 0.7) / 0.5));
      if (al < 0.01) return null;
      const w = F.fbm(x * 2 + 4, y * 2 + n * 7, 1, 3) * 2.2, d = F.fbm(x * 2.6 + w, y * 2.6 - w, n * 3, 4), k = cl((F.fbm(x * 1.5 + 8, y * 1.5, 5 + n, 3) - 0.4) * 4), e = cl((d - 0.36) * 2.3), A1 = F.at(WARM, e * 190), B1 = F.at(COLD, e * 180), st = F.noise(x * 95, y * 95, 3 + n) > 0.965 ? 190 * F.noise(x * 20, y * 20, 9) + 50 : 0;
      if (n) return [Math.min(255, A1[0] + (B1[0] - A1[0]) * k + st), Math.min(255, A1[1] + (B1[1] - A1[1]) * k + st), Math.min(255, A1[2] + (B1[2] - A1[2]) * k + st), al * cl(e * 1.7 + st / 160) * 0.8];
      return [Math.min(255, A1[0] * 0.75 + (B1[0] - A1[0]) * 0.75 * k + 8 + st), Math.min(255, A1[1] * 0.75 + (B1[1] - A1[1]) * 0.75 * k + 4 + st), Math.min(255, A1[2] * 0.75 + (B1[2] - A1[2]) * 0.75 * k + 26 + st), al * 0.9];
    });
    function sky(ctx, I, h) {
      const E = I.st.E, x = E[0], y = BY(E[1] - 1, E[2] + 1.4), t = I.t, b = 1 + 0.015 * I.st.beat;
      const st = I.st; if (!st.skc) { st.skc = document.createElement('canvas'); st.skc.width = st.skc.height = 320; st.skt = -9; }
      if (Math.abs(t - st.skt) > 0.12) { st.skt = t; const g = st.skc.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 320, 320); for (const [n, r, w] of [[0, 160, 0.016], [1, 148, -0.028]]) { g.setTransform(1, 0, 0, 1, 160, 160); g.rotate(t * w); g.drawImage(SKY(n), -r, -r, r * 2, r * 2); } }
      const r = 13.2 * b; ctx.drawImage(st.skc, x - r, y - r, r * 2, r * 2);
    }
    // the particle layers: stars lighting and being born in the first night, gold dust riding the
    // worlds' plane, a ring of creation thrown off at every heartbeat, matter drawn up off the floor
    // into it, comets falling in, and pieces of the shell drifting round it
    const PV = A.FX.V;
    const PE = (I) => I.st.E, PF = (I, h) => [I.st.E[0], I.st.E[1], h.z];
    const RB1 = PV.plane([-TLT[0], TLT[1], 1]), RBH = PV.plane([0, -0.32, 1]);
    const primVfx = () => [
      { kind: 'draw', solid: 1, draw: (ctx, I, h, pass) => { if (pass === 'solidBack') sky(ctx, I, h); worlds(ctx, I, h, pass === 'solidFront'); } },
      { kind: 'draw', draw: skyLight },
      { kind: 'draw', draw: firstStar },
      // clouds of it coming loose and drifting in front of the rest
      { local: 1, side: -1, at: PF, shape: { k: 'cyl', even: 1, r: 11, r0: 6.5, h: 11, fy: 0.45 }, rate: 1.8, lo: 1, prewarm: 9, life: [7, 10], orbit: 0.08, tex: 'nebula', size: [2.6, 3.6, 4], alpha: [0, 0.3, 0.22, 0], pick: ['#a0188a', '#1a52c0', '#5a28c0', '#10889a'] },
      { local: 1, at: (I) => { const E = PE(I); return [E[0], E[1], E[2] + 2]; }, shape: { k: 'shell', r: 12, r0: 6 }, rate: 34, prewarm: 2, life: [1, 2.6], tex: 'glint', size: [0, 0.42, 0], sj: [0.5, 1.5], alpha: [0, 1, 0], pick: ['#ffffff', '#ffe0c0', '#d8f0ff', '#ffd0ec'] },
      { at: (I) => { const E = PE(I); return [E[0], E[1], E[2] + 2]; }, shape: { k: 'shell', r: 11, r0: 7 }, burst: { n: 1, every: [0.6, 1.4] }, life: [0.7, 1.1], tex: 'star', size: [0, 1.5, 0.4, 0], alpha: [0, 1, 0.6, 0], pick: ['#ffc8e8', '#b8ecff', '#ffe8b0'] },
      // the worlds' paths, and gold dust along them
      ...WORLD.map((q) => ({ kind: 'band', at: (I) => [PE(I)[0], PE(I)[1], PE(I)[2] - 0.4], axis: () => RB1, r: q.r * 0.985, width: 0.035, glow: 5, color: '#ffd9a0', alpha: 0.32 })),
      { local: 1, at: (I) => [PE(I)[0], PE(I)[1], PE(I)[2] - 0.4], shape: { k: 'ring', r: 11, r0: 5.8, axis: () => RB1 }, rate: 44, prewarm: 4, life: [2.5, 4], spinAxis: RB1[2], orbit: 0.24, tex: 'dust', size: [0.05, 0.09, 0.05], sj: [0.5, 1.7], alpha: [0, 0.9, 0], pick: ['#fff0b0', '#ffc890', '#ffd0f0', '#c8e8ff'] },
      // at every heartbeat a ring of creation thrown out round it
      { kind: 'ring', local: 1, at: PE, axis: () => RBH, fire: (I) => I.st.bnow, life: 2.2, r: [3.8, 13.5], alpha: [0.6, 0.25, 0], width: [0.24, 0.1, 0.03], color: ['#fff0d0', '#ff9ac8', '#6a5aff'] },
      { kind: 'ring', at: (I) => { const E = PE(I); return [E[0], E[1], 0.1]; }, local: 1, ground: 1, fire: (I) => I.st.bnow, life: 2.4, r: [2, 11], alpha: [0.45, 0.2, 0], width: [0.22, 0.08, 0.03], color: ['#fff0d0', '#ff9ac8', '#6a5aff'] },
      { at: PF, shape: { k: 'ring', r: 8.5, r0: 4 }, rate: 16, life: [2.5, 3.8], speed: [1, 2], dir: 'up', attract: { to: PE, k: 7, swirl: 8, kill: RH * 0.95 }, tex: 'streak', stretch: 0.12, maxLen: 2, size: [0.05, 0.08, 0.05], alpha: [0, 1, 0.8, 0], pick: ['#ffc890', '#ff9ad0', '#9ae0ff'] },
      { at: PE, shape: { k: 'shell', r: 16, r0: 15, fz: 0.6 }, rate: 0.5, life: [2.2, 3], speed: [2, 3], dir: 'tan', attract: { to: PE, k: 16, kill: RH * 1.05 }, tex: 'streak', stretch: 0.3, maxLen: 6, size: [0.14, 0.18, 0.08], alpha: [0, 1, 1, 0], color: ['#ffffff', '#b8e4ff'] },
      { local: 1, at: PF, shape: { k: 'cyl', r: 5.8, r0: 4.4, h: 10 }, rate: 1.8, prewarm: 5, life: [5, 7], orbit: 0.2, speed: [0.05, 0.2], tex: 'shard', solid: 1, add: 0, size: [0.2, 0.36, 0.28], sj: [0.6, 1.5], alpha: [0, 1, 1, 0], pick: ['#2a1c50', '#3a2a6a', '#ffcf80'], rot: [0, TAU], spin: [-1.2, 1.2] },
      { kind: 'sigil', ground: 1, at: PF, r: 7.4, spin: 0.05, color: '#ffe0b8', alpha: 0.2, seed: 1 },
    ];
    SIG.primordial = {
      plateZ: 18.4,
      soft: 1,
      view: { k: 0.34, y: -5 },
      vfx: primVfx,
      reach: { rx: 16, up: 31, dn: 11 },
      // the front of the shell hides the light behind it
      occlude(ctx, I) {
        const sh = I.st.sh;
        if (!sh) return;
        ctx.fillStyle = '#000'; ctx.beginPath();
        for (const F of sh) { if (!F.f || F.kind) continue; const q = F.p; for (let k = 0; k < 4; k++) { const x = q[k][0], y = BY(q[k][1], q[k][2]); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); }
        ctx.fill();
      },
      init(I, st) { st.mote = 0; st.still = 0; st.calm = 1; st.open = 1; st.bt = 0; st.beat = 0; st.rip = []; st.ch = 0; st.E = [0, 0, 3]; st.V = []; },
      tint(I) { return { c: [255, 226, 214], k: 0.34, e: 0.05 + 0.06 * I.st.beat }; },
      light(I) { return { r: 13, c: '#ffc0b0', f: 0.75 + 0.2 * I.st.beat }; },
      update(I, dt, h) {
        const st = I.st, mv = (h.moving || 0) > 0.12;
        st.still = mv ? 0 : st.still + dt;
        st.calm += ((st.still > 0.35 ? 1 : 0) - st.calm) * Math.min(1, dt * (mv ? 2.2 : 1.6));
        st.open = 0.2 + 0.56 * K.ease(st.calm);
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
        // the first sea: a pool of the same sky under you
        ctx.save(); ctx.rotate(t * 0.05); ctx.globalAlpha = 0.85; ctx.drawImage(SKY(0), -R * 1.7, -R * 1.7, R * 3.4, R * 3.4); ctx.restore();
        K.add(ctx); K.glow(ctx, '#ffb080', 0, 0, R * 1.3, 0.22 + 0.2 * st.beat);
        ctx.globalAlpha = 1;
        for (const rp of st.rip) {
          const k = rp.age / 2.4, r = 0.6 + k * (R + 1.6);
          ctx.strokeStyle = A.rgb('#ffffff', (1 - k) * 0.6); ctx.lineWidth = 0.14 * (1 - k) + 0.03;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        }
        ctx.restore();
      },
      back(ctx, I, h) { drawShell(ctx, I, h, false); inner(ctx, I, h, false); },
      front(ctx, I, h) { inner(ctx, I, h, true); drawShell(ctx, I, h, true); },
    };
    function moteUpd(p, dt) { p.z += p.vz * dt; p.x += Math.sin(p.age * 2 + p.sw) * 0.3 * dt; p.hue += dt * 60; }
    const MOTE_C = []; for (let i = 0; i < 12; i++) MOTE_C.push(['#ffd08a', '#ff8ab8', '#8ad8ff', '#b48aff'][i % 4]);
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
  // EMPYREAN — the great window of the highest heaven stands behind you: a pointed arch of carved
  // marble, a rose of coloured glass over five tall lights, sun behind all of it. Its colours fall
  // through the air in shafts and lie in pools on a floor of real cloud. Two rows of marble columns
  // walk out from it to either side of you with fire burning on their heads. It is a place, so it
  // keeps its face to you whichever way you turn; the light on you does the turning.
  // =====================================================================
  {
    const F = K.surf, V = A.FX.V;
    // the window's own measures, in world units on the screen: half width, height, and the rose
    const WW = 5.5, WH = 13.6, WY = -3.3, RCY = 8.7, RR = 3.55, PX = 58;
    const JEWEL = ['#e8203a', '#ffb81c', '#1c5cff', '#12b886', '#ff7a1c', '#8a3cff', '#18b4e8', '#ff3c8c'];
    const TW = Math.round((WW * 2 + 1.4) * PX), TH = Math.round((WH + 1) * PX);
    // window space: x across from the middle, y up from the foot; to the picture's pixels
    const wx = (x) => TW / 2 + x * PX, wy = (y) => TH - 0.4 * PX - y * PX;
    // a pointed arch, w wide each side of cx, standing from y0, springing at y1
    function ogive(g, cx, w, y0, y1, lift) {
      g.moveTo(wx(cx - w), wy(y0)); g.lineTo(wx(cx - w), wy(y1));
      g.bezierCurveTo(wx(cx - w), wy(y1 + lift * 0.55), wx(cx - w * 0.42), wy(y1 + lift * 0.9), wx(cx), wy(y1 + lift));
      g.bezierCurveTo(wx(cx + w * 0.42), wy(y1 + lift * 0.9), wx(cx + w), wy(y1 + lift * 0.55), wx(cx + w), wy(y1));
      g.lineTo(wx(cx + w), wy(y0)); g.closePath();
    }
    const FR = [WW, 0, 6.9, 6.5], IN = [WW - 0.75, 0.55, 6.9, 5.55];
    // marble, painted once: warm white, soft grey clouding, thin gold veins
    const marble = () => F.tex('marble', 256, 256, (u, v) => {
      const w = F.fbm(u * 4, v * 4, 1, 3) * 2.4, c = F.fbm(u * 5 + w, v * 3 + w, 4, 4), r = Math.pow(F.ridge(u * 3 + w * 0.8, v * 2.2 - w * 0.6, 7, 3), 5);
      const g = 0.86 + 0.2 * (c - 0.5), k = Math.min(1, r * 1.7);
      return [255 * g * (1 - k * 0.12), 250 * g * (1 - k * 0.28), 238 * g * (1 - k * 0.52), 1];
    });
    // every pane of glass, as [path, colour]: the rose (an eye, eight petals, sixteen lancets,
    // sixteen roundels), five tall lights under it, and the small pieces between
    function panes(g) {
      const out = [], P = (c, f) => { const q = new Path2D(); f(q); out.push([q, c]); };
      const cx = wx(0), cy = wy(RCY), U = RR * PX, pt = (r, a) => [cx + Math.sin(a) * r * U, cy - Math.cos(a) * r * U];
      P('#ffd24a', (q) => q.arc(cx, cy, U * 0.13, 0, TAU));
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU, h = TAU / 16;
        P(i % 2 ? '#e8203a' : '#1c5cff', (q) => { const [x0, y0] = pt(0.17, a), [x1, y1] = pt(0.36, a - h * 0.82), [x2, y2] = pt(0.5, a), [x3, y3] = pt(0.36, a + h * 0.82); q.moveTo(x0, y0); q.quadraticCurveTo(...pt(0.24, a - h * 0.95), x1, y1); q.quadraticCurveTo(...pt(0.46, a - h * 0.7), x2, y2); q.quadraticCurveTo(...pt(0.46, a + h * 0.7), x3, y3); q.quadraticCurveTo(...pt(0.24, a + h * 0.95), x0, y0); });
        P('#ffb81c', (q) => { const b = a + h, [x, y] = pt(0.435, b); q.arc(x, y, U * 0.052, 0, TAU); });
      }
      for (let i = 0; i < 16; i++) {
        const a = ((i + 0.5) / 16) * TAU, h = TAU / 32 * 0.86, c = ['#1c5cff', '#8a3cff', '#e8203a', '#ff7a1c'][i % 4];
        // each tall light of the rose in three pieces, so no big flat colour
        const arc3 = (r0, r1, cc, tip) => P(cc, (q) => { const [ax, ay] = pt(r0, a - h), [bx, by] = pt(r1, a - h), [dx, dy] = pt(r1, a + h), [ex, ey] = pt(r0, a + h); q.moveTo(ax, ay); q.lineTo(bx, by); if (tip) q.quadraticCurveTo(...pt(r1 + 0.1, a - h * 0.55), ...pt(r1 + 0.115, a)), q.quadraticCurveTo(...pt(r1 + 0.1, a + h * 0.55), dx, dy); else q.lineTo(dx, dy); q.lineTo(ex, ey); q.closePath(); });
        arc3(0.535, 0.6, '#ffb81c'); arc3(0.615, 0.72, c, 1);
        P(i % 2 ? '#18b4e8' : '#ff3c8c', (q) => { const b = (i / 16) * TAU, [x, y] = pt(0.905, b); q.arc(x, y, U * 0.072, 0, TAU); });
        P('#ffd24a', (q) => { const [x0, y0] = pt(0.86, a), [x1, y1] = pt(0.915, a - h * 0.42), [x2, y2] = pt(0.965, a), [x3, y3] = pt(0.915, a + h * 0.42); q.moveTo(x0, y0); q.lineTo(x1, y1); q.lineTo(x2, y2); q.lineTo(x3, y3); q.closePath(); });
      }
      // the five tall lights: each a stack of diamonds and borders under its own pointed head
      for (let k = -2; k <= 2; k++) {
        const c0 = k * 1.84, w = 0.72, top = k ? (Math.abs(k) === 1 ? 4.35 : 4.7) : 3.95, base = [['#1c5cff', '#18b4e8'], ['#e8203a', '#ff7a1c'], ['#ffb81c', '#ff7a1c'], ['#e8203a', '#ff3c8c'], ['#8a3cff', '#1c5cff']][k + 2];
        const clipP = new Path2D(); { const gg = { moveTo: (x, y) => clipP.moveTo(x, y), lineTo: (x, y) => clipP.lineTo(x, y), bezierCurveTo: (...q) => clipP.bezierCurveTo(...q), closePath: () => clipP.closePath() }; ogive(gg, c0, w, 0.95, top - 0.7, 1.1); }
        out.push([clipP, base[0], 1]);
        for (let j = 0; j < 7; j++) { const y = 1.35 + j * 0.56; if (y > top - 0.35) break; P(j % 2 ? '#ffd24a' : base[1], (q) => { q.moveTo(wx(c0), wy(y + 0.27)); q.lineTo(wx(c0 + 0.36), wy(y)); q.lineTo(wx(c0), wy(y - 0.27)); q.lineTo(wx(c0 - 0.36), wy(y)); q.closePath(); }); }
      }
      // the spandrels between the rose and the arch
      for (const sd of [-1, 1]) {
        P('#12b886', (q) => { const [x, y] = [wx(sd * 3.75), wy(5.35)]; q.moveTo(x, y - PX * 0.55); q.lineTo(x + PX * 0.42, y); q.lineTo(x, y + PX * 0.55); q.lineTo(x - PX * 0.42, y); q.closePath(); });
        P('#ffb81c', (q) => q.arc(wx(sd * 4.25), wy(6.35), PX * 0.2, 0, TAU));
        P('#8a3cff', (q) => q.arc(wx(sd * 0.75), wy(12.05 - 0.55), PX * 0.2, 0, TAU));
      }
      P('#18b4e8', (q) => { const x = wx(0), y = wy(12.55 - 0.35); q.moveTo(x, y - PX * 0.42); q.lineTo(x + PX * 0.26, y); q.lineTo(x, y + PX * 0.36); q.lineTo(x - PX * 0.26, y); q.closePath(); });
      return out;
    }
    // the glass on its own (light), in three sets so they can glimmer in turn, and the stone round it
    const glass = (set) => F.canvas('emglass' + set, TW, TH, (g) => {
      const L = panes(g), rr = K.rng(5);
      L.forEach(([q, c, big], i) => {
        const a = rr(), b = rr();
        if (set >= 0 && i % 3 !== set) return;
        g.save(); g.clip(q);
        // old glass: never one flat colour, brighter to the heart, streaked and seeded
        g.fillStyle = c; g.fillRect(0, 0, TW, TH);
        const mx = wx(0), my = wy(RCY), lg = g.createRadialGradient(mx, my, 0, mx, my, PX * 8);
        lg.addColorStop(0, 'rgba(255,250,225,0.4)'); lg.addColorStop(0.3, 'rgba(255,240,200,0.06)'); lg.addColorStop(1, 'rgba(20,0,50,0.42)'); g.fillStyle = lg; g.fillRect(0, 0, TW, TH);
        g.globalAlpha = 0.5; g.globalCompositeOperation = 'overlay'; g.drawImage(streaks(), a * -120, b * -120, TW + 240, TH + 240);
        g.restore();
        if (big) { g.save(); g.clip(q); g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 5; g.stroke(q); g.restore(); }
      });
    });
    const streaks = () => F.tex('emstreak', 256, 256, (u, v) => { const n = F.fbm(u * 5, v * 14, 2, 4), m = F.noise(u * 40, v * 40, 5); const k = Math.max(0, Math.min(255, (n - 0.5) * 520 + 128 + (m > 0.86 ? 60 : 0))); return [k, k, k, 1]; });
    const stone = () => F.canvas('emstone', TW, TH, (g) => {
      const M = g.createPattern(marble(), 'repeat');
      // the whole arch in marble, lit from the upper left, then its openings cut through it
      g.beginPath(); ogive(g, 0, ...FR); g.fillStyle = M; g.fill();
      const lg = g.createLinearGradient(wx(-WW), 0, wx(WW), 0); lg.addColorStop(0, 'rgba(255,248,226,0.35)'); lg.addColorStop(0.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(110,80,60,0.38)'); g.fillStyle = lg; g.fill();
      // mouldings: a deep groove with a gold line inside it, twice
      for (const [d, w, c] of [[0.2, 0.05, '#8d7350'], [0.27, 0.07, '#e8bb52'], [0.33, 0.03, '#fff0bd'], [0.62, 0.07, '#7a6248'], [0.68, 0.05, '#ffe6a4']]) { g.beginPath(); ogive(g, 0, WW - d, 0, 6.9, 6.5 - d * 1.25); g.strokeStyle = c; g.lineWidth = w * PX; g.stroke(); }
      // carved studs up the arch
      for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { const x = wx(sd * (WW - 0.47)), y = wy(0.6 + i * 0.78); const sg = g.createRadialGradient(x - 2, y - 3, 1, x, y, 8); sg.addColorStop(0, '#fff6d4'); sg.addColorStop(0.5, '#e0ae48'); sg.addColorStop(1, '#6e4a18'); g.fillStyle = sg; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); }
      // the dark of the tracery behind the glass
      g.save(); g.beginPath(); ogive(g, 0, ...IN); g.clip();
      // night-blue star glass fills the gaps between the big pieces
      { const cxx = wx(0), cyy = wy(RCY), ng = g.createRadialGradient(cxx, cyy, PX * 2, cxx, cyy, PX * 8.5); ng.addColorStop(0, '#3c56d8'); ng.addColorStop(0.55, '#1f2f96'); ng.addColorStop(1, '#1a1250'); g.fillStyle = ng; g.fillRect(0, 0, TW, TH);
        g.strokeStyle = 'rgba(14,8,34,0.75)'; g.lineWidth = 2; g.beginPath(); for (let k = -30; k < 60; k++) { g.moveTo(k * 30, 0); g.lineTo(k * 30 + TH * 0.6, TH); g.moveTo(k * 30, 0); g.lineTo(k * 30 - TH * 0.6, TH); } g.stroke();
        const rr = K.rng(8); for (let k = 0; k < 170; k++) { const x = rr() * TW, y = rr() * TH, r = 1.2 + rr() * 3.4; g.fillStyle = rr() < 0.7 ? '#ffe08a' : '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = i % 2 ? r * 0.34 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); } }
      const cx = wx(0), cy = wy(RCY), U = RR * PX, ring = (r, w, hi) => { g.beginPath(); g.arc(cx, cy, r * U, 0, TAU); g.lineWidth = w * PX; g.strokeStyle = '#6b5a4a'; g.stroke(); g.lineWidth = w * PX * 0.72; g.strokeStyle = M; g.stroke(); g.beginPath(); g.arc(cx - 1, cy - 1.5, r * U, 0, TAU); g.lineWidth = w * PX * 0.18; g.strokeStyle = hi || '#fff8e6'; g.stroke(); };
      // stone bars: the mullions, the sill, the rose's rings and spokes
      const bar = (x, y0, y1, w) => { const bg = g.createLinearGradient(wx(x) - w * PX / 2, 0, wx(x) + w * PX / 2, 0); bg.addColorStop(0, '#b9a78c'); bg.addColorStop(0.35, '#fffaf0'); bg.addColorStop(1, '#8b7760'); g.fillStyle = bg; g.fillRect(wx(x) - w * PX / 2, wy(y1), w * PX, (y1 - y0) * PX); };
      for (const x of [-2.76, -0.92, 0.92, 2.76]) bar(x, 0.5, 5.2, 0.24);
      g.fillStyle = M; g.fillRect(wx(-WW), wy(0.86), WW * 2 * PX, 0.4 * PX); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(wx(-WW), wy(0.86), WW * 2 * PX, 3);
      g.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, dx = Math.sin(a), dy = -Math.cos(a); for (const [w, c] of [[0.17, '#6b5a4a'], [0.12, '#f3e8d2']]) { g.beginPath(); g.moveTo(cx + dx * U * 0.52, cy + dy * U * 0.52); g.lineTo(cx + dx * U * 0.8, cy + dy * U * 0.8); g.lineWidth = w * PX; g.strokeStyle = c; g.stroke(); } }
      ring(0.52, 0.16); ring(0.155, 0.1, '#ffe6a4'); ring(1.02, 0.34); ring(0.835, 0.13);
      g.restore();
      // the glass, and lead round every piece
      g.drawImage(glass(-1), 0, 0);
      g.lineJoin = 'round'; for (const [q] of panes(g)) { g.strokeStyle = '#1d1420'; g.lineWidth = 3.4; g.stroke(q); g.strokeStyle = 'rgba(255,230,180,0.3)'; g.lineWidth = 1; g.stroke(q); }
      // the finial on the point of the arch: a small gold sun
      const fx = wx(0), fy = wy(13.45) + 2, sg = g.createRadialGradient(fx - 3, fy - 4, 1, fx, fy, 0.34 * PX); sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.5, '#ffd468'); sg.addColorStop(1, '#9a6a1c');
      g.fillStyle = sg; g.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, r = (i % 2 ? 0.2 : 0.4) * PX; g.lineTo(fx + Math.cos(a) * r, fy + Math.sin(a) * r); } g.closePath(); g.fill(); g.beginPath(); g.arc(fx, fy, 0.2 * PX, 0, TAU); g.fill();
    });
    // the arch's thickness: its shape in shadowed stone, laid behind it a little further back each time
    const side = () => F.canvas('emside', TW, TH, (g) => { g.beginPath(); ogive(g, 0, ...FR); g.fillStyle = g.createPattern(marble(), 'repeat'); g.fill(); g.fillStyle = 'rgba(92,66,58,0.52)'; g.fill(); });
    const DEEP = Math.round(0.72 * PX), arch = () => F.canvas('emarch', TW, TH + DEEP, (g) => { for (let i = 4; i >= 1; i--) g.drawImage(side(), 0, DEEP - i * 0.16 * PX); g.drawImage(stone(), 0, DEEP); });
    // a column, fluted, gold at its foot and head
    const CW = 1.9, CH = 6.2, column = () => F.canvas('emcol', Math.round(CW * PX), Math.round(CH * PX), (g, w, h) => {
      const u = PX, m = w / 2, M = g.createPattern(marble(), 'repeat'), sw = 0.5 * u, shade = (x0, x1, a) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, `rgba(120,96,84,${a})`); q.addColorStop(0.28, 'rgba(255,252,240,0.35)'); q.addColorStop(0.55, 'rgba(255,255,255,0)'); q.addColorStop(1, `rgba(74,52,58,${a + 0.12})`); return q; };
      const gold = (x0, x1) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, '#7e5418'); q.addColorStop(0.3, '#fff0b4'); q.addColorStop(0.55, '#eab548'); q.addColorStop(1, '#6a430f'); return q; };
      const drum = (y0, y1, r, f) => { const ry = r * 0.42; g.fillStyle = f; g.beginPath(); g.moveTo(m - r, y0); g.lineTo(m - r, y1); g.ellipse(m, y1, r, ry, 0, Math.PI, 0, true); g.lineTo(m + r, y0); g.closePath(); g.fill(); };
      const lid = (y, r, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(m, y, r, r * 0.42, 0, 0, TAU); g.fill(); };
      const foot = h - 0.4 * u, head = 0.9 * u;
      for (const [y0, y1, r] of [[foot - 0.26 * u, foot, 0.86 * u], [foot - 0.5 * u, foot - 0.3 * u, 0.7 * u]]) { drum(y0, y1, r, M); drum(y0, y1, r, shade(m - r, m + r, 0.5)); lid(y0, r, '#fff6e2'); }
      drum(foot - 0.64 * u, foot - 0.5 * u, 0.6 * u, gold(m - 0.6 * u, m + 0.6 * u)); lid(foot - 0.64 * u, 0.6 * u, '#ffe9a8');
      drum(head, foot - 0.62 * u, sw, M); drum(head, foot - 0.62 * u, sw, shade(m - sw, m + sw, 0.62));
      for (let i = -3; i <= 3; i++) { const x = m + Math.sin(i * 0.42) * sw * 0.96, a = Math.cos(i * 0.42), dy = a * sw * 0.42; g.strokeStyle = 'rgba(92,70,66,0.4)'; g.lineWidth = 3.2 * a + 0.6; g.beginPath(); g.moveTo(x, head + dy); g.lineTo(x, foot - 0.66 * u + dy); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 2.4 * a + 0.5, head + dy); g.lineTo(x + 2.4 * a + 0.5, foot - 0.66 * u + dy); g.stroke(); }
      // the head: a gold ring, a flared bell with leaves, a wide top
      drum(head - 0.02 * u, head + 0.16 * u, 0.57 * u, gold(m - 0.57 * u, m + 0.57 * u));
      g.fillStyle = M; g.beginPath(); g.moveTo(m - 0.52 * u, head); g.quadraticCurveTo(m - 0.56 * u, 0.6 * u, m - 0.84 * u, 0.5 * u); g.lineTo(m + 0.84 * u, 0.5 * u); g.quadraticCurveTo(m + 0.56 * u, 0.6 * u, m + 0.52 * u, head); g.ellipse(m, head, 0.52 * u, 0.2 * u, 0, 0, Math.PI); g.closePath(); g.fill(); g.fillStyle = shade(m - 0.84 * u, m + 0.84 * u, 0.5); g.fill();
      for (let i = -2; i <= 2; i++) { const x = m + i * 0.27 * u; g.fillStyle = i % 2 ? '#f2c860' : '#d99f34'; g.beginPath(); g.moveTo(x - 0.1 * u, head + 0.14 * u); g.quadraticCurveTo(x - 0.16 * u, 0.7 * u, x + i * 0.05 * u, 0.56 * u); g.quadraticCurveTo(x + 0.16 * u, 0.7 * u, x + 0.1 * u, head + 0.14 * u); g.closePath(); g.fill(); g.strokeStyle = '#8a5c18'; g.lineWidth = 1; g.stroke(); }
      drum(0.38 * u, 0.52 * u, 0.88 * u, M); drum(0.38 * u, 0.52 * u, 0.88 * u, shade(m - 0.88 * u, m + 0.88 * u, 0.5)); lid(0.38 * u, 0.88 * u, '#fffaf0'); lid(0.38 * u, 0.62 * u, '#e9bd58'); lid(0.4 * u, 0.5 * u, '#7a4a14');
    });
    // cloud, painted once: heaped balls of vapour, lit warm from the window and cool underneath
    const cloud = (n) => F.tex('emcloud' + n, 192, 120, (() => {
      const rr = K.rng(40 + n * 13), B = []; for (let i = 0; i < 17; i++) { const u = rr() * 2 - 1, r = 0.17 + rr() * 0.2 * (1.15 - Math.abs(u)); B.push([0.5 + u * 0.33, 0.7 - r * 0.45 - (1 - Math.abs(u)) * rr() * 0.26, r]); }
      return (u, v) => {
        let h = 0, best = null; const y = v * 0.625, nz = (F.fbm(u * 7 + n * 5, v * 4.5, 2, 3) - 0.5) * 0.12;
        for (const b of B) { const dx = u - b[0], dy = y - b[1] * 0.625, r = b[2] * 0.62 + nz * 0.7, d = dx * dx + dy * dy; if (d < r * r) { const q = Math.sqrt(r * r - d) + (0.625 - Math.abs(b[1])) * 0.02; if (q > h) { h = q; best = [dx / r, dy / r, q / r]; } } }
        if (!best) return null;
        const l = Math.max(0, Math.min(1, 0.6 - best[1] * 0.42 - best[0] * 0.14 + nz * 1.6)), al = Math.min(1, best[2] * 2.6) * (v > 0.8 ? Math.max(0, 1 - (v - 0.8) / 0.18) : 1);
        return [150 + 105 * l, 156 + 95 * l, 204 + 38 * l, al];
      };
    })());
    const DRIFT = []; { const rr = K.rng(19); for (let i = 0; i < 26; i++) { const ring = i % 2; DRIFT.push({ a: (i / 26) * TAU + rr() * 0.16, r: (ring ? 6.1 : 4.3) + rr() * 1.1, s: (ring ? 1.75 : 1.25) + rr() * 0.6, n: i % 4, ph: rr() * TAU, w: 0.03 + rr() * 0.02 }); } }
    const COLS = [[-6.9, -2.5], [6.9, -2.5], [-8.1, 0.9], [8.1, 0.9]];
    const ON = (I, h) => [h.x, h.y, h.z], SC = (y) => y / C; // a height on the screen, as a height in the world
    // where a pane's light starts, and where on the floor it lands
    const BEAMS = [[-2.4, 9.6, -4.6, 1.9, '#4a7cff'], [-1.3, 11.1, -2.9, 0.4, '#a060ff'], [0.2, 11.4, -0.6, 2.7, '#ffd24a'], [1.5, 10.9, 2.2, 0.6, '#ff4a5e'], [2.5, 9.4, 4.6, 1.7, '#3cc8f0'], [-0.6, 7.6, -1.6, 3.6, '#ff8a3c'], [1.0, 7.5, 2.9, 3.4, '#ff5a9a']];
    const shaft = (c) => { const q = A.hex(c), m = q.map((v) => v + (255 - v) * 0.25); return F.tex('emshaft' + c, 48, 128, (u, v) => { const x = Math.abs(u * 2 - 1), e = Math.pow(Math.max(0, 1 - x), 1.5) * (0.72 + 0.28 * Math.sin(u * 23 + 1)); return [m[0], m[1], m[2], e * Math.min(1, v * 7) * Math.pow(1 - v, 0.85)]; }); };
    function beams(ctx, I, h, front) {
      const t = I.t, bx = h.x, by = BY(h.y + WY, h.z), fl = I.st.fl || 0;
      K.add(ctx);
      BEAMS.forEach(([x0, y0, x1, y1, c], i) => {
        if ((i >= 5) !== front) return;
        const ax = bx + x0, ay = by - y0, zx = h.x + x1, zy = BY(h.y + y1, h.z), dx = zx - ax, dy = zy - ay, L = Math.hypot(dx, dy), w = 1.35 + (i % 3) * 0.3, br = 0.5 + 0.5 * Math.sin(t * 0.5 + i * 2.1);
        ctx.save(); ctx.translate(ax, ay); ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2); ctx.globalAlpha = Math.min(1, (front ? 0.5 : 0.85) + 0.15 * br + 0.2 * fl); ctx.drawImage(shaft(c), -w, 0, w * 2, L * 1.06); ctx.restore();
      });
      K.norm(ctx);
    }
    const flame = (x, y) => (I, h) => [h.x + x, h.y + y, h.z + SC(CH - 0.75) + 0.35 + Math.sin(I.t * 0.7 + x) * 0.12];
    const emVfx = () => [
      { kind: 'draw', draw: (ctx, I, h, pass) => beams(ctx, I, h, pass === 'front') },
      // fire on the heads of the columns
      ...COLS.map(([x, y]) => ({ side: -1, local: 1, at: flame(x, y), shape: { k: 'disk', r: 0.26 }, rate: 13, prewarm: 1, life: [0.55, 0.95], speed: [1.5, 2.6], dir: 'up', spread: 0.12, tex: 'flame', size: [0.42, 0.5, 0.12], sj: [0.7, 1.2], alpha: [0, 0.85, 0], color: ['#fff6cc', '#ffc850', '#ff8a2a'] })),
      ...COLS.map(([x, y]) => ({ kind: 'glow', side: -1, at: flame(x, y), r: 1.9, color: '#ffc460', alpha: 0.4, pulse: [0.07, 6 + x * 0.2] })),
      // gold leaf and dust hanging in the shafts, feathers coming down through them
      { local: 1, at: ON, shape: { k: 'cyl', r: 4.8, h: 13 }, rate: 22, prewarm: 3, life: [2.5, 4], speed: [0.1, 0.35], dir: 'down', spread: 0.8, tex: 'dust', size: [0.05, 0.08, 0.05], sj: [0.6, 1.6], alpha: [0, 1, 0], pick: ['#fff0b0', '#ffd878', '#ffffff', '#ffc0d0', '#c0e0ff'] },
      { local: 1, at: ON, shape: { k: 'cyl', r: 4.6, h: 9 }, rate: 6, life: [0.5, 1], tex: 'glint', size: [0, 0.34, 0], alpha: [0, 1, 0], pick: ['#fff4cc', '#ffe08a'] },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 15], shape: { k: 'cyl', r: 5, h: 3 }, rate: 2.4, prewarm: 4, life: [6, 8], speed: [1.3, 1.9], dir: 'down', spread: 0.4, tex: 'feather', size: 0.36, sj: [0.7, 1.3], alpha: [0, 1, 1, 0], pick: ['#ffffff', '#fff4dc', '#ffe8b8'], rot: [0, TAU], spin: [-1.3, 1.3] },
      { solid: 1, kind: 'draw', draw: (ctx, I, h, pass) => clouds(ctx, I, h, pass === 'solidFront') },
    ];
    function clouds(ctx, I, h, front) {
      const t = I.t, up = K.ease(I.st.calm);
      for (const q of DRIFT) {
        const a = q.a + t * q.w, y = Math.sin(a) * q.r * 0.72 + 0.3;
        if ((y >= 0.2) !== front) continue;
        const x = h.x + Math.cos(a) * q.r * 1.12, by = BY(h.y + y, h.z + 0.25 + Math.sin(t * 0.5 + q.ph) * 0.14), s = q.s * (0.9 + 0.1 * Math.sin(t * 0.35 + q.ph)) * (0.7 + 0.3 * up);
        ctx.globalAlpha = 0.96; ctx.drawImage(cloud(q.n), x - s * 1.3, by - s * 1.1, s * 2.6, s * 1.62);
      }
      ctx.globalAlpha = 1;
    }
    SIG.empyrean = {
      vfx: emVfx,
      soft: 1,
      reach: { rx: 16, up: 31, dn: 9 },
      plateZ: 28.4,
      view: { k: 0.36, y: -8 },
      init(I, st) { st.calm = 0; st.still = 0; st.toll = 2.5; st.rings = []; st.fl = 0; },
      tint() { return { c: [255, 246, 226], k: 0.42, e: 0.06 }; },
      light() { return { r: 15, c: '#ffe2a8', f: 0.9 }; },
      update(I, dt, h) {
        const st = I.st;
        st.calm = Math.min(1, st.calm + dt * 1.1);
        // the bell: a ring of gold across the cloud, and the whole window flares
        st.toll -= dt; st.fl = Math.max(0, st.fl - dt * 0.8);
        if (st.toll <= 0) { st.toll = 7.5; st.rings.push({ age: 0 }); st.fl = 1; }
        for (const r of st.rings) r.age += dt;
        st.rings = st.rings.filter((r) => r.age < 2.2);
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, up = K.ease(st.calm);
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // a floor of haze, and the window lying on it in colour
        ctx.save(); ctx.scale(1.25, 1); K.glow(ctx, '#eef0ff', 0, 0, 7.6, 0.75); K.glow(ctx, '#fffaf0', 0, 0.4, 5.6, 0.6); ctx.restore();
        ctx.save(); ctx.translate(0, 1.1); ctx.globalAlpha = (0.62 + 0.1 * Math.sin(t * 0.6) + 0.2 * st.fl) * up;
        const sx = RR * PX, k = 4.6 / RR; ctx.drawImage(glass(-1), wx(0) - sx, wy(RCY) - sx, sx * 2, sx * 2, -4.6 * 1.12, -3.9, 4.6 * 2.24, 4.6 * 1.72); void k;
        ctx.restore(); ctx.globalAlpha = 1;
        K.add(ctx);
        for (const r of st.rings) {
          const q = r.age / 2.2, rr = 1 + K.ease(q) * 15;
          ctx.strokeStyle = A.rgb('#ffd890', (1 - q) * 0.5); ctx.lineWidth = 0.4 * (1 - q) + 0.05; ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke();
          ctx.strokeStyle = A.rgb('#ffffff', (1 - q) * 0.7); ctx.lineWidth = 0.07; ctx.beginPath(); ctx.arc(0, 0, rr - 0.3, 0, TAU); ctx.stroke();
        }
        K.norm(ctx); ctx.restore();
      },
      // the window and the columns: matter, so drawn outside the bloom
      solidBack(ctx, I, h) {
        const st = I.st, up = K.ease(st.calm), t = I.t, bx = h.x, by = BY(h.y + WY, h.z) + (1 - up) * 3 + Math.sin(t * 0.45) * 0.08, w = TW / PX, hh = TH / PX;
        ctx.globalAlpha = up;
        // sun behind it all
        K.add(ctx); K.glow(ctx, '#ffdf9a', bx, by - RCY, 10.5, 0.5 * up + 0.2 * st.fl); K.norm(ctx); ctx.globalAlpha = up;
        ctx.drawImage(arch(), bx - w / 2, by - hh + 0.4 - DEEP / PX, w, hh + DEEP / PX);
        ctx.globalAlpha = 1;
        COLS.forEach(([x, y], i) => { const u = K.ease(cl(st.calm * 1.6 - i * 0.12)), yy = BY(h.y + y, h.z) + 0.45 + (1 - u) * 2.5 + Math.sin(t * 0.5 + i) * 0.06; if (u < 0.02) return; ctx.globalAlpha = u; ctx.drawImage(column(), h.x + x - CW / 2, yy - CH, CW, CH); });
        ctx.globalAlpha = 1;
      },
      back() {},
      front() {},
      post(ctx, I, h) {
        // light coming through the glass: each third of the panes brightens in turn, all of them at the bell
        const st = I.st, up = K.ease(st.calm), t = I.t, bx = h.x, by = BY(h.y + WY, h.z) + (1 - up) * 3 + Math.sin(t * 0.45) * 0.08, w = TW / PX, hh = TH / PX;
        ctx.save();
        // (you, and your title, stand in front of it)
        if (h.faces && h.faces.length) { ctx.beginPath(); ctx.rect(bx - 12, by - 20, 24, 40); for (const f of h.faces) { const p = f.pts; ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); } ctx.clip('evenodd'); }
        K.add(ctx);
        for (let i = 0; i < 3; i++) { ctx.globalAlpha = up * (0.16 + 0.3 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.9 + i * 2.09), 2) + 0.3 * st.fl); ctx.drawImage(glass(i), bx - w / 2, by - hh + 0.4, w, hh); }
        ctx.globalAlpha = 1; K.glow(ctx, '#fff2cc', bx, by - RCY, 2.1, 0.4 + 0.3 * st.fl);
        K.norm(ctx); ctx.restore();
      },
    };
  }
})();
