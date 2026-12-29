'use strict';
/* Aurafall — 2.5D renderer.
   World axes: x → right, y → toward the camera (south), z → up.
   The camera is pitched down; everything is drawn in "base space":
     bx = x,  by = y*S - z*C   (S = sin pitch, C = cos pitch)
   and a single canvas transform maps base space to pixels, so static geometry can be
   baked into Path2D objects once and redrawn cheaply every frame. */
(function () {
  const A = window.A;
  const R = (A.R = {});
  R.pitch = (52 * Math.PI) / 180;
  R.S = Math.sin(R.pitch);
  R.C = Math.cos(R.pitch);
  const S = R.S, C = R.C;
  const Lr = [-0.5, 0.42, 0.76];
  const ll = Math.hypot(Lr[0], Lr[1], Lr[2]);
  R.L = [Lr[0] / ll, Lr[1] / ll, Lr[2] / ll];
  R.V = [0, C, S]; // toward the camera
  R.cam = { x: 0, y: 0, zoom: 24, sx: 0, sy: 0 };
  R.W = 800; R.H = 600; R.dpr = 1;

  R.close = (y, z) => y * C + z * S;
  R.by = (y, z) => y * S - z * C;
  // the world's offset on screen is snapped to whole device pixels, so cached layers (ground tiles,
  // building sprites, lamp light) can be copied 1:1 and land exactly where a fresh draw would
  R.devTX = (cam = R.cam, W = R.W, dpr = R.dpr) => Math.round((W / 2 - cam.x * cam.zoom + cam.sx) * dpr);
  R.devTY = (cam = R.cam, H = R.H, dpr = R.dpr) => Math.round((H / 2 - cam.y * S * cam.zoom + cam.sy) * dpr);
  R.toScreen = (x, y, z = 0) => {
    const d = R.dpr, zd = R.cam.zoom * d;
    return [(x * zd + R.devTX()) / d, ((y * S - z * C) * zd + R.devTY()) / d];
  };
  R.worldTransform = (ctx, cam = R.cam, W = R.W, H = R.H, dpr = R.dpr) => {
    const z = cam.zoom * dpr;
    ctx.setTransform(z, 0, 0, z, R.devTX(cam, W, dpr), R.devTY(cam, H, dpr));
  };

  // ---------- world-anchored tile cache ----------
  // A layer of the world that rarely changes (ground, lamp light) is rendered once into 256px tiles in
  // "world pixel" space (world units × zoom × dpr) and then copied 1:1 at integer offsets each frame.
  // paint(tctx, x0, y0, x1, y1) draws the tile's content in base space (the transform is already set);
  // it returns false for a tile with nothing in it, which is then skipped (or filled by the caller).
  const TS = 256;
  R.TILE = TS;
  R.Tiles = function (paint, opt = {}) {
    this.paint = paint;
    this.map = new Map();
    this.pool = [];
    this.key = null;
    this.frame = 0;
    this.keep = opt.keep || 90; // frames an off-screen tile is kept
    A.onWipe(() => { this.map.clear(); this.pool = []; this.key = null; });
  };
  R.Tiles.prototype.reset = function () {
    for (const t of this.map.values()) if (t.c) this.recycle(t.c);
    this.map.clear();
  };
  R.Tiles.prototype.recycle = function (c) {
    if (this.pool.length < 24) this.pool.push(c); else c.width = c.height = 0;
  };
  // draws the visible tiles; ctx must have the identity transform. empty() may return a canvas to stand
  // in for tiles with no content (optional).
  // the parts of rect a = [x0, y0, x1, y1] not covered by rect b
  const cut = (a, b, out) => {
    if (b[0] >= a[2] || b[2] <= a[0] || b[1] >= a[3] || b[3] <= a[1]) { out.push(a); return; }
    if (b[1] > a[1]) out.push([a[0], a[1], a[2], b[1]]);
    if (b[3] < a[3]) out.push([a[0], b[3], a[2], a[3]]);
    const y0 = Math.max(a[1], b[1]), y1 = Math.min(a[3], b[3]);
    if (b[0] > a[0]) out.push([a[0], y0, b[0], y1]);
    if (b[2] < a[2]) out.push([b[2], y0, a[2], y1]);
  };
  // holes: optional screen rects [x0, y0, x1, y1] (integers) the layer must leave untouched
  // (x0, y0) .. (cw, ch): the screen box to cover (x0/y0 default 0)
  R.Tiles.prototype.draw = function (ctx, zd, key, cw, ch, tx, ty, empty, holes, x0 = 0, y0 = 0) {
    if (this.key !== key) { this.reset(); this.key = key; }
    this.frame++;
    const i0 = Math.floor((x0 - tx) / TS), i1 = Math.floor((cw - 1 - tx) / TS);
    const j0 = Math.floor((y0 - ty) / TS), j1 = Math.floor((ch - 1 - ty) / TS);
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const k = i * 100003 + j;
        let t = this.map.get(k);
        if (!t) {
          t = { c: null, used: 0 };
          let c = this.pool.pop();
          if (!c) { c = document.createElement('canvas'); c.width = c.height = TS; }
          const g = c.getContext('2d');
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
          g.clearRect(0, 0, TS, TS);
          g.setTransform(zd, 0, 0, zd, -i * TS, -j * TS);
          g.lineJoin = 'round'; g.lineWidth = 1 / zd;
          const any = this.paint(g, (i * TS) / zd, (j * TS) / zd, ((i + 1) * TS) / zd, ((j + 1) * TS) / zd);
          if (any === false) this.recycle(c); else t.c = c;
          this.map.set(k, t);
        }
        t.used = this.frame;
        const x = i * TS + tx, y = j * TS + ty;
        let parts = null;
        if (holes && holes.length) {
          parts = [[x, y, x + TS, y + TS]];
          for (const hq of holes) { const nx = []; for (const q of parts) cut(q, hq, nx); parts = nx; }
          if (parts.length === 1 && parts[0][2] - parts[0][0] === TS && parts[0][3] - parts[0][1] === TS) parts = null;
        }
        const src = t.c || (empty && empty());
        if (!src) continue;
        if (!parts) ctx.drawImage(src, x, y);
        else for (const q of parts) ctx.drawImage(src, q[0] - x, q[1] - y, q[2] - q[0], q[3] - q[1], q[0], q[1], q[2] - q[0], q[3] - q[1]);
      }
    }
    if (this.frame % 30 === 0) {
      for (const [k, t] of this.map) if (this.frame - t.used > this.keep) { if (t.c) this.recycle(t.c); this.map.delete(k); }
    }
    return true;
  };
  R.view = () => {
    const c = R.cam, hw = R.W / 2 / c.zoom, hh = R.H / 2 / c.zoom;
    return { x0: c.x - hw - 2, x1: c.x + hw + 2, y0: c.y * S - hh - 2, y1: c.y * S + hh + 2 };
  };

  // ---------- matrices (3x3 rotation/scale + translation) ----------
  const M = (R.M = {});
  M.id = () => [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  M.mul = (a, b) => [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
    a[0] * b[9] + a[1] * b[10] + a[2] * b[11] + a[9],
    a[3] * b[9] + a[4] * b[10] + a[5] * b[11] + a[10],
    a[6] * b[9] + a[7] * b[10] + a[8] * b[11] + a[11],
  ];
  M.chain = (...ms) => ms.reduce((acc, m) => M.mul(acc, m));
  M.t = (x, y, z) => [1, 0, 0, 0, 1, 0, 0, 0, 1, x, y, z];
  M.s = (x, y = x, z = x) => [x, 0, 0, 0, y, 0, 0, 0, z, 0, 0, 0];
  M.rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1, 0, 0, 0]; };
  M.rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c, 0, 0, 0]; };
  M.ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c, 0, 0, 0]; };
  M.ap = (m, v) => [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2] + m[9],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2] + m[10],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2] + m[11],
  ];

  // ---------- mesh primitives (convex, centred near origin) ----------
  const G = (R.G = {});
  const mk = (v, f) => {
    let cx = 0, cy = 0, cz = 0;
    v.forEach((p) => { cx += p[0]; cy += p[1]; cz += p[2]; });
    return { v, f, cen: [cx / v.length, cy / v.length, cz / v.length] };
  };
  G.box = (w, d, h) => {
    const x = w / 2, y = d / 2, z = h / 2;
    return mk(
      [[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z], [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]],
      [[4, 5, 6, 7], [0, 1, 2, 3], [0, 1, 5, 4], [2, 3, 7, 6], [3, 0, 4, 7], [1, 2, 6, 5]]
    );
  };
  // ramp: tall at -y, sloping down toward +y
  G.wedge = (w, d, h) => {
    const x = w / 2, y = d / 2, z = h / 2;
    return mk(
      [[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z], [-x, -y, z], [x, -y, z]],
      [[0, 1, 2, 3], [0, 1, 5, 4], [4, 5, 2, 3], [0, 3, 4], [1, 2, 5]]
    );
  };
  // gable roof, ridge along x
  G.roof = (w, d, h, over = 0) => {
    const x = w / 2, y = d / 2, z = h / 2;
    return mk(
      [[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z], [-x - over, 0, z], [x + over, 0, z]],
      [[0, 1, 2, 3], [3, 2, 5, 4], [1, 0, 4, 5], [0, 3, 4], [1, 2, 5]]
    );
  };
  G.prism = (n, r, h, rot = 0) => {
    const v = [], f = [], top = [], bot = [];
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * A.TAU;
      v.push([Math.cos(a) * r, Math.sin(a) * r, -h / 2]);
      v.push([Math.cos(a) * r, Math.sin(a) * r, h / 2]);
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      f.push([i * 2, j * 2, j * 2 + 1, i * 2 + 1]);
      bot.push(i * 2); top.push(i * 2 + 1);
    }
    f.push(top); f.push(bot.reverse());
    return mk(v, f);
  };
  G.frustum = (n, r1, r2, h, rot = 0) => {
    const v = [], f = [], top = [], bot = [];
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * A.TAU;
      v.push([Math.cos(a) * r1, Math.sin(a) * r1, -h / 2]);
      v.push([Math.cos(a) * r2, Math.sin(a) * r2, h / 2]);
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      f.push([i * 2, j * 2, j * 2 + 1, i * 2 + 1]);
      bot.push(i * 2); top.push(i * 2 + 1);
    }
    f.push(top); f.push(bot.reverse());
    return mk(v, f);
  };
  G.pyramid = (n, r, h, rot = 0) => {
    const v = [], f = [], bot = [];
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * A.TAU;
      v.push([Math.cos(a) * r, Math.sin(a) * r, -h / 2]);
    }
    v.push([0, 0, h / 2]);
    for (let i = 0; i < n; i++) { f.push([i, (i + 1) % n, n]); bot.push(i); }
    f.push(bot.reverse());
    return mk(v, f);
  };
  // crystal / bipyramid
  G.crystal = (n, r, hTop, hBot, rot = 0) => {
    const v = [], f = [];
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * A.TAU;
      v.push([Math.cos(a) * r, Math.sin(a) * r, 0]);
    }
    v.push([0, 0, hTop]);
    v.push([0, 0, -hBot]);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      f.push([i, j, n]);
      f.push([j, i, n + 1]);
    }
    return mk(v, f);
  };
  // crystal shard: prism body + pointed tip
  G.shard = (n, r, h, tip, rot = 0) => {
    const v = [], f = [], bot = [];
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * A.TAU;
      v.push([Math.cos(a) * r, Math.sin(a) * r, 0]);
      v.push([Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92, h]);
    }
    v.push([0, 0, h + tip]);
    const apex = n * 2;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      f.push([i * 2, j * 2, j * 2 + 1, i * 2 + 1]);
      f.push([i * 2 + 1, j * 2 + 1, apex]);
      bot.push(i * 2);
    }
    f.push(bot.reverse());
    return mk(v, f);
  };

  // ---------- shading ----------
  const L = R.L;
  R.shadeK = (n) => {
    const d = n[0] * L[0] + n[1] * L[1] + n[2] * L[2];
    return 0.56 + 0.52 * Math.max(0, d) + (n[2] > 0.65 ? 0.05 : 0) - (n[2] < -0.3 ? 0.12 : 0);
  };
  R.K_STEPS = 40;
  R.kIndex = (k) => A.clamp(Math.round(((k - 0.35) / 0.95) * (R.K_STEPS - 1)), 0, R.K_STEPS - 1);
  R.kValue = (i) => 0.35 + (i / (R.K_STEPS - 1)) * 0.95;

  // transform a mesh, returning visible faces with world-space info
  function transformFaces(mesh, m, out, style) {
    const tv = mesh.v.map((p) => M.ap(m, p));
    const cen = M.ap(m, mesh.cen);
    for (let fi = 0; fi < mesh.f.length; fi++) {
      const idx = mesh.f[fi];
      let nx = 0, ny = 0, nz = 0, cx = 0, cy = 0, cz = 0;
      for (let i = 0; i < idx.length; i++) {
        const a = tv[idx[i]], b = tv[idx[(i + 1) % idx.length]];
        nx += (a[1] - b[1]) * (a[2] + b[2]);
        ny += (a[2] - b[2]) * (a[0] + b[0]);
        nz += (a[0] - b[0]) * (a[1] + b[1]);
        cx += a[0]; cy += a[1]; cz += a[2];
      }
      cx /= idx.length; cy /= idx.length; cz /= idx.length;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      if (nx * (cx - cen[0]) + ny * (cy - cen[1]) + nz * (cz - cen[2]) < 0) { nx = -nx; ny = -ny; nz = -nz; }
      const vis = ny * C + nz * S;
      if (vis <= 0.0005 && !(style && style.both)) continue;
      const pts = new Array(idx.length * 2);
      for (let i = 0; i < idx.length; i++) {
        const p = tv[idx[i]];
        pts[i * 2] = p[0];
        pts[i * 2 + 1] = p[1] * S - p[2] * C;
      }
      out.push({ pts, n: [nx, ny, nz], close: cy * C + cz * S, wz: cz, wy: cy, fi });
    }
    return out;
  }
  R.transformFaces = transformFaces;

  // ---------- dynamic meshes ----------
  // style: {c:[r,g,b] side colour, t: top colour, a: alpha, e: emissive 0..1, ol: outline k, fc: per-face colour fn}
  R.emit = (list, mesh, m, st) => {
    const faces = transformFaces(mesh, m, [], st);
    const a = st.a === undefined ? 1 : st.a;
    for (const f of faces) {
      let base = st.c;
      if (st.t && f.n[2] > 0.7) base = st.t;
      if (st.fc) base = st.fc(f, base) || base;
      const k = R.shadeK(f.n);
      const e = st.e || 0;
      const kk = k * (1 - e) + 1.08 * e;
      let fillC;
      if (st.lk) {
        // lit by coloured light (an aura around you): the surface keeps its own colour, takes on
        // a little of the light's hue and gains light on top, most on the faces turned edge-on to
        // the eye, so the outline of the body catches it like a rim
        const lc = st.lc, lk = st.lk;
        const vis = Math.max(0, Math.min(1, f.n[1] * C + f.n[2] * S));
        const g = lk * (0.42 + 0.58 * (1 - vis) + (f.n[2] > 0.65 ? 0.12 : 0)) * 0.8;
        const mk = 1 - lk * 0.3, ml = lk * 0.3 / 255;
        fillC = [
          Math.min(255, base[0] * kk * (mk + lc[0] * ml) + lc[0] * g),
          Math.min(255, base[1] * kk * (mk + lc[1] * ml) + lc[1] * g),
          Math.min(255, base[2] * kk * (mk + lc[2] * ml) + lc[2] * g),
        ];
      } else fillC = [Math.min(255, base[0] * kk), Math.min(255, base[1] * kk), Math.min(255, base[2] * kk)];
      f.fill = A.rgb(fillC, a);
      const ol = st.ol === undefined ? 0.62 : st.ol;
      f.stroke = ol ? A.rgb([fillC[0] * ol, fillC[1] * ol, fillC[2] * ol], a) : null;
      f.close += st.bias || 0; f.part = st.part; f.rgb = fillC;
      list.push(f);
    }
  };
  R.drawList = (ctx, list, lw) => {
    list.sort((p, q) => p.close - q.close);
    ctx.lineJoin = 'round';
    ctx.lineWidth = lw;
    for (const f of list) {
      const p = f.pts;
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
      ctx.closePath();
      ctx.fillStyle = f.fill;
      ctx.fill();
      if (f.stroke) { ctx.strokeStyle = f.stroke; ctx.stroke(); }
    }
  };
  // draw a list as a flat silhouette (for afterimages / glitch copies)
  R.drawSilhouette = (ctx, list, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (const f of list) {
      const p = f.pts;
      ctx.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
      ctx.closePath();
    }
    ctx.fill();
  };

  // ---------- static baking ----------
  // parts: [{mesh, m, c:'#hex'|[rgb], t:top colour, slot:'leaf', snow:true, e}]
  R.bake = (parts) => {
    const faces = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ztop = 0;
    for (const part of parts) {
      const fs = transformFaces(part.mesh, part.m, []);
      for (const f of fs) {
        const k = R.shadeK(f.n);
        const top = f.n[2] > 0.7;
        const p = new Path2D();
        const pts = f.pts;
        p.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length; i += 2) {
          p.lineTo(pts[i], pts[i + 1]);
        }
        p.closePath();
        for (let i = 0; i < pts.length; i += 2) {
          if (pts[i] < x0) x0 = pts[i];
          if (pts[i] > x1) x1 = pts[i];
          if (pts[i + 1] < y0) y0 = pts[i + 1];
          if (pts[i + 1] > y1) y1 = pts[i + 1];
        }
        if (f.wz > ztop) ztop = f.wz;
        const face = { p, close: f.close + (part.bias || 0), top, k, ki: R.kIndex(k), snow: part.snow !== false && top };
        const baseCol = top && part.t ? part.t : part.c;
        if (part.slot) {
          face.slot = top && part.tslot ? part.tslot : part.slot;
        } else {
          const bc = A.col(baseCol);
          const e = part.e || 0;
          const kk = k * (1 - e) + 1.05 * e;
          const fc = [bc[0] * kk, bc[1] * kk, bc[2] * kk];
          face.fs = A.rgb(fc);
          face.ss = A.rgb(A.mul(fc, 0.66));
          face.col = bc;
        }
        face.glow = part.glow || null;
        faces.push(face);
      }
    }
    faces.sort((a, b) => a.close - b.close);
    return { faces, bb: [x0, y0, x1, y1], ztop };
  };
})();
