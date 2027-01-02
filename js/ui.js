'use strict';
/* Aurafall — HUD, roll engine, reel, dialogue and panels. */
(function () {
  const A = window.A, R = A.R;
  const UI = (A.UI = {});
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const esc = A.esc;
  const sfx = (n, a) => A.Audio && A.Audio.sfx(n, a);

  const ICON = {
    auras: '<circle cx="12" cy="12" r="3.6"/><path d="M12 2.8v2.6M12 18.6v2.6M3.4 7.4l2.2 1.3M18.4 15.3l2.2 1.3M3.4 16.6l2.2-1.3M18.4 8.7l2.2-1.3"/><path d="M7.6 12a4.4 4.4 0 0 1 1.3-3.1M16.4 12a4.4 4.4 0 0 1-1.3 3.1"/>',
    index: '<path d="M4 4.5h5.5A2.5 2.5 0 0 1 12 7v13a2 2 0 0 0-2-2H4z"/><path d="M20 4.5h-5.5A2.5 2.5 0 0 0 12 7v13a2 2 0 0 1 2-2h6z"/><path d="M15 8.5h2.6M15 11.5h2.6"/>',
    bag: '<path d="M5 9h14l-1.2 11H6.2z"/><path d="M9 9V6.8a3 3 0 0 1 6 0V9"/><path d="M9.2 13.2h5.6"/>',
    quests: '<path d="M7 4h11v13.4A2.6 2.6 0 0 1 15.4 20H6.4A2.4 2.4 0 0 1 4 17.6V16h11v1.4"/><path d="M7 4a2 2 0 0 0-2 2v10M10 8.2h5M10 11.4h5"/>',
    play: '<path d="M8 5.2v13.6L19 12z"/>',
    stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="1"/>',
    ranks: '<path d="M7.5 4h9v5.2a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 5.6H4.4c0 3 1.2 4.8 3.6 5.2M16.5 5.6h3.1c0 3-1.2 4.8-3.6 5.2M12 13.7v3.4M8.4 20h7.2M9.6 20c0-1.8.9-2.9 2.4-2.9s2.4 1.1 2.4 2.9"/>',
    settings: '<path d="M4 7h9.5M18.5 7H20M4 17h3.5M12.5 17H20"/><circle cx="16" cy="7" r="2.3"/><circle cx="10" cy="17" r="2.3"/>',
    coin: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="5.2"/><path d="M12 9.4v5.2"/>',
    clover: '<path d="M12 12c-3.5-1-4.6-6.2-1.6-6.6 1.2-.1 1.6 1 1.6 1s.4-1.1 1.6-1c3 .4 1.9 5.6-1.6 6.6zM12 12c3.5-1 4.6 4.2 1.6 4.6-1.2.1-1.6-1-1.6-1s-.4 1.1-1.6 1c-3-.4-1.9-5.6 1.6-6.6zM12 12c1-3.5 6.2-4.6 6.6-1.6.1 1.2-1 1.6-1 1.6s1.1.4 1 1.6c-.4 3-5.6 1.9-6.6-1.6zM12 12c-1 3.5-6.2 4.6-6.6 1.6-.1-1.2 1-1.6 1-1.6s-1.1-.4-1-1.6c.4-3 5.6-1.9 6.6 1.6z"/><path d="M13 16l3 5"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    bless: '<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    fate: '<path d="M12 2.8l2.6 6.4 6.6.4-5.1 4.3 1.7 6.7L12 16.9l-5.8 3.7 1.7-6.7-5.1-4.3 6.6-.4z"/>',
    speed: '<circle cx="12" cy="13" r="7.5"/><path d="M12 13l3.5-3.5M10 2.8h4"/>',
  };
  const svg = (k, cls = '') => '<svg class="ico ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (ICON[k] || '') + '</svg>';
  const SEASON_SVG = { xmas: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5l5 6.5h-2.6l4.1 5.2h-3l4 5h-15l4-5h-3L9.6 9H7z"/><path d="M12 19.2v2.6"/></svg>' };
  const biomeSvg = (id, cls = '') => '<svg class="ico ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (A.Biomes.ICONS[id] || '') + '</svg>';
  UI.svg = svg;
  const tierCol = (i) => A.TIERS[i].col;
  const auraSwatch = (a) => {
    const c = a.c;
    if (a.rainbow) return 'conic-gradient(from 0deg,#ff6b8b,#ffd36b,#7dff9e,#6bd4ff,#b98bff,#ff6b8b)';
    return 'radial-gradient(circle at 35% 30%,' + c[1] + ' 0%,' + c[0] + ' 45%,' + c[2] + ' 100%)';
  };
  UI.auraSwatch = auraSwatch;

  // ---------------- preview renderer (aura on a grey avatar) ----------------
  function withView(cam, W, H, dpr, fn) {
    const sc = R.cam, sw = R.W, sh = R.H, sd = R.dpr;
    R.cam = cam; R.W = W; R.H = H; R.dpr = dpr;
    try { fn(); } finally { R.cam = sc; R.W = sw; R.H = sh; R.dpr = sd; }
  }
  UI.withView = withView;
  class Preview {
    constructor(cv, opt = {}) {
      this.cv = cv; this.ctx = cv.getContext('2d'); this.inst = null; this.id = null; this.t = 0; this.opt = opt; this.wiped = A.wiped;
    }
    set(id) {
      if (id === this.id) return;
      this.id = id;
      this.inst = id ? new A.FX.Inst(A.AURA[id], { q: 0.75, cap: 500 }) : null;
      if (this.inst) for (let i = 0; i < 40; i++) this.inst.update(1 / 30, this.host || { x: 0, y: 0, z: 0, yaw: Math.PI / 2, moving: 0, faces: [], lw: 0.04 });
    }
    draw(dt) {
      const cv = this.cv;
      if (!cv.isConnected || cv.offsetParent === null) return;
      if (this.wiped !== A.wiped) { this.wiped = A.wiped; const id = this.id; this.id = null; this.set(id); }
      const d = Math.min(2, window.devicePixelRatio || 1);
      const w = cv.clientWidth, hh = cv.clientHeight;
      if (!w || !hh) return;
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(hh * d)) { cv.width = Math.round(w * d); cv.height = Math.round(hh * d); }
      this.t += dt;
      const c = this.ctx;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, cv.width, cv.height);
      const aura = this.inst ? this.inst.aura : null;
      // backdrop
      const g = c.createRadialGradient(cv.width / 2, cv.height * 0.62, 0, cv.width / 2, cv.height * 0.62, cv.height * 0.7);
      const ac = aura ? A.hex(aura.c[0]) : [120, 120, 130];
      g.addColorStop(0, A.rgb(A.mix(ac, [20, 22, 32], 0.72), 1));
      g.addColorStop(1, 'rgba(10,11,17,1)');
      c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
      const vw = !this.opt.zoom && this.inst && this.inst.sig && this.inst.sig.view;
      const zoom = (this.opt.zoom || 0.108) * hh * (vw ? vw.k : 1);
      const cam = { x: 0, y: this.opt.camY !== undefined ? this.opt.camY : vw ? vw.y : -2.45, zoom, sx: 0, sy: 0 };
      withView(cam, w, hh, d, () => {
        R.worldTransform(c, cam, w, hh, d);
        // floor disc
        c.save(); c.scale(1, R.S);
        const fg = c.createRadialGradient(0, 0, 0, 0, 0, 5);
        fg.addColorStop(0, 'rgba(255,255,255,0.10)'); fg.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = fg; c.beginPath(); c.arc(0, 0, 5, 0, A.TAU); c.fill();
        c.strokeStyle = aura ? A.rgb(aura.c[0], 0.35) : 'rgba(255,255,255,0.2)'; c.lineWidth = 0.05;
        c.beginPath(); c.arc(0, 0, 3.2, 0, A.TAU); c.stroke();
        c.restore();
        A.Char.shadow(c, 0, 0, 1.4, 0.4);
        const yaw = Math.PI / 2 + Math.sin(this.t * 0.6) * 0.55;
        const list = [];
        const tint = this.inst ? this.inst.tint() : null;
        const host = { x: 0, y: 0, z: 0, yaw, moving: 0, faces: list, lw: 1 / zoom, preview: true };
        host.rig = A.Char.emit(list, { x: 0, y: 0, z: 0, yaw, t: this.t, tint, glove: this.opt.glove ? this.opt.glove().r : null, acc: this.opt.acc, pose: (this.inst && this.inst.pose(host)) || undefined });
        this.host = host;
        if (this.inst) {
          this.inst.update(dt, host);
          this.inst.draw(c, host, 'ground');
          this.inst.draw(c, host, 'back');
        }
        R.drawList(c, list, 1 / zoom);
        if (this.inst) { this.inst.draw(c, host, 'front'); this.inst.draw(c, host, 'post'); }
      });
      if (this.opt.plate && aura && A.Plate && G && G.state.settings.titles !== false) {
        c.setTransform(d, 0, 0, d, 0, 0);
        let ts = A.clamp(Math.min(w * 0.05, hh * 0.12), 10, 26) * (0.86 + aura.tier * 0.04);
        const tw = A.Plate.width(aura, ts); if (tw > w * 0.94) ts = Math.max(8, (ts * w * 0.94) / tw); // a long name still fits
        A.Plate.draw(c, aura, w / 2, Math.max(hh * 0.17, ts * 1.9), ts, this.t, 1); // short previews keep the whole title in view
      }
    }
  }
  UI.Preview = Preview;

  // ---------------- init ----------------
  let G;
  const els = {};
  UI.init = (game) => {
    G = game;
    ['h-coins', 'h-luck', 'h-rolls', 'h-speed', 'h-glove', 'h-bname', 'h-bsub', 'h-bluck', 'h-bbar', 'h-bicon', 'h-buffs', 'h-fate', 'h-equipped', 'reel', 'toasts', 'b-talk', 'prompt', 'dialog', 'panel', 'panel-wrap', 'b-roll', 'b-auto', 'b-quick', 'minimap', 'mm-label', 'h-dial', 'hud', 'roll-arc', 'roll-dial', 'h-biome', 'h-luckbox'].forEach((id) => (els[id] = document.getElementById(id)));
    // rail (labels float outside the clipped buttons)
    const tip = document.createElement('div');
    tip.className = 'rail-tip';
    document.body.appendChild(tip);
    $$('#rail button').forEach((b) => {
      b.querySelector('.ico-slot').innerHTML = svg(b.dataset.icon);
      b.addEventListener('click', () => { sfx('ui'); UI.togglePanel(b.dataset.panel); });
      b.addEventListener('mouseenter', () => {
        sfx('hover');
        const r = b.getBoundingClientRect();
        tip.textContent = b.querySelector('.rail-lbl').textContent;
        tip.style.top = (r.top + r.height / 2) + 'px'; tip.style.left = (r.right + 10) + 'px';
        tip.classList.add('show');
      });
      b.addEventListener('mouseleave', () => tip.classList.toggle('show', false));
    });
    $('#coin-ico').innerHTML = svg('coin');
    $('#luck-ico').innerHTML = svg('clover');
    $('#speed-ico').innerHTML = svg('speed');
    els['b-roll'].addEventListener('click', () => G.roll());
    els['b-auto'].addEventListener('click', () => G.toggleAuto());
    els['b-quick'].addEventListener('click', () => G.toggleQuick());
    els['h-luckbox'].addEventListener('mouseenter', () => UI.luckTip(true));
    els['h-luckbox'].addEventListener('mouseleave', () => UI.luckTip(false));
    els['panel-wrap'].addEventListener('mousedown', (e) => { if (e.target === els['panel-wrap']) UI.closePanel(); });
    // dial ticks
    const dial = els['roll-dial'];
    let ticks = '';
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2, r1 = i % 5 ? 62 : 59, r2 = 65;
      ticks += '<line x1="' + (70 + Math.cos(a) * r1).toFixed(2) + '" y1="' + (70 + Math.sin(a) * r1).toFixed(2) + '" x2="' + (70 + Math.cos(a) * r2).toFixed(2) + '" y2="' + (70 + Math.sin(a) * r2).toFixed(2) + '"/>';
    }
    dial.innerHTML = ticks;
    // fate pips
    UI.buildFate();
    UI.buildMinimap();
    UI.refreshAll();
  };

  UI.refreshAll = () => {
    UI.setAuraColor();
    UI.updateEquipped();
    UI.updateGlove();
    UI.updateToggles();
  };
  UI.setAuraColor = () => {
    const a = G.aura;
    document.documentElement.style.setProperty('--aura', a.rainbow ? '#ff9ee6' : a.c[0]);
    document.documentElement.style.setProperty('--aura2', a.rainbow ? '#8fd0ff' : a.c[2]);
  };
  UI.updateEquipped = () => {
    const a = G.aura;
    els['h-equipped'].innerHTML = '<span class="eq-sw" style="background:' + auraSwatch(a) + '"></span><span class="eq-lbl">EQUIPPED</span><b style="color:' + a.tcol + '">' + esc(a.n) + '</b><span class="eq-r">1 in ' + A.fmt(a.r) + '</span>';
  };
  UI.updateGlove = () => {
    const g = G.glove;
    els['h-glove'].innerHTML = '<img src="' + A.Icons.url('glove', g.id, 40) + '" width="30" height="30" alt=""><div><span class="lbl">GLOVE</span><b>' + esc(g.n) + '</b></div>';
  };
  UI.updateToggles = () => {
    const s = G.state.settings;
    els['b-auto'].classList.toggle('on', !!s.auto);
    els['b-quick'].classList.toggle('on', !!s.quick);
    const locked = G.state.rolls < 100;
    els['b-quick'].classList.toggle('locked', locked);
    els['b-quick'].title = locked ? 'Quick Roll unlocks at 100 rolls (' + G.state.rolls + '/100)' : 'Quick Roll: shorter reel animation';
    els['b-quick'].querySelector('.lockico').innerHTML = locked ? svg('lock') : '';
  };

  UI.buildFate = () => {
    const n = G.fateEvery();
    let s = '';
    for (let i = 0; i < n; i++) s += '<i class="pip' + (i === n - 1 ? ' last' : '') + '"></i>';
    els['h-fate'].innerHTML = '<span class="fate-lbl">FATE</span>' + s + '<span class="fate-x">×2</span>';
    els['h-fate'].dataset.n = n;
  };

  // ---------------- per-frame HUD ----------------
  let hudT = 0, mmT = 0;
  const prev = {};
  const setText = (k, v) => { if (prev[k] !== v) { prev[k] = v; els[k].textContent = v; } };
  UI.update = (dt, t) => {
    A.Icons.tick(t);
    hudT -= dt;
    if (hudT <= 0) {
      hudT = 0.1;
      const st = G.state;
      setText('h-coins', A.fmt(Math.floor(st.coins)));
      setText('h-rolls', A.fmt(st.rolls));
      const L = G.luck();
      setText('h-luck', '×' + (L.total >= 100 ? A.fmtShort(L.total) : L.total.toFixed(2)));
      els['h-luck'].classList.toggle('boosted', L.fate > 1 || L.next > 1);
      setText('h-speed', G.rollTime().toFixed(2) + 's');
      // biome
      const B = A.Biomes, id = B.active(), d = B.defs[id];
      if (prev.biome !== id) {
        prev.biome = id;
        els['h-bicon'].innerHTML = biomeSvg(id);
        els['h-biome'].style.setProperty('--bcol', d.col);
        els['h-biome'].classList.toggle('rare', !!d.rare);
        els['h-biome'].classList.remove('flash'); void els['h-biome'].offsetWidth; els['h-biome'].classList.add('flash');
      }
      setText('h-bname', d.name);
      const sub = B.st.weather ? A.fmtTime(B.st.wLeft) + ' left' : B.isNight() ? 'Dawn in ' + A.fmtTime(B.timeToDay()) : 'Dusk in ' + A.fmtTime(B.timeToNight());
      setText('h-bsub', sub);
      setText('h-bluck', '×' + (+B.luck().toFixed(2)));
      els['h-bbar'].style.transform = 'scaleX(' + (B.st.weather ? A.clamp(B.st.wLeft / B.st.wDur, 0, 1) : 0).toFixed(3) + ')';
      UI.drawDial();
      UI.updateBuffs();
      // fate
      const n = G.fateEvery();
      if (+els['h-fate'].dataset.n !== n) UI.buildFate();
      const k = st.rolls % n;
      $$('.pip', els['h-fate']).forEach((p, i) => p.classList.toggle('on', i < k));
      els['h-fate'].classList.toggle('charged', k === n - 1);
    }
    // roll ring progress
    const prog = G.rolling ? A.clamp(G.rollT / G.rollDur, 0, 1) : 0;
    els['roll-arc'].style.strokeDashoffset = (377 * (1 - prog)).toFixed(1);
    els['roll-dial'].style.transform = 'rotate(' + ((t * 6 + (G.rolling ? G.rollT * 260 : 0)) % 360).toFixed(1) + 'deg)';
    els['b-roll'].classList.toggle('busy', G.rolling || A.Cutscene.active());
    const cine = A.Cutscene.active() && A.Cutscene.cur.kind !== 'spark';
    if (cine !== UI._cine) { UI._cine = cine; els.hud.classList.toggle('cine', cine); }
    // prompt
    UI.updatePrompt();
    mmT -= dt;
    if (mmJob && --mmWait < 0) mmJob();
    if (mmT <= 0) { mmT = 0.1; UI.drawMinimap(t); }
    if (UI.dlg) UI.updateDialog(dt);
    if (UI.panelUpdate) UI.panelUpdate(dt, t);
  };

  // day/night dial
  UI.drawDial = () => {
    const cv = els['h-dial'], c = cv.getContext('2d');
    const d = 2, s = 46;
    if (cv.width !== s * d) { cv.width = cv.height = s * d; }
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, s, s);
    const B = A.Biomes, ph = B.phase();
    const cx = s / 2, cy = s / 2, r = 18;
    // sky ring: day arc (0..0.63) and night arc
    c.lineWidth = 3;
    const arc = (a0, a1, col) => { c.strokeStyle = col; c.beginPath(); c.arc(cx, cy, r, -Math.PI / 2 + a0 * A.TAU, -Math.PI / 2 + a1 * A.TAU); c.stroke(); };
    arc(0, 0.6, 'rgba(255,214,107,0.55)'); arc(0.6, 0.66, 'rgba(255,140,90,0.6)'); arc(0.66, 0.94, 'rgba(143,168,255,0.55)'); arc(0.94, 1, 'rgba(255,170,140,0.6)');
    c.strokeStyle = 'rgba(236,228,208,0.25)'; c.lineWidth = 1;
    for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (i / 12) * A.TAU; c.beginPath(); c.moveTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6)); c.lineTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4)); c.stroke(); }
    const a = -Math.PI / 2 + ph * A.TAU;
    const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
    c.strokeStyle = 'rgba(236,228,208,0.75)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * (r - 7), cy + Math.sin(a) * (r - 7)); c.stroke();
    if (B.isNight()) {
      c.fillStyle = '#dfe6ff'; c.beginPath(); c.arc(px, py, 4.6, 0, A.TAU); c.fill();
      c.fillStyle = '#121626'; c.beginPath(); c.arc(px + 2, py - 1.4, 3.8, 0, A.TAU); c.fill();
    } else {
      c.fillStyle = '#ffd66b'; c.beginPath(); c.arc(px, py, 4.2, 0, A.TAU); c.fill();
      c.strokeStyle = 'rgba(255,214,107,0.6)'; c.lineWidth = 1;
      for (let i = 0; i < 8; i++) { const b = (i / 8) * A.TAU; c.beginPath(); c.moveTo(px + Math.cos(b) * 5.6, py + Math.sin(b) * 5.6); c.lineTo(px + Math.cos(b) * 7.4, py + Math.sin(b) * 7.4); c.stroke(); }
    }
    c.fillStyle = '#ece4d0'; c.beginPath(); c.arc(cx, cy, 1.6, 0, A.TAU); c.fill();
  };

  UI.updateBuffs = () => {
    const st = G.state, list = [];
    for (const b of st.buffs) {
      const p = A.POTION[b.id];
      list.push({ key: 'p' + b.id, img: A.Icons.url('potion', b.id, 44), frac: b.left / b.dur, label: A.fmtTime(b.left), tip: p.n + ' · ' + p.d, col: p.liq[0] });
    }
    if (st.blessLeft > 0) list.push({ key: 'bless', svg: svg('bless'), frac: st.blessLeft / 300, label: A.fmtTime(st.blessLeft), tip: 'Oren\'s Blessing · +25% luck', col: '#9fc0ff' });
    if (st.riftNext > 1) list.push({ key: 'rift', svg: A.Rifts.ICON, frac: 1, label: 'NEXT ×' + st.riftNext, tip: 'Rift gold · next roll ×' + st.riftNext, col: '#ffd35a' });
    if (st.nextMult > 1) list.push({ key: 'next', img: A.Icons.url('potion', 'oracle', 44), frac: 1, label: 'NEXT ×' + st.nextMult, tip: 'Oracle\'s Tear · next roll ×' + st.nextMult, col: '#d6b8ff' });
    const sig = list.map((b) => b.key).join(',');
    const box = els['h-buffs'];
    if (box.dataset.sig !== sig) {
      box.dataset.sig = sig;
      box.innerHTML = list.map((b) => '<div class="buff" data-k="' + b.key + '" title="' + esc(b.tip) + '" style="--bc:' + b.col + '"><div class="buff-ic">' + (b.img ? '<img src="' + b.img + '" alt="">' : b.svg) + '<i class="buff-clock"></i></div><span></span></div>').join('');
    }
    list.forEach((b, i) => {
      const e = box.children[i];
      if (!e) return;
      e.querySelector('.buff-clock').style.setProperty('--f', (1 - b.frac).toFixed(3));
      const sp = e.querySelector('span');
      if (sp.textContent !== b.label) sp.textContent = b.label;
    });
  };

  UI.luckTip = (on) => {
    let tip = $('#luck-tip');
    if (!on) { if (tip) tip.remove(); return; }
    if (!tip) { tip = h('div', 'tip plate', ''); tip.id = 'luck-tip'; els.hud.appendChild(tip); }
    const L = G.luck();
    tip.innerHTML = '<div class="tip-h">LUCK BREAKDOWN</div>' + L.parts.map((p) => '<div class="tip-row"><span>' + esc(p[0]) + '</span><b>' + esc(p[1]) + '</b></div>').join('') + '<div class="tip-row total"><span>Total</span><b>×' + L.total.toFixed(2) + '</b></div>';
    const r = els['h-luckbox'].getBoundingClientRect();
    tip.style.left = (r.right + 10) + 'px'; tip.style.top = r.top + 'px';
  };

  // ---------------- prompt ----------------
  UI.updatePrompt = () => {
    const n = G.near;
    const p = els.prompt;
    // the round touch button says what it will do
    const tb = els['b-talk'], lbl = A.Fishing.s === 'reel' ? 'PULL' : A.Fishing.s === 'bite' ? 'HOOK' : A.Fishing.busy() ? 'STOP' : n ? n.act || 'TALK' : 'TALK';
    if (tb && tb._l !== lbl) { tb._l = lbl; tb.textContent = lbl; }
    if (tb) { tb.classList.toggle('idle', !n && !A.Fishing.busy()); tb.classList.toggle('hot', A.Fishing.hot()); }
    if (!n || G.talking || UI.panelId || A.Cutscene.active()) { p.classList.remove('show'); return; }
    const [sx, sy] = R.toScreen(n.x, n.y, n.z + 6.6);
    if (p.dataset.id !== n.d.id) {
      p.dataset.id = n.d.id;
      p.innerHTML = '<kbd>E</kbd><div><b>' + esc(n.d.name) + '</b><span>' + esc(n.d.role) + '</span></div>';
      p.style.setProperty('--nc', n.d.col);
    }
    p.style.transform = 'translate(' + Math.round(sx) + 'px,' + Math.round(sy) + 'px) translate(-50%,-100%)';
    p.classList.add('show');
  };

  // ---------------- toasts ----------------
  UI.toast = (html, opt = {}) => {
    const t = h('div', 'toast', (opt.icon ? '<span class="toast-ic">' + opt.icon + '</span>' : '') + '<div class="toast-body">' + html + '</div>');
    if (opt.col) t.style.setProperty('--tc', opt.col);
    if (opt.big) t.classList.add('big');
    els.toasts.prepend(t);
    while (els.toasts.children.length > 6) els.toasts.lastChild.remove();
    setTimeout(() => t.classList.add('out'), opt.time || 3200);
    setTimeout(() => t.remove(), (opt.time || 3200) + 500);
    return t;
  };
  UI.untoast = (t) => { if (t && t.isConnected) { t.classList.add('out'); setTimeout(() => t.remove(), 500); } };

  // ---------------- reel ----------------
  // shows cycling aura names while the Spire decides
  let reel = null;
  UI.reelStart = (result, dur, quick) => {
    const el = els.reel;
    el.className = 'reel show';
    el.style.setProperty('--rc', '#ece4d0');
    reel = { result, dur, t: 0, next: 0, idx: 0, quick, done: false };
    el.innerHTML = '<div class="reel-frame"><i class="reel-tick l"></i><i class="reel-tick r"></i><div class="reel-name"></div><div class="reel-sub"></div></div>';
  };
  const teaser = () => {
    // weighted towards common, but sometimes teases a rare name
    const r = Math.random();
    let pool;
    if (r < 0.62) pool = A.AURAS.filter((a) => a.tier <= 1 && !a.b);
    else if (r < 0.9) pool = A.AURAS.filter((a) => a.tier >= 2 && a.tier <= 3);
    else pool = A.AURAS.filter((a) => a.tier >= 4);
    return A.pick(pool.filter((a) => !a.s || A.inSeason(a.s)));
  };
  UI.reelUpdate = (dt) => {
    if (!reel || reel.done) return;
    reel.t += dt;
    const el = els.reel, name = $('.reel-name', el), sub = $('.reel-sub', el);
    const k = A.clamp(reel.t / reel.dur, 0, 1);
    if (reel.t >= reel.next && k < 1) {
      const a = teaser();
      const ease = A.ease.inCubic(k);
      reel.next = reel.t + 0.04 + ease * 0.22;
      name.textContent = a.n;
      name.style.color = a.tcol;
      sub.textContent = '1 in ' + A.fmt(a.r);
      name.classList.remove('tick'); void name.offsetWidth; name.classList.add('tick');
      sfx('tick', reel.idx++ % 6);
    }
  };
  UI.reelFinish = (aura, big) => {
    if (!reel) return;
    reel.done = true;
    const el = els.reel, name = $('.reel-name', el), sub = $('.reel-sub', el);
    if (big) { el.classList.remove('show'); return; }
    name.textContent = aura.n;
    name.style.color = aura.tcol;
    sub.innerHTML = '<span style="color:' + aura.tcol + '">' + A.TIERS[aura.tier].name.toUpperCase() + (aura.of ? ' MUTATION' : '') + '</span> · 1 in ' + A.fmt(aura.r);
    el.style.setProperty('--rc', aura.tcol);
    el.classList.add('land');
    if (aura.tier >= 1) el.classList.add('glow');
    clearTimeout(UI._reelHide);
    UI._reelHide = setTimeout(() => { if (reel && reel.done) el.classList.remove('show'); }, aura.tier >= 1 ? 1700 : 1100);
  };

  // ---------------- minimap ----------------
  let mmBase = null, mmJob = null, mmWait = 24; // the opening frames are the busiest, so it lets those pass first
  // The whole world is about 75,000 shapes. Asked for in one go as the game opens, that is more than some
  // graphics cards can take, so it's painted a slice a frame, on a canvas kept in ordinary memory.
  UI.buildMinimap = () => {
    const W = A.World, S = 180, sc = S / (W.BOUND * 2 + 8), q = S * 2, B = A.Biomes, all = { x0: -1e9, x1: 1e9, y0: -1e9, y1: 1e9 }, day = { cosmic: 0, groundAlpha: 1 };
    const cv = document.createElement('canvas');
    cv.width = cv.height = q; cv._sc = sc; cv._S = S;
    const c = cv.getContext('2d', { willReadFrequently: true });
    // painted from the map itself, in daylight colours whatever the weather is now
    W.setPalette(B.defs.day.pal, 0, -1);
    const tab = Object.assign({}, W.tab), stab = Object.assign({}, W.stab);
    c.fillStyle = A.rgb(A.mul(W.pal.ground, 0.92)); c.fillRect(0, 0, q, q);
    B.repaint();
    c.setTransform(sc * 2, 0, 0, (sc * 2) / R.S, q / 2, q / 2);
    c.lineWidth = 0.12; c.lineJoin = 'round';
    const solid = W.floorStatics.concat(W.statics), nd = W.decals.length;
    let i = 0;
    if (!mmBase) mmBase = cv;
    mmJob = () => {
      const t0 = W.tab, s0 = W.stab, n0 = W.snowTab;
      W.tab = tab; W.stab = stab; W.snowTab = null;
      for (let n = 0; n < 2500 && i < nd + solid.length;) {
        if (i < nd) { const k = Math.min(nd, i + 2500 - n); W.drawGroundFlat(c, all, day, W.decals.slice(i, k)); n += k - i; i = k; }
        else { const o = solid[i++ - nd]; W.drawStatic(c, o, 1); n += o.faces.length * 2; }
      }
      W.tab = t0; W.stab = s0; W.snowTab = n0;
      if (i < nd + solid.length) return;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = 'rgba(10,14,30,0.1)'; c.fillRect(0, 0, q, q);
      mmBase = cv; mmJob = null;
    };
  };
  A.onWipe(() => { if (mmBase) UI.buildMinimap(); });
  UI.drawMinimap = (t) => {
    const cv = els.minimap, W = A.World;
    if (!mmBase) return;
    const S = mmBase._S, sc = mmBase._sc, d = 2;
    if (cv.width !== S * d) { cv.width = cv.height = S * d; }
    const c = cv.getContext('2d');
    c.setTransform(d, 0, 0, d, 0, 0);
    c.drawImage(mmBase, 0, 0, S, S);
    const tx = (x) => (x + W.BOUND + 4) * sc;
    // biome tint
    const B = A.Biomes, dark = B.darkness();
    if (dark > 0.02) { c.fillStyle = A.rgb(B.darkColor(), dark * 0.7); c.fillRect(0, 0, S, S); }
    const bd = B.defs[B.active()];
    if (B.st.weather) { c.fillStyle = A.rgb(bd.col, 0.12); c.fillRect(0, 0, S, S); }
    // pickups
    for (const p of G.pickups) {
      c.fillStyle = A.MAT[p.id].c;
      c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5 + p.x);
      c.fillRect(tx(p.x) - 1.5, tx(p.y) - 1.5, 3, 3);
    }
    c.globalAlpha = 1;
    // npcs
    for (const n of A.NPC.list) {
      c.fillStyle = n.d.col; c.strokeStyle = '#0d0f16'; c.lineWidth = 1.2;
      c.beginPath(); c.arc(tx(n.x), tx(n.y), 3.2, 0, A.TAU); c.fill(); c.stroke();
    }
    // where a new player's next step is
    const st = A.Steps && A.Steps.at();
    if (st) { c.strokeStyle = '#ffe08a'; c.lineWidth = 1.8; c.beginPath(); c.arc(tx(st.x), tx(st.y), 6.5 + Math.sin(t * 4) * 1.5, 0, A.TAU); c.stroke(); }
    // an open rift, blinking
    const ro = A.Rifts.open;
    if (ro) {
      const x = tx(ro.x), y = tx(ro.y), q = 5 + Math.sin(t * 6) * 1.2;
      c.fillStyle = '#c9a2ff'; c.strokeStyle = '#150c30'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y - q * 1.3); c.lineTo(x + q, y); c.lineTo(x, y + q * 1.3); c.lineTo(x - q, y); c.closePath(); c.fill(); c.stroke();
    }
    // player arrow
    const p = G.player;
    c.save();
    c.translate(tx(p.x), tx(p.y)); c.rotate(p.yaw);
    c.fillStyle = '#ffffff'; c.strokeStyle = '#0d0f16'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(6, 0); c.lineTo(-4, 4); c.lineTo(-2, 0); c.lineTo(-4, -4); c.closePath(); c.stroke(); c.fill();
    c.restore();
    // view rect
    const v = R.view();
    c.strokeStyle = 'rgba(236,228,208,0.35)'; c.lineWidth = 1;
    c.strokeRect(tx(v.x0), tx(v.y0 / R.S), (v.x1 - v.x0) * sc, (v.y1 - v.y0) / R.S * sc);
    const near = A.NPC.list.reduce((best, n) => { const dd = Math.hypot(n.x - p.x, n.y - p.y); return dd < best[1] ? [n, dd] : best; }, [null, 1e9]);
    const at = W.places.find((q) => Math.abs(p.x - q[1]) < q[3] && Math.abs(p.y - q[2]) < q[4]);
    const lbl = near[0] && near[1] < 14 ? near[0].d.place : at ? at[0] : 'The Wilds';
    if (els['mm-label'].textContent !== lbl) els['mm-label'].textContent = lbl;
  };

  // ---------------- dialogue ----------------
  UI.dlg = null;
  UI.openDialog = (npc) => {
    const d = npc.d;
    const el = els.dialog;
    el.innerHTML =
      '<div class="dlg-portrait" style="--nc:' + d.col + '"><canvas class="dlg-cv"></canvas><div class="dlg-role">' + esc(d.role) + '</div></div>' +
      '<div class="dlg-main"><div class="dlg-name" style="--nc:' + d.col + '">' + esc(d.name) + '</div><div class="dlg-text"></div><div class="dlg-choices"></div><div class="dlg-more">▾</div></div>' +
      '<button class="dlg-x" title="Close (Esc)">' + svg('close') + '</button>';
    el.classList.add('show');
    els.hud.classList.add('talking');
    $('.dlg-x', el).addEventListener('click', () => G.endTalk());
    el.style.setProperty('--nc', d.col);
    const pv = new Preview($('.dlg-cv', el), { zoom: 0.16, camY: -5.6, acc: d.acc });
    pv.inst = null;
    UI.dlg = { npc, node: 'start', text: '', shown: 0, pv, blipT: 0, choicesShown: false };
    sfx('open');
    UI.dialogNode('start');
  };
  UI.dialogNode = (id, overrideText) => {
    const dl = UI.dlg;
    if (!dl) return;
    const d = dl.npc.d;
    const node = typeof id === 'object' ? id : d.tree[id];
    dl.nodeObj = node;
    let text = overrideText || (id === 'start' ? d.greet() : typeof node.text === 'function' ? node.text() : node.text);
    dl.text = text || '';
    dl.shown = 0;
    dl.choicesShown = false;
    const el = els.dialog;
    $('.dlg-text', el).textContent = '';
    $('.dlg-choices', el).innerHTML = '';
    $('.dlg-more', el).classList.remove('show');
    dl.npc.bounce = 1;
  };
  UI.updateDialog = (dt) => {
    const dl = UI.dlg, el = els.dialog;
    // portrait
    const n = dl.npc;
    dl.pv.t = n.t;
    drawPortrait(dl, dt);
    if (dl.shown < dl.text.length) {
      const before = Math.floor(dl.shown);
      dl.shown = Math.min(dl.text.length, dl.shown + dt * 58);
      const now = Math.floor(dl.shown);
      if (now !== before) {
        $('.dlg-text', el).textContent = dl.text.slice(0, now);
        dl.blipT -= now - before;
        if (dl.blipT <= 0) { dl.blipT = 3; const base = { mirela: 760, bram: 300, pip: 900, oren: 480, lyra: 640 }[n.d.id] || 600; sfx('blip', base + Math.random() * 80); }
      }
    } else if (!dl.choicesShown) {
      dl.choicesShown = true;
      UI.showChoices();
    }
  };
  function drawPortrait(dl, dt) {
    const cv = dl.pv.cv;
    if (!cv.isConnected) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    const w = cv.clientWidth, hh = cv.clientHeight;
    if (!w) return;
    if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(hh * d); }
    const c = dl.pv.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    const npc = dl.npc;
    const col = A.hex(npc.d.col);
    const g = c.createRadialGradient(cv.width * 0.5, cv.height * 0.3, 0, cv.width * 0.5, cv.height * 0.4, cv.height * 0.9);
    g.addColorStop(0, A.rgb(A.mix(col, [20, 22, 32], 0.55))); g.addColorStop(1, '#0b0c12');
    c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
    // light rays behind
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.translate(cv.width / 2, cv.height * 0.32);
    for (let i = 0; i < 9; i++) {
      c.rotate(A.TAU / 9);
      c.fillStyle = A.rgb(col, 0.05);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(cv.width, -14 * d); c.lineTo(cv.width, 14 * d); c.closePath(); c.fill();
    }
    c.restore();
    const zoom = 0.19 * hh;
    const cam = { x: 0, y: -3.8, zoom, sx: 0, sy: 0 };
    withView(cam, w, hh, d, () => {
      R.worldTransform(c, cam, w, hh, d);
      const list = [];
      const talking = dl.shown < dl.text.length;
      const pose = npc.d.pose ? npc.d.pose(npc.t) : {};
      const tp = talking ? { armR: 0.5 + Math.sin(npc.t * 5) * 0.3, armRside: -0.25 } : {};
      A.Char.emit(list, { x: 0, y: 0, z: 0, yaw: Math.PI / 2 + Math.sin(npc.t * 0.5) * 0.12, t: npc.t, acc: npc.d.acc, pose: Object.assign({}, pose, tp), headYaw: talking ? Math.sin(npc.t * 3) * 0.12 : 0, headPitch: talking ? Math.sin(npc.t * 7) * 0.05 : 0 });
      R.drawList(c, list, 1 / zoom);
    });
    // vignette
    const vg = c.createLinearGradient(0, cv.height * 0.7, 0, cv.height);
    vg.addColorStop(0, 'rgba(11,12,18,0)'); vg.addColorStop(1, 'rgba(11,12,18,0.95)');
    c.fillStyle = vg; c.fillRect(0, 0, cv.width, cv.height);
  }
  UI.showChoices = () => {
    const dl = UI.dlg, el = els.dialog;
    const node = dl.nodeObj;
    const box = $('.dlg-choices', el);
    const ch = node.choices || [{ t: 'Back', go: 'start' }];
    box.innerHTML = '';
    ch.forEach((c, i) => {
      const b = h('button', 'dlg-ch', '<kbd>' + (i + 1) + '</kbd><span>' + esc(c.t) + '</span>' + (c.panel ? '<em>' + svg(c.panel === 'brew' || c.panel === 'forge' || c.panel === 'shop' ? 'bag' : c.panel === 'index' ? 'index' : c.panel === 'quests' ? 'quests' : 'fate') + '</em>' : ''));
      b.style.animationDelay = i * 0.05 + 's';
      b.addEventListener('click', () => UI.choose(i));
      b.addEventListener('mouseenter', () => sfx('hover'));
      box.appendChild(b);
    });
  };
  UI.choose = (i) => {
    const dl = UI.dlg;
    if (!dl) return;
    if (dl.shown < dl.text.length) { dl.shown = dl.text.length; $('.dlg-text', els.dialog).textContent = dl.text; return; }
    const ch = (dl.nodeObj.choices || [{ t: 'Back', go: 'start' }])[i];
    if (!ch) return;
    sfx('ui');
    if (ch.close) { G.endTalk(); return; }
    if (ch.panel) { const npc = dl.npc; G.endTalk(true); UI.openPanel(ch.panel, { npc }); return; }
    if (ch.act) {
      const txt = ch.act(G);
      UI.dialogNode({ choices: [{ t: 'Thank you', go: 'start' }, { t: 'Goodbye', close: true }] }, txt);
      return;
    }
    if (ch.go) UI.dialogNode(ch.go);
  };
  UI.dialogAdvance = () => {
    const dl = UI.dlg;
    if (!dl) return;
    if (dl.shown < dl.text.length) { dl.shown = dl.text.length; $('.dlg-text', els.dialog).textContent = dl.text; }
  };
  UI.closeDialog = () => {
    els.dialog.classList.remove('show');
    els.hud.classList.remove('talking');
    UI.dlg = null;
  };

  // ---------------- panels ----------------
  UI.panelId = null;
  UI.togglePanel = (id) => { if (UI.panelId === id) UI.closePanel(); else UI.openPanel(id); };
  UI.openPanel = (id, opt = {}) => {
    if (A.Cutscene.active() || A.Rifts.inside) return;
    if (G.talking) G.endTalk(true);
    UI.panelId = id;
    UI.panelOpt = opt;
    UI.panelUpdate = null;
    const wrap = els['panel-wrap'], p = els.panel;
    wrap.classList.add('show');
    p.className = 'panel plate p-' + id;
    $$('#rail button').forEach((b) => b.classList.toggle('on', b.dataset.panel === id));
    const P = PANELS[id];
    const npc = opt.npc;
    p.innerHTML =
      '<header class="p-head"' + (npc ? ' style="--nc:' + npc.d.col + '"' : '') + '><div class="p-title"><small>' + esc(P.kicker(npc)) + '</small><h2>' + esc(P.title) + '</h2></div><div class="p-orn"></div><div class="p-extra"></div><button class="p-x" title="Close (Esc)">' + svg('close') + '</button></header><div class="p-body"></div>';
    $('.p-x', p).addEventListener('click', () => { sfx('close'); UI.closePanel(); });
    P.render($('.p-body', p), opt);
    sfx('open');
  };
  UI.rerender = () => { if (UI.panelId) { const body = $('.p-body', els.panel); const sc = body.querySelector('.scroll'); const top = sc ? sc.scrollTop : 0; PANELS[UI.panelId].render(body, UI.panelOpt, true); const sc2 = body.querySelector('.scroll'); if (sc2) sc2.scrollTop = top; } };
  UI.replayBar = (i, n, a) => {
    let el = document.getElementById('replay-bar');
    if (!el) {
      el = document.createElement('div');
      el.id = 'replay-bar';
      document.body.appendChild(el);
    }
    if (i == null) { el.classList.remove('show'); return; }
    el.style.setProperty('--tc', a.tcol);
    el.innerHTML = '<span class="rb-k">Replay</span><b>' + i + ' <i>/</i> ' + n + '</b>' +
      '<span class="rb-h">' + (document.body.classList.contains('touch') ? 'Tap to skip' : '<kbd>Space</kbd> skip') + '</span>' +
      '<button class="rb-stop" title="Stop replay (Esc)">' + svg('stop') + 'Stop</button>';
    el.querySelector('.rb-stop').addEventListener('click', () => { sfx('close'); G.stopReplay(); });
    el.classList.add('show');
  };
  UI.closePanel = () => {
    if (!UI.panelId) return;
    UI.panelId = null;
    UI.panelUpdate = null;
    els['panel-wrap'].classList.remove('show');
    $$('#rail button').forEach((b) => b.classList.remove('on'));
  };

  const costHtml = (recipe) => {
    const st = G.state;
    const parts = [];
    if (recipe.auras) for (const id in recipe.auras) {
      const a = A.AURA[id], have = st.auras[id] || 0, need = recipe.auras[id];
      const known = st.found[id];
      parts.push('<div class="cost' + (have >= need ? ' ok' : '') + '"><span class="cost-sw" style="background:' + (known ? auraSwatch(a) : '#2a2e3a') + '"></span><span class="cost-n" style="color:' + a.tcol + '">' + (known ? esc(a.n) : '???') + '</span><b>' + have + '/' + need + '</b></div>');
    }
    if (recipe.gloves) for (const id in recipe.gloves) {
      const g = A.GLOVE[id], have = st.gloves[id] ? 1 : 0;
      parts.push('<div class="cost' + (have ? ' ok' : '') + '"><img src="' + A.Icons.url('glove', id, 28) + '" alt=""><span class="cost-n">' + esc(g.n) + '</span><b>' + have + '/1</b></div>');
    }
    if (recipe.mats) for (const id in recipe.mats) {
      const m = A.MAT[id], have = st.mats[id] || 0, need = recipe.mats[id];
      parts.push('<div class="cost' + (have >= need ? ' ok' : '') + '"><img src="' + A.Icons.url('mat', id, 28) + '" alt=""><span class="cost-n">' + esc(m.n) + '</span><b>' + have + '/' + need + '</b></div>');
    }
    if (recipe.coins) parts.push('<div class="cost' + (st.coins >= recipe.coins ? ' ok' : '') + '"><span class="cost-coin">' + svg('coin') + '</span><span class="cost-n">Coins</span><b>' + A.fmt(recipe.coins) + '</b></div>');
    return parts.join('');
  };

  const tierTabs = (cur, counts) => {
    let s = '<div class="tabs tier-tabs"><button data-tier="-1" class="' + (cur === -1 ? 'on' : '') + '">All</button>';
    A.TIERS.forEach((t, i) => { if (!counts || counts[i]) s += '<button data-tier="' + i + '" class="' + (cur === i ? 'on' : '') + '" style="--tc:' + t.col + '">' + t.name + '</button>'; });
    return s + '</div>';
  };

  // the way from an aura to its mutations, and back
  const mutLink = (x, what) => {
    const f = G.state.found[x.id];
    return '<button class="mut' + (f ? '' : ' unk') + '" data-mut="' + x.id + '" style="--tc:' + x.tcol + '"><i style="background:' + (f ? auraSwatch(x) : 'repeating-linear-gradient(45deg,#1b1f2b 0 4px,#232837 4px 8px)') + '"></i><small>' + what + '</small><b>' + (f ? esc(x.n) : '???') + '</b><span>1 in ' + A.fmtShort(x.r) + '</span></button>';
  };
  const auraDetail = (a, owned, opts = {}) => {
    const st = G.state;
    const found = st.found[a.id];
    const count = st.auras[a.id] || 0;
    const tier = A.TIERS[a.tier];
    let html = '<div class="inf-tier" style="color:' + tier.col + '">' + tier.name.toUpperCase() + (a.b ? ' · <span class="inf-native">' + biomeSvg(a.b) + esc(A.Biomes.defs[a.b].name) + ' only</span>' : '') + (a.s ? ' · ' + esc(A.SEASONS[a.s].name) + ' only' : '') + '</div>' +
      '<h3 class="inf-name" style="--tc:' + tier.col + '">' + (found ? esc(a.n) : '???') + '</h3>' +
      '<div class="inf-odds">1 in <b>' + A.fmt(a.r) + '</b></div>' + (owned ? '' : (a.up ? '<div class="inf-up">' + biomeSvg(a.up[0]) + a.up[1] + '× likelier in ' + esc(A.Biomes.defs[a.up[0]].name) + (!a.s ? '' : A.inSeason(a.s) ? ' · until ' + esc(A.SEASONS[a.s].till) : ' · back ' + esc(A.SEASONS[a.s].back)) + '</div>' : '') + (a.of ? mutLink(A.AURA[a.of], 'Mutation of') : '') + (a.mut || []).map((id) => mutLink(A.AURA[id], 'Mutation')).join('')) +
      '<p class="inf-desc">' + (found ? esc(a.d) : 'Not yet discovered. The Spire has not shown you this one.') + '</p>';
    if (found) html += '<div class="inf-meta"><div><span>Owned</span><b>' + count + '</b></div><div><span>Release value</span><b>' + A.fmt(A.releaseFor(a.r)) + '</b></div></div>';
    if (owned && found && count > 0) {
      const eq = st.equipped === a.id;
      html += '<div class="inf-actions"><button class="btn primary" data-act="equip" ' + (eq ? 'disabled' : '') + '>' + (eq ? 'Equipped' : 'Equip') + '</button>' +
        '<button class="btn" data-act="release" ' + (count <= (eq ? 1 : 0) ? 'disabled' : '') + '>Release 1</button>' +
        (count > 1 ? '<button class="btn ghost" data-act="releaseDup">Release extras</button>' : '') + '</div>';
    }
    return html;
  };

  // Downloads the page, its scripts and its styles again, past the browser's stored copies, then reloads.
  // The new page is read first, so files an update added or took away are followed. The save isn't touched.
  const refreshFiles = (btn, msg) => {
    if (btn.disabled) return;
    btn.disabled = true; msg.classList.remove('bad'); msg.textContent = 'Downloading…'; G.save();
    const get = (u) => fetch(u, { cache: 'reload' }).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r; });
    get(location.pathname).then((r) => r.text()).then((html) => {
      const page = new DOMParser().parseFromString(html, 'text/html');
      const files = $$('script[src], link[rel="stylesheet"]', page).map((e) => new URL(e.getAttribute('src') || e.getAttribute('href'), location.href)).filter((u) => u.origin === location.origin);
      return Promise.all(files.map((u) => get(u.href)));
    }).then(() => location.reload(), () => {
      btn.disabled = false; msg.classList.add('bad'); msg.textContent = 'Couldn\'t download the files. Check your connection and try again.';
    });
  };

  let storageSel = null, storageTier = -1, indexSel = null, indexTier = -1, bagTab = 'gloves', brewSel = null, forgeSel = null, shopPv = null;
  const PANELS = {
    storage: {
      title: 'Aura Storage', kicker: () => 'Your collection',
      render(body) {
        const st = G.state;
        const owned = A.AURAS_SORTED.filter((a) => (st.auras[a.id] || 0) > 0);
        const counts = {};
        owned.forEach((a) => (counts[a.tier] = (counts[a.tier] || 0) + 1));
        if (!storageSel || !st.auras[storageSel]) storageSel = st.auras[st.equipped] || !owned.length ? st.equipped : owned[0].id;
        const list = owned.filter((a) => storageTier < 0 || a.tier === storageTier);
        body.innerHTML = '<div class="split"><div class="col-list">' + tierTabs(storageTier, counts) +
          '<div class="scroll grid aura-grid">' + list.map((a) => '<button class="acard' + (a.id === storageSel ? ' sel' : '') + (a.id === st.equipped ? ' eq' : '') + '" data-id="' + a.id + '" style="--tc:' + a.tcol + '"><span class="acard-sw" style="background:' + auraSwatch(a) + '"></span><span class="acard-n">' + esc(a.n) + '</span><span class="acard-r">1 in ' + A.fmtShort(a.r) + '</span>' + (st.auras[a.id] > 1 ? '<span class="acard-c">×' + st.auras[a.id] + '</span>' : '') + (a.id === st.equipped ? '<span class="acard-eq">EQ</span>' : '') + '</button>').join('') + (list.length ? '' : '<div class="empty">Nothing in this tier yet.</div>') + '</div>' +
          '<div class="list-foot">' + owned.length + ' kinds · ' + Object.values(st.auras).reduce((s, v) => s + v, 0) + ' auras stored</div></div>' +
          '<div class="col-detail"><canvas class="preview"></canvas><div class="aura-info"></div></div></div>';
        const pv = new Preview($('.preview', body), { glove: () => G.glove, plate: true });
        const showDetail = () => {
          const a = A.AURA[storageSel];
          $('.aura-info', body).innerHTML = auraDetail(a, true);
          $$('.aura-info [data-act]', body).forEach((b) => b.addEventListener('click', () => {
            const act = b.dataset.act;
            if (act === 'equip') { G.equipAura(a.id); sfx('equip'); }
            if (act === 'release') G.releaseAura(a.id, 1);
            if (act === 'releaseDup') G.releaseAura(a.id, st.auras[a.id] - 1);
            UI.rerender();
          }));
          try { pv.set(storageSel); } catch (e) { pv.inst = null; } // last, so a broken picture can never cost you the buttons
        };
        showDetail();
        $$('.acard', body).forEach((b) => b.addEventListener('click', () => {
          storageSel = b.dataset.id; sfx('ui');
          $$('.acard', body).forEach((x) => x.classList.toggle('sel', x === b));
          showDetail();
        }));
        $$('.tier-tabs button', body).forEach((b) => b.addEventListener('click', () => { storageTier = +b.dataset.tier; sfx('ui'); UI.rerender(); }));
        UI.panelUpdate = (dt) => pv.draw(dt);
      },
    },
    index: {
      title: 'Aura Index', kicker: () => 'Lyra\'s archive',
      render(body, opt = {}) {
        const st = G.state;
        if (opt.sel && A.AURA[opt.sel]) { indexSel = opt.sel; indexTier = -1; delete opt.sel; }
        const found = Object.keys(st.found).length;
        const all = A.aurasNow(st.found).sort((a, b) => a.r - b.r);
        if (!indexSel) indexSel = st.equipped;
        const list = all.filter((a) => indexTier < 0 || a.tier === indexTier);
        const counts = {};
        all.forEach((a) => (counts[a.tier] = (counts[a.tier] || 0) + 1));
        body.innerHTML = '<div class="split"><div class="col-list">' + tierTabs(indexTier, counts) +
          '<div class="scroll grid index-grid">' + list.map((a) => {
            const f = st.found[a.id];
            return '<button class="icard' + (f ? '' : ' unk') + (a.id === indexSel ? ' sel' : '') + '" data-id="' + a.id + '" style="--tc:' + a.tcol + '">' +
              '<span class="icard-sw" style="background:' + (f ? auraSwatch(a) : 'repeating-linear-gradient(45deg,#1b1f2b 0 4px,#232837 4px 8px)') + '">' + (f ? '' : '?') + '</span>' +
              '<span class="icard-n">' + (f ? esc(a.n) : '???') + '</span><span class="icard-r">1 in ' + A.fmtShort(a.r) + '</span>' +
              (a.b ? '<span class="icard-b" title="' + esc(A.Biomes.defs[a.b].name) + ' only">' + biomeSvg(a.b) + '</span>' : '') + (a.s ? '<span class="icard-b" title="' + esc(A.SEASONS[a.s].name) + ' only">' + SEASON_SVG[a.s] + '</span>' : '') + '</button>';
          }).join('') + '</div>' +
          '<div class="list-foot"><div class="prog"><i style="width:' + (found / all.length * 100).toFixed(1) + '%"></i></div>' + found + ' / ' + all.length + ' discovered</div></div>' +
          '<div class="col-detail"><canvas class="preview"></canvas><div class="aura-info"></div></div></div>';
        const pv = new Preview($('.preview', body), { glove: () => G.glove, plate: true });
        const show = () => {
          const a = A.AURA[indexSel];
          pv.set(st.found[a.id] ? a.id : null);
          let html = auraDetail(a, false);
          if (st.found[a.id]) {
            const rest = all.slice(all.indexOf(a)).filter((x) => x.tier >= 2 && st.found[x.id]).map((x) => x.id);
            html += '<div class="inf-actions replay-acts">' +
              (a.tier >= 2 ? '<button class="btn primary" data-rp="one">' + svg('play') + 'Watch cutscene</button>' : '') +
              (rest.length > (a.tier >= 2 ? 1 : 0) ? '<button class="btn" data-rp="all">' + svg('play') + 'Watch all from here <em>' + rest.length + '</em></button>' : '') + '</div>' +
              (a.tier < 2 ? '<p class="inf-note">' + esc(A.TIERS[a.tier].name) + ' auras appear without a cutscene.</p>' : '');
            const ad = $('.aura-info', body);
            ad.innerHTML = html;
            $$('[data-rp]', ad).forEach((b) => b.addEventListener('click', () => { sfx('ui'); G.replay(b.dataset.rp === 'one' ? [a.id] : rest); }));
          } else $('.aura-info', body).innerHTML = html;
          $$('[data-mut]', body).forEach((b) => b.addEventListener('click', () => { sfx('ui'); UI.openPanel('index', { sel: b.dataset.mut }); }));
        };
        show();
        $$('.icard', body).forEach((b) => b.addEventListener('click', () => {
          indexSel = b.dataset.id; sfx('ui');
          $$('.icard', body).forEach((x) => x.classList.toggle('sel', x === b));
          show();
        }));
        $$('.tier-tabs button', body).forEach((b) => b.addEventListener('click', () => { indexTier = +b.dataset.tier; sfx('ui'); UI.rerender(); }));
        UI.panelUpdate = (dt) => pv.draw(dt);
      },
    },
    bag: {
      title: 'Satchel', kicker: () => 'Gloves, potions & materials',
      render(body) {
        const st = G.state;
        const tabs = '<div class="tabs"><button data-tab="gloves" class="' + (bagTab === 'gloves' ? 'on' : '') + '">Gloves</button><button data-tab="potions" class="' + (bagTab === 'potions' ? 'on' : '') + '">Potions</button><button data-tab="mats" class="' + (bagTab === 'mats' ? 'on' : '') + '">Materials</button><button data-tab="fish" class="' + (bagTab === 'fish' ? 'on' : '') + '">Fish</button></div>';
        let inner = '';
        if (bagTab === 'gloves') {
          const own = A.GLOVES.filter((g) => st.gloves[g.id]);
          inner = '<div class="scroll rows">' + own.map((g) => {
            const eq = st.glove === g.id;
            return '<div class="row' + (eq ? ' eq' : '') + '" style="--tc:' + A.GLOVE_TIER_COL[g.tier] + '"><div class="row-ic" data-live="glove:' + g.id + '"></div><div class="row-main"><b>' + esc(g.n) + '</b><span>' + esc(g.d) + '</span><div class="chips">' + gloveChips(g) + '</div></div><button class="btn ' + (eq ? '' : 'primary') + '" data-equip="' + g.id + '" ' + (eq ? 'disabled' : '') + '>' + (eq ? 'Worn' : 'Wear') + '</button></div>';
          }).join('') + '<div class="hint">Bram the Glovesmith can forge more.</div></div>';
        } else if (bagTab === 'potions') {
          const own = A.POTIONS.filter((p) => st.pots[p.id] > 0);
          inner = '<div class="scroll rows">' + (own.length ? own.map((p) => '<div class="row" style="--tc:' + A.POTION_TIER_COL[p.tier] + '"><div class="row-ic" data-live="potion:' + p.id + '"></div><div class="row-main"><b>' + esc(p.n) + ' <em>×' + st.pots[p.id] + '</em></b><span>' + esc(p.d) + '</span></div><button class="btn primary" data-use="' + p.id + '">Drink</button></div>').join('') : '<div class="empty">No potions. Mirela can brew some.</div>') + '</div>';
        } else if (bagTab === 'fish') {
          inner = UI.fishLog();
        } else {
          inner = '<div class="scroll grid mat-grid">' + A.MATS.map((m) => {
            const n = st.mats[m.id] || 0;
            return '<div class="mcard' + (n ? '' : ' none') + '" title="' + esc(m.d) + '" style="--tc:' + m.c + '"><img src="' + A.Icons.url('mat', m.id, 56) + '" alt=""><b>' + esc(m.n) + '</b><span>×' + n + '</span><small>' + matWhere(m) + '</small></div>';
          }).join('') + '</div>';
        }
        body.innerHTML = '<div class="single">' + tabs + inner + '</div>';
        mountLive(body);
        $$('.tabs button', body).forEach((b) => b.addEventListener('click', () => { bagTab = b.dataset.tab; sfx('ui'); UI.rerender(); }));
        $$('[data-equip]', body).forEach((b) => b.addEventListener('click', () => { G.equipGlove(b.dataset.equip); UI.rerender(); }));
        $$('[data-use]', body).forEach((b) => b.addEventListener('click', () => { G.usePotion(b.dataset.use); UI.rerender(); }));
      },
    },
    quests: {
      title: 'Tasks', kicker: () => 'Lyra Quill, Archivist',
      render(body) {
        const st = G.state;
        // for a new player, or when one of these is finished, they come before today's; finished ones on top
        const ready = (q) => G.questReady(q), active = G.activeQuests().sort((a, b) => ready(b) - ready(a));
        const first = (A.Steps && A.Steps.on()) || (active.some(ready) && !A.Daily.anyReady());
        const done = A.QUESTS.filter((q) => st.quests[q.id]);
        const rw = UI.rewardHtml;
        body.innerHTML = '<div class="single"><div class="scroll quest-list">' + UI.dailyHtml(
          (active.length ? active.map((q, i) => {
            const p = Math.min(q.goal, G.questProgress(q)), ready = p >= q.goal;
            return '<div class="quest' + (ready ? ' ready' : '') + '" style="animation-delay:' + i * 0.06 + 's"><div class="q-num">' + String(A.QUESTS.indexOf(q) + 1).padStart(2, '0') + '</div><div class="q-main"><b>' + esc(q.n) + '</b><span>' + esc(q.d) + '</span><div class="q-bar"><i style="width:' + (p / q.goal * 100).toFixed(1) + '%"></i><em>' + (q.kind === 'tier' ? (ready ? 'Done' : 'Not yet') : A.fmt(p) + ' / ' + A.fmt(q.goal)) + '</em></div><div class="q-rw">' + rw(q.reward) + '</div></div><button class="btn ' + (ready ? 'primary' : '') + '" data-claim="' + q.id + '" ' + (ready ? '' : 'disabled') + '>' + (ready ? 'Claim' : 'In progress') + '</button></div>';
          }).join('') : '<div class="empty">Every task is complete. Lyra is speechless, which has never happened before.</div>'),
          (done.length ? '<div class="q-done-h">Completed · ' + done.length + '</div>' + done.map((q) => '<div class="quest done"><div class="q-num">✓</div><div class="q-main"><b>' + esc(q.n) + '</b><span>' + esc(q.d) + '</span></div></div>').join('') : ''), first) +
          '</div></div>';
        UI.dailyBind(body);
        $$('[data-claim]', body).forEach((b) => b.addEventListener('click', () => { G.claimQuest(A.QUESTS.find((q) => q.id === b.dataset.claim)); UI.rerender(); }));
      },
    },
    settings: {
      title: 'Settings', kicker: () => 'Tune the engine',
      render(body) {
        const s = G.state.settings;
        const sl = (k, label) => '<label class="set"><span>' + label + '</span><input type="range" min="0" max="1" step="0.01" value="' + s[k] + '" data-k="' + k + '"><b>' + Math.round(s[k] * 100) + '%</b></label>';
        const tg = (k, label, sub) => '<label class="set tog-row"><span>' + label + (sub ? '<small>' + sub + '</small>' : '') + '</span><button class="switch' + (s[k] ? ' on' : '') + '" data-t="' + k + '"><i></i></button></label>';
        body.innerHTML = '<div class="single"><div class="scroll settings">' +
          '<h4>Sound</h4>' + sl('master', 'Master volume') + sl('sfx', 'Effects') + sl('music', 'Music') +
          '<h4>Rolling</h4>' + tg('autoEquip', 'Auto-equip rarer auras', 'Equip a new roll if it is rarer than what you wear') +
          '<div class="set"><span>Play cutscenes for<small>Lower tiers are skipped automatically</small></span><div class="seg" role="group" aria-label="Play cutscenes for" data-seg="skipBelow">' + [2, 3, 4, 5].map((v) => '<button data-v="' + v + '" class="' + (s.skipBelow === v ? 'on' : '') + '" style="--tc:' + A.TIERS[v].col + '">' + A.TIERS[v].name + '+</button>').join('') + '<button data-v="99" class="' + (s.skipBelow === 99 ? 'on' : '') + '">None</button>' + '</div></div>' +
          '<h4>Display</h4><div class="gfx"><label class="set"><span>Graphics quality<small></small></span><span class="gfx-sl"><input type="range" min="1" max="10" step="1" aria-label="Graphics quality"><i>Smoother</i><i>Prettier</i></span><b></b></label>' +
          '<label class="set tog-row"><span>Automatic<small>Picks the best level this device can run smoothly</small></span><button class="switch" data-gfx="auto"><i></i></button></label></div>' +
          tg('shake', 'Screen shake') + tg('titles', 'Aura titles', 'Show the aura name floating above you') +
          '<h4>Codes</h4><div class="code-row"><input class="redeem" type="text" maxlength="40" spellcheck="false" autocomplete="off" autocapitalize="characters" placeholder="Enter a code" aria-label="Code"><button class="btn" data-a="redeem">Redeem</button></div><div class="save-msg code-msg" role="status"></div>' +
          '<h4>Save</h4><p class="muted">Progress saves to this browser automatically' + (A.Save.ok ? '' : ' <b class="warn">(this browser is blocking storage, so use a save code)</b>') + '. Copy a save code to move it elsewhere.</p>' +
          '<div class="save-row"><button class="btn" data-a="export">Copy save code</button><button class="btn" data-a="import">Load save code</button><button class="btn danger" data-a="reset">Reset progress</button></div>' +
          '<textarea class="code" spellcheck="false" placeholder="Save code appears here, or paste one to load."></textarea><div class="save-msg"></div>' +
          '<h4>Troubleshooting</h4><div class="set tog-row"><span>Refresh game files<small>For missing buttons or an update that looks half loaded. Progress is kept.</small></span><button class="btn" data-a="refresh">Refresh</button></div><div class="save-msg fresh-msg" role="status"></div>' +
          (A.mobile ? '' : '<h4>Controls</h4><div class="keys"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move</span><span><kbd>Space</kbd> roll</span><span><kbd>Q</kbd> auto roll</span><span><kbd>F</kbd> quick roll</span><span><kbd>E</kbd> talk, fish, enter</span><span><kbd>1</kbd>–<kbd>5</kbd> menus</span><span><kbd>Esc</kbd> close / skip</span></div>') +
          '</div></div>';
        // graphics: one slider, 1 to 10; moving it by hand takes over from automatic
        const gx = $('.gfx', body), gr = $('input', gx), ga = $('[data-gfx]', gx);
        UI.gfx = () => {
          if (!gx.isConnected) { UI.gfx = null; return; }
          const auto = G.state.settings.gfx === 'auto', l = G.gfxLevel();
          gr.value = l; gx.classList.toggle('auto', auto); ga.classList.toggle('on', auto);
          $('b', gx).textContent = (auto ? 'Auto ' : '') + l;
          $('small', gx).textContent = ['Fastest', 'Fast', 'Balanced', 'Sharp', 'Best looking'][Math.ceil(l / 2) - 1];
        };
        gr.addEventListener('input', () => G.setGfx(+gr.value));
        ga.addEventListener('click', (e) => { e.preventDefault(); sfx('ui'); G.setGfx(G.state.settings.gfx === 'auto' ? G.gfxLevel() : 'auto'); });
        UI.gfx();
        $$('input[data-k]', body).forEach((r) => r.addEventListener('input', () => { s[r.dataset.k] = +r.value; r.nextElementSibling.textContent = Math.round(r.value * 100) + '%'; G.applySettings(); }));
        $$('[data-t]', body).forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); s[b.dataset.t] = !s[b.dataset.t]; b.classList.toggle('on'); sfx('ui'); G.applySettings(); }));
        $$('[data-seg]', body).forEach((seg) => $$('button', seg).forEach((b) => b.addEventListener('click', () => {
          const v = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v;
          s[seg.dataset.seg] = v; sfx('ui'); $$('button', seg).forEach((x) => x.classList.toggle('on', x === b)); G.applySettings();
        })));
        const ta = $('.code', body), msg = $('.save-msg:not(.code-msg):not(.fresh-msg)', body);
        const rIn = $('.redeem', body), rMsg = $('.code-msg', body);
        const redeem = () => {
          const r = G.redeem(rIn.value);
          rMsg.textContent = r.msg;
          rMsg.classList.toggle('bad', !r.ok);
          if (r.ok) rIn.value = '';
        };
        rIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); redeem(); } });
        let resetArm = 0;
        $$('[data-a]', body).forEach((b) => b.addEventListener('click', () => {
          const a = b.dataset.a;
          if (a === 'redeem') redeem();
          else if (a === 'refresh') refreshFiles(b, $('.fresh-msg', body));
          else if (a === 'export') {
            ta.value = A.Save.exportCode(G.state); ta.select();
            let ok = false;
            try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(() => (msg.textContent = 'Copied to clipboard.'), () => {});
            msg.textContent = ok ? 'Copied to clipboard.' : 'Code is in the box. Select it and copy.';
          } else if (a === 'import') {
            try { G.importState(A.Save.importCode(ta.value)); msg.textContent = 'Save loaded.'; sfx('quest'); } catch (e) { msg.textContent = e.message; sfx('deny'); }
          } else if (a === 'reset') {
            if (Date.now() - resetArm < 3000) { G.reset(); msg.textContent = 'Progress reset.'; return; }
            resetArm = Date.now(); b.textContent = 'Click again to confirm'; msg.textContent = 'This erases everything. Click again within 3 seconds.';
            setTimeout(() => { b.textContent = 'Reset progress'; }, 3000);
          }
        }));
      },
    },
    brew: {
      title: 'Cauldron', kicker: () => 'Mirela Vey, Alchemist',
      render(body) {
        const st = G.state;
        if (!brewSel) brewSel = A.POTIONS[0].id;
        body.innerHTML = '<div class="split craft"><div class="col-list"><div class="scroll rows tight">' + A.POTIONS.map((p) => {
          const can = G.canCraft(p.recipe);
          return '<button class="rrow' + (p.id === brewSel ? ' sel' : '') + (can ? ' can' : '') + '" data-id="' + p.id + '" style="--tc:' + A.POTION_TIER_COL[p.tier] + '"><img src="' + A.Icons.url('potion', p.id, 40) + '" alt=""><div><b>' + esc(p.n) + '</b><span>' + esc(p.d) + '</span></div>' + (st.pots[p.id] ? '<em>×' + st.pots[p.id] + '</em>' : '') + '</button>';
        }).join('') + '</div></div><div class="col-detail craft-detail"></div></div>';
        const show = () => {
          const p = A.POTION[brewSel];
          const can = G.canCraft(p.recipe);
          const d = $('.craft-detail', body);
          d.innerHTML = '<div class="cd-top"><div class="cd-icon" data-live="potion:' + p.id + ':150"></div><div class="cd-info"><div class="inf-tier" style="color:' + A.POTION_TIER_COL[p.tier] + '">POTION</div><h3>' + esc(p.n) + '</h3><p>' + esc(p.d) + '</p><div class="cd-own">In satchel: <b>' + (st.pots[p.id] || 0) + '</b></div></div></div><div class="cd-cost-h">Ingredients</div><div class="costs">' + costHtml(p.recipe) + '</div><div class="inf-actions"><button class="btn primary big" data-brew ' + (can ? '' : 'disabled') + '>Brew</button>' + (st.pots[p.id] ? '<button class="btn" data-drink>Drink one</button>' : '') + '</div>';
          mountLive(d);
          const bb = $('[data-brew]', d);
          bb.addEventListener('click', () => {
            if (!G.brew(p.id)) return;
            const ic = $('.cd-icon', d); ic.classList.remove('pop'); void ic.offsetWidth; ic.classList.add('pop');
            setTimeout(() => UI.rerender(), 650);
          });
          const dr = $('[data-drink]', d);
          if (dr) dr.addEventListener('click', () => { G.usePotion(p.id); UI.rerender(); });
        };
        show();
        $$('.rrow', body).forEach((b) => b.addEventListener('click', () => { brewSel = b.dataset.id; sfx('ui'); $$('.rrow', body).forEach((x) => x.classList.toggle('sel', x === b)); show(); }));
      },
    },
    forge: {
      title: 'The Forge', kicker: () => 'Bram Kettleby, Glovesmith',
      render(body) {
        const st = G.state;
        if (!forgeSel) forgeSel = (A.GLOVES.find((g) => !st.gloves[g.id]) || A.GLOVES[0]).id;
        body.innerHTML = '<div class="split craft"><div class="col-list"><div class="scroll rows tight">' + A.GLOVES.filter((g) => g.recipe).map((g) => {
          const own = st.gloves[g.id];
          const can = !own && G.canCraft(g.recipe);
          return '<button class="rrow' + (g.id === forgeSel ? ' sel' : '') + (can ? ' can' : '') + (own ? ' owned' : '') + '" data-id="' + g.id + '" style="--tc:' + A.GLOVE_TIER_COL[g.tier] + '"><img src="' + A.Icons.url('glove', g.id, 40) + '" alt=""><div><b>' + esc(g.n) + '</b><span>+' + Math.round(g.luck * 100) + '% luck' + (g.speed ? ' · +' + Math.round(g.speed * 100) + '% speed' : '') + '</span></div>' + (own ? '<em>Owned</em>' : '') + '</button>';
        }).join('') + '<div class="rows-h">Charms</div>' + A.CHARMS.map((ch) => {
          const own = st.charms[ch.id];
          const can = !own && G.canCraft(ch.recipe);
          const sid = 'c:' + ch.id;
          return '<button class="rrow' + (sid === forgeSel ? ' sel' : '') + (can ? ' can' : '') + (own ? ' owned' : '') + '" data-id="' + sid + '" style="--tc:' + ch.c + '"><img src="' + A.Icons.url('charm', ch.id, 40) + '" alt=""><div><b>' + esc(ch.n) + '</b><span>' + esc(ch.fx) + '</span></div>' + (own ? '<em>' + (ch.id !== 'lodestone' || G.magnetOn() ? 'Owned' : 'Off') + '</em>' : '') + '</button>';
        }).join('') + '</div></div><div class="col-detail craft-detail"></div></div>';
        const showCharm = (id) => {
          const ch = A.CHARM[id];
          const own = st.charms[id];
          const can = !own && G.canCraft(ch.recipe);
          const on = G.magnetOn();
          const d = $('.craft-detail', body);
          d.innerHTML = '<div class="cd-top"><div class="cd-icon" data-live="charm:' + id + ':150"></div><div class="cd-info"><div class="inf-tier" style="color:' + ch.c + '">CHARM</div><h3>' + esc(ch.n) + '</h3><p>' + esc(ch.d) + '</p>' +
            '<div class="chips"><span class="chip" style="--cc:' + ch.c + '">' + esc(ch.fx) + '</span></div>' + (own ? '<div class="cd-own">Status: <b>' + (on ? 'Pulling materials' : 'Switched off') + '</b></div>' : '') + '</div></div>' +
            '<div class="cd-cost-h">Cost</div><div class="costs">' + costHtml(ch.recipe) + '</div><div class="inf-actions">' + (own ? '<button class="btn' + (on ? '' : ' primary') + '" data-mag>' + (on ? 'Switch off' : 'Switch on') + '</button>' : '<button class="btn primary big" data-forge ' + (can ? '' : 'disabled') + '>Forge</button>') + '</div>';
          mountLive(d);
          const fb = $('[data-forge]', d);
          if (fb) fb.addEventListener('click', () => {
            if (!G.craftCharm(id)) return;
            const ic = $('.cd-icon', d); ic.classList.remove('pop'); void ic.offsetWidth; ic.classList.add('pop');
            setTimeout(() => UI.rerender(), 700);
          });
          const mb = $('[data-mag]', d);
          if (mb) mb.addEventListener('click', () => { G.toggleMagnet(); UI.rerender(); });
        };
        const show = () => {
          if (forgeSel.startsWith('c:')) return showCharm(forgeSel.slice(2));
          const g = A.GLOVE[forgeSel];
          const own = st.gloves[g.id];
          const can = !own && G.canCraft(g.recipe);
          const cur = G.glove;
          const cmp = (v, w, pct) => '<b class="' + (v > w ? 'up' : v < w ? 'down' : '') + '">' + (pct ? '+' + Math.round(v * 100) + '%' : v) + '</b>';
          const d = $('.craft-detail', body);
          d.innerHTML = '<div class="cd-top"><div class="cd-icon" data-live="glove:' + g.id + ':150"></div><div class="cd-info"><div class="inf-tier" style="color:' + A.GLOVE_TIER_COL[g.tier] + '">GLOVE · TIER ' + (g.tier + 1) + '</div><h3>' + esc(g.n) + '</h3><p>' + esc(g.d) + '</p>' +
            '<div class="stat-cmp"><div><span>Luck</span>' + cmp(g.luck, cur.luck, true) + '</div><div><span>Speed</span>' + cmp(g.speed, cur.speed, true) + '</div><div><span>Fate</span>' + cmp(g.fate || 10, cur.fate || 10) + '</div></div><div class="chips">' + gloveChips(g, true) + '</div></div></div>' +
            '<div class="cd-cost-h">Materials · auras are consumed</div><div class="costs">' + costHtml(g.recipe) + '</div><div class="inf-actions">' + (own ? '<button class="btn" data-wear ' + (st.glove === g.id ? 'disabled' : '') + '>' + (st.glove === g.id ? 'Wearing' : 'Wear') + '</button>' : '<button class="btn primary big" data-forge ' + (can ? '' : 'disabled') + '>Forge</button>') + '</div>';
          mountLive(d);
          const fb = $('[data-forge]', d);
          if (fb) fb.addEventListener('click', () => {
            if (!G.craftGlove(g.id)) return;
            const ic = $('.cd-icon', d); ic.classList.remove('pop'); void ic.offsetWidth; ic.classList.add('pop');
            setTimeout(() => UI.rerender(), 700);
          });
          const wb = $('[data-wear]', d);
          if (wb) wb.addEventListener('click', () => { G.equipGlove(g.id); UI.rerender(); });
        };
        show();
        $$('.rrow', body).forEach((b) => b.addEventListener('click', () => { forgeSel = b.dataset.id; sfx('ui'); $$('.rrow', body).forEach((x) => x.classList.toggle('sel', x === b)); show(); }));
      },
    },
    shop: {
      title: 'Peculiar Provisions', kicker: () => 'Pip Marlow, Wandering Merchant',
      render(body) {
        const sh = G.shop();
        const st = G.state;
        body.innerHTML = '<div class="single"><div class="shop-head"><span>Fresh stock in <b class="shop-timer">' + A.fmtTime(sh.left) + '</b></span><span class="shop-coins">' + svg('coin') + '<b>' + A.fmt(Math.floor(st.coins)) + '</b></span></div><div class="scroll grid shop-grid">' + sh.items.map((it, i) => {
          const def = it.kind === 'mat' ? A.MAT[it.id] : A.POTION[it.id];
          const afford = st.coins >= it.price && it.stock > 0;
          return '<div class="scard' + (it.stock ? '' : ' sold') + (afford ? '' : ' poor') + '" style="--tc:' + (it.kind === 'mat' ? def.c : def.liq[0]) + ';animation-delay:' + i * 0.05 + 's"><div class="scard-ic" data-live="' + it.kind + ':' + it.id + ':84"></div><b>' + esc(def.n) + '</b><span class="scard-d">' + esc(def.d) + '</span><div class="scard-foot"><span class="scard-p">' + svg('coin') + A.fmt(it.price) + '</span><span class="scard-s">' + (it.stock ? it.stock + ' left' : 'Sold out') + '</span></div><button class="btn primary" data-buy="' + i + '" ' + (afford ? '' : 'disabled') + '>Buy</button></div>';
        }).join('') + '</div></div>';
        mountLive(body);
        $$('[data-buy]', body).forEach((b) => b.addEventListener('click', () => { G.buy(+b.dataset.buy); UI.rerender(); }));
        let last = sh.seed;
        UI.panelUpdate = () => {
          const s2 = G.shop();
          const tEl = $('.shop-timer', body);
          if (tEl) tEl.textContent = A.fmtTime(s2.left);
          if (s2.seed !== last) { last = s2.seed; UI.rerender(); }
        };
        void shopPv;
      },
    },
    stars: {
      title: 'Reading the Sky', kicker: () => 'Oren Ashgrove, Stargazer',
      render(body) {
        const B = A.Biomes, st = G.state;
        const id = B.active(), d = B.defs[id];
        const natives = A.AURAS.filter((a) => a.b === id).sort((a, b) => a.r - b.r);
        const night = B.isNight();
        const rows = B.WEATHER.slice().reverse().map((w) => {
          const wd = B.defs[w];
          const possible = !wd.night || night;
          const seen = st.stats.biomesSeen[w];
          return '<div class="wrow' + (possible ? '' : ' off') + (B.st.weather === w ? ' now' : '') + '" style="--bc:' + wd.col + '">' + biomeSvg(w) + '<b>' + (seen || !wd.rare ? esc(wd.name) : '???') + '</b><span>' + (wd.night ? 'night only' : wd.rare ? 'rare' : 'any time') + '</span><em>1 in ' + wd.chance + '</em><i>×' + wd.luck + '</i></div>';
        }).join('');
        const blessReady = st.blessCd <= 0;
        body.innerHTML = '<div class="split stars"><div class="col-list"><div class="sky-card" style="--bc:' + d.col + '"><div class="sky-ic">' + biomeSvg(id) + '</div><div><small>NOW</small><h3>' + esc(d.name) + '</h3><p>' + esc(d.sub) + '</p></div><div class="sky-l">×' + (+B.luck().toFixed(2)) + '<small>luck</small></div></div>' +
          '<div class="sky-times"><div><span>' + (night ? 'Dawn' : 'Dusk') + ' in</span><b class="t-cycle">' + A.fmtTime(night ? B.timeToDay() : B.timeToNight()) + '</b></div><div><span>Weather</span><b class="t-w">' + (B.st.weather ? A.fmtTime(B.st.wLeft) + ' left' : 'checks every 25s') + '</b></div></div>' +
          '<div class="cd-cost-h">Under this sky</div><div class="natives">' + (natives.length ? natives.map((a) => '<div class="nat" style="--tc:' + a.tcol + '"><span class="acard-sw" style="background:' + (st.found[a.id] ? auraSwatch(a) : '#232837') + '"></span><b>' + (st.found[a.id] ? esc(a.n) : '???') + '</b><em>1 in ' + A.fmt(a.r) + '</em></div>').join('') : '<div class="muted">No biome auras under this sky. Wait for weather, or for night.</div>') + '</div>' +
          '<div class="bless"><div>' + svg('bless') + '<div><b>Oren\'s Blessing</b><span>+25% luck for 5 minutes</span></div></div><button class="btn primary" data-bless ' + (blessReady ? '' : 'disabled') + '>' + (blessReady ? 'Receive' : 'Ready in ' + A.fmtTime(st.blessCd)) + '</button></div></div>' +
          '<div class="col-detail"><div class="cd-cost-h">Weather almanac · chance per check</div><div class="wlist">' + rows + '</div></div></div>';
        $('[data-bless]', body).addEventListener('click', () => { G.bless(); UI.rerender(); });
        UI.panelUpdate = () => {
          const a = $('.t-cycle', body), w = $('.t-w', body);
          if (a) a.textContent = A.fmtTime(B.isNight() ? B.timeToDay() : B.timeToNight());
          if (w) w.textContent = B.st.weather ? A.fmtTime(B.st.wLeft) + ' left' : 'checks every 25s';
        };
      },
    },
  };
  UI.PANELS = PANELS;
  UI.kit = { $, $$, esc, sfx, biomeSvg, mountLive, costHtml };
  // a small mark on a menu button: something there is waiting for you
  UI.dot = (id, on) => { const b = $('#rail button[data-panel="' + id + '"]'); if (b) b.classList.toggle('dotted', !!on); document.body.classList.toggle('has-dot', !!on); };

  function gloveChips(g, full) {
    const c = [];
    c.push('<span class="chip">' + svg('clover') + '+' + Math.round(g.luck * 100) + '%</span>');
    if (g.speed) c.push('<span class="chip">' + svg('speed') + '+' + Math.round(g.speed * 100) + '%</span>');
    if (g.fate) c.push('<span class="chip">' + svg('fate') + 'Fate every ' + g.fate + '</span>');
    if (g.bb) for (const b in g.bb) c.push('<span class="chip b" style="--bc:' + A.Biomes.defs[b].col + '">' + biomeSvg(b) + '+' + Math.round(g.bb[b] * 100) + '%' + (full ? ' in ' + esc(A.Biomes.defs[b].name) : '') + '</span>');
    return c.join('');
  }
  function matWhere(m) {
    const bs = Object.keys(m.bw);
    if (!bs.length) return m.from || 'Anywhere';
    return (m.w > 0 ? 'Anywhere, more in ' : '') + bs.map((b) => A.Biomes.defs[b].name).join(' / ');
  }
  function mountLive(root) {
    $$('[data-live]', root).forEach((el) => {
      const [kind, id, size] = el.dataset.live.split(':');
      el.innerHTML = '';
      el.appendChild(A.Icons.live(kind, id, +(size || 56)));
    });
  }

  // ---------------- big moments ----------------
  UI.discovery = (aura) => {
    UI.toast('<small>' + (aura.of ? 'NEW MUTATION' : 'NEW DISCOVERY') + '</small><b style="color:' + aura.tcol + '">' + esc(aura.n) + '</b><span>1 in ' + A.fmt(aura.r) + '</span>', { col: aura.tcol, icon: '<span class="toast-sw" style="background:' + auraSwatch(aura) + '"></span>', big: true, time: 4200 });
  };
  UI.biomeBanner = (id) => {
    const d = A.Biomes.defs[id];
    UI.toast('<small>' + (d.rare ? 'RARE BIOME' : 'WEATHER') + '</small><b style="color:' + d.col + '">' + esc(d.name) + '</b><span>Luck ×' + d.luck + ' · ' + esc(d.sub) + '</span>', { col: d.col, icon: biomeSvg(id), time: 4500, big: d.rare });
  };
})();
