'use strict';
/* Aurafall — the filmed cutscenes of two mutations: Dragonsoul: Bonewake and Event Horizon: White Hole.
   The engine is js/film.js. */
(function () {
  const A = window.A, R = A.R, CS = A.Cutscene, FILMS = CS.FILMS, V = A.FX.V, SIG = A.FX.SIG, TAU = A.TAU, E = A.ease, S = R.S, C = R.C, BY = R.by, hs = A.hash;
  const { cl, seg, lerp, sm, mixCam, mix3, WHITE, SOUTH, add, norm, on, hump, flat, put } = CS.K, sn = Math.sin, cs = Math.cos, turn = A.angLerp, PI = Math.PI, SD = A.FX.SOLID;
  const { limb, paint, nrm, lerp3, curve, PJ } = SD, plus = SD.add;
  const mixPose = (a, b, k) => { const o = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) o[q] = lerp(a[q] || 0, b[q] || 0, k); return o; };
  const ring = (ctx, x, y, r, W) => { add(ctx); ctx.save(); ctx.translate(x, y); ctx.scale(1, S); for (const [w, a, c] of W) { ctx.strokeStyle = A.rgb(c, a); ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); } ctx.restore(); norm(ctx); };

  // =====================================================================
  // BONEWAKE — there have always been bones here; it takes the dark to show them. You kneel, and put a
  // hand on the ground, and what is in you goes out along the roots to every one of them. They get up.
  // They come and stand round you. The head is last, and for a moment nothing happens at all.
  // =====================================================================
  {
    const BW = SIG.bonewake, { GRAVE, BONE, OLD, bone } = BW.parts, CX = 8.05, GR = ['#7dffd0', '#2af0ae', '#12c896'], NIGHT = [70, 88, 122];
    const KNEEL = { dz: -1.02, lean: 0.5, look: 0.05, legL: 1.3, legR: -1.15, armR: 0.95, armRside: -0.08, armL: 0.5, armLside: 0.3 };
    // when each bone leaves the ground
    const when = (id, n) => (id === 'k' ? -1 : id[0] === 'v' ? 4.6 + 1.75 * (+id.slice(1) / n) : id[0] === 'r' ? 5.6 + 0.14 * +id[1] + (id[2] === '-' ? 0 : 0.07) : id[0] === 'l' ? 5.25 : id[0] === 'a' ? 6.35 : 6.6);
    FILMS.bonewake = {
      dur: 11.8, climax: CX, warm: 2.75, feet: 0.84,
      cues: [[0.7, 'biome'], [2.85, 'plop'], [2.95, 'heartbeat'], [3.05, 'hover'], [4.35, 'heartbeat'], [4.5, 'thunder'], ...[0, 1, 2, 3, 4, 5, 6].map((i) => [5.72 + i * 0.14, 'snap']), [4.8, 'slip'], [5.1, 'slip'], [5.4, 'slip'], [6.75, 'whoosh', 0.7], [7.05, 'whoosh', 1.1], [7.7, 'slam'], [CX, 'boom'], [CX + 0.02, 'thunder'], [CX + 0.1, 'biome'], [CX + 0.3, 'whoosh', 0.6]],
      start(f) {
        const s = f.st, p = f.p; f.grab('map', f.wide); s.wi = 0; s.hand = [p.x + 1.5, p.y + 1.55];
        const B = (s.B = { q: f.q, st: {}, sig: BW }), st = B.st; BW.init(B, st); st.t = 3; st.rT = 1e9; st.raise = -0.92;
        // the skull: on its side in the earth over there, then up, over, and down
        s.G = [p.x - 6.1, p.y + 2.5, p.z + 0.9]; const d0 = nrm([0.86, 0.52, 0.16]); st.head = (O, d) => { const t = f.t, k = sm(seg(t, 6.75, 7.5)), h = 1.5 * (1 - E.inQuad(seg(t, 7.56, 7.7))), up = plus(O, [0, 0, 1], h), q = lerp3(s.G, up, k); q[2] += 2.2 * sn(PI * k) + 0.05 * hump(t, 4.5, 0.2) * sn(t * 60); q[1] += 1.4 * sn(PI * k); const g = seg(t, 1, 2.3), sh = 0.03 * seg(t, 4.2, 4.6) * (1 - k) * sn(t * 71); q[0] += sh; q[2] -= 1.7 * (1 - sm(g)) * (1 - k); return [q, nrm(lerp3(d0, d, k))]; };
        // the rest of it as it lay: rib ends in two rows, a run of its back, a wing. [foot, top, how thick]
        s.R = []; for (const q of [-1, 1]) for (let i = 0; i < 5; i++) { const y = p.y - 4.2 + i * 1.75, x = p.x + q * (4.3 + 0.9 * sn(i * 0.8 + 0.4)), h = 1.6 + 1.5 * hs(i * 3.1 + q); if (q < 0 && i > 2) continue; s.R.push({ P: curve([[x, y, -0.4], [x + q * 0.35, y, h * 0.55], [x - q * 0.75, y + 0.1, h]], 3), r: 0.26, T: 0.8 + 0.16 * i + 0.1 * hs(i), id: 'r' + i + q }); } for (let i = 0; i < 7; i++) { const a = 0.45 + i * 0.27; s.R.push({ v: 1, P: [[p.x + cs(a) * 6.2, p.y + sn(a) * 5.0, 0.05]], r: 0.42 - 0.035 * i, T: 1 + 0.1 * i, id: 'v' + i * 2 }); } for (const q of [-1, 1]) s.R.push({ P: curve([[p.x + q * 7.2, p.y - 5.4, -0.4], [p.x + q * 8.6, p.y - 5.2, 1.9], [p.x + q * 10.6, p.y - 4.6, 2.5]], 3), r: 0.22, T: 1.2, id: 'w' + q });
        // the roots: out from your hand to each of them
        s.V = s.R.map((o, i) => { const e = [o.P[0][0], o.P[0][1]], n = 12, a = s.hand, dx = e[0] - a[0], dy = e[1] - a[1], l = Math.hypot(dx, dy) || 1; return Array.from({ length: n + 1 }, (_, j) => { const u = j / n, w = sn(PI * u) * (1.1 * sn(u * 5 + i * 2.1) + 0.5 * (hs(i * 7 + j) - 0.5)); return [a[0] + dx * u - (dy / l) * w, a[1] + dy * u + (dx / l) * w]; }); }); s.V.push(Array.from({ length: 13 }, (_, j) => { const u = j / 12; return [lerp(s.hand[0], s.G[0] + 1, u), lerp(s.hand[1], s.G[1] + 0.6, u) + 0.9 * sn(PI * u) + 0.25 * sn(j * 2)]; }));
        s.puff = []; const out = () => { const q = s.puff.length ? s.puff[(Math.random() * s.puff.length) | 0] : null; return q ? [q[0], q[1], p.z + 0.2] : [p.x, p.y, -99]; };
        s.fx = f.fx([
          { solid: 1, add: 0, at: () => [p.x, p.y, p.z + 0.4], shape: { k: 'ring', r: 9, r0: 2.5 }, rate: 11, life: [3, 4.6], speed: [0.2, 0.5], dir: 'tan', orbit: 0.1, tex: 'gravemist', size: [1.8, 3.2, 3.8], sj: [0.7, 1.3], alpha: [0, 0.5, 0], pick: ['#a8d8d4', '#7cb4b8'], when: () => (f.t > 0.4 && f.t < 9 ? 1 : 0) },
          // the earth it comes up out of
          { solid: 1, add: 0, at: out, shape: { k: 'disk', r: 0.5 }, rate: 130, life: [0.5, 0.95], speed: [2.5, 6], dir: 'up', spread: 0.6, acc: [0, 0, -13], tex: 'sootflake', size: [0.12, 0.24, 0.12], sj: [0.5, 1.7], alpha: [1, 1, 0], pick: ['#4a3628', '#6a4e38', '#2c2220'], rot: [0, TAU], spin: [-6, 6], when: () => (s.puff.length ? 1 : 0) },
          { solid: 1, add: 0, at: out, shape: { k: 'disk', r: 0.6 }, rate: 26, life: [0.7, 1.2], speed: [0.6, 1.8], dir: 'up', spread: 0.8, tex: 'gravemist', size: [0.5, 1.5, 2], alpha: [0, 0.75, 0], pick: ['#8a7460', '#6e5c50'], when: () => (s.puff.length ? 1 : 0) },
          { at: () => [s.hand[0], s.hand[1], p.z + 0.1], shape: { k: 'disk', r: 0.35 }, rate: 34, life: [0.5, 0.9], speed: [0.8, 1.8], dir: 'up', tex: 'soulfire', size: [0.3, 0.8, 0.3], sj: [0.6, 1.4], alpha: [0, 1, 0], pick: GR, rot: [-0.25, 0.25], when: () => (f.t > 2.95 && f.t < 5.7 ? 1 : 0) },
          { shape: { k: 'fn', fn: () => { const o = s.R[(Math.random() * s.R.length) | 0], q = o.P[(Math.random() * o.P.length) | 0]; return [[q[0], q[1], p.z + Math.max(0.1, q[2])], null]; } }, at: () => [0, 0, 0], rate: 40, life: [0.5, 0.9], speed: [0.8, 1.8], dir: 'up', tex: 'soulfire', size: [0.2, 0.7, 0.3], sj: [0.6, 1.4], alpha: [0, 1, 0], pick: GR, rot: [-0.25, 0.25], when: () => (f.t > 3.9 && f.t < 5.1 ? 1 : 0) },
          { at: () => [p.x, p.y, p.z + 3 + 1.5 * seg(f.t, 6, 7.3)], shape: { k: 'body' }, rate: 30, life: [0.5, 1], speed: [1, 2.2], dir: 'up', tex: 'soulfire', size: [0.25, 0.75, 0.3], sj: [0.6, 1.4], alpha: [0, 0.9, 0], pick: GR, rot: [-0.25, 0.25], when: () => (f.t > 5.8 && f.t < CX ? 1 : 0) },
          { at: () => [p.x, p.y, p.z + 5], shape: { k: 'cyl', r: 5, r0: 1, h: 7 }, rate: 170, life: [1, 1.9], speed: [5, 13], dir: 'out', drag: 1.3, acc: [0, 0, 2], tex: 'oldsoul', fps: 9, size: [0.4, 1.15, 1.3, 0.6], sj: [0.6, 1.4], alpha: [0, 1, 0.8, 0], pick: ['#b8ffe8', '#3af0b4'], rot: [-0.4, 0.4], when: () => (f.t > CX && f.t < CX + 0.3 ? 1 : 0) },
        ]);
      },
      step(f, dt, t) {
        const s = f.st, p = f.p, st = s.B.st; f.yaw = turn(f.yaw, SOUTH, Math.min(1, dt * 5)); if (s.wi < 5 && t > 0.5 && f.n % 3 === 0) A.FX.K.surf && BW.parts.warm && BW.parts.warm(s.wi++);
        if (t < CX && t > 0.3) BW.update(s.B, dt, f.host);
        // what is breaking the ground just now
        const n = st.bk.length || 1, P = []; for (const o of s.R) if (Math.abs(t - o.T - 0.25) < 0.3 || Math.abs(t - when(o.id, n)) < 0.16) P.push(o.P[0]); if (Math.abs(t - 1.5) < 0.5 || Math.abs(t - 6.8) < 0.2) P.push([s.G[0], s.G[1]]); s.puff = P;
        if (t > 4.35 && t < 7.2) f.shake = Math.max(f.shake, 0.22); if (t > 7.7 && t < 7.76) f.shake = 1.1;
        if (t >= CX && !f.worn) { f.wear(); f.shake = 2.3; const q = f.inst.st; q.t = st.t; q.ra = 0.44; q.rT = 9; q.ax = null; }
        if (f.worn) f.inst.st.raise = t < CX + 2 ? lerp(-0.92, 0, E.outBack(seg(t, CX, CX + 0.55))) + 0.3 * hump(t, CX + 0.75, 0.35) : undefined;
      },
      cam(f, t) {
        const p = f.p, a = on(p.x - 0.8, p.y + 0.6, p.z + 1.6, f.base * 1.35), b = on(p.x + 0.3, p.y + 0.8, p.z + 1.2, f.base * 1.6), e = f.end0, c = Object.assign({}, e, { zoom: e.zoom * 1.06, y: e.y + 4.6 });
        if (t < CX) return mixCam(mixCam(mixCam(f.from, a, sm(seg(t, 0.1, 1.5))), b, sm(seg(t, 2.1, 3.2))), c, sm(seg(t, 3.9, 6.2)));
        return mixCam(mixCam(Object.assign({}, c, { zoom: e.zoom * 1.1 }), e, E.outCubic(seg(t, CX, CX + 0.8))), f.home, f.going());
      },
      pose(f, t) { const s = f.st, k = sm(seg(t, 2.2, 2.85)), u = sm(seg(t, 5.75, 7.3)), look = sm(seg(t, 1.1, 1.6)) * (1 - k), w = BW.pose(s.B, f.host), up = Object.assign({}, w, { look: w.look + 0.35 * sm(seg(t, 7.0, 7.5)) }); return mixPose(mixPose({ headYaw: 0.75 * sn((t - 1.1) * 2.1) * look, look: -0.12 * look }, KNEEL, k), up, u); },
      draw(f, ctx, t) {
        const s = f.st, p = f.p, st = s.B.st, home = f.going(), nt = sm(seg(t, 0.2, 1.7)), late = t >= CX, go = seg(t, 3.0, 4.35);
        f.say(ctx, 'it died a long time ago', 0.8, 2.7); f.say(ctx, 'nobody told it', 3.3, 4.9); f.say(ctx, 'it only needed a heart', 5.8, 7.6);
        f.map(ctx, 'first', 1); if (f.pl.map) f.map(ctx, 'map', seg(t, 0, 0.4)); f.world(ctx); flat(ctx, GRAVE(), p.x, p.y - 0.4, 8.4, 0, 0.95 * nt * (1 - home), p.z);
        const Lm = [{ x: s.hand[0], y: s.hand[1], z: p.z, r: 5 + 2 * hump(t, 3.0, 0.2), c: '#2af0ae', f: 0.9 * seg(t, 2.9, 3.05) * (1 - seg(t, 5.4, 6)) }, { x: p.x, y: p.y, z: p.z + 3, r: 13, c: '#22d8a0', f: 0.75 * seg(t, 5.8, 7.2) * (1 - seg(t, 7.55, 7.7) * (late ? 0 : 0.55)) * (1 - home) }]; if (late) Lm.push({ x: p.x, y: p.y, z: p.z + 6, r: 22, c: '#3affb4', f: (0.5 + 0.9 * (1 - seg(t, CX, CX + 1))) * (1 - home) });
        f.grade(ctx, late ? mix3(NIGHT, WHITE, home) : mix3(WHITE, NIGHT, nt), Lm);
        // the roots
        if (go > 0 && t < 7.2) { f.world(ctx); add(ctx); ctx.lineCap = 'round'; const al = (1 - seg(t, 6.2, 7.2)) * (0.75 + 0.25 * sn(t * 9)); s.V.forEach((P, i) => { const u = cl(go * 1.35 - 0.35 * hs(i * 3.3)), n = Math.floor(u * (P.length - 1)); if (n < 1) return; for (const [w, a, c] of [[0.62, 0.2, '#0fae84'], [0.2, 0.7, '#2af0ae'], [0.07, 1, '#e8fff6']]) { ctx.strokeStyle = c; ctx.globalAlpha = a * al; ctx.lineWidth = w; ctx.beginPath(); for (let j = 0; j <= n; j++) ctx.lineTo(P[j][0], BY(P[j][1], p.z)); ctx.stroke(); } if (u < 1) put(ctx, V.tex('glow', '#7dffd0'), P[n][0], BY(P[n][1], p.z), 1.1, 0, al); }); norm(ctx); }
        if (late) { f.worn1(ctx); f.drawFx(ctx, s.fx); f.world(ctx); const w = seg(t, CX, CX + 1.1); if (w < 1) ring(ctx, p.x, BY(p.y, p.z), 2 + 32 * E.outCubic(w), [[3, 0.2 * (1 - w), '#12c896'], [0.6, 0.8 * (1 - w), '#a8ffe0']]); f.fill(ctx, '#7dffd0', 0.4 * Math.pow(1 - seg(t, CX, CX + 0.35), 2)); f.title(ctx, 9.15); return; }
        this.lay(f, ctx, t, false); this.up(f, ctx, t, false);
        const am = mix3([1, 1, 1], [0.5, 0.62, 0.86], nt); f.you(ctx, { pose: this.pose(f, t), amb: am, lights: [{ p: [s.hand[0], s.hand[1] + 0.4, p.z + 0.4], c: [60, 255, 190], f: 1.5 * seg(t, 2.9, 3.05) * (1 - seg(t, 5.6, 6.2)), r: 5 }, { p: [p.x, p.y + 3, p.z + 6], c: [120, 255, 214], f: 1.0 * seg(t, 5.9, 7), r: 9 }] });
        this.lay(f, ctx, t, true); this.up(f, ctx, t, true); f.drawFx(ctx, s.fx); const hb = hump(t, 2.98, 0.09) + 0.6 * hump(t, 4.38, 0.09); if (hb > 0.01) { f.world(ctx); f.glow(ctx, s.hand[0], s.hand[1], p.z, 6, '#2af0ae', hb * 0.8); } void C;
      },
      // the bones where they lay
      lay(f, ctx, t, front) {
        const s = f.st, p = f.p, n = s.B.st.bk.length || 38, L = []; for (const o of s.R) { const u = sm(seg(t, o.T, o.T + 0.9)), g = 1 - E.inQuad(seg(t, when(o.id, n) - 0.12, when(o.id, n) + 0.1)); if (u <= 0 || g <= 0 || (o.P[0][1] >= p.y) !== front) continue; const sh = 0.05 * seg(t, 4.2, 4.6) * sn(t * 67 + o.T * 40), k = u * g; if (o.v) { const q = o.P[0], z = p.z + 0.32 * k - 0.2; for (const w of [-1, 1]) limb(L, [[q[0] + w * 0.35 + sh, q[1], z], [q[0] + w * 0.12 + sh, q[1], z]], [o.r * 0.95, o.r * 0.75], 6, OLD, { cap: 1 }); limb(L, [[q[0] + sh, q[1], z + o.r * 0.4], [q[0] + sh, q[1] - 0.1, z + o.r * 1.9 * k]], [o.r * 0.4, 0.03], 4, OLD); } else { const Q = o.P.map((q) => [q[0] + sh * Math.max(0, q[2]), q[1], p.z + q[2] - 3.2 * (1 - k)]).filter((q) => q[2] > p.z - 0.12); if (Q.length > 1) limb(L, Q, Q.map((_, i) => o.r * (1 - 0.7 * (i / (Q.length - 1)) * (Q.length / o.P.length))), 5, BONE, { cap: 1 }); } }
        if (!L.length) return; L.sort((a, b) => a.d - b.d); f.world(ctx); paint(ctx, L, null, 0);
      },
      // and getting up
      up(f, ctx, t, front) {
        const s = f.st, p = f.p, st = s.B.st; if (!st.L) return; const n = st.bk.length; f.world(ctx); const M = {};
        for (const g of st.L) { if (!g.F.length) continue; const m = M[g.b] || (M[g.b] = [0, 0, 0]); for (const q of g.F) { m[0] += q.q[0]; m[1] += q.q[1]; m[2]++; } }
        for (const g of st.L) {
          if ((g.b === 'k' ? s.G[1] >= p.y && t < 7.2 ? true : g.y >= p.y : g.y >= p.y) !== front) continue; const T = when(g.b, n), u = seg(t, T, T + (g.b[0] === 'w' ? 0.62 : 0.46)); if (u <= 0) continue; if (u >= 1) { paint(ctx, [g], null, 0); continue; }
          const m = M[g.b], x = m[0] / m[2], y = m[1] / m[2], e = 1 - E.outBack(u), h = hs(g.b.length * 3.7 + (parseInt(g.b.slice(1), 10) || 0) * 1.9 + (g.b.endsWith('-1') ? 5 : 0)), gx = p.x + (x - p.x) * 1.35 + (h - 0.5) * 3, gy = BY(p.y + 1 + 3 * (hs(h * 91) - 0.5), p.z); ctx.save(); ctx.translate(x + (gx - x) * e, y + (gy - y) * e - 2.4 * sn(PI * u) * (1 - u)); ctx.rotate((h - 0.5) * 5 * e); ctx.scale(1 - 0.25 * Math.max(0, e), 1 - 0.25 * Math.max(0, e)); ctx.translate(-x, -y); paint(ctx, [g], null, 0); ctx.restore();
        }
        // the skull is still half in the ground: earth in front of it
        if (front) { const k = seg(t, 0.8, 1.6) * (1 - seg(t, 6.75, 6.95)); if (k > 0) { ctx.save(); ctx.beginPath(); ctx.rect(s.G[0] - 9, BY(s.G[1] + 0.35, p.z), 18, 6); ctx.clip(); flat(ctx, GRAVE(), s.G[0] + 0.5, s.G[1] + 0.5, 3.4, 1, k, p.z); ctx.restore(); } }
        void bone; void PJ;
      },
    };
  }

  // =====================================================================
  // WHITE HOLE — the town goes: all of it, at once, except the piece you are standing on. It is very
  // quiet. Then there is a hole in the dark the size of a pin, and somebody's key falls out of it.
  // Then a coin. Then a letter. Then a bench.
  // =====================================================================
  {
    const WH = SIG.whitehole, { PEARL, HOLE, thing, NAMES, nacre, film, HY, HZ } = WH.parts, CX = 8.7, VOID = [8, 6, 26], RI = 4.7;
    const DROP = [{ v: 0, T: 3.95, x: -1.7, y: 1.7, s: 'tick', r: 0.5 }, { v: 1, T: 4.45, x: 1.3, y: 2.3, s: 'coin', r: 0.42 }, { v: 5, T: 4.85, x: -3.0, y: 0.2, s: 'tick', r: 0.5 }, { v: 2, T: 5.0, x: 0.4, y: 3.2, s: 'tick', r: 0.58 }], LAND = 5.95, BX = 2.75, BY0 = 0.35;
    FILMS.whitehole = {
      dur: 13.4, climax: CX, warm: 2.3, feet: 0.835,
      cues: [[0.35, 'whoosh', 0.45], [0.9, 'whoosh', 0.8], [1.42, 'snuff', 9], [3.2, 'blip'], [3.25, 'shimmer'], ...DROP.map((d) => [d.T + 0.55, d.s, 2]), [5.6, 'whoosh', 1.2], [LAND, 'slam'], [6.75, 'shard', 3], [7.1, 'shard', 5], [7.2, 'swell'], [7.5, 'shard', 7], [7.85, 'shard', 9], [8.45, 'snuff', 4], [CX, 'boom'], [CX + 0.02, 'perfect'], [CX + 0.1, 'whoosh', 0.5], [CX + 0.5, 'bless'], [CX + 0.7, 'whoosh', 0.8]],
      start(f) {
        const s = f.st, p = f.p; f.grab('map', f.wide); s.wi = 0; s.H = [p.x, p.y + HY, p.z + HZ];
        s.E = Array.from({ length: 20 }, (_, i) => [(i / 20) * TAU, RI * (0.9 + 0.22 * hs(i * 3.7))]); s.D = Array.from({ length: 80 }, (_, i) => [hs(i * 2.7), hs(i * 4.9), 0.4 + 1.1 * Math.pow(hs(i * 6.1), 3), hs(i * 8.3) * 6]);
        s.K = Array.from({ length: 11 }, (_, i) => { let a = (i / 11) * TAU + 0.4 * hs(i), x = 0, y = 0; const P = [[0, 0]], l = 0.55 + 0.45 * hs(i * 5.3); for (let j = 0; j < 9; j++) { a += (hs(i * 7 + j * 3) - 0.5) * 1.15; x += cs(a) * l * 0.92; y += sn(a) * l * 0.92; P.push([x, y]); } return P; });
        s.fx = f.fx([
          { at: () => s.H, shape: { k: 'sphere', r: 0.1 }, rate: 14, life: [0.7, 1.3], speed: [0.6, 1.8], dir: 'out', acc: [0, 0, -1.6], tex: 'nacreglint', size: [0.08, 0.34, 0.05], alpha: [0, 1, 0], pick: ['#ffffff', '#ffd8ec', '#d0fff0'], rot: [0, TAU], when: () => (f.t > 3.2 && f.t < 8.4 ? 1 + 3 * seg(f.t, 6.6, 8.2) : 0) },
          { solid: 1, add: 0, at: () => [p.x + BX, p.y + BY0 + 0.4, p.z + 0.1], shape: { k: 'disk', r: 1.4 }, rate: 500, life: [0.5, 0.9], speed: [2, 5], dir: 'out', spread: 0.5, drag: 2, tex: 'gravemist', size: [0.3, 1, 1.3], alpha: [0, 0.8, 0], pick: ['#c8bcd8', '#a89cc0'], when: () => (f.t > LAND && f.t < LAND + 0.1 ? 1 : 0) },
          { solid: 1, add: 0, at: () => s.H, shape: { k: 'fn', fn: () => { const a = Math.random() * TAU, v = [cs(a), sn(a) * 0.7, 0.3 + 0.8 * Math.random()]; return [[0, 0, 0], nrm(v)]; } }, rate: 120, life: [1.2, 2.2], speed: [9, 24], dir: 'out', drag: 0.5, acc: [0, 0, -7], tex: 'lostthing', size: [0.1, 0.6, 0.75, 0.6], sj: [0.7, 1.5], alpha: [0.3, 1, 1, 0], pick: ['#ffffff'], rot: [0, TAU], spin: [-6, 6], when: () => (f.t > CX && f.t < CX + 0.35 ? 1 : 0) },
          { solid: 1, add: 0, at: () => s.H, shape: { k: 'sphere', r: 1.5 }, rate: 190, life: [0.9, 1.8], speed: [7, 20], dir: 'out', drag: 0.7, acc: [0, 0, -8], tex: 'pearldrop', size: [0.14, 0.32, 0.12], sj: [0.4, 1.8], alpha: [1, 1, 0], pick: ['#ffc8e4', '#c4f4e6', '#c4dcff', '#e4d0ff'], when: () => (f.t > CX && f.t < CX + 0.3 ? 1 : 0) },
        ]);
      },
      step(f, dt, t) {
        const s = f.st; f.yaw = turn(f.yaw, SOUTH, Math.min(1, dt * 5)); if (t > 1.5 && s.wi < 16 && f.n % 2 === 0) { if (s.wi & 1) HOLE(s.wi >> 1); else PEARL(s.wi >> 1); s.wi++; }
        if (t < 1.4 && t > 0.4) f.shake = Math.max(f.shake, 0.5 * seg(t, 0.4, 1.3)); if (t > LAND && t < LAND + 0.06) f.shake = 1.4; if (t > 6.8 && t < CX - 0.28) f.shake = Math.max(f.shake, 0.4 * seg(t, 6.8, 8.3));
        if (t >= CX && !f.worn) { f.wear(); f.shake = 2.4; f.inst.st.t = 0.3; }
      },
      cam(f, t) {
        const p = f.p, e = f.end0, a = on(p.x, p.y + 0.5, p.z + 2.6, Math.min(f.H / 14, f.W / 12)), b = on(p.x + 0.4, p.y, p.z + 6.3, Math.min(f.H / 18, f.W / 13)), c = on(p.x, p.y, p.z + 9.4, Math.min(f.H / 24, f.W / 13));
        if (t < CX) return mixCam(mixCam(mixCam(f.from, a, sm(seg(t, 0.2, 1.5))), b, sm(seg(t, 2.7, 3.9))), c, sm(seg(t, 6.6, 8.4)));
        return mixCam(mixCam(Object.assign({}, e, { zoom: e.zoom * 1.16 }), e, E.outCubic(seg(t, CX, CX + 0.9))), f.home, f.going());
      },
      // an outline of the ground that is left: k times the size it ends at
      rim(f, k) { const s = f.st, p = f.p, P = s.E.map(([a, r]) => [p.x + cs(a) * r * k * 1.12, BY(p.y + 0.6 + sn(a) * r * k, p.z)]); return P; },
      pose(f, t) {
        const g = sm(seg(t, 1.4, 1.8)) * (1 - sm(seg(t, 2.9, 3.2))), u = sm(seg(t, 3.15, 3.5)), d = hump(t, LAND + 0.08, 0.16), lb = sm(seg(t, LAND, LAND + 0.2)) * (1 - sm(seg(t, 6.75, 7.05))), dn = sm(seg(t, 4.5, 4.7)) * (1 - sm(seg(t, 5.45, 5.6))), sh = sm(seg(t, 7.2, 8.0)), r = sm(seg(t, 3.4, 3.9)) * (1 - sm(seg(t, 4.3, 4.6)));
        return { headYaw: 1.0 * sn((t - 1.4) * 2.5) * g + 0.85 * lb, look: 0.42 * u * (1 - dn) * (1 - lb) - 0.4 * dn - 0.12 * lb, lean: -0.12 * u * (1 - lb) - 0.1 * sh, dz: 0.55 * d, side: 0, armR: 2.2 * r + 2.55 * sh + 0.5 * d, armRside: -0.1 * r - 0.35 * sh - 0.7 * d, armL: 0.1 + 1.9 * sh + 0.5 * d, armLside: 0.1 + 0.5 * sh + 0.8 * d, legL: 0.12 * lb - 0.25 * sh, legR: -0.1 * lb + 0.25 * sh, roll: -0.12 * lb - 0.1 * d };
      },
      draw(f, ctx, t) {
        const s = f.st, p = f.p, home = f.going(), late = t >= CX, H = s.H, hx = H[0], hy = BY(H[1], H[2]), sk = E.inCubic(seg(t, 0.35, 1.4)), k = lerp(12, 1, sk), gone = seg(t, 0.35, 0.6), back = E.outCubic(seg(t, CX, CX + 1.3)), op = E.outBack(seg(t, 3.2, 3.5)), str = seg(t, 6.6, 8.35), inh = E.inQuad(seg(t, 8.42, CX));
        f.say(ctx, 'it took everything', 1.3, 3.1); f.say(ctx, 'it kept it', 3.7, 5.3); f.say(ctx, 'now it is giving it back', 6.9, 8.6);
        if (gone <= 0) { f.map(ctx, 'first', 1); if (f.pl.map) f.map(ctx, 'map', seg(t, 0, 0.3)); f.you(ctx, { pose: this.pose(f, t) }); return; }
        // nothing, and in the middle of it a bit of the town with you on it
        if (back < 1) {
          f.fill(ctx, A.rgb(VOID)); f.px(ctx); const g = ctx.createRadialGradient(f.W / 2, f.H * 0.45, 0, f.W / 2, f.H * 0.45, f.H * 0.9); g.addColorStop(0, `rgba(58,44,128,${0.5 + 0.3 * str})`); g.addColorStop(1, 'rgba(10,8,34,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, f.W, f.H); add(ctx); for (const q of s.D) { ctx.globalAlpha = (0.25 + 0.3 * sn(t * 1.7 + q[3]) ** 2) * sk; ctx.fillStyle = '#c8c0ff'; const z = (q[2] * f.H) / 420; ctx.fillRect(q[0] * f.W, q[1] * f.H, z, z); } norm(ctx);
          const P = this.rim(f, k), n = P.length, out = (c) => { c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
          if (k < 2.4) { f.world(ctx); const cx = p.x, cy = BY(p.y + 0.6, p.z), al = 1 - seg(k, 1.2, 2.4), M = P.map((q, i) => [cx + (q[0] - cx) * (0.62 + 0.14 * hs(i * 2.3)), cy + (q[1] - cy) * 0.6 + 1.7 + 0.9 * hs(i * 4.1)]), T = [cx + 0.4, cy + 5.6]; for (let i = 0; i < n / 2 + 1; i++) { const a = P[i], b = P[(i + 1) % n], c = M[(i + 1) % n], d = M[i], l = 0.35 + 0.65 * cl(0.5 - (a[0] - cx) / (RI * 2.2) + 0.2 * (hs(i * 9.1) - 0.5)), cc = A.rgb(mix3([30, 20, 46], [128, 92, 96], l), al), c2 = A.rgb(mix3([18, 12, 36], [84, 58, 82], l), al); for (const [Q, w] of [[[a, b, c, d], cc], [[d, c, T], c2]]) { ctx.fillStyle = ctx.strokeStyle = w; ctx.lineWidth = 0.03; ctx.beginPath(); Q.forEach((q) => ctx.lineTo(q[0], q[1])); ctx.closePath(); ctx.fill(); ctx.stroke(); } } }
          f.world(ctx); ctx.save(); out(ctx); ctx.clip(); f.map(ctx, 'map', 1); const lt = 0.9 * op * (0.7 + 0.9 * str) * (1 - 0.7 * inh); f.grade(ctx, mix3(WHITE, [112, 104, 164], sm(seg(t, 0.5, 1.5))), [{ x: p.x, y: p.y + 0.4, z: p.z, flat: 1, r: 6 + 3 * str, c: '#f0dcff', f: lt }]); ctx.restore();
          const rl = 1 - seg(t, 1.35, 1.8); if (rl > 0) { f.world(ctx); add(ctx); for (const [w, a, c] of [[1.6, 0.25, '#7a5cff'], [0.4, 0.8, '#d8c4ff']]) { ctx.strokeStyle = A.rgb(c, a * rl); ctx.lineWidth = w * (0.5 + 0.5 * Math.min(3, k)); out(ctx); ctx.stroke(); } norm(ctx); }
        }
        if (!late) {
          this.hole(f, ctx, t, hx, hy, op, str, inh);
          const L = []; if (t > 5.55) { const u = seg(t, 5.55, LAND), z = lerp(HZ, 0.86, E.inQuad(u)), q = seg(t, LAND, LAND + 0.3), b = 0.16 * sn(q * PI) * (1 - q); thing(L, 'bench', [lerp(p.x, p.x + BX, E.outQuad ? E.outQuad(u) : u), lerp(p.y + HY, p.y + BY0, u), p.z + z + b], -0.16 + 1.6 * (1 - u), 0.5 * (1 - u), 0.5 * (1 - u) + 0.05 * sn(q * 9) * (1 - q), 1.25 * (0.12 + 0.88 * E.outCubic(u)), 1 - seg(u, 0.1, 0.6)); }
          const am = mix3([1, 1, 1], [0.5, 0.47, 0.78], sm(seg(t, 0.6, 1.5))); f.world(ctx); if (t > LAND) A.Char.shadow(ctx, p.x + BX, p.y + BY0, 1.9, 0.3); const land = (d) => { const u = seg(t, d.T, d.T + 0.55), a = t - d.T - 0.55; if (u <= 0) return; const z = a < 0 ? lerp(HZ, 0.15, E.inQuad(u)) : 0.15 + 0.9 * Math.abs(sn(cl(a / 0.6) * PI * 2)) * Math.pow(1 - cl(a / 0.6), 1.6), im = V.tex('lostthing', '#ffffff', d.v), x = lerp(p.x, p.x + d.x, u), y = lerp(p.y + HY, p.y + d.y, u), r = d.r * (0.3 + 0.7 * u), rt = a < 0 ? (1 - u) * 9 : 0.5 * sn(d.x * 5) + 0.8 * (1 - cl(a / 0.6)); f.world(ctx); if (a > 0) { ctx.fillStyle = 'rgba(12,8,36,0.35)'; ctx.beginPath(); ctx.ellipse(x, BY(y, p.z) + 0.1, r * 0.9, r * 0.5, 0, 0, TAU); ctx.fill(); } put(ctx, im, x, BY(y, p.z + z), r, rt, 1, a < 0 ? 1 : 0.8); };
          DROP.filter((d) => d.y < 0.5).forEach(land); f.you(ctx, { pose: this.pose(f, t), amb: am, lights: [{ p: [H[0], H[1] + 3, H[2] - 1], c: [246, 226, 255], f: op * (1.0 + 1.5 * str) * (1 - 0.6 * inh), r: 11 }] }); f.world(ctx); L.sort((a, b) => a.d - b.d); paint(ctx, L, null, 0); DROP.filter((d) => d.y >= 0.5).forEach(land); f.drawFx(ctx, s.fx);
          f.fill(ctx, '#ffffff', 0.0); return;
        }
        // and all of it back again, from the inside out
        const Z = R.cam.zoom, far = (Math.hypot(f.W, f.H) / Z) * 1.05, rr = far * back; f.world(ctx); if (back < 1) { ctx.save(); ctx.beginPath(); ctx.arc(hx, hy, Math.max(0.1, rr), 0, TAU); ctx.clip(); } f.map(ctx, 'map', 1); f.grade(ctx, mix3([124, 114, 170], WHITE, home), [{ x: p.x, y: p.y + HY, z: p.z + HZ, r: 24, c: '#f0dcff', f: (0.6 + 0.9 * (1 - seg(t, CX, CX + 1.2))) * (1 - home) }]); if (back < 1) ctx.restore();
        if (back < 1) { f.world(ctx); add(ctx); for (const [im, q, a] of [[0, 1, 1], [1, 0.9, 0.7], [2, 0.76, 0.45]]) put(ctx, V.tex('whshell', '#ffffff', im), hx, hy, (rr * q) / 0.9, t * (im - 1) * 0.6, a * (1 - back * 0.6)); norm(ctx); }
        f.worn1(ctx);
        // everything that was in there with you, on its way home
        { const L = [], N = f.q < 0.5 ? 10 : 18; for (let i = 0; i < N; i++) { const T = CX + 0.03 + 0.055 * i, u = seg(t, T, T + 1.05); if (u <= 0 || u >= 1) continue; const a = i * 2.4 + 0.5, r = 25 * Math.pow(u, 1.25), v = [cs(a) * r, -sn(a) * S * r, sn(a) * C * r]; thing(L, NAMES[i % NAMES.length], plus(H, plus(v, [0, 0.616, 0.788], 5 * u)), a + u * 3, 0.4 + u * 2, u * 4 * (i % 2 ? 1 : -1), 0.35 + 2.5 * u, 1 - seg(u, 0.05, 0.35)); } if (L.length) { L.sort((q, w) => q.d - w.d); f.world(ctx); paint(ctx, L, null, 0); } }
        f.drawFx(ctx, s.fx); f.fill(ctx, '#fff2fb', 0.75 * Math.pow(1 - seg(t, CX, CX + 0.45), 2)); f.title(ctx, 9.9);
      },
      // a pin-hole; then one with cracks round it
      hole(f, ctx, t, x, y, op, str, inh) {
        if (t < 3.2) return; const s = f.st; f.world(ctx); const sq = 1 - 0.85 * inh, r = (0.2 * op + 0.5 * str) * (1 + 0.1 * sn(t * 13) * (0.3 + str)) * sq, pop = DROP.reduce((a, d) => a + hump(t, d.T, 0.07), 0) + 1.6 * hump(t, 5.55, 0.1); add(ctx);
        if (str > 0) { ctx.lineCap = ctx.lineJoin = 'round'; s.K.forEach((P, i) => { const u = cl(str * 1.3 - 0.3 * hs(i * 2.9)), n = u * (P.length - 1), m = Math.floor(n); if (n < 0.3) return; const c = film(i / 11 + t * 0.1).map((q) => 150 + 105 * q); for (const [w, a, q] of [[0.7, 0.16, c], [0.22, 0.55, c], [0.07, 1, WHITE]]) { ctx.strokeStyle = A.rgb(q, a * sq * (0.8 + 0.2 * sn(t * 21 + i))); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); for (let j = 1; j <= m; j++) ctx.lineTo(x + P[j][0], y + P[j][1]); if (m < P.length - 1) ctx.lineTo(x + lerp(P[m][0], P[m + 1][0], n - m), y + lerp(P[m][1], P[m + 1][1], n - m)); ctx.stroke(); } }); }
        const g = r * 7 + 1.4 * pop; ctx.globalAlpha = 0.75; ctx.drawImage(A.glowSprite('#c8acff'), x - g, y - g, g * 2, g * 2); for (const [a, l] of [[0, 1], [PI / 2, 1.5]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); const q = r * 9 * l * (1 + 0.5 * pop), w = r * 0.55; ctx.globalAlpha = 0.9; ctx.drawImage(V.tex('nacreglint', '#ffffff'), -q, -w * 2, q * 2, w * 4); ctx.restore(); } norm(ctx);
        // what has started to run out of it
        if (str > 0.25) { const L = [], H = s.H; for (let i = 0; i < 3; i++) { const l = 7.5 * E.inQuad(cl(str * 1.5 - 0.45 - 0.12 * i)) * sq; if (l < 0.2) continue; const n = 8, P = Array.from({ length: n + 1 }, (_, j) => { const u = j / n; return [H[0] + (i - 1) * 0.28 * r + 0.4 * sn(u * 5 + t * 2 + i * 2) * u, H[1] + 0.1, H[2] - l * u]; }); limb(L, P, P.map((_, j) => (0.12 + 0.1 * str) * (1 - 0.5 * (j / n)) * (1 + 0.35 * sn(j * 1.4 - t * 9 + i)) * (j === n ? 1.7 : 1)), 5, (a, b, u) => A.rgb(nacre(i * 0.3 + u - t * 0.4, a, b)), { cap: 1, ref: [0, 1, 0] }); } paint(ctx, L, null, 0); }
        const q = Math.max(0.12, r); ctx.drawImage(PEARL((t * 2 | 0) % 8), x - q, y - q, q * 2, q * 2); add(ctx); ctx.globalAlpha = 0.55; ctx.drawImage(V.tex('glow', '#ffffff'), x - q * 1.6, y - q * 1.6, q * 3.2, q * 3.2); norm(ctx);
      },
    };
  }
})();
