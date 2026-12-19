// 27 The Snow Day Machine — it never snows in Owen's town. He builds a snow machine from an old fan, a bucket and
// two hundred ice cubes. It snows only on his house. Snow day! Now every kid comes over, and Mom runs it every Saturday.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, house, tree, fence, building, sign,
    burst, townsperson, street, crowd, label, pop, inHand, outdoor, fxAll, room, ceiling, glow, rng, precip, collider } = L;

  const DAY = { top: '#3a95ff', mid: '#c6e6ff', bot: '#f2fbff', sun: { color: '#fff2da', i: 2.6, dir: [.45, 1, .6] }, hemi: { sky: '#ffffff', ground: '#a8c88a', i: .95 }, fog: ['#d8ecff', 40, 180], exposure: 1.0 };
  const SNOWY = { top: '#7fb6e8', mid: '#d6ecff', bot: '#f6fbff', sun: { color: '#ffffff', i: 2.3, dir: [.45, 1, .6] }, hemi: { sky: '#ffffff', ground: '#c8d8e8', i: 1.1 }, fog: ['#e2f0ff', 30, 150], exposure: 1.0 };
  const GARAGE = { top: '#e9ecef', mid: '#f1f3f5', bot: '#ffffff', sun: { color: '#fff6ea', i: 1.8, dir: [.3, 1, .9] }, hemi: { sky: '#ffffff', ground: '#a0a8b0', i: 1.2 }, fog: ['#f1f3f5', 30, 120], exposure: 1.0 };
  S.palette = DAY;
  const ICE = '#9fd8ff', SNOW = '#fbfdff';

  const OWEN = { age: 'kid', skin: '#f1c7a3', hair: { style: 'messy', color: '#d9731f' }, top: { type: 'hoodie', color: '#1c7ed6' }, pants: '#3d4a5c', shoes: '#ffffff', speaker: 'owen' };
  S.cast('owen', OWEN);
  const OWENW = { ...OWEN, name: 'owenw', hat: 'cap', hatColor: '#e03131', top: { type: 'raincoat', color: '#e03131' }, gloves: '#ffd23f' };
  const DAD = { name: 'dad', age: 'adult', skin: '#f1c7a3', hair: { style: 'short', color: '#d9731f', beard: true }, top: { type: 'tshirt', color: '#ff922b' }, pants: '#1c7ed6', shorts: true, shoes: '#38d9a9' };
  const MOM = { name: 'mom', age: 'adult', girl: true, skin: '#f1c7a3', hair: { style: 'bun', color: '#7a3b1e' }, top: { type: 'sweater', color: '#9775fa' }, pants: '#3d4a5c', shoes: '#5a3a22' };
  const NEIGH = [
    { name: 'n1', age: 'adult', girl: true, skin: '#a8714c', hair: { style: 'bun', color: '#1b1b22' }, top: { type: 'tshirt', color: '#ffd23f' }, pants: '#ff6b9a', shorts: true, shoes: '#ffffff' },
    { name: 'n2', age: 'big', skin: '#e0ac85', hair: { style: 'balding', color: '#8a8a8a', mustache: true }, top: { type: 'tshirt', color: '#40c057' }, pants: '#1c7ed6', shorts: true, shoes: '#ffffff' },
  ];
  const kidSpec = (i, c) => ({ name: 'kid' + i, age: 'kid', girl: i % 2 === 0, skin: ['#f1c7a3', '#a8714c', '#e0ac85', '#c98d63'][i % 4], hair: { style: ['bob', 'short', 'bun', 'spiky'][i % 4], color: ['#2b1d14', '#1b1b22', '#a0522d', '#e0b25a'][i % 4] }, top: { type: 'raincoat', color: c }, pants: '#34495e', shoes: '#ffffff', hat: i % 3 === 0 ? 'cap' : '', hatColor: '#ffffff' });

  // a white snow cap on a house built with house(o)
  const snowHouse = (k, x, z, o = {}) => {
    const w = o.w ?? 5, d = o.d ?? 4.5, h = o.h ?? 3;
    const hs = house({ w, d, h, wall: o.wall || '#ffe0b2', roof: o.roof || '#e57373', chimney: false }); hs.position.set(x, 0, z);
    const rh = Math.min(w, d) * .45;
    for (let i = 0; i < 5; i++) { const f = 1 - i / 5; block(w + .7, rh / 5 + .02, (d + .7) * f, SNOW, { parent: hs, y: h + i * rh / 5 + .06, r: .06, m: { rough: .9 } }); }
    block(w + .3, .4, d + .3, SNOW, { parent: hs, y: h + rh + .02, r: .1, m: { rough: .9 } });
    k.add(hs, { col: o.col || 'myhouse' });
    return hs;
  };
  const snowGround = (k, x, z, w, d, hgt = .25, seed = 1) => { const g = group(k.world, x, 0, z); const R = rng(seed); block(w, hgt, d, SNOW, { parent: g, r: .1, m: { rough: .9 } }); for (let i = 0; i < 8; i++) block(R.range(.6, 1.4), R.range(.1, .3), R.range(.6, 1.4), SNOW, { parent: g, x: R.range(-w / 2 + .7, w / 2 - .7), y: hgt - .05, z: R.range(-d / 2 + .7, d / 2 - .7), r: .1 }); fxAll(g); return g; };
  const snowCloud = (k, x, y, z, w = 7) => { const g = group(k.world, x, y, z); const R = rng(3); for (let i = 0; i < 7; i++) block(R.range(1.4, 2.4), R.range(.7, 1.1), R.range(1.4, 2.2), i % 2 ? '#dfe7f0' : '#cfd9e6', { parent: g, x: R.range(-w / 2, w / 2), y: R.range(-.2, .3), z: R.range(-1, 1), r: .2, cast: false }); fxAll(g); return g; };
  const fall = (k, x, z, w, d, h, n = 200) => { const p = precip({ kind: 'snow', n, area: [w, h, d], size: .08, speed: 1.0, seed: 27 }); p.position.set(x, 0, z); k.add(p); return p; };
  const machine = (k, x, z, face = 0) => {
    const g = group(k.world, x, 0, z); g.rotation.y = face;
    block(.6, .55, .6, '#ff922b', { parent: g, r: .05 }); box(.66, .06, .66, '#e8590c', { parent: g, y: .55, r: .02 });
    const R = rng(4); for (let i = 0; i < 8; i++) { const c = box(.12, .12, .12, ICE, { parent: g, x: R.range(-.18, .18), y: .58 + R.range(0, .1), z: R.range(-.18, .18), r: .02, m: { opacity: .75, rough: .1 } }); c.userData.fx = true; }
    const fan = group(g, 0, .62, .05);
    block(.8, .8, .28, '#dee2e6', { parent: fan, r: .06 });
    box(.66, .66, .02, '#495057', { parent: fan, y: .4, z: .15, r: .02 });
    const blades = group(fan, 0, .4, .17); for (let i = 0; i < 3; i++) { const b = box(.08, .28, .02, '#74c0fc', { parent: blades, y: .14, r: .02 }); const p = group(blades); p.rotation.z = i * PI * 2 / 3; p.add(b); } box(.08, .08, .04, '#495057', { parent: blades, r: .02 });
    for (const s of [-1, 1]) box(.66, .03, .03, '#adb5bd', { parent: fan, y: .4 + s * .15, z: .2, r: 0 });
    fxAll(blades);
    const sw = box(.12, .08, .06, '#e03131', { parent: g, x: .22, y: .38, z: .31, r: .02 });
    k.add(g, { col: 'machine' }); g.blades = blades; g.sw = sw; return g;
  };
  const blast = (k, g, n = 60, reach = 3) => { const ps = []; const R = rng(5); for (let i = 0; i < n; i++) { const m = box(.07, .07, .07, SNOW, { cast: false, r: .02 }); fxAll(m); k.add(m); ps.push({ m, s: R(), a: R.range(-.5, .5), b: R.range(-.2, .9) }); }
    return (T, on) => { g.updateMatrixWorld(true); const o = new THREE.Vector3(0, 1.02, .3).applyMatrix4(g.matrixWorld); const f = new THREE.Vector3(0, 0, 1).transformDirection(g.matrixWorld); const r = new THREE.Vector3(1, 0, 0).transformDirection(g.matrixWorld);
      ps.forEach(p => { p.m.visible = on > 0; const u = (T * .9 + p.s) % 1; const d = u * reach * on; p.m.position.copy(o).addScaledVector(f, d).addScaledVector(r, p.a * d * .6); p.m.position.y += p.b * d * .5 - u * u * .4; p.m.scale.setScalar(.6 + u); }); };
  };
  const snowman = (k, x, z, o = {}) => {
    const s = o.s ?? 1, g = group(k.world, x, 0, z); g.rotation.y = o.face ?? 0;
    block(.9 * s, .78 * s, .9 * s, SNOW, { parent: g, r: .22 * s, m: { rough: .9 } });
    block(.66 * s, .58 * s, .66 * s, SNOW, { parent: g, y: .74 * s, r: .18 * s, m: { rough: .9 } });
    const head = group(g, 0, 1.28 * s, 0); block(.5 * s, .46 * s, .5 * s, SNOW, { parent: head, r: .12 * s, m: { rough: .9 } });
    for (const sx of [-1, 1]) box(.07 * s, .08 * s, .03 * s, '#1b1b22', { parent: head, x: sx * .1 * s, y: .27 * s, z: .255 * s, r: 0, cast: false });
    box(.06 * s, .06 * s, .22 * s, '#ff8a1f', { parent: head, y: .18 * s, z: .33 * s, r: .01, cast: false });
    if (o.hat) { block(.38 * s, .32 * s, .38 * s, o.hat, { parent: head, y: .46 * s, r: .03 }); block(.56 * s, .05 * s, .56 * s, o.hat, { parent: head, y: .46 * s, r: .02 }); }
    if (o.scarf) block(.56 * s, .1 * s, .56 * s, o.scarf, { parent: g, y: 1.04 * s, r: .04 });
    k.add(g, { col: o.name || 'snowman' }); return g;
  };
  const shovel = () => { const g = group(); box(.05, .8, .05, '#8a5a3b', { parent: g, y: -.4, r: 0 }); block(.3, .3, .05, '#e03131', { parent: g, y: -.95 }); return fxAll(g); };
  const sunglasses = p => { const d = p.d; const g = group(p.head); for (const s of [-1, 1]) box(.14, .08, .02, '#1b1b22', { parent: g, x: s * .1 * d.headW / .48, y: d.headH * .56, z: d.headD / 2 + .015, r: .01 }); box(.08, .02, .02, '#1b1b22', { parent: g, y: d.headH * .58, z: d.headD / 2 + .015, r: 0 }); fxAll(g); };
  const bus = (k, x, z, face = 0) => {
    const g = group(k.world, x, 0, z); g.rotation.y = face;
    block(5.2, 2.0, 2.2, '#ffc61a', { parent: g, y: .35, r: .1 }); block(5.25, .12, 2.25, '#1b1b22', { parent: g, y: 1.0 });
    for (let i = 0; i < 5; i++) box(.7, .55, .04, '#9fd3ff', { parent: g, x: -2 + i * .95, y: 1.75, z: 1.11, r: .02 });
    for (const sx of [-1.6, 1.6]) for (const sz of [-1, 1]) block(.7, .7, .3, '#222', { parent: g, x: sx, z: sz * 1.0, r: .1 });
    const sg = L.text3D('SCHOOL BUS', .22, '#1b1b22', { ei: .1 }); sg.position.set(0, 1.25, 1.13); g.add(sg); fxAll(sg);
    k.add(g, { col: 'bus' }); return g;
  };
  const mailbox = () => { const g = group(); block(.08, .9, .08, '#5d4037', { parent: g }); block(.32, .28, .5, '#1c7ed6', { parent: g, y: .9, r: .08 }); box(.04, .18, .04, '#e03131', { parent: g, x: .18, y: 1.12, r: 0 }); return g; };
  const balls = (k, n = 8) => { const ps = []; for (let i = 0; i < n; i++) { const m = box(.14, .14, .14, SNOW, { r: .06 }); fxAll(m); k.add(m); ps.push(m); } return ps; };
  const arc = (m, a, b, u, h = 1.0) => { m.visible = u > 0 && u < 1; m.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 4 * h * u * (1 - u), lerp(a[2], b[2], u)); };

  // ================= SHOTS =================

  // 0. In my town, it never snows. Not once. Not ever. Not even a little flake.
  S.shot('In my town', k => {
    outdoor(k, DAY, { grass: '#8fd46e' });
    street(k, { n: 4, z: -8, spacing: 7, seed: 271 });
    const sun = glow('#fff1a8', 3, .9); sun.position.set(2.5, 5.5, -6); k.add(sun);
    const owen = k.person('owen', { x: -.2, z: .5, face: .1 });
    const ts = ['Not once', 'Not ever', 'little flake'].map(w => k.at(w));
    const ls = [label(k, 'NOT ONCE.', '#1c7ed6', 0, 2.2, 0, .22), label(k, 'NOT EVER.', '#1c7ed6', 0, 2.2, 0, .22), label(k, '0 FLAKES', '#e03131', 0, 2.2, 0, .24)];
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [0, 1.2, 4.0], look: [.1, 1.25, -1], fov: 58 }, { t: 1, pos: [0, 1.15, 3.4], look: [.1, 1.3, -1], fov: 58 }]);
    return t => {
      ls.forEach((l, i) => pop(l, t, ts[i], ts[i + 1] ?? 1e9));
      owen.set(k.T, { armR: { fwd: 1.3, out: .2 }, armL: { fwd: .2 }, head: { pitch: -.45, yaw: .15 }, face: { mouth: 'frown', eyes: 'open', brows: 'sad', look: [.2, .8] } });
    };
  });

  // 1. Every winter, the other towns have snow days, and we just have school.
  S.shot('Every winter', k => {
    outdoor(k, DAY, { grass: '#8fd46e' });
    const sc = building({ w: 10, h: 5, d: 6, color: '#ffe3e3', sign: 'SCHOOL', signFg: '#e03131' }); sc.position.set(0, 0, -6.5); k.add(sc, { col: 'school' });
    // far snowy town on the hill
    const hill = group(k.world, -9, 0, -26); block(14, 4, 8, '#e9f3ff', { parent: hill, r: .3 }); for (let i = 0; i < 4; i++) { const h = L.lowHouse(70 + i); h.position.set(-5 + i * 3.3, 4, 0); hill.add(h); block(2.6, .4, 2.6, SNOW, { parent: hill, x: -5 + i * 3.3, y: 6.4, r: .2 }); } fxAll(hill);
    const owen = k.person('owen', { x: .3, z: .6, face: -.2 });
    const bp = group(owen.torso, 0, owen.d.torH * .5, -owen.d.torD / 2 - .11); block(.4, .42, .2, '#ffd23f', { parent: bp, y: -.21, r: .05 }); fxAll(bp);
    const tS = k.at('snow days'), tSc = k.at('school');
    const l1 = label(k, 'SNOW DAY!', '#1c7ed6', -.5, 2.45, -.5, .2), l2 = label(k, 'SCHOOL.', '#e03131', .3, 2.2, 0, .24);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [.6, 1.4, 4.0], look: [-.4, 1.4, -2], fov: 58 }, { t: 1, pos: [.5, 1.35, 3.5], look: [-.1, 1.3, -1], fov: 58 }]);
    return t => {
      pop(l1, t, tS, tSc); pop(l2, t, tSc);
      owen.set(k.T, { armL: { fwd: .15 }, armR: { fwd: .15 }, head: { yaw: t < tSc ? .7 : 0, pitch: .05 }, torso: { lean: .05 }, face: t < tSc ? { mouth: 'flat', brows: 'sad' } : { mouth: 'frown', eyes: 'squint', brows: 'sad' } });
    };
  });

  // 2. So I built a snow machine. I used an old fan, a bucket, and two hundred ice cubes.
  S.shot('So I built', k => {
    k.palette(GARAGE);
    room(k, { w: 8, d: 6, wall: '#dbe4ff', floor: '#adb5bd', tile: 1 });
    const cl = ceiling(k, 10, 8); cl.material = L.mat('#dbe4ff', { emissive: '#dbe4ff', ei: .45 });
    const bench = group(k.world, -1.6, 0, -2.6); block(2.4, .9, .8, '#a0785a', { parent: bench }); for (let i = 0; i < 5; i++) box(.06, .3, .02, '#495057', { parent: bench, x: -1 + i * .5, y: 1.7, z: -.38, r: 0 }); k.add(bench, { col: 'bench' });
    const mc = machine(k, .55, -1.2, -.25);
    const pile = group(k.world, -1.6, .9, -2.6); const R = rng(6); for (let i = 0; i < 26; i++) box(.12, .12, .12, ICE, { parent: pile, x: R.range(-.6, .6), y: .06 + R() * .2, z: R.range(-.25, .25), r: .02, m: { opacity: .75, rough: .1 } }); fxAll(pile);
    const owen = k.person('owen', { x: -.55, z: -.1, face: .45 });
    const wr = group(); box(.05, .3, .04, '#868e96', { parent: wr, y: -.15, r: 0 }); box(.12, .08, .04, '#868e96', { parent: wr, y: -.32, r: .01 }); inHand(owen, 'R', wr);
    const parts = [['FAN', 'old fan', 1.0, 2.1], ['BUCKET', 'bucket', .55, 1.3], ['200 ICE CUBES', 'ice cubes', -1.2, 1.9]];
    const ls = parts.map(([w, , x, y]) => label(k, w, '#1c7ed6', x, y, -1.0, .17));
    const ts = parts.map(p => k.at(p[1]));
    const tM = k.at('snow machine');
    const lm = label(k, 'SNOW MACHINE', '#e03131', .3, 2.6, -1.2, .2);
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [-.1, 1.6, 3.6], look: [-.1, 1.1, -1.2], fov: 60 }, { t: 1, pos: [0, 1.5, 3.1], look: [0, 1.05, -1.2], fov: 60 }]);
    return t => {
      pop(lm, t, tM, ts[0]); ls.forEach((l, i) => pop(l, t, ts[i]));
      owen.set(k.T, merge(t < ts[0] ? { armR: { fwd: 1.2 + Math.sin(k.T * 10) * .2, out: .1 } } : { armR: { fwd: .5 }, armL: { fwd: 1.4, out: .3 } }, { head: { yaw: .2 }, face: { mouth: 'grin', eyes: 'happy', brows: 'focus' } }));
    };
  });

  // 3. I turned it on, and it worked! Snow came out. Lots of snow. Too much snow.
  S.shot('I turned it on', k => {
    k.palette(GARAGE);
    room(k, { w: 8, d: 6, wall: '#dbe4ff', floor: '#adb5bd', tile: 1 });
    const cl = ceiling(k, 10, 8); cl.material = L.mat('#dbe4ff', { emissive: '#dbe4ff', ei: .45 });
    const mc = machine(k, -.9, -1.4, .55);
    const bl = blast(k, mc, 90, 3.4);
    const drift = group(k.world, .6, 0, 0); block(3.2, .5, 2.6, SNOW, { parent: drift, r: .2 }); block(2.0, .45, 1.6, SNOW, { parent: drift, x: .3, y: .45, r: .2 }); fxAll(drift); k.add(drift);
    const owen = k.person('owen', { x: .3, z: .55, face: -.2 });
    const tW = k.at('worked'), tL = k.at('Lots'), tT = k.at('Too much');
    const l1 = label(k, 'IT WORKED!', '#1c7ed6', .1, 2.3, .2, .22), l2 = label(k, 'TOO MUCH!', '#e03131', .1, 2.3, .2, .24);
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [.3, 1.5, 3.6], look: [-.2, 1.1, -.6], fov: 60 }, { t: 1, pos: [.4, 1.6, 4.2], look: [-.1, 1.1, -.6], fov: 62 }]);
    return t => {
      pop(l1, t, tW, tT); pop(l2, t, tT);
      const on = t > k.at('on') ? 1 : 0;
      mc.blades.rotation.z = -k.T * 30 * on;
      bl(k.T, on * (t > tL ? 1.4 : 1));
      const dh = clamp((t - tL) / (k.dur - (tL))); drift.scale.set(1, .02 + dh * 1.0, 1); drift.visible = dh > 0;
      owen.set(k.T, merge(t > tT ? pose.scared() : t > tW ? { armL: { fwd: 2.6, out: .1 }, armR: { fwd: 2.6, out: .1 } } : { armR: { fwd: 1.1 } }, { head: { yaw: -.6 }, face: t > tT ? { mouth: 'scream', eyes: 'wide', brows: 'up' } : { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
    };
  });

  // 4. It snowed on my house. Only my house. The rest of the street was sunny.
  S.shot('It snowed on', k => {
    outdoor(k, DAY, { grass: '#8fd46e' });
    snowHouse(k, 0, -7, { w: 5.4, h: 3.2 });
    for (const [x, w, r] of [[-7.5, '#c8e6c9', '#4db6ac'], [7.5, '#bbdefb', '#7986cb']]) { const h = house({ w: 5, d: 4.5, h: 3, wall: w, roof: r }); h.position.set(x, 0, -7); k.add(h, { col: 'nh' + x }); }
    snowGround(k, 0, -3.6, 7, 4.6, .2, 7);
    const cl = snowCloud(k, 0, 8.2, -7, 6);
    const p = fall(k, 0, -5.5, 7, 6, 8, 260);
    const sun = glow('#fff1a8', 3, .9); sun.position.set(-8, 7, -10); k.add(sun);
    const owen = k.person(OWENW, { x: .3, z: 1.6, face: .25 });
    const lb = label(k, 'ONLY MY HOUSE', '#1c7ed6', 0, 2.6, 1.0, .2);
    k.shadow(0, 0, -2, 14);
    k.cam([{ t: 0, pos: [-.6, 1.6, 7.2], look: [0, 2.6, -4], fov: 60 }, { t: 1, pos: [-.4, 1.5, 6.4], look: [0, 2.3, -4], fov: 60 }]);
    return t => {
      pop(lb, t, k.at('Only my'), k.at('rest of'));
      p.update(k.T);
      owen.set(k.T, merge(t > k.at('sunny') ? pose.shrug() : {}, { head: { yaw: -.2, pitch: -.1 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
    };
  });

  // 5. My neighbors came out in shorts to look. My dad had to shovel the roof in his flip-flops.
  S.shot('My neighbors', k => {
    outdoor(k, DAY, { grass: '#8fd46e' });
    const gar = house({ w: 3.6, d: 4, h: 2.4, wall: '#ffe0b2', roof: '#e57373', flat: true }); gar.position.set(.6, 0, -3.8); k.add(gar, { col: 'garage' });
    const sn = block(3.7, .22, 4.1, SNOW, { x: .6, y: 2.7, z: -3.8, r: .08 }); k.add(sn, { col: 'roofsnow' });
    snowHouse(k, 5.6, -5, { w: 5, h: 3.2, col: 'myhouse' });
    snowGround(k, 2.6, -1.0, 7, 2.4, .2, 8);
    const p = fall(k, 2.6, -3.6, 9, 6, 7, 220);
    const ns = NEIGH.map((s, i) => k.person({ ...s, extras: sunglasses }, { x: -3.0 + i * 1.3, z: -.6, face: .5 }));
    const dad = k.person(DAD, { x: .5, z: -3.6, face: .3, floor: 2.92 });
    const sh = shovel(); inHand(dad, 'R', sh);
    const flk = []; for (let i = 0; i < 10; i++) { const m = box(.12, .12, .12, SNOW, { r: .04, cast: false }); fxAll(m); k.add(m); flk.push({ m, s: i / 10 }); }
    const owen = k.person(OWENW, { x: -1.1, z: 1.2, face: .3 });
    const tD = k.at('My dad');
    const l1 = label(k, 'SHORTS?!', '#e8590c', -2.4, 2.4, -.6, .2), l2 = label(k, 'FLIP-FLOPS', '#1c7ed6', .5, 5.35, -3.6, .22);
    k.shadow(0, 0, -1, 14);
    k.cam([{ t: 0, pos: [-1.6, 1.5, 5.0], look: [-1.8, 1.3, -1], fov: 60 }, { t: .4, pos: [-1.5, 1.5, 5.0], look: [-1.6, 1.4, -1], fov: 60 }, { t: 1, pos: [-.6, 1.8, 6.2], look: [-.1, 2.4, -2.5], fov: 60 }]);
    return t => {
      pop(l1, t, k.at('shorts'), tD); pop(l2, t, k.at('flip-flops'));
      p.update(k.T);
      ns.forEach((n, i) => n.set(k.T, { head: { yaw: .4 - i * .2, pitch: -.15 }, armL: { fwd: .3 }, armR: { fwd: i ? .3 : 1.0, out: .2 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
      const sv = Math.sin(k.T * 5);
      dad.set(k.T, { armR: { fwd: 1.0 + sv * .5, out: .05 }, armL: { fwd: .9 + sv * .5, out: .05 }, torso: { lean: .25 }, floor: 2.92, face: { mouth: 'frown', eyes: 'squint', brows: 'focus' } });
      flk.forEach(o => { const u = (k.T * .9 + o.s) % 1; o.m.position.set(.5 - 1.2 - u * 1.2, 2.9 + Math.sin(u * PI) * .7 - u * u * 2.2, -3.0 + o.s * .5); });
      owen.set(k.T, { head: { yaw: t < tD ? -.6 : .2, pitch: t < tD ? 0 : -.35 }, face: { mouth: 'grin', eyes: 'happy' } });
    };
  });

  // 6. The school bus couldn't even find our door. So I had a snow day. Just me.
  S.shot('The school bus', k => {
    outdoor(k, SNOWY, { grass: '#8fd46e' });
    const mound = group(k.world, 0, 0, -5.5); block(7, 3.6, 5, SNOW, { parent: mound, r: .6 }); block(5, 1.6, 3.6, SNOW, { parent: mound, y: 3.4, r: .5 }); block(1.4, .5, 1.4, '#e57373', { parent: mound, x: 1.6, y: 4.8, r: .1 }); k.add(mound, { col: 'mound' });
    const p = fall(k, 0, -4, 9, 7, 8, 240);
    snowGround(k, 1.0, -1.6, 9, 4.4, .12, 10);
    bus(k, -4.6, -.6, 0);
    const owen = k.person(OWENW, { x: -1.0, z: 1.3, face: -.1 });
    const tS = k.at('snow day'), tJ = k.at('Just me');
    const l0 = label(k, 'DOOR?', '#1b1b22', -2.6, 3.0, -.6, .24), l1 = label(k, 'SNOW DAY!', '#1c7ed6', -.8, 2.3, 1.0, .22), l2 = label(k, 'JUST ME', '#e03131', -.8, 2.3, 1.0, .2);
    k.shadow(0, 0, -1, 14);
    k.cam([{ t: 0, pos: [-2.0, 1.7, 7.0], look: [-2.0, 1.6, -1], fov: 60 }, { t: .45, pos: [-1.8, 1.7, 6.8], look: [-1.8, 1.6, -1], fov: 60 }, { t: 1, pos: [-.8, 1.45, 4.6], look: [-.9, 1.1, -.3], fov: 58 }]);
    return t => {
      pop(l0, t, k.at('find'), tS); pop(l1, t, tS, tJ); pop(l2, t, tJ);
      p.update(k.T);
      owen.set(k.T, merge(t > tS ? pose.cheer(k.T) : { armL: { fwd: .3 }, armR: { fwd: .3 } }, { y: t > tS ? pose.jumpHeight((t - tS) % .7, .7, .25) : 0, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
    };
  });

  // a snowy yard for the kids' scenes
  const yard = (k) => {
    outdoor(k, SNOWY, { grass: '#8fd46e' });
    snowHouse(k, -1, -9, { w: 5.4, h: 3.2 });
    const sg = snowGround(k, 0, -2.4, 16, 9, .12, 9);
    return sg;
  };

  // 7. By lunch, all the kids in town were in my yard. We built snowmen.
  S.shot('By lunch', k => {
    yard(k);
    const p = fall(k, 0, -3, 12, 9, 7, 260);
    const kids = ['#ffd23f', '#40c057', '#ff6b9a', '#7950f2', '#ff922b', '#15aabf'].map((c, i) => kidSpec(i, c));
    const pos = [[-3.4, -2.4], [-2.1, -3.4], [2.0, -3.2], [3.4, -2.2], [-3.6, -4.8], [3.2, -4.6]];
    const ks = kids.map((s, i) => k.person(s, { x: pos[i][0], z: pos[i][1], face: Math.atan2(-pos[i][0], 1 - pos[i][1]) }));
    const sm1 = snowman(k, -1.2, -1.6, { scarf: '#e03131', hat: '#1b1b22', name: 'sm1' }), sm2 = snowman(k, 1.4, -1.8, { scarf: '#1c7ed6', s: .85, name: 'sm2' });
    const owen = k.person(OWENW, { x: .1, z: .4, face: .1 });
    const tB = k.at('built snowmen');
    k.shadow(0, 0, -2, 14);
    k.cam([{ t: 0, pos: [0, 2.0, 6.0], look: [0, 1.1, -2], fov: 60 }, { t: 1, pos: [.1, 1.7, 5.0], look: [0, 1.0, -1.5], fov: 60 }]);
    return t => {
      p.update(k.T);
      const g = clamp((t - tB + .4) / .6); sm1.scale.setScalar(.2 + .8 * ease.back(g)); sm2.scale.setScalar(.2 + .8 * ease.back(clamp((t - tB) / .6)));
      ks.forEach((q, i) => q.set(k.T, merge(t < tB ? pose.walk(k.T * 6 + i, .3) : pose.wave(k.T + i, i % 2 ? 'L' : 'R'), { face: { mouth: 'grin', eyes: 'happy' } })));
      owen.set(k.T, merge(pose.wave(k.T, 'R'), { face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 8. We had a giant snowball fight. We made a sledding hill right by the mailbox.
  S.shot('We had a giant', k => {
    yard(k);
    const p = fall(k, 0, -3, 12, 9, 7, 220);
    const fort = group(k.world, 1.6, 0, -1.6); for (let i = 0; i < 4; i++) block(.6, .5, .5, SNOW, { parent: fort, x: -.9 + i * .6, r: .15 }); block(.6, .45, .5, SNOW, { parent: fort, x: -.6, y: .5, r: .15 }); block(.6, .45, .5, SNOW, { parent: fort, x: .6, y: .5, r: .15 }); k.add(fort, { col: 'fort' });
    const a = k.person(kidSpec(0, '#ffd23f'), { x: 1.1, z: -2.85, face: -.5 }), b = k.person(kidSpec(1, '#40c057'), { x: 2.3, z: -2.6, face: -.6 });
    const hill = group(k.world, -3.0, 0, -4.2); const hm = block(3.8, .4, 2.0, SNOW, { parent: hill, r: .1 }); hill.rotation.z = -.35; block(1.6, 1.4, 2.0, SNOW, { parent: k.world, x: -1.4, z: -4.2, r: .3 }); fxAll(hill); k.add(hill);
    const mb = mailbox(); mb.position.set(-.1, 0, -3.0); k.add(mb, { col: 'mailbox' });
    const sk = k.person(kidSpec(2, '#ff6b9a'), { x: -2, z: -4.2, face: -PI / 2 });
    const sled = group(); block(.9, .1, .5, '#e03131', { parent: sled }); fxAll(sled); k.add(sled);
    const owen = k.person(OWENW, { x: -.7, z: .5, face: .7 });
    const bs = balls(k, 6);
    const tS = k.at('sledding');
    const lb = label(k, 'SNOWBALL FIGHT!', '#1c7ed6', .2, 2.4, -.8, .2);
    k.shadow(0, 0, -2, 14);
    k.cam([{ t: 0, pos: [.4, 1.6, 4.6], look: [.2, 1.1, -1.4], fov: 60 }, { t: 1, pos: [-.6, 1.6, 4.8], look: [-.8, 1.0, -2.0], fov: 60 }]);
    return t => {
      pop(lb, t, k.at('snowball'), tS);
      p.update(k.T);
      const o = owen.root.position;
      bs.forEach((m, i) => { const u = ((k.T * .9) + i / 6) % 1; if (i % 2) arc(m, [o.x + .35, 1.3, o.z], [1.6 + (i % 3) * .3, 1.4, -2.3], u, .6); else arc(m, [1.6 + (i % 3) * .3, 1.4, -2.3], [o.x + .6, 1.2, o.z + .3], u, .6); });
      const th = Math.sin(k.T * 7);
      owen.set(k.T, merge({ armR: { fwd: 1.8 + th * .9, out: .1 }, armL: { fwd: .4 } }, { head: { yaw: -.5 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
      a.set(k.T, { armL: { fwd: 1.8 - th * .9, out: .1 }, armR: { fwd: .3 }, face: { mouth: 'grin', eyes: 'happy' } });
      b.set(k.T, { armR: { fwd: 2.2 + th * .5, out: .1 }, face: { mouth: 'o', eyes: 'wide' } });
      const su = clamp((t - tS + .3) / 1.4); const sx = lerp(-1.8, -4.6, ease.in(su)), sy = lerp(1.2, .05, su);
      sk.root.position.set(sx, 0, -4.2); sled.position.set(sx, sy, -4.2); sled.rotation.z = su < 1 ? -.35 : 0;
      sk.set(k.T, merge(pose.sit(), { ground: false, y: sy + .1, armL: { fwd: 1.2 }, armR: { fwd: 1.2 }, face: { mouth: 'scream', eyes: 'happy', brows: 'up' } }));
    };
  });

  // 9. Now every kid in town comes to my house in winter.
  S.shot('Now every kid', k => {
    yard(k);
    const p = fall(k, 0, -3, 14, 10, 8, 280);
    const n = 9; const ks = [];
    for (let i = 0; i < n; i++) { const x = -4 + (i % 5) * 2, z = -2.4 - Math.floor(i / 5) * 1.6 - (i % 2) * .3; ks.push(k.person(kidSpec(i, ['#ffd23f', '#40c057', '#ff6b9a', '#7950f2', '#ff922b', '#15aabf'][i % 6]), { x, z, face: Math.atan2(-x, 4 - z) * .5 })); }
    const owen = k.person(OWENW, { x: 0, z: .5, face: 0 });
    const lb = label(k, 'SNOW DAY HQ', '#1c7ed6', 0, 2.4, .2, .22);
    k.shadow(0, 0, -2, 14);
    k.cam([{ t: 0, pos: [0, 2.1, 6.2], look: [0, 1.2, -1.5], fov: 60 }, { t: 1, pos: [0, 1.8, 5.2], look: [0, 1.1, -1.5], fov: 60 }]);
    return t => {
      pop(lb, t, k.at('my house'));
      p.update(k.T);
      ks.forEach((q, i) => q.set(k.T, merge({ armL: { fwd: 2.6 + Math.sin(k.T * 8 + i) * .2, out: .05 }, armR: { fwd: 2.6 - Math.sin(k.T * 8 + i) * .2, out: .05 } }, { y: pose.jumpHeight((k.T + i * .3) % .8, .8, .2), face: { mouth: 'grin', eyes: 'happy' } })));
      owen.set(k.T, merge(pose.armsOut(1.2), { face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
    };
  });

  // 10. My mom says the machine stays in the garage. But she turns it on every Saturday.
  S.shot('My mom says', k => {
    k.palette(GARAGE);
    room(k, { w: 8, d: 6, wall: '#dbe4ff', floor: '#adb5bd', tile: 1 });
    const cl = ceiling(k, 10, 8); cl.material = L.mat('#dbe4ff', { emissive: '#dbe4ff', ei: .45 });
    const mc = machine(k, -.15, -1.6, 0);
    const bl = blast(k, mc, 60, 2.6);
    const mom = k.person(MOM, { x: 1.1, z: -1.1, face: -.7 });
    const owen = k.person('owen', { x: -.85, z: .1, face: .5 });
    const cal = group(k.world, 1.7, 2.1, -2.95); box(.8, .9, .03, '#ffffff', { parent: cal, r: .01 }); box(.8, .18, .035, '#e03131', { parent: cal, y: .36, r: 0 }); box(.16, .14, .04, '#1c7ed6', { parent: cal, x: .26, y: -.25, r: 0 }); fxAll(cal); k.add(cal);
    const tB = k.at('But she'), tO = k.at('turns it on'), tSa = k.at('Saturday');
    const l1 = label(k, 'GARAGE ONLY.', '#495057', .5, 2.6, -1.2, .18), l2 = label(k, 'SATURDAY!', '#1c7ed6', .3, 2.6, -1.2, .24);
    const p = fall(k, 0, -.8, 4, 3, 3.6, 120);
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [0, 1.5, 3.9], look: [0, 1.1, -1.0], fov: 60 }, { t: 1, pos: [0, 1.45, 3.4], look: [0, 1.1, -1.0], fov: 60 }]);
    return t => {
      pop(l1, t, .2, tB); pop(l2, t, tSa);
      const on = t > tO + .2 ? 1 : 0;
      mc.blades.rotation.z = -k.T * 30 * on; bl(k.T, on); p.visible = t > tSa; p.update(k.T);
      mom.set(k.T, merge(t < tB ? { armR: { fwd: 2.4, out: .1 }, face: { mouth: 'flat', eyes: 'open', brows: 'down' } } : t < tO + .3 ? { armR: { fwd: 1.2, out: .05 }, face: { mouth: 'smile', eyes: 'squint', brows: 'up' } } : merge(pose.cheer(k.T), { face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }), { head: { yaw: t < tB ? .3 : 0 } }));
      owen.set(k.T, merge(t > tO + .3 ? { armL: { fwd: 2.6, out: .1 }, armR: { fwd: 2.6, out: .1 } } : {}, { head: { yaw: .4 }, face: t > tO ? { mouth: 'grin', eyes: 'happy', brows: 'up' } : { mouth: 'frown', brows: 'sad' } }));
    };
  });

  S.music([{ at: 0, mood: 'sad' }, { at: 'So I built', mood: 'bouncy' }, { at: 'It snowed on', mood: 'comedy' }, { at: 'By lunch', mood: 'party' }, { at: 'My mom says', mood: 'sweet' }]);
  S.sfx('wind', 'never snows', { gain: .3 });
  S.sfx('schoolbell', 'school', { gain: .4 });
  S.sfx('clunk', 'old fan', { gain: .4 });
  S.sfx('ice', 'ice cubes', { gain: .5 });
  S.sfx('machine', 'turned it on', { gain: .5 });
  S.sfx('whoosh', 'Snow came', { gain: .5 });
  S.sfx('freeze', 'Too much', { gain: .5 });
  S.sfx('chime', 'Only my', { gain: .4 });
  S.sfx('gasp', 'shorts', { gain: .4 });
  S.sfx('honk', 'school bus', { gain: .5 });
  S.sfx('tada', 'snow day', { gain: .5 });
  S.sfx('pop', 'built snowmen', { gain: .5 });
  S.sfx('splat', 'snowball', { gain: .5 });
  S.sfx('slidedown', 'sledding', { gain: .5 });
  S.sfx('chime2', 'every kid', { gain: .4 });
  S.sfx('machine', 'turns it on', { gain: .4 });
}
