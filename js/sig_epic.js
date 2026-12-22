'use strict';
/* Aurafall — hand-built Epic signatures, part one:
   Nebulite, Runeweaver, Bloodthorn, Eventide, Glacier Heart, Voltaic Crown. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const yawOf = (h) => (h.yaw === undefined ? Math.PI / 2 : h.yaw);
  const bodyPt = (h, f, r, z) => { const y = yawOf(h), fx = Math.cos(y), fy = Math.sin(y), rx = Math.sin(y), ry = -Math.cos(y); return [h.x + fx * f + rx * r, BY(h.y + fy * f + ry * r, h.z + z), h.y + fy * f + ry * r]; };

  // =====================================================================
  // NEBULITE — tall pillars of dark gas rise behind you, lit along their edges in pink and
  // cyan, with newborn stars glinting at their tips. A band of coloured gas turns slowly
  // round your waist. Every so often a new star ignites at the top of a pillar.
  // =====================================================================
  {
    const PER = 9;
    const PIL = [
      { x: -2.4, y: -2.4, H: 8.4, w: 1.4, rim: '#ff5ab8', ph: 0 },
      { x: 0.3, y: -3.2, H: 11, w: 1.6, rim: '#5ad8ff', ph: 1.7 },
      { x: 2.7, y: -2.2, H: 6.8, w: 1.3, rim: '#ff5ab8', ph: 3.1 },
    ];
    PIL.forEach((p, i) => { p.puffs = []; const n = Math.round(p.H / 0.42); for (let j = 0; j <= n; j++) { const u = j / n; p.puffs.push({ u, dx: Math.sin(u * 4 + i * 2) * 0.45 + (A.hash(i * 31 + j) - 0.5) * 0.5, r: p.w * (1 - u * 0.5) * (0.7 + A.hash(i * 17 + j * 3) * 0.45) }); } });
    const STAR = [];
    for (let i = 0; i < 22; i++) STAR.push({ p: i % 3, u: 0.35 + A.hash(i * 7) * 0.7, dx: (A.hash(i * 11) - 0.5) * 2.2, ph: A.hash(i * 13) * 6, s: 0.18 + A.hash(i * 5) * 0.2 });
    const GAS = ['#b45aff', '#5ad8ff', '#ff5ab8'];
    function pillars(ctx, I, h) {
      const t = I.t, st = I.st;
      for (let pi = 0; pi < PIL.length; pi++) {
        const p = PIL[pi], bx = h.x + p.x, sway = Math.sin(t * 0.3 + p.ph) * 0.15;
        const P = p.puffs.map((q) => [bx + q.dx + sway * q.u, BY(h.y + p.y, h.z + q.u * p.H), q.r]);
        // rim light on the upper-left edges, then the dark body over it
        ctx.fillStyle = A.rgb(p.rim, 0.75); ctx.beginPath(); for (const [x, y, r] of P) { ctx.moveTo(x - 0.17 + r, y - 0.19); ctx.arc(x - 0.17, y - 0.19, r, 0, TAU); } ctx.fill();
        ctx.fillStyle = '#3a1858'; ctx.beginPath(); for (const [x, y, r] of P) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } ctx.fill();
        ctx.fillStyle = '#24103c'; ctx.beginPath(); for (const [x, y, r] of P) { ctx.moveTo(x + 0.12 + r * 0.7, y + 0.1); ctx.arc(x + 0.12, y + 0.1, r * 0.7, 0, TAU); } ctx.fill();
        const top = P[P.length - 1], ig = st.ig === pi ? st.igk : 0;
        K.add(ctx); K.glow(ctx, p.rim, top[0], top[1] - 0.3, 2.2 + ig * 3, 0.55 + ig * 0.45); K.norm(ctx);
        if (ig > 0) { ctx.strokeStyle = A.rgb('#ffffff', ig); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(top[0], top[1] - 0.3, 0.4 + (1 - ig) * 2.4, 0, TAU); ctx.stroke(); }
        ctx.fillStyle = '#ffffff'; K.flare(ctx, top[0], top[1] - 0.3, 0.8 + ig * 1.4, 0.12, t * 0.2); ctx.fill();
      }
      // newborn stars scattered through them
      for (let i = 0; i < STAR.length; i++) {
        const s = STAR[i], p = PIL[s.p], k = 0.5 + 0.5 * Math.sin(t * 2.2 + s.ph);
        const x = h.x + p.x + s.dx * 1.2, y = BY(h.y + p.y + 0.3, h.z + s.u * p.H);
        ctx.fillStyle = A.rgb('#ffffff', 0.5 + 0.5 * k); K.flare(ctx, x, y, s.s * (0.7 + 0.6 * k), 0.16, 0); ctx.fill();
      }
    }
    function band(ctx, I, h, front) {
      const t = I.t;
      ctx.lineCap = 'round';
      for (let b = 0; b < 3; b++) {
        const R = 2.4 + b * 0.38, z = 1.3 + b * 0.35, rot = t * (0.25 + b * 0.06) + b * 2;
        ctx.strokeStyle = A.rgb(GAS[b], 0.42); ctx.lineWidth = 0.42 - b * 0.06;
        for (let s = 0; s < 3; s++) {
          ctx.beginPath(); let on = false;
          for (let j = 0; j <= 18; j++) {
            const a = rot + s * (TAU / 3) + (j / 18) * 1.5, f = Math.sin(a) > 0;
            const x = h.x + Math.cos(a) * R, y = BY(h.y + Math.sin(a) * R * 0.88, h.z + z + Math.sin(a * 2 + t) * 0.2);
            if (f === front) { on ? ctx.lineTo(x, y) : ctx.moveTo(x, y); on = true; } else on = false;
          }
          ctx.stroke();
        }
      }
      ctx.lineCap = 'butt';
    }
    // ---- particle layers: coloured haze drifting up through the pillars, newborn stars
    // twinkling inside them, dust rising round you, and sparks riding the band of gas
    const NBC = ['#ff5ab8', '#5ad8ff', '#b45aff'];
    const inPillar = (k) => () => { const p = PIL[(Math.random() * PIL.length) | 0], u = Math.random(); return [[p.x + (Math.random() - 0.5) * p.w * k, p.y + 0.25, u * p.H], null]; };
    const nbVfx = () => [
      { kind: 'glow', side: -1, at: (I, h) => [h.x + 0.2, h.y - 2.8, h.z + 5], r: 6, sy: 1.3, color: '#b45aff', alpha: 0.1 },
      { lo: 1, side: -1, local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'fn', fn: inPillar(1.6) }, rate: 5, prewarm: 3, life: [3, 4], speed: [0.05, 0.2], dir: 'up', tex: 'nebula', size: [1.2, 2, 2.4], alpha: [0, 0.26, 0], pick: NBC },
      { side: -1, local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'fn', fn: inPillar(1) }, rate: 12, life: [0.6, 1.4], tex: 'star', size: [0, 0.22, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#ffc8f0', '#c8f0ff'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 3.2, r0: 0.8, h: 2 }, rate: 10, life: [2, 3], speed: [0.4, 0.9], dir: 'up', tex: 'dust', size: 0.07, alpha: [0, 1, 0], pick: NBC },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 1.5], shape: { k: 'ring', r: 2.9, r0: 2.3 }, rate: 14, life: [1, 1.6], speed: [1.2, 1.8], dir: 'tan', tex: 'spark', size: [0, 0.1, 0], alpha: [0, 0.9, 0], pick: NBC },
    ];
    SIG.nebulite = {
      vfx: nbVfx,
      reach: { rx: 12, up: 18, dn: 8 },
      plateZ: 16.9,
      view: { k: 0.38, y: -5.2 },
      init(I, st) { st.ct = 3; st.ig = -1; st.igk = 0; },
      tint() { return { c: [190, 150, 255], k: 0.22, e: 0.12 }; },
      light(I) { return { r: 10, c: '#b45aff', f: 0.55 }; },
      update(I, dt) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.ig = (st.ig + 1 + ((Math.random() * 2) | 0)) % 3; }
        st.igk = st.ig >= 0 ? Math.max(0, 1 - st.ct / 1.6) : 0;
      },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, -1, 0, 0, -1, 5);
        g.addColorStop(0, 'rgba(40,16,70,0.75)'); g.addColorStop(0.6, 'rgba(60,24,100,0.5)'); g.addColorStop(1, 'rgba(60,24,100,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -1, 5, 0, TAU); ctx.fill();
        for (let i = 0; i < 18; i++) { const a = A.hash(i * 3) * TAU, r = A.hash(i * 5) * 4, k = 0.5 + 0.5 * Math.sin(t * 3 + i); ctx.fillStyle = A.rgb(GAS[i % 3], 0.4 + 0.5 * k); ctx.fillRect(Math.cos(a) * r - 0.04, Math.sin(a) * r - 1 - 0.04, 0.08, 0.08); }
        ctx.restore();
      },
      back(ctx, I, h) { pillars(ctx, I, h); band(ctx, I, h, false); },
      front(ctx, I, h) { band(ctx, I, h, true); },
    };
  }

  // =====================================================================
  // RUNEWEAVER — an open spellbook floats in front of you, turning its own pages, and the
  // runes written in it lift off and fly up into three rings of runes that spin round you on
  // different axes like a gyroscope. Every so often the book riffles through every page and
  // the three rings snap level and flare together.
  // =====================================================================
  {
    const PER = 8, CZ = 2.7;
    const GLY = [
      [[0, -1, 0, 1], [0, -1, 0.6, -0.5], [0, -0.3, 0.6, 0.2]],
      [[-0.5, -1, -0.5, 1], [-0.5, -1, 0.5, 0], [0.5, 0, -0.5, 1]],
      [[0, -1, 0, 1], [-0.6, -0.4, 0.6, 0.4]],
      [[-0.5, 1, 0, -1], [0, -1, 0.5, 1], [-0.3, 0.2, 0.3, 0.2]],
      [[0, -1, 0, 1], [0, -0.2, -0.6, -0.8], [0, -0.2, 0.6, -0.8]],
      [[-0.5, -1, 0.5, 1], [0.5, -1, -0.5, 1], [-0.5, -1, 0.5, -1]],
      [[0, -1, 0.6, 0], [0.6, 0, 0, 1], [0, 1, -0.6, 0], [-0.6, 0, 0, -1]],
      [[-0.5, -1, -0.5, 1], [0.5, -1, 0.5, 1], [-0.5, 0, 0.5, 0.5]],
    ];
    function glyph(ctx, x, y, s, g, col, a) {
      ctx.strokeStyle = A.rgb(col, a); ctx.lineWidth = s * 0.28; ctx.lineCap = 'round'; ctx.beginPath();
      for (const [x0, y0, x1, y1] of GLY[g % GLY.length]) { ctx.moveTo(x + x0 * s, y + y0 * s); ctx.lineTo(x + x1 * s, y + y1 * s); }
      ctx.stroke(); ctx.lineCap = 'butt';
    }
    const RING = [{ R: 2.3, n: 10, sp: 0.6, tilt: 0.95, ph: 0 }, { R: 2.9, n: 13, sp: -0.45, tilt: 1.05, ph: 2.1 }, { R: 3.5, n: 16, sp: 0.3, tilt: 0.5, ph: 4.2 }];
    function ringPt(rg, k, a, t, align) {
      const phi = rg.ph + t * (k === 1 ? -0.3 : 0.25 + k * 0.05), th = rg.tilt * (1 - align), ux = Math.cos(phi), uy = Math.sin(phi);
      const px = Math.cos(a), py = Math.sin(a), d = ux * px + uy * py, c = Math.cos(th), s = Math.sin(th);
      return [px * c + ux * d * (1 - c), py * c + uy * d * (1 - c), (ux * py - uy * px) * s];
    }
    function rings(ctx, I, h, front) {
      const t = I.t, st = I.st, al = st.align;
      for (let k = 0; k < RING.length; k++) {
        const rg = RING[k], cz = h.z + CZ;
        ctx.strokeStyle = A.rgb(A.mix([20, 120, 108], [216, 255, 244], al), 0.85); ctx.lineWidth = 0.09 + al * 0.05;
        ctx.beginPath(); let on = false;
        for (let j = 0; j <= 60; j++) { const p = ringPt(rg, k, (j / 60) * TAU, t, al), f = p[1] > 0; if (f === front) { const x = h.x + p[0] * rg.R, y = BY(h.y + p[1] * rg.R, cz + p[2] * rg.R); on ? ctx.lineTo(x, y) : ctx.moveTo(x, y); on = true; } else on = false; }
        ctx.stroke();
        for (let j = 0; j < rg.n; j++) {
          const a = (j / rg.n) * TAU + t * rg.sp, p = ringPt(rg, k, a, t, al); if ((p[1] > 0) !== front) continue;
          const x = h.x + p[0] * rg.R, y = BY(h.y + p[1] * rg.R, cz + p[2] * rg.R), sz = 0.24 * (0.85 + 0.2 * p[1]);
          K.add(ctx); K.glow(ctx, '#5affd8', x, y, 0.7, 0.5 + 0.4 * al); K.norm(ctx);
          glyph(ctx, x, y, sz * 1.15, j + k * 3, '#0e4a44', 0.8); glyph(ctx, x, y, sz, j + k * 3, al > 0.3 ? '#ffffff' : '#9affea', 1);
        }
      }
    }
    function book(ctx, I, h) {
      const st = I.st, t = I.t, [x, y] = bodyPt(h, 1.3, 0, 2.3), bob = Math.sin(t * 1.6) * 0.08, by = y + bob, W = 1.2, Hh = 0.78;
      K.add(ctx); K.glow(ctx, '#5affd8', x, by - 0.2, 1.8, 0.55 + 0.3 * st.riff); K.norm(ctx);
      // covers
      ctx.fillStyle = '#0e4a44';
      ctx.beginPath(); ctx.moveTo(x, by - Hh - 0.06); ctx.lineTo(x - W - 0.08, by - Hh + 0.02); ctx.lineTo(x - W - 0.06, by + Hh + 0.1); ctx.lineTo(x, by + Hh + 0.02); ctx.lineTo(x + W + 0.06, by + Hh + 0.1); ctx.lineTo(x + W + 0.08, by - Hh + 0.02); ctx.closePath(); ctx.fill();
      // pages
      const page = (sx) => { ctx.beginPath(); ctx.moveTo(x, by - Hh); ctx.quadraticCurveTo(x + sx * W * 0.5, by - Hh - 0.12, x + sx * W, by - Hh + 0.04); ctx.lineTo(x + sx * W, by + Hh + 0.04); ctx.quadraticCurveTo(x + sx * W * 0.5, by + Hh - 0.08, x, by + Hh); ctx.closePath(); };
      for (const sx of [-1, 1]) {
        page(sx); ctx.fillStyle = '#f2ecd8'; ctx.fill(); ctx.strokeStyle = '#b8ae8a'; ctx.lineWidth = 0.025; ctx.stroke();
        for (let l = 0; l < 6; l++) { const yy = by - Hh + 0.26 + l * 0.22; for (let g = 0; g < 4; g++) glyph(ctx, x + sx * (0.22 + g * 0.24), yy, 0.075, l * 3 + g + (sx > 0 ? 5 : 0), '#1a8a7a', 0.9); }
      }
      // the page that is turning
      const u = st.pg, cx = Math.cos(u * Math.PI);
      if (u > 0 && u < 1) {
        ctx.beginPath(); ctx.moveTo(x, by - Hh); ctx.quadraticCurveTo(x + cx * W * 0.5, by - Hh - 0.12 - Math.sin(u * Math.PI) * 0.35, x + cx * W, by - Hh + 0.04 - Math.sin(u * Math.PI) * 0.25); ctx.lineTo(x + cx * W, by + Hh + 0.04 - Math.sin(u * Math.PI) * 0.25); ctx.quadraticCurveTo(x + cx * W * 0.5, by + Hh - 0.08 - Math.sin(u * Math.PI) * 0.35, x, by + Hh); ctx.closePath();
        ctx.fillStyle = cx > 0 ? '#fbf6e6' : '#e6dcc0'; ctx.fill(); ctx.strokeStyle = '#b8ae8a'; ctx.lineWidth = 0.025; ctx.stroke();
      }
      ctx.strokeStyle = '#0a2e2a'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(x, by - Hh); ctx.lineTo(x, by + Hh); ctx.stroke();
    }
    function runeUpd(p, dt, I, host) { const k = p.age / p.life; p.x = host.x + p.ox + (p.tx - p.ox) * K.ease(k); p.y = host.y + p.oy + (p.ty - p.oy) * K.ease(k); p.z = host.z + p.oz + (p.tz - p.oz) * k + Math.sin(k * Math.PI) * 1.2; }
    function runeDraw(ctx, p, bx, by, a) { K.add(ctx); K.glow(ctx, '#5affd8', bx, by, 0.6, a * 0.7); K.norm(ctx); glyph(ctx, bx, by, 0.21, p.g, '#0e4a44', a * 0.7); glyph(ctx, bx, by, 0.18, p.g, '#d8fff4', a); }
    const bookFront = (h) => Math.sin(yawOf(h)) > 0;
    // ---- particle layers: two rings of runes turning in the air round you at different tilts,
    // glyphs lifting off the open pages and circling up, and teal dust rising
    const RWC = ['#5affd8', '#9affea', '#ffffff'];
    const tiltRing = (sp, tilt, ph) => (I) => { const a = I.t * sp + ph, ct = Math.cos(tilt), sn = Math.sin(tilt); return [[Math.cos(a), Math.sin(a), 0], [-Math.sin(a) * ct, Math.cos(a) * ct, sn]]; };
    const rwVfx = () => [
      { kind: 'glow', at: (I, h) => [h.x, h.y, h.z + 2.8], r: 4.5, sy: 1, color: '#5affd8', alpha: 0.1 },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 2.7], shape: { k: 'ring', r: 2.55, r0: 2.5, axis: tiltRing(0.5, 0.45, 0) }, rate: 46, life: [0.7, 0.9], tex: 'rune', size: [0, 0.28, 0.28, 0], alpha: [0, 1, 1, 0], pick: RWC },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 3.5], shape: { k: 'ring', r: 1.95, r0: 1.9, axis: tiltRing(-0.7, -0.65, 1) }, rate: 34, life: [0.7, 0.9], tex: 'glyph', size: [0, 0.22, 0.22, 0], alpha: [0, 1, 1, 0], pick: RWC },
      { at: (I, h) => K.chest(h, 0.75, -0.3), shape: { k: 'sphere', r: 0.25 }, rate: 7, life: [1.6, 2.4], speed: [0.6, 1.1], dir: 'up', spread: 0.7, orbit: 1.4, tex: 'glyph', size: [0.1, 0.2, 0], alpha: [0, 1, 0], pick: RWC },
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 2.6, r0: 0.6, h: 4 }, rate: 10, life: [1.5, 2.5], speed: [0.2, 0.5], dir: 'up', tex: 'dust', size: 0.06, alpha: [0, 1, 0], pick: RWC },
    ];
    SIG.runeweaver = {
      vfx: rwVfx,
      reach: { rx: 10, up: 14, dn: 8 },
      plateZ: 7.6,
      view: { k: 0.46, y: -2.8 },
      init(I, st) { st.ct = 0; st.pg = 0; st.pgs = 0; st.riff = 0; st.align = 0; st.rs = 0; },
      tint() { return { c: [120, 255, 220], k: 0.18, e: 0.12 }; },
      light(I) { return { r: 9, c: '#5affd8', f: 0.5 + 0.3 * I.st.align }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        const c = st.ct;
        st.riff = c < 1.6 ? 1 : 0;
        st.align = c < 0.5 ? K.ease(c / 0.5) : c < 1.6 ? 1 : c < 2.4 ? 1 - K.ease((c - 1.6) / 0.8) : 0;
        st.pgs += dt * (st.riff ? 6 : 0.55); st.pg = st.pgs % 1.6; if (st.pg > 1) st.pg = 0;
        st.rs += dt * (st.riff ? 10 : 2.5);
        while (st.rs > 1) {
          st.rs -= 1;
          const y = yawOf(h), k = (Math.random() * 3) | 0, rg = RING[k], a = Math.random() * TAU, p = ringPt(rg, k, a, I.t, st.align);
          I.add({ ox: Math.cos(y) * 1.3 + A.rnd(-0.7, 0.7), oy: Math.sin(y) * 1.3, oz: 2.5, tx: p[0] * rg.R, ty: p[1] * rg.R, tz: CZ + p[2] * rg.R, x: h.x, y: h.y, z: h.z, g: (Math.random() * 8) | 0, life: 1.3, upd: runeUpd, draw: runeDraw });
        }
      },
      ground(ctx, I, h) {
        const t = I.t, st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 3.6); g.addColorStop(0, 'rgba(26,138,122,0.4)'); g.addColorStop(1, 'rgba(26,138,122,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(26,138,122,0.8)'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(0, 0, 3.0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 2.3, 0, TAU); ctx.stroke();
        for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU - t * 0.15; glyph(ctx, Math.cos(a) * 2.65, Math.sin(a) * 2.65, 0.15, i, st.align > 0.3 ? '#ffffff' : '#1a8a7a', 0.9); }
        ctx.restore();
      },
      back(ctx, I, h) { rings(ctx, I, h, false); if (!bookFront(h)) book(ctx, I, h); },
      front(ctx, I, h) { rings(ctx, I, h, true); if (bookFront(h)) book(ctx, I, h); },
    };
  }

  // =====================================================================
  // BLOODTHORN — you stand in the heart of a giant dark rose. Its petals cup round you, low
  // in front and tall behind, deep red going nearly black at the base, and thorned stems
  // spread across the ground from under it. Loose petals drift. Every so often the rose
  // opens wide and throws a gust of petals, then slowly closes again.
  // =====================================================================
  {
    const PER = 9;
    const PET = [];
    const layer = (n, r0, r1, H, w, rot, tone) => { for (let i = 0; i < n; i++) PET.push({ a: rot + (i / n) * TAU, r0, r1, H, w, tone, ph: A.hash(PET.length * 7) * 6 }); };
    layer(8, 1.5, 3.5, 2.3, 0.4, 0.2, 0);
    layer(7, 1.2, 2.7, 2.8, 0.44, 0.65, 1);
    layer(6, 0.95, 1.9, 3.1, 0.5, 1.05, 2);
    const TONE = [['#3a020c', '#a8102a', '#ff5a6a'], ['#4a0410', '#c8142e', '#ff7a88'], ['#5a0614', '#e01a36', '#ff9aa6']];
    const STEM = [];
    for (let i = 0; i < 5; i++) STEM.push({ a: (i / 5) * TAU + 0.5, len: 3.2 + A.hash(i * 3) * 1.4, curl: A.hash(i * 5) > 0.5 ? 1 : -1 });
    function petal(ctx, I, h, p, open) {
      const t = I.t, frontness = Math.max(0, Math.sin(p.a)), H = p.H * (1 - 0.62 * frontness) * (1 - 0.25 * open), r1 = p.r1 * (1 + 0.35 * open) + Math.sin(t * 0.8 + p.ph) * 0.06;
      const P = (r, da, z) => [h.x + Math.cos(p.a + da) * r, BY(h.y + Math.sin(p.a + da) * r * 0.9, h.z + z)];
      const wb = p.w * 0.5, ws = p.w;
      const b0 = P(p.r0, -wb, 0), b1 = P(p.r0, wb, 0), m0 = P((p.r0 + r1) * 0.5, -ws * 1.05, H * 0.45), m1 = P((p.r0 + r1) * 0.5, ws * 1.05, H * 0.45);
      const s0 = P(r1 * 0.98, -ws * 0.75, H * 0.88), s1 = P(r1 * 0.98, ws * 0.75, H * 0.88), top = P(r1 + 0.25, 0, H * 1.12), lip = P(r1 + 0.15, 0, H * 0.92);
      const [c0, c1, c2] = TONE[p.tone];
      const g = ctx.createLinearGradient(0, (b0[1] + b1[1]) / 2, 0, top[1]); g.addColorStop(0, c0); g.addColorStop(0.65, c1); g.addColorStop(1, c2);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(b0[0], b0[1]); ctx.quadraticCurveTo(m0[0], m0[1], s0[0], s0[1]); ctx.quadraticCurveTo(top[0], top[1], s1[0], s1[1]); ctx.quadraticCurveTo(m1[0], m1[1], b1[0], b1[1]); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(30,0,8,0.8)'; ctx.lineWidth = 0.045; ctx.stroke();
      // the rolled-back lip of the petal, catching the light
      ctx.fillStyle = A.rgb(c2, 0.9); ctx.beginPath(); ctx.moveTo(s0[0], s0[1]); ctx.quadraticCurveTo(top[0], top[1], s1[0], s1[1]); ctx.quadraticCurveTo(lip[0], lip[1], s0[0], s0[1]); ctx.fill();
      ctx.strokeStyle = 'rgba(40,0,10,0.45)'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo((b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2); ctx.quadraticCurveTo((m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2, lip[0], lip[1]); ctx.stroke();
    }
    function petals(ctx, I, h, front) {
      const open = I.st.open, list = PET.filter((p) => (Math.sin(p.a) > 0) === front);
      list.sort((p, q) => (front ? 0 : 0) + (Math.sin(p.a) * p.r0 - Math.sin(q.a) * q.r0) + (front ? q.tone - p.tone : p.tone - q.tone) * 0.4);
      for (const p of list) petal(ctx, I, h, p, open);
    }
    function petUpd(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 0.5; p.vy *= 1 - dt * 0.5; p.vz += (-0.4 - p.vz) * dt; p.rot += dt * p.sp; }
    function petDraw(ctx, p, bx, by, a) { ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.fillStyle = A.rgb(p.c, a); ctx.beginPath(); ctx.ellipse(0, 0, 0.2, 0.1 * Math.abs(Math.cos(p.rot * 1.3)) + 0.03, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    // ---- particle layers: petals letting go of the rose and falling, glossy drops of red
    // running off its petals, red pollen rising, a dark red glow behind, and a ring when it opens
    const btVfx = () => [
      { kind: 'glow', side: -1, at: (I, h) => [h.x, h.y, h.z + 2], r: 4.6, sy: 1, color: '#ff2a4a', alpha: 0.1 },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 3.2], shape: { k: 'cyl', r: 3, r0: 1.2, h: 1.6 }, rate: 4, life: [2.2, 3], speed: [0.3, 0.6], dir: 'down', spread: 0.6, tex: 'petal', size: 0.24, sj: [0.7, 1.3], alpha: [0, 1, 1, 0], pick: ['#a8102a', '#c8142e', '#e01a36', '#7a0818'], rot: [0, TAU], spin: [-2, 2] },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 1.6], shape: { k: 'ring', r: 2.6, r0: 1.6 }, rate: 3, life: [0.8, 1.1], speed: [0.2, 0.5], dir: 'down', acc: [0, 0, -6], tex: 'inkdrop', size: 0.14, alpha: [1, 1, 0], pick: ['#c8142e', '#a8102a'], when: (I) => 0.3 + 0.7 * (I.st.open || 0) },
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 3.4, r0: 1, h: 3 }, rate: 9, life: [2, 3], speed: [0.2, 0.5], dir: 'up', spread: 0.8, tex: 'dust', size: 0.07, alpha: [0, 1, 0], pick: ['#ff5a6a', '#ff9aa6', '#ffc8a0'] },
      { kind: 'ring', ground: 1, fire: (I) => { const o = (I.st.open || 0) > 0.9 ? 1 : 0, f = o && !I.st._bo; I.st._bo = o; return f; }, life: 1.4, r: [1.5, 6.5], alpha: [0.5, 0.2, 0], width: [0.14, 0.05, 0.02], color: ['#ff9aa6', '#e01a36', '#3a020c'] },
    ];
    SIG.bloodthorn = {
      vfx: btVfx,
      reach: { rx: 11, up: 14, dn: 8 },
      plateZ: 8.4,
      view: { k: 0.46, y: -2.6 },
      init(I, st) { st.ct = 2; st.open = 0; st.ps = 0; },
      tint() { return { c: [120, 20, 40], k: 0.35, e: 0.06, ol: 1.3 }; },
      light(I) { return { r: 9, c: '#ff2a4a', f: 0.55 + 0.2 * I.st.open }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        const c = st.ct, was = st.open;
        st.open = c < 0.8 ? K.ease(c / 0.8) : c < 2 ? 1 : c < 4.5 ? 1 - K.ease((c - 2) / 2.5) : 0;
        if (was < 0.6 && st.open >= 0.6) for (let i = 0; i < 26; i++) { const a = Math.random() * TAU; I.add({ x: h.x + Math.cos(a) * 2, y: h.y + Math.sin(a) * 2, z: h.z + 2, vx: Math.cos(a) * A.rnd(2, 4), vy: Math.sin(a) * A.rnd(2, 4), vz: A.rnd(1, 3), sp: A.rnd(-5, 5), c: Math.random() < 0.5 ? '#c8142e' : '#8a0a1e', life: 2.6, upd: petUpd, draw: petDraw }); }
        st.ps += dt * 2; while (st.ps > 1) { st.ps -= 1; I.add({ x: h.x + A.rnd(-3, 3), y: h.y + A.rnd(-2.5, 1.5), z: h.z + A.rnd(3, 5), vx: A.rnd(-0.5, 0.5), vy: A.rnd(-0.3, 0.3), sp: A.rnd(-3, 3), c: '#c8142e', life: 3.5, upd: petUpd, draw: petDraw }); }
      },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 4.6); g.addColorStop(0, 'rgba(60,0,12,0.75)'); g.addColorStop(0.6, 'rgba(70,4,16,0.45)'); g.addColorStop(1, 'rgba(70,4,16,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, TAU); ctx.fill();
        // thorned stems spreading out from under the rose
        for (const s of STEM) {
          const P = []; for (let j = 0; j <= 12; j++) { const u = j / 12, a = s.a + s.curl * u * 0.8 + Math.sin(t * 0.5 + s.a) * 0.03 * u, r = 1.6 + u * s.len; P.push([Math.cos(a) * r, Math.sin(a) * r]); }
          ctx.strokeStyle = '#1a2a10'; ctx.lineWidth = 0.16; ctx.lineCap = 'round'; ctx.beginPath(); P.forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke();
          ctx.strokeStyle = '#3a5a20'; ctx.lineWidth = 0.06; ctx.stroke(); ctx.lineCap = 'butt';
          ctx.fillStyle = '#1a2a10'; ctx.beginPath();
          for (let j = 1; j < 12; j++) { const q = P[j], n = P[j + 1], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1, sd = j % 2 ? 1 : -1, nx = (-dy / L) * sd, ny = (dx / L) * sd; ctx.moveTo(q[0] - dx * 0.25, q[1] - dy * 0.25); ctx.lineTo(q[0] + nx * 0.28 + dx * 0.3, q[1] + ny * 0.28 + dy * 0.3); ctx.lineTo(q[0] + dx * 0.25, q[1] + dy * 0.25); }
          ctx.fill();
          const e = P[12]; ctx.fillStyle = '#2a5a20'; ctx.beginPath(); ctx.ellipse(e[0], e[1], 0.32, 0.14, s.a, 0, TAU); ctx.fill();
        }
        ctx.restore();
      },
      back(ctx, I, h) { petals(ctx, I, h, false); },
      front(ctx, I, h) { petals(ctx, I, h, true); },
    };
  }

  // =====================================================================
  // EVENTIDE — dusk settles round you: the ground glows from warm orange at your feet to
  // violet at the edge, the evening star is out above your shoulder, and paper sky lanterns
  // keep lifting off from round you and drifting up into the dark, swaying as they go.
  // Every so often a whole ring of them is let go at once.
  // =====================================================================
  {
    const PER = 9, TOP = 7.6;
    function lantern(ctx, x, y, s, a, t, ph) {
      s *= 1.6; const sw = Math.sin(t * 1.3 + ph) * 0.06, w0 = 0.3 * s, w1 = 0.22 * s, hh = 0.62 * s;
      ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.globalAlpha = a;
      K.add(ctx); K.glow(ctx, '#ffb04a', 0, -hh * 0.4, 1.1 * s, 0.42); K.norm(ctx);
      const g = ctx.createLinearGradient(0, -hh, 0, 0); g.addColorStop(0, '#ff7a4a'); g.addColorStop(0.6, '#ffb860'); g.addColorStop(1, '#fff0b0');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-w0, -hh); ctx.quadraticCurveTo(-w0 * 1.25, -hh * 0.5, -w1, 0); ctx.lineTo(w1, 0); ctx.quadraticCurveTo(w0 * 1.25, -hh * 0.5, w0, -hh); ctx.quadraticCurveTo(0, -hh - 0.08 * s, -w0, -hh); ctx.fill();
      ctx.strokeStyle = 'rgba(170,60,30,0.8)'; ctx.lineWidth = 0.03 * s; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -hh - 0.04 * s); ctx.lineTo(0, 0); ctx.moveTo(-w0 * 0.55, -hh); ctx.quadraticCurveTo(-w0 * 0.7, -hh * 0.5, -w1 * 0.55, 0); ctx.moveTo(w0 * 0.55, -hh); ctx.quadraticCurveTo(w0 * 0.7, -hh * 0.5, w1 * 0.55, 0); ctx.stroke();
      ctx.fillStyle = '#5a2a1a'; ctx.beginPath(); ctx.ellipse(0, 0, w1, 0.05 * s, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.ellipse(0, -0.04 * s, 0.05 * s, 0.08 * s, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
    function lanUpd(p, dt, I) { p.z += p.vz * dt; p.x += Math.sin(p.age * 0.7 + p.sw) * 0.25 * dt + p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 0.8; p.vy *= 1 - dt * 0.8; if (p.z > p.top) p.life = 0; }
    function lanDraw(ctx, p, bx, by, a, k, I) { const f = cl((p.top - p.z) / 2.5); lantern(ctx, bx, by, p.s, Math.min(1, p.age / 0.6) * f, I.t, p.sw); }
    function release(I, h, a, r, z, vz, big) {
      I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.85, z: h.z + z, vz, vx: big ? Math.cos(a) * 0.8 : 0, vy: big ? Math.sin(a) * 0.8 : 0, s: A.rnd(0.85, 1.25) * (big ? 1.1 : 1), top: h.z + TOP + A.rnd(-1, 1), life: 30, upd: lanUpd, draw: lanDraw });
    }
    // ---- particle layers: a warm dusk haze, sparks drifting up off the lanterns, light motes
    // catching the air between them, and a soft glow low round you
    const evVfx = () => [
      { kind: 'glow', side: -1, at: (I, h) => [h.x, h.y, h.z + 1], r: 5, sy: 0.8, color: '#ff8a5a', alpha: 0.1 },
      { lo: 1, side: -1, local: 1, at: (I, h) => [h.x, h.y, h.z + 3], shape: { k: 'cyl', r: 4.5, r0: 1.5, h: 5 }, rate: 3, prewarm: 4, life: [3.5, 4.5], speed: [0.05, 0.15], dir: 'up', tex: 'smoke', size: [2, 3, 3.4], alpha: [0, 0.14, 0], pick: ['#ffb070', '#c878b8', '#ff9a6a'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 2], shape: { k: 'cyl', r: 4, r0: 1, h: 7 }, rate: 14, life: [1.5, 2.5], speed: [0.4, 0.9], dir: 'up', spread: 0.5, tex: 'ember', size: [0.08, 0.06, 0], alpha: [0, 1, 0], pick: ['#ffd36a', '#ffb04a', '#ff7a3a'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 2], shape: { k: 'cyl', r: 4.5, r0: 1, h: 8 }, rate: 8, life: [0.5, 1], tex: 'glint', size: [0, 0.2, 0], alpha: [0, 0.9, 0], pick: ['#fff0c0', '#ffd8a0'] },
    ];
    SIG.eventide = {
      vfx: evVfx,
      reach: { rx: 12, up: 16, dn: 8 },
      plateZ: 12.6,
      view: { k: 0.42, y: -4.4 },
      init(I, st) { st.ct = 0; st.ls = 0; st.seeded = 0; },
      tint() { return { c: [255, 170, 130], k: 0.22, e: 0.1 }; },
      light(I) { return { r: 10, c: '#ff8a5a', f: 0.6 }; },
      update(I, dt, h) {
        const st = I.st;
        if (!st.seeded) { st.seeded = 1; for (let i = 0; i < 9; i++) { const a = A.hash(i * 7) * TAU; release(I, h, a, 1.6 + A.hash(i * 3) * 1.8, 0.8 + i * 1.0, A.rnd(0.55, 0.85), false); } }
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; for (let i = 0; i < 6; i++) release(I, h, (i / 6) * TAU + Math.random() * 0.3, 2.4, 0.4, A.rnd(1.1, 1.4), true); }
        st.ls += dt * 1.15; while (st.ls > 1) { st.ls -= 1; release(I, h, Math.random() * TAU, A.rnd(1.4, 3.2), 0.4, A.rnd(0.55, 0.85), false); }
      },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 5);
        g.addColorStop(0, 'rgba(255,170,110,0.6)'); g.addColorStop(0.35, 'rgba(255,120,110,0.45)'); g.addColorStop(0.7, 'rgba(120,70,220,0.4)'); g.addColorStop(1, 'rgba(80,50,200,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill();
        // lanterns' reflections, warm spots on the ground
        for (let i = 0; i < 9; i++) { const a = A.hash(i * 7) * TAU + t * 0.05, r = 1.6 + A.hash(i * 3) * 2.5, k = 0.5 + 0.5 * Math.sin(t * 1.4 + i); ctx.fillStyle = A.rgb('#ffd08a', 0.25 + 0.25 * k); ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, 0.25, 0.25, 0, 0, TAU); ctx.fill(); }
        ctx.restore();
      },
      back(ctx, I, h) {
        const t = I.t, x = h.x - 2.0, y = BY(h.y - 1.2, h.z + 8.2), k = 0.8 + 0.2 * Math.sin(t * 2.5);
        K.add(ctx); K.glow(ctx, '#c8d8ff', x, y, 1.6, 0.7 * k); K.norm(ctx);
        ctx.fillStyle = '#ffffff'; K.flare(ctx, x, y, 0.9 * k, 0.1, 0); ctx.fill(); K.flare(ctx, x, y, 0.45 * k, 0.15, Math.PI / 4); ctx.fill();
      },
    };
  }

  // =====================================================================
  // GLACIER HEART — a heart of faceted glacier ice floats over your head with a blue light
  // inside that beats, slow and heavy. Great jagged seracs of old ice stand round you and the
  // ground between them is split by deep blue crevasses that light up with every beat.
  // Every so often the heart beats hard enough to crack light across its facets.
  // =====================================================================
  {
    const PER = 9, BEAT = 2.4, HZ = 6.9;
    const HEART = [[0, 0.95], [-0.45, 0.45], [-0.85, -0.05], [-0.88, -0.42], [-0.62, -0.72], [-0.25, -0.7], [0, -0.42], [0.25, -0.7], [0.62, -0.72], [0.88, -0.42], [0.85, -0.05], [0.45, 0.45]];
    const SER = [];
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + 0.35; SER.push({ a, r: 3.3 + A.hash(i * 3) * 0.5, H: (2 + A.hash(i * 5) * 1.5) * (1 - 0.55 * Math.max(0, Math.sin(a))), w: 0.7 + A.hash(i * 7) * 0.35, pk: [A.hash(i * 9), A.hash(i * 11), A.hash(i * 13)] }); }
    const CRV = [];
    for (let i = 0; i < 6; i++) { let a = (i / 6) * TAU + 0.5, r = 0.8; const P = [[Math.cos(a) * r, Math.sin(a) * r]]; for (let j = 0; j < 9; j++) { a += (A.hash(i * 17 + j) - 0.5) * 0.7; r += 0.33; P.push([Math.cos(a) * r, Math.sin(a) * r]); if (j === 4) { const b = a + (A.hash(i * 5) > 0.5 ? 0.7 : -0.7); P.push([Math.cos(b) * (r + 0.5), Math.sin(b) * (r + 0.5)]); P.push([Math.cos(a) * r, Math.sin(a) * r]); } } CRV.push(P); }
    function heart(ctx, I, h) {
      const st = I.st, t = I.t, x = h.x, y = BY(h.y, h.z + HZ) + Math.sin(t * 0.9) * 0.1, sc = 1.55 * (1 + st.beat * 0.07), sx = sc * (0.8 + 0.2 * Math.cos(t * 0.5));
      K.add(ctx); K.glow(ctx, '#5ab8ff', x, y, 2.6 + st.beat * 1.2, 0.5 + 0.4 * st.beat); K.norm(ctx);
      const P = HEART.map(([hx, hy]) => [x + hx * sx, y - hy * sc]), cx = x + 0.08 * sx, cy = y - 0.05 * sc;
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length], l = 0.5 + 0.5 * Math.cos(Math.atan2((a[1] + b[1]) / 2 - cy, (a[0] + b[0]) / 2 - cx) + 2.3);
        ctx.fillStyle = A.rgb(A.mix([60, 140, 230], [220, 246, 255], l * 0.8 + (i % 2) * 0.12), 0.92); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.closePath(); ctx.fill();
      }
      // the light inside
      K.add(ctx); const ik = 0.45 + st.beat * 0.55; ctx.fillStyle = A.rgb('#9ae8ff', 0.55 * ik); ctx.beginPath(); HEART.forEach(([hx, hy], i) => { const px = cx + hx * sx * 0.45 * (1 + st.beat * 0.2), py = cy - hy * sc * 0.45 * (1 + st.beat * 0.2); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.closePath(); ctx.fill(); K.glow(ctx, '#ffffff', cx, cy, 0.7, ik); K.norm(ctx);
      ctx.strokeStyle = 'rgba(240,252,255,0.9)'; ctx.lineWidth = 0.04; K.poly(ctx, P); ctx.stroke();
      ctx.strokeStyle = 'rgba(240,252,255,0.45)'; ctx.lineWidth = 0.025; ctx.beginPath(); for (const p of P) { ctx.moveTo(cx, cy); ctx.lineTo(p[0], p[1]); } ctx.stroke();
      if (st.crack > 0) { K.add(ctx); ctx.strokeStyle = A.rgb('#ffffff', st.crack); ctx.lineWidth = 0.05; ctx.beginPath(); for (let k = 0; k < 5; k++) { let px = cx, py = cy; ctx.moveTo(px, py); for (let j = 0; j < 3; j++) { const a = (k / 5) * TAU + (A.hash(k * 7 + j) - 0.5); px += Math.cos(a) * 0.28 * sc; py += Math.sin(a) * 0.28 * sc; ctx.lineTo(px, py); } } ctx.stroke(); K.norm(ctx); }
    }
    function serac(ctx, x, gy, s, flash) {
      const w = s.w, H = s.H, [p0, p1, p2] = s.pk;
      const top = [[x - w, gy], [x - w * 0.9, gy - H * (0.55 + p0 * 0.2)], [x - w * 0.45, gy - H * (0.8 + p1 * 0.2)], [x - w * 0.05, gy - H], [x + w * 0.35, gy - H * (0.7 + p2 * 0.25)], [x + w * 0.8, gy - H * 0.6], [x + w, gy]];
      const ridge = [x - w * 0.05, gy - H], foot = [x + w * 0.15, gy + 0.05];
      ctx.fillStyle = A.rgb(A.mix([90, 170, 230], [230, 248, 255], flash), 0.95); ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]); for (let i = 1; i <= 3; i++) ctx.lineTo(top[i][0], top[i][1]); ctx.lineTo(foot[0], foot[1]); ctx.closePath(); ctx.fill();
      ctx.fillStyle = A.rgb(A.mix([190, 235, 255], [255, 255, 255], flash), 0.95); ctx.beginPath(); ctx.moveTo(ridge[0], ridge[1]); for (let i = 4; i < top.length; i++) ctx.lineTo(top[i][0], top[i][1]); ctx.lineTo(foot[0], foot[1]); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 0.04; ctx.beginPath(); top.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
      ctx.strokeStyle = 'rgba(40,110,200,0.6)'; ctx.beginPath(); ctx.moveTo(ridge[0], ridge[1]); ctx.lineTo(foot[0], foot[1]); ctx.stroke();
      ctx.strokeStyle = 'rgba(30,90,190,0.35)'; ctx.lineWidth = 0.03; ctx.beginPath(); for (let k = 1; k < 4; k++) { const yy = gy - H * k * 0.2; ctx.moveTo(x - w * 0.85, yy); ctx.lineTo(x + w * 0.1, yy + 0.1); } ctx.stroke();
    }
    function seracs(ctx, I, h, front) {
      const list = SER.filter((s) => (Math.sin(s.a) > 0) === front).sort((p, q) => Math.sin(p.a) - Math.sin(q.a));
      for (const s of list) serac(ctx, h.x + Math.cos(s.a) * s.r, BY(h.y + Math.sin(s.a) * s.r * 0.88, h.z), s, I.st.flash);
    }
    function mistDraw(ctx, p, bx, by, a, k) { ctx.fillStyle = A.rgb('#e8f8ff', 0.3 * a); ctx.beginPath(); ctx.arc(bx, by, 0.3 + k * 0.9, 0, TAU); ctx.fill(); }
    // ---- particle layers: shards of ice circling the heart, snow sparkling down, light frost
    // mist rolling round your feet (matter, outside the glow), glints off the crystals, and
    // your breath showing in the cold
    const ghVfx = () => [
      { kind: 'glow', side: -1, at: (I, h) => [h.x, h.y, h.z + HZ], r: 4.5, sy: 1, color: '#5ab8ff', alpha: 0.1 },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + HZ], shape: { k: 'ring', r: 2.1, r0: 1.6 }, rate: 8, prewarm: 2, life: [1.6, 2.4], orbit: 1.3, tex: 'shard', size: [0, 0.22, 0.22, 0], sj: [0.6, 1.4], alpha: [0, 1, 1, 0], pick: ['#e8f8ff', '#9ad8ff', '#c8ecff'], rot: [0, TAU], spin: [-2, 2] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 9], shape: { k: 'cyl', r: 4, h: 1 }, rate: 10, life: [2.5, 3.5], speed: [0.6, 1], dir: 'down', spread: 0.4, tex: 'flake', size: 0.12, sj: [0.6, 1.3], alpha: [0, 1, 1, 0], pick: ['#ffffff', '#e0f4ff'], rot: [0, TAU], spin: [-1, 1] },
      { add: 0, solid: 1, local: 1, at: (I, h) => [h.x, h.y, h.z + 0.2], shape: { k: 'ring', r: 3.2, r0: 1.4 }, rate: 4, prewarm: 4, life: [3, 4], orbit: 0.15, speed: [0.05, 0.15], dir: 'up', tex: 'smoke', size: [1, 1.6, 1.9], alpha: [0, 0.3, 0], pick: ['#e8f4ff', '#d8ecff'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'shell', r: 2.8 }, rate: 7, life: [0.3, 0.6], tex: 'glint', size: [0, 0.24, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#c8ecff'] },
      { add: 0, solid: 1, at: (I, h) => K.head(h, -0.1), shape: { k: 'point' }, rate: 1.5, life: [0.8, 1.2], speed: [0.4, 0.7], dir: (I, h) => { const d = K.dirs(h); return [d.fx, d.fy, 0.15]; }, tex: 'smoke', size: [0.1, 0.4, 0.6], alpha: [0, 0.4, 0], pick: ['#ffffff'] },
    ];
    SIG.glacierheart = {
      vfx: ghVfx,
      reach: { rx: 11, up: 16, dn: 8 },
      plateZ: 9.9,
      view: { k: 0.44, y: -3.6 },
      init(I, st) { st.ct = 0; st.bt = 0; st.beat = 0; st.crack = 0; st.flash = 0; st.ms = 0; },
      tint() { return { c: [170, 225, 255], k: 0.38, e: 0.16 }; },
      light(I) { return { r: 10, c: '#5ab8ff', f: 0.5 + 0.35 * I.st.beat }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.bt = (st.bt + dt) % BEAT;
        const b = st.bt, big = st.ct < 1.2;
        st.beat = Math.max(Math.exp(-b * 9) * (b < 0.5 ? 1 : 0), b > 0.28 ? Math.exp(-(b - 0.28) * 8) * 0.7 : 0) * (big ? 1.5 : 1);
        st.crack = big ? 1 - st.ct / 1.2 : 0;
        st.flash = big ? Math.max(0, 1 - st.ct / 0.6) : 0;
        st.ms += dt * 3; while (st.ms > 1) { st.ms -= 1; const s = SER[(Math.random() * SER.length) | 0]; I.add({ x: h.x + Math.cos(s.a) * s.r, y: h.y + Math.sin(s.a) * s.r * 0.88, z: h.z + 0.2, vz: 0.25, vx: A.rnd(-0.3, 0.3), life: 2.4, draw: mistDraw }); }
      },
      ground(ctx, I, h) {
        const st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 4.4); g.addColorStop(0, 'rgba(210,240,255,0.6)'); g.addColorStop(0.75, 'rgba(160,215,250,0.4)'); g.addColorStop(1, 'rgba(160,215,250,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4.4, 0, TAU); ctx.fill();
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        const path = new Path2D(); for (const P of CRV) { path.moveTo(P[0][0], P[0][1]); for (let j = 1; j < P.length; j++) path.lineTo(P[j][0], P[j][1]); }
        ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; ctx.strokeStyle = '#0a3a8a'; ctx.lineWidth = 0.15; ctx.stroke(path);
        ctx.strokeStyle = A.rgb(A.mix([60, 140, 230], [220, 248, 255], st.beat), 1); ctx.lineWidth = 0.06; ctx.stroke(path);
        if (st.beat > 0.05) { K.add(ctx); ctx.strokeStyle = A.rgb('#9ae8ff', st.beat * 0.6); ctx.lineWidth = 0.4; ctx.stroke(path); K.norm(ctx); }
        ctx.restore();
      },
      back(ctx, I, h) { seracs(ctx, I, h, false); heart(ctx, I, h); },
      front(ctx, I, h) { seracs(ctx, I, h, true); },
    };
  }

  // =====================================================================
  // VOLTAIC CROWN — a steel circlet sits on your head with five tesla spires standing out of
  // it, and arcs jump constantly from coil to coil round the ring. The ground under you is a
  // circuit board: copper traces run out to pads, with current racing along them. Every so
  // often the crown overloads and every spire fires down into the board.
  // =====================================================================
  {
    const PER = 7, CRZ = 4.05, CRR = 0.82, NSP = 5, SPH = 1.35;
    const TR = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + (A.hash(i) - 0.5) * 0.15, r1 = 1.6 + A.hash(i * 3) * 1.1, turn = (A.hash(i * 5) > 0.5 ? 1 : -1) * Math.PI / 4, r2 = 0.7 + A.hash(i * 7) * 1.0;
      const p0 = [Math.cos(a) * 0.9, Math.sin(a) * 0.9], p1 = [Math.cos(a) * r1, Math.sin(a) * r1], p2 = [p1[0] + Math.cos(a + turn) * r2, p1[1] + Math.sin(a + turn) * r2];
      TR.push({ P: [p0, p1, p2], L: r1 - 0.9 + r2, ph: A.hash(i * 9) });
    }
    const TRACE = new Path2D(); for (const t of TR) { TRACE.moveTo(t.P[0][0], t.P[0][1]); TRACE.lineTo(t.P[1][0], t.P[1][1]); TRACE.lineTo(t.P[2][0], t.P[2][1]); }
    const along = (tr, u) => { const d = u * tr.L, l1 = Math.hypot(tr.P[1][0] - tr.P[0][0], tr.P[1][1] - tr.P[0][1]); if (d < l1) { const k = d / l1; return [tr.P[0][0] + (tr.P[1][0] - tr.P[0][0]) * k, tr.P[0][1] + (tr.P[1][1] - tr.P[0][1]) * k]; } const k = (d - l1) / (tr.L - l1); return [tr.P[1][0] + (tr.P[2][0] - tr.P[1][0]) * k, tr.P[1][1] + (tr.P[2][1] - tr.P[1][1]) * k]; };
    function arc(ctx, x0, y0, x1, y1, seed, w, col) {
      const n = 6; ctx.beginPath(); ctx.moveTo(x0, y0);
      for (let k = 1; k < n; k++) { const u = k / n; ctx.lineTo(x0 + (x1 - x0) * u + (A.hash(seed + k * 3) - 0.5) * 0.3, y0 + (y1 - y0) * u + (A.hash(seed + k * 7) - 0.5) * 0.3); }
      ctx.lineTo(x1, y1);
      ctx.strokeStyle = A.rgb(col, 0.6); ctx.lineWidth = w * 3; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = w; ctx.stroke();
    }
    const spireTop = (h, i, t) => { const a = t * 0.4 + (i / NSP) * TAU; return { a, x: h.x + Math.cos(a) * CRR, y: BY(h.y + Math.sin(a) * CRR, h.z + CRZ + SPH), by: BY(h.y + Math.sin(a) * CRR, h.z + CRZ), wy: h.y + Math.sin(a) * CRR }; };
    function crown(ctx, I, h, front) {
      const t = I.t, st = I.st;
      // the band
      ctx.strokeStyle = '#4a5060'; ctx.lineWidth = 0.28; ctx.beginPath(); ctx.ellipse(h.x, BY(h.y, h.z + CRZ), CRR, CRR * S, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke();
      ctx.strokeStyle = '#c8d0e0'; ctx.lineWidth = 0.1; ctx.stroke();
      for (let i = 0; i < NSP; i++) {
        const s = spireTop(h, i, t); if ((Math.sin(s.a) > 0) !== front) continue;
        ctx.fillStyle = '#6a7080'; ctx.fillRect(s.x - 0.065, s.y, 0.13, s.by - s.y);
        ctx.fillStyle = '#d8dee8'; ctx.fillRect(s.x - 0.065, s.y, 0.045, s.by - s.y);
        for (let k = 0; k < 4; k++) { ctx.strokeStyle = '#c87a3a'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.ellipse(s.x, s.by - 0.2 - k * 0.16, 0.14, 0.05, 0, 0, TAU); ctx.stroke(); }
        ctx.strokeStyle = '#4a5060'; ctx.lineWidth = 0.15; ctx.beginPath(); ctx.ellipse(s.x, s.y, 0.24, 0.1, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#d8e0f0'; ctx.lineWidth = 0.07; ctx.stroke();
        K.add(ctx); K.glow(ctx, '#5ad0ff', s.x, s.y, 0.6 + st.over * 0.8, 0.6 + 0.4 * st.over); K.norm(ctx);
      }
    }
    function arcs(ctx, I, h) {
      const t = I.t, st = I.st, seed = Math.floor(t * 18);
      K.add(ctx);
      for (let i = 0; i < NSP; i++) {
        if (A.hash(seed * 3 + i) < 0.35 && !st.over) continue;
        const a = spireTop(h, i, t), b = spireTop(h, (i + 1) % NSP, t);
        arc(ctx, a.x, a.y, b.x, b.y, seed * 11 + i * 5, 0.05, '#a05aff');
      }
      if (st.over > 0) for (let i = 0; i < NSP; i++) { const s = spireTop(h, i, t), tr = TR[(i * 3 + st.n) % TR.length], e = tr.P[2]; arc(ctx, s.x, s.y, h.x + e[0], BY(h.y + e[1], h.z), seed * 7 + i * 13, 0.05 * st.over, '#5ad0ff'); }
      K.norm(ctx);
    }
    // ---- particle layers: arcs leaping off the crown's spires out to points in the air round
    // you, small arcs crackling between the spires, sparks falling off the crown, and a blue
    // light at your head
    const crownAt = (h) => K.head(h, 0.55);
    const vcVfx = () => [
      { kind: 'glow', at: (I, h) => crownAt(h), r: 3, sy: 1, color: '#8ab8ff', alpha: 0.16 },
      { kind: 'arc', every: [0.18, 0.45], life: 0.22, ends: (I, h) => { const c = crownAt(h), a = Math.random() * TAU, b = Math.random() * TAU, r = 2.4 + Math.random() * 1.4; return [[c[0] + Math.cos(a) * 0.5, c[1] + Math.sin(a) * 0.5, c[2] + 0.4], [h.x + Math.cos(b) * r, h.y + Math.sin(b) * r * 0.9, h.z + 1.5 + Math.random() * 3.5]]; }, jag: 0.6, seg: 8, width: [0.07, 0.04], color: ['#ffffff', '#8ab8ff'], alpha: [0.95, 0.95], glow: 1.5, core: 1 },
      { kind: 'arc', every: [0.08, 0.2], life: 0.12, ends: (I, h) => { const c = crownAt(h), a = Math.random() * TAU, b = a + 1.2 + Math.random(); return [[c[0] + Math.cos(a) * 0.55, c[1] + Math.sin(a) * 0.55, c[2] + 0.45], [c[0] + Math.cos(b) * 0.55, c[1] + Math.sin(b) * 0.55, c[2] + 0.45]]; }, jag: 0.25, seg: 5, width: [0.04, 0.03], color: ['#ffffff', '#c8dcff'], alpha: [0.9, 0.9], glow: 1.2, core: 1 },
      { at: (I, h) => crownAt(h), shape: { k: 'sphere', r: 0.5 }, rate: 16, life: [0.4, 0.8], speed: [1.5, 3.5], dir: 'out', acc: [0, 0, -8], tex: 'spark', size: [0.08, 0.06, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#c8dcff', '#8ab8ff'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 3, r0: 1.4, h: 5 }, rate: 8, life: [0.3, 0.6], tex: 'glint', size: [0, 0.18, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#a8c8ff'] },
    ];
    SIG.voltaiccrown = {
      vfx: vcVfx,
      reach: { rx: 11, up: 14, dn: 8 },
      plateZ: 7.6,
      view: { k: 0.5, y: -2.6 },
      init(I, st) { st.ct = 0; st.over = 0; st.n = 0; },
      tint() { return { c: [160, 200, 255], k: 0.2, e: 0.14 }; },
      light(I) { return { r: 9, c: '#5ad0ff', f: 0.5 + 0.4 * I.st.over }; },
      update(I, dt) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.n = (Math.random() * 16) | 0; }
        st.over = st.ct > PER - 0.9 ? Math.sin(((st.ct - (PER - 0.9)) / 0.9) * Math.PI) : 0;
      },
      ground(ctx, I, h) {
        const t = I.t, st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.fillStyle = 'rgba(14,40,40,0.55)'; ctx.beginPath(); ctx.arc(0, 0, 4.1, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(90,208,255,0.35)'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(0, 0, 4.1, 0, TAU); ctx.stroke();
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.strokeStyle = '#5a2e10'; ctx.lineWidth = 0.16; ctx.stroke(TRACE);
        ctx.strokeStyle = A.rgb(A.mix([200, 122, 58], [200, 240, 255], st.over), 1); ctx.lineWidth = 0.08; ctx.stroke(TRACE);
        // pads and the via ring
        ctx.fillStyle = '#d8904a'; ctx.beginPath(); for (const tr of TR) { const e = tr.P[2]; ctx.moveTo(e[0] + 0.2, e[1]); ctx.arc(e[0], e[1], 0.2, 0, TAU); } ctx.fill();
        ctx.fillStyle = '#102020'; ctx.beginPath(); for (const tr of TR) { const e = tr.P[2]; ctx.moveTo(e[0] + 0.08, e[1]); ctx.arc(e[0], e[1], 0.08, 0, TAU); } ctx.fill();
        ctx.strokeStyle = '#c8803a'; ctx.lineWidth = 0.1; ctx.beginPath(); ctx.arc(0, 0, 0.9, 0, TAU); ctx.stroke();
        // current pulses
        K.add(ctx);
        for (let i = 0; i < TR.length; i++) { const tr = TR[i], u = (t * (0.5 + st.over) + tr.ph) % 1, [x, y] = along(tr, u); K.glow(ctx, '#5ad0ff', x, y, 0.45 + st.over * 0.4, 0.9); }
        if (st.over > 0) for (const tr of TR) { const e = tr.P[2]; K.glow(ctx, '#a05aff', e[0], e[1], 0.9, st.over * 0.8); }
        K.norm(ctx);
        ctx.fillStyle = '#ffffff'; for (let i = 0; i < TR.length; i++) { const tr = TR[i], u = (t * (0.5 + st.over) + tr.ph) % 1, [x, y] = along(tr, u); ctx.fillRect(x - 0.05, y - 0.05, 0.1, 0.1); }
        ctx.restore();
      },
      back(ctx, I, h) { crown(ctx, I, h, false); },
      front(ctx, I, h) { crown(ctx, I, h, true); arcs(ctx, I, h); },
    };
  }
})();
