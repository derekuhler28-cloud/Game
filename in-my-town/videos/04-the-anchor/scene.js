// 04 The Anchor — gravity never turns off for Ruby.
export default function (S, L) {
  const { THREE, box, block, group, mat, ease, span, lerp, clamp, PI, pose, merge, walkPath, ground, house, building, tree, text3D,
    glow, burst, room, crowd, street, sign, pointLight, fence, streetlight, townsperson, car, quadruped, backpack, flagpole, statue, bolt,
    bowl, collider, rng, road, lowHouse, cloud } = L;

  const DAY = { top: '#4fb0ff', mid: '#c4e8ff', bot: '#fff1d6', sun: { color: '#fff1d8', i: 2.5, dir: [.6, 1, .7] }, hemi: { sky: '#ffffff', ground: '#a7c48f', i: 1.1 }, fog: ['#d2ecff', 35, 170] };
  const TENSE = { top: '#7a8fb0', mid: '#c9d2df', bot: '#e8e2d6', sun: { color: '#fff4e0', i: 2.0, dir: [-.5, 1, .6] }, hemi: { sky: '#e8eef8', ground: '#8a9a7a', i: 1.0 }, fog: ['#c9d2df', 30, 140], exposure: 1.0 };
  S.palette = DAY;

  const RUBY = S.cast('ruby', { age: 'kid', skin: '#f5cfae', hair: { style: 'ponytail', color: '#ff7a1a' }, top: { type: 'tshirt', color: '#ffd23f' }, pants: '#3b6fd6', shoes: '#e0242f', speaker: 'ruby', talk: false });
  const CARL = S.cast('carl', { age: 'adult', skin: '#eab48c', hair: { style: 'messy', color: '#8a5a2b', beard: true }, top: { type: 'vest', color: '#5a8f4a', shirt: '#f0e6d0' }, pants: '#5d4037' });
  const LUNCH = S.cast('lunch', { age: 'big', skin: '#c98d63', hair: { style: 'bun', color: '#2b1d14' }, hat: 'chef', top: { type: 'apron', color: '#ffffff' }, pants: '#6d6d78' });
  const TEACH = S.cast('teach', { age: 'adult', skin: '#eab48c', hair: { style: 'bob', color: '#5a3a22' }, top: { type: 'sweater', color: '#9b6bd6' }, pants: '#3b3b46' });
  const RED = '#ff5d73';

  // ---------- helpers ----------
  const clock = (k, x, z, h = 6) => {
    k.add(block(1.6, h, 1.6, '#e8d6b8', { x, z }), { col: 'tower' });
    k.add(block(2.0, .3, 2.0, '#c0504d', { x, y: h, z }), { col: 'tower' });
    k.add(block(1.2, 1.0, 1.2, '#c0504d', { x, y: h + .3, z }), { col: 'tower' });
    const face = group(k.world, x, h - 1.1, z + .82);
    box(1.3, 1.3, .05, '#fff8e1', { parent: face, m: { emissive: '#fff1c0', ei: .4 } });
    for (let i = 0; i < 12; i++) box(.06, .14, .03, '#333', { parent: face, x: Math.sin(i / 12 * PI * 2) * .52, y: Math.cos(i / 12 * PI * 2) * .52, z: .04, rz: -i / 12 * PI * 2, r: 0 });
    const hh = group(face, 0, 0, .05), mm = group(face, 0, 0, .07);
    box(.08, .36, .03, '#222', { parent: hh, y: .16, r: 0 }); box(.06, .52, .03, '#c0272d', { parent: mm, y: .24, r: 0 });
    hh.rotation.z = -PI / 2; // three o'clock
    return { face, hh, mm };
  };
  const schoolyard = (k, o = {}) => {
    ground(k, '#8fd07a', { tile: 3 });
    k.add(block(30, .02, 16, '#d8cfc0', { z: -2, r: 0 }));
    const sch = building({ w: 12, d: 6, h: 6, color: '#ffd9a0', sign: 'SCHOOL', signFg: '#3b6fd6', roofColor: '#c0504d' }); sch.position.set(0, 0, -11); k.add(sch, { col: 'school' });
    if (o.flag !== false) { const f = flagpole(6, '#ff5d73'); f.position.set(o.fx ?? 5, 0, o.fz ?? -5); k.add(f, { col: 'flagpole' }); }
    return sch;
  };
  // a floating townsperson: pose.float + height
  const floatSet = (p, T, y, seed, extra = {}) => p.set(T, merge(pose.float(T, seed), { y, ground: true, face: { mouth: 'o', eyes: 'wide', brows: 'up' } }, extra));
  // straight rope piece between two world points
  const ropeSeg = (k, name = 'rope') => {
    const m = box(.05, 1, .05, '#d8b27a', { r: 0, cast: false }); k.add(m, { col: name, dyn: true });
    const a = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    m.set = (p, q) => { a.copy(p); b.copy(q); const d = b.clone().sub(a); const len = Math.max(.01, d.length()); m.scale.set(1, len, 1); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(up, d.normalize()); m.updateMatrixWorld(); };
    return m;
  };
  const handPos = (p, side = 'R') => { p.root.updateMatrixWorld(true); const v = new THREE.Vector3(); p.arms[side === 'R' ? 1 : 0].userData.hold.getWorldPosition(v); return v; };
  // a belt around Ruby's waist (4 thin bars just outside the torso)
  const belt = (k, p) => {
    const d = p.d, g = group(p.torso, 0, d.torH * .18, 0);
    const w = d.torW + .02, dd = d.torD + .02, th = .03;
    box(w + th * 2, .06, th, '#d8b27a', { parent: g, z: dd / 2 + th / 2, r: 0 }); box(w + th * 2, .06, th, '#d8b27a', { parent: g, z: -dd / 2 - th / 2, r: 0 });
    box(th, .06, dd, '#d8b27a', { parent: g, x: w / 2 + th / 2, r: 0 }); box(th, .06, dd, '#d8b27a', { parent: g, x: -w / 2 - th / 2, r: 0 });
    g.traverse(m => { if (m.isMesh) collider(m, 'belt', true); });
    k.allow('belt', p.id + ':*'); k.allow('rope*', 'belt'); k.allow('rope*', p.id + ':arm*');
    return g;
  };
  const backpacks = ['#ff7043', '#3fa7ff', '#5fd068', '#ab47bc', '#ffca28', '#ec407a', '#26a69a'];

  // ================= SHOTS =================

  // 0. In my town, gravity turns off every day at three o'clock.
  S.shot('In my town', k => {
    k.palette(DAY);
    ground(k, '#8fd07a', { tile: 3 });
    k.add(block(26, .02, 14, '#e2d6c0', { z: -3, r: 0 }));
    const c = clock(k, 0, -8, 6);
    street(k, { n: 4, z: -13, seed: 41, spacing: 8 });
    const folk = crowd(k, 8, { x: [-6, 6], z: [-4, 1.5], gap: 1.8, seed: 4, avoid: [[.6, 0, 1.6]] });
    const ruby = k.person('ruby', { x: .6, z: 0, face: .45 });
    k.shadow(0, 0, -2, 12);
    k.cam([{ pos: [0, 2.0, 9], look: [0, 3.8, -7], fov: 48 }, { pos: [.3, 1.7, 6.8], look: [0, 4.3, -8], fov: 46 }]);
    return t => {
      c.mm.rotation.z = -t * .05;
      folk.forEach(p => { const w = Math.sin(k.T * 1.2 + p.seed); p.set(k.T, { head: { pitch: -.3 }, face: { mouth: 'smile' } }); });
      ruby.set(k.T, { head: { pitch: -.3, yaw: -.5 }, face: { mouth: 'smile' } });
    };
  });

  // 1. Only for one minute. A bell rings, and everybody grabs onto something.
  S.shot('Only for one', k => {
    k.palette(DAY);
    ground(k, '#8fd07a', { tile: 3 });
    k.add(block(26, .02, 14, '#e2d6c0', { z: -3, r: 0 }));
    street(k, { n: 3, z: -11, seed: 42, spacing: 8 });
    // the bell on a frame
    const fr = group(k.world, -2.6, 0, -2.5);
    for (const s of [-1, 1]) block(.2, 3.4, .2, '#6b4a33', { parent: fr, x: s * .9 });
    block(2.0, .2, .3, '#6b4a33', { parent: fr, y: 3.4 });
    fr.traverse(m => { if (m.isMesh) collider(m, 'bellframe', false); });
    const bell = group(fr, 0, 3.4, 0);
    block(.7, .8, .7, '#ffc83a', { parent: bell, y: -1.0, m: { metal: .6, rough: .3 } }); block(.9, .1, .9, '#e0a820', { parent: bell, y: -1.1, m: { metal: .6, rough: .3 } });
    bell.traverse(m => { if (m.isMesh) collider(m, 'bell', true); });
    const posts = [[.2, -1.2], [2.6, -1.6], [-.2, 1.6]];
    const people = posts.map(([x, z], i) => {
      const sl = streetlight(); sl.position.set(x, 0, z); k.add(sl, { col: 'post' + i });
      return k.person(townsperson(110 + i, { age: i === 2 ? 'kid' : 'adult' }), { x: x + .45, z, face: -PI / 2 });
    });
    const ruby = k.person('ruby', { x: -.75, z: .5, face: .35 });
    const tB = k.at('A bell rings'), tG = k.at('grabs onto');
    const rings = L.waves('#ffe14a', { n: 3, size: 1.6, period: .6 }); rings.position.set(-2.6, 2.6, -2.1); k.add(rings);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [-.6, 1.9, 6.0], look: [-2.2, 2.4, -2.5], fov: 46 }, { t: tB / k.dur, pos: [-.4, 1.9, 6.1], look: [-2.0, 2.3, -2.5], fov: 46 }, { t: 1, pos: [1.4, 2.0, 6.6], look: [.2, 1.3, -.6], fov: 48 }]);
    return t => {
      const ring = t > tB;
      bell.rotation.z = ring ? Math.sin(t * 14) * .35 * Math.max(0, 1 - (t - tB) / 3) : 0;
      rings.update(k.T, ring ? 1 : 0);
      people.forEach((p, i) => {
        const g = span(t, tG - .2 + i * .1, tG + .3 + i * .1);
        p.set(k.T, merge(g > 0 ? { armL: { fwd: 1.4 * g, out: .45 * g }, armR: { fwd: 1.4 * g, out: -.05 * g } } : {}, { face: g > .5 ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile' } }));
      });
      ruby.set(k.T, { head: { yaw: t > tG ? .5 : -.55, pitch: t > tG ? 0 : -.2 }, face: { mouth: t > tG ? 'flat' : 'smile', brows: t > tG ? 'down' : 'up' } });
    };
  });

  // 2. Cars float. Cows float. My neighbor Carl forgot once, and now he lives in a tree.
  S.shot('Cars float', k => {
    k.palette(DAY);
    ground(k, '#8fd07a', { tile: 3 });
    const r = road(60, 4); r.rotation.y = PI / 2; r.position.z = 1; k.add(r);
    const cars = [['#e94b3c', -3.4, .8], ['#3fa7ff', .4, 1.4], ['#ffd23f', -1.2, -1]].map(([c, x, z], i) => { const cc = car(c); cc.position.set(x, 0, z); cc.rotation.y = i * .4; k.add(cc, { col: 'car' + i, dyn: true }); return cc; });
    const cows = [[3.6, 3.6], [-.6, 4.0]].map(([x, z], i) => { const c = quadruped('cow', { name: 'cow' + i }); c.place(x, z, i ? -.8 : .7); k.add(c.root); return c; });
    const nb = lowHouse(12); nb.position.set(13, 0, -6); nb.rotation.y = -.3; k.add(nb, { col: 'nhouse' });
    // Carl's tree with a little deck
    const TX = 8, TZ = -2.5;
    k.add(block(.8, 5.2, .8, '#8a5a3b', { x: TX, z: TZ }), { col: 'trunk' });
    k.add(block(5.2, 2.8, 4.6, '#4caf50', { x: TX, y: 5.2, z: TZ }), { col: 'leaves' });
    k.add(block(3.6, 1.6, 3.2, '#66bb6a', { x: TX + .6, y: 8.0, z: TZ - .1 }), { col: 'leaves' });
    k.add(block(2.6, .15, 1.6, '#c8a165', { x: TX, y: 2.92, z: TZ + 1.3 }), { col: 'deck' });
    k.add(block(.15, .7, 1.6, '#a07850', { x: TX - 1.25, y: 3.07, z: TZ + 1.3 }), { col: 'deck' });
    const mail = group(k.world, TX + 1.1, 3.07, TZ + 1.88); block(.3, .3, .3, '#3fa7ff', { parent: mail }); mail.traverse(m => { if (m.isMesh) collider(m, 'mail', false); });
    const carl = k.person('carl', { x: TX - .1, z: TZ + 1.35, face: -.2, floor: 3.07 });
    const tC = k.at('Cows float'), tN = k.at('My neighbor Carl'), tL = k.at('lives in a tree');
    const ruby = k.person('ruby', { x: -1.5, z: 5.7, face: PI / 2 });
    k.shadow(3, 1, 0, 16);
    k.cam([{ t: 0, pos: [-1.2, 1.5, 9.6], look: [-1.0, 2.0, 0], fov: 50 },
      { t: (tC - .1) / k.dur, pos: [-.8, 2.0, 9.5], look: [-1, 2.8, 0], fov: 50 },
      { t: (tC + .4) / k.dur, pos: [.6, 1.9, 11.8], look: [.6, 2.4, 4.4], fov: 52 },
      { t: (tN + .2) / k.dur, pos: [2.0, 2.0, 11.8], look: [2.4, 2.6, 4], fov: 52 },
      { t: tL / k.dur, pos: [2.2, 1.5, 11.6], look: [TX - .6, 3.6, TZ + 1.2], fov: 48 },
      { t: 1, pos: [2.6, 1.6, 11.2], look: [TX - .6, 3.8, TZ + 1.2], fov: 46 }]);
    return t => {
      cars.forEach((c, i) => { c.position.y = .3 + span(t, .1, 1.2) * (1.2 + i * .6) + (1 + Math.sin(k.T * 1.5 + i)) * .06; c.rotation.z = Math.sin(k.T + i) * .12; c.rotation.x = Math.sin(k.T * .8 + i) * .08; });
      cows.forEach((c, i) => c.set(k.T, { ground: false, y: .2 + span(t, tC - .2, tC + 1) * (1.4 + i * .8) + (1 + Math.sin(k.T * 1.3 + i)) * .05, walk: k.T * 3, amp: .25, pitch: -.2 }));
      carl.set(k.T, merge(pose.wave(k.T, 'R', 6), { face: { mouth: 'grin', eyes: 'happy' } }));
      const wk = span(t, 0, k.dur - .6);
      ruby.root.position.x = lerp(-1.5, 4.6, wk);
      ruby.set(k.T, merge(wk < 1 ? pose.walk(k.T * 6.5, .45) : {}, { head: { yaw: t > tL ? .3 : -.6, pitch: t > tN ? -.25 : 0 }, face: { mouth: 'smile' } }));
    };
  });

  // 4. But gravity has never turned off for me. I don't know why.
  S.shot('But gravity', k => {
    k.palette(DAY);
    schoolyard(k, { flag: false });
    const ruby = k.person('ruby', { x: 0, z: 0 });
    const fl = [[-1.3, -1, 2.2], [1.4, -1.6, 2.9], [-.3, -3.5, 3.8], [.9, .9, 3.4], [-1.6, 1.4, 1.7]].map(([x, z, y], i) => [k.person(townsperson(140 + i, { age: 'kid' }), { x, z, face: rng(i).range(-.6, .6) }), y]);
    const tW = k.at("I don't know");
    k.shadow(0, 0, 0, 10);
    k.cam([{ pos: [0, 1.3, 7.5], look: [0, 2.4, -.5], fov: 52 }, { pos: [0, 1.1, 6.4], look: [0, 2.2, -.5], fov: 52 }]);
    return t => {
      fl.forEach(([p, y], i) => floatSet(p, k.T, y + Math.sin(k.T * 1.1 + i) * .15, i, { face: { mouth: 'grin', eyes: 'happy' } }));
      ruby.set(k.T, merge(t > tW ? pose.shrug() : { armL: { out: .25 }, armR: { out: .25 } }, { head: { pitch: -.2 }, face: { mouth: t > tW ? 'flat' : 'smile', brows: 'up', look: [0, 1] } }));
    };
  });

  // 5. Everyone else goes up, and I just stand there, holding all the backpacks.
  S.shot('Everyone else goes up', k => {
    k.palette(DAY);
    schoolyard(k, { flag: false });
    const ruby = k.person('ruby', { x: 0, z: 0 });
    // pile of backpacks: one carried, more stacked on it, more around her feet
    [0, 1].forEach(i => { const bh = backpack(backpacks[i ? 5 : 0]); bh.scale.setScalar(.7); bh.position.set(0, -.36, 0); ruby.arms[i].userData.hold.add(bh); bh.traverse(m => { if (m.isMesh) collider(m, 'bphand' + i, true); }); k.allow('bphand' + i, ruby.id + ':arm*'); });
    const onBack = backpack(backpacks[1]); onBack.rotation.y = PI; onBack.position.set(0, ruby.d.torH * .12, -(ruby.d.torD / 2 + .14)); ruby.torso.add(onBack);
    onBack.traverse(m => { if (m.isMesh) collider(m, 'bpback', true); }); k.allow('bpback', ruby.id + ':*');
    [[-1.05, .65], [1.05, .6]].forEach(([x, z], i) => { const st = group(k.world, x, 0, z); for (let j = 0; j < 3; j++) { const b2 = backpack(backpacks[(i * 3 + j + 2) % backpacks.length]); b2.position.y = j * .5; b2.rotation.y = (j % 2 ? .25 : -.2) + i; st.add(b2); } st.traverse(m => { if (m.isMesh) collider(m, 'bpst' + i, false); }); });
    const R = rng(5);
    [[-1.6, -.3], [1.6, -.3], [-.6, -.75], [.65, -.75], [0, -.9], [-1.5, -1.1]].forEach(([x, z], i) => { const b = backpack(backpacks[(i + 3) % backpacks.length]); b.position.set(x, 0, z); b.rotation.y = R.range(-1, 1); k.add(b, { col: 'bp' + i }); });
    const kids = [[-1.4, -1.5, 2.4], [1.5, -1.2, 2.0], [-.4, -3, 3.4], [1.0, -3.4, 4.0]].map(([x, z, y], i) => [k.person(townsperson(150 + i, { age: 'kid' }), { x, z, face: rng(i + 9).range(-.5, .5) }), y]);
    const tS = k.at('I just stand');
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [0, 1.8, 8.5], look: [0, 3.0, -1], fov: 52 }, { t: tS / k.dur, pos: [0, 1.6, 7.5], look: [0, 2.2, -1], fov: 52 }, { t: 1, pos: [.3, 1.3, 3.4], look: [0, 1.1, 0], fov: 44 }]);
    return t => {
      kids.forEach(([p, y], i) => floatSet(p, k.T, .2 + span(t, 0, 1.2) * y + Math.sin(k.T + i) * .12, i + 4, { face: { mouth: 'grin', eyes: 'happy' } }));
      ruby.set(k.T, merge({ armL: { out: .42 }, armR: { out: .42 } }, { face: { mouth: 'flat', eyes: 'open', brows: 'sad' } }));
    };
  });

  // 6. They call me Anchor. I used to hate it.
  S.shot('They call me', k => {
    k.palette(DAY);
    schoolyard(k, { flag: false });
    const ruby = k.person('ruby', { x: 0, z: .6 });
    const kids = [[-1.3, -.8, 2.0], [1.3, -.6, 2.3], [0, -2.2, 2.9]].map(([x, z, y], i) => [k.person(townsperson(160 + i, { age: 'kid' }), { x, z, face: x > .5 ? -.5 : x < -.5 ? .5 : 0 }), y]);
    const sg = sign('ANCHOR!', 2.2, .7, '#ffffff', '#1d3a6b', { border: '#1d3a6b' }); sg.position.set(0, 5.0, -3.6); k.add(sg); sg.traverse(m => m.userData.fx = true);
    const anc = group(k.world, 1.6, 4.9, -3.55); block(.12, .7, .06, '#1d3a6b', { parent: anc }); block(.6, .1, .06, '#1d3a6b', { parent: anc, y: .5 }); block(.7, .12, .06, '#1d3a6b', { parent: anc }); anc.traverse(m => m.userData.fx = true);
    const tH = k.at('I used to');
    k.shadow(0, 0, 0, 9);
    k.cam([{ t: 0, pos: [0, 1.6, 8], look: [0, 3.0, -1], fov: 52 }, { t: tH / k.dur, pos: [0, 1.5, 7.2], look: [0, 2.7, -1], fov: 52 }, { t: 1, pos: [0, 1.25, 2.6], look: [0, 1.1, .6], fov: 42 }]);
    return t => {
      kids.forEach(([p, y], i) => floatSet(p, k.T, y + Math.sin(k.T * 1.2 + i) * .12, i + 9, merge(pose.point(i === 1 ? 'L' : 'R', .2), { pitch: .3, face: { mouth: 'grin', eyes: 'happy' } })));
      sg.scale.setScalar(Math.max(.01, ease.back(clamp(t / .3))));
      ruby.set(k.T, { head: { pitch: .15 }, armL: { fwd: .15 }, armR: { fwd: .15 }, face: { mouth: 'frown', brows: 'sad', eyes: 'open' } });
    };
  });

  // 7. Then one Tuesday, the bell broke. Three o'clock came, and nobody was holding on. My whole school went up.
  S.shot('Then one Tuesday', k => {
    k.palette(TENSE);
    schoolyard(k, { flag: false });
    const fr = group(k.world, 3.2, 0, 3);
    for (const s of [-1, 1]) block(.2, 3.4, .2, '#6b4a33', { parent: fr, x: s * .9 });
    block(2.0, .2, .3, '#6b4a33', { parent: fr, y: 3.4 });
    fr.traverse(m => { if (m.isMesh) collider(m, 'bellframe', false); });
    const bell = group(fr, 0, 3.4, 0);
    block(.7, .8, .7, '#ffc83a', { parent: bell, y: -1.0, m: { metal: .6, rough: .3 } }); block(.9, .1, .9, '#e0a820', { parent: bell, y: -1.1, m: { metal: .6, rough: .3 } });
    bell.traverse(m => { if (m.isMesh) collider(m, 'bell', true); });
    const crackG = group(bell, 0, -.5, .36);
    for (let i = 0; i < 4; i++) box(.03, .16, .02, '#3a2a1a', { parent: crackG, x: (i % 2 ? .05 : -.03), y: .2 - i * .13, rz: i % 2 ? .5 : -.5, r: 0, cast: false });
    crackG.traverse(m => m.userData.fx = true);
    const piece = box(.3, .25, .3, '#ffc83a', { m: { metal: .6, rough: .3 } }); k.add(piece, { col: 'piece', dyn: true });
    const tBr = k.at('the bell broke'), tTh = k.at("Three o'clock came"), tU = k.at('My whole school');
    const kids = [];
    const R = rng(8);
    for (let i = 0; i < 12; i++) { const x = -5 + (i % 6) * 2, z = -6 + Math.floor(i / 6) * 2.4 + R.range(-.3, .3); kids.push([k.person(townsperson(180 + i, { age: 'kid' }), { x, z, face: R.range(-.4, .4) }), R.range(4, 8), R.range(0, .8)]); }
    const ruby = k.person('ruby', { x: 1.8, z: 3.6, face: .3 });
    k.shadow(0, 0, -2, 16);
    k.shake(tBr + .1, .25, .04);
    k.cam([{ t: 0, pos: [1.2, 1.2, 8.4], look: [2.8, 2.4, 3], fov: 50 }, { t: (tTh - .1) / k.dur, pos: [1.3, 1.3, 7.8], look: [2.8, 2.4, 3], fov: 48 },
      { t: (tTh + .3) / k.dur, pos: [.8, 1.4, 10], look: [.4, 2, -4], fov: 50 }, { t: 1, pos: [.8, 1.0, 9.5], look: [.4, 5.5, -4], fov: 54 }]);
    return t => {
      const br = t > tBr;
      bell.rotation.z = Math.sin(t * 3) * .05;
      crackG.visible = br;
      const ft = Math.max(0, t - tBr - .15);
      piece.visible = br;
      piece.position.set(3.45, Math.max(.16, 2.2 - 4.9 * ft * ft), 2.4); piece.rotation.z = Math.min(ft * 4, PI / 2);
      kids.forEach(([p, y, d], i) => floatSet(p, k.T, span(t, tU - 1.5 + d, tU + 1.5 + d, ease.in) * y + .02, i, span(t, tU - 1.5 + d, tU - 1 + d) > .5 ? {} : { face: { mouth: 'smile' } }));
      ruby.set(k.T, { head: { pitch: t > tTh ? -.4 : -.15, yaw: t > tTh ? -.3 : .7 }, face: t > tBr ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile' } });
    };
  });

  // 9. The teachers went up. The lunch lady went up, with the lunch.
  S.shot('The teachers went up', k => {
    k.palette(TENSE);
    schoolyard(k, { flag: false });
    const t1 = k.person('teach', { x: -1.8, z: -1, face: .3 });
    const t2 = k.person(townsperson(191, { age: 'adult', spec: { top: { type: 'vest', color: '#3b6fd6' }, hair: { style: 'balding', color: '#bbb' } } }), { x: .6, z: -2.4, face: -.2 });
    const ll = k.person('lunch', { x: 1.2, z: .6, face: -.3 });
    const pot = bowl('#d8d8e0', '#ff9a3c'); L.carry(ll, pot, { fit: true, hy: .3 });
    const tL = k.at('The lunch lady');
    k.shadow(0, 0, 0, 10);
    const ruby = k.person('ruby', { x: -.3, z: 1.6, face: .2 });
    k.cam([{ t: 0, pos: [-1, 1.3, 7.2], look: [-1, 3.0, -1.5], fov: 54 }, { t: (tL - .1) / k.dur, pos: [-.6, 1.3, 7.2], look: [-.8, 3.8, -1.5], fov: 54 }, { t: (tL + .3) / k.dur, pos: [2.4, 1.1, 7.4], look: [1.0, 2.6, .6], fov: 56 }, { t: 1, pos: [2.4, 1.2, 7.0], look: [1.0, 3.3, .6], fov: 56 }]);
    return t => {
      floatSet(t1, k.T, span(t, 0, 1.2) * 3.4, 1, { face: { mouth: 'scream', eyes: 'wide', brows: 'up' } });
      floatSet(t2, k.T, span(t, .3, 1.6) * 4.2, 2, { face: { mouth: 'o', eyes: 'wide', brows: 'up' } });
      ruby.set(k.T, { head: { pitch: -.45, yaw: t > tL ? .5 : -.4 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } });
      ll.set(k.T, merge(L.CARRY, { legL: { fwd: .3 + Math.sin(k.T * 2) * .2 }, legR: { fwd: -.2 }, y: span(t, tL, tL + 1.6) * 2.8 + .25, ground: false, face: { mouth: 'o', eyes: 'wide', brows: 'worried' } }));
    };
  });

  // 10. And in sixty seconds, they were all coming back down. Hard.
  S.shot('And in sixty', k => {
    k.palette(TENSE);
    schoolyard(k, { flag: false });
    const R = rng(10);
    const fl = [];
    for (let i = 0; i < 10; i++) { const x = -2.8 + (i % 5) * 1.4 + (Math.floor(i / 5) ? .7 : 0), z = -5 + Math.floor(i / 5) * 2.6 + (i % 2) * .6; fl.push([k.person(townsperson(200 + i, { age: i % 3 ? 'kid' : 'adult' }), { x, z, face: R.range(-.4, .4) }), 4.2 + (i % 2) * 1.6 + R.range(0, .6)]); }
    const big = text3D('60', 1.2, RED, { ei: .6 }); big.position.set(0, 3.1, -7.4); k.add(big); big.traverse(m => m.userData.fx = true);
    const tH = k.at('Hard.');
    k.shadow(0, 0, -2, 14);
    const ruby = k.person('ruby', { x: .8, z: 4.2, face: -.35 });
    k.cam([{ pos: [0, 1.2, 10.4], look: [0, 3.6, -3], fov: 56 }, { pos: [0, 1.3, 9.6], look: [0, 4.2, -3], fov: 56 }]);
    return t => {
      fl.forEach(([p, y], i) => floatSet(p, k.T, y + Math.sin(k.T + i) * .2, i, { face: { mouth: 'scream', eyes: 'wide', brows: 'up' } }));
      ruby.set(k.T, { head: { pitch: -.4, yaw: .25 }, face: { mouth: t > tH ? 'flat' : 'o', eyes: 'wide', brows: t > tH ? 'focus' : 'up' } });
      big.scale.setScalar(1 + .08 * Math.abs(Math.sin(t * PI)));
      if (t > tH) { big.position.y = 3.1 + Math.sin(t * 40) * .03; }
    };
  });

  // 12. I grabbed the rope from the flagpole, tied it around my waist, and threw the other end as high as I could.
  S.shot('So I ran', k => {
    k.palette(TENSE);
    schoolyard(k, { fx: 0, fz: -1.6 });
    const ruby = k.person('ruby', { x: -5, z: 1, face: -.3 });
    const tG = k.at('I grabbed');
    const bl = belt(k, ruby);
    const tT = k.at('tied it'), tW = k.at('threw the other');
    const rope = ropeSeg(k);
    const knot = box(.12, .12, .12, '#d8b27a', { r: .03 }); k.add(knot, { col: 'rope-knot', dyn: true });
    k.allow('rope-knot', 'rope');
    k.allow('rope*', 'flagpole');
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [-4.5, 1.2, 5], look: [-3, 1, .5], fov: 46 }, { t: (tG - .2) / k.dur, pos: [1.2, 1.4, 4], look: [.3, 1.2, -1], fov: 44 }, { t: tW / k.dur, pos: [1.8, 1.4, 3.6], look: [.3, 1.6, -1], fov: 46 }, { t: 1, pos: [2.2, 1.0, 5.2], look: [.4, 4.5, -1.5], fov: 54 }]);
    return t => {
      const w = walkPath(ruby, [[-5, 1], [.5, -.9]], t, 0, tG - .2, { stride: 1.4 });
      if (!w.moving && t >= tG - .2) ruby.root.rotation.y = -.3;
      bl.visible = t > tT;
      const throwU = span(t, tW, tW + .5);
      if (w.moving) { ruby.set(k.T, merge(pose.run(w.phase), { face: { mouth: 'flat', brows: 'focus' } })); rope.visible = false; knot.visible = false; return; }
      ruby.set(k.T, merge(t < tT ? { armR: { fwd: 1.2, out: .2 }, armL: { fwd: .9, out: .1 } } : t < tW ? { armL: { fwd: .6 }, armR: { fwd: .6 }, head: { pitch: .3 } } : { armR: { out: 2.9 * throwU + .2, fwd: .3 }, armL: { out: .3 } }, { face: { mouth: t > tW ? 'grin' : 'flat', brows: 'focus' } }));
      const start = handPos(ruby, 'R');
      if (t < tT) { rope.visible = false; knot.visible = false; }
      else {
        // rope leaves the belt and flies up
        ruby.root.updateMatrixWorld(true);
        const b0 = new THREE.Vector3(); bl.children[0].getWorldPosition(b0); b0.z += .03;
        const fwd = new THREE.Vector3(Math.sin(ruby.root.rotation.y), 0, Math.cos(ruby.root.rotation.y));
        const end = t < tW ? new THREE.Vector3(b0.x + fwd.x * .7, .03, b0.z + fwd.z * .7) : (() => { const v = -b0.y + .03 + 9 * ease.out(clamp((t - tW) / 1.4)); return b0.clone().add(fwd.clone().multiplyScalar(.7 + .38 * Math.max(0, v) + .4 * throwU)).add(new THREE.Vector3(0, v, 0)); })();
        rope.visible = true; rope.set(b0, end); knot.visible = true; knot.position.copy(b0); knot.position.z += .05;
      }
    };
  });

  // 13. One kid grabbed it. Then he grabbed a kid. Then she grabbed a teacher.
  S.shot('One kid grabbed', k => {
    k.palette(TENSE);
    schoolyard(k, { flag: false });
    const ruby = k.person('ruby', { x: 0, z: 1.5, face: PI });
    const bl = belt(k, ruby);
    const rope = ropeSeg(k);
    const times = [k.at('One kid'), k.at('Then he grabbed'), k.at('Then she grabbed')];
    const specs = [townsperson(231, { age: 'kid', girl: false }), townsperson(232, { age: 'kid', girl: true }), { ...TEACH, name: 'teach' }];
    const chain = specs.map((s, i) => k.person(s, { x: 0, z: 0, face: 0 }));
    chain.forEach(p => k.allow('rope*', p.id + ':arm*'));
    const dir = new THREE.Vector3(0, 1, -.4).normalize();
    k.shadow(0, 2, 0, 12);
    k.cam([{ pos: [4.6, 1.4, 5.4], look: [0, 3.2, -.5], fov: 54 }, { pos: [5.6, 1.7, 6.8], look: [0, 4.6, -.8], fov: 56 }]);
    return t => {
      ruby.set(k.T, merge({ armL: { fwd: 2.5, out: .1 }, armR: { fwd: 2.5, out: .1 } }, { torso: { lean: -.1 }, face: { mouth: 'flat', brows: 'focus' } }));
      ruby.root.updateMatrixWorld(true);
      const b0 = new THREE.Vector3(); bl.children[0].getWorldPosition(b0); b0.z -= .05;
      rope.set(b0, b0.clone().add(dir.clone().multiplyScalar(12)));
      chain.forEach((p, i) => {
        const on = t > times[i] - .25;
        p.root.visible = on;
        const hY = 3.6 + i * 2.3 + Math.sin(k.T * 1.2 + i) * .1;
        p.set(k.T, merge(pose.float(k.T, i), { armR: { out: 2.55, fwd: 0 }, armL: { out: 1.0, fwd: .3 }, y: 2, ground: false, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
        const P = b0.clone().add(dir.clone().multiplyScalar((hY - b0.y) / dir.y));
        const h = handPos(p, 'R');
        p.root.position.add(P.sub(h)); p.root.updateMatrixWorld(true);
      });
    };
  });

  // 14. Soon I had two hundred people on one rope, like the world's biggest balloon.
  S.shot('Soon I had', k => {
    k.palette(TENSE);
    schoolyard(k, { flag: false });
    const ruby = k.person('ruby', { x: 0, z: 4, face: PI });
    const bl = belt(k, ruby);
    const rope = ropeSeg(k);
    // a balloon-shaped bunch of floating people high above, tied to the rope top
    const R = rng(14), bunch = [];
    const C = new THREE.Vector3(0, 11, -2);
    for (let i = 0; i < 80 && bunch.length < 24; i++) {
      const a = R.range(0, PI * 2), b = R.range(-.9, .9), r = R.range(1.3, 3.9);
      const p = new THREE.Vector3(C.x + Math.cos(a) * Math.cos(b) * r, C.y + Math.sin(b) * r * 1.1, C.z + Math.sin(a) * Math.cos(b) * r);
      if (bunch.some(([q]) => q.distanceTo(p) < 1.95)) continue;
      const P = k.person(townsperson(300 + i, { age: R() < .6 ? 'kid' : 'adult' }), { x: p.x, z: p.z, face: R.range(-PI, PI) });
      bunch.push([p, P]);
    }
    const tB = k.at("world's biggest");
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [0, 1.6, 9], look: [0, 4, 0], fov: 54 }, { t: 1, pos: [0, 3, 21], look: [0, 7, -1], fov: 54 }]);
    return t => {
      ruby.set(k.T, merge({ armL: { fwd: 2.4, out: .1 }, armR: { fwd: 2.4, out: .1 } }, { torso: { lean: -.15 }, face: { mouth: t > tB ? 'grin' : 'flat', brows: 'focus' } }));
      bunch.forEach(([p, P], i) => P.set(k.T, merge(pose.float(k.T, i), { y: p.y - 1 + Math.sin(k.T * 1.1 + i) * .1, face: { mouth: 'grin', eyes: 'happy' } })));
      ruby.root.updateMatrixWorld(true);
      const b0 = new THREE.Vector3(); bl.children[0].getWorldPosition(b0); b0.z -= .06;
      rope.set(b0, new THREE.Vector3(C.x, C.y - 4.2, C.z));
    };
  });

  // 15. I pulled them down, one by one. Three. Two. One. Thump.
  S.shot('I pulled them', k => {
    k.palette(DAY);
    schoolyard(k, { flag: false });
    const ruby = k.person('ruby', { x: 1.5, z: .7, face: -PI / 2 - .3 });
    const people = [0, 1, 2].map(i => k.person(townsperson(400 + i, { age: i === 1 ? 'adult' : 'kid' }), { x: -2.1 + i * 1.35, z: i === 1 ? -1.4 : -.4, face: 0 }));
    const tt = [k.at('Three.'), k.at('Two.'), k.at('One.')], tTh = k.at('Thump');
    const nums = ['3', '2', '1'].map(s => { const n = text3D(s, .8, RED, { ei: .6 }); n.position.set(0, 3.6, -2.5); k.add(n); n.traverse(m => m.userData.fx = true); return n; });
    const dust = burst({ n: 40, colors: ['#e8dcc4', '#ffffff'], speed: 2, gravity: 2, life: 1, seed: 15 }); dust.position.set(0, .1, -.4); k.add(dust);
    k.shadow(0, 0, 0, 10);
    k.cam([{ pos: [0, 2.6, 11], look: [0, 2.9, -.4], fov: 58 }, { pos: [0, 2.0, 9.6], look: [0, 1.7, -.4], fov: 54 }]);
    k.shake(tTh, .4, .12);
    return t => {
      ruby.set(k.T, merge({ armL: { fwd: 1.6 + Math.sin(k.T * 6) * .2, out: .1 }, armR: { fwd: 1.4 - Math.sin(k.T * 6) * .2, out: .1 } }, { torso: { lean: -.18 }, face: { mouth: 'flat', brows: 'focus', eyes: 'squint' } }));
      people.forEach((p, i) => {
        const down = span(t, tt[i] - .4, tTh, ease.in);
        p.set(k.T, merge(down < 1 ? pose.float(k.T, i) : {}, { y: down >= .97 ? 0 : .08 + (1 - down) * (2.5 + i * .6), ground: down >= .97, face: down >= 1 ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'o', eyes: 'wide', brows: 'up' } }));
      });
      nums.forEach((n, i) => { const on = t >= tt[i] && (i === 2 ? t < tTh : t < tt[i + 1]); n.visible = on; n.scale.setScalar(Math.max(.01, ease.back(clamp((t - tt[i]) / .25)))); });
      dust.update(t - tTh);
    };
  });

  // 16. Everybody landed on their feet. Well, except the soup.
  S.shot('Everybody landed', k => {
    k.palette(DAY);
    schoolyard(k, { flag: false });
    const folk = crowd(k, 8, { x: [-5, 5], z: [-5, -1.5], gap: 1.7, seed: 16 });
    const ll = k.person('lunch', { x: .9, z: .4, face: -.2 });
    const tS = k.at('except the soup');
    const pot = group(k.world, -.3, 0, .9); block(.5, .2, .5, '#d8d8e0', { parent: pot, r: .05 }); pot.traverse(m => { if (m.isMesh) collider(m, 'pot', true); });
    const splat = group(k.world, -.3, 0, .9);
    const R = rng(16);
    for (let i = 0; i < 9; i++) box(R.range(.3, .8), .02, R.range(.3, .7), '#ff9a3c', { parent: splat, x: R.range(-.9, .9), y: .01, z: R.range(-.6, .6), r: 0, cast: false, m: { rough: .3 } });
    splat.traverse(m => m.userData.fx = true);
    const drops = burst({ n: 30, colors: ['#ff9a3c', '#ffb86b'], speed: 2.5, gravity: 6, life: 1, seed: 6 }); drops.position.set(-.3, .2, .9); k.add(drops);
    k.shadow(0, 0, -1, 10);
    const ruby = k.person('ruby', { x: -1.05, z: .6, face: .9 });
    k.cam([{ t: 0, pos: [0, 2.4, 8.4], look: [0, 1.2, -2], fov: 48 }, { t: tS / k.dur, pos: [0, 2.2, 7.4], look: [0, 1, -1.5], fov: 48 }, { t: 1, pos: [1.8, 1.5, 4.0], look: [-.5, .6, .8], fov: 50 }]);
    return t => {
      folk.forEach(p => p.set(k.T, merge(pose.cheer(k.T + p.seed), { face: { mouth: 'grin', eyes: 'happy' } })));
      const fall = span(t, tS - .7, tS, ease.in);
      pot.position.y = .34 + (1 - fall) * 6; pot.visible = fall < .98; pot.rotation.x = fall * PI; pot.rotation.z = fall * .4;
      splat.visible = t > tS; splat.scale.setScalar(Math.max(.01, ease.out(clamp((t - tS) / .25))));
      drops.update(t - tS);
      ruby.set(k.T, merge(t > tS ? { torso: { lean: -.08 } } : pose.cheer(k.T), { head: { pitch: t > tS ? .35 : -.1, yaw: t > tS ? .45 : 0 }, face: t > tS ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'grin', eyes: 'happy' } }));
      ll.set(k.T, merge(t > tS ? { armL: { out: .6, fwd: .9 }, armR: { out: .6, fwd: .9 } } : {}, { head: { pitch: t > tS ? .4 : -.2 }, face: t > tS ? { mouth: 'frown', brows: 'sad', eyes: 'open' } : { mouth: 'smile' } }));
    };
  });

  // 17. Now there's a statue of me in front of the school. It's bolted down.
  S.shot("Now there's a statue", k => {
    k.palette(DAY);
    schoolyard(k, { flag: false });
    const st = statue('#cfcfd6'); st.position.set(0, 0, -3); k.add(st, { col: 'statue' });
    const bronze = k.person({ ...RUBY, name: 'bronze', look: 'bronze', speaker: null }, { x: 0, z: -3, face: 0, floor: .8 });
    const bolts = [[-.55, -.55], [.55, -.55], [-.55, .55], [.55, .55]].map(([x, z]) => { const b = bolt(1.4); b.position.set(x, .8, -3 + z); k.add(b); b.traverse(m => m.userData.fx = true); return b; });
    const plaque = sign('RUBY', .9, .3, '#b07a3a', '#ffffff'); plaque.position.set(0, .45, -2.27); k.add(plaque); plaque.traverse(m => m.userData.fx = true);
    const ruby = k.person('ruby', { x: 1.3, z: -2.0, face: -.35 });
    const tB = k.at("It's bolted");
    k.shadow(0, 0, -2, 8);
    k.cam([{ t: 0, pos: [.2, 1.6, 4.4], look: [.3, 1.6, -3], fov: 46 }, { t: (tB - .1) / k.dur, pos: [.7, 1.7, 3.6], look: [.4, 1.5, -3], fov: 46 }, { t: (tB + .2) / k.dur, pos: [2.2, 1.2, .6], look: [.4, .8, -2.6], fov: 42 }, { t: 1, pos: [2.1, 1.15, .3], look: [.4, .8, -2.6], fov: 40 }]);
    return t => {
      bronze.set(k.T, merge(pose.cheer(0), { face: { mouth: 'grin', eyes: 'happy' }, noBlink: true }));
      ruby.set(k.T, merge(pose.point('L', .2), { head: { yaw: -.2 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 18. I don't need to be.
  S.shot("I don't need", k => {
    k.palette(DAY);
    schoolyard(k, { flag: false });
    const st = statue('#cfcfd6'); st.position.set(-1.6, 0, -2.5); k.add(st, { col: 'statue' });
    const bronze = k.person({ ...RUBY, name: 'bronze', look: 'bronze', speaker: null }, { x: -1.6, z: -2.5, face: 0, floor: .8 });
    const ruby = k.person('ruby', { x: .6, z: .2, face: -.15 });
    const R = rng(18);
    const fl = [];
    for (let i = 0; i < 9; i++) { const x = -2.8 + (i % 5) * 1.4 + (Math.floor(i / 5) ? .7 : 0), z = -6 + Math.floor(i / 5) * 2.8; fl.push([k.person(townsperson(500 + i, {}), { x, z, face: R.range(-.5, .5) }), 2.6 + (i % 2) * 1.6 + R.range(0, .5)]); }
    const cars2 = [['#3fa7ff', 2.6, -1.6], ['#ffd23f', -2.8, -1.2]].map(([c, x, z], i) => { const cc = car(c); cc.position.set(x, 5.4 + i, z); cc.rotation.y = .5; k.add(cc, { col: 'fcar' + i, dyn: true }); return cc; });
    const cow = quadruped('cow', { name: 'fcow' }); cow.place(-1, -7.5, -.6); k.add(cow.root);
    k.shadow(0, 0, -1, 12);
    k.cam([{ pos: [0, 1.3, 9.5], look: [0, 3.2, -1.5], fov: 56 }, { pos: [.2, 1.2, 8.2], look: [0, 3.0, -1.5], fov: 56 }]);
    return t => {
      bronze.set(k.T, merge(pose.cheer(0), { face: { mouth: 'grin', eyes: 'happy' }, noBlink: true }));
      ruby.set(k.T, merge(pose.wave(k.T, 'R', 7), { face: { mouth: 'grin', eyes: 'happy' } }));
      fl.forEach(([p, y], i) => floatSet(p, k.T, y + Math.sin(k.T * 1.1 + i) * .15, i, { face: { mouth: 'grin', eyes: 'happy' } }));
      cars2.forEach((c, i) => { c.position.y = 5.4 + i + Math.sin(k.T + i) * .15; c.rotation.z = Math.sin(k.T * .7 + i) * .1; });
      cow.set(k.T, { ground: false, y: 6.8 + Math.sin(k.T * 1.2) * .1, walk: k.T * 3, amp: .25 });
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'bouncy' }, { at: 'Then one Tuesday', mood: 'tense' }, { at: 'So I ran', mood: 'heroic' }, { at: 'Everybody landed', mood: 'bouncy' }]);
  S.sfx('bell', "three o'clock", { gain: .6 });
  S.sfx('bell', 'A bell rings'); S.sfx('whoosh', 'grabs onto');
  S.sfx('swoosh', 'Cars float'); S.sfx('swoosh', 'Cows float'); S.sfx('aww', 'Cows float', { at: .4, gain: .4 });
  S.sfx('chime', 'lives in a tree');
  S.sfx('thud', 'holding all the backpacks', { gain: .6 });
  S.sfx('clunk', 'the bell broke'); S.sfx('crack', 'broke', { from: 'the bell' });
  S.sfx('whoosh', 'My whole school went up'); S.sfx('gasp', 'The lunch lady', { gain: .6 });
  S.sfx('heartbeat', 'sixty seconds'); S.sfx('boom', 'Hard.', { gain: .6 });
  S.sfx('step', 'So I ran'); S.sfx('step', 'So I ran', { at: .3 }); S.sfx('step', 'So I ran', { at: .6 });
  S.sfx('swoosh', 'threw the other end');
  S.sfx('pop', 'One kid grabbed'); S.sfx('pop', 'Then he grabbed'); S.sfx('pop', 'Then she grabbed');
  S.sfx('magic', 'biggest balloon');
  S.sfx('ding', 'Three.'); S.sfx('ding', 'Two.'); S.sfx('ding', 'One.', { from: 'Two.' }); S.sfx('thump', 'Thump.');
  S.sfx('splat', 'except the soup', { at: .3 });
  S.sfx('chime2', 'statue of me'); S.sfx('clunk', 'bolted down', { at: .2 });
  S.sfx('tada', "I don't need", { gain: .6 });
}
