'use strict';
/* Aurafall — hand-drawn vector icons (canvas) for gloves, potions and materials.
   Everything draws in a 100x100 unit box, scaled to the target size. */
(function () {
  const A = window.A, TAU = Math.PI * 2;
  const I = (A.Icons = {});
  const SKIN = '#a3a2a5';

  const rr = (c, x, y, w, h, r) => {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  };
  const starPath = (c, cx, cy, r1, r2, n, rot = -Math.PI / 2) => {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? r2 : r1, a = rot + (i / (n * 2)) * TAU;
      i ? c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    c.closePath();
  };
  const sparkle = (c, x, y, s, col, a = 1) => {
    c.save();
    c.globalAlpha *= a;
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s);
    c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s);
    c.fill();
    c.restore();
  };
  const glow = (c, x, y, r, col, a) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, A.rgb(col, a)); g.addColorStop(0.5, A.rgb(col, a * 0.35)); g.addColorStop(1, A.rgb(col, 0));
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const rainbow = (t, off = 0) => A.toHex(A.hslRgb((t * 80 + off) % 360, 85, 70));
  const lin = (c, x0, y0, x1, y1, stops) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    return g;
  };
  const shade = (hex, k) => A.toHex(A.mul(A.hex(hex), k));
  const OUT = '#14111c';

  // ================= GLOVES =================
  const FINGERS = [ // x, top, width
    [31.5, 17, 10.5], [43.5, 9, 11], [55.5, 11, 11], [67, 21, 10],
  ];
  function handPath(c) {
    c.beginPath();
    c.moveTo(25, 78);
    c.bezierCurveTo(23, 64, 22, 52, 26, 42);
    c.quadraticCurveTo(28, 37, 34, 37);
    c.lineTo(68, 37);
    c.quadraticCurveTo(75, 38, 76, 46);
    c.bezierCurveTo(77, 58, 76, 68, 74, 78);
    c.closePath();
  }
  function fingerPath(c, f, claw) {
    const [x, top, w] = f;
    rr(c, x - w / 2, top, w, 46 - top, w / 2);
    if (claw) {
      c.moveTo(x - w / 2 + 1.5, top + 4);
      c.lineTo(x, top - 7);
      c.lineTo(x + w / 2 - 1.5, top + 4);
      c.closePath();
    }
  }
  function thumbPath(c) {
    c.save();
    c.translate(29, 70);
    c.rotate(-0.62);
    rr(c, -6.5, -26, 13, 28, 6.5);
    c.restore();
  }

  I.glove = (c, s, g, t = 0) => {
    const ic = g.i;
    const main = ic.c, dark = ic.c2, trim = g.rainbow ? rainbow(t, 0) : ic.trim;
    const style = g.style;
    c.save();
    c.scale(s / 100, s / 100);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    // aura behind
    if (ic.gem || g.rainbow) glow(c, 50, 52, 48, g.rainbow ? rainbow(t, 40) : ic.gem || trim, 0.35 + 0.1 * Math.sin(t * 2));
    // drop shadow
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.beginPath(); c.ellipse(52, 96, 26, 3.5, 0, 0, TAU); c.fill();

    const bodyGrad = lin(c, 20, 10, 80, 90, [[0, shade(main, 1.18)], [0.55, main], [1, shade(main, 0.72)]]);
    const fingerCol = style === 'wrap' ? SKIN : null;

    // thumb
    c.save();
    thumbPath(c);
    c.fillStyle = fingerCol ? lin(c, 10, 30, 30, 60, [[0, '#c4c3c6'], [1, '#8b8a8e']]) : bodyGrad;
    c.fill();
    c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
    c.restore();
    if (style === 'claw') { // thumb claw
      c.save(); c.translate(29, 70); c.rotate(-0.62);
      c.beginPath(); c.moveTo(-5, -23); c.lineTo(0, -33); c.lineTo(5, -23); c.closePath();
      c.fillStyle = trim; c.fill(); c.lineWidth = 2; c.strokeStyle = OUT; c.stroke();
      c.restore();
    }

    // fingers
    if (style === 'mitt') {
      c.beginPath();
      rr(c, 26, 12, 48, 40, 18);
      c.fillStyle = bodyGrad; c.fill();
      c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
      // finger hint seams
      c.strokeStyle = A.rgb(dark, 0.7); c.lineWidth = 1.4;
      [[38, 18], [50, 15], [62, 18]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x, y + 18); c.stroke(); });
    } else {
      FINGERS.forEach((f, i) => {
        fingerPath(c, f, style === 'claw');
        if (fingerCol) c.fillStyle = lin(c, f[0] - 5, f[1], f[0] + 5, 46, [[0, '#c4c3c6'], [1, '#8b8a8e']]);
        else c.fillStyle = bodyGrad;
        c.fill();
        c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
        const [x, top, w] = f;
        if (style === 'claw') {
          c.beginPath(); c.moveTo(x - w / 2 + 1.5, top + 4); c.lineTo(x, top - 7); c.lineTo(x + w / 2 - 1.5, top + 4); c.closePath();
          c.fillStyle = trim; c.fill(); c.lineWidth = 2; c.strokeStyle = OUT; c.stroke();
        }
        if (style === 'gauntlet' || style === 'claw') {
          // armour segments
          const seg = (46 - top - 4) / 3;
          for (let k = 1; k <= 2; k++) {
            const y = top + 4 + seg * k;
            c.strokeStyle = OUT; c.lineWidth = 1.8;
            c.beginPath(); c.moveTo(x - w / 2 + 0.8, y); c.quadraticCurveTo(x, y + 2.4, x + w / 2 - 0.8, y); c.stroke();
            c.strokeStyle = A.rgb(shade(main, 1.5), 0.55); c.lineWidth = 1;
            c.beginPath(); c.moveTo(x - w / 2 + 1.5, y + 1.6); c.quadraticCurveTo(x, y + 3.8, x + w / 2 - 1.5, y + 1.6); c.stroke();
          }
        } else if (style === 'glove') {
          c.strokeStyle = A.rgb(dark, 0.6); c.lineWidth = 1.1;
          c.beginPath(); c.moveTo(x - w * 0.18, top + 10); c.quadraticCurveTo(x, top + 12, x + w * 0.18, top + 10); c.stroke();
          c.beginPath(); c.moveTo(x - w * 0.18, top + 20); c.quadraticCurveTo(x, top + 22, x + w * 0.18, top + 20); c.stroke();
        } else if (style === 'wrap') {
          // fingerless: cloth ring at base
          c.save(); fingerPath(c, f); c.clip();
          c.fillStyle = bodyGrad; c.fillRect(x - w, 34, w * 2, 14);
          c.strokeStyle = A.rgb(dark, 0.8); c.lineWidth = 1.2;
          c.beginPath(); c.moveTo(x - w, 35); c.lineTo(x + w, 35); c.stroke();
          c.restore();
          c.lineWidth = 3; c.strokeStyle = OUT; fingerPath(c, f); c.stroke();
        }
        // finger shine
        c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(x - w / 2 + 2.6, top + 6); c.lineTo(x - w / 2 + 2.6, top + 18); c.stroke();
        void i;
      });
    }

    // back of hand
    handPath(c);
    c.fillStyle = bodyGrad; c.fill();
    c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
    c.save(); handPath(c); c.clip();
    // under-light on the lower half
    c.fillStyle = lin(c, 0, 40, 0, 80, [[0, 'rgba(255,255,255,0.12)'], [1, 'rgba(0,0,0,0.18)']]);
    c.fillRect(20, 36, 60, 44);
    if (style === 'wrap') {
      c.strokeStyle = A.rgb(dark, 0.9); c.lineWidth = 2.2;
      for (let k = -2; k < 5; k++) { c.beginPath(); c.moveTo(18, 44 + k * 9); c.lineTo(82, 30 + k * 9); c.stroke(); }
      c.strokeStyle = A.rgb(shade(main, 1.35), 0.6); c.lineWidth = 1;
      for (let k = -2; k < 5; k++) { c.beginPath(); c.moveTo(18, 46 + k * 9); c.lineTo(82, 32 + k * 9); c.stroke(); }
    }
    if (style === 'mitt') {
      // patch
      c.fillStyle = shade(main, 0.82);
      c.save(); c.translate(60, 60); c.rotate(0.15); rr(c, -9, -8, 18, 16, 2); c.fill();
      c.setLineDash([2.2, 2]); c.strokeStyle = ic.stitch; c.lineWidth = 1.2; rr(c, -7.5, -6.5, 15, 13, 1.5); c.stroke(); c.setLineDash([]);
      c.restore();
    }
    if (ic.stars) {
      for (let k = 0; k < 9; k++) {
        const x = 30 + A.hash(k * 3.1) * 42, y = 42 + A.hash(k * 7.7) * 32;
        sparkle(c, x, y, 1.2 + A.hash(k) * 1.6, '#fff6d8', 0.5 + 0.5 * Math.sin(t * 3 + k));
      }
    }
    if (g.rainbow) {
      c.globalCompositeOperation = 'overlay';
      c.fillStyle = lin(c, 20, 40, 80, 80, [[0, rainbow(t, 0)], [0.5, rainbow(t, 120)], [1, rainbow(t, 240)]]);
      c.globalAlpha = 0.45;
      c.fillRect(20, 36, 60, 44);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
    }
    c.restore();

    // knuckle plate / stitch line
    if (style === 'gauntlet' || style === 'claw') {
      c.beginPath();
      c.moveTo(27, 40); c.lineTo(73, 40); c.lineTo(71, 48); c.lineTo(29, 48); c.closePath();
      c.fillStyle = lin(c, 0, 40, 0, 48, [[0, shade(trim, 1.15)], [1, shade(trim, 0.7)]]);
      c.fill(); c.lineWidth = 2.2; c.strokeStyle = OUT; c.stroke();
      c.fillStyle = shade(trim, 0.55);
      [33, 44, 56, 67].forEach((x) => { c.beginPath(); c.arc(x, 44, 1.3, 0, TAU); c.fill(); });
    } else {
      c.setLineDash([2.6, 2.2]);
      c.strokeStyle = ic.stitch; c.lineWidth = 1.3;
      c.beginPath(); c.moveTo(29, 45); c.quadraticCurveTo(50, 41, 71, 45); c.stroke();
      c.setLineDash([]);
    }
    // seam down the back
    c.strokeStyle = A.rgb(dark, 0.7); c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(50, 50); c.lineTo(50, 76); c.stroke();

    // gem
    if (ic.gem) {
      const gx = 50, gy = 60, gr = style === 'claw' ? 9 : 8;
      const gc = g.rainbow ? rainbow(t, 200) : ic.gem;
      glow(c, gx, gy, 20, gc, 0.55 + 0.25 * Math.sin(t * 3));
      // setting
      c.beginPath(); c.moveTo(gx, gy - gr - 3); c.lineTo(gx + gr + 3, gy); c.lineTo(gx, gy + gr + 3); c.lineTo(gx - gr - 3, gy); c.closePath();
      c.fillStyle = shade(trim, 0.8); c.fill(); c.lineWidth = 2; c.strokeStyle = OUT; c.stroke();
      // facets
      const P = [[gx, gy - gr], [gx + gr, gy], [gx, gy + gr], [gx - gr, gy]];
      const ks = [1.35, 0.95, 0.6, 1.1];
      for (let k = 0; k < 4; k++) {
        c.beginPath(); c.moveTo(gx, gy); c.lineTo(P[k][0], P[k][1]); c.lineTo(P[(k + 1) % 4][0], P[(k + 1) % 4][1]); c.closePath();
        c.fillStyle = shade(gc, ks[k]); c.fill();
      }
      c.beginPath(); c.moveTo(gx, gy - gr * 0.45); c.lineTo(gx + gr * 0.45, gy); c.lineTo(gx, gy + gr * 0.45); c.lineTo(gx - gr * 0.45, gy); c.closePath();
      c.fillStyle = shade(gc, 1.25); c.fill();
      c.beginPath(); P.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
      c.lineWidth = 1.5; c.strokeStyle = OUT; c.stroke();
      sparkle(c, gx - 3, gy - 4, 3.2 + Math.sin(t * 4) * 1, '#ffffff', 0.9);
    }
    // gear on cuff
    // cuff
    const cuffTop = 74;
    c.beginPath();
    if (style === 'gauntlet' || style === 'claw') {
      c.moveTo(25, cuffTop); c.lineTo(75, cuffTop); c.lineTo(80, 94); c.lineTo(20, 94); c.closePath();
    } else rr(c, 24, cuffTop, 52, 19, 4);
    c.fillStyle = lin(c, 0, cuffTop, 0, 94, [[0, shade(trim, 1.1)], [0.5, trim], [1, shade(trim, 0.62)]]);
    c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
    // cuff band + stitching
    c.fillStyle = A.rgb(shade(trim, 0.6), 0.9);
    c.fillRect(style === 'gauntlet' || style === 'claw' ? 23 : 25.5, 82, style === 'gauntlet' || style === 'claw' ? 54 : 49, 3);
    c.setLineDash([2.4, 2.2]); c.strokeStyle = A.rgb(ic.stitch, 0.9); c.lineWidth = 1.1;
    c.beginPath(); c.moveTo(28, 78); c.lineTo(72, 78); c.stroke();
    c.beginPath(); c.moveTo(27, 89.5); c.lineTo(73, 89.5); c.stroke();
    c.setLineDash([]);
    if (ic.gears) {
      const gx = 64, gy = 86, rot = t * 1.5;
      c.save(); c.translate(gx, gy); c.rotate(rot);
      c.fillStyle = '#fff0c8'; c.strokeStyle = OUT; c.lineWidth = 1.2;
      c.beginPath();
      for (let k = 0; k < 16; k++) { const r = k % 2 ? 4.8 : 6.2, a = (k / 16) * TAU; k ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#7a5a2a'; c.beginPath(); c.arc(0, 0, 1.8, 0, TAU); c.fill();
      c.restore();
    }
    // cuff shine
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(29, cuffTop + 2.5); c.lineTo(48, cuffTop + 2.5); c.stroke();
    // knuckle spikes
    if (g.r.spikes) {
      [36, 50, 64].forEach((x) => {
        c.beginPath(); c.moveTo(x - 3.2, 41); c.lineTo(x, 31); c.lineTo(x + 3.2, 41); c.closePath();
        c.fillStyle = lin(c, x - 3, 31, x + 3, 41, [[0, '#ffffff'], [1, g.r.spikes]]); c.fill();
        c.lineWidth = 1.6; c.strokeStyle = OUT; c.stroke();
      });
    }
    // hand outline highlight
    c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(28, 70); c.bezierCurveTo(26, 60, 26, 50, 29, 43); c.stroke();
    c.restore();
  };

  // ================= POTIONS =================
  function bodyPath(c, shape) {
    c.beginPath();
    switch (shape) {
      case 'round':
        c.moveTo(43, 38); c.lineTo(43, 42); c.arc(50, 66, 26, -Math.PI / 2 - 0.28, -Math.PI / 2 + 0.28 + TAU, false); c.lineTo(57, 38); c.closePath();
        break;
      case 'tall':
        c.moveTo(44, 30); c.lineTo(44, 33); c.quadraticCurveTo(33, 35, 33, 44); c.lineTo(33, 86); c.quadraticCurveTo(33, 92, 39, 92);
        c.lineTo(61, 92); c.quadraticCurveTo(67, 92, 67, 86); c.lineTo(67, 44); c.quadraticCurveTo(67, 35, 56, 33); c.lineTo(56, 30); c.closePath();
        break;
      case 'flask':
        c.moveTo(44, 32); c.lineTo(44, 46); c.lineTo(25, 82); c.quadraticCurveTo(22, 91, 31, 91); c.lineTo(69, 91); c.quadraticCurveTo(78, 91, 75, 82); c.lineTo(56, 46); c.lineTo(56, 32); c.closePath();
        break;
      case 'vial':
        c.moveTo(41, 24); c.lineTo(41, 82); c.arc(50, 82, 9, Math.PI, 0, true); c.lineTo(59, 24); c.closePath();
        break;
      case 'star': {
        const cx = 50, cy = 65, r1 = 30, r2 = 15;
        c.moveTo(45, 32); c.lineTo(45, 41);
        for (let i = 1; i <= 9; i++) {
          const a = (-90 - 36 * i) * Math.PI / 180, r = i % 2 ? r2 : r1;
          c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        }
        c.lineTo(55, 41); c.lineTo(55, 32); c.closePath();
        break;
      }
      case 'drop':
        c.moveTo(45, 28); c.lineTo(45, 38); c.bezierCurveTo(36, 50, 26, 60, 28, 72); c.arc(50, 70, 22, Math.PI - 0.09, 0.09, true);
        c.bezierCurveTo(74, 60, 64, 50, 55, 38); c.lineTo(55, 28); c.closePath();
        break;
      case 'heart':
        c.moveTo(45, 32); c.lineTo(45, 46); c.bezierCurveTo(40, 38, 22, 38, 22, 56); c.bezierCurveTo(22, 72, 40, 80, 50, 92);
        c.bezierCurveTo(60, 80, 78, 72, 78, 56); c.bezierCurveTo(78, 38, 60, 38, 55, 46); c.lineTo(55, 32); c.closePath();
        break;
      case 'diamond':
        c.moveTo(45, 30); c.lineTo(45, 38); c.lineTo(24, 62); c.lineTo(50, 93); c.lineTo(76, 62); c.lineTo(55, 38); c.lineTo(55, 30); c.closePath();
        break;
    }
  }
  const NECK = { round: [43, 22, 14, 18], tall: [44, 16, 12, 16], flask: [44, 18, 12, 16], vial: [41, 14, 18, 12], star: [45, 18, 10, 16], drop: [45, 16, 10, 14], heart: [45, 18, 10, 16], diamond: [45, 16, 10, 16] };
  const LEVEL = { round: 52, tall: 46, flask: 58, vial: 40, star: 54, drop: 54, heart: 56, diamond: 52 };

  function symbol(c, sym, x, y, s, col) {
    c.save();
    c.translate(x, y); c.scale(s, s);
    c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 1.4; c.lineCap = 'round'; c.lineJoin = 'round';
    switch (sym) {
      case 'clover':
        for (let k = 0; k < 4; k++) { c.save(); c.rotate(k * Math.PI / 2 + Math.PI / 4); c.beginPath(); c.arc(-1.6, -3.4, 2.2, 0, TAU); c.arc(1.6, -3.4, 2.2, 0, TAU); c.fill(); c.restore(); }
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(2, 4, 4, 6); c.stroke();
        break;
      case 'bolt': c.beginPath(); c.moveTo(1.5, -7); c.lineTo(-3.5, 1); c.lineTo(0, 1); c.lineTo(-1.5, 7); c.lineTo(3.5, -1); c.lineTo(0, -1); c.closePath(); c.fill(); break;
      case 'coin': c.beginPath(); c.arc(0, 0, 5.5, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 3.2, 0, TAU); c.stroke(); c.fillRect(-0.6, -2, 1.2, 4); break;
      case 'cloud': c.beginPath(); c.arc(-2.5, 1, 2.8, 0, TAU); c.arc(1.5, -0.8, 3.4, 0, TAU); c.arc(4, 1.6, 2.2, 0, TAU); c.fill(); c.fillRect(-2.5, 1, 6.5, 2.8); break;
      case 'star': starPath(c, 0, 0, 6, 2.6, 5); c.fill(); break;
      case 'gear':
        c.beginPath();
        for (let k = 0; k < 16; k++) { const r = k % 2 ? 4.2 : 6, a = (k / 16) * TAU; k ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
        c.closePath(); c.fill();
        c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(0, 0, 1.8, 0, TAU); c.fill();
        break;
      case 'eye':
        c.beginPath(); c.moveTo(-6.5, 0); c.quadraticCurveTo(0, -6, 6.5, 0); c.quadraticCurveTo(0, 6, -6.5, 0); c.stroke();
        c.beginPath(); c.arc(0, 0, 2.2, 0, TAU); c.fill();
        break;
      case 'wing':
        c.beginPath(); c.moveTo(-5, 4); c.quadraticCurveTo(-6, -4, 2, -6); c.quadraticCurveTo(6, -6, 6, -4);
        c.quadraticCurveTo(2, -3, 3, -1); c.quadraticCurveTo(0, 0, 2, 1.6); c.quadraticCurveTo(-1, 2.5, -5, 4); c.fill();
        break;
      case 'eclipse':
        c.beginPath(); c.arc(0, 0, 5.5, 0, TAU); c.fill();
        c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(2.2, -1.4, 4.8, 0, TAU); c.fill();
        break;
    }
    c.restore();
  }

  I.potion = (c, s, p, t = 0, opt = {}) => {
    const shape = p.shape, [l0, l1] = p.liq;
    c.save();
    c.scale(s / 100, s / 100);
    c.lineJoin = 'round'; c.lineCap = 'round';
    glow(c, 50, 64, 50, p.glow || l0, 0.3 + 0.08 * Math.sin(t * 2.2));
    c.fillStyle = 'rgba(0,0,0,0.3)';
    c.beginPath(); c.ellipse(50, 95, 24, 3.4, 0, 0, TAU); c.fill();
    // glass back
    bodyPath(c, shape);
    c.fillStyle = A.rgb(shade(l1, 0.5), 0.45);
    c.fill();
    // liquid
    c.save();
    bodyPath(c, shape); c.clip();
    const lvl = (LEVEL[shape] || 52) + (opt.level !== undefined ? (1 - opt.level) * 30 : 0);
    c.beginPath();
    c.moveTo(0, 100);
    for (let x = 0; x <= 100; x += 4) c.lineTo(x, lvl + Math.sin(x * 0.12 + t * 3) * 1.6 + Math.sin(x * 0.05 - t * 1.7) * 1.1);
    c.lineTo(100, 100); c.closePath();
    c.fillStyle = lin(c, 0, lvl, 0, 96, [[0, shade(l0, 1.15)], [0.45, l0], [1, l1]]);
    c.fill();
    // inner glow of the liquid
    const lg = c.createRadialGradient(46, lvl + 18, 2, 46, lvl + 18, 30);
    lg.addColorStop(0, 'rgba(255,255,255,0.35)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = lg; c.fillRect(0, lvl, 100, 60);
    // surface line
    c.strokeStyle = A.rgb(shade(l0, 1.5), 0.85); c.lineWidth = 1.6;
    c.beginPath();
    for (let x = 0; x <= 100; x += 4) { const y = lvl + Math.sin(x * 0.12 + t * 3) * 1.6 + Math.sin(x * 0.05 - t * 1.7) * 1.1; x ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
    // bubbles
    for (let k = 0; k < 9; k++) {
      const sp = 0.25 + A.hash(k * 2.3) * 0.35;
      const ph = (t * sp + A.hash(k * 5.1)) % 1;
      const bx = 30 + A.hash(k * 9.7) * 40 + Math.sin(t * 2 + k) * 1.5;
      const by = 94 - ph * (94 - lvl);
      const br = 0.8 + A.hash(k * 1.3) * 1.8;
      c.globalAlpha = Math.min(1, (1 - ph) * 3) * 0.75;
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 0.8;
      c.beginPath(); c.arc(bx, by, br, 0, TAU); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill();
    }
    c.globalAlpha = 1;
    if (p.stars) for (let k = 0; k < 8; k++) sparkle(c, 30 + A.hash(k * 4.4) * 40, lvl + 6 + A.hash(k * 8.8) * 30, 1.5 + A.hash(k) * 1.5, '#ffffff', 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + k)));
    if (p.id === 'eclipse') {
      c.fillStyle = '#ff4d6d'; c.globalAlpha = 0.7;
      c.beginPath(); c.arc(50, 70, 7 + Math.sin(t * 2) * 0.8, 0, TAU); c.fill();
      c.fillStyle = '#0a0414'; c.globalAlpha = 1;
      c.beginPath(); c.arc(52.5, 68.5, 6.2, 0, TAU); c.fill();
    }
    c.restore();
    // glass shine
    c.save();
    bodyPath(c, shape); c.clip();
    c.fillStyle = lin(c, 26, 0, 76, 0, [[0, 'rgba(255,255,255,0.32)'], [0.25, 'rgba(255,255,255,0.05)'], [0.75, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0.14)']]);
    c.fillRect(0, 0, 100, 100);
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2.6;
    c.beginPath();
    if (shape === 'round') c.arc(50, 66, 20, Math.PI * 1.05, Math.PI * 1.4);
    else if (shape === 'vial') { c.moveTo(45, 32); c.lineTo(45, 76); }
    else if (shape === 'heart') { c.moveTo(29, 54); c.quadraticCurveTo(30, 46, 37, 45); }
    else if (shape === 'diamond') { c.moveTo(31, 62); c.lineTo(45, 46); }
    else if (shape === 'star') { c.moveTo(36, 62); c.lineTo(42, 54); }
    else if (shape === 'drop') { c.moveTo(34, 68); c.quadraticCurveTo(34, 58, 41, 50); }
    else if (shape === 'flask') { c.moveTo(33, 82); c.lineTo(44, 60); }
    else { c.moveTo(38, 44); c.lineTo(38, 82); }
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.8)';
    c.beginPath(); c.arc(shape === 'vial' ? 45 : 40, shape === 'vial' ? 28 : 50, 1.6, 0, TAU); c.fill();
    c.restore();
    // outline
    bodyPath(c, shape);
    c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
    // neck lip
    const [nx, ny, nw, nh] = NECK[shape];
    rr(c, nx - 2.5, ny + nh - 2, nw + 5, 5, 2);
    c.fillStyle = lin(c, 0, ny + nh - 2, 0, ny + nh + 3, [[0, '#e8f0f6'], [1, '#8a98a8']]); c.fill();
    c.lineWidth = 2.2; c.strokeStyle = OUT; c.stroke();
    // stopper
    if (p.cork === 'cork') {
      rr(c, nx + 0.5, ny, nw - 1, nh, 2.5);
      c.fillStyle = lin(c, nx, 0, nx + nw, 0, [[0, '#d9a86a'], [0.5, '#c08a4c'], [1, '#8a5a2a']]); c.fill();
      c.lineWidth = 2.2; c.strokeStyle = OUT; c.stroke();
      c.fillStyle = 'rgba(90,50,20,0.6)';
      for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(nx + 2.5 + A.hash(k * 3 + nw) * (nw - 5), ny + 2 + A.hash(k * 7) * (nh - 5), 0.7, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(255,230,190,0.5)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(nx + 2.5, ny + 2); c.lineTo(nx + 2.5, ny + nh - 3); c.stroke();
    } else if (p.cork === 'wax') {
      rr(c, nx, ny + 2, nw, nh - 2, 2);
      c.fillStyle = p.wax; c.fill(); c.lineWidth = 2.2; c.strokeStyle = OUT; c.stroke();
      // drips
      c.fillStyle = p.wax;
      c.beginPath();
      c.moveTo(nx - 2.5, ny + nh + 1); c.lineTo(nx + nw + 2.5, ny + nh + 1);
      c.lineTo(nx + nw + 2.5, ny + nh + 3); c.quadraticCurveTo(nx + nw + 1, ny + nh + 9, nx + nw - 1, ny + nh + 3);
      c.quadraticCurveTo(nx + nw / 2, ny + nh + 6, nx + 3, ny + nh + 3); c.quadraticCurveTo(nx + 1, ny + nh + 7, nx - 2.5, ny + nh + 3); c.closePath();
      c.fill(); c.lineWidth = 1.8; c.stroke();
      c.beginPath(); c.arc(nx + nw / 2, ny + 1.5, nw * 0.62, Math.PI, 0); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.arc(nx + nw / 2 - 2, ny, 1.4, 0, TAU); c.fill();
    } else {
      rr(c, nx - 1, ny, nw + 2, nh - 1, 2);
      c.fillStyle = lin(c, nx, 0, nx + nw, 0, [[0, '#f4f6fa'], [0.4, '#b8c0cc'], [1, '#6a7280']]); c.fill();
      c.lineWidth = 2.2; c.strokeStyle = OUT; c.stroke();
      c.strokeStyle = 'rgba(40,46,58,0.6)'; c.lineWidth = 1;
      for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(nx, ny + k * (nh / 4)); c.lineTo(nx + nw, ny + k * (nh / 4)); c.stroke(); }
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(nx + nw / 2, ny - 2.2, 2.2, 0, TAU); c.fill(); c.lineWidth = 1.4; c.strokeStyle = OUT; c.stroke();
    }
    // string + tag
    c.strokeStyle = '#d8c7a4'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(nx - 1, ny + nh + 0.5); c.quadraticCurveTo(nx - 8, ny + nh + 8, nx - 11, ny + nh + 14); c.stroke();
    c.save();
    c.translate(nx - 13, ny + nh + 16); c.rotate(-0.22 + Math.sin(t * 1.6) * 0.06);
    rr(c, -7, -2, 14, 15, 2);
    c.fillStyle = '#efe4c6'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = OUT; c.stroke();
    c.fillStyle = 'rgba(120,90,50,0.25)'; c.fillRect(-5.5, 9, 11, 2);
    symbol(c, p.sym, 0, 4.5, 0.62, shade(p.liq[1], 0.8));
    c.restore();
    c.restore();
  };

  // ================= MATERIALS =================
  I.mat = (c, s, m, t = 0) => {
    c.save();
    c.scale(s / 100, s / 100);
    c.lineJoin = 'round'; c.lineCap = 'round';
    glow(c, 50, 54, 46, m.c, 0.32 + 0.08 * Math.sin(t * 2));
    c.fillStyle = 'rgba(0,0,0,0.26)';
    c.beginPath(); c.ellipse(50, 92, 22, 3.2, 0, 0, TAU); c.fill();
    const out = () => { c.lineWidth = 3; c.strokeStyle = OUT; c.stroke(); };
    switch (m.id) {
      case 'clover': {
        c.strokeStyle = '#3f7a2c'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(50, 52); c.quadraticCurveTo(56, 74, 66, 88); c.stroke();
        c.lineWidth = 2.4; c.strokeStyle = OUT; c.beginPath(); c.moveTo(50, 52); c.quadraticCurveTo(56, 74, 66, 88); c.stroke();
        c.strokeStyle = '#5a9a3c'; c.lineWidth = 2; c.beginPath(); c.moveTo(50, 52); c.quadraticCurveTo(56, 74, 66, 88); c.stroke();
        for (let k = 0; k < 4; k++) {
          c.save(); c.translate(50, 48); c.rotate(k * Math.PI / 2 + Math.PI / 4 + Math.sin(t * 1.5) * 0.04);
          c.beginPath(); c.moveTo(0, 0);
          c.bezierCurveTo(-16, -6, -16, -24, -6, -24); c.quadraticCurveTo(0, -24, 0, -17); c.quadraticCurveTo(0, -24, 6, -24);
          c.bezierCurveTo(16, -24, 16, -6, 0, 0); c.closePath();
          c.fillStyle = lin(c, 0, -24, 0, 0, [[0, k % 2 ? '#9cf07a' : '#8ae866'], [1, '#3f9a2c']]); c.fill(); out();
          c.strokeStyle = 'rgba(220,255,200,0.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -3); c.lineTo(0, -15); c.stroke();
          c.restore();
        }
        c.fillStyle = '#e8ffd8'; c.beginPath(); c.arc(50, 48, 2.6, 0, TAU); c.fill();
        sparkle(c, 70, 26, 4, '#ffffff', 0.5 + 0.5 * Math.sin(t * 3));
        break;
      }
      case 'glimmer': {
        const P = [[30, 60], [38, 36], [58, 28], [74, 44], [72, 70], [50, 82], [32, 74]];
        c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
        c.fillStyle = lin(c, 30, 28, 74, 82, [[0, '#fff2b0'], [0.5, '#ffd86b'], [1, '#b88a1c']]); c.fill(); out();
        const ctr = [52, 54];
        const ks = ['#fff6c8', '#ffe590', '#ffd86b', '#d9a521', '#b88a1c', '#c99a2a', '#ffe9a0'];
        for (let i = 0; i < P.length; i++) {
          c.beginPath(); c.moveTo(ctr[0], ctr[1]); c.lineTo(P[i][0], P[i][1]); c.lineTo(P[(i + 1) % P.length][0], P[(i + 1) % P.length][1]); c.closePath();
          c.globalAlpha = 0.6; c.fillStyle = ks[i]; c.fill(); c.globalAlpha = 1;
          c.strokeStyle = 'rgba(120,80,10,0.45)'; c.lineWidth = 1; c.stroke();
        }
        c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); out();
        sparkle(c, 44, 42, 6 + Math.sin(t * 4) * 2, '#ffffff', 0.95);
        sparkle(c, 66, 66, 3, '#ffffff', 0.5 + 0.5 * Math.sin(t * 3 + 1));
        break;
      }
      case 'dewpearl': {
        const g = c.createRadialGradient(42, 44, 2, 50, 54, 26);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#d2f3ff'); g.addColorStop(0.8, '#6ac0f0'); g.addColorStop(1, '#2a7ac0');
        c.beginPath(); c.arc(50, 56, 25, 0, TAU); c.fillStyle = g; c.fill(); out();
        c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.5;
        c.beginPath(); c.arc(50, 56, 19, 0.3, 1.4); c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(41, 45, 6, 3.5, -0.6, 0, TAU); c.fill();
        // tiny droplet
        c.beginPath(); c.moveTo(76, 26); c.quadraticCurveTo(82, 36, 76, 38); c.quadraticCurveTo(70, 36, 76, 26);
        c.fillStyle = '#bff0ff'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = OUT; c.stroke();
        break;
      }
      case 'frostpetal': {
        c.save(); c.translate(50, 52); c.rotate(t * 0.2);
        for (let k = 0; k < 6; k++) {
          c.save(); c.rotate((k / 6) * TAU);
          c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-9, -14, 0, -30); c.quadraticCurveTo(9, -14, 0, 0); c.closePath();
          c.fillStyle = lin(c, 0, -30, 0, 0, [[0, '#ffffff'], [1, '#8ec8f0']]); c.fill(); c.lineWidth = 2.4; c.strokeStyle = OUT; c.stroke();
          c.strokeStyle = 'rgba(90,150,210,0.8)'; c.lineWidth = 1;
          c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -26); c.moveTo(0, -14); c.lineTo(-4, -19); c.moveTo(0, -14); c.lineTo(4, -19); c.stroke();
          c.restore();
        }
        c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fillStyle = '#e6f8ff'; c.fill(); c.lineWidth = 2; c.strokeStyle = OUT; c.stroke();
        c.restore();
        sparkle(c, 76, 26, 4, '#ffffff', 0.5 + 0.5 * Math.sin(t * 3));
        break;
      }
      case 'embergrain': {
        const grains = [[40, 70, 9], [56, 72, 10], [48, 58, 9], [64, 60, 7], [34, 58, 6], [52, 46, 7], [70, 74, 6], [30, 74, 6]];
        grains.forEach(([x, y, r], i) => {
          const hot = 0.6 + 0.4 * Math.sin(t * 3 + i * 1.7);
          c.beginPath(); c.ellipse(x, y, r, r * 0.8, i, 0, TAU);
          const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 0.5, x, y, r);
          g.addColorStop(0, A.toHex(A.mix([255, 240, 180], [255, 160, 64], 1 - hot))); g.addColorStop(0.6, '#ff8a3d'); g.addColorStop(1, '#a0300f');
          c.fillStyle = g; c.fill(); c.lineWidth = 2.2; c.strokeStyle = OUT; c.stroke();
        });
        for (let k = 0; k < 5; k++) {
          const ph = (t * 0.6 + k * 0.2) % 1;
          c.fillStyle = A.rgb('#ffd27a', 1 - ph);
          c.fillRect(38 + k * 7 + Math.sin(t * 3 + k) * 2, 44 - ph * 30, 2.4, 2.4);
        }
        break;
      }
      case 'galefeather': {
        c.save(); c.translate(50, 52); c.rotate(-0.6 + Math.sin(t * 1.4) * 0.06);
        c.beginPath(); c.moveTo(0, 38); c.bezierCurveTo(-18, 12, -16, -22, 0, -38); c.bezierCurveTo(16, -22, 18, 12, 0, 38);
        c.fillStyle = lin(c, -16, 0, 16, 0, [[0, '#e9ffe9'], [0.5, '#c9ecd2'], [1, '#7fbf8a']]); c.fill(); out();
        c.strokeStyle = 'rgba(70,120,90,0.65)'; c.lineWidth = 1;
        for (let k = -28; k < 30; k += 5) { c.beginPath(); c.moveTo(0, k); c.lineTo(-12 + Math.abs(k) * 0.2, k - 6); c.moveTo(0, k); c.lineTo(12 - Math.abs(k) * 0.2, k - 6); c.stroke(); }
        // notch
        c.fillStyle = 'rgba(0,0,0,0)';
        c.strokeStyle = '#f4fff4'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, 44); c.lineTo(0, -34); c.stroke();
        c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); c.moveTo(1.4, 44); c.lineTo(1.4, -30); c.stroke();
        c.restore();
        c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.6;
        for (let k = 0; k < 3; k++) { const ph = (t * 0.8 + k / 3) % 1; c.globalAlpha = Math.sin(ph * Math.PI); c.beginPath(); c.moveTo(14 + ph * 20, 30 + k * 18); c.quadraticCurveTo(24 + ph * 20, 26 + k * 18, 34 + ph * 20, 30 + k * 18); c.stroke(); }
        c.globalAlpha = 1;
        break;
      }
      case 'moonsilk': {
        // wooden spool with silk wrapped
        rr(c, 32, 22, 36, 8, 3); c.fillStyle = '#a8763f'; c.fill(); out();
        rr(c, 32, 76, 36, 8, 3); c.fillStyle = '#8a5a2a'; c.fill(); out();
        rr(c, 37, 29, 26, 48, 6);
        c.fillStyle = lin(c, 37, 0, 63, 0, [[0, '#8a9ae0'], [0.35, '#e6ecff'], [1, '#6a7ad0']]); c.fill(); out();
        c.strokeStyle = 'rgba(80,90,170,0.5)'; c.lineWidth = 1;
        for (let y = 33; y < 76; y += 3.2) { c.beginPath(); c.moveTo(38, y); c.quadraticCurveTo(50, y + 1.6, 62, y); c.stroke(); }
        // loose thread
        c.strokeStyle = '#e6ecff'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(62, 60); c.bezierCurveTo(78, 62, 72, 80, 84, 86); c.stroke();
        // moon
        c.fillStyle = '#fff6d8';
        c.beginPath(); c.arc(74, 22, 8, 0, TAU); c.fill();
        c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(78, 19, 7, 0, TAU); c.fill();
        c.globalCompositeOperation = 'source-over';
        sparkle(c, 26, 40, 3.4, '#ffffff', 0.5 + 0.5 * Math.sin(t * 3));
        break;
      }
      case 'starshard': {
        c.save(); c.translate(50, 54); c.rotate(0.35);
        const P = [[0, -38], [11, -12], [8, 26], [0, 36], [-9, 22], [-12, -10]];
        c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
        c.fillStyle = lin(c, -12, -38, 12, 36, [[0, '#ffffff'], [0.4, '#fff1a8'], [1, '#e0a830']]); c.fill(); out();
        c.strokeStyle = 'rgba(180,120,20,0.55)'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(0, -38); c.lineTo(0, 36); c.moveTo(-12, -10); c.lineTo(0, -2); c.lineTo(11, -12); c.moveTo(0, -2); c.lineTo(-9, 22); c.moveTo(0, -2); c.lineTo(8, 26); c.stroke();
        c.restore();
        starPath(c, 72, 26, 8 + Math.sin(t * 4) * 1.5, 3.4, 4);
        c.fillStyle = '#ffffff'; c.fill();
        sparkle(c, 30, 74, 3, '#fff1a8', 0.5 + 0.5 * Math.sin(t * 2.6));
        break;
      }
      case 'riftshard': {
        c.save(); c.translate(50, 54); c.rotate(-0.22);
        for (const [dx, dy, k, a, b] of [[-9, 6, -1, '#e4d2ff', '#7a4fe0'], [10, -4, 1, '#d6fbff', '#3f9fd8']]) {
          const P = [[0, -34], [10 * k, -14], [12 * k, 12], [2 * k, 34], [-4 * k, 12], [2 * k, 4], [-5 * k, -8]];
          c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0] + dx, p[1] + dy) : c.moveTo(p[0] + dx, p[1] + dy))); c.closePath();
          c.fillStyle = lin(c, -14, -34, 14, 34, [[0, a], [1, b]]); c.fill(); out();
          c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(dx, -30 + dy); c.lineTo(5 * k + dx, -4 + dy); c.lineTo(3 * k + dx, 28 + dy); c.stroke();
        }
        c.restore();
        sparkle(c, 76, 28, 4, '#ffc9ea', 0.5 + 0.5 * Math.sin(t * 2.6)); sparkle(c, 24, 72, 3, '#d6fbff', 0.5 + 0.5 * Math.sin(t * 3 + 1));
        break;
      }
      case 'voidember': {
        const fl = (k, s2, col, col2) => {
          c.beginPath();
          c.moveTo(50, 86);
          c.bezierCurveTo(26 * s2 + 50 * (1 - s2), 82, 24 * s2 + 50 * (1 - s2), 56, 40, 44 + Math.sin(t * 5 + k) * 2);
          c.quadraticCurveTo(44, 56, 46, 50);
          c.quadraticCurveTo(44, 30, 52 + Math.sin(t * 4 + k) * 3, 14 + (1 - s2) * 20);
          c.quadraticCurveTo(60, 34, 62, 44);
          c.quadraticCurveTo(66, 38, 64, 30);
          c.bezierCurveTo(78 * s2 + 50 * (1 - s2), 52, 76 * s2 + 50 * (1 - s2), 82, 50, 86);
          c.closePath();
          c.fillStyle = lin(c, 0, 14, 0, 86, [[0, col], [1, col2]]);
          c.fill();
        };
        fl(0, 1, '#b07bff', '#3a1a6a'); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
        fl(1, 0.62, '#2a1450', '#0a0414');
        fl(2, 0.32, '#000000', '#14081f');
        c.fillStyle = '#d6b8ff';
        for (let k = 0; k < 4; k++) { const ph = (t * 0.7 + k / 4) % 1; c.globalAlpha = 1 - ph; c.fillRect(40 + k * 7, 30 - ph * 22, 2.4, 2.4); }
        c.globalAlpha = 1;
        break;
      }
      case 'fractalbit': {
        const cube = (ox, oy, cols) => {
          c.save(); c.translate(ox, oy);
          c.beginPath(); c.moveTo(50, 22); c.lineTo(74, 35); c.lineTo(50, 48); c.lineTo(26, 35); c.closePath(); c.fillStyle = cols[0]; c.fill();
          c.beginPath(); c.moveTo(26, 35); c.lineTo(50, 48); c.lineTo(50, 78); c.lineTo(26, 65); c.closePath(); c.fillStyle = cols[1]; c.fill();
          c.beginPath(); c.moveTo(74, 35); c.lineTo(50, 48); c.lineTo(50, 78); c.lineTo(74, 65); c.closePath(); c.fillStyle = cols[2]; c.fill();
          c.restore();
        };
        const j = Math.floor(t * 6) % 5 === 0 ? 2.5 : 0.8;
        c.globalCompositeOperation = 'lighter';
        cube(-j, 0, ['rgba(255,61,139,0.6)', 'rgba(200,30,100,0.6)', 'rgba(140,20,70,0.6)']);
        cube(j, 0, ['rgba(25,227,160,0.6)', 'rgba(20,170,120,0.6)', 'rgba(10,110,80,0.6)']);
        c.globalCompositeOperation = 'source-over';
        cube(0, 0, ['#3a404a', '#262a31', '#1a1d22']);
        c.beginPath(); c.moveTo(50, 22); c.lineTo(74, 35); c.lineTo(74, 65); c.lineTo(50, 78); c.lineTo(26, 65); c.lineTo(26, 35); c.closePath(); out();
        c.strokeStyle = '#19e3a0'; c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(50, 48); c.lineTo(50, 78); c.moveTo(26, 35); c.lineTo(50, 48); c.lineTo(74, 35); c.stroke();
        // glyph grid on faces
        c.fillStyle = '#19e3a0';
        for (let k = 0; k < 6; k++) if (A.hash(k + Math.floor(t * 3)) > 0.4) c.fillRect(31 + (k % 3) * 5.5, 44 + Math.floor(k / 3) * 9 + (k % 3) * 2.8, 3, 3);
        c.fillStyle = '#ff3d8b';
        for (let k = 0; k < 6; k++) if (A.hash(k * 3 + Math.floor(t * 3)) > 0.5) c.fillRect(55 + (k % 3) * 5.5, 51 + Math.floor(k / 3) * 9 - (k % 3) * 2.8, 3, 3);
        // tear
        c.fillStyle = '#ffffff';
        if (Math.floor(t * 4) % 7 === 0) c.fillRect(20, 40 + A.hash(Math.floor(t * 4)) * 30, 60, 2);
        break;
      }
      case 'dreammote': {
        const g = c.createRadialGradient(46, 46, 2, 50, 54, 28);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#ffd8f2'); g.addColorStop(0.75, '#d0b8ff'); g.addColorStop(1, '#8fd0f5');
        c.beginPath();
        const bump = (a, r) => [50 + Math.cos(a) * r, 54 + Math.sin(a) * r];
        for (let k = 0; k <= 8; k++) {
          const a0 = (k / 8) * TAU + t * 0.3, [x, y] = bump(a0, 22);
          c.arc(x, y, 9 + Math.sin(t * 2 + k) * 0.8, 0, TAU);
        }
        c.fillStyle = g; c.fill();
        c.beginPath(); c.arc(50, 54, 22, 0, TAU); c.fill();
        c.globalAlpha = 0.9;
        for (let k = 0; k < 6; k++) { const a0 = t * 0.8 + k; sparkle(c, 50 + Math.cos(a0) * 34, 54 + Math.sin(a0) * 16, 2.4 + A.hash(k) * 2, k % 2 ? '#ffffff' : '#fff1a8', 0.5 + 0.5 * Math.sin(t * 3 + k)); }
        c.globalAlpha = 1;
        c.strokeStyle = 'rgba(160,110,200,0.55)'; c.lineWidth = 1.6;
        c.beginPath(); c.arc(50, 56, 12, 0.2, 2.2); c.stroke();
        break;
      }
      case 'cosmicdust': {
        c.save(); c.translate(50, 54); c.scale(1, 0.62); c.rotate(t * 0.5);
        for (let k = 0; k < 120; k++) {
          const arm = k % 3, u = (k / 120);
          const a = arm * (TAU / 3) + u * 5.5, r = 4 + u * 34;
          c.fillStyle = k % 5 === 0 ? '#ffffff' : arm === 0 ? '#b48cff' : arm === 1 ? '#2fb8ff' : '#ff8ae0';
          c.globalAlpha = 1 - u * 0.6;
          c.fillRect(Math.cos(a) * r + (A.hash(k) - 0.5) * 5, Math.sin(a) * r + (A.hash(k * 3) - 0.5) * 5, 2.2, 2.2);
        }
        c.globalAlpha = 1;
        c.restore();
        const g = c.createRadialGradient(50, 54, 0, 50, 54, 12);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, '#e0d0ff'); g.addColorStop(1, 'rgba(180,140,255,0)');
        c.fillStyle = g; c.beginPath(); c.arc(50, 54, 12, 0, TAU); c.fill();
        break;
      }
    }
    c.restore();
  };

  // ================= CHARMS =================
  // a horseshoe lodestone with silver poles, pulling motes into its gap
  I.charm = (c, s, ch, t = 0) => {
    c.save();
    c.scale(s / 100, s / 100);
    c.lineJoin = 'round'; c.lineCap = 'round';
    glow(c, 50, 52, 46, ch.c, 0.3 + 0.08 * Math.sin(t * 2));
    c.fillStyle = 'rgba(0,0,0,0.26)';
    c.beginPath(); c.ellipse(50, 92, 24, 3.4, 0, 0, TAU); c.fill();
    const bob = Math.sin(t * 1.6) * 1.5;
    c.translate(0, bob);
    // motes streaming into the gap
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 7; k++) {
      const u = (t * 0.55 + k / 7) % 1, a = -Math.PI / 2 + (A.hash(k * 7.3) - 0.5) * 2.2;
      const r = 40 * (1 - u) + 4;
      const x = 50 + Math.cos(a) * r, y = 30 + Math.sin(a) * r * 0.6 + 8 * u;
      c.globalAlpha = Math.sin(u * Math.PI) * 0.9;
      c.fillStyle = ['#7fdc5a', '#ffd86b', '#9fe3ff', '#fff1a8'][k % 4];
      c.beginPath(); c.arc(x, y, 2.6 - u * 1.2, 0, TAU); c.fill();
    }
    c.restore();
    // horseshoe body (thick arc, opening up)
    const path = () => { c.beginPath(); c.arc(50, 50, 24, 0, Math.PI, false); };
    path(); c.lineWidth = 25; c.strokeStyle = OUT; c.lineCap = 'butt'; c.stroke();
    c.beginPath(); c.moveTo(26, 50); c.lineTo(26, 30); c.moveTo(74, 50); c.lineTo(74, 30); c.stroke();
    const body = lin(c, 0, 26, 0, 78, [[0, shade(ch.c, 1.15)], [0.55, ch.c], [1, ch.c2]]);
    c.strokeStyle = body; c.lineWidth = 19;
    path(); c.stroke();
    c.beginPath(); c.moveTo(26, 50.5); c.lineTo(26, 36); c.moveTo(74, 50.5); c.lineTo(74, 36); c.stroke();
    // stone speckles + highlight
    c.fillStyle = 'rgba(40,6,6,0.35)';
    for (let k = 0; k < 9; k++) { const a = (k + 0.5) / 9 * Math.PI; c.beginPath(); c.arc(50 + Math.cos(a) * (22 + A.hash(k) * 5), 50 + Math.sin(a) * (22 + A.hash(k) * 5), 1.3, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(255,220,210,0.55)'; c.lineWidth = 3.2; c.lineCap = 'round';
    c.beginPath(); c.arc(50, 50, 30, 0.35 * Math.PI, 0.78 * Math.PI); c.stroke();
    // silver poles
    for (const x of [26, 74]) {
      c.fillStyle = OUT; c.fillRect(x - 12.5, 17.5, 25, 20);
      c.fillStyle = lin(c, x - 10, 0, x + 10, 0, [[0, '#9aa4b8'], [0.45, '#f4f7ff'], [1, '#7d879c']]);
      c.fillRect(x - 9.5, 20.5, 19, 14);
      c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(x - 6, 22.5, 3, 10);
    }
    // spark between the poles
    const sp = 0.5 + 0.5 * Math.sin(t * 5);
    c.save();
    c.globalAlpha = 0.55 + 0.45 * sp;
    const g = c.createRadialGradient(50, 27, 0, 50, 27, 9);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,214,200,0.8)'); g.addColorStop(1, 'rgba(255,120,90,0)');
    c.fillStyle = g; c.beginPath(); c.arc(50, 27, 9, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(39, 27); c.lineTo(44, 24); c.lineTo(48, 29); c.lineTo(53, 24); c.lineTo(57, 29); c.lineTo(61, 27); c.stroke();
    c.restore();
    c.restore();
  };

  // ================= caching & live canvases =================
  const cache = new Map();
  A.onWipe(() => cache.clear());
  const drawer = { glove: (c, s, id, t) => I.glove(c, s, A.GLOVE[id], t), potion: (c, s, id, t) => I.potion(c, s, A.POTION[id], t), mat: (c, s, id, t) => I.mat(c, s, A.MAT[id], t), charm: (c, s, id, t) => I.charm(c, s, A.CHARM[id], t) };
  I.url = (kind, id, size = 64) => {
    const key = kind + ':' + id + ':' + size;
    if (cache.has(key)) return cache.get(key);
    const cv = document.createElement('canvas');
    cv.width = cv.height = size * 2;
    const c = cv.getContext('2d');
    drawer[kind](c, size * 2, id, 0.6);
    const u = cv.toDataURL();
    cache.set(key, u);
    return u;
  };
  I.add = (kind, fn) => { drawer[kind] = fn; };
  const live = new Set();
  I.live = (kind, id, size = 64) => {
    const cv = document.createElement('canvas');
    const d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cv.height = Math.round(size * d);
    cv.style.width = cv.style.height = size + 'px';
    cv.className = 'icon-live';
    cv._icon = { kind, id, d, size };
    live.add(cv);
    I.paint(cv, performance.now() / 1000);
    return cv;
  };
  I.paint = (cv, t) => {
    const o = cv._icon, c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    drawer[o.kind](c, cv.width, o.id, t);
  };
  let frame = 0;
  I.tick = (t) => {
    frame++;
    if (frame % 2) return; // 30fps is plenty for icons
    for (const cv of live) {
      if (!cv.isConnected) { live.delete(cv); continue; }
      if (cv.offsetParent === null) continue;
      I.paint(cv, t);
    }
  };
  I.html = (kind, id, size = 48) => '<img class="icon" draggable="false" src="' + I.url(kind, id, size) + '" width="' + size + '" height="' + size + '" alt="">';
})();
