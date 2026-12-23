'use strict';
/* Aurafall — gloves, potions, materials and their recipes. */
(function () {
  const A = window.A;

  // ---------- materials ----------
  // w: base spawn weight, bw: biome weights, price: Pip's shop price
  A.MATS = [
    { id: 'clover', n: 'Moss Clover', c: '#7fdc5a', c2: '#3f9a2c', d: 'Four leaves. Pressed flat, smells like luck.', w: 10, bw: {}, price: 15 },
    { id: 'glimmer', n: 'Glimmer Stone', c: '#ffd86b', c2: '#b88a1c', d: 'A pebble that remembers sunlight.', w: 8, bw: {}, price: 20 },
    { id: 'dewpearl', n: 'Dew Pearl', c: '#9fe3ff', c2: '#3a8fd0', d: 'Rain that set like stone. Cold to the touch.', w: 1.5, bw: { rain: 12 }, price: 35 },
    { id: 'frostpetal', n: 'Frost Petal', c: '#d9f1ff', c2: '#7ab8e6', d: 'Blooms only when everything else has stopped.', w: 0.4, bw: { snow: 12 }, price: 50 },
    { id: 'embergrain', n: 'Ember Grain', c: '#ffa040', c2: '#c2401c', d: 'Sand that kept the storm\'s heat.', w: 0.6, bw: { sand: 12 }, price: 50 },
    { id: 'galefeather', n: 'Gale Feather', c: '#d8f5c8', c2: '#7fbf8a', d: 'Dropped by something you never saw.', w: 0.6, bw: { windy: 12 }, price: 50 },
    { id: 'moonsilk', n: 'Moonsilk', c: '#c9d6ff', c2: '#7a8ad8', d: 'Spun by moths from moonlight.', w: 0, bw: { night: 5, aurora: 6 }, price: 120 },
    { id: 'starshard', n: 'Starshard', c: '#fff1a8', c2: '#e0a830', d: 'A sliver of a fallen star. Still humming.', w: 0, bw: { starfall: 10, night: 0.6 }, price: 300 },
    { id: 'voidember', n: 'Void Ember', c: '#b07bff', c2: '#3a1a6a', d: 'Burns cold and gives off darkness.', w: 0, bw: { hollow: 10, crimson: 6 }, price: 900 },
    { id: 'fractalbit', n: 'Fractal Bit', c: '#19e3a0', c2: '#e83d84', d: 'A piece of the world that didn\'t load properly.', w: 0, bw: { fracture: 12 }, price: 2500 },
    { id: 'dreammote', n: 'Dream Mote', c: '#ffb8e6', c2: '#a98bf0', d: 'Hold it and you can almost remember.', w: 0, bw: { dream: 12 }, price: 2000 },
    { id: 'cosmicdust', n: 'Cosmic Dust', c: '#b48cff', c2: '#2fb8ff', d: 'What the universe sweeps under the rug.', w: 0, bw: { cosmic: 12 }, price: 8000 },
    { id: 'riftshard', n: 'Rift Shard', c: '#b58cff', c2: '#3a1f8a', d: 'A splinter of the edge between two places.', w: 0, bw: {}, from: 'From rifts', price: 0 },
  ];
  A.MAT = {};
  A.MATS.forEach((m) => (A.MAT[m.id] = m));

  // ---------- gloves ----------
  // luck: additive bonus, speed: roll speed bonus, bb: biome bonus luck, fate: fate charge interval
  A.GLOVES = [
    { id: 'worn', n: 'Worn Mitts', tier: 0, luck: 0.05, speed: 0, d: 'Patched more times than anyone can count. They still work.',
      style: 'mitt', r: { c: '#8a7560', cuff: '#5e4c3c', ce: 0 }, i: { c: '#8a7560', c2: '#5e4c3c', trim: '#c9b48e', stitch: '#d8c7a4' },
      recipe: null },
    { id: 'tinker', n: 'Tinker Grips', tier: 1, luck: 0.12, speed: 0.08, d: 'Brass rivets, leather palms. Built for fiddly work.',
      style: 'wrap', r: { c: '#a8763f', cuff: '#c99b45', knuckle: '#d4b26a' }, i: { c: '#a8763f', c2: '#6e4a26', trim: '#e0b85a', stitch: '#f0d9a0' },
      recipe: { auras: { spark: 2, pebble: 1 }, mats: { glimmer: 3 }, coins: 60 } },
    { id: 'lumen', n: 'Lumen Gloves', tier: 1, luck: 0.22, speed: 0, bb: { night: 0.1 }, d: 'Stitched with thread that glows faintly after dark.',
      style: 'glove', r: { c: '#e8e2cf', cuff: '#ffd86b', gem: '#fff1a8', e: 0.15, ce: 0.3 }, i: { c: '#e8e2cf', c2: '#a69d86', trim: '#ffd86b', stitch: '#ffe9a0', gem: '#fff1a8' },
      recipe: { auras: { glint: 2, haze: 1 }, mats: { glimmer: 4, dewpearl: 2 }, coins: 200 } },
    { id: 'galeweave', n: 'Galeweave Wraps', tier: 2, luck: 0.2, speed: 0.3, bb: { windy: 0.3 }, d: 'Light as air. Your hands move before you think.',
      style: 'wrap', r: { c: '#c9ecd2', cuff: '#7fbf8a', gem: '#e6fff0', ce: 0.15 }, i: { c: '#c9ecd2', c2: '#6fa88a', trim: '#e9fff1', stitch: '#ffffff', gem: '#bfffd8' },
      recipe: { auras: { breeze: 4, firefly: 1 }, mats: { galefeather: 4 }, coins: 400 } },
    { id: 'tidecaller', n: 'Tidecaller Gauntlet', tier: 2, luck: 0.35, speed: 0, bb: { rain: 0.4 }, d: 'Wet to the touch, always. You can hear the sea in it.',
      style: 'gauntlet', r: { c: '#2f6fae', cuff: '#bff0ff', gem: '#3fd6ff', e: 0.05, ce: 0.2, knuckle: '#9fdcff' }, i: { c: '#2f6fae', c2: '#163e6e', trim: '#bff0ff', stitch: '#7fd3ff', gem: '#3fd6ff' },
      recipe: { auras: { tide: 3, riptide: 1 }, mats: { dewpearl: 6 }, coins: 900 } },
    { id: 'frostbind', n: 'Frostbind Gauntlet', tier: 2, luck: 0.4, speed: 0, bb: { snow: 0.4 }, d: 'Frost grows on it in summer. It does not melt.',
      style: 'gauntlet', r: { c: '#d9f1ff', cuff: '#7ab8e6', gem: '#9fe8ff', e: 0.12, ce: 0.25, spikes: '#e6f8ff' }, i: { c: '#d9f1ff', c2: '#7ab8e6', trim: '#ffffff', stitch: '#a8dcff', gem: '#9fe8ff' },
      recipe: { auras: { frostbite: 2, quartz: 1 }, mats: { frostpetal: 6 }, coins: 1200 } },
    { id: 'emberforge', n: 'Emberforge Fist', tier: 3, luck: 0.55, speed: 0.05, fate: 8, d: 'Hammered in Bram\'s forge. Fate charges every 8 rolls.',
      style: 'gauntlet', r: { c: '#3a2a26', cuff: '#ff8a3d', gem: '#ffb13b', e: 0.05, ce: 0.55, knuckle: '#ff8a3d' }, i: { c: '#3a2a26', c2: '#1e1412', trim: '#ff8a3d', stitch: '#ffb13b', gem: '#ffd27a' },
      recipe: { auras: { cinder: 3, ashfall: 1 }, mats: { embergrain: 8 }, coins: 2500 } },
    { id: 'starlace', n: 'Starlace Gauntlet', tier: 3, luck: 0.8, speed: 0.05, bb: { starfall: 0.5, night: 0.15 }, d: 'Laced with thread pulled from a falling star.',
      style: 'glove', r: { c: '#1d2350', cuff: '#fff1a8', gem: '#fff1a8', e: 0.1, ce: 0.5, knuckle: '#c9d6ff' }, i: { c: '#1d2350', c2: '#0e1230', trim: '#fff1a8', stitch: '#c9d6ff', gem: '#fff6c8', stars: true },
      recipe: { auras: { lumen: 1, nocturne: 1 }, mats: { starshard: 5, moonsilk: 4 }, coins: 6000 } },
    { id: 'hollowgrasp', n: 'Hollowgrasp', tier: 4, luck: 1.1, speed: 0.1, bb: { hollow: 0.6, crimson: 0.6 }, d: 'Your hand goes cold inside it. Something holds it back.',
      style: 'claw', r: { c: '#211a2e', cuff: '#6a3aff', gem: '#b07bff', e: 0.05, ce: 0.5, spikes: '#b07bff' }, i: { c: '#211a2e', c2: '#0e0a16', trim: '#8a5aff', stitch: '#b07bff', gem: '#d6b8ff' },
      recipe: { auras: { wraith: 1, volt: 1 }, mats: { voidember: 5 }, coins: 12000 } },
    { id: 'chronoweave', n: 'Chronoweave', tier: 4, luck: 1.3, speed: 0.45, d: 'Ticks quietly. Rolls come a little sooner than they should.',
      style: 'gauntlet', r: { c: '#d9c08a', cuff: '#7a5a2a', gem: '#7dffe0', e: 0.05, ce: 0.2, knuckle: '#fff0c8' }, i: { c: '#d9c08a', c2: '#8a6a32', trim: '#fff0c8', stitch: '#7a5a2a', gem: '#7dffe0', gears: true },
      recipe: { auras: { moonlit: 1, hexbloom: 1 }, mats: { fractalbit: 3, starshard: 6 }, coins: 15000 } },
    { id: 'riftweaver', n: 'Riftweaver Grip', tier: 5, luck: 1.65, speed: 0.25, fate: 8, d: 'Sewn shut with the edges of closed rifts. Fate charges every 8 rolls.',
      style: 'claw', r: { c: '#2a1c5c', cuff: '#8fe8ff', gem: '#ff9ed8', e: 0.08, ce: 0.5, knuckle: '#c9a2ff', spikes: '#8fe8ff' }, i: { c: '#2a1c5c', c2: '#130c30', trim: '#8fe8ff', stitch: '#c9a2ff', gem: '#ff9ed8', stars: true },
      recipe: { mats: { riftshard: 60, starshard: 4 }, coins: 25000 } },
    { id: 'prismheart', n: 'Prismheart Gauntlet', tier: 5, luck: 2.0, speed: 0.2, d: 'Light splits when it touches this, into colours with no names.',
      style: 'gauntlet', rainbow: true, r: { c: '#f2f0ff', cuff: '#c9b8ff', gem: '#ffffff', e: 0.2, ce: 0.5, knuckle: '#ffd1f0', spikes: '#bff0ff' }, i: { c: '#f2f0ff', c2: '#b8b0e0', trim: '#ffffff', stitch: '#ffd1f0', gem: '#ffffff' },
      recipe: { auras: { prismatic: 2, seraph: 1 }, mats: { dreammote: 4, fractalbit: 4 }, coins: 40000 } },
    { id: 'genesis', n: 'Genesis Hand', tier: 6, luck: 3.5, speed: 0.35, fate: 6, d: 'The hand that wrote the first number. Fate charges every 6 rolls.',
      style: 'claw', rainbow: true, r: { c: '#14102a', cuff: '#ffe9a8', gem: '#ffffff', e: 0.1, ce: 0.8, knuckle: '#ffe9a8', spikes: '#ffe9a8' }, i: { c: '#14102a', c2: '#06040e', trim: '#ffe9a8', stitch: '#b48cff', gem: '#ffffff', stars: true },
      recipe: { auras: { nebulite: 1, aether: 1 }, gloves: { prismheart: 1 }, mats: { cosmicdust: 4 }, coins: 90000 } },
  ];
  A.GLOVE = {};
  A.GLOVES.forEach((g) => (A.GLOVE[g.id] = g));
  // ---------- charms (forged at Bram's, worn alongside any glove) ----------
  A.CHARMS = [
    { id: 'lodestone', n: 'Lodestone Charm', c: '#ff6a52', c2: '#8a1f1a', tier: 3,
      d: 'A red pocket stone that pulls every loose material on the map straight to you, wherever it lands.',
      fx: 'Auto-collects all materials on the map',
      recipe: { mats: { clover: 25, glimmer: 20, dewpearl: 8, moonsilk: 3 }, coins: 12000 } },
  ];
  A.CHARM = {};
  A.CHARMS.forEach((c) => (A.CHARM[c.id] = c));
  A.GLOVE_TIER_COL = ['#b8b0a0', '#7fe08a', '#5ab4ff', '#b77bff', '#ffb547', '#ff4d6d', '#ffe9a8'];

  // ---------- potions ----------
  // fx: luck (add, timed), speed (add, timed), next (multiplier for next roll), lure (random weather), eclipse (rare biome)
  A.POTIONS = [
    { id: 'lucky', n: 'Lucky Draught', tier: 0, fx: { luck: 0.3, dur: 120 }, d: '+30% luck for 2 minutes.',
      shape: 'round', liq: ['#7fdc5a', '#2f8a2c'], cork: 'cork', sym: 'clover', price: 90,
      recipe: { mats: { clover: 2, dewpearl: 1 }, coins: 30 } },
    { id: 'swift', n: 'Swift Tonic', tier: 0, fx: { speed: 0.25, dur: 120 }, d: '+25% roll speed for 2 minutes.',
      shape: 'tall', liq: ['#8ff0ff', '#2a9ad0'], cork: 'cork', sym: 'bolt', price: 90,
      recipe: { mats: { galefeather: 1, glimmer: 2 }, coins: 30 } },
    { id: 'fortune', n: 'Fortune Elixir', tier: 1, fx: { luck: 0.8, dur: 180 }, d: '+80% luck for 3 minutes.',
      shape: 'flask', liq: ['#ffd86b', '#c27a12'], cork: 'wax', wax: '#b8202a', sym: 'coin',
      recipe: { auras: { gilded: 1 }, mats: { clover: 4, moonsilk: 1 }, coins: 250 } },
    { id: 'lure', n: 'Biome Lure', tier: 1, fx: { lure: 1 }, d: 'Calls in a random weather right now.',
      shape: 'vial', liq: ['#ffb56b', '#7fd3ff'], cork: 'cork', sym: 'cloud',
      recipe: { mats: { embergrain: 2, frostpetal: 2, galefeather: 2 }, coins: 150 } },
    { id: 'starlight', n: 'Starlight Philter', tier: 2, fx: { luck: 1.5, dur: 150 }, d: '+150% luck for 2½ minutes.',
      shape: 'star', liq: ['#c9d6ff', '#3a3fa8'], cork: 'metal', sym: 'star', stars: true,
      recipe: { mats: { starshard: 2, moonsilk: 2 }, coins: 800 } },
    { id: 'clockwork', n: 'Clockwork Brew', tier: 2, fx: { speed: 0.8, dur: 90 }, d: '+80% roll speed for 90 seconds.',
      shape: 'tall', liq: ['#7dffe0', '#1a8a7a'], cork: 'metal', sym: 'gear',
      recipe: { mats: { fractalbit: 2, glimmer: 4 }, coins: 1200 } },
    { id: 'oracle', n: 'Oracle\'s Tear', tier: 3, fx: { next: 10 }, d: 'Your next roll has ×10 luck.',
      shape: 'drop', liq: ['#d6b8ff', '#5a2bd6'], cork: 'metal', sym: 'eye',
      recipe: { mats: { voidember: 1, dreammote: 1, moonsilk: 3 }, coins: 1500 } },
    { id: 'heavenly', n: 'Heavenly Brew', tier: 3, fx: { luck: 3, dur: 120 }, d: '+300% luck for 2 minutes.',
      shape: 'heart', liq: ['#fff6d8', '#ffc85a'], cork: 'wax', wax: '#ffffff', sym: 'wing', glow: '#fff1a8',
      recipe: { auras: { seraph: 1 }, mats: { starshard: 3, dreammote: 2 }, coins: 3000 } },
    { id: 'eclipse', n: 'Eclipse Vial', tier: 4, fx: { eclipse: 1 }, d: 'Tears open a rare biome. Small chance of Cosmos.',
      shape: 'diamond', liq: ['#2a1050', '#ff4d6d'], cork: 'metal', sym: 'eclipse', glow: '#b07bff',
      recipe: { mats: { cosmicdust: 1, voidember: 3, fractalbit: 2 }, coins: 8000 } },
  ];
  A.POTION = {};
  A.POTIONS.forEach((p) => (A.POTION[p.id] = p));
  A.POTION_TIER_COL = ['#7fe08a', '#5ab4ff', '#b77bff', '#ffb547', '#ff4d6d'];

  // coin value of an aura (per roll) and its release value
  A.coinFor = (r) => Math.max(1, Math.ceil(Math.pow(r, 0.55) * 0.8));
  A.releaseFor = (r) => A.coinFor(r) * 3;

  // which material spawns right now
  A.pickMat = () => {
    const B = A.Biomes;
    let tot = 0;
    const ws = A.MATS.map((m) => {
      let w = m.w;
      for (const b in m.bw) if (B.has(b)) w += m.bw[b];
      tot += w;
      return w;
    });
    let x = Math.random() * tot;
    for (let i = 0; i < ws.length; i++) { x -= ws[i]; if (x <= 0) return A.MATS[i]; }
    return A.MATS[0];
  };
})();
