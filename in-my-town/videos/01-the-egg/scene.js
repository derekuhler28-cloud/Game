// 01 The Egg — Milo can hear what's inside every egg. Except his own.
export default function (S, L) {
  const { THREE, box, block, group, mat, ease, span, lerp, clamp, PI, pose, merge, walkPath, ground, house, building, tree, egg, text3D,
    beam, glow, waves, burst, precip, dragon, bird, quadruped, frog, room, crowd, carry, CARRY, street, reveal, headSide, table, chair,
    crib, bed, lamp, earEgg, bunting, partyLights, cake, sign, zzz, pointLight, fence, streetlight, townsperson, noise1, rng } = L;

  // ---------- palettes ----------
  const DAY = { top: '#58b4ff', mid: '#c4e8ff', bot: '#fff1d6', sun: { color: '#fff1d8', i: 2.5, dir: [.6, 1, .7] }, hemi: { sky: '#ffffff', ground: '#a7c48f', i: 1.1 }, fog: ['#d2ecff', 35, 170] };
  const INDOOR = { top: '#fff7ea', mid: '#fdf1e2', bot: '#fdf1e2', sun: { color: '#fff3e0', i: 1.6, dir: [.35, 1, .9] }, hemi: { sky: '#ffffff', ground: '#c9b398', i: .95 }, fog: ['#fdf1e2', 40, 120], fill: .3, exposure: .95 };
  const NIGHT = { top: '#070b26', mid: '#1f2a66', bot: '#33285a', stars: 1, sun: { color: '#a9b8ff', i: .8, dir: [-.5, 1, .6] }, hemi: { sky: '#6b7bd6', ground: '#2b2542', i: .75 }, fog: ['#1f2a66', 28, 120], exposure: 1.2, fill: .25 };
  S.palette = DAY;

  // ---------- cast ----------
  const MILO = S.cast('milo', { age: 'teen', skin: '#eab48c', hair: { style: 'messy', color: '#6b4226' }, top: { type: 'hoodie', color: '#2fb36b' }, pants: '#34446b', shoes: '#f4f4f4', speaker: 'milo', talk: false });
  const MILO5 = { ...MILO, name: 'milo5', age: 'small' };
  const MILO1 = { ...MILO, name: 'milo1', age: 'baby', hair: { style: 'short', color: '#6b4226' }, top: { type: 'tshirt', color: '#8be0b0' } };
  const SAM = S.cast('sam', { age: 'teen', skin: '#8d5a3b', hair: { style: 'short', color: '#1d1410' }, hat: 'cap', hatColor: '#ff7043', top: { type: 'stripes', color: '#3f7be0', stripe: '#ffffff' }, pants: '#2c2c34', speaker: 'friend' });
  const DAD = S.cast('dad', { age: 'adult', skin: '#eab48c', hair: { style: 'short', color: '#5a3a22', mustache: true }, top: { type: 'tshirt', color: '#f0a63a' }, pants: '#4e5d7a', shoes: '#8a4b2a' });
  const MOM = S.cast('mom', { age: 'adult', skin: '#eab48c', hair: { style: 'bun', color: '#7a4a2a' }, top: { type: 'dress', color: '#e86a8f' }, pants: '#e86a8f', shoes: '#8a4b2a' });
  const SIS = S.cast('sis', { age: 'teen', skin: '#eab48c', hair: { style: 'long', color: '#6b4226' }, top: { type: 'sweater', color: '#7fc8ff' }, pants: '#3b4f86' });
  const NURSE = S.cast('nurse', { age: 'adult', skin: '#c98d63', hair: { style: 'bun', color: '#1d1410' }, hat: 'nurse', top: { type: 'nurse', color: '#25b5a5' }, pants: '#25b5a5', shoes: '#ffffff' });
  const WAVE = '#6ff3ff', GOLD = '#ffcc33';
  const EGG_C = '#efe6d2';
  const myEgg = (s = .5) => egg(EGG_C, s, { spots: '#c9b08a', seed: 9 });

  // ---------- helpers ----------
  const shelfRow = (k, x, z, n, seed) => {
    const R = rng(seed);
    k.add(block(n * .62 + .3, .6, 1.3, '#f6f0ff', { x, z }), { col: 'shelf' });
    k.add(block(n * .62 + .3, 1.0, .6, '#e9e0ff', { x, z: z - .35 }), { col: 'shelf' });
    const cols = ['#f4ead8', '#dcefff', '#ffe1ec', '#e8ffd9', '#fff4c2', '#efe0ff'];
    for (let i = 0; i < n; i++) {
      const e1 = egg(R.pick(cols), .34, { spots: R() < .5 ? '#c9b08a' : null, seed: i }); e1.position.set(x - n * .31 + .31 + i * .62, .6, z + .3); k.add(e1);
      const e2 = egg(R.pick(cols), .34, { spots: R() < .5 ? '#a8c4e8' : null, seed: i + 50 }); e2.position.set(x - n * .31 + .31 + i * .62, 1.0, z - .35); k.add(e2);
      if (i % 2 === 0) { const g = glow('#ffcf7a', .9, .35); g.position.set(e1.position.x, 1.05, z + .3); k.add(g); }
    }
    for (let i = 0; i < n; i += 2) k.add(box(.5, .06, .3, '#ffb35c', { x: x - n * .31 + .31 + i * .62, y: 2.6, z: z + .2, m: { emissive: '#ffb35c', ei: 1.2 } }));
  };
  const clockPole = (k, x, z) => {
    k.add(block(.3, 4.5, .3, '#3c4250', { x, z }), { col: 'clock' });
    const face = group(k.world, x, 4.9, z);
    box(1.6, 1.6, .4, '#3c4250', { parent: face, col: 'clock' });
    box(1.35, 1.35, .05, '#fff8e1', { parent: face, z: .2, m: { emissive: '#fff1c0', ei: .6 } });
    for (let i = 0; i < 12; i++) box(.06, .14, .03, '#333', { parent: face, x: Math.sin(i / 12 * PI * 2) * .55, y: Math.cos(i / 12 * PI * 2) * .55, z: .24, rz: -i / 12 * PI * 2, r: 0 });
    const hh = group(face, 0, 0, .25), mm = group(face, 0, 0, .27);
    box(.08, .38, .03, '#222', { parent: hh, y: .17, r: 0 }); box(.06, .56, .03, '#c0272d', { parent: mm, y: .26, r: 0 });
    return { hh, mm, face };
  };
  const yard = (k, night, trees = true) => {
    ground(k, night ? '#3f6b47' : '#7cc96b', { tile: 3 });
    const h = house({ w: 6, d: 5, h: 3.2, wall: '#ffd9a8', roof: '#d9534f', lit: night ? 1.4 : 0 });
    h.position.set(0, 0, -9); k.add(h, { col: 'house' });
    const f = fence(18, night ? '#c9c9d9' : '#ffffff'); f.position.set(0, 0, -12.5); k.add(f, { col: 'fence' });
    // neighbours around the main house
    for (const [x, z, ry, sd] of [[-15, -10, .25, 1], [15, -10, -.25, 2], [-8, -21, .1, 3], [8, -21, -.1, 4], [0, -24, 0, 5], [-21, -3, .9, 6], [21, -3, -.9, 7]]) { const n = L.lowHouse(sd + 40, night); n.position.set(x, 0, z); n.rotation.y = ry; k.add(n, { col: 'nbr' + sd }); }
    if (trees) for (const [x, z, s] of [[-7, -10, 1], [7.5, -9, 2], [-9, -4, 3]]) { const t = tree({ h: 3.2, seed: s }); t.position.set(x, 0, z); k.add(t, { col: 'tree' }); }
    return h;
  };
  const pedestal = (k, x, z, h = 1.1, c = '#8e6bd6') => {
    k.add(block(.8, h - .12, .8, c, { x, z }), { col: 'pedestal' });
    k.add(block(.7, .12, .7, '#ff6b9a', { x, y: h - .12, z }), { col: 'pedestal' });
    return h;
  };
  // crack lines on the front of an egg mesh made with egg(c, es)
  const crack = (mesh, es, n, color = '#3a2a1a', glowIt = false) => {
    const g = group(mesh, 0, 0, 0);
    const H = 1.24 * es, R = .5 * es;
    const pts = [[0, .3], [.12, .4], [-.06, .5], [.14, .6], [0, .7], [.1, .8]];
    for (let i = 0; i < Math.min(n, pts.length - 1); i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const X0 = x0 * R, Y0 = y0 * H, X1 = x1 * R, Y1 = y1 * H;
      const len = Math.hypot(X1 - X0, Y1 - Y0);
      const zr = Math.sin(((Y0 + Y1) / 2) / H * Math.PI) * R * (1 - .18 * ((Y0 + Y1) / 2 / H)) * .97;
      const m = box(.022 * es / .5, len + .01, .025, color, { parent: g, x: (X0 + X1) / 2, y: (Y0 + Y1) / 2, z: zr, rz: -Math.atan2(X1 - X0, Y1 - Y0), r: 0, cast: false, m: glowIt ? { emissive: GOLD, ei: 2.5 } : {} });
      m.userData.fx = true;
    }
    return g;
  };

  // ================= SHOTS =================

  // 0. In my town, every baby gets an egg.
  S.shot('In my town', k => {
    k.palette(INDOOR);
    room(k, { w: 16, d: 11, h: 4.5, floor: '#cfeee2', wall: '#fff4e4', window: [4, 2.6] });
    shelfRow(k, -2, -3.2, 9, 1); shelfRow(k, -2, -.4, 9, 2);
    k.add(sign('NURSERY', 3, .7, '#ff8fb1', '#ffffff'), {}).position.set(-2, 3.4, -5.3);
    const n = k.person('nurse', { x: 3.0, z: 1.2, face: -PI / 2 });
    const e = myEgg(.5); carry(n, e);
    const m = k.person('milo', { x: -.6, z: 2.0, face: .7 });
    k.shadow(0, 0, -1, 10);
    k.cam([{ pos: [-.7, 2.2, 5.6], look: [.2, 1.2, -1.2], fov: 50 }, { pos: [-.3, 2.0, 5.4], look: [.4, 1.1, -1.0], fov: 50 }]);
    return t => { const w = walkPath(n, [[3.0, 1.2], [1.1, 1.2]], t, .2, 2.4); n.set(k.T, merge(w.moving ? pose.walk(w.phase, .35) : {}, CARRY, { face: { mouth: 'smile' } })); m.set(k.T, { head: { yaw: .3 }, face: { mouth: 'smile', eyes: 'happy' } }); };
  });

  // 1. The nurse hands it to you before your mom even holds you.
  S.shot('The nurse hands', k => {
    k.palette(INDOOR);
    room(k, { w: 12, d: 9, h: 4.2, floor: '#cfeee2', wall: '#e8f6ff', window: [-3, 2.5] });
    const b = bed('#ff9fbf'); b.position.set(-1.8, 0, -2.4); k.add(b, { col: 'bed' });
    const mom = k.person('mom', { x: -1.8, z: -2.55, face: 0, floor: .605 });
    const c = crib(); c.position.set(.4, 0, 0); k.add(c, { col: 'crib' });
    const baby = k.person({ ...MILO1, name: 'baby' }, { x: .4, z: 0, face: 0, floor: .851 });
    const nurse = k.person('nurse', { x: 2.05, z: .7, face: -PI / 2 });
    const e = myEgg(.42); const held = nurse.hold(e, 'R');
    e.rotation.x = 0;
    k.shadow(0, 0, -1, 8);
    k.cam([{ pos: [1.4, 2.0, 6.8], look: [.3, 1.2, -.4], fov: 42 }, { pos: [.6, 1.9, 5.8], look: [-.2, 1.25, -.8], fov: 42 }]);
    const tMom = k.at('before your mom');
    return t => {
      nurse.set(k.T, { armR: { fwd: 1.45, out: 0 }, head: { pitch: .25 }, face: { mouth: 'smile' } });
      baby.set(k.T, merge(pose.cheer(k.T), { face: { mouth: 'grin', eyes: 'happy' } }));
      const reach = span(t, tMom - .3, tMom + .4, ease.out);
      mom.set(k.T, merge(pose.sit(), { armL: { fwd: .6 + .7 * reach, out: .1 }, armR: { fwd: .6 + .7 * reach, out: .1 }, face: { mouth: reach > .3 ? 'o' : 'smile', brows: reach > .3 ? 'worried' : 'neutral' } }));
    };
  });

  // 2. You keep it warm for eighteen years.
  S.shot('You keep it warm', k => {
    k.palette(INDOOR);
    room(k, { w: 10, d: 8, h: 4, floor: '#c79f78', wall: '#bfe3ff', window: [2.5, 2.4] });
    const tb = table(1, .8, .7, '#f2a65a'); tb.position.set(1, 0, -.6); k.add(tb, { col: 'table' });
    k.add(block(.6, .12, .6, '#ff8fb1', { x: 1, y: .7, z: -.6 }), { col: 'table' });
    const e = myEgg(.5); e.position.set(1, .82, -.6); k.add(e, { col: 'egg' });
    const lmp = lamp(true); lmp.position.set(1.9, 0, -2.2); k.add(lmp, { col: 'lamp' });
    const gl = glow('#ffb347', 2.2, .5); gl.position.set(1, 1.2, -.5); k.add(gl);
    const l = k.light(pointLight('#ffb347', 3, 5)); l.position.set(1, 1.8, .2);
    const ages = [k.person(MILO1, { x: -.3, z: -.4 }), k.person(MILO5, { x: -.3, z: -.4 }), k.person(MILO, { x: -.3, z: -.4 })];
    const nums = ['1', '5', '17'].map((s, i) => { const t = text3D(s, .5, '#ffffff', { ei: .3 }); k.add(t); t.traverse(m => m.userData.fx = true); return t; });
    k.shadow(0, 0, 0, 6);
    k.cam([{ pos: [.4, 1.5, 4.8], look: [.4, 1, -.5], fov: 42 }, { pos: [.4, 1.7, 4.2], look: [.4, 1.1, -.5], fov: 42 }]);
    return t => {
      const i = Math.min(2, Math.floor(t / (k.dur / 3)));
      const lt = t - i * k.dur / 3;
      ages.forEach((p, j) => { p.root.visible = j === i; });
      const p = ages[i];
      const s = ease.back(clamp(lt / .25));
      p.root.scale.setScalar(Math.max(.01, s));
      p.set(k.T, { head: { yaw: .35, pitch: .1 }, face: { mouth: 'smile', eyes: 'happy' } });
      nums.forEach((n, j) => { n.visible = j === i; n.position.set(-.3, (i === 0 ? 1.05 : i === 1 ? 1.45 : 2.0), -.4); n.scale.setScalar(Math.max(.01, s)); });
    };
  });

  // 3. And on your eighteenth birthday, it hatches.
  S.shot('And on your eighteenth', k => {
    k.palette(DAY);
    yard(k, false);
    const girl = k.person(townsperson(41, { age: 'teen', girl: true, hat: 'party', spec: { hatColor: '#ff5fa2' } }), { x: .4, z: 0 });
    const milo3 = k.person('milo', { x: -.68, z: .6, face: .7 });
    const e = egg('#ffe3f0', .5, { spots: '#ff8fb1', seed: 3 });
    const cg = carry(girl, e);
    const b = burst({ n: 40, colors: ['#ffe3f0', '#fff6a8', '#ff8fb1'], speed: 3.5, seed: 4 }); k.add(b);
    const chick = bird('bird', { color: '#ffd84d' }); k.add(chick.root);
    const gl = glow('#fff1a8', 3, 0); k.add(gl);
    const tH = k.at('hatches');
    const cr = crack(e.userData.mesh, .5, 6);
    k.shadow(0, 0, 0, 6);
    k.cam([{ pos: [-.1, 2.4, 4.0], look: [-.05, 1.4, 0], fov: 44 }, { pos: [-.1, 2.3, 3.5], look: [-.05, 1.45, 0], fov: 44 }]);
    return t => {
      const hatched = t >= tH;
      milo3.set(k.T, { head: { yaw: .2, pitch: .25 }, face: hatched ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'o', brows: 'up' } });
      e.visible = !hatched;
      const sh = t > .3 && !hatched ? Math.abs(Math.sin(t * 30)) * .02 * span(t, .3, tH) : 0;
      e.position.y = e.userData.baseY ??= e.position.y; e.position.y = e.userData.baseY + sh;
      cr.visible = t > tH - 1;
      girl.set(k.T, merge(CARRY, { face: hatched ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'o', eyes: 'wide', brows: 'up' } }));
      girl.root.updateMatrixWorld(true);
      const wp = new THREE.Vector3(); e.getWorldPosition(wp);
      b.position.set(wp.x, wp.y + .3, wp.z); b.update(t - tH);
      gl.position.set(wp.x, wp.y + .3, wp.z + .2); gl.material.opacity = hatched ? Math.max(0, 1 - (t - tH) / .8) : 0;
      chick.root.visible = hatched;
      const ft = Math.max(0, t - tH);
      chick.root.position.set(wp.x + ft * 1.2, wp.y + .5 + ft * 1.4, wp.z + .1);
      chick.root.rotation.y = .3;
      chick.set(k.T, { ground: false, y: wp.y + .5 + ft * .9, flap: true });
    };
  });

  // 4. Most people get a Common. My dad got a chicken.
  S.shot('Most people get', k => {
    k.palette(DAY);
    ground(k, '#7cc96b', { tile: 3 });
    street(k, { n: 3, z: -10, seed: 4 });
    const r = reveal(k, '#8d93a3', 'COMMON', -.4, -2.6, { size: .42, ty: 2.7 });
    const dad = k.person('dad', { x: -.4, z: -1, face: .2 });
    const m4 = k.person('milo', { x: 1.25, z: .7, face: -.9 });
    const chick = bird('chicken'); chick.place(.7, -.4, -.5); k.add(chick.root);
    k.shadow(0, 0, -1, 7);
    const tD = k.at('My dad');
    k.cam([{ t: 0, pos: [.3, 2.2, 5.6], look: [.1, 2.4, -1.4], fov: 50 }, { t: tD / k.dur, pos: [.4, 2.1, 5.6], look: [.2, 2.0, -1.4], fov: 50 }, { t: 1, pos: [.9, 1.6, 5.0], look: [.3, 1.0, -.8], fov: 50 }]);
    return t => {
      r.update(t);
      m4.set(k.T, { head: { pitch: t < tD ? -.3 : 0 }, face: { mouth: 'smile', eyes: t > tD ? 'happy' : 'open' } });
      dad.set(k.T, merge(t > tD ? { armR: { fwd: 1.55, out: .1 } } : {}, { face: { mouth: 'grin', eyes: t > tD ? 'happy' : 'open' } }));
      chick.set(k.T, { pitch: Math.max(0, Math.sin(k.T * 5)) * .5 });
    };
  });

  // 5. Some get a Rare. My sister got a fox made of ice.
  S.shot('Some get a Rare', k => {
    k.palette({ ...DAY, top: '#4aa8ff' });
    ground(k, '#86cf74', { tile: 3 });
    street(k, { n: 3, z: -10, seed: 7, x: 3 });
    const r = reveal(k, '#3fa7ff', 'RARE', 0, -2.6, { size: .55, ty: 2.7 });
    const sis = k.person('sis', { x: -.45, z: -1, face: .25 });
    const m5 = k.person('milo', { x: -1.15, z: .95, face: .9 });
    const fox = quadruped('fox', { look: 'ice', name: 'icefox' }); fox.place(.75, -.6, -.6); k.add(fox.root);
    const snow = precip({ n: 70, area: [5, 4.5, 3], kind: 'snow', color: '#dff6ff', glow: true, size: .06, speed: .5 }); snow.position.set(0, 0, -.8); k.add(snow);
    const fl = k.light(pointLight('#7fd6ff', 4, 4)); fl.position.set(.8, 1, .2);
    k.shadow(0, 0, -1, 7);
    const tS = k.at('My sister');
    k.cam([{ t: 0, pos: [-.4, 2.2, 5.6], look: [-.2, 2.4, -1.4], fov: 50 }, { t: tS / k.dur, pos: [-.4, 2.1, 5.6], look: [-.2, 2.0, -1.4], fov: 50 }, { t: 1, pos: [-.3, 1.6, 4.8], look: [-.2, 1.0, -.8], fov: 50 }]);
    return t => {
      r.update(t); snow.update(t);
      m5.set(k.T, merge(t > tS ? { armL: { out: 1.2, fwd: .2 } } : {}, { face: { mouth: t > tS ? 'o' : 'smile', brows: 'up' } }));
      sis.set(k.T, merge(t > tS ? pose.cheer(k.T) : {}, { face: { mouth: 'grin', eyes: 'happy' } }));
      fox.set(k.T, { wag: 6, yaw: -.3 });
    };
  });

  // 6. One in a thousand gets an Epic.
  S.shot('One in a thousand', k => {
    k.palette({ ...DAY, top: '#6a5cff', mid: '#c9b8ff', sun: { color: '#f0e0ff', i: 2.2, dir: [.6, 1, .7] } });
    ground(k, '#7cc96b', { tile: 3 });
    const r = reveal(k, '#b04dff', 'EPIC', 0, -2.8, { size: .6, ty: 3.0, w: 1.8 });
    const boy = k.person(townsperson(77, { age: 'teen', girl: false }), { x: -.6, z: -1.1, face: .3 });
    const m6 = k.person('milo', { x: 1.2, z: 1.2, face: -1.0 });
    const wolf = quadruped('wolf', { color: '#8a4dff', color2: '#e3c8ff', name: 'epicwolf' }); wolf.place(.8, -.9, -.4); k.add(wolf.root);
    wolf.root.traverse(m => { if (m.isMesh && m.material.color && m.material.color.getHexString() === '8a4dff') m.material = mat('#8a4dff', { emissive: '#6a1dff', ei: .45 }); });
    const sp = burst({ n: 40, colors: ['#e3b8ff', '#b04dff'], glow: true, speed: 2.4, gravity: -.5, life: 3, seed: 9 }); sp.position.set(0, .3, -1.3); k.add(sp);
    k.shadow(0, 0, -1, 7);
    k.cam([{ pos: [-.4, .6, 5.2], look: [.8, 1.7, -1], fov: 52 }, { pos: [.3, .7, 4.8], look: [.8, 1.9, -1], fov: 52 }]);
    return t => { r.update(t); sp.update(t); m6.set(k.T, { head: { pitch: -.2 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } }); boy.set(k.T, merge(pose.point('R', .5), { face: { mouth: 'open', eyes: 'wide', brows: 'up' } })); wolf.set(k.T, { pitch: -.4, wag: 4 }); };
  });

  // 7. And a Legendary? Nobody's seen one in a hundred years.
  S.shot('And a Legendary', k => {
    k.palette({ top: '#120c22', mid: '#2a1d3d', bot: '#2a1d3d', sun: { color: '#ffd98a', i: 1.0, dir: [.2, 1, .4] }, hemi: { sky: '#7a6aa0', ground: '#2a2036', i: .55 }, fog: ['#1c142c', 8, 30], fill: .15 });
    room(k, { w: 10, d: 8, h: 6, floor: '#4a3a5a', wall: '#3a2d4a', sides: true });
    k.add(block(1.4, 1.2, 1.4, '#c9a24a', { z: -1, m: { metal: .5, rough: .4 } }), { col: 'pedestal' });
    k.add(block(1.6, .15, 1.6, '#e2c56a', { y: 1.2, z: -1, m: { metal: .5, rough: .35 } }), { col: 'pedestal' });
    k.add(box(1.2, 1.4, 1.2, '#cfefff', { y: 2.05, z: -1, m: { opacity: .18, rough: .05 }, cast: false }));
    const gl = glow(GOLD, 2.6, .55); gl.position.set(0, 1.9, -1); k.add(gl);
    const q = text3D('?', .9, GOLD, { ei: 1.2 }); q.position.set(0, 1.5, -1); k.add(q); q.traverse(m => m.userData.fx = true);
    const lab = text3D('LEGENDARY', .3, GOLD, { ei: .9 }); lab.position.set(0, 3.4, -1.6); k.add(lab); lab.traverse(m => m.userData.fx = true);
    const bm = beam('#ffe39a', 7, 1.6, .12); bm.position.set(0, 0, -1); k.add(bm);
    // cobweb + dust
    for (let i = 0; i < 6; i++) k.add(box(.02, .9, .02, '#d8d8e8', { x: .7 - i * .03, y: 2.4 - i * .05, z: -.38, rz: .5 + i * .18, r: 0, m: { opacity: .5 }, cast: false }));
    const dust = precip({ n: 90, area: [3, 4, 3], kind: 'snow', color: '#ffe8b0', glow: true, size: .03, speed: .15 }); dust.position.set(0, .2, -1); k.add(dust);
    const l = k.light(pointLight('#ffd27a', 5, 7)); l.position.set(0, 3.5, 0);
    const m7 = k.person('milo', { x: .85, z: .7, face: PI + .6 });
    k.shadow(0, 0, -1, 5);
    const tN = k.at("Nobody's");
    k.cam([{ pos: [.3, 2.2, 5.0], look: [.2, 2.0, -1], fov: 48 }, { pos: [.3, 2.0, 3.9], look: [.25, 1.8, -1], fov: 48 }]);
    return t => { dust.update(t); m7.set(k.T, { head: { pitch: -.15 }, face: { mouth: 'o', eyes: 'wide' } }); q.rotation.y = t * 1.2; lab.scale.setScalar(Math.max(.01, ease.back(clamp(t / .35)))); q.visible = t < tN + .4 || Math.sin(t * 12) > 0; };
  });

  // 8. But I'm a little different. I can hear the eggs.
  S.shot("But I'm a little", k => {
    k.palette(DAY);
    ground(k, '#7cc96b', { tile: 3 });
    street(k, { n: 3, z: -11, seed: 12 });
    const m = k.person('milo', { x: 0, z: 0 }); m.talkEnabled = true;
    const tb = table(3, .9, .9, '#c98d5a'); tb.position.set(1.6, 0, -2.6); k.add(tb, { col: 'stall' });
    const eggs = [];
    for (let i = 0; i < 4; i++) { const e = egg(['#f4ead8', '#dcefff', '#ffe1ec', '#e8ffd9'][i], .32, { spots: '#b8a080', seed: i }); e.position.set(.6 + i * .66, .9, -2.6); k.add(e); eggs.push(e); }
    const wv = eggs.map(e => { const w = waves(WAVE, { n: 3, size: 1.2, period: 1.1 }); w.position.set(e.position.x, 1.2, -2.2); k.add(w); return w; });
    const wl = waves(WAVE, { n: 4, size: 1.0, period: .9 }), wr = waves(WAVE, { n: 4, size: 1.0, period: .9 });
    k.add(wl); k.add(wr);
    const tH = k.at('I can hear');
    k.shadow(0, 0, -1, 7);
    k.cam([{ pos: [.2, 1.7, 3.2], look: [.2, 1.5, 0], fov: 42 }, { pos: [.1, 1.75, 2.4], look: [.1, 1.55, 0], fov: 42 }]);
    return t => {
      const on = span(t, tH - .1, tH + .3);
      m.set(k.T, { head: { yaw: t > tH ? .25 : 0 }, face: { mouth: 'smile', eyes: t > tH ? 'wide' : 'open', brows: t > tH ? 'up' : 'neutral' } });
      wv.forEach(w => w.update(k.T, on * .8));
      const hs = headSide(m, 1), hl = headSide(m, -1);
      wr.position.set(hs.x + .25, (hs.yMin + hs.yMax) / 2, 0); wr.rotation.y = PI / 2; wr.update(k.T, on);
      wl.position.set(hl.x - .25, (hl.yMin + hl.yMax) / 2, 0); wl.rotation.y = PI / 2; wl.update(k.T, on);
    };
  });

  // 9. Since I was five, I could put my ear on any egg and know exactly what was inside.
  S.shot('Since I was five', k => {
    k.palette(DAY);
    ground(k, '#e2c9a0', { tile: 2 });
    const awn = group(k.world, 0, 0, -1.2);
    for (let i = 0; i < 6; i++) block(.6, .1, 1.4, i % 2 ? '#ffffff' : '#ff6b6b', { parent: awn, x: -1.5 + i * .6, y: 2.6 });
    for (const sx of [-1, 1]) k.add(block(.12, 2.6, .12, '#8a5a3b', { x: sx * 1.75, z: -1.8 }), { col: 'stall' });
    k.add(sign('EGGS', 1.6, .5, '#fff5d6', '#d9534f'), {}).position.set(0, 2.95, -.55);
    const tb = table(1.1, .9, .62, '#c98d5a'); tb.position.set(1.75, 0, -1.4); k.add(tb, { col: 'stall' });
    const tb2 = table(1.2, .9, .62, '#c98d5a'); tb2.position.set(-1.25, 0, -1.4); k.add(tb2, { col: 'stall' });
    for (let i = 0; i < 4; i++) { const e = egg(['#f4ead8', '#ffe1ec', '#e8ffd9', '#fff4c2'][i], .3, { spots: '#b8a080', seed: i + 3 }); e.position.set(i < 2 ? -1.6 + i * .5 : 1.6 + (i - 2) * .42, .62, -1.5 - (i % 2) * .1); k.add(e); }
    const kid = k.person(MILO5, { x: .05, z: -1.4, face: 0 });
    const LEAN9 = { torso: { side: -.22 }, head: { roll: -.3 } };
    const big = egg('#dcefff', .5, { spots: '#7fa8d8', seed: 33 });
    const ee = earEgg(k, kid, LEAN9, big, .5, { color: '#c98d5a' });
    const w = waves(WAVE, { n: 4, size: 1.1, period: 1.0 }); k.add(w);
    const tI = k.at('inside');
    k.shadow(0, 0, -1, 5);
    k.cam([{ pos: [.9, 1.3, 2.4], look: [.35, .95, -1.4], fov: 40 }, { pos: [.7, 1.2, 1.7], look: [.35, .95, -1.4], fov: 40 }]);
    return t => {
      const lean = span(t, .6, 1.4);
      kid.set(k.T, { torso: { side: -.22 * lean }, head: { roll: -.3 * lean }, face: { mouth: t > tI ? 'grin' : 'o', eyes: t > tI ? 'happy' : 'open', brows: 'up' } });
      w.position.set(ee.x, ee.y + .35, -1.0); w.update(k.T, lean);
    };
  });

  // 10. Wolf. Frog. Really angry goose.
  S.shot('Wolf.', k => {
    k.palette(DAY);
    ground(k, '#e2c9a0', { tile: 2 });
    const tb = table(4.0, 1.1, .8, '#c98d5a'); tb.position.set(0, 0, -1); k.add(tb, { col: 'table' });
    const cols = ['#cfd4dc', '#c8f0b8', '#ffffff'];
    const tw = [k.at('Wolf.'), k.at('Frog.'), k.at('Really angry goose')];
    const crit = [quadruped('wolf'), frog(), bird('goose')];
    const eggs = [], rings = [], pads = [];
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 1.3;
      const e = egg(cols[i], .4, { spots: '#9aa3b0', seed: i * 5 }); e.position.set(x, .8, -1); k.add(e); eggs.push(e);
      const r = waves(WAVE, { n: 3, size: 1.1, period: 1 }); r.position.set(x, 1.15, -.55); k.add(r); rings.push(r);
      const pad = group(k.world, x, 2.15, -1.3); pads.push(pad);
      const disc = box(.9, .06, .9, WAVE, { parent: pad, m: { emissive: WAVE, ei: 1.2, opacity: .7 }, cast: false }); disc.userData.fx = true;
      pad.add(crit[i].root); crit[i].root.position.y = .03;
      const g = glow(WAVE, 2.4, .35); g.position.y = .4; pad.add(g);
    }
    crit[0].root.scale.setScalar(.85); crit[1].root.scale.setScalar(1.3); crit[0].root.rotation.y = .5;
    const m10 = k.person(MILO5, { x: -.65, z: -.1, face: .15 });
    crit[2].root.scale.setScalar(1.35);
    // angry brows for the goose
    const gh = crit[2].joints.head.p;
    for (const sx of [-1, 1]) box(.1, .025, .02, '#222', { parent: gh, x: sx * .07, y: .23, z: .125, rz: sx * .5, r: 0, cast: false });
    k.shadow(0, 0, -1, 5);
    k.cam([{ pos: [0, 2.3, 7.4], look: [0, 1.9, -1], fov: 44 }, { pos: [0, 2.3, 6.7], look: [0, 2.0, -1], fov: 44 }]);
    return t => {
      for (let i = 0; i < 3; i++) {
        const u = ease.back(clamp((t - tw[i]) / .3));
        pads[i].scale.setScalar(Math.max(.001, u)); pads[i].visible = u > .01;
        rings[i].update(k.T, t > tw[i] - .2 ? .9 : .2);
        eggs[i].position.y = .8 + (t > tw[i] && t < tw[i] + .4 ? Math.abs(Math.sin(t * 40)) * .03 : 0);
      }
      const ci = tw.filter(x => t > x).length - 1;
      m10.set(k.T, merge(ci >= 0 ? pose.point('L', .7) : {}, { head: { yaw: ci >= 0 ? -.3 + ci * .3 : 0, pitch: -.2 }, face: { mouth: ci === 2 ? 'o' : 'grin', eyes: 'happy', brows: 'up' } }));
      crit[0].set(k.T, { floor: 0, pitch: -.5 });
      crit[1].set(k.T, { floor: 0, y: Math.abs(Math.sin(k.T * 6)) * .15 });
      crit[2].set(k.T, { floor: 0, flap: true, flapSpeed: 18, neckPitch: .5, pitch: -.6 });
    };
  });

  // 11. Every egg in town talks to me. Except mine.
  S.shot('Every egg in town', k => {
    k.palette(DAY);
    ground(k, '#7cc96b', { tile: 3 });
    k.add(L.road(80, 4));
    street(k, { n: 4, z: -9, seed: 31, x: 0 });
    const people = [];
    const spots = [[-3.4, -4], [3.2, -3.4], [-3.0, 1.0], [3.4, .4], [-3.6, -8.2 + 2.5], [3.8, -6]];
    spots.forEach((p, i) => { const P = k.person(townsperson(200 + i), { x: p[0], z: p[1], face: p[0] > 0 ? -1 : 1 }); const e = egg(['#ffe1ec', '#dcefff', '#e8ffd9', '#fff4c2', '#efe0ff', '#f4ead8'][i], .4, { spots: '#b8a080', seed: i }); carry(P, e); P.egg = e; people.push(P); });
    const wv = people.map(() => { const w = waves(WAVE, { n: 3, size: 1.2, period: 1 }); k.add(w); return w; });
    const m = k.person('milo', { x: 0, z: -6 });
    const mine = myEgg(.5); carry(m, mine, { clear: .24 });
    const tE = k.at('Except mine');
    k.shadow(0, 0, -2, 10);
    k.cam([{ pos: [0, 4.5, 8], look: [0, 1.2, -3], fov: 46 }, { pos: [.6, 1.9, 2.6], look: [0, 1.3, -1.5], fov: 44 }]);
    return t => {
      people.forEach((P, i) => {
        P.set(k.T, merge(CARRY, { head: { yaw: P.x > 0 ? -.15 : .15 }, face: { mouth: 'smile' } }));
        const wp = new THREE.Vector3(); P.egg.getWorldPosition(wp); wv[i].position.set(wp.x, wp.y + .3, wp.z + .3); wv[i].update(k.T, t < tE ? .85 : .85 * (1 - span(t, tE, tE + .5)));
      });
      const w = walkPath(m, [[0, -6], [0, -1.6]], t, 0, tE);
      m.set(k.T, merge(w.moving ? pose.walk(w.phase, .35) : {}, CARRY, t > tE ? { head: { pitch: .3 }, face: { brows: 'sad', mouth: 'frown' } } : { face: { mouth: 'smile', eyes: 'happy' } }));
    };
  });

  // 12. Mine has never made a sound.
  S.shot('Mine has never', k => {
    k.palette({ ...NIGHT, fog: ['#1f2a66', 20, 60] });
    room(k, { w: 8, d: 7, h: 4, floor: '#6b4f3a', wall: '#3e4f8a', window: [-1.8, 2.3], night: true });
    const tb = table(1.0, .8, .9, '#a8744a'); tb.position.set(1.9, 0, -1.4); k.add(tb, { col: 'table' });
    const lmp = lamp(true); lmp.position.set(-2.4, 0, -2.6); k.add(lmp, { col: 'lamp' });
    const l = k.light(pointLight('#ffcf8a', 2.5, 6)); l.position.set(-1, 2, 0);
    const moon = glow('#dfe8ff', 1.4, .9); moon.position.set(-1.6, 2.5, -3.4); k.add(moon);
    const m = k.person('milo', { x: -.25, z: -1.05, face: 0 });
    const e = myEgg(.5); earEgg(k, m, { torso: { side: -.2 }, head: { roll: -.28 } }, e, .5, { color: '#a8744a' });
    k.shadow(0, 0, -1, 5);
    k.cam([{ pos: [-.6, 1.8, 3.4], look: [.1, 1.4, -1.1], fov: 40 }, { pos: [-.4, 1.75, 2.7], look: [.1, 1.4, -1.1], fov: 40 }]);
    return t => {
      const lean = span(t, 0, .8);
      m.set(k.T, { torso: { side: -.2 * lean }, head: { roll: -.28 * lean }, face: { mouth: 'frown', brows: 'sad', eyes: t > 1.2 ? 'closed' : 'open' } });
    };
  });

  // 13. So on my birthday, the whole town showed up.
  S.shot('So on my birthday', k => {
    k.palette(NIGHT);
    yard(k, true);
    const bt = bunting(12); bt.position.set(0, 3.6, -5.5); k.add(bt);
    const pl = partyLights(14, 22); pl.position.set(0, 3.1, -3.5); k.add(pl);
    for (const sx of [-1, 1]) k.add(block(.15, 3.6, .15, '#8a5a3b', { x: sx * 6.5, z: -3.5 }), { col: 'post' });
    k.add(sign('HAPPY 18TH MILO!', 4.6, .8, '#ffd23f', '#d6336c'), {}).position.set(0, 4.3, -6.3);
    const ph = pedestal(k, 0, -1.5, 1.1);
    const e = myEgg(.5); e.position.set(0, ph, -1.5); k.add(e, { col: 'myegg' });
    const tb = table(1.6, .9, .8, '#ffffff'); tb.position.set(3, 0, -2.4); k.add(tb, { col: 'table' });
    const ck = cake(); ck.position.set(3, .8, -2.4); k.add(ck, { col: 'cake' });
    const m = k.person('milo', { x: -.95, z: -1.2, face: .2 });
    const ppl = crowd(k, 16, { x: [-6, 6], z: [-5.6, 2.5], seed: 3, gap: 1.2, avoid: [[0, -1.5, 1.6], [3, -2.4, 1.6], [-.95, -1.2, 1.2], [0, 1.5, 1.5]], look: [0, -1.5] });
    const l1 = k.light(pointLight('#ffb36b', 4, 12)); l1.position.set(0, 3, -1);
    k.shadow(0, 0, -2, 10);
    k.cam([{ pos: [0, 9, 9], look: [0, 0, -2], fov: 46 }, { pos: [0, 2.6, 6.5], look: [0, 1.2, -1.5], fov: 46 }]);
    return t => {
      m.set(k.T, merge(pose.wave(k.T, 'R'), { face: { mouth: 'grin', eyes: 'happy' } }));
      ppl.forEach((p, i) => p.set(k.T, i % 3 === 0 ? merge(pose.cheer(k.T + i), {}) : { face: { mouth: 'smile' } }));
    };
  });

  // 14. Midnight hit. And nothing happened. People started going home.
  S.shot('Midnight hit', k => {
    k.palette(NIGHT);
    yard(k, true);
    const pl = partyLights(14, 22); pl.position.set(0, 3.1, -3.5); k.add(pl);
    for (const sx of [-1, 1]) k.add(block(.15, 3.6, .15, '#8a5a3b', { x: sx * 6.5, z: -3.5 }), { col: 'post' });
    const ck = clockPole(k, -3.6, -5);
    const ph = pedestal(k, 0, -1.5, 1.1);
    const e = myEgg(.5); e.position.set(0, ph, -1.5); k.add(e, { col: 'myegg' });
    const m = k.person('milo', { x: -.95, z: -1.2, face: .2 });
    const ppl = crowd(k, 12, { x: [-6, 6], z: [-4, 3], seed: 8, gap: 1.3, avoid: [[0, -1.5, 1.6], [-.95, -1.2, 1.2], [-3.6, -5, 1]], look: [0, -1.5] });
    const tN = k.at('And nothing'), tP = k.at('People started');
    k.shadow(0, 0, -2, 10);
    k.cam([{ t: 0, pos: [-.2, 1.9, 1.4], look: [-3.4, 3.6, -5], fov: 50 }, { t: tN / k.dur, pos: [-2.4, 3.6, 1], look: [-.5, 1.6, -2], fov: 44 }, { t: 1, pos: [0, 3.2, 7.5], look: [0, 1.2, -1], fov: 46 }]);
    return t => {
      const u = clamp(t / .9);
      ck.mm.rotation.z = -(1 - ease.out(u)) * .9; ck.hh.rotation.z = -(1 - ease.out(u)) * .08;
      m.set(k.T, { head: { pitch: .35 }, face: { mouth: t > tN ? 'frown' : 'o', brows: t > tN ? 'sad' : 'up', eyes: 'open' } });
      ppl.forEach((p, i) => {
        if (t < tP + i * .07) { p.set(k.T, { face: { mouth: 'flat', brows: 'worried' } }); return; }
        const ang = Math.atan2(p.x * 1.0, p.z + 12);
        const lt = t - tP - i * .07;
        if (!p.start) p.start = [p.x, p.z];
        const d = lt * 1.0;
        const dir = Math.atan2(p.start[0] < 0 ? -1 : 1, .5);
        p.root.rotation.y = dir;
        p.root.position.x = p.start[0] + Math.sin(dir) * d; p.root.position.z = p.start[1] + Math.cos(dir) * d;
        p.set(k.T, merge(pose.walk(d / .9 * PI * 2, .35), { head: { pitch: .25 }, face: { mouth: 'flat' } }));
      });
    };
  });

  // 15. My best friend said, sorry, Milo, it's a dud.
  S.shot('My best friend', k => {
    k.palette(NIGHT);
    yard(k, true);
    const pl = partyLights(14, 22); pl.position.set(0, 3.1, -3.5); k.add(pl);
    const ph = pedestal(k, 1.6, -2.2, 1.1);
    const e = myEgg(.5); e.position.set(1.6, ph, -2.2); k.add(e, { col: 'myegg' });
    const m = k.person('milo', { x: -.55, z: 0, face: .5 });
    const s = k.person('sam', { x: .6, z: .3, face: -1.1 });
    const l1 = k.light(pointLight('#ffb36b', 3, 8)); l1.position.set(0, 2.5, 2);
    k.shadow(0, 0, -1, 6);
    const tS = k.at('sorry');
    k.cam([{ pos: [.3, 1.85, 3.8], look: [0, 1.4, 0], fov: 40 }, { pos: [.15, 1.8, 3.1], look: [0, 1.45, 0], fov: 40 }]);
    return t => {
      s.set(k.T, merge(t > tS ? pose.shrug() : {}, { face: { mouth: 'frown', brows: 'sad' } }));
      m.set(k.T, { head: { pitch: .3, yaw: -.2 }, face: { mouth: 'frown', brows: 'sad', eyes: t > tS + .8 ? 'closed' : 'open' } });
    };
  });

  // 16. So I put my ear on it one last time. And for the first time ever, it whispered.
  S.shot('So I put my ear', k => {
    k.palette({ ...NIGHT, exposure: 1.3 });
    yard(k, true);
    const m = k.person('milo', { x: -.7, z: -1.2, face: 0 });
    const e = myEgg(.5); const ee = earEgg(k, m, { torso: { side: -.2 }, head: { roll: -.3 } }, e, .5, { color: '#8e6bd6' }); const ph = ee.y;
    const w = waves(GOLD, { n: 3, size: .9, period: 1.3 }); k.add(w);
    const tW = k.at('whispered');
    const l = k.light(pointLight('#ffd27a', 0, 4));
    k.shadow(0, 0, -1, 5);
    k.cam([{ pos: [-.2, 1.9, 3.6], look: [-.2, 1.5, -1.2], fov: 40 }, { pos: [-.1, 1.75, 2.2], look: [-.1, 1.55, -1.2], fov: 40 }]);
    return t => {
      const lean = span(t, .2, 1.2);
      m.set(k.T, { torso: { side: -.2 * lean }, head: { roll: -.3 * lean }, face: { mouth: t > tW ? 'o' : 'flat', eyes: t > tW ? 'wide' : 'closed', brows: t > tW ? 'up' : 'sad' } });
      const on = span(t, tW - .1, tW + .4);
      w.position.set(e.position.x, ph + .4, -.85); w.update(k.T, on * .9);
      l.intensity = on * 3; l.position.set(e.position.x, ph + .6, -.5);
    };
  });

  // 17. It said, are they gone yet?
  S.shot('It said', k => {
    k.palette({ ...NIGHT, exposure: 1.1 });
    ground(k, '#3f6b47', { tile: 3 });
    const ph = pedestal(k, 0, 0, 1.3);
    const e = myEgg(.5); e.position.set(0, ph, 0); k.add(e, { col: 'myegg' });
    const cr = crack(e.userData.mesh, .5, 5, GOLD, true);
    const eye = group(e.userData.mesh, .02, .36, .25);
    const ew = box(.16, .08, .02, '#ffe27a', { parent: eye, r: 0, m: { emissive: GOLD, ei: 2 }, cast: false }); ew.userData.fx = true;
    const pupil = box(.05, .07, .02, '#1a1030', { parent: eye, z: .005, r: 0, cast: false }); pupil.userData.fx = true;
    const gl = glow(GOLD, .8, .35); gl.position.set(.02, ph + .5, .3); k.add(gl);
    const tA = k.at('are they');
    const m17 = k.person('milo', { x: -.88, z: .12, face: .95 });
    k.shadow(0, 0, 0, 3);
    k.cam([{ pos: [.4, 1.75, 2.4], look: [-.45, 1.6, 0], fov: 46 }, { pos: [.35, 1.75, 2.1], look: [-.45, 1.6, 0], fov: 46 }]);
    return t => {
      m17.set(k.T, { head: { pitch: .2, yaw: .45 }, face: t > tA ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'flat', brows: 'sad' } });
      const o = span(t, tA - .5, tA);
      eye.scale.set(1, Math.max(.05, o * (((k.T % 2) < .12) ? .2 : 1)), 1);
      pupil.position.x = Math.sin(t * 2) * .02;
      gl.material.opacity = .2 + .5 * o;
    };
  });

  // 18. Then the ground shook. The shell cracked.
  S.shot('Then the ground', k => {
    k.palette(NIGHT);
    yard(k, true);
    const ph = pedestal(k, 0, -1.5, 1.1);
    const e = myEgg(.5); e.position.set(0, ph, -1.5); k.add(e, { col: 'myegg' });
    const cr = crack(e.userData.mesh, .5, 6, GOLD, true);
    const rays = [];
    for (let i = 0; i < 5; i++) { const b = beam('#ffe27a', 4, .18, .5); b.position.set(0, ph + .5, -1.5); b.rotation.z = (i - 2) * .45; k.add(b); rays.push(b); }
    const m = k.person('milo', { x: -1.5, z: 0, face: .5 });
    const tC = k.at('The shell');
    const l = k.light(pointLight(GOLD, 0, 8)); l.position.set(0, ph + .6, -1);
    const dust = burst({ n: 30, colors: ['#7a5a3a', '#5a4a3a'], speed: 1.5, seed: 3, life: 1.2, floor: 0 }); dust.position.set(0, .05, -1.5); k.add(dust);
    k.shadow(0, 0, -1, 6);
    k.shake(0, k.dur, .12);
    k.cam([{ pos: [-1.2, 1.4, 4.2], look: [-.7, 1.2, -1], fov: 48 }, { pos: [-1.6, 1.2, 4.8], look: [-.8, 1.4, -1], fov: 50 }]);
    return t => {
      const c = span(t, tC - .2, tC + .5);
      rays.forEach((b, i) => { b.scale.set(1, Math.max(.01, c), 1); b.setOpacity(.5 * c); });
      l.intensity = 6 * c;
      e.position.y = ph + Math.abs(Math.sin(t * 25)) * .03;
      dust.update(t);
      const back = span(t, tC, tC + .8);
      m.root.position.x = -1.5 - back * .5;
      m.set(k.T, merge(pose.scared(), { torso: { lean: -.08 * back } }));
    };
  });

  // 19. And a wing came out that was bigger than my house.
  S.shot('And a wing came', k => {
    k.palette({ ...NIGHT, exposure: 1.3 });
    const h = yard(k, true, false);
    h.position.set(16, 0, -6); h.rotation.y = -PI / 2;
    const dr = dragon({ size: 1, color: '#e2553a', belly: '#ffd56b', wing: '#ff9f43' }); dr.place(3.2, -6, -.5); k.add(dr.root);
    const gl = glow(GOLD, 9, .9); gl.position.set(3.2, 2.5, -4.5); k.add(gl);
    const gl2 = glow('#ffffff', 5, .8); gl2.position.set(3.2, 2.2, -4); k.add(gl2);
    const m = k.person('milo', { x: -7.5, z: -2.5, face: PI / 2 - .3 });
    const l = k.light(pointLight(GOLD, 8, 20)); l.position.set(3, 4, -3);
    k.shadow(0, 0, -5, 12);
    k.cam([{ pos: [-11, 1.2, -1], look: [3, 4, -6.5], fov: 52 }, { pos: [-13, 1.0, 0], look: [3, 5, -6.5], fov: 56 }]);
    return t => {
      const up = span(t, .1, 1.6, ease.out);
      dr.set(k.T, { wings: .2 + .8 * up, wingLift: .9 * up, eyes: 'closed', headPitch: .5, neck: .2 });
      gl.material.opacity = .9 - .3 * up;
      m.set(k.T, merge(pose.scared(), { head: { pitch: -.35 } }));
    };
  });

  // 20. It was a Legendary dragon. And it turns out,
  S.shot('It was a Legendary', k => {
    k.palette({ ...NIGHT, exposure: 1.35 });
    const h = yard(k, true, false); h.position.set(-13, 0, -9);
    const r = reveal(k, GOLD, 'LEGENDARY', 1.5, -9, { size: 1.0, ty: 8.6, h: 14, w: 5, glowSize: 12, plate: false });
    const dr = dragon({ size: 1, color: '#e2553a', belly: '#ffd56b', wing: '#ff9f43' }); dr.place(1.5, -6, 0); k.add(dr.root);
    const m = k.person('milo', { x: 0, z: 1.2, face: PI });
    const ppl = crowd(k, 7, { x: [-6, 6], z: [1.5, 4.5], seed: 21, gap: 1.8, avoid: [[0, 1.2, 1.3]], face: PI });
    const sp = burst({ n: 60, colors: ['#ffe27a', '#fff6c8'], glow: true, speed: 4, gravity: -.3, life: 3.5, seed: 12 }); sp.position.set(1.5, 3, -5); k.add(sp);
    k.shadow(0, 0, -3, 12);
    k.cam([{ pos: [6, 7, 13], look: [1.5, 3.5, -6], fov: 54 }, { pos: [4.5, 6, 11], look: [1.5, 4.2, -6], fov: 54 }]);
    return t => {
      r.update(t); sp.update(t);
      dr.set(k.T, { wings: 1, flap: true, flapSpeed: 3, eyes: 'closed', headPitch: .2 });
      m.set(k.T, { head: { pitch: -.4 }, armL: { out: .6 }, armR: { out: .6 }, face: { mouth: 'open', eyes: 'wide' } });
      ppl.forEach(p => p.set(k.T, merge(pose.scared(), { head: { pitch: -.3 } })));
    };
  });

  // 21. he wasn't asleep for eighteen years. He was just really, really shy.
  S.shot("he wasn't asleep", k => {
    k.palette({ ...NIGHT, exposure: 1.35 });
    ground(k, '#3f6b47', { tile: 3 });
    const f = fence(30, '#c9c9d9'); f.position.set(0, 0, -16); k.add(f, { col: 'fence' });
    const dr = dragon({ size: 1, color: '#e2553a', belly: '#ffd56b', wing: '#ff9f43' }); dr.place(0, -7, 0); k.add(dr.root);
    const tS = k.at('really, really shy');
    const l = k.light(pointLight('#ffd9a0', 5, 14)); l.position.set(3, 5, 0);
    const m21 = k.person('milo', { x: 1.5, z: 1.4, face: PI - .25 });
    k.shadow(0, 0, -4, 10);
    k.cam([{ pos: [3.0, 1.7, 4.8], look: [-.2, 3.8, -4], fov: 50 }, { pos: [4.0, 1.6, 5.8], look: [-.2, 3.8, -4], fov: 52 }]);
    return t => {
      m21.set(k.T, { head: { pitch: -.45 }, face: t > tS ? { mouth: 'grin', brows: 'up' } : { mouth: 'o', eyes: 'wide' } });
      const hide = span(t, tS - .4, tS + .5);
      dr.set(k.T, {
        wings: .3 * (1 - hide), eyes: hide > .5 ? 'happy' : 'open', blush: hide > .3, headPitch: .15 + .2 * hide, headYaw: -.35 * hide, neck: .1 * hide,
        wingOverride: R => { if (hide > 0) { const a = R.joints.wingL.p.rotation; R.rot('wingL', lerp(a.x, PI / 2, hide), lerp(a.y, -PI / 2 * .95, hide), lerp(a.z, 0, hide)); } },
      });
    };
  });

  // 22. Now he sleeps on our roof. We no longer have a roof.
  S.shot('Now he sleeps', k => {
    k.palette({ ...NIGHT, exposure: 1.3 });
    ground(k, '#3f6b47', { tile: 3 });
    // the house without its roof: four walls, roof bits on the wall tops
    const H = 3.2, Wd = 6.5, D = 5.5;
    const walls = [[0, D / 2, Wd, .3], [0, -D / 2, Wd, .3], [Wd / 2, 0, .3, D], [-Wd / 2, 0, .3, D]];
    walls.forEach(([x, z, w, d]) => k.add(block(w, H, d, '#ffd9a8', { x, z }), { col: 'walls' }));
    k.add(box(1, 1, .05, '#ffd98a', { x: -1.5, y: 1.9, z: D / 2 + .16, m: { emissive: '#ffcf6a', ei: 1.3 } }));
    k.add(box(1, 1, .05, '#ffd98a', { x: 1.5, y: 1.9, z: D / 2 + .16, m: { emissive: '#ffcf6a', ei: 1.3 } }));
    for (let i = 0; i < 6; i++) k.add(block(1.4, .15, 1, i % 2 ? '#d9534f' : '#b94440', { x: -2.6 + i * 1.05, y: H, z: -2.45, ry: (i - 3) * .08 }), { col: 'rubble' });
    for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) k.add(block(.9, .15, 1.2, '#c24a44', { x: sx * 3.2, y: H, z: -1.6 + i * 1.3, ry: sx * .1 }), { col: 'rubble' });
    k.add(block(1.2, .15, 1, '#b94440', { x: -3.1, y: 0, z: 3.6, ry: .4 }), { col: 'rubble' });
    k.add(block(1.0, .15, .8, '#d9534f', { x: 3.4, y: 0, z: 3.9, ry: -.3 }), { col: 'rubble' });
    const dr = dragon({ size: .85, color: '#e2553a', belly: '#ffd56b', wing: '#ff9f43' }); dr.place(0, -2.4, 0); dr.floor = H + .15; k.add(dr.root);
    const zz = zzz('#ffffff'); k.add(zz);
    const fam = [k.person('mom', { x: -1.4, z: 3.7, face: 0 }), k.person('milo', { x: 0, z: 4.0, face: 0 }), k.person('dad', { x: 1.4, z: 3.7, face: 0 })];
    const l = k.light(pointLight('#ffcf8a', 4, 8)); l.position.set(0, 2.2, 5.5);
    const tW = k.at('We no longer');
    k.shadow(0, 0, 0, 8);
    k.cam([{ t: 0, pos: [9, 8, 14], look: [0, 3.5, -1], fov: 46 }, { t: tW / k.dur, pos: [7, 7.5, 12], look: [0, 3.6, -1], fov: 46 }, { t: 1, pos: [.4, 6.2, 10.2], look: [0, 1.8, 3.2], fov: 50 }]);
    return t => {
      const snore = Math.sin(k.T * 2.2) * .5 + .5;
      dr.set(k.T, { wings: 0, eyes: 'closed', legsFwd: true, headPitch: .35, neck: .3, tail: .05 });
      dr.root.scale.y = .95 * (1 + snore * .02);
      const hp = new THREE.Vector3(); dr.joints.head.p.getWorldPosition(hp);
      zz.position.set(hp.x + .8, hp.y + 1.5, hp.z + 1); zz.update(k.T);
      fam.forEach((p, i) => p.set(k.T, { head: { pitch: -.75 }, face: { mouth: i === 1 ? 'flat' : 'o', brows: 'up', eyes: 'open' }, still: true }));
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'warm' }, { at: 'So on my birthday', mood: 'party' }, { at: 'Midnight hit', mood: 'sad' }, { at: 'It said', mood: 'mystery' }, { at: 'Then the ground', mood: 'epic' }, { at: 'Now he sleeps', mood: 'warm' }]);
  S.sfx('pop', 'every baby gets');
  S.sfx('sparkle', 'hatches', { at: -.05 }); S.sfx('crack', 'hatches', { at: -.1 });
  S.sfx('whoosh', 'Common'); S.sfx('cluck', 'chicken', { at: .3 });
  S.sfx('chime', 'Rare'); S.sfx('ice', 'made of ice');
  S.sfx('chime2', 'Epic'); S.sfx('choir', 'Legendary?', { from: 'And a' });
  S.sfx('waves', 'I can hear the eggs');
  S.sfx('pop', 'Wolf.'); S.sfx('pop', 'Frog.'); S.sfx('honk', 'angry goose', { at: .1 });
  S.sfx('waves', 'Every egg in town');
  S.sfx('bell', 'Midnight hit', { at: -.1 });
  S.sfx('whisper', 'whispered', { gain: .7 });
  S.sfx('rumble', 'the ground shook', { at: -.2 }); S.sfx('crack', 'The shell cracked', { at: .2 }); S.sfx('crack', 'cracked', { at: .25 });
  S.sfx('boom', 'And a wing came', { at: -.1 }); S.sfx('flap', 'bigger than');
  S.sfx('choir', 'Legendary dragon'); S.sfx('sparkle', 'dragon', { from: 'Legendary' });
  S.sfx('aww', 'really, really shy');
  S.sfx('snore', 'sleeps on our roof'); S.sfx('snore', 'We no longer', { at: .2 }); S.sfx('crash', 'roof', { from: 'no longer', at: .4, gain: .6 });
}
