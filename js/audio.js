'use strict';
/* Aurafall — every sound is synthesised with WebAudio (no files): UI ticks, reveal chords,
   cutscene drones, booms, heartbeats and a slow generative ambient score that follows the biome. */
(function () {
  const A = window.A;
  const AU = (A.Audio = { ready: false, vol: { master: 0.7, sfx: 0.8, music: 0.45 } });
  let ac = null, master, sfxG, musG, rev, revG, noiseBuf;

  AU.init = () => {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) { return; }
    master = ac.createGain(); master.connect(ac.destination);
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    comp.connect(master);
    sfxG = ac.createGain(); sfxG.connect(comp);
    musG = ac.createGain(); musG.connect(comp);
    // reverb
    rev = ac.createConvolver();
    const len = ac.sampleRate * 2.6, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    rev.buffer = ir;
    revG = ac.createGain(); revG.gain.value = 0.35;
    rev.connect(revG); revG.connect(comp);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    AU.ready = true;
    AU.applyVol();
    AU.musicStart();
  };
  AU.applyVol = () => {
    if (!ac) return;
    master.gain.value = AU.vol.master;
    sfxG.gain.value = AU.vol.sfx;
    musG.gain.value = AU.vol.music * 0.9;
  };

  const now = () => ac.currentTime;
  function env(g, t, a, peak, d, sus = 0, rel = 0.1) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, sus || 0.0001), t + a + d);
    if (sus) g.gain.exponentialRampToValueAtTime(0.0001, t + a + d + rel);
  }
  function tone(freq, t, dur, type = 'sine', vol = 0.2, opt = {}) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (opt.to) o.frequency.exponentialRampToValueAtTime(opt.to, t + dur);
    if (opt.detune) o.detune.value = opt.detune;
    let node = o;
    if (opt.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opt.lp; o.connect(f); node = f; }
    node.connect(g);
    g.connect(opt.dest || sfxG);
    if (opt.rev) { const rg = ac.createGain(); rg.gain.value = opt.rev; g.connect(rg); rg.connect(rev); }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + (opt.a || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function noise(t, dur, vol, filt = 'bandpass', f0 = 1000, f1 = null, q = 1, opt = {}) {
    const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = ac.createBiquadFilter(); f.type = filt; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ac.createGain();
    s.connect(f); f.connect(g); g.connect(opt.dest || sfxG);
    if (opt.rev) { const rg = ac.createGain(); rg.gain.value = opt.rev; g.connect(rg); rg.connect(rev); }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + (opt.a || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

  AU.sfx = (name, arg) => {
    if (!AU.ready) return;
    const t = now();
    switch (name) {
      case 'tick': tone(1100 + (arg || 0) * 40, t, 0.04, 'triangle', 0.06); break;
      case 'ui': tone(1800, t, 0.03, 'sine', 0.05); tone(2600, t + 0.01, 0.03, 'sine', 0.03); break;
      case 'hover': tone(2200, t, 0.02, 'sine', 0.015); break;
      case 'open': noise(t, 0.18, 0.06, 'bandpass', 400, 2400, 1.5); tone(660, t, 0.12, 'sine', 0.04); break;
      case 'close': noise(t, 0.14, 0.05, 'bandpass', 2000, 400, 1.5); break;
      case 'pickup': tone(N(84), t, 0.12, 'sine', 0.09, { rev: 0.3 }); tone(N(91), t + 0.07, 0.18, 'sine', 0.08, { rev: 0.3 }); break;
      case 'coin': tone(1600, t, 0.08, 'square', 0.03, { lp: 4000 }); tone(2400, t + 0.05, 0.14, 'square', 0.03, { lp: 4000 }); break;
      case 'craft':
        noise(t, 0.08, 0.2, 'bandpass', 3000, 800, 3); tone(320, t, 0.25, 'triangle', 0.12, { to: 180 });
        noise(t + 0.22, 0.08, 0.16, 'bandpass', 3200, 900, 3); tone(340, t + 0.22, 0.25, 'triangle', 0.1, { to: 190 });
        [0, 4, 7, 12].forEach((s, i) => tone(N(76 + s), t + 0.45 + i * 0.06, 0.6, 'sine', 0.06, { rev: 0.5 }));
        break;
      case 'brew':
        for (let i = 0; i < 8; i++) tone(300 + Math.random() * 500, t + i * 0.05, 0.08, 'sine', 0.05, { to: 900 + Math.random() * 600 });
        [0, 7, 12].forEach((s, i) => tone(N(72 + s), t + 0.45 + i * 0.07, 0.5, 'sine', 0.06, { rev: 0.5 }));
        break;
      case 'drink': for (let i = 0; i < 4; i++) tone(220 + i * 40, t + i * 0.09, 0.08, 'sine', 0.08, { to: 160 }); tone(N(88), t + 0.4, 0.5, 'sine', 0.05, { rev: 0.6 }); break;
      case 'equip': [0, 7, 12].forEach((s, i) => tone(N(79 + s), t + i * 0.04, 0.3, 'triangle', 0.05, { rev: 0.4 })); break;
      case 'deny': tone(200, t, 0.12, 'square', 0.04, { lp: 900 }); tone(150, t + 0.08, 0.16, 'square', 0.04, { lp: 900 }); break;
      case 'heartbeat': tone(62, t, 0.16, 'sine', 0.55, { to: 38 }); tone(58, t + 0.2, 0.14, 'sine', 0.35, { to: 36 }); break;
      case 'boom':
        tone(90, t, 1.6, 'sine', 0.7, { to: 28 });
        noise(t, 1.2, 0.35, 'lowpass', 1200, 80, 0.7, { rev: 0.5 });
        break;
      case 'whoosh': noise(t, arg || 0.9, 0.22, 'bandpass', 200, 3500, 2, { a: (arg || 0.9) * 0.8 }); break;
      case 'shimmer': for (let i = 0; i < 14; i++) tone(N(84 + SCALE[Math.floor(Math.random() * SCALE.length)]), t + i * 0.045, 0.6, 'sine', 0.035, { rev: 0.8 }); break;
      case 'glitch': for (let i = 0; i < 10; i++) tone(80 + Math.random() * 1600, t + i * 0.03, 0.03, 'square', 0.05, { lp: 3000 }); break;
      // for the filmed cutscenes: a lamp going out, ground tearing, a landing, a rising rush
      case 'snuff': { const k = Math.max(0.25, 1 - (arg || 0) / 40); noise(t, 0.16, 0.14 * k, 'bandpass', 2400, 500, 1.2, { rev: 0.3 }); tone(210, t, 0.2, 'sine', 0.12 * k, { to: 70, rev: 0.3 }); break; }
      case 'rip': noise(t, 0.9, 0.3, 'lowpass', 900, 120, 0.8, { rev: 0.3 }); for (let i = 0; i < 5; i++) noise(t + i * 0.09 + Math.random() * 0.05, 0.08, 0.2, 'bandpass', 700 + Math.random() * 900, 200, 1.5); tone(64, t, 0.8, 'sine', 0.3, { to: 34 }); break;
      case 'slam': tone(92, t, 1.1, 'sine', 0.55, { to: 28 }); noise(t, 0.7, 0.35, 'lowpass', 1400, 80, 0.7, { rev: 0.5 }); noise(t + 0.02, 0.09, 0.2, 'highpass', 2400, 900, 1); break;
      case 'whistle': for (const [m, g] of [[73, 0.07], [76, 0.06], [80, 0.055], [85, 0.03]]) { tone(N(m) * 0.94, t, 0.16, 'triangle', g, { to: N(m), rev: 0.5 }); tone(N(m), t + 0.13, 1.15, 'triangle', g, { to: N(m) * 0.965, a: 0.04, lp: 4200, rev: 0.6 }); } noise(t, 1.2, 0.05, 'bandpass', 2600, 2100, 2.5, { a: 0.1, rev: 0.4 }); break;
      case 'chuff': noise(t, 0.17, 0.2 * (arg === undefined ? 1 : arg), 'lowpass', 1100, 190, 0.8, { rev: 0.2 }); tone(62, t, 0.12, 'sine', 0.16 * (arg === undefined ? 1 : arg), { to: 40 }); break;
      case 'swell': noise(t, 1.3, 0.24, 'bandpass', 160, 5200, 1.4, { a: 1.15 }); tone(70, t, 1.3, 'sawtooth', 0.09, { to: 420, lp: 1800, a: 1 }); break;
      case 'thunder': noise(t, 2.2, 0.35, 'lowpass', 600, 60, 0.6, { rev: 0.6 }); tone(55, t, 1.5, 'sine', 0.25, { to: 30 }); break;
      case 'blip': tone(arg || 600, t, 0.035, 'triangle', 0.035); break;
      case 'bless': [0, 4, 7, 11, 14].forEach((s, i) => tone(N(72 + s), t + i * 0.09, 1.4, 'sine', 0.06, { rev: 0.9 })); break;
      case 'quest': [0, 4, 7, 12, 16].forEach((s, i) => tone(N(76 + s), t + i * 0.07, 0.5, 'triangle', 0.05, { rev: 0.5 })); break;
      case 'cast': noise(t, 0.34, 0.14, 'bandpass', 500, 3800, 2, { a: 0.24 }); tone(900, t + 0.05, 0.3, 'sine', 0.02, { to: 2200 }); break;
      case 'plop': tone(420, t, 0.13, 'sine', 0.16, { to: 130 }); noise(t + 0.01, 0.16, 0.08, 'bandpass', 1500, 500, 1.5); break;
      case 'nibble': tone(300, t, 0.07, 'sine', 0.07, { to: 210 }); break;
      case 'bite': tone(N(76), t, 0.1, 'triangle', 0.12); tone(N(83), t + 0.08, 0.22, 'triangle', 0.13, { rev: 0.3 }); noise(t, 0.3, 0.13, 'bandpass', 1200, 420, 1.2); break;
      case 'hit': tone(N(72 + (arg || 0) * 2), t, 0.14, 'triangle', 0.1, { rev: 0.2 }); noise(t, 0.09, 0.06, 'bandpass', 900, 1600, 2); break;
      case 'perfect': [0, 7, 12].forEach((s, i) => tone(N(79 + (arg || 0) * 2 + s), t + i * 0.035, 0.24, 'triangle', 0.065, { rev: 0.4 })); break;
      case 'slip': tone(260, t, 0.16, 'triangle', 0.09, { to: 150 }); noise(t, 0.12, 0.07, 'bandpass', 700, 300, 1.5); break;
      case 'snap': noise(t, 0.06, 0.24, 'highpass', 3000, 1500, 1); tone(700, t, 0.3, 'triangle', 0.08, { to: 120 }); break;
      case 'splash': noise(t, 0.55, 0.22, 'bandpass', 1900, 420, 0.8, { rev: 0.2 }); tone(220, t, 0.2, 'sine', 0.12, { to: 90 }); break;
      case 'riftopen': tone(70, t, 1.8, 'sine', 0.35, { to: 40, rev: 0.4 }); noise(t, 1.3, 0.13, 'bandpass', 300, 4600, 3, { a: 0.9, rev: 0.5 }); [0, 1, 7, 8].forEach((s, i) => tone(N(64 + s), t + 0.35 + i * 0.12, 1.3, 'sine', 0.05, { rev: 1 })); break;
      case 'shard': tone(N(81 + SCALE[Math.min(SCALE.length - 1, (arg || 0) % SCALE.length)] + 12 * Math.min(1, Math.floor((arg || 0) / SCALE.length))), t, 0.22, 'sine', 0.09, { rev: 0.5 }); tone(3200, t, 0.05, 'triangle', 0.02); break;
      // the machine paying out: a bell that won't stop, and a run up the scale over it
      case 'jackpot': for (let i = 0; i < 26; i++) tone(N(i % 2 ? 91 : 88), t + i * 0.062, 0.09, 'square', 0.028, { lp: 5200, rev: 0.2 }); [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => tone(N(72 + s), t + 0.05 + i * 0.075, 0.7, 'triangle', 0.07, { rev: 0.5 })); break;
      case 'zap': tone(520, t, 0.28, 'sawtooth', 0.1, { to: 70, lp: 2200 }); noise(t, 0.2, 0.15, 'bandpass', 2600, 400, 1.5); break;
      case 'spike': noise(t, 0.16, 0.17, 'highpass', 2200, 900, 1); [0, 5, 11].forEach((s, i) => tone(N(84 + s), t + i * 0.02, 0.26, 'triangle', 0.035, { rev: 0.5 })); break;
      case 'biome': [0, 7, 14].forEach((s, i) => tone(N(60 + s), t + i * 0.25, 2.6, 'sine', 0.06, { a: 0.4, rev: 1 })); break;
    }
  };

  // reveal chord, grows with tier
  AU.reveal = (tier) => {
    if (!AU.ready) return;
    const t = now();
    const roots = [72, 74, 76, 69, 72, 62, 65, 67, 60];
    const root = roots[tier] || 72;
    const chord = tier < 3 ? [0, 4, 7] : tier < 5 ? [0, 4, 7, 11, 14] : [0, 7, 12, 16, 19, 23, 26];
    const n = Math.min(chord.length, 1 + tier);
    for (let i = 0; i < n; i++) {
      const f = N(root + chord[i]);
      tone(f, t + i * (tier < 3 ? 0.05 : 0.07), 0.9 + tier * 0.35, tier >= 4 ? 'sawtooth' : 'triangle', 0.05 + tier * 0.006, { lp: 1800 + tier * 500, rev: 0.4 + tier * 0.08, a: tier >= 4 ? 0.12 : 0.01 });
      if (tier >= 2) tone(f * 2, t + i * 0.07 + 0.02, 1.2 + tier * 0.3, 'sine', 0.03, { rev: 0.8 });
    }
    if (tier >= 4) { AU.sfx('shimmer'); tone(N(root - 24), t, 2.4, 'sine', 0.25, { a: 0.05 }); }
  };

  // cutscene drones & cues
  let drone = null;
  AU.cutscene = (cs) => {
    if (!AU.ready) return;
    AU.stopDrone();
    if (cs.kind === 'spark') return;
    const t = now();
    if (cs.kind === 'burst') { AU.sfx('whoosh', 0.6); return; }
    const base = cs.aura.tier >= 7 ? 41 : cs.aura.tier >= 5 ? 38 : 45;
    const hush = cs.film && cs.film.def.hush, top = hush || cs.climax; // a film can have it stop early, and be quiet before the end
    const g = ac.createGain(); g.gain.value = 0.0001; g.connect(sfxG);
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(180, t); f.frequency.exponentialRampToValueAtTime(2400, t + top); f.Q.value = 4;
    f.connect(g);
    const rg = ac.createGain(); rg.gain.value = 0.5; g.connect(rg); rg.connect(rev);
    const oscs = [];
    for (const [m, det, type] of [[base, -8, 'sawtooth'], [base, 7, 'sawtooth'], [base + 7, 0, 'sawtooth'], [base + 12, 3, 'triangle'], [base - 12, 0, 'sine']]) {
      const o = ac.createOscillator(); o.type = type; o.frequency.value = N(m); o.detune.value = det;
      o.connect(f); o.start(t); oscs.push(o);
    }
    g.gain.linearRampToValueAtTime(0.11, t + Math.min(1.5, cs.climax * 0.5));
    drone = { g, oscs, end: t + top + 0.2 };
    g.gain.setValueAtTime(0.11, t + Math.max(0.5, top - 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + top + 0.25);
    oscs.forEach((o) => o.stop(t + top + 0.4));
    // whoosh before the climax
    const wt = Math.max(0, cs.climax - 1.0);
    const later = (d, fn) => setTimeout(() => { if (A.Cutscene.cur === cs && !cs.applied) fn(now()); }, d * 1000); // nothing more of it once it's been skipped
    if (!hush) later(wt, (n) => noise(n, 1.0, 0.25, 'bandpass', 200, 4000, 2, { a: 0.9 }));
    const sn = cs.sound || cs.sceneName;
    if (sn === 'storm') { [0.6, 1.8, 3.0].forEach((d) => d < cs.climax && later(d, (n) => noise(n, 1.8, 0.25, 'lowpass', 600, 60, 0.6, { rev: 0.6 }))); }
    if (sn === 'glitch' || sn === 'null' || sn === 'paradox') { for (let d = 0.4; d < cs.climax; d += 0.7) later(d, () => AU.sfx('glitch')); }
    if (sn === 'heaven' || sn === 'requiem' || sn === 'lastlight' || sn === 'legend') {
      [0, 4, 7, 12].forEach((s, i) => tone(N(60 + s), t + cs.sus + i * 0.3, cs.climax - cs.sus, 'sine', 0.05, { a: 1.2, rev: 1 }));
    }
    if (sn === 'clock') { for (let d = cs.sus; d < cs.climax - 0.3; d += Math.max(0.08, 0.5 - (d - cs.sus) * 0.08)) later(d, (n) => tone(2000, n, 0.03, 'square', 0.03, { lp: 3000 })); }
  };
  AU.stopDrone = () => {
    if (!drone || !ac) return;
    const t = now();
    try {
      drone.g.gain.cancelScheduledValues(t);
      drone.g.gain.setValueAtTime(Math.max(0.0001, drone.g.gain.value), t);
      drone.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      drone.oscs.forEach((o) => { try { o.stop(t + 0.3); } catch (e) { /* already stopped */ } });
    } catch (e) { /* ignore */ }
    drone = null;
  };
  A.on('csClimax', (cs) => {
    if (!AU.ready) return;
    AU.stopDrone();
    if (cs.kind !== 'spark') AU.sfx('boom');
    AU.reveal(cs.aura.tier);
  });

  // ---------- generative ambient music ----------
  const MOODS = {
    day: { root: 60, chords: [[0, 4, 7, 14], [5, 9, 12, 16], [7, 11, 14, 19], [9, 12, 16, 19]], bright: 1 },
    night: { root: 57, chords: [[0, 3, 7, 10], [5, 8, 12, 15], [3, 7, 10, 14], [-2, 2, 5, 9]], bright: 0.6 },
    windy: { root: 62, chords: [[0, 5, 7, 12], [2, 7, 9, 14], [-3, 2, 4, 9]], bright: 0.9 },
    rain: { root: 55, chords: [[0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5, 9]], bright: 0.5 },
    snow: { root: 64, chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16]], bright: 0.8 },
    sand: { root: 58, chords: [[0, 1, 5, 7], [0, 3, 7, 8], [-2, 1, 5, 7]], bright: 0.7 },
    starfall: { root: 64, chords: [[0, 4, 7, 11, 14], [5, 9, 12, 16], [2, 5, 9, 12]], bright: 1 },
    aurora: { root: 61, chords: [[0, 4, 7, 11], [2, 6, 9, 13], [-1, 4, 7, 11]], bright: 0.9 },
    crimson: { root: 53, chords: [[0, 3, 6, 9], [1, 4, 8], [0, 3, 7, 11]], bright: 0.4 },
    dream: { root: 65, chords: [[0, 4, 7, 11, 14], [5, 9, 12, 16, 19], [-3, 0, 4, 7, 11]], bright: 1 },
    hollow: { root: 50, chords: [[0, 3, 6, 9], [1, 4, 7, 10], [0, 6]], bright: 0.3 },
    fracture: { root: 54, chords: [[0, 1, 6, 7], [0, 5, 6, 11], [2, 3, 8]], bright: 0.6 },
    cosmic: { root: 52, chords: [[0, 2, 4, 6, 8], [1, 3, 5, 7, 9], [0, 4, 8, 12]], bright: 0.8 },
  };
  let musTimer = null, chordIdx = 0;
  AU.musicStart = () => {
    if (musTimer) return;
    const step = () => {
      if (!AU.ready) return;
      const mood = MOODS[(A.Biomes && A.Biomes.active()) || 'day'] || MOODS.day;
      const t = now() + 0.05;
      const ch = mood.chords[chordIdx++ % mood.chords.length];
      const vol = 0.022;
      ch.forEach((s, i) => {
        const f = N(mood.root + s - 12 + (i > 2 ? 12 : 0));
        tone(f, t + i * 0.12, 6.5, 'sine', vol, { a: 2.2, dest: musG, rev: 0.6 });
        tone(f * 1.003, t + i * 0.12, 6.5, 'triangle', vol * 0.35, { a: 2.5, dest: musG, lp: 900 + mood.bright * 600 });
      });
      tone(N(mood.root - 24 + ch[0]), t, 7, 'sine', 0.03, { a: 2, dest: musG });
      // sparse bell melody
      for (let i = 0; i < 3; i++) {
        if (Math.random() < 0.55) {
          const s = SCALE[Math.floor(Math.random() * 7)];
          tone(N(mood.root + 12 + s + (mood.bright < 0.5 ? -12 : 0)), t + 1.2 + i * 1.4 + Math.random() * 0.5, 2.2, 'sine', 0.018, { dest: musG, rev: 0.9 });
        }
      }
      if (A.Biomes && A.Biomes.st.w.windy > 0.3) noise(t, 6, 0.012, 'bandpass', 300, 900, 0.8, { dest: musG, a: 2 });
      if (A.Biomes && A.Biomes.st.w.rain > 0.3) noise(t, 6.5, 0.02, 'highpass', 2000, null, 0.5, { dest: musG, a: 1.5 });
    };
    step();
    musTimer = setInterval(step, 6000);
  };
})();
