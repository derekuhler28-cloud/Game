// 30 The Rainbow Slide — after rain, the rainbows are solid: you can climb, sit and slide on them. The biggest rainbow ever
// starts in Zara's backyard. She climbs above the clouds and slides for a whole hour, into the leaves at grandma's house.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, house, tree, fence, building, sign, cloud, mountain,
    burst, townsperson, street, label, pop, inHand, outdoor, fxAll, room, ceiling, glow, rng, bowExtra, precip, quadruped, sandwich } = L;

  const DAY = { top: '#3a95ff', mid: '#c6e6ff', bot: '#f2fbff', sun: { color: '#fff2da', i: 2.6, dir: [.45, 1, .6] }, hemi: { sky: '#ffffff', ground: '#a8c88a', i: .95 }, fog: ['#d8ecff', 50, 220], exposure: 1.0 };
  const WET = { top: '#5aa8f0', mid: '#d8ecff', bot: '#f4fbff', sun: { color: '#fff6e0', i: 2.4, dir: [.45, 1, .6] }, hemi: { sky: '#ffffff', ground: '#98b890', i: 1.0 }, fog: ['#dcecf8', 40, 200], exposure: 1.0 };
  const STORM = { top: '#4a5568', mid: '#8a96a8', bot: '#b8c2d0', sun: { color: '#dfe6f0', i: 1.5, dir: [.45, 1, .6] }, hemi: { sky: '#c8d0dc', ground: '#6a7a68', i: .95 }, fog: ['#9aa6b6', 30, 150], exposure: 1.0 };
  const SKY = { top: '#2f7ff0', mid: '#a9d6ff', bot: '#eaf6ff', sun: { color: '#fff6e0', i: 2.6, dir: [.45, 1, .6] }, hemi: { sky: '#ffffff', ground: '#a8c88a', i: 1.0 }, fog: ['#cfe6ff', 60, 260], exposure: 1.0 };
  const DUSK = { top: '#6b5bd6', mid: '#ffb38a', bot: '#ffe3c2', sun: { color: '#ffcf9a', i: 2.3, dir: [-.6, .6, .7] }, hemi: { sky: '#ffe3d0', ground: '#9a9a70', i: .95 }, fog: ['#ffcfaa', 50, 220], exposure: 1.0 };
  const HOME = { top: '#efe6ff', mid: '#f6f0ff', bot: '#ffffff', sun: { color: '#fff4e6', i: 1.8, dir: [.3, 1, .9] }, hemi: { sky: '#ffffff', ground: '#b09080', i: 1.2 }, fog: ['#f6f0ff', 30, 120], exposure: 1.0 };
  S.palette = WET;
  const PURPLE = '#b07cff';
  const BANDS = ['#ff4d4d', '#ff9f1a', '#ffd93d', '#4cd964', '#3fa7ff', '#5e5ce6', '#b07cff'];

  const ZARA = { age: 'kid', girl: true, skin: '#8d5a3c', hair: { style: 'bob', color: '#1b1b22' }, extras: bowExtra(PURPLE), top: { type: 'hoodie', color: PURPLE }, pants: '#3d4a8c', shoes: '#ffffff', speaker: 'zara' };
  S.cast('zara', ZARA);
  const ZARAR = { ...ZARA, name: 'zarar', top: { type: 'raincoat', color: '#ffd23f' } };
  const GRAN = { name: 'gran', age: 'adult', girl: true, skin: '#8d5a3c', hair: { style: 'bun', color: '#e4e4ea' }, top: { type: 'sweater', color: '#ff6b9a' }, pants: '#5f4b8b', shoes: '#5a3a22' };
  const kidSpec = (i) => ({ name: 'kid' + i, age: 'kid', girl: i % 2 === 1, skin: ['#f1c7a3', '#e0ac85', '#a8714c', '#c98d63'][i % 4], hair: { style: ['short', 'bob', 'spiky', 'bun'][i % 4], color: ['#a0522d', '#2b1d14', '#e0b25a', '#1b1b22'][i % 4] }, top: { type: ['tshirt', 'stripes', 'hoodie', 'raincoat'][i % 4], color: ['#40c057', '#ff6b9a', '#4dabf7', '#ff922b'][i % 4], stripe: '#ffffff' }, pants: '#34495e', shoes: '#ffffff' });

  // a solid rainbow arc in the x-y plane, centre (cx, 0, cz), outer radius R. Walk surface = top of the red band.
  const arc = (k, cx, cz, R, o = {}) => {
    const g = group(k.world, cx, 0, cz); const bw = o.bw ?? .22, dep = o.d ?? 1.0, n = o.n ?? 40;
    BANDS.forEach((c, i) => { const r = R - i * bw - bw / 2; const m = L.mat(c, { rough: .35, emissive: c, ei: .12 }); for (let j = 0; j < n; j++) { const a = PI * (j + .5) / n; const sl = PI * r / n * 1.06; box(sl, bw, dep, m, { parent: g, x: Math.cos(a) * r, y: Math.sin(a) * r, rz: a + PI / 2, r: 0 }); } });
    fxAll(g); g.R = R; g.cx = cx; g.cz = cz; return g;
  };
  // a straight rainbow ramp from S, going toward +x and down by slope s (negative s goes up)
  const ramp = (k, sx, sy, sz, len, s, o = {}) => {
    const g = group(k.world, sx, sy, sz); g.rotation.z = -s; const bw = o.bw ?? .2, dep = o.d ?? 1.2;
    BANDS.forEach((c, i) => box(len, bw, dep, L.mat(c, { rough: .35, emissive: c, ei: .12 }), { parent: g, x: len / 2, y: -i * bw - bw / 2, r: 0 }));
    fxAll(g); g.pt = u => new THREE.Vector3(sx + Math.cos(s) * u, sy - Math.sin(s) * u, sz); g.s = s; return g;
  };
  // put a person on a surface point, facing +x (dir 1) or -x (dir -1), tilted to the slope. sit: lift the hips onto the surface
  const onSlope = (p, T, pt, slope, P, o = {}) => {
    p.root.rotation.order = 'YXZ'; p.root.rotation.set(slope * (o.tilt ?? 1), (o.dir ?? 1) > 0 ? PI / 2 : -PI / 2, 0);
    const up = new THREE.Vector3(0, 1, 0).applyEuler(p.root.rotation);
    const pos = pt.clone().addScaledVector(up, o.sit ? -.37 : .02);
    p.root.position.x = pos.x; p.root.position.z = pos.z;
    p.set(T, merge(P, { ground: false, y: pos.y }));
  };
  const onArc = (p, T, A, a, P, o = {}) => { const pt = new THREE.Vector3(A.cx + Math.cos(a) * A.R, Math.sin(a) * A.R, A.cz + (o.z ?? 0)); onSlope(p, T, pt, PI / 2 - a, P, o); };
  const puddles = (k, n = 6, seed = 1) => { const R = rng(seed); for (let i = 0; i < n; i++) { const m = box(R.range(.8, 1.6), .015, R.range(.5, 1.0), '#9fd3ff', { x: R.range(-5, 5), y: .012, z: R.range(-3, 2.5), r: .05, cast: false, m: { rough: .05, emissive: '#bfe3ff', ei: .25 } }); fxAll(m); k.add(m); } };
  const leafPile = (k, x, z, s = 1) => { const g = group(k.world, x, 0, z); const R = rng(4); for (let i = 0; i < 40; i++) { const c = ['#ff922b', '#e8590c', '#ffd23f', '#c92a2a'][i % 4]; box(R.range(.25, .45) * s, R.range(.08, .16) * s, R.range(.25, .45) * s, c, { parent: g, x: R.range(-.9, .9) * s, y: R.range(0, .45) * s * (1 - Math.abs(R.range(-.5, .5))), z: R.range(-.7, .7) * s, rx: R.range(-.4, .4), ry: R() * 3, r: .03 }); } fxAll(g); return g; };
  const backyard = (k, P = WET) => { outdoor(k, P, { grass: '#7fd35e' }); const h = house({ w: 6, d: 5, h: 3.2, wall: '#e5dbff', roof: '#7950f2' }); h.position.set(-1, 0, -8); k.add(h, { col: 'house' }); const f = fence(16, '#ffffff'); f.position.set(0, 0, -4.6); k.add(f, { col: 'fence' }); };
  const clouds = (k, y, n = 8, seed = 3, spread = 30) => { const R = rng(seed); const cs = []; for (let i = 0; i < n; i++) { const c = cloud(R.range(1.4, 2.4), '#ffffff', i + seed); c.position.set(R.range(-spread / 2, spread / 2), y + R.range(-.6, .6), R.range(-10, 3)); fxAll(c); k.add(c); cs.push(c); } return cs; };

  // ================= SHOTS =================

  // 0. In my town, after it rains, the rainbows are solid.
  S.shot('In my town', k => {
    outdoor(k, WET, { grass: '#7fd35e' });
    street(k, { n: 4, z: -9, spacing: 7, seed: 301 });
    puddles(k, 7, 301);
    const A = arc(k, .6, -3.6, 3.0);
    const zara = k.person(ZARAR, { x: -.5, z: .8, face: .25 });
    const tS = k.at('solid');
    const lb = label(k, 'SOLID!', '#5e5ce6', .6, 3.5, -3.2, .3);
    const kn = label(k, 'KNOCK', '#1b1b22', 1.9, 2.0, -3.0, .16);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [-.3, 1.4, 5.0], look: [.2, 1.9, -2], fov: 60 }, { t: 1, pos: [-.2, 1.35, 4.4], look: [.2, 1.9, -2], fov: 60 }]);
    return t => {
      pop(lb, t, tS);
      zara.set(k.T, merge(pose.point('L', .7), { head: { pitch: -.3, yaw: .2 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
      kn.visible = false;
    };
  });

  // 1. You can climb them. You can sit on them. You can slide down them.
  S.shot('You can climb', k => {
    outdoor(k, WET, { grass: '#7fd35e' });
    street(k, { n: 4, z: -10, spacing: 7, seed: 302 });
    puddles(k, 5, 302);
    const A = arc(k, 0, -3.4, 2.7);
    const ks = [0, 1, 2].map(i => k.person(kidSpec(i), { x: 0, z: -3.4 }));
    const zara = k.person(ZARAR, { x: -.9, z: 1.0, face: .3 });
    const tSi = k.at('sit on'), tSl = k.at('slide down');
    k.shadow(0, 0, -2, 12);
    k.cam([{ t: 0, pos: [-.4, 1.6, 5.0], look: [-.1, 1.7, -2], fov: 60 }, { t: 1, pos: [-.3, 1.55, 4.4], look: [-.1, 1.7, -2], fov: 60 }]);
    return t => {
      // climber on the left side, going up
      const ac = lerp(PI * .92, PI * .72, clamp(t / k.dur));
      onArc(ks[0], k.T, A, ac, merge(pose.walk(k.T * 5, .3), { armL: { fwd: 1.6 }, armR: { fwd: 1.2 }, face: { mouth: 'grin', eyes: 'happy' } }), { tilt: .5, z: -.2 });
      // sitter on top
      onArc(ks[1], k.T, A, PI * .5, merge(pose.sit(), { armL: { fwd: .3 }, armR: t > tSi ? { fwd: 2.6, out: .2 } : { fwd: .3 }, face: { mouth: 'grin', eyes: 'happy' } }), { sit: true, z: .25 });
      // slider on the right, going down
      const as = t > tSl ? lerp(PI * .42, PI * .08, ease.in(clamp((t - tSl) / 1.2))) : PI * .42;
      onArc(ks[2], k.T, A, as, merge(pose.sit(), { armL: { fwd: 2.5, out: .3 }, armR: { fwd: 2.5, out: .3 }, face: { mouth: 'scream', eyes: 'happy', brows: 'up' } }), { sit: true, z: .2 });
      zara.set(k.T, merge(pose.cheer(k.T), { head: { yaw: .3, pitch: -.2 } }));
    };
  });

  // 2. Some kids even bring pillows to sit on. Every kid in town
  S.shot('Some kids', k => {
    outdoor(k, WET, { grass: '#7fd35e' });
    street(k, { n: 4, z: -10, spacing: 7, seed: 303 });
    puddles(k, 5, 303);
    const A = arc(k, .4, -3.0, 2.7);
    const kd = k.person(kidSpec(3), { x: 0, z: -3 });
    const pil = block(.6, .16, .5, '#ffc9de', { r: .06 }); fxAll(pil); k.add(pil);
    const zara = k.person(ZARAR, { x: -.8, z: .9, face: .4 });
    const zp = block(.55, .38, .2, '#bde0fe', { r: .08 }); inHand(zara, 'R', zp); zp.rotation.x = PI / 2;
    const lb = label(k, 'PILLOW!', '#d6336c', 1.4, 3.3, -2.8, .24);
    k.shadow(0, 0, -2, 12);
    k.cam([{ t: 0, pos: [-.1, 1.6, 4.8], look: [.2, 1.7, -2], fov: 60 }, { t: 1, pos: [0, 1.55, 4.3], look: [.2, 1.7, -2], fov: 60 }]);
    return t => {
      pop(lb, t, k.at('pillows'));
      const a = lerp(PI * .48, PI * .12, ease.inOut(clamp((t - .3) / (k.dur - .6))));
      const pt = new THREE.Vector3(A.cx + Math.cos(a) * A.R, Math.sin(a) * A.R, A.cz);
      const sl = PI / 2 - a; const tg = new THREE.Vector3(Math.sin(a), -Math.cos(a), 0);
      pil.position.copy(pt).add(new THREE.Vector3(Math.cos(a), Math.sin(a), 0).multiplyScalar(.08)); pil.rotation.set(0, 0, -sl);
      onSlope(kd, k.T, pt.clone().add(new THREE.Vector3(Math.cos(a), Math.sin(a), 0).multiplyScalar(.16)), sl, merge(pose.sit(), { armL: { fwd: 2.6, out: .2 }, armR: { fwd: 2.6, out: .2 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }), { sit: true });
      zara.set(k.T, { armR: { fwd: 1.3, out: .05 }, head: { yaw: .3, pitch: -.15 }, face: { mouth: 'grin', eyes: 'happy' } });
    };
  });

  // 3. waits by the window for the sun to come out.
  S.shot('waits by the window', k => {
    k.palette(HOME);
    room(k, { w: 7, d: 5, wall: '#e5dbff', floor: '#c98d5a', window: [0, 1.9], windowColor: '#8aa0b8' });
    const cl = ceiling(k, 9, 7); cl.material = L.mat('#e5dbff', { emissive: '#e5dbff', ei: .45 });
    const drops = []; const R = rng(33); for (let i = 0; i < 26; i++) { const m = box(.02, .1, .01, '#dbe8ff', { cast: false, r: 0, m: { emissive: '#ffffff', ei: .3 } }); fxAll(m); k.add(m); drops.push({ m, x: R.range(-.95, .95), s: R() }); }
    const sun = glow('#fff1a8', 1.4, .0); sun.position.set(.6, 2.3, -2.4); k.add(sun);
    const zara = k.person('zara', { x: -.35, z: -1.55, face: PI - .5 });
    const tS = k.at('sun');
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [.9, 1.45, 1.8], look: [-.2, 1.3, -2.0], fov: 58 }, { t: 1, pos: [.8, 1.45, 1.5], look: [-.2, 1.3, -2.0], fov: 58 }]);
    return t => {
      const rain = t < tS + .4;
      drops.forEach(o => { const u = (k.T * .9 + o.s) % 1; o.m.visible = rain; o.m.position.set(o.x, 2.55 - u * 1.3, -2.42); });
      sun.material.opacity = t > tS ? .9 * clamp((t - tS) / .5) : 0;
      zara.set(k.T, { armL: { fwd: 1.4, out: .05 }, armR: { fwd: 1.4, out: .05 }, head: { yaw: .1, pitch: -.1 }, face: t > tS ? { mouth: 'grin', eyes: 'happy', brows: 'up' } : { mouth: 'flat', eyes: 'open', brows: 'sad' } });
    };
  });

  // 4. Most rainbows are small. You slide down in two seconds.
  S.shot('Most rainbows', k => {
    outdoor(k, WET, { grass: '#7fd35e' });
    street(k, { n: 4, z: -10, spacing: 7, seed: 304 });
    const A = arc(k, .5, -1.6, 1.3, { bw: .12, d: .7 });
    const kd = k.person(kidSpec(1), { x: 0, z: -1.6 });
    const zara = k.person(ZARAR, { x: -.85, z: .7, face: .5 });
    const tT = k.at('two seconds');
    const lb = label(k, 'SMALL', '#5e5ce6', .9, 2.45, -1.6, .22), l2 = label(k, '2 SECONDS', '#e03131', .9, 2.45, -1.6, .22);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [-.3, 1.4, 4.6], look: [0, 1.1, -1], fov: 58 }, { t: 1, pos: [-.3, 1.35, 4.2], look: [0, 1.1, -1], fov: 58 }]);
    return t => {
      pop(lb, t, k.at('small'), tT - .3); pop(l2, t, tT);
      const u = clamp((t - (tT - .9)) / 1.0);
      const a = lerp(PI * .5, PI * .16, ease.in(u));
      if (u >= 1) { kd.root.rotation.set(0, PI / 2, 0); kd.root.position.set(A.cx + 1.6, 0, A.cz); kd.set(k.T, merge(pose.sit(), { ground: false, y: .38, face: { mouth: 'grin', eyes: 'happy' } })); }
      else onArc(kd, k.T, A, a, merge(pose.sit(), { armL: { fwd: 2.4, out: .3 }, armR: { fwd: 2.4, out: .3 }, face: { mouth: 'grin', eyes: 'happy' } }), { sit: true });
      zara.set(k.T, { armL: { fwd: .3 }, armR: { fwd: .3 }, head: { yaw: .4 }, face: t > tT ? { mouth: 'flat', eyes: 'squint', brows: 'down' } : { mouth: 'smile' } });
    };
  });

  // 5. But one day, after a huge storm, the biggest rainbow ever came out.
  S.shot('But one day', k => {
    backyard(k, STORM);
    const rain = precip({ kind: 'rain', n: 260, area: [16, 9, 12], size: .06, speed: 9 }); rain.position.set(0, 0, -3); k.add(rain);
    const big = arc(k, 6, -16, 13, { bw: .7, d: 3, n: 60 });
    const zara = k.person('zara', { x: -.2, z: .8, face: .1 });
    const tB = k.at('biggest');
    const sun = glow('#fff1a8', 6, .0); sun.position.set(-6, 9, -14); k.add(sun);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [-.4, 1.2, 4.8], look: [.6, 2.6, -4], fov: 62 }, { t: 1, pos: [-.4, 1.1, 4.2], look: [.8, 3.4, -4], fov: 62 }]);
    return t => {
      const u = clamp((t - tB + .4) / 1.2);
      rain.visible = t < tB; rain.update(k.T);
      big.scale.set(1, Math.max(.01, ease.out(u)), 1); big.visible = u > 0;
      sun.material.opacity = .8 * u;
      if (u > 0) k.palette(SKY);
      zara.set(k.T, merge(u > 0 ? { armL: { fwd: .9, out: .6 }, armR: { fwd: .9, out: .6 } } : { armL: { fwd: .3 }, armR: { fwd: 1.2, out: .3 } }, { head: { pitch: -.45, yaw: .2 }, face: u > 0 ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'flat', brows: 'sad' } }));
    };
  });

  // 6. It started in my backyard, and nobody could see where it ended.
  S.shot('It started', k => {
    backyard(k, SKY);
    const rp = ramp(k, -3.4, 0, -1.6, 40, -.62, { bw: .22, d: 1.6 });
    const cs = clouds(k, 14, 10, 6, 40);
    const zara = k.person('zara', { x: -.9, z: .4, face: -.4 });
    const lb = label(k, 'THE END?', '#5e5ce6', 3.5, 6.8, -1.6, .3);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [.4, 1.4, 5.2], look: [-1.4, 1.2, -1.2], fov: 60 }, { t: .45, pos: [.5, 1.4, 5.2], look: [-1.2, 1.4, -1.2], fov: 60 }, { t: 1, pos: [.4, 1.6, 6.4], look: [.6, 4.0, -1.6], fov: 64 }]);
    return t => {
      pop(lb, t, k.at('ended') - .2);
      zara.set(k.T, merge(t < k.at('nobody') ? pose.point('R', .2) : { armL: { fwd: .3 }, armR: { fwd: .3 } }, { head: { pitch: t > k.at('nobody') ? -.5 : -.1, yaw: -.2 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
    };
  });

  // 7. So I climbed up. Higher than the trees. Higher than the clouds.
  S.shot('So I climbed', k => {
    outdoor(k, SKY, { grass: '#7fd35e', r0: 50 });
    const s = .42, x0 = -8, y0 = 0;
    const rp = ramp(k, x0, y0, 0, 60, -s, { bw: .22, d: 1.4 });
    for (let i = 0; i < 6; i++) { const tr = tree({ h: 4.5, seed: 90 + i }); tr.position.set(-6 + i * 2.6, 0, -2.8 - (i % 2) * 1.4); k.add(tr, { col: 'tree' + i }); }
    const cs = clouds(k, 9.2, 14, 7, 40);
    const zara = k.person('zara', { x: 0, z: 0 });
    const tT = k.at('trees'), tC = k.at('clouds');
    const l1 = label(k, 'TREES', '#2b8a3e', 0, 0, 0, .24), l2 = label(k, 'CLOUDS', '#1c7ed6', 0, 0, 0, .26);
    const H = t => lerp(2.2, 9.6, ease.inOut(clamp(t / (k.dur - .1))));
    const pt = t => { const y = H(t); const u = y / Math.sin(s); return rp.pt(u).add(new THREE.Vector3(0, 0, 0)); };
    k.shadow(0, 0, 0, 14);
    k.camFunc(t => { const p = pt(t); return { pos: [p.x - 1.4, p.y + 1.6, 5.2], look: [p.x + .4, p.y + .9, 0], fov: 60 }; });
    return t => {
      const p = pt(t);
      pop(l1, t, tT, tC); pop(l2, t, tC);
      l1.position.set(p.x + 1.2, p.y + 1.9, .2); l2.position.set(p.x + 1.2, p.y + 2.0, .2);
      onSlope(zara, k.T, p, -s, merge(pose.walk(k.T * 6, .45), { armL: { fwd: .9 + Math.sin(k.T * 6) * .4 }, armR: { fwd: .9 - Math.sin(k.T * 6) * .4 }, head: { yaw: -.6, pitch: .1 }, face: { mouth: 'grin', eyes: 'happy', brows: 'focus' } }), { tilt: .35 });
    };
  });

  // 8. Then I sat down, and I slid. Down past the school.
  S.shot('Then I sat', k => {
    outdoor(k, SKY, { grass: '#7fd35e', r0: 50 });
    const s = .26, x0 = -6, y0 = 9;
    const rp = ramp(k, x0, y0, 0, 60, s, { bw: .22, d: 1.4 });
    const cs = clouds(k, 8.6, 10, 8, 30);
    const sc = building({ w: 8, h: 4.5, d: 6, color: '#ffe3e3', sign: 'SCHOOL', signFg: '#e03131' }); sc.position.set(8, 0, -6); k.add(sc, { col: 'school' });
    const zara = k.person('zara', { x: 0, z: 0 });
    const tSl = k.at('slid'), tSc = k.at('school');
    const lb = label(k, 'SCHOOL', '#e03131', 8, 6.0, -3, .4);
    const U = t => t < tSl ? 0 : ease.in(clamp((t - tSl) / 1.0)) * 1.0 + Math.max(0, t - tSl - 1.0) * 4.6;
    k.shadow(2, 0, -2, 18);
    k.camFunc(t => { const p = rp.pt(.6 + U(t)); return { pos: [p.x - 2.0, p.y + 1.4, 5.4], look: [p.x + 1.0, p.y - .3, -.5], fov: 60 }; });
    return t => {
      pop(lb, t, tSc);
      const p = rp.pt(.6 + U(t));
      const sat = t > k.at('sat') + .3;
      onSlope(zara, k.T, p, s, sat ? merge(pose.sit(), { armL: { fwd: t > tSl ? 2.5 : .5, out: .3 }, armR: { fwd: t > tSl ? 2.5 : .5, out: .3 }, head: { yaw: -.5 }, face: t > tSl ? { mouth: 'scream', eyes: 'happy', brows: 'up' } : { mouth: 'grin', eyes: 'happy' } }) : { head: { yaw: -.6 }, face: { mouth: 'grin', eyes: 'happy' } }, { sit: sat, tilt: sat ? 1 : 0 });
    };
  });

  // 9. Down past the farm. Down past the mountains.
  S.shot('Down past the farm', k => {
    outdoor(k, SKY, { grass: '#8fd46e', r0: 60 });
    const s = .2, x0 = -10, y0 = 7;
    const rp = ramp(k, x0, y0, 0, 80, s, { bw: .22, d: 1.4 });
    const barn = group(k.world, -3, 0, -7); block(5, 3.4, 4, '#c92a2a', { parent: barn }); block(5.4, .9, 4.4, '#ffffff', { parent: barn, y: 3.4, r: .05 }); box(1.6, 2.2, .05, '#ffffff', { parent: barn, y: 1.1, z: 2.02, r: 0 }); k.add(barn, { col: 'barn' });
    for (let i = 0; i < 5; i++) { const f = block(3.2, .3, .6, i % 2 ? '#ffd43b' : '#82c91e', { x: 3 + (i % 2), z: -4 - i * .9, r: .05 }); k.add(f, { col: 'crop' + i }); }
    const cows = [0, 1].map(i => { const c = quadruped('cow', { name: 'cow' + i }); c.place(-6 + i * 2.2, -3.0 - i * .3, .6); k.add(c.root); return c; });
    const mts = [[18, -18, 14], [27, -24, 18], [36, -16, 12]].map(([x, z, sz]) => { const m = mountain(sz, '#8a9ab0', '#ffffff'); m.position.set(x, 0, z); k.add(m, { col: 'mt' + x }); return m; });
    const cs = clouds(k, 11, 8, 9, 50);
    const zara = k.person('zara', { x: 0, z: 0 });
    const tF = k.at('farm'), tM = k.at('mountains');
    const l1 = label(k, 'FARM', '#c92a2a', -3, 5.4, -5, .4), l2 = label(k, 'MOUNTAINS', '#495057', 27, 12, -14, 1.2);
    const U = t => 4 + t * 6.2;
    k.shadow(0, 0, -3, 20);
    k.camFunc(t => { const p = rp.pt(U(t)); return { pos: [p.x - 2.2, p.y + 1.5, 5.6], look: [p.x + 1.4, p.y - .5, -1], fov: 60 }; });
    return t => {
      pop(l1, t, tF); pop(l2, t, tM);
      cows.forEach((c, i) => c.set(k.T, { walk: k.T * 2 + i, amp: .2, pitch: .3 }));
      const p = rp.pt(U(t));
      onSlope(zara, k.T, p, s, merge(pose.sit(), { armL: { fwd: 2.5, out: .3 }, armR: { fwd: .6, out: .5 }, head: { yaw: t > tM - .3 ? .2 : -.6, pitch: .1 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }), { sit: true });
    };
  });

  // 10. I slid for one whole hour. Finally, I landed in a big soft pile of leaves.
  S.shot('I slid for', k => {
    outdoor(k, DUSK, { grass: '#a9c46a', r0: 40 });
    const s = .22;
    const rp = ramp(k, -24, 6.6, 0, 28, s, { bw: .22, d: 1.4 });
    const end = rp.pt(28);
    const lp = leafPile(k, end.x + 1.6, 0, 1.6);
    for (let i = 0; i < 5; i++) { const tr = tree({ h: 3.4, seed: 100 + i, leaf: ['#ff922b', '#e8590c', '#ffd23f'][i % 3] }); tr.position.set(-8 + i * 4, 0, -5 - (i % 2)); k.add(tr, { col: 'tree' + i }); }
    const lf = burst({ n: 60, colors: ['#ff922b', '#e8590c', '#ffd23f', '#c92a2a'], speed: 3.2, size: .1 }); lf.position.set(end.x + 1.6, .6, 0); k.add(lf);
    const zara = k.person('zara', { x: 0, z: 0 });
    const tL = k.at('landed'), tH = k.at('hour');
    const lb = label(k, '1 HOUR', '#5e5ce6', 0, 0, 0, .28), l2 = label(k, 'FLUMP!', '#e8590c', end.x + 1.6, 2.2, .3, .3);
    const ud = t => clamp((t - .0) / (tL - .1));
    const P = t => { const u = ud(t); if (u < 1) return rp.pt(lerp(6, 28, u)); const v = clamp((t - tL + .1) / .4); return new THREE.Vector3(lerp(end.x, end.x + 1.6, v), Math.max(.42, end.y * (1 - v) + 4 * .4 * v * (1 - v)), 0); };
    k.shadow(0, 0, 0, 14);
    k.camFunc(t => { const p = P(Math.min(t, tL + .2)); return { pos: [p.x - 1.6, p.y + 1.3, 5.2], look: [p.x + .6, p.y + .1, -.5], fov: 60 }; });
    return t => {
      pop(lb, t, tH - .2, tL); const p0 = P(t); lb.position.set(p0.x + 1.0, p0.y + 1.9, .3);
      pop(l2, t, tL + .2); lf.update(t - tL);
      const p = P(t);
      if (t < tL - .1) onSlope(zara, k.T, p, s, merge(pose.sit(), { armL: { fwd: .5, out: .3 }, armR: { fwd: .5, out: .3 }, head: { yaw: -.5, roll: .1 }, face: { mouth: 'flat', eyes: 'squint', brows: 'sad' } }), { sit: true });
      else { zara.root.rotation.set(0, PI / 2 - .6, 0); zara.root.position.set(p.x, 0, p.z); zara.set(k.T, merge(pose.sit(), { ground: false, y: p.y - .02, armL: { fwd: 2.6, out: .3 }, armR: { fwd: 2.6, out: .3 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } })); }
    };
  });

  // 11. And guess where I was? My grandma's house, in the next town. She was waiting with hot chocolate.
  S.shot('And guess where', k => {
    outdoor(k, DUSK, { grass: '#a9c46a' });
    const h = house({ w: 5.4, d: 4.6, h: 3.2, wall: '#ffd8a8', roof: '#e8590c' }); h.position.set(.4, 0, -6.4); k.add(h, { col: 'granhouse' });
    const sg = sign("GRANDMA'S", 1.6, .45, '#ffffff', '#e8590c'); sg.position.set(-2.6, 0, -3.2); k.add(sg, { col: 'sign' });
    const lp = leafPile(k, -.6, -.4, 1.6);
    const zara = k.person('zara', { x: -.6, z: -.3, face: .4 });
    const gran = k.person(GRAN, { x: 1.4, z: -3.0, face: -.5 });
    const mug = group(); block(.14, .16, .14, '#ffffff', { parent: mug, y: -.18 }); box(.11, .02, .11, '#7a4a2a', { parent: mug, y: -.01, r: 0 }); fxAll(mug); inHand(gran, 'R', mug); mug.rotation.x = PI;
    const st = []; for (let i = 0; i < 4; i++) { const m = box(.05, .05, .05, '#ffffff', { r: .02, cast: false, m: { opacity: .7 } }); fxAll(m); k.add(m); st.push(m); }
    const tG = k.at("grandma's"), tW = k.at('waiting');
    const lb = label(k, '?', '#5e5ce6', -.6, 2.1, -.2, .4), l2 = label(k, 'HOT CHOCOLATE', '#7a4a2a', 1.0, 2.6, -1.8, .18);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [-.4, 1.5, 4.2], look: [-.1, 1.0, -1.2], fov: 60 }, { t: 1, pos: [.1, 1.6, 4.6], look: [.3, 1.2, -1.6], fov: 60 }]);
    return t => {
      pop(lb, t, .2, tG); pop(l2, t, tW + .4);
      const w = ease.inOut(clamp((t - tG) / 2.2)); gran.root.position.set(lerp(1.4, .75, w), 0, lerp(-3.0, -1.0, w));
      gran.set(k.T, merge(w > 0 && w < 1 ? pose.walk(k.T * 5, .3) : {}, t > tW ? { armR: { fwd: 1.5, out: .05 } } : { armR: { fwd: .9, out: .05 } }, { face: { mouth: 'smile', eyes: 'happy', brows: 'up' } }));
      const hp = new THREE.Vector3(); mug.getWorldPosition(hp); st.forEach((m, i) => { const u = (k.T * .6 + i / 4) % 1; m.position.set(hp.x + Math.sin(u * 6 + i) * .04, hp.y + .1 + u * .35, hp.z); m.scale.setScalar(1 - u * .6); });
      zara.set(k.T, merge(pose.sit(), { ground: false, y: .38, armL: { fwd: .5, out: .3 }, armR: t > tW ? { fwd: 1.3, out: .2 } : { fwd: .4, out: .3 }, head: { yaw: t > tG ? .45 : 0, pitch: -.1 }, face: t > tG ? { mouth: 'grin', eyes: 'happy', brows: 'up' } : { mouth: 'o', eyes: 'wide' } }));
    };
  });

  // 12. Now every time it rains, I pack a snack. Just in case.
  S.shot('Now every time', k => {
    k.palette(HOME);
    room(k, { w: 7, d: 5, wall: '#e5dbff', floor: '#c98d5a', window: [-.4, 1.9], windowColor: '#8aa0b8' });
    const cl = ceiling(k, 9, 7); cl.material = L.mat('#e5dbff', { emissive: '#e5dbff', ei: .45 });
    const drops = []; const R = rng(34); for (let i = 0; i < 26; i++) { const m = box(.02, .1, .01, '#dbe8ff', { cast: false, r: 0, m: { emissive: '#ffffff', ei: .3 } }); fxAll(m); k.add(m); drops.push({ m, x: R.range(-1.35, .55), s: R() }); }
    const zara = k.person(ZARAR, { x: .3, z: -.4, face: -.2 });
    const bp = group(zara.torso, 0, zara.d.torH * .5, -zara.d.torD / 2 - .11); block(.42, .44, .2, PURPLE, { parent: bp, y: -.22, r: .05 }); fxAll(bp);
    const sw = sandwich(); fxAll(sw); inHand(zara, 'R', sw, .02); sw.rotation.x = PI / 2;
    const jb = group(); block(.12, .2, .08, '#ffd23f', { parent: jb, y: -.12 }); box(.02, .1, .02, '#ffffff', { parent: jb, x: .03, y: .02, r: 0 }); fxAll(jb); inHand(zara, 'L', jb);
    const tP = k.at('pack'), tJ = k.at('Just in');
    const l1 = label(k, 'SNACK', '#e8590c', .9, 2.25, -.6, .22), l2 = label(k, 'JUST IN CASE', PURPLE, .3, 2.35, -.6, .2);
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [.2, 1.45, 3.4], look: [0, 1.25, -1.2], fov: 58 }, { t: 1, pos: [.2, 1.4, 3.0], look: [0, 1.2, -1.2], fov: 58 }]);
    return t => {
      pop(l1, t, tP, tJ); pop(l2, t, tJ + .1);
      drops.forEach(o => { const u = (k.T * .9 + o.s) % 1; o.m.position.set(o.x, 2.55 - u * 1.3, -2.42); });
      sw.visible = jb.visible = t > tP - .3;
      zara.set(k.T, merge(t > tP - .3 ? { armR: { fwd: 1.5, out: .2 }, armL: { fwd: 1.5, out: .2 } } : { armL: { fwd: .3 }, armR: { fwd: .3 } }, { head: { yaw: t < tP ? -.5 : 0, roll: t > tJ ? .12 : 0 }, face: t > tJ ? { mouth: 'grin', eyes: 'squint', brows: 'up' } : { mouth: 'smile', eyes: 'happy' } }));
    };
  });

  S.music([{ at: 0, mood: 'dreamy' }, { at: 'But one day', mood: 'magic' }, { at: 'So I climbed', mood: 'adventure' }, { at: 'Finally', mood: 'sweet' }]);
  S.sfx('chime', 'solid', { gain: .4 });
  S.sfx('slide', 'slide down', { gain: .5 });
  S.sfx('pop', 'pillows', { gain: .4 });
  S.sfx('slidedown', 'two seconds', { gain: .4 });
  S.sfx('thunder', 'huge storm', { gain: .5 });
  S.sfx('choir', 'biggest', { gain: .5 });
  S.sfx('whoosh', 'clouds', { gain: .4 });
  S.sfx('slide', 'I slid', { gain: .5 });
  S.sfx('swoosh', 'mountains', { gain: .4 });
  S.sfx('splat', 'pile of leaves', { gain: .5 });
  S.sfx('chime2', "grandma's", { gain: .4 });
  S.sfx('ding', 'Just in', { gain: .4 });
}
