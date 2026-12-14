'use strict';
/* Aurafall — phones and tablets.
   Turns on when the main input is a finger (no mouse or trackpad), so touch laptops and
   Chromebooks keep the desktop layout. Adds:
   - a two-thumb layout: walk with the left thumb, ROLL in the bottom-right corner;
   - buttons that fire on touch-down, so you can tap ROLL while your other thumb is walking
     (phones drop "click" events while another finger is on the screen);
   - one menu button in place of the rail, a fullscreen button, and touch wording for tips. */
(function () {
  const A = window.A;
  const mobile = matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;
  A.mobile = mobile;
  if (!mobile) return;
  document.body.classList.add('mobile');
  const $ = (s) => document.querySelector(s);
  const svg = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  const ICONS = {
    menu: svg('<path d="M4 6.5h16M4 12h16M4 17.5h16"/>'),
    close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    full: svg('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'),
    unfull: svg('<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>'),
  };

  // ---------------- buttons that answer on touch-down ----------------
  // A tap fires the button's normal click straight away; the late click the browser may send
  // afterwards is swallowed so nothing happens twice.
  let allow = null;
  const lastTap = new WeakMap();
  window.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('[data-tap]');
    if (!el) return;
    if (allow === el) { allow = null; return; }
    if (performance.now() - (lastTap.get(el) || -1e9) < 700) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  const tap = (el) => {
    if (!el || el.dataset.tap) return;
    el.dataset.tap = '1';
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
      e.preventDefault();
      lastTap.set(el, performance.now());
      el.classList.add('pressed');
      setTimeout(() => el.classList.remove('pressed'), 140);
      allow = el; el.click(); allow = null;
    });
  };

  // ---------------- top-right: fullscreen + menu ----------------
  const root = document.documentElement;
  const fsOK = !!(root.requestFullscreen || root.webkitRequestFullscreen) && (document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
  const goFull = () => {
    if (!fsOK || isFull()) return;
    try {
      const r = root.requestFullscreen ? root.requestFullscreen({ navigationUI: 'hide' }) : root.webkitRequestFullscreen();
      if (r && r.catch) r.catch(() => {});
    } catch (e) { /* the browser said no */ }
  };
  const leaveFull = () => { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { /* already out */ } };

  const hud = $('#hud');
  const bar = document.createElement('div');
  bar.className = 'm-top';
  bar.innerHTML = (fsOK ? '<button class="m-btn" id="m-full" aria-label="Fullscreen"></button>' : '') + '<button class="m-btn" id="m-menu" aria-label="Menu"></button>';
  hud.insertBefore(bar, $('#panel-wrap'));
  const fullBtn = $('#m-full'), menuBtn = $('#m-menu'), rail = $('#rail');
  const paint = () => {
    if (fullBtn) fullBtn.innerHTML = isFull() ? ICONS.unfull : ICONS.full;
    menuBtn.innerHTML = document.body.classList.contains('rail-open') ? ICONS.close : ICONS.menu;
  };
  if (fullBtn) fullBtn.addEventListener('click', () => (isFull() ? leaveFull() : goFull()));
  menuBtn.addEventListener('click', () => { document.body.classList.toggle('rail-open'); paint(); });
  document.addEventListener('fullscreenchange', paint);
  document.addEventListener('webkitfullscreenchange', paint);
  // picking a menu closes the list; tapping the world closes it too
  rail.addEventListener('click', (e) => { if (e.target.closest('button')) { document.body.classList.remove('rail-open'); paint(); } });
  // (capture phase: runs before the tapped button swaps its icon)
  window.addEventListener('pointerdown', (e) => {
    if (document.body.classList.contains('rail-open') && !rail.contains(e.target) && !bar.contains(e.target)) { document.body.classList.remove('rail-open'); paint(); }
  }, true);
  paint();

  // ---------------- touch wording ----------------
  const keys = $('#title .title-keys');
  if (keys) keys.innerHTML = '<span>Left thumb: walk</span><span>Tap <b>ROLL</b></span><span>Tap <b>TALK</b> near villagers</span>';

  // ---------------- menus: after picking something from a list, bring its details into view ----------------
  // (only when the details sit under the list, i.e. a phone held upright)
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.split > .col-list > .scroll [data-id]')) return;
    setTimeout(() => {
      const split = document.querySelector('.panel-wrap.show .split'), d = split && split.querySelector('.col-detail');
      if (!d) return;
      const cs = getComputedStyle(split);
      if (cs.overflowY !== 'auto' || cs.gridTemplateColumns.trim().split(/\s+/).length > 1) return;
      // show the details from their top; their buttons stick to the bottom of the screen
      const top = split.scrollTop + d.getBoundingClientRect().top - split.getBoundingClientRect().top - 6;
      split.scrollTo({ top, behavior: 'smooth' });
    }, 40);
  });

  // ---------------- hook into the game once it exists ----------------
  const ready = () => {
    ['#b-roll', '#b-auto', '#b-quick', '#b-talk', '#m-full', '#m-menu'].forEach((s) => tap($(s)));
    document.querySelectorAll('#rail button').forEach(tap);
    const G = A.Game;
    if (!G || typeof G.begin !== 'function') return;
    const begin = G.begin;
    G.begin = function () {
      const first = !G.started;
      if (first) goFull(); // must happen inside the tap on Begin
      const r = begin.apply(this, arguments);
      if (first && !fsOK && !standalone) {
        let shown = null;
        try { shown = localStorage.getItem('aurafall.fstip'); } catch (e) { /* ignore */ }
        if (!shown) {
          setTimeout(() => A.UI && A.UI.toast('<small>TIP</small><b>Play fullscreen</b><span>Tap Share, then <b>Add to Home Screen</b>, and open Aurafall from there.</span>', { col: '#f2d48a', time: 9000 }), 9000);
          try { localStorage.setItem('aurafall.fstip', '1'); } catch (e) { /* ignore */ }
        }
      }
      return r;
    };
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
