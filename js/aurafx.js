'use strict';
/* Aurafall — aura effect engine. Each aura is a stack of layers; an Instance owns particles and
   per-layer state and draws in three passes around the character: ground, back, front. */
(function () {
  const A = window.A, R = A.R, M = R.M, G = R.G;
  const S = R.S, C = R.C, TAU = A.TAU;
  const BY = (y, z) => y * S - z * C;
  const FX = (A.FX = {});
  // bespoke per-aura pieces ("signatures"); filled in by sig_*.js
  const SIG = (FX.SIG = {});
  const rnd = A.rnd;

  // ---------- colour helpers ----------
  const RAINBOW = [];
  for (let i = 0; i < 24; i++) RAINBOW.push(A.toHex(A.hslRgb(i * 15, 92, 66)));
  const rainbowHex = (h) => RAINBOW[Math.round((((h % 360) + 360) % 360) / 15) % 24];
  FX.rainbowHex = rainbowHex;
  const pickCol = (spec, aura, i, t) => {
    if (spec === undefined || spec === null) spec = 0;
    if (spec === 'rainbow') return rainbowHex(t * 120 + i * 47);
    if (Array.isArray(spec)) return pickCol(spec[((i % spec.length) + spec.length) % spec.length], aura, i, t);
    if (typeof spec === 'number') return aura.c[spec] || aura.c[0];
    return spec;
  };
  FX.pickCol = pickCol;

  // ---------- sprite caches ----------
  const curtainCache = new Map();
  const curtainSprite = (col) => {
    let c = curtainCache.get(col);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = 8; c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, A.rgb(col, 0));
    gr.addColorStop(0.55, A.rgb(col, 0.55));
    gr.addColorStop(0.85, A.rgb(col, 0.9));
    gr.addColorStop(1, A.rgb(col, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 8, 128);
    curtainCache.set(col, c);
    return c;
  };
  const pillarCache = new Map();
  A.onWipe(() => { curtainCache.clear(); pillarCache.clear(); });
  const pillarSprite = (col) => {
    let c = pillarCache.get(col);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = 64; c.height = 256;
    const g = c.getContext('2d');
    const gh = g.createLinearGradient(0, 0, 64, 0);
    gh.addColorStop(0, A.rgb(col, 0));
    gh.addColorStop(0.3, A.rgb(col, 0.35));
    gh.addColorStop(0.47, A.rgb(A.mix(col, '#ffffff', 0.6), 0.95));
    gh.addColorStop(0.53, A.rgb(A.mix(col, '#ffffff', 0.6), 0.95));
    gh.addColorStop(0.7, A.rgb(col, 0.35));
    gh.addColorStop(1, A.rgb(col, 0));
    g.fillStyle = gh; g.fillRect(0, 0, 64, 256);
    g.globalCompositeOperation = 'destination-in';
    const gv = g.createLinearGradient(0, 0, 0, 256);
    gv.addColorStop(0, 'rgba(0,0,0,0)');
    gv.addColorStop(0.5, 'rgba(0,0,0,0.7)');
    gv.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = gv; g.fillRect(0, 0, 64, 256);
    pillarCache.set(col, c);
    return c;
  };
  const glow = A.glowSprite;

  // ---------- glyphs ----------
  const GLYPHS = [];
  (function () {
    const r = A.seeded(77);
    for (let i = 0; i < 32; i++) {
      const segs = [];
      const n = 2 + Math.floor(r() * 3);
      // a vertical spine plus branches, rune-like
      segs.push([0, -0.5, 0, 0.5]);
      for (let j = 0; j < n; j++) {
        const y0 = -0.5 + r();
        const dir = r() < 0.5 ? -1 : 1;
        const kind = r();
        if (kind < 0.4) segs.push([0, y0, dir * 0.4, y0 + (r() - 0.5) * 0.6]);
        else if (kind < 0.7) segs.push([-0.3, y0, 0.3, y0]);
        else segs.push([0, y0, dir * 0.35, y0 - 0.25, dir * 0.35, y0 + 0.25]);
      }
      GLYPHS.push(segs);
    }
  })();
  const drawGlyph = (ctx, gi, x, y, s, rot) => {
    const g = GLYPHS[((gi % 32) + 32) % 32];
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.scale(s, s);
    ctx.beginPath();
    for (const sg of g) {
      ctx.moveTo(sg[0], sg[1]);
      for (let k = 2; k < sg.length; k += 2) ctx.lineTo(sg[k], sg[k + 1]);
    }
    ctx.restore();
    ctx.stroke();
  };
  FX.drawGlyph = drawGlyph;

  // ---------- shape helpers ----------
  const star4 = (ctx, x, y, s, rot = 0) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = rot + (i / 8) * TAU;
      const r = i % 2 ? s * 0.28 : s;
      if (i === 0) ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); else ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
  };
  FX.star4 = star4;
  const featherPath = (ctx, len, wid) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(wid, len * 0.3, wid * 0.4, len);
    ctx.quadraticCurveTo(0, len * 1.05, -wid * 0.4, len);
    ctx.quadraticCurveTo(-wid, len * 0.3, 0, 0);
    ctx.closePath();
  };
  const heartPath = (ctx, s) => {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s * 1.1, -s * 0.35, -s * 0.45, -s * 1.05, 0, -s * 0.45);
    ctx.bezierCurveTo(s * 0.45, -s * 1.05, s * 1.1, -s * 0.35, 0, s * 0.35);
    ctx.closePath();
  };

  // ring drawn in 3D (tilted), only the segments belonging to the requested pass
  const ring3d = (ctx, cx, cy, cz, r, tx, ty, col, a, lw, pass, hostY, seg = 48, spin = 0) => {
    const m = M.chain(M.rx(tx), M.ry(ty), M.rz(spin));
    let prev = null;
    ctx.strokeStyle = A.rgb(col, a);
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (let i = 0; i <= seg; i++) {
      const ang = (i / seg) * TAU;
      const p = M.ap(m, [Math.cos(ang) * r, Math.sin(ang) * r, 0]);
      const wx = cx + p[0], wy = cy + p[1], wz = cz + p[2];
      const pt = [wx, BY(wy, wz), wy];
      if (prev) {
        const front = (prev[2] + pt[2]) / 2 >= hostY;
        if ((pass === 'front') === front) { ctx.moveTo(prev[0], prev[1]); ctx.lineTo(pt[0], pt[1]); }
      }
      prev = pt;
    }
    ctx.stroke();
  };

  // ---------- particle defaults ----------
  const LIFE = { mote: 1.8, dust: 3, spark: 0.55, ember: 1.4, flame: 0.9, shard: 1.6, star: 1.6, petal: 3, snow: 3, bubble: 2, square: 1.2, rune: 1.8, feather: 3.2, heart: 2.4, smoke: 2, ash: 2.6, leaf: 2.6, drop: 1, firefly: 4 };
  const ADD = { mote: 1, spark: 1, ember: 1, flame: 1, star: 1, rune: 1, firefly: 1, shard: 0, petal: 0, snow: 0, bubble: 0, square: 0, feather: 0, heart: 0, smoke: 0, ash: 0, leaf: 0, drop: 0, dust: 0 };

  class Inst {
    constructor(aura, opt = {}) {
      this.aura = aura;
      this.parts = [];
      this.t = Math.random() * 100;
      this.q = opt.q === undefined ? 1 : opt.q;
      this.cap = opt.cap || 900;
      this.layers = aura.fx.map((L) => ({ type: L[0], o: L[1], acc: Math.random(), st: {} }));
      this.pc = 0;
      this.hist = [];
      this.histT = 0;
      this.glitchAmt = 0;
      this.has = {};
      for (const l of this.layers) this.has[l.type] = l;
      this.st = {};
      this.sig = aura.sig ? SIG[aura.sig] || null : null;
      if (this.sig && this.sig.init) this.sig.init(this, this.st);
      // layered effects (js/vfx.js): emitters, beams, trails, orbiters, rings, sigils
      this.vfx = this.sig && this.sig.vfx && A.FX.V ? A.FX.V.sys(this, this.sig.vfx(this, this.st)) : null;
      // precompute cracks
      for (const l of this.layers) {
        if (l.type === 'crack') {
          const r = l.o.r || 3.5, n = l.o.n || 10;
          l.st.lines = [];
          for (let i = 0; i < n; i++) {
            const a0 = (i / n) * TAU + rnd(-0.2, 0.2);
            const pts = [];
            let rad = 0.9, a = a0;
            pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
            while (rad < r * rnd(0.7, 1.1)) {
              rad += rnd(0.3, 0.7); a += rnd(-0.3, 0.3);
              pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
            }
            l.st.lines.push(pts);
          }
        }
        if (l.type === 'spikes') {
          const n = l.o.n || 8, h = l.o.h || 1.4;
          l.st.sp = [];
          for (let i = 0; i < n; i++) {
            const hh = h * rnd(0.6, 1.15);
            const mesh = l.o.t === 'thorn' ? G.pyramid(4, 0.17 + hh * 0.05, hh, rnd(0, 1)) : G.shard(5, 0.22 + hh * 0.08, hh * 0.72, hh * 0.32, rnd(0, 1));
            l.st.sp.push({ mesh, h: hh, a: (i / n) * TAU + rnd(-0.15, 0.15), tilt: rnd(0.15, 0.45), ph: rnd(0, 6), thorn: l.o.t === 'thorn' });
          }
        }
        if (l.type === 'orb') {
          l.st.meshes = [];
          const t = l.o.t, sz = l.o.sz || 0.4;
          for (let i = 0; i < (l.o.n || 1); i++) {
            if (t === 'rock') l.st.meshes.push(G.box(sz * rnd(0.8, 1.2), sz * rnd(0.8, 1.2), sz * rnd(0.7, 1)));
            else if (t === 'shard') l.st.meshes.push(G.crystal(4, sz * 0.38, sz * 0.9, sz * 0.6));
            else if (t === 'crystal' || t === 'prism') l.st.meshes.push(G.crystal(6, sz * 0.42, sz * 1.15, sz * 0.55));
            else if (t === 'mirror') l.st.meshes.push(G.box(sz * 0.9, 0.08, sz * 1.3));
            else if (t === 'cube') l.st.meshes.push(G.box(sz, sz, sz));
          }
          l.st.trails = [];
        }
      }
    }

    // character tint for the body layer
    tint() {
      if (this.sig && this.sig.tint) { const r = this.sig.tint(this); if (r !== undefined) return r; }
      const b = this.has.body;
      if (!b) return null;
      const o = b.o;
      if (o.flicker) {
        const on = Math.sin(this.t * 7) > 0;
        return { c: on ? [245, 245, 245] : [10, 10, 10], k: 1, e: on ? 0.5 : 0, ol: on ? 0.6 : 2.5 };
      }
      if (o.rainbow) return { rainbow: true, e: o.e || 0.2 };
      return { c: A.hex(o.c), k: o.k === undefined ? 0.8 : o.k, e: o.e || 0, ol: o.ol };
    }
    pose(host) { return this.sig && this.sig.pose ? this.sig.pose(this, host) : null; }
    // add a custom particle: {x,y,z,vx,vy,vz,life,draw(ctx,p,bx,by,a,k,I), upd?(p,dt,I,host), post?, g?, drag?}
    add(p) {
      if (this.parts.length >= this.cap) return null;
      p.age = 0; p.t = p.t || 'custom'; p.custom = 1;
      p.vx = p.vx || 0; p.vy = p.vy || 0; p.vz = p.vz || 0; p.g = p.g || 0; p.drag = p.drag || 0; p.rot = p.rot || 0; p.vr = p.vr || 0;
      p.sz = p.sz || 0.2; p.sw = p.sw === undefined ? Math.random() * TAU : p.sw;
      this.parts.push(p);
      return p;
    }
    light() {
      if (this.sig && this.sig.light) { const r = this.sig.light(this); if (r) return r; }
      const g = this.has.glow;
      const s = g ? g.o.s || 1 : 0.6;
      const col = g ? pickCol(g.o.c, this.aura, 0, this.t) : this.aura.c[0];
      return { r: (this.aura.light || 5 + s * 4.5) + this.aura.tier * 0.8, c: col, f: Math.min(1, 0.45 + s * 0.22) };
    }

    spawn(l, host) {
      const o = l.o, aura = this.aura;
      const t = o.t || 'mote';
      const m = o.m || 'rise';
      const p = {
        t, m, age: 0, life: (o.life || LIFE[t] || 2) * rnd(0.75, 1.25), sz: (o.sz || 0.2) * rnd(0.7, 1.3),
        col: pickCol(o.c, aura, this.pc++, this.t), add: o.add !== undefined ? o.add : ADD[t], rot: rnd(0, TAU), vr: rnd(-3, 3),
        x: host.x, y: host.y, z: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, att: 0, sw: rnd(0, TAU),
      };
      const r = o.r;
      let a = rnd(0, TAU), rad;
      switch (m) {
        case 'rise':
          rad = Math.sqrt(Math.random()) * (r || 1.5);
          p.x += Math.cos(a) * rad; p.y += Math.sin(a) * rad; p.z = host.z + rnd(0, 2.6);
          p.vx = rnd(-0.2, 0.2); p.vy = rnd(-0.2, 0.2); p.vz = (o.sp || 1.6) * rnd(0.6, 1.2);
          break;
        case 'fall':
          rad = Math.sqrt(Math.random()) * (r || 2.6);
          p.x += Math.cos(a) * rad; p.y += Math.sin(a) * rad; p.z = host.z + rnd(5.4, 7);
          p.vz = -(o.sp || 1.6) * rnd(0.6, 1.2); p.vx = rnd(-0.3, 0.3);
          break;
        case 'float':
          rad = Math.sqrt(Math.random()) * (r || 2.6);
          p.x += Math.cos(a) * rad; p.y += Math.sin(a) * rad; p.z = host.z + rnd(0.4, 4.6);
          p.vx = rnd(-0.35, 0.35); p.vy = rnd(-0.35, 0.35); p.vz = rnd(-0.2, 0.35);
          break;
        case 'burst': {
          p.z = host.z + 2.4 + rnd(-0.5, 0.5);
          const u = rnd(-1, 1), th = rnd(0, TAU), q = Math.sqrt(1 - u * u), sp = (o.sp || 4) * rnd(0.5, 1);
          p.vx = q * Math.cos(th) * sp; p.vy = q * Math.sin(th) * sp; p.vz = u * sp; p.drag = 2.4;
          break;
        }
        case 'orbit':
          p.att = 1; p.ang = a; p.rad = (r || 2) * rnd(0.85, 1.15); p.w = (o.sp || 1.6) * rnd(0.7, 1.3); p.rz = rnd(0.5, 4); p.vz = rnd(-0.2, 0.4);
          break;
        case 'swirl':
          p.att = 1; p.ang = a; p.rad = (r || 2.2) * rnd(0.6, 1.1); p.w = (o.sp || 2.4) * rnd(0.8, 1.2); p.rz = rnd(0, 0.6); p.vz = rnd(0.8, 1.6); p.drad = -p.rad * 0.12;
          break;
        case 'spiral':
          p.att = 1; p.ang = this.t * 3 + (this.pc % 2) * Math.PI; p.rad = r || 1.6; p.w = o.sp || 2.2; p.rz = 0.1; p.vz = 1.4;
          break;
        case 'fountain':
          p.z = host.z + 2.6; p.vx = rnd(-2.2, 2.2); p.vy = rnd(-2.2, 2.2); p.vz = rnd(5, 8); p.g = -12;
          break;
        case 'rain':
          rad = Math.sqrt(Math.random()) * (r || 2.4);
          p.x += Math.cos(a) * rad; p.y += Math.sin(a) * rad; p.z = host.z + (this.has.cloud ? 6.8 : 8);
          p.vz = -(o.sp || 11); p.life = 0.65;
          break;
        case 'inward':
          p.att = 1; p.ang = a; p.rad0 = (r || 6) * rnd(0.8, 1.2); p.rad = p.rad0; p.w = 1.4; p.rz = rnd(0.5, 4.5); p.inward = 1;
          break;
        default:
          p.z = host.z + 2;
      }
      this.parts.push(p);
    }

    update(dt, host) {
      this.t += dt;
      const t = this.t;
      // spawn
      if (this.parts.length < this.cap) {
        for (const l of this.layers) {
          if (l.type !== 'p') continue;
          l.acc += (l.o.rate || 6) * this.q * dt;
          let guard = 0;
          while (l.acc >= 1 && guard++ < 30) { l.acc -= 1; this.spawn(l, host); }
          if (l.acc > 3) l.acc = 0;
        }
      }
      // update particles
      const ps = this.parts;
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.age += dt;
        if (p.age >= p.life) { ps[i] = ps[ps.length - 1]; ps.pop(); continue; }
        p.rot += p.vr * dt;
        if (p.custom) {
          if (p.upd) p.upd(p, dt, this, host);
          else {
            if (p.drag) { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; p.vz *= k; }
            p.vz += p.g * dt;
            p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
            if (p.floor && p.z < host.z) { p.z = host.z; p.vz *= -p.floor; p.vx *= 0.6; p.vy *= 0.6; }
          }
          continue;
        }
        if (p.att) {
          if (p.inward) {
            const k = p.age / p.life;
            p.rad = p.rad0 * (1 - k) * (1 - k * 0.3);
            p.ang += p.w * dt * (1 + k * 5);
            p.rz += (2.6 - p.rz) * dt * 1.5;
          } else {
            p.ang += p.w * dt;
            if (p.drad) p.rad = Math.max(0.2, p.rad + p.drad * dt);
            p.rz += p.vz * dt;
          }
          p.x = host.x + Math.cos(p.ang) * p.rad;
          p.y = host.y + Math.sin(p.ang) * p.rad;
          p.z = host.z + p.rz;
        } else {
          if (p.drag) { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; p.vz *= k; }
          p.vz += p.g * dt;
          p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          if (p.m === 'fall' || p.t === 'petal' || p.t === 'feather' || p.t === 'leaf') p.x += Math.sin(t * 2 + p.sw) * 0.5 * dt;
          if (p.z < host.z && p.vz < 0 && p.m !== 'rain') { p.z = host.z; p.vz = 0; p.vx *= 0.5; p.vy *= 0.5; }
        }
      }
      // afterimage history
      const tr = this.has.trail;
      if (tr && host.faces) {
        this.histT -= dt;
        if (this.histT <= 0 && (host.moving > 0.2 || tr.o.ghost)) {
          this.histT = 0.055;
          this.hist.push({ faces: host.faces.map((f) => f.pts), age: 0, dx: 0 });
        }
        for (const h of this.hist) h.age += dt;
        const n = tr.o.n || 6;
        while (this.hist.length > n || (this.hist[0] && this.hist[0].age > n * 0.055 + 0.15)) this.hist.shift();
      }
      // orb trails
      for (const l of this.layers) {
        if (l.type === 'orb' && (l.o.trail || l.o.t === 'wisp')) {
          const pos = orbPositions(l, this, host);
          l.st.trails = l.st.trails || [];
          pos.forEach((p, i) => {
            const tr2 = (l.st.trails[i] = l.st.trails[i] || []);
            tr2.push([p.x, p.y, p.z]);
            if (tr2.length > 14) tr2.shift();
          });
        }
      }
      // arcs
      for (const l of this.layers) {
        if (l.type !== 'arc') continue;
        const st = l.st;
        st.timer = (st.timer || 0) - dt;
        if (st.timer <= 0) {
          st.timer = 1 / ((l.o.f || 3) * rnd(0.6, 1.4));
          st.bolts = [];
          const n = l.o.n || 1;
          for (let k = 0; k < n; k++) {
            if (Math.random() < 0.25) continue;
            const r = l.o.r || 2;
            let x0, y0, z0, x1, y1, z1;
            if (l.o.from === 'cloud') {
              x0 = host.x + rnd(-1.5, 1.5); y0 = host.y + rnd(-0.6, 0.6); z0 = host.z + 6.8;
              const a = rnd(0, TAU); x1 = host.x + Math.cos(a) * rnd(0.5, r); y1 = host.y + Math.sin(a) * rnd(0.5, r); z1 = host.z;
            } else {
              const a0 = rnd(0, TAU), a1 = a0 + rnd(1, 2.5);
              x0 = host.x + Math.cos(a0) * r * rnd(0.3, 1); y0 = host.y + Math.sin(a0) * r * rnd(0.3, 1); z0 = host.z + rnd(0.5, 4.2);
              x1 = host.x + Math.cos(a1) * r * rnd(0.3, 1); y1 = host.y + Math.sin(a1) * r * rnd(0.3, 1); z1 = host.z + rnd(0.5, 4.2);
            }
            const pts = [];
            const segs = 9;
            for (let s = 0; s <= segs; s++) {
              const u = s / segs, j = s === 0 || s === segs ? 0 : 1;
              const x = x0 + (x1 - x0) * u + rnd(-0.35, 0.35) * j, y = y0 + (y1 - y0) * u + rnd(-0.35, 0.35) * j, z = z0 + (z1 - z0) * u + rnd(-0.35, 0.35) * j;
              pts.push(x, BY(y, z));
            }
            st.bolts.push({ pts, age: 0 });
          }
        }
        if (st.bolts) for (const b of st.bolts) b.age += dt;
      }
      // glitch amount (a signature may raise it in its own update, and it decays)
      const gl = this.has.glitch;
      this.glitchAmt = gl ? (Math.random() < (gl.o.f || 0.5) * dt * 6 ? gl.o.s || 0.5 : this.glitchAmt * Math.max(0, 1 - dt * 8)) : this.sig ? this.glitchAmt * Math.max(0, 1 - dt * 8) : 0;
      if (this.sig && this.sig.update) this.sig.update(this, dt, host);
      if (this.vfx) { try { this.vfx.update(dt, host); } catch (e) { console.error('vfx', this.aura.id, e); this.vfx = null; } }
    }

    drawParticles(ctx, host, pass) {
      const t = this.t;
      for (const p of this.parts) {
        if (pass === 'post' || p.post) { if (!(pass === 'post' && p.post)) continue; }
        else if (p.ground) { if (pass !== 'ground') continue; }
        else {
          if (pass === 'ground') continue;
          const front = p.y >= host.y;
          if ((pass === 'front') !== front) continue;
        }
        const k = p.age / p.life;
        let a = Math.min(1, p.age / (p.fin || 0.12)) * (1 - k * k);
        const bx = p.x, by = BY(p.y, p.z);
        const s = p.sz;
        if (p.custom) {
          ctx.globalCompositeOperation = p.add ? 'lighter' : 'source-over';
          ctx.globalAlpha = 1;
          if (p.draw) p.draw(ctx, p, bx, by, a, k, this);
          continue;
        }
        if (p.add) ctx.globalCompositeOperation = 'lighter';
        else ctx.globalCompositeOperation = 'source-over';
        switch (p.t) {
          case 'mote':
            ctx.globalAlpha = a * 0.9;
            ctx.drawImage(glow(p.col), bx - s * 2, by - s * 2, s * 4, s * 4);
            break;
          case 'firefly': {
            const bl = 0.5 + 0.5 * Math.sin(t * 4 + p.sw * 3);
            ctx.globalAlpha = a * bl;
            ctx.drawImage(glow(p.col, 1), bx - s * 2.4, by - s * 2.4, s * 4.8, s * 4.8);
            break;
          }
          case 'spark':
            ctx.globalAlpha = a;
            ctx.strokeStyle = A.rgb(A.mix(p.col, '#ffffff', 0.5));
            ctx.lineWidth = s * 0.5;
            ctx.beginPath(); ctx.moveTo(bx, by);
            ctx.lineTo(bx - (p.vx || Math.cos(p.ang || 0)) * 0.07, by - BY(p.vy || 0, p.vz || 1) * 0.07); ctx.stroke();
            ctx.drawImage(glow(p.col), bx - s * 1.5, by - s * 1.5, s * 3, s * 3);
            break;
          case 'ember':
            ctx.globalAlpha = a * (0.7 + 0.3 * Math.sin(t * 20 + p.sw));
            ctx.drawImage(glow(p.col, 1), bx - s * 1.6, by - s * 1.6, s * 3.2, s * 3.2);
            break;
          case 'flame': {
            const ss = s * (0.6 + Math.sin(k * Math.PI) * 0.9);
            ctx.globalAlpha = a * 0.75;
            ctx.drawImage(glow(p.col), bx - ss * 2, by - ss * 2.4, ss * 4, ss * 4.4);
            if (k < 0.5) { ctx.globalAlpha = a * (0.5 - k); ctx.drawImage(glow('#fff2c0', 1), bx - ss, by - ss * 1.2, ss * 2, ss * 2.2); }
            break;
          }
          case 'star':
            ctx.globalAlpha = a;
            ctx.fillStyle = A.rgb(A.mix(p.col, '#ffffff', 0.55));
            star4(ctx, bx, by, s * (0.8 + 0.3 * Math.sin(t * 6 + p.sw)), p.rot * 0.2);
            ctx.fill();
            ctx.globalAlpha = a * 0.6;
            ctx.drawImage(glow(p.col), bx - s * 1.6, by - s * 1.6, s * 3.2, s * 3.2);
            break;
          case 'rune':
            ctx.globalAlpha = a;
            ctx.strokeStyle = p.col;
            ctx.lineWidth = s * 0.16;
            drawGlyph(ctx, Math.floor(p.sw * 5), bx, by, s, 0);
            ctx.globalAlpha = a * 0.5;
            ctx.drawImage(glow(p.col), bx - s * 1.4, by - s * 1.4, s * 2.8, s * 2.8);
            break;
          case 'shard':
            ctx.globalAlpha = a * 0.92;
            ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.scale(1, 0.55 + 0.45 * Math.cos(p.rot * 1.7));
            ctx.fillStyle = p.col;
            ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.45, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.45, 0); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.55)';
            ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.45, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
            ctx.restore();
            break;
          case 'petal':
            ctx.globalAlpha = a;
            ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(p.rot * 1.3)));
            ctx.fillStyle = p.col;
            ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.55, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.4)';
            ctx.beginPath(); ctx.ellipse(-s * 0.3, -s * 0.1, s * 0.4, s * 0.2, 0, 0, TAU); ctx.fill();
            ctx.restore();
            break;
          case 'leaf':
            ctx.globalAlpha = a;
            ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(p.rot)));
            ctx.fillStyle = p.col;
            ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s * 0.7, s, 0); ctx.quadraticCurveTo(0, s * 0.7, -s, 0); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = s * 0.08;
            ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(s, 0); ctx.stroke();
            ctx.restore();
            break;
          case 'snow':
            ctx.globalAlpha = a;
            ctx.strokeStyle = p.col; ctx.lineWidth = s * 0.16;
            ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot * 0.3);
            ctx.beginPath();
            for (let j = 0; j < 3; j++) { const aa = (j / 3) * Math.PI; ctx.moveTo(-Math.cos(aa) * s, -Math.sin(aa) * s); ctx.lineTo(Math.cos(aa) * s, Math.sin(aa) * s); }
            ctx.stroke(); ctx.restore();
            break;
          case 'bubble':
            ctx.globalAlpha = a * 0.85;
            ctx.strokeStyle = p.col; ctx.lineWidth = s * 0.14;
            ctx.beginPath(); ctx.arc(bx, by, s, 0, TAU); ctx.stroke();
            ctx.fillStyle = A.rgb(p.col, 0.15); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.9)';
            ctx.beginPath(); ctx.arc(bx - s * 0.35, by - s * 0.35, s * 0.2, 0, TAU); ctx.fill();
            break;
          case 'square':
            ctx.globalAlpha = a;
            ctx.fillStyle = p.col;
            ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.round(p.rot * 2) / 2 * 0);
            ctx.fillRect(-s / 2, -s / 2, s, s);
            ctx.restore();
            break;
          case 'feather':
            ctx.globalAlpha = a;
            ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot * 0.4 + Math.sin(t * 2 + p.sw) * 0.5);
            ctx.fillStyle = p.col;
            featherPath(ctx, s * 2.2, s * 0.7); ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = s * 0.07;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, s * 2.1); ctx.stroke();
            ctx.restore();
            break;
          case 'heart':
            ctx.globalAlpha = a;
            ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.sin(t * 2 + p.sw) * 0.3);
            ctx.fillStyle = p.col; heartPath(ctx, s); ctx.fill();
            ctx.restore();
            break;
          case 'smoke': {
            const ss = s * (1 + k * 1.6);
            ctx.globalAlpha = a * 0.4;
            ctx.drawImage(glow(p.col), bx - ss, by - ss, ss * 2, ss * 2);
            break;
          }
          case 'ash':
          case 'dust':
            ctx.globalAlpha = a * 0.85;
            ctx.fillStyle = p.col;
            ctx.fillRect(bx - s / 2, by - s / 2, s, s);
            break;
          case 'drop':
            ctx.globalAlpha = a;
            ctx.fillStyle = p.col;
            ctx.beginPath(); ctx.moveTo(bx, by - s * 1.4);
            ctx.quadraticCurveTo(bx + s * 0.7, by, bx, by + s * 0.5);
            ctx.quadraticCurveTo(bx - s * 0.7, by, bx, by - s * 1.4); ctx.fill();
            break;
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    draw(ctx, host, pass) {
      this.lw = host.lw || 0.04;
      for (const l of this.layers) {
        const f = L[l.type];
        if (!f) continue;
        if (f.passes.indexOf(pass) < 0) continue;
        ctx.save();
        try { f.draw(ctx, l, this, host, pass); } catch (e) { console.error('fx', l.type, e); }
        ctx.restore();
      }
      if (this.vfx) { try { this.vfx.draw(ctx, host, pass, 1); } catch (e) { console.error('vfx', this.aura.id, pass, e); } }
      if (this.sig && this.sig[pass]) {
        ctx.save();
        try { this.sig[pass](ctx, this, host); } catch (e) { console.error('sig', this.aura.id, pass, e); }
        ctx.restore();
      }
      if (this.vfx) { try { this.vfx.draw(ctx, host, pass, 0); } catch (e) { console.error('vfx', this.aura.id, pass, e); } }
      this.drawParticles(ctx, host, pass);
    }
  }
  FX.Inst = Inst;

  // ---------- orb positions ----------
  function orbPositions(l, inst, host) {
    const o = l.o, n = o.n || 1, r = o.r === undefined ? 2 : o.r, t = inst.t;
    const out = [];
    const tilt = o.tilt || 0;
    for (let i = 0; i < n; i++) {
      const ang = t * (o.sp === undefined ? 1 : o.sp) + (i / n) * TAU;
      const ct = Math.cos(tilt + (n > 6 ? (i % 3) * 0.5 : 0)), stt = Math.sin(tilt + (n > 6 ? (i % 3) * 0.5 : 0));
      out.push({
        x: host.x + Math.cos(ang) * r,
        y: host.y + Math.sin(ang) * r * ct,
        z: host.z + (o.h || 3) + Math.sin(ang) * r * stt + (o.bob || 0.15) * Math.sin(t * 2 + i * 1.7),
        ang, i,
      });
    }
    return out;
  }

  // ---------- layer renderers ----------
  const L = {};
  const lighter = (ctx) => (ctx.globalCompositeOperation = 'lighter');

  L.glow = {
    passes: ['ground', 'back', 'front'],
    draw(ctx, l, I, h, pass) {
      const o = l.o, s = o.s || 1, a = (o.a || 0.4) * (o.pulse ? 0.8 + 0.2 * Math.sin(I.t * o.pulse) : 1);
      const col = pickCol(o.c, I.aura, 0, I.t);
      lighter(ctx);
      if (pass === 'ground') {
        ctx.translate(h.x, BY(h.y, h.z)); ctx.scale(1, S);
        const r = 2.8 * s;
        ctx.globalAlpha = a * 0.55;
        ctx.drawImage(glow(col), -r, -r, r * 2, r * 2);
      } else if (pass === 'back') {
        const r = 2.6 * s;
        ctx.globalAlpha = a;
        ctx.drawImage(glow(col), h.x - r, BY(h.y, h.z + 2.5) - r, r * 2, r * 2);
      } else {
        const r = 1.9 * s;
        ctx.globalAlpha = a * 0.22;
        ctx.drawImage(glow(col), h.x - r, BY(h.y, h.z + 2.5) - r, r * 2, r * 2);
      }
    },
  };

  L.ring = {
    passes: ['ground'],
    draw(ctx, l, I, h) {
      const o = l.o, t = I.t;
      const r = (o.r || 2.4) * (o.pulse ? 1 + 0.05 * Math.sin(t * 3) : 1);
      const w = o.w || 0.1, a = o.a || 0.55, n = o.n || 0, rot = t * (o.sp === undefined ? 0.5 : o.sp);
      ctx.translate(h.x, BY(h.y, h.z + (o.z || 0.05)));
      ctx.scale(1, S);
      lighter(ctx);
      const path = () => {
        ctx.beginPath();
        if (n > 0) {
          const seg = TAU / n;
          for (let i = 0; i < n; i++) { const a0 = rot + i * seg; ctx.moveTo(Math.cos(a0) * r, Math.sin(a0) * r); ctx.arc(0, 0, r, a0, a0 + seg * 0.62); }
        } else ctx.arc(0, 0, r, 0, TAU);
      };
      if (o.c === 'rainbow') {
        const segN = 36;
        for (let i = 0; i < segN; i++) {
          const a0 = rot + (i / segN) * TAU;
          const col = rainbowHex(i * 10 + t * 60);
          ctx.strokeStyle = A.rgb(col, a * 0.3); ctx.lineWidth = w * 4;
          ctx.beginPath(); ctx.arc(0, 0, r, a0, a0 + TAU / segN + 0.01); ctx.stroke();
          ctx.strokeStyle = A.rgb(col, a); ctx.lineWidth = w;
          ctx.beginPath(); ctx.arc(0, 0, r, a0, a0 + TAU / segN + 0.01); ctx.stroke();
        }
      } else {
        const col = pickCol(o.c, I.aura, 0, t);
        ctx.strokeStyle = A.rgb(col, a * 0.28); ctx.lineWidth = w * 4; path(); ctx.stroke();
        ctx.strokeStyle = A.rgb(A.mix(col, '#ffffff', 0.25), a); ctx.lineWidth = w; path(); ctx.stroke();
        if (o.runes) {
          ctx.strokeStyle = A.rgb(col, a);
          ctx.lineWidth = 0.05;
          for (let i = 0; i < o.runes; i++) {
            const ang = -rot * 0.5 + (i / o.runes) * TAU;
            drawGlyph(ctx, i * 3 + 1, Math.cos(ang) * (r - 0.5), Math.sin(ang) * (r - 0.5), 0.38, ang + Math.PI / 2);
          }
        }
      }
    },
  };

  L.sigil = {
    passes: ['ground'],
    draw(ctx, l, I, h) {
      const o = l.o, t = I.t, r = o.r || 3.4, pts = o.pts || 6, rot = t * (o.sp || 0.3);
      const col = pickCol(o.c, I.aura, 0, t);
      const a = (o.a || 0.6) * (0.85 + 0.15 * Math.sin(t * 2));
      ctx.translate(h.x, BY(h.y, h.z + 0.04));
      ctx.scale(1, S);
      lighter(ctx);
      const st = (alpha, w) => { ctx.strokeStyle = A.rgb(col, alpha); ctx.lineWidth = w; };
      // glow underlay
      ctx.globalAlpha = 0.35 * a;
      ctx.drawImage(glow(col), -r * 1.1, -r * 1.1, r * 2.2, r * 2.2);
      ctx.globalAlpha = 1;
      st(a * 0.3, 0.3); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
      st(a, 0.07); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r * 0.87, 0, TAU); ctx.stroke();
      // glyph band
      ctx.save(); ctx.rotate(-rot * 0.6);
      st(a * 0.9, 0.045);
      const gn = pts * 3;
      for (let i = 0; i < gn; i++) {
        const ang = (i / gn) * TAU;
        drawGlyph(ctx, i * 7 + pts, Math.cos(ang) * r * 0.935, Math.sin(ang) * r * 0.935, r * 0.075, ang + Math.PI / 2);
      }
      ctx.restore();
      // star polygon(s)
      const step = pts >= 7 ? 3 : 2;
      const starPoly = (rr, rr2, rotA) => {
        ctx.beginPath();
        if (o.flower) {
          for (let i = 0; i < pts; i++) {
            const ang = rotA + (i / pts) * TAU;
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(Math.cos(ang - 0.5) * rr, Math.sin(ang - 0.5) * rr, Math.cos(ang) * rr, Math.sin(ang) * rr);
            ctx.quadraticCurveTo(Math.cos(ang + 0.5) * rr, Math.sin(ang + 0.5) * rr, 0, 0);
          }
          return;
        }
        for (let i = 0; i <= pts; i++) {
          const ang = rotA + ((i * step) / pts) * TAU;
          if (i === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr); else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
        }
        void rr2;
      };
      st(a, 0.06); starPoly(r * 0.87, 0, rot); ctx.stroke();
      // nodes
      for (let i = 0; i < pts; i++) {
        const ang = rot + (i / pts) * TAU;
        ctx.beginPath(); ctx.arc(Math.cos(ang) * r * 0.87, Math.sin(ang) * r * 0.87, r * 0.05, 0, TAU); ctx.stroke();
      }
      const layers = o.layers || 1;
      for (let k = 1; k < layers + 1; k++) {
        const rr = r * (0.62 - k * 0.13);
        if (rr <= 0.2) break;
        st(a * 0.85, 0.05);
        ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke();
        ctx.save(); ctx.rotate(-rot * (1 + k * 0.4));
        ctx.setLineDash([0.25, 0.18]);
        ctx.beginPath(); ctx.arc(0, 0, rr + 0.2, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
        if (k === 1) { starPoly(rr, 0, 0); ctx.stroke(); }
        ctx.restore();
      }
    },
  };

  L.orb = {
    passes: ['back', 'front'],
    draw(ctx, l, I, h, pass) {
      const o = l.o, t = I.t, sz = o.sz || 0.4, type = o.t || 'orb';
      const pos = orbPositions(l, I, h);
      for (const p of pos) {
        const front = (o.r === 0) ? true : p.y >= h.y;
        if (type === 'ring') { drawGyro(ctx, l, I, h, pass, p); continue; }
        if ((pass === 'front') !== front) continue;
        const col = pickCol(o.c, I.aura, p.i, t);
        const bx = p.x, by = BY(p.y, p.z);
        // trails
        if ((o.trail || type === 'wisp') && l.st.trails && l.st.trails[p.i]) {
          const tr = l.st.trails[p.i];
          lighter(ctx);
          for (let k = 0; k < tr.length; k++) {
            const q = tr[k], f = k / tr.length;
            ctx.globalAlpha = f * 0.5;
            const s2 = sz * (0.4 + f * 0.9);
            ctx.drawImage(glow(col), q[0] - s2 * 1.5, BY(q[1], q[2]) - s2 * 1.5, s2 * 3, s2 * 3);
          }
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = 'source-over';
        }
        drawOrbObject(ctx, type, bx, by, p, sz, col, l, I, h);
      }
    },
  };

  function drawOrbObject(ctx, type, bx, by, p, sz, col, l, I, h) {
    const t = I.t;
    switch (type) {
      case 'orb':
      case 'wisp':
        lighter(ctx);
        ctx.globalAlpha = 0.85;
        ctx.drawImage(glow(col), bx - sz * 3, by - sz * 3, sz * 6, sz * 6);
        ctx.globalAlpha = 1;
        ctx.drawImage(glow('#ffffff', 1), bx - sz, by - sz, sz * 2, sz * 2);
        ctx.globalCompositeOperation = 'source-over';
        break;
      case 'star':
        lighter(ctx);
        ctx.globalAlpha = 0.8;
        ctx.drawImage(glow(col), bx - sz * 3, by - sz * 3, sz * 6, sz * 6);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        star4(ctx, bx, by, sz * 1.3 * (0.85 + 0.15 * Math.sin(t * 5 + p.i)), t * 0.5); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        break;
      case 'rock': case 'shard': case 'crystal': case 'prism': case 'mirror': case 'cube': {
        const mesh = l.st.meshes[p.i % l.st.meshes.length];
        const m = M.chain(M.t(p.x, p.y, p.z), M.rz(t * 1.3 + p.i), M.rx(t * 0.9 + p.i * 2), type === 'mirror' ? M.ry(t * 0.4) : M.id());
        let c = A.hex(col);
        if (type === 'prism') c = A.hex(rainbowHex(t * 80 + p.i * 60));
        const list = [];
        const e = type === 'rock' ? 0 : type === 'cube' ? 0.15 : 0.45;
        if (type !== 'rock' && type !== 'cube') {
          lighter(ctx); ctx.globalAlpha = 0.5;
          ctx.drawImage(glow(A.toHex(c)), bx - sz * 2.4, by - sz * 2.4, sz * 4.8, sz * 4.8);
          ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        }
        R.emit(list, mesh, m, { c, e, ol: l.o.edge ? 2.6 : type === 'cube' ? 0.5 : 0.8, a: type === 'mirror' ? 0.85 : 1 });
        R.drawList(ctx, list, I.lw);
        if (l.o.edge) {
          lighter(ctx);
          ctx.strokeStyle = A.rgb(I.aura.c[1], 0.8); ctx.lineWidth = 0.05;
          for (const f of list) { ctx.beginPath(); const q = f.pts; ctx.moveTo(q[0], q[1]); for (let k = 2; k < q.length; k += 2) ctx.lineTo(q[k], q[k + 1]); ctx.closePath(); ctx.stroke(); }
          ctx.globalCompositeOperation = 'source-over';
        }
        break;
      }
      case 'moon': {
        lighter(ctx); ctx.globalAlpha = 0.6;
        ctx.drawImage(glow(col), bx - sz * 3, by - sz * 3, sz * 6, sz * 6);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        const g = ctx.createRadialGradient(bx - sz * 0.3, by - sz * 0.3, sz * 0.1, bx, by, sz);
        g.addColorStop(0, '#ffffff'); g.addColorStop(1, A.rgb(A.mix(col, '#8890b0', 0.4)));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, sz, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(80,90,130,0.35)';
        ctx.beginPath(); ctx.arc(bx + sz * 0.3, by - sz * 0.15, sz * 0.22, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(bx - sz * 0.25, by + sz * 0.35, sz * 0.14, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(10,14,40,0.55)';
        ctx.beginPath(); ctx.arc(bx, by, sz, -1.2, 1.2); ctx.arc(bx + sz * 0.55, by, sz * 0.85, 1.4, -1.4, true); ctx.fill();
        break;
      }
      case 'planet': {
        lighter(ctx); ctx.globalAlpha = 0.45;
        ctx.drawImage(glow(col), bx - sz * 2.6, by - sz * 2.6, sz * 5.2, sz * 5.2);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        const ringed = p.i % 2 === 0;
        if (ringed) { ctx.strokeStyle = A.rgb(A.mix(col, '#ffffff', 0.5), 0.75); ctx.lineWidth = sz * 0.12; ctx.beginPath(); ctx.ellipse(bx, by, sz * 1.8, sz * 0.5, -0.35, Math.PI, TAU); ctx.stroke(); }
        const g = ctx.createRadialGradient(bx - sz * 0.4, by - sz * 0.4, sz * 0.1, bx, by, sz);
        g.addColorStop(0, A.rgb(A.mix(col, '#ffffff', 0.6))); g.addColorStop(0.6, col); g.addColorStop(1, A.rgb(A.mul(col, 0.35)));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, sz, 0, TAU); ctx.fill();
        ctx.strokeStyle = A.rgb(A.mul(col, 0.7), 0.5); ctx.lineWidth = sz * 0.1;
        ctx.beginPath(); ctx.ellipse(bx, by - sz * 0.2, sz * 0.92, sz * 0.18, 0, 0, Math.PI); ctx.stroke();
        if (ringed) { ctx.strokeStyle = A.rgb(A.mix(col, '#ffffff', 0.5), 0.85); ctx.lineWidth = sz * 0.12; ctx.beginPath(); ctx.ellipse(bx, by, sz * 1.8, sz * 0.5, -0.35, 0, Math.PI); ctx.stroke(); }
        break;
      }
      case 'sun': {
        lighter(ctx);
        ctx.globalAlpha = 0.7;
        ctx.drawImage(glow(col), bx - sz * 6, by - sz * 6, sz * 12, sz * 12);
        // corona spikes
        ctx.globalAlpha = 0.55;
        const n = 14;
        ctx.fillStyle = A.rgb(col, 0.8);
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const a = t * 0.4 + (i / n) * TAU;
          const len = sz * (1.9 + 0.6 * Math.sin(t * 3 + i * 1.3));
          ctx.moveTo(bx + Math.cos(a - 0.12) * sz * 0.9, by + Math.sin(a - 0.12) * sz * 0.9);
          ctx.lineTo(bx + Math.cos(a) * len, by + Math.sin(a) * len);
          ctx.lineTo(bx + Math.cos(a + 0.12) * sz * 0.9, by + Math.sin(a + 0.12) * sz * 0.9);
        }
        ctx.fill();
        ctx.globalAlpha = 1;
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, sz);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, A.rgb(A.mix(col, '#ffffff', 0.5))); g.addColorStop(1, col);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, sz, 0, TAU); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        break;
      }
      case 'eye': {
        const blink = Math.max(0, Math.sin(t * 0.7 + p.i * 2.3)) > 0.985 ? 0.1 : 1;
        lighter(ctx); ctx.globalAlpha = 0.5;
        ctx.drawImage(glow(col), bx - sz * 2.5, by - sz * 2.5, sz * 5, sz * 5);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.translate(bx, by); ctx.scale(1, blink);
        ctx.fillStyle = '#f4ecff';
        ctx.beginPath(); ctx.moveTo(-sz * 1.2, 0); ctx.quadraticCurveTo(0, -sz * 1.1, sz * 1.2, 0); ctx.quadraticCurveTo(0, sz * 1.1, -sz * 1.2, 0); ctx.fill();
        ctx.strokeStyle = A.rgb(col); ctx.lineWidth = sz * 0.12; ctx.stroke();
        const lx = (h.x - p.x) * 0.06, ly = 0.15 * sz;
        const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, sz * 0.5);
        g.addColorStop(0, A.rgb(A.mix(col, '#ffffff', 0.4))); g.addColorStop(1, col);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, sz * 0.48, 0, TAU); ctx.fill();
        ctx.fillStyle = '#0a0410'; ctx.beginPath(); ctx.ellipse(lx, ly, sz * 0.1, sz * 0.36, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(lx - sz * 0.15, ly - sz * 0.15, sz * 0.08, 0, TAU); ctx.fill();
        ctx.restore();
        break;
      }
      case 'gear': {
        ctx.save(); ctx.translate(bx, by); ctx.rotate(t * (p.i % 2 ? -1 : 1));
        const teeth = 10;
        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const a0 = (i / (teeth * 2)) * TAU, a1 = ((i + 1) / (teeth * 2)) * TAU;
          const rr = i % 2 ? sz * 0.78 : sz;
          ctx.arc(0, 0, rr, a0, a1);
        }
        ctx.closePath();
        ctx.moveTo(sz * 0.3, 0); ctx.arc(0, 0, sz * 0.3, 0, TAU, true);
        const g = ctx.createLinearGradient(-sz, -sz, sz, sz);
        g.addColorStop(0, A.rgb(A.mix(col, '#ffffff', 0.4))); g.addColorStop(1, A.rgb(A.mul(col, 0.6)));
        ctx.fillStyle = g; ctx.fill('evenodd');
        ctx.strokeStyle = A.rgb(A.mul(col, 0.4)); ctx.lineWidth = sz * 0.06; ctx.stroke();
        ctx.restore();
        lighter(ctx); ctx.globalAlpha = 0.3;
        ctx.drawImage(glow(col), bx - sz * 2, by - sz * 2, sz * 4, sz * 4);
        break;
      }
      case 'feather':
        ctx.save(); ctx.translate(bx, by); ctx.rotate(p.ang + Math.PI / 2);
        ctx.fillStyle = col; featherPath(ctx, sz * 2, sz * 0.7); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = sz * 0.06; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, sz * 1.9); ctx.stroke();
        ctx.restore();
        break;
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawGyro(ctx, l, I, h, pass, p) {
    const o = l.o, t = I.t, col = pickCol(o.c, I.aura, p.i, t), r = o.sz || 2.4;
    lighter(ctx);
    const tx = t * (0.7 + p.i * 0.35) + p.i, ty = t * (0.45 + p.i * 0.2) + p.i * 2;
    ring3d(ctx, h.x, h.y, h.z + (o.h || 2.6), r, tx, ty, col, 0.25, 0.3, pass, h.y);
    ring3d(ctx, h.x, h.y, h.z + (o.h || 2.6), r, tx, ty, A.toHex(A.mix(col, '#ffffff', 0.5)), 0.95, 0.07, pass, h.y);
    ctx.globalCompositeOperation = 'source-over';
  }

  L.halo = {
    passes: ['back', 'front'],
    draw(ctx, l, I, h, pass) {
      const o = l.o, t = I.t, type = o.t || 'ring';
      const col = pickCol(o.c, I.aura, 0, t);
      const zH = h.z + 4.35 + (o.z || 0.5);
      const cx = h.x, cy = BY(h.y, zH);
      const hb = 0.08 * Math.sin(t * 2);
      lighter(ctx);
      switch (type) {
        case 'ring': case 'double': case 'triple': {
          const rings = type === 'ring' ? [[0.85, 0, 0, 0]] : type === 'double' ? [[0.85, 0, 0, 0], [1.15, 0.35, 0, 0]] : [[0.8, 0, 0.25, 0], [1.1, 0.35, -0.25, 0.3], [1.4, 0.7, 0.15, -0.3]];
          for (const [rr, dz, tx, ty] of rings) {
            const ttx = tx ? tx * Math.sin(t * 0.8) : 0, tty = ty ? ty * Math.cos(t * 0.6) : 0;
            ring3d(ctx, h.x, h.y, zH + dz + hb, rr, ttx, tty, col, 0.3, 0.3, pass, h.y, 40);
            ring3d(ctx, h.x, h.y, zH + dz + hb, rr, ttx, tty, A.toHex(A.mix(col, '#ffffff', 0.55)), 1, 0.09, pass, h.y, 40);
          }
          break;
        }
        case 'crown': {
          const n = 7, r = 0.78;
          const ice = o.ice, dark = o.dark;
          ring3d(ctx, h.x, h.y, zH - 0.25, r, 0, 0, col, 0.9, 0.12, pass, h.y, 32);
          ctx.globalCompositeOperation = dark ? 'source-over' : 'lighter';
          for (let i = 0; i < n; i++) {
            const a = (i / n) * TAU + t * 0.4;
            const wy = h.y + Math.sin(a) * r;
            if ((pass === 'front') !== (wy >= h.y)) continue;
            const wx = h.x + Math.cos(a) * r;
            const hh = (i % 2 ? 0.55 : 0.85) * (ice ? 1.3 : 1);
            const b1x = h.x + Math.cos(a - 0.3) * r, b1y = h.y + Math.sin(a - 0.3) * r;
            const b2x = h.x + Math.cos(a + 0.3) * r, b2y = h.y + Math.sin(a + 0.3) * r;
            ctx.beginPath();
            ctx.moveTo(b1x, BY(b1y, zH - 0.25)); ctx.lineTo(wx, BY(wy, zH + hh)); ctx.lineTo(b2x, BY(b2y, zH - 0.25)); ctx.closePath();
            ctx.fillStyle = dark ? '#140a22' : A.rgb(col, 0.8);
            ctx.fill();
            ctx.strokeStyle = A.rgb(A.mix(col, '#ffffff', 0.5), 0.9); ctx.lineWidth = 0.05; ctx.stroke();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.9;
            ctx.drawImage(glow(dark ? col : '#ffffff', 1), wx - 0.25, BY(wy, zH + hh) - 0.25, 0.5, 0.5);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = dark ? 'source-over' : 'lighter';
          }
          break;
        }
        case 'sun': {
          if (pass !== 'back') break;
          const r = 1.9, n = 16;
          const sy = BY(h.y, h.z + 4.0);
          ctx.globalAlpha = 0.5;
          ctx.drawImage(glow(col), cx - r * 1.6, sy - r * 1.6, r * 3.2, r * 3.2);
          ctx.globalAlpha = 0.65;
          ctx.fillStyle = A.rgb(col, 0.7);
          ctx.beginPath();
          for (let i = 0; i < n; i++) {
            const a = t * 0.25 + (i / n) * TAU;
            const len = r * (i % 2 ? 0.75 : 1) * (0.9 + 0.1 * Math.sin(t * 3 + i));
            ctx.moveTo(cx + Math.cos(a - 0.09) * 0.8, sy + Math.sin(a - 0.09) * 0.8);
            ctx.lineTo(cx + Math.cos(a) * len, sy + Math.sin(a) * len);
            ctx.lineTo(cx + Math.cos(a + 0.09) * 0.8, sy + Math.sin(a + 0.09) * 0.8);
          }
          ctx.fill();
          break;
        }
        case 'crescent': {
          if (pass !== 'back') break;
          const sy = BY(h.y, h.z + 4.2), r = 1.05;
          ctx.globalAlpha = 0.6;
          ctx.drawImage(glow(col), cx - 2.4, sy - 2.4, 4.8, 4.8);
          ctx.globalAlpha = 1;
          ctx.fillStyle = A.rgb(A.mix(col, '#ffffff', 0.5), 0.95);
          ctx.beginPath(); ctx.arc(cx, sy, r, 0.6, TAU - 0.6 + 0.0001, false); ctx.arc(cx + 0.45, sy - 0.1, r * 0.85, TAU - 0.9, 0.9, true); ctx.closePath(); ctx.fill();
          break;
        }
        case 'eclipse': {
          if (pass !== 'back') break;
          const sy = BY(h.y, h.z + 3.8), r = 1.55;
          ctx.globalAlpha = 0.9;
          ctx.drawImage(glow(col), cx - r * 3, sy - r * 3, r * 6, r * 6);
          ctx.globalAlpha = 0.8;
          ctx.strokeStyle = A.rgb(col, 0.8);
          ctx.lineWidth = 0.06;
          for (let i = 0; i < 40; i++) {
            const a = (i / 40) * TAU + t * 0.1;
            const len = r * (1.15 + 0.35 * A.noise1(i * 3.1 + t * 2));
            ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r, sy + Math.sin(a) * r); ctx.lineTo(cx + Math.cos(a) * len, sy + Math.sin(a) * len); ctx.stroke();
          }
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = '#05030a';
          ctx.beginPath(); ctx.arc(cx, sy, r, 0, TAU); ctx.fill();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = A.rgb(A.mix(col, '#ffffff', 0.6), 1); ctx.lineWidth = 0.08;
          ctx.beginPath(); ctx.arc(cx, sy, r, 0, TAU); ctx.stroke();
          break;
        }
        case 'broken': {
          const segs = [[0.2, 1.6], [2.0, 3.4], [3.9, 5.8]];
          const m = M.id();
          void m;
          for (const [a0, a1] of segs) {
            ctx.strokeStyle = A.rgb(col, 0.95); ctx.lineWidth = 0.1;
            ctx.beginPath();
            let started = false;
            for (let k = 0; k <= 12; k++) {
              const a = a0 + (a1 - a0) * (k / 12) + t * 0.2;
              const wy = h.y + Math.sin(a) * 0.95;
              const inPass = (pass === 'front') === (wy >= h.y);
              const X = h.x + Math.cos(a) * 0.95, Y = BY(wy, zH + hb + Math.sin(a * 2) * 0.05);
              if (inPass) { if (!started) { ctx.moveTo(X, Y); started = true; } else ctx.lineTo(X, Y); } else started = false;
            }
            ctx.stroke();
          }
          if (pass === 'front') {
            for (let i = 0; i < 3; i++) {
              const a = 1.8 + i * 2 + t * 0.2;
              const X = h.x + Math.cos(a) * 1.15, Y = BY(h.y + Math.sin(a) * 1.15, zH + 0.3 + Math.sin(t * 2 + i) * 0.15);
              ctx.fillStyle = A.rgb(col, 0.9);
              ctx.beginPath(); ctx.moveTo(X, Y - 0.18); ctx.lineTo(X + 0.08, Y); ctx.lineTo(X, Y + 0.18); ctx.lineTo(X - 0.08, Y); ctx.fill();
            }
          }
          break;
        }
        case 'leaves': case 'petals': case 'stars': {
          const n = type === 'stars' ? 5 : 9;
          for (let i = 0; i < n; i++) {
            const a = (i / n) * TAU + t * (type === 'stars' ? 1 : 0.3);
            const wy = h.y + Math.sin(a) * 0.9;
            if ((pass === 'front') !== (wy >= h.y)) continue;
            const X = h.x + Math.cos(a) * 0.9, Y = BY(wy, zH - 0.2 + (type === 'stars' ? Math.sin(t * 2 + i) * 0.15 : 0));
            if (type === 'stars') {
              ctx.fillStyle = '#ffffff'; star4(ctx, X, Y, 0.22, t); ctx.fill();
              ctx.globalAlpha = 0.7; ctx.drawImage(glow(col), X - 0.5, Y - 0.5, 1, 1); ctx.globalAlpha = 1;
            } else {
              ctx.globalCompositeOperation = 'source-over';
              ctx.save(); ctx.translate(X, Y); ctx.rotate(a + Math.PI / 2);
              ctx.fillStyle = type === 'leaves' ? (i % 2 ? col : A.rgb(A.mul(col, 0.75))) : (i % 2 ? col : '#ffffff');
              ctx.beginPath(); ctx.ellipse(0, 0, 0.28, 0.14, 0, 0, TAU); ctx.fill();
              ctx.restore();
              ctx.globalCompositeOperation = 'lighter';
            }
          }
          break;
        }
        case 'clock': {
          if (pass !== 'back') break;
          const sy = BY(h.y, h.z + 4.0), r = 1.25;
          ctx.globalAlpha = 0.4; ctx.drawImage(glow(col), cx - r * 2, sy - r * 2, r * 4, r * 4); ctx.globalAlpha = 1;
          ctx.strokeStyle = A.rgb(col, 0.9); ctx.lineWidth = 0.07;
          ctx.beginPath(); ctx.arc(cx, sy, r, 0, TAU); ctx.stroke();
          for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 0.82, sy + Math.sin(a) * r * 0.82); ctx.lineTo(cx + Math.cos(a) * r * 0.95, sy + Math.sin(a) * r * 0.95); ctx.stroke(); }
          ctx.beginPath(); ctx.moveTo(cx, sy); ctx.lineTo(cx + Math.cos(t * 2) * r * 0.75, sy + Math.sin(t * 2) * r * 0.75); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(cx, sy); ctx.lineTo(cx + Math.cos(t * 0.2) * r * 0.5, sy + Math.sin(t * 0.2) * r * 0.5); ctx.stroke();
          break;
        }
        case 'infinity': {
          if (pass !== 'front') break;
          const sy = cy + 0.1;
          ctx.strokeStyle = A.rgb(col, 0.9); ctx.lineWidth = 0.08;
          ctx.beginPath();
          for (let k = 0; k <= 60; k++) {
            const s = (k / 60) * TAU;
            const d = 1 + Math.sin(s) * Math.sin(s);
            const X = cx + (Math.cos(s) / d) * 1.0, Y = sy + ((Math.sin(s) * Math.cos(s)) / d) * 0.7;
            if (k === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
          }
          ctx.stroke();
          const s = t * 2, d = 1 + Math.sin(s) * Math.sin(s);
          ctx.drawImage(glow('#ffffff', 1), cx + (Math.cos(s) / d) - 0.3, sy + ((Math.sin(s) * Math.cos(s)) / d) * 0.7 - 0.3, 0.6, 0.6);
          break;
        }
      }
    },
  };

  // wings
  L.wings = {
    passes: ['back', 'front'],
    draw(ctx, l, I, h, pass) {
      const facingAway = Math.sin(h.yaw === undefined ? Math.PI / 2 : h.yaw) < -0.25;
      if ((pass === 'front') !== facingAway) return;
      const o = l.o, t = I.t, sz = o.sz || 1, type = o.t || 'feather';
      const flap = Math.sin(t * (o.flap || 1.2) * 2) * 0.16;
      const rootY = BY(h.y, h.z + 3.35);
      const sets = type === 'seraph' ? [[-0.55, 0.85], [0, 1], [0.6, 0.8]] : [[0, 1]];
      for (const [rotOff, scl] of sets) {
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(h.x + side * 0.3, rootY);
          ctx.scale(side * sz * scl, sz * scl);
          ctx.rotate(-(flap + rotOff * 1.0) * 1);
          drawWing(ctx, type, I, l, t, side);
          ctx.restore();
        }
      }
    },
  };
  function drawWing(ctx, type, I, l, t, side) {
    const aura = I.aura;
    const col = pickCol(l.o.c, aura, side > 0 ? 1 : 0, t);
    const c2 = aura.c[1], c3 = aura.c[2];
    if (type === 'energy') {
      lighter(ctx);
      const g = ctx.createLinearGradient(0, 0, 3.6, -1.5);
      g.addColorStop(0, A.rgb(col, 0.65)); g.addColorStop(1, A.rgb(col, 0.05));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(1.2, -2.6, 3.2, -2.8, 3.9, -2.2);
      ctx.bezierCurveTo(3.4, -0.8, 2.6, 0.6, 2.4, 1.8);
      ctx.bezierCurveTo(1.6, 1.2, 0.8, 1.0, 0, 0.5);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = A.rgb(A.mix(col, '#ffffff', 0.6), 0.9); ctx.lineWidth = 0.06; ctx.stroke();
      // flowing filaments
      ctx.lineWidth = 0.04;
      for (let k = 0; k < 5; k++) {
        const u = ((t * 0.5 + k / 5) % 1);
        ctx.strokeStyle = A.rgb('#ffffff', 0.5 * (1 - u));
        ctx.beginPath();
        ctx.moveTo(0.1, 0.1);
        ctx.quadraticCurveTo(1.5 + k * 0.3, -1.6 + k * 0.5, 3.6 - k * 0.3, -2.0 + k * 0.85);
        ctx.setLineDash([0.3, 0.4]); ctx.lineDashOffset = -t * 2 - k;
        ctx.stroke(); ctx.setLineDash([]);
      }
      return;
    }
    if (type === 'crystal') {
      lighter(ctx);
      const shards = [[0.1, -0.2, 3.8, -2.6, 0.32], [0.1, 0, 4.1, -1.2, 0.3], [0.1, 0.1, 3.6, 0.2, 0.28], [0.1, 0.2, 2.8, 1.3, 0.26], [0.1, 0.25, 1.9, 2.0, 0.22]];
      for (const [x0, y0, x1, y1, w] of shards) {
        const dx = x1 - x0, dy = y1 - y0, L0 = Math.hypot(dx, dy), nx = -dy / L0 * w, ny = dx / L0 * w;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + dx * 0.7 + nx, y0 + dy * 0.7 + ny); ctx.lineTo(x1, y1); ctx.lineTo(x0 + dx * 0.7 - nx, y0 + dy * 0.7 - ny); ctx.closePath();
        ctx.fillStyle = A.rgb(col, 0.35); ctx.fill();
        ctx.strokeStyle = A.rgb(A.mix(col, '#ffffff', 0.7), 0.95); ctx.lineWidth = 0.05; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.strokeStyle = A.rgb('#ffffff', 0.5); ctx.stroke();
      }
      ctx.globalAlpha = 0.4; ctx.drawImage(glow(col), 0, -2.5, 4, 4); ctx.globalAlpha = 1;
      return;
    }
    if (type === 'butterfly') {
      const fl = 0.75 + 0.25 * Math.sin(t * 9);
      ctx.scale(fl, 1);
      const g = ctx.createRadialGradient(0.5, -0.5, 0.2, 1.5, -1, 3);
      g.addColorStop(0, A.rgb(c2, 0.95)); g.addColorStop(1, A.rgb(col, 0.85));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(0.5, -3, 3.6, -3.4, 3.2, -1.2); ctx.bezierCurveTo(3, -0.2, 1.4, 0.1, 0, 0); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0.1); ctx.bezierCurveTo(2.4, 0.2, 2.6, 2.4, 1.2, 2.2); ctx.bezierCurveTo(0.4, 2, 0.1, 1, 0, 0.1); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.05;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.arc(2.2, -1.6, 0.35, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(1.3, 1.3, 0.22, 0, TAU); ctx.fill();
      lighter(ctx); ctx.globalAlpha = 0.35; ctx.drawImage(glow(col), -0.5, -3, 4.5, 5); ctx.globalAlpha = 1;
      return;
    }
    // feathered families: feather / flame / shadow / seraph / burning
    const n = 8;
    const arm = (u) => [u * 3.2, -1.7 * Math.sin(u * 1.9) + u * 0.2];
    const isFlame = type === 'flame', isShadow = type === 'shadow', isBurn = type === 'burning';
    for (let row = 0; row < 2; row++) {
      for (let k = n - 1; k >= 0; k--) {
        const u = (k + 0.5) / n;
        const [ax, ay] = arm(u);
        const len = (row === 0 ? 1.4 + u * 1.9 : 0.9 + u * 0.8) * (isFlame ? 1.1 + 0.12 * Math.sin(t * 8 + k) : 1);
        const ang = 0.15 + u * 0.75 + (row ? -0.1 : 0);
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(-ang);
        const w = row === 0 ? 0.42 : 0.34;
        if (isFlame) {
          lighter(ctx);
          const g = ctx.createLinearGradient(0, 0, 0, len);
          g.addColorStop(0, A.rgb(c2, 0.9)); g.addColorStop(0.5, A.rgb(col, 0.75)); g.addColorStop(1, A.rgb(c3 || col, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(-w, 0);
          ctx.quadraticCurveTo(-w * 0.8 + Math.sin(t * 9 + k) * 0.12, len * 0.6, Math.sin(t * 7 + k) * 0.2, len);
          ctx.quadraticCurveTo(w * 0.8, len * 0.6, w, 0);
          ctx.fill();
        } else {
          const base = isShadow ? '#120c18' : col;
          const g = ctx.createLinearGradient(0, 0, 0, len);
          if (isBurn) { g.addColorStop(0, base); g.addColorStop(0.65, A.rgb(A.mix(base, c3, 0.5))); g.addColorStop(1, A.rgb(c3, 0.9)); }
          else { g.addColorStop(0, A.rgb(row ? A.mix(base, '#ffffff', 0.25) : base)); g.addColorStop(1, A.rgb(A.mul(base, isShadow ? 1 : 0.82))); }
          ctx.fillStyle = g;
          featherPath(ctx, len, w);
          ctx.fill();
          ctx.strokeStyle = isShadow ? A.rgb(pickCol(0, aura, 0, t), 0.7) : 'rgba(0,0,0,0.18)';
          ctx.lineWidth = isShadow ? 0.05 : 0.03;
          ctx.stroke();
          if (!isShadow) { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len * 0.95); ctx.stroke(); }
          if (isBurn && row === 0) {
            lighter(ctx); ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 10 + k);
            ctx.drawImage(glow(c3, 1), -0.4, len - 0.5, 0.8, 0.8); ctx.globalAlpha = 1;
          }
        }
        ctx.restore();
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    // arm bone
    if (!isFlame) {
      ctx.strokeStyle = isShadow ? '#2a2034' : A.rgb(A.mix(col, '#ffffff', 0.4));
      ctx.lineWidth = 0.22; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0);
      for (let k = 1; k <= 10; k++) { const [ax, ay] = arm(k / 10); ctx.lineTo(ax, ay); }
      ctx.stroke();
    }
    lighter(ctx);
    ctx.globalAlpha = isShadow ? 0.35 : 0.3;
    ctx.drawImage(glow(isShadow ? aura.c[0] : col), -0.5, -3, 5, 5.5);
    ctx.globalAlpha = 1;
  }

  L.pillar = {
    passes: ['back', 'front'],
    draw(ctx, l, I, h, pass) {
      const o = l.o, t = I.t, w = o.w || 1;
      const col = pickCol(o.c, I.aura, 0, t);
      let a = o.a || 0.35;
      if (o.flicker) a *= Math.random() < 0.2 ? 0.2 : 1;
      a *= 0.85 + 0.15 * Math.sin(t * 2.3);
      const top = BY(h.y, h.z + 70), bot = BY(h.y, h.z);
      lighter(ctx);
      ctx.globalAlpha = pass === 'back' ? a : a * 0.28;
      ctx.drawImage(pillarSprite(col), h.x - w * 1.4, top, w * 2.8, bot - top);
      if (pass === 'back') {
        ctx.globalAlpha = a * 0.8;
        for (let i = 0; i < 10; i++) {
          const u = (t * 0.35 + i * 0.137) % 1;
          const x = h.x + (A.hash(i * 3.3) - 0.5) * w * 1.6;
          const y = bot - u * (bot - top) * 0.6;
          ctx.strokeStyle = A.rgb(A.mix(col, '#ffffff', 0.6), 1 - u);
          ctx.lineWidth = 0.06;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 1.6); ctx.stroke();
        }
        ctx.globalAlpha = a;
        ctx.save(); ctx.translate(h.x, bot); ctx.scale(1, S);
        ctx.drawImage(glow(col), -w * 3, -w * 3, w * 6, w * 6);
        ctx.restore();
      }
    },
  };

  L.arc = {
    passes: ['front'],
    draw(ctx, l, I) {
      const st = l.st;
      if (!st.bolts) return;
      const col = pickCol(l.o.c, I.aura, 0, I.t);
      lighter(ctx);
      for (const b of st.bolts) {
        if (b.age > 0.14) continue;
        const a = 1 - b.age / 0.14;
        const p = b.pts;
        ctx.lineJoin = 'round';
        for (const [w, al, c] of [[0.32, 0.25, col], [0.12, 0.6, col], [0.045, 1, '#ffffff']]) {
          ctx.strokeStyle = A.rgb(c, al * a); ctx.lineWidth = w;
          ctx.beginPath(); ctx.moveTo(p[0], p[1]);
          for (let k = 2; k < p.length; k += 2) ctx.lineTo(p[k], p[k + 1]);
          ctx.stroke();
        }
      }
    },
  };

  L.aurora = {
    passes: ['back', 'front'],
    draw(ctx, l, I, h, pass) {
      const o = l.o, t = I.t, r = o.r || 3.4, hh = o.h || 4, N = 44;
      lighter(ctx);
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU + t * 0.15;
        const front = Math.sin(a) >= 0;
        if ((pass === 'front') !== front) continue;
        const x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r;
        const hgt = hh * (0.55 + 0.45 * Math.sin(a * 3 + t * 1.4));
        const z0 = h.z + 0.3 + 0.35 * Math.sin(a * 2 + t);
        const ci = Math.floor(((i / N) * 3 + t * 0.2) * 1) ;
        const col = pickCol(o.c, I.aura, ci, t);
        ctx.globalAlpha = (front ? 0.4 : 0.6) * (0.6 + 0.4 * Math.sin(a * 5 - t * 2));
        const top = BY(y, z0 + hgt), bot = BY(y, z0);
        ctx.drawImage(curtainSprite(col), x - 0.32, top, 0.64, bot - top);
      }
    },
  };

  L.trail = {
    passes: ['back'],
    draw(ctx, l, I, h) {
      const o = l.o, n = I.hist.length;
      if (!n) return;
      const col = pickCol(o.c, I.aura, 0, I.t);
      lighter(ctx);
      for (let i = 0; i < n; i++) {
        const hs = I.hist[i];
        const k = (i + 1) / (n + 1);
        ctx.globalAlpha = (o.a || 0.35) * k;
        ctx.save();
        if (o.ghost) ctx.translate(Math.sin(I.t * 3 + i) * 0.5 * (1 - k) * 3, 0);
        ctx.fillStyle = col;
        ctx.beginPath();
        for (const p of hs.faces) { ctx.moveTo(p[0], p[1]); for (let q = 2; q < p.length; q += 2) ctx.lineTo(p[q], p[q + 1]); ctx.closePath(); }
        ctx.fill();
        ctx.restore();
      }
    },
  };

  L.glitch = {
    passes: ['front'],
    draw(ctx, l, I, h) {
      if (!h.faces || I.glitchAmt < 0.05) return;
      const s = I.glitchAmt;
      lighter(ctx);
      for (const [dx, col] of [[-0.35 * s, '#ff2a6a'], [0.35 * s, '#2affe0']]) {
        ctx.globalAlpha = 0.6;
        ctx.save(); ctx.translate(dx + (Math.random() - 0.5) * 0.3 * s, (Math.random() - 0.5) * 0.2 * s);
        ctx.fillStyle = col;
        ctx.beginPath();
        for (const f of h.faces) { const p = f.pts; ctx.moveTo(p[0], p[1]); for (let q = 2; q < p.length; q += 2) ctx.lineTo(p[q], p[q + 1]); ctx.closePath(); }
        ctx.fill();
        ctx.restore();
      }
      // displaced blocks
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.8;
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = A.pick([I.aura.c[0], I.aura.c[1], '#ffffff', '#000000']);
        ctx.fillRect(h.x + (Math.random() - 0.5) * 4, BY(h.y, h.z + Math.random() * 5), Math.random() * 1.2, 0.12 + Math.random() * 0.2);
      }
    },
  };

  L.void = {
    passes: ['ground'],
    draw(ctx, l, I, h) {
      const o = l.o, r = o.r || 3.5, t = I.t;
      const col = pickCol(o.c === undefined ? 2 : o.c, I.aura, 0, t);
      ctx.translate(h.x, BY(h.y, h.z + 0.02));
      ctx.scale(1, S);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, A.rgb(col, (o.a || 0.5)));
      g.addColorStop(0.65, A.rgb(col, (o.a || 0.5) * 0.7));
      g.addColorStop(1, A.rgb(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
      lighter(ctx);
      for (let i = 0; i < 18; i++) {
        const a = A.hash(i * 1.3) * TAU + t * 0.05, rr = Math.sqrt(A.hash(i * 7.7)) * r * 0.8;
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + i * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.cos(a) * rr, Math.sin(a) * rr, 0.07, 0.07);
      }
    },
  };

  L.hole = {
    passes: ['back', 'front'],
    draw(ctx, l, I, h, pass) {
      const o = l.o, r = o.r || 3.4, t = I.t;
      const cx = h.x, cy = BY(h.y, h.z + 3.0);
      const col = I.aura.c[0];
      lighter(ctx);
      const disk = (half) => {
        for (let k = 0; k < 6; k++) {
          const rr = r * (0.75 + k * 0.13);
          ctx.strokeStyle = A.rgb(k < 2 ? '#ffffff' : col, 0.5 - k * 0.06);
          ctx.lineWidth = 0.22 - k * 0.02;
          ctx.beginPath();
          const off = t * (2 - k * 0.2);
          if (half === 'back') ctx.ellipse(cx, cy, rr * 1.6, rr * 0.38, -0.12, Math.PI + 0.02, TAU - 0.02);
          else ctx.ellipse(cx, cy, rr * 1.6, rr * 0.38, -0.12, 0.02, Math.PI - 0.02);
          ctx.setLineDash([0.6 + k * 0.2, 0.3]);
          ctx.lineDashOffset = -off * 2;
          ctx.stroke();
          ctx.setLineDash([]);
        }
      };
      if (pass === 'back') {
        ctx.globalAlpha = 0.8;
        ctx.drawImage(glow(col), cx - r * 2.6, cy - r * 2.6, r * 5.2, r * 5.2);
        ctx.globalAlpha = 1;
        disk('back');
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#000000';
        ctx.beginPath(); ctx.arc(cx, cy, r * 0.62, 0, TAU); ctx.fill();
        lighter(ctx);
        ctx.strokeStyle = A.rgb('#ffffff', 0.9); ctx.lineWidth = 0.08;
        ctx.beginPath(); ctx.arc(cx, cy, r * 0.64, 0, TAU); ctx.stroke();
        ctx.strokeStyle = A.rgb(col, 0.5); ctx.lineWidth = 0.3;
        ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, 0, TAU); ctx.stroke();
      } else {
        ctx.globalAlpha = 0.9;
        disk('front');
      }
    },
  };

  L.tendril = {
    passes: ['back', 'front'],
    draw(ctx, l, I, h, pass) {
      const o = l.o, n = o.n || 6, len = o.len || 4, t = I.t;
      const col = pickCol(o.c === undefined ? 2 : o.c, I.aura, 0, t);
      const tip = I.aura.c[o.vine ? 1 : 0];
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * TAU + 0.3;
        const front = Math.sin(a0) >= 0;
        if ((pass === 'front') !== front) continue;
        const pts = [];
        for (let k = 0; k <= 12; k++) {
          const u = k / 12;
          const rad = 2.0 + Math.sin(u * 3 + t * 2 + i) * 0.4 + u * 0.6;
          const a = a0 + Math.sin(t * 1.3 + i + u * 2) * 0.3;
          const z = h.z + u * len * (0.8 + 0.2 * Math.sin(t + i));
          pts.push([h.x + Math.cos(a) * rad, BY(h.y + Math.sin(a) * rad, z)]);
        }
        ctx.lineCap = 'round';
        for (let k = 0; k < 12; k++) {
          ctx.strokeStyle = o.vine ? A.rgb(A.mix(col, '#1a3a12', 0.3)) : A.rgb(col, 0.92);
          ctx.lineWidth = 0.34 * (1 - k / 13);
          ctx.beginPath(); ctx.moveTo(pts[k][0], pts[k][1]); ctx.lineTo(pts[k + 1][0], pts[k + 1][1]); ctx.stroke();
          if (o.vine && k % 3 === 1) {
            ctx.fillStyle = A.rgb(A.mix(col, '#ffffff', 0.15));
            ctx.beginPath(); ctx.ellipse(pts[k][0] + 0.2, pts[k][1], 0.24, 0.12, k, 0, TAU); ctx.fill();
          }
        }
        lighter(ctx);
        ctx.globalAlpha = 0.9;
        ctx.drawImage(glow(tip, 1), pts[12][0] - 0.35, pts[12][1] - 0.35, 0.7, 0.7);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
    },
  };

  L.helix = {
    passes: ['back', 'front'],
    draw(ctx, l, I, h, pass) {
      const o = l.o, t = I.t, r = o.r || 1.4, hh = o.h || 5, n = o.n || 2;
      lighter(ctx);
      for (let s = 0; s < n; s++) {
        const col = pickCol(o.c, I.aura, s, t);
        for (let k = 0; k < 36; k++) {
          const u = k / 36;
          const ang = t * (o.sp || 2) + k * 0.36 + (s / n) * TAU;
          const y = h.y + Math.sin(ang) * r;
          if ((pass === 'front') !== (y >= h.y)) continue;
          const x = h.x + Math.cos(ang) * r, z = h.z + u * hh;
          ctx.globalAlpha = 0.9 * (1 - u * 0.7);
          const sz = 0.22;
          ctx.drawImage(glow(col, 1), x - sz, BY(y, z) - sz, sz * 2, sz * 2);
        }
      }
    },
  };

  L.rays = {
    passes: ['back'],
    draw(ctx, l, I, h) {
      const o = l.o, t = I.t, n = o.n || 12, len = o.len || 4;
      const cx = h.x, cy = BY(h.y, h.z + 2.6);
      lighter(ctx);
      const rot = t * (o.sp === undefined ? 0.2 : o.sp);
      const multi = Array.isArray(o.c) || o.c === 'rainbow';
      if (!multi) {
        const col = pickCol(o.c, I.aura, 0, t);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, len);
        g.addColorStop(0, A.rgb(col, o.a || 0.3)); g.addColorStop(1, A.rgb(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const a = rot + (i / n) * TAU;
          const w = 0.05 + 0.03 * Math.sin(t * 2 + i);
          const L2 = len * (i % 2 ? 0.75 : 1);
          ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a - w) * L2, cy + Math.sin(a - w) * L2); ctx.lineTo(cx + Math.cos(a + w) * L2, cy + Math.sin(a + w) * L2); ctx.closePath();
        }
        ctx.fill();
      } else {
        for (let i = 0; i < n; i++) {
          const col = pickCol(o.c, I.aura, i, t);
          const a = rot + (i / n) * TAU;
          const w = 0.05;
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, len);
          g.addColorStop(0, A.rgb(col, o.a || 0.3)); g.addColorStop(1, A.rgb(col, 0));
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a - w) * len, cy + Math.sin(a - w) * len); ctx.lineTo(cx + Math.cos(a + w) * len, cy + Math.sin(a + w) * len); ctx.closePath(); ctx.fill();
        }
      }
    },
  };

  L.cloud = {
    passes: ['ground', 'front'],
    draw(ctx, l, I, h, pass) {
      const o = l.o, t = I.t, s = o.s || 1;
      const col = A.hex(o.c || '#3a4660');
      const z = h.z + 6.8;
      if (pass === 'ground') {
        ctx.translate(h.x, BY(h.y, h.z)); ctx.scale(1, S);
        ctx.fillStyle = 'rgba(10,15,30,0.22)';
        ctx.beginPath(); ctx.ellipse(0, 0, 2.6 * s, 1.6 * s, 0, 0, TAU); ctx.fill();
        return;
      }
      const puffs = [[-1.4, 0, 0.9], [-0.5, -0.35, 1.15], [0.6, -0.3, 1.05], [1.4, 0.05, 0.85], [0, 0.25, 1.0], [-0.9, 0.3, 0.7], [0.95, 0.35, 0.7]];
      const cy = BY(h.y, z) + Math.sin(t) * 0.1;
      for (const [dx, dy, r] of puffs) {
        const x = h.x + dx * s + Math.sin(t * 0.7 + dx) * 0.08, y = cy + dy * s;
        const g = ctx.createRadialGradient(x - r * 0.3 * s, y - r * 0.4 * s, r * 0.1, x, y, r * s);
        g.addColorStop(0, A.rgb(A.mix(col, '#ffffff', 0.35)));
        g.addColorStop(1, A.rgb(A.mul(col, 0.8)));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r * s, 0, TAU); ctx.fill();
      }
    },
  };

  L.vortex = {
    passes: ['back', 'front'],
    draw(ctx, l, I, h, pass) {
      const o = l.o, t = I.t, r = o.r || 3, hh = o.h || 7;
      const col = pickCol(o.c, I.aura, 0, t);
      lighter(ctx);
      const levels = 16;
      for (let k = 0; k < levels; k++) {
        const u = k / (levels - 1);
        const z = h.z + u * hh;
        const rad = r * (0.25 + 0.75 * u * u) + Math.sin(t * 2 + k) * 0.1;
        const rot = t * (4 - u * 2) + k * 0.7;
        const cy = BY(h.y, z), ry = rad * S;
        ctx.strokeStyle = A.rgb(col, 0.35 * (1 - u * 0.5));
        ctx.lineWidth = 0.08 + u * 0.06;
        ctx.beginPath();
        ctx.setLineDash([rad * 0.9, rad * 0.55]);
        ctx.lineDashOffset = -rot * rad;
        if (pass === 'front') ctx.ellipse(h.x, cy, rad, ry, 0, 0, Math.PI);
        else ctx.ellipse(h.x, cy, rad, ry, 0, Math.PI, TAU);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    },
  };

  L.serpent = {
    passes: ['back', 'front'],
    draw(ctx, l, I, h, pass) {
      const o = l.o, t = I.t, len = o.len || 18, r = o.r || 3, hh = o.h || 3, sp = o.sp || 1.2;
      const col = pickCol(o.c, I.aura, 0, t), c2 = I.aura.c[1];
      const segs = [];
      for (let j = 0; j < len; j++) {
        const u = t * sp - j * 0.13;
        const rr = r * (1 + 0.14 * Math.sin(u * 2));
        segs.push({ x: h.x + Math.cos(u) * rr, y: h.y + Math.sin(u) * rr, z: h.z + hh + Math.sin(u * 2.5) * 0.9, j, u });
      }
      for (let j = len - 1; j >= 0; j--) {
        const sg = segs[j];
        if ((pass === 'front') !== (sg.y >= h.y)) continue;
        const k = 1 - j / len;
        const sz = 0.22 + 0.42 * k * (j === 0 ? 1.25 : 1);
        const bx = sg.x, by = BY(sg.y, sg.z);
        lighter(ctx);
        ctx.globalAlpha = 0.45;
        ctx.drawImage(glow(col), bx - sz * 2.4, by - sz * 2.4, sz * 4.8, sz * 4.8);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        const g = ctx.createRadialGradient(bx - sz * 0.3, by - sz * 0.4, sz * 0.1, bx, by, sz);
        g.addColorStop(0, A.rgb(A.mix(col, '#ffffff', 0.55))); g.addColorStop(1, A.rgb(A.mul(col, 0.65)));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(bx, by, sz, 0, TAU); ctx.fill();
        if (o.dragon && j % 2 === 0 && j > 0) {
          ctx.fillStyle = A.rgb(c2, 0.95);
          ctx.beginPath(); ctx.moveTo(bx - sz * 0.35, by - sz * 0.6); ctx.lineTo(bx, by - sz * 1.5); ctx.lineTo(bx + sz * 0.35, by - sz * 0.6); ctx.fill();
        }
        if (j === 0) {
          // head
          const nx = segs[1] ? sg.x - segs[1].x : 1, dir = nx >= 0 ? 1 : -1;
          ctx.fillStyle = A.rgb(A.mul(col, 0.9));
          ctx.beginPath(); ctx.moveTo(bx - dir * sz * 0.6, by - sz * 0.7); ctx.lineTo(bx + dir * sz * 1.7, by - sz * 0.1); ctx.lineTo(bx + dir * sz * 1.5, by + sz * 0.35); ctx.lineTo(bx - dir * sz * 0.6, by + sz * 0.7); ctx.closePath(); ctx.fill();
          if (o.dragon) {
            ctx.strokeStyle = A.rgb(c2); ctx.lineWidth = 0.08;
            ctx.beginPath(); ctx.moveTo(bx - dir * sz * 0.3, by - sz * 0.6); ctx.lineTo(bx - dir * sz * 1.1, by - sz * 1.5); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(bx, by - sz * 0.55); ctx.lineTo(bx - dir * sz * 0.6, by - sz * 1.6); ctx.stroke();
            lighter(ctx);
            ctx.globalAlpha = 0.8;
            for (let q = 0; q < 4; q++) {
              const d = (t * 3 + q * 0.25) % 1;
              ctx.drawImage(glow(q % 2 ? c2 : col, 1), bx + dir * (sz * 1.8 + d * 2) - 0.4 * (1 + d), by + Math.sin(q + t * 6) * 0.2 - 0.4 * (1 + d), 0.8 * (1 + d), 0.8 * (1 + d));
            }
            ctx.globalAlpha = 1;
          }
          lighter(ctx);
          ctx.drawImage(glow('#ffffff', 1), bx + dir * sz * 0.5 - 0.18, by - sz * 0.25 - 0.18, 0.36, 0.36);
          ctx.globalCompositeOperation = 'source-over';
        }
      }
    },
  };

  L.clock = {
    passes: ['ground'],
    draw(ctx, l, I, h) {
      const o = l.o, t = I.t, r = o.r || 4;
      const col = pickCol(o.c, I.aura, 0, t);
      ctx.translate(h.x, BY(h.y, h.z + 0.05));
      ctx.scale(1, S);
      lighter(ctx);
      ctx.globalAlpha = 0.3;
      ctx.drawImage(glow(col), -r * 1.1, -r * 1.1, r * 2.2, r * 2.2);
      ctx.globalAlpha = 1;
      // background gears
      ctx.strokeStyle = A.rgb(col, 0.25); ctx.lineWidth = 0.05;
      for (const [gx, gy, gr, dir] of [[-r * 0.45, -r * 0.2, r * 0.35, 1], [r * 0.4, r * 0.25, r * 0.28, -1]]) {
        ctx.save(); ctx.translate(gx, gy); ctx.rotate(t * 0.4 * dir);
        ctx.beginPath();
        for (let i = 0; i < 24; i++) { const a0 = (i / 24) * TAU, a1 = ((i + 1) / 24) * TAU; ctx.arc(0, 0, i % 2 ? gr * 0.85 : gr, a0, a1); }
        ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, gr * 0.3, 0, TAU); ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = A.rgb(col, 0.9); ctx.lineWidth = 0.09;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
      ctx.lineWidth = 0.05;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, TAU); ctx.stroke();
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * TAU, big = i % 5 === 0;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * (big ? 0.84 : 0.87), Math.sin(a) * r * (big ? 0.84 : 0.87)); ctx.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); ctx.stroke();
      }
      const NUM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
      ctx.fillStyle = A.rgb(col, 0.9);
      ctx.font = '700 ' + (r * 0.13).toFixed(2) + 'px Cinzel, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU - Math.PI / 2;
        ctx.save(); ctx.translate(Math.cos(a) * r * 0.73, Math.sin(a) * r * 0.73); ctx.rotate(a + Math.PI / 2);
        ctx.fillText(NUM[i], 0, 0);
        ctx.restore();
      }
      const hand = (a, len, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-Math.cos(a) * len * 0.15, -Math.sin(a) * len * 0.15); ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.stroke(); };
      ctx.strokeStyle = A.rgb(A.mix(col, '#ffffff', 0.5), 1);
      hand(t * 0.08 - Math.PI / 2, r * 0.42, 0.14);
      hand(t * 0.9 - Math.PI / 2, r * 0.62, 0.09);
      ctx.strokeStyle = A.rgb(I.aura.c[2] || col, 1);
      hand(Math.floor(t * 2) * (TAU / 60) - Math.PI / 2, r * 0.7, 0.04);
      if (o.inf) {
        ctx.strokeStyle = A.rgb('#ffffff', 0.8); ctx.lineWidth = 0.06;
        ctx.beginPath();
        for (let k = 0; k <= 60; k++) { const s = (k / 60) * TAU, d = 1 + Math.sin(s) * Math.sin(s); const X = (Math.cos(s) / d) * r * 0.25, Y = ((Math.sin(s) * Math.cos(s)) / d) * r * 0.25; if (k === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); }
        ctx.stroke();
      }
    },
  };

  L.chain = {
    passes: ['back', 'front'],
    draw(ctx, l, I, h, pass) {
      const o = l.o, t = I.t, n = o.n || 3, r = o.r || 2.4;
      const col = pickCol(o.c, I.aura, 0, t);
      for (let c = 0; c < n; c++) {
        const tilt = 0.5 + c * 0.35, spin = (c / n) * TAU;
        const m = M.chain(M.rz(spin), M.rx(tilt), M.rz(t * 0.6 * (c % 2 ? -1 : 1)));
        for (let k = 0; k < 28; k++) {
          const a = (k / 28) * TAU;
          const p = M.ap(m, [Math.cos(a) * r, Math.sin(a) * r, 0]);
          const wy = h.y + p[1];
          if ((pass === 'front') !== (wy >= h.y)) continue;
          const X = h.x + p[0], Y = BY(wy, h.z + 2.6 + p[2]);
          ctx.strokeStyle = A.rgb(col, 0.9); ctx.lineWidth = 0.06;
          ctx.beginPath();
          if (k % 2) ctx.ellipse(X, Y, 0.18, 0.09, a, 0, TAU); else ctx.ellipse(X, Y, 0.06, 0.12, a, 0, TAU);
          ctx.stroke();
        }
      }
    },
  };

  L.geo = {
    passes: ['front'],
    draw(ctx, l, I, h) {
      const o = l.o, t = I.t, sz = o.sz || 2, z = h.z + (o.z || 7);
      const col = pickCol(o.c, I.aura, 0, t);
      lighter(ctx);
      if (o.t === 'tesseract') {
        const V = [];
        for (let i = 0; i < 16; i++) V.push([(i & 1) ? 1 : -1, (i & 2) ? 1 : -1, (i & 4) ? 1 : -1, (i & 8) ? 1 : -1]);
        const a1 = t * 0.7, a2 = t * 0.45;
        const P = V.map(([x, y, zz, w]) => {
          let x1 = x * Math.cos(a1) - w * Math.sin(a1), w1 = x * Math.sin(a1) + w * Math.cos(a1);
          let y1 = y * Math.cos(a2) - zz * Math.sin(a2), z1 = y * Math.sin(a2) + zz * Math.cos(a2);
          const f = 1 / (2.8 - w1);
          let X = x1 * f * sz, Y = y1 * f * sz, Z = z1 * f * sz;
          const c = Math.cos(t * 0.3), s = Math.sin(t * 0.3);
          const X2 = X * c - Y * s, Y2 = X * s + Y * c;
          return [h.x + X2, BY(h.y + Y2, z + Z)];
        });
        for (const [w, a, c] of [[0.22, 0.25, col], [0.06, 1, '#ffffff']]) {
          ctx.strokeStyle = A.rgb(c, a); ctx.lineWidth = w;
          ctx.beginPath();
          for (let i = 0; i < 16; i++) for (let b = 0; b < 4; b++) { const j = i ^ (1 << b); if (j > i) { ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); } }
          ctx.stroke();
        }
        for (const p of P) ctx.drawImage(glow(col, 1), p[0] - 0.22, p[1] - 0.22, 0.44, 0.44);
      } else if (o.t === 'infinity') {
        const cy = BY(h.y, z);
        for (const [w, a, c] of [[0.35, 0.25, col], [0.08, 1, '#ffffff']]) {
          ctx.strokeStyle = A.rgb(c, a); ctx.lineWidth = w;
          ctx.beginPath();
          for (let k = 0; k <= 80; k++) {
            const s = (k / 80) * TAU, d = 1 + Math.sin(s) * Math.sin(s);
            const X = h.x + (Math.cos(s) / d) * sz, Y = cy + ((Math.sin(s) * Math.cos(s)) / d) * sz * 0.9;
            if (k === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
          }
          ctx.stroke();
        }
        for (let q = 0; q < 3; q++) {
          const s = t * 1.5 + q * 2.1, d = 1 + Math.sin(s) * Math.sin(s);
          const col2 = pickCol([0, 1, 2], I.aura, q, t);
          ctx.drawImage(glow(col2, 1), h.x + (Math.cos(s) / d) * sz - 0.5, cy + ((Math.sin(s) * Math.cos(s)) / d) * sz * 0.9 - 0.5, 1, 1);
        }
      }
    },
  };

  L.shock = {
    passes: ['ground'],
    draw(ctx, l, I, h) {
      const o = l.o, t = I.t, f = o.f || 0.5, maxR = o.r || 7;
      const col = pickCol(o.c, I.aura, 0, t);
      ctx.translate(h.x, BY(h.y, h.z + 0.05)); ctx.scale(1, S);
      lighter(ctx);
      for (let k = 0; k < 2; k++) {
        const ph = (t * f + k * 0.5) % 1;
        const rr = ph * maxR;
        ctx.strokeStyle = A.rgb(col, (1 - ph) * 0.8);
        ctx.lineWidth = 0.35 * (1 - ph) + 0.03;
        ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke();
      }
    },
  };

  L.const = {
    passes: ['back', 'front'],
    draw(ctx, l, I, h, pass) {
      const o = l.o, t = I.t, n = o.n || 8, r = o.r || 3, hh = o.h || 3.5;
      const col = pickCol(o.c, I.aura, 0, t);
      const P = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + t * 0.12 + A.hash(i * 3.7) * 0.6;
        const rr = r * (0.6 + 0.4 * A.hash(i * 1.9));
        const y = h.y + Math.sin(a) * rr;
        P.push({ x: h.x + Math.cos(a) * rr, y, z: h.z + hh * (0.35 + 0.65 * A.hash(i * 5.1)) + Math.sin(t + i) * 0.2, i });
      }
      lighter(ctx);
      ctx.strokeStyle = A.rgb(col, 0.45); ctx.lineWidth = 0.04;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const p = P[i], q = P[(i + 1) % n];
        const front = (p.y + q.y) / 2 >= h.y;
        if ((pass === 'front') !== front) continue;
        ctx.moveTo(p.x, BY(p.y, p.z)); ctx.lineTo(q.x, BY(q.y, q.z));
        if (i % 3 === 0) { const q2 = P[(i + 3) % n]; ctx.moveTo(p.x, BY(p.y, p.z)); ctx.lineTo(q2.x, BY(q2.y, q2.z)); }
      }
      ctx.stroke();
      for (const p of P) {
        if ((pass === 'front') !== (p.y >= h.y)) continue;
        const X = p.x, Y = BY(p.y, p.z);
        const tw = 0.8 + 0.3 * Math.sin(t * 4 + p.i * 1.7);
        ctx.globalAlpha = 0.8;
        ctx.drawImage(glow(col), X - 0.6, Y - 0.6, 1.2, 1.2);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        star4(ctx, X, Y, 0.28 * tw, 0); ctx.fill();
      }
    },
  };

  L.crack = {
    passes: ['ground'],
    draw(ctx, l, I, h) {
      const o = l.o, t = I.t;
      const col = pickCol(o.c, I.aura, 0, t);
      ctx.translate(h.x, BY(h.y, h.z + 0.03)); ctx.scale(1, S);
      lighter(ctx);
      ctx.lineJoin = 'round';
      l.st.lines.forEach((pts, i) => {
        const a = 0.45 + 0.35 * Math.sin(t * 2.2 + i * 1.3);
        for (const [w, al] of [[0.32, 0.2], [0.09, 0.9]]) {
          ctx.strokeStyle = A.rgb(al > 0.5 ? A.mix(col, '#ffffff', 0.35) : col, al * a); ctx.lineWidth = w;
          ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
          for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
          ctx.stroke();
        }
      });
    },
  };

  L.spikes = {
    passes: ['back', 'front'],
    draw(ctx, l, I, h, pass) {
      const o = l.o, t = I.t, r = o.r || 2.6;
      const col = A.hex(pickCol(o.c, I.aura, 0, t));
      const list = [];
      const rot = t * (o.sp || 0.1);
      for (const sp of l.st.sp) {
        const a = sp.a + rot;
        const y = h.y + Math.sin(a) * r;
        if ((pass === 'front') !== (y >= h.y)) continue;
        const grow = o.grow ? 0.75 + 0.25 * Math.sin(t * 1.6 + sp.ph) : 1;
        const m = M.chain(M.t(h.x + Math.cos(a) * r, y, h.z - 0.1), M.rz(a - Math.PI / 2), M.rx(-sp.tilt), M.s(1, 1, grow), sp.thorn ? M.t(0, 0, sp.h / 2) : M.id());
        R.emit(list, sp.mesh, m, { c: col, e: sp.thorn ? 0.1 : 0.4, ol: 0.7, a: 0.95 });
      }
      if (!list.length) return;
      R.drawList(ctx, list, I.lw);
      if (!l.st.sp[0].thorn) {
        lighter(ctx);
        ctx.globalAlpha = 0.18;
        for (const f of list) {
          if (f.n[2] < 0.2) continue;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); const p = f.pts; ctx.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 2) ctx.lineTo(p[k], p[k + 1]); ctx.closePath(); ctx.fill();
        }
      }
    },
  };

  L.galaxy = {
    passes: ['ground'],
    draw(ctx, l, I, h) {
      const o = l.o, t = I.t, r = o.r || 5, arms = o.arms || 2;
      ctx.translate(h.x, BY(h.y, h.z + 0.04)); ctx.scale(1, S);
      lighter(ctx);
      const a0 = o.a || 0.5;
      ctx.globalAlpha = a0 * 0.5;
      ctx.drawImage(glow(pickCol(o.c, I.aura, 0, t)), -r * 0.6, -r * 0.6, r * 1.2, r * 1.2);
      for (let arm = 0; arm < arms; arm++) {
        const col = pickCol(o.c, I.aura, arm, t);
        if (o.water) {
          ctx.strokeStyle = A.rgb(col, a0); ctx.lineWidth = 0.12;
          ctx.globalAlpha = 1;
          ctx.beginPath();
          for (let k = 0; k <= 40; k++) {
            const u = k / 40, th = u * 5 + (arm / arms) * TAU - t * 1.6, rr = r * u;
            const X = Math.cos(th) * rr, Y = Math.sin(th) * rr;
            if (k === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
          }
          ctx.stroke();
          continue;
        }
        for (let k = 0; k < 46; k++) {
          const u = k / 46;
          const th = u * 4.2 + (arm / arms) * TAU + t * 0.35;
          const rr = r * u;
          const jx = (A.hash(k * 3.1 + arm) - 0.5) * 0.5 * u, jy = (A.hash(k * 5.7 + arm) - 0.5) * 0.5 * u;
          const X = Math.cos(th) * rr + jx, Y = Math.sin(th) * rr + jy;
          const s = 0.35 * (1 - u * 0.6);
          ctx.globalAlpha = a0 * (1 - u * 0.7) * (0.7 + 0.3 * Math.sin(t * 3 + k));
          ctx.drawImage(glow(col, k % 4 === 0 ? 1 : 0), X - s, Y - s, s * 2, s * 2);
        }
      }
    },
  };

  L.nebula = {
    passes: ['back', 'front'],
    draw(ctx, l, I, h, pass) {
      const o = l.o, t = I.t, n = o.n || 6, r = o.r || 3;
      lighter(ctx);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + t * 0.18 * (i % 2 ? 1 : -0.7);
        const rr = r * (0.55 + 0.45 * A.hash(i * 2.3));
        const y = h.y + Math.sin(a) * rr;
        if ((pass === 'front') !== (y >= h.y)) continue;
        const z = h.z + 1 + 3 * A.hash(i * 4.1) + Math.sin(t * 0.6 + i) * 0.4;
        const s = 1.6 + A.hash(i * 9.3) * 1.6;
        ctx.globalAlpha = pass === 'front' ? 0.22 : 0.32;
        ctx.drawImage(glow(pickCol(o.c, I.aura, i, t)), h.x + Math.cos(a) * rr - s, BY(y, z) - s, s * 2, s * 2);
      }
    },
  };

  L.invert = {
    passes: ['front'],
    draw(ctx, l, I, h) {
      const o = l.o, t = I.t;
      if (o.flick && Math.sin(t * 13) * Math.sin(t * 7.3) < 0.3) return;
      const r = (o.r || 3.5) * (o.pulse ? 0.85 + 0.15 * Math.sin(t * 2) : 1);
      ctx.globalCompositeOperation = 'difference';
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(h.x, BY(h.y, h.z + 2.3), r, r * 0.95, 0, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.05;
      ctx.beginPath(); ctx.ellipse(h.x, BY(h.y, h.z + 2.3), r + 0.15, (r + 0.15) * 0.95, 0, 0, TAU); ctx.stroke();
    },
  };

  L.matrix = {
    passes: ['front'],
    draw(ctx, l, I, h) {
      const o = l.o, t = I.t;
      const col = pickCol(o.c, I.aura, 0, t);
      lighter(ctx);
      ctx.strokeStyle = col; ctx.lineWidth = 0.05;
      for (let c = 0; c < 14; c++) {
        const a = (c / 14) * TAU;
        const x = h.x + Math.cos(a) * 2.8, y = h.y + Math.sin(a) * 2.8;
        for (let k = 0; k < 6; k++) {
          const z = h.z + ((7 - ((t * 2.4 + k * 1.1 + c * 0.37) % 7)));
          ctx.globalAlpha = (k === 0 ? 1 : 0.6 - k * 0.08) * (Math.sin(a) > 0 ? 1 : 0.45);
          drawGlyph(ctx, c * 7 + k + Math.floor(t * 4), x, BY(y, z), 0.3, 0);
        }
      }
    },
  };

  L.glyphs = {
    passes: ['back', 'front'],
    draw(ctx, l, I, h, pass) {
      const o = l.o, t = I.t, n = o.n || 8, r = o.r || 2.8, hh = o.h || 3;
      const col = pickCol(o.c, I.aura, 0, t);
      lighter(ctx);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + t * 0.6;
        const y = h.y + Math.sin(a) * r;
        if ((pass === 'front') !== (y >= h.y)) continue;
        const X = h.x + Math.cos(a) * r, Y = BY(y, h.z + hh + Math.sin(t * 1.5 + i) * 0.3);
        ctx.globalAlpha = 0.5;
        ctx.drawImage(glow(col), X - 0.7, Y - 0.7, 1.4, 1.4);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = A.rgb(A.mix(col, '#ffffff', 0.5)); ctx.lineWidth = 0.07;
        drawGlyph(ctx, i * 5 + 2, X, Y, 0.55, 0);
      }
    },
  };

  FX.L = L;
  FX.orbPositions = orbPositions;
})();
