'use strict';
/* Aurafall on CrazyGames: starts their SDK, saves through their data module (so progress follows a
   player's CrazyGames account), takes the kind of device from them, follows their mute setting and
   tells them when someone is playing. The game itself is the same one as on the website. */
(function () {
  const P = window.PORTAL = { store: null, mobile: undefined }, W = window;
  const local = (() => { try { const s = W.localStorage; s.setItem('af.t', '1'); s.removeItem('af.t'); return s; } catch (e) { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; } })();
  P.store = local;
  let sdk = null, frozen = false;
  const tell = (f) => { if (sdk) try { const r = f(sdk); if (r && r.catch) r.catch(() => {}); } catch (e) { /* their side only: never stop the game */ } };

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function connect() {
    const S = W.CrazyGames && W.CrazyGames.SDK; if (!S) return;
    // (away from CrazyGames their start-up takes 7 seconds to say so)
    await Promise.race([S.init(), wait(10000)]).catch(() => {});
    if (S.environment !== 'crazygames' && S.environment !== 'local') return;
    sdk = S; tell((s) => s.game.loadingStart());
    try { // their storage, if this game is allowed to use it. It's never written to unless it could be read first
      S.data.getItem('aurafall.save.v1');
      P.store = { getItem: (k) => S.data.getItem(k), setItem: (k, v) => { if (!frozen) S.data.setItem(k, v); }, removeItem: (k) => { if (!frozen) S.data.removeItem(k); } };
    } catch (e) { P.store = local; }
    try { const d = S.user.systemInfo.device.type; P.mobile = d === 'mobile' || d === 'tablet'; } catch (e) { /* the game works it out itself */ }
    // someone signs in while playing: their site starts the game again with that account's progress, so nothing may be written over it
    tell((s) => s.user.addAuthListener((u) => { if (!u) return; frozen = true; setTimeout(() => location.reload(), 4000); }));
  }
  const script = () => new Promise((ok, no) => { const s = document.createElement('script'), one = document.getElementById('game-code'); if (one) { s.textContent = one.textContent; one.remove(); document.body.appendChild(s); return W.A && W.A.Game ? ok() : no(new Error('game code')); } s.src = 'game.js'; s.onload = ok; s.onerror = no; document.body.appendChild(s); });

  function sound() {
    const AU = W.A.Audio, init = AU.init, vol = AU.applyVol; let touched = false, muted = false;
    AU.init = () => { if (touched) init(); }; // browsers only allow sound after a click, tap or key
    AU.applyVol = () => { const m = AU.vol.master; if (muted) AU.vol.master = 0; vol(); AU.vol.master = m; };
    const wake = () => { touched = true; AU.init(); };
    for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) W.addEventListener(e, wake, true);
    const mute = (s) => { muted = !!(s && s.muteAudio); AU.applyVol(); };
    tell((s) => { mute(s.game.settings); s.game.addSettingsChangeListener(mute); });
  }
  function report() {
    const A = W.A, G = A.Game, UI = A.UI, st = () => G.state; let on = null, pct = -1;
    const look = () => {
      const play = !UI.panelId && !G.talking; if (play !== on) { on = play; tell((s) => (play ? s.game.gameplayStart() : s.game.gameplayStop())); }
      const n = Math.floor((100 * A.AURAS.filter((a) => st().found[a.id]).length) / A.AURAS.length); if (n !== pct) { pct = n; tell((s) => s.game.reportGameCompletedPercentage(n)); }
      if (st().rolls > 0) document.body.classList.remove('first-roll');
    };
    const about = () => tell((s) => s.game.setGameContext({ rolls: st().rolls, aura: st().equipped, glove: st().glove, best: st().stats.best }));
    look(); about(); setInterval(look, 250); setInterval(about, 60000);
    // the page celebrates the really big ones, the first time
    const had = new Set(Object.keys(st().found)); A.on('rolled', (a) => { if (a && a.r >= 1e6 && !had.has(a.id)) tell((s) => s.game.happytime()); if (a) had.add(a.id); });
  }

  const ready = () => new Promise((r) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', () => setTimeout(r)) : r())); // the game expects a finished page
  connect().catch(() => {}).then(ready).then(script).then(() => {
    const G = W.A.Game; sound(); if (!G.state.rolls) document.body.classList.add('first-roll'); G.begin();
    requestAnimationFrame(() => requestAnimationFrame(() => { tell((s) => s.game.loadingStop()); report(); }));
  }).catch((e) => { console.error(e); const l = document.getElementById('loading'); if (l) l.textContent = 'The game couldn\'t load. Please refresh the page.'; });

  // the page around the game must not scroll or open menus while you play
  W.addEventListener('wheel', (e) => { let n = e.target; while (n && n.nodeType === 1 && n !== document.body) { const o = getComputedStyle(n).overflowY; if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight + 1) return; n = n.parentNode; } e.preventDefault(); }, { passive: false });
  W.addEventListener('contextmenu', (e) => { if (!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) e.preventDefault(); });
})();
