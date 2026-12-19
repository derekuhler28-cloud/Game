// 22 The Bouncy Town — the ground is bouncy and everybody bounces, except Jay, who just flops.
// When a kitten floats away on a balloon, Jay lies down flat and catches it. Now he's the town's landing pad.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, house, tree, fence, building, sign, balloon,
    burst, townsperson, street, crowd, quadruped, label, pop, inHand, outdoor, fxAll, backpack, paper, rock, bush } = L;

  const DAY = { top: '#2f95ff', mid: '#bfe4ff', bot: '#f0fbff', sun: { color: '#fff4dc', i: 2.6, dir: [.4, 1, .6] }, hemi: { sky: '#ffffff', ground: '#a8d08a', i: .95 }, fog: ['#d6eeff', 40, 180], exposure: 1.0 };
  const WIND = { top: '#5a8fd8', mid: '#d4e6f4', bot: '#f4f8fc', sun: { color: '#f8f4ec', i: 2.2, dir: [-.4, 1, .6] }, hemi: { sky: '#ffffff', ground: '#98b88a', i: 1.0 }, fog: ['#dbe8f2', 35, 160], exposure: 1.0 };
  const GOLD = { top: '#4a9cf0', mid: '#ffe0b8', bot: '#fff0d8', sun: { color: '#ffe0b0', i: 2.3, dir: [-.6, .8, .6] }, hemi: { sky: '#fff4e8', ground: '#b0b070', i: 1.0 }, fog: ['#ffe8d0', 40, 170], exposure: 1.0 };
  S.palette = DAY;
  const BLUE = '#1c7ed6';

  S.cast('jay', { age: 'kid', skin: '#c98d63', hair: { style: 'curly', color: '#1b1b22' }, top: { type: 'hoodie', color: '#3fbf7f' }, pants: '#2f3f6a', shoes: '#ff4d4d', speaker: 'jay' });
  const GRANDMA = { name: 'grandma', age: 'adult', girl: true, skin: '#f1c7a3', hair: { style: 'bun', color: '#e0e0e0' }, top: { type: 'sweater', color: '#b07cff' }, pants: '#6d4c8a', shoes: '#5a3a22' };
  const MAILMAN = { name: 'mailman', age: 'adult', skin: '#a8714c', hair: { style: 'short', color: '#2b1d14', mustache: true }, top: { type: 'tshirt', color: '#3a6fd8', badge: '#ffd23f' }, pants: '#2f3f6a', shoes: '#1a1a1a', hat: 'cap', hatColor: '#3a6fd8' };

  const bounce = (T, per = .9, h = .9, ph = 0) => h * Math.abs(Math.sin(PI * (T + ph) / per));
  const tuck = (y) => { const k2 = clamp(y / .4); return { legL: { fwd: .5 * k2 }, legR: { fwd: .5 * k2 }, armL: { out: .6 + .6 * k2 }, armR: { out: .6 + .6 * k2 } }; };
  // a ring that spreads where somebody lands
  const ripple = (k, x, z, c = '#ffffff') => { const g = group(k.world, x, .01, z); for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) box(a ? .06 : 1, .015, a ? 1 : .06, c, { parent: g, x: a * .5, z: b * .5, r: 0, cast: false, m: { opacity: .6 } }); fxAll(g); g.tick = u => { g.scale.setScalar(.4 + u * 1.6); g.children.forEach(m => m.material.opacity = .55 * (1 - u)); g.visible = u > 0 && u < 1; }; return g; };
  const cup = () => { const g = group(); block(.09, .13, .09, '#ffffff', { parent: g, y: -.15 }); box(.1, .03, .1, '#8a4b2a', { parent: g, y: -.02, r: .01 }); return g; };
  const bag = (c = '#f2d38a') => { const g = group(); block(.24, .28, .14, c, { parent: g, y: -.34 }); box(.1, .1, .1, '#ff6b6b', { parent: g, y: -.04, x: .05, r: .03 }); box(.08, .14, .02, '#7fd35e', { parent: g, y: -.02, x: -.05, r: 0 }); return g; };
  const kitten = (name = 'kitten') => { const c = quadruped('cat', { name, color: '#ffb347', color2: '#fff4e0' }); c.root.scale.setScalar(.55); return c; };
  const town = (k, P = DAY, o = {}) => { outdoor(k, P, { grass: '#7fd35e', r0: o.r0 ?? 30 }); if (o.street !== false) street(k, { n: o.n ?? 4, z: o.z ?? -8, spacing: 7, seed: o.seed ?? 221 }); };

  // ================= SHOTS =================

  // 0. In my town, the ground is bouncy. Every sidewalk, every street, every backyard.
  S.shot('In my town', k => {
    town(k);
    const ppl = [[-2.6, -2.6, .3], [2.4, -3.0, -.3], [-.6, -4.6, 0], [1.2, -1.8, -.2]].map(([x, z, f], i) => k.person(townsperson(2201 + i), { x, z, face: f }));
    const rp = ppl.map(p => ripple(k, p.x, p.z));
    const jay = k.person('jay', { x: 0, z: .8, face: 0 });
    const lb = label(k, 'BOING!', BLUE, 0, 2.4, -1, .32);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [0, 1.5, 5.2], look: [0, 1.3, -1], fov: 58 }, { t: 1, pos: [0, 1.4, 4.6], look: [0, 1.25, -1], fov: 58 }]);
    return t => {
      pop(lb, t, k.at('bouncy'));
      ppl.forEach((p, i) => { const y = bounce(k.T, .8 + i * .1, 1.0 + i * .2, i * .3); p.set(k.T, merge(tuck(y), { y, ground: true, face: { mouth: 'grin', eyes: 'happy' } })); rp[i].tick(((k.T + i * .3) / (.8 + i * .1)) % 1); });
      jay.set(k.T, { head: { yaw: Math.sin(k.T * 1.2) * .4, pitch: -.15 }, face: { mouth: 'smile', eyes: 'open' } });
    };
  });

  // 1. You don't walk to school. You bounce. Grown-ups bounce to work with their coffee.
  S.shot("You don't", k => {
    town(k, DAY, { seed: 222 });
    const sch = building({ w: 9, h: 5, d: 5, color: '#ffe8a8', sign: 'SCHOOL', signFg: '#d63a3a' }); sch.position.set(3.5, 0, -9); k.add(sch, { col: 'school' });
    const kids = [0, 1].map(i => { const p = k.person(townsperson(2210 + i, { age: 'kid' }), { x: -3 + i * 1.3, z: -1.8 - i * .9, face: PI / 2 }); const bp = backpack(['#ff7043', '#5c6bc0'][i]); bp.position.set(0, .2, -.27); bp.scale.setScalar(.8); p.torso.add(bp); fxAll(bp); return p; });
    const ad = [0, 1].map(i => k.person(townsperson(2215 + i, { age: 'adult' }), { x: 2.5 - i * 1.7, z: -4.7, face: -PI / 2 }));
    const cups = ad.map(p => inHand(p, 'R', cup()));
    const jay = k.person('jay', { x: -.3, z: .6, face: .35 });
    const bp = backpack('#ffd23f'); bp.position.set(0, .2, -.25); bp.scale.setScalar(.8); jay.torso.add(bp); fxAll(bp);
    const tG = k.at('Grown-ups');
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [.3, 1.5, 4.8], look: [0, 1.4, -1.5], fov: 58 }, { t: 1, pos: [.1, 1.5, 4.4], look: [0, 1.4, -1.5], fov: 58 }]);
    return t => {
      kids.forEach((p, i) => { const y = bounce(k.T, .75, 1.1, i * .4); p.root.position.x = -3 + i * 1.3 + t * 1.1; p.set(k.T, merge(tuck(y), { y, face: { mouth: 'grin', eyes: 'happy' } })); });
      ad.forEach((p, i) => { p.visible = true; const y = t > tG - .3 ? bounce(k.T, .9, .9, i * .45) : 0; p.root.position.x = 2.5 - i * 1.5 - Math.max(0, t - tG + .3) * 1.0; p.set(k.T, merge(tuck(y), { armR: { fwd: 1.0, out: .1 }, y, face: { mouth: 'smile', eyes: 'happy' } })); });
      jay.set(k.T, merge(pose.walk(k.T * 5, .3), { head: { yaw: -.3 }, face: { mouth: 'flat' } }));
    };
  });

  // 2. My grandma bounces to the store with her shopping bags.
  S.shot('My grandma', k => {
    town(k, DAY, { seed: 223, n: 3 });
    const st = building({ w: 7, h: 4, d: 5, color: '#c8f0d8', sign: 'STORE', signFg: '#2b8a3e' }); st.position.set(-1.2, 0, -7.5); k.add(st, { col: 'store' });
    const gm = k.person(GRANDMA, { x: 1.6, z: -1.6, face: -PI / 2 + .3 });
    const b1 = inHand(gm, 'L', bag()), b2 = inHand(gm, 'R', bag('#c8e6ff'));
    const rp = ripple(k, 0, -1.6);
    const jay = k.person('jay', { x: -1.0, z: .5, face: .5 });
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [-.2, 1.5, 4.3], look: [0, 1.5, -1.3], fov: 58 }, { t: 1, pos: [-.3, 1.5, 4.0], look: [-.1, 1.6, -1.3], fov: 58 }]);
    return t => {
      const y = bounce(k.T, 1.0, 1.3); gm.root.position.x = 1.6 - t * .7;
      rp.position.x = gm.x; rp.tick((k.T / 1.0) % 1);
      gm.set(k.T, merge({ legL: { fwd: .3 * clamp(y / .4) }, legR: { fwd: .3 * clamp(y / .4) }, armL: { out: .5 }, armR: { out: .5 } }, { y, face: { mouth: 'grin', eyes: 'happy' } }));
      jay.set(k.T, merge(pose.wave(k.T, 'R', 8), { head: { yaw: -.3, pitch: -.2 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 3. Even the mailman bounces, and the letters go everywhere.
  S.shot('Even the mailman', k => {
    town(k, DAY, { seed: 224 });
    const mm = k.person(MAILMAN, { x: .6, z: -1.6, face: -.3 });
    const mb = group(); block(.4, .36, .2, '#8a5a2b', { parent: mb, y: -.1 }); mm.torso.add(mb); mb.position.set(.33, 0, 0); fxAll(mb);
    const R = L.rng(224); const lets = []; for (let i = 0; i < 12; i++) { const p = paper('#ffffff', false); p.scale.setScalar(.45); fxAll(p); k.add(p); lets.push({ p, vx: R.range(-1.6, 1.6), vy: R.range(1.5, 3.2), vz: R.range(-.4, 1.2), sp: R.range(-6, 6), t0: R.range(0, .6) }); }
    const jay = k.person('jay', { x: -.9, z: .6, face: .35 });
    const tE = k.at('everywhere');
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [-.2, 1.5, 4.3], look: [0, 1.6, -1], fov: 60 }, { t: 1, pos: [-.2, 1.5, 3.9], look: [0, 1.7, -1], fov: 60 }]);
    return t => {
      const y = bounce(k.T, .9, 1.4);
      mm.set(k.T, merge(tuck(y), { y, face: { mouth: t > tE ? 'o' : 'grin', eyes: t > tE ? 'wide' : 'happy' } }));
      lets.forEach(l => { const u = t - k.at('the letters') - l.t0; l.p.visible = u > 0; if (u > 0) { l.p.position.set(.6 + l.vx * u, Math.max(.02, 2.0 + l.vy * u - 2.5 * u * u), -1.6 + l.vz * u); l.p.rotation.set(l.sp * u, l.sp * u * .5, .3); } });
      jay.set(k.T, merge(t > tE ? { armL: { fwd: 2.2, out: .3 }, armR: { fwd: 2.2, out: .3 } } : {}, { head: { pitch: -.3, yaw: -.25 }, face: { mouth: t > tE ? 'o' : 'smile', eyes: t > tE ? 'wide' : 'open' } }));
    };
  });

  // 4. But I couldn't bounce. Not even a little. Every time I jumped, I landed with a flop.
  S.shot('But I', k => {
    town(k, DAY, { seed: 225, n: 3 });
    const jay = k.person('jay', { x: 0, z: 0, face: 0 });
    const tJ = k.at('Every time'), tF = k.at('flop');
    const lb = label(k, 'FLOP', BLUE, .5, .9, .4, .26);
    k.shadow(0, 0, 0, 9);
    k.cam([{ t: 0, pos: [0, 1.3, 3.6], look: [0, .9, 0], fov: 54 }, { t: 1, pos: [.9, 1.1, 3.4], look: [0, .5, 0], fov: 54 }]);
    return t => {
      pop(lb, t, tF);
      const j1 = pose.jumpHeight(t - (tJ - 2.0), .45, .18), j2 = pose.jumpHeight(t - tJ, .5, .2);
      const fl = span(t, tJ + .5, tJ + 1.0, ease.bounce);
      jay.root.rotation.x = PI / 2 * fl;
      jay.set(k.T, fl > 0 ? { armL: { out: 1.6 }, armR: { out: 1.6 }, face: { mouth: 'frown', eyes: 'closed' } } : merge({ y: j1 + j2, legL: { fwd: (j1 + j2) * 2 }, legR: { fwd: (j1 + j2) * 2 } }, { face: { mouth: t < tJ - 2.2 ? 'frown' : 'flat', brows: 'sad' } }));
    };
  });

  // 5. The other kids bounced over houses. I bounced over a pebble.
  S.shot('The other kids', k => {
    town(k, DAY, { street: false });
    const h = house({ wall: '#ffd6e0', roof: '#5f7fe0' }); h.position.set(0, 0, -6); k.add(h, { col: 'house' });
    const kids = [0, 1, 2].map(i => k.person(townsperson(2230 + i, { age: 'kid' }), { x: -4 + i * .9, z: -6 + (i - 1) * 1.8, face: PI / 2 }));
    const pb = rock(.14, '#9a9aa6'); pb.position.set(.55, 0, .5); k.add(pb, { col: 'pebble' });
    const jay = k.person('jay', { x: .05, z: .5, face: PI / 2 });
    const tP = k.at('I bounced');
    const lb = label(k, 'PEBBLE', BLUE, .55, .65, .9, .16);
    k.shadow(0, 0, -2, 12);
    k.cam([{ t: 0, pos: [-.2, 1.7, 5.4], look: [0, 2.2, -3], fov: 62 }, { t: 1, pos: [.4, 1.2, 3.8], look: [.4, 1.2, -1], fov: 62 }]);
    return t => {
      pop(lb, t, tP + .3);
      kids.forEach((p, i) => { const u = clamp((t - .2 - i * .3) / 2.4); p.root.position.x = lerp(-6.5, 6.5, u); const y = Math.sin(PI * u) * 7.6; p.set(k.T, merge(tuck(1), { y, face: { mouth: 'grin', eyes: 'happy' } })); p.root.visible = u > 0 && u < 1; });
      const u = span(t, tP + .2, tP + .9, x => clamp(x)); jay.root.position.x = .05 + u * 1.0;
      const y = Math.sin(PI * u) * .2;
      jay.set(k.T, merge({ y, legL: { fwd: y * 2 }, legR: { fwd: y * 2 }, armL: { out: .5 }, armR: { out: .5 } }, { head: { yaw: -.9 }, face: { mouth: 'flat', eyes: 'open', brows: 'sad' } }));
    };
  });

  // 6. Then one windy day, a little kitten floated up on a balloon. Higher and higher.
  S.shot('Then one', k => {
    town(k, WIND, { seed: 226 });
    const kt = kitten(); kt.place(.9, -1.2, -.4); k.add(kt.root);
    const bl = balloon('#ff4d6d', 1.2); fxAll(bl); k.add(bl);
    const jay = k.person('jay', { x: -.7, z: .5, face: .35 });
    const tH = k.at('Higher');
    const leaves = []; for (let i = 0; i < 10; i++) { const l = box(.08, .02, .06, ['#7fd35e', '#ffd23f'][i % 2], { r: 0, cast: false }); fxAll(l); k.add(l); leaves.push(l); }
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [-.4, 1.2, 4.2], look: [.2, 1.3, -1], fov: 58 }, { t: 1, pos: [-.6, .9, 4.0], look: [.3, 2.4, -1], fov: 62 }]);
    return t => {
      const up = Math.max(0, t - .8) * .9 + Math.max(0, t - tH) * .6;
      kt.set(k.T, { ground: up <= 0, y: up, wag: 8, pitch: -.3 });
      kt.root.rotation.z = Math.sin(k.T * 3) * .08 * clamp(up);
      bl.position.set(.9, kt.root.position.y + .25, -1.15);
      leaves.forEach((l, i) => { const u = (k.T * .5 + i / 10) % 1; l.position.set(-4 + u * 8, .4 + (i % 4) * .6 + Math.sin(u * 9) * .2, -1.5 + (i % 3)); l.rotation.set(u * 9, u * 5, 0); });
      jay.set(k.T, merge(t > tH ? pose.point('R', .8) : {}, { head: { yaw: -.3, pitch: -.2 - clamp(up / 3) * .4 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
    };
  });

  // 7. Everybody jumped for it. Too high. Too fast.
  S.shot('Everybody jumped', k => {
    town(k, WIND, { seed: 227 });
    const ppl = [[-1.9, -1.4], [1.6, -1.8], [-.2, -2.8], [2.8, -.6]].map(([x, z], i) => k.person(townsperson(2240 + i), { x, z, face: 0 }));
    const kt = kitten('kitten'); kt.place(.2, -2.0, .3); k.add(kt.root);
    const bl = balloon('#ff4d6d', 1.2); fxAll(bl); k.add(bl);
    const jay = k.person('jay', { x: -.6, z: .8, face: .2 });
    const tH = k.at('Too high'), tF = k.at('Too fast');
    const l1 = label(k, 'TOO HIGH', '#e03131', -.4, 3.0, -1, .26), l2 = label(k, 'TOO FAST', '#e03131', .4, 2.55, -1, .26);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [0, .9, 5.0], look: [0, 2.6, -1.5], fov: 64 }, { t: 1, pos: [0, .8, 4.6], look: [0, 2.8, -1.5], fov: 64 }]);
    return t => {
      pop(l1, t, tH, tF); pop(l2, t, tF);
      const ky = 4.2 + t * .6; kt.set(k.T, { ground: false, y: ky, wag: 8 }); kt.root.position.x = .2 + t * .35;
      bl.position.set(kt.root.position.x, ky + .25, -1.95);
      ppl.forEach((p, i) => { const y = bounce(k.T, 1.0, 2.2, i * .25); p.set(k.T, merge({ armL: { out: 2.7 }, armR: { out: 2.7 }, legL: { fwd: .2 }, legR: { fwd: .2 } }, { y, face: { mouth: 'o', eyes: 'wide' } })); });
      jay.set(k.T, merge({ armL: { fwd: .5, out: .4 }, armR: { fwd: .5, out: .4 } }, { head: { pitch: -.5, yaw: -.1 }, face: { mouth: 'frown', eyes: 'wide', brows: 'sad' } }));
    };
  });

  // 8. Then I had an idea. I lay down flat in the middle of the park.
  S.shot('Then I had', k => {
    town(k, WIND, { seed: 228, street: false });
    for (let i = 0; i < 5; i++) { const tr = tree({ h: 3.2, seed: i + 5 }); tr.position.set(-6 + i * 3, 0, -6 - (i % 2) * 1.5); k.add(tr, { col: 'tree' + i }); }
    const jay = k.person('jay', { x: 0, z: 0, face: 0 });
    const tL = k.at('I lay');
    const lb = label(k, 'IDEA!', '#f08c00', 0, 2.1, 0, .28);
    k.shadow(0, 0, 0, 9);
    k.cam([{ t: 0, pos: [0, 1.4, 3.4], look: [0, 1.0, 0], fov: 54 }, { t: .45, pos: [0, 1.6, 3.2], look: [0, .8, 0], fov: 54 }, { t: 1, pos: [0, 3.6, 1.6], look: [0, 0, -.5], fov: 54 }]);
    return t => {
      pop(lb, t, .2, tL);
      const u = span(t, tL + .3, tL + 1.3);
      jay.root.rotation.x = -PI / 2 * u;
      jay.set(k.T, u > 0 ? { armL: { out: 1.2 * u }, armR: { out: 1.2 * u }, legL: { out: .2 * u }, legR: { out: .2 * u }, face: { mouth: 'grin', eyes: 'open', brows: 'focus' } } : merge(pose.point('R', 1.4), { face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
    };
  });

  // 9. The balloon popped, and the kitten fell, right on my tummy. Plop. Soft and safe.
  S.shot('The balloon popped', k => {
    town(k, WIND, { seed: 228, street: false });
    for (let i = 0; i < 5; i++) { const tr = tree({ h: 3.2, seed: i + 5 }); tr.position.set(-6 + i * 3, 0, -6 - (i % 2) * 1.5); k.add(tr, { col: 'tree' + i }); }
    const jay = k.person('jay', { x: -.78, z: 0, face: -PI / 2 });
    jay.root.rotation.order = 'YXZ'; jay.root.rotation.x = -PI / 2;
    const kt = kitten('kitten'); kt.place(0, 0, .2); k.add(kt.root);
    const bl = balloon('#ff4d6d', 1.2); fxAll(bl); k.add(bl);
    const bs = burst({ n: 30, colors: ['#ff4d6d', '#ffffff'], speed: 2.5, size: .07 }); k.add(bs);
    const tP = k.at('popped'), tT = k.at('tummy'), tS = k.at('Soft and');
    const l1 = label(k, 'PLOP!', BLUE, -.35, 1.45, -.4, .2), l2 = label(k, 'SAFE', '#2b8a3e', .4, 1.2, -.4, .2);
    k.shadow(0, 0, 0, 9);
    k.cam([{ t: 0, pos: [0, 1.5, 3.0], look: [0, 1.6, 0], fov: 60 }, { t: .45, pos: [0, 1.9, 3.3], look: [0, .4, 0], fov: 60 }, { t: 1, pos: [0, 2.1, 2.9], look: [0, .3, 0], fov: 56 }]);
    let topY = null;
    return t => {
      pop(l1, t, k.at('Plop')); pop(l2, t, tS);
      jay.set(k.T, { armL: { out: 1.2 }, armR: { out: 1.2 }, legL: { out: .2 }, legR: { out: .2 }, face: t > tT ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'o', eyes: 'wide', brows: 'up' } });
      if (topY == null) { jay.root.updateMatrixWorld(true); topY = new THREE.Box3().setFromObject(jay.torsoMesh).max.y; }
      const fall = span(t, tP + .2, tT, x => clamp(x) * clamp(x));
      const y = t < tP + .2 ? 3.3 : lerp(3.3, topY + .03, fall);
      bl.visible = t < tP; bl.position.set(0, 3.55, .05);
      bs.position.set(0, 4.5, .05); bs.update(t - tP);
      kt.set(k.T, { ground: false, y: y + .0, wag: t > tT ? 2 : 9 });
      kt.root.position.y = y; kt.root.rotation.z = t < tT ? Math.sin(k.T * 9) * .2 : 0;
    };
  });

  // 10. Turns out, I'm not bad at bouncing. I'm the best at catching.
  S.shot('Turns out', k => {
    town(k, GOLD, { seed: 229 });
    const jay = k.person('jay', { x: 0, z: 0, face: 0 });
    const kt = kitten('kitten'); kt.place(1.0, .25, -.3); k.add(kt.root);
    const ppl = [[-2.2, -1.6, .4], [2.1, -1.9, -.4]].map(([x, z, f], i) => k.person(townsperson(2250 + i), { x, z, face: f }));
    const tB = k.at('the best');
    const lb = label(k, 'BEST CATCHER', '#f08c00', 0, 2.1, -.3, .22);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [0, 1.3, 3.8], look: [0, .95, 0], fov: 54 }, { t: 1, pos: [0, 1.25, 3.3], look: [0, .95, 0], fov: 54 }]);
    return t => {
      pop(lb, t, tB);
      kt.set(k.T, { wag: 3, pitch: -.2, yaw: -.4 });
      jay.set(k.T, t > tB ? merge(pose.cheer(k.T)) : merge(pose.shrug(), { face: { mouth: 'grin', eyes: 'happy' } }));
      ppl.forEach((p, i) => p.set(k.T, merge(pose.cheer(k.T + i))));
    };
  });

  // 11. Now I'm the town's official landing pad. And the kitten sleeps on my tummy every afternoon.
  S.shot("Now I'm", k => {
    town(k, GOLD, { seed: 230, street: false });
    const tr = tree({ h: 4, seed: 9 }); tr.position.set(-1.8, 0, -1.6); k.add(tr, { col: 'tree' });
    const sg = sign('LANDING PAD', 2.2, .55, '#1c7ed6', '#ffffff'); sg.position.set(.4, 1.25, -1.3); k.add(sg, { col: 'sign' });
    k.add(block(.08, 1.0, .08, '#8a5a3b', { x: .4, z: -1.35 }), { col: 'post' });
    const pad = box(2.2, .02, 1.6, '#ffd23f', { x: 0, y: .01, z: 0, r: 0, cast: false }); fxAll(pad); k.add(pad);
    const jay = k.person('jay', { x: -.55, z: .2, face: -PI / 2 });
    jay.root.rotation.order = 'YXZ'; jay.root.rotation.x = -PI / 2;
    const kt = kitten('kitten'); kt.place(.23, .2, .2); k.add(kt.root);
    const tK = k.at('And the kitten');
    const zz = ['Z', 'z', 'Z'].map((s, i) => label(k, s, '#5f3dc4', .3 + i * .18, .75 + i * .2, -.2, .14));
    k.shadow(0, 0, 0, 9);
    k.cam([{ t: 0, pos: [.3, 2.0, 3.8], look: [.25, .5, 0], fov: 58 }, { t: 1, pos: [.18, 2.2, 3.1], look: [.18, .3, .2], fov: 56 }]);
    let topY = null;
    return t => {
      jay.set(k.T, { armL: { out: 1.0 }, armR: { out: 1.0 }, legL: { out: .15 }, legR: { out: .15 }, face: t > tK ? { mouth: 'smile', eyes: 'closed' } : { mouth: 'grin', eyes: 'happy' } });
      if (topY == null) { jay.root.updateMatrixWorld(true); topY = new THREE.Box3().setFromObject(jay.torsoMesh).max.y; }
      kt.set(k.T, { ground: false, y: topY + .03, wag: .8, wagAmp: .2 });
      kt.root.position.y = topY + .03;
      zz.forEach((z, i) => { pop(z, t, tK + .4 + i * .35); z.position.y = .75 + i * .2 + Math.sin(k.T * 2 + i) * .04; });
    };
  });

  S.music([{ at: 0, mood: 'bouncy' }, { at: 'But I', mood: 'sad' }, { at: 'Then one', mood: 'tense' }, { at: 'The balloon popped', mood: 'sweet' }]);
  S.sfx('pop', 'bouncy', { gain: .5 });
  S.sfx('swoosh', 'You bounce', { gain: .5 });
  S.sfx('paper', 'letters', { gain: .6 });
  S.sfx('splat', 'flop', { gain: .6 });
  S.sfx('whoosh', 'over houses', { gain: .5 });
  S.sfx('wind', 'windy', { gain: .5 });
  S.sfx('gasp', 'Too high', { gain: .4 });
  S.sfx('ding', 'idea', { gain: .5 });
  S.sfx('pop', 'popped', { gain: .7 });
  S.sfx('slidedown', 'kitten fell', { gain: .4 });
  S.sfx('aww', 'Soft and', { gain: .5 });
  S.sfx('tada', 'best at', { gain: .6 });
  S.sfx('snore', 'sleeps', { gain: .3, at: .4 });
}
