'use strict';
/* Aurafall — the world: blocky map geometry (rotated blocks, wedges, prisms), ground decals,
   collisions, palettes and the per-frame scene draw. */
(function () {
  const A = window.A, R = A.R, M = R.M, G = R.G;
  const W = (A.World = {});
  const S = R.S;
  const rand = A.seeded(1337);
  const rr = (a, b) => a + rand() * (b - a);

  W.BOUND = 92;
  W.statics = [];
  W.decals = [];
  W.colliders = [];
  W.lights = [];
  W.props = []; // animated decorations (dynamic draw)
  W.lamps = [];
  W.ponds = [];
  W.spots = {};
  W.floorStatics = []; // low platforms drawn with the ground
  W.floors = []; // walkable raised areas {x,y,r,h}

  // ---------- palette slots ----------
  W.SLOTS = ['ground', 'g1', 'g2', 'g3', 'dirt', 'leaf', 'leaf2', 'stone', 'path', 'water', 'rock', 'flower'];
  W.tab = {}; // slot -> [K_STEPS] fill strings
  W.stab = {}; // slot -> stroke strings
  W.snowTab = null;
  W.setPalette = (pal, snow, key) => {
    W.pal = pal;
    W.palKey = key || 0;
    for (const s of W.SLOTS) {
      const c = pal[s];
      const arr = new Array(R.K_STEPS), sarr = new Array(R.K_STEPS);
      for (let i = 0; i < R.K_STEPS; i++) {
        const k = R.kValue(i);
        arr[i] = A.rgb([c[0] * k, c[1] * k, c[2] * k]);
        sarr[i] = A.rgb([c[0] * k * 0.68, c[1] * k * 0.68, c[2] * k * 0.68]);
      }
      W.tab[s] = arr;
      W.stab[s] = sarr;
    }
    W.snow = snow || 0;
    W.snowQ = Math.round(W.snow * 12) + '|' + W.palKey;
    // snowy faces mix with the exact snow amount, so while snow lies on the ground every step counts
    let sig = (W.snow > 0.001 ? W.snowQ + '|' + W.snow : '') + A.rgb(A.mul(pal.ground, 0.92)) + A.rgb(A.mul(pal.water, 0.78)) + A.rgb(A.mul(pal.leaf2, 0.95));
    for (const sl of W.SLOTS) sig += W.tab[sl].join('');
    W.palSig = sig;
    if (snow > 0.01) {
      const sc = [236, 243, 250];
      W.snowTab = new Array(R.K_STEPS);
      for (let i = 0; i < R.K_STEPS; i++) {
        const k = R.kValue(i);
        W.snowTab[i] = [sc[0] * k, sc[1] * k, sc[2] * k];
      }
    } else W.snowTab = null;
  };

  // ---------- builders ----------
  const addStatic = (parts, key, opt = {}) => {
    const baked = R.bake(parts);
    const o = { key, bb: baked.bb, faces: baked.faces, fade: !!opt.fade, ztop: baked.ztop, name: opt.name };
    if (opt.floor) W.floorStatics.push(o); else W.statics.push(o);
    return o;
  };
  const obb = (x, y, w, d, a) => { W.colliders.push({ t: 'b', x, y, hw: w / 2, hh: d / 2, a, c: Math.cos(a), s: Math.sin(a) }); };
  const circ = (x, y, r) => { W.colliders.push({ t: 'c', x, y, r }); };
  // a single rotated block, z = bottom
  const P = (mesh, x, y, z, yaw, c, extra = {}) =>
    Object.assign({ mesh, m: M.chain(M.t(x, y, z), M.rz(yaw || 0), extra.tilt ? M.chain(M.rx(extra.tilt[0]), M.ry(extra.tilt[1])) : M.id()), c }, extra);
  const B = (x, y, z, w, d, h, yaw, c, extra = {}) => {
    const e = Object.assign({}, extra);
    const m = M.chain(M.t(x, y, z), M.rz(yaw || 0), e.tilt ? M.chain(M.rx(e.tilt[0]), M.ry(e.tilt[1])) : M.id(), M.t(0, 0, h / 2));
    return Object.assign({ mesh: G.box(w, d, h), m, c }, e);
  };
  W.B = B;

  // decals (flat on the ground)
  const decal = (pts, slot, k = 1, opt = {}) => {
    const p = new Path2D();
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < pts.length; i += 2) {
      const bx = pts[i], by = pts[i + 1] * S;
      if (i === 0) p.moveTo(bx, by); else p.lineTo(bx, by);
      x0 = Math.min(x0, bx); x1 = Math.max(x1, bx); y0 = Math.min(y0, by); y1 = Math.max(y1, by);
    }
    p.closePath();
    const d = { p, slot, ki: R.kIndex(k), bb: [x0, y0, x1, y1], fixed: opt.fixed || null, a: opt.a || 1, edge: opt.edge || 0 };
    W.decals.push(d);
    return d;
  };
  const quadPts = (x, y, w, h, a) => {
    const c = Math.cos(a), s = Math.sin(a), hw = w / 2, hh = h / 2;
    const pts = [];
    for (const [px, py] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]) pts.push(x + px * c - py * s, y + px * s + py * c);
    return pts;
  };
  const polyPts = (x, y, r, n, rot = 0, jit = 0) => {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * A.TAU;
      const rj = r * (1 + (jit ? (rand() - 0.5) * jit : 0));
      pts.push(x + Math.cos(a) * rj, y + Math.sin(a) * rj);
    }
    return pts;
  };

  // ---------- object kits ----------
  const WOOD = '#8a5f3c', WOOD2 = '#6e4a2f', WOOD3 = '#a77a4f', IRON = '#4b4f58', STONE2 = '#9c988f', STONE3 = '#7d7a73';

  function tree(x, y, s = 1, kind = 0) {
    const parts = [];
    const yaw = rr(0, A.TAU);
    if (kind === 0) {
      parts.push(B(x, y, 0, 0.9 * s, 0.9 * s, 3.6 * s, yaw, WOOD2, { snow: false }));
      const n = 3 + (rand() * 2) | 0;
      for (let i = 0; i < n; i++) {
        const sz = rr(2.6, 4.2) * s;
        const ox = rr(-1.2, 1.2) * s, oy = rr(-1.2, 1.2) * s;
        parts.push(B(x + ox, y + oy, (rr(2.8, 4.4)) * s, sz, sz, sz * rr(0.8, 1), rr(0, A.TAU), null,
          { slot: i % 2 ? 'leaf2' : 'leaf', tilt: [rr(-0.18, 0.18), rr(-0.18, 0.18)] }));
      }
      parts.push(B(x, y, 5.2 * s, 2.8 * s, 2.8 * s, 2.4 * s, rr(0, A.TAU), null, { slot: 'leaf2', tilt: [rr(-0.2, 0.2), rr(-0.2, 0.2)] }));
    } else if (kind === 1) {
      // pine
      parts.push(B(x, y, 0, 0.8 * s, 0.8 * s, 2.4 * s, yaw, WOOD2, { snow: false }));
      const tiers = [[3.3, 2.2, 1.6], [2.6, 2.1, 3.2], [1.9, 2, 4.7], [1.2, 1.8, 6.1]];
      tiers.forEach(([r, h, z], i) => {
        parts.push({ mesh: G.pyramid(4, r * s, h * s, 0), m: M.chain(M.t(x, y, z * s + (h * s) / 2), M.rz(yaw + i * 0.4)), slot: 'leaf', tslot: 'leaf' });
      });
    } else {
      // birch-like tall tree
      parts.push(B(x, y, 0, 0.7 * s, 0.7 * s, 5.4 * s, yaw, '#d9d4c7', { snow: false }));
      parts.push(B(x, y, 2.2 * s, 0.72 * s, 0.72 * s, 0.25 * s, yaw, '#3b3833', { snow: false }));
      parts.push(B(x, y, 3.6 * s, 0.72 * s, 0.72 * s, 0.2 * s, yaw, '#3b3833', { snow: false }));
      for (let i = 0; i < 3; i++) {
        const sz = rr(2.2, 3.1) * s;
        parts.push(B(x + rr(-0.8, 0.8) * s, y + rr(-0.8, 0.8) * s, (4.4 + i * 1.1) * s, sz, sz, sz * 0.9, rr(0, A.TAU), null,
          { slot: i % 2 ? 'leaf' : 'leaf2', tilt: [rr(-0.25, 0.25), rr(-0.25, 0.25)] }));
      }
    }
    addStatic(parts, y + 0.5 * s, { fade: true, name: 'tree' });
    circ(x, y, 0.75 * s);
  }
  function rock(x, y, s = 1) {
    const parts = [];
    const n = 1 + (rand() * 3) | 0;
    for (let i = 0; i < n; i++) {
      const w = rr(1.2, 2.6) * s, d = rr(1.2, 2.4) * s, h = rr(0.8, 2.0) * s;
      parts.push(B(x + rr(-0.8, 0.8) * s * (i ? 1 : 0), y + rr(-0.6, 0.6) * s * (i ? 1 : 0), -0.25, w, d, h, rr(0, A.TAU), null,
        { slot: 'rock', tilt: [rr(-0.25, 0.25), rr(-0.25, 0.25)] }));
    }
    addStatic(parts, y + 0.8 * s, { name: 'rock' });
    circ(x, y, 1.1 * s);
  }
  function bush(x, y, s = 1) {
    const parts = [];
    for (let i = 0; i < 3; i++) {
      const sz = rr(1, 1.6) * s;
      parts.push(B(x + rr(-0.7, 0.7) * s, y + rr(-0.5, 0.5) * s, -0.1, sz, sz, sz * 0.85, rr(0, A.TAU), null, { slot: i ? 'leaf' : 'leaf2', tilt: [rr(-0.2, 0.2), rr(-0.2, 0.2)] }));
    }
    addStatic(parts, y + 0.6 * s);
  }
  function lamp(x, y) {
    const parts = [
      B(x, y, 0, 1.0, 1.0, 0.5, Math.PI / 4, STONE3),
      B(x, y, 0.5, 0.32, 0.32, 4.6, Math.PI / 4, IRON, { snow: false }),
      B(x, y, 4.6, 1.2, 0.18, 0.18, Math.PI / 4, IRON, { snow: false }),
      B(x, y, 4.75, 0.82, 0.82, 0.9, Math.PI / 4, '#ffd98a', { e: 0.9, snow: false }),
      { mesh: G.pyramid(4, 0.75, 0.55, 0), m: M.chain(M.t(x, y, 5.65 + 0.27), M.rz(0)), c: IRON },
    ];
    addStatic(parts, y + 0.5, { name: 'lamp' });
    circ(x, y, 0.55);
    W.lamps.push({ x, y, z: 5.2 });
    W.lights.push({ x, y, z: 5.2, r: 13, c: '#ffcf7a', f: 1, kind: 'lamp' });
  }
  function fence(x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const n = Math.max(2, Math.round(len / 2.4));
    const parts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      parts.push(B(x1 + dx * t, y1 + dy * t, 0, 0.4, 0.4, 1.7, a + rr(-0.08, 0.08), WOOD2, { tilt: [rr(-0.05, 0.05), rr(-0.05, 0.05)] }));
    }
    parts.push(B((x1 + x2) / 2, (y1 + y2) / 2, 1.05, len, 0.2, 0.26, a, WOOD));
    parts.push(B((x1 + x2) / 2, (y1 + y2) / 2, 0.5, len, 0.2, 0.26, a, WOOD));
    addStatic(parts, Math.max(y1, y2) + 0.3);
    obb((x1 + x2) / 2, (y1 + y2) / 2, len, 0.5, a);
  }
  function crate(x, y, s = 1, yaw = rr(0, A.TAU)) {
    const parts = [B(x, y, 0, 1.6 * s, 1.6 * s, 1.6 * s, yaw, WOOD3)];
    parts.push(B(x, y, 1.6 * s, 1.68 * s, 0.3 * s, 0.12 * s, yaw, WOOD2));
    parts.push(B(x, y, 0.72 * s, 1.68 * s, 1.68 * s, 0.18 * s, yaw, WOOD2));
    addStatic(parts, y + 0.8 * s);
    obb(x, y, 1.6 * s, 1.6 * s, yaw);
  }
  function barrel(x, y) {
    const parts = [
      { mesh: G.frustum(8, 0.7, 0.8, 0.9, rr(0, 1)), m: M.t(x, y, 0.45), c: WOOD },
      { mesh: G.frustum(8, 0.8, 0.7, 0.9, rr(0, 1)), m: M.t(x, y, 1.35), c: WOOD },
      { mesh: G.prism(8, 0.84, 0.14, 0), m: M.t(x, y, 0.9), c: IRON },
    ];
    addStatic(parts, y + 0.7);
    circ(x, y, 0.8);
  }
  function bench(x, y, a) {
    const parts = [
      B(x, y, 0.75, 3.4, 1.0, 0.24, a, WOOD3),
      B(x + Math.cos(a) * 1.3, y + Math.sin(a) * 1.3, 0, 0.3, 0.9, 0.75, a, IRON),
      B(x - Math.cos(a) * 1.3, y - Math.sin(a) * 1.3, 0, 0.3, 0.9, 0.75, a, IRON),
    ];
    addStatic(parts, y + 0.5);
    obb(x, y, 3.4, 1.0, a);
  }
  function pillarRuin(x, y, h, tilt, broken) {
    const parts = [B(x, y, 0, 2.4, 2.4, 0.7, rr(0, 1), STONE3, { slot: null })];
    const yaw = rr(0, A.TAU);
    const m = M.chain(M.t(x, y, 0.7), M.rz(yaw), M.rx(tilt[0]), M.ry(tilt[1]));
    parts.push({ mesh: G.prism(8, 0.85, h, Math.PI / 8), m: M.mul(m, M.t(0, 0, h / 2)), c: STONE2 });
    if (!broken) parts.push({ mesh: G.box(2.2, 2.2, 0.6), m: M.mul(m, M.t(0, 0, h + 0.3)), c: STONE3 });
    addStatic(parts, y + 1.2, { fade: h > 4 });
    circ(x, y, 1.3);
  }
  function crystal(x, y, s, col) {
    const parts = [];
    const n = 3 + (rand() * 3) | 0;
    for (let i = 0; i < n; i++) {
      const h = rr(1.4, 3.6) * s * (i === 0 ? 1.5 : 1);
      const m = M.chain(M.t(x + rr(-1, 1) * s * (i ? 1 : 0), y + rr(-0.8, 0.8) * s * (i ? 1 : 0), -0.2), M.rz(rr(0, A.TAU)), M.rx(rr(-0.45, 0.45) * (i ? 1 : 0.3)), M.ry(rr(-0.45, 0.45) * (i ? 1 : 0.3)));
      parts.push({ mesh: G.shard(6, rr(0.35, 0.6) * s * (i === 0 ? 1.4 : 1), h, h * 0.35), m, c: col, e: 0.45, snow: false });
    }
    addStatic(parts, y + 0.6 * s, { name: 'crystal' });
    circ(x, y, 1.0 * s);
    W.lights.push({ x, y, z: 1.5, r: 9 * s, c: col, f: 0.6, kind: 'crystal' });
  }
  function cliff(x, y, w, d, h, yaw) {
    const parts = [B(x, y, -0.5, w, d, h, yaw, null, { slot: 'rock', tilt: [rr(-0.06, 0.06), rr(-0.06, 0.06)] })];
    if (rand() < 0.6) parts.push(B(x + rr(-1, 1), y + rr(-1, 1), h - 0.8, w * rr(0.4, 0.7), d * rr(0.4, 0.7), rr(1, 2.5), yaw + rr(-0.4, 0.4), null, { slot: 'rock', tilt: [rr(-0.15, 0.15), rr(-0.15, 0.15)] }));
    if (rand() < 0.5) parts.push(B(x + rr(-1.5, 1.5), y + rr(-1.5, 1.5), h - 0.4, w * 0.5, d * 0.5, 0.6, yaw, null, { slot: 'leaf' }));
    addStatic(parts, y + d * 0.4, { fade: true });
    obb(x, y, w, d, yaw);
  }

  // stripes awning made of thin roof slices
  function awning(x, y, z, w, d, yaw, c1, c2) {
    const parts = [];
    const n = 6;
    for (let i = 0; i < n; i++) {
      const off = -w / 2 + (w / n) * (i + 0.5);
      const m = M.chain(M.t(x, y, z), M.rz(yaw), M.t(off, 0, 0), M.rx(-0.38), M.t(0, 0, 0.1));
      parts.push({ mesh: G.box(w / n + 0.02, d, 0.16), m, c: i % 2 ? c1 : c2, snow: true });
    }
    return parts;
  }

  // ---------- map ----------
  function buildGround() {
    // big blocky grass patches
    for (let i = 0; i < 260; i++) {
      const x = rr(-W.BOUND, W.BOUND), y = rr(-W.BOUND, W.BOUND);
      const w = rr(3, 11), h = rr(3, 9);
      decal(quadPts(x, y, w, h, rr(0, Math.PI)), A.pick(['g1', 'g2', 'g3', 'g1', 'g2']), rr(0.92, 1.06));
    }
    // flower specks
    for (let i = 0; i < 160; i++) {
      const x = rr(-80, 80), y = rr(-80, 80);
      if (Math.hypot(x, y) < 18) continue;
      const fc = A.pick(['#ffe36e', '#ff8fb1', '#ffffff', '#b8a6ff', '#ff9e5e']);
      for (let j = 0; j < 4; j++) decal(quadPts(x + rr(-1, 1), y + rr(-1, 1), 0.36, 0.36, rr(0, 1)), 'flower', 1, { fixed: fc });
    }
    // grass blade tufts (tiny wedges as decals)
    for (let i = 0; i < 420; i++) {
      const x = rr(-88, 88), y = rr(-88, 88);
      if (Math.hypot(x, y) < 16) continue;
      for (let j = 0; j < 3; j++) {
        const bx = x + j * 0.32 - 0.3, h = rr(0.5, 0.9);
        decal([bx - 0.12, y, bx + 0.12, y, bx + 0.03, y - h / S * 0.55], 'g2', 0.78);
      }
    }
  }

  function buildPlaza() {
    // outer stone octagon + curb
    decal(polyPts(0, 0, 17.5, 8, Math.PI / 8), 'stone', 0.86);
    decal(polyPts(0, 0, 16.3, 8, Math.PI / 8), 'path', 1.0);
    // radial slab rings
    for (let ring = 0; ring < 4; ring++) {
      const r = 4.6 + ring * 3;
      const n = 10 + ring * 7;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * A.TAU + ring * 0.3;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        decal(quadPts(x, y, (A.TAU * r) / n - 0.35, 2.55, a + Math.PI / 2), 'path', rr(0.86, 1.04));
      }
    }
    decal(polyPts(0, 0, 3.6, 16), 'stone', 0.8);
    // gold inlay ring
    const inlay = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * A.TAU;
      inlay.push(Math.cos(a) * 15.6, Math.sin(a) * 15.6);
    }
    W.inlayRing = 15.6;
    // curb blocks with gaps for 4 paths
    const parts = [];
    for (let i = 0; i < 8; i++) {
      const a0 = Math.PI / 8 + (i / 8) * A.TAU, a1 = a0 + A.TAU / 8;
      const p0 = [Math.cos(a0) * 17.5, Math.sin(a0) * 17.5], p1 = [Math.cos(a1) * 17.5, Math.sin(a1) * 17.5];
      const mid = (a0 + a1) / 2;
      // path gaps at N/E/S/W (mid angles 0, 90, 180, 270)
      const gap = [0, Math.PI / 2, Math.PI, Math.PI * 1.5].some((g) => Math.abs(Math.atan2(Math.sin(mid - g), Math.cos(mid - g))) < 0.2);
      const segs = 3;
      for (let s = 0; s < segs; s++) {
        if (gap && s === 1) continue;
        const t0 = s / segs, t1 = (s + 1) / segs;
        const x = p0[0] + (p1[0] - p0[0]) * (t0 + t1) / 2, y = p0[1] + (p1[1] - p0[1]) * (t0 + t1) / 2;
        const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / segs - 0.25;
        const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
        const part = B(x, y, 0, len, 1.1, 0.75, ang, STONE2, { tilt: [rr(-0.04, 0.04), rr(-0.04, 0.04)] });
        addStatic([part], y + 0.6);
        obb(x, y, len, 1.1, ang);
      }
    }
    void parts;
    // the Fate Spire
    const sp = [
      B(0, 0, 0, 7.2, 7.2, 0.8, 0, STONE3),
      B(0, 0, 0.8, 5.4, 5.4, 0.8, Math.PI / 8, STONE2),
      B(0, 0, 1.6, 3.8, 3.8, 0.6, Math.PI / 4, '#b8b2a4'),
      { mesh: G.frustum(4, 1.75, 1.05, 6.8, Math.PI / 4), m: M.chain(M.t(0, 0, 2.2 + 3.4)), c: '#cfc8b6' },
      { mesh: G.frustum(4, 1.3, 1.6, 0.5, 0), m: M.chain(M.t(0, 0, 9.25)), c: STONE3 },
      { mesh: G.frustum(4, 1.0, 1.0, 0.25, Math.PI / 4), m: M.chain(M.t(0, 0, 4.4)), c: '#e8c76a', e: 0.4 },
      { mesh: G.frustum(4, 0.86, 0.86, 0.25, Math.PI / 4), m: M.chain(M.t(0, 0, 7.6)), c: '#e8c76a', e: 0.4 },
    ];
    // four corner obelisks on the base
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i / 4) * A.TAU;
      sp.push({ mesh: G.shard(4, 0.42, 1.6, 0.6, Math.PI / 4), m: M.t(Math.cos(a) * 3.2, Math.sin(a) * 3.2, 0.8), c: '#d7d0bf' });
    }
    addStatic(sp, 3.6, { fade: true, name: 'spire' });
    circ(0, 0, 3.9);
    W.spots.spire = { x: 0, y: 0, z: 11.6 };
    W.lights.push({ x: 0, y: 0, z: 11, r: 22, c: '#bcd2ff', f: 0.9, kind: 'spire' });
    // benches & lamps around
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i / 4) * A.TAU;
      bench(Math.cos(a) * 11.2, Math.sin(a) * 11.2, a + Math.PI / 2);
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * A.TAU + Math.PI / 4;
      lamp(Math.cos(a) * 19.5, Math.sin(a) * 19.5);
    }
  }

  function pathTo(x0, y0, x1, y1, width = 3.2) {
    const len = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
    const n = Math.floor(len / 2.3);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const px = -Math.sin(a), py = Math.cos(a);
      // two staggered slabs across the path width
      decal(quadPts(x + px * width * 0.25 + rr(-0.2, 0.2), y + py * width * 0.25 + rr(-0.2, 0.2), 2.0, width * 0.48, a + rr(-0.16, 0.16)), 'path', rr(0.84, 1.02));
      decal(quadPts(x - px * width * 0.25 + rr(-0.2, 0.2), y - py * width * 0.25 + rr(-0.2, 0.2), 2.0, width * 0.48, a + rr(-0.16, 0.16)), 'path', rr(0.84, 1.02));
    }
  }

  function stallAlchemist(x, y) {
    const parts = [];
    decal(polyPts(x, y + 1, 9, 7, 0.2, 0.25), 'dirt', 0.95);
    parts.push(B(x, y, 0, 7, 2, 1.5, 0, WOOD));
    parts.push(B(x, y, 1.5, 7.3, 2.3, 0.25, 0, WOOD3));
    parts.push(B(x - 3.3, y - 2.4, 0, 0.45, 0.45, 5.4, 0, WOOD2));
    parts.push(B(x + 3.3, y - 2.4, 0, 0.45, 0.45, 5.4, 0, WOOD2));
    parts.push(B(x, y - 2.6, 0, 7, 0.9, 4.2, 0, WOOD2));
    // shelves with bottles
    const bc = ['#7dffb2', '#ff7ad1', '#7ac8ff', '#ffd36e', '#b98aff'];
    for (let sh = 0; sh < 2; sh++) {
      parts.push(B(x, y - 2.0, 1.8 + sh * 1.3, 6.6, 0.6, 0.15, 0, WOOD3));
      for (let i = 0; i < 7; i++) {
        const c = bc[(i + sh * 2) % bc.length];
        parts.push({ mesh: G.prism(6, 0.22, 0.55, 0), m: M.t(x - 2.8 + i * 0.95, y - 2.0, 1.95 + sh * 1.3 + 0.27), c, e: 0.55 });
        parts.push({ mesh: G.prism(6, 0.09, 0.2, 0), m: M.t(x - 2.8 + i * 0.95, y - 2.0, 2.33 + sh * 1.3), c: WOOD2 });
      }
    }
    parts.push(...awning(x, y - 1.2, 5.2, 7.8, 3.2, 0, '#5e3d8a', '#e9dfc8'));
    addStatic(parts, y + 1.1, { fade: true, name: 'alchemist' });
    obb(x, y - 1, 7.4, 3.6, 0);
    // cauldron (animated contents drawn as prop)
    const cx = x + 4.8, cy = y + 1.4;
    const cp = [
      { mesh: G.frustum(8, 1.0, 1.35, 1.3, 0), m: M.t(cx, cy, 0.85), c: '#2b2c33' },
      { mesh: G.prism(8, 1.42, 0.2, 0), m: M.t(cx, cy, 1.5), c: '#3a3b44' },
      B(cx - 0.9, cy, 0, 0.3, 0.3, 0.3, 0, '#2b2c33'),
      B(cx + 0.9, cy, 0, 0.3, 0.3, 0.3, 0, '#2b2c33'),
    ];
    addStatic(cp, cy + 1.2);
    circ(cx, cy, 1.4);
    W.props.push({ kind: 'cauldron', x: cx, y: cy, z: 1.62, c: '#6dff9e' });
    W.lights.push({ x: cx, y: cy, z: 2, r: 8, c: '#6dff9e', f: 0.8, kind: 'cauldron' });
    // sign
    addStatic([B(x - 4.6, y + 1.8, 0, 0.25, 0.25, 2.4, 0, WOOD2), B(x - 4.6, y + 1.9, 1.6, 1.7, 0.18, 1.0, 0, WOOD3)], y + 1.9);
    crate(x - 5.4, y - 1.6, 0.8, 0.3);
    barrel(x + 5.6, y - 1.8);
  }

  function stallSmith(x, y) {
    const parts = [];
    decal(polyPts(x, y + 1, 9, 7, 0.6, 0.25), 'dirt', 0.9);
    // forge
    parts.push(B(x - 1.5, y - 2.2, 0, 4, 2.6, 2.6, 0, '#6d6862'));
    parts.push(B(x - 1.5, y - 2.2, 2.6, 4.4, 3.0, 0.4, 0, '#5a5650'));
    parts.push(B(x - 1.5, y - 0.92, 0.6, 2.0, 0.06, 1.2, 0, '#ff8a3a', { e: 1, snow: false }));
    parts.push(B(x - 2.6, y - 2.6, 3.0, 1.3, 1.3, 4.2, 0, '#5a5650'));
    // counter + glove display
    parts.push(B(x + 2.8, y, 0, 3.6, 1.8, 1.4, 0, WOOD));
    parts.push(B(x + 2.8, y, 1.4, 3.9, 2.0, 0.2, 0, WOOD3));
    const gc = ['#c9a36b', '#5ad0ff', '#ff6a3d'];
    for (let i = 0; i < 3; i++) {
      parts.push(B(x + 1.7 + i * 1.1, y - 0.1, 1.6, 0.6, 0.6, 0.6, 0.3, gc[i], { e: 0.1 }));
      parts.push(B(x + 1.7 + i * 1.1, y - 0.1, 2.2, 0.66, 0.66, 0.14, 0.3, '#2a2a30'));
    }
    parts.push(...awning(x + 2.8, y - 1.2, 4.6, 4.6, 3.0, 0, '#a8462e', '#e9dfc8'));
    parts.push(B(x + 0.8, y - 2.4, 0, 0.4, 0.4, 4.8, 0, WOOD2));
    parts.push(B(x + 4.9, y - 2.4, 0, 0.4, 0.4, 4.8, 0, WOOD2));
    addStatic(parts, y + 0.9, { fade: true, name: 'smith' });
    obb(x - 1.5, y - 2.2, 4.4, 3.0, 0);
    obb(x + 2.8, y - 0.6, 4, 3, 0);
    // anvil
    const ax = x - 1.2, ay = y + 2.4;
    addStatic([
      B(ax, ay, 0, 1.1, 0.9, 0.9, 0.2, '#5a4a3a'),
      B(ax, ay, 0.9, 0.7, 0.5, 0.4, 0.2, IRON),
      B(ax, ay, 1.3, 1.8, 0.8, 0.45, 0.2, '#5b606b'),
      { mesh: G.wedge(0.8, 0.8, 0.45), m: M.chain(M.t(ax + Math.cos(0.2) * 1.3, ay + Math.sin(0.2) * 1.3, 1.52), M.rz(0.2 - Math.PI / 2)), c: '#5b606b' },
    ], ay + 0.5);
    circ(ax, ay, 1.0);
    W.props.push({ kind: 'forge', x: x - 1.5, y: y - 0.9, z: 1.2 });
    W.lights.push({ x: x - 1.5, y: y - 0.5, z: 1.2, r: 11, c: '#ff8a3a', f: 1, kind: 'forge' });
    barrel(x - 4.5, y + 0.4);
    crate(x + 5.4, y + 2.2, 0.75, 0.2);
  }

  function stallMerchant(x, y) {
    decal(polyPts(x, y, 8, 7, 1.0, 0.3), 'dirt', 0.92);
    const parts = [];
    // cart
    parts.push(B(x, y - 0.4, 1.1, 5.4, 2.6, 0.9, -0.12, WOOD));
    parts.push(B(x, y - 0.4, 2.0, 5.6, 2.8, 0.18, -0.12, WOOD3));
    for (const sx of [-1.7, 1.7]) {
      for (const sy of [-1.45, 1.45]) {
        const wx = x + sx * Math.cos(-0.12) - sy * Math.sin(-0.12), wy = y - 0.4 + sx * Math.sin(-0.12) + sy * Math.cos(-0.12);
        parts.push({ mesh: G.prism(10, 0.85, 0.3, 0), m: M.chain(M.t(wx, wy, 0.85), M.rz(-0.12), M.rx(Math.PI / 2)), c: WOOD2 });
      }
    }
    // goods on cart
    parts.push(B(x - 1.6, y - 0.6, 2.2, 1.2, 1.2, 1.0, 0.2, '#c79a5a'));
    parts.push(B(x - 0.2, y - 0.3, 2.2, 1.0, 1.0, 0.8, -0.4, '#7a5ab0'));
    parts.push(B(x + 1.4, y - 0.7, 2.2, 1.3, 1.1, 1.2, 0.1, '#3f7f6e'));
    parts.push(B(x + 0.4, y - 0.8, 3.0, 0.8, 0.8, 0.6, 0.6, '#e2b84a', { e: 0.25 }));
    // umbrella
    parts.push(B(x + 2.6, y + 0.9, 0, 0.18, 0.18, 5.2, 0, WOOD2));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * A.TAU;
      parts.push({ mesh: G.box(1.6, 1.25, 0.12), m: M.chain(M.t(x + 2.6, y + 0.9, 5.0), M.rz(a), M.t(1.05, 0, 0), M.ry(0.38)), c: i % 2 ? '#e3d4b0' : '#2f6f8f' });
    }
    addStatic(parts, y + 1.2, { fade: true, name: 'merchant' });
    obb(x, y - 0.4, 5.6, 3, -0.12);
    crate(x - 3.8, y + 1.4, 0.8, 0.5);
    crate(x - 4.4, y - 0.4, 0.7, -0.2);
    barrel(x + 4.4, y - 1.6);
  }

  function stallStargazer(x, y) {
    const parts = [];
    parts.push({ mesh: G.frustum(10, 7.2, 6.4, 1.0, 0), m: M.t(x, y, 0.5), c: STONE3 });
    parts.push({ mesh: G.frustum(10, 6.4, 6.1, 0.2, 0), m: M.t(x, y, 1.1), c: '#3b3f63' });
    // star chart inlay: little gold blocks
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * A.TAU;
      parts.push(B(x + Math.cos(a) * 5.2, y + Math.sin(a) * 5.2, 1.2, 0.4, 0.4, 0.06, a, '#e8c76a', { e: 0.5 }));
    }
    addStatic(parts, y - 2, { name: 'starbase', floor: true });
    W.floors.push({ x, y, r: 6.5, h: 1.2 });
    // telescope
    const tp = [];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * A.TAU + 0.4;
      tp.push({ mesh: G.box(0.2, 0.2, 2.8), m: M.chain(M.t(x + 1.6 + Math.cos(a) * 0.8, y - 1.4 + Math.sin(a) * 0.8, 1.2), M.rz(a), M.ry(0.3), M.t(0, 0, 1.4)), c: WOOD2 });
    }
    const tm = M.chain(M.t(x + 1.6, y - 1.4, 3.8), M.rz(-0.8), M.rx(-0.85));
    tp.push({ mesh: G.prism(8, 0.5, 4.4, 0), m: tm, c: '#b98d3e' });
    tp.push({ mesh: G.prism(8, 0.62, 0.5, 0), m: M.mul(tm, M.t(0, 0, 2.0)), c: '#7a5a2a' });
    tp.push({ mesh: G.prism(8, 0.32, 1.2, 0), m: M.mul(tm, M.t(0, 0, -2.6)), c: '#7a5a2a' });
    addStatic(tp, y - 0.6, { fade: true, name: 'telescope' });
    circ(x + 1.6, y - 1.4, 1.2);
    // orrery prop
    W.props.push({ kind: 'orrery', x: x - 2.4, y: y - 2.2, z: 1.2 });
    addStatic([{ mesh: G.frustum(6, 0.6, 0.4, 2.2, 0), m: M.t(x - 2.4, y - 2.2, 2.3), c: '#5b606b' }], y - 2.0);
    circ(x - 2.4, y - 2.2, 0.8);
  }

  function stallArchive(x, y) {
    decal(polyPts(x, y, 9.5, 10, 0.1), 'stone', 0.9);
    decal(polyPts(x, y, 8.5, 10, 0.1), 'path', 0.96);
    const parts = [];
    const pillars = [[-4.5, -3.2], [4.5, -3.2], [-4.5, 3.2], [4.5, 3.2]];
    for (const [px, py] of pillars) {
      parts.push(B(x + px, y + py, 0, 1.3, 1.3, 0.5, 0, STONE3));
      parts.push({ mesh: G.prism(8, 0.5, 5.4, Math.PI / 8), m: M.t(x + px, y + py, 0.5 + 2.7), c: '#d7d0bf' });
    }
    parts.push(B(x, y, 5.9, 11, 8.2, 0.6, 0, STONE2));
    parts.push({ mesh: G.pyramid(4, 7.6, 3.4, Math.PI / 4), m: M.chain(M.t(x, y, 6.5 + 1.7), M.s(1, 0.76, 1)), c: '#4a5a8a' });
    // shelves at back
    for (let i = 0; i < 3; i++) {
      const sx = x - 3.2 + i * 3.2;
      parts.push(B(sx, y - 2.6, 0, 2.6, 0.9, 3.4, 0, WOOD2));
      for (let r = 0; r < 3; r++) {
        for (let b = 0; b < 5; b++) {
          parts.push(B(sx - 1.0 + b * 0.5, y - 2.1, 0.35 + r * 1.05, 0.36, 0.1, 0.8, 0, A.pick(['#7a2f2f', '#2f4a7a', '#3f6a3f', '#7a6a2f', '#5a2f6a'])));
        }
      }
    }
    // lectern
    parts.push(B(x, y + 0.6, 0, 0.6, 0.6, 1.4, 0, WOOD2));
    parts.push({ mesh: G.wedge(1.4, 1.1, 0.4), m: M.chain(M.t(x, y + 0.6, 1.6), M.rz(Math.PI)), c: WOOD3 });
    addStatic(parts, y + 3.6, { fade: true, name: 'archive' });
    obb(x, y - 2.6, 9.6, 1.2, 0);
    for (const [px, py] of pillars) circ(x + px, y + py, 0.8);
    circ(x, y + 0.6, 0.6);
    W.lights.push({ x, y, z: 4, r: 10, c: '#9fc0ff', f: 0.5, kind: 'archive' });
  }

  function pond(x, y) {
    const pts = [];
    const n = 18;
    const radii = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * A.TAU;
      const r = 10 + Math.sin(a * 3 + 1) * 1.6 + Math.cos(a * 2) * 1.2;
      radii.push(r);
      pts.push(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r);
    }
    const shore = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * A.TAU;
      shore.push(x + Math.cos(a) * (radii[i] + 1.8) * 1.2, y + Math.sin(a) * (radii[i] + 1.6));
    }
    decal(shore, 'dirt', 0.85);
    // shore stones
    for (let i = 0; i < n; i += 2) {
      const a = (i / n) * A.TAU;
      decal(quadPts(x + Math.cos(a) * (radii[i] + 1.0) * 1.2, y + Math.sin(a) * (radii[i] + 1), 1.6, 1.1, a), 'stone', 0.9);
    }
    const p = new Path2D();
    for (let i = 0; i < pts.length; i += 2) { if (i === 0) p.moveTo(pts[i], pts[i + 1] * S); else p.lineTo(pts[i], pts[i + 1] * S); }
    p.closePath();
    W.ponds.push({ x, y, p, rx: 12, ry: 10, pts });
    // collisions: ring of circles approximating the water
    circ(x, y, 8.5);
    for (let i = 0; i < n; i += 2) {
      const a = (i / n) * A.TAU;
      circ(x + Math.cos(a) * radii[i] * 0.85, y + Math.sin(a) * radii[i] * 0.72, 3.4);
    }
    // reeds & lily pads
    for (let i = 0; i < 9; i++) {
      const a = rr(0, A.TAU);
      const rx = x + Math.cos(a) * rr(9, 11.5) * 1.2, ry = y + Math.sin(a) * rr(9, 11);
      const rp = [];
      for (let j = 0; j < 4; j++) rp.push(B(rx + rr(-0.5, 0.5), ry + rr(-0.5, 0.5), -0.2, 0.16, 0.16, rr(1.4, 2.6), rr(0, 3), '#5f8a3a', { tilt: [rr(-0.2, 0.2), rr(-0.2, 0.2)] }));
      addStatic(rp, ry + 0.3);
    }
    W.lily = [];
    for (let i = 0; i < 8; i++) {
      const a = rr(0, A.TAU), r = rr(2, 7);
      W.lily.push({ x: x + Math.cos(a) * r * 1.2, y: y + Math.sin(a) * r, r: rr(0.6, 1.0), a: rr(0, 6), flower: rand() < 0.4 });
    }
    // little wooden dock
    const dp = [];
    for (let i = 0; i < 5; i++) dp.push(B(x + 9.4 + i * 1.1 - 4, y - 8.6, 0.05, 1.0, 2.6, 0.22, 0.05 + rr(-0.03, 0.03), WOOD3));
    addStatic(dp, y - 7.6, { floor: true });
  }

  W.build = () => {
    buildGround();
    // paths from plaza to NPCs and outwards
    pathTo(0, -17, 0, -27, 3.6);
    pathTo(0, 17, 0, 60, 3.2);
    pathTo(-17, 0, -26, -10, 3.2);
    pathTo(17, 0, 26, -10, 3.2);
    pathTo(-12, 12, -21, 20, 3.0);
    pathTo(12, 12, 20, 21, 3.0);
    pathTo(-17, 0, -70, 4, 3.0);
    pathTo(17, 0, 72, -4, 3.0);
    pathTo(0, -42, 0, -70, 3.0);
    buildPlaza();
    W.npcSpots = {
      mirela: { x: -27, y: -12.2 },
      bram: { x: 27.5, y: -12.4 },
      pip: { x: -21, y: 24.5 },
      oren: { x: 23, y: 25.5 },
      lyra: { x: 0, y: -31.5 },
    };
    stallAlchemist(-28, -16);
    stallSmith(28, -16);
    stallMerchant(-25, 23);
    stallStargazer(26, 25);
    stallArchive(0, -36);
    // fences around the smith & alchemist yards
    fence(-34, -21, -34, -10);
    fence(34, -21, 34, -10);
    fence(-35, 18, -31, 28);
    pond(-52, 44);
    // ruins in the east
    const ruins = [[56, -10, 6, [0, 0], false], [62, -4, 3, [0.25, 0.1], true], [58, 4, 7, [0, 0], false], [66, 8, 5, [-0.18, 0.2], true], [50, 2, 2.4, [0, 0], true]];
    ruins.forEach(([x, y, h, t, b]) => pillarRuin(x, y, h, t, b));
    // fallen column + lintel
    addStatic([{ mesh: G.prism(8, 0.85, 7, Math.PI / 8), m: M.chain(M.t(61, 14, 0.8), M.rz(0.5), M.ry(Math.PI / 2)), c: STONE2 }], 15);
    obb(61, 14, 7, 1.8, 0.5);
    addStatic([B(57, -3, 7.2, 7.6, 1.6, 1.0, 1.2, STONE3)], -1);
    // crystal grove (north-east)
    const crystCols = ['#8fe8ff', '#c9a2ff', '#ff9ed8', '#8fffd0'];
    [[50, -48, 1.4], [56, -42, 1.0], [44, -40, 0.9], [60, -52, 1.2], [48, -58, 0.8], [40, -50, 0.7], [64, -40, 0.8]].forEach(([x, y, s], i) => crystal(x, y, s, crystCols[i % 4]));
    decal(polyPts(52, -48, 14, 9, 0.3, 0.3), 'g2', 0.8);
    // stone circle in the west
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * A.TAU;
      const x = -62 + Math.cos(a) * 8, y = -36 + Math.sin(a) * 8;
      addStatic([B(x, y, 0, 1.6, 1.0, rr(3, 4.6), a + Math.PI / 2, null, { slot: 'rock', tilt: [rr(-0.1, 0.1), rr(-0.1, 0.1)] })], y + 0.6, { fade: true });
      obb(x, y, 1.6, 1.0, a + Math.PI / 2);
    }
    decal(polyPts(-62, -36, 4, 8, 0), 'stone', 0.8);
    W.spots.stoneCircle = { x: -62, y: -36 };
    // scatter crates/barrels near stalls
    crate(-14, 28, 0.9); barrel(-12.2, 29.5); crate(37, 30, 1.0); barrel(14, -27);
    // boundary cliffs
    const B0 = W.BOUND;
    for (let side = 0; side < 4; side++) {
      for (let p = -B0; p <= B0; p += rr(5, 8)) {
        const h = rr(6, 13), w = rr(6, 10), d = rr(5, 8);
        let x, y;
        if (side === 0) { x = p; y = -B0 - 2 + rr(-1.5, 1.5); }
        else if (side === 1) { x = p; y = B0 + 2 + rr(-1.5, 1.5); }
        else if (side === 2) { x = -B0 - 2 + rr(-1.5, 1.5); y = p; }
        else { x = B0 + 2 + rr(-1.5, 1.5); y = p; }
        cliff(x, y, w, d, side === 1 ? h * 0.55 : h, rr(-0.35, 0.35));
      }
    }
    // forest
    const blocked = (x, y, r) => {
      if (Math.hypot(x, y) < 24) return true;
      for (const c of W.colliders) {
        if (c.t === 'c' && Math.hypot(x - c.x, y - c.y) < c.r + r) return true;
        if (c.t === 'b' && Math.hypot(x - c.x, y - c.y) < Math.max(c.hw, c.hh) + r) return true;
      }
      // keep paths clear
      if (Math.abs(x) < 4 && (y > 15 || y < -15)) return true;
      if (Math.abs(y) < 6 && Math.abs(x) > 15) return true;
      return false;
    };
    let placed = 0;
    for (let i = 0; i < 1400 && placed < 175; i++) {
      const x = rr(-86, 86), y = rr(-86, 86);
      const d = Math.hypot(x, y);
      const edge = Math.max(Math.abs(x), Math.abs(y)) > 70;
      const prob = edge ? 0.9 : d > 40 ? 0.45 : 0.12;
      if (rand() > prob) continue;
      if (blocked(x, y, 3)) continue;
      const kind = rand() < 0.5 ? 0 : rand() < 0.6 ? 1 : 2;
      tree(x, y, rr(0.85, 1.3), kind);
      placed++;
    }
    for (let i = 0; i < 70; i++) {
      const x = rr(-84, 84), y = rr(-84, 84);
      if (blocked(x, y, 2)) continue;
      if (rand() < 0.55) rock(x, y, rr(0.7, 1.5)); else bush(x, y, rr(0.8, 1.3));
    }
    // extra lamps along main paths
    [[-3.5, 34], [3.5, 48], [-40, 7.5], [40, -7.5], [-3.5, -52], [60, -6.5]].forEach(([x, y]) => lamp(x, y));
    W.statics.sort((a, b) => a.key - b.key);
  };

  // ---------- collision ----------
  W.collide = (x, y, r) => {
    for (let iter = 0; iter < 2; iter++) {
      for (const c of W.colliders) {
        if (c.t === 'c') {
          const dx = x - c.x, dy = y - c.y, d = Math.hypot(dx, dy), m = c.r + r;
          if (d < m && d > 1e-6) { x = c.x + (dx / d) * m; y = c.y + (dy / d) * m; }
        } else {
          const dx = x - c.x, dy = y - c.y;
          if (Math.abs(dx) > c.hw + c.hh + r || Math.abs(dy) > c.hw + c.hh + r) continue;
          const lx = dx * c.c + dy * c.s, ly = -dx * c.s + dy * c.c;
          const qx = A.clamp(lx, -c.hw, c.hw), qy = A.clamp(ly, -c.hh, c.hh);
          let ex = lx - qx, ey = ly - qy, d = Math.hypot(ex, ey);
          let nlx = lx, nly = ly;
          if (d < 1e-6) {
            // inside: push out along shallowest axis
            const px = c.hw - Math.abs(lx), py = c.hh - Math.abs(ly);
            if (px < py) nlx = Math.sign(lx || 1) * (c.hw + r); else nly = Math.sign(ly || 1) * (c.hh + r);
          } else if (d < r) {
            nlx = qx + (ex / d) * r; nly = qy + (ey / d) * r;
          } else continue;
          x = c.x + nlx * c.c - nly * c.s;
          y = c.y + nlx * c.s + nly * c.c;
        }
      }
    }
    const b = W.BOUND - 1;
    return [A.clamp(x, -b, b), A.clamp(y, -b, b)];
  };
  W.floorAt = (x, y) => {
    let h = 0;
    for (const f of W.floors) if (Math.hypot(x - f.x, y - f.y) < f.r && f.h > h) h = f.h;
    return h;
  };
  W.free = (x, y, r) => {
    const [nx, ny] = W.collide(x, y, r);
    return Math.hypot(nx - x, ny - y) < 0.01;
  };

  // ---------- drawing ----------
  W.drawGround = (ctx, v, t, fx) => {
    W.drawGroundFlat(ctx, v, fx);
    W.drawGroundLive(ctx, t, fx);
  };
  // the still part of the ground: patches, paths and the plaza inlay (cached in tiles)
  W.drawGroundFlat = (ctx, v, fx) => {
    const tab = W.tab;
    ctx.lineWidth = 0;
    for (const d of W.decals) {
      const bb = d.bb;
      if (bb[2] < v.x0 || bb[0] > v.x1 || bb[3] < v.y0 || bb[1] > v.y1) continue;
      if (d.fixed) {
        ctx.fillStyle = d.fixed;
        if (fx.cosmic > 0.5) ctx.globalAlpha = 0.5;
      } else {
        ctx.fillStyle = tab[d.slot][d.ki];
        if (fx.groundAlpha < 1) ctx.globalAlpha = fx.groundAlpha;
      }
      ctx.fill(d.p);
      ctx.globalAlpha = 1;
    }
    // plaza inlay ring (gold) + rune marks
    ctx.save();
    ctx.scale(1, S);
    ctx.strokeStyle = 'rgba(232,199,106,0.75)';
    ctx.lineWidth = 0.22;
    ctx.beginPath(); ctx.arc(0, 0, W.inlayRing, 0, A.TAU); ctx.stroke();
    ctx.lineWidth = 0.1;
    ctx.beginPath(); ctx.arc(0, 0, W.inlayRing - 0.6, 0, A.TAU); ctx.stroke();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * A.TAU;
      ctx.save();
      ctx.rotate(a);
      ctx.translate(W.inlayRing - 0.3, 0);
      ctx.beginPath();
      ctx.moveTo(-0.2, -0.25); ctx.lineTo(0.2, 0); ctx.lineTo(-0.2, 0.25);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };
  // the moving part: ponds with glints, ripples and drifting lily pads
  W.drawGroundLive = (ctx, t, fx) => {
    for (const pd of W.ponds) {
      ctx.save();
      ctx.fillStyle = A.rgb(A.mul(W.pal.water, 0.78));
      ctx.fill(pd.p);
      ctx.clip(pd.p);
      // depth gradient
      const g = ctx.createRadialGradient(pd.x, pd.y * S, 1, pd.x, pd.y * S, 14);
      g.addColorStop(0, A.rgb(A.mul(W.pal.water, 0.55), 0.9));
      g.addColorStop(1, A.rgb(A.mul(W.pal.water, 1.1), 0.0));
      ctx.fillStyle = g;
      ctx.fillRect(pd.x - 16, pd.y * S - 14, 32, 28);
      // moving glints
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 0.14;
      for (let i = 0; i < 14; i++) {
        const gx = pd.x - 12 + ((i * 7.3 + t * 0.6) % 24);
        const gy = (pd.y - 8 + ((i * 5.1) % 16)) * S;
        const l = 0.6 + (i % 3) * 0.5;
        ctx.globalAlpha = 0.3 + 0.3 * Math.sin(t * 2 + i);
        ctx.beginPath(); ctx.moveTo(gx - l, gy); ctx.lineTo(gx + l, gy); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // rain ripples
      if (fx.rain > 0.1) {
        ctx.strokeStyle = 'rgba(220,235,255,0.5)';
        ctx.lineWidth = 0.08;
        for (let i = 0; i < 18; i++) {
          const ph = (t * 0.9 + i * 0.37) % 1;
          const rx = pd.x + (A.hash(i + Math.floor(t * 0.9 + i * 0.37)) - 0.5) * 22;
          const ry = pd.y + (A.hash(i * 3.1 + Math.floor(t * 0.9 + i * 0.37)) - 0.5) * 16;
          ctx.globalAlpha = (1 - ph) * fx.rain;
          ctx.beginPath(); ctx.ellipse(rx, ry * S, ph * 1.4, ph * 1.4 * S, 0, 0, A.TAU); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      // lily pads
      for (const l of W.lily) {
        ctx.save();
        ctx.translate(l.x, l.y * S);
        ctx.scale(1, S);
        ctx.rotate(l.a + Math.sin(t * 0.4 + l.a) * 0.1);
        ctx.fillStyle = A.rgb(A.mul(W.pal.leaf2, 0.95));
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, l.r, 0.35, A.TAU - 0.1); ctx.closePath(); ctx.fill();
        if (l.flower) { ctx.fillStyle = '#ffd1e6'; ctx.fillRect(-0.18, -0.18, 0.36, 0.36); ctx.fillStyle = '#fff2a8'; ctx.fillRect(-0.08, -0.08, 0.16, 0.16); }
        ctx.restore();
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 0.12;
      ctx.stroke(pd.p);
    }
  };

  // ---------- caches ----------
  // ground tiles: background colour + patches + inlay, rendered once per zoom/palette
  // (in the cosmic void the patches are see-through over the starfield: the tiles are then transparent
  // and hold just the patches at their see-through strength)
  let tileFx = null;
  const groundTiles = new R.Tiles((g, x0, y0, x1, y1) => {
    if (!(tileFx.cosmic > 0)) {
      g.fillStyle = A.rgb(A.mul(W.pal.ground, 0.92));
      g.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
    W.drawGroundFlat(g, { x0, y0, x1, y1 }, tileFx);
  });
  // palette signature: the exact colour strings the world draws with, so a palette step that
  // changes nothing visible doesn't throw the caches away
  W.palSig = '';
  let palSeen = '', palStable = 0, zdSeen = 0, zdStable = 0;
  // called once a frame before drawing; decides whether cached layers may be used this frame
  W.cacheTick = (zd) => {
    if (W.palSig !== palSeen) { palSeen = W.palSig; palStable = 0; } else palStable++;
    if (zd !== zdSeen) { zdSeen = zd; zdStable = 0; } else zdStable++;
    // while a palette or zoom is still sliding, draw directly (exactly as before); cache once it settles
    W.cacheOK = palStable >= 8 && zdStable >= 2 && !W.noCache;
    W.zoomOK = zdStable >= 2 && !W.noCache;
    sprFrame++;
  };
  W.cacheOK = false;
  // draws the ground through the tile cache; returns false if the caller must draw it directly
  W.drawGroundTiles = (ctx, cw, ch, fx) => {
    if (!W.cacheOK) return false;
    const zd = R.cam.zoom * R.dpr;
    tileFx = { cosmic: fx.cosmic, groundAlpha: fx.groundAlpha };
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    return groundTiles.draw(ctx, zd, zd + '|' + W.palSig + '|' + fx.cosmic + '|' + fx.groundAlpha, cw, ch, R.devTX(), R.devTY());
  };

  // building sprites: each static object rendered once into its own canvas at the current zoom
  const sprites = new Map();
  let sprFrame = 0, sprPx = 0;
  const sprBudget = () => Math.max(4e6, R.W * R.H * R.dpr * R.dpr * 2.5);
  const dropSprite = (o, sp) => { sprPx -= sp.c.width * sp.c.height; sp.c.width = sp.c.height = 0; sprites.delete(o); };
  W.drawStaticCached = (ctx, o, alpha, lw) => {
    if (!W.cacheOK || alpha < 1) return false;
    const zd = R.cam.zoom * R.dpr;
    let sp = sprites.get(o);
    if (!sp || sp.zd !== zd || sp.pal !== W.palSig) {
      const pad = R.dpr * 0.5 + 2;
      const bb = o.bb;
      const u0 = Math.floor(bb[0] * zd - pad), v0 = Math.floor(bb[1] * zd - pad);
      const w = Math.ceil(bb[2] * zd + pad) - u0, h = Math.ceil(bb[3] * zd + pad) - v0;
      if (w * h > 4e6) return false;
      if (!sp) { sp = { c: document.createElement('canvas') }; sprites.set(o, sp); sp.c.width = sp.c.height = 0; }
      sprPx -= sp.c.width * sp.c.height;
      if (sp.c.width !== w || sp.c.height !== h) { sp.c.width = w; sp.c.height = h; }
      sprPx += w * h;
      const g = sp.c.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, w, h);
      g.setTransform(zd, 0, 0, zd, -u0, -v0);
      g.lineJoin = 'round';
      g.lineWidth = lw;
      W.drawStatic(g, o, 1);
      sp.u0 = u0; sp.v0 = v0; sp.zd = zd; sp.pal = W.palSig;
      if (sprPx > sprBudget()) {
        // evict the longest-unused sprites
        const list = [...sprites].filter(([k]) => k !== o).sort((a, b) => a[1].used - b[1].used);
        for (const [k, s2] of list) { if (sprPx <= sprBudget() * 0.75) break; dropSprite(k, s2); }
      }
    }
    sp.used = sprFrame;
    const m = ctx.getTransform();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(sp.c, sp.u0 + R.devTX(), sp.v0 + R.devTY());
    ctx.setTransform(m);
    return true;
  };

  // draws static object faces
  W.drawStatic = (ctx, o, alpha) => {
    const tab = W.tab, stab = W.stab, snowTab = W.snowTab, snow = W.snow;
    if (alpha < 1) ctx.globalAlpha = alpha;
    for (const f of o.faces) {
      let fs, ss;
      if (f.slot) { fs = tab[f.slot][f.ki]; ss = stab[f.slot][f.ki]; }
      else { fs = f.fs; ss = f.ss; }
      if (snowTab && f.snow) {
        if (f._sq !== W.snowQ) {
          const sc = snowTab[f.ki];
          const base = f.slot ? A.mul(W.pal[f.slot], R.kValue(f.ki)) : A.mul(f.col, R.kValue(f.ki));
          const m = A.mix(base, sc, snow * 0.85);
          f._sq = W.snowQ; f._sfs = A.rgb(m); f._sss = A.rgb(A.mul(m, 0.8));
        }
        fs = f._sfs; ss = f._sss;
      }
      ctx.fillStyle = fs;
      ctx.fill(f.p);
      ctx.strokeStyle = ss;
      ctx.stroke(f.p);
    }
    if (alpha < 1) ctx.globalAlpha = 1;
  };
})();
