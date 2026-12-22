'use strict';
/* Aurafall — small drawing kit shared by the hand-built aura signatures (sig_*.js).
   Everything here draws in world space: x, and BY(y, z) for the projected height.
   Design rule: no big flat pieces (discs, windows, sheets) that turn with the player; they look like
   paper side-on. Build them from things placed at real 3D depths (points, layers, soft blobs), give
   them thickness, and draw them far to near, as Cosmogenesis's galaxy does. */
(function () {
  const A = window.A, R = A.R, S = R.S, C = R.C, TAU = A.TAU;
  const K = (A.FX.K = {});
  K.BY = (y, z) => y * S - z * C;
  K.S = S; K.C = C;
  // how light is laid on: 'lighter' adds until it clips to white; 'screen' rolls off, so stacked
  // colours keep their hue. An aura whose light piles up asks for the second with soft: 1 (set for
  // the time it draws by aura_body's P.draw).
  K.ADD = 'lighter';
  K.add = (ctx) => (ctx.globalCompositeOperation = K.ADD);
  K.norm = (ctx) => (ctx.globalCompositeOperation = 'source-over');
  // soft light sprite centred on (x, y) of radius r
  K.glow = (ctx, col, x, y, r, a = 1, hard = 0) => {
    if (a <= 0.003 || r <= 0) return;
    ctx.globalAlpha = Math.min(1, a);
    ctx.drawImage(A.glowSprite(col, hard), x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
  };
  // move the origin onto the ground at (x, y, z) and squash so circles lie flat
  K.ground = (ctx, x, y, z = 0) => { ctx.translate(x, K.BY(y, z)); ctx.scale(1, S); };
  // Catmull-Rom through 3D control points, n samples
  K.cr = (P, n) => {
    const out = [];
    const m = P.length - 1;
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * m;
      const k = Math.min(m - 1, Math.floor(f)), u = f - k;
      const p0 = P[Math.max(0, k - 1)], p1 = P[k], p2 = P[k + 1], p3 = P[Math.min(m, k + 2)];
      const u2 = u * u, u3 = u2 * u;
      const q = [0, 0, 0];
      for (let d = 0; d < 3; d++) {
        q[d] = 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * u3);
      }
      out.push(q);
    }
    return out;
  };
  // seeded random
  K.rng = (seed) => { let s = (seed * 9301 + 49297) % 233280 || 1; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
  K.ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  K.pulse = (t, period, width) => { const ph = ((t % period) + period) % period; return ph < width ? Math.sin((ph / width) * Math.PI) : 0; };
  // quadratic scallop helper: point between a and b pulled toward c by k
  K.pull = (a, b, c, k) => [(a[0] + b[0]) / 2 + (c[0] - (a[0] + b[0]) / 2) * k, (a[1] + b[1]) / 2 + (c[1] - (a[1] + b[1]) / 2) * k];
  // four-point star flare
  K.flare = (ctx, x, y, r, w = 0.12, rot = 0) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = rot + (i / 8) * TAU, rr = i % 2 ? r * w : r;
      ctx.lineTo(x + Math.cos(a - Math.PI / 2) * rr, y + Math.sin(a - Math.PI / 2) * rr);
    }
    ctx.closePath();
  };
  // copy what is already drawn inside a world-space rect, once per frame, so pieces of it
  // can be redrawn displaced (shards, slices). Returns null when the rect is off screen.
  const SNAP = document.createElement('canvas'), SX = SNAP.getContext('2d');
  K.snap = (ctx, wx0, wy0, wx1, wy1) => {
    const m = ctx.getTransform(), cv = ctx.canvas;
    const ax = m.a * wx0 + m.c * wy0 + m.e, ay = m.b * wx0 + m.d * wy0 + m.f;
    const bx = m.a * wx1 + m.c * wy1 + m.e, by = m.b * wx1 + m.d * wy1 + m.f;
    const x = Math.max(0, Math.floor(Math.min(ax, bx))), y = Math.max(0, Math.floor(Math.min(ay, by)));
    const w = Math.min(cv.width, Math.ceil(Math.max(ax, bx))) - x, h = Math.min(cv.height, Math.ceil(Math.max(ay, by))) - y;
    if (w <= 2 || h <= 2) return null;
    if (SNAP.width < w || SNAP.height < h) { SNAP.width = Math.max(SNAP.width, w); SNAP.height = Math.max(SNAP.height, h); }
    SX.clearRect(0, 0, w, h);
    SX.drawImage(cv, x, y, w, h, 0, 0, w, h);
    return { cv: SNAP, x, y, w, h, k: m.a, m };
  };
  // draw the snapshot back, shifted by (dx, dy) world units, through whatever clip is current
  K.paste = (ctx, sn, dx = 0, dy = 0) => {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(sn.cv, 0, 0, sn.w, sn.h, sn.x + dx * sn.k, sn.y + dy * sn.k, sn.w, sn.h);
    ctx.restore();
  };
  // a polygon path from a flat [x, y, x, y...] or [[x, y]...] list
  K.poly = (ctx, P) => {
    ctx.beginPath();
    if (typeof P[0] === 'number') { ctx.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 2) ctx.lineTo(P[i], P[i + 1]); }
    else { ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); }
    ctx.closePath();
  };
  // ---------- pieces fixed to the body, that turn when you turn ----------
  // the directions of a body facing `yaw`: forward (fx, fy) and right (rx, ry), on the ground
  K.dirs = (h) => { const y = h.yaw === undefined ? Math.PI / 2 : h.yaw; return { fx: Math.cos(y), fy: Math.sin(y), rx: Math.sin(y), ry: -Math.cos(y) }; };
  // A plane on your back for one wing (side = -1 left, 1 right): local u runs out along the wing,
  // local v runs up. sweep folds it back (radians); v stretches heights (they read short from above).
  // Returns the 2D transform for ctx.transform(...) and whether that wing is nearer the camera
  // than your body (draw it in the front pass) — so wings stay wings from every side.
  K.wingPlane = (h, side, z, o = {}) => {
    const d = K.dirs(h), sw = o.sweep === undefined ? 0.35 : o.sweep, v = o.v || 1.25, back = o.back === undefined ? 0.35 : o.back, sp = o.spread === undefined ? 0.25 : o.spread;
    const ox = side * d.rx * Math.cos(sw) - d.fx * Math.sin(sw), oy = side * d.ry * Math.cos(sw) - d.fy * Math.sin(sw);
    const x0 = h.x - d.fx * back + side * d.rx * sp, y0 = h.y - d.fy * back + side * d.ry * sp;
    return { m: [ox, oy * S, 0, -C * v, x0, y0 * S - z * C], front: y0 + oy * 1.5 > h.y, ox, oy, x0, y0 };
  };
  // a circle in 3D: centre (x, y, z), radius r, spanned by unit vectors a and b; draws only the
  // half nearer (front) or further (back) than depth line y0, so a body can sit inside it
  K.ring3 = (ctx, x, y, z, r, a, b, front, y0, seg = 48) => {
    let prev = null, open = false;
    for (let i = 0; i <= seg; i++) {
      const u = (i / seg) * TAU, cu = Math.cos(u) * r, su = Math.sin(u) * r;
      const wx = x + a[0] * cu + b[0] * su, wy = y + a[1] * cu + b[1] * su, wz = z + a[2] * cu + b[2] * su;
      const P = [wx, K.BY(wy, wz)], f = wy >= y0;
      if (prev && f === front) { if (!open) { ctx.moveTo(prev[0], prev[1]); open = true; } ctx.lineTo(P[0], P[1]); }
      else open = false;
      prev = P;
    }
  };
  // where the posed body really is this frame (host.rig comes from the character emitter):
  // a point in a part's own space → world [x, y, z]. side -1 is the left arm, 1 the right.
  //   K.hand(h, side), K.shoulder(h, side), K.head(h, up), K.chest(h, fwd)
  const RM = A.R.M;
  K.joint = (h, part, v) => (h.rig && h.rig[part] ? RM.ap(h.rig[part], v) : null);
  K.hand = (h, side) => K.joint(h, side < 0 ? 'armL' : 'armR', [0, 0, -1.78]) || (() => { const d = K.dirs(h); return [h.x + d.rx * 1.5 * side, h.y + d.ry * 1.5 * side, h.z + 1.9]; })();
  K.shoulder = (h, side) => K.joint(h, side < 0 ? 'armL' : 'armR', [0, 0, 0.05]) || (() => { const d = K.dirs(h); return [h.x + d.rx * 1.5 * side, h.y + d.ry * 1.5 * side, h.z + 3.8]; })();
  K.head = (h, up = 0) => K.joint(h, 'head', [0, 0, up]) || [h.x, h.y, h.z + 4.6 + up];
  K.chest = (h, fwd = 0, up = 0) => K.joint(h, 'torso', [0, fwd, up]) || [h.x, h.y, h.z + 3 + up];
  K.S2 = (p) => [p[0], K.BY(p[1], p[2])];
  // world point (local to host) → screen-in-world coords
  K.P = (h, x, y, z) => [h.x + x, K.BY(h.y + y, h.z + z)];
})();
