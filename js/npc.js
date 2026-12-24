'use strict';
/* Aurafall — NPCs: grey villagers with props, dialogue trees and quests. */
(function () {
  const A = window.A, R = A.R, M = R.M, G = R.G;
  const N = (A.NPC = {});

  const acc = (on, mesh, m, c, e, t) => ({ on, mesh, m, c, e: e || 0, t });
  const T = M.t, RX = M.rx, RY = M.ry, RZ = M.rz, CH = M.chain;

  N.defs = [
    {
      id: 'mirela', name: 'Mirela Vey', role: 'Alchemist', place: 'Mirela\'s Brews', col: '#6dff9e', yaw: Math.PI / 2, panel: 'brew', panelLabel: 'Brew',
      acc: [
        acc('head', G.prism(12, 1.35, 0.1), T(0, 0, 0.68), '#4a2f72'),
        acc('head', G.frustum(10, 0.66, 0.5, 0.18), T(0, 0, 0.8), '#e8c76a', 0.2),
        acc('head', G.pyramid(10, 0.62, 1.7), CH(T(0, -0.1, 1.6), RX(-0.28)), '#4a2f72'),
        acc('torso', G.box(2.12, 1.12, 0.34), T(0, 0, 0.86), '#3fae7a'),
        acc('torso', G.box(0.36, 0.14, 1.2), CH(T(0.55, 0.6, 0.2), RY(0.12)), '#3fae7a'),
        acc('torso', G.box(0.5, 0.5, 0.6), T(-1.25, 0.1, -0.85), '#7a5030'),
        acc('torso', G.box(0.22, 0.22, 0.36), T(-1.25, 0.1, -0.4), '#6dff9e', 0.6),
      ],
      greet: () => {
        const g = A.Game;
        const l = ['Ah! Mind the cauldron, it bites. What can I brew for you, love?', 'You have that look. The "I need luck in a bottle" look.', 'Stir clockwise for luck, counter-clockwise for regret. What\'ll it be?'];
        if (A.Biomes.isNight()) l.push('Night brews come out stronger. Don\'t ask me why. The moon won\'t tell me either.');
        if (g.aura && g.aura.tier >= 3) l.push('Oh, that ' + g.aura.n + ' of yours is humming. Careful near the shelves, those bottles are jealous.');
        return A.pick(l);
      },
      tree: {
        start: { choices: [{ t: 'Brew something', panel: 'brew' }, { t: 'What do potions do?', go: 'how' }, { t: 'Any gossip?', go: 'gossip' }, { t: 'Goodbye', close: true }] },
        how: { text: 'Lucky ones push your fortune up for a while. Swift ones make the Spire answer quicker. And the strange ones... well. An Oracle\'s Tear makes your next roll ten times luckier. Drink it right before a big one.', choices: [{ t: 'And the Eclipse Vial?', go: 'eclipse' }, { t: 'Let me brew', panel: 'brew' }, { t: 'Thanks', go: 'start' }] },
        eclipse: { text: 'Cracks the sky open and drags a rare biome through. Dreamscape, the Hollow, sometimes worse. Once I saw Cosmos come through. I did not sleep for a week.', choices: [{ t: 'Noted.', go: 'start' }] },
        gossip: { text: () => A.pick([
          'Bram tried to forge a glove out of a Cinder aura once. Singed his eyebrows clean off. Nobody noticed, of course.',
          'Pip sells clover for fifteen coins. Fifteen! It grows behind my stall for free. Don\'t tell him I said that.',
          'Oren says stars fall more on quiet nights. I say he just stays up late.',
          'Lyra has written down every aura she has ever seen. Every one. She has a whole shelf just for Faint.',
          'They say when someone rolls something truly rare, the whole sky stops to look. I felt it once. My cauldron boiled over.',
        ]), choices: [{ t: 'Ha. Anything else?', go: 'gossip' }, { t: 'Back', go: 'start' }] },
      },
    },
    {
      id: 'bram', name: 'Bram Kettleby', role: 'Glovesmith', place: 'Bram\'s Forge', col: '#ff8a3d', yaw: Math.PI / 2, panel: 'forge', panelLabel: 'Forge',
      acc: [
        acc('torso', G.box(1.86, 0.14, 2.9), T(0, 0.55, -0.45), '#6e4a2a'),
        acc('torso', G.box(1.0, 0.16, 0.5), T(0, 0.6, -0.6), '#5a3a20'),
        acc('head', G.box(1.27, 1.27, 0.2), T(0, 0, 0.12), '#3a2a1a'),
        acc('head', G.box(0.36, 0.12, 0.32), T(-0.28, 0.66, 0.12), '#ffb13b', 0.5),
        acc('head', G.box(0.36, 0.12, 0.32), T(0.28, 0.66, 0.12), '#ffb13b', 0.5),
        acc('torso', G.box(0.2, 0.2, 2.8), CH(T(0.45, -0.62, -0.1), RY(0.5)), '#7a5030'),
        acc('torso', G.box(0.9, 0.55, 0.55), CH(T(0.45, -0.62, -0.1), RY(0.5), T(0, 0, 1.4)), '#6a6e78'),
      ],
      pose: (t) => ({ armR: 1.1 + Math.max(0, Math.sin(t * 3.2)) * 0.9, armRside: -0.15 }),
      greet: () => A.pick(['Forge is hot. Talk quick.', 'Bare hands? Fate ignores bare hands.', 'Leather, metal, and a bit of somebody\'s aura. That\'s a glove.', A.Game.glove && A.Game.glove.id !== 'worn' ? 'Those ' + A.Game.glove.n + ' holding up? Good.' : 'Still in those Worn Mitts. We can do better.']),
      tree: {
        start: { choices: [{ t: 'Forge gloves', panel: 'forge' }, { t: 'How do gloves work?', go: 'how' }, { t: 'Your forge looks ancient', go: 'forge' }, { t: 'Later', close: true }] },
        how: { text: 'Gloves give luck. Some give speed. The good ones do something strange. Bring auras and materials. I melt the aura into the leather. Don\'t get sentimental about it.', choices: [{ t: 'Which glove should I aim for?', go: 'aim' }, { t: 'Show me', panel: 'forge' }] },
        aim: { text: () => {
          const next = A.GLOVES.find((g) => !A.Game.state.gloves[g.id]);
          return next ? 'You don\'t own ' + next.n + ' yet. Start there. ' + next.d : 'You own everything I can make. Go roll something worth bragging about.';
        }, choices: [{ t: 'Got it', go: 'start' }] },
        forge: { text: 'Older than me. Older than the Spire, maybe. Still burns. Some nights it burns colours it shouldn\'t.', choices: [{ t: 'Back', go: 'start' }] },
      },
    },
    {
      id: 'pip', name: 'Pip Marlow', role: 'Wandering Merchant', place: 'Pip\'s Cart', col: '#ffd86b', yaw: Math.PI / 2 + 0.3, panel: 'shop', panelLabel: 'Shop',
      acc: [
        acc('torso', G.box(1.7, 0.95, 1.9), T(0, -1.0, 0.1), '#8a5a2a'),
        acc('torso', G.box(1.76, 1.0, 0.18), T(0, -1.0, 0.55), '#5e3c1c'),
        acc('torso', G.prism(8, 0.36, 2.1), CH(T(0, -1.05, 1.32), RY(Math.PI / 2)), '#4a7ad0'),
        acc('torso', G.box(0.16, 0.8, 0.8), T(-0.55, -1.05, 1.32), '#d0a040'),
        acc('torso', G.box(0.16, 0.8, 0.8), T(0.55, -1.05, 1.32), '#d0a040'),
        acc('head', G.box(1.32, 1.36, 0.24), T(0, 0, 0.72), '#d0a040'),
        acc('head', G.box(1.12, 0.56, 0.07), T(0, 0.86, 0.62), '#a07a24'),
        acc('torso', G.prism(8, 0.26, 0.4), T(0.95, -1.2, -0.6), '#6a6e78'),
      ],
      greet: () => A.pick(['Pip\'s Peculiar Provisions! Prices fair, mostly. Stock changes every few minutes, so don\'t dawdle!', 'Friend! Customer! Friend-customer! Have a look, have a look.', 'Everything here is genuine, guaranteed, or at least real.']),
      tree: {
        start: { choices: [{ t: 'Show me the goods', panel: 'shop' }, { t: 'Where does this stuff come from?', go: 'src' }, { t: 'Can I sell auras?', go: 'sell' }, { t: 'Bye, Pip', close: true }] },
        src: { text: 'Here and there. Mostly there. Sometimes a place that isn\'t on any map. Don\'t worry about it.', choices: [{ t: '...Right.', go: 'start' }] },
        sell: { text: 'Auras? Can\'t sell those, friend. They pick you. But you can release extras from your Storage for coins. Never had one pick me, so... enjoy that.', choices: [{ t: 'Back', go: 'start' }] },
      },
    },
    {
      id: 'oren', name: 'Oren Ashgrove', role: 'Stargazer', place: 'Oren\'s Observatory', col: '#9fc0ff', yaw: Math.PI / 2 + 0.6, panel: 'stars', panelLabel: 'Read the sky',
      acc: [
        acc('base', G.frustum(8, 1.32, 1.08, 2.1, Math.PI / 8), T(0, 0, 1.05), '#1d2350'),
        acc('base', G.frustum(8, 1.36, 1.34, 0.18, Math.PI / 8), T(0, 0, 0.12), '#e8c76a', 0.2),
        acc('torso', G.box(2.1, 1.1, 2.06), T(0, 0, 0), '#1d2350'),
        acc('head', G.pyramid(4, 1.0, 1.9, Math.PI / 4), CH(T(0, -0.05, 1.25), RX(-0.12)), '#1d2350'),
        acc('head', G.crystal(4, 0.2, 0.26, 0.26), T(0, -0.25, 2.3), '#fff1a8', 0.9),
        acc('base', G.box(0.14, 0.14, 5.4), T(1.75, 0.5, 2.7), '#7a5a3a'),
        acc('base', G.crystal(6, 0.3, 0.45, 0.3), T(1.75, 0.5, 5.55), '#9fc0ff', 0.9),
      ],
      pose: () => ({ armR: 0.45, armRside: -0.25 }),
      look: -0.35,
      greet: () => {
        const B = A.Biomes, a = B.active();
        if (B.defs[a].rare) return 'Do you feel it? ' + B.defs[a].name + '. The sky only opens like this once in a long while. Roll. Roll now.';
        if (B.st.weather) return B.defs[a].name + ' tonight... or today. Time is soft when the sky is busy. Luck runs ×' + B.defs[a].luck + ' under it.';
        return A.pick(['The sky has been restless. Come, look.', 'Every star up there was somebody\'s roll, once.', 'Patience. The sky rewards it. Eventually.']);
      },
      tree: {
        start: { choices: [{ t: 'Read the sky', panel: 'stars' }, { t: 'Ask for a blessing', act: (g) => g.bless() }, { t: 'Tell me about biomes', go: 'biomes' }, { t: 'What are Omens?', go: 'omen' }, { t: 'Farewell', close: true }] },
        biomes: { text: 'Night comes on its own. Gale, Rain, Snow and Sand roll in at any hour. Starfall, Aurora and the Crimson Moon only after dark. The rare ones (Dreamscape, the Hollow, Fracture, Cosmos) choose their own time. Each one wakes auras that sleep the rest of the time.', choices: [{ t: 'Which auras?', go: 'native' }, { t: 'Back', go: 'start' }] },
        native: { text: () => {
          const a = A.Biomes.active();
          const list = A.AURAS.filter((x) => x.b === a);
          if (!list.length) return 'Nothing special wakes under a clear sky. Wait for weather, or for night.';
          return 'Right now, under ' + A.Biomes.defs[a].name + ', these can answer you: ' + list.map((x) => (A.Game.state.found[x.id] ? x.n : '???') + ' (1 in ' + A.fmt(x.r) + ')').join(', ') + '.';
        }, choices: [{ t: 'Back', go: 'start' }] },
        omen: { text: 'When something rare answers a roll, the world holds its breath. Legendary rolls bend the light. Mythic ones split the sky open. Beyond that... I have only seen it in old books. The books shook.', choices: [{ t: 'Back', go: 'start' }] },
      },
    },
    {
      id: 'lyra', name: 'Lyra Quill', role: 'Archivist', place: 'Lyra\'s Archive', col: '#e8c76a', yaw: Math.PI / 2, panel: 'quests', panelLabel: 'Quests',
      acc: [
        acc('torso', G.box(2.24, 0.16, 2.7), T(0, -0.6, -0.3), '#7a2a3a'),
        acc('torso', G.box(2.2, 1.14, 0.3), T(0, 0, 0.88), '#7a2a3a'),
        acc('head', G.box(1.3, 1.3, 0.22), T(0, 0, 0.72), '#2a2030'),
        acc('head', G.box(1.9, 1.9, 0.08), CH(T(0, 0, 0.86), RZ(Math.PI / 4)), '#2a2030'),
        acc('head', G.box(0.08, 0.08, 0.7), T(0.75, 0.75, 0.55), '#e8c76a', 0.3),
        acc('torso', G.box(1.0, 0.7, 0.24), CH(T(0, 1.25, -0.55), RX(-0.5)), '#7a2a3a'),
        acc('torso', G.box(0.9, 0.62, 0.26), CH(T(0, 1.25, -0.53), RX(-0.5)), '#efe4c6'),
      ],
      pose: () => ({ armL: 0.95, armR: 0.95, armLside: 0.25, armRside: -0.25 }),
      greet: () => {
        const g = A.Game, n = Object.keys(g.state.found).length;
        const done = A.QUESTS.filter((q) => g.questReady(q)).length;
        if (done) return 'Oh! You\'ve finished something. Let me write it down. I love writing things down.';
        return A.pick(['Every aura ever rolled is written here. Well, every one I\'ve seen. ' + n + ' of ' + A.aurasNow(g.state.found).length + ' so far. Help me fill the gaps?', 'Quiet, please. Ah, it\'s you. Not you, quiet. The books.', 'I keep a record of every roll you make. Not in a strange way. In an archival way.']);
      },
      tree: {
        start: { choices: [{ t: 'Any tasks for me?', panel: 'quests' }, { t: 'Show me the Index', panel: 'index' }, { t: 'What is the Spire?', go: 'spire' }, { t: 'Goodbye', close: true }] },
        spire: { text: 'The Fate Spire. It hums every time someone rolls. The rarer the roll, the louder it hums. Nobody built it. It was just... here, when the first of us woke up. The oldest page in the archive says one word about it: "Again."', choices: [{ t: 'Creepy.', go: 'start' }, { t: 'Back', go: 'start' }] },
      },
    },
  ];
  N.defs.push({
    id: 'tamsin', name: 'Tamsin Reed', role: 'Angler', place: 'The Pier', col: '#7fd6ef', yaw: Math.PI / 2 - 0.2, panel: 'fish', panelLabel: 'Fish',
    acc: [
      acc('head', G.prism(12, 1.1, 0.1), T(0, -0.08, 0.7), '#e0c27a'),
      acc('head', G.frustum(10, 0.78, 0.6, 0.5), T(0, 0, 0.9), '#d6b567'),
      acc('head', G.frustum(10, 0.8, 0.79, 0.14), T(0, 0, 0.74), '#c8573f'),
      acc('torso', G.box(1.5, 0.14, 1.7), T(0, 0.56, -0.2), '#3f7f93'),
      acc('torso', G.box(2.12, 1.12, 0.5), T(0, 0, -0.86), '#3f7f93'),
      acc('torso', G.box(0.24, 1.16, 1.5), T(0.55, 0, 0.35), '#336a7c'), acc('torso', G.box(0.24, 1.16, 1.5), T(-0.55, 0, 0.35), '#336a7c'),
      acc('torso', G.box(0.2, 0.08, 0.2), T(0.55, 0.62, 0.5), '#ffd86b', 0.2), acc('torso', G.box(0.2, 0.08, 0.2), T(-0.55, 0.62, 0.5), '#ffd86b', 0.2),
      acc('torso', G.frustum(8, 0.42, 0.56, 0.9), T(-1.35, 0.1, -0.95), '#a9794c'),
      acc('torso', G.box(0.14, 0.34, 0.6), CH(T(-1.35, 0.1, -0.35), RY(0.3)), '#9fc4d8'), acc('torso', G.box(0.12, 0.4, 0.4), CH(T(-1.25, 0.1, 0.02), RY(0.3), RX(Math.PI / 4)), '#83a9be'),
      acc('base', G.frustum(6, 0.12, 0.05, 7.6), CH(T(1.7, 0.55, 3.8), RX(0.06)), '#8a6a48'),
      acc('base', G.prism(8, 0.28, 0.24), CH(T(1.7, 0.86, 1.5), RX(Math.PI / 2)), '#c9b48e'),
    ],
    pose: () => ({ armR: 0.42, armRside: -0.22 }),
    greet: () => {
      const F = A.Fishing, s = A.Game.state.fish, B = A.Biomes;
      if (F.mileReady()) return 'Your log\'s filling up nicely. I put something aside for you. Have a look.';
      if (!s.n) return 'New face! There\'s a spare rod by the lamp. End of the pier, cast a line, wait for the tug. You\'ll get it.';
      if (B.defs[B.active()].rare) return 'Look at the water. LOOK at it. Something\'s down there that wasn\'t there this morning. Get a line in!';
      if (B.has('rain')) return 'Rain! Best noise in the world. The good ones come up for it.';
      if (B.isNight()) return 'Keep your voice down, the night ones are shy. Except the eel. The eel is just rude.';
      return A.pick(['Shh. ...Sorry. Habit. What have you got for me?', 'The lake was calm until you walked up. I\'m not saying it\'s you.', 'Fish don\'t care what aura you wear. I like that about them.']);
    },
    tree: {
      start: { choices: [{ t: 'Sell my catch', panel: 'fish' }, { t: 'How do I fish?', go: 'how' }, { t: 'What\'s biting right now?', go: 'now' }, { t: 'Who\'s the Old King?', go: 'king' }, { t: 'See you, Tamsin', close: true }] },
      how: { text: 'Walk to the end of the pier and cast. When the mark pops up over your head, hook it. Then pull each time the marker crosses the light. Dead centre every time is a clean catch, and those run bigger. Miss too often and it\'s gone.', choices: [{ t: 'Got it', go: 'start' }] },
      now: { text: () => {
        const l = A.Fishing.available().filter((x) => x.b), s = A.Game.state.fish.log;
        return l.length ? 'Right now? ' + l.map((x) => (s[x.id] ? x.n : 'something I won\'t spoil')).filter((x, i, a) => a.indexOf(x) === i).join(', ') + '. You won\'t see those any other time.' : 'Just the regulars. Come back at night, or when the weather turns.';
      }, choices: [{ t: 'Back', go: 'start' }] },
      king: { text: 'Biggest thing in this lake. My grandmother hooked him once and he towed her boat to the far bank, slowly, like he was giving her a lift. He bites maybe once in a thousand casts. Any weather. He isn\'t fussy, he\'s just busy.', choices: [{ t: 'I\'ll find him.', go: 'start' }] },
    },
  });
  N.byId = {};
  N.defs.forEach((d) => (N.byId[d.id] = d));

  N.init = () => {
    N.list = N.defs.map((d) => {
      const s = A.World.npcSpots[d.id];
      return { d, x: s.x, y: s.y, z: A.World.floorAt(s.x, s.y), yaw: d.yaw, headYaw: 0, t: Math.random() * 10, near: 0, bounce: 0 };
    });
  };

  N.update = (dt, p) => {
    let best = null, bd = 4.6;
    for (const n of N.list) {
      n.t += dt;
      const dx = p.x - n.x, dy = p.y - n.y, d = Math.hypot(dx, dy);
      n.near = A.lerp(n.near, d < 9 ? 1 : 0, Math.min(1, dt * 4));
      // look at player
      let target = 0;
      if (d < 10) {
        const ang = Math.atan2(dy, dx);
        let diff = ang - n.yaw;
        while (diff > Math.PI) diff -= A.TAU;
        while (diff < -Math.PI) diff += A.TAU;
        target = A.clamp(diff, -1.0, 1.0);
      }
      n.headYaw = A.lerp(n.headYaw, target, Math.min(1, dt * 5));
      n.bounce = Math.max(0, n.bounce - dt * 2);
      if (d < bd) { bd = d; best = n; }
    }
    N.near = best;
    return best;
  };

  N.emit = (list, n, talking) => {
    const d = n.d;
    const pose = d.pose ? d.pose(n.t) : null;
    const bob = n.bounce > 0 ? Math.sin(n.bounce * 14) * 0.12 * n.bounce : 0;
    A.Char.emit(list, {
      x: n.x, y: n.y, z: n.z + bob, yaw: n.yaw, t: n.t, walkAmt: 0, acc: d.acc,
      pose: talking && pose ? Object.assign({}, pose, { armR: 0.6 + Math.sin(n.t * 4) * 0.25 }) : pose,
      headYaw: n.headYaw, headPitch: d.look && n.near < 0.5 ? d.look : 0,
    });
  };

  // ---------- quests (Lyra) ----------
  const Q = (id, n, d, kind, goal, reward, extra) => Object.assign({ id, n, d, kind, goal, reward }, extra || {});
  A.QUESTS = [
    Q('q1', 'First Pulls', 'Roll 25 times at the Spire.', 'rolls', 25, { coins: 100, pots: { lucky: 2 } }),
    Q('q18', 'First Cast', 'Catch a fish at the lake pier, south-west of the plaza.', 'fish', 1, { coins: 150, pots: { lucky: 1 } }),
    Q('q2', 'Collector', 'Discover 8 different auras.', 'discover', 8, { mats: { glimmer: 4, clover: 4 } }),
    Q('q3', 'Forager', 'Gather 10 materials from the ground.', 'mats', 10, { coins: 150 }),
    Q('q19', 'Into the Crack', 'Finish a rift. One opens every few minutes.', 'rifts', 1, { coins: 300, mats: { riftshard: 2 } }),
    Q('q4', 'A Fitting Pair', 'Forge any glove at Bram\'s.', 'gloves', 1, { coins: 200, pots: { swift: 2 } }),
    Q('q5', 'Uncommon Ground', 'Roll an Uncommon aura or better.', 'tier', 1, { coins: 250 }),
    Q('q6', 'Weather Watcher', 'Witness any weather event.', 'weathers', 1, { mats: { dewpearl: 3, galefeather: 2 } }),
    Q('q7', 'Apprentice Brewer', 'Brew 3 potions with Mirela.', 'brews', 3, { pots: { fortune: 1 } }),
    Q('q8', 'Two Hundred Pulls', 'Roll 200 times.', 'rolls', 200, { coins: 600 }),
    Q('q9', 'Something Rare', 'Roll a Rare aura or better.', 'tier', 2, { coins: 1000, mats: { starshard: 1 } }),
    Q('q20', 'Ten in the Log', 'Catch 10 kinds of fish.', 'fishKinds', 10, { coins: 2500, pots: { starlight: 1 } }),
    Q('q10', 'Night Owl', 'Roll 50 times at night.', 'nightRolls', 50, { mats: { moonsilk: 3 } }),
    Q('q11', 'Index Keeper', 'Discover 25 different auras.', 'discover', 25, { coins: 1500, pots: { starlight: 1 } }),
    Q('q21', 'Golden Run', 'Get gold in a rift.', 'riftGold', 1, { coins: 4000, mats: { riftshard: 6 } }),
    Q('q12', 'Thousand Pulls', 'Roll 1,000 times.', 'rolls', 1000, { coins: 3000, pots: { oracle: 1 } }),
    Q('q13', 'Epic Proportions', 'Roll an Epic aura or better.', 'tier', 3, { coins: 5000, pots: { heavenly: 1 } }),
    Q('q14', 'Stormchaser', 'Witness 5 different weathers.', 'weathers', 5, { pots: { lure: 2 } }),
    Q('q15', 'Legend', 'Roll a Legendary aura or better.', 'tier', 4, { coins: 20000, pots: { eclipse: 1 } }),
    Q('q22', 'Master Angler', 'Catch 20 kinds of fish.', 'fishKinds', 20, { coins: 25000, pots: { eclipse: 1 } }),
    Q('q16', 'Ten Thousand', 'Roll 10,000 times.', 'rolls', 10000, { coins: 30000 }),
    Q('q17', 'Mythmaker', 'Roll a Mythic aura or better.', 'tier', 5, { coins: 100000 }),
  ];
})();
