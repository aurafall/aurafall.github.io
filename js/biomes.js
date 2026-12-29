'use strict';
/* Aurafall — biomes: day/night cycle, weather events, palettes, lighting and screen-space weather. */
(function () {
  const A = window.A, R = A.R;
  const B = (A.Biomes = {});
  const P = (o) => { const r = {}; for (const k in o) r[k] = A.hex(o[k]); return r; };
  const DAYPAL = P({ ground: '#6aa84f', g1: '#77b759', g2: '#5c9845', g3: '#86c264', dirt: '#a08058', leaf: '#4e9a3c', leaf2: '#69b24b', stone: '#b9b5ab', path: '#d2ccbb', water: '#4aa3d8', rock: '#8f8c86', flower: '#ffffff',
    pine: '#2f7550', pine2: '#3f8f60', blossom: '#e07fa8', blossom2: '#f5a9c6', gold: '#cf8f2e', gold2: '#e8b445', lav: '#7a68c4', lav2: '#a08ee6', wheat: '#dcb44c', sandy: '#d8bf8c', moss: '#4f8e4c', glade: '#4a8c80' });
  // [the slot it follows]: under each weather these lean towards that weather's own version of it
  const FOLLOW = { pine: 'leaf', pine2: 'leaf2', blossom: 'leaf', blossom2: 'leaf2', gold: 'leaf', gold2: 'leaf2', lav: 'leaf', lav2: 'leaf2', wheat: 'g3', sandy: 'dirt', moss: 'g2', glade: 'ground' };
  const pal = (o) => Object.assign({}, DAYPAL, P(o));

  B.defs = {
    day: { name: 'Clear Day', sub: 'The default sky', kind: 'base', luck: 1, pal: DAYPAL, col: '#ffd66b' },
    night: { name: 'Night', sub: 'Stars wake, lanterns burn', kind: 'base', luck: 1.1, pal: DAYPAL, col: '#8fa8ff' },
    windy: { name: 'Gale', sub: 'Leaves on the wind', kind: 'weather', luck: 1.25, chance: 5, dur: 120, col: '#c8f0a8',
      pal: pal({ ground: '#86a64c', g1: '#95b456', g2: '#759641', g3: '#a6bd5f', leaf: '#cf8a2f', leaf2: '#e3a83c', dirt: '#a88459' }) },
    rain: { name: 'Rainfall', sub: 'Grey skies, wet stone', kind: 'weather', luck: 1.35, chance: 6, dur: 150, col: '#7fb6ff',
      pal: pal({ ground: '#4d8a46', g1: '#589650', g2: '#43793c', g3: '#62a058', dirt: '#6e5a43', leaf: '#3c7d34', leaf2: '#4c9142', stone: '#8f8e8a', path: '#a29e92', water: '#3a7fae', rock: '#6f6d6a' }) },
    snow: { name: 'Snowfall', sub: 'The world goes quiet', kind: 'weather', luck: 1.5, chance: 9, dur: 140, col: '#e6f4ff',
      pal: pal({ ground: '#e2ebf3', g1: '#eef4fa', g2: '#d3dfea', g3: '#f8fbfd', dirt: '#c6d1db', leaf: '#4d7d5c', leaf2: '#6b9a78', stone: '#c7ccd4', path: '#dce3ea', water: '#9fd0ec', rock: '#a6acb6' }), snow: 1 },
    sand: { name: 'Sandstorm', sub: 'Dunes swallow the road', kind: 'weather', luck: 1.5, chance: 10, dur: 120, col: '#ffc777',
      pal: pal({ ground: '#d6a65c', g1: '#e1b26a', g2: '#c79550', g3: '#ecc07c', dirt: '#b8834a', leaf: '#9a9545', leaf2: '#b3a44f', stone: '#d6bf98', path: '#e8d2a8', water: '#4aa0b8', rock: '#b48a5c' }) },
    starfall: { name: 'Starfall', sub: 'The sky lets go of its stars', kind: 'weather', night: true, luck: 2, chance: 7, dur: 120, col: '#fff1a8',
      pal: pal({ ground: '#4d7d6c', g1: '#578a75', g2: '#43705f', g3: '#629580', leaf: '#3c6e5a', leaf2: '#4a8a6e', water: '#3a6fb0' }) },
    aurora: { name: 'Aurora', sub: 'Green fire across the north', kind: 'weather', night: true, luck: 2, chance: 10, dur: 120, col: '#7dffcf',
      pal: pal({ ground: '#4a7d72', g1: '#548a7e', g2: '#3f6e64', g3: '#5e968a', leaf: '#3a7a66', leaf2: '#4a9a80', water: '#3a9a9a' }) },
    crimson: { name: 'Crimson Moon', sub: 'Something is watching', kind: 'weather', night: true, luck: 3, chance: 30, dur: 100, col: '#ff4d5e',
      pal: pal({ ground: '#5a2c30', g1: '#663231', g2: '#4c2428', g3: '#733a3a', dirt: '#4a2a22', leaf: '#6a1f2a', leaf2: '#8a2a35', stone: '#7a6262', path: '#8a706c', water: '#7a1020', rock: '#5a4646' }) },
    dream: { name: 'Dreamscape', sub: 'Soft edges, sweet air', kind: 'weather', luck: 3, chance: 90, dur: 90, col: '#ffb8e6', rare: true,
      pal: pal({ ground: '#efb7d6', g1: '#f6c8e1', g2: '#e6a5ca', g3: '#c9b8f5', dirt: '#d9a3c8', leaf: '#a98bf0', leaf2: '#8fd0f5', stone: '#efe5f7', path: '#fff0fa', water: '#9ad8ff', rock: '#d6c4ee' }) },
    hollow: { name: 'The Hollow', sub: 'Light forgets this place', kind: 'weather', luck: 4, chance: 160, dur: 100, col: '#a37bff', rare: true,
      pal: pal({ ground: '#2a2438', g1: '#322a44', g2: '#231e30', g3: '#3a3050', dirt: '#2a2030', leaf: '#3c2a5a', leaf2: '#503a78', stone: '#4a4458', path: '#5a5070', water: '#1a1030', rock: '#3a3448' }) },
    fracture: { name: 'Fracture', sub: 'R̷eality failed to load', kind: 'weather', luck: 8, chance: 900, dur: 60, col: '#19e3a0', rare: true,
      pal: pal({ ground: '#2b2f36', g1: '#33383f', g2: '#24282e', g3: '#3d434b', dirt: '#2a2e34', leaf: '#19c890', leaf2: '#e83d84', stone: '#555b66', path: '#6a717c', water: '#0affea', rock: '#444a54' }) },
    cosmic: { name: 'Cosmos', sub: 'The ground gives way to stars', kind: 'weather', luck: 15, chance: 3000, dur: 75, col: '#b48cff', rare: true,
      pal: pal({ ground: '#0b0b1e', g1: '#17173c', g2: '#10102c', g3: '#24205c', dirt: '#1a1640', leaf: '#5a3ad0', leaf2: '#2fb8ff', stone: '#3a3a6a', path: '#4a4a8a', water: '#05051a', rock: '#2a2a50' }) },
  };
  const LEAN = { windy: 0.3, rain: 0.3, snow: 0.5, sand: 0.5, starfall: 0.45, aurora: 0.45, crimson: 0.72, dream: 0.5, hollow: 0.8, fracture: 0.7, cosmic: 0.75 };
  for (const id in LEAN) {
    const p = B.defs[id].pal;
    for (const s in FOLLOW) p[s] = A.mix(DAYPAL[s], p[FOLLOW[s]], LEAN[id] * (id !== 'snow' ? 1 : s[0] === 'b' ? 0.3 : FOLLOW[s][0] !== 'l' ? 1.8 : 1));
  }
  B.WEATHER = ['cosmic', 'fracture', 'hollow', 'dream', 'crimson', 'aurora', 'starfall', 'sand', 'snow', 'rain', 'windy'];
  const CYCLE = 540; // seconds per day
  B.CYCLE = CYCLE;

  B.st = { time: CYCLE * 0.06, weather: null, wLeft: 0, wDur: 0, check: 20, w: {}, night: 0 };
  B.WEATHER.forEach((k) => (B.st.w[k] = 0));

  B.phase = () => (B.st.time % CYCLE) / CYCLE;
  B.nightAmt = () => {
    const p = B.phase();
    if (p < 0.6) return 0;
    if (p < 0.66) return A.smooth((p - 0.6) / 0.06);
    if (p < 0.94) return 1;
    return 1 - A.smooth((p - 0.94) / 0.06);
  };
  B.isNight = () => B.st.night > 0.5;
  B.active = () => B.st.weather || (B.isNight() ? 'night' : 'day');
  B.has = (id) => {
    if (id === 'night') return B.isNight();
    if (id === 'day') return !B.isNight();
    return B.st.weather === id;
  };
  B.luck = () => {
    let l = B.isNight() ? B.defs.night.luck : 1;
    if (B.st.weather) l *= B.defs[B.st.weather].luck;
    return l;
  };
  B.timeToNight = () => {
    const p = B.phase();
    return p < 0.63 ? (0.63 - p) * CYCLE : (1.63 - p) * CYCLE;
  };
  B.timeToDay = () => {
    const p = B.phase();
    return p < 0.97 ? (0.97 - p) * CYCLE : (1.97 - p) * CYCLE;
  };

  B.start = (id, silent) => {
    const d = B.defs[id];
    if (!d) return;
    B.st.weather = id;
    B.st.wDur = B.st.wLeft = d.dur;
    if (!silent) A.emit('biome', id);
  };
  B.end = () => {
    const id = B.st.weather;
    B.st.weather = null;
    B.st.check = 18;
    A.emit('biomeEnd', id);
  };

  B.update = (dt) => {
    const st = B.st;
    st.time += dt;
    st.night = B.nightAmt();
    if (st.weather) {
      st.wLeft -= dt;
      const d = B.defs[st.weather];
      if (st.wLeft <= 0 || (d.night && st.night < 0.3)) B.end();
    } else {
      st.check -= dt;
      if (st.check <= 0) {
        st.check = 25;
        for (const id of B.WEATHER) {
          const d = B.defs[id];
          if (d.night && st.night < 0.8) continue;
          if (Math.random() < 1 / B.odds(id)) { B.start(id); break; }
        }
      }
    }
    for (const k of B.WEATHER) {
      const target = st.weather === k ? 1 : 0;
      st.w[k] += (target - st.w[k]) * Math.min(1, dt * 0.55);
      if (Math.abs(st.w[k] - target) < 0.002) st.w[k] = target;
    }
    B.computePalette();
  };

  const NIGHT_TINT = A.hex('#1d2a55');
  let lastPalSig = '';
  B.palKey = 0;
  // B.palQ > 0 (slow devices): weather and night blend into the ground colours in that many steps
  // instead of a new palette every frame, so the ground and building caches stay usable while
  // weather fades or the sun sets (a changing palette means drawing the whole world from scratch)
  B.palQ = 0;
  const pq = (v) => (B.palQ > 0 && v > 0 && v < 1 ? Math.max(1, Math.round(v * B.palQ)) / B.palQ : v);
  B.computePalette = () => {
    const st = B.st;
    let p = Object.assign({}, DAYPAL);
    let snow = 0;
    for (const k of B.WEATHER) {
      const w = pq(st.w[k]);
      if (w <= 0) continue;
      const wp = B.defs[k].pal;
      for (const s in p) p[s] = A.mix(p[s], wp[s], w);
      if (B.defs[k].snow) snow = Math.max(snow, w);
    }
    const n = pq(st.night) * 0.32;
    if (n > 0) for (const s in p) p[s] = A.mix(p[s], NIGHT_TINT, n);
    const sig = B.WEATHER.map((k) => pq(st.w[k]).toFixed(3)).join(',') + n.toFixed(3);
    if (sig !== lastPalSig) {
      lastPalSig = sig;
      B.palKey++;
      A.World.setPalette(p, snow, B.palKey);
    }
  };

  B.repaint = () => { lastPalSig = ''; B.computePalette(); };

  B.fx = () => {
    const w = B.st.w;
    return {
      rain: w.rain, snow: w.snow, wind: w.windy, sand: w.sand, star: w.starfall, aurora: w.aurora, crimson: w.crimson,
      dream: w.dream, hollow: w.hollow, fracture: w.fracture, cosmic: w.cosmic,
      groundAlpha: 1 - w.cosmic * 0.62,
    };
  };

  // one in how many: it snows about twice as often round Christmas
  B.odds = (id) => B.defs[id].chance * (id === 'snow' && A.inSeason('xmas') ? 0.45 : 1);

  B.darkness = () => {
    const st = B.st, w = st.w;
    let d = st.night * 0.7 + w.rain * 0.14 + w.hollow * 0.5 + w.cosmic * 0.3 + w.crimson * 0.12 + w.sand * 0.08 + w.fracture * 0.2;
    return A.clamp(d, 0, 0.86);
  };
  B.darkColor = () => {
    const w = B.st.w;
    let c = [6, 10, 30];
    c = A.mix(c, [16, 6, 30], w.hollow);
    c = A.mix(c, [34, 4, 10], w.crimson);
    c = A.mix(c, [4, 2, 20], w.cosmic);
    c = A.mix(c, [40, 26, 10], w.sand * 0.6);
    return c;
  };

  const hazeGrad = (ctx, W, k) => {
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, 'rgba(230,170,90,' + 0.35 * k + ')'); g.addColorStop(0.5, 'rgba(230,170,90,' + 0.12 * k + ')'); g.addColorStop(1, 'rgba(230,170,90,' + 0.35 * k + ')');
    return g;
  };
  // The haze only changes across the screen, so once the storm has settled one band of it is painted
  // and copied down the screen pixel for pixel (a plain copy costs far less than filling a gradient).
  let hz = null, hzKey = '', hzSeen = -1, hzStable = 0;
  const HZ = 64;
  const drawHazeCached = (ctx, W, H, k) => {
    if (k !== hzSeen) { hzSeen = k; hzStable = 0; } else hzStable++;
    const dpr = R.dpr, m = ctx.getTransform();
    if (hzStable < 8 || m.a !== dpr || m.d !== dpr || m.b || m.c || m.e || m.f) return false;
    const cw = Math.ceil(W * dpr), ch = Math.ceil(H * dpr), key = W + '|' + dpr + '|' + k;
    if (!hz) hz = document.createElement('canvas');
    if (hzKey !== key) {
      hzKey = key;
      if (hz.width !== cw) hz.width = cw;
      hz.height = HZ;
      const g = hz.getContext('2d');
      g.clearRect(0, 0, cw, HZ);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = hazeGrad(g, W, k);
      g.fillRect(0, 0, W, HZ / dpr);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const y1 = Math.min(ch, Math.round(H * dpr));
    for (let y = 0; y < y1; y += HZ) {
      const h = Math.min(HZ, y1 - y);
      if (h === HZ) ctx.drawImage(hz, 0, y); else ctx.drawImage(hz, 0, 0, cw, h, 0, y, cw, h);
    }
    ctx.setTransform(m);
    return true;
  };

  // ---------- screen-space weather ----------
  const parts = [];
  let W0 = 1, H0 = 1;
  const ensure = (kind, n, init) => {
    let c = 0;
    for (const p of parts) if (p.k === kind) c++;
    for (; c < n; c++) { const p = { k: kind }; init(p, true); parts.push(p); }
  };
  const stars = [];
  for (let i = 0; i < 260; i++) stars.push({ x: Math.random(), y: Math.random(), s: Math.random() * 1.6 + 0.3, tw: Math.random() * 6, c: A.pick(['#ffffff', '#cfe0ff', '#ffe9c4', '#e0c8ff']) });
  let shoot = [];

  const NEB = [['#5a2bd6', 0.2, 0.3, 0.5], ['#1fa0ff', 0.75, 0.6, 0.45], ['#ff3fa8', 0.5, 0.85, 0.35], ['#3affd2', 0.9, 0.15, 0.3]];
  // ox, oy: the parallax offset (css px)
  const drawNebula = (ctx, W, H, c, ox, oy) => {
    for (const [col, nx, ny, sz] of NEB) {
      const x = ((nx * W - ox) % W + W) % W, y = ((ny * H - oy) % H + H) % H;
      const r = Math.max(W, H) * sz;
      const gg = ctx.createRadialGradient(x, y, 0, x, y, r);
      gg.addColorStop(0, A.rgb(col, 0.22 * c)); gg.addColorStop(1, A.rgb(col, 0));
      ctx.fillStyle = gg;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  };
  // The nebulae only drift a fraction of a pixel a frame, so they're painted into a layer with a margin
  // and slid by whole pixels; it's repainted when the drift reaches the margin or a nebula wraps round.
  let nebC = null, nebRef = null;
  const NM = 96;
  const wraps = (W, H, ox, oy) => NEB.map(([, nx, ny]) => Math.floor((nx * W - ox) / W) + ',' + Math.floor((ny * H - oy) / H)).join('|');
  const drawNebulaCached = (ctx, W, H, cx, cy) => {
    const dpr = R.dpr, ox = cx * 0.3, oy = cy * 0.3;
    const wr = wraps(W, H, ox, oy);
    let r = nebRef;
    let dx = r ? Math.round((ox - r.ox) * dpr) : 0, dy = r ? Math.round((oy - r.oy) * dpr) : 0;
    if (!r || r.W !== W || r.H !== H || r.dpr !== dpr || r.wr !== wr || Math.abs(dx) > NM || Math.abs(dy) > NM) {
      if (!nebC) nebC = document.createElement('canvas');
      const cw = Math.ceil(W * dpr) + NM * 2, ch = Math.ceil(H * dpr) + NM * 2;
      if (nebC.width !== cw || nebC.height !== ch) { nebC.width = cw; nebC.height = ch; }
      const g = nebC.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch);
      g.setTransform(dpr, 0, 0, dpr, NM, NM);
      g.globalCompositeOperation = 'lighter';
      drawNebula(g, W, H, 1, ox, oy);
      r = nebRef = { W, H, dpr, ox, oy, wr };
      dx = dy = 0;
    }
    const m = ctx.getTransform();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(nebC, -NM - dx, -NM - dy);
    ctx.setTransform(m);
    return true;
  };

  const skyGrad = (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#05040f'); g.addColorStop(0.5, '#0d0a26'); g.addColorStop(1, '#05030c');
    return g;
  };
  // Screen-fixed layers (the void's sky, the dream and hollow vignettes) depend only on the screen size and
  // their strength: once that has held for a few frames they're painted once at device resolution and
  // then copied pixel for pixel, which costs far less than filling a big gradient every frame.
  const layers = {};
  const screenLayer = (ctx, id, k, W, H, paint) => {
    let L = layers[id];
    if (!L) L = layers[id] = { c: null, key: '', seen: null, stable: 0 };
    if (k !== L.seen) { L.seen = k; L.stable = 0; } else L.stable++;
    const dpr = R.dpr, m = ctx.getTransform();
    if (L.stable < 8 || m.a !== dpr || m.d !== dpr || m.b || m.c || m.e || m.f) return false;
    const key = W + '|' + H + '|' + dpr + '|' + k;
    if (L.key !== key) {
      if (!L.c) L.c = document.createElement('canvas');
      L.key = key;
      L.c.width = Math.ceil(W * dpr); L.c.height = Math.ceil(H * dpr);
      const g = L.c.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint(g);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(L.c, 0, 0);
    ctx.setTransform(m);
    return true;
  };
  const dropLayer = (id) => {
    const L = layers[id];
    if (L && L.c) { L.c.width = L.c.height = 0; L.c = null; L.key = ''; }
  };

  // draws behind the ground (cosmic void)
  B.drawBackdrop = (ctx, W, H, t) => {
    const c = B.st.w.cosmic;
    if (c <= 0.01) {
      // free the cached layers once the void has gone
      if (nebC) { nebC.width = nebC.height = 0; nebC = nebRef = null; }
      dropLayer('sky');
      return;
    }
    ctx.save();
    ctx.globalAlpha = c;
    const sky = (g) => { g.fillStyle = skyGrad(g, W, H); g.fillRect(0, 0, W, H); };
    if (!(c === 1 && screenLayer(ctx, 'sky', 1, W, H, sky))) sky(ctx);
    // nebula blobs (parallax with camera)
    const cx = R.cam.x * 2, cy = R.cam.y * 2;
    ctx.globalCompositeOperation = 'lighter';
    if (!(c === 1 && drawNebulaCached(ctx, W, H, cx, cy))) drawNebula(ctx, W, H, c, cx * 0.3, cy * 0.3);
    const sStep = B.partK && B.partK < 1 ? 2 : 1;
    for (let si = 0; si < stars.length; si += sStep) {
      const s = stars[si];
      const x = ((s.x * W - cx * 0.5 * s.s) % W + W) % W, y = ((s.y * H - cy * 0.5 * s.s) % H + H) % H;
      ctx.globalAlpha = c * (0.5 + 0.5 * Math.sin(t * 2 + s.tw));
      ctx.fillStyle = s.c;
      ctx.fillRect(x, y, s.s, s.s);
    }
    // distant planets
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = c;
    const pl = [[0.18, 0.22, 60, '#7a4cff', '#2a1060', true], [0.82, 0.7, 34, '#ff9a5c', '#5a2010', false], [0.62, 0.12, 18, '#5cf2ff', '#0a3a50', false]];
    for (const [nx, ny, r, c1, c2, ring] of pl) {
      const x = ((nx * W - cx * 0.15) % (W + 200) + W + 200) % (W + 200) - 100, y = ny * H - cy * 0.05;
      const gg = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
      gg.addColorStop(0, c1); gg.addColorStop(1, c2);
      if (ring) { ctx.strokeStyle = 'rgba(200,180,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, r * 1.9, r * 0.45, -0.3, Math.PI, A.TAU); ctx.stroke(); }
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, r, 0, A.TAU); ctx.fill();
      if (ring) { ctx.beginPath(); ctx.ellipse(x, y, r * 1.9, r * 0.45, -0.3, 0, Math.PI); ctx.stroke(); }
    }
    ctx.restore();
  };

  // world-space ground effects (puddle ripples, hollow cracks, dream sparkles)
  B.drawGroundFX = (ctx, v, t) => {
    const w = B.st.w;
    if (w.rain > 0.05) {
      ctx.strokeStyle = 'rgba(220,235,255,0.55)';
      ctx.lineWidth = 0.07;
      const cx = R.cam.x, cy = R.cam.y;
      for (let i = 0; i < 60; i++) {
        const cyc = t * 1.3 + i * 0.173;
        const ph = cyc % 1, n = Math.floor(cyc);
        const x = cx + (A.hash(i * 7.1 + n) - 0.5) * 70, y = cy + (A.hash(i * 3.3 + n * 1.7) - 0.5) * 50;
        ctx.globalAlpha = (1 - ph) * w.rain * 0.8;
        ctx.beginPath(); ctx.ellipse(x, y * R.S, 0.15 + ph * 0.9, (0.15 + ph * 0.9) * R.S, 0, 0, A.TAU); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (w.hollow > 0.05 || w.fracture > 0.05) {
      const k = Math.max(w.hollow, w.fracture);
      const col = w.hollow > w.fracture ? '#b07bff' : '#19e3a0';
      ctx.strokeStyle = col;
      ctx.lineWidth = 0.12;
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) {
        const x0 = Math.round((A.hash(i * 1.7) - 0.5) * 150), y0 = Math.round((A.hash(i * 9.1) - 0.5) * 150);
        ctx.globalAlpha = k * (0.35 + 0.35 * Math.sin(t * 1.5 + i));
        ctx.beginPath();
        let x = x0, y = y0;
        ctx.moveTo(x, y * R.S);
        for (let j = 0; j < 6; j++) {
          x += (A.hash(i * 13 + j) - 0.5) * 5; y += (A.hash(i * 17 + j * 3) - 0.5) * 5;
          ctx.lineTo(x, y * R.S);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  };

  // lighting pass: darkness with light holes, then additive glows
  let lc = null, lctx = null;
  // Lamp light that never moves is painted once into world-anchored tiles at full resolution: the
  // darkness with its light holes (drawn with alpha = darkness) and the additive glows. Lights that move
  // (the player's aura, pickups, the spire's roll pulse) are worked out each frame in small regions.
  let tileLights = [], tileD = '#000';
  const holeGrad = (g, x, y, r, s) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(0,0,0,' + (0.95 * s) + ')');
    gr.addColorStop(0.45, 'rgba(0,0,0,' + (0.55 * s) + ')');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    return gr;
  };
  const reaches = (L, r, x0, y0, x1, y1) => {
    const by = R.by(L.y, L.z || 0);
    return !(L.x + r < x0 || L.x - r > x1 || by + r < y0 || by - r > y1);
  };
  // darkness + holes for every light touching the base-space box (g already transformed)
  const paintDark = (g, x0, y0, x1, y1, list, t) => {
    g.fillStyle = tileD;
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.globalCompositeOperation = 'destination-out';
    for (const L of list) {
      const r = L.r * (L.flick ? 1 + Math.sin(t * 9 + L.x) * 0.04 : 1);
      if (!(r > 0) || !reaches(L, r, x0, y0, x1, y1)) continue;
      const by = R.by(L.y, L.z || 0);
      g.fillStyle = holeGrad(g, L.x, by, r, L.f === undefined ? 1 : L.f);
      g.beginPath(); g.arc(L.x, by, r, 0, A.TAU); g.fill();
    }
    g.globalCompositeOperation = 'source-over';
  };
  const darkTiles = new R.Tiles((g, x0, y0, x1, y1) => {
    if (!tileLights.some((L) => reaches(L, L.r, x0, y0, x1, y1))) return false;
    paintDark(g, x0, y0, x1, y1, tileLights, 0);
    return true;
  });
  // glows: with a steady darkness they're stored at their final strength (glowK = darkness × 0.42) and
  // copied as they are; while it changes they're stored at half strength and scaled when drawn
  let glowK = 0.5;
  const glowTiles = new R.Tiles((g, x0, y0, x1, y1) => {
    let any = false;
    g.globalCompositeOperation = 'lighter';
    for (const L of tileLights) {
      const r = L.r * 0.75;
      if (!reaches(L, r, x0, y0, x1, y1)) continue;
      any = true;
      const by = R.by(L.y, L.z || 0);
      g.globalAlpha = glowK * (L.f === undefined ? 1 : L.f);
      g.drawImage(A.glowSprite(L.c), L.x - r, by - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    return any;
  });
  let rc = null, rctx = null, dSeen = '', dStable = 0, uni = null, uniD = '', dkSeen = -1, dkStable = 0;
  // nStatic: how many lights at the start of the list never move
  B.drawLighting = (ctx, W, H, dpr, lights, t, nStatic = 0) => {
    const dark = B.darkness();
    const fxA = B.fx();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const cw = W * dpr, ch = H * dpr;
    const Dc = B.darkColor(), D = A.rgb(Dc);
    if (D !== dSeen) { dSeen = D; dStable = 0; } else dStable++;
    if (dark !== dkSeen) { dkSeen = dark; dkStable = 0; } else dkStable++;
    if (dark > 0.01 && A.World.zoomOK && dStable >= 8) {
      const zd = R.cam.zoom * dpr, tx = R.devTX(), ty = R.devTY();
      if (tileLights.length !== nStatic || tileLights.some((L, i) => L !== lights[i])) { tileLights = lights.slice(0, nStatic); darkTiles.key = glowTiles.key = null; }
      // a darkness that has held for a few frames is baked into the tiles (a plain copy is much cheaper
      // than a blended one); while it's sliding (dusk, dawn, weather coming in) it's applied when drawing
      const bake = dkStable >= 8;
      const dA = bake ? 1 : dark;
      tileD = bake ? A.rgb(Dc, dark) : D;
      const dKey = zd + '|' + D + '|' + (bake ? dark : 'u');
      // regions around moving lights, merged until none overlap
      let rects = [];
      for (let i = nStatic; i < lights.length; i++) {
        const L = lights[i];
        const r = L.r * zd * (L.flick ? 1.04 : 1) + 3;
        if (!(r > 3)) continue;
        const sx = L.x * zd + tx, sy = R.by(L.y, L.z || 0) * zd + ty;
        const q = [Math.max(0, Math.floor(sx - r)), Math.max(0, Math.floor(sy - r)), Math.min(cw, Math.ceil(sx + r)), Math.min(ch, Math.ceil(sy + r))];
        if (q[2] > q[0] && q[3] > q[1]) rects.push(q);
      }
      for (let merged = true; merged;) {
        merged = false;
        for (let a = 0; a < rects.length && !merged; a++) for (let b = a + 1; b < rects.length; b++) {
          const p = rects[a], q = rects[b];
          if (p[0] < q[2] && q[0] < p[2] && p[1] < q[3] && q[1] < p[3]) {
            rects[a] = [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[2], q[2]), Math.max(p[3], q[3])];
            rects.splice(b, 1); merged = true; break;
          }
        }
      }
      // darkness everywhere outside those regions, from the tiles
      ctx.globalAlpha = dA;
      // tiles no light reaches are plain darkness: copied from one flat tile, so they blend exactly like the lit ones
      if (!uni) { uni = document.createElement('canvas'); uni.width = uni.height = R.TILE; }
      if (uniD !== tileD) { uniD = tileD; const g = uni.getContext('2d'); g.clearRect(0, 0, R.TILE, R.TILE); g.fillStyle = tileD; g.fillRect(0, 0, R.TILE, R.TILE); }
      darkTiles.draw(ctx, zd, dKey, cw, ch, tx, ty, () => uni, rects);
      // inside them: the same cached darkness, with the moving lights' holes cut on top
      for (const q of rects) {
        const w = q[2] - q[0], h = q[3] - q[1];
        if (!rc) { rc = document.createElement('canvas'); rctx = rc.getContext('2d'); }
        if (rc.width < w || rc.height < h) { rc.width = Math.max(rc.width, w); rc.height = Math.max(rc.height, h); }
        rctx.setTransform(1, 0, 0, 1, 0, 0);
        rctx.globalCompositeOperation = 'source-over';
        rctx.globalAlpha = 1;
        rctx.clearRect(0, 0, w, h);
        darkTiles.draw(rctx, zd, dKey, w, h, tx - q[0], ty - q[1], () => uni);
        rctx.setTransform(zd, 0, 0, zd, tx - q[0], ty - q[1]);
        rctx.globalCompositeOperation = 'destination-out';
        const bx0 = (q[0] - tx) / zd, by0 = (q[1] - ty) / zd, bx1 = (q[2] - tx) / zd, by1 = (q[3] - ty) / zd;
        for (let i = nStatic; i < lights.length; i++) {
          const L = lights[i];
          const r = L.r * (L.flick ? 1 + Math.sin(t * 9 + L.x) * 0.04 : 1);
          if (!(r > 0) || !reaches(L, r, bx0, by0, bx1, by1)) continue;
          const by = R.by(L.y, L.z || 0);
          rctx.fillStyle = holeGrad(rctx, L.x, by, r, L.f === undefined ? 1 : L.f);
          rctx.beginPath(); rctx.arc(L.x, by, r, 0, A.TAU); rctx.fill();
        }
        rctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = dA;
        ctx.drawImage(rc, 0, 0, w, h, q[0], q[1], w, h);
      }
      // coloured glow
      ctx.globalCompositeOperation = 'lighter';
      glowK = bake ? dark * 0.42 : 0.5;
      ctx.globalAlpha = bake ? 1 : dark * 0.84;
      glowTiles.draw(ctx, zd, zd + '|' + glowK, cw, ch, tx, ty);
      for (let i = nStatic; i < lights.length; i++) {
        const L = lights[i];
        const [sx, sy] = R.toScreen(L.x, L.y, L.z || 0);
        const r = L.r * R.cam.zoom * dpr * 0.75;
        const x = sx * dpr, y = sy * dpr;
        if (x < -r || y < -r || x > cw + r || y > ch + r) continue;
        ctx.globalAlpha = dark * 0.42 * (L.g === undefined ? (L.f === undefined ? 1 : L.f) : L.g);
        ctx.drawImage(A.glowSprite(L.c), x - r, y - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    } else if (dark > 0.01) {
      const sc = 0.5;
      if (!lc) { lc = document.createElement('canvas'); lctx = lc.getContext('2d'); }
      const lw = Math.ceil(cw * sc), lh = Math.ceil(ch * sc);
      if (lc.width !== lw || lc.height !== lh) { lc.width = lw; lc.height = lh; }
      lctx.globalCompositeOperation = 'source-over';
      lctx.clearRect(0, 0, lw, lh);
      lctx.fillStyle = A.rgb(B.darkColor(), dark);
      lctx.fillRect(0, 0, lw, lh);
      lctx.globalCompositeOperation = 'destination-out';
      const z = R.cam.zoom * dpr * sc;
      for (const L of lights) {
        const [sx, sy] = R.toScreen(L.x, L.y, L.z || 0);
        const r = L.r * z * (L.flick ? 1 + Math.sin(t * 9 + L.x) * 0.04 : 1);
        const x = sx * dpr * sc, y = sy * dpr * sc;
        if (x < -r || y < -r || x > lw + r || y > lh + r) continue;
        const g = lctx.createRadialGradient(x, y, 0, x, y, r);
        const s = L.f === undefined ? 1 : L.f;
        g.addColorStop(0, 'rgba(0,0,0,' + (0.95 * s) + ')');
        g.addColorStop(0.45, 'rgba(0,0,0,' + (0.55 * s) + ')');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        lctx.fillStyle = g;
        lctx.beginPath(); lctx.arc(x, y, r, 0, A.TAU); lctx.fill();
      }
      ctx.drawImage(lc, 0, 0, cw, ch);
      // coloured glow
      ctx.globalCompositeOperation = 'lighter';
      for (const L of lights) {
        const [sx, sy] = R.toScreen(L.x, L.y, L.z || 0);
        const r = L.r * R.cam.zoom * dpr * 0.75;
        const x = sx * dpr, y = sy * dpr;
        if (x < -r || y < -r || x > cw + r || y > ch + r) continue;
        ctx.globalAlpha = dark * 0.42 * (L.g === undefined ? (L.f === undefined ? 1 : L.f) : L.g);
        ctx.drawImage(A.glowSprite(L.c), x - r, y - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    // colour grading per biome
    const grade = [
      [fxA.sand, '#ffb45a', 0.22, 'multiply'], [fxA.sand, '#e8b070', 0.18, 'source-over'],
      [fxA.crimson, '#ff2a3a', 0.25, 'multiply'], [fxA.hollow, '#6a3aff', 0.18, 'multiply'],
      [fxA.dream, '#ffd0f0', 0.16, 'screen'], [fxA.aurora, '#2affb8', 0.08, 'screen'],
      [fxA.snow, '#d8ecff', 0.1, 'screen'], [fxA.rain, '#3a5a8a', 0.14, 'multiply'],
      [fxA.fracture, '#00ffaa', 0.08, 'screen'], [fxA.cosmic, '#6a40ff', 0.14, 'screen'],
    ];
    for (const [w, col, a, op] of grade) {
      if (w <= 0.01) continue;
      ctx.globalCompositeOperation = op;
      ctx.globalAlpha = w * a;
      ctx.fillStyle = col;
      ctx.fillRect(0, 0, cw, ch);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
  };

  // weather particles in screen space (css pixels; ctx already scaled by dpr)
  let flash = 0, nextBolt = 6;
  B.drawWeather = (ctx, W, H, t, dt) => {
    W0 = W; H0 = H;
    const w = B.st.w;
    const area = (W * H) / (1280 * 720) * (B.partK || 1);
    // rain
    if (w.rain > 0.01) {
      ensure('rain', Math.floor(240 * area), (p) => { p.x = Math.random() * W * 1.2; p.y = Math.random() * H; p.v = 900 + Math.random() * 500; p.l = 14 + Math.random() * 18; });
      nextBolt -= dt;
      if (nextBolt < 0) { nextBolt = 7 + Math.random() * 12; flash = 1; A.emit('thunder'); }
    }
    if (w.snow > 0.01) ensure('snow', Math.floor(200 * area), (p) => { p.x = Math.random() * W; p.y = Math.random() * H; p.v = 40 + Math.random() * 60; p.s = 1 + Math.random() * 3; p.ph = Math.random() * 6; });
    if (w.windy > 0.01) {
      ensure('leaf', Math.floor(40 * area), (p) => { p.x = Math.random() * W; p.y = Math.random() * H; p.v = 220 + Math.random() * 260; p.s = 3 + Math.random() * 4; p.r = Math.random() * 6; p.c = A.pick(['#e3a83c', '#cf8a2f', '#9fbf4a', '#f0c060']); });
      ensure('wind', Math.floor(14 * area), (p) => { p.x = Math.random() * W; p.y = Math.random() * H; p.v = 600 + Math.random() * 400; p.l = 80 + Math.random() * 160; p.ph = Math.random() * 6; });
    }
    if (w.sand > 0.01) ensure('sand', Math.floor(260 * area), (p) => { p.x = Math.random() * W; p.y = Math.random() * H; p.v = 500 + Math.random() * 600; p.l = 4 + Math.random() * 14; });
    if (w.crimson > 0.01) ensure('ash', Math.floor(70 * area), (p) => { p.x = Math.random() * W; p.y = Math.random() * H; p.v = 20 + Math.random() * 40; p.s = 1.5 + Math.random() * 2.5; p.ph = Math.random() * 6; });
    if (w.hollow > 0.01) ensure('mote', Math.floor(90 * area), (p) => { p.x = Math.random() * W; p.y = Math.random() * H; p.v = 15 + Math.random() * 30; p.s = 2 + Math.random() * 4; p.ph = Math.random() * 6; });
    if (w.dream > 0.01) ensure('bub', Math.floor(40 * area), (p) => { p.x = Math.random() * W; p.y = Math.random() * H; p.v = 20 + Math.random() * 40; p.s = 4 + Math.random() * 14; p.ph = Math.random() * 6; });
    if (w.starfall > 0.01 || w.cosmic > 0.01) {
      if (Math.random() < dt * (w.starfall * 1.6 + w.cosmic * 1.0)) shoot.push({ x: Math.random() * W * 1.2, y: -20, vx: -(400 + Math.random() * 300), vy: 300 + Math.random() * 300, life: 1.2, c: A.pick(['#fff1a8', '#a8d8ff', '#ffffff', '#ffc8f0']) });
      ensure('twinkle', Math.floor(50 * area), (p) => { p.x = Math.random() * W; p.y = Math.random() * H; p.ph = Math.random() * 6; p.s = 1 + Math.random() * 2; });
    }
    if (w.fracture > 0.01) ensure('code', Math.floor(40 * area), (p) => { p.x = Math.floor(Math.random() * W / 14) * 14; p.y = Math.random() * H; p.v = 120 + Math.random() * 260; p.ch = String.fromCharCode(0x30a0 + Math.random() * 96); });

    ctx.save();
    // particles of one kind share a colour, so each kind is gathered into one path and drawn once
    // (hundreds of separate strokes are slow on devices that draw without a GPU)
    const KW = { rain: w.rain, snow: w.snow, leaf: w.windy, wind: w.windy, sand: w.sand, ash: w.crimson, mote: w.hollow, bub: w.dream, twinkle: Math.max(w.starfall, w.cosmic), code: w.fracture };
    const PA = {};
    const pa = (k) => PA[k] || (PA[k] = new Path2D());
    let codeFont = false;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      const kw = KW[p.k];
      if (kw <= 0.01) { parts.splice(i, 1); continue; }
      switch (p.k) {
        case 'rain': {
          p.y += p.v * dt; p.x -= p.v * 0.22 * dt;
          if (p.y > H) { p.y = -20; p.x = Math.random() * W * 1.2; }
          const q = pa('rain'); q.moveTo(p.x, p.y); q.lineTo(p.x + p.l * 0.22, p.y - p.l);
          break;
        }
        case 'snow': {
          p.y += p.v * dt; p.x += Math.sin(t + p.ph) * 20 * dt - 12 * dt;
          if (p.y > H) { p.y = -5; p.x = Math.random() * W; }
          const q = pa('snow'); q.moveTo(p.x + p.s, p.y); q.arc(p.x, p.y, p.s, 0, A.TAU);
          break;
        }
        case 'leaf':
          p.x += p.v * dt; p.y += Math.sin(t * 2 + p.r) * 60 * dt + 30 * dt; p.r += dt * 4;
          if (p.x > W + 10) { p.x = -10; p.y = Math.random() * H; }
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, Math.sin(p.r * 1.3));
          ctx.globalAlpha = kw; ctx.fillStyle = p.c; ctx.fillRect(-p.s, -p.s * 0.6, p.s * 2, p.s * 1.2); ctx.restore();
          break;
        case 'wind': {
          p.x += p.v * dt;
          if (p.x - p.l > W) { p.x = -Math.random() * 200; p.y = Math.random() * H; }
          const q = pa('wind');
          for (let j = 0; j <= 10; j++) {
            const xx = p.x - p.l + (p.l * j) / 10, yy = p.y + Math.sin(j * 0.6 + p.ph + t * 3) * 6;
            if (j === 0) q.moveTo(xx, yy); else q.lineTo(xx, yy);
          }
          break;
        }
        case 'sand': {
          p.x += p.v * dt; p.y += p.v * 0.08 * dt;
          if (p.x > W + 20) { p.x = -20; p.y = Math.random() * H; }
          const q = pa('sand'); q.moveTo(p.x, p.y); q.lineTo(p.x - p.l, p.y - p.l * 0.08);
          break;
        }
        case 'ash':
          p.y += p.v * dt; p.x += Math.sin(t + p.ph) * 14 * dt;
          if (p.y > H) { p.y = -5; p.x = Math.random() * W; }
          pa('ash').rect(p.x, p.y, p.s, p.s);
          break;
        case 'mote':
          p.y -= p.v * dt; p.x += Math.sin(t * 0.7 + p.ph) * 10 * dt;
          if (p.y < -10) { p.y = H + 5; p.x = Math.random() * W; }
          pa('mote').rect(p.x, p.y, p.s, p.s);
          pa('moteR').rect(p.x - 0.5, p.y - 0.5, p.s + 1, p.s + 1);
          break;
        case 'bub':
          p.y -= p.v * dt; p.x += Math.sin(t + p.ph) * 18 * dt;
          if (p.y < -20) { p.y = H + 20; p.x = Math.random() * W; }
          ctx.fillStyle = A.hsl(t * 40 + p.ph * 60, 90, 85, 0.18 * kw);
          ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, A.TAU); ctx.fill();
          pa('bub').moveTo(p.x + p.s, p.y); pa('bub').arc(p.x, p.y, p.s, 0, A.TAU);
          pa('bubH').moveTo(p.x - p.s * 0.35 + p.s * 0.18, p.y - p.s * 0.35); pa('bubH').arc(p.x - p.s * 0.35, p.y - p.s * 0.35, p.s * 0.18, 0, A.TAU);
          break;
        case 'twinkle': {
          const a = (0.5 + 0.5 * Math.sin(t * 3 + p.ph)) * kw;
          ctx.fillStyle = 'rgba(255,250,220,' + a + ')';
          ctx.fillRect(p.x - p.s, p.y - 0.5, p.s * 2, 1);
          ctx.fillRect(p.x - 0.5, p.y - p.s, 1, p.s * 2);
          break;
        }
        case 'code':
          p.y += p.v * dt;
          if (p.y > H) { p.y = -10; p.ch = String.fromCharCode(0x30a0 + Math.random() * 96); }
          if (Math.random() < 0.05) p.ch = String.fromCharCode(0x30a0 + Math.random() * 96);
          if (!codeFont) { codeFont = true; ctx.font = '14px monospace'; ctx.fillStyle = 'rgba(25,227,160,' + 0.55 * kw + ')'; }
          ctx.fillText(p.ch, p.x, p.y);
          break;
      }
    }
    // the gathered paths, each in its kind's colour (the same colours as before)
    ctx.globalAlpha = 1;
    if (PA.rain) { ctx.strokeStyle = 'rgba(190,215,255,' + 0.45 * KW.rain + ')'; ctx.lineWidth = 1.1; ctx.stroke(PA.rain); }
    if (PA.snow) { ctx.fillStyle = 'rgba(255,255,255,' + 0.85 * KW.snow + ')'; ctx.fill(PA.snow); }
    if (PA.wind) { ctx.strokeStyle = 'rgba(255,255,255,' + 0.28 * KW.wind + ')'; ctx.lineWidth = 1.4; ctx.stroke(PA.wind); }
    if (PA.sand) { ctx.strokeStyle = 'rgba(255,214,150,' + 0.5 * KW.sand + ')'; ctx.lineWidth = 1.5; ctx.stroke(PA.sand); }
    if (PA.ash) { ctx.fillStyle = 'rgba(255,70,80,' + 0.7 * KW.ash + ')'; ctx.fill(PA.ash); }
    if (PA.mote) { ctx.fillStyle = 'rgba(8,4,16,' + 0.75 * KW.mote + ')'; ctx.fill(PA.mote); ctx.strokeStyle = 'rgba(170,120,255,' + 0.5 * KW.mote + ')'; ctx.lineWidth = 1; ctx.stroke(PA.moteR); }
    if (PA.bub) { ctx.strokeStyle = 'rgba(255,255,255,' + 0.6 * KW.bub + ')'; ctx.lineWidth = 1.2; ctx.stroke(PA.bub); ctx.fillStyle = 'rgba(255,255,255,' + 0.8 * KW.bub + ')'; ctx.fill(PA.bubH); }
    // shooting stars
    ctx.globalCompositeOperation = 'lighter';
    for (let i = shoot.length - 1; i >= 0; i--) {
      const s = shoot[i];
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
      if (s.life <= 0) { shoot.splice(i, 1); continue; }
      const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 0.25, s.y - s.vy * 0.25);
      g.addColorStop(0, A.rgb(s.c, Math.min(1, s.life))); g.addColorStop(1, A.rgb(s.c, 0));
      ctx.strokeStyle = g; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 0.25, s.y - s.vy * 0.25); ctx.stroke();
      ctx.drawImage(A.glowSprite(s.c, 1), s.x - 10, s.y - 10, 20, 20);
    }
    // aurora curtains
    if (w.aurora > 0.01) {
      const bands = [['#2affb8', 0.0], ['#5affe0', 1.7], ['#b07bff', 3.1]];
      for (const [col, off] of bands) {
        for (let x = -20; x < W + 20; x += 8) {
          const yy = H * 0.1 + Math.sin(x * 0.006 + t * 0.4 + off) * H * 0.06 + Math.sin(x * 0.017 - t * 0.7 + off) * H * 0.025;
          const hh = H * (0.16 + 0.08 * Math.sin(x * 0.01 + t + off));
          const a = (0.12 + 0.1 * Math.sin(x * 0.03 + t * 1.3 + off)) * w.aurora;
          const g = ctx.createLinearGradient(0, yy - hh, 0, yy + hh * 0.2);
          g.addColorStop(0, A.rgb(col, 0)); g.addColorStop(0.7, A.rgb(col, a)); g.addColorStop(1, A.rgb(col, 0));
          ctx.fillStyle = g;
          ctx.fillRect(x, yy - hh, 9, hh * 1.2);
        }
      }
    }
    // crimson moon glow
    if (w.crimson > 0.01) {
      const x = W * 0.84, y = H * 0.12, r = Math.min(W, H) * 0.5;
      ctx.globalAlpha = w.crimson * 0.5;
      ctx.drawImage(A.glowSprite('#ff2a3a'), x - r, y - r, r * 2, r * 2);
      ctx.globalAlpha = 1;
    }
    ctx.globalCompositeOperation = 'source-over';
    // sand haze
    if (w.sand > 0.01 && !drawHazeCached(ctx, W, H, w.sand)) {
      ctx.fillStyle = hazeGrad(ctx, W, w.sand); ctx.fillRect(0, 0, W, H);
    }
    // lightning flash
    if (flash > 0) {
      ctx.fillStyle = 'rgba(220,235,255,' + flash * 0.5 * w.rain + ')';
      ctx.fillRect(0, 0, W, H);
      flash = Math.max(0, flash - dt * 2.5);
    }
    // dream bloom vignette
    if (w.dream > 0.01) {
      const k = w.dream, paint = (g) => {
        const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
        gr.addColorStop(0, 'rgba(255,220,250,0)'); gr.addColorStop(1, 'rgba(255,190,240,' + 0.4 * k + ')');
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
      };
      if (!screenLayer(ctx, 'dream', k, W, H, paint)) paint(ctx);
    } else dropLayer('dream');
    if (w.hollow > 0.01) {
      const k = w.hollow, paint = (g) => {
        const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.max(W, H) * 0.7);
        gr.addColorStop(0, 'rgba(10,0,20,0)'); gr.addColorStop(1, 'rgba(10,0,20,' + 0.7 * k + ')');
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
      };
      if (!screenLayer(ctx, 'hollow', k, W, H, paint)) paint(ctx);
    } else dropLayer('hollow');
    ctx.restore();
  };

  // glitch post-process (fracture biome / glitch auras)
  // Glitch bands slide a strip of the frame sideways. Drawing a canvas onto itself makes the browser copy
  // the whole frame first, so each strip's rows are copied into a scratch canvas of the same size, at the
  // same place, and the strip is drawn from there with exactly the same numbers.
  let gsc = null, gsx = null;
  A.onWipe(() => {
    hz = nebC = nebRef = lc = lctx = rc = rctx = uni = gsc = gsx = null; hzKey = uniD = '';
    for (const k in layers) { layers[k].c = null; layers[k].key = ''; }
  });
  B.glitch = (ctx, canvas, amt, t) => {
    if (amt <= 0.01) {
      if (gsc) { gsc.width = gsc.height = 0; gsc = gsx = null; }
      return;
    }
    const cw = canvas.width, ch = canvas.height;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const n = Math.floor(2 + amt * 6);
    for (let i = 0; i < n; i++) {
      if (Math.random() > 0.35 * amt + 0.05) continue;
      const y = Math.random() * ch, h = 4 + Math.random() * 40 * amt;
      const dx = (Math.random() - 0.5) * 60 * amt;
      if (!gsc) { gsc = document.createElement('canvas'); gsx = gsc.getContext('2d'); }
      if (gsc.width !== cw || gsc.height !== ch) { gsc.width = cw; gsc.height = ch; }
      const r0 = Math.max(0, Math.floor(y) - 2), r1 = Math.min(ch, Math.ceil(y + h) + 2);
      gsx.clearRect(0, r0, cw, r1 - r0);
      gsx.drawImage(canvas, 0, r0, cw, r1 - r0, 0, r0, cw, r1 - r0);
      ctx.drawImage(gsc, 0, y, cw, h, dx, y, cw, h);
    }
    if (Math.random() < 0.08 * amt) {
      ctx.globalCompositeOperation = 'difference';
      ctx.fillStyle = A.pick(['#19e3a0', '#ff3d8b', '#ffffff']);
      ctx.fillRect(Math.random() * cw, Math.random() * ch, 40 + Math.random() * 200, 6 + Math.random() * 30);
    }
    ctx.restore();
  };

  B.ICONS = {
    day: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    night: '<path d="M15.5 3.5a8.5 8.5 0 1 0 5 13.5 7 7 0 0 1-5-13.5z"/><path d="M6 5.5l.6 1.4 1.4.6-1.4.6L6 9.5l-.6-1.4L4 7.5l1.4-.6z"/>',
    windy: '<path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7"/>',
    rain: '<path d="M6 13a4 4 0 0 1 .5-8 5.5 5.5 0 0 1 10.6 1.5A3.5 3.5 0 0 1 17 13z"/><path d="M8 16l-1.2 3M12 16l-1.2 3M16 16l-1.2 3"/>',
    snow: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.5 4l2.5 2 2.5-2M9.5 20l2.5-2 2.5 2"/>',
    sand: '<path d="M2.5 16c3-3 6 0 9-2s5-4 10-1M2.5 20c4-2 7 1 11-1s5-2 8-1M5 9h6M8 6h8"/>',
    starfall: '<path d="M14 3l1.5 3.7 3.9.4-3 2.6.9 3.9-3.3-2-3.3 2 .9-3.9-3-2.6 3.9-.4z"/><path d="M8 13l-5 8M11 15l-3 5"/>',
    aurora: '<path d="M2.5 15c3-6 5-9 9-9s6 4 10 2M2.5 19c3-4 6-6 9-6s6 2 10 1"/><path d="M7 10v4M12 8v5M17 9v4"/>',
    crimson: '<circle cx="12" cy="12" r="7.5"/><circle cx="9.5" cy="10" r="1.6"/><circle cx="14.5" cy="14.5" r="1.1"/>',
    dream: '<circle cx="9" cy="14" r="5.5"/><circle cx="17" cy="7" r="3"/><circle cx="19" cy="15.5" r="1.6"/>',
    hollow: '<path d="M2.5 12c3-5 6-7 9.5-7s6.5 2 9.5 7c-3 5-6 7-9.5 7s-6.5-2-9.5-7z"/><circle cx="12" cy="12" r="2.8"/>',
    fracture: '<path d="M4 4h7l-2 6 5-1-3 11"/><path d="M15 4h5v5M20 15v5h-5"/>',
    cosmic: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="9.5" ry="3.6" transform="rotate(-25 12 12)"/><path d="M19 4l.5 1.2 1.2.5-1.2.5L19 7.4l-.5-1.2-1.2-.5 1.2-.5z"/>',
  };
})();
