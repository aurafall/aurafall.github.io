'use strict';
/* Aurafall — hand-built Epic signatures, part one:
   Nebulite, Runeweaver, Bloodthorn. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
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

})();
