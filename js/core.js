'use strict';
/* Aurafall — core helpers: math, easing, colour, formatting, seeded random. */
window.A = window.A || {};
(function () {
  const A = window.A;
  A.TAU = Math.PI * 2;
  A.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  A.lerp = (a, b, t) => a + (b - a) * t;
  A.inv = (a, b, v) => A.clamp((v - a) / (b - a), 0, 1);
  A.smooth = (t) => t * t * (3 - 2 * t);
  A.angLerp = (a, b, t) => {
    let d = ((b - a + Math.PI) % A.TAU + A.TAU) % A.TAU - Math.PI;
    return a + d * t;
  };
  A.ease = {
    lin: (t) => t,
    inQuad: (t) => t * t,
    outQuad: (t) => 1 - (1 - t) * (1 - t),
    inCubic: (t) => t * t * t,
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    outQuart: (t) => 1 - Math.pow(1 - t, 4),
    inExpo: (t) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
    outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
    inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
    outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    outElastic: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (A.TAU / 3)) + 1),
  };
  // window helper: 0 before a, ramps to 1 by a+fin, stays, ramps down to 0 between b-fout and b
  A.win = (t, a, b, fin = 0.1, fout = 0.1) => {
    if (t < a || t > b) return 0;
    const i = fin > 0 ? A.clamp((t - a) / fin, 0, 1) : 1;
    const o = fout > 0 ? A.clamp((b - t) / fout, 0, 1) : 1;
    return Math.min(i, o);
  };

  A.seeded = function (seed) {
    let s = seed | 0;
    return function () {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  A.rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  A.rndi = (a, b) => Math.floor(A.rnd(a, b + 1));
  A.pick = (arr) => arr[(Math.random() * arr.length) | 0];
  A.hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  A.noise1 = (x) => {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return A.lerp(A.hash(i), A.hash(i + 1), u);
  };

  // ---- colour ----
  const hexCache = new Map();
  A.hex = (h) => {
    let c = hexCache.get(h);
    if (c) return c;
    let s = h.replace('#', '');
    if (s.length === 3) s = s.split('').map((x) => x + x).join('');
    c = [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
    hexCache.set(h, c);
    return c;
  };
  A.col = (c) => (typeof c === 'string' ? A.hex(c) : c);
  A.rgb = (c, a) => {
    c = A.col(c);
    return a === undefined || a >= 1
      ? 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'
      : 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a < 0 ? 0 : a.toFixed(3)) + ')';
  };
  A.mix = (a, b, t) => {
    a = A.col(a); b = A.col(b);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  };
  A.mul = (c, k) => { c = A.col(c); return [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)]; };
  A.toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, v | 0)).toString(16).padStart(2, '0')).join('');
  A.hsl = (h, s, l, a = 1) => 'hsla(' + (((h % 360) + 360) % 360).toFixed(1) + ',' + s + '%,' + l + '%,' + a + ')';
  A.hslRgb = (h, s, l) => {
    h = (((h % 360) + 360) % 360) / 360; s /= 100; l /= 100;
    const f = (n) => { const k = (n + h * 12) % 12; const a = s * Math.min(l, 1 - l); return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
    return [f(0), f(8), f(4)];
  };

  // ---- formatting ----
  A.fmt = (n) => Math.round(n).toLocaleString('en-US');
  A.fmtShort = (n) => {
    if (n >= 1e9) return (n / 1e9).toFixed(n >= 1e10 ? 0 : 1).replace('.0', '') + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.0', '') + 'M';
    if (n >= 1e4) return (n / 1e3).toFixed(0) + 'K';
    return A.fmt(n);
  };
  A.fmtTime = (s) => {
    s = Math.max(0, Math.ceil(s));
    const m = Math.floor(s / 60), r = s % 60;
    return m + ':' + String(r).padStart(2, '0');
  };
  A.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---- tiers ----
  A.TIERS = [
    { id: 'common', name: 'Common', min: 1, col: '#cfd3da' },
    { id: 'uncommon', name: 'Uncommon', min: 100, col: '#7fe08a' },
    { id: 'rare', name: 'Rare', min: 1000, col: '#5ab4ff' },
    { id: 'epic', name: 'Epic', min: 10000, col: '#b77bff' },
    { id: 'legendary', name: 'Legendary', min: 100000, col: '#ffb547' },
    { id: 'mythic', name: 'Mythic', min: 1000000, col: '#ff4d6d' },
    { id: 'ascendant', name: 'Ascendant', min: 10000000, col: '#6ff7ff' },
    { id: 'celestial', name: 'Celestial', min: 100000000, col: '#ffe9a8' },
    { id: 'paradox', name: 'Paradox', min: 1000000000, col: '#ffffff' },
  ];
  A.tierOf = (r) => {
    let t = 0;
    for (let i = 0; i < A.TIERS.length; i++) if (r >= A.TIERS[i].min) t = i;
    return t;
  };

  // event bus
  const subs = {};
  A.on = (ev, fn) => { (subs[ev] = subs[ev] || []).push(fn); };
  A.emit = (ev, ...args) => { (subs[ev] || []).forEach((f) => { try { f(...args); } catch (e) { console.error(e); } }); };

  // When a browser's graphics process crashes it starts again on its own, but every picture the game had drawn
  // in advance comes back empty. Each store of pictures says here how to forget what it holds, so they are
  // drawn again the next time they're needed.
  const wipes = [];
  A.wiped = 0;
  A.onWipe = (fn) => { wipes.push(fn); };
  A.wipe = () => { A.wiped++; for (const f of wipes) { try { f(); } catch (e) { console.error(e); } } };

  // glow sprite cache (soft radial dots used everywhere)
  const spriteCache = new Map();
  A.onWipe(() => spriteCache.clear());
  A.glowSprite = (color, hard = 0) => {
    const key = color + '|' + hard;
    let c = spriteCache.get(key);
    if (c) return c;
    if (spriteCache.size > 800) spriteCache.clear(); // colours that drift every frame must not grow this forever
    c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const rgb = A.col(color);
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    if (hard) {
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.18, A.rgb(rgb, 1));
      gr.addColorStop(0.45, A.rgb(rgb, 0.35));
      gr.addColorStop(1, A.rgb(rgb, 0));
    } else {
      gr.addColorStop(0, A.rgb(rgb, 1));
      gr.addColorStop(0.35, A.rgb(rgb, 0.45));
      gr.addColorStop(0.7, A.rgb(rgb, 0.12));
      gr.addColorStop(1, A.rgb(rgb, 0));
    }
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    spriteCache.set(key, c);
    return c;
  };
})();
