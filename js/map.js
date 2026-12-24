'use strict';
/* Aurafall — the map: every place, road, tree and stone, and the small things that move.
   x runs east, y runs south, z up. The plaza is at 0,0. The world engine is in world.js. */
(function () {
  const A = window.A, R = A.R, M = R.M, G = R.G, W = A.World, S = R.S, TAU = A.TAU;
  const { addStatic } = W.kit;
  // every place is written around its own spot; at() sets the whole of it down dx, dy from there
  let ox = 0, oy = 0;
  const at = (dx, dy, place) => { ox = dx; oy = dy; place(); ox = oy = 0; };
  const decal = (layer, pts, slot, k, fixed) => W.kit.decal(layer, ox || oy ? pts.map((v, i) => v + (i % 2 ? oy : ox)) : pts, slot, k, fixed);
  const obb = (x, y, w, d, a) => W.kit.obb(x + ox, y + oy, w, d, a), circ = (x, y, q) => W.kit.circ(x + ox, y + oy, q);
  const floors = (...l) => { for (const f of l) { if (f.r) { f.x += ox; f.y += oy; } else { f.x0 += ox; f.x1 += ox; f.y0 += oy; f.y1 += oy; } W.floors.push(f); } };
  const rand = A.seeded(4471);
  const rr = (a, b) => a + rand() * (b - a);
  const pick = (l) => l[(rand() * l.length) | 0];
  const I = M.id();

  // ground layers, bottom to top (shadows sit on 20)
  const L = { REGION: 0, PATCH: 1, BLADE: 2, EDGE: 3, ROAD: 4, STONE: 5, SHORE: 6, WET: 7, W1: 8, W2: 9, W3: 10, PLAZA: 11, PLAZA2: 12, LITTER: 14, STEM: 15, FLOWER: 16 };

  const WOOD = '#8a5f3c', WOOD2 = '#6a462c', WOOD3 = '#a9794c', IRON = '#474b55', ST1 = '#b5b0a4', ST2 = '#9a958a', ST3 = '#7b776f', GOLD = '#e8c76a', NAVY = '#2c3766';

  // ---------- flat shapes ----------
  const quad = (x, y, w, h, a) => {
    const c = Math.cos(a), s = Math.sin(a), hw = w / 2, hh = h / 2, o = [];
    for (const [px, py] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]) o.push(x + px * c - py * s, y + px * s + py * c);
    return o;
  };
  const poly = (x, y, rx, n, rot = 0, jit = 0, ry = rx) => {
    const o = [];
    for (let i = 0; i < n; i++) { const a = rot + (i / n) * TAU, k = 1 + (jit ? (rand() - 0.5) * jit : 0); o.push(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); }
    return o;
  };
  const sector = (r0, r1, a0, a1, n = 3) => {
    const o = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; o.push(Math.cos(a) * r1, Math.sin(a) * r1); }
    for (let i = n; i >= 0; i--) { const a = a0 + ((a1 - a0) * i) / n; o.push(Math.cos(a) * r0, Math.sin(a) * r0); }
    return o;
  };
  // a smooth line through the points, sampled every `step`
  const curve = (pts, step = 1.5) => {
    const o = [], n = pts.length;
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      const m = Math.max(1, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
      for (let j = 0; j < m; j++) {
        const t = j / m, t2 = t * t, t3 = t2 * t;
        o.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3)));
      }
    }
    o.push(pts[n - 1].slice());
    return o;
  };

  // ---------- a group of blocks around one spot ----------
  // colours starting with @ are palette slots, so the weather recolours them
  const kit = (x, y, yaw = 0) => {
    x += ox; y += oy;
    const base = M.chain(M.t(x, y, 0), M.rz(yaw)), parts = [], c = Math.cos(yaw), s = Math.sin(yaw);
    const wx = (px, py) => x + px * c - py * s, wy = (px, py) => y + px * s + py * c;
    const k = {
      parts,
      add(mesh, m, col, o) {
        const p = Object.assign({ mesh, m: M.mul(base, m) }, o);
        if (col[0] === '@') p.slot = col.slice(1); else p.c = col;
        parts.push(p); return k;
      },
      // box standing on z
      b(px, py, z, w, d, h, col, o = {}) {
        return k.add(G.box(w, d, h), M.chain(M.t(px, py, z), o.rz ? M.rz(o.rz) : I, o.tilt ? M.chain(M.rx(o.tilt[0]), M.ry(o.tilt[1])) : I, M.t(0, 0, h / 2)), col, o);
      },
      // n-sided drum standing on z
      f(n, r1, r2, h, px, py, z, col, o = {}) {
        return k.add(G.frustum(n, r1, r2, h, o.rot || 0), M.chain(M.t(px, py, z), o.tilt ? M.chain(M.rx(o.tilt[0]), M.ry(o.tilt[1])) : I, M.t(0, 0, h / 2)), col, o);
      },
      cone(n, r, h, px, py, z, col, o = {}) { return k.add(G.pyramid(n, r, h, o.rot || 0), M.t(px, py, z + h / 2), col, o); },
      hit(px, py, w, d, a = 0) { W.kit.obb(wx(px, py), wy(px, py), w, d, yaw + a); return k; },
      hitc(px, py, r) { W.kit.circ(wx(px, py), wy(px, py), r); return k; },
      light(px, py, z, r, col, f, kind) { W.lights.push({ x: wx(px, py), y: wy(px, py), z, r, c: col, f, kind }); return k; },
      prop(kind, px, py, z, o) { W.props.push(Object.assign({ kind, x: wx(px, py), y: wy(px, py), z }, o)); return k; },
      done(dy = 0, opt) { addStatic(parts, y + dy, opt); return k; },
    };
    return k;
  };
  // two slopes of shingles, ridge along the group's x
  const roof = (k, px, py, z, w, d, h, over, cols, rows = 5) => {
    const half = d / 2 + over, th = Math.atan2(h, half), len = Math.hypot(h, half), full = w + over * 1.6;
    k.add(G.roof(w, d, h * (d / 2) / half + 0.02), M.t(px, py, z + (h * (d / 2)) / half / 2), cols[2], { bias: -1.2 });
    for (const s of [-1, 1]) for (let i = 0; i < rows; i++) {
      const t = (i + 0.42) / rows, seg = 2 + (i % 2);
      for (let j = 0; j < seg; j++) {
        const sw = full / seg;
        k.add(G.box(sw - 0.03, (len / rows) * 1.25, 0.24), M.chain(M.t(px - full / 2 + sw * (j + 0.5), py + s * half * (1 - t), z + h * t - over * Math.tan(th) * 0.2), M.rx(-s * th + s * 0.05), M.t(0, 0, 0.12)), cols[(i + j) % 2], { sh: j === 0 && i % 2 === 0 ? undefined : false });
      }
    }
    k.b(px, py, z + h - 0.1, full + 0.3, 0.55, 0.32, cols[1], { sh: false, bias: 0.4 });
  };
  const awn = (k, px, py, z, w, d, c1, c2, tilt = -0.36) => {
    const n = Math.max(4, Math.round(w / 1.1));
    for (let i = 0; i < n; i++) k.add(G.box(w / n + 0.02, d, 0.14), M.chain(M.t(px - w / 2 + (w / n) * (i + 0.5), py, z), M.rx(tilt)), i % 2 ? c1 : c2);
    for (let i = 0; i < n; i++) k.add(G.box(w / n - 0.06, 0.08, 0.5), M.chain(M.t(px - w / 2 + (w / n) * (i + 0.5), py, z), M.rx(tilt), M.t(0, d / 2, -0.25)), i % 2 ? c1 : c2, { sh: false, snow: false });
  };
  const win = (k, px, py, z, w = 1, h = 1.2) => k.b(px, py, z - 0.12, w + 0.3, 0.16, h + 0.26, WOOD2, { sh: false, bias: 1.2 }).b(px, py + 0.05, z, w, 0.16, h, '#ffdf97', { e: 0.55, sh: false, bias: 1.4 }).b(px, py + 0.1, z, 0.1, 0.18, h, WOOD2, { sh: false, bias: 1.5 }).b(px, py + 0.1, z + h / 2 - 0.05, w, 0.18, 0.1, WOOD2, { sh: false, bias: 1.5 });

  // ---------- things that grow ----------
  function leafy(x, y, s = 1, a = '@leaf', b = '@leaf2') {
    const k = kit(x, y, rr(0, TAU)), tl = () => [rr(-0.2, 0.2), rr(-0.2, 0.2)];
    k.f(6, 0.62 * s, 0.4 * s, 3.6 * s, 0, 0, 0, WOOD2, { snow: false });
    for (let i = 0; i < 3; i++) { const t = (i / 3) * TAU; k.b(Math.cos(t) * 0.55 * s, Math.sin(t) * 0.55 * s, -0.1, 0.5 * s, 0.34 * s, 0.6 * s, WOOD2, { rz: t, tilt: [0, 0.5], sh: false, snow: false }); }
    const n = 5, a0 = rr(0, 1);
    for (let i = 0; i < n; i++) { const t = a0 + (i / n) * TAU, z = rr(2.2, 2.6) * s; k.b(Math.cos(t) * 1.55 * s, Math.sin(t) * 1.55 * s, rr(2.7, 3.3) * s, z, z, z * 0.86, i % 2 ? a : a, { rz: rr(0, TAU), tilt: tl() }); }
    for (let i = 0; i < 3; i++) { const t = a0 + 0.5 + (i / 3) * TAU, z = rr(2.1, 2.5) * s; k.b(Math.cos(t) * 0.85 * s, Math.sin(t) * 0.85 * s, rr(4.3, 4.8) * s, z, z, z * 0.85, b, { rz: rr(0, TAU), tilt: tl(), bias: 0.4 }); }
    k.b(0, 0, 5.6 * s, 2.1 * s, 2.1 * s, 1.8 * s, b, { rz: rr(0, TAU), tilt: tl(), bias: 0.9 });
    k.done(0.5 * s, { fade: true, name: 'tree' }).hitc(0, 0, 0.75 * s);
  }
  function pine(x, y, s = 1, a = '@pine', b = '@pine2') {
    const k = kit(x, y, rr(0, TAU));
    k.f(6, 0.5 * s, 0.38 * s, 2.2 * s, 0, 0, 0, WOOD2, { snow: false });
    const T = [[2.7, 2.3, 1.3], [2.25, 2.2, 2.8], [1.75, 2.0, 4.2], [1.2, 1.9, 5.5]];
    T.forEach(([r, h, z], i) => k.f(7, r * s, r * 0.2 * s, h * s, 0, 0, z * s, i < 2 ? a : b, { rot: i * 0.45, bias: i * 0.5, tilt: [rr(-0.05, 0.05), rr(-0.05, 0.05)] }));
    k.cone(7, 0.7 * s, 1.7 * s, 0, 0, 6.8 * s, b, { bias: 2 });
    k.done(0.5 * s, { fade: true, name: 'pine' }).hitc(0, 0, 0.75 * s);
  }
  // wide blossom tree, with fallen petals round it
  function sakura(x, y, s = 1) {
    const k = kit(x, y, rr(0, TAU)), bark = '#5b4038';
    k.b(0, 0, 0, 0.8 * s, 0.7 * s, 2.4 * s, bark, { tilt: [0.1, 0.12], snow: false });
    for (let i = 0; i < 3; i++) { const t = (i / 3) * TAU + 0.4; k.add(G.box(0.36 * s, 0.36 * s, 2.6 * s), M.chain(M.t(0.2 * s, -0.1 * s, 2.2 * s), M.rz(t), M.ry(0.85), M.t(0, 0, 1.2 * s)), bark, { sh: false, snow: false }); }
    const c = ['@blossom', '@blossom2'];
    for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU + rr(-0.2, 0.2), z = rr(2.2, 2.9) * s; k.b(Math.cos(t) * 2.1 * s, Math.sin(t) * 2.1 * s, rr(3.0, 3.6) * s, z, z, 1.35 * s, c[i % 3 ? 0 : 1], { rz: rr(0, TAU), tilt: [rr(-0.2, 0.2), rr(-0.2, 0.2)] }); }
    for (let i = 0; i < 4; i++) { const t = (i / 4) * TAU + 0.3, z = rr(2.1, 2.6) * s; k.b(Math.cos(t) * 1.0 * s, Math.sin(t) * 1.0 * s, rr(4.0, 4.5) * s, z, z, 1.3 * s, c[1], { rz: rr(0, TAU), tilt: [rr(-0.18, 0.18), rr(-0.18, 0.18)], bias: 0.6 }); }
    k.done(0.5 * s, { fade: true, name: 'sakura' }).hitc(0, 0, 0.7 * s);
    for (let i = 0; i < 20; i++) { const t = rr(0, TAU), r = Math.sqrt(rand()) * 4.6 * s; decal(L.LITTER, quad(x + Math.cos(t) * r, y + Math.sin(t) * r, 0.34, 0.24, rr(0, 3)), pick(['blossom', 'blossom2', 'blossom2']), 1.08); }
  }
  function birch(x, y, s = 1) {
    const k = kit(x, y, rr(0, TAU));
    k.f(6, 0.4 * s, 0.3 * s, 5.2 * s, 0, 0, 0, '#dfdacc', { snow: false });
    for (const z of [1.1, 2.3, 3.2]) k.b(0.1 * s, 0, z * s, 0.7 * s, 0.68 * s, 0.16 * s, '#40392f', { sh: false, snow: false, rz: z });
    for (let i = 0; i < 6; i++) { const t = i * 2.4, z = rr(1.7, 2.3) * s; k.b(Math.cos(t) * 0.95 * s, Math.sin(t) * 0.95 * s, (3.7 + i * 0.52) * s, z, z, z * 0.8, i % 2 ? '@gold2' : '@gold', { rz: rr(0, TAU), tilt: [rr(-0.25, 0.25), rr(-0.25, 0.25)], bias: i * 0.12 }); }
    k.done(0.4 * s, { fade: true, name: 'birch' }).hitc(0, 0, 0.6 * s);
    for (let i = 0; i < 12; i++) { const t = rr(0, TAU), r = Math.sqrt(rand()) * 3.4 * s; decal(L.LITTER, quad(x + Math.cos(t) * r, y + Math.sin(t) * r, 0.42, 0.28, rr(0, 3)), pick(['gold', 'gold2']), 1.05); }
  }
  function willow(x, y, s = 1) {
    const k = kit(x, y, rr(0, TAU));
    k.f(6, 0.7 * s, 0.45 * s, 4 * s, 0, 0, 0, WOOD2, { snow: false, tilt: [0.06, -0.08] });
    for (let i = 0; i < 5; i++) { const t = (i / 5) * TAU; k.b(Math.cos(t) * 1.3 * s, Math.sin(t) * 1.3 * s, 3.8 * s, 2.3 * s, 2.3 * s, 1.7 * s, '@leaf', { rz: rr(0, TAU), tilt: [rr(-0.15, 0.15), rr(-0.15, 0.15)] }); }
    k.b(0, 0, 4.9 * s, 2.5 * s, 2.5 * s, 1.5 * s, '@leaf2', { rz: 0.4, bias: 0.9 });
    for (let i = 0; i < 16; i++) { const t = (i / 16) * TAU, r = (2.35 + (i % 2) * 0.35) * s, h = rr(2.1, 3.1) * s; k.b(Math.cos(t) * r, Math.sin(t) * r, 4.6 * s - h, 0.62 * s, 0.34 * s, h, i % 3 ? '@leaf2' : '@leaf', { rz: t + Math.PI / 2, tilt: [rr(-0.07, 0.07), 0], sh: false, bias: Math.sin(t + 0) > 0 ? 0.5 : -0.5 }); }
    k.done(0.6 * s, { fade: true, name: 'willow' }).hitc(0, 0, 0.8 * s);
  }
  function bush(x, y, s = 1, a = '@leaf', b = '@leaf2', berry) {
    const k = kit(x, y, rr(0, TAU));
    for (let i = 0; i < 4; i++) { const z = rr(1, 1.5) * s, t = i * 1.7; k.b(Math.cos(t) * 0.55 * s, Math.sin(t) * 0.55 * s, -0.1 + (i === 3 ? 0.5 * s : 0), z, z, z * 0.82, i > 1 ? b : a, { rz: rr(0, TAU), tilt: [rr(-0.2, 0.2), rr(-0.2, 0.2)], bias: i === 3 ? 0.4 : 0 }); }
    if (berry) for (let i = 0; i < 7; i++) { const t = rr(0, TAU); k.b(Math.cos(t) * 0.9 * s, Math.sin(t) * 0.9 * s, rr(0.5, 1.2) * s, 0.24, 0.24, 0.24, berry, { sh: false, snow: false, bias: 1.2 }); }
    k.done(0.6 * s, { name: 'bush' });
  }
  function rock(x, y, s = 1, moss) {
    const k = kit(x, y, rr(0, TAU)), n = 1 + ((rand() * 3) | 0);
    for (let i = 0; i < n; i++) {
      const r = rr(0.9, 1.5) * s * (i ? 0.7 : 1), h = rr(0.9, 1.7) * s * (i ? 0.7 : 1), px = i ? rr(-1.4, 1.4) * s : 0, py = i ? rr(-1, 1) * s : 0;
      k.f(5 + (i % 2), r, r * rr(0.55, 0.75), h, px, py, -0.2, '@rock', { rot: rr(0, 2), tilt: [rr(-0.18, 0.18), rr(-0.18, 0.18)] });
      if (moss && !i) k.f(5, r * 0.62, r * 0.5, 0.2, 0, 0, h - 0.24, '@g1', { rot: rr(0, 2), sh: false, bias: 0.5 });
    }
    k.done(0.8 * s, { name: 'rock' }).hitc(0, 0, 1.05 * s);
  }
  function mushrooms(x, y, s = 1, col = '#d9493f', glow = 0) {
    const k = kit(x, y, rr(0, TAU));
    for (let i = 0; i < 4; i++) {
      const q = (i ? rr(0.45, 0.75) : 1.1) * s, px = i ? rr(-1, 1) * s : 0, py = i ? rr(-0.8, 0.8) * s : 0;
      k.f(6, 0.2 * q, 0.26 * q, 0.8 * q, px, py, 0, '#efe6d2', { snow: false, sh: false });
      k.f(8, 0.72 * q, 0.3 * q, 0.46 * q, px, py, 0.72 * q, col, { e: glow });
      if (!glow) k.b(px + 0.25 * q, py + 0.2 * q, 0.98 * q, 0.2 * q, 0.2 * q, 0.14 * q, '#fff4e6', { sh: false, snow: false, bias: 0.6 });
    }
    if (glow) k.light(0, 0, 0.8, 4.5 * s, col, 0.5, 'shroom');
    k.done(0.5 * s, { name: 'mush' });
  }
  function reeds(x, y) {
    const k = kit(x, y);
    for (let j = 0; j < 5; j++) { const h = rr(1.3, 2.6), px = rr(-0.7, 0.7), py = rr(-0.4, 0.4); k.b(px, py, -0.2, 0.13, 0.13, h, '@leaf', { tilt: [rr(-0.18, 0.18), rr(-0.18, 0.18)], snow: false, sh: false }); if (j % 2) k.b(px, py, h - 0.6, 0.26, 0.26, 0.6, '#7a4f2c', { sh: false, snow: false, bias: 0.4 }); }
    k.done(0.3);
  }
  function log(x, y, a, len = 4) {
    const k = kit(x, y, a);
    k.add(G.prism(8, 0.62, len, 0.2), M.chain(M.t(0, 0, 0.55), M.ry(Math.PI / 2)), WOOD2);
    k.add(G.prism(8, 0.5, 0.06, 0.2), M.chain(M.t(len / 2 + 0.03, 0, 0.55), M.ry(Math.PI / 2)), '#c9a06c', { sh: false });
    k.b(-len * 0.2, 0, 1.0, len * 0.35, 0.8, 0.2, '@g1', { sh: false }).done(0.7).hit(0, 0, len, 1.1);
  }
  const FLOWERS = ['#ffe36e', '#ff8fb1', '#ffffff', '#b8a6ff', '#ff9e5e', '#8fd0ff'];
  function flowers(x, y, n, r, cols = [pick(FLOWERS), '#ffffff']) {
    for (let i = 0; i < n; i++) {
      const t = rr(0, TAU), q = Math.sqrt(rand()) * r, fx = x + Math.cos(t) * q, fy = y + Math.sin(t) * q, z = rr(0.17, 0.26), h = rr(0.35, 0.7), c = pick(cols);
      decal(L.STEM, [fx - 0.06, fy, fx + 0.06, fy, fx + 0.03, fy - h, fx - 0.03, fy - h], 'g2', 0.72);
      for (let p = 0; p < 4; p++) { const a = (p / 4) * TAU + 0.4; decal(L.FLOWER, quad(fx + Math.cos(a) * z, fy - h + Math.sin(a) * z, z * 1.25, z * 1.25, a), null, 1, c); }
      decal(L.FLOWER + 1, quad(fx, fy - h, z * 0.9, z * 0.9, 0.4), null, 1, c === '#ffe36e' ? '#d98a2a' : '#ffd34d');
    }
  }

  // ---------- small furniture ----------
  function lamp(x, y, side = 1) {
    const k = kit(x, y);
    k.f(6, 0.72, 0.5, 0.55, 0, 0, 0, ST3).b(0, 0, 0.5, 0.3, 0.3, 4.9, IRON, { snow: false }).b(side * 0.55, 0, 5.2, 1.5, 0.2, 0.2, IRON, { sh: false }).b(side * 0.35, 0, 4.7, 0.12, 0.12, 0.7, IRON, { tilt: [0, side * 0.8], sh: false });
    k.b(side * 1.1, 0, 4.86, 0.08, 0.08, 0.36, IRON, { sh: false }).f(6, 0.36, 0.5, 0.8, side * 1.1, 0, 4.0, '#ffd98a', { e: 0.9, snow: false }).f(6, 0.62, 0.12, 0.32, side * 1.1, 0, 4.8, IRON, { bias: 0.4 }).f(6, 0.3, 0.36, 0.14, side * 1.1, 0, 3.86, IRON, { sh: false });
    k.light(side * 1.1, 0, 4.4, 13, '#ffcf7a', 1, 'lamp').done(0.5, { name: 'lamp' }).hitc(0, 0, 0.55);
  }
  function fence(pts, gap) {
    for (let q = 0; q < pts.length - 1; q++) {
      if (gap === q) continue;
      const [x1, y1] = pts[q], [x2, y2] = pts[q + 1], len = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), n = Math.max(1, Math.round(len / 2.4));
      const k = kit((x1 + x2) / 2, (y1 + y2) / 2, a);
      for (let i = 0; i <= n; i++) k.b(-len / 2 + (len * i) / n, 0, 0, 0.36, 0.36, 1.7, WOOD2, { tilt: [rr(-0.05, 0.05), rr(-0.05, 0.05)] });
      k.b(0, 0, 1.15, len, 0.16, 0.24, WOOD).b(0, 0, 0.55, len, 0.16, 0.24, WOOD, { sh: false }).hit(0, 0, len, 0.5);
      k.done(Math.abs(y2 - y1) / 2 * 0.2 + 0.3);
    }
  }
  function crate(x, y, s = 1, yaw = rr(0, TAU)) {
    kit(x, y, yaw).b(0, 0, 0, 1.6 * s, 1.6 * s, 1.6 * s, WOOD3).b(0, 0, 1.6 * s, 1.68 * s, 0.3 * s, 0.1 * s, WOOD2, { sh: false }).b(0, 0, 0.1 * s, 1.68 * s, 1.68 * s, 0.2 * s, WOOD2, { sh: false, bias: 0.1 }).b(0, 0, 1.3 * s, 1.68 * s, 1.68 * s, 0.2 * s, WOOD2, { sh: false, bias: 0.1 }).hit(0, 0, 1.6 * s, 1.6 * s).done(0.8 * s);
  }
  function barrel(x, y, c = WOOD) {
    const q = rr(0, 1);
    kit(x, y).f(8, 0.66, 0.8, 0.85, 0, 0, 0, c, { rot: q }).f(8, 0.8, 0.66, 0.85, 0, 0, 0.85, c, { rot: q }).f(8, 0.8, 0.8, 0.16, 0, 0, 0.35, IRON, { sh: false, bias: 0.05 }).f(8, 0.8, 0.8, 0.16, 0, 0, 1.2, IRON, { sh: false, bias: 0.05 }).hitc(0, 0, 0.8).done(0.7);
  }
  function bench(x, y, a) {
    kit(x, y, a).b(0, 0, 0.72, 3.6, 0.42, 0.2, WOOD3).b(0, 0.48, 0.72, 3.6, 0.42, 0.2, WOOD3).b(0, -0.42, 1.2, 3.6, 0.18, 0.7, WOOD3, { tilt: [0.14, 0], bias: -0.4 }).b(-1.4, 0.1, 0, 0.26, 1.1, 0.72, IRON).b(1.4, 0.1, 0, 0.26, 1.1, 0.72, IRON).hit(0, 0.1, 3.6, 1.3).done(0.6);
  }
  function banner(x, y, c1, c2, h = 7) {
    const k = kit(x, y);
    k.f(6, 0.6, 0.45, 0.5, 0, 0, 0, ST3).b(0, 0, 0.4, 0.26, 0.26, h, WOOD2, { snow: false }).b(0, 0.1, h - 0.3, 2.3, 0.2, 0.2, WOOD2, { sh: false }).f(4, 0.3, 0.02, 0.6, 0, 0, h + 0.4, GOLD, { e: 0.2 });
    k.b(0, 0.18, h - 3.5, 1.9, 0.1, 3.2, c1, { snow: false, bias: 0.3 }).add(G.pyramid(4, 0.95, 0.9, 0), M.chain(M.t(0, 0.18, h - 3.85), M.s(1, 0.05, 1), M.rx(Math.PI)), c1, { sh: false, bias: 0.3 });
    k.add(G.box(0.72, 0.06, 0.72), M.chain(M.t(0, 0.26, h - 1.7), M.ry(Math.PI / 4)), c2, { sh: false, bias: 0.6, e: 0.15 }).b(0, 0.26, h - 3.3, 1.9, 0.06, 0.18, c2, { sh: false, bias: 0.6 });
    k.hitc(0, 0, 0.6).done(0.4, { fade: true });
  }
  function planter(x, y, a, cols) {
    const k = kit(x, y, a);
    k.b(0, 0, 0, 3.6, 1.8, 0.9, ST2).b(0, 0, 0.9, 3.9, 2.1, 0.2, ST1).b(0, 0, 1.02, 3.3, 1.5, 0.14, '#5a4030', { sh: false, bias: 0.2, snow: false });
    for (let i = 0; i < 5; i++) k.b(-1.3 + i * 0.65, (i % 2) * 0.4 - 0.2, 1.05, 0.9, 0.9, 0.7, i % 2 ? '@leaf2' : '@leaf', { rz: i, tilt: [0.1, -0.1], sh: false, bias: 0.5 });
    for (let i = 0; i < 10; i++) k.b(rr(-1.5, 1.5), rr(-0.5, 0.6), rr(1.6, 1.9), 0.3, 0.3, 0.26, pick(cols), { rz: rr(0, 1), sh: false, snow: false, bias: 1.4 });
    k.hit(0, 0, 3.9, 2.1).done(1);
  }
  function sign(x, y, boards) {
    const k = kit(x, y);
    k.b(0, 0, 0, 0.32, 0.32, 3.6, WOOD2);
    boards.forEach((a, i) => { const z = 3.0 - i * 0.72; k.add(G.box(1.9, 0.14, 0.5), M.chain(M.t(0, 0.1, z), M.rz(a), M.t(0.75, 0, 0)), WOOD3, { bias: 0.3 }).add(G.box(0.36, 0.13, 0.36), M.chain(M.t(0, 0.1, z), M.rz(a), M.t(1.7, 0, 0), M.ry(Math.PI / 4)), WOOD3, { sh: false, bias: 0.3 }).add(G.box(1.1, 0.16, 0.1), M.chain(M.t(0, 0.1, z), M.rz(a), M.t(0.7, 0, 0)), '#5a3d24', { sh: false, bias: 0.5 }); });
    k.hitc(0, 0, 0.45).done(0.3);
  }

  // ---------- roads ----------
  const roadLine = []; // every road point with its width, so nothing grows on them
  function road(pts, width, stones = true) {
    const l = curve(pts, 1.5);
    for (let i = 0; i < l.length; i++) {
      const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], an = Math.atan2(b[1] - a[1], b[0] - a[0]), [x, y] = l[i];
      roadLine.push([x, y, width / 2]);
      const nx = -Math.sin(an), ny = Math.cos(an);
      decal(L.EDGE, quad(x, y, 2.1, width + rr(0.9, 1.7), an + rr(-0.05, 0.05)), 'dirt', 0.86);
      decal(L.ROAD, quad(x, y, 1.9, width + rr(0.1, 0.5), an), 'dirt', 1.02);
      if (!stones) {
        for (let j = 0; j < 2; j++) { const o = rr(-width / 2, width / 2); decal(L.STONE, poly(x + nx * o + rr(-0.6, 0.6), y + ny * o, rr(0.1, 0.24), 5), pick(['stone', 'rock']), rr(0.85, 1.1)); }
        if (i % 2) decal(L.STONE, quad(x + nx * width * 0.24, y + ny * width * 0.24, 1.6, 0.34, an), 'dirt', 0.88), decal(L.STONE, quad(x - nx * width * 0.24, y - ny * width * 0.24, 1.6, 0.34, an), 'dirt', 0.88);
        continue;
      }
      const n = Math.max(2, Math.round(width / 1.25)), sh = (i % 2) * 0.5;
      for (let j = 0; j < n + (sh ? 1 : 0); j++) {
        const o = ((j + 0.5 - sh) / n - 0.5) * width, edge = Math.abs(o) > width * 0.42;
        if (edge && rand() < 0.35) continue;
        decal(L.STONE, quad(x + nx * o + rr(-0.06, 0.06), y + ny * o + rr(-0.06, 0.06), rr(1.2, 1.38), (width / n) * rr(0.8, 0.92) * (edge ? 0.8 : 1), an + rr(-0.06, 0.06)), 'path', rr(0.82, 1.06));
      }
      // grass creeping in from the sides
      if (rand() < 0.7) { const q = rand() < 0.5 ? 1 : -1, o = q * (width / 2 + rr(0.2, 0.7)); decal(L.STONE + 0.5, quad(x + nx * o, y + ny * o, rr(0.7, 1.7), rr(0.4, 0.9), an + rr(-0.4, 0.4)), pick(['g1', 'g2', 'ground']), 0.98); }
    }
    return l;
  }

  // ---------- water ----------
  const LAKE = { x: -77, y: 61, rx: 17, ry: 13 };
  const lakeR = (a) => 1 + Math.sin(a * 3 + 0.7) * 0.07 + Math.cos(a * 2 - 0.4) * 0.06 + Math.sin(a * 5) * 0.025;
  const lakePts = (grow) => { const o = []; for (let i = 0; i < 34; i++) { const a = (i / 34) * TAU, k = lakeR(a); o.push(LAKE.x + Math.cos(a) * (LAKE.rx * k + grow), LAKE.y + Math.sin(a) * (LAKE.ry * k + grow)); } return o; };
  const BRIDGE = { x: -80.4, y: 2, len: 13, w: 5 }, LOGBR = { x: -63.4, y: -62.5, len: 11, w: 3.8 }, PIER = { x0: -68.5, x1: -55.5, y: 61.5, w: 3.8 };
  W.spots.pier = { x: -66.6, y: 61.5, x0: -68, x1: -63, y0: 59.6, y1: 63.4 };
  function water() {
    const strip = (pts, w0) => {
      const l = curve(pts, 2), o = [];
      l.forEach(([x, y], i) => o.push({ x, y, w: w0 * (1 + Math.sin(i * 0.7) * 0.09 + Math.sin(i * 0.31 + 1) * 0.08) }));
      return o;
    };
    const up = strip([[-58, -134], [-58, -120], [-57, -106], [-61, -92], [-66, -77], [-63.4, -62.5], [-65, -46], [-72, -30], [-79, -14], [-80.2, 2], [-83, 18], [-80, 34], [-76, 52]], 6.6);
    const down = strip([[-83, 69], [-88, 80], [-94, 92], [-95, 106], [-99, 120], [-101, 138]], 6);
    const band = (r, grow, layer, slot, k) => {
      for (let i = 0; i < r.length - 1; i++) {
        const a = r[i], b = r[i + 1], z = r[Math.max(0, i - 1)], c = r[Math.min(r.length - 1, i + 2)];
        const n0 = Math.atan2(b.y - z.y, b.x - z.x), n1 = Math.atan2(c.y - a.y, c.x - a.x), h0 = a.w / 2 + grow, h1 = b.w / 2 + grow;
        const e = 0.12, ex = (b.x - a.x) * e, ey = (b.y - a.y) * e; // a little overlap, so no seams show
        decal(layer, [a.x - Math.sin(n0) * h0 - ex, a.y + Math.cos(n0) * h0 - ey, b.x - Math.sin(n1) * h1 + ex, b.y + Math.cos(n1) * h1 + ey, b.x + Math.sin(n1) * h1 + ex, b.y - Math.cos(n1) * h1 + ey, a.x + Math.sin(n0) * h0 - ex, a.y - Math.cos(n0) * h0 - ey], slot, k);
      }
    };
    const SET = [[2.0, L.SHORE, 'sandy', 0.94], [0.55, L.WET, 'sandy', 0.74], [0, L.W1, 'water', 1.14], [-0.95, L.W2, 'water', 0.96], [-2.0, L.W3, 'water', 0.82]];
    for (const r of [up, down]) for (const [g, l, s, k] of SET) band(r, g, l, s, k);
    for (const [g, l, s, k] of SET) decal(l, lakePts(g * 1.25), s, k);
    decal(L.W3 + 0.3, lakePts(-5), 'water', 0.72); decal(L.W3 + 0.5, lakePts(-8), 'water', 0.64);
    for (const p of up) if (p.y > LAKE.y - 12) p.lake = 1;
    for (const p of down) if (p.y < LAKE.y + 11) p.lake = 1;
    down[0].lake = 1; up[up.length - 1].lake = 1;
    W.water.river = up.concat(down); W.water.lake = LAKE;
    // stones, reeds and pebbles along the banks
    const bank = (x, y, a, i) => {
      if (rand() < 0.5) decal(L.WET + 0.2, poly(x, y, rr(0.35, 0.8), 6, rr(0, 1), 0.4), pick(['stone', 'rock']), rr(0.8, 1.05));
      if (i % 5 === 0 && rand() < 0.55) reeds(x + Math.cos(a) * -0.6, y + Math.sin(a) * -0.6);
    };
    const nearSpan = (x, y) => (Math.abs(x - BRIDGE.x) < 9 && Math.abs(y - BRIDGE.y) < 4.5) || (Math.abs(x - LOGBR.x) < 8 && Math.abs(y - LOGBR.y) < 4) || (x > PIER.x0 - 1 && x < PIER.x1 + 3 && Math.abs(y - PIER.y) < 4);
    [up, down].forEach((r) => r.forEach((p, i) => { if (p.lake) return; for (const s of [-1, 1]) { const x = p.x + s * (p.w / 2 + 0.5), y = p.y + rr(-0.8, 0.8); if (!nearSpan(x, y)) bank(x, y, s < 0 ? 0 : Math.PI, i + s); } }));
    const lp = lakePts(0.6);
    for (let i = 0; i < lp.length; i += 2) if (!nearSpan(lp[i], lp[i + 1])) bank(lp[i], lp[i + 1], Math.atan2(lp[i + 1] - LAKE.y, lp[i] - LAKE.x), i);
    // you can't walk into the water, except along the bridges and the pier
    const free = (p, h) => (Math.abs(p.y - BRIDGE.y) < BRIDGE.w / 2 + h && Math.abs(p.x - BRIDGE.x) < 9) || (Math.abs(p.y - LOGBR.y) < LOGBR.w / 2 + h && Math.abs(p.x - LOGBR.x) < 9);
    for (const p of W.water.river) if (!p.lake && !free(p, p.w / 2 + 0.55)) circ(p.x, p.y, p.w / 2 + 0.2);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU, k = lakeR(a), x = LAKE.x + Math.cos(a) * (LAKE.rx * k - 2.2), y = LAKE.y + Math.sin(a) * (LAKE.ry * k - 2.2);
      if (x > PIER.x0 - 2 && Math.abs(y - PIER.y) < PIER.w / 2 + 2.5) continue;
      circ(x, y, 2.4);
    }
    for (const [x, y, r] of [[-1, 0, 7.6], [-8, -1, 6], [1, 6, 5], [1, -6, 5]]) circ(LAKE.x + x, LAKE.y + y, r);
    obb(-63.4, 57.6, 14.4, 2.2); obb(-67.6, 65.6, 7, 2.4); circ(-82, 54.4, 1.2);
    for (let i = 0; i < 13; i++) {
      const c = i < 5 ? [-10, -6] : i < 9 ? [-5, 8] : [6, -8], x = LAKE.x + c[0] + rr(-3.2, 3.2), y = LAKE.y + c[1] + rr(-2, 2);
      W.water.lily.push({ x, y, r: rr(0.6, 1.1), a: rr(0, 6), flower: rand() < 0.45 });
    }
  }
  function bridges() {
    // stone bridge on the west road
    const { x, y, len, w } = BRIDGE, k = kit(x, y);
    k.b(0, 0, 0.05, len, w, 0.45, ST3, { bias: -2 });
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) k.b(-len / 2 + (len / 9) * (i + 0.5), (j - 1) * (w / 3 - 0.12), 0.46, len / 9 - 0.1, w / 3 - 0.2, 0.1, pick([ST1, '#a8a397', '#c0bbae']), { sh: false });
    k.done(-0.5, { floor: true });
    for (const s of [-1, 1]) {
      const r = kit(x, y + (s * w) / 2);
      r.b(0, 0, 0, len, 0.7, 1.25, ST2).b(0, 0, 1.25, len + 0.3, 0.95, 0.25, ST1);
      for (const e of [-1, 0, 1]) r.b((e * len) / 2, 0, 0, 1.2, 1.2, e ? 2.2 : 1.8, ST3, { bias: 0.4 }).f(4, 0.95, 0.12, 0.7, (e * len) / 2, 0, e ? 2.2 : 1.8, ST1, { rot: Math.PI / 4, bias: 0.6 });
      r.hit(0, 0, len + 1, 0.9).done(s > 0 ? 0.6 : -0.2);
    }
    floors({ x0: x - len / 2, x1: x + len / 2, y0: y - w / 2, y1: y + w / 2, h: 0.55 });
    // log bridge further up
    const q = LOGBR, m = kit(q.x, q.y);
    for (let i = 0; i < 12; i++) m.add(G.prism(6, 0.46, q.w + rr(-0.2, 0.3), rr(0, 1)), M.chain(M.t(-q.len / 2 + (q.len / 12) * (i + 0.5), 0, 0.12), M.rx(Math.PI / 2)), i % 3 ? WOOD : WOOD3);
    m.done(-0.5, { floor: true });
    for (const s of [-1, 1]) {
      const r = kit(q.x, q.y + (s * q.w) / 2);
      for (const e of [-1, -0.33, 0.33, 1]) r.b((e * q.len) / 2, 0, 0, 0.36, 0.36, 1.9, WOOD2);
      r.b(0, 0, 1.35, q.len, 0.2, 0.22, WOOD).hit(0, 0, q.len + 0.6, 0.5).done(s > 0 ? 0.4 : -0.1);
    }
    floors({ x0: q.x - q.len / 2, x1: q.x + q.len / 2, y0: q.y - q.w / 2, y1: q.y + q.w / 2, h: 0.5 });
  }
  function fishery() {
    const p = PIER, len = p.x1 - p.x0, mx = (p.x0 + p.x1) / 2, k = kit(mx, p.y);
    k.b(0, 0, -0.1, len, p.w * 0.8, 0.3, WOOD2, { bias: -2 });
    for (let i = 0; i < 14; i++) k.b(-len / 2 + (len / 14) * (i + 0.5), rr(-0.08, 0.08), 0.28, len / 14 - 0.1, p.w + rr(-0.15, 0.2), 0.2, i % 3 === 1 ? WOOD3 : pick([WOOD, '#94683f']), { rz: rr(-0.02, 0.02) });
    k.b(-len / 2 + 0.7, -0.3, 0.3, 3.0, p.w + 1.6, 0.22, WOOD3, { sh: false, bias: -0.6 });
    k.done(-0.5, { floor: true });
    floors({ x0: p.x0 - 1, x1: p.x1, y0: p.y - p.w / 2 - 0.6, y1: p.y + p.w / 2 + 0.6, h: 0.48 });
    for (const s of [-1, 1]) {
      const r = kit(mx, p.y + s * (p.w / 2 + 0.25));
      for (const e of [-1, -0.5, 0, 0.5, 0.94]) r.f(6, 0.27, 0.24, 1.7, (e * len) / 2, 0, -0.5, WOOD2).b((e * len) / 2, 0, 1.1, 0.5, 0.5, 0.14, '#e9e0c8', { sh: false });
      for (const e of [-0.75, -0.25, 0.25, 0.72]) r.b((e * len) / 2, 0, 0.72, len * 0.24, 0.1, 0.1, '#cbb98f', { sh: false });
      r.hit(0, 0.15 * s, len + 1, 0.5).done(s > 0 ? 0.3 : -0.2);
    }
    obb(p.x0 - 0.9, p.y, 0.6, p.w + 2);
    lamp(p.x0 + 0.1, p.y - p.w / 2 - 0.55, 1);
    // the angler's hut
    const h = kit(-52.4, 54.6, -0.1);
    h.b(0, 0, 0, 6.4, 4.6, 3.2, '#7f9a94', { bias: -3 });
    for (let i = 0; i < 4; i++) h.b(0, 2.32, 0.35 + i * 0.8, 6.4, 0.1, 0.1, '#5e7771', { sh: false, bias: -1 });
    for (const e of [-1, 1]) h.b(e * 3.1, 2.25, 0, 0.36, 0.36, 3.2, '#e9e0c8', { sh: false, bias: 0.6 });
    roof(h, 0, 0, 3.2, 6.4, 4.6, 2.5, 0.8, ['#c06a48', '#a9573a', '#7f9a94']);
    h.b(-1.5, 2.36, 0, 1.5, 0.16, 2.4, '#5a3d28', { sh: false, bias: 1 }).b(-1.0, 2.5, 1.1, 0.18, 0.14, 0.18, GOLD, { sh: false, bias: 1.4 });
    win(h, 1.3, 2.34, 1.2, 1.3, 1.1);
    h.light(1.3, 3, 1.6, 7, '#ffcf7a', 0.7, 'window');
    // a carved fish over the door
    h.add(G.box(1.5, 0.14, 0.62), M.chain(M.t(-1.4, 2.6, 3.1), M.ry(0.05)), '#e9e0c8', { sh: false, bias: 2 }).add(G.box(0.5, 0.13, 0.5), M.chain(M.t(-0.55, 2.6, 3.1), M.ry(Math.PI / 4)), '#e9e0c8', { sh: false, bias: 2 }).b(-1.85, 2.7, 3.1, 0.14, 0.1, 0.14, '#2a2a30', { sh: false, bias: 2.4 });
    h.hit(0, 0, 6.9, 5).done(2.6, { fade: true, name: 'hut' });
    // drying rack, nets, a boat pulled ashore
    const d = kit(-58.6, 55.8, 0.25);
    d.b(-1.6, 0, 0, 0.22, 0.22, 2.7, WOOD2).b(1.6, 0, 0, 0.22, 0.22, 2.7, WOOD2).b(0, 0, 2.5, 3.6, 0.16, 0.16, WOOD2);
    for (let i = 0; i < 4; i++) d.b(-1.1 + i * 0.75, 0.05, 1.3, 0.4, 0.12, 1.1, ['#9fc4d8', '#e0a27a', '#b9c7a0', '#9fc4d8'][i], { sh: false, snow: false }).add(G.box(0.34, 0.11, 0.34), M.chain(M.t(-1.1 + i * 0.75, 0.05, 1.25), M.ry(Math.PI / 4)), ['#83a9be', '#c58660', '#9dac84', '#83a9be'][i], { sh: false, snow: false });
    d.hit(0, 0, 3.6, 0.5).done(0.3);
    const b = kit(-57.6, 69.6, 0.5);
    b.add(G.frustum(6, 1.15, 1.6, 1.0, 0), M.chain(M.t(0, 0, 0.5), M.s(1.9, 0.9, 1)), '#3f7f93').add(G.frustum(6, 1.4, 1.42, 0.12, 0), M.chain(M.t(0, 0, 1.03), M.s(1.9, 0.86, 1)), '#6b4a30', { sh: false, snow: false }).b(-0.6, 0, 1.05, 0.5, 2.2, 0.16, WOOD3, { sh: false }).b(1.0, 0, 1.05, 0.5, 1.9, 0.16, WOOD3, { sh: false });
    b.add(G.box(5, 0.16, 0.16), M.chain(M.t(0.2, 0.7, 1.35), M.rz(0.25)), WOOD3, { sh: false }).hit(0, 0, 5.6, 2.6).done(1.2);
    barrel(-47.9, 57.2); barrel(-47.5, 55.4, '#6f8f86'); crate(-52, 65.6, 0.7, 0.3); crate(-50.6, 66.2, 0.6, 0.9);
  }

  // ---------- the plaza and the Fate Spire ----------
  function plaza() {
    decal(L.EDGE, poly(0, 0, 19.4, 40, 0, 0.03), 'dirt', 0.84);
    decal(L.PLAZA, poly(0, 0, 18.2, 48), 'stone', 0.66);
    const ring = (r0, r1, n, off, slot, k0, k1, g = 0.13) => {
      for (let i = 0; i < n; i++) { const a0 = off + (i / n) * TAU, ga = g / r1; decal(L.PLAZA2, sector(r0 + 0.07, r1 - 0.07, a0 + ga, a0 + TAU / n - ga), slot, rr(k0, k1)); }
    };
    ring(15.9, 18.05, 40, 0, 'stone', 0.86, 1.02);
    ring(13.7, 15.9, 32, 0.1, 'path', 0.88, 1.05);
    ring(9.2, 11.2, 24, 0.05, 'path', 0.88, 1.05);
    ring(7.1, 9.2, 20, 0.1, 'path', 0.86, 1.03);
    ring(4.4, 7.1, 14, 0, 'path', 0.9, 1.05);
    // the star ring: midnight tiles with the constellations set in gold
    decal(L.PLAZA2, sector(11.2, 13.7, 0, TAU / 2, 28), null, 1, NAVY); decal(L.PLAZA2, sector(11.2, 13.7, TAU / 2, TAU, 28), null, 1, NAVY);
    for (const r of [11.2, 13.7]) for (let i = 0; i < 4; i++) decal(L.PLAZA2 + 0.2, sector(r - 0.09, r + 0.09, (i / 4) * TAU, ((i + 1) / 4) * TAU, 16), null, 1, '#d9b85f');
    let pv = null;
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU + rr(-0.04, 0.04), r = 12.45 + rr(-0.8, 0.8), x = Math.cos(a) * r, y = Math.sin(a) * r, z = i % 5 ? rr(0.13, 0.2) : 0.42;
      const st = []; for (let j = 0; j < 8; j++) { const q = (j / 8) * TAU, rad = j % 2 ? z * 0.42 : z * 1.25; st.push(x + Math.cos(q) * rad, y + Math.sin(q) * rad); }
      decal(L.PLAZA2 + 0.4, st, null, 1, i % 5 ? '#c9d6ff' : '#ffe39a');
      if (pv && i % 5 !== 1) { const dx = x - pv[0], dy = y - pv[1]; decal(L.PLAZA2 + 0.3, quad((x + pv[0]) / 2, (y + pv[1]) / 2, Math.hypot(dx, dy), 0.05, Math.atan2(dy, dx)), null, 1, 'rgba(201,214,255,0.5)'); }
      pv = [x, y];
    }
    // compass star under the Spire
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU, r = i % 2 ? 7.6 : 10.9, w = 0.36;
      for (const s of [-1, 1]) decal(L.PLAZA2 + 0.6, [0, 0, Math.cos(a + (s * TAU) / 16) * (i % 2 ? 4.4 : 5) * (1 - w * 0.3), Math.sin(a + (s * TAU) / 16) * (i % 2 ? 4.4 : 5) * (1 - w * 0.3), Math.cos(a) * r, Math.sin(a) * r], null, 1, i % 2 ? (s > 0 ? '#c79f4a' : '#e2c173') : s > 0 ? '#2f3f7a' : '#4d62a8');
    }
    // low wall with openings where the roads come in
    const gates = [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4, Math.PI, (7 * Math.PI) / 6, (3 * Math.PI) / 2, (11 * Math.PI) / 6];
    const near = (a) => gates.some((g) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < 0.17);
    for (let i = 0; i < 48; i++) {
      const a = ((i + 0.5) / 48) * TAU;
      if (near(a)) continue;
      const x = Math.cos(a) * 18.1, y = Math.sin(a) * 18.1, l = (TAU * 18.1) / 48;
      kit(x, y, a + Math.PI / 2).b(0, 0, 0, l + 0.05, 1.0, 0.85, ST2).b(0, 0, 0.85, l + 0.1, 1.3, 0.24, ST1, { bias: 0.1 }).hit(0, 0, l, 1.1).done(0.5);
    }
    for (const g of gates) for (const s of [-1, 1]) {
      const a = g + s * 0.19, k = kit(Math.cos(a) * 18.1, Math.sin(a) * 18.1);
      k.b(0, 0, 0, 1.3, 1.3, 1.9, ST2).b(0, 0, 1.9, 1.6, 1.6, 0.28, ST1).b(0, 0, 2.18, 0.5, 0.5, 0.5, '#9fc0ff', { e: 0.7, rz: Math.PI / 4, snow: false, bias: 0.3 }).hitc(0, 0, 0.8).done(0.6);
    }
    // the Spire
    const k = kit(0, 0);
    k.f(8, 4.7, 4.5, 0.7, 0, 0, 0, ST3, { rot: Math.PI / 8, bias: -4 }).f(8, 3.7, 3.5, 0.7, 0, 0, 0.7, ST2, { rot: Math.PI / 8, bias: -3 }).f(8, 2.75, 2.5, 0.7, 0, 0, 1.4, ST1, { rot: Math.PI / 8, bias: -2 });
    k.f(8, 4.52, 4.52, 0.1, 0, 0, 0.62, GOLD, { rot: Math.PI / 8, bias: -3.9, sh: false }).f(8, 2.56, 2.56, 0.12, 0, 0, 2.0, GOLD, { rot: Math.PI / 8, bias: -1.9, sh: false });
    k.f(8, 1.75, 1.0, 7.0, 0, 0, 2.1, '#ded7c6', { rot: Math.PI / 8 });
    for (const [z, r] of [[3.2, 1.66], [5.4, 1.42], [7.6, 1.18]]) k.f(8, r, r, 0.22, 0, 0, z, GOLD, { rot: Math.PI / 8, sh: false, bias: 0.4, e: 0.25 });
    for (let i = 0; i < 3; i++) k.b(0, 1.36 - i * 0.2, 3.8 + i * 1.5, 0.3, 0.5, 0.9, '#9fc0ff', { e: 0.75, sh: false, bias: 0.8, tilt: [0.09, 0] });
    k.f(8, 1.0, 1.75, 0.8, 0, 0, 9.0, ST2, { rot: Math.PI / 8, bias: 0.6 }).f(8, 1.8, 1.8, 0.18, 0, 0, 9.75, GOLD, { rot: Math.PI / 8, sh: false, bias: 0.8 });
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i / 4) * TAU; k.add(G.shard(4, 0.3, 2.1, 0.9), M.chain(M.t(Math.cos(a) * 1.45, Math.sin(a) * 1.45, 9.8), M.rz(a), M.ry(0.3)), '#ded7c6', { bias: Math.sin(a) > 0 ? 3.4 : -0.5 }); }
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; k.add(G.shard(4, 0.46, 2.2, 0.8, Math.PI / 4), M.t(Math.cos(a) * 4.0, Math.sin(a) * 4.0, 0.7), '#ded7c6', { bias: Math.sin(a) > 0.5 ? 1 : -2 }).b(Math.cos(a) * 4.0, Math.sin(a) * 4.0 + 0.36, 1.2, 0.2, 0.2, 1.0, '#9fc0ff', { e: 0.75, sh: false, bias: Math.sin(a) > 0.5 ? 1.5 : -1.6 }); }
    k.done(4.3, { fade: true, name: 'spire' }).hitc(0, 0, 5.0);
    W.spots.spire = { x: 0, y: 0, z: 12 };
    W.lights.push({ x: 0, y: 0, z: 11, r: 22, c: '#bcd2ff', f: 0.9, kind: 'spire' });
    // furniture between the gates
    const cols = [['#ff8fb1', '#ffffff'], ['#ffe36e', '#ff9e5e'], ['#b8a6ff', '#ffffff'], ['#8fd0ff', '#ffe36e']];
    [0.39, 1.18, 1.96, 2.75].forEach((a, i) => { bench(Math.cos(a) * 15.6, Math.sin(a) * 15.6, a - Math.PI / 2 + Math.PI); void i; });
    [3.4, 4.2, 5.22, 6.02].forEach((a, i) => planter(Math.cos(a) * 15.3, Math.sin(a) * 15.3, a + Math.PI / 2, cols[i]));
    for (const a of [Math.PI / 4 + 0.32, (3 * Math.PI) / 4 - 0.32, (5 * Math.PI) / 4 + 0.32, (7 * Math.PI) / 4 - 0.32]) lamp(Math.cos(a) * 20.4, Math.sin(a) * 20.4, Math.cos(a) > 0 ? -1 : 1);
    banner(-5.2, -20.2, '#33427e', GOLD); banner(5.2, -20.2, '#33427e', GOLD);
  }

  // ---------- buildings ----------
  // north: the archive on its terrace
  function archive() {
    const y = -43, tr = kit(0, y);
    tr.b(0, 0, 0, 27, 15, 0.9, ST3, { bias: -4 });
    for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) tr.b(-12 + i * 3, -6 + j * 3, 0.9, 2.86, 2.86, 0.08, pick(['#c7c1b2', '#bdb7a8', '#d2ccbd']), { sh: false, bias: -2 });
    tr.b(0, 7.9, 0, 9, 1.3, 0.6, ST2, { bias: 0.4 }).b(0, 8.9, 0, 9.6, 1.2, 0.3, ST1, { bias: 0.6 });
    tr.done(-4, { floor: true });
    floors({ x0: -13.5, x1: 13.5, y0: y - 7.5, y1: y + 7.4, h: 0.95 }, { x0: -4.6, x1: 4.6, y0: y + 7.2, y1: y + 8.4, h: 0.55 });
    for (const s of [-1, 1]) { obb(s * 9.2, y + 7.6, 9.2, 0.5); obb(s * 13.6, y, 0.5, 15.5); kit(s * 9.2, y + 7.4).b(0, 0, 0.9, 8.8, 0.7, 0.9, ST2).b(0, 0, 1.8, 9.1, 0.95, 0.22, ST1).done(0.5); }
    // the hall: solid walls, columns in front, a slate roof with gold along the ridge
    const k = kit(0, y - 2.6);
    k.b(0, 0, 0.9, 17, 7, 5.6, '#ddd3bd', { bias: -4 }).b(0, 0, 0.9, 17.6, 7.6, 0.6, ST2, { bias: -3.6 });
    k.b(0, 3.7, 1.0, 2.8, 0.2, 3.7, '#4a2f22', { sh: false, bias: 1 }).b(-0.7, 3.82, 1.1, 1.2, 0.14, 3.4, '#6b4532', { sh: false, bias: 1.2 }).b(0.7, 3.82, 1.1, 1.2, 0.14, 3.4, '#6b4532', { sh: false, bias: 1.2 }).b(-0.2, 3.95, 2.6, 0.18, 0.14, 0.3, GOLD, { sh: false, bias: 1.5 }).b(0.2, 3.95, 2.6, 0.18, 0.14, 0.3, GOLD, { sh: false, bias: 1.5 });
    for (const x of [-6.2, -3.7, 3.7, 6.2]) { k.b(x, 3.7, 2.1, 1.25, 0.18, 2.7, '#6b4532', { sh: false, bias: 0.9 }).b(x, 3.78, 2.25, 0.95, 0.18, 2.4, '#ffdf97', { e: 0.5, sh: false, bias: 1.1 }).b(x, 3.86, 2.25, 0.1, 0.16, 2.4, '#6b4532', { sh: false, bias: 1.2 }).b(x, 3.86, 3.3, 0.95, 0.16, 0.1, '#6b4532', { sh: false, bias: 1.2 }); }
    for (const x of [-7.9, -5, -2.1, 2.1, 5, 7.9]) k.b(x, 5.3, 0.95, 1.2, 1.2, 0.4, ST2, { bias: 1.6 }).f(8, 0.48, 0.42, 5.0, x, 5.3, 1.3, '#ece4d2', { bias: 1.8 }).b(x, 5.3, 6.2, 1.15, 1.15, 0.35, '#ece4d2', { bias: 2 });
    k.b(0, 1.1, 6.5, 18.4, 9.8, 0.55, '#cfc5ae', { bias: 0.5 }).b(0, 6.0, 6.62, 18.5, 0.12, 0.24, GOLD, { sh: false, bias: 3 });
    roof(k, 0, 1.1, 7.0, 17.6, 9.2, 3.6, 0.5, ['#4b5f9c', '#40528a', '#ddd3bd'], 6);
    k.b(0, 1.1, 10.6, 18.6, 0.5, 0.2, GOLD, { sh: false, bias: 1.2 }).f(4, 0.5, 0.05, 1.5, 0, 1.1, 10.7, GOLD, { e: 0.2, bias: 2 });
    k.light(0, 5.5, 4, 13, '#ffd98a', 0.8, 'archive').hit(0, 0, 17.4, 7.4);
    for (const x of [-7.9, -5, -2.1, 2.1, 5, 7.9]) k.hitc(x, 5.3, 0.7);
    k.done(6.1, { fade: true, name: 'archive' });
    // reading tower at its side
    const t = kit(11.2, y - 2.6);
    t.f(10, 2.3, 2.1, 7.6, 0, 0, 0.9, '#cfc5ae', { bias: -1 }).f(10, 2.45, 2.45, 0.3, 0, 0, 5.2, ST2, { sh: false }).f(10, 2.6, 2.6, 0.4, 0, 0, 8.4, '#cfc5ae', { sh: false }).f(10, 2.8, 1.4, 1.7, 0, 0, 8.8, '#4b5f9c').cone(10, 1.4, 2.1, 0, 0, 10.5, '#40528a', { bias: 0.6 }).f(4, 0.25, 0.02, 0.9, 0, 0, 12.5, GOLD, { bias: 1.4, sh: false });
    win(t, 0, 2.1, 2.6, 0.8, 1.4); win(t, 0, 2.05, 6.2, 0.8, 1.3);
    t.hitc(0, 0, 2.5).done(2.2, { fade: true });
    // stacks of returned books, hedges, lamps
    for (const [x, q] of [[-10.8, -36.9], [10.6, -36.7]]) {
      const b = kit(x, q, 0.2);
      for (let i = 0; i < 6; i++) b.b(rr(-0.15, 0.15), rr(-0.1, 0.1), 0.95 + i * 0.36, 1.5 - i * 0.07, 1.05, 0.32, ['#7a2f3a', '#2f4a7a', '#3f6a4f', '#8a6a2f', '#5a3a72', '#2f6a72'][i], { rz: rr(-0.25, 0.25), snow: i === 5, bias: i * 0.1 }).b(0.04, 0.5, 0.99 + i * 0.36, 1.35 - i * 0.07, 0.1, 0.24, '#efe4c6', { rz: 0, sh: false, bias: 0.4 + i * 0.1 });
      b.hitc(0, 0, 0.9).done(0.7);
    }
    for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const h = kit(s * (15.6 + (i % 2) * 0.1), y - 5 + i * 3.6); h.b(0, 0, 0, 1.7, 3.1, 1.7, '@pine2', { tilt: [rr(-0.03, 0.03), rr(-0.03, 0.03)] }).b(0, 0, 1.6, 1.4, 2.7, 0.35, '@leaf2', { sh: false }).hit(0, 0, 1.7, 3.2).done(1.4); } lamp(s * 6.2, -33.4, s); }
  }

  // north-west: Mirela's cottage and herb garden
  function cottage() {
    decal(L.REGION + 0.5, poly(-29.5, -14.5, 12.5, 16, 0, 0.16, 10), 'moss', 1.02);
    decal(L.EDGE, poly(-27.5, -13, 6.8, 12, 0, 0.2, 4.4), 'dirt', 0.96);
    const k = kit(-32.4, -20.4, 0.1), wall = '#e4d7bb', beam = '#5b3f2c';
    k.b(0, 0, 0, 8.6, 5.6, 3.8, wall, { bias: -4 }).b(0, 0, 0, 8.9, 5.9, 0.7, ST3, { bias: -3.8 });
    for (const x of [-4.2, -1.5, 1.6, 4.2]) k.b(x, 2.85, 0.6, 0.34, 0.2, 3.2, beam, { sh: false, bias: 0.6 });
    k.b(0, 2.86, 3.5, 8.8, 0.22, 0.34, beam, { sh: false, bias: 0.7 }).b(-2.85, 2.86, 2.0, 0.24, 0.18, 2.6, beam, { sh: false, bias: 0.6, tilt: [0, 0.7] });
    k.b(0, 2.86, 0.1, 1.6, 0.16, 2.7, '#4c7a52', { sh: false, bias: 1 }).b(0.5, 3.0, 1.3, 0.18, 0.12, 0.18, GOLD, { sh: false, bias: 1.4 }).b(0, 3.3, 0, 2.2, 1, 0.3, ST2);
    win(k, 2.9, 2.84, 1.3, 1.3, 1.2);
    k.f(8, 0.62, 0.62, 0.16, -2.8, 2.9, 2.9, WOOD2, { tilt: [Math.PI / 2, 0], sh: false, bias: 1.1 });
    roof(k, 0, 0, 3.8, 8.6, 5.6, 4.4, 0.9, ['#6b4a92', '#5b3d80', wall], 6);
    // the chimney leans, and always has
    k.b(2.6, -0.6, 5.2, 1.2, 1.2, 1.9, ST3, { bias: 1.2 }).b(2.75, -0.6, 7.0, 1.1, 1.1, 1.5, ST2, { tilt: [0, 0.16], bias: 1.6 }).b(3.0, -0.6, 8.4, 1.5, 1.5, 0.35, ST3, { tilt: [0, 0.16], bias: 2 });
    k.prop('smoke', 3.1, -0.6, 9.2, { c: [176, 238, 190], w: 5 });
    // ivy over one corner
    for (let i = 0; i < 9; i++) k.b(-4.1 + (i % 3) * 0.5, 2.95, 0.5 + i * 0.36, 0.7, 0.3, 0.6, i % 2 ? '@leaf' : '@leaf2', { rz: rr(-0.3, 0.3), sh: false, bias: 1.4 });
    k.light(2.9, 3.6, 1.8, 8, '#ffcf7a', 0.7, 'window').hit(0, 0, 9, 6).done(3.2, { fade: true, name: 'cottage' });
    // potion bench beside her
    const t = kit(-33.6, -13.4, -0.08), bc = ['#7dffb2', '#ff7ad1', '#7ac8ff', '#ffd36e', '#b98aff'];
    t.b(0, 0, 1.15, 5.2, 1.7, 0.22, WOOD3).b(-2.2, 0, 0, 0.3, 1.4, 1.15, WOOD2).b(2.2, 0, 0, 0.3, 1.4, 1.15, WOOD2).b(0, -0.75, 1.9, 5.2, 0.5, 0.14, WOOD3).b(-2.5, -0.75, 1.3, 0.16, 0.5, 1.0, WOOD2).b(2.5, -0.75, 1.3, 0.16, 0.5, 1.0, WOOD2);
    for (let i = 0; i < 6; i++) t.f(6, 0.3, 0.22, 0.55, -2.1 + i * 0.84, -0.75, 2.04, bc[i % 5], { e: 0.45, sh: false, snow: false }).f(6, 0.1, 0.1, 0.22, -2.1 + i * 0.84, -0.75, 2.58, WOOD2, { sh: false });
    for (let i = 0; i < 3; i++) t.f(6, 0.34, 0.2, 0.6, -1.6 + i * 1.4, 0.2, 1.37, bc[(i * 2 + 1) % 5], { e: 0.45, sh: false, snow: false }).f(6, 0.1, 0.1, 0.24, -1.6 + i * 1.4, 0.2, 1.96, WOOD2, { sh: false });
    t.b(1.9, 0.3, 1.37, 1.0, 0.7, 0.14, '#efe4c6', { sh: false, rz: 0.2 }).hit(0, -0.1, 5.4, 1.9).done(0.9);
    // the cauldron, on its fire
    const c = kit(-22.6, -14.4);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; c.f(5, 0.46, 0.34, 0.5, Math.cos(a) * 1.75, Math.sin(a) * 1.75, 0, '@rock', { sh: false }); }
    c.f(8, 1.1, 1.5, 0.8, 0, 0, 0.35, '#2b2c33').f(8, 1.5, 1.3, 0.6, 0, 0, 1.15, '#2b2c33').f(8, 1.42, 1.42, 0.2, 0, 0, 1.7, '#3f414b', { sh: false }).f(8, 1.18, 1.18, 0.05, 0, 0, 1.86, '#2bd66a', { sh: false, e: 0.4, snow: false, bias: 0.4 });
    c.prop('cauldron', 0, 0, 1.92, { c: '#6dff9e' }).light(0, 0, 2.2, 8, '#6dff9e', 0.8, 'cauldron').hitc(0, 0, 1.8).done(1.3);
    // garden beds
    [[-38.6, -11.2, 0.05], [-38.4, -7.4, -0.04]].forEach(([x, y, a], q) => {
      const g = kit(x, y, a);
      g.b(0, 0, 0, 5.4, 2.2, 0.5, WOOD2).b(0, 0, 0.42, 5.0, 1.8, 0.14, '#4f3828', { sh: false, snow: false, bias: 0.3 });
      for (let i = 0; i < 5; i++) if (q) g.f(8, 0.42, 0.5, 0.34, -2 + i, 0.1, 0.5, '#e07b2c', { sh: false, bias: 0.7 }).f(8, 0.5, 0.3, 0.3, -2 + i, 0.1, 0.84, '#ef8d38', { sh: false, bias: 0.8 }).b(-2 + i, 0.1, 1.1, 0.12, 0.12, 0.24, '#4c7a3a', { sh: false, bias: 1 });
      else { g.b(-2 + i, 0, 0.5, 0.7, 0.7, 0.8, i % 2 ? '@leaf2' : '@pine2', { rz: i, tilt: [0.15, -0.1], sh: false, bias: 0.6 }); g.b(-2 + i, 0.1, 1.25, 0.3, 0.3, 0.3, ['#b98aff', '#ff7ad1', '#7ac8ff'][i % 3], { sh: false, bias: 1.2, rz: 0.5, snow: false }); }
      g.hit(0, 0, 5.4, 2.2).done(1.1);
    });
    mushrooms(-39.8, -17.6, 1.1); mushrooms(-25.6, -19.6, 0.8, '#8a5ac8');
    fence([[-43, -20.6], [-43, -5.4], [-36.4, -4.6]]);
    crate(-26.4, -18.6, 0.7, 0.4);
  }

  // north-east: Bram's smithy
  function smithy() {
    decal(L.REGION + 0.5, poly(30, -14.5, 12.5, 14, 0.3, 0.16, 10), 'dirt', 0.9);
    decal(L.EDGE, poly(29, -14.5, 9.6, 12, 0, 0.16, 7), 'dirt', 1.02);
    for (let i = 0; i < 26; i++) decal(L.ROAD, quad(29 + rr(-7, 7), -14 + rr(-4, 4), rr(1, 1.7), rr(0.8, 1.2), rr(0, 1.5)), 'stone', rr(0.7, 0.92));
    const k = kit(33.4, -20.8, -0.08), wall = '#8d877b';
    k.b(0, 0, 0, 9.2, 5.8, 4.0, wall, { bias: -4 });
    for (let i = 0; i < 24; i++) k.b(rr(-4.2, 4.2), 2.92, rr(0.2, 3.5), rr(0.7, 1.3), 0.12, 0.42, pick(['#a39d90', '#7a756b', '#989285']), { sh: false, bias: 0.3 });
    // the open forge in the wall
    k.b(-2.2, 2.95, 0, 3.6, 0.5, 2.9, '#5b564e', { bias: 0.8 }).b(-2.2, 3.22, 0.7, 2.5, 0.12, 1.7, '#2a1a14', { sh: false, bias: 1.4 }).b(-2.2, 3.28, 0.7, 2.2, 0.12, 0.75, '#ff8a3a', { e: 1, sh: false, snow: false, bias: 1.7 }).b(-2.2, 3.32, 0.7, 1.5, 0.12, 0.4, '#ffd27a', { e: 1, sh: false, snow: false, bias: 1.9 }).b(-2.2, 3.5, 0, 3.2, 1.0, 0.7, ST3, { bias: 1.4 });
    k.b(2.6, 2.96, 0, 1.7, 0.18, 2.8, '#4a2f22', { sh: false, bias: 1 }).b(2.6, 3.06, 0.6, 1.7, 0.1, 0.22, IRON, { sh: false, bias: 1.3 }).b(2.6, 3.06, 1.9, 1.7, 0.1, 0.22, IRON, { sh: false, bias: 1.3 });
    roof(k, 0, 0, 4.0, 9.2, 5.8, 3.2, 0.8, ['#4f535e', '#434751', wall], 5);
    k.b(-2.4, -0.8, 4.6, 2.2, 2.0, 4.0, ST3, { bias: 1.4 }).b(-2.4, -0.8, 8.5, 2.7, 2.5, 0.5, ST2, { bias: 2 }).b(-2.4, -0.8, 9.0, 1.5, 1.3, 0.14, '#ff8a3a', { e: 0.9, sh: false, snow: false, bias: 2.4 });
    k.prop('smoke', -2.4, -0.8, 9.6, { c: [214, 212, 216], w: 5 }).prop('forge', -2.2, 3.3, 1.2).light(-2.2, 4, 1.4, 11, '#ff8a3a', 1, 'forge');
    // hanging sign: a gold glove
    k.b(4.9, 3.0, 3.1, 1.6, 0.16, 0.16, IRON, { bias: 1.5 }).b(5.3, 3.02, 1.9, 1.1, 0.14, 1.1, WOOD3, { sh: false, bias: 1.6 }).b(5.3, 3.12, 2.1, 0.5, 0.1, 0.5, GOLD, { sh: false, bias: 1.9 });
    for (let i = 0; i < 4; i++) k.b(5.12 + i * 0.13, 3.12, 2.56, 0.1, 0.1, 0.26, GOLD, { sh: false, bias: 1.9 });
    k.hit(0, 0.2, 9.6, 6.6).done(3.5, { fade: true, name: 'smith' });
    // anvil on a stump, tool rack, quench barrel, coal
    const a = kit(24.8, -15.6, 0.2);
    a.f(8, 0.95, 0.85, 1.0, 0, 0, 0, WOOD2).b(0, 0, 1.0, 0.8, 0.6, 0.4, IRON).b(0, 0, 1.38, 2.0, 0.85, 0.5, '#6a7080').add(G.pyramid(4, 0.55, 1.1, Math.PI / 4), M.chain(M.t(1.5, 0, 1.64), M.ry(Math.PI / 2)), '#6a7080').add(G.box(1.5, 0.16, 0.16), M.chain(M.t(-0.3, 0.1, 2.0), M.rz(0.6)), WOOD3, { sh: false, bias: 0.5 }).b(-0.9, -0.35, 1.9, 0.5, 0.4, 0.4, IRON, { sh: false, bias: 0.5, rz: 0.6 }).hitc(0, 0, 1.1).done(0.7);
    const r = kit(38.4, -14.6, -0.3);
    r.b(-1.5, 0, 0, 0.24, 0.24, 2.6, WOOD2).b(1.5, 0, 0, 0.24, 0.24, 2.6, WOOD2).b(0, 0, 2.2, 3.4, 0.2, 0.3, WOOD);
    ['#c9a36b', '#5ad0ff', '#ff6a3d', '#b07bff'].forEach((c, i) => r.b(-1.15 + i * 0.77, 0.16, 1.35, 0.52, 0.42, 0.62, c, { sh: false, snow: false, e: 0.08 }).b(-1.15 + i * 0.77, 0.16, 1.95, 0.56, 0.46, 0.2, '#2f3038', { sh: false, snow: false }));
    r.hit(0, 0, 3.4, 0.6).done(0.4);
    kit(23.2, -19.4).f(8, 0.95, 1.05, 1.2, 0, 0, 0, WOOD).f(8, 0.88, 0.88, 0.06, 0, 0, 1.16, '@water', { sh: false, snow: false, bias: 0.3 }).f(8, 1.04, 1.04, 0.14, 0, 0, 0.8, IRON, { sh: false, bias: 0.05 }).hitc(0, 0, 1).done(0.8);
    const co = kit(41, -20); for (let i = 0; i < 9; i++) co.f(5, rr(0.5, 0.9), rr(0.2, 0.5), rr(0.5, 0.9), rr(-1.1, 1.1), rr(-0.7, 0.7), i > 5 ? 0.4 : 0, i % 2 ? '#2e3038' : '#3b3e48', { rot: rr(0, 2) });
    co.hitc(0, 0, 1.4).done(0.9);
    fence([[43.6, -22], [43.6, -8.6], [37, -7.8]]); crate(39.4, -10.8, 0.8, 0.2);
  }

  // south-west: Pip's wagon and the market
  function market() {
    decal(L.EDGE, poly(-23, 26, 10.5, 14, 0, 0.16, 8.4), 'dirt', 0.98);
    for (let i = 0; i < 34; i++) decal(L.ROAD, quad(-23 + rr(-8, 8), 26 + rr(-5.6, 5.6), rr(1.1, 1.8), rr(0.9, 1.3), rr(-0.3, 0.3)), 'path', rr(0.8, 0.98));
    const k = kit(-27.4, 20.4, 0.06), c1 = '#3f8f8a', c2 = '#357a78';
    for (const x of [-2.4, 2.4]) for (const y of [1.75, -1.75]) k.add(G.prism(12, 1.15, 0.3, 0), M.chain(M.t(x, y, 1.15), M.rx(Math.PI / 2)), '#d9b25f', { bias: y > 0 ? 2 : -6 }).add(G.prism(12, 0.85, 0.34, 0), M.chain(M.t(x, y, 1.15), M.rx(Math.PI / 2)), '#8a4a34', { sh: false, bias: y > 0 ? 2.2 : -6 }).add(G.prism(8, 0.3, 0.42, 0), M.chain(M.t(x, y, 1.15), M.rx(Math.PI / 2)), '#d9b25f', { sh: false, bias: y > 0 ? 2.5 : -6 });
    k.b(0, 0, 1.3, 7.2, 3.2, 0.4, WOOD2, { bias: -1 }).b(0, 0, 1.7, 6.8, 3.0, 2.9, c1, { bias: -2 });
    for (let i = 0; i < 8; i++) k.b(-3 + i * 0.86, 1.54, 1.75, 0.1, 0.1, 2.8, c2, { sh: false, bias: 0.3 });
    k.b(-1.9, 1.56, 1.75, 1.3, 0.14, 2.3, '#8a4a34', { sh: false, bias: 0.8 }).b(-1.5, 1.68, 2.8, 0.16, 0.12, 0.16, GOLD, { sh: false, bias: 1.3 });
    win(k, 1.4, 1.52, 2.4, 1.6, 1.2); k.b(1.4, 1.8, 2.1, 2.2, 0.6, 0.16, '#d9b25f', { bias: 1.6 });
    for (let i = 0; i < 5; i++) k.b(0.7 + i * 0.36, 1.85, 2.26, 0.26, 0.3, 0.34, FLOWERS[i], { sh: false, bias: 2, snow: false });
    // the rounded roof
    for (const [y, z, w, t] of [[-1.55, 4.72, 1.3, -0.62], [-0.7, 5.15, 1.3, -0.24], [0.2, 5.28, 1.3, 0.05], [1.05, 5.05, 1.25, 0.34], [1.75, 4.62, 1.0, 0.72]]) k.add(G.box(7.6, w, 0.22), M.chain(M.t(0, y, z), M.rx(-t)), y % 1 === 0.2 || Math.abs(y) === 1.55 ? '#e9dcc0' : '#c8573f', { bias: 1 });
    k.b(2.4, -0.4, 5.2, 0.4, 0.4, 1.5, IRON, { bias: 1.6 }).f(6, 0.45, 0.1, 0.4, 2.4, -0.4, 6.7, IRON, { bias: 2 });
    for (let i = 0; i < 3; i++) k.b(-3.4 - i * 0.55, 0.9, 0.2 + (2 - i) * 0.42, 0.6, 1.6, 0.16, WOOD3, { sh: false });
    k.light(1.4, 2.4, 3, 7, '#ffcf7a', 0.7, 'window').hit(0, 0, 7.4, 4).done(2.2, { fade: true, name: 'wagon' });
    const stall = (x, y, a, q1, q2, goods) => {
      const s = kit(x, y, a);
      for (const px of [-2.5, 2.5]) s.b(px, -1.2, 0, 0.26, 0.26, 4.6, WOOD2).b(px, 1.2, 0, 0.26, 0.26, 3.7, WOOD2, { bias: 0.5 });
      s.b(0, 0.6, 0, 5.4, 1.7, 1.2, WOOD).b(0, 0.6, 1.2, 5.7, 2.0, 0.16, WOOD3);
      goods.forEach((c, i) => { const px = -2.0 + i * 1.33; s.b(px, 0.7, 1.36, 1.2, 1.3, 0.3, WOOD2, { sh: false, bias: 0.3 }); for (let j = 0; j < 7; j++) s.b(px - 0.36 + (j % 3) * 0.36, 0.35 + ((j / 3) | 0) * 0.36, 1.6 + (j === 6 ? 0.2 : 0), 0.34, 0.34, 0.32, c, { rz: rr(0, 1), sh: false, snow: false, bias: 0.8 }); });
      awn(s, 0, 0.1, 4.35, 6.2, 3.6, q1, q2, -0.3);
      s.hit(0, 0.5, 5.6, 2.2).done(1.8, { fade: true });
    };
    stall(-15.6, 32.4, -0.16, '#2f6f9f', '#efe6cf', ['#d8483c', '#e8a63a', '#7fb24a', '#b04a8a']);
    stall(-31.4, 28.8, 0.1, '#c8573f', '#efe6cf', ['#e8cf7a', '#c98a4a', '#9a6ad0', '#5ab0a0']);
    // a rug with trinkets
    decal(L.LITTER - 1, quad(-20.4, 28.6, 5.2, 2.8, 0.1), null, 1, '#a23c46'); decal(L.LITTER - 0.9, quad(-20.4, 28.6, 4.6, 2.2, 0.1), null, 1, '#d9b25f'); decal(L.LITTER - 0.8, quad(-20.4, 28.6, 4.3, 1.9, 0.1), null, 1, '#8c2f3c');
    const g = kit(-20.4, 28.5, 0.1); g.f(6, 0.3, 0.4, 0.7, -1.5, 0, 0, '#d9b25f', { snow: false }).b(-0.5, 0.1, 0, 0.7, 0.5, 0.4, '#5a3a72', { snow: false }).add(G.crystal(6, 0.3, 0.6, 0.3), M.t(0.5, 0, 0.35), '#8fe8ff', { e: 0.3, snow: false }).f(8, 0.5, 0.2, 0.3, 1.5, 0, 0, '#5b8a5a', { snow: false }); g.done(0.3);
    crate(-33, 23.6, 0.9, 0.3); crate(-34.4, 25, 0.7, 0.8); barrel(-32.8, 26.4); barrel(-19.6, 18.9);
    banner(-13.4, 24.6, '#c8573f', '#ffe39a', 5.6);
  }

  // south-east: the observatory
  function observatory() {
    const x = 29, y = 27, k = kit(x, y);
    k.f(12, 10.2, 9.6, 0.7, 0, 0, 0, ST3, { bias: -5 }).f(12, 8.7, 8.3, 0.7, 0, 0, 0.7, ST2, { bias: -4 }).f(12, 8.1, 8.1, 0.06, 0, 0, 1.4, NAVY, { sh: false, bias: -3 });
    for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, r = i % 2 ? 7.3 : 6.7; k.b(Math.cos(a) * r, Math.sin(a) * r, 1.46, i % 2 ? 0.3 : 0.5, i % 2 ? 0.3 : 0.5, 0.05, GOLD, { rz: a + 0.78, e: 0.3, sh: false, bias: -1 }); }
    for (let i = 0; i < 3; i++) k.b(-6.6 - i * 0.9, -3.6 - i * 0.5, 0.05, 1.5, 3.6, 1.15 - i * 0.38, ST1, { rz: 0.5, bias: -2.4 });
    k.done(-4, { floor: true });
    floors({ x, y, r: 10, h: 0.72 }, { x, y, r: 8.5, h: 1.45 });
    const d = kit(x + 2.6, y - 3.2);
    d.f(12, 3.9, 3.7, 4.4, 0, 0, 1.4, '#cdc6d6', { bias: -2 }).f(12, 4.05, 4.05, 0.5, 0, 0, 1.4, ST3, { bias: -1.8, sh: false }).f(12, 4.05, 4.05, 0.4, 0, 0, 5.6, GOLD, { sh: false, bias: -0.6 });
    d.f(12, 3.95, 3.3, 1.5, 0, 0, 6.0, '#3f4f94').f(12, 3.3, 1.9, 1.3, 0, 0, 7.5, '#4a5ca8', { bias: 0.5 }).f(12, 1.9, 0.3, 0.7, 0, 0, 8.8, '#5a6ebc', { bias: 1 }).f(6, 0.3, 0.1, 0.8, 0, 0, 9.4, GOLD, { bias: 1.6 });
    // the slit in the dome, with the great telescope looking out
    d.b(-0.9, 2.55, 6.2, 1.7, 1.5, 2.0, '#141a3a', { bias: 1.6, tilt: [0.5, 0], sh: false });
    const tm = M.chain(M.t(-0.9, 2.4, 7.0), M.rz(0.24), M.rx(-0.95));
    d.add(G.prism(10, 0.62, 5.2, 0), M.mul(tm, M.t(0, 0, 1.6)), '#c79a42', { bias: 3 }).add(G.prism(10, 0.78, 0.6, 0), M.mul(tm, M.t(0, 0, 4.0)), '#8a6428', { bias: 3.4 }).add(G.prism(10, 0.56, 0.08, 0), M.mul(tm, M.t(0, 0, 4.34)), '#bfe0ff', { e: 0.5, sh: false, bias: 3.8 }).add(G.prism(10, 0.7, 0.3, 0), M.mul(tm, M.t(0, 0, 0.9)), '#8a6428', { sh: false, bias: 3.2 });
    d.b(1.6, 3.55, 1.5, 1.5, 0.3, 2.6, '#4a2f22', { sh: false, bias: 1, rz: -0.4 });
    for (const a of [1.0, 2.15]) d.b(Math.cos(a) * 3.82, Math.sin(a) * 3.82, 3.2, 0.9, 0.2, 1.1, '#bfd4ff', { e: 0.5, sh: false, bias: 1, rz: a - Math.PI / 2 });
    d.light(-0.5, 4.5, 3.4, 9, '#bfd4ff', 0.7, 'dome').hitc(0, 0, 4.2).done(3.9, { fade: true, name: 'observatory' });
    // orrery on its stand, star globe, rail
    const o = kit(x - 4.4, y + 4.4);
    o.f(8, 0.9, 0.7, 0.3, 0, 0, 1.4, ST1).f(6, 0.3, 0.24, 1.7, 0, 0, 1.7, '#b98d3e').prop('orrery', 0, 0, 2.2).hitc(0, 0, 0.9).done(0.6);
    for (let i = 0; i < 15; i++) {
      const a = (i / 22) * TAU - 0.9;
      if (Math.sin(a) < -0.9) continue;
      kit(x + Math.cos(a) * 9.15, y + Math.sin(a) * 9.15, a + Math.PI / 2).b(0, 0, 0.7, 0.3, 0.3, 1.5, ST1).b(1.25, 0, 1.75, 2.6, 0.16, 0.16, GOLD, { sh: false }).hit(0.6, 0, 2.8, 0.4).done(0.2);
    }
    lamp(18.6, 34.2, 1);
  }

  // west: the mill and its wheat
  function farm() {
    decal(L.REGION + 0.5, poly(-76, 8, 14, 18, 0, 0.14, 20), 'g3', 0.98);
    const k = kit(-80, -9);
    k.f(8, 3.7, 3.4, 1.2, 0, 0, 0, ST3, { rot: 0.39, bias: -2 }).f(8, 3.3, 2.2, 7.6, 0, 0, 1.2, '#efe6d2', { rot: 0.39, bias: -1 });
    for (const [z, r] of [[3.6, 2.98], [6.4, 2.56]]) k.f(8, r, r - 0.04, 0.3, 0, 0, z, WOOD2, { rot: 0.39, sh: false, bias: 0 });
    k.f(8, 2.7, 2.7, 0.35, 0, 0, 8.8, WOOD2, { rot: 0.39 }).f(8, 2.75, 1.3, 1.9, 0, 0, 9.1, '#a9573a', { rot: 0.39, bias: 0.4 }).cone(8, 1.3, 1.5, 0, 0, 11, '#c06a48', { rot: 0.39, bias: 0.9 });
    k.b(0, 3.2, 1.2, 1.5, 0.4, 2.5, '#5a3d28', { sh: false, bias: 1 }); win(k, 0, 2.62, 5.0, 0.9, 1.0);
    k.b(0, 2.9, 8.4, 0.5, 2.2, 0.5, WOOD2, { bias: 1.5 }).prop('mill', 0, 4.2, 8.6, { m: 7 });
    k.hitc(0, 0, 3.6).done(3.3, { fade: true, name: 'mill' });
    // barn
    const b = kit(-83, 9.4, 0.08), red = '#a8443a';
    b.b(0, 0, 0, 8.4, 6.2, 3.9, red, { bias: -4 });
    for (let i = 0; i < 9; i++) b.b(-4 + i, 3.12, 0, 0.1, 0.1, 3.9, '#8c352d', { sh: false, bias: 0.2 });
    b.b(0, 3.16, 0, 3.4, 0.16, 3.0, '#efe6d2', { sh: false, bias: 0.7 }).b(0, 3.24, 0.14, 3.0, 0.14, 2.7, '#8c352d', { sh: false, bias: 0.9 });
    for (const s of [-1, 1]) b.add(G.box(0.22, 0.1, 3.7), M.chain(M.t(0, 3.34, 1.5), M.ry(s * 0.85)), '#efe6d2', { sh: false, bias: 1.2 });
    roof(b, 0, 0, 3.9, 8.4, 6.2, 3.1, 0.7, ['#6d5a50', '#5f4e45', red], 5);
    b.hit(0, 0, 8.8, 6.6).done(3.6, { fade: true, name: 'barn' });
    // wheat: every row is its own strip, so you can walk through it
    const field = (cx, cy, w, n) => {
      decal(L.EDGE, quad(cx, cy, w + 1.6, n * 1.5 + 1.4, 0), 'dirt', 0.92);
      for (let i = 0; i < n; i++) {
        const y = cy - (n * 1.5) / 2 + 0.75 + i * 1.5, q = kit(cx, y), m = Math.round(w / 1.5);
        for (let j = 0; j < m; j++) { const h = rr(1.05, 1.5); q.b(-w / 2 + 0.75 + j * 1.5, rr(-0.08, 0.08), 0, 1.44, 0.66, h, '@wheat', { rz: rr(-0.05, 0.05), tilt: [rr(-0.05, 0.05), 0], sh: j % 2 === 0 }); if (j % 2) q.b(-w / 2 + 0.75 + j * 1.5 + rr(-0.4, 0.4), 0, h, 0.24, 0.24, 0.34, '@gold2', { sh: false }); }
        q.done(0.3, { name: 'wheat' });
      }
    };
    field(-72, 13, 13.5, 6); field(-69.8, -12.5, 9, 6);
    // scarecrow, hay, fences
    const c = kit(-63.6, 9.4);
    c.b(0, 0, 0, 0.26, 0.26, 3.4, WOOD2).b(0, 0, 2.5, 3.0, 0.24, 0.24, WOOD2).b(0, 0, 1.7, 1.4, 0.7, 1.4, '#4a6a9a').b(-1.1, 0, 2.3, 1.0, 0.5, 0.5, '#4a6a9a').b(1.1, 0, 2.3, 1.0, 0.5, 0.5, '#4a6a9a').b(0, 0, 3.2, 0.95, 0.9, 0.9, '#e2c98f').f(8, 1.0, 0.95, 0.12, 0, 0, 4.05, '#c79a42').f(8, 0.55, 0.4, 0.6, 0, 0, 4.15, '#c79a42').hitc(0, 0, 0.5).done(0.4);
    for (const [x, y, a] of [[-76.4, 3.6, 0.3], [-78, 5.2, 1.0], [-87, 1, 0.1]]) kit(x, y, a).add(G.prism(10, 1.05, 1.9, 0), M.chain(M.t(0, 0, 1.0), M.ry(Math.PI / 2)), '#d9b24e').add(G.prism(10, 0.6, 1.94, 0), M.chain(M.t(0, 0, 1.0), M.ry(Math.PI / 2)), '#c29a3e', { sh: false }).hit(0, 0, 2, 2).done(0.9);
    fence([[-64.6, 19], [-79.6, 19]]); fence([[-64.4, -18.2], [-75.4, -18.2]]);
    sign(-62.2, 5.4, [Math.PI, 0]);
  }

  // north-west woods: the Whispering Stones
  function stones() {
    const x = -72, y = -39;
    decal(L.EDGE, poly(x, y, 10.6, 22, 0, 0.1, 10.2), 'stone', 0.62);
    decal(L.ROAD, poly(x, y, 9.4, 22, 0, 0.05, 9), 'moss', 0.94);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; decal(L.STONE, sector(6.0, 7.1, a + 0.03, a + TAU / 18 - 0.03).map((v, j) => v + (j % 2 ? y : x)), 'stone', rr(0.8, 1)); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; decal(L.STONE, [x, y, x + Math.cos(a - 0.12) * 5.6, y + Math.sin(a - 0.12) * 5.6, x + Math.cos(a + 0.12) * 5.6, y + Math.sin(a + 0.12) * 5.6], 'stone', 0.9); }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.2, h = rr(4, 6.2), k = kit(x + Math.cos(a) * 8.6, y + Math.sin(a) * 8.6, Math.cos(a) * -0.35);
      k.b(0, 0, -0.2, 1.9, 1.2, h, '@rock', { tilt: [rr(-0.06, 0.06), rr(-0.08, 0.08)] }).b(0, 0, h - 0.5, 1.5, 0.95, 0.5, '@rock', { tilt: [0.1, 0.16], bias: 0.3 });
      // a rune cut into each one
      for (const [px, pz, w, q, t] of [[0, 0.62, 0.16, 1.5, 0], [i % 2 ? 0.22 : -0.22, 0.7, 0.14, 0.8, i % 2 ? 0.7 : -0.7], [i % 3 ? -0.2 : 0.2, 0.42, 0.14, 0.7, i % 3 ? 0.8 : -0.8]]) k.add(G.box(w, 0.08, q), M.chain(M.t(px, 0.64, h * pz), M.ry(t)), '#8fd8ff', { e: 0.7, sh: false, snow: false, bias: 1 });
      k.light(0, 0.8, h * 0.6, 4.5, '#8fd8ff', 0.5, 'rune').hit(0, 0, 2, 1.3).done(0.7, { fade: true, name: 'stone' });
    }
    kit(x, y).f(8, 2.2, 2.0, 0.6, 0, 0, 0, ST3, { bias: -2 }).f(8, 1.5, 1.4, 0.6, 0, 0, 0.6, ST2, { bias: -1 }).add(G.crystal(6, 0.7, 1.4, 0.9), M.t(0, 0, 2.5), '#8fd8ff', { e: 0.5, snow: false }).light(0, 0, 2.4, 8, '#8fd8ff', 0.7, 'rune').hitc(0, 0, 2.2).done(1.6);
    W.spots.stoneCircle = { x: x + ox, y: y + oy };
    for (const [a, b] of [[-82, -44], [-79, -29], [-64.6, -30.6], [-63, -49]]) mushrooms(a, b, rr(0.8, 1.2));
  }

  // north-east: the crystal hollow
  function crystals() {
    const X = 57, Y = -50, C = ['#8fe8ff', '#c9a2ff', '#ff9ed8', '#8fffd0'];
    decal(L.REGION + 0.4, poly(X, Y, 25, 26, 0, 0.14, 22), 'glade', 0.98);
    decal(L.REGION + 0.6, poly(X, Y, 17, 22, 0.3, 0.18, 14), 'glade', 0.86);
    decal(L.REGION + 0.7, poly(X, Y, 9, 18, 0.1, 0.2, 7), 'glade', 0.74);
    const cr = (x, y, s, col, n = 5) => {
      const k = kit(x, y);
      k.f(7, 1.5 * s, 1.1 * s, 0.5 * s, 0, 0, -0.1, '@rock', { rot: rr(0, 1) });
      for (let i = 0; i < n; i++) { const h = rr(1.4, 2.9) * s * (i ? 1 : 2), a = rr(0, TAU), t = i ? rr(0.25, 0.6) : rr(-0.1, 0.1); k.add(G.shard(6, rr(0.34, 0.5) * s * (i ? 1 : 1.7), h, h * 0.36, rr(0, 1)), M.chain(M.t(i ? Math.cos(a) * 0.8 * s : 0, i ? Math.sin(a) * 0.6 * s : 0, 0), M.rz(a), M.ry(t)), i % 3 === 2 ? '#f2ecff' : col, { e: 0.38, snow: false }); }
      k.light(0, 0, 1.8 * s, 8.5 * s, col, 0.6, 'crystal').hitc(0, 0, 1.25 * s).done(0.8 * s, { name: 'crystal', fade: s > 1.4 });
    };
    cr(X, Y - 2, 2.3, C[1], 8);
    [[X - 9, Y - 6, 1.2, 0], [X + 8, Y - 7, 1.1, 2], [X + 11, Y + 3, 1.4, 0], [X - 11, Y + 5, 1.0, 2], [X + 2, Y + 10, 1.0, 3], [X - 3, Y - 13, 1.2, 3], [X + 16, Y - 13, 1.2, 1], [X - 17, Y - 4, 0.9, 1], [X + 5, Y + 4.6, 0.6, 2], [X - 6.4, Y + 2.8, 0.6, 0], [X + 19, Y + 1, 0.8, 3]].forEach(([x, y, s, c]) => cr(x, y, s, C[c]));
    [[X - 7, Y - 11.4, 1.2], [X + 7, Y + 8, 1.0], [X - 13, Y - 9, 1.0], [X + 13, Y - 3.4, 1.1], [X - 8, Y + 9.6, 1.2]].forEach(([x, y, s], i) => mushrooms(x, y, s, i % 2 ? '#c08cff' : '#6fe0d8', 0.4));
    for (let i = 0; i < 30; i++) { const a = rr(0, TAU), r = Math.sqrt(rand()) * 18; decal(L.LITTER, poly(X + Math.cos(a) * r, Y + Math.sin(a) * r * 0.85, rr(0.12, 0.3), 4, rr(0, 1)), null, 1, pick(['#b9e9ff', '#dcc4ff', '#ffc9ea'])); }
  }
  // the mouth of the old mine, in the north cliff
  function mine() {
    const C = ['#8fe8ff', '#c9a2ff', '#ff9ed8', '#8fffd0'];
    const m = kit(66, -85.5);
    m.b(0, 0, 0, 9, 3, 7, '@rock', { bias: -3 }).b(0, 1.56, 0, 5, 0.2, 4.6, '#120e22', { sh: false, bias: 0.6 }).b(-2.7, 1.8, 0, 0.7, 0.7, 5, WOOD2, { bias: 1 }).b(2.7, 1.8, 0, 0.7, 0.7, 5, WOOD2, { bias: 1 }).b(0, 1.8, 4.9, 6.8, 0.8, 0.7, WOOD, { bias: 1.4 }).b(0, 2.2, 0, 4.6, 0.5, 1.0, WOOD2, { bias: 1.6 }).add(G.box(5.4, 0.3, 0.5), M.chain(M.t(0, 2.1, 2.2), M.ry(0.5)), WOOD3, { bias: 1.6 }).add(G.box(5.4, 0.3, 0.5), M.chain(M.t(0, 2.2, 2.2), M.ry(-0.5)), WOOD3, { bias: 1.7 });
    m.light(0, 2.4, 1.6, 7, '#c9a2ff', 0.5, 'mine').hit(0, 0.5, 9, 4).done(2.4, { fade: true });
    const ca = kit(59.4, -81.6, 0.15); ca.b(0, 0, 0.5, 2.6, 1.8, 1.2, WOOD).b(0, 0, 0.42, 2.8, 2.0, 0.2, IRON, { sh: false }); for (const px of [-0.9, 0.9]) ca.add(G.prism(8, 0.42, 0.2, 0), M.chain(M.t(px, 1.0, 0.42), M.rx(Math.PI / 2)), IRON); for (let i = 0; i < 4; i++) ca.add(G.shard(5, 0.26, 0.6, 0.3), M.chain(M.t(-0.8 + i * 0.5, 0, 1.5), M.rx(rr(-0.4, 0.4))), C[i], { e: 0.35, snow: false, sh: false }); ca.hit(0, 0, 2.8, 2).done(1);
  }

  // east: the Sunken Temple
  function ruins() {
    const X = 72, Y = -5;
    decal(L.REGION + 0.5, poly(X - 2, Y, 21, 22, 0, 0.16, 17), 'sandy', 0.86);
    decal(L.REGION + 0.6, poly(X - 2, Y, 16, 20, 0.2, 0.2, 12.5), 'sandy', 0.96);
    // cracked paving, with a sun set into the middle
    for (let i = -6; i <= 7; i++) for (let j = -4; j <= 4; j++) { if (rand() < 0.2 + (Math.abs(j) > 3 ? 0.3 : 0)) continue; decal(L.STONE, quad(X + i * 2.2 + rr(-0.12, 0.12), Y + j * 2.2 + rr(-0.12, 0.12), rr(1.8, 2.08), rr(1.8, 2.08), rr(-0.07, 0.07)), 'stone', rr(0.86, 1.06)); }
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; decal(L.STONE + 0.4, [X + Math.cos(a - 0.13) * 2.4, Y + Math.sin(a - 0.13) * 2.4, X + Math.cos(a) * (i % 2 ? 3.6 : 4.6), Y + Math.sin(a) * (i % 2 ? 3.6 : 4.6), X + Math.cos(a + 0.13) * 2.4, Y + Math.sin(a + 0.13) * 2.4], null, 1, '#d8a94e'); }
    decal(L.STONE + 0.5, poly(X, Y, 2.2, 20), null, 1, '#d8a94e'); decal(L.STONE + 0.6, poly(X, Y, 1.7, 20), null, 1, '#a8762e');
    const col = (x, y, h, tilt = [0, 0], cap) => {
      const k = kit(x, y, rr(0, 0.6)), m = M.chain(M.t(0, 0, 0.8), M.rx(tilt[0]), M.ry(tilt[1]));
      k.b(0, 0, 0, 2.5, 2.5, 0.5, ST3).b(0, 0, 0.5, 2.0, 2.0, 0.3, ST2);
      const n = Math.max(1, Math.round(h / 1.7));
      for (let i = 0; i < n; i++) k.add(G.prism(10, 0.86 - i * 0.02, h / n - 0.04, i * 0.3), M.mul(m, M.t(rr(-0.06, 0.06), rr(-0.06, 0.06), (h / n) * (i + 0.5))), i % 2 ? '#cbbf9f' : '#d8cdae', { bias: i * 0.1 });
      if (cap) k.add(G.box(2.3, 2.3, 0.55), M.mul(m, M.t(0, 0, h + 0.28)), '#cbbf9f', { bias: 1 });
      for (let i = 0; i < 4; i++) if (rand() < 0.6) k.b(rr(-0.7, 0.7), 0.85, rr(0.5, h * 0.8), 0.6, 0.35, 0.9, '@leaf', { sh: false, bias: 1, tilt: [0, rr(-0.3, 0.3)] });
      k.hitc(0, 0, 1.35).done(1.2, { fade: h > 4 });
    };
    for (let i = 0; i < 5; i++) { col(X - 11 + i * 5.2, Y - 9.4, [6.4, 2.2, 6.8, 6.8, 4][i], [0, 0], [1, 0, 1, 1, 0][i]); col(X - 11 + i * 5.2, Y + 9.6, [2.4, 5.4, 1.6, 6.2, 3][i], i === 1 ? [0.06, 0.1] : [0, 0], [0, 0, 0, 1, 0][i]); }
    // one lintel still up
    kit(X + 2, Y - 9.4).b(0, 0, 7.85, 7.6, 1.9, 1.0, '#cbbf9f', { rz: 0.02 }).b(0.4, 0, 8.85, 5.4, 1.5, 0.5, '#d8cdae').b(-2.6, 0.9, 7.2, 0.8, 0.5, 1.4, '@leaf', { sh: false }).b(1.4, 0.98, 6.8, 0.7, 0.4, 1.9, '@leaf2', { sh: false }).done(1.25, { fade: true });
    // the shrine at the far end, its door sealed with light
    const s = kit(X + 15.4, Y - 0.6);
    s.b(0, 0, 0, 7, 9, 0.7, ST3, { bias: -4 }).b(0.4, -0.4, 0.7, 5.6, 6.6, 0.6, ST2, { bias: -3 }).b(0.6, -1.6, 1.3, 5.0, 3.4, 5.4, '#cbbf9f', { bias: -1 }).b(0.6, 0.2, 1.3, 2.7, 0.2, 3.9, '#2b2233', { sh: false, bias: 1 }).b(0.6, 0.3, 1.5, 2.1, 0.12, 3.4, '#ffd98a', { e: 0.75, sh: false, snow: false, bias: 1.3 }).b(0.6, 0.38, 1.5, 0.12, 0.1, 3.4, '#a8762e', { sh: false, bias: 1.5 }).f(8, 0.6, 0.6, 0.12, 0.6, 0.45, 3.2, '#a8762e', { tilt: [Math.PI / 2, 0], sh: false, bias: 1.7 });
    for (const px of [-1.6, 2.8]) s.b(px, 1.3, 1.3, 1.2, 1.2, 0.4, ST3, { bias: 1 }).f(8, 0.5, 0.44, 4.6, px, 1.3, 1.7, '#d8cdae', { bias: 1.2 });
    s.b(0.6, -0.3, 6.6, 6.2, 4.8, 0.7, '#d8cdae', { bias: 1.8 }).add(G.roof(6.0, 4.4, 1.8), M.t(0.6, -0.3, 8.2), '#b3a582', { bias: 2.4 }).b(0.6, 4.0, 0, 5, 1, 0.35, ST1, { bias: 0.5 });
    s.light(0.6, 1.4, 3, 9, '#ffd98a', 0.7, 'shrine').hit(0.4, -1.2, 6, 6.6).done(3.4, { fade: true, name: 'shrine' });
    // toppled pieces
    kit(X - 4, Y + 14.6, 0.5).add(G.prism(10, 0.86, 7, 0.2), M.chain(M.t(0, 0, 0.8), M.ry(Math.PI / 2)), '#d8cdae').add(G.prism(10, 0.88, 0.2, 0.2), M.chain(M.t(1, 0, 0.8), M.ry(Math.PI / 2)), '#b3a582', { sh: false }).hit(0, 0, 7, 1.8).done(1.2);
    const st = kit(X - 14.6, Y + 5.8, 0.2); // a statue's feet, and its head beside them
    st.b(0, 0, 0, 3, 3, 1.4, ST3).b(-0.55, 0, 1.4, 0.85, 1.0, 1.5, '#cbbf9f', { bias: 0.4 }).b(0.55, 0, 1.4, 0.85, 1.0, 0.8, '#cbbf9f', { bias: 0.4 }).b(2.7, 1.2, -0.3, 1.7, 1.7, 1.7, '#cbbf9f', { rz: 0.6, tilt: [0.3, 0.4] }).b(2.9, 1.3, 1.1, 1.3, 1.3, 0.3, '@g1', { rz: 0.6, tilt: [0.3, 0.4], sh: false, bias: 1 }).hit(0, 0, 3, 3).hitc(2.7, 1.2, 1.1).done(1.7);
    W.spots.ruins = { x: X + ox, y: Y + oy };
  }

  // south-east woods: a camp among the pines
  function camp() {
    const X = 60, Y = 55;
    decal(L.EDGE, poly(X, Y, 9.4, 16, 0, 0.14, 7.6), 'dirt', 0.94);
    decal(L.ROAD, poly(X, Y + 0.6, 6, 14, 0, 0.16, 4.8), 'dirt', 1.06);
    const tent = (x, y, a, c, c2) => {
      const k = kit(x, y, a);
      for (const s of [-1, 1]) k.add(G.box(5.4, 3.9, 0.14), M.chain(M.t(0, s * 1.35, 1.45), M.rx(-s * 0.86)), c, { bias: s > 0 ? 0.6 : -0.6 }).add(G.box(5.5, 0.5, 0.16), M.chain(M.t(0, s * 2.45, 0.22), M.rx(-s * 0.86)), c2, { sh: false, bias: s > 0 ? 0.8 : -0.4 });
      k.add(G.roof(5.0, 4.6, 2.7), M.t(0, 0, 1.35), '#5a4634', { sh: false, bias: -1 }).b(2.75, 0, 0, 0.18, 0.18, 3.2, WOOD2).b(-2.75, 0, 0, 0.18, 0.18, 3.2, WOOD2).b(0, 0, 2.86, 5.8, 0.18, 0.18, WOOD2, { sh: false, bias: 0.9 });
      k.hit(0, 0, 5.4, 4.6).done(1.9, { fade: true });
    };
    tent(X - 6.6, Y - 5.6, 0.35, '#d98a4a', '#efe0c0'); tent(X + 6.8, Y - 4.8, -0.4, '#5a8f7a', '#efe0c0');
    const f = kit(X, Y + 0.4);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; f.f(5, 0.5, 0.36, 0.55, Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0, '@rock', { rot: i, sh: false }); }
    for (let i = 0; i < 4; i++) f.add(G.prism(6, 0.2, 2.0, 0), M.chain(M.t(0, 0, 0.5), M.rz((i / 4) * TAU), M.ry(0.95)), '#4a3020', { sh: false, snow: false });
    f.prop('fire', 0, 0.1, 0.4).light(0, 0, 1.2, 14, '#ffa04a', 1, 'fire').hitc(0, 0, 1.6).done(0.9);
    log(X - 4.4, Y + 3.2, 0.7, 3.6); log(X + 4.6, Y + 2.6, -0.6, 3.6);
    kit(X + 1.8, Y + 5.2).f(8, 0.85, 0.75, 0.9, 0, 0, 0, WOOD2).f(8, 0.7, 0.7, 0.04, 0, 0, 0.9, '#c9a06c', { sh: false }).add(G.box(0.14, 1.7, 0.14), M.chain(M.t(0.3, 0.2, 1.5), M.rx(0.7)), WOOD3, { sh: false }).b(0.3, 0.75, 0.9, 0.12, 0.55, 0.6, '#9aa0ac', { sh: false, bias: 0.4 }).hitc(0, 0, 0.8).done(0.6);
    crate(X + 11, Y + 0.4, 0.8); barrel(X + 10.6, Y + 2.6); sign(47.6, 41.4, [0.9, Math.PI + 0.7]);
  }

  // south: the Great Gate at the end of the blossom avenue
  function gate() {
    const y = 88, k = kit(0, y);
    decal(L.EDGE, poly(0, 82, 9.5, 18, 0, 0.08, 6.5), 'stone', 0.7);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 14; j++) { const a = (j / 14) * TAU + i * 0.2, r = 1.4 + i * 2.4; decal(L.STONE, sector(r + 0.1, r + 2.3, a + 0.04, a + TAU / 14 - 0.04).map((v, q) => (q % 2 ? v * 0.72 + 82 : v * 1.15)), 'path', rr(0.84, 1.04)); }
    for (const s of [-1, 1]) {
      const t = kit(s * 7.6, y);
      t.b(0, 0, 0, 5, 4.4, 8.6, ST2, { bias: -2 }).b(0, 0, 0, 5.5, 4.9, 1.0, ST3, { bias: -1.6 }).b(0, 0, 6.6, 5.4, 4.8, 0.5, ST1, { bias: -1, sh: false }).b(0, 0, 8.6, 5.8, 5.2, 0.6, ST1);
      for (const [a, b] of [[-2.3, 2], [0, 2], [2.3, 2], [-2.3, -2], [2.3, -2]]) t.b(a, b, 9.2, 1.1, 1.0, 0.9, ST2, { bias: 0.4 });
      t.b(0, 2.3, 2.4, 1.7, 0.1, 3.8, '#33427e', { sh: false, bias: 0.8, snow: false }).add(G.box(0.7, 0.08, 0.7), M.chain(M.t(0, 2.42, 4.8), M.ry(Math.PI / 4)), GOLD, { sh: false, bias: 1.2 }).b(0, 2.4, 2.6, 1.7, 0.06, 0.2, GOLD, { sh: false, bias: 1.2 });
      t.light(0, 3, 6, 9, '#ffcf7a', 0.7, 'gate').hit(0, 0, 5.4, 5).done(2.6, { fade: true, name: 'gate' });
    }
    k.b(0, -0.2, 0, 10.4, 1.4, 6.8, '#6b4532', { bias: -1 }).b(0, 0.55, 0, 0.2, 0.2, 6.8, '#3f281b', { sh: false, bias: 0.8 });
    for (let i = 0; i < 8; i++) k.b(-4.5 + i * 1.28, 0.54, 0, 0.1, 0.12, 6.8, '#54361f', { sh: false, bias: 0.4 });
    for (const z of [1.1, 4.9]) k.b(0, 0.6, z, 10.2, 0.16, 0.5, IRON, { sh: false, bias: 0.9 });
    k.f(16, 1.7, 1.7, 0.2, 0, 0.7, 3.4, GOLD, { tilt: [-Math.PI / 2, 0], sh: false, bias: 1.4 }).f(16, 1.35, 1.35, 0.24, 0, 0.72, 3.4, NAVY, { tilt: [-Math.PI / 2, 0], sh: false, bias: 1.7 }).add(G.box(1.1, 0.1, 1.1), M.chain(M.t(0, 1.0, 3.4), M.ry(Math.PI / 4)), '#9fc0ff', { e: 0.6, sh: false, bias: 2.1 });
    k.b(0, 0, 6.8, 11.4, 2.6, 1.1, ST1, { bias: 0.8 }).hit(0, 0, 11, 2).done(1.4, { fade: true, name: 'gate' });
  }

  // ---------- the rim ----------
  function cliffs() {
    const B0 = W.BOUND;
    // dark forest floor beyond the edge
    for (const [x, y, w, h] of [[0, -B0 - 32, 420, 60], [0, B0 + 32, 420, 60], [-B0 - 34, 0, 64, 420], [B0 + 34, 0, 64, 420]]) decal(L.REGION, quad(x, y, w, h, 0), 'pine', 0.62);
    // broken turf on top: rock shows round the edges, with shrubs and boulders
    const turf = (k, w, d, h) => {
      const sl = h > 6 ? ['@moss', '@g2'] : ['@g2', '@moss', '@ground'];
      for (let i = 0; i < 3; i++) k.f(6, rr(0.3, 0.42) * w, rr(0.26, 0.36) * w, 0.5, (i - 1) * w * 0.26 + rr(-0.4, 0.4), rr(-0.14, 0.14) * d, h - 0.1 + i * 0.06, pick(sl), { rot: rr(0, 1), sh: false, bias: 0.6 + i * 0.05 });
      for (let i = 0; i < 3; i++) { const q = rr(0.9, 1.7); k.b(rr(-0.4, 0.4) * w, rr(-0.34, 0.4) * d, h + 0.1, q, q, q * 0.75, rand() < 0.3 ? '@rock' : pick(['@leaf', '@pine2', '@leaf2']), { rz: rr(0, 1.5), tilt: [rr(-0.2, 0.2), rr(-0.2, 0.2)], sh: false, bias: 1.2 }); }
      // roots and ivy down the face
      for (let i = 0; i < 2; i++) { const l = rr(0.9, 2.2); k.b(rr(-0.42, 0.42) * w, d * 0.46, h - l + 0.2, rr(0.5, 1.1), 0.4, l, pick(['@leaf', '@moss']), { sh: false, bias: 1.3 }); }
    };
    const slab = (x, y, w, d, h, tall) => {
      const yaw = rr(-0.16, 0.16), k = kit(x, y, yaw);
      k.b(0, 0, -0.5, w, d, h * 0.62 + 0.5, '@rock', { tilt: [rr(-0.03, 0.03), rr(-0.03, 0.03)], bias: -1 }).b(rr(-0.5, 0.5), -d * 0.06, h * 0.6, w * 0.92, d * 0.9, h * 0.42, '@rock', { tilt: [rr(-0.03, 0.03), rr(-0.04, 0.04)] });
      turf(k, w, d, h);
      if (rand() < 0.5) k.b(rr(-w / 3, w / 3), d / 2 + 0.3, -0.3, rr(1.4, 2.4), 1.4, rr(1.2, 2.4), '@rock', { rz: rr(-0.4, 0.4), tilt: [rr(-0.1, 0.1), rr(-0.1, 0.1)], bias: 0.6 });
      k.done(d * 0.45, { fade: true, name: 'cliff' });
      if (!tall) k.hit(0, 0, w + 0.4, d + 0.4);
    };
    for (let side = 0; side < 4; side++) for (let row = 0; row < 2; row++) {
      for (let p = -B0 - 2; p <= B0 + 2; ) {
        const w = rr(7, 10.5), d = rr(5.5, 7), c = p + w / 2, o = B0 + 1.5 + row * 5.6 + rr(-0.7, 0.7);
        p += w - 0.6;
        const h = side === 1 ? (row ? rr(3.4, 4.6) : rr(1.8, 2.8)) : row ? rr(9, 13) : rr(4.4, 7);
        if (side === 0 && Math.abs(c + 58) < 5.6) { if (row) slab(c, -o, w, d, 11, 1); continue; }
        if (side === 0 && !row && Math.abs(c - 90) < 6) continue;
        if (side === 1 && Math.abs(c) < 12 && !row) continue;
        if (side === 1 && Math.abs(c + 100) < 6) continue;
        if (side === 0) slab(c, -o, w, d, h, row); else if (side === 1) slab(c, o, w, d, h, row);
        else { const q = kit((side === 2 ? -1 : 1) * o, c, rr(-0.1, 0.1)), hh = h; q.b(0, 0, -0.5, d, w, hh * 0.62 + 0.5, '@rock', { tilt: [rr(-0.03, 0.03), rr(-0.03, 0.03)], bias: -1 }).b(0, 0, hh * 0.6, d * 0.9, w * 0.92, hh * 0.42, '@rock', { tilt: [rr(-0.03, 0.03), rr(-0.03, 0.03)] }); turf(q, Math.min(w, d) * 1.08, w, hh); if (!row) q.hit(0, 0, d + 0.4, w + 0.4); q.done(w * 0.42, { fade: true, name: 'cliff' }); }
      }
    }
    // pines along the top and beyond
    for (let i = 0; i < 104; i++) { const a = rr(0, 4) | 0, p = rr(-B0 - 8, B0 + 8), o = B0 + rr(10.5, 22); pine(a === 0 ? p : a === 1 ? p : a === 2 ? -o : o, a === 0 ? -o : a === 1 ? o : p, rr(1.1, 1.6)); }
    // solid edge, whatever the rocks do
    // the waterfall that feeds the river
    const f = kit(-58, -B0 + 0.6);
    f.b(0, -1.6, 0, 13, 3, 11.4, '@rock', { bias: -3 }).b(-5.4, 0.4, 0, 3.4, 3.4, 8.2, '@rock', { tilt: [0, 0.05], bias: 1 }).b(5.5, 0.4, 0, 3.4, 3.4, 9.2, '@rock', { tilt: [0, -0.05], bias: 1 }).b(-5.4, 0.3, 8.1, 3.4, 3.2, 0.6, '@g1', { bias: 1.6 }).b(5.5, 0.3, 9.1, 3.4, 3.2, 0.6, '@g1', { bias: 1.6 });
    f.b(-4.4, 2.6, -0.4, 2, 1.8, 1.8, '@rock', { rz: 0.5, bias: 2 }).b(4.2, 2.9, -0.4, 2.2, 1.7, 1.4, '@rock', { rz: -0.4, bias: 2 });
    f.prop('falls', 0, 0.6, 11.2, { w: 6.6, m: 14 }).hit(0, 0, 14, 5).done(1.4, { name: 'cliff' });
  }

  // ---------- the land itself ----------
  // the woods stand together, with open meadow between them
  const REG = [ // x, y, rx, ry, tree kinds (weighted), how thick, ground
    [82, -74, 27, 24, 'vvvpp', 0.34, 'glade'],
    [-101, -68, 24, 30, 'bbbbl', 0.8, 'g3'],
    [-32, -84, 19, 13, 'llbp', 0.9, 'g1'],
    [36, -86, 17, 18, 'llpp', 0.9, 'g2'],
    [92, 82, 32, 38, 'pppppl', 0.95, 'moss'],
    [0, 74, 17, 44, 'ss', 0, 'g3'],
    [-42, 100, 24, 16, 'llls', 0.85, 'g1'],
    [111, 30, 13, 12, 'lp', 0.8, 'g3'],
    [-112, 66, 13, 20, 'wll', 0.8, 'moss'],
    [38, 100, 16, 18, 'lllp', 0.85, 'g1'],
    [-60, 22, 9, 8, 'll', 0.8, 'g1'],
    [60, 18, 8, 7, 'lls', 0.8, 'g2'],
  ];
  // built places: nothing wild grows inside these boxes (x0, y0, x1, y1)
  const KEEP = [[-120, -20, -90, 22], [74, -22, 122, 9], [-57, -31, -32, -6], [32, -31, 57, -9], [-48, 21, -18, 49], [24, 22, 51, 48], [-20, -70, 20, -42], [-114, -76, -88, -50], [73, 68, 98, 89], [-66, 50, -44, 73], [-14, 110, 14, 130], [79, -128, 101, -113], [-70, -130, -46, -117]];
  const CLEAR = [[-26, -108, 10], [22, -112, 9], [62, -106, 8], [-94, -112, 8], [114, -110, 7], [40, -56, 9], [112, -38, 9], [-32, -44, 7], [-88, -36, 7], [84, 22, 9], [38, 13, 6.5], [-36, 13, 6.5], [66, 42, 7], [-108, 38, 8], [-28, 74, 9], [28, 68, 9], [58, 74, 7], [62, 112, 9], [116, 116, 6.5], [-72, 96, 8], [-116, 106, 7]];
  function land() {
    for (const [x, y, rx, ry, , , slot] of REG) {
      decal(L.REGION + 0.1, poly(x, y, rx, 26, rr(0, 1), 0.2, ry), slot, 0.96);
      decal(L.REGION + 0.2, poly(x + rr(-3, 3), y + rr(-3, 3), rx * 0.72, 22, rr(0, 1), 0.24, ry * 0.72), slot, 1.02);
    }
    // broad facets of light and dark grass
    for (let i = 0; i < 580; i++) { const x = rr(-W.BOUND, W.BOUND), y = rr(-W.BOUND, W.BOUND); if (Math.hypot(x, y) < 17 || Math.hypot((x - 98) / 23, (y + 8) / 19) < 1) continue; const r = rr(1.6, 5.4); decal(L.PATCH, poly(x, y, r, 5 + ((rand() * 3) | 0), rr(0, 2), 0.35, r * rr(0.6, 0.95)), regSlot(x, y), rr(0.94, 1.07)); }
    // blades of grass, in tufts
    for (let i = 0; i < 2000; i++) {
      const x = rr(-128, 128), y = rr(-128, 128);
      if (Math.hypot(x, y) < 20) continue;
      const g = regSlot(x, y), dk = rand() < 0.6;
      for (let j = 0; j < 4; j++) { const bx = x + j * 0.27 - 0.4, h = rr(0.5, 1.05), l = (j - 1.5) * 0.16; decal(L.BLADE, [bx - 0.1, y, bx + 0.1, y, bx + l + 0.02, y - h], g, dk ? 0.76 : 1.2); }
    }
    for (let i = 0; i < 230; i++) { const x = rr(-126, 126), y = rr(-126, 126); if (Math.hypot(x, y) > 20) decal(L.BLADE, poly(x, y, rr(0.14, 0.36), 5, rr(0, 1), 0.3), 'stone', rr(0.75, 1)); }
  }
  function regSlot(x, y) {
    for (const [rx, ry, a, b, , , s] of REG) if (((x - rx) / a) ** 2 + ((y - ry) / b) ** 2 < 0.9) return s === 'sandy' ? 'sandy' : s;
    return pick(['g1', 'g1', 'g2', 'g2', 'ground', 'ground', 'g3']);
  }
  function woods() {
    const taken = [];
    const ok = (x, y, r, tall) => {
      if (Math.hypot(x, y) < 24) return false;
      if (KEEP.some((k) => x > k[0] && x < k[2] && y > k[1] && y < k[3])) return false;
      for (const [cx, cy, cr] of CLEAR) if (cr && Math.hypot(x - cx, y - cy) < cr + r * 0.5) return false;
      for (const c of W.colliders) {
        if (Math.abs(x - c.x) > 16 || Math.abs(y - c.y) > 16) continue;
        if (c.t === 'c' ? Math.hypot(x - c.x, y - c.y) < c.r + r + 0.6 : Math.hypot(Math.max(0, Math.abs((x - c.x) * c.c + (y - c.y) * c.s) - c.hw), Math.max(0, Math.abs(-(x - c.x) * c.s + (y - c.y) * c.c) - c.hh)) < r + 0.6) return false;
      }
      for (const [rx, ry, w] of roadLine) if (Math.abs(x - rx) < w + r + 1.2 && y - ry > -w - r - 1.2 && y - ry < w + r + (tall ? 4.4 : 1.2)) return false;
      for (const t of taken) if (Math.hypot(x - t[0], y - t[1]) < r + t[2]) return false;
      return true;
    };
    const T = { l: leafy, p: pine, s: sakura, b: birch, w: willow, v: (x, y, s) => (rand() < 0.6 ? leafy(x, y, s, '@lav', '@lav2') : pine(x, y, s)) };
    let n = 0;
    for (let i = 0; i < 9000 && n < 300; i++) {
      const x = rr(-125, 125), y = rr(-125, 125);
      let kinds = 'lllp', dens = 0.012;
      for (const g of REG) if (((x - g[0]) / g[2]) ** 2 + ((y - g[1]) / g[3]) ** 2 < 1) { kinds = g[4]; dens = g[5]; break; }
      if (Math.max(Math.abs(x), Math.abs(y)) > 117) dens = Math.max(dens, 0.3);
      if (rand() > dens || !ok(x, y, 2.2, 1)) continue;
      // nothing tall right in front of the buildings and stalls
      T[kinds[(rand() * kinds.length) | 0]](x, y, rr(0.84, 1.26));
      taken.push([x, y, 2.3]); n++;
    }
    for (let i = 0; i < 520 && n < 420; i++) {
      const x = rr(-124, 124), y = rr(-124, 124);
      if (!ok(x, y, 1.5)) continue;
      const q = rand();
      if (q < 0.34) rock(x, y, rr(0.7, 1.4), rand() < 0.6); else if (q < 0.8) bush(x, y, rr(0.8, 1.3), '@leaf', '@leaf2', rand() < 0.3 ? pick(['#d8483c', '#ff8fb1', '#5a7ad8']) : null); else if (q < 0.92) mushrooms(x, y, rr(0.6, 1), pick(['#d9493f', '#c98a4a', '#d9493f'])); else log(x, y, rr(0, 3), rr(3, 4.6));
      taken.push([x, y, 1.6]); n++;
    }
    // meadows of flowers in the clearings, and a scatter everywhere else
    for (const [x, y, r] of CLEAR) if (r) { const c = [pick(FLOWERS), pick(FLOWERS), '#ffffff']; for (let i = 0; i < 11; i++) { const a = rr(0, TAU), q = r * rr(0.35, 1.1), fx = x + Math.cos(a) * q, fy = y + Math.sin(a) * q; if (!roadLine.some(([rx, ry, w]) => Math.hypot(fx - rx, fy - ry) < w + 2)) flowers(fx, fy, 6, 1.6, c); } }
    for (let i = 0; i < 190; i++) { const x = rr(-124, 124), y = rr(-124, 124); if (ok(x, y, 0.2)) flowers(x, y, 3 + ((rand() * 4) | 0), 1.3); }
  }

  W.map = () => {
    land();
    road([[0, 17], [0, 40], [0.8, 64], [-0.8, 90], [0, 120]], 5);
    road([[0, -17], [0, -34], [0, -48]], 5);
    road([[17, 0], [40, 1.4], [62, -1.4], [86, -7]], 4.2);
    road([[-17, 0], [-44, 1.6], [-74, 2]], 4.2); road([[-87, 2], [-95, 1.4], [-103, -1.2], [-109.6, -4]], 3.8, false);
    road([[-15.4, -9], [-26, -15], [-38, -16.6]], 3.4); road([[15.4, -9], [27, -14.6], [40, -15.8]], 3.4);
    road([[-12.4, 12.4], [-20, 21], [-29.4, 31]], 3.6); road([[12.4, 12.4], [19, 20], [28.4, 29.6]], 3.6);
    road([[-31, 39], [-34, 49], [-44, 58], [-56, 61.6]], 3.2, false);
    road([[0, 60], [-12, 60.6], [-26, 57], [-37.4, 53]], 3.2, false);
    road([[62, -1.4], [65, -20], [70, -40], [78, -60]], 3, false);
    road([[42, 45], [54, 52], [68, 66], [80, 77]], 3, false);
    road([[-15, -50], [-28, -57], [-44, -63], [-58.4, -62.6]], 3, false); road([[-68.6, -62.4], [-80, -63.6], [-91.4, -63]], 3, false);
    road([[-91, 1.6], [-90.6, -12], [-93, -26], [-99, -38], [-100, -51]], 2.6, false);
    water(); bridges();
    plaza(); at(0, -14, archive); at(-12, -6, cottage); at(12, -5, smithy); at(-9, 8, market); at(8, 8, observatory); at(-30, 0, farm); at(-28, -23, stones); at(25, -24, crystals); at(24, -38, mine);
    at(28, -3, ruins); at(25, 25, camp); fishery(); cliffs(); at(0, 38, gate);
    // the blossom avenue: a tree on one side, then on the other, with room to see past them
    for (let i = 0; i < 14; i++) { const q = i % 2 ? 1 : -1, y = 29 + i * 5.9; if (q < 0 && Math.abs(y - 60) < 6) continue; sakura(q * (10 + (i % 3) * 0.7), y, rr(1.0, 1.2)); }
    for (const [x, y, q] of [[-3.8, 27, 1], [3.8, 45, -1], [-3.8, 66, 1], [3.8, 84, -1], [-3.8, 104, 1], [-4, -38, 1], [-46, -1.8, 1], [-89.6, -1.4, 1], [44, 4.6, 1], [70, -7, -1], [64.6, -31, 1], [-22.6, -10, 1], [-37, -63.4, 1], [-74, -66.2, 1], [-30.4, 47.4, 1], [-20, 62.4, 1], [52, 54.6, 1]]) lamp(x, y, q);
    sign(5.4, 24, [-Math.PI / 2 + 0.2, 0.4]); sign(-21.4, 4.8, [Math.PI, 2.4]); sign(22, -4, [0, -0.7]);
    // a wishing well by the west road
    const w = kit(-31, -4.6);
    w.f(10, 1.8, 1.7, 1.3, 0, 0, 0, ST2).f(10, 1.95, 1.95, 0.25, 0, 0, 1.3, ST1, { sh: false }).f(10, 1.4, 1.4, 0.05, 0, 0, 1.52, '#1d3a55', { sh: false, snow: false, bias: 0.4 }).b(-1.6, 0, 1.4, 0.26, 0.26, 2.9, WOOD2, { bias: 0.6 }).b(1.6, 0, 1.4, 0.26, 0.26, 2.9, WOOD2, { bias: 0.6 }).b(0, 0, 3.5, 3.4, 0.24, 0.24, WOOD2, { bias: 1 });
    roof(w, 0, 0, 4.2, 3.6, 2.4, 1.3, 0.4, ['#a9573a', '#c06a48', WOOD3], 3); w.hitc(0, 0, 2).done(1.6, { fade: true });
    woods();
    W.npcSpots = { mirela: { x: -39.4, y: -17.6 }, bram: { x: 40.4, y: -18.2 }, pip: { x: -30.6, y: 32.6 }, oren: { x: 32.6, y: 35.4 }, lyra: { x: 0, y: -45.4 }, tamsin: { x: -54.4, y: 59 } };
    // what the minimap calls each part: name, middle, half the width, half the height
    W.places = [['Fate Plaza', 0, 0, 24, 22], ['Blossom Avenue', 0, 66, 15, 44], ['The Great Gate', 0, 120, 15, 10], ['The Windmill', -105, 1, 17, 22], ['Whispering Stones', -100, -62, 14, 14], ['Crystal Hollow', 82, -74, 26, 23], ['The Old Mine', 90, -118, 12, 10], ['Sunken Temple', 101, -8, 20, 16], ['Pinewood Camp', 85, 80, 13, 11], ['The Lake', -77, 61, 22, 17], ['The Waterfall', -58, -119, 13, 11]];
    // where rifts can open
    W.spots.rifts = CLEAR.filter((c) => c[2]).map(([x, y]) => ({ x, y }));
  };

  // ---------- small things that move ----------
  const bladeMesh = G.box(0.26, 0.2, 6.4), sailMesh = G.box(1.5, 0.08, 4.4), hubMesh = G.prism(8, 0.55, 0.7, 0);
  const puff = (ctx, x, y, r, c, a) => { ctx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a.toFixed(3) + ')'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  W.propDraw = {
    // the sails turn faster in a gale
    mill(ctx, p, t, lw) {
      p.a = (p.a || 0) + Math.min(0.1, Math.max(0, t - (p.lt || t))) * (0.55 + A.Biomes.st.w.windy * 1.9); p.lt = t;
      const list = [], m0 = M.chain(M.t(p.x, p.y, p.z), M.ry(p.a));
      for (let i = 0; i < 4; i++) {
        const m = M.mul(m0, M.chain(M.ry((i / 4) * TAU), M.t(0, 0, 3.2)));
        R.emit(list, bladeMesh, m, { c: A.hex(WOOD2) });
        R.emit(list, sailMesh, M.mul(m, M.t(0.72, 0.06, 0.8)), { c: A.hex('#efe6d2'), bias: 0.05 });
      }
      R.emit(list, hubMesh, M.chain(m0, M.rx(Math.PI / 2)), { c: A.hex('#8a4a34'), bias: 1 });
      R.drawList(ctx, list, lw);
    },
    smoke(ctx, p, t) {
      for (let i = 0; i < p.w; i++) {
        const ph = (t * 0.16 + i / p.w) % 1, a = Math.sin(Math.min(1, ph * 1.25) * Math.PI) * 0.3;
        if (a > 0.01) puff(ctx, p.x + ph * 2.2 + Math.sin(t * 0.6 + i * 2.1) * 0.35, R.by(p.y, p.z + ph * 4.6), 0.35 + ph * 0.95, p.c, a);
      }
    },
    fire(ctx, p, t) {
      const by = R.by(p.y, p.z);
      ctx.save();
      for (const [c, w, h, k] of [['#e8541f', 0.9, 2.3, 0], ['#ff9a2e', 0.62, 1.7, 1.3], ['#ffdf7a', 0.34, 1.0, 2.6]]) {
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.moveTo(p.x - w, by);
        for (let i = 0; i <= 4; i++) { const u = i / 4, hh = h * (0.55 + 0.45 * Math.sin(u * Math.PI)) * (0.82 + 0.18 * Math.sin(t * 11 + i * 2.2 + k)); ctx.lineTo(p.x - w + (u - 0.125) * w * 2, by - hh * 0.35); ctx.lineTo(p.x - w + u * w * 2 * 0.98, by - hh * (i % 2 ? 1 : 0.72)); }
        ctx.lineTo(p.x + w, by); ctx.quadraticCurveTo(p.x, by + 0.4, p.x - w, by); ctx.fill();
      }
      ctx.fillStyle = '#ffc35a';
      for (let i = 0; i < 7; i++) { const ph = (t * 0.6 + i / 7) % 1; ctx.globalAlpha = 1 - ph; ctx.fillRect(p.x + Math.sin(i * 3.1 + t * 1.4) * (0.4 + ph * 0.7), by - 1 - ph * 3.4, 0.1, 0.1); }
      ctx.restore();
    },
    falls(ctx, p, t) {
      const top = R.by(p.y, p.z), bot = R.by(p.y + 1.6, 0), h = bot - top, w = p.w;
      ctx.save();
      const wc = W.pal.water;
      ctx.fillStyle = A.rgb(A.mul(wc, 1.12));
      ctx.beginPath(); ctx.moveTo(p.x - w / 2, top); ctx.lineTo(p.x + w / 2, top); ctx.lineTo(p.x + w / 2 + 0.5, bot); ctx.lineTo(p.x - w / 2 - 0.5, bot); ctx.closePath(); ctx.fill();
      ctx.clip();
      for (let i = 0; i < 26; i++) {
        const x = p.x - w / 2 + ((i * 0.618) % 1) * w, sp = 0.62 + (i % 5) * 0.09, ph = (t * sp + i * 0.37) % 1, l = h * (0.2 + (i % 3) * 0.12);
        ctx.fillStyle = i % 3 ? 'rgba(255,255,255,0.42)' : A.rgb(A.mul(wc, 0.86), 0.7);
        ctx.fillRect(x, top - l + ph * (h + l), 0.16 + (i % 4) * 0.12, l);
      }
      ctx.restore();
      for (let i = 0; i < 12; i++) { const ph = (t * 0.8 + i * 0.29) % 1, x = p.x + ((i * 0.618) % 1 - 0.5) * (w + 1.6); puff(ctx, x, bot + 0.2 - Math.sin(ph * Math.PI) * 0.9, 0.35 + ph * 0.75, [240, 250, 255], 0.42 * (1 - ph)); }
    },
  };

  // petals on the avenue, butterflies over the meadows by day, fireflies by night
  const bits = [];
  for (let i = 0; i < 40; i++) bits.push({ k: 0, s: A.hash(i * 3.3) * 60, x: (A.hash(i * 5.1) - 0.5) * 28, y: 26 + A.hash(i * 7.7) * 84 });
  W.drawLate = (ctx, t, v) => {
    const B = A.Biomes, w = B.st.w, dead = Math.max(w.hollow, w.fracture, w.cosmic, w.sand);
    if (dead > 0.5) return;
    const vis = (x, y, z) => { const by = R.by(y, z); return x > v.x0 && x < v.x1 && by > v.y0 && by < v.y1; };
    ctx.save();
    const wind = 0.6 + w.windy * 2.4;
    if (v.x1 > -15 && v.x0 < 15 && v.y1 > 18) for (const p of bits) {
      const ph = ((t + p.s) * 0.11) % 1, x = p.x + ph * 5 * wind + Math.sin(t * 1.3 + p.s) * 0.5, z = 5.4 * (1 - ph);
      if (!vis(x, p.y, z)) continue;
      ctx.globalAlpha = Math.min(1, ph * 8, (1 - ph) * 6) * 0.95;
      ctx.fillStyle = A.rgb(A.mul(W.pal.blossom2, 1.06));
      const q = t * 3 + p.s, sx = 0.2 * Math.abs(Math.cos(q)) + 0.06;
      ctx.beginPath(); ctx.ellipse(x, R.by(p.y, z), sx, 0.12, q * 0.4, 0, TAU); ctx.fill();
    }
    const night = B.st.night;
    if (night < 0.4 && w.rain < 0.3 && w.snow < 0.3) for (let i = 0; i < CLEAR.length * 2; i++) {
      const c = CLEAR[i >> 1], a = t * 0.35 + i * 2.4, x = c[0] + Math.cos(a) * 3.4 + Math.sin(t * 1.1 + i) * 1.2, y = c[1] + Math.sin(a * 1.3) * 2.6, z = 1.5 + Math.sin(t * 2.2 + i * 1.7) * 0.6;
      if (!c[2] || !vis(x, y, z)) continue;
      const f = 0.25 + Math.abs(Math.sin(t * 11 + i)) * 0.75, by = R.by(y, z);
      ctx.globalAlpha = 1; ctx.fillStyle = ['#ffb84d', '#8fc7ff', '#ffffff', '#ff9ec4'][i % 4];
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x + s * 0.42 * f, by - 0.36); ctx.lineTo(x + s * 0.36 * f, by + 0.02); ctx.lineTo(x + s * 0.28 * f, by + 0.24); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = '#2a2430'; ctx.fillRect(x - 0.04, by - 0.18, 0.08, 0.4);
    }
    if (night > 0.5) for (let i = 0; i < 40; i++) {
      const c = i < 14 ? [LAKE.x, LAKE.y, 19, 14] : i < 26 ? [85, 80, 18, 16] : i < 32 ? [-100, -62, 12, 10] : [0, 72, 11, 38];
      const x = c[0] + (A.hash(i * 3.7) - 0.5) * 2 * c[2] + Math.sin(t * 0.5 + i) * 1.6, y = c[1] + (A.hash(i * 9.1) - 0.5) * 2 * c[3] + Math.cos(t * 0.4 + i * 2) * 1.2, z = 1.4 + Math.sin(t * 0.8 + i * 3) * 0.8;
      if (!vis(x, y, z)) continue;
      const g = Math.max(0, Math.sin(t * 1.4 + i * 1.9)) * (night - 0.5) * 2, by = R.by(y, z);
      if (g < 0.05) continue;
      ctx.globalAlpha = g * 0.5; ctx.drawImage(A.glowSprite('#d9ff7a'), x - 0.7, by - 0.7, 1.4, 1.4);
      ctx.globalAlpha = g; ctx.fillStyle = '#f4ffc0'; ctx.fillRect(x - 0.06, by - 0.06, 0.12, 0.12);
    }
    ctx.restore();
  };
})();
