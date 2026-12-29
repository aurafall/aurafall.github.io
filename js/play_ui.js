'use strict';
/* Aurafall — the screens for fishing and the daily tasks: Tamsin's counter (catch, rods, log),
   the log inside the satchel, and today's tasks at the top of Lyra's list. */
(function () {
  const A = window.A, UI = A.UI, K = UI.kit, F = A.Fishing;
  const { $, $$, esc, sfx, biomeSvg, mountLive, costHtml } = K;
  const g = () => A.Game;
  let tab = 'catch', sel = null;

  UI.rewardHtml = (r) => {
    const o = [], rw = (ic, t) => o.push('<span class="rw">' + ic + t + '</span>');
    if (r.coins) rw(UI.svg('coin'), A.fmt(r.coins));
    if (r.mats) for (const id in r.mats) rw('<img src="' + A.Icons.url('mat', id, 24) + '" alt="">', esc(A.MAT[id].n) + ' ×' + r.mats[id]);
    if (r.pots) for (const id in r.pots) rw('<img src="' + A.Icons.url('potion', id, 24) + '" alt="">', esc(A.POTION[id].n) + ' ×' + r.pots[id]);
    if (r.rod) rw('<img src="' + A.Icons.url('rod', r.rod, 24) + '" alt="">', esc(A.ROD[r.rod].n));
    return o.join('');
  };

  // ---------- today and this week ----------
  // tasks: Lyra's own list, done: the finished ones, first: her list on top
  UI.dailyHtml = (tasks, done, first) => {
    const l = A.Daily.list(), nx = A.Rifts.nextIn();
    const row = (t) => '<div class="quest' + (t.ready ? ' ready' : t.done ? ' done day' : '') + '"><div class="q-num">' + (t.done ? '✓' : t.i === 'w' ? 'W' : t.i + 1) + '</div><div class="q-main"><b>' + esc(t.n) + '</b><span>' + esc(t.d) + '</span>' + (t.done ? '' : '<div class="q-bar"><i style="width:' + ((t.p / t.goal) * 100).toFixed(1) + '%"></i><em>' + A.fmt(t.p) + ' / ' + A.fmt(t.goal) + '</em></div><div class="q-rw">' + UI.rewardHtml(t.reward) + '</div>') + '</div>' + (t.done ? '' : '<button class="btn primary" data-day="' + t.i + '"' + (t.ready ? '' : ' disabled') + '>Claim</button>') + '</div>';
    const day = '<div class="q-h"><b>Today</b><span>New tasks in <i class="d-left">' + span(A.Daily.left()) + '</i></span></div>' + l.slice(0, 3).map(row).join('') +
      '<div class="q-h"><b>This week</b><span><i class="w-left">' + span(A.Daily.weekLeft()) + '</i> left</span></div>' + row(l[3]);
    const own = '<div class="q-h"><b>' + (A.Steps && A.Steps.on() ? 'Start here' : 'Archive tasks') + '</b><span class="r-next">' + (A.Rifts.open ? 'A rift is open now' : nx ? 'Next rift in ' + A.fmtTime(nx) : '') + '</span></div>' + tasks;
    return (first ? own + day : day + own) + done;
  };
  const span = (s) => { const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60); return d ? d + 'd ' + h + 'h' : h ? h + 'h ' + m + 'm' : m + 'm'; };
  UI.dailyBind = (body) => {
    $$('[data-day]', body).forEach((b) => b.addEventListener('click', () => { A.Daily.claim(b.dataset.day); UI.rerender(); }));
    let day = A.Daily.now().day;
    UI.panelUpdate = () => {
      if (A.Daily.now().day !== day) { day = A.Daily.now().day; UI.rerender(); return; }
      const r = $('.r-next', body), nx = A.Rifts.nextIn(); if (r) r.textContent = A.Rifts.open ? 'A rift is open now' : 'Next rift in ' + A.fmtTime(nx);
    };
  };

  // ---------- the fish log ----------
  const where = (x) => (x.b ? { day: 'By day', night: 'At night', rain: 'In the rain', snow: 'In snow', windy: 'In a gale', sand: 'In a sandstorm' }[x.b] || 'Under ' + A.Biomes.defs[x.b].name : 'Any time');
  UI.fishLog = () => {
    const s = g().state.fish, l = F.species;
    return '<div class="scroll grid mat-grid fish-grid">' + l.map((x) => {
      const got = s.log[x.id], T = A.TIERS[x.t], now = !x.b || A.Biomes.has(x.b);
      return '<div class="mcard fcard' + (got ? '' : ' unk') + '" style="--tc:' + T.col + '" title="' + esc(got ? x.d : where(x)) + '"><img src="' + A.Icons.url('fish', x.id, 72) + '" alt=""><b>' + (got ? esc(x.n) : '???') + '</b><small class="ft">' + T.name + '</small><small class="fw' + (x.b && now ? ' now' : '') + '">' + (x.b ? biomeSvg(x.b) : '') + where(x) + '</small>' + (got ? '<small>×' + got[0] + ' · best ' + (x.id === 'missingfish' ? '???' : got[1].toFixed(1)) + ' cm</small>' : '') + '</div>';
    }).join('') + '</div>';
  };
  const miles = () => { const s = g().state.fish, n = F.known(); return '<div class="miles">' + F.MILES.map((m) => { const done = s.mile[m.n], ok = n >= m.n; return '<button class="mile' + (done ? ' done' : ok ? ' ok' : '') + '" data-mile="' + m.n + '"' + (ok && !done ? '' : ' disabled') + '><b>' + m.n + '</b><span>' + (done ? 'Claimed' : ok ? 'Claim' : n + ' / ' + m.n) + '</span><div>' + UI.rewardHtml(m) + '</div></button>'; }).join('') + '</div>'; };

  // ---------- Tamsin's counter ----------
  UI.PANELS.fish = {
    title: 'The Pier', kicker: () => 'Tamsin Reed, Angler',
    render(body) {
      const st = g().state, s = st.fish, bag = A.FISH.filter((x) => s.bag[x.id]).sort((a, b) => b.t - a.t || b.p - a.p);
      const head = '<div class="shop-head"><div class="tabs">' + [['catch', 'Sell catch'], ['rods', 'Rods'], ['log', 'Fish log ' + F.known() + '/' + F.species.length]].map(([k, n]) => '<button data-tab="' + k + '" class="' + (tab === k ? 'on' : '') + '">' + n + (k === 'log' && F.mileReady() ? '<i class="dot"></i>' : '') + '</button>').join('') + '</div><span class="shop-coins">' + UI.svg('coin') + '<b>' + A.fmt(Math.floor(st.coins)) + '</b></span></div>';
      let inner;
      if (tab === 'catch') {
        inner = bag.length ? '<div class="scroll rows">' + bag.map((x) => { const b = s.bag[x.id], T = A.TIERS[x.t]; return '<div class="row" style="--tc:' + T.col + '"><div class="row-ic" data-live="fish:' + x.id + ':60"></div><div class="row-main"><b>' + esc(x.n) + ' <em>×' + b[0] + '</em></b><span>' + esc(x.d) + '</span></div><button class="btn" data-sell="' + x.id + '">' + UI.svg('coin') + A.fmt(b[1]) + '</button></div>'; }).join('') + '</div><div class="inf-actions fish-all"><button class="btn primary big" data-sell="">Sell everything · ' + A.fmt(F.bagValue()) + '</button></div>'
          : '<div class="empty">Your basket is empty. Walk to the end of the pier and cast a line.</div>';
      } else if (tab === 'rods') {
        if (!sel) sel = (A.RODS.find((r) => !s.rods[r.id]) || A.RODS[0]).id;
        inner = '<div class="split craft"><div class="col-list"><div class="scroll rows tight">' + A.RODS.map((r) => { const own = s.rods[r.id], can = !own && r.recipe && g().canCraft(r.recipe); return '<button class="rrow' + (r.id === sel ? ' sel' : '') + (can ? ' can' : '') + (own ? ' owned' : '') + '" data-id="' + r.id + '" style="--tc:#7fd6ef"><img src="' + A.Icons.url('rod', r.id, 40) + '" alt=""><div><b>' + esc(r.n) + '</b><span>' + (r.luck ? '+' + Math.round(r.luck * 100) + '% rare fish' : 'Where everyone starts') + '</span></div>' + (own ? '<em>' + (s.rod === r.id ? 'IN HAND' : 'OWNED') + '</em>' : '') + '</button>'; }).join('') + '</div></div><div class="col-detail craft-detail"></div></div>';
      } else inner = miles() + UI.fishLog();
      body.innerHTML = '<div class="single">' + head + inner + '</div>';
      mountLive(body);
      $$('[data-tab]', body).forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; sfx('ui'); UI.rerender(); }));
      $$('[data-sell]', body).forEach((b) => b.addEventListener('click', () => { F.sell(b.dataset.sell); UI.rerender(); }));
      $$('[data-mile]', body).forEach((b) => b.addEventListener('click', () => { F.claimMile(F.MILES.find((m) => m.n === +b.dataset.mile)); UI.rerender(); }));
      if (tab !== 'rods') return;
      const show = () => {
        const r = A.ROD[sel], own = s.rods[r.id], c = F.rod0(), d = $('.craft-detail', body), pc = (v, w) => '<b class="' + (v > w ? 'up' : v < w ? 'down' : '') + '">' + (v ? '+' + Math.round(v * 100) + '%' : '–') + '</b>';
        d.innerHTML = '<div class="cd-top"><div class="cd-icon" data-live="rod:' + r.id + ':140"></div><div class="cd-info"><div class="inf-tier" style="color:#7fd6ef">ROD</div><h3>' + esc(r.n) + '</h3><p>' + esc(r.d) + '</p><div class="stat-cmp rods"><div><span>Rare fish</span>' + pc(r.luck, c.luck) + '</div><div><span>Bite speed</span>' + pc(r.speed, c.speed) + '</div><div><span>Wider mark</span>' + pc(r.grip, c.grip) + '</div><div><span>Slips</span><b class="' + (r.line > c.line ? 'up' : r.line < c.line ? 'down' : '') + '">' + r.line + '</b></div></div></div></div>' +
          (own ? '<div class="inf-actions"><button class="btn primary" data-hold ' + (s.rod === r.id ? 'disabled' : '') + '>' + (s.rod === r.id ? 'In hand' : 'Use this rod') + '</button></div>' : r.log ? '<div class="cd-cost-h">Given for a full fish log · ' + F.known() + '/' + F.species.length + '</div>' : '<div class="cd-cost-h">Cost</div><div class="costs">' + costHtml(r.recipe) + '</div><div class="inf-actions"><button class="btn primary big" data-buy ' + (g().canCraft(r.recipe) ? '' : 'disabled') + '>Buy</button></div>');
        mountLive(d);
        const b = $('[data-buy]', d), h = $('[data-hold]', d);
        if (b) b.addEventListener('click', () => { if (F.buyRod(r.id)) UI.rerender(); });
        if (h) h.addEventListener('click', () => { s.rod = r.id; sfx('equip'); g().save(); UI.rerender(); });
      };
      show();
      $$('.rrow', body).forEach((b) => b.addEventListener('click', () => { sel = b.dataset.id; sfx('ui'); $$('.rrow', body).forEach((x) => x.classList.toggle('sel', x === b)); show(); }));
    },
  };
})();
