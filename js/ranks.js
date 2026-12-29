'use strict';
/* Aurafall — who is ahead. Four lists, read from Firestore and shown in one window.
   One small document per signed-in player, board/{uid} = { n: name, b: best aura, br: its odds, ba: the roll it
   came on, r: rolls, c: auras found, w: the week and the rarest odds in it, wb: that aura, t: when }.
   br, c and w carry a small fraction or prefix so that one number sorts the list and settles ties.
   The name is made up for you until you choose one: account names and emails never leave the account.
   Nothing here is called what it is on screen, because ad blockers hide that word. */
(function () {
  const A = window.A, UI = A.UI, AC = A.Account, btn = document.querySelector('#rail button[data-panel="ranks"]');
  if (!AC) { if (btn) btn.remove(); return; }
  const esc = A.esc, G = () => A.Game, S = () => A.Game.state, sfx = (n) => A.Audio && A.Audio.sfx(n);
  const TOP = 50, FAR = 1000, FRESH = 5 * 60e3, MIN = 10, WK = 1e11, LS = 'aurafall.ranks';
  const week = (ms = Date.now()) => Math.floor((ms / 864e5 + 3) / 7);
  const early = (n) => 0.9 * (1 - Math.min(n, 1e8) / 1e8); // of two with the same aura, the one who needed fewer rolls is ahead

  // ---------------- names ----------------
  const W1 = ['Amber', 'Astral', 'Azure', 'Brave', 'Cosmic', 'Crimson', 'Dusk', 'Ember', 'Frost', 'Golden', 'Hidden', 'Ivory', 'Jade', 'Lucky', 'Lunar', 'Misty', 'Mossy', 'Noble', 'Pale', 'Quiet', 'Rapid', 'Silver', 'Solar', 'Storm', 'Swift', 'Velvet', 'Violet', 'Wild'];
  const W2 = ['Bear', 'Comet', 'Crow', 'Deer', 'Drake', 'Fern', 'Finch', 'Fox', 'Hare', 'Hawk', 'Heron', 'Koi', 'Lynx', 'Moth', 'Otter', 'Owl', 'Panda', 'Raven', 'Seal', 'Stag', 'Tiger', 'Whale', 'Wolf', 'Wren'];
  const made = () => A.pick(W1) + ' ' + A.pick(W2) + ' ' + (10 + Math.floor(Math.random() * 90));
  const tidy = (s) => String(s || '').replace(/[^A-Za-z0-9_ .-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16).trim();
  // words that can't be in a name, kept turned by thirteen letters. The first list anywhere, the second only as a whole word
  const rot = (s) => s.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 84) % 26) + 97));
  const ANY = rot('shpx fuvg ovgpu phag avttre avttn snttbg cbea cravf intvan chffl juber fyhg uvgyre encvfg ergneq genaal qvyqb crqb nffubyr onfgneq wrexbss phzfubg avtre avtynf').split(' ');
  const ONE = rot('snt anmv encr nany frk phz xlf xxx qvpx pbpx gvgf obbo obbof juvgrcbjre uvgyref nff puvax fcvp xvxr pbba avt').split(' ');
  const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b' };
  const rude = (s) => { const l = s.toLowerCase().replace(/nigeria/g, '').replace(/[0134578]/g, (c) => LEET[c]), flat = l.replace(/[^a-z]/g, ''), thin = flat.replace(/(.)\1+/g, '$1'); return ANY.some((w) => flat.includes(w) || thin.includes(w.replace(/(.)\1+/g, '$1'))) || l.split(/[^a-z]+/).concat(flat).some((w) => ONE.includes(w)); };
  const nameOk = (s) => /^[A-Za-z0-9][A-Za-z0-9_ .-]{2,15}$/.test(s) && !rude(s);
  // a name from someone else that shouldn't be there is shown as a number instead
  const shown = (d) => { if (nameOk(d.n)) return d.n; let h = 0; for (const c of d.id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 'Player ' + (1000 + (h % 9000)); };

  // One save can be in several accounts, because a new account starts with the progress on the device. It gets one
  // row: yours if it's yours, or else the one that was played the furthest.
  const AUTO = new RegExp('^(' + W1.join('|') + ') (' + W2.join('|') + ') \\d\\d$');
  const twin = (p, q) => {
    const [a, b] = p.r <= q.r ? [p, q] : [q, p], name = a.n === b.n; // a: the copy that was left behind
    if (a.b === b.b && a.ba === b.ba && a.b !== 'faint') return name || a.ba >= 5000;
    return name && AUTO.test(a.n) && b.br > a.br && b.ba >= a.r; // same made-up name, and played on from there
  };
  const once = (rows, me) => {
    const keep = me ? [me] : []; for (const d of rows.slice().sort((a, b) => b.r - a.r)) if (!keep.some((x) => twin(x, d))) keep.push(d);
    return rows.filter((d) => keep.includes(d));
  };

  // ---------------- where you stand ----------------
  const lb = () => { const s = S(); if (!s.lb || typeof s.lb !== 'object') s.lb = {}; if (!nameOk(s.lb.n || '')) s.lb.n = made(); return s.lb; };
  // A roll finds one aura, so no two were found on the same one. Three or more that were came out of the test code, and don't count.
  const real = () => {
    const f = S().found, n = {}; for (const id in f) n[f[id]] = (n[f[id]] || 0) + 1;
    return Object.keys(f).filter((id) => A.AURA[id] && (id === 'faint' || n[f[id]] < 3));
  };
  const mine = () => {
    const s = S(), l = lb(), ids = real(), rolls = Math.max(0, Math.floor(s.rolls) || 0); let b = A.AURA.faint; for (const id of ids) if (A.AURA[id].r > b.r) b = A.AURA[id];
    const at = Math.min(rolls, Math.max(0, Math.floor(s.found[b.id]) || 0)), w = l.w === week() && A.AURA[l.wb] ? A.AURA[l.wb] : null;
    return { n: l.n, b: b.id, br: b.r + early(at), ba: at, r: rolls, c: ids.length + early(rolls), w: w ? l.w * WK + w.r : 0, wb: w ? w.id : '' };
  };
  A.on('rolled', (a) => {
    const s = S(), l = lb(), w = week(), f = s.found; if (l.w !== w || !A.AURA[l.wb]) { l.w = w; l.wb = a.id; } else if (a.r > A.AURA[l.wb].r) l.wb = a.id;
    if (a.id !== 'faint' && f[a.id] !== s.rolls && !real().includes(a.id)) f[a.id] = s.rolls; // had it from the test code, and now for real
  });

  // ---------------- sending your row ----------------
  const st = { sent: '', key: '', at: 0, busy: false, shut: false, out: false };
  const ref = (k) => k.FB.doc(k.db, 'board', k.uid);
  async function push(now) {
    const k = AC.link; if (!k || st.busy || st.shut || lb().off || (S().rolls | 0) < MIN) return;
    const d = mine(), all = JSON.stringify(d), key = d.n + d.b + d.wb + Math.floor(d.c), age = Date.now() - st.at; if (all === st.sent || (!now && key === st.key && age < 10 * 60e3) || (now && key === st.key && age < 60e3)) return;
    st.busy = true;
    try {
      await k.FB.setDoc(ref(k), Object.assign({ t: k.FB.serverTimestamp() }, d)); st.sent = all; st.key = key; st.at = Date.now();
      if (!S().seen.ranks2) { S().seen.ranks2 = 1; UI.toast('<small>LEADERBOARD</small><b>You\'re on it as ' + esc(d.n) + '</b><span>Open the leaderboard to change that name or hide yourself.</span>', { col: '#ffd86b', icon: UI.svg('ranks'), time: 8000 }); }
    } catch (e) { if (e && e.code === 'permission-denied') { st.shut = true; const x = await k.FB.getDoc(ref(k)).catch(() => null); if (x && x.exists() && x.data().hidden) { st.out = true; draw(); } } } finally { st.busy = false; }
  }
  A.on('acctSaved', () => push(false));
  A.on('acctOut', () => { Object.assign(st, { sent: '', key: '', at: 0, shut: false, out: false }); });
  const leave = async () => { const k = AC.link; if (!k) return; await k.FB.deleteDoc(ref(k)); st.sent = st.key = ''; st.at = 0; };

  // ---------------- reading the lists ----------------
  const TABS = {
    best: { t: 'Rarest aura', f: 'br', sub: (d) => (d.b === 'faint' ? '' : 'on roll ' + A.fmt(d.ba)), aura: (d) => d.b, val: (d, a) => '<b style="color:' + a.tcol + '">' + esc(a.n) + '</b><small>1 in ' + A.fmt(a.r) + '</small>' },
    week: { t: 'This week', f: 'w', sub: () => '', aura: (d) => d.wb, val: (d, a) => '<b style="color:' + a.tcol + '">' + esc(a.n) + '</b><small>1 in ' + A.fmt(a.r) + '</small>' },
    rolls: { t: 'Most rolls', f: 'r', sub: () => '', aura: (d) => d.b, val: (d) => '<b>' + A.fmt(d.r) + '</b><small>rolls</small>' },
    found: { t: 'Collection', f: 'c', sub: () => '', aura: (d) => d.b, val: (d) => '<b>' + Math.floor(d.c) + ' <i>/ ' + A.AURAS.length + '</i></b><small>auras</small>' },
  };
  let kept = {}; try { kept = JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { kept = {}; }
  const keep = () => { for (const q in kept) if (/^week/.test(q) && q !== stamp('week')) delete kept[q]; try { localStorage.setItem(LS, JSON.stringify(kept)); } catch (e) { /* private mode */ } };
  const stamp = (id) => (id === 'week' ? 'week' + week() : id);
  const wait = {};
  const fetchTab = (id) => wait[id] || (wait[id] = (async () => {
    const T = TABS[id], k = await AC.reach(), { FB, db } = k, col = FB.collection(db, 'board'), only = id === 'week' ? [FB.where('w', '>=', week() * WK)] : [];
    const snap = await FB.getDocs(FB.query(col, ...only, FB.orderBy(T.f, 'desc'), FB.limit(TOP)));
    const rows = snap.docs.map((x) => { const { n, b, br, ba, r, c, w, wb, hidden } = x.data(); return { id: x.id, n, b, br, ba, r, c, w, wb, hidden }; }), me = AC.link, out = rows.find((d) => me && d.id === me.uid && d.hidden); if (out) st.out = true;
    const o = { at: Date.now(), rows: rows.filter((d) => !d.hidden), full: rows.length >= TOP, above: null, uid: me ? me.uid : '' };
    // not among the first fifty: count who is ahead instead of reading them
    const m = mine(); if (me && !lb().off && rows.length >= TOP && !rows.some((d) => d.id === me.uid) && m[T.f] > 0) { const c = await FB.getCountFromServer(FB.query(col, FB.where(T.f, '>', m[T.f]), FB.limit(FAR))); o.above = c.data().count; }
    kept[stamp(id)] = o; keep(); return o;
  })().finally(() => { delete wait[id]; }));

  // ---------------- the window ----------------
  let tab = 'best', err = '', naming = false, sure = '';
  const left = () => { const ms = (week() + 1) * 7 * 864e5 - 3 * 864e5 - Date.now(), h = Math.max(1, Math.ceil(ms / 36e5)); return h > 24 ? Math.floor(h / 24) + 'd ' + (h % 24) + 'h' : h + 'h'; };
  const row = (T, d, i, you) => {
    const a = A.AURA[T.aura(d)] || A.AURA.faint, sub = T.sub(d);
    return '<div class="rk' + (you ? ' you' : '') + (i !== null && i < 3 ? ' m' + (i + 1) : '') + '"><span class="rk-n">' + (i === null ? '–' : i >= FAR ? A.fmt(FAR) + '+' : A.fmt(i + 1)) + '</span><i class="rk-o" style="background:' + UI.auraSwatch(a) + '"></i><div class="rk-w"><b>' + esc(shown(d)) + (you ? ' <em>you</em>' : '') + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div><div class="rk-v">' + T.val(d, a) + '</div></div>';
  };
  UI.PANELS.ranks = {
    title: 'Leaderboard', kicker: () => 'All players',
    render(body, opt, again) {
      const T = TABS[tab], o = kept[stamp(tab)], k = AC.link, me = mine(), off = lb().off, on = !!(k && !off && !st.out && S().rolls >= MIN && me[T.f] > 0);
      let rows = o ? once(o.rows.filter((d) => !k || d.id !== k.uid), on ? me : null) : [], at = null; const full = !!o && (o.full || o.rows.length >= TOP);
      if (on && o) { const m = Object.assign({ id: k.uid, me: 1 }, me), i = rows.findIndex((d) => d[T.f] <= m[T.f]); if (i >= 0 || !full) { at = i < 0 ? rows.length : i; rows.splice(at, 0, m); rows = rows.slice(0, TOP); } else at = o.above === null ? null : Math.max(TOP, o.above); }
      const typed = body.querySelector('.rk-in'), val = typed ? typed.value : lb().n, hot = typed && document.activeElement === typed;
      const list = rows.length ? '<div class="scroll rk-list">' + rows.map((d, i) => row(T, d, i, d.me)).join('') + '</div>'
        : '<div class="scroll"><div class="empty">' + (err || (!o ? 'Loading…' : tab === 'week' ? 'Nobody has rolled this week yet. The next aura you roll takes first place.' : 'Nobody is here yet.')) + '</div></div>';
      let foot;
      if (!k) foot = '<div class="rk-foot"><span>' + (AC.user ? 'Loading your account…' : 'Sign in to be on the leaderboard. Your auras and rolls so far count.') + '</span>' + (AC.user ? '' : '<button class="btn primary" data-in>Sign in</button>') + '</div>';
      else if (st.out) foot = '<div class="rk-foot"><span>This account has been taken off the leaderboard.</span></div>';
      else if (off) foot = '<div class="rk-foot"><span>You\'re hidden from the leaderboard.</span><button class="btn primary" data-show>Show me</button></div>';
      else if (naming) foot = '<div class="rk-foot name"><div class="rk-form"><input class="acct-in rk-in" maxlength="16" autocomplete="off" spellcheck="false" aria-label="Leaderboard name" value="' + esc(val) + '"><button class="btn primary" data-ok>Save</button><button class="btn ghost" data-no>Cancel</button></div><span>' + (sure || 'Everyone can see this name, so don\'t use your real one.') + '</span></div>';
      else foot = '<div class="rk-foot"><div class="rk-me">' + (S().rolls < MIN ? '<span>Roll ' + MIN + ' times to join.</span>' : tab === 'week' && !me.w ? '<span>You haven\'t rolled this week yet.</span>' : row(T, Object.assign({ id: k.uid }, me), me[T.f] > 0 ? at : null, true)) + '</div><div class="rk-acts"><button class="btn" data-name>Change name</button><button class="btn ghost" data-hide>Hide me</button></div></div>';
      body.innerHTML = '<div class="single"><div class="shop-head"><div class="tabs">' + Object.keys(TABS).map((id) => '<button data-tab="' + id + '" class="' + (id === tab ? 'on' : '') + '">' + TABS[id].t + '</button>').join('') + '</div>' + (tab === 'week' ? '<span class="rk-left">New week in <b>' + left() + '</b></span>' : '') + '</div>' + list + foot + '</div>';
      const q = (s) => body.querySelector(s), tap = (s, fn) => { const b = q(s); if (b) b.addEventListener('click', fn); };
      body.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { if (tab === b.dataset.tab) return; tab = b.dataset.tab; err = ''; sfx('ui'); draw(); need(); }));
      tap('[data-in]', () => { UI.closePanel(); AC.open(); }); tap('[data-name]', () => { naming = true; sure = ''; sfx('ui'); draw(); const i = document.querySelector('.rk-in'); if (i) { i.focus(); i.select(); } }); tap('[data-no]', () => { naming = false; sfx('ui'); draw(); });
      const save = () => { const n = tidy(q('.rk-in').value); if (!nameOk(n)) { sure = '<em class="bad">' + (n.length < 3 ? 'Names need 3 to 16 letters or numbers.' : 'Pick a different name.') + '</em>'; sfx('deny'); draw(); return; } lb().n = n; naming = false; sfx('equip'); draw(); push(true); AC.save(); };
      tap('[data-ok]', save); const inp = q('.rk-in'); if (inp) { inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } }); if (hot && again) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } }
      tap('[data-hide]', () => { lb().off = 1; sfx('ui'); draw(); leave().catch(() => {}); AC.save(); }); tap('[data-show]', () => { lb().off = 0; sfx('ui'); draw(); push(true); AC.save(); });
      if (!again) { naming = false; sure = ''; err = ''; push(true); need(); }
    },
  };
  const draw = () => { if (UI.panelId === 'ranks') UI.rerender(); };
  const need = () => {
    const id = tab, o = kept[stamp(id)], k = AC.link; if (o && Date.now() - o.at < FRESH && o.uid === (k ? k.uid : '')) return;
    fetchTab(id).then(() => { if (tab === id) { err = ''; draw(); } }, (e) => { if (tab === id && !kept[stamp(id)]) { err = e && e.code === 'permission-denied' ? 'The leaderboard isn\'t open yet. Check back soon.' : 'Couldn\'t load the leaderboard. Check your connection and open it again.'; draw(); } });
  };
  A.on('acctReady', () => { if (UI.panelId === 'ranks') { need(); draw(); } });
  A.Ranks = { push, leave, mine, real, week, nameOk, shown };
})();
