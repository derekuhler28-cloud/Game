// 21 The Copy Cat — every cat copies one person. Pickles copies Luna, even when she freezes on stage,
// which makes her laugh, and they dance and win. Neither of them can do a cartwheel.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, house, text3D, tree, flower, fence,
    table, stagePlatform, burst, townsperson, street, crowd, room, label, pop, catSpec, inHand, outdoor, ceiling, fxAll, bush } = L;

  const DAY = { top: '#3f9dff', mid: '#c4e4ff', bot: '#fff0e8', sun: { color: '#fff2d8', i: 2.6, dir: [.4, 1, .65] }, hemi: { sky: '#ffffff', ground: '#b8cc8a', i: .95 }, fog: ['#dcecff', 40, 170], exposure: 1.0 };
  const BATH = { top: '#cdeffd', mid: '#e6f7ff', bot: '#ffffff', sun: { color: '#fff6ea', i: 1.8, dir: [.3, 1, .9] }, hemi: { sky: '#ffffff', ground: '#9ab8c8', i: 1.15 }, fog: ['#e6f7ff', 30, 120], exposure: 1.0 };
  const HALL = { top: '#2a2350', mid: '#3a2f66', bot: '#2a2350', sun: { color: '#fff0d0', i: 2.4, dir: [.15, 1, .8] }, hemi: { sky: '#ffe8f4', ground: '#5a4a6a', i: .9 }, fog: ['#3a2f66', 30, 120], exposure: 1.0 };
  const PARK = { top: '#4aa8ff', mid: '#ffe2c8', bot: '#fff0d8', sun: { color: '#ffe6c0', i: 2.4, dir: [-.5, .8, .6] }, hemi: { sky: '#fff4e8', ground: '#b0b070', i: 1.0 }, fog: ['#ffe8d4', 40, 170], exposure: 1.0 };
  S.palette = DAY;
  const PINK = '#ff8fb8';

  S.cast('luna', { age: 'kid', girl: true, skin: '#f1c7a3', hair: { style: 'bob', color: '#3b2416' }, blush: '#ff8d8d', extras: p => { const d = p.d; for (const sx of [-1, 1]) box(.11, .1, .05, '#ff5fa2', { parent: p.head, x: d.headW * .22 + sx * .07, y: d.headH + .1, z: -.02, rz: sx * .3 }); box(.05, .05, .055, '#ff2f86', { parent: p.head, x: d.headW * .22, y: d.headH + .1, z: -.02 }); }, top: { type: 'stars', color: '#ff8fb8' }, pants: '#3b5bdb', shoes: '#ffffff', speaker: 'luna' });
  const PICKLES = catSpec('pickles', '#ff9f43');

  const dance = (T, k2 = 0) => { const s = Math.sin(T * 6 + k2), c = Math.cos(T * 6 + k2); return { armL: { fwd: .9 + s * .7, out: .25 }, armR: { fwd: .9 - s * .7, out: .25 }, legL: { fwd: Math.max(0, s) * .3 }, legR: { fwd: Math.max(0, -s) * .3 }, torso: { twist: s * .15 }, head: { roll: c * .08 }, y: Math.abs(c) * .05, face: { mouth: 'grin', eyes: 'happy' } }; };
  // the cat copies like a mirror
  const mirror = P => { const o = { ...P }; o.armL = P.armR; o.armR = P.armL; o.legL = P.legR; o.legR = P.legL; if (P.head) o.head = { ...P.head, yaw: -(P.head.yaw || 0), roll: -(P.head.roll || 0) }; if (P.torso) o.torso = { ...P.torso, twist: -(P.torso.twist || 0), side: -(P.torso.side || 0) }; for (const k of Object.keys(o)) if (o[k] === undefined) delete o[k]; return o; };
  const tipOver = (p, u, dir = -1) => { p.root.rotation.z = dir * PI / 2 * ease.bounce(clamp(u)); };
  const cartwheel = (p, u, x0, dx) => { p.root.rotation.z = PI * 2 * clamp(u); p.root.position.x = x0 + dx * clamp(u); };
  const wateringCan = (c = '#5fb0ff', s = 1) => { const g = group(); block(.22 * s, .2 * s, .16 * s, c, { parent: g, y: -.24 * s }); box(.04 * s, .04 * s, .22 * s, c, { parent: g, y: -.16 * s, z: .16 * s, rx: -.6, r: 0 }); box(.03 * s, .14 * s, .03 * s, c, { parent: g, y: -.07 * s, r: 0 }); return g; };
  const drops = (k, x, y, z) => { const g = group(k.world, x, y, z); const ds = []; for (let i = 0; i < 6; i++) { const d = box(.03, .06, .03, '#7cc8ff', { parent: g, r: 0, cast: false, m: { rough: .1 } }); ds.push(d); } fxAll(g); g.tick = T => ds.forEach((d, i) => { const u = (T * 1.6 + i / 6) % 1; d.position.set((i % 3 - 1) * .05, -u * .55, (i % 2) * .04); }); return g; };
  const rope = (k) => { const g = group(k.world); const w = group(g); for (const s of [-1, 1]) box(.02, .78, .02, '#ff4d6d', { parent: w, x: s * .42, y: -.39, r: 0, cast: false }); box(.86, .02, .02, '#ff4d6d', { parent: w, y: -.78, r: 0, cast: false }); fxAll(g); g.w = w; return g; };

  // ================= SHOTS =================

  // 0. In my town, every cat copies one person. Whatever you do, your cat does too.
  S.shot('In my town', k => {
    outdoor(k, DAY);
    street(k, { n: 4, z: -7.5, spacing: 7, seed: 211 });
    const fn = fence(8, '#ffffff'); fn.position.set(0, 0, -4.2); k.add(fn, { col: 'fence' });
    const luna = k.person('luna', { x: -.62, z: 0, face: .2 });
    const pk = k.person(PICKLES, { x: .62, z: .1, face: -.2 });
    const nb = k.person(townsperson(2101, { age: 'adult' }), { x: 2.1, z: -2.2, face: -.3 });
    const nc = k.person(catSpec('cat2', '#8a8a96'), { x: 3.2, z: -2.0, face: -.4 });
    const tC = k.at('copies'), tW = k.at('Whatever');
    const lb = label(k, 'COPY CATS', '#ff5fa2', 0, 2.0, -.4, .26);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [0, 1.25, 4.6], look: [.1, .85, 0], fov: 52 }, { t: 1, pos: [.1, 1.2, 4.0], look: [.1, .85, 0], fov: 52 }]);
    return t => {
      pop(lb, t, tC);
      const P = t > tW ? merge(pose.wave(k.T, 'R', 8), { face: { mouth: 'grin', eyes: 'happy' } }) : { face: { mouth: 'smile', eyes: 'happy' }, head: { yaw: .25 } };
      luna.set(k.T, P); pk.set(k.T, mirror(P));
      const N = t > tC ? merge(pose.wave(k.T + 1, 'R', 7), { face: { mouth: 'smile' } }) : {};
      nb.set(k.T, N); nc.set(k.T, mirror(N));
    };
  });

  // 1. My neighbor's cat waters the plants. The baker's cat rolls dough.
  S.shot("My neighbor's", k => {
    outdoor(k, DAY);
    street(k, { n: 3, z: -8.5, spacing: 7.5, seed: 212 });
    for (let i = 0; i < 6; i++) { const f = flower(['#ff6b9a', '#ffd23f', '#b07cff'][i % 3]); f.position.set(-2.9 + i * .22, 0, -1.0 + (i % 2) * .2); k.add(f); }
    const nb = k.person(townsperson(2102, { age: 'adult', girl: true }), { x: -2.6, z: -1.9, face: .35 });
    const nc = k.person(catSpec('cat3', '#6d6d78', { belly: '#ffffff' }), { x: -1.45, z: -1.8, face: -.2 });
    const c1 = inHand(nb, 'R', wateringCan('#5fb0ff', 1.2)); const c2 = inHand(nc, 'L', wateringCan('#ffd23f', .8));
    const d1 = drops(k, -2.45, .75, -1.2), d2 = drops(k, -1.3, .55, -1.35);
    const tb = table(1.7, .9, .75, '#c98d5a'); tb.position.set(2.15, 0, -.8); k.add(tb, { col: 'table' });
    const dough = block(.5, .08, .4, '#f7e3c0', { x: 1.75, y: .75, z: -.75 }); k.add(dough, { col: 'dough' });
    const dough2 = block(.3, .06, .26, '#f7e3c0', { x: 2.75, y: .75, z: -.85 }); k.add(dough2, { col: 'dough' });
    const stool = block(.42, .4, .42, '#8a5a3b', { x: 2.8, z: -1.5 }); k.add(stool, { col: 'stool' });
    const bk = k.person(townsperson(2103, { age: 'adult', spec: { top: { type: 'apron', color: '#f4f4f4', apron: '#ffffff' }, hat: 'chef' } }), { x: 1.6, z: -1.6, face: 0 });
    const bc = k.person(catSpec('cat4', '#ffe8c8', { belly: '#ffffff' }), { x: 2.8, z: -1.5, face: 0, floor: .4 });
    const luna = k.person('luna', { x: 0, z: .9, face: 0 });
    const tB = k.at("The baker's");
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [-.3, 1.5, 5.0], look: [-.9, .95, -1], fov: 56 }, { t: .35, pos: [-.3, 1.5, 5.0], look: [-.9, .95, -1], fov: 56 }, { t: .62, pos: [.3, 1.5, 5.0], look: [.9, .95, -1], fov: 56 }, { t: 1, pos: [.3, 1.45, 4.7], look: [.9, .95, -1], fov: 56 }]);
    return t => {
      d1.tick(k.T); d2.tick(k.T);
      const W = { armR: { fwd: .9, out: .1 }, head: { pitch: .3 }, face: { mouth: 'smile', eyes: 'happy' } };
      nb.set(k.T, W); nc.set(k.T, mirror(W));
      const R = { armL: { fwd: 1.15 + Math.sin(k.T * 7) * .12, out: .05 }, armR: { fwd: 1.15 + Math.sin(k.T * 7) * .12, out: .05 }, head: { pitch: .35 }, face: { mouth: 'smile', eyes: 'happy' } };
      bk.set(k.T, R); bc.set(k.T, merge(mirror(R), { floor: .4 }));
      luna.set(k.T, { head: { yaw: t < tB ? .55 : -.55 }, face: { mouth: 'grin', eyes: 'happy' } });
    };
  });

  // 2. My cat, Pickles, copies me. When I brush my teeth, Pickles brushes his teeth.
  S.shot('My cat', k => {
    k.palette(BATH);
    room(k, { w: 6, d: 5, wall: '#cdeffd', floor: '#ffffff', tile: .8, window: [-1.6, 2.4] });
    ceiling(k, 8, 7);
    const tub = block(1.4, .6, 2.2, '#ffffff', { x: 2.2, z: -1.3 }); k.add(tub, { col: 'tub' });
    k.add(block(1.2, .05, 2.0, '#9fdcff', { x: 2.2, y: .56, z: -1.3, r: 0 }));
    const bar = box(1.0, .05, .05, '#c0c8d0', { x: .1, y: 1.7, z: -2.35, m: { metal: .6, rough: .3 } }); k.add(bar);
    k.add(box(.5, .7, .04, '#ff8fb8', { x: -.1, y: 1.38, z: -2.33 })); k.add(box(.5, .6, .04, '#ffd23f', { x: .45, y: 1.42, z: -2.32 }));
    const stool = block(.5, .3, .42, '#5fb0ff', { x: .6, z: -.3 }); k.add(stool, { col: 'stool' });
    const luna = k.person('luna', { x: -.55, z: -.2, face: .05 });
    const pk = k.person(PICKLES, { x: .6, z: -.3, face: -.05, floor: .3 });
    const brush = c => { const g = group(); box(.24, .03, .03, c, { parent: g, x: -.06, y: -.03, r: 0 }); box(.05, .04, .035, '#ffffff', { parent: g, x: -.16, y: -.005, r: 0 }); return g; };
    const b1 = inHand(luna, 'R', brush('#3fa7ff')), b2 = inHand(pk, 'L', brush('#ff4d6d')); b2.scale.x = -1;
    const tM = k.at('copies me'), tB = k.at('When I brush');
    const lb = label(k, 'PICKLES', '#ff9f43', .1, 1.75, -.4, .18);
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [.05, 1.2, 3.0], look: [0, .95, -.3], fov: 50 }, { t: 1, pos: [.05, 1.2, 2.5], look: [0, .95, -.3], fov: 50 }]);
    return t => {
      pop(lb, t, k.at('Pickles') - .1, tM + .6);
      const br = t > tB;
      b1.visible = b2.visible = br;
      let P;
      if (br) P = { armR: { fwd: 1.95 + Math.sin(k.T * 14) * .06, out: .32 }, face: { mouth: 'grin', eyes: 'happy' } };
      else if (t > tM) P = merge(pose.wave(k.T, 'R', 8), { face: { mouth: 'grin', eyes: 'happy' } });
      else P = { head: { yaw: .3 }, face: { mouth: 'smile', eyes: 'happy' } };
      luna.set(k.T, P); pk.set(k.T, merge(mirror(P), { floor: .3, head: { yaw: t > tM ? 0 : -.3 } }));
    };
  });

  // 3. When I jump rope, Pickles jumps rope. When I do a cartwheel, Pickles falls over. Every time.
  S.shot('When I jump', k => {
    outdoor(k, PARK);
    const h = house({ wall: '#fff3c4', roof: '#ff8a65' }); h.position.set(-1, 0, -7); k.add(h, { col: 'house' });
    const fn = fence(10, '#ffffff'); fn.position.set(0, 0, -3.8); k.add(fn, { col: 'fence' });
    const tr = tree({ h: 3.4, seed: 4 }); tr.position.set(3.4, 0, -3); k.add(tr, { col: 'tree' });
    const luna = k.person('luna', { x: -.6, z: 0, face: .1 });
    const pk = k.person(PICKLES, { x: .7, z: 0, face: -.1 });
    const r1 = rope(k), r2 = rope(k); r2.w.scale.setScalar(.8);
    const tC = k.at('cartwheel'), tF = k.at('falls over');
    const tCut = tC + .9;
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [0, 1.3, 4.6], look: [0, .8, 0], fov: 54 }, { t: (tCut - .02) / k.dur, pos: [-.3, 1.3, 4.4], look: [-.3, .8, 0], fov: 54 },
      { t: tCut / k.dur, pos: [.3, 1.2, 5.0], look: [.3, .6, 0], fov: 62 }, { t: 1, pos: [.3, 1.1, 4.7], look: [.3, .55, 0], fov: 62 }], { ease: x => clamp(x) });
    return t => {
      const jumping = t < tC;
      r1.visible = r2.visible = jumping;
      const ph = (k.T * 1.5) % 1, jh = jumping ? Math.max(0, Math.sin(ph * PI)) * .22 : 0;
      const J = { armL: { out: .55, fwd: .35 }, armR: { out: .55, fwd: .35 }, y: jh, legL: { fwd: jh * .8 }, legR: { fwd: jh * .8 }, face: { mouth: 'grin', eyes: 'happy' } };
      luna.root.rotation.z = 0; pk.root.rotation.z = 0;
      if (jumping) { luna.set(k.T, J); pk.set(k.T, J); }
      else {
        const u = span(t, tC + .1, tC + 1.3, x => clamp(x));
        luna.root.position.x = -.6; cartwheel(luna, u, -.6, -.55);
        luna.set(k.T, { armL: { out: 2.6 }, armR: { out: 2.6 }, legL: { out: .55 }, legR: { out: .55 }, face: { mouth: 'grin', eyes: 'happy' } });
        const f = span(t, tF - .2, tF + .5, x => clamp(x));
        tipOver(pk, f, -1); pk.set(k.T, f > 0 ? { armL: { out: 2.6 }, armR: { out: 2.6 }, legL: { out: .4 }, legR: { out: .4 }, face: { mouth: 'o', eyes: 'squint', brows: 'up' } } : { armL: { out: 2.6 }, armR: { out: 2.6 }, face: { mouth: 'grin', eyes: 'happy' } });
      }
      for (const [r, p, sc] of [[r1, luna, 1], [r2, pk, .8]]) {
        p.root.updateMatrixWorld(true);
        const a = new THREE.Vector3(), b = new THREE.Vector3(); p.arms[0].userData.hold.getWorldPosition(a); p.arms[1].userData.hold.getWorldPosition(b);
        r.position.copy(a).add(b).multiplyScalar(.5); r.w.rotation.x = -ph * PI * 2 + PI * .5;
        r.w.scale.set(Math.abs(a.x - b.x) / .84, sc * (r.position.y - p.root.position.y + .04) / .78 * (sc === 1 ? 1 : 1.25), sc);
      }
    };
  });

  // 4. Then came the school talent show. I was going to dance.
  S.shot('Then came', k => {
    k.palette(HALL);
    room(k, { w: 14, d: 12, wall: '#5b4b8a', floor: '#b98a5a', tile: 1.4 });
    ceiling(k, 16, 14, 5.2, '#3a2f66');
    const st = stagePlatform(8, 3, .8, '#8b5a3c', { curtain: '#d7263d' }); st.position.set(0, 0, -3.5); k.add(st, { col: 'stage' });
    const ban = label(k, 'TALENT SHOW', '#ffd23f', 0, 3.9, -4.6, .42);
    const luna = k.person('luna', { x: -.7, z: -3.0, face: .1, floor: .84 });
    const pk = k.person(PICKLES, { x: .7, z: -3.0, face: -.1, floor: .84 });
    const kids = crowd(k, 9, { x: [-3, 3], z: [1.2, 3.4], gap: 1.1, seed: 214, person: { age: 'kid' }, look: [0, -3] });
    const spot = k.light(new THREE.SpotLight('#fff2c8', 30, 12, .45, .5)); spot.position.set(0, 5, -.5); spot.target.position.set(0, .8, -3); k.add(spot.target);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [0, 2.9, 6.4], look: [0, 1.4, -3], fov: 50 }, { t: 1, pos: [0, 2.8, 5.4], look: [0, 1.4, -3], fov: 50 }]);
    return t => {
      kids.forEach((p, i) => p.set(k.T, { face: { mouth: 'smile' }, head: { yaw: Math.sin(i) * .1 } }));
      luna.set(k.T, merge(pose.wave(k.T, 'R', 7), { floor: .84, face: { mouth: 'smile', eyes: 'open' } }));
      pk.set(k.T, merge(pose.wave(k.T, 'R', 7), { floor: .84, face: { mouth: 'smile', eyes: 'open' } }));
    };
  });

  // 5. But on stage, my legs froze. I couldn't move at all. The whole school was staring.
  S.shot('But on stage', k => {
    k.palette(HALL);
    room(k, { w: 14, d: 12, wall: '#5b4b8a', floor: '#b98a5a', tile: 1.4 });
    ceiling(k, 16, 14, 5.2, '#3a2f66');
    const st = stagePlatform(8, 3, .8, '#8b5a3c', { curtain: '#d7263d' }); st.position.set(0, 0, -3.5); k.add(st, { col: 'stage' });
    const luna = k.person('luna', { x: -.7, z: -3.0, face: .1, floor: .84 });
    const pk = k.person(PICKLES, { x: .7, z: -3.0, face: -.1, floor: .84 });
    const kids = crowd(k, 9, { x: [-3, 3], z: [1.2, 3.4], gap: 1.1, seed: 214, person: { age: 'kid' }, look: [0, -3] });
    const spot = k.light(new THREE.SpotLight('#fff2c8', 30, 12, .45, .5)); spot.position.set(0, 5, -.5); spot.target.position.set(0, .8, -3); k.add(spot.target);
    const tCut = k.at("couldn't move") + .7;
    const lb = label(k, 'FROZEN', '#7fd6ff', -.7, 2.65, -3.0, .22);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [-.3, 1.95, -.6], look: [-.4, 1.85, -3], fov: 46 }, { t: (tCut - .02) / k.dur, pos: [-.3, 1.95, -1.0], look: [-.4, 1.85, -3], fov: 46 },
      { t: tCut / k.dur, pos: [1.2, 2.5, 4.9], look: [-.3, 1.35, -3], fov: 42 }, { t: 1, pos: [1.1, 2.5, 4.5], look: [-.3, 1.5, -3], fov: 40 }], { ease: x => clamp(x) });
    return t => {
      pop(lb, t, k.at('froze'), tCut);
      kids.forEach((p, i) => p.set(k.T, { face: { mouth: i % 3 ? 'o' : 'flat', eyes: 'wide' }, head: { pitch: -.1 } }));
      const F = { armL: { out: .5, fwd: .5 }, armR: { out: .5, fwd: .5 }, still: true, floor: .84, face: { mouth: 'o', eyes: 'wide', brows: 'up' } };
      luna.set(k.T, F);
      pk.set(k.T, merge(F, { head: { yaw: -.4 } }));
      luna.root.rotation.y = .1;
    };
  });

  // 6. Then I saw Pickles next to me, frozen in the exact same pose.
  S.shot('Then I saw', k => {
    k.palette(HALL);
    room(k, { w: 14, d: 12, wall: '#5b4b8a', floor: '#b98a5a', tile: 1.4 });
    ceiling(k, 16, 14, 5.2, '#3a2f66');
    const st = stagePlatform(8, 3, .8, '#8b5a3c', { curtain: '#d7263d' }); st.position.set(0, 0, -3.5); k.add(st, { col: 'stage' });
    const luna = k.person('luna', { x: -.7, z: -3.0, face: .1, floor: .84 });
    const pk = k.person(PICKLES, { x: .7, z: -3.0, face: -.1, floor: .84 });
    const spot = k.light(new THREE.SpotLight('#fff2c8', 30, 12, .45, .5)); spot.position.set(0, 5, -.5); spot.target.position.set(0, .8, -3); k.add(spot.target);
    const tS = k.at('same pose');
    const lb = label(k, 'SAME POSE', '#ff9f43', 0, 2.55, -3.0, .2);
    k.shadow(0, 0, -2, 10);
    k.cam([{ t: 0, pos: [0, 1.9, .9], look: [0, 1.45, -3], fov: 52 }, { t: 1, pos: [0, 1.85, .4], look: [0, 1.45, -3], fov: 52 }]);
    return t => {
      pop(lb, t, tS);
      const F = { armL: { out: .5, fwd: .5 }, armR: { out: .5, fwd: .5 }, still: true, floor: .84, face: { mouth: 'o', eyes: 'wide', brows: 'up' } };
      luna.set(k.T, merge(F, { head: { yaw: span(t, .4, 1.2) * .55 } }));
      pk.set(k.T, merge(F, { head: { yaw: span(t, .4, 1.2) * -.45 } }));
    };
  });

  // 7. And I laughed. So he laughed. I did a little spin. So he did a little spin.
  S.shot('And I laughed', k => {
    k.palette(HALL);
    room(k, { w: 14, d: 12, wall: '#5b4b8a', floor: '#b98a5a', tile: 1.4 });
    ceiling(k, 16, 14, 5.2, '#3a2f66');
    const st = stagePlatform(8, 3, .8, '#8b5a3c', { curtain: '#d7263d' }); st.position.set(0, 0, -3.5); k.add(st, { col: 'stage' });
    const luna = k.person('luna', { x: -.7, z: -3.0, face: .1, floor: .84 });
    const pk = k.person(PICKLES, { x: .7, z: -3.0, face: -.1, floor: .84 });
    const spot = k.light(new THREE.SpotLight('#fff2c8', 30, 12, .45, .5)); spot.position.set(0, 5, -.5); spot.target.position.set(0, .8, -3); k.add(spot.target);
    const tH = k.at('So he laughed'), tS1 = k.at('I did a'), tS2 = k.at('So he did');
    k.shadow(0, 0, -2, 10);
    k.cam([{ t: 0, pos: [-.6, 1.8, .4], look: [0, 1.4, -3], fov: 50 }, { t: 1, pos: [.6, 1.8, .2], look: [0, 1.4, -3], fov: 50 }]);
    return t => {
      const L1 = { floor: .84, torso: { lean: -.06 + Math.sin(k.T * 18) * .03 }, armL: { fwd: .5, out: .2 }, armR: { fwd: .5, out: .2 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } };
      luna.set(k.T, L1);
      pk.set(k.T, t > tH ? mirror(L1) : { floor: .84, face: { mouth: 'o', eyes: 'wide' } });
      luna.root.rotation.y = .1 + PI * 2 * span(t, tS1 + .2, tS1 + 1.1);
      pk.root.rotation.y = -.1 - PI * 2 * span(t, tS2 + .3, tS2 + 1.2);
    };
  });

  // 8. Before I knew it, we were dancing together. We won first prize.
  S.shot('Before I knew', k => {
    k.palette(HALL);
    room(k, { w: 14, d: 12, wall: '#5b4b8a', floor: '#b98a5a', tile: 1.4 });
    ceiling(k, 16, 14, 5.2, '#3a2f66');
    const st = stagePlatform(8, 3, .8, '#8b5a3c', { curtain: '#d7263d' }); st.position.set(0, 0, -3.5); k.add(st, { col: 'stage' });
    const ban = label(k, 'TALENT SHOW', '#ffd23f', 0, 3.9, -4.6, .42);
    const luna = k.person('luna', { x: -.7, z: -3.0, face: .1, floor: .84 });
    const pk = k.person(PICKLES, { x: .7, z: -3.0, face: -.1, floor: .84 });
    const kids = crowd(k, 9, { x: [-3, 3], z: [1.2, 3.4], gap: 1.1, seed: 214, person: { age: 'kid' }, look: [0, -3] });
    const spot = k.light(new THREE.SpotLight('#fff2c8', 30, 12, .45, .5)); spot.position.set(0, 5, -.5); spot.target.position.set(0, .8, -3); k.add(spot.target);
    const tP = k.at('first prize');
    const trophy = group(); block(.12, .05, .12, '#c8a000', { parent: trophy, y: -.42, m: { metal: .6, rough: .3 } }); block(.05, .1, .05, '#ffd23f', { parent: trophy, y: -.37, m: { metal: .6, rough: .3 } }); block(.2, .2, .2, '#ffd23f', { parent: trophy, y: -.27, m: { metal: .7, rough: .25, emissive: '#ffb000', ei: .3 } });
    inHand(luna, 'R', trophy);
    const bs = burst({ n: 60, colors: ['#ff8fb8', '#ffd23f', '#7fd6ff', '#9be15d'], speed: 3, size: .08 }); bs.position.set(0, 2.6, -3); k.add(bs);
    const lb = label(k, '1ST PRIZE', '#ffd23f', 0, 2.75, -3.0, .24);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [0, 2.0, 2.6], look: [0, 1.5, -3], fov: 52 }, { t: 1, pos: [0, 2.0, 1.6], look: [0, 1.6, -3], fov: 52 }]);
    return t => {
      pop(lb, t, tP);
      trophy.visible = t > tP;
      bs.update(t - tP);
      kids.forEach((p, i) => p.set(k.T, t > tP ? merge(pose.cheer(k.T + i)) : { face: { mouth: 'grin', eyes: 'happy' }, armL: { fwd: .3 + Math.max(0, Math.sin(k.T * 9 + i)) * .3 }, armR: { fwd: .3 + Math.max(0, Math.sin(k.T * 9 + i)) * .3 } }));
      if (t > tP) { const P = merge({ armR: { fwd: 2.6, out: .1 }, armL: { out: 2.3 } }, { floor: .84, face: { mouth: 'grin', eyes: 'happy' } }); luna.set(k.T, P); pk.set(k.T, merge(mirror(P), { armL: { out: 2.3, fwd: 0 }, armR: { out: .1, fwd: 0 } })); }
      else { luna.set(k.T, merge(dance(k.T), { floor: .84 })); pk.set(k.T, merge(mirror(dance(k.T)), { floor: .84 })); }
    };
  });

  // 9. Now Pickles and I practice every day. He still can't do a cartwheel.
  S.shot('Now Pickles', k => {
    outdoor(k, PARK);
    street(k, { n: 3, z: -9, spacing: 8, seed: 219 });
    for (let i = 0; i < 4; i++) { const b = bush(1, '#58b85a'); b.position.set(-3.5 + i * 2.4, 0, -3.6); k.add(b, { col: 'bush' + i }); }
    const luna = k.person('luna', { x: -.7, z: 0, face: .15 });
    const pk = k.person(PICKLES, { x: .7, z: 0, face: -.15 });
    const tC = k.at("can't do"), tF = tC + .6;
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [-.2, 1.3, 4.6], look: [0, .8, 0], fov: 54 }, { t: 1, pos: [.3, 1.1, 3.6], look: [.2, .7, 0], fov: 54 }]);
    return t => {
      luna.set(k.T, t > tC ? { head: { yaw: -.4 }, face: { mouth: 'grin', eyes: 'happy' } } : dance(k.T));
      const f = span(t, tF, tF + .7, x => clamp(x));
      pk.root.rotation.z = 0;
      const P = t > tC ? { armL: { out: 2.6 }, armR: { out: 2.6 }, legL: { out: .4 }, legR: { out: .4 }, face: f > .5 ? { mouth: 'o', eyes: 'squint' } : { mouth: 'grin', eyes: 'happy' } } : mirror(dance(k.T));
      tipOver(pk, f, -1); pk.set(k.T, P);
    };
  });

  // 10. But neither can I, really.
  S.shot('But neither', k => {
    outdoor(k, PARK);
    street(k, { n: 3, z: -9, spacing: 8, seed: 219 });
    for (let i = 0; i < 4; i++) { const b = bush(1, '#58b85a'); b.position.set(-3.5 + i * 2.4, 0, -3.6); k.add(b, { col: 'bush' + i }); }
    const luna = k.person('luna', { x: -1.2, z: 0, face: .1 });
    const pk = k.person(PICKLES, { x: .5, z: 0, face: -.15 });
    const lb = label(k, 'OOPS!', '#ff5fa2', 0, 1.5, -.5, .3);
    const tN = k.at('neither');
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [0, 1.2, 5.3], look: [0, .55, 0], fov: 62 }, { t: 1, pos: [0, 1.15, 5.0], look: [0, .5, 0], fov: 62 }]);
    return t => {
      const f = span(t, tN + .5, tN + 1.2, x => clamp(x));
      pop(lb, t, tN + 1.2);
      pk.root.rotation.z = -PI / 2;
      pk.set(k.T, { armL: { out: 2.6 }, armR: { out: 2.6 }, legL: { out: .4 }, legR: { out: .4 }, face: { mouth: 'grin', eyes: 'happy' } });
      luna.root.rotation.z = 0;
      const P = { armL: { out: 1.3 }, armR: { out: 1.3 }, legL: { out: .3 }, legR: { out: .3 }, face: f > .5 ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'grin', eyes: 'open', brows: 'up' } };
      tipOver(luna, f, -1); luna.set(k.T, P);
    };
  });

  S.music([{ at: 0, mood: 'bouncy' }, { at: 'Then came', mood: 'tense' }, { at: 'And I laughed', mood: 'party' }, { at: 'Now Pickles', mood: 'bouncy' }]);
  S.sfx('pop', 'copies one', { gain: .5 });
  S.sfx('chime', 'Pickles copies', { gain: .5 });
  S.sfx('swoosh', 'cartwheel', { gain: .6, at: .2 });
  S.sfx('splat', 'falls over', { gain: .6, at: .2 });
  S.sfx('drumroll', 'talent show', { gain: .5 });
  S.sfx('freeze', 'froze', { gain: .5 });
  S.sfx('gasp', 'staring', { gain: .4 });
  S.sfx('swoosh', 'little spin', { gain: .5 });
  S.sfx('tada', 'first prize', { gain: .7 });
  S.sfx('splat', 'neither', { gain: .6, at: .9 });
}
