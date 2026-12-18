// 15 The Early Echo — echoes come back a day late. Eli's come back a day early, which saves everybody on the old bridge.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, ground, house, text3D, sign,
    glow, burst, townsperson, street, collider, rng, tree, car, balloon, door } = L;

  const DAY = { top: '#3f9cf0', mid: '#bfe2ff', bot: '#ffe8c8', sun: { color: '#fff0d8', i: 2.5, dir: [.4, 1, .5] }, hemi: { sky: '#ffffff', ground: '#c0a080', i: 1.1 }, fog: ['#e4eefa', 40, 180] };
  const FRIDAY = { top: '#5a7ac0', mid: '#d0c8e8', bot: '#f0d8c8', sun: { color: '#ffe0c8', i: 2.0, dir: [-.5, .8, .5] }, hemi: { sky: '#f0e8ff', ground: '#a08878', i: 1.05 }, fog: ['#d8d0ea', 35, 160] };
  const MORNING = { top: '#6ab8ff', mid: '#ffd8c8', bot: '#fff0d0', sun: { color: '#ffe0b8', i: 2.2, dir: [.8, .6, .5] }, hemi: { sky: '#fff0e8', ground: '#b09070', i: 1.1 }, fog: ['#ffe4d8', 35, 160] };
  const NIGHT = { top: '#0a1030', mid: '#283070', bot: '#3a3060', stars: 1, sun: { color: '#b9c6ff', i: .9, dir: [-.4, 1, .6] }, hemi: { sky: '#7f8ce0', ground: '#2b2a52', i: 1.0 }, fog: ['#283070', 30, 130], exposure: 1.4, fill: .4 };
  S.palette = DAY;

  const ELI = S.cast('eli', { age: 'kid', skin: '#f5cfae', hair: { style: 'curly', color: '#6a3a1a' }, top: { type: 'vest', color: '#2fa37a', shirt: '#ffffff' }, pants: '#3b3b46', shoes: '#ffd23f', speaker: 'eli' });
  const MOM = S.cast('mom', { age: 'adult', girl: true, skin: '#f5cfae', hair: { style: 'ponytail', color: '#6a3a1a' }, top: { type: 'sweater', color: '#ff8a65' }, pants: '#3b3b46', shoes: '#ffffff' });
  const GRAN = S.cast('gran', { age: 'adult', girl: true, skin: '#f0c8a0', hair: { style: 'bun', color: '#e8e8ee' }, top: { type: 'sweater', color: '#4db6ac' }, pants: '#5a5a66', shoes: '#ffffff' });
  const PURPLE = '#7c5cff', H = 3, GAP = 3;

  // ---------- helpers ----------
  // the canyon: two cliffs with a river between (x from -GAP to GAP); people stand on top with floor H
  const canyon = (k, P, o = {}) => {
    k.palette(P);
    k.backdropOpts = { r0: 30 };
    ground(k, P === NIGHT ? '#3a6a4a' : '#8fc46e', { tile: 3 });
    const rock = P === NIGHT ? '#6a5a72' : '#d09a6a', top = P === NIGHT ? '#3f7a52' : '#8fd46e';
    for (const sx of [-1, 1]) {
      k.add(block(14, H, 18, rock, { x: sx * (GAP + 7), r: .1 }), { col: 'cliff' });
      const g = block(14, .06, 18, top, { x: sx * (GAP + 7), y: H, r: 0 }); g.userData.fx = true; k.add(g);
      for (let i = 0; i < 3; i++) { const st = block(.2, .3, 18, sx > 0 ? '#c08a5a' : '#c08a5a', { x: sx * (GAP + .05), y: .5 + i * .9, r: 0 }); st.userData.fx = true; k.add(st); }
    }
    const river = block(2 * GAP - .02, .1, 40, '#3fb6e8', { y: 0, r: 0, m: { rough: .15, emissive: '#1f7ab8', ei: .2 } }); river.userData.fx = true; k.add(river);
    if (o.trees !== false) [[-9, -7], [8.5, -5.5], [-12, -2], [11, 3]].forEach(([x, z], i) => { const t = tree({ h: 3, seed: 70 + i, leaf: P === NIGHT ? '#2f6a48' : '#4caf50' }); t.position.set(x, H, z); k.add(t, { col: 'ctree' + i }); });
  };
  const bridge = (k, z = 0) => {
    const g = group(k.world, 0, H, z);
    const deck = block(2 * GAP - .04, .14, 1.6, '#a0703a', { parent: g, y: -.14, r: .02 });
    for (let i = 0; i < 10; i++) { const p = box(.06, .02, 1.6, '#7a5028', { parent: g, x: -GAP + .3 + i * .6, y: .005, r: 0 }); p.userData.fx = true; }
    for (const sz of [-1, 1]) { block(2 * GAP - .04, .06, .06, '#7a5028', { parent: g, y: .9, z: sz * .78, r: 0 }); for (let i = 0; i < 6; i++) block(.06, .9, .06, '#7a5028', { parent: g, x: -GAP + .4 + i * 1.04, z: sz * .78, r: 0 }); }
    g.traverse(m => { if (m.isMesh && !m.userData.fx) collider(m, 'bridge', true); });
    return g;
  };
  // a shout: big text floating out of the canyon
  const shout = (k, str, c, x, y, z, s = .5, ry = 0) => { const t = text3D(str, s, c, { ei: .8 }); t.position.set(x, y, z); t.rotation.y = ry; t.traverse(m => m.userData.fx = true); k.add(t); return t; };
  const label = shout;
  const pop = (o, t, t0, t1 = 1e9) => { o.visible = t > t0 && t < t1; o.scale.setScalar(Math.max(.01, ease.back(clamp((t - t0) / .3)))); };
  const ring = (k, x, y, z) => { const g = group(k.world, x, y, z); for (let i = 0; i < 3; i++) { const r = group(g); for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const m = box(a ? .06 : .5, b ? .06 : .5, .03, PURPLE, { parent: r, x: a * .3, y: b * .3, r: 0, cast: false, m: { emissive: PURPLE, ei: .7 } }); m.userData.fx = true; } } g.traverse(m => m.userData.fx = true); g.update = (T, on = true) => g.children.forEach((r, i) => { const u = (T * .8 + i / 3) % 1; r.scale.setScalar(.4 + u * 2.2); r.visible = on && u < .9; }); return g; };
  const cup = { armL: { fwd: 2.0, out: .35, twist: .4 }, armR: { fwd: 2.0, out: .35, twist: -.4 } };
  const ear = { armR: { out: 2.2, fwd: .3 } };

  // ================= SHOTS =================

  // 0. In my town, echoes come back late. You yell hello at the canyon
  S.shot('In my town', k => {
    canyon(k, DAY);
    const eli = k.person('eli', { x: -3.9, z: .6, face: 1.0, floor: H });
    const man = k.person(townsperson(1501, { age: 'adult' }), { x: -4.9, z: -.9, face: 1.4, floor: H });
    const tY = k.at('yell hello');
    const hi = shout(k, 'HELLO!', '#ffffff', -3.7, H + 2.3, -.6, .34); hi.rotation.y = .45;
    const rg = ring(k, -3.0, H + 1.5, -1.0);
    k.shadow(-3, H, 0, 10);
    k.cam([{ t: 0, pos: [-1.2, H + 1.5, 4.0], look: [-3.6, H + 1.15, .2], fov: 56 }, { t: 1, pos: [-1.4, H + 1.4, 3.5], look: [-3.7, H + 1.1, .3], fov: 54 }]);
    return t => {
      pop(hi, t, tY + .3); hi.position.y = H + 2.4 + clamp((t - tY - .3) / 1.5) * .5; rg.update(k.T, t > tY);
      man.set(k.T, merge(t > tY ? cup : {}, { face: t > tY ? { mouth: 'scream', eyes: 'closed' } : { mouth: 'smile' } }));
      eli.set(k.T, { head: { yaw: t > tY ? .6 : -.2 }, face: { mouth: 'smile', eyes: 'happy' } });
    };
  });

  // 1. on Monday, and it yells back on Tuesday. People use it like a phone.
  S.shot('on Monday', k => {
    canyon(k, DAY);
    const eli = k.person('eli', { x: -3.9, z: .6, face: 1.0, floor: H });
    const man = k.person(townsperson(1501, { age: 'adult' }), { x: -4.9, z: -.9, face: 1.4, floor: H });
    const tT = k.at('Tuesday'), tB = k.at('yells back'), tP = k.at('like a phone');
    const mon = label(k, 'MONDAY', '#e53935', -3.9, H + 2.6, -.6, .26); mon.rotation.y = .45;
    const tue = label(k, 'TUESDAY', '#3f7be0', -3.9, H + 2.6, -.6, .26); tue.rotation.y = .45;
    const hi = shout(k, 'HELLO!', '#ffffff', -2.4, H + 2.1, -.6, .34); hi.rotation.y = .45;
    const rg = ring(k, -2.4, H + 1.4, -.8);
    k.shadow(-3, H, 0, 10);
    k.cam([{ t: 0, pos: [-1.2, H + 1.5, 4.0], look: [-3.6, H + 1.15, .2], fov: 56 }, { t: 1, pos: [-1.4, H + 1.4, 3.5], look: [-3.7, H + 1.1, .3], fov: 54 }]);
    return t => {
      pop(mon, t, 0, tB + .1); pop(tue, t, tT);
      pop(hi, t, tT + .3); hi.position.x = lerp(-2.6, -3.7, clamp((t - tT - .3) / 1.4)); rg.update(k.T, t > tT);
      man.set(k.T, merge(t > tT ? ear : {}, { face: t > tT ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'flat' } }));
      eli.set(k.T, merge(t > tP ? pose.point('L', .2) : {}, { head: { yaw: t > tP ? 0 : .5 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 2. You shout today, and your grandma hears it tomorrow.
  S.shot('You shout today', k => {
    canyon(k, DAY);
    const man = k.person(townsperson(1502, { age: 'adult', girl: true }), { x: -5.3, z: -.1, face: 1.3, floor: H });
    const gran = k.person('gran', { x: 4.2, z: -1.4, face: -1.2, floor: H });
    const eli = k.person('eli', { x: -3.9, z: .6, face: 1.0, floor: H });
    const tG = k.at('grandma'), tM = k.at('tomorrow');
    const hl = shout(k, 'I LOVE YOU!', '#ff6fb5', -3.8, H + 2.4, -.6, .22); hl.rotation.y = .45;
    const tm = label(k, 'TOMORROW', '#3f7be0', -3.9, H + 2.4, -.6, .24); tm.rotation.y = .45;
    k.shadow(0, H, 0, 12);
    k.cam([{ t: 0, pos: [-1.3, H + 1.45, 3.6], look: [-3.7, H + 1.1, .2], fov: 55 }, { t: 1, pos: [-1.1, H + 1.5, 4.0], look: [-3.6, H + 1.15, .2], fov: 56 }]);
    return t => {
      pop(hl, t, .2, tG); pop(tm, t, tM);
      man.set(k.T, merge(t < tG ? cup : {}, { face: t < tG ? { mouth: 'scream', eyes: 'closed' } : { mouth: 'smile' } }));
      gran.set(k.T, merge(t > tM ? ear : {}, { face: t > tM ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'smile' } }));
      eli.set(k.T, { head: { yaw: .3 }, face: { mouth: 'smile', eyes: 'happy' } });
    };
  });

  // 3. My echoes are different. Mine come back early. I hear them
  S.shot('My echoes', k => {
    canyon(k, DAY);
    const eli = k.person('eli', { x: -3.9, z: .6, face: 1.0, floor: H });
    const tE = k.at('early');
    const ea = label(k, 'EARLY', PURPLE, -3.7, H + 2.3, -.4, .32); ea.rotation.y = .45;
    const rg = ring(k, -2.6, H + 1.4, -.8);
    k.shadow(-3, H, 0, 8);
    k.cam([{ t: 0, pos: [-1.2, H + 1.5, 4.0], look: [-3.6, H + 1.15, .2], fov: 56 }, { t: 1, pos: [-1.4, H + 1.4, 3.5], look: [-3.7, H + 1.1, .3], fov: 54 }]);
    return t => {
      pop(ea, t, tE); rg.update(k.T, t > tE - .5);
      eli.set(k.T, merge(t > tE ? ear : {}, { head: { yaw: t > tE ? .4 : -.1 }, face: t > tE ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 4. a whole day before I say them. Mostly, it's confusing.
  S.shot('a whole day', k => {
    canyon(k, DAY);
    const eli = k.person('eli', { x: -3.9, z: .6, face: 1.0, floor: H });
    const tC = k.at('confusing');
    const d1 = label(k, '1 DAY BEFORE', PURPLE, -4.0, H + 2.3, -.4, .2); d1.rotation.y = .45;
    const q = label(k, '?', '#ffffff', -3.6, H + 2.2, .2, .5);
    k.shadow(-3, H, 0, 8);
    k.cam([{ t: 0, pos: [-1.2, H + 1.5, 4.0], look: [-3.6, H + 1.15, .2], fov: 56 }, { t: 1, pos: [-1.4, H + 1.4, 3.5], look: [-3.7, H + 1.1, .3], fov: 54 }]);
    return t => {
      pop(d1, t, 0, tC - .1); pop(q, t, tC); q.rotation.z = Math.sin(k.T * 4) * .2;
      eli.set(k.T, merge(t > tC ? { armR: { out: 2.7, fwd: .5 } } : {}, { head: { roll: t > tC ? Math.sin(k.T * 3) * .15 : 0 }, face: t > tC ? { mouth: 'wobbly', eyes: 'squint', brows: 'up' } : { mouth: 'o', brows: 'up' } }));
    };
  });

  // 5. Last week, I heard myself yell, not the purple one! I still don't know what that was about.
  S.shot('Last week', k => {
    canyon(k, DAY);
    const eli = k.person('eli', { x: -3.9, z: .6, face: 1.0, floor: H });
    const tN = k.at('not the purple'), tS = k.at('I still');
    const np = shout(k, 'NOT THE PURPLE ONE!', PURPLE, -4.1, H + 2.3, -.6, .16); np.rotation.y = .45;
    const rg = ring(k, -2.6, H + 1.4, -.8);
    k.shadow(-3, H, 0, 10);
    k.cam([{ t: 0, pos: [-1.2, H + 1.5, 4.0], look: [-3.6, H + 1.15, .2], fov: 56 }, { t: 1, pos: [-1.4, H + 1.4, 3.5], look: [-3.7, H + 1.1, .3], fov: 54 }]);
    return t => {
      pop(np, t, tN, tS + .4); rg.update(k.T, t > tN - .2 && t < tS);
      eli.set(k.T, merge(t > tS ? pose.shrug() : t > tN ? ear : {}, { head: { yaw: t > tS ? 0 : .5 }, face: t > tS ? { mouth: 'flat', eyes: 'squint', brows: 'up' } : { mouth: 'o', eyes: 'wide', brows: 'up' } }));
    };
  });

  // 6. Then on Friday, the canyon yelled in my voice, everybody get off the bridge!
  S.shot('Then on Friday', k => {
    canyon(k, FRIDAY);
    const br = bridge(k, -4);
    const walkers = [0, 1, 2].map(i => k.person(townsperson(1511 + i, { age: i === 1 ? 'kid' : 'adult' }), { x: -1.6 + i * 1.4, z: -4, face: i % 2 ? -PI / 2 : PI / 2, floor: H }));
    const eli = k.person('eli', { x: -4.4, z: .2, face: .2, floor: H });
    const tF = k.at('Friday'), tE = k.at('everybody get');
    const fr = label(k, 'FRIDAY', '#ff8a65', -4.2, H + 2.5, -.4, .3); fr.rotation.y = -.6;;
    const ev = shout(k, 'EVERYBODY GET OFF THE BRIDGE!', PURPLE, -1.0, H + 2.6, -4, .26); ev.rotation.y = -.7;;
    const rg = ring(k, -1.0, H + 1.6, -3.0);
    k.shadow(-1, H, -2, 12);
    k.cam([{ t: 0, pos: [-6.0, H + 1.6, 3.0], look: [-1, H + .6, -4], fov: 60 }, { t: 1, pos: [-6.1, H + 1.5, 2.6], look: [-1, H + .6, -4], fov: 60 }]);
    return t => {
      pop(fr, t, tF, tE); pop(ev, t, tE); rg.update(k.T, t > tE - .2);
      walkers.forEach((p, i) => { p.root.position.x = -1.6 + i * 1.4 + Math.sin(k.T * .6 + i) * .4 * (i % 2 ? -1 : 1); p.set(k.T, merge(pose.walk(k.T * 5 + i, .3), { face: { mouth: 'smile' }, floor: H })); });
      eli.set(k.T, merge(t > tE ? pose.scared() : {}, { head: { yaw: t > tE ? .7 : 0 }, face: t > tE ? { mouth: 'scream', eyes: 'wide', brows: 'up' } : { mouth: 'smile' } }));
    };
  });

  // 7. So the next morning, I ran to the bridge, and I yelled it.
  S.shot('So the next', k => {
    canyon(k, MORNING);
    const br = bridge(k, -4);
    const walkers = [0, 1, 2].map(i => k.person(townsperson(1511 + i, { age: i === 1 ? 'kid' : 'adult' }), { x: -1.6 + i * 1.4, z: -4, face: i % 2 ? -PI / 2 : PI / 2, floor: H }));
    const eli = k.person('eli', { x: -4.6, z: .6, face: PI - .4, floor: H });
    const tR = k.at('ran to'), tY = k.at('yelled it');
    const ev = shout(k, 'GET OFF THE BRIDGE!', '#e53935', -.6, H + 2.3, -3.6, .24); ev.rotation.y = -.6;
    k.shadow(-2, H, -2, 12);
    k.cam([{ t: 0, pos: [-6.0, H + 1.6, 3.0], look: [-1, H + .6, -4], fov: 60 }, { t: 1, pos: [-6.1, H + 1.5, 2.6], look: [-1, H + .6, -4], fov: 60 }]);
    return t => {
      const u = span(t, tR - .2, tY - .1);
      eli.root.position.set(lerp(-4.6, -3.8, u), H, lerp(.6, -2.6, u)); eli.root.rotation.y = u < 1 ? PI - .27 : .9;
      eli.set(k.T, merge(u > 0 && u < 1 ? pose.run(k.T * 9, .8) : t > tY ? cup : {}, { face: t > tY ? { mouth: 'scream', eyes: 'closed' } : { mouth: 'flat', brows: 'focus' }, floor: H }));
      pop(ev, t, tY + .15);
      walkers.forEach((p, i) => { p.root.position.x = -1.6 + i * 1.4 + Math.sin(k.T * .6 + i) * .4 * (i % 2 ? -1 : 1); p.set(k.T, merge(pose.walk(k.T * 5 + i, .3), { head: { yaw: t > tY ? (i % 2 ? .9 : -.9) : 0 }, face: t > tY ? { mouth: 'o', eyes: 'wide' } : { mouth: 'smile' }, floor: H })); });
    };
  });

  // 8. And everybody got off. Ten seconds later, the old bridge
  S.shot('And everybody got', k => {
    canyon(k, MORNING);
    const br = bridge(k, -4);
    const eli = k.person('eli', { x: -3.8, z: -2.6, face: .9, floor: H });
    // the walkers run off: two to the left cliff, one to the right
    const run = [[-1.6, -5.6, -4.8, -4.0], [-.2, 5.4, -5.0, -4.0], [1.2, 6.6, -2.9, -4.0]].map(([x0, x1, z1, z0], i) => [k.person(townsperson(1511 + i, { age: i === 1 ? 'kid' : 'adult' }), { x: x0, z: z0, face: x1 < 0 ? -PI / 2 : PI / 2, floor: H }), x0, x1, z1, z0]);
    const tS = k.at('Ten seconds');
    const tn = label(k, '10 SECONDS', '#ff8a65', -1, H + 2.6, -4, .34); tn.rotation.y = -.7;;
    k.shadow(-1, H, -3, 12);
    k.cam([{ t: 0, pos: [-6.0, H + 1.6, 3.0], look: [-1, H + .6, -4], fov: 60 }, { t: 1, pos: [-6.1, H + 1.5, 2.6], look: [-1, H + .6, -4], fov: 60 }]);
    return t => {
      pop(tn, t, tS);
      run.forEach(([p, x0, x1, z1, z0], i) => { const u = span(t, 0, 1.8 + i * .25, x => clamp(x)); const x = lerp(x0, x1, u); p.root.position.set(x, H, lerp(z0, z1, clamp((Math.abs(x) - GAP - .5) / 1.5))); p.root.rotation.y = x1 < 0 ? -PI / 2 : PI / 2; p.set(k.T, merge(u < 1 ? pose.run(k.T * 9 + i, .7) : pose.cheer(k.T), { face: { mouth: u < 1 ? 'scream' : 'grin', eyes: u < 1 ? 'wide' : 'happy' }, floor: H })); });
      eli.set(k.T, merge(pose.wave(k.T, 'L', 8), { face: { mouth: 'grin', brows: 'up' }, floor: H }));
    };
  });

  // 9. fell into the river. Nobody got hurt. Not even a little.
  S.shot('fell into', k => {
    canyon(k, MORNING);
    const br = bridge(k, -4);
    const eli = k.person('eli', { x: -3.8, z: -2.6, face: .9, floor: H });
    const folk = [[-4.4, -5.2], [5.4, -3.6], [-5.7, -1.5]].map(([x, z], i) => k.person(townsperson(1511 + i, { age: i === 1 ? 'kid' : 'adult' }), { x, z, face: x < 0 ? .8 : -.8, floor: H }));
    const sp = burst({ n: 60, colors: ['#ffffff', '#9fdcff', '#3fb6e8'], speed: 3, gravity: 5, life: 1.4, size: .1, seed: 31 }); sp.position.set(0, .3, -4); k.add(sp);
    const tH = k.at('Nobody got');
    k.shadow(-1, H, -3, 12);
    k.cam([{ t: 0, pos: [-6.0, H + 1.6, 3.0], look: [-1, H + .6, -4], fov: 60 }, { t: 1, pos: [-6.1, H + 1.5, 2.6], look: [-1, H + .6, -4], fov: 60 }]);
    return t => {
      const f = ease.in(clamp(t / .7));
      br.position.y = H - f * (H - .3);
      sp.update(t - .65);
      folk.forEach((p, i) => p.set(k.T, merge(t > tH ? pose.cheer(k.T + i) : pose.scared(), { face: t > tH ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'o', eyes: 'wide' }, floor: H })));
      eli.set(k.T, merge(t > tH ? pose.cheer(k.T) : {}, { head: { yaw: t > tH ? -.4 : .6 }, face: t > tH ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'o', eyes: 'wide', brows: 'up' }, floor: H }));
    };
  });

  // 10. Now the whole town listens to the canyon every night, just in case.
  S.shot('Now the whole', k => {
    canyon(k, NIGHT);
    const folk = [[-4.2, -2.6], [-5.2, -4.0], [4.6, -1.4], [5.6, .4], [-6.4, -1.8]].map(([x, z], i) => k.person(townsperson(1521 + i, { age: i % 2 ? 'kid' : 'adult' }), { x, z, face: x < 0 ? PI / 2 - .2 : -PI / 2 + .2, floor: H }));
    const eli = k.person('eli', { x: -3.9, z: .6, face: 1.0, floor: H });
    const mom = k.person('mom', { x: -5.0, z: -.4, face: 1.2, floor: H });
    k.shadow(0, H, 0, 14);
    k.cam([{ t: 0, pos: [-1.2, H + 1.5, 4.0], look: [-3.6, H + 1.15, .2], fov: 56 }, { t: 1, pos: [-1.4, H + 1.4, 3.5], look: [-3.7, H + 1.1, .3], fov: 54 }]);
    return t => {
      folk.forEach((p, i) => p.set(k.T, merge(ear, { head: { roll: .15 }, face: { mouth: 'flat', eyes: 'squint' }, floor: H })));
      eli.set(k.T, merge(ear, { head: { roll: .15 }, face: { mouth: 'smile', eyes: 'squint' }, floor: H }));
      mom.set(k.T, merge(ear, { face: { mouth: 'smile' }, floor: H }));
    };
  });

  // 11. Last night, I heard myself say, Sorry, Mom. I didn't know it was the purple one.
  S.shot('Last night', k => {
    canyon(k, NIGHT);
    const eli = k.person('eli', { x: -3.9, z: .6, face: 1.0, floor: H });
    const mom = k.person('mom', { x: -5.1, z: .2, face: 1.3, floor: H });
    const tS = k.at('Sorry, Mom'), tP = k.at('purple one');
    const so = shout(k, 'SORRY, MOM...', PURPLE, -4.0, H + 2.3, -.6, .22); so.rotation.y = .45;
    const rg = ring(k, -2.6, H + 1.4, -.8);
    k.shadow(-3, H, 0, 10);
    k.cam([{ t: 0, pos: [-1.2, H + 1.5, 4.0], look: [-3.6, H + 1.15, .2], fov: 56 }, { t: 1, pos: [-1.4, H + 1.4, 3.5], look: [-3.7, H + 1.1, .3], fov: 54 }]);
    return t => {
      pop(so, t, tS); rg.update(k.T, t > tS - .2);
      mom.set(k.T, { head: { yaw: t > tP ? -.6 : .2 }, face: t > tP ? { mouth: 'flat', eyes: 'squint', brows: 'down' } : { mouth: 'o', brows: 'up' }, floor: H });
      eli.set(k.T, merge(t > tS ? pose.scared() : ear, { head: { yaw: t > tP ? .5 : 0 }, face: { mouth: t > tS ? 'wobbly' : 'flat', eyes: 'wide', brows: 'up' }, floor: H }));
    };
  });

  // 12. So today, I'm staying away from anything purple.
  S.shot('So today', k => {
    k.palette(DAY);
    k.backdropOpts = { r0: 30 };
    ground(k, '#8fd46e', { tile: 3 });
    const rd = block(60, .02, 3.4, '#c9c4b8', { y: -.016, z: 1.2, r: 0 }); rd.userData.fx = true; k.add(rd);
    street(k, { n: 4, z: -7, spacing: 7.5, seed: 75 });
    const pc = car(PURPLE); pc.position.set(3.4, 0, 1.4); k.add(pc, { col: 'pcar' });
    const mb = group(k.world, -2.4, 0, -1.2); block(.12, 1.0, .12, '#555', { parent: mb }); block(.5, .45, .7, PURPLE, { parent: mb, y: 1.0, r: .1 }); mb.traverse(m => { if (m.isMesh) collider(m, 'mailbox', false); });
    const bl = balloon ? balloon(PURPLE) : null; if (bl) { bl.position.set(-2.4, 1.46, -1.0); bl.traverse(m => m.userData.fx = true); k.add(bl); }
    const eli = k.person('eli', { x: .2, z: .9, face: .2 });
    const tA = k.at('staying away'), tP = k.at('anything purple');
    const no = label(k, 'NO PURPLE', PURPLE, .4, 2.6, .4, .3);
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [.6, 1.5, 6.0], look: [.4, 1.2, -.4], fov: 58 }, { t: 1, pos: [.5, 1.4, 5.2], look: [.3, 1.1, -.2], fov: 56 }]);
    return t => {
      if (bl) bl.rotation.z = Math.sin(k.T * 2) * .05;
      pop(no, t, tP + .2);
      const u = span(t, tA - .2, tA + .6);
      eli.root.position.x = .2 - u * .3;
      eli.set(k.T, merge(t > tA ? { armL: { fwd: .3, out: .05 }, armR: { fwd: .3, out: .05 } } : {}, { torso: { lean: t > tA ? -.1 : 0 }, head: { yaw: Math.sin(k.T * 2.5) * .7 }, face: { mouth: 'flat', eyes: 'squint', brows: 'down' } }));
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'adventure' }, { at: 'My echoes', mood: 'mystery' }, { at: 'Then on Friday', mood: 'tense' }, { at: 'fell into', mood: 'heroic' }, { at: 'Now the whole', mood: 'dreamy' }, { at: 'So today', mood: 'comedy' }]);
  S.sfx('whoosh', 'yell hello', { gain: .4 }); S.sfx('chime', 'Tuesday', { gain: .5 }); S.sfx('ding', 'tomorrow', { gain: .4 });
  S.sfx('chime2', 'early'); S.sfx('whisper', 'not the purple', { gain: .5 }); S.sfx('drumroll', 'Friday', { gain: .4 });
  S.sfx('gasp', 'everybody get', { gain: .5 }); S.sfx('step', 'ran to', { gain: .5 }); S.sfx('crack', 'Ten seconds', { gain: .4 });
  S.sfx('crack', 'fell into'); S.sfx('splash', 'the river'); S.sfx('tada', 'Not even', { gain: .4 });
  S.sfx('whisper', 'Sorry, Mom', { gain: .5 }); S.sfx('pop', 'anything purple', { gain: .4 });
}
