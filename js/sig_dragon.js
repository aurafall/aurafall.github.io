'use strict';
/* Aurafall — Dragonsoul. A fire dragon coiled around its wearer: scaled body on the ground,
   torso rearing up behind, bat wings, clawed forelegs, a horned head that breathes fire. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;

  // spine control points, local to the wearer (x right, y toward the camera, z up). tail → head
  const CP = [
    [2.4, 1.5, 0.18], [0.5, 2.75, 0.28], [-2.2, 2.0, 0.38], [-3.1, -0.3, 0.5], [-1.9, -2.6, 0.6],
    [0.7, -3.15, 0.7], [2.8, -1.9, 0.8], [1.7, -2.1, 1.5], [0.5, -2.2, 3.0], [0.15, -2.0, 4.6],
    [-0.25, -1.6, 6.0], [-1.0, -1.0, 7.0], [-2.0, -0.35, 7.25],
  ];
  const N = 88;
  const CHEST = 0.72; // spine fraction where wings and forelegs attach
  const radAt = (u) => (u < 0.1 ? A.lerp(0.04, 0.3, K.ease(u / 0.1)) : u < 0.6 ? A.lerp(0.3, 0.46, (u - 0.1) / 0.5) : u < 0.74 ? A.lerp(0.46, 0.52, (u - 0.6) / 0.14) : A.lerp(0.52, 0.31, (u - 0.74) / 0.26));
  const ARCH = [-0.4, 0.6, 3.2];
  const VIEW = [0, C, S]; // toward the camera
  const HS = 1.32; // head scale

  const COL = { dark: '#2a0504', flank: '#8c180b', top: '#5a0a06', hi: '#c8341a', belly: '#f0a845', belly2: '#c8782a', bone: '#f4e2c0', fire: '#ff6a1a', gold: '#ffd04a' };

  const sig = {
    plateZ: 15.2,
    view: { k: 0.52, y: -5.6 },
    init(I, st) {
      st.ph = 'idle'; st.pt = 0; st.next = 3.5; st.jaw = 0; st.fire = 0; st.scorch = 0; st.sx = -7.2; st.sy = 3.4;
      st.blink = 0; st.nextBlink = 2; st.emb = 0; st.smoke = 0;
      st.sp = []; for (let i = 0; i < N; i++) st.sp.push({ x: 0, y: 0, z: 0, sx: 0, sy: 0, nx: 0, ny: -1, tx: 1, ty: 0, r: 0.3, u: i / (N - 1), bf: 0 });
    },
    tint() { return { c: [64, 26, 20], k: 0.45, e: 0.06 }; },
    light(I) { return { r: 12 + I.st.fire * 8, c: '#ff6a2a', f: 0.85 + I.st.fire * 0.15 }; },
    pose() { return null; },
    update(I, dt, h) {
      const st = I.st, t = I.t;
      st.lastHost = [h.x, h.y, h.z];
      // breath cycle: idle → wind-up → breathe → close
      st.pt += dt;
      if (st.ph === 'idle' && st.pt > st.next) { st.ph = 'wind'; st.pt = 0; }
      else if (st.ph === 'wind' && st.pt > 0.8) { st.ph = 'breathe'; st.pt = 0; }
      else if (st.ph === 'breathe' && st.pt > 1.9) { st.ph = 'close'; st.pt = 0; }
      else if (st.ph === 'close' && st.pt > 0.6) { st.ph = 'idle'; st.pt = 0; st.next = 7 + Math.random() * 4; }
      const wind = st.ph === 'wind' ? K.ease(st.pt / 0.8) : st.ph === 'breathe' ? 1 - K.ease(st.pt / 0.25) * 0.6 : 0;
      const jawT = st.ph === 'wind' ? 0.12 * K.ease(st.pt / 0.8) : st.ph === 'breathe' ? 0.5 : st.ph === 'close' ? 0.5 * (1 - K.ease(st.pt / 0.6)) : 0.04 + 0.04 * Math.sin(t * 0.9);
      st.jaw += (jawT - st.jaw) * Math.min(1, dt * 12);
      st.fire += ((st.ph === 'breathe' ? 1 : 0) - st.fire) * Math.min(1, dt * 6);
      st.scorch = Math.max(0, st.scorch - dt * 0.18);
      st.wind = wind;
      st.blink -= dt; st.nextBlink -= dt;
      if (st.nextBlink <= 0) { st.blink = 0.16; st.nextBlink = 2.5 + Math.random() * 3; }

      // animate control points
      const P = CP.map((p, i) => {
        let [x, y, z] = p;
        if (i <= 6) { const br = 1 + 0.035 * Math.sin(t * 1.25 + i * 0.9); x *= br; y *= br; z += 0.05 * Math.sin(t * 1.8 + i * 1.3); }
        else {
          const k = (i - 6) / 6;
          x += Math.sin(t * 0.62 + i * 0.45) * 0.28 * k;
          z += Math.sin(t * 0.85 + i * 0.5) * 0.16 * k + 0.08 * Math.sin(t * 1.3) * k;
          y += Math.cos(t * 0.55 + i) * 0.1 * k;
          // rear back before breathing, lunge while breathing
          if (i >= 10) { const kk = (i - 9) / 3; x += 0.55 * wind * kk; z += 0.7 * wind * kk; if (st.ph === 'breathe') { x -= 0.35 * kk; z -= 0.25 * kk; y += 0.3 * kk; } }
        }
        return [x, y, z];
      });
      const Q = K.cr(P, N);
      const sp = st.sp;
      let pnx = 0, pny = -1;
      for (let i = 0; i < N; i++) {
        const s = sp[i], q = Q[i];
        s.x = q[0]; s.y = q[1]; s.z = q[2];
        s.sx = h.x + q[0]; s.sy = BY(h.y + q[1], h.z + q[2]);
        s.r = radAt(s.u);
      }
      for (let i = 0; i < N; i++) {
        const s = sp[i], a = sp[Math.max(0, i - 1)], b = sp[Math.min(N - 1, i + 1)];
        let tx = b.sx - a.sx, ty = b.sy - a.sy;
        const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        s.tx = tx; s.ty = ty;
        let nx = -ty, ny = tx;
        // dorsal direction in the world
        let dx, dy, dz;
        const wq = K.ease((s.u - 0.5) / 0.12);
        const rl = Math.hypot(s.x, s.y) || 1;
        const cx = 0.25 * s.x / rl, cy = 0.25 * s.y / rl;
        const ax = s.x - ARCH[0], ay = s.y - ARCH[1], az = s.z - ARCH[2], al = Math.hypot(ax, ay, az) || 1;
        dx = A.lerp(cx, ax / al, wq); dy = A.lerp(cy, ay / al, wq); dz = A.lerp(1, az / al, wq);
        const dsx = dx, dsy = dy * S - dz * C, dl = Math.hypot(dsx, dsy) || 1;
        const dot = (nx * dsx + ny * dsy) / dl;
        if (Math.abs(dot) > 0.1) { if (dot < 0) { nx = -nx; ny = -ny; } }
        else if (nx * pnx + ny * pny < 0) { nx = -nx; ny = -ny; }
        s.nx = nx; s.ny = ny; pnx = nx; pny = ny;
        const dlen = Math.hypot(dx, dy, dz) || 1;
        s.bf = Math.max(0, -(dx * VIEW[0] + dy * VIEW[1] + dz * VIEW[2]) / dlen);
      }
      // head frame (screen)
      const e = sp[N - 1], e2 = sp[N - 4];
      let hx = e.sx - e2.sx, hy = e.sy - e2.sy;
      let ang = Math.atan2(hy, hx);
      // keep the head roughly upright and looking down-left
      const flip = hx < 0;
      let rel = flip ? ang - Math.PI : ang;
      while (rel > Math.PI) rel -= TAU; while (rel < -Math.PI) rel += TAU;
      const up = wind * 0.35 - (st.ph === 'breathe' ? 0.22 : 0);
      rel = A.clamp(rel, -0.7, 0.75) + (flip ? up : -up);
      st.head = { x: e.sx, y: e.sy, rel, flip };
      // mouth position in world (for fire)
      const [msx, msy] = headPt(st.head, 1.72, 0.06);
      st.mouth = [msx, msy];
      const mz = e.z - 0.35;
      const mwx = msx - h.x, mwy = (msy + (h.z + mz) * C) / S - h.y;
      // fire
      if (st.ph === 'breathe' && st.pt > 0.12) {
        const n = Math.round(dt * 90 * Math.max(0.4, I.q));
        const tx2 = st.sx + Math.sin(t * 2.2) * 0.8, ty2 = st.sy + Math.cos(t * 1.7) * 0.5;
        for (let k = 0; k < n; k++) {
          const fl = A.lerp(0.62, 0.9, Math.random());
          I.add({
            x: h.x + mwx, y: h.y + mwy, z: h.z + mz, life: 1.05 + Math.random() * 0.35, post: 1, add: 1, fin: 0.03,
            vx: (tx2 - mwx) / fl + A.rnd(-0.9, 0.9), vy: (ty2 - mwy) / fl + A.rnd(-0.8, 0.8), vz: -mz / fl + A.rnd(-0.6, 0.6),
            sz: 0.22, upd: fireUpd, draw: fireDraw, hit: 0,
          });
        }
        st.scorch = Math.min(1, st.scorch + dt * 1.2);
      }
      // embers off the body
      st.emb += dt * 16 * I.q;
      while (st.emb > 1) {
        st.emb -= 1;
        const s = sp[Math.floor(Math.random() * N)];
        I.add({ x: h.x + s.x, y: h.y + s.y, z: h.z + s.z + s.r * 0.6, vx: A.rnd(-0.3, 0.3), vy: A.rnd(-0.3, 0.3), vz: A.rnd(0.9, 1.8), life: A.rnd(0.9, 1.7), add: 1, sz: A.rnd(0.05, 0.1), draw: emberDraw, sw: Math.random() * TAU, upd: emberUpd });
      }
      // nostril smoke
      st.smoke += dt * (st.ph === 'wind' ? 14 : 2.2);
      while (st.smoke > 1) {
        st.smoke -= 1;
        I.add({ x: h.x + mwx - (flip ? -0.15 : 0.15), y: h.y + mwy, z: h.z + mz + 0.35, vx: A.rnd(-0.2, 0.2), vy: A.rnd(-0.1, 0.1), vz: A.rnd(0.5, 0.9), life: A.rnd(1.4, 2.2), sz: A.rnd(0.12, 0.2), draw: smokeDraw, drag: 0.6, fin: 0.3 });
      }
    },
    ground(ctx, I, h) {
      const st = I.st, t = I.t;
      // the coil's shadow and the warmth under it
      ctx.save(); K.ground(ctx, h.x, h.y, h.z);
      const g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 4.2);
      g.addColorStop(0, 'rgba(20,4,2,0.42)'); g.addColorStop(0.7, 'rgba(20,4,2,0.3)'); g.addColorStop(1, 'rgba(20,4,2,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -0.3, 4.2, 0, TAU); ctx.fill();
      K.add(ctx);
      const hb = Math.pow(Math.max(0, Math.sin(t * 2.1)), 10);
      K.glow(ctx, '#ff4a12', 0, -0.4, 4.6, 0.16 + hb * 0.1 + st.fire * 0.15);
      // glowing cracks
      ctx.strokeStyle = A.rgb('#ff7a2a', 0.35 + hb * 0.35 + st.fire * 0.3);
      ctx.lineWidth = 0.06;
      const rr = K.rng(7);
      for (let i = 0; i < 11; i++) {
        let a = (i / 11) * TAU + rr() * 0.4, r = 1.0;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        while (r < 3.6) { r += 0.35 + rr() * 0.45; a += (rr() - 0.5) * 0.5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        ctx.stroke();
      }
      ctx.restore();
      // scorched ground where the fire lands
      if (st.scorch > 0.01) {
        ctx.save(); K.ground(ctx, h.x + st.sx, h.y + st.sy, h.z);
        const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.6);
        sg.addColorStop(0, 'rgba(14,6,4,' + 0.55 * st.scorch + ')'); sg.addColorStop(1, 'rgba(14,6,4,0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, TAU); ctx.fill();
        K.add(ctx);
        K.glow(ctx, '#ff5a1a', 0, 0, 2.4, st.scorch * 0.8);
        K.glow(ctx, '#ffd04a', 0, 0, 1.0, st.fire * 0.9);
        ctx.restore();
      }
    },
    back(ctx, I, h) {
      const st = I.st;
      const ci = Math.round(CHEST * (N - 1)), c = st.sp[ci];
      drawWing(ctx, I, c.sx + 0.32, c.sy + 0.1, 1);
      drawWing(ctx, I, c.sx - 0.32, c.sy + 0.1, -1);
      drawBody(ctx, I, h, false);
      drawLegs(ctx, I, h, c);
    },
    front(ctx, I, h) {
      drawBody(ctx, I, h, true);
      drawHead(ctx, I);
    },
    post(ctx, I) {
      const st = I.st, hd = st.head;
      if (!hd) return;
      K.add(ctx);
      // the eye and the throat burn through the night
      const [x, y] = headPt(hd, 0.74, -0.33);
      K.glow(ctx, '#ffb020', x, y, 0.5, st.blink > 0 ? 0.1 : 0.75);
      if (st.mouth) K.glow(ctx, '#ff7a1a', st.mouth[0], st.mouth[1], 0.9 + st.fire * 1.2, st.jaw * 1.2 + st.wind * 0.4);
      K.norm(ctx);
      if (st.fire > 0.05 && st.mouth) {
        // the cone of the breath, under the flame tongues
        const [mx, my] = st.mouth, h = I.host || { x: 0, y: 0, z: 0 };
        const tx = st.lastHost ? st.lastHost[0] + st.sx : mx - 4, ty = st.lastHost ? BY(st.lastHost[1] + st.sy, st.lastHost[2]) : my + 5;
        const dx = tx - mx, dy = ty - my, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
        const g = ctx.createLinearGradient(mx, my, tx, ty);
        g.addColorStop(0, A.rgb('#ffe08a', 0.55 * st.fire)); g.addColorStop(0.5, A.rgb('#ff7a1a', 0.32 * st.fire)); g.addColorStop(1, A.rgb('#ff3a0a', 0));
        ctx.fillStyle = g;
        const w0 = 0.12, w1 = 1.5;
        ctx.beginPath(); ctx.moveTo(mx + nx * w0, my + ny * w0);
        ctx.quadraticCurveTo(mx + dx * 0.5 + nx * w1 * 0.7, my + dy * 0.5 + ny * w1 * 0.7, tx + nx * w1, ty + ny * w1);
        ctx.lineTo(tx - nx * w1, ty - ny * w1);
        ctx.quadraticCurveTo(mx + dx * 0.5 - nx * w1 * 0.7, my + dy * 0.5 - ny * w1 * 0.7, mx - nx * w0, my - ny * w0);
        ctx.closePath(); ctx.fill();
      }
    },
  };

  // a point in head space → world-space screen coords (matches drawHead's transform)
  function headPt(hd, lx, ly) {
    const x = (hd.flip ? -lx : lx) * HS, y = ly * HS, cr = Math.cos(hd.rel), sr = Math.sin(hd.rel);
    return [hd.x + x * cr - y * sr, hd.y + x * sr + y * cr];
  }

  // ---------------- particles ----------------
  function fireUpd(p, dt, I, h) {
    if (p.z > h.z + 0.12) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
    else {
      if (!p.hit) { p.hit = 1; const sp = Math.hypot(p.vx, p.vy) * 0.55; const a = Math.random() * TAU; p.vx = p.vx * 0.35 + Math.cos(a) * sp * 0.4; p.vy = p.vy * 0.35 + Math.sin(a) * sp * 0.4; p.vz = 0; }
      p.z = h.z + 0.12; const k = Math.max(0, 1 - dt * 2.6); p.vx *= k; p.vy *= k;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    p.z += 0.4 * dt * (p.age / p.life);
  }
  const FIRE = ['#ffe9a8', '#ffc04a', '#ff8a24', '#ff4a10', '#a81804'];
  function fireDraw(ctx, p, bx, by, a, k) {
    const i = Math.min(FIRE.length - 1, Math.floor(k * 5.2));
    const r = 0.22 + k * 0.95 + (p.hit ? 0.3 : 0);
    // a flame tongue stretched along its flight, solid enough to read on pale stone
    const vx = p.vx, vy = p.vy * S - p.vz * C, ang = Math.atan2(vy, vx);
    K.norm(ctx);
    ctx.fillStyle = A.rgb(FIRE[i], a * (0.5 - k * 0.3));
    ctx.beginPath(); ctx.ellipse(bx, by, r * (p.hit ? 1 : 1.5), r * 0.62, p.hit ? 0 : ang, 0, TAU); ctx.fill();
    K.add(ctx);
    K.glow(ctx, FIRE[Math.max(0, i - 1)], bx, by, r * 1.5, a * (0.32 - k * 0.2));
    if (k < 0.3) K.glow(ctx, '#fff2c8', bx, by, r * 0.45, a * (0.45 - k));
  }
  function emberUpd(p, dt) {
    p.x += (p.vx + Math.sin(p.age * 5 + p.sw) * 0.5) * dt; p.y += p.vy * dt; p.z += p.vz * dt;
  }
  function emberDraw(ctx, p, bx, by, a) {
    const fl = 0.6 + 0.4 * Math.sin(p.age * 20 + p.sw);
    ctx.fillStyle = A.rgb('#ffb43a', a * fl);
    ctx.beginPath(); ctx.ellipse(bx, by, p.sz * 0.6, p.sz * 1.4, Math.sin(p.age * 5 + p.sw) * 0.4, 0, TAU); ctx.fill();
    K.glow(ctx, '#ff6a1a', bx, by, p.sz * 5, a * 0.35 * fl);
  }
  function smokeDraw(ctx, p, bx, by, a, k) {
    ctx.fillStyle = A.rgb('#3a3230', a * 0.32 * (1 - k));
    ctx.beginPath(); ctx.arc(bx, by, p.sz * (1 + k * 3), 0, TAU); ctx.fill();
  }

  // ---------------- body ----------------
  function drawBody(ctx, I, h, front) {
    const st = I.st, sp = st.sp, t = I.t;
    const segs = [];
    for (let i = 0; i < N - 1; i++) {
      const wy = (sp[i].y + sp[i + 1].y) / 2;
      if ((wy >= 0) === front) segs.push(i);
    }
    segs.sort((a, b) => sp[a].y + sp[a + 1].y - (sp[b].y + sp[b + 1].y));
    ctx.lineJoin = 'round';
    for (const i of segs) drawSeg(ctx, sp[i], sp[i + 1], i, t, st);
    // tail flame tuft
    if (front === (sp[0].y >= 0)) {
      const a = sp[0], b = sp[2];
      const dx = a.sx - b.sx, dy = a.sy - b.sy, l = Math.hypot(dx, dy) || 1;
      K.add(ctx);
      for (let k = 0; k < 4; k++) {
        const fl = 0.5 + 0.5 * Math.sin(t * 9 + k * 2);
        const len = 0.6 + k * 0.12 + fl * 0.25;
        const tx = a.sx + (dx / l) * len + Math.sin(t * 6 + k) * 0.12, ty = a.sy + (dy / l) * len - 0.25 - k * 0.08;
        const g = ctx.createLinearGradient(a.sx, a.sy, tx, ty);
        g.addColorStop(0, A.rgb('#ffd04a', 0.85)); g.addColorStop(1, A.rgb('#ff3a0a', 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(a.sx - a.ny * 0.12, a.sy + a.nx * 0.12); ctx.quadraticCurveTo(a.sx + dx / l * len * 0.5 + 0.15, a.sy + dy / l * len * 0.5 - 0.2, tx, ty); ctx.quadraticCurveTo(a.sx + dx / l * len * 0.4, a.sy + dy / l * len * 0.4 + 0.1, a.sx + a.ny * 0.12, a.sy - a.nx * 0.12); ctx.fill();
      }
      K.norm(ctx);
    }
  }
  function drawSeg(ctx, a, b, i, t, st) {
    const ext = 0.05;
    const ax = a.sx - a.tx * ext, ay = a.sy - a.ty * ext, bx = b.sx + b.tx * ext, by = b.sy + b.ty * ext;
    const ra = a.r, rb = b.r;
    // flank with a dorsal-to-belly gradient
    const mx = (ax + bx) / 2, my = (ay + by) / 2, mr = (ra + rb) / 2, nx = (a.nx + b.nx) / 2, ny = (a.ny + b.ny) / 2;
    const depth = A.clamp(0.75 + (a.y + 3) * 0.06, 0.6, 1.05);
    const g = ctx.createLinearGradient(mx + nx * mr, my + ny * mr, mx - nx * mr, my - ny * mr);
    g.addColorStop(0, A.rgb(A.mul(A.hex(COL.top), depth)));
    g.addColorStop(0.45, A.rgb(A.mul(A.hex(COL.flank), depth)));
    g.addColorStop(1, A.rgb(A.mul(A.hex(COL.hi), depth)));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(ax + a.nx * ra, ay + a.ny * ra); ctx.lineTo(bx + b.nx * rb, by + b.ny * rb);
    ctx.lineTo(bx - b.nx * rb, by - b.ny * rb); ctx.lineTo(ax - a.nx * ra, ay - a.ny * ra);
    ctx.closePath(); ctx.fill();
    // belly plates: a thin band when hidden, a wide band when they face the camera
    const bfa = a.bf, bfb = b.bf;
    const oa = -ra * (1 - bfa) * 0.72, wa = ra * (0.2 + 0.42 * bfa), ob = -rb * (1 - bfb) * 0.72, wb = rb * (0.2 + 0.42 * bfb);
    const lo = (o, w, r) => Math.max(-r, o - w), hi = (o, w, r) => Math.min(r, o + w);
    ctx.fillStyle = A.rgb(A.mul(A.hex(i % 2 ? COL.belly : COL.belly2), depth));
    ctx.beginPath();
    ctx.moveTo(ax + a.nx * hi(oa, wa, ra), ay + a.ny * hi(oa, wa, ra)); ctx.lineTo(bx + b.nx * hi(ob, wb, rb), by + b.ny * hi(ob, wb, rb));
    ctx.lineTo(bx + b.nx * lo(ob, wb, rb), by + b.ny * lo(ob, wb, rb)); ctx.lineTo(ax + a.nx * lo(oa, wa, ra), ay + a.ny * lo(oa, wa, ra));
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,30,6,0.55)'; ctx.lineWidth = 0.025;
    ctx.beginPath(); ctx.moveTo(bx + b.nx * hi(ob, wb, rb), by + b.ny * hi(ob, wb, rb)); ctx.lineTo(bx + b.nx * lo(ob, wb, rb), by + b.ny * lo(ob, wb, rb)); ctx.stroke();
    // scales on the dorsal half
    ctx.strokeStyle = A.rgb('#1a0302', 0.5); ctx.lineWidth = 0.028;
    for (let s = 0; s < 2; s++) {
      const u = 0.3 + s * 0.45, px = A.lerp(ax, bx, u), py = A.lerp(ay, by, u), r = A.lerp(ra, rb, u);
      const off = (s + i) % 2 ? 0.55 : 0.2;
      const cx = px + nx * r * off, cy = py + ny * r * off, sw = r * 0.28;
      ctx.beginPath();
      ctx.moveTo(cx + a.tx * sw - nx * sw * 0.2, cy + a.ty * sw - ny * sw * 0.2);
      ctx.quadraticCurveTo(cx - a.tx * sw * 0.2 - nx * sw * 0.9, cy - a.ty * sw * 0.2 - ny * sw * 0.9, cx - a.tx * sw - nx * sw * 0.2, cy - a.ty * sw - ny * sw * 0.2);
      ctx.stroke();
    }
    // the soul-fire showing between scales, beating from tail to head
    const beat = Math.pow(Math.max(0, Math.sin(t * 2.1 - a.u * 9)), 6);
    if (i % 3 === 0 && beat > 0.05) {
      K.add(ctx);
      ctx.strokeStyle = A.rgb('#ff8a2a', beat * 0.8); ctx.lineWidth = 0.035;
      ctx.beginPath(); ctx.moveTo(ax + a.nx * ra * 0.85, ay + a.ny * ra * 0.85); ctx.lineTo(ax - a.nx * ra * 0.3, ay - a.ny * ra * 0.3); ctx.stroke();
      K.norm(ctx);
    }
    // outline along the two edges
    ctx.strokeStyle = COL.dark; ctx.lineWidth = 0.045;
    ctx.beginPath(); ctx.moveTo(ax + a.nx * ra, ay + a.ny * ra); ctx.lineTo(bx + b.nx * rb, by + b.ny * rb); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax - a.nx * ra, ay - a.ny * ra); ctx.lineTo(bx - b.nx * rb, by - b.ny * rb); ctx.stroke();
    // dorsal spikes on the body, a flame mane on the neck
    if (a.u > 0.06 && a.u < 0.6 && i % 3 === 0) {
      const len = 0.22 + ra * 0.6;
      const tipx = a.sx + a.nx * (ra + len) - a.tx * len * 0.7, tipy = a.sy + a.ny * (ra + len) - a.ty * len * 0.7;
      ctx.fillStyle = '#3a0805';
      ctx.beginPath(); ctx.moveTo(a.sx + a.nx * ra * 0.8 + a.tx * 0.16, a.sy + a.ny * ra * 0.8 + a.ty * 0.16); ctx.lineTo(tipx, tipy); ctx.lineTo(a.sx + a.nx * ra * 0.8 - a.tx * 0.2, a.sy + a.ny * ra * 0.8 - a.ty * 0.2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,190,90,0.6)'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(a.sx + a.nx * ra * 0.8 + a.tx * 0.16, a.sy + a.ny * ra * 0.8 + a.ty * 0.16); ctx.lineTo(tipx, tipy); ctx.stroke();
    } else if (a.u >= 0.6 && i % 2 === 0) {
      const fl = 0.6 + 0.4 * Math.sin(t * 8 + i * 1.7);
      const len = (0.35 + 0.45 * fl) * (a.u > 0.92 ? 0.6 : 1);
      const bxs = a.sx + a.nx * ra * 0.7, bys = a.sy + a.ny * ra * 0.7;
      const tipx = bxs + a.nx * len - a.tx * len * 0.9 + Math.sin(t * 5 + i) * 0.08, tipy = bys + a.ny * len - a.ty * len * 0.9;
      K.add(ctx);
      const fg = ctx.createLinearGradient(bxs, bys, tipx, tipy);
      fg.addColorStop(0, A.rgb('#ffd04a', 0.9)); fg.addColorStop(0.5, A.rgb('#ff6a1a', 0.7)); fg.addColorStop(1, A.rgb('#ff2a0a', 0));
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.moveTo(bxs + a.tx * 0.18, bys + a.ty * 0.18); ctx.quadraticCurveTo(bxs + a.nx * len * 0.6, bys + a.ny * len * 0.6, tipx, tipy); ctx.quadraticCurveTo(bxs - a.tx * 0.1 + a.nx * len * 0.3, bys - a.ty * 0.1 + a.ny * len * 0.3, bxs - a.tx * 0.2, bys - a.ty * 0.2); ctx.fill();
      K.norm(ctx);
    }
  }

  // ---------------- forelegs ----------------
  function limb(ctx, pts, rads, col) {
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      const g = ctx.createLinearGradient(x0 + nx * rads[k], y0 + ny * rads[k], x0 - nx * rads[k], y0 - ny * rads[k]);
      g.addColorStop(0, A.rgb(A.mul(A.hex(col), 0.7))); g.addColorStop(1, A.rgb(A.mul(A.hex(col), 1.25)));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x0 + nx * rads[k], y0 + ny * rads[k]); ctx.lineTo(x1 + nx * rads[k + 1], y1 + ny * rads[k + 1]); ctx.lineTo(x1 - nx * rads[k + 1], y1 - ny * rads[k + 1]); ctx.lineTo(x0 - nx * rads[k], y0 - ny * rads[k]); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = COL.dark; ctx.lineWidth = 0.04; ctx.stroke();
      ctx.fillStyle = A.rgb(A.mul(A.hex(col), 0.95)); ctx.beginPath(); ctx.arc(x1, y1, rads[k + 1], 0, TAU); ctx.fill(); ctx.stroke();
    }
  }
  function drawLegs(ctx, I, h, c) {
    const t = I.t;
    for (const side of [-1, 1]) {
      const sw = Math.sin(t * 0.9 + side) * 0.08;
      const P = (x, y, z) => [h.x + x, BY(h.y + y, h.z + z)];
      const sh = [c.sx + side * 0.36, c.sy + 0.35];
      const el = P(side * 1.45 + sw, -1.8, 2.45 + sw);
      const wr = P(side * 1.55, -0.95, 0.55);
      const ft = P(side * 1.62, -0.72, 0.08);
      limb(ctx, [sh, el, wr, ft], [0.3, 0.2, 0.14, 0.13], COL.flank);
      // elbow spur
      ctx.fillStyle = COL.bone;
      ctx.beginPath(); ctx.moveTo(el[0] + side * 0.05, el[1] - 0.12); ctx.lineTo(el[0] + side * 0.42, el[1] - 0.28); ctx.lineTo(el[0] + side * 0.12, el[1] + 0.06); ctx.closePath(); ctx.fill();
      // foot and claws
      ctx.fillStyle = '#6a1208';
      ctx.beginPath(); ctx.ellipse(ft[0], ft[1] + 0.02, 0.3, 0.13, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = COL.dark; ctx.lineWidth = 0.035; ctx.stroke();
      ctx.strokeStyle = COL.bone; ctx.lineWidth = 0.06; ctx.lineCap = 'round';
      for (let k = -1; k <= 1; k++) {
        const x0 = ft[0] + k * 0.15 + side * 0.04, y0 = ft[1] + 0.06;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + k * 0.08, y0 + 0.2, x0 + k * 0.05 - side * 0.02, y0 + 0.3); ctx.stroke();
      }
      ctx.lineCap = 'butt';
    }
  }

  // ---------------- wings ----------------
  const WING = { E: [1.5, -1.55], W: [3.2, -2.35], F: [[6.1, -3.7], [6.7, -1.5], [5.7, 0.65], [4.1, 1.85]], R0: [0.85, 1.0] };
  function drawWing(ctx, I, x, y, side) {
    const t = I.t, st = I.st;
    const flap = Math.sin(t * 1.05) * 0.1 - 0.06 + (st.wind || 0) * 0.18;
    const spread = 1 + Math.sin(t * 1.05 + 0.6) * 0.05;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(side * 1.02, 1.02);
    ctx.rotate(-flap);
    const E = WING.E, W = WING.W;
    const F = WING.F.map(([fx, fy], k) => {
      const dx = fx - W[0], dy = fy - W[1], a = (k - 1.5) * 0.06 * (spread - 1) * 10;
      const ca = Math.cos(a), sa = Math.sin(a);
      return [W[0] + (dx * ca - dy * sa) * spread, W[1] + (dx * sa + dy * ca) * spread];
    });
    const R0 = WING.R0;
    // membrane
    const path = () => {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(E[0], E[1]); ctx.lineTo(W[0], W[1]); ctx.lineTo(F[0][0], F[0][1]);
      for (let k = 1; k < F.length; k++) { const q = K.pull(F[k - 1], F[k], W, 0.34); ctx.quadraticCurveTo(q[0], q[1], F[k][0], F[k][1]); }
      const q = K.pull(F[F.length - 1], R0, E, 0.28); ctx.quadraticCurveTo(q[0], q[1], R0[0], R0[1]);
      ctx.closePath();
    };
    const g = ctx.createRadialGradient(W[0], W[1], 0.3, W[0], W[1], 4.6);
    g.addColorStop(0, 'rgba(70,8,4,0.96)'); g.addColorStop(0.55, 'rgba(150,26,10,0.9)'); g.addColorStop(1, 'rgba(255,96,30,0.72)');
    ctx.fillStyle = g; path(); ctx.fill();
    // veins
    K.add(ctx);
    ctx.lineWidth = 0.03;
    for (let k = 0; k < F.length; k++) {
      const a = F[k], b = F[Math.min(F.length - 1, k + 1)];
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      ctx.strokeStyle = 'rgba(255,120,50,0.28)';
      ctx.beginPath(); ctx.moveTo(W[0] + (m[0] - W[0]) * 0.15, W[1] + (m[1] - W[1]) * 0.15); ctx.quadraticCurveTo(W[0] + (m[0] - W[0]) * 0.5 + 0.2, W[1] + (m[1] - W[1]) * 0.5, W[0] + (m[0] - W[0]) * 0.8, W[1] + (m[1] - W[1]) * 0.8); ctx.stroke();
    }
    // burning trailing edge
    ctx.lineWidth = 0.07;
    const fl = 0.6 + 0.4 * Math.sin(t * 7);
    ctx.strokeStyle = A.rgb('#ff8a2a', 0.45 + 0.25 * fl);
    ctx.beginPath(); ctx.moveTo(F[0][0], F[0][1]);
    for (let k = 1; k < F.length; k++) { const q = K.pull(F[k - 1], F[k], W, 0.34); ctx.quadraticCurveTo(q[0], q[1], F[k][0], F[k][1]); }
    const q = K.pull(F[F.length - 1], R0, E, 0.28); ctx.quadraticCurveTo(q[0], q[1], R0[0], R0[1]);
    ctx.stroke();
    K.norm(ctx);
    ctx.strokeStyle = 'rgba(30,4,2,0.8)'; ctx.lineWidth = 0.035; path(); ctx.stroke();
    // bones
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#3a0806'; ctx.lineWidth = 0.2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(E[0], E[1]); ctx.lineTo(W[0], W[1]); ctx.stroke();
    ctx.strokeStyle = '#a8301a'; ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.moveTo(0, -0.04); ctx.lineTo(E[0], E[1] - 0.04); ctx.lineTo(W[0], W[1] - 0.04); ctx.stroke();
    for (let k = 0; k < F.length; k++) {
      ctx.strokeStyle = '#3a0806'; ctx.lineWidth = 0.11 - k * 0.012;
      ctx.beginPath(); ctx.moveTo(W[0], W[1]); ctx.lineTo(F[k][0], F[k][1]); ctx.stroke();
    }
    ctx.fillStyle = '#3a0806';
    ctx.beginPath(); ctx.arc(W[0], W[1], 0.14, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(E[0], E[1], 0.13, 0, TAU); ctx.fill();
    // thumb claw
    ctx.fillStyle = COL.bone;
    ctx.beginPath(); ctx.moveTo(W[0] - 0.08, W[1] - 0.1); ctx.quadraticCurveTo(W[0] + 0.05, W[1] - 0.55, W[0] + 0.32, W[1] - 0.58); ctx.quadraticCurveTo(W[0] + 0.1, W[1] - 0.35, W[0] + 0.1, W[1] - 0.04); ctx.closePath(); ctx.fill();
    // tip claws
    for (const f of [F[0], F[1]]) { ctx.beginPath(); ctx.arc(f[0], f[1], 0.06, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  // ---------------- head ----------------
  function drawHead(ctx, I) {
    const st = I.st, hd = st.head, t = I.t;
    if (!hd) return;
    ctx.save();
    ctx.translate(hd.x, hd.y);
    if (hd.flip) { ctx.rotate(hd.rel); ctx.scale(-1, 1); } else ctx.rotate(hd.rel);
    ctx.scale(HS, HS);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const jaw = st.jaw;
    // far horn
    horn(ctx, 0.12, 0.06, 0.78, '#8a6a4a');
    // whiskers (behind)
    K.add(ctx);
    for (let k = 0; k < 2; k++) {
      const sw = Math.sin(t * 1.6 + k * 1.3);
      ctx.strokeStyle = A.rgb('#ffc04a', 0.55); ctx.lineWidth = 0.045 - k * 0.012;
      ctx.beginPath(); ctx.moveTo(1.5, 0.0); ctx.bezierCurveTo(1.1, 0.5 + sw * 0.15, 0.2, 0.55 - sw * 0.2, -0.9 - k * 0.3, 0.95 + sw * 0.25 + k * 0.2); ctx.stroke();
    }
    K.norm(ctx);
    // frill spikes behind the jaw
    ctx.fillStyle = '#4a0a06';
    for (let k = 0; k < 3; k++) {
      const by0 = -0.05 + k * 0.16, tipx = -0.75 + k * 0.12 + Math.sin(t * 2 + k) * 0.04, tipy = by0 + 0.12 + k * 0.14;
      ctx.beginPath(); ctx.moveTo(0.12, by0 - 0.07); ctx.lineTo(tipx, tipy); ctx.lineTo(0.18, by0 + 0.08); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,150,60,0.55)'; ctx.lineWidth = 0.02; ctx.stroke();
    }
    // lower jaw (hinged)
    ctx.save();
    ctx.translate(0.28, 0.08); ctx.rotate(jaw); ctx.translate(-0.28, -0.08);
    ctx.fillStyle = '#5a0c06';
    ctx.beginPath(); ctx.moveTo(0.2, 0.06); ctx.lineTo(1.52, 0.05); ctx.quadraticCurveTo(1.62, 0.1, 1.52, 0.18); ctx.quadraticCurveTo(1.0, 0.28, 0.52, 0.33); ctx.quadraticCurveTo(0.18, 0.31, 0.08, 0.18); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = COL.dark; ctx.lineWidth = 0.035; ctx.stroke();
    // chin plates
    ctx.fillStyle = COL.belly2;
    ctx.beginPath(); ctx.moveTo(0.4, 0.3); ctx.quadraticCurveTo(1.0, 0.26, 1.45, 0.17); ctx.lineTo(1.4, 0.13); ctx.quadraticCurveTo(0.95, 0.2, 0.42, 0.24); ctx.closePath(); ctx.fill();
    // lower teeth
    ctx.fillStyle = COL.bone;
    for (let x = 0.62; x < 1.5; x += 0.16) { const big = x > 1.35; ctx.beginPath(); ctx.moveTo(x, 0.06); ctx.lineTo(x + 0.04, big ? -0.13 : -0.04); ctx.lineTo(x + 0.08, 0.06); ctx.fill(); }
    ctx.restore();
    // mouth interior glow
    if (jaw > 0.08) {
      ctx.fillStyle = '#2a0402';
      ctx.beginPath(); ctx.moveTo(0.3, 0.06); ctx.lineTo(1.55, 0.02);
      const ca = Math.cos(jaw), sa = Math.sin(jaw);
      const jx = (x, y) => [0.28 + (x - 0.28) * ca - (y - 0.08) * sa, 0.08 + (x - 0.28) * sa + (y - 0.08) * ca];
      const j1 = jx(1.52, 0.05), j2 = jx(0.4, 0.06);
      ctx.lineTo(j1[0], j1[1]); ctx.lineTo(j2[0], j2[1]); ctx.closePath(); ctx.fill();
      K.add(ctx);
      K.glow(ctx, '#ff7a1a', 0.9, 0.12 + jaw * 0.3, 0.7, Math.min(1, jaw * 1.8));
      K.norm(ctx);
    }
    // skull and upper jaw
    const g = ctx.createLinearGradient(0, -0.6, 0, 0.25);
    g.addColorStop(0, '#b82a14'); g.addColorStop(0.55, '#8a1a0c'); g.addColorStop(1, '#5a0c06');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-0.14, -0.3);
    ctx.quadraticCurveTo(0.22, -0.62, 0.6, -0.56);
    ctx.lineTo(0.8, -0.5);
    ctx.quadraticCurveTo(1.02, -0.42, 1.26, -0.38);
    ctx.quadraticCurveTo(1.62, -0.34, 1.78, -0.2);
    ctx.quadraticCurveTo(1.85, -0.1, 1.74, -0.01);
    ctx.lineTo(1.0, 0.03);
    ctx.quadraticCurveTo(0.55, 0.05, 0.34, 0.12);
    ctx.quadraticCurveTo(0.1, 0.26, -0.12, 0.2);
    ctx.quadraticCurveTo(-0.24, 0.0, -0.14, -0.3);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = COL.dark; ctx.lineWidth = 0.04; ctx.stroke();
    // snout scales and ridge
    ctx.strokeStyle = 'rgba(40,6,4,0.55)'; ctx.lineWidth = 0.025;
    for (let k = 0; k < 4; k++) { const x = 0.95 + k * 0.18; ctx.beginPath(); ctx.moveTo(x, -0.38 + k * 0.03); ctx.quadraticCurveTo(x + 0.05, -0.28, x + 0.1, -0.36 + k * 0.03); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,160,80,0.35)'; ctx.lineWidth = 0.03;
    ctx.beginPath(); ctx.moveTo(0.3, -0.55); ctx.quadraticCurveTo(1.0, -0.43, 1.7, -0.25); ctx.stroke();
    // upper teeth
    ctx.fillStyle = COL.bone;
    for (let x = 0.55; x < 1.68; x += 0.15) { const big = x > 1.45 && x < 1.62; ctx.beginPath(); ctx.moveTo(x, 0.02); ctx.lineTo(x + 0.035, big ? 0.2 : 0.1); ctx.lineTo(x + 0.07, 0.02); ctx.fill(); }
    // nostril
    ctx.fillStyle = '#1a0202';
    ctx.beginPath(); ctx.ellipse(1.64, -0.2, 0.06, 0.025, -0.4, 0, TAU); ctx.fill();
    // brow ridge
    ctx.fillStyle = '#3a0604';
    ctx.beginPath(); ctx.moveTo(0.42, -0.5); ctx.lineTo(1.02, -0.47); ctx.lineTo(0.88, -0.39); ctx.lineTo(0.55, -0.37); ctx.closePath(); ctx.fill();
    // eye
    const open = st.blink > 0 ? 0.15 : 1;
    ctx.save(); ctx.translate(0.74, -0.33); ctx.rotate(-0.12); ctx.scale(1, open);
    ctx.fillStyle = '#ffd24a';
    ctx.beginPath(); ctx.moveTo(-0.14, 0); ctx.quadraticCurveTo(0, -0.08, 0.14, -0.01); ctx.quadraticCurveTo(0, 0.07, -0.14, 0); ctx.fill();
    ctx.fillStyle = '#1a0200';
    ctx.beginPath(); ctx.ellipse(0.02, -0.005, 0.018, 0.055, 0, 0, TAU); ctx.fill();
    ctx.restore();
    // near horn and cheek spike
    horn(ctx, 0, 0, 1, COL.bone);
    ctx.fillStyle = COL.bone;
    ctx.beginPath(); ctx.moveTo(0.2, -0.12); ctx.quadraticCurveTo(-0.2, -0.2, -0.55, -0.05); ctx.quadraticCurveTo(-0.15, -0.06, 0.18, 0.02); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function horn(ctx, ox, oy, s, col) {
    ctx.save(); ctx.translate(0.3 + ox, -0.48 + oy); ctx.scale(s, s);
    const g = ctx.createLinearGradient(0, 0, -1.4, -0.7);
    g.addColorStop(0, A.rgb(A.mul(A.hex(col), 0.7))); g.addColorStop(1, col);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0.1, 0.0); ctx.quadraticCurveTo(-0.5, -0.5, -1.45, -0.68); ctx.quadraticCurveTo(-0.7, -0.24, -0.18, 0.14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,30,10,0.5)'; ctx.lineWidth = 0.025;
    for (let k = 1; k < 4; k++) { const u = k / 4; ctx.beginPath(); ctx.moveTo(-0.05 - u * 1.0, -0.02 - u * 0.5); ctx.lineTo(-0.15 - u * 0.95, 0.12 - u * 0.36); ctx.stroke(); }
    ctx.restore();
  }

  A.FX.SIG.dragonsoul = sig;
})();
