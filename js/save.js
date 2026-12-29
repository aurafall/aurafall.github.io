'use strict';
/* Aurafall — save/load to localStorage (guarded) plus a portable export code. */
(function () {
  const A = window.A;
  const KEY = 'aurafall.save.v1';
  const S = (A.Save = {});

  // a few steps below the Spire, so your aura's name isn't drawn over it
  S.START = { x: 0, y: 13 };
  S.fresh = () => ({
    v: 1, coins: 50, rolls: 0, nightRolls: 0,
    auras: { faint: 1 }, found: { faint: 1 }, equipped: 'faint',
    gloves: { worn: 1 }, glove: 'worn', charms: {}, mats: { clover: 2 }, pots: { lucky: 1 },
    buffs: [], nextMult: 1, blessLeft: 0, blessCd: 0, quests: {},
    stats: { mats: 0, gloves: 0, brews: 0, weathers: {}, best: 'faint', bestR: 2, biomesSeen: {} },
    settings: { quick: false, auto: false, skipBelow: 2, master: 0.7, sfx: 0.8, music: 0.45, autoEquip: true, shake: true, titles: true, magnet: true, gfx: 'auto' },
    // fish: rods owned, log {id: [caught, best cm]}, basket {id: [how many, worth]}, log rewards taken
    fish: { rod: 'drift', rods: { drift: 1 }, log: {}, bag: {}, mile: {}, n: 0, perfect: 0 },
    rift: { n: 0, bronze: 0, silver: 0, gold: 0, best: 0 }, riftNext: 1, daily: {}, seen: {},
    time: 0, x: S.START.x, y: S.START.y, created: Date.now(), shop: null,
  });

  const merge = (base, o) => {
    for (const k in o) {
      if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) merge(base[k], o[k]);
      else base[k] = o[k];
    }
    return base;
  };

  // graphics quality is one setting now; older saves had Quality (low, medium, high) and Auto performance
  const migrate = (o) => {
    const s = o && o.settings;
    if (!s) return o;
    if (s.gfx === undefined) s.gfx = s.quality === 'low' ? 3 : s.quality === 'medium' ? 6 : s.autoPerf === false ? 10 : 'auto';
    delete s.quality; delete s.autoPerf; delete s.perfLvl;
    return o;
  };

  S.load = () => {
    let raw = null;
    try { raw = window.localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (!raw) return S.fresh();
    try {
      const o = JSON.parse(raw);
      return S.sanitize(merge(S.fresh(), migrate(o)));
    } catch (e) { return S.fresh(); }
  };
  S.sanitize = (st) => {
    if (!A.AURA[st.equipped]) st.equipped = 'faint';
    if (!A.GLOVE[st.glove] || !st.gloves[st.glove]) st.glove = 'worn';
    for (const id in st.auras) if (!A.AURA[id]) delete st.auras[id];
    for (const id in st.found) if (!A.AURA[id]) delete st.found[id];
    // what you own is always discovered, and what you wear is always owned: the Equip buttons rely on both
    for (const id in st.auras) if (st.auras[id] > 0 && !st.found[id]) st.found[id] = Math.max(1, st.rolls | 0);
    if (!(st.auras[st.equipped] > 0)) { st.equipped = 'faint'; st.auras.faint = st.auras.faint || 1; st.found.faint = st.found.faint || 1; }
    st.buffs = (st.buffs || []).filter((b) => b && b.left > 0);
    const fi = st.fish;
    fi.rods.drift = 1;
    for (const id in fi.rods) if (!A.ROD[id]) delete fi.rods[id];
    if (!fi.rods[fi.rod]) fi.rod = 'drift';
    for (const k of ['log', 'bag']) for (const id in fi[k]) if (!A.FISHES[id] || !Array.isArray(fi[k][id])) delete fi[k][id];
    const g = st.settings.gfx;
    if (g !== 'auto' && !(g >= 1 && g <= 10)) st.settings.gfx = 'auto';
    if (typeof st.coins !== 'number' || !isFinite(st.coins)) st.coins = 0;
    return st;
  };
  // a plain object (e.g. from the cloud) -> a complete, valid save
  S.fromObject = (o) => S.sanitize(merge(S.fresh(), migrate(o) || {}));
  S.ok = true;
  S.save = (st) => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(st));
      S.ok = true;
    } catch (e) { S.ok = false; }
    return S.ok;
  };
  S.wipe = () => { try { window.localStorage.removeItem(KEY); } catch (e) { /* ignore */ } };
  S.exportCode = (st) => {
    const json = JSON.stringify(st);
    const b = btoa(unescape(encodeURIComponent(json)));
    return 'AF1.' + b;
  };
  S.importCode = (code) => {
    code = (code || '').trim();
    if (!code.startsWith('AF1.')) throw new Error('That doesn\'t look like an Aurafall save code.');
    const json = decodeURIComponent(escape(atob(code.slice(4))));
    const o = JSON.parse(json);
    if (!o || o.v !== 1) throw new Error('Unknown save version.');
    return S.sanitize(merge(S.fresh(), migrate(o)));
  };
})();
