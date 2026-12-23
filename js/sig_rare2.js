'use strict';
/* Aurafall — hand-built Rare signatures, part two: Nocturne. */
(function () {
  const A = window.A, TAU = A.TAU, K = A.FX.K, BY = K.BY, S = K.S, C = K.C;
  const SIG = A.FX.SIG;
  const yawOf = (h) => (h.yaw === undefined ? Math.PI / 2 : h.yaw);

  // =====================================================================
  // NOCTURNE — a ribbon of music staff loops round you, five lines wide, with notes riding
  // along it. On the ground a ring of piano keys plays the tune: each note lights its key as
  // it passes. Every so often the piece swells into a chord and the notes lift off the staff.
  // =====================================================================
  {
    const PER = 8, SR = 2.6, NK = 28, KR0 = 2.9, KR1 = 3.9;
    const NOTE = [];
    for (let i = 0; i < 7; i++) NOTE.push({ u: i / 7, line: (i * 3) % 9, kind: i % 3 });
    const staffZ = (a, t) => 2.6 + Math.sin(a * 2 + t * 0.6) * 0.55;
    const isBlack = (k) => [1, 3, 6, 8, 10].indexOf(k % 12) >= 0;
    function staff(ctx, I, h, front) {
      const t = I.t, rot = t * 0.35;
      ctx.strokeStyle = 'rgba(70,84,210,0.9)'; ctx.lineWidth = 0.045;
      for (let l = 0; l < 5; l++) {
        ctx.beginPath(); let on = false;
        for (let j = 0; j <= 72; j++) {
          const a = rot + (j / 72) * TAU, f = Math.sin(a) > 0;
          const x = h.x + Math.cos(a) * SR, y = BY(h.y + Math.sin(a) * SR * 0.85, h.z + staffZ(a, t) + l * 0.17);
          if (f === front) { on ? ctx.lineTo(x, y) : ctx.moveTo(x, y); on = true; } else on = false;
        }
        ctx.stroke();
      }
      // treble clef riding at the start of the loop
      const a0 = rot; if ((Math.sin(a0) > 0) === front) {
        const x = h.x + Math.cos(a0) * SR, y = BY(h.y + Math.sin(a0) * SR * 0.85, h.z + staffZ(a0, t) + 0.34);
        ctx.strokeStyle = '#2a2a7a'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.moveTo(x + 0.05, y + 0.55); ctx.quadraticCurveTo(x - 0.15, y + 0.6, x - 0.1, y + 0.4); ctx.lineTo(x + 0.1, y - 0.6); ctx.quadraticCurveTo(x + 0.2, y - 0.85, x, y - 0.8); ctx.quadraticCurveTo(x - 0.2, y - 0.5, x + 0.12, y); ctx.quadraticCurveTo(x + 0.3, y + 0.25, x, y + 0.25); ctx.quadraticCurveTo(x - 0.25, y + 0.2, x - 0.15, y - 0.05); ctx.stroke();
      }
      // the notes
      for (const n of NOTE) {
        const a = rot + n.u * TAU + 0.5; if ((Math.sin(a) > 0) !== front) continue;
        const x = h.x + Math.cos(a) * SR, y = BY(h.y + Math.sin(a) * SR * 0.85, h.z + staffZ(a, t) + n.line * 0.085), lift = I.st.swell * 0.6;
        note(ctx, x, y - lift, n.kind, 1);
      }
    }
    function note(ctx, x, y, kind, a) {
      K.add(ctx); K.glow(ctx, '#6a7aff', x, y, 0.8, 0.7 * a); K.norm(ctx);
      ctx.save(); ctx.translate(x, y); ctx.scale(1.35, 1.35); ctx.translate(-x, -y);
      ctx.fillStyle = A.rgb('#2a2a8a', a); ctx.strokeStyle = A.rgb('#2a2a8a', a); ctx.lineWidth = 0.06;
      ctx.beginPath(); ctx.ellipse(x, y, 0.13, 0.09, -0.4, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 0.12, y - 0.02); ctx.lineTo(x + 0.12, y - 0.62);
      if (kind === 1) ctx.quadraticCurveTo(x + 0.35, y - 0.45, x + 0.3, y - 0.25);
      ctx.stroke();
      if (kind === 2) { ctx.beginPath(); ctx.ellipse(x + 0.42, y + 0.05, 0.13, 0.09, -0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + 0.54, y + 0.03); ctx.lineTo(x + 0.54, y - 0.57); ctx.stroke(); ctx.lineWidth = 0.09; ctx.beginPath(); ctx.moveTo(x + 0.12, y - 0.6); ctx.lineTo(x + 0.54, y - 0.55); ctx.stroke(); }
      ctx.fillStyle = A.rgb('#c8d0ff', a); ctx.beginPath(); ctx.ellipse(x - 0.03, y - 0.02, 0.05, 0.03, -0.4, 0, TAU); ctx.fill();
      ctx.restore();
    }
    function noteUpd(p, dt) { p.z += p.vz * dt; p.x += Math.sin(p.age * 3 + p.sw) * 0.3 * dt; }
    function noteDraw(ctx, p, bx, by, a) { note(ctx, bx, by, p.kind, a); }
    SIG.nocturne = {
      plateZ: 6.4,
      view: { k: 0.5, y: -2.6 },
      init(I, st) { st.ct = 0; st.keys = new Float32Array(NK); st.kt = 0; st.ki = 0; st.swell = 0; },
      tint() { return { c: [140, 150, 255], k: 0.22, e: 0.1 }; },
      light(I) { return { r: 8, c: '#6a7aff', f: 0.5 + 0.25 * I.st.swell }; },
      update(I, dt, h) {
        const st = I.st;
        st.ct += dt; if (st.ct >= PER) st.ct -= PER;
        const was = st.swell; st.swell = K.pulse(st.ct, PER, 1.6);
        for (let i = 0; i < NK; i++) st.keys[i] = Math.max(0, st.keys[i] - dt * 2.5);
        st.kt -= dt;
        if (st.kt <= 0) { st.kt = 0.28; const mel = [0, 4, 7, 12, 9, 7, 4, 2, 5, 9, 12, 16, 14, 11, 7, 4]; st.keys[(mel[st.ki % mel.length] + 6) % NK] = 1; st.ki++; }
        if (was < 0.2 && st.swell >= 0.2) { for (const k of [0, 4, 7, 12, 16, 19]) st.keys[(k + 4) % NK] = 1.4; for (let i = 0; i < 8; i++) { const a = Math.random() * TAU; I.add({ x: h.x + Math.cos(a) * SR, y: h.y + Math.sin(a) * SR * 0.85, z: h.z + 2.8, vz: A.rnd(1.2, 2.2), kind: i % 3, life: 2.4, upd: noteUpd, draw: noteDraw }); } }
      },
      ground(ctx, I, h) {
        const st = I.st;
        ctx.save(); K.ground(ctx, h.x, h.y, h.z);
        ctx.fillStyle = 'rgba(26,26,74,0.35)'; ctx.beginPath(); ctx.arc(0, 0, KR1 + 0.25, 0, TAU); ctx.arc(0, 0, KR0 - 0.25, 0, TAU, true); ctx.fill();
        const da = TAU / NK;
        for (let k = 0; k < NK; k++) {
          const a0 = k * da + 0.01, a1 = (k + 1) * da - 0.01, lit = Math.min(1, st.keys[k]);
          ctx.beginPath(); ctx.arc(0, 0, KR1, a0, a1); ctx.arc(0, 0, KR0, a1, a0, true); ctx.closePath();
          ctx.fillStyle = A.rgb(A.mix([226, 230, 255], [140, 160, 255], lit), 0.95); ctx.fill();
          ctx.strokeStyle = 'rgba(26,26,74,0.85)'; ctx.lineWidth = 0.035; ctx.stroke();
        }
        for (let k = 0; k < NK; k++) {
          if (!isBlack(k)) continue;
          const am = (k + 1) * da, w = da * 0.32, lit = Math.min(1, st.keys[k]);
          ctx.beginPath(); ctx.arc(0, 0, KR1, am - w, am + w); ctx.arc(0, 0, KR0 + 0.4, am + w, am - w, true); ctx.closePath();
          ctx.fillStyle = A.rgb(A.mix([26, 26, 74], [106, 122, 255], lit), 1); ctx.fill();
        }
        K.add(ctx);
        for (let k = 0; k < NK; k++) if (st.keys[k] > 0.05) { const a = (k + 0.5) * da; K.glow(ctx, '#8a9aff', Math.cos(a) * (KR0 + KR1) / 2, Math.sin(a) * (KR0 + KR1) / 2, 0.9, st.keys[k] * 0.8); }
        K.norm(ctx);
        ctx.restore();
      },
      back(ctx, I, h) { staff(ctx, I, h, false); },
      front(ctx, I, h) { staff(ctx, I, h, true); },
    };
  }

})();
