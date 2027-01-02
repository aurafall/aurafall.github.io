'use strict';
/* Aurafall — aura titles. Every aura floats its own name and odds above the wearer, set in
   lettering made for it: font, fill, glow, ornaments and motion. Drawn in screen pixels. */
(function () {
  const A = window.A, R = A.R, TAU = A.TAU;
  const P = (A.Plate = {});

  // font keys → [family, weight, italic, uppercase, letter spacing (em)]
  const F = {
    cin: ['Cinzel', 700, 0, 1, 0.08], cind: ['Cinzel Decorative', 900, 0, 0, 0.04], cor: ['Cormorant Garamond', 600, 1, 0, 0.02],
    corU: ['Cormorant Garamond', 700, 0, 1, 0.16], ita: ['Italiana', 400, 0, 1, 0.18], chak: ['Chakra Petch', 600, 0, 1, 0.08],
    pix: ['Press Start 2P', 400, 0, 1, 0.02], silk: ['Silkscreen', 400, 0, 1, 0.06], orb: ['Orbitron', 800, 0, 1, 0.1],
    aud: ['Audiowide', 400, 0, 0, 0.04], mon: ['Monoton', 400, 0, 1, 0.06], syn: ['Syncopate', 700, 0, 1, 0.2],
    mic: ['Michroma', 400, 0, 1, 0.14], mono: ['Major Mono Display', 400, 0, 0, 0.06], glitch: ['Rubik Glitch', 400, 0, 1, 0.04],
    creep: ['Creepster', 400, 0, 0, 0.06], nos: ['Nosifer', 400, 0, 0, 0.02], frak: ['UnifrakturCook', 700, 0, 0, 0.02],
    pac: ['Pacifico', 400, 0, 0, 0.01], cav: ['Caveat', 700, 0, 0, 0.02], fred: ['Fredoka', 600, 0, 0, 0.03],
    bun: ['Bungee', 400, 0, 1, 0.04], ops: ['Black Ops One', 400, 0, 1, 0.06], right: ['Righteous', 400, 0, 0, 0.04],
    mark: ['Permanent Marker', 400, 0, 0, 0.02], meg: ['Megrim', 400, 0, 1, 0.12], space: ['Space Mono', 700, 0, 0, 0.04],
    jos: ['Josefin Sans', 300, 0, 1, 0.34], sac: ['Sacramento', 400, 0, 0, 0], mar: ['Marcellus', 400, 0, 1, 0.14],
  };

  // per-aura style: [font, fill, glow, deco, anim, extra]
  // fill: '#hex' | [top, bottom] | [a, b, c] | 'rainbow' | 'hue' | 'metal:#hex'
  const S = {
    faint: ['cor', ['#ffffff', '#c8d4e6'], '#ffffff', '', 'breathe'],
    dust: ['jos', '#d8cdb8', 0, 'dots', 'drift'],
    spark: ['fred', ['#fff6c8', '#ffcf3a'], '#ffb13b', 'star', 'crackle', { st: '#8a4a00' }],
    ember: ['cav', ['#ffd27a', '#ff6a2a'], '#ff6a2a', '', 'flicker'],
    dewdrop: ['pac', ['#f2fbff', '#7fd3ff'], '#7fd3ff', '', 'bob'],
    moss: ['fred', ['#c4f29a', '#5aa83a'], 0, 'under', 'wave', { st: '#1f4a14' }],
    pebble: ['bun', ['#d6d0c6', '#8a847c'], 0, '', 'hop', { st: '#3a3632' }],
    breeze: ['sac', '#e8fff6', '#9ad8c6', '', 'wave', { sz: 1.3 }],
    glint: ['cin', 'metal:#ffd86b', '#ffd86b', 'star', 'shimmer'],
    haze: ['pac', ['#ffe1ee', '#ff9ac4'], '#ff9ac4', '', 'breathe'],
    tide: ['right', ['#bff0ff', '#1a8ae0'], '#3fb6ff', '', 'wave'],
    static: ['space', '#ffffff', '#5a8aff', '', 'glitch-lite'],
    bloom: ['cav', ['#ffe0ec', '#ff5a8f'], '#ff8fb8', 'petal', 'bob'],
    cinder: ['ops', ['#ffc06a', '#c2401c'], '#ff6a2a', '', 'flicker'],
    frostbite: ['mic', ['#ffffff', '#7fd0ff'], '#a8e6ff', 'icicle', 'shimmer', { st: '#2a6aa8' }],
    quartz: ['mar', ['#ffffff', '#d4b4ff'], '#c49aff', 'dia', 'shimmer'],
    fairylights: ['pac', ['#ffffff', '#ffe08a'], '#ff5a5a', 'dots', 'blink', { st: '#1c3a26' }],
    firefly: ['cav', '#eaff9a', '#c8ff4a', 'dots', 'blink'],
    gilded: ['cind', 'metal:#ffd04a', '#ffb81a', 'rule', 'shimmer'],
    thornveil: ['frak', ['#b6f28a', '#3a8a2a'], 0, 'thorn', 'none', { st: '#12300c' }],
    riptide: ['aud', ['#c8f4ff', '#1a7ae0'], '#22a8ff', '', 'wave2'],
    copperwire: ['space', 'metal:#ff9a5a', '#ff9a5a', 'tick', 'none'],
    ashfall: ['jos', '#c9c2d0', '#ff6a3a', '', 'fall'],
    lumen: ['corU', '#fff6d8', '#ffd98a', 'halo', 'breathe'],
    verdant: ['pac', ['#d8ffe4', '#2ac05a'], '#4ae07a', 'under', 'bob'],
    volt: ['bun', '#e8f8ff', '#3a6dff', 'chev', 'flicker', { st: '#1a2a8a' }],
    zephyr: ['sac', '#e8fff4', '#7ad8b8', '', 'wave2', { sz: 1.3 }],
    drizzle: ['fred', ['#e8f6ff', '#6aaaf0'], 0, 'drip', 'bob', { st: '#1a4a8a', dripc: '#8ac8ff' }],
    snowglobe: ['pac', '#ffffff', '#8ab8e0', 'flake', 'bob', { st: '#5a8ab8' }],
    dune: ['syn', ['#fff0d0', '#c88a3a'], 0, 'rule', 'drift'],
    prismatic: ['aud', 'rainbow', '#ffffff', 'brk', 'wave'],
    moonlit: ['ita', ['#ffffff', '#a8b8f0'], '#c8d4ff', 'moon', 'breathe'],
    solaris: ['cind', ['#fff4c8', '#ff8a1a'], '#ffb13b', 'star', 'pulse'],
    abyssaltide: ['cin', ['#7ff0ff', '#1a4ad8'], '#1a8aff', 'rule', 'wave'],
    wraith: ['cor', '#e8f8ff', '#9ab8c8', '', 'ghost'],
    hexbloom: ['frak', ['#f0c8ff', '#a43aef'], '#c45aff', 'dia', 'pulse'],
    cryolith: ['mic', ['#ffffff', '#5ab8ff'], '#7ad8ff', 'tick', 'shimmer'],
    pyroclast: ['ops', ['#ffd04a', '#ff3a0a'], '#ff5a1a', '', 'shake'],
    stormcaller: ['orb', ['#ffffff', '#8fb8ff'], '#8fb8ff', 'chev', 'flicker'],
    seraph: ['cind', ['#ffffff', '#ffd27a'], '#ffe6a0', 'wing', 'bob'],
    nocturne: ['ita', ['#e0e6ff', '#7a8aff'], '#6a7aff', 'star', 'breathe'],
    comet: ['aud', ['#ffffff', '#8ac0ff'], '#5a8aff', 'trail', 'none', { sk: -0.18 }],
    nebulite: ['meg', ['#ff8ad8', '#8a5aff', '#5ad8ff'], '#b45aff', '', 'pulse'],
    runeweaver: ['cin', ['#d8fff4', '#2ac0a8'], '#5affd8', 'dia', 'shimmer'],
    bloodthorn: ['nos', ['#ff6a7a', '#a8001a'], '#ff2a4a', 'drip', 'none', { dripc: '#c8001a', sz: 0.85 }],
    eventide: ['cor', ['#ffd0a0', '#ff8a5a', '#8a5aff'], '#ff8a5a', 'rule', 'breathe'],
    glacierheart: ['cind', ['#ffffff', '#6ab8ff'], '#9ae8ff', 'star', 'shimmer', { st: '#1a4a8a' }],
    voltaiccrown: ['orb', ['#ffffff', '#5ad0ff', '#a05aff'], '#5ad0ff', 'crown', 'flicker'],
    phantasm: ['creep', ['#ffffff', '#b8a8ff'], '#8a7aff', '', 'ghost'],
    sakuradrift: ['sac', ['#ffffff', '#ffb0d0'], '#ff6a9a', 'petal', 'wave', { sz: 1.3 }],
    obsidian: ['cind', '#0e0814', '#c08aff', '', 'pulse', { st: '#c08aff' }],
    aether: ['ita', '#f0fffd', '#5ad8ff', 'dots', 'breathe'],
    lunarveil: ['cor', ['#ffffff', '#b8c4f0'], '#d8e0ff', 'moon', 'drift'],
    galedancer: ['cav', ['#ffffff', '#6ae0b0'], '#3ab88a', '', 'wave2'],
    monsoon: ['bun', ['#c8e8ff', '#3a6ad0'], '#3a8aff', 'drip', 'wave', { dripc: '#8ac8ff' }],
    permafrost: ['mic', ['#ffffff', '#8ae0ff'], '#8ae0ff', 'icicle', 'none', { st: '#2a6ab0' }],
    sandwraith: ['creep', ['#ffe8c0', '#c87a2a'], '#ffb85a', '', 'drift'],
    hollowed: ['mono', '#d8c8ff', '#7a4aff', '', 'glitch-lite'],
    nightmare: ['creep', ['#ffd8f2', '#ff8ad0', '#8a2ac8'], '#ff3a5a', 'drip', 'flicker', { st: '#14041c', dripc: '#8a2ac8' }],
    lullaby: ['pac', ['#ffd0ee', '#b8d8ff'], '#ffb8e6', 'star', 'bob'],
    starweaver: ['cin', ['#ffffff', '#fff1a8'], '#fff1a8', 'const', 'shimmer'],
    infernoregent: ['cind', ['#ffe28a', '#ff6a1a', '#c81a0a'], '#ff6a1a', 'crown', 'flicker'],
    leviathan: ['syn', ['#a8f0ff', '#1a6ae0'], '#1aa8ff', 'rule', 'wave'],
    tempest: ['orb', ['#ffffff', '#8aa8d0'], '#c8e8ff', 'chev', 'shake'],
    eclipsewarden: ['cin', '#0a0610', '#ffb84a', 'halo', 'pulse', { st: '#ffb84a' }],
    chronos: ['mar', 'metal:#e8d08a', '#e8d08a', 'tick', 'tick'],
    verdantmonarch: ['cind', ['#e8ffd8', '#5aff7a'], '#5aff7a', 'crown', 'breathe', { st: '#1a5a2a' }],
    hollowking: ['frak', ['#d8b8ff', '#7a3aff'], '#7a3aff', 'crown', 'pulse', { st: '#14062a' }],
    celestine: ['ita', ['#ffffff', '#ffc8f0'], '#c8e8ff', 'wing', 'shimmer'],
    thunderhead: ['bun', '#ffffff', '#5a6aff', 'chev', 'flicker', { st: '#2a3a8a' }],
    sanguine: ['frak', ['#ff8a9a', '#c8001a'], '#ff1a3a', 'drip', 'pulse', { dripc: '#c8001a' }],
    starfallen: ['cor', ['#fff1a8', '#a87aff'], '#fff1a8', 'star', 'bob'],
    polaris: ['mic', ['#ffffff', '#5affc8'], '#5affc8', 'star', 'pulse'],
    errorborn: ['space', '#19e3a0', '#19e3a0', 'err', 'glitch'],
    stardust: ['meg', ['#ffffff', '#c8b0ff'], '#c8b0ff', 'sparkle', 'shimmer'],
    borealis: ['ita', 'hue', '#3affb8', 'rule', 'wave', { hue: [150, 280] }],
    bonewake: ['frak', ['#fffbe6', '#e6dcb4', '#7affd0'], '#22e0a0', 'horn', 'pulse', { st: '#04201c', sub: 'It Only Needed a Heart' }],
    dragonsoul: ['cind', ['#ffe28a', '#ff4a1a', '#8a0a0a'], '#ff4a1a', 'horn', 'pulse', { st: '#2a0404', sub: 'Bound to the First Flame' }],
    singularity: ['syn', ['#ffffff', '#b48cff'], '#b48cff', 'dots', 'pull'],
    requiem: ['frak', ['#ffffff', '#c8c0d0'], '#e8e0f0', 'dia', 'breathe', { st: '#2a2030' }],
    prismsovereign: ['cind', 'rainbow', '#ffffff', 'crown', 'shimmer'],
    maelstrom: ['aud', ['#e8ffff', '#1ad8ff', '#0a5ab0'], '#1ad8ff', '', 'wave2'],
    helios: ['cind', ['#ffffff', '#fff04a', '#ff6a00'], '#ffb000', 'rays', 'pulse'],
    jackpot: ['bun', ['#ffffff', '#b4ffe2', '#2fd3a2'], '#ff3f92', 'star', 'wave2', { st: '#052a21', sub: 'Let It Ride', ls: 0.15 }],
    thousandeyes: ['mono', '#e8d0ff', '#b04aff', 'eye', 'flicker'],
    midnightsovereign: ['cin', ['#e0e6ff', '#5a6aff'], '#3a4aff', 'crown', 'breathe', { st: '#05051a' }],
    wintercrown: ['cind', ['#ffffff', '#8ad0ff'], '#c8f0ff', 'crown', 'shimmer', { st: '#1a5a9a' }],
    mirage: ['ita', ['#ffd88a', '#8af0ff'], '#ffd88a', 'rule', 'heat'],
    crimsoneclipse: ['cin', ['#ff8a8a', '#ff1a2a'], '#ff2a3a', 'halo', 'pulse', { st: '#1a0004' }],
    umbralchoir: ['cor', ['#ffffff', '#9a6aff'], '#9a6aff', 'dots', 'wave'],
    daydream: ['pac', ['#ffd0f4', '#c8f0ff', '#fff8c8'], '#ffb8f0', 'star', 'bob'],
    genesis: ['cind', ['#ffffff', '#ffe0a0', '#ffc86a'], '#ffc86a', 'leaf', 'shimmer', { sub: 'The First Garden' }],
    nullborn: ['space', '#000000', '#ffffff', 'cursor', 'glitch-lite', { st: '#ffffff', lower: 1, sub: '[ colour not found ]' }],
    astralthrone: ['cin', ['#ffffff', '#8aa8ff'], '#8aa8ff', 'const', 'shimmer', { sub: 'Seat of a Thousand Stars' }],
    paradiselost: ['cind', ['#fff4c8', '#ffcf6a', '#ff3a1a'], '#ff6a2a', 'wing', 'flicker', { sub: 'Fallen, Not Forgotten' }],
    ungodly: ['cin', ['#ffffff', '#ffe6b0', '#b48cff'], '#9a5aff', 'dia', 'breathe', { st: '#140a22', sub: 'Half of Each' }],
    shatterpoint: ['orb', '#f4fcff', '#5affff', 'crack', 'glitch', { sub: 'Where It Broke' }],
    supernova: ['bun', ['#ffffff', '#ffd08a', '#ff8a2a'], '#ffb84a', 'rays', 'nova', { sub: 'The Brightest Death' }],
    fragmented: ['pix', '#19e3a0', '#19e3a0', 'load', 'glitch', { sub: 'still loading', sz: 0.8 }],
    cosmogenesis: ['syn', ['#ff8ad8', '#b48cff', '#5ad8ff'], '#b48cff', 'star', 'shimmer', { sub: 'Birth of Everything' }],
    marionette: ['cind', ['#fff3cf', '#ffd36a', '#c8801e'], '#ff3a50', 'dia', 'pull', { st: '#3a0814', sub: 'No Strings Attached' }],
    superhero: ['bun', ['#fff07a', '#ffc81e', '#ff9a10'], 0, 'rays', 'hop', { st: '#14101c', sub: 'No Autographs', sk: -0.16 }],
    ghosttrain: ['right', ['#ffffff', '#e2d2ff', '#a984ff'], '#8a5aff', 'lamp', 'push', { st: '#1a0f38', sub: 'Not In Service' }],
    popquiz: ['mark', ['#ffffff', '#f2fbf0', '#bfe9cc'], 0, 'tick', 'hop', { st: '#123a2c', sub: 'You Know This One' }],
    galactic: ['aud', ['#ffffff', '#cfe0ff', '#ffd9a0'], '#5a86ff', 'ring', 'breathe', { st: '#070b26', sub: 'Handle With Care' }],
    empyrean: ['cind', 'metal:#ffe6a0', '#fff2c8', 'halo', 'shimmer', { sub: 'The Highest Heaven' }],
    eternity: ['cind', ['#ffffff', '#c8fcff', '#ffd0f8'], '#7af8ff', 'inf', 'breathe', { sub: 'Always Yours' }],
    whitehole: ['syn', ['#ffffff', '#ffd4e6', '#a8f0ea'], '#ffc8e0', 'ring', 'push', { st: '#241a4c', sub: 'It Is Giving It Back' }],
    eventhorizon: ['syn', ['#ffffff', '#ffd08a', '#ff8a1a'], '#ffb84a', 'ring', 'pull', { sub: 'Point of No Return' }],
    primordial: ['ita', 'hue', '#ff7af0', 'rule', 'wave', { hue: [300, 180], sub: 'Before the First Star', sz: 1.1 }],
    paradoxmatrix: ['cin', ['#ffffff', '#c8f6ff', '#5adcff'], '#ff2a4a', 'brk', 'flip', { st: '#04101c', sub: 'Put Back Wrong' }],
    paradox: ['cin', '#ffffff', '#ff3a6a', 'brk', 'flip', { st: '#000000', sub: 'This Should Not Exist' }],
    silentnight: ['ita', ['#ffffff', '#ffeebc', '#ffc85a'], '#ffc050', 'lamp', 'breathe', { st: '#0c1f3a', sub: 'It Came Down to Find You', sz: 1.05 }],
    lastlight: ['ita', ['#ffffff', '#fff2d0'], '#ffcf6a', 'lamp', 'breathe', { sub: 'The One That Stayed', sz: 1.15 }],
  };
  P.S = S;

  // ---------- font loading ----------
  let fontV = 0;
  const asked = new Set();
  const fontStr = (f, px) => (f[2] ? 'italic ' : '') + f[1] + ' ' + px + 'px "' + f[0] + '", "Chakra Petch", sans-serif';
  const ensure = (f) => {
    const key = f[0] + f[1] + f[2];
    if (asked.has(key) || !document.fonts) return;
    asked.add(key);
    const fs = fontStr(f, 32);
    try {
      if (!document.fonts.check(fs)) document.fonts.load(fs).then(() => { fontV++; cache.clear(); }, () => {});
    } catch (e) { /* ignore */ }
  };
  P.preload = () => { for (const k in F) ensure(F[k]); };

  // ---------- helpers ----------
  const style = (a) => {
    const s = S[a.id] || ['cin', a.c[0], a.c[0], '', 'breathe'];
    return { f: F[s[0]] || F.cin, key: s[0], fill: s[1], glow: s[2], deco: s[3], anim: s[4], o: s[5] || {} };
  };
  P.style = style;
  const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const fillFor = (g, fill, x0, y0, x1, y1, t) => {
    if (Array.isArray(fill)) {
      const gr = g.createLinearGradient(0, y0, 0, y1);
      fill.forEach((c, i) => gr.addColorStop(i / (fill.length - 1), c));
      return gr;
    }
    if (typeof fill === 'string' && fill.startsWith('metal:')) {
      const b = A.hex(fill.slice(6));
      const gr = g.createLinearGradient(0, y0, 0, y1);
      gr.addColorStop(0, A.rgb(A.mix(b, [255, 255, 255], 0.75)));
      gr.addColorStop(0.42, A.rgb(b));
      gr.addColorStop(0.52, A.rgb(A.mul(b, 0.55)));
      gr.addColorStop(0.62, A.rgb(b));
      gr.addColorStop(1, A.rgb(A.mix(b, [255, 255, 255], 0.45)));
      return gr;
    }
    if (fill === 'rainbow' || fill === 'hue') return '#ffffff';
    return fill;
  };

  // ---------- render a title into cached canvases ----------
  const cache = new Map();
  function build(a, px) {
    const st = style(a), f = st.f, o = st.o;
    ensure(f);
    const size = Math.round(px * 1.3 * (o.sz || 1));
    const name = o.lower ? a.n.toLowerCase() : f[3] ? a.n.toUpperCase() : a.n;
    const m = mkCanvas(4, 4).getContext('2d');
    m.font = fontStr(f, size);
    const ls = (f[4] + (o.ls || 0)) * size;
    const chars = [...name];
    const widths = chars.map((ch) => m.measureText(ch).width);
    const mt = m.measureText(name);
    const asc = Math.min(size * 1.05, Math.max(size * 0.55, mt.actualBoundingBoxAscent || size * 0.72));
    const tw = widths.reduce((s, w) => s + w, 0) + ls * (chars.length - 1);
    const pad = Math.ceil(size * 0.9);
    const W = Math.ceil(tw + pad * 2), H = Math.ceil(size * 1.9);
    const base = H * 0.66; // baseline
    const boxes = [];
    let x = pad;
    chars.forEach((ch, i) => { boxes.push({ ch, x, w: widths[i] }); x += widths[i] + ls; });
    const sk = o.sk || 0;
    const drawText = (g, fillStyle, strokeOnly) => {
      g.font = fontStr(f, size);
      g.textBaseline = 'alphabetic';
      g.textAlign = 'left';
      g.save();
      if (sk) { g.translate(W / 2, base); g.transform(1, 0, sk, 1, 0, 0); g.translate(-W / 2, -base); }
      for (const b of boxes) {
        if (o.st && !strokeOnly) { g.lineWidth = Math.max(1.5, size * 0.09); g.strokeStyle = o.st; g.lineJoin = 'round'; g.strokeText(b.ch, b.x, base); }
        g.fillStyle = fillStyle;
        g.fillText(b.ch, b.x, base);
      }
      g.restore();
    };
    // crisp text layer
    const text = mkCanvas(W, H), tg = text.getContext('2d');
    tg.shadowColor = 'rgba(0,0,0,0.55)'; tg.shadowBlur = size * 0.14; tg.shadowOffsetY = size * 0.04;
    drawText(tg, fillFor(tg, st.fill, 0, base - asc, 0, base + size * 0.12));
    tg.shadowColor = 'transparent';
    // mask layer (white letters), for animated fills and shimmer
    const mask = mkCanvas(W, H), mg = mask.getContext('2d');
    drawText(mg, '#ffffff', true);
    // glow layer
    let glowC = null;
    if (st.glow) {
      glowC = mkCanvas(W, H);
      const gg = glowC.getContext('2d');
      gg.shadowColor = st.glow; gg.shadowBlur = size * 0.55;
      gg.globalAlpha = 0.9;
      gg.drawImage(mask, 0, 0);
      gg.globalCompositeOperation = 'source-in';
      gg.fillStyle = st.glow; gg.fillRect(0, 0, W, H);
      gg.globalCompositeOperation = 'source-over';
      gg.shadowBlur = size * 0.22;
      gg.globalAlpha = 0.6;
      gg.drawImage(glowC, 0, 0);
    }
    // extras: odds line, tagline, ornaments
    const oddsSize = Math.max(9, Math.round(px * 0.42));
    const oddsF = ['pix', 'silk', 'space', 'mono', 'mic', 'orb', 'syn'].includes(st.key) ? f : F.chak;
    const oddsTxt = '1 in ' + A.fmt(a.r);
    m.font = fontStr(oddsF, oddsSize);
    const ow = m.measureText(oddsTxt).width + oddsSize * 0.12 * oddsTxt.length;
    const subSize = Math.max(10, Math.round(px * 0.5));
    let sw = 0;
    if (o.sub) { m.font = 'italic 600 ' + subSize + 'px "Cormorant Garamond", serif'; sw = m.measureText(o.sub).width + subSize * 0.1 * o.sub.length; }
    const decoW = size * 2.2;
    const EW = Math.ceil(Math.max(W + decoW * 2, ow + 20, sw + 20));
    const decoTop = { crown: 0.42, halo: 0.36, lamp: 0.7, const: 0.48, sparkle: 0.26, ring: 0.2 }[st.deco] || 0;
    const oddsBase = base - asc - decoTop * size - oddsSize * 0.5; // in title-canvas coords
    const top = Math.max(4, -(oddsBase - oddsSize * 1.1) + 4), bottom = o.sub ? subSize * 2 : size * 0.4;
    const EH = Math.ceil(H + top + bottom);
    const extra = mkCanvas(EW, EH), eg = extra.getContext('2d');
    const ox = (EW - W) / 2, oy = top; // title canvas offset inside extra
    const tx0 = ox + pad, tx1 = ox + pad + tw, tmid = oy + base - asc * 0.5, capTop = oy + base - asc;
    const c0 = Array.isArray(st.fill) ? st.fill[0] : typeof st.fill === 'string' && st.fill.startsWith('#') ? st.fill : a.c[0];
    const accent = st.glow || a.c[0];
    // odds
    eg.font = fontStr(oddsF, oddsSize);
    eg.textAlign = 'center'; eg.textBaseline = 'alphabetic';
    eg.fillStyle = A.rgb(A.mix(A.hex(c0 === '#000000' || c0 === '#0a0610' || c0 === '#0e0814' ? '#ffffff' : c0), [255, 255, 255], 0.35), 0.92);
    eg.shadowColor = 'rgba(0,0,0,0.65)'; eg.shadowBlur = 3;
    spaced(eg, oddsTxt, EW / 2, oy + oddsBase, oddsSize * 0.12);
    eg.shadowBlur = 0;
    if (o.sub) {
      eg.font = 'italic 600 ' + subSize + 'px "Cormorant Garamond", serif';
      eg.fillStyle = A.rgb(A.mix(A.hex(accent), [255, 255, 255], 0.5), 0.95);
      eg.shadowColor = 'rgba(0,0,0,0.6)'; eg.shadowBlur = 4;
      spaced(eg, o.sub, EW / 2, oy + base + size * 0.62, subSize * 0.1);
      eg.shadowBlur = 0;
    }
    drawDeco(eg, st.deco, { tx0, tx1, tmid, capTop, asc, size, EW, cx: EW / 2, base: oy + base, accent, c0, a, boxes, ox, o });
    return { st, text, mask, glowC, extra, W, H, EW, EH, ox, oy, boxes, size, base, tw, pad, asc, mg: o.ls ? ls / 2 : 0 };
  }

  function spaced(g, txt, x, y, sp) {
    const chars = [...txt];
    const ws = chars.map((c) => g.measureText(c).width);
    const total = ws.reduce((s, w) => s + w, 0) + sp * (chars.length - 1);
    let cx = x - total / 2;
    g.textAlign = 'left';
    chars.forEach((c, i) => { g.fillText(c, cx, y); cx += ws[i] + sp; });
    g.textAlign = 'center';
  }

  const star4 = (g, x, y, r) => {
    g.beginPath();
    for (let i = 0; i < 8; i++) { const an = (i / 8) * TAU - Math.PI / 2, rr = i % 2 ? r * 0.3 : r; g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
    g.closePath();
  };

  function drawDeco(g, deco, d) {
    if (!deco) return;
    const { tx0, tx1, tmid, capTop, asc, size, cx, accent } = d;
    const col = A.rgb(A.mix(A.hex(accent), [255, 255, 255], 0.3), 0.9);
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = Math.max(1, size * 0.05); g.lineCap = 'round';
    const L = tx0 - size * 0.35, Rr = tx1 + size * 0.35;
    const both = (fn) => { fn(L, -1); fn(Rr, 1); };
    switch (deco) {
      case 'rule':
        both((x, s) => {
          const gr = g.createLinearGradient(x, 0, x + s * size * 1.6, 0);
          gr.addColorStop(0, col); gr.addColorStop(1, A.rgb(A.hex(accent), 0));
          g.strokeStyle = gr; g.beginPath(); g.moveTo(x, tmid); g.lineTo(x + s * size * 1.6, tmid); g.stroke();
          g.fillStyle = col; g.beginPath(); g.moveTo(x, tmid - size * 0.1); g.lineTo(x + s * size * 0.1, tmid); g.lineTo(x, tmid + size * 0.1); g.lineTo(x - s * size * 0.1, tmid); g.fill();
        });
        break;
      case 'brk':
        both((x, s) => { const h = asc * 0.5 + size * 0.2; g.beginPath(); g.moveTo(x + s * -size * 0.16, tmid - h); g.lineTo(x, tmid - h); g.lineTo(x, tmid + h); g.lineTo(x + s * -size * 0.16, tmid + h); g.stroke(); });
        break;
      case 'dia':
        both((x, s) => { const r = size * 0.13; g.beginPath(); g.moveTo(x, tmid - r); g.lineTo(x + r * 0.7, tmid); g.lineTo(x, tmid + r); g.lineTo(x - r * 0.7, tmid); g.closePath(); g.fill(); g.beginPath(); g.arc(x + s * size * 0.36, tmid, r * 0.35, 0, TAU); g.fill(); });
        break;
      case 'star': case 'sparkle':
        both((x, s) => { star4(g, x, tmid, size * 0.2); g.fill(); star4(g, x + s * size * 0.42, tmid - size * 0.22, size * 0.1); g.fill(); });
        if (deco === 'sparkle') { star4(g, tx1 - size * 0.3, capTop - size * 0.12, size * 0.12); g.fill(); }
        break;
      case 'chev':
        both((x, s) => { for (let k = 0; k < 2; k++) { const xx = x + s * k * size * 0.22; g.beginPath(); g.moveTo(xx + s * size * 0.12, tmid - size * 0.2); g.lineTo(xx - s * size * 0.04, tmid); g.lineTo(xx + s * size * 0.12, tmid + size * 0.2); g.stroke(); } });
        break;
      case 'halo':
        g.lineWidth = Math.max(1, size * 0.06);
        g.beginPath(); g.ellipse(cx, capTop - size * 0.06, size * 0.9, size * 0.24, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
        break;
      case 'under':
        g.beginPath(); g.moveTo(tx0 + size * 0.2, d.base + size * 0.2); g.quadraticCurveTo(cx, d.base + size * 0.48, tx1 - size * 0.1, d.base + size * 0.12); g.stroke();
        break;
      case 'dots':
        for (let x = tx0; x <= tx1; x += size * 0.32) { g.beginPath(); g.arc(x, d.base + size * 0.26, size * 0.035, 0, TAU); g.fill(); }
        break;
      case 'tick':
        g.lineWidth = Math.max(1, size * 0.045);
        [[L, capTop - size * 0.12, 1, 1], [Rr, capTop - size * 0.12, -1, 1], [L, d.base + size * 0.12, 1, -1], [Rr, d.base + size * 0.12, -1, -1]].forEach(([x, y, sx, sy]) => { g.beginPath(); g.moveTo(x, y + sy * size * 0.22); g.lineTo(x, y); g.lineTo(x + sx * size * 0.22, y); g.stroke(); });
        break;
      case 'crown': {
        const w = size * 0.5, y = capTop - size * 0.24, x = cx;
        g.beginPath(); g.moveTo(x - w, y + size * 0.18); g.lineTo(x - w, y - size * 0.06); g.lineTo(x - w * 0.5, y + size * 0.06); g.lineTo(x, y - size * 0.16); g.lineTo(x + w * 0.5, y + size * 0.06); g.lineTo(x + w, y - size * 0.06); g.lineTo(x + w, y + size * 0.18); g.closePath(); g.fill();
        break;
      }
      case 'wing':
        both((x, s) => { for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x, tmid + size * 0.05); g.quadraticCurveTo(x + s * size * (0.5 + k * 0.25), tmid - size * (0.5 + k * 0.1), x + s * size * (0.95 + k * 0.28), tmid - size * (0.35 - k * 0.18)); g.stroke(); } });
        break;
      case 'drip': {
        g.fillStyle = d.o.dripc || col;
        d.boxes.forEach((b, i) => {
          if (A.hash(i * 7.7 + d.a.r) < 0.55) return;
          const x = d.ox + b.x + b.w * (0.3 + A.hash(i) * 0.4), y = d.base + size * 0.02, h = size * (0.18 + A.hash(i * 3) * 0.32), w = size * 0.07;
          g.beginPath(); g.moveTo(x - w, y); g.lineTo(x - w * 0.6, y + h); g.arc(x, y + h, w * 0.75, Math.PI, 0, true); g.lineTo(x + w, y); g.fill();
        });
        break;
      }
      case 'icicle':
        g.fillStyle = A.rgb(A.mix(A.hex(accent), [255, 255, 255], 0.6), 0.85);
        d.boxes.forEach((b, i) => {
          if (A.hash(i * 5.1) < 0.35) return;
          const x = d.ox + b.x + b.w * 0.5, y = d.base + size * 0.04, h = size * (0.18 + A.hash(i * 2.3) * 0.28);
          g.beginPath(); g.moveTo(x - size * 0.07, y); g.lineTo(x, y + h); g.lineTo(x + size * 0.07, y); g.fill();
        });
        break;
      case 'thorn':
        g.beginPath(); g.moveTo(tx0 - size * 0.2, d.base + size * 0.16); g.bezierCurveTo(cx - size, d.base + size * 0.36, cx + size, d.base - size * 0.02, tx1 + size * 0.2, d.base + size * 0.2); g.stroke();
        for (let k = 1; k < 7; k++) { const x = tx0 + (tx1 - tx0) * k / 7, y = d.base + size * 0.16 + Math.sin(k * 1.7) * size * 0.06; g.beginPath(); g.moveTo(x, y); g.lineTo(x + size * 0.08, y - size * 0.14); g.lineTo(x + size * 0.12, y); g.fill(); }
        break;
      case 'petal':
        both((x, s) => { for (let k = 0; k < 5; k++) { const an = (k / 5) * TAU; g.beginPath(); g.ellipse(x + Math.cos(an) * size * 0.1, tmid + Math.sin(an) * size * 0.1, size * 0.1, size * 0.05, an, 0, TAU); g.fill(); } });
        break;
      case 'flake':
        both((x) => { for (let k = 0; k < 3; k++) { const an = (k / 3) * Math.PI; g.beginPath(); g.moveTo(x - Math.cos(an) * size * 0.18, tmid - Math.sin(an) * size * 0.18); g.lineTo(x + Math.cos(an) * size * 0.18, tmid + Math.sin(an) * size * 0.18); g.stroke(); } });
        break;
      case 'moon':
        both((x, s) => { g.beginPath(); g.arc(x, tmid, size * 0.18, 0, TAU); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x + s * size * 0.08, tmid - size * 0.05, size * 0.16, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; });
        break;
      case 'trail':
        for (let k = 0; k < 4; k++) {
          const y = tmid - size * 0.3 + k * size * 0.2, len = size * (1.2 + k * 0.4);
          const gr = g.createLinearGradient(L - len, y, L, y); gr.addColorStop(0, A.rgb(A.hex(accent), 0)); gr.addColorStop(1, col);
          g.strokeStyle = gr; g.beginPath(); g.moveTo(L - len, y); g.lineTo(L, y); g.stroke();
        }
        break;
      case 'const': {
        const pts = d.boxes.filter((b, i) => i % 2 === 0).map((b, i) => [d.ox + b.x + b.w / 2, capTop - size * (0.1 + A.hash(i * 4.3) * 0.32)]);
        g.lineWidth = Math.max(1, size * 0.025); g.globalAlpha = 0.7;
        g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
        g.globalAlpha = 1;
        pts.forEach((p) => { star4(g, p[0], p[1], size * 0.09); g.fill(); });
        break;
      }
      case 'rays':
        both((x, s) => { for (let k = -2; k <= 2; k++) { const an = k * 0.3; g.beginPath(); g.moveTo(x, tmid); g.lineTo(x + s * Math.cos(an) * size * 0.7, tmid + Math.sin(an) * size * 0.7); g.stroke(); } });
        break;
      case 'eye':
        both((x) => { g.beginPath(); g.moveTo(x - size * 0.26, tmid); g.quadraticCurveTo(x, tmid - size * 0.22, x + size * 0.26, tmid); g.quadraticCurveTo(x, tmid + size * 0.22, x - size * 0.26, tmid); g.stroke(); g.beginPath(); g.arc(x, tmid, size * 0.07, 0, TAU); g.fill(); });
        break;
      case 'err':
        g.font = '700 ' + Math.round(size * 0.8) + 'px "Space Mono", monospace'; g.textBaseline = 'alphabetic';
        g.fillStyle = '#ff3d8b'; g.textAlign = 'right'; g.fillText('<', L + size * 0.1, d.base); g.textAlign = 'left'; g.fillText('/>', Rr - size * 0.1, d.base);
        break;
      case 'leaf':
        both((x, s) => { g.beginPath(); g.moveTo(x + s * size * 0.1, tmid + size * 0.1); g.quadraticCurveTo(x - s * size * 0.2, tmid - size * 0.3, x - s * size * 0.55, tmid - size * 0.12); g.quadraticCurveTo(x - s * size * 0.2, tmid + size * 0.05, x + s * size * 0.1, tmid + size * 0.1); g.fill(); g.beginPath(); g.moveTo(x + s * size * 0.1, tmid + size * 0.1); g.quadraticCurveTo(x + s * size * 0.6, tmid + size * 0.05, x + s * size * 1.2, tmid + size * 0.2); g.stroke(); });
        break;
      case 'horn':
        both((x, s) => { g.beginPath(); g.moveTo(x, tmid + size * 0.22); g.quadraticCurveTo(x + s * size * 0.15, tmid - size * 0.4, x - s * size * 0.35, tmid - size * 0.7); g.quadraticCurveTo(x - s * size * 0.02, tmid - size * 0.3, x - s * size * 0.12, tmid + size * 0.22); g.fill(); });
        break;
      case 'crack':
        g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1, size * 0.035);
        g.beginPath(); g.moveTo(tx0 + (tx1 - tx0) * 0.38, capTop + size * 0.08); g.lineTo(tx0 + (tx1 - tx0) * 0.45, tmid - size * 0.2); g.lineTo(tx0 + (tx1 - tx0) * 0.41, tmid + size * 0.05); g.lineTo(tx0 + (tx1 - tx0) * 0.5, tmid + size * 0.7); g.stroke();
        g.beginPath(); g.moveTo(tx0 + (tx1 - tx0) * 0.45, tmid - size * 0.2); g.lineTo(tx0 + (tx1 - tx0) * 0.6, tmid - size * 0.35); g.stroke();
        break;
      case 'inf':
        both((x, s) => { const r = size * 0.13; g.beginPath(); g.ellipse(x - r, tmid, r, r * 0.7, 0, 0, TAU); g.ellipse(x + r, tmid, r, r * 0.7, 0, 0, TAU); g.stroke(); });
        break;
      case 'ring':
        g.globalAlpha = 0.7; g.lineWidth = Math.max(1, size * 0.04);
        g.globalAlpha = 0.5;
        g.beginPath(); g.ellipse(cx, tmid, (tx1 - tx0) * 0.56, asc * 0.5 + size * 0.24, -0.05, 0, TAU); g.stroke(); g.globalAlpha = 1;
        break;
      case 'load': {
        const y = d.base + size * 0.12, w = (tx1 - tx0) * 0.8, x0 = cx - w / 2, bh = size * 0.13;
        g.lineWidth = Math.max(1, size * 0.04); g.strokeRect(x0, y, w, bh);
        g.fillRect(x0 + 2, y + 2, w * 0.97 - 4, Math.max(1, bh - 4));
        break;
      }
      case 'lamp': {
        const y = capTop - size * 0.4;
        g.beginPath(); g.moveTo(cx, y - size * 0.3); g.lineTo(cx, y - size * 0.12); g.stroke();
        g.beginPath(); g.moveTo(cx - size * 0.14, y - size * 0.12); g.lineTo(cx + size * 0.14, y - size * 0.12); g.lineTo(cx + size * 0.1, y + size * 0.16); g.lineTo(cx - size * 0.1, y + size * 0.16); g.closePath(); g.stroke();
        star4(g, cx, y + size * 0.02, size * 0.08); g.fill();
        both((x, s) => { const gr = g.createLinearGradient(x, 0, x + s * size * 2, 0); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = gr; g.beginPath(); g.moveTo(x, tmid); g.lineTo(x + s * size * 2, tmid); g.stroke(); });
        break;
      }
      case 'cursor': break;
    }
  }

  // ---------- draw ----------
  let scratch = null;
  A.onWipe(() => { cache.clear(); scratch = null; });
  const scr = (w, h) => {
    if (!scratch) scratch = mkCanvas(w, h);
    if (scratch.width < w || scratch.height < h) { scratch.width = Math.max(scratch.width, w); scratch.height = Math.max(scratch.height, h); }
    const g = scratch.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.clearRect(0, 0, w, h);
    return g;
  };
  const get = (a, px) => {
    const k = a.id + ':' + px + ':' + fontV;
    let c = cache.get(k);
    if (!c) {
      if (cache.size > 40) cache.clear();
      c = build(a, px);
      cache.set(k, c);
    }
    return c;
  };

  // letter offsets for per-letter motion
  function letterFx(anim, i, n, t, size) {
    const r = { dx: 0, dy: 0, a: 1, rot: 0, flip: 0 };
    switch (anim) {
      case 'wave': r.dy = Math.sin(t * 2.4 - i * 0.55) * size * 0.07; break;
      case 'wave2': r.dy = Math.sin(t * 4 - i * 0.7) * size * 0.1; break;
      case 'bob': r.dy = Math.sin(t * 2 + i * 0.9) * size * 0.05; break;
      case 'hop': { const ph = (t * 1.2 - i * 0.12) % 2; r.dy = ph < 0.3 ? -Math.sin(ph / 0.3 * Math.PI) * size * 0.16 : 0; break; }
      case 'drift': r.dx = Math.sin(t * 0.8 + i * 1.3) * size * 0.05; r.dy = Math.cos(t * 0.7 + i * 0.9) * size * 0.05; break;
      case 'fall': { const ph = (t * 0.35 + A.hash(i) ) % 1; r.dy = ph * size * 0.25; r.a = 1 - Math.max(0, ph - 0.6) / 0.4 * 0.6; break; }
      case 'shake': r.dx = (A.hash(Math.floor(t * 18) + i * 13) - 0.5) * size * 0.06; r.dy = (A.hash(Math.floor(t * 18) * 3 + i) - 0.5) * size * 0.06; break;
      case 'crackle': if (A.hash(Math.floor(t * 9) + i * 7) > 0.85) { r.dy = -size * 0.05; r.a = 1.15; } break;
      case 'blink': r.a = 0.55 + 0.45 * Math.max(0, Math.sin(t * 2.2 + i * 1.9)); break;
      case 'push': { const k = Math.pow(Math.max(0, Math.sin(t * 0.9)), 6); r.dx = (i + 0.5 - n / 2) * size * 0.045 * k; break; }
      case 'pull': { const k = Math.pow(Math.max(0, Math.sin(t * 0.9)), 6); r.dx = (n / 2 - i - 0.5) * size * 0.12 * k; break; }
      case 'flip': { const on = Math.floor(t / 2.4) % 2; r.flip = (i % 2) === on ? 1 : 0; break; }
      case 'tick': r.dy = Math.floor(t) % n === i ? -size * 0.06 : 0; break;
    }
    return r;
  }
  const PER_LETTER = { wave: 1, wave2: 1, bob: 1, hop: 1, drift: 1, fall: 1, shake: 1, crackle: 1, blink: 1, pull: 1, flip: 1, tick: 1 };

  // x,y: centre of the title's baseline area in screen px; px: nominal size
  // vertical extent of a plate drawn with its baseline at 0: [top, bottom] in px
  P.extent = (a, px) => { const c = get(a, Math.max(8, Math.round(px))); return [-(c.oy + c.base), c.EH - c.oy - c.base]; };
  P.width = (a, px) => get(a, Math.max(8, Math.round(px))).tw;
  P.draw = (ctx, a, x, y, px, t, alpha = 1, opt = {}) => {
    px = Math.max(8, Math.round(px));
    const c = get(a, px);
    const st = c.st, anim = st.anim, o = st.o;
    const x0 = Math.round(x - c.EW / 2), y0 = Math.round(y - c.oy - c.base);
    ctx.save();
    ctx.globalAlpha = alpha;
    // optional reveal: letters appear one by one (cutscene)
    const rev = opt.reveal === undefined ? 1 : opt.reveal;
    ctx.globalAlpha = alpha * A.clamp(rev * 1.6 - 0.3, 0, 1);
    ctx.drawImage(c.extra, x0, y0);
    const tx = x0 + c.ox, ty = y0 + c.oy;
    // glow
    let gA = 0.85;
    if (anim === 'pulse' || anim === 'nova') gA = 0.55 + 0.45 * Math.sin(t * (anim === 'nova' ? 4 : 2.2)) ** 2;
    if (anim === 'breathe') gA = 0.65 + 0.3 * Math.sin(t * 1.4);
    let flick = 1;
    if (anim === 'flicker') flick = A.hash(Math.floor(t * 14)) > 0.94 ? 0.55 : A.hash(Math.floor(t * 14) + 3) > 0.9 ? 0.8 : 1;
    if (anim === 'glitch' || anim === 'glitch-lite') flick = A.hash(Math.floor(t * 10)) > 0.95 ? 0.6 : 1;
    if (c.glowC) { ctx.globalAlpha = alpha * gA * flick * A.clamp(rev, 0, 1); ctx.drawImage(c.glowC, tx, ty); }
    // which text image: animated fills are coloured per frame from the mask
    let img = c.text;
    if (st.fill === 'rainbow' || st.fill === 'hue') {
      const g = scr(c.W, c.H);
      g.drawImage(c.mask, 0, 0);
      g.globalCompositeOperation = 'source-in';
      const gr = g.createLinearGradient(0, 0, c.W, 0);
      if (st.fill === 'rainbow') for (let k = 0; k <= 6; k++) gr.addColorStop(k / 6, A.hsl(t * 80 + k * 60, 90, 70));
      else { const h = o.hue || [150, 280]; for (let k = 0; k <= 4; k++) gr.addColorStop(k / 4, A.hsl(A.lerp(h[0], h[1], (Math.sin(t * 0.8 + k * 1.2) + 1) / 2), 85, 72)); }
      g.fillStyle = gr; g.fillRect(0, 0, c.W, c.H);
      img = scratch;
    }
    // ghost copies
    if (anim === 'ghost') {
      for (let k = 1; k <= 2; k++) { ctx.globalAlpha = alpha * 0.22 / k; ctx.drawImage(img, 0, 0, c.W, c.H, tx + Math.sin(t * 1.3 + k) * c.size * 0.18 * k, ty - k * c.size * 0.05, c.W, c.H); }
    }
    // chromatic split
    if (anim === 'glitch' || anim === 'glitch-lite') {
      const amp = anim === 'glitch' ? 1 : 0.45;
      const j = A.hash(Math.floor(t * 12)) > 0.7 ? c.size * 0.12 * amp : c.size * 0.03 * amp;
      ctx.globalCompositeOperation = 'lighter';
      const tint = (col) => { const g = scr(c.W, c.H); g.drawImage(c.mask, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.W, c.H); return scratch; };
      ctx.globalAlpha = alpha * 0.7; ctx.drawImage(tint('#ff2a6a'), 0, 0, c.W, c.H, tx - j, ty, c.W, c.H);
      ctx.globalAlpha = alpha * 0.7; ctx.drawImage(tint('#2affe8'), 0, 0, c.W, c.H, tx + j, ty, c.W, c.H);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = alpha * flick;
    const n = c.boxes.length;
    if (anim === 'heat') {
      const sl = Math.max(2, Math.round(c.size * 0.12));
      for (let yy = 0; yy < c.H; yy += sl) ctx.drawImage(img, 0, yy, c.W, sl, tx + Math.sin(t * 5 + yy * 0.15) * c.size * 0.05, ty + yy, c.W, sl);
    } else if (PER_LETTER[anim] || rev < 1) {
      const hh = c.H;
      for (let i = 0; i < n; i++) {
        const b = c.boxes[i];
        const lf = letterFx(anim, i, n, t, c.size);
        const la = rev < 1 ? A.clamp(rev * (n + 3) - i, 0, 1) : 1;
        if (la <= 0) continue;
        const ml = i && c.mg ? c.mg : c.size * 0.25, mr = i < n - 1 && c.mg ? c.mg : c.size * 0.25, sx = Math.max(0, b.x - ml), sw = Math.min(c.W - sx, b.w + ml + mr);
        ctx.globalAlpha = alpha * flick * Math.min(1, lf.a) * la;
        const dy = lf.dy + (1 - la) * c.size * 0.3;
        if (lf.flip) {
          ctx.save(); ctx.translate(tx + sx + sw / 2 + lf.dx, ty + c.base - c.asc * 0.5 + dy); ctx.scale(1, -1);
          ctx.drawImage(img, sx, 0, sw, hh, -sw / 2, -(c.base - c.asc * 0.5), sw, hh);
          ctx.restore();
        } else ctx.drawImage(img, sx, 0, sw, hh, tx + sx + lf.dx, ty + dy, sw, hh);
      }
    } else {
      let s = 1;
      if (anim === 'nova') s = 1 + Math.pow(Math.max(0, Math.sin(t * 2)), 12) * 0.08;
      if (s !== 1) { ctx.save(); ctx.translate(tx + c.W / 2, ty + c.base); ctx.scale(s, s); ctx.drawImage(img, -c.W / 2, -c.base); ctx.restore(); }
      else ctx.drawImage(img, tx, ty);
    }
    // shimmer sweep
    if (anim === 'shimmer' || anim === 'nova') {
      const ph = ((t * 0.45) % 1.6) - 0.3;
      if (ph > -0.2 && ph < 1.2) {
        const g = scr(c.W, c.H);
        g.drawImage(c.mask, 0, 0);
        g.globalCompositeOperation = 'source-in';
        const bx = ph * c.W;
        const gr = g.createLinearGradient(bx - c.size, 0, bx + c.size, c.H);
        gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(0, 0, c.W, c.H);
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha * 0.7;
        ctx.drawImage(scratch, 0, 0, c.W, c.H, tx, ty, c.W, c.H);
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    // blinking cursor
    if (st.deco === 'cursor' && Math.floor(t * 2) % 2 === 0) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(tx + c.pad + c.tw + c.size * 0.12, ty + c.base - c.asc, c.size * 0.42, c.asc + c.size * 0.08);
    }
    ctx.restore();
  };

  // height above the feet where an aura's title floats (world units)
  P.anchorZ = (a, inst) => {
    if (inst && inst.sig && inst.sig.plateZ !== undefined) return typeof inst.sig.plateZ === 'function' ? inst.sig.plateZ(inst) : inst.sig.plateZ;
    return [5.9, 6, 6.2, 6.5, 7, 7.6, 8.4, 9.4, 10.4][a.tier] || 6;
  };
  P.sizeFor = (a, zoom) => A.clamp(zoom * 0.82, 12, 28) * (0.82 + a.tier * 0.055);

  // in-world: project the anchor above the wearer to screen pixels
  P.world = (ctx, a, inst, host, t) => {
    const cam = R.cam;
    const z = host.z + P.anchorZ(a, inst);
    const bx = host.x, by = R.by(host.y, z);
    const sx = R.W / 2 + (bx - cam.x) * cam.zoom + (cam.sx || 0);
    const sy = R.H / 2 + (by - cam.y * R.S) * cam.zoom + (cam.sy || 0);
    if (sx < -200 || sx > R.W + 200 || sy < -100 || sy > R.H + 200) return;
    P.draw(ctx, a, sx, sy, P.sizeFor(a, cam.zoom), t, 1);
  };
})();
