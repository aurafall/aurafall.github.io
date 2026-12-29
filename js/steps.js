'use strict';
/* Aurafall — first steps: one small goal at a time for a new player, in the line under the biome
   panel (where the community goal sits afterwards). Its arrow points to where the goal is, and the
   minimap rings the spot. It ends with the first glove and the first fish, or after LAST rolls. */
(function () {
  const A = window.A, GLOVE = 'tinker', LAST = 500;
  const S = (A.Steps = {});
  const DIA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 9-7 9-7-9z"/></svg>';
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12L5 20l3.6-8L5 4z"/></svg>';

  // seen.steps: 1 while they're on, 2 once they're over (or for anyone who already knows the game)
  S.on = () => {
    const G = A.Game, s = G && G.state;
    if (!s || !G.started) return false;
    if (s.seen.steps === undefined) s.seen.steps = s.rolls < 50 && !s.stats.gloves ? 1 : 2;
    return s.seen.steps === 1;
  };

  const near = (id) => {
    const p = A.Game.player; let best = null, d = 1e9;
    for (const q of A.Game.pickups) { const e = Math.hypot(q.x - p.x, q.y - p.y); if (q.id === id && e < d) { d = e; best = q; } }
    return best;
  };
  // k: small label, t: the goal, p of g: how far along, r: shown instead of the count, at: where it is, go: menu it opens
  const next = () => {
    const G = A.Game, s = G.state;
    if (G.activeQuests().some((q) => G.questReady(q))) return { k: 'Next', t: 'Claim your reward', r: 'Tasks', p: 1, g: 1, go: 'quests' };
    if (s.rolls < 10) return { k: 'Next', t: 'Roll 10 times', p: s.rolls, g: 10 };
    const found = Object.keys(s.found).length;
    if (found < 8 && !s.quests.q2) return { k: 'Next', t: 'Discover 8 auras', p: found, g: 8 };
    if (!s.stats.gloves) {
      const k = 'First glove', rc = A.GLOVE[GLOVE].recipe;
      if (G.canCraft(rc)) return { k: 'Next', t: 'Forge ' + A.GLOVE[GLOVE].n, r: 'Bram\'s Forge', p: 1, g: 1, at: A.NPC.list.find((n) => n.d.id === 'bram') };
      for (const id in rc.auras) if ((s.auras[id] || 0) < rc.auras[id]) return { k, t: 'Roll ' + A.AURA[id].n, p: s.auras[id] || 0, g: rc.auras[id] };
      for (const id in rc.mats) if ((s.mats[id] || 0) < rc.mats[id]) return { k, t: 'Find ' + A.MAT[id].n + 's', p: s.mats[id] || 0, g: rc.mats[id], at: near(id) };
      return { k, t: 'Earn coins', p: Math.floor(s.coins), g: rc.coins };
    }
    if (!s.fish.n) return { k: 'Next', t: 'Catch a fish', r: 'Lake pier', p: 0, g: 1, at: A.World.spots.pier };
    return null;
  };

  let bar = null, el = {}, cur = null, key = '', ang = 0;
  S.at = () => (cur && cur.at) || null;
  const build = () => {
    bar = document.createElement('section');
    bar.className = 'goal step plate';
    bar.innerHTML = '<div class="goal-row"><span class="goal-ic"></span><span class="lbl goal-k"></span><span class="goal-name"></span><span class="goal-num"></span></div><div class="goal-track"><i class="goal-fill"></i></div>';
    for (const k of ['ic', 'k', 'name', 'num', 'fill']) el[k] = bar.querySelector('.goal-' + k);
    bar.addEventListener('click', () => { if (cur && cur.go) A.UI.openPanel(cur.go); });
    document.getElementById('hud').insertBefore(bar, document.getElementById('panel-wrap'));
  };
  // just under the biome panel, like the community goal
  const place = () => {
    const r = document.getElementById('h-biome').getBoundingClientRect(), half = bar.offsetWidth / 2, l = document.querySelector('.ledger').getBoundingClientRect();
    let low = r.width ? r.bottom : 76;
    if (l.width && l.right > innerWidth / 2 - half) low = Math.max(low, l.bottom);
    const top = Math.round(low + 8) + 'px';
    if (bar.style.top !== top) { bar.style.top = top; document.body.style.setProperty('--goal-bottom', Math.round(low + 8) + bar.offsetHeight + 'px'); }
  };
  const end = () => {
    if (!cur && !document.body.classList.contains('first-steps')) return;
    cur = null; key = '';
    if (bar) bar.classList.remove('on');
    document.body.classList.remove('first-steps');
    document.body.style.removeProperty('--goal-bottom');
    window.dispatchEvent(new Event('resize')); // the community goal takes its place back
  };
  S.tick = () => {
    if (!S.on()) return end();
    const n = next();
    if (!n || A.Game.state.rolls >= LAST) { A.Game.state.seen.steps = 2; return end(); }
    if (!bar) build();
    cur = n;
    document.body.classList.add('first-steps');
    bar.classList.add('on');
    const k = [n.k, n.t, n.p, n.g, !!n.at].join();
    if (k !== key) {
      if (key && el.name.textContent !== n.t) { bar.classList.remove('fresh'); void bar.offsetWidth; bar.classList.add('fresh'); }
      key = k;
      el.k.textContent = n.k; el.name.textContent = n.t;
      if (n.r) el.num.textContent = n.r; else el.num.innerHTML = '<b>' + n.p + '</b><i> / ' + n.g + '</i>';
      el.fill.style.width = Math.max(1.5, Math.min(1, n.p / n.g) * 100) + '%';
      bar.classList.toggle('tap', !!n.go);
      el.ic.innerHTML = n.at ? ARROW : DIA;
      if (!n.at) { ang = 0; el.ic.style.transform = ''; }
    }
    if (n.at) {
      // turn the short way round
      const p = A.Game.player, a = Math.atan2((n.at.y - p.y) * A.R.S, n.at.x - p.x);
      ang += Math.atan2(Math.sin(a - ang), Math.cos(a - ang));
      el.ic.style.transform = 'rotate(' + ang.toFixed(2) + 'rad)';
    }
    place();
  };
  setInterval(S.tick, 200);
})();
