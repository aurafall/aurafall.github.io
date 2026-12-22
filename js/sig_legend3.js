'use strict';
/* Aurafall — hand-built Legendary signatures, part three:
   Sanguine, Starfallen, Polaris, Errorborn, Stardust. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const yawOf = (h) => (h.yaw === undefined ? Math.PI / 2 : h.yaw);
  const bodyPt = (h, f, r, z) => { const y = yawOf(h), fx = Math.cos(y), fy = Math.sin(y), rx = Math.sin(y), ry = -Math.cos(y); return [h.x + fx * f + rx * r, BY(h.y + fy * f + ry * r, h.z + z)]; };
  const starPath = (ctx, x, y, R, r, rot, n = 5) => { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + (i / (n * 2)) * TAU - Math.PI / 2, rr = i % 2 ? r : R; i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); };

  // =====================================================================
  // SANGUINE — a red moon hangs behind you, turning slowly, a band of red mist across it, and it
  // is bleeding: drops gather at its lower edge and fall into a glossy pool at your feet, ringing
  // it with ripples. Three thorned vines spiral up round you, behind and in front, with roses on
  // them; bats flit round you and petals blow. Every so often the moon weeps in earnest and the
  // roses open wide.
  // =====================================================================
  {
    const PER = 9, MX = -1.2, MY = -2.0, MZ = 7.4, MRAD = 2.0, PR = 3.1;
    const SV = A.FX.V, FEET = (I, h) => [h.x, h.y, h.z];
    const moonPos = (h) => [h.x + MX, BY(h.y + MY, h.z + MZ)];
    // craters on the moon as latitude/longitude, so they turn with it and flatten towards its edge
    const CRAT = []; for (let i = 0; i < 14; i++) CRAT.push([(A.hash(i * 3.7) - 0.5) * 2.4, A.hash(i * 5.3) * TAU, 0.1 + A.hash(i * 1.9) * 0.16]);
    function moon(ctx, I, h) {
      const st = I.st, t = I.t, [x, y] = moonPos(h), w = st.weep, R = MRAD;
      K.add(ctx); K.glow(ctx, '#ff2a3a', x, y, 5 + w * 2, 0.3 + 0.2 * w); K.norm(ctx);
      // the sphere: lit from the upper left, falling to deep red at its edge
      const g = ctx.createRadialGradient(x - R * 0.4, y - R * 0.45, R * 0.1, x - R * 0.15, y - R * 0.15, R * 1.15);
      g.addColorStop(0, '#ff8a86'); g.addColorStop(0.45, '#e8283a'); g.addColorStop(0.85, '#9a0a22'); g.addColorStop(1, '#5a0414');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.clip();
      const rot = t * 0.06;
      for (const [la, lo0, cr] of CRAT) {
        const lo = lo0 + rot, cz = Math.cos(la) * Math.cos(lo); if (cz < 0.05) continue;
        const cx = Math.cos(la) * Math.sin(lo), cy = Math.sin(la), px = x + cx * R, py = y - cy * R, ang = Math.atan2(-cy, cx), rr = cr * R;
        ctx.fillStyle = 'rgba(110,0,22,0.42)'; ctx.beginPath(); ctx.ellipse(px, py, Math.max(0.02, rr * cz), rr, ang, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,150,150,0.35)'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.ellipse(px, py, Math.max(0.02, rr * cz), rr, ang, Math.PI * 0.6, Math.PI * 1.4); ctx.stroke();
      }
      // shade on the side away from the light
      const sh = ctx.createRadialGradient(x - R * 0.55, y - R * 0.6, R * 0.2, x - R * 0.55, y - R * 0.6, R * 2.2);
      sh.addColorStop(0, 'rgba(40,0,10,0)'); sh.addColorStop(0.55, 'rgba(40,0,10,0)'); sh.addColorStop(1, 'rgba(40,0,10,0.75)');
      ctx.fillStyle = sh; ctx.fillRect(x - R, y - R, R * 2, R * 2);
      // a band of red mist drifting across it
      for (let i = 0; i < 3; i++) { const cx = x + Math.sin(t * 0.13 + i * 2.1) * 1.3, cy = y + 0.2 + i * 0.42; ctx.fillStyle = i === 1 ? 'rgba(150,20,40,0.42)' : 'rgba(110,10,30,0.38)'; ctx.beginPath(); ctx.ellipse(cx, cy, 2.6 - i * 0.4, 0.17, -0.06, 0, TAU); ctx.fill(); }
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,170,170,0.55)'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(x, y, R - 0.03, Math.PI * 0.95, Math.PI * 1.65); ctx.stroke();
      // the wound at its lower edge, and the drop gathering there
      const ph = (t * (1.6 + w * 3)) % 1, dy0 = y + R - 0.05;
      ctx.fillStyle = '#a8001a'; ctx.beginPath(); ctx.moveTo(x - 0.28, dy0 - 0.12); ctx.quadraticCurveTo(x, dy0 + 0.25 + ph * 0.35, x + 0.28, dy0 - 0.12); ctx.fill();
      ctx.fillStyle = '#e81a32'; ctx.beginPath(); ctx.arc(x, dy0 + 0.15 + ph * 0.45, 0.07 + ph * 0.1, 0, TAU); ctx.fill();
    }
    // three thorned vines climbing round you in a spiral, passing behind you and in front, with
    // roses partway up and at their tips that open when the moon weeps
    const VN = 34, VINES = [0, 1, 2].map((i) => ({ a0: (i / 3) * TAU + 0.5, ph: i * 1.7 }));
    function vinePts(I, h, v) {
      const P = [], t = I.t;
      for (let k = 0; k <= VN; k++) { const u = k / VN, a = v.a0 + u * TAU * 0.78 + Math.sin(t * 0.6 + v.ph) * 0.06 * u, r = 2.8 - u * 0.95 + Math.sin(u * 11 + v.ph) * 0.1; P.push([h.x + Math.cos(a) * r, h.y + Math.sin(a) * r * 0.9, h.z + 0.05 + u * 4.9 * (0.85 + 0.15 * u)]); }
      return P;
    }
    function rose(ctx, q, R, sp, bl) {
      const x = q[0], y = BY(q[1], q[2]);
      K.add(ctx); K.glow(ctx, '#ff1a3a', x, y, R * 3, 0.3 + 0.3 * bl); K.norm(ctx);
      ctx.fillStyle = '#1e4a18'; for (let k = 0; k < 3; k++) { const a = sp + (k / 3) * TAU; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * R * 0.9, y + Math.sin(a) * R * 0.6 + R * 0.2, R * 0.55, R * 0.22, a, 0, TAU); ctx.fill(); }
      const op = 0.55 + 0.45 * bl;
      ctx.fillStyle = '#7a0016'; ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + sp, cx = x + Math.cos(a) * R * 0.55 * op, cy = y + Math.sin(a) * R * 0.42 * op; ctx.moveTo(cx + R * 0.5, cy); ctx.arc(cx, cy, R * 0.5, 0, TAU); } ctx.fill();
      ctx.fillStyle = '#c80e28'; ctx.beginPath(); for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + sp + 0.4, cx = x + Math.cos(a) * R * 0.3 * op, cy = y + Math.sin(a) * R * 0.24 * op; ctx.moveTo(cx + R * 0.36, cy); ctx.arc(cx, cy, R * 0.36, 0, TAU); } ctx.fill();
      ctx.fillStyle = '#f0283e'; ctx.beginPath(); ctx.arc(x, y, R * 0.3, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#6a0012'; ctx.lineWidth = 0.03; ctx.beginPath(); for (let k = 0; k <= 14; k++) { const a = (k / 14) * TAU * 2 + sp, r = R * 0.3 * (1 - k / 15); k ? ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.85) : ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.85); } ctx.stroke();
    }
    function vines(ctx, I, h, front) {
      const bl = I.st.bloom;
      ctx.lineCap = 'round';
      VINES.forEach((v, vi) => {
        const P = vinePts(I, h, v);
        for (let k = 0; k < VN; k++) {
          const p = P[k], q = P[k + 1]; if (((p[1] + q[1]) / 2 > h.y) !== front) continue;
          const u = k / VN, x0 = p[0], y0 = BY(p[1], p[2]), x1 = q[0], y1 = BY(q[1], q[2]);
          ctx.strokeStyle = '#163212'; ctx.lineWidth = 0.15 - u * 0.09; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
          ctx.strokeStyle = '#2e6224'; ctx.lineWidth = 0.05 - u * 0.025; ctx.beginPath(); ctx.moveTo(x0, y0 - 0.02); ctx.lineTo(x1, y1 - 0.02); ctx.stroke();
          if (k % 3 === 1) { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, sd = k % 6 === 1 ? 1 : -1, nx = (-dy / l) * sd, ny = (dx / l) * sd; ctx.fillStyle = '#163212'; ctx.beginPath(); ctx.moveTo(x0 - dx * 0.2, y0 - dy * 0.2); ctx.lineTo(x0 + nx * 0.2 + dx * 0.1, y0 + ny * 0.2 + dy * 0.1); ctx.lineTo(x0 + dx * 0.25, y0 + dy * 0.25); ctx.fill(); }
          if (k === 8 || k === 20 || k === 27) { const sd = k === 20 ? -1 : 1; ctx.fillStyle = '#2a6a22'; ctx.beginPath(); ctx.ellipse(x0 + sd * 0.2, y0 - 0.04, 0.22, 0.09, sd * -0.6, 0, TAU); ctx.fill(); ctx.strokeStyle = '#18401a'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + sd * 0.38, y0 - 0.12); ctx.stroke(); }
        }
        for (const [k, R] of [[VN, 0.3 + 0.16 * bl], [16, 0.22 + 0.1 * bl]]) { const q = P[k]; if ((q[1] > h.y) === front) rose(ctx, q, R, vi * 1.3 + k, bl); }
      });
      ctx.lineCap = 'butt';
    }
    // bats flitting round you, wings beating, eyes catching the red light
    const BAT = [0, 1, 2, 3, 4].map((i) => ({ w: (0.55 + A.hash(i * 2.3) * 0.35) * (i % 2 ? -1 : 1), ph: A.hash(i * 4.1) * TAU, r: 3.4 + A.hash(i * 6.7) * 1.4, z: 4 + A.hash(i * 8.9) * 2.6, f: 11 + A.hash(i * 3.1) * 5 }));
    const batPos = (I, h, b) => { const t = I.t, a = t * b.w + b.ph, r = b.r * (1 + 0.25 * I.st.weep) + Math.sin(t * 2.3 + b.ph) * 0.4; return [h.x + Math.cos(a) * r, h.y + Math.sin(a) * r * 0.85, h.z + b.z + Math.sin(t * 1.7 + b.ph * 2) * 0.7 + Math.sin(t * 5.3 + b.ph) * 0.12]; };
    function bats(ctx, I, h, pass) {
      const front = pass === 'solidFront', t = I.t;
      for (const b of BAT) {
        const p = batPos(I, h, b); if ((p[1] > h.y) !== front) continue;
        const x = p[0], y = BY(p[1], p[2]), fl = Math.sin(t * b.f + b.ph), s = 0.95, dir = Math.sign(b.w) * (Math.sin(t * b.w + b.ph) > 0 ? 1 : -1);
        ctx.fillStyle = '#1c0a12';
        for (const sd of [-1, 1]) {
          const ty = -fl * 0.32 * s, my = -fl * 0.12 * s;
          ctx.beginPath(); ctx.moveTo(x + sd * 0.06, y - 0.05);
          ctx.quadraticCurveTo(x + sd * 0.3 * s, y + my - 0.16, x + sd * 0.62 * s, y + ty - 0.06);
          ctx.lineTo(x + sd * 0.5 * s, y + ty + 0.06); ctx.quadraticCurveTo(x + sd * 0.44 * s, y + my + 0.02, x + sd * 0.36 * s, y + my + 0.1);
          ctx.quadraticCurveTo(x + sd * 0.28 * s, y + my + 0.02, x + sd * 0.2 * s, y + 0.1); ctx.quadraticCurveTo(x + sd * 0.12, y + 0.04, x + sd * 0.06, y + 0.06); ctx.closePath(); ctx.fill();
        }
        ctx.beginPath(); ctx.ellipse(x, y, 0.08, 0.13, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - 0.07, y - 0.1); ctx.lineTo(x - 0.05, y - 0.2); ctx.lineTo(x - 0.01, y - 0.11); ctx.lineTo(x + 0.01, y - 0.11); ctx.lineTo(x + 0.05, y - 0.2); ctx.lineTo(x + 0.07, y - 0.1); ctx.fill();
        ctx.fillStyle = '#ff3a4a'; ctx.fillRect(x - 0.045 + dir * 0.01, y - 0.07, 0.03, 0.025); ctx.fillRect(x + 0.015 + dir * 0.01, y - 0.07, 0.03, 0.025);
      }
    }
    // ---- particle layers: the moon's light behind it, red mist low round you, petals shed by the
    // roses and blowing round, motes of red light rising off the pool, glints on its surface, and a
    // ring over the pool when the moon begins to weep
    const MOON3 = (I, h) => [h.x + MX, h.y + MY, h.z + MZ];
    const sgVfx = () => [
      { kind: 'glow', side: -1, at: MOON3, r: 7.5, sy: 1, color: '#ff2a3a', alpha: 0.13 },
      { lo: 1, local: 1, at: FEET, shape: { k: 'ring', r: 4.6, r0: 1.6 }, rate: 5, prewarm: 4, life: [3, 4.5], speed: [0.1, 0.25], dir: 'up', tex: 'smoke', size: [1.4, 2.2, 2.6], alpha: [0, 0.22, 0], color: ['#c8142e', '#8a0a20'] },
      { add: 0, solid: 1, local: 1, at: FEET, shape: { k: 'cyl', r: 3.2, r0: 1.2, h: 5 }, rate: 6, prewarm: 3, life: [2.5, 3.5], orbit: 0.7, speed: [0.2, 0.5], dir: 'down', tex: 'petal', size: 0.16, sj: [0.7, 1.3], alpha: [0, 1, 1, 0], pick: ['#c80e28', '#9a0820', '#e8203a'], rot: [0, TAU], spin: [-4, 4], when: (I) => 0.6 + 1.4 * I.st.bloom },
      { local: 1, at: FEET, shape: { k: 'disk', r: PR - 0.4 }, rate: 7, life: [1.6, 2.6], speed: [0.4, 0.8], dir: 'up', spread: 0.2, tex: 'ember', size: [0.08, 0.06, 0], alpha: [0, 0.9, 0], pick: ['#ff3a4a', '#ff6a7a'] },
      { local: 1, at: FEET, shape: { k: 'disk', r: PR - 0.3 }, rate: 6, life: [0.4, 0.8], tex: 'glint', size: [0, 0.2, 0], alpha: [0, 0.9, 0], color: ['#ffc0c8'] },
      { kind: 'draw', add: 0, solid: 1, draw: bats },
      { kind: 'ring', ground: 1, fire: (I) => { if (I.st.wring) { I.st.wring = 0; return 1; } return 0; }, life: 1.8, r: [1, PR + 1.4], alpha: [0.6, 0.25, 0], width: [0.12, 0.05, 0.03], color: ['#ffc0c8', '#ff3a4a', '#6a0012'] },
    ];
    function dropUpd(p, dt) { p.vz -= 18 * dt; p.z += p.vz * dt; if (p.z <= p.gz) { p.life = 0; p.I.st.rip.push({ x: p.x, y: p.y, age: 0 }); } }
    function dropDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb('#e81a32', a); ctx.beginPath(); ctx.moveTo(bx, by - 0.3); ctx.quadraticCurveTo(bx + 0.09, by, bx, by + 0.08); ctx.quadraticCurveTo(bx - 0.09, by, bx, by - 0.3); ctx.fill(); }
    SIG.sanguine = {
      vfx: sgVfx,
      reach: { rx: 14, up: 22, dn: 10 },
      plateZ: 13.8,
      view: { k: 0.46, y: -4.6 },
      init(I, st) { st.ct = PER - 2; st.weep = 0; st.bloom = 0; st.ds = 0; st.rip = []; },
      tint() { return { c: [90, 10, 24], k: 0.55, e: 0.08, ol: 1.35 }; },
      light(I) { return { r: 10, c: '#ff2a3a', f: 0.55 + 0.2 * (I.st.weep || 0) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.wring = 1; }
        st.weep = st.ct < 0.5 ? K.ease(st.ct / 0.5) : st.ct < 2.6 ? 1 : st.ct < 3.4 ? 1 - K.ease((st.ct - 2.6) / 0.8) : 0;
        st.bloom += ((st.weep > 0.3 ? 1 : 0) - st.bloom) * Math.min(1, dt * 2.5);
        st.ds += dt * (1.6 + st.weep * 7);
        while (st.ds > 1) { st.ds -= 1; I.add({ I, x: h.x + MX + A.rnd(-0.15, 0.15), y: h.y + MY + A.rnd(-0.2, 0.2), z: h.z + MZ - MRAD / C, gz: h.z, vz: -1, life: 3, upd: dropUpd, draw: dropDraw }); }
        for (const r of st.rip) r.age += dt;
        st.rip = st.rip.filter((r) => r.age < 1.4);
        if (st.rip.length > 30) st.rip.splice(0, st.rip.length - 30);
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // a smaller pool, glossy crimson rather than a dark stain
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, PR);
        g.addColorStop(0, 'rgba(170,10,34,0.72)'); g.addColorStop(0.8, 'rgba(140,4,28,0.62)'); g.addColorStop(1, 'rgba(140,4,28,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, PR, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,120,135,0.35)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(0, 0, PR * 0.86, 0, TAU); ctx.stroke();
        // the moon's gloss on the pool
        ctx.fillStyle = 'rgba(255,110,125,0.32)'; ctx.beginPath(); ctx.ellipse(MX * 0.4, 1.3, 1.3, 0.42, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,190,200,0.4)'; ctx.beginPath(); ctx.ellipse(MX * 0.4 - 0.25, 1.22, 0.6, 0.12, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,150,160,0.35)'; ctx.lineWidth = 0.05;
        for (let i = 0; i < 3; i++) { const e = (t * 0.25 + i / 3) % 1; ctx.beginPath(); ctx.arc(0, 0, 0.6 + e * (PR - 0.8), 0, TAU); ctx.globalAlpha = 1 - e; ctx.stroke(); }
        ctx.globalAlpha = 1;
        ctx.restore();
        // where the drops land
        for (const r of st.rip) { const e = r.age / 1.4; ctx.save(); K.ground(ctx, r.x, r.y, h.z); ctx.strokeStyle = A.rgb('#ff6a7a', 0.7 * (1 - e)); ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(0, 0, 0.15 + e * 1.2, 0, TAU); ctx.stroke(); ctx.restore(); }
      },
      // the moon is matter: drawn outside the bloom so its craters and shading read
      solidBack(ctx, I, h) { moon(ctx, I, h); },
      back(ctx, I, h) { vines(ctx, I, h, false); },
      front(ctx, I, h) { vines(ctx, I, h, true); },
    };
  }

  // =====================================================================
  // STARFALLEN — you stand in the crater a star made when it came down on you. Its shards stick
  // out of the ground round the rim, still burning, and a small star is lodged in your chest.
  // More keep falling, streaking in to land nearby. Every so often a big one hits you square,
  // throwing a shockwave out through the dust.
  // =====================================================================
  {
    const PER = 9, CR = 3.3;
    const SHARD = [];
    for (let i = 0; i < 7; i++) SHARD.push({ a: (i / 7) * TAU + A.hash(i) * 0.4, r: CR + A.hash(i * 3) * 0.4, h: 0.9 + A.hash(i * 5) * 1, lean: (A.hash(i * 7) - 0.5) * 0.8, w: 0.2 + A.hash(i * 9) * 0.1 });
    function crystal(ctx, x, by, hgt, lean, w, k) {
      const tx = x + lean, ty = by - hgt;
      ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.moveTo(x - w, by); ctx.lineTo(tx - w * 0.3, ty + hgt * 0.15); ctx.lineTo(tx, ty); ctx.lineTo(x, by + w * 0.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd860'; ctx.beginPath(); ctx.moveTo(x + w, by); ctx.lineTo(tx + w * 0.3, ty + hgt * 0.15); ctx.lineTo(tx, ty); ctx.lineTo(x, by + w * 0.3); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(x, by + w * 0.3); ctx.lineTo(tx, ty); ctx.stroke();
      K.add(ctx); K.glow(ctx, '#fff1a8', tx, ty + hgt * 0.3, 0.9 + hgt * 0.4, 0.55 * k); K.norm(ctx);
    }
    function shards(ctx, I, h, front) {
      const t = I.t;
      for (let i = 0; i < SHARD.length; i++) {
        const s = SHARD[i]; if ((Math.sin(s.a) > 0) !== front) continue;
        const x = h.x + Math.cos(s.a) * s.r, by = BY(h.y + Math.sin(s.a) * s.r * 0.9, h.z);
        crystal(ctx, x, by, s.h, s.lean + Math.cos(s.a) * 0.3, s.w, 0.7 + 0.3 * Math.sin(t * 2 + i));
      }
      for (const f of I.st.fallen) {
        if ((f.y > h.y) !== front || f.age < 0) continue;
        const a = 1 - cl((f.age - 2) / 1.2), by = BY(f.y, h.z);
        ctx.globalAlpha = a; crystal(ctx, f.x, by, 0.55 * Math.min(1, f.age * 5), f.lean, 0.13, 1); ctx.globalAlpha = 1;
      }
    }
    function streak(ctx, x0, y0, x1, y1, u, w) {
      const hx = x0 + (x1 - x0) * u, hy = y0 + (y1 - y0) * u, tx = x0 + (x1 - x0) * Math.max(0, u - 0.35), ty = y0 + (y1 - y0) * Math.max(0, u - 0.35);
      K.add(ctx);
      const g = ctx.createLinearGradient(tx, ty, hx, hy); g.addColorStop(0, 'rgba(255,241,168,0)'); g.addColorStop(1, 'rgba(255,250,220,0.95)');
      ctx.strokeStyle = g; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke(); ctx.lineCap = 'butt';
      K.glow(ctx, '#fff1a8', hx, hy, w * 5, 0.9);
      ctx.fillStyle = '#ffffff'; K.flare(ctx, hx, hy, w * 3, 0.14, 0); ctx.fill();
      K.norm(ctx);
    }
    function rockUpd(p, dt) { p.vz -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z < p.gz) { p.z = p.gz; p.vz *= -0.3; p.vx *= 0.5; p.vy *= 0.5; } }
    function rockDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb('#6a5a4a', a); ctx.fillRect(bx - p.r, by - p.r, p.r * 2, p.r * 2); }
    // ---- particle layers: stars streaking down out of the sky round you, gold dust lifting off
    // the burning shards, sparks jumping off the crater floor, a warm glow in the crater, and a
    // ring going out across the ground when the big one hits you
    const SFG = ['#fff1a8', '#ffd04a', '#ffffff'];
    const sfVfx = () => [
      { kind: 'glow', at: (I, h) => [h.x, h.y, h.z + 0.3], r: CR + 0.8, sy: 0.7, color: '#ffc04a', alpha: 0.12 },
      { local: 1, at: (I, h) => [h.x + 2, h.y - 2, h.z + 15], shape: { k: 'cyl', r: 5, h: 2 }, rate: 2.2, life: [0.9, 1.1], speed: [13, 16], dir: [-0.15, 0.12, -1], tex: 'streak', stretch: 0.1, maxLen: 3, size: [0.12, 0.1, 0.06], alpha: [0, 1, 0.6], pick: SFG },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.4], shape: { k: 'ring', r: CR + 0.2, r0: CR - 0.4 }, rate: 10, life: [1.2, 2], speed: [0.4, 0.9], dir: 'up', spread: 0.5, tex: 'dust', size: 0.07, alpha: [0, 1, 0], pick: SFG },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 0.1], shape: { k: 'disk', r: CR - 0.5 }, rate: 10, life: [0.4, 0.8], speed: [1.5, 3], dir: 'up', spread: 0.6, acc: [0, 0, -7], tex: 'spark', size: [0.08, 0.06, 0], alpha: [0, 1, 0], pick: ['#ffe080', '#ffb040'] },
      { kind: 'ring', ground: 1, fire: (I) => { const b = (I.st.big || 0) > 0.7 ? 1 : 0, f = b && !I.st._sh; I.st._sh = b; return f; }, life: 1.4, r: [1, 8], alpha: [0.6, 0.25, 0], width: [0.16, 0.06, 0.02], color: ['#ffffff', '#ffd04a', '#6a3a0a'] },
    ];
    SIG.starfallen = {
      vfx: sfVfx,
      reach: { rx: 12, up: 18, dn: 8 },
      plateZ: 7.6,
      view: { k: 0.58, y: -2.6 },
      init(I, st) { st.ct = PER - 1.2; st.fallen = []; st.ft = 0.2; st.big = 0; st.hit = 0; },
      tint() { return { c: [240, 230, 200], k: 0.18, e: 0.07, ol: 1.1 }; },
      light(I) { return { r: 10, c: '#fff1a8', f: 0.55 + 0.4 * (I.st.big || 0) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.hit = 0; }
        st.big = Math.max(0, st.big - dt * 1.2);
        // the big one lands at 0.8 s into the hour
        if (st.ct > 0.8 && !st.hit) {
          st.hit = 1; st.big = 1; I.glitchAmt = Math.max(I.glitchAmt, 0.2);
          if (!h.preview) for (let i = 0; i < 18 * I.q; i++) { const a = Math.random() * TAU, v = A.rnd(2, 5); I.add({ x: h.x, y: h.y, z: h.z + 0.3, gz: h.z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8, vz: A.rnd(3, 6), life: A.rnd(0.8, 1.4), r: A.rnd(0.05, 0.11), upd: rockUpd, draw: rockDraw }); }
        }
        // small ones, all the time
        st.ft -= dt;
        if (st.ft <= 0) { st.ft = A.rnd(0.8, 1.6); const a = Math.random() * TAU, r = A.rnd(1.8, 4.2); st.fallen.push({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.85, age: -0.45, lean: A.rnd(-0.3, 0.3) }); }
        for (const f of st.fallen) f.age += dt;
        st.fallen = st.fallen.filter((f) => f.age < 3.2);
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        // the crater: a dark bowl, a raised rim lit on the far side, and burning cracks
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, CR + 1.4);
        g.addColorStop(0, 'rgba(40,30,30,0.75)'); g.addColorStop(0.7, 'rgba(70,56,46,0.6)'); g.addColorStop(0.86, 'rgba(150,126,100,0.65)'); g.addColorStop(1, 'rgba(150,126,100,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, CR + 1.4, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(210,190,150,0.55)'; ctx.lineWidth = 0.18; ctx.beginPath(); ctx.arc(0, 0, CR + 0.4, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
        ctx.strokeStyle = 'rgba(30,22,20,0.55)'; ctx.lineWidth = 0.18; ctx.beginPath(); ctx.arc(0, 0, CR + 0.2, 0.1, Math.PI - 0.1); ctx.stroke();
        K.add(ctx); ctx.lineCap = 'round';
        const k = 0.7 + 0.3 * Math.sin(t * 2.5) + st.big * 0.6;
        ctx.strokeStyle = A.rgb('#ffd860', 0.55 * k); ctx.lineWidth = 0.12; ctx.beginPath();
        for (let i = 0; i < 9; i++) { let a = (i / 9) * TAU + 0.2, r = 0.5; ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); for (let j = 0; j < 4; j++) { a += (A.hash(i * 4 + j) - 0.5) * 0.6; r += 0.65; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } }
        ctx.stroke(); ctx.strokeStyle = A.rgb('#ffffff', 0.6 * k); ctx.lineWidth = 0.04; ctx.stroke(); ctx.lineCap = 'butt';
        const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.6); cg.addColorStop(0, A.rgb('#fff1a8', 0.55 + 0.4 * st.big)); cg.addColorStop(1, 'rgba(255,241,168,0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, TAU); ctx.fill();
        if (st.big > 0) { const e = 1 - st.big; ctx.strokeStyle = A.rgb('#fff1a8', st.big); ctx.lineWidth = 0.3 * st.big + 0.05; ctx.beginPath(); ctx.arc(0, 0, 1 + e * 8, 0, TAU); ctx.stroke(); }
        K.norm(ctx);
        ctx.restore();
        for (const f of st.fallen) if (f.age >= 0 && f.age < 0.5) { K.add(ctx); K.glow(ctx, '#fff1a8', f.x, BY(f.y, h.z), 1.6, 1 - f.age / 0.5); K.norm(ctx); }
      },
      back(ctx, I, h) { shards(ctx, I, h, false); },
      front(ctx, I, h) {
        const st = I.st;
        shards(ctx, I, h, true);
        // stars on their way in
        for (const f of st.fallen) if (f.age < 0) { const u = 1 + f.age / 0.45, x1 = f.x, y1 = BY(f.y, h.z); streak(ctx, x1 - 6, y1 - 9, x1, y1, u, 0.12); }
        if (st.ct > 0.2 && st.ct < 0.8) { const u = (st.ct - 0.2) / 0.6; streak(ctx, h.x - 9, BY(h.y, h.z + 2) - 13, h.x, BY(h.y, h.z + 2), u * u, 0.3); }
      },
      post(ctx, I, h) {
        // the star lodged in your chest
        const st = I.st, t = I.t, y = yawOf(h), fr = Math.sin(y) > -0.2;
        const [x, yy] = bodyPt(h, 0.42, 0, 2.35);
        K.add(ctx); K.glow(ctx, '#ffd870', x, yy, 0.8 + st.big * 1.3, fr ? 0.45 : 0.25); K.norm(ctx);
        if (fr) { ctx.fillStyle = '#fff6c8'; starPath(ctx, x, yy, 0.3, 0.13, t * 0.5); ctx.fill(); ctx.fillStyle = '#ffffff'; starPath(ctx, x, yy, 0.16, 0.07, t * 0.5); ctx.fill(); }
      },
    };
  }

  // =====================================================================
  // POLARIS — the north star burns over your head, and every compass in the world points at
  // you. A great compass rose lies under your feet, and compasses hang in the air all round,
  // each one's needle swinging to follow you as you walk. Every so often they all spin wild,
  // the star flares, and every needle snaps back to you at once.
  // =====================================================================
  {
    const PER = 9, CELL = 2.7, CRAD = 5.4, TEAL = '#5affc8';
    function rose(ctx, I, h) {
      const st = I.st, t = I.t, R = 3.3;
      ctx.save(); K.ground(ctx, h.x, h.y, h.z);
      ctx.fillStyle = 'rgba(10,30,40,0.45)'; ctx.beginPath(); ctx.arc(0, 0, R + 0.9, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(200,255,240,0.7)'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(0, 0, R + 0.55, 0, TAU); ctx.stroke();
      ctx.lineWidth = 0.03; ctx.beginPath(); for (let i = 0; i < 32; i++) { const a = (i / 32) * TAU, l = i % 4 ? 0.15 : 0.32; ctx.moveTo(Math.cos(a) * (R + 0.55), Math.sin(a) * (R + 0.55)); ctx.lineTo(Math.cos(a) * (R + 0.55 - l), Math.sin(a) * (R + 0.55 - l)); } ctx.stroke();
      // the eight points: long ones on the four winds
      for (let i = 7; i >= 0; i--) {
        const a = (i / 8) * TAU - Math.PI / 2, L = i % 2 ? R * 0.55 : R, w = i % 2 ? 0.3 : 0.45;
        const tx = Math.cos(a) * L, ty = Math.sin(a) * L, nx = Math.cos(a + Math.PI / 2) * w, ny = Math.sin(a + Math.PI / 2) * w;
        ctx.fillStyle = i % 2 ? '#7a8aff' : '#dffff4'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(nx, ny); ctx.lineTo(tx, ty); ctx.closePath(); ctx.fill();
        ctx.fillStyle = i % 2 ? '#4a5ad8' : '#3ad8a8'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-nx, -ny); ctx.lineTo(tx, ty); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 0.22, 0, TAU); ctx.fill();
      ctx.font = '700 0.6px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(230,255,248,0.9)';
      ['N', 'E', 'S', 'W'].forEach((c, i) => { const a = (i / 4) * TAU - Math.PI / 2; ctx.fillText(c, Math.cos(a) * (R + 1.05), Math.sin(a) * (R + 1.05)); });
      if (st.fl > 0) { K.add(ctx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.4); g.addColorStop(0, A.rgb('#e0fff6', 0.7 * st.fl)); g.addColorStop(1, 'rgba(90,255,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, TAU); ctx.fill(); K.norm(ctx); }
      ctx.restore();
    }
    function compass(ctx, I, h, c) {
      const t = I.t, k = c.k, z = h.z + 1.6 + Math.sin(t * 1.4 + c.ph) * 0.15, x = c.x, y = BY(c.y, z), R = 0.55 * k;
      if (k <= 0.12) return;
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(x, BY(c.y, h.z), R, R * S, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#8a6a30'; ctx.beginPath(); ctx.ellipse(x, y + 0.1, R + 0.06, (R + 0.06) * S, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#d8b060'; ctx.beginPath(); ctx.ellipse(x, y, R + 0.06, (R + 0.06) * S, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f4f0e0'; ctx.beginPath(); ctx.ellipse(x, y, R - 0.04, (R - 0.04) * S, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(60,50,30,0.6)'; ctx.lineWidth = 0.025; ctx.beginPath();
      for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; ctx.moveTo(x + Math.cos(a) * R * 0.7, y + Math.sin(a) * R * 0.7 * S); ctx.lineTo(x + Math.cos(a) * R * 0.88, y + Math.sin(a) * R * 0.88 * S); } ctx.stroke();
      // the needle: red end toward you
      const a = c.ang, ex = Math.cos(a) * R * 0.78, ey = Math.sin(a) * R * 0.78 * S, nx = -Math.sin(a) * 0.07, ny = Math.cos(a) * 0.07 * S;
      ctx.fillStyle = '#e83a4a'; ctx.beginPath(); ctx.moveTo(x + ex, y + ey); ctx.lineTo(x + nx, y + ny); ctx.lineTo(x - nx, y - ny); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3a4a5a'; ctx.beginPath(); ctx.moveTo(x - ex, y - ey); ctx.lineTo(x + nx, y + ny); ctx.lineTo(x - nx, y - ny); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d8b060'; ctx.beginPath(); ctx.arc(x, y, 0.05, 0, TAU); ctx.fill();
      // glass glint
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.ellipse(x, y, R * 0.75, R * 0.75 * S, 0, 3.6, 4.4); ctx.stroke();
    }
    function northStar(ctx, I, h) {
      const st = I.st, t = I.t, x = h.x, y = BY(h.y - 0.3, h.z + 7.4) + Math.sin(t * 1.2) * 0.1, f = st.fl;
      K.add(ctx);
      K.glow(ctx, '#7a8aff', x, y, 3 + f * 2, 0.5);
      K.glow(ctx, TEAL, x, y, 1.6 + f, 0.6);
      ctx.fillStyle = A.rgb('#ffffff', 0.95); K.flare(ctx, x, y, 0.75, 0.2, 0); ctx.fill();
      // the long rays: longest down, pointing at you
      ctx.fillStyle = A.rgb('#e0fff6', 0.7);
      for (const [dx, dy, L] of [[0, 1, 3.4 + f * 2], [0, -1, 1.8], [1, 0, 1.6], [-1, 0, 1.6]]) { ctx.beginPath(); ctx.moveTo(x - dy * 0.12, y + dx * 0.12); ctx.lineTo(x + dx * L, y + dy * L); ctx.lineTo(x + dy * 0.12, y - dx * 0.12); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = A.rgb('#ffffff', 0.5); K.flare(ctx, x, y, 0.9, 0.1, Math.PI / 4 + t * 0.3); ctx.fill();
      K.norm(ctx);
      // and when it flares, a beam down onto you
      if (f > 0.02) { K.add(ctx); const g = ctx.createLinearGradient(0, y, 0, BY(h.y, h.z)); g.addColorStop(0, A.rgb('#e0fff6', 0.6 * f)); g.addColorStop(1, A.rgb('#5affc8', 0.15 * f)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 0.15, y); ctx.lineTo(x + 0.15, y); ctx.lineTo(x + 0.9, BY(h.y, h.z)); ctx.lineTo(x - 0.9, BY(h.y, h.z)); ctx.closePath(); ctx.fill(); K.norm(ctx); }
    }
    // ---- particle layers: a beam of starlight falling from the north star onto you, a soft teal
    // aurora haze drifting over your head, stars twinkling round you, and glints on the
    // compasses' glass
    const NS = (I, h) => [h.x, h.y - 0.3, h.z + 7.4];
    const poVfx = () => [
      { kind: 'beam', side: -1, from: NS, to: (I, h) => [h.x, h.y, h.z + 0.3], width: [0.4, 1.1], color: ['#e8fff8', '#a8ffe0'], alpha: [0.18, 0.06], glow: 1.4, core: 0, seg: 4 },
      { lo: 1, side: -1, local: 1, at: (I, h) => [h.x, h.y - 1.5, h.z + 8], shape: { k: 'cyl', r: 4.5, r0: 1, h: 1.5 }, rate: 4, prewarm: 3, life: [3, 4], speed: [0.1, 0.3], dir: 'tan', tex: 'wisp', size: [1.2, 2, 2.4], alpha: [0, 0.13, 0], pick: [TEAL, '#78c8ff', '#a8ffd8'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 1], shape: { k: 'cyl', r: 4.5, r0: 1, h: 8 }, rate: 12, life: [0.6, 1.2], tex: 'star', size: [0, 0.2, 0], alpha: [0, 1, 0], pick: ['#ffffff', '#c8fff0', '#c8e0ff'] },
      { local: 1, at: (I, h) => [h.x, h.y, h.z + 1.6], shape: { k: 'ring', r: CRAD, r0: 2.6 }, rate: 8, life: [0.3, 0.6], tex: 'glint', size: [0, 0.22, 0], alpha: [0, 1, 0], pick: ['#ffffff'] },
    ];
    SIG.polaris = {
      vfx: poVfx,
      reach: { rx: 12, up: 16, dn: 8 },
      plateZ: 9.6,
      view: { k: 0.52, y: -3.4 },
      init(I, st) { st.ct = PER - 1.5; st.fl = 0; st.cm = new Map(); },
      tint() { return { c: [200, 255, 240], k: 0.18, e: 0.15, ol: 1.1 }; },
      light(I) { return { r: 10, c: '#a8ffe0', f: 0.5 + 0.4 * (I.st.fl || 0) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        st.fl = st.ct < 1.4 ? Math.sin(Math.PI * st.ct / 1.4) : 0;
        const spin = st.ct < 1.1;
        // compasses on a grid round you: come in when you are near, go when you leave
        const cx0 = Math.floor((h.x - CRAD) / CELL), cx1 = Math.floor((h.x + CRAD) / CELL), cy0 = Math.floor((h.y - CRAD) / CELL), cy1 = Math.floor((h.y + CRAD) / CELL);
        for (let gx = cx0; gx <= cx1; gx++) for (let gy = cy0; gy <= cy1; gy++) {
          const key = gx + ',' + gy; if (st.cm.has(key)) continue;
          const x = (gx + 0.2 + A.hash(gx * 13.1 + gy * 7.7) * 0.6) * CELL, y = (gy + 0.2 + A.hash(gx * 3.3 + gy * 17.9) * 0.6) * CELL, d = Math.hypot(x - h.x, y - h.y);
          if (d > CRAD || d < 2.8) continue;
          st.cm.set(key, { x, y, k: h.preview ? 1 : 0, ang: Math.atan2(h.y - y, h.x - x) + A.rnd(-1, 1), av: 0, ph: A.hash(gx + gy * 3) * TAU });
        }
        for (const [key, c] of st.cm) {
          const d = Math.hypot(c.x - h.x, c.y - h.y), want = d < CRAD + 0.5 && d > 2.4;
          c.k += ((want ? 1 : 0) - c.k) * Math.min(1, dt * 4);
          if (!want && c.k < 0.02) { st.cm.delete(key); continue; }
          if (spin) c.av += dt * 40;
          else { const tgt = Math.atan2(h.y - c.y, h.x - c.x); let da = tgt - c.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); c.av += da * dt * 60; }
          c.av *= Math.exp(-dt * 6); c.ang += c.av * dt;
        }
      },
      ground(ctx, I, h) { rose(ctx, I, h); },
      back(ctx, I, h) {
        northStar(ctx, I, h);
        const L = [...I.st.cm.values()].filter((c) => c.y <= h.y).sort((a, b) => a.y - b.y);
        for (const c of L) compass(ctx, I, h, c);
      },
      front(ctx, I, h) {
        const L = [...I.st.cm.values()].filter((c) => c.y > h.y).sort((a, b) => a.y - b.y);
        for (const c of L) compass(ctx, I, h, c);
      },
    };
  }

  // =====================================================================
  // ERRORBORN — error windows keep popping up in the air either side of you. Every one says
  // something has gone wrong with you, and a cursor goes round clicking OK on them, which does
  // nothing. Missing-texture cubes skip round you, your mesh tears into spikes and snaps back,
  // and the picture slips into red and cyan. The ground under you is a hole of missing texture. Walk and the window that follows
  // you smears a trail of copies of itself, the way a frozen screen does. Every so often there
  // is a fatal cascade: a whole stack of them at once, and then they all close.
  // =====================================================================
  {
    const PER = 10, TEAL = '#19e3a0', PINK = '#ff3d8b';
    const MSG = [['ERR_AURA_NOT_FOUND', 'Found anyway.'], ['aura.exe', 'has stopped responding'], ['Not enough luck', 'to complete this roll'], ['404', 'you are not here'], ['Warning', 'Reality is read-only'], ['Fatal error', 'Too much aura'], ['Error', 'Error: no error']];
    function win(ctx, x, y, s, m, sel) {
      const W = 3.1 * s, H = 1.65 * s, x0 = x - W / 2, y0 = y - H / 2;
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x0 + 0.12, y0 + 0.12, W, H);
      ctx.fillStyle = '#e8e8ec'; ctx.fillRect(x0, y0, W, H);
      ctx.strokeStyle = '#101014'; ctx.lineWidth = 0.04; ctx.strokeRect(x0, y0, W, H);
      const g = ctx.createLinearGradient(x0, 0, x0 + W, 0); g.addColorStop(0, '#0a0a14'); g.addColorStop(1, sel ? PINK : '#1a6a5a');
      ctx.fillStyle = g; ctx.fillRect(x0, y0, W, 0.34 * s);
      ctx.font = '700 ' + (0.2 * s).toFixed(3) + 'px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff'; ctx.fillText(m[0].length > 18 ? 'aura.exe' : m[0], x0 + 0.1 * s, y0 + 0.17 * s);
      // the close box
      ctx.fillStyle = '#d0d0d6'; ctx.fillRect(x0 + W - 0.32 * s, y0 + 0.05 * s, 0.25 * s, 0.24 * s);
      ctx.strokeStyle = '#101014'; ctx.lineWidth = 0.03 * s; ctx.beginPath(); ctx.moveTo(x0 + W - 0.27 * s, y0 + 0.1 * s); ctx.lineTo(x0 + W - 0.12 * s, y0 + 0.24 * s); ctx.moveTo(x0 + W - 0.12 * s, y0 + 0.1 * s); ctx.lineTo(x0 + W - 0.27 * s, y0 + 0.24 * s); ctx.stroke();
      // the red cross icon
      const ix = x0 + 0.45 * s, iy = y0 + 0.78 * s;
      ctx.fillStyle = '#e8203a'; ctx.beginPath(); ctx.arc(ix, iy, 0.24 * s, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.moveTo(ix - 0.1 * s, iy - 0.1 * s); ctx.lineTo(ix + 0.1 * s, iy + 0.1 * s); ctx.moveTo(ix + 0.1 * s, iy - 0.1 * s); ctx.lineTo(ix - 0.1 * s, iy + 0.1 * s); ctx.stroke();
      ctx.fillStyle = '#101014'; ctx.font = '700 ' + (0.17 * s).toFixed(3) + 'px monospace';
      ctx.fillText(m[0], x0 + 0.82 * s, y0 + 0.66 * s);
      ctx.font = (0.15 * s).toFixed(3) + 'px monospace'; ctx.fillText(m[1], x0 + 0.82 * s, y0 + 0.9 * s);
      // OK
      ctx.fillStyle = '#d0d0d6'; ctx.fillRect(x + W / 2 - 0.95 * s, y0 + H - 0.42 * s, 0.75 * s, 0.3 * s);
      ctx.strokeStyle = '#101014'; ctx.lineWidth = 0.025; ctx.strokeRect(x + W / 2 - 0.95 * s, y0 + H - 0.42 * s, 0.75 * s, 0.3 * s);
      ctx.fillStyle = '#101014'; ctx.textAlign = 'center'; ctx.fillText('OK', x + W / 2 - 0.575 * s, y0 + H - 0.27 * s);
      return [x + W / 2 - 0.575 * s, y0 + H - 0.27 * s];
    }
    function cursor(ctx, x, y, click) {
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#000000'; ctx.lineWidth = 0.04;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 0.62); ctx.lineTo(x + 0.15, y + 0.47); ctx.lineTo(x + 0.27, y + 0.72); ctx.lineTo(x + 0.36, y + 0.68); ctx.lineTo(x + 0.24, y + 0.43); ctx.lineTo(x + 0.44, y + 0.43); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (click > 0) { ctx.strokeStyle = A.rgb(TEAL, click); ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(x, y, 0.2 + (1 - click) * 0.5, 0, TAU); ctx.stroke(); }
    }
    const wpos = (h, w) => [h.x + w.x, BY(h.y + w.y, h.z + w.z)];
    function drawWins(ctx, I, h, front) {
      const st = I.st;
      const L = st.wins.filter((w) => (w.y > 0) === front).sort((a, b) => a.y - b.y || a.n - b.n);
      for (const w of L) {
        const s = w.age < 0.15 ? K.ease(w.age / 0.15) : w.close > 0 ? 1 - w.close : 1;
        if (s <= 0.02) continue;
        const [x, y] = wpos(h, w);
        w.ok = win(ctx, x, y, s, MSG[w.m], w.sel);
      }
    }
    // ---- what fills the space round you: missing-texture cubes in orbit that skip about the way a
    // broken model does, your mesh tearing open now and then into long spikes that snap back,
    // the picture splitting into red and cyan, tiles of the missing floor coming loose and floating
    // up, dead pixels flickering in the air, and a pink-and-teal light behind it all
    const EV = A.FX.V;
    EV.def('missing', (g, c, v, N) => { const q = N / 2; g.fillStyle = '#ff00dc'; g.fillRect(0, 0, N, N); g.fillStyle = '#000000'; g.fillRect(v ? 0 : q, 0, q, q); g.fillRect(v ? q : 0, q, q, q); }, { vars: 2 });
    const CV8 = []; for (let i = 0; i < 8; i++) CV8.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]);
    const CF6 = [[0, 1, 3, 2, [0, 0, -1]], [4, 6, 7, 5, [0, 0, 1]], [0, 4, 5, 1, [0, -1, 0]], [2, 3, 7, 6, [0, 1, 0]], [0, 2, 6, 4, [-1, 0, 0]], [1, 5, 7, 3, [1, 0, 0]]];
    function mcube(ctx, p, i, I) {
      const t = I.t, j = Math.floor(t * 7 + i * 3.1), sk = A.hash(j * 1.7 + i) > 0.86;
      const ox = sk ? (A.hash(j + i * 5) - 0.5) * 1.4 : 0, oz = sk ? (A.hash(j * 2.3 + i) - 0.5) * 1 : 0, s = 0.45 * (sk && A.hash(j * 3 + i) > 0.5 ? 1.35 : 1);
      const a = t * (0.7 + i * 0.13) + i, b = t * (0.5 + i * 0.07) + i * 2, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      const R = (v) => { const x1 = v[0] * ca - v[1] * sa, y1 = v[0] * sa + v[1] * ca, y2 = y1 * cb - v[2] * sb, z2 = y1 * sb + v[2] * cb; return [x1, y2, z2]; };
      const Q = CV8.map((v) => { const r = R(v); return [p[0] + ox + r[0] * s, BY(p[1] + r[1] * s, p[2] + oz + r[2] * s)]; });
      ctx.globalCompositeOperation = 'source-over';
      const pink = new Path2D(), blk = new Path2D(), edge = new Path2D();
      for (const [a0, a1, a2, a3, n] of CF6) {
        const nn = R(n); if (nn[1] * C + nn[2] * S <= 0) continue;
        const P0 = Q[a0], P1 = Q[a1], P2 = Q[a2], P3 = Q[a3], L = (u, v) => [P0[0] + (P1[0] - P0[0]) * u + (P3[0] - P0[0]) * v + (P2[0] - P1[0] - P3[0] + P0[0]) * u * v, P0[1] + (P1[1] - P0[1]) * u + (P3[1] - P0[1]) * v + (P2[1] - P1[1] - P3[1] + P0[1]) * u * v];
        for (let qu = 0; qu < 2; qu++) for (let qv = 0; qv < 2; qv++) {
          const T = (qu + qv) % 2 ? blk : pink, c0 = L(qu / 2, qv / 2), c1 = L((qu + 1) / 2, qv / 2), c2 = L((qu + 1) / 2, (qv + 1) / 2), c3 = L(qu / 2, (qv + 1) / 2);
          T.moveTo(c0[0], c0[1]); T.lineTo(c1[0], c1[1]); T.lineTo(c2[0], c2[1]); T.lineTo(c3[0], c3[1]); T.closePath();
        }
        edge.moveTo(P0[0], P0[1]); edge.lineTo(P1[0], P1[1]); edge.lineTo(P2[0], P2[1]); edge.lineTo(P3[0], P3[1]); edge.closePath();
      }
      ctx.fillStyle = '#ff00dc'; ctx.fill(pink); ctx.fillStyle = '#0a0a0e'; ctx.fill(blk);
      ctx.strokeStyle = 'rgba(25,227,160,0.9)'; ctx.lineWidth = 0.03; ctx.stroke(edge);
    }
    // the mesh tearing: a few of your faces fling one corner far out, then snap back
    function spikes(ctx, I, h, pass) {
      const st = I.st;
      if (pass !== 'solidFront' || st.spt <= 0 || !h.faces || !h.faces.length) return;
      const [cx, cy] = [h.x, BY(h.y, h.z + 2.4)];
      for (const k of st.spk) {
        const f = h.faces[k.f % h.faces.length], q = f.pts, n = q.length / 2;
        if (n < 3) continue;
        const v0 = (k.v % n) * 2, v1 = ((k.v + 1) % n) * 2, ax = q[v0], ay = q[v0 + 1], dx = ax - cx, dy = ay - cy, l = Math.hypot(dx, dy) || 1;
        const tx = ax + (dx / l) * k.L + k.dx, ty = ay + (dy / l) * k.L * 0.7 + k.dy;
        ctx.fillStyle = k.c; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(q[v1], q[v1 + 1]); ctx.lineTo(tx, ty); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 0.025; ctx.stroke();
      }
    }
    // the picture slipping: red and cyan copies of you a little apart, behind you, so only their
    // edges show either side of you the way a misaligned screen fringes
    function split(ctx, I, h, pass) {
      const st = I.st;
      if (pass !== 'back' || st.rgb <= 0 || !h.faces) return;
      const P = new Path2D();
      for (const f of h.faces) { const p = f.pts; P.moveTo(p[0], p[1]); for (let q = 2; q < p.length; q += 2) P.lineTo(p[q], p[q + 1]); P.closePath(); }
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(st.rgo, 0); ctx.fillStyle = 'rgba(255,40,90,0.7)'; ctx.fill(P);
      ctx.translate(-2 * st.rgo, 0.04); ctx.fillStyle = 'rgba(25,227,220,0.7)'; ctx.fill(P);
    }
    const EBC = (I, h) => [h.x, h.y, h.z + 2.6];
    const ebVfx = () => [
      { kind: 'glow', side: -1, at: EBC, r: 6, sy: 0.9, color: '#ff3d8b', alpha: 0.07 },
      { kind: 'glow', side: -1, at: (I, h) => [h.x, h.y, h.z + 4], r: 4.5, sy: 0.8, color: '#19e3a0', alpha: 0.07 },
      { kind: 'orbit', at: EBC, n: 5, r: [4.2, 5, 4.6, 5.4, 4.8], tilts: [0.3, -0.25, 0.45, -0.4, 0.15], yaws: [0, 1.25, 2.5, 3.75, 5], speed: 0.5, speeds: [1, 0.85, 1.15, 0.95, 1.05], bob: 0.6, add: 0, solid: 1, draw: mcube, trail: { time: 0.4, width: [0.1, 0], color: ['#ff00dc', '#19e3a0'], alpha: [0.5, 0] } },
      { kind: 'draw', add: 0, solid: 1, draw: spikes },
      { kind: 'draw', draw: split },
      { add: 0, local: 1, at: (I, h) => [h.x, h.y, h.z + 0.05], shape: { k: 'ring', r: 2.5, r0: 1.4 }, rate: 7, life: [1.4, 2.2], speed: [0.6, 1.2], dir: 'up', spread: 0.2, tex: 'missing', size: [0.2, 0.2, 0.14], sj: [0.7, 1.3], alpha: [1, 1, 0], color: ['#ffffff'], rot: [0, TAU], spin: [-3, 3] },
      { local: 1, at: EBC, shape: { k: 'shell', r: 7, r0: 3, fz: 0.8 }, rate: 14, life: [0.25, 0.6], tex: 'pixel', size: [0.16, 0.16, 0], sj: [0.6, 1.4], alpha: [1, 1, 0], pick: ['#19e3a0', '#ff3d8b', '#ffffff'] },
      { kind: 'ring', ground: 1, every: [2.2, 3], life: 1.8, r: [1.5, 7], alpha: [0.45, 0.2, 0], width: [0.12, 0.05, 0.03], color: ['#19e3a0', '#ff3d8b', '#19e3a0'] },
    ];
    SIG.errorborn = {
      vfx: ebVfx,
      reach: { rx: 16, up: 20, dn: 10 },
      plateZ: 9.4,
      view: { k: 0.46, y: -3.4 },
      init(I, st) { st.ct = PER - 2; st.wins = []; st.n = 0; st.sp = 0; st.trail = []; st.ts = 0; st.cur = { x: 0, y: 0, tg: null, click: 0 }; st.casc = 0; st.spt = 0; st.spn = 1.2; st.spk = []; st.rgb = 0; st.rgn = 0.8; st.rgo = 0.2; },
      tint() { return { c: [20, 20, 24], k: 0.7, e: 0.05, ol: 1.6 }; },
      light(I) { return { r: 9, c: '#19e3a0', f: 0.45 }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.casc = 0; }
        const spawn = (x, y, z) => st.wins.push({ x, y, z, age: 0, close: 0, life: A.rnd(2.5, 4.5), m: (Math.random() * MSG.length) | 0, n: st.n++, sel: Math.random() < 0.3 });
        if (!st.casc && st.ct < 0.1) {
          st.casc = 1;
          for (let i = 0; i < 5; i++) { const w = { x: -6.4 + i * 0.5, y: -1.6 + i * 0.12, z: 4.4 - i * 0.45, age: -i * 0.09, close: 0, life: 2.6 - i * 0.05, m: (i + st.n) % MSG.length, n: st.n++, sel: i === 4 }; st.wins.push(w); }
        }
        st.sp -= dt;
        const open = st.wins.filter((w) => !w.close).length;
        if ((st.sp <= 0 && open < 3) || open < 2) {
          st.sp = A.rnd(0.8, 1.6);
          const sd = Math.random() < 0.5 ? -1 : 1;
          spawn(sd * A.rnd(4.4, 5.8), A.rnd(-2, 1.2), A.rnd(1.6, 4));
          if (h.preview || st.wins.length < 3) st.wins[st.wins.length - 1].age = 0.2;
        }
        for (const w of st.wins) { w.age += dt; if (!w.close && w.age > w.life) w.close = 0.01; if (w.close > 0) w.close += dt * 6; }
        st.wins = st.wins.filter((w) => w.close < 1);
        // the cursor goes from OK to OK, clicking
        const c = st.cur;
        if (!c.tg || !st.wins.includes(c.tg) || c.tg.close) c.tg = st.wins.filter((w) => !w.close && w.age > 0.3)[0] || null;
        if (c.tg && c.tg.ok) {
          const [tx, ty] = c.tg.ok, dx = tx - (h.x + c.x), dy = ty - (BY(h.y, h.z) + c.y);
          c.x += dx * Math.min(1, dt * 5); c.y += dy * Math.min(1, dt * 5);
          if (Math.hypot(dx, dy) < 0.15 && c.tg.age > 0.8) { c.click = 1; c.tg.close = 0.01; }
        }
        c.click = Math.max(0, c.click - dt * 3);
        // the mesh tears every so often, and the picture slips
        st.spn -= dt; st.spt -= dt;
        if (st.spn <= 0) { st.spn = A.rnd(0.9, 2); st.spt = A.rnd(0.14, 0.26); st.spk = []; const n = 3 + ((Math.random() * 3) | 0); for (let i = 0; i < n; i++) st.spk.push({ f: (Math.random() * 400) | 0, v: (Math.random() * 4) | 0, L: A.rnd(2.5, 6.5), dx: A.rnd(-0.6, 0.6), dy: A.rnd(-0.6, 0.6), c: ['#ff00dc', '#19e3a0', '#8a8a92', '#0a0a0e'][(Math.random() * 4) | 0] }); }
        st.rgn -= dt; st.rgb -= dt;
        if (st.rgn <= 0) { st.rgn = A.rnd(0.9, 2.4); st.rgb = A.rnd(0.08, 0.3); st.rgo = A.rnd(0.14, 0.32) * (Math.random() < 0.5 ? -1 : 1); }
        // the window that follows you, smearing when you move
        st.ts -= dt;
        if (h.moving > 0.12 && st.ts <= 0) { st.ts = 0.1; st.trail.push({ x: h.x + 4.6, y: h.y, z: 3.2, age: 0 }); }
        for (const tr of st.trail) tr.age += dt;
        st.trail = st.trail.filter((tr) => tr.age < 0.45);
      },
      ground(ctx, I, h) {
        const st = I.st, t = I.t, R = 2.5, Q = 0.45;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip();
        // missing texture, glitching in rows
        ctx.fillStyle = '#000000'; ctx.fillRect(-R, -R, R * 2, R * 2);
        ctx.fillStyle = '#ff00dc';
        const ox = Math.floor(h.x / Q) * Q - h.x, oy = Math.floor(h.y / Q) * Q - h.y;
        ctx.beginPath();
        for (let j = -7; j <= 7; j++) {
          const sh = A.hash(j * 3.1 + Math.floor(t * 4)) > 0.85 ? (A.hash(j + Math.floor(t * 4)) - 0.5) * 1.2 : 0;
          for (let i = -7; i <= 7; i++) if (((i + j + Math.floor(h.x / Q) + Math.floor(h.y / Q)) & 1) === 0) ctx.rect(ox + i * Q + sh, oy + j * Q, Q, Q);
        }
        ctx.fill();
        ctx.restore();
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.strokeStyle = TEAL; ctx.lineWidth = 0.08; ctx.setLineDash([0.4, 0.2]); ctx.lineDashOffset = -t * 2; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.restore();
      },
      back(ctx, I, h) { drawWins(ctx, I, h, false); },
      front(ctx, I, h) {
        const st = I.st;
        drawWins(ctx, I, h, true);
        // the smear, then the window itself
        for (const tr of st.trail) win(ctx, tr.x, BY(tr.y, h.z + tr.z), 0.85, MSG[0], false);
        win(ctx, h.x + 4.6, BY(h.y, h.z + 3.2), 0.85, MSG[0], true);
        const c = st.cur;
        cursor(ctx, h.x + c.x, BY(h.y, h.z) + c.y, c.click);
      },
    };
  }

  // =====================================================================
  // STARDUST — you come apart into it. Sparkles flash all over your body and dust streams off
  // you; a little spiral galaxy turns round your waist, and two strands of dust wind up round
  // you into a nebula over your head. Every so often you go almost all the way: the sparkle
  // floods over you and the dust blows out, then comes back.
  // =====================================================================
  {
    const PER = 9, COLS = ['#c8b0ff', '#ffffff', '#5ad8ff', '#ffb0e8'];
    function galaxy(ctx, I, h, front) {
      const st = I.st, t = I.t, P = [new Path2D(), new Path2D(), new Path2D()], ex = st.ex;
      for (let arm = 0; arm < 2; arm++) for (let k = 0; k < 46; k++) {
        const u = k / 45, a = t * 0.55 + arm * Math.PI + u * 3.6, r = (0.9 + u * 2.4) * (1 + ex * 0.6) + Math.sin(k * 7.1) * 0.15;
        const sa = Math.sin(a); if ((sa > 0) !== front) continue;
        const z = 1.6 + Math.cos(a) * 0.35 + Math.sin(k * 3.3) * 0.08, x = h.x + Math.cos(a) * r, y = BY(h.y + sa * r * 0.9, h.z + z), sz = 0.07 + 0.1 * (1 - u) + (k % 5 ? 0 : 0.06);
        const Pp = P[k % 3]; Pp.moveTo(x + sz, y); Pp.arc(x, y, sz, 0, TAU);
      }
      ctx.fillStyle = '#9a7aff'; ctx.fill(P[0]); ctx.fillStyle = '#ffffff'; ctx.fill(P[1]); ctx.fillStyle = '#3ac0f0'; ctx.fill(P[2]);
    }
    function strands(ctx, I, h, front) {
      const st = I.st, t = I.t, P = new Path2D(), Q = new Path2D();
      for (let s = 0; s < 2; s++) for (let k = 0; k < 40; k++) {
        const u = k / 39, a = t * 1.3 + s * Math.PI + u * TAU * 1.6, r = 1.05 + 0.2 * Math.sin(u * 6 + t) + st.ex * 1.5 * u, sa = Math.sin(a);
        if ((sa > 0) !== front) continue;
        const x = h.x + Math.cos(a) * r, y = BY(h.y + sa * r * 0.9, h.z + 0.2 + u * 5.6), sz = 0.05 + 0.08 * Math.sin(Math.PI * u);
        const T = k % 2 ? P : Q; T.moveTo(x + sz, y); T.arc(x, y, sz, 0, TAU);
      }
      ctx.fillStyle = '#fff0ff'; ctx.fill(P); ctx.fillStyle = '#8a6aff'; ctx.fill(Q);
    }
    function nebula(ctx, I, h) {
      const t = I.t, x = h.x, y = BY(h.y - 0.2, h.z + 6.4);
      for (let i = 0; i < 5; i++) { const a = t * 0.15 + i * 1.26; ctx.fillStyle = ['rgba(60,30,120,0.35)', 'rgba(40,80,160,0.3)', 'rgba(120,50,140,0.3)'][i % 3]; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 1.1, y + Math.sin(a) * 0.4, 1.5, 0.75, a * 0.3, 0, TAU); ctx.fill(); }
      K.add(ctx);
      for (let i = 0; i < 6; i++) { const a = t * 0.2 + i * 1.05, r = 0.9 + 0.3 * Math.sin(t * 0.5 + i); K.glow(ctx, COLS[i % 4] === '#ffffff' ? '#e8d8ff' : COLS[i % 4], x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 0.6, 1.1, 0.2); }
      for (let i = 0; i < 7; i++) { const a = A.hash(i * 4.1) * TAU, r = A.hash(i * 2.3) * 1.8, k = 0.5 + 0.5 * Math.sin(t * 2.5 + i * 1.9); ctx.fillStyle = A.rgb('#ffffff', k); K.flare(ctx, x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 0.6, 0.2 + 0.15 * k, 0.12, 0); ctx.fill(); }
      K.norm(ctx);
    }
    function dustUpd(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 0.6; p.vy *= 1 - dt * 0.6; }
    function dustDraw(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(p.c, a); ctx.fillRect(bx - p.r, by - p.r, p.r * 2, p.r * 2); }
    function dustDrawN(ctx, p, bx, by, a) { ctx.fillStyle = A.rgb(p.c === '#ffffff' ? '#ffffff' : p.c, a); ctx.fillRect(bx - p.r, by - p.r, p.r * 2, p.r * 2); }
    // ---- particle layers: dust in three colours streaming off you, sparkles flashing over your
    // body, a trail of sparkle left behind when you walk, and a slow nebula haze over your head
    const sdtVfx = () => [
      { local: 1, at: (I, h) => [h.x, h.y, h.z], shape: { k: 'cyl', r: 0.9, r0: 0.4, h: 4.4 }, rate: 18, life: [1.2, 2], speed: [0.4, 1], dir: 'out', acc: [0, 0, 0.5], tex: 'dust', size: 0.07, sj: [0.6, 1.4], alpha: [0, 1, 0], pick: COLS },
      { at: (I, h) => [h.x, h.y, h.z + 0.6], shape: { k: 'sphere', r: 0.7 }, rate: 30, life: [0.8, 1.4], speed: [0.1, 0.3], tex: 'spark', size: [0.12, 0.08, 0], alpha: [0, 1, 0], pick: COLS, when: (I, h) => ((h.moving || 0) > 0.12 ? 1 : 0) },
      { lo: 1, side: -1, local: 1, at: (I, h) => [h.x, h.y, h.z + 6.4], shape: { k: 'sphere', r: 1.4 }, rate: 4, prewarm: 3, life: [2.5, 3.5], speed: [0.05, 0.2], tex: 'nebula', size: [1.2, 1.9, 2.2], alpha: [0, 0.16, 0], pick: ['#b04aff', '#5ad8ff', '#ff8ad8'] },
    ];
    SIG.stardust = {
      vfx: sdtVfx,
      reach: { rx: 11, up: 14, dn: 8 },
      plateZ: 8.8,
      view: { k: 0.58, y: -3 },
      init(I, st) { st.ct = PER - 1.5; st.ex = 0; st.ds = 0; st.burst = 0; },
      tint() { return { c: [190, 170, 255], k: 0.45, e: 0.06, ol: 1.1 }; },
      light(I) { return { r: 9, c: '#c8b0ff', f: 0.5 + 0.3 * (I.st.ex || 0) }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) { st.ct -= PER; st.burst = 0; }
        st.ex = st.ct < 0.5 ? K.ease(st.ct / 0.5) : st.ct < 1.8 ? 1 : st.ct < 3 ? 1 - K.ease((st.ct - 1.8) / 1.2) : 0;
        // dust coming off you, more when you move
        const fz = h.faces;
        st.ds += dt * (10 + 14 * (h.moving > 0.12 ? 1 : 0)) * I.q;
        while (st.ds > 1 && fz && fz.length) {
          st.ds -= 1;
          const yw = yawOf(h), z = A.rnd(0.3, 4.2), ang = Math.random() * TAU;
          I.add({ x: h.x + Math.cos(ang) * 0.45, y: h.y + Math.sin(ang) * 0.3, z: h.z + z, vx: Math.cos(ang) * A.rnd(0.3, 0.9) - Math.cos(yw) * h.moving * 1.5, vy: Math.sin(ang) * A.rnd(0.3, 0.9) - Math.sin(yw) * h.moving * 1.5, vz: A.rnd(0.2, 0.8), life: A.rnd(0.8, 1.6), r: A.rnd(0.03, 0.06), c: COLS[(Math.random() * 4) | 0], upd: dustUpd, draw: dustDrawN });
        }
        if (!st.burst && st.ct < 0.2) {
          st.burst = 1;
          if (!h.preview) for (let i = 0; i < 50 * I.q; i++) { const a = Math.random() * TAU, v = A.rnd(2, 5); I.add({ x: h.x, y: h.y, z: h.z + A.rnd(0.5, 4), vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.85, vz: A.rnd(-0.5, 1.5), life: A.rnd(1, 1.8), r: A.rnd(0.03, 0.07), c: COLS[i % 4], add: 1, upd: dustUpd, draw: dustDraw }); }
        }
      },
      ground(ctx, I, h) {
        const t = I.t;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 4.6);
        g.addColorStop(0, 'rgba(30,16,70,0.8)'); g.addColorStop(0.7, 'rgba(26,14,64,0.6)'); g.addColorStop(1, 'rgba(26,14,64,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, TAU); ctx.fill();
        K.add(ctx);
        for (let i = 0; i < 24; i++) { const a = A.hash(i * 2.9) * TAU, r = 0.8 + A.hash(i * 5.3) * 3.6, k = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.3); ctx.fillStyle = A.rgb(COLS[i % 4], 0.7 * k); ctx.fillRect(Math.cos(a) * r - 0.05, Math.sin(a) * r - 0.05, 0.1, 0.1); }
        K.norm(ctx);
        ctx.restore();
      },
      back(ctx, I, h) { nebula(ctx, I, h); galaxy(ctx, I, h, false); strands(ctx, I, h, false); },
      front(ctx, I, h) { galaxy(ctx, I, h, true); strands(ctx, I, h, true); },
      post(ctx, I, h) {
        // sparkles all over you
        const st = I.st, t = I.t, fz = h.faces; if (!fz || !fz.length) return;
        K.add(ctx);
        const n = 9 + Math.round(st.ex * 16);
        for (let k = 0; k < n; k++) {
          const f = fz[Math.floor(A.hash(k * 7.7 + Math.floor(t * 3 + k * 0.37)) * fz.length)], q = f.pts;
          let cx = 0, cy = 0; for (let i = 0; i < q.length; i += 2) { cx += q[i]; cy += q[i + 1]; } cx /= q.length / 2; cy /= q.length / 2;
          const ph = (t * 3 + k * 0.37) % 1, a = Math.sin(Math.PI * ph);
          ctx.fillStyle = A.rgb(COLS[k % 4], a); K.flare(ctx, cx + (A.hash(k * 3.1) - 0.5) * 0.3, cy + (A.hash(k * 5.9) - 0.5) * 0.3, 0.22 + 0.12 * a, 0.12, 0); ctx.fill();
        }
        if (st.ex > 0.02) { ctx.lineJoin = 'round'; ctx.beginPath(); for (const f of fz) { const q = f.pts; ctx.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); } ctx.fillStyle = A.rgb('#c8b0ff', 0.35 * st.ex); ctx.fill(); }
        K.norm(ctx);
      },
    };
  }
})();
