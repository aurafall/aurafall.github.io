'use strict';
/* Aurafall — blocky R6-style character: torso, 2 arms, 2 legs and a faceless head. */
(function () {
  const A = window.A, R = A.R, M = R.M, G = R.G;
  const GREY = [163, 162, 165];
  const box = {
    torso: G.box(2, 1, 2),
    limb: G.box(1, 1, 2),
    head: G.box(1.22, 1.22, 1.22),
    glove: G.box(1.09, 1.09, 0.72),
    cuff: G.box(1.18, 1.18, 0.2),
    gem: G.box(0.34, 0.34, 0.34),
    knuckle: G.box(1.12, 0.3, 0.16),
    spike: G.pyramid(4, 0.16, 0.42, Math.PI / 4),
  };
  const Char = (A.Char = { GREY, box });

  // opts: x,y,z,yaw,walk,walkAmt,t,scale,col,tint,glove,acc,pose,headYaw,alpha,bias
  // stepLL/stepLR/stepAL/stepAR: how much of the walking swing is added to a leg or arm that has an angle of its own
  // pose: dz, fwd, side, lean, roll, spin, bob, look (head up), headYaw, legL/legR (+ forward), legLside/legRside
  // legLturn/legRturn (turn a raised leg outward: + for the left, - for the right),
  // (+ outward for the left leg, - for the right), armL/armR (+ forward/up), armLside/armRside,
  // pose.parts: { torso, head, armL, armR, legL, legR }: a free rig. Each is a matrix from the ground you stand on, so a
  // block can be anywhere, joined to nothing (arms: hand along -z, top of the arm at +0.25). pose.tip leans you off the camera
  Char.emit = (list, o) => {
    const s = o.scale || 0.82;
    const amt = o.walkAmt || 0;
    const ph = o.walk || 0;
    const t = o.t || 0;
    const swing = Math.sin(ph) * 0.8 * amt;
    const pose = o.pose || {};
    // pose.bob scales the walking bob (0 for auras that glide instead of walking)
    const bob = (Math.abs(Math.cos(ph)) * 0.14 * amt + Math.sin(t * 1.8) * 0.03 * (1 - amt)) * (pose.bob === undefined ? 1 : pose.bob);
    // pose.lean tips the whole body forward about the hips, pose.roll sideways, pose.spin turns it
    const fw = pose.fwd || 0, sd = pose.side || 0, ya = o.yaw === undefined ? Math.PI / 2 : o.yaw;
    let base = M.chain(M.t(o.x + fw * Math.cos(ya) - sd * Math.sin(ya), o.y + fw * Math.sin(ya) + sd * Math.cos(ya), (o.z || 0) + bob * s + (pose.dz || 0)), M.rx(pose.tip || 0), M.rz(ya - Math.PI / 2 + (pose.spin || 0)), M.s(s));
    if (pose.lean || pose.roll) base = M.chain(base, M.t(0, 0, 2), M.rx(-(pose.lean || 0)), M.ry(pose.roll || 0), M.t(0, 0, -2));
    const root = base, free = pose.parts, put = (n, m) => (free && free[n] ? M.mul(root, free[n]) : m);
    if (free && free.torso) base = M.chain(root, free.torso, M.t(0, 0, -3));
    const col = o.col || GREY;
    const tint = o.tint;
    const alpha = o.alpha === undefined ? 1 : o.alpha;
    let st = (part, idx) => {
      let c = col;
      let e = 0;
      if (tint) {
        if (tint.rainbow) c = A.hslRgb(t * 90 + idx * 40, 70, 62);
        else if (tint.c) c = A.mix(col, tint.c, tint.k === undefined ? 1 : tint.k);
        e = tint.e || 0;
      }
      const s = { c, a: alpha, e, ol: tint && tint.ol !== undefined ? tint.ol : 0.6, bias: o.bias || 0, part };
      // tint.lc / tint.lk: the aura lights you in its colour instead of painting you
      if (tint && tint.lk) { s.lk = tint.lk; s.lc = tint.lrainbow ? A.hslRgb(t * 90 + idx * 40, 85, 66) : tint.lc; }
      return s;
    };
    // legs
    const legL = put('legL', M.chain(base, M.t(-0.5, 0, 2), M.rz(pose.legLturn || 0), M.ry(pose.legLside || 0), M.rx(pose.legL !== undefined ? pose.legL + (pose.stepLL || 0) * swing : swing), M.t(0, 0, -1)));
    const legR = put('legR', M.chain(base, M.t(0.5, 0, 2), M.rz(pose.legRturn || 0), M.ry(pose.legRside || 0), M.rx(pose.legR !== undefined ? pose.legR - (pose.stepLR || 0) * swing : -swing), M.t(0, 0, -1)));
    R.emit(list, box.limb, legL, st('legL', 0));
    R.emit(list, box.limb, legR, st('legR', 1));
    // torso
    const torso = M.chain(base, M.t(0, 0, 3));
    R.emit(list, box.torso, torso, st('torso', 2));
    // arms
    const idleSway = Math.sin(t * 1.6) * 0.05 * (1 - amt);
    const aL = pose.armL !== undefined ? pose.armL - (pose.stepAL || 0) * swing * 0.9 : -swing * 0.9 + idleSway;
    const aR = pose.armR !== undefined ? pose.armR + (pose.stepAR || 0) * swing * 0.9 : swing * 0.9 - idleSway;
    const sideL = pose.armLside || 0.04, sideR = pose.armRside || -0.04;
    const armLp = put('armL', M.chain(base, M.t(-1.5, 0, 3.75), M.ry(sideL), M.rx(aL)));
    const armRp = put('armR', M.chain(base, M.t(1.5, 0, 3.75), M.ry(sideR), M.rx(aR)));
    const armL = M.chain(armLp, M.t(0, 0, -0.75));
    const armR = M.chain(armRp, M.t(0, 0, -0.75));
    const gl = o.glove;
    if (gl) {
      // shorten visible arm: draw upper arm + glove on the hand
      const up = G.box(1, 1, 1.32);
      R.emit(list, up, M.chain(armLp, M.t(0, 0, -0.41)), st('armL', 3));
      R.emit(list, up, M.chain(armRp, M.t(0, 0, -0.41)), st('armR', 4));
      for (const [m, q, p] of [[armLp, -1, 'armL'], [armRp, 1, 'armR']]) { const n = list.length; emitGlove(list, m, gl, q, alpha, t, o.bias || 0); for (let i = n; i < list.length; i++) { list[i].part = p; list[i].glove = 1; } }
    } else {
      R.emit(list, box.limb, armL, st('armL', 3));
      R.emit(list, box.limb, armR, st('armR', 4));
    }
    // head
    const head = put('head', M.chain(base, M.t(0, 0, 4.0), M.rz((o.headYaw || 0) + (pose.headYaw || 0)), M.rx((o.headPitch || 0) + (pose.look || 0)), M.t(0, 0, 0.63)));
    R.emit(list, box.head, head, st('head', 5));
    // accessories
    if (o.acc) {
      for (const a of o.acc) {
        const parent = a.on === 'head' ? head : a.on === 'torso' ? torso : base;
        R.emit(list, a.mesh, M.mul(parent, a.m), { c: A.col(a.c), t: a.t ? A.col(a.t) : null, a: alpha, e: a.e || 0, bias: o.bias || 0 });
      }
    }
    return { head, torso, base, armL: armLp, armR: armRp };
  };

  function emitGlove(list, armPivot, g, side, alpha, t, bias) {
    const c = A.col(g.c), cuff = A.col(g.cuff || g.c), gem = g.gem ? A.col(g.gem) : null;
    const hand = M.chain(armPivot, M.t(0, 0, -1.42));
    R.emit(list, box.glove, hand, { c, a: alpha, e: g.e || 0, ol: 0.55, bias });
    R.emit(list, box.cuff, M.chain(armPivot, M.t(0, 0, -0.98)), { c: cuff, a: alpha, e: g.ce || 0.1, ol: 0.5, bias });
    if (g.knuckle) R.emit(list, box.knuckle, M.chain(hand, M.t(0, 0.5, -0.12)), { c: A.col(g.knuckle), a: alpha, e: 0.2, bias });
    if (gem) {
      const pulse = 0.55 + 0.35 * Math.sin(t * 3 + side);
      R.emit(list, box.gem, M.chain(hand, M.t(side * 0.56, 0, 0.02), M.rx(Math.PI / 4), M.ry(Math.PI / 4)), { c: gem, a: alpha, e: pulse, ol: 0.7, bias: bias + 0.01 });
    }
    if (g.spikes) {
      for (let i = -1; i <= 1; i++) {
        R.emit(list, box.spike, M.chain(hand, M.t(side * 0.55, i * 0.3, 0.1), M.ry(side * Math.PI / 2)), { c: A.col(g.spikes), a: alpha, e: 0.15, bias });
      }
    }
  }

  // shadow blob on the ground
  Char.shadow = (ctx, x, y, r = 1.6, a = 0.32) => {
    ctx.save();
    ctx.translate(x, y * R.S);
    ctx.scale(1, R.S);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, 'rgba(10,12,20,' + a + ')');
    g.addColorStop(0.6, 'rgba(10,12,20,' + a * 0.6 + ')');
    g.addColorStop(1, 'rgba(10,12,20,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, A.TAU);
    ctx.fill();
    ctx.restore();
  };

  // render a standalone portrait/preview into a canvas context
  Char.portrait = (ctx, w, h, o, camOpt) => {
    const cam = Object.assign({ x: o.x || 0, y: o.y || 0, zoom: 30, sx: 0, sy: 0 }, camOpt || {});
    ctx.save();
    R.worldTransform(ctx, cam, w, h, 1);
    const list = [];
    Char.emit(list, o);
    R.drawList(ctx, list, 1 / cam.zoom);
    ctx.restore();
  };
})();
