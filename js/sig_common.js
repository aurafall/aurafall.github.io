'use strict';
/* Aurafall — hand-built Common signatures: small, each with one idea of its own.
   Faint, Dust, Spark, Ember, Dewdrop, Moss, Pebble, Breeze, Glint, Haze, Tide, Static, Bloom. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;

  // Render the wearer's faces into an offscreen canvas kept in st[key] and wash it with a
  // colour (a fill style, or a function (g, w, h) returning one). Returns
  // { cv, w, h, ox, oy, ww, wh }: draw it at a foot point (fx, fy) with
  // drawImage(cv, 0, 0, w, h, fx + ox, fy + oy, ww, wh).
  K.faces = (ctx, h, st, wash, key = 'fc') => {
    const fz = h.faces; if (!fz || !fz.length) return st[key] && st[key].w ? st[key] : null;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const f of fz) { const q = f.pts; for (let i = 0; i < q.length; i += 2) { if (q[i] < x0) x0 = q[i]; if (q[i] > x1) x1 = q[i]; if (q[i + 1] < y0) y0 = q[i + 1]; if (q[i + 1] > y1) y1 = q[i + 1]; } }
    x0 -= 0.1; y0 -= 0.1; x1 += 0.1; y1 += 0.1;
    const k = Math.min(40, Math.abs(ctx.getTransform().a) || 22), w = Math.ceil((x1 - x0) * k), hh = Math.ceil((y1 - y0) * k);
    if (w < 3 || hh < 3 || w > 2000 || hh > 2000) return null;
    const o = st[key] || (st[key] = { cv: document.createElement('canvas') });
    const cv = o.cv;
    if (cv.width < w || cv.height < hh) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, hh); }
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, cv.width, cv.height);
    g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); g.lineJoin = 'round'; g.lineWidth = h.lw || 0.05;
    for (const f of fz) { const q = f.pts; g.beginPath(); g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); g.fillStyle = f.fill || '#888'; g.fill(); if (f.stroke) { g.strokeStyle = f.stroke; g.stroke(); } }
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (wash) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = typeof wash === 'function' ? wash(g, w, hh) : wash; g.fillRect(0, 0, w, hh); g.globalCompositeOperation = 'source-over'; }
    o.w = w; o.h = hh; o.ox = x0 - h.x; o.oy = y0 - BY(h.y, h.z); o.ww = x1 - x0; o.wh = y1 - y0;
    return o;
  };

  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const yawOf = (h) => (h.yaw === undefined ? Math.PI / 2 : h.yaw);
  const bodyPt = (h, f, r, z) => { const y = yawOf(h), fx = Math.cos(y), fy = Math.sin(y), rx = Math.sin(y), ry = -Math.cos(y); return [h.x + fx * f + rx * r, BY(h.y + fy * f + ry * r, h.z + z), h.y + fy * f + ry * r]; };
  const flare4 = (ctx, x, y, r, col) => { ctx.fillStyle = col; K.flare(ctx, x, y, r, 0.18, 0); ctx.fill(); };
  const disc = (ctx, h, r, inner, outer) => { ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, inner); g.addColorStop(1, outer); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore(); };

  // FAINT — almost nothing, which is the point: a pale shimmer, like breath on a cold morning, keeps
  // rising off your shoulders and the crown of your head and drifting away. Stand still and it
  // gathers and brightens; walk and it thins, trailing behind you.
  {
    const W = 'rgb(214,228,255)';
    // a wisp is born at a point on you and rises, swaying; it is drawn as the curve of where its
    // head has been, so it bends and lags like real vapour (and is left behind when you move)
    function wisp(ctx, w, al) {
      const n = 11, age = w.age, pts = [];
      for (let k = 0; k < n; k++) {
        const a = Math.max(0, age - k * 0.13);
        pts.push([w.x + Math.sin(a * 1.6 + w.ph) * w.amp * a + w.dx * a, w.y + Math.cos(a * 1.2 + w.ph) * w.amp * 0.6 * a, w.z + a * w.vz]);
      }
      const life = Math.sin(Math.PI * Math.min(1, age / w.life));
      ctx.lineCap = 'round';
      for (let k = 0; k < n - 1; k++) {
        const u = k / (n - 1), f = Math.sin(Math.PI * Math.min(1, u * 1.25 + 0.08)), p0 = pts[k], p1 = pts[k + 1];
        const x0 = p0[0], y0 = BY(p0[1], p0[2]), x1 = p1[0], y1 = BY(p1[1], p1[2]);
        ctx.globalAlpha = al * life * f * 0.5; ctx.strokeStyle = W; ctx.lineWidth = 0.32 * f + 0.06;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.globalAlpha = al * life * f * 0.9; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.09 * f + 0.02;
        ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.lineCap = 'butt';
    }
    function wisps(ctx, I, h, front) {
      const st = I.st; if (!st.w) return;
      K.add(ctx);
      const al = 0.4 + 0.6 * (st.still || 0);
      for (const w of st.w) if ((w.y >= h.y) === front) wisp(ctx, w, al);
      K.norm(ctx);
    }
    SIG.faint = {
      tint() { return { c: [236, 242, 250], k: 0.12, e: 0.1 }; },
      light(I) { return { r: 5 + 1.5 * (I.st.still || 0), c: '#e9eef6', f: 0.3 + 0.15 * (I.st.still || 0) }; },
      update(I, dt, h) {
        const st = I.st, mv = Math.min(1, h.moving || 0);
        st.still = Math.max(0, Math.min(1, (st.still || 0) + (mv > 0.1 ? -dt * 2.5 : dt * 0.6)));
        st.w = st.w || [];
        for (const w of st.w) w.age += dt;
        st.w = st.w.filter((w) => w.age < w.life + 1.2);
        st.wt = (st.wt || 0) - dt * (0.9 + 1.6 * st.still);
        if (st.wt <= 0 && st.w.length < 14) {
          st.wt = 0.3 + Math.random() * 0.35;
          // from a shoulder, or now and then the crown of the head
          const side = Math.random() < 0.5 ? -1 : 1, top = Math.random() < 0.3;
          const p = top ? K.head(h, 0.55) : K.shoulder(h, side);
          const d = K.dirs(h);
          st.w.push({ x: p[0] + (top ? 0 : -d.rx * side * 0.25), y: p[1] + (top ? 0 : -d.ry * side * 0.25), z: p[2] + 0.05, age: 0, life: 1.8 + Math.random() * 0.8, vz: 0.75 + Math.random() * 0.35, amp: 0.14 + Math.random() * 0.14, ph: Math.random() * TAU, dx: (top ? 0 : side * d.rx * 0.18) });
        }
        // a rare mote of light lifts away when you have been still a while
        st.ms = (st.ms || 0) + dt * 1.2 * st.still;
        while (st.ms > 1) { st.ms -= 1; const p = K.chest(h, 0, A.rnd(-0.6, 1.4)); I.add({ x: p[0] + A.rnd(-1, 1), y: p[1] + A.rnd(-0.4, 0.4), z: p[2], vz: A.rnd(0.3, 0.6), life: 2.4, draw: (c, q, bx, by, al) => flare4(c, bx, by, 0.12, A.rgb('#ffffff', al * 0.8)) }); }
      },
      back(ctx, I, h) { wisps(ctx, I, h, false); },
      front(ctx, I, h) { wisps(ctx, I, h, true); },
    };
  }

  // DUST — a shaft of old sunlight falls on you at a slant, and dust drifts and glints inside it.
  {
    const SP = []; for (let i = 0; i < 34; i++) SP.push([A.hash(i * 3), A.hash(i * 5) * 2 - 1, A.hash(i * 7) * TAU, 0.04 + A.hash(i * 9) * 0.04]);
    const beam = (h, u, v) => { const tx = h.x - 3.0, ty = BY(h.y - 0.6, h.z + 9), bx = h.x + 0.1, by = BY(h.y, h.z) - 0.2, w = 0.55 + u * 0.75; return [tx + (bx - tx) * u + v * w, ty + (by - ty) * u + v * w * 0.35]; };
    function specks(ctx, I, h, front) {
      const t = I.t;
      for (const [u0, v0, ph, s] of SP) {
        if ((v0 > 0) !== front) continue;
        const u = 0.2 + ((u0 + t * 0.02) % 1) * 0.8, v = v0 * 0.8 + Math.sin(t * 0.5 + ph) * 0.15, [x, y] = beam(h, u, v), gl = Math.max(0, Math.sin(t * 1.3 + ph * 3)) ** 6;
        ctx.fillStyle = 'rgba(120,108,90,0.75)'; ctx.fillRect(x - s, y - s, s * 2, s * 2);
        if (gl > 0.3) flare4(ctx, x, y, 0.2 * gl, A.rgb('#fff6d8', gl));
      }
    }
    SIG.dust = {
      tint() { return { c: [240, 230, 210], k: 0.15, e: 0.06 }; },
      light() { return { r: 6, c: '#f1e9da', f: 0.4 }; },
      ground(ctx, I, h) { ctx.save(); K.ground(ctx, h.x, h.y, h.z); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.8); g.addColorStop(0, 'rgba(255,236,190,0.6)'); g.addColorStop(1, 'rgba(255,236,190,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(-0.2, 0, 1.8, 1.3, 0, 0, TAU); ctx.fill(); ctx.restore(); },
      back(ctx, I, h) {
        const a = beam(h, 0, -1), b = beam(h, 0, 1), c = beam(h, 1, 1), d = beam(h, 1, -1), g = ctx.createLinearGradient(a[0], a[1], c[0], c[1]);
        g.addColorStop(0, 'rgba(255,236,190,0)'); g.addColorStop(0.35, 'rgba(255,230,170,0.32)'); g.addColorStop(1, 'rgba(255,236,190,0.4)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(200,170,110,0.35)'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(d[0], d[1]); ctx.moveTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
        specks(ctx, I, h, false);
      },
      front(ctx, I, h) { specks(ctx, I, h, true); },
    };
  }

  // SPARK — a matchstick floats at your shoulder. It strikes itself, flares, burns down, smokes, and
  // somehow has a fresh head again. Sparks pop off it and crackle on the ground.
  {
    const PER = 3.6;
    function popDraw(ctx, p, bx, by, a) { flare4(ctx, bx, by, p.s * (1 + (1 - a)), A.rgb('#ffe27a', a)); ctx.fillStyle = A.rgb('#c2601c', a); ctx.beginPath(); ctx.arc(bx, by, 0.04, 0, TAU); ctx.fill(); }
    function match(ctx, I, h) {
      const st = I.st, t = I.t, ph = st.ct, [x, y] = bodyPt(h, 0.3, 1.05, 3.1), sw = ph < 0.25 ? Math.sin((ph / 0.25) * Math.PI) * 0.35 : 0, burn = ph < 0.25 ? 0 : cl((ph - 0.25) / 2.6);
      const bx = x + sw, by = y + Math.sin(t * 2) * 0.06, ang = -0.5 + sw * 0.6, L = 0.95 * (1 - 0.35 * burn);
      const hx = bx + Math.sin(ang) * L, hy = by - Math.cos(ang) * L;
      ctx.lineCap = 'round'; ctx.strokeStyle = '#7a5a30'; ctx.lineWidth = 0.13; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.strokeStyle = '#ecd09a'; ctx.lineWidth = 0.07; ctx.stroke();
      if (burn > 0) { ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 0.1; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - Math.sin(ang) * 0.2, hy + Math.cos(ang) * 0.2); ctx.stroke(); }
      ctx.lineCap = 'butt';
      ctx.fillStyle = burn > 0 ? '#2a1a10' : '#d83a2a'; ctx.strokeStyle = '#5a1008'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.ellipse(hx, hy, 0.11, 0.14, ang, 0, TAU); ctx.fill(); ctx.stroke();
      const fl = ph < 0.25 ? 0 : ph < 0.5 ? 1.5 : Math.max(0, 1 - burn) * (0.9 + 0.1 * Math.sin(t * 20));
      if (fl > 0.02) {
        const fh = 0.55 * fl, fw = 0.2 * Math.min(1.3, fl);
        K.add(ctx); K.glow(ctx, '#ffb13b', hx, hy - fh * 0.4, 1.2 * fl + 0.3, 0.6); K.norm(ctx);
        ctx.fillStyle = '#ff8a2a'; ctx.strokeStyle = '#a83a0a'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(hx, hy - fh - 0.1 + Math.sin(t * 13) * 0.04); ctx.quadraticCurveTo(hx + fw * 1.3, hy - fh * 0.2, hx, hy + 0.12); ctx.quadraticCurveTo(hx - fw * 1.3, hy - fh * 0.2, hx, hy - fh - 0.1); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff2a8'; ctx.beginPath(); ctx.ellipse(hx, hy - fh * 0.15, fw * 0.45, fh * 0.45, 0, 0, TAU); ctx.fill();
      }
    }
    SIG.spark = {
      init(I, st) { st.ct = 0; },
      tint() { return { c: [255, 236, 180], k: 0.15, e: 0.08 }; },
      light(I) { return { r: 6, c: '#ffd27a', f: 0.35 + 0.35 * cl(1 - I.st.ct / 3) }; },
      update(I, dt, h) {
        const st = I.st, was = st.ct; st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        const [x, , wy] = bodyPt(h, 0.3, 1.05, 3.1), burst = (n) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = A.rnd(1, 2.6); I.add({ x: x + 0.3, y: wy, z: h.z + 3.9, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: A.rnd(0.5, 2.5), g: -9, floor: 0.35, s: A.rnd(0.12, 0.2), life: A.rnd(0.7, 1.3), draw: popDraw }); } };
        if (was < 0.25 && st.ct >= 0.25) burst(12);
        if (st.ct > 0.5 && st.ct < 2.6 && Math.random() < dt * 4) burst(1);
        if (st.ct > 2.9 && st.ct < 3.4 && Math.random() < dt * 8) I.add({ x: x + 0.3, y: wy, z: h.z + 4.0, vz: 0.6, vx: 0.2, life: 1.4, draw: (c, p, bx, by, al) => { c.fillStyle = A.rgb('#8a8a8a', al * 0.5); c.beginPath(); c.arc(bx + Math.sin(p.age * 4) * 0.1, by, 0.1 + p.age * 0.15, 0, TAU); c.fill(); } });
      },
      ground(ctx, I, h) { disc(ctx, h, 2, 'rgba(255,210,120,0.35)', 'rgba(255,210,120,0)'); },
      front(ctx, I, h) { match(ctx, I, h); },
    };
  }

  // EMBER — what's left of a campfire smoulders beside you: charred logs in a ring of stones, coals
  // breathing red between them, a thread of smoke and embers floating up.
  {
    const FX = 1.5, FY = -0.9, ST = []; for (let i = 0; i < 9; i++) ST.push([(i / 9) * TAU + A.hash(i) * 0.3, 0.2 + A.hash(i * 3) * 0.06]);
    SIG.ember = {
      tint() { return { c: [255, 200, 160], k: 0.15, e: 0.08 }; },
      light(I) { return { r: 7, c: '#ff8a3d', f: 0.45 + 0.1 * Math.sin(I.t * 3) }; },
      update(I, dt, h) {
        const st = I.st; st.es = (st.es || 0) + dt * 5; while (st.es > 1) { st.es -= 1; I.add({ x: h.x + FX + A.rnd(-0.3, 0.3), y: h.y + FY + A.rnd(-0.2, 0.2), z: h.z + 0.3, vz: A.rnd(0.9, 1.6), vx: A.rnd(-0.2, 0.3), life: A.rnd(1.6, 2.6), add: 1, upd: (p, d) => { p.x += (p.vx + Math.sin(p.age * 4 + p.sw) * 0.4) * d; p.z += p.vz * d; }, draw: (c, p, bx, by, al) => { c.fillStyle = A.rgb(al > 0.5 ? '#ffd27a' : '#ff6a2a', al); c.fillRect(bx - 0.05, by - 0.05, 0.1, 0.1); } }); }
        st.ss = (st.ss || 0) + dt * 2.5; while (st.ss > 1) { st.ss -= 1; I.add({ x: h.x + FX, y: h.y + FY, z: h.z + 0.5, vz: 0.8, life: 3, upd: (p, d) => { p.x += Math.sin(p.age * 1.5 + p.sw) * 0.3 * d + 0.12 * d; p.z += p.vz * d; }, draw: (c, p, bx, by, al) => { c.fillStyle = A.rgb('#6a6060', al * 0.3); c.beginPath(); c.arc(bx, by, 0.12 + p.age * 0.12, 0, TAU); c.fill(); } }); }
      },
      ground(ctx, I, h) {
        const t = I.t, x = h.x + FX, y = BY(h.y + FY, h.z);
        disc(ctx, { x: h.x + FX, y: h.y + FY, z: h.z }, 2.2, 'rgba(255,140,60,0.4)', 'rgba(255,140,60,0)');
        ctx.fillStyle = '#3a3030'; ctx.beginPath(); ctx.ellipse(x, y, 0.62, 0.62 * S, 0, 0, TAU); ctx.fill();
        for (let i = 0; i < 7; i++) { const a = i * 2.3, r = 0.25 * A.hash(i * 5), k = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7); ctx.fillStyle = A.rgb(A.mix([150, 30, 10], [255, 170, 60], k), 1); ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r * S, 0.13, 0.08, a, 0, TAU); ctx.fill(); }
        for (const [a, r] of ST) { const sx = x + Math.cos(a) * 0.78, sy = y + Math.sin(a) * 0.78 * S; ctx.fillStyle = '#8a8478'; ctx.strokeStyle = '#4a463e'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.ellipse(sx, sy - 0.05, r, r * 0.7, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
        // charred logs, glowing where they're cracked
        ctx.lineCap = 'round';
        for (const [a, l] of [[0.4, 0.62], [2.5, 0.58], [4.4, 0.55]]) { const x0 = x + Math.cos(a) * 0.55, y0 = y + Math.sin(a) * 0.4 - 0.05, x1 = x - Math.cos(a) * 0.05, y1 = y - 0.18; ctx.strokeStyle = '#2a2020'; ctx.lineWidth = 0.2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.strokeStyle = A.rgb('#ff6a2a', 0.6 + 0.4 * Math.sin(t * 3 + a)); ctx.lineWidth = 0.035; ctx.setLineDash([0.06, 0.1]); ctx.stroke(); ctx.setLineDash([]); }
        ctx.lineCap = 'butt';
      },
    };
  }

  // DEWDROP — one big drop of morning water hangs at your shoulder with the world upside down inside
  // it. Grass has come up round your feet, beaded with dew, and the drop lets fall a drip now and then.
  {
    const GR = []; for (let i = 0; i < 26; i++) { const a = A.hash(i * 3) * TAU, r = 1.2 + A.hash(i * 5) * 1.1; GR.push([Math.cos(a) * r, Math.sin(a) * r, 0.45 + A.hash(i * 7) * 0.4, A.hash(i * 9) - 0.5]); }
    function grass(ctx, I, h, front) {
      const t = I.t;
      for (const [x, y, H, l] of GR) {
        if ((y > 0) !== front) continue; const bx = h.x + x, by = BY(h.y + y, h.z), sw = Math.sin(t * 1.5 + x) * 0.06;
        ctx.fillStyle = '#4aa84a'; ctx.strokeStyle = '#1e5a22'; ctx.lineWidth = 0.025;
        for (const d of [-0.08, 0.04, 0.12]) { const tx = bx + d + l * 0.3 + sw, ty = by - H * (1 - Math.abs(d)); ctx.beginPath(); ctx.moveTo(bx + d - 0.04, by); ctx.quadraticCurveTo(bx + d, by - H * 0.5, tx, ty); ctx.quadraticCurveTo(bx + d + 0.02, by - H * 0.5, bx + d + 0.04, by); ctx.fill(); ctx.stroke(); }
        const dx = bx + l * 0.3 + sw + 0.03, dy = by - H * 0.95 + 0.06; ctx.fillStyle = 'rgba(200,240,255,0.95)'; ctx.strokeStyle = '#3a9be0'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.arc(dx, dy, 0.06, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(dx - 0.02, dy - 0.02, 0.018, 0, TAU); ctx.fill();
      }
    }
    function drop(ctx, I, h) {
      const t = I.t, [x, y0] = bodyPt(h, 0.2, -1.15, 3.5), y = y0 + Math.sin(t * 1.4) * 0.1, R = 0.55;
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.clip();
      const g = ctx.createLinearGradient(0, y - R, 0, y + R); g.addColorStop(0, '#5ab84a'); g.addColorStop(0.45, '#8ad86a'); g.addColorStop(0.55, '#bfe8ff'); g.addColorStop(1, '#6ac0f0');
      ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2);
      ctx.fillStyle = 'rgba(90,90,100,0.7)'; ctx.fillRect(x - 0.06, y - 0.25, 0.12, 0.2);
      const rg = ctx.createRadialGradient(x, y, R * 0.5, x, y, R); rg.addColorStop(0, 'rgba(230,248,255,0)'); rg.addColorStop(1, 'rgba(40,120,200,0.55)'); ctx.fillStyle = rg; ctx.fillRect(x - R, y - R, R * 2, R * 2);
      ctx.restore();
      ctx.strokeStyle = '#2a7ac0'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x - 0.2, y - 0.25, 0.13, 0.08, -0.6, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x + 0.25, y + 0.25, 0.04, 0, TAU); ctx.fill();
    }
    SIG.dewdrop = {
      init(I, st) { st.dc = 0; },
      tint() { return { c: [210, 240, 255], k: 0.15, e: 0.06 }; },
      light() { return { r: 6, c: '#7fd3ff', f: 0.4 }; },
      update(I, dt, h) {
        const st = I.st; st.dc += dt; if (st.dc > 2.2) { st.dc = 0; const [x, , wy] = bodyPt(h, 0.2, -1.15, 3.5); I.add({ x, y: wy, z: h.z + 2.9, g: -9, life: 3, upd: (p, d, I2, host) => { if (p.land) { p.r += d * 0.8; return; } p.vz += p.g * d; p.z += p.vz * d; if (p.z <= host.z) { p.z = host.z; p.land = 1; p.r = 0.05; p.life = p.age + 0.8; } }, draw: (c, p, bx, by, al) => { if (p.land) { c.strokeStyle = A.rgb('#3a9be0', al); c.lineWidth = 0.035; c.beginPath(); c.ellipse(bx, by, p.r, p.r * S, 0, 0, TAU); c.stroke(); } else { c.fillStyle = '#bfe8ff'; c.strokeStyle = '#2a7ac0'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(bx, by - 0.16); c.quadraticCurveTo(bx + 0.09, by, bx, by + 0.06); c.quadraticCurveTo(bx - 0.09, by, bx, by - 0.16); c.fill(); c.stroke(); } } }); }
      },
      ground(ctx, I, h) { disc(ctx, h, 2.6, 'rgba(120,210,255,0.35)', 'rgba(120,210,255,0)'); },
      back(ctx, I, h) { grass(ctx, I, h, false); if (Math.sin(yawOf(h)) < 0) drop(ctx, I, h); },
      front(ctx, I, h) { grass(ctx, I, h, true); if (Math.sin(yawOf(h)) >= 0) drop(ctx, I, h); },
    };
  }

  // MOSS — moss has grown up round your feet in soft lumps, with tiny toadstools in it, and has started
  // on you too: tufts on your shoulders and the top of your head.
  {
    const PAT = []; for (let i = 0; i < 9; i++) { const a = A.hash(i * 3) * TAU, r = 0.9 + A.hash(i * 5) * 1.6; PAT.push([Math.cos(a) * r, Math.sin(a) * r, 0.35 + A.hash(i * 7) * 0.35]); }
    const MUSH = [[1.4, 0.6, '#d84a3a'], [-1.2, 1.1, '#c8884a'], [-0.6, -1.6, '#d84a3a'], [1.9, -0.9, '#c8884a']];
    function tuft(ctx, x, y, s, t) { ctx.fillStyle = '#3f8a2c'; ctx.strokeStyle = '#1e4a14'; ctx.lineWidth = 0.025; ctx.beginPath(); for (let k = 0; k < 5; k++) { const a = Math.PI + (k / 4) * Math.PI, r = s * (0.6 + 0.15 * Math.sin(k * 3)); ctx.moveTo(x + Math.cos(a) * s * 0.8 + r * 0.5, y + Math.sin(a) * s * 0.4); ctx.arc(x + Math.cos(a) * s * 0.8, y + Math.sin(a) * s * 0.4, r * 0.5, 0, TAU); } ctx.stroke(); ctx.fill(); ctx.fillStyle = '#7ccf5a'; ctx.beginPath(); ctx.arc(x - s * 0.2, y - s * 0.35, s * 0.25, 0, TAU); ctx.arc(x + s * 0.25, y - s * 0.3, s * 0.2, 0, TAU); ctx.fill(); }
    SIG.moss = {
      tint() { return { c: [200, 230, 180], k: 0.18, e: 0.04 }; },
      light() { return { r: 6, c: '#7ccf5a', f: 0.35 }; },
      update(I, dt, h) { const st = I.st; st.sp = (st.sp || 0) + dt * 3; while (st.sp > 1) { st.sp -= 1; const a = Math.random() * TAU, r = A.rnd(0.8, 2.4); I.add({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, z: h.z + 0.2, vz: A.rnd(0.3, 0.6), life: 2.5, draw: (c, p, bx, by, al) => { c.fillStyle = A.rgb('#c4f29a', al); c.beginPath(); c.arc(bx + Math.sin(p.age * 3 + p.sw) * 0.08, by, 0.05, 0, TAU); c.fill(); } }); } },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        for (const [x, y, r] of PAT) { ctx.fillStyle = '#3f8a2c'; ctx.beginPath(); for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU, q = r * (0.7 + 0.3 * A.hash(k + x * 10)); ctx.moveTo(x + Math.cos(a) * q * 0.6 + q * 0.5, y + Math.sin(a) * q * 0.6); ctx.arc(x + Math.cos(a) * q * 0.6, y + Math.sin(a) * q * 0.6, q * 0.5, 0, TAU); } ctx.fill(); ctx.fillStyle = '#7ccf5a'; ctx.beginPath(); for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.5; ctx.moveTo(x + Math.cos(a) * r * 0.35 + r * 0.25, y + Math.sin(a) * r * 0.35); ctx.arc(x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35, r * 0.25, 0, TAU); } ctx.fill(); }
        ctx.restore();
        for (const [x, y, c] of MUSH) { const mx = h.x + x, my = BY(h.y + y, h.z), b = Math.sin(t * 2 + x) * 0.02; ctx.fillStyle = '#f4ead8'; ctx.fillRect(mx - 0.05, my - 0.25, 0.1, 0.25); ctx.fillStyle = c; ctx.strokeStyle = '#4a1a10'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.ellipse(mx, my - 0.27 + b, 0.18, 0.13, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(mx - 0.06, my - 0.33 + b, 0.03, 0, TAU); ctx.arc(mx + 0.07, my - 0.31 + b, 0.025, 0, TAU); ctx.fill(); }
      },
      front(ctx, I, h) {
        const t = I.t, pts = [bodyPt(h, 0, 0, 4.4), bodyPt(h, 0, 0.72, 3.05), bodyPt(h, 0, -0.72, 3.05)];
        tuft(ctx, pts[0][0], pts[0][1], 0.42, t); tuft(ctx, pts[1][0], pts[1][1], 0.3, t); tuft(ctx, pts[2][0], pts[2][1], 0.3, t);
      },
    };
  }

  // PEBBLE — three little stones with little eyes. Stand still and they sit round you; walk and they
  // hop along behind you in a line, smallest last.
  {
    const SZ = [0.36, 0.29, 0.23], HOME = [2.2, 3.5, 4.8];
    function pebble(ctx, x, y, z, s, look, t, i) {
      ctx.fillStyle = 'rgba(40,36,30,0.25)'; ctx.beginPath(); ctx.ellipse(x, y + 0.02, s * 1.1, s * 0.4, 0, 0, TAU); ctx.fill();
      const py = y - z * C - s * 0.55;
      ctx.fillStyle = ['#a8a29a', '#b8b0a4', '#9a948c'][i]; ctx.strokeStyle = '#4e4842'; ctx.lineWidth = 0.035;
      ctx.beginPath(); ctx.moveTo(x - s, py + s * 0.4); ctx.quadraticCurveTo(x - s * 1.05, py - s * 0.6, x - s * 0.1, py - s * 0.62); ctx.quadraticCurveTo(x + s * 1.05, py - s * 0.6, x + s, py + s * 0.3); ctx.quadraticCurveTo(x + s * 0.8, py + s * 0.62, x, py + s * 0.6); ctx.quadraticCurveTo(x - s * 0.8, py + s * 0.62, x - s, py + s * 0.4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(x - s * 0.4, py - s * 0.3, s * 0.3, s * 0.12, -0.3, 0, TAU); ctx.fill();
      const blink = ((t + i * 1.3) % 3.1) < 0.12 ? 0.2 : 1; ctx.fillStyle = '#1a1614';
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + look * s * 0.3 + d * s * 0.26, py, s * 0.09, s * 0.13 * blink, 0, 0, TAU); ctx.fill(); }
    }
    function draw(ctx, I, h, front) { const st = I.st, t = I.t; if (!st.p) return; for (let i = 0; i < 3; i++) { const p = st.p[i]; if ((p.y >= h.y) !== front) continue; pebble(ctx, p.x, BY(p.y, h.z), p.z, SZ[i] * 1.2, h.x > p.x ? 1 : -1, t, i); } }
    SIG.pebble = {
      tint() { return { c: [216, 210, 200], k: 0.15, e: 0 }; },
      light() { return { r: 5, c: '#d6d0c6', f: 0.3 }; },
      update(I, dt, h) {
        const st = I.st, t = I.t, mv = (h.moving || 0) > 0.12;
        if (!st.p) st.p = HOME.map((a, i) => ({ x: h.x + Math.cos(a) * 1.5, y: h.y + Math.sin(a) * 1.2, z: 0, ph: i }));
        for (let i = 0; i < 3; i++) {
          const p = st.p[i], lead = i ? st.p[i - 1] : { x: h.x, y: h.y };
          let tx, ty;
          if (mv) { const dx = p.x - lead.x, dy = p.y - lead.y, d = Math.hypot(dx, dy) || 1, gap = i ? 0.75 : 1.1; tx = lead.x + (dx / d) * gap; ty = lead.y + (dy / d) * gap; }
          else { tx = h.x + Math.cos(HOME[i]) * 1.5; ty = h.y + Math.sin(HOME[i]) * 1.2; }
          const k = Math.min(1, dt * (mv ? 9 : 2.5)); p.x += (tx - p.x) * k; p.y += (ty - p.y) * k;
          p.ph += dt * (mv ? 9 : 0);
          p.z = mv ? Math.abs(Math.sin(p.ph)) * 0.3 : Math.max(0, Math.sin(t * 3 + i * 2)) ** 12 * 0.5;
        }
      },
      ground(ctx, I, h) { disc(ctx, h, 2.2, 'rgba(200,192,180,0.35)', 'rgba(200,192,180,0)'); },
      back(ctx, I, h) { draw(ctx, I, h, false); },
      front(ctx, I, h) { draw(ctx, I, h, true); },
    };
  }

  // BREEZE — a cool draft drifts past you: curling wind marks slide by at all heights, carrying
  // dandelion seeds with them, and the ground is brushed with it.
  {
    const CU = []; for (let i = 0; i < 6; i++) CU.push([A.hash(i * 3), 0.4 + A.hash(i * 5) * 3.6, (A.hash(i * 7) - 0.5) * 2.4, 0.9 + A.hash(i * 9) * 0.6]);
    const SE = []; for (let i = 0; i < 8; i++) SE.push([A.hash(i * 11), 1 + A.hash(i * 13) * 3.4, (A.hash(i * 17) - 0.5) * 2.6, A.hash(i * 19) * TAU]);
    const X0 = -3.2, X1 = 3.2;
    function curl(ctx, x, y, L, a) {
      ctx.strokeStyle = A.rgb('#2a7a66', a * 0.8); ctx.lineWidth = 0.13; ctx.lineCap = 'round';
      const path = () => { ctx.beginPath(); ctx.moveTo(x - L, y); ctx.bezierCurveTo(x - L * 0.5, y - 0.1, x, y + 0.08, x + L * 0.25, y); ctx.arc(x + L * 0.25, y - 0.18, 0.18, Math.PI / 2, -Math.PI * 0.9, true); };
      path(); ctx.stroke(); ctx.strokeStyle = A.rgb('#ffffff', a); ctx.lineWidth = 0.06; path(); ctx.stroke(); ctx.lineCap = 'butt';
    }
    function seed(ctx, x, y, r, a) { ctx.strokeStyle = A.rgb('#6a6a5a', a); ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(r) * 0.25, y + Math.cos(r) * 0.25); ctx.stroke(); ctx.strokeStyle = A.rgb('#ffffff', a); ctx.beginPath(); for (let k = 0; k < 8; k++) { const b = (k / 8) * TAU; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(b) * 0.14, y + Math.sin(b) * 0.14); } ctx.stroke(); ctx.fillStyle = A.rgb('#8a7a5a', a); ctx.beginPath(); ctx.arc(x + Math.sin(r) * 0.25, y + Math.cos(r) * 0.25, 0.03, 0, TAU); ctx.fill(); }
    function pass(ctx, I, h, front) {
      const t = I.t;
      for (const [ph, z, y, v] of CU) { if ((y > 0) !== front) continue; const u = (ph + t * 0.18 * v) % 1, x = h.x + X0 + (X1 - X0) * u, a = Math.min(1, u * 5, (1 - u) * 5); curl(ctx, x, BY(h.y + y, h.z + z + Math.sin(t + ph * 9) * 0.15), 0.8, a); }
      for (const [ph, z, y, r] of SE) { if ((y > 0) !== front) continue; const u = (ph + t * 0.14) % 1, x = h.x + X0 + (X1 - X0) * u, a = Math.min(1, u * 5, (1 - u) * 5); seed(ctx, x, BY(h.y + y, h.z + z + Math.sin(t * 1.5 + r) * 0.3), Math.sin(t * 2 + r) * 0.5, a); }
    }
    SIG.breeze = {
      tint() { return { c: [225, 248, 240], k: 0.15, e: 0.05 }; },
      light() { return { r: 6, c: '#d8f5ec', f: 0.35 }; },
      ground(ctx, I, h) {
        const t = I.t; disc(ctx, h, 2.4, 'rgba(180,235,215,0.35)', 'rgba(180,235,215,0)');
        ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.lineCap = 'round'; ctx.lineWidth = 0.05;
        for (let i = 0; i < 5; i++) { const u = (i / 5 + t * 0.25) % 1, x = -2.4 + u * 4.8, y = -1.6 + i * 0.8; ctx.strokeStyle = A.rgb('#3a8a76', 0.4 * Math.min(1, u * 4, (1 - u) * 4)); ctx.beginPath(); ctx.moveTo(x - 0.6, y); ctx.lineTo(x + 0.6, y); ctx.stroke(); }
        ctx.restore();
      },
      back(ctx, I, h) { pass(ctx, I, h, false); },
      front(ctx, I, h) { pass(ctx, I, h, true); },
    };
  }

  // GLINT — every so often a gleam of light slides across you like you've just been polished, and
  // little star-glints wink on your edges.
  {
    const wash = 'rgb(255,250,225)';
    SIG.glint = {
      init(I, st) { st.ct = 0; },
      tint() { return { c: [255, 236, 170], k: 0.25, e: 0.08 }; },
      light() { return { r: 6, c: '#ffd86b', f: 0.4 }; },
      update(I, dt) { const st = I.st; st.ct += dt; if (st.ct >= 2.0) st.ct -= 2.0; },
      ground(ctx, I, h) {
        const t = I.t; disc(ctx, h, 2.2, 'rgba(255,216,107,0.35)', 'rgba(255,216,107,0)');
        for (let i = 0; i < 8; i++) { const a = A.hash(i * 3) * TAU, r = 0.9 + A.hash(i * 5) * 1.4, k = Math.max(0, Math.sin(t * 2.2 + i * 2.4)) ** 4; if (k > 0.1) flare4(ctx, h.x + Math.cos(a) * r, BY(h.y + Math.sin(a) * r, h.z), 0.22 * k, A.rgb('#c88f12', k)); }
      },
      front(ctx, I, h) {
        const st = I.st, t = I.t, fc = K.faces(ctx, h, st, wash, 'gl'); if (!fc) return;
        const fy = BY(h.y, h.z), x0 = h.x + fc.ox, y0 = fy + fc.oy, u = st.ct / 0.9;
        if (u < 1) {
          const cx = x0 - 1 + (fc.ww + 2) * u;
          ctx.save(); ctx.beginPath(); ctx.moveTo(cx - 0.35, y0 - 0.5); ctx.lineTo(cx + 0.45, y0 - 0.5); ctx.lineTo(cx + 0.05, y0 + fc.wh + 0.5); ctx.lineTo(cx - 0.75, y0 + fc.wh + 0.5); ctx.closePath(); ctx.clip();
          ctx.globalAlpha = 0.75; ctx.drawImage(fc.cv, 0, 0, fc.w, fc.h, x0, y0, fc.ww, fc.wh); ctx.globalAlpha = 1; ctx.restore();
        }
        for (let i = 0; i < 4; i++) { const k = Math.max(0, Math.sin(t * 1.9 + i * 1.6)) ** 10; if (k < 0.15) continue; const px = x0 + fc.ww * A.hash(i * 7 + Math.floor((t * 1.9 + i * 1.6) / TAU) * 13), py = y0 + fc.wh * (0.15 + 0.7 * A.hash(i * 11 + Math.floor((t * 1.9 + i * 1.6) / TAU) * 17)); K.add(ctx); K.glow(ctx, '#ffd86b', px, py, 0.5, 0.6 * k); K.norm(ctx); flare4(ctx, px, py, 0.32 * k, A.rgb('#ffffff', k)); ctx.strokeStyle = A.rgb('#c88f12', k * 0.7); ctx.lineWidth = 0.02; ctx.stroke(); }
      },
    };
  }

  // HAZE — pink candyfloss fog has gathered round your feet in puffs, drifting slowly round you, and a
  // couple of wrapped sweets bob in the air.
  {
    const PF = []; for (let i = 0; i < 9; i++) PF.push([(i / 9) * TAU, 1.5 + A.hash(i * 3) * 0.9, 0.42 + A.hash(i * 5) * 0.25]);
    function puff(ctx, x, y, s) { ctx.fillStyle = '#ffc8de'; ctx.strokeStyle = '#d97aa8'; ctx.lineWidth = 0.035; ctx.beginPath(); for (const [dx, dy, r] of [[-0.5, 0.05, 0.42], [0, -0.15, 0.55], [0.5, 0.02, 0.42], [0.1, 0.15, 0.4]]) { ctx.moveTo(x + dx * s + r * s, y + dy * s); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); } ctx.stroke(); ctx.fill(); ctx.fillStyle = 'rgba(255,240,248,0.9)'; ctx.beginPath(); ctx.ellipse(x - 0.1 * s, y - 0.32 * s, 0.25 * s, 0.12 * s, 0, 0, TAU); ctx.fill(); }
    function candy(ctx, x, y, r, col) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillStyle = col; ctx.strokeStyle = '#8a3a6a'; ctx.lineWidth = 0.03; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 0.16, 0); ctx.lineTo(d * 0.36, -0.13); ctx.lineTo(d * 0.36, 0.13); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, 0, 0.18, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(0, 0, 0.1, 0.5, 2.5); ctx.stroke(); ctx.restore(); }
    function puffs(ctx, I, h, front) { const t = I.t; for (const [a0, r, s] of PF) { const a = a0 + t * 0.15; if ((Math.sin(a) > 0) !== front) continue; puff(ctx, h.x + Math.cos(a) * r, BY(h.y + Math.sin(a) * r, h.z + 0.25 + Math.sin(t + a0) * 0.06), s); } }
    function candies(ctx, I, h, front) { const t = I.t; for (let i = 0; i < 3; i++) { const a = t * 0.5 + (i / 3) * TAU; if ((Math.sin(a) > 0) !== front) continue; candy(ctx, h.x + Math.cos(a) * 1.7, BY(h.y + Math.sin(a) * 1.4, h.z + 2.6 + Math.sin(t * 1.7 + i) * 0.25), Math.sin(t + i) * 0.4, ['#ff8fb8', '#ffd86b', '#9ad8ff'][i]); } }
    SIG.haze = {
      tint() { return { c: [255, 215, 232], k: 0.2, e: 0.08 }; },
      light() { return { r: 6, c: '#ffb3d1', f: 0.4 }; },
      ground(ctx, I, h) { disc(ctx, h, 2.8, 'rgba(255,179,209,0.45)', 'rgba(255,179,209,0)'); },
      back(ctx, I, h) { puffs(ctx, I, h, false); candies(ctx, I, h, false); },
      front(ctx, I, h) { puffs(ctx, I, h, true); candies(ctx, I, h, true); },
    };
  }

  // TIDE — a ring of seawater lies round you, and a little wave runs round it forever, curling and
  // breaking into foam. Shells and a starfish lie in the shallows.
  {
    const SH = [[1.9, 0.6, 0], [-1.6, 1.3, 1], [-0.4, -2.1, 0], [2.0, -1.2, 2]];
    function wave(ctx, I, h, front) {
      const t = I.t, a0 = t * 0.9, R = 2.1;
      for (let k = 11; k >= 0; k--) {
        const a = a0 - k * 0.09, s = Math.sin(a); if ((s > 0) !== front) continue;
        const hgt = 0.55 * (1 - k / 12) ** 1.5, x = h.x + Math.cos(a) * R, y = BY(h.y + s * R, h.z), w = 0.42;
        ctx.fillStyle = k < 3 ? '#e8f8ff' : A.rgb(A.mix([26, 111, 208], [120, 200, 255], k / 12), 0.95);
        ctx.beginPath(); ctx.ellipse(x, y - hgt * 0.5, w * 0.6, Math.max(0.05, hgt * 0.6 + 0.05), a + Math.PI / 2, 0, TAU); ctx.fill();
      }
      const x = h.x + Math.cos(a0) * R, y = BY(h.y + Math.sin(a0) * R, h.z) - 0.4; if ((Math.sin(a0) > 0) === front) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); for (let i = 0; i < 4; i++) { ctx.moveTo(x + (i - 1.5) * 0.12 + 0.07, y - (i % 2) * 0.06); ctx.arc(x + (i - 1.5) * 0.12, y - (i % 2) * 0.06, 0.07, 0, TAU); } ctx.fill(); }
    }
    SIG.tide = {
      tint() { return { c: [200, 235, 255], k: 0.15, e: 0.05 }; },
      light() { return { r: 6, c: '#3fb6ff', f: 0.4 }; },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.fillStyle = 'rgba(232,214,170,0.5)'; ctx.beginPath(); ctx.arc(0, 0, 3.0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(63,182,255,0.55)'; ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, TAU); ctx.arc(0, 0, 1.55, 0, TAU, true); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(0, 0, 2.6 + 0.05 * Math.sin(t * 2), 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 1.55, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(26,111,208,0.45)'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(0, 0, 2.1, t * 0.9 - 2.5, t * 0.9 - 0.3); ctx.stroke();
        for (const [x, y, k] of SH) {
          if (k === 2) { ctx.fillStyle = '#ff8a5a'; ctx.strokeStyle = '#a83a1a'; ctx.lineWidth = 0.03; ctx.beginPath(); for (let j = 0; j < 10; j++) { const a = (j / 10) * TAU - Math.PI / 2, r = j % 2 ? 0.1 : 0.28; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); continue; }
          ctx.fillStyle = k ? '#ffe0d0' : '#fff4e0'; ctx.strokeStyle = '#b8846a'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(x, y + 0.15); ctx.arc(x, y + 0.05, 0.25, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); for (let j = 1; j < 5; j++) { const a = Math.PI * (1.05 + 0.9 * j / 5); ctx.moveTo(x, y + 0.15); ctx.lineTo(x + Math.cos(a) * 0.25, y + 0.05 + Math.sin(a) * 0.25); } ctx.stroke();
        }
        ctx.restore();
      },
      back(ctx, I, h) { wave(ctx, I, h, false); },
      front(ctx, I, h) { wave(ctx, I, h, true); },
    };
  }

  // STATIC — a balloon has stuck itself to your side and won't let go, little sparks snapping between
  // it and you, and the static has your hair standing straight up.
  {
    function balloon(ctx, I, h) {
      const t = I.t, [bx, by] = bodyPt(h, 0.15, 1.05, 3.0), x = bx + Math.sin(t * 1.2) * 0.08, y = by - 0.4 + Math.sin(t * 1.7) * 0.06;
      ctx.strokeStyle = '#6a6a7a'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(x, y + 0.55); ctx.bezierCurveTo(x + 0.2, y + 0.9, x - 0.15, y + 1.2, x + 0.05, y + 1.6); ctx.stroke();
      const g = ctx.createRadialGradient(x - 0.15, y - 0.2, 0.05, x, y, 0.6); g.addColorStop(0, '#ff9ab0'); g.addColorStop(1, '#d83a5a');
      ctx.fillStyle = g; ctx.strokeStyle = '#7a1a2a'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.ellipse(x, y, 0.42, 0.52, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d83a5a'; ctx.beginPath(); ctx.moveTo(x - 0.07, y + 0.6); ctx.lineTo(x + 0.07, y + 0.6); ctx.lineTo(x, y + 0.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(x - 0.17, y - 0.24, 0.08, 0.14, 0.4, 0, TAU); ctx.fill();
      return [x, y];
    }
    function zig(ctx, x0, y0, x1, y1, n, j, seed) { ctx.beginPath(); ctx.moveTo(x0, y0); for (let k = 1; k < n; k++) { const u = k / n; ctx.lineTo(x0 + (x1 - x0) * u + (A.hash(seed + k) - 0.5) * j, y0 + (y1 - y0) * u + (A.hash(seed + k * 7) - 0.5) * j); } ctx.lineTo(x1, y1); ctx.stroke(); }
    SIG.static = {
      tint() { return { c: [215, 235, 255], k: 0.15, e: 0.06 }; },
      light() { return { r: 6, c: '#9fd8ff', f: 0.4 }; },
      ground(ctx, I, h) { const t = I.t; disc(ctx, h, 2.2, 'rgba(159,216,255,0.35)', 'rgba(159,216,255,0)'); ctx.save(); K.ground(ctx, h.x, h.y, h.z); ctx.strokeStyle = 'rgba(90,138,255,0.55)'; ctx.lineWidth = 0.05; ctx.setLineDash([0.2, 0.15]); ctx.lineDashOffset = t; ctx.beginPath(); ctx.arc(0, 0, 1.7, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); },
      front(ctx, I, h) {
        const t = I.t, f = Math.floor(t * 12), [hx, hy] = bodyPt(h, 0, 0, 4.3);
        // hair on end
        ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) { const x = hx - 0.45 + i * 0.18, l = 0.35 + A.hash(i + f * 3) * 0.12; ctx.strokeStyle = '#3a4a6a'; ctx.lineWidth = 0.05; zig(ctx, x, hy, x + (i - 2.5) * 0.08, hy - l, 4, 0.1, i * 31 + f); }
        const [bx, by] = balloon(ctx, I, h), [sx, sy] = bodyPt(h, 0.1, 0.62, 2.6);
        if ((f % 5) < 2) { ctx.strokeStyle = '#5a8aff'; ctx.lineWidth = 0.06; zig(ctx, sx, sy, bx - 0.35, by + 0.1, 5, 0.22, f * 13); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.025; zig(ctx, sx, sy, bx - 0.35, by + 0.1, 5, 0.22, f * 13); }
        if ((f % 7) === 3) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.03; zig(ctx, hx, hy - 0.4, hx + 0.4, hy - 0.8, 3, 0.15, f); }
        ctx.lineCap = 'butt';
      },
    };
  }

  // BLOOM — a crown of flowers sits on your head. Petals fall from it, but never land: just above the
  // ground each one stops, turns, and floats back up.
  {
    const FL = []; for (let i = 0; i < 8; i++) FL.push([(i / 8) * TAU, ['#ff8fb8', '#ffffff', '#ffc89a', '#ff5a8f'][i % 4]]);
    function crown(ctx, I, h, front) {
      const [cx, cy] = [h.x, BY(h.y, h.z + 4.2)];
      for (const [a0, col] of FL) {
        const a = a0 + yawOf(h); if ((Math.sin(a) > 0) !== front) continue;
        const x = cx + Math.cos(a) * 0.62, y = cy + Math.sin(a) * 0.62 * S, sc = 0.85 + 0.15 * Math.sin(a);
        ctx.fillStyle = '#4a9a3a'; ctx.beginPath(); ctx.ellipse(x + 0.16, y + 0.06, 0.14 * sc, 0.06 * sc, 0.4, 0, TAU); ctx.fill();
        ctx.fillStyle = col; ctx.strokeStyle = '#b84a7a'; ctx.lineWidth = 0.025; ctx.beginPath();
        for (let k = 0; k < 5; k++) { const b = (k / 5) * TAU, px = x + Math.cos(b) * 0.11 * sc, py = y + Math.sin(b) * 0.11 * sc; ctx.moveTo(px + 0.09 * sc, py); ctx.arc(px, py, 0.09 * sc, 0, TAU); }
        ctx.stroke(); ctx.fill(); ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(x, y, 0.05 * sc, 0, TAU); ctx.fill();
      }
    }
    function pUpd(p, dt, I, host) {
      if (!p.up && p.z < host.z + 0.35) { p.up = 1; p.hold = 0.5; }
      if (p.up) { if (p.hold > 0) { p.hold -= dt; p.vz *= 0.8; } else p.vz += (0.9 - p.vz) * dt * 2; } else p.vz = -0.8;
      p.x += (Math.sin(p.age * 2 + p.sw) * 0.4) * dt + p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += dt * (p.up ? 1 : 3);
    }
    function pDraw(ctx, p, bx, by, a) { ctx.save(); ctx.translate(bx, by); ctx.rotate(p.rot); ctx.fillStyle = A.rgb(p.c, a); ctx.strokeStyle = A.rgb('#b84a7a', a * 0.6); ctx.lineWidth = 0.02; ctx.beginPath(); ctx.ellipse(0, 0, 0.13, 0.08, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
    SIG.bloom = {
      plateZ: 6.1,
      tint() { return { c: [255, 220, 232], k: 0.18, e: 0.06 }; },
      light() { return { r: 6, c: '#ff8fb8', f: 0.4 }; },
      update(I, dt, h) { const st = I.st; st.ps = (st.ps || 0) + dt * 5; while (st.ps > 1) { st.ps -= 1; const a = Math.random() * TAU; I.add({ x: h.x + Math.cos(a) * 0.6, y: h.y + Math.sin(a) * 0.5, z: h.z + 4.1, vx: Math.cos(a) * 0.35, vy: Math.sin(a) * 0.3, vz: -0.8, life: 7, c: FL[(Math.random() * 8) | 0][1], upd: pUpd, draw: pDraw }); } },
      ground(ctx, I, h) { disc(ctx, h, 2.4, 'rgba(255,143,184,0.35)', 'rgba(255,143,184,0)'); },
      back(ctx, I, h) { crown(ctx, I, h, false); },
      front(ctx, I, h) { crown(ctx, I, h, true); },
    };
  }
})();
