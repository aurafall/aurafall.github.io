'use strict';
/* Aurafall — the world engine: blocky geometry, layered ground, sun shadows, collisions, palettes,
   water and the cached scene draw. What stands where is in map.js. */
(function () {
  const A = window.A, R = A.R, M = R.M, G = R.G;
  const W = (A.World = {});
  const S = R.S;

  W.BOUND = 130;
  W.statics = [];
  W.decals = [];
  W.colliders = [];
  W.lights = [];
  W.props = []; // animated decorations (dynamic draw)
  W.spots = {};
  W.floorStatics = []; // low platforms drawn with the ground
  W.floors = []; // walkable raised areas {x,y,r,h} or {x0,y0,x1,y1,h}
  W.water = { river: [], lake: null, lily: [] };

  // ---------- palette slots ----------
  W.SLOTS = ['ground', 'g1', 'g2', 'g3', 'dirt', 'leaf', 'leaf2', 'stone', 'path', 'water', 'rock', 'flower',
    'pine', 'pine2', 'blossom', 'blossom2', 'gold', 'gold2', 'lav', 'lav2', 'wheat', 'sandy', 'moss', 'glade'];
  // only the shades the map really uses are mixed when the palette changes
  const used = {};
  W.SLOTS.forEach((sl) => (used[sl] = new Set()));
  W.tab = {}; // slot -> [K_STEPS] fill strings
  W.stab = {}; // slot -> stroke strings
  W.snowTab = null;
  W.setPalette = (pal, snow, key) => {
    W.pal = pal;
    W.palKey = key || 0;
    for (const s of W.SLOTS) {
      const c = pal[s];
      const arr = new Array(R.K_STEPS), sarr = new Array(R.K_STEPS);
      for (const i of used[s]) {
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
  // the sun is fixed (it's the same light that shades every block), so shadows are part of the ground
  const sunX = -R.L[0] / R.L[2], sunY = -R.L[1] / R.L[2];
  const SHADOW = 'rgba(14,20,46,0.24)', L_SHADOW = 20;
  const hull = (pts) => {
    pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    lo.pop(); up.pop();
    return lo.concat(up);
  };
  const castShadow = (parts) => {
    for (const p of parts) {
      if (p.sh === false) continue;
      const q = [];
      for (const v of p.mesh.v) { const w = M.ap(p.m, v), z = Math.max(0, w[2]); q.push([w[0] + sunX * z, w[1] + sunY * z]); }
      const h = hull(q), flat = [];
      if (h.length < 3) continue;
      for (const v of h) flat.push(v[0], v[1]);
      decal(L_SHADOW, flat, null, 1, SHADOW);
    }
  };
  const addStatic = (parts, key, opt = {}) => {
    const baked = R.bake(parts);
    for (const f of baked.faces) if (f.slot) used[f.slot].add(f.ki);
    const o = { key, bb: baked.bb, faces: baked.faces, fade: !!opt.fade, ztop: baked.ztop, name: opt.name };
    if (opt.shadow !== false) castShadow(parts);
    if (opt.floor) W.floorStatics.push(o); else W.statics.push(o);
    return o;
  };
  const obb = (x, y, w, d, a = 0) => { W.colliders.push({ t: 'b', x, y, hw: w / 2, hh: d / 2, a, c: Math.cos(a), s: Math.sin(a) }); };
  const circ = (x, y, r) => { W.colliders.push({ t: 'c', x, y, r }); };

  // Flat shapes on the ground, in layers. Shapes of one colour that lie near each other share one
  // path, so thousands of stones, petals and shadows cost a few dozen fills.
  const CHUNK = 23, batch = new Map();
  function decal(layer, pts, slot, k = 1, fixed = null) {
    let area = 0, cx = 0, cy = 0;
    const n = pts.length / 2;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      area += pts[i * 2] * pts[j * 2 + 1] - pts[j * 2] * pts[i * 2 + 1];
      cx += pts[i * 2] / n; cy += pts[i * 2 + 1] / n;
    }
    const ki = fixed ? 0 : R.kIndex(k);
    if (!fixed) used[slot].add(ki);
    const key = layer + '|' + (fixed || slot + ki) + '|' + Math.floor(cx / CHUNK) + '|' + Math.floor(cy / CHUNK);
    let d = batch.get(key);
    if (!d) { d = { layer, p: new Path2D(), slot, ki, fixed, bb: [1e9, 1e9, -1e9, -1e9] }; batch.set(key, d); W.decals.push(d); }
    // every outline runs the same way round, so overlapping shapes in a path never cut holes
    for (let i = 0; i < n; i++) {
      const q = area < 0 ? n - 1 - i : i, x = pts[q * 2], y = pts[q * 2 + 1] * S;
      if (i) d.p.lineTo(x, y); else d.p.moveTo(x, y);
      if (x < d.bb[0]) d.bb[0] = x; if (x > d.bb[2]) d.bb[2] = x;
      if (y < d.bb[1]) d.bb[1] = y; if (y > d.bb[3]) d.bb[3] = y;
    }
    d.p.closePath();
  }
  W.kit = { addStatic, obb, circ, decal };
  W.build = () => {
    W.map();
    W.decals.sort((a, b) => a.layer - b.layer);
    W.statics.sort((a, b) => a.key - b.key);
    batch.clear();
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
    for (const f of W.floors) {
      if (f.h <= h) continue;
      if (f.r ? Math.hypot(x - f.x, y - f.y) < f.r : x > f.x0 && x < f.x1 && y > f.y0 && y < f.y1) h = f.h;
    }
    return h;
  };
  W.free = (x, y, r) => {
    const [nx, ny] = W.collide(x, y, r);
    return Math.hypot(nx - x, ny - y) < 0.01;
  };

  // ---------- drawing ----------
  // the still part of the ground: grass, roads, water, paving and shadows (cached in tiles)
  W.drawGroundFlat = (ctx, v, fx, list = W.decals) => {
    const tab = W.tab;
    for (const d of list) {
      const bb = d.bb;
      if (bb[2] < v.x0 || bb[0] > v.x1 || bb[3] < v.y0 || bb[1] > v.y1) continue;
      if (d.fixed) {
        ctx.fillStyle = d.fixed;
        if (fx.cosmic > 0) ctx.globalAlpha = 1 - fx.cosmic * 0.5;
      } else {
        ctx.fillStyle = tab[d.slot][d.ki];
        if (fx.groundAlpha < 1) ctx.globalAlpha = fx.groundAlpha;
      }
      ctx.fill(d.p);
      ctx.globalAlpha = 1;
    }
  };
  // the moving part of the water: current on the river, glints, rings and lily pads on the lake
  W.drawGroundLive = (ctx, t, fx, v) => {
    const wt = W.water, rv = wt.river, lk = wt.lake;
    const inV = (x, y, m) => x > v.x0 - m && x < v.x1 + m && y * S > v.y0 - m && y * S < v.y1 + m;
    ctx.save();
    ctx.lineCap = 'round';
    if (rv.length) {
      const n = 74, L = rv.length - 1;
      ctx.strokeStyle = 'rgba(255,255,255,0.42)';
      ctx.lineWidth = 0.13;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const u = ((i * 0.6180339 + t * (0.011 + (i % 4) * 0.0022)) % 1) * L, j = Math.floor(u), f = u - j;
        const a = rv[j], b = rv[Math.min(L, j + 1)];
        if (a.lake) continue;
        const dx = b.x - a.x, dy = b.y - a.y, dl = Math.hypot(dx, dy) || 1;
        const off = (A.hash(i * 7.7) - 0.5) * 1.55 * a.w, x = a.x + dx * f - (dy / dl) * off, y = a.y + dy * f + (dx / dl) * off;
        if (!inV(x, y, 3)) continue;
        const l = 0.5 + (i % 3) * 0.45;
        ctx.moveTo(x - (dx / dl) * l, (y - (dy / dl) * l) * S); ctx.lineTo(x + (dx / dl) * l, (y + (dy / dl) * l) * S);
      }
      ctx.stroke();
    }
    if (lk && inV(lk.x, lk.y, lk.rx + 2)) {
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 0.13;
      for (let i = 0; i < 18; i++) {
        const a = i * 2.399, r = Math.sqrt((i + 0.5) / 18) * 0.84;
        const gx = lk.x + Math.cos(a) * r * lk.rx + Math.sin(t * 0.3 + i) * 0.8, gy = (lk.y + Math.sin(a) * r * lk.ry) * S;
        const l = 0.5 + (i % 3) * 0.5;
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 1.7 + i * 1.9);
        if (ctx.globalAlpha < 0.05) continue;
        ctx.beginPath(); ctx.moveTo(gx - l, gy); ctx.lineTo(gx + l, gy); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (W.drawWater) W.drawWater(ctx, t);
      for (const l of wt.lily) {
        ctx.save();
        ctx.translate(l.x, l.y * S);
        ctx.scale(1, S);
        ctx.rotate(l.a + Math.sin(t * 0.4 + l.a) * 0.1);
        ctx.fillStyle = 'rgba(10,30,50,0.22)';
        ctx.beginPath(); ctx.arc(0.12, 0.16, l.r, 0, A.TAU); ctx.fill();
        ctx.fillStyle = A.rgb(A.mul(W.pal.leaf2, 0.95));
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, l.r, 0.35, A.TAU - 0.1); ctx.closePath(); ctx.fill();
        if (l.flower) {
          ctx.fillStyle = '#ffd1e6';
          for (let i = 0; i < 5; i++) { ctx.rotate(A.TAU / 5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0.34, -0.13); ctx.lineTo(0.46, 0); ctx.lineTo(0.34, 0.13); ctx.fill(); }
          ctx.fillStyle = '#fff2a8'; ctx.fillRect(-0.1, -0.1, 0.2, 0.2);
        }
        ctx.restore();
      }
    }
    // rain rings, on the lake and along the river
    if (fx.rain > 0.1) {
      ctx.strokeStyle = 'rgba(220,235,255,0.55)';
      ctx.lineWidth = 0.08;
      for (let i = 0; i < 54; i++) {
        const sq = t * 0.9 + i * 0.37, ph = sq % 1, h1 = A.hash(i + Math.floor(sq)), h2 = A.hash(i * 3.1 + Math.floor(sq));
        let x, y;
        if (i < 22 && lk) { const a = h1 * A.TAU, r = Math.sqrt(h2) * 0.85; x = lk.x + Math.cos(a) * r * lk.rx; y = lk.y + Math.sin(a) * r * lk.ry; }
        else { const a = rv[Math.floor(h1 * rv.length)]; x = a.x + (h2 - 0.5) * a.w * 1.2; y = a.y; }
        if (!inV(x, y, 2)) continue;
        ctx.globalAlpha = (1 - ph) * fx.rain;
        ctx.beginPath(); ctx.ellipse(x, y * S, ph * 1.3, ph * 1.3 * S, 0, 0, A.TAU); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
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
  A.onWipe(() => { sprites.clear(); sprPx = 0; });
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
