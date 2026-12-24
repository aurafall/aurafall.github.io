'use strict';
/* Aurafall — fishing at the lake pier: the fish, their pictures, the rods, and the cast, bite
   and reel. Rolling carries on the whole time; only full-screen cutscenes hold the line still. */
(function () {
  const A = window.A, R = A.R, M = R.M, G3 = R.G, W = A.World, TAU = A.TAU;
  const F = (A.Fishing = {});

  // ================= FISH =================
  // t: rarity 0-5, w: how often it bites, b: only while this weather or time is on, p: base price, cm: size range
  // look: sh shape, h/l half height and length, c [back, body, belly], fin, pat pattern, pc pattern colour
  const f = (id, n, t, w, b, p, cm, d, look) => ({ id, n, t, w, b, p, cm, d, look });
  A.FISH = [
    f('mudlark', 'Mudlark Minnow', 0, 34, null, 6, [5, 12], 'Small, brown, and convinced it is a shark.', { h: 13, l: 34, c: ['#6b5238', '#a88455', '#e2cfa0'], fin: '#8a6a44', pat: 'dots', pc: '#5a4430' }),
    f('coppergill', 'Coppergill', 0, 30, null, 8, [10, 22], 'Tastes of pennies. Do not ask how anyone knows.', { h: 18, l: 36, c: ['#a5552c', '#dd8848', '#ffdba6'], fin: '#c96a35', pat: 'scales', pc: '#a5552c' }),
    f('reedperch', 'Reed Perch', 0, 28, null, 9, [14, 30], 'Its stripes line up with the reeds, if it remembers to stand still.', { h: 19, l: 37, c: ['#47662f', '#86a84c', '#e6e8b4'], fin: '#d97a3a', pat: 'stripes', pc: '#3c5628', spike: 1 }),
    f('oldboot', 'Somebody\'s Boot', 0, 9, null, 1, [26, 31], 'A left one. The right one is still out there.', { sh: 'boot' }),
    f('buttercup', 'Buttercup Bream', 0, 26, 'day', 12, [12, 26], 'Comes up to the surface to sunbathe.', { h: 24, l: 32, c: ['#e0a62c', '#ffd75a', '#fff5cc'], fin: '#ff9f43', pat: 'blush', pc: '#ff8f5a' }),
    f('mossback', 'Mossback Tench', 1, 15, null, 28, [24, 48], 'Older than the pier. A small garden grows on it.', { h: 21, l: 38, c: ['#3f6b3a', '#6f8f4a', '#c9cf94'], fin: '#4f7a40', pat: 'moss', pc: '#8fce5a' }),
    f('plazacarp', 'Plaza Carp', 1, 13, null, 34, [30, 58], 'White and navy, like the tiles. The Spire hums when one is caught.', { sh: 'koi', c: ['#f4f1ea', '#ffffff', '#2c3766'], fin: '#dfe6fb', pat: 'koi', pc: '#2c3766' }),
    f('sunscale', 'Sunscale', 1, 14, 'day', 38, [18, 34], 'Every scale is a tiny mirror. Wear something on your eyes.', { sh: 'flat', c: ['#ff9f2e', '#ffc94a', '#fff0b0'], fin: '#ff7a2e', pat: 'bars', pc: '#ffffff' }),
    f('lantern', 'Lantern Loach', 1, 17, 'night', 36, [14, 28], 'Carries its own light so it can find the other lantern loaches.', { h: 13, l: 40, c: ['#2f3a63', '#5067a8', '#ffe08a'], fin: '#8fa8ff', pat: 'lights', pc: '#ffe58a', whisk: 1 }),
    f('puddle', 'Puddlejumper', 1, 24, 'rain', 40, [8, 16], 'Falls with the rain. Leaves with it too.', { h: 17, l: 28, c: ['#3f7fc4', '#7fc0f2', '#eaf8ff'], fin: '#a9defa', pat: 'drops', pc: '#ffffff', wing: 1 }),
    f('icicle', 'Icicle Smelt', 1, 24, 'snow', 44, [12, 24], 'Rings like a glass when you flick it.', { h: 13, l: 37, c: ['#8fc6ea', '#d3efff', '#ffffff'], fin: '#b6e4ff', pat: 'shards', pc: '#8fc6ea', spike: 1 }),
    f('moonfin', 'Moonfin', 2, 7, 'night', 120, [30, 52], 'Its tail waxes and wanes. This one is nearly full.', { h: 20, l: 34, c: ['#5a63a8', '#aab6f0', '#f2f4ff'], fin: '#dfe4ff', pat: 'moon', pc: '#fff6d0', tail: 'moon' }),
    f('inkeel', 'Blackglass Eel', 2, 6.5, 'night', 130, [60, 110], 'You can see your reflection in it. It is not copying you exactly.', { sh: 'eel', c: ['#12141f', '#2c3150', '#8b7bd6'], fin: '#5a4fb0' }),
    f('thunderpike', 'Thunder Pike', 2, 13, 'rain', 150, [50, 96], 'Strikes twice. In the same place. Out of spite.', { h: 14, l: 43, c: ['#26345e', '#4f6bb8', '#dfe8ff'], fin: '#ffe14d', pat: 'bolt', pc: '#ffe14d', jaw: 1 }),
    f('kiteray', 'Kite Ray', 2, 16, 'windy', 140, [40, 80], 'Most of them are in the sky. This one was tired.', { sh: 'ray', c: ['#3f8f7a', '#8fe0b8', '#f0fff4'], fin: '#ffcf5a' }),
    f('duneskipper', 'Dune Skipper', 2, 16, 'sand', 145, [22, 44], 'Swims in sand just as well. Better, it would tell you.', { h: 18, l: 36, c: ['#a86a30', '#e2b066', '#fff0cc'], fin: '#c98542', pat: 'dunes', pc: '#8f5a28', spike: 1 }),
    f('goldrush', 'Fool\'s Goldfish', 2, 3.6, null, 210, [16, 30], 'Not real gold. Sells as if it were.', { h: 23, l: 29, c: ['#c9891c', '#ffcf3f', '#fff2b0'], fin: '#ffe58a', pat: 'glint', pc: '#ffffff', tail: 'veil' }),
    f('glaciercar', 'Glacier Char', 3, 7, 'snow', 460, [55, 90], 'Frozen for nine hundred years. Woke up in a good mood.', { h: 20, l: 41, c: ['#2f6f9f', '#7fd0ef', '#f0fcff'], fin: '#c9f4ff', pat: 'ice', pc: '#ffffff', spike: 1 }),
    f('cometkoi', 'Comet Koi', 3, 14, 'starfall', 540, [40, 75], 'Every koi that swims up a falling star becomes this.', { sh: 'koi', c: ['#fff3c0', '#fffdf2', '#ff9a3d'], fin: '#ffd76a', pat: 'koi', pc: '#ff7a2e', trail: '#ffcf5a' }),
    f('ribbonfish', 'Aurora Ribbonfish', 3, 14, 'aurora', 560, [90, 180], 'Unspools from the sky on cold nights and lands here by mistake.', { sh: 'eel', c: ['#2fd6a0', '#7dffcf', '#b48cff'], fin: '#b48cff', glow: '#7dffcf', ribbon: 1 }),
    f('bloodpiranha', 'Crimson Piranha', 3, 15, 'crimson', 640, [28, 46], 'Count your fingers. Now count its teeth.', { h: 25, l: 33, c: ['#7a1420', '#c8303c', '#ffb3a0'], fin: '#4a0c16', pat: 'spots', pc: '#5a0e18', teeth: 1, eye: '#ffe14d' }),
    f('pillowpuff', 'Pillow Puffer', 4, 14, 'dream', 2300, [20, 38], 'Falls asleep the moment it is held. So will you.', { sh: 'puff', c: ['#f29ad0', '#ffc6e8', '#fff4fb'], fin: '#c9b8ff', glow: '#ffb8e6' }),
    f('hollowangler', 'Hollow Angler', 4, 14, 'hollow', 2700, [60, 120], 'The light on its head is the last thing the dark left it.', { sh: 'angler', c: ['#1a1428', '#3a2c5a', '#6a4fa0'], fin: '#2a1f44', glow: '#b07bff' }),
    f('missingfish', 'fish_024.png', 4, 15, 'fracture', 6400, [0, 404], 'The picture for this fish could not be found. The fish could.', { sh: 'glitch', h: 20, l: 35, c: ['#111418', '#19e3a0', '#e83d84'], fin: '#19e3a0', pat: 'none' }),
    f('voidcalf', 'Void Whale Calf', 5, 15, 'cosmic', 24000, [300, 480], 'Its mother is the dark bit between two stars. Put it back when you are done.', { sh: 'whale', c: ['#120e34', '#2a2170', '#6f5be0'], fin: '#1c1650', glow: '#8f7bff' }),
    f('oldking', 'The Old King', 5, 0.16, null, 15000, [140, 220], 'Eighty years in this lake. It let you win.', { sh: 'king', h: 25, l: 41, c: ['#3f5a4a', '#7f9a72', '#e8dfb0'], fin: '#c9a24a', pat: 'scales', pc: '#4a6650' }),
  ];
  A.FISHES = {};
  A.FISH.forEach((x) => (A.FISHES[x.id] = x));
  // the boot is a joke, not a species
  F.species = A.FISH.filter((x) => x.id !== 'oldboot');

  // ================= RODS =================
  // speed: quicker bites, luck: rarer fish, grip: wider mark, line: slips allowed
  A.RODS = [
    { id: 'drift', n: 'Driftwood Rod', speed: 0, luck: 0, grip: 0, line: 3, c: ['#8a6a48', '#6a4a30', '#c9b48e'], d: 'A stick, a string, and hope.' },
    { id: 'willow', n: 'Willow Rod', speed: 0.15, luck: 0.25, grip: 0.12, line: 3, c: ['#7f9a4a', '#4f6a2f', '#e0e8a8'], d: 'Bends almost in half and never snaps.', recipe: { coins: 900, mats: { clover: 6 } } },
    { id: 'copper', n: 'Copperline Rod', speed: 0.3, luck: 0.5, grip: 0.2, line: 4, c: ['#c97a44', '#7a3f22', '#ffd0a0'], d: 'Wound with wire that hums when something is near.', recipe: { coins: 5000, mats: { glimmer: 12, embergrain: 4 } } },
    { id: 'frost', n: 'Frostline Rod', speed: 0.4, luck: 0.9, grip: 0.3, line: 4, c: ['#9fdcff', '#4a86b8', '#ffffff'], d: 'The line freezes where it touches the water. Fish find it interesting.', recipe: { coins: 18000, mats: { frostpetal: 8, dewpearl: 10 } } },
    { id: 'star', n: 'Starhook Rod', speed: 0.55, luck: 1.5, grip: 0.4, line: 5, c: ['#2c3b7a', '#ffe08a', '#fff6c8'], d: 'The hook is a piece of a fallen star. Rare things swim toward it.', recipe: { coins: 60000, mats: { starshard: 8, moonsilk: 8 } } },
    { id: 'king', n: 'The King\'s Rod', speed: 0.7, luck: 2.4, grip: 0.5, line: 5, c: ['#e8c76a', '#3f5a4a', '#fff2c0'], d: 'Left at the end of the pier the morning you finished the log.', log: 1 },
  ];
  A.ROD = {};
  A.RODS.forEach((r) => (A.ROD[r.id] = r));

  // rewards for filling the log
  F.MILES = [
    { n: 5, coins: 1200, pots: { lucky: 3 } },
    { n: 10, coins: 4000, pots: { oracle: 1 } },
    { n: 15, coins: 12000, mats: { starshard: 4, moonsilk: 4 } },
    { n: 20, coins: 30000, pots: { oracle: 2 } },
    { n: 25, coins: 80000, rod: 'king' },
  ];

  // ================= PICTURES =================
  const OUT = '#171a26';
  const col = (c, k) => A.rgb(A.mul(c, k));
  const eye = (c, x, y, r, iris) => {
    c.fillStyle = iris || '#ffffff'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.lineWidth = 1.8; c.strokeStyle = OUT; c.stroke();
    c.fillStyle = '#12141d'; c.beginPath(); c.arc(x + r * 0.2, y, r * 0.56, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x + r * 0.42, y - r * 0.32, r * 0.22, 0, TAU); c.fill();
  };
  const poly = (c, pts, fill, lw = 3) => {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = OUT; c.stroke(); }
  };
  const fan = (c, x, y, a, spread, r, n, fill) => { // a ribbed fin
    c.beginPath(); c.moveTo(x, y);
    for (let i = 0; i <= n; i++) { const q = a - spread + (2 * spread * i) / n, k = i % 2 ? 0.86 : 1; c.lineTo(x + Math.cos(q) * r * k, y + Math.sin(q) * r * k); }
    c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = 2.6; c.strokeStyle = OUT; c.stroke();
    c.lineWidth = 1; c.strokeStyle = 'rgba(20,20,40,0.35)';
    for (let i = 1; i < n; i++) { const q = a - spread + (2 * spread * i) / n; c.beginPath(); c.moveTo(x + Math.cos(q) * r * 0.25, y + Math.sin(q) * r * 0.25); c.lineTo(x + Math.cos(q) * r * 0.78, y + Math.sin(q) * r * 0.78); c.stroke(); }
  };
  const PAT = {
    none() {},
    dots(c, L) { c.fillStyle = L.pc; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(34 + i * 6, 45 - (i % 2) * 3.4, 1.7, 0, TAU); c.fill(); } },
    spots(c, L) { c.fillStyle = L.pc; for (const [x, y, r] of [[34, 42, 4], [46, 36, 3.2], [54, 46, 4.4], [42, 53, 3], [64, 38, 2.6]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } },
    scales(c, L) { c.strokeStyle = L.pc; c.lineWidth = 1.3; c.globalAlpha = 0.6; for (let r = 0; r < 6; r++) for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(28 + i * 6.4 + (r % 2) * 3.2, 32 + r * 6, 3.5, -1.3, 1.3); c.stroke(); } c.globalAlpha = 1; },
    stripes(c, L) { c.fillStyle = L.pc; for (let i = 0; i < 5; i++) { const x = 30 + i * 9; c.beginPath(); c.moveTo(x, 22); c.quadraticCurveTo(x + 5, 40, x + 0.5, 58); c.lineTo(x + 3.6, 58); c.quadraticCurveTo(x + 8, 40, x + 4.4, 22); c.fill(); } },
    bars(c, L) { c.fillStyle = L.pc; for (const x of [37, 53]) { c.beginPath(); c.moveTo(x, 10); c.quadraticCurveTo(x + 7, 50, x, 90); c.lineTo(x + 6, 90); c.quadraticCurveTo(x + 13, 50, x + 6, 10); c.fill(); } },
    blush(c, L) { c.fillStyle = L.pc; c.globalAlpha = 0.55; c.beginPath(); c.arc(67, 56, 6.5, 0, TAU); c.fill(); c.globalAlpha = 1; c.fillStyle = '#ffffff'; for (const [x, y] of [[36, 42], [46, 36], [44, 52], [54, 45]]) { for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; c.beginPath(); c.arc(x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 1.5, 0, TAU); c.fill(); } } },
    moss(c, L) { c.fillStyle = L.pc; for (const [x, y, r] of [[36, 32, 7], [46, 28, 8], [57, 31, 6], [30, 39, 5]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.fillStyle = '#ffb3d0'; for (const [x, y] of [[41, 29], [53, 28]]) { c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill(); } },
    lights(c, L) { c.fillStyle = L.pc; for (let i = 0; i < 6; i++) { c.globalAlpha = 0.35; c.beginPath(); c.arc(28 + i * 8, 54, 4.2, 0, TAU); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(28 + i * 8, 54, 2, 0, TAU); c.fill(); } },
    drops(c, L) { c.fillStyle = L.pc; for (const [x, y] of [[36, 46], [46, 40], [54, 52]]) { c.beginPath(); c.moveTo(x, y - 6); c.quadraticCurveTo(x + 4, y, x, y + 2.6); c.quadraticCurveTo(x - 4, y, x, y - 6); c.fill(); } },
    shards(c, L) { c.fillStyle = L.pc; for (let i = 0; i < 6; i++) { const x = 28 + i * 7; c.beginPath(); c.moveTo(x, 50); c.lineTo(x + 4, 42); c.lineTo(x + 6, 52); c.fill(); } },
    moon(c, L) { c.fillStyle = L.pc; c.beginPath(); c.arc(47, 47, 8.5, 0, TAU); c.fill(); c.fillStyle = L.c[1]; c.beginPath(); c.arc(51.5, 45, 7.4, 0, TAU); c.fill(); c.fillStyle = L.pc; for (const [x, y] of [[33, 40], [62, 40], [36, 55]]) { c.fillRect(x, y, 2, 2); } },
    bolt(c, L) { c.fillStyle = L.pc; c.beginPath(); c.moveTo(20, 50); c.lineTo(38, 42); c.lineTo(36, 49); c.lineTo(56, 41); c.lineTo(53, 48); c.lineTo(76, 44); c.lineTo(50, 55); c.lineTo(52, 49); c.lineTo(32, 56); c.lineTo(35, 50); c.closePath(); c.fill(); },
    dunes(c, L) { c.strokeStyle = L.pc; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(20, 40 + i * 6); for (let j = 0; j < 5; j++) c.quadraticCurveTo(26 + j * 12, 35 + i * 6, 32 + j * 12, 40 + i * 6); c.stroke(); } },
    glint(c, L) { c.fillStyle = L.pc; for (const [x, y, r] of [[40, 42, 7], [58, 50, 5], [46, 57, 4]]) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = i % 2 ? r * 0.25 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); } },
    ice(c, L) { c.fillStyle = L.pc; c.globalAlpha = 0.85; for (const p of [[26, 47, 36, 36, 41, 50], [40, 38, 52, 32, 52, 46], [56, 52, 64, 42, 69, 54], [40, 58, 50, 52, 55, 62]]) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.lineTo(p[4], p[5]); c.fill(); } c.globalAlpha = 1; },
  };
  const bodyPath = (c, L) => {
    const x0 = 50 - L.l, x1 = 50 + L.l * 0.98, h = L.h;
    c.beginPath(); c.moveTo(x1, 51);
    c.bezierCurveTo(x1 - L.l * 0.22, 50 - h * 0.98, 50 - L.l * 0.1, 50 - h * 1.28, x0 + 8, 50 - h * 0.18);
    c.lineTo(x0 + 8, 50 + h * 0.18);
    c.bezierCurveTo(50 - L.l * 0.1, 50 + h * 1.2, x1 - L.l * 0.25, 50 + h * 1.05, x1, 51); c.closePath();
  };
  const SH = {
    std(c, L, t) {
      const x0 = 50 - L.l, x1 = 50 + L.l * 0.98, h = L.h, wag = Math.sin(t * 4) * 2.4;
      // tail
      if (L.tail === 'moon') { c.beginPath(); c.arc(x0 + 1, 50 + wag * 0.4, h * 0.95, 1.25, TAU - 1.25); c.arc(x0 + 9, 50 + wag * 0.4, h * 0.84, TAU - 1.6, 1.6, true); c.closePath(); c.fillStyle = L.fin; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke(); }
      else if (L.tail === 'veil') { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x0 + 10, 50); c.bezierCurveTo(x0 - 4, 50 + s * 6, x0 - 14, 50 + s * 22 + wag, x0 - 10, 50 + s * 34 + wag); c.bezierCurveTo(x0 + 2, 50 + s * 26, x0 + 8, 50 + s * 16, x0 + 12, 50 + s * 3); c.closePath(); c.fillStyle = L.fin; c.fill(); c.lineWidth = 2.8; c.strokeStyle = OUT; c.stroke(); } }
      else { const th = Math.max(15, h * 0.95); poly(c, [x0 + 11, 50, x0 - 8, 50 - th + wag, x0 - 2, 50 + wag * 0.6, x0 - 8, 50 + th + wag], L.fin); c.lineWidth = 1.1; c.strokeStyle = 'rgba(20,20,40,0.35)'; for (const s of [-1, 1]) for (const k of [0.35, 0.65]) { c.beginPath(); c.moveTo(x0 + 6, 50 + s * k * 4); c.lineTo(x0 - 4, 50 + s * th * k + wag); c.stroke(); } }
      // back and belly fins
      if (L.spike) { const p = [50 + L.l * 0.36, 50 - h * 0.7]; for (let i = 0; i < 4; i++) { p.push(50 + L.l * (0.26 - i * 0.24), 50 - h * 1.05 - 13 + i * 2.2, 50 + L.l * (0.14 - i * 0.24), 50 - h * 0.92); } p.push(50 - L.l * 0.6, 50 - h * 0.4); poly(c, p, L.fin); }
      else { c.beginPath(); c.moveTo(50 + L.l * 0.3, 50 - h * 0.7); c.quadraticCurveTo(50 + L.l * 0.05, 50 - h - 16, 50 - L.l * 0.42, 50 - h * 0.9 - 7); c.quadraticCurveTo(50 - L.l * 0.34, 50 - h * 0.7, 50 - L.l * 0.44, 50 - h * 0.45); c.closePath(); c.fillStyle = L.fin; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke(); }
      poly(c, [50 + L.l * 0.1, 50 + h * 0.75, 50 - L.l * 0.14, 50 + h + 9, 50 - L.l * 0.24, 50 + h * 0.6], L.fin);
      poly(c, [50 - L.l * 0.36, 50 + h * 0.5, 50 - L.l * 0.62, 50 + h * 0.6 + 8, 50 - L.l * 0.62, 50 + h * 0.3], L.fin);
      if (L.wing) fan(c, 52, 40, -2.2 + Math.sin(t * 6) * 0.2, 0.5, 27, 6, L.fin);
      if (L.whisk) { c.lineWidth = 1.8; c.strokeStyle = OUT; for (const a of [0.5, 0.9]) { c.beginPath(); c.moveTo(x1 - 3, 54); c.quadraticCurveTo(x1 + 5, 58, x1 + 4 - a * 6, 60 + a * 9); c.stroke(); } }
      // body
      bodyPath(c, L); c.save(); c.fillStyle = L.c[1]; c.fill(); c.clip();
      c.fillStyle = L.c[2]; c.beginPath(); c.ellipse(52, 50 + h * 1.05, L.l * 0.95, h * 0.82, 0, 0, TAU); c.fill();
      c.fillStyle = L.c[0]; c.beginPath(); c.ellipse(48, 50 - h * 1.2, L.l * 1.1, h * 0.86, 0.04, 0, TAU); c.fill();
      (PAT[L.pat] || PAT.none)(c, L, t);
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(54, 50 - h * 0.42, L.l * 0.42, h * 0.11, -0.04, 0, TAU); c.fill();
      c.fillStyle = 'rgba(16,18,40,0.2)'; c.beginPath(); c.ellipse(46, 50 + h * 1.18, L.l * 1.1, h * 0.42, 0, 0, TAU); c.fill();
      c.restore(); bodyPath(c, L); c.lineWidth = 3.2; c.strokeStyle = OUT; c.stroke();
      // gill, side fin, mouth
      c.lineWidth = 2; c.strokeStyle = 'rgba(20,20,40,0.55)'; c.beginPath(); c.arc(x1 - L.l * 0.62, 50, h * 0.62, -1.0, 1.0); c.stroke();
      fan(c, x1 - L.l * 0.66, 53, Math.PI - 0.35 + Math.sin(t * 5) * 0.12, 0.42, 12, 4, L.fin);
      if (L.teeth) { c.fillStyle = '#3a0a12'; c.beginPath(); c.moveTo(x1 + 1, 52); c.lineTo(x1 - 15, 57); c.lineTo(x1 - 5, 64); c.closePath(); c.fill(); c.lineWidth = 2; c.strokeStyle = OUT; c.stroke(); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x1 - 1 - i * 3.6, 53 + i * 1.1); c.lineTo(x1 - 4.4 - i * 3.6, 54.2 + i * 1.1); c.lineTo(x1 - 2.6 - i * 3, 58.6 + i * 0.4); c.fill(); } }
      else if (L.jaw) { poly(c, [x1 - 8, 46, x1 + 8, 50, x1 - 2, 53, x1 + 6, 56, x1 - 9, 57], L.c[1], 2.6); }
      else { c.lineWidth = 2; c.strokeStyle = OUT; c.beginPath(); c.moveTo(x1 - 1, 52.5); c.quadraticCurveTo(x1 - 6, 56, x1 - 9, 54.6); c.stroke(); }
      eye(c, x1 - L.l * 0.33, 50 - h * 0.24, Math.max(3.8, h * 0.23), L.eye);
    },
    flat(c, L, t) {
      const w = Math.sin(t * 3) * 1.5;
      poly(c, [24, 50, 6, 32 + w, 12, 50, 6, 68 + w], L.fin);
      c.beginPath(); c.moveTo(66, 24); c.quadraticCurveTo(44, 2, 26, 6); c.quadraticCurveTo(34, 22, 30, 36); c.closePath(); c.fillStyle = L.fin; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
      c.beginPath(); c.moveTo(66, 76); c.quadraticCurveTo(44, 98, 26, 94); c.quadraticCurveTo(34, 78, 30, 64); c.closePath(); c.fillStyle = L.fin; c.fill(); c.stroke();
      const b = () => { c.beginPath(); c.moveTo(92, 52); c.bezierCurveTo(78, 24, 44, 12, 20, 46); c.lineTo(20, 54); c.bezierCurveTo(44, 88, 78, 78, 92, 52); c.closePath(); };
      b(); c.save(); c.fillStyle = L.c[1]; c.fill(); c.clip(); c.fillStyle = L.c[2]; c.beginPath(); c.ellipse(60, 78, 36, 20, 0, 0, TAU); c.fill(); c.fillStyle = L.c[0]; c.beginPath(); c.ellipse(52, 17, 40, 14, 0.1, 0, TAU); c.fill(); PAT[L.pat](c, L); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(58, 34, 15, 2.6, 0.1, 0, TAU); c.fill(); c.restore(); b(); c.lineWidth = 3.2; c.strokeStyle = OUT; c.stroke();
      fan(c, 62, 56, Math.PI - 0.3, 0.42, 14, 4, L.fin); eye(c, 77, 45, 5); c.lineWidth = 2; c.beginPath(); c.moveTo(91, 54); c.lineTo(85, 57); c.stroke();
    },
    // seen from above, like a koi under the pier
    koi(c, L, t) {
      const w = Math.sin(t * 3) * 3;
      c.save(); c.translate(50, 50); c.rotate(-0.5); c.translate(-50, -50);
      if (L.trail) { const g = c.createLinearGradient(-4, 0, 44, 0); g.addColorStop(0, A.rgb(L.trail, 0)); g.addColorStop(1, A.rgb(L.trail, 0.75)); c.fillStyle = g; c.beginPath(); c.moveTo(-6, 40 + w); c.lineTo(36, 38); c.lineTo(36, 62); c.lineTo(-6, 60 + w); c.fill(); }
      c.globalAlpha = 0.92;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(24, 50); c.bezierCurveTo(12, 50 + s * 4, 4, 50 + s * 12 + w, 1, 50 + s * 19 + w); c.bezierCurveTo(12, 50 + s * 18, 22, 50 + s * 12, 28, 50 + s * 3); c.closePath(); c.fillStyle = L.fin; c.fill(); c.lineWidth = 2.6; c.strokeStyle = OUT; c.stroke(); fan(c, 66, 50 + s * 11, s * 1.95, 0.55, 20, 5, L.fin); fan(c, 44, 50 + s * 10, s * 2.2, 0.4, 12, 3, L.fin); }
      c.globalAlpha = 1;
      const b = () => { c.beginPath(); c.moveTo(93, 50); c.bezierCurveTo(88, 36, 66, 33, 46, 38); c.bezierCurveTo(34, 41, 26, 46, 20, 49 + w * 0.4); c.lineTo(20, 51 + w * 0.4); c.bezierCurveTo(26, 54, 34, 59, 46, 62); c.bezierCurveTo(66, 67, 88, 64, 93, 50); c.closePath(); };
      b(); c.save(); c.fillStyle = L.c[1]; c.fill(); c.clip(); c.fillStyle = L.c[0]; c.fillRect(0, 56, 100, 20);
      c.fillStyle = L.pc; for (const [x, y, r, q] of [[78, 46, 10, 7], [56, 55, 11, 8], [38, 47, 8, 6]]) { c.beginPath(); c.ellipse(x, y, r, q, 0.4, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(28, 49, 46, 1.6); c.restore(); b(); c.lineWidth = 3.2; c.strokeStyle = OUT; c.stroke();
      c.fillStyle = '#12141d'; for (const s of [-1, 1]) { c.beginPath(); c.arc(84, 50 + s * 6.4, 2.3, 0, TAU); c.fill(); } c.lineWidth = 1.6; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(91, 50 + s * 3); c.quadraticCurveTo(97, 50 + s * 5, 96, 50 + s * 9); c.stroke(); }
      c.restore();
    },
    eel(c, L, t) {
      const P = []; for (let i = 0; i <= 26; i++) { const u = i / 26; P.push([10 + u * 74, 50 + Math.sin(u * 7.4 + t * 2.4) * (17 - u * 5), 1 - Math.abs(u - 0.62) * 0.55 - (u < 0.2 ? (0.2 - u) * 3 : 0)]); }
      const run = (lw, st) => { c.strokeStyle = st; c.lineCap = 'round'; for (let i = 0; i < 26; i++) { c.lineWidth = Math.max(1.5, lw(P[i][2])); c.beginPath(); c.moveTo(P[i][0], P[i][1]); c.lineTo(P[i + 1][0], P[i + 1][1]); c.stroke(); } };
      if (L.ribbon) { c.globalAlpha = 0.85; for (const s of [-1, 1]) { c.beginPath(); P.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1] + s * 3)); for (let i = 26; i >= 0; i--) c.lineTo(P[i][0] - 3, P[i][1] + s * (13 + Math.sin(i * 1.3 + t * 5) * 3)); c.closePath(); const g = c.createLinearGradient(10, 0, 84, 0); g.addColorStop(0, L.c[2]); g.addColorStop(0.5, '#6fd8ff'); g.addColorStop(1, L.c[0]); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = OUT; c.stroke(); } c.globalAlpha = 1; }
      else run((k) => 21 * k, L.fin);
      run((k) => 17 * k, OUT); run((k) => 11.5 * k, L.c[1]); run((k) => 4.6 * k, L.ribbon ? '#f4fff8' : L.c[0]);
      if (!L.ribbon) { c.fillStyle = L.c[2]; for (let i = 3; i < 25; i += 3) { c.beginPath(); c.arc(P[i][0], P[i][1] + 1, 1.3, 0, TAU); c.fill(); } }
      const h = P[26]; c.fillStyle = L.c[1]; c.beginPath(); c.ellipse(h[0] + 4, h[1], 10, 8, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke(); eye(c, h[0] + 6, h[1] - 2.4, 3.2, L.ribbon ? '#fff' : '#c9b8ff');
    },
    ray(c, L, t) {
      const w = Math.sin(t * 2.6) * 4;
      c.lineWidth = 5; c.strokeStyle = OUT; c.lineCap = 'round'; c.beginPath(); c.moveTo(50, 62); c.bezierCurveTo(50, 78, 62 + w, 80, 56 + w, 96); c.stroke(); c.lineWidth = 2.4; c.strokeStyle = L.fin; c.stroke();
      for (const [u, s] of [[0.5, 1], [0.8, -1]]) poly(c, [55 + w * u, 70 + u * 22, 55 + w * u + s * 8, 66 + u * 22, 55 + w * u + s * 7, 75 + u * 22], L.fin, 2);
      const b = () => { c.beginPath(); c.moveTo(50, 12); c.quadraticCurveTo(70, 26, 96, 42 + w); c.quadraticCurveTo(76, 52, 50, 74); c.quadraticCurveTo(24, 52, 4, 42 + w); c.quadraticCurveTo(30, 26, 50, 12); c.closePath(); };
      b(); c.save(); c.fillStyle = L.c[1]; c.fill(); c.clip(); c.fillStyle = L.c[0]; c.beginPath(); c.moveTo(50, 12); c.lineTo(96, 42 + w); c.lineTo(50, 44); c.fill(); c.beginPath(); c.moveTo(50, 44); c.lineTo(4, 42 + w); c.lineTo(50, 74); c.fill(); c.strokeStyle = L.c[2]; c.lineWidth = 2; c.beginPath(); c.moveTo(50, 12); c.lineTo(50, 74); c.moveTo(4, 42 + w); c.lineTo(50, 44); c.lineTo(96, 42 + w); c.stroke(); c.restore(); b(); c.lineWidth = 3.2; c.strokeStyle = OUT; c.stroke();
      eye(c, 43, 25, 3.4); eye(c, 57, 25, 3.4);
    },
    puff(c, L, t) {
      const q = 1 + Math.sin(t * 1.6) * 0.03;
      poly(c, [18, 52, 4, 40, 8, 53, 4, 66], L.fin); fan(c, 50, 24, -1.9, 0.5, 18, 5, L.fin);
      for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = 33 * q; c.fillStyle = L.c[2]; c.beginPath(); c.moveTo(51 + Math.cos(a - 0.1) * r, 53 + Math.sin(a - 0.1) * r); c.lineTo(51 + Math.cos(a) * (r + 7), 53 + Math.sin(a) * (r + 7)); c.lineTo(51 + Math.cos(a + 0.1) * r, 53 + Math.sin(a + 0.1) * r); c.closePath(); c.fill(); c.lineWidth = 2; c.strokeStyle = OUT; c.stroke(); }
      c.beginPath(); c.arc(51, 53, 34 * q, 0, TAU); c.save(); c.fillStyle = L.c[1]; c.fill(); c.clip(); c.fillStyle = L.c[2]; c.beginPath(); c.ellipse(54, 80, 34, 20, 0, 0, TAU); c.fill(); c.fillStyle = L.c[0]; c.beginPath(); c.ellipse(46, 18, 36, 14, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.6; c.setLineDash([4, 3]); c.beginPath(); c.arc(51, 53, 27, 2.4, 5.6); c.stroke(); c.setLineDash([]); c.restore(); c.beginPath(); c.arc(51, 53, 34 * q, 0, TAU); c.lineWidth = 3.2; c.strokeStyle = OUT; c.stroke();
      c.lineWidth = 2.8; c.lineCap = 'round'; for (const x of [58, 76]) { c.beginPath(); c.arc(x, 45, 4.6, 0.3, Math.PI - 0.3); c.stroke(); } c.fillStyle = '#ff8fb8'; c.globalAlpha = 0.7; for (const x of [53, 80]) { c.beginPath(); c.arc(x, 55, 3.8, 0, TAU); c.fill(); } c.globalAlpha = 1; c.beginPath(); c.arc(67, 56, 3, 0, TAU); c.fillStyle = '#b04a7a'; c.fill(); c.lineWidth = 2; c.stroke();
      fan(c, 38, 58, 2.6, 0.45, 13, 4, L.fin); c.font = '700 11px sans-serif'; c.fillStyle = '#fff'; c.fillText('z', 82, 24 - Math.sin(t) * 2); c.font = '700 8px sans-serif'; c.fillText('z', 90, 15 - Math.sin(t + 1) * 2);
    },
    angler(c, L, t) {
      poly(c, [18, 52, 2, 34, 8, 54, 3, 74], L.fin); poly(c, [56, 24, 44, 8, 40, 20, 28, 12, 30, 32], L.fin);
      const lx = 88 + Math.sin(t * 1.6) * 2, ly = 20 + Math.cos(t * 1.3) * 2;
      c.lineWidth = 3; c.strokeStyle = OUT; c.beginPath(); c.moveTo(60, 26); c.quadraticCurveTo(76, 2, lx, ly); c.stroke();
      const g = c.createRadialGradient(lx, ly, 0, lx, ly, 18); g.addColorStop(0, 'rgba(214,190,255,0.95)'); g.addColorStop(0.35, 'rgba(176,123,255,0.5)'); g.addColorStop(1, 'rgba(176,123,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(lx, ly, 18, 0, TAU); c.fill(); c.fillStyle = '#f4eaff'; c.beginPath(); c.arc(lx, ly, 4.4, 0, TAU); c.fill(); c.lineWidth = 2; c.stroke();
      const b = () => { c.beginPath(); c.moveTo(90, 40); c.bezierCurveTo(76, 16, 34, 16, 16, 46); c.lineTo(16, 60); c.bezierCurveTo(30, 92, 74, 92, 88, 72); c.lineTo(66, 58); c.closePath(); };
      b(); c.save(); c.fillStyle = L.c[1]; c.fill(); c.clip(); c.fillStyle = L.c[0]; c.beginPath(); c.ellipse(46, 22, 42, 15, 0, 0, TAU); c.fill(); c.fillStyle = L.c[2]; c.globalAlpha = 0.6; c.beginPath(); c.ellipse(52, 90, 34, 14, 0, 0, TAU); c.fill(); c.globalAlpha = 1; c.fillStyle = '#c9a2ff'; for (const [x, y] of [[30, 48], [38, 60], [30, 66], [44, 38], [46, 72]]) { c.beginPath(); c.arc(x, y, 1.6, 0, TAU); c.fill(); } c.restore(); b(); c.lineWidth = 3.2; c.strokeStyle = OUT; c.stroke();
      c.fillStyle = '#e83d84'; c.globalAlpha = 0.28; c.beginPath(); c.moveTo(88, 44); c.lineTo(66, 58); c.lineTo(86, 70); c.fill(); c.globalAlpha = 1;
      c.fillStyle = '#f2ecff'; for (let i = 0; i < 5; i++) { const x = 86 - i * 4.4, y = 42 + i * 3.4; c.beginPath(); c.moveTo(x + 2, y - 1); c.lineTo(x - 2.6, y + 2.6); c.lineTo(x + 0.6, y + 8 - i); c.fill(); c.beginPath(); c.moveTo(85 - i * 4.2, 70 - i * 2.6); c.lineTo(81 - i * 4.2, 67.4 - i * 2.6); c.lineTo(83.6 - i * 4, 62 - i * 1.6); c.fill(); }
      eye(c, 66, 38, 5.4, '#d6beff'); fan(c, 42, 62, 2.7, 0.45, 13, 4, L.fin);
    },
    glitch(c, L, t) {
      const cv = SH.glitch.cv || (SH.glitch.cv = document.createElement('canvas')); cv.width = cv.height = 100;
      const g = cv.getContext('2d'); g.lineJoin = 'round'; SH.std(g, Object.assign({}, L, { c: ['#0c0e14', '#1f2530', '#39424f'], fin: '#2a323e', eye: '#19e3a0' }), t);
      const T = Math.floor(t * 5);
      for (const [cc, dx] of [['#e83d84', -3], ['#19e3a0', 3]]) { const m = SH.glitch.m || (SH.glitch.m = document.createElement('canvas')); m.width = m.height = 100; const q = m.getContext('2d'); q.drawImage(cv, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = cc; q.fillRect(0, 0, 100, 100); c.globalAlpha = 0.8; c.drawImage(m, dx, 0); } c.globalAlpha = 1;
      for (let i = 0; i < 10; i++) { const o = A.hash(i * 3.3 + T) > 0.68 ? (A.hash(i + T * 7) - 0.5) * 22 : 0; c.drawImage(cv, 0, i * 10, 100, 10, o, i * 10, 100, 10); }
      for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { if (A.hash(i * 5 + j * 9 + T) < 0.4) continue; c.fillStyle = (i + j) % 2 ? '#ff2fe0' : '#0b0b10'; c.fillRect(34 + i * 4, 44 + j * 4, 4, 4); }
      c.fillStyle = '#19e3a0'; c.font = '700 8px monospace'; c.fillText('404', 40, 92);
    },
    whale(c, L, t) {
      const w = Math.sin(t * 1.8) * 3;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(18, 46 + w); c.bezierCurveTo(10, 40 + s * 4 + w, 2, 34 + s * 12 + w, 2, 28 + s * 17 + w); c.bezierCurveTo(12, 34 + s * 10 + w, 20, 40 + s * 4 + w, 24, 46 + w); c.closePath(); c.fillStyle = L.fin; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke(); }
      const b = () => { c.beginPath(); c.moveTo(95, 52); c.bezierCurveTo(94, 26, 64, 22, 44, 30); c.bezierCurveTo(32, 35, 24, 42, 16, 44 + w); c.lineTo(16, 48 + w); c.bezierCurveTo(30, 60, 44, 78, 66, 76); c.bezierCurveTo(84, 75, 95, 66, 95, 52); c.closePath(); };
      b(); c.save(); c.fillStyle = L.c[0]; c.fill(); c.clip();
      const g = c.createLinearGradient(30, 20, 80, 80); g.addColorStop(0, L.c[0]); g.addColorStop(0.55, L.c[1]); g.addColorStop(1, L.c[2]); c.fillStyle = g; c.fillRect(0, 0, 100, 100);
      c.fillStyle = 'rgba(255,140,214,0.35)'; c.beginPath(); c.ellipse(58, 44, 24, 7, -0.4, 0, TAU); c.fill(); c.fillStyle = 'rgba(110,220,255,0.3)'; c.beginPath(); c.ellipse(44, 52, 16, 5, 0.5, 0, TAU); c.fill();
      for (let i = 0; i < 34; i++) { c.fillStyle = i % 6 ? '#fff' : '#ffe39a'; c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + i * 2); const q = i % 7 ? 1 : 2; c.fillRect(20 + A.hash(i * 3.1) * 74, 26 + A.hash(i * 7.7) * 46, q, q); } c.globalAlpha = 1;
      c.strokeStyle = 'rgba(220,214,255,0.7)'; c.lineWidth = 1.5; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(92 - i * 2, 62 + i * 3); c.quadraticCurveTo(72, 66 + i * 3, 52, 62 + i * 3); c.stroke(); } c.restore(); b(); c.lineWidth = 3.2; c.strokeStyle = OUT; c.stroke();
      c.beginPath(); c.moveTo(62, 66); c.bezierCurveTo(56, 80, 46, 88, 38, 88 + w * 0.5); c.bezierCurveTo(40, 78, 46, 68, 52, 62); c.closePath(); c.fillStyle = L.fin; c.fill(); c.stroke();
      eye(c, 79, 56, 3.6, '#bfe0ff'); c.lineWidth = 2; c.beginPath(); c.moveTo(94, 58); c.quadraticCurveTo(84, 64, 78, 63); c.stroke();
    },
    king(c, L, t) {
      SH.std(c, L, t);
      const x1 = 50 + L.l * 0.98; c.lineCap = 'round';
      for (const s of [0, 1]) { c.lineWidth = 4.6; c.strokeStyle = OUT; c.beginPath(); c.moveTo(x1 - 4, 54); c.bezierCurveTo(x1 + 2, 62 + s * 4, x1 - 6 - s * 8, 74, x1 - 14 - s * 10, 78 + s * 3); c.stroke(); c.lineWidth = 2; c.strokeStyle = '#e8dfb0'; c.stroke(); }
      // crown, a little too small
      c.save(); c.translate(66, 27); c.rotate(0.3); poly(c, [-11, 5, -12, -9, -6, -2, 0, -12, 6, -2, 12, -9, 11, 5], '#ffd24a', 2.8); c.fillStyle = '#e8483c'; c.beginPath(); c.arc(0, 0.6, 2, 0, TAU); c.fill(); c.fillStyle = '#fff6c8'; c.fillRect(-9, 2.6, 18, 1.4); c.restore();
      c.lineWidth = 1.8; c.strokeStyle = OUT; c.beginPath(); c.moveTo(70, 44); c.lineTo(78, 52); c.stroke(); // an old scar
    },
    boot(c) {
      const b = () => { c.beginPath(); c.moveTo(28, 14); c.lineTo(56, 12); c.lineTo(58, 50); c.bezierCurveTo(66, 58, 86, 56, 88, 72); c.lineTo(88, 78); c.lineTo(28, 80); c.closePath(); };
      b(); c.save(); c.fillStyle = '#7a5236'; c.fill(); c.clip(); c.fillStyle = '#5f3f29'; c.fillRect(20, 10, 16, 74); c.fillStyle = '#96683f'; c.beginPath(); c.ellipse(70, 60, 16, 5, 0.2, 0, TAU); c.fill(); c.restore(); b(); c.lineWidth = 3.2; c.strokeStyle = OUT; c.stroke();
      poly(c, [26, 78, 90, 76, 90, 86, 56, 86, 54, 83, 46, 83, 46, 90, 26, 90], '#33261d'); poly(c, [25, 10, 59, 8, 59, 20, 25, 22], '#a3774c');
      c.lineWidth = 2.4; c.strokeStyle = '#e2d3a8'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(46, 30 + i * 7); c.lineTo(58, 27 + i * 7); c.stroke(); }
      c.strokeStyle = '#5f9a4a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(34, 12); c.quadraticCurveTo(24, 26, 32, 40); c.quadraticCurveTo(36, 48, 30, 56); c.stroke(); c.fillStyle = '#8fd0ff'; for (const [x, y] of [[74, 90], [66, 95], [82, 95]]) { c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill(); }
    },
  };
  A.Icons.add('fish', (c, s, id, t) => {
    const x = A.FISHES[id], L = x.look;
    c.save(); c.scale(s / 100, s / 100); c.lineJoin = 'round'; c.lineCap = 'butt';
    if (L.glow) { const g = c.createRadialGradient(50, 50, 10, 50, 50, 52); g.addColorStop(0, A.rgb(L.glow, 0.45)); g.addColorStop(1, A.rgb(L.glow, 0)); c.fillStyle = g; c.fillRect(0, 0, 100, 100); }
    c.translate(0, Math.sin(t * 2) * 1.2); SH[L.sh || 'std'](c, L, t); c.restore();
  });
  A.Icons.add('rod', (c, s, id) => {
    const r = A.ROD[id];
    c.save(); c.scale(s / 100, s / 100); c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = '#e9ecf5'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(90, 12); c.quadraticCurveTo(94, 40, 82, 62); c.stroke();
    c.strokeStyle = r.id === 'star' ? '#ffe08a' : '#cfd6e6'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(82, 62); c.lineTo(82, 70); c.arc(78, 70, 4, 0, Math.PI); c.stroke();
    for (const [w, k] of [[8.5, OUT], [4.4, r.c[0]]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(14, 90); c.quadraticCurveTo(56, 56, 90, 12); c.stroke(); }
    for (const [w, k] of [[13, OUT], [8.6, r.c[1]]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(12, 91); c.lineTo(30, 78); c.stroke(); }
    c.strokeStyle = r.c[2]; c.lineWidth = 5; for (const [x, y] of [[44, 66], [62, 48], [77, 30]]) { c.beginPath(); c.moveTo(x - 1.4, y + 1.2); c.lineTo(x + 1.4, y - 1.2); c.stroke(); }
    c.fillStyle = r.c[2]; c.beginPath(); c.arc(42, 80, 9, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke(); c.fillStyle = r.c[1]; c.beginPath(); c.arc(42, 80, 3.6, 0, TAU); c.fill(); c.lineWidth = 2; c.stroke();
    if (r.id === 'king') { c.fillStyle = '#ffd24a'; c.beginPath(); c.moveTo(82, 16); c.lineTo(80, 4); c.lineTo(86, 9); c.lineTo(91, 1); c.lineTo(94, 10); c.lineTo(99, 6); c.lineTo(97, 17); c.closePath(); c.fill(); c.lineWidth = 2; c.stroke(); }
    c.restore();
  });

  // ================= CATCHING =================
  const HITS = [2, 2, 3, 3, 4, 5], PACE = [0.62, 0.72, 0.84, 0.96, 1.1, 1.24], ZONE = [0.3, 0.27, 0.24, 0.21, 0.185, 0.165];
  let G, UI, ui = null;
  F.s = 'idle'; F.t = 0; F.fx = [];
  const sfx = (n, a) => A.Audio && A.Audio.sfx(n, a);
  const st = () => G.state.fish;
  const rod = () => A.ROD[st().rod] || A.RODS[0];
  F.rod0 = rod;
  F.busy = () => F.s !== 'idle';
  F.locked = () => F.s === 'bite' || F.s === 'reel' || F.s === 'land';
  F.hot = () => F.s === 'bite' || F.s === 'reel';

  F.available = () => A.FISH.filter((x) => !x.b || A.Biomes.has(x.b));
  // rarer fish weigh more with a better rod; the rolls' luck plays no part, and fishing never touches it
  F.weight = (x) => x.w * (1 + rod().luck * (x.t > 1 ? 0.4 + x.t * 0.25 : 0));
  F.pick = () => { const l = F.available(); let q = Math.random() * l.reduce((a, x) => a + F.weight(x), 0); for (const x of l) { q -= F.weight(x); if (q <= 0) return x; } return l[0]; };

  const spot = { x: 0, y: 0, z: 0.5, d: { id: 'pier', name: 'Cast a line', role: 'Fishing', col: '#7fd6ef' }, act: 'FISH', go: () => F.cast() };
  F.near = (p) => {
    const q = W.spots.pier;
    if (F.busy() || !(p.x > q.x0 - 0.6 && p.x < q.x1 && p.y > q.y0 && p.y < q.y1)) return null;
    spot.x = p.x; spot.y = p.y; return spot;
  };

  F.cast = () => {
    if (F.busy()) return;
    const p = G.player, up = A.clamp(Math.sin(p.yaw), -0.8, 0.8);
    F.s = 'cast'; F.t = 0; F.x0 = p.x; F.y0 = p.y;
    const q = W.spots.pier; F.tx = q.x0 - 7.4 - Math.random() * 3.4; F.ty = q.y - 0.1 + up * 5 + (Math.random() - 0.5) * 3;
    F.fx.length = 0; sfx('cast');
  };
  const say = (t, c) => { F.say = { t, c, a: 1.5 }; };
  const splash = (x, y, n = 7, k = 1) => { F.fx.push({ k: 'ring', x, y, t: 0 }); for (let i = 0; i < n; i++) { const a = Math.random() * TAU; F.fx.push({ k: 'drop', x, y, z: 0, vx: Math.cos(a) * 2.2 * k, vy: Math.sin(a) * 1.6 * k, vz: (3 + Math.random() * 4) * k, t: 0 }); } };
  const waitFor = () => { F.s = 'wait'; F.t = 0; F.dur = (3 + Math.random() * 6) / (1 + rod().speed); F.nib = [F.dur * (0.35 + Math.random() * 0.2), F.dur * (0.66 + Math.random() * 0.16)]; F.sx = W.water.lake.x - 2 + (Math.random() - 0.5) * 10; F.sy = W.water.lake.y + (Math.random() - 0.5) * 10; };
  F.stop = (msg) => { F.s = 'idle'; F.t = 0; hide(); if (msg) say(msg, '#c9d3e6'); };

  // the one button: cast, hook, reel
  F.press = () => {
    if (paused()) return;
    if (F.s === 'wait') { if (F.t > 0.5) { sfx('close'); F.stop(F.dur - F.t < 1.6 ? 'Too early' : ''); } return; }
    if (F.s === 'bite') {
      F.s = 'reel'; F.t = 0; F.fish = F.pick(); F.got = 0; F.need = HITS[F.fish.t]; F.slips = 0; F.max = rod().line; F.perfect = 0; F.u = 0; F.dir = 1; F.turns = 0; F.flash = 0;
      F.zone(true); sfx('hit'); splash(F.tx, F.ty, 6); buildUi(); return;
    }
    if (F.s === 'reel' && F.t > 0.25) {
      const d = Math.abs(F.u - F.z), hw = F.zw / 2;
      if (d <= hw) {
        const best = d <= hw * 0.36;
        F.got++; if (best) F.perfect++; F.turns = 0; F.flash = 1; F.flashC = best ? '#fff2b0' : '#8fffc0';
        sfx(best ? 'perfect' : 'hit', F.got); splash(bob()[0], bob()[1], best ? 8 : 4);
        if (F.got >= F.need) return land();
        F.zone();
      } else slip();
      paintUi(true);
    }
  };
  const slip = () => {
    F.slips++; F.turns = 0; F.flash = 1; F.flashC = '#ff7a6a'; sfx('slip');
    if (F.slips >= F.max) { sfx('snap'); splash(bob()[0], bob()[1], 8); F.stop('It got away'); }
  };
  F.zone = (first) => { const w = Math.min(0.5, ZONE[F.fish.t] * (1 + rod().grip)); let z; do z = w / 2 + 0.03 + Math.random() * (0.94 - w); while (!first && Math.abs(z - F.z) < 0.22); F.z = z; F.zw = w; };
  function land() {
    F.s = 'land'; F.t = 0;
    const x = F.fish, s = st(), q = Math.random(), best = F.perfect === F.need;
    // bigger is rarer; a clean catch pulls up a bigger one
    const k = Math.min(1, Math.pow(q, best ? 1.1 : 1.9)), cm = x.cm[0] + (x.cm[1] - x.cm[0]) * k, big = k > 0.93;
    const coins = Math.max(1, Math.round(x.p * (0.75 + k * 0.7) * (best ? 1.4 : 1) * (big ? 1.5 : 1)));
    const old = s.log[x.id], rec = old && cm > old[1] + 0.05;
    s.log[x.id] = [(old ? old[0] : 0) + 1, Math.max(old ? old[1] : 0, Math.round(cm * 10) / 10)];
    const b = s.bag[x.id] || [0, 0]; s.bag[x.id] = [b[0] + 1, b[1] + coins];
    s.n++; if (best) s.perfect = (s.perfect || 0) + 1;
    F.res = { x, cm, coins, best, big, isNew: !old, rec };
    splash(bob()[0], bob()[1], 14, 1.3); sfx('splash');
    A.emit('did', 'fish', 1, x); if (best) A.emit('did', 'perfect', 1); if (x.t >= 2) A.emit('did', 'fishRare', 1);
    if (x.b === 'rain' || A.Biomes.has('rain')) A.emit('did', 'fishRain', 1); if (A.Biomes.isNight()) A.emit('did', 'fishNight', 1);
    if (!old && x.id !== 'oldboot') A.emit('did', 'fishNew', 1);
    G.save();
  }
  F.known = () => F.species.filter((x) => st().log[x.id]).length;
  F.bagValue = () => { let v = 0; for (const id in st().bag) v += st().bag[id][1]; return v; };
  F.sell = (id) => {
    const b = st().bag; let v = 0, n = 0;
    for (const k of id ? [id] : Object.keys(b)) if (b[k]) { v += b[k][1]; n += b[k][0]; delete b[k]; }
    if (!n) return 0;
    G.state.coins += v; sfx('coin'); A.emit('did', 'sold', v); G.save();
    UI.toast('Sold ' + n + ' fish for <b style="color:#ffd86b">' + A.fmt(v) + '</b> coins.', { icon: UI.svg('coin'), time: 2600 });
    return v;
  };
  F.buyRod = (id) => {
    const r = A.ROD[id];
    if (st().rods[id] || !r.recipe || !G.canCraft(r.recipe)) { sfx('deny'); return false; }
    G.consume(r.recipe); st().rods[id] = 1; st().rod = id; sfx('craft'); G.save();
    UI.toast('<small>NEW ROD</small><b>' + A.esc(r.n) + '</b><span>' + A.esc(r.d) + '</span>', { col: '#7fd6ef', icon: A.Icons.html('rod', id, 40) });
    return true;
  };
  F.claimMile = (m) => {
    const s = st(); if (s.mile[m.n] || F.known() < m.n) return;
    s.mile[m.n] = 1; G.grant(m); if (m.rod) { s.rods[m.rod] = 1; s.rod = m.rod; }
    sfx('quest'); G.save();
    UI.toast('<small>FISH LOG</small><b>' + m.n + ' kinds caught</b><span>' + (m.rod ? 'The King\'s Rod is yours.' : 'Rewards added to your satchel.') + '</span>', { col: '#7fd6ef', icon: UI.svg('index') });
  };
  F.mileReady = () => F.MILES.some((m) => !st().mile[m.n] && F.known() >= m.n);

  const paused = () => document.hidden || (A.Cutscene.active() && A.Cutscene.cur.kind !== 'spark') || ((F.s === 'bite' || F.s === 'reel') && !!UI.panelId);
  F.init = (game, uiRef) => { G = game; UI = uiRef; };
  F.update = (dt) => {
    if (F.say) { F.say.a -= dt; if (F.say.a <= 0) F.say = null; }
    for (let i = F.fx.length - 1; i >= 0; i--) { const q = F.fx[i]; q.t += dt; if (q.k === 'drop') { q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= 16 * dt; if (q.z < 0) F.fx.splice(i, 1); } else if (q.t > 1.1) F.fx.splice(i, 1); }
    if (F.s === 'idle' || paused()) return;
    F.t += dt;
    const p = G.player;
    p.yaw = A.angLerp(p.yaw, Math.atan2(F.ty - p.y, F.tx - p.x), Math.min(1, dt * 10));
    if ((F.s === 'cast' || F.s === 'wait') && Math.hypot(p.x - F.x0, p.y - F.y0) > 0.9) { sfx('close'); F.stop(); return; }
    if (F.s === 'cast' && F.t > 0.75) { splash(F.tx, F.ty, 5, 0.8); sfx('plop'); waitFor(); }
    else if (F.s === 'wait') {
      if (F.nib.length && F.t > F.nib[0]) { F.nib.shift(); F.dip = 0.4; F.fx.push({ k: 'ring', x: F.tx, y: F.ty, t: 0.2 }); sfx('nibble'); }
      if (F.dip > 0) F.dip -= dt;
      if (F.t > F.dur) { F.s = 'bite'; F.t = 0; F.win = A.mobile ? 1.5 : 1.25; splash(F.tx, F.ty, 9); sfx('bite'); }
    } else if (F.s === 'bite') { if (F.t > F.win) { say('Too slow', '#c9d3e6'); waitFor(); } }
    else if (F.s === 'reel') {
      F.flash = Math.max(0, F.flash - dt * 3);
      F.u += F.dir * PACE[F.fish.t] * dt;
      if (F.u > 1 || F.u < 0) { F.u = A.clamp(F.u, 0, 1); F.dir *= -1; if (++F.turns >= 4) { slip(); paintUi(true); } }
      if (F.s === 'reel') paintUi();
    } else if (F.s === 'land' && F.t > 0.85 && !F.shown) { F.shown = 1; card(); }
    else if (F.s === 'land' && F.t > 1.0) { F.s = 'idle'; F.shown = 0; }
  };

  // ---------- the timing bar ----------
  const hide = () => { if (ui) ui.classList.remove('on'); document.body.classList.remove('fish-on'); };
  function buildUi() {
    if (!ui) { ui = document.createElement('div'); ui.id = 'fishbar'; document.getElementById('hud').appendChild(ui); }
    clearTimeout(ui._t);
    const touch = document.body.classList.contains('touch');
    ui.className = 'on t' + F.fish.t; document.body.classList.add('fish-on');
    ui.innerHTML = '<div class="fb-top"><span class="fb-dots">' + '<i></i>'.repeat(F.need) + '</span><span class="fb-line">' + '<i></i>'.repeat(F.max) + '</span></div><div class="fb-track"><div class="fb-zone"><i></i></div><div class="fb-mark"></div></div>' + (st().n < 4 ? '<div class="fb-hint">' + (touch ? 'Tap' : 'Press <kbd>E</kbd>') + ' when the marker is on the light</div>' : '');
    F.el = { z: ui.querySelector('.fb-zone'), m: ui.querySelector('.fb-mark'), k: ui.querySelector('.fb-track'), d: ui.querySelectorAll('.fb-dots i'), l: ui.querySelectorAll('.fb-line i') };
    paintUi(true);
  }
  function paintUi(all) {
    if (!ui || F.s !== 'reel') return;
    const e = F.el, w = e.k.clientWidth || 240;
    e.m.style.transform = 'translateX(' + (F.u * w).toFixed(1) + 'px)';
    if (all) { e.z.style.left = ((F.z - F.zw / 2) * 100).toFixed(1) + '%'; e.z.style.width = (F.zw * 100).toFixed(1) + '%'; e.d.forEach((x, i) => x.classList.toggle('on', i < F.got)); e.l.forEach((x, i) => x.classList.toggle('off', i < F.slips)); e.k.style.setProperty('--fc', F.flashC || '#fff'); e.k.classList.remove('hit'); if (F.flash > 0.9) { void e.k.offsetWidth; e.k.classList.add('hit'); } }
    place();
  }
  const place = () => { const p = G.player, [sx, sy] = R.toScreen(p.x, p.y, p.z + 8.4), hw = ui.offsetWidth / 2 + 8; ui.style.transform = 'translate(' + Math.round(A.clamp(sx, hw, R.W - hw)) + 'px,' + Math.round(Math.max(sy, ui.offsetHeight + 74)) + 'px) translate(-50%,-100%)'; };
  function card() {
    const r = F.res, T = A.TIERS[r.x.t], s = st();
    if (!ui) return;
    ui.className = 'on card'; document.body.classList.add('fish-on');
    ui.style.setProperty('--tc', T.col);
    ui.innerHTML = '<div class="fc-pic">' + A.Icons.html('fish', r.x.id, 84) + '</div><div class="fc-txt"><small>' + (r.isNew ? 'New catch' : r.rec ? 'New record' : T.name) + '</small><b>' + A.esc(r.x.n) + '</b><span>' + (r.x.id === 'missingfish' ? '???' : r.cm.toFixed(1)) + ' cm' + (r.big ? ' · giant' : '') + (r.best ? ' · clean catch' : '') + '</span><em>' + UI.svg('coin') + A.fmt(r.coins) + '</em></div>';
    place(); sfx(r.x.t >= 3 ? 'shimmer' : r.isNew ? 'quest' : 'pickup');
    ui._t = setTimeout(hide, r.isNew || r.x.t > 1 ? 3400 : 2200);
    if (F.mileReady() && r.isNew) UI.toast('<small>FISH LOG</small><b>' + F.known() + ' kinds caught</b><span>Tamsin has something for you at the pier.</span>', { col: '#7fd6ef', icon: UI.svg('index') });
    void s;
  }

  // ---------- in the world ----------
  // where the float is right now: out on the water, then closer with every good pull
  function bob() {
    if (F.s !== 'reel' && F.s !== 'land') return [F.tx, F.ty];
    const q = W.spots.pier, k = F.s === 'land' ? 1 : (F.bk = A.lerp(F.bk === undefined ? 0 : F.bk, F.got / F.need, 0.12)), j = F.s === 'reel' ? Math.sin(F.t * 9) * 0.5 : 0;
    return [A.lerp(F.tx, q.x0 - 1.8, k * 0.72) + j, A.lerp(F.ty, q.y, k * 0.6) + Math.cos(F.t * 7) * 0.4 * (F.s === 'reel' ? 1 : 0)];
  }
  F.pose = (pose, t) => {
    const pull = F.s === 'reel' ? 0.32 + Math.sin(t * 16) * 0.05 + F.flash * 0.35 : F.s === 'bite' ? 0.2 : F.s === 'cast' ? (F.t < 0.25 ? 1.5 - F.t * 2 : -0.4 + F.t) : F.s === 'land' ? 0.75 : 0;
    return Object.assign({}, pose, { armR: 1.05 + pull, armRside: -0.12, armL: F.s === 'reel' ? 1.0 + pull * 0.6 : 0.55, armLside: -0.35, lean: F.s === 'reel' ? -0.12 - F.flash * 0.1 : 0, spin: 0, roll: 0 });
  };
  const LEN = 5.4, seg = [G3.frustum(6, 0.13, 0.09, 1.9), G3.frustum(6, 0.09, 0.06, 1.9), G3.frustum(6, 0.06, 0.035, 1.9)], grip = G3.prism(6, 0.17, 1.0), reel = G3.prism(8, 0.3, 0.26), eyelet = G3.box(0.16, 0.16, 0.08);
  // the rod is real blocks in the right hand, so it's right from every side
  F.emitRod = (list, rig, s) => {
    const r = rod(), bend = F.s === 'reel' ? 0.34 : F.s === 'bite' ? 0.22 : 0.07;
    let m = M.chain(rig.armR, M.t(0, 0.1, -1.45), M.rx(-Math.PI / 2 + 0.42 - bend));
    const e = (mesh, mm, c, o) => R.emit(list, mesh, mm, Object.assign({ c: A.hex(c) }, o));
    e(grip, m, r.c[1], { bias: 0.4 }); e(reel, M.chain(m, M.t(0, 0.34, 0.45), M.ry(Math.PI / 2)), r.c[2], { bias: 0.5 });
    m = M.mul(m, M.t(0, 0, 0.5));
    for (let i = 0; i < 3; i++) { e(seg[i], M.mul(m, M.t(0, 0, 0.9)), r.c[0], { bias: 0.4 }); e(eyelet, M.mul(m, M.t(0, 0, 1.75)), r.c[2], { bias: 0.5 }); m = M.chain(m, M.t(0, 0, 1.78), M.rx(-bend)); }
    F.tip = M.ap(m, [0, 0, 0]); void s; void LEN;
  };
  const fishShadow = (ctx, x, y, a, s, t, al) => {
    ctx.save(); ctx.translate(x, y * R.S); ctx.scale(1, R.S); ctx.rotate(a); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(8,24,58,' + al + ')'; const w = Math.sin(t * 7) * 0.28;
    ctx.beginPath(); ctx.moveTo(1.1, 0); ctx.quadraticCurveTo(0.3, -0.55, -0.8, -0.1); ctx.lineTo(-1.45, -0.42 + w); ctx.lineTo(-1.2, w * 0.7); ctx.lineTo(-1.45, 0.42 + w); ctx.lineTo(-0.8, 0.1); ctx.quadraticCurveTo(0.3, 0.55, 1.1, 0); ctx.fill(); ctx.restore();
  };
  // under the surface: the lake's fish, the one that's curious, and rings
  W.drawWater = (ctx, t) => {
    for (let i = 0; i < 6; i++) { const q = t * (0.1 + i * 0.013) + i * 2.1, x = W.water.lake.x - 2 + Math.cos(q) * (5 + i * 1.1) + Math.sin(q * 0.7) * 2, y = W.water.lake.y + Math.sin(q) * (3 + i * 0.9), dx = -Math.sin(q), dy = Math.cos(q) * 0.7; fishShadow(ctx, x, y, Math.atan2(dy, dx), 0.62 + (i % 3) * 0.22, t + i, 0.3); }
    if (F.s === 'wait') { const u = A.clamp(F.t / F.dur, 0, 1), k = u * u * (3 - 2 * u), wob = (1 - u) * 1.6; const x = A.lerp(F.sx, F.tx - 0.9, k) + Math.sin(t * 1.3) * wob, y = A.lerp(F.sy, F.ty + 0.2, k) + Math.cos(t * 1.1) * wob; fishShadow(ctx, x, y, Math.atan2(F.ty - y, F.tx - x), 1, t, 0.2 + u * 0.25); }
    if (F.s === 'reel') { const b = bob(); fishShadow(ctx, b[0] - 0.4, b[1] + 0.2, Math.PI + Math.sin(F.t * 7) * 0.6, 0.9 + F.fish.t * 0.16, t * 2, 0.5); }
    ctx.lineWidth = 0.1;
    for (const q of F.fx) if (q.k === 'ring') for (const d of [0, 0.22]) { const u = q.t - d; if (u < 0 || u > 1) continue; ctx.strokeStyle = 'rgba(255,255,255,' + (0.7 * (1 - u)).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(q.x, q.y * R.S, 0.3 + u * 1.7, (0.3 + u * 1.7) * R.S, 0, 0, TAU); ctx.stroke(); }
  };
  F.draw = (ctx, t) => {
    if (F.s !== 'idle' && F.tip) {
      const tp = [F.tip[0], R.by(F.tip[1], F.tip[2])]; let b = bob(), z = 0.18;
      if (F.s === 'cast') { const u = A.clamp((F.t - 0.25) / 0.5, 0, 1); b = [A.lerp(F.tip[0], F.tx, u), A.lerp(F.tip[1], F.ty, u)]; z = A.lerp(F.tip[2], 0.18, u) + Math.sin(u * Math.PI) * 3; }
      else if (F.s === 'wait') z += Math.sin(t * 2.4) * 0.07 - (F.dip > 0 ? Math.sin(F.dip / 0.4 * Math.PI) * 0.3 : 0);
      else if (F.s === 'bite' || F.s === 'reel') z = -0.15;
      const by = R.by(b[1], z), taut = F.s === 'reel' || F.s === 'bite', p = G.player;
      if (F.s === 'land') {
        // up out of the water and into your hands
        const u = Math.min(1, F.t / 0.8), x = A.lerp(b[0], p.x, u), y = A.lerp(b[1], p.y, u), h = R.by(y, Math.sin(u * Math.PI) * 5 + u * 3), q = 2.3 + Math.min(1.2, F.fish.t * 0.24);
        ctx.strokeStyle = 'rgba(240,246,255,0.8)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(tp[0], tp[1]); ctx.lineTo(x, h); ctx.stroke();
        ctx.save(); ctx.translate(x, h); ctx.rotate(-1.2 + Math.sin(F.t * 18) * 0.3); const im = F.img(F.fish.id); if (im) ctx.drawImage(im, -q / 2, -q / 2, q, q); ctx.restore();
      } else {
        ctx.strokeStyle = 'rgba(240,246,255,0.8)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(tp[0], tp[1]); ctx.quadraticCurveTo((tp[0] + b[0]) / 2, (tp[1] + by) / 2 + (taut ? 0 : 1.5), b[0], by - 0.3); ctx.stroke();
        if (!(F.s === 'reel')) { ctx.fillStyle = '#f4f0e6'; ctx.beginPath(); ctx.arc(b[0], by, 0.3, 0, TAU); ctx.fill(); ctx.fillStyle = '#e2483c'; ctx.beginPath(); ctx.arc(b[0], by, 0.3, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#2a2d3a'; ctx.fillRect(b[0] - 0.05, by - 0.56, 0.1, 0.3); }
      }
    }
    ctx.fillStyle = 'rgba(226,244,255,0.9)';
    for (const q of F.fx) if (q.k === 'drop') { ctx.beginPath(); ctx.arc(q.x, R.by(q.y, q.z), 0.13, 0, TAU); ctx.fill(); }
  };
  // above everything: the bite mark and short words over your head
  F.drawTop = (ctx) => {
    const p = G.player;
    if (F.s === 'bite') {
      const k = 1 + Math.max(0, 0.25 - F.t) * 3, y = R.by(p.y, p.z + 7.6);
      ctx.save(); ctx.translate(p.x, y); ctx.scale(k, k); ctx.lineJoin = 'round';
      const sh = () => { ctx.beginPath(); ctx.moveTo(-0.34, -2.1); ctx.lineTo(0.34, -2.1); ctx.lineTo(0.2, -0.62); ctx.lineTo(-0.2, -0.62); ctx.closePath(); ctx.moveTo(0.27, -0.16); ctx.arc(0, -0.16, 0.27, 0, TAU); };
      sh(); ctx.lineWidth = 0.42; ctx.strokeStyle = '#171a26'; ctx.stroke(); ctx.fillStyle = '#ffd34d'; ctx.fill(); ctx.restore();
    }
    if (F.say) { const a = Math.min(1, F.say.a * 2); ctx.save(); ctx.globalAlpha = a; ctx.font = '600 0.95px "Chakra Petch", sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 0.22; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(12,14,24,0.85)'; const y = R.by(p.y, p.z + 8.6 + (1.5 - F.say.a) * 0.6); ctx.strokeText(F.say.t, p.x, y); ctx.fillStyle = F.say.c; ctx.fillText(F.say.t, p.x, y); ctx.restore(); }
  };
  const imgs = {};
  F.img = (id) => { let i = imgs[id]; if (!i) { i = imgs[id] = new Image(); i.src = A.Icons.url('fish', id, 84); } return i.complete ? i : null; };
  void col;
})();
