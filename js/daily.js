'use strict';
/* Aurafall — three tasks a day and one for the week, kept by Lyra. The same for everyone on the
   same date. Nothing is lost by missing a day. */
(function () {
  const A = window.A;
  const D = (A.Daily = {});
  let G, UI;

  // k: what is counted (see A.emit('did', ...)), one task from each group every day
  const T = (k, n, d, goal, reward) => ({ k, n, d, goal, reward });
  const POOL = [
    [
      T('fish', 'Fresh Catch', 'Catch 6 fish.', 6, { coins: 600, mats: { dewpearl: 2 } }),
      T('fishRain', 'Wet Line', 'Catch 3 fish in the rain.', 3, { coins: 900, pots: { lure: 1 } }),
      T('fishNight', 'Night Bite', 'Catch 4 fish at night.', 4, { coins: 700, mats: { moonsilk: 1 } }),
      T('perfect', 'Clean Hands', 'Land 2 clean catches.', 2, { coins: 800, pots: { lucky: 2 } }),
      T('sold', 'Fishmonger', 'Sell 300 coins of fish to Tamsin.', 300, { coins: 700, pots: { swift: 2 } }),
      T('fishRare', 'Something Bigger', 'Catch a Rare fish or better.', 1, { coins: 1000, pots: { fortune: 1 } }),
    ],
    [
      T('rift', 'Through the Crack', 'Finish a rift.', 1, { coins: 600, mats: { riftshard: 3 } }),
      T('riftSilver', 'Silver Lining', 'Get silver or better in a rift.', 1, { coins: 1000, mats: { riftshard: 4 } }),
      T('shards', 'Shard Rush', 'Score 40 points in rifts.', 40, { coins: 800, mats: { riftshard: 4 } }),
    ],
    [
      T('mats', 'Pockets Full', 'Pick up 12 materials.', 12, { coins: 500, pots: { lucky: 2 } }),
      T('rolls', 'Keep Asking', 'Roll 150 times.', 150, { coins: 600, pots: { swift: 1 } }),
      T('uncommon', 'Better Than Most', 'Roll 5 Uncommon auras or better.', 5, { coins: 700, mats: { glimmer: 5 } }),
      T('brews', 'Bottled', 'Brew 2 potions.', 2, { coins: 500, mats: { clover: 6, glimmer: 3 } }),
      T('nightRolls', 'After Dark', 'Roll 60 times at night.', 60, { coins: 700, mats: { moonsilk: 1 } }),
    ],
  ];
  const WEEK = [
    T('fish', 'A Week on the Water', 'Catch 40 fish.', 40, { coins: 8000, pots: { oracle: 1 }, mats: { riftshard: 6 } }),
    T('rift', 'Regular Visitor', 'Finish 10 rifts.', 10, { coins: 10000, pots: { oracle: 1 }, mats: { riftshard: 10 } }),
    T('riftGold', 'Gold Standard', 'Get gold in 3 rifts.', 3, { coins: 12000, pots: { oracle: 1 }, mats: { riftshard: 12 } }),
    T('shards', 'Two Hundred', 'Score 200 points in rifts.', 200, { coins: 9000, pots: { oracle: 1 }, mats: { riftshard: 8 } }),
    T('fishRare', 'Trophy Wall', 'Catch 6 Rare fish or better.', 6, { coins: 9000, pots: { oracle: 1 }, mats: { starshard: 4 } }),
  ];

  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const monday = (d) => { const m = new Date(d.getFullYear(), d.getMonth(), d.getDate()); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); return m; };
  const seedOf = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  D.init = (g, u) => { G = g; UI = u; };

  // today's record, started afresh when the date changes
  let memo = null;
  D.now = () => {
    const d = new Date(), day = dayKey(d), week = dayKey(monday(d)), st = G.state;
    let s = st.daily;
    if (!s || typeof s !== 'object') s = st.daily = {};
    if (s.day !== day) { s.day = day; s.c = {}; s.done = {}; }
    if (s.week !== week) { s.week = week; s.wc = {}; s.wdone = 0; }
    if (!memo || memo.day !== day || memo.week !== week) {
      const r = A.seeded(seedOf('d' + day)), w = A.seeded(seedOf('w' + week)); r(); w();
      memo = { day, week, tasks: POOL.map((g) => g[(r() * g.length) | 0]), big: WEEK[(w() * WEEK.length) | 0] };
    }
    return s;
  };
  const count = (s, i) => (i === 'w' ? s.wc[memo.big.k] : s.c[memo.tasks[i].k]) || 0;
  // [{ i, n, d, goal, reward, p, done, ready }], today's three and then the week's
  D.list = () => {
    const s = D.now();
    return [0, 1, 2, 'w'].map((i) => { const t = i === 'w' ? memo.big : memo.tasks[i], p = Math.min(t.goal, count(s, i)), done = !!(i === 'w' ? s.wdone : s.done[i]); return { i, n: t.n, d: t.d, goal: t.goal, reward: t.reward, p, done, ready: !done && p >= t.goal }; });
  };
  D.left = () => { const d = new Date(), e = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); return (e - d) / 1000; };
  D.weekLeft = () => { const d = new Date(), e = monday(d); e.setDate(e.getDate() + 7); return (e - d) / 1000; };
  D.anyReady = () => D.list().some((t) => t.ready);
  D.claim = (i) => {
    const t = D.list().find((x) => String(x.i) === String(i));
    if (!t || !t.ready) return;
    const s = G.state.daily; if (t.i === 'w') s.wdone = 1; else s.done[t.i] = 1;
    G.grant(t.reward); A.Audio && A.Audio.sfx('quest'); G.save();
    UI.toast('<small>TASK COMPLETE</small><b>' + A.esc(t.n) + '</b><span>Rewards added to your satchel.</span>', { col: '#e8c76a', icon: UI.svg('quests') });
  };
  const told = {};
  A.on('did', (k, n = 1) => {
    if (!G || !G.state) return;
    const s = D.now();
    s.c[k] = (s.c[k] || 0) + n; s.wc[k] = (s.wc[k] || 0) + n;
    for (const t of D.list()) {
      const key = (t.i === 'w' ? s.week : s.day) + t.i;
      if (!t.ready || told[key]) continue;
      told[key] = 1; A.Audio && A.Audio.sfx('quest');
      UI.toast('<small>' + (t.i === 'w' ? 'WEEKLY' : 'DAILY') + ' TASK READY</small><b>' + A.esc(t.n) + '</b><span>Claim it from Lyra or the Tasks menu.</span>', { col: '#e8c76a', icon: UI.svg('quests') });
    }
  });
  D.pool = POOL; D.week = WEEK;
})();
