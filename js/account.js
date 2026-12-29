'use strict';
/* Aurafall — accounts (Firebase Auth + Firestore).
   Optional: playing needs no account. Signing in keeps progress in the cloud so it follows the
   player to any device. Accounts are for ages 13+, stated under the sign-in buttons.
   Data: one document per player, users/{uid} = { name, save (JSON text), rolls, bestR, created, updated }.
   Turned off while js/firebase-config.js has no apiKey. */
(function () {
  const A = window.A;
  const CFG = window.AURAFALL_FIREBASE;
  if (!CFG || !CFG.apiKey) return;

  const LS_LINK = 'aurafall.linked';
  const ls = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
    del: (k) => { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } },
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmt = (n) => (n || 0).toLocaleString('en-US');
  const cleanName = (s) => String(s || '').replace(/[^A-Za-z0-9_ .-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
  const stroke = (d) => '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const ICON = stroke('<circle cx="12" cy="8.3" r="3.7"/><path d="M4.8 20c.9-3.9 3.7-6.1 7.2-6.1s6.3 2.2 7.2 6.1"/>');
  const CLOUD = stroke('<path d="M7 18.5h10.3a3.9 3.9 0 0 0 .5-7.8A5.9 5.9 0 0 0 6.6 9.3 4.6 4.6 0 0 0 7 18.5z"/>');

  // ---------------- Firebase, loaded in the background so the game starts as fast as before ----------------
  let FB = null, auth = null, db = null, user = null, profile = null;
  let ready = null;
  const load = () => ready || (ready = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'js/vendor/firebase.js';
    s.async = true;
    s.onload = () => {
      try {
        FB = window.FB;
        const app = FB.initializeApp(CFG);
        auth = FB.getAuth(app);
        db = FB.initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
        FB.onAuthStateChanged(auth, onUser);
        res();
      } catch (e) { rej(e); }
    };
    s.onerror = () => rej(new Error('Could not reach the account service.'));
    document.head.appendChild(s);
  }));

  // ---------------- sync ----------------
  const st = { mode: 'out', msg: '', lastUp: '', lastAt: 0, busy: false, pending: null };
  const G = () => A.Game;
  const ref = () => FB.doc(db, 'users', user.uid);
  const summary = (s) => fmt(s.rolls) + ' rolls · best: ' + esc((A.AURA[s.stats && s.stats.best] || A.AURA.faint).n);
  const snapshot = () => { G().save(); return JSON.stringify(G().state); };

  const upload = async (force) => {
    if (!user || !profile) return;
    if (st.busy) { st.pending = st.pending || force || 'soft'; return; } // run again once this save is done
    const save = snapshot();
    if (!force && save === st.lastUp) return;
    st.busy = true; setMode('saving');
    try {
      const s = G().state;
      const data = { name: profile.name, save, rolls: s.rolls | 0, bestR: +(s.stats && s.stats.bestR) || 0, updated: FB.serverTimestamp() };
      if (profile.isNew) data.created = FB.serverTimestamp();
      await FB.setDoc(ref(), data, { merge: true });
      profile.isNew = false;
      st.lastUp = save; st.lastAt = Date.now();
      setMode('saved');
      track(); A.emit('acctSaved');
    } catch (e) {
      setMode('error', e && e.code === 'permission-denied' ? 'The account service refused the save.' : 'Couldn\'t save to your account. Will retry.');
    } finally {
      st.busy = false;
      if (st.pending) { const f = st.pending === true; st.pending = null; upload(f); }
    }
  };
  // after a rare roll, save soon; otherwise every couple of minutes while something changed
  let soon = null;
  const saveSoon = () => { clearTimeout(soon); soon = setTimeout(() => upload(false), 4000); };
  setInterval(() => { if (user && profile && ls.get(LS_LINK) === user.uid && Date.now() - st.lastAt > 110000) upload(false); }, 30000);
  document.addEventListener('visibilitychange', () => { if (document.hidden && user && profile && Date.now() - st.lastAt > 20000) upload(false); });
  A.on && A.on('csClimax', (cs) => { if (cs && cs.aura && cs.aura.tier >= 4) saveSoon(); });

  // ---------------- counting players by account (the community goal + hidden daily/weekly numbers) ----------------
  // Each account counts once ever, and once per day/week, however many devices or resets: the marks live
  // in the account's own document. Marked first, counted after, so a refused write never counts twice.
  // A new account starts with the progress on the device, so the save remembers which account it was
  // counted for (state.tally), and a copy of it in another account doesn't count again.
  let trackOff = false, tracking = false;
  const own = () => !!(user && profile && !choice && ls.get(LS_LINK) === user.uid);
  const copied = () => { const t = G().state.tally; return own() && !profile.counted && !!t && t !== user.uid; };
  const tally = () => { if (own() && profile.counted && !G().state.tally) G().state.tally = user.uid; };
  const track = async () => {
    const C = A.Community;
    if (!user || !profile || profile.isNew || trackOff || tracking || !C) return;
    tally();
    const k = C.periods(), patch = {};
    // an account joins the community count once it has really played, not just signed up
    if (own() && !profile.counted && !copied() && (G().state.rolls | 0) >= C.MIN_ROLLS) { patch.counted = true; G().state.tally = user.uid; }
    if (profile.day !== k.day) patch.day = k.day;
    if (profile.week !== k.week) patch.week = k.week;
    if (!Object.keys(patch).length) return;
    tracking = true;
    try {
      await FB.setDoc(ref(), patch, { merge: true });
      Object.assign(profile, patch);
      if (patch.counted) C.hit('accounts');
      if (patch.day) C.hit('aday-' + k.day);
      if (patch.week) C.hit('aweek-' + k.week);
    } catch (e) {
      if (e && e.code === 'permission-denied') trackOff = true; // the database rules don't allow these marks yet
    } finally { tracking = false; }
  };
  setInterval(() => { if (document.visibilityState === 'visible') track(); }, 120000);

  async function onUser(u) {
    user = u; profile = null; A.emit('acctOut');
    if (!u) { setMode('out'); render(); A.emit('acctReady'); return; }
    setMode('loading'); render();
    try {
      const snap = await FB.getDoc(ref());
      const local = G().state, lr = local.rolls | 0;
      const linked = ls.get(LS_LINK) === u.uid;
      if (!snap.exists()) {
        profile = { name: cleanName(u.displayName ? u.displayName.split(' ')[0] : (u.email || '').split('@')[0]) || 'Player', isNew: true };
        ls.set(LS_LINK, u.uid);
        await upload(true);
        track();
      } else {
        const d = snap.data();
        profile = { name: d.name || 'Player', isNew: false, counted: !!d.counted, day: d.day || '', week: d.week || '' };
        track();
        let cloud = null;
        try { cloud = A.Save.fromObject(JSON.parse(d.save)); } catch (e) { cloud = null; }
        const cr = cloud ? cloud.rolls | 0 : -1;
        if (!cloud) { ls.set(LS_LINK, u.uid); await upload(true); }
        else if (lr === 0 || (linked && cr >= lr)) useCloud(cloud, u.uid);
        else if (linked || cr === 0) { ls.set(LS_LINK, u.uid); await upload(true); }
        else { setMode('saved'); chooseSave(cloud); return; }
      }
      setMode('saved'); A.emit('acctReady');
    } catch (e) {
      setMode('error', 'Couldn\'t load your account. Check your connection.');
    }
    render();
  }
  const useCloud = (cloud, uid) => {
    G().importState(cloud);
    st.lastUp = JSON.stringify(G().state); st.lastAt = Date.now();
    ls.set(LS_LINK, uid); tally();
    A.UI && A.UI.toast('<small>ACCOUNT</small><b>Welcome back, ' + esc(profile.name) + '</b><span>Your progress is loaded.</span>', { col: '#9fe0a8', icon: CLOUD, time: 4000 });
  };

  // ---------------- the window ----------------
  let wrap = null, box = null, chip = null;
  const build = () => {
    if (wrap) return;
    wrap = document.createElement('div');
    wrap.className = 'acct-wrap';
    wrap.innerHTML = '<section class="acct plate" role="dialog" aria-modal="true" aria-label="Account"></section>';
    document.body.appendChild(wrap);
    box = wrap.firstChild;
    wrap.addEventListener('pointerdown', (e) => { if (e.target === wrap) close(); });
    // while the window is open, keys belong to it (no rolling or walking behind it)
    window.addEventListener('keydown', (e) => {
      if (!wrap.classList.contains('show')) return;
      e.stopPropagation();
      if (e.key === 'Escape') close();
      else if (e.key === 'Enter' && e.target && e.target.tagName === 'INPUT') {
        e.preventDefault();
        const b = box.querySelector(e.target.id === 'acct-name' ? '#acct-rename' : '#acct-in');
        if (b && !b.disabled) b.click();
      }
    }, true);
  };
  const open = () => {
    build();
    if (A.UI && A.UI.closePanel && A.UI.panelId) A.UI.closePanel();
    document.body.classList.remove('rail-open');
    wrap.classList.add('show');
    view = null;
    render();
    load().catch(() => { st.msg = 'Couldn\'t reach the account service. Your progress is still saved on this device.'; render(); });
  };
  const close = () => { if (wrap) wrap.classList.remove('show'); };
  // link: signed in, with this device's progress being the account's. reach: the database, signed in or not (js/ranks.js)
  A.Account = { open, close, get user() { return user; }, get counted() { return !!(profile && profile.counted); }, get copied() { return copied(); }, get link() { return user && profile && !choice && ls.get(LS_LINK) === user.uid ? { FB, db, uid: user.uid } : null; }, save: () => upload(true), reach: () => load().then(() => ({ FB, db })) };

  let view = null; // null = default for the state; 'choose' = pick a save
  let choice = null;
  const chooseSave = (cloud) => { choice = cloud; view = 'choose'; build(); wrap.classList.add('show'); render(); };
  const setMode = (m, msg) => { st.mode = m; if (msg !== undefined) st.msg = msg; else if (m !== 'error') st.msg = ''; paintChip(); if (wrap && wrap.classList.contains('show')) render(); };

  const RESET_NOTE = 'If your progress resets (like on a school Chromebook), signing in brings it back.';
  const AGE_NOTE = 'By signing in you confirm you\'re 13 or older. No account needed to play: your progress is always saved on this device.';
  function render() {
    if (!box) return;
    let h = '<button class="acct-x" aria-label="Close">&times;</button><div class="acct-k lbl">ACCOUNT</div>';
    if (view === 'choose' && choice) {
      const L = A.Game.state;
      h += '<h2>Which progress do you want?</h2><p class="acct-p">This device and your account have different progress. Pick one to keep. The other is replaced.</p>' +
        '<div class="acct-pick"><button class="acct-opt" data-pick="cloud"><b>Account</b><span>' + summary(choice) + '</span></button>' +
        '<button class="acct-opt" data-pick="local"><b>This device</b><span>' + summary(L) + '</span></button></div>';
    } else if (user && profile) {
      const s = A.Game.state;
      const when = st.lastAt ? Math.max(0, Math.round((Date.now() - st.lastAt) / 60000)) : null;
      h += '<h2>' + esc(profile.name) + '</h2><p class="acct-p">' + esc(user.email || '') + '</p>' +
        '<div class="acct-stat"><span>' + CLOUD + '</span><div><b>' + (st.mode === 'saving' ? 'Saving…' : st.mode === 'error' ? 'Not saved' : 'Saved to your account') + '</b><em>' +
        (st.mode === 'error' ? esc(st.msg) : when === null ? '' : when === 0 ? 'just now' : when + ' min ago') + ' · ' + summary(s) + '</em></div><button class="acct-btn ghost" id="acct-now">Save now</button></div>' +
        '<label class="acct-lbl" for="acct-name">Player name</label><div class="acct-row"><input class="acct-in" id="acct-name" maxlength="16" value="' + esc(profile.name) + '"><button class="acct-btn ghost" id="acct-rename">Change</button></div>' +
        '<div class="acct-foot"><button class="acct-link" id="acct-out">Sign out</button><button class="acct-link danger" id="acct-del">Delete account</button></div>';
    } else if (user || st.mode === 'loading') {
      h += '<h2>Signing in…</h2><p class="acct-p">Loading your progress.</p>';
    } else {
      h += '<h2>Save your progress to an account</h2><p class="acct-p">Keep your auras on any device: school, home or your phone. ' + RESET_NOTE + '</p>' +
        '<button class="acct-google" id="acct-google"' + (FB ? '' : ' disabled') + '><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.2 5.6c4.2-3.9 7.1-9.7 7.1-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.2-5.6c-2 1.4-4.7 2.3-8.7 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg><span>' + (FB ? 'Continue with Google' : 'Loading…') + '</span></button>' +
        '<div class="acct-or"><span>or use email</span></div>' +
        '<input class="acct-in" id="acct-email" type="email" autocomplete="email" placeholder="Email">' +
        '<input class="acct-in" id="acct-pass" type="password" autocomplete="current-password" placeholder="Password (6+ characters)">' +
        '<div class="acct-row two"><button class="acct-btn" id="acct-in"' + (FB ? '' : ' disabled') + '>Sign in</button><button class="acct-btn ghost" id="acct-new"' + (FB ? '' : ' disabled') + '>Create account</button></div>' +
        '<button class="acct-link" id="acct-forgot">Forgot password?</button>' +
        '<p class="acct-small">' + AGE_NOTE + '</p>';
    }
    if (st.msg && !(user && profile)) h += '<p class="acct-msg">' + esc(st.msg) + '</p>';
    // keep whatever was typed when the window redraws (an error message, a save finishing)
    const keep = {};
    box.querySelectorAll('input.acct-in').forEach((el) => { keep[el.id] = el.value; });
    const focus = document.activeElement && box.contains(document.activeElement) ? document.activeElement.id : null;
    box.innerHTML = h;
    for (const id in keep) { const el = box.querySelector('#' + id); if (el && keep[id]) el.value = keep[id]; }
    if (focus) { const el = box.querySelector('#' + focus); if (el) el.focus(); }
    wire();
  }
  const say = (m) => { st.msg = m; render(); };
  const ERR = {
    'auth/invalid-email': 'That email doesn\'t look right.',
    'auth/missing-password': 'Type a password.',
    'auth/weak-password': 'Use at least 6 characters for your password.',
    'auth/email-already-in-use': 'That email already has an account. Try Sign in.',
    'auth/invalid-credential': 'Wrong email or password.',
    'auth/wrong-password': 'Wrong email or password.',
    'auth/user-not-found': 'No account with that email. Try Create account.',
    'auth/too-many-requests': 'Too many tries. Wait a minute and try again.',
    'auth/network-request-failed': 'No connection to the account service.',
    'auth/popup-blocked': 'Your browser blocked the sign-in window. Allow pop-ups for this site, or use email.',
    'auth/unauthorized-domain': 'This site isn\'t allowed to sign in yet (Firebase authorized domains).',
    'auth/operation-not-allowed': 'That sign-in method isn\'t switched on yet.',
    'auth/requires-recent-login': 'For safety, sign out and in again, then delete.',
  };
  const fail = (e) => { if (e && (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request')) return say(''); say(ERR[e && e.code] || 'Something went wrong. Try again.'); };
  const val = (id) => { const el = box.querySelector('#' + id); return el ? el.value.trim() : ''; };
  function wire() {
    const on = (id, fn) => { const el = box.querySelector('#' + id); if (el) el.addEventListener('click', fn); };
    box.querySelector('.acct-x').addEventListener('click', close);
    on('acct-google', () => {
      if (!FB) return;
      FB.signInWithPopup(auth, new FB.GoogleAuthProvider()).catch(fail);
    });
    on('acct-in', () => { if (FB) FB.signInWithEmailAndPassword(auth, val('acct-email'), box.querySelector('#acct-pass').value).catch(fail); });
    on('acct-new', () => { if (FB) FB.createUserWithEmailAndPassword(auth, val('acct-email'), box.querySelector('#acct-pass').value).catch(fail); });
    on('acct-forgot', () => {
      const em = val('acct-email');
      if (!em) return say('Type your email above, then tap Forgot password.');
      FB && FB.sendPasswordResetEmail(auth, em).then(() => say('Check your email for a reset link.'), fail);
    });
    on('acct-now', () => upload(true));
    on('acct-rename', () => {
      const n = cleanName(val('acct-name'));
      if (n.length < 3) return say('Names need 3 to 16 letters or numbers.');
      profile.name = n; upload(true); render(); paintChip();
    });
    on('acct-out', () => { tally(); G().save(); FB.signOut(auth); ls.del(LS_LINK); st.lastUp = ''; close(); });
    on('acct-del', async () => {
      if (!window.confirm('Delete your account and its cloud save? Progress on this device stays.')) return;
      try { if (A.Ranks) await A.Ranks.leave().catch(() => {}); await FB.deleteDoc(ref()); await FB.deleteUser(user); ls.del(LS_LINK); close(); } catch (e) { fail(e); }
    });
    box.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', async () => {
      const pick = b.dataset.pick, cloud = choice;
      view = null; choice = null;
      if (pick === 'cloud') useCloud(cloud, user.uid);
      else { ls.set(LS_LINK, user.uid); await upload(true); }
      close(); A.emit('acctReady');
    }));
  }

  // ---------------- entry points: a row in the ledger, the menu, and the title screen ----------------
  const paintChip = () => {
    if (!chip) return;
    const m = st.mode;
    chip.classList.toggle('in', !!(user && profile));
    chip.classList.toggle('err', m === 'error');
    chip.querySelector('b').textContent = user && profile ? (m === 'saving' ? 'Saving…' : m === 'error' ? 'Not saved' : profile.name) : m === 'loading' ? 'Signing in…' : 'Sign in';
    chip.title = user && profile ? 'Account: ' + profile.name : 'Sign in to save your progress';
  };
  const start = () => {
    const led = document.querySelector('.ledger .led-coins');
    if (led) {
      chip = document.createElement('button');
      chip.className = 'led-acct';
      chip.innerHTML = '<span class="la-ic">' + CLOUD + '</span><b></b>';
      chip.addEventListener('click', open);
      led.appendChild(chip);
    }
    const rail = document.getElementById('rail');
    if (rail) {
      const b = document.createElement('button');
      b.className = 'rail-acct';
      b.innerHTML = '<span class="ico-slot">' + ICON + '</span><span class="rail-lbl">Account</span>';
      b.addEventListener('click', () => { document.body.classList.remove('rail-open'); open(); });
      const tip = document.querySelector('.rail-tip');
      if (tip) {
        b.addEventListener('mouseenter', () => { const r = b.getBoundingClientRect(); tip.textContent = 'Account'; tip.style.top = (r.top + r.height / 2) + 'px'; tip.style.left = (r.right + 10) + 'px'; tip.classList.add('show'); });
        b.addEventListener('mouseleave', () => tip.classList.remove('show'));
      }
      rail.appendChild(b);
    }
    const inner = document.querySelector('#title .title-inner'), beginBtn = document.getElementById('b-begin');
    if (inner && beginBtn) {
      const t = document.createElement('button');
      t.className = 'title-acct';
      t.innerHTML = CLOUD + '<span><b>Sign in</b> to keep your progress on any device</span>';
      t.addEventListener('click', open);
      beginBtn.insertAdjacentElement('afterend', t);
    }
    paintChip();
    // a tip for anyone starting from nothing: brand-new players, and school Chromebooks that forget everything
    if ((G().state.rolls | 0) === 0 && G() && typeof G().begin === 'function') {
      const begin = G().begin;
      G().begin = function () {
        const first = !G().started, r = begin.apply(this, arguments);
        if (first) setTimeout(() => {
          if (user || !A.UI) return;
          const where = document.body.classList.contains('mobile') ? 'Open the menu, then <b>Account</b>.' : 'Use <b>Sign in</b> next to your coins.';
          A.UI.toast('<small>TIP</small><b>Keep your progress</b><span>School Chromebooks forget it when you close them. Sign in to keep it. ' + where + '</span>', { col: '#9fe0a8', icon: CLOUD, time: 9000 });
        }, 45000);
        return r;
      };
    }
    // fetch Firebase once the game has had time to start
    setTimeout(() => load().catch(() => {}), ls.get(LS_LINK) ? 300 : 2500);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
