'use strict';
/* Aurafall — game state, rolling, input, camera and the render loop. */
(function () {
  const A = window.A, R = A.R, M = R.M, W = A.World, B = A.Biomes, CS = A.Cutscene, UI = A.UI, NPC = A.NPC, F = A.Fishing, X = A.Rifts;
  const G = (A.Game = {});
  const sfx = (n, a) => A.Audio && A.Audio.sfx(n, a);
  const cv = document.getElementById('world'), ctx = cv.getContext('2d');
  const fcv = document.getElementById('fx'), fctx = fcv.getContext('2d');
  const TAU = A.TAU;

  let state;
  G.started = false;
  G.rolling = false; G.rollT = 0; G.rollDur = 1;
  G.pickups = [];
  G.talking = null;
  G.near = null; // what E (or the round button) does here: a villager, the pier, a rift
  const player = (G.player = { x: 0, y: 8, z: 0, vx: 0, vy: 0, yaw: Math.PI / 2, walk: 0, walkAmt: 0 });
  let host = { x: 0, y: 8, z: 0, yaw: Math.PI / 2, moving: 0, faces: [], lw: 0.05 };
  let spirePulse = 0, spireHum = 0;

  // ---------------- state helpers ----------------
  // ---------------- graphics quality ----------------
  // One setting, 1 (runs fastest) to 10 (looks best), or automatic. dpr: the sharpest it will draw;
  // rs: drawing resolution; q: how much of each aura's effects; bloom copies the screen six times a
  // frame. Automatic starts at 10 and steps down only while frames run slow, so fast devices never
  // leave 10. Devices with no GPU (most school Chromebooks) draw every pixel on the CPU.
  const LEVELS = [null,
    { rs: 0.5, q: 0.45, dpr: 1 }, { rs: 0.6, q: 0.45, dpr: 1 }, { rs: 0.7, q: 0.45, dpr: 1 }, { rs: 0.8, q: 0.45, dpr: 1 },
    { rs: 0.8, q: 0.7, dpr: 1.25 }, { rs: 0.9, q: 0.7, dpr: 1.35 }, { rs: 1, q: 0.8, dpr: 1.35 }, { rs: 1, q: 0.9, dpr: 1.6 },
    { rs: 1, q: 0.9, dpr: 1.6, bloom: 1 }, { rs: 1, q: 1, dpr: 2, bloom: 1 },
  ], TOP = LEVELS.length - 1;
  // lvl: where automatic stands; max: the highest it may try again this session
  const pf = (G.perf = { lvl: TOP, max: TOP, prev: 0, t: 0, n: 0, slow: 0, fast: 0, hold: 3, cond: '' });
  const isAuto = () => !state || state.settings.gfx === 'auto';
  G.gfxLevel = () => (isAuto() ? pf.lvl : A.clamp(state.settings.gfx | 0, 1, TOP));
  const gfx = () => LEVELS[G.gfxLevel()];
  const auraQ = () => gfx().q;
  function applyGfx() {
    const g = gfx();
    A.BLOOM = !!g.bloom;
    B.palQ = g.bloom ? 0 : 12;
    B.partK = G.gfxLevel() <= 3 ? 0.6 : 1;
    if (G.inst) G.inst.q = g.q;
    if (UI.gfx) UI.gfx();
  }
  function perfSet(lvl) {
    pf.lvl = A.clamp(lvl, 1, TOP);
    pf.t = 0; pf.n = 0; pf.slow = 0; pf.fast = 0; pf.hold = 2.5;
    if (state) state.settings.gfxNow = pf.lvl;
    applyGfx();
  }
  G.perfSet = perfSet;
  // 'auto' or a level; turning automatic back on starts from the level in use
  G.setGfx = (v) => {
    const now = G.gfxLevel();
    state.settings.gfx = v === 'auto' ? 'auto' : A.clamp(Math.round(+v) || TOP, 1, TOP);
    if (v === 'auto') { pf.max = TOP; perfSet(now); } else applyGfx();
  };
  // no hardware WebGL, or a software renderer: there is no GPU doing the drawing
  function noGPU() {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl', { failIfMajorPerformanceCaveat: true });
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const r = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(r);
    } catch (e) { return false; }
  }
  function perfTick(now) {
    const raw = (now - pf.prev) / 1000;
    pf.prev = now;
    if (!isAuto() || !G.started || CS.active() || G.replaying || raw > 1) { pf.t = 0; pf.n = 0; return; }
    // a new biome or nightfall changes the cost of a frame: notches that ran slow may be fine again
    const cond = B.active();
    if (cond !== pf.cond) { pf.cond = cond; pf.max = TOP; }
    if (pf.hold > 0) { pf.hold -= raw; return; }
    pf.t += raw; pf.n++;
    if (pf.t < 2.5) return;
    const fps = pf.n / pf.t;
    pf.t = 0; pf.n = 0;
    if (fps < 40) {
      pf.fast = 0;
      // two slow windows in a row (5 s), so one hiccup doesn't cost anything
      if (++pf.slow >= 2 && pf.lvl > 1) { const to = Math.max(1, Math.min(8, pf.lvl - (fps < 18 ? 3 : fps < 28 ? 2 : 1))); pf.max = Math.min(pf.max, pf.lvl - 1); perfSet(to); }
    } else {
      pf.slow = 0;
      // plenty of headroom for 5 s: try one level up, unless that level already ran slow
      if (fps >= 56 && pf.lvl < pf.max) { if (++pf.fast >= 2) perfSet(pf.lvl + 1); } else pf.fast = 0;
    }
  }

  G.equipAura = (id, silent) => {
    if (!A.AURA[id]) return;
    state.equipped = id;
    G.aura = A.AURA[id];
    G.inst = new A.FX.Inst(G.aura, { q: auraQ() });
    UI.setAuraColor();
    UI.updateEquipped();
    if (!silent) sfx('equip');
  };
  G.equipGlove = (id) => {
    if (!state.gloves[id]) return;
    state.glove = id;
    G.glove = A.GLOVE[id];
    UI.updateGlove();
    UI.buildFate();
    sfx('equip');
  };
  G.fateEvery = () => G.glove.fate || 10;
  G.applySettings = () => {
    const s = state.settings;
    if (A.Audio) { A.Audio.vol.master = s.master; A.Audio.vol.sfx = s.sfx; A.Audio.vol.music = s.music; A.Audio.applyVol && A.Audio.applyVol(); }
    applyGfx();
    UI.updateToggles();
  };

  G.luck = () => {
    const st = state, g = G.glove, parts = [];
    let add = g.luck;
    parts.push([g.n, '+' + Math.round(g.luck * 100) + '%']);
    if (g.bb) for (const b in g.bb) if (B.has(b)) { add += g.bb[b]; parts.push([g.n + ' in ' + B.defs[b].name, '+' + Math.round(g.bb[b] * 100) + '%']); }
    for (const b of st.buffs) if (b.luck) { add += b.luck; parts.push([A.POTION[b.id].n, '+' + Math.round(b.luck * 100) + '%']); }
    if (st.blessLeft > 0) { add += 0.25; parts.push(['Oren\'s Blessing', '+25%']); }
    const base = 1 + add;
    const bm = B.luck();
    if (bm !== 1) parts.push([B.defs[B.active()].name + (B.isNight() && B.st.weather ? ' at night' : ''), '×' + (+bm.toFixed(3))]);
    const fate = (st.rolls + 1) % G.fateEvery() === 0 ? 2 : 1;
    if (fate > 1) parts.push(['Fate charge', '×2']);
    // an Oracle's Tear or a gold medal from a rift, the bigger one first; the other waits for the roll after
    const next = Math.max(st.nextMult || 1, st.riftNext || 1);
    if (next > 1) parts.push([next === st.riftNext ? 'Rift gold' : 'Oracle\'s Tear', '×' + next]);
    return { total: base * bm * fate * next, base, bm, fate, next, parts };
  };
  G.speed = () => {
    let s = G.glove.speed;
    for (const b of state.buffs) if (b.speed) s += b.speed;
    return s;
  };
  G.quickOn = () => state.settings.quick && state.rolls >= 100;
  G.rollTime = () => Math.max(0.22, (1.5 / (1 + G.speed())) * (G.quickOn() ? 0.45 : 1));

  // ---------------- rolling ----------------
  function pickAura(luck) {
    for (const a of A.AURAS_SORTED) {
      if (a.id === 'faint') continue;
      if (a.b && !B.has(a.b)) continue;
      if (a.s && !A.inSeason(a.s)) continue;
      if (Math.random() * a.r < luck * (a.up && B.has(a.up[0]) ? a.up[1] : 1)) return a;
    }
    return A.AURA.faint;
  }
  G.pickAura = pickAura;
  // nobody waits past their 40th roll for a first Rare. It happens once: from then on their best aura is one
  const RARE_BY = 40, RARE_R = 1000;
  const firstRare = () => {
    const l = A.AURAS.filter((a) => a.tier === 2 && !a.b && !a.s && !a.of);
    let x = Math.random() * l.reduce((s, a) => s + 1 / a.r, 0);
    return l.find((a) => (x -= 1 / a.r) <= 0) || l[0];
  };
  G.roll = (forced) => {
    if (!G.started || G.rolling || CS.active() || G.talking || G.replaying || replay.wait) return false;
    const L = G.luck();
    let aura = forced ? A.AURA[forced] : pickAura(L.total);
    state.rolls++;
    if (!forced && aura.r < RARE_R && state.rolls >= RARE_BY && state.stats.bestR < RARE_R) aura = firstRare();
    if (B.isNight()) state.nightRolls++;
    if (L.next > 1) { if (L.next === state.riftNext) state.riftNext = 1; else state.nextMult = 1; }
    G.rolling = true; G.rollT = 0; G.rollDur = G.rollTime();
    G.pending = { aura, luck: L.total, fate: L.fate > 1 };
    UI.reelStart(aura, G.rollDur, G.quickOn());
    spirePulse = 1;
    if (L.fate > 1) sfx('shimmer');
    if (state.rolls === 100) { UI.toast('<small>UNLOCKED</small><b>Quick Roll</b><span>' + (A.mobile ? 'Tap QUICK' : 'Press F') + ' to shorten the reel.</span>', { col: '#ffd86b', icon: UI.svg('speed') }); UI.updateToggles(); }
    return true;
  };
  function finishRoll() {
    const p = G.pending;
    G.rolling = false;
    const a = p.aura;
    const isNew = !state.found[a.id];
    state.auras[a.id] = (state.auras[a.id] || 0) + 1;
    if (isNew) state.found[a.id] = state.rolls;
    A.emit('rolled', a);
    const coins = A.coinFor(a.r);
    state.coins += coins;
    A.emit('did', 'rolls', 1); if (a.tier >= 1) A.emit('did', 'uncommon', 1); if (B.isNight()) A.emit('did', 'nightRolls', 1);
    if (a.r > state.stats.bestR) { state.stats.bestR = a.r; state.stats.best = a.id; }
    const cutTier = Math.max(2, state.settings.skipBelow);
    if (a.tier >= cutTier) {
      UI.reelFinish(a, true);
      CS.play(a, {
        onApply: () => applyResult(a, isNew, coins),
        onDone: () => { if (a.tier >= 3) gotToast(a, coins); },
      });
    } else {
      UI.reelFinish(a, false);
      applyResult(a, isNew, coins);
      if (A.Audio && A.Audio.ready) { if (a.tier >= 1) A.Audio.reveal(a.tier); else sfx('tick', 8); }
      if (a.tier >= 2) { CS.play(a, { quick: true }); if (a.tier >= 3) gotToast(a, coins); }
    }
  }
  const gotToast = (a, coins) => UI.toast('<small>' + A.TIERS[a.tier].name.toUpperCase() + ' · 1 in ' + A.fmt(a.r) + '</small><b style="color:' + a.tcol + '">' + A.esc(a.n) + '</b><span>+' + A.fmt(coins) + ' coins</span>', { col: a.tcol, icon: '<span class="toast-sw" style="background:' + UI.auraSwatch(a) + '"></span>' });
  function applyResult(a, isNew) {
    if (state.settings.autoEquip && a.r > G.aura.r) G.equipAura(a.id, true);
    if (isNew) UI.discovery(a);
    spireHum = Math.min(3, spireHum + 0.4 + a.tier * 0.5);
  }

  G.toggleAuto = () => { state.settings.auto = !state.settings.auto; sfx('ui'); UI.updateToggles(); };
  G.toggleQuick = () => {
    if (state.rolls < 100) { sfx('deny'); UI.toast('<b>Quick Roll is locked</b><span>Unlocks at 100 rolls (' + state.rolls + '/100).</span>', { icon: UI.svg('lock') }); return; }
    state.settings.quick = !state.settings.quick; sfx('ui'); UI.updateToggles();
  };

  // ---------------- inventory actions ----------------
  G.releaseAura = (id, n) => {
    const have = state.auras[id] || 0;
    const keep = state.equipped === id ? 1 : 0;
    n = Math.min(n, have - keep);
    if (n <= 0) { sfx('deny'); return; }
    state.auras[id] = have - n;
    if (!state.auras[id]) delete state.auras[id];
    const c = A.releaseFor(A.AURA[id].r) * n;
    state.coins += c;
    sfx('coin');
    UI.toast('Released ' + n + '× <b style="color:' + A.AURA[id].tcol + '">' + A.esc(A.AURA[id].n) + '</b> for <b>' + A.fmt(c) + '</b> coins', { icon: UI.svg('coin'), col: '#ffd86b' });
  };
  G.canCraft = (rc) => {
    if (!rc) return false;
    const st = state;
    if (rc.coins && st.coins < rc.coins) return false;
    if (rc.auras) for (const id in rc.auras) if ((st.auras[id] || 0) < rc.auras[id]) return false;
    if (rc.mats) for (const id in rc.mats) if ((st.mats[id] || 0) < rc.mats[id]) return false;
    if (rc.gloves) for (const id in rc.gloves) if (!st.gloves[id]) return false;
    return true;
  };
  const consume = (G.consume = (rc) => {
    const st = state;
    if (rc.coins) st.coins -= rc.coins;
    if (rc.auras) for (const id in rc.auras) { st.auras[id] -= rc.auras[id]; if (st.auras[id] <= 0) delete st.auras[id]; }
    if (rc.mats) for (const id in rc.mats) { st.mats[id] -= rc.mats[id]; if (st.mats[id] <= 0) delete st.mats[id]; }
    if (rc.gloves) for (const id in rc.gloves) delete st.gloves[id];
    if (!st.auras[st.equipped]) {
      const best = A.AURAS_SORTED.find((a) => st.auras[a.id] > 0);
      if (!st.auras.faint && !best) st.auras.faint = 1;
      G.equipAura(best ? best.id : 'faint', true);
    }
  });
  // rewards of every kind: coins, materials, potions
  G.grant = (r) => {
    if (r.coins) state.coins += r.coins;
    if (r.mats) for (const id in r.mats) state.mats[id] = (state.mats[id] || 0) + r.mats[id];
    if (r.pots) for (const id in r.pots) state.pots[id] = (state.pots[id] || 0) + r.pots[id];
  };
  G.craftGlove = (id) => {
    const g = A.GLOVE[id];
    if (state.gloves[id] || !G.canCraft(g.recipe)) { sfx('deny'); return false; }
    consume(g.recipe);
    state.gloves[id] = 1;
    state.stats.gloves++;
    G.equipGlove(id);
    sfx('craft');
    UI.toast('<small>FORGED</small><b>' + A.esc(g.n) + '</b><span>+' + Math.round(g.luck * 100) + '% luck. Now wearing it.</span>', { col: A.GLOVE_TIER_COL[g.tier], icon: '<img src="' + A.Icons.url('glove', id, 40) + '" alt="">', big: true });
    return true;
  };
  G.magnetOn = () => !!(state.charms && state.charms.lodestone && state.settings.magnet !== false);
  G.craftCharm = (id) => {
    const ch = A.CHARM[id];
    if (!ch || state.charms[id] || !G.canCraft(ch.recipe)) { sfx('deny'); return false; }
    consume(ch.recipe);
    state.charms[id] = 1;
    if (id === 'lodestone') state.settings.magnet = true;
    sfx('craft');
    UI.toast('<small>FORGED</small><b>' + A.esc(ch.n) + '</b><span>' + A.esc(ch.fx) + '.</span>', { col: ch.c, icon: '<img src="' + A.Icons.url('charm', id, 40) + '" alt="">', big: true });
    G.save();
    return true;
  };
  G.toggleMagnet = () => { state.settings.magnet = state.settings.magnet === false; sfx('ui'); G.save(); };
  G.brew = (id) => {
    const p = A.POTION[id];
    if (!G.canCraft(p.recipe)) { sfx('deny'); return false; }
    consume(p.recipe);
    state.pots[id] = (state.pots[id] || 0) + 1;
    state.stats.brews++;
    A.emit('did', 'brews', 1);
    sfx('brew');
    UI.toast('<small>BREWED</small><b>' + A.esc(p.n) + '</b>', { col: p.liq[0], icon: '<img src="' + A.Icons.url('potion', id, 40) + '" alt="">' });
    return true;
  };
  G.usePotion = (id) => {
    const p = A.POTION[id];
    if (!state.pots[id]) { sfx('deny'); return; }
    const fx = p.fx;
    if (fx.lure || fx.eclipse) {
      let pick;
      if (fx.lure) {
        const opts = ['windy', 'rain', 'snow', 'sand'];
        if (B.isNight()) opts.push('starfall', 'aurora', 'starfall');
        pick = A.pick(opts);
      } else {
        const r = Math.random();
        pick = r < 0.03 ? 'cosmic' : r < 0.15 ? 'fracture' : r < 0.5 ? 'hollow' : 'dream';
      }
      if (B.st.weather === pick) { sfx('deny'); UI.toast('<b>' + B.defs[pick].name + '</b> is already here. The potion fizzles back into the bottle.', { icon: UI.svg('close') }); return; }
      state.pots[id]--;
      if (B.st.weather) B.end();
      B.start(pick);
    } else {
      state.pots[id]--;
      if (fx.next) state.nextMult = Math.max(state.nextMult || 1, fx.next);
      if (fx.luck || fx.speed) {
        const ex = state.buffs.find((b) => b.id === id);
        if (ex) { ex.left += fx.dur; ex.dur = Math.max(ex.dur, ex.left); }
        else state.buffs.push({ id, left: fx.dur, dur: fx.dur, luck: fx.luck || 0, speed: fx.speed || 0 });
      }
    }
    if (!state.pots[id]) delete state.pots[id];
    sfx('drink');
    UI.toast('Drank <b>' + A.esc(p.n) + '</b><span>' + A.esc(p.d) + '</span>', { col: p.liq[0], icon: '<img src="' + A.Icons.url('potion', id, 40) + '" alt="">' });
  };
  G.bless = () => {
    if (state.blessCd > 0) return 'The sky needs time to hear you again. Come back in ' + A.fmtTime(state.blessCd) + '.';
    state.blessLeft = 300; state.blessCd = 600;
    sfx('bless');
    UI.toast('<small>BLESSING</small><b>Oren\'s Blessing</b><span>+25% luck for 5 minutes</span>', { col: '#9fc0ff', icon: UI.svg('bless') });
    return 'Oren lifts his staff to the sky and mutters something you don\'t catch. "There. The stars will lean your way a while." (+25% luck for 5 minutes)';
  };

  // ---------------- shop ----------------
  const SHOP_PERIOD = 300000;
  G.shop = () => {
    const seed = Math.floor(Date.now() / SHOP_PERIOD);
    if (!state.shop || state.shop.seed !== seed) {
      const rnd = A.seeded(seed * 7919 + 13);
      const items = [{ kind: 'mat', id: 'clover', stock: 8 }, { kind: 'mat', id: 'glimmer', stock: 8 }];
      const pool = [['mat', 'dewpearl', 6, 5], ['mat', 'frostpetal', 5, 4], ['mat', 'embergrain', 5, 4], ['mat', 'galefeather', 5, 4], ['mat', 'moonsilk', 3, 3], ['mat', 'starshard', 2, 1.5], ['mat', 'voidember', 1, 0.6], ['mat', 'fractalbit', 1, 0.25], ['mat', 'dreammote', 1, 0.25], ['potion', 'lucky', 3, 4], ['potion', 'swift', 3, 4]];
      while (items.length < 6) {
        const tot = pool.reduce((s, p) => s + p[3], 0);
        let x = rnd() * tot, pick = pool[0];
        for (const p of pool) { x -= p[3]; if (x <= 0) { pick = p; break; } }
        if (items.find((i) => i.id === pick[1])) continue;
        items.push({ kind: pick[0], id: pick[1], stock: pick[2] });
      }
      items.forEach((it) => (it.price = it.kind === 'mat' ? A.MAT[it.id].price : A.POTION[it.id].price));
      state.shop = { seed, items };
    }
    return { seed, items: state.shop.items, left: (SHOP_PERIOD - (Date.now() % SHOP_PERIOD)) / 1000 };
  };
  G.buy = (i) => {
    const it = state.shop && state.shop.items[i];
    if (!it || it.stock <= 0 || state.coins < it.price) { sfx('deny'); return; }
    state.coins -= it.price;
    it.stock--;
    if (it.kind === 'mat') state.mats[it.id] = (state.mats[it.id] || 0) + 1;
    else state.pots[it.id] = (state.pots[it.id] || 0) + 1;
    sfx('coin');
  };

  // ---------------- quests ----------------
  G.questProgress = (q) => {
    const st = state;
    switch (q.kind) {
      case 'rolls': return st.rolls;
      case 'nightRolls': return st.nightRolls;
      case 'discover': return Object.keys(st.found).length;
      case 'mats': return st.stats.mats;
      case 'gloves': return st.stats.gloves;
      case 'brews': return st.stats.brews;
      case 'fish': return st.fish.n;
      case 'fishKinds': return F.known();
      case 'rifts': return st.rift.n;
      case 'riftGold': return st.rift.gold;
      case 'weathers': return Object.keys(st.stats.weathers).length;
      case 'tier': return A.AURA[st.stats.best] && A.AURA[st.stats.best].tier >= q.goal ? q.goal : 0;
    }
    return 0;
  };
  G.questReady = (q) => !state.quests[q.id] && G.questProgress(q) >= q.goal && G.activeQuests().indexOf(q) >= 0;
  G.activeQuests = () => A.QUESTS.filter((q) => !state.quests[q.id]).slice(0, 3);
  G.claimQuest = (q) => {
    if (!q || !G.questReady(q)) return;
    state.quests[q.id] = 1;
    G.grant(q.reward);
    sfx('quest');
    UI.toast('<small>TASK COMPLETE</small><b>' + A.esc(q.n) + '</b><span>Rewards added to your satchel.</span>', { col: '#e8c76a', icon: UI.svg('quests') });
  };
  const notified = {};
  function checkQuests() {
    for (const q of G.activeQuests()) {
      if (!notified[q.id] && G.questProgress(q) >= q.goal) {
        notified[q.id] = 1;
        UI.toast('<small>TASK READY</small><b>' + A.esc(q.n) + '</b><span>Claim it from Lyra or the Tasks menu' + (A.mobile ? '' : ' (4)') + '.</span>', { col: '#e8c76a', icon: UI.svg('quests') });
        sfx('quest');
      }
    }
    UI.dot('quests', A.Daily.anyReady() || G.activeQuests().some((q) => G.questReady(q)));
  }

  // ---------------- talking ----------------
  G.startTalk = (n) => {
    if (G.talking || CS.active()) return;
    UI.closePanel();
    G.talking = n;
    UI.openDialog(n);
  };
  G.endTalk = () => {
    if (!G.talking) return;
    G.talking = null;
    UI.closeDialog();
    sfx('close');
  };

  // ---------------- save ----------------
  G.save = () => { const p = X.home() || player; state.x = p.x; state.y = p.y; A.Save.save(state); };
  function adopt(st) {
    state = G.state = st;
    G.glove = A.GLOVE[state.glove] || A.GLOVE.worn;
    G.equipAura(state.equipped, true);
    G.applySettings();
    UI.refreshAll();
    UI.buildFate();
  }
  G.importState = (st) => { adopt(st); G.save(); UI.rerender(); };
  G.reset = () => { A.Save.wipe(); adopt(A.Save.fresh()); player.x = A.Save.START.x; player.y = A.Save.START.y; G.pickups = []; G.save(); UI.rerender(); };

  // ---------------- codes ----------------
  // Codes are kept as salted hashes, so the plain text never appears in the source.
  // Typed codes ignore case, spaces and dashes.
  const hashCode = (s) => {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) { const ch = s.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  };
  const CODES = {
    // developer vault: one of every aura, every time it is used
    'c80o8i2020': () => {
      for (const a of A.AURAS) {
        state.auras[a.id] = (state.auras[a.id] || 0) + 1;
        if (!state.found[a.id]) state.found[a.id] = Math.max(1, state.rolls);
        if (a.r > state.stats.bestR) { state.stats.bestR = a.r; state.stats.best = a.id; }
      }
      spirePulse = 1;
      sfx('bless');
      UI.toast('<small>VAULT OPENED</small><b>Every aura is yours</b><span>' + A.AURAS.length + ' auras added to your storage.</span>', { col: '#ffd86b', icon: UI.svg('fate'), time: 6000 });
      return A.AURAS.length + ' auras added to your storage.';
    },
  };
  // gifts for everyone who has the code. Each works once per save
  const GIFTS = {
    '1tadf5vfva7': { coins: 300, pots: { lucky: 2 } },
    '1ylf4nwzvuu': { coins: 200, pots: { lucky: 1, swift: 2 } },
    'ecpqn1vljj': { coins: 500, pots: { fortune: 1 } },
  };
  const gift = (key) => {
    const g = GIFTS[key], got = [g.coins + ' coins', ...Object.keys(g.pots).map((id) => A.POTION[id].n + (g.pots[id] > 1 ? ' ×' + g.pots[id] : ''))].join(', ');
    (state.codes || (state.codes = {}))[key] = 1;
    G.grant(g);
    sfx('quest');
    UI.toast('<small>CODE REDEEMED</small><b>' + got + '</b>', { col: '#ffd86b', icon: UI.svg('coin'), time: 5000 });
    return 'You got ' + got + '.';
  };
  G.redeem = (raw) => {
    const code = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!code) return { ok: false, msg: 'Type a code first.' };
    const key = hashCode('aurafall:' + code), own = (o) => Object.prototype.hasOwnProperty.call(o, key);
    if (!own(CODES) && !own(GIFTS)) { sfx('deny'); return { ok: false, msg: 'That code doesn\'t work. Check the spelling.' }; }
    if (state.codes && state.codes[key]) { sfx('deny'); return { ok: false, msg: 'You\'ve already used this code.' }; }
    const msg = own(GIFTS) ? gift(key) : CODES[key]();
    G.save();
    UI.refreshAll();
    return { ok: true, msg };
  };

  // ---------------- cutscene replay (from the Index) ----------------
  // Plays cutscenes for auras already discovered. Nothing is granted: the aura is only
  // worn for show from the climax until the replay ends, then the equipped aura returns.
  const replay = { q: [], i: 0, n: 0, hold: 0, last: null, wait: null };
  G.replaying = false;
  G.replay = (ids) => {
    ids = (ids || []).filter((id) => A.AURA[id] && state.found[id] && A.AURA[id].tier >= 2);
    if (!ids.length || G.talking || G.replaying) return;
    UI.closePanel();
    // mid-roll (auto roll is almost always mid-roll): start as soon as this roll and its reveal finish
    if (G.rolling || CS.active()) {
      replay.wait = ids;
      UI.toast('Cutscene starts after this roll.', { icon: UI.svg('play'), time: 1800 });
      return;
    }
    replay.wait = null;
    replay.q = ids.slice(); replay.n = ids.length; replay.i = 0; replay.hold = 0;
    G.replaying = true;
    replayNext();
  };
  function replayNext() {
    const id = replay.q.shift();
    if (!id) { replayEnd(); return; }
    const a = A.AURA[id];
    replay.i++; replay.last = id;
    UI.replayBar(replay.i, replay.n, a);
    CS.play(a, {
      onApply: () => { G.aura = a; G.inst = new A.FX.Inst(a, { q: auraQ() }); UI.setAuraColor(); spireHum = Math.min(3, spireHum + 0.4 + a.tier * 0.5); },
      onDone: () => { replay.hold = replay.q.length ? 1.4 : 1.6; },
    });
  }
  function replayEnd() {
    G.replaying = false; replay.q = []; replay.hold = 0;
    UI.replayBar(null);
    G.equipAura(state.equipped, true);
    UI.openPanel('index', { sel: replay.last });
  }
  G.stopReplay = () => { if (!G.replaying) return; CS.stop(); replayEnd(); };
  G.replaySkip = () => {
    if (!G.replaying) return;
    if (CS.active()) CS.skip(true);
    else if (replay.hold > 0) { replay.hold = 0; replayNext(); }
  };

  // ---------------- pickups ----------------
  let pickT = 2;
  function spawnPickup() {
    for (let tries = 0; tries < 30; tries++) {
      let x, y;
      if (Math.random() < 0.65) { const a = Math.random() * TAU, r = 10 + Math.random() * 26; x = player.x + Math.cos(a) * r; y = player.y + Math.sin(a) * r; }
      else { x = (Math.random() - 0.5) * 2 * (W.BOUND - 6); y = (Math.random() - 0.5) * 2 * (W.BOUND - 6); }
      if (Math.abs(x) > W.BOUND - 6 || Math.abs(y) > W.BOUND - 6) continue;
      if (!W.free(x, y, 1.0)) continue;
      const m = A.pickMat();
      G.pickups.push({ id: m.id, x, y, t: Math.random() * 10, life: 240, born: 0 });
      return;
    }
  }
  function updatePickups(dt) {
    pickT -= dt;
    const max = B.st.weather && B.defs[B.st.weather].rare ? 26 : 20;
    if (pickT <= 0) { pickT = B.st.weather ? 3.2 : 5; if (G.pickups.length < max) spawnPickup(); }
    for (let i = G.pickups.length - 1; i >= 0; i--) {
      const p = G.pickups[i];
      p.t += dt; p.life -= dt; p.born = Math.min(1, p.born + dt * 2);
      const d = Math.hypot(p.x - player.x, p.y - player.y);
      if (d < 3.2 && !p.grab) p.grab = 0.0001;
      // Lodestone Charm: once a material has appeared, it flies to you from anywhere
      if (!p.grab && !p.mag && p.born >= 1 && G.magnetOn()) p.mag = 0.0001;
      if (p.mag && !p.grab) {
        p.mag += dt;
        const k = Math.min(d, dt * (12 + d * 2.4 + p.mag * 10)) / Math.max(d, 1e-6);
        p.dx = (player.x - p.x) / Math.max(d, 1e-6); p.dy = (player.y - p.y) / Math.max(d, 1e-6);
        p.sp = Math.min(1, (k * d) / Math.max(dt, 1e-4) / 30);
        p.x += (player.x - p.x) * k; p.y += (player.y - p.y) * k;
        p.life = Math.max(p.life, 5);
        if (Math.hypot(p.x - player.x, p.y - player.y) < 3.2) p.grab = 0.0001;
        continue;
      }
      if (p.grab) {
        p.grab += dt * 3;
        p.x += (player.x - p.x) * Math.min(1, dt * 10); p.y += (player.y - p.y) * Math.min(1, dt * 10);
        if (d < 0.9 || p.grab > 1) {
          G.pickups.splice(i, 1);
          state.mats[p.id] = (state.mats[p.id] || 0) + 1;
          state.stats.mats++;
          A.emit('did', 'mats', 1);
          sfx('pickup');
          const m = A.MAT[p.id];
          UI.toast('+1 <b style="color:' + m.c + '">' + A.esc(m.n) + '</b> <em>(' + state.mats[p.id] + ')</em>', { icon: '<img src="' + A.Icons.url('mat', p.id, 40) + '" alt="">', time: 2200, col: m.c });
          continue;
        }
      }
      if (p.life <= 0) G.pickups.splice(i, 1);
    }
  }

  // ---------------- input ----------------
  const keys = {};
  // the one action button: talk on, pull the line, or whatever is next to you
  function act() {
    if (G.talking) UI.dialogAdvance();
    else if (UI.panelId || G.replaying) return;
    else if (F.busy()) F.press();
    else if (G.near) G.near.go ? G.near.go() : G.startTalk(G.near);
  }
  const typing = () => { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT'); };
  window.addEventListener('keydown', (e) => {
    if (typing()) { if (e.key === 'Escape') document.activeElement.blur(); return; }
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (!G.started) { if (k === 'enter' || k === ' ') { e.preventDefault(); G.begin(); } return; }
    if (k === ' ') {
      e.preventDefault();
      if (e.repeat) return;
      if (G.replaying) G.replaySkip();
      else if (CS.active()) CS.skip();
      else if (G.talking) UI.dialogAdvance();
      else G.roll();
    } else if (k === 'e') {
      if (!e.repeat) act();
    } else if (k === 'escape') {
      if (G.replaying) G.stopReplay();
      else if (CS.active()) CS.skip();
      else if (G.talking) G.endTalk();
      else if (UI.panelId) UI.closePanel();
      else if (X.inside) X.quit();
      else if (F.busy()) { if (!F.locked()) F.press(); }
      else UI.openPanel('settings');
    } else if (k === 'q') G.toggleAuto();
    else if (k === 'f') G.toggleQuick();
    else if (k >= '1' && k <= '9') {
      const i = +k - 1;
      if (G.talking) UI.choose(i);
      else if (!CS.active() && !G.replaying) { const ids = ['storage', 'index', 'bag', 'quests', 'settings', 'ranks']; if (UI.PANELS[ids[i]]) { sfx('ui'); UI.togglePanel(ids[i]); } }
    }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) >= 0) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  window.addEventListener('pointerdown', (e) => {
    if (e.target.closest('#replay-bar')) return;
    if (G.replaying) { if (!e.target.closest('.panel, .dialog')) G.replaySkip(); }
    else if (CS.active() && !e.target.closest('.panel, .dialog')) CS.skip();
  });

  // touch joystick
  const joy = { on: false, id: null, x0: 0, y0: 0, dx: 0, dy: 0 };
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const joyEl = document.getElementById('joy'), knob = document.getElementById('joy-knob');
  if (isTouch) document.body.classList.add('touch');
  cv.addEventListener('touchstart', (e) => {
    for (const t of e.changedTouches) {
      if (joy.on || t.clientX > window.innerWidth * 0.5) continue;
      joy.on = true; joy.id = t.identifier; joy.x0 = t.clientX; joy.y0 = t.clientY; joy.dx = joy.dy = 0;
      joyEl.style.left = t.clientX + 'px'; joyEl.style.top = t.clientY + 'px'; joyEl.classList.add('show');
    }
  }, { passive: true });
  cv.addEventListener('touchmove', (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier !== joy.id) continue;
      let dx = t.clientX - joy.x0, dy = t.clientY - joy.y0;
      const d = Math.hypot(dx, dy), m = 46;
      if (d > m) { dx *= m / d; dy *= m / d; }
      joy.dx = dx / m; joy.dy = dy / m;
      knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    }
  }, { passive: true });
  const joyEnd = (e) => { for (const t of e.changedTouches) if (t.identifier === joy.id) { joy.on = false; joy.dx = joy.dy = 0; joyEl.classList.remove('show'); knob.style.transform = ''; } };
  cv.addEventListener('touchend', joyEnd); cv.addEventListener('touchcancel', joyEnd);
  const talkBtn = document.getElementById('b-talk');
  if (talkBtn) talkBtn.addEventListener('click', act);
  // with a fish on, a click or tap anywhere on the world counts too
  cv.addEventListener('pointerdown', () => { if (F.hot() && !G.replaying && !UI.panelId) F.press(); });

  // ---------------- update ----------------
  function updatePlayer(dt) {
    let ix = 0, iy = 0;
    const block = G.talking || (CS.active() && !(X.inside && CS.cur.kind === 'spark')) || !G.started || F.locked() || X.stunned();
    if (!block) {
      if (keys.w || keys.arrowup) iy -= 1;
      if (keys.s || keys.arrowdown) iy += 1;
      if (keys.a || keys.arrowleft) ix -= 1;
      if (keys.d || keys.arrowright) ix += 1;
      if (joy.on) { ix += joy.dx; iy += joy.dy; }
    }
    const il = Math.hypot(ix, iy);
    if (il > 1) { ix /= il; iy /= il; }
    const speed = 10.5;
    const tx = ix * speed, ty = iy * speed;
    const k = Math.min(1, dt * 12);
    player.vx += (tx - player.vx) * k; player.vy += (ty - player.vy) * k;
    const [nx, ny] = (X.inside ? X.collide : W.collide)(player.x + player.vx * dt, player.y + player.vy * dt, 0.75);
    const mv = Math.hypot(nx - player.x, ny - player.y) / Math.max(dt, 1e-4);
    player.x = nx; player.y = ny;
    const fz = X.inside ? 0 : W.floorAt(player.x, player.y);
    player.z += (fz - player.z) * Math.min(1, dt * 14);
    const moving = A.clamp(mv / speed, 0, 1);
    player.walkAmt += (moving - player.walkAmt) * Math.min(1, dt * 10);
    player.walk += dt * mv * 0.62;
    if (il > 0.1) player.yaw = A.angLerp(player.yaw, Math.atan2(iy, ix), Math.min(1, dt * 14));
    else if (G.talking) player.yaw = A.angLerp(player.yaw, Math.atan2(G.talking.y - player.y, G.talking.x - player.x), Math.min(1, dt * 8));
  }

  function update(dt, rdt) {
    CS.update(rdt);
    B.update(dt);
    updatePlayer(dt);
    if (G.started) { F.update(dt); X.update(dt); }
    player.hop = G.inst.ride(player.walk, player.walkAmt);
    host.x = player.x; host.y = player.y; host.z = player.z + player.hop; host.yaw = player.yaw; host.moving = player.walkAmt; host.walk = player.walk;
    if (!(CS.film && CS.film.covers())) G.inst.update(dt, host);
    const npc = NPC.update(dt, player);
    G.near = !G.started || X.inside || F.busy() ? null : X.near(player) || npc || F.near(player);
    for (const n of NPC.list) {
      const target = G.talking === n ? Math.atan2(player.y - n.y, player.x - n.x) : n.d.yaw;
      n.yaw = A.angLerp(n.yaw, target, Math.min(1, dt * 4));
      if (G.talking === n) n.headYaw *= 0.8;
    }
    if (!G.started) return;
    if (!X.inside) updatePickups(dt);
    if (G.rolling) {
      G.rollT += rdt;
      UI.reelUpdate(rdt);
      if (G.rollT >= G.rollDur) finishRoll();
    } else if (state.settings.auto && !CS.active() && !G.talking) G.roll();
    if (replay.hold > 0) { replay.hold -= rdt; if (replay.hold <= 0) replayNext(); }
    if (replay.wait && !G.rolling && !CS.active() && !G.talking) { const w = replay.wait; replay.wait = null; G.replay(w); }
    // timers (real time)
    for (const b of state.buffs) b.left -= rdt;
    const ended = state.buffs.filter((b) => b.left <= 0);
    if (ended.length) {
      state.buffs = state.buffs.filter((b) => b.left > 0);
      ended.forEach((b) => UI.toast(A.esc(A.POTION[b.id].n) + ' wore off.', { icon: '<img src="' + A.Icons.url('potion', b.id, 40) + '" alt="">', time: 2400 }));
    }
    if (state.blessLeft > 0) { state.blessLeft -= rdt; if (state.blessLeft <= 0) { state.blessLeft = 0; UI.toast('Oren\'s Blessing faded.', { icon: UI.svg('bless'), time: 2400 }); } }
    if (state.blessCd > 0) state.blessCd = Math.max(0, state.blessCd - rdt);
    state.time += rdt;
    spirePulse = Math.max(0, spirePulse - rdt * 1.6);
    spireHum = Math.max(0, spireHum - rdt * 0.6);
    G._qT = (G._qT || 0) - rdt;
    if (G._qT <= 0) { G._qT = 1; checkQuests(); }
    G._sT = (G._sT || 0) - rdt;
    if (G._sT <= 0) { G._sT = 10; G.save(); }
  }

  // biome events
  A.on('biome', (id) => {
    if (!state) return;
    state.stats.weathers[id] = 1;
    state.stats.biomesSeen[id] = 1;
    const d = B.defs[id];
    sfx('biome');
    if (d.rare) CS.biome(id);
    if (G.started) UI.biomeBanner(id);
  });
  A.on('biomeEnd', (id) => { if (G.started && id) UI.toast(A.esc(B.defs[id].name) + ' passes.', { icon: '<span style="color:' + B.defs[id].col + '">' + '·' + '</span>', time: 2600 }); });
  A.on('thunder', () => sfx('thunder'));

  // ---------------- render ----------------
  const crystalMesh = R.G.crystal(6, 1.15, 2.3, 1.7);
  const shardMesh = R.G.crystal(4, 0.32, 0.7, 0.5);
  const pickMesh = R.G.crystal(5, 0.34, 0.62, 0.42);
  let W0 = 0, H0 = 0, D0 = 0, spireLight = null, fxDirty = true, fxShown = true;
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, gfx().dpr) * gfx().rs;
    if (w === W0 && h === H0 && dpr === D0) return;
    W0 = w; H0 = h; D0 = dpr;
    for (const c of [cv, fcv]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + 'px'; c.style.height = h + 'px'; }
    R.W = w; R.H = h; R.dpr = dpr;
  }

  const camS = { x: 0, y: 8, zoom: 20 };
  let snap = true; // the title opens with the camera already in place, so its ground can come from the tiles at once
  // after a jump to somewhere else: put the camera there at once, and start the aura fresh so nothing trails behind
  G.snapCam = () => { snap = true; };
  G.freshAura = () => { G.inst = new A.FX.Inst(G.aura, { q: auraQ() }); };
  // the browser's graphics came back after a crash: everything drawn in advance is empty, so it's all drawn again
  A.onWipe(() => { if (G.aura) G.freshAura(); });
  let wipeT = 0;
  document.addEventListener('contextrestored', () => { clearTimeout(wipeT); wipeT = setTimeout(A.wipe, 60); }, true);
  function updateCamera(rdt, t) {
    let tx = player.x + player.vx * 0.12, ty = player.y + player.vy * 0.12 - 1.2;
    const base = A.clamp(Math.min(R.H / 40, R.W / 52), 12, 34);
    let z = base;
    if (!G.started) {
      const a = t * 0.05;
      tx = Math.cos(a) * 14; ty = Math.sin(a) * 10 + 4; z = base * 0.85;
    } else if (X.inside) {
      [tx, ty] = X.cam(); z = X.zoom();
    } else if (G.talking) {
      tx = (player.x + G.talking.x) / 2; ty = (player.y + G.talking.y) / 2 - 1.5; z = base * 1.45;
      // keep the pair above the dialogue box
      ty += (R.H * 0.16) / (z * R.S);
    }
    // a filmed cutscene holds the camera itself
    const fc = CS.film && CS.film.shot(base, tx, ty, z, camS);
    if (fc) { camS.x = tx = fc.x; camS.y = ty = fc.y; camS.zoom = z = fc.zoom; snap = false; } else z *= CS.camZoom();
    if (snap) { snap = false; camS.x = tx; camS.y = ty; camS.zoom = z; }
    const k = Math.min(1, rdt * (G.talking ? 3.5 : 6));
    camS.x += (tx - camS.x) * k; camS.y += (ty - camS.y) * k; camS.zoom += (z - camS.zoom) * Math.min(1, rdt * 4);
    if (Math.abs(z - camS.zoom) < 0.002) camS.zoom = z; // settle exactly, so cached layers can be reused
    R.cam.x = camS.x; R.cam.y = camS.y; R.cam.zoom = camS.zoom;
    const sh = state && state.settings.shake ? CS.shake() : 0;
    R.cam.sx = sh ? (Math.random() - 0.5) * sh * 16 : 0;
    R.cam.sy = sh ? (Math.random() - 0.5) * sh * 16 : 0;
  }

  function drawProp(ctx, p, t, lw) {
    if (W.propDraw[p.kind]) return W.propDraw[p.kind](ctx, p, t, lw);
    if (p.kind === 'cauldron') {
      const by = R.by(p.y, p.z);
      ctx.save();
      ctx.fillStyle = '#2bd66a';
      ctx.beginPath(); ctx.ellipse(p.x, by, 1.05, 1.05 * R.S, 0, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(160,255,190,0.35)';
      ctx.beginPath(); ctx.ellipse(p.x - 0.2, by - 0.08, 0.6, 0.3 * R.S, 0, 0, TAU); ctx.fill();
      for (let i = 0; i < 6; i++) {
        const ph = (t * 0.9 + i * 0.37) % 1;
        const bx = p.x + Math.sin(i * 2.3) * 0.6, byy = by + Math.cos(i * 1.7) * 0.3 * R.S;
        ctx.strokeStyle = 'rgba(200,255,210,' + (0.8 * (1 - ph)) + ')'; ctx.lineWidth = 0.05;
        ctx.beginPath(); ctx.arc(bx, byy, 0.06 + ph * 0.18, 0, TAU); ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 5; i++) {
        const ph = (t * 0.35 + i / 5) % 1;
        ctx.fillStyle = 'rgba(170,255,200,' + (0.18 * Math.sin(ph * Math.PI)) + ')';
        ctx.beginPath(); ctx.arc(p.x + Math.sin(t + i * 2) * 0.4, by - ph * 3.4, 0.35 + ph * 0.7, 0, TAU); ctx.fill();
      }
      ctx.restore();
    } else if (p.kind === 'forge') {
      const by = R.by(p.y + 0.6, p.z);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const f = 0.8 + Math.sin(t * 13) * 0.1 + Math.sin(t * 7.3) * 0.1;
      ctx.globalAlpha = f;
      ctx.drawImage(A.glowSprite('#ff8a3a', 1), p.x - 1.6, by - 1.6, 3.2, 3.2);
      for (let i = 0; i < 7; i++) {
        const ph = (t * 0.7 + i / 7) % 1;
        ctx.fillStyle = 'rgba(255,' + (150 + i * 12) + ',60,' + (1 - ph) + ')';
        ctx.fillRect(p.x + Math.sin(i * 3.1 + t) * 0.5, by - 0.4 - ph * 2.6, 0.09, 0.09);
      }
      ctx.restore();
    } else if (p.kind === 'orrery') {
      const by = R.by(p.y, p.z + 1.6);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(A.glowSprite('#ffd66b', 1), p.x - 0.9, by - 0.9, 1.8, 1.8);
      ctx.globalCompositeOperation = 'source-over';
      const orbits = [[0.9, 1.4, '#9fc0ff'], [1.5, 0.8, '#ff9e7a'], [2.1, 0.5, '#c9a2ff']];
      for (const [r, sp, c] of orbits) {
        ctx.strokeStyle = 'rgba(232,199,106,0.55)'; ctx.lineWidth = 0.05;
        ctx.beginPath(); ctx.ellipse(p.x, by, r, r * R.S, 0, 0, TAU); ctx.stroke();
        const a = t * sp;
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * r, by + Math.sin(a) * r * R.S, 0.17, 0, TAU); ctx.fill();
      }
    }
  }

  let solo = false; // the world without you in it, for a cutscene's own picture of the place
  function drawPlayer(t, lw) {
    if (solo) return;
    const list = [];
    const gl = G.glove.rainbow ? Object.assign({}, G.glove.r, { gem: A.toHex(A.hslRgb(t * 90, 80, 70)) }) : G.glove.r;
    host.rig = A.Char.emit(list, { x: player.x, y: player.y, z: player.z + (player.hop || 0), yaw: player.yaw, walk: player.walk, walkAmt: player.walkAmt, t, tint: G.inst.tint(), glove: gl, pose: F.busy() ? F.pose(G.inst.pose(host), t) : G.inst.pose(host) || undefined });
    if (F.busy()) F.emitRod(list, host.rig);
    host.faces = list; host.lw = lw;
    G.inst.draw(ctx, host, 'back');
    ctx.lineWidth = lw;
    if (!X.blink()) R.drawList(ctx, list, lw);
    G.inst.draw(ctx, host, 'front');
    ctx.lineWidth = lw;
  }

  function render(t, rdt) {
    resize();
    const Wd = R.W, Hd = R.H, dpr = R.dpr;
    updateCamera(rdt, t);
    if (CS.film && CS.film.covers()) { renderTop(t); return; } // nothing of the world shows: leave it undrawn
    solo = !!CS.film && CS.film.solo();
    if (X.inside) { renderRift(t, 1 / R.cam.zoom); renderTop(t); return; }
    const fx = B.fx();
    W.cacheTick(R.cam.zoom * dpr);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    const v = R.view();
    const lw = 1 / R.cam.zoom;
    // the still ground comes from cached tiles; while zoom or palette is sliding it's drawn fresh
    // in the cosmic void the ground is see-through, so the void goes down first
    const voidUnder = fx.cosmic > 0;
    if (voidUnder) {
      ctx.fillStyle = A.rgb(A.mul(W.pal.ground, 0.92));
      ctx.fillRect(0, 0, cv.width, cv.height);
      if (fx.cosmic > 0.01) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); B.drawBackdrop(ctx, Wd, Hd, t); }
    }
    if (!W.drawGroundTiles(ctx, cv.width, cv.height, fx)) {
      if (!voidUnder) {
        ctx.fillStyle = A.rgb(A.mul(W.pal.ground, 0.92));
        ctx.fillRect(0, 0, cv.width, cv.height);
      }
      R.worldTransform(ctx);
      ctx.lineWidth = lw;
      ctx.lineJoin = 'round';
      W.drawGroundFlat(ctx, v, fx);
    }
    R.worldTransform(ctx);
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    W.drawGroundLive(ctx, t, fx, v);
    ctx.lineWidth = lw;
    for (const o of W.floorStatics) {
      const bb = o.bb;
      if (bb[2] < v.x0 || bb[0] > v.x1 || bb[3] < v.y0 || bb[1] > v.y1) continue;
      if (!W.drawStaticCached(ctx, o, 1, lw)) { ctx.lineWidth = lw; W.drawStatic(ctx, o, 1); }
    }
    B.drawGroundFX(ctx, v, t);
    X.drawGround(ctx, t);
    // aura light pool: darkens the ground a touch and tints it so glows read in daylight
    const at = G.aura.tier;
    if (at >= 1 && !solo) {
      const col = G.aura.rainbow ? A.toHex(A.hslRgb(t * 60, 80, 65)) : G.aura.c[0];
      const r = 3.2 + at * 0.9, dk = (0.08 + at * 0.035) * (1 - B.darkness());
      ctx.save();
      ctx.translate(player.x, R.by(player.y, player.z)); ctx.scale(1, R.S);
      const g1 = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.4);
      g1.addColorStop(0, 'rgba(8,10,24,' + dk + ')'); g1.addColorStop(0.6, 'rgba(8,10,24,' + dk * 0.6 + ')'); g1.addColorStop(1, 'rgba(8,10,24,0)');
      ctx.fillStyle = g1; ctx.beginPath(); ctx.arc(0, 0, r * 1.4, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      const g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g2.addColorStop(0, A.rgb(col, 0.16 + at * 0.015)); g2.addColorStop(1, A.rgb(col, 0));
      ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
      ctx.restore();
    }
    // aura ground layer
    if (!solo) G.inst.draw(ctx, host, 'ground');
    // shadows
    if (!solo) { const lf = Math.min(3, G.inst.lift || 0); ctx.save(); ctx.translate(0, -player.z * R.C); A.Char.shadow(ctx, player.x, player.y, 1.5 * (1 - lf * 0.12), 0.34 * (1 - lf * 0.16)); ctx.restore(); }
    for (const n of NPC.list) { ctx.save(); ctx.translate(0, -n.z * R.C); A.Char.shadow(ctx, n.x, n.y, 1.5, 0.3); ctx.restore(); }
    for (const p of G.pickups) A.Char.shadow(ctx, p.x, p.y, 0.6, 0.25 * p.born);

    // dynamic objects
    const dyn = [];
    dyn.push({ key: player.y + 0.01, draw: () => drawPlayer(t, lw) });
    if (F.busy() || F.fx.length) dyn.push({ key: player.y + 0.02, draw: () => F.draw(ctx, t) });
    if (X.open) dyn.push({ key: X.open.y, draw: () => X.drawTear(ctx, t, lw) });
    for (const n of NPC.list) {
      if (n.x < v.x0 - 4 || n.x > v.x1 + 4) continue;
      dyn.push({ key: n.y, draw: () => { const list = []; NPC.emit(list, n, G.talking === n); R.drawList(ctx, list, lw); } });
    }
    for (const p of G.pickups) {
      if (p.x < v.x0 - 2 || p.x > v.x1 + 2) continue;
      dyn.push({ key: p.y, draw: () => {
        const m = A.MAT[p.id], z = 0.9 + Math.sin(p.t * 2.4) * 0.22 + (p.grab ? p.grab * 1.5 : 0) + (p.mag ? Math.min(1, p.mag * 3) * 1.2 : 0);
        const s = p.born * (p.life < 3 ? p.life / 3 : 1);
        const by = R.by(p.y, z);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (p.mag && !p.grab && p.sp) {
          // pulled by the Lodestone: a short comet trail behind it
          for (let i = 1; i <= 5; i++) {
            const o = i * 0.55 * p.sp, r = 1.3 - i * 0.18;
            ctx.globalAlpha = 0.4 * (1 - i / 6) * s;
            ctx.drawImage(A.glowSprite(m.c), p.x - p.dx * o - r, R.by(p.y - p.dy * o, z) - r, r * 2, r * 2);
          }
        }
        ctx.globalAlpha = 0.55 * s;
        ctx.drawImage(A.glowSprite(m.c), p.x - 1.6, by - 1.6, 3.2, 3.2);
        ctx.restore();
        const list = [];
        R.emit(list, pickMesh, M.chain(M.t(p.x, p.y, z), M.rz(p.t * 1.6), M.s(s)), { c: A.hex(m.c), e: 0.45, ol: 0.55 });
        R.drawList(ctx, list, lw);
        // sparkle
        const sp = (p.t * 0.8) % 1;
        if (sp < 0.3) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin(sp / 0.3 * Math.PI); ctx.fillStyle = '#ffffff'; A.FX.star4(ctx, p.x + 0.3, by - 0.5, 0.35); ctx.fill(); ctx.restore(); }
      } });
    }
    for (const p of W.props) {
      const m = p.m || 4, py = p.y * R.S;
      if (p.x < v.x0 - m || p.x > v.x1 + m || py < v.y0 - m || py - p.z * R.C > v.y1 + m) continue;
      dyn.push({ key: p.y + 1.25, draw: () => drawProp(ctx, p, t, lw) });
    }
    // spire crystal
    const sp = W.spots.spire;
    dyn.push({ key: 4.31, draw: () => {
      const pulse = spirePulse + Math.min(1, spireHum) * 0.5;
      const z = sp.z + Math.sin(t * 1.2) * 0.35;
      const col = A.mix([188, 210, 255], A.hex(G.aura.rainbow ? A.toHex(A.hslRgb(t * 60, 80, 70)) : G.aura.c[0]), 0.45);
      const by = R.by(sp.y, z + 0.3);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.5 + pulse * 0.5;
      const gr = 5 + pulse * 4;
      ctx.drawImage(A.glowSprite(A.toHex(col)), sp.x - gr, by - gr, gr * 2, gr * 2);
      if (G.rolling) {
        ctx.globalAlpha = 0.5 * (1 - (G.rollT * 3) % 1);
        ctx.strokeStyle = A.rgb(col); ctx.lineWidth = 0.12;
        const rr = ((G.rollT * 3) % 1) * 6;
        ctx.beginPath(); ctx.ellipse(sp.x, by, rr, rr * R.S, 0, 0, TAU); ctx.stroke();
      }
      ctx.restore();
      const list = [];
      const spin = t * 0.5 + (G.rolling ? G.rollT * 6 : 0);
      R.emit(list, crystalMesh, M.chain(M.t(sp.x, sp.y, z), M.rz(spin)), { c: col, e: 0.5 + pulse * 0.4, ol: 0.72 });
      for (let i = 0; i < 3; i++) {
        const a = spin * 1.6 + (i / 3) * TAU;
        R.emit(list, shardMesh, M.chain(M.t(sp.x + Math.cos(a) * 2.2, sp.y + Math.sin(a) * 2.2, z + Math.sin(t * 2 + i) * 0.4), M.rz(-spin * 2)), { c: col, e: 0.6, ol: 0.7 });
      }
      R.drawList(ctx, list, lw);
    } });
    dyn.sort((a, b) => a.key - b.key);

    // statics merged with dynamics
    let di = 0;
    const pbx0 = player.x - 1.6, pbx1 = player.x + 1.6, pby1 = R.by(player.y, player.z), pby0 = R.by(player.y, player.z + 5);
    for (const o of W.statics) {
      while (di < dyn.length && dyn[di].key <= o.key) { dyn[di++].draw(); }
      const bb = o.bb;
      if (bb[2] < v.x0 || bb[0] > v.x1 || bb[3] < v.y0 || bb[1] > v.y1) continue;
      let a = 1;
      if (o.fade) {
        const occ = o.key > player.y && bb[0] < pbx1 && bb[2] > pbx0 && bb[1] < pby1 && bb[3] > pby0;
        const tg = occ ? 0.35 : 1;
        let fa = o._fa === undefined ? 1 : o._fa;
        fa += (tg - fa) * Math.min(1, rdt * 8);
        if (Math.abs(tg - fa) < 0.002) fa = tg;
        o._fa = a = fa;
      }
      if (!W.drawStaticCached(ctx, o, a, lw)) { ctx.lineWidth = lw; W.drawStatic(ctx, o, a); }
    }
    while (di < dyn.length) dyn[di++].draw();

    // lighting
    // lights that never move come first (the lighting pass caches them); the spire's light only moves while it pulses
    const lights = W.lights.slice();
    if (!spireLight || spireLight.x !== sp.x || spireLight.y !== sp.y || spireLight.z !== sp.z) spireLight = { x: sp.x, y: sp.y, z: sp.z, r: 7, c: '#bcd2ff', f: 0.5 };
    if (spirePulse === 0) lights.push(spireLight);
    const nStatic = lights.length;
    const al = G.inst.light();
    if (!solo) lights.push({ x: player.x, y: player.y, z: player.z + 2.4, r: al.r, c: al.c, f: al.f, g: al.g });
    for (const p of G.pickups) lights.push({ x: p.x, y: p.y, z: 1, r: 3.4, c: A.MAT[p.id].c, f: 0.55 });
    const rl = X.light(); if (rl) lights.push(rl);
    if (spirePulse !== 0) lights.push({ x: sp.x, y: sp.y, z: sp.z, r: 7 + spirePulse * 12, c: '#bcd2ff', f: 0.5 + spirePulse * 0.5 });
    B.drawLighting(ctx, Wd, Hd, dpr, lights, t, nStatic);
    // luminous parts of the aura stay bright through the night, then its floating title
    R.worldTransform(ctx);
    ctx.lineWidth = lw;
    if (!solo) G.inst.draw(ctx, host, 'post');
    W.drawLate(ctx, t, v);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (titled() && !F.hot()) A.Plate.world(ctx, G.aura, G.inst, host, t);
    if (F.s === 'bite' || F.say) { R.worldTransform(ctx); F.drawTop(ctx); }
    B.drawWeather(ctx, Wd, Hd, t, rdt);
    const gl = solo ? 0 : fx.fracture * 0.5 + (G.inst.glitchAmt || 0);
    B.glitch(ctx, cv, gl, t);
    renderTop(t);
  }
  const titled = () => A.Plate && state.settings.titles !== false && !(CS.active() && CS.cur.kind !== 'spark');

  // inside a rift: the disc, what's on it and you
  function renderRift(t, lw) {
    const dpr = R.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    X.drawBack(ctx, R.W, R.H, t);
    R.worldTransform(ctx); ctx.lineWidth = lw; ctx.lineJoin = 'round';
    X.drawFloor(ctx, t, lw);
    ctx.lineWidth = lw;
    if (!solo) { G.inst.draw(ctx, host, 'ground'); A.Char.shadow(ctx, player.x, player.y, 1.5, 0.34); }
    const dyn = [{ key: player.y + 0.01, draw: () => drawPlayer(t, lw) }];
    X.things(dyn, ctx, t, lw);
    dyn.sort((a, b) => a.key - b.key);
    for (const d of dyn) { ctx.lineWidth = lw; d.draw(); }
    R.worldTransform(ctx); ctx.lineWidth = lw;
    if (!solo) G.inst.draw(ctx, host, 'post');
    X.drawOver(ctx, t, lw);
    X.drawFx(ctx);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (titled()) A.Plate.world(ctx, G.aura, G.inst, host, t);
  }

  // on top of either: the cover between places, and cutscenes
  function renderTop() {
    const Wd = R.W, Hd = R.H, dpr = R.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    X.drawVeil(ctx, Wd, Hd);
    // overlay canvas: cutscenes. When nothing plays it stays cleared and hidden, so the browser
    // doesn't have to repaint and blend an empty full-screen layer every frame
    const fxOn = CS.active() || !!CS.biomeCard;
    if (fxOn || fxDirty) {
      fctx.setTransform(1, 0, 0, 1, 0, 0);
      fctx.clearRect(0, 0, fcv.width, fcv.height);
      fxDirty = fxOn;
    }
    if (fxOn !== fxShown) { fxShown = fxOn; fcv.style.visibility = fxOn ? 'visible' : 'hidden'; }
    if (fxOn) {
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      CS.draw(fctx, Wd, Hd, cv);
    }
  }

  // ---------------- loop ----------------
  let last = performance.now(), T = 0, fpsAcc = 0, fpsN = 0;
  G.fps = 60;
  function frame(now) {
    if (document.hidden) { requestAnimationFrame(frame); return; } // the worker clock runs things while hidden
    perfTick(now);
    const rdt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    const dt = rdt * CS.timeScale();
    T += dt;
    try {
      update(dt, rdt);
      render(T, rdt);
      UI.update(rdt, now / 1000);
    } catch (e) {
      console.error(e);
    }
    fpsAcc += rdt; fpsN++;
    if (fpsAcc > 1) { G.fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
    requestAnimationFrame(frame);
  }

  // Browsers stop requestAnimationFrame in hidden tabs. While hidden, a worker clock (worker timers
  // are not throttled like page timers) keeps rolling, timers, weather and pickups going; nothing is drawn.
  function bgTick() {
    if (!document.hidden) return;
    const now = performance.now();
    let left = Math.min(2, Math.max(0, (now - last) / 1000));
    last = now;
    try {
      while (left > 1e-4) {
        const rdt = Math.min(0.05, left);
        left -= rdt;
        const dt = rdt * CS.timeScale();
        T += dt;
        update(dt, rdt);
      }
      UI.update(0.2, now / 1000);
    } catch (e) {
      console.error(e);
    }
  }
  function startBgClock() {
    let worker = null;
    try {
      const src = 'setInterval(function(){postMessage(0)},100);';
      const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      worker = new Worker(url);
      worker.onmessage = bgTick;
    } catch (e) { worker = null; }
    if (!worker) setInterval(bgTick, 100);
  }

  // ---------------- boot ----------------
  G.begin = () => {
    if (G.started) return;
    G.started = true;
    A.Audio && A.Audio.init();
    G.applySettings();
    const ttl = document.getElementById('title');
    ttl.classList.add('gone');
    // once faded out, take it out of rendering entirely so its looping animations stop costing frames
    setTimeout(() => { if (ttl.classList.contains('gone')) ttl.style.display = 'none'; }, 1200);
    document.getElementById('hud').classList.remove('hidden');
    // one notice for people coming back to a changed place
    if (state.rolls > 0 && !state.seen.pier) setTimeout(() => UI.toast('<small>NEW</small><b>Fishing, rifts and daily tasks</b><span>The map has changed too. The pier is south-west of the plaza, and Lyra has today\'s tasks.</span>', { col: '#7fd6ef', icon: UI.svg('index'), time: 9000, big: true }), 900);
    state.seen.pier = 1;
    if (UI.PANELS.ranks && state.rolls > 0 && !state.seen.ranks) setTimeout(() => UI.toast('<small>NEW</small><b>Leaderboard</b><span>See who has the rarest aura, this week and of all time.</span>', { col: '#ffd86b', icon: UI.svg('ranks'), time: 9000 }), 2600);
    state.seen.ranks = 1;
    const xm = 'xmas' + new Date(Date.now() - 20 * 864e5).getFullYear();
    if (A.inSeason('xmas') && !state.seen[xm] && state.rolls > 0) { state.seen[xm] = 1; setTimeout(() => UI.toast('<small>CHRISTMAS</small><b>Two auras you can only roll until 6 January</b><span>They come up 3 times as often in Snowfall, and it snows more than usual.</span>', { col: '#ffd98a', time: 9000 }), 4200); }
    if (state.rolls === 0) {
      const m = A.mobile, x0 = player.x, y0 = player.y, walked = () => Math.hypot(player.x - x0, player.y - y0) > 5;
      let tr = null, tw = null;
      setTimeout(() => { if (!state.rolls) tr = UI.toast('<small>WELCOME</small><b>The Fate Spire is listening</b><span>' + (m ? 'Tap the ROLL button to roll an aura.' : 'Press <kbd>Space</kbd> or the ROLL button to roll an aura.') + '</span>', { col: '#bcd2ff', icon: UI.svg('fate'), time: 7000 }); }, 600);
      setTimeout(() => { if (!walked()) tw = UI.toast(m ? '<b>Walk with your left thumb</b><span>Drag on the left side of the screen. Tap TALK near villagers. Pick up glowing materials.</span>' : '<b>Walk with WASD</b><span>Talk to villagers with <kbd>E</kbd>. Pick up glowing materials.</span>', { icon: UI.svg('bag'), time: 7000 }); }, 2200);
      // each goes as soon as you've done what it says
      const t0 = Date.now(), iv = setInterval(() => {
        if (state.rolls) UI.untoast(tr);
        if (walked()) UI.untoast(tw);
        if (Date.now() - t0 > 10000) clearInterval(iv);
      }, 250);
    }    A.Steps && A.Steps.tick();
  };

  function boot() {
    W.build();
    B.update(0);
    state = G.state = A.Save.load();
    player.x = state.x || 0; player.y = state.y || A.Save.START.y;
    // the map can change under an old save: never start inside a wall or in the lake
    if (!W.free(player.x, player.y, 0.7)) { player.x = A.Save.START.x; player.y = A.Save.START.y; }
    G.glove = A.GLOVE[state.glove] || A.GLOVE.worn;
    G.aura = A.AURA[state.equipped];
    // automatic starts where this device ended up last time; with no GPU, no higher than 6
    pf.lvl = A.clamp(state.settings.gfxNow | 0 || TOP, 1, TOP);
    if (noGPU()) pf.lvl = Math.min(pf.lvl, 6);
    perfSet(pf.lvl);
    G.inst = new A.FX.Inst(G.aura, { q: auraQ() });
    NPC.init();
    UI.init(G);
    F.init(G, UI); X.init(G, UI); A.Daily.init(G, UI);
    adopt(state);
    camS.x = player.x; camS.y = player.y;
    document.getElementById('b-begin').addEventListener('click', () => G.begin());
    window.addEventListener('pagehide', () => G.save());
    document.addEventListener('visibilitychange', () => { if (document.hidden) G.save(); });
    requestAnimationFrame((n) => { last = n; requestAnimationFrame(frame); });
    startBgClock();
    const ld = document.getElementById('loading');
    if (ld) ld.remove();
  }

  // debug hooks for testing
  A.debug = {
    forceRoll: (id) => { G.rolling = false; return G.roll(id); },
    forceBiome: (id) => { if (B.st.weather) B.end(); B.start(id); for (const k of B.WEATHER) B.st.w[k] = k === id ? 1 : 0; },
    night: () => { B.st.time = B.CYCLE * 0.7; },
    day: () => { B.st.time = B.CYCLE * 0.1; },
    give: (o) => { if (o.coins) state.coins += o.coins; for (const k in o.mats || {}) state.mats[k] = (state.mats[k] || 0) + o.mats[k]; for (const k in o.auras || {}) { state.auras[k] = (state.auras[k] || 0) + o.auras[k]; state.found[k] = 1; } },
    tp: (x, y) => { player.x = x; player.y = y; camS.x = x; camS.y = y; },
    equip: (id) => { state.auras[id] = (state.auras[id] || 0) + 1; state.found[id] = 1; G.equipAura(id); },
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
