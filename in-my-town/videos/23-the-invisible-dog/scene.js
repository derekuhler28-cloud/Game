// 23 The Invisible Dog — every pet has a superpower; Ben's dog Patch is invisible (only his red collar shows).
// Nobody believes in him, until a thief trips over "nothing" and lands in the mud. Patch gets a floating medal.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, house, tree, fence, building, sign, bench,
    burst, townsperson, street, crowd, quadruped, label, pop, inHand, outdoor, fxAll, room, ceiling, desk, chair, glow, rng, walkPath } = L;

  const DAY = { top: '#3a95ff', mid: '#c6e6ff', bot: '#f2fbff', sun: { color: '#fff2da', i: 2.6, dir: [.45, 1, .6] }, hemi: { sky: '#ffffff', ground: '#a8c88a', i: .95 }, fog: ['#d8ecff', 40, 180], exposure: 1.0 };
  const HOME = { top: '#ffe8cc', mid: '#fff2e0', bot: '#fff8f0', sun: { color: '#fff0dc', i: 1.8, dir: [.3, 1, .9] }, hemi: { sky: '#fff8f0', ground: '#c09070', i: 1.2 }, fog: ['#fff2e0', 30, 120], exposure: 1.0 };
  const SCHOOL = { top: '#e0f4ff', mid: '#eef8ff', bot: '#ffffff', sun: { color: '#fff6ea', i: 1.8, dir: [.3, 1, .9] }, hemi: { sky: '#ffffff', ground: '#a0b0c0', i: 1.2 }, fog: ['#eef8ff', 30, 120], exposure: 1.0 };
  S.palette = DAY;
  const RED = '#e03131';

  S.cast('ben', { age: 'kid', skin: '#f1c7a3', hair: { style: 'messy', color: '#e0b25a' }, top: { type: 'stripes', color: '#3f7be0', stripe: '#ffffff' }, pants: '#5d4037', shoes: '#ffffff', speaker: 'ben' });
  const THIEF = { name: 'thief', age: 'adult', skin: '#e0ac85', hair: { style: 'short', color: '#2b1d14' }, top: { type: 'stripes', color: '#2b2b2b', stripe: '#f4f4f4' }, pants: '#2b2b2b', shoes: '#1a1a1a', hat: 'cap', hatColor: '#1a1a1a' };
  const COP = { name: 'cop', age: 'adult', girl: true, skin: '#a8714c', hair: { style: 'bun', color: '#1b1b22' }, top: { type: 'tshirt', color: '#1d2d5c', badge: '#ffd23f' }, pants: '#1d2d5c', shoes: '#1a1a1a', hat: 'police' };
  const MAYOR = { name: 'mayor', age: 'big', skin: '#c98d63', hair: { style: 'short', color: '#2b1d14' }, top: { type: 'suit', color: '#2f3f6a', shirt: '#ffffff', tie: '#d63a3a' }, pants: '#2f3f6a', shoes: '#1a1a1a', hat: 'tophat' };
  const TEACH = { name: 'teacher', age: 'adult', girl: true, skin: '#f1c7a3', hair: { style: 'bob', color: '#8a5a2b' }, top: { type: 'sweater', color: '#2bb673' }, pants: '#34495e', shoes: '#5a3a22' };

  // Patch: a dog nobody can see. Only the red collar (and later a medal) shows.
  const patch = (k, x, z, face = 0, o = {}) => {
    const d = quadruped('dog', { name: o.name || 'patch' });
    d.root.traverse(m => { if (m.isMesh) m.visible = false; });
    const hp = d.joints.head.p, hs = d.P.head;
    const col = group(hp, 0, hs * .22, -.01);
    const cm = { m: { rough: .4 } }, cw = hs * .82, ch = hs * .62;
    for (const sy of [-1, 1]) box(cw, .055, .07, RED, { parent: col, y: sy * ch / 2, r: .015, ...cm });
    for (const sx of [-1, 1]) box(.055, ch, .07, RED, { parent: col, x: sx * cw / 2, r: .015, ...cm });
    box(.08, .08, .025, '#ffd23f', { parent: col, y: -ch / 2 - .07, z: .03, r: .02, m: { metal: .6, rough: .3 } });
    fxAll(col);
    const medal = group(col, 0, -ch / 2 - .03, .05); box(.06, .14, .015, '#2f6fe0', { parent: medal, y: -.06, r: 0 }); box(.16, .16, .025, '#ffd23f', { parent: medal, y: -.2, r: .04, m: { metal: .7, rough: .25, emissive: '#ffb000', ei: .3 } });
    fxAll(medal); medal.visible = !!o.medal;
    d.place(x, z, face); k.add(d.root);
    d.collar = col; d.medal = medal;
    return d;
  };
  const trophy = () => { const g = group(); block(.16, .05, .16, '#c8a000', { parent: g, m: { metal: .6, rough: .3 } }); block(.06, .14, .06, '#ffd23f', { parent: g, y: .05, m: { metal: .6, rough: .3 } }); block(.26, .26, .26, '#ffd23f', { parent: g, y: .19, m: { metal: .7, rough: .25, emissive: '#ffb000', ei: .3 } }); for (const s of [-1, 1]) box(.06, .14, .04, '#ffd23f', { parent: g, x: s * .17, y: .32, r: .02, m: { metal: .7, rough: .25 } }); return g; };
  const mud = (k, x, z) => { const g = group(k.world, x, 0, z); block(2.2, .12, 1.6, '#6b4423', { parent: g, r: .05 }); block(1.4, .1, 1.0, '#7a5030', { parent: g, x: .2, y: .1, r: .05 }); for (let i = 0; i < 5; i++) box(.2, .06, .16, '#5a3a1a', { parent: g, x: -.8 + i * .4, y: .14, z: (i % 2 - .5) * .7, r: .04 }); k.add(g, { col: 'mud' }); return g; };
  const benchP = (k, x, z, face = 0) => { const g = group(k.world, x, 0, z); g.rotation.y = face; block(1.8, .08, .5, '#c98d5a', { parent: g, y: .44 }); block(1.8, .5, .07, '#c98d5a', { parent: g, y: .55, z: -.24 }); for (const s of [-1, 1]) block(.08, .44, .44, '#555', { parent: g, x: s * .8 }); k.add(g, { col: 'bench' }); return g; };
  const park = (k, P = DAY, o = {}) => { outdoor(k, P, { grass: '#7fd35e' }); for (let i = 0; i < 4; i++) { const tr = tree({ h: 3.2 + (i % 2) * .6, seed: 30 + i }); tr.position.set(-5.5 + i * 3.8, 0, -6 - (i % 2) * 1.2); k.add(tr, { col: 'tree' + i }); } };

  // ================= SHOTS =================

  // 0. In my town, every pet has a superpower.
  S.shot('In my town', k => {
    park(k);
    street(k, { n: 3, z: -11, spacing: 8, seed: 231 });
    const cat = quadruped('cat', { name: 'flycat', color: '#8a8a96' }); cat.place(1.4, -1.6, -.7); k.add(cat.root);
    const cape = box(.34, .02, .5, '#e03131', { r: 0 }); fxAll(cape); k.add(cape);
    const owner = k.person(townsperson(2301, { age: 'adult', girl: true }), { x: 2.3, z: -2.4, face: -.4 });
    const pup = quadruped('dog', { name: 'glowpup', color: '#ffd23f', color2: '#fff4c0' }); pup.place(-1.9, -2.0, .5); k.add(pup.root);
    const gl = glow('#fff2a0', 1.6, .55); gl.position.set(-1.9, .5, -2.0); k.add(gl);
    const ben = k.person('ben', { x: -.2, z: .7, face: .1 });
    const lb = label(k, 'SUPER PETS', '#1c7ed6', 0, 2.5, -1.2, .3);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [0, 1.5, 5.0], look: [0, 1.1, -1], fov: 58 }, { t: 1, pos: [0, 1.45, 4.5], look: [0, 1.1, -1], fov: 58 }]);
    return t => {
      pop(lb, t, k.at('superpower'));
      const y = 1.4 + Math.sin(k.T * 2) * .15; cat.set(k.T, { ground: false, y, wag: 3 }); cat.root.position.x = 1.4 - t * .25;
      cape.position.set(cat.root.position.x - .15, y + .67, -1.6 + .35); cape.rotation.set(.3 + Math.sin(k.T * 9) * .1, -.7, 0);
      pup.set(k.T, { wag: 9 }); gl.material.opacity = .4 + Math.sin(k.T * 5) * .15;
      owner.set(k.T, { armL: { out: 2.3 }, face: { mouth: 'grin', eyes: 'happy' }, head: { pitch: -.3 } });
      ben.set(k.T, { head: { yaw: Math.sin(k.T * .9) * .5 }, face: { mouth: 'smile', eyes: 'happy' } });
    };
  });

  // 1. My dog, Patch, is invisible.
  S.shot('My dog', k => {
    k.palette(HOME);
    room(k, { w: 8, d: 6, wall: '#ffe0b2', floor: '#c98d5a', window: [-2, 2.2] });
    ceiling(k, 10, 8);
    const sofa = group(k.world, 1.6, 0, -2.3); block(2.2, .45, .9, '#5f7fe0', { parent: sofa }); block(2.2, .6, .25, '#4a68c8', { parent: sofa, y: .45, z: -.33 }); k.add(sofa, { col: 'sofa' });
    const ben = k.person('ben', { x: -.55, z: .1, face: .25 });
    const pt = patch(k, .55, .2, -.5);
    const tI = k.at('invisible');
    const lb = label(k, 'PATCH', RED, .55, 1.55, .1, .2), l2 = label(k, '?', RED, .55, 1.25, .1, .3);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [0, 1.3, 3.4], look: [0, .9, 0], fov: 54 }, { t: 1, pos: [0, 1.25, 3.0], look: [0, .85, 0], fov: 54 }]);
    return t => {
      pop(lb, t, k.at('Patch'), tI); pop(l2, t, tI + .2);
      pt.set(k.T, { wag: 8, pitch: Math.sin(k.T * 2) * .1 });
      ben.set(k.T, merge(t > tI ? pose.shrug() : pose.point('L', -.4), { head: { yaw: .4, pitch: .2 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 2. All you can see is his red collar, floating around the house.
  S.shot('is his red', k => {
    k.palette(HOME);
    room(k, { w: 8, d: 6, wall: '#ffe0b2', floor: '#c98d5a', window: [-2, 2.2] });
    ceiling(k, 10, 8);
    const sofa = group(k.world, 1.6, 0, -2.3); block(2.2, .45, .9, '#5f7fe0', { parent: sofa }); block(2.2, .6, .25, '#4a68c8', { parent: sofa, y: .45, z: -.33 }); k.add(sofa, { col: 'sofa' });
    const lampT = block(.5, .6, .5, '#d9a35a', { x: -2.6, z: -2.2 }); k.add(lampT, { col: 'side' });
    const ben = k.person('ben', { x: -.9, z: .6, face: .4 });
    const pt = patch(k, 0, 0, 0);
    const lb = label(k, 'RED COLLAR', RED, 0, 1.75, -.4, .2);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [-.4, 1.4, 4.0], look: [-.2, .8, -.4], fov: 58 }, { t: 1, pos: [-.2, 1.4, 3.8], look: [-.1, .8, -.6], fov: 58 }]);
    return t => {
      pop(lb, t, .1, k.at('floating'));
      const a = t * .9; pt.root.position.set(Math.sin(a) * 1.3, 0, -.9 + Math.cos(a) * .7); pt.root.rotation.y = a + PI / 2;
      pt.set(k.T, { walk: k.T * 9, amp: .4, wag: 9 });
      ben.root.rotation.y = Math.atan2(pt.x - ben.x, pt.z - ben.z) * .6 + .2;
      ben.set(k.T, { head: { pitch: .25 }, face: { mouth: 'grin', eyes: 'happy' } });
    };
  });

  // 3. It sounds cool. It is not.
  S.shot('It sounds', k => {
    park(k);
    street(k, { n: 3, z: -11, spacing: 8, seed: 233 });
    const ben = k.person('ben', { x: -.2, z: 0, face: .1 });
    const pt = patch(k, .75, .2, -.3);
    const tN = k.at('It is not');
    const l1 = label(k, 'COOL?', '#1c7ed6', 0, 1.95, -.3, .22), l2 = label(k, 'NOT COOL', RED, 0, 1.95, -.3, .22);
    k.shadow(0, 0, 0, 9);
    k.cam([{ t: 0, pos: [0, 1.25, 3.4], look: [0, .9, 0], fov: 52 }, { t: 1, pos: [0, 1.2, 2.9], look: [0, .9, 0], fov: 52 }]);
    return t => {
      pop(l1, t, .2, tN); pop(l2, t, tN + .1);
      pt.set(k.T, { wag: 6 });
      ben.set(k.T, t > tN ? merge(pose.shrug(), { face: { mouth: 'flat', eyes: 'squint', brows: 'down' } }) : merge(pose.armsOut(1.0), { face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 4. Nobody believes I have a dog. My teacher thinks...
  S.shot('Nobody believes', k => {
    k.palette(SCHOOL);
    room(k, { w: 10, d: 8, wall: '#dff0ff', floor: '#d8b98e' });
    ceiling(k, 12, 10);
    const board = block(4, 1.6, .08, '#2f5a3a', { x: 0, y: 1.0, z: -3.9 }); k.add(board, { col: 'board' });
    const wl = label(k, 'SHOW AND TELL', '#ffffff', 0, 2.05, -3.84, .2);
    const tc = k.person(TEACH, { x: -1.3, z: -2.5, face: .3 });
    const kids = [[1.6, -.6], [2.6, -1.6], [-2.6, -.2]].map(([x, z], i) => k.person(townsperson(2340 + i, { age: 'kid' }), { x, z, face: PI + (x > 0 ? .5 : -.5) }));
    const ben = k.person('ben', { x: .1, z: -1.6, face: .1 });
    const pt = patch(k, 1.0, -1.6, -.4);
    const tT = k.at('My teacher');
    k.shadow(0, 0, -2, 10);
    k.cam([{ t: 0, pos: [.2, 1.5, 2.6], look: [0, 1.2, -2], fov: 58 }, { t: 1, pos: [0, 1.5, 2.2], look: [-.2, 1.2, -2], fov: 58 }]);
    return t => {
      pt.set(k.T, { wag: 7 });
      kids.forEach((p, i) => p.set(k.T, merge({ head: { yaw: Math.sin(k.T * 2 + i) * .2 }, face: { mouth: 'flat', eyes: 'squint' } }, i === 0 ? { armR: { fwd: 1.3 } } : {})));
      tc.set(k.T, merge(t > tT ? { head: { yaw: Math.sin(k.T * 7) * .35 } } : {}, { armL: { fwd: .9, out: .1 }, armR: { fwd: .9, out: .1 }, face: { mouth: 'flat', eyes: 'open', brows: 'down' } }));
      ben.set(k.T, merge(pose.point('L', -.3), { head: { yaw: .3 }, face: { mouth: 'o', eyes: 'open', brows: 'up' } }));
    };
  });

  // 5. ...made him up. People sit on him at the park.
  S.shot('made him up', k => {
    park(k);
    street(k, { n: 3, z: -11, spacing: 8, seed: 235 });
    benchP(k, -1.6, -1.6, .2);
    const pt = patch(k, .6, -.9, -PI / 2);
    const man = k.person(townsperson(2350, { age: 'big' }), { x: .62, z: -.85, face: .2 });
    const ben = k.person('ben', { x: -.75, z: .55, face: .4 });
    const tS = k.at('People sit');
    const lb = label(k, 'HEY!', RED, -.6, 2.0, .3, .26);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [0, 1.4, 4.2], look: [0, .9, -.5], fov: 56 }, { t: 1, pos: [0, 1.3, 3.6], look: [0, .85, -.5], fov: 56 }]);
    let seatY = null;
    return t => {
      pop(lb, t, tS + .6);
      pt.set(k.T, { wag: t > tS + .6 ? 0 : 5, pitch: t > tS + .6 ? .3 : 0 });
      if (seatY == null) { pt.root.updateMatrixWorld(true); seatY = 0; pt.root.traverse(m => { if (m.isMesh && m.parent && !m.userData.fx) { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); seatY = Math.max(seatY, b.max.y); } }); }
      const u = span(t, tS - .2, tS + .6);
      man.root.position.z = lerp(-.1, -.85, u);
      man.set(k.T, u >= 1 ? merge(pose.sit(), { floor: .87, face: { mouth: 'smile', eyes: 'happy' } }) : merge(pose.walk(k.T * 6, .3), { face: { mouth: 'smile' } }));
      ben.set(k.T, merge(t > tS + .6 ? pose.point('L', .2) : {}, { head: { yaw: -.35 }, face: t > tS + .6 ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile' } }));
    };
  });

  // 6. And bath time is very, very hard.
  S.shot('And bath', k => {
    k.palette(HOME);
    room(k, { w: 7, d: 5, wall: '#cdeffd', floor: '#ffffff', tile: .8 });
    ceiling(k, 9, 7);
    const tub = group(k.world, .5, 0, -1.2);
    block(2.2, .55, .12, '#ffffff', { parent: tub, z: .5 }); block(2.2, .55, .12, '#ffffff', { parent: tub, z: -.5 }); for (const s of [-1, 1]) block(.12, .55, 1.12, '#ffffff', { parent: tub, x: s * 1.04 }); block(2.2, .1, 1.12, '#ffffff', { parent: tub });
    k.add(tub, { col: 'tub' });
    const water = box(1.96, .04, .88, '#9fdcff', { x: .5, y: .38, z: -1.2, r: 0, m: { rough: .1, opacity: .7 } }); fxAll(water); k.add(water);
    const foam = quadruped('dog', { name: 'foamdog' }); foam.root.traverse(m => { if (m.isMesh) { m.material = L.mat('#ffffff', { rough: .3, opacity: .82 }); m.userData.fx = true; } }); delete foam.root.userData.col;
    foam.place(.5, -1.2, PI / 2); k.add(foam.root);
    const R = rng(236); const bubbles = []; for (let i = 0; i < 26; i++) { const b = box(R.range(.08, .16), R.range(.08, .16), R.range(.08, .16), '#ffffff', { r: .03, cast: false, m: { rough: .2, opacity: .9 } }); fxAll(b); k.add(b); bubbles.push({ b, x: R.range(-.4, .4), y: R.range(.4, 1.0), z: R.range(-.2, .2), s: R.range(0, 6) }); }
    const ben = k.person('ben', { x: -.95, z: -.1, face: .9 });
    const brush = group(); block(.08, .22, .06, '#ff8fb8', { parent: brush, y: -.22 }); inHand(ben, 'R', brush);
    const lb = label(k, 'SPLASH!', '#1c7ed6', .05, 1.9, -1.2, .2);
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [-.5, 1.5, 3.2], look: [-.4, .8, -1], fov: 58 }, { t: 1, pos: [-.45, 1.45, 2.9], look: [-.4, .8, -1], fov: 58 }]);
    return t => {
      pop(lb, t, k.at('very, very') + .2);
      foam.set(k.T, { ground: false, y: .12, wag: 12, yaw: Math.sin(k.T * 5) * .3 });
      foam.root.position.x = .5 + Math.sin(k.T * 4) * .08;
      bubbles.forEach(o => { o.b.position.set(.5 + o.x + Math.sin(k.T * 2 + o.s) * .06, o.y + Math.sin(k.T * 3 + o.s) * .05 + (k.T * .2 + o.s) % 1 * .3, -1.2 + o.z); });
      ben.set(k.T, { armR: { fwd: 1.25 + Math.sin(k.T * 10) * .15, out: .15 }, torso: { lean: .1 }, face: { mouth: 'grin', eyes: 'squint', brows: 'up' } });
    };
  });

  // 7. Then on Saturday, a sneaky thief grabbed the golden trophy from the town museum.
  S.shot('Then on Saturday', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    const mus = building({ w: 9, h: 5.5, d: 6, color: '#f4efe4', sign: 'MUSEUM', signFg: '#5f3dc4' }); mus.position.set(0, 0, -6); k.add(mus, { col: 'museum' });
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) k.add(block(.45, 4.6, .45, '#ffffff', { x: s * (1.6 + i * 1.6), z: -2.75 }), { col: 'pillar' });
    const steps = block(5, .2, 1.0, '#e8e0d0', { z: -2.4 }); fxAll(steps); k.add(steps);
    const th = k.person(THIEF, { x: .2, z: -2.3, face: 0 });
    const tr = trophy(); inHand(th, 'R', tr); tr.rotation.x = PI;
    const ben = k.person('ben', { x: -1.0, z: 1.7, face: .5 });
    const pt = patch(k, -.1, 1.5, .6);
    const tG = k.at('grabbed'), tM = k.at('museum');
    const lb = label(k, 'THIEF!', RED, .2, 2.5, -1.8, .26);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [-.6, 1.5, 6.0], look: [-.3, 1.7, -2], fov: 60 }, { t: 1, pos: [-.4, 1.4, 5.5], look: [-.3, 1.6, -2], fov: 60 }]);
    return t => {
      pop(lb, t, tG);
      const run = span(t, tM, k.dur + .5, x => clamp(x));
      th.root.position.z = -2.3 + run * 2.1; th.root.position.x = .2 + run * 1.6; th.root.rotation.y = run > 0 ? .6 : 0;
      th.set(k.T, merge(run > 0 ? pose.run(k.T * 11) : { torso: { lean: .1 } }, { armR: { fwd: 1.0, out: .1 }, floor: th.root.position.z < -1.75 ? .2 : 0, face: { mouth: 'grin', eyes: 'squint', brows: 'down' } }));
      pt.set(k.T, { wag: 4, yaw: -.4 });
      ben.set(k.T, merge(t > tG ? pose.point('R', .3) : {}, { head: { yaw: -.3, pitch: -.1 }, face: { mouth: t > tG ? 'o' : 'smile', eyes: t > tG ? 'wide' : 'open' } }));
    };
  });

  // 8. He ran out the door and down the street. Then he tripped. Over nothing.
  S.shot('He ran out', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    street(k, { n: 4, z: -7.5, spacing: 7, seed: 238 });
    const rd = box(40, .02, 3.4, '#9a9aa6', { y: .01, z: 0, r: 0, cast: false }); fxAll(rd); k.add(rd);
    const th = k.person(THIEF, { x: -6, z: 0, face: PI / 2 });
    const tr = trophy(); inHand(th, 'R', tr); tr.rotation.x = PI;
    const pt = patch(k, .2, .15, -PI / 2 + .2);
    const ben = k.person('ben', { x: .4, z: 1.7, face: -.6 });
    const tT = k.at('tripped'), tN = k.at('Over nothing');
    const lb = label(k, 'NOTHING?', '#1c7ed6', .4, 1.9, .6, .24);
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [-.7, 1.5, 6.2], look: [-.5, .9, 0], fov: 58 }, { t: 1, pos: [0, 1.35, 5.4], look: [-.1, .75, .3], fov: 58 }]);
    return t => {
      pop(lb, t, tN);
      const xr = Math.min(lerp(-6, -.55, clamp(t / (tT - .1))), -.55);
      th.root.position.x = xr;
      const f = span(t, tT - .1, tT + .5, ease.bounce);
      th.root.rotation.order = 'YXZ'; th.root.rotation.x = PI / 2 * f;
      th.set(k.T, f > 0 ? { armL: { fwd: 2.8, out: .2 }, armR: { fwd: 2.8, out: .2 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } } : merge(pose.run(k.T * 11), { armR: { fwd: 1.0 }, face: { mouth: 'grin', eyes: 'squint' } }));
      tr.visible = f < .3;
      pt.set(k.T, { wag: f > .5 ? 10 : 3 });
      ben.set(k.T, merge(t > tN ? pose.cheer(k.T) : {}, { head: { yaw: -.3 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 9. And he landed in a big pile of mud.
  S.shot('And he landed', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    street(k, { n: 4, z: -7.5, spacing: 7, seed: 238 });
    mud(k, .3, -.5);
    const th = k.person(THIEF, { x: -.9, z: -.5, face: PI / 2 });
    th.root.rotation.order = 'YXZ';
    const tr = trophy(); tr.scale.setScalar(.9); tr.position.set(1.8, 0, .6); tr.rotation.z = PI / 2 - .2; k.add(tr, { col: 'trophy' });
    tr.position.y = .17;
    const pt = patch(k, -.2, 1.3, .4);
    const ben = k.person('ben', { x: -1.2, z: 1.6, face: .5 });
    const tM = k.at('mud');
    const lb = label(k, 'SPLAT!', '#6b4423', .3, 1.4, -.3, .3);
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [-.9, 1.6, 5.0], look: [-.5, .6, 0], fov: 60 }, { t: 1, pos: [-.8, 1.5, 4.5], look: [-.5, .6, 0], fov: 60 }]);
    return t => {
      pop(lb, t, tM);
      th.root.rotation.x = PI / 2;
      th.set(k.T, { armL: { fwd: 2.8, out: .3 }, armR: { fwd: 2.8, out: .3 }, legL: { fwd: Math.sin(k.T * 6) * .2 }, legR: { fwd: -Math.sin(k.T * 6) * .2 }, floor: .22, face: { mouth: 'frown', eyes: 'closed' } });
      pt.set(k.T, { wag: 12 });
      ben.set(k.T, merge(pose.cheer(k.T), { head: { yaw: .3 } }));
    };
  });

  // 10. The police said, what was that? I said, that was my dog.
  S.shot('The police', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    street(k, { n: 4, z: -7.5, spacing: 7, seed: 238 });
    mud(k, 2.3, -1.6);
    const cop = k.person(COP, { x: .75, z: -.3, face: -.5 });
    const ben = k.person('ben', { x: -.6, z: .4, face: .4 });
    const pt = patch(k, -.1, 1.1, .2);
    const tB = k.at('I said');
    const l1 = label(k, '???', '#1c7ed6', .75, 2.25, -.4, .26), l2 = label(k, 'MY DOG!', RED, -.6, 1.95, .2, .24);
    k.shadow(0, 0, -.5, 10);
    k.cam([{ t: 0, pos: [-.1, 1.4, 3.8], look: [0, 1.05, 0], fov: 54 }, { t: 1, pos: [-.1, 1.35, 3.3], look: [0, 1.0, 0], fov: 54 }]);
    return t => {
      pop(l1, t, k.at('what was'), tB); pop(l2, t, k.at('my dog'));
      cop.set(k.T, merge(pose.shrug(), { head: { yaw: Math.sin(k.T * 2) * .3 }, face: { mouth: 'o', eyes: 'open', brows: 'up' } }));
      pt.set(k.T, { wag: 10, pitch: -.2 });
      ben.set(k.T, merge(t > tB ? pose.point('L', -.5) : {}, { head: { yaw: t > tB ? .2 : -.3 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 11. The mayor gave Patch a shiny medal.
  S.shot('The mayor gave', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    const th = building({ w: 10, h: 6, d: 6, color: '#ffe8d6', sign: 'TOWN HALL', signFg: '#1c7ed6' }); th.position.set(0, 0, -7); k.add(th, { col: 'hall' });
    const my = k.person(MAYOR, { x: .95, z: -.4, face: -.6 });
    const pt = patch(k, 0, .3, .2);
    const ben = k.person('ben', { x: -.75, z: .6, face: .3 });
    const tM = k.at('medal');
    const lb = label(k, 'GOOD BOY', '#f08c00', 0, 1.6, .2, .22);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [-.1, 1.3, 4.1], look: [-.1, .95, 0], fov: 56 }, { t: 1, pos: [-.1, 1.2, 3.6], look: [-.1, .9, 0], fov: 56 }]);
    return t => {
      pop(lb, t, tM + .3);
      pt.medal.visible = t > tM; pt.medal.scale.setScalar(Math.max(.01, ease.back(clamp((t - tM) / .3))));
      pt.set(k.T, { wag: 10, pitch: -.2 });
      my.set(k.T, merge(t < tM ? { armR: { fwd: 1.2 }, torso: { lean: .2 } } : pose.armsOut(1.0), { face: { mouth: 'grin', eyes: 'happy' } }));
      ben.set(k.T, merge(t > tM ? pose.cheer(k.T) : {}, { head: { yaw: .3, pitch: .2 } }));
    };
  });

  // 12. Everybody watched it floating in the air, and cheered.
  S.shot('Everybody watched', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    const th = building({ w: 10, h: 6, d: 6, color: '#ffe8d6', sign: 'TOWN HALL', signFg: '#1c7ed6' }); th.position.set(0, 0, -7); k.add(th, { col: 'hall' });
    const pt = patch(k, 0, .4, .1, { medal: true });
    const ben = k.person('ben', { x: -.6, z: .8, face: .2 });
    const ppl = crowd(k, 8, { x: [-3.5, 3.5], z: [-3.4, -1.2], gap: 1.45, seed: 2360, look: [0, .5] });
    const bs = burst({ n: 60, colors: ['#ffd23f', '#e03131', '#1c7ed6', '#ffffff'], speed: 3.2, size: .08 }); bs.position.set(0, 2.6, -.5); k.add(bs);
    const tC = k.at('cheered');
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [.3, 1.2, 4.2], look: [0, 1.2, -1], fov: 58 }, { t: 1, pos: [-.2, 1.1, 3.7], look: [0, 1.2, -1], fov: 58 }]);
    return t => {
      bs.update(t - tC);
      pt.set(k.T, { ground: false, y: Math.sin(k.T * 3) * .05, wag: 10 }); pt.root.position.y = .03 + Math.abs(Math.sin(k.T * 3)) * .25;
      ppl.forEach((p, i) => p.set(k.T, t > tC ? { armL: { fwd: 2.7 + Math.sin(k.T * 8 + i) * .2, out: .05 }, armR: { fwd: 2.7 - Math.sin(k.T * 8 + i) * .2, out: .05 }, face: { mouth: 'grin', eyes: 'happy' } } : { head: { pitch: .25 }, face: { mouth: 'o', eyes: 'wide' } }));
      ben.set(k.T, merge(pose.cheer(k.T), { head: { yaw: .4 } }));
    };
  });

  // 13. Now everybody believes in Patch.
  S.shot('Now everybody', k => {
    park(k);
    street(k, { n: 3, z: -11, spacing: 8, seed: 239 });
    const kids = [[1.4, -.5, -.6], [2.3, -1.4, -.8], [-1.9, -1.0, .7]].map(([x, z, f], i) => k.person(townsperson(2370 + i, { age: 'kid' }), { x, z, face: f }));
    const pt = patch(k, .2, .2, .3, { medal: true });
    const ben = k.person('ben', { x: -.75, z: .5, face: .3 });
    const lb = label(k, 'HI PATCH!', '#f08c00', .2, 1.95, -.4, .24);
    k.shadow(0, 0, -.5, 10);
    k.cam([{ t: 0, pos: [0, 1.3, 3.8], look: [0, .9, -.2], fov: 56 }, { t: 1, pos: [0, 1.25, 3.3], look: [0, .9, -.2], fov: 56 }]);
    return t => {
      pop(lb, t, .4);
      pt.set(k.T, { wag: 10 });
      kids.forEach((p, i) => p.set(k.T, merge(pose.wave(k.T + i, i === 2 ? 'L' : 'R', 8), { head: { pitch: .25 }, face: { mouth: 'grin', eyes: 'happy' } })));
      ben.set(k.T, { head: { yaw: .4, pitch: .2 }, face: { mouth: 'grin', eyes: 'happy' } });
    };
  });

  // 14. They still sit on him, though.
  S.shot('They still', k => {
    park(k);
    street(k, { n: 3, z: -11, spacing: 8, seed: 239 });
    const pt = patch(k, .55, -.6, -PI / 2, { medal: true });
    const man = k.person(townsperson(2380, { age: 'adult', girl: true }), { x: .58, z: -.55, face: .2 });
    const ben = k.person('ben', { x: -.55, z: .6, face: .35 });
    const tS = k.at('sit on');
    const lb = label(k, 'NOT AGAIN!', RED, -.2, 2.05, .2, .2);
    k.shadow(0, 0, -.5, 10);
    k.cam([{ t: 0, pos: [0, 1.35, 3.9], look: [0, .9, -.4], fov: 56 }, { t: 1, pos: [0, 1.3, 3.5], look: [0, .9, -.4], fov: 56 }]);
    return t => {
      pop(lb, t, tS + .5);
      pt.set(k.T, { wag: 2, pitch: .3 });
      const u = span(t, tS - .4, tS + .4);
      man.root.position.z = lerp(.1, -.55, u);
      man.set(k.T, u >= 1 ? merge(pose.sit(), { floor: .87, face: { mouth: 'smile', eyes: 'happy' } }) : merge(pose.walk(k.T * 6, .3), { face: { mouth: 'smile' } }));
      ben.set(k.T, merge(t > tS + .5 ? { armL: { fwd: 2.6, out: .3 }, armR: { fwd: 2.6, out: .3 } } : {}, { head: { yaw: -.3 }, face: t > tS + .5 ? { mouth: 'grin', eyes: 'squint', brows: 'up' } : { mouth: 'smile' } }));
    };
  });

  S.music([{ at: 0, mood: 'bouncy' }, { at: 'It sounds', mood: 'comedy' }, { at: 'Then on Saturday', mood: 'tense' }, { at: 'The mayor gave', mood: 'heroic' }, { at: 'Now everybody', mood: 'bouncy' }]);
  S.sfx('chime', 'superpower', { gain: .5 });
  S.sfx('whoosh', 'invisible', { gain: .5 });
  S.sfx('bell', 'red collar', { gain: .4 });
  S.sfx('splash', 'bath time', { gain: .6 });
  S.sfx('gasp', 'grabbed', { gain: .5 });
  S.sfx('step', 'ran out', { gain: .4 });
  S.sfx('clunk', 'tripped', { gain: .6 });
  S.sfx('splat', 'pile of mud', { gain: .7 });
  S.sfx('ding', 'medal', { gain: .5 });
  S.sfx('tada', 'cheered', { gain: .6 });
  S.sfx('aww', 'still sit', { gain: .3 });
}
