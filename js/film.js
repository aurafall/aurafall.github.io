'use strict';
/* Aurafall — filmed cutscenes. A film takes one still of the place you're standing in, then has the
   camera, the light and you to itself: a plain grey body first, and from the climax on the real aura,
   the same one you then walk away in. While it runs the world underneath isn't drawn, which leaves
   that time for the scene. The scenes are in film_top.js. */
(function () {
  const A = window.A, R = A.R, CS = A.Cutscene, V = A.FX.V, E = A.ease, S = R.S, C = R.C, BY = R.by;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), seg = (t, a, b) => cl((t - a) / (b - a)), lerp = A.lerp, sm = E.inOutCubic;
  // FILMS[aura] = { dur, climax, start?(f), step?(f, dt, t), cam(f, t), draw(f, ctx, t), cues: [[t, sound, arg]] }
  CS.FILMS = {};
  CS.film = null;
  const OUT = 0.45; // the last frame dissolves into the game over this long
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  // the auras paint themselves differently by day and by night. In a film it is as dark as the film says
  const inDark = (d, fn) => { const B = A.Biomes, k = B.darkness; B.darkness = () => d; try { return fn(); } finally { B.darkness = k; } };
  const direct = (fn) => { const k = V.late; V.late = false; try { return fn(); } finally { V.late = k; } };
  // a smooth path through points
  const path = (P, u) => {
    const n = P.length - 1, x = cl(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
    return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f));
  };

  class Film {
    constructor(cs, def) {
      this.cs = cs; this.def = def; this.aura = cs.aura; this.t = 0; this.n = 0; this.pl = {}; this.want = []; this.sys = []; this.st = {}; this.cue = 0; this.shake = 0;
      const G = A.Game; this.p = G.player; this.q = G.inst ? G.inst.q : 1; this.inst = null; this.host = null; this.yaw = this.p.yaw;
      this.sig = A.FX.SIG[this.aura.sig]; this.cues = (def.cues || []).slice().sort((a, b) => a[0] - b[0]);
      this.W = R.W; this.H = R.H;
    }
    // ---- what the game asks it
    solo() { return this.n > 0 && this.t < this.cs.dur - OUT; }
    covers() { return this.n > 0 && !this.pend && this.t < this.cs.dur - OUT; }
    shot(base, x, y, zoom, now) {
      this.base = base; this.home = { x, y, zoom }; this.W = R.W; this.H = R.H;
      if (!this.n) { this.from = { x: now.x, y: now.y, zoom: now.zoom }; this.fit(); if (this.def.start) this.def.start(this); return (this.c = this.from); }
      this.c = this.t > this.cs.dur - OUT ? this.home : this.def.cam(this, this.t);
      if (this.want.length && this.t < this.cs.dur - OUT) { this.pend = this.want.shift(); return this.pend.cam; }
      this.pend = null;
      return this.c;
    }
    // the last picture: all of the aura, with its name in the room above it
    fit() {
      const { W, H, base } = this, p = this.p, sg = this.sig, a = this.aura, tfs = A.clamp(W * 0.014, 11, 17); let big = A.clamp(W * 0.041, 24, 60) * (0.86 + a.tier * 0.04), ex = A.Plate.extent(a, big);
      const wd = A.Plate.width(a, big); if (wd > W * 0.9) { big *= (W * 0.9) / wd; ex = A.Plate.extent(a, big); } this.big = big;
      const top = H * 0.025 + 12, cy = top + tfs * 1.5 - ex[0], under = cy + ex[1], feet = H * (this.def.feet || 0.855), up = (typeof sg.plateZ === 'function' ? 26 : sg.plateZ || 24) * C, rx = (typeof sg.reach === 'object' && sg.reach.rx) || 12;
      const z = A.clamp(Math.min(((feet - under) / up) * (this.def.grow || 1.16), (W * 0.99) / (rx * 2)), base * 0.6, base * 1.7);
      this.titleY = cy; this.end0 = { x: p.x, y: p.y - (p.z * C) / S - (feet - H / 2) / (z * S), zoom: z };
      // one still that takes in everywhere the camera will stand near you
      const B = [this.end0, this.home, this.from, { x: p.x, y: p.y - 2.6, zoom: base * 0.88 }], ext = (k, h) => [Math.min(...B.map((c) => c[k] - h / c.zoom)), Math.max(...B.map((c) => c[k] + h / c.zoom))], bx = ext('x', W / 2), by = ext('y', H / 2 / S);
      this.wide = { x: (bx[0] + bx[1]) / 2, y: (by[0] + by[1]) / 2, zoom: Math.min(W / (bx[1] - bx[0]), H / ((by[1] - by[0]) * S)) * 0.985 };
    }
    // paint its aura once out of sight, so that the first time you see it costs nothing
    warm() {
      const I = new A.FX.Inst(this.aura, { q: this.q }), c = canvas(R.W * R.dpr, R.H * R.dpr), g = c.getContext('2d'), k = [this.inst, this.host, this.worn]; this.inst = I;
      inDark(0.9, () => { for (let i = 0; i < 24; i++) I.update(1 / 24, this.host); }); A.UI.withView(Object.assign({ sx: 0, sy: 0 }, this.end0), R.W, R.H, R.dpr, () => this.worn1(g)); [this.inst, this.host, this.worn] = k; this.warmed = 1;
    }
    // take a still of the empty map from this camera (ready on the next frame)
    grab(name, cam) { this.want.push({ name, cam }); }
    still(world, cam) { const c = canvas(world.width, world.height); c.getContext('2d').drawImage(world, 0, 0); return { c, x: cam.x, y: cam.y, zoom: cam.zoom, W: this.W, H: this.H }; }
    step(dt) {
      const t = (this.t = this.cs.t);
      while (this.cue < this.cues.length && this.cues[this.cue][0] <= t) { const q = this.cues[this.cue++]; if (t - q[0] < 0.25 && A.Audio) A.Audio.sfx(q[1], q[2]); }
      this.shake = Math.max(0, this.shake - dt * 2.4);
      if (!this.n || t >= this.cs.dur) return;
      this.host = Object.assign(this.host || { faces: [], moving: 0, walk: 0 }, { x: this.p.x, y: this.p.y, z: this.p.z, yaw: this.yaw, lw: 1 / this.c.zoom });
      if (!this.warmed && t >= this.def.warm && t < this.cs.climax) this.warm();
      if (this.def.step) this.def.step(this, dt, t);
      if (this.worn) inDark(0.9, () => this.inst.update(dt, this.host));
      for (const s of this.sys) if (!s.off) direct(() => s.sys.update(dt, s.h || this.host));
    }
    // from here on you are wearing it
    wear() { if (!this.inst) this.make(); this.worn = true; }
    make() { return this.inst || (this.inst = new A.FX.Inst(this.aura, { q: this.q })); }
    // effects of the film's own, from the same kit the auras are made with
    fx(layers) { const I = { q: this.q, t: 0, st: this.st, sig: {} }, s = { sys: V.sys(I, layers), I }; this.sys.push(s); return s; }
    drawFx(ctx, s, k) { ctx.save(); if (k) k(ctx); direct(() => { for (const p of ['ground', 'solidBack', 'back', 'front', 'solidFront']) { s.sys.draw(ctx, this.host, p, 1); s.sys.draw(ctx, this.host, p, 0); } }); ctx.restore(); }

    draw(ctx, W, H, world) {
      const cs = this.cs, t = this.t, dpr = R.dpr;
      if (!this.n) this.pl.first = this.still(world, this.from);
      else if (this.pend) { this.pl[this.pend.name] = this.still(world, this.pend.cam); this.pend = null; }
      this.n++;
      if (t >= cs.dur - OUT) {
        if (!this.last) { this.t = cs.dur - OUT; this.c = this.home; this.picture(ctx, W, H); this.last = canvas(ctx.canvas.width, ctx.canvas.height); this.last.getContext('2d').drawImage(ctx.canvas, 0, 0); this.t = t; this.end(); return; }
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - sm(cl((t - cs.dur + OUT) / OUT)); ctx.drawImage(this.last, 0, 0); ctx.globalAlpha = 1; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return;
      }
      this.picture(ctx, W, H);
    }
    picture(ctx, W, H) {
      const cs = this.cs, t = this.t, sh = A.Game.state.settings.shake ? this.shake : 0, cam = { x: this.c.x, y: this.c.y, zoom: this.c.zoom, sx: (Math.random() - 0.5) * sh * 18, sy: (Math.random() - 0.5) * sh * 18 };
      if (!this.host) return;
      ctx.save();
      A.UI.withView(cam, W, H, R.dpr, () => { try { this.def.draw(this, ctx, t); } catch (e) { console.error('film', this.aura.id, e); } });
      ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      // the bars: in, narrower for the reveal, and out
      const bar = 0.11 * E.outCubic(cl(t / 0.5)) - 0.085 * E.outCubic(seg(t, cs.climax, cs.climax + 0.6)), b = H * bar * (1 - sm(seg(t, cs.dur - 1.35, cs.dur - 0.6)));
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b + 1);
const slim = W < 760 && H > W, fs = A.clamp(W * 0.02, 14, 26), cy = H - b * (slim ? 0.64 : 0.5);
      if (this.sub) { ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `italic 500 ${fs}px Cinzel, serif`; ctx.fillStyle = `rgba(240,232,214,${0.95 * this.sub[1]})`; ctx.letterSpacing = fs * 0.16 + 'px'; ctx.fillText(this.sub[0], W / 2, cy); ctx.letterSpacing = '0px'; this.sub = null; }
      if (t > 0.8 && t < cs.dur - 1.3) { ctx.font = '500 12px "Chakra Petch", sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = slim ? 'center' : 'right'; ctx.fillStyle = 'rgba(236,228,208,0.5)'; ctx.fillText(matchMedia('(pointer: coarse)').matches ? 'tap to skip' : 'click or space to skip', slim ? W / 2 : W - 18, slim ? H - Math.max(10, b * 0.22) : H - Math.max(12, b / 2)); ctx.textBaseline = 'alphabetic'; }
    }
    // hand you over to the game, still wearing it if it's what you have on
    end() { const G = A.Game; if (this.over) return; this.over = true; if (this.inst && this.worn && G.aura === this.aura) G.inst = this.inst; this.pl = {}; }

    // ---- drawing. World coordinates unless it says pixels
    px(ctx) { const d = R.dpr; ctx.setTransform(d, 0, 0, d, 0, 0); }
    world(ctx) { R.worldTransform(ctx); ctx.lineWidth = 1 / R.cam.zoom; ctx.lineJoin = 'round'; }
    // the still, wherever the camera has gone since
    map(ctx, name = 'map', al = 1) {
      const m = this.pl[name] || this.pl.map || this.pl.first; if (!m || al <= 0) return;
      const k = R.cam.zoom / m.zoom, x = R.W / 2 + (m.x - R.cam.x) * R.cam.zoom + R.cam.sx, y = R.H / 2 + (m.y - R.cam.y) * S * R.cam.zoom + R.cam.sy;
      this.px(ctx); ctx.globalAlpha = al; if (this.q > 0.75) ctx.imageSmoothingQuality = 'high'; ctx.drawImage(m.c, x - (m.W * k) / 2, y - (m.H * k) / 2, m.W * k, m.H * k); ctx.imageSmoothingQuality = 'low'; ctx.globalAlpha = 1;
    }
    // light the picture so far: everything is multiplied by `base`, plus what the lights add.
    // lights: { x, y, z, r, c, f, flat } (flat lies on the ground)
    grade(ctx, base, lights) {
      const W = R.W, H = R.H, w = Math.ceil(W / 6), h = Math.ceil(H / 6), L = this.lm || (this.lm = canvas(w, h)); if (L.width !== w || L.height !== h) { L.width = w; L.height = h; }
      const g = L.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = A.rgb(base); g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter';
      for (const l of lights) { if (!(l.f > 0.004)) continue; const q = R.toScreen(l.x, l.y, l.z || 0), r = (l.r * R.cam.zoom) / 6, k = l.flat ? S : 1; if (q[0] / 6 < -r || q[0] / 6 > w + r || q[1] / 6 < -r || q[1] / 6 > h + r) continue; for (let f = l.f; f > 0.004; f -= 1) { g.globalAlpha = Math.min(1, f); g.drawImage(A.glowSprite(l.c), q[0] / 6 - r, q[1] / 6 - r * k, r * 2, r * 2 * k); } }
      this.px(ctx); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 1; ctx.drawImage(L, 0, 0, w * 6, h * 6); ctx.globalCompositeOperation = 'source-over';
    }
    fill(ctx, c, a = 1) { if (a <= 0) return; this.px(ctx); ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(0, 0, R.W, R.H); ctx.globalAlpha = 1; }
    glow(ctx, x, y, z, r, c, a) { if (a <= 0) return; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(A.glowSprite(c), x - r, BY(y, z) - r, r * 2, r * 2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    // you, plain. o: { x, y, z, yaw, pose, amb, lights: [{ p, c, f, r }], shadow }
    faces(o) {
      const p = this.p, G = A.Game, L = [], x = o.x === undefined ? p.x : o.x, y = o.y === undefined ? p.y : o.y, z = o.z === undefined ? p.z : o.z;
      L.rig = A.Char.emit(L, { x, y, z, yaw: o.yaw === undefined ? this.yaw : o.yaw, t: this.t, glove: G.glove.r, pose: o.pose, walk: o.walk, walkAmt: o.walkAmt });
      // lit face by face, from wherever the light really is
      const amb = o.amb || [1, 1, 1];
      for (const f of L) {
        const m = [amb[0], amb[1], amb[2]]; let cx = 0; for (let i = 0; i < f.pts.length; i += 2) cx += f.pts[i]; cx /= f.pts.length / 2;
        for (const l of o.lights || []) { const d = [l.p[0] - cx, l.p[1] - f.wy, l.p[2] - f.wz], n = Math.hypot(...d) || 1, k = (l.f * Math.max(0, 0.14 + (0.86 * (d[0] * f.n[0] + d[1] * f.n[1] + d[2] * f.n[2])) / n)) / (1 + Math.pow(n / l.r, 2)); for (let j = 0; j < 3; j++) m[j] += (l.c[j] / 255) * k; }
        const c = [0, 1, 2].map((j) => Math.min(255, f.rgb[j] * m[j])); f.fill = A.rgb(c); f.stroke = A.rgb(c.map((v) => v * 0.55));
      }
      return L;
    }
    you(ctx, o) { const L = this.faces(o); this.world(ctx); if (o.shadow !== 0) A.Char.shadow(ctx, o.x === undefined ? this.p.x : o.x, (o.y === undefined ? this.p.y : o.y) - (this.p.z * C) / S, 1.5, 0.34 * (o.shadow || 1)); R.drawList(ctx, L, 1 / R.cam.zoom); return L; }
    // a background that has stopped changing. Slower machines paint it once and keep it, for as long as
    // the camera stays where it is
    hold(ctx, ok, paint) {
      const c = R.cam, v = ctx.canvas, k = [c.x, c.y, c.zoom, c.sx, c.sy, v.width, v.height].join(), h = this.held || (this.held = {}); if (!ok || this.q >= 0.9) { h.k = h.c = null; paint(); return; }
      if (h.c && h.k === k) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(h.c, 0, 0); ctx.restore(); return; }
      paint(); h.c = null; if (h.k === k) { h.c = canvas(v.width, v.height); h.c.getContext('2d').drawImage(v, 0, 0); } h.k = k;
    }
    // you, wearing it, exactly as the game draws you
    worn1(ctx) {
      const h = this.host, I = this.inst, G = A.Game; if (!I) return; h.lw = 1 / R.cam.zoom;
      inDark(0.9, () => {
        const list = []; h.rig = A.Char.emit(list, { x: h.x, y: h.y, z: h.z, yaw: h.yaw, t: this.t, tint: I.tint(), glove: G.glove.r, pose: I.pose(h) || undefined }); h.faces = list;
        this.world(ctx); I.draw(ctx, h, 'ground'); const lf = Math.min(3, I.lift || 0); ctx.save(); ctx.translate(0, -h.z * C); A.Char.shadow(ctx, h.x, h.y, 1.5 * (1 - lf * 0.12), 0.34 * (1 - lf * 0.16)); ctx.restore();
        this.world(ctx); I.draw(ctx, h, 'back'); this.world(ctx); R.drawList(ctx, list, h.lw); I.draw(ctx, h, 'front'); this.world(ctx); I.draw(ctx, h, 'post');
      });
    }
    // its name, over it
    title(ctx, from) {
      const cs = this.cs, k = (this.t - from) / (cs.dur - 0.75 - from); if (k <= 0 || k >= 1) return;
      const wd = A.Plate.width(this.aura, this.big); // its lettering may have arrived since
      let px = this.big * Math.min(1, (R.W * 0.92) / wd); while (px > 9 && A.Plate.width(this.aura, px) > R.W * 0.94) px = Math.round(px) - 1; // whole sizes only, so it can round up to too wide
      this.px(ctx); CS.drawTitle(ctx, R.W, R.H, k, this.aura, true, cs.extra, { cy: this.titleY, band: 0.3, px });
    }
    // a line of words, down in the black bar where it's in nobody's way
    say(ctx, line, a, b) { const k = (this.t - a) / (b - a); if (k > 0 && k < 1) this.sub = [line, Math.min(1, k * 5) * Math.min(1, (1 - k) * 6)]; }
    // ease the camera home for the last second or so
    going() { return sm(seg(this.t, this.cs.dur - 1.7, this.cs.dur - OUT - 0.05)); }
  }
  const mixCam = (a, b, k) => { const z = Math.exp(lerp(Math.log(a.zoom), Math.log(b.zoom), k)); return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), zoom: z }; };
  // small things every scene uses
  const mix3 = (a, b, k) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k), WHITE = [255, 255, 255], SOUTH = Math.PI / 2;
  const add = (ctx) => (ctx.globalCompositeOperation = 'lighter'), norm = (ctx) => { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; };
  const on = (x, y, z, zoom) => ({ x, y: y - (z * C) / S, zoom }); // a camera on a point in the world
  const feet = (f, frac, zoom, x = f.p.x) => ({ x, y: (BY(f.p.y, f.p.z) - ((frac - 0.5) * f.H) / zoom) / S, zoom }); // one with your feet this far down the picture
  const spot = (sx, sy) => ({ x: R.cam.x + (sx - R.W / 2) / R.cam.zoom, y: R.cam.y + (sy - R.H / 2) / (R.cam.zoom * S), z: 0 }); // what's at this place on the screen
  const hump = (t, m, w) => Math.exp(-Math.pow((t - m) / w, 2));
  CS.Film = Film;
  CS.K = { cl, seg, lerp, sm, path, mixCam, canvas, inDark, OUT, mix3, WHITE, SOUTH, add, norm, on, feet, spot, hump };
})();
