'use strict';
/* Aurafall — community goal.
   Counts players by account: each account counts once, on any device, however often the device
   forgets things (school Chromebooks do), and one save counts once however many accounts it's in. js/account.js reports a new account here. Shows how close
   the game is to its next milestone: a bar under the biome banner, a panel with every goal and an
   invite link, and a line on the title screen.
   Hidden, never shown in the game: aurafall/players counts browsers that pressed Begin (inflated by
   devices that forget), and aurafall/aday-YYYY-MM-DD and aurafall/aweek-YYYY-wNN count accounts
   that played that day / week.
   Also, never shown in the game: how many players play each day and each week (each browser once
   per UTC day / ISO week), at /get/aurafall/day-YYYY-MM-DD and /get/aurafall/week-YYYY-wNN.
   This is temporary. To take it out: delete this file, its <script> tag in index.html, and the
   "community goal" block at the end of css/style.css. */
(function () {
  const A = window.A;

  // ---------------- edit these ----------------
  // Goals in order, smallest first. `name` is shown in the bar and the panel.
  const GOALS = [
    { at: 100, name: 'Own web address' },
    { at: 400, name: 'Multiplayer' },
  ];
  // A player counts once they're signed in and have rolled this many times (so sign-ups that never play don't).
  const MIN_ROLLS = 100;
  // The counter (abacus.jasoncameron.dev: free, no account). Changing NS/KEY starts a new count.
  const API = 'https://abacus.jasoncameron.dev', NS = 'aurafall', KEY = 'accounts';
  // Accounts in that count that aren't players: 10 copies of one save, made on 28 December 2026.
  const COPIES = 10;
  // ---------------------------------------------

  const LS_COUNTED = 'aurafall.counted', LS_LAST = 'aurafall.accounts';
  const ls = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode: count again next time */ } },
  };
  const fmt = (n) => n.toLocaleString('en-US');
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.4"/><path d="M2.5 19.5c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6z"/><circle cx="17" cy="9" r="2.6" opacity=".6"/><path d="M15.6 13.7c.5-.1 .9-.2 1.4-.2 2.9 0 5 1.9 5 5.2h-4.6c0-1.9-.7-3.6-1.8-5z" opacity=".6"/></svg>';

  let count = null;
  { const c = parseInt(ls.get(LS_LAST), 10); if (c >= 0) count = c; }

  // ---------------- counter ----------------
  const req = (op, key = KEY) => {
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const to = setTimeout(() => ctl && ctl.abort(), 8000);
    return fetch(API + '/' + op + '/' + NS + '/' + key, { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then((r) => (r.ok ? r.json() : op === 'get' && r.status === 404 ? { value: 0 } : Promise.reject(new Error('counter ' + r.status))))
      .then((d) => { if (typeof d.value !== 'number') throw new Error('counter reply'); return d.value; })
      .finally(() => clearTimeout(to));
  };
  const got = (v) => { count = Math.max(0, v - COPIES); ls.set(LS_LAST, String(count)); render(); };
  const refresh = () => req('get').then(got).catch(() => { /* blocked or offline: keep the last number we saw */ });
  // hidden: browsers that pressed Begin (once per browser)
  const join = () => {
    if (ls.get(LS_COUNTED)) return;
    req('hit', 'players').then(() => ls.set(LS_COUNTED, '1')).catch(() => {});
  };

  // ---------------- hidden: daily and weekly players ----------------
  const LS_SEEN = 'aurafall.seen';
  const isoWeek = (d) => {
    const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
    const y = t.getUTCFullYear(), w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
    return y + '-w' + String(w).padStart(2, '0');
  };
  const periods = (now = new Date()) => ({ day: now.toISOString().slice(0, 10), week: isoWeek(now) });
  // for js/account.js: count an account (once ever), or an account playing today / this week
  A.Community = {
    periods, MIN_ROLLS,
    hit: (key) => req('hit', key).then((v) => { if (key === KEY) got(v); }).catch(() => {}),
  };
  const active = () => {
    const now = new Date(), keys = { d: 'day-' + now.toISOString().slice(0, 10), w: 'week-' + isoWeek(now) };
    let seen = {};
    try { seen = JSON.parse(ls.get(LS_SEEN)) || {}; } catch (e) { seen = {}; }
    for (const k in keys) {
      if (seen[k] === keys[k]) continue;
      req('hit', keys[k]).then(() => { seen[k] = keys[k]; ls.set(LS_SEEN, JSON.stringify(seen)); }).catch(() => {});
    }
  };

  // ---------------- view ----------------
  const next = () => GOALS.find((g) => count < g.at) || null;
  let bar, pop, foot, footText;
  const build = () => {
    const hud = document.getElementById('hud');
    if (!hud || bar) return;
    bar = document.createElement('section');
    bar.className = 'goal plate';
    bar.id = 'goal';
    bar.title = 'Community goal';
    bar.innerHTML = '<div class="goal-row"><span class="goal-ic">' + ICON + '</span><span class="lbl goal-k">NEXT GOAL</span><span class="goal-name"></span><span class="goal-num"></span></div><div class="goal-track"><i class="goal-fill"></i></div>';
    pop = document.createElement('section');
    pop.className = 'goal-pop plate';
    pop.id = 'goal-pop';
    // under open menus and dialogue, above the world
    const under = document.getElementById('panel-wrap');
    hud.insertBefore(bar, under);
    hud.insertBefore(pop, under);
    bar.addEventListener('click', (e) => { e.stopPropagation(); toggle(); });
    pop.addEventListener('pointerdown', (e) => e.stopPropagation());
    document.addEventListener('pointerdown', (e) => { if (pop.classList.contains('show') && !bar.contains(e.target)) toggle(false); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pop.classList.contains('show')) toggle(false); });
    window.addEventListener('resize', place);
    foot = document.querySelector('.title-foot');
    footText = foot ? foot.textContent : '';
  };
  // sit just under the biome banner, whatever size it is at this screen width
  const place = () => {
    if (!bar || !bar.classList.contains('on') || document.body.classList.contains('first-steps')) return;
    // below anything above it in the same columns (on phones the ledger reaches this far down too)
    const half = bar.offsetWidth / 2, L = innerWidth / 2 - half, Rt = innerWidth / 2 + half;
    let low = 0;
    for (const sel of ['#h-biome', '.ledger']) {
      const el = document.querySelector(sel), r = el && el.getBoundingClientRect();
      if (r && r.width && r.right > L && r.left < Rt) low = Math.max(low, r.bottom);
    }
    const top = Math.round((low || 84) + 8);
    bar.style.top = top + 'px';
    pop.style.top = top + bar.offsetHeight + 6 + 'px';
    document.body.style.setProperty('--goal-bottom', top + bar.offsetHeight + 'px');
  };
  const render = () => {
    build();
    if (foot && count !== null) {
      const n = next();
      foot.innerHTML = 'Single player for now · <b>' + fmt(count) + '</b> ' + (count === 1 ? 'player' : 'players') + ' so far' + (n ? ' · ' + esc(n.name.toLowerCase()) + ' at ' + fmt(n.at) : '');
    } else if (foot) foot.textContent = footText;
    if (!bar) return;
    if (count === null) { bar.classList.remove('on'); return; }
    const n = next(), prev = n ? GOALS[GOALS.indexOf(n) - 1] : null, last = GOALS[GOALS.length - 1];
    bar.classList.add('on');
    bar.classList.toggle('done', !n);
    bar.querySelector('.goal-k').textContent = n ? 'NEXT GOAL' : 'ALL GOALS REACHED';
    bar.querySelector('.goal-name').textContent = n ? n.name : last.name + ' is coming';
    bar.querySelector('.goal-num').innerHTML = '<b>' + fmt(count) + '</b>' + (n ? '<i> / ' + fmt(n.at) + '</i>' : '<i> players</i>');
    // the bar fills from the last goal reached to the next one
    const from = prev ? prev.at : 0, to = n ? n.at : last.at;
    bar.querySelector('.goal-fill').style.width = (n ? Math.max(0.015, Math.min(1, (count - from) / (to - from))) * 100 : 100) + '%';
    renderPop();
    place();
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const link = () => location.origin + location.pathname.replace(/index\.html$/, '');
  const renderPop = () => {
    const n = next();
    pop.innerHTML =
      '<div class="gp-h">Community goals</div>' +
      '<p class="gp-p">Aurafall is single player for now. Every new player brings the next step closer, and each goal unlocks for everyone.</p>' +
      you() +
      '<ul class="gp-list">' + GOALS.map((g) => {
        const done = count >= g.at;
        return '<li class="' + (done ? 'done' : g === n ? 'cur' : '') + '"><i class="gp-dia"></i><span><b>' + fmt(g.at) + '</b> players · ' + esc(g.name) + '</span><em>' + (done ? 'Reached' : fmt(g.at - count) + ' to go') + '</em></li>';
      }).join('') + '</ul>' +
      '<div class="lbl gp-k">BRING A FRIEND</div>' +
      '<div class="gp-share"><input readonly value="' + esc(link()) + '" aria-label="Invite link"><button type="button" class="gp-copy">' + (navigator.share && matchMedia('(pointer: coarse)').matches ? 'Share' : 'Copy') + '</button></div>' +
      '<div class="gp-foot">' + fmt(count) + ' ' + (count === 1 ? 'player has' : 'players have') + ' joined so far. You count once you\'re signed in and have rolled ' + MIN_ROLLS + ' times, on any device.</div>';
    pop.querySelector('.gp-copy').addEventListener('click', share);
    const j = pop.querySelector('.gp-join');
    if (j) j.addEventListener('click', () => { toggle(false); A.Account.open(); });
    pop.querySelector('input').addEventListener('focus', (e) => e.target.select());
  };
  // where this player stands: sign in, keep rolling, or counted
  const you = () => {
    const Acc = A.Account;
    if (!Acc) return '';
    if (!Acc.user) return '<button type="button" class="gp-join">Sign in to count toward the goal</button>';
    if (Acc.counted) return '<div class="gp-you done">You count toward the goal. Thank you!</div>';
    if (Acc.copied) return '<div class="gp-you">This progress already counts from another account.</div>';
    const r = Math.min(MIN_ROLLS, (A.Game && A.Game.state.rolls) | 0);
    return '<div class="gp-you">You count after ' + MIN_ROLLS + ' rolls: <b>' + r + ' / ' + MIN_ROLLS + '</b></div>';
  };
  const toggle = (on) => {
    const show = on === undefined ? !pop.classList.contains('show') : on;
    pop.classList.toggle('show', show);
    bar.classList.toggle('open', show);
    if (show) { renderPop(); place(); refresh(); }
  };
  const share = () => {
    const url = link();
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      navigator.share({ title: 'Aurafall', text: 'Roll for auras in Aurafall', url }).catch(() => {});
      return;
    }
    const ok = () => A.UI && A.UI.toast && A.UI.toast('<b>Invite link copied</b><span>' + esc(url) + '</span>', { col: '#f2d48a', icon: ICON, time: 2600 });
    const fallback = () => { const i = pop.querySelector('input'); i.focus(); i.select(); try { if (document.execCommand('copy')) ok(); } catch (e) { /* select is enough */ } };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, fallback);
    else fallback();
  };

  // ---------------- wiring ----------------
  const start = () => {
    build();
    render();
    refresh();
    const G = A.Game;
    if (G && typeof G.begin === 'function') {
      const begin = G.begin;
      G.begin = function () {
        const first = !G.started;
        const r = begin.apply(this, arguments);
        if (first) { join(); active(); setTimeout(place, 50); }
        return r;
      };
    }
    // keep the number fresh while someone is playing
    // (and count today too if the game is still open after midnight UTC)
    setInterval(() => { if (document.visibilityState === 'visible' && A.Game && A.Game.started) { refresh(); active(); } }, 120000);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
