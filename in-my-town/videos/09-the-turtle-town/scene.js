// 09 The Turtle Town — Kai's town lives on the back of Gladys, a thousand-year-old turtle.
export default function (S, L) {
  const { THREE, box, block, group, mat, ease, span, lerp, clamp, PI, pose, merge, walkPath, ground, house, text3D, sign,
    glow, burst, pointLight, townsperson, crowd, turtle, snail, sandwich, backpack, mountain, fence, tree, lowHouse,
    collider, rng } = L;

  const DAY = { top: '#4fb0ff', mid: '#c4e8ff', bot: '#fff1d6', sun: { color: '#fff1d8', i: 2.5, dir: [.6, 1, .7] }, hemi: { sky: '#ffffff', ground: '#a7c48f', i: 1.1 }, fog: ['#d2ecff', 45, 220] };
  const GOLD = { top: '#5a8fe0', mid: '#ffd9a8', bot: '#fff0d0', sun: { color: '#ffd9a0', i: 2.4, dir: [-.7, .7, .6] }, hemi: { sky: '#fff0dc', ground: '#a8a07a', i: 1.1 }, fog: ['#ffe2c0', 45, 220] };
  S.palette = DAY;

  const KAI = S.cast('kai', { age: 'kid', skin: '#a86b48', hair: { style: 'curly', color: '#2b1d14' }, top: { type: 'vest', color: '#ffd23f', shirt: '#3fa7ff' }, pants: '#34446b', shoes: '#e53935', speaker: 'kai' });
  const MINA = S.cast('mina', { age: 'kid', girl: true, skin: '#f2c6a0', hair: { style: 'ponytail', color: '#1d1410' }, top: { type: 'dress', color: '#ff6b9a' }, pants: '#ff6b9a', shoes: '#ffffff' });
  const MOM = S.cast('mom', { age: 'adult', girl: true, skin: '#a86b48', hair: { style: 'bun', color: '#2b1d14' }, top: { type: 'sweater', color: '#5fa86a' }, pants: '#3b3b46', shoes: '#ffffff' });
  const MAYOR = S.cast('mayor', { age: 'big', skin: '#f0c8a0', hair: { style: 'balding', color: '#d8d8d8', mustache: true }, hat: 'tophat', hatColor: '#222', top: { type: 'jacket', color: '#7a2f3b', shirt: '#ffffff' }, pants: '#2f3b6b', shoes: '#222' });

  // ---------- helpers ----------
  // Turtles are built at 0.6 size and lifted a little so their walking legs never dip into the ground.
  const SZ = .6, LIFT = 1.0, HS = 12 * SZ;
  const mkTurtle = (k, o = {}, parent = null) => {
    const T = turtle({ size: SZ, ...o }); (parent || k.world).add(T.root);
    const set0 = T.set; T.set = (tt, st = {}) => { set0(tt, { ...st, ground: false }); T.root.position.y = LIFT; };
    T.top += LIFT; T.headTop = { y: T.headTop.y + LIFT, z: T.headTop.z };
    T.faceZ = 20 * SZ + .3 * SZ + HS * 1.15; T.eyeY = 5 * SZ + HS * .45 + LIFT; T.cheekY = 5 * SZ + HS * .2 + LIFT;
    T.set(0, {});
    return T;
  };
  const townOn = (k, T, seed, parent = null, n = 6) => {
    const spots = [[-3.3, -5.2, 0], [0, -5.6, 0], [3.3, -5.2, 0], [-3.4, 5.2, PI], [3.4, 5.2, PI], [-3.9, .2, PI / 2], [3.9, -.6, -PI / 2]].slice(0, n);
    spots.forEach(([x, z, r], i) => { const h = lowHouse(seed + i, false, {}); h.position.set(x, T.top, z); h.rotation.y = r; h.scale.setScalar(.55); k.add(h, { col: 'th' + seed + i, parent: parent || undefined }); });
  };
  // Gladys, with the town on her back. G.top is the height of the town.
  const gladys = (k, o = {}) => {
    k.backdropOpts = { houses: 0, ...(o.bd || {}) };
    if (o.ground !== false) ground(k, o.land || '#7cc96b', { tile: 6 });
    const G = mkTurtle(k, { name: 'gladys' });
    if (o.town !== false) townOn(k, G, 930, null, o.n ?? 7);
    G.headZ = G.faceZ - .6; // where Kai sits, near the front edge of her head
    return G;
  };
  // "him": another turtle with another town, inside a movable group
  const himTurtle = (k, x, z, ry) => {
    const hg = group(k.world, x, 0, z); hg.rotation.y = ry;
    const H = mkTurtle(k, { name: 'him', shell: '#4a7a9a', skin: '#9ac0d0', rim: '#d8c08a' }, hg);
    townOn(k, H, 960, hg, 5);
    H.g = hg; return H;
  };
  // a point on a turtle (local x, y, z) in world space
  const onT = (H, x, y, z) => { H.g.updateMatrixWorld(true); return new THREE.Vector3(x, y, z).applyMatrix4(H.g.matrixWorld); };
  const label = (k, str, c, x, y, z, s = .5) => { const t = text3D(str, s, c, { ei: .7 }); t.position.set(x, y, z); t.traverse(m => m.userData.fx = true); k.add(t); return t; };
  const pop = (o, t, t0) => { o.visible = t > t0; o.scale.setScalar(Math.max(.01, ease.back(clamp((t - t0) / .3)))); };
  const holdFx = (k, p, obj, o = {}) => {
    k.add(obj); obj.traverse(m => m.userData.fx = true);
    const v = new THREE.Vector3();
    return () => { p.root.updateMatrixWorld(true); p.arms[o.arm ?? 1].userData.hold.getWorldPosition(v); obj.position.copy(v); obj.position.y += o.dy ?? 0; };
  };
  const ripples = (k, x, y, z) => {
    const rs = [0, 1, 2].map(() => { const g = group(k.world, x, y + .012, z); for (const [w, d, ox, oz] of [[1, .04, 0, .5], [1, .04, 0, -.5], [.04, 1, .5, 0], [.04, 1, -.5, 0]]) box(w, .015, d, '#6bd5ff', { parent: g, x: ox, z: oz, r: 0, cast: false, m: { emissive: '#6bd5ff', ei: 1.2 } }); g.traverse(m => m.userData.fx = true); return g; });
    return t => rs.forEach((g, i) => { const ph = (t * .8 + i / 3) % 1; g.scale.set(.2 + ph * 1.4, 1, .2 + ph * 1.4); g.children.forEach(m => m.material.opacity = 1 - ph); });
  };
  const SIT = { legL: { fwd: PI / 2 }, legR: { fwd: PI / 2 } };
  // camera framing Gladys's face (eyes) with Kai sitting on top of her head
  const faceCam = (G, d = 14, dy = 1.0, dx = 0) => ({ pos: [dx, G.eyeY + dy, G.faceZ + d], look: [0, G.eyeY + .9, G.faceZ], fov: 50 });

  // ================= SHOTS =================

  // 0. In my town, you never know what you'll see out the window. Monday, it's mountains. Tuesday, it's the ocean.
  S.shot('In my town', k => {
    k.palette(DAY);
    k.backdropOpts = { houses: 0, hills: false };
    const land = ground(k, '#7cc96b', { tile: 6 });
    const sea = ground(k, '#2f8fd8', { tile: 3, backdrop: false }); sea.visible = false; sea.material.roughness = .25;
    const G = mkTurtle(k, { name: 'gladys' });
    const top = G.top;
    const hm = house({ w: 3.2, d: 3, h: 2.4, wall: '#ffe0b2', roof: '#e57373' }); hm.position.set(-2.6, top, 2.0); k.add(hm, { col: 'home' });
    [[2.6, -1.8, 0], [-3.0, -4.8, 0], [2.8, -5.2, 0]].forEach(([x, z, r], i) => { const h = lowHouse(940 + i); h.position.set(x, top, z); h.rotation.y = r; h.scale.setScalar(.55); k.add(h, { col: 'lh' + i }); });
    const fc = fence(6, '#ffffff'); fc.position.set(-3, top, 6.6); k.add(fc, { col: 'fence' });
    const kai = k.person('kai', { x: .4, z: 5.7, face: 0, floor: top });
    const mts = group(k.world, 0, 0, 0);
    for (let i = 0; i < 7; i++) { const m = mountain(26 + (i % 3) * 8, i % 2 ? '#6f9a7a' : '#7fae7a', '#ffffff'); m.position.set(-60 + i * 20, 0, 70 + (i % 2) * 14); mts.add(m); }
    mts.traverse(m => { if (m.isMesh) m.userData.fx = true; });
    const waves = []; for (let i = 0; i < 50; i++) { const R = rng(i + 3); const w = box(R.range(1.5, 3), .08, .2, '#e6f6ff', { x: R.range(-50, 50), y: .05, z: R.range(28, 110), r: 0, cast: false, m: { emissive: '#bfe6ff', ei: .5 } }); w.userData.fx = true; w.visible = false; k.add(w); waves.push(w); }
    const tM = k.at('Monday'), tT = k.at('Tuesday');
    const l1 = label(k, 'MONDAY', '#ffffff', 0, top + 5, 24, 1.1), l2 = label(k, 'TUESDAY', '#ffffff', 0, top + 5, 24, 1.1);
    l1.rotation.y = PI; l2.rotation.y = PI;
    k.shadow(0, top, 3, 12);
    k.cam([{ t: 0, pos: [-.3, top + 1.6, 1.4], look: [.4, top + .9, 5.7], fov: 52 }, { t: (tM - .2) / k.dur, pos: [1.4, top + 2.4, 1.4], look: [.3, top + 1.2, 14], fov: 56 }, { t: 1, pos: [1.2, top + 2.4, 1.8], look: [.3, top + 1.0, 16], fov: 58 }]);
    return t => {
      const ocean = t > tT;
      land.visible = !ocean; sea.visible = ocean; mts.visible = !ocean; waves.forEach((w, i) => { w.visible = ocean; w.scale.x = 1 + .3 * Math.sin(k.T * 2 + i); });
      G.set(k.T, { walk: k.T * 1.2 });
      kai.set(k.T, merge(t > tM ? pose.point('R', .3) : { armL: { fwd: .5 }, armR: { fwd: .5 } }, { head: { yaw: t < tM ? -.5 : 0 }, face: { mouth: ocean ? 'o' : 'smile', eyes: ocean ? 'wide' : 'open', brows: 'up' } }));
      pop(l1, t, tM); l1.visible = t > tM && !ocean; pop(l2, t, tT);
    };
  });

  // 1. Because my town is built on the back of a giant turtle.
  S.shot('Because my town', k => {
    k.palette({ ...DAY, fog: ['#d2ecff', 90, 420] });
    const G = gladys(k);
    const kai = k.person('kai', { x: -1.0, z: 3.4, face: .2, floor: G.top });
    const me = label(k, 'ME', '#ffd23f', -1.0, G.top + 2.4, 3.4, .5);
    const arrow = block(.25, .7, .25, '#ffd23f', { x: -1.0, y: G.top + 1.55, z: 3.4, r: .05, m: { emissive: '#ffb300', ei: .6 } }); arrow.userData.fx = true; k.add(arrow);
    k.shadow(0, G.top, 0, 20);
    k.cam([{ t: 0, pos: [2.2, G.top + 2.2, 8], look: [-.8, G.top + 1, 2.8], fov: 54 }, { t: .45, pos: [9, G.top + 6, 22], look: [0, G.top - 1, 2], fov: 50 }, { t: 1, pos: [36, 20, 44], look: [0, 6, 4], fov: 48 }]);
    return t => {
      G.set(k.T, { walk: k.T * 1.2 });
      kai.set(k.T, merge(pose.wave(k.T, 'R', 7), { face: { mouth: 'grin', eyes: 'happy' } }));
      const far = clamp((t - .6) / 2.2);
      me.scale.setScalar(1 + far * 5); me.position.y = G.top + 2.4 + far * 3.4; arrow.scale.setScalar(1 + far * 4); arrow.position.y = G.top + 1.55 + far * 1.4;
      me.lookAt(k.stage.camera.position);
    };
  });

  // 2. Her name is Gladys. She's a thousand years old, and she never stops walking.
  S.shot('Her name is Gladys', k => {
    k.palette(DAY);
    const G = gladys(k);
    const hy = G.headTop.y;
    const kai = k.person('kai', { x: 0, z: G.headZ, face: 0, floor: hy });
    const nm = label(k, 'GLADYS', '#ff6b9a', 0, hy + 2.6, G.faceZ + 1, .7);
    const age = label(k, '1000', '#ffd23f', 0, hy + 2.6, G.faceZ + 1, .8);
    const tA = k.at('thousand years'), tW = k.at('never stops');
    k.shadow(0, hy, G.faceZ, 14);
    k.cam([{ t: 0, ...faceCam(G, 15, .6) }, { t: 1, ...faceCam(G, 13, 1.4, 2.4) }]);
    return t => {
      G.set(k.T, { walk: k.T * 1.2, eyes: t > tA && t < tW ? 'happy' : 'open' });
      kai.set(k.T, merge(t > tA ? pose.cheer(k.T) : pose.wave(k.T, 'R', 6), { face: { mouth: 'grin', eyes: 'happy' } }));
      pop(nm, t, 0); nm.visible = t < tA; pop(age, t, tA);
    };
  });

  // 3. And I'm the only person who can talk to her.
  S.shot("And I'm the only person", k => {
    k.palette(DAY);
    const G = gladys(k);
    const kai = k.person('kai', { x: 0, z: 2.6, face: PI, floor: G.top });
    const rp = ripples(k, 0, G.top, 1.6);
    k.shadow(0, G.top, 2, 8);
    k.cam([{ pos: [3.2, G.top + 1.8, -.4], look: [0, G.top + .5, 2.2], fov: 52 }, { pos: [2.8, G.top + 1.6, 0], look: [0, G.top + .5, 2.2], fov: 52 }]);
    return t => {
      G.set(k.T, { walk: k.T * 1.2 });
      kai.set(k.T, merge(pose.sit(), { armL: { fwd: .9 }, armR: { fwd: .9 } }, { torso: { lean: .3 }, head: { pitch: .3 }, face: { mouth: Math.sin(k.T * 10) > 0 ? 'o' : 'smile', brows: 'up' } }));
      rp(t);
    };
  });

  // 4. When I was a baby, I put my ear on the ground and laughed. Mom thought I was being weird.
  S.shot('When I was a baby', k => {
    k.palette(DAY);
    const G = gladys(k);
    const blanket = block(2.2, .02, 1.6, '#ffb3c7', { y: G.top - .015, z: 1.6, r: 0 }); blanket.userData.fx = true; blanket.castShadow = false; k.add(blanket);
    const baby = k.person('kai', { x: 0, z: 1.6, face: .6, floor: G.top, as: { age: 'baby' } });
    const mom = k.person('mom', { x: 1.7, z: .1, face: -.9, floor: G.top });
    const tL = k.at('laughed'), tW = k.at('Mom thought');
    const ha = [0, 1, 2].map(i => label(k, 'HA', '#ffd23f', -.5 + i * .3, G.top + .9, 1.6, .16));
    const q = label(k, '?', '#ffffff', 1.8, G.top + 2.3, .1, .45);
    k.shadow(0, G.top, 1, 8);
    k.cam([{ t: 0, pos: [-.6, G.top + 1.0, 4.6], look: [.2, G.top + .4, 1.5], fov: 48 }, { t: (tW - .3) / k.dur, pos: [-.5, G.top + 1.1, 4.8], look: [.3, G.top + .5, 1.4], fov: 48 }, { t: 1, pos: [-.6, G.top + 1.5, 5.6], look: [.8, G.top + .9, 1.0], fov: 52 }]);
    return t => {
      G.set(k.T, { walk: k.T * 1.2 });
      baby.set(k.T, merge(pose.sit(), { armL: { out: .9 + Math.sin(k.T * 8) * .2 }, armR: { out: .9 - Math.sin(k.T * 8) * .2 } }, { torso: { side: t > .4 ? .25 : 0 }, head: { roll: .45 }, face: t > tL ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'o', eyes: 'wide' } }));
      mom.set(k.T, merge(t > tW ? pose.shrug() : {}, { face: { mouth: 'flat', brows: 'up' } }));
      ha.forEach((h, i) => { h.visible = t > tL + i * .15; const ph = ((t - tL) * .8 + i * .3) % 1; h.position.y = G.top + .9 + ph * .5; });
      pop(q, t, tW);
    };
  });

  // 5. Really, Gladys had told me a joke. It was about a snail. It was pretty good.
  S.shot('Really, Gladys', k => {
    k.palette(DAY);
    const G = gladys(k);
    const kai = k.person('kai', { x: -.7, z: 1.6, face: .4, floor: G.top });
    const bub = group(k.world, .7, G.top + 2.2, 1.0);
    block(1.6, .1, 1.0, '#ffffff', { parent: bub, r: .05, m: { emissive: '#ffffff', ei: .3 } });
    [[-.55, -.45, .14], [-.75, -.8, .09]].forEach(([x, y, s2]) => block(s2, s2, s2, '#ffffff', { parent: bub, x, y, r: .03 }));
    bub.traverse(m => { if (m.isMesh) m.userData.fx = true; });
    const sn = snail({ name: 'jokesnail' }); sn.root.rotation.y = PI / 2; k.world.add(sn.root);
    sn.root.traverse(m => { if (m.isMesh) m.userData.fx = true; });
    const tS = k.at('about a snail'), tG = k.at('pretty good');
    const good = label(k, '10/10', '#ff6b9a', .7, G.top + 3.1, 1.0, .3);
    k.shadow(0, G.top, 1.4, 8);
    k.cam([{ pos: [0, G.top + 1.6, 7.2], look: [0, G.top + 1.5, 1.4], fov: 50 }, { pos: [0, G.top + 1.7, 6.6], look: [0, G.top + 1.6, 1.4], fov: 50 }]);
    return t => {
      G.set(k.T, { walk: k.T * 1.2 });
      bub.visible = t > tS - .3; sn.root.visible = bub.visible;
      sn.set(k.T, {}); sn.root.position.set(.2 + clamp((t - tS) / 3) * .9, G.top + 2.3, 1.0);
      kai.set(k.T, merge(t > tG ? { armL: { out: .6, fwd: .5 }, armR: { out: .6, fwd: .5 }, torso: { lean: .1 * Math.sin(k.T * 10) } } : pose.point('R', .5), { face: t > tS ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'smile', brows: 'up' } }));
      pop(good, t, tG);
    };
  });

  // 6. Then one morning, the town stopped moving. Gladys had never stopped. Not once in a thousand years.
  S.shot('Then one morning', k => {
    k.palette(GOLD);
    const G = gladys(k);
    const tS = k.at('stopped moving');
    const kai = k.person('kai', { x: .4, z: 1.6, face: .2, floor: G.top });
    const hs = group(k.world, -1.4, G.top, .2); block(.12, 2.6, .12, '#6d4c41', { parent: hs }); block(1.0, .1, .1, '#6d4c41', { parent: hs, y: 2.5, x: .45 }); hs.traverse(m => { if (m.isMesh) collider(m, 'post', false); });
    const sg = group(hs, .8, 2.45, 0); box(.03, .4, .03, '#444', { parent: sg, y: -.2, r: 0 }); box(.7, .4, .05, '#ffd23f', { parent: sg, y: -.6, r: .03 }); sg.traverse(m => { if (m.isMesh) m.userData.fx = true; });
    const zero = label(k, '0', '#ffffff', 0, G.top + 3.0, 0, .9);
    const tZ = k.at('Not once');
    k.shadow(0, G.top, 1, 10);
    k.camFunc((t) => { const b = t < tS ? Math.sin(k.T * 2.4) * .12 : 0; return { pos: [.6, G.top + 1.9 + b, 6.4], look: [-.3, G.top + 1.2 + b * .5, 0], fov: 54 }; });
    return t => {
      const walking = t < tS;
      G.set(k.T, { walk: walking ? k.T * 1.2 : (k.t0 + tS) * 1.2 });
      sg.rotation.z = walking ? Math.sin(k.T * 2.4) * .25 : Math.sin((t - tS) * 9) * .25 * Math.exp(-(t - tS) * 2);
      const jolt = t > tS && t < tS + .5 ? Math.sin((t - tS) / .5 * PI) * .35 : 0;
      kai.set(k.T, merge(t > tS ? pose.armsOut(.9) : {}, { torso: { lean: jolt }, face: t > tS ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile' } }));
      pop(zero, t, tZ);
    };
  });

  // 7. People panicked. The mayor yelled at the ground. The ground did not care.
  S.shot('People panicked', k => {
    k.palette(GOLD);
    const G = gladys(k);
    const tM = k.at('The mayor yelled'), tC = k.at('did not care');
    const folk = [[-1.9, -2.6], [1.9, -2.8], [-1.9, 1.6], [2.6, 2.9], [.6, -3.0]].map(([x, z], i) => k.person(townsperson(970 + i), { x, z, face: rng(i + 1)() * 6, floor: G.top }));
    const mayor = k.person('mayor', { x: -.6, z: -.2, face: .5, floor: G.top });
    const kai = k.person('kai', { x: .6, z: 2.4, face: -.5, floor: G.top });
    const dots = label(k, '...', '#ffffff', -.1, G.top + .5, .6, .4);
    k.shadow(0, G.top, -.5, 12);
    k.cam([{ t: 0, pos: [0, G.top + 3.0, 8.2], look: [0, G.top + 1.0, -1.4], fov: 56 }, { t: (tM - .2) / k.dur, pos: [.4, G.top + 2.6, 7.4], look: [-.2, G.top + 1.0, -.8], fov: 54 }, { t: 1, pos: [.8, G.top + 1.9, 5.0], look: [-.1, G.top + .8, -.2], fov: 52 }]);
    return t => {
      G.set(k.T, { walk: 0 });
      folk.forEach((p, i) => p.set(k.T, merge(pose.scared(), { y: pose.jumpHeight((k.T + i * .3) % .8, .5, .25) })));
      const yell = t > tM;
      mayor.set(k.T, merge(yell ? { armL: { fwd: .6 + Math.sin(k.T * 12) * .3 }, armR: { fwd: .6 - Math.sin(k.T * 12) * .3 } } : pose.scared(), { torso: { lean: yell ? .45 : 0 }, head: { pitch: yell ? .35 : 0 }, face: { mouth: 'scream', brows: 'down', eyes: 'squint' } }));
      kai.set(k.T, merge(t > tC ? pose.shrug() : {}, { face: { mouth: 'flat', brows: 'up' } }));
      pop(dots, t, tC);
    };
  });

  // 8. So I packed two sandwiches and walked for three days, all the way to her head.
  S.shot('So I packed', k => {
    k.palette(DAY);
    const G = gladys(k, { n: 5 });
    const kai = k.person('kai', { x: 0, z: -2, face: 0, floor: G.top });
    const bp = backpack('#ff7043'); bp.scale.setScalar(.8); kai.torso.add(bp); bp.position.set(0, .02, -kai.d.torD / 2 - .1); bp.traverse(m => m.userData.fx = true);
    const sw = [sandwich(), sandwich()]; sw.forEach((s2, i) => { const h = holdFx(k, kai, s2, { arm: i, dy: -.04 }); s2.h = h; s2.scale.setScalar(.8); });
    const tW = k.at('walked'), tD = k.at('three days');
    const days = ['DAY 1', 'DAY 2', 'DAY 3'].map(s2 => label(k, s2, '#ffffff', 0, G.top + 3.0, 0, .5));
    k.shadow(0, G.top, 2, 14);
    const zAt = t => t < tW ? -2 : lerp(-2, 6.2, clamp((t - tW) / (k.dur - tW)));
    k.camFunc(t => { const z = zAt(t); return { pos: [.6, G.top + 2.4, z + 4.6], look: [0, G.top + .9, z + .4], fov: 54 }; });
    return t => {
      G.set(k.T, { walk: k.T * 1.2 });
      const z = zAt(t); kai.root.position.z = z;
      kai.set(k.T, merge(t > tW ? pose.walk(k.T * 7, .45) : {}, t < tW ? { armL: { fwd: .9 }, armR: { fwd: .9 } } : {}, { face: { mouth: 'smile', brows: 'focus' } }));
      sw.forEach(s2 => { s2.h(); s2.visible = t < tW; });
      days.forEach((d, i) => { const t0 = tD + i * .55; d.visible = t > t0 && t < t0 + .55; d.position.z = z + .4; d.scale.setScalar(Math.max(.01, ease.back(clamp((t - t0) / .2)))); });
    };
  });

  // 9. I sat down right between her eyes and said, Gladys, what's wrong?
  S.shot('I sat down', k => {
    k.palette(DAY);
    const G = gladys(k);
    const hy = G.headTop.y;
    const kai = k.person('kai', { x: 0, z: G.headZ - .4, face: 0, floor: hy });
    const tW = k.at('what\'s wrong');
    k.shadow(0, hy, G.faceZ, 12);
    k.cam([{ t: 0, ...faceCam(G, 14, 1.2) }, { t: 1, pos: [0, hy + .6, G.faceZ + 6], look: [0, hy + .4, G.faceZ - .6], fov: 46 }]);
    return t => {
      G.set(k.T, { walk: 0 });
      const sd = ease.inOut(span(t, .2, .9));
      kai.set(k.T, merge({ legL: { fwd: sd * PI / 2 }, legR: { fwd: sd * PI / 2 } }, t > tW ? { armL: { fwd: .5 }, armR: { fwd: .5 } } : {}, { head: { pitch: t > tW ? .4 : 0 }, face: { mouth: t > tW ? 'o' : 'smile', brows: t > tW ? 'sad' : 'up' } }));
    };
  });

  // 10. And she said, look. So I looked up.
  S.shot('And she said, look', k => {
    k.palette(DAY);
    const G = gladys(k);
    const hy = G.headTop.y;
    const kai = k.person('kai', { x: 0, z: G.headZ - .4, face: 0, floor: hy });
    const tL = k.at('look.'), tU = k.at('looked up');
    k.shadow(0, hy, G.faceZ, 12);
    k.cam([{ t: 0, ...faceCam(G, 12, .8, -1.5) }, { t: 1, ...faceCam(G, 11, 1.2, -2.2) }]);
    return t => {
      G.set(k.T, { walk: 0 });
      const sl = ease.inOut(span(t, tL - .2, tL + .4));
      G.eyes.forEach((e, i) => { e.position.x = (i ? 1 : -1) * HS * .36 - sl * .7; e.position.y = HS * .45 + sl * .5; });
      kai.set(k.T, merge(SIT, { armL: { fwd: .5 }, armR: { fwd: .5 } }, { head: { pitch: t > tU ? -.3 : .3, yaw: t > tU ? .3 : 0 }, face: { mouth: t > tU ? 'o' : 'smile', eyes: t > tU ? 'wide' : 'open', brows: 'up' } }));
    };
  });

  // 11. And on the horizon, there was another turtle. With another town on his back.
  S.shot('And on the horizon', k => {
    k.palette(DAY);
    const G = gladys(k);
    const hy = G.headTop.y;
    const H = himTurtle(k, -26, 95, PI * .9);
    const kai = k.person('kai', { x: 0, z: G.headZ - .4, face: 0, floor: hy });
    const tT = k.at('another town');
    const hp = onT(H, 0, H.top, 0);
    k.shadow(0, hy, G.faceZ, 10);
    k.cam([{ t: 0, pos: [1.4, hy + 2.0, G.headZ - 5.4], look: [hp.x * .5, hy, hp.z * .5], fov: 50 }, { t: 1, pos: [1.2, hy + 1.8, G.headZ - 4.8], look: [hp.x, hp.y - 3, hp.z], fov: 30 }]);
    return t => {
      G.set(k.T, { walk: 0 });
      H.set(k.T, { walk: k.T * 1.2 });
      kai.set(k.T, merge(SIT, t > tT ? pose.point('R', .3) : { armL: { fwd: .4 }, armR: { fwd: .4 } }, { face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
    };
  });

  // 12. And sitting right between his eyes was a girl, eating a sandwich, waving at me.
  S.shot('And sitting right', k => {
    k.palette(DAY);
    const G = gladys(k);
    const hy = G.headTop.y;
    const H = himTurtle(k, -6, 52, PI);
    const mp = onT(H, 0, H.headTop.y, H.faceZ - 1.0);
    const mina = k.person('mina', { x: mp.x, z: mp.z, face: PI - .1, floor: mp.y });
    const sw = sandwich(); const hs = holdFx(k, mina, sw, { arm: 0, dy: -.04 });
    const kai = k.person('kai', { x: 0, z: G.headZ - .4, face: -.1, floor: hy });
    const tS = k.at('eating a sandwich'), tW = k.at('waving');
    const kz = G.headZ - .4, dx = 0 - mp.x, dz = kz - mp.z, dl = Math.hypot(dx, dz), ux = dx / dl, uz = dz / dl;
    const cpos = [ux * 3.0 + uz * .5, hy + 1.6, kz + uz * 3.0 - ux * .5];
    k.shadow(mp.x, mp.y, mp.z, 8);
    k.cam([{ t: 0, pos: cpos, look: [mp.x, mp.y + .3, mp.z], fov: 36 }, { t: 1, pos: cpos, look: [mp.x, mp.y + .35, mp.z], fov: 32 }]);
    return t => {
      G.set(k.T, { walk: 0 }); H.set(k.T, { walk: 0 });
      mina.set(k.T, merge(SIT, { armL: { fwd: t > tS && t < tW ? 1.9 : .9 } }, t > tW ? pose.wave(k.T, 'R', 8) : {}, { face: { mouth: t > tS && t < tW ? 'o' : 'grin', eyes: 'happy' } }));
      hs();
      kai.set(k.T, merge(SIT, t > tW ? pose.wave(k.T, 'R', 8) : {}, { face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 13. Gladys had been looking for him for a thousand years. She was just too nervous to say hi.
  S.shot('Gladys had been looking', k => {
    k.palette(GOLD);
    const G = gladys(k);
    const hy = G.headTop.y;
    const kai = k.person('kai', { x: 0, z: G.headZ - .4, face: 0, floor: hy });
    const tN = k.at('too nervous');
    const blush = [-1, 1].map(s2 => { const b = box(HS * .26, HS * .1, .05, '#ff6b9a', { x: s2 * HS * .37, y: G.cheekY, z: G.faceZ + .06, r: 0, cast: false, m: { emissive: '#ff6b9a', ei: .6 } }); b.userData.fx = true; k.add(b); return b; });
    const hearts = [0, 1, 2].map(i => label(k, '♥', '#ff6b9a', -1.4 + i * 1.4, hy + 1, G.faceZ + .8, .5));
    k.shadow(0, hy, G.faceZ, 12);
    k.cam([{ t: 0, ...faceCam(G, 15, .4) }, { t: 1, ...faceCam(G, 13, .8) }]);
    return t => {
      G.set(k.T, { walk: 0, eyes: t > tN ? 'happy' : 'open' });
      blush.forEach(b => { b.visible = t > tN; });
      hearts.forEach((h, i) => { const ph = (t * .5 + i / 3) % 1; h.position.y = hy + .4 + ph * 2.4; h.visible = t > tN; h.scale.setScalar(Math.max(.01, Math.sin(ph * PI))); });
      kai.set(k.T, merge(SIT, t > tN ? pose.shrug() : { armL: { fwd: .4 }, armR: { fwd: .4 } }, { face: { mouth: 'smile', brows: 'up' } }));
    };
  });

  // 14. So I said it for her. Now our towns walk side by side.
  S.shot('So I said it', k => {
    k.palette(GOLD);
    const G = gladys(k, { bd: { r0: 42 } });
    const hy = G.headTop.y;
    const kai = k.person('kai', { x: 0, z: G.headZ - .4, face: 0, floor: hy });
    const tN = k.at('Now our towns');
    const hi = label(k, 'HI!', '#ffd23f', 0, hy + 2.6, G.faceZ + 2.0, .9);
    const H = himTurtle(k, -6, 52, PI);
    k.shadow(0, hy, G.faceZ, 12);
    k.cam([{ t: 0, pos: [3.2, hy + 1.4, G.faceZ + 3.2], look: [0, hy + .8, G.headZ - .4], fov: 50 }, { t: (tN - .02) / k.dur, pos: [3.0, hy + 1.4, G.faceZ + 3.4], look: [0, hy + .8, G.headZ - .4], fov: 50 }, { t: tN / k.dur, pos: [-4.0, hy + 1.5, G.headZ + 1.2], look: [12, hy - 2, G.headZ - 6], fov: 54 }, { t: 1, pos: [-4.6, hy + 1.8, G.headZ + 1.6], look: [12, hy - 2, G.headZ - 6], fov: 56 }]);
    return t => {
      const side = t > tN;
      if (side) { H.g.position.set(20, 0, 0); H.g.rotation.y = 0; } else { H.g.position.set(-6, 0, 52); H.g.rotation.y = PI; }
      G.set(k.T, { walk: side ? k.T * 1.2 : 0 }); H.set(k.T, { walk: side ? k.T * 1.2 : 0 });
      kai.set(k.T, merge(SIT, side ? pose.cheer(k.T) : { armL: { fwd: 1.3, out: .45 }, armR: { fwd: 1.3, out: .45 } }, { face: { mouth: side ? 'grin' : 'scream', eyes: side ? 'happy' : 'open' } }));
      pop(hi, t, .3); hi.visible = t > .3 && !side;
    };
  });

  // 15. We built a bridge. And next spring, there's going to be a very, very small town.
  S.shot('We built a bridge', k => {
    k.palette(GOLD);
    const G = gladys(k, { n: 5, bd: { r0: 42 } });
    const H = himTurtle(k, 20, 0, 0);
    const x0 = 5.0, x1 = 15.0, top = G.top;
    const br = group(k.world, 0, top, 0);
    block(x1 - x0, .14, 1.6, '#b9784a', { parent: br, x: (x0 + x1) / 2, r: .02 });
    for (let i = 0; i < 10; i++) block(.1, .9, .1, '#8a5a3b', { parent: br, x: x0 + .4 + i * (x1 - x0 - .8) / 9, y: .14, z: -.75, r: 0 });
    block(x1 - x0 - .4, .08, .08, '#8a5a3b', { parent: br, x: (x0 + x1) / 2, y: 1.04, z: -.75, r: 0 });
    br.traverse(m => { if (m.isMesh) collider(m, 'bridge', false); });
    const kai = k.person('kai', { x: 9.5, z: .2, face: .3, floor: top + .14 });
    const mina = k.person('mina', { x: 10.5, z: .2, face: -.3, floor: top + .14 });
    // the very, very small town: a baby turtle with one tiny house, walking along the ground below
    const baby = turtle({ name: 'baby', size: .06, shell: '#7cbf5a', skin: '#b5e08a' }); baby.root.rotation.y = PI / 2; k.add(baby.root);
    const tiny = lowHouse(990); tiny.scale.setScalar(.1); k.add(tiny, { col: 'tiny' });
    const tS = k.at('small town');
    k.shadow(10, top, 0, 10);
    k.cam([{ t: 0, pos: [10, top + 1.8, 5.6], look: [10, top + 1.0, 0], fov: 52 }, { t: (tS - .6) / k.dur, pos: [10, top + 2.2, 6.4], look: [10, top + .4, 0], fov: 54 }, { t: 1, pos: [11, 2.2, 21.5], look: [10.5, 5.6, 4], fov: 58 }]);
    return t => {
      G.set(k.T, { walk: 0 }); H.set(k.T, { walk: 0 });
      baby.set(k.T, { walk: k.T * 4, ground: false }); const bx = 8.4 + t * .55; baby.root.position.set(bx, .12, 13);
      tiny.position.set(bx, baby.top + .12, 13);
      kai.set(k.T, merge(t > tS ? pose.point('R', -.9) : pose.wave(k.T, 'R', 6), { face: { mouth: 'grin', eyes: 'happy' } }));
      mina.set(k.T, { head: { pitch: t > tS ? .5 : 0 }, face: { mouth: t > tS ? 'o' : 'grin', eyes: t > tS ? 'wide' : 'happy' } });
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'adventure' }, { at: 'Then one morning', mood: 'tense' }, { at: 'So I packed', mood: 'adventure' }, { at: 'And on the horizon', mood: 'magic' }, { at: 'Gladys had been looking', mood: 'sweet' }]);
  S.sfx('whoosh', 'Monday', { gain: .5 }); S.sfx('waves', 'ocean', { gain: .6 });
  S.sfx('rumble', 'giant turtle', { gain: .6 });
  S.sfx('chime', 'Her name', { gain: .5 });
  S.sfx('whisper', 'talk to her', { gain: .6 });
  S.sfx('aww', 'being weird', { gain: .4 });
  S.sfx('ding', 'pretty good', { gain: .6 });
  S.sfx('rumble', 'stopped moving'); S.sfx('thunder', 'stopped moving', { at: .2, gain: .4 });
  S.sfx('gasp', 'People panicked'); S.sfx('honk', 'yelled', { gain: .5 });
  S.sfx('step', 'walked for'); S.sfx('step', 'three days'); S.sfx('step', 'her head');
  S.sfx('whisper', 'look.', { gain: .5 });
  S.sfx('chime2', 'another turtle');
  S.sfx('pop', 'waving at me', { gain: .5 });
  S.sfx('aww', 'too nervous', { gain: .5 });
  S.sfx('tada', 'bridge', { gain: .5 });
  S.sfx('ding', 'small town', { gain: .6 });
}
