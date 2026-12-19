// 28 The Runaway Kite — the wind is so strong that every kite has a name and a seat belt. A gust lifts Pia and her kite
// Zippy over the whole town. They rescue a boy stuck on the water tower and float down into the fountain. Splash.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, house, tree, fence, building, sign, cloud,
    burst, townsperson, street, crowd, label, pop, inHand, outdoor, fxAll, glow, rng, bowExtra, bird, balloon } = L;

  const DAY = { top: '#2f8cff', mid: '#bfe3ff', bot: '#f2fbff', sun: { color: '#fff2da', i: 2.6, dir: [.45, 1, .6] }, hemi: { sky: '#ffffff', ground: '#a8c88a', i: .95 }, fog: ['#d8ecff', 50, 220], exposure: 1.0 };
  const MORN = { top: '#4aa3ff', mid: '#ffe1c4', bot: '#fff6ea', sun: { color: '#ffe8c8', i: 2.5, dir: [-.5, .8, .7] }, hemi: { sky: '#fff4e6', ground: '#a8c88a', i: .95 }, fog: ['#ffeedd', 50, 220], exposure: 1.0 };
  S.palette = DAY;
  const PINK = '#ff4d6d', RED = '#e8343a';

  S.cast('pia', { age: 'kid', girl: true, skin: '#c98d63', hair: { style: 'bob', color: '#1b1b22' }, extras: bowExtra(PINK), top: { type: 'raincoat', color: '#ffd23f' }, pants: '#3b5bdb', shoes: '#ffffff', speaker: 'pia' });
  const BOY = { name: 'boy', age: 'small', skin: '#f1c7a3', hair: { style: 'bowl', color: '#8a5a2b' }, top: { type: 'tshirt', color: '#4dabf7' }, pants: '#34495e', shoes: '#ff6b6b' };
  const MAYOR = { name: 'mayor', age: 'big', skin: '#e0ac85', hair: { style: 'balding', color: '#bbbbbb', mustache: true }, top: { type: 'suit', color: '#6741d9', shirt: '#ffffff', tie: '#ffd23f' }, pants: '#3b2f6a', shoes: '#1a1a1a', hat: 'tophat' };

  // Zippy: a red diamond kite with a face, a seat belt and a long tail. Faces +z.
  const kite = (c = RED, o = {}) => {
    const g = group(); const body = group(g);
    const d = box(.78, .78, .05, c, { parent: body, rz: PI / 4, r: .03, m: { rough: .45 } });
    box(.04, 1.1, .03, '#8a5a3b', { parent: body, z: .04, r: 0 }); box(.9, .04, .03, '#8a5a3b', { parent: body, y: .12, z: .04, r: 0 });
    for (const s of [-1, 1]) { box(.13, .15, .02, '#ffffff', { parent: body, x: s * .13, y: .2, z: .06, r: .03 }); box(.06, .08, .02, '#1b1b22', { parent: body, x: s * .13 + .02, y: .19, z: .075, r: .01 }); }
    const mouth = box(.18, .05, .02, '#7a1020', { parent: body, y: -.02, z: .06, r: .02 });
    if (o.belt !== false) { box(.9, .07, .02, '#1b1b22', { parent: body, rz: -.55, y: -.08, z: .07, r: .01 }); box(.09, .09, .025, '#c0c0c0', { parent: body, y: -.1, z: .08, r: .01, m: { metal: .7, rough: .3 } }); }
    const segs = []; for (let i = 0; i < (o.n ?? 12); i++) { const sg = group(g); box(.035, .16, .02, '#ffffff', { parent: sg, r: 0 }); if (i % 3 === 2) for (const s of [-1, 1]) box(.12, .08, .02, ['#ffd23f', '#4dabf7', '#40c057'][i % 3], { parent: sg, x: s * .06, rz: s * .4, r: .01 }); segs.push(sg); }
    fxAll(g);
    g.body = body; g.mouth = mouth; g.segs = segs;
    // tail: call each frame with a world-space wind direction
    g.tail = (T, wiggle = 1) => { segs.forEach((sg, i) => { const u = i + 1; sg.position.set(Math.sin(T * 7 - u * .7) * .08 * u * .35 * wiggle, -.55 - u * .15, -u * .02); sg.rotation.z = Math.sin(T * 7 - u * .7) * .4 * wiggle; }); };
    return g;
  };
  // a string between two world points
  const line = (k, c = '#ffffff') => { const m = box(.014, 1, .014, c, { r: 0, cast: false }); fxAll(m); k.add(m); const up = new THREE.Vector3(0, 1, 0);
    m.between = (a, b) => { const d = new THREE.Vector3().subVectors(b, a); const L2 = d.length(); m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, Math.max(.01, L2), 1); m.quaternion.setFromUnitVectors(up, d.normalize()); }; return m; };
  const handW = (p, side = 'R') => { p.root.updateMatrixWorld(true); const v = new THREE.Vector3(); p.arms[side === 'L' ? 0 : 1].userData.hold.getWorldPosition(v); return v; };
  const kiteBottom = kt => { kt.updateMatrixWorld(true); return new THREE.Vector3(0, -.55, 0).applyMatrix4(kt.matrixWorld); };
  const windStreaks = (k, cx, cy, cz, w = 14, h = 6, n = 22, sp = 9) => { const R = rng(28); const ss = []; for (let i = 0; i < n; i++) { const m = box(R.range(.6, 1.4), .025, .025, '#ffffff', { cast: false, r: 0, m: { opacity: .6, emissive: '#ffffff', ei: .5 } }); fxAll(m); k.add(m); ss.push({ m, x: R.range(-w / 2, w / 2), y: R.range(-h / 2, h / 2), z: R.range(-2, 2), s: R.range(.7, 1.3) }); }
    return T => ss.forEach(o => { o.m.position.set(cx + ((o.x + T * sp * o.s) % w + w) % w - w / 2, cy + o.y + Math.sin(T * 2 + o.x) * .1, cz + o.z); }); };
  const leaves = (k, cx, cy, cz, n = 16) => { const R = rng(29); const ls = []; for (let i = 0; i < n; i++) { const m = box(.1, .02, .08, ['#40c057', '#ffd23f', '#ff922b'][i % 3], { cast: false, r: 0 }); fxAll(m); k.add(m); ls.push({ m, x: R.range(-6, 6), y: R.range(0, 3), s: R() }); }
    return T => ls.forEach(o => { o.m.position.set(cx + ((o.x + T * 4) % 12 + 12) % 12 - 6, cy + o.y + Math.sin(T * 3 + o.s * 9) * .3, cz + Math.sin(o.s * 20) * 1.5); o.m.rotation.set(T * 3 + o.s, T * 2, T * 4); }); };
  const swings = (k, x, z) => { const g = group(k.world, x, 0, z); for (const s of [-1, 1]) { block(.12, 2.4, .12, '#e03131', { parent: g, x: s * 1.4, z: -.5, rx: .2 }); block(.12, 2.4, .12, '#e03131', { parent: g, x: s * 1.4, z: .5, rx: -.2 }); } block(3.0, .12, .12, '#e03131', { parent: g, y: 2.3 }); for (const s of [-1, 1]) { for (const r of [-.2, .2]) box(.03, 1.6, .03, '#adb5bd', { parent: g, x: s * .6 + r, y: 1.5, r: 0 }); block(.5, .06, .3, '#ffd23f', { parent: g, x: s * .6, y: .64 }); } k.add(g, { col: 'swings' }); return g; };
  const waterTower = (k, x, z) => { const g = group(k.world, x, 0, z); for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(.2, 5, .2, '#adb5bd', { parent: g, x: sx * 1.1, z: sz * 1.1 }); for (const y of [1.6, 3.3]) { block(2.4, .1, .1, '#adb5bd', { parent: g, y, z: 1.1 }); block(2.4, .1, .1, '#adb5bd', { parent: g, y, z: -1.1 }); }
    block(3.0, 2.2, 3.0, '#74c0fc', { parent: g, y: 5, r: .2 }); for (const y of [5.6, 6.6]) box(3.04, .08, 3.04, '#4dabf7', { parent: g, y, r: .02 }); block(3.1, .12, 3.1, '#dee2e6', { parent: g, y: 7.2 });
    const t = L.text3D('TOWN', .4, '#ffffff', { ei: .2 }); t.position.set(0, 5.9, 1.52); g.add(t); fxAll(t);
    for (const s of [-1, 1]) { block(.05, .4, 3.1, '#dee2e6', { parent: g, x: s * 1.53, y: 7.32 }); block(3.1, .4, .05, '#dee2e6', { parent: g, z: s * 1.53, y: 7.32 }); }
    k.add(g, { col: 'tower' }); return g; };
  const fountain = (k, x, z) => { const g = group(k.world, x, 0, z); for (const s of [-1, 1]) { block(4.0, .6, .3, '#ced4da', { parent: g, z: s * 1.85 }); block(.3, .6, 3.4, '#ced4da', { parent: g, x: s * 1.85 }); } block(.5, 1.4, .5, '#ced4da', { parent: g, z: -1.2 }); block(1.2, .15, 1.2, '#ced4da', { parent: g, z: -1.2, y: 1.4 }); k.add(g, { col: 'fountain' });
    const w = box(3.4, .04, 3.4, '#5fb8ff', { x, y: .45, z, r: 0, cast: false, m: { rough: .1, emissive: '#2a7fd0', ei: .2, opacity: .85 } }); fxAll(w); k.add(w); return g; };
  const clockTower = (k, x, z) => { const g = group(k.world, x, 0, z); block(8, 4.5, 5, '#ffe8d6', { parent: g }); block(8.2, .3, 5.2, '#d9b8a0', { parent: g, y: 4.5 }); block(2.4, 4, 2.4, '#ffe8d6', { parent: g, y: 4.8 }); block(2.8, .8, 2.8, '#c0392b', { parent: g, y: 8.8 }); block(1.6, .8, 1.6, '#c0392b', { parent: g, y: 9.6 });
    const fc = group(g, 0, 6.9, 1.22); box(1.6, 1.6, .06, '#ffffff', { parent: fc, r: .3 }); box(.08, .6, .03, '#1b1b22', { parent: fc, y: .28, z: .05, r: 0 }); const mh = group(fc, 0, 0, .06); box(.06, .45, .03, '#1b1b22', { parent: mh, y: .2, r: 0 }); mh.rotation.z = -1.2;
    for (let i = 0; i < 3; i++) box(.7, .8, .05, '#9fd3ff', { parent: g, x: -2.4 + i * 2.4, y: 2.6, z: 2.52, r: .02 });
    const t = L.text3D('TOWN HALL', .45, '#1c7ed6', { ei: .2 }); t.position.set(0, 3.8, 2.55); g.add(t); fxAll(t);
    k.add(g, { col: 'hall' }); return g; };
  // pia in the air holding the kite string with both hands
  const flyPose = (T, o = {}) => ({ ground: false, y: o.y ?? 0, armL: { fwd: 2.85, out: .06 }, armR: { fwd: 2.85, out: .06 }, legL: { fwd: (Math.sin(T * 4) * .25 + .1) * clamp((o.y ?? 0) / .4) }, legR: { fwd: (-Math.sin(T * 4) * .25 + .1) * clamp((o.y ?? 0) / .4) }, head: o.head || { pitch: -.1 }, face: o.face || { mouth: 'grin', eyes: 'happy', brows: 'up' } });
  const flyRig = (k, pia, kt, ln) => (T, x, y, z, o = {}) => {
    pia.root.position.set(x, 0, z); pia.root.rotation.y = o.dir ?? 0;
    pia.set(T, flyPose(T, { y, head: o.head, face: o.face }));
    kt.position.set(x + (o.kx ?? .2), y + 3.25, z - .2); kt.rotation.set(0, (o.dir ?? 0) * .3, Math.sin(T * 3) * .15 + (o.kr ?? 0));
    kt.tail(T); const h = handW(pia, 'R').add(handW(pia, 'L')).multiplyScalar(.5); ln.between(h, kiteBottom(kt));
  };

  // ================= SHOTS =================

  // 0. In my town, the wind is very strong. So strong that every kite has a name, and a seat belt.
  S.shot('In my town', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    for (let i = 0; i < 5; i++) { const tr = tree({ h: 3 + (i % 2) * .6, seed: 40 + i }); tr.position.set(-7 + i * 3.5, 0, -7 - (i % 2)); k.add(tr, { col: 'tree' + i }); }
    const sky = [['BOB', '#4dabf7', -3, 5.2, -6], ['SUE', '#40c057', 2.6, 6.0, -8], ['MAX', '#ffd23f', 4.6, 4.4, -5]].map(([n, c, x, y, z]) => { const kt = kite(c, { n: 8 }); kt.position.set(x, y, z); k.add(kt); const t = label(k, n, '#1b1b22', x, y + .65, z + .05, .16); return { kt, x, y, t }; });
    const pia = k.person('pia', { x: -.2, z: .4, face: .25 });
    const zp = kite(RED); k.add(zp);
    const wl = leaves(k, 0, .6, -1);
    const ws = windStreaks(k, 0, 3, -2, 14, 4, 18);
    const tB = k.at('seat belt');
    const lb = label(k, 'SEAT BELT', '#1b1b22', .55, 2.55, .1, .17);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [.2, 1.5, 4.6], look: [.2, 1.6, -1], fov: 60 }, { t: 1, pos: [.2, 1.45, 4.0], look: [.3, 1.5, -1], fov: 60 }]);
    return t => {
      pop(lb, t, tB);
      wl(k.T); ws(k.T);
      sky.forEach((o, i) => { o.kt.position.x = o.x + Math.sin(k.T * 1.5 + i) * .3; o.kt.position.y = o.y + Math.sin(k.T * 2 + i) * .2; o.kt.rotation.z = Math.sin(k.T * 2.4 + i) * .25; o.kt.tail(k.T + i); o.t.position.x = o.kt.position.x; o.t.position.y = o.kt.position.y + .65; });
      const h = handW(pia, 'R'); zp.position.set(h.x + .1, h.y + .2, h.z + .1); zp.rotation.set(0, -.3, Math.sin(k.T * 9) * .12); zp.tail(k.T, 1.5);
      pia.set(k.T, { armR: { fwd: 1.6, out: .25 }, armL: { fwd: .3 }, head: { yaw: .35 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } });
    };
  });

  // 1. My kite is called Zippy. He's red, and he's always in a hurry.
  S.shot('My kite', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    for (let i = 0; i < 4; i++) { const tr = tree({ h: 3.2, seed: 50 + i }); tr.position.set(-6 + i * 4, 0, -8); k.add(tr, { col: 'tree' + i }); }
    const pia = k.person('pia', { x: -.5, z: .5, face: .35 });
    const zp = kite(RED); k.add(zp); const ln = line(k);
    const ws = windStreaks(k, 0, 2.6, -1.5, 12, 3, 16);
    const tZ = k.at('Zippy'), tH = k.at('hurry');
    const lb = label(k, 'ZIPPY', RED, .55, 2.9, -.5, .3);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [-.1, 1.3, 4.0], look: [.1, 1.6, -.6], fov: 60 }, { t: 1, pos: [-.1, 1.3, 3.6], look: [.1, 1.65, -.6], fov: 60 }]);
    return t => {
      pop(lb, t, tZ);
      ws(k.T);
      const hurry = t > tH - .3 ? 1 : 0;
      zp.position.set(.55 + Math.sin(k.T * (hurry ? 14 : 2)) * (hurry ? .15 : .2), 2.15 + Math.sin(k.T * 2.6) * .1, -.5); zp.rotation.set(0, -.15, Math.sin(k.T * (hurry ? 16 : 3)) * (hurry ? .3 : .12)); zp.tail(k.T, 1 + hurry);
      zp.mouth.scale.set(1, t > tZ ? 2 : 1, 1);
      pia.set(k.T, { armR: { fwd: 2.0, out: .2 }, armL: { fwd: .3 }, head: { pitch: -.35, yaw: .25 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } });
      ln.between(handW(pia, 'R'), kiteBottom(zp));
    };
  });

  // 2. He has a long tail, and he loves to do loops.
  S.shot('He has a long', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    for (let i = 0; i < 4; i++) { const tr = tree({ h: 3.2, seed: 60 + i }); tr.position.set(-6 + i * 4, 0, -9); k.add(tr, { col: 'tree' + i }); }
    const pia = k.person('pia', { x: -.6, z: .9, face: .2 });
    const zp = kite(RED, { n: 16 }); k.add(zp); const ln = line(k);
    const tL = k.at('loops');
    const trail = []; for (let i = 0; i < 14; i++) { const m = box(.08, .08, .08, '#ffffff', { cast: false, r: .03, m: { emissive: '#ffffff', ei: .6, opacity: .7 } }); fxAll(m); k.add(m); trail.push(m); }
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [-.4, 1.3, 4.6], look: [0, 2.1, -1], fov: 60 }, { t: 1, pos: [-.3, 1.3, 4.2], look: [0, 2.2, -1], fov: 60 }]);
    const P = (t) => { const a = t > tL ? (t - tL) * 5.5 : 0; return new THREE.Vector3(.4 + Math.sin(a) * .8, 2.7 - Math.cos(a) * .8 + .8 * (t > tL ? 1 : 0) - (t > tL ? .8 : 0), -1); };
    return t => {
      const p = P(t); zp.position.copy(p); const a = t > tL ? (t - tL) * 5.5 : 0; zp.rotation.set(0, -.1, -a + Math.sin(k.T * 3) * .1); zp.tail(k.T, 1.4);
      trail.forEach((m, i) => { const q = P(t - i * .04); m.position.copy(q); m.visible = t > tL; m.scale.setScalar(1 - i / 14); });
      pia.set(k.T, { armR: { fwd: 2.2, out: .2 }, armL: { fwd: t > tL ? 2.6 : .3, out: .3 }, head: { pitch: -.4, yaw: .3 }, face: { mouth: t > tL ? 'o' : 'smile', eyes: 'happy', brows: 'up' } });
      ln.between(handW(pia, 'R'), kiteBottom(zp));
    };
  });

  // 3. One windy morning, I was flying Zippy in the park.
  S.shot('One windy', k => {
    outdoor(k, MORN, { grass: '#7fd35e' });
    for (let i = 0; i < 6; i++) { const tr = tree({ h: 3 + (i % 3) * .5, seed: 70 + i }); tr.position.set(-9 + i * 3.6, 0, -6.5 - (i % 2) * 1.5); k.add(tr, { col: 'tree' + i }); }
    swings(k, 3.2, -3.2);
    const pia = k.person('pia', { x: -.3, z: .6, face: .1 });
    const zp = kite(RED); k.add(zp); const ln = line(k);
    const wl = leaves(k, 0, .4, -1, 20);
    const lb = label(k, 'PARK', '#2b8a3e', -2.6, 2.6, -3, .26);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [-.8, 1.5, 5.0], look: [-.2, 1.9, -1.5], fov: 60 }, { t: 1, pos: [-.5, 1.45, 4.5], look: [0, 2.0, -1.5], fov: 60 }]);
    return t => {
      pop(lb, t, k.at('park'));
      wl(k.T);
      zp.position.set(1.0 + Math.sin(k.T * 1.8) * .4, 3.6 + Math.sin(k.T * 2.5) * .25, -2); zp.rotation.set(0, -.2, Math.sin(k.T * 3) * .2); zp.tail(k.T);
      pia.set(k.T, merge(pose.walk(k.T * 3, .12), { armR: { fwd: 2.3, out: .15 }, armL: { fwd: 2.1, out: .1 }, head: { pitch: -.35, yaw: .2 }, face: { mouth: 'grin', eyes: 'happy' } }));
      pia.root.position.z = .6 + Math.sin(k.T) * .05;
      ln.between(handW(pia, 'R'), kiteBottom(zp));
    };
  });

  // 4. Suddenly, a huge gust grabbed him, and grabbed me too.
  S.shot('Suddenly', k => {
    outdoor(k, MORN, { grass: '#7fd35e' });
    for (let i = 0; i < 6; i++) { const tr = tree({ h: 3 + (i % 3) * .5, seed: 70 + i }); tr.position.set(-9 + i * 3.6, 0, -6.5 - (i % 2) * 1.5); k.add(tr, { col: 'tree' + i }); }
    const pia = k.person('pia', { x: 0, z: .4, face: .1 });
    const zp = kite(RED); k.add(zp); const ln = line(k);
    const ws = windStreaks(k, 0, 2.5, -.5, 12, 4, 30, 16);
    const wl = leaves(k, 0, .4, 0, 24);
    const tG = k.at('gust'), tM = k.at('me too');
    const lb = label(k, 'WHOOSH!', '#1c7ed6', -.6, 3.2, -.5, .3);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [0, 1.4, 4.6], look: [0, 1.6, -.5], fov: 60 }, { t: 1, pos: [0, 1.6, 5.6], look: [0, 2.4, -.5], fov: 62 }]);
    const rig = flyRig(k, pia, zp, ln);
    return t => {
      pop(lb, t, tG);
      ws(k.T); wl(k.T);
      const lift = .02 + ease.inOut(clamp((t - tM + .3) / 1.6)) * 1.6;
      if (t < tM - .3) {
        const tug = t > tG ? 1 : 0;
        zp.position.set(.3 + Math.sin(k.T * (tug ? 12 : 2)) * (tug ? .25 : .2), 3.4 + tug * .3, -.6); zp.rotation.set(0, 0, Math.sin(k.T * 10) * .3 * tug); zp.tail(k.T, 1 + tug);
        pia.root.position.set(0, 0, .4);
        pia.set(k.T, { armR: { fwd: 2.85, out: .06 }, armL: { fwd: 2.85, out: .06 }, torso: { lean: -.1 * tug }, head: { pitch: -.3 }, face: tug ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile' } });
        const h = handW(pia, 'R').add(handW(pia, 'L')).multiplyScalar(.5); ln.between(h, kiteBottom(zp));
      } else rig(k.T, 0, lift, .4, { face: { mouth: 'scream', eyes: 'wide', brows: 'up' } });
    };
  });

  // 5. Up we went. Over the swings. Over the school.
  S.shot('Up we went', k => {
    outdoor(k, MORN, { grass: '#7fd35e', r0: 40 });
    swings(k, -3, -2);
    const sc = building({ w: 9, h: 4.5, d: 6, color: '#ffe3e3', sign: 'SCHOOL', signFg: '#e03131' }); sc.position.set(9, 0, -4); k.add(sc, { col: 'school' });
    for (let i = 0; i < 4; i++) { const tr = tree({ h: 3.2, seed: 80 + i }); tr.position.set(-8 + i * 6, 0, -8); k.add(tr, { col: 'tree' + i }); }
    const pia = k.person('pia', { x: 0, z: 0 });
    const zp = kite(RED); k.add(zp); const ln = line(k);
    const rig = flyRig(k, pia, zp, ln);
    const tS = k.at('Over the school');
    const X = t => lerp(-4.5, 9.5, t / k.dur), Y = t => 3.2 + t * .9;
    const l1 = label(k, 'SWINGS', '#e03131', -3, 3.0, -2, .22), l2 = label(k, 'SCHOOL', '#e03131', 9, 7.0, -1, .3);
    k.shadow(2, 0, -2, 18);
    k.camFunc(t => { const x = X(t), y = Y(t); return { pos: [x - 1.2, y + 1.0, 6.4], look: [x + .6, y + .2, -1], fov: 60 }; });
    return t => {
      pop(l1, t, k.at('swings')); pop(l2, t, tS);
      rig(k.T, X(t), Y(t), 0, { face: { mouth: 'scream', eyes: 'happy', brows: 'up' }, head: { yaw: -.3, pitch: .3 } });
    };
  });

  // 6. Over the town hall clock. People waved from their windows.
  S.shot('Over the town', k => {
    outdoor(k, DAY, { grass: '#7fd35e', r0: 40 });
    clockTower(k, 0, -3);
    const ppl = [];
    for (let i = 0; i < 3; i++) { const x = -2.4 + i * 2.4; const bal = block(1.3, .14, .9, '#d9b8a0', { x, y: 2.0, z: .1 }); k.add(bal, { col: 'bal' + i }); ppl.push(k.person(townsperson(2800 + i, { age: 'adult' }), { x, z: .25, face: 0, floor: 2.14 })); }
    const pia = k.person('pia', { x: 0, z: 0 });
    const zp = kite(RED); k.add(zp); const ln = line(k);
    const rig = flyRig(k, pia, zp, ln);
    const tP = k.at('People');
    const X = t => lerp(-2.2, 2.0, t / k.dur);
    k.shadow(0, 0, -1, 14);
    k.cam([{ t: 0, pos: [-1.0, 9.4, 6.8], look: [-.4, 7.0, -2], fov: 60 }, { t: .3, pos: [-.7, 9.2, 6.8], look: [-.2, 6.8, -2], fov: 60 }, { t: 1, pos: [1.2, 5.4, 7.4], look: [.8, 4.4, -1], fov: 62 }]);
    return t => {
      const x = X(t), y = lerp(6.6, 4.3, ease.inOut(clamp((t - tP + 1.0) / 1.4)));
      rig(k.T, x, y, 1.6, { face: { mouth: 'grin', eyes: 'happy', brows: 'up' }, head: { pitch: t < tP ? .45 : .5, yaw: t < tP ? .2 : 0 } });
      ppl.forEach((p, i) => p.set(k.T, merge(t > tP ? pose.wave(k.T + i, i % 2 ? 'L' : 'R') : {}, { head: { pitch: -.15 }, floor: 2.14, face: { mouth: 'grin', eyes: 'happy' } })));
    };
  });

  // 7. Even the mayor waved. A bird flew next to me and looked very confused.
  S.shot('Even the mayor', k => {
    outdoor(k, DAY, { grass: '#7fd35e', r0: 40 });
    clockTower(k, -1, -5);
    const bal = block(2.0, .16, 1.0, '#c0392b', { x: -1, y: 4.6, z: -2.0 }); k.add(bal, { col: 'mbal' });
    const my = k.person(MAYOR, { x: -1, z: -2.0, face: .2, floor: 4.76 });
    const pia = k.person('pia', { x: 0, z: 0 });
    const zp = kite(RED); k.add(zp); const ln = line(k);
    const rig = flyRig(k, pia, zp, ln);
    const bd = bird('bird', { color: '#4dabf7', name: 'bird' }); bd.root.scale.setScalar(1.6); k.add(bd.root);
    const tB = k.at('bird'), tC = k.at('confused');
    const q = label(k, '?', '#1b1b22', 0, 0, 0, .3);
    k.shadow(0, 0, -1, 14);
    k.cam([{ t: 0, pos: [.6, 7.4, 4.8], look: [-.5, 5.3, -2], fov: 60 }, { t: .25, pos: [.7, 7.3, 4.7], look: [-.4, 5.4, -1.8], fov: 60 }, { t: .55, pos: [1.4, 6.5, 4.4], look: [.8, 6.0, .1], fov: 58 }, { t: 1, pos: [1.6, 6.4, 3.9], look: [.9, 6.1, .2], fov: 56 }]);
    return t => {
      const x = .4 + t * .1;
      rig(k.T, x, 4.8, .4, { face: t > tC ? { mouth: 'flat', eyes: 'open', brows: 'up' } : { mouth: 'grin', eyes: 'happy', brows: 'up' }, head: t > tB ? { yaw: .6, pitch: 0 } : { pitch: .4, yaw: -.3 } });
      my.set(k.T, merge(pose.wave(k.T, 'R'), { head: { pitch: -.5 }, floor: 4.76, face: { mouth: 'grin', eyes: 'happy' } }));
      const bu = clamp((t - tB + .4) / .8);
      bd.root.position.set(lerp(4, x + 1.25, ease.out(bu)), 6.1 + Math.sin(k.T * 4) * .06, .4); bd.root.rotation.y = -PI / 2; bd.root.visible = bu > 0;
      bd.set(k.T, { ground: false, y: 0, flap: true, flapSpeed: 20, yaw: t > tC ? .4 : 0, pitch: t > tC ? .3 : 0 });
      pop(q, t, tC); q.position.set(bd.root.position.x, 6.85, .4);
    };
  });

  // 8. Then I saw it. A little boy was stuck on top of the water tower, holding his balloon and crying.
  S.shot('Then I saw', k => {
    outdoor(k, DAY, { grass: '#7fd35e', r0: 40 });
    waterTower(k, 2.6, -4);
    street(k, { n: 3, z: -12, spacing: 8, seed: 281 });
    const boy = k.person(BOY, { x: 2.6, z: -3.4, face: -.3, floor: 7.34 });
    const bl = balloon('#ff4d6d', 1.2); fxAll(bl); k.add(bl);
    const tears = []; for (let i = 0; i < 4; i++) { const m = box(.04, .06, .04, '#74c0fc', { cast: false, r: .01, m: { emissive: '#4dabf7', ei: .4 } }); fxAll(m); k.add(m); tears.push(m); }
    const pia = k.person('pia', { x: 0, z: 0 });
    const zp = kite(RED); k.add(zp); const ln = line(k);
    const rig = flyRig(k, pia, zp, ln);
    const tS = k.at('stuck'), tH = k.at('holding');
    const lb = label(k, 'HELP!', PINK, 2.6, 9.0, -3.4, .28);
    k.shadow(1, 0, -3, 14);
    k.cam([{ t: 0, pos: [-1.6, 7.2, 4.2], look: [.4, 6.6, -2.4], fov: 60 }, { t: 1, pos: [-1.2, 7.4, 3.4], look: [.8, 7.0, -2.6], fov: 58 }]);
    return t => {
      pop(lb, t, tS);
      rig(k.T, -.8, 5.6, 0, { face: t > .5 ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'grin', eyes: 'happy' }, head: { yaw: .6, pitch: .2 } });
      boy.set(k.T, { armR: { fwd: 2.3, out: .1 }, armL: { fwd: .4 }, floor: 7.34, head: { pitch: .15 }, face: { mouth: 'scream', eyes: 'closed', brows: 'sad' } });
      const h = handW(boy, 'R'); bl.position.set(h.x, h.y, h.z); bl.rotation.z = Math.sin(k.T * 2) * .1;
      tears.forEach((m, i) => { const u = (k.T * 1.5 + i / 4) % 1; m.visible = t > tS; m.position.set(2.6 - .1 + (i % 2) * .2 - .05, 7.34 + 1.05 - u * .5, -3.4 + .25); });
    };
  });

  // 9. Zippy swooped down. I grabbed his hand. And the three of us floated down, slowly,
  S.shot('Zippy swooped', k => {
    outdoor(k, DAY, { grass: '#7fd35e', r0: 40 });
    waterTower(k, 0, -4.2);
    street(k, { n: 3, z: -12, spacing: 8, seed: 281 });
    const boy = k.person(BOY, { x: .3, z: -3.0, face: 0, floor: 7.34 });
    const bl = balloon('#ff4d6d', 1.2); fxAll(bl); k.add(bl);
    const pia = k.person('pia', { x: 0, z: 0 });
    const zp = kite(RED); k.add(zp); const ln = line(k);
    k.allow(pia.id + ':arm*', boy.id + ':arm*');
    const tG = k.at('grabbed his'), tF = k.at('floated');
    k.shadow(0, 0, -3, 14);
    k.cam([{ t: 0, pos: [-2.4, 8.6, 4.0], look: [-.6, 8.0, -2.2], fov: 60 }, { t: .5, pos: [-2.2, 8.6, 3.8], look: [-.4, 8.0, -2.2], fov: 60 }, { t: 1, pos: [-2.4, 7.6, 3.8], look: [-.4, 7.0, -2.0], fov: 60 }]);
    return t => {
      const sw = ease.inOut(clamp(t / (tG - .1)));
      const held = t > tG;
      const up = ease.inOut(clamp((t - tG) / .5)), cross = ease.inOut(clamp((t - tG - .5) / .45));
      const down = t > tF ? (t - tF) * .55 : 0;
      const px = lerp(-2.0, .3, sw), pz = lerp(-1.1, -1.7, sw) + .2 * cross;
      const py = lerp(8.5, 7.1, sw) + up * 1.25 - down;
      pia.root.position.set(px, 0, pz); pia.root.rotation.y = PI / 2;
      pia.set(k.T, { ground: false, y: py, armR: { fwd: 2.85, out: .06 }, armL: held ? { fwd: .1, out: 1.5 } : { fwd: lerp(2.85, .1, clamp((t - tG + .6) / .5)), out: lerp(.06, 1.5, clamp((t - tG + .6) / .5)) }, legL: { fwd: .2 }, legR: { fwd: .05 }, head: { yaw: 0, pitch: .1 }, face: { mouth: held ? 'grin' : 'o', eyes: held ? 'happy' : 'wide', brows: 'up' } });
      zp.position.set(px - .2, py + 3.2, pz); zp.rotation.set(0, .7, Math.sin(k.T * 3) * .15 - .2); zp.tail(k.T);
      ln.between(handW(pia, 'R'), kiteBottom(zp));
      if (held) {
        const by = lerp(7.5, py - .52, up), bz = lerp(-3.0, pz - .75, cross);
        boy.root.position.set(px, 0, bz);
        boy.set(k.T, { ground: false, y: by, armR: { fwd: 2.9, out: .02 }, armL: { fwd: 2.2, out: .3 }, legL: { fwd: .25 * cross }, face: { mouth: 'grin', eyes: 'wide', brows: 'up' } });
      } else boy.set(k.T, { armR: { fwd: 2.3, out: .1 }, armL: { fwd: lerp(.4, 1.6, sw) }, floor: 7.34, face: { mouth: 'o', eyes: 'wide', brows: 'up' } });
      const h = handW(boy, 'R'); bl.position.set(h.x, h.y, h.z);
    };
  });

  // 10. right into the town fountain. Splash. Everybody cheered.
  S.shot('right into', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    const plaza = box(16, .02, 12, '#e9ecef', { y: .01, r: 0, cast: false }); fxAll(plaza); k.add(plaza);
    fountain(k, 0, -1.2);
    const ppl = crowd(k, 7, { x: [-5, 5], z: [-6.5, -4.2], gap: 1.5, seed: 2810, look: [0, -1] });
    const pia = k.person('pia', { x: -.45, z: -1.0 });
    const boy = k.person(BOY, { x: .45, z: -1.0 });
    const zp = kite(RED); k.add(zp); const ln = line(k);
    const bl = balloon('#ff4d6d', 1.2); fxAll(bl); k.add(bl);
    const sp = burst({ n: 70, colors: ['#74c0fc', '#ffffff', '#a5d8ff'], speed: 3.4, size: .09 }); sp.position.set(0, .5, -1.0); k.add(sp);
    const cf = burst({ n: 60, colors: ['#ffd23f', PINK, '#4dabf7', '#40c057'], speed: 3, size: .08, seed: 4 }); cf.position.set(0, 3.2, -2); k.add(cf);
    const tS = k.at('Splash'), tC = k.at('cheered');
    const lb = label(k, 'SPLASH!', '#1c7ed6', 0, 2.5, -.6, .32);
    k.allow(pia.id + ':arm*', boy.id + ':arm*');
    k.shadow(0, 0, -2, 14);
    k.cam([{ t: 0, pos: [0, 2.6, 6.2], look: [0, 1.8, -1.2], fov: 60 }, { t: 1, pos: [0, 1.7, 5.0], look: [0, 1.0, -1.2], fov: 60 }]);
    return t => {
      pop(lb, t, tS); sp.update(t - tS); cf.update(t - tC);
      const u = clamp(t / (tS - .05)); const y = lerp(2.4, .12, ease.in(u));
      const down = t > tS;
      pia.set(k.T, down ? merge(pose.sit(), { armR: { fwd: 2.6, out: .1 }, armL: { fwd: .8, out: .3 }, face: { mouth: 'grin', eyes: 'squint', brows: 'up' } }) : { ground: false, y, armR: { fwd: 2.85, out: .06 }, armL: { fwd: 1.2, out: .55 }, legL: { fwd: .2 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } });
      boy.set(k.T, down ? merge(pose.sit(), { armL: { fwd: .8, out: .3 }, armR: { fwd: 2.5, out: .1 }, face: { mouth: 'grin', eyes: 'happy' } }) : { ground: false, y, armL: { fwd: 1.2, out: .55 }, armR: { fwd: 2.4, out: .1 }, face: { mouth: 'grin', eyes: 'wide' } });
      zp.position.set(-.3, down ? 1.4 : y + 3.1, -1.4); zp.rotation.set(down ? -.9 : 0, 0, Math.sin(k.T * 3) * .15); zp.tail(k.T, down ? .3 : 1);
      ln.between(handW(pia, 'R'), kiteBottom(zp));
      const h = handW(boy, 'R'); bl.position.set(h.x, h.y, h.z);
      ppl.forEach((p, i) => p.set(k.T, t > tC - .3 ? { armL: { fwd: 2.7 + Math.sin(k.T * 9 + i) * .15, out: .05 }, armR: { fwd: 2.7 - Math.sin(k.T * 9 + i) * .15, out: .05 }, face: { mouth: 'grin', eyes: 'happy' } } : { head: { pitch: -.2 }, face: { mouth: 'o', eyes: 'wide' } }));
    };
  });

  // 11. Now Zippy and I are the town's flying rescue team. We just need to find a softer place to land.
  S.shot('Now Zippy', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    const plaza = box(16, .02, 12, '#e9ecef', { y: .01, r: 0, cast: false }); fxAll(plaza); k.add(plaza);
    fountain(k, 0, -1.4);
    const pia = k.person('pia', { x: -.2, z: -1.3, face: .1 });
    const sash = group(pia.torso, 0, pia.d.torH * .55, pia.d.torD / 2 + .012); box(.08, .62, .015, PINK, { parent: sash, rz: .75, r: 0 }); fxAll(sash);
    const zp = kite(RED); k.add(zp);
    const drops = []; for (let i = 0; i < 8; i++) { const m = box(.04, .07, .04, '#74c0fc', { cast: false, r: .01, m: { emissive: '#4dabf7', ei: .3 } }); fxAll(m); k.add(m); drops.push({ m, s: i / 8 }); }
    const tR = k.at('rescue team'), tSo = k.at('softer');
    const l1 = label(k, 'FLYING RESCUE TEAM', PINK, 0, 2.55, -1.0, .16), l2 = label(k, 'SOFTER, PLEASE', '#1c7ed6', .1, 2.1, -1.0, .15);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [0, 1.6, 3.6], look: [0, 1.1, -1.3], fov: 58 }, { t: .46, pos: [0, 1.57, 3.35], look: [0, 1.1, -1.3], fov: 58 }, { t: .465, pos: [-1.2, 1.3, 2.6], look: [.1, 1.0, -1.3], fov: 56 }, { t: 1, pos: [-1.0, 1.3, 2.3], look: [.1, 1.0, -1.3], fov: 56 }]);
    return t => {
      pop(l1, t, tR, tSo); pop(l2, t, tSo + .2);
      zp.position.set(.75, 1.6 + Math.sin(k.T * 2) * .08, -1.5); zp.rotation.set(0, -.2, -.35 + Math.sin(k.T * 2.4) * .08); zp.tail(k.T, .5);
      drops.forEach(o => { const u = (k.T * 1.2 + o.s) % 1; o.m.position.set(-.2 + (o.s - .5) * .5, 1.5 - u * 1.0, -1.05); });
      const sore = t > tSo;
      pia.set(k.T, merge(sore ? { armR: { fwd: .6, out: .2 }, armL: { fwd: .3 }, torso: { lean: .05 } } : { armR: { fwd: 2.6, out: .2 }, armL: { fwd: .3 } }, { head: { yaw: sore ? 0 : .3, roll: sore ? .1 : 0 }, face: sore ? { mouth: 'flat', eyes: 'squint', brows: 'sad' } : { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
    };
  });

  S.music([{ at: 0, mood: 'bouncy' }, { at: 'Suddenly', mood: 'adventure' }, { at: 'Then I saw', mood: 'tense' }, { at: 'Zippy swooped', mood: 'heroic' }, { at: 'Now Zippy', mood: 'comedy' }]);
  S.sfx('wind', 'wind is', { gain: .5 });
  S.sfx('ding', 'seat belt', { gain: .4 });
  S.sfx('pop', 'Zippy', { gain: .4, at: 0 });
  S.sfx('whoosh', 'loops', { gain: .5 });
  S.sfx('wind', 'Suddenly', { gain: .6 });
  S.sfx('gasp', 'me too', { gain: .5 });
  S.sfx('swoosh', 'Up we', { gain: .4 });
  S.sfx('bell', 'clock', { gain: .5 });
  S.sfx('flap', 'bird', { gain: .5 });
  S.sfx('whisper', 'crying', { gain: .3 });
  S.sfx('swoosh', 'swooped', { gain: .5 });
  S.sfx('splash', 'Splash', { gain: .7 });
  S.sfx('tada', 'cheered', { gain: .5 });
  S.sfx('aww', 'softer', { gain: .3 });
}
