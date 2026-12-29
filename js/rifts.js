'use strict';
/* Aurafall — rifts. Every eight minutes or so a crack opens somewhere on the map for 90 seconds.
   Inside: 40 seconds on a floating disc, catching shards and staying out of the beams. */
(function () {
  const A = window.A, R = A.R, M = R.M, G3 = R.G, W = A.World, TAU = A.TAU;
  const X = (A.Rifts = {});
  const CX = 400, CY = 400, RAD = 11.5, LEN = 40, OPEN = 90, EVERY = 480;
  X.MEDALS = [
    { id: 'bronze', n: 'Bronze', at: 15, col: '#e0a06a', shards: 4, coins: 500, mats: { glimmer: 3 } },
    { id: 'silver', n: 'Silver', at: 28, col: '#d6e0ee', shards: 8, coins: 1200, mats: { starshard: 1 } },
    { id: 'gold', n: 'Gold', at: 42, col: '#ffd35a', shards: 14, coins: 3000, mats: { starshard: 2 }, next: 20 },
  ];
  const COL = ['#8fe8ff', '#c9a2ff', '#ff9ed8'];
  let G, UI, hud = null, chip = null, next = 150, home = null, veil = 0, veilDir = 0, onDark = null;
  X.open = null; X.run = null; X.inside = false;
  const sfx = (n, a) => A.Audio && A.Audio.sfx(n, a);
  const cine = () => A.Cutscene.active() && A.Cutscene.cur.kind !== 'spark';
  X.init = (g, u) => { G = g; UI = u; };
  X.nextIn = () => (X.open || X.inside ? 0 : next);
  X.home = () => home;

  // ================= ON THE MAP =================
  X.spawn = () => {
    const p = G.player, l = W.spots.rifts.map((s) => ({ s, d: Math.hypot(s.x - p.x, s.y - p.y) + Math.random() * 26 })).filter((q) => q.d > 24).sort((a, b) => a.d - b.d);
    const s = l[(Math.random() * Math.min(7, l.length)) | 0].s;
    X.open = { x: s.x, y: s.y, z: 0, t: 0, left: OPEN, seed: Math.random() * 100 };
    sfx('riftopen');
    UI.toast('<small>RIFT</small><b>A rift has opened</b><span>It closes in 90 seconds.</span>', { col: '#c9a2ff', icon: ICON, time: 5200 });
  };
  const ICON = (X.ICON = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M13.4 2.5 9 9.6l3.1 1.7L8.2 21.5l7.6-9.6-3.4-1.6z"/><path d="M4.5 8.5l1.8 1M18 14.6l1.8 1.1M5.4 15.4l1.5-.7"/></svg>');
  const spot = { x: 0, y: 0, z: 0.6, d: { id: 'rift', name: 'Rift', role: '40-second challenge', col: '#c9a2ff' }, act: 'ENTER', go: () => X.enter() };
  X.near = (p) => { const o = X.open; if (!o || X.inside || veilDir || Math.hypot(p.x - o.x, p.y - o.y) > 4.4) return null; spot.x = o.x; spot.y = o.y; return spot; };

  // the tear itself: a jagged crack in the air, open onto somewhere else, with lumps of the ground lifted round it
  const outline = (o, t, k) => {
    const L = [], Rr = [], n = 7;
    for (let i = 0; i <= n; i++) {
      const u = i / n, end = i === 0 || i === n, w = end ? 0.05 : Math.pow(Math.sin(u * Math.PI), 0.6) * (1.3 + A.hash(i * 3.9 + o.seed) * 0.7) * k, z = 0.2 + u * 9.6 * Math.min(1, k * 1.2);
      const m = o.x + (end ? 0 : (i % 2 ? 0.62 : -0.62) * (0.7 + A.hash(i * 7.3 + o.seed) * 0.6)) * k + Math.sin(t * 1.7 + i * 1.7) * 0.05;
      L.push([m - w, R.by(o.y, z - 0.35)]); Rr.push([m + w, R.by(o.y, z + 0.35)]);
    }
    return L.concat(Rr.reverse());
  };
  const path = (ctx, p) => { ctx.beginPath(); p.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.closePath(); };
  const chunk = [G3.box(0.9, 0.8, 0.5), G3.frustum(5, 0.5, 0.3, 0.5), G3.box(0.5, 0.5, 0.4)], crys = G3.shard(5, 0.24, 0.95, 0.4);
  const grow = (o) => A.clamp(o.t / 0.7, 0, 1) * A.clamp(o.left / 0.6, 0, 1) * (o.left < 8 ? 0.86 + 0.14 * Math.sin(o.t * 14) : 1);
  X.drawGround = (ctx, t) => {
    const o = X.open; if (!o) return;
    const k = grow(o), y = o.y * R.S; void t;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass ? '#b58cff' : 'rgba(18,10,40,0.85)';
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + A.hash(i + o.seed) * 0.5, len = (2.2 + A.hash(i * 3 + o.seed) * 2.8) * k;
        ctx.lineWidth = pass ? 0.1 : 0.34; ctx.beginPath(); ctx.moveTo(o.x, y);
        for (let j = 1; j <= 4; j++) { const q = a + (A.hash(i * 11 + j + o.seed) - 0.5) * 0.7, r = (len * j) / 4; ctx.lineTo(o.x + Math.cos(q) * r, y + Math.sin(q) * r * R.S); }
        ctx.stroke();
      }
    }
    ctx.restore();
  };
  X.drawTear = (ctx, t, lw) => {
    const o = X.open; if (!o) return;
    const k = grow(o), P = outline(o, t, k), list = [];
    const rocks = (front) => { for (let i = 0; i < 9; i++) { const a = t * 0.35 + (i / 9) * TAU, f = Math.sin(a) > 0; if (f !== front) continue; const r = 3 + (i % 3) * 0.6, z = 1 + ((i * 0.618) % 1) * 7.5 * k; R.emit(list, chunk[i % 3], M.chain(M.t(o.x + Math.cos(a) * r * k, o.y + Math.sin(a) * r * 0.7 * k, z + Math.sin(t * 1.3 + i) * 0.2), M.rz(a * 2 + i), M.rx(t * 0.5 + i), M.s(k * (0.8 + (i % 3) * 0.32))), { c: i % 3 ? W.pal.rock : W.pal.g1 }); if (i % 3 === 0) R.emit(list, crys, M.chain(M.t(o.x + Math.cos(a + 0.4) * r * 0.8 * k, o.y + Math.sin(a + 0.4) * r * 0.6 * k, z + 0.7), M.rx(a), M.s(k)), { c: A.hex(COL[(i / 3) | 0]), e: 0.45 }); } R.drawList(ctx, list, lw); list.length = 0; };
    rocks(false);
    ctx.save(); ctx.lineJoin = 'round';
    path(ctx, P); ctx.lineWidth = 0.62; ctx.strokeStyle = '#1b0f3a'; ctx.stroke();
    ctx.save(); ctx.clip();
    const y0 = R.by(o.y, 10), y1 = R.by(o.y, 0), g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#1a0f4a'); g.addColorStop(0.5, '#43249a'); g.addColorStop(1, '#0f3a5a'); ctx.fillStyle = g; ctx.fillRect(o.x - 5, y0 - 1, 10, y1 - y0 + 2);
    for (let i = 0; i < 5; i++) { const q = t * 0.7 + i * 1.3; ctx.strokeStyle = i % 2 ? 'rgba(143,232,255,0.55)' : 'rgba(255,158,216,0.5)'; ctx.lineWidth = 0.13; ctx.beginPath(); for (let j = 0; j <= 10; j++) { const u = j / 10; ctx[j ? 'lineTo' : 'moveTo'](o.x + Math.sin(u * 5 + q) * 1.5 * (1 - u * 0.4), y1 + (y0 - y1) * u); } ctx.stroke(); }
    ctx.fillStyle = '#ffffff'; for (let i = 0; i < 20; i++) { const u = (A.hash(i * 3.3) + t * 0.05) % 1; ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); ctx.fillRect(o.x + (A.hash(i * 9.1) - 0.5) * 4.4, y1 + (y0 - y1) * u, 0.1, 0.1); }
    ctx.restore();
    path(ctx, P); ctx.lineWidth = 0.2; ctx.strokeStyle = '#d9c2ff'; ctx.stroke();
    ctx.restore(); rocks(true);
  };
  X.light = () => (X.open ? { x: X.open.x, y: X.open.y, z: 4, r: 14 * grow(X.open), c: '#b58cff', f: 0.95 } : null);

  // ================= GOING IN AND OUT =================
  const cover = (fn) => { veilDir = 1; veil = 0; onDark = fn; };
  X.enter = () => {
    if (!X.open || X.inside || veilDir || cine() || G.talking) return;
    UI.closePanel(); sfx('whoosh', 0.6);
    cover(() => {
      const p = G.player; home = { x: X.open.x, y: X.open.y + 2.4 }; if (!W.free(home.x, home.y, 0.75)) home = { x: X.open.x, y: X.open.y };
      X.open = null; next = EVERY + (Math.random() - 0.5) * 80; X.inside = true;
      p.x = CX; p.y = CY + 5.5; p.vx = p.vy = 0; p.z = 0; p.yaw = Math.PI / 2;
      X.run = { t: -2.9, score: 0, shown: 0, sh: [], arms: [], sweeps: [], fx: [], inv: 0, stun: 0, hold: 0, sT: 0, gT: 5, wT: 8.5, spin: 0.85, a: Math.random() * TAU, combo: 0, cT: 0, shake: 0, hits: 0 };
      document.body.classList.add('in-rift'); G.freshAura(); G.snapCam(); buildHud();
    });
  };
  const leave = () => cover(() => {
    const p = G.player; X.inside = false; X.run = null;
    p.x = home.x; p.y = home.y; p.vx = p.vy = 0; home = null;
    document.body.classList.remove('in-rift'); if (hud) hud.classList.remove('on', 'end'); G.freshAura(); G.snapCam(); G.save();
  });
  // Esc or the Leave button: whatever you have counts
  X.quit = () => { const r = X.run; if (r && !r.res && !veilDir) { if (r.t < 4) { r.res = { none: 1 }; leave(); } else finish(); } };

  function finish() {
    const r = X.run; let m = null; for (const q of X.MEDALS) if (r.score >= q.at) m = q;
    const s = G.state, st = s.rift, gain = m ? m.shards : r.score >= 5 ? 1 : 0;
    st.n++; st.best = Math.max(st.best || 0, r.score); if (m) st[m.id] = (st[m.id] || 0) + 1;
    if (gain) s.mats.riftshard = (s.mats.riftshard || 0) + gain;
    if (m) { G.grant({ coins: m.coins, mats: m.mats }); if (m.next) s.riftNext = m.next; }
    r.res = { m, gain, t: 0 };
    A.emit('did', 'rift', 1); if (r.score) A.emit('did', 'shards', r.score); if (m && m.id !== 'bronze') A.emit('did', 'riftSilver', 1); if (m && m.id === 'gold') A.emit('did', 'riftGold', 1);
    sfx(m ? 'quest' : 'close'); if (m && m.next) sfx('shimmer');
    resultCard(r); G.save();
  }

  // ================= INSIDE =================
  X.collide = (x, y) => {
    let dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy) || 1e-6;
    if (d > RAD - 0.7) { dx *= (RAD - 0.7) / d; dy *= (RAD - 0.7) / d; d = RAD - 0.7; }
    if (d < 1.9) { dx *= 1.9 / d; dy *= 1.9 / d; }
    return [CX + dx, CY + dy];
  };
  X.stunned = () => !!(X.run && (X.run.stun > 0 || X.run.res)) || veilDir === 1;
  const paused = () => document.hidden || cine() || !!UI.panelId;
  const burst = (x, y, c, n, z = 1.3) => { const r = X.run; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = 2 + Math.random() * 4; r.fx.push({ x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 2 + Math.random() * 4, c, t: 0, life: 0.45 + Math.random() * 0.3 }); } };
  const pop = (x, y, s, c) => X.run.fx.push({ txt: s, x, y, z: 5.2, c, t: 0, life: 0.8 });
  function hurt(px, py) {
    const r = X.run, p = G.player; if (r.inv > 0) return;
    r.inv = 1.5; r.stun = 0.45; r.hits++; r.combo = 0; r.shake = 0.35;
    const lost = Math.min(3, r.score); r.score -= lost; if (lost) pop(p.x, p.y, '−' + lost, '#ff8a7a');
    const d = Math.hypot(p.x - px, p.y - py) || 1; p.vx = ((p.x - px) / d) * 9; p.vy = ((p.y - py) / d) * 9;
    burst(p.x, p.y, '#ff8a7a', 9, 2); sfx('zap');
  }
  const spawnShard = (big) => {
    const r = X.run, p = G.player; let a, q, x, y, n = 0;
    do { a = Math.random() * TAU; q = 3.2 + Math.random() * 7; x = CX + Math.cos(a) * q; y = CY + Math.sin(a) * q; } while (++n < 12 && (Math.hypot(x - p.x, y - p.y) < 4 || r.sh.some((s) => Math.hypot(x - s.x, y - s.y) < 2.4)));
    r.sh.push({ a, q, x, y, big, w: (Math.random() < 0.5 ? -1 : 1) * (big ? 0.55 : 0.1 + Math.random() * 0.22), t: 0, life: big ? 5 : 6.2, c: big ? '#ffd35a' : COL[(Math.random() * 3) | 0], s: Math.random() * 9 });
  };
  const inStrip = (s, x, y) => Math.abs(-(x - s.x) * Math.sin(s.a) + (y - s.y) * Math.cos(s.a)) < s.w;

  X.update = (dt) => {
    // the cover while going in and out
    if (veilDir) { veil += veilDir * dt * (veilDir > 0 ? 3.2 : 2.4); if (veil >= 1) { veil = 1; veilDir = -1; const f = onDark; onDark = null; f(); } else if (veil <= 0) { veil = 0; veilDir = 0; } }
    if (!X.inside) {
      const o = X.open;
      if (o) { o.t += dt; if (!veilDir) o.left -= dt; if (o.left <= 0) { X.open = null; next = EVERY + (Math.random() - 0.5) * 80; sfx('close'); } }
      else { next = Math.max(0, next - dt); if (next <= 0 && !document.hidden && !cine() && !G.talking && !UI.panelId && !A.Fishing.hot()) X.spawn(); }
      paintChip(); return;
    }
    if (chip) chip.classList.remove('on');
    const r = X.run, p = G.player; if (!r) return;
    for (let i = r.fx.length - 1; i >= 0; i--) { const f = r.fx[i]; f.t += dt; if (f.t > f.life) { r.fx.splice(i, 1); continue; } if (f.txt) f.z += dt * 2; else { f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vz -= 11 * dt; } }
    r.shake = Math.max(0, r.shake - dt);
    if (r.res) { if (r.res.none) return; r.res.t += dt; if (r.res.t > 3.6 && !veilDir) leave(); return; }
    if (paused()) { r.hold = 0.9; paintHud(); return; }
    if (r.hold > 0) { r.hold -= dt; paintHud(); return; }
    const was = r.t; r.t += dt; r.inv = Math.max(0, r.inv - dt); r.stun = Math.max(0, r.stun - dt); r.cT -= dt;
    for (const c of [-2, -1, 0]) if (was < c && r.t >= c) sfx(c ? 'tick' : 'hit', 5);
    if (r.t < 0) { paintHud(); return; }
    if (r.t >= LEN) { finish(); return; }
    // shards
    r.sT -= dt; r.gT -= dt;
    if (r.sT <= 0) { r.sT = r.t > 20 ? 0.68 : 0.8; if (r.sh.length < 8) spawnShard(false); }
    if (r.gT <= 0) { r.gT = 6; spawnShard(true); sfx('blip', 1300); }
    for (let i = r.sh.length - 1; i >= 0; i--) {
      const s = r.sh[i]; s.t += dt; s.a += s.w * dt; s.x = CX + Math.cos(s.a) * s.q; s.y = CY + Math.sin(s.a) * s.q;
      if (s.t > s.life) { r.sh.splice(i, 1); continue; }
      if (s.t > 0.45 && Math.hypot(p.x - s.x, p.y - s.y) < (s.big ? 2.2 : 1.95)) {
        const v = s.big ? 3 : 1; r.score += v; r.combo = r.cT > 0 ? r.combo + 1 : 0; r.cT = 2.2;
        burst(s.x, s.y, s.c, s.big ? 12 : 6); pop(s.x, s.y, '+' + v, s.c); sfx('shard', r.combo); r.sh.splice(i, 1);
      }
    }
    // arms: short ones near the middle, long ones outside, so there is always a way round
    if (!r.arms.length && r.t > 2) { r.arms.push({ o: 0, r0: 2, r1: 7, k: 0 }, { o: Math.PI, r0: 6.2, r1: RAD, k: 0 }); sfx('whoosh', 0.7); }
    if (r.arms.length === 2 && r.t > 21) { r.arms.push({ o: Math.PI * 0.5, r0: 6.8, r1: RAD, k: 0 }); sfx('whoosh', 0.7); }
    const want = r.t < 13.5 ? 0.85 : r.t < 28 ? -1.02 : 1.25; r.spin += A.clamp(want - r.spin, -dt * 1.5, dt * 1.5); r.a += r.spin * dt;
    const dx = p.x - CX, dy = p.y - CY;
    for (const m of r.arms) { m.k = Math.min(1, m.k + dt * 0.9); const a = r.a + m.o, al = dx * Math.cos(a) + dy * Math.sin(a), cr = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)); if (m.k > 0.9 && al > m.r0 - 0.2 && al < m.r1 && cr < 0.68) hurt(CX + Math.cos(a) * al + Math.sin(a) * Math.sign(r.spin) * -0.4, CY + Math.sin(a) * al - Math.cos(a) * Math.sign(r.spin) * -0.4); }
    // crystal rows: a marked strip, then they burst out of it
    r.wT -= dt;
    if (r.wT <= 0 && r.t < LEN - 2.4) { r.wT = r.t > 24 ? 3.5 : 4.4; const a = Math.random() * Math.PI, n = r.t > 24 ? 2 : 1; for (let i = 0; i < n; i++) r.sweeps.push({ x: p.x, y: p.y, a: a + i * 1.35, w: 1.15, t: -1.15 - i * 0.35, s: Math.random() * 9 }); sfx('blip', 420); }
    for (let i = r.sweeps.length - 1; i >= 0; i--) { const s = r.sweeps[i], b = s.t; s.t += dt; if (b < 0 && s.t >= 0) sfx('spike'); if (s.t > 0.02 && s.t < 0.42 && inStrip(s, p.x, p.y)) hurt(p.x - Math.sin(s.a) * 0.01, p.y + Math.cos(s.a) * 0.01); if (s.t > 0.85) r.sweeps.splice(i, 1); }
    paintHud();
  };

  // ---------- drawing the inside ----------
  const fit = () => Math.min(R.W / 25, (R.H - 54) / 22.8);
  X.zoom = () => Math.max(fit(), Math.min(19, fit() * 1.4));
  X.cam = () => { const p = G.player, r = X.run, s = r && r.shake > 0 && G.state.settings.shake ? r.shake : 0; const z = X.zoom(), fx = 0.1 + Math.max(0, 12.5 - R.W / 2 / z) / RAD, fy = 0.08 + Math.max(0, 11.4 - (R.H - 54) / 2 / z) / (RAD * R.S); return [CX + (p.x - CX) * fx + (Math.random() - 0.5) * s, CY + (p.y - CY) * fy - (0.9 + 27 / z) / R.S + (Math.random() - 0.5) * s]; };
  let sky = null, disc = null;
  A.onWipe(() => { sky = disc = null; });
  X.drawBack = (ctx, w, h, t) => {
    if (!sky || sky.w !== w || sky.h !== h) {
      sky = document.createElement('canvas'); sky.w = w; sky.h = h; sky.width = Math.ceil(w); sky.height = Math.ceil(h);
      const c = sky.getContext('2d'), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d0828'); g.addColorStop(0.45, '#2b1762'); g.addColorStop(0.75, '#1a2f6b'); g.addColorStop(1, '#0a1230'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      // torn sky: long broken bands
      for (let i = 0; i < 9; i++) { const y = h * (0.06 + i * 0.115), a = (A.hash(i * 3.1) - 0.5) * 0.3; c.save(); c.translate(w / 2, y); c.rotate(a - 0.18); c.fillStyle = ['rgba(143,232,255,0.07)', 'rgba(201,162,255,0.09)', 'rgba(255,158,216,0.06)'][i % 3]; c.beginPath(); c.moveTo(-w, 0); for (let j = 0; j <= 12; j++) c.lineTo(-w + (j / 12) * w * 2, -(10 + A.hash(i * 7 + j) * h * 0.06)); for (let j = 12; j >= 0; j--) c.lineTo(-w + (j / 12) * w * 2, 6 + A.hash(i * 5 + j * 3) * h * 0.05); c.fill(); c.restore(); }
      for (let i = 0; i < 150; i++) { c.fillStyle = i % 9 ? 'rgba(255,255,255,' + (0.25 + A.hash(i) * 0.6).toFixed(2) + ')' : COL[i % 3]; const q = i % 11 ? 1.2 : 2.2; c.fillRect(A.hash(i * 3.7) * w, A.hash(i * 8.3) * h, q, q); }
      // pieces of other places, a long way off
      const list = [], s = Math.max(w, h) / 46; for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU + 0.2, x = Math.cos(a) * 21 * Math.min(1, w / h), y = Math.sin(a) * 15, k = 0.7 + A.hash(i * 2.9) * 1.1, mm = M.chain(M.t(x, y, 0), M.rz(i), M.rx(A.hash(i) * 0.8), M.s(k)); R.emit(list, G3.frustum(6, 0.8, 1.7, 1.6, i), mm, { c: A.hex('#2f2a63') }); R.emit(list, G3.frustum(6, 1.7, 1.7, 0.3, i), M.mul(mm, M.t(0, 0, 0.95)), { c: A.hex(i % 3 ? '#4a4390' : '#3f6a7a') }); if (i % 4 === 0) R.emit(list, G3.prism(6, 0.3, 2.4), M.mul(mm, M.t(0.3, 0, 2.2)), { c: A.hex('#6a62b0') }); }
      c.save(); c.translate(w / 2, h / 2); c.scale(s, s); c.globalAlpha = 0.75; c.lineWidth = 0.05; R.drawList(c, list, 0.05); c.restore();
    }
    ctx.drawImage(sky, 0, 0, w, h);
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(1, R.S); const q = X.zoom();
    for (let i = 0; i < 4; i++) { ctx.strokeStyle = ['rgba(143,232,255,0.22)', 'rgba(201,162,255,0.26)', 'rgba(255,158,216,0.18)', 'rgba(143,232,255,0.14)'][i]; ctx.lineWidth = 1.5 + i * 0.8; const a = t * (0.16 - i * 0.07) + i * 1.7; ctx.beginPath(); ctx.arc(0, 0, q * (14 + i * 2.1), a, a + 1.5 + i * 0.3); ctx.stroke(); }
    ctx.restore();
  };
  // the disc: three rings of worn slabs set round a crystal, broken off at the rim. Drawn once per size.
  function buildDisc(px) {
    const c0 = document.createElement('canvas'), hw = 14, y0 = -11.5, hh = 24, list = [], st = (c, e, bias) => ({ c: A.hex(c), e: e || 0, bias: bias || 0 });
    c0.px = px; c0.width = Math.ceil(hw * 2 * px); c0.height = Math.ceil(hh * px); c0.box = [-hw, y0, hw * 2, hh];
    const rnd = A.seeded(77), e = (m, mm, s) => R.emit(list, m, mm, s);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = 6.5 + rnd() * 2.6; e(G3.frustum(5, 0.5, 2.3 + rnd(), 4 + rnd() * 4.5, rnd()), M.t(Math.cos(a) * r, Math.sin(a) * r, -3.4 - rnd()), st(i % 2 ? '#2b2558' : '#352e6a', 0, -14)); }
    e(G3.frustum(16, 9.8, 11.9, 1.9, 0), M.t(0, 0, -1.3), st('#3a3474', 0, -9));
    const slab = (r0, r1, n, off, cols, gone) => { for (let i = 0; i < n; i++) { const a = off + ((i + 0.5) / n) * TAU, r = (r0 + r1) / 2, wd = (TAU * r) / n - 0.16, lost = gone && rnd() < gone; if (lost) continue; e(G3.box(r1 - r0 - 0.16, wd, 0.5), M.chain(M.t(Math.cos(a) * r, Math.sin(a) * r, -0.27 + (rnd() - 0.5) * 0.08), M.rz(a), M.rx((rnd() - 0.5) * 0.03)), st(cols[(rnd() * cols.length) | 0], 0, 0)); } };
    slab(9.3, 11.9, 26, 0, ['#6c66a8', '#625c9c', '#7871b4'], 0.1); slab(6.6, 9.3, 20, 0.1, ['#7f79bc', '#746eb0', '#8983c6'], 0); slab(3.9, 6.6, 14, 0, ['#6c66a8', '#7871b4', '#625c9c'], 0); slab(1.4, 3.9, 8, 0.2, ['#8983c6', '#7f79bc'], 0);
    const c = c0.getContext('2d'); c.setTransform(px, 0, 0, px, hw * px, -y0 * px); c.lineJoin = 'round'; c.lineWidth = 1 / px * 1.2; R.drawList(c, list, 1.2 / px);
    // inlaid light: a thin ring and eight marks
    c.lineWidth = 0.13; c.strokeStyle = '#8fe8ff'; for (const r of [6.6, 9.3]) { c.beginPath(); c.ellipse(0, 0, r, r * R.S, 0, 0, TAU); c.stroke(); }
    c.fillStyle = '#d9c2ff'; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, p = [[8.6, 0], [7.9, 0.09], [7.2, 0], [7.9, -0.09]].map(([r, o]) => [Math.cos(a + o) * r, Math.sin(a + o) * r * R.S]); path(c, p); c.fill(); }
    // chips and cracks
    c.strokeStyle = 'rgba(24,18,60,0.55)'; c.lineWidth = 0.09; for (let i = 0; i < 12; i++) { let a = rnd() * TAU, r = 3 + rnd() * 7; c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r * R.S); for (let j = 0; j < 3; j++) { a += (rnd() - 0.5) * 0.24; r += 0.7; c.lineTo(Math.cos(a) * r, Math.sin(a) * r * R.S); } c.stroke(); }
    return c0;
  }
  const seg = G3.box(1.28, 0.36, 0.36), knob = G3.crystal(5, 0.42, 0.5, 0.5), shardM = G3.crystal(5, 0.55, 0.92, 0.72), bigM = G3.crystal(6, 0.82, 1.35, 1.05), heart = G3.crystal(6, 0.95, 1.9, 1.2), spike = G3.shard(5, 0.42, 2.7, 1.2), ped = G3.frustum(8, 1.7, 1.25, 0.7), ped2 = G3.frustum(8, 1.1, 0.8, 0.5);
  function strips(ctx, t) {
    const r = X.run;
    // marked strips
    for (const s of r.sweeps) {
      if (s.t > 0.4 || s.t < -1.2) continue;
      const k = A.clamp((s.t + 1.15) / 1.15, 0, 1), c = Math.cos(s.a), q = Math.sin(s.a), al = -((s.x - CX) * c + (s.y - CY) * q), off = -(s.x - CX) * q + (s.y - CY) * c, half = Math.sqrt(Math.max(0, RAD * RAD - off * off)), P = (u, v) => [s.x + c * u - q * v, (s.y + q * u + c * v) * R.S];
      path(ctx, [P(al - half, -s.w), P(al + half, -s.w), P(al + half, s.w), P(al - half, s.w)]); ctx.fillStyle = 'rgba(255,110,120,' + (s.t > 0 ? 0.5 : 0.16 + 0.16 * k + 0.08 * Math.sin(t * 20)).toFixed(3) + ')'; ctx.fill(); ctx.lineWidth = 0.12; ctx.strokeStyle = '#ff8a94'; ctx.stroke();
      if (s.t < 0) { path(ctx, [P(al - half, -s.w * k), P(al + half, -s.w * k), P(al + half, s.w * k), P(al - half, s.w * k)]); ctx.fillStyle = 'rgba(255,110,120,0.24)'; ctx.fill(); }
    }
  }
  function rings(ctx, over) {
    const r = X.run;
    for (const s of r.sh) { const k = Math.min(1, s.t * 2.4), q = (s.big ? 1.25 : 0.9) * k; if (!over) ctx.fillStyle = 'rgba(12,8,36,' + (0.45 * k).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(s.x, s.y * R.S, q, q * R.S, 0, 0, TAU); if (!over) ctx.fill(); else { ctx.lineWidth = 0.34; ctx.strokeStyle = '#120a30'; ctx.stroke(); } ctx.lineWidth = over ? 0.16 : 0.12; ctx.strokeStyle = s.c; ctx.stroke(); }
  }
  X.drawFloor = (ctx, t, lw) => {
    const px = R.cam.zoom * R.dpr; if (!disc || Math.abs(disc.px - px) > 0.01) disc = buildDisc(px);
    const [bx, by, bw, bh] = disc.box; ctx.drawImage(disc, CX + bx, CY * R.S + by, bw, bh);
    const r = X.run; if (!r) return;
    void lw;
    strips(ctx, t);
    // light the arms throw on the floor
    for (const m of r.arms) { const a = r.a + m.o, c = Math.cos(a), q = Math.sin(a), r1 = A.lerp(m.r0, m.r1, m.k); for (const [w, al] of [[0.95, 0.16], [0.5, 0.26]]) { path(ctx, [[CX + c * m.r0 + q * w, (CY + q * m.r0 - c * w) * R.S], [CX + c * r1 + q * w, (CY + q * r1 - c * w) * R.S], [CX + c * r1 - q * w, (CY + q * r1 + c * w) * R.S], [CX + c * m.r0 - q * w, (CY + q * m.r0 + c * w) * R.S]]); ctx.fillStyle = 'rgba(255,120,200,' + al + ')'; ctx.fill(); } }
    rings(ctx, false);
  };
  // everything standing on the disc, to be sorted with the player
  X.things = (out, ctx, t, lw, near) => {
    const r = X.run; if (!r) return;
    const draw = (key, fn) => out.push({ key, draw: () => { const l = []; fn(l); R.drawList(ctx, l, lw); } });
    if (!near) draw(CY + 0.9, (l) => { R.emit(l, ped, M.t(CX, CY, 0.35), { c: A.hex('#4a4390'), bias: -2 }); R.emit(l, ped2, M.t(CX, CY, 0.9), { c: A.hex('#8983c6'), bias: -1 }); R.emit(l, heart, M.chain(M.t(CX, CY, 2.9 + Math.sin(t * 1.6) * 0.15), M.rz(r.a * 1.5)), { c: A.hex('#ff9ed8'), e: 0.45 }); });
    for (const m of r.arms) {
      const a = r.a + m.o, n = Math.max(1, Math.round(((m.r1 - m.r0) * m.k) / 1.25)), c = Math.cos(a), q = Math.sin(a);
      for (let i = 0; i < n; i++) { const d = m.r0 + 0.65 + i * 1.25, x = CX + c * d, y = CY + q * d; if (near && !near(x, y)) continue; draw(y, (l) => { R.emit(l, seg, M.chain(M.t(x, y, 1.05), M.rz(a), M.rx(t * 6)), { c: A.hex(i % 2 ? '#ff7ac4' : '#ffa6dc'), e: 0.65 }); if (i === 0 || i === n - 1) R.emit(l, knob, M.chain(M.t(CX + c * (i ? d + 0.7 : d - 0.7), CY + q * (i ? d + 0.7 : d - 0.7), 1.05), M.rz(t * 3)), { c: A.hex('#ffe0f4'), e: 0.5, bias: 0.3 }); }); }
    }
    for (const s of r.sweeps) if (s.t > 0) {
      const k = A.ease.outCubic(Math.min(1, s.t / 0.14)) * (s.t > 0.5 ? 1 - (s.t - 0.5) / 0.35 : 1), c = Math.cos(s.a), q = Math.sin(s.a);
      for (let i = -16; i <= 16; i++) { const o = (A.hash(i * 3.3 + s.s) - 0.5) * 1.5, x = s.x + c * i * 1.15 - q * o, y = s.y + q * i * 1.15 + c * o; if (Math.hypot(x - CX, y - CY) > RAD - 0.4 || (near && !near(x, y))) continue; draw(y, (l) => R.emit(l, spike, M.chain(M.t(x, y, -0.1), M.rz(i), M.rx((A.hash(i + s.s) - 0.5) * 0.7), M.s(k * (0.75 + A.hash(i * 7 + s.s) * 0.5))), { c: A.hex(i % 3 ? '#ff7f92' : '#ffc0c8'), e: 0.4 })); }
    }
    for (const s of r.sh) {
      if (s.life - s.t < 1.4 && Math.floor(s.t * 9) % 2) continue;
      const u = A.ease.outCubic(Math.min(1, s.t / 0.5)), z = 1.5 + (1 - u) * 9 + Math.sin(t * 3 + s.s) * 0.18;
      draw(s.y, (l) => R.emit(l, s.big ? bigM : shardM, M.chain(M.t(s.x + (1 - u) * 5 * Math.cos(s.a), s.y + (1 - u) * 5 * Math.sin(s.a), z), M.rz(t * 2.4 + s.s), M.rx(0.25)), { c: A.hex(s.c), e: 0.5 }));
      if (!near && (u < 1 || s.big)) out.push({ key: s.y - 0.02, draw: () => { ctx.save(); ctx.strokeStyle = s.c; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const b = s.a - s.w * (0.35 + i * 0.12) * (s.big ? 1 : 0); ctx.globalAlpha = 0.5 - i * 0.14; ctx.lineWidth = 0.22 - i * 0.05; ctx.beginPath(); const x0 = s.x + (1 - u) * 5 * Math.cos(s.a), y0 = s.y + (1 - u) * 5 * Math.sin(s.a); ctx.moveTo(x0, R.by(y0, z - 0.2 + i * 0.2)); if (u < 1) ctx.lineTo(x0 + Math.cos(s.a) * 1.8, R.by(y0 + Math.sin(s.a) * 1.8, z + 2.4)); else ctx.quadraticCurveTo(CX + Math.cos((s.a + b) / 2) * s.q * 1.01, R.by(CY + Math.sin((s.a + b) / 2) * s.q * 1.01, z - 0.2 + i * 0.2), CX + Math.cos(b) * s.q, R.by(CY + Math.sin(b) * s.q, z - 0.2 + i * 0.2)); ctx.stroke(); } ctx.restore(); } });
    }
  };
  X.drawFx = (ctx) => {
    const r = X.run; if (!r) return;
    ctx.save(); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    for (const f of r.fx) { const k = 1 - f.t / f.life; ctx.globalAlpha = Math.min(1, k * 2); const y = R.by(f.y, f.z); if (f.txt) { ctx.font = '700 1.7px "Chakra Petch", sans-serif'; ctx.lineWidth = 0.3; ctx.strokeStyle = 'rgba(14,8,40,0.9)'; ctx.strokeText(f.txt, f.x, y); ctx.fillStyle = f.c; ctx.fillText(f.txt, f.x, y); } else { ctx.fillStyle = f.c; const q = 0.13 + 0.16 * k; ctx.beginPath(); ctx.moveTo(f.x, y - q * 1.5); ctx.lineTo(f.x + q, y); ctx.lineTo(f.x, y + q * 1.5); ctx.lineTo(f.x - q, y); ctx.fill(); } }
    ctx.restore();
  };
  // shards, beams and crystal rows near you once more on top, so no aura can hide them: the bigger auras get
  // (they grow with rarity) the more solid, with a dark edge to stand out from the light
  X.drawOver = (ctx, t, lw) => {
    const r = X.run, p = G.player, T = G.aura.tier; if (!r || r.res || T < 2) return;
    const out = [], big = T >= 4; X.things(out, ctx, t, big ? lw * 1.4 : lw, (x, y) => Math.abs(x - p.x) < 12 && Math.abs(y - p.y) < 12);
    ctx.save(); ctx.globalAlpha = big ? 0.5 : 0.35; strips(ctx, t); if (big) { ctx.globalAlpha = 0.9; rings(ctx, true); }
    ctx.globalAlpha = big ? 0.94 : 0.6; for (const d of out) d.draw(); ctx.restore();
  };
  X.blink = () => !!(X.run && X.run.inv > 0 && !X.run.res && Math.floor(X.run.inv * 12) % 2);
  // the cover: slabs of dark closing like a crack healing
  X.drawVeil = (ctx, w, h) => {
    if (veil <= 0) return;
    const k = veil * veil * (3 - 2 * veil), n = 9; ctx.fillStyle = '#120a30';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s < 0 ? -2 : w + 2, -2); for (let i = 0; i <= n; i++) { const e = (A.hash(i * 5.7) - 0.5) * w * 0.12 * (1 - k) + (i % 2 ? 1 : -1) * w * 0.02; ctx.lineTo(s < 0 ? k * (w / 2 + 4) + e * k : w - k * (w / 2 + 4) + e * k, (i / n) * (h + 4) - 2); } ctx.lineTo(s < 0 ? -2 : w + 2, h + 2); ctx.closePath(); ctx.fill(); }
    if (k > 0.97) ctx.fillRect(0, 0, w, h);
  };

  // ---------- on-screen parts ----------
  function buildHud() {
    if (!hud) { hud = document.createElement('div'); hud.id = 'rift-hud'; document.getElementById('hud').appendChild(hud); }
    const top = X.MEDALS[2].at * 1.12;
    hud.className = 'on';
    hud.innerHTML = '<div class="rh-row"><b class="rh-t">40</b><div class="rh-bar"><i></i>' + X.MEDALS.map((m) => '<span style="left:' + ((m.at / top) * 100).toFixed(1) + '%;--mc:' + m.col + '"></span>').join('') + '</div><b class="rh-s">0</b><button class="rh-x" title="Leave (Esc)" aria-label="Leave">' + UI.svg('close') + '</button></div><div class="rh-msg"></div>';
    hud.querySelector('.rh-x').addEventListener('click', () => X.quit());
    hud._e = { t: hud.querySelector('.rh-t'), s: hud.querySelector('.rh-s'), b: hud.querySelector('.rh-bar i'), m: hud.querySelector('.rh-msg'), d: [...hud.querySelectorAll('.rh-bar span')] };
    hud._k = ''; paintHud();
  }
  function paintHud() {
    const r = X.run; if (!hud || !r || r.res) return;
    const e = hud._e, t = Math.ceil(LEN - Math.max(0, r.t)), msg = r.t < 0 ? (r.t < -2.05 || r.hold > 0 ? '<b>Catch the shards</b><span>Stay out of the beams</span>' : '<b class="n">' + Math.ceil(-r.t) + '</b>') : r.t < 0.7 ? '<b class="n">Go</b>' : r.hold > 0 ? '<b>Ready</b>' : '', key = t + '|' + r.score + '|' + msg;
    if (hud._k === key) return; hud._k = key;
    e.t.textContent = t; e.t.classList.toggle('low', t <= 10); e.s.textContent = r.score; e.b.style.width = Math.min(100, (r.score / (X.MEDALS[2].at * 1.12)) * 100) + '%'; e.d.forEach((d, i) => d.classList.toggle('on', r.score >= X.MEDALS[i].at));
    if (e.m._h !== msg) { e.m._h = msg; e.m.innerHTML = msg; }
  }
  function resultCard(r) {
    const m = r.res.m, ic = (id) => A.Icons.html('mat', id, 26), row = [];
    if (r.res.gain) row.push(ic('riftshard') + 'Rift Shard ×' + r.res.gain);
    if (m) { row.push(UI.svg('coin') + A.fmt(m.coins)); for (const k in m.mats) row.push(ic(k) + A.MAT[k].n + ' ×' + m.mats[k]); }
    const nx = X.MEDALS.find((q) => r.score < q.at);
    hud.classList.add('end'); hud.style.setProperty('--mc', m ? m.col : '#a99fd0');
    hud._e.m._h = null;
    hud._e.m.innerHTML = '<div class="rh-card">' + (m ? '<i class="rh-medal"></i>' : '') + '<b>' + (m ? m.n : 'No medal') + '</b><span>' + r.score + ' points' + (nx ? ' · ' + nx.n.toLowerCase() + ' at ' + nx.at : '') + '</span><div class="rh-rw">' + row.map((x) => '<em>' + x + '</em>').join('') + '</div>' + (m && m.next ? '<div class="rh-next">' + UI.svg('fate') + 'Next roll ×' + m.next + ' luck</div>' : '') + '</div>';
  }
  // which way to run: a small marker at the edge of the screen, or over the rift once you can see it
  function paintChip() {
    const o = X.open;
    if (!o || veilDir || (G.near && G.near.d.id === 'rift') || G.talking || UI.panelId || cine() || G.replaying) { if (chip) chip.classList.remove('on'); return; }
    if (!chip) { chip = document.createElement('div'); chip.id = 'rift-chip'; chip.innerHTML = '<i></i>' + ICON + '<b></b>'; document.getElementById('hud').appendChild(chip); }
    const [bx, by] = R.toScreen(o.x, o.y, 0), [sx, sy] = R.toScreen(o.x, o.y, 11.4), sm = document.body.classList.contains('mobile'), L = sm ? 56 : 96, Rr = R.W - (sm ? 56 : 90), T = sm ? 108 : 150, Bt = R.H - (sm ? 34 : 235), inV = sx > L && sx < Rr && sy > T && sy < Bt;
    const base = !inV && bx > L && bx < Rr && by > T && by < Bt - 30; // only its foot is on screen: the time goes underneath
    let x = sx, y = base ? by + 26 : sy, a = base ? -Math.PI / 2 : Math.PI / 2;
    if (!inV && !base) { const [px, py] = R.toScreen(G.player.x, G.player.y, 2), dx = sx - px, dy = R.toScreen(o.x, o.y, 2)[1] - py; let k = 1; if (dx) k = Math.min(k, dx > 0 ? (Rr - px) / dx : (L - px) / dx); if (dy) k = Math.min(k, dy > 0 ? (Bt - py) / dy : (T - py) / dy); x = px + dx * k; y = py + dy * k; a = Math.atan2(dy, dx); }
    if (sm && x > R.W - 280 && y > R.H - 190) y = R.H - 190; // clear of the buttons under the right thumb
    chip.classList.add('on'); chip.classList.toggle('low', o.left < 20);
    chip.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(-50%,-50%)';
    chip.firstChild.style.transform = 'rotate(' + a.toFixed(2) + 'rad)';
    const s = A.fmtTime(o.left); if (chip._s !== s) { chip._s = s; chip.lastChild.textContent = s; }
  }
  X.debug = { open: (x, y) => { X.spawn(); if (x !== undefined) { X.open.x = x; X.open.y = y; } }, soon: (s) => { next = s; } };
})();
